---
status: finalized
title: App 冷启动链路与 Binder Trace 分析
chapter: '8.2'
applicable_versions: Android 8.0 (API 26) - Android 17 (API 37)
last_verified: '2026-12-27'
last_source_verified_at: '2026-12-27'
verification_scope_note: '2026-12-27：核对进程启动、绑定与窗口时序、TTID/TTFD、AndroidX 基准条件、Profile 与 16 KB 兼容边界、Perfetto 采集与 Binder 配对、优先级及冻结语义。SQL 复查使用 API 35 公开样本，不代表 Android 17 实机性能。'
last_verified_against: AOSP android-17.0.0_r1 frameworks/base, frameworks/native, system/sepolicy and external/perfetto; kernel/common android17-6.18-2026-06_r6; AndroidX 81a15b38f0c76e5c8f3c242ba72e4bcda1daaa32; Android Developers and Perfetto docs; Trace Processor v58.2 with android_calculator_startup.pb
confidence: medium-high
sources:
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityTaskSupervisor.java
  role: process reuse, startProcessAsync, and launch transaction server path
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessList.java
  role: Process.start entry point for ActivityThread
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityThread.java
  role: ActivityThread.main, bindApplication, provider install, Application and Activity lifecycle
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/servertransaction/LaunchActivityItem.java
  role: app-side launch transaction execution
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
  role: scheduleTraversals, performTraversals, and app window first frame path
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityRecord.java
  role: onWindowsDrawn callback into ActivityMetricsLogger
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java
  role: TTID, TTFD, windowsDrawn, fullyDrawn, and ApplicationStartInfo timestamps
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ApplicationStartInfo.java
  role: API 35 startup state, type, reason and timestamps; component getter API 36+
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
  role: TTID, TTFD, startup types, reportFullyDrawn guidance
- type: official
  path: https://developer.android.com/google/play/vitals/launch-time#av
  role: Android vitals excessive startup thresholds for TTID
- type: official
  path: https://developer.android.com/topic/performance/measuring-performance
  role: current startup latency goals and percentile guidance
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
  role: Macrobenchmark startupMode and compilationMode boundaries
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
  role: StartupTimingMetric timeToInitialDisplayMs and timeToFullDisplayMs definitions
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationStartInfo
  role: public ApplicationStartInfo API availability and timestamp definitions
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/activity
  role: FullyDrawnReporter and Compose ReportDrawn APIs
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/overview
  role: Baseline Profile behavior, ProfileInstaller, Cloud Profile boundary, and 30 percent guidance
- type: official
  path: https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations
  role: Startup Profile and DEX layout optimization boundary
- type: official
  path: https://developer.android.com/topic/libraries/app-startup
  role: AndroidX App Startup InitializationProvider and Initializer behavior
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
  role: Android 15 plus 16 KB page-size compatibility and startup measurement note
- type: official
  path: https://perfetto.dev/docs/getting-started/atrace
  role: Perfetto atrace_categories and atrace_apps configuration
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs#android-startup-startups
  role: PerfettoSQL android.startup.startups and time_to_display tables
- type: aosp
  path: frameworks/native/libs/binder/IPCThreadState.cpp (BC_TRANSACTION path, freeze reply, oneway spam detection)
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/BpBinder.cpp#394
  role: BpBinder::transact to IPCThreadState on the kernel Binder path
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#5423
  role: bind timestamp, preBindApplication, expedited launch and finishAttachApplication
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java#977
  role: am start -W output and conditional TotalTime
- type: official
  path: https://developer.android.com/reference/androidx/benchmark/macro/StartupTimingMetric
  role: end frame and pre-API 29 availability of timeToFullDisplayMs
- type: official
  path: https://developer.android.com/reference/androidx/benchmark/macro/CompilationMode.Partial
  role: default BaselineProfileMode.Require and APK requirements
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/81a15b38f0c76e5c8f3c242ba72e4bcda1daaa32/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Macrobenchmark.kt#476
  role: AndroidX COLD setup order at this library revision
- type: official
  path: https://perfetto.dev/docs/concepts/config#android
  role: stdin, Android 10 pbtxt and Android 12 config storage
- type: perfetto
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/startup/time_to_display.sql#61
  role: TTID and TTFD selection and DrawFrame endpoints
- type: perfetto
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/test/data/android_calculator_startup.pb.sha256
  role: checksum for the public API 35 calculator trace, not an Android 17 benchmark
- type: kernel
  path: kernel/common/drivers/android/binder.c (binder_transaction / binder_transaction_received / binder_command / binder_return tracepoints, android17-6.18 分支)
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_internal.h#206
  role: binder_node userspace pointer and cookie
- type: kernel
  path: kernel/common/drivers/android/binder_trace.h (TRACE_EVENT definitions, android17-6.18 分支)
- type: perfetto
  path: external/perfetto/src/trace_processor/importers/ftrace/binder_tracker.cc (TxnFrame state machine)
- type: perfetto
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/binder.sql (android_binder_txns PERFETTO TABLE)
- type: perfetto
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/binder_breakdown.sql (_binder_reason, client_breakdown)
- type: obsidian
  path: DeepResearch/2026-04-29-binder-transaction-trace-analysis-perfetto.md
- type: obsidian
  path: DeepResearch/2026-05-06-binder-transaction-trace-perfetto-analysis.md
- type: obsidian
  path: DeepResearch/2026-06-13-android17-binder-ipc-async-oneway-frozen-reply-pipeline.md
- type: chapter
  path: part1-fundamentals/ch01-architecture/09-ipc-binder-performance.md (Binder IPC mechanism baseline, see 1.9)
- type: chapter
  path: part1-fundamentals/ch01-architecture/10-binder-scheduling-freezer-threadpool.md (Binder Freezer 机制, see 1.10)
- type: chapter
  path: part1-fundamentals/ch01-architecture/10-binder-scheduling-freezer-threadpool.md (Binder thread pool starvation, see 1.10)
- type: chapter
  path: part2-performance/ch08-responsiveness/02-app-cold-start-binder-trace.md (App launch stages, see 8.2)
- type: chapter
  path: part3-tools/ch14-perfetto/07-perfetto-sql-span-join-jank-cuj.md (Perfetto SQL time windows and table joins)
tags:
  - cold-start
  - warm-start
  - hot-start
  - ttid
  - ttfd
  - launch
  - startup
  - reportfullydrawn
related_chapters:
- '8.1'
- '1.3'
- '1.15'
- '2.3'
- '2.4'
- '7.1'
- '1.9'
- '1.10'
- '9.1'
section: '8.2'
last_rework_at: '2026-12-27T21:41:06+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch08-responsiveness/02-app-launch.md
- src/part2-performance/ch08-responsiveness/08-binder-trace-cold-start-analysis.md
---

# App 冷启动链路与 Binder Trace 分析

在 Perfetto 公开的一份计算器冷启动 trace 里，主线程有一笔 `relayout` 耗时约 2.82 ms。请求在等 Binder 线程派发，还是 WindowManager 接到请求后又在等别的服务？我们先从启动请求一路看到首帧，确定该查哪段时间，再沿 Binder 事务找到服务端线程。文末用这份样本复查这笔调用。

> 源码基线：AOSP `android-17.0.0_r1`（Android 17 / API 37）；内核 `android17-6.18-2026-06_r6`；Binder 部分另核对 `frameworks/native` 与 `external/perfetto`，设备也可能使用其他内核分支。文中 SDK 初始化、Zygote preload（预加载）等优化手段的收益，都要在目标设备和实际启动样本上测量。

## 从启动请求到首帧

### 启动性能要回答的三个问题

从 Launcher 发起一次普通的冷启动，会涉及 `system_server`、Zygote、应用进程、SurfaceFlinger 和显示设备。看到总耗时后，我们还要回答三个问题：

1. 本次样本属于冷启动、温启动还是热启动？
2. 测量目标是首帧可见的 TTID，还是主内容可交互的 TTFD？
3. 时间消耗发生在系统调度、进程创建、应用初始化、Activity/UI 创建，还是首帧渲染与合成？

### 冷启动、温启动与热启动

冷、温、热三种启动类型描述启动前的进程和 Activity 状态，也决定系统需要重新执行哪些工作。

| 类型 | 启动前状态 | 主要工作 | 可复现实验口径 |
| --- | --- | --- | --- |
| 冷启动 | 应用进程不存在 | 创建进程、绑定 Application、创建 Activity、生成首帧 | Macrobenchmark `StartupMode.COLD` |
| 温启动 | 常见口径是进程存活、Activity 需要重建 | 复用进程和 Application，重建 Activity / UI | Macrobenchmark `StartupMode.WARM` |
| 热启动 | 进程和目标 Activity 仍存在 | 将已有 Activity 带回前台，恢复必要状态并更新画面 | Macrobenchmark `StartupMode.HOT` |

官方启动文档对温启动的描述较宽，还包括“进程重建，但可以使用 saved instance state（已保存实例状态）”的情况。Macrobenchmark 为基准测试给出了更窄、可重复的定义：WARM 保留进程并重建 Activity。所以把线上数据和实验室数据放在一起比较之前，我们要先记下各自用的是哪一种定义。


按 Home、按返回键、从 Recents（最近任务）恢复和点击通知，留下的任务栈状态各不相同。生命周期日志可以帮我们缩小范围，但要定下启动类型，光看到 `onCreate()` 或 `onResume()` 还不够，更可靠的依据是 Perfetto 的 Android App Startups、`am start -W` 输出、Macrobenchmark 配置，以及 API 35 及以上版本的 `ApplicationStartInfo.getStartType()`。

### 冷启动时序

下面的时序图省略了权限校验、任务复用、窗口转场和错误分支，只保留影响启动性能的主要步骤：

<!-- gracker-diagram: ch08-02-02-cold-overview -->
![普通新进程 Activity 的启动主线](../../assets/diagrams/ch08/ch08-02-02-cold-overview.png)

图：主线描述必要依赖；事务可提前投递，绘制回报与实际显示另有交叠，细节见下文分图。

<details>
<summary>查看 Mermaid 源码</summary>

```mermaid
sequenceDiagram
    participant L as Launcher
    participant A as ATMS / AMS
    participant W as WMS
    participant Z as Zygote
    participant P as App process
    participant S as SurfaceFlinger / HWC

    L->>A: startActivity
    A->>A: resolve Activity and task
    A->>W: create starting window
    A->>Z: Process.start request
    Z-->>P: fork and specialize
    P->>A: attachApplication
    A-->>P: bindApplication
    P->>P: create Application
    P->>P: install providers
    P->>P: Application.onCreate
    P->>A: finishAttachApplication（常规等待分支）
    A-->>P: 生命周期事务（也可受开关提前投递）
    P->>P: Activity lifecycle and UI creation
    P->>W: add app window
    P->>P: Choreographer traversal and DrawFrame
    par 绘制上报与系统计时
        P-->>W: finishDrawing / 窗口绘制同步
        W->>A: app windows drawn
        A->>A: record Framework TTID
    and buffer 与显示链路
        P->>S: submit buffer / transaction + fence
        S->>S: compose and present
    end
```

</details>

图中的“app windows drawn”是窗口绘制上报触发 Framework 计时的回调点。到这里为止，我们拿到的都还只是软件侧的绘制回报，GPU 完成、HWC present 和面板发光各有各的时刻。它和实际 present 谁先谁后，受提交、IPC 和调度影响，所以要按同一 buffer 的 trace 去核对先后，事先假定它必定早于面板点亮会出错。

#### 启动请求、任务解析与 starting window

Launcher 通过 Activity API 发起启动，Binder 请求随后进入 `ActivityTaskManagerService`（ATMS）。系统解析 Intent、权限、后台启动限制，以及 Task 与 Activity 的复用关系，并为本次启动建立计时记录。

WindowManager 可以先显示 starting window（启动占位窗口）。从 Android 12（API 31）开始，系统在冷启动和温启动时提供默认启动画面。它不算目标 Activity 的首帧。旧版应用如果还用一个专门的 Activity 显示启动页，用户可能连续看到两次启动画面，还要等额外的 Activity 创建和转场。迁移到 [SplashScreen API](https://developer.android.com/develop/ui/views/launch/splash-screen/migrate) 时，要把这个中间页也一起检查。


#### 进程选择与 Zygote fork

`ActivityTaskSupervisor.startSpecificActivity()` 会先检查目标进程是否存在、是否已经注册了可用的应用线程：

- `WindowProcessController.hasThread()` 为真时，系统可进入 `realStartActivityLocked()`；
- 进程不可用时，系统走 `startProcessAsync()`。

<!-- gracker-diagram: ch08-02-04-process-selection -->
![Activity 启动时的进程选择](../../assets/diagrams/ch08/ch08-02-04-process-selection.png)

图：已注册应用线程可复用；否则异步请求创建进程。

需要创建进程时，普通应用走 `ProcessList.startProcessLocked()`、`Process.start()` 和 `ZygoteProcess`。在图示的按需 fork 路径上，`ZygoteProcess` 通过本地 socket 向匹配目标 ABI 的 Zygote 发送参数。Zygote fork 出子进程，再为它设置 UID、GID、SELinux 上下文和运行时参数，这一步称为 specialize（专门化）。应用入口通常是 `ActivityThread.main()`。

如果设备启用了 [USAP 池](https://source.android.com/docs/core/runtime/zygote)，且本次请求符合条件，系统可以直接把一个预先 fork 好、尚未专门化的进程交给应用。这样一来，我们在启动窗口内可能找不到对应的 fork。判断是否冷启动，看的是启动前有没有可复用的目标应用进程。

Zygote 已经加载好的 Framework 类、资源和部分 native 映射，子进程可以通过 Copy-on-Write（写时复制）共享：只读时多个进程用同一批物理页，发生写入时才复制。这样能减少重复加载和内存占用。不过共享机制本身回答不了“应用代码的类加载完了没有、共享页还驻留在内存里没有”，preload 的收益还取决于系统版本、厂商列表、内存压力和启动路径，具体设备上的覆盖比例，我们实测了才有数。


#### ActivityThread 与 attachApplication

`ActivityThread.main()` 创建应用主线程环境和主 Looper（消息循环）。`ActivityThread.attach()` 通过 `ActivityManagerService.attachApplication()` 告知系统应用线程已经可用。系统随后向应用侧的 `ApplicationThread` 发送 `bindApplication`，应用主线程处理 `BIND_APPLICATION` 消息并进入 `handleBindApplication()`。

这一阶段在 r1 主线程 trace 中通常标为 `bindApplication`，其中包含的工作远多于 `Application.onCreate()`：

- 建立 `LoadedApk`、Context、ClassLoader 和运行时配置；
- 创建并 `attach()` Application；
- 安装系统下发的 ContentProvider；
- 调用 `Instrumentation.onCreate()`；
- 调用 `Application.onCreate()`；
- 处理字体、网络安全和图形环境等进程级配置。

在普通启动路径上，`handleBindApplication()` 先调用 `makeApplicationInner()`。如果有分配给本进程的 Provider，且不处于 `restrictedBackupMode`，接下来才会调用 `installContentProviders()`。之后，`Instrumentation.callApplicationOnCreate()` 进入应用回调。所以只测 `Application.onCreate()`，会漏掉这批 Provider 里已经做完的 SDK 初始化。

<!-- gracker-diagram: ch08-02-07-bind-order -->
![Provider 为何先于 Application.onCreate](../../assets/diagrams/ch08/ch08-02-07-bind-order.png)

图：Application 对象已创建和 attach 后才安装 Provider；Application.onCreate 在其后。

#### ClientTransaction 与 Activity 生命周期

r1 中，`handleBindApplication()` 接近结束时会同步调用 `finishAttachApplication(mStartSeq, timestampApplicationOnCreateNs)`。常规等待分支里，AMS 收到这个调用才推进待启动的 Activity。如果 `expediteActivityLaunchOnColdStart` 开启，或者 AMS 没有启用等待，服务端可能更早投递事务。所以我们在 trace 上要分开看“事务投递到 Binder”和“应用主线程开始执行生命周期”这两个时刻。

`ActivityTaskSupervisor` 会为新建的 Activity 构造 `LaunchActivityItem`，如果这个 Activity 还要进前台，就再附带一个 `ResumeActivityItem`。系统通过 `ClientTransaction` 把生命周期操作发给应用。`LaunchActivityItem.execute()` 在应用侧调用 `handleLaunchActivity()`，随后进入 `performLaunchActivity()`。

<!-- gracker-diagram: ch08-02-06-attach-finish-gate -->
![绑定应用与生命周期投递的两条时间线](../../assets/diagrams/ch08/ch08-02-06-attach-finish-gate.png)

图：常规等待分支由 finishAttach 推进 Activity；开关也可提前投递，但 App 主线程按实际消息与依赖执行。

`performLaunchActivity()` 创建 Activity 实例和对应的 Activity Context，执行 `Activity.attach()`，再调用 `onCreate()`。`TransactionExecutor` 根据目标生命周期继续执行 `onStart()` 和 `onResume()`。启动 Activity 中常见的首屏工作包括：

- `setContentView()` 中的 XML inflate（解析并创建 View），或 Compose `setContent {}` 后的初始 composition（组合）；
- ViewModel、依赖注入和 saved state 恢复；
- 同步资源解析、主题和 drawable 创建；
- 首屏数据读取与 UI 状态构建。

上面这条路径说的是典型的 View 页面。无界面、透明、跳板或延迟安装内容的 Activity 可能走别的路，系统对 `setContentView()` 也没有强制要求，所以我们看 trace 时，以实际出现的 slice 为准。

<!-- gracker-diagram: ch08-02-08-client-transaction -->
![从 ClientTransaction 到 Activity 与 UI](../../assets/diagrams/ch08/ch08-02-08-client-transaction.png)

图：LaunchActivityItem 驱动创建；前台目标按事务执行后续生命周期，XML inflate 只是一种 UI 路径。

#### 窗口、遍历与首帧

Activity 进入 resume 阶段后，DecorView 会被加入 WindowManager；应用进程创建 `ViewRootImpl`，并向 WMS 注册窗口。首帧的应用侧路径通常包括：

1. `ViewRootImpl.scheduleTraversals()` 向 Choreographer 请求一次 traversal（界面遍历）；
2. VSync 到来后执行 `performTraversals()`；
3. View 页面完成 measure、layout 和 draw，Compose 页面完成相应的 composition、layout 和 draw；
4. UI Thread 更新渲染节点，RenderThread 执行 `DrawFrame` 并提交 GPU 工作；
5. buffer 提交给 SurfaceFlinger；
6. SurfaceFlinger 选择 buffer、完成合成，并交给 HWC present（提交显示）。

`ActivityRecord.onWindowsDrawn()` 会调用 `ActivityMetricsLogger.notifyWindowsDrawn()`。这是窗口绘制路径上的系统观测点：Framework 在这里通过 `SystemClock.uptimeNanos()` 记录 `START_TIMESTAMP_FIRST_FRAME`，并结束 Framework 统计的窗口绘制启动区间，平台对 TTID 的统计就到这一刻为止。它观测到的是软件侧的绘制回报，SurfaceFlinger 合成、HWC present 和面板扫描仍可能发生在这个时间点之后。


### TTID 与 TTFD

#### TTID：目标 Activity 的首帧

TTID（Time to Initial Display，首帧显示时间）统计从系统收到启动请求，到目标 Activity 首帧完成所用的时间。冷启动包含进程创建、Application 和 Activity 初始化，温启动会跳过部分进程工作，热启动主要反映 Activity 恢复和重新显示。

Logcat 中的 `Displayed` 行记录的是 TTID。Google Play 的 [Android Vitals 启动时间文档](https://developer.android.com/google/play/vitals/launch-time#av)也用 TTID 判断启动是否过长（excessive startup），列出的告警线如下：

- 冷启动达到 5 秒；
- 温启动达到 2 秒；
- 热启动达到 1.5 秒。

[Android 性能度量指南](https://developer.android.com/topic/performance/measuring-performance)给出的体验目标是冷启动低于 500 ms、温启动低于 200 ms、热启动低于 150 ms。这里量的是用户点击应用图标、通知等入口后，要等多久才能在屏幕上看到自己的数据。

拿 TTID 对照这些目标前，我们先核对计时的起点和终点。r1 的 `ActivityMetricsLogger` 从创建 `LaunchingState` 时开始计时，到目标窗口报告 drawn 为止。连续跳转时还可能沿用已有的 `LaunchingState`，这时计时起点落在它最初的创建时刻，早于最后一次 `startActivity()`。如果 Splash 消失后的首帧只画出了页面外壳、骨架屏或空列表，即使 TTID 缩短了，用户也可能还在等数据。想知道主内容什么时候可用，就要看 TTFD。

我们还要按设备档位和业务入口分组，为每组的 P50、P90、P95、P99 分别定目标，也约定允许多大比例的样本超时。测性能时，用接近线上配置的 release 构建，别用 debug 构建。


#### TTFD：应用声明的可用状态

TTFD（Time to Full Display，完整显示时间）和 TTID 用同一个启动起点，终点换成应用报告 fully drawn 的时刻。应用应该在主内容已经显示、主要交互已经可用时调用 `reportFullyDrawn()`：图片、列表或本地数据如果是首屏可用的条件，就等它们就绪再报；与首屏无关的预取、埋点上传和后台同步，则别拖住这个时刻。

`ActivityMetricsLogger.notifyFullyDrawn()` 会先检查窗口是否已经 drawn（完成首帧绘制）。应用如果报得太早，Framework 会把报告推迟，确保 TTFD 不早于 TTID。这道保护管的只是时间顺序，业务到底可不可用，仍然由应用自己定义；就绪条件定错了，TTFD 跟着失真。

从 [AndroidX Activity 1.7.0](https://developer.android.com/jetpack/androidx/releases/activity#1.7.0) 起，`ComponentActivity` 提供 `FullyDrawnReporter`，可以汇总多个异步就绪条件。下面是 Activity 中的代码片段，加载首屏数据和提交 UI 的两个挂起函数由应用实现：

```kotlin
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    setContentView(R.layout.activity_home)

    fullyDrawnReporter.addReporter()
    lifecycleScope.launch {
        val result = try {
            Result.success(viewModel.awaitInitialContent())
        } catch (cancelled: CancellationException) {
            throw cancelled // 销毁/取消不把仍未就绪的页面报为 fully drawn
        } catch (error: Exception) {
            Result.failure(error)
        }
        // 应用自定义挂起函数：提交成功/可交互错误 UI，等待必要异步提交完成。
        renderInitialStateAndAwaitCommit(result)
        fullyDrawnReporter.removeReporter()
    }
}
```

所有 reporter 计数都移除后，reporter 会经 executor 安排报告，`ComponentActivity` 的实现还会和绘制回调配合。不过这一刻只能说明应用声明了就绪，并不证明画面已经实际 present。所以我们在业务侧要先提交成功或可交互的错误 UI，再减计数；只在 `finally` 里减计数，会把失败、取消但仍停在 loading 的页面误报为就绪。

Activity 销毁导致的取消，这次 TTFD 缺席就让它缺席，报告成功只会污染数据。仍存活的页面如果用新任务替换旧任务，要把 readiness 条件正确交接过去；异步 Diff、图片等必需的 UI 提交，也要等到约定条件完成后再移除 reporter。


Compose 页面可以使用 `ReportDrawn`、`ReportDrawnWhen` 或 `ReportDrawnAfter` 表达相同的就绪条件。判断依据应是用户能否使用页面，无须等待所有后台任务结束。

### API 35+：ApplicationStartInfo

Android 15（API 35）引入了 `ApplicationStartInfo`，一条记录描述进程为何启动、由哪类组件触发、属于哪种启动类型、当前到达什么状态，以及各阶段的 monotonic（单调递增时钟）纳秒时间戳。Activity、Service、Provider、Broadcast 等入口都可能产生这样的记录，所以我们先核对它的启动原因、状态和样本身份。`getStartComponent()` 从 API 36 才公开，API 35 上拿不到这个 getter；在 API 35 上，`getReason()` 和组件类型也不是一一对应的关系，要结合入口与 trace 复核。


常用字段如下：

| 字段 | 含义 | 读取边界 |
| --- | --- | --- |
| `getStartupState()` | `STARTED`、`ERROR` 或 `FIRST_FRAME_DRAWN` | 返回时记录可能仍在收集中 |
| `getStartType()` | `COLD`、`WARM`、`HOT` 或 `UNSET` | `FIRST_FRAME_DRAWN` 状态才保证已设置 |
| `getStartComponent()`（API 36+） | 触发进程的组件类型 | API 35 无该公开 getter；Service start 不能当成 Activity TTID |
| `getReason()` | Launcher、Job、Provider、Service 等具体原因 | 用于拆分入口 |
| `getStartupTimestamps()` | 各阶段的 monotonic 纳秒时间戳 | 不同状态和启动类型对应不同的 key |

API 只保证部分状态下必定存在对应时间戳，读取时要按状态分开处理：

- `START_TIMESTAMP_LAUNCH` 在 `STARTED` 状态可用；
- `ERROR` 状态不保证有更多时间戳；
- 按 API 文档，`FIRST_FRAME_DRAWN` 状态还应有 bindApplication、Application onCreate 调用点和 first frame 时间戳。实际读数时仍要逐项查 key，尤其是复用进程、没有重新执行绑定的样本；
- `FULLY_DRAWN` 依赖应用调用 `reportFullyDrawn()`；
- `FORK`、initial RenderThread frame 和 SurfaceFlinger composition complete 都应作为可选 key 读取。

`ActivityManager.getHistoricalProcessStartReasons(maxNum)` 按从新到旧的顺序返回记录。最新一条可能还没结束，也可能属于服务启动。我们先核对记录身份、状态与入口，再把选好的记录传给下面的函数。它只算阶段差值，不判断这条记录能否用于统计 Activity TTID：

```kotlin
@RequiresApi(35)
fun readStartPhases(info: ApplicationStartInfo): Map<String, Double?> {
    val timestamps = info.startupTimestamps

    fun deltaMs(startKey: Int, endKey: Int): Double? {
        val start = timestamps[startKey] ?: return null
        val end = timestamps[endKey] ?: return null
        if (end < start) return null // 异常样本另记，不夹成零耗时
        return (end - start) / 1_000_000.0
    }

    return mapOf(
        "launch_to_fork_ms" to deltaMs(
            ApplicationStartInfo.START_TIMESTAMP_LAUNCH,
            ApplicationStartInfo.START_TIMESTAMP_FORK,
        ),
        "bind_to_application_onCreate_entry_ms" to deltaMs(
            ApplicationStartInfo.START_TIMESTAMP_BIND_APPLICATION,
            ApplicationStartInfo.START_TIMESTAMP_APPLICATION_ONCREATE,
        ),
        "launch_to_first_frame_ms" to deltaMs(
            ApplicationStartInfo.START_TIMESTAMP_LAUNCH,
            ApplicationStartInfo.START_TIMESTAMP_FIRST_FRAME,
        ),
        "launch_to_sf_composition_ms" to deltaMs(
            ApplicationStartInfo.START_TIMESTAMP_LAUNCH,
            ApplicationStartInfo.START_TIMESTAMP_SURFACEFLINGER_COMPOSITION_COMPLETE,
        ),
    )
}
```

r1 的 AMS 在 `preBindApplication()` **之前**就记下了 `START_TIMESTAMP_BIND_APPLICATION`，随后才发送 `thread.bindApplication()`。应用主线程则在 `Instrumentation.callApplicationOnCreate()` 前取 `START_TIMESTAMP_APPLICATION_ONCREATE`。两者之差是一段经过时间，覆盖服务端准备、oneway 投递、主线程排队、创建 Application 和安装 Provider，范围比 `handleBindApplication()` 的 CPU 时间宽，又停在 `Application.onCreate()` 之前。想知道回调跑了多久，要在回调里加 trace section，或者做方法级分析。

同一条记录里的 monotonic 时间戳可以直接相减。叠到 Perfetto 时间轴上看时，先用 [ClockSnapshot](https://perfetto.dev/docs/concepts/clock-sync) 对齐时钟域。Android 上 trace 通常用 `CLOCK_BOOTTIME`，它和 `CLOCK_MONOTONIC` 对系统休眠的计时方式不同。另有一条例外要单独标记：API 文档注明，Android 16（BAKLAVA）及更早版本的 Service 启动记录中，`START_TIMESTAMP_LAUNCH` 可能不正确，以它为起点算出的延迟不可信。


### 四类测量工具

指标定义好了，剩下的是拿数据。四类工具各管一段，我们依次看：

#### `adb shell am start -W`

下面的命令会先停止目标应用，再发起启动并等待结果，适合快速检查单次冷启动和 `Displayed` 时间：

```bash
adb shell am start -S -W \
  -a android.intent.action.MAIN \
  -c android.intent.category.LAUNCHER \
  -n com.example.app/.MainActivity
```

`-S` 会改变现场。r1 的 `ActivityManagerShellCommand` 先强停目标包，之后才开始计 `WaitTime`。`-W` 等到启动返回后，先看 `Status` 是否超时，再看 `LaunchState` 和实际启动的 `Activity`。`TotalTime` 来自启动结果，只有值非负才会打印；`WaitTime` 是命令侧的等待区间。遇到跳板页或重定向，我们要把这两个数和目标页的 TTID 分开看。旧文档里的 `ThisTime` 不在 r1 的输出中。

#### Logcat

r1 的 `ActivityMetricsLogger` 只为冷、温启动打印 `Displayed` 和 `Fully drawn`，后者还需要应用有效上报。`Displayed` 中的耗时取自 `windowsDrawnDelayMs`。热启动本来就不打印这两行，样本里没有它们是正常现象，启动是否发生、日志是否完整，要从别的记录确认。官方文档示例中另有带 `total` 的格式，它还计入此前已启动但未显示的 Activity；r1 的 `logAppDisplayed()` 不输出这个字段。

Logcat 时间可以帮助定位样本，但它只是个起点：记录日志本身会带来一定扰动，而且看不到线程调度、Binder、I/O 和渲染细节，这些要靠后面的工具。


#### Macrobenchmark

Macrobenchmark 可以固定启动类型、编译模式、迭代次数和入口，并自动保存 Perfetto trace。被测应用用接近 release 的构建，开启 `profileable`，关闭 `debuggable`。下面的测试用 [`CompilationMode.Partial()`](https://developer.android.com/reference/androidx/benchmark/macro/CompilationMode.Partial)，默认要求安装 Baseline Profile。目标 APK 需要包含 ProfileInstaller，并用 AGP 7.0 或更高版本打包该 Profile；安装失败时测试会报错。

```kotlin
@get:Rule
val benchmarkRule = MacrobenchmarkRule()

@Test
fun coldStartup() = benchmarkRule.measureRepeated(
    packageName = "com.example.app",
    metrics = listOf(StartupTimingMetric()),
    compilationMode = CompilationMode.Partial(),
    startupMode = StartupMode.COLD,
    iterations = 10,
    setupBlock = {
        pressHome()
    },
) {
    startActivityAndWait()
}
```

[`StartupTimingMetric`](https://developer.android.com/reference/androidx/benchmark/macro/StartupTimingMetric) 用 `timeToInitialDisplayMs` 表示首帧耗时。`timeToFullDisplayMs` 还要找到包含 `reportFullyDrawn()` 信号或在信号之后的第一帧，计到这一帧渲染结束。API 29 之前可能拿不到这个指标，缺值就按缺值保留。

`StartupMode.COLD` 会在迭代间终止进程，还可能清理缓存（见 2.3）。WARM 和 HOT 则保留进程。只比较业务代码时，固定 `CompilationMode`；专门测 Baseline Profile 收益时，要写清哪组安装了 Profile、哪组没有，以及两组各自的编译设置。

<!-- gracker-diagram: ch08-02-15-cold-cache-protocol -->
![手工强停与 Macrobenchmark COLD 的差别](../../assets/diagrams/ch08/ch08-02-15-cold-cache-protocol.png)

图：手工强停和 Macrobenchmark COLD 都可以重建进程，缓存状态却未必相同。对比时记录库版本与清理结果。

#### Perfetto

Perfetto 用于定位启动时间花在了哪个阶段。界面中的 Android App Startups derived metric（派生指标）会给出启动区间和类型，随后可以展开检查：

- `system_server` 的 `launchingActivity#...`、进程创建和 Binder；
- 应用主线程的 `bindApplication`、`activityStart`、class loading、ContentProvider 和自定义 trace；
- View 的 `performTraversals`，Compose 的 composition/layout/draw；
- RenderThread `DrawFrame`、GPU、FrameTimeline；
- SurfaceFlinger、HWC 和厂商 display trace。

较新的 trace processor 标准库可以直接查询启动类型、TTID 和 TTFD。下面的 SQL 会列出指定包的启动记录，并关联首帧和完整显示时间：

```sql
INCLUDE PERFETTO MODULE android.startup.startups;
INCLUDE PERFETTO MODULE android.startup.time_to_display;

SELECT
  s.startup_id,
  d.upid,
  s.startup_type,
  s.dur / 1e6 AS startup_slice_ms,
  d.time_to_initial_display / 1e6 AS ttid_ms,
  d.time_to_full_display / 1e6 AS ttfd_ms,
  d.ttid_frame_id,
  d.ttfd_frame_id
FROM android_startups AS s
LEFT JOIN android_startup_time_to_display AS d
  USING (startup_id)
WHERE s.package = 'com.example.app'
ORDER BY s.ts;
```

如果应用没有报告 TTFD，或者 trace 没覆盖到对应帧，`ttfd_ms` 可以为空。r1 的 [`time_to_display.sql`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/startup/time_to_display.sql) 用选中帧的 RenderThread `DrawFrame*` 切片结束时间减去启动起点。TTID 取首帧候选，TTFD 取包含或晚于 fully-drawn 信号的候选帧。这个端点和 Framework 的窗口绘制回报、SurfaceFlinger 的 present、面板发光要分开记录。

r1 选帧时按进程和时间关联，候选范围没有用下一次启动截断。部分查询先按 `startup_id` 分组，再按帧时间排序，组内取到的未必是最早一帧。最终输出的 `upid` 来自 `_ttid`，两张表却只按 `startup_id` 关联。所以遇到同包多进程、连续启动或缺帧，我们要拿两个 frame ID 分别回查 `android_frames` 的进程和时间，再对照窗口轨道。若 `draw_frame_count` 大于 1，还要展开看各次绘制，表里只选了一个 `draw_frame_id`。

<!-- gracker-diagram: ed08-02-display-observation-endpoints -->
![启动显示指标的三类观测端点](../../assets/diagrams/ch08/ed08-02-display-observation-endpoints.png)

图：三行分别按工具定义观测。Framework / Logcat 以目标窗口 drawn 与 fully drawn 计时，应用负责业务就绪。本文 r1 Perfetto 指标取选定的 RenderThread DrawFrame 结束作为代理端点，并需复核 startup、进程、窗口与帧。GPU、SF、HWC present 和面板结果另按同一 buffer 追踪。跨行位置不表示固定先后或时长，行间换算没有固定的 VSync 偏移可用，跨时钟域叠加还需转换。

### Application 与 Provider 的启动成本

#### ContentProvider 早于 Application.onCreate

排查从 Manifest 合并后的最终 Provider 列表开始：WorkManager、Firebase、图片库、APM（应用性能监控）、广告、推送和自定义 SDK，都可能通过 Provider 自动初始化。Provider 的 `onCreate()` 在应用主线程上执行，而且早于 `Application.onCreate()`，所以这里面任何同步磁盘、数据库、Binder 或类加载，都会把 Activity 创建往后推。

检查时应同时查看：

- 应用源 Manifest 与依赖合并后的最终 Manifest；
- `bindApplication` 内 Provider 安装相关 slice；
- SDK 是否提供关闭自动初始化或按需初始化的配置；
- 当前启动入口是否需要这项初始化，例如 Launcher 入口和 push / service 进程可能依赖不同组件。


#### Application.onCreate

Application 回调适合建立所有进程入口都需要、且耗时可控的进程级状态。常见风险包括：

- 同步读取 SharedPreferences、文件、数据库或 keystore；
- 主线程等待 Binder、锁、线程池 `Future` 或网络；
- 一次创建完整依赖图和大量单例；
- 初始化当前入口用不到的 SDK；
- 大量反射、序列化、类加载和 native library 加载；
- 为“异步化”同时启动过多任务，争抢启动线程需要的 CPU、I/O 和内存带宽。

把工作挪到后台线程，改变的只是执行位置。后台任务如果占满高性能 CPU 核心、触发大量缺页，或者持有主线程需要的锁，TTID 仍可能变差。所以每一项延迟初始化，都要写清楚触发条件、执行线程、依赖、完成时限和失败策略。

<!-- gracker-diagram: ch08-02-18-app-background-contention -->
![后台初始化仍会影响首帧](../../assets/diagrams/ch08/ch08-02-18-app-background-contention.png)

图：换线程只改变执行位置；后台竞争 CPU、I/O、内存带宽或锁仍能拉长首帧关键路径。

#### 多 DEX 与 ART

Android 8.0 到 Android 17 的 ART 原生支持多 DEX；Android 5.0 以下版本里 `MultiDex.install()` 的解压和安装问题，属于历史兼容路径，和本文的平台基线无关。

单个 DEX 最多引用 65,536 个方法，这是文件格式限制。要查启动为什么慢，还得看类在 DEX 里的布局、页缓存、校验和类加载，以及代码走的是解释执行、JIT（即时编译）还是 AOT（提前编译）。可以对照 class loading slice、文件 I/O、编译过滤器和 Macrobenchmark 的编译模式逐项排查。


### AndroidX App Startup

AndroidX App Startup 让多个支持它的组件共享一个 `InitializationProvider`，并通过 `Initializer.dependencies()` 声明初始化顺序。这样可以减少多个独立 Provider 带来的框架开销，也更容易看清组件之间的依赖关系。

下面的 `Initializer` 表示 Telemetry 必须在配置组件完成初始化后才能创建：

```kotlin
class TelemetryInitializer : Initializer<Telemetry> {
    override fun create(context: Context): Telemetry =
        Telemetry.create(context)

    override fun dependencies(): List<Class<out Initializer<*>>> =
        listOf(ConfigInitializer::class.java)
}
```

App Startup 会先初始化 `ConfigInitializer`，再调用 `TelemetryInitializer.create()`。无论是直接注册，还是被其他 eager Initializer 当作依赖发现，`Initializer` 仍然在 `InitializationProvider.onCreate()` 里执行，并且早于 `Application.onCreate()`。共享 Provider 只是把这些初始化集中到一处；要把工作挪到后台线程或推迟初始化时间，还得我们自己安排。

如果不需要提前初始化，在应用 Manifest 里给对应的 `<meta-data>` 加上 `tools:node="remove"`，再检查合并结果。比如只删掉 `ConfigInitializer` 的直接注册，`TelemetryInitializer` 仍会通过 `dependencies()` 找到它。等所有自动初始化的依赖都断开后，再按需调用 `AppInitializer.initializeComponent()`。手动调用仍在调用线程同步执行。没有接入 App Startup 的第三方 Provider，要另查 SDK 的关闭开关和初始化入口。

<!-- gracker-diagram: ch08-02-20-app-startup-reachability -->
![App Startup 依赖图决定是否仍会提前初始化](../../assets/diagrams/ch08/ch08-02-20-app-startup-reachability.png)

图：删除组件自己的 metadata 后，若仍是其他 eager Initializer 的依赖，仍会在 Provider 中执行。

### 首帧 UI 的成本

#### View 页面

XML 页面通常依次经历 inflate、measure、layout 和 draw。inflate 包括解析 XML 与主题属性、构造 View 和加载相关资源。measure / layout 的开销取决于树结构、自定义 View、约束和重复测量。draw 还可能触发 drawable 解析、文本布局、bitmap 解码或 GPU 上传。

减少层级只是可以尝试的手段之一，`ConstraintLayout`、嵌套容器和自定义布局哪种更快，要由首帧 trace 与基准测试来判断。用 [`AsyncLayoutInflater`](https://developer.android.com/reference/androidx/asynclayoutinflater/view/AsyncLayoutInflater) 时，父容器的 `generateLayoutParams()` 要能安全地跨线程调用，View 构造时也要避开 `Handler` 的创建和 `myLooper()` 调用。后台构造失败会回到 UI 线程重试。即使异步 inflate 成功，如果首帧必须等它完成，TTID 也未必缩短。


#### Compose 页面

Compose 首帧包含初始 composition、measure / place 和 draw。启动期间读取磁盘、执行复杂集合变换、同步创建图片，或一次组合大量不可见节点，都会延长主线程或 RenderThread 路径。可以按可见状态做条件组合，把次要 tab、错误详情和屏外内容推迟，但要避免首帧之后立刻再来一次更耗时的重组。


#### 图片与资源

首帧只同步准备当前可见且必需的资源。图片解码、`VectorDrawable` rasterization（栅格化）、字体加载和主题资源解析，都可能出现在 trace 里。用占位内容时，我们要给真实内容预留尺寸，免得资源到达后再来一次大范围的重新布局。减少首帧工作的前提，是界面仍可交互、内容不闪烁。


### Profile 优化的三层含义

#### Baseline Profile

Baseline Profile 随应用或库一起交付热点类和方法规则，ART 可以对覆盖到的路径做 AOT（运行前）编译，具体可能发生在安装时，也可能发生在后台优化阶段。所以首次运行有没有拿到编译收益，取决于系统版本、安装渠道和 profile 的安装/编译状态。例如 API 26–27 常靠 ProfileInstaller 首次写入后再等后台优化，首次启动时 AOT 做完没有，要按当时的安装与编译状态确认。

官方文档给出的“覆盖代码路径约有 30% 执行速度提升”是一个总体经验值，我们自己的 TTID 能缩短多少，要按应用实测。

生成 profile 后要确认：

- 启动、通知、深链等主要入口是否被覆盖；
- release 构建经过 R8 后，规则仍被正确重写和打包；
- 目标设备上的安装状态与编译过滤器符合预期；
- `CompilationMode.None`、`Partial` 与 `Full` 的 Macrobenchmark 差异符合解释。


#### Startup Profile

Startup Profile 是 Baseline Profile 中用于构建期 DEX layout（文件布局）的规则子集。R8 / D8 据此安排启动相关类和方法，尽量减少跨 DEX 读取和页面访问。它可以和 ART 的 AOT 编译一起用。如果启动代码仍分散在多个 DEX 中，收益可能打折。

先确认 release 构建启用了 R8，再查 DEX 布局优化是否生效。AGP 8.1–8.2 需要在应用模块的 `baselineProfile {}` 里设 `dexLayoutOptimization = true`，从 AGP 8.3 起默认开启。只看到 `startup-prof.txt` 只是第一步，APK 里的布局有没有真的变化，要另外确认。

#### Cloud Profile

Cloud Profile 由 Google Play 汇总真实用户设备上的热点，再下发给后续安装或更新应用的设备，支持 Android 9（API 28）及更高版本。它要积累足够的样本，可能在版本发布数小时到数天后才开始分发。一旦离开 Google Play 渠道，Cloud Profile 就未必存在，好在 APK 内的 Baseline Profile、ProfileInstaller 和设备本地的 ART 优化仍可独立工作，具体安装行为要按分发渠道验证。

<!-- gracker-diagram: ch08-02-24-profile-three-layers -->
![三类 Profile 分别改变哪一层](../../assets/diagrams/ch08/ch08-02-24-profile-three-layers.png)

图：Baseline 用于覆盖代码的 ART 编译，Startup 用于构建期 DEX 布局，Cloud 从 Play 的用户样本分发。

### 16 KB page size 与启动耗时

从 Android 15 开始，AOSP 支持页大小为 16 KB 的设备。应用或 SDK 带有 native 库时，要检查 ELF 段对齐、预编译依赖，以及代码里写死的页大小。未压缩的 `.so` 还要检查 APK 内的 ZIP 对齐。设备开启 16 KB 兼容模式后，部分未对齐的应用也能启动，所以“能启动”和“已适配”是两回事，适配与否按上面的检查项确认。纯 Java / Kotlin 应用也建议在 16 KB 环境里回归测试。

[Google Play 的兼容要求](https://developer.android.com/guide/practices/page-sizes)针对 64 位设备上以 Android 15（API 35）及以上为目标平台的应用。文档注明，从 2027 年 2 月 1 日起，这类应用要支持 16 KB 页才能发布更新。

Google 的初始测试显示，系统存在内存压力时，样本中的应用启动时间平均降低 3.16%，部分样本改善更多；这只是在一组受控测试里得到的结果，换一个应用或设备就要重新测。更大的页会同时改变页表、TLB（地址转换缓存）、页内空间浪费、缺页和 COW 粒度，所以缺页次数会减少多少，要把这些因素一起算进去，页大小的倍数本身给不出答案。


比较 4 KB 和 16 KB 环境下的启动表现时，要用同一设备或等价的平台配置，固定 APK、编译状态、缓存、温度和内存压力，再分别看缺页、I/O、CPU time（线程实际占用 CPU 的时间）和 TTID；只盯 `bindApplication` 之前那一段，会漏掉后面大半个启动过程。

### 诊断顺序

1. 固定入口、账号状态、缓存、启动类型、编译模式和设备状态。
2. 同时记录 TTID 与 TTFD，确认 `reportFullyDrawn()` 语义。
3. 从 Perfetto Android App Startups 区间定位最慢样本。
4. 将时间分为进程启动、BindApplication、Provider、Application、Activity、UI Thread、RenderThread / GPU 和 SurfaceFlinger 等阶段。
5. 对长片段检查线程状态、Binder 对端、锁、I/O、缺页、GC、CPU 频率和温控。
6. 用自定义 trace 缩小应用代码的排查范围，再选择推迟、移除、缓存、并行或 Profile 优化。
7. 在相同测试协议下复测多轮，报告分位数和回归样本。

性能采集本身也有开销。方法 trace 比系统 trace 更重，适合在排查范围已经缩小之后再用。冷缓存、force-stop、重启设备和清除数据代表的是不同的实验条件，混在同一个“冷启动”标签下，对比就会失真。


### 启动链路的 Framework 源码入口

- [`ActivityTaskSupervisor.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityTaskSupervisor.java)：进程复用判断、`startSpecificActivity()` 与 `LaunchActivityItem`。
- [`ProcessList.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessList.java)：`startProcessLocked()` 与 `Process.start()`。
- [`Process.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Process.java)：应用进程启动入口。
- [`ZygoteProcess.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/ZygoteProcess.java)：Zygote socket 通信。
- [`ActivityThread.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityThread.java)：`ActivityThread.main()`、`handleBindApplication()`、Provider 安装和 Activity 生命周期。
- [`LaunchActivityItem.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/servertransaction/LaunchActivityItem.java)：应用侧 Activity launch transaction。
- [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)：窗口接入、遍历与首帧调度。
- [`ActivityRecord.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityRecord.java)：窗口 drawn 回调。
- [`ActivityMetricsLogger.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java)：TTID、TTFD 与 ApplicationStartInfo 时间戳。
- [`ApplicationStartInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ApplicationStartInfo.java)：启动类型、状态、原因与 timestamp key。

### 启动链路的官方核对入口

- [App startup time: TTID, TTFD and startup types](https://developer.android.com/topic/performance/vitals/launch-time)
- [App startup analysis and optimization](https://developer.android.com/topic/performance/appstartup/analysis-optimization)
- [Overview of measuring app performance](https://developer.android.com/topic/performance/measuring-performance)
- [Macrobenchmark overview](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [Macrobenchmark metrics](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
- [`ApplicationStartInfo` API](https://developer.android.com/reference/android/app/ApplicationStartInfo)
- [PerfettoSQL Android startup modules](https://perfetto.dev/docs/analysis/stdlib-docs#android-startup-startups)
- [Baseline Profiles overview](https://developer.android.com/topic/performance/baselineprofiles/overview)
- [Startup Profiles and DEX layout](https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations)
- [AndroidX App Startup](https://developer.android.com/topic/libraries/app-startup)
- [Support 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)


## 用 Binder Trace 还原跨进程等待

前文把启动拆成了一段段能直接测的时间，但跨进程等待还悬着：一笔 Binder 调用迟迟不返回时，我们得去对面的服务进程找原因。后半篇用 Binder Trace 回答 system_server、PackageManager、WindowManager 或其他服务为什么延迟返回。

冷启动路径上的 Binder 瓶颈，可以用 Perfetto 的 `android.binder` 标准库定位：一笔事务在客户端等待、服务端处理和返回调度上各花了多久，Binder 线程池有没有饱和。遇到目标进程冻结导致的错误，还要补查原始返回命令和进程状态，因为失败原因和线程池拥塞的认定，标准配对表自己给不出完整结论。Binder 机制的原理见 §1.9 和 §1.10，冷启动的阶段划分见前文「从启动请求到首帧」。

### 一、先把冷启动窗口和 Binder 范围分开

一次 Activity 冷启动会经过 Launcher、`system_server`、Zygote 和目标应用进程，Binder 只负责其中一部分跨进程通信。我们在时间线上看到的 slice，是一段有起止时间的执行区间；下面几类工作经常和 Binder slice 紧挨着出现，但它们各有各的数据源，要分开分析：

- `system_server` 通过 Zygote command socket（命令套接字）请求创建应用进程，这段通信不走 Binder；
- 应用读取 dex、resources、SharedPreferences 或 DataStore 时产生文件 I/O；
- Choreographer 通过 `DisplayEventReceiver` 接收 vsync（垂直同步信号）；
- 应用主线程执行类加载、View inflate（从布局资源创建 View）、Compose composition（组合计算）和业务初始化。


所以我们把 `am start -W` 的总时间当作整个启动的参考就好，Binder 等待要单独统计：先确定 Activity startup 的起止区间，再统计与这个区间相交的事务。

#### 1.1 冷启动中常见的 Binder 方向

我们从源码里能确认的主要方向如下：

| 方向 | 代表调用 | 与首帧的关系 |
|---|---|---|
| Launcher → `system_server` | `IActivityTaskManager.startActivity()` | 启动入口，通常为同步调用 |
| App → `system_server` | `IActivityManager.attachApplication()` | 新进程向 AMS（ActivityManagerService）报到 |
| `system_server` → App | `IApplicationThread.bindApplication()` 及生命周期 ClientTransaction | 驱动应用绑定和 Activity 创建 |
| App → WMS | `IWindowSession.addToDisplayAsUser()`、`relayout()` | 向 WMS（WindowManagerService）注册窗口并取得 Surface/布局结果 |
| App → AMS | `getContentProvider()`、`refContentProvider()` | 获取远端 Provider 及管理引用 |
| App/SDK → PKMS | `getPackageInfo()`、`getApplicationInfo()` 等 | 访问 PKMS（PackageManagerService）；是否出现取决于应用或 SDK 行为 |

`bindApplication` 携带应用信息和 Provider 列表，应用在 `ActivityThread.handleBindApplication()` 里安装本进程的 Provider；Provider 初始化代码如果访问系统服务、远端 Provider 或其他进程，还会产生相应的 IPC（Inter-Process Communication，进程间通信）。所以在 trace 里看到 `ContentProvider.onCreate()` 很慢时，我们要把本进程内的初始化和它发起的 Binder 调用分别计时，看清两类耗时各占多少。


#### 1.2 先回答三个问题

拿到一笔慢事务，我们先问三个问题：

1. 哪个线程发起，是否位于目标应用主线程？
2. 事务与冷启动区间相交多少，是否位于首帧关键路径？
3. 时间主要花在请求派发、服务端处理，还是 reply（回复）传回后客户端重新获得 CPU 的阶段？

调用次数和单次时长要一起看：大量短事务可能累积成明显的延迟，单笔长事务也可能和其他工作并行，未必等量增加首帧时间。多个嵌套事务的 `client_dur` 区间会互相包含，直接求和会重复计时，所以“事务总和”只适合用来给排查对象排序；要估算能省下多少启动时间，还得回到首帧关键路径逐笔确认。


### 二、采集 Binder Trace

范围划清了，先把 trace 采对，后面的 SQL 才有得查。

#### 2.1 Android 17 r6 kernel 提供的 tracepoint

我们先看内核给了哪些观测点。tracepoint 是内核代码中预先埋设的事件观测点，`android17-6.18-2026-06_r6/drivers/android/binder_trace.h` 定义了这次分析所需的 Binder tracepoint：

| Tracepoint | 用途 |
|---|---|
| `binder_transaction` | 记录发送、目标进程/线程、code、flags 和 reply 标志 |
| `binder_transaction_received` | 标记目标线程收到事务 |
| `binder_transaction_alloc_buf` | 记录驱动为事务数据分配 buffer 的情况 |
| `binder_command` | 记录用户空间写给驱动的 `BC_*` 命令 |
| `binder_return` | 记录驱动返回用户空间的 `BR_*` 命令 |
| `binder_set_priority` | 观察目标 Binder 线程的优先级调整 |
| `binder_netlink_report` | 观察 frozen（目标已冻结）、pending（事务待处理）等内核报告 |

旧内核里的 `binder_lock`、`binder_locked`、`binder_unlock`，到 r6 已经从 `binder_trace.h` 里拿掉了，所以服务端的锁竞争，要结合服务端 slice、`thread_state`、ART monitor contention（Java 对象监视器竞争）或业务 trace 来判断。

#### 2.2 一份可复现的 Perfetto 配置

把下面的配置保存为 `binder-trace.pbtxt`，将 `atrace_apps` 换成目标包名。采集前先核对设备开放的 tracepoint 和 atrace 类别，事件有没有真的采到，要在设备上确认。[`android.surfaceflinger.frametimeline`](https://perfetto.dev/docs/data-sources/frametimeline) 要求 Android 12（API 31）及以上，旧设备删掉这一项。文档还注明不支持 `SurfaceView`，这类内容的显示时间要另查图层和 buffer。

```protobuf
buffers {
  size_kb: 32768
  fill_policy: RING_BUFFER
}

duration_ms: 15000

data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "binder/binder_transaction"
      ftrace_events: "binder/binder_transaction_received"
      ftrace_events: "binder/binder_transaction_alloc_buf"
      ftrace_events: "binder/binder_command"
      ftrace_events: "binder/binder_return"
      ftrace_events: "binder/binder_set_priority"
      ftrace_events: "binder/binder_netlink_report"
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"

      atrace_categories: "am"
      atrace_categories: "wm"
      atrace_categories: "view"
      atrace_categories: "gfx"
      atrace_categories: "dalvik"
      atrace_apps: "com.example.app"

      drain_period_ms: 250
    }
  }
}

data_sources {
  config {
    name: "linux.process_stats"
    process_stats_config {
      proc_stats_poll_ms: 1000
    }
  }
}

data_sources {
  config { name: "android.packages_list" }
}

# API 31+；较早设备删除此项。
data_sources {
  config { name: "android.surfaceflinger.frametimeline" }
}
```

这份配置同时采集 Binder 内核事件、线程调度、框架 atrace slice 和目标应用的自定义 slice。`RING_BUFFER` 表示空间用完后覆盖最旧数据，`drain_period_ms` 控制 ftrace 数据搬入 Perfetto buffer 的周期。


15 秒和 32 MiB 是便于手工分析的起点，高频设备或多轮连续启动，要按丢事件统计调整 buffer；配置过大也会增加采集开销。`android.binder` 属于 Trace Processor 分析侧的标准库，能否通过 `INCLUDE` 加载，取决于分析工具的版本，和采集设备的 API 级别没有直接对应关系。

#### 2.3 正确制造一次应用冷启动

重启整个 Android framework 会改变系统缓存、服务状态和设备温度，普通应用的冷启动采集用不着这一步。我们手工采集时用两个终端：一个跑有限时长的 Perfetto，另一个强停并启动目标 Activity。

终端 A 在配置文件所在目录执行下面的命令。示例用于 Android 10（API 29）及以上设备的本地调试。`-c -` 让设备从标准输入读配置，`<` 由电脑上的 shell 处理，trace 写到设备的 `/data/misc/perfetto-traces/`。

```bash
adb shell perfetto --txt -c - \
  -o /data/misc/perfetto-traces/cold-start-binder.pftrace \
  < binder-trace.pbtxt
```

为什么不把配置直接推到 `/data/local/tmp/`？[Perfetto 配置文档](https://perfetto.dev/docs/concepts/config#android)指出，Android 12 以前的非 root 设备受 SELinux 限制，配置要从标准输入传入。Android 12 起也可以用 `/data/misc/perfetto-configs/`。`--txt` 从 Android 10 才支持，且[只建议用于本地测试](https://developer.android.com/tools/perfetto)；生产采集用二进制配置。旧设备可先按 2.4 检查 atrace 类别。

看到采集开始后，在 15 秒内执行终端 B 的启动命令。

终端 B 用 `am start -S` 终止目标包的现有进程并启动指定 Activity。

```bash
adb shell am start -W -S \
  -n com.example.app/.MainActivity
```

等终端 A 正常退出，再执行 `adb pull /data/misc/perfetto-traces/cold-start-binder.pftrace .`。打开 trace，先核对目标包的启动区间是否完整，再查 Binder 事件和调度轨道。


`am start -S` 强停后再启动，文件页缓存、shader cache 和 ART 编译产物都可能还在。用 `LaunchState` 和进程轨道确认确实换了进程。相比之下，[这版 Macrobenchmark](https://android.googlesource.com/platform/frameworks/support/+/81a15b38f0c76e5c8f3c242ba72e4bcda1daaa32/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Macrobenchmark.kt#476) 的 COLD 准备步骤依次调用 `dropShaderCache()`、`killProcess()`、`dropKernelPageCache()`，最后检查进程是否还活着。

清 shader cache 可以被配置跳过，执行时还受目标应用的 ProfileInstaller 和设备权限限制。清内核页缓存时，API 31 及以上走 `perf.drop_caches`，更早的非 root 设备可能只记录失败警告。复测要保存库版本和实际清理结果，并固定编译模式、温度、动画和迭代次数。

#### 2.4 用 atrace 快速查看

手头只有 atrace 时，先用 `adb shell atrace --list_categories` 确认设备支持哪些类别，再把类别作为位置参数传入。`-c` 表示缓冲区写满后覆盖最旧的事件。

```bash
adb shell atrace --async_start -c -b 20000 -a com.example.app \
  binder_driver sched am wm view gfx dalvik
adb shell am start -W -S -n com.example.app/.MainActivity
adb shell atrace --async_stop -z > cold-start.atrace
```

这份 trace 可以用来在时间线上快速定位可疑区间。团队要复用 SQL 分析流程时，Perfetto protobuf 配置更便于审查采集了哪些事件、buffer 多大、持续多久，也能避开不同 atrace 版本的类别差异。

#### 2.5 应用代码标记业务边界

`androidx.tracing.Trace` 通过 Android tracing API 写入应用 slice，和 Perfetto Native SDK 是两套接入方式。同步区间要在同一线程上成对开闭，用 `try/finally` 保证异常时也能结束。下面的 `Bookmark` 和 `bookmarkProvider` 代表应用自己的数据和查询接口。

```kotlin
fun loadBookmarks(): List<Bookmark> {
    Trace.beginSection("startup.load_bookmarks")
    return try {
        bookmarkProvider.queryAll()
    } finally {
        Trace.endSection()
    }
}
```

这个 slice 反映的是同步函数从开始到结束的 wall time（墙上时钟时间），里面既有实际运行的时间，也有等待和被调度出 CPU 的时间。

跨线程、跨 suspend 点或回调式的工作，应该用 async trace。每个开始事件对应一个结束事件，两者要用相同的 section 名和 cookie（同一异步区间的配对 ID）。区间有重叠时，给每个区间分配不同的 cookie。section 名要保持低基数，也就是控制不同名称的数量，别把用户 ID、URL 这类动态内容拼进名称。


### 三、理解 `android_binder_txns` 标准表

#### 3.1 标准表包含哪些列

我们先看这张表的来历：`external/perfetto/.../android/binder.sql` 定义了 `android_binder_txns`，它把客户端和服务端的 Binder slice 配成一对。常用列包括：

- `binder_txn_id`、`binder_reply_id`；
- `client_process`、`client_thread`、`client_upid`、`client_utid`；
- `server_process`、`server_thread`、`server_upid`、`server_utid`；
- `client_ts`、`client_dur`、`server_ts`、`server_dur`；
- `is_main_thread`、`is_sync`；
- `aidl_name`、`interface`、`method_name`；
- client/server OOM score、package version code 和 debuggable 标志。

其中 `upid` 和 `utid` 分别是 Trace Processor 为进程和线程分配的内部 ID；client/server OOM score 表示进程在内存回收时的相对被杀优先级。

`binder_txn_id` 和 `binder_reply_id` 是 Trace Processor 的两端 `slice.id`，和内核 `binder_transaction` 的 `debug_id` 来源不同，不要拿它们直接匹配。同步事务的 `aidl_name` 来自服务端 AIDL/HIDL 插桩，HIDL 是较早用于描述 HAL 接口的机制。没有对应插桩时，这一列可以为空。查询里的 `<unresolved>` 可能把多个接口归在一起，只能当作一组待细分的接口来看。

同步事务通过 `flow` 把客户端的 `binder transaction` 连到服务端的 `binder reply`，在 Perfetto UI 里通常显示为箭头。r1 排除两端任一时长为 `-1` 的未闭合事务，还要求 `client_dur >= server_dur`。目标死亡、冻结拒绝或采集丢事件都可能让配对失败，所以要清点所有发送尝试，得回到 6.4 节的原始事件。

oneway 则配对 `binder transaction async` 和 `binder async rcv`。r1 的 `BinderTracker` 把这两个事件记成时长为零的标记。想看服务端实际执行了多久，要继续查接收线程上的 AIDL 或业务 slice。这里的 `server_dur = 0` 只说明事件被记成了零时长标记，处理成本和目标冻结状态都要从别处确认。


#### 3.2 四段时间怎样解释

下面四个时间值中，第一个是客户端总时长，后三个是它的分段；分段合起来就是总时长，四个数一起加会重复计算。这种拆法只适用于完成配对的同步事务：

| 分段 | 计算 | 包含内容 |
|---|---|---|
| 客户端总时长 | `client_dur` | Trace Processor 配对的客户端 slice wall time，不是整个公开 API 的总耗时 |
| 请求派发间隔 | `server_ts - client_ts` | 驱动传递、目标队列等待、目标线程被调度到并接收事务 |
| 服务端区间 | `server_dur` | 服务端收到事务到发出 reply，包含服务逻辑、嵌套调用、等待与调度 |
| reply 残差 | `client_dur - (server_ts - client_ts) - server_dur` | 无法归入前两段的剩余时间，包括 reply 传递、客户端重新运行及少量记账误差 |

“请求派发间隔”里除了排队，还包含驱动传递和调度，直接把它叫线程池排队时间会丢信息。要确认线程池是否饱和，我们再看目标进程 Binder 线程在同一窗口的状态、活跃数量，以及是否有多个客户端同时受影响。

<!-- gracker-diagram: ch08-02-35-binder-four-segments -->
![同步 Binder 完整事务的时间分段](../../assets/diagrams/ch08/ch08-02-35-binder-four-segments.png)

图：client_dur 是配对客户端 slice；请求派发、服务端区间和 reply 残差分解完整事务，与窗口裁剪值分开使用。

`client_dur` 和 `server_dur` 都是经过时间，Running、Runnable 和阻塞全都算在里面，范围比“等待时间之和”更宽。CPU time 可以用相同 utid 的 `sched` / `thread_state Running` 区间裁剪求和等方式算出来，不要求另外有一个 CPU time 计数器。序列化、反序列化和调用前后的工作，可能落在内核派生的 slice 之外，完整的 API 耗时应该另有业务/API 标记。服务端 CPU time 很少而 `server_dur` 很长，常见原因是等锁、I/O、嵌套同步 Binder，或者线程在区间内被调度出了 CPU。

<!-- gracker-diagram: ed08-02-binder-duration-scopes -->
![Binder经过时间、monotonic时长与CPU运行](../../assets/diagrams/ch08/ed08-02-binder-duration-scopes.png)

图：示意轨道只说明同一事务和同一 utid 的包含关系，没有实测比例。wall time 包含整个经过区间。monotonic-duration 字段扣掉系统 suspend，线程自身 Sleeping / Runnable 仍可计入。CPU time 只累计 Running 与目标区间的交集。事务内锁、I/O、嵌套调用和调度还要继续逐项查。

#### 3.3 归因顺序

我们建议按下面的顺序查看一笔慢同步事务：

1. 检查 `is_main_thread` 和 startup 时间窗，确认它是否影响目标首帧。
2. 比较请求派发间隔、`server_dur` 和 reply 残差。
3. 用 `android.binder_breakdown` 查看 client/server 区间里的 thread state、I/O、reclaim（内存回收）、monitor 竞争或 Binder 嵌套等待。
4. 回到服务端线程 track（时间轨道），阅读该事务下的 AIDL 和业务子 slice。
5. 若事务未进入标准表，检查未经标准库配对的原始 `binder_return` 事件、采集丢失情况和目标进程状态。

队列增长、服务逻辑变慢和客户端抢占可能叠在一起，只看耗时最大的那个字段就下判断，容易错过复合瓶颈。


### 四、Perfetto SQL：从启动窗口到事务原因

先锁定目标启动，再列出与启动窗口相交的事务，最后查线程在等什么。

#### 4.1 找到目标启动

下面的查询列出 Trace Processor 在 trace 中识别到的 Activity startup。`startup_id` 用来区分多次启动，`ts` 和 `ts_end` 是以纳秒表示的起止时间；后续查询以这段时间为筛选窗口。

```sql
INCLUDE PERFETTO MODULE android.startup.startups;

SELECT
  s.startup_id, s.ts, s.ts_end,
  s.dur / 1e6 AS startup_slice_ms,
  s.package, s.startup_type,
  p.upid, p.pid, process.name AS process_name
FROM android_startups AS s
LEFT JOIN android_startup_processes AS p USING (startup_id)
LEFT JOIN process ON process.upid = p.upid
WHERE s.package = 'com.example.app'
ORDER BY s.ts, p.upid;
```

`startup_slice_ms` 是标准库识别到的启动区间长度，不一定等于 TTID。r1 优先采用平台标出的启动类型，缺失时才用 `bindApplication`、`activityStart` 和 `activityResume` 推断。关联进程时，只有 `package_list` 为空才回退到按包名前缀匹配进程名，还要在窗口内找到主线程的 `activityResume`。所以即使有 `startup_id`，也可能没有 `upid`。这时先查 `am`/`wm`、进程和包名数据及分析器版本，别用整份 trace 的事务总和代替启动样本。


#### 4.2 冷启动窗口内的 Top-N 同步事务

下面的查询以最新一次目标 **cold** startup 为窗口，通过 `android_startup_processes` 关联目标进程实例，列出主线程同步 Binder 调用；具体复盘可直接指定 `startup_id`。`startup_overlap_ms` 真正裁剪到 `[ts, ts_end)` 的交集，`full_client_ms` 保留整笔事务时长。AIDL 名称作为 endpoint，缺失时显示 `<unresolved>`。

```sql
INCLUDE PERFETTO MODULE android.startup.startups;
INCLUDE PERFETTO MODULE android.binder;

WITH target_startup AS (
  SELECT startup_id, ts, ts_end
  FROM android_startups
  WHERE package = 'com.example.app'
    AND startup_type = 'cold'
  ORDER BY ts DESC
  LIMIT 1
), target_processes AS (
  SELECT DISTINCT s.startup_id, s.ts, s.ts_end, p.upid
  FROM target_startup AS s
  JOIN android_startup_processes AS p USING (startup_id)
)
SELECT
  s.startup_id, b.client_upid, b.client_utid,
  b.binder_txn_id, b.binder_reply_id,
  coalesce(b.aidl_name, '<unresolved>') AS endpoint,
  b.server_upid, b.server_process,
  b.client_dur / 1e6 AS full_client_ms,
  (min(b.client_ts + b.client_dur, s.ts_end)
   - max(b.client_ts, s.ts)) / 1e6 AS startup_overlap_ms,
  (b.server_ts - b.client_ts) / 1e6 AS dispatch_ms,
  b.server_dur / 1e6 AS server_ms,
  (b.client_ts + b.client_dur
   - b.server_ts - b.server_dur) / 1e6 AS reply_residual_ms
FROM android_binder_txns AS b
JOIN target_processes AS s
  ON b.client_upid = s.upid
 AND b.client_ts < s.ts_end
 AND b.client_ts + b.client_dur > s.ts
WHERE b.is_sync = 1
  AND b.is_main_thread = 1
  AND b.client_dur >= 0
ORDER BY startup_overlap_ms DESC, full_client_ms DESC
LIMIT 30;
```

结果先按窗口交集排序。`dispatch_ms`、`server_ms`、`reply_residual_ms` 仍按**整笔事务**计算，三者只和 `full_client_ms` 对应；从裁剪后的 `startup_overlap_ms` 里机械相减，得到的就不是这三段了。残差只是排查线索，出现负值时要回头核对事件、区间包含关系与嵌套情况，负延迟按数据问题处理。

<!-- gracker-diagram: ed08-02-startup-clip-and-nesting -->
![启动窗口裁剪与嵌套事务的重复计时](../../assets/diagrams/ch08/ed08-02-startup-clip-and-nesting.png)

图：先限定目标进程和主线程同步事务，再与半开 startup 窗口求交集；只接触边界不算相交。full_client_ms 保留整笔事务分段，startup_overlap_ms 只表示窗口交集。嵌套事务的交集仍可重叠，累计值用于排查排序，区间并集离“首帧能省多少”还差一步关键路径确认；条长仅为示意。

#### 4.3 按 endpoint 聚合调用压力

下面的查询按 endpoint 和服务端进程分组，统计同一 startup 窗口内的调用次数、累计时长、平均值和最大值，用来找出调用频繁或单次较慢的接口。

```sql
INCLUDE PERFETTO MODULE android.startup.startups;
INCLUDE PERFETTO MODULE android.binder;

WITH target_startup AS (
  SELECT startup_id, ts, ts_end
  FROM android_startups
  WHERE package = 'com.example.app'
    AND startup_type = 'cold'
  ORDER BY ts DESC
  LIMIT 1
), target_processes AS (
  SELECT DISTINCT s.startup_id, s.ts, s.ts_end, p.upid
  FROM target_startup AS s
  JOIN android_startup_processes AS p USING (startup_id)
)
SELECT
  s.startup_id, b.client_upid, b.server_upid,
  coalesce(b.aidl_name, '<unresolved>') AS endpoint,
  b.server_process,
  count(*) AS calls,
  sum(b.client_dur) / 1e6 AS summed_full_client_ms,
  sum(min(b.client_ts + b.client_dur, s.ts_end)
      - max(b.client_ts, s.ts)) / 1e6 AS summed_overlap_ms,
  avg(b.client_dur) / 1e6 AS avg_full_client_ms,
  max(b.client_dur) / 1e6 AS max_full_client_ms
FROM android_binder_txns AS b
JOIN target_processes AS s
  ON b.client_upid = s.upid
 AND b.client_ts < s.ts_end
 AND b.client_ts + b.client_dur > s.ts
WHERE b.is_sync = 1
  AND b.is_main_thread = 1
  AND b.client_dur >= 0
GROUP BY s.startup_id, b.client_upid, b.server_upid,
         endpoint, b.server_process
ORDER BY summed_overlap_ms DESC;
```

`summed_full_client_ms` 累计完整事务，`summed_overlap_ms` 累计与启动窗口的交集；**两者都可能重复计算嵌套或重叠区间**，所以只适合排序。要预测移除一处 IPC 能省下多少首帧时间，仍要计算区间并集，并核对真实的关键依赖，并集本身也不是收益保证。P50/P95 分别表示样本的第 50 和第 95 百分位，要从多轮同条件启动的数据里算；一条 trace 里的少量同名调用，代替不了启动耗时的分布。


#### 4.4 用标准 breakdown 查等待原因

breakdown 是把一笔 Binder 事务的时间按客户端或服务端、线程状态及等待原因进一步分类。下面的查询按事务和原因汇总这些分类区间，用来判断长耗时更接近锁竞争、I/O、嵌套 Binder，还是线程等待调度。

```sql
INCLUDE PERFETTO MODULE android.startup.startups;
INCLUDE PERFETTO MODULE android.binder;

INCLUDE PERFETTO MODULE android.binder_breakdown;

WITH target_startup AS (
  SELECT startup_id, ts, ts_end
  FROM android_startups
  WHERE package = 'com.example.app'
    AND startup_type = 'cold'
  ORDER BY ts DESC
  LIMIT 1
), target_processes AS (
  SELECT DISTINCT s.startup_id, s.ts, s.ts_end, p.upid
  FROM target_startup AS s
  JOIN android_startup_processes AS p USING (startup_id)
)
SELECT
  s.startup_id, b.client_upid, b.client_utid,
  b.binder_txn_id,
  coalesce(b.aidl_name, '<unresolved>') AS endpoint,
  x.reason_type, x.reason,
  sum(min(x.ts + x.dur, s.ts_end)
      - max(x.ts, s.ts)) / 1e6 AS startup_reason_ms
FROM android_binder_txns AS b
JOIN target_processes AS s ON b.client_upid = s.upid
JOIN android_binder_client_server_breakdown AS x USING (binder_txn_id)
WHERE b.is_sync = 1
  AND b.is_main_thread = 1
  AND x.dur > 0
  AND x.ts < s.ts_end
  AND x.ts + x.dur > s.ts
GROUP BY s.startup_id, b.client_upid, b.client_utid,
         b.binder_txn_id, endpoint, x.reason_type, x.reason
ORDER BY startup_reason_ms DESC;
```

`reason` 可能是 `monitor_contention`（Java monitor 竞争）、`art_lock_contention`（ART 内部锁竞争）、`mutex_contention`（原生互斥锁竞争）、`io`、`binder` 或某种线程状态。这里的 `startup_reason_ms` 只累计启动窗内的分类片段。合并表在重叠处优先采用非空 server reason，否则采用 client reason；`reason_type` 是这条归类规则的结果，离“证明了根因”还有一步，事件/线程状态缺失也会影响覆盖。要知道是哪段业务造成了延迟，还要对照服务端的业务 slice。


#### 4.5 查询 Binder 计数画像

`android_binder_metrics_by_process` 适合先查整份 trace 里出现了哪些 Binder slice。r1 只按 `process_name` 和 `slice_name` 分组，同名进程重启前后的记录会合在一起。视图虽然有 `pid` 列，但它没参与分组，整组计数对应的就是同名进程的全部实例。

```sql
INCLUDE PERFETTO MODULE android.binder;

SELECT
  process_name,
  slice_name,
  event_count
FROM android_binder_metrics_by_process
WHERE process_name = 'com.example.app'
   OR process_name GLOB 'com.example.app:*'
   OR process_name = 'system_server'
ORDER BY event_count DESC;
```

要区分进程实例，回到 4.2，用 `client_upid` 和启动窗口过滤配对表。判断采集是否完整，还要检查丢事件统计和配不上的事务。


### 五、冷启动中常见的 Binder 瓶颈模式

单笔事务的分析方法到这里就齐了。我们把它套到冷启动里最常见的几类 Binder 瓶颈上：

#### 5.1 PackageManager 查询重复

系统框架已经向新进程传递了 `ApplicationInfo` 等启动数据，但应用代码和 SDK 仍可能重复调用 `PackageManager`。查询如果真的进了远端 `PackageManagerService`，哪怕命中服务端的 snapshot/cache，也还是有一次 Binder 往返的开销；部分 API / 参数组合还可能命中客户端缓存，直接省掉这次 IPC。所以按 trace 里的实际事务计数：PackageManager API 的调用数只是客户端视角，Binder 次数以 trace 里的事务为准。

<!-- gracker-diagram: ch08-02-43-package-cache -->
![PackageManager 查询中的两层缓存](../../assets/diagrams/ch08/ch08-02-43-package-cache.png)

图：客户端命中可避免 IPC；服务端命中仍可能发生往返。优化依据实际事务与一致性条件。

处理步骤：

- 按 `interface`、`method_name` 和调用方自定义 slice 统计来源；
- 对稳定的包元数据使用进程内缓存，并明确版本升级、包变更和配置变化时怎样使旧缓存失效；
- 定位不到 SDK 来源时，在 SDK 初始化的入口加应用 slice，再用时间重叠缩小范围。

把多个公开的 PackageManager API 合并成一笔系统事务，这件事应用侧做不到；我们能控制的是减少重复请求、延后读取首帧不需要的数据，以及让 SDK 支持懒初始化，也就是在功能首次使用时再初始化。

#### 5.2 WindowManager 的必要同步事务

`ViewRootImpl.setView()` 经 `IWindowSession.addToDisplayAsUser()` 注册窗口。r1 中，注册窗口和需要返回布局、Surface 相关结果的 `relayout()`、`relayout2()` 都是同步调用。`relayoutAsync()`、`relayoutAsync2()` 和上报绘制的 `finishDrawing()` 则是 oneway。看到 `finishDrawing()` 返回，只说明这次上报已经发出；WMS 什么时候处理完、画面什么时候显示，要分别去找对应的事件。我们排查同步调用时，先看派发间隔，再展开 WMS 的服务端区间。

<!-- gracker-diagram: ch08-02-44-window-syncness -->
![WMS 各类调用的同步与 oneway 语义](../../assets/diagrams/ch08/ch08-02-44-window-syncness.png)

图：窗口注册、同步 relayout 与异步上报各有语义；finishDrawing 不表示客户端等 WMS 处理完。

单看出现次数，还判定不了一次正常的 `addToDisplayAsUser` 调用是不是冗余。同一次 startup 里如果出现多组 add/relayout，要结合 Activity 重建、窗口类型、Dialog/Popup 和进程日志来解释。

#### 5.3 Provider 与 SDK 初始化

启动时安装本进程 Provider，创建对象和执行 `onCreate()` 都占用应用主线程。获取远端 Provider 时，`ActivityThread.acquireProvider()` 会先尝试复用已有引用，没拿到才向 AMS 调 `getContentProvider()`。Provider 初始化内部还可能访问 PKMS、Settings、账号、网络或另一 Provider。

通过 manifest（应用清单）注册的 Initializer 仍会在启动阶段执行。要延后它，就移除对应 metadata，确认它不再是其他 eager Initializer 的可达依赖，再在业务允许的时点手动调用；`AppInitializer.initializeComponent()` 在调用线程同步执行（见前文「AndroidX App Startup」）。第三方 Provider 能否移除，要遵循它的文档。

<!-- gracker-diagram: ch08-02-45-provider-local-ipc -->
![Provider 初始化内部的工作要分层](../../assets/diagrams/ch08/ch08-02-45-provider-local-ipc.png)

图：Provider.onCreate 是本进程主线程工作；内部远端获取与服务调用另形成 Binder 依赖。

#### 5.4 Binder 线程池拥塞

`SystemServer` 把 Binder thread-pool max thread count（线程池最大线程数）配置为 31，libbinder 普通进程的默认值是 15。这两个数是 libbinder 配给驱动扩池的 max 参数；整个进程里参与 Binder 的线程总数，还受 `startThreadPool()` 首线程和主动 `joinThreadPool()` 等影响。实际的工作者、嵌套回入和空闲状态，要从 trace 与所用实现核对。

Binder 线程池拥塞，说的是能处理新事务的 worker（工作线程）不够用，新事务只能排队等派发。要下这个判断，得多项观测凑齐：

- 同一服务进程收到的多笔事务同时出现较长请求派发间隔；
- 多个客户端在相近窗口受影响；
- 服务端 Binder 线程长时间运行，或集中阻塞在同一把锁、同一 I/O 等共同资源上；
- 服务端事务完成后，派发间隔随负载下降而恢复。

只看到一笔很长的 `server_dur`，更可能是该服务的业务逻辑、嵌套调用、锁或 I/O 导致；要认定线程池拥塞，我们还需要 `android_binder_server_breakdown` 和服务端子 slice 的佐证。


#### 5.5 本地 I/O 与 Binder 等待混在一起

SharedPreferences、DataStore、数据库和文件读取，在时间线上可能紧挨着 Binder 调用出现；`SharedPreferences.apply()` 还会把待完成的磁盘写入登记到 `QueuedWork`，进而影响组件退出时的等待。它们本身不一定产生 Binder，但如果服务端在同步事务里做了本地 I/O，这段 I/O 就是 Binder wall time 的组成部分。所以我们要区分“进程内独立工作”和“事务内部等待”：独立工作可以从 Binder 分析里分开看，服务端同步事务内的 I/O 则计入 wall time，一概扣掉会算错。

<!-- gracker-diagram: ch08-02-47-io-boundaries -->
![本地 I/O 与 Binder wall time 的关系](../../assets/diagrams/ch08/ch08-02-47-io-boundaries.png)

图：独立本地工作与事务内部等待必须区分；服务端同步事务内的 I/O 本来就属于该事务的经过时间。

同一 startup 内分别统计：

- Binder：`android_binder_txns` 与 binder breakdown；
- 文件/块 I/O：I/O 数据源、`thread_state.io_wait` 和业务 slice；
- Java 锁：monitor contention，即 `synchronized` 等监视器锁的竞争；
- coroutine：应用 trace，以及 Dispatcher 所在线程的 thread state。

### 六、主线程阻塞、优先级与 Freezer

#### 6.1 从 client slice 走到服务端

主线程发起同步 Binder 后，libbinder（Binder 的原生用户空间库）会从 `IPCThreadState::transact()` 进入 `waitForResponse()`。等待期间 client slice 可以一直开着，线程可能在 `binder_thread_read` 里睡眠，也可能正在处理嵌套回入的事务；reply 到达之后，还有线程调度和用户态的结果处理。排查路径如下：

<!-- gracker-diagram: ch08-02-48-nested-wait -->
![同步 Binder 等待期间也可能处理回入](../../assets/diagrams/ch08/ch08-02-48-nested-wait.png)

图：waitForResponse 既可能睡眠等待，也可能接收嵌套事务；回复到达后还要等待客户端调度与结果处理。

1. 从主线程的 `binder transaction` slice 取得 `binder_txn_id`。
2. 在 `android_binder_txns` 找到 `server_utid`、`server_ts` 和 `server_dur`。
3. 跳到服务端线程区间，阅读 AIDL 子 slice、嵌套 Binder、锁和 I/O。
4. 用 client/server breakdown 解释 wall time 中线程没有占用 CPU 的部分。

UI 颜色会随主题和版本变化，我们识别 Binder 时依据的是 slice 名称、所属线程、flow 关系和 SQL ID，“红色或黄色 slice”只用来快速导航。

#### 6.2 Binder 优先级继承的条件

r6 kernel 在选中目标 Binder 线程之后调用 `binder_transaction_priority()`。同步事务可以继承调用方受支持的调度策略/优先级，再和 node 最低优先级及 `inherit_rt` 等规则比较；oneway 则先用目标进程的默认优先级，不继承发送方优先级，之后的调优仍受策略和权限限制。如果目标事务还留在进程或 node 的待处理队列里、尚未选中 worker，优先级调整就要等具体线程被选中后再做。

`binder_set_priority` 记录目标 proc / thread 以及 `old_prio`、`new_prio`、`desired_prio` 数值，**没有调度 policy 字段**，单凭内核优先级数字，也判断不了 nice。它可以辅助观察优先级调整，但要确认 RT policy，还得配合相应调度策略的记录与源码。

`thread_state` 能显示线程处于 Running（正在 CPU 上运行）、Runnable（可运行但正在等 CPU）还是 Sleeping（睡眠等待），以及 blocked function（阻塞所在的内核函数），但它回答不了优先级设置这一层的问题。优先级继承能缓解一部分调度反转，也就是高优先级调用方等待低优先级服务线程的情况；长锁、I/O、线程池容量不足或服务端算法开销，还是要分别解决。

<!-- gracker-diagram: ch08-02-49-priority-policy -->
![Binder 优先级继承的条件与可观测内容](../../assets/diagrams/ch08/ch08-02-49-priority-policy.png)

图：同步与 oneway 的优先级来源不同。binder_set_priority 只有优先级数值，确认 RT policy 还要配合调度策略的记录。

#### 6.3 Android 17 r6 的 frozen transaction 语义

这里的 frozen 目标是被系统 Freezer 暂停执行的 cached process（缓存进程）。`binder_proc_transaction()` 会根据事务类型走两条不同路径：


| 事务类型 | r6 行为 |
|---|---|
| 同步事务 | 拒绝入队并向调用方返回 `BR_FROZEN_REPLY` |
| oneway | 允许排队，向发送线程返回 `BR_TRANSACTION_PENDING_FROZEN`，不代表服务端已处理 |

libbinder 在 `waitForResponse()` 里收到 `BR_FROZEN_REPLY` 后，会根据 frozen-object error code 开关返回 `FROZEN_OBJECT`，或者为了兼容旧行为返回 `FAILED_TRANSACTION`。前台应用调用 `system_server` 时，通常碰不上 system_server 被冻结；更常见的方向反过来，是系统或前台进程去访问 cached/frozen 的应用、Provider 或 Service。

#### 6.4 为什么 `server_dur = 0` 查不到 frozen rejection

`android_binder_txns` 依赖客户端到服务端的 flow。同步事务在目标 frozen 时会被驱动直接拒绝，没有服务端的 receive/reply slice，标准表通常也就没有这一行；所以在标准表里过滤 `server_dur = 0`，或者把 `client_dur > 0 AND server_dur = 0` 直接计成 frozen 次数，这两种推断都靠不住。诊断 frozen rejection 时，我们要保留 `binder_return` 原始事件。下面的查询从 raw ftrace 表里列出返回命令、发生时间和调用线程，方便进一步和目标进程状态、调用 slice 对齐。

<!-- gracker-diagram: ed08-02-binder-pairing-and-frozen-observation -->
![Binder有效配对、冻结拒绝与pending观测](../../assets/diagrams/ch08/ed08-02-binder-pairing-and-frozen-observation.png)

图：有效同步配对依赖 client / flow / server 及完整时长约束。r6 frozen 同步事务拒绝入队，可缺失服务端配对行，应查原始 binder_return 和目标状态。frozen oneway 可排队并报告 pending，这只代表进入队列，处理结果要看服务端后续状态。标准表缺行还可能来自死亡或采集丢失，冻结拒绝的统计要以原始 binder_return 为准，server_dur=0 给不出这个答案。原始表也依赖采集与解析。

```sql
SELECT
  f.ts,
  t.tid,
  t.name AS thread_name,
  CASE WHEN EXTRACT_ARG(f.arg_set_id, 'cmd') IS NOT NULL
       THEN printf('0x%x', cast(EXTRACT_ARG(f.arg_set_id, 'cmd') AS int))
  END AS binder_return_cmd
FROM ftrace_event AS f
LEFT JOIN thread AS t
  USING (utid)
WHERE f.name = 'binder_return'
ORDER BY f.ts;
```

r6 UAPI（用户空间与内核共享的接口定义）中，`BR_FROZEN_REPLY = _IO('r', 18)`，`BR_TRANSACTION_PENDING_FROZEN = _IO('r', 20)`。按设备的 UAPI 解码时，pending 和同步拒绝是两个不同的命令。`binder_return` 本身没有目标 PID 或事务 ID，遇到嵌套调用，要顺着同一线程的命令和事务顺序回查目标，时间上最近的那条未必就是目标。

`CASE` 只在 `EXTRACT_ARG` 返回空值时保留 `NULL`，避免 `printf` 把它显示成 `0x0`。它检查不了原始数据是否完整。如果返回码与事务方向或进程状态矛盾，先回查原始事件，别直接计入冻结次数。

Trace Processor 的 `ftrace_event` 是一张调试表，关闭原始 ftrace 事件解析后可能为空。团队要做长期统计，应该在采集端或自己的 Trace Processor metric（分析指标）里明确解析这两个命令，并保留失败事务的客户端、目标和时间窗。

#### 6.5 `TF_UPDATE_TXN` 的替换条件

目标进程 frozen 时，第一笔 oneway 可以交给选中的线程或进入进程队列。同一 Binder node（驱动中代表一个 Binder 实体的对象）已有异步事务在途，后续事务才会走 `node->async_todo` 分支。r6 只在这个队列里查找可替换的旧事务，并要求：

- 新旧事务都带 `TF_ONE_WAY | TF_UPDATE_TXN`；
- 目标进程、transaction code、完整 flags 相同；
- 发送方 PID 相同；
- 新旧事务的 `target_node->ptr` 要相同，`target_node->cookie` 也要相同。

驱动在 `binder_can_update_transaction()` 里逐项比较这两个字段。目标 node 保存的 `ptr` 是用户空间指针，`cookie` 是用户空间随本地 Binder 对象传给驱动的标识。第 2.5 节用来配对异步 trace 的 cookie 不参与这项判断。

这套替换只发生在满足上述条件的 oneway 之间：同步事务不参与合并，`android_binder_txns` 里也没有 `is_merged`、`frozen_reply` 或 `parent_txn_id` 这样的列。被更新的旧 oneway 不再由服务端消费，所以应用侧的发送次数，可能多于服务端实际处理的次数。


### 七、优化策略与验证

#### 7.1 减少首帧前可避免的调用

下面把发现、优化方向和验证方式放在一起，方便对照：

| 发现 | 优化方向 | 验证 |
|---|---|---|
| 重复 PackageManager 查询 | 进程内缓存、SDK 懒初始化 | endpoint 计数下降，缓存失效测试通过 |
| 非展示必需的 SDK 初始化 | 移到首帧后或按功能首次使用时执行 | startup 窗口内事务消失 |
| manifest 注册的非关键 Initializer | 移除注册并手动初始化 | Provider/Initializer slice 离开关键路径 |
| 自有远端服务逐项查询 | 设计批量读取或本地快照 | 调用次数下降，Parcel 数据大小仍受控 |
| 服务端长处理 | 优化锁、I/O、缓存或算法 | `server_dur` 与 breakdown 原因下降 |

缓存要写清楚一致性的判定条件：哪些变化发生之后，旧值就不再可信。包升级、locale（语言与地区设置）、用户、权限、配置和进程重建都可能让旧结果失效；失效之后以新值为准，别为了缩短 trace 而沿用过期数据。


#### 7.2 自有 AIDL 的 oneway 选择

系统 AIDL 接口的同步或 oneway 属性由平台定义，应用侧改不了它，能自己决定同步还是 oneway 的只有自有接口。自有接口如果已经发布，要[保持向后兼容](https://developer.android.com/develop/background-work/services/aidl)：旧客户端依赖的同步方法，直接改成异步就破坏了这份兼容。为不需要同步结果的业务设计 oneway（单向异步调用）时，我们还要考虑：

- 无同步返回值和服务端异常回传；
- 调用方撤销、超时、重试和幂等，也就是重复发送同一请求时避免额外副作用；
- 服务端消费速度低于发送速度时的排队；
- frozen 目标上的 pending 行为；
- 多 Binder node 或多线程下的顺序要求。

对**远端** Binder，oneway 取消的是等待同步业务回复这一步，Parcel 构造、提交驱动等发送成本还在，队列、资源或错误也可能影响发送。服务端的处理不会因此消失，目标 worker 仍要被选中后才有优先级调整。如果 AIDL 对象就在同一进程里，本地调用还是直接在调用线程同步执行，`oneway` 不会自动创建异步任务。

<!-- gracker-diagram: ch08-02-54-oneway-boundary -->
![oneway 只改变远端回复等待约定](../../assets/diagrams/ch08/ch08-02-54-oneway-boundary.png)

图：系统 AIDL 属性固定；自有接口的远端 oneway 仍有发送成本、排队和失败协议，本地调用继续同步。

#### 7.3 用 Macrobenchmark 做 A/B

Macrobenchmark 是 AndroidX 提供的应用级基准测试工具，A/B 的意思是只改一个待验证因素，对比修改前后的两组结果。单条 Perfetto trace 适合解释原因，性能结论要来自多轮可控实验。我们推荐固定：

- `StartupMode.COLD`；
- CompilationMode（代码编译模式）与 Baseline Profile 安装状态；
- 构建类型、应用版本、账号与首屏数据；
- 电量、温度、充电状态和后台负载；
- 每组迭代数与异常值处理规则。

然后同时比较 TTID、TTFD、主线程同步事务计数、endpoint 分布、请求派发间隔、`server_dur` 和 breakdown。如果 Binder 指标降了、启动指标却没动，这笔事务可能不在首帧关键路径上，也可能是有新的工作把省出来的时间占掉了。


### 扩展

#### 🔸 Android 17 Binder Layer 追踪增强

这里的 Binder Layer，指从内核驱动事件到 Trace Processor 事务配对的整条观测链路。r1 源码里与之相关的能力有两类：

- r6 kernel 的 `binder_command` / `binder_return` 让 `BinderTracker` 在失败、frozen 和 nested transaction（嵌套事务）场景中更可靠地维护事务栈；
- `android.binder` 模块的 `android_binder_txns` 表提供同步与异步标记、两端线程、AIDL 名称、OOM score、包元数据和扣除系统 suspend 的时长。线程 Running / Runnable 各占多久，仍要用事务区间和线程状态求交集。


因目标冻结而失败的事务，这些能力也补不进 `android_binder_txns`，替代查法见 6.4。分析工具升级版本后，应该先读所用 tag（源码版本标签）的表定义，再写 SQL：网页上最新版 stdlib 的列，在按 r1 源码构建或其他版本的 Trace Processor 里未必存在。设备的 Android 版本，也不唯一决定离线分析器的版本。

#### 🔸 多进程应用冷启动 Binder 放大效应

普通应用的新进程通常各自独立执行 attach、Application 和分配给该进程的组件初始化，并不是每个进程都会安装整个 APK 的全部 Provider；隔离入口、SDK sandbox 这些特殊路径，另查实现。子进程还可能重复初始化 SDK、查询包信息、获取 Provider 或绑定服务。风险会随进程数和依赖关系增加，但事务数不一定按固定的 N×N 关系增长。

<!-- gracker-diagram: ch08-02-57-multiprocess -->
![多进程启动成本按各自组件与依赖计算](../../assets/diagrams/ch08/ch08-02-57-multiprocess.png)

图：普通新进程各有 Application 与分配给它的组件；不是每个进程安装全部 Provider，也没有固定 N² 事务规律。

排查时按进程逐项检查：

- 该进程是否必须在首帧前创建；
- `Application` 和 ContentProvider 是否识别当前进程；
- SDK 是否在所有进程重复初始化；
- 跨进程缓存的读取成本、一致性和故障模式；
- 多进程同时启动时，是否同时占用同一系统服务或自有 Binder pool（线程池）。

普通 mutex 管得住的只有同一进程内的线程，跨进程协调得走别的路。显式的进程共享锁、文件锁或中心服务协议，一旦把初始化串行化，就会形成跨进程等待，所以还要验证超时、崩溃恢复和死锁风险。应该先减少不必要的进程、初始化和重复 IPC；确实需要协调时，协议里要明确定义超时、崩溃恢复和进程死亡后的行为。

#### 🔸 真实案例分析

回到开头那笔 `relayout`。下载 Perfetto 的 [android_calculator_startup.pb](https://storage.googleapis.com/perfetto/test_data/android_calculator_startup.pb-c71765f5ea1588fa2ba63db86d04652b5feb3647923f85bad951163157c95718)，可用 [r1 测试数据的 SHA-256](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/test/data/android_calculator_startup.pb.sha256) 核对文件。trace 元数据标的是 API 35，我们在这里只用它演示如何读数，Android 17 的性能预算要另找依据。

在 Trace Processor v58.2 中，把 4.1–4.4 的包名换成 `com.google.android.calculator`。4.1 查到一次冷启动。4.2 按窗口交集排序，排在第一的是主线程发往 `system_server` 的 `IWindowSession.relayout`，整笔事务都落在启动窗口内。客户端约 2.822 ms，其中派发约 0.033 ms，服务端约 2.741 ms，reply 残差约 0.048 ms。光看这个分布，优先查服务端比先调线程池更有依据。

按这笔事务的 `binder_txn_id` 看 4.4，服务端有约 1.988 ms 被归为 `Running`，约 0.618 ms 被归为 `binder`。再用 `binder_reply_id` 找到服务端 slice，展开子调用，能看到同一线程向 SurfaceFlinger 发了三笔同步 `createSurface`。这些调用已经包含在 `relayout` 里，2.822 ms 本身就算上了它们。至于哪笔能省掉，这份 trace 没有给出答案。

换成自己的应用做优化对比时，保留原始 trace、采集配置、构建信息和 SQL，按下面的顺序复盘：

1. 用 `android_startups` 锁定目标 `startup_id`。
2. 列出主线程 Top-N 同步事务，记录 txn ID（事务 ID）。
3. 对每笔事务查看 server thread（服务端处理线程）和 breakdown。
4. 用应用 slice 定位调用模块或 SDK。
5. 只改一个变量，记录代码差异。
6. 以相同设备条件重复 Macrobenchmark。
7. 将启动分布和 Binder 分段指标一起归档。

### 与相关章节的分工

- [**1.9 Binder IPC**](../../part1-fundamentals/ch01-architecture/09-ipc-binder-performance.md)：驱动、libbinder、同步与 oneway 语义。
- [**1.10 Binder 调度、Freezer 与线程池**](../../part1-fundamentals/ch01-architecture/10-binder-scheduling-freezer-threadpool.md)：cached process 冻结、线程池容量、嵌套调用与系统级排查。
- [**14.7 Perfetto SQL 手册**](../../part3-tools/ch14-perfetto/07-perfetto-sql-span-join-jank-cuj.md)：通用 SQL、时间窗口和表关联。


## 版本与实现边界

- Android 8.0 到 Android 8.1（API 26–27）使用 ART profile-guided compilation，但那时还没有 Google Play Cloud Profile 的 API 28+ 分发渠道。
- Android 9（API 28）及更高版本可从 Google Play 获得 Cloud Profile，前提是渠道和样本满足条件。
- Android 12（API 31）统一 SplashScreen，并提供 FrameTimeline 诊断首帧。
- Android 15（API 35）加入 `ApplicationStartInfo`，AOSP 同期开始支持 16 KB page-size 设备。
- Android 17（API 37）是本文核对的平台上限。源码路径和时序以 `android-17.0.0_r1` 为准，厂商私有的启动加速器不属于 AOSP 保证。


## 诊断与验证清单

- 是否使用 startup 时间窗裁剪 Binder 事务？
- 是否区分 wall time、CPU time、请求派发间隔和服务端区间？
- 是否确认 `aidl_name` 为空的原因？
- 是否避免对重叠或 nested `client_dur` 做 wall-time 推断？
- 是否用 client/server breakdown 验证锁、I/O、reclaim 和嵌套 Binder？
- 是否用 raw `binder_return` 确认 frozen rejection？
- 是否区分独立本地 I/O 与发生在 Binder 事务内部的 I/O，而非把全部 I/O 从事务 wall time 中扣掉？
- 是否只对自有 AIDL 讨论同步/oneway 改造？
- 是否用 Macrobenchmark 多轮验证，并固定编译、温度和数据条件？
- 设备的 Framework、内核分支和离线 Trace Processor 版本，分别与这里的实现有哪些差异？


## 常见误区

### “冷启动优化等于缩短 Application.onCreate”

Provider、进程创建、类加载、Activity、首帧 UI、RenderThread 和系统合成都可能占据主要时间，`Application.onCreate()` 只是其中一段。

### “Displayed 就是用户已经能操作”

`Displayed` 代表 TTID。首帧可能仍然是骨架屏、空数据或禁用状态，业务可用时间应通过 TTFD 或单独的交互指标表示。

### “reportFullyDrawn 越早越好”

过早上报会让 TTFD 失去原有含义。Framework 只能保证它不早于窗口首帧，登录数据、列表内容或主要按钮是否可用，要靠应用自己定义。

### “后台初始化不会影响启动”

后台线程仍会与启动路径共享 CPU、I/O、内存带宽、Binder 线程池和锁，需要验证二者是否发生资源竞争。

### “Baseline Profile 能修复所有启动问题”

Baseline / Startup Profile 主要帮助覆盖路径的运行前编译、代码执行与 DEX 布局，实际也可能缩短这些路径中部分 UI / 初始化 CPU 工作。它们不保证消除同步等待或所有启动瓶颈，同步网络、慢 Binder、数据库锁、图片解码、复杂布局和 GPU / HWC 瓶颈仍要分别处理。

### “TTID 再加固定的两个 VSync 就是触摸到像素”

启动请求之前的输入路径，以及之后的 SurfaceFlinger 调度、HWC present 和面板扫描，都会随设备与刷新相位变化。API 35 及以上版本的 SurfaceFlinger composition timestamp 可以补充软件侧时间点，面板级结果仍需外部测量。


## 结论

查冷启动时，我们先确认进程是按需 fork，还是从 USAP 池取出后再专门化。随后沿着应用绑定、Provider 和 Application 初始化、Activity 创建一路查到首帧。温启动与热启动复用的状态不同，比较前要说清各自的定义。

`am start -W` 和 Logcat 适合快速检查，`ApplicationStartInfo` 提供阶段时间戳，Perfetto 能把主线程的一笔等待追到服务端。像计算器的 `relayout`，服务端还会继续调用别的进程。改完代码，用同一套 Macrobenchmark 条件复测 TTID 和 TTFD，并确认应用上报的就绪条件没变。事务少了，用户未必更早看到能用的页面。


## 参考资料

- [Perfetto `android.binder` 源码](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql)
- [Perfetto `android.binder_breakdown` 源码](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder_breakdown.sql)
- [Perfetto Activity startup 标准库](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/startup/startups.sql)
- [Perfetto `BinderTracker` 状态机](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/binder_tracker.cc)
- [AOSP `IPCThreadState.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/IPCThreadState.cpp)
- [AOSP `ProcessState.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/ProcessState.cpp)
- [AOSP `SystemServer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/java/com/android/server/SystemServer.java)
- [AOSP `ActivityThread.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP `IWindowSession.aidl`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/IWindowSession.aidl)
- [r6 kernel `binder_trace.h`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_trace.h)
- [r6 kernel `binder.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder.c)
- [r6 kernel Binder UAPI](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/uapi/linux/android/binder.h)
- [PerfettoSQL 标准表与 `ftrace_event`](https://perfetto.dev/docs/analysis/sql-tables)
- [Android Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [AndroidX `Trace`](https://developer.android.com/reference/androidx/tracing/Trace)
