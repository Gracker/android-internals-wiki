---
title: GPU 调试与 AGI 单帧分析
chapter: '15.11'
section: '15.11'
status: finalized
applicable_versions: Android 11 (API 30) - Android 17 (API 37)（AGI 要求 Android 11+ 受支持真机；FrameTimeline 与 APA 录制从 Android 12 起，APA 另有设备限制；Sokatoa v1.2.0 要求 Android 13+）
tags:
  - gpu
  - agi
  - renderdoc
  - sokatoa
  - gapid
  - gpu-counter
  - profiling
  - vulkan
confidence: medium
sources:
- type: material
  path: Cubox/基于gpu counters数据的性能优化-2025-02-27.md
- type: official
  path: https://developer.android.com/android-performance-analyzer
- type: official
  path: https://developer.android.com/android-performance-analyzer/quickstart
- type: official
  path: https://developer.android.com/android-performance-analyzer/release-notes
- type: official
  path: https://developer.android.com/android-performance-analyzer/frame-profiler
- type: official
  path: https://developer.android.com/android-performance-analyzer/frame-profiler/compatibility
- type: official
  path: https://developer.android.com/blog/posts/introducing-android-performance-analyzer-the-next-evolution-in-profiling-for-android
- type: official
  path: https://developer.android.com/agi
- type: official
  path: https://developer.android.com/agi/start
- type: official
  path: https://developer.android.com/agi/frame-trace/frame-profiler
- type: official
  path: https://developer.android.com/agi/frame-trace/renderpasses
- type: official
  path: https://developer.android.com/ndk/guides/abis
- type: official
  path: https://developer.android.com/ndk/guides/graphics/validation-layer
- type: official
  path: https://perfetto.dev/docs/data-sources/gpu
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/perfetto_cmd/perfetto_cmd.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/common/gpu_counter_descriptor.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/gpu/gpu_counter_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/gpu/gpu_renderstages_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/gpu/gpu_counter_event.proto
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrameTracer/
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: official
  path: https://source.android.com/docs/core/graphics/sync
- type: official
  path: https://developer.android.com/games/optimize/adpf/fixed-performance-mode
- type: official
  path: https://developer.android.com/reference/android/os/PowerManager#getThermalHeadroom(int)
- type: official
  path: https://developer.android.com/reference/android/app/IntentService
- type: official
  path: https://renderdoc.org/docs/how/how_android_capture.html
- type: official
  path: https://developer.android.com/games/develop/vulkan/overview
- type: official
  path: https://developer.android.com/guide/topics/manifest/profileable-element
- type: reference
  path: https://github.com/sarc-acl/sokatoa
- type: reference
  path: https://github.com/sarc-acl/sokatoa/blob/ad9539c46785d2d4e955eac9540eb90e2db8ed29/README.md
- type: reference
  path: https://github.com/sarc-acl/sokatoa/blob/ad9539c46785d2d4e955eac9540eb90e2db8ed29/docs/user/release-notes.md
- type: reference
  path: https://github.com/sarc-acl/sokatoa/blob/ad9539c46785d2d4e955eac9540eb90e2db8ed29/docs/user/profiles.md
- type: reference
  path: https://developer.arm.com/Tools%20and%20Software/Arm%20Performance%20Studio
- type: reference
  path: https://developer.arm.com/tools-and-software/streamline-performance-analyzer
- type: reference
  path: https://developer.arm.com/tools-and-software/renderdoc-for-arm-gpus
- type: reference
  path: https://developer.qualcomm.com/software/snapdragon-profiler
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/devfreq/
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c
- type: aosp
  path: frameworks/native/vulkan/libvulkan/layers_extensions.cpp @ android-17.0.0_r1
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/GraphicsEnvironment.java
- type: aosp
  path: https://android.googlesource.com/platform/external/vulkan-headers/+/refs/tags/android-17.0.0_r1/include/vulkan/vulkan_core.h
- type: upstream
  path: https://github.com/google/agi/tree/5f97b4fd99a9459320b782203ce2de5351a1e661
- type: upstream
  path: https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/DEVDOC.md
- type: upstream
  path: https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/core/os/android/adb/commands.go
- type: upstream
  path: https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapir/replay_service/service.proto
- type: upstream
  path: https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapis/replay/builder/builder.go
- type: official
  path: https://developer.android.com/agi/troubleshooting
- type: local
  path: src/part2-performance/ch13-rendering-pipelines/01-android-view-pipeline-analysis.md
- type: local
  path: src/part2-performance/ch13-rendering-pipelines/05-vulkan-hwui-multi-queue.md
last_verified: '2026-12-27'
last_source_verified_at: '2026-12-27'
last_rework_at: '2026-12-27T17:39:01+08:00'
last_idle_audit_at: '2026-11-23T22:39:52+08:00'
last_verified_against: 2026-12-27 AOSP android-17.0.0_r1 Perfetto, SurfaceFlinger, Vulkan and GraphicsEnvironment; AGI v3.3.3 at 5f97b4fd99a9459320b782203ce2de5351a1e661; APA System Profiler quickstart, Frame Profiler compatibility and release notes through 1.1.0.1-Canary 1; Sokatoa v1.2.0 at ad9539c46785d2d4e955eac9540eb90e2db8ed29; Android Developers, Perfetto and RenderDoc guides
verification_scope_note: 2026-12-27 对照源码与文档核对采集条件、GPU 配置和显示同步、ANGLE 选择、ABI 与验证层、抓帧协议、资源重放及配置恢复。工具支持范围以所列版本和文档为准，未做真机抓帧、重放、性能测量或全量厂商设备验证。
related_chapters:
- '2.7'
- '14.2'
- '15.1'
- '15.12'
- '2.3'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch15-other-tools/15-gpu-debug-tools.md
- src/part3-tools/ch15-other-tools/18-android17-agi-frame-profiler-gapii-spy.md
---

# GPU 调试与 AGI 单帧分析

排查 GPU 问题时，我们先要弄清这一帧慢在哪一段，再决定用哪种工具把那一段看清楚。GPU 调试工具大致分四类：API 调用捕获、单帧重放、计数器分析和系统时间线，各自能回答的问题不同。AGI Frame Profiler 通过 GraphicsSpy 捕获图形调用并重建帧，适合定位资源和命令问题，代价是捕获开销和兼容性都要额外控制。

> 源码基线：AOSP `android-17.0.0_r1`，内核 `android17-6.18-2026-06_r6`，对应 Android 17 / API 37。商业设备可能包含更新或厂商修改，报告仍要记录设备实际 build、kernel 和 GPU driver（GPU 驱动）。

## API 捕获、计数器与系统 Trace 选型

### 显示时间线与数据来源

选工具之前，我们先明确数据从哪里来。GPU producer（向 Perfetto 注册数据源并写入 GPU 数据的组件）和用户态驱动、内核 GPU 驱动大多由厂商提供，所以两台设备即使都是 API 37，能采集的数据源、counter（“GPU utilization”“shader core active”“ALU busy”“external memory read”）和驱动事件也可能不同。

一次 draw API（记录或发起绘制工作的图形接口）返回，只说明 CPU 侧这次调用返回了。例如 Vulkan draw 先记录到 command buffer，queue submit 是后面的另一步；GPU 可能还在队列里工作，承载图像内容的 buffer 可能还在等 SurfaceFlinger latch（本轮合成选中该 buffer）、HWC（Hardware Composer）合成或 display present。所以要判断 GPU 瓶颈，我们就把下面这些节点放进同一帧里看：

1. 应用何时开始逻辑与录制命令；
2. CPU 何时 submit（提交） GPU 工作；
3. GPU 工作何时开始和完成；
4. producer 何时向 BufferQueue（向消费者传递 buffer）提交 buffer，acquire fence 何时 signal；
5. SurfaceFlinger 何时 latch，是否进入 RenderEngine client composition；
6. HWC 和显示端何时 present。

这几个时刻可以交错。Producer 把 buffer 交给 BufferQueue 时，随附的 acquire fence 可能还没发出写入完成的信号。SurfaceFlinger 甚至可能先选中它。以 Android 17 的 `AutoSingleLayer` 策略为例，只有单个图层的简单 buffer 更新、当前处理的首笔事务且不处于 early VSync 配置时，才有机会提前 latch。

选中 buffer 和读取它是两回事：真正读取内容的 Consumer 仍要等写入完成。走 client composition 时，RenderEngine 先生成 client target，再交给 HWC 与其他图层一起呈现。所以 latch 时间只说明本轮选了谁；GPU 何时写完、画面何时呈现，要分别看写入完成的 fence 和 present 反馈。

<!-- gracker-diagram: ch15-11-01-async-display -->
![提交、采纳与完成的异步依赖](../../assets/diagrams/ch15/ch15-11-01-async-display.png)

图中的连线表示依赖关系，不表示固定耗时。入队和满足条件的 latch 可以早于 GPU 写完，读取则要等到写入完成。

接下来我们按这些节点分层观察显示路径。标准 HWUI（Android UI 硬件加速渲染库）窗口通常从主线程和 `RenderThread` 开始；SurfaceView、游戏、Camera、视频和自建的 Vulkan render loop（持续录制并提交帧的渲染循环），则要先找到实际承载画面的 Surface 与 producer 线程——只盯着宿主 Activity 的 FrameTimeline，容易漏掉独立 Surface 上的画面。

### 工具按能回答的问题分层

同样是 GPU 问题，有的只要知道哪一帧晚，有的要看到单个 draw 的资源绑定。我们按能回答的问题把工具分成几层：

| 层级 | 适合回答的问题 | 工具 | 主要限制 |
|---|---|---|---|
| 系统时间线 | 哪一帧晚，CPU、GPU、SurfaceFlinger、HWC 谁先偏离预算 | Perfetto、Android Performance Analyzer（APA） | 设备未暴露 GPU producer 时，GPU 轨道可能为空 |
| 系统级 GPU | GPU 频率、render stage、计数器与 CPU 调度如何关联 | APA、AGI System Profiler、厂商 system profiler | counter 名称与语义依赖 GPU 和驱动 |
| 单帧捕获与重放 | render pass 成本或 draw、管线、shader、资源问题 | APA Canary 的 Frame Profiler 与 Frame Inspector、AGI Frame Profiler、RenderDoc、Arm Frame Advisor | APA 抓帧为实验性功能；图形调试与逐 pass 测量各有覆盖，不能拿来测正常帧率 |
| 多帧捕获 | 间歇性的管线状态变化、连续帧资源与 shader 差异 | Sokatoa | 面向 Vulkan，要求 Android 13+；v1.2.0 的 layer 注入支持 debuggable APK、`adb shell` 启动的命令行进程或 root 设备 |
| 微架构分析 | ALU、纹理、tile、cache、带宽、occupancy 受限在哪里 | Arm Streamline、Snapdragon Profiler、厂商工具 | 结论只能绑定对应 GPU 架构与 counter 文档 |

表里出现的几个词后文会反复用到，我们先看它们在不同层面各指什么。看 GPU 时间线时，render stage（渲染执行阶段）对应一段 GPU 工作；看 Vulkan 命令时，render pass 描述一组 attachment（用作渲染输入或输出的图像，如颜色或深度图像）及其处理方式；图形管线把着色器与固定功能状态组合成一套渲染配置，shader 就是跑在 GPU 上的程序。再往微架构走一层，ALU 是算术逻辑单元，tile 是分块渲染中的小块区域，occupancy 表示执行资源被并行工作占用的程度——具体怎么算，仍由厂商定义。

我们通常先用系统 Trace 找到异常时间窗，再做单变量实验缩小资源类型，最后用帧捕获或厂商 counter 解释原因。要是跳过系统时间线直接抓一帧，既可能抓到正常帧，也可能把 SurfaceFlinger 或 BufferQueue 的等待误判成应用的 shader 开销。


### Perfetto 的 GPU 数据源

回到 Perfetto。它的 GPU 能力由多个数据源组成，每个数据源回答不同问题。`linux.ftrace` 是 Linux 内核事件追踪数据源；其余 GPU 数据源通常由系统或厂商 producer 提供。


| 数据源 | 用途 | 不能直接推出的结论 |
|---|---|---|
| <code>linux.<wbr>ftrace</code> 的 <code>power/<wbr>gpu_<wbr>frequency</code> | GPU 频率变化 | GPU 利用率、shader 耗时 |
| <code>linux.<wbr>ftrace</code> 的 <code>gpu_<wbr>mem/<wbr>gpu_<wbr>mem_<wbr>total</code> | GPU 内存总量事件 | 带宽、完整对象归属或泄漏 |
| <code>gpu.<wbr>counters</code> | 周期采样设备 producer 暴露的硬件计数器 | 跨厂商统一阈值 |
| <code>gpu.<wbr>renderstages</code> | 图形与计算任务在 GPU 上的活动时间线 | 每个 draw 的完整管线状态 |
| <code>vulkan.<wbr>memory_<wbr>tracker</code> | Vulkan 内存分配（allocation）与绑定（bind）事件 | GLES 和驱动私有内存的完整视图 |
| <code>gpu.<wbr>log</code> | GPU producer 提供的调试消息 | 所有厂商的卡死（hang）、访问或执行故障（fault）与 GPU 重置（reset） |

录制前先在目标设备上查数据源：执行 `adb shell perfetto --query`，在 `DATA SOURCES` 里找 GPU producer 注册的名字。Perfetto 按全名匹配，如果设备上只有 `gpu.renderstages.mali`，下面这段 TraceConfig 的 `name` 就要从 `gpu.renderstages` 改成 `gpu.renderstages.mali`；`gpu.counters` 也要单独核对。

```textproto
buffers {
  size_kb: 32768
  fill_policy: RING_BUFFER
}

data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "power/gpu_frequency"
      ftrace_events: "gpu_mem/gpu_mem_total"
    }
  }
}

data_sources {
  config {
    name: "gpu.renderstages"
    gpu_renderstages_config {
      low_overhead: true
    }
  }
}
```

配置写对了，轨道仍可能为空，这时要往设备侧查：频率和内存事件看内核有没有对应的 tracepoint（事件记录点），渲染阶段还要看 producer、权限、驱动和应用所用的图形 API。

这里用 `low_overhead: true` 请求把渲染阶段合成一个 workload stage，先看整段 GPU 工作。要细看颜色与深度/模板的加载、存储阶段，就缩短录制窗口，把它改为 `low_overhead: false`，并在同一个 `gpu_renderstages_config` 里加上 `full_loadstore: true`。Android 17 的定义里两项默认都关闭；低开销模式开启时，`full_loadstore` 不生效。能否采到这些细节还得看 producer。


#### `gpu.counters` 的正确配置

`--query` 能列出数据源名，但不会把 GPU 计数器清单展开。要查具体 ID，可以用 `adb exec-out perfetto --query-raw` 取得二进制的 `TracingServiceState`。按同版本的 proto 解码后，在 `data_sources` 中找到目标 `ds_descriptor`，查看 `gpu_counter_descriptor.specs` 里的 `name` 和 `counter_id`。单位看 `numerator_units` 和 `denominator_units`，旧的 `unit` 字段已废弃。若没有对应的规格，别拿其他机型的 ID 来填。

`android-17.0.0_r1` 的 `GpuCounterConfig` 按 ID 选计数器，没有 `counter_names` 字段。下面是追加到前一段 TraceConfig 的示例。把 `1`、`3` 换成设备公布的 ID，每个 ID 写一行 `counter_ids`。`counter_period_ns` 是期望采样间隔，示例值只是演示；描述符若给出了周期上下限和同一组可同时采集的计数器数量（`block_capacity`），就按这些限制选取。

```textproto
data_sources {
  config {
    name: "gpu.counters"
    gpu_counter_config {
      counter_period_ns: 1000000
      counter_ids: 1
      counter_ids: 3
    }
  }
}
```

`instrumented_sampling` 请求在 GPU 命令缓冲区中插入采样，先查 `supports_instrumented_sampling`；`fix_gpu_clock` 请求固定 GPU 频率。为了保留原来的运行条件，采基线时我们都不开。

读回 Trace 时，`GpuCounterEvent` 还有两种描述计数器的方式。按该版本 proto 对 CDD/CTS（Android 兼容性定义与兼容性测试套件）的说明，Android OEM 使用 `GpuCounterDescriptor`，同一份 Trace 里的 ID 要全局协调。多 producer、多 GPU 场景也有按数据序列引用 `InternedGpuCounterDescriptor` 的格式。这里的“全局”只到一份 Trace 为止；两台手机上相同 ID 的含义和单位，要分别对照各自的描述符。

#### 频率、利用率和带宽怎么读

先看频率。GPU frequency 反映 DVFS（Dynamic Voltage and Frequency Scaling，动态电压频率调节）当前的频点。高频可能来自持续负载、响应性策略或固定性能模式；低频可能来自轻载、温控、功耗限制或 governor（频率调节策略）的选择。所以频率只回答“现在跑在哪个频点”；GPU 是否占满，要结合下面的 counter 才看得出。

再看利用率。“GPU utilization”“shader core active”“ALU busy”“external memory read”这类 counter，分母、采样窗口和包含的等待状态都由厂商定义。我们分析时按这个顺序来：

1. 找到目标帧对应的 GPU stage；
2. 读取同一时间窗内的 counter；
3. 以同一设备、同一画质和相近热状态的基线比较；
4. 每轮只改变分辨率、pass、shader、纹理或 draw 组织中的一个变量；
5. 用该 GPU 的 counter 文档解释变化。

ALU 忙到什么程度、单帧多少次 draw 才算多？没有跨机型通用的阈值。draw 数量增加既可能拖慢 CPU 侧的驱动提交，也可能推高 GPU 工作量；我们结合调用栈、GPU stage 和硬件 counter 来区分这两种情况。


### 从 Trace 判断瓶颈方向

用下表之前，我们先把几个 fence 相关的词理清。一帧必须完成的时间点叫 deadline，安排帧生成与提交节奏叫 frame pacing；队列方向上，backpressure（背压）指下游队列已满、反过来阻塞上游。剩下的三个 fence 各管一个时刻：completion fence 在 GPU 工作完成后发出信号，release fence 通知 producer 何时可以重新使用 buffer，present fence 提供 Android 显示栈的 present 时间反馈；它不直接测量面板逐行扫描、像素光学响应或用户感知。

| 观察到的证据 | 候选方向 | 下一步 |
|---|---|---|
| CPU 录制或 submit 已晚，GPU stage 随后正常完成 | CPU、锁、调度、资源加载、driver CPU 开销 | 看 CPU 调度事件（sched）、调用栈、锁、Binder IPC 与命令录制 |
| CPU 按时提交，应用 GPU completion fence 却晚于 deadline | 前序工作排队、同步依赖，或本帧 GPU 执行时间过长 | 先分开看提交到开始、开始到完成两段。前一段长就查同队列的前序工作和依赖；后一段变长再试降分辨率或关掉一个 pass |
| producer 长时间卡在 acquire、dequeue 或 swap，GPU stage 不长 | BufferQueue backpressure、release fence、frame pacing | 看队列深度、release fence、present 间隔 |
| 应用 buffer 按时，SurfaceFlinger 的 client composition 或 present 晚 | RenderEngine、HWC、显示端 | 看合成类型（composition type）、RenderEngine、HWC 与 present fence |
| GPU track 空白 | 数据源或设备支持缺失，也可能没有覆盖该 API | 查 descriptor、trace config、驱动与权限 |
| GPU frequency 高，frame 正常 | 当前 DVFS 状态 | 不单独作为性能缺陷 |

看 FrameTimeline 的 `GPU Composition`，先分清选中的是哪种帧。Android 17 上，SurfaceFrame 的标记反映对应图层是否需要客户端合成；正常呈现的 DisplayFrame 则看 SurfaceFlinger 有没有记录整帧的 GPU 合成 fence。即使整屏用了 GPU 合成，做合成的也未必是选中的那个游戏图层。反过来，游戏可以先用 GPU 渲染，再由 HWC 直接显示，这时合成标记为否，游戏自身仍然可能是 GPU 瓶颈。

标准 FrameTimeline 从 Android 12 才有，Perfetto 文档还将 SurfaceView 列为不支持的场景。排查 Android 11，或追踪游戏、Camera、视频的独立 Surface 时，先找到实际出画的图层，别把宿主窗口的帧当成它的帧。在支持 `android.surfaceflinger.frame` 的设备上，按图层名、buffer ID 和可用的帧号对齐入队、latch 与 fence 事件，再看 HWC 和 present 反馈。缺了中间的事件时，两条时间相近的记录是否属于同一帧，只能先存疑。

### Android Performance Analyzer（APA）

APA 面向游戏和使用 Vulkan 的图形应用，其他应用官方建议先用 Android Studio Profiler。按 [System Profiler 快速入门](https://developer.android.com/android-performance-analyzer/quickstart)，录制系统 Trace 需要运行 Android 12 或更高版本的受支持设备。第一次连接要做设备验证。Android 11 上可以直接用 Perfetto，或在通过验证的真机上用 AGI。

APA 的系统追踪基于 Perfetto，支持自定义 TraceConfig。官方建议用开启性能优化的构建录制。要在系统 Trace 中看到 Vulkan 专有数据，建议设 `debuggable=true`；要测 Java/Kotlin 代码在 ART 正常优化下的耗时，建议设为 `false`。两种数据都需要时，我们分两次录，别用调试包的耗时替代发布包的基线。

APA 和 Perfetto 的差别主要在入口和分析体验：

- APA 提供独立桌面应用、项目管理、截图、轨道整理、标注和 GPU counter 浏览。当前首页还展示了 Vulkan render pass debug marker 和多 trace A/B 对比；
- Perfetto CLI（命令行工具）与 Trace Processor 适合固定配置、批量采集、SQL 回归和自动化；
- 两者都受目标设备 GPU producer 与驱动数据限制。

AGI 快速入门现在推荐用 APA 分析游戏。选工具时还要看[发布通道](https://developer.android.com/android-performance-analyzer/release-notes)：`0.10.0-Canary 1` 开始试验 Frame Profiler，`1.1.0.1-Canary 1` 又加入了 Frame Inspector。后者能沿 Vulkan 命令树选中 draw，检查渲染通道、管线状态和只读 GLSL；该版 Windows 暂不支持打开着色器。安装 `1.0.0-Stable` 时，别按 Canary 的界面找这些入口。

APA 的 [Frame Profiler](https://developer.android.com/android-performance-analyzer/frame-profiler) 把 API 调用、参数和相关 GPU 内存内容记入 GFXR 文件。测量前先运行计算着色器，把 GPU 推向最高频率，再循环重放同一帧，最多 100 次，剔除受其他应用 GPU 活动干扰的样本后取平均。这样能比较各个 render pass 的开销；应用原来的 CPU 工作，重放复现得并不可靠，CPU 侧耗时以原始运行为准。要继续查资源与状态，可以[导出 `.rdc`](https://developer.android.com/android-performance-analyzer/frame-profiler/export) 交给 RenderDoc。后面介绍的 AGI `v3.3.3` 用 GraphicsSpy 捕获 `.gfxtrace`，重放走 GAPIS/GAPIR；两套文件分属两种格式，各走各的工具链。

<!-- gracker-diagram: ch15-11-07-apa-replay-measurement -->
![APA canary 的重放测量条件](../../assets/diagrams/ch15/ch15-11-07-apa-replay-measurement.png)

图中每个 pass 的耗时来自预热后的多次重放，和原应用那一帧的实际耗时是两回事。

能录系统 Trace 的设备，抓帧还要再过一道兼容门槛。按 [Frame Profiler 兼容说明](https://developer.android.com/android-performance-analyzer/frame-profiler/compatibility)，支持范围主要是运行 Android 12 及以上版本、从 Pixel 6 开始的大多数 Pixel。其他设备即使通过验证也可能不兼容，自研引擎也要单独测试。抓帧走 Vulkan，应用设 `debuggable=true`；GLES 要先经 ANGLE 转成 Vulkan。

### Android GPU Inspector（AGI）

AGI 支持运行 Android 11 及以上版本的部分真机。首次连接、更新 Android 或 GPU 驱动后都要做设备验证。验证期间不要操作设备；如果失败，先检查 USB、ADB 授权和设备支持情况，再重新选择设备重试。官方列出的 System Profiler GPU 包括 Qualcomm Adreno、Arm Mali 和 Imagination PowerVR。少了某个 counter，先查这个型号和驱动实际暴露了什么；counter 缺失和整机验证失败是两回事。

AGI 有两种主要模式：

| 模式 | 数据 | 使用位置 |
|---|---|---|
| System Profiler | CPU/GPU/内存/电池、GPU counter、系统时间线 | 找到长时间运行中的异常窗口 |
| Frame Profiler | Vulkan 调用、帧缓冲、网格绘制、内存、管线与渲染状态、着色器、纹理 | 检查单帧命令与资源 |

AGI quickstart 要求目标应用设置 `android:debuggable="true"`。原生 Vulkan 应用还要启用 validation layer（检查 Vulkan API 用法的验证层），先修复它报告的问题，确认没有警告或错误后再采集。使用 beta GPU 驱动时，还要按 quickstart 的要求配置应用清单。

AGI 会自行配置捕获层 GraphicsSpy。如果让 AGI 一并加载验证层，它会把两个层名写入同一个设置项。手工配置时，我们要按 AGI 文档核对包名，选择与目标进程 ABI（Application Binary Interface，应用二进制接口）匹配的 layer APK，用完后按文档清理设置。

#### OpenGL ES（GLES） on ANGLE

AGI Frame Profiler 的类型选择是 `Vulkan` 或 `OpenGL on ANGLE`。选后者时，ANGLE 把 GLES 命令翻译成 Vulkan，我们看到的命令、管线和着色器都来自转换后的路径。若问题只在设备原生 GLES 驱动上出现，抓帧时换了后端，问题就可能跟着消失。要同时保留原生路径的 Perfetto 记录、日志和厂商数据。

<!-- gracker-diagram: ch15-11-08-native-gles-angle -->
![原生 GLES 与 ANGLE 捕获的区别](../../assets/diagrams/ch15/ch15-11-08-native-gles-angle.png)

图：GLES 经 ANGLE 变成 Vulkan 后，捕获描述的是转换后的 workload。 原生 GLES driver 的时序、调用序列与缺陷，ANGLE 捕获不会自动等价复现。

Android 15+ 提供按包测试 ANGLE 的入口。Android 17 又允许 game 在 AndroidManifest.xml（应用配置清单）中表达“优先使用 ANGLE”的请求：

```xml
<application android:appCategory="game">
    <meta-data
        android:name="com.android.graphics.driver.prefer_angle"
        android:value="true" />
</application>
```

这是偏好，不保证生效。Android 17 的 `GraphicsEnvironment.queryAngleChoice()` 会先查全局设置、按包选择和设备名单。即便走到清单的偏好判断，低内存设备、`ro.soc.et` 为真的设备或 `ro.vendor.api_level` 小于 `202604` 的设备也会跳过这项请求。实际加载了哪个驱动，得看驱动日志和实际加载的库，系统版本和清单的一行配置只能作参考。

对照原生 GLES 与 ANGLE 时，先保存 `angle_gl_driver_selection_pkgs` 和 `angle_gl_driver_selection_values` 的原值。两个列表按位置配对，长度不一致时系统会忽略这组选择。按[官方测试方法](https://developer.android.com/games/develop/vulkan/overview)给目标包指定 `angle`，重启进程后对照驱动日志、实际加载的库和 GL 渲染器信息。这些全局设置重启后仍然有效，测完要成对恢复，原本没设置的才删除。

### RenderDoc：图形状态与资源调试

画面画错了，可以在 RenderDoc 里逐个查看 API 事件。选中一个 draw，检查这次绘制用的颜色、深度等图像、管线状态、纹理、缓冲区和着色器，再看帧缓冲从哪一步开始不对。通用捕获文件未必包含目标 GPU 的全部微架构计数器，重放的耗时也要和正常运行时的帧耗时分开看。

按 [RenderDoc 的 Android 指南](https://renderdoc.org/docs/how/how_android_capture.html)，Android 端支持 Vulkan 和 OpenGL ES，系统最低要求是 Android 6.0。先用 `adb devices` 确认设备可见，并确认目标包已安装且可调试。若连接失败，还要检查 Android Studio 是否已经附加到同一个包。排查只在原生 GLES 驱动上出现的问题时，可以先试这条路径，再确认捕获进程实际加载的驱动。

具体扩展要看驱动和工具版本。Arm Performance Studio 提供的 RenderDoc for Arm GPUs 是独立分支，补充了部分 Arm/Android 特性以及 Vulkan 光线追踪和光线查询调试。Arm 版文档明确限制加速结构只能在设备端构建，不支持主机端构建；这些扩展在上游各个版本里是否都有，要逐版核对。

如果画面没错，只是慢，我们可以先用 AGI 或厂商工具找到耗时的 render pass，再用 RenderDoc 检查这个 pass 的 attachment、管线、描述符、纹理和着色器。

### Sokatoa：Vulkan 多帧视角

多帧的视角由 Sokatoa 补上。它由 Samsung Austin Research Center 发起，与 Google、LunarG 协作开发，能从系统和帧两个角度分析 Android Vulkan 应用，比较连续多帧的 API 调用、管线和着色器，并在设备上重放。要注意，`System` 捕获模式只采 Perfetto 数据；要 GFXR 文件，得走另一条帧捕获路径。

项目 `v1.2.0` 的 [README](https://github.com/sarc-acl/sokatoa/blob/ad9539c46785d2d4e955eac9540eb90e2db8ed29/README.md) 列出的使用条件是：

- Android 13 或更高；
- 注入 GFXR（GFXReconstruct 捕获与回放层）和 Sokatoa Vulkan layer 时，目标须为 debuggable APK、从 `adb shell` 启动的进程，或运行在已取得 root 权限的设备上；
- performance view 支持 Xclipse、Mali、Adreno 和 PowerVR；
- 可免费下载；README 的下载版本为 `v1.2.0`，开源时间仍写作“near future”，未给出具体日期。

`v1.2.0` 的[发布说明](https://github.com/sarc-acl/sokatoa/blob/ad9539c46785d2d4e955eac9540eb90e2db8ed29/docs/user/release-notes.md)新增 `Process (started from adb shell)` 模式，用于启动并捕获 Android 上的命令行 Vulkan 可执行程序，可设置命令、环境变量、工作目录和进程名。这是独立的命令行进程捕获入口；release APK 能否注入，仍按上面列出的注入条件判断。

多帧捕获适合调查间歇性的管线创建、状态变化、资源生命周期和异常帧前后的差异。重放仍受 API 特性、扩展、格式、驱动和 GPU 能力约束。发布说明特别提醒，即使是同一台设备，换了驱动版本也不保证能重放 GFXR。优先用捕获时的设备和驱动组合。

大型 capture 可能拖慢加载与界面，部分应用也可能与 GFXR 内存跟踪模式不兼容，遇到这类问题时我们可以缩短捕获窗口，并按 GFXR 文档检查内存跟踪模式。

### 厂商工具的适用范围

到了具体 GPU，counter 名称和专用工具就由厂商定了。下表按 GPU 家族列出常用组合：

| GPU | 工具 | 适合的数据 | 使用时的限制 |
|---|---|---|---|
| Arm Mali / Immortalis | Arm Performance Studio：Streamline、Frame Advisor、Mali Offline Compiler、RenderDoc for Arm GPUs | CPU/GPU 联合 timeline、Mali counter、单帧几何与 API、shader 静态分析 | 支持范围按 GPU 世代、driver 和工具版本确认 |
| Qualcomm Adreno | Snapdragon Profiler，配合 APA/AGI | 硬件计数器、CPU/GPU 活动、用 Snapshot 检查帧和着色器 | 设备与功能覆盖按 Qualcomm 文档确认 |
| Samsung Xclipse | Sokatoa，配合 APA/Perfetto 与 Samsung 扩展 | 多帧 Vulkan、Xclipse performance view、系统时间线 | 扩展与设备支持仍在演进，报告要记录版本 |
| Imagination PowerVR | AGI、Sokatoa 与 Imagination 工具 | PowerVR counter、系统与帧分析 | counter 名称和可用性依设备 producer |

Arm Streamline 能在未 root 的受支持 Android 设备上采集 CPU、GPU、内存、调度和硬件 counter，Frame Advisor 面向问题帧的 API 与几何分析。RenderDoc for Arm GPUs 偏重图形调试；Mali Offline Compiler 无需运行 App，只估算 shader 在不同 Arm GPU 上的指令、寄存器和周期成本。这四个工具用途各不相同，报告里我们要写出具体用的哪一个，别把它们混在“Arm profiler”一个名字下。

厂商 counter 要保留原名称、单位、采样方式、GPU 型号、driver 和文档版本。Adreno 的 busy、Mali 的 shader core active 与 Xclipse 的相似名称一旦放进同一张跨机型排行榜，数值就很容易失去可比性。

### `profileable`、`debuggable` 与 root

采集权限是另一条线。`<profileable>` 从 API 29 引入，写在 `<application>` 下。API 30 加入的 `android:enabled` 默认为 `true`；设为 `false` 后，即便写了 `android:shell="true"`，分析入口也是关闭的。保持启用并允许 shell 分析，适合在 release 构建上采集调用栈，通常比调试包更接近实际时序。这项授权的范围止于分析：shell 对应用内存的访问、`debuggable` 和 root 权限都在它之外。

至于 `gpu.counters`、`gpu.renderstages` 和厂商内核事件，光有 `profileable` 还不够：这些 GPU 数据源由系统 producer、驱动、设备配置和调用权限决定。一个 profileable 包得到空 GPU 轨道时，我们就去查 data-source descriptor 与厂商支持。

帧捕获通常需要把 Vulkan layer 加载进目标进程，或替换 graphics backend：

- AGI quickstart 要求 debuggable 应用；
- RenderDoc 的 Android 应用捕获要求目标包已安装且可调试；
- Sokatoa `v1.2.0` 要求 debuggable APK、从 `adb shell` 启动的命令行进程，或 rooted device（已取得 root 超级用户权限的设备）；
- 厂商工具各有设备、包类型和权限条件。

debuggable 会改变运行时优化与安全检查，捕获 layer 还会记录命令、资源和内存。我们的做法是用 profileable/release 包采集低扰动基线，再用 debuggable 包做短窗口详细诊断；两类结果的绝对帧时间要分开解读。


### 瓶颈定位的对照实验

对照实验的做法都一样：我们每轮只改一个变量，再看 GPU stage 和 counter 朝哪个方向动。下面按怀疑的方向，分别列出要改的变量和要看的 counter。

#### 怀疑 fragment、overdraw 或带宽

光栅化之后进入片元着色阶段的候选像素叫 fragment，同一屏幕位置被重复绘制就是 overdraw。怀疑这两个方向时，我们在同一设备上降低渲染分辨率，或停用一个全屏 pass：如果 GPU stage 与外部内存相关 counter 同步下降，接着再检查 overdraw、blend（颜色混合）、render-target format（渲染目标格式）、attachment load/store、texture sampling（纹理采样）和 SurfaceFlinger client composition。

Android View 的开发者选项 overdraw overlay 适合查找 UI 重复覆盖；游戏和 native renderer 则用帧 capture 与厂商 counter。Tile-based GPU 会把画面分块，并在片上 tile memory 中处理部分中间结果，所以“画了 N 次”换算不出 N 倍外部内存带宽。

#### 怀疑 shader ALU 或纹理

我们先固定画面、分辨率和其他管线状态，只替换一个着色器变体或关闭一个纹理采样分支，对照着色器耗时、指令、occupancy、纹理缓存和外部内存相关计数器的变化。某个计数器很高只是线索，改哪段代码有效，要由这组对照结果来判断。

#### 怀疑 draw call 或 driver CPU 开销

先看渲染线程或 RHI（Render Hardware Interface，引擎对图形 API 的抽象层）线程的调用栈。`vkQueueSubmit()` 之前，时间花在录制命令、频繁创建或切换管线和描述符，还是通过 `ioctl` 向内核驱动发请求？

合批之后如果 CPU 提交提前、GPU stage 基本没变，先回到调用栈和调度轨道，看看是命令录制、驱动调用还是等待时间缩短了。若 GPU stage 也缩短了，还要对照频率、同队列的其他工作和计数器，才能判断合批到底省了哪一段。

#### 怀疑 queue-stuffing

持续尽快 present 可能塞满 BufferQueue，这就是 queue stuffing。随后 render thread 会在 acquire、dequeue、swap 或 present 路径等待，CPU 与 GPU 时间线都可能出现空白，但输入仍排在较早的 in-flight frame（已提交、尚未完成显示的帧）里。这时我们要检查队列深度、release fence、present 间隔、输入采样点和 frame pacing；等待函数只说明在等，shader 是否变慢要另找依据。

#### 怀疑热限制

把温控状态、热余量（thermal headroom）、CPU/GPU 频率、帧时间、画质和持续运行时间放在一起看。注意 [PowerManager.getThermalHeadroom](https://developer.android.com/reference/android/os/PowerManager#getThermalHeadroom%28int%29) 从 API 30 提供，数值表示已用或预计用掉的热预算，越接近 `1.0` 就越接近严重限频阈值。超过 `1.0` 之后，单凭这个数值换算不出更具体的温控等级。设备不支持或调用过密时可能返回 `NaN`，这个值要和零分开看。

Android 11 起的[固定性能模式](https://developer.android.com/games/optimize/adpf/fixed-performance-mode)可以减少调频带来的波动，作用仅限于此：最高性能和过热保护仍由设备自己的策略决定。验证优化时，我们从相近的初始温度开始重复多轮，比较温度和频率都稳定后的阶段，再回到正常调频模式复测。


### 捕获扰动与报告要求

无论用哪种工具，采集本身都有代价。system trace、counter sampling、frame capture 和 replay 都会扰动被测程序，程度取决于采样频率、数据量、driver 与工具。我们在报告里至少记录：

- 工具与版本、TraceConfig、设备 build、GPU 和 driver；
- 应用包类型、Graphics API、ANGLE/native driver 选择；
- 分辨率、刷新率、目标帧率、画质与场景；
- 温度、供电、持续运行时间和固定性能模式；
- 捕获是否注入 layer、替换 backend 或启用 validation；
- 原始 Trace/capture，以及每次 A/B 对照只改变的变量。

帧 capture 用来检查命令、状态与资源，产品帧率基准要从别的运行里来：性能数字取自未注入 capture layer 的低扰动运行，帧 capture 负责解释慢帧的结构。


### 执行清单

把上面的内容收成一份可以照着做的清单：

1. 记录设备、GPU/driver、build、分辨率、刷新率、画质、温度与包类型。
2. 确认主体 Surface 和 producer 线程，不把宿主窗口当作独立 Surface 的主体。
3. 录制前查询设备的数据源描述符，确认注册名、计数器 ID、单位和采样限制。
4. 用 Perfetto 或受支持设备上的 APA，对齐目标帧的 CPU 提交、GPU 开始与完成、入队、latch、合成和呈现。
5. 用分辨率、pass、shader、HWC/client composition 或 frame pacing 做单变量实验。
6. 依据问题选择 AGI、RenderDoc、Sokatoa 或厂商 profiler。
7. 分开保存低扰动性能基线与注入 layer 后的调试 capture。
8. 优化后在相近热状态重复多轮，保留原始数据和工具版本。
9. 报告按“依据、推断、对照结果”书写，设备特有结论不要写成 Android 通用规则。

### 相关章节

- [2.7 GPU 渲染与图形 API 选型](../../part1-fundamentals/ch02-rendering/07-gpu-rendering-graphics-api.md)：GPU 渲染管线、tile、带宽、shader，以及 GLES / Vulkan / ANGLE 的版本范围
- [14.2 Perfetto UI、状态轨道与版本边界](../ch14-perfetto/02-perfetto-ui-state-tracks.md)：Trace UI 与时间线操作
- [15.1 Android Studio Profiler](01-as-profiler.md)：profileable/debuggable 与低扰动 profiling
- [13.1 Android View 渲染管线与分析方法](../../part2-performance/ch13-rendering-pipelines/01-android-view-pipeline-analysis.md)：Surface、BufferQueue、SurfaceFlinger、HWC 与 display present
- [13.4 OpenGL ES、EGL 与 ANGLE](../../part2-performance/ch13-rendering-pipelines/04-opengl-egl-angle.md)：EGL/GLES 提交与 native/ANGLE backend
- [13.5 Vulkan 原生管线与 HWUI 多队列](../../part2-performance/ch13-rendering-pipelines/05-vulkan-hwui-multi-queue.md)：swapchain、submit、present 与 frame pacing


## AGI 捕获、重放与单帧分析

选定工具类型后，我们沿 AGI 的捕获链继续往下查：注入、调用序列、资源快照、重放设备。捕获成功之后能拿到什么、哪些性能数字还能用，这一节按链路顺序讲清楚。

### Android 平台与 AGI 工具的版本基线

AGI 是独立维护的开发工具，不随 `android-17.0.0_r1` 平台源码发布：该 `tag` 的 AOSP `manifest` 里找不到 `external/android-gui`、`gapii` 或 `gapis` 这些 `project`（仓库项目）条目，它维护在独立的 [`google/agi`](https://github.com/google/agi) 仓库和发布渠道中。所以“Android 17 上使用 AGI”包含两条要分别核验的版本基线：

- 设备侧 Vulkan layer 发现、加载和安全条件，以 AOSP `android-17.0.0_r1` 为准；
- gapii、gapis、gapir、gapidapk 与 `.gfxtrace` 的工具实现，以明确的 AGI release（发布版本）或 commit（提交快照）为准。

这里用的是 2025 年 1 月 20 日发布的 AGI `v3.3.3`，release tag 指向 `5f97b4fd99a9459320b782203ce2de5351a1e661`。下面的实现细节对应这个提交，设备和应用的使用条件看 Android Developers 的快速入门。复现实验时，AGI 安装包版本和 Android 系统版本都要记下来。

当前 AGI 官方 quickstart 要求受支持设备运行 Android 11 或更高版本，配套的 supported devices 页面明确排除 Android Emulator。历史上 AGI release 对 Android 10 的兼容记录只是记录，当前工具验证才是依据；Android 17 设备同样要过 AGI 的 device validation（设备兼容性校验），支持状态由 OS、GPU 和 driver 共同决定。


### System Profile 与 Frame Profile 的分工

AGI 提供 System Profile 与 Frame Profile，两者的数据来源和分析尺度不同，我们用下表把两者分开。

| 模式 | 设备侧主要机制 | 输出关注点 | 适合回答的问题 |
| --- | --- | --- | --- |
| System Profile | Perfetto，以及系统和厂商 producer（向 trace 写入事件的数据源） | CPU 调度、GPU queue（命令队列）、频率、counter（硬件计数器）、内存和功耗等时间线 | 某段卡顿期间 CPU、GPU 与系统服务怎样互相影响 |
| Frame Profile | GraphicsSpy Vulkan layer、gapii、gapis、gapir | 一帧附近的 API 调用、资源、渲染管线状态、framebuffer（帧缓冲）与 render pass（渲染通道）性能 | 某个 draw、shader、纹理或 render pass 为什么昂贵或结果异常 |

表里 Frame Profile 一行中的 gapii 承担 API 拦截链路。它要进入目标进程、记录 API 参数和 memory observation（API 调用可能读写的内存快照），还可能序列化捕获开始时的完整 Vulkan 状态，开销远高于常规 Perfetto trace，所以长时趋势、调度关系和整机 GPU counter 优先用 System Profile；要看命令级状态与资源时，再上 Frame Profile。

我们先把四个容易混淆的缩写列清楚：

- GAPIC：Graphics API Client，即 AGI 的图形界面；
- GAPIS：Graphics API Server，负责主机端解析与重放编排；
- GAPII：Graphics API Interceptor，源码目录和库名写作 `gapii`，负责进程内拦截；
- GAPIR：Graphics API Replayer，负责设备端重放。

下面的关系图把 Frame Profile 的主机端和设备端组件放在同一条链路中：

```mermaid
flowchart LR
  subgraph Host["开发机"]
    GAPIC["AGI UI / GAPIC"]
    GAPIS["GAPIS"]
    Trace[".gfxtrace"]
  end

  subgraph Device["Android 17 设备"]
    Loader["Android Vulkan loader"]
    App["目标 App 进程"]
    Gapii["GraphicsSpy + libgapii.so"]
    Gapir["gapir / ReplayerActivity"]
    Driver["Vulkan driver / GPU"]
  end

  GAPIC --> GAPIS
  GAPIS -->|"adb：安装 layer APK、写 settings、启动 App"| App
  App -->|"进程内初始化"| Loader
  Loader -->|"发现与加载 layer"| Gapii
  Gapii --- App
  Gapii -->|"localabstract socket + adb forward"| GAPIS
  GAPIS --> Trace
  Trace --> GAPIS
  GAPIS -->|"变换命令并生成 replay opcode"| Gapir
  Gapir --> Driver
  Driver --> Gapir
  Gapir -->|"framebuffer、计数与查询结果"| GAPIS
```

图中 GraphicsSpy 与 `libgapii.so` 都加载在目标 App 进程内。GAPIC 和 GAPIS 运行在开发机上。GAPIS 解析捕获文件，生成 replay payload（重放数据包），其中包含待执行的操作码序列、常量和资源引用。Android 设备上的 GAPIR 执行这些指令，调用设备驱动完成重放。


### GraphicsSpy 怎样进入目标进程

这一节我们看 layer 是怎样被选中和加载的：AGI 先在系统侧写 global settings，目标进程里的 Vulkan loader 再按这些设置发现并加载 layer。

#### Android 的 global settings（Settings Provider 保存的全局配置项）注入路径

桌面 Vulkan loader（负责发现、加载并连接 layer 与驱动）常通过环境变量 `VK_LAYER_PATH` 搜索 layer。Android 在查找 layer APK 里的原生库时，会用目标进程的 CPU 指令集匹配 APK 提供的 ABI。AGI 的 `gapii/client/adb.go` 先确保设备上装有对应 ABI 的 gapid APK，再由 `core/os/android/layers.go` 写入四个 global settings。下面以 arm64 进程、只选择捕获层为例，展示 AGI 写入的内容，不需要在 AGI 启动后再手动覆盖：

```shell
adb shell settings put global enable_gpu_debug_layers 1
adb shell settings put global gpu_debug_app com.example.game
adb shell settings put global gpu_debug_layer_app com.google.android.gapid.arm64v8a
adb shell settings put global gpu_debug_layers GraphicsSpy
```

这四个键分别负责开启调试层、限定目标包、指定提供层的 APK 和选择层名。如果同时让 AGI 加载验证层，`gpu_debug_layers` 里会有两个用冒号隔开的层名。单独重写这个键会覆盖原来的列表。抓帧前先记下原值，AGI 正常退出时会删除这四项，旧值要靠我们事前的记录来恢复。

AOSP 的 `frameworks/native/vulkan/libvulkan/layers_extensions.cpp` 列出了可以使用调试 layer 的条件：

- 目标 App 可调试；
- 或系统为可 root 的 userdebug（可调试系统构建变体）构建；
- 或 targetSdk 不低于 30 的 App 在 manifest 中声明 `com.android.graphics.injectLayers.enable=true`。

AGI 官方支持流程仍要求目标 App 设置 `android:debuggable="true"`；平台侧留出的其他入口只放宽了系统条件，AGI 受支持的抓帧仍以 debuggable 应用为对象。

#### GraphicsSpy 的 wrapper（薄封装层）与 libgapii 拦截实现

AGI 源码中的 `GraphicsSpyLayer.json` 描述 layer 名 `GraphicsSpy` 及其函数映射，供按 JSON manifest（JSON 格式的 layer 描述文件）识别 layer 的 loader 环境使用。

Android 的 gapid APK 同时打包 `libVkLayer_GraphicsSpy.so` 与 `libgapii.so`：AOSP loader 从 layer APK 的 native library path（原生库搜索路径）发现前者，按 layer 名解析 `GraphicsSpyGetInstanceProcAddr` / `GraphicsSpyGetDeviceProcAddr`；这个 wrapper 再以 `dlopen()` 动态加载同目录的 `libgapii.so`，把 Vulkan 函数地址查询转交给 `gapid_vkGetInstanceProcAddr` 与 `gapid_vkGetDeviceProcAddr`。

<!-- gracker-diagram: ch15-11-14-layer-injection -->
![从全局选择到进程内拦截](../../assets/diagrams/ch15/ch15-11-14-layer-injection.png)

图：global settings 选包与 layer，进程内 loader 发现 wrapper，再装载真正的拦截库。 Android ABI 与注入条件先核对；JSON 中 gapid 导出映射与 Android wrapper 名称分开读。

这条路径解释了两个常见现象：

- layer APK 的 ABI 必须与目标进程 ABI 匹配；
- App 能启动但没有捕获数据时，要分别检查 layer 是否被 loader 发现、`libgapii.so` 是否加载、gapii 是否建立 socket。

#### `debug.agi.procname` 的进程过滤

layer 设置以 package 为单位，而某些游戏会在包内启动独立的渲染进程，所以 AGI 用私有系统属性 `debug.agi.procname` 指定要捕获的进程名。`Spy::Spy()` 读出当前进程名与该属性比较：属性为空时接受任意进程；名称不匹配时创建 `NullWriter`（丢弃输出的空 writer）直接丢弃输出，不与主机建立抓帧连接。

package、进程名和 PID（进程 ID）在这条链路里各管一段：package 由 `gpu_debug_app` 选择，进程由 `debug.agi.procname` 进一步过滤，PID 只用于 AGI 在启动后确认进程已经出现。


### gapid APK 的组件与职责

AGI 为不同 ABI 准备独立 package，例如：

- `com.google.android.gapid.arm64v8a`
- `com.google.android.gapid.armeabiv7a`

公开源码中的 gapid APK 包含以下角色：

| 组件 | 职责 |
| --- | --- |
| <code>lib<wbr>Vk<wbr>Layer_<wbr>Graphics<wbr>Spy.<wbr>so</code> / <code>libgapii.<wbr>so</code> | 作为 Vulkan layer 注入目标 App 并捕获调用 |
| <code>Replayer<wbr>Activity</code> + <code>libgapir.<wbr>so</code> | 在设备上承载 GPU replay |
| <code>Device<wbr>Info<wbr>Service</code> | 通过 local abstract socket（Linux 抽象命名空间中的本地 socket，不对应磁盘文件）向主机返回设备信息 |
| <code>Package<wbr>Info<wbr>Service</code> | 枚举可捕获 package、activity、ABI 等信息 |
| <code>Vk<wbr>Sample<wbr>Activity</code> | AGI 自带的 Vulkan 验证样例 |

`DeviceInfoService` 与 `PackageInfoService` 都继承自 `GapidService`，后者调用 `startForeground()` 显示通知。这是 AGI `v3.3.3` 的实现。它沿用的 [`IntentService`](https://developer.android.com/reference/android/app/IntentService) 受 Android 8.0 起的后台执行限制，从 API 30 起已弃用；新应用安排后台任务时，官方建议考虑 WorkManager。

能列出设备和应用，只能说明探测和枚举能工作。抓帧数据走另一条连接：gapii 在目标进程内监听本地抽象 socket，开发机通过 `adb forward` 把本地端口转发到这个 socket。如果能选中应用却一直连不上，先查实际绘制进程有没有加载捕获层。

### 一帧捕获从连接到结束发生了什么

以手动触发、只抓一帧的 Vulkan Frame Profile 为例：

1. GAPIS 安装 gapid APK、设置 Vulkan layer、配置 `debug.agi.procname`，然后启动目标 activity。
2. 目标进程加载 GraphicsSpy 与 `libgapii.so`。gapii 在 Android 上监听名为 `gapii` 的本地抽象 socket，GAPIS 经 `adb forward` 连上后，gapii 发出五字节握手串 `"gapii"`。
3. GAPIS 校验握手串，再发回 28 字节的连接头。开头是四字节标识 `spy0`，后面依次是协议版本（这里是 `4`）、帧缓冲观察频率、起始帧、捕获帧数、API 位掩码和选项标志。这六个字段都是小端序的 32 位整数。标志位可以指定延迟开始、关闭缓冲、记录时间戳等选项。
4. 手动模式下，gapii 先保持 suspended（暂停捕获）；用户点击 Start 后，GAPIS 发出 start message。
5. gapii 等当前 frame 结束，在进入捕获窗口时序列化 Vulkan 初始状态与 GPU buffer，随后记录目标 frame 的 API 调用和相关 memory observation。
6. frame 结束时 gapii 发送 end message，GAPIS 停止写入 `.gfxtrace`。

<!-- gracker-diagram: ch15-11-16-capture-handshake -->
![连接、参数与捕获窗口的进入与结束](../../assets/diagrams/ch15/ch15-11-16-capture-handshake.png)

握手串和连接头只在建立连接时用。之后每条消息的头部是 6 字节：首字节是消息类型，后 5 字节按小端序记录数据长度。暂停捕获和暂停应用的所有线程是两回事。

要查启动时创建的资源，选 `Beginning`。它从应用启动开始记录所有命令，直到首个渲染帧结束。`Manual` 则在点击 Start 后等当前帧结束，保存初始状态，再抓下一帧。两者即使画面一样，能看到的资源创建过程也可能不同。`Time` 按经过的秒数触发，`Frame` 按指定帧号触发。另一个选项 `Clear Package Data` 会在启动前请求清除应用数据，复现依赖现有存档或登录状态的问题时不要勾选。

#### Buffering 选项的取舍

默认 buffering 会先在目标进程内暂存数据再批量写出。`Disable Buffering` 让数据更及时地离开目标进程，崩溃前已经序列化的数据更有机会保留下来，适合排查采集期间崩溃，代价是更高的运行期开销。所以普通抓帧我们保留 buffering，遇到“抓帧导致 App 崩溃且文件为空”时再用该选项缩小问题范围。

#### 多线程捕获与 race 复现

`.gfxtrace` 里可以有多线程的 API 调用，ProtoPack object group（带父子关系的消息组）也可能交错。捕获器会记录调用和内存快照，但未显式同步的 race 未必都能稳定复现。抓帧前，我们先看 validation layer 在 logcat 里报告了哪些问题，再核对资源生命周期、host memory（CPU 可访问内存）的修改和 queue 同步是否符合 API 约束。

### `.gfxtrace` 的格式与内容

拿到文件之后我们先看格式。正确扩展名是 `.gfxtrace`。AGI `v3.3.3` 用自定义 ProtoPack v2 容器封装 protobuf（Protocol Buffers） message，整个文件由容器内的一串内容组成，不是单个 protobuf message 文件。

ProtoPack 头部 magic 为：

```text
ProtoPack\r\n2.0\n\0
```

后面是变长 chunk（记录块），可以是类型定义，也可以是带 parent 回指关系的对象实例；类型定义会先于对应对象出现，读取端因此可以从文件内取得 protobuf 类型描述。至于随机访问、差分编码、压缩块或损坏恢复，这个结构都不自动提供；要给它加上这些属性，得先从源码里找到依据。


一份 Vulkan `.gfxtrace` 通常包含：

- trace `Header` protobuf：格式版本、设备、ABI 与捕获开始时间；
- 捕获开始时的 `GlobalState`（图形 API 全局状态）和初始内存快照；
- Vulkan command 及参数、返回值；
- driver 在命令前可能读取、命令后可能写入的 memory observation；
- buffer、texture 等资源 bytes；
- 捕获期间产生的 trace message。

AGI 自带的命令行工具 `gapit` 可以把 ProtoPack 内容展开检查。我们先用下面的命令验证当前版本能否解析这份文件：

```shell
gapit unpack -verbose capture.gfxtrace
```

输出按 ProtoPack 对象树列出 header、global state、resource、observation 和 command group，适合验证文件结构；GPU 时间线或 render pass 成本的问题，要靠其他数据来回答。

#### `.gfxtrace` 跨设备重放的限制

跨设备重放是常见的下一个疑问。Android Developers 的 Vulkan 工具页写有“trace 不可跨设备移植”的警告。这句话位于 GFXReconstruct 小节，我们把它当作 GFXReconstruct 自己的限制；AGI `.gfxtrace` 的限制要另看它自己的开发文档。

AGI `v3.3.3` 的开发文档写明了与本节直接相关的限制：主机可以演算 API state，但 draw 对 render target（渲染目标图像）的真实像素影响仍要在设备上重放，结果取决于重放设备及其 driver。所以对 `.gfxtrace`，我们采用保守结论：跨 OS、芯片组或驱动版本的稳定重放要逐台验证，先别当作默认能力。分享问题时同时保存：

- AGI 版本与 `.gfxtrace`；
- Android build fingerprint（标识一次系统构建的字符串）、API level；
- GPU 型号与 driver 版本；
- 目标 App 版本、ABI、所用 Vulkan extension；
- 捕获时是否经 ANGLE、是否启用 validation layer。

### GAPIS 与 GAPIR 各自负责什么

主机端的 GAPIS 和设备端的 GAPIR 是一条链路的两段，我们分开看：前者解析 trace 并生成指令，后者在目标设备的 driver 上执行。

#### GAPIS：解析、状态演算与 replay 生成

GAPIS 在开发机上把 `.gfxtrace` 解析为 `GraphicsCapture`，其中包含文件头、初始状态、命令列表和内存快照。要看某条命令执行后绑定了哪条图形管线、有哪些 image，GAPIS 可以从初始状态出发，用生成的 `mutate` 逻辑在 CPU 上逐条更新 Vulkan API 状态。

draw call 对 framebuffer 的像素影响，要靠设备上的重放。需要图像、指定 draw 后的 render target 或 GPU 性能数据时，GAPIS 会：

1. 选取并变换要执行的命令，例如只保留目标 draw 之前所需的命令；
2. 为重建初始状态生成必要命令；
3. 把命令转为 GAPIR 虚拟机的 opcode（操作码）；
4. 把待执行的 opcode 序列和资源引用交给设备侧 GAPIR。

#### GAPIR：在目标设备 driver 上执行

GAPIR 是面向图形 replay 的栈式虚拟机，操作数主要从栈中取得。Android 上 `ReplayerActivity` 加载 `libgapir.so`，GAPIR 按 opcode 调用 Vulkan driver，再把 framebuffer、查询或 profiling 结果返回给 GAPIS。

<!-- gracker-diagram: ch15-11-18-mutate-versus-replay -->
![主机状态演算与真实 GPU 执行](../../assets/diagrams/ch15/ch15-11-18-mutate-versus-replay.png)

图：API 状态可在主机演算，framebuffer 像素等结果需要设备图形执行。 mutate 不模拟所有 GPU 像素效果；replay 的结果仍依赖目标设备与 driver。

replay payload 里的资源清单只列出每份资源的 ID 和字节数。GAPIR 按需向 GAPIS 请求资源数据，并在设备端缓存。我们再次重放同一帧时，命中缓存的纹理和 buffer 就不用再经 adb 传输。不过，重建的图形资源、GPU allocation 和缓存仍要算进重放设备的内存预算。

<!-- gracker-diagram: ch15-11-19-replay-resource-budget -->
![按需传输与设备资源预算](../../assets/diagrams/ch15/ch15-11-19-replay-resource-budget.png)

图：GAPIR 按需请求并缓存资源，减少重复传输，同时仍要满足设备内存预算。 cache 省的是重复传输，内存仍可能耗尽；重建后的纹理、buffer、进程缓存与 GPU allocation 都要计算。

#### `replay2` 与 GFXReconstruct 的定位

我们读 AGI 源码时还会碰到 `replay2` 和 GFXReconstruct 两个名字，它们在这条链路里的位置要分清。AGI `v3.3.3` 的 `replay2/` 目录里有 handle remapper（句柄映射器）、memory remapper（内存地址映射器）、replay context（重放上下文）等基础模块，但公开源码没把它描述成 Frame Profiler 的完整执行引擎；AGI 的 `DEVDOC.md` 仍把生产链路写成 GAPIS 生成 opcode、GAPIR 执行。

GFXReconstruct 是独立的开源捕获与重放项目。排查 APA 或 Sokatoa 的 GFXR 文件时查它的文档；追踪 AGI `v3.3.3` 的 `.gfxtrace` 则从 GraphicsSpy 和 GAPIS 入手。

### OpenGL ES 通过 ANGLE 进入 Frame Profile

AGI 官方 Frame Profile 入口区分：

- Vulkan：直接捕获应用的 Vulkan 调用；
- OpenGL on ANGLE：用 AGI 的定制版 ANGLE 把 GLES 调用转换成 Vulkan，再捕获转换后的命令。

这份 Trace 能用来查转换后的 render pass、图形管线、资源和 GPU 开销，原生 GLES 驱动的调用序列则要回到原生路径去看。采集时应用还要经过 ANGLE 的 API 转换、着色器转译和状态管理。重放已经生成的 Vulkan 命令，测到的是重放本身；原来这些 CPU 工作花了多久，要到原始运行里量。

如果只在 AGI 中看到花屏，可以先单独启用 ANGLE，不加载捕获层，重跑同一场景。对照原生 GLES、仅启用 ANGLE 和 AGI 捕获三种结果，能缩小排查范围。比较前要确认两次用的 ANGLE 版本是否一致。

### Frame Profiler 的视图与分析路径

抓到一帧之后，官方 Frame Profiler UI 提供 Commands、Framebuffer、Geometry、Memory、Performance、Pipeline、Shader、State、Textures 与 Report 等视图。这些视图来自 capture state、resource 和必要的设备 replay。Commands 显示 API 调用树，Framebuffer 与 Geometry 检查像素和网格。Pipeline、Shader、State 与 Textures 检查绑定状态和资源。Performance 显示 replay 得到的 GPU 数据，Report 汇总捕获或 replay 错误。

我们分析时可按以下顺序缩小范围：

1. 先在窗口顶部的时间线上选中耗时的 render pass，再到 Commands 展开它包含的 draw。整个 pass 的耗时是整段工作的时间，和其中某一次 draw 的开销是两回事。
2. 在 Commands 里选中一个 draw，到 Framebuffer 里看它绑定了哪些 attachment。核对 render target 的尺寸和 attachment 数量，再看 load/store/resolve 如何处理初始内容、保存结果和解析多重采样图像。
3. 在 Pipeline 里检查混合、深度与模板测试、顶点输入布局，再核对着色器通过描述符绑定的资源。
4. 核对 shader、纹理尺寸、采样方式和资源生命周期。
5. 结合目标 GPU 的 counter 判断瓶颈更接近算术、纹理、带宽或几何阶段。
6. 回到 System Profile 验证该帧是否同时受到 CPU 提交、调度、频率或其他进程干扰。


#### Frame Profile 的覆盖终点

Frame Profile 可以记录应用的 `vkQueuePresentKHR()`。Android 17 的[窗口交换链实现](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/vulkan/libvulkan/swapchain.cpp#2784)在处理这次调用时就会把图像和 fence 传给 `queueBuffer`。调用返回了，GPU 仍可能没写完。要知道系统何时采用这个 buffer，就得继续看 SurfaceFlinger 的 latch、实际读取前的同步、合成方式和 present 反馈。

`.gfxtrace` 记录的是重放应用图形工作所需的命令和资源。重放成功，覆盖的也只是应用图形工作；那次显示周期里 SurfaceFlinger 选中了哪个 buffer、HWC 怎样分配硬件显示平面、present fence 何时发出信号，要回到系统时间线里看。


这几类信息在一次完整诊断里各自负责什么，见下表：

| 证据 | 覆盖范围 | 不能替代的后续证据 |
| --- | --- | --- |
| AGI Commands / Pipeline / Shader / Texture | 应用图形 API、管线状态、资源与重放结果 | 原始运行中的 GPU 完成、buffer 被系统采用、display present |
| AGI Performance | replay 设备上被分析的 render event 与 GPU 性能数据 | 原始运行时的 CPU 调度、其它进程和整屏 HWC 条件 |
| Producer completion fence、<code>queue<wbr>Buffer</code> | App buffer 何时可供 Consumer 读取及何时进入队列 | SurfaceFlinger 是否在目标周期选择该 buffer |
| layer trace、FrameTimeline、composition type | buffer/layer 选择、App/SF 时序，以及 DEVICE（HWC 合成）/CLIENT（RenderEngine 合成）决策 | draw 内部的着色器、管线和资源问题 |
| present fence | Android 显示栈的一次 present 边界 | panel 光学响应和用户视觉感知 |

显示路径还有两个使用限制：

- 游戏可能已有多帧处于 in-flight 状态。抓到的 API frame 很重，也未必就是用户看到的那一帧；要用 frame id、present id、buffer、latch 与 present 建立对应关系。
- SurfaceFlinger 把目标 layer 改为 CLIENT composition 时，RenderEngine 会在应用 GPU 工作之外增加 client target 工作；client target 是 RenderEngine 把多个 layer 合成后交给 HWC 的中间 buffer。单看应用 `.gfxtrace` 会漏掉这段系统 GPU 成本。

我们把顺序定成这样：先用 System Profile、Perfetto 或 APA 锁定异常 display frame 和目标应用 Surface，确认瓶颈落在应用 GPU 区间后，再抓相同场景的 Frame Profile；改完 shader、render pass 或资源，回到系统时间线验证 producer fence、latch 与 present 是否一起改善。OpenGL on ANGLE 还要保留“转换后的 Vulkan workload 与原 GLES driver 路径不同”这个实验变量。

### 常见失败怎样定位

抓帧失败时我们按链路顺序排查：先看连接有没有建立，再看捕获窗口里有没有帧，最后看 replay 和残留设置。

#### App 启动后没有 gapii 连接

我们按链路逐项检查：

- 目标 App 是否 debuggable；
- `gpu_debug_app` 是否为正确 package；
- `gpu_debug_layer_app` 是否安装且 ABI 匹配；
- `gpu_debug_layers` 是否包含 `GraphicsSpy`；
- 实际绘制发生在哪个进程，`debug.agi.procname` 是否写成完整进程名；
- `adb forward` 与 local abstract `gapii` socket 是否建立；
- logcat（Android 系统日志）是否出现 Vulkan loader、`GraphicsSpy`、`libgapii.so` 的加载错误。

#### 能连接但抓帧为空

我们先检查选择的 API 模式：原生 Vulkan 用 Vulkan，GLES 用 OpenGL on ANGLE。再确认触发窗口内确有 present/frame boundary（一帧结束标记），且目标进程没有在 Start 前退出。

#### replay 与原画面不同或崩溃

我们逐项检查：

- validation layer 是否报告错误；
- trace 使用的 extension 是否受 AGI 支持；
- replay 设备、OS、GPU driver 是否与 capture 环境一致；
- App 是否依赖未记录的外部资源、竞态或未声明同步；
- ANGLE 路径是否改变了原 GLES workload。

extension 这一项还牵涉 AGI 的一个选项：Frame profiling overview 把它写作 `Include Unsupported Extensions`，troubleshooting 页面也使用过 `Include Unknown Extensions`；两者都表示允许应用继续暴露 AGI 未支持的 Vulkan extension。这个选项只会允许继续尝试，官方文档明确提示启用后 replay 仍可能出现细微错误或崩溃。


#### 清理残留设置

测试前先用 `adb shell settings get global <键名>` 和 `adb shell getprop <属性名>` 记下原值。AGI `v3.3.3` 正常清理时，四个调试层设置会被删除，`debug.agi.procname` 则恢复旧值。走 OpenGL on ANGLE 时，`SetupAngle()` 还会写回三个 `angle_*` 设置的原值，但把 `debug.angle.markers` 清空，不会恢复它的旧值。

退出后逐项跟快照比对。已有配置要恢复，其他任务在用的设置不要动。下面是手工清理的例子，**只删除本次写入、原先未设置且无人共用的全局项**。两条 `setprop` 也只在相应属性原先为空且无人共用时执行。原生 Vulkan 抓帧通常不需要清理 `angle_*` 和 `debug.angle.markers`。

```shell
adb shell settings delete global enable_gpu_debug_layers
adb shell settings delete global gpu_debug_app
adb shell settings delete global gpu_debug_layer_app
adb shell settings delete global gpu_debug_layers
adb shell settings delete global angle_debug_package
adb shell settings delete global angle_gl_driver_selection_values
adb shell settings delete global angle_gl_driver_selection_pkgs
adb shell 'setprop debug.agi.procname ""'
adb shell 'setprop debug.angle.markers ""'
```

清理后重新读取设置和属性，确认与测试前一致，再重启目标应用检查实际加载的驱动。全局设置跨重启保留，所以重启设备之后，这一步要照样核对一遍。


### 源码与官方文档索引

#### Android 17 平台侧

- [AOSP `android-17.0.0_r1` manifest](https://android.googlesource.com/platform/manifest/+/android-17.0.0_r1/default.xml)
- [Vulkan layer 发现、注入条件与 global settings](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/vulkan/libvulkan/layers_extensions.cpp)

#### AGI `v3.3.3` 工具侧

- [AGI `v3.3.3` release](https://github.com/google/agi/releases/tag/v3.3.3)

仓库里同时存在名为 `v3.3.3` 的 branch（可继续前进的分支指针）和 tag，两者当前指向不同提交。下面的源码链接固定到 release tag 对应的完整 commit，避免短引用被解析到同名 branch：

- [AGI 开发文档：Life of a gfxtrace](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/DEVDOC.md)
- [Android 抓帧启动与 `debug.agi.procname`](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapii/client/adb.go)
- [Android Vulkan layer settings 写入与清理](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/core/os/android/layers.go)
- [ANGLE 设置与调试标记的恢复](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/core/os/android/adb/commands.go#L481-L509)
- [GraphicsSpy layer manifest](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapii/vulkan/vk_graphics_spy/cc/GraphicsSpyLayer.json)
- [GraphicsSpy wrapper 加载 `libgapii.so`](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapii/vulkan/vk_graphics_spy/cc/layer.cpp)
- [gapii 进程选择、socket 与 capture 初始化](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapii/cc/spy.cpp)
- [gapii 主机连接与 capture protocol](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapii/client/capture.go)
- [连接头字段](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapii/client/header.go)与[消息头格式](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapii/client/protocol.go)
- [`.gfxtrace` 解析与导出](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapis/capture/graphics.go)
- [ProtoPack v2 文件格式](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/core/data/pack/README.md)
- [GAPIR replay VM](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapir/README.md)
- [gapid APK manifest](https://github.com/google/agi/blob/5f97b4fd99a9459320b782203ce2de5351a1e661/gapidapk/android/apk/AndroidManifest.xml.in)
- [`replay2` 公开源码目录](https://github.com/google/agi/tree/5f97b4fd99a9459320b782203ce2de5351a1e661/replay2)

#### 使用文档与限制

- [AGI quickstart](https://developer.android.com/agi/start)
- [AGI supported devices](https://developer.android.com/agi/supported-devices)
- [Frame profiling overview](https://developer.android.com/agi/frame-trace/frame-profiler)
- [分析高成本 render pass](https://developer.android.com/agi/frame-trace/renderpasses)
- [AGI troubleshooting](https://developer.android.com/agi/troubleshooting)
- [Android Vulkan 工具与 trace 可移植性说明](https://developer.android.com/games/develop/vulkan/tools-and-advanced-features)


## 常见误区

### RenderThread 短与 GPU 瓶颈的关系

RenderThread 可能只负责异步提交。要判断这一帧受 GPU 工作限制，得让 GPU stage、completion fence、FrameTimeline 和单变量实验共同指向 GPU 才行。

### GPU utilization 与 shader 复杂度

GPU busy 可能来自 fragment、纹理、带宽、compute、copy、driver queue 或 SurfaceFlinger client composition。需要结合不同 stage 和对应 counter 继续区分。

### `gpu.counters` 统一了什么

Android 17 的 Perfetto 源码规定了计数器描述和采样值的传输格式。指标的含义、单位和可比较的范围仍要查目标 GPU 的文档。

### Android 17 与 ANGLE 的选择关系

Android 17 提供 manifest 请求信号，ANGLE 选择仍受设备与系统策略控制。AGI 的 OpenGL on ANGLE capture 只能说明本次捕获使用了 ANGLE。

### `profileable` 的适用范围

AGI 和 RenderDoc 的 Android 应用抓帧指南都要求可调试的包；Sokatoa `v1.2.0` 还支持 root 设备和 `adb shell` 命令行进程入口。`profileable` 主要用于低扰动分析，本身不授予图形层注入权限。

### GPU 时间与显示路径的关系

GPU 写入完成由 acquire fence 表达，buffer 入队和受限的 SurfaceFlinger latch 可以更早发生；读取与合成必须遵守同步依赖。判断何时呈现要继续对应 HWC / RenderEngine 与 present 反馈，面板光学响应还需外部测量。


## 结论

- Android 17 提供 Vulkan debug layer 的发现与安全机制；AGI 是独立版本化的开发工具，它的功能要记在 AGI 自己的版本上，与平台新增项分开写。
- System Profile 走 Perfetto，Frame Profile 走 GraphicsSpy、gapii、`.gfxtrace`、GAPIS 与设备侧 GAPIR。
- Android 注入使用 `enable_gpu_debug_layers` 等 global settings；`VK_LAYER_PATH` 是桌面 loader 语境。
- gapii 在目标 App 进程捕获 Vulkan 调用，gapid APK 的前台 service 只负责设备和 package 信息。
- `.gfxtrace` 是 ProtoPack 封装的 protobuf object stream，包含初始状态、命令、资源和内存观察。
- GAPIS 在主机解析和生成 replay opcode，GAPIR 在 Android 设备 driver 上执行；`.gfxtrace` 的 replay 结果依赖设备与 driver，跨 OS、GPU 和 driver 的稳定复现要另行验证。
- OpenGL ES Frame Profile 经 custom ANGLE 转成 Vulkan，分析结果对应转换后的 workload。
- Frame Profile 停在应用图形 API 与 replay 范围内，producer fence、SurfaceFlinger latch、HWC composition 与 display present 的运行时数据仍需另外采集。



## 参考资料

- [Android Performance Analyzer](https://developer.android.com/android-performance-analyzer)
- [APA 发布说明：Stable 与 Canary](https://developer.android.com/android-performance-analyzer/release-notes)
- [APA Frame Profiler 与 GFXR 重放测量](https://developer.android.com/android-performance-analyzer/frame-profiler)
- [APA Frame Profiler 设备与 API 兼容范围](https://developer.android.com/android-performance-analyzer/frame-profiler/compatibility)
- [Introducing Android Performance Analyzer](https://developer.android.com/blog/posts/introducing-android-performance-analyzer-the-next-evolution-in-profiling-for-android)
- [Android GPU Inspector](https://developer.android.com/agi)
- [AGI quickstart](https://developer.android.com/agi/start)
- [AGI Frame profiling overview](https://developer.android.com/agi/frame-trace/frame-profiler)
- [Perfetto GPU data sources](https://perfetto.dev/docs/data-sources/gpu)
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android 图形同步与 acquire、release、present fence](https://source.android.com/docs/core/graphics/sync)
- [Android 17 SurfaceFlinger 的提前 latch 条件](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp#5444)
- [Android 17 Perfetto 查询输出](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/perfetto_cmd/perfetto_cmd.cc#1474)与[计数器描述符](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/common/gpu_counter_descriptor.proto)
- [Android 17 `gpu_counter_config.proto`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/gpu/gpu_counter_config.proto)
- [Android 17 `gpu_renderstages_config.proto`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/gpu/gpu_renderstages_config.proto)
- [Android 17 `gpu_counter_event.proto`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/gpu/gpu_counter_event.proto)
- [Android 17 `FrameTracer`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrameTracer/)
- [Android Vulkan and ANGLE overview](https://developer.android.com/games/develop/vulkan/overview)
- [`<profileable>` manifest element](https://developer.android.com/guide/topics/manifest/profileable-element)
- [Sokatoa project and current requirements](https://github.com/sarc-acl/sokatoa)
- [Sokatoa v1.2.0 README：系统、设备与 layer 注入条件](https://github.com/sarc-acl/sokatoa/blob/ad9539c46785d2d4e955eac9540eb90e2db8ed29/README.md)
- [Sokatoa v1.2.0 发布说明与已知限制](https://github.com/sarc-acl/sokatoa/blob/ad9539c46785d2d4e955eac9540eb90e2db8ed29/docs/user/release-notes.md)
- [Sokatoa 捕获模式与 GFXR 条件](https://github.com/sarc-acl/sokatoa/blob/ad9539c46785d2d4e955eac9540eb90e2db8ed29/docs/user/profiles.md)
- [Arm Performance Studio](https://developer.arm.com/Tools%20and%20Software/Arm%20Performance%20Studio)
- [Arm Streamline](https://developer.arm.com/tools-and-software/streamline-performance-analyzer)
- [RenderDoc for Arm GPUs](https://developer.arm.com/tools-and-software/renderdoc-for-arm-gpus)
- [Snapdragon Profiler](https://developer.qualcomm.com/software/snapdragon-profiler)
- [Android 17 common kernel devfreq](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/devfreq/)
- [Android 17 common kernel dma-fence](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)
