---
title: 性能指标体系与线上监控
chapter: '16.3'
status: finalized
applicable_versions: Android 8.0 (API 26) - Android 17 (API 37)
last_verified: '2026-12-29'
last_verified_against: AOSP android-17.0.0_r1；Android common kernel android17-6.18-2026-06_r6；Android SDK Platform 37.0 r02；Android vitals、Play Console 和 Perfetto 公开文档；Macrobenchmark 1.4.1、1.5.0 与 JankStats 1.0.0 的源码和 AAR。Java/Kotlin 示例片段在主机上编译通过，未在设备上测量或重放 trace。
confidence: high
last_idle_audit_at: '2026-10-05T22:43:01+08:00'
last_rework_at: '2026-12-26T17:39:01+08:00'
last_body_apply_at: '2026-12-29T11:17:53+08:00'
sources:
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/view/FrameMetrics.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/native/libs/gui/Surface.cpp
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/app/ApplicationExitInfo.java
- type: aosp
  tag: android-17.0.0_r1
  path: system/memory/lmkd/lmkd.cpp
- type: aosp
  tag: android-17.0.0_r1
  path: hardware/interfaces/power/stats/aidl/android/hardware/power/stats/EnergyMeasurement.aidl
- type: aosp
  tag: android-17.0.0_r1
  path: hardware/interfaces/power/stats/aidl/android/hardware/power/stats/EnergyConsumerResult.aidl
- type: kernel
  tag: android17-6.18-2026-06_r6
  path: Documentation/accounting/psi.rst
- type: official
  path: developer.android.com/google/play/vitals
- type: official
  path: developer.android.com/google/play/vitals/render
- type: official
  path: developer.android.com/topic/performance/vitals/launch-time
- type: official
  path: https://developer.android.com/google/play/vitals/excessive-wakelock
- type: official
  path: support.google.com/googleplay/android-developer/answer/9844486
- type: official
  path: developer.android.com/google/play/vitals/launch-time
- type: official
  path: developer.android.com/google/play/vitals/memory-usage
- type: official
  path: developer.android.com/google/play/vitals/bitmap-memory-usage
- type: official
  path: developer.android.com/develop/background-work/services/fgs/troubleshooting
- type: official
  path: sre.google/workbook/alerting-on-slos/
- type: artifact
  version: Macrobenchmark 1.4.1
  path: dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar
- type: artifact
  version: Macrobenchmark 1.4.1
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1.aar
- type: artifact
  version: Macrobenchmark 1.5.0
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar
- type: artifact
  version: Macrobenchmark 1.5.0
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0.aar
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/benchmark
- type: androidx
  version: androidx-main（2026-12-28 抓取，未固定提交）
  path: https://raw.githubusercontent.com/androidx/androidx/androidx-main/benchmark/benchmark-macro/src/androidTest/java/androidx/benchmark/macro/FrameTimingMetricTest.kt
- type: artifact
  version: JankStats 1.0.0
  path: dl.google.com/dl/android/maven2/androidx/metrics/metrics-performance/1.0.0/metrics-performance-1.0.0-sources.jar
- type: official
  path: developer.android.com/reference/androidx/benchmark/macro/FrameTimingMetric
- type: official
  path: source.android.com/docs/core/perf/lmkd
- type: official
  path: developer.android.com/topic/performance/memory
- type: official
  path: perfetto.dev/docs/data-sources/battery-counters
- type: official
  path: source.android.com/docs/core/power/power-stats-hal
- type: official
  path: https://developer.android.com/topic/performance/monitoring-overview
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: official
  path: https://developer.android.com/topic/performance/jankstats
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationStartInfo
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo.AnrInfo
- type: official
  path: https://developer.android.com/reference/android/app/AnrWarningResult
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/topic/libraries/app-startup
- type: official
  path: https://developer.android.com/topic/performance/vitals/anr
- type: official
  path: https://developer.android.com/games/optimize/vitals/slow-session
- type: official
  path: https://perfetto.dev/docs/instrumentation/tracing-sdk
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/reference/android/view/Window.OnFrameMetricsAvailableListener
- type: official
  path: https://developer.android.com/develop/ui/views/launch/splash-screen
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/18852573#Memory
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: official
  path: https://source.android.com/docs/core/ota/modular-system/profiling
- type: official
  path: https://developer.android.com/reference/android/os/Trace
- type: official
  path: https://developer.android.com/ndk/reference/group/tracing
- type: artifact
  version: JankStats 1.0.0
  path: https://dl.google.com/dl/android/maven2/androidx/metrics/metrics-performance/1.0.0/metrics-performance-1.0.0.aar
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/services/core/java/com/android/server/wm/ActivityMetricsLogger.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/services/core/java/com/android/server/am/AppStartInfoTracker.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/services/core/java/com/android/server/am/ActiveServices.java
- type: aosp
  tag: android-17.0.0_r1
  path: art/runtime/signal_set.h
- type: aosp
  tag: android-17.0.0_r1
  path: art/runtime/signal_catcher.cc
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/services/core/java/com/android/server/am/ProcessErrorStateRecord.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/services/core/java/com/android/server/am/StackTracesDumpHelper.java
- type: aosp
  tag: android-17.0.0_r1
  path: packages/modules/Profiling/framework/java/android/os/ProfilingManager.java
- type: aosp
  tag: android-17.0.0_r1
  path: packages/modules/Profiling/framework/java/android/os/ProfilingTrigger.java
- type: aosp
  tag: android-17.0.0_r1
  path: packages/modules/Profiling/service/java/com/android/os/profiling/ProfilingService.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/app/ActivityManager.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/app/ApplicationStartInfo.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/app/AnrWarningResult.java
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger.Builder
- type: official
  path: https://developer.android.com/studio/profile/power-profiler
- type: official
  path: https://developer.android.com/blog/posts/raising-the-bar-on-battery-performance-excessive-partial-wake-locks-metric-is-now-out-of-beta
tags:
  - metrics
  - monitoring
  - apm
  - framemetrics
  - jankstats
  - anr
  - startup
  - production
section: '16.3'
related_chapters:
- '7.1'
- '7.2'
- '8.1'
- '8.2'
- '9.1'
- '10.1'
- '11.1'
- '16.1'
- '9.2'
- '15.1'
- '15.6'
- '15.10'
- '16.6'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch16-methodology/03-metrics.md
- src/part3-tools/ch16-methodology/05-online-monitoring.md
---

# 性能指标体系与线上监控

同一次滚动，`FrameMetrics` 可能显示某帧超出窗口预算，JankStats 却给出 `isJank = false`。先别急着查哪边算错了：前者可以拿整帧耗时和预算比较，后者用的是 UI 耗时和可配置的阈值。要比较两块看板，得先弄清楚各自量了什么、哪些样本进了分母。

## 指标定义、分位数与场景基线

### 指标合同

“启动耗时”“掉帧率”“OOM（Out of Memory，内存分配失败）率”都只是名字；名字相同、定义不同，两块看板上的数字可能是两回事。团队要拿到可比较的数据，就得把事件、分母、统计窗口和排除条件一并定义。

每个长期指标至少包含以下字段：

| 字段 | 需要写清楚的内容 |
|---|---|
| 用户场景 | 哪个 CUJ（Critical User Journey，关键用户旅程）、页面或业务动作 |
| 起点/终点 | 由哪个事件或时间戳定义 |
| 观测单位 | frame（单帧）、launch（一次启动）、operation（一次业务操作）、session（一次使用会话）、user-device-day（同一用户在同一设备上的一个活跃日）等 |
| 数值单位 | ns（纳秒）、ms（毫秒）、byte（字节）、uWs（微瓦秒）、次数或比例 |
| 分子/分母 | 哪些事件进入计算，哪些事件被排除 |
| 统计窗口 | 单次运行、小时、天、发布周期或 28 天 |
| 聚合方法 | count（计数）、sum（总和）、mean（均值）、P50/P90/P99（分位数）、比例、直方图或 sketch（可合并的近似分布摘要） |
| 维度 | App/Android 版本、设备、刷新率、场景、启动类型、网络等 |
| 采样方法 | 采样概率、稳定抽样键、丢弃规则和权重 |
| 数据源版本 | Android、SDK、Benchmark/Perfetto、schema（字段结构）与采集配置 |
| 负责人 | 谁解释异常、谁维护埋点、谁批准口径变化 |

这里的“合同”指一份可审查、可复现的指标定义。比如，把点击延迟的终点从“App 提交帧”改成“系统呈现这一帧”，即使上报字段没变，测量区间也变了。每次修改指标定义，我们都要更新 schema 版本，按新旧定义分别统计，避免把两组数据拼成一条趋势线。


### 指标的四种职责
同一个数字，回答的问题不同，承担的职责就不同。我们按它回答的问题，把指标分成四类：

| 类型 | 用途 | 示例 |
|---|---|---|
| 用户结果指标 | 描述用户是否顺利完成操作 | TTFD、click-to-display、播放首帧、搜索结果可见时间 |
| 健康指标 | 观察线上影响范围 | user-perceived ANR/crash、slow startup、excessive wake lock |
| 门禁指标 | 判断候选版本是否允许发布 | 固定 CUJ 的 Macrobenchmark 分布、内存峰值、功耗区间 |
| 诊断指标 | 解释为何回退 | thread state、frame overrun、Binder latency、RSS/heap、energy consumer |

先看用户结果指标：TTFD（Time to Full Display）由 App 报告主要内容完成，click-to-display 量的是从选定的点击起点到选定的显示终点的延迟。是否可交互，还要写成可验证的业务条件。健康指标里的 user-perceived 是具体平台算法给出的分类，说的是这个算法判定出来的那类事件；ANR、slow startup 和 excessive wake lock 则各有各的事件与分母。

再看另外两类。门禁指标用的 Macrobenchmark（跨进程测量完整用户流程的 Jetpack 基准测试库）在真实设备上跑完整用户流程，产出用于发布判断的分布。诊断指标负责解释为什么回退，保留 thread state（线程运行或等待状态）、frame overrun（帧超出时限的时间）、Binder（Android 跨进程调用机制） latency（跨进程调用延迟）、RSS/heap（进程驻留内存/堆内存）和 energy consumer（逻辑耗能单元）这类归因线索。它们回答的是：线程当时处于什么状态、一次跨进程调用延迟多少、内存落在哪、耗能算到哪个单元。

同一数值可以承担不同职责，但合同通常不同。Play 的 bad-behavior threshold（平台定义的不良行为阈值）是平台画的一条外部健康线；App 团队仍要另定更严、更贴合自身用户场景的发布目标。


### 流畅性指标
流畅性这一节，我们把几个容易混在一起的量拆开看：FPS、Play 报表里的慢帧与冻结帧、FrameMetrics 的分项和 Macrobenchmark 的帧指标，它们各自量的是不同的一段。

#### FPS（Frames Per Second，每秒帧数）

FPS 表示单位时间内实际呈现或生成的帧数。我们定义这个指标时，先注明量的是哪一层：

- App 生产帧；
- SurfaceFlinger（负责合成图层并把画面送往显示设备的系统服务）呈现帧；
- 游戏 session 的实际 frame rate；
- 采样窗口内的平均值。

高 FPS 说明这段时间产出帧多；每一帧稳不稳，要另看分布：少量长帧会被较长窗口的平均值稀释，静止页面主动少出帧也可能是正确的节能行为。所以我们把 FPS 留给持续动画和游戏吞吐；普通 UI 的回归，更适合结合 frame deadline（平台分配给该帧的完成时限）、jank 比例（错过显示节奏的卡顿帧占比）和场景状态一起看。

#### Android Vitals 的 slow/frozen rendering

当前 Android Vitals 对使用 View/Canvas UI Toolkit（Android 传统 View/Canvas 界面渲染体系）的应用记录：

- slow frame：官方当前页面定义为渲染时间超过 16 ms；
- frozen frame：渲染时间超过 700 ms。

同一帧可以同时满足两个条件，别把两类帧数相加。Play Console 的 “Impacted sessions” 还要再算一层：慢帧占比超过 50%，或冻结帧占比超过 0.1%，才分别计入相应的受影响日会话。看板显示的是受影响日会话占比，和直接把所有帧放在一起算出来的慢帧率不同。直接用 Vulkan、OpenGL 或游戏引擎自绘的主画面不在这套统计里，游戏另看 Slow Sessions。

16 ms 同样只是这组报表定义里的数字。到了 90 Hz、120 Hz 和可变刷新率的设备上，要判断一帧有没有错过平台预测的帧窗口，就结合 FrameTimeline 或 frame overrun 来看，并核对目标 Layer、token、prediction 与实际完成范围。


#### FrameMetrics

`FrameMetrics` 从 API 24 起提供窗口帧耗时。`TOTAL_DURATION` 从 API 24 可读，`GPU_DURATION` 和 `DEADLINE` 从 API 31 可读。API 36 新增的 `FRAME_TIMELINE_VSYNC_ID` 用来关联 HWUI 帧与合成器的时间线。`getMetric()` 还会检查 `Flags.jankApi()`；字段不可用时返回 `-1`，不要拿它配对。

使用 `Window.OnFrameMetricsAvailableListener` 时，我们要跟着记录：

- `dropCountSinceLastInvocation`，即两次回调间丢失的报告数。回调太慢会漏报，这个数我们单独记作报告丢失量，和掉帧数分开统计；
- `FIRST_DRAW_FRAME` 标记的窗口新布局首绘。它通常不计入动画卡顿率，要和普通交互帧分开；
- 页面/CUJ 与刷新率；
- API level，因为部分字段在较新版本才存在；
- 指标对应哪个 `Window`；`SurfaceView`、独立渲染 surface（独立的图形缓冲区目标）或游戏引擎的输出需另核对。

两个字段都有效时，`TOTAL_DURATION - DEADLINE` 为正表示超出预算，为负表示还有余量，等于 0 表示恰好用完。缺失或无效的样本我们单独归为一组，按缺失处理。这组数只描述 App 窗口，判断实际呈现还要查 SurfaceFlinger 和显示设备。

#### Macrobenchmark FrameTimingMetric

同一段滚动，Macrobenchmark 统计的帧数也可能和窗口回调次数不同。以 `benchmark-macro:1.4.1` 的 `FrameTimingMetric` 为例，先看它从 trace 里挑了哪些帧：

- `frameOverrunMs`：API 31+ 可用。`FrameTimingQuery` 取 actual 和 RenderThread 两个切片中更晚的结束时刻，减去 expected 切片的结束时刻，再把纳秒换成毫秒。正值超期，负值有余量。这个区间和窗口的 `TOTAL_DURATION - DEADLINE` 并不相同；
- `frameDurationCpuMs`：从 UI 线程的 `doFrame` 切片开始，算到匹配的 RenderThread 切片结束。这是一段经过时间，中间可能夹着等待；我们把它和两个线程的 Running 时长之和、线程 CPU 计时器的读数分开看；
- `frameCount`：满足该版本查询与帧匹配条件的帧数；窗口内全部实际呈现帧的计数要另外做。

官方文档建议在可用时优先用 `frameOverrunMs` 检测回归，因为它更适合高刷和可变刷新率。`frameCount` 也要一起看：去掉大量不必要的轻量帧后，剩余帧的分位数可能变差。先检查样本构成，再用工作量和功耗数据验证收益。

<!-- gracker-diagram: ch16-03-04-benchmark-frame-interval -->
![Macrobenchmark帧指标的固定实现](../../assets/diagrams/ch16/ch16-03-04-benchmark-frame-interval.png)

图：固定 1.4.1 用 UI/RT 匹配区间计算生产时间，并结合 expected/actual 判断 overrun。frameDurationCpuMs 是经过时间，和 sched Running 之和是两个量；frameCount 只计通过该版匹配条件的帧。

看板上找不到 `frameOverrunMs`，先看采集 trace 的设备版本，再对照基准测试的原始输出。API 30 及以下不输出这一项。API 31 起，1.4.1 先按帧 ID 匹配 UI 和 RenderThread 切片，再找覆盖 UI 切片中点的 actual。它还要求 `actual.ts < ui.ts + 50_000`（单位为纳秒），最后用 actual 的帧 ID 找 expected。

查询正常执行时，某一帧没配齐四个切片，就跳过这一帧，`frameCount` 也不计它。但如果已经找到了 UI 和 RenderThread 切片，目标进程的 actual 或 expected 却有一类为空，查询就会报错。切片缺少帧 ID 也会报错。先查 trace，别给看板补一个 0。

如果原始输出里有值，看板却没收进来，再查指标名。`FrameTimingMetric` 的 API 参考页把双参数构造器标为 1.4.0 加入，但 1.4.1 的源码和 AAR 里都只有无参构造器，指标名不带后缀。

截至 2026-12-29，稳定版 1.5.0 提供了这个重载，但它仍标有 `@ExperimentalMetricApi`，Kotlin 调用方需要显式启用。`processNameSuffix` 拼在目标包名后面，用来选进程；`metricNameSuffix` 拼在指标名后面，省略时默认把进程后缀里的 `:` 换成 `_`。从 1.4.1 升到 1.5.0 时，`benchmark-macro` AAR 的最低 API 要求也从 23 变成了 24。换版本时记得重新核对查询和帧匹配规则。

以 2026-12-28 的 `androidx-main` 开发分支快照为例，`FrameTimingMetricTest` 的两个用例都读 `api31_scroll.perfetto-trace`，把 `CaptureInfo.apiLevel` 设为 31，再检查 `getMeasurements()` 返回的指标名。默认的 `FrameTimingMetric()` 输出上面三个名字。指定 `processNameSuffix = ""`、`metricNameSuffix = "App"` 时，目标进程没变，测试期望的名字变成了 `frameCountApp`、`frameDurationCpuMsApp` 和 `frameOverrunMsApp`。[来源: FrameTimingMetricTest.kt 第 63–130、143–157 行][26-帧指标测试补取]

两个用例都把这份 trace 的预期帧数设为 96。这里容易看漏的是 `assertMeasurementValues()` 里的 `take(10)`：测试只取 `frameDurationCpuMs` 和 `frameOverrunMs` 各自的前 10 个值，按顺序与对应的预期值比较。要判断整段滚动的逐帧结果是否一致，就得用同一份 trace，按两种配置下的指标名分别取出完整序列再比。[来源: FrameTimingMetricTest.kt 第 34–59、77–87、119–183 行][26-帧指标测试补取]

#### Frame Time 分位数与 jank rate

P50（中位数）、P90、P99 分别是第 50、90、99 百分位数。很多帧耗时相同时，不高于 P90 的样本可能超过 90%。小样本的结果还取决于怎么选取或插值。比较分位数之前，先确认两边的算法一致，样本也来自同一份合同：

- 同一 CUJ 与页面状态；
- 相同刷新率或按刷新率分桶，也就是分组后分别统计；
- 相同 App/Android 版本和设备档位；
- 相同 first draw、动画、滚动或静止帧类型；
- 相同丢帧与采样规则。

P99 上升时，先对照中位数和原始分布，看看是整体都变慢了，还是只有尾部变慢。高分位需要足够样本支撑，样本很少时直接保留全部观测值反而更诚实。

jank rate 的分子可以是 `frameOverrunMs > 0` 的帧数、JankStats 判为 `isJank` 的帧数、FrameTimeline 标注了指定 jank type 的帧数，或超过业务阈值的帧数。分子不同，指标就分开命名。JankStats 附带的页面、滚动等状态用来分组排查，不参与时长比较。

### 响应速度指标

响应速度这一节，我们先看 TTID 和 TTFD，再看自定义的 Click-to-Display。

#### TTID（Time to Initial Display，首次画面显示时间）

TTID 量的是从系统收到启动请求到 App 第一帧显示的时间。

Cold 启动从头创建进程和 Activity。Warm 启动只走 Cold 启动的一部分，可能复用进程并重建 Activity，也可能借助 saved instance state（已保存的界面状态）重建进程和 Activity。Hot 启动把仍驻留内存的 Activity 带回前台，内存被回收后也可能重建少量对象。所以我们要按启动类型把 TTID 的起点写清楚，一律写成“进程创建到首帧”会出错。

Android Framework 自动报告 TTID。Play 统计用户触发的 Activity 启动，同一天从同一系统状态多次启动，会记录当天的最大耗时。客户端若每次启动都上报，即使起止点一致，算出的分布也可能不同。

| Android vitals 启动专题页的慢启动阈值（2026-12-29） | TTID |
|---|---:|
| Cold | ≥ 5 s |
| Warm | ≥ 2 s |
| Hot | ≥ 1.5 s |

Play Console 帮助页在启动报表的 “Impacted sessions” 下把热启动阈值写成了 ≥ 1 s，和上表的 ≥ 1.5 s 不同。复核具体报表时，先确认它采用的阈值和统计窗口，别套用上表反推受影响会话数。项目内部预算应更严格，并绑定设备档位、构建、编译模式和分位数。

#### TTFD

TTFD 覆盖 TTID 以及首帧之后异步加载的主要内容，终点由 App 调用 `reportFullyDrawn()` 标记；App 不调用这个 API，就没有可用的 TTFD。

如果系统还没测到首帧，App 就调用了 `reportFullyDrawn()`，系统报告的 TTFD 会与 TTID 相同。两条曲线重合时，先查调用时机，别据此认定首帧就能用。首帧之后也要等主要内容完成、用户能交互再报告，别把非首屏工作算进来。把这个条件写进指标合同，UI 或导航改版后再复核。

TTID 与 TTFD 我们要分开看：TTID 适合观察系统启动、Application/Activity 创建和首帧，TTFD 则能覆盖首帧之后的首屏数据、图片与业务准备。

#### Click-to-Display

Click-to-display（点击到画面可见的延迟）是自定义的端到端指标，两端都必须写明：

- 起点可选 input reader（系统从触摸设备读取输入）、input dispatch（系统把输入分发给目标窗口）、App 收到事件或业务点击回调；
- 终点可选 App 提交帧的时刻、SurfaceFlinger 记录的实际呈现时间（present），或外部光学传感器检测到屏幕变化的时刻。选 present 时，先核对时间戳是否有效、是否对应目标帧。

软件 Trace 通常只看得到触控控制器之后、面板 scanout（逐行扫描点亮像素）之前的那一段，两头的物理延迟都在它之外。跨版本比较时，起止层级要固定：“点击回调到 App 提交帧”和“手指接触到屏幕发光”是两项指标。统一的 100 ms/200 ms 阈值，我们只在有公开依据时才写。


### 稳定性指标
稳定性指标看上去只是一个比率，但分母是谁，决定了它回答的是哪个问题。这一节我们先看 Play 怎么定义分母，再看内部看板该保留什么，以及退出记录能补充什么。

#### Android Vitals 的分母

Play Console 的 ANR/crash rate 按 daily active users（每日活跃用户）归一化：一个单位表示某一天在某台设备上使用 App 的独立用户，可跨多个 session。同一用户当天用了两台设备，贡献两个单位；同一设备当天换了多个用户，Play 仍只计一个单位。次数、受影响用户比例、受影响 session 比例是三种不同的分母。

下表只列 Play 手机应用的两项稳定性阈值（2026-12-29）。Wear OS 按手表型号另设阈值，partial wake lock 和内存也各有各的定义：

| 手机稳定性指标 | Overall | Per phone model |
|---|---:|---:|
| User-perceived ANR rate | ≥ 0.47% | ≥ 8% |
| User-perceived crash rate | ≥ 1.09% | ≥ 8% |

Play 的 user-perceived ANR rate 当前只计入 `input dispatching timed out`。Service、Broadcast 等其他系统 ANR 仍要单独监控。前台服务故障既有 ANR，也有异常退出，按系统记录分类。Play 的总体 ANR 与内部 watchdog 候选同样要分开统计。

Play 通常用最近 28 天的数据评估这两项稳定性指标，遇到异常尖峰可能提前采取措施。样本限于同意共享使用情况和诊断数据的用户、认证设备以及通过 Google Play 安装的 App。为保护隐私，样本不足时不展示报告。

<!-- gracker-diagram: ch16-03-06-play-population-denominators -->
![Play稳定性的人群与分母](../../assets/diagrams/ch16/ch16-03-06-play-population-denominators.png)

图：Play 先限定可观测人群，再按日活用户设备单位计算稳定性，并用滚动窗口评估。user-perceived ANR 当前只计输入分发超时；手机阈值与手表不同，退出事件率和它也是两回事，要并列对照。

#### Crash/ANR 内部指标

我们自己的内部看板应同时保留：

- 受影响 user-device-day 比例；
- 受影响 session 比例；
- 事件次数与重复事件用户；
- error/ANR cluster（按相似堆栈或特征聚合的问题组）；
- App/Android 版本、设备型号、进程与前后台状态；
- 采样率和缺失率。

Crash 与 ANR 的分母必须分别记录。一次 session 发生多次同类错误时，事件率会上升，受影响 session 率只记一次；两者回答的问题不同。

#### ApplicationExitInfo

API 30 起，后续启动时可以调用 `ActivityManager.getHistoricalProcessExitReasons(packageName, pid, maxNum)` 查近期退出记录。包名传 `null` 会匹配调用方 UID 下的所有包，查其他 UID 的包需要 `DUMP` 权限。使用 `BIND_EXTERNAL_SERVICE` 时，外部服务进程也可能出现在记录里。归因前先核对进程名、PID 和退出时间，再看 `ApplicationExitInfo` 的退出原因、退出码或信号、进程重要级、内存采样和可选的 trace：

- 先查 `ActivityManager.isLowMemoryKillReportSupported()`。在不支持 `REASON_LOW_MEMORY` 的设备上，低内存终止会记作 `REASON_SIGNALED`，`getStatus()` 返回 `SIGKILL`。反过来，单凭 `SIGKILL` 还认定不了低内存终止；
- `getPss()` 和 `getRss()` 返回最后一次采样值，单位为 kB，来不及采样时返回 0。它们是最后一次采样的占用，退出那一刻的峰值是另一个量。`getTimestamp()` 是退出时的 Unix 时间戳，单位为毫秒，和启动记录里的单调时钟值属于两个时间域，直接相减得到的是错值；
- `getTraceInputStream()` 只在系统保存了对应 trace 或 tombstone（native crash 的系统诊断记录）时可用。trace 位于独立的全局环形缓冲区，可能被其他 App 的新记录覆盖；
- 历史记录本身也由环形缓冲区保留，只适合当补充诊断，而非无损事件日志；

我们在内部可以把 exit reason 率分成 ANR、Java/native crash、low memory、excessive resource、user requested 等类别。LMK（Low Memory Kill，系统在内存压力下结束进程）、OOM 和 crash 的成因不同，合并成一个“内存崩溃率”会掩盖差异。

<!-- gracker-diagram: ch16-03-07-exit-evidence-lifecycle -->
![退出历史怎样补充诊断](../../assets/diagrams/ch16/ch16-03-07-exit-evidence-lifecycle.png)

图：下次运行读取保留的退出记录，按 reason、现场时间和可用 artifact 补充诊断。历史记录和 artifact 都会被覆盖。内存值是最近一次采样，和死亡瞬间的峰值是两回事。恢复后的 ANR 也可能附在其他退出记录上。

### 内存指标
内存指标有好几个名字相近的量，各自覆盖的范围不同。我们先把 PSS、RSS、Java heap 和 native heap 放在一起对照：

#### PSS 与 RSS

| 指标 | 含义 | 适合用途 | 限制 |
|---|---|---|---|
| PSS | 私有驻留页 + 按共享者比例分摊的共享驻留页 | 进程占用归因、场景前后快照 | 采集有成本；受共享页和采样时点影响 |
| RSS | 进程全部 resident page（当前驻留在物理内存中的页），共享页按完整大小计入 | 时间趋势、reclaim/LMK 前后对照 | 跨进程相加会重复计算共享页 |
| Java heap | ART（Android Runtime）管理的对象堆 | 分配速率、GC（Garbage Collection，垃圾回收）、存活对象与 heap 趋势 | 不包含完整 native、graphics、mmap 与共享内存 |
| Native heap | native allocator（C/C++ 内存分配器）管理的分配 | JNI（Java 与 native 代码的调用接口）/C++ 分配与泄漏诊断 | 不等同于进程所有 native、mmap（内存映射）、GPU 内存 |

为什么占用更大的进程还在，另一个却被 lmkd（低内存终止守护进程）杀了？先查当时的内存压力和 `oom_score_adj`。`find_and_kill_process()` 从高到低扫描符合条件的 adj 档位，到了同一档，才按策略从队尾选，或由 `proc_get_heaviest()` 选占用最大的进程。后者比较多个候选时，读 `/proc/<pid>/statm` 的 RSS 页数，能读到 `dmabuf_pss` 时再折成页数加上去。所以这条路径上参与比较的是 RSS 加上可选的 dmabuf 页数，排序依据里没有进程总 PSS；事后拿退出记录里的 PSS/RSS 快照去还原选择顺序，同样还原不出来。

#### Play 的匿名内存与 Bitmap 指标

Play Console 详情页默认展示 28 天汇总，也可切到 7 天。判定是否超标时，两项内存指标都看滚动 7 天内每天的 P90，一周各天分别算；把整周样本合成一个 P90 是另一种算法，和这里的判定规则不同。

- Anonymous RSS + Swap 从 Android 13（API 33）起统计，合计匿名驻留页与已换出的匿名页。按应用或游戏类别、设备 RAM 档位和进程状态查阈值。缓存状态只供诊断。总 RSS、PSS 和 Java heap 要另外看。
- Bitmap memory usage 从 Android 16（API 36）起统计。按进程状态查阈值，各 RAM 档位的应用和游戏共用一套标准。前台只供诊断，缓存状态则有阈值。

上面的起始版本来自两项指标各自的 Android vitals 专题页。Google Play 内存政策预告适用于手机和平板，列出的生效日是 2027 年 2 月 15 日，届时超标可能影响商店可见度和发布权限。预告的 FAQ 把两项指标合写为 Android 16+，与匿名内存专题页的起始版本不一致。查报表时按指标核对设备覆盖，别把能看到数据直接当成政策已生效。内部场景预算仍由项目制定。

#### PSI 与系统压力

Android common kernel `android17-6.18-2026-06_r6` 的 PSI（Pressure Stall Information，资源压力停顿信息）文档定义了 CPU、memory、I/O 的 `some`/`full` 两类停顿：

- `some` 表示至少部分任务因该资源停顿；
- `full` 表示所有非 idle 任务同时停顿。系统级 CPU 的 `full` 没有定义，为兼容旧接口才报告 0，这个 0 只是占位，CPU 争用它说明不了。

PSI 描述任务因资源不足而停顿的比例和累计时间。它既可读系统级 `/proc/pressure/*`，也可读 cgroup2 范围的 pressure 文件；读到哪个范围，就把作用域记成哪个范围。单个 App 占了多少内存，是 PSS/RSS 这类占用指标回答的问题。我们可以把 App 占用、对应范围 PSI、reclaim 和 lmkd 事件放到同一时间轴上对照；对照给出的是相关性线索，因果结论还需要单独验证。


#### Java heap 与 GC

用 `Runtime.getRuntime()` 取得 `runtime`，`runtime.totalMemory() - runtime.freeMemory()` 只能估算当前 Java 堆已用空间。查当前虚拟机可用的最大堆空间看 `runtime.maxMemory()`。`ActivityManager.getMemoryClass()` 给的是设备上单个应用的近似内存档位，申请了 `largeHeap` 时另看 `getLargeMemoryClass()`。别用固定的 MB 数代替跨设备实测。

GC 次数本身说明不了性能好坏，要结合暂停时间、分配速率、帧/响应窗口和存活对象看。大量并发 GC 可能对主线程影响很小，一次短的 stop-the-world（暂停相关 App 线程）也可能恰好跨过 frame deadline。

#### OOM、native allocation（分配）failure 与 LMK

我们建议拆为三类：

| 类别 | 典型证据 | 推荐分母 |
|---|---|---|
| Java OOM | <code>Out<wbr>Of<wbr>Memory<wbr>Error</code> crash cluster | session 或 user-device-day |
| Native allocation failure | tombstone、abort message（进程主动终止时留下的原因）、allocator/driver 日志 | session 或进程启动 |
| LMK/low-memory exit | <code>Application<wbr>Exit<wbr>Info</code>、lmkd 事件 | session、进程启动或返回前台次数 |

分母要与产品问题对应。若关注“切回 App 后被重启”，返回前台次数可能比总 session 更有解释力。


### 功耗指标
功耗这一节我们先看电量消耗率，再看能量计数怎样换算成功率，最后是 Active/Idle 基线与 wake lock。

#### Battery drain rate

长时观察可以看每小时电量下降了多少个百分点，但充放电状态、温度、电池健康度和系统平滑算法都会影响曲线。短时实验优先看设备提供的累计能量计数、硬件电源轨（Power Rails）或 Energy Consumer（逻辑耗能单元），也可以用外部功耗仪。ODPM（On Device Power Rails Monitor）按电源轨提供设备级读数，同一时段其他进程的活动也会算进去。

若能读取累计能量，平均功率可由同一 counter（随时间变化的数值）的窗口差分计算：

> average power = Δenergy / Δtime

当 Δenergy 使用 uWs、Δtime 使用秒时，结果单位就是微瓦，记作 uW；若时间差用毫秒，则 `average power (uW) = Δenergy (uWs) × 1000 / Δtime (ms)`。

Power Stats 的 AIDL（Android Interface Definition Language，Android 接口定义语言）中，`EnergyMeasurement` 记录 `durationMs` 时段内累积的 `energyUWs`，并带 `timestampMs`；`EnergyConsumerResult` 记录从开机起累计的 `energyUWs`，另有 `timestampMs` 与可选的 UID attribution（按 UID 归因），没有 `durationMs`。时间戳来自 `CLOCK_BOOTTIME`；能量单位为 microwatt-seconds（uWs，微瓦秒）。

对 `EnergyConsumerResult` 这类累计 counter，我们要先取同一设备、同次开机、同一 consumer ID 的差值，再用同源时间换算功率；counter reset（重置）、wrap（回绕）、缺失和设备不支持都要显式处理。Power Rails 与 Energy Consumer 可描述重叠的能量，存在重叠时直接相加会重复计量；整机或逻辑单元能量里能算给 App 的部分，按 UID attribution 核对覆盖范围后再定。

<!-- gracker-diagram: ch16-03-10-energy-counter-power -->
![累计能量怎样换算平均功率](../../assets/diagrams/ch16/ch16-03-10-energy-counter-power.png)

图：同设备、同次开机和同 ID 取累计能量与同源时间差，处理计数异常后再换算平均功率。uWs 除秒为 uW；rail 与 consumer 可重叠；整机能量中能算给 App 的部分，要核对 UID 归因覆盖范围后再定。

#### Active/Idle power

Active 与 Idle 要由项目定义场景：前台静止、后台同步、息屏待机、音频播放和导航各有各的 idle 基线。我们做实验时至少固定：

- 屏幕亮度、刷新率和显示内容；
- 网络类型与信号；
- 充电状态、电池温度和 thermal state（系统热状态）；
- 设备/App 版本与后台进程；
- 场景时长、预热和统计窗口。

Perfetto 的电池计数器和电源轨数据源从 Android 10 起提供，还需要设备有相应硬件。Android Studio 的 Power Profiler 文档把 ODPM 支持范围限定在运行 Android 10 及以上版本的 Pixel 6 和后续 Pixel 机型。换设备时，先核对能读到哪些电源轨。Power Rails 与 Energy Consumer 的可用项、命名和精度取决于设备和 HAL（硬件抽象层）实现。CPU 频率只能提供活动背景，换算不出 App 的精确功耗。

#### Excessive partial wake locks

Partial wake lock（局部唤醒锁）允许屏幕关闭，同时让 CPU 保持可运行，避免系统进入 suspend。锁还在，App 却未必一直在执行。按 Android vitals 过量唤醒锁专题页的定义，统计的是 App 位于后台或运行前台服务期间持有的非豁免 partial wake lock：

- 24 小时内合计达到 2 小时或更多，session 被标记为 excessive；
- 最近 28 天内，所有设备合计超过 5% 的 App sessions 命中时，可能影响 Play 可见度；
- 豁免针对音频、定位及 JobScheduler 用户发起任务等指定 API 创建的锁。App 正在播放音频或定位，这个事实本身不足以把它自行申请的锁算作豁免；豁免与否，还是按上面那条 API 条件来核对。

Play Console 帮助页仍有标着 beta 的旧版电池会话统计规则。Android 官方已宣布这项指标结束测试，旧报表的分母和上面的规则是两套算法，复核时分开看。排查时，从看板里的非豁免锁名入手，在 App 里记录调用方和持有区间，看看有没有更合适的调度 API。

<!-- gracker-diagram: ch16-03-11-wake-lock-reporting -->
![唤醒锁持有、会话分类与健康率](../../assets/diagrams/ch16/ch16-03-11-wake-lock-reporting.png)

图：先按官方规则累计非豁免 partial wake lock，再按其 session 分母与 28 天窗口解释过量比例。后台或 FGS 持有、官方豁免与 session 分母的算法都要保留；它让 CPU 保持可运行，App 的工作未必一直在执行。

### 线上与线下怎样配合

线上和线下各自能回答什么，我们先并排对照：

| 维度 | 线下实验 | 线上监控 |
|---|---|---|
| 目标 | 复现、归因、验证改动 | 发现趋势、影响范围和设备长尾 |
| 条件 | 可控制设备、构建、thermal、网络 | 环境复杂，存在采样与选择偏差 |
| 数据 | Trace（系统时间线记录）、调用栈、逐次观测 | 聚合分布、cluster、少量上下文 |
| 优势 | 因果验证能力强 | 覆盖版本与设备群 |
| 限制 | 样本小，代表性有限 | 难以直接给出代码根因 |

线上出现异常时，我们先把它归到一个可复现的分群——版本、设备、Android、场景、网络和状态——线下再按这个分群搭建实验；修复之后，用同一套实验和线上分群一起验证。

### 聚合规则

聚合这一步，我们先看跨分片的分位数怎么合并，再看均值与分位数怎么分工、采样率与误差预算怎么定、维度基数怎么控制。

#### 跨分片的分位数合并

我们把机型 A 的 P90 与机型 B 的 P90 直接平均，得到的只是分位数的均值；每日 P99 的平均值也不是周期 P99。总体分位数应重算原始样本，合并分桶方式和单位一致的计数直方图，或按同一兼容算法合并 t-digest/DDSketch 等分布摘要；采样概率不同时还要保留对应权重。

看板应标明分位数基于 frame、launch、session 还是 user 聚合。高频用户产生更多事件，event-level（按事件） P99 会因此偏向高频用户；user-level（按用户）指标要先在用户内聚合，再在用户间聚合。

#### 均值与分位数的分工

均值适合可加总的成本指标，例如 CPU time、energy、bytes 和基础设施成本。对长尾敏感的交互延迟，我们要同时提供分位数、超阈值比例和样本量。我们也不把“永远不用均值”写成规则。

#### 采样率与误差预算

“高频事件采 1%—10%、启动 100%”这类固定建议缺少业务、样本量和隐私背景。采样设计本身应记录：

- 稳定抽样键，例如对经过隐私审查的用户或设备固定标识做哈希，避免一次 session 内忽采忽不采；
- 每条数据的采样概率或权重；
- 分层抽样策略，也就是为低端机、低版本和小流量场景单独保留样本；
- 客户端丢弃、限流和上传失败；
- 指标要求的最小样本与误差范围。

异常触发采样会改变分布。若慢事件更容易被上传，我们必须在合同里注明，这批数据要和均匀采样的数据分开来看。


#### 维度与基数

维度基数指一个字段可能出现的不同取值数量。常用维度包括 App/Android 版本、设备型号、SoC（System on Chip，系统级芯片）、内存档位、刷新率、页面、CUJ、启动类型和网络。用户 ID、完整 URL、自由文本和堆栈的取值数量过大，我们不当它们是时序标签，它们可以进入受控日志或 cluster 系统。

### Android Vitals 的位置

Android Vitals 由系统采集，App 无需为此再集成一个监控 SDK；数据仍只来自允许共享 usage/diagnostics（使用情况和诊断数据）的用户、认证设备和通过 Google Play 安装的 App。它提供：

- core vitals 与 bad-behavior thresholds；
- 版本、Android、设备、形态和地区等分群；
- slow startup、rendering、battery、crash/ANR 等数据；
- Play Developer Reporting API。

团队还需要自建业务 CUJ、非 Play 渠道、特定设备实验和详细上下文。两套数据我们要通过版本与场景关联，避免把分母不同的比例放进同一图表。

### 自定义业务指标

定义“信息流刷新完成”“视频首帧”“搜索结果可见”等指标时，逐项回答：

1. 用户动作从哪个事件开始？
2. 终点是数据返回、UI 提交、屏幕 present，还是可交互？
3. 取消、失败、缓存命中、后台恢复怎样计入？
4. 超时样本是否保留？若只记录成功，会产生幸存者偏差，也就是失败样本消失后，留下的数据显得过于乐观。
5. 跨进程/跨设备时钟怎样对齐？
6. 一个 session 多次操作如何聚合？
7. 采样和隐私规则是什么？
8. 指标变化后由谁启动 Trace、日志或回滚流程？

自定义指标应尽量落到用户可见终点，同时保留网络、解析、业务、UI、present 等诊断阶段。用户结果与内部阶段分开命名。

### 指标定义常见误区

#### “FPS 高就代表流畅”

平均 FPS 会隐藏长帧；静止页面低 FPS 也可能符合设计。结合 deadline、jank 比例、分位数和 CUJ。

#### “TTID 快就代表启动完成”

TTID 只到首帧。主要内容和交互准备要由 TTFD 或业务指标覆盖。

#### “Play 阈值可以直接当门禁”

Play 阈值用于平台健康评估，且可能更新。内部预算需要绑定用户旅程、设备、构建和统计分布。

#### “PSS、RSS、Java heap 可以互换”

三者的页分摊、覆盖范围和采集时点不同。趋势图和预算必须标明具体指标。

#### “P99 可以跨天求平均”

要还原总体分位数，得回到原始样本或兼容的分布摘要，并保留样本量和采样权重。

#### “只记录成功操作”

如果最慢的一批操作超时后不再上报，剩下的样本会让延迟看起来更短。成功率与延迟应成对观察。

## 采样、聚合、告警与版本归因

新版本的卡顿率降了，先查新旧版本覆盖的机型、场景和时间窗口是否一致，再看帧回调有没有漏报。采集端丢了多少样本，也得跟着性能指标一起上报。

### 线下测试与线上监控的分工

Perfetto（Android 系统时间线分析工具）、Macrobenchmark 和稳定的实验环境适合回答“某条路径为什么慢”；线上监控回答另一组问题：问题出现在哪些版本、机型和业务场景，波及多少用户，修复后是否回到基线。两类工作用的材料不同，在排障流程里的位置也不同。

实验室很难完整复制线上设备的组合：SoC、GPU 驱动、内存容量、温控状态、刷新率、厂商调度策略、网络质量和用户数据规模都会改变结果。测试用例还受预设路径约束；线上用户可能从通知、分享链接、桌面小组件或恢复任务进入应用，启动和渲染路径随之改变。

一套可维护的监控系统需要完成四件事：

1. 用有明确语义的事件记录现象；
2. 为事件附上页面、交互、版本和设备上下文；
3. 用稳定分母与采样概率计算总体指标；
4. 把异常样本关联到 trace、退出记录或实验复现。

帧回调、启动埋点或 ANR watchdog（定期探测主线程是否响应的监视线程）只能提供局部信号。这些信号未经统一定义时，容易被误称为“掉帧”“冷启动”或“系统 ANR”，统计结果也就失去了可比性。

### 监控系统的三个层次
按开销和用途，我们把监控系统拆成三层：

| <span style="white-space: nowrap">层次</span> | 产物 | 适合的实现 |
|---|---|---|
| <span style="white-space: nowrap">信号层</span> | 帧、启动、主线程停顿、进程退出等事件 | `JankStats`、`FrameMetrics`、<code>Application<wbr>Start<wbr>Info</code>、<code>Application<wbr>Exit<wbr>Info</code>、业务埋点 |
| <span style="white-space: nowrap">证据层</span> | 异常前后的栈、trace、breadcrumb（按时间保留的近期关键事件）和资源状态 | 本地环形缓冲区、<code>Profiling<wbr>Manager</code>、Perfetto SDK、受控实验 |
| <span style="white-space: nowrap">分析层</span> | 分位数、比率、分群、回归检测和样本回查 | Android Vitals、第三方 APM（Application Performance Monitoring，应用性能监控）、自建数据系统 |

信号层应保持低开销，证据层按预算触发，分析层负责分母、采样校正和数据完整性。本地环形缓冲区只保留固定容量的最新记录，写满后覆盖最旧内容，适合保存异常前的有限上下文。

三层分开之后，客户端可以独立调整采样，服务端也能识别每条记录来自系统判定、库的启发式判定，还是业务规则。

<!-- gracker-diagram: ch16-03-13-three-monitoring-layers -->
![信号、证据与分析的分工](../../assets/diagrams/ch16/ch16-03-13-three-monitoring-layers.png)

图：轻量信号记录事件，有限证据解释异常，分析层负责分母、分群与版本比较。信号来源要区分系统、库启发式和业务规则；聚合曲线给的是汇总结果，完整现场要回到信号与证据层里去找。

#### 事件协议与字段设计

事件协议里说的 schema，指的是事件字段结构及其版本约定。我们要求每类事件至少携带以下字段：

| 字段 | 作用 |
|---|---|
| <code>event_<wbr>schema_<wbr>version</code> | 标记字段结构与算法版本，支持协议演进 |
| `app_version`、`build_id` | 定位发布回归 |
| `session_id`、<code>process_<wbr>start_<wbr>id</code> | 区分会话与进程 |
| `scene`、`interaction` | 关联页面和用户操作 |
| `source`、<code>classification</code> | 标明系统结果或启发式结果 |
| `timebase`、`timestamp`、`duration` | 防止混用 wall clock（日历时间）、uptime（不含深度休眠的开机时长）与 elapsed realtime（包含深度休眠的开机时长） |
| <code>sample_<wbr>probability</code> | 服务端计算抽样权重 |
| `device`、`os`、`display_mode` | 支持机型、版本和刷新率分群 |

时间字段要多留心。同一时长的起点与终点必须来自同一时间域，或先有可验证的转换。我们还要记录单调时钟是否包含深度休眠；`ApplicationStartInfo` 的时间戳为 CLOCK_MONOTONIC 纳秒，与 `elapsedRealtime()` 的 CLOCK_BOOTTIME 值分属不同时间域，直接相减得到的是错值。自然日和发布时间用 wall clock，跨设备即使用 UTC 也要计入校时误差；各自的本地单调时间戳仅在本设备内有序，跨设备排序要先完成时钟换算。


### 帧监控的观测对象

“FPS”“慢帧”“错过 deadline”描述的是不同现象，我们先分清楚：

- FPS 是一段时间内呈现帧数量与时间的比值；
- 慢帧是应用或系统定义的帧耗时分类；
- deadline miss 表示一帧没有在系统给定的完成时限内完成；
- 用户可见卡顿还受缓冲、SurfaceFlinger 和重复呈现影响。

应用侧 API 能看到窗口或 View 渲染的一部分信息。要判断一帧是否按期呈现、卡在 App、RenderThread（承担部分渲染工作的线程）、GPU 还是合成阶段，就要回到 FrameTimeline 和渲染流水线分析，参见 §2.3、§7.1 和 §8.1。

#### Choreographer.FrameCallback：VSync（显示垂直同步） 邻近信号

`Choreographer` 负责按显示刷新节奏组织界面工作。`FrameCallback.doFrame(frameTimeNanos)` 提供该帧使用的调整后帧时间，我们拿它观察帧节奏；回调实际进入 CPU 的时刻、原始硬件 VSync 到达时间是另外的量，这里读不到。在主线程取得 Choreographer 并持续注册回调后，就能观察这个 Looper 的帧回调节奏：

```java
Choreographer.FrameCallback callback = new Choreographer.FrameCallback() {
    private long previousVsyncNanos;

    @Override
    public void doFrame(long frameTimeNanos) {
        if (previousVsyncNanos != 0L) {
            vsyncIntervalHistogram.record(frameTimeNanos - previousVsyncNanos);
        }
        previousVsyncNanos = frameTimeNanos;
        Choreographer.getInstance().postFrameCallback(this);
    }
};

Choreographer.getInstance().postFrameCallback(callback);
```

这里仅用 `frameTimeNanos` 观察帧间隔，不用它推进动画。晚帧会使调整后的时间戳向前跳。回调是一次性的，因此在 `doFrame()` 中重新注册。示例假设 `vsyncIntervalHistogram.record()` 有界且轻量；停止监控或页面退出时，在同一 Choreographer 上调用 `removeFrameCallback(callback)`。除必要采样和计数外的工作放到后台线程。

这个信号有三条限制：

- 回调持续到达，应用未必持续产出新 buffer（图形缓冲区）。没有 UI 更新时，回调仍可按 VSync 执行；
- 相邻 `frameTimeNanos` 的差值，读不出某一帧的 CPU、GPU 或端到端呈现耗时；
- 固定用 16.67 ms 判断卡顿会忽略 90 Hz、120 Hz、动态刷新率和 App 向系统提交的期望帧率。

因此 FrameCallback 适合当主线程节奏探针或低版本兼容信号，单独把它当“用户实际 FPS”的权威来源是不可靠的。

<!-- gracker-diagram: ch16-03-15-framecallback-probe -->
![FrameCallback是节奏探针](../../assets/diagrams/ch16/ch16-03-15-framecallback-probe.png)

图：在正确的 Looper 上注册一次性回调，记录调整后的帧时间差，按需续订，并在停止监控时移除。回调到了，窗口未必有新 buffer，也未必已经 present；时间参数和回调上 CPU 的时刻是两个量，GPU 耗时也不在它的读数里。

#### FrameMetrics：窗口内的帧耗时分项

Android 7（API 24）加入 `Window.OnFrameMetricsAvailableListener`。硬件加速窗口完成一帧后，监听器可以读取公开的 `FrameMetrics` 指标：

| 指标 | 解释 | 版本边界 |
|---|---|---|
| <code>UNKNOWN_<wbr>DELAY_<wbr>DURATION</code> | 等待 UI 线程开始处理这一帧的时间（预期 VSync 到输入处理开始） | API 24+ |
| <code>INPUT_<wbr>HANDLING_<wbr>DURATION</code> | 输入处理阶段 | API 24+ |
| <code>ANIMATION_<wbr>DURATION</code> | 动画回调阶段 | API 24+ |
| <code>LAYOUT_<wbr>MEASURE_<wbr>DURATION</code> | measure/layout 阶段 | API 24+ |
| `DRAW_DURATION` | UI 线程记录绘制命令阶段 | API 24+ |
| `SYNC_DURATION` | UI 线程与 RenderThread 同步阶段 | API 24+ |
| <code>COMMAND_<wbr>ISSUE_<wbr>DURATION</code> | RenderThread 向图形驱动提交命令的阶段 | API 24+ |
| <code>SWAP_<wbr>BUFFERS_<wbr>DURATION</code> | 交换图形缓冲区的阶段 | API 24+ |
| <code>TOTAL_<wbr>DURATION</code> | 从 intended VSync 到 frame completed 的经过时间，分项可能重叠 | API 24+ |
| <code>FIRST_<wbr>DRAW_<wbr>FRAME</code> | 是否为窗口新布局的首绘帧 | API 24+ |
| `GPU_DURATION` | GPU 完成该帧工作的时长 | API 31+ |
| `DEADLINE` | 系统分配给该帧的完成预算 | API 31+ |

表里有两项要结合计量方式来读。`COMMAND_ISSUE_DURATION` 长表示该阶段的经过时间较长，要拆开线程执行和阻塞再看；它按经过时间计量，纯 CPU 指令时间只是其中一部分。`TOTAL_DURATION` 由帧起止时间戳求差，部分分项并行，表内 duration 直接相加会重复计入重叠部分。API 31+ 再结合 `GPU_DURATION`；这些窗口指标覆盖的是应用窗口这一段，SurfaceFlinger、HWC 与光学显示的完整链路要另行核对。

API 31 起，先排除耗时无效或预算非正的样本，再按下面的规则统计窗口帧：

```text
hit_deadline = TOTAL_DURATION < DEADLINE
miss_deadline = TOTAL_DURATION >= DEADLINE
```

`FrameMetrics` 文档用严格小于描述命中。这里把等于预算的帧归到未命中一侧，是我们选择的统计规则。对照 `frameOverrunMs > 0` 时，除了测量区间不同，还要注意后者不包含零值。

API 24—30 没有公开 `DEADLINE`。`1 / display.refreshRate` 只能给出当前显示模式的名义周期：它和系统给某帧的精确预算是两个量，也顾及不到刷新率切换与不同流水线深度。低版本上，我们可以保留“超过名义周期”这个独立指标，字段名里写清它是估算值。

回调在注册时传入的 `Handler` 所在线程执行。系统会复用 `FrameMetrics` 对象。要异步处理，就在回调里读出必需字段，或用 `new FrameMetrics(frameMetrics)` 复制一份。序列化、压缩、落盘和网络发送留给工作线程。对照 `dropCountSinceLastInvocation` 查漏报，避免把回调积压误读为性能改善。停止采集时，在原窗口调用 `removeOnFrameMetricsAvailableListener(listener)` 移除监听器。


#### JankStats：启发式分类加 UI 状态

JankStats 是 Jetpack 的界面卡顿监控库，以窗口为监控单元。这里固定使用 `metrics-performance:1.0.0`，发布的 AAR 要求至少 API 23。API 23 使用 `OnPreDrawListener`，API 24 起使用 `FrameMetrics`。它增加了两项工程能力：

- 根据平台可用信息进行可配置的 jank 判定；
- 通过 `PerformanceMetricsState` 把页面和交互状态附到帧记录中。

下面是组件内的代码片段。等 `window.peekDecorView()` 非空后，再在 UI 线程创建这个组件，别把这两个属性直接放在 Activity 构造阶段初始化。回调只复制当前帧的数据，随后交给有界缓冲区。`FrameData` 会被复用，原对象不要交给异步任务：

```kotlin
private val jankStats = JankStats.createAndTrack(window) { frame ->
    val sample = FrameSample(
        startNanos = frame.frameStartNanos,
        uiDurationNanos = frame.frameDurationUiNanos,
        isJank = frame.isJank,
        states = frame.states.map { StateSample(it.key, it.value) }
    )
    frameBuffer.tryAdd(sample)
}

private val stateHolder =
    PerformanceMetricsState.getHolderForHierarchy(window.decorView)

fun onFeedScrollStarted() {
    stateHolder.state?.putState("scene", "home_feed")
    stateHolder.state?.putState("interaction", "scroll")
}
```

`FrameSample`、`StateSample` 和 `frameBuffer` 是我们项目里自己定义的数据结构。缓冲区要有容量上限和丢弃计数；状态值用低基数枚举，也就是只允许少量固定取值，商品 ID、URL 或用户输入这类自由取值留在聚合维度之外。

滚动结束时调用 `stateHolder.state?.removeState("interaction")`，离开页面时移除 `scene`，否则后续帧还会带着旧标签。停止监控时在 UI 线程把 `jankStats.isTrackingEnabled` 设为 `false`。API 23 在主线程回调，API 24 起在接收 FrameMetrics 的线程回调。两个分支都要尽快返回，示例中的对象构造和 `map` 仍有分配成本，要按实际采样量测开销。

回到开头那一帧。API 31 起，JankStats 1.0.0 把等待 UI 线程、输入、动画、布局测量、绘制和同步这六项时长相加，得到 UI 耗时。只有它超过 `DEADLINE` 乘以 `jankHeuristicMultiplier`（默认 2）时，`isJank` 才为真。`frameOverrunNanos` 却直接取 `TOTAL_DURATION - DEADLINE`。整帧超预算，UI 耗时仍可能没到启发式阈值。

`frameDurationCpuNanos` 在 API 24—30 直接取 `TOTAL_DURATION`，API 31 起取 `TOTAL_DURATION - GPU_DURATION + SWAP_BUFFERS_DURATION`。两种算法都建立在帧耗时字段上，线程处于 Running 状态的时间总和是另一个量。

两边的帧数也未必相同。API 26 起，JankStats 1.0.0 会把上一条记录的起点加上 UI 耗时，算出 `prevEnd`，再取它和当前帧 `INTENDED_VSYNC_TIMESTAMP` 中较晚的一个作为 `frameStartNanos`。如果这个起点早于监听器加入时间，或与上一条记录的起点相同，库就跳过这次报告。按时间戳对不上帧时，先核对这两步，别直接把差额算成漏报。服务端仍要保留原始时长、算法版本和阈值配置，区分平台观测值与库的启发式分类。


#### View 渲染与游戏渲染

FrameMetrics、JankStats 以及 Android Vitals 的慢帧/冻结帧统计，面向的都是使用 View/Canvas UI Toolkit 的窗口；直接用 OpenGL、Vulkan、Unity 或 Unreal 渲染的主画面不在该套 Vitals 渲染统计范围内，要另看为游戏提供的 Slow Sessions。

Google Play 只在 Android 9 及以上设备为游戏采集 Slow Sessions（慢会话）数据。它用 SurfaceFlinger 看到的应用表面相邻帧间隔估算帧率，覆盖 OpenGL、Vulkan 与 Android UI Toolkit。游戏运行满一分钟后才开始监控。按 20 FPS 的规则，一次会话中超过 25% 的帧呈现间隔达到 50 ms 或更长，就算慢会话。另有一套 34 ms/30 FPS 的规则。

应用若同时包含普通 View 页面和游戏 surface，我们要分别定义两套指标与分母；View 帧时长和游戏 session FPS 各看各的趋势图。

### 启动监控：TTID、TTFD 与业务可用时间

我们先把区间定义清楚，TTID 与 TTFD 的定义见前文“响应速度指标”一节：

| 指标 | 起点 | 终点 | 回答的问题 |
|---|---|---|---|
| TTID | 系统启动请求 | 第一帧完成 | 用户何时看到初始画面 |
| TTFD | 系统启动请求 | <code>report<wbr>Fully<wbr>Drawn()</code> | 应用声明何时完成延后加载 |
| 业务可用时间 | 已定义的启动入口 | 业务状态满足条件 | 某个页面何时可操作或展示目标内容 |

Android 12 起，系统 `SplashScreen` 在冷启动和温启动时先于 App 首帧出现，热启动时不显示。TTID 仍以 App 首帧为终点，这一帧可能只是 App 自己的过渡页。TTFD 依赖 App 在合适时机调用 `reportFullyDrawn()`；业务可用时间由产品语义决定。三者可以同时采集，字段名与终点语义必须分开。

冷、温、热启动也应保存系统返回的分类（cold/warm/hot 的定义见前文“响应速度指标 > TTID”）。三类启动各有各的分布，分开比较。

#### API 35+：ApplicationStartInfo 是系统启动记录

Android 15（API 35）加入 `ApplicationStartInfo`。一条记录对应一次应用启动，未必创建了新进程。要观察当前启动，尽早调用 `ActivityManager.addApplicationStartInfoCompletionListener()`。首帧绘制完成后，系统通过指定的 executor 交付记录。监听器最多触发一次，触发后自动移除。启动时刻要从记录里读，别用回调到达时间代替。

首帧已经画完才注册，还能拿到这次启动的记录吗？`ActivityManager` 文档说会立即回调，但在 `android-17.0.0_r1` 中，`AppStartInfoTracker.addStartInfoCompleteListener()` 只按 UID 保存监听器。通知发生在写入首帧时间戳时，注册路径没有回查已完成的记录。

晚注册时，主动调用 `getHistoricalProcessStartReasons(maxNum)` 查近期记录，别一直等回调。两条路径都收到数据时，按进程和启动时间核对、去重。不再等回调时，用原来的监听器调用 `removeApplicationStartInfoCompletionListener(listener)`。

`getStartupTimestamps()` 返回单调时钟下的纳秒时间戳。记录可包含：

- `START_TIMESTAMP_LAUNCH`；
- `START_TIMESTAMP_FORK`；
- `START_TIMESTAMP_APPLICATION_ONCREATE`；
- `START_TIMESTAMP_BIND_APPLICATION`；
- `START_TIMESTAMP_FIRST_FRAME`；
- `START_TIMESTAMP_FULLY_DRAWN`；
- 初始 RenderThread 帧和 SurfaceFlinger 完成合成的时间戳。

各字段是否存在取决于启动状态和路径。完成监听器在第一帧时触发，不会等待 `reportFullyDrawn()`；需要 TTFD 时，应在调用 `reportFullyDrawn()` 后再查历史记录。`getStartType()` 在首帧完成状态下给出 cold、warm 或 hot。`getReason()` 能区分 launcher、push、service、broadcast 等启动原因；API 36 加入的 `getStartComponent()` 则区分 Activity、Service、BroadcastReceiver 和 ContentProvider 组件类型。

在后台线程接收回调。历史记录容量有限，还可能包含未完成的启动。先按进程、启动入口和时间核对目标记录，再在同一条记录内做差，得到以纳秒为单位的启动区间：

```text
first_frame_ns = START_TIMESTAMP_FIRST_FRAME - START_TIMESTAMP_LAUNCH
fully_drawn_ns = START_TIMESTAMP_FULLY_DRAWN - START_TIMESTAMP_LAUNCH
```

这两个差值反映启动记录中的首帧和 fully drawn 时间。遇到提前报告时，系统日志会采用首帧耗时，而启动记录用的是系统处理报告时的时间戳，所以两处数值可能对不上，核对时各按各的定义来读。缺少任一端就记作“未观测到”，保持缺失，不补零，也不拼接客户端 wall clock。Android 16（Baklava）及以下的 Service 启动可能给出不准确的 `START_TIMESTAMP_LAUNCH`。Activity 看板从 API 36 起按 `getStartComponent()` 过滤；API 35 只能结合启动原因等信息筛选，确认不了的样本单列。

#### API 24—34：手动埋点的区间拆分

`Process.getStartUptimeMillis()` 从 API 24 可用，可以当进程启动的单调时钟起算点。它早于 App 代码，但标记的是进程启动时间，替代不了系统收到 Activity launch 请求的时刻；`Application.attachBaseContext()` 更晚，只能说明 App 代码已经开始执行。

`Activity.onWindowFocusChanged()` 同样当不了 TTID：窗口可能多次获得焦点，焦点到达与首帧呈现之间先后不定。拿它定义某项业务交互指标可以，事件名就按它的实际含义来起。

低版本的线上数据，我们可以拆成以下区间：

- process start → `Application.onCreate()`；
- `Application.onCreate()` → 首个 Activity 的 `onCreate()`；
- 页面创建 → 首个内容绘制回调；
- 页面创建 → 业务可用条件；
- 入口 → `reportFullyDrawn()`。

这些区间有助于把问题定位到初始化、数据或 UI 阶段，但完整复制不出系统定义的 TTID。跨版本看板我们要标明 source，避免把 API 35+ 系统时间戳与低版本客户端近似值放进同一条序列。

#### Jetpack App Startup 的职责

Jetpack App Startup 用单个 `InitializationProvider` 发现并运行各个 `Initializer`，按 `dependencies()` 声明的依赖安排顺序。要延迟初始化，先禁用目标组件的自动初始化，再通过 `AppInitializer` 手动初始化。App Startup 负责组织初始化，不会自动生成 TTID、TTFD 或各组件的耗时报告。

我们接入 App Startup 后，可以围绕每个 initializer 增加 `android.os.Trace` 切片和轻量计时，再用 Macrobenchmark 与线上启动记录核对收益。初始化顺序、主线程约束和依赖关系仍要按库文档处理；把多个 provider 迁移到 App Startup 能省多少毫秒，要测了才知道。


### ANR 监控：预警、系统判定与退出记录

输入分发、Broadcast、Service 执行、JobService 和 ContentProvider 等路径各有自己的计时起点、预算和完成条件。以 JobService 回调超时为例，目标版本为 Android 13 及以下时，系统静默处理这类 ANR；目标版本为 Android 14 及以上时，系统会明确报告给 App。主线程连续数秒没有处理消息只能说明 Looper 停顿，系统是否判定 ANR 要看系统记录。

前台服务尤其容易分错。`ActiveServices` 里，`shortService` 超时后仍不停止可以触发 ANR。启动后没及时转前台，既有 `serviceForegroundTimeoutANR()` 路径，也有服务被拆除时通过 `serviceForegroundCrash()` 抛出 `ForegroundServiceDidNotStartInTimeException` 的路径。所以看到 `did not then call Service.startForeground()`，我们还得查 ANR 记录和崩溃栈，按记录里的事实归类；这句日志本身分不出是哪条路径。

我们建议线上事件至少分成三类：

| 分类 | 来源 | 能说明什么 |
|---|---|---|
| <code>main_<wbr>looper_<wbr>stall_<wbr>candidate</code> | watchdog | 主线程探针在预算内未执行 |
| `anr_warning` | API 37 <code>Anr<wbr>Warning<wbr>Result</code> | 系统认为当前路径接近 ANR timeout |
| <code>process_<wbr>exit_<wbr>anr</code> | <code>Application<wbr>Exit<wbr>Info.<wbr>REASON_<wbr>ANR</code> | 历史记录显示进程因 ANR 被终止 |

Android Vitals 另有一套统计分母和用户感知分类。客户端记录、进程退出历史和 Play 指标要并列展示，各自回答各自的问题。

#### Watchdog：主 Looper 停顿候选

watchdog 在后台线程中向主 `Handler` 投递序号，等待主线程确认。超过我们项目定义的预算后，它可以保存：

- 连续未确认时长；
- 主线程栈；
- 当前页面和交互；
- 最近消息、锁等待或业务 breadcrumb；
- CPU、内存和前后台状态的轻量快照。

预算使用 `SystemClock.uptimeMillis()` 或 `elapsedRealtime()`，起点与终点保持同源。探针间隔、判定预算、重复事件合并窗口和设备休眠时如何计时都要进入 schema。系统冻结、调试器暂停、设备休眠和严重 CPU 饥饿（主线程长期抢不到运行时间）都会影响结果，所以服务端分类名称应保留 `candidate`（候选事件）。

watchdog 在 API 30 以下仍有诊断价值，高版本也能捕获应用恢复且未退出的长停顿。它给的是应用侧现场，与系统 ANR 之间没有一一对应关系。

#### API 30+：ApplicationExitInfo 在后续进程读取退出历史

进程重新启动后，可调用 `ActivityManager.getHistoricalProcessExitReasons()` 读取 `ApplicationExitInfo`。`REASON_ANR` 表示该进程因 ANR 被系统终止。记录还带时间、PID（进程 ID）、importance 和 PSS/RSS。`getDescription()` 可能返回 `null`，文本格式也可能随设备和系统版本变化，别靠解析它来判定退出原因。

`getTraceInputStream()` 需要按可空结果处理。系统维护的退出记录和 artifact（系统生成的诊断文件）都受环形缓冲区容量限制，旧内容可能被覆盖。ANR 后 App 若恢复运行，后续又因其他原因退出，该条退出记录仍可能附带早先的 ANR trace，因此我们读取 artifact 时应同时保存退出 reason、trace 类型和时间，避免只在 `REASON_ANR` 分支读取。

从 API 31 起，读取 native crash 的退出记录时，`getTraceInputStream()` 可能返回用 protobuf（二进制结构化格式）编码的 tombstone。别把它当成文本格式的 ANR trace 来解析。上传前还要限制大小、清理敏感路径与业务 tag，并记录解析失败。

`ApplicationExitInfo` 只描述退出历史：用户关闭 ANR 对话框、系统终止进程或 App 自行恢复，结果各不相同；它也做不到实时通知当前进程“刚刚发生了所有类型的 ANR”。Android Vitals 的用户感知 ANR 率只统计同意共享诊断数据的 Play 用户，以日活用户为分母，与本地退出记录的事件率是两回事。

#### API 37：ANR 预警与结构化 AnrInfo

Android 17（API 37）新增 `ActivityManager.registerAnrWarningListener()`。系统在 App 接近某条 ANR timeout（判定超时点）时，以尽力而为的方式调用监听器——回调可能没执行，也可能来不及完成工作；官方要求 executor（执行回调的线程调度器）避开主线程。

下面的接入只复制结构化字段与内存中的最近状态。监听器对象需要由组件长期持有，注销时传回同一个对象：

```kotlin
@RequiresApi(37)
fun registerAnrWarning(
    activityManager: ActivityManager,
    executor: Executor
): Consumer<AnrWarningResult> {
    val listener = Consumer<AnrWarningResult> { warning ->
        anrWarningBuffer.tryAdd(
            AnrWarningSample(
                type = warning.anrType,
                id = warning.anrId,
                consumedMillis = warning.consumedMillis,
                timeoutMillis = warning.timeoutMillis,
                description = warning.description,
                breadcrumbs = breadcrumbRing.snapshot()
            )
        )
    }
    activityManager.registerAnrWarningListener(executor, listener)
    return listener
}
```

`AnrWarningSample` 和两个缓冲区是示例自定义类型与对象。注销时调用 `activityManager.unregisterAnrWarningListener(listener)`。`consumedMillis` 用 `uptimeMillis()` 计时，`timeoutMillis` 是总预算。`description` 只供调试和辅助聚类，格式可能变。网络请求、压缩、线程遍历和同步磁盘 IO 都留在回调之外。

即使退出原因是 `REASON_ANR`，API 37 的 `getAnrInfo()` 也可能返回 `null`。例如，`ProcessErrorStateRecord.createAnrInfo()` 需要拿到已超时的计时器，输入分发超时就可能拿不到。此时把结构化信息标为缺失，这次退出仍计入 `process_exit_anr`。

拿到 `AnrInfo` 后，在同一设备、同次开机、同一 App 和进程内，用 ANR 类型和 ID 关联预警与退出，再核对超时预算。API 文档用是否显示对话框解释 `isUserPerceptible()`，但创建记录时传入的是 `!isSilentAnr`。所以这个标记证明不了用户看到了弹窗；Play 的 user-perceived ANR 分类是另一套定义，两者分开对照。只有预警、没有对应退出记录时，可能是应用恢复了、进程还没退出，或记录尚未读到。

<!-- gracker-diagram: ch16-03-19-anr-three-signals -->
![停顿候选、预警与退出历史](../../assets/diagrams/ch16/ch16-03-19-anr-three-signals.png)

图：watchdog、API 37 预警与退出历史分别描述停顿、接近超时和最终退出，按现场键关联。三者之间没有一一对应；warning 尽力而为，getAnrInfo 可空，对话框字段和 Play 用户感知分类是两套定义。

#### FileObserver 监听 traces.txt 的历史方案

早期方案常监听 `/data/anr/traces.txt`。当前的 AOSP 已经不用单一固定文件：`StackTracesDumpHelper` 把目录定义为 `/data/anr`，文件带 `anr_` 与 `temp_anr_` 前缀。普通第三方 App 受文件权限与 SELinux（Android 强制访问控制机制）限制，把该目录当稳定、可读的公开接口是行不通的。

因此：

- 普通应用停用 `FileObserver("/data/anr/traces.txt")` 接入；
- 平台签名应用或系统镜像工具若读取 `/data/anr`，也要按当前文件命名、权限和清理逻辑验证；
- API 30+ 使用 `ApplicationExitInfo` 读取系统公开的退出 artifact；
- API 37 可增加 ANR warning，低版本以 watchdog 记录停顿候选。

这项历史方案我们写在这里，是为了说清该从哪里迁移走；它在 Android 17 上已经算不上可行的应用 API。

#### SIGQUIT 与 ART SignalCatcher 的信号归属

`StackTracesDumpHelper` 通过 `Debug.dumpJavaBacktraceToFileTimeout()` 请求 Java 栈。看 ART 接收 `SIGQUIT` 的一侧，`SignalCatcher` 线程在 `SignalSet::Wait()` 里调用 `sigwaitinfo64()`，收到信号后由 `HandleSigQuit()` 生成线程转储。普通 `sigaction(SIGQUIT, ...)` 没有优先收到信号的保证；修改线程信号掩码、拦截 SignalCatcher 或吞掉信号，还可能破坏系统取栈。

量产应用里，我们把这条路径当作平台实现细节看待，不把 signal hook 当公开 ANR API。强控制环境里的系统组件若要扩展信号采集，需在目标 Android 版本、ART 实现、ABI 与厂商改动上单独验证，并保证原有 dump 流程照常执行。


### 采样：基线样本与诊断样本

高频信号若全部上传，CPU、存储、网络和后端成本都会上去，所以我们要采样；采样设计要同时解决覆盖率与可估计性。

#### 稳定的头部采样

头部采样（head-based sampling）在会话或进程开始时决定是否采集，并在整个采样单元内保持稳定。可对经过隐私审查的匿名 install ID、app version 和采样配置版本做哈希，获得可复现的选择结果。这样能避免同一会话中只留下少量孤立帧，也便于分批调整采样比例。

每条基线记录保存入选概率 `p`。在入选概率已知且大于 0、目标单位可被随机抽中的前提下，可用 `1 / p` 权重估计总体计数；例如 10% 入选概率对应权重 10。会话级抽样按会话入选概率解释其中事件；不同机型或版本有不同概率时分别加权。选择性丢弃、上传失败或未知入选概率影响的是覆盖，这个权重修正不了，报告里要单独给出覆盖与缺失情况。

采样决定我们要在看到性能值之前做出。只采“启动很慢”的会话，估不出慢启动率，因为正常的会话没有进分母。

#### 异常触发的诊断样本

ANR warning、严重主线程停顿、极端启动或用户反馈，都可以触发额外上下文与 artifact 保存。这类按结果触发的诊断样本常称为尾部采样（tail-based sampling），适合定位根因；但它的入选概率依赖事件结果，拿来估计总体发生率或分位数，结果会带偏。

我们建议保留两条逻辑通道：

- `baseline_sample`：稳定概率、可加权，用于趋势和 SLO（Service Level Objective，服务质量目标）；
- `diagnostic_sample`：事件触发，用于聚类、栈与 trace 回查。

服务端展示诊断样本时，应标明“条件样本”，避免把异常集合中的机型占比解释成全体用户占比。

<!-- gracker-diagram: ch16-03-21-baseline-and-diagnostics -->
![概率基线与异常诊断两条通道](../../assets/diagrams/ch16/ch16-03-21-baseline-and-diagnostics.png)

图：基线在看到结果之前做概率入选，异常通道按条件额外保存上下文，两者分别计算和展示。已知非零 p 才支持概率加权；异常集合里的机型占比只代表这个集合，重复进入两通道的事件还需去重。

#### 设备端聚合

逐帧原始事件通常无须全部发送。我们在设备端可以按 session、window、scene 和 display mode（显示模式，如刷新率与分辨率组合）聚合：

- 总帧数、JankStats jank 数、deadline miss 数；
- 帧时长或 overrun（超出 deadline 的时间）的固定桶直方图；
- TTID、TTFD 与业务阶段时长；
- watchdog 候选次数与最长持续时间；
- 本地缓冲、FrameMetrics 回调和上传队列的丢弃计数。

直方图只保留各区间的计数。分桶方式变了，要升级 schema。新旧桶能沿共同边界合成更粗的桶时，先统一单位和边界，再合并计数。若要把一个旧桶拆开，单凭桶内总数推不出两边各有多少样本，只能从原始记录重算，或按版本分开展示。高基数字段按隐私规则留在诊断样本里。


### 聚合：分母、分群与延迟

聚合时我们先定分母：每项指标都要写明分母是谁。常见的几种算法：

| 指标 | 示例分子 | 示例分母 |
|---|---|---|
| Play 用户感知 ANR 率 | 当日发生至少一次目标 ANR 的用户设备日单位 | 当日满足统计条件的活跃用户设备日单位 |
| 会话 ANR 率 | 含目标 ANR 的会话 | 满足统计条件的会话 |
| 帧 deadline miss 率 | miss 的观测帧 | 同一渲染栈下满足统计条件的帧 |
| 慢启动会话率 | 超出目标的启动会话 | 同类型、同入口的启动会话 |
| TTFD 缺失率 | 未观测到有效 TTFD 的目标启动 | 按合同应采集 TTFD 的全部启动 |

事件率、用户率和会话率各答各的问题。一次会话中重复发生十次 ANR，事件率会涨，用户率只记一次。TTFD 分位数只用起止点有效的启动样本计算，旁边同时展示缺失率，否则漏调用 `reportFullyDrawn()` 可能让曲线显得更好。

分群是按版本、设备或场景把总体样本分组。应从可行动维度开始：app version、Android version、device model/SoC、RAM 档位、启动类型、入口、scene、渲染栈和前后台状态。分群样本低于最小有效量时，不触发自动结论。

P50、P90、P95、P99 用于观察分布；均值适合某些可加总成本，长尾则要靠分位数来描述。任何分位数都要附上样本量、覆盖率和采样方式。数据到达可能延迟，Play Vitals 也按日更新，跨系统对比时要等各自窗口稳定。

### 报警：SLO、回归与数据质量

SLO 把我们承诺维持的性能要求写成可检查的数值。可执行的报警通常组合四类条件：

1. 绝对目标：指标超过团队或外部平台定义的 SLO；
2. 相对回归：新版本相对稳定版本、灰度对照或历史同周期恶化；
3. 最小数据量：满足统计条件的用户、会话或帧达到统计要求；
4. 数据健康：覆盖率、延迟、schema 分布和丢弃率正常。

多窗口 burn-rate（错误预算消耗速度）适用于已经定义 good/bad 事件、分母和允许失败比例的 SLI：比较实际坏事件比例与允许比例，同时观察短、长窗口；P99 除以延迟目标得到的比值，和它是两个量。发布告警还需关联 rollout 比例、同分群对照和数据健康；阈值只取自指标合同、当前平台定义或团队 SLO，通用的 P0/P1 数字不在这里另设。

报警事件应附带：

- 指标定义与当前值、基线值；
- 时间窗、样本量、覆盖率和采样概率；
- 受影响最大的可行动分群；
- 对应发布版本、变更记录与负责人；
- 可回查的诊断样本、trace 或 ANR cluster（按相似堆栈或特征聚合的问题组）；
- 数据延迟与完整性状态。

趋势告警要带上可回查的样本链接，否则只会换来一次次人工查询；告警也要做数据健康检查，否则 SDK 关闭、字段缺失或上传故障容易被误读成性能改善。

<!-- gracker-diagram: ch16-03-23-slo-alert-gates -->
![告警先验证数据健康与分母](../../assets/diagrams/ch16/ch16-03-23-slo-alert-gates.png)

图：目标或回归判据结合有效样本、覆盖与发布对照后形成告警，并附带诊断样本和负责人。burn-rate 比的是坏事件比例和允许失败比例；指标变好时，先确认 SDK 仍在正常上报，再当作性能改善。

### ProfilingManager：系统提供的重型诊断

Android 15（API 35）加入 `ProfilingManager`，App 可请求 Java 堆转储、堆剖析、栈采样和系统 trace。官方建议多数场景优先用 AndroidX 封装。直接调用 `requestProfiling()` 时，执行器和监听器要成对传入，或事先成对注册全局监听器。采集可能延迟，连续采集要提前请求，目标区间结束后用 `CancellationSignal` 停止。结果经过脱敏，只包含请求进程的相关信息。

Android 16（API 36）起，App 也能通过 `addProfilingTriggers()` 登记系统事件。下表按公开 SDK 列出 `ProfilingTrigger` 常量，省略共同前缀 `TRIGGER_TYPE_`。`NONE` 只标记非触发式结果。

| 最低版本 | 类型 | 事件和采集方式 |
|---|---|---|
| 36 | `APP_FULLY_DRAWN` | 冷启动调用 `reportFullyDrawn()` 后，截取后台 trace |
| 36 | `ANR` | 系统已识别 ANR，在尝试终止进程前截取后台 trace；进程未必退出 |
| 36.1 | `APP_REQUEST_RUNNING_TRACE` | 先登记此类型，再调用 `requestRunningSystemTrace()` 请求后台快照 |
| 36.1 | `KILL_FORCE_STOP`、`KILL_RECENTS`、`KILL_TASK_MANAGER` | 分别在强行停止、从最近任务移除、从任务管理器停止导致进程被杀时截取后台 trace |
| 37 | `KILL_EXCESSIVE_CPU_USAGE` | 因 CPU 使用过量被终止时截取后台 trace |
| 37 | `OOM` | Java 内存溢出时请求 Java 堆转储，不覆盖 LMK |
| 37 | `ANOMALY`、`APP_COMPAT` | 系统发现异常行为或未来不再支持的行为，产物随事件而异 |
| 37 | `COLD_START` | 冷启动时尽早开启新的系统 trace 和栈采样 |

想查冷启动，先分清两种采集方式。`APP_FULLY_DRAWN` 和 `ANR` 等快照类事件只能截取正在运行的后台 trace，而线上后台采集未必一直开着；事件发生时 trace 没在跑，快照也就不存在。`COLD_START` 则会另启采集，启动采集本身也可能有延迟。它持续到 `reportFullyDrawn()`，App 没调用时默认在 5 秒后停止。缓冲区写满后丢弃新事件，保留启动早期的记录。

收不到 `OOM` 转储时，检查自定义 `Thread.UncaughtExceptionHandler` 是否继续调用原来的默认处理器。截断这条调用链就用不了该触发器，只能另行主动请求。多个共享 UID 的包同时登记 `ANOMALY` 时，部分异常也可能没有产物。

主动请求从 API 35 就能用。Android 16 起，Profiling 是可以独立更新的 Mainline 模块。`addAllProfilingTriggers()` 和 `requestRunningSystemTrace()` 都需要 36.1。先确认 `SDK_INT >= 36`，再用 `SDK_INT_FULL` 和 `Build.VERSION_CODES_FULL.BAKLAVA_1` 判断是否达到 36.1，还要核对设备上的模块能力和功能开关。

注册或按类型移除触发器前，先过滤不支持的类型，再按类型去重。`ProfilingManager` 文档说，同一批里有重复或无效类型时，系统会忽略请求。但别指望整批配置都不生效。在 `android-17.0.0_r1` 中，`ProfilingTrigger.Builder` 遇到无效类型会抛出 `IllegalArgumentException`；到了 `ProfilingService.addProfilingTriggers()`，服务会逐项登记。同一个包和 UID 下，后写入的配置会覆盖同类型的旧配置。

应用或设备重启后，触发器配置还在，回调却要重新注册。每次应用启动完成后，调用 `registerForAllProfilingResults()`，传入后台执行器和全局监听器。系统触发的结果只交给全局监听器。如果采集时进程退出，结果可能留到下次启动才交付。按官方指南，未交付的结果最多保留 7 天。服务从采集开始时算起，重试次数达到上限也会清理结果。

退出采样组或关闭开关时，显式调用 `removeProfilingTriggersByType()` 或 `clearProfilingTriggers()`，只跳过下次注册停不掉旧配置。应用可以按触发器设置冷却时间，系统也有限流，注册成功不保证拿到结果。

线上使用还需设定：

- 每类 trigger 的允许版本、场景与采样率；
- artifact 最大尺寸、保留期限和上传条件；
- 用户数据、路径、线程名、trace tag 与对象内容的隐私审查；
- 无结果、被限流、功能关闭和解析失败的可观测状态；
- 与轻量事件关联的 session、process、ANR ID 或 startup ID。


### 扩展：Perfetto SDK 的适用范围

普通 Android 应用给业务阶段打点，优先用 `androidx.tracing` 或 `android.os.Trace`。后者的同步区间从 API 18 可用，异步区间和计数器从 API 29 可用。已有的 NDK `ATrace_*` 埋点同样能进 Perfetto，同步区间从 API 23 可用，异步区间和计数器从 API 29 可用。用 `android.os.Trace` 或 `ATrace_*` 时，同步区间要在同一线程内配对结束；操作跨线程时，用异步区间，起止两端传入相同的名称和 cookie。

新写的 native C/C++ 代码需要结构化 Track Event 或自定义数据源时，Perfetto 推荐 C SDK（支持 C11 和 C++17）。C ABI 稳定仍是目标，别把它当成已有的兼容性保证。原来的 C++17 SDK 已进入维护模式，不再计划新增功能。已有项目可以继续用，也可以逐步迁移。平台服务用的 `android.tracing.perfetto.DataSource` 不属于普通应用的公开接口。

选好埋点接口后，再看谁控制采集、谁能读回数据。Perfetto SDK 支持两种模式，也能同时启用：

| 模式 | 能力 | 适用场景 |
|---|---|---|
| in-process | 只采当前进程，应用控制 session 和 trace 数据 | 受采样与隐私约束的应用内诊断 |
| system | 连接 `traced`（Perfetto 系统守护进程），将 App 事件与调度、syscall（系统调用）等系统事件放到同一时间线 | 本地调试、实验室和受控测试 |

进程内模式不需要特殊系统权限。系统模式由 `adb shell perfetto` 等外部采集端控制。普通应用能写入自己的事件，读回的范围也限于自己的数据。前面 `ProfilingManager` 交付的是系统脱敏后的结果，和整机 trace 是两回事。

无论我们用哪种方式，都要限制时长、buffer、类别与触发频率。trace tag 不记录账号、URL 参数、文本内容和其他敏感数据。


### 可视化与归因平台
指标采上来之后，我们要有地方看，也要能把异常归到版本和分群上。我们先看 Android Vitals，再看第三方 APM 和自建系统。

#### Android Vitals

Android Vitals 的覆盖范围前文说过：同意共享使用与诊断数据的用户、认证设备、Play 安装的 App，样本量不足时不展示报告。看它的数字时，要记得这层筛选。

它适合提供一套统一的外部参照：

- 用户感知 ANR 率、ANR 率与 cluster；
- 冷、温、热启动 TTID；
- UI Toolkit 应用的慢帧与冻结帧；
- 游戏的 Slow Sessions；
- crash、LMK 和部分电量指标。

当前 Play 的 user-perceived ANR 只计入 `Input dispatching timed out`，分母按日活用户定义。这套定义可能演进，数据字典里要保存外部文档的版本号。bad behavior threshold 统一在前文的指标合同里维护，避免多处复制后出现不一致。

Vitals 的 UI Toolkit 渲染统计不覆盖直接 OpenGL/Vulkan 主画面；游戏应看由 SurfaceFlinger 数据计算的 Slow Sessions。数据按日更新且可能晚到，发布当天的早期结论需要结合覆盖率。

#### 第三方 APM 与自建系统

选择平台时，单看图表数量说明不了什么，我们要核对的是：

- Android 17、动态刷新率与多窗口支持；
- 帧、启动和 ANR 的采集源及算法版本；
- 原始事件、聚合结果和 artifact 的导出能力；
- 国内外网络、离线队列、失败后逐步延长重试间隔的退避策略与流量预算；
- 数据驻留位置、加密、删除和访问审计；
- 自定义 scene、interaction 与发布维度；
- 与 issue、发布灰度和负责人系统的关联。

自建系统通常由客户端 SDK、消息接收、实时流式或定时批量聚合、指标存储、artifact 存储、查询与报警组成。技术选型随组织基础设施变化，本文不绑定固定消息队列或数据库；比起组件名称，schema、分母、采样权重、数据保留和访问权限才是要先固定下来的。

### 平台与客户端的职责

客户端和平台各自管哪一段，我们先分清：

| 客户端 | 平台 |
|---|---|
| 采集平台信号和业务上下文 | 维护指标定义、分母与算法版本 |
| 控制采样、缓冲和上传预算 | 做采样校正、分群与发布对照 |
| 在异常前后保存有限证据 | 管理 SLO、报警、聚类与样本回查 |
| 上报丢弃、限流和功能状态 | 监控覆盖率、延迟与数据完整性 |
| 执行隐私最小化 | 执行访问、保留与删除策略 |

客户端凭一条回调做不了总体判断，平台从缺少现场的聚合曲线也还原不出线程栈。两侧靠版本化事件协议协作，才能把趋势定位到可复现样本。

### 在 Perfetto 中核对线上结论

线上事件要能对应到可打开的线下记录：

- 帧异常：Android 12（API 31）起，在 FrameTimeline 对照 `actual_frame_timeline_slice` 和 `expected_frame_timeline_slice`。先按进程和 `surface_frame_token` 配对，同一 token 对应多个图层时再核对实际切片的 `layer_name`，用 `display_frame_token` 关联 SurfaceFlinger。Perfetto 的 FrameTimeline 指南注明不支持 `SurfaceView`，不要把缺少切片当成没有卡顿；
- 启动异常：从启动请求、进程创建、`bindApplication`（系统把 App 绑定到新进程）、首帧到 `reportFullyDrawn()` 对齐系统与 App 切片；
- ANR：查看主线程运行/睡眠状态、锁等待、Binder 调用、调度延迟以及 `am_anr` 等系统事件；
- 业务阶段：用 `android.os.Trace` 或 ATrace tag（写入系统 Trace 的业务标签）把线上 scene 与 trace slice 对应起来。

我们把这几类材料配合起来看：单看一条客户端帧时长，断言不了 GPU 或 SurfaceFlinger 是瓶颈；单看一条 watchdog 记录，也断言不了系统已经判定 ANR。Perfetto、ANR trace、`ApplicationExitInfo` 和版本对照各自提供自己范围内的材料。

<!-- gracker-diagram: ch16-03-26-monitoring-to-reproduction -->
![线上聚合怎样回到可复查现场](../../assets/diagrams/ch16/ch16-03-26-monitoring-to-reproduction.png)

图：用版本化关联键把线上分群、诊断 artifact、Perfetto 现场和同条件复测连接起来。单条帧时长只覆盖客户端这一段，GPU 或 SurfaceFlinger 的情况要到 Perfetto 现场里看。watchdog 记录的是停顿候选，系统是否判定 ANR 以系统记录为准。聚合结果和现场记录各自保留覆盖范围。

### 接入顺序

1. 写出指标合同，也就是区间、分母、时钟、source、版本和隐私等级组成的可审查定义。
2. 接入低开销基线：JankStats/FrameMetrics、启动记录、退出历史与 watchdog 候选。
3. 建立 scene、interaction、session 和 process 关联。
4. 增加稳定头部采样、设备端聚合、丢弃计数和离线上传。
5. 建立覆盖率、延迟、schema 与采样概率的数据健康面板。
6. 将 SLO、发布对照、最小样本量和多窗口规则接入报警。
7. 为异常样本配置 `ProfilingManager`、in-process trace 或受控复现。
8. 定期用 Perfetto、Macrobenchmark、ANR trace 和 Android Vitals 交叉核对。


### 与其他章节的关系

- §2.3、§7.1、§8.1 解释 Choreographer、FrameTimeline 与图形流水线。
- §7.2 提供卡顿归因步骤。
- §9.2 解释系统 ANR 类型、超时与 trace 分析。
- §15.6 说明自动化测试与 Macrobenchmark 回归门禁。
- §16.6 讨论跨应用测量时的可比性。
- §16.1 将监控、实验、修复、团队责任和发布验收组织成持续流程。

### FAQ

#### 帧监控会不会制造新的卡顿？

开销取决于回调中的工作量和采样覆盖。回调只复制少量字段、更新固定桶并写入有容量上限的内存队列时，风险可控；逐帧分配大对象、输出日志、序列化或同步写盘会改变被测性能。上线前要用 Macrobenchmark、Perfetto 和功耗测试比较开启/关闭监控的差异。

#### API 30+ 还有必要保留 watchdog 吗？

两者记录的事件不同。`ApplicationExitInfo` 在后续进程提供退出记录，watchdog 能在当前进程记录主 Looper 长停顿，包括恢复且未退出的样本。可以同时保留，但字段和看板要区分 `candidate` 与 `REASON_ANR`。

#### API 37 的 ANR warning 能阻止 ANR 吗？

不保证能阻止。回调按尽力而为执行，可能没被调用，也可能来不及完成。它适合复制已经在内存里的诊断上下文；业务修复还是要消除主线程阻塞、超时组件或资源争用。

#### 采样率提高后，指标一定更可信么？

更大的随机样本通常降低抽样误差，但修不好选择偏差、错误分母、字段缺失和算法变化。采样概率、覆盖分群与数据健康，比单一百分比更能说明数据可不可信。

#### 第三方 APM 能否覆盖业务指标？

它能提供通用信号和平台能力。首屏目标内容可用、下单链路某阶段完成等业务终点仍需应用定义。自定义指标也要沿用同一套时钟、采样、schema 和隐私规则。

### 常见误区

- 用 FrameCallback 次数计算“实际呈现 FPS”，忽略窗口是否产出新 buffer。
- 在 API 24—30 用名义刷新周期冒充 FrameMetrics 的精确 `DEADLINE`。
- 异步持有 JankStats 的 `FrameData`，忽略对象会被下一帧重用。
- 用 `onWindowFocusChanged()` 作为 TTID，或把 `attachBaseContext()` 当作系统 launch 起点。
- 把 App Startup 描述成启动监控库。
- 把 watchdog 的主线程停顿候选计入系统 ANR 率。
- 普通应用监听 `/data/anr/traces.txt`。
- hook SIGQUIT 后影响 ART SignalCatcher 的系统取栈。
- 用异常触发样本计算总体发生率。
- 改变采样率、jank 算法或分桶方式，却不升级 schema。
- 把 View 渲染指标用于 OpenGL/Vulkan 游戏主画面。
- 报警只有阈值，没有样本量、覆盖率和发布对照。

## 参考资料

### 指标与平台计量

- [Android Developers：Android vitals](https://developer.android.com/google/play/vitals)
- [Play Console Help：Monitor your app's technical quality](https://support.google.com/googleplay/android-developer/answer/9844486)
- [Android Developers：Slow rendering](https://developer.android.com/google/play/vitals/render)
- [Android Developers：App startup time](https://developer.android.com/topic/performance/vitals/launch-time)
- [Android Developers：Splash screens](https://developer.android.com/develop/ui/views/launch/splash-screen)
- [Android Developers：Excessive partial wake locks](https://developer.android.com/google/play/vitals/excessive-wakelock)
- [AndroidX Benchmark：FrameTimingMetric](https://developer.android.com/reference/androidx/benchmark/macro/FrameTimingMetric)
- [AndroidX Benchmark：FrameTimingMetricTest.kt（androidx-main，2026-12-28 读取）][26-帧指标测试补取]
- [Android API：ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [AOSP android-17.0.0_r1：FrameMetrics.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/FrameMetrics.java)
- [AOSP android-17.0.0_r1：ApplicationExitInfo.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java)
- [AOSP android-17.0.0_r1：lmkd.cpp](https://android.googlesource.com/platform/system/memory/lmkd/+/refs/tags/android-17.0.0_r1/lmkd.cpp)
- [AOSP android-17.0.0_r1：EnergyMeasurement.aidl](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/EnergyMeasurement.aidl)
- [AOSP android-17.0.0_r1：EnergyConsumerResult.aidl](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/EnergyConsumerResult.aidl)
- [Android common kernel android17-6.18-2026-06_r6：PSI](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/accounting/psi.rst)
- [AOSP：Low memory killer daemon](https://source.android.com/docs/core/perf/lmkd)
- [Perfetto：Battery counters and power rails](https://perfetto.dev/docs/data-sources/battery-counters)
- [AOSP：Power Stats HAL](https://source.android.com/docs/core/power/power-stats-hal)
- [Android Developers：Manage your app's memory](https://developer.android.com/topic/performance/memory)
- [Android Developers：Battery Historian](https://developer.android.com/topic/performance/power/battery-historian)
- [Android Studio：Power Profiler 的设备支持和 ODPM 归因范围](https://developer.android.com/studio/profile/power-profiler)
- [Android Developers：Excessive partial wake locks 结束 beta 的公告](https://developer.android.com/blog/posts/raising-the-bar-on-battery-performance-excessive-partial-wake-locks-metric-is-now-out-of-beta)

- [Play：手机启动 TTID 报表阈值](https://developer.android.com/google/play/vitals/launch-time)
- [Play：匿名 RSS + Swap](https://developer.android.com/google/play/vitals/memory-usage)
- [Play：Bitmap memory usage](https://developer.android.com/google/play/vitals/bitmap-memory-usage)
- [Play：内存政策预告与适用时间](https://support.google.com/googleplay/android-developer/answer/18852573#Memory)
- [Android Developers：RSS 与 PSS](https://developer.android.com/topic/performance/memory-management)
- [Prometheus：直方图和分位数的合并](https://prometheus.io/docs/practices/histograms/)
- [Penn State STAT 506 §3.3：不等概率抽样与总体计数估计](https://online.stat.psu.edu/stat506/Lesson03#the-horvitz-thompson-estimator)
- [Android Developers：FGS 故障分类](https://developer.android.com/develop/background-work/services/fgs/troubleshooting)
- [Google SRE：基于 SLO 的告警](https://sre.google/workbook/alerting-on-slos/)
- [AndroidX Benchmark 发布记录](https://developer.android.com/jetpack/androidx/releases/benchmark)
- Macrobenchmark 1.4.1：[源码包](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar) · [AAR](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1.aar)
- Macrobenchmark 1.5.0：[源码包](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar) · [AAR](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0.aar)
- [固定 JankStats 1.0.0 源码包](https://dl.google.com/dl/android/maven2/androidx/metrics/metrics-performance/1.0.0/metrics-performance-1.0.0-sources.jar)

[26-帧指标测试补取]: https://raw.githubusercontent.com/androidx/androidx/androidx-main/benchmark/benchmark-macro/src/androidTest/java/androidx/benchmark/macro/FrameTimingMetricTest.kt

### Android 17 源码索引

- `frameworks/base/core/java/android/view/Choreographer.java`
- `frameworks/base/core/java/android/view/Window.java`
- `frameworks/base/core/java/android/app/ActivityManager.java`
- `frameworks/base/core/java/android/app/ApplicationStartInfo.java`
- `frameworks/base/core/java/android/app/AnrWarningResult.java`
- `frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java`
- `frameworks/base/services/core/java/com/android/server/wm/ActivityMetricsLogger.java`
- `frameworks/base/services/core/java/com/android/server/am/AppStartInfoTracker.java`
- `frameworks/base/services/core/java/com/android/server/am/ActiveServices.java`
- `frameworks/base/services/core/java/com/android/server/am/ProcessErrorStateRecord.java`
- `frameworks/base/services/core/java/com/android/server/am/StackTracesDumpHelper.java`
- `art/runtime/signal_catcher.cc`
- `art/runtime/signal_set.h`
- `packages/modules/Profiling/framework/java/android/os/ProfilingManager.java`
- `packages/modules/Profiling/framework/java/android/os/ProfilingTrigger.java`
- `packages/modules/Profiling/service/java/com/android/os/profiling/ProfilingService.java`

### 线上监控 API 与工具

- [FrameMetrics API](https://developer.android.com/reference/android/view/FrameMetrics)
- [Choreographer.FrameCallback](https://developer.android.com/reference/android/view/Choreographer.FrameCallback)
- [Window.OnFrameMetricsAvailableListener](https://developer.android.com/reference/android/view/Window.OnFrameMetricsAvailableListener)
- [Perfetto：FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [JankStats Library](https://developer.android.com/topic/performance/jankstats)
- [ApplicationStartInfo](https://developer.android.com/reference/android/app/ApplicationStartInfo)
- [ActivityManager](https://developer.android.com/reference/android/app/ActivityManager)
- [ApplicationExitInfo.AnrInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo.AnrInfo)
- [AnrWarningResult](https://developer.android.com/reference/android/app/AnrWarningResult)
- [ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager)
- [ProfilingTrigger](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [ProfilingTrigger.Builder](https://developer.android.com/reference/android/os/ProfilingTrigger.Builder)
- [系统触发采集、注销与结果交付](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [AOSP：Profiling 模块](https://source.android.com/docs/core/ota/modular-system/profiling)
- [Jetpack App Startup](https://developer.android.com/topic/libraries/app-startup)
- [ANRs](https://developer.android.com/topic/performance/vitals/anr)
- [Slow Sessions](https://developer.android.com/games/optimize/vitals/slow-session)
- [Perfetto Tracing SDK](https://perfetto.dev/docs/instrumentation/tracing-sdk)
- [android.os.Trace](https://developer.android.com/reference/android/os/Trace) 与 [NDK Tracing](https://developer.android.com/ndk/reference/group/tracing)
