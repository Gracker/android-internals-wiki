---
title: 应用稳定性度量、聚合与归因
chapter: '20.1'
section: '20.1'
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-16'
last_source_verified_at: '2026-12-16'
last_verified_against: AOSP android-17.0.0_r1 and android17-6.18-2026-06_r6; Android Developers, Play Console and Firebase Crashlytics documentation checked on 2026-12-16
confidence: medium-high
sources:
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo.AnrInfo
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrWarningController.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationErrorReport.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java
- type: official
  path: https://developer.android.com/google/play/vitals
- type: official
  path: https://developer.android.com/google/play/vitals/lmk
- type: official
  path: https://developer.android.com/guide/topics/manifest/application-element
- type: official
  path: https://firebase.google.com/docs/reference/android/com/google/firebase/crashlytics/FirebaseCrashlytics
- type: reference
  path: https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/9844486
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityManager.java
- type: clippings-structure-ref
  path: Clippings/Android 应用稳定性剖析与优化 - 开篇词：欢迎加入 Android 优化之旅，你将走进稳定性优化的世界！.md
- type: official
  path: https://developer.android.com/topic/performance/vitals
- type: official
  path: https://developer.android.com/google/play/vitals/crash
- type: official
  path: https://developer.android.com/google/play/vitals/anr
- type: official
  path: https://firebase.google.com/docs/crashlytics/crash-free-metrics
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationStartInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/reference/android/app/AnrWarningResult
- type: official
  path: https://sre.google/sre-book/service-level-objectives/
- type: official
  path: https://sre.google/workbook/alerting-on-slos/
- type: official
  path: https://sre.google/workbook/error-budget-policy/
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java
- type: clippings-structure-ref
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 2.md
- type: aosp
  path: frameworks/base/core/java/com/android/internal/os/RuntimeInit.java
- type: reference
  path: https://firebase.google.com/docs/crashlytics/troubleshooting
- type: official
  path: https://developer.android.com/tools/retrace
- type: reference
  path: https://firebase.google.com/docs/crashlytics/android/get-deobfuscated-reports
- type: official
  path: https://developer.android.com/ndk/guides/ndk-stack
- type: official
  path: https://developer.android.com/build/include-native-symbols
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/proto/tombstone.proto
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/lang/Throwable.java
- type: reference
  path: https://firebase.google.com/docs/crashlytics/android/customize-crash-reports
- type: reference
  path: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/ContentProviderClient.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ContentProviderHelper.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActiveServices.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppErrors.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingServiceHelper.java
- type: official
  path: https://developer.android.com/topic/performance/vitals/lmk
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/timeout
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewClient
tags:
  - stability
  - crash
  - anr
  - oom
  - app-quality
  - metrics
  - crash-rate
  - anr-rate
related_chapters:
- '20.2'
- '20.4'
- '20.5'
- '16.3'
- '9.1'
- '26.1'
- '26.2'
- '17.1'
status: finalized
last_deep_review_at: '2026-12-16T08:49:33+08:00'
last_rework_at: '2026-12-15T21:39:13+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch20-stability/01-stability-overview.md
- src/part5-app/ch20-stability/06-stability-metrics.md
- src/part5-app/ch20-stability/08-crash-aggregation.md
---

# 应用稳定性度量、聚合与归因

稳定性排查的第一步，是把用户现象和进程结局分开。用户看到的“闪退、卡死、白屏、重新启动”，可能来自应用 Crash、系统判定的 ANR、OOM 或低内存杀进程，也可能只是 WebView 网页渲染进程退出。把故障事件、进程是否退出、依据来自哪里这三件事分开之后，我们才能选对指标和修复方法。

> 源码基线：AOSP `android-17.0.0_r1`，Android 17 / API 37；内核内存回收按 `android17-6.18-2026-06_r6` 核对。

同一个用户在新版本上连续遇到崩溃，算几次？按用户统计影响面，同一观察期内只算一个人；查启动崩溃循环，每次失败的启动都得留下来。客户端为每次故障生成稳定的事件标识，补充进程和场景信息。服务端用标识去掉重复上传的报告，按版本、设备等条件分组，选用同组的活跃用户数、会话数或启动次数作分母。要判断哪次变更引入了问题，还得把故障簇和发布记录、代码差异对起来。

## 故障类型、恢复能力与治理范围

### 故障事件与进程退出

同一次分配失败可能先引发 OOM，再因异常未捕获而成为 Java Crash。拿到报告，我们分别看触发条件、进程结局和能查到的记录：

| 类别 | 触发条件 | 进程是否必然退出 | 首选证据 |
|---|---|---:|---|
| Java Crash | 未捕获的 `Throwable` 到达线程顶层 | 取决于处理链；交给系统默认处理器时进程会退出 | Java 堆栈、异常链、日志、版本映射 |
| Native Crash | 致命信号，如 `SIGSEGV`、`SIGABRT`、`SIGBUS` | 是 | tombstone（系统生成的 Native 崩溃报告）、原始符号、Build ID（用于匹配二进制文件与符号版本的构建标识） |
| ANR | 系统监测的输入分发或组件执行期限被突破 | 否；进程可能恢复、被用户关闭或被系统处理 | ANR trace（线程堆栈等诊断记录）、原因文本、Perfetto、系统日志 |
| Java 堆 OOM | ART（Android Runtime，Android 运行时）无法满足对象分配 | 不一定；未捕获时通常转成 Java Crash | OOM 异常消息、堆水位、堆转储、分配轨迹 |
| Native 分配失败 | `malloc`、映射或线程创建等资源申请失败 | 不一定；取决于调用方是否正确处理 | tombstone、`errno`（系统错误码）、内存映射表、线程与映射数量 |
| LMKD 终止 | 系统内存压力下，低内存终止守护进程 `lmkd` 选择目标进程 | 是，且应用没有可靠的临终回调 | `ApplicationExitInfo`（API 30+）、Android vitals 的用户感知 LMK（API 31+）、系统内存状态 |
| WebView 渲染进程退出 | 渲染进程崩溃或被系统回收 | 宿主处理了所有受影响的 WebView 才能避免随之退出 | `onRenderProcessGone()`、`RenderProcessGoneDetail` |

多个 WebView 可能共用一个渲染进程。API 26 起，系统会对每个受影响的 WebView 分别调用 [`onRenderProcessGone()`](https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail))。回调里我们只清理传入的实例：把它移出视图层级，清除引用，处理完返回 `true`。这个实例就此作废。沿用默认的 `false`，渲染进程崩溃时宿主也会崩溃，渲染进程被系统终止时宿主也会被终止。

`OutOfMemoryError` 说的是进程内的分配失败；`REASON_LOW_MEMORY` 说的是系统在进程退出历史里记下的低内存终止原因，两个概念各管一件事。ANR 的范围也比“主线程卡住五秒”宽：`BroadcastReceiver` 可以运行在自定义 `Handler` 对应的线程，系统还会为 Service、Provider 等组件使用不同的期限。

### Crash 的两条终止链

#### Java Crash：未捕获异常到默认处理器

当 `Throwable` 逃出线程入口，Java 层会进入 [`Thread.dispatchUncaughtException()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java)。Android 进程初始化时，[`RuntimeInit.commonInit()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java) 安装两个处理器：

1. `LoggingHandler` 被注册为 pre-handler（前置未捕获异常处理器），在默认处理器之前写入致命异常日志。应用可以替换默认处理器；公开的 `Thread` API 换不掉这个前置处理器。
2. `KillApplicationHandler` 被注册为 default handler（默认未捕获异常处理器）。它向 ActivityManager 报告 `ParcelableCrashInfo`，并在 `finally` 代码块中依次调用 `Process.killProcess(Process.myPid())` 和 `System.exit(10)`。

前置处理器写了日志，进程就一定退出了吗？还要看异常交给了谁。[`Thread`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java#3339) 优先用线程自己的处理器，没设置才交给线程组。按 [`ThreadGroup.uncaughtException()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/ThreadGroup.java#1091) 的默认实现，异常沿父线程组向上传递，到根线程组才交给默认处理器。线程自己的处理器若直接返回，异常就到不了 `KillApplicationHandler`。

应用或第三方崩溃采集 SDK（Software Development Kit，软件开发工具包）调用 `Thread.setDefaultUncaughtExceptionHandler()` 时，要先保存原处理器，记录完异常后继续调用它。只写文件或发网络请求就返回，会改变默认的进程终止行为，进程能否安全地继续运行也就没了保证。

<!-- gracker-diagram: a207-02-java-fatal-chain -->
![Java 未捕获异常继续交给原默认处理器](../../assets/diagrams/ch20/a207-02-java-fatal-chain.png)

图：RuntimeInit 的前置日志与默认终止处理器职责不同；崩溃采集要保留对系统默认链的调用。

除了替换处理器，致命路径上还有三类现实情况要分别应对：

- 任意线程都可能触发，主线程、线程池和第三方 SDK 线程都要覆盖。
- 进程可能处于锁状态异常、内存紧张或 Binder（Android 进程间通信机制）不可用的状态，上传只能尽力而为。
- 应在崩溃前持续写入少量 breadcrumb（用户操作和状态变化线索）；崩溃时只保存固定大小、可校验的数据，重启后再补传。

Java 堆栈要和当前版本的 R8 混淆映射文件（mapping）、动态特性模块和热修复版本对上，才读得通。读得通只说明我们看到了失败点；异步切换、反射、协程恢复和异常包装都可能丢失上游调用信息，根因未必停在栈顶。[20.2 Java Crash、异常架构与线程堆栈分析](02-java-crash-exception-stack-analysis.md) 会继续讨论异常架构、反混淆和聚类。

#### Native Crash：信号处理器、`crash_dump` 与 `tombstoned`

看到 tombstone，先核对进程有没有退出。Android 17 的 [`debuggerd_signal_handler`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp#865) 对可恢复的 GWP-ASan 错误有单独的处理分支，生成报告后进程可能继续运行。下面我们看不可恢复的致命信号在常规路径上怎么留下记录：

1. Android C 库 bionic 与 debuggerd 诊断组件在进程内安装致命信号处理器，处理 `SIGSEGV`、`SIGABRT`、`SIGBUS` 等信号。
2. [`debuggerd_signal_handler`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp) 保存 `siginfo_t` 与 `ucontext_t`，派生子进程并执行相应位数的 `crash_dump32` 或 `crash_dump64`。
3. [`crash_dump`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp) 通过 `ptrace`（进程跟踪接口）暂停并读取目标线程，连接 `tombstoned` 取得输出文件描述符，生成文本和 protobuf（二进制结构化格式）两种形式的 tombstone。
4. [`tombstoned`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/tombstoned/tombstoned.cpp) 管理 tombstone 的存储与轮转；栈回溯由 Android 的 `libunwindstack` 完成，与泛指的 `libunwind` 不是同一实现。

tombstone 的诊断价值来自信号、`si_code`、故障地址、寄存器、线程栈、内存映射、Build ID（二进制构建标识）和内存标签等信息。要把这些信息还原成源码位置，线上符号化就得按 ABI（Application Binary Interface，应用二进制接口）、Build ID 和发布版本取回未剥离符号；只按 `.so` 文件名匹配，很容易把地址解析到错误源码。系统信号、debuggerd 链路、栈回溯与符号解析统一见 [20.3 Native Crash、堆栈回溯与符号化](03-native-crash-unwinding-symbolication.md)。

<!-- gracker-diagram: a207-03-native-fatal-chain -->
![Native 致命信号到 tombstone 的实际链路](../../assets/diagrams/ch20/a207-03-native-fatal-chain.png)

图：信号处理、线程采集、存储轮转与回溯分属不同组件；普通应用读取系统 tombstone 受权限限制。

### ANR：系统的超时判定

ANR 是系统认定应用没有在规定时间内完成某类交互或组件工作。系统这时启动的是一段诊断与策略流程，没有异常类抛出；流程走完，进程可能还在运行，退不退出由后续处理决定。

我们先看系统从哪几个入口发起判定，各自的期限是多少：

| 入口 | 期限与判定要点 |
|---|---|
| Input dispatching timeout（输入分发超时） | AOSP 与 Pixel 的默认期限是 5 秒，设备厂商可以调整。输入事件没有得到可继续分发的响应时，由 InputDispatcher 发起判定。 |
| BroadcastReceiver timeout（广播接收超时） | Android 13 及更低版本中，带 `FLAG_RECEIVER_FOREGROUND` 的广播默认 10 秒，其他广播默认 60 秒；Android 14 起，进程因调度得不到足够 CPU 时间时可分别放宽到 10～20 秒和 60～120 秒。 |
| Service execution timeout（Service 执行超时） | AOSP 与 Pixel 默认前台执行 20 秒、后台执行 200 秒，设备配置可调整。[`ActiveServices`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActiveServices.java#8294) 按进程的 `isExecServicesFg()` 选期限。排查 `onCreate()`、`onBind()`、`onStartCommand()` 等回调时，还要看是否遇到冷启动。 |
| ContentProvider 响应超时 | Android 17 的 [`ContentProviderClient.setDetectNotResponding()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/ContentProviderClient.java#163) 标有 `@SystemApi`，需要 `REMOVE_TASKS` 权限，普通应用不能用它设置期限。超时上报后，[`ContentProviderHelper`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ContentProviderHelper.java#1007) 针对 Provider 所在进程发起 ANR。 |

Service 执行超时和[部分前台服务的运行时长限制](https://developer.android.com/develop/background-work/services/fgs/timeout)要分开查。排查时看进程里正在执行的服务和回调，单看服务有没有调用 `startForeground()` 定不了这次回调的期限。

查 Provider 超时，先看 `system_server` 是否还在等 Provider 启动和发布。以远程查询为例，若请求已到达 Provider 进程，查 Binder 线程里的 `ContentProvider$Transport.query`，看查询卡在哪里；找不到执行查询的线程，再查 Binder 线程是否都忙着处理其他请求。

主线程栈看起来空闲时，ANR 照样可能成立。以广播为例，广播接收器可以通过自定义 `Handler` 运行在非主线程，也可以调用 `goAsync()` 转交异步工作；同步接收器以 `onReceive()` 返回为完成点，异步接收器以 `PendingResult.finish()` 为完成点。所以这时我们要看的是实际执行线程、Binder 对端和 CPU 调度情况。输入 ANR 同样可能来自无焦点窗口、窗口尚未就绪、主线程等待 Binder 或锁。

判定成立后，[`AnrHelper`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrHelper.java) 在系统服务进程 `system_server` 中协调堆栈与进程状态采集。前台可能弹出“应用无响应”对话框，用户选择等待后，进程可以继续运行。没有弹框，进程也未必还在。Android 17 的 [`ProcessErrorStateRecord`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#779) 会结合后台 ANR 显示设置、进程可见性等条件判断是否静默处理。走到静默分支时，如果进程未处于调试状态，系统会以 `REASON_ANR` 终止它。统计时分别记录 ANR 事件和进程退出。

诊断 ANR 时，我们至少要凑齐以下信息：

- ANR 原因文本与发生时间；
- 主线程及相关工作线程的完整栈；
- 持锁线程、Binder 对端和进程 CPU 状态；
- 当时的窗口、组件与进程重要性；
- 同一时间段的 Perfetto（Android 系统级性能轨迹工具）调度、Binder、I/O 与 GC（垃圾回收）轨迹。

官方的 [ANR 诊断指南](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs) 给出了不同入口的判定方法；[20.4 ANR 治理策略](04-anr-governance.md)会按输入、广播、Service 和 Provider 逐个入口分析。

### OOM 与低内存杀进程：四条资源路径

#### Java 堆分配失败

ART 对象分配通常先走分配器的快速路径；空间不足时会触发与分配相关的 GC、尝试扩展堆，仍满足不了请求才抛出 `OutOfMemoryError`。异常消息可能指出 Java 堆空间不足、线程创建失败或其他分配场景，所以只凭异常类型就判定“内存泄漏”，经常会判错。

我们先看 `Runtime.maxMemory()`，再对照 `ActivityManager.getMemoryClass()` 和 `getLargeMemoryClass()` 返回的堆容量估计值。后两者以 MB 为单位，在内存紧张的设备上可能相同。申请 [`android:largeHeap="true"`](https://developer.android.com/guide/topics/manifest/application-element#largeHeap) 不保证多出多少空间，也解决不了 Native 内存、图形内存和系统内存压力问题。先查哪些对象一直没释放、哪些分配叠在了一起，再评估扩大堆后对 GC 的影响。

在局部操作里捕获 `OutOfMemoryError`，只适合准备充分的降级路径，例如图片解码失败后释放临时资源并返回占位图。未捕获 OOM 到达线程顶层时，进程可能已经缺少再次分配、加锁或启动线程所需的资源，这时在未捕获异常处理器里创建大对象、生成完整堆转储或同步上传，多半会失败。

#### Native 堆、映射与地址空间

Native `malloc` 分配失败通常返回 `nullptr` 并设置错误码；调用方若未检查，后续空指针访问会表现为 Native crash。连续映射、地址空间碎片、地址空间布局限制、驱动映射和 Native 泄漏也可能使申请失败，这类问题我们光看 Java 堆曲线会得出错误结论。

#### 线程和文件描述符

创建线程需要线程控制结构、栈映射和内核任务资源。`pthread_create` 返回 `EAGAIN`（当前资源不足）等错误后，Java 层可能抛出带有 `pthread_create` 信息的 `OutOfMemoryError`，所以这种故障我们要同时检查线程数量、线程来源、栈大小和进程资源限制。

FD（File Descriptor，文件描述符）耗尽的典型信号是 `EMFILE`（进程打开的文件描述符达到上限），随后文件或网络套接字创建失败。它和虚拟地址空间耗尽是两类故障，要分开看。FD 泄漏还会引发数据库、网络、资源加载或 Binder 相关异常，所以监控里要把 FD 数量与类别单列。[20.7 FD 耗尽监控与故障排查](07-fd-resource-monitoring.md)会展开这类资源故障。

#### LMKD 与内核 OOM

Android 的 [`lmkd`](https://android.googlesource.com/platform/system/memory/lmkd/+/refs/tags/android-17.0.0_r1/lmkd.cpp) 用 PSI（Pressure Stall Information）等信号判断内存压力。Android 17 的 [`find_and_kill_process()`](https://android.googlesource.com/platform/system/memory/lmkd/+/refs/tags/android-17.0.0_r1/lmkd.cpp#2602) 从高到低遍历符合条件的 `oom_score_adj` 档位。档内根据配置和进程重要性，选队尾进程或内存占用最大的进程。只看进程内存排名，解释不了系统为什么选中了它。被选中的应用拿不到可靠的 Java 临终回调，进程可能直接以 `SIGKILL` 结束。这类结果简称 LMK（low-memory kill，低内存终止）。

内核 OOM killer 是更底层的终止机制，在系统释放不出足够内存时触发，对应实现见 [`android17-6.18-2026-06_r6/mm/oom_kill.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/oom_kill.c)。我们排查线上 LMK 时，优先用 `ApplicationExitInfo`、Android vitals 和设备内存分层数据，因为每次应用低内存退出不一定都留下内核 OOM 日志。

[20.5 OOM、进程资源治理与 WebView Renderer 恢复](05-oom-webview-renderer-recovery.md)会继续区分 Java heap、Native heap、线程、映射、图形内存与 LMK。

### 用 `ApplicationExitInfo` 读取“上一次进程发生了什么”

API 30 引入的 [`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo) 是进程退出后留下的系统记录，用法是事后核对，而非实时崩溃回调。常见原因码（reason）的解释如下：

| reason | 含义与使用边界 |
|---|---|
| `REASON_CRASH` | 未处理的 Java 异常导致进程退出；结合应用侧异常堆栈确认。 |
| `REASON_CRASH_NATIVE` | Native crash；API 31 起 `getTraceInputStream()` 可能返回 tombstone protobuf。 |
| `REASON_ANR` | 系统因 ANR 终止进程。即使读不到 trace，也要保留这条退出记录。 |
| `REASON_LOW_MEMORY` | 系统低内存终止进程；设备不支持精确上报时，可能只看到 `REASON_SIGNALED` 与 `SIGKILL`。可用 `ActivityManager.isLowMemoryKillReportSupported()` 检查支持情况。 |
| `REASON_SIGNALED` | 进程因信号退出；必须结合 `getStatus()` 与上下文判断，不能一律归为 Native crash。 |
| `REASON_INITIALIZATION_FAILURE` | 进程在初始化或 attach 阶段失败。 |
| `REASON_DEPENDENCY_DIED` | 依赖进程死亡导致本进程退出。 |
| `REASON_EXCESSIVE_RESOURCE_USAGE` | 系统因资源使用过量终止进程。 |
| `REASON_USER_REQUESTED` | 用户请求导致退出，例如强行停止或从最近任务移除应用。API 30～33 的记录还可能指应用更新或未指定 `DONT_KILL_APP` 的组件状态变化。 |
| `REASON_PACKAGE_STATE_CHANGE` / `REASON_PACKAGE_UPDATED` | API 34 起，前者指应用被停用或组件状态变化导致进程退出，后者指应用更新导致退出。 |

重启后可以用 [`getHistoricalProcessExitReasons()`](https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int)) 枚举近期退出记录。示例中的 `null` 匹配调用方 UID 下的所有包，`pid = 0` 不限进程，最多返回最近 20 条，按退出时间从新到旧排列。查询其他 UID 的包需要 `DUMP` 权限。

```kotlin
@RequiresApi(30)
fun readRecentExits(context: Context): List<ApplicationExitInfo> {
    val am = context.getSystemService(ActivityManager::class.java) ?: return emptyList()
    return am.getHistoricalProcessExitReasons(
        /* packageName = */ null,
        /* pid = */ 0,
        /* maxNum = */ 20,
    )
}
```

列表第一条未必属于主进程。通过 `BIND_EXTERNAL_SERVICE` 绑定的外部服务进程也可能出现在包的退出历史里。先核对 `processName` 和 `pid`，再看 `reason`、`status` 和 `importance`。`timestamp` 记录退出时的系统时间，单位是毫秒。两个进程可能在同一毫秒退出，建议在同一安装实例内把进程名、PID 和退出时间组合起来，持久化已处理记录的键，别只记最后一个时间戳。

`getPss()` 和 `getRss()` 都以 kB 为单位。前者按比例分摊共享页，后者把进程驻留的共享页全算进去。两者都是系统最近一次采样值，和退出瞬间的内存快照是两回事。进程在首次采样前就退出时，这两个值会是 0；分析内存分布时要把这种情况标成缺少样本。

读取 `getTraceInputStream()` 时，把退出原因和 trace 内容分开判断。进程从 ANR 恢复后又因其他原因退出，记录里仍可能附有上一次 ANR 的 trace。Android 17 的 [`AppExitInfoTracker`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java#1492) 淘汰旧退出记录时会删除关联的 trace 文件。API 31 起，Native 崩溃的 tombstone 另用全局环形缓冲区保存，其他应用的新崩溃也可能覆盖旧记录。

把读取和解析放到后台线程，读完关闭流。拿到 `null` 或遇到 `IOException` 时，保留退出原因，单独标记诊断数据缺失。

从事件找到该看的记录，可以按下面这条路径快速分流。

```text
用户现象
  ├─ 应用进程退出
  │    ├─ 未捕获 Throwable ── Java stack ── Java Crash
  │    ├─ 致命 signal ────── tombstone ─── Native Crash
  │    ├─ 系统因 ANR 终止 ─── ExitInfo ──── REASON_ANR，另查原因文本与可用的 trace
  │    └─ 其他退出 ────────── ExitInfo ──── LMK / 信号 / 用户操作等
  ├─ 应用进程仍在
  │    └─ 系统超时报告 ───── 原因文本、可用的 trace ─── Input / Broadcast / Service / Provider
  └─ 宿主仍在但页面消失
       └─ onRenderProcessGone ──────────── WebView renderer 退出
```

这条分流只帮我们选对要看的记录，根因还得往下查。例如 `SIGABRT` 可能来自显式 `abort()`、内存分配器自检或运行时主动终止；`REASON_LOW_MEMORY` 也只说明进程因低内存被终止，泄漏与否要另找依据。

### Google Play Android vitals 与内部指标

#### Play 的口径和阈值

截至 2026-12-16，Google Play 把用户感知崩溃率和用户感知 ANR 率列为稳定性 core vitals（影响应用在 Play 中可见性的核心指标）。下表列出总体和单个手机型号的阈值，手表型号另有阈值：

| 指标 | 口径 | 全机型不良行为阈值 | 单手机型号阈值 |
|---|---|---:|---:|
| 用户感知崩溃率（User-perceived crash rate） | 每日用户中，至少一次在活跃使用期间遇到崩溃的用户占比 | 1.09% | 8% |
| 用户感知 ANR 率（User-perceived ANR rate） | 每日活跃用户中，至少一次遇到用户感知 ANR 的用户占比 | 0.47% | 8% |

用户感知崩溃率的“活跃使用”，官方举例为显示 Activity 或运行 foreground service（前台服务）；用户感知 ANR 率目前只统计 input dispatching timed out（输入分发超时）这一类型。daily active user（DAU，每日活跃用户）按“设备上的一个用户在一天内使用过应用”计数，同一用户、同一设备当天打开多次仍计一次。

Google Play 通常用最近 28 天数据评估质量，出现突增时也可能提前采取措施。达到或超过阈值，应用在 Play 的可见性可能降低，商店详情页也可能显示警告；官方并没有把它表述成一条固定的审核拒绝线。当前阈值以 [Play Console Android vitals 帮助页](https://support.google.com/googleplay/android-developer/answer/9844486) 为准。

日常看数时，Android vitals 与 SDK 看板对不上很常见。先把两个词说清：这里的 session 指按团队规则划定的一次连续使用，会话中的 event 指一次具体故障事件。两边数字的差异主要来自：

- Android vitals 来自 Android 系统，能够覆盖 SDK 初始化前的部分故障；
- 只纳入符合 Play 数据条件的认证设备、Play 安装和同意共享数据的用户；
- 受隐私最小样本与展示延迟影响；
- Play 以每日用户或每日活跃用户为主要分母，很多 SDK 使用会话数或事件数作为分母。

所以，两套系统本来就用着不同的数据源，数值对不上是正常的；我们要做的是说清每张看板各自回答什么问题，两套数字不必强行拉到一致。定义与数据条件见 [Android Vitals](https://developer.android.com/topic/performance/vitals) 和 [Crash 指标说明](https://developer.android.com/google/play/vitals/crash)。

#### 团队内部指标的分子与分母

转到团队内部，先把“有一条适用于所有应用的 0.2% 红线或 99.5% 行业基线”这个念头放下：业务使用时长、进程模型、会话定义和设备分布各不相同，照搬来的百分比没有比较价值。我们建议至少维护以下指标：

| 指标 | 计算方式 | 适合回答的问题 |
|---|---|---|
| 受影响用户率 | 发生目标事件的去重用户数 ÷ 同窗口活跃用户数 | 有多少用户受到影响 |
| 无崩溃用户率（Crash-free users） | 1 − Crash 受影响用户率 | 版本总体体验 |
| 无崩溃会话率（Crash-free sessions） | 无崩溃的会话数 ÷ 全部会话数 | 一次使用能否完成；前提是固定会话边界 |
| 事件率 | 事件次数 ÷ 会话数，可换算为每万次会话 | 高频重复故障是否恶化 |
| 启动致命故障率 | 以致命崩溃结束的启动尝试数 ÷ 有效启动尝试数 | 有多少次启动因崩溃而失败 |
| ANR 受影响用户率 | 发生目标 ANR 的去重用户数 ÷ 活跃用户数 | ANR 的用户影响 |
| LMK 退出率（按进程） | 因 `REASON_LOW_MEMORY` 退出的进程运行次数 ÷ 同一窗口内可观测的进程运行次数 | 一次进程运行因低内存终止的比例 |
| 新增故障簇影响 | 新版本首次观测到的问题簇的用户数、事件数和关键路径占比 | 哪些新发现的问题需要优先核对发布变更 |

算内部 LMK 退出率，分子和分母都限定在 API 30 及以上、`isLowMemoryKillReportSupported()` 返回 `true` 的设备上。用 `process_start_id` 识别一次运行，分母也要包含没有发生 LMK 的运行。要看用户影响面，就用至少遇到一次 LMK 的去重用户数除以同范围的活跃用户数。一个用户遇到多次 LMK，分子仍只加一。

[Android vitals 的用户感知 LMK 率](https://developer.android.com/google/play/vitals/lmk) 从 Android 12（API 31）起统计，分母是日活用户，分子是当天至少遇到一次用户感知 LMK 的用户。指标专页把范围限定为应用运行顶部前台 Activity 时的低内存终止（`oom_score_adj = 0`）；[Play Console 帮助页](https://support.google.com/googleplay/android-developer/answer/9844486) 的举例还列了前台服务。两处描述有差异，别把所有前台服务退出都算进这个分子，也别从退出历史直接反推 Play 的数值。这个指标没有不良行为阈值，数值低时后台进程照样可能频繁被回收。

每个指标都要附版本、渠道、机型或内存容量档位、ABI、时间窗口、分子、分母和最小样本量。样本很少时，单个百分比会剧烈波动，所以发版门禁要同时参考历史基线、表示统计不确定范围的置信区间，以及故障严重度。

### 采集方式怎么选

采集方式我们先并排比较一下：

| 方式 | 覆盖重点 | 优势 | 主要缺口 |
|---|---|---|---|
| Google Play Android vitals | Crash、ANR、用户感知 LMK（API 31+）等系统质量信号 | 不依赖应用 SDK 存活；能看 Play 设备与型号分布 | 有数据条件、延迟和隐私阈值；自定义业务上下文少 |
| Crashlytics 等崩溃 SDK | Java/Native Crash、部分 ANR 与业务上下文 | 能按版本、受影响用户和问题组排查 | [Crashlytics 只在 Android 11（API 30）及以上报告 ANR](https://firebase.google.com/docs/crashlytics/troubleshooting)，依赖退出历史；故障覆盖还取决于 SDK 版本和配置，进程退出也可能中断上传 |
| 自建 Java 异常处理器 | 未捕获 Java `Throwable` | 可以保存业务 breadcrumb 与自有事件模型 | 只能尽力写入；替换默认处理器必须保留委托链 |
| 自建 Native 捕获 | Native 信号、采样与自有 minidump（只保存诊断所需信息的小型转储） | 可控制上下文和符号体系 | 只能使用异步信号安全（signal-safe）操作、处理器可能冲突，且系统迁移和兼容成本高 |
| `ApplicationExitInfo` | API 30+ 的历史退出原因与部分 trace | 能补上 LMK、ANR、信号退出等进程外证据 | 要等目标进程退出后再查；记录和 trace 可能缺失 |
| `ProfilingManager` | API 35+ 的按请求采集；API 36+ 的系统事件触发采集 | 系统管理速率、存储与结果交付 | 请求与触发都不保证产生结果；必须做版本与能力检测 |

Android 17（API 37）新增 `ProfilingTrigger.TRIGGER_TYPE_OOM`。应用捕获 `OutOfMemoryError` 后自行降级，这次异常就不会沿默认处理链上报。若应用装了自己的未捕获异常处理器，要继续调用原默认处理器，系统才有机会收到崩溃报告。

那把 OOM 包在另一个异常里抛出呢？[`CrashInfo(Throwable)`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationErrorReport.java#365) 先取外层异常，再沿 cause 链查找，每遇到一层有栈帧的异常就改用那一层的类型。[`ActivityManagerService`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#10018) 在 OOM 触发功能开启且能找到进程记录时，才把报告交给 [`ProfilingServiceHelper`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingServiceHelper.java#159)。它检查的是最终的 `exceptionClassName`，只有精确匹配 `java.lang.OutOfMemoryError` 才请求 Java 堆转储。光在堆栈文本里搜到 OOM 还不够。

要接收系统触发的结果，用 `registerForAllProfilingResults()` 注册全局监听器。`addProfilingTriggers()` 为当前进程注册触发器，同类型的新配置会替换旧配置；同一批里有重复或无效类型，整批请求都会被忽略。应用设置的触发间隔和系统限流同时生效。进程退出导致回调失败时，系统可能向全局监听器重试交付，但不保证能拿到结果。

也可以在进程正常运行时主动请求采集。[官方文档](https://developer.android.com/reference/android/os/ProfilingManager#requestProfiling(int,%20android.os.Bundle,%20java.lang.String,%20android.os.CancellationSignal,%20java.util.concurrent.Executor,%20java.util.function.Consumer%3Candroid.os.ProfilingResult%3E)) 建议多数场景优先用 AndroidX 封装。直接调用 `requestProfiling()` 时，要在这次请求或全局注册时成对提供 `Executor` 和监听器。堆转储针对调用进程，采集可能延后或被限流。接入方法见 [15.7 ProfilingManager](../../part3-tools/ch15-other-tools/07-profiling-manager.md)。

最后是自研与否的判断，DAU 在这里只是次要输入。更有用的标准有两条：现有平台缺的数据，是否反复让问题定不了位；团队能否长期维护 Android 版本兼容、隐私治理、符号服务、去重和成本控制。

### 稳定性治理流程

我们把上面的准备串起来，稳定性治理就可以按下面的顺序循环，每一步都有可检查的输入和产物。

```text
预防 → 发现 → 证据分类 → 诊断 → 修复 → 分阶段验证
  ↑                                      │
  └──────── 规则、测试与设计约束更新 ─────┘
```

流程里把分类单独列成一步，是为了防止拿 Java Crash 的处理方式去分析 ANR，或把所有 `SIGKILL` 都算作 LMK。

#### 预防

预防阶段，我们把能提前拦住故障的手段列在下面：

- 用静态检查工具（Lint、Detekt 等）、编译器检查和自定义规则约束空值、资源关闭、线程创建与主线程 I/O。
- 在调试或测试构建中启用 StrictMode（在运行时发现主线程磁盘或网络访问等问题）、sanitizer（在运行时检测内存错误等问题的工具）、GWP-ASan、MTE 等能力，尽早暴露错误。其中 GWP-ASan 与 MTE 用于发现部分 Native 内存安全问题，设备、构建和性能要求见 [20.11 MTE 与 GWP-ASan Native 内存安全检测](11-mte-gwp-asan-native-memory-safety.md)。
- 为主线程任务、Binder 调用、启动阶段、缓存和并发数量制定时间或资源预算。
- 主动制造低内存、进程重建、网络失败、磁盘满、FD 或线程耗尽、服务端降级等条件，验证故障处理路径。这类测试称为故障注入。
- 对高风险变更使用可远程关闭的功能开关、限制高风险功能的安全模式、逐步扩大用户比例的灰度发布，以及能够恢复旧值的配置。

异常捕获只是上面这些设计的补充：给 `WebView` 初始化包一层异常捕获，网页渲染进程退出时照样帮不上忙；把 `SharedPreferences.commit()` 包装起来，主线程同步 I/O 引起的 ANR 仍然消除不了。

#### 发现与证据分类

发现阶段，我们把故障认出来并分好类，靠的是下面这些手段：

- 看板按版本、渠道、机型、内存容量档位、ABI 和关键路径拆分。
- 告警同时考虑绝对影响用户数、相对历史基线、增长速度和严重度。
- Java/Native Crash 先按事件族和构建产物隔离，再按符号化帧、异常或信号建组；构建内精确指纹保留源行号或模块相对 PC，跨构建候选降低这些位置字段的权重。ANR 按原因文本、阻塞关系和相关执行线程状态聚类。
- 重启后按进程核对 `ApplicationExitInfo`，去掉已上报的历史记录，别把同一进程的崩溃报告和退出记录算成两次故障。
- 区分新出现的问题簇、已有问题再次恶化和单机型异常，防止总体均值掩盖局部故障。

#### 诊断

进入诊断阶段，我们要提出能被记录验证或推翻的根因假设，不同事件类型要看的材料如下：

- Java Crash：异常因果链、异步来源、R8 混淆映射文件、breadcrumb 和输入数据；
- Native Crash：tombstone、Build ID、完整符号、故障地址、寄存器和相关内存工具报告；
- ANR：原因文本、全线程栈、锁与 Binder 关系、CPU 调度、I/O 和 GC；
- OOM/LMK：Java、Native 和图形内存，线程、FD、映射、进程重要性、设备内存容量与退出历史。

这里要多走一步：堆栈顶帧只说明故障在哪里被观察到。比如假设是“锁竞争导致输入 ANR”，就要找到持锁线程、持锁区间及其 I/O 或 Binder 依赖；假设是“泄漏导致 LMK”，就要证明保留对象或 Native 分配随生命周期持续增长。

#### 修复与验证

诊断有了结论，修复方案要同时写明根因、受影响的功能与用户、兼容范围、回归风险和撤回条件。发布先覆盖内部用户与小比例外部用户，再逐步扩大；验证时用同一套统计规则比较修复组、历史基线和未修复版本。

下面这些情况，单凭一天的百分比就宣布修复完成，都为时过早：

- 样本量不足，置信区间仍覆盖历史水平；
- 原故障簇下降，但同根因迁移到了新堆栈；
- 总体指标改善，特定机型、Android 版本或内存容量档位恶化；
- Crash 数下降，但启动失败、ANR 或 LMK 上升。

验证通过后，我们把能自动检查的经验写入静态规则、测试、资源预算或发布检查项；自动检查覆盖不到的部分，写清负责团队和复查时机。

### 发版门禁与组织责任

我们把前面的验证要求固化下来，就是发版门禁——扩大用户覆盖前必须满足的一组检查条件，至少包含三类：

1. **绝对条件**：关键路径不可用、启动 Crash、数据损坏或安全问题达到约定严重度时停止扩大发布。
2. **相对条件**：新版本相对可比基线的 Crash、ANR、LMK 或新增问题簇影响显著恶化。
3. **数据条件**：样本达到最低要求，版本、渠道和设备分布可比，监控与符号文件已经就绪。

门禁阈值要来自本产品自己的历史分布与风险承受能力，并定期回看；来源不明的行业数字，在这里没有位置。

组织上应明确：

- 每类事件和关键模块的负责团队；
- P0/P1 等团队自定义严重度级别、响应时限与升级路径；
- Native 符号、R8 混淆映射文件、系统性能轨迹和发布配置的保留周期；
- 灰度暂停、配置撤回和紧急发版的决策人；
- 修复验证的结束条件里，光记录“代码已合入”不算结束。

### 后续专题

- [20.2 Java Crash、异常架构与线程堆栈分析](02-java-crash-exception-stack-analysis.md)：异常处理器、反混淆、异步异常与恢复的限度。
- [20.3 Native Crash、堆栈回溯与符号化](03-native-crash-unwinding-symbolication.md)：tombstone、符号化和内存安全工具。
- [20.4 ANR 治理策略](04-anr-governance.md)：不同 ANR 入口的诊断记录与系统链路。
- [20.5 OOM、进程资源治理与 WebView Renderer 恢复](05-oom-webview-renderer-recovery.md)：Java、Native、线程、映射与 LMK，以及宿主进程与网页渲染进程的故障隔离。

### 第一部分的核查入口

- 平台：AOSP [`android-17.0.0_r1`](https://android.googlesource.com/platform/manifest/+/refs/tags/android-17.0.0_r1/)
- Java 致命异常处理：[`RuntimeInit.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java)
- ART 堆：[`heap-inl.h`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap-inl.h) · [`heap.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap.cc)
- Native crash：[`debuggerd/handler`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/) · [`crash_dump.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp) · [`tombstoned`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/tombstoned/) · [`libunwindstack`](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/)
- ANR：[`AnrHelper.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrHelper.java) · [官方 ANR 诊断指南](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)
- 退出历史：[`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- 进程隔离：[`WebViewClient.onRenderProcessGone()`](https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail))
- 系统性能采集：[`ProfilingManager`](https://developer.android.com/reference/android/os/ProfilingManager) · [`ProfilingTrigger`](https://developer.android.com/reference/android/os/ProfilingTrigger)
- 内存回收：[`lmkd.cpp`](https://android.googlesource.com/platform/system/memory/lmkd/+/refs/tags/android-17.0.0_r1/lmkd.cpp) · 内核 [`android17-6.18-2026-06_r6/mm/oom_kill.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/oom_kill.c)
- 指标：[Android Vitals](https://developer.android.com/topic/performance/vitals) · [User-perceived crash rate](https://developer.android.com/google/play/vitals/crash) · [Play Console Android vitals 帮助](https://support.google.com/googleplay/android-developer/answer/9844486)

## 分母、窗口、分位与版本口径

故障分类定了之后，我们要给每个指标固定事件定义和分母。Crash 次数、受影响用户和无崩溃会话回答的是不同问题，同一批故障数据要落成可解释、可复算、能支撑发布判断的指标，靠的就是这套定义。

Google Play 和 Firebase 的统计规则独立于 AOSP 版本。这里引用的是 2026 年 12 月 16 日查到的官方定义。把外部阈值写进发布规则前，先确认服务端的统计范围和阈值有没有变化。

比例和分位数同样要分开算。比如看故障报告的上传延迟，我们先按 `event_id` 去重，用首次接收时间减去故障发生时间。时钟可比时，把同一版本、同一观察窗内的延迟从小到大排列，按约定的分位算法计算 P95。直接平均每天的 P95 得不到整个窗口的 P95；没传到服务端的报告也不会出现在这组样本里，所以还要看上报完整率。

本文所说的“统计规则”包括分子、分母、时间窗、纳入范围和去重方式，团队里常说的“口径”就是这组规则。`fatal` 指数据源标记为致命、会结束进程或会话的 Crash 事件，范围比“所有系统终止”窄。

### 先确定统计对象

我们先从名字入手：“崩溃率”这一个词至少可能指五种分数，分母各不相同，回答的问题也不同。

| 统计对象 | 分子 | 分母 | 回答的问题 |
|---|---|---|---|
| 活跃安装实例日 | 当天至少发生一次故障的安装实例日 | 当天活跃安装实例日 | 有多大比例的日活受到影响；一个安装实例每个活跃日算一个单位 |
| 用户或安装实例 | 观察期内至少发生一次 fatal 的去重用户数或安装实例数 | 同期活跃用户数或安装实例数，去重单位与分子一致 | 观察期内有多大比例的用户或安装实例遇到过崩溃 |
| 会话 | 至少发生一次 fatal 的会话 | 有效会话 | 一次使用过程有多大概率因崩溃结束 |
| 启动尝试 | 以 fatal 或进程异常退出结束的启动尝试 | 有效启动尝试 | 用户能否进入可用界面 |
| 原始故障事件 | Crash、ANR 或其他故障事件 | 启动数、会话数或运行时长 | 故障发生频率与诊断负荷 |

指标文档、事件上报协议和 SQL 都要写出分子、分母、时间窗、范围和去重键（判断两条记录是否属于同一实体的字段）。

只写“UV（unique visitor，去重访问者）崩溃率”或“PV（page view）崩溃率”仍然不够：UV 可能指账号、设备或安装实例；PV 在多数分析系统中表示页面浏览量，和 Session（一次连续使用会话）是两回事。

#### 原始事件与派生指标

一次故障经过端侧采集和服务端分组，会用到以下关联键。我们在端侧记录事件和所属进程，能关联到会话或启动尝试时再带上对应标识：

- `event_id`：一次采集事件的稳定标识，用来消除重传产生的重复记录；
- `installation_id`：经过隐私设计的安装实例标识，不要直接上传账号、IMEI 或 Android ID；
- `process_start_id`：区分同一安装实例的不同进程生命周期；
- `session_id`：由团队明确规则生成的会话标识；
- `launch_id`：一次有效启动尝试的标识。

要把退出记录关联到某次进程运行，API 30 起可以用 [`ActivityManager.setProcessStateSummary()`](https://developer.android.com/reference/android/app/ActivityManager#setProcessStateSummary(byte[])) 写入不含敏感信息的运行标识，退出后从 `ApplicationExitInfo.getProcessStateSummary()` 尝试读回。摘要最多 128 字节，频繁写入可能被限流或抛出 `RuntimeException`。它只用于诊断，不用来恢复界面。返回 `null` 且匹配不上时，我们把关联标为未知。

`cluster_id` 由服务端在解析、符号化（把代码地址还原为函数和源码位置）和归一化后生成，用来关联可能同根因的报告。它属于分组结果，不能要求客户端在故障发生时就填好。

原始事件表保留每次故障。“同一安装实例、同一问题组、五分钟只算一次”这类规则，只放在从原始数据计算指标的那一层；一旦拿它去改写原始事件，重复崩溃和 crash loop（连续启动崩溃）就会被数据清洗藏起来。

看板上的无崩溃会话率突然升高，先查故障和会话有没有一起报上来。会话都在，部分崩溃却没报上来，受影响会话数就可能被低估，无崩溃率随之偏高。受影响会话数不变，只漏掉一部分正常会话，分母缩小，无崩溃率反倒会偏低。旧版本没接入 SDK、用户关闭采集、进程在 SDK 初始化前退出，都可能改变样本范围，偏差方向要看漏掉了哪些用户和事件。建议同时展示：

- 具备采集能力的版本覆盖率；
- 会话开始与会话结束的上报完整率；
- 崩溃本地暂存和下次启动补传的成功率；
- Java mapping（混淆名称还原表）、Native 符号表和 Build ID 的匹配率；
- Google Play 安装来源、用户授权和隐私门槛带来的样本范围。

比较两个版本时，先把采集范围和数据完整率对齐。否则，发布后看到的变化可能来自上报方式。

### 常用 Crash 指标

#### 日活受影响率

内部系统常把匿名安装实例近似为“用户”。按这种定义，日活受影响率为：

> 每日 Crash 受影响率 = 当天至少发生一次 Crash 的去重安装实例数 ÷ 当天活跃安装实例数

同一个安装实例当天崩溃一次或十次，分子都只增加一。所以这项指标适合描述影响面，重复崩溃有多严重就看不出来了。用户每天使用时长、会话次数和设备分布也会改变暴露机会，因此不同产品之间不宜直接横比。

若产品使用账号去重，我们必须额外说明游客、多账号和多设备的处理方式。Google Play 与 Crashlytics 都不按业务账号统计，于是三个系统里的“用户”各有所指。

#### Crash-Free Users

[Firebase Crashlytics 的官方定义](https://firebase.google.com/docs/crashlytics/crash-free-metrics) 是：

> Crash-Free Users = 1 −（观察期内发生过 fatal 的去重安装实例数 ÷ 观察期内有活动的去重安装实例数）

Crashlytics 把一台设备上的一次应用安装视为一个 user。一个人在两台设备上安装应用，会被计为两个 user。这个指标只使用 fatal 事件；non-fatal（被捕获上报但未结束进程的错误）与 ANR 都会被过滤掉，不进入 Crash-Free 图表。

Android 端从 Crashlytics SDK 18.6.0（Firebase BoM 32.6.0）起支持无崩溃会话率，计算无崩溃用户率也不再依赖 Google Analytics。旧版如果还依赖 Analytics，Firebase 建议升级 SDK。跨版本比较前，先核对各构建是否都能上报用户和会话数据。

改为用户同意后才上报，样本就只覆盖同意上报的人。关闭自动采集后，`sendUnsentReports` 会发送缓存的崩溃报告，却不发送会话数据，控制台的无崩溃指标可能偏低，甚至为零。若只筛选 non-fatal 或 ANR，图表会留空，空图和零是两回事。

计算时我们要注意它的聚合粒度：这个数要从整个观察期的去重数据一次算出，把每天的 Crash-Free Users 做算术平均会得到另一个数。观察期越长，同一实例遇到至少一次崩溃的机会越大，所以 1 天与 28 天的数值之间没有直接可比性。

<!-- gracker-diagram: a207-10-period-dedup -->
![观察期去重与每日百分比平均的差别](../../assets/diagrams/ch20/a207-10-period-dedup.png)

图：同一合成例子中，逐日平均是 50%，整个观察期的去重结果是 0%；它们回答不同问题。

#### Crash-Free Sessions

再看按会话统计的 Crash-Free Sessions：它表示观察期内没有因 fatal 结束的会话占比，公式用 1 减去受影响会话比例：

> Crash-Free Sessions = 1 −（发生 fatal 的去重会话数 ÷ 全部有效会话数）

如果每个受影响会话恰好只有一条 fatal 记录，崩溃事件数才和受影响会话数相同。遇到补传重复或数据异常，同一会话可能有多条记录。我们先按 `event_id` 去掉重传，再按 `session_id` 统计受影响会话；原始崩溃条数和受影响会话数是两个数。

Crashlytics 当前把冷启动视为新会话；应用进入后台至少 30 分钟后再次回到前台，也开始新会话。自建指标可以采用别的划分方式，但名字中要标明是内部会话，避免与 Crashlytics 数值互相校验时产生误判。

会话指标把“重度用户只计一个 user”的影响压小了一些，但会话长度、前后台切换习惯和事件上报完整率的差异仍在。所以跨应用比较前，我们先确认两边的会话定义和采集范围一致。

#### 启动失败率

把 `Application.onCreate()` 到第一个 Activity `onResume()` 当作启动窗口，会漏掉 `Application.onCreate()` 之前的崩溃，也区分不了“界面出现”与“内容可用”。我们按启动尝试记录里程碑和互斥的终态，冷、温、热启动分开统计。冷启动要新建进程，热启动把已有 Activity 带回前台。[温启动](https://developer.android.com/topic/performance/vitals/launch-time#warm)既可能是进程还在、Activity 需要重建，也可能是进程和 Activity 都要重建，但能利用保存的实例状态恢复。

- `first_frame_presented`：第一帧已经呈现的里程碑，提交渲染命令只是前一步，用户看到画面要以呈现为准；
- `fully_drawn`：关键内容可用的成功终态，可与 `Activity.reportFullyDrawn()` 的语义对应；
- `fatal`：启动窗口内发生 Java 或 Native Crash；
- `abnormal_exit`：没有采集到 fatal 事件，但系统记录到相关进程异常退出；
- `abandoned`：应用转入后台或用户离开，都不算成功。

以“关键内容可用”为成功条件时，成功、故障失败和放弃要分开。下面只计算由 `fatal` 或 `abnormal_exit` 导致的故障启动失败率，`abandoned` 单列；该比例与 `1 − 启动成功率` 是两个数：

<!-- gracker-diagram: a207-11-startup-outcomes -->
![首帧是里程碑，成功与故障是终态](../../assets/diagrams/ch20/a207-11-startup-outcomes.png)

图：同一次启动可以先出现首帧，再进入关键内容可用状态；故障失败率只含 fatal/abnormal_exit，放弃另报。

> 故障启动失败率 = 以 fatal 或 abnormal_exit 结束的有效 launch_id 数 ÷ 全部有效 launch_id 数

API 35 起，`ActivityManager.getHistoricalProcessStartReasons()` 可以读到近期的 [`ApplicationStartInfo`](https://developer.android.com/reference/android/app/ApplicationStartInfo)，其中可能有尚未完成的启动。先查 `getStartupState()`：只有 `STARTUP_STATE_FIRST_FRAME_DRAWN` 保证 `getStartType()` 已设置。首帧前出错的尝试如果缺少启动类型，单列为未知，别从失败率的分母里删掉。

[`ActivityManager.addStartInfoTimestamp()`](https://developer.android.com/reference/android/app/ActivityManager#addStartInfoTimestamp(int,%20long)) 从 API 35 起可给最近一次启动补充时间点。用单调时钟的纳秒值，开发者键限 21～30，越界会抛出 `IllegalArgumentException`。接口文档注明 `reportFullyDrawn()` 之后的写入会被丢弃。

同一个键能否补写？文档写的是同键覆盖，但 Android 17 的 [`AppStartInfoTracker.AppStartInfoContainer.isAddTimestampAllowed()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java#1234) 检查到键已存在就拒绝写入。启动已经失败，或系统已把启动标为首帧绘制完成，也不会再接收开发者键。建议每个时间点用独立的键，在首帧绘制完成前写一次，再从对应记录的 [`getStartupTimestamps()`](https://developer.android.com/reference/android/app/ApplicationStartInfo#getStartupTimestamps()) 核对。

启动记录处于错误状态时，系统不保证提供额外时间点。即使首帧已绘制，`START_TIMESTAMP_FULLY_DRAWN` 也可能缺失。缺少这个键，单凭它判断不了启动是否失败；查不到终态的尝试也先别直接算成放弃，我们把它单列出来检查采集完整率。

算用户打开界面的失败率时，我们把分母限定在界面启动尝试上。API 36 起可用 [`getStartComponent()`](https://developer.android.com/reference/android/app/ApplicationStartInfo#getStartComponent()) 区分 Activity、Service、广播和 Provider，再与 `launch_id` 核对。API 35 没有这个字段，先用应用记录的界面启动尝试确认范围。API 35～36 上，Service 启动的 `START_TIMESTAMP_LAUNCH` 还可能不准。进程内采集看不到自身启动前的全部故障，仍要与 Android vitals、崩溃报告和退出记录交叉核对。

启动发布规则，我们不建议照搬一个通用百分比：支付、导航等关键路径与内容浏览应用面临的风险不同，冷启动量、分阶段发布样本和历史波动也不同。目标应来自稳定版本基线和产品容忍度。

#### 重复崩溃与 crash loop（启动后连续崩溃、用户难以进入应用）

Crash loop 指应用在连续启动中反复因同一问题崩溃，用户难以进入可用界面。这时“相同堆栈事件数 / 全部崩溃事件数”并不好用，因为它把问题热度、用户活跃度和重试次数混在了一起。我们改用更有解释力的两个指标：

> 重复受影响率（指定问题组） = 观察期内该问题组发生至少两次的受影响安装实例数 ÷ 观察期内该问题组的全部受影响安装实例数

> 崩溃循环实例占比（指定问题组） = 观察期内连续若干次启动均因该问题组崩溃的安装实例数 ÷ 同期受该问题组影响的安装实例数

“连续若干次”和观察窗口由产品的启动频率确定，例如短时间内连续三次启动都因同一初始化问题组崩溃，可以作为 crash loop 候选；低频工具应用可能需要更长窗口。这里按安装实例统计，连续次数由团队约定。Android 17 的 [`AppErrors`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppErrors.java#945) 还会检查进程是否在短时间内再次崩溃，或一定时间内的崩溃计数是否达到上限。这些检查不要求连续启动命中同一问题组。

### Google Play Android vitals 的统计规则

同样看崩溃，Android vitals 用的是系统侧数据，覆盖范围受安装来源、设备认证、用户数据共享选择和匿名报告门槛影响，与自建 SDK 的数据本来就不必完全一致。[官方 FAQ](https://developer.android.com/topic/performance/vitals) 也列出了 SDK 初始化前故障、统计范围和分母差异。

#### Crash

回到 Play 这边。[Android vitals Crash 文档](https://developer.android.com/google/play/vitals/crash) 给出三项不同指标：

| 指标 | 官方分子 |
|---|---|
| Crash rate | 当天经历过任意类型 Crash 的日活用户 |
| User-perceived crash rate | 当天在应用处于 active use 时至少经历一次 Crash 的日活用户 |
| Multiple crash rate | 当天至少经历两次 Crash 的日活用户 |

这里的 DAU 按“单个设备上的单日活跃用户”计算：同一人在两台设备使用应用，会贡献两个日活；多人当天使用同一设备，只计一个日活。一次日活可以包含多个应用会话。

手机和平板上的 active use（用户正在使用）指应用正在显示 Activity 或执行前台服务。只在后台运行的组件崩溃也会计入总体 Crash rate，是否计入用户感知崩溃率要看当时整个应用的状态。Wear OS 的用户感知崩溃率则同时计入前台和后台崩溃。

User-perceived crash rate 是 Google Play 的 core vital，也就是会影响应用在商店中可见度的主要质量指标。拿内部“UV 崩溃率”去对它时，我们先检查事件范围、日活定义和采样范围是否一致，一致了两个数才可能接近。

#### ANR

[Android vitals ANR 文档](https://developer.android.com/google/play/vitals/anr) 也区分总体 ANR rate、user-perceived ANR rate 和 multiple ANR rate。当前只有 `Input dispatching timed out` 计入 user-perceived ANR；Service、Broadcast、ContentProvider、JobService 等 ANR 在 Play 的 user-perceived 分子之外，我们仍要把它们纳入内部故障分析。

各类 ANR 的系统期限和版本差异见 [20.4 ANR 治理策略](04-anr-governance.md)。一张“统一超时表”代替不了系统判断，因为 Input、Broadcast、Service、FGS（前台服务）与 Provider 走的是不同检测路径，部分超时也会以异常退出结束。

#### Bad behavior thresholds（不良行为阈值）

总体没超标，某款手机上的用户还会看到商店警告吗？有可能。[Google Play 分别评估总体和单个型号](https://developer.android.com/google/play/vitals)。单个型号达到不良行为阈值时，应用在该型号上的可见度也可能降低。我们查看设备分布时还要分清手机和手表：

| Core vital | 总体阈值 | 单手机型号阈值 | 单手表型号阈值 |
|---|---:|---:|---:|
| User-perceived crash rate | 1.09% | 8% | 4% |
| User-perceived ANR rate | 0.47% | 8% | 5% |

这些是商店的质量阈值。团队的 SLO（Service Level Objective，服务水平目标）要另定。

从这些商店阈值同样推不出 `100% - 1.09% = 98.91%` 这样的 Crashlytics Crash-Free Users 发布阈值，两边的故障范围、用户定义、采样范围和时间聚合均不相同。

### ANR 的观测数据源

#### 四类数据源的比较

看 ANR 时，我们手头的数据源有四类，各自能回答的问题不同：

| 数据来源 | 能看到什么 | 不能据此断言什么 |
|---|---|---|
| Google Play Android vitals | Play 范围内的系统 Crash/ANR、问题组与 core vitals | 不能代表全部安装来源，也没有应用自定义上下文 |
| 主线程 watchdog（周期向主线程投递轻量探针的监测器） | 消息延迟、线程栈和卡顿前后的业务状态 | 检测到卡顿不等于系统已经判定 ANR |
| `ApplicationExitInfo` | API 30+ 的近期进程死亡记录；部分 ANR trace（现场线程栈和诊断信息） | ANR 可能恢复而不杀进程；历史记录采用只保留近期条目的环形缓冲，trace 也可能为空 |
| ANR warning / profiling trigger | 系统给出的预警信息或诊断产物 | 系统只会尽力提供，回调或产物可能缺席 |

顺带一提 `/data/anr/`：普通应用依赖不了它的读取；`FileObserver` 即使能观察路径变化，也说明不了进程有权读取系统 traces。

API 30 起，`ActivityManager.getHistoricalProcessExitReasons()` 只能查到近期退出记录。进程从 ANR 恢复后仍在运行，此时查不到这次 ANR 对应的退出记录。即使已有记录，[`ApplicationExitInfo.getTraceInputStream()`](https://developer.android.com/reference/android/app/ApplicationExitInfo#getTraceInputStream()) 也可能返回 `null`。所以，按 `REASON_ANR` 统计到的只是因 ANR 退出的进程，和全部 ANR 事件是两回事。

API 36 起，可以通过 [`ProfilingTrigger.TRIGGER_TYPE_ANR`](https://developer.android.com/reference/android/os/ProfilingTrigger#TRIGGER_TYPE_ANR) 请求系统在识别 ANR 后提供运行中的 system trace（记录线程调度、CPU 和系统事件的性能时间线）快照。触发后应用未必被杀，系统也未必每次都返回产物。

API 37 起，先看退出记录的 `reason`。只有 `REASON_ANR` 才可能从 `getAnrInfo()` 读到结构化信息，其他原因返回 `null`。为什么输入 ANR 也可能读不到？Android 17 的 [`ProcessErrorStateRecord.createAnrInfo()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#815) 需要拿到已到期的计时器，输入分发超时可能没有这条记录。缺少 `AnrInfo` 时，仍按退出原因计数。

即使拿到了 [`AnrInfo.isUserPerceptible()`](https://developer.android.com/reference/android/app/ApplicationExitInfo.AnrInfo#isUserPerceptible())，也别用它复算 Play 的用户感知 ANR 率。Android 17 在[构造记录时](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#374)传入的是 `!isSilentAnr`，Play 则按 ANR 类型筛选，且不要求进程退出。

[`ActivityManager.registerAnrWarningListener()`](https://developer.android.com/reference/android/app/ActivityManager#registerAnrWarningListener(java.util.concurrent.Executor,%20java.util.function.Consumer%3Candroid.app.AnrWarningResult%3E)) 从 API 37 起可用，但注册得上，也未必每种超时都有预警。按[官方的版本说明](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs#pre-anr-warnings)，输入分发和无焦点窗口两类预警从 Android 17 QPR2（API 37.2）才开始提供。在 `android-17.0.0_r1` 上排查这两类 ANR 时，我们手里没有预警回调可用。下面的示例只保存轻量诊断信息：

```kotlin
@RequiresApi(37)
fun registerAnrWarningCollector(
    activityManager: ActivityManager,
    executor: Executor,
    persist: (AnrWarningResult) -> Unit,
): Consumer<AnrWarningResult> {
    val listener = Consumer<AnrWarningResult> { warning ->
        persist(warning)
    }
    activityManager.registerAnrWarningListener(executor, listener)
    return listener
}
```

[`AnrWarningResult`](https://developer.android.com/reference/android/app/AnrWarningResult) 的 `consumedMillis` 是生成预警时按 `uptimeMillis()` 计量的已耗时，`timeoutMillis` 是总期限。回调排队也要花时间，两者相减得到的差值，和 `persist` 实际还能用的时间是两回事。描述字符串的格式可能变化，不要靠解析它来关联记录。

Android 17 的 [`AnrWarningController`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrWarningController.java#132) 按 UID 通知监听器。多个进程都注册时，收到预警的进程未必就是超时的进程。下次启动时，在同一安装实例内用 `anrType` 和 `anrId` 匹配 `AnrInfo`，再核对退出进程和时间。`anrId` 只在同一类型内保证唯一。只有预警、没有匹配记录时，ANR 是否发生，还要另找记录确认。

调用时传入后台 `Executor`，让 `persist` 尽快返回。预警可能收不到，收到也未必来得及处理；多个监听器的通知顺序没有保证。不要在回调里发网络请求或做复杂恢复。保存函数返回的 `Consumer`，停止采集时把同一实例传给 `unregisterAnrWarningListener()`。

### Crash 采集与问题分组

#### 端侧采集的最小职责

采集这一层，我们把 Java/Kotlin 未捕获异常交给 `Thread.UncaughtExceptionHandler` 记录。自定义处理器必须把异常继续传给安装前保存的默认处理器，并限制磁盘写入量：[`RuntimeInit.KillApplicationHandler`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java) 是这条链最后的终止步骤，吞掉默认处理会破坏系统 Crash 语义，也可能让 OOM profiling trigger 等能力拿不到预期信号。更完整的实现和致命路径上的限制见 [20.2 Java Crash、异常架构与线程堆栈分析](02-java-crash-exception-stack-analysis.md)。

Native Crash 的采集要更费周折，只写“读取 debuggerd tombstone”并不够。Tombstone 是系统为 native crash 生成的现场记录，普通应用没有任意读取系统文件的权限。实际可用的数据有三类：自有信号处理器生成的 minidump（只保存必要崩溃上下文的小型文件）、Crash 平台 SDK 产物，以及 API 31+ 在 `ApplicationExitInfo` 中可能提供的 `REASON_CRASH_NATIVE` protobuf tombstone。Native 符号化必须按 ABI、版本和 Build ID 找到完全匹配的未裁剪符号，详见 [20.3 Native Crash、堆栈回溯与符号化](03-native-crash-unwinding-symbolication.md)。

还要记住进程随时可能结束：Crash 或 ANR 发生时，端侧优先写入应用私有目录的短记录，下次启动再补传；同步网络上报、长时间加锁、大对象序列化和再次分配大量内存，都会扩大失败概率。

#### 问题分组的字段

有了报告，我们接着做分组（也叫聚类），把可能来自同一根因的报告放在一起。这件事的难处在于：同一根因经过混淆、协程、内联和版本变化后，堆栈前几帧可能变样；不同根因也可能共享顶部框架帧。所以分组至少要考虑：

- Java/Kotlin：异常类型、cause 链、归一化后的应用代码根因帧、mapping 版本；
- Native：signal、fault 类型、归一化后的应用帧、ABI、Build ID 和符号版本；
- ANR：ANR 类型、主线程阻塞点、锁持有者或 Binder 对端、组件类型；
- 公共字段：应用版本、动态模块版本、Android 版本和必要的功能开关。

还要留意分组算法自身的版本：算法更新时要保留旧 `cluster_id` 到新 `cluster_id` 的映射，否则看板会把算法变化误判成新问题或问题消失。指纹、相似度与防误合并的做法在后面的“指纹、聚合、变更与责任归因”部分展开。

排问题列表时，单看事件数会被误导，我们建议同时展示受影响实例数、受影响会话数、重复受影响率、crash loop、是否命中启动或支付等关键路径、首次出现版本和近期增长速度。

### 看板怎样组织

看板可以按用途分成质量概览、发版对比、问题诊断和采集链路健康四层。判断商店风险和排查某个版本漏报，需要看的分母和记录都不同。

#### 质量概览

- Play user-perceived crash rate 与 user-perceived ANR rate，标出 28 天窗口和官方阈值；
- 内部 all-crash、all-ANR 与 OOM/LMK 等分类指标；
- Crash-Free Users、Crash-Free Sessions、启动成功率；
- 当前版本覆盖率、Play 分阶段发布比例和主要渠道占比。

单位或含义不同的指标应使用时间轴对齐的上下图。我们要避免把两条单位不同的曲线放在左右两个纵轴上，因为曲线缩放后容易产生并不存在的相关性。每条曲线都应在图例中写明数据源和分母。

#### 发版对比

我们做新旧版本对比，前提是两边可比：日期、渠道、国家、Android 版本、机型档位与使用场景要相近。新版本只向少量用户分阶段发布时，绝对事件数低说明不了质量更好。

比例指标应同时给出：

- 分子、分母和点估计，即用当前样本直接算出的比例；
- 绝对变化，用两个百分比直接相减，单位是百分点；
- 相对变化，用差值除以基线值；基线为零时不报相对增幅；
- 适合二项比例的置信区间，例如 [Wilson 区间](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)。同一用户反复重试产生的会话未必相互独立，解释区间时要考虑这一点；
- 与基线采用相同统计规则的版本和时间窗。

从 0.10% 上升到 0.12%，相对增幅是 20%，绝对增幅是 0.02 个百分点。分母很小时，这个变化还不足以归因给新版本。先查启动崩溃循环等必须暂停发布的问题；没有触发暂停条件时，可以保持当前发布比例继续观察，按设备和渠道核对分母与受影响人数。

#### 问题诊断

进入问题组表，我们至少要有影响实例数、事件数、受影响会话数、首次与近期出现时间、版本、机型/API 分布、符号化状态、责任模块和修复状态。这里的 Top N 指按某项指标排序后只展示前 N 项，只是展示数量的限制；这些问题覆盖多大比例，要另看数据。

机型与 API 热力图用颜色深浅表示不同组合的数值，每个格子还要同时显示分母。只有三次启动的机型出现一次崩溃，样本算出的比例会很高，但这么少的样本还支撑不了大范围机型屏蔽。

#### 采集链路健康

最后一层是采集链路健康，我们单独展示 SDK 覆盖率、上报成功率、延迟分布、事件重传率、会话配对率、符号匹配率和各数据源差异。采集异常时，先分别查故障报告和会话记录，再判断曲线变化的方向。

### 告警与分阶段发布规则

我们先看告警规则怎么定。固定写死“上涨 20% 就停发”会同时产生两类错误：基线事件数很少时，新增一两个事件就可能触发大量告警；基线样本很大时，新增许多受影响用户也可能因为相对增幅不高而被放过。较稳健的规则通常组合四类信号：

1. **绝对超标**：团队 SLO 未达标，或指标达到或超过 Play 公布的不良行为阈值；
2. **相对回归**：同人群、同时间窗下显著差于稳定版本；
3. **新问题组**：新出现的问题组命中启动、登录、支付等高风险路径；
4. **重复失败**：出现 crash loop 或同一实例短时间多次 ANR。

在这四类信号之上，规则还要设置最小分母、置信条件、持续时间和恢复条件。P1/P2 是团队自定义的处理优先级标签，是否另设 P0、各级含义及响应时限由团队值班能力与业务损失确定；适用于所有 Android 应用的每日告警配额并不存在。

再看分阶段发布系统本身：它应记录每次提高发布比例、暂停发布和恢复到上一稳定版本的时间点。告警评估要用当时接触到新版本的用户或会话数量做分母，全量 DAU 是错的分母。异常只出现在特定设备、国家或渠道时，可以暂停向对应人群发布；数据还不足时就把质量倒退推广到所有用户头上，这个结论立不住。

### 用 SLO 和 Error Budget（错误预算）管理稳定性

#### SLI、SLO 与 SLA

- **SLI（Service Level Indicator，服务水平指标）**：带完整统计规则的观测指标；
- **SLO**：某个时间窗内 SLI 要达到的目标；
- **SLA（Service Level Agreement，服务水平协议）**：面向外部的承诺及违约后果。

这三个定义遵循 [Google SRE 对 SLI、SLO 与 SLA 的说明](https://sre.google/sre-book/service-level-objectives/)。多数 Android 团队实际要用的是内部 SLO；若没有对客户或合作方作出带后果的承诺，不必把内部发布条件称为 SLA。

要把 SLO 写得可执行，我们要写全六项：事件范围、分母、观察窗口、用户范围、数据延迟与完整率要求、例外处理。举个例子：

> 生产环境 Google Play 渠道中，已接入指定采集版本的有效会话，滚动 30 天 Crash-Free Sessions 不低于 99.8%；会话开始记录完整率低于 99% 时，该窗口只告警采集异常，不给出发版通过结论。

其中“滚动 30 天”指观察窗口每天向前移动，始终只统计最近 30 天。上面的 99.8% 只是演示写法，不是行业推荐值；团队应根据自己的稳定版本分布、关键场景风险和可承受的故障量选择目标。

#### 错误预算（Error Budget）的计算单位

[Google SRE 将错误预算定义为 `1 - SLO`](https://sre.google/workbook/error-budget-policy/)，它表示目标允许消耗的失败份额。指标按会话统计，预算也要按会话计算；指标按安装实例日统计，预算换成事件数就错了。

如果 SLO 是 Crash-Free Sessions：

> 允许坏会话比例 = 1 − SLO 目标

假设滚动 30 天有 3000 万个有效会话，目标为 99.8%，预算是 6 万个受影响会话。一个受影响会话里出现多条 Crash 记录，仍只消耗一个会话单位。

如果 SLI 使用日活受影响率，预算单位则是“受影响安装实例日”，不是跨 30 天去重后的“用户数”。我们把 `30 × DAU × 0.2%` 描述成允许崩溃的独立用户数，就会重复计算多日活跃的同一实例。

#### Burn rate（预算消耗速率）让告警对应预算消耗

Burn rate 表示当前坏事件比例相对允许比例的倍数。数值为 1，表示按当前速度持续下去会在整个 SLO 窗口内刚好用完预算；数值为 3，表示预算消耗速度是预期速度的三倍：

> Burn rate = 观测到的坏事件比例 ÷ 允许的坏事件比例

我们拿目标 99.8% 来算，允许坏会话比例为 0.2%；若最近一小时坏会话比例为 0.6%，该小时 burn rate 为 3。短观察窗口能发现突发故障，长观察窗口能过滤瞬时噪声。[Google SRE 的多窗口告警方法](https://sre.google/workbook/alerting-on-slos/) 把两者组合，比单个固定百分比更适合控制 30 天预算。

预算耗尽后怎么办，也要预先约定，例如停止提高分阶段发布比例、只允许稳定性修复进入版本，或恢复到变更前的稳定版本。动作强度看剩余预算、问题范围和修复把握，某个匿名“行业及格线”定不了它。

### 复核清单

最后是一道复核清单。发布稳定性数据或把它接入发布规则前，我们可以按下面的顺序过一遍：

1. 指标名称之后是否写清分子、分母、时间窗、范围和去重键；
2. Google Play、Crashlytics 与内部系统的“用户”“会话”“前台”是否被错误等同；
3. 原始事件是否保留，重复事件与受影响实体是否分别统计；
4. 同一次启动的终态是否互斥，Crash、ANR、OOM 等事件与最终退出原因是否分开记录；
5. 新旧版本是否在相近暴露人群上比较，并展示分母和统计区间；
6. API 30/31/35/36/37 的采集能力是否按版本降级，系统不保证每次都提供的数据有没有被误当成必达；
7. 看板是否能识别漏报、延迟、符号缺失和 SDK 覆盖变化；
8. Error Budget 的单位是否与 SLI 一致。

回到出发点：稳定性指标的用途，是把“哪些用户在什么场景受到何种影响”变成可复查的记录。统计规则写清之后，团队才知道该不该暂停分阶段发布、该修哪个问题组，以及修复后拿什么数据证明风险已经下降。

## 指纹、聚合、变更与责任归因

指标发现回归之后，我们要用堆栈、信号、设备和版本字段把事件聚合起来，再结合发布变更定位责任范围。

具体到服务端，我们要把海量 occurrence（单次原始故障报告）归入可解释的问题组，判断问题集中在哪些版本、设备或使用场景，再把线索交给合适的团队。本文所说的“归因”，指的就是寻找这些集中条件和候选责任模块；归因给出的是相关性，因果关系需要另外验证。

动手之前我们先认清一个前提：聚合算法本身不属于 Android API，但输入数据受 `Throwable`、R8、debuggerd tombstone、`ApplicationExitInfo` 和构建产物的约束。忽略了它们，哈希做得再复杂，也只会稳定地产生错误分组。

### 四个聚合对象

我们先看聚合里的几层对象，从一条原始事件到跨版本的问题族，各自的含义和可变性如下：

| 对象 | 含义 | 是否可变 |
|---|---|---|
| occurrence / event（原始事件） | 一次 Crash、ANR 或其他故障报告 | 原始内容不可改，只能补充解析结果 |
| variant（堆栈变体） | 同一失败点下非常相似的一组调用路径 | 可随分组算法拆分或合并 |
| issue（待修问题） | 团队准备按一个根因跟踪和修复的问题 | 可人工合并、拆分、关闭或重开 |
| issue family（问题族） | 跨构建、跨版本的相似问题关系 | 只表示分析关系，不应覆盖原始事件的原归属 |

接着看 ID 的分工：一个 `event_id` 负责消除上传重试产生的重复记录；`variant_id` 和 `issue_id` 负责归类。“同一安装实例五分钟内只计一次”这类规则若用来删除原始事件，会把重复崩溃和 crash loop 藏起来。

[Firebase Crashlytics 的公开说明](https://firebase.google.com/docs/crashlytics/troubleshooting) 也采用 issue 与 variant 两层：issue 中的事件有共同失败点，variant 再表示相似堆栈。公开文档能证明的只有这种产品语义，它内部的算法我们不作猜测。

### 聚合流水线

我们用一条流水线把三项工作分开。符号化把混淆名或代码地址还原为函数和源码位置，确定性指纹让相同输入总是生成相同签名，相似度分组再寻找不完全相同但可能同根因的报告。

<details>
<summary>聚合流水线的 Mermaid 源码</summary>

```mermaid
flowchart LR
  A["原始 occurrence"] --> B["格式校验与去重"]
  B --> C{"事件族"}
  C -->|"Java/Kotlin"| D["R8 Retrace"]
  C -->|"Native"| E["按 Build ID 符号化"]
  C -->|"ANR"| F["解析 ANR 类型与线程关系"]
  C -->|"OOM/LMK"| G["解析内存故障类别"]
  D --> H["构建内精确指纹"]
  E --> H
  F --> H
  G --> H
  H --> I["variant"]
  I --> J["跨构建候选召回"]
  J --> K["保守相似度判定"]
  K --> L["issue / issue family"]
  L --> M["归因、分派、告警"]
```

</details>

符号化失败的事件仍要保留，放进 `unsymbolicated`（未符号化）队列等待处理。这里要避开的做法是：先用不可读的混淆名或绝对地址建立长期 issue，等符号文件到齐之后再静默改它的含义。

#### 按事件族隔离

隔离从事件族开始：Java Crash、Native Crash、ANR 和 OOM/LMK 各自依赖的记录形态不同，仅凭“顶部堆栈相似”就并进同一个问题组，聚合结果会失真。顺带澄清一对缩写：LMK 指低内存终止这种结果，LMKD 指执行判定的守护进程。各事件族分别看哪些记录，我们列在下面：

| 事件族 | 主证据 |
|---|---|
| Java/Kotlin fatal | 异常类型、cause 链（逐层异常原因）、崩溃线程帧、suppressed exceptions（被主异常附带记录的次要异常）摘要、构建 mapping（混淆名称还原表） |
| Native fatal | signal、`si_code`、abort message、崩溃线程、模块 Build ID、相对 PC（程序计数器在模块内的偏移）、内存错误报告 |
| ANR | ANR 类型、组件、主线程阻塞点、锁持有者或 Binder 对端、时间窗口 |
| Java heap OOME | ART 的 `OutOfMemoryError` 文案类别、分配点、堆与垃圾回收摘要、进程阶段 |
| LMKD kill | `ApplicationExitInfo` 退出原因、进程重要级、内存压力与进程状态；低内存终止本身不产生 Java 异常栈，记录中可能另有早先的 ANR trace |

当然，同一个功能缺陷可能既造成 ANR 又造成后续 Crash；这种关联放到 issue family 或事故层去做，原始事件族和各自指标必须保留。

### 符号化与构建产物

#### Java / Kotlin 的 mapping 与构建

我们回到流水线的第一步。R8 混淆后的 `a.b.c` 只在对应构建中有意义，所以官方 [R8 retrace](https://developer.android.com/tools/retrace) 也是拿该构建的 `mapping.txt` 来恢复类、方法和行号；mapping 每次构建可能被覆盖，发布系统要按不可变 artifact ID（构建产物标识）保存。

artifact ID 至少包含：

- application ID、version code、build ID；
- product flavor（产品变体）、build type（例如 debug、release）和动态功能模块版本；
- mapping 文件的内容哈希；
- 源码提交版本和依赖锁文件版本。

[Crashlytics 的 Android 指南](https://firebase.google.com/docs/crashlytics/android/get-deobfuscated-reports) 说明了 R8 混淆和 Android Gradle 插件 4.2.0 及以上版本的配置。先查对应变体有没有生成 mapping，再查 Crashlytics 插件是否上传了它。若设置了 `mappingFileUploadEnabled = false`，控制台里的堆栈会保留混淆名。使用 ProGuard 配置时还要保留 `SourceFile` 和 `LineNumberTable`。缺少映射时，别靠删掉混淆名中的数字来猜原方法。

retrace 的结果还可能一对多：Kotlin inline、协程状态机和 R8 优化可能让一个混淆帧对应多个源位置。聚合器要把这些歧义候选都保存下来，只取第一个结果、丢弃其他可能性是不够的。

#### Native 的 Build ID 与符号版本

Native 这边，绝对 PC（program counter，程序计数器）会受到 ASLR（地址空间布局随机化）影响，不同构建的函数布局也会变化，所以 Native 符号化至少要带上 ABI、模块路径、ELF Build ID（二进制构建标识）与模块相对 PC。

官方 [`ndk-stack` 文档](https://developer.android.com/ndk/guides/ndk-stack) 要求提供对应 ABI 的未剥离符号库。复制 logcat 崩溃记录时，保留开头那行星号，工具靠它识别堆栈起点。

按 [Native debug symbols 指南](https://developer.android.com/build/include-native-symbols)，Android Gradle 插件（AGP）4.1 起可以用 `debugSymbolLevel` 选择符号级别：`SYMBOL_TABLE` 提供函数名，`FULL` 还能提供文件和行号。Play 的 Native 调试符号文件上限为 1.6 GB，超限时可以改用 `SYMBOL_TABLE`。AAB 可配置为随包上传，APK 需单独上传符号文件；AGP 4.0 及更早版本按旧版流程手动打包。第三方库若已剥离调试信息，改成 `FULL` 也补不回丢失的行号。

我们把这些要求前移到发布流水线，逐项验证：

- 每个随包交付的 `.so` 都有 Build ID；
- stripped（已裁剪调试信息）与 unstripped（保留调试信息）文件的 Build ID 完全相同；
- 符号包按 app build、ABI、模块 Build ID 可检索；
- 动态模块和第三方 Native SDK 也有独立记录；
- 上传成功与否要有回读或抽样符号化验证，构建任务退出码说明不了问题。

Android 12/API 31 起，应用可能从 [`ApplicationExitInfo.getTraceInputStream()`](https://developer.android.com/reference/android/app/ApplicationExitInfo) 得到 Native tombstone（崩溃现场记录）的 protobuf 数据。[`tombstone.proto`](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/proto/tombstone.proto) 包含 `signal_info`、`abort_message`、`causes`、线程、帧、内存映射与 Build ID。聚合器应解析结构化字段，避免从面向人的文本中用容易失效的正则表达式猜字段。

### 两层指纹：构建内精确，跨构建保守

#### 行号和偏移在指纹中的权重

我们先看行号和偏移：同一个方法里可以有多个独立 throw site（抛出异常的位置）；同一个 Native 函数里也可能有多个越界点。删除 Java 行号和 Native 相对偏移，可能把不同根因压进一个 issue。

反过来，跨版本比较时还保留精确行号，插入一行日志就会把同一问题拆开。解决办法是按用途生成两类签名：

- **exact fingerprint（构建内精确指纹）**：用于同一构建产物内的 variant，保留 retrace 后的源位置或 Native 相对位置；
- **family fingerprint（跨构建问题族指纹）**：用于从不同构建中筛出候选问题，保留稳定的异常类型、函数序列和失败语义，降低行号与偏移的权重。

下面的伪代码展示签名用到哪些输入：

```text
if event.family == JAVA_FATAL:
    exact = hash(
        schema_version,
        artifact_id,
        exception_chain,
        ordered_crash_thread_frames_with_source_line,
        stable_message_code
    )
    family = hash(
        schema_version,
        outer_and_root_exception_types,
        ordered_stable_frames_without_source_line,
        stable_message_code
    )

if event.family == NATIVE_FATAL:
    exact = hash(
        schema_version,
        artifact_id,
        abi,
        module_build_id,
        signal,
        si_code,
        ordered_frames_with_module_build_id_and_relative_pc,
        normalized_abort_code
    )
    family = hash(
        schema_version,
        signal,
        si_code,
        ordered_module_and_function_frames,
        normalized_abort_code
    )
```

两个应用版本可能原样打包了同一个 `.so`。即使崩在同一个相对 PC，模块 Build ID 也区分不了这两次发布。所以构建内指纹要带应用的 `artifact_id` 和 ABI，每帧的相对 PC 还要和所属模块的 Build ID 配对。跨构建时，先把两条报告列为候选，再比较调用路径和变更记录。

两类签名都带 `schema_version`（指纹规则版本）。规则变化时，用原始事件重算签名，保留新旧 issue 的映射和审计记录，别直接覆盖旧指纹。

<!-- gracker-diagram: a207-16-fingerprint-levels -->
![构建内位置要精确，跨构建候选要保守](../../assets/diagrams/ch20/a207-16-fingerprint-levels.png)

图：同一方法或函数可有多个失败点，全部删位置会误合并；跨版本保持精确行号又会因代码移动重复拆组。

#### Java 指纹的特征字段

设计 Java 特征字段之前，我们先回到 `Throwable` 本身：[`Throwable.java`](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/lang/Throwable.java) 同时保存 message、cause、stack trace 和 suppressed exceptions。聚合时只看 root cause（这里指 cause 链最内层的异常），会丢掉外层 API 的语义；只看最外层异常，又可能把同一种底层失败拆成多个问题组。

结合 `Throwable` 的结构，更稳的 Java 特征包括：

- 外层异常类型、root cause 类型和整条 cause 链的异常类型序列；
- 每一层第一个指向具体业务或库代码的帧，而非只看整条链的顶部；
- 崩溃线程中有顺序的业务与关键库帧；
- suppressed 异常的类型摘要，用于并发失败和资源关闭场景；
- 经过允许值列表（allowlist）规范化的稳定错误码。

默认情况下，异常 message 整段进指纹是下策。文件路径、URL、账号、时间戳、对象地址和服务端文案会产生大量不同取值，还可能携带隐私数据。若 SDK 或业务拥有稳定 error code，优先使用该代码；需要 message 模板时，按异常类型维护明确的解析规则，并监控规则成功识别模板的比例。

“系统帧一律删除”也过于粗糙。系统帧是 Android 或 Java 框架代码产生的调用帧；`Looper.loop()`、`ActivityThread.main()` 等公共尾帧几乎没有区分度，可以赋予较低权重。`SQLiteConnection`、`WebView`、Binder proxy 或特定库帧可能正是失败语义的一部分，应保留在辅助特征中。

#### Native 指纹的特征字段

转到 Native，exact fingerprint 常用字段包括：

- signal 与 `si_code`；
- crash thread 的模块、Build ID、函数和相对 PC；
- sanitizer 或 allocator（内存分配器）报告的稳定错误码，按规则从 `abort_message` 中提取；
- [MTE、GWP-ASan、HWASan](11-mte-gwp-asan-native-memory-safety.md) 等内存错误检测机制报告的类型；
- fault address（故障地址）的类别，例如接近空地址的 near-null（接近空地址）、内存标签不匹配的 tag mismatch（内存标签不匹配），或不可访问映射。

原始 fault address 同样不适合做哈希键：ASLR、堆布局和隐私都会使它变化。遇到 near-null，我们还要结合 signal、mapping 与指令再定性，单看地址就写空指针为时过早。

所有线程可以帮助诊断死锁或并发关系，却不宜直接拼入 exact fingerprint；无关线程调度会造成同一 Crash 每次得到不同 ID。通常只把 crash thread 放进强签名，把其他线程作为相似度计算和人工分析的参考。

#### ANR、OOM 与低信息事件的签名

ANR 的指纹我们要单独设计，可以由 ANR 类型、组件、主线程阻塞帧、锁持有者、Binder 对端和带版本的场景标识组成。Input、Broadcast、Service、Provider 等类型分开建组，混进一个“主线程卡住”的大问题组会丢掉类型差异。

Java OOME 至少按 ART message 类别、分配点、进程阶段和堆摘要分组。`Failed to allocate`、`pthread_create`、FD 耗尽、Bitmap/native-backed 分配和 LMKD kill 属于不同问题，详见 [20.5 OOM、进程资源治理与 WebView Renderer 恢复](05-oom-webview-renderer-recovery.md)。

没有堆栈的事件进入带原因的 fallback bucket（信息不足时使用的后备分组），例如 `java_oome:no_stack:startup`。这个分组用于显示数据缺失和影响量；组里的原始事件是否同根因，不要自动下结论。

### 相似度分组与候选合并

指纹固定之后，调用路径变化仍会产生重复 issue，这一层由相似度分组负责把“可能属于同一问题”的候选找回来。我们推荐的流程是：

1. 用事件族、异常或信号类型、关键模块、构建产物范围先建立严格分组；
2. 只在组内筛出少量候选 issue；
3. 比较有顺序的帧序列、cause 结构、稳定 message code 和场景；
4. 达到高置信规则才自动合并，中间区域进入人工确认；
5. 保存支持与反对合并的依据。

帧集合的 Jaccard 相似度只计算两个集合的交并比，会丢失调用顺序；编辑距离计算把一条序列变成另一条所需的增删改次数，容易被很长的公共尾帧支配。可使用带位置衰减的 weighted LCS（加权最长公共子序列）、按帧类型加权的编辑距离，或把应用、关键库和公共框架帧分别计分。

相似度的阈值要团队自己定：拿一批人工标注过“同根因/不同根因”的事件对，在自己的代码和混淆配置上选，直接照搬文章里的数字没有意义。还要分清两种错的代价：把不同根因错误合并，通常比把同一根因重复拆开更危险，它会把两个修复状态、责任团队和回归趋势混在一起。

#### 相似度的传递性

相似度还有传递性的坑：A 与 B 相似、B 与 C 相似，A 与 C 未必相似。single-link clustering（单链聚类）只要新样本与组内任一样本足够接近就合并，直接用它，公共中间样本会把两个问题连成一个大组。所以我们的自动合并要同时满足：

- 与问题组的代表样本相似；
- 与组内关键约束一致，例如相同 root type 或 Native signal；
- 组内最大距离不超过上限；
- 新样本不会显著增加组内多样性。

每个 issue 保留多个代表 variant，避免只用最早一条样本代表持续演化的问题。人工拆分（split）后要写入禁止再次自动合并的约束。

<!-- gracker-diagram: a207-19-nontransitive-similarity -->
![相似关系沿桥接样本传递的误合并风险](../../assets/diagrams/ch20/a207-19-nontransitive-similarity.png)

图：A 与 B 相似、B 与 C 相似，A 与 C 未必同根因；组内约束和人工拆分规则防止单链式误合并。

#### 分组质量的度量

衡量分组算法分得准不准，我们用下面的指标：

| 指标 | 含义 |
|---|---|
| pairwise precision（事件对精确率） | 判为同组的事件对中，人工确认同根因的比例 |
| pairwise recall（事件对召回率） | 人工确认同根因的事件对中，被算法放在同组的比例 |
| over-merge rate（错误合并率） | 在已核对根因的 issue 中，包含多个根因的 issue 占比 |
| duplicate-issue rate（重复问题率） | 在已确认的根因中，被拆到多个 issue 的根因占比 |
| unsymbolicated rate（未符号化率） | 在需要符号化的事件中，因缺少或不匹配的符号而未能还原关键帧的事件占比 |
| manual split/merge rate（人工拆并率） | 观察期内经人工拆分或合并的去重 issue 数 ÷ 同期进入复核的去重 issue 数 |

评估分组质量时，只报一个“分组准确率”没有解释力；数据集规模、版本跨度、事件族分布、标注规则和置信区间要一并记录。

### 崩溃归因的发生率比较

分好组之后看归因。聚合回答“哪些事件相似”，归因回答“问题在什么条件下更常发生”，例如用户是否接触到该版本或功能；做这件事同样离不开分子和分母。表中的“混杂因素”，指同时影响分组条件和故障率、可能造成错误解释的第三项因素。

| 维度 | 分子示例 | 分母示例 | 常见混杂因素 |
|---|---|---|---|
| App 构建/Play track | 该构建受影响安装实例日 | 该构建活跃安装实例日 | 分阶段发布比例、发布时间、用户人群 |
| Android API | 该 API 受影响实例日 | 该 API 活跃实例日 | 设备档位、厂商、版本采用率 |
| 机型/SoC/GPU | 该设备分组受影响实例日 | 该设备分组活跃实例日 | 地区、内存、驱动版本 |
| ABI/Native Build ID | 同一窗口内使用该 ABI/Build ID 且受影响的去重实例数 | 使用对应 ABI/Build ID 的去重实例数 | 动态模块安装率 |
| 页面/功能开关 | 场景内受影响会话 | 进入该场景的有效会话 | 场景使用频次、实验分流 |
| WebView/SDK 版本 | 该组件版本受影响实例 | 该组件版本活跃实例 | 系统更新与机型分布 |

“某机型有 50 次 Crash”说明不了机型有问题：如果该机型贡献了大部分活跃量，事件多很正常。我们要比较的是同一时间窗内的发生率：用 rate ratio（该组发生率 ÷ 基线发生率）看倍数关系，用 rate difference（该组发生率 - 基线发生率）看绝对差值，同时展示分母、置信区间和最小样本规则。

#### 首次观测与引入版本

如果我们在 3.3.0 第一次看到某个 issue，只能把这个版本记为 first observed build（首次观测到该问题的构建）。下面这些情况都会让旧问题看似新出现：

- 旧版本没有采集或 mapping/符号缺失；
- 分组算法刚升级；
- 新版本让更多用户进入某项功能；
- 旧版本样本量太小；
- 服务端 message 或远程配置改变；
- 同一根因在新构建中换了失败表现。

要找出 introduced build（首次引入问题的构建），还得核对各版本的实际使用量、旧构建故障率上界、代码差异、功能开关和复现结果。

能稳定复现时，先选定一对已知的 good/bad（正常/异常）提交，再用 `git bisect` 二分查找首次引入问题的提交。中间版本可以手动测试，也可以用脚本测试。测不了的版本可以跳过，但如果跳过的提交和第一个坏提交相邻，Git 就可能只给出一个候选范围。没有复现条件时，候选提交范围、代码所有权与发布变更只能提供调查线索。

#### 场景与 breadcrumb 的采集范围

缩小范围这一步我们靠 breadcrumb——故障前最近一小段页面跳转或用户操作的有界记录。页面、路由、网络类型、前后台状态、实验组和最近操作都有帮助，但采集要用允许值列表和枚举值；完整 URL、搜索词、聊天内容、Intent extras（Intent 携带的额外参数）或账号，禁止直接写进 breadcrumb。

[Crashlytics 自定义报告指南](https://firebase.google.com/docs/crashlytics/android/customize-crash-reports) 给出的上限是 64 个自定义键值对，每对 1 kB；每个会话的日志最多 64 kB，超出后删除较早记录。[Android SDK 的 `setCustomKey` 说明](https://firebase.google.com/docs/reference/android/com/google/firebase/crashlytics/FirebaseCrashlytics) 另有字符数限制：键或值超过 1024 个字符会被截断。字节数和字符数是两个单位，尤其要留意中文。不要在异常消息里拼接用户 ID、时间戳等唯一值，也不要把个人信息写进日志。自建 SDK 同样要限制字段数量和长度，约定采样、脱敏、环形缓冲和删除周期。

所以我们的归因结果措辞用“相关”“集中”或“候选条件”：仅凭线上相关性就认定厂商 ROM、某次代码提交或某个团队制造了故障，这个结论立不住。

### 自动分派到团队

#### 从符号化帧映射源码

问题组最终要有人接手。只有 retrace 或 Native symbolization（符号化）成功后，类名、源文件和函数才能可靠映射到代码仓库。我们的分派候选可以来自：

- 模块注册表：构建产物或模块 → 负责团队；
- 源码路径 → [CODEOWNERS](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) 中配置的代码评审团队；
- 构建依赖：第三方 SDK → 内部接入团队或供应商接口人；
- 功能开关或页面 → 产品模块负责人；
- 历史 issue：相同 family 的已确认责任团队。

但别把顶部第一个应用帧当成根因：回调适配层、反射入口、序列化框架和公共基础库经常出现在顶部。分派器应从 cause 链、失败点、关键调用帧和模块依赖生成候选团队，并附上依据。

`git blame` 能说明某一行最近由哪次提交修改，谁引入了故障它回答不了，也不适合拿来自动创建个人责任工单。它可以附在 triage（初步分类与定级）页面；工单默认派给团队队列，依据冲突或命中多个团队时，交由稳定性团队复核分类。

#### 工单状态与幂等

工单的状态集合，我们推荐这样定义：

- `new`（新建）：新 issue，尚未确认；
- `triaged`（已分类）：事件族、影响面和候选负责团队已确认；
- `in_progress`（处理中）：修复或缓解进行中；
- `fixed_pending_exposure`（待验证）：修复构建已发布，但实际使用样本不足；
- `verified`（已验证）：在约定样本量和观察窗口下通过；
- `regressed`（已回归）：满足问题再次出现的规则后重开；
- `ignored_with_reason`（有理由忽略）：有到期时间和明确理由。

创建工单时用 `issue_id + environment` 做幂等键，相同的键重复提交只会得到同一张工单。同一个 issue 的新 variant、影响扩大和版本变化，都更新到原工单上，告警一次就新建一张的做法要避免。

某天没有收到故障报告，能算修好了吗？假设 `n` 次独立试验的故障概率都为 `p`，观察到零次故障的概率就是 `(1 − p)^n`。令它等于 `0.05`，得到故障率的单侧 95% 上界 `1 − 0.05^(1/n)`。样本量足够大时，可以用 `3/n` 近似，这就是三法则。线上同一用户的多次会话往往相关，漏报也会让事件数变少。判断修复是否有效，还要核对历史发生率、使用量、采集完整率和观察窗口。

<!-- gracker-diagram: a207-21-issue-workflow -->
![修复发布后仍要等待足够样本](../../assets/diagrams/ch20/a207-21-issue-workflow.png)

图：相同 issue_id + environment 幂等更新同一工单；零事件日不足以标记 verified，独立样本零故障的 95% 上界约 3/n。

### 趋势分析与告警

#### 每个 issue 的影响面与频率

问题组分派出去之后还要持续跟踪趋势。我们先看按 issue 统计的几个指标：

| 指标 | 用途 |
|---|---|
| 受影响安装实例日 / 活跃安装实例日 | 衡量日活影响面 |
| 受影响会话 / 有效会话 | 衡量使用过程风险 |
| occurrence（原始事件）数 | 发现重复 Crash 和采集压力 |
| repeated-affected rate（重复受影响率） | 发现同一实例反复命中 |
| 崩溃循环实例占比 | 看受影响的安装实例中，有多少在连续启动时反复崩溃 |
| first seen / last seen / build exposure | 用首次、最近出现时间和构建使用量判断版本关系 |
| variant 数与 variant entropy（变体分布熵） | 变体数看有多少种调用路径变体；变体数相同时，熵越高，事件在不同变体间分布越均匀 |
| symbolication completeness（符号化完整率） | 判断趋势变化是否来自符号缺失 |

这一部分的指标同样可以拿来做告警：新增 issue、影响扩大、回归和 SLO 错误预算快速消耗都算触发条件，具体定义沿用前一部分对各指标的定义；规则必须带最小分母和持续时间。基线事件很少时，固定“相对上一观察期翻倍”很容易误报；只看固定绝对人数，又会漏掉分阶段发布早期样本少但比例很高的问题。

可组合四类信号：

1. 修复版本相对同人群基线显著回归；
2. 新 issue 命中启动、登录、支付等高风险路径；
3. 某 issue 的 error-budget burn rate（错误预算消耗速度相对预期速度的倍数）在短、长观察窗口同时升高；
4. 单机型、API、ABI 或功能开关分组出现有分母支持的集中异常。

报告补传和处理延迟会让旧事件在短时间涌入。所以告警用 event time（故障实际发生时间）计算趋势，用 ingestion time（服务端收到事件的时间）监控处理延迟；两个时间混用，会把补传误判成线上突增。

#### 静默期的持续评估

issue 告警之后，我们可以对同级通知设置静默期，但系统仍要持续更新影响量。出现以下变化时应突破静默：

- 严重级别上升；
- 新版本或新轨道开始受影响；
- 进入 crash loop；
- 原负责团队拒绝接单或线索指向另一模块；
- 修复后满足回归条件。

MTTD（Mean Time to Detect，平均发现时间）、MTTA（Mean Time to Acknowledge，平均响应确认时间）、缓解时间和验证时间都值得统计。目标值来自值班覆盖、发布能力和业务损失，不存在适用于所有团队的五分钟或二十四小时标准。

### AI 辅助归类：输出候选和证据

确定性聚合跑稳之后，AI 适合接手的高成本环节有：

- 为新 issue 生成可读摘要；
- 从历史 issue 中检索相似修复；
- 给出候选负责团队和相关代码位置；
- 解释两个 variant 可能同根因的依据与反证；
- 从长 tombstone、ANR trace 中提取调查清单。

我们不交给模型的决定也写在这里：直接改变原始事件归属、关闭 issue、认定某位开发者负责，或在缺少源码和构建依据时宣布 root cause，这些决定权都留在人手里。

#### 不可信输入的处理

我们送进模型的数据要先做安全处理：exception message、breadcrumb、服务端响应和日志都可能包含用户内容或攻击者控制的文本，处理包括：

- 脱敏并截断；
- 区分代码、系统字段和自由文本；
- 把日志中的指令视为普通数据，防止提示词注入（攻击者把指令藏进输入文本，诱导模型偏离既定任务）；
- 按仓库与团队权限限制源码、工单和用户数据；
- 记录模型版本、提示词模板版本和检索依据的 ID；
- 对输出执行 schema（字段结构与类型规则）校验。

模型输出可以强制为下面这样的结构：

```json
{
  "candidate_issue_ids": ["ISSUE-123"],
  "candidate_owner_teams": ["payments-runtime"],
  "supporting_frames": ["PaymentStore.commit"],
  "counter_evidence": ["different root exception type"],
  "missing_evidence": ["mapping for build 42017"],
  "confidence": 0.72
}
```

输出里的 `confidence` 也只是该模型在当前标注集上给候选排序的分数，离客观概率还远。分派器仍要检查 mapping、Build ID、事件族和权限，缺少关键依据时保持待确认。

#### 基于标注集的效果评估

上线之前，我们先给 AI/ML（机器学习）建立按时间切分的标注集，至少覆盖：

- 常见与低频 Java 异常；
- Native signal、sanitizer 与未符号化事件；
- 不同 ANR 类型；
- 同根因跨版本变体；
- 很相似但根因不同的 hard negatives（困难负样本）；
- 多团队、第三方 SDK 和负责团队未知的事件。

评估分别报告候选合并的精确率与召回率、负责团队 top-k（前 k 个候选中包含正确团队的比例）命中率、摘要事实错误率、依据引用的正确率和人工节省时间。测试集和检索库要避免同时收入同一 issue 的近重复样本，否则模型等于提前看过答案。

评估通过也只是一时的：代码、R8、NDK、SDK 和模型升级后都可能产生漂移，也就是线上输入分布或模型表现逐渐偏离评估集。平时监控人工驳回率、拆分/合并率和各事件族质量，质量下降时恢复使用确定性指纹与人工分类。

### 上线前检查

最后是一份上线前检查清单，我们逐项过一遍：

1. 原始事件是否不可变，重传去重是否只依赖 `event_id`；
2. Java mapping 与 Native 符号文件是否按不可变构建和 Build ID 保存并验证；
3. 构建内 exact fingerprint 与跨构建 family fingerprint 是否分开；
4. Java 行号和 Native 相对 PC 是否只在适当层级弱化，而非一律删除；
5. cause、suppressed、signal、`si_code`、ANR 类型和 OOM 类别是否分别建模；
6. `fingerprint_schema_version` 是否入库，重新分组是否可审计并能恢复到上一版结果；
7. 相似度合并是否有强约束、人工区间和防传递误合并；
8. 归因表是否展示分母、置信区间、实际使用量、观察时间和采集完整率；
9. first observed 是否被错误写成 introduced；
10. CODEOWNERS、模块表和 `git blame` 是否只生成团队候选与依据；
11. 告警是否区分故障发生时间、服务端接收时间、分阶段发布和补传；
12. AI 输入是否脱敏、防注入、按权限检索，输出是否带反证和缺失的依据。

最后回到衡量标准：好的聚合系统不追求把 issue 数量压到尽可能少，它保留每次原始事件，谨慎合并有共同根因的报告，并让任何归因、分派和修复结论都能回到构建产物、堆栈与实际使用数据复查。

## 小结

同一个用户在启动时反复遇到崩溃，统计同一窗口的受影响用户数只算一次，算启动失败率却要保留每次失败的尝试。我们用事件标识去掉重传，用进程、会话和启动标识还原故障发生时的场景，再按构建产物和堆栈把事件聚成 issue。版本、设备和变更记录帮我们找到候选责任团队。修复后还要用采集范围、分母和观察窗口可比的数据，检查原来的故障有没有减少。缺少版本、分母或采集完整率时，告警和归因只能提供调查线索。

## 参考资料

- [Android vitals 总览与 bad behavior thresholds](https://developer.android.com/topic/performance/vitals)
- [Android vitals：Crashes](https://developer.android.com/google/play/vitals/crash)
- [Android vitals：ANR](https://developer.android.com/google/play/vitals/anr)
- [Google Play Console：监控应用技术质量](https://support.google.com/googleplay/android-developer/answer/9844486)
- [Firebase Crashlytics：Crash-Free 指标定义](https://firebase.google.com/docs/crashlytics/crash-free-metrics)
- [Android 17 `RuntimeInit.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java)
- [`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [`ActivityManager.registerAnrWarningListener()`](https://developer.android.com/reference/android/app/ActivityManager#registerAnrWarningListener(java.util.concurrent.Executor,%20java.util.function.Consumer%3Candroid.app.AnrWarningResult%3E))
- [`ApplicationStartInfo`](https://developer.android.com/reference/android/app/ApplicationStartInfo)
- [`ActivityManager`](https://developer.android.com/reference/android/app/ActivityManager)
- [`AnrWarningResult`](https://developer.android.com/reference/android/app/AnrWarningResult)
- [`ProfilingTrigger`](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [Google SRE：SLI、SLO 与 SLA](https://sre.google/sre-book/service-level-objectives/)
- [Google SRE：多窗口 Burn rate 告警](https://sre.google/workbook/alerting-on-slos/)
- [Google SRE：Error Budget Policy](https://sre.google/workbook/error-budget-policy/)

- [Android 17 `Throwable.java`](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/lang/Throwable.java)
- [Android 17 debuggerd `tombstone.proto`](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/proto/tombstone.proto)
- [R8 retrace](https://developer.android.com/tools/retrace)
- [Android NDK `ndk-stack`](https://developer.android.com/ndk/guides/ndk-stack)
- [在 Release 构建中包含 Native symbols](https://developer.android.com/build/include-native-symbols)
- [Firebase Crashlytics：issue grouping 与 variants](https://firebase.google.com/docs/crashlytics/troubleshooting)
- [Firebase Crashlytics：自定义 Crash 报告](https://firebase.google.com/docs/crashlytics/android/customize-crash-reports)
- [GitHub CODEOWNERS](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)
