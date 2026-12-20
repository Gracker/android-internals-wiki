---
title: Java Crash、异常架构与线程堆栈分析
chapter: '20.2'
section: '20.2'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-18'
last_verified_against: Android 17 (API 37), AOSP android-17.0.0_r1, android17-6.18-2026-06_r6, Android SDK and AndroidX references, kotlinx.coroutines 1.11.0, Google Play staged rollout and Device and Network Abuse policies (2026-12-18)
last_source_verified_at: '2026-12-18'
last_idle_audit_at: '2026-11-20T22:39:40+08:00'
last_rework_at: '2026-12-18T17:43:09+08:00'
confidence: medium-high
sources:
- type: official
  path: https://developer.android.com/reference/java/util/concurrent/locks/LockSupport#park()
- type: official
  path: https://source.android.com/docs/core/tests/debug#debuggerd
- type: clippings-structure-ref
  path: Clippings/Android 应用稳定性剖析与优化 - Java Crash 监控：实现自定义 Crash 处理器.md
- type: clippings-structure-ref
  path: Clippings/Android 应用稳定性剖析与优化 - Java 堆栈：深入了解 Throwable.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/util/Log.java
- type: official
  path: developer.android.com/reference/java/lang/Thread.UncaughtExceptionHandler
  url: https://developer.android.com/reference/java/lang/Thread.UncaughtExceptionHandler
- type: official
  path: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/res/values/config.xml
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail)
- type: official
  path: https://developer.android.com/reference/android/webkit/RenderProcessGoneDetail
- type: reference
  path: https://support.google.com/googleplay/android-developer/answer/16559646
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/util/AtomicFile.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/DropBoxManagerService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java
- type: reference
  path: https://kotlinlang.org/docs/exception-handling.html
- type: reference
  path: https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/jvm/src/internal/CoroutineExceptionHandlerImpl.kt
- type: reference
  path: https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/ui/kotlinx-coroutines-android/src/AndroidExceptionPreHandler.kt
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager#setProcessStateSummary(byte%5B%5D)
- type: reference
  path: https://github.com/Kotlin/kotlinx.coroutines/tree/1.11.0/ui/kotlinx-coroutines-android
- type: reference
  path: https://man7.org/linux/man-pages/man7/signal-safety.7.html
- type: aosp
  path: art/runtime/thread_list.cc (android-17.0.0_r1)
- type: aosp
  path: art/runtime/stack.cc (android-17.0.0_r1)
- type: aosp
  path: art/runtime/monitor.cc (android-17.0.0_r1)
- type: aosp
  path: libcore/ojluni/src/main/java/java/lang/Thread.java (android-17.0.0_r1)
- type: aosp
  path: art/runtime/native/dalvik_system_VMStack.cc (android-17.0.0_r1)
- type: aosp
  path: art/runtime/signal_catcher.cc (android-17.0.0_r1)
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_set.h
- type: aosp
  path: art/runtime/thread.cc (android-17.0.0_r1)
- type: aosp
  path: art/runtime/thread.h (android-17.0.0_r1)
- type: aosp
  path: libcore/ojluni/src/main/java/java/lang/Throwable.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java (android-17.0.0_r1)
- type: official
  path: https://developer.android.com/reference/java/lang/Thread
- type: official
  path: https://developer.android.com/reference/android/util/AtomicFile
- type: official
  path: https://developer.android.com/reference/android/os/DropBoxManager
- type: official
  path: https://developer.android.com/reference/android/webkit/WebView#destroy()
- type: reference
  path: https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/Builders.common.kt
- type: reference
  path: https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/CoroutineExceptionHandler.kt
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/6346149?hl=en
- type: aosp
  path: system/core/debuggerd (android-8.0.0_r1)
- type: aosp
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/monitor_contention.sql (android-17.0.0_r1)
- type: blog
  path: Clippings/Android 应用稳定性剖析与优化 - Java 堆栈：深入了解 Throwable.md
- type: blog
  path: Clippings/Android 应用稳定性剖析与优化 - Native Backtrace：Native 堆栈信息获取.md
- type: blog
  path: Clippings/Android 应用稳定性剖析与优化 - pthread_create 回溯：原来 Native 也有 try catch！.md
- type: blog
  path: Clippings/Android 应用稳定性剖析与优化 - Java Crash 分析与监控原理.md
tags:
  - java-crash
  - exception-handling
  - uncaughtexceptionhandler
  - stability
  - safemode
  - hotfix
  - graceful-degradation
  - crash
related_chapters:
- '20.1'
- '1.5'
- '20.3'
- '26.2'
- '20.9'
- '26.14'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch20-stability/12-safemode-crash-loop-recovery.md
- src/part5-app/ch20-stability/02-java-crash-governance.md
- src/part5-app/ch20-stability/07-exception-architecture.md
- src/part5-app/ch20-stability/18-crash-java-stack-lock-wait-analysis.md
---

# Java Crash、异常架构与线程堆栈分析

异常处理架构注定要在最差的时机工作：线程可能持有锁，堆可能已经耗尽，文件系统可能正在写入，系统也可能马上结束进程。我们能为这种时刻做的准备有三件事：在当前进程保留最小记录，在下次启动限制重复失败，再通过分阶段发布、暂停发布和修复版本控制影响范围。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

本章讨论 Java Crash 的异常处理、现场记录和下次启动恢复。Native（原生/C++）Crash、ANR 和 OOM 的系统机制分别见 [20.3 Native Crash、堆栈回溯与符号化](03-native-crash-unwinding-symbolication.md)、[20.4 ANR 治理策略](04-anr-governance.md) 和 [20.5 OOM、进程资源治理与 WebView Renderer 恢复](05-oom-webview-renderer-recovery.md)。

本文把一次应用启动尝试简称为 launch；SafeMode 指应用在下次启动时主动跳过高风险模块的安全模式。

排查 Java Crash 时看到 `FATAL EXCEPTION`，进程是不是已经退出了？单凭这行日志还定不下来。Android 把写日志和终止进程交给了两个处理器。我们先看异常在哪一层还能处理，再看它有没有走到平台的退出逻辑。

## 未捕获异常、现场记录与退出

本文说的 Java Crash，指未处理的 Java 或 Kotlin 异常导致应用进程意外退出。常见路径是 `Throwable` 一直传播到线程入口之外，最终由 Android 的 `KillApplicationHandler` 终止进程。协程库也可能直接调用线程的未捕获异常处理器。两条路径的日志顺序有区别。这一节我们先沿着异常走到进程退出，再看现场要留哪些记录、常见 Crash 模式从哪里追起。

异常类型只帮我们选排查方向。能否恢复，还要看失败发生在哪一层、数据与状态是否一致，以及调用方能否返回明确的失败或降级结果。

### Java 异常分类与恢复策略

所有 Java 异常都继承自 `Throwable`，向下主要分为 `Exception` 与 `Error`。语言规则只规定编译器怎么对待它们，工程上还要同时看故障语义，两条线索合在下表里。

| 类别 | 编译器约束 | 常见例子 | 治理重点 |
|---|---|---|---|
| Checked Exception（受检异常） | Java 调用方必须捕获或声明抛出 | `IOException`、`GeneralSecurityException` | 在 I/O、加密、进程间调用等边界定义重试、降级或向上返回 |
| `RuntimeException` | 编译器不强制处理 | `NullPointerException`、`IndexOutOfBoundsException`、`IllegalStateException` | 修正契约、状态机、生命周期或并发错误 |
| `Error` | 编译器不强制处理 | `OutOfMemoryError`、`StackOverflowError`、`NoSuchMethodError` | 判断运行时资源、递归、依赖或二进制兼容问题，避免宽泛恢复 |

这张表只提供线索：Checked Exception 也可能由程序错误引起，例如关闭顺序错误导致读写失败；`RuntimeException` 也可能来自系统或第三方 API 的版本差异。

`Error` 和其他 `Throwable` 一样可以被捕获。抛出 `Error` 本身不会让虚拟机自动终止进程，但许多 `Error` 表示进程资源或链接状态已经异常：

- `OutOfMemoryError` 发生后，再分配日志对象或创建上传线程都可能失败。ART（Android 运行时）会限制应用的 Java 堆大小。清单里的 [`android:largeHeap`](https://developer.android.com/guide/topics/manifest/application-element#largeHeap) 会影响进程启动时的堆配置，具体多出多少容量并不固定。多数应用应优先减少内存占用。
- `StackOverflowError` 常见于无界递归，也可能来自过深的合法递归或较小线程栈。
- `NoSuchMethodError`、`NoClassDefFoundError` 属于链接错误（linkage error），应检查依赖解析、R8、动态特性模块、插件化、设备厂商差异和 API 兼容；额外包一层异常捕获通常只会隐藏错误。

判断是否捕获时，我们可以依次问三个问题：

1. 当前层是否拥有足够信息给出业务可解释的结果？
2. 捕获后，数据与状态机是否仍保持一致？
3. 调用方能否明确收到成功、失败或取消结果，避免在没有结果的情况下继续？

三个问题里只要有一个答不清楚，就应让异常沿调用链传播到拥有决策权的那一层。


### 默认致命异常处理链

#### 从 ART 到 `Thread.dispatchUncaughtException()`

我们先看异常在 ART 里如何被保存和分发：ART 把当前未处理异常保存在每个线程的 pending exception（待处理异常）状态中，解释器或已编译代码按照异常处理器表查找处理位置并展开栈帧。异常逃出线程入口后，线程销毁路径中的 [`Thread::HandleUncaughtExceptions()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc) 负责取出并清除该状态，再调用 Java 层 [`Thread.dispatchUncaughtException(Throwable)`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java)。

Java 层的顺序是：

1. 调用 Android 私有的 uncaught exception pre-handler（前置未捕获异常处理器）；
2. 调用该线程显式安装的处理器。如果没有，则交给它的 `ThreadGroup`；
3. 根 `ThreadGroup` 再委托给 `Thread.getDefaultUncaughtExceptionHandler()` 返回的默认处理器。

[`RuntimeInit.commonInit()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java) 在应用代码运行前安装平台处理器：

| 处理器 | 安装位置 | Android 17 行为 |
|---|---|---|
| `LoggingHandler` | 前置处理器（pre-handler） | 普通应用首次分发时，写入 `FATAL EXCEPTION`、线程名、可用的进程名和 PID（进程编号），并尝试输出异常栈。应用不能通过公开 `Thread` API 替换它。 |
| `KillApplicationHandler` | 默认处理器（default handler） | 必要时补写日志，调用 ActivityManager 上报 Crash，并在 `finally` 中执行 `Process.killProcess()` 与 `System.exit(10)`。 |

应用调用 `Thread.setDefaultUncaughtExceptionHandler()` 只替换默认处理器。异常从线程入口逃出时，前置处理器仍会先执行。要让平台继续上报并终止进程，自定义处理器必须把异常交回安装前保存的处理器，后续每一层也都要继续委托。

因此，看到 `FATAL EXCEPTION` 只能确认执行过日志路径。反过来，有这行日志却没有完整栈，也不一定是采集器截断了输出。[`Log.printlns()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/util/Log.java) 遍历原因链时，遇到 `UnknownHostException` 会跳过栈输出，遇到 `DeadSystemException` 则只写一条简短说明。

线程级处理器的优先级更高，排在 `ThreadGroup` 和默认处理器之前。某个线程通过 `setUncaughtExceptionHandler()` 装了自己的处理器之后若不再委托，进程级采集链就在这里断掉。所以排查 SDK（Software Development Kit，软件开发工具包）冲突时，线程级和默认这两种注册方式都要检查。

<!-- gracker-diagram: a208-02-handler-dispatch -->
![线程处理器与默认处理器是两层入口](../../assets/diagrams/ch20/a208-02-handler-dispatch.png)

图：pre-handler 先写致命日志；线程显式 handler 可以截断 ThreadGroup/default 链，自定义默认 handler 也必须委托旧处理器。

#### 自定义处理器的最小正确结构

下面是应用侧 Kotlin 片段，省略了导入和存储实现。`CrashSpool.tryAppendMinimal()` 代表正常运行时已经初始化好的有界暂存区。spool 是等待下次启动校验并上传的追加式临时存储。致命异常路径里不要临时创建复杂对象。

```kotlin
class DelegatingFatalHandler(
    private val previous: Thread.UncaughtExceptionHandler?,
    private val crashSpool: CrashSpool,
) : Thread.UncaughtExceptionHandler {
    private val entered = AtomicBoolean(false)

    override fun uncaughtException(thread: Thread, error: Throwable) {
        try {
            if (entered.compareAndSet(false, true)) {
                crashSpool.tryAppendMinimal(thread, error)
            }
        } catch (_: Throwable) {
            // Fatal 路径只能尽力保存，采集失败不能截断平台退出链。
        } finally {
            if (previous != null) {
                previous.uncaughtException(thread, error)
            } else {
                Process.killProcess(Process.myPid())
                exitProcess(10)
            }
        }
    }
}

fun installFatalHandler(crashSpool: CrashSpool) {
    val previous = Thread.getDefaultUncaughtExceptionHandler()
    Thread.setDefaultUncaughtExceptionHandler(
        DelegatingFatalHandler(previous, crashSpool)
    )
}
```

`AtomicBoolean` 让同一处理器实例最多尝试一次写入。采集返回或抛异常后，`finally` 仍会委托旧处理器。它拦不住另一个崩溃线程先走到平台退出逻辑，也救不了卡在写入中的线程。`previous` 通常是平台或先注册的 SDK 处理器。空值分支只负责结束进程，补不了平台的 Crash 上报。

这个示例给出的只是一条尽力而为的保存路径。致命路径可能同时面临 OOM、磁盘满、文件锁被占用、栈溢出或进程被外部终止，记录与上报都可能在半途失败。

#### 致命路径的最少工作

我们建议把采集拆成两段：正常运行期先把数据准备好，致命异常发生时只做最少工作。

正常运行期持续维护：

- 固定容量的 breadcrumb（近期用户操作和状态变化线索）环形缓冲区；
- 版本、进程、会话、页面和关键状态的紧凑快照；
- 构建标识、动态模块与配置版本。构建时另行归档 R8 混淆映射文件与 Native 符号文件，符号化时用构建 ID 核对二进制与符号文件；
- 已打开并可独占写入的应用私有暂存区，或不需要复杂初始化的追加写入策略。

致命异常处理器内只尝试写入：

- 墙上时钟时间（可对应日志中的日期）与单调时间（只向前递增，适合计算耗时）；
- 进程名、线程名和线程 ID，便于区分同一进程内的线程；
- 异常类型、脱敏并限长的消息、原因链（cause）与被抑制异常（suppressed）的摘要；
- 已准备好的 breadcrumb；
- 完整性字段，如长度、版本和校验值。

不要在这里发送同步网络请求、生成完整堆转储、等待其他线程释放普通业务锁，或初始化数据库与大型序列化框架。即使把记录传给独立进程，IPC（Inter-Process Communication，进程间通信）也只能尽力而为：对端可能尚未启动，同一 UID（应用身份）下的进程可能同时被系统处理，Binder 调用也可能阻塞。

普通第三方应用应把崩溃记录写入应用私有存储，下次启动再校验、去重、脱敏和上传。系统 `DropBoxManager` 可能因标签被禁用或空间不足而丢弃条目，写进去之后应用也未必有权限读回。


#### 安装时机与多 SDK 链

`Application.attachBaseContext()` 是应用侧常用的早期安装点。[`ActivityThread.handleBindApplication()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java) 先创建 `Application` 并在此过程中调用 `attachBaseContext()`，再安装常规 ContentProvider，随后调用 `Application.onCreate()`。

这个安装点也有够不到的范围：自定义 `Application` 构造、类加载或处理器安装前发生的故障，只能靠平台日志、Android vitals 这类进程外来源。

多个 SDK 都修改默认处理器时，后注册者只能看到注册当时的前一个处理器。所以每个处理器都应在 `finally` 中继续委托，并限制自己的执行时间与写入量。我们建议在测试构建中记录处理器类名和安装顺序，主动注入以下故障条件：

- 主线程与后台线程分别抛出未捕获异常；
- 自有持久化抛异常；
- OOM 或磁盘满时进入处理器；
- 两个线程接近同时崩溃；
- SDK 初始化顺序变化。

测试时分别确认：平台退出链有没有走完，写到一半的文件会不会被当成完整记录，重启后同一事件会不会重复上报。磁盘满或并发崩溃时还要覆盖没有留下记录的情况。

<!-- gracker-diagram: a208-04-sdk-chain -->
![后安装的 SDK 只能委托注册当时的前一个处理器](../../assets/diagrams/ch20/a208-04-sdk-chain.png)

图：主动注入采集失败、并发 Crash 和安装顺序变化；每层记录要有上限，自家回调到达只是测试的起点。

### Throwable 堆栈的成本与可信度

默认构造的异常对象从诞生那一刻起就有成本：构造要走一遍栈回溯，跨线程取栈还要挂起目标线程。这一节我们分别看成本和栈信息的可信度：开销发生在哪里，栈又能信到什么程度。

#### `kMaxSavedFrames = 256` 的作用

`Throwable` 默认构造会执行 `fillInStackTrace()`，ART 再通过 [`Thread::CreateInternalStackTrace()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc) 遍历当前由 ART 管理的 Java/Kotlin 调用栈。

源码中的 `kMaxSavedFrames = 256` 用于减少重复回溯：

1. 第一次 `WalkStack()` 计算深度，并尝试在 `saved_frames` 数组中保存前 256 个栈帧（frame）；
2. 实际深度小于 256 时，直接使用已保存栈帧构造内部堆栈记录；
3. 深度达到或超过 256 时，再执行一次 `WalkStack()` 构造完整结果。

所以 256 只管减少重复回溯；最大 Java 栈深度和日志展示的栈帧数由别处决定——原因链中重复尾部栈帧的折叠、日志截断、采集 SDK 限制和服务端处理都会影响最终结果。

<!-- gracker-diagram: a208-05-stack-256-threshold -->
![256 是复用优化阈值，绝不是最大栈深度](../../assets/diagrams/ch20/a208-05-stack-256-threshold.png)

图：ART 先遍历计算深度；小于阈值可复用保存帧，达到阈值会再次遍历构造完整结果。

#### `Thread.getStackTrace()` 的成本

`new Throwable()` 默认记录构造时的栈。第一次调用 `Throwable.getStackTrace()` 时，通常才把内部记录转成 `StackTraceElement[]`，后续读取仍会复制数组。`Thread.currentThread().getStackTrace()` 则采集调用当下的栈。要取另一条线程的栈，还可能让目标线程停顿。换 API 前，我们先想清楚需要的是哪个时刻的栈。

在高频路径采集调用来源时，应先定义：

- 采样率与每个会话的上限；
- 最大栈帧数、字符串长度和去重策略；
- 是否只在异常状态或慢事件超过阈值后采集；
- 对目标线程的停顿预算；
- 数据是否包含业务参数、文件路径或其他敏感信息。

性能结论我们要用目标设备和目标构建实测。debug（调试）、profileable（接近发布配置但允许性能采集）与 release（发布）构建的运行方式不同。JIT（运行时即时编译）、AOT（安装或构建时预先编译）和混淆状态也会改变结果。三类构建要分别实测，互相代替不了。

#### 一份可诊断的 Java crash 记录

线上排查时只留下 `Throwable.toString()` 通常还原不了现场，我们建议保留：

- 异常类型、消息、原因链与附加异常；
- 原始栈帧，包括类、方法、文件和行号；
- 线程名、进程名、应用版本名、版本号与构建标识；
- R8 混淆映射标识和动态模块版本；
- 受限、脱敏的 breadcrumb 与关键状态；
- 首次出现版本、受影响用户数和重复次数。

R8 混淆映射文件必须和产生 Crash 的构建一一对应。重复使用同一版本号发布不同构建、错配渠道包或丢失动态模块的映射文件，都会让反混淆结果指向错误代码。

### 高频 Crash 模式：从栈顶继续追状态

异常分布随业务和技术栈而变。下面这些模式可以帮我们找线索，修复优先级仍要按本应用的数据来排。

#### `NullPointerException`

先看 NPE 是在哪里抛出的。除了直接解引用 `null`，应用代码也可能在检查参数时主动抛出 `NullPointerException`。找到了报错行，还要往前追这个值的来源：

- **外部数据**：服务端字段、数据库迁移、Intent/Bundle 参数是否声明可空，缺失时是拒绝、默认还是降级；
- **初始化顺序**：依赖是否在多进程、延迟初始化或冷启动竞态中尚未准备；
- **生命周期**：Fragment 的 View 已销毁、Activity 已结束，或回调到达时拥有该任务的生命周期对象已经失效；
- **并发可见性**：共享字段是否由另一线程清空，是否缺少同步或不可变快照。

补 `?.` 或空字符串只能改变症状。若字段是业务必需项，应在解析阶段返回明确失败，并记录协议版本；若字段允许缺失，类型本身就应声明为 nullable（可空类型）或显式可选状态。

#### `IndexOutOfBoundsException`

越界常见于“检查列表长度”和“按索引访问”使用了不同版本的数据快照。典型形态有四种：

- 后台更新列表，UI 仍使用旧位置；
- 分页请求乱序返回，旧响应覆盖新数据；
- Adapter 已提交新列表，点击回调仍保存旧位置；
- 多个 `add/remove/clear` 没有在同一串行状态容器中执行。

AndroidX RecyclerView 1.2.0 起，`getAdapterPosition()` 已弃用。点击时要从绑定当前条目的 Adapter 取数据，就重新读取 `bindingAdapterPosition`；要找整个 RecyclerView 中的位置，则用 `absoluteAdapterPosition`。拿到 `NO_POSITION` 就停止按该位置取值。数据层仍要用不可变列表、单一写入者或受控同步，确保选择和读取的是同一版数据。

#### `ClassCastException`

类型转换失败常见于 JSON 多态字段、Bundle/Intent 参数、`Serializable`/`Parcelable`、反射和插件接口。同一 APK 的多个进程通常来自同一安装版本；动态模块、插件 class loader（类加载器）以及进程重启时恢复的旧状态，仍可能造成类定义或 schema（数据结构约定）不匹配。

安全转换 `as?` 适合业务允许该类型缺失的场景。若协议要求字段必须是指定类型，解析失败时应记录字段名、实际类型和 schema 版本。这时再套默认值往下写，写进去的就是错误数据。

#### `IllegalStateException` 与生命周期错误

`IllegalStateException` 表示调用时状态不满足 API 契约，常见的出错场景包括：

- FragmentManager 已保存状态后提交事务；
- Fragment 的 View 已销毁，异步回调仍访问旧的 View binding 引用；
- 生命周期已经低于所需状态，回调或收集任务仍运行；
- 同一个一次性结果、导航动作或状态转换被重复消费。

`commitAllowingStateLoss()` 允许在保存状态后提交事务，但 Activity 重建时可能丢失这次提交。只有能接受丢失的展示事务才适合用它。支付结果、用户输入和导航主状态靠它保不住。

收集页面数据时，我们通常在 `onViewCreated()` 里绑定 `viewLifecycleOwner`。AndroidX Lifecycle 2.4.0 起可以用 `repeatOnLifecycle(STARTED)`：进入 `STARTED` 或更高状态时启动收集，低于它时取消，再次进入时重新启动。不要传 `INITIALIZED`，否则会抛出 `IllegalArgumentException`。重复或过期事件仍要由状态机拒绝。

#### `OutOfMemoryError`、`StackOverflowError` 与链接错误

- 排查 OOM 时，要区分 Java 堆分配失败、线程创建失败和 Native 或图形内存带来的间接压力。LMK（Low Memory Killer）指系统因内存压力终止进程，要与 OOM 分开排查。详见 [20.5 OOM、进程资源治理与 WebView Renderer 恢复](05-oom-webview-renderer-recovery.md)。
- 栈溢出要从重复栈帧、递归深度、线程栈大小和生成代码入手；捕获后继续在同一深栈执行也有风险。
- `NoSuchMethodError`、`NoClassDefFoundError` 要按依赖图、R8 keep rules、API 级别、动态模块和类加载器排查，它们不属于普通业务异常。

### Kotlin 协程异常如何到达 Java 致命异常处理器

以 `kotlinx.coroutines` 1.11.0 为例，我们先看异常能否传播给调用者、父协程或结果对象。`Job` 是表示协程生命周期及父子关系的句柄，子协程的失败通常沿这层关系向上传；安装 `CoroutineExceptionHandler` 只是决定去向的条件之一。

| 场景 | 异常去向 |
|---|---|
| `coroutineScope` 内的子协程失败 | 取消异常以外的失败通常传播给父协程并取消同级任务，`coroutineScope` 再向调用者抛出异常 |
| 没有父 `Job` 的根 `launch`，或 `SupervisorJob`（子任务失败不会自动取消监督者及其他子任务）下没有其他传播路径的 `launch` | 交给 `CoroutineExceptionHandler`；没有合适处理器时进入平台最终处理，JVM/Android 上可能调用当前线程的未捕获异常处理器 |
| `async` | `Deferred` 保存结果，`await()` 会重新抛出失败。普通父 `Job` 还会因子任务的非取消异常而被取消，即使调用方尚未执行 `await()` |
| 在具体挂起调用外捕获异常 | 当前边界可以转换为重试、失败结果或继续向上抛 |
| `CancellationException` | 通常表示协程之间的协作取消，不应当作业务 Crash；捕获 `Throwable` 时要重新抛出或以其他方式保留取消语义 |

`CoroutineExceptionHandler` 在协程已经失败、继续不下去时收到异常，只用于报告或失败后的动作，恢复不了该协程。给普通子 `launch` 单独安装处理器也未必生效，因为结构化并发会把子任务的生命周期和失败绑定到父协程，异常可能先传播给父协程。

排查时要以项目实际锁定的 `kotlinx.coroutines` 版本为准。

### Kotlin Coroutine 异常处理

假设两个请求都用 `async` 发出，第一个请求失败，第二个请求还能继续吗？要看它们的直接父级。在普通 `coroutineScope` 中，第一个请求抛出非取消异常就会取消父作用域。即使在 `await()` 处捕获了异常，退出 `coroutineScope` 时仍会向外抛出失败。

如果两个请求可以各自失败，可在 `supervisorScope` 内分别处理结果。一个直接子任务失败不会自动取消另一个。但如果让 `await()` 抛出的异常逃出 `supervisorScope` 的代码块，作用域本身就失败了，剩余子任务仍会被取消。

[协程异常处理指南](https://kotlinlang.org/docs/exception-handling.html) 还举了 `produce` 的例子。生产者失败时会尝试用异常关闭通道。如果关闭成功，接收方读完缓冲元素后再调用 `receive()`，就会收到这个异常。1.11.0 的 [`produce`](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/channels/Produce.kt) 仍标有 `ExperimentalCoroutinesApi`，父子任务间的取消和错误处理行为可能变化。

下面的例子只捕获调用契约中允许恢复的网络错误，其他编程错误继续传播：

```kotlin
viewModelScope.launch {
    try {
        uiState.value = UiState.Content(repository.load())
    } catch (cancelled: CancellationException) {
        throw cancelled
    } catch (error: IOException) {
        nonFatalReporter.record(error)
        uiState.value = UiState.Error(retryable = true)
    }
}
```

这里把约定可重试的 `IOException` 转成页面错误。若仓库接口还定义了其他可恢复错误，可以逐类处理。`runCatching` 会把包括 `CancellationException` 和 `Error` 在内的任何 `Throwable` 封装成失败结果。若把所有失败都映射为重试页，就会吞掉取消和编程错误。

异常没有其他传播路径时，我们先看协程上下文中的 [`CoroutineExceptionHandler`](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/CoroutineExceptionHandler.kt)。它正常返回，报告流程就结束了，失败的协程不会恢复。处理器缺失或自己又抛出异常，才进入全局处理。

全局处理通常先通知 `ServiceLoader` 发现的处理器，再由 [JVM 实现](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/jvm/src/internal/CoroutineExceptionHandlerImpl.kt) 直接调用当前线程的 `uncaughtExceptionHandler`。这次调用绕过了 `Thread.dispatchUncaughtException()`，单凭它判断不了线程正在退出。

[`AndroidExceptionPreHandler.kt`](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/ui/kotlinx-coroutines-android/src/AndroidExceptionPreHandler.kt) 只在 API 26/27 尝试通过反射补调前置处理器。如果调用最终到达 `KillApplicationHandler`，它会在前置处理器尚未触发时通过 `ensureLogging()` 补记日志，再走平台退出路径。若 SDK 截断了委托，连这条日志都可能看不到。

协程记录要带 `CoroutineName`、作用域类型、页面生命周期和 Dispatcher（决定协程在哪个线程或线程池执行的调度器）。`CoroutineExceptionHandler` 可能运行在主线程或已经处于失败传播过程的工作线程上，里面要避免同步访问网络和大规模序列化。


下文「Crash 恢复架构」一节对责任划分的要求同样适用于协程异常：致命路径只保留最小记录，下次启动再决定降级与恢复。

### 第三方 SDK 的线程隔离与进程存活

把 SDK 放到独立、有界的线程池，可以限制排队长度和线程数。判断任务失败会不会杀进程，还要看提交方式。以标准 `ThreadPoolExecutor` 为例：`execute()` 直接执行的普通 `Runnable` 若抛出未捕获异常，异常可以逃出工作线程。`submit()` 默认用 `FutureTask` 保存任务失败，调用 `Future.get()` 时会收到包装了原因的 `ExecutionException`。忽略返回的 `Future` 就可能漏报错误。

治理第三方 SDK 时，我们按风险从低到高处理：

- 在有明确契约的同步调用处捕获已知异常，并转换为 SDK 不可用或业务降级；
- 对回调做生命周期、线程和重复调用保护；
- 固定、审计并回归测试 SDK 版本，保留其 R8 混淆映射文件与 Native 符号文件。符号文件用于把本地代码地址还原为函数和源码位置；
- 为非关键功能提供本地或远程关闭开关，并确保关闭路径不依赖故障 SDK 初始化成功；
- 对不可信、可独立关闭且 IPC 成本可接受的能力使用独立进程；同时处理进程死亡、重连和状态恢复。

后台线程的异常一旦到达 `KillApplicationHandler`，平台仍会终止整个进程。不要用线程级 `UncaughtExceptionHandler` 吞掉未知 SDK 异常。即使进程暂时存活，因未捕获异常退出的线程也不会从出错处继续执行，共享状态是否一致仍然未知。

### 治理优先级与反馈流程

#### 用户伤害与修复成本

修复成本影响的是排期和方案选择，故障本身的严重度要另按用户伤害评估。我们建议按以下信息排序：

| 维度 | 需要回答的问题 |
|---|---|
| 用户伤害 | 是否阻断启动、登录、支付、创作或数据保存；是否进入启动后反复崩溃的 crash loop |
| 影响范围 | 受影响用户数、用户率、会话率、机型与渠道分布 |
| 回归证据 | 是否由当前版本新增，是否随分阶段发布比例同步增长 |
| 重复伤害 | 同一用户是否反复触发，是否每次进入固定路径都崩溃 |
| 可恢复性 | 重启是否恢复，是否需要清数据、回滚配置或安全模式 |
| 修复风险 | 改动范围、兼容性、服务端配合、验证样本和撤回能力 |

事件次数与受影响用户数要一起看。一个用户在 crash loop 中产生一百次事件，严重度可能高于一百个用户各触发一次可绕过的边缘功能错误。排序时固定只看 UV（去重用户数）或事件次数中的一项，都会漏掉另一半情况。

#### 从聚类到验证

1. **聚类**：按反混淆后的异常类型、根原因与稳定栈帧生成候选问题簇，保留应用版本、混淆映射 ID 和协程或反射在栈里的位置。
2. **分层**：按新旧版本、设备、Android 版本、渠道、内存容量档位和关键业务路径比较。
3. **建立假设**：从栈顶继续追输入、状态、生命周期和并发关系，写出能被日志或复现推翻的根因。
4. **修复**：优先修契约与状态机；临时保护要有监控、撤除条件和失败语义。
5. **分阶段发布**：定义暂停扩大用户比例与撤回条件，确认混淆映射文件、告警和新问题簇监控已就绪。
6. **验证**：在相同分母和可比样本下确认原问题簇下降，同时检查 Crash 是否迁移为 ANR、数据错误或新堆栈。
7. **预防复发**：把能够自动识别的根因加入静态规则、契约测试、生命周期测试或故障注入。

告警阈值要来自产品自己的历史基线、版本样本和风险等级，来源不明的固定崩溃率派不上用场。小比例发布的样本较少时，要同时看表示统计不确定范围的置信区间、绝对用户数和故障严重度。

### Java 异常处理的源码与文档入口

- 平台：AOSP [`android-17.0.0_r1`](https://android.googlesource.com/platform/manifest/+/refs/tags/android-17.0.0_r1/)
- Java 未捕获异常接口：[`Thread.UncaughtExceptionHandler`](https://developer.android.com/reference/java/lang/Thread.UncaughtExceptionHandler)
- 应用启动顺序：[`ActivityThread.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- ART 未捕获异常与栈回溯：[`runtime/thread.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc) · [`java_lang_Throwable.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/native/java_lang_Throwable.cc)
- Java 未捕获异常分发：[`Thread.java`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java) · [`ThreadGroup.java`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/ThreadGroup.java)
- Android 致命异常处理：[`RuntimeInit.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java)
- 官方 Crash 指南：[Crashes](https://developer.android.com/topic/performance/vitals/crash)
- 协程异常：[`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/) · [Coroutine exceptions handling](https://kotlinlang.org/docs/exception-handling.html)

## 线程快照、锁等待与采集风险

主异常堆栈通常能帮我们定位报错代码，其他线程和锁关系则能补充当时的并发情况。采集前，先看进程还在不在、运行时还能做什么。Java 未捕获异常、Native 致命信号、系统 ANR 和进程退出后的记录读取，对权限和安全性的要求各不相同。把全部取栈逻辑都塞进 signal handler（信号处理函数），可能引发死锁或二次崩溃。

取证常常要落到 futex 与线程调度上，这一层的内核以 `android17-6.18-2026-06_r6` 为准。futex 是 Linux 的快速用户态互斥机制：无竞争时主要在用户态完成，发生竞争后才进入内核等待。

反过来，Java monitor（`synchronized` 和 `Object.wait()` 所用的对象锁）的 owner、held lock 和栈帧仍由 ART 解释，单凭一条内核睡眠状态反推不出来。

### 1. 先按现场选择取证路径

下表按现场列出进程状态、可优先保存的记录，以及哪些动作靠不住。

| 现场 | 进程状态 | 应用可优先保存的证据 | 不应依赖的动作 |
| --- | --- | --- | --- |
| Java 未捕获异常 | ART 通常还能运行，但可能正处于 OOM、栈溢出或锁异常 | 已抛出的 `Throwable`、崩溃线程、预存 breadcrumb；资源允许时补少量目标线程 | 无限制遍历全部线程、同步网络、等待业务锁 |
| 系统 ANR / 调试 SIGQUIT | 进程仍存在，由 ART 的 SignalCatcher 执行诊断流程 | 系统 ANR trace、重复的主线程预采样、Perfetto trace | 把自定义 `sigaction(SIGQUIT)` 当成稳定公开接口 |
| Native 致命信号 | Java 堆、线程栈或运行时锁都可能不一致 | `siginfo_t`、`ucontext_t`、debuggerd tombstone 或外部 minidump | JNI、Java API、私有 ART 遍历、普通分配和锁 |
| 进程已经退出 | 进程内 Java 状态已经不存在 | `ApplicationExitInfo`、tombstone/ANR trace、进程退出前写好的记录 | 重启后再查询旧进程的 Java 对象或 monitor |

选路依据是故障现场本身，某个函数在平时能否调用是另一回事：正常运行期可用的 API 未必适合未捕获异常回调，Java fatal handler 中偶尔成功的代码，同样要留在 Native signal handler（信号处理函数）之外。

后文反复出现的术语，按用途列出：

- OOM：`OutOfMemoryError`，Java 堆或相关内存资源满足不了分配请求。
- ANR：Application Not Responding，系统判定应用在规定时间内没有响应。
- `SIGQUIT` 与 SignalCatcher：`SIGQUIT` 是 Android/ART 用来请求诊断转储的信号，SignalCatcher 是 ART 中专门等待并处理这类信号的线程。
- Perfetto trace：按时间记录系统与应用事件的诊断轨迹。
- breadcrumb：故障前预先保存的少量关键事件记录。
- `siginfo_t` 与 `ucontext_t`：前者保存信号编号、故障地址等信号信息，后者保存信号发生时的寄存器上下文。
- tombstone（Native Crash 现场记录）与 minidump：tombstone 是 Android debuggerd 生成的 Native 崩溃诊断文件，minidump 是由应用或外部采集器生成的紧凑二进制转储。
- JNI：Java 与 C/C++ 代码互相调用的接口。
- `ApplicationExitInfo`：API 30 引入的历史进程退出记录。
- fatal handler：致命故障发生后、进程终止前执行的回调。Java 与 Native 的回调环境不同，安全假设要各写各的。
- `sigaction()`：注册 Unix 信号处理动作的系统接口；应用自行接管 `SIGQUIT` 会与 ART 的诊断机制冲突，也不属于 Android SDK 承诺兼容的用法。

### 2. `Thread.getAllStackTraces()` 的语义

#### 2.1 逐线程取栈的实现

我们从 [`Thread.getAllStackTraces()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java) 的实现看起：它先取得活动线程数组，再循环调用每个线程的 `getStackTrace()`。下面的等价伪代码只保留影响快照一致性的部分：

```java
AllThreadsRecord record = getAllThreadsInternal();
Map<Thread, StackTraceElement[]> result = new HashMap<>();
for (int i = 0; i < record.count; i++) {
    Thread thread = record.threads[i];
    result.put(thread, thread.getStackTrace());
}
```

这段代码不靠 `SuspendAll` 冻结所有线程。每条栈都在各自调用 `getStackTrace()` 时单独取得。这段流程会分配线程数组、`HashMap`、各线程的栈数组和 `StackTraceElement` 对象。

线程列表本身也不保证完整：`getAllThreadsInternal()` 先用 `ThreadGroup.activeCount()` 估算数组大小，再调用 `enumerate()`，线程正在并发创建时，枚举结果不承诺覆盖每条活动线程。线程列表与各条栈的采样时刻同样对不齐，遍历期间线程仍可运行、创建或退出。公开 API 文档把每条栈定义为快照，并注明它们可能在不同时间取得。

读这段伪代码时，有两种误读要先排除：

- “`getAllStackTraces()` 会先触发一次全局 GC 暂停，再原子地抓取全进程。”
- “这张 Map 表示同一个时刻的完整线程与锁状态。”

所以它适合正常运行期诊断、受控 watchdog（看门狗，用于定时检查目标线程是否响应的监控组件）或测试工具；要证明一组严格同时发生的死锁关系，就得另找依据。

<!-- gracker-diagram: a208-07-non-atomic-snapshots -->
![getAllStackTraces 逐线程取得多时刻快照](../../assets/diagrams/ch20/a208-07-non-atomic-snapshots.png)

图：先枚举活动线程，再分别 getStackTrace；线程仍能运行、创建或退出，各条栈不是同一时刻的全局快照。

#### 2.2 当前线程与其他线程走不同路径

`Thread.getStackTrace()` 会进入 Android 私有的 `VMStack.getThreadStackTrace()`。[`dalvik_system_VMStack.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/native/dalvik_system_VMStack.cc) 在 `GetThreadStack()` 中区分两种情况：

1. 目标就是调用线程：直接调用 `Thread::CreateInternalStackTrace()`。
2. 目标是另一条 Java 线程：调用线程先离开 Runnable 状态，再用 `ThreadList::SuspendThreadByPeer()` 尝试挂起目标。取得内部栈记录后先恢复目标，再把记录转成 `StackTraceElement[]`。

这一段我们先把两个术语说清：Runnable 是 ART 中可执行托管代码并持有 mutator lock 共享访问权的线程状态。mutator lock 是 ART 用来协调 Java 堆访问、垃圾回收与线程挂起的运行时锁。

目标线程迟迟到不了 suspend point（安全暂停检查点），取栈延迟就可能增加。ART 还会跳过 `HeapTaskDaemon` 的栈，因为生成栈记录本身就需要分配内存。`Thread.getStackTrace()` 取不到栈时返回零长度数组。线程未启动、已退出或虚拟机没有可用栈信息，都可能得到这个结果，单凭空栈判定不了线程已经退出。

`CreateInternalStackTrace()` 用 `StackVisitor` 遍历 managed stack（ART 管理的调用栈），构造内部栈记录。`VMStack_getThreadStackTrace()` 再负责把它转成 `StackTraceElement[]`。所以这条路径要成立，ART 的线程协调、对象访问与内存分配都得还在正常工作。

它也不满足 async-signal-safe（异步信号安全）要求，该术语指函数可在异步信号打断任意指令时安全调用。到了 OOM 现场，最小数据写入也要另找路径。


#### 2.3 `Throwable` 栈的采样时刻

未捕获异常到达 handler 时，传入的 `Throwable` 通常已经保存了对象创建时或上次调用 `fillInStackTrace()` 时的栈。它是 Java Crash 的主要依据，采样时刻可能早于 handler 执行时刻：

- 异常对象可以先创建、稍后抛出；
- 代码可以重写 `fillInStackTrace()` 或再次调用它；
- cause 与 suppressed exception（被抑制异常）各自保存栈，分别对应原因链与被抑制异常；
- R8 代码压缩与混淆、日志截断和服务端长度限制会影响可见结果。

handler 再调用 `thread.getStackTrace()` 得到的是较晚的采样，栈顶很可能已经进入 handler。分析时我们应保留原始 `Throwable`，不要用 handler 时刻的新栈覆盖它。

<!-- gracker-diagram: a208-09-throwable-time -->
![异常自带栈与 handler 采样来自不同时刻](../../assets/diagrams/ch20/a208-09-throwable-time.png)

图：保留原始异常的 cause 与 suppressed 栈；不要用处理器时刻的新栈覆盖更早的失败来源。

### 3. ART SIGQUIT 线程转储与应用 Crash Handler 的运行前提

#### 3.1 SignalCatcher 在普通线程上下文中处理 SIGQUIT

我们先看 ART 怎样接收 `SIGQUIT`。ART 会让相关线程屏蔽 `SIGQUIT`，再由专门的 SignalCatcher 线程同步等待这个信号。`SignalCatcher::WaitForSignal()` 调用 [`SignalSet::Wait()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_set.h)，底层使用 `sigwaitinfo64()` 取得信号编号与 `siginfo_t`。等待返回后，诊断逻辑在 SignalCatcher 的普通线程控制流中继续执行，不会插入某条业务线程正在执行的指令中。[`SignalCatcher::HandleSigQuit()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_catcher.cc) 调用 `Runtime::DumpForSigQuit()`，后者再进入 `ThreadList::DumpForSigQuit()` 等诊断模块。

在 ART 默认的信号配置下，SignalCatcher 负责接收这个转储请求。Java 堆的遍历也不会发生在任意业务线程的异步 signal handler 里。这条线程已附着到 ART，可以按运行时规则使用锁、C++ 输出流和诊断对象。普通应用的 Native fatal handler 缺的就是这些前提。

[`ThreadList::Dump()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread_list.cc) 创建 `DumpCheckpoint`，通过 `RunCheckpoint()` 请求各线程执行 dump checkpoint，再等待并按诊断价值排序输出。checkpoint 是 ART 发给线程的协作式诊断请求：运行中的线程到达安全位置后执行。已经挂起的线程可由请求方代为检查。如果启用了 Native 栈转储，还要沿寄存器和栈内存回溯 C/C++ 调用帧（native unwind）。

由此得到三条诊断上的限制：

- 不同线程可以并行生成各自的 dump，采样时刻并不严格同步；
- checkpoint、栈遍历、native unwind 和输出都可能耗时，故障或进程退出也可能让 trace 缺帧；
- 这条系统路径服务于 ANR 和调试场景，普通 SDK 拿不到它的前提，照抄 `ThreadList::ForEach()` 行不通。

<!-- gracker-diagram: a208-10-sigquit-context -->
![SIGQUIT 由普通 SignalCatcher 线程组织诊断](../../assets/diagrams/ch20/a208-10-sigquit-context.png)

图：SignalCatcher 具备 ART 正常线程上下文，仍会遇到 checkpoint 延迟和缺帧；这条流程依赖的前提，Native fatal handler 里都没有。

#### 3.2 ART dump 可以附加 Java monitor（`synchronized` 和 `Object.wait()` 使用的对象锁结构）关系

monitor owner 是当前持有对象 monitor 的线程，held lock 是线程在某个栈帧处被识别为仍持有的 monitor。[`StackDumpVisitor`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc) 会把这些信息写在相应 Java frame 附近：

- `waiting to lock ... held by thread N`：线程处于 `BLOCKED` 或 monitor 竞争等待，ART 找到了目标 monitor 及 owner。
- `waiting on ...`：线程在 `Object.wait()` 一类等待中；它已经释放该对象 monitor，唤醒责任方要另找依据。
- `locked ...`：该 frame 被识别为持有某个 Java monitor。

下面是用于说明读取方式的简化示例，不是固定的输出格式：

```text
"main" ... tid=1 Blocked
  at com.example.Cache.read(Cache.kt:81)
  - waiting to lock <0x01234567> held by thread 23

"cache-writer" ... tid=23 TimedWaiting
  at java.lang.Object.wait(Native method)
  - waiting on <0x07654321>
  at com.example.Cache.refresh(Cache.kt:132)
  - locked <0x01234567>
```

`main` 等的是 `<0x01234567>`。在同一份 dump 中找到 `tid=23`，它的 `locked` 行也指向这个对象。`cache-writer` 调用 `Object.wait()` 时释放的是另一个对象 `<0x07654321>` 的锁，仍可能持有第一把锁。这里能画出一条从 `main` 指向 `cache-writer` 的等待边。反向的边，单凭这份 dump 还画不出来。

先分清三种线程编号。`held by thread 23` 对应这份 ART dump 中的 `tid=23`。关联 Linux 调度事件要看 `sysTid`。Java `Thread` 对象的编号另行分配，匹配前两者时别拿它来对。读取 Java 编号时，API 36 起应使用 `threadId()`，同版弃用的 `getId()` 可能被子类重写。

<!-- gracker-diagram: a208-11-monitor-evidence -->
![只把有 owner 的等待关系加入 monitor 图](../../assets/diagrams/ch20/a208-11-monitor-evidence.png)

图：held by thread 23 对应同一份 dump 的 ART tid，sysTid 才是 Linux 线程 ID；等待 B 的通知这条关系，光凭猜测加不出另一条 owner 边。

#### 3.3 隐藏的 `AnnotatedStackTraceElement`

ART 的 `Thread::CreateAnnotatedStackTrace()` 能构造带 `blockedOn`（当前阻塞对象）与 `heldLocks`（当前持有对象列表）的对象数组。frameworks/base 中的 [`WatchdogDiagnostics`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/WatchdogDiagnostics.java) 会通过隐藏的 `VMStack.getAnnotatedThreadStackTrace()` 使用这项能力。隐藏 API 指系统镜像内部可调用、普通应用 SDK 不承诺可用或兼容的接口。

这项能力有两个限制：

- 它是 `system_server` 等平台代码可用的内部接口。`system_server` 是承载 Android 大多数 Java 系统服务的核心进程，普通应用不具备相同权限与类路径。
- 实现会遍历 Java 栈、访问对象并分配数组，不是 Native fatal signal 下的安全替代方案。

公开的 `Thread.getStackTrace()` 只返回 `StackTraceElement[]`，不包含持锁对象、阻塞对象或 owner。Java SE 提供 `ThreadMXBean.findDeadlockedThreads()` 等管理接口，而[公共 API 清单](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/api/current.txt)里没有 `java.lang.management.ThreadMXBean`，把它当作 Android SDK 能力没有依据。

### 4. 不同故障现场怎样取 Java 栈

#### 4.1 Java 未捕获异常：以已有 `Throwable` 为主

`Thread.UncaughtExceptionHandler` 是线程即将因未捕获异常退出时收到回调的接口，自定义 handler 通常就在抛出异常的线程上执行。此时 ART 多半还能执行 Java 代码，可用操作多于 Native signal handler；内存、栈空间和锁状态则依然没有保证。

我们按下面的顺序限制采集范围：

1. 设置一次性 guard（原子进入标记），避免多线程同时崩溃时重复进入采集器。
2. 优先保存传入的 `Throwable`、崩溃线程标识和正常运行期已经准备好的 breadcrumb。
3. 遇到 `OutOfMemoryError` 或 `StackOverflowError` 就跳过补采。其余情况也只在预算允许时补采主线程或少量白名单线程。
4. 限制 frame 数、cause 深度、suppressed 数量和总字节数。
5. 在 `finally` 中委托安装前保存的 default handler，让 Android 的上报与进程终止链继续执行。

时间预算只能阻止采集器继续处理下一条线程；一次已经进入 `getStackTrace()` 的跨线程挂起，它中断不了。若 fatal 回调必须在极短时间内返回，这里就不要枚举全部线程。

OOM 路径需要把操作压到最少。`getAllStackTraces()` 会创建 `Map` 和大量对象，完整 JSON、压缩、数据库事务也会继续申请内存。可在正常运行期维护固定容量的记录，让 OOM handler 只写固定字段和已经存在的数据。自定义 handler 仍应按“自定义处理器的最小正确结构”委托原有终止链。

应用要避免通过“吞掉未捕获异常”来保留现场。[`RuntimeInit.KillApplicationHandler`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java) 会先向 `ActivityManager` 报告 Crash，随后在 `finally` 中调用 `Process.killProcess()` 和 `System.exit(10)`。自定义 handler 若截断这条链，部分线程与业务状态会留在未定义的失败后状态。标准应用进程会退出，因此“崩溃线程留下了一把永远不释放的锁”不适用于默认终止流程。强行续命的进程也没有可依赖的一致性。

#### 4.2 Native 致命信号下的采集约束

`SIGSEGV`、`SIGABRT`、`SIGBUS` 等致命信号发生时，故障可能位于 allocator（内存分配器）、GC、JNI、线程栈或 ART 自身。下面这些工作，我们要全部挡在应用 signal handler 之外：

- 调 JNI 或 Java 方法，包括 `Thread.getAllStackTraces()`；
- 通过偏移寻找 `Runtime::instance_`、`ThreadList`、`ManagedStack` 或 `ArtMethod`；
- 调 `SuspendAll()`、`SuspendThreadByPeer()`，或构造 ART handle scope（保护托管对象引用的内部作用域）；
- 使用 `malloc/new`、STL（C++ 标准库）容器扩容、普通 mutex（互斥锁）、数据库和网络；
- 用 `sigsetjmp/siglongjmp` 非局部跳转越过错误并继续运行应用。

上面清单里点到的这些结构，布局与行为都属于私有实现：`ArtMethod` 是 ART 的方法元数据结构，JIT frame 是即时编译代码的调用帧，read barrier 是 GC 读取对象引用时使用的校验或转发屏障，ART APEX 则是可独立更新的运行时系统模块。

按设备版本维护偏移只会增加脆弱性，已损坏的进程也当不成可信的调试目标。采样 profiler 可以在受控挂起点完成 Java unwind（调用栈回溯）。同一逻辑换到任意 fatal signal 中就未必安全。

Android 8 起，系统按需启动 `crash_dump32` 或 `crash_dump64`。在 [Android 8 的实现](https://android.googlesource.com/platform/system/core/+/refs/tags/android-8.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)中，辅助线程与故障进程共享地址空间，再创建子进程执行 `crash_dump`。可执行文件的路径要按构建配置来选，[Android 17 的实现](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)就是这样做的。

`crash_dump` 连接负责接收转储的守护进程 tombstoned。完整的 tombstone 通常包含崩溃线程寄存器、进程虚拟内存映射和各线程的 Native 回溯。如果调试器已经附加到目标进程，系统转储可能失败。

能否识别托管代码帧取决于运行时与回溯器可获得的信息。采集端要把它与 ART SIGQUIT 的 Java monitor dump 区分开，Java monitor owner 仍以后者为准。

普通应用应保留 debuggerd 的信号处理链。API 30 起可在下次启动查询 `ApplicationExitInfo.REASON_CRASH_NATIVE`。到 Android 12（API 31）才可以尝试从 `getTraceInputStream()` 读取 tombstone，格式是 Protocol Buffers 二进制数据，流也可能为空。详见 [20.3 Native Crash、堆栈回溯与符号化](03-native-crash-unwinding-symbolication.md)。

#### 4.3 ANR：系统 trace 与事前采样互补

系统 ANR trace（现场线程栈与诊断信息）更适合分析全线程 Java 状态和 monitor 关系。API 30 起，我们可以在后续启动通过 `ActivityManager.getHistoricalProcessExitReasons()` 查询历史记录，并尝试从 `ApplicationExitInfo.getTraceInputStream()` 读取关联 trace。

使用这份数据时要保留以下条件：

- trace 位于独立的全局循环存储，可能被后续记录覆盖，所以流可以为 `null`；
- 进程发生 ANR 后若恢复、后来因别的原因退出，该退出记录仍可能带有早先 ANR trace；
- trace 可能抓晚了。`nativePollOnce()` 说明采样落在 Looper 轮询路径上，单凭这个栈帧还看不出来主线程此前是否空闲。先查 ANR 类型，再对照更早的主线程样本和调度记录；
- 系统 trace 缺失时，单个 crash handler 或单次主线程栈补不出完整 ANR 因果。

端侧 watchdog 可以在正常 Java 环境中定期或按触发条件采集主线程栈，并在持续卡顿期间保留少量连续样本。它能补充“阻塞从何时开始、栈是否变化”，却没有 system_server 掌握的输入分发、广播、Service 或 ContentProvider 超时上下文，只能标记为疑似卡顿或疑似 ANR。系统侧方法见 [ANR 分析](../../part2-performance/ch09-anr/02-anr-kernel-trace-diagnosis.md)。

#### 4.4 进程退出后：只有进程外与预存记录可用

旧进程死亡后，旧 ART 的线程、Java 对象或 monitor，新的应用进程已访问不到。重启后我们要做的是：

1. API 30 起查询 `ApplicationExitInfo`，按时间、进程名、PID、reason 和 status 去重。API 29 只能另找本地或进程外的线索。
2. 区分 ANR 文本 trace 与 API 31+ Native tombstone protobuf，前者按文本、后者按二进制解析。
3. 用进程启动时生成的 `process_start_id`（本次进程生命周期的唯一标识）关联 Crash 前 breadcrumb、资源水位和业务阶段。
4. 保存“系统记录”“端侧预判”“服务端推断”三种来源，不用一个字段混写。

没有拿到 trace 时，记录采集版本和实际结果，例如流为空、读取失败或内容截断。只拿到 `null` 时，分不清是从未生成还是已被覆盖。退出时间附近的一条普通日志只能作为旁证。

### 5. 锁等待分析：先确认等待类型

#### 5.1 从线程状态到锁类型

`BLOCKED`、`WAITING` 和 `TIMED_WAITING` 只描述采样时 Java 线程的等待状态。要判断线程在等什么，还得看栈帧。

AQS（AbstractQueuedSynchronizer）是 `ReentrantLock` 等并发工具使用的队列同步框架，常用 `LockSupport.park()` 暂停线程。线程已有许可时，调用会立即返回。否则，线程会等到获得许可、收到中断或发生伪唤醒。调用返回时并不报告原因，调用方还要重新检查等待条件。

这类等待和 Binder 同步调用、Looper 事件循环、Native 条件变量引起的等待，都不属于 Java monitor 竞争。只看 ART 的 monitor 记录，找不出线程在等谁。

我们把状态、栈帧和对应的同步机制放在一起看：

| 表象 | 常见路径 | 能否直接从 ART monitor dump 找 owner | 分析重点 |
| --- | --- | --- | --- |
| `BLOCKED` + `waiting to lock` | `synchronized` 进入对象 monitor | 通常可以，dump 可给 `held by thread N` | owner 的栈、持锁栈帧、等待链 |
| `WAITING` + `Object.wait()` | monitor 的等待集合 | 不能把等待对象当成当前 owner；调用者已释放 monitor | 谁负责 `notify/notifyAll`、条件是否可能成立 |
| `WAITING/TIMED_WAITING` + `park()` 或限时的 `parkNanos()`、`parkUntil()` | AQS、`ReentrantLock`、`Condition` | 不属于 ART monitor owner 模型 | AQS 队列、业务锁对象、重复样本或锁事件记录 |
| native `futex_wait*` | `pthread_mutex`、condvar（条件变量）或其他 futex 用户 | 不能 | Native 栈、锁事件记录、调度时间线 |
| `BinderProxy.transact*` | Binder IPC，可能是同步调用，也可能是单向调用 | 不能 | 先核对 `FLAG_ONEWAY`；同步调用再追服务端线程与回复 |
| `nativePollOnce()` / `epoll_wait()` | Looper 轮询或等待事件 | 通常没有需要修复的 owner | 是否有到期消息、trace 是否抓晚 |

`ReentrantLock` 底层可能使用 park/futex，它和对象 monitor 是两回事。Native mutex 同样在 ART monitor 表之外。内核的 `futex_wait` 只说明线程进入某个 futex 竞争等待。它对应哪一把上层锁、owner 是谁，都要靠 native/Java 栈和事件去关联。


#### 5.2 等待图的构建规则

wait-for graph（等待关系图）以线程为节点，以“等待者正在等待 owner”作为有向边。我们从 ART dump 构图时，可以把 `waiting to lock ... held by thread N` 转换为 `waiter -> owner`。`locked ...` 用于核对 owner 当前持有的 monitor；`waiting on ...`、Binder、I/O 和普通 park 没有同类的 owner 信息，这几类等待要留在 monitor 图之外。

一个可用的判断流程是：

1. 在同一份 dump 内按 ART `tid` 关联 waiter 与 owner。
2. 核对 waiter 等待的对象标识与 owner 的 `locked` 对象是否一致。
3. 继续检查 owner 是否又 `waiting to lock` 另一把 monitor。
4. 出现循环等待时，用第二份样本或 Perfetto 再确认；各线程快照没有严格的同时性。
5. 没有循环等待时，继续判断是长持锁、owner 未获 CPU、owner 在 I/O/Binder，还是 trace 已经抓晚。

单次 dump 只能证明“采样附近观察到了等待关系”，给不出锁已经持有多久。对象标识也只适合同一份现场内关联，跨进程或跨多次 GC 后就不是永久锁标识了。

#### 5.3 用时间轴补充等待时长

堆栈回答“采样时在哪里”，trace 回答“持续多久、期间怎样变化”。我们用的工具是 Perfetto，Android 的系统级 trace 采集与分析工具：trace 里的 slice 是带开始时间和持续时间的区间事件，data source 是配置中指定的数据生产来源，PerfettoSQL 则是查询 Perfetto trace 的 SQL 方言。按问题类型可以这样选：

- Java monitor：采集包含 ART 锁竞争事件的 trace，导入 [`android.monitor_contention` 模块](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/monitor_contention.sql)。在 `android_monitor_contention` 表里，`blocked_thread_tid` 是等待者，`blocking_tid` 是从事件名提取的持锁线程号。两者按 Linux 线程号与 `sysTid` 关联。Android 14 之前的事件可能缺少持锁线程号。模块名是 SQL 导入入口，不是采集配置里的 data source。
- 线程调度：查看 `sched_switch`（内核线程切换事件）和线程状态，确认 owner 正在运行、等待 CPU，还是已经睡眠。
- Binder：关联 transaction 与 reply，沿同步 IPC 进入服务端线程。
- Native 锁：结合 Native 调用栈、futex wait 和应用或平台记录的锁事件。
- 主线程长任务：结合 Looper/atrace slice、帧时间线和多次主线程栈。

查到竞争事件后，用 `blocked_method` 和 `blocking_method` 定位双方代码。`ts` 和 `dur` 给出这次竞争的时间区间。同一个线程是否全程持锁，单凭它还认定不了。查不到事件时，竞争也仍然可能存在：采集配置、时间窗口、设备实现和数据裁剪都会影响结果。详见 [锁竞争与同步性能分析](../../part1-fundamentals/ch01-architecture/08-messagequeue-lock-contention.md)。

<!-- gracker-diagram: a208-13-lock-timeline -->
![等待时长、持锁区间与 CPU 调度分别取证](../../assets/diagrams/ch20/a208-13-lock-timeline.png)

图：堆栈给位置，monitor-contention 给等待区间，sched 给运行状态。只有把这几类记录合起来看，才能区分长持锁、I/O 阻塞与释放后调度等待。ART 争用 slice 还可能覆盖解除阻塞后的可运行等待及取锁收尾，和内核睡眠区间是两个不同的量。

### 6. 推荐的端侧采集分层

#### 6.1 正常运行期

- 维护固定容量 breadcrumb、`process_start_id`、页面或任务阶段，以及内存、线程数、文件描述符等资源水位。
- 对主线程卡顿使用有线程数、频率和总字节上限且可关闭的选定线程采样。
- 对关键业务锁记录等待开始、获得、释放和稳定的逻辑锁名；不要上传对象地址。
- 记录线程名时同时保留稳定角色，例如 main、render、binder-worker、业务 executor（线程池执行器）。
- 采集代码本身要有耗时、分配量、失败率和丢弃数监控。

#### 6.2 Java fatal handler

- 原始 `Throwable` 是主栈，不再用 handler 栈覆盖。
- OOM/栈溢出走最小写入路径。
- 只在预算允许时补主线程或少量白名单线程。
- 不同步上传，不等待普通业务锁。
- 委托之前保存的 default handler。

#### 6.3 Native fatal handler

- 使用预注册的 signal handler、备用信号栈、固定内存，以及预先打开的 IPC 通道和 FD（文件描述符）。
- 只保存 signal、fault address、寄存器上下文和预存注解，或通知 dumper（独立转储进程）保存现场。
- 继续交给 debuggerd/既有 handler，避免吞掉系统 tombstone。
- Java 全线程与 monitor 图留给 ANR/SIGQUIT、正常期采样或平台级工具。

#### 6.4 下次启动

- 避开应用启动和首帧的关键时段，再读取历史退出记录。
- 给 trace 读取设置字节数与耗时上限，并校验类型、大小和完整性。
- 用 build ID、R8 mapping（混淆名称还原表） ID、版本和 ABI 做精确符号化。build ID 是 ELF（Android Native 可执行文件和共享库使用的二进制格式）中的构建标识，R8 mapping ID 对应一次混淆映射，ABI 表示处理器架构与二进制调用约定。
- 合并预存记录并上传，服务端按记录的可信度对相似故障分组。

### 7. 各 Android 版本的能力差异

下表列出各 Android 版本相关的公开或系统能力。

| 版本 | 相关的公开或系统能力 |
| --- | --- |
| Android 8 / API 26 | Native crash 进入按需启动的 `crash_dump32/64` 架构；普通应用仍不能读取系统 tombstone 目录 |
| Android 11 / API 30 | `ApplicationExitInfo` 与历史退出查询公开，可在 trace 尚未被覆盖时读取 ANR 记录 |
| Android 12 / API 31 | `REASON_CRASH_NATIVE` 的 trace stream 可返回 tombstone protobuf |
| Android 13 / API 33 | 新增 `REASON_FREEZER` |
| Android 14 / API 34 | 包状态变化与包更新有各自的退出原因 |
| Android 17 / API 37 | `getAnrInfo()` 可提供结构化 ANR 信息；公开 `Thread` API 仍不给普通应用 monitor owner 或原子全线程快照 |

Java monitor 的解释到 ART 为止，套不到内核上：`android17-6.18-2026-06_r6` 的 scheduler/futex 记录用来说明线程为何睡眠或迟迟未运行；`synchronized` 对象、held lock 与 owner 的解释仍以 `android-17.0.0_r1` 的 ART dump 为准。


### 8. 源码与文档入口

- Android 17 [`java.lang.Thread`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java)：核对逐线程 `getAllStackTraces()` 与公开栈语义。
- Android 17 [`dalvik_system_VMStack.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/native/dalvik_system_VMStack.cc)：核对当前线程直接取栈、其他线程 `SuspendThreadByPeer()` 路径。
- Android 17 [`thread_list.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread_list.cc) 与 [`signal_catcher.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_catcher.cc)：核对 SIGQUIT、checkpoint 与线程 dump。
- Android 17 [`thread.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc)、[`stack.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/stack.cc) 与 [`monitor.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/monitor.cc)：核对 StackVisitor、locked/waiting/blocked 输出和 monitor owner。
- Android 17 [`WatchdogDiagnostics.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/WatchdogDiagnostics.java)：核对平台隐藏 annotated stack 的使用范围。
- Android 17 [`RuntimeInit.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java) 与 [libcore 公共 API 清单](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/api/current.txt)：核对默认 Java Crash 终止链和 `ThreadMXBean` 的 SDK 范围。
- Android 8 [`debuggerd_handler.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-8.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)、[`crash_dump.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-8.0.0_r1/debuggerd/crash_dump.cpp) 与 [`Android.bp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-8.0.0_r1/debuggerd/Android.bp)：核对 `crash_dump32/64` 的生成和按需执行路径。
- [`Thread.getAllStackTraces()` API](<https://developer.android.com/reference/java/lang/Thread#getAllStackTraces()>)：核对非原子、多时刻快照的公开契约。
- [`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo)：核对 ANR trace、API 31+ Native tombstone stream 与可能为空的循环存储。
- [Android Native crash 与 tombstone](https://source.android.com/docs/core/tests/debug/native-crash)：核对 debuggerd 产物和全线程 backtrace。
- [查找 ANR 无响应线程](https://developer.android.com/topic/performance/anrs/find-unresponsive-thread)：核对 monitor、Binder、I/O 和抓取过晚等诊断分支。
- Android 17 [`monitor_contention.sql`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/monitor_contention.sql)：核对模块名、`android_monitor_contention` 表及 waiter/owner 字段。
- [Perfetto Android trace 分析示例](https://perfetto.dev/docs/analysis/common-queries#find-app-startups-blocked-on-monitor-contention)：核对 `android.monitor_contention` 模块及其 waiter/owner 解析字段。
- kernel `android17-6.18-2026-06_r6` 的 [ftrace 文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/trace/ftrace.rst)：核对调度与内核 trace 能力，不把内核等待状态误写成 Java monitor owner。

### 验证清单

- [ ] Java Crash 样本保留原始 `Throwable`，没有被 handler 当前栈覆盖。
- [ ] 自定义 handler 委托原 default handler，多 SDK 安装顺序经过测试。
- [ ] OOM 与 `StackOverflowError` 不执行全线程 `Map`、压缩或数据库事务。
- [ ] 正常期线程采样限制线程数、frame 数、总字节和会话频率。
- [ ] Native handler 不调用 JNI、Java、私有 ART、allocator 或普通 mutex。
- [ ] Native Crash 保留系统转储路径；API 31+ 能处理 tombstone protobuf、空流和读取失败。
- [ ] ANR trace 与端侧 watchdog 样本分别标明系统记录和疑似事件。
- [ ] `waiting to lock`、`waiting on`、park、Binder 和 futex 使用不同解释。
- [ ] wait-for graph 使用 ART `tid`，并通过重复样本或 Perfetto 确认循环等待。
- [ ] 分别记录空流、截断和读取失败；有旁证时才标记为已覆盖。

### 常见误判

下表左边是常见的误判，右边是修正后的读法。

| 误判 | 修正 |
| --- | --- |
| `getAllStackTraces()` 会全局暂停并生成原子快照 | Android 17 逐线程调用 `getStackTrace()`，每条栈采样时间不同 |
| `Thread.getStackTrace()` 只读内存，几乎没有成本 | 跨线程路径会挂起目标线程，并创建 Java 栈对象 |
| Native Crash 时直接调用 ART `ThreadList::ForEach()` 更完整 | 私有 ABI、运行时锁和对象分配在 fatal signal 下都不安全 |
| SIGQUIT 会逐个 signal 所有 Java 线程 | ART SignalCatcher 用 `sigwaitinfo64()` 接收，再通过 checkpoint 组织线程 dump |
| 公开 `StackTraceElement[]` 能看到锁 owner | 普通公开栈没有 blocked/held object；详细注解来自 ART/platform 私有路径 |
| `WAITING` 就是等某线程持锁 | `Object.wait()` 在等待期间释放目标 monitor，`park()` 也可能表现为 `WAITING`。Binder 和 I/O 是否阻塞，要另看调用栈和调度状态 |
| 一个 `futex_wait` frame 就能定位 Java 锁 | futex 是底层等待原语，还要用 native/Java 栈和事件关联语义 |
| 单次线程 dump 能证明死锁和等待时长 | 它只是一组时间接近的快照；循环等待与持续时间应由重复样本或 trace 确认 |
| Crash handler 返回后继续运行能保住用户数据 | 未捕获异常后的共享状态不可依赖，还会截断 Android 的报告与终止链 |
| `ApplicationExitInfo` 一定带完整 trace | 流可为空；进程从 ANR 恢复后，早先的 trace 还可能附在其他退出原因的记录上 |

## Crash 恢复架构、SafeMode 与发布治理

进程退出后，下次启动要先判断上一次失败发生在哪个阶段。同一个可选 SDK 连续阻断启动，可以考虑先跳过它；如果用户早已进入首页，稍后才在别的页面崩溃，就不该把这次退出算进启动循环。

### 全局异常捕获框架设计

#### 当前进程与下次启动

我们用下面这张图把故障后的工作分成两段。图中用到的 crash envelope（最小崩溃记录）有严格的大小上限，只保存关联和诊断字段，与完整业务快照是两回事。

<details>
<summary>恢复架构图 1 的 Mermaid 源码</summary>

```mermaid
flowchart LR
  A["Java 未捕获异常"] --> D["最小 crash envelope"]
  B["Native fatal signal"] --> D
  C["进程退出（包括部分 ANR）"] -->|API 30 起，若有记录| E["ApplicationExitInfo"]
  D --> F["交还平台退出路径"]
  F --> G["下次进程启动"]
  E --> G
  G --> H["关联 launch / process / version"]
  H --> I{"重复启动失败?"}
  I -->|否| J["补齐上下文并上报"]
  I -->|是| K["进入应用级 SafeMode"]
  K --> J
```

</details>

Crash handler（未捕获异常处理器）所在的左半段只适合做有上限的同步写入。数据库查询、网络请求、动态配置拉取、复杂序列化和线程切换都放到右半段。尚未完成的异步任务会在默认处理器结束进程时一并消失。


#### Java 未捕获异常入口

[`RuntimeInit.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java) 在 `commonInit()` 中安装的两个入口见本章「默认致命异常处理链」，这里补上应用侧要保留的约束：`LoggingHandler` 通过 `RuntimeHooks.setUncaughtExceptionPreHandler()` 注册为 pre-handler（前置处理器，在默认未捕获异常处理器之前运行），应用通过公开 API 替换不了它。

应用或 Crash SDK 替换默认处理器时，要保存替换前的处理器，并在自己的最小记录结束后调用它。不再调用默认处理器，会改变系统对 fatal 异常的处理：可能留下状态损坏的进程，也会绕过 `KillApplicationHandler` 向 ActivityManager 报告并终止进程的默认路径。

多个 SDK 都想接管入口时，注册顺序必须可查询。我们推荐由宿主统一安装一个分发器，其他 SDK 只注册有超时和大小限制的 observer（观察者回调）。若只能使用处理器链，每一层都要保证：

- 观察者回调抛出异常时仍会进入前一个处理器；
- 同一个 `Throwable` 不会被多层重复写入大文件；
- 记录路径不依赖正在崩溃的业务数据库；
- 递归崩溃有一次性保护，避免反复进入 Crash SDK。

#### Native fatal signal 入口

Native signal handler 的限制比 Java 处理器更严格。`SIGSEGV`、`SIGABRT` 等信号可能发生在内存分配器、动态链接器或持锁代码里。处理函数只能调用 [async-signal-safe 函数](https://man7.org/linux/man-pages/man7/signal-safety.7.html)，即 POSIX 明确允许在信号处理期间调用的有限函数集合。日志框架、C++ 容器、JNI、`malloc`、互斥锁和大部分文件封装都不在这个集合里。

生产方案通常使用 Crashpad、Breakpad 或经过验证的 APM（Application Performance Monitoring）Native SDK。保存现场时，可以通过预先打开的文件描述符写入记录，也可以通知 dumper，或沿用系统的 debuggerd 转储流程。Android 8 起，系统按需启动 `crash_dump32/64`。如果调试器已在跟踪故障进程，系统转储进程可能会附加失败。

应用自己的信号处理函数还要考虑旧处理函数链、用于取得详细信号信息的 `SA_SIGINFO`、备用信号栈、重入，以及恢复默认 disposition（信号处置动作）。系统信号链路、回溯与符号化细节统一见 [20.3 Native Crash、堆栈回溯与符号化](03-native-crash-unwinding-symbolication.md)。

#### 协程异常在统一上报模型中的位置

协程改变了异常的传播路径。我们按异常最后有没有导致进程退出统计 Crash，处理器回调的次数只能作参考。业务层已经处理并转成页面状态的错误，可以单独记为 non-fatal。

| 事件 | 进程是否必然退出 | 进入稳定性 Crash 指标 |
|---|---|---|
| Java/Kotlin 异常到达平台 `KillApplicationHandler` | 平台执行终止逻辑 | 是 |
| Native fatal signal | 通常是 | 发生致命退出时计入 |
| `await()` 抛出的异常被调用方捕获 | 还要检查普通父 `Job` 的失败是否继续向外传播 | 只在最终导致进程崩溃时计入，不重复计数 |
| 正常协程取消（`CancellationException`） | 否 | 否 |
| 协程上下文中的 `CoroutineExceptionHandler` 正常返回 | 该次报告到此结束 | 否，处理器收到异常不等于进程崩溃 |

#### 最小崩溃记录（crash envelope）的字段选择

故障当下的记录不复制全部业务上下文，我们把字段限制在关联所需的信息上：

| 字段 | 用途 |
|---|---|
| `event_id`、`launch_id`、`process_start_id` | 消除重复记录，并关联启动尝试和进程生命周期 |
| 版本号、构建号、进程名、pid/tid | 区分发布版本与多进程；pid/tid 分别是进程和线程标识 |
| wall clock（系统日历时间）与 `elapsedRealtime`（本次开机后的单调时间） | 关联系统退出记录并识别时钟回拨 |
| 异常/信号类型、有限堆栈或 dump（内存与线程现场转储）引用 | 生成用于归并同类问题的指纹 |
| 当前页面、功能开关版本的短标识 | 判断故障范围 |
| 完整长度、格式版本、校验值 | 下次启动识别 partial（只写入一部分的残缺）文件 |

账号、访问令牌、URL 查询参数、用户输入和完整 Intent 都不要写进 Crash 文件。API 30 起，`ActivityManager.setProcessStateSummary()` 允许当前进程附带最多 128 字节的非敏感诊断数据。只在关键阶段更新，别用它恢复 UI。系统可能限流，调用过于频繁可能抛出 `RuntimeException`。超过长度限制会抛出 `IllegalArgumentException`。

### Crash 文件的持久化

#### 原子替换的用途与局限

崩溃记录最终要写到文件系统里，这一步我们直接看平台自己的写法。AOSP 的 [`AtomicFile.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/util/AtomicFile.java) 采用 `.new` 文件：

1. `startWrite()` 打开新文件。不要自行关闭返回的流，写完后按成败调用下面两个方法之一；
2. `finishWrite()` 调用 `FileUtils.sync()`，关闭后重命名为目标文件；
3. `failWrite()` 同步、关闭并删除 `.new`。

`AtomicFile`（API 17 起）管的是单文件替换，线程锁和跨进程锁都留给调用方：读写必须串行。`finishWrite()` 遇到同步失败会记日志并继续，重命名失败也只记日志。方法正常返回，新内容是否已经持久化还证明不了，下次启动仍要校验。

这条路径没有对父目录执行 `fsync`，突然掉电时目录项就可能还没持久化。需要进一步同步目录项时，可以在正常运行期用 `android.system.Os.open()` 打开父目录，调用 `Os.fsync()`，并在 `finally` 中用 `Os.close()` 关闭文件描述符。还要处理文件系统不支持或调用失败的情况。

<!-- gracker-diagram: a208-16-atomic-file -->
![AtomicFile 解决单文件替换，掉电时给不了严格的事务保证](../../assets/diagrams/ch20/a208-16-atomic-file.png)

图：文件还需长度、版本与校验；AtomicFile 没有父目录 fsync，也不提供线程或跨进程锁。

下表描述应用自己管理临时文件时的一种恢复协议。文件头至少要能识别格式、版本、有效内容长度、序号和校验值。不要照此接管 `AtomicFile` 的 `.new` 文件：当它和目标文件同时存在时，`openRead()` 会尝试删除 `.new`。

| 状态 | 处理 |
|---|---|
| `completed`（完成）且校验通过 | 消除重复记录后进入待上报队列 |
| `completed` 但校验失败 | 标记为 `corrupt`（损坏），保留短摘要后隔离 |
| 自有临时文件完整 | 确认写入者已退出且协议允许恢复后，转为 `completed` |
| 自有临时文件不完整 | 确认写入已中断，记录 `partial`（残缺）计数后删除 |
| 已上报 | 按保留周期清理 |

系统 [`DropBoxManagerService`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/DropBoxManagerService.java) 关闭临时文件后通过重命名提交，初始化扫描时直接删除残留的 `.tmp`。这条提交路径没有额外的 `fsync`。

[`getNextEntry()`](https://developer.android.com/reference/android/os/DropBoxManager#getNextEntry(java.lang.String,%20long)) 还受读取权限和使用情况访问权限约束。按公开契约，目标 API 低于 35 时读取需要 `READ_LOGS`，目标 API 35 起改用 `READ_DROPBOX_DATA`，还要满足 `PACKAGE_USAGE_STATS` 相关检查。读到的 `Entry` 用完必须关闭。

[`ActivityManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java) 只有在 system_server 自身 Crash 的特定路径上才等待 DropBox 后台线程最多两秒。普通应用要从这些实现推导出“异步 Crash 上报一定来得及”，依据并不充分。

#### Java 与 Native 的写入策略差异

Java 未捕获异常处理器可以尝试一次有大小限制的同步写入，但仍可能遇到 OOM、文件系统阻塞或递归异常。记录器应预先创建目录、限制文件数、避免 JSON 反射和大对象复制。无论写入成功与否，都要调用前一个默认处理器。

Native 信号处理函数只能使用异步信号安全操作。若方案需要压缩、符号化、锁或堆分配，就应放到独立转储进程或下次启动；Java 版本的“临时文件 + rename”代码不要直接移进信号处理函数。

Crash 文件属于应用私有诊断数据，我们同样要限制文件数量和占用空间，并执行加密与删除策略。存储满时保留事件摘要和丢弃计数，比无限写入直到影响用户数据更安全。

### ApplicationExitInfo 与应用采集的分工

API 30 起，`ActivityManager.getHistoricalProcessExitReasons()` 返回近期退出记录，时间从新到旧。历史记录数量有限。包名传 `null` 时会匹配调用方 UID 下的所有包，跨 UID 查询需要 `DUMP` 权限。用 `BIND_EXTERNAL_SERVICE` 绑定过的外部服务进程也可能出现在结果中。所以第一条记录未必就是主进程上次启动的结果。

Android 10（API 29）没有这组接口。应用只能依据已保存的启动标记、崩溃记录和其他可用线索判断。没有记录时保留未知状态。

#### reason 分类与 SafeMode 处理

我们先看 reason 的构成：`android-17.0.0_r1` 的 [`ApplicationExitInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java) 定义 17 个 `REASON_*` 常量，编号为 0～16。SafeMode 判定时要先做分类，再决定每个 reason 是否计入启动崩溃。

| 分类 | reason | SafeMode 处理 |
|---|---|---|
| 明确故障候选 | `REASON_CRASH`、`REASON_CRASH_NATIVE`、`REASON_ANR`、`REASON_INITIALIZATION_FAILURE` | 核对版本、进程、时间窗和未完成的启动标记，排除歧义并去重后再计数 |
| 默认不按启动崩溃处理 | `REASON_EXIT_SELF`、`REASON_USER_REQUESTED`、`REASON_USER_STOPPED`、`REASON_PACKAGE_UPDATED`、`REASON_PACKAGE_STATE_CHANGE`、`REASON_PERMISSION_CHANGE`、`REASON_FREEZER` | 不计入启动失败 |
| 资源或依赖变化 | `REASON_LOW_MEMORY`、`REASON_DEPENDENCY_DIED` | 单独统计，不直接触发代码降级 |
| 需要更多证据 | `REASON_UNKNOWN`、`REASON_SIGNALED`、`REASON_EXCESSIVE_RESOURCE_USAGE`、`REASON_OTHER` | 结合公开的退出状态 `status`、进程重要级 `importance`、现场记录 `trace` 和本地最小崩溃记录判断 |

`REASON_FREEZER` 从 API 33 起可用。API 34 才把包更新和包状态变化分为 `REASON_PACKAGE_UPDATED`、`REASON_PACKAGE_STATE_CHANGE`。API 30～33 上，更新应用或改变组件状态导致的退出也可能记作 `REASON_USER_REQUESTED`，所以这个 reason 未必是用户强停。`REASON_USER_STOPPED` 则指多用户设备上的用户被停止。

先用 `ActivityManager.isLowMemoryKillReportSupported()` 检查设备能否单独报告 LMK。不支持时，LMK 会表现为 `REASON_SIGNALED` 和 `getStatus() == OsConstants.SIGKILL`。反过来，单凭 `SIGKILL` 确认不了 LMK，也别把它算作 Native Crash。

`ApplicationExitInfo.getAnrInfo()` 从 API 37 起公开。源码中它标有 `@FlaggedApi(Flags.FLAG_INCLUDE_ANR_INFO)`。只有 `reason == REASON_ANR` 时才可能返回结构化 `AnrInfo`，其他原因返回 `null`。即使是 ANR，也要处理没有详情的情况。`getDescription()` 是面向人的不稳定文本，长期分类协议要以结构化字段为准。


#### 历史记录的容量与持久化时机

AOSP 的 [`AppExitInfoTracker.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java) 和系统资源默认值 [`config.xml`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/res/values/config.xml) 给出两个实现细节：

- 普通写盘请求按 `APP_EXIT_INFO_PERSIST_INTERVAL` 延迟 30 分钟调度，已有待执行任务时合并请求。要求立即持久化的路径可以提前调度；
- `config_app_exit_info_history_list_size` 默认为 16。系统按包名和 UID 找到对应的历史记录容器，超过容量时移除时间戳最早的记录。

这两个数字来自实现取值，公开 API 并未承诺。历史容量来自系统资源，厂商可以调整。查询读取的是已有记录，不必等满 30 分钟。若设备在写盘前重启，近期记录可能丢失，所以我们仍要保留自己的小型 launch marker（记录一次启动是否走到成功点）与最小崩溃记录。

`getTraceInputStream()` 同样允许为空。API 30 起可能返回 ANR trace，API 31 起 `REASON_CRASH_NATIVE` 可能返回 tombstone 的 protobuf 数据。底层 trace 使用全局环形缓冲，只保留有限的近期条目，可能被其他应用的新记录覆盖；该方法允许返回 `null`，读取时也可能抛出 `IOException`。

#### 退出记录与启动尝试的关联

要判断上一次启动是否失败，先保留那次启动的标记，再从退出历史里筛选候选。否则，同一进程几天前的故障也可能被算进这次启动。至少检查以下条件：

- `processName` 与本地启动标记一致；
- 退出时间戳位于启动开始之后、成功标记之前或允许的短窗口内；
- 本地版本和 `process_start_id` 与 `getProcessStateSummary()` 一致。取不到进程状态摘要时降低可信等级；
- 同一退出记录只匹配一次；
- 已经写入 `launch_success` 的运行期 Crash 不计作启动循环。

下面的 Kotlin 片段只筛选有进程摘要可核对的系统记录。`PreviousLaunch` 和 `ExitSample` 是应用自定义的数据类型。API 30 起，把 `ApplicationExitInfo` 中的字段映射到 `ExitSample`，其中 `processStartId` 由应用从已校验版本的摘要中解出。摘要缺失、解析失败或版本不符时传 `null`。

```kotlin
data class PreviousLaunch(
    val processName: String,
    val processStartId: String,
    val startedAtEpochMs: Long,
    val unfinished: Boolean,
)

data class ExitSample(
    val processName: String,
    val processStartId: String?,
    val timestamp: Long,
    val reason: Int,
)

fun startupExitCandidate(
    launch: PreviousLaunch?,
    exits: List<ExitSample>,
    startupWindowMs: Long,
): ExitSample? {
    if (launch == null || !launch.unfinished || launch.processStartId.isBlank()) return null
    if (launch.startedAtEpochMs < 0L || startupWindowMs < 0L) return null

    val exit = exits.singleOrNull {
        it.processName == launch.processName &&
            it.processStartId == launch.processStartId &&
            it.timestamp >= launch.startedAtEpochMs &&
            it.timestamp - launch.startedAtEpochMs <= startupWindowMs
    } ?: return null

    return when (exit.reason) {
        ApplicationExitInfo.REASON_CRASH,
        ApplicationExitInfo.REASON_CRASH_NATIVE,
        ApplicationExitInfo.REASON_ANR,
        ApplicationExitInfo.REASON_INITIALIZATION_FAILURE -> exit
        else -> null
    }
}
```

举个例子：同名进程接连启动了两次，两条记录都落在时间窗内。先按旧启动标记里的 `processStartId` 排除另一次启动。如果仍有多条匹配记录，就先不计数，别只挑出其中的 Crash。返回 `null` 也说明不了启动成功。摘要缺失时，还可以核对同一次未完成启动留下的本地 fatal 记录。

累加失败次数前，还要排除时钟异常、跨版本和已消费的记录。把匹配结果和 `launch_id` 一起持久化，同一次失败即使有系统记录和本地记录，也只计一次。首次安装、数据清理或写入中断都可能让启动标记缺失，缺少标记时按未知处理。


### 安全气囊（SafeMode）机制

这里的 SafeMode 是应用自己的 circuit breaker（熔断器）：检测到重复启动失败后，下一次启动先关闭可疑模块，阻止同一故障不断重演。它与 Android 系统安全模式无关，也救不了已经发生 fatal 的当前进程。

#### SafeMode 的状态机设计

SafeMode 至少需要区分正常、观察、受限和试运行状态。我们用下面这套可按产品调整的状态关系来表示：

<details>
<summary>恢复架构图 2 的 Mermaid 源码</summary>

```mermaid
stateDiagram-v2
  [*] --> Normal
  Normal --> Suspected: 一次相关启动失败
  Suspected --> Normal: 完整模式健康启动
  Suspected --> Safe: 同版本/进程重复失败
  Safe --> Probation: 版本更新或修复开关生效
  Probation --> Normal: 连续完整模式健康启动
  Probation --> Safe: 再次相关启动失败
  Safe --> Safe: 兜底模式继续可用
```

</details>

`Suspected` 避免一次偶发故障直接关闭大量功能；`Probation` 避免兜底页能启动就被误判为原问题已经修复。只有在完整模式或逐步恢复的模块集合下成功，才能消除对应失败计数。


#### 判定输入

一次失败要用于状态迁移，我们要求它同时回答四个问题：

1. 是否为同一版本、构建号和进程；
2. 是否发生在同一次未完成的 `launch_id`；
3. 是否属于同一个问题组（经过堆栈归一化后判断为同一根因）或同一个初始化模块；
4. 依据来自本地 fatal 最小崩溃记录、`ApplicationExitInfo`，还是二者互证。

阈值要按启动量、故障代价和误触发成本选择。阈值可以由远程配置更新，但启动时只能依赖已经校验并缓存到本地的配置。正在崩溃循环的设备常常拉取不到网络。本地保守默认值必须独立可用。

启动标记的写入位置要早于可选 SDK 和动态业务容器。应用默认不会在 Direct Boot（设备重启后、用户首次解锁前）运行。若某些组件需要在此时启动，只把解锁前必需的非敏感标记放进 device-protected storage。私人数据和其余记录应留在解锁后才可用的 credential-protected storage。读取租约时要区分这两个存储域。

#### 分级动作

我们按等级把适用依据和对应动作列在下表。

| 等级 | 适用证据 | 动作 |
|---|---|---|
| L1：模块隔离 | 问题组稳定指向某个可选模块 | 关闭该模块、实验或 SDK，保留主流程 |
| L2：页面降级 | 首页容器或关键页面连续失败 | 使用静态/轻量页面，保留登录、设置、反馈 |
| L3：修复入口 | 主进程初始化在最小依赖集内仍失败 | 只加载诊断、升级、反馈和安全重置能力 |

动作要有依赖图。关闭广告 SDK 后，由 ContentProvider 自动执行的初始化、后台任务和数据上报适配器也要停止；只隐藏入口却继续初始化，启动故障并不会减少。

“清理数据”不宜作为默认恢复动作。数据库、登录态和用户文件可能没有问题，整库删除会把稳定性故障扩大为数据丢失。若某个缓存已由校验和、版本号或复现记录确认损坏，只清理该缓存，并记录清理原因。

#### 退出与防振荡

版本更新、已签名的修复配置生效或问题模块被关闭后，可以从 SafeMode 转入试运行。我们每次只恢复一组依赖，失败就退回上一个可用状态。只有试运行满足健康启动条件才恢复正常模式。

需要额外限制：

- 同一设备的状态切换设置最短间隔，避免每次启动在正常与受限之间抖动；
- SafeMode 自身只依赖平台和小型本地存储，避开可疑的数据库或动态容器；
- 记录 `safe_mode_enter`、禁用模块、可信等级和退出原因，但不把兜底模式的成功算作完整模式成功；
- 版本升级后保留上一版本的失败摘要用于分析，同时清空不再适用的 SafeMode 失败计数。

#### 启动租约与失败判断

启动租约（`LaunchLease`）是一份带版本、进程和阶段的短记录，用来说明某次启动进行到了哪里。

一个残留的启动标记只说明没有读到上一次成功的记录。用户强停、LMK、设备重启、覆盖安装、并发进程写入和文件提交中断都可能留下相同状态，单凭它认定 Crash 依据不足。我们把 SafeMode 的数据按下面三类分开：

| 数据 | 回答的问题 | 保存边界 |
|---|---|---|
| `LaunchLease`（启动租约） | 上一次启动走到了哪个阶段 | 按版本、进程和入口隔离 |
| `FailureOccurrence`（一次失败证据） | 哪个退出证据能与该启动关联 | 有数量、时间和隐私上限 |
| `DegradationPlan`（降级计划） | 下次启动跳过哪些模块 | 按模块、页面、进程和版本限定 |

例如，可以把一次启动的阶段记为 `LAUNCHING → PROCESS_READY → INTERACTIVE → PROBATION → HEALTHY`。这是应用自定义的进度记录，和上面跨多次启动的 SafeMode 状态分开保存。先读取旧租约，再写入这次启动的 `launchId`，否则就丢了上次启动的阶段和时间窗。

租约至少保存 schema 版本、`versionCode`、安装时间、进程角色、随机 `launchId`、`process_start_id`、大致启动入口、系统日历时间、`elapsedRealtime`、boot sequence（本次开机的标识）、阶段和 plan ID（降级计划标识）。不要保存 URL、账号或 Intent 参数。

`ApplicationExitInfo.getTimestamp()` 使用系统日历时间，`elapsedRealtime()` 只适合同一次开机内计算时长，两者不可直接相减。开机标识变化、`elapsedRealtime` 倒退或系统日历时间偏移异常时，应降低置信度并停止累加失败次数。

即使用 `AtomicFile` 替换租约，同一文件的读写也要串行。多进程应使用 `lease-main`、`lease-push`、`lease-web` 等独立文件，再指定一个汇总进程统一处理。格式还要有版本、长度上限、校验和与损坏文件隔离，读不到时按保守默认值运行。

<!-- gracker-diagram: a208-20-launch-lease -->
![先读取上次启动的租约，再记录这次启动的标识](../../assets/diagrams/ch20/a208-20-launch-lease.png)

图：若先覆盖旧文件就会丢失上次启动的阶段；wall clock、elapsedRealtime 和开机标识分别保存，多进程各写独立租约。

#### 两阶段记录核对

我们把 SafeMode 决策分成快速路径和补全路径：

1. **快速路径**只读取此前已经确认的本地失败样本，在可选 SDK、插件和 WebView 预热之前选择计划。单独残留的 `LAUNCHING` 只允许触发低风险动作，例如推迟非必要预热。
2. **补全路径**在 API 30 及以上设备启动应用后查询 `ApplicationExitInfo`，按进程、时间窗、版本、旧租约阶段、本地 fatal 最小记录和已消费标识关联上次退出。先筛选进程、时间等元数据，再在后台限量读取 trace；trace 为空时，ANR 或 Native Crash 也仍可能存在。

退出原因要分类处理：`REASON_CRASH`、`REASON_CRASH_NATIVE`、启动窗口内的 `REASON_ANR` 和 `REASON_INITIALIZATION_FAILURE` 在完成关联后可参与 crash loop（连续启动崩溃）判断。`REASON_LOW_MEMORY` 与过量资源进入资源保护。用户停止、包更新、权限变化和主动退出默认不增加 Crash 计数。`SIGKILL` 也不自动解释为 LMK。

`ActivityManager.setProcessStateSummary()` 可附带最多 128 字节的关联摘要，适合保存格式版本、构建标识、`process_start_id`、`launchId` 短哈希（由完整标识计算出的定长摘要）、进程角色、阶段和 plan ID。只在关键阶段更新，里面别写敏感数据。

#### 多进程、版本和恢复计划

每个进程独立持有租约，只有指定的汇总进程能更新失败样本与计划。独立服务或推送进程死亡时，默认只隔离对应功能；进程仍存活时，其他进程仅凭租约年龄判定它已经失败，依据也不够。

我们建议用下面的键组织有界历史：

```text
installationEpoch / versionCode / processRole / startupRoute / signature
```

新版本不直接沿用旧版本那组历史记录作决策，但可以保留诊断摘要。经审核后，可以让共用同一 Native 库或配置的版本继承特定计划。恢复时一次只启用一组依赖，并设置两次尝试之间的冷却时间、最长持续时间、最大尝试次数和单独的进入/退出条件，避免在完整模式与受限模式之间来回切换。

计划应表示为 `moduleId + action + scope + reason + expiry`。图片预热、动态插件、推荐和数据分析上报等可选能力可以延迟或关闭。数据库强制迁移、身份认证和支付校验仍要走完。WebView renderer（渲染进程）退出属于页面级恢复，不直接增加宿主主进程的连续启动崩溃计数。


#### SafeMode 验证组合

测试应覆盖状态与记录的组合，只测计数器是不够的：

- Java Crash、Native Crash、启动 ANR、LMK、用户停止在各租约阶段的分类；
- 系统日历时间前后跳、设备重启、覆盖安装、升级与回退版本；
- 同名进程多条退出记录、重复消费和候选歧义；
- 租约为空、截断、未知数据结构版本和校验失败；
- 多进程并发启动、汇总进程中断和计划传播；
- 观察期成功、复发、过期和用户主动尝试正常启动；
- WebView 渲染进程反复退出只触发页面计划；
- 故障注入后系统 tombstone、退出历史和本地最小崩溃记录仍可关联。

指标至少包括 SafeMode 进入率、候选记录经系统记录确认的比例、退出记录成功匹配或存在多个候选的比例、普通与降级启动的交互成功率、计划误触发率和重复进入率。兜底模式启动成功不计作完整模式恢复。

### 降级策略：功能、页面与进程

#### 在明确的层级捕获异常

降级适合“处理异常的那一层有替代结果”的场景，例如远程配置解析失败后使用已验证缓存、图片编辑器初始化失败后隐藏编辑入口、页面数据组合失败后显示局部错误态。

不要在任意层用 `catch (Throwable)` 继续运行。`OutOfMemoryError`、`LinkageError`、VM 错误和协程取消都可能表示当前操作已不具备恢复条件。在协程这一层捕获 `CancellationException` 后要继续抛出；普通业务错误应转换成有类型的失败结果，由页面决定重试或降级。

#### 功能降级

功能开关至少要有这些属性：

- 启动前可读，并带 schema/version；
- 本地默认值能在离线时生效；
- 远程值经过签名或可信通道校验；
- 开关依赖与互斥关系可验证；
- 每次命中记录版本和原因；
- 关闭动作可重复执行，不依赖模块已经初始化成功。

服务端兼容也属于功能降级。客户端新字段或新协议出现问题时，服务端按版本回退响应，常常比等待新包更快，也不会引入端侧动态代码风险。

#### 页面降级与兜底页

页面降级要在导航或页面状态切换处处理。兜底页保持依赖小：不加载广告、运行时加载页面或业务的动态容器、WebView、复杂图片管线和非必要分析 SDK。它至少提供可理解的错误说明、有限次数的重试、更新入口和反馈入口。

Compose 页面也要在协程和状态层把可恢复的数据加载异常转成错误状态。不要指望在外围包一层 `try/catch`，就能让出错的组合过程继续生成 UI。组合期间的编程错误仍可能导致进程 Crash。

#### WebView renderer 退出

系统 WebView renderer 由 WebView 提供方管理，不同于应用在 manifest 中声明的 `:web` 进程；应用在该渲染进程内安装不了自己的 Crash 处理器。API 26 起，[`WebViewClient.onRenderProcessGone()`](https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail)) 通知宿主清理受影响的 WebView。

下面是 `WebViewClient` 的回调片段，假设回调在创建该 WebView 的线程执行。上报、实例登记、重试预算和兜底页由应用实现，诊断上报别阻塞或打断清理。

```kotlin
override fun onRenderProcessGone(
    view: WebView,
    detail: RenderProcessGoneDetail,
): Boolean {
    rendererExitReporter.record(
        didCrash = detail.didCrash(),
        priorityAtExit = detail.rendererPriorityAtExit(),
    )

    (view.parent as? ViewGroup)?.removeView(view)
    webViewRegistry.remove(view)
    view.destroy()

    showRendererFallback(allowRetry = retryBudget.tryAcquire())
    return true
}
```

一个渲染进程可能服务多个 WebView。系统会为每个受影响的实例分别调用回调，每次只清理传入的实例，不推断其他实例是否受影响。从视图层级移除它，清掉 Activity、Fragment、适配器和注册表里的引用，再在创建它的线程上调用 `destroy()`。销毁之后，这个实例的任何方法都不要再调用。

返回 `true` 表示宿主已处理这次退出。默认实现返回 `false`。如果没有处理，渲染进程崩溃会导致宿主崩溃；渲染进程被系统结束时，宿主也会被系统结束。

`didCrash() == false` 表示渲染进程被系统结束，常见背景是内存压力。仅凭该布尔值还断言不了 OOM。`rendererPriorityAtExit()` 是进程退出时的优先级，可能高于单个 WebView 请求的优先级。恢复策略要限制重建次数。持续内存压力下立即创建同样的 WebView，容易形成反复重建。[20.5 OOM、进程资源治理与 WebView Renderer 恢复](05-oom-webview-renderer-recovery.md) 专门讨论 WebView renderer OOM 恢复。

<!-- gracker-diagram: a208-22-webview-recovery -->
![WebView renderer 退出是逐实例的页面恢复](../../assets/diagrams/ch20/a208-22-webview-recovery.png)

图：共享 renderer 的多个 WebView 会各收到回调；旧实例不可复用，返回 true 表示宿主已处理，false 可连带宿主终止。

### 分阶段发布、版本恢复与热修复

异常架构要让每条记录都能关联版本、构建号、渠道、发布轨道（例如 Google Play 的 production 正式发布、open testing 开放测试）、设备/API、ABI、功能开关版本和实验组。缺了这些字段，服务端只看得到故障增加，判断不出该暂停向哪组用户发布。

#### 分阶段发布规则

分阶段发布判断应使用 [20.1 应用稳定性度量、聚合与归因](01-stability-metrics-aggregation-attribution.md) 定义的相同统计规则和问题组判定依据。常见动作包括：

- 暂停提高新版本的发布比例，保留当前样本继续判断故障来源；
- 只把服务端配置或实验恢复到变更前的状态；
- 停止向特定设备、API 或 ABI 发布新版本；
- 通过 Google Play 发布更高 `versionCode` 的修复构建。需要恢复旧逻辑时，用已验证源码重建并提高版本号；
- 启用已随 APK 交付的本地降级实现。

Google Play 的分阶段发布只适用于更新，不适用于首次发布。暂停后，Google Play 不再向其他用户分发这次更新，已更新的设备不会自动回退。要给这些设备恢复旧逻辑，通常需要用更高的 `versionCode` 发布修复包。发布期间可用 SafeMode 和服务端开关保护已经更新的用户。见[版本号与降级保护](https://developer.android.com/studio/publish/versioning)和[分阶段发布说明](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en)。


#### 热修复的分发渠道与安全限制

热修复指不等用户安装完整新版本，就调整已发布应用的行为。对 Google Play 分发的应用，[Device and Network Abuse 政策](https://support.google.com/googleplay/android-developer/answer/16559646) 有两条限制：应用不得绕过 Google Play 的更新机制修改、替换或更新自身。应用和集成的 SDK 也不得从 Google Play 以外的来源下载 dex、JAR、`.so` 等可执行代码。

政策列出的例外是运行在虚拟机或解释器中、通过它们间接访问 Android API 的代码，例如 WebView 中的 JavaScript。运行时加载的解释型代码仍不得让应用或 SDK 违反 Google Play 政策。

因此，Play 应用的在线恢复手段我们优先选这几种：

- 关闭已经随包交付的功能；
- 把服务端协议、配置和实验恢复到变更前的状态；
- 切换随包交付的备用实现；
- 使用 Play 的更新机制发布新构建。

企业内部分发或其他商店有各自政策，补丁签名、目标版本约束、类加载范围、Native ABI、恢复路径和审计记录同样省不掉。任何补丁都要使用与目标构建完全匹配的 mapping、Native 符号和依赖集合进行验证。

### 多进程异常隔离

每个应用进程都有自己的 `Application`、默认未捕获异常处理器、协程全局入口和内存空间。我们只在主进程安装捕获器，会漏掉播放器、下载、推送和自有 `:web` 进程。

#### 按进程分配职责

我们按进程列出记录与恢复职责：

| 进程 | 记录与恢复职责 |
|---|---|
| 主进程 | 管理启动状态、SafeMode、页面降级和汇总上报 |
| 远程业务进程 | 独立写入最小崩溃记录；由主进程决定是否重启或关闭功能 |
| 自有 `:web` / `:h5` 进程 | 按普通应用进程处理；不要与系统 WebView 渲染进程混淆 |
| 上传进程 | 只扫描已经完整写入的记录并上传，不能依赖主进程内存对象 |

每个文件名带进程名哈希摘要、进程标识 pid 和只增不减的序号。各进程写自己的目录或文件，主进程只在下一次正常阶段汇总，避免 Crash 时争抢跨进程锁。

远程进程死亡可通过 Binder death（对端进程死亡通知）或业务连接回调感知，但“连接断开”未必是 Crash。我们要结合 `ApplicationExitInfo`、本地最小崩溃记录和服务端记录分类。自动重启采用指数退避，即每次失败后逐步延长等待时间，并设置次数上限。持续重启后关闭对应功能，让用户可以回到主流程。


### 上线前检查

1. Java 自定义处理器是否无条件调用替换前的默认处理器；
2. Native 信号处理函数是否只使用异步信号安全能力，并处理重入和旧处理函数；
3. 最小崩溃记录是否有大小、数量、隐私和校验限制；
4. 启动标记缺失是否被错误计为启动失败；
5. `ApplicationExitInfo` 是否按进程、时间和未完成的启动尝试关联，而非扫描到任意 Crash 就触发；
6. `REASON_LOW_MEMORY`、用户强停、包更新和权限变化是否排除在代码 Crash 计数之外；
7. SafeMode 是否有 Suspected、Probation、退出和防振荡规则；
8. 兜底页是否避开原故障模块，数据清理是否限制到已证实损坏的对象；
9. 每个应用进程是否独立安装捕获入口，系统 WebView 渲染进程是否走 `onRenderProcessGone()`；
10. 暂停分阶段发布、恢复服务端配置、发布 Play 新包和保护已安装设备是否各有负责人；
11. Google Play 应用是否避免从 Play 之外下载 dex、JAR 或 Native 可执行代码；
12. 协程取消、可恢复业务错误和进程级 Crash 是否进入不同指标。

捕获数量说明不了异常处理架构是否可靠。当前进程不可恢复时，能否把少量可信记录带到下一次启动、用受控降级阻止同一故障反复出现，才是要检验的部分。

## 小结

排查 Java Crash，我们先用原始 `Throwable` 和对应构建的映射文件定位报错，再看异常有没有走到平台终止逻辑。怀疑锁竞争时，用同一份 ART dump 找等待关系，用时间线核对持续时间。到了下次启动，还要把退出记录和那次启动的标记对上，才能决定是否需要跳过某个模块。

## 参考资料

- [Android 17 `RuntimeInit.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java)
- [Android 17 `ActivityManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityManager.java)
- [Android 17 `ApplicationExitInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java)
- [Android 17 `AppExitInfoTracker.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java)
- [Android 17 `config.xml` 默认资源](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/res/values/config.xml)
- [Android 17 `AtomicFile.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/util/AtomicFile.java)
- [Android 17 `DropBoxManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/DropBoxManagerService.java)
- [Android 17 `ActivityManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java)
- [`ApplicationExitInfo` API](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [`ActivityManager.setProcessStateSummary()` API](https://developer.android.com/reference/android/app/ActivityManager#setProcessStateSummary(byte%5B%5D))
- [`WebViewClient.onRenderProcessGone()` API](https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail))
- [`RenderProcessGoneDetail` API](https://developer.android.com/reference/android/webkit/RenderProcessGoneDetail)
- [Kotlin 协程异常处理](https://kotlinlang.org/docs/exception-handling.html)
- [kotlinx.coroutines 1.11.0 Android 模块](https://github.com/Kotlin/kotlinx.coroutines/tree/1.11.0/ui/kotlinx-coroutines-android)
- [Google Play Device and Network Abuse 政策](https://support.google.com/googleplay/android-developer/answer/16559646)
- [signal-safety(7)：async-signal-safe 函数集合](https://man7.org/linux/man-pages/man7/signal-safety.7.html)
- [AndroidX RecyclerView 的位置与失效条件](https://developer.android.com/reference/androidx/recyclerview/widget/RecyclerView.ViewHolder) · [Fragment 事务与状态丢失](https://developer.android.com/reference/androidx/fragment/app/FragmentTransaction) · [Lifecycle 2.4.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.4.0)
- [kotlinx.coroutines 1.11.0 的 `launch` 和 `async`](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/Builders.common.kt) · [`supervisorScope`](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/Supervisor.kt) · [`runCatching`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/run-catching.html)
- Android 17 [`ThreadPoolExecutor`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/util/concurrent/ThreadPoolExecutor.java) · [`FutureTask`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/util/concurrent/FutureTask.java) · [ART 线程标识](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.h)
- [`AtomicFile` 写入契约](https://developer.android.com/reference/android/util/AtomicFile) · [`WebView.destroy()`](<https://developer.android.com/reference/android/webkit/WebView#destroy()>)
- [`nativePollOnce` 与 ANR 取证](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs#nativepollonce) · [Direct Boot 存储域](https://developer.android.com/privacy-and-security/direct-boot)
