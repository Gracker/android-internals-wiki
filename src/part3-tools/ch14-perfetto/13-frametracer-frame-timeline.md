---
title: FrameTracer 与 FrameTimeline 分析
chapter: '14.13'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2026-12-09'
last_source_verified_at: '2026-12-09'
last_idle_audit_at: '2026-12-09T14:44:52+08:00'
last_verified_against: AOSP android-17.0.0_r1 / Perfetto v57.2 and v58.2 / official FrameTimeline and Android graphics sync docs
confidence: high
sources:
- type: aosp
  path: frameworks/native/services/surfaceflinger/FrameTracer/FrameTracer.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Layer.cpp
- type: aosp
  path: external/perfetto/protos/perfetto/trace/android/graphics_frame_event.proto
- type: research
  path: DeepResearch/2026-06-26-android17-frametracer-graphics-frame-event.md
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.h
- type: aosp
  path: frameworks/base/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: frameworks/base/libs/hwui/JankTracker.cpp
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: research
  path: intake/research-feeds/2026-04-10-07-frame-timeline-perfetto-visualization-choreographer-api33.md
tags:
  - perfetto
  - frametracer
  - graphics
  - buffer-lifecycle
  - surfaceflinger
  - gpu
  - frametimeline
  - jank
related_chapters:
- '14.7'
- '14.10'
- '2.9'
- '13.1'
- '2.3'
- '13.9'
- '14.5'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch14-perfetto/18-frametracer-graphics-frame-event.md
- src/part3-tools/ch14-perfetto/19-frame-timeline-api33-perfetto-analysis.md
---

# FrameTracer 与 FrameTimeline 分析

排查卡顿时，我们手里常有两条数据。FrameTimeline 判断某个 SurfaceFrame 或 DisplayFrame 是否按预测时间完成：SurfaceFrame 是某个 layer 提交的一帧，DisplayFrame 是 SurfaceFlinger 把一个或多个 SurfaceFrame 合成后送去显示的一帧。FrameTracer 则记录 buffer 从 Producer（生成并提交 buffer 的一方）持有，经过提交、可供读取，到 latch（SurfaceFlinger 选中该 buffer 用于合成）和 present（显示系统给出呈现反馈）的各个时间点。

> 源码基线：AOSP `android-17.0.0_r1`，内核 `android17-6.18-2026-06_r6`（Android 17 / API 37）。FrameTracer 事件在 `frameworks/native` 的 SurfaceFlinger 里解读；追查 DMA-BUF（跨驱动共享的 buffer）、`sync_file`（把 fence 暴露为文件描述符的内核接口）或 `dma-fence`（同步栅栏）时以该内核版本为准。文中的 SQL 以 native Perfetto v57.2 `trace_processor_shell` 为主，并与 v58.2 对照；平台 producer、proto 与主机 importer 的版本分别固定。

两套数据经常出现在同一条 trace 中，ID 和时间含义却各不相同，中间还隔着三种 fence：acquire fence（限制 Consumer 读取时机的同步栅栏）约束 Consumer（读取 buffer 的一方）何时可以读取 buffer，present fence 标记显示设备何时完成该帧的 present，release fence 通知 Producer 何时可以安全复用旧 buffer。所以一旦混用 `frame_number`、FrameTimeline token 和这三种 fence，语法正确的查询也会得出错误归因。

顺着这条线，本文先讲 FrameTracer 在系统侧怎样记录图形帧事件，再讲 FrameTimeline 怎样用 token 把应用预期、实际提交和显示结果关联起来；Expected 与 Actual timeline 的差值，要结合 layer 和线程上下文才能解释卡顿责任。

## FrameTracer 事件生成与 token 关联

### 两条数据源分别保存什么

SurfaceFlinger（下文简称 SF）注册了两条独立的 Perfetto 数据源，我们先分清它们各自保存什么：

| 数据源与实现 | 观测对象 | 适合回答的问题 |
|---|---|---|
| `android.surfaceflinger`<br>`.frametimeline`<br>实现：`Scheduler/`<br>`FrameTimeline.cpp` | expected（预测）与 actual（实际）的 SurfaceFrame、DisplayFrame | 帧是否晚到、丢弃或发生 Buffer Stuffing（队列持续积压），App 与 SF 哪一侧错过预测时间 |
| `android.surfaceflinger`<br>`.frame`<br>实现：`FrameTracer/`<br>`FrameTracer.cpp` | 每个 layer/buffer 的阶段事件 | Producer 何时持有和提交 buffer、producer fence 何时 signal（变为已完成）、SF 何时 latch、显示 present 反馈何时到达 |

两条数据源的 ID 体系也是分开的。FrameTimeline 用 `surface_frame_token` 与 `display_frame_token` 标识帧，一个 DisplayFrame 可以包含多个 SurfaceFrame。FrameTracer 这边用的是 layer、buffer id 与 BufferQueue frame number：buffer id 标识被循环使用的 buffer 对象，frame number 标识该 BufferQueue 上的一次提交。导入 Perfetto 之后，buffer id 主要编码在 track name 中，`frame_number` 与 `layer_name` 作为 `frame_slice` 字段提供给 SQL。所以要认定一次唯一提交，这两列之外还要结合 track 与时间上下文核对。

位宽也要留意。Android 17 固定 tag 的 wire schema 里，buffer id 和 frame number 都是 uint32；C++ 侧的 uint64 值写入后，无损的 64 位身份就没有保证了，我们按 uint32 的宽度使用它们。`GraphicsFrameEvent` 没有显式 layer id 或 display id，importer 又按名称组织轨道。遇到同名重建、多 display、缺字段或截断，我们保留原始 slice/track、时间窗及关联依据，结论只下到这些依据能支撑的对象身份。

两套数据之间没有可直接等值连接的“全程帧号”：FrameTracer 的 `frame_number` 与 `surface_frame_token`、`display_frame_token` 分属两套 ID 体系。所以做联合分析时，我们先限定同一个 layer，再看时间是否重叠、是否靠近同一次 present，并借助相关 transaction（提交给 SF 的状态更新）建立对应关系。

时钟也要先对上。Android 17 固定 tag 下，FrameTracer packet 使用 MONOTONIC，FrameTimeline 使用 BOOTTIME 并做偏移换算；联合 SQL 里用来相减的，是 Trace Processor 在有效 ClockSnapshot 下归一后的 ts，两种原始 packet 时间和 FrameData 的 System.nanoTime 值各有各的时基。缺时钟映射时，时间对齐的不确定性要原样保留。

<!-- gracker-diagram: ch14-13-01-two-source-identities -->
![两套数据源用不同对象和ID回答不同问题](../../assets/diagrams/ch14/ch14-13-01-two-source-identities.png)

图：FrameTimeline按进程/token关联预测与实际，FrameTracer按buffer/layer事件补充阶段。 两套帧号没有直接等值关系；wire缺layer/display身份且位宽有限，需对象与时间依据。

### Android 17 的六个实际发射事件

`graphics_frame_event.proto` 是这类 trace 数据的 Protocol Buffers（protobuf）结构定义，一共列出 14 个枚举值（含 `UNSPECIFIED`）。枚举只表示协议允许写入哪些值，AOSP 实际并不见得会发出每一种事件。我们拿 `android-17.0.0_r1` 的 `Layer.cpp`、`FrameTracer.cpp`、`SurfaceFlinger.cpp` 和 `HWComposer.cpp` 逐一核对过，AOSP SurfaceFlinger 真正会写的只有以下六类 emit（写入 trace）调用：

| 事件与发射位置 | 时间含义 | 判读限制 |
|---|---|---|
| `DEQUEUE`<br>发射：`Layer::setBuffer()` 处理带有效 `dequeueTime` 的 buffer transaction | Producer 从 BufferQueue 取得该 buffer 的时间 | 只在 transaction 携带正数 `dequeueTime` 时记录 |
| `QUEUE`<br>发射：与 `DEQUEUE` 相同的 `dequeueTime > 0` 条件块，时间取 `postTime` | buffer transaction 携带的提交时间 | 没有有效 `dequeueTime` 时，AOSP 这组调用连 `QUEUE` 也不会记录；该事件不能当成 GPU 已完成，也不表示 SF 已经采纳该 buffer |
| `ACQUIRE_FENCE`<br>发射：latch 路径调用 `traceFence()` | producer/acquire fence 的 signal 时间 | 对 HWUI（Android 硬件加速 UI 渲染器）常对应 GPU 写完；Camera、Video 或原生 Producer 可能来自其他硬件 |
| `LATCH`<br>发射：`Layer::`<br>`latchBufferImpl()` 附近 | SF 采纳该 buffer 的 latch 时间 | Android 13+ 允许特定 unsignaled buffer 先 latch，读取前仍须遵守 fence |
| `FALLBACK_COMPOSITION`<br>发射：`OutputLayer::`<br>`requiresClientComposition()` 为真时 | 该 layer 被加入 client composition 的时间戳 | client composition 指 RenderEngine 使用 GPU 合成；这里记录的是任务被安排进入该路径的时间，不是 GPU 完成时间 |
| `PRESENT_FENCE`<br>发射：post-composition 路径 | display present fence signal；无有效 fence 时使用 HWC present timestamp 推导值 | HWC 是 Hardware Composer（硬件合成器）；present fence 按 display 和 frame 生成，FrameTracer 把同一个 display 反馈记到相关 layer 上 |

这六类是该 tag 的事件集合，每条路径、每一帧的记录未必完整。`Layer::setRenderCommandBufferFrameId()` 仍留有补齐 `setBuffer()` 中 dequeue 记录逻辑的 TODO，latch 统计处也标注 OOPR 路径的 acquire fence 可能为 `SIGNAL_TIME_INVALID`。遇到这类路径时，我们先核对提交分支与 fence 有效性再下结论：trace 里少了事件，只说明这条路径没有留下记录，Producer 有没有工作要另行确认。

下面这张图把六个事件放回 Producer、SurfaceFlinger 与显示系统的公共路径。Producer 生成并提交图像内容，BufferQueue 在 Producer 与 Consumer 之间传递 buffer；在这条路径中，SF 选择要使用的 buffer，RenderEngine 或 HWC 再负责后续合成。虚线 release 路径只用于说明真实的 buffer 回收关系，不属于 AOSP FrameTracer 的 emit 集合。

<!-- gracker-diagram: ed14-13-six-emits-read-dependencies-and-release-branch -->
![latch、实际读取与显示反馈之间保留 fence 依赖](../../assets/diagrams/ch14/ed14-13-six-emits-read-dependencies-and-release-branch.png)

图：常规路径示意，实际六emit为DEQUEUE/QUEUE/ACQUIRE_FENCE/LATCH/FALLBACK_COMPOSITION/PRESENT_FENCE。前两者仅在transaction带正dequeueTime块内发射；QUEUE不是GPU完成。SF可先latch尚未signal的buffer，实际读取仍须满足原acquire fence：DEVICE由HWC处理，CLIENT由RenderEngine遵守后把target及完成fence交HWC。FALLBACK只记进入CLIENT安排时间，不是GPU完成；同display可混合DEVICE与CLIENT。present反馈按display/frame，不是光学响应或旧buffer释放。release按旧buffer身份及读依赖返回，可伴drop/替换；句柄可未signal，消息与访问完成分开。release真实存在但非该AOSP六emit，不经当前帧present作为固定先决条件。


图中的 `PRESENT_FENCE` 是 Android 显示栈的 present 参考时间，要判断面板像素是否完成光学响应，或者旧 buffer 何时可安全复用，还得分别去看光学测量和每个 layer 的 release fence。AOSP 虽然在 proto 中保留 `RELEASE_FENCE = 9`，FrameTracer 没有对应 emit 调用。


允许 unsignaled latch（fence 尚未 signal 时先选中 buffer）时，acquire fence 的等待被推迟到后续真正读取 buffer 的位置。DEVICE composition 由 HWC 直接合成 layer，SF 会把原 layer 的 acquire fence 随 buffer 交给 HWC；CLIENT composition 由 RenderEngine 使用 GPU 合成，它会消费或等待原 layer 的 fence，再把 client target（GPU 合成后的整屏目标 buffer）及其完成 fence 交给 HWC。所以 trace 里 `LATCH` 早于 `AcquireFenceSignaled` 时，我们先把这条机制想起来，再到后续读取 buffer 的位置去找 fence 等待——同步条件仍在，只是挪了地方。

#### `HWC_COMPOSITION_QUEUED` 与 `RELEASE_FENCE`

`HWC_COMPOSITION_QUEUED = 6` 和 `RELEASE_FENCE = 9` 在 Android 17 的 AOSP SurfaceFlinger 中都没有 emit 调用。trace 中出现前者时，我们先记录设备 build 与来源实现，再判断它是否来自 OEM instrumentation（设备厂商自行增加的跟踪代码）；只看 proto 注释，还不足以把它归为标准 AOSP 事件。

同样，trace 里缺少 `RELEASE_FENCE` 事件，也说明不了系统没有 release fence：HWC 仍会返回每个 layer 的 release fence，SurfaceFlinger 仍会按需要合并，并通过 release callback / BufferQueue 传给 Producer，只是 FrameTracer 数据源没有把这条信号写入 `GraphicsFrameEvent`。

### `traceFence()` 为什么可能缺尾部事件

`traceFence()` 遇到已 signal 的 fence 时，会按 signal time（fence 变为完成状态的时间）写入事件；遇到 pending fence（仍在等待完成的 fence）时，会把它保存到对应 layer、buffer id 的 `pendingFences`，等同一个 buffer 以后再次触发 FrameTracer 调用，`tracePendingFencesLocked()` 才会重新检查，并补写此时已经 signal 的事件。

这套实现会影响以下三种判断：

1. 即使补写发生得晚，TracePacket（trace 文件中的 protobuf 记录单元）的 timestamp 仍使用原 fence signal time。Trace Processor 按时间排序后，事件会出现在原来的 signal 位置；
2. trace 结束前没有后续同 layer/buffer 的有效检查时，尾部 pending fence 可能没有机会补写。invalid fence 的 `traceFence()` 不进入这一检查分支；
3. 重检查时，已signal fence只有 `now - signalTime < 60 s` 才补写，随后从pending列表移除；仍pending的fence会继续保留。这是已signal事件的年龄过滤，不是等待60秒就强制让fence超时或signal。

因此，看到某一帧缺少 `AcquireFenceSignaled` 或 `PresentFenceSignaled`，我们要结合 trace 尾部、buffer 是否继续复用、fence 有效性和数据源采集区间下判断。结论写成“这条 fence 在本段 trace 中没有留下 signal 事件”就够了；“fence 从未 signal”已经超出了这份 trace 能支撑的范围。

<!-- gracker-diagram: ch14-13-04-pending-fence-recheck -->
![pending fence靠同buffer后续调用重检查](../../assets/diagrams/ch14/ch14-13-04-pending-fence-recheck.png)

图：pending事件延后检查，补写仍使用原signal时间。 无后续有效检查可缺尾；60秒过滤已signal事件年龄，不是让等待fence超时。

### Perfetto v57.2 怎样导入 Graphics Frame Event

Perfetto 的 `GraphicsFrameEventParser` 会把一条 proto 事件导入成两种东西：raw event（单个原始事件）和 phase slice（由起止事件配对生成的阶段区间）。在 Perfetto v57.2 中，SQL 查询入口是 `gpu_track` 和 `frame_slice`，筛选条件为 `gpu_track.scope = 'graphics_frame_event'`。它的 `graphics_frame_event_parser_errors` 计数在特定的 default 分支也会增长，例如 PRESENT_FENCE / FALLBACK_COMPOSITION 仍被导入为 raw event。所以看到非零计数时，我们要结合具体输入、raw/phase 完整性与源码来解读，trace 损坏只是可能性之一。

| track name | slice 内容 | `dur` 的含义 |
| --- | --- | --- |
| `Buffer: <bufferId> <layer>` | `Dequeue`、`Queue`、`AcquireFenceSignaled`、`Latch`、`FallbackComposition`、`PresentFenceSignaled` 等 raw event | importer 支持带 `duration_ns` 的 span（持续区间）；Android 17 的六类 AOSP emit 调用没有传入正 duration，因此均导入为 instant slice（零时长事件） |
| `APP_<bufferId> <layer>` | 按同buffer/layer事件配对的phase；缺事件时可能开放或缺失 | `DEQUEUE → QUEUE` |
| `GPU_<bufferId> <layer>` | 按同buffer/layer事件配对的phase；缺事件时可能开放或缺失 | `QUEUE → ACQUIRE_FENCE signal` |
| `SF_<bufferId> <layer>` | 按同buffer/layer事件配对的phase；缺事件时可能开放或缺失 | `LATCH → PRESENT_FENCE signal` |
| `Display_<layer>` | 连续 present 之间的 phase slice | 当前 present → 同 layer 下一次 present |

`APP_` phase 表示 Producer 持有 buffer 的时间，里面可能装着 CPU 准备、GPU 提交、主动 pacing（按目标帧率控制提交节奏）、锁等待或其他 Producer 行为，把它统一读成“App 绘制耗时”，会盖住这些差别。`GPU_` phase 表示从提交到 producer fence signal 的间隔。对 HWUI，它常能反映等待 GPU 完成的时间；对 Camera、Video 和其他硬件 Producer，我们要按对应设备的完成信号解释。

`SF_` phase 把 latch 到 display present feedback 合成一个区间，覆盖 SF 调度、CLIENT/DEVICE composition 和显示后段，想单独量出 HWC 或 RenderEngine 的执行时间，得去别的数据里找。`Display_` phase 表示相邻 present 的 cadence（重复出现的帧节奏），不含 buffer 从 present 到 release 的生命周期；末尾的 `Display_` slice 没有下一次 present 与它配对时，`dur` 为 `-1`，表示区间尚未闭合。

<!-- gracker-diagram: ch14-13-05-raw-and-four-phases -->
![raw事件与四类phase的端点范围](../../assets/diagrams/ch14/ch14-13-05-raw-and-four-phases.png)

图：APP、GPU、SF与Display阶段分别由不同端点配对。 条长仅示意；APP只覆盖持有buffer的时段，GPU等待只是等待，SF混着调度与合成，Display量的是present间隔。

还有一个具体的 parser 分支：处理 `QUEUE` 时，若同一 buffer/layer 仍有已识别的 `DequeueInfo`，且保存的 `last_acquire_ts` 晚于该 DEQUEUE 时间，importer 会结束 APP 阶段并跳过新建 GPU 阶段。这条行为只绑定上面那组状态，把它推广成“任何先 signal 的 fence 都不建 GPU”就超出了适用范围。

数据质量也要一并看。缺 QUEUE、重复 DEQUEUE 或缺尾部事件，还可能产生未闭合或占位的 phase；raw event 参数也可能来自该 key 先前保存的时间。要把它们当精确阶段值用，我们先核验它来自同一次提交。

<!-- gracker-diagram: ch14-13-06-parser-state-quality -->
![GPU省略与异常phase由具体parser状态决定](../../assets/diagrams/ch14/ch14-13-06-parser-state-quality.png)

图：QUEUE处理要结合已保存DEQUEUE与last_acquire_ts判断是否新建GPU阶段。 提前acquire省略有特定状态条件；缺queue/重复事件、占位和未闭合记录必须另查质量。

### 确认 trace 中是否有这组数据

下面的片段只展示两条 SurfaceFlinger 数据源，需合并到已经定义采集时长与 buffer 的完整配置中。

```textproto
data_sources {
  config { name: "android.surfaceflinger.frame" }
}
data_sources {
  config { name: "android.surfaceflinger.frametimeline" }
}
```

完整排障应按问题补充 sched（CPU 调度）、atrace、GPU counter 或应用 track event，并根据采集时长与数据量设置 buffer。另外，`gfx` 这类 atrace category（Android trace 事件分类）与这两条原生 Perfetto 数据源是两套开关：`gfx` 的开关管不到这两条数据源，它们由各自的配置项启用；有没有启用，我们直接看配置里有没有上面的数据源项。


### SQL 1：列出目标 layer 的 raw event 与 phase

这条查询采用 Perfetto v57.2 importer diff test 使用的表关系，并增加目标 layer 过滤。`ts` 与 `dur` 的单位是纳秒，`GLOB` 使用通配符匹配 layer 名称。

```sql
SELECT
  fs.id AS frame_slice_id, fs.track_id,
  fs.ts,
  fs.dur,
  gt.name AS track_name,
  fs.name AS slice_name,
  fs.frame_number,
  fs.layer_name
FROM gpu_track AS gt
JOIN frame_slice AS fs
  ON fs.track_id = gt.id
WHERE gt.scope = 'graphics_frame_event'
  AND fs.layer_name GLOB '*com.example.app*'
ORDER BY fs.ts, fs.id;
```

我们把包名替换为目标 layer 名称中稳定不变的片段。`Buffer:` 轨迹用于查看六类 raw event；`APP_`、`GPU_`、`SF_`、`Display_` 轨迹已经由 importer 计算好阶段时长。查询结果中 `dur = -1` 的未闭合 slice 要先剔除，再算均值、P95（第 95 百分位值）或总时长统计。


### SQL 2：按轨道与 frame number 检查四类 phase

下面的查询给 phase 分类，并逐条保留原始身份，我们不把同名 layer/frame 的不同 buffer 强行合成四列。`APP_`、`GPU_`、`SF_` 的轨道后缀携带 buffer id 与 layer 名；`Display_` 按 layer 组织相邻 present，buffer 身份是前三类轨道才有的东西。

```sql
WITH phase AS (
  SELECT
    fs.id AS phase_slice_id, fs.track_id,
    fs.ts AS ts_ns, fs.dur AS raw_dur_ns,
    fs.layer_name, fs.frame_number, gt.name AS track_name,
    CASE
      WHEN gt.name GLOB 'APP_*' THEN 'app_hold'
      WHEN gt.name GLOB 'GPU_*' THEN 'producer_fence_wait'
      WHEN gt.name GLOB 'SF_*' THEN 'latch_to_present'
      WHEN gt.name GLOB 'Display_*' THEN 'present_interval'
    END AS phase_name,
    CASE WHEN gt.name GLOB 'APP_*' OR gt.name GLOB 'GPU_*'
                   OR gt.name GLOB 'SF_*'
      THEN substr(gt.name, instr(gt.name, '_') + 1)
    END AS buffer_track_suffix
  FROM gpu_track AS gt
  JOIN frame_slice AS fs ON fs.track_id = gt.id
  WHERE gt.scope = 'graphics_frame_event'
    AND fs.layer_name GLOB '*com.example.app*'
)
SELECT *,
  CASE WHEN raw_dur_ns = -1 THEN 'open'
       WHEN raw_dur_ns = 0 THEN 'zero'
       WHEN raw_dur_ns > 0 THEN 'closed-positive'
       ELSE 'invalid' END AS duration_status,
  CASE WHEN raw_dur_ns >= 0 THEN raw_dur_ns / 1e6 END AS duration_ms
FROM phase
WHERE phase_name IS NOT NULL
ORDER BY ts_ns, phase_slice_id;
```

开放 phase 的 `duration_ms` 为 NULL；完全未生成的 phase 没有结果行，要和该次提交预期的阶段清单另行比对，它连 0 都算不上。`phase_slice_id`、`track_id` 和原始时间保留在结果中；phase 分类与排序只用于发现候选，归因还需当前刷新率、内容帧率、FrameTimeline、线程状态、GPU 与 composition 方面的依据。

`buffer_track_suffix` 保留得再完整，协议未携带的 layer 生命周期与 display 身份也补不回来；窗口重建、同名对象、wire 位宽截断、缺 QUEUE 等异常都要检查。所以我们先确认是同一实例/窗口、各 phase 唯一且状态完整，再做进一步透视；不同 phase 可能重叠，端到端耗时要在这些 phase 之外另算。


### FrameTimeline 与 FrameTracer 怎样配合

FrameTimeline 从 Android 12 起提供 expected/actual SurfaceFrame 与 DisplayFrame。Android 17 的 `ActualSurfaceFrameStart` 包含多组判断字段：`present_type` 表示早到、准时或晚到，`on_time_finish` 表示 App 是否按时完成，`gpu_composition` 表示是否使用 GPU 合成，`jank_type` 与 `jank_severity_type` 描述卡顿类型和严重程度，`prediction_type` 描述预测是否仍有效，`is_buffer` 区分 buffer 帧与动画状态。`present_delay_millis`（present 延迟）、`vsync_resynced_jitter_millis`（VSync 重同步抖动）和 `jank_severity_score` 则提供延迟、VSync 重新同步抖动与评分。SQL 视图会把 jank bitmask（用不同二进制位同时表示多个原因的整数）转换成可读分类。

相比 `android-16.0.0_r1`，Android 17 的 proto 增加了五个 jank 枚举值，取值和诊断含义见下文「Android 17 新增的分类」。同时新增的还有 `jank_type_experimental`、`present_type_experimental` 与 `jank_debug_metadata`，proto 明确要求 experimental 字段不得用于正式 jank 判定。这些新增项来自 Android 16 与 Android 17 固定 tag 的 proto 对比；一个字段在当前文件里出现，只说明当前版本，更早版本是否支持要回到对应 tag 确认。

#### `gpu_composition` 与 `FALLBACK_COMPOSITION`

把两条数据源对上之后我们会发现，`Layer.cpp` 在 `OutputLayer::requiresClientComposition()` 为真时记录 `FALLBACK_COMPOSITION`，并对相关 SurfaceFrame 调用 `setGpuComposition()`，所以 FrameTimeline 的 `gpu_composition` 与 FrameTracer raw event 来自同一条 client-composition 判定分支。

`requiresClientComposition()` 在当前 output layer 没有 HWC state，或 HWC composition type 为 `CLIENT` 时返回真。一次 display frame 可以同时包含由 HWC 直接合成的 DEVICE layer 和由 RenderEngine 生成的 CLIENT target。某个 layer 出现 `FallbackComposition`，只说明它进入 client composition；overlay plane（显示硬件可直接合成的图层通道）是否用完、RenderEngine 的 GPU 时长是多少，要另查——像素 format、几何 transform、alpha blend、dataspace、color transform、protected content 和 vendor HWC 策略都可能影响这一选择。

<!-- gracker-diagram: ch14-13-11-client-composition-observation -->
![CLIENT判定同时影响两种观测](../../assets/diagrams/ch14/ch14-13-11-client-composition-observation.png)

图：同一output layer的CLIENT判定关联gpu_composition与FallbackComposition。 两个数据源开关独立；事件只说明进入CLIENT，不提供GPU时长或overlay资源耗尽原因。

#### 两套 frame identity 的对齐方式

两套 ID 各有各的对齐方式：FrameTimeline 查询用 `surface_frame_token` 对齐 App expected/actual，用 `display_frame_token` 对齐 SurfaceFrame 与 DisplayFrame；FrameTracer 查询用 `layer_name` 与 BufferQueue `frame_number`。两者联合分析时，我们按以下步骤操作：

1. 在 `actual_frame_timeline_slice` 中选出目标进程和目标 layer 的 late/dropped frame；
2. 记录该 SurfaceFrame 的时间区间与 `display_frame_token`；
3. 在相同 layer、相邻时间范围内查找 `APP_`、`GPU_`、`SF_` phase 和 raw event；
4. 回到 Perfetto UI 检查 layer、transaction、`BufferTX - <layerName>`，以及该帧前后的 present 事件；
5. 需要自动关联时，限定时间窗并输出匹配置信度，frame token 与 frame number 之间不写成等值条件。

标准 HWUI App Window 的 FrameTimeline 覆盖较完整。SurfaceView、Camera、Video、游戏、WebView overlay（独立叠加层）、Flutter PlatformView 等路径可能有独立 Producer、独立 layer，或没有完整的 App SurfaceFrame。这时我们先识别真正提交 buffer 的 Producer 与目标 layer，再决定能否主要依靠 FrameTimeline 定位帧。


### 四类耗时怎样读

每一段偏长，对应的等待位置不同。我们按 phase 逐个看：它变长时先查什么，再到 trace 的哪个位置核实。

#### `APP_` 偏长：Producer 长时间持有 buffer

`DEQUEUE → QUEUE` 增长说明 Producer 拿到 buffer 后较晚提交。对标准 HWUI，我们检查 MainThread、RenderThread、`DrawFrame`、Skia/GPU submit 与 pacing；对游戏检查 Logic、Render/RHI（Rendering Hardware Interface，渲染硬件抽象层）和 swap。对 Camera/Video 检查 HAL、codec 与时间戳策略。即使 CPU 线程不忙，也可能存在主动 pacing、GPU backpressure（GPU 处理不过来导致上游放慢）或同步依赖。


#### `GPU_` 偏长：producer completion fence 晚

`QUEUE → ACQUIRE_FENCE signal` 增长，表示提交之后 producer 的完成信号来得较晚。这段时间里 Consumer 线程可能还没尝试读取，也可能在做别的事，所以把整段记作同步阻塞并没有依据。分析 HWUI 或游戏时，通常还要补充 GPU stage、frequency、utilization、shader 和内存带宽数据；Camera、Video 和硬件 blitter（用于复制、缩放或格式转换图像的硬件单元）则要按对应生产设备的 completion fence 解释。

判定阈值同理。固定使用 16.5 ms，会在 90/120 Hz、30 fps 内容、VRR（Variable Refresh Rate，可变刷新率）、ARR（Adaptive Refresh Rate，自适应刷新率）和非整数帧节奏场景中产生误报；更稳的比较对象是当前 expected timeline 和目标帧率。

#### acquire 已 signal，latch 仍晚：检查 transaction 与 SF 调度

FrameTracer importer 没有生成独立的 acquire-to-latch phase track，我们可以从 raw event 时间或事件参数计算二者间隔，再查看 transaction readiness（transaction 是否满足提交条件）、同步 transaction、`BufferTX - <layerName>`、SF actual timeline，以及该 layer 是否被本轮合成选中。Android 13+ 的 unsignaled latch 还会让 latch 与 fence signal 的先后关系更灵活，读取等待的真实位置，要靠上面这些 transaction 与调度记录来确定。

#### `SF_` 偏长：系统输出段的综合延迟

`LATCH → PRESENT_FENCE signal` 同时包含 SF 调度、HWC validate/present、可选的 RenderEngine client composition、显示模式节奏和 display 后段。若出现 `FallbackComposition`，我们继续检查 RenderEngine 与 GPU；若全部目标 layer 都走 DEVICE composition，继续检查 HWC、DisplayHAL、刷新率或 mode change。present fence 仍只是显示栈中的参考时间，panel（显示面板）扫描和光学响应需要额外测量。

#### `Display_` 偏长：相邻 present 的帧节奏出现空档

`Display_` 的 duration 是同一 layer 相邻两次 present feedback 的间隔，我们用它观察帧节奏和继续显示旧 buffer 的时段，但它量的是 present 间隔；某个 buffer 的 release latency（从 present 到允许复用的延迟）要靠其他数据。30 fps 内容在 60 Hz display 上出现约 33.3 ms 间隔可能完全符合预期，必须结合 requested frame rate、内容帧率与 FrameTimeline 判断。


### 按出图类型修正解释

出图类型不同，FrameTracer 里要锁定的对象也不同；我们先对上场景，再逐行看哪些解释要加前提。

| 出图类型 | FrameTracer 中要锁定的对象 | 不能直接套用的解释 |
| --- | --- | --- |
| 标准 App Window | 宿主 App Window layer | `APP_` 仍不等于完整 `doFrame`；主线程工作可能发生在 dequeue 前 |
| SurfaceView / 游戏 Surface | 独立 Surface layer | 宿主窗口 token 不能代替独立 layer 的 buffer frame number |
| TextureView | 宿主 App Window layer，外部 SurfaceTexture 另查 | 外部 Producer 的 ready 时间不等于宿主窗口 present |
| 软件绘制 / 离屏渲染 | 最终上传或提交到窗口的 layer；纯离屏 Bitmap 没有 SF layer | 离屏 CPU 绘制可能发生在 dequeue 前，不能要求 FrameTracer 覆盖这段工作 |
| Native EGL / Vulkan | 实际 `ANativeWindow` / Surface 对应的独立 layer | 不能套用 MainThread、RenderThread 或 HWUI 的线程归因 |
| Camera / 普通 Video Surface | preview/video layer | acquire fence 可能来自 HAL 或 codec，不能统一归为 GPU |
| Tunneled / sideband video | sideband layer 与 HAL/HWC 证据；sideband 表示视频数据通过专用硬件路径交给显示系统 | 可能没有普通的逐帧 BufferQueue / FrameTracer 事件 |
| WebView / Flutter / React Native | 先区分宿主合成和独立 overlay | framework frame id 不能直接作为 BufferQueue frame number |
| 多窗口 / 多 Display | 每个窗口的 layer 与各自目标 Display | 共享进程或线程不等于共享 BufferQueue；present fence 必须按 Display 区分 |

这张表按渲染管线中的 Producer、Surface、layer 与 composition 关系区分场景。我们排障时如果只看事件名，很容易把宿主窗口、独立 Surface 和 display frame 都当成同一条“App 帧”。


### 不同 Android 版本的能力

两条数据源随平台版本演进，能力各有差别；我们先把目标设备的版本对上，再看它对判读的影响。

| 平台 | 数据能力 | 判读影响 |
| --- | --- | --- |
| Android 11 / API 30 | FrameTracer 数据源已经存在 | 缺少 Android 12 的 FrameTimeline 配套；可单独分析 buffer phase |
| Android 12 / API 31 | FrameTimeline 成为现代 trace 基线 | 可以用 SurfaceFrame/DisplayFrame 选 jank 候选，再按 layer 与时间匹配 FrameTracer |
| Android 13 / API 33 | `AutoSingleLayer` unsignaled latch 成为默认策略，允许符合条件的单 layer buffer 在 fence signal 前先 latch | latch 与 acquire fence signal 不再保持简单的“必须先 signal 再 latch”假设 |
| Android 14～16 / API 34～36 | 两条数据源的公共模型延续 | 仍要固定设备、vendor build、刷新率和 Perfetto 版本 |
| Android 17 / API 37 | 本文核对的源码与 proto 版本；扩展 FrameTimeline jank bitmask | 使用 Android 17 调用名、emit 集合和五个新增 jank 值 |

所以联合诊断的范围从 Android 12 开始，这条路径依赖 FrameTimeline；Android 11 的 FrameTracer 可以作为历史兼容路径保留。Android10 及更早的目标 build 要另行检查实际数据源；本文不把 Android 11 的实现直接推广到旧版本，可以先使用当时可用的 BufferQueue、atrace、SF 与 fence 数据。


### 使用限制

FrameTracer 提供的是一组参考时间点和 importer 生成的阶段，端到端的用户可见延迟要把整条链路的数据组合起来才能得到。使用时要遵守以下条件：

- `QUEUE` 之后 Producer 仍可能写 buffer，完成时刻由 acquire fence 约束；
- `LATCH` 表示 SF 采纳 buffer，不保证内容已经完成读取或显示；
- `FALLBACK_COMPOSITION` 表示进入 client composition，不提供 RenderEngine 完成时刻；
- `PRESENT_FENCE` 是每个 display 的 present 反馈，不是每个 layer 的 release，也不是 panel 光学响应；
- FrameTimeline token 与 BufferQueue frame number 属于两套不同的 ID；
- phase 缺失、`dur = -1` 和 trace 尾部 pending fence 都要按缺失数据处理；
- 固定毫秒阈值只能作为筛选条件，帧预算应来自实际刷新率、内容帧率与 expected timeline。

在这些条件下分工是清楚的：FrameTimeline 负责选“哪一帧值得查”，FrameTracer 负责判断“buffer 路径哪一段出现等待”，线程、GPU、HWC 和 display 数据再解释等待来源。

### FrameTracer 部分的参考源码与验证材料

- [Android 17 `FrameTracer.h`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrameTracer/FrameTracer.h) 与 [`FrameTracer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrameTracer/FrameTracer.cpp)
- [Android 17 `Layer.cpp` 的六类 emit 调用](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.cpp)
- [Android 17 `graphics_frame_event.proto`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/graphics_frame_event.proto)
- [Android 17 `frame_timeline_event.proto`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/frame_timeline_event.proto)
- [Perfetto v57.2 GraphicsFrameEvent importer](https://raw.githubusercontent.com/google/perfetto/v57.2/src/trace_processor/importers/proto/graphics_frame_event_parser.cc)
- [Perfetto v57.2 importer diff test 与标准查询](https://raw.githubusercontent.com/google/perfetto/v57.2/test/trace_processor/diff_tests/parser/graphics/tests.py)
- [Perfetto FrameTimeline 文档](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android 图形同步框架](https://source.android.com/docs/core/graphics/sync)
- [kernel `android17-6.18-2026-06_r6` `sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)


## Expected、Actual 与 Jank 分类

事件生产路径明确后，FrameTimeline 就可以按 token 连接 App 和 SurfaceFlinger 了。它用一组可关联的帧 ID 记录调度预测、应用出帧、SurfaceFlinger 合成和显示提交；我们拿着它回答三个问题：哪一帧偏离了预测，偏差发生在应用侧还是显示合成侧，下一步该查看哪条线程或 buffer 路径。回答它们时，deadline miss、prediction error 和 composition 结果要分别读取。FrameTimeline trace 数据源从 Android 12 / API 31 起可用；本节代码中的 API 33 指 `Choreographer.VsyncCallback`、`FrameData` 与 `FrameTimeline` 公共 API 的引入版本，平台与查询环境的版本见本章开头的源码基线。

FrameTimeline 的内部对象与分类流程见 §2.12，buffer 阶段事件见本文前文，CUJ 聚合见 §14.7。这里我们集中处理 Expected/Actual 语义、API 33 回调、采集配置和可执行 SQL。

### 两类帧

FrameTimeline 同时记录应用的 SurfaceFrame 和 SurfaceFlinger 的 DisplayFrame。两类帧的 token 组合不同：

| 对象 | `surface_frame_token` | `display_frame_token` | 代表什么 |
| --- | ---: | ---: | --- |
| 应用 SurfaceFrame | 非空 | 非空 | 某进程向一个 layer 提交的一帧 |
| SF DisplayFrame | `NULL` | 非空 | SurfaceFlinger 组合后提交给某个 display 的一帧 |

token 在这里是用于关联记录的帧 ID。一个 DisplayFrame 可以组合来自多个进程、多个 layer 的 SurfaceFrame，因此多条应用行可以共享同一个 `display_frame_token`：我们用它从应用帧追到显示帧；而应用 Expected 与应用 Actual 之间的连接，要用同一 `upid` 下的 `surface_frame_token`。`upid` 是 Trace Processor 为进程分配的内部唯一 ID，可避免直接使用可能被系统复用的 PID。

<!-- gracker-diagram: ed14-13-actual-expected-display-matching-and-quality -->
![每条 Actual 分别查询共享 Expected 与 DisplayFrame](../../assets/diagrams/ch14/ed14-13-actual-expected-display-matching-and-quality.png)

图：示例关系是同upid和surface token下LayerA/B有独立Actual行，可共享Expected，并各自按display token关联同一DisplayFrame；Actual行逐条保留，不按token去重。Q1按upid+surface token LEFT查Expected，只有Expected恰1且Actual/Expected都闭合正值才算端点差，其余保留数量/raw/质量并返回NULL。Q3固定App/SF upid与machine，再按display token查surface token为NULL的DisplayFrame；候选0或>1保留App行和数量，SF详情NULL，不自动挑一行。多App/Layers共享display正常，Expected不直接生成DisplayFrame，连接分别由Actual记录的两类token发起。

DisplayFrame 的 protobuf 记录只有自己的 display token，没有 surface token。Perfetto v57.2 因此把 DisplayFrame 行的 `surface_frame_token` 保留为 `NULL`，也就是 SQL 中的空值，部分文档示例则把这一格显示为 0；查询时我们按字段是否为空区分两类帧，0 只是部分文档示例的展示写法。

数据覆盖上，标准 HWUI App Window 的 SurfaceFrame 最完整。SurfaceView 由独立 Producer 和独立 Surface 出帧，Perfetto 官方文档仍将其列为 FrameTimeline 不支持的路径；Camera、Video、游戏 Surface、WebView overlay 和跨进程嵌入也一样，要先确认实际生成并提交 buffer 的 Producer 与 layer，宿主窗口的 token 代替不了独立 Surface 的帧 ID。

### Expected 与 Actual 各自量什么

每个有可见帧的应用进程会得到 Expected Timeline 和 Actual Timeline，SurfaceFlinger 也有自己的一对 track；我们分两侧看。

#### 应用侧

- Expected slice 的起点是 Choreographer 回调被计划运行的时刻；slice 表示系统为应用准备该帧安排的时间窗口。
- Actual slice 通常从 `Choreographer#doFrame` 或 `AChoreographer_vsyncCallback` 开始运行的时刻起算，但实际起点不可用或预测过期时有替代路径。
- 对未丢弃、带 buffer 且完成信号有效的 SurfaceFrame，Actual 终点取 producer acquire fence signal 与 queue/post 时刻的较晚者；Android 17 的实现遇到 pending acquire fence 时，先回退到 queue 时刻。Dropped 帧以 `mDropTime` 结束，bufferless 记录另有路径，所以读 Actual 终点前，我们先确认这一帧属于哪种情况，再判断它是否代表“GPU 已完成”。

Android 17 的 `SurfaceFrame::traceActuals()` 在实际起点尚不可用时使用预测起点；预测过期时，改用该帧终点之前的替代时间作为起点，`trace()` 也不输出该帧的 Expected。所以遇到 `Expired Prediction` 时，Actual 的起点是替代时间，它的宽度要和实测的回调到完成时长分开看。缺少 Expected 还可能来自数据覆盖不足，我们要结合 `prediction_type` 判断。

`Choreographer#doFrame` 只覆盖主线程回调区间，正常出帧路径的 Actual SurfaceFrame 还考虑异步 GPU 工作和提交时刻，所以 `doFrame` 较短只说明主线程回调占用短。判断该帧有没有赶在 ready（应当就绪） deadline（必须准备完成的时间）之前就绪，我们还需核对 Actual 起止点的来源与完成信号状态。

另外，Android 17 的 trace 名为 `Choreographer#doFrame <vsyncId>`，例如 `Choreographer#doFrame 12345`；方括号形式不符合该 tag 的源码。

<!-- gracker-diagram: ch14-13-17-app-expected-actual -->
![App预期窗口与实际ready端点](../../assets/diagrams/ch14/ch14-13-17-app-expected-actual.png)

图：Expected描述计划窗口，Actual覆盖从应用提交到异步完成的时段。 pending acquire可回退queue；bufferless另有路径，Actual终点不统一证明GPU完成。

#### SurfaceFlinger 侧

SF Expected slice 表示当前 DisplayFrame 的预测工作窗口；SF Actual slice 从 SF 主线程开始处理该帧，覆盖 Composer 与 Display HAL（显示硬件抽象层）相关路径，终点是 Android 显示栈报告 on-screen update 的时刻。

这个 present 时间可以用于分析 Android 显示管线，面板像素的扫描与光学响应则不在它的覆盖范围内。要测从触摸到屏幕发光的端到端延迟，我们仍要同时记录输入时间戳、显示链路，并使用外部光学设备。


#### Expected 宽度与刷新周期的关系

Expected slice 的宽度来自该回调的调度预算，即系统预计 App 或 SF 完成工作的可用时间。官方示例中应用 Expected slice 约 20.5 ms，SF Expected slice 约 10.5 ms；我们校验它们的基准同样是调度预算，“90 Hz 就应固定为 11.1 ms”这把尺子量错了对象。

Android 17 的 `VSyncDispatchTimerQueueEntry::schedule()` 以预测的目标 VSYNC 为参考时间，并使用 `workDuration`、`readyDuration` 计算 wakeup（唤醒）与 ready 时刻：

```text
nextReadyTime  = nextVsyncTime - readyDuration
nextWakeupTime = nextReadyTime - workDuration
```

上面写的是候选时间。Android 17 的 `schedule()` 还把唤醒时刻夹到 `max(now, nextVsyncTime - workDuration - readyDuration)`，并受 VSYNC 选择与重新调度的约束；实际唤醒以夹取和重新调度的结果为准，过去的候选时刻只作参考。理解了这一点就能看出，固定的“VSYNC-app 提前 1～3 ms、再叠加 SF 预算”模型只覆盖静态场景，动态刷新率、不同工作预算、VSync 重同步或 Buffer Stuffing 都在它的范围之外；所以我们反推 Expected slice 时以公式为准。

<!-- gracker-diagram: ch14-13-19-dynamic-work-ready-budget -->
![动态work与ready预算决定候选唤醒](../../assets/diagrams/ch14/ch14-13-19-dynamic-work-ready-budget.png)

图：目标VSYNC、ready预算与work预算决定调度候选，实际唤醒还受now和重新调度约束。 Expected宽度来自调度预算；固定提前1–3ms模型只覆盖静态场景，调度逻辑以实际版本的公式为准。

### Actual slice 的三组字段

Actual slice 至少包含以下三组相互独立的信息：

| 字段 | 问题 | 常见值 |
| --- | --- | --- |
| `present_type` | 该帧何时 present | `Early Present`<br>`On-time Present`<br>`Late Present`<br>`Dropped Frame` |
| `on_time_finish` | 生产该帧的工作是否按时结束 | 0 或 1 |
| `jank_type` / `jank_tag` | FrameTimeline 检测到的原因，以及原因归在当前进程还是其他进程 | `App Deadline Missed`<br>`Buffer Stuffing`<br>`Self Jank`<br>`Other Jank` 等 |

时间轴上的偏差适合我们发现候选帧，分类字段则说明系统怎样判断这一帧。`on_time_finish = 0` 只表示工作超出 ready deadline，拿它过滤全部 jank 会漏帧：Buffer Stuffing 常见 `on_time_finish = 1` 和 `Late Present` 同时出现，应用生产工作虽然按时结束，队列中积压的 buffer 仍会增加输入延迟。

<!-- gracker-diagram: ch14-13-20-independent-frame-fields -->
![present、ready与jank类别分别回答不同问题](../../assets/diagrams/ch14/ch14-13-20-independent-frame-fields.png)

图：present类型、按时完成和jank归属需要联合读取。 on_time_finish=1仍可能Buffer Stuffing；关键路径上的因果关系要在颜色与分类之外另找。

Perfetto UI 用颜色表示状态，以及原因归在当前进程还是其他进程：

| 颜色 | UI 含义 | 判读 |
| --- | --- | --- |
| 绿色 | good frame | 没有检测到 jank |
| 浅绿色 | high-latency state | 帧节奏可能平滑，但帧持续晚 present，输入延迟增加 |
| 红色 | self jank | 当前 slice 所属进程被判为原因 |
| 黄色 | other jank | 只用于应用 track；当前应用帧受 SF/display 侧问题影响 |
| 蓝色 | dropped frame | 应用状态更新未及时交给 RenderThread，或 SF 选择较新的显示帧 |

Android 17 `SurfaceFrame::isSelfJanky()` 将 `AppDeadlineMissed`、`AppResyncedJitter` 和 `Unknown` 视为应用自身 jank；SF scheduling、SF CPU/GPU deadline、Display HAL 和 Prediction Error 则形成系统侧原因。看到黄色，我们只知道 FrameTimeline 把当前帧归到了系统侧，而复杂 layer、GPU 负载或 composition 变化仍可能由应用行为触发，排障时还要顺着 flow（跨 track 的事件关联线）检查 layer 和系统负载。


`jank_type` 是把 bitmask 转换成的字符串，一帧可以同时带多个原因。Perfetto v57.2 还提供 `jank_tag`，把结果归并为 `Self Jank`、`Other Jank`、`Buffer Stuffing`、`SurfaceFlinger Stuffing`、`Dropped Frame`、`Non-perceivable Jank` 等预计算类别。所以我们做统计时优先用这个分类，省去靠字符串包含关系自行分组。

Android 17 的 Actual SurfaceFrame protobuf 记录还包含 `present_delay_millis`、`vsync_resynced_jitter_millis`、`jank_severity_type` 与 `jank_severity_score`，前两者分别是 present 延迟与 VSync 重同步抖动；DisplayFrame 没有 VSync 重同步抖动字段。Perfetto v57.2 在内置表中把 severity score 命名为 `jank_score`。这些值可以描述偏差幅度和严重程度，我们把它们和 `jank_type`、present 状态与采集版本放在一起读，jank 判定也在这个上下文里下。protobuf 中带 `experimental` 的 jank、present 与 debug 字段明确标注为调试数据，正式 jank 指标要避开它们。

### API 33 的 `FrameData` 用法

API 33 新增 `Choreographer.postVsyncCallback(VsyncCallback)`。这个一次性回调接收 `FrameData`，公开方法如下：

| 类型 | 方法 | 返回内容 |
| --- | --- | --- |
| `FrameData` | `getFrameTimeNanos()` | 当前回调使用的 frame time |
| `FrameData` | `getFrameTimelines()` | 按时间排序的候选 `FrameTimeline[]` |
| `FrameData` | `getPreferredFrameTimeline()` | 平台当前选中的候选 timeline |
| `FrameTimeline` | `getVsyncId()` | 与 HWUI、SurfaceFlinger trace 关联的 VSYNC id |
| `FrameTimeline` | `getExpectedPresentationTimeNanos()` | 预测 present 时间，使用 `System.nanoTime()` 时基 |
| `FrameTimeline` | `getDeadlineNanos()` | 该候选帧应当 ready 的时间，使用 `System.nanoTime()` 时基 |

`FrameData.getLastFrameTimeNanos()`、`FrameData.getIntervalNanos()`、`Choreographer.getFrameData()` 都不属于公共 API。deadline 要求应用的 buffer 与 GPU 工作赶在它之前满足后续 Consumer 的读取条件，主线程 CPU 工作结束时间只是其中一段。

下面的 Java 片段演示如何在 API 33+ 复制一次回调中的标量值。

```java
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
    Choreographer choreographer = Choreographer.getInstance();
    choreographer.postVsyncCallback(frameData -> {
        Choreographer.FrameTimeline preferred =
                frameData.getPreferredFrameTimeline();

        long frameTimeNanos = frameData.getFrameTimeNanos();
        long vsyncId = preferred.getVsyncId();
        long deadlineNanos = preferred.getDeadlineNanos();
        long expectedPresentNanos =
                preferred.getExpectedPresentationTimeNanos();

        recordFramePlan(
                frameTimeNanos,
                vsyncId,
                deadlineNanos,
                expectedPresentNanos);
    });
}
```

这段代码要在带 `Looper`（Android 线程消息循环）的线程调用，回调会在 `Choreographer` 绑定的同一线程执行。`FrameData` 与其中的 `FrameTimeline` 只在 `onVsync` 执行期间有效，Android 17 源码在回调外访问时会抛出 `IllegalStateException`，所以需要异步记录时，我们只复制 `long` 等标量值。`postVsyncCallback()` 执行一次后会移除，连续观测要由调用方再次注册，并控制日志写入和对象分配成本。

<!-- gracker-diagram: ch14-13-22-callback-lifetime -->
![API33回调只复制有效期内的标量](../../assets/diagrams/ch14/ch14-13-22-callback-lifetime.png)

图：在绑定Looper线程的一次性VsyncCallback中读取preferred计划并复制标量。 FrameData/FrameTimeline回调外访问可抛异常；长度动态，连续观测需再次注册并控制记录开销。

Android 17 内部的 `DisplayEventReceiver.VsyncEventData` 为候选数组预留 7 个槽位，但 `FrameData.update()` 会按事件携带的 `frameTimelinesLength` 重新分配数组。公共 API 没有承诺固定返回 7 项，业务代码应读取实际数组长度，并使用平台标出的 preferred 项。

这些 API 提供的是本次回调可选的调度计划；应用进程只凭 `FrameData` 得到的就止于这些计划，最终 present、SF 分类、其他 layer 与 Display HAL 结果要由 FrameTimeline trace 补上。

### 启用数据源与采集

FrameTimeline 是原生 Perfetto 数据源 `android.surfaceflinger.frametimeline`。`gfx`、`view` 属于 atrace category，可以补充 `Choreographer#doFrame`、`DrawFrame` 和图形 slice，但 FrameTimeline 数据源要由上面的配置单独打开。

下面的配置片段同时启用 FrameTimeline、FrameTracer、应用图形 slice 和线程调度信息，需合并到已经定义采集时长与 buffer 的完整配置中。

```textproto
data_sources {
  config { name: "android.surfaceflinger.frametimeline" }
}
data_sources {
  config { name: "android.surfaceflinger.frame" }
}
data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      ftrace_events: "power/cpu_frequency"
      atrace_categories: "view"
      atrace_categories: "gfx"
      atrace_categories: "wm"
      atrace_apps: "com.example.app"
    }
  }
}
```

采集时长和 buffer 容量按复现窗口、设备内存与实际数据速率设定，每个场景各有合适的值。`android.surfaceflinger.frame` 是可选的 buffer 阶段数据源，见本文前半部分。定位单个应用时，我们把 `atrace_apps` 换成目标包名；使用全局 `*` 会增加 ftrace 数据量。生产问题还要按待验证的原因加入 GPU counter、Binder、memory 或 power 数据，避免无关数据占满 ring buffer（写满后覆盖旧数据的环形缓冲区）。

下面的命令使用文本配置采集并拉回 trace。

```bash
adb push frame_timeline.pbtxt /data/local/tmp/
adb shell perfetto --txt \
  -c /data/local/tmp/frame_timeline.pbtxt \
  -o /data/misc/perfetto-traces/frame_timeline.perfetto-trace
adb pull /data/misc/perfetto-traces/frame_timeline.perfetto-trace
```

命令依次把文本配置推到设备、启动 Perfetto 采集，再把 trace 文件拉回电脑。采集结束后，我们先在 Trace Processor 中确认两张 FrameTimeline 表有数据；若 UI 缺少应用 Expected/Actual track，再依次检查平台是否为 Android 12+、原生数据源是否启用、目标应用在采集区间内是否产生可见帧，以及目标路径是否属于独立 Surface 或未覆盖的 SurfaceView。


### UI 排障顺序

一次可靠的帧级分析，我们可以按下面的顺序进行：

1. 在目标进程下选中红色、黄色、浅绿色或蓝色 Actual slice，记录 `surface_frame_token`、`display_frame_token`、layer、`jank_tag`、`jank_type`、`present_type` 和 `on_time_finish`。
2. 用 `surface_frame_token` 找同进程的 Expected slice，比较计划起点、实际回调起点、ready 窗口和 Actual 终点。
3. 沿 UI flow（跨 track 的关联线）跟到 SurfaceFlinger 的 DisplayFrame。一个显示帧可能连接多条应用 layer，不要把同 token 的所有行当成重复数据。
4. `Self Jank` 时检查同一 VSYNC id 的 `Choreographer#doFrame <id>`、RenderThread `DrawFrame <id>`、CPU scheduling（调度状态）、GPU 与 acquire fence。
5. `Other Jank` 时检查 SF actual track、composition type、RenderEngine、HWC/Display HAL、刷新率和 mode/power change。
6. `Buffer Stuffing` 时检查 Producer 的提交节奏、连续 late present、dequeue 阻塞和 FrameTracer phase（阶段区间）；这类高延迟状态下 `on_time_finish = 1` 仍可能出现。

`doFrame` 较长只能说明主线程回调占用明显；`doFrame` 较短而 Actual 较长时，RenderThread、GPU、提交等待或 Producer 与 SF 的交接过程仍可能有问题，要确认原因，还需查询对应线程、GPU、fence 或 BufferQueue 数据。


### Perfetto SQL：按帧身份对齐

`expected_frame_timeline_slice` 与 `actual_frame_timeline_slice` 是公开查询对象，直接查询即可，无需先 INCLUDE `android.frames.timeline`：importer 写入 slice 及参数，prelude 生成对应的查询对象。固定基线下的 prelude 使用 `CREATE PERFETTO TABLE`，所以它们更准确的出身是“prelude 生成的查询对象”，和“直接由 importer 独立写入的底层表”是两回事。

查询时，共同身份字段与 Actual 分类字段要分开用，`present_type/on_time_finish/jank_type/jank_tag` 只在 Actual 侧存在。我们先确认目标 `upid` 与 SF 的 `upid`，把示例里的 123/456 替换掉；包名只用于找候选。查询结果同时保留原始 ID、区间质量与 `Is Buffer?`，后者来自参数，可为 Yes/No/Unspecified。

#### 查询 1：逐帧比较应用 Expected 与 Actual

下面的查询先选定已确认 upid 的 SurfaceFrame，再用 `upid + surface_frame_token` LEFT 连接 Expected。Expected 的数量、闭合质量或缺失会影响能否计算终点差；每条 Actual 独立保留，我们不按 Layer 强行连接共享的 Expected。

```sql
WITH app_actual AS (
  SELECT a.*, EXTRACT_ARG(a.arg_set_id, 'Is Buffer?') AS is_buffer
  FROM actual_frame_timeline_slice a
  WHERE a.upid = 123 AND a.surface_frame_token IS NOT NULL
), expected AS (
  SELECT upid, surface_frame_token, COUNT(*) AS expected_count,
         MIN(id) AS expected_id, MIN(ts) AS expected_ts,
         MIN(dur) AS expected_dur
  FROM expected_frame_timeline_slice
  WHERE surface_frame_token IS NOT NULL
  GROUP BY upid, surface_frame_token
)
SELECT a.id AS actual_id, a.track_id, a.upid, a.layer_name,
       a.surface_frame_token, a.display_frame_token, a.is_buffer,
       a.ts AS actual_ts_ns, a.dur AS raw_actual_dur_ns,
       CASE WHEN a.dur = -1 THEN 'open' WHEN a.dur = 0 THEN 'zero'
            WHEN a.dur > 0 THEN 'closed-positive' ELSE 'invalid' END
         AS actual_duration_status,
       COALESCE(e.expected_count, 0) AS expected_count,
       CASE WHEN e.expected_count = 1 THEN e.expected_id END AS expected_id,
       CASE WHEN e.expected_count = 1 THEN e.expected_ts END AS expected_ts_ns,
       CASE WHEN e.expected_count = 1 THEN e.expected_dur END AS expected_dur_ns,
       CASE WHEN a.dur > 0 AND e.expected_count = 1 AND e.expected_dur > 0
         THEN (a.ts + a.dur - e.expected_ts - e.expected_dur) / 1e6 END
         AS end_delta_ms,
       a.present_type, a.on_time_finish, a.jank_tag, a.jank_type
FROM app_actual a LEFT JOIN expected e USING (upid, surface_frame_token)
ORDER BY a.ts, a.id;
```

`end_delta_ms` 仅在 Actual 与唯一 Expected 都闭合且为正时计算。它是两端点之差，还称不上完整的 jank 判定；其余情况返回 NULL 并保留质量列。若同一 token 对应多个 layer，结果会保留多条 Actual 行，每一行都代表一个 layer，用 `DISTINCT` 去重会把真实信息藏起来。


#### 查询 2：按原因归属、present 与 ready 状态统计

下面的查询保留 Buffer Stuffing、Dropped Frame 和 non-perceivable 状态，我们不使用 `on_time_finish = 0` 预先删行。

```sql
SELECT a.upid, a.layer_name,
  EXTRACT_ARG(a.arg_set_id, 'Is Buffer?') AS is_buffer,
  a.jank_tag, a.jank_type, a.present_type, a.on_time_finish,
  COUNT(*) AS surface_frame_rows,
  SUM(a.dur > 0) AS closed_positive_rows,
  SUM(a.dur = 0) AS zero_rows, SUM(a.dur = -1) AS open_rows,
  AVG(CASE WHEN a.dur > 0 THEN a.dur END) / 1e6 AS avg_closed_ms,
  MAX(CASE WHEN a.dur > 0 THEN a.dur END) / 1e6 AS max_closed_ms
FROM actual_frame_timeline_slice a
WHERE a.surface_frame_token IS NOT NULL AND a.upid = 123
GROUP BY a.upid, a.layer_name, is_buffer,
         a.jank_tag, a.jank_type, a.present_type, a.on_time_finish
ORDER BY surface_frame_rows DESC;
```

这里的统计单位是 SurfaceFrame 结果行，和独立的 App 回调数或 DisplayFrame 数是两回事；同一 token 的多个 Layer 分别计数。开放、零时长与 bufferless 记录单独可见，平均值只纳入闭合的正时长。分类字段能帮助区分工作是否按时、present 类型、stuffing 及当前进程归属；具体字段没采到时就保留未知，补成正常值会引入假数据。`dur` 来自 FrameTimeline 的 Actual slice，主线程、GPU、端到端显示耗时分别要到各自的数据里去量。


#### 查询 3：把应用帧连接到 SF DisplayFrame

下面的查询先把已确认的 App/SF 实例和 machine 范围固定，再按 display token 查 DisplayFrame。候选数量原样保留；只有唯一候选时才输出 SF 身份和分类，缺失或多个匹配时不自动选一行。

```sql
WITH app_frame AS (
  SELECT a.*, p.machine_id
  FROM actual_frame_timeline_slice a JOIN process p USING (upid)
  WHERE a.surface_frame_token IS NOT NULL AND a.upid = 123
), display_candidates AS (
  SELECT a.*, p.machine_id,
    COUNT(*) OVER (PARTITION BY p.machine_id, a.display_frame_token)
      AS candidate_count
  FROM actual_frame_timeline_slice a JOIN process p USING (upid)
  WHERE a.surface_frame_token IS NULL AND a.upid = 456
), display_summary AS (
  SELECT machine_id, display_frame_token, MAX(candidate_count) AS candidate_count,
    MAX(CASE WHEN candidate_count = 1 THEN id END) AS sf_actual_id,
    MAX(CASE WHEN candidate_count = 1 THEN upid END) AS sf_upid,
    MAX(CASE WHEN candidate_count = 1 THEN jank_tag END) AS sf_jank_tag,
    MAX(CASE WHEN candidate_count = 1 THEN jank_type END) AS sf_jank_type,
    MAX(CASE WHEN candidate_count = 1 THEN present_type END) AS sf_present_type
  FROM display_candidates GROUP BY machine_id, display_frame_token
)
SELECT app.id AS app_actual_id, app.upid AS app_upid, app.layer_name,
  app.surface_frame_token, app.display_frame_token, app.machine_id,
  EXTRACT_ARG(app.arg_set_id, 'Is Buffer?') AS is_buffer,
  app.jank_tag AS app_jank_tag, app.jank_type AS app_jank_type,
  COALESCE(sf.candidate_count, 0) AS sf_candidate_count,
  sf.sf_actual_id, sf.sf_upid, sf.sf_jank_tag, sf.sf_jank_type,
  sf.sf_present_type
FROM app_frame app LEFT JOIN display_summary sf
 ON sf.display_frame_token = app.display_frame_token
 AND sf.machine_id IS app.machine_id
ORDER BY app.ts, app.id;
```

一个 SF DisplayFrame 对应多条应用 SurfaceFrame，查询结果出现重复的 `display_frame_token` 是正常的多对一关系。这里的 SF 实例用已确认的 upid 固定；SF 候选数为 0 或大于 1 时，回查数据覆盖、token 范围、进程和 machine，缺失或歧义原样留在结果里。排查单帧时，我们还可以借助 UI flow——它保留时间位置与其他 layer，通常比只看表格直观。


### Android 17 新增的分类

Android 17 `frame_timeline_event.proto` 继续用 bitmask 表示原因，并在 Android 16 固定 tag 的基础上加入五项分类：

| bit | Android 17 枚举 | 诊断含义 |
| ---: | --- | --- |
| 2048 | `JANK_NON_ANIMATING` | 非动画内容或无法按动画节奏解释的 present 状态；源码将其放入 non-jank bitmask |
| 4096 | `JANK_APP_RESYNCED_JITTER` | 应用 VSYNC 重同步相关抖动 |
| 8192 | `JANK_DISPLAY_NOT_ON` | display 未处于 on 状态 |
| 16384 | `JANK_DISPLAY_MODE_CHANGE_IN_PROGRESS` | 显示模式切换进行中 |
| 32768 | `JANK_DISPLAY_POWER_MODE_CHANGE_IN_PROGRESS` | 显示电源模式切换进行中 |

后三项 display 状态会影响“用户是否能感知”和原因归属，把它们整批算进应用 jank rate（卡顿帧比例）会把系统状态记到应用头上。Perfetto v57.2 已把 bitmask 转换为 `jank_type`、`jank_tag`、`jank_severity_type` 和 `jank_score`；自动化报告应保存原始类型和工具版本，避免把不同 Perfetto 版本生成的字段混进同一比较基线。

Buffer Stuffing、SurfaceFlinger Stuffing、Non Animating 和三项 display 状态在 Android 17 `FrameTimeline.cpp` 中都位于 non-jank bitmask。这些位单独出现时不会增加 `jank_severity_score`，却仍可能描述高延迟、不可感知或显示状态变化。我们写性能报告时对它们分别统计：全部并入 `No Jank` 会掩盖高延迟状态，全部算作应用 jank 会把系统问题记到应用头上。


### 按出图路径选择主要记录

不同渲染路径使用的 Producer、Surface、layer 和 fence 不同，我们分析时可按下表选择优先用于定位帧的记录：

| 出图路径 | 优先用于定位帧的记录 | 补充证据 |
| --- | --- | --- |
| 标准 View/Compose App Window | App Window 的 SurfaceFrame token | MainThread、RenderThread、HWUI、GPU、FrameTracer |
| SurfaceView / 游戏独立 Surface | 先找独立 layer；App Timeline 可能缺失 | Producer 线程、BufferQueue、FrameTracer、GPU |
| TextureView | 宿主 App Window token | 外部 SurfaceTexture Producer 与宿主合成时序 |
| Camera / Video Surface | preview/video layer 的 present 节奏 | HAL、codec、acquire fence；fence 来源未必是 GPU |
| Tunneled / sideband video | FrameTimeline 可能无法覆盖逐帧 buffer | HWC、HAL、sideband（视频经专用硬件路径交给显示系统）与显示状态 |
| WebView / Flutter / 跨进程嵌入 | 区分宿主窗口和独立 overlay | 各进程 layer、flow、buffer 与 composition type |
| Software / 离屏渲染 | 只有最终提交到可见 Surface 的帧可能进入 FrameTimeline | CPU raster（CPU 像素绘制）、Bitmap/ImageReader Consumer 与后续上传或提交 |
| Native EGL / Vulkan | 优先定位 ANativeWindow 对应的 layer | 引擎线程、swap/present、GPU queue、BufferQueue 与 fence |
| 多窗口 / 多 display | 每个可见窗口或独立 Surface 分别找 layer | 窗口可见性、目标 display、刷新模式与同一 DisplayFrame 的 layer 集合 |

`queueBuffer` 返回只代表 Producer 已提交 buffer；acquire fence 决定 Consumer 何时可以安全读取。present fence 按 display/frame 生成，release fence 按 layer/frame 生成并决定旧 buffer 何时可复用。release fence 的时机与 BufferQueue frame number，都在 FrameTimeline 的 present 时间和 token 能给出的范围之外。

### 不同 Android 版本的能力

FrameTimeline 的公共模型随版本演进；我们先把目标设备的版本对上，再看它对分析的影响。

| 平台 | 能力 | 分析影响 |
| --- | --- | --- |
| Android 12 / API 31 | FrameTimeline 数据源进入平台 | Expected/Actual track 与两张内置表可用于判断帧是否偏离计划及原因归属 |
| Android 13 / API 33 | 公共 `VsyncCallback`、`FrameData`、`FrameTimeline` | 应用可在回调内读取候选 deadline、expected present 与 VSYNC id |
| Android 14～16 / API 34～36 | 公共模型延续，分类和调度实现继续演进 | 固定设备 build、刷新率和 Perfetto 版本后再比较 |
| Android 17 / API 37 | 本文核对的平台源码与 protobuf 版本 | 使用动态 work/ready budget、Android 17 jank bitmask 与 v57.2 表结构 |

FrameTimeline trace 的最低平台是 Android 12，API 33 只限定应用代码示例。结论范围不包含 Android 17 之后的行为。

### 使用限制

- Expected 是调度预测窗口，不是刷新周期的同义词。
- Actual 应用 slice 的常规终点取 acquire fence signal 与 queue/post 的较晚时刻；pending acquire、dropped、bufferless 和替代起点要分别解释，Actual 宽度要先对照这些情况来读，再看它能否代表实测的 GPU 或回调耗时。
- `on_time_finish`、`present_type`、`jank_type`、`jank_tag` 要联合判断。
- `surface_frame_token` 对齐同一应用帧；`display_frame_token` 连接应用帧与显示帧。
- 一个 display frame 可以组合许多 layer，重复的 display token 不表示重复采样。
- 红色和黄色只提示原因归在哪一侧；确认 CPU、GPU、HWC 或队列问题时，仍需查看对应数据。
- SurfaceView 与独立 Surface 先确认覆盖范围，缺少 App Timeline 说明不了没有出帧。
- present 是 Android 显示栈报告的时间，release 和 panel 光学时刻需要其他数据。

在这些条件下，我们的用法是：先用 FrameTimeline 选择问题帧、判断原因归在 App 侧还是 SF 侧，再用线程、GPU、FrameTracer、HWC 与 display 数据解释等待发生在哪里。

## 小结

回到开头的问题：FrameTimeline 用 expected/actual 时间和 frame token 选出异常帧、区分 App 与 SurfaceFlinger 侧原因，FrameTracer 用 BufferQueue frame number 和 Graphics Frame Event 补充 queue、acquire、latch、composition 与 present 阶段。两套 ID 各自独立，各阶段时长也只覆盖自己那段路径，端到端可见延迟要把整条链路组合起来看。我们的使用顺序是先用 FrameTimeline 定帧，再用 FrameTracer、线程状态、GPU/HWC 和 fence 数据解释等待，这样才不会把颜色或单个时间点直接写成根因。

## FrameTimeline 参考源码与验证材料

- [Android 17 `Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)
- [API 33 `Choreographer.FrameData`](https://developer.android.com/reference/android/view/Choreographer.FrameData)、[`FrameTimeline`](https://developer.android.com/reference/android/view/Choreographer.FrameTimeline) 与 [`VsyncCallback`](https://developer.android.com/reference/android/view/Choreographer.VsyncCallback)
- [Android 17 `Scheduler/FrameTimeline.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)
- [Android 17 `VSyncDispatchTimerQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/VSyncDispatchTimerQueue.cpp)
- [Android 17 `frame_timeline_event.proto`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/frame_timeline_event.proto)
- [Perfetto FrameTimeline 官方文档](https://perfetto.dev/docs/data-sources/frametimeline)
- [Perfetto v57.2 FrameTimeline importer](https://github.com/google/perfetto/blob/v57.2/src/trace_processor/importers/proto/frame_timeline_event_parser.cc)
- [Perfetto v57.2 `android.frames.timeline` 标准库](https://github.com/google/perfetto/blob/v57.2/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql)
