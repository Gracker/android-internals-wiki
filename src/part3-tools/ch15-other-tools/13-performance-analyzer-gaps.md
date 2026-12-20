---
title: Android Performance Analyzer 与 GAPS：性能追踪与目标可达性
chapter: '15.13'
section: '15.13'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)（APA System Profiler 要求受支持的 Android 12+ 设备；平台源码说明以 Android 17 为锚点）
tags:
- 工具使用
- 系统分析
- 性能诊断
- dynamic-analysis
- gui-testing
- static-analysis
- method-reachability
- android-testing
last_verified: '2026-12-20'
last_source_verified_at: '2026-12-20'
last_verified_against: APA 1.0.0-Stable and 1.1.0.1-Canary 1 release notes, System Profiler and experimental Frame Profiler guides; Battery Historian maintenance warning; ProfilingManager API 35 requests and API 36 triggers; Perfetto FrameTimeline, ATrace, battery counters and Trace Processor v58.2; AOSP android-17.0.0_r1 TraceConfig, tracing service and Trace.java; android17-6.18-2026-06_r6 scheduler tracepoints; GAPS arXiv 2511.23213v3 and 4open.science README, uv.lock, cli.py, static/gaps.py, path_generation.py, gaps_run.py, utils.py and phil.py; offline SQL and file contract checks, no device experiment
last_idle_audit_at: '2026-11-26T22:40:52+08:00'
confidence: medium
last_deep_review_at: '2026-12-20T12:42:12+08:00'
last_rework_at: '2026-12-19T17:40:10+08:00'
sources:
- type: official
  path: https://developer.android.com/android-performance-analyzer
- type: official
  path: https://developer.android.com/android-performance-analyzer/quickstart
- type: official
  path: https://developer.android.com/android-performance-analyzer/release-notes
- type: official
  path: https://developer.android.com/android-performance-analyzer/agentic
- type: official
  path: https://developer.android.com/android-performance-analyzer/run
- type: official
  path: https://developer.android.com/android-performance-analyzer/view
- type: official
  path: https://developer.android.com/android-performance-analyzer/view/data
- type: official
  path: https://developer.android.com/android-performance-analyzer/analyze/frame-times
- type: official
  path: https://developer.android.com/android-performance-analyzer/analyze/mem-efficiency
- type: official
  path: https://developer.android.com/android-performance-analyzer/analyze/thread-sched
- type: official
  path: https://developer.android.com/blog/posts/introducing-android-performance-analyzer-the-next-evolution-in-profiling-for-android
- type: official
  path: https://perfetto.dev/docs/
- type: official
  path: https://developer.android.com/studio/profile
- type: official
  path: https://developer.android.com/topic/performance/power/battery-historian
- type: obsidian
  path: rendering_pipelines/S13_game_type.md
- type: internal
  path: src/part3-tools/ch14-perfetto/01-perfetto-intro-capture-reliability.md
- type: internal
  path: src/part3-tools/ch15-other-tools/01-as-profiler.md
- type: internal
  path: src/part3-tools/ch15-other-tools/02-simpleperf-arm-topdown.md
- type: internal
  path: src/part3-tools/ch15-other-tools/04-dumpsys.md
- type: internal
  path: src/part3-tools/ch15-other-tools/05-battery-historian.md
- type: paper
  path: https://arxiv.org/abs/2511.23213v3
  authors: Samuele Doria, Alexander Pilgun, Jordan Samhi, Jacques Klein, Eleonora Losiouk
  date: '2026-07-17'
- type: artifact
  path: https://anonymous.4open.science/r/GAPS/README.md
  snapshot: retrieved 2026-11-26; content SHA-256 README 41e16d25797f89269773cd6f712436eb0b4090f72144edef6dee73b13b3fd91c and uv.lock 95a88f68d37b683f562c3b8925fbc2ec558ae3a45b730529d4334342fac22487
- type: artifact
  path: https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/run/gaps_run.py
  snapshot: retrieved 2026-11-26; content SHA-256 ac6da9aed805d69faca7f45af52619def4cbd9d22267c23a8c841e16524845a5
- type: artifact
  path: https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/static/path_generation.py
  snapshot: retrieved 2026-11-26; content SHA-256 d672630fdaed5facf1c3b549ae181851d785d9dd68c3f03836112a39b8c37115
- type: artifact
  path: https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/run/phil.py
  snapshot: retrieved 2026-11-26; content SHA-256 364c4be825cb57dac44a257d884a42b0430aad427a2ab02b2c8a1ffd2fb1d88e
- type: artifact
  path: https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/cli.py
  snapshot: checked 2026-12-20; content SHA-256 dc96e984cd205fa4aa84ae88ccf2936679827b958b23b4682e132e2249dfcac0
- type: artifact
  path: https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/static/gaps.py
  snapshot: checked 2026-12-20; content SHA-256 74b7f11ab5f10a6886e7f76508469e5ec4c129e6a1166057b043bb6182cf569b
- type: artifact
  path: https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/run/utils.py
  snapshot: checked 2026-12-20; content SHA-256 48a28e8a06075edfdffa3bbe526850effd2dc034e2099e31f329b8b7f0e6f031
- type: official
  path: https://frida.re/docs/javascript-api/
- type: official
  path: https://perfetto.dev/docs/data-sources/battery-counters
- type: official
  path: https://perfetto.dev/docs/data-sources/cpu-scheduling
- type: official
  path: https://perfetto.dev/docs/analysis/perfetto-sql-getting-started
- type: official
  path: https://perfetto.dev/docs/analysis/sql-tables
- type: official
  path: https://source.android.com/docs/core/graphics/sync
- type: historical-repo
  path: https://github.com/samudoria/GAPS
  availability: GitHub repository API still returned 404 on 2026-10-25; historical v1 reference retained; current code reviewed through the public 4open.science artifact
- type: official
  path: https://developer.android.com/reference/android/os/Trace
- type: official
  path: https://perfetto.dev/docs/getting-started/system-tracing
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/android-performance-analyzer/frame-profiler
- type: official
  path: https://developer.android.com/android-performance-analyzer/frame-profiler/compatibility
- type: official
  path: https://developer.android.com/android-performance-analyzer/frame-profiler/export
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://perfetto.dev/docs/concepts/config
- type: official
  path: https://perfetto.dev/docs/data-sources/atrace
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/tracing/service/tracing_service_impl.cc
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Trace.java
related_chapters:
- '7.2'
- '14.1'
- '14.2'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch15-other-tools/17-android-performance-analyzer.md
- src/part3-tools/ch15-other-tools/28-gaps-dynamic-analysis.md
---

# Android Performance Analyzer 与 GAPS：性能追踪与目标可达性

性能调查既要复现目标路径，也要测量路径执行时的行为。Android Performance Analyzer（APA）用系统 trace 观察线程、帧和资源；GAPS 通过静态路径重建与动态执行验证目标方法是否可达。两者解决不同问题：触达目标方法只是测量的前提，它是否就是性能瓶颈，要靠后面的测量来回答。

> 源码基线：设备侧 Android 17 / API 37 / AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

APA 是 Google 独立分发的性能分析工具。官方首页把它定位在游戏与 Vulkan 图形上，其他 App 优先使用 Android Studio Profiler；2026 年 5 月的发布文还提到，其 System Trace viewer 已进入 Android Studio Panda 4 Canary 及后续版本。本文的 APA 操作流程以独立版 System Profiler 为准。它支持 Android 12 及以上的受支持设备，发布周期独立于 Android 平台，跟 Android 17 新增的 framework API 是两条线。

System Profiler 于 2026 年 5 月 19 日进入公开测试。这里用 `1.0.0-Stable`（2026 年 11 月）的独立版录制 system trace（系统追踪）。一个 Project 可以保存多份 trace，我们可以在同一时间轴上对照 CPU、GPU、内存、功耗和 SurfaceFlinger 事件，也可以用 PerfettoSQL 查询。

单帧分析要另记 APA 的版本和通道。实验性 Frame Profiler 仅在 Canary 通道提供，从 `0.10.0-Canary 1`（2026 年 9 月）开始，11 月发布了 `0.10.0-Canary 6`，12 月 2 日发布了 `1.1.0.1-Canary 1`。它支持 Vulkan，OpenGL 需要通过 ANGLE 运行在 Vulkan 上。兼容性指南列出的是从 Pixel 6 起、运行 Android 12 或更高版本的大多数 Pixel 设备。其他设备即使通过了设备验证，单帧捕获和重放也可能遇到兼容性问题。自研引擎也要单独确认。

Frame Profiler 用 GFXR 捕获单帧，测量前先用计算着色器把 GPU 频率拉到最高，再反复重放，统计整帧和各个 render pass 的平均耗时。重放对原应用 CPU 负载的还原并不可靠，所以要查当时哪个线程在等什么，我们仍得看现场的 system trace。需要用 RenderDoc 调试时可以导出 `.rdc`。重复测量条件见 15.11。

## 统一性能检查与系统证据

遇到卡顿，我们先在 Trace View 里找出问题帧，再看那段时间主线程是在运行、等 CPU，还是在等其他线程返回结果。要是只录到了开头的调度事件，后面的空白就说明不了线程这段时间在休眠。

### 1. APA 在工具链中的位置

APA 的 System Profiler 依赖 Perfetto 采集 system trace，所以我们先分清设备侧和桌面侧各自的职责。设备这一侧，tracing service 协调录制，producer 注册并写入数据，data source 表示可采集的数据类型，trace buffer 暂存生成的 trace packet（追踪数据包）；桌面端 APA 则负责配置录制、取回 trace、展示时间轨道和执行查询。AGI 文档仍把 APA 列为 system profiling 的推荐工具。碰到逐帧问题，我们还要再分清三样东西：APA canary Frame Profiler 的 GFXR 性能测量、AGI Frame Profiler 的 `.gfxtrace` 命令/资源分析，以及 RenderDoc 图形调试，三者的捕获文件和重放引擎各不相同。

| 层次 | 组件 | 职责 |
|---|---|---|
| Android App / 游戏 | Java、Kotlin、C/C++、Vulkan、应用 trace marker（自定义时间标记） | 产生业务工作和可读标记 |
| Android framework | ART（Android Runtime）、Binder IPC（Android 跨进程通信）、HWUI（UI 硬件加速渲染库）、FrameTimeline（预期/实际帧时间线）、SurfaceFlinger | 产生线程、帧、buffer 与系统服务事件 |
| Linux kernel | ftrace（内核事件追踪）、scheduler（调度器）、frequency（频率）、idle（空闲状态）、IRQ（硬件中断请求） | 记录线程何时被唤醒、运行、抢占或阻塞 |
| Perfetto | tracing service、producer、data source、<code>Trace<wbr>Config</code>（录制配置）、trace packet | 统一配置、时间轴和二进制 trace |
| APA System Profiler | Project、Record Trace、Trace View、PerfettoSQL | 交互录制、项目化管理和人工分析 |

在 `android-17.0.0_r1` 的 `external/perfetto/` 下查录制配置，先看 `protos/perfetto/config/trace_config.proto`。`src/traced/service/service.cc` 是 `traced` 的服务入口；要看服务怎样按配置分配缓冲区，查 `src/tracing/service/tracing_service_impl.cc`。调度 tracepoint（内核事件记录点）如 `sched_switch`、`sched_wakeup`（线程唤醒事件）则由内核 `android17-6.18-2026-06_r6/include/trace/events/sched.h` 定义。

<!-- gracker-diagram: ch15-13-03-device-desktop-dataflow -->
![设备产出与桌面查询的分工](../../assets/diagrams/ch15/ch15-13-03-device-desktop-dataflow.png)

图：App、framework 与内核提供事件，设备侧 Perfetto 协调录制并保存数据，APA 取回后展示和查询。数据没采到，时间轴上就可能留空。

时间上相邻的两个事件只能提供线索；它们之间是否有因果关系，我们还要核对线程状态、flow（跨时间轨道的事件关联）、fence（GPU 或 buffer 的异步完成信号）和调用栈，必要时再查源码或做对照实验。

### 2. 安装与设备要求

APA 首页提供 Windows、macOS 和 Linux 安装包。Quickstart 给出的主机要求如下：

- Windows：64 位 Windows 10 或更高版本；
- macOS：macOS 12 或更高版本，并且只支持 Apple Silicon；
- Linux：64 位环境需要相应的 64 位运行库；
- 所有平台都要安装 Android SDK Platform-Tools（包含 `adb` 等设备工具），并把 `ANDROID_HOME` 指向 Android SDK 根目录。

测试设备要在支持范围内，运行 Android 12 或更高版本，用 USB 连接，并开启调试。我们先确认 `adb` 能访问设备；如果开发者选项里有 Install via USB，也要打开。首次连接时，APA 会做 device validation（设备兼容性检查）。检查期间不要操作设备。配置无误但验证失败，可以在 Device 下拉菜单里点 Retry，或断开后重连。验证通过后，Configure a Recording 里的设备名旁会出现绿色标记。

绿色标记只表示设备通过了验证。GPU counter（周期采样的硬件指标）、GPU queue（GPU 硬件执行队列）或 Vulkan 信息缺失时，先查设备支持、驱动、App 构建和录制配置；空轨道只说明这段没有记录，单凭它还证明不了 GPU 没在工作。若旧版录制的 CPU 调度数据只剩第一秒，或系统更新后录不到 GPU render stage，还要核对 APA 版本：`1.0.0-Stable` 的发布说明列出了这两项修复。

### 3. 被测 App 应该用哪种构建

官方 Quickstart 对 managed-code App（以 Java/Kotlin 为主的应用）与 Vulkan App 给了不同的构建建议；这些建议服务于测量准确性，APA 启动时并不强制：

- Java/Kotlin 性能测量建议使用 release 版本或开启编译、打包优化的性能构建，并设置 `debuggable=false`，让 ART 运行在接近发布环境的优化状态；
- Vulkan App 或游戏若要采集 Vulkan-specific data（Vulkan 专属数据），建议设置 `debuggable=true`，以便 APA 注入或启用对应的 Vulkan 调试能力；
- 纯 C/C++ 或 native game loop（原生游戏循环）受 ART debug 状态的影响较小，但编译优化、符号、引擎配置和资源包仍要固定。

如果一个 App 同时包含大量 Java/Kotlin 代码和 Vulkan 渲染，单次录制很难兼顾两种目标。我们保留两种实验：

1. 接近发布配置（release-like）、不可调试（non-debuggable）的构建，用来测启动、UI、调度和整体帧表现；
2. 原生代码优化保持一致、但 `debuggable=true` 的 Vulkan 诊断构建，用来采集 API timing（CPU 侧 API 调用耗时）、render pass（渲染阶段及其附件处理范围） name 或 screenshot（捕获画面）。

这两种构建各测各的目标，绝对时间上的结论别直接互换；构建类型一旦变过，我们就要把 APK（Android 安装包）、代码提交、编译选项和 manifest（应用清单）状态一并记录下来。

### 4. 从 Project 到一份可分析的 trace

APA 的基本工作流是：

1. 创建或打开 Project；
2. 点击 Record Trace；
3. 选择 Device 与 launch mode；
4. 配置开始和结束条件（trigger）及数据源，点 OK 打开 Control Recording；
5. 如果开始条件是 Manual，先点 Start。确认录制已经开始，再执行固定的用户操作；
6. 手工点 Stop，或等 Duration 到期。即使设置了 Duration，也可以提前点 Stop；
7. APA 拉取 trace 并自动打开 Trace View。

Project 适合保存同一问题的多份 trace，不过文件进了同一个 Project，采集条件也未必一致；所以每次录制，我们都要记下设备、build fingerprint（系统构建的唯一标识）、GPU driver、App 版本、刷新率、温度、亮度、电量和测试脚本。

#### 4.1 Launch mode 与 trigger

launch mode 决定 APA 是否负责启动 App，trigger 决定录制何时开始或结束。Configure a Recording 提供两种 launch mode：

- Launch app and record：APA 启动目标 App；
- Record a running app：对已经运行的进程录制，Application 相关选项不可用，start trigger 只能选择 Manual。

启动触发器包括 Manual、On Startup、On Startup with Delay；结束触发器包括 Manual 和 Duration。分析启动问题时我们用 On Startup，并确认录制的开始时间盖住进程创建和首帧。滑动或游戏这类稳态场景（启动和预热影响已经消退），可以先把数据、账号和页面准备好，再用 Manual 进入目标窗口。

<!-- gracker-diagram: ch15-13-07-launch-and-triggers -->
![launch mode 与录制触发条件](../../assets/diagrams/ch15/ch15-13-07-launch-and-triggers.png)

图：先选是否由 APA 启动 App，再按启动问题或稳态问题选择录制触发方式。Record a running app 只允许 Manual 起始；结束触发另选 Manual 或 Duration。

#### 4.2 默认配置与自定义 `TraceConfig`

System Profiler 默认采集一组 CPU/GPU 指标。官方建议，录制超过一分钟时少选些数据源；不足一分钟时可以全选，通常扰动较小。做对照实验仍要保持配置一致。

先在界面上选好数据源，再勾选 Use custom trace configuration。APA 会把当前设置转换成 Perfetto `TraceConfig` textproto（Protocol Buffers 的文本格式），用文本框替换原来的配置区。此时要增删数据源，直接改文本。录完后，按缺了哪段数据来查：

- 整条轨道都没有数据，先查目标设备有没有注册对应的数据源。用 `linux.ftrace` 时，`ftrace_events` 选内核事件，`atrace_categories` 选 Android 系统事件类别，`atrace_apps` 指定要采集自定义标记的应用。只选系统类别，目标 App 的 `Trace.beginSection()` 可能就录不到。
- 只剩最后一段，先查该数据源写入的 buffer 有多大。默认的 `RING_BUFFER` 写满后会覆盖最旧的数据。配置里如果用 `target_buffer` 指定缓冲区，编号从 0 开始。
- 开头有数据、结尾缺了一截，检查这个 buffer 的 `fill_policy`。选了 `DISCARD`，一旦写入会覆盖未读数据，这个 buffer 就不再接收新数据，录制会话仍可继续。等到录制结束才提交数据的数据源，可能一条记录都没留下。
- 异常窗口不完整，再核对开始、flush（写出暂存数据）和停止的时机。若一开采样就出现卡顿，降低采样频率，用同一场景复测。

独立版 System Profiler 通过桌面 GUI 配置录制。需要脚本化采集时，我们可用 Perfetto CLI、Macrobenchmark（Jetpack 性能基准测试框架）或相应测试工具。界面导出的 textproto 适合人工检查；自动化工具之间传递配置时，Perfetto 建议用二进制格式，避免字段改名等变化让文本配置失效。Android Studio 集成有自己的操作入口。

### 5. Vulkan Layers：能力与扰动

System Profiler 可以在录制时注入 Vulkan layer，拦截 Vulkan API 调用，把 CPU 侧调用耗时、render pass 名称或截图写进 trace。

要看单次 draw 的状态，在 `1.1.0.1-Canary 1` 中把 Frame Profiler 捕获的单帧切到 Frame Inspector，在 Vulkan 命令树里选中对应的 draw call。这里能查 render pass 和管线配置，还能以只读 GLSL 打开着色器，但这个版本在 Windows 上暂不支持打开着色器。选中一次 draw 只能查看它的状态；整个 render pass 的耗时是另一个量，和这次 draw 的状态分开看。

#### 5.1 CPU Timing

CPU Timing 把 Vulkan API 调用耗时显示为调用线程上的 slice（带开始时间和持续时间的事件）。APA 有意排除 `vkCmdDraw` 一类高频函数，因为逐次追踪会造成明显开销并扭曲结果。该轨道适合我们找 API 提交侧的长调用；GPU 执行时间要回到 GPU 侧轨道去看。

#### 5.2 Render Pass Debug Names

Render Pass Debug Names 目前标为 Experimental。它把代码里设置的 Vulkan render pass debug annotation（调试标注）带进 Trace View，方便把 GPU 工作对应到 Shadow、Lighting、PostProcess 等引擎阶段。名字缺失时，我们依次检查 App 是否 debuggable、对象是否设置 debug name、录制选项是否开启，以及驱动是否提供所需数据。

#### 5.3 Screenshots

Screenshots 也处于 Experimental。它依赖拦截标准 `VK_KHR_swapchain`（管理待显示图像的 Vulkan 扩展）；走其他 present（把图像提交到显示路径）机制时拿不到截图。截图可以帮我们辨认捕获时对应的应用画面；画面有没有交给显示端，要以 present fence 或 FrameTimeline（帧预期与实际时间线）为准，图片时间戳在这里派不上用场。

启用 Vulkan layer 会改变运行环境。需要对外报告性能数字时，我们要另录一份未启用 layer 的基线 trace：诊断 trace 用来查找可疑阶段，基线 trace 用来确认修改后的真实收益。

### 6. Trace View 中能看到什么

Trace View 里的时间轨道（track）上有三类事件：

- slice 有开始时间与持续时间，例如函数、阶段或 render pass；
- counter 是时点数值，例如频率、内存或电流；
- flow 连接不同 track 上有关联的 slice，用来表示一次工作如何跨线程或子系统传递。

看 GPU 队列时，我们先认几个名词：command buffer 是提交给 GPU 的命令列表，submission 是一次 GPU 队列提交；render pass 定义一组渲染附件及其处理范围，framebuffer 则是本次渲染使用的颜色、深度等图像附件集合。stall 是硬件单元等待数据或资源时的停顿。进程轨道里的 async event 是异步事件，起点和终点可以在不同线程上。

当前官方文档列出的主要区域包括：

| 区域 | 数据 | 常见用途 |
|---|---|---|
| CPU Scheduling / Utilization / Frequency | 每核调度 slice、利用率、频率 | 区分 Running、Runnable delay（可运行但尚未获得 CPU）、抢占和频率变化 |
| Battery | current、charge、capacity | 观察电池电流与电量趋势；USB 供电和充电状态会影响读数，不能直接当作脱机功耗 |
| GPU Memory | GPU 内存及全 trace 的 min/max/average | 找资源增长或场景峰值 |
| GPU Queues | 硬件队列工作；Vulkan 场景可含 command buffer、render pass、framebuffer | 估算 GPU 阶段与 submission 关系 |
| Vulkan Events | <code>vk<wbr>Queue<wbr>Submit</code> 与 <code>submission_<wbr>id</code> | 关联 CPU submit 和 GPU queue slice |
| GPU Counters | 设备支持的周期采样 counter | 分析利用率、stall、纹理/顶点带宽；具体含义以 GPU 厂商文档为准 |
| SurfaceFlinger Events | 各 layer 的 On Display、active buffer 与生命周期 | 关联 buffer 到显示阶段 |
| Processes / Threads | 进程、线程、counter、async event | 回到主线程、RenderThread 与工作线程 |
| Actual Timeline | janky frame（卡顿帧）的严重程度与详情 | 从问题帧进入跨层分析 |

Battery Usage 显示的是流入或流出电池的电流，详情面板另列 charge 和 capacity。APA Quickstart 要求连接 USB，数据指南提醒，按这种接法测试，设备在测试期间会一直充电。Perfetto 的电池计数器文档说得更谨慎：接上 USB 后，很可能看到电流流入、电量上升。我们先看电流方向和电量变化，把实际供电和充电状态记下来。要测 App 的脱机功耗，还得做规范化功耗测试，结合 Batterystats（Android 电池用量统计）、power rail（硬件电源域计量）或实验室仪器判断。

### 7. 浏览、对照与 SQL

Trace View 支持按名称过滤 track、缩放和平移、pin track（把轨道固定在顶部）、添加 bookmark（时间书签）、选择时间范围，以及用 box selection 一次框选多条轨道中的事件。关闭 trace 后，APA 会保存 pinned tracks、bookmark、zoom 与 scroll position。多份 trace 可以用 tab、window 或 split view（分栏视图）同时打开；视觉对齐适合复盘，定量比较还是要回到相同的 SQL 或 benchmark metric（固定定义的基准指标）。

SQL 标签页执行 PerfettoSQL，历史查询在不同 trace 和 Project 之间共享。下面查的是 `com.android.systemui` 里持续至少 8 ms 的单段 Runnable 时间。8 ms 只是筛选条件，和卡顿判据是两回事。

```sql
SELECT
  p.name AS process_name,
  t.name AS thread_name,
  t.tid, t.utid, ts.state,
  ts.ts AS start_ns,
  (ts.ts - trace_start()) / 1e6 AS from_trace_start_ms,
  ts.dur / 1e6 AS runnable_ms
FROM thread_state AS ts
JOIN thread AS t USING (utid)
JOIN process AS p USING (upid)
WHERE ts.state IN ('R', 'R+')
  AND p.name = 'com.android.systemui'
  AND ts.dur >= 8e6
ORDER BY ts.dur DESC;
```

回到时间轴时我们先看时间原点。`start_ns` 是 trace 主时钟上的原始时间戳，单位是纳秒。若界面从 trace 起点计时，用 `from_trace_start_ms` 定位。按 `tid` 找线程，遇到同名线程或 TID 复用，再用这份 trace 内唯一的线程标识 `utid` 区分。

`R` 和 `R+` 都表示线程可运行，但这段时间没在 CPU 上执行。看到 `R+`，先看哪个线程抢占了它；看到 `R`，沿调度轨道往前查，区分刚被唤醒和切出后仍可运行。再对照 CPU Scheduling、频率和相关 slice，检查 CPU 竞争、优先级和调度约束。查询结果为空，意味着现有记录里没有满足条件的区间；这时先确认目标进程和调度事件覆盖了问题时段。更多查询模式见 14.7 的 Perfetto SQL 查询手册。

APA `1.0.0-Stable` 内置分析代理和 `android-profiler` skill，也可通过 ACP（`Agent Client Protocol`，代理客户端协议）连接外部代理。点侧栏的 `Agent`、菜单 `View > Tool Windows > Agent` 或 Trace View 里的 `Ask AI` 打开面板，按所选代理的要求完成认证。另装的外部 skill 需要分别配置。

代理能查询整份 trace，范围不限于屏幕上选中的片段。接入外部代理前先确认这份数据允许交给它分析。拿到生成的 SQL 后，我们还要核对表、字段、单位和进程范围，看查询结果能否支持给出的解释。

官方《Agentic analysis》指南注明只支持 System Profiler。另据 `1.1.0.1-Canary 1` 发布说明，这个预览版还允许代理读取 Frame Profiler 已打开的单帧捕获，选择渲染阶段和 GPU counter。用稳定版分析系统 trace 时，我们按稳定版的能力操作，Canary 的单帧步骤留在 Canary 里。

### 8. 三类常用分析

#### 8.1 帧耗时

分析一帧时，我们先区分 CPU total time（两次帧提交之间包含等待的总时长）、CPU active time（CPU 实际运行该 App 代码的时长）、GPU time 与最终 present 结果。

- Vulkan 场景可用相邻 `vkQueuePresentKHR` 之间的区间估算 CPU total frame time，其中包含等待 GPU 或 buffer 的时间；
- CPU active time 要统计该帧窗口内相关主线程、render thread 和 worker 的 Running 区间，先裁剪到目标帧窗口，再注明如何聚合。跨线程求和得到的是 CPU 工作量，线程并行时可大于窗口墙钟时长。端到端关键路径是另一回事，要按时间轴单独对齐；
- GPU slice 可用时，它比 counter 更适合估算 GPU frame time；
- GPU slice 缺失时，可以用 GPU utilization（利用率）、instruction（指令活动）或 queue counter 的周期模式估算出大致范围，但精度较低；
- 一帧可能包含多次 Vulkan submission，应使用 Vulkan Events 与 `submission_id` 关联同一帧的 GPU 工作；
- 在 App 的 Actual Timeline 上选中问题帧。GPU 工作完成、应用把帧提交给 SurfaceFlinger，哪个更晚，哪个就是这条 slice 的终点。要判断是否晚显示，沿 flow 找到对应的 SurfaceFlinger 帧，再对照预期和实际呈现时间以及目标 layer 的 On Display 轨道。

Perfetto 的 FrameTimeline 指南要求 Android 12 及以上，并仍注明 SurfaceView 暂不支持。所以分析 Vulkan 或游戏时，我们先用目标 layer 名称、`surface_frame_token` 和 `display_frame_token` 确认目标 surface 的帧已经进入 trace，再去关联 expected/actual 与 SurfaceFlinger。Android 版本达标，或者进程下挂着 Actual Timeline，都还只是线索，单凭它们确认不了这层覆盖。反过来，某台 Android 17 设备是否缺少这项支持，仍要按它的具体构建核对。缺少目标帧时，我们继续使用 GPU queue、buffer/fence 和呈现侧的记录，并记下缺失的数据。

CPU submit 返回、GPU producer completion fence、SurfaceFlinger latch、display present fence 和 layer release fence 是五个不同的时间节点，我们逐个对齐。completion fence 表示 producer 已完成 buffer 写入，consumer 可以安全读取；latch 表示 SurfaceFlinger 选中该 buffer 参与本轮合成。present fence 是本轮 display present 的系统时间基准；release fence 则通知 producer 何时可以复用旧 buffer。这五个节点对齐之后，我们再回到 APA：`vkQueuePresentKHR` 调用完成、GPU queue slice 结束，都还只是中间节点，一帧是否已经显示，接下来要沿 submission ID、buffer/layer、fence 与 FrameTimeline 继续对齐。队列中存在多帧 in flight（已提交、尚未显示）时，FPS 稳定也可能伴随较高的输入到显示延迟。

<!-- gracker-diagram: ch15-13-12-cpu-gpu-display-times -->
![CPU 工作量与窗口、GPU、呈现节点](../../assets/diagrams/ch15/ch15-13-12-cpu-gpu-display-times.png)

图：CPU 窗口、跨线程工作量、GPU 完成与显示反馈分别统计和关联。下方为合成示意：8ms 窗口内两线程各运行 6ms，12ms 只是 CPU 总工作量，端到端时长要按时间轴单独对齐。

#### 8.2 GPU 内存效率与带宽

APA 官方的 Memory Efficiency 分析主要讨论 GPU counter 与 memory bandwidth（单位时间通过内存总线的数据量）；Java heap allocation（堆对象分配）与泄漏分析属于另一套方法，都不在这条主线上。我们按以下顺序读取：

1. 用 counter 周期确定单帧窗口，避免把独立采集的 GPU slice 的起止时间直接套到 counter；
2. 查看总 read/write bandwidth；
3. 再区分 texture（纹理）、vertex（顶点）、cache（缓存）与 fetch stall（取数等待）；
4. 将峰值与 render pass、GPU queue 和帧耗时对齐；
5. 到 AGI Frame Profiler 或引擎资源统计中检查纹理格式、mipmap（多级缩小纹理）、vertex layout（顶点数据布局）、render target（渲染输出图像）和 draw submission（绘制提交批次）。

Adreno 与 Mali 的 counter 名称和计算方法不同，阈值还依赖 GPU、总线、分辨率与工作负载。团队看板要把 GPU 型号、driver、counter 名称和单位绑定在一起；一台设备的数值，换到其他 SoC（System on Chip，片上系统）上就没有直接可比性。

APA 提供系统时间线。定位 Java/Kotlin 对象增长、GC（垃圾回收）和调用栈，可以结合 Android Studio Memory Profiler、heap dump（堆转储）或 LeakCanary。要在 Android Studio 里记录 Java/Kotlin 分配或抓 heap dump，官方建议改用可调试构建。定位后我们再换回接近发布配置的构建测帧耗时，把调试开销和业务开销分开。

分析 native heap 可以用 `heapprofd`（Perfetto 原生堆采样器，Android 10 起可用）。在 `user` 构建上我们先检查目标应用是否为 `profileable` 或 `debuggable`。两者都没开时，就算采样结果是空的，也说明不了应用没有分配内存。

#### 8.3 线程调度

线程调度分析要区分三类时间：

- Running：线程占用 CPU；
- Runnable：线程具备运行条件，但尚未获得 CPU；
- Sleeping/Blocked：线程等待 timer（定时器）、futex（用户态同步原语的内核等待）、Binder IPC、I/O 或其他依赖。

长 Running 指向工作量，长 Runnable 指向调度延迟，长 Blocked 指向依赖等待，我们靠这三类先把排查方向定下来。若线程频繁迁核或落在不合适的 CPU 上，先检查线程优先级、任务划分、负载和 ADPF（Android Dynamic Performance Framework）的 Performance Hint。官方 APA 调度指南建议用 Performance Hint API 向系统表达性能需求；手工 affinity（把线程绑定到指定 CPU）只留作个案处理。

调度 tracepoint 的语义由内核决定，APA 展示的 `sched_switch`、`sched_wakeup` 反映的是内核调度事实；再往下的 CPU topology（核心层级与大小核布局）、uclamp（调度利用率上下限）、cpuset（任务可使用的 CPU 集合）、thermal（温控限制）和厂商 scheduler 策略，要结合设备源码与 Perfetto 轨道解释。

### 9. APA 与其它工具如何分工

下表按问题类型列出首选工具，以及 APA 在其中承担的角色。

| 问题 | 首选工具 | APA 的角色 |
|---|---|---|
| 系统级卡顿、线程调度、CPU/GPU/帧关联 | APA 或 Perfetto UI | Project 化录制、Trace View、SQL、A/B 对照 trace |
| Java/Kotlin 方法热点 | Android Studio CPU Profiler | 提供系统上下文与目标时间窗 |
| Java/Kotlin 分配、GC、对象泄漏 | Memory Profiler、heap dump、LeakCanary | 关联场景、进程内存与帧变化 |
| Vulkan 逐 render pass 成本或单帧资源问题 | APA canary Frame Profiler（性能）、AGI Frame Profiler、RenderDoc | System Profiler 先确定异常窗口；逐帧工具再按文件、设备兼容与调试目的选择 |
| WindowManager、SurfaceFlinger 状态机和跨窗口问题 | Winscope | 提供 buffer、layer 和帧时间线线索 |
| 可重复启动、滚动和帧指标 | Macrobenchmark | 对异常样本做人工 trace 复盘 |
| CI 批量指标 | Trace Processor、PerfettoSQL | 人工打开回归 trace |
| 线上真实用户 trace | <code>Profiling<wbr>Manager</code>（平台 API 35 起）+ Perfetto UI | APA 不提供线上采集 API；导出的脱敏 trace 能否完整显示，要按 APA 版本验证 |
| 长时间耗电与后台行为 | Batterystats、statsd；按测试目标补充系统 trace、Macrobenchmark power metric 或 Power Profiler | 在短时 trace 中关联 CPU/GPU/电流变化 |

Battery Historian 可用于查看已有的历史报告，但官方已明确提示它不再积极维护，并建议尽可能改用 system tracing、Macrobenchmark power metric 或 Power Profiler。选择替代工具时我们仍需核对设备支持和测试时长，短时 trace 顶替不了长时间离线功耗实验。

从 Android 15（API 35）起，应用可以通过 `ProfilingManager` 主动请求采集。官方建议大多数场景优先用 AndroidX 封装。直接调用 `requestProfiling()` 时，监听器和执行器要成对设置：可以随请求一起传入，也可以事先用 `registerForAllProfilingResults()` 注册全局监听器，或两者都用。系统会限流，采集可能延后开始，也可能不执行。

从 Android 16（API 36）起，还可以用 `addProfilingTriggers()` 注册系统触发条件。系统触发同样受限流约束。对于依赖后台 trace 的触发器，事件发生时还得有后台 trace 在录制。满足条件也不保证拿到结果，有结果时只通知全局监听器。

拿到线上 trace，我们先确认它覆盖了问题时段。返回的数据经过脱敏，只保留与请求进程有关的特定信息。其他进程的活动在这份数据里是看不到的，它们的影响仍有可能存在，要另找记录核对。

Winscope 用来看 WindowManager 与 SurfaceFlinger 的状态，Macrobenchmark 用来跑可重复的基准测试。CI（Continuous Integration）指持续集成，statsd 是 Android 系统统计守护进程。AGI 的系统分析指南推荐使用 APA，单帧调试、应用分析和批量查询按上表选工具。

### 10. 平台版本的分层

评审一条 APA 结论时，我们先把版本分三层记下来：

- APA 桌面版本：决定 GUI、默认配置、Vulkan layer、SQL 与文件管理能力；
- Android build fingerprint（系统构建指纹） / `android-17.0.0_r1`：决定 framework trace event、Perfetto producer、FrameTimeline 和系统服务行为；
- kernel `android17-6.18-2026-06_r6` 与 vendor driver：决定 scheduler/ftrace 语义、GPU counter、render stage 和设备能力。

APA 安装包不属于 `android-17.0.0_r1` framework 源码，我们在平台 tag 里翻不到它的可执行文件属于正常现象，这也不影响这个桌面产品本身的定位。反过来说，APA 文档里出现某项 UI 能力，只代表桌面工具有这个界面；具体某台设备配有哪些 data source，要回到 build fingerprint 与 vendor driver 那两层确认。

### 11. 一轮可复查的 APA 实验

我们建议把一次分析记录成以下结构：

1. 固定设备、build fingerprint、GPU/driver、刷新率、亮度、电量和温度；
2. 固定 App APK、代码提交、构建类型、`debuggable` 与引擎配置；
3. 固定 APA 版本与 Project；
4. 切换到 Use custom trace configuration，复制并保存界面生成的 `TraceConfig`；
5. 固定 launch mode、trigger、duration、测试数据和操作脚本；
6. 录制基线 trace，标记异常帧和时间窗；
7. 用 track、flow、详情面板与 SQL 形成一个能被后续结果验证或推翻的原因假设；
8. 修改后用同一配置、同一场景重录；
9. 并排打开两份 trace，再用同一 SQL 或 Macrobenchmark metric 做 A/B 对照；
10. 保存 trace、查询、截图、结论、反例和仍未验证的部分。

短 trace 适合定位一轮交互，长时间功耗、温升和降频需要专门实验。为了 Trace View 更丰富而把数据源全开，换来的主要是更多扰动；等记录不到目标事件，再按缺口增加 data source。

## 动态目标可达性与路径重建

如果 trace 里有个方法看起来可疑，想改完再测一次，就要先弄清楚：从哪个入口进去，做哪些操作，才能再次执行到这个方法？GAPS 用静态分析找候选路径，再在设备上执行交互，检查有没有命中。

### 方法可达性有两个判定阶段

“静态找到路径”和“设备上执行到目标方法”是两个不同的事件，我们把它们分开判断。这里的 Android 入口指外部可启动的组件或框架回调，和 Java `main()` 是两回事：

| 阶段 | 成功条件 | 不能推出的结论 |
| --- | --- | --- |
| 静态路径重建 | 至少生成一条包含目标方法的路径 | 路径在当前账号、权限和 UI 状态下一定可执行 |
| 动态目标触达 | AndroLog 日志插桩或 Frida 动态 Hook 观察到目标方法调用 | 该方法造成卡顿、ANR（应用无响应）、耗电或安全影响 |

论文 v3 从 AndroTest 自动交互基准中选取 56 个开源应用，每个应用随机抽取 50 个目标方法。各工具、各轮实验都用同一组目标。其中 34.39% 的方法位于 `Activity` 中。作者认为，靠浅层页面遍历较难触达分散在辅助类、回调和库里的目标。不过方法定义在哪个类里，只说明它的位置；点几次才能走到它，从这里看不出来。

v3 报告的结果如下：

#### 静态路径重建

下表列出各工具生成至少一条路径的目标占比，以及每个应用的平均分析时间。

| 工具 | 生成至少一条路径的目标占比 | 平均分析时间/应用 |
| --- | ---: | ---: |
| DroidReach | 9.48% | 23.46 秒 |
| FlowDroid | 58.81% | 35.06 秒 |
| GAPS | 88.24% | 12.67 秒 |

这里的 88.24% 只统计“至少生成一条路径”的目标；路径本身的精确率、设备上的真实执行，都还在它的统计范围之外。

#### 动态目标触达

下表列出各工具的动态触达率和论文表中的平均运行时间。

| 工具 | 动态触达率 | 论文表中的平均运行时间 |
| --- | ---: | ---: |
| GoalExplorer | 4.75% | 30 分钟超时 |
| APE | 11.12% | 30 分钟超时 |
| Guardian | 34% | 30 分钟超时 |
| GAPS（关闭 PHIL） | 23.24% | 2 分 26 秒 |
| GAPS（启用 PHIL） | 56.93% | 3 分 15 秒 |

论文表 2 给出的预算是每轮 30 分钟，共三轮，三个动态基线都跑到了超时。论文报告 GAPS 在这组实验中的运行时间都在 5 分钟以内，启用 PHIL 后平均为 3 分 15 秒；复现时我们记住，这个 5 分钟来自论文报告的实测耗时，和超时设置是两回事。关闭 PHIL 后，动态触达率从 56.93% 降到 23.24%。引用 56.93% 时要注明，这个结果包含了确定性步骤失败后由 LLM（大型语言模型）提供的补救。

### GAPS 的处理链

GAPS 把一次查询分成静态分析与动态执行两半。我们沿处理链往下看之前，先认几个名词：call graph（调用图）记录方法之间的调用关系，GUI 触发点就是需要点击或输入的界面元素：

<!-- gracker-diagram: ch15-13-16-gaps-static-pipeline -->
![GAPS 的静态表示与指令生成](../../assets/diagrams/ch15/ch15-13-16-gaps-static-pipeline.png)

图：从 APK/DEX 反向恢复候选入口、条件和 GUI 触发点，再生成可执行交互指令。分析受字节码、回调映射、资源 ID 和运行时状态约束；它不要求源码，完整语义也不会自动恢复。

`目标方法` → `目标导向的反向调用图` → `入口、条件和 GUI 触发点` → `JSON 交互指令` → `设备执行` → `运行时触达证据`

#### 1. 从 APK/DEX（Android 字节码）建立分析表示

论文用 Androguard 的 `AnalyzeAPK` 和 `AnalyzeDex` 说明静态分析的入口。我们查公开快照的 `static/gaps.py` 时要注意，APK 分支调用的是项目里的 `myAndroguard.AnalyzeAPK()`，DEX 分支才直接调用 Androguard 的 `AnalyzeDex()`。GAPS 读取方法的基本块和 smali（DEX 的汇编式文本表示）指令，用 Python 图算法库 NetworkX 表示局部调用图。Apktool 负责反编译资源表，后续可借助 `public.xml` 把 smali 中的整型资源值映射成可读的资源 ID。

这条路线直接分析编译产物，不要求应用源码。代价是信息上限受 DEX、资源表、混淆和框架建模能力约束；源码中的类型语义、生成过程和运行期状态不会自动恢复。

#### 2. 识别 Android 入口与 ICC

Android 应用没有单一 `main()` 入口。我们识别入口时，先看 ICC（Inter-Component Communication，组件间通信）怎样通过 Intent 连接 `Activity`、`Service`、`BroadcastReceiver` 等组件。GAPS 会检查 manifest 中导出的组件和 intent filter（Intent 匹配规则），也会分析动态注册的 receiver（广播接收器）及其注册路径。ICC 映射保存组件类名、action（动作字符串）或关联路径，供反向遍历在合法入口处停止。

论文也交代了这一步的能力范围：带权限的入口、只能由系统发送的广播，以及要求额外 data 参数的 Intent，可能有静态路径，却构造不出可自动执行的输入。当前实现离“完整求解 action、category（分类）、URI（数据地址）和 extras（附加键值参数）”还有距离。2026-11-26 取回的执行器还会过滤掉首项第一字段为 `intent` 的候选路径；静态识别到这类入口，和该快照会自动执行相应 Intent 是两回事。

#### 3. 按目标反向生成局部调用图

GAPS 从目标方法向调用者反向扩展，按需构建 CHA（Class Hierarchy Analysis，类层次分析）图，对运行时才确定实现的虚调用保守列出潜在调用者；遇到已识别入口时停止该分支。完整的整应用调用图并不预先构建，用到哪段建哪段。

v3 的 Algorithm 2 把路径提取写成深度优先遍历 `dfs_visit`；同一论文的实现说明与 2026-11-26 取回的 `path_generation.py` 则使用自定义 `all_shortest_paths()` 枚举最短路径。它的生成器在 `n_paths > max_paths` 时才停止，单次调用可多产一条；调用方还按入口分配预算并在合并后检查数量。因此 `path_limit` 只是配置预算，该快照的总路径数并没有严格封顶的保证。复现实验我们要固定快照文件，只凭伪代码名称去推枚举策略，是靠不住的。

论文将整体分析描述为 target-oriented（围绕目标）、demand-driven（按需扩展）、inter-procedural（跨方法）、context-sensitive（区分调用上下文）。EdgeMiner 与 Soot virtual edges（框架隐式回调边）提供回调映射；不过，未被跟踪的 implicit flow（由框架隐式触发、源码中没有直接调用语句的执行流程）仍会让调用图漏边。

#### 4. 补足条件路径

候选路径中的条件会进入两类分析：points-to analysis（指向分析，追踪引用可能指向哪些对象）与 constant propagation（常量传播，推导变量可能取到的常量）。v3 明确覆盖三类操作数：

- `int`、`String`、`float` 等变量和基本类型；
- 与 `null` 比较的对象；
- 方法返回值。

分析器回溯左右操作数的来源，传播候选常量，再合并能满足条件的赋值路径。这里得到的是静态推导的候选满足路径，还算不上完整的运行时可达性证明。账号态、网络返回、随机数、服务端配置等输入仍可能让设备执行停住。

#### 5. 找到 GUI 事件和资源 ID

GAPS 识别 `onClick()`、`onItemSelected()` 等 handler（事件处理方法），沿 listener（监听器）注册和对象来源回溯到 `findViewById()`，再解析其资源参数。生成的 JSON 指令包含：

- 可执行入口；
- `Activity` 名称；
- 需要交互的图形元素 ID 序列；
- 对应 call sequence（方法调用序列）。

XML View 体系能提供稳定资源 ID，正好适合这套分析。Jetpack Compose 通过 Kotlin lambda（匿名函数）挂接事件，界面节点还会随 recomposition（状态变化后的重组）改变；v3 的 Limitations 明确说明当前不支持 Compose。

### 动态执行：确定性指令加受限 PHIL

动态阶段在设备上运行应用，用 AndroidViewClient 的 `findViewById()` 与 `touch()` 执行静态指令。论文 Algorithm 5 在每条候选路径开始前调用 `restart_app()`，并在执行过程中检查 runtime monitor（运行时触达监视器）。观察到目标方法调用就返回 `REACHED`，一条路径走不下去就试下一条，所有路径都未命中才返回 `FAILED`。公开快照的重启范围与这段伪代码不同。

确定性操作（同一输入按既定指令执行）遇到权限弹窗、广告或动态布局时，v3 会调用 PHIL（Predictive Handler for Interface Limitations，界面障碍预测处理器）。它接收经过筛选的当前 GUI 层级、目标方法和静态路径，输出 `click`、`type` 等结构化动作。论文实验写的是 GPT-5.4、temperature（采样随机度）0.7；2026-11-26 取回的复现文件 `phil.py` 则配置 `gpt-5.4-mini`、temperature 0.7。PHIL 是 LLM 组件，可关闭也可换模型，模型名必须随实验记录，算不上 GAPS 的稳定接口。

PHIL 的调用受到两层约束：

<!-- gracker-diagram: ch15-13-20-paper-dynamic-control -->
![论文 Algorithm 5 的受限补救](../../assets/diagrams/ch15/ch15-13-20-paper-dynamic-control.png)

图：论文以静态指令为主，障碍时按每路径每 Activity 预算补救，并持续检查目标命中。图中描述论文控制流；2026-11-26 公开快照的指令受阻分支见下一图。

- 每条路径中的同一个 `Activity` 最多介入一次；
- 障碍仍未清除，或该 `Activity` 已用过 PHIL 时，当前路径会终止。

以上是论文 Algorithm 5 的语义。2026-11-26 取回的 `gaps_run.py`（内容 SHA-256 前缀 `ac6da9aed805d69f`）把 `llm_used` 保存在 `GAPSRUN` 实例上，没有在每条候选路径或每个目标方法开始时清空。若某 Activity 的补救已经用过且动作仍失败，代码走 `i += 1` 跳到后续指令，不会按论文 Algorithm 5 立即放弃该路径。

该快照还有另一条 PHIL 入口：候选路径已经执行完、目标方法仍未命中，而且路径中最后一个列表指令对应的 Activity 尚未使用补救时，执行器也会调用 PHIL，并将触发原因记为 `path_completed`；指令受阻时则记为 `stall`。因此，我们读 PHIL 介入记录时要先把两类触发分开：路径走完仍未命中是一类，弹窗或控件查找失败这类受阻是另一类。

PHIL 线程最多进行 15 轮尝试，其中可能只有焦点或层级检查，没有模型调用。`query_llm()` 中的外层循环最多尝试 3 次 SDK 调用（含首次），SDK 内部是否重试还取决于所用版本和配置。这些次数只计尝试，成功动作数与 5 分钟总时限都从它们推不出来。复现实验我们要固定快照、模型和日志，并按实例范围统计 Activity 补救预算。

<!-- gracker-diagram: ch15-13-21-snapshot-executor-control -->
![复现代码的 PHIL 作用域与失败跳步](../../assets/diagrams/ch15/ch15-13-21-snapshot-executor-control.png)

图：这里画出公开快照的指令受阻分支：按 GAPSRUN 实例保存 Activity 补救记录，预算用过后仍失败会跳到后续指令。路径结束未命中时还可能触发 `path_completed` 补救。

论文把 PHIL 的介入限制在确定性步骤受阻时，主要路径仍由静态分析给出。PHIL 的动作带有非确定性，论文对每个应用运行三轮，报告平均值。

#### 当前仓库命令的含义

在 2026-11-26 的 4open.science 快照里，`static` 按 `-sig` 给出的 smali 签名生成候选路径，`run` 负责操作设备。两条命令要用同一个 `-o` 目录。`-instr` 只指定指令 JSON 的位置，执行器初始化时还要读输出根目录里的 `stats.csv`。漏掉第二个 `-o`，它会去 `./out` 找统计文件，找不到就退出。如果表里同名 APK 已有 `PoR`（触达率），执行器也会提前退出，所以每次实验都新建目录。

在 GAPS 项目目录下运行下面的 Bash 示例，先把 APK 和签名换成实际目标。用 `uv` 管理 Python 环境和依赖，保留 `uv.lock` 和快照文件哈希。把 `apktool`、`adb`、`aapt` 加入 `PATH`。`-frida` 需要具有 root 权限且运行 frida-server 的测试设备或模拟器。触发 PHIL 时，快照从 `OPENAI_API_KEY` 读取凭据，并把筛选后的界面内容和目标路径发给模型。请用测试账号和允许外发的数据。

```bash
#!/usr/bin/env bash
set -euo pipefail
apk_path=app-under-test.apk
target='Lcom/example/Target;->work(Ljava/lang/String;)V'
[[ -f "$apk_path" ]] || { printf '%s\n' '找不到目标 APK' >&2; exit 1; }
uv sync --locked
output_dir=$(mktemp -d ./gaps-output.XXXXXXXX)
printf '输出目录：%s\n' "$output_dir"
uv run gaps static -i "$apk_path" -sig "$target" -cond -o "$output_dir"

apk_stem=${apk_path##*/}
apk_stem=${apk_stem%.*}
instructions="$output_dir/$apk_stem/$apk_stem-instr.json"
[[ -s "$output_dir/stats.csv" && -s "$instructions" ]] || {
  printf '%s\n' '缺少统计表或指令 JSON，停止动态阶段' >&2; exit 1;
}
uv run python - "$instructions" "$target" <<'PY'
import json, sys
with open(sys.argv[1], encoding="utf-8") as f:
    data = json.load(f)
if not isinstance(data, dict) or set(data) != {sys.argv[2]}:
    raise SystemExit("指令文件与单个目标签名不符")
paths = data[sys.argv[2]]
if not isinstance(paths, dict) or not paths:
    raise SystemExit("目标没有候选路径")
usable = False
for entry in paths.values():
    steps = entry.get("path") if isinstance(entry, dict) else None
    if not isinstance(steps, list) or not steps or not all(
        isinstance(step, list) and step for step in steps
    ):
        raise SystemExit("候选路径为空或指令格式不符")
    if steps[0][0] != "intent":
        usable = True
if not usable:
    raise SystemExit("只有以 intent 开头的路径，执行器会全部跳过")
PY
uv run gaps run -i "$apk_path" -instr "$instructions" -o "$output_dir" -frida
```

这段检查只确认单目标指令的结构，并排除执行器会全部跳过的情况；路径能否走通，还要看设备上的执行记录。README 把 `-t` 写成接收目标文本的选项，但这个快照的 `cli.py` 把它声明成布尔开关，所以示例在静态阶段限定目标，不依赖 `-t`。论文里的关闭 PHIL 对照实验，靠省略 `-frida` 是复现不了的：这个选项控制的是方法监测，快照的动态命令没有单独关闭 PHIL 的开关。

### Runtime monitor 的触达判定

论文用两种方式判定目标方法已被触达：

- AndroTest 应用可重新打包，使用 AndroLog 在方法中插入日志；
- 在真实应用实验中，论文作者未能用 AndroLog 重新打包 APK 来记录方法调用，改用 GAPS 的 Frida integration（Frida 集成模块）动态 Hook 目标方法。

页面打开了，目标方法未必执行过。反过来，即使监测到了调用，它用了多长时间、是否赶上了卡顿帧、ANR 前的阻塞或功耗尖峰，仍是另一组要单独回答的问题。

在这份快照里，我们先看 `phil_log.jsonl`。`path_result` 里的 `reached` 和 `phil_used` 分别表示这条路径是否命中、是否用过 PHIL。`path_not_attempted` 表示没有尝试，要和执行失败分开统计。`REACHED` 和 `FAILED` 是论文对整个目标的判定，和这份日志里的字段是两回事。日志里的 `ts` 取自主机的 `time.time()`，记录的是写日志的时刻。要定位调用落在哪一帧，得在设备的 trace 上找对应标记。

如果 `path_result` 显示命中，末尾的文本日志却写着 `was not reached`，先核对方法签名。`-frida` 命中时，`_process_method()` 按 smali 签名计数，末尾生成文本日志时却拿转换后的 Java 签名查表。两个键不同，汇总就可能把命中写成未命中。所以原始监测记录要留着，统计时别只按末尾那一行来。

Frida Hook 本身会改变执行时间，短方法、锁竞争、JIT（运行时即时编译）/AOT（预先编译）边界和高频调用尤其容易受探针开销干扰。所以做性能实验时，我们把“无 Hook 的基线 trace”和“带 Hook 的定位 trace”分开录，必要时改用应用源码中的 `Trace.beginSection()` 或 Perfetto SDK 埋点做低扰动复测。

### GAPS 与 Perfetto 的组合

GAPS 论文没有把 Perfetto 纳入路径生成、动态执行或 reachability（目标方法触达）判定。我们自己把二者组合时，先把职责分开：

| 工具 | 在组合流程中的问题 |
| --- | --- |
| GAPS 静态阶段 | 怎样从入口走到目标方法 |
| GAPS 动态阶段 | 这套交互能否执行并命中方法 |
| Frida/AndroLog/应用 marker（时间标记） | 目标方法在什么时间被观察到 |
| Perfetto | 同一时间窗内哪些线程、帧、调度、I/O（文件或网络输入输出）或 fence（图形同步栅栏）出现异常 |
| simpleperf | CPU 样本主要落在哪些调用栈 |

#### 一套可复现的接入顺序

1. 记录 APK SHA-256、包名、`versionCode`、完整 smali 方法签名与 GAPS 快照文件哈希。
2. 运行静态阶段，人工检查 entry point（入口）、条件和 GUI ID 是否符合目标应用。
3. 准备独立测试账号、权限、网络响应与初始数据库；记录哪些状态要在 GAPS 之外准备。
4. 在交互前启动 Perfetto，配置容量足够的 ring buffer（写满后覆盖最旧数据的环形缓冲区），并包含目标应用的 atrace、FrameTimeline、调度、CPU 频率及场景所需数据源。
5. 在执行候选路径前确认 runtime monitor 可用。快照的 `_process_method()` 在安装 Hook 出错后会记录错误、重启应用并继续尝试。监测失效的样本单列，单凭这类样本，得不出目标没执行的结论。对监测正常的样本，我们按论文的判定方式记为 `REACHED` 或 `FAILED`，同时保存候选路径、PHIL 是否介入和可用的 marker 时间。
6. 只用命中且能定位 marker 的样本对齐目标方法与性能异常。命中但缺少 marker 的样本保留触达记录；`FAILED` 样本用来分析自动化可靠性。两者都不混入这次按 marker 统计的 P50/P95。
7. 移除 Frida hook 后复测可疑场景，确认异常不由探针、重打包或调试环境引入。

论文 Algorithm 5 每试一条路径就重启应用。2026-11-26 取回的 `gaps_run.py` 只在缺包时执行 `adb install -r -g`，这会影响初始权限。有 `--manual-setup` 时，执行器先启动应用，停下来让我们登录或准备数据。等我们继续执行，单目标分支和遍历全部目标的分支都会先调用一次 `restart_app()`，它会 `force-stop` 再启动应用。

此后，每个 `_process_method()` 可以通过 Frida 启动并附加到进程，或用 monkey 启动应用，处理结束时会执行 `force-stop`。同一方法的候选路径之间主要是再次启动主 `Activity`，没有逐条执行完整的 `force-stop`。

所以用了 `--manual-setup`，我们也要在重启后检查登录态和数据是否还在。只存在进程里的页面状态、数据库连接和内存图片缓存，这次暂停保不住它们。若问题只在长会话、后台恢复或热缓存时出现，先核对进程生命周期、JIT 和缓存状态；必要时调整执行器的重启时机，在目标进程中重新准备现场。

<!-- gracker-diagram: ch15-13-22-reset-and-state-lifetime -->
![执行开始、目标方法与候选路径的重置范围](../../assets/diagrams/ch15/ch15-13-22-reset-and-state-lifetime.png)

图：分别记录执行开始、处理目标方法和切换候选路径时的应用状态。再次启动主 Activity 和冷启动是两回事。

#### 用 Frida 注入时间标记

下面是独立的计时示例，适用于有 Java 运行时和 Frida Java bridge 的测试进程。它只给目标调用加 `android.os.Trace` 标记，不会向 GAPS 的 `on_message()` 发送命中消息，所以执行器生成的监测脚本要照常保留，这个示例只负责计时。录制前先在 Perfetto 中选中目标应用的 atrace，再开始交互。

这份 `uv.lock` 固定的是 Frida `16.7.19`。从 Frida 17 起，GumJS 不再内置 Java bridge；自行加载脚本时要确认环境提供了 `frida-java-bridge`。Frida 的 JavaScript API 文档注明，REPL 和 `frida-trace` 加载的脚本暂时不需要另行导入。

```javascript
Java.perform(() => {
  const Trace = Java.use("android.os.Trace");
  const Target = Java.use("com.example.Target");
  const work = Target.work.overload("java.lang.String");

  work.implementation = function (arg) {
    Trace.beginSection("gaps_target:Target.work");
    try {
      return work.call(this, arg);
    } finally {
      Trace.endSection();
    }
  };
});
```

`beginSection()` 和 `endSection()` 要在同一线程上成对调用，嵌套时先结束内层。这里的 `finally` 保证方法抛异常时也能结束这个区间。它标记的是这次调用经过的时间，里面可能有等待；要看线程占用了多久的 CPU，还得对照 Running 区间。

Hook 有命中记录，应用线程上却找不到 `gaps_target:Target.work`，先核对 `atrace_apps` 和录制窗口。也可以在调用处检查 `Trace.isEnabled()`（API 29 起），看当时是否启用了应用追踪。开关打开只是前提，数据有没有留到录制结束，我们还要检查 buffer。若连 Hook 都没命中，再核对安装时机、方法是否被内联、是否选对 overload（同名重载），以及目标是否在 C/C++ 等 native 库里。

#### jank、ANR 与功耗各看什么

- **jank**：从 missed `DisplayFrame`（最终显示帧）与对应 `SurfaceFrame`（应用或图层提交帧）出发，检查 marker 是否落在相关帧的生产区间；只在时间重叠且调用链合理时继续归因。
- **ANR**：确认目标方法与主线程、Binder 跨进程调用、锁等待或 input timeout（输入分发超时）的时序。方法命中早于 ANR 数十秒，中间环节通常还缺记录。
- **功耗/发热**：按同设备、同热状态、同网络条件做多轮对照，单次目标触达分不开方法成本、Frida 与屏幕操作开销。PHIL 的模型请求由主机代码发出，网络等待还可能延长手机亮屏与应用活跃窗口，这部分耗电要与目标方法自身耗电分开算。
- **native 热点**：GAPS 的 DEX 路径可触达 Java/Kotlin 包装层，native 内部成本仍需 simpleperf、Perfetto native heap/CPU 数据或库内 marker。

### v3 的真实应用实验

论文作者在 2026 年 6 月收集了 Google Play 下载量前 50 的应用。这次没有沿用 AndroTest 的随机抽样。目标方法来自 SPECK（按 Google 安全与隐私规则识别潜在违规的静态分析器）的报告，其中 5.55% 位于 `Activity` 中。

| 指标 | v3 结果 |
| --- | ---: |
| 静态路径生成率 | 62.03% |
| 平均静态分析时间/应用 | 278.9 秒 |
| 生成的 call sequence | 219 条 |
| call sequence 长度 | 1—41，均值 12.42，中位数 4 |
| 三轮动态触达率均值 | 54.80% |
| 动态执行平均时间 | 4 分 48 秒 |

真实应用实验用 Frida 作为触达判据。62.03% 与 54.80% 之间的差值另有解释，“静态误报率”这个叫法我们先放一放：有些静态路径成立，但运行期需要登录、支付、特定文本、动态内容、权限或 Intent 参数，执行器没能构造出对应状态。

把这些数字直接外推成 Android 17 应用的成功率是要冒险的：样本、目标选择、应用版本、设备、模型和时间预算都会改变结果；Compose 在现代应用中的占比还会进一步影响 GUI ID 提取。

### GAPS 与相关工具

下表列出相关工具的主要目标、输出或执行方式，以及它们与 GAPS 的差别。

| 工具 | 主要目标 | 输出/执行方式 | 与 GAPS 的差别 |
| --- | --- | --- | --- |
| FlowDroid | Android 污点与数据流分析 | 全程序抽象、dummy main（合成入口）、数据流结果 | 不生成面向目标方法的可执行 GUI 指令 |
| DroidReach | 静态路径重建 | 基于完整 call graph 输出路径 | 没有 GAPS 的动态执行、条件解析和 GUI trigger 链 |
| APE | 覆盖率导向 GUI 探索 | 模型驱动事件生成 | 不掌握目标方法的静态路径 |
| Guardian | 用户任务导向 LLM 交互 | 根据界面语义规划动作 | v3 中作为独立动态基线；不是 GAPS 内部 fallback |
| GoalExplorer | screen/activity 导向探索 | Screen Transition Graph（页面转换图）+ 动态探索 | 引导单位偏页面和 Activity，不以方法级 backward slice（从目标反推相关语句的切片）为起点 |
| PHIL | GAPS 内部的受限代理 | 论文在确定性步骤失败时处理 UI 障碍；2026-11-26 公开快照还会在路径结束未命中且预算可用时介入 | 它是 GAPS v3 的 fallback，不是 Guardian 的别名 |

比较百分比时我们还要核对预算和分母。FlowDroid/DroidReach 的百分比属于静态路径生成，APE/Guardian/GoalExplorer/GAPS Dynamic 的属于动态方法触达；这两列统计的是两件不同的事，直接按高低排在一起，得不出统计意义。

### 已验证的限制与工程外推

论文 v3 直接列出的限制包括：

- Flutter/React Native 的主要逻辑不在传统 Dalvik/DEX 字节码中；
- 混淆可能引发 path explosion（候选路径数量快速膨胀），增加分析时间；
- 库中的 dead code（不可达但仍留在输入中的代码）会拖慢路径重建；
- callback mapping（回调映射）未覆盖的 implicit flow 会造成 call graph unsoundness（调用图漏掉真实运行时边）；
- 当前不支持 Jetpack Compose；
- 游戏胜利、账号、支付等复杂状态可能阻断动态执行；
- intent filter 入口可能要求权限、系统身份或额外 data 参数；
- 动态布局和 WebView 会干扰静态 GUI 提取；
- PHIL 引入非确定性。

反射、动态代理、Dagger/Hilt 依赖注入和 JNI 是 Android 程序分析中常见的额外风险，但论文没有提供这些类别的 GAPS 分项命中率。工程报告可以把它们列为待验证条件；这些场景的专项能力要单独实验，88.24% 或 56.93% 覆盖不到。

把流程落到 Android 17 的工程扩展上，我们还要额外核对：

- 目标应用是否主要采用 Compose；
- entry component（入口组件）是否可从测试环境启动，权限和导出属性是否允许；
- Frida 所需 root、SELinux 与进程架构条件是否满足；
- split APK（拆分安装包）、dynamic feature（按需交付模块）和运行期代码加载是否都进入分析输入；
- 目标方法签名是否因 R8、版本更新或 multi-dex（多个 DEX 文件）布局改变。

### 复现实验检查清单

静态阶段：

- 固定论文版本、4open.science 文件哈希、Python/`uv.lock`、Androguard 与 Apktool 版本。
- 固定 APK hash、目标签名、path limit（路径生成预算，不保证总数严格封顶）、`-cond` 与其他 CLI 参数。
- 保存生成的 JSON、call sequence、分析时长和失败原因。

动态阶段：

- 记录设备型号、Android 版本、ABI（二进制接口/处理器架构）、root/Frida 版本、分辨率和导航模式。
- 固定应用初始状态、账号、权限、locale（语言与地区）、网络响应和广告策略。
- 保存每轮候选路径、PHIL 调用、动作序列、runtime monitor 与执行时间。
- 至少重复三轮，分开报告确定性路径与 PHIL 路径。

性能扩展：

- Android 17 测试写明 API 37 与具体 build fingerprint。
- trace 在自动交互前启动，避免丢失入口和首帧。
- reachability 结果与性能指标使用不同字段。
- hook、重打包和 release 原包分别建基线。
- 结论同时给出目标 marker、线程/帧上的记录和无探针复测。

## 版本与实现边界

GAPS（Graph-based Automated Path Synthesizer，基于图的自动路径合成器）解决一个方法级问题：给定 APK/DEX 与目标方法，能否找出从 Android 入口到该方法的调用路径，并自动执行对应交互。衡量一帧是否卡顿是另一回事，那要看 Perfetto 系统 trace、`simpleperf` CPU 采样或应用埋点。

以下说明依据 2026 年 7 月 17 日发布的论文 v3 与 2026-11-26 取回的 4open.science 公开复现快照。v3 已更名为 *GAPS: Targeted Execution of Android Apps via Static Path Reconstruction*，作者也从 v1 的 2 人扩展为 5 人；实验环境、动态基线、运行时间和 PHIL 代理模块数据均有更新。57.44%、Guardian 17.12%、静态分析 4.27 秒及 Android 13 模拟器等数字来自 v1，描述不了 v3 的表现。

本文的平台集成部分按 Android 17 / API 37 / `android-17.0.0_r1` 讲，论文自身的动态实验用的是 Android 16 x86-64 模拟器，需要 ARM 架构时使用 Pixel 2 / Android 11。论文没有报告过 Android 17 实验；文中的 Android 17 + Perfetto 流程属于工程扩展，其适用性需要在目标设备上单独验证。

## 小结

APA 和 GAPS 的共同点，是帮自动化工作流拿到“实际发生了什么”的记录，但两者要证明的东西不同。APA 用 system trace 定位线程、帧、内存和功耗异常；GAPS 用静态路径重建加动态触达，验证目标方法是否可达。“已触达方法”离“方法造成性能问题”还差一整段因果链，两类结果要用不同字段、版本范围和复现记录分开存放。

## 参考资料

### Android Performance Analyzer

- [Android Performance Analyzer](https://developer.android.com/android-performance-analyzer)
- [APA Quickstart](https://developer.android.com/android-performance-analyzer/quickstart)
- [APA 发布说明：Stable 与 Canary 通道](https://developer.android.com/android-performance-analyzer/release-notes)
- [APA Agentic analysis：System Profiler 指南](https://developer.android.com/android-performance-analyzer/agentic)
- [Canary Frame Profiler：单帧重放与测量](https://developer.android.com/android-performance-analyzer/frame-profiler)、[兼容性](https://developer.android.com/android-performance-analyzer/frame-profiler/compatibility)、[导出到 RenderDoc](https://developer.android.com/android-performance-analyzer/frame-profiler/export)
- [ProfilingManager：平台版本与请求限制](https://developer.android.com/reference/android/os/ProfilingManager)、[系统触发条件](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [Android Studio Profiler：构建选择](https://developer.android.com/studio/profile)、[AGI 单帧分析](https://developer.android.com/agi/frame-trace/frame-profiler)、[heapprofd 采样条件](https://perfetto.dev/docs/data-sources/native-heap-profiler)
- Perfetto：[USB 供电时的电池读数](https://perfetto.dev/docs/data-sources/battery-counters)、[CPU 调度](https://perfetto.dev/docs/data-sources/cpu-scheduling)、[SQL 时间戳](https://perfetto.dev/docs/analysis/perfetto-sql-getting-started)、[线程状态表](https://perfetto.dev/docs/analysis/sql-tables)
- [Android 图形同步：acquire、release 和 present fence](https://source.android.com/docs/core/graphics/sync)
- [Record a system trace](https://developer.android.com/android-performance-analyzer/run)
- [View a system trace](https://developer.android.com/android-performance-analyzer/view)
- [Understand trace data](https://developer.android.com/android-performance-analyzer/view/data)
- [Analyze frame processing times](https://developer.android.com/android-performance-analyzer/analyze/frame-times)
- [Analyze memory efficiency](https://developer.android.com/android-performance-analyzer/analyze/mem-efficiency)
- [Analyze thread scheduling](https://developer.android.com/android-performance-analyzer/analyze/thread-sched)
- [Android Developers Blog: Introducing APA](https://developer.android.com/blog/posts/introducing-android-performance-analyzer-the-next-evolution-in-profiling-for-android)
- [AGI System Profiler: APA recommendation](https://developer.android.com/agi/sys-trace/system-profiler-gui)
- [Battery Historian：维护警告与替代工具](https://developer.android.com/topic/performance/power/battery-historian)
- [Perfetto documentation](https://perfetto.dev/docs/)
- [Android 17 `TraceConfig`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/trace_config.proto)
- Android 17 Perfetto：[traced 进程入口](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/service/)、[服务端缓冲区策略](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/tracing/service/tracing_service_impl.cc#1187)
- Android 17 录制配置：[DataSourceConfig](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/data_source_config.proto#84)、[FtraceConfig](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/ftrace/ftrace_config.proto#23)、[Trace.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Trace.java#495)
- [Android 17 common kernel scheduler tracepoints](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h)

### GAPS 与目标可达性

- GAPS 论文 v3：[GAPS: Targeted Execution of Android Apps via Static Path Reconstruction](https://arxiv.org/abs/2511.23213v3)
- 旧数字对照：[GAPS 论文 v1](https://arxiv.org/abs/2511.23213v1)
- GAPS 公开复现快照：[README](https://anonymous.4open.science/r/GAPS/README.md)、[依赖锁文件](https://anonymous.4open.science/api/repo/GAPS/file/uv.lock)
- GAPS 参数和文件布局：[cli.py](https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/cli.py)、[static/gaps.py](https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/static/gaps.py)
- GAPS 执行器与签名转换：[gaps_run.py](https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/run/gaps_run.py)、[utils.py](https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/run/utils.py)
- [Frida Java bridge 版本说明](https://frida.re/docs/javascript-api/#java)、[uv 依赖锁定与同步](https://docs.astral.sh/uv/concepts/projects/sync/)
- GAPS 路径预算：[path_generation.py](https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/static/path_generation.py)
- PHIL 模型与请求循环：[phil.py](https://anonymous.4open.science/api/repo/GAPS/file/src/gaps/run/phil.py)
- 动态交互库：[AndroidViewClient](https://github.com/dtmilano/AndroidViewClient)
- 动态插桩：[Frida](https://frida.re/)
- 资源反编译：[Apktool](https://apktool.org/)
- DEX 静态分析：[Androguard](https://github.com/androguard/androguard)
- 方法日志插桩：[AndroLog](https://arxiv.org/abs/2404.11223)
- Android trace API：[`android.os.Trace`](https://developer.android.com/reference/android/os/Trace)
- Perfetto Android tracing：[System tracing tutorial](https://perfetto.dev/docs/getting-started/system-tracing)
- Perfetto 应用事件：[ATrace data source](https://perfetto.dev/docs/data-sources/atrace)
- Perfetto 帧判定：[FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- Perfetto 缓冲区语义：[Trace configuration](https://perfetto.dev/docs/concepts/config)
