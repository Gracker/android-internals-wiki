---
title: 卡顿分析方法、典型场景与案例
chapter: '7.2'
section: '7.2'
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-20'
last_verified_against: AOSP android-17.0.0_r1 FrameTimeline/HWUI/FrameMetrics/Perfetto stdlib/SystemUI/Back/Thermal, android17-6.18-2026-06_r6, AndroidX Activity 1.8.0/RecyclerView 1.4.0/Fragment 1.8.9, Perfetto v58.2 wattson_jank_cuj.pb, Android Developers 与公开案例原文
last_source_verified_at: '2026-12-20T16:22:09+08:00'
last_idle_audit_at: '2026-12-08T14:42:25+08:00'
confidence: medium-high
consolidated_from:
- src/part2-performance/ch07-smoothness/15-scenario-playbooks.md
- src/part2-performance/ch07-smoothness/03-jank-methodology.md
- src/part2-performance/ch07-smoothness/04-typical-scenarios.md
- src/part2-performance/ch07-smoothness/06-case-studies.md
sources:
- type: blog
  path: obsidian/Personal-Knowlodge/source/Android-Perfetto-03-how-to-analysis-perfetto.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/android-systrace-smooth-in-action-2.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/android-systrace-smooth-in-action-3.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/Android-Perfetto-09-CPU.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/2026-03-07_wechat_Android深入卡顿分析与实践.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/2026-03-07_wechat_Android卡顿监测的方方面面.md
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://perfetto.dev/docs/data-sources/cpu-scheduling
- type: official
  path: https://perfetto.dev/docs/concepts/config
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs
- type: official
  path: https://perfetto.dev/docs/analysis/trace-processor
- type: official
  path: https://perfetto.dev/docs/instrumentation/tracing-sdk
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: official
  path: https://developer.android.com/topic/performance/jankstats
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameMetrics.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql
- type: official
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_trace.h
- type: blog
  path: obsidian/Personal-Knowlodge/source/Android-Perfetto-07-MainThread-And-RenderThread.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/Android-Perfetto-05-Chorergrapher.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/Android-Perfetto-06-Why-120Hz.md
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/test/data/wattson_jank_cuj.pb.sha256
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder_breakdown.sql
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
- type: official
  path: https://developer.android.com/about/versions/16/behavior-changes-16
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/content/ComponentCallbacks2.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationRowContentBinderImpl.kt
- type: official
  path: https://developer.android.com/stories/games/netmarble-got-adpf
- type: official
  path: https://developer.android.com/reference/android/os/health/SystemHealthManager
- type: official
  path: https://developer.android.com/reference/android/os/PowerManager
- type: blog
  path: obsidian/Personal-Knowlodge/source/Android-Jank-Due-To-App.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/Android-Jank-Due-To-System.md
- type: blog
  path: obsidian/Personal-Knowlodge/source/Android-Jank-Due-To-Low-Memory.md
- type: blog
  path: https://www.androidperformance.com/2019/09/18/Android-Jank-Due-To-Low-Memory/
- type: blog
  path: https://cloud.tencent.com/developer/article/2372774
- type: official
  path: https://developer.android.com/topic/performance/recycler-view
- type: official
  path: https://developer.android.com/reference/android/content/ComponentCallbacks2
- type: official
  path: https://developer.android.com/reference/android/window/OnBackAnimationCallback
- type: official
  path: https://developer.android.com/reference/androidx/activity/OnBackPressedCallback
- type: official
  path: https://developer.android.com/reference/android/window/OnBackInvokedDispatcher
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/OnBackInvokedDispatcher.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/WindowOnBackInvokedDispatcher.java
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/activity/activity/1.8.0/activity-1.8.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/recyclerview/recyclerview/1.4.0/recyclerview-1.4.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/fragment/fragment/1.8.9/fragment-1.8.9-sources.jar
- type: official
  path: https://android.googlesource.com/platform/hardware/libhardware/+/android-17.0.0_r1/include_all/hardware/hwcomposer2.h
tags:
  - jank
  - methodology
  - perfetto
  - systrace
  - frametimeline
  - framemetrics
  - cpu
  - checklist
related_chapters:
- '7.1'
- '2.3'
- '2.4'
- '2.9'
- '2.2'
- '1.1'
- '14.2'
- '4.3'
status: finalized
last_rework_at: '2026-12-20T09:42:35+08:00'
last_consolidated_at: '2026-08-24'
---

# 卡顿分析方法、典型场景与案例

一帧的实际时长（Actual）只有 4.96 ms，预期窗口（Expected）有 13.41 ms，为什么 Perfetto 还标了 `App Deadline Missed`？看两条记录的起点就明白了：这帧晚了 10.53 ms 才开始，结束时已经超出预期 2.08 ms。下文用同一份公开 trace（跟踪记录）复查这帧，再看怎样沿线程、GPU 和显示合成的记录追查原因。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

## 从异常帧到责任阶段

### 分析目标：把异常帧变成可复核因果链

拿到 trace，我们先把用户说的“卡了一下”对应到具体帧，再沿记录追到该负责的阶段。Android 12 起，标准 HWUI 窗口可以从 FrameTimeline（逐帧时间线）入手，关联 SurfaceFrame（某个 Surface 的一帧）和 DisplayFrame（一次显示合成帧）。没有这两条记录时，先对照交互标记、窗口指标和目标图层的更新，把能确认的时间范围写清楚。

我们按下面的顺序收集和使用信息：

1. 复现并固定环境；
2. 检查 trace是否已包含所需 probe（采集探针）；
3. 有 FrameTimeline 时，在里面选中异常 SurfaceFrame，沿关联线找到对应的 DisplayFrame；
4. 按 JankType 选择 App、SurfaceFlinger、HWC（Hardware Composer，硬件合成器）/display（显示末端）或 buffer（图形缓冲区）路径；
5. 在帧窗口内分析线程状态、Binder、GC（垃圾回收）、I/O、GPU 与 fence（同步栅栏）；
6. 用相同设备状态和操作脚本验证修复。

每一步我们都记下帧 token（标识）、进程、线程、layer 和时间区间；界面里位置相邻的 slice 可能属于后台事件，所以归组按 token 和时间区间来，光凭位置容易误归因。

### 抓取前先固定现场

进入采集之前，我们先固定现场。复现记录至少要包含：设备与 build、应用版本、刷新率/显示模式、温控状态、是否充电、前后台状态、页面与手势脚本、复现次数，以及首次运行还是稳态运行。涉及 SurfaceView、WebView、Camera、Video、Flutter、游戏或 Native Graphics 时，还要记录 Producer（图形内容生产者）、Surface 与 layer 结构。

“竞品不卡”是一条比较线索：两个应用可能使用不同的刷新率请求、Surface 结构、解码路径和画质，设备或系统瓶颈要先排除。问题只在低端设备上复现时，我们先把计算量、内存带宽、GPU、I/O 与温控因素分开看，再判断是不是 CPU 调度的问题。

采集时长由复现概率决定。稳定复现适合短 trace，以减少无关数据；偶发问题适合使用 ring buffer（环形缓冲区）、触发式停止或多轮采样。trace buffer（跟踪缓冲区）的大小要覆盖目标窗口，采集结束还要检查有没有丢数据。

### 基础 Perfetto 配置

这份配置用于 Android 12 及以上的标准 HWUI（Android 硬件加速 UI 渲染器）窗口。把 `com.example.app` 换成目标包名，按复现时长调整 `duration_ms` 和缓冲区大小。这里用文本格式方便手工调试；自动化采集宜用[二进制 TraceConfig](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/concepts/config.md)，以免字段改名等变化破坏脚本。改用触发式采集时，去掉固定的 `duration_ms`，另配触发条件和超时。

Android 8 上可以用 Systrace 和 FrameMetrics 对齐操作与窗口帧。Android 9 起系统内置 `traced`，设备端 `perfetto --txt` 从 Android 10 起才支持。Android 9–11 上按设备支持情况采集调度和 atrace，去掉下面的 FrameTimeline 数据源，用 `doFrame`、渲染线程和窗口指标缩小范围。

```protobuf
buffers: {
  size_kb: 65536
  fill_policy: RING_BUFFER
}

data_sources: {
  config {
    name: "linux.ftrace"
    target_buffer: 0
    ftrace_config {
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      ftrace_events: "sched/sched_blocked_reason"
      ftrace_events: "power/cpu_frequency"
      ftrace_events: "power/cpu_idle"
      ftrace_events: "binder/binder_transaction"
      ftrace_events: "binder/binder_transaction_received"
      ftrace_events: "binder/binder_return"

      atrace_categories: "gfx"
      atrace_categories: "view"
      atrace_categories: "input"
      atrace_categories: "wm"
      atrace_categories: "am"
      atrace_categories: "dalvik"
      atrace_apps: "com.example.app"
    }
  }
}

data_sources: {
  config {
    name: "linux.process_stats"
    target_buffer: 0
    process_stats_config {
      scan_all_processes_on_start: true
    }
  }
}

data_sources: {
  config {
    name: "android.surfaceflinger.frametimeline"
    target_buffer: 0
  }
}

duration_ms: 15000
```

`linux.process_stats` 在采集开始时扫描已有进程，方便后面的 SQL 按进程名查找。`linux.ftrace` 请求应用和系统的 atrace 标记、调度、阻塞原因、CPU 频率变化和 Binder 事件。`power/cpu_frequency` 只在频率变化时上报，开头空一段，CPU 也可能在跑；有没有在跑，这条轨道看不出来。需要初始频率时，可按[频率采集说明](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/cpu-freq.md)加上 `linux.sys_stats` 轮询，先确认设备支持。

GPU 渲染阶段、内存计数器、heapprofd（堆分配采样工具）、温控和厂商图形数据源按问题选用。一次打开太多高频探针，会增加采集开销，也会缩短环形缓冲区能保留的时间。

heapprofd 从 Android 10 起可用，默认采样原生堆分配并跟踪释放。在 user 构建上，目标应用须标为 debuggable 或 profileable。Android 10、11 上，`sampling_interval_bytes` 要保持非 0 值，设为 0 会让目标进程崩溃。Android 12 和部分 Android 13 设备上，Java 调用栈可能因 ART 版本只显示 `unknown`，这一问题在 Android 13 QPR1 修复。采集前先核对[各版本的已知限制](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md#known-issues)。

我们要查的是谁分配了 Java 对象，还是谁还持有它？Android 12 起，heapprofd 可以改为采样 Java 堆分配，在 `HeapprofdConfig` 指定 `heaps: "com.android.art"`。这里记录的是创建时的调用栈；对象何时被回收，这份采样里看不出来。要查引用链，用 [Java 堆转储](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/java-heap-profiler.md)。Perfetto 从 Android 11 起支持采集这类转储。

采集结束后，我们先核对 `traced` / `traced_probes` 有没有报错、数据源是否启动、目标 App 是否出现在 atrace 中、FrameTimeline 表是否有记录，以及 trace buffer 是否发生 overwrite（旧数据被覆盖）。某项数据缺失时，先检查数据源支持、采集配置、目标时间窗口、过滤条件，以及这条路径是否在工具覆盖范围内；另一种可能是现场本来就没有触发相应事件。一条空轨道说明的只是这一列没有数据；结论里写清哪些数据暂时拿不到，以及下一步补采什么。

### 帧级定位：Expected、Actual 与两类 token（帧标识）

在 Perfetto 里，Android 12（API 31）起可以分别查看应用 SurfaceFrame 和 SurfaceFlinger DisplayFrame 的 Expected（预期）与 Actual（实际）时间线。`surface_frame_token` 和 `display_frame_token` 标识的是两种对象：一次应用回调可以更新多个 Surface，同一个 DisplayFrame 也可以合成多个图层。所以我们先核对进程和图层名，再沿 flow（跨轨道关联线）找显示帧。

选择应用 `Actual Timeline` slice 后，依次记录：

- `Layer Name` 与 `Is Buffer`；
- `surface_frame_token` 与 `display_frame_token`；
- `On time finish`、`Present Type`、`Jank Type`；
- 对应的 expected window（预期时间窗口）；
- flow 指向的 DisplayFrame，以及 SF（SurfaceFlinger）侧的 GPU composition（GPU 合成）与 present（呈现）状态。

先看起止时间，再看颜色。Expected 给出预期工作窗口；Actual 记录的端点取决于帧的状态。以基线的 [SurfaceFrame 实现](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)为例：

- 对携带 buffer 的正常提交，`setAcquireFenceTime()` 取入队时间与 acquire fence（生产完成栅栏）信号时间中较晚的一个。传入 `Fence::SIGNAL_TIME_PENDING` 时先取入队时间。只看到这个端点，GPU 是否已经完成还要另找记录。
- `traceActuals()` 取不到实际起点时会借用预期起点。预测过期时，系统不写这帧的 Expected，还会从终点往前推算一个起点。看到 `Expired Prediction`，执行耗时就要回到 `doFrame` 和提交记录里查，这段 Actual 派不上用场。
- 丢弃帧的 Actual 结束在丢弃时刻；上屏时刻在这段记录里找不到依据。两类 token 中有一个无效，`SurfaceFrame::trace()` 就不会写出这组记录。

`JankType` 是位标志，同一帧可以有多个标记。比如 `BufferStuffing` 提示已有帧在排队等显示，应用这帧即使按时完成，输入到显示的延迟也可能增大。遇到它、Dropped、PredictionError 或显示模式切换，前后几帧要一起看。

[Perfetto 基线文档](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/frametimeline.md)明确列出 SurfaceView 不在支持范围内。宿主窗口有帧记录，只覆盖宿主这一侧；独立视频画面有没有更新，要看它自己的记录。对 SurfaceView、视频 overlay（硬件叠加层）、Camera 和缺少应用帧记录的引擎路径，我们先找目标图层的 buffer 更新，再核对 acquire fence、SF latch、合成类型、present fence（显示呈现栅栏）与 release fence（释放栅栏）。

SF latch 记的是 SurfaceFlinger 何时选定这块 buffer。消费者何时可以安全读取它，要看同一帧的 acquire fence 何时发出信号。提交时 buffer 已经可读，HWC 接口允许用 -1 代替这个 fence。如果 trace 里没有有效的信号时间，latch 时间也只能作参考。

按 HWC 接口定义，常见物理屏上的 present fence 对应本帧开始扫描显示或开始向面板内存传送的 VSync，全屏扫描在这之后才结束；虚拟显示上则对应输出 buffer 写完。如果旧设备的 HWC1 适配层报告 `HWC2_CAPABILITY_PRESENT_FENCE_IS_NOT_RELIABLE`，这个 present fence 就只适合粗看，精确计时得另找依据。release fence 表示相应消费者已读完 buffer，随后才可安全重写，实际仍要遵守缓冲队列的所有权规则。接口语义见 [HWC 基线头文件](https://android.googlesource.com/platform/hardware/libhardware/+/android-17.0.0_r1/include_all/hardware/hwcomposer2.h)。出图类型识别参见 [渲染管线总览](../ch13-rendering-pipelines/01-android-view-pipeline-analysis.md)。

### 从帧回到线程与系统

帧记录把责任指向某个阶段之后，我们回到线程和系统侧继续排查：先看应用侧的 MainThread 与 RenderThread，再看 SurfaceFlinger 与显示末端，最后是 CPU 调度与等待状态。

#### MainThread 与 RenderThread（渲染线程）

`Choreographer#doFrame` 依次处理 Input（输入）、Animation（动画）、Insets Animation（系统栏等区域的动画）、Traversal（测量、布局和绘制遍历）与 Commit（绘制后的回调）。遇到需要重新对齐的帧，`doFrame()` 会在分发这些回调前调整帧时间。看到 Commit，只能说明走到了 traversal 后面的回调阶段。GPU 提交、帧完成和显示呈现要分别核对。

<!-- gracker-diagram: ch07-02-choreographer-boundaries -->
![doFrame、DrawFrame 与帧完成端点](../../assets/diagrams/ch07/ch07-02-choreographer-boundaries.png)

图：Commit 是 traversal 后的回调阶段；GPU 完成、App actual 结束和显示 present 要从各自的轨道或 fence 判断。主线程、RenderThread 与 GPU 可以流水重叠。

`doFrame` 开始得晚，先看前一条 Looper 消息、同步 Binder、锁、I/O，以及主线程被唤醒后等了多久才拿到 CPU。`doFrame` 本身长，再拆各个回调和业务 slice（执行区间）。

主线程在等 RenderThread 时，两边的调用栈要对着看。[DrawFrameTask.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp) 中，调用方在 `postAndWait()` 等信号，RenderThread 执行 `syncFrameState()`。同步后如果可以提前唤醒调用方，后续绘制就能与主线程重叠。等待变长时，沿唤醒点往前看 RenderThread 是还在处理上一帧，还是卡在当前帧的同步或绘制。

基线源码打出的标签是 `DrawFrames` 加 VSync ID；搜索时可像标准库一样用 `DrawFrame*` 匹配。一条很长的绘制记录里，RenderThread 在 CPU 上跑了多久？我们只累加 Running（正在 CPU 上执行）区间与这条记录重叠的部分。剩下的时间里，先看 Runnable（可运行但未获得 CPU）占了多久，再查线程有没有等 buffer 或 fence。要判断 GPU 和整帧是否按时完成，还要核对 GPU track（轨道）、acquire fence 与 FrameTimeline 的 finish。

#### SurfaceFlinger 与显示末端

遇到 `SurfaceFlingerCpuDeadlineMissed`，我们检查 SF 主线程、transaction（图层状态事务）、layer snapshot（图层快照）和 composition strategy（合成策略）。在 HWC 侧，validate 检查哪些图层需要调整合成类型，present 提交显示。支持跳过校验时，HWC 可能直接完成提交，trace 里未必有单独的 validate。

遇到 `SurfaceFlingerGpuDeadlineMissed`（SF GPU 合成错过截止时间），检查 RenderEngine、client target（接收 CLIENT 图层合成结果的缓冲区）和 GPU fence（同步栅栏）。`FrameTimeline.cpp` 在区分这两类超期时会检查有没有 GPU fence；标签本身只区分超期类别，GPU 执行时长要另找记录。遇到 `DisplayHAL`，先核对 present fence 是否有效：无效的呈现时间也可能触发这个标记，DisplayFrame 的结束时间还可能是回退值。确认信号有效后，再查 Composer HAL、显示模式与驱动。

旧 trace 里常见 `onMessageReceived`。不同版本和厂商的插桩可能不同，搜不到这个名字时，沿 DisplayFrame 和 flow 找目标图层，再用 SF/HWC 事件确认合成方式。

### CPU 调度与等待状态

线程状态要放回 Linux 调度语义里解释，我们逐个状态给出对应的动作（[Perfetto 调度文档](https://perfetto.dev/docs/data-sources/cpu-scheduling)、[基线状态编码](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/types/task_state.cc)）：

| 状态 | 含义 | 分析动作 |
|------|------|----------|
| Running | 正在某个 CPU 上执行 | 检查调用栈、slice、核心与频率 |
| Runnable (`R`) | 可运行但尚未获得 CPU | 量化 wakeup-to-running（从唤醒到运行）的时长，检查竞争者与调度组 |
| Sleeping (`S`) | 可中断等待 | 查找等待对象、Binder flow、锁 owner（持有者）或唤醒源 |
| Uninterruptible Sleep (`D`) | 内核不可中断等待 | 结合 `io_wait`、`blocked_function` 与内核事件 |

要知道线程等了多久才拿到 CPU，我们看 `thread_state` 里 Runnable 区间的时长，必要时沿 `sched_waking` 找到唤醒它的线程。前一条 `sched_slice` 的 `dur` 只记录上一次在 CPU 上跑了多久。`sched_slice.end_state = R` 或 `R+` 表示切出时线程仍可运行，其中 `R+` 还标明了抢占。后续等了多久，要看切出后的状态区间。

<!-- gracker-diagram: ch07-02-thread-state-waits -->
![区间耗时如何拆成运行与等待](../../assets/diagrams/ch07/ch07-02-thread-state-waits.png)

图：统计线程 Running 区间才得到 CPU 执行；Runnable 区间反映等待调度，D/S 需要继续找等待对象。sched_slice.end_state 说明的是线程离开 CPU 时的状态；后续等待了多久，要回到对应状态区间去读。

`D` 状态的范围比存储 I/O 宽：fence、驱动、页错误和其他内核 wait queue（等待队列）都可能形成不可中断等待。具体在等什么资源，要有 `blocked_function`、`io_wait` 与相邻事件共同支持才写得上去。

### FrameMetrics 与 JankStats（应用内卡顿监测库）的线上角色

`Window.OnFrameMetricsAvailableListener` 从 API 24 起提供 HWUI 窗口的逐帧指标。listener（监听器）会在指定 Handler（消息处理器）上回调，处理过慢会产生 `dropCountSinceLastInvocation`；这个 drop count 表示指标回调丢失，和显示帧被 SurfaceFlinger 丢弃是两回事。需要在回调结束后使用数据时，我们就在回调内复制 `FrameMetrics`，避免后续回调复用同一对象带来数据变化。

| 指标 | API 边界 | 解释 |
|------|----------|------|
| `INPUT_HANDLING_DURATION`、`ANIMATION_DURATION`、`LAYOUT_MEASURE_DURATION`、`DRAW_DURATION` | API 24 | App UI / View 阶段耗时 |
| `SYNC_DURATION`、`COMMAND_ISSUE_DURATION`、`SWAP_BUFFERS_DURATION`、`TOTAL_DURATION` | API 24 | HWUI 同步、提交和总时长 |
| `INTENDED_VSYNC_TIMESTAMP`、`VSYNC_TIMESTAMP` | API 26 | 计划与采用的 VSync 时间 |
| `GPU_DURATION`、`DEADLINE` | API 31 | 从命令提交完成到 GPU 完成的间隔与该应用帧获分配的时长预算（单位均为 ns） |
| `FRAME_TIMELINE_VSYNC_ID` | API 36 | 把 HWUI frame 与 compositor timeline（合成器时间线）关联 |

`FrameMetrics.getMetric()` 在指标不可用时返回 `-1`。先排除无效值，再在 API 31 及以上比较 `TOTAL_DURATION < DEADLINE`。两者都从计划的 VSync 算起，前者到帧完成，后者到应用截止时间。各阶段可能重叠，直接相加并不合适。`GPU_DURATION` 和 GPU 核心忙碌时间是两个量。要看独立 Surface 的内容或整屏何时呈现，还得查对应图层和显示帧。

`JankStats` 在 FrameMetrics 和平台计时数据上增加启发式 jank 判断和 UI state（界面状态）。它适合回答“哪个页面或交互经常出问题”；Perfetto 用于解释具体帧的跨进程原因。`OnFrameListener` 应尽快返回，`FrameData` 会复用，需要留存的字段要在回调内复制。线上数据按设备、刷新率、场景和版本聚合，不同 API 级别的精度要分开对待。

第三方应用的 Perfetto SDK 主要提供进程内 Track Event（轨道事件）和受支持的 tracing session（跟踪会话）；要读取任意 ftrace（Linux 内核跟踪）、SurfaceFlinger 或其他进程的数据，需要平台权限。开发环境可以通过 adb/Android Studio 采集系统 trace；生产环境要使用平台允许的 profiling API（性能分析接口）、设备策略或应用内指标，并清楚记录缺少哪些数据源。

### Perfetto SQL：从表结构开始

这一节的 SQL 查询都运行在 Trace Processor（跟踪数据处理器）上：它导入并分析 trace；SQL 模块和表结构取决于分析时使用的 Trace Processor 版本，不由采集设备的 Android 版本单独决定。AOSP（Android 开源项目）参考实现位于 `platform/external/perfetto` 的 `android.frames.timeline`、`android.binder` 与 `android.binder_breakdown` 模块。字段或模块不存在时，先核对查询与分析器的兼容性；数据源未采到或现场没有对应事件时，表也可能只是空表。SQL 报错和零行结果，我们分别排查。

三段查询都用 Perfetto v58.2 跑过。可以下载[官方测试 trace](https://storage.googleapis.com/perfetto/test_data/wattson_jank_cuj.pb-dc1a17d76931b24cf4e07a2f13f6072145e783215321457d31c7e74474b51d1a)，按 [r1 的 SHA-256](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/test/data/wattson_jank_cuj.pb.sha256) 核对文件，把后两段的 `com.example.app` 换成 `com.android.systemui`。这里分别用了内置标准库和上述 r1 模块，其余依赖都来自 v58.2。导入时 Trace Processor 报告有 perf 采样跳过和丢失，下面只核对帧记录与时间区间，不用它还原完整调用栈。

#### 查询异常 SurfaceFrame

下面的查询使用 `android_frames_layers` 提供的 actual/expected id（实际/预期记录标识）配对，避免根据 slice 名称或 `track_id` 猜测帧关系。

```sql
INCLUDE PERFETTO MODULE android.frames.timeline;

SELECT DISTINCT
  f.process_name,
  a.upid,
  a.id AS actual_slice_id,
  f.frame_id,
  f.layer_name,
  a.surface_frame_token,
  a.display_frame_token,
  a.ts,
  a.prediction_type,
  a.dur / 1e6 AS actual_ms,
  e.dur / 1e6 AS expected_ms,
  CASE WHEN a.prediction_type = 'Valid Prediction'
             AND a.present_type != 'Dropped Frame'
       THEN (a.ts - e.ts) / 1e6 END AS start_delta_ms,
  CASE WHEN a.prediction_type = 'Valid Prediction'
             AND a.present_type != 'Dropped Frame'
       THEN ((a.ts + a.dur) - (e.ts + e.dur)) / 1e6 END AS finish_delta_ms,
  a.on_time_finish,
  a.present_type,
  a.jank_type
FROM android_frames_layers AS f
JOIN actual_frame_timeline_slice AS a
  ON a.id = f.actual_frame_timeline_id
LEFT JOIN expected_frame_timeline_slice AS e
  ON e.id = f.expected_frame_timeline_id AND e.dur >= 0
WHERE a.dur >= 0
  AND (a.on_time_finish = 0
       OR a.jank_type != 'None'
       OR a.present_type != 'On-time Present')
ORDER BY a.ts;
```

看开头那一帧：`com.android.systemui` 的 `TX - NotificationShade#1284`，`surface_frame_token` 是 `289233`，`display_frame_token` 是 `289269`。`actual_ms` 约 4.96，`expected_ms` 约 13.41，单比时长很容易把这帧放过去。在同一时间轴上比较，`start_delta_ms` 约为 +10.53 ms，`finish_delta_ms` 约为 +2.08 ms。这帧结束晚了。接下来我们先看 `Choreographer#doFrame 289233` 之前主线程在做什么，再查帧内依赖。

这两个差值比较的是记录的起点和终点。起点可能借用了预期值，终点也未必代表 GPU 完成。`android_frames_layers` 只覆盖能关联到 HWUI 帧回调和绘制的逐图层记录，`android_frames` 还会按进程和帧聚合。查不到目标帧时，用 `actual_frame_timeline_slice` 回查已采到的原始记录。

基线 `timeline.sql` 的 `TODO(b/384322064)` 说明，DrawFrame 与图层之间还做不到精确匹配。同一 actual slice 可能经多个 DrawFrame 返回多行，所以上面保留 `a.id` 并用 `DISTINCT` 去重。进程标识也取自 `a.upid`，因为基线模块的 `f.upid` 来自左连接的 Expected，缺失时可能为空。没有有效 Expected、预测无效或帧已丢弃时，两列偏差都保留 `NULL`。

<!-- gracker-diagram: ch07-02-sql-frame-identity -->
![帧查询的联结、去重与缺失值](../../assets/diagrams/ch07/ch07-02-sql-frame-identity.png)

图：先包含模块并检查分析器版本，再由模块提供的 ID 连接 actual/expected。多 DrawFrame 可能使同一 actual slice 重复出现；缺少 expected 时保留 NULL，缺失照实记，不补成零。

#### 查询主线程与 RenderThread 的等待

下面的查询列出目标进程关键线程中最长的 Runnable 与不可中断等待，包名需要替换。

```sql
WITH params(process_name) AS (
  VALUES ('com.example.app')
)
SELECT
  p.name AS process_name,
  p.upid,
  t.utid,
  t.name AS thread_name,
  s.ts,
  s.dur / 1e6 AS wait_ms,
  s.state,
  s.io_wait,
  s.blocked_function
FROM thread_state AS s
JOIN thread AS t USING (utid)
JOIN process AS p USING (upid)
JOIN params ON params.process_name = p.name
WHERE (t.is_main_thread = 1 OR t.name = 'RenderThread')
  AND (s.state IN ('R', 'R+') OR s.state GLOB 'D*')
  AND s.dur > 0
ORDER BY s.dur DESC
LIMIT 100;
```

`R` / `R+` 行的 duration 是等待调度的时长，`R+` 表示被抢占后仍可运行；以 `D` 开头的状态可能组合 `K` 等标志，仍需结合 `io_wait` 和 `blocked_function` 解释。查询没有限制帧窗口，适合初步筛选；分析单帧时，去掉全局 `LIMIT 100`，先按 `upid`、`utid` 和时间范围筛选，再与目标帧的 `[ts, ts + dur)` 半开时间区间计算重叠——包含起点、不包含终点。

如果要查“为什么开始得晚”，窗口要往前移。以帧 `289233` 为例，选中从 Expected 开始到 Actual 开始的 10.53 ms，查看主线程所有状态，包括上面查询没选的 Running。把跨过选区边缘的区间裁到选区内，Running 合计约 10.41 ms，`R` 和 `R+` 合计约 0.12 ms。再看同一段主线程轨道，`dispatchInputEvent MotionEvent ACTION_DOWN` 占了约 6.62 ms。这里应该先拆输入分发，等待调度只占 10.53 ms 里很小的一部分。

<!-- gracker-diagram: ch07-02-sql-wait-window -->
![等待筛选与单帧归因之间的步骤](../../assets/diagrams/ch07/ch07-02-sql-wait-window.png)

图：全局 Top 等待只用于筛选。形成单帧结论前，要保留线程身份，与实际帧半开区间计算重叠，再补等待对象、调度竞争或驱动侧的记录。

#### 把 Binder 限制在 AppDeadlineMissed 帧内

下面只查预测有效、未标为丢弃、含 `App Deadline Missed` 的记录。只要同步 Binder 的客户端调用与对应 UI 线程或 RenderThread 的帧窗口相交，就列为候选。帧开始前已发起、帧内仍未返回的事务也会入选。

```sql
INCLUDE PERFETTO MODULE android.frames.timeline;
INCLUDE PERFETTO MODULE android.binder;

WITH params(process_name) AS (
  VALUES ('com.example.app')
),
janky_frames AS (
  SELECT DISTINCT
    f.frame_id,
    a.id AS actual_slice_id,
    f.layer_name,
    a.ts,
    a.dur,
    a.upid,
    f.ui_thread_utid,
    f.render_thread_utid
  FROM android_frames_layers AS f
  JOIN actual_frame_timeline_slice AS a
    ON a.id = f.actual_frame_timeline_id
  JOIN params ON params.process_name = f.process_name
  WHERE a.jank_type GLOB '*App Deadline Missed*'
    AND a.prediction_type = 'Valid Prediction'
    AND a.present_type != 'Dropped Frame'
    AND a.dur > 0
)
SELECT
  jf.frame_id,
  jf.actual_slice_id,
  jf.layer_name,
  jf.upid,
  b.client_utid,
  b.binder_txn_id,
  b.aidl_name,
  b.method_name,
  b.client_thread,
  b.server_process,
  b.server_thread,
  b.client_dur / 1e6 AS client_ms,
  (MIN(b.client_ts + b.client_dur, jf.ts + jf.dur)
   - MAX(b.client_ts, jf.ts)) / 1e6 AS overlap_ms,
  b.server_dur / 1e6 AS server_ms
FROM janky_frames AS jf
JOIN android_binder_txns AS b
  ON b.client_upid = jf.upid
 AND (b.client_utid = jf.ui_thread_utid
      OR b.client_utid = jf.render_thread_utid)
 AND b.client_ts < jf.ts + jf.dur
 AND b.client_ts + b.client_dur > jf.ts
WHERE b.is_sync = 1 AND b.client_dur > 0
ORDER BY b.client_dur DESC;
```

在同一份样本中，帧 `289233` 命中了 `addJankListener`，客户端与帧窗口重叠约 0.17 ms。这次调用在 Actual 开始后才发起，解释不了前面的 10.53 ms。即便查不到重叠，仍要检查在 `doFrame` 开始前就已返回的慢事务。

要拆解 Binder 耗时，包含 `android.binder_breakdown`，按 `binder_txn_id` 和 `reason` 分别汇总 `android_binder_client_breakdown`、`android_binder_server_breakdown` 中的 `dur`。客户端等待和服务端处理可能重叠，两边的总数要分开看。`server_ts - client_ts` 只是两个 slice 的起点差，可能包含传输和调度。判断线程池是否饱和，还要看服务端工作线程、Runnable、嵌套 Binder 和队列状态。

<!-- gracker-diagram: ch07-02-binder-frame-overlap -->
![同步 Binder 与实际帧窗口的交集](../../assets/diagrams/ch07/ch07-02-binder-frame-overlap.png)

图：重叠筛选会包含帧开始前发起、帧内仍未返回的同步 Binder。它只建立候选依赖；线程池是否饱和，要看服务端分解、线程状态和嵌套事务，固定时间差给不出这个结论。

#### 大型 trace

分析大型 trace 时，我们先用时间窗口、进程/线程条件和 `LIMIT` 缩小查询范围，再考虑使用 `MATERIALIZED` CTE（物化公共表表达式）或临时表。命令行 `trace_processor_shell trace.pb --query-file analysis.sql` 适合离线批处理；SQL 文件与 trace、Trace Processor 版本和查询参数一起归档，结果才可以重放。

### 标准化分析检查清单

前面的步骤在这里汇成一份清单，四组分别对应现场、帧、线程和结论四个环节；每轮分析收尾时，我们按它逐项确认。

#### 现场与 trace 完整性

- [ ] 记录设备、build、应用版本、刷新率、thermal 和操作脚本；
- [ ] 标出目标问题的开始、结束和复现次数；
- [ ] 确认设备支持的 FrameTimeline、sched、atrace 和所需专项探针有数据，标明缺项；
- [ ] 检查 buffer overwrite、数据丢失与 tracing 开销；
- [ ] 确认 Producer、Surface、layer 和合成路径。

#### 帧与责任边界

- [ ] 有帧记录时，记录 SurfaceFrame token、DisplayFrame token、layer name；
- [ ] 读取 expected / actual、finish、present 与 JankType；
- [ ] 沿 flow 核对 DisplayFrame，单列丢弃、预测过期和缺少关联的帧；
- [ ] 检查相邻帧是否存在 stuffing（帧堆积）、drop、mode/power transition（显示或电源模式切换）；
- [ ] 按 App、SF CPU、SF GPU、Display 或 buffer 选择分支。

#### 线程与依赖

- [ ] App 分支拆 MainThread、RenderThread、应用 GPU 和 buffer；
- [ ] SF 分支拆主线程、RenderEngine、HWC 与 present；
- [ ] 对长等待区分 Runnable、Sleeping（睡眠）、`D`、Binder、锁和 fence；
- [ ] GC 只计算与目标线程重叠的 pause（暂停），不把并发阶段全算作停顿；
- [ ] thermal、频率、内存压力和后台负载保留为需要时序验证的系统因素。

#### 结论与验证

- [ ] 写出异常帧、责任方、关键路径事件和排除项；
- [ ] 区分直接依据、几项记录合起来才成立的依据，以及相关的现象；
- [ ] 修复前后使用同一设备状态、场景和 trace 配置；
- [ ] 比较 jank 类型、帧间隔分布、关键 slice/wait（执行区间/等待）和业务指标；
- [ ] 结论复现不出来时，保留不确定性和下一轮采集项。

### 常见失误

前面各节提到的判断坑，这里集中列成一张表，写结论前我们可以对照一遍。

| 失误 | 修正 |
|------|------|
| 看到红色 slice 就写根因 | 读取 token、字段、flow 与责任线程 |
| 用固定 16.67 ms 处理所有设备 | 使用该帧 expected / deadline 和当时显示模式 |
| `doFrame` 短便排除 App | 继续检查 RenderThread、应用 GPU、buffer 与独立 Surface |
| 主线程 Sleeping 便认定 App 无责 | 找等待对象、服务端、owner 或 fence |
| `D` 状态都算磁盘 I/O | 检查 `blocked_function`、`io_wait` 与驱动事件 |
| Binder dispatch 超过某阈值便认定线程池耗尽 | 检查 server worker、调度、锁、嵌套事务和 breakdown（分段耗时） |
| FrameMetrics listener drop 当作显示掉帧 | 它表示指标回调丢失 |
| App 启动 Perfetto SDK 就能拿系统 trace | 区分进程内 Track Event 与受权限保护的系统数据源 |
| trace 越长越有价值 | 选择能覆盖复现且数据完整的最小窗口 |

### 平台与内核基线

- Platform（平台层）：FrameTimeline、FrameMetrics、HWUI、SurfaceFlinger 和 Perfetto stdlib（标准库）的机制以文首的源码基线为准。
- Kernel（内核）：调度、Binder、blocked reason、dma-fence（设备缓冲同步栅栏）、PSI 与内存回收同样以文首的内核基线为准。
- 版本演进：Android 12 前没有 FrameTimeline；API 24 起有 FrameMetrics，API 31 增加 `GPU_DURATION` / `DEADLINE`，API 36 增加 `FRAME_TIMELINE_VSYNC_ID`。历史工具可保留，分析时我们优先使用现代字段。

## 滚动、动画、启动与交互场景

这一节按场景展开：滚动、动画、启动与页面切换的帧生产方式不同，起止点和关键轨道也不同，我们逐个场景列出要看的对象和检查顺序。

### 从场景名到渲染链路

“列表卡”“转场卡”“通知栏卡”说的是用户看到了什么，排查的第一步是把它翻译成“哪条渲染链路迟到”。同一个列表里可以同时出现普通 View、SurfaceView 视频和 TextureView 地图；一次页面切换又可能包含应用窗口的 buffer、Shell transition（系统窗口过渡）的 leash（用于统一控制窗口动画的临时图层）变换、壁纸、IME 与 SurfaceFlinger 合成。如果我们从场景名称直接跳到某个线程，很容易把责任落到错误的对象上。

定位顺序如下：

1. 记录发生卡顿的交互阶段、显示屏、刷新率和时间区间。
2. 列出屏幕上的内容生产者，以及各自产出的 Surface、BufferQueue（连接内容生产者和消费者的缓冲队列）和 SurfaceFlinger layer（图层）。
3. 从 FrameTimeline 的异常 SurfaceFrame/DisplayFrame，或目标 layer 的异常 present 反查。
4. 沿 token、frame number（帧序号）、transaction、buffer 与 fence 找到最早迟到的阶段。
5. 回到责任线程，检查执行时间、Runnable 等待、锁、Binder、I/O、GC、GPU 和温控状态。

60 Hz 的名义刷新间隔约为 16.67 ms，120 Hz 约为 8.33 ms，但它们只是参考值，直接拿来当任意线程的固定预算会出错：Choreographer 回调相位、应用 deadline（截止时间）、BufferQueue 状态、SurfaceFlinger 调度和显示模式都会改变一帧的可用时间。诊断目标应写成“该帧相对 expected timeline（预期时间线）在哪里开始偏离”，避免写成“整条管线必须在一个 VSync（垂直同步）间隔内全部结束”。

#### 一张场景取证表

每次复现，我们建议先把这张表填好。缺了哪一列，结论就少覆盖哪一块。

| 维度 | 需要记录的内容 | 常用证据 |
|---|---|---|
| 交互 | 手指拖动、fling（惯性滑动）、点击、返回进度、窗口进入、通知更新 | input event（输入事件）、应用 marker（跟踪标记）、CUJ（Critical User Journey，关键用户操作流程） |
| 显示 | display id（显示屏标识）、刷新率、分辨率、显示模式 | SurfaceFlinger/Winscope、Perfetto |
| 窗口 | App Window、Dialog、Splash、IME、壁纸、transition leash | WindowManager、Shell Transitions |
| 内容生产者 | UI/RenderThread、MediaCodec、GL/Vulkan、WebView renderer、地图引擎 | 线程、进程、SDK/provider（实现提供方）版本 |
| 提交对象 | ViewRoot buffer、SurfaceView child layer（子图层）、TextureView 输入、task snapshot（任务快照） | BufferQueue、Layer、transaction |
| 帧结果 | expected/actual（预期/实际）、present type（呈现类型）、jank type（卡顿类型）、dropped/duplicated（丢弃/重复） | FrameTimeline、FrameTracer、fence |
| 责任边界 | 应用、SystemUI、Launcher、system_server、SF/HWC（SurfaceFlinger/Hardware Composer，系统合成服务/硬件合成器）、内核/驱动 | sched（调度）、Binder、GPU/HWC、kernel trace（内核跟踪） |

### 列表滑动：拖动与 fling 两种驱动方式

列表滑动至少有两段不同的驱动方式。

- 手指按住并拖动时，输入分发和应用消费决定滚动位置何时更新。检查 MotionEvent（触摸事件）到主线程处理的间隔、输入回调耗时，以及同一帧的 traversal（测量、布局和绘制遍历）。
- 手指抬起进入 fling 后，滚动由动画时钟和 RecyclerView/ScrollView 的滚动计算继续推进。此时没有持续的触摸移动事件；要检查动画回调是否及时，以及每帧滚动工作是否稳定。
- 两个阶段都可能受 RenderThread、GPU、BufferQueue 或显示合成影响。主线程短只排除了部分应用 CPU 工作。

<!-- gracker-diagram: ch07-02-drag-fling-drivers -->
![拖动与 fling 的驱动入口](../../assets/diagrams/ch07/ch07-02-drag-fling-drivers.png)

图：拖动时重点看输入分发、消费与位置更新；fling 时重点看动画时钟和滚动计算。两者都可能受后续 bind/layout、RenderThread、GPU、buffer 与显示链影响。

FrameTimeline 可以先圈定异常帧。随后我们把异常帧与正常帧放在一起比较，查看 UI Thread（主线程）、RenderThread、对应的 App Window buffer 和 DisplayFrame。对照相邻的正常帧，稳定存在的初始化或后台任务往往就能从嫌疑里排除；只盯一个长 slice，常会把它们误判成根因。

#### RecyclerView 的三组内建线索

先确认应用打包的 RecyclerView 版本。[慢帧文档](https://developer.android.com/topic/performance/vitals/render)里能看到 `RV OnBindView`，但在 RecyclerView 1.4.0 上照抄这个名字可能搜不到。下面列的是 1.4.0 的标签，前两项按前缀搜索，后面会跟十六进制的 viewType。

| 线索 | 代表的工作 | 常见原因 | 处理方向 |
|---|---|---|---|
| `RV onBindViewHolder type=` | 把数据绑定到 ViewHolder，只在最外层绑定时打点 | 格式化、同步读取、复杂 span、监听器反复创建 | 把纯数据准备移出 bind，缓存稳定结果 |
| `RV onCreateViewHolder type=` | 创建 ViewHolder，常包含布局加载 | item 树过深、View 类型多、复用不足 | 简化高频 item，按 viewType 检查创建频率 |
| `RV Prefetch` | GapWorker 执行预取 | 嵌套列表、预取量不合适、共享池边界错误 | 按真实滚动方向和嵌套关系调整参数 |

`onBindViewHolder()` 运行在主线程，但它不一定嵌在名为 measure 或 layout 的 slice 里。判断 bind 是否拖慢一帧，我们先用 RecyclerView 的 slice 或应用自定义 marker 圈出 bind 区间，再对照同一帧的 `Choreographer#doFrame` 和 traversal，看这段工作发生在什么时候、持续了多久。

`onCreateViewHolder()` 偶尔出现是正常行为。一次创建就可能拖慢某帧。先看创建与异常帧是否重叠；如果反复创建同一类型，再排查复用。盲目增大 `RecycledViewPool` 会增加常驻 View 的数量，也可能错误共享配置或语义不同的 ViewHolder；缓存大小由 viewType 分布、窗口尺寸、嵌套列表结构和内存实验共同决定。

布局容器没有固定的性能排名。ConstraintLayout 可以减少某些嵌套，也可能因约束求解、helper（辅助对象）或频繁变化增加工作。我们优化时依据的是目标 item 的 measure/layout 次数和耗时，先把这个量出来，再谈选哪个容器。

#### 图片加载完成后的显示成本

成熟的图片库通常会把网络请求和解码移到后台线程，但显示阶段仍会回到用户可见的渲染链路：

1. 结果回调在主线程更新 ImageView；
2. 尺寸或 drawable（可绘制对象）状态改变可能触发 `invalidate()` 或 `requestLayout()`；
3. 首次使用纹理时，RenderThread/GPU 可能产生上传与采样成本。

列表图片应在绑定前确定稳定的目标尺寸或宽高比。复用 ViewHolder 时，要取消或替换旧请求，并确认回调仍属于当前绑定项。图片预取方面，我们要结合缓存命中率、解码尺寸和内存占用来评估，只追求更早加载并不划算。

<!-- gracker-diagram: ch07-02-image-display-cost -->
![图片后台完成后的显示成本](../../assets/diagrams/ch07/ch07-02-image-display-cost.png)

图：后台下载或解码完成后，图片应用到 View 仍可能触发布局、绘制和纹理成本。稳定尺寸、绑定身份和取消旧请求分别解决不同问题，fixed-size 覆盖不了这些检查，仍要逐项做。

`RecyclerView.setHasFixedSize(true)` 表达的是 RecyclerView 自身尺寸不受 adapter（列表数据适配器）内容变化影响；bind 照常执行，子项也可能继续请求布局。RecyclerView 1.4.0 会据此选择部分测量和 adapter 更新处理路径，效果仍要按实际布局次数验证。

#### 小核、频率与调度结论

RenderThread 在某一帧运行于低容量 CPU，只能说明“当时在哪里执行”。要确认调度因素，我们要同时检查：

- RenderThread 从被唤醒到首次进入 Running 状态等了多久；
- 线程的调度策略、优先级、uclamp（CPU 利用率约束）与 task group（任务组）；
- CPU capacity（算力容量）、频率、idle（空闲状态）退出和迁核；
- 同核更高优先级任务的抢占；
- thermal throttling（温控降频）与持续复现下的变化；
- 相同工作量在正常帧和异常帧上的执行时间。

应用侧据此要求线程固定运行在某个大核，通常行不通；系统或厂商团队若要修改调度策略，还需在 `android17-6.18-2026-06_r6` 对应的设备内核和 SoC（片上系统）调度实现上验证。通用内核提供调度、CPU 拓扑和 CPUFreq 等机制；设备的实际拓扑、频率/容量映射以及 GPU/HWC 可观测事件，还取决于 SoC、驱动、固件与构建配置。

### 页面切换：拆开内容准备、窗口事务与显示

#### Activity transition

Activity 跳转可能发生在同一进程，也可能拉起已有进程或新进程。涉及应用启动时，我们先区分冷、温、热启动。TTID（首次显示时间）看应用首帧；TTFD（完全显示时间）还要看应用何时调用 `reportFullyDrawn()`。没有这个信号，首帧就只是首帧，内容是否就绪要另找依据。普通页内切换可以单独标记操作、目标内容就绪和首次呈现。

现代窗口过渡需要同时观察三条线：

- 应用侧：源/目标 Activity 生命周期、inflate、首个 traversal、RenderThread 和窗口 buffer；
- 窗口侧：WindowManager Shell transition、参与者、sync、SurfaceControl leash 与几何事务；
- 显示侧：目标 layers 的 buffer/transaction、SurfaceFlinger composition（合成）和 display present。

源窗口和目标窗口的内容提交与 leash 动画可以来自不同线程、不同进程。应用首帧准备较晚时，Shell 可能继续显示 starting window（启动占位窗口）、snapshot（任务快照）或旧 Surface；应用侧按时而整屏仍迟到时，应查看 SurfaceFlinger/HWC。Winscope（窗口与图层分析工具）的 Shell Transitions、Window Manager、SurfaceFlinger Layers 和 Transactions 可以复原窗口关系，Perfetto 更适合比较线程调度、buffer 与帧时间。

<!-- gracker-diagram: ch07-02-activity-transition-three-lines -->
![Activity 切换中的三条并行线索](../../assets/diagrams/ch07/ch07-02-activity-transition-three-lines.png)

图：先区分同进程/跨进程与冷、温、热启动。应用内容提交、Shell leash 事务和显示 present 分属不同链路段；Winscope 查参与者与图层，Perfetto 对齐线程和帧依赖。

#### Fragment transaction

AndroidX Fragment 的 `commit()` 会把事务加入 FragmentManager 队列：它经 `enqueueAction()` / `scheduleCommit()`，通过宿主的 `Handler` 调用 `post`，投递一个 `mExecCommit`，随后由宿主主线程执行 pending actions（待处理操作）。`mExecCommit` 与 Choreographer 帧回调共享同一个主 Looper，实际执行顺序取决于主 MessageQueue（消息队列）中已有消息、同步屏障、异步 Choreographer 消息，以及 `commit()` 的发生时刻。这条链路和 VSync 之间同样没有对齐承诺，`execPendingActions()` 与某次 `doFrame` 谁先谁后并不固定。

使用 `commitNow()` 会把工作放进当前调用栈，改变这一相对位置。一次切换可能把 Fragment 状态推进、View 创建/移除、SpecialEffectsController（转场与动画效果控制器）、measure/layout 和动画准备集中到相邻几帧。

这里我们要分清几个 API 的行为：

- `commit()` 异步排队；返回时事务通常尚未执行。要在宿主保存状态之前调用 `commit()`。
- `commitNow()` 在调用线程同步执行，要求主线程，须在宿主保存状态前提交，也不支持与 `addToBackStack()` 组合。它会把工作提前到当前调用点，当通用的流畅度开关用并不合适。
- `executePendingTransactions()` 会执行当前待处理事务，还会强制启动推迟的事务，影响范围可能超过某一次提交。
- `setReorderingAllowed(true)` 允许 FragmentManager 优化同一批操作的状态变化，并改善 transition/lifecycle（转场/生命周期）语义。布局、业务初始化或 GPU 工作仍要另行处理。
- `commitAllowingStateLoss()` 改变的是保存状态后的提交约束，用它规避卡顿会引入状态丢失风险。

取证时我们可以分别标记“发起 commit”“pending actions 开始/结束”“目标 Fragment 首次可见”和“第一帧 present”。卡点在 `onCreateView()`、`onViewCreated()` 或首个 layout，说明要处理页面构建；App buffer 已经按时提交，我们就继续查 transition transaction 和 display frame。更完整的源码链路见 [22.11 Fragment、Predictive Back 与 Navigation Compose 页面切换](../../part5-app/ch22-rendering-practice/11-fragment-predictive-back-navigation.md)。

<!-- gracker-diagram: ch07-02-fragment-commit-placement -->
![Fragment 提交与帧回调的相对位置](../../assets/diagrams/ch07/ch07-02-fragment-commit-placement.png)

图：以 Fragment 1.8.9 源码核对异步提交路径。commit 经宿主 Handler 排队，commitNow 在当前主线程调用点执行；它们都可能产生构建、布局和转场工作，和某次 doFrame 没有固定前后关系。

#### Shared element

共享元素转场要做哪些工作，取决于具体实现和元素类型。以平台的 Activity 转场为例，启用共享元素覆盖层时，框架可以通过 GhostView 在 ViewGroup 的 overlay 上绘制原 View 的临时镜像。这里的 overlay 属于 View 层级，和视频合成用的硬件叠加层是两回事。

如果只看“复制一张 bitmap（位图）”花了多久，就可能漏掉源和目标 View 的名称匹配、布局坐标捕获、snapshot 和图片资源准备、matrix/clip（变换矩阵/裁剪）更新，以及两个窗口的可见性协调。

常见的断点包括：

- 目标元素尚未完成布局，终点 bounds（边界）不稳定；
- 大图在转场开始后才解码或上传；
- 元素层级在转场期间触发额外 layout；
- 源窗口、目标窗口与 transition leash 的时序没有对齐；
- alpha（透明度）、圆角、模糊或遮罩改变了合成条件。

这里我们要同时记录元素准备回调、目标页首个 traversal、窗口 transition 和对应 layer present。源窗口迟到或显示合成迟到时，排查范围要扩到源窗口和显示端，目标 Activity 的 XML 优化只覆盖目标页自己的构建。

<!-- gracker-diagram: ch07-02-shared-element-dependencies -->
![共享元素转场的多项依赖](../../assets/diagrams/ch07/ch07-02-shared-element-dependencies.png)

图：共享元素成本随实现而变。资源就绪、坐标/状态捕获和窗口可见性需要协调；目标页 XML 优化只能覆盖其中部分，显示合成仍须单独核验。

### 窗口动画：Splash、返回手势与浮层

#### SplashScreen 与 starting window

Android 12（API 31）起，系统 SplashScreen API 为冷启动和温启动提供统一的启动画面，热启动不显示这套系统启动画面。Splash screen（启动画面）是一个独立窗口，会在应用可以绘制前覆盖目标窗口，并在应用第一帧就绪前后退出。

一次“启动时闪顿”，我们要分别记录下面几个时刻：

1. 启动请求进入 ActivityTaskManager（Activity 与任务管理服务）；
2. starting/splash window（启动占位窗口/启动画面）可见；
3. 应用目标窗口提交第一块可用 buffer；
4. 目标窗口相关 DisplayFrame 的 present；
5. splash 退出动画结束/移除的时刻。present 时刻和 splash 退出时刻要分开记；交接期间，目标内容可能在 splash 仍存在时先参与合成。

若第 2 到第 3 个时间点间隔很长，应检查进程启动、Application/Activity 主线程、资源和首帧。若应用 buffer 已经到达而交接仍然抖动，我们检查 splash exit listener（启动画面退出监听器）、Shell/WMS transaction（Shell/WindowManagerService 窗口事务）、目标 layer 和 SurfaceFlinger。自定义退出动画完成后还要移除 splash view；持续保留它会延长交接窗口。

<!-- gracker-diagram: ch07-02-splash-handoff-boundaries -->
![Splash 交接要分别记录的时刻](../../assets/diagrams/ch07/ch07-02-splash-handoff-boundaries.png)

图：启动请求、splash 可见、目标 buffer 可用、相关 DisplayFrame 的 present，以及退出动画结束/移除，都应分别打点。交接期间各阶段可能重叠，一条首帧 slice 解释不了全部闪顿。

#### Predictive Back

先查设备版本、`targetSdkVersion` 和当前 Activity 的配置。Android 15 移除了预测性返回动画的开发者选项，支持预测性返回的应用可以看到返回桌面、跨 Activity 和跨任务的系统动画。具体效果取决于导航路径和回调是否消费返回。

[设备和应用目标版本都达到 Android 16（API 36）时](https://developer.android.com/about/versions/16/behavior-changes-16#predictive-back)，系统预测动画默认启用。走这条路径时，系统不再调用 `Activity.onBackPressed()`，也不再分发 `KEYCODE_BACK`。自定义拦截应迁移到下面的回调。迁移期间可以在 `<application>` 或 `<activity>` 上临时设置 `android:enableOnBackInvokedCallback="false"`。Activity 的显式设置优先。退出后系统预测动画关闭，平台 `OnBackInvokedCallback` 被忽略，AndroidX 的 `OnBackPressedCallback` 仍可处理返回提交。

- [`OnBackPressedCallback`](https://developer.android.com/reference/androidx/activity/OnBackPressedCallback)（AndroidX Activity）：`handleOnBackPressed()` 处理返回提交；Activity 1.8.0 增加 `handleOnBackStarted(BackEventCompat)`、`handleOnBackProgressed(BackEventCompat)` 和 `handleOnBackCancelled()`。系统框架只在 API 34 及更高版本分发这些进度回调；低版本仍可使用提交回调。
- `OnBackInvokedCallback`（平台，API 33 及更高版本）：只有 `onBackInvoked()`，在返回“提交”时回调。它没有 started/progressed/cancelled（开始/进行/取消）的进度语义。
- [`OnBackAnimationCallback`](https://developer.android.com/reference/android/window/OnBackAnimationCallback)（平台，API 34 及更高版本）：在启用预测性返回的窗口上提供 `onBackStarted(BackEvent)`、`onBackProgressed(BackEvent)`、`onBackCancelled()` 和继承的 `onBackInvoked()`。应用可以直接注册平台接口，也可以通过 AndroidX Activity 1.8.0 及更高版本的上述回调处理进度。

诊断要同时检查三个问题：

- 平台或 AndroidX 手势进度回调是否短小、连续，取消路径（`onBackCancelled` / `handleOnBackCancelled`）能否恢复界面状态；
- 当前回调是否消费了系统返回，让系统预测动画失去运行机会；
- 当前窗口、目标窗口或 home/task surface（桌面/任务 Surface）的 leash 与 display frame 是否按时。

名为 `predictive_back_progress` 的标准 counter 未必存在，返回手势的输入、进度和参与者，我们沿 SystemUI `EdgeBackGestureHandler`、WindowManager Shell transition 与 Winscope 的相关记录追踪；Perfetto 中可见的事件取决于平台版本、插桩和已启用的数据源。

要量应用回调本身，在入口调用 `Trace.beginSection("onBackProgressed")`，在同一线程的 `finally` 里调用 `Trace.endSection()`。Winscope 用来核对哪些窗口参与了动画；回调耗时要用上面的打点来量。

<!-- gracker-diagram: ch07-02-back-progress-cancel -->
![返回手势的提交与取消路径](../../assets/diagrams/ch07/ch07-02-back-progress-cancel.png)

图：开始和进度回调要保持短小，取消时恢复状态，提交时执行导航。先查启用与消费规则，再查参与 surfaces 的帧记录；预测动画缺失与渲染掉帧是两类问题，要分开判断。

Android 16（API 36）起，可以使用 `PRIORITY_SYSTEM_NAVIGATION_OBSERVER` 观察系统导航而不消费返回。只有其他默认或更高优先级回调没有消费返回、系统即将执行默认导航时，才会通知观察者。API 36 中，同一 dispatcher（返回回调分发器）同时只能注册一个观察回调；Android 17（API 37）取消了这一数量限制，多个观察回调的调用顺序未定义。

`PRIORITY_OVERLAY`（菜单、导航抽屉等界面浮层的返回优先级）高于 `PRIORITY_DEFAULT`（默认优先级），两者都会参与返回消费。用这类回调做日志或状态观察，可能阻止系统预测动画；动画缺失与渲染掉帧要分开判断。优先级与观察者的规则见 [OnBackInvokedDispatcher API 参考](https://developer.android.com/reference/android/window/OnBackInvokedDispatcher)和 [基线源码定义](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/OnBackInvokedDispatcher.java)。

返回预览的内容要从现场确认：跨 Activity、跨任务和返回桌面时，参与的 surfaces 由导航状态与 Shell transition 决定，我们以 Winscope 的参与者和 layer tree（图层树）为准。

#### Dialog 与 PopupWindow

Dialog 和 PopupWindow 都会向 WindowManager 增加窗口对象，并拥有各自的 ViewRoot 与 Surface；它们可以与宿主处于同一进程和同一 UI Looper（界面消息循环）。弹出时的成本可能来自：

- 首次 inflate、measure/layout 和窗口首帧；
- 同一主线程上宿主窗口与浮层窗口的 traversal 排队；
- IME/Insets（输入法与系统栏等占用区域）变化；
- dim（背景变暗）、blur（模糊）、圆角、阴影和动画；
- 新 layer 加入后，HWC 的 DEVICE（显示硬件合成）/CLIENT（GPU 客户端合成）分配变化；
- GPU 带宽压力增大、client target 的 acquire fence 迟迟没有发出信号，或 present fence 延迟。

“出现额外 layer”离“走 GPU client composition（客户端合成）”还差一步：HWC 是否使用 overlay，要看整组 layers 的格式、变换、混合、保护属性、硬件资源和厂商能力。我们把弹出前后的 layer composition type（合成类型）、client target、GPU 时长与 present 结果放在一起比较。深入案例见 [HWC Overlay Plane 与合成降级排查](05-hwc-overlay-composition-downgrade.md)。

<!-- gracker-diagram: ch07-02-dialog-composition-change -->
![浮层出现后的两条成本路径](../../assets/diagrams/ch07/ch07-02-dialog-composition-change.png)

图：Dialog / PopupWindow 的新 ViewRoot 通常仍与宿主共用 UI Looper。新 layer 既可能增加主线程与渲染工作，也可能改变 HWC 分配；是否 CLIENT 必须看实际合成类型和显示结果。

### Notification 展开与折叠的责任进程

通知面板的展开、折叠、分组和 Quick Settings（快捷设置）动画，主要由 SystemUI 生成 UI 帧。普通应用在发布或更新通知时通过 Binder 提交 Notification；动画期间如果通知内容没有更新，应用进程可能完全不在关键路径上，关键路径基本落在 SystemUI 一侧。

需要分别检查：

| 阶段 | 责任对象 | 典型证据 |
|---|---|---|
| 发布/更新通知 | 应用、system_server、SystemUI | Binder、NotificationManagerService、SystemUI 通知处理 |
| 应用 RemoteViews/模板 | SystemUI 后台执行器与主线程 | `applyAsync` / `reapplyAsync`、同步路径、视图更新与 measure/layout |
| Shade（通知面板）动画 | SystemUI UI Thread/RenderThread | FrameTimeline、CUJ、traversal、DrawFrame |
| 整屏合成 | SurfaceFlinger/HWC | visible layers（可见图层）、composition type、present |

频繁更新进度、反复改变布局或提交大图片，可能增加跨进程传输和 SystemUI 的处理成本。`NotificationRowContentBinderImpl` 可以把 RemoteViews（可跨进程应用的视图描述）交给后台执行器，按需创建视图或更新已有视图。先看后台任务和完成回调，再对照主线程的布局、绘制；只看主线程会漏掉异步准备的时间。

在 Android 12 及以上系统上，应用以 API 31 及以上为目标时，系统会给应用提供的全自定义通知视图套上标准模板，以保持图标、展开区域和操作的一致性。自定义内容的处理成本仍然存在：复杂 RemoteViews、图片尺寸、更新频率和分组规模依旧作用在 SystemUI 上。

如果 SystemUI 的 SurfaceFrame 按时而 DisplayFrame 迟到，我们再检查遮罩、壁纸、状态栏、导航栏、当前 App 和通知面板的合成。应用自己的 App FrameTimeline 看到的只是应用自己的帧。

<!-- gracker-diagram: ch07-02-notification-systemui-path -->
![通知发布与面板动画的责任进程](../../assets/diagrams/ch07/ch07-02-notification-systemui-path.png)

图：应用提交通知数据，SystemUI 负责面板内容应用与动画。通知未更新时，普通应用可能不在展开动画的关键路径上；应看 SystemUI 的帧以及整屏合成。

### 桌面滑动与多任务切换：OEM（设备厂商）实现差异

#### Launcher 桌面

AOSP 的 Launcher3 提供 Workspace、CellLayout、Widget 与 Quickstep（手势导航和最近任务组件）的参考实现，量产设备可能替换 Launcher 或修改动画。桌面滑动常见的内容包括图标、文件夹、AppWidget、壁纸和搜索/推荐区域；其中 Widget 更新、动态壁纸和 Launcher 帧可能来自不同的内容生产者。

诊断顺序可按对象展开：

1. Launcher 主线程的输入、动画和 traversal；
2. Launcher RenderThread/GPU；
3. AppWidget 更新是否在同一时间进入 Launcher；
4. 壁纸 layer 或 WallpaperService 是否更新；
5. SurfaceFlinger 的可见 layers、composition 与 present；
6. sched、CPU frequency、thermal 和 GPU 记录。

发现 RenderThread 位于小核时，我们还要继续验证唤醒等待、CPU capacity、频率与同帧工作量。一帧的 CPU 编号只是一条线索，要下“调度器导致卡顿”的结论，得把这几项一起看。

#### Recents / Overview

AOSP Quickstep 由 Launcher3 实现，窗口组织和动画还依赖 WindowManager Shell、ActivityTaskManager、SurfaceControl transactions（图层事务）与 SurfaceFlinger。OEM 可以更换参与者或动画实现，因此进程名和 slice 名称应从目标设备采集。

多任务手势可能操作以下对象：

- 当前任务的 live surface（实时任务画面）与 transition leash；
- 其他任务的 snapshot；
- Launcher 的 Recents UI；
- 壁纸、系统栏和手势相关 surfaces；
- 即将恢复的目标任务窗口。

Task snapshot 通过 `TaskSnapshot` 携带 HardwareBuffer（硬件图形缓冲区）、色彩空间、方向和裁剪等信息。Launcher 采样硬件 buffer，与执行普通图片文件解码是两回事；排查时还要看 snapshot 获取时机、卡片数量、纹理采样、显存/带宽和整屏合成。某些阶段会继续使用 live task surface（实时任务 Surface），把每张卡片都解释成静态截图会出错。

我们在 Winscope 中先查 Shell transition 的参与者、WindowManager 状态、SurfaceFlinger layers 和 transactions，再到 Perfetto 中对齐 Launcher/SystemUI/system_server 的线程、输入、snapshot 相关 Binder、GPU 与 DisplayFrame。若动画卡片移动正常而内容停住，需要辨别当前看到的是 snapshot、旧 buffer 还是 live surface。

<!-- gracker-diagram: ch07-02-recents-snapshot-live -->
![Recents 中实时画面与任务快照](../../assets/diagrams/ch07/ch07-02-recents-snapshot-live.png)

图：TaskSnapshot 携带 HardwareBuffer 等信息；卡片内容也可能来自 live task surface。移动正常而内容停住时，先辨别 snapshot、旧 buffer 或实时内容，再查各自更新和合成。

### 视频：UI 帧与视频帧

视频通常由 MediaCodec 或播放器渲染器向 Surface 输出 buffer。使用 SurfaceView 时，视频通常拥有独立的 child layer（子图层）；在硬件加速窗口中使用 TextureView 时，视频 buffer 先进入 SurfaceTexture，再由宿主 HWUI 在 App Window 中采样。两条路径的责任线程、buffer 数量和 FrameTimeline 覆盖范围不同。

<!-- gracker-diagram: ch07-02-video-surface-paths -->
![视频进入显示端的两种常见路径](../../assets/diagrams/ch07/ch07-02-video-surface-paths.png)

图：SurfaceView 通常以独立视频 layer 进入 SF；TextureView 经 SurfaceTexture 由宿主 HWUI 采样到 App Window。目标 layer 是否使用 DEVICE/overlay，还要看现场 HWC 分配。

视频“卡”的含义至少有三种：

- 解码器没有按节奏产出可用 buffer；
- buffer 已 queue（入队），但 fence、latch、合成或显示时刻迟到；
- 播放器主动丢帧或重复帧，以维持音视频同步。

应记录媒体 presentation timestamp（PTS，呈现时间戳）、解码输入/输出、目标 Surface 的 frame number、queue/acquire/release（入队/获取/释放）、display present 和音频时钟。UI 的 App FrameTimeline 正常时，独立视频 layer 未必在连续更新；视频连续时，控制栏动画也未必流畅，两条线要分别核对。

HWC overlay 能减少 GPU 合成压力，但是否可用取决于格式、缩放、旋转、HDR（高动态范围）、受保护内容、其他 layers 与硬件资源。我们检查目标 layer 的实际 composition type，不依据 SurfaceView 或 MediaCodec 名称推断 overlay。详见[视频 Overlay、Media3 与专业编解码管线](../ch13-rendering-pipelines/11-video-overlay-media3-codec-pipeline.md)。

### 地图与 WebView 的承载方式

#### 地图 SDK

地图 SDK 可能使用 SurfaceView、TextureView、GLSurfaceView、自建 SurfaceControl，或把部分内容画进宿主窗口。瓦片下载、矢量解析、标注布局和 GL/Vulkan 提交也可能分属不同线程。要把“地图卡顿”归到固定的 GL 线程，先得拿到 SDK 版本、实际 View 类型和 layer tree。

排查时我们先确认：

- 地图主体是独立 layer，还是作为纹理合入 App Window；
- 相机移动由手势线程、主线程还是渲染线程驱动；
- 瓦片 I/O/解码是否阻塞渲染依赖；
- 着色器和图形管线的创建、纹理上传和 GPU 执行是否与异常帧对齐；
- 独立 layer 与宿主控件的更新是否落在同一 display frame。

SurfaceView 与 TextureView 的差别参见[SurfaceView 与 TextureView 渲染管线](../ch13-rendering-pipelines/03-surfaceview-textureview-pipelines.md)。

#### WebView

标准硬件加速 WebView 的网页主体通常经 Chromium renderer（渲染进程）、compositor/GPU 服务和 WebView functor（连接 Chromium 与 Android HWUI 的绘制桥接对象）合入宿主 App Window。视频、受保护内容、provider overlay（WebView 实现提供方添加的叠加层）或定制内核可能增加独立的 SurfaceControl layer。网页主体与媒体 overlay 需要分开追踪。

WebView 是可以独立更新的组件。平台源码可以锚定 `android-17.0.0_r1`，分析 Chromium 行为时我们还必须记录设备上的 WebView provider 包名、版本与 revision（修订版本）。某个 Chromium slice 名称或进程结构，要从这些 provider 信息里确认，平台版本标签只覆盖平台那一半。

| 现象 | 优先查看 |
|---|---|
| JS 长任务后页面不动 | renderer main thread（渲染进程主线程）、V8（JavaScript 引擎）、DOM/layout（文档对象模型处理/布局）依赖 |
| 页面 paint/raster（绘制/栅格化）晚 | Blink paint（网页绘制）、compositor、raster/GPU service（栅格化/GPU 服务） |
| 宿主控件和网页一起晚 | App UI Thread、HWUI functor、host RenderThread（宿主渲染线程） |
| 视频晚而页面滚动正常 | 独立媒体 layer、codec（编解码器）、fence、HWC |
| host buffer（宿主缓冲区）已提交但屏幕晚 | SurfaceFlinger/HWC、DisplayFrame |

Renderer 退出应结合进程生命周期、LMK（低内存终止）/OOM（内存不足）记录与 `WebViewClient.onRenderProcessGone()` 判断。多个 WebView 可能共用一个渲染进程。收到回调后，传入的 WebView 已经失效，要从视图树中移除并清理引用，逐个处理收到回调的实例。除非应用自行插桩，trace 里未必有名为 `render_process_gone` 的 slice。完整结构见 [WebView 渲染管线](../ch13-rendering-pipelines/09-webview-rendering.md) 和 [WebView 性能优化实战](../../part5-app/ch22-rendering-practice/16-webview-optimization.md)。

<!-- gracker-diagram: ch07-02-webview-host-boundary -->
![WebView 网页、宿主与独立媒体层](../../assets/diagrams/ch07/ch07-02-webview-host-boundary.png)

图：典型硬件加速路径中，网页经 renderer、compositor/GPU 服务和 functor 接入宿主 HWUI；GPU 服务通常在宿主进程。独立视频或 provider overlay 要另追 layer，分析时同时记录 provider 版本。

### 从症状到证据的速查表

我们把上面的场景对应关系压成一张速查表：先按症状找到第一组对象，再沿“继续验证”一列深入，最后一列提醒每行最容易踩的判断坑。

| 场景症状 | 第一组对象 | 继续验证 | 容易误判的结论 |
|---|---|---|---|
| 列表拖动立即跟手差 | input、UI Thread、RecyclerView | RenderThread、App Window、DisplayFrame | “一定是 onBind” |
| fling 周期性顿挫 | animation、RV bind/create/prefetch | 图片回调、GC、sched、GPU | “每帧都必须少于刷新间隔” |
| Activity 切换开头停顿 | 目标首帧、启动类型 | Shell transition、source/target layers（源/目标图层） | “总有两个进程” |
| Fragment 切换卡 | pending actions、生命周期、layout | SpecialEffectsController、RenderThread | “改用 commitNow 就会快” |
| Splash 退场抖动 | splash 与目标窗口交接 | exit listener（退出监听器）、transaction、present | “只有 Application 启动慢” |
| 返回动画缺失 | 系统版本、目标版本、窗口配置与回调消费 | Shell 参与者 | “缺失就是掉帧” |
| Dialog 出现后整屏变慢 | 新 ViewRoot/layer、dim/blur | HWC composition、GPU/present | “多一个 layer 必走 CLIENT” |
| 通知栏卡 | SystemUI FrameTimeline | RemoteViews、SF/HWC | “发布通知的 App 在画 Shade” |
| Recents 卡片内容停住 | snapshot/live surface | Quickstep/Shell、SF transaction | “所有卡片都是 bitmap 解码” |
| 视频停顿、控件流畅 | codec producer（编解码器生产者）、视频 layer | PTS、fence、HWC/present | “App FrameTimeline 正常就没掉视频帧” |
| WebView 页面卡 | provider renderer/compositor | host HWUI、媒体 overlay、SF | “只查宿主主线程” |

### 版本记录与厂商差异

RecyclerView、Fragment、WebView provider 和地图 SDK 都可以独立更新，所以我们的复现报告要相应记录它们的版本。厂商 Launcher、SystemUI、HWC、GPU 驱动与调度策略也可能偏离 AOSP 参考实现。

内核侧通用的记录包括 sched wakeup/switch（调度唤醒/切换）、CPU frequency/idle（频率/空闲状态）、thermal、dma-buf（设备间共享缓冲区）与 dma-fence；设备可见的 GPU、display、HWC 和厂商调度事件由 SoC 与构建配置决定。缺少某个厂商 tracepoint 时，结论就停在“不足以继续归因”，线程名称或 CPU 编号替不了这个 tracepoint。

### 复盘模板

一份可复核的场景结论至少回答以下问题：

1. 哪次交互、哪块显示屏、哪个刷新率下复现？
2. 用户感知对应哪个 SurfaceFrame、DisplayFrame 或目标 layer present？
3. 画面由哪些 producer（内容生产者）、Window、Surface 和 layer 构成？
4. 最早偏离 expected timeline 的事件是什么？
5. 迟到线程当时处于 Running、Runnable、Sleeping、Blocked（阻塞）还是 fence wait（栅栏等待）？
6. 应用 buffer、窗口几何 transaction 与 display present 分别何时完成？
7. 修复改变了哪项可测量的指标，相邻正常帧和异常帧是否收敛？
8. 结论依赖的平台、AndroidX、WebView provider、OEM 和 kernel 版本是什么？

我们用场景归类缩小待检查的范围；归因仍要依靠源码、trace 和对照实验。查到 Surface、进程或显示这一层就停下时，结论也只写到当前层级。

## 案例：从现场证据到修复判断

场景模板帮我们提出假设；案例则要回答两件事：哪条记录排除了其他原因，修复后哪项指标发生了变化。

### 案例证据怎样使用

以下五个公开工程案例覆盖主线程、GC/内存、调度、SurfaceFlinger 合成和温控。案例来源分成三类：

- 腾讯音乐技术团队的 WeSing 复盘给出了设备、测试动作、版本差异和若干 trace 数据；
- AndroidPerformance 的系统案例给出了 Systrace（旧版 Android 系统跟踪工具）截图和对照数据，但仓库没有原始 trace 文件；
- 温控案例采用 Android Developers 发布的 Netmarble ADPF（Android Dynamic Performance Framework，Android 动态性能框架）案例，保留官方披露的效果数字。

截图只能证明作者当时观察到的现象；可以逐项查询、按时间核对的原始 trace 才算数。下面每个案例我们都把“公开材料中的事实”“Android 17 下的解释”和“还缺哪些记录”分开说明。历史数据不作为 `android-17.0.0_r1` 的实测结果；Android 17 源码只用于校正机制和工具入口。

#### 统一复盘格式

写案例复盘时，我们按这张表逐行填写，每一行对应一个要回答的问题。

| 字段 | 要回答的问题 |
|---|---|
| 现场 | 哪台设备、哪个 build（系统构建版本）、什么动作、持续多久 |
| 用户结果 | 哪一帧、哪个 CUJ（Critical User Journey，关键用户操作流程）或哪段启动变差 |
| 关键证据 | 线程状态、slice（时间区间）、counter（计数轨道）、heap（堆内存）、layer（图层）、fence（同步栅栏）、thermal（温控）状态 |
| 排除项 | 哪些相似原因已经排除 |
| 根因 | 哪条因果关系有对照实验支持 |
| 修复 | 改了哪一段工作或资源配置 |
| 效果 | 同条件下哪些指标发生变化 |
| 证据缺口 | 缺少原始 trace、样本量、设备覆盖或统计定义中的哪一项 |

### 案例一：WeSing 歌房进房的一条主线程消息过重

#### 现场与公开数据

腾讯音乐技术团队在 WeSing 歌房进房场景做过两轮优化。公开测试条件是 OnePlus 10 Pro、Android 12、进程冷启动，点击进房后等待 8 秒让 UI 稳定。原文报告，在 5.65 与 5.70 两轮优化后，PerfDog（移动端性能测试工具）统计的卡顿率改善接近 50%。

团队发现，歌房把微服务（可独立初始化的应用服务模块）的创建，以及 Activity、Fragment 和音视频组件的生命周期分发集中到一条主线程消息里。原文记录了 312 ms 的服务实例创建和 40 ms 的 `handleGameTypeChanged` 分发。另几个例子分别是音视频 SDK 初始化 115 ms（其中 Running 27 ms）、位图模糊 103 ms 和 `LogUtil.d` 调用 18 ms。这些时间分属不同的工作，一条消息的耗时得单独去看。

![WeSing 服务实例集中创建代码摘录](https://image.cubox.pro/cardImg/2023121920204054940/61512.jpg?imageMogr2/quality/90/ignore-error/1)

图：来源截图展示服务实例创建映射代码；312 ms 来自原文文字报告，图内没有耗时时间轴。

这些数字只适用于该团队的设备、版本，以及 PerfDog 的指标定义和计算方式；我们直接换算成 Android vitals（Play Console 的应用性能指标）或其他应用的收益并不可靠。

#### 从现象到根因

服务创建为什么会集中到进房时？我们把团队记录的几类工作拆开看：

1. 微服务框架允许 lazy（按需）初始化，但业务不断把服务标成进房预加载；
2. 多项工作集中在同一条 Looper message（消息循环中的一条消息）里，首批 UI 更新只能排在它们之后；
3. 部分工作有严格的 UI 或生命周期顺序，全部丢到线程池行不通；
4. bitmap 处理、配置 JSON 和部分 SDK 初始化可以脱离主线程；
5. 日志方法即使最终不输出，调用前的字符串拼接和序列化已经发生。

所以根因除了“单个方法很慢”，还有进房依赖没有分类：立即完成、可以延后、适合预热和可以异步的工作混在了同一条消息中。

#### 修复

公开复盘采用了五组动作：

- 删除不必要的预加载，把服务默认改为 lazy；
- 将不依赖 UI 的解析、bitmap 处理等移到工作线程；
- 对进房后立即使用且类加载昂贵的组件做有条件预热，即预计会使用时提前加载；
- 把必须在主线程执行的生命周期工作拆成小段，并保持业务顺序；
- 避免关闭日志后仍构造昂贵参数。

原文为了控制消息顺序，提出可以用 `postAtFrontOfQueue()`。这个 API 会把消息插到队首，可能延迟输入、traversal 和其他消息。迁移到新项目时，我们把依赖写成明确的状态机（用状态及其转换表达执行顺序）或阶段队列，并为每段工作设置时间预算和取消条件；“插到队首”这一实现细节不适合直接复制。

#### 效果与公开数据的局限

原文披露了两项结果：整体 PerfDog 卡顿率接近减半；有条件预热让线上进房平均耗时减少 250 ms。由于没有公开完整样本量、分位数和全部修改前后 trace，这两项数据只描述 WeSing 当时的发布结果。

复验同类修改时，我们应同时核对：

- 目标 CUJ 的 FrameTimeline 与进房 marker；
- 每条主线程 message 的 wall time（从开始到结束的实际经过时间）、Running 与 Runnable 时间；
- 冷启动类加载/JIT（即时编译）、后台预热占用的 CPU 和内存；
- 第一帧、内容稳定时刻与用户可交互时刻；
- 拆分后是否出现时序错误或首次点击延迟。

来源：[Android 深入卡顿分析与实践（QQ 音乐技术团队）](https://cloud.tencent.com/developer/article/2372774)。

### 案例二：反复进退房后的内存增长与 GC

#### 现场与公开数据

WeSing 团队发现，反复进退歌房后，内存持续增长，进房越来越卡。团队列出的一处泄漏出现在设置背景音乐时：弹窗关了，动画还在运行。团队的处理是让动画随弹窗关闭而停止并销毁。原文也提到内存紧张时会频繁 GC，但没有给出从动画到页面对象的完整引用链。

![WeSing 原文中的 TypedArray 回收代码示例](https://image.cubox.pro/cardImg/2023121920204870875/18152.jpg?imageMogr2/quality/90/ignore-error/1)

图：原文另列的 TypedArray 回收问题，截图展示 finally 中补充 recycle() 的处理；图内未展示内存增长曲线或动画泄漏引用链。

原文没有单列这处修复前后的堆大小、GC 次数、暂停时间分布或卡顿率，也没有给出 JankStats 对照。要判断它拖慢了哪些帧，还需要现场数据。

#### 从现象到根因

“使用一段时间后变慢，重启恢复”可能由多种因素造成：Java/native（Java 堆/原生内存）泄漏、图片/GPU 缓存、线程增长、热限制、系统内存压力或存储 I/O。下面四组现象放在一起，可以把“泄漏或缓存增长 → 分配/回收压力 → 异常帧”串成一条站得住的因果链；短期分配高峰在没有泄漏时也可能触发停顿，这类停顿另有来源：

1. 相同操作循环下，Java/native/graphics（原生/图形）内存或存活对象持续增长；
2. ART（Android 运行时）的 GC 暂停或分配等待更频繁，并与异常帧相交；
3. 查 Java 对象，能从 heap dump（堆转储）里沿引用链找到仍持有它的对象。查原生堆，能从 heapprofd 的采样里找到未释放内存对应的分配调用栈；
4. 修掉引用或限制缓存后，内存曲线、GC 事件和耗时较长的尾部帧同步改善。

ART 的并发 GC 仍包含暂停阶段，但整个 Concurrent GC slice（并发回收区间）里，只有部分时间涉及 Stop-The-World（暂停受 ART 管理的线程）。我们查看 trace 中明确的 pause、线程状态和分配等待。不同 Android/ART 版本的事件名称会变化，只搜索固定名称 `GC For Alloc` 容易漏掉其他事件。

<!-- gracker-diagram: ch07-02-gc-pause-frame-overlap -->
![并发 GC 与主线程实际停顿](../../assets/diagrams/ch07/ch07-02-gc-pause-frame-overlap.png)

图：并发 GC 的整体区间可与应用工作重叠；真正影响本帧的暂停和 allocation stall 要按目标线程、时间重叠及唤醒关系核验。图中轨道是概念示意，不针对特定收集器的固定暂停阶段。

复查这类泄漏时，我们先在弹窗关闭后抓堆转储，看动画、回调或监听器是否还持有页面对象。确认引用链后，再检查停止动画、移除监听器能否让对象被回收。缓存问题还要分别统计 Java 堆、原生内存、GraphicBuffer/dma-buf 和 GPU 资源。

<!-- gracker-diagram: ch07-02-animation-reference-leak -->
![动画生命周期与页面对象存活](../../assets/diagrams/ch07/ch07-02-animation-reference-leak.png)

图：以弹窗关闭后动画仍在运行为例，示意怎样查页面对象是否仍被持有。具体引用关系要看堆转储，GC 是否影响目标帧则要查暂停和分配等待。

#### 整机低内存对照

AndroidPerformance 还公开过两份分别标为低内存与正常内存的冷启动截图：

| 条件 | 箭头区间（bindApplication 到首帧附近） | 线程状态统计区间 | 不可中断等待合计（其中带 Block I/O） | Running |
|---|---:|---:|---:|---:|
| 低内存 | 2.044 s | 2053.451 ms | 783.385 ms（647.450 ms） | 682.137 ms |
| 正常内存 | 1.223 s | 1227.232 ms | 139.417 ms（33.097 ms） | 624.278 ms |

![低内存冷启动 trace](https://www.androidperformance.com/images/15688227815756.jpg)

![正常内存冷启动 trace](https://www.androidperformance.com/images/15688228638217.jpg)

读这张表时，我们先把两个区间分开：箭头区间量的是 bindApplication 到首帧附近，线程状态统计区间是另一段，两者各算各的；“首帧附近”这个终点，也没有独立的实际呈现时间记录可以核对。再看等待列：不可中断等待合计已经把带 `Block I/O` 的子类算在里面，直接读合计即可。`D` 表示不可中断等待，组合 `K` 才含“可被致命信号唤醒”的标志；WakeKill 和存储 I/O 只是其中的可能项。Running 是线程实际执行时间。

两份样本的 Running 时间接近，所以我们先查额外的等待与内存活动。不过温度、缓存和后台负载等条件并没有完整公开，内存压力此时只是等待增量的候选原因；要坐实，还得有调用栈与同条件对照，核对调用路径、频率和计算量是否变化。

整机内存这条线，我们查看 PSI memory（内存压力指标）、direct reclaim（直接回收）、kswapd（内核后台回收线程）、swap 或 zram 的读写、major fault（主缺页）、lmkd（低内存终止守护进程）事件和前台线程状态。现代 lmkd 主要依据 PSI 与进程优先级工作，旧内核中的 lowmemorykiller 日志和固定 minfree 阈值方案直接套用行不通。

#### 修复与效果

应用泄漏路径的修复目标是让房间退出后对象可以回收，并限制可重建缓存。整机低内存路径则需要减少前后台常驻对象、避免前台线程直接回收内存或等待 I/O，并由系统团队在目标设备上调校 lmkd、zram、内存回收和存储策略。

Android 14（API 34）起，应用收不到 `TRIM_MEMORY_RUNNING_*`、`TRIM_MEMORY_MODERATE` 和 `TRIM_MEMORY_COMPLETE` 这几级通知，对应常量在 API 35 弃用。应用界面不再可见时，可以响应 `TRIM_MEMORY_UI_HIDDEN`；进入后台缓存状态时，留意 `TRIM_MEMORY_BACKGROUND`。按自身内存预算释放可重建资源，不要等旧的运行中低内存通知。

我们的验收至少包含重复进退房的 heap 曲线、GC pause、FrameTimeline、native/graphics 内存、PSI 和热状态。Java heap 降了，说明的也只是 Java 堆这一项；GPU buffer（图形缓冲区）和整机内存压力是否改善，要分别看它们各自的记录。

来源：[WeSing 复盘](https://cloud.tencent.com/developer/article/2372774)、[Android 低内存案例](https://www.androidperformance.com/2019/09/18/Android-Jank-Due-To-Low-Memory/)、[ComponentCallbacks2](https://developer.android.com/reference/android/content/ComponentCallbacks2)。

### 案例三：SDK 升级后，线程数和卡顿率一起上升

#### 现场与关键数据

WeSing 5.68 的版本对比发现：

- 相比上个版本，进程增加近 30 个线程；
- file descriptor（文件描述符，简称 FD）增加约 250 个；
- 团队使用的卡顿率从 15% 上升到 20%；
- 增量线程在退出歌房后仍未减少；
- 升级前后 APK 对比复测稳定复现了 TRTC SDK 升级后的退化；
- Perfetto SQL 统计显示，升级后名为 DefaultDispatch 的线程 CPU 时间超过 UI Thread 和 RenderThread。

![SDK 升级后的一次线程 CPU 时间汇总](https://image.cubox.pro/cardImg/2023121920205064063/74508.jpg?imageMogr2/quality/90/ignore-error/1)

图：来源截图按线程名汇总一次采集中的 CPU 时间；升级前后差异来自原文复测叙述，截图本身只显示一组查询结果。

#### 从相关性到根因

团队把卡顿归因于新增线程争用 CPU，也提到了内存增长和 GC。升级前后复测和 SDK 修复结果支持把问题定位到这次升级。不过，按线程名汇总的 CPU 时间没有告诉我们，某一帧里主线程究竟等了多久。

放到 Android 17 上，我们还要补两项记录：

- 异常帧里 UI Thread/RenderThread 是否长时间处于 Runnable，wakeup 到 Running 的等待是否增加；
- 新线程在同一时间是否处于 Running，占用了哪些 CPU，是否带来频率、迁核、thermal、内存或 GC 变化。

如果新增线程多数处于 Sleeping，调度影响可能很小；如果一个新增 CPU worker（工作线程）长时间处于 Running，即使线程总数不高，也可能推迟交互线程获得 CPU。文件描述符增加说明的是资源占用发生了变化；CPU 调度的结论，要从线程状态和 CPU 时间里找。

#### 修复

团队把问题提交给 SDK 方，确认由升级时引入的业务无关功能导致；SDK 方修复后各项指标恢复正常，原文未披露具体代码改动。处理同类问题时，我们可以检查：

- 为 SDK 和业务线程提供稳定、可聚合的名字；
- 对线程池设置有界并发、队列和取消；
- 页面退出时停止会话与 worker；
- 用版本开关或依赖回退完成 A/B（对照实验）；
- 分开统计线程数、CPU time（CPU 执行时间）、Runnable latency（可运行等待时间）、RSS/PSS（进程实际占用/按比例分摊的内存）和 FD。

手动把 UI Thread 或 RenderThread 固定到某个“大核”，会把 SoC 拓扑、热状态和厂商调度差异固化到代码中；无效工作本身仍要移除。

#### 效果与公开数据的局限

团队报告修复后各项指标恢复正常，没有给出具体的卡顿率、线程数和 FD 数。升级前的 15% 只属于升级前，修复后的实测值仍然空缺。

来源：[Android 深入卡顿分析与实践](https://cloud.tencent.com/developer/article/2372774)。

### 案例四：SurfaceFlinger CLIENT 合成与显示链迟到

#### 公开 trace 观察

AndroidPerformance 的两张 Systrace 截图中，`hasClientComposition` 与 `FrameMissed` 同时出现。放大图标出了较长的 SurfaceFlinger 处理区间和 HWC service 调用。这个区间包含了哪些等待，还得看线程状态和 fence。

![CLIENT 合成与 FrameMissed 标记](https://www.androidperformance.com/images/15683644397329.jpg)

![SurfaceFlinger 处理区间与 HWC 调用](https://www.androidperformance.com/images/15683644447973.jpg)

这是一份早于 FrameTimeline 的旧版 Systrace 现场。图片支持“CLIENT 合成参与时伴有 missed frame 与 SF/HWC 处理延迟”的观察；GPU 是否为最早瓶颈，以及 jank type、完整 layer 属性和 HWC validate/present 结果，需要当前平台的完整 trace 补齐。

#### Android 17 下怎样重建证据

在现代设备上，我们从目标 DisplayFrame 反查：

1. App SurfaceFrame（应用 Surface 的帧记录）是否按时提交；
2. SurfaceFlinger 的 `SurfaceFlingerCpuDeadlineMissed` 或 `SurfaceFlingerGpuDeadlineMissed` 是否与用户看到的帧对应；
3. 根据 HWC 最终的合成分配，哪些 layers 使用 DEVICE composition（显示硬件合成），哪些进入 CLIENT composition（SurfaceFlinger 使用 GPU 合成）；
4. CLIENT 帧中的 `CompositionEngine` / `RenderEngine::drawLayers()` 和 GPU fence 等待是否变长；
5. 同一时刻的可见 layer 集合、格式、alpha、transform（变换）、crop（裁剪区域）、dataspace（颜色空间描述）、保护属性、刷新率和 display mode（显示模式）；
6. present fence 何时 signal（发出完成信号）。

CLIENT composition 只表示 SurfaceFlinger 需要把相关 layers 渲染进 client target，本身是正常且受支持的路径。CLIENT 分配变化、RenderEngine/GPU 时长和 missed DisplayFrame（错过截止时间的显示帧）在时间上相互对应，可形成合成压力的候选线索；还需沿 fence、线程状态和 HWC 调用定位最早迟到依赖，并用受控修改验证原因。

“屏幕上有五层、硬件只有四个 plane”这类观察离根因还有一段距离。plane 是显示硬件可独立处理的合成平面；AOSP 没有向普通应用提供固定的 overlay plane（硬件叠加平面）数量查询接口。HWC 决策还受格式、缩放、旋转、混合、带宽和厂商策略影响。

#### 修复

公开案例没有披露产品改动和修复前后的数据。同类问题可以按现场记录选择以下做法，再比较显示结果：

- 减少不必要的独立 Surface/Window；
- 避免让可合成 layer 带上没有视觉收益的 alpha、复杂 transform 或大面积 blur；
- 对视频/相机检查 SurfaceView、TextureView 和 overlay 的实际选择；
- 系统侧检查 HWC capability（硬件合成能力）、validate/present（能力校验/显示提交）、client target 和驱动 fence；
- 固定亮度、分辨率、刷新率与 layer 集后做前后 trace。

成功标准是目标设备上的 CLIENT/DEVICE 分配或 GPU 工作发生预期变化，同时 SurfaceFlinger jank type 和 present 的高分位耗时改善；App 主线程变短之外，还要看到显示侧指标的收敛。

对应的源码位置是 `SurfaceFlinger.cpp`、CompositionEngine 的 `Output.cpp`、`RenderEngine` 和 `HWComposer.cpp`。详细步骤见 [HWC Overlay Plane 与合成降级排查](05-hwc-overlay-composition-downgrade.md)。

来源：[Android 系统平台性能案例](https://www.androidperformance.com/2019/09/05/Android-Jank-Due-To-System/)、[Hardware Composer HAL](https://source.android.com/docs/core/graphics/implement-hwc)。

### 案例五：Netmarble 根据热反馈维持持续帧率

#### 现场与公开结果

Android Developers 的 Netmarble 案例介绍了《Game of Thrones: Kingsroad》在长时间高负载后出现热限制和帧率波动。团队逐项测量画质设置，发现分辨率对 GPU 负载和发热的影响最大；随后根据 ADPF Thermal API（温控接口）同时调整分辨率和目标帧率。

官方案例披露的结果为：

- 平均 thermal headroom（预测热状态接近严重限温阈值程度的指标）从 1.04 降到 0.92，降幅 11%；
- 未接入该策略时，热限制区间的帧率会在约 40–56 FPS 波动；
- 接入后，持续帧率通常保持在约 50–60 FPS；
- 在目标为 60 FPS 的例子里，动态目标帧率最低可降到 30 FPS，以避免不可持续的高负载。

这些数值来自官方开发者案例，页面没有完整列出设备覆盖、环境温度和样本分布；要用到其他游戏的 SLA（服务等级协议）上，我们需要按目标设备重新验证。

#### 从现象到根因

温度升高和频率下降同时出现，还只是并存现象；要坐实 thermal 是最早原因，我们需要下面这些数据：

- 相同内容和输入下，frame time（单帧耗时）随会话时间变差；
- thermal status/headroom（温控等级/热余量）或 cooling state（冷却状态）同期变化；
- CPU/GPU 可用容量减少或频率上限降低；
- 内存泄漏、后台负载、亮度和充电条件已记录；
- 冷却或降低工作量后，持续 frame time 恢复。

Netmarble 先测量不同画质项对热负载的影响，再选择动态分辨率，从而明确收到热信号后应该减少哪项工作。

#### 修复

Thermal API 提供 thermal status 与 headroom。应用需要自行决定降低哪些负载，例如 render scale（渲染分辨率比例）、阴影、后处理、粒子、视距、模拟频率或 target FPS（目标帧率）。调整策略应加入滞回（升档和降档使用不同阈值），并设置最短保持时间，防止系统在阈值附近反复重建资源。

<!-- gracker-diagram: ch07-02-thermal-feedback-control -->
![热反馈怎样改变可持续工作量](../../assets/diagrams/ch07/ch07-02-thermal-feedback-control.png)

图：应用根据热反馈主动调整实际工作量，并用滞回和保持时间稳定档位。Performance Hint 是调度提示；持续帧率还取决于负载、设备容量和热保护，频率与绑核由系统侧决定，提示本身给不了这个保证。

从 API 31 起，应用可以用 `PerformanceHintManager.createHintSession()` 为本进程的一组线程创建性能提示会话，设置目标耗时并报告实际耗时。设备不支持时可能返回 `null`。这是给调度器的提示：提频和绑核的决定权在调度器，热保护照常生效。

官方最佳实践建议进行长时间运行测试，至少覆盖 15 分钟，以观察温度和性能趋于稳定后的状态。测试时我们还要固定亮度、充电状态、环境温度、网络和游戏内容。

#### 效果比较与平台能力差异

这个案例的收益来自提前降低长期维持不住的负载，画质和目标帧率本身也发生了变化。比较时我们要同时报告画质档位、实际 render scale、目标/显示/提交帧率、功耗和 thermal headroom，只比较平均 FPS 会漏掉关键差异。

`PowerManager.getCurrentThermalStatus()` 从 API 29 起可用。API 30 起，`getThermalHeadroom(forecastSeconds)` 返回当前或预测的热负载占比，参数范围是 0–60 秒。数值越高，热负载越重。1.0 对应 `THERMAL_STATUS_SEVERE` 的阈值，超过 1.0 后，单凭这个数值判断不了具体等级。刚开始采样时，系统可能只能返回当前值。按游戏开发指南，轮询间隔至少留 10 秒；调用过频或设备不支持时可能得到 `NaN`，它和 0 是两回事。

API 36 起，`SystemHealthManager` 的 `getCpuHeadroom(null)` 和 `getGpuHeadroom(null)` 使用默认参数，估算的是可用算力，上面的热阈值在这里用不上。两者都涉及同步 Binder，不要在关键线程上调用或等待结果。按设备报告的最小轮询间隔取样，过于频繁可能读到缓存值。暂时拿不到数据时可能返回 `NaN`，设备不支持时会抛出 `UnsupportedOperationException`。

来源：[Netmarble ADPF 案例](https://developer.android.com/stories/games/netmarble-got-adpf)、[ADPF Thermal API](https://developer.android.com/games/optimize/adpf/thermal)、[ADPF 最佳实践](https://developer.android.com/games/optimize/adpf/best-practices-adpf)。

### 五个案例放在一张责任表里

下面我们把五个案例放在同一张表里对照，方便比较各自的异常起点、责任所在的一侧和修复类型。

| 案例 | 用户侧结果 | 最早异常证据 | 责任边界 | 修复类型 |
|---|---|---|---|---|
| WeSing 进房 | 进入阶段多次长停顿 | 一条 UI message 聚集 312 ms 创建及其他任务 | 应用主线程与初始化架构 | lazy、异步、预热、按依赖分阶段 |
| 进退房内存 | 使用时间越长越卡 | 动画未停止、内存增长；GC 与帧的关系需另查 | 应用生命周期；另查整机内存 | 断引用、停动画、限制缓存 |
| SDK 线程退化 | 卡顿率从 15% 升到 20% | 线程增加近 30 个、FD 增加约 250 个，另有按线程名汇总的 CPU 时间 | SDK 升级；单帧调度竞争仍需查证 | SDK 方修复；限制并发是同类问题的排查建议 |
| SF CLIENT/显示链 | 历史截图含 missed frame | hasClientComposition、SF/HWC 长区间；GPU 尚需补证 | SurfaceFlinger/HWC/GPU | 按最早依赖验证 layer 条件或 HWC/驱动 |
| Netmarble 热限制 | 长会话帧率波动 | thermal headroom 与持续性能 | 应用负载、Power/Thermal HAL（功耗/温控硬件抽象层）、SoC | 动态分辨率与目标帧率 |

表中的“责任边界”一栏标的是机制所在的一侧，团队归属要另外判断：应用 layer 属性可能增加显示侧成本，系统内存压力也会放大应用 I/O。这一栏提示的是下一步找哪类记录、动用哪一侧的修改权限。

### 复现实验清单

#### App 主线程、GC 与调度

- FrameTimeline、目标 CUJ 和应用 marker；
- UI Thread、RenderThread、Binder、sched wakeup/switch；
- ART GC pause、allocation、HeapTaskDaemon（ART 堆任务线程）；
- Java/native/graphics memory（Java/原生/图形内存）、heapprofd、PSI；
- 线程 CPU time、Runnable latency、FD 与任务队列。

#### SurfaceFlinger 与 HWC

- SurfaceFlinger FrameTimeline、layers、transactions；
- target layer（目标图层）的 buffer/frame number（缓冲区/帧序号）与 acquire fence；
- DEVICE/CLIENT composition、client target；
- RenderEngine/GPU 与 present fence；
- display id（显示屏标识）、刷新率、亮度和分辨率。

#### Thermal

- thermal status/headroom、CPU/GPU headroom；
- CPU/GPU frequency（频率）、idle、调度与 ADPF session（会话）；
- 实际画质、render scale、target FPS 与提交节奏；
- 环境温度、充电、亮度和至少覆盖热稳定点的测试时长。

ART、AndroidX、WebView、游戏引擎、GPU/HWC 与 OEM 策略，我们还要记录各自版本。旧 Systrace 案例可以帮助识别现象，当前结论必须由目标 build 的 Perfetto、Winscope 或厂商数据重新验证。

### 相关章节

- [卡顿原因](01-jank-definition-causes.md)
- [MainThread、RenderThread 与 Hardware Layer](../../part1-fundamentals/ch02-rendering/04-main-render-thread-hardware-layer.md)
- [FrameTimeline Perfetto 分析](../../part3-tools/ch14-perfetto/13-frametracer-frame-timeline.md)
- [Perfetto SQL Cookbook](../../part3-tools/ch14-perfetto/07-perfetto-sql-span-join-jank-cuj.md)
- [BufferQueue 阻塞分析](../../part3-tools/ch14-perfetto/10-bufferqueue-blocking-perfetto.md)
- [多窗口渲染](../../part1-fundamentals/ch02-rendering/14-multiwindow-desktop-rendering.md)
- [优化策略](../../part5-app/ch22-rendering-practice/01-view-layout-custom-drawing.md)
- [热节流适配与性能降级治理](../../part5-app/ch25-power-size/09-thermal-throttling-performance.md)
- [系统内存压力与 lmkd](../../part1-fundamentals/ch04-memory/03-lmkd-freezer-memory-pressure.md)
- [Android Thermal](../../part1-fundamentals/ch05-cpu-power/02-dvfs-thermal-android-power.md)
- [ADPF](../../part1-fundamentals/ch05-cpu-power/04-adpf.md)
- [视频 Overlay 与 HWC](../ch13-rendering-pipelines/11-video-overlay-media3-codec-pipeline.md)

## 参考资料

### 分析方法

- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Perfetto CPU scheduling events](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [Perfetto trace configuration](https://perfetto.dev/docs/concepts/config)
- [PerfettoSQL standard library](https://perfetto.dev/docs/analysis/stdlib-docs)
- [Perfetto trace processor](https://perfetto.dev/docs/analysis/trace-processor)
- [Perfetto SDK](https://perfetto.dev/docs/instrumentation/tracing-sdk)
- [Android FrameMetrics API](https://developer.android.com/reference/android/view/FrameMetrics)
- [Android JankStats](https://developer.android.com/topic/performance/jankstats)
- [AOSP Android 17 FrameMetrics.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameMetrics.java)
- [AOSP Android 17 FrameTimeline.cpp](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)
- [AOSP Android 17 frames/timeline.sql](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql)
- [AOSP Android 17 binder.sql](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql)
- [AOSP Android 17 binder_breakdown.sql](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder_breakdown.sql)
- [Android 17 kernel Binder tracepoints](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_trace.h)

### 典型场景

- [Slow rendering：RecyclerView trace labels 与常见处理](https://developer.android.com/topic/performance/vitals/render)
- [AndroidX RecyclerView 1.4.0 源码（含 RecyclerView.java 和 GapWorker.java）](https://dl.google.com/dl/android/maven2/androidx/recyclerview/recyclerview/1.4.0/recyclerview-1.4.0-sources.jar)
- [启动时间：TTID 和 TTFD](https://developer.android.com/topic/performance/vitals/launch-time)
- [AndroidX Fragment transactions](https://developer.android.com/guide/fragments/transactions)
- [SplashScreen API](https://developer.android.com/develop/ui/views/launch/splash-screen)
- [Predictive Back gesture](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture)
- [Create a custom notification layout](https://developer.android.com/develop/ui/views/notifications/custom-notification)
- [Android 17 SystemUI 通知视图绑定](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationRowContentBinderImpl.kt)
- [Chromium WebView 架构与进程分工](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/docs/architecture.md)
- [Winscope overview](https://source.android.com/docs/core/graphics/winscope/overview)
- [Winscope tables and Shell transitions](https://source.android.com/docs/core/graphics/winscope/analyze/search)
- [Frame pacing](https://source.android.com/docs/core/graphics/frame-pacing)
- [SurfaceFlinger and WindowManager](https://source.android.com/docs/core/graphics)
- [Hardware Composer HAL](https://source.android.com/docs/core/graphics/implement-hwc)
- [AOSP Android 17 Choreographer](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)
- [AOSP Android 17 FrameTimeline](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)
- [AOSP Android 17 Shell transitions](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/WindowManager/Shell/src/com/android/wm/shell/transition/)
- [AOSP Android 17 TaskSnapshotController](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/TaskSnapshotController.java)
- [Android common kernel sched tracepoints](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h)
- [Android common kernel dma-fence](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)

### 案例来源

- [Android 深入卡顿分析与实践](https://cloud.tencent.com/developer/article/2372774)
- [Android App 自身导致的卡顿案例](https://www.androidperformance.com/2019/09/05/Android-Jank-Due-To-App/)
- [Android 系统平台导致的卡顿案例](https://www.androidperformance.com/2019/09/05/Android-Jank-Due-To-System/)
- [Android 低内存案例](https://www.androidperformance.com/2019/09/18/Android-Jank-Due-To-Low-Memory/)
- [ComponentCallbacks2](https://developer.android.com/reference/android/content/ComponentCallbacks2)
- [Netmarble ADPF 案例](https://developer.android.com/stories/games/netmarble-got-adpf)
- [ADPF Thermal API](https://developer.android.com/games/optimize/adpf/thermal)
- [ADPF 最佳实践](https://developer.android.com/games/optimize/adpf/best-practices-adpf)
- [AOSP Android 17 SurfaceFlinger](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)
- [AOSP Android 17 CompositionEngine Output](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Output.cpp)
- [AOSP Android 17 HWComposer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp)
- [AOSP Android 17 PowerManager](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerManager.java)
- [PerformanceHintManager](https://developer.android.com/reference/android/os/PerformanceHintManager)
- [SystemHealthManager](https://developer.android.com/reference/android/os/health/SystemHealthManager)
- [Android common kernel PSI](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/psi.c)
- [Android common kernel reclaim](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/vmscan.c)
