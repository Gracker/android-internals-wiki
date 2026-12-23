---
title: Android 性能优化原则、实证与治理
chapter: '16.1'
section: '16.1'
status: finalized
applicable_versions: Android 5.0 (API 21) - Android 17 (API 37)
last_verified: '2026-12-20'
last_rework_at: '2026-12-20T13:40:16+08:00'
last_verified_against: AOSP android-17.0.0_r1；Android SDK API 37；AndroidX Benchmark 1.4.1（固定参考版本，非当前稳定版）；AndroidX ProfileInstaller 1.4.1（固定源码参考版本）；Android Developers 与 Perfetto 文档；arXiv v3 与作者固定提交数据定点复核，未运行设备性能实验
last_source_verified_at: '2026-12-20'
last_idle_audit_at: '2026-12-13'
verification_scope_note: 2026-12-20 复核启动计时、ANR、OOM、帧时间线、采集触发器、堆引用、View、Binder 与进程冻结、存储、生命周期、唤醒锁、Android vitals、Benchmark 和 Profile。按作者固定提交的 CSV 独立复算图 2 标签比例；用 Trace Processor v54.0 在 Perfetto 公开测试 Trace 上检查 SQL。未重跑作者绘图脚本，未做设备性能实验。
confidence: medium-high
sources:
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/os/PowerManager.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/content/Context.java
- type: aosp
  tag: android-17.0.0_r1
  path: libcore/ojluni/src/main/java/java/lang/OutOfMemoryError.java
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: official
  path: https://developer.android.com/topic/performance/vitals/anr
- type: official
  path: https://developer.android.com/topic/performance/vitals/excessive-wakelock
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/microbenchmark-overview
- type: official
  path: https://developer.android.com/studio/profile/capture-heap-dump
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/broadcasts
- type: official
  path: https://perfetto.dev/docs/analysis/perfetto-sql-getting-started
- type: aosp
  tag: android-17.0.0_r1
  path: packages/modules/Profiling/framework/java/android/os/ProfilingManager.java
- type: aosp
  tag: android-17.0.0_r1
  path: packages/modules/Profiling/framework/java/android/os/ProfilingTrigger.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/view/FrameMetrics.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/native/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  tag: android-17.0.0_r1
  path: art/profman/profman.cc
- type: aosp
  tag: android-17.0.0_r1
  path: system/extras/simpleperf/README.md
- type: official
  path: developer.android.com/topic/performance
- type: official
  path: developer.android.com/topic/performance/benchmarking/benchmarking-overview
- type: official
  path: developer.android.com/jetpack/androidx/releases/benchmark
- type: official
  path: developer.android.com/topic/performance/baselineprofiles/overview
- type: official
  path: developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles
- type: official
  path: developer.android.com/reference/androidx/profileinstaller/ProfileVerifier.CompilationStatus
- type: official
  path: https://developer.android.com/reference/androidx/profileinstaller/ProfileVerifier
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/profileinstaller/profileinstaller/1.4.1/profileinstaller-1.4.1-sources.jar
- type: official
  path: developer.android.com/reference/android/os/Build.VERSION
- type: official
  path: developer.android.com/topic/performance/tracing
- type: official
  path: developer.android.com/topic/performance/vitals
- type: blog
  path: abseil.io/fast/hints.html
- type: book
  path: Brendan Gregg - Systems Performance, 2nd Edition
- type: paper
  path: arxiv.org/abs/2407.05090
- type: paper
  path: https://arxiv.org/pdf/2407.05090v3
- type: artifact
  path: https://github.com/Dianshu-Liao/Android-Performance-Analysis
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs
- type: official
  path: https://developer.android.com/topic/performance/performance-measurement-examples
- type: official
  path: https://developer.android.com/reference/android/view/View#invalidate()
- type: official
  path: https://developer.android.com/reference/android/view/View#requestLayout()
- type: official
  path: https://developer.android.com/reference/android/content/SharedPreferences
- type: official
  path: https://source.android.com/docs/core/perf/cached-apps-freezer
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/CachedAppOptimizer.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/IPCThreadState.cpp
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/benchmarking-overview
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/benchmarking-in-ci
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro-junit4/1.4.1/benchmark-macro-junit4-1.4.1-sources.jar
- type: official
  path: https://developer.android.com/topic/performance/vitals
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/overview
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/create-baselineprofile
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles
- type: official
  path: https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations
- type: official
  path: https://perfetto.dev/docs/instrumentation/track-events
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1
- type: article
  path: https://juejin.cn/post/7694564397684359208
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/view/Window.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/view/ViewRootImpl.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/java/android/app/ApplicationExitInfo.java
- type: aosp
  tag: android-17.0.0_r1
  path: frameworks/base/core/res/res/values/config.xml
- type: aosp
  tag: android-17.0.0_r1
  path: packages/modules/Profiling/service/java/com/android/os/profiling/ProfilingService.java
- type: aosp
  tag: android-17.0.0_r1
  path: system/extras/simpleperf/doc/android_application_profiling.md
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: official
  path: https://developer.android.com/reference/android/view/Window.OnFrameMetricsAvailableListener
- type: official
  path: https://developer.android.com/topic/performance/jankstats
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION_CODES_FULL
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-instrumentation-args
- type: official
  path: https://developer.android.com/reference/android/content/SharedPreferences.Editor
- type: official
  path: https://perfetto.dev/docs/data-sources/cpu-scheduling
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.4.1/benchmark-common-1.4.1-sources.jar
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1.aar
- type: official
  path: https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/concepts/dominatortree.html
- type: official
  path: https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/reference/inspections/path_to_gc_roots.html
tags:
  - methodology
  - philosophy
  - tools
  - best-practices
  - code-review
  - performance-patterns
  - empirical-study
  - governance
related_chapters:
- '14.1'
- '16.2'
- '16.3'
- '16.7'
- '7.1'
- '8.1'
- '8.3'
- '9.1'
- '15.6'
- '15.10'
- '16.5'
consolidated_from:
- 15.12 Android 性能优化研究方法论
- 15.9 从采集到治理的反馈回路
- 15.10 性能治理工程化
- src/part3-tools/ch16-methodology/01-philosophy.md
- src/part3-tools/ch16-methodology/08-empirical-performance-issues.md
- src/part3-tools/ch16-methodology/09-performance-governance.md
last_consolidated_at: '2026-08-24'
last_body_apply_at: '2026-10-11T07:16:50+08:00'
---

# Android 性能优化原则、实证与治理

用户说「打开首页慢」，他等的是第一帧、首页内容，还是点了按钮之后的响应？如果我们只量首帧，哪怕数字降了，也可能没解决他的问题。先把用户等的那一步写进测量协议，再采集数据、定位耗时，一次改一个主要变量。复测能稳定重现的结果，才适合用来守住后续版本的性能。实证研究可以提醒我们漏查了哪些问题，判断眼前这次回退，还得看当前版本和设备上的数据。

> 源码基线：AOSP（Android Open Source Project，Android 开源项目） `android-17.0.0_r1`，内核 `android17-6.18-2026-06_r6`；厂商内核与 common tag（版本标签）不一致时，按设备 kernel build（内核构建版本）和对应源码复核。

## 目标、指标、工具与实验设计

### 道、术、器的分工

同一段代码换个设备、系统版本或构建产物，结果可能就变了。一次卡顿，可能是主线程排队，也可能是跨进程调用在等 Binder 回复、RenderThread 迟迟没提交绘制命令、GPU 忙着执行图形任务，或者 SurfaceFlinger（系统显示合成服务）没能按时完成图层合成。查启动时我们还得看编译状态、磁盘缓存、进程状态和业务初始化。只盯一个函数的耗时，很容易把症状当成原因。

「道、术、器」分别承担三类工作：

- 「道」决定要改善哪个用户场景，以及用什么数据判断改善是否成立。
- 「术」规定从现象到依据、从假设到验证的分析顺序。
- 「器」负责采集、查询和呈现数据，每种工具都有可见范围与扰动成本。


本书的平台结论以 Android 17 为上限，Android 7、10、11 等历史节点只用来解释 API 和观测方式怎么演进；内核行为不在本节展开，版本依据见文首基线。

### 「道」：从用户场景定义性能

#### 从关键用户旅程开始

拿到「应用很慢」这类反馈，我们先把它们改写成可复现的关键用户旅程（Critical User Journey，CUJ，即必须稳定完成的关键用户操作路径）：写清楚起点、终点和成功条件，后面的测量才有对象。

| 用户反馈 | 可复现的 CUJ | 适合观察的结果 |
|---|---|---|
| 打开首页慢 | 进程不存在时点击图标，分别记录首帧、内容完成与首页可交互信号 | TTID、TTFD、业务可交互耗时、冷启动分位数、首帧前主线程任务 |
| 列表不流畅 | 固定数据集、固定手势滚动同一列表 | 超时帧分布、FrameTimeline（Android 12+ 的预期/实际帧时间线）、主线程与 RenderThread 活动 |
| 点击后没反应 | 从输入事件到目标界面或业务确认信号 | 输入延迟、主线程 runnable（可运行、等待 CPU）/blocked（阻塞等待）、Binder 与 I/O（存储或网络输入输出）等待 |
| 使用一段时间后内存上涨 | 重复进入并退出同一业务流程 | Java/native heap（Java/原生代码堆内存）、RSS/PSS（进程驻留内存/按共享比例计入的物理内存）、对象保留路径、分配调用栈 |
| 后台耗电 | 固定时长进入后台并保持相同网络条件 | wakelock（唤醒锁）、alarm（定时触发）、job（后台任务）、网络活动、thermal（温控状态）与电量归因 |

TTID（Time to Initial Display）从系统收到启动请求算到应用首帧显示。TTFD（Time to Full Display）还要看应用何时通过 `reportFullyDrawn()` 报告内容已绘制完成。如果应用在系统检测到首帧之前就上报，系统给出的 TTFD 会和 TTID 相同。用 TTFD 之前，我们先核对上报时机是否符合业务的内容完成条件，再单独定义首页的“可交互”信号。

一个指标只描述用户旅程的一段：冷启动 P50 改善了，温启动、低端机或首次安装后的体验未必跟着改善；平均帧耗时降下来，少量冻结帧还可能藏在里面。所以我们写性能结论时，至少把它成立的条件写全：

> CUJ × App 版本 × 构建类型 × 设备档位 × Android 版本 × 编译状态 × 环境条件 × 统计量

缺少其中一项，后续复测就可能换了实验对象。

#### 用户感知与系统指标的映射

用户感知告诉我们先修什么，系统指标提供归因线索；两者之间需要一层稳定的映射：

- 启动体验要分冷、温、热启动，分别看 TTID、TTFD 和首帧前各阶段耗时。
- 流畅度可映射到错过 deadline（每帧完成时限）的帧、冻结帧、实际刷新率和当时的 UI 状态。
- 响应性可映射到输入事件、消息队列、线程调度、锁等待、Binder 和 I/O。
- 查稳定性时，分别看用户感知的 ANR（Application Not Responding，应用无响应）、崩溃、OOM（Out of Memory，内存不足）和 LMK（系统因低内存结束进程）发生在哪些场景。
- 功耗可映射到任务执行时间、唤醒来源、网络无线电活动、thermal 状态和电量统计。

指标只负责描述现象。就算 Trace 显示某帧主线程在跑 GC（垃圾回收），我们还要继续问：分配来自哪里，这次 GC 有没有跨过该帧 deadline，同样的问题能否在相同条件下复现。

#### 实验室数据与线上数据各有职责

实验室测量适合控制变量、复现问题和验证改动；线上数据适合判断影响范围、设备分布和长尾趋势。两边回答的问题不同，要配合起来用：

- Macrobenchmark 从被测应用的进程外反复执行启动、滚动等完整用户操作，测量端到端耗时。固定设备便于复测，但代表不了全部用户。
- Android vitals 汇总 Google Play 收集的线上质量数据。我们可以在 Play Console 里看真实设备上的崩溃、ANR、慢渲染和电量指标，但单靠聚合数据通常定位不到具体代码。
- JankStats（Jetpack 帧监控库）把帧耗时和应用提供的 UI 状态交给 `OnFrameListener`。API 23 及以下在主线程回调，API 24 起用 FrameMetrics 的回调线程。`FrameData` 会复用，要保留的字段在回调里复制，尽快返回。采样、聚合、上传、隐私和版本维度由应用自己设计。
- Perfetto（系统级 trace 工具）保存一次复现过程的运行时间线，但没启用的数据源不会事后出现在 Trace 中。

我们推荐的工作顺序是：先用线上数据选择场景和设备层级，再进实验室环境复现并定位，最后用基准测试和按版本、设备等维度分组的线上数据验证改动。


#### 日常变更流程中的性能维护

性能会随业务代码、依赖、编译器、系统版本和设备环境变化，一次专项优化的成果只落在当时的基线上。要让性能维护进入日常变更流程，我们至少保留四类记录：

1. 关键 CUJ 的负责人、测试脚本与版本化指标定义。
2. 固定设备或可比较设备池上的基准数据。
3. 超出预算后的复核规则，包含允许的噪声范围和人工豁免。
4. 按发布版本、设备型号和 Android 版本拆分的线上指标。

“冷启动低于 1.5 秒”说清了启动类型，但这 1.5 秒是算到 TTID，还是 TTFD？在哪台设备上测、用哪种编译模式、看哪个分位数，也会影响判断。“帧耗时低于 16.67 ms”则忽略了动态刷新率和平台计算的 frame deadline。所以我们把测量协议和数字一起写进预算。

### 「术」：从现象到可复查结论

「道」定好测什么之后，「术」负责怎么查：我们把现象一步步推进到可复查的结论。

#### 六步分析流程

##### 1. 定义现象

我们先记录 CUJ、出现频率、受影响版本、设备和网络条件。若线索来自线上告警，还要记下指标怎么算、时间窗口和样本量。根因留到提出假设那一步再谈。

##### 2. 建立基线

改代码之前我们先跑同一套测试，保留原始结果、构建产物标识、设备温度、刷新率、编译模式和系统版本。P50（中位数）反映典型情况，P90/P95/P99 等高分位用来看长尾；样本小的时候，每次测量值都要留着。

##### 3. 采集能区分假设的证据

采集配置由假设决定。比如查启动，我们要进程启动、主线程、Binder、I/O 和 ART（Android Runtime，Android 运行时）相关事件。查掉帧，要 FrameTimeline、Choreographer（帧回调调度器）、RenderThread、SurfaceFlinger、调度与频率信息。查 C/C++ 等 native CPU 热点，要采样栈和符号。反过来，把所有数据源都打开只会增大 Trace、提高扰动、拖慢分析。

##### 4. 提出可证伪的假设

“某 SDK 很慢”这样的假设过于宽泛。我们把它改写成：“冷启动首帧前，主线程同步调用该 SDK 的初始化函数，并占据一段连续执行时间；延后该调用后，TTID 分布应下降，且 TTFD 和功能可用性不回退。”一条合格的假设要同时包含依据、改动和预期结果。

##### 5. 一次只改变一个主要变量

同时修改线程模型、缓存、布局和编译配置，即使指标改善，也很难判断贡献来自哪里。高风险改动可分阶段提交，每一阶段保留独立测量结果。

##### 6. 复测并检查副作用

我们用相同协议复测，比较分布与置信区间（估计结果的不确定范围），并检查内存、功耗、稳定性和业务正确性。把主线程工作挪到后台线程可能改善帧耗时，也可能带来 CPU 竞争、启动后的尾部延迟或耗电。

<!-- gracker-diagram: ch16-01-03-six-step-investigation -->
![从现象到复测的六步流程](../../assets/diagrams/ch16/ch16-01-03-six-step-investigation.png)

图：先保存修改前的基线，再采集区分假设的数据，逐项干预并复测。一次改变一个主要变量有助归因；最终结论限于已覆盖设备、场景和条件。

#### 结论的依据等级

性能调查里，我们很容易从“两个事件同时出现”直接跳到“其中一个导致另一个”。报告要把结论分成四级，写清楚当前停在哪一级：

| 证据等级 | 需要回答的问题 | 可以写出的结论 |
|---|---|---|
| 观测 | 目标窗口里发生了什么 | 两个事件在时间上重叠，或某项指标发生变化 |
| 机制 | 调用、等待或资源关系怎样连接两者 | 存在一条能解释影响方向的路径 |
| 干预 | 改变该机制后，预期中间量是否随之变化 | 当前改动与改善一致 |
| 复现 | 不同轮次、设备或灰度（分批发布）对照是否保持同方向 | 结论适用于已经覆盖的总体 |

每个候选原因还应写成“假设—预期观测—反证—状态”。比如我们假设主线程 CPU bound（耗时主要在 CPU 计算上）。这时预期的 wall time（经过的总时间）就会接近 on-CPU time（线程真正占用 CPU 的时间），采样栈集中在稳定调用链；如果大部分时间实际花在 Runnable、Binder 等待或锁等待上，这条假设就应降级或被排除。把被证伪的假设也留下来，下一位排查者就不必重复同一条无效路径。


#### 测量协议与常见偏差

测量里有几类常见偏差，我们逐项看它们会改变什么、怎么控制：

| 偏差来源 | 会改变什么 | 控制方法 |
|---|---|---|
| Debug 与 Release 构建差异 | 优化、插桩、断言、资源与代码布局 | 使用接近发布配置的可测构建，并记录签名和混淆状态 |
| JIT（运行时即时编译）/AOT（预先编译）/Baseline Profile（随应用提供的重点代码编译规则）状态 | 启动和热点代码执行时间 | Macrobenchmark 中固定 <code>Compilation<wbr>Mode</code>，不要混合比较不同编译状态 |
| 设备温度与 DVFS（动态电压与频率调节） | CPU/GPU 频率和持续性能 | 记录 thermal 状态，随机化实验顺序，必要时等待设备回到同一温度区间 |
| 刷新率变化 | 帧 deadline 与 jank（卡顿）判定 | 记录实际刷新率，优先使用 FrameTimeline deadline，不套用固定 16.67 ms |
| 缓存与进程状态 | 冷/温/热启动、磁盘和网络耗时 | 明确清理范围；不要把清进程、清数据、清页缓存混为同一种“冷启动” |
| 采样或插桩 | CPU 时间、调度和 Trace 体积 | 使用能回答问题的最低采样率和最小数据源集合，并做有/无采集对照 |
| 自动化脚本不稳定 | 手势路径、页面状态和等待条件 | 用语义条件等待页面，不用固定 <code>sleep</code> 代替业务完成信号 |

要比较不同启动和编译状态下的首页耗时，我们用 Macrobenchmark 控制这两个条件。本章以 AndroidX Benchmark 1.4.1 为例，Macrobenchmark 最低支持 API 23。要量一段可独立调用的进程内代码，可以用 Microbenchmark 循环测量。重复调用可能只测到缓存命中时的开销，拿这个结果推算整次启动耗时就会出错。


#### 平台观测能力与限制

##### FrameMetrics 与 FrameTimeline

从 API 24 起，应用可以用 `FrameMetrics` 查看窗口帧的阶段耗时。API 31 增加了 `DEADLINE` 和 `GPU_DURATION`。判断窗口是否按时完成，要读 `TOTAL_DURATION` 和 `DEADLINE`。两者都有效时，`TOTAL_DURATION < DEADLINE` 表示应用窗口赶上了这一帧的时限。SurfaceFlinger 和 HWC（硬件合成器）后续有没有按时完成，还要另查。

要把窗口帧关联到时间线，从 API 36 起可以读取 `FRAME_TIMELINE_VSYNC_ID`。Android 17 的 `getMetric()` 还会检查 `Flags.jankApi()`；开关关闭时，读取这个字段会返回 `-1`，不要拿它关联帧。另一个容易误读的数是 `onFrameMetricsAvailable()` 的 `dropCountSinceLastInvocation`：它数的是两次回调之间丢失的**报告**，和屏幕掉帧数是两回事。回调里先复制 `FrameMetrics`，把计算和存储挪到其他线程，以免处理太慢丢掉报告。

Android 12 引入的 FrameTimeline 为应用帧与 SurfaceFlinger 帧建立关联并给出 jank（卡顿帧）信息。我们分析 Trace 时，沿实际 vsync ID（垂直同步标识）、deadline 和 jank type（卡顿类型）去追，60 Hz 预算只作参照。

Perfetto 的 [FrameTimeline 文档](https://perfetto.dev/docs/data-sources/frametimeline)标注了 SurfaceView 尚不受支持的限制。排查使用独立 Surface 的场景时，我们先确认目标 Layer 的帧记录与关联是否存在：宿主窗口的时间线与该 Surface 的完整观测是两回事，记录缺失时有没有卡顿也要另行确认。


##### Perfetto（系统 trace 采集与分析工具）

Android 官方文档把 Perfetto 定义为 Android 10 起的平台级 tracing 工具，能合并应用、Framework、Native 服务和内核数据源；但 Trace 里只有采集配置启用、生产者实际写入的事件。所以系统 Trace 里没有方法级事件时，某行 Java/Kotlin 代码的耗时就要靠应用插桩、Android Studio CPU Profiler、Simpleperf（Android CPU 采样工具）或可映射回函数名的采样栈来补。

采集到数据之后，Trace Processor 把它解析成可查询的表，SQL 结果能复现筛选和聚合过程，所以适合放进回归检查。写查询时我们要注明 Perfetto 版本、输入 Trace，以及预置 metric（指标）和表结构的版本。

##### ProfilingManager 与 ProfilingTrigger

`ProfilingManager` 由可独立更新的 Profiling Mainline 模块提供。从 API 35 起，应用可以调用 `requestProfiling()` 主动请求采集。官方建议大多数场景优先用 AndroidX 封装来构造请求。系统会校验调用者和包名，已有采集占用资源或触发限流时，请求可能失败。

从 API 36 起，应用可以用 `addProfilingTriggers()` 订阅系统事件。先用 `registerForAllProfilingResults()` 注册全局回调，系统触发的结果只走这个回调。如果应用在采集期间退出，系统可能在回调重新注册后尝试补发。

提交前，我们先按设备版本筛选支持的触发类型，再去重。API 文档提示，列表含重复或无效类型时，请求会被忽略。别依赖整批忽略的行为：在 [Android 17 的 `ProfilingService`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java) 里，服务端逐项处理，重复类型会覆盖已有配置，遇到不支持的类型还可能抛出 `IllegalArgumentException`。

`addAllProfilingTriggers()` 和 `requestRunningSystemTrace()` 从 36.1 起提供。兼容旧系统时，先确认 `SDK_INT >= 36`，再判断 `SDK_INT_FULL >= Build.VERSION_CODES_FULL.BAKLAVA_1`。`requestRunningSystemTrace()` 只请求已有后台 Trace 的快照，不会新开一条 Trace。要收到结果，应用还得事先注册 `TRIGGER_TYPE_APP_REQUEST_RUNNING_TRACE` 或全部触发器。

`android-17.0.0_r1` 的 `ProfilingTrigger.java` 还列出了内容绘制完成、ANR、进程终止、OOM、异常、CPU 使用过量、冷启动和兼容性等触发类型。`isValidRequestTriggerType()` 会按系统功能开关判断其中多种类型是否可用。注册成功不保证每次都有文件。例如，同一 UID 下多个包注册了 `TRIGGER_TYPE_ANOMALY` 时，部分异常可能不返回文件。交付给应用的数据经过脱敏；要看整机的情况，还得靠整机 Trace。

API 36 的 ANR 触发器可返回运行中的系统 Trace 快照。API 37 的冷启动触发器会新开 Trace 并采样调用栈，采集到应用调用 `reportFullyDrawn()` 为止；没有上报时，默认采集 5 秒。开始采集可能有延迟，缓冲区满了又会丢弃后续事件。启动头尾缺少记录时，先核对采集窗口。

OOM 触发器也从 API 37 开始提供，返回的是 Java heap dump（堆内对象及引用关系的快照）。如果应用自定义了未捕获异常处理器，它必须把异常转交给默认处理器，OOM 触发器才能生效。没有转交时，应用仍可主动请求采集堆快照。

##### Baseline Profiles 与 ART（Android Runtime）

Baseline Profile 是构建、分发和 ART 编译三方的协作能力，不绑定某个 Android 大版本。当前官方流程会先把人类可读的规则编译成二进制：APK 中的路径是 `assets/dexopt/baseline.prof`（dexopt 指 DEX 优化与编译），AAB（Android App Bundle）中是 `BUNDLE-METADATA/com.android.tools.build.profiles/baseline.prof`。

安装方式要看系统版本和渠道。API 21—23 安装时采用全量 AOT；API 24—27 的应用可依赖 AndroidX ProfileInstaller，在首次运行时安装规则。API 28 起，Google Play 安装时可以使用 Baseline Profile 和可用的 Cloud Profile（云端汇总的编译规则）。以 ProfileInstaller 1.4.1 为例，它的默认初始化器从 API 24 起在首帧回调后安排延迟安装，后台线程从 APK 读取规则，按设备支持的格式写入。包里没有规则或设备不允许写入时，这条路径就装不上。写入后还要看设备上的 dexopt 编译状态。

`art/profman/profman.cc` 负责读取、合并和分析 profile，编译还涉及 ART 的 dexopt/dex2oat。APK 里有 `baseline.prof` 只说明规则已打包。`ProfileVerifier` 检查应用的 profile 文件及大小，不区分 Cloud Profile 和 Baseline Profile，也不逐个核验方法。判断目标方法是否已经 AOT 编译、这条用户路径是否变快，我们得各自另外验证。

以 AndroidX ProfileInstaller 1.4.1 为固定参考，`ProfileVerifier` 不支持 API 28 以下和 Android 11（API 30）：这些版本受 reference profile（系统保存的参考 profile）目录权限限制，返回 `RESULT_CODE_ERROR_UNSUPPORTED_API_VERSION`。这时 `isCompiledWithProfile()` 和 `hasProfileEnqueuedForCompilation()` 都返回 `false`，含义是工具在这些版本上没有核验能力；应用有没有按 profile 编译，单凭这个 `false` 判断不了。

如果禁用了 `ProfileInstallerInitializer`，按官方说明在启动几秒后从后台线程调用 `ProfileVerifier.writeProfileVerification(context)`。它要做 I/O，主线程上要避开它。漏掉这一步，`getCompilationStatusAsync()` 返回的结果可能一直等不到。1.4.1 已弃用 `RESULT_CODE_NO_PROFILE`，判断未安装时改用 `RESULT_CODE_NO_PROFILE_INSTALLED`。

<!-- gracker-diagram: ch16-01-07-profile-three-proofs -->
![Profile生成、编译状态与收益](../../assets/diagrams/ch16/ch16-01-07-profile-three-proofs.png)

图：规则覆盖、正确打包、设备编译状态和真实场景收益要分别验证。包内有 `baseline.prof` 只说明规则已打包；`ProfileVerifier` 提供应用级状态线索，不证明某个关键方法已完成 AOT 编译。

##### BLAST 的版本含义

AOSP 在 Android 11 tag 已包含 `frameworks/native/libs/gui/BLASTBufferQueue.cpp`，Android 17 仍保留该实现。BLAST 负责协调图形 buffer（缓冲区）与 SurfaceControl transaction（事务）。这个版本节点只说明实现已就位。我们在排查时遇到的两个问题——旧版 BufferQueue 指标是否适用、App 侧某个超时该归因到谁——都要回到渲染诊断里看 FrameTimeline、BufferQueue/SurfaceFlinger 事件、fence（图形生产者与消费者之间的同步信号）和线程调度。

#### 按瓶颈类型选择优化方向

看完平台能提供什么，回到选方向这一步：下表把各种数据形态对应到常见的优化方向，右侧一列是仍要排除的情况。

| 证据形态 | 常见方向 | 仍需排除的情况 |
|---|---|---|
| 关键线程长时间 Running，on-CPU 成本高 | 减少工作量、改进算法和数据布局、消除重复计算 | 将 Runnable 等 CPU 的调度延迟另行拆开，检查竞争、thermal 降频和 CPU affinity（允许运行的核心集合） |
| 关键线程 blocked 或 sleeping（睡眠/等待态） | 检查锁、Binder、futex（用户态同步需要阻塞时的内核等待）、I/O 和条件等待 | 正常的异步等待、缺失唤醒事件、Trace 时间轴或区间关联错误 |
| RenderThread/GPU 超过 deadline | 减少绘制复杂度、过度绘制、昂贵 shader（GPU 着色程序）或资源上传 | SurfaceFlinger 合成、fence 等待、刷新率切换、驱动与 GPU 频率 |
| Java heap 持续增长 | 检查保留路径、生命周期、缓存上限 | 预期缓存、延迟 GC、native/graphics 内存被误算为 Java heap |
| native 分配持续增长 | 用 heapprofd（Perfetto 原生堆采样器，Android 10 起可用）或其他采样栈定位分配点，核对释放路径 | 采样偏差、allocator（内存分配器）缓存未归还、<code>mmap</code> 映射/共享内存和 GPU 内存 |
| 网络阶段长尾 | 拆分 DNS 域名解析、连接、TLS 加密握手、TTFB（收到首字节的时间）、下载和重试 | 服务端排队、无线电状态、代理/VPN（虚拟专用网络）、缓存命中差异 |
| 长时间高功耗或发热 | 缩短活动时间、减少唤醒与无效任务、检查 thermal 反馈 | 电量归因窗口过短、设备充电状态、其他进程和屏幕亮度 |

所以优化时我们先删掉不必要的关键路径工作，再考虑异步化：异步化只是把工作换了执行位置，后台线程照样消耗 CPU、内存带宽和电量，还可能与渲染线程竞争。


### 「器」：按问题选择工具

「道」与「术」定下来之后，剩下的变量是工具：同一个问题，我们用不同工具能拿到的数据范围差别很大。

#### 工具能力对照表

选工具时我们先看它能回答什么、哪些问题要靠别的工具补上，下表逐个工具对照。

| 工具 | 适合回答 | 无法单独回答 |
|---|---|---|
| Macrobenchmark | 启动、滚动、动画等端到端 CUJ 是否回退 | 某个内部函数为何变慢 |
| Microbenchmark | 可独立调用的进程内代码在受控循环中的成本 | 完整 App 用户旅程、跨进程调度和端到端 I/O 归因 |
| Perfetto / Trace Processor | 多进程时间线、调度、FrameTimeline、Binder、频率和已启用数据源 | 未采集的方法、对象保留关系、业务语义 |
| Android Studio CPU Profiler | App 方法、线程活动和采样/插桩调用栈 | 完整系统因果关系；不同模式的扰动也不同 |
| Android Studio Memory Profiler / heap dump | Java/Kotlin 分配与对象保留关系 | native/GPU/共享内存的完整归因 |
| heapprofd | 采样 native 堆分配调用栈；Android 10 起可用，量产系统（<code>user</code> 构建）上目标应用须允许调试或性能分析 | 每次分配的无损记录、Java 对象引用图 |
| Simpleperf | CPU 采样、调用栈、硬件事件；函数符号和权限齐全时可覆盖 Java、Native 与部分内核 | 阻塞等待的完整因果关系、GPU 命令时间线 |
| JankStats | 帧级 jank 启发式判断和应用 UI 状态 | 系统侧根因与完整渲染管线 |
| Android vitals | 线上设备分布、版本趋势和若干质量指标 | 单次问题的完整 Trace 与代码级根因 |
| <code>dumpsys</code> | 读取服务当前状态、保留历史或统计窗口 | 高精度时序和跨进程因果关系 |

Perfetto 也能采集调用栈。Simpleperf 能否分析 Java 代码则要看 Android 版本：Android 6 及以下不支持；Android 7、8 系列只支持已编译成机器码的 Java 代码，Android 8 系列还要按文档配置 `wrap.sh`；Android 9 起也能分析解释执行和 JIT 编译的代码。分析 native 采样栈，要用与构建产物匹配的符号文件。

#### 三条常用组合路径

启动、流畅度和内存问题各有常用路径，我们按步骤走。

##### 启动

1. 用 Macrobenchmark 固定 `StartupMode`、`CompilationMode` 和 CUJ，分别看 `timeToInitialDisplayMs` 和 `timeToFullDisplayMs`。后者计到包含 `reportFullyDrawn()` 调用的那一帧或之后第一帧渲染完成，API 29 之前可能拿不到。遇到缺值，我们先检查设备版本和上报信号，不要填成 0 或拿 TTID 补齐。
2. Perfetto 查看进程创建、首帧前主线程、Binder、I/O、ART、RenderThread 与 SurfaceFlinger。
3. 在可疑函数的入口和出口加上自定义标记，把这段执行过程记成一个 slice（记录起点和时长的区间事件），也可以用 CPU Profiler 或 Simpleperf 采样。
4. 修改后复跑相同基准，检查启动后的交互、内存和功耗。

##### 流畅度

1. 用 JankStats 或线上指标找到受影响的页面、版本和设备组。
2. 在 Android 12 及以上设备上，固定刷新率和数据集，采集 FrameTimeline。旧系统结合窗口帧统计和线程轨道排查。
3. 沿超时帧检查主线程、RenderThread、GPU、SurfaceFlinger、fence 和调度。
4. 我们用 Macrobenchmark 的 `FrameTimingMetric` 或项目指标复测。`frameOverrunMs` 从 API 31 起可用，正值表示超时，负值表示距离时限还有余量。旧系统可以看 `frameDurationCpuMs`，但它只反映 UI 线程和 RenderThread 的制帧耗时，超时时长要另找依据。

##### 内存

1. 用 RSS/PSS、Java/native heap 和 GC 趋势确认增长发生在哪个内存域。
2. 查 Java 对象为什么还留在堆里，打开 heap dump 追踪谁还引用着它；查 native 分配，用 heapprofd 或其他采样工具找分配点。
3. 我们将调用栈映射到版本一致的函数符号和源码，区分业务持有、allocator 保留和共享内存。
4. 重复同一 CUJ，验证增长斜率、峰值和退出后的回落。


### 投入产出与性能预算

工具选好之后，下一个问题是先修什么、指标修到什么程度算够、改完之后又拿什么盯回归。我们按这个顺序看。

#### 排优先级时看四个维度

- **影响人数**：受影响用户、设备型号、系统版本和发布版本占比。
- **出现频率**：每次启动、每天一次，还是极少出现。
- **体验损失**：延迟长度、操作是否中断、数据是否丢失、是否导致退出。
- **修复把握与成本**：依据是否充分，改动范围、验证成本和副作用风险。

我们可以用“影响人数 × 频率 × 损失程度”帮助排序，但不要把主观评分伪装成精确数学模型。严重的 ANR、OOM 或数据损坏即使很少发生，也可能比频繁出现的轻微波动更需要优先处理。

#### 预算的最低字段与三层结构

一条可执行的预算，我们至少写清这些字段：

- CUJ 和起止信号；
- App 版本、构建类型和混淆状态；
- 设备档位、Android 版本和刷新率；
- 编译模式、安装渠道与 profile 状态；
- 样本次数、统计量和允许噪声；
- 超限后的复测、审批与回滚规则。

预算也要随产品阶段调整。新增安全检查或无障碍能力可能带来可接受成本；团队应记录成本、用户收益和批准人，避免为了守住旧数字而隐藏必要工作。


#### 回归测试与线上观察

基准测试适合监控稳定的 CUJ。CI（Continuous Integration，持续集成）里出现波动时，我们先检查设备、温度、系统任务和测试脚本，再怀疑代码回退。单次失败先留作待查样本，最近的提交只是候选之一；连续的分布漂移要继续查下去，回退归脚本还是归代码，等查清原因再下结论。

发布后，我们按版本和设备组跟踪 Android vitals 里的用户感知崩溃率、ANR、慢渲染和电量指标。各项指标的采集条件和评估窗口不同。和项目内指标对照时，先核对样本范围：Android vitals 只统计同意共享数据的用户在认证设备上经 Google Play 安装的应用，项目内也要记录采样率和分母。统计部分唤醒锁时，Play 只计应用在后台或运行前台服务期间的持锁时间，还会排除音频、定位及 JobScheduler 用户发起的任务等指定 API 创建的豁免锁。不要直接拿应用内的持锁总时长和它比。

### 性能工程师的能力模型

这套方法最后都要靠人来执行。我们把性能工程师需要的能力拆开列，每一条写的是这类能力要做到什么：

- **系统理解**：能从 App、Framework、Native 服务、内核调度到硬件资源解释一次 CUJ。
- **实验设计**：知道怎样固定变量、选择样本和识别测量扰动。
- **工具使用**：能配置采集、写查询、处理符号，并识别工具的不可见范围。
- **源码阅读**：能把 Trace 事件、API 行为和版本差异映射到对应版本 tag 的代码。
- **统计判断**：能看分布、长尾和置信范围，不用单次结果下结论。
- **工程决策**：能比较用户影响、修复成本、副作用和维护成本。
- **协作表达**：能提交复现步骤、数据、假设、改动与复测结果，让其他团队复查。

我们写性能报告时，至少要让没有参与排查的人能回答五个问题：什么场景、影响谁、依据在哪里、为何采用这项改动、复测怎样证明收益。

### 调查结果的复用

每次调查至少留下问题场景、设备与构建、原始数据、查询或时间窗、源码 tag、候选假设、干预结果、副作用、适用范围和回退条件。截图可以辅助沟通；复查时能重跑的查询和妥善保存的原始文件才是依据。

机制文档与操作手册分开维护：前者解释源码、数据语义和版本差异，后者记录环境、命令、预期输出、失败处理与清理步骤。这样机制变了，操作记录可以沿用；工具入口变了，历史结论也保持原样。我们最后把问题、数据、修改、复测和未确认项归到同一个版本化记录里，交给后文的团队治理流程持续验收。

### 交付前检查表

调查有了结论、准备交付之前，我们按下面的清单过一遍：

- [ ] CUJ、起止信号和成功条件是否明确？
- [ ] Android、App、构建、设备和编译状态是否记录？
- [ ] 原始数据与查询是否可复查？
- [ ] Trace 配置是否包含区分当前假设所需的数据源？
- [ ] 结论是否区分观测事实、推断和待排除项？
- [ ] 改动前后是否使用同一测量协议？
- [ ] 是否检查内存、功耗、稳定性和功能副作用？
- [ ] 是否建立可重复的回归测试或按版本、设备拆分的线上指标？

### 小结

「道」把模糊的用户反馈转成有明确范围的用户旅程和指标，「术」用可证伪假设、受控实验和复测得到可复查的结论，「器」在各自范围内提供数据。我们把这三部分写进同一份性能报告，后续版本就能复用结论，也能判断旧结论在当前平台上是否仍然成立。

## 真实问题模式与证据要求

流程有了，接下来是怎么缩小候选范围。我们用常见问题模式来做这件事：代码模式只是风险线索，是否真的构成瓶颈，要看运行时数据。

性能团队的优先级很容易被手边的工具塑造：有 heap dump 就多查泄漏，有功耗实验室就多查能耗，有帧时间面板就多查卡顿。实证研究提供了另一组参照：用户在报什么、开发者在讨论和修什么、论文在研究什么。

这类研究适合拿来校准问题的覆盖面；本产品的判断，仍要回到自家线上数据。样本来源、过滤方法、最终样本量和 Android 版本都会限制结论的外推——推广到其他产品、版本或人群之前，我们先过一遍这些条件。

### 固定论文版本与统计口径

引用版本为 [arXiv:2407.05090v3](https://arxiv.org/pdf/2407.05090v3)，revision（修订版）日期为 2025-10-11。论文的复现资料位于 [Android-Performance-Analysis](https://github.com/Dianshu-Liao/Android-Performance-Analysis)。

我们引用时要把版本号写进去。当前 arXiv 摘要页、v3 PDF 和复现仓库 README 存在摘要数字不同步：

- v3 PDF 使用 85 篇论文、14 个公开工具、12 个公开数据集；
- v3 PDF 给出的未覆盖比例是：研究 57.14%、工具 63.41%、数据集 70.73%；
- arXiv 摘要页截至 2026-10-26 仍显示“工具未覆盖 76.39%、数据集未覆盖 66.67%”，与 v3 PDF 的 63.41% 和 70.73% 冲突；
- 复现仓库 README 对汇总表仍写“66 篇论文”，与 v3 PDF 纳入 85 篇冲突。

研究规模和因素覆盖率按 v3 PDF 正文与表格引用。图 2 给出了各类问题的比例，但要弄清每一项到底数的是评论、讨论还是标签，还得看作者公开的统计脚本和标注数据。

### 数据从哪里来

引用这些比例之前，我们先看样本是怎么筛出来的。

研究的现实世界部分采用“原始采集 → 87 个性能关键词过滤标题 → 两名作者人工核查”的流程。最终用于分类的样本远小于原始采集量：

| 数据源 | 原始数据 | 关键词过滤后 | 人工核查后 | 代表的视角 |
|---|---:|---:|---:|---|
| Google Play 负面评论 | 60,684 | 165 | 114 | 用户 |
| Stack Overflow Android 问题 | 749,067 | 2,158 | 1,484 | 开发者 |
| GitHub Issues | 16,977 | 149 | 69 | 开发者 |
| GitHub Commits | 344,922 | 558 | 222 | 开发者 |

Google Play 的 60,684 条负面评论，是情感分析模型从 909,430 条评论里筛出来的，这个模型负责判断文本偏正面还是负面。GitHub 数据来自 1,643 个同时出现在 F-Droid（开源 Android 应用仓库）与 Google Play 的开源应用。人工核查的一致性用 Cohen's kappa 评估——它衡量扣除偶然一致后标注者之间的一致程度，四组结果为 0.868 至 0.944。

论文部分从五个学术数据库检索，先按 venue（期刊、会议等发表场所）过滤，再做人工排除和前后向 snowballing（沿参考文献与被引论文继续查找），最终纳入 85 篇 2012—2024 年的研究。论文、工具与数据集可以同时覆盖多个性能类别，所以“69/85 篇研究能耗”并不是一张互斥的饼图。


#### 比例的适用范围

这些比例描述的是研究最终样本中的分布。拿它们做团队自查，可以用在：

- 检查团队是否只覆盖某一类性能后果；
- 比较用户可感知问题、开发者修复记录与研究投入的差异；
- 寻找静态工具较难覆盖的运行时因素；
- 设计 Code Review 和动态验证的互补范围。

下面这些问题，则已经超出了这批比例的回答范围：

- 某个产品的 ANR、OOM 或耗电应占多少资源；
- 2026 年全部 Android 应用的总体问题分布；
- Android 17 新机制带来的增量风险；
- 某段可疑代码是否已经造成用户影响。

还有几个先天限制我们要记着：关键词只匹配标题，可能漏掉没有性能词的记录。最终用户评论只有 114 条，GitHub issue 只有 69 条。开源应用与商业闭源应用也可能不同。论文的 threats to validity（研究局限）章节把这些——情感模型、抓取完整性、人工标注和样本代表性——都明确列了出来。

### 用户、开发者与研究者的关注点

前面的覆盖比例回答“研究有没有涉及某个因素”；这一节我们换一组数字，看用户、开发者和研究者各自最常报告哪一类问题。

#### 同一张表中的分母不同

这张表里的比例，分母各不相同。我们先把每个视角的主导类别、比例和它的计算依据放在一起看：

| 视角与数据源 | 图 2/正文报告的主导类别 | 比例 | 分子、分母与来源 |
|---|---|---:|---|
| 用户：Google Play | Responsiveness | 62.3% | 76/122 个问题标签，来自 114 条评论，可多标签 |
| 开发者：Stack Overflow | Memory Consumption | 66.1% | 923/1,396 个问题标签，来自脚本筛出的 1,373 条记录 |
| 开发者：GitHub Issues | Memory Consumption | 60.0% | 15/25 个问题标签，来自有促成因素标注的 25 条 issue |
| 开发者：GitHub Commits | Memory Consumption | 80.6% | 179/222 个问题标签，筛选后每条提交一个标签 |
| 研究者：论文 | Energy Consumption | 81.18% | 正文报告 69/85 篇论文，类别可重叠 |

前四行的分母可以用作者仓库的固定提交 `0716986579b2649b0f6062ab37f2a203ba078b99` 复算。按 `statistic_real_world.py` 的做法，先排除 `performance issue` 为 `No` 的记录。开发者的三组数据还要排除 `factor` 为 `No` 的记录。然后按换行符拆开每条记录的问题标签，分别计数。

Stack Overflow 这组数据最容易算错。论文报告人工核查后有 1,484 条，CSV 中 `final_label` 为 1 的有 1,482 条。脚本没用 `final_label` 筛选：按问题列排除 `No` 后剩 1,487 条，再按因素列过滤剩 1,373 条，拆出 1,396 个标签。其中 923 个是内存问题，才得到图中的 66.1%。这个比例描述的是筛选后的标签；要说“全部讨论中有 66.1% 涉及内存”，得先换分母重算。

<!-- gracker-diagram: ch16-01-12-research-label-denominators -->
![记录数、标签数与筛选子集](../../assets/diagrams/ch16/ch16-01-12-research-label-denominators.png)

图：同一条记录可以有多个问题标签。开发者数据还要按 `factor` 筛选。复算图 2 时，分母要跟着各数据源的筛选步骤取。

换个分母，连排第一的类别都可能变。全部 69 条 GitHub issue 拆出 70 个标签，响应性有 29 个，内存有 26 个。按因素列筛选后，内存才以 15/25 排第一。用户也会谈能耗、存储和网络，研究者也研究内存；表里列的是各自样本中占比最高的一类。

#### 57.14%、63.41%、70.73% 的正确分子

再看覆盖率。论文报告了 63 个来自现实样本的 contributing factors（促成因素），综合分类体系中共有 82 个因素。§3.2.1 和 §4.1 都明确写到，19 个因素只在文献中出现。不过，§3.2.1 说文献共涉及 45 个因素，按同文报告的 27 个重合因素加上 19 个文献独有因素却是 46 个。下表里我们沿用论文报告的覆盖数；受这处出入影响，画成集合图时各项计数对不上。

| 覆盖对象 | 已覆盖 | 未覆盖 | 未覆盖比例 |
|---|---:|---:|---:|
| 学术研究对 63 个现实因素的覆盖 | 27/63 | 36/63 | 57.14% |
| 公开工具对 82 个综合因素的覆盖 | 30/82 | 52/82 | 63.41% |
| 公开数据集对 82 个综合因素的覆盖 | 24/82 | 58/82 | 70.73% |

按论文正文的报告，27/63 是已研究的 42.86%，补数是 36/63；这是论文的报告值，不是本书对 Table 1 所有因素行重新标注后的保证值。14 个公开工具覆盖 30 个因素，12 个公开数据集覆盖 24 个因素。这里的“覆盖”只记录工具或数据集有没有涉及某个因素，跟“工具对这些因素有稳定的工业检测率”是两回事。

<!-- gracker-diagram: ch16-01-13-reported-factor-coverage -->
![研究、工具与数据集覆盖的报告值](../../assets/diagrams/ch16/ch16-01-13-reported-factor-coverage.png)

图：研究覆盖率以 63 个现实因素为分母，工具和数据集覆盖率以 82 个综合因素为分母。论文关于文献因素的计数有出入，图中保留各项报告值，它们和实际检测率是两回事。

### 七类性能后果与 63/82 因素

论文刻意把“后果”和“促成因素”分成两层，英文分别是 consequence（后果）与 contributing factor：

- **后果**描述用户或工程系统观察到什么；
- **因素**描述哪些行为、资源或代码条件可能促成后果；
- 一个因素可以影响多个后果，一个后果也可能由多个因素共同产生。

例如“主线程做图片解码”是一个因素，它可能引发响应性、内存与 CPU 多种后果。如果把“卡顿”“复杂布局”“主线程 I/O”写在同一层，告警、根因和修复措施就会混在一起。

为便于回查论文，表中保留英文类别名。排查响应性问题时，可以先用 Android vitals 看哪些设备受影响，再用 FrameTimeline 对照复现时的预期与实际帧时间线。

表中的 `sched` 指内核调度事件，`heapprofd` 负责 native 内存分配采样，WAL 是 SQLite 的 write-ahead log（预写日志）；PSS、RSS 的含义见前文的用户旅程表。

| 论文后果类别 | Android 工程里的表现 | Android 17 常用证据 |
|---|---|---|
| Responsiveness | ANR、输入延迟、启动慢、帧延迟 | Android vitals、ANR trace、Perfetto sched/Binder/FrameTimeline、Macrobenchmark |
| Memory Consumption | OOM、泄漏、频繁 GC、缓存增长 | heap dump、Memory Profiler、heapprofd、PSS/RSS、GC 与 kill 记录 |
| Energy Consumption | 后台 CPU、WakeLock、传感器/定位/网络活跃 | batterystats、Perfetto power/CPU、Job 与 alarm 记录、设备功耗计 |
| Storage Consumption | 数据库、缓存、日志、下载内容增长 | 应用目录分项、SQLite 大小与 WAL、文件 I/O、磁盘统计 |
| CPU Usage | 长时间 Running/Runnable、热点函数、线程竞争 | Perfetto sched、simpleperf、CPU time、线程池队列 |
| GPU Usage | GPU 工作过重、纹理/带宽压力、合成成本 | FrameTimeline、RenderThread、GPU counter（设备支持时）、SurfaceFlinger/HWC |
| Internet Data Usage | 重复下载、失控重试、后台传输 | Network Inspector、TrafficStats、抓包、请求与服务端日志 |

表里的工具只是观测入口，和论文里的“自动检测工具覆盖率”是两个指标：Perfetto 能展示调度、帧和 Binder 的数据，但不会自动识别全部 82 个因素。

#### 版本边界

不同 Android 版本能拿到的响应性与帧数据不一样，先按平台范围看一遍。

| 平台范围 | 响应性与帧证据 |
|---|---|
| Android 8—9 | <code>dumpsys gfxinfo .<wbr>.<wbr>.<wbr> framestats</code>、atrace、旧版 Systrace、主线程与 RenderThread、ANR trace |
| Android 10—11 | 可使用 Perfetto system trace；FrameTimeline 尚不可用 |
| Android 12—17 | 可采集 FrameTimeline，并结合 sched、Binder、frequency、memory 与自定义 trace |

在 Android 12 及以上采集 FrameTimeline 时，先确认启用了 `android.surfaceflinger.frametimeline` 数据源。Expected Timeline 给出预计的帧起止时间，Linux 分给线程的 CPU 时间则是另一回事。应用的 SurfaceFrame 和 SurfaceFlinger 合成的 DisplayFrame 也要分开看：应用交出一帧，和屏幕显示出这一帧，是前后两件事。

Perfetto 文档把应用侧 Actual Timeline 的起点解释为 `Choreographer#doFrame` 或原生帧回调开始执行的时刻。排查「主线程晚了多久才开始跑」时，我们还要核对主线程轨道。`android-17.0.0_r1` 的 `SurfaceFrame::traceActuals()` 在缺少实际起点时会用预测起点；预测过期时，则从结束或丢弃时刻往前推一个替代起点。这两种情况下，单凭两条时间线的起点差算不出调度延迟，要回到主线程轨道上核对。

再看终点。对正常提交的 buffer，`setAcquireFenceTime()` 取入队和 acquire fence 发出信号两者中较晚的时刻；信号仍在等待时，暂用入队时间。对丢弃的帧，`traceActuals()` 写入的是丢弃时间。顺着 flow（跨轨道事件关联）对齐两侧的帧，结合 `present_type` 和 `jank_type` 判断哪一侧需要继续查，再展开同一时间窗内的线程状态和子 slice。

下面的 Trace Processor SQL 用于列出 trace 中的 Actual Timeline 记录。Trace Processor 是 Perfetto 的 SQL 查询引擎：

```sql
SELECT
  process.name AS process_name,
  ts / 1e6 AS ts_ms,
  dur / 1e6 AS dur_ms,
  jank_type,
  present_type,
  on_time_finish,
  layer_name
FROM actual_frame_timeline_slice
LEFT JOIN process USING (upid)
ORDER BY ts
LIMIT 200;
```

查询只列按时间排序的前 200 条记录，可能来自不同进程和图层。找某一帧时，在 `LIMIT` 之前按目标进程、图层和时间窗筛选。原始 `dur = -1` 表示记录未结束，统计完整帧前先排除 `dur < 0`，不要把换算后的负值当作耗时。

跨轨道追帧时，以 Trace Processor v54.0 为例，可以在 `SELECT` 里加上 `surface_frame_token`、`display_frame_token` 和 `prediction_type`，对照 flow 找到应用帧、合成帧和预测状态。再回到 `Choreographer#doFrame` 和 RenderThread 的线程轨道：Running 表示正在占用 CPU，Runnable 表示可以运行但还在等 CPU，Sleeping 通常是在等事件。判断是否在等锁，还要查持锁线程。

### 六类现实代码模式

论文从 Stack Overflow、GitHub issues 和 commits 的人工编码中归纳出六个宽泛类别。它们是经验分组：权威性低于 Android API 规范，也达不到“看到一次就能定 bug”的静态规则；论文附带的个别代码片段，我们同样要回到对应 Android 版本和运行时数据里复核。

#### 1. API Misuse（API 误用）

论文定义包含调用错误、调用顺序错误和参数错误。Android 工程中我们还可以把以下候选纳入审查：

- 主线程网络、文件、数据库或重计算；
- 主线程连续同步 Binder 调用；
- 生命周期结束后仍更新旧 UI；
- 对 API 的线程、顺序、资源释放或参数约束理解错误；
- 把异步 API 当作“没有 CPU、锁或磁盘成本”；
- 协程 scope（作用域）与工作生命周期不匹配；

Kotlin 把 `GlobalScope` 标为 `DelicateCoroutinesApi`。使用它不一定泄漏，风险在于它没有父 `Job`：结构化并发要求子任务的生命周期与取消由父任务管理，而 `GlobalScope` 工作可能长于 Activity/Fragment。闭包若捕获页面、View 或回调，就可能延长引用生命周期。

页面工作通常使用 `lifecycleScope`，跨配置页面状态使用 `viewModelScope`，进程级长期任务需要明确 owner（管理任务生命周期的对象）、取消规则和持久化语义。取消 coroutine 也不会自动终止不支持取消的阻塞调用。

##### `requestLayout()` 与 `invalidate()` 的分工

布局条件变了，调用 `View.requestLayout()`。在通常路径上，它会清理测量缓存，设置 `PFLAG_FORCE_LAYOUT` 和 `PFLAG_INVALIDATED`，并在父节点尚未请求布局时向上传递。请求到达 `ViewRootImpl` 后，根节点设置 `mLayoutRequested` 并调度 traversal（遍历视图树）。是否重测整棵树，还要看父容器、尺寸约束、缓存和可见性。

不要在布局过程中调用 `requestLayout()`。这时 `ViewRootImpl` 会通过 `requestLayoutDuringLayout()` 检查请求，实际布局可能推迟到当前布局结束后或下一帧。重写 `requestLayout()` 时要调用父类实现。

只改了绘制内容，尺寸和位置没变，在 UI 线程调用 `invalidate()`；从其他线程请求重绘用 `postInvalidate()`。从 API 21 起，系统自行计算重绘区域，忽略调用方传入的脏矩形。带矩形参数的两个 `invalidate` 重载已在 API 28 弃用，直接用无参版本。只改 transform、alpha 等渲染属性时，还可能走属性动画路径。

两种请求都可能让根节点调度遍历。同一轮里如果还有其他布局请求，即使我们只调用了 `invalidate()`，也可能看到 measure 和 layout。反过来，调用一次 `requestLayout()` 之后，整棵树也未必重新测量、布局和绘制。


#### 2. Unreleased References（未释放引用）

对象早该释放了，谁还在引用它？我们先查生命周期更长的对象，常见的情况有：

- singleton、静态字段或进程级缓存持有 Activity、Fragment、View 或它们的 Context；
- listener、observer、callback、receiver 注册在长生命周期对象上，没有按协议解除；
- Fragment 的 ViewBinding 在 `onDestroyView()` 后仍被 Fragment 字段持有；
- Handler、Runnable、线程、coroutine 或 native callback 捕获已销毁页面；
- 无界缓存、集合或 map 保留旧 key/value。

匿名内部类和 lambda 未必捕获了整个外部对象，要看实际捕获的字段。查 listener 时，先看谁持有注册关系，再按这个对象的生命周期和 API 约定判断何时注销。比如动态注册的广播接收器，如果只在页面可见时接收更新，就在页面不可见时注销，不必等到 `onDestroy()`。反过来，`SharedPreferences` 不会强引用变更监听器，需要接收通知的这段时间，应用自己要保留强引用。

先重复进入、退出页面，比较本该释放的对象还剩多少，再取 heap dump。用 Android Studio 的 Analyze Memory Usage (Heap Dump) 时，按工具要求选可调试构建。抓快照本身可能让 Java 内存暂时升高，别把这个峰值当成泄漏。

查谁占住了大块内存，可以看 Retained Size（保留大小）和支配树。若从任一 GC root（垃圾回收器追踪引用的起点）到对象 B 的路径都经过 A，A 就支配 B，但 A 未必直接引用 B。要找出哪个字段留住了页面，在实例详情的 `References` 里反查引用，沿实际引用链追到 GC root，再核对持有者和页面各自的生命周期。开发和自动化场景可用 LeakCanary 找候选对象。`heapprofd` 默认采样 native 分配，Android 12 起也能配置成采样 Java 分配。分配栈能告诉我们对象在哪里创建，谁还留着它则要查堆快照。


#### 3. Redundant Objects（冗余对象）

论文把重复创建等价对象、互相递归创建对象和无意义重复实例化归到这一类。单次小对象分配未必构成性能问题，GC 成本要结合实际 ART 收集器、分代策略和负载判断，Android 主版本给不出这个答案；要盯的是高频分配：它仍可能增加 GC、CPU 和内存压力，影响要通过 allocation trace（分配记录）、GC 频率和帧数据验证。

下面的 View 代码展示可安全复用的绘制状态：

```kotlin
class StatusLineView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
) : View(context, attrs) {
    private val linePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.RED
        strokeWidth = 2f
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val y = height / 2f
        canvas.drawLine(0f, y, width.toFloat(), y, linePaint)
    }
}
```

`Paint` 与 View 生命周期相同，又只在 UI 线程使用，复用不会引入跨线程状态冲突。对象池倒不适合当通用修复：池本身有生命周期、容量、清理和并发成本。我们优先移除已经证实的热点分配，改完再比较 allocation rate（单位时间的分配量）、GC 与帧指标。

Android Lint 的 `DrawAllocation` 能发现一部分 draw/layout 内分配。Lint 告警只是候选信号，优先级由运行时数据决定。

#### 4. Large-Scale Data（大规模数据）

论文中的大数据模式包括一次性读取大文件、加载大图、上传大文件和处理超出设备资源的 payload（单次输入数据）。常见修复方向是流式处理、分页、分块、限流、背压（让上游服从下游处理能力）、缓存和尺寸约束。

一张 4000 × 3000、每像素 4 byte 的 ARGB_8888 bitmap，像素数据为 48,000,000 byte，约 45.8 MiB（1 MiB = 2²⁰ byte）；实际占用还受 row bytes（每行实际占用字节数）、额外副本、纹理与解码流程影响。估算内存时别只按压缩图片文件大小来。

审查大数据路径时，我们记录：

- 输入上限和异常 payload；
- 是否把完整文件或响应读入单个数组/String；
- 解码目标尺寸与原图尺寸；
- 是否在主线程解析、拷贝或解码；
- 临时副本数与峰值内存；
- 取消、超时、重试和部分失败行为；
- 低内存设备与后台状态。

`InputStream.available()` 既不是文件总大小，也不适合拿来决定“读取完整文件”的 buffer。流式固定大小 buffer 或受控库通常更安全。


#### 5. UI Operations（UI 操作）

论文把 draw 循环、重复 UI 工作等归入 UI Operations。View 与 Compose 的审查方式不同，但都要回答同一个问题：哪些状态变化触发了多少工作。

View 体系关注：

- 同一帧内重复 `requestLayout()` / `invalidate()`；
- 自定义 View 的 measure、layout、draw 与对象分配；
- RecyclerView 绑定、预取、复用与 payload 更新；
- 图片尺寸、阴影、模糊、clip、离屏渲染；
- 过深或多次测量的布局路径。

通用的“超过 5 层一定慢”“ConstraintLayout 一定更快”并不存在：约束求解、子节点数量、measure spec、权重、嵌套滚动和设备都会改变成本。具体数字用 Perfetto 的 `measure`、`layout`、`draw`、FrameTimeline 与 Macrobenchmark 去量。

Compose 这边我们关注 state 读取范围、recomposition（状态变化后重新执行受影响的 Composable）、remeasure/redraw、稳定性、Lazy 列表 key、昂贵计算和 snapshot（Compose 状态系统）写入；View 层级的规则在这里要重新过一遍，照搬会出错。

#### 6. Other Patterns（其他模式）

论文举出的其他模式包括一次投递大量 Runnable、主线程访问 `CookieManager` 等。工程里更常见的是：

- 主线程锁竞争；
- 线程池无界排队或并发过高；
- 反射、序列化或 JNI（Java 与 native 代码之间的接口）往返出现在高频路径；
- 重试没有上限或退避（失败后逐步拉长间隔）；
- 小 Binder 调用在循环中累积；
- 一个 observer、flow 或 callback 同时通知多个下游，造成重复工作。

单次调用快，循环累积后也可能超预算；单次调用慢，只要在后台且不影响目标指标，也可能无需修改。我们的分工是：Code Review 负责发现候选，benchmark、trace 和线上指标负责判定影响。


### 现代补充：主线程同步 Binder

主线程同步 Binder 会把远端执行时间、服务端排队、锁、I/O 与 CPU 调度一起传给客户端。Android 官方 ANR 指南把 `slow binder call`（耗时 Binder 调用）和 `many consecutive binder calls`（连续多次 Binder 调用）列为输入分发 ANR 的常见原因。

在经典 kernel Binder 路径中，`IPCThreadState::talkWithDriver()` 通过 `BINDER_WRITE_READ` ioctl 与 Binder driver（Binder 内核驱动）交换命令；`ioctl` 是用户空间向设备驱动发控制请求的系统调用。Java Manager、ContentProvider 或第三方 SDK 的一行调用，可能跨到 system_server、另一个 app、SurfaceFlinger 或 vendor service。

#### Perfetto 确认顺序

我们在 Perfetto 里按下面的顺序确认：

1. 先在 app 主线程定位宽的 `binder transaction` 或等待区间。
2. 再沿 Binder flow 到 reply/server 线程；缺 flow 时用时间、pid/tid（进程 ID/线程 ID）与 transaction 上下文辅助。
3. 检查客户端等待期间的线程状态：Sleeping 可能是在等 reply，Runnable 表示已经可运行但还在等 CPU，D 状态是不可中断睡眠，再结合阻塞位置和 I/O 事件判断原因。
4. 检查服务端 Binder 线程是否 Running、Runnable、锁等待、磁盘 I/O，或继续发起下游 Binder。
5. 检查 Binder 线程池是否耗尽，以及同一主线程是否连续发出大量小调用。
6. 对照 ANR trace、Perfetto 时间窗和源码服务入口。

`ioctl(BINDER_WRITE_READ)` 只有在 trace 采集了相关 syscall/ftrace 信息时才会直接显示。Binder transaction slice 与 flow 通常更适合作为入口。


#### 按所有权选择修复方式

修复方式取决于这段调用归谁所有，我们分几种情况：

- 调用对首帧或输入不必要：延后、批量或移出主线程；
- 调用必须同步且团队拥有服务端：缩短服务逻辑、减少锁和 I/O；
- 多次查询结果允许短期复用：在明确一致性和失效策略后缓存；
- API 要求主线程：减少调用次数和输入规模，不要强行跨线程；
- 厂商/system_server 高负载：保留系统侧记录，避免把责任写成 app 单函数耗时；
- 第三方 SDK：限制初始化时机、审计 Provider/Manager 调用，并用版本对照验证。

缓存系统查询可能引入权限、包状态或配置过期的问题，异步化也可能改变时序，所以性能修改要同时通过正确性测试。

### cached-app freezer

Cached apps freezer（缓存进程冻结机制）从 Android 11 开始受到平台支持。cached 进程已经离开前台，系统仍把它留在内存里，好让后续恢复更快。后面分析切回慢或恢复后首个交互时，我们会回到这套机制。Android 14 及以上的官方行为说明是：受支持设备上的 cached 进程通常在进入 cached 状态一段时间后被冻结；生命周期事件会让进程解冻，context-registered broadcast（代码动态注册的广播）可以排队到解冻后再交付。

资源 `config_defaultFreezerDebounceTimeout` 默认是 10,000 ms；平台运行时配置系统 DeviceConfig 的 namespace `activity_manager_native_boot` 下，key `freeze_debounce_timeout` 可以调整它，厂商资源也会影响行为，所以“10 秒”只是默认值，不同设备上的实际数值可能不同。

进程冻结后，所有线程停止执行，做不了 GC，也收不到 trim 回调——系统借它要求进程主动收缩内存。Android 14 及以上可能在进入 cached 状态后请求预冻结 GC；冻结后还可能执行 compaction（回收或换出进程内存页），包括把匿名页交换到 ZRAM（内存中的压缩交换设备）。系统恢复 Activity 等生命周期时会先解除冻结，之后线程调度、page fault（缺页处理）、GC、消息与业务工作才继续。

#### 被冻结进程收到同步 Binder

按官方 freezer 文档，客户端向已冻结的服务端进程发起同步 Binder 调用，系统会终止服务端，客户端收到 `RemoteException`。例如，调用 `unbindService()` 后还留着旧的 `IBinder`，下次再用时，原来的服务进程可能已经冻结。解绑时就应该丢弃这个引用。异步 `oneway` 调用不等回复，但缓冲区空间不足也可能导致冻结进程被终止。

排查时别把同步调用当作「等进程解冻再处理」。`android-17.0.0_r1` 的 `CachedAppOptimizer` 既会处理 `BR_FROZEN_REPLY`，也会在解冻前检查冻结期间有没有收到同步调用。要确认具体的终止时刻和原因，我们得对齐系统日志和进程退出记录。`ApplicationExitInfo` 从 API 30 起可用，其中 `REASON_FREEZER` 从 API 33 起才有；这个原因还可能对应冻结相关的其他错误，单凭它判断不了有没有同步调用。

#### 解冻与短时卡顿的关联判断

`CachedAppOptimizer.traceAppFreeze()` 在 `system_server` 的 `Freezer` track 记录 `Freeze` / `Unfreeze` instant（瞬时事件），附带进程名、pid 和 reason。该标记只是一条线索，内核冻结/解冻操作是否成功完成，仍要结合后续状态与错误路径。分析切回慢或恢复后首个交互时，我们在同一时间窗里逐项查看：

- `Freezer` track 的 Unfreeze；
- app 主线程从停止到 Runnable/Running 的变化；
- page fault、I/O、GC、compaction 与 CPU frequency；
- Binder flow 与 system_server 工作；
- FrameTimeline、首帧与输入事件；
- 进程是否被 kill 后冷启动。

Unfreeze 与慢帧相邻，只说明时间上相关。要在调度、page fault、GC、Binder 或业务工作上找到耗时，归因才能再往下走；短时 CPU 竞争也要通过 Runnable 时间和同核竞争线程验证。

这一节的 Framework 结论以 `CachedAppOptimizer.java` 为准；cgroup（control group，内核资源分组） freezer（通过 control group 暂停进程的内核机制）、Binder driver 与调度器属于内核行为，版本依据见文首基线。

<!-- gracker-diagram: ch16-01-19-freezer-and-resume -->
![cached进程冻结、恢复与异常IPC](../../assets/diagrams/ch16/ch16-01-19-freezer-and-resume.png)

图：区分 cached 等待、真正冻结、正常恢复和错误 IPC 的终止路径。Freezer instant 不独自证明操作成功；10 秒是可覆盖资源默认值，Unfreeze 邻近慢帧仍需机制和对照数据。

### 从数据看排查优先级

前面的比例落到排查上，用户面、工程面和研究面各有一组重点，我们分开看，最后再说这份研究更适合怎么用。

#### 用户面：响应性的稳定入口

用户评论的 122 个问题标签中，76 个归到 Responsiveness（62.3%）；它们来自 114 条可多标签的评论。这条线下我们至少要覆盖 ANR、启动、帧、输入和明显交互延迟，并把用户动作、版本、机型和时间窗关联到 trace 或线上诊断数据。

#### 工程面：泄漏、峰值与系统回收

论文图 2 的开发者统计子集中，Memory Consumption 是主导标签；其中 factor 过滤与多标签分母见前表，适用范围也止于该子集。内存问题不止 Java 泄漏一种，我们要把下面几种情况分开看：

- Java/Kotlin heap retained object（超期保留对象）；
- native heap、graphics、mmap 与共享内存；
- 峰值分配与 OOM；
- PSS/RSS 增长；
- GC 频率与 CPU 影响；
- LMKD（Low Memory Killer Daemon，低内存终止守护进程）kill、后台存活与 cached-app 行为。

#### 研究面：能耗研究与因素空白

69/85 篇论文涉及能耗，但 v3 仍报告大面积因素、工具与数据集空白。研究投入高是一回事，某个产品是否该把能耗排在响应性之前是另一回事，要由业务场景、用户影响、发生频率、严重度、可恢复性和数据可信度共同决定。

#### 更合适的使用方式

我们拿论文做一次“覆盖审计”，按下面的步骤走：

1. 用自家线上数据形成问题排序；
2. 将问题映射到七类后果；
3. 检查是否持续忽略用户可感知类别；
4. 对工具未覆盖因素安排 Code Review、实验和专项 trace；
5. 修复后用原指标与同场景基线验证。

论文比例也不适合直接换算成团队人力比例或发布门禁阈值。

### Code Review 性能检查清单

清单按“静态线索 → 运行时数据”使用。命中线索时，我们记下场景和验证方法，改不改代码由运行时数据决定。

| 审查问题 | 静态线索 | 运行时确认 |
|---|---|---|
| 主线程是否做阻塞工作 | 文件、网络、数据库、锁、同步等待 | StrictMode、ANR trace、Perfetto thread state/I/O |
| 是否连续同步 Binder | Manager/Provider 调用位于循环或启动关键路径 | Binder flow、服务端线程、调用次数与累计时间 |
| 异步工作的 owner 是否明确 | <code>Global<wbr>Scope</code>、裸 Thread、无取消 callback | 页面销毁后任务与引用、重复回调、线程队列 |
| 是否保留短生命周期对象 | singleton/static/cache/listener 捕获页面 | heap dominator、GC root、retained count |
| 高频路径是否重复分配 | draw/layout/bind/loop 内建大对象 | allocation trace、GC、CPU 与帧对照 |
| 大数据是否一次性进入内存 | <code>read<wbr>Bytes</code>、完整 JSON、原尺寸 bitmap、大数组 | 峰值 heap/RSS、I/O、解码和 OOM 设备 |
| UI 变化是否触发过量工作 | 高频 <code>request<wbr>Layout</code>、全量刷新、昂贵 draw | measure/layout/draw、FrameTimeline、Macrobenchmark |
| 数据库路径是否随数据量恶化 | 无界查询、N+1（主查询后逐行追加查询）、缺索引、大事务 | query plan（查询执行计划）、真实规模 benchmark、磁盘与锁 |
| 偏好设置是否阻塞生命周期 | 主线程读写、密集 <code>apply()</code>、同步 <code>commit()</code> | StrictMode、lifecycle pause、磁盘 trace |
| 后台资源是否按生命周期释放 | WakeLock、sensor、location、socket、Job | batterystats、后台 trace、超时与退出路径 |
| 重试和同步是否放大网络/CPU | 无上限重试、短周期轮询、重复下载 | 请求日志、TrafficStats、CPU/energy 时间窗 |
| freezer 是否改变恢复路径 | cached 多进程 IPC、恢复时大量工作 | Freezer track、exit reason、Unfreeze 后线程证据 |

#### SharedPreferences 的完整审查项

`commit()` 同步写盘，主线程上要避开它。`apply()` 立即更新进程内数据，异步写盘，不向调用方报告写盘失败。Activity 或 Service 切换生命周期状态时，Framework 仍会等未完成的写入。遇到页面退出时卡住，除了查退出回调本身，也要往前找密集调用 `apply()` 的位置，对照主线程等待和磁盘活动。

内存读到了新值，数据未必已落盘；写完前进程退出，更新可能丢失。`SharedPreferences` 也不支持跨进程使用。Android 官方强烈不建议把它用于新的存储需求：少量数据可以考虑 DataStore，关系型数据或较大数据集可以考虑 Room。已有代码我们先核对读取是否触发磁盘访问、写入频率、持久化和一致性要求，再决定怎样迁移。

<!-- gracker-diagram: ch16-01-20-preferences-lifecycle-wait -->
![apply异步写入与生命周期等待](../../assets/diagrams/ch16/ch16-01-20-preferences-lifecycle-wait.png)

图：apply 先更新内存并安排写盘，生命周期切换仍可能等待未完成写入。把 commit 替换成 apply 只消除了调用点的同步写盘，生命周期 I/O 还要另外检查读取、频率、一致性与持久化需求。

### 实践步骤

这套方法可以落实为三项动作：

- 引用研究数字时同时写分子、分母、revision 和样本来源；
- 把性能后果、促成因素、代码模式与观测数据分层；
- 将静态审查结果送入可复现的 benchmark、trace 或线上指标验证。

遇到一条用户“卡”的反馈，我们从 Responsiveness 进入，再判断它对应帧延迟、输入等待、启动、Binder、I/O、锁、调度还是 freezer 恢复。遇到内存修复提交，就区分 retained reference（超期保留引用）、高频分配与回收、峰值数据、native/graphics 占用和系统回收。遇到研究工具没有规则覆盖的因素，再补充场景化测试与运行时观测。

研究样本跨多个 Android 版本。旧版本演进可以保留，当前结论不外推到 Android 17 之后。

## 基线、归因、门禁与长期治理

单次优化做完只是一半。指标怎么算、谁是责任人、回归阈值定在哪、数据保留多久，这些决定同一个问题会不会在下一个版本里再次出现。这一节我们把它们从临时做法变成可交接的机制。

### 从个人能力转为团队机制

会读 Perfetto、会分析 heap dump、熟悉 ART 或 SurfaceFlinger 的工程师仍然很重要。风险出在这些能力只握在少数人手里：版本回归靠临时救火，分析方法没人复用得了，修复完成后也没有稳定的验收。

工程化治理要固定五类决策：

- 哪些用户旅程属于关键 CUJ；
- 每条旅程采用什么指标、预算和设备；
- 什么变化需要评审或阻断，怎样灰度（先向少量用户发布）、怎样回滚；
- 异常由谁调查，调查材料如何交接；
- 修复通过什么线下测试和线上指标验收。

我们建这套机制，为的是让决策可以重复：不同工程师面对同一份数据，得出相近的发布结论；有人对结论有异议时，也能查到预算、基线、例外和依据。

### 从信号到验收的反馈回路

监控平台持续收到数据，只说明采集链路在工作；一条异常要走完“发现 → 归因 → 修复 → 验收”，后续版本才会跟着改变。我们在这条回路里要同时保留四类对象：

| 对象 | 回答的问题 | 不能单独回答 |
|---|---|---|
| 指标与分布 | 影响范围、趋势和异常分群（按版本、设备或场景切出的样本组） | 单个样本为何变慢 |
| 事件与会话 | 某次操作经历了哪些业务阶段 | 调度、锁和跨进程根因 |
| trace（运行时间线）、profile（采样汇总）、heap dump、ANR trace（ANR 时的线程栈） | 现场执行和资源关系 | 对全部用户的影响 |
| 工单与发布记录 | 谁处理、何时交付、怎样验收 | 运行时技术事实 |

一条可执行的流程包含八个阶段：

1. **采集**：按 §16.3 的指标合同记录信号。采集前先核对指标定义、分母和单位，确认采集范围以及指标适用于哪些平台和版本。
2. **采样**：把概率已知的基线样本与异常触发的诊断样本分开。
3. **聚合**：展示分母、样本量、缺失率、schema（字段、类型、单位等数据结构定义）和采样配置。
4. **告警**：同时检查绝对预算、相对回归、最小样本和数据健康。
5. **流转**：为问题指定当前 owner、状态、时限和下一项动作。
6. **归因**：从异常分群进入正常/异常样本，用 trace、源码和对照实验验证假设。
7. **修复**：记录改动机制、风险、开关、回滚条件和守护指标（用于监测副作用的关联指标）。
8. **验收**：在线下同协议复测，并在线上同分群确认用户结果。

工单里要把指标合同、可回查样本、当前 owner、修复版本和验收条件写齐，少任何一项流程都停在中间。告警关闭也未必证明修复成功：采样切换、上报中断或用户构成变化同样会让曲线掉下来。

<!-- gracker-diagram: ch16-01-21-signal-to-acceptance -->
![信号、调查、修复与验收的回路](../../assets/diagrams/ch16/ch16-01-21-signal-to-acceptance.png)

图：把数据健康、异常分群、可回查样本和当前负责人连到修复与发布验收。这是本章建议的团队流程；告警消失可能来自采样或上报变化，修复是否成功要靠同协议复测确认。

### 五项治理要素

预算、基线、回归门禁、灰度观测和发布验收构成五项治理要素，我们逐项看它们各自最少要写清什么。

#### 1. 预算：字段与三层结构

“启动 2 秒以内”这样的预算，拿到执行时还要补上一组字段。我们先把几个字段的术语约定好：warm start 指应用进程仍在、Activity 可能需要重建的启动。frame overrun 表示一帧超过显示截止时间的幅度。TTID、TTFD、RSS 沿用前文定义，Baseline Profile 则是随应用或库发布的类与方法规则，用来指导 ART 对关键代码做 AOT 编译。

预算至少包含以下字段：

| 字段 | 示例含义 |
|---|---|
| CUJ | 冷启动到首页 TTID、warm start 到 TTFD、Feed 连续滑动 |
| 指标 | <code>time<wbr>To<wbr>Initial<wbr>Display<wbr>Ms</code>、frame overrun、峰值 RSS、包体积 |
| 人群/设备 | 低内存设备、主力 SoC（System on Chip，系统级芯片）、API 26、API 37 |
| 构建与编译状态 | benchmark/release 变体、R8（代码压缩与优化器）状态、Baseline Profile 模式 |
| 统计口径 | median（中位数）、P90（第 90 百分位）、失败率、样本数、窗口 |
| 预算 | 绝对上限、相对回归上限或两者组合 |
| 动作 | 提醒、阻断合入、停止灰度、回滚 |
| owner | 指标 owner、CUJ owner、批准例外的角色 |

预算可以分为三层：

- **用户体验 SLO（Service Level Objective，服务水平目标）**：约束线上启动、帧、ANR、crash（崩溃）、OOM、耗电等用户结果；
- **实验室回归预算**：固定设备与场景下的 Macrobenchmark、内存和 CPU 结果；
- **资源预算**：下载大小、安装大小、DEX（APK 中的 Android 字节码）/资源增长、启动初始化和后台资源。

这三层各管一段：线下启动稳定之后，全部厂商设备上的表现还要看线上；线上曲线平稳，也可能只是灰度量小或采样延迟。所以我们做发布决策时，写明依据的是哪一层数据。

#### 2. 基线：记录比较条件

我们先把两个词分开：预算描述目标，基线描述某组条件下已经测得的水平，两者不是一回事。更新基线时至少保留：

- git commit、version code、依赖锁文件与构建变体；
- benchmark/library/AGP（Android Gradle Plugin）/JDK（Java Development Kit）版本；
- 设备型号、serial（设备序列号）或实验室资产 ID、Android build fingerprint（系统构建指纹）；
- 电量、温度、刷新率、网络与测试数据；
- compilation mode（预编译条件）、startup mode（冷/温/热启动条件）、迭代数；
- JSON 结果、每轮 trace 和失败日志。

比较两个版本时，基线和候选版本要用同一设备、同一配置。Benchmark 1.4.1 在 API 23 只支持 `CompilationMode.Full`。从 API 24 起，`CompilationMode.None`（不预编译目标代码）和 `Partial`（按 profile 部分预编译）才是可选的对照条件。换手机、改编译模式或从 debug 切到 benchmark 变体，都可能改变结果。要查版本回退，就把这些条件固定下来。

基线记录的是已测得的水平，目标由预算来定。某个历史版本已经超出 SLO 时，继续接受同等表现的理由应当只有“预算允许”这一条，“它一直这样”算不上理由；预算变更与基线更新要作为两个操作分开做，并留下评审记录。

#### 3. 回归门禁：按证据确定强度

门禁按依据的强度分三类：

| 类型 | 适合内容 | 失败动作 |
|---|---|---|
| 确定性门禁 | CUJ 脚本可运行、APK（安装包）/AAB（Google Play 分发包）含 profile、包体积、禁用 API、缺少 R8 mapping（混淆映射）/native symbol（原生调试符号） | 直接阻断 |
| 测量门禁 | 启动、帧、内存、CPU benchmark | 达到样本与噪声规则后阻断；其余标记需复测 |
| 线上门禁 | 灰度 ANR/crash、启动 tail（高百分位的慢样本）、慢帧、OOM、退出原因 | 暂停扩量、关闭开关或回滚 |

Benchmark 的测量带噪声：同一条件下重复运行，结果仍会随机波动。Android 官方 CI 文档明确提醒：它不像普通测试那样天然只有 pass/fail。要建可靠的门禁，我们先量出设备自身的历史噪声，再规定：

- 候选与基线的最小重复次数；
- 可以比较的设备池；
- 允许的绝对差和相对差；
- 测量失败、thermal throttle（温控降频）、低电量和设备离线怎么处理；
- 何时自动复测，复测几次后转人工判断；
- 哪些 trace 和 JSON 必须归档。

PR（Pull Request，合入请求）里可以先验证安装、导航和业务完成信号。Macrobenchmark 1.4.1 也支持 `androidx.benchmark.dryRunMode.enable`。设为 `true` 时，测量阶段只跑一次，默认不执行基准测试的编译步骤，即使有平时会让配置检查失败的错误，也可能跑完。冒烟测试通过了，还得按原来的测量协议反复跑，才能判断性能有没有回退。

正式测量要关掉冒烟模式，在真机上运行接近发布配置的构建。按官方指南，被测应用应允许性能分析（`profileable`），关闭调试（`debuggable`）。1.4.1 对 `NOT-PROFILEABLE` 的检查比配置建议窄：只在 API 29、30 且 `DeviceInfo.profileableEnforced` 为真时，才检查目标应用是否允许 shell 分析，`eng` 和 `userdebug` 构建除外。没报这个错，应用有没有按要求配置还得另行核对。

遇到可调试构建、模拟器或低电量等错误，先调整构建和设备。确需抑制某一项时，记下理由和到期时间。模拟器可以检查脚本，符合生成条件时也可以生成 Baseline Profile，但官方强烈不建议用它的耗时代表用户体验。团队可按变更风险和真机池稳定性，决定在 PR、合入队列、夜间测试还是发布前做性能判断。

#### 4. 灰度观测：验证设备分布

灰度需要覆盖：

- TTID、TTFD 和关键页面 tail；
- frame overrun、慢帧/冻帧与交互失败；
- user-perceived ANR（用户可感知的 ANR）、crash、OOM 与 `ApplicationExitInfo`（API 30 起提供的进程退出信息）；
- 内存、后台 CPU、WakeLock 持有时长与网络异常。查后台耗电时，尤其要看部分唤醒锁：它能让 CPU 在熄屏后继续运行；
- 设备型号、SoC/GPU、SDK、渠道、地域和实验分群。

灰度组与对照组要处于相同时间窗，并控制版本、设备和远程配置。服务端延迟、活动流量、网络变化和实验开关都可能改变客户端结果。所以我们看灰度数据时按分群看，全局平均值会隐藏少数高流量机型或低内存设备。

Google Play 的 Android vitals 提供发布质量信号，自建指标看得更细、回查更快。两者分母、延迟和覆盖范围都不同，所以门禁页面要标明数据源。Play 的 bad behavior threshold（不良行为阈值）可以当外部参照，内部预算通常要更早发现趋势。

扩量、暂停和回滚条件我们要在灰度开始前写好。临时调整的条件要进发布记录——免得数据出来之后，再回头挑一个更宽松的算法。

#### 5. 发布验收：把结论写回版本

发布验收记录至少包含：

- CUJ 线下结果与预算结论；
- profile、R8 mapping、native symbols 等构建产物检查；
- 灰度指标、样本量、观察窗口和重点设备；
- 未解决问题、已批准例外和到期日；
- 发布/暂停/回滚决定及批准人；
- 上线后复查时间和 owner。

验收结果关联 commit、build、benchmark JSON、trace、dashboard（监控看板）和工单。后续发现回归时，我们就能区分“当时没有信号”“规则没有触发”“例外放行”和“发布后环境变化”这几种情况。

### Benchmark 与 Profile 在治理中的位置

Macrobenchmark 的工程配置、迭代、编译模式和统计处理由 §15.6 与 §16.5 统一说明，本节只保留治理要求：CI 必须把目标 APK、测试 APK、设备与环境 manifest（机器可读的环境配置清单）、原始 JSON、每轮 trace、失败日志和统计程序版本绑定到同一次运行。

门禁程序先验证条件一致与数据质量，再去比较绝对预算、相对回归和历史噪声。临界结果我们在同一设备复测，阻断结果附正常与异常 trace。

Baseline Profile 和 Startup Profile 都要验收规则覆盖和真机收益，检查产物时则要分开。Baseline Profile 要在 APK 或 AAB 里找 `baseline.prof`。Startup Profile 是 Baseline Profile 的子集，构建时由 R8 用来调整 DEX 内的代码布局。包里找到 `baseline.prof`，证明不了布局优化已生效。

按官方的 Startup Profile 生成流程，先确认使用 Macrobenchmark 1.2.0 及以上、AGP 8.2 及以上和 Android Studio Iguana 及以上，并启用 R8 和 DEX 布局优化。布局优化从 AGP 8.1 起可用，8.1、8.2 要显式开启，8.3 起默认开启。用 AGP 8.8 及以上构建的 AAB，可以在 `r8.json` 的 `dexFiles` 中检查目标 DEX 有没有 `"startup": true`。更早版本可直接检查主 DEX 里有没有预期的启动类和方法。最后仍要单独核对设备编译状态，复测目标场景。具体操作见 §15.6 与启动专题。

设备系统更新、电池老化、存储状态变化、Benchmark 升级或测试脚本变更之后，要重新评估噪声并建立带迁移记录的新基线；旧基线若要沿用，得有明确记录。

### 代码评审中的性能检查

我们在评审时遇到以下变化，就要附上性能影响说明：

- `Application`、ContentProvider、App Startup initializer（AndroidX App Startup 的初始化组件）或首个 Activity 的初始化；
- 主线程文件/数据库/网络、同步 Binder、锁和反射；
- 图片、序列化、数据库 schema、缓存和大数据路径；
- View measure/layout/draw、Compose state/recomposition（状态变化后重新执行受影响的 Composable）与列表绑定；
- 新 SDK、动态特性（按需交付的功能模块）、native 库、资源或包体积增长；
- 后台 Job、alarm、WakeLock、定位、传感器和轮询。涉及 WakeLock 时，说明为何需要持锁、任务结束时如何及时释放；
- Baseline/Startup Profile 的 CUJ 或构建配置变化。

PR 模板可以要求作者填写：

- 受影响 CUJ 与线程；
- 新增工作在调用链中的位置；
- 预期复杂度、数据规模和适用的设备范围；
- 已运行的 benchmark/trace 或无需测量的理由；
- 线上观察指标，以及异常时用于关闭或降级功能的开关。

评审线索用来决定要不要测量：命中高风险路径时补 Macrobenchmark、Microbenchmark 或系统 trace；影响低、路径又不频繁时，把判断记下来就行。“看起来可能慢”只够触发一次测量，重写要等测量结果。

### 角色与交接

我们先把每个角色的主要责任列清楚，后面再说交接时要带什么。

| 角色 | 主要责任 |
|---|---|
| Feature/CUJ owner | 场景脚本、代码修复、业务正确性、线上验收 |
| 性能平台团队 | 指标契约、真机池、benchmark 工具、采样与 dashboard |
| Release/值班角色 | 灰度节奏、门禁执行、暂停与回滚 |
| 系统/ROM（厂商系统镜像）团队 | framework、system_server（承载核心 Java 系统服务的进程）、调度、thermal（温控）、GPU/驱动问题 |
| 数据/服务端团队 | 服务延迟、实验分群、数据完整性与查询成本 |

每个问题只有一个当前 owner。跨团队协作可以有多名参与者，但调查状态、下一动作和时限由当前 owner 维护。转交给系统或厂商团队时，交接材料至少包含：

- app build（应用构建版本）、复现步骤与发生率；
- 设备型号、Android build fingerprint、kernel build；
- 正常与异常对照；
- Perfetto/bugreport（系统诊断包）/tombstone（native 崩溃现场）等材料；
- 已排除的 app 侧假设；
- 期望对方验证的具体问题。

“trace 里 system_server 很忙”这样一句话还完成不了转交，要沿 Binder flow（跨进程调用的因果连线）、线程状态、锁、I/O 或调度数据指出可调查的入口；涉及内核的判断，按文首内核基线复核对应源码。

如果转交对象是 native 崩溃或 system_server 崩溃循环，交接材料还要把 tombstone 与 logcat 对齐。在一个 Android 14 设备的公开案例中，排查者先用 tombstone 头部确认 `system_server`、Binder 线程、`SIGSEGV`、`fault addr 0x0` 和较短 uptime，再用 backtrace、寄存器与 `memory near` 的 ASCII 片段定位到 KeyEvent 打印时的空指针。随后排查者按设备版本回到 AOSP `frameworks/native` 源码，验证 `getLabelByKeyCode()` 返回 `nullptr` 的路径。tombstone 栈没有直接给出调用方；排查者改用 logcat 的 `Fatal signal` 时间、崩溃前几毫秒的 `CAR.INPUT` 日志、8 次触发与 8 次崩溃的对应关系，以及 OK 键走不同分支的对照组来确认。[来源: https://juejin.cn/post/7694564397684359208]

这类材料覆盖的版本与设备有限，结论要留在对应版本里；更适合的用法是转成工单要求：保存 tombstone、完整 logcat、触发输入、源码 tag、符号文件、对照组和修复验证用例。性能事故里也一样，只有把“谁触发、在哪个线程等待或崩溃、哪段源码解释这个现象、修复后用什么条件复测”写清楚，转交才有可执行入口。[来源: https://juejin.cn/post/7694564397684359208]


#### 工单状态与验收责任

性能工单可以使用 `detected`（已发现） → `triaged`（已分诊） → `investigating`（调查中） → `fixing`（修复中） → `validating`（验收中） → `resolved`（已解决）。

`false-positive`（误报）、`duplicate`（重复）、`cannot-reproduce`（按给定条件未能复现）和 `accepted-risk`（已接受风险）也都是工单终态。每次都要记下具体终态、理由、操作者和时间戳。只写“关闭”，下一位接手的人就分不清问题是修好了，还是当时没能复现。

工单至少携带指标合同、异常窗口、基线与回归版本、受影响分群、样本量、采样配置、正常/异常记录、已确认事实、候选假设、当前 owner、计划版本和回滚条件。进入 `validating` 之前，我们先把线上验收窗口、最小样本和成功条件写下来，免得结果出来之后再挑标准。

### 证据连接与数据生命周期

我们要让聚合图、单次事件、诊断制品和发布记录之间稳定互链。连接键放在哪里要留意——高基数指标可能产生大量近乎唯一的取值，把连接键放进这类标签会放大时序数据库的存储和查询成本：

| 键 | 用途 |
|---|---|
| <code>event_<wbr>id</code> | 让客户端重试产生的同一事件只入库一次 |
| <code>session_<wbr>id</code> / <code>page_<wbr>instance_<wbr>id</code> | 关联一次会话或页面实例 |
| <code>process_<wbr>instance_<wbr>id</code> | 区分进程生命周期，避免只依赖会复用的 PID |
| <code>trace_<wbr>id</code> / artifact ID | 从异常事件进入受控保存的 trace、heap dump 或 tombstone 等诊断制品 |
| <code>build_<wbr>id</code> / <code>version_<wbr>code</code> | 对齐二进制、mapping、symbols 和发布记录 |
| <code>event_<wbr>schema_<wbr>version</code> / <code>sampling_<wbr>config_<wbr>version</code> | 解释字段、算法与采样策略的变化 |

进程内阶段耗时用明确的 monotonic clock（单调不回退，不受系统校时影响），并记录是否计入休眠；跨设备和发布窗口可用 UTC wall time 关联，但须考虑设备校时误差。不同 clock domain 的原始时间戳要先换算到同一时间域再比较。回到表里的版本字段：schema 改变单位、分母或含义时升版本，数据上报端、查询端、看板和告警在同一份变更记录里写明兼容窗口。


存储按用途分层：近期聚合和可检索事件服务告警，降采样（降低时间粒度或样本密度）后的趋势用于长期比较，trace、heap、tombstone 等高敏附件单独加密、缩短保留期并记录访问审计。每个数据源都要写明 owner、日量、保留期、删除机制和停采条件。

多业务线共享平台时，`tenant_id`（租户，即一个独立业务或组织）必须来自受信任的服务端身份或发布配置。查询、缓存、附件、导出、告警和审计全程执行 tenant + role（租户与权限角色）校验；给 ID 加租户前缀只能避免碰撞，访问隔离靠的是这套校验。

### 例外机制

业务可以在明确条件下接受性能回归。我们要求例外记录包含：

- 指标、设备/CUJ、回归量和用户影响；
- 放行原因、补偿措施与风险；
- owner、批准人和到期日期；
- 计划修复版本或重新评估条件；
- 灰度观察与回滚规则。

例外到期后自动恢复原门禁。团队若决定永久调整预算，要提交预算变更评审，展示用户影响、历史趋势和替代指标。更新基线和延长例外各有各的用途；靠更新基线把回归藏起来，或者无限延长同一个例外，都不在允许的做法之内。


### 日常、版本和事故

这套机制在日常、发布前和事故时各有各的检查项，我们分开列：

#### 日常

- PR 用冒烟测试验证 CUJ 脚本，风险变更补充性能影响说明；
- nightly 在固定真机跑关键 Macrobenchmark；
- 趋势任务检查设备噪声、结果缺失和 profile 产物；
- 线上 dashboard 按版本和设备分群审计。

#### 发布前与灰度

- 固定 benchmark、metric schema 和 sampling config 版本；
- 生成并检查 Baseline/Startup Profile；
- 运行 release candidate（待发布候选版本）的完整 CUJ 集；
- 检查未关闭工单、例外和回滚开关；
- 灰度阶段按预设规则扩量或暂停。

#### 事故

- 保留异常窗口、配置和现场数据；
- 通过暂停扩量、开关、降级或回滚限制影响；
- 比较正常/异常分群并验证归因；
- 修复后同时复测线下 CUJ 与线上指标；
- 只把稳定、可重复的检测方法加入日常门禁。

事故复盘的产物可能是新 CUJ、指标、告警、lint（静态检查规则）、profile journey（生成 profile 的自动化 CUJ）或操作手册。问题若依赖偶发的外部条件，我们强行加不稳定的硬门禁就只会制造噪声，此时线上预警或人工专项更合适。

### 最小可行版本

我们先做一个可运行的最小版本，它包括：

1. 选择启动、首页和一个高频交互作为 CUJ。
2. 为每条 CUJ 写指标契约、预算和固定真机。
3. PR 检查脚本能否跑通，夜间在真机上跑完整 Macrobenchmark。
4. 生成 Baseline/Startup Profile 并检查发布产物。
5. 灰度观察启动、帧、ANR、crash、OOM 和退出原因。
6. 所有回归进入带 owner、验收和到期时间的工单。

稳定运行之后再逐步增加设备、场景和硬门禁。门禁数量不是成熟度指标——可靠覆盖高价值 CUJ、能解释失败原因、持续验收，才说明机制有效。

### 与其他章节的关系

- §7、§8、§9 解释流畅性、启动和 ANR 的平台机制。
- §15.6 说明 Macrobenchmark 的用法与回归门禁的适用范围。
- §16.3 定义性能指标契约、SLO、线上监控和保护开关。
- §16.5 讨论测试设计与统计可靠性。
- 本节把这些能力连接到采集、归因、工单、发布和验收流程，各工具的 API 教程不再重复。

在项目依赖和基线记录中，分别固定 AndroidX Benchmark、ProfileInstaller 和生成 Baseline Profile 所用构建工具的版本。

## 常见误区

最后我们把让性能工作反复返工的几个误区集中列在这里，每一条都能在前面的章节里找到对应的展开。

### 没有基线就开始改代码

没有修改前的数据，收益就没法复查，副作用也无从判断。线上问题复现不稳定时，我们可以先把版本、设备和场景分布留下来，再设计诊断版本。

### 只看均值

均值会掩盖长尾和多峰分布。启动和响应时间，我们至少把中位数和高分位放在一起看；帧数据还要区分慢帧、冻结帧、刷新率和场景状态。

### 把固定帧预算套到所有设备

16.67 ms 只是 60 Hz 的一个周期。90 Hz、120 Hz、可变刷新率和 SurfaceFlinger 调度都会改变 deadline；要拿到更直接的 deadline 和 jank 数据，我们用 FrameTimeline。

### 把工具标签当成根因

“GC”“Binder”“I/O”“GPU”只是观察到的活动。我们把它们和业务调用、线程状态、持续时间、deadline 及对照实验关联起来，才谈得上根因。自动 metric 或 AI 辅助 SQL 可以提高检索效率，结论仍要回到原始事件和源码上。

### 只改善局部指标

减少主线程耗时，可能换来后台 CPU 增加。缓存可能降低 I/O，也可能抬高内存压力。更激进的并行可能缩短单次延迟，却恶化发热后的持续性能。我们复测时要覆盖相邻指标和长时运行。

### 迷信“过早优化”这句口号

我们可以在设计阶段选择同样清晰、成本更低的实现；复杂优化则需要基线和热点数据。Jeff Dean 与 Sanjay Ghemawat 的 Performance Hints 也建议：当可读性和复杂度没有明显代价时，选择更快的方案，同时用性能剖析和基准测试验证。

## 参考资料

### 性能方法、工具与平台证据

- [Android Developers：App performance](https://developer.android.com/topic/performance)
- [Android Developers：Benchmark your app](https://developer.android.com/topic/performance/benchmarking/benchmarking-overview)
- [Android Developers：AndroidX Benchmark releases](https://developer.android.com/jetpack/androidx/releases/benchmark)
- [Android Developers：Write a Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [Android Developers：Baseline Profiles overview](https://developer.android.com/topic/performance/baselineprofiles/overview)
- [Android Developers：Debug Baseline Profiles](https://developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles)
- [Android Developers：`ProfileVerifier.CompilationStatus`](https://developer.android.com/reference/androidx/profileinstaller/ProfileVerifier.CompilationStatus)
- [Android Developers：`ProfileVerifier` 的版本与初始化限制](https://developer.android.com/reference/androidx/profileinstaller/ProfileVerifier)
- [AndroidX ProfileInstaller 1.4.1：固定版本源码包](https://dl.google.com/dl/android/maven2/androidx/profileinstaller/profileinstaller/1.4.1/profileinstaller-1.4.1-sources.jar)
- [Android Developers：`Build.VERSION.SDK_INT_FULL`](https://developer.android.com/reference/android/os/Build.VERSION)
- [Android Developers：`ProfilingManager`](https://developer.android.com/reference/android/os/ProfilingManager)
- [Android Developers：`Build.VERSION_CODES_FULL`](https://developer.android.com/reference/android/os/Build.VERSION_CODES_FULL)
- [Android Developers：Overview of system tracing](https://developer.android.com/topic/performance/tracing)
- [Android Developers：JankStats](https://developer.android.com/topic/performance/jankstats)
- [Android Developers：Android vitals](https://developer.android.com/topic/performance/vitals)
- [Android API 37：ProfilingManager API diff](https://developer.android.com/sdk/api_diff/37/changes/android.os.ProfilingManager)
- [Android API 37：ProfilingTrigger](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [AOSP android-17.0.0_r1：ProfilingManager.java](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java)
- [AOSP android-17.0.0_r1：ProfilingTrigger.java](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java)
- [AOSP android-17.0.0_r1：FrameMetrics.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/FrameMetrics.java)
- [Android Developers：`FrameMetrics` 字段版本](https://developer.android.com/reference/android/view/FrameMetrics)
- [Android Developers：窗口帧回调与报告丢失](https://developer.android.com/reference/android/view/Window.OnFrameMetricsAvailableListener)
- [AOSP android-17.0.0_r1：BLASTBufferQueue.cpp](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)
- [AOSP android-17.0.0_r1：profman.cc](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/profman/profman.cc)
- [AOSP android-17.0.0_r1：Simpleperf README](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/README.md)
- [Perfetto：Trace Analysis Overview](https://perfetto.dev/docs/quickstart/trace-analysis)
- [Perfetto：Android Jank detection with FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android 17：`SurfaceFrame::traceActuals()` 与 `setAcquireFenceTime()`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)
- [Perfetto：Callstack-based Allocation Profiling](https://perfetto.dev/docs/data-sources/native-heap-profiler)
- [Jeff Dean、Sanjay Ghemawat：Performance Hints](https://abseil.io/fast/hints.html)
- Brendan Gregg, *Systems Performance: Enterprise and the Cloud*, 2nd Edition, Addison-Wesley, 2020

### 实证研究与运行时模式

- [Liao et al., *A Comparative Study of Android Performance Issues in Real-world Applications and Literature*, arXiv:2407.05090v3](https://arxiv.org/pdf/2407.05090v3)
- [论文复现资料：Android-Performance-Analysis](https://github.com/Dianshu-Liao/Android-Performance-Analysis)
- [固定提交的统计脚本：statistic_real_world.py](https://github.com/Dianshu-Liao/Android-Performance-Analysis/blob/0716986579b2649b0f6062ab37f2a203ba078b99/Large_Scale_Exploration/statistic_real_world.py)
- [同一提交的标注数据目录](https://github.com/Dianshu-Liao/Android-Performance-Analysis/tree/0716986579b2649b0f6062ab37f2a203ba078b99/Large_Scale_Exploration/Manually_Checked_Data)
- [Android 官方：Diagnose and fix ANRs](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)
- [Android 官方：Performance measurement examples](https://developer.android.com/topic/performance/performance-measurement-examples)
- [Android 官方：Memory management overview](https://developer.android.com/topic/performance/memory-overview)
- [Android Studio：堆快照与实例引用](https://developer.android.com/studio/profile/capture-heap-dump)
- [Eclipse Memory Analyzer：支配树](https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/concepts/dominatortree.html)
- [Eclipse Memory Analyzer：查找 GC root 路径](https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/reference/inspections/path_to_gc_roots.html)
- [Android 官方：SharedPreferences](https://developer.android.com/reference/android/content/SharedPreferences)
- [Android 官方：`SharedPreferences.Editor` 的写盘与生命周期限制](https://developer.android.com/reference/android/content/SharedPreferences.Editor)
- [AOSP cached apps freezer](https://source.android.com/docs/core/perf/cached-apps-freezer)
- [Android 官方：`ApplicationExitInfo.REASON_FREEZER`](https://developer.android.com/reference/android/app/ApplicationExitInfo#REASON_FREEZER)
- [Android 17 `View.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java)
- [Android 17 `ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)
- [Android 17 `IPCThreadState.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/IPCThreadState.cpp)
- [Android 17 `CachedAppOptimizer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/CachedAppOptimizer.java)
- [Android common kernel `android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6)

### 治理、基准与发布

- [Android 官方：Benchmark in CI](https://developer.android.com/topic/performance/benchmarking/benchmarking-in-ci)
- [Android 官方：Macrobenchmark 指标及可用版本](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
- [Android 官方：Macrobenchmark 测试参数](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-instrumentation-args)
- [Benchmark 1.4.1：Macrobenchmark 源码](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar)
- [Benchmark 1.4.1：参数和配置检查源码](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.4.1/benchmark-common-1.4.1-sources.jar)
- [Android 官方：Create Baseline Profiles](https://developer.android.com/topic/performance/baselineprofiles/create-baselineprofile)
- [Android 官方：Startup Profiles](https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations)
- [AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1)
- [掘金：Android system_server 崩溃问题排查](https://juejin.cn/post/7694564397684359208)
