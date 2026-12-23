---
title: ANR 与 Kernel Trace 联合诊断
chapter: '9.2'
section: '9.2'
status: finalized
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-18'
last_source_verified_at: '2026-12-18'
verification_scope_note: '2026-12-18 核对 ANR 计时、转储范围、ART 锁标识、应用回捞与预警、Profiling 触发器、CPU/PSI、调度、Binder、块事件及 Android vitals。两个 Kotlin 示例补齐导入和必要的函数外壳后用 API 37 SDK 编译。Perfetto SQL 在公开历史 trace 上执行，包含未闭合状态回归；该样本无匹配块事件。配置按 r1 schema 编码，Binder 顶层模块取自 r1，传递依赖来自主机 Perfetto v58.2。未做设备采集、触发器实测或开销测量。'
last_rework_at: '2026-12-18T13:41:56+08:00'
last_body_apply_at: '2026-12-08T19:22:37+08:00'
last_verified_against: "AOSP android-17.0.0_r1；Android Common Kernel android17-6.18-2026-06_r6；Android Developers ANR、ActivityManager、ApplicationExitInfo、AnrWarningResult 与 Profiling，Google Play Console Help Android vitals（2026-12-18）；Android SDK Platform 37.0 r02、Perfetto v58.2 与 r1 Binder 顶层模块"
last_idle_audit_at: '2026-09-02T10:46:17+08:00'
confidence: medium
sources:
- type: blog
  path: Personal-Knowlodge/source/Android-ANR-02-How-to-analysis-ANR.md
- type: blog
  path: Personal-Knowlodge/source/Android-ANR-03-ANR-Case-Share.md
- type: blog
  path: Personal-Knowlodge/source/2026-03-06_wechat_ANR-分类以及分析流程.md
- type: official
  path: developer.android.com/topic/performance/anrs
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/9844486?hl=en
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int)
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: research
  path: DeepResearch/Android 17 ProfilingManager 新触发器概.md
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingResult.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/TimeoutRecord.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/anr/AnrLatencyTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/StackTracesDumpHelper.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_MessageQueue.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/libutils/Looper.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/client/debuggerd_client.cpp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java
- type: aosp
  path: frameworks/base/core/java/com/android/internal/os/ProcessCpuTracker.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/ResourcePressureUtil.java
- type: research
  path: DeepResearch/2026-06-03-anr-monitoring-ftrace.md
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/AnrHelper.java
- type: aosp
  path: frameworks/base/core/java/android/os/Trace.java
- type: aosp
  path: frameworks/native/cmds/atrace/atrace.cpp
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/futex/waitwake.c
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/SystemClock.java#43
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Looper.java#283
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/IPCThreadState.cpp#948
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Build.java#1648
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessRecord.java#859
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/page_alloc.c#4709
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/vmscan.c#6852
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/init/Kconfig#868
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/scheduler/sched-util-clamp.rst#15
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/fair.c#8044
- type: aosp
  path: external/perfetto/src/traced/
- type: research
  path: intake/research-feeds/2026-04-02-19-ch09-anr-helper-aosp-pipeline.md
- type: research
  path: intake/research-feeds/2026-04-02-19-ch09-profiling-manager-anr-trigger.md
- type: research
  path: intake/research-feeds/2026-04-01-07-ch09-binder-anr-android15-16-17.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/utils/AnrTimer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_utils_AnrTimer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/monitor_android.cc
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/memory.c
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/psi.c
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/binder_tracker.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/common/thread_state_tracker.cc
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/block/blk-mq.c
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo.AnrInfo
- type: official
  path: https://developer.android.com/reference/android/app/AnrWarningResult
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingResult
tags:
  - anr
  - traces
  - perfetto
  - analysis
  - cpu-usage
  - processcputracker
  - psi
  - ftrace
related_chapters:
- '9.1'
- '9.3'
- '9.4'
- '1.9'
- '2.3'
- '26.13'
- '14.6'
- '26.2'
consolidated_from:
- src/part2-performance/ch09-anr/13-anr-log-cpu-analysis-methodology.md
- src/part2-performance/ch09-anr/03-anr-analysis.md
- src/part2-performance/ch09-anr/07-anr-kernel-trace-joint-diagnosis.md
last_consolidated_at: '2026-08-24'
---

# ANR 与 Kernel Trace 联合诊断

排查 ANR 时，我们先分清两个问题：抓栈那一刻线程停在哪里，在响应期限内它又把时间花在了哪里。ANR trace（线程转储）能回答前一个问题。要回答后一个，还要把线程栈和同一时间窗内的调度、锁、Binder、I/O 及内存回收记录对上。

> 源码基线：AOSP `android-17.0.0_r1`；Android Common Kernel `android17-6.18-2026-06_r6`。下文的文件布局、采集顺序和计时规则以这两个版本为准，旧版本和厂商构建要按设备核对。

## 现场保护、线程栈与责任链

### 先建立证据模型

系统判定 ANR，说明的是某项关键响应超过了期限。至于是哪段代码耽误了响应、抓栈时线程还在不在执行它，我们得把不同时间点、不同系统层级的记录对起来看，才能还原这段时间里发生的事。

旧设备上还可能见到名为 `traces.txt` 的文件；`StackTracesDumpHelper` 则在 `/data/anr/` 下创建以 `anr_` 开头的文件。下文统一用“ANR trace”称呼这些 thread dump（线程转储）文件。

一份可靠结论通常要回答五个问题：

1. **哪个检测器判定了超时**：输入、广播、Service、ContentProvider、Job 等类型的期限和触发点不同。
2. **目标进程在采样时停在哪里**：ANR trace 提供线程栈、锁等待和部分进程状态。
3. **主线程在期限内经历了什么**：Perfetto、系统事件和业务埋点提供连续时间线。
4. **系统当时能否及时调度它**：一段代码的 wall time（从开始到结束的实际耗时）包括线程在 CPU 上运行、等待调度和阻塞的时间。CPU 频率、内存和 I/O 压力也会影响这段耗时。
5. **采集晚了多久、缺了哪些进程**：采样延迟和 dump 范围决定结论能有多大把握。

写报告时，我们先记下 `nativePollOnce`、高 Load、某个线程的 `D` 状态这类现象，再对照调用链、时间线和资源记录，说明哪些解释有依据、哪些可以排除；这些现象本身定不了根因，材料齐了再判断问题出在哪里。

### ANR trace 是怎样生成的

ANR 文件由 `system_server` 创建并组织，Java 转储走的仍是 `SIGQUIT`：`Debug.dumpJavaBacktraceToFileTimeout()` 经 JNI 选择 `kDebuggerdJavaBacktrace`，再由 `debuggerd_client` 向目标进程发送 `SIGQUIT`，请求 ART 转储。输出通过 tombstoned（负责进程转储的系统组件）的 intercept FD（拦截输出文件描述符）和管道汇入系统指定的文件；native backtrace 路径则使用 `BIONIC_SIGNAL_DEBUGGER`。文件怎么组织、信号怎么触发，是两件事，我们分开看。[JNI：android_os_Debug.cpp L616–624](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp#616)；[client：debuggerd_client.cpp L117–128、L166–203、L234–250](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/client/debuggerd_client.cpp#234)

`ProcessErrorStateRecord` 里还有一处直接调用 `Process.sendSignal(pid, Process.SIGNAL_QUIT)`，它只在没有 trace 文件时降级使用，和 Java 转储主路径里由 `debuggerd_client` 发出的信号是两处调用。[源码：ProcessErrorStateRecord.java L656–668](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#656)

`StackTracesDumpHelper` 给正式多进程 dump 的默认共享预算是 20 秒，native dump 默认上限 2 秒，两者都会乘以 HW timeout multiplier（硬件超时倍数）。我们读这笔预算时，要把它和整条 ANR 处理的总时间分开：early dump 的 Java 转储另有默认 10 秒的预算，也乘以同一倍数。正式循环等待并复制临时文件会消耗共享预算，Java 转储失败后补抓 native 栈还可能额外耗时，CPU/DropBox 等处理也在预算之外。正常完成时，文件里的主要区段依次是：

- `Subject`、可用的超时计时信息、额外诊断头和 CriticalEventLog；
- 目标进程第一段线程栈，可能复制自 early dump；
- 紧接首段追加的 `AnrLatencyTracker` 延迟数组 `DurationsV5`；
- `firstPids` 中其余优先采集进程的线程栈；
- 条件允许时的 `nativePids`；
- `ProcessCpuTracker` 根据 CPU 活动选出的 `extraPids`。

`firstPidEnd` 在追加 `DurationsV5` 之前记录，应用侧保存的 ANR 子集到这里就结束了，这份延迟数组不在其中。[源码：StackTracesDumpHelper.java L298–358](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/StackTracesDumpHelper.java#298)

所以拿到文件后，我们要逐段确认：文件头之后未必紧跟 PID 段；超时、进程退出、权限问题或整轮预算耗尽，都可能留下失败标记或截断结果。读到文件结尾还不算完，每个候选进程是否都成功完成了 dump，也要逐个核对。

<!-- gracker-diagram: ch09-02-02-modern-dump-path -->
![现代 ANR 文件由系统组织转储](../../assets/diagrams/ch09/ch09-02-02-modern-dump-path.png)

图：正式循环有共享预算，early dump 与 fallback 另有成本；文件存在，也说明不了全部候选进程都抓取成功。

#### dump 的进程范围

`ProcessErrorStateRecord.appNotResponding()` 会构造三组候选：

- `firstPids` 以 ANR 目标进程开头，还可以包含其 parent（父进程）、`system_server`、系统标为 persistent（常驻）的进程，以及服务状态被标为 `treatLikeActivity` 的进程（源码注释把它视作可能的输入法）；
- `lastPids` 收集剩余的 LRU（最近最少使用顺序） Java 进程，随后由 `ProcessCpuTracker` 根据短时采样中的 CPU 活动挑选额外进程；
- `nativePids` 从 `NATIVE_STACKS_OF_INTEREST` 中选。只有目标属于系统应用或 system_ext 应用、ANR 非静默且未启用 `onlyDumpSelf`，才按整份清单查 PID。其他情况下只查与目标进程名相同的清单项。[源码：native 进程筛选](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#592)

进程出现在文件里，只能说明它被选中采集。要判断它是不是 Binder 对端，还要核对事务 flow（因果连线）、双方调用栈、transaction log 或对端业务日志。

静默后台 ANR 或启用 `onlyDumpSelf` 时，`firstPids` 只列目标进程，也不再从 LRU 列表中挑选其他 Java 进程。什么时候会走到 `onlyDumpSelf`，我们看 `AnrHelper` 在开始消费记录时检查的两个条件：从创建 `AnrRecord` 到此时超过 10 秒，或此时开机 uptime 不足 10 分钟，任一满足就启用。两项都按 `uptimeMillis()` 计时，不计深度休眠；前一项 `reportLatency` 也不包括创建记录之前的耗时。[源码：AnrHelper.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrHelper.java#235)

#### 应用能回捞到哪一段

`AppExitInfoTracker` 保存 ANR trace 时，只复制从文件开头到目标进程第一段结束位置的区间，再压缩。应用经 `ApplicationExitInfo.getTraceInputStream()` 读到的就是这个子集：首段之后的 `DurationsV5`、后续的 `system_server`、native daemon（原生守护进程）和额外热点进程的线程栈，都在子集之外。文件也可能已被覆盖、清理或没有保存成功，所以 API 允许返回 `null`。需要完整延迟数组或跨进程栈时，我们去查 bugreport，或者用有权限的方式拿原始 ANR 文件。[源码：ProcessErrorStateRecord.java L660–668、AppExitInfoTracker.java L1163–1200](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java#1163)

<!-- gracker-diagram: ch09-02-04-exit-trace-subset -->
![历史退出 API 只拿到第一目标段的子集](../../assets/diagrams/ch09/ch09-02-04-exit-trace-subset.png)

图：这是文件区间示意；保存失败、清理或覆盖会导致 getTraceInputStream 返回 null。

### 阅读 ANR trace

#### 从文件头部定位问题

拿到文件先看头部。我们把 `Subject`、`Reason`、`Timeout`、进程名、PID、时间戳和触发组件记下来：输入分发与广播超时即使留下相似的主线程栈，分析窗口和责任链也不同。

有 `TimeoutStart` 时，我们先用它定位定时器的起点。它和 `Timeout` 都以毫秒计，前者是 uptime 时间戳，后者是到期通知时已经过的时长，包含可能的延期。若要找检测器记录的触发时刻，优先查完整文件的 `DurationsV5` 首值或系统侧的 `TimeoutRecord`。两者都拿不到，就结合 bugreport 和业务起点划出一个带误差范围的窗口。`am_anr` 适合用来认出同一次事件，触发时刻则要靠前面这两处记录。

头部读完，接着确认文件是否完整：

- 目标 PID 的 `----- pid ... at ... -----` 与 `----- end ... -----` 是否成对；
- 是否出现 dump timeout、process exited、copy failed 等错误；
- 目标进程是不是第一段；
- 多个进程段落是否属于同一次 ANR，避免把追加内容或相邻事件误合并成一组。

#### 主线程栈与采样瞬间

下面的片段展示 Looper 在采样时在 epoll 中等待事件的情形。线程号和调度计数只用来说明字段位置：

```text
"main" prio=5 tid=1 Native
  | sysTid=5991 nice=-10 cgrp=default sched=0/0
  | state=S schedstat=( 807053249 267562324 1494 )
  native: #00 pc ... libc.so (__epoll_pwait+...)
  native: #01 pc ... libutils.so (Looper::pollInner+...)
  native: #02 pc ... libutils.so (Looper::pollOnce+...)
  at android.os.MessageQueue.nativePollOnce(Native method)
  at android.os.MessageQueue.next(MessageQueue.java:...)
  at android.os.Looper.loopOnce(Looper.java:...)
  at android.os.Looper.loop(Looper.java:...)
  at android.app.ActivityThread.main(ActivityThread.java:...)
```

这份栈只说明采样时主线程正在等事件；消息队列是不是空的，要回到时间线上看。超时窗口里发生过什么，也在同一条时间线上：上一条消息可能刚刚执行完，ANR 检测器等的也可能是窗口焦点、广播的异步完成信号、Service 工作或另一个进程。所以我们要到 Perfetto 里找到采样点，再向前看完整的超时窗口。

判断等待要读完整的 native 栈，单看 `nativePollOnce` 这个帧名还不够：它经 `NativeMessageQueue::pollOnce()` 调用 `Looper::pollOnce()`；`Looper::pollInner()` 除了进入 `epoll_wait()`，还会执行 native 消息和文件描述符事件的回调。上例的 epoll 等待帧支持“采样时在等待事件”；若栈落在回调内部，我们就要继续检查回调里的工作，并结合同一时间的 `thread_state` 区分执行、等待和未获调度。[JNI：android_os_MessageQueue.cpp L123–135、L223–227](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_MessageQueue.cpp#123)；[Looper.cpp L244–251、L316–384](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/libutils/Looper.cpp#316)

反过来，主线程停在业务方法里，我们看到的同样是采样瞬间的一幕。要认定责任，还要知道这次调用何时进入、持续多久、是否覆盖了对应 ANR 的期限。

#### 区分三类“状态”

同一线程段落里可能同时出现 ART 状态、Linux 调度状态和 Java 栈语义：

| 证据 | 示例 | 可得出的结论 |
|---|---|---|
| ART 线程状态 | `Blocked`、`Waiting`、`TimedWaiting`、`Native`、`Runnable` | ART 维护的运行时状态；它与 Linux 是否正在使用 CPU 是不同维度 |
| Linux 状态 | `state=R/S/D` | 内核在采样点看到的 task state（任务状态） |
| Java/native 栈 | `Object.wait`、`futex_wait`、`nativePollOnce` | 当前调用路径或正在使用的等待机制 |

ART 状态 `Native` 表示线程正在原生代码中；至于有没有在消耗 CPU，我们要回到调度轨迹上确认——主线程在 epoll 中等待消息时，显示的同样是 `Native`。`sCount` 度量的是当前挂起的 suspend count（暂停请求计数）；线程历史上被 GC 或调试器暂停过几次，这个字段并不记录。

6.18 内核通常把 `TASK_UNINTERRUPTIBLE` 显示为 `D`。I/O、direct reclaim（申请内存的线程同步尝试回收内存页）、驱动 completion 和内核锁等待都可能出现这个标记。还有一个容易漏掉的细节：`__task_state_index()` 也把 `TASK_FROZEN` 和 `TASK_RTLOCK_WAIT` 映射为 `D`。非抢占切换时，`sched_switch` 用的正是这套映射。[任务状态映射](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/sched.h#1743)；[切出状态编码](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h#193)

普通 futex（快速用户态互斥锁）等待在该内核源码中设置为 `TASK_INTERRUPTIBLE|TASK_FREEZABLE`，通常按 `S` 等待分析。所以要把 D-state 归到用户态锁头上，光有 `futex_wait` 还不够。

Freezer 还有独立的 `TASK_FROZEN` 状态；cgroup v2 通过 `cgroup.freeze` 请求冻结，并在完成后将 `cgroup.events` 中的 `frozen` 更新为 `1`。冻结控制状态、freeze/unfreeze 事件和调度轨迹三者能够相互对应时，我们才把停顿归给 freezer。

<a id="沿锁地址建立等待图"></a>

#### 沿持锁线程建立等待图

下面是简化的 Java monitor（`synchronized` 使用的对象锁）争用示例。先看 `held by thread` 指向谁，再去同一进程的转储里找对应的 ART `tid`：

```text
"main" prio=5 tid=1 Blocked
  at com.example.cache.DiskCache.read(DiskCache.kt:84)
  - waiting to lock <0x0e57c91f> (a java.lang.Object)
    held by thread 89

"CacheWriter" prio=5 tid=89 Native
  at java.io.FileDescriptor.sync(Native method)
  at com.example.cache.DiskCache.flush(DiskCache.kt:146)
  - locked <0x0e57c91f> (a java.lang.Object)
```

`held by thread 89` 指向 `CacheWriter`。它的 `locked` 行与主线程的 `waiting to lock` 行都打印了 `<0x0e57c91f>` 和 `java.lang.Object`，栈上还能看到 `FileDescriptor.sync()`。这些信息支持一条等待边：主线程在等 `CacheWriter` 持有的锁，采样时持锁线程正在同步写盘。

`<0x0e57c91f>` 看起来像地址，它是 ART 打印的对象身份哈希。取不到非零哈希时，ART 才用 `<@addr=0x…>` 打印地址；对象未知时还可能只写 `an unknown object`。哈希可能碰撞，缺少持有者编号时，别只凭相同的十六进制数认定是同一把锁。[源码：StackDumpVisitor::PrintObject](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc#2551)

再往下追，若 `CacheWriter` 同时也在等主线程持有的另一把锁，两边互相卡住，这类 monitor 死锁才坐实。只看到单向等待时，可能是锁竞争或临界区太长，也可能是其他线程的栈没采全。修复时我们可以缩短持锁范围、把 I/O 移出临界区，或统一多把锁的获取顺序。

<!-- gracker-diagram: ch09-02-08-monitor-wait-edge -->
![在同一进程的转储中按持锁线程编号追查等待关系](../../assets/diagrams/ch09/ch09-02-08-monitor-wait-edge.png)

图：同一份转储中，先按持锁线程编号查栈，再用对象类型和标识交叉核对。只看到单向等待，还排除不了死锁或漏唤醒。

`tid=89` 这类编号只在所属工具内有效：ART 的 `tid` 是 ART 内部线程编号，Linux 的 `sysTid` 是内核线程 ID，Perfetto 的 TID 对应 Linux 线程；在 ANR trace 内按 ART `tid` 找持锁者，切换到 Perfetto 时要使用 `sysTid`。

<!-- gracker-diagram: ch09-02-09-thread-id-translation -->
![ART tid 与 Linux sysTid 通过同一段映射](../../assets/diagrams/ch09/ch09-02-09-thread-id-translation.png)

图：utid/upid 只在当前 trace 内有效；同名线程与 PID/TID 复用要分别处理。

#### 识别 Binder 等待

主线程执行同步 Binder 调用时，堆栈常落在 `android.os.BinderProxy.transactNative()`、`IPCThreadState::transact()` 或 `IPCThreadState::waitForResponse()` 附近。`binder_thread_read` 则常见于 Binder 工作线程等待新事务。要确定线程是不是在等某个已发出调用的返回，我们还得结合调用方的栈和时间线。

Binder 分析要把下面四段材料对上：

1. 调用方主线程的 Java 接口和 transaction code（AIDL 方法对应的事务编号）；
2. Binder transaction 的来源/目标 TID、PID 和时序；
3. 对端 Binder 线程从收到事务到发送回复的运行、等待和嵌套调用；
4. 回复到达后调用方何时重新获得 CPU。

对端耗时可能来自 Binder 线程池排队、对端锁竞争、磁盘 I/O，或再次同步调用第三方进程；也可能是服务端早已回复，调用方却长期处于 Runnable，迟迟没有重新运行。这几种原因对应不同的修复方向，所以我们在报告里逐一拆开，“Binder 慢”三个字只够当现象记。

### 用采集延迟校准线程栈

抓栈时主线程如果已经处理完那条耗时消息，单看栈就会漏掉它。我们用 `AnrLatencyTracker` 记录的排队、处理和转储耗时估计采样延迟。完整文件中可以在首个目标进程段后查找 `DurationsV5`，在 Perfetto 里则可以找这些区间和计数器：

- `anrRecordPlacedOnQueue` 与 `anrRecordsQueueSize`；
- `anrProcessing`；
- `dumpStackTraces()`；
- `dumpingPid#<pid>`；
- `dumpingFirstPids`、`dumpingNativePids`、`dumpingExtraPids`。

这些字段回答报告何时排队、何时开始处理、各组 dump 花了多久。Perfetto 标记可以用来追踪后续阶段；文件里的 `DurationsV5` 则是追加当时记下的数组，整轮处理完成后的汇总要到 Perfetto 里看。`DurationsV5` 的首值是 `TimeoutRecord.mEndUptimeMillis` 传入的超时触发 uptime（毫秒），后面依次是进入处理入口、入队、排队和开始 dump 等阶段的耗时；解析列序时对照目标版本的源码。应用侧保存的首进程子集里没有这份延迟数组。[源码：AnrLatencyTracker.java L461–517](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/anr/AnrLatencyTracker.java#461)

AOSP 没有“采样延迟低于 500 ms 就可信”一类通用阈值。栈还对应不对应触发现场，看的是应用执行路径在触发时刻和采样时刻之间有没有变过。

我们给每份材料标上下面的时间点：

| 时间点 | 用途 |
|---|---|
| `T_deadline` | 检测器记录的超时触发时刻；与理论到期点之间仍可能有调度误差 |
| `T_queue` | ANR 记录进入 system_server 处理队列 |
| `T_process` | ANR 消费者开始处理 |
| `T_report` | 消费阶段发出 `ANR Detected` instant 的时刻；不能直接代替 `T_deadline` |
| `T_dump_main` | 目标进程线程栈完成采样 |
| `T_log` | `ANR in` 等报告写入日志 |

`T_report` 与 `T_log` 是两处报告动作；early dump 可以与排队、消费过程交叠，所以这张表只列时间点，不规定它们的先后顺序。

比如，到了 `T_dump_main`，主线程的 native 栈已经停在 epoll 等待，Perfetto 却显示它在 `T_deadline` 前一直在处理同一条耗时消息。单看栈就会漏掉这条消息。如果采样时主线程仍停在那条路径上，栈和时间线就能互相印证。两者有冲突、采集窗口又不完整时，我们只写“疑似”，并列出还缺的材料。

<!-- gracker-diagram: ed09-02-sampling-latency-and-scope -->
![把抓栈时间差和可见进程范围一起核对](../../assets/diagrams/ch09/ed09-02-sampling-latency-and-scope.png)

图：early dump 先提交，ANR 记录随后入队，两者可以交叠。图中只示意一种时序。按各 PID 的采样时刻核对 `dumpingPid` 和排队、消费标记；若缺了对端栈，先查 `onlyDumpSelf`、静默处理和转储失败记录。

### 从 Perfetto 还原超时窗口

#### 数据源的覆盖范围

线程栈只告诉我们采样那一刻的位置，超时窗口内的过程要到 Perfetto 里还原。我们在 Perfetto 里搜不到 `am_anr` 时，先检查 trace 是否包含 Android log/EventLog 数据源；采集期间有没有发生 ANR，要另外核实。ANR 分析常用的配置要覆盖：

- `linux.ftrace`：线程调度、CPU 频率、idle、Binder 等内核事件；
- `track_event`：采用 Perfetto SDK/Track Event 发出的事件，例如系统 `debug.anr` 标记。应用 `android.os.Trace`/atrace 的 section 则经 ftrace `print`/trace_marker 导入，需要相应 atrace category 与应用过滤配置；
- `android.log`：需要用 `am_anr` 对时的 EventLog/logcat；
- `linux.process_stats`：进程、线程和部分计数器；
- 设备支持时的内存、I/O、thermal（温控）与 power 数据源。

`system_server` 在启用 `includeAnrInfo` 且成功构造 `AnrInfo` 时，还会发出名为 `ANR Detected` 的 Perfetto SDK instant（瞬时事件），并携带 `anrId`、`errorId`。这个事件在 `AnrHelper` 消费队列时发出，我们把它的时间戳记为 `T_report`。这个时间戳停在报告那一刻，检测器的触发时刻要另行校准。排队和等锁都可能拉大它与 `T_deadline` 的间隔。这个信号取决于系统构建和开关，各设备未必有固定的对应轨道。[源码：AnrHelper.java L173–178、L235–241；ProcessErrorStateRecord.java L449–474](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#449)

离线复现时，下面三条命令分别采集 Perfetto、生成 bugreport，并在有权限时列出原始 ANR trace：

```bash
adb shell perfetto --txt -c /data/local/tmp/anr.cfg \
  -o /data/misc/perfetto-traces/anr.perfetto-trace
adb bugreport bugreport-anr.zip
adb shell ls -lt /data/anr
```

Perfetto 配置决定 trace 包含哪些数据；bugreport 补充 ANR 报告、EventLog、进程和系统快照。直接遍历或拉取 `/data/anr` 通常需要可用的 root/adbd 调试权限；userdebug/eng 也要看实际权限。量产 user 构建可以用授权的 `adb bugreport` 收集系统选择导出的内容；这次授权覆盖的是 bugreport，普通应用或 shell 读该目录的权限不在其中。

#### 选对时间窗

定好了时间参照，我们以 `T_deadline` 为中心，向前至少覆盖该 ANR 类型的完整响应期限，再向后覆盖目标进程 dump。输入超时需要回看事件进入、窗口焦点和分发。广播超时需要回看 receiver 调度、`onReceive()`、`goAsync()` 和 `finish()`。Service 与 Job 则要对齐对应的生命周期回调。

时间窗的原点应选在检测器超时处：对话框、系统通知、`ANR in` 日志和线程 dump 都可能明显晚于检测器超时，从对话框出现的时刻向前固定截取几秒，就可能错过窗口。

<!-- gracker-diagram: ch09-02-14-detector-window -->
![分析窗口从真正的协议起点覆盖到 dump](../../assets/diagrams/ch09/ch09-02-14-detector-window.png)

图：r1 默认等待 `finishAttachApplication()`。冷启动时，`Application.onCreate()` 可能早于广播投递或服务执行计时器启动。排查时保留冷启动过程，但别把它一概算进组件的计时区间。

#### 阅读主线程调度轨迹

回到主线程的调度轨迹上，我们先看时间线呈什么形态，再按表里的解释方向去核对；每种形态还要补什么材料，列在最后一列。

| 时间线形态 | 解释方向 | 仍需确认 |
|---|---|---|
| 长时间 Running | 主线程持续执行 CPU 工作 | 调用栈、方法 trace、是否降频 |
| 长时间 Runnable，Running 很少 | 线程已可运行，却没有及时得到 CPU | 唤醒或抢占后的等待、优先级、cpuset、uclamp、竞争任务 |
| `S` 睡眠 | 等待可中断事件 | 等待原语、唤醒源、消息或 Binder 回复 |
| `D` 等待 | 按不可中断等待上报，也要排查冻结和 RT 锁 | kernel callstack（内核调用栈）、I/O/驱动事件、等待对象 |
| Blocked monitor | Java 锁未取得 | 持锁线程、锁序、持锁区工作 |

主线程迟迟拿不到 CPU，有两种常见的起点：从睡眠中被唤醒，或者运行到一半被抢占。前者从 `sched_waking` 追到下一次切入，后者从 `sched_switch` 切出时的 `R+` 追到再次切入，不一定有新的唤醒事件。先算这些等待占了多少响应时间，再看同一时段哪些任务正在运行。

整机 CPU 占用率只能提供背景。即使还有空闲核，也要看它是否在主线程的 cpuset（允许线程运行的 CPU 集合）里，再查可用的核上有没有更高优先级的线程在运行。

如果内核启用了 uclamp（利用率约束），再查它的上下限。这两个值向调度器提示线程需要多少算力，可能影响大小核的选择，但不保证线程能分到多少 CPU 时间。使用 schedutil 调频时，uclamp 还会影响选频，分析实际频率时要一并核对温控降频记录。

#### 跟踪同步 Binder

我们在 Perfetto 里沿调用方 Binder transaction 的 flow 跳到服务端线程，依次检查下面几个阶段：

- 调用方发起事务前是否已经在主线程执行了耗时工作；
- 事务是否排队等待对端 Binder 线程；
- 服务端处理期间是否被锁、I/O 或嵌套 Binder 卡住；
- reply 产生后，调用方何时被唤醒并运行；
- oneway 调用是否因异步队列拥塞而间接占满服务端资源。

<!-- gracker-diagram: ed09-02-binder-transaction-and-resume -->
![沿同次 Binder 事务分解到调用方恢复](../../assets/diagrams/ch09/ed09-02-binder-transaction-and-resume.png)

图：从应用发起同步调用到返回，既有组包、进入驱动、对端执行或等待，也可能有回复后调用方等待调度的时间。图中长度只是示意。把请求和回复分开，各自用 `debug_id` 配对发送与接收事件；用 `ftrace_event.utid` 查发送方，按目标构建的 AIDL 解释 `code`。发送到接收之间还可能有排队和调度延迟，统一的 10 ms 阈值判定不了驱动竞争。

接口名和 transaction code 可以帮助定位 AIDL Stub 方法，但不同系统构建的 EventLog tag（事件标签）定义或采样格式不一定相同。我们优先依赖 Binder flow 和双方调用栈，日志字段则按照目标设备的 `event-log-tags` 定义解释。

#### 用 Perfetto SQL 批量抽取线程状态

同名进程可能重启过。下面的查询列出各个进程实例的主线程状态和 `upid/utid`，方便我们选出发生 ANR 的那一个。线程名可以改，所以按 `is_main_thread` 过滤，不要求线程名为 `main`：

```sql
SELECT
  process.upid, process.pid, process.name AS process_name,
  thread.utid, thread.tid, thread.name AS thread_name,
  thread_state.ts, thread_state.dur,
  thread_state.state, thread_state.cpu
FROM thread_state
JOIN thread USING (utid)
JOIN process USING (upid)
WHERE process.name = 'com.example.app'
  AND thread.is_main_thread = 1
ORDER BY process.upid, thread_state.ts;
```

`ts` 和 `dur` 使用 Trace Processor 的纳秒时间基准。不同 Perfetto 版本的状态字符串和可选列可能有差异，批处理前先通过 `PRAGMA table_info(thread_state);` 查当前表结构，再按 `T_deadline` 的时间范围过滤和聚合。SQL 结果给出的是状态时长；至于原因，我们还要回到调用栈、flow 和系统计数器上解释。

### 常见根因的证据链

前面几节讲的是这些材料怎么读、怎么对齐，这一节我们把它们落到常见根因上：每一类根因有各自的表现和修复方向。

#### 主线程执行过久

典型特征是主线程在期限内持续 Running，调用栈落在布局、序列化、图片处理、正则、大集合遍历或业务循环。采样点可能只命中耗时路径的尾部，因此我们还要结合 method trace、应用自定义 trace section 和多个样本确认热点。

修复时我们把工作拆成两部分：

- 必须在主线程完成的 UI 状态读取与 View 更新留在主线程，并限制单次执行时间；
- 可并行的计算、解析、解码移到后台，并在回主线程前处理取消、过期结果和生命周期。

把一个长任务切成大量主线程消息，缩短的只是每条消息的占用时间；总工作量并没有因此减少，消息积压仍可能拖过 deadline，所以整体完成时间也要量。

#### 主线程 I/O

Java 栈可能出现 `FileInputStream.read()`、`FileOutputStream.write()`、SQLite、`fsync()`、资源解压或类加载；native 栈和 Perfetto 则可能显示 page fault（缺页）、block（块设备） I/O 或 `D` 等待。即使代码很短，遇到冷页、存储抖动或同步落盘，wall time 也可能很长。

`SharedPreferences.apply()` 会把数据写入异步排队，但组件停止阶段可能通过 `QueuedWork.waitToFinish()` 等待此前未完成的工作。分析时我们要检查累计写入量、生命周期时点和 `fsync()`；即使 `apply()` 本身返回很快，它对后续等待的影响也要查。

<!-- gracker-diagram: ch09-02-20-apply-lifecycle-wait -->
![apply 快速返回后仍可能在生命周期等待](../../assets/diagrams/ch09/ch09-02-20-apply-lifecycle-wait.png)

图：这是可能的等待关系；后台 I/O 仍需恢复语义，异步返回时磁盘还没保证安全落盘。

修复方向包括将 I/O 移到后台、合并批量提交、减少同步持久化、提前加载必要缓存，以及减少超时期限内的工作。涉及用户可见状态时，还要定义进程被杀后怎样恢复——推迟写入只解决写入本身的耗时，恢复要另行设计。

#### 锁竞争与死锁

对这里的互斥锁案例，确证死锁要凑齐一个闭合且推进不下去的等待环；只观察到单向等待时，可以先从竞争或长临界区入手，缺失的等待边、漏唤醒或其他无限等待仍有可能。常见的恶化因素包括：

- 持锁执行磁盘或 Binder 调用；
- 主线程与工作线程使用相反锁序；
- 回调在持锁状态下调用未知代码；
- 大对象复制、遍历或清理放进临界区；
- 读写锁中的写线程长期拿不到锁。

反复争锁时，`monitor contention` 和 `dvm_lock_sample` 能帮我们找等待者。ART 写入 `dvm_lock_sample` 的 `wait_ms` 是这次抢锁等了多久，持锁线程可能早在争用发生前就拿到了锁。要量完整的持锁时间，可以在拿到锁和释放锁处埋点，再对齐 Perfetto 时间线。[等待计时](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/monitor.cc#575)；[事件字段](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/monitor_android.cc#35)

#### 同步 Binder 卡住

调用方主线程等待同步回复时，耗时原因往往位于调用链更深处。我们先找到服务端执行线程，再判断时间花在线程池排队、服务代码、服务端锁、服务端 I/O、嵌套调用，还是回复后调用方的调度延迟。

对于自有接口，应避免让主线程发起没有截止时间的同步工作，并考虑将耗时操作改为异步协议。系统服务接口改不动时，可以减少调用次数、缓存稳定结果、把允许异步的查询移出 UI 响应期限，并处理服务死亡与超时后的备用路径。移动调用线程前必须确认 API 的线程安全和生命周期约束。

#### CPU 饥饿与系统负载

CPU 饥饿的直接表现是目标线程已经可以运行，却迟迟没有进入 Running 状态。我们通常按以下顺序追查：

1. 同一个 CPU 或 cpuset 上有哪些竞争线程；
2. 目标线程的 nice（普通调度优先级）值、调度组、uclamp 上下限和优先级是否异常；
3. CPU 频率、idle 和 thermal 状态是否降低可用算力；
4. GC、JIT、编解码、system_server 或厂商守护进程是否制造突发负载；
5. 唤醒路径是否存在调度器或驱动异常。

“系统负载高”描述的是运行环境，责任划分要看主线程在做什么：若还有可以移除的同步 I/O 或长计算，高负载会让这些工作更容易超过期限。若主线程长期 Runnable、应用路径里又挑不出超过预算的工作，问题才更可能落在调度或系统资源侧。写报告时，我们把外部触发条件和应用能够修复的因素分别列清。

#### 内存回收、GC 与 page fault（缺页异常）

判断 GC 影响时，我们把暂停区间、并发阶段和对象分配速率与主线程停顿对齐。读缺页计数时要注意，6.18 内核把最终带 `VM_FAULT_MAJOR` 或经过重试（`FAULT_FLAG_TRIED`）的成功缺页记为 `major`，其余成功缺页记为 `minor`。所以 `major` 的增长要和磁盘读取次数对上，中间还得看同一窗口的工作集、回收和 I/O 轨迹。[源码：缺页记账](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/memory.c#6427)

若 `kswapd`（内核后台回收线程）、direct reclaim、频繁的 major fault、memory PSI 和 lmkd 事件出现在同一窗口，内存压力的解释会更可信。还要区分应用工作集增长、系统全局压力和厂商内存策略。

### 解读 ANR 报告里的 CPU 与压力信息

#### CPU 百分比

除了线程栈，ANR 报告里还有一段 CPU 与压力统计。CPU 统计来自 `ProcessCpuTracker`：ActivityManager 用它输出某个采样区间内各进程在 user、kernel（内核态）和两者合计上的 CPU 占比。多核设备上单进程超过 100% 是合法结果，表示它在区间内并行使用了超过一个 CPU 核的时间。

下面的示例说明多核百分比、user/kernel 拆分和 fault 计数怎样同时出现：

```text
CPU usage from 0ms to 13135ms later:
  191% 1948/system_server: 72% user + 119% kernel
      / faults: 78816 minor 9 major
  30% 5991/com.example.app: 23% user + 6.4% kernel
      / faults: 118172 minor 2 major
```

这份快照给出的事实是：`system_server` 在该区间消耗了约 1.91 个 CPU 核的时间，其中内核态占比较高。内核时间究竟花在 Binder、文件系统、内存管理还是驱动，要交给 Perfetto callstack、系统计数器或更细的 profile（性能剖析）继续区分。

分析时我们同时看：

- 统计区间是否覆盖 `T_deadline`；
- 目标进程、system_server 与全局总量；
- user/kernel 占比的相对变化；
- 短区间和长区间是否呈现同一热点；
- 进程 CPU 低时，主线程是 Sleeping、Blocked、`D` 还是长期 Runnable。

#### Load Average

`Load: 15.29 / 5.19 / 1.87` 分别是 1、5、15 分钟的指数移动平均。内核统计可运行任务和计入负载的不可中断等待任务，排除带 `TASK_NOLOAD` 或 `TASK_FROZEN` 标记的等待任务。所以，从 `D` 状态任务的个数推不回 Load，Load 和 CPU 利用率也要分开看。8 核设备的 Load 为 8，可能是八个任务持续占用 CPU，也可能混着等待 I/O 的任务。短时尖峰还可能被 1 分钟平均值稀释。

Load 适合提示系统近期有多少任务正在争用 CPU 或不可中断地等待；要确认 CPU 是否满载，我们还要用 Perfetto 的 sched、CPU frequency（CPU 频率）/idle 和 I/O 轨迹区分来源。

#### PSI

启用 PSI 的 6.18 内核通过 `/proc/pressure/{cpu,memory,io}` 暴露 PSI（Pressure Stall Information，资源压力停顿信息）：

- `some`：至少有一部分任务因该资源不足而停顿的时间占比；
- `full`：所有 non-idle（非空闲）任务同时因该资源不足而停顿的时间占比；
- `avg10`、`avg60`、`avg300`：以 10、60、300 秒为时间尺度的指数衰减趋势百分比，不是精确滑动窗口内的算术平均；
- `total`：自启动以来累计停顿微秒数。

系统级 `/proc/pressure/cpu` 的 `full` 没有可用语义，为兼容始终报 0。看 memory 或 I/O 时，单次读到 `full` 的平均值或累计值非零，也定位不了停顿发生的时刻。我们要在同一设备、同一次启动中比较窗口两端 `full` 行的 `total`，再把增量和目标线程的等待、回收及块 I/O 对齐。[源码：PSI 输出](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/psi.c#1281)

下面的样例展示 PSI 中趋势值和累计值的格式：

```text
----- Output from /proc/pressure/memory -----
some avg10=1.35 avg60=0.31 avg300=0.06 total=346727
full avg10=0.00 avg60=0.00 avg300=0.00 total=34803
----- End output from /proc/pressure/memory -----
```

这里的 `full avg10=0.00` 表示这项指数趋势按两位小数显示为 0.00，实际可能是低于显示精度的非零值；过去十秒是否完全没有 full stall，从它断定不了。累计 `total` 仍可能包含更早的 full stall（所有任务同时停顿）。判断当前事件时，我们比较相邻两次采样的 `total` 增量；系统启动以来的累计值提供的是背景。

#### CPU 摘要的两种采样窗口

ANR 路径可能输出两套 `ProcessCpuTracker` 结果，两者采样起止时间不同，合并成同一窗口会引入错误：

| 结果 | 采样器 | 内容 | 时间边界 |
|---|---|---|---|
| 全局进程榜 | `AppProfiler.mProcessCpuTracker` | 最多十个活跃进程，不含线程明细 | 长期复用；两次更新至少间隔 5 秒，区间可能跨越 ANR 前后 |
| 临时进程榜 | `new ProcessCpuTracker(true)` | 活跃进程及其活跃线程 | `init()` 后等待约 200 ms 再 `update()`；用于挑选最多两个额外抓栈进程，静默后台 ANR 可能跳过 |

`ProcessErrorStateRecord` 记录的 `anrTime` 位于 ANR 处理开始附近。临时榜通常在它之后采样，因此标题可能出现 `ms later`。长期榜则可能覆盖 deadline 之前、之后或两侧。解析每个 CPU 块时，我们要保存 `sample_start`、`sample_end`、`duration`、它位于 `anrTime` 之前还是之后、采样器类型，以及与超时窗口的重叠关系。如果采样只覆盖转储阶段，我们就把它记成抓栈时看到的现象；超时前有没有，这份采样回答不了。

<!-- gracker-diagram: ch09-02-26-two-cpu-sampling-windows -->
![长期 CPU 榜与临时榜有各自采样窗口](../../assets/diagrams/ch09/ch09-02-26-two-cpu-sampling-windows.png)

图：轨道为一种可能相对位置，不保证每次 deadline 都落在采样范围；silent 路径还可能跳过临时榜。

`ProcessCpuTracker` 打印进程行时，用该进程的 `rel_uptime` 作分母。下面的线程行沿用这个分母，分子才换成各线程的 user 和 kernel 时间。若某次采样发现进程 CPU 计数没变，会跳过基准更新，因此进程行的统计区间也未必和块标题完全一致。[基准更新](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java#482)；[进程和线程行](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java#898)

`TOTAL` 行的分母是所有 CPU 在 `/proc/stat` 中的 user（含 nice）、system、idle、iowait、irq、softirq 六类增量之和。它的非 idle 百分比包含 `iowait`，算不上纯执行利用率；它和进程行的百分比分母不同，直接相减没有意义。

AOSP `ProcessCpuTracker` 的标准输出不附带 `R/S/D`，若报告中带有状态字符，应按厂商扩展或其他采集器解释，并保留来源名称。

`minor`、`major` fault 统计的是两个采样点之间发生的缺页事件数，内存分配量和 I/O 字节数要另找依据。页大小可能是 4 KB、16 KB 或其他值，major fault 的后备介质也可能是 zram（压缩内存交换设备）。只有 fault 增量与 D 状态、reclaim、文件系统或 block I/O 在同一时间窗口相互印证，存储或内存压力解释才更可信。

自动解析器应把输出严格分为三层：

1. **事实字段**：原始时间窗、进程/线程的 user 与 kernel、fault delta（增量）、`TOTAL`、Load 和 PSI；
2. **派生观察**：跨核执行、全机繁忙、资源压力，以及采样与 deadline 是否重叠；
3. **候选解释**：每项同时列出支持依据、反证、缺失材料和规则版本。

自动解析器要避免内置跨设备的固定结论，例如“iowait 超过 5% 就是 I/O 瓶颈”或“major fault 超过 100 次就是磁盘问题”。阈值应来自同机型、同场景、同采样窗口的基线；若时间不重叠、字段缺失或 OEM 格式未知，解析器要降低置信度并保留原文。

### 一套可复用的分析流程

前面各节把材料和处理方法分开讲了；排查一个具体 ANR 时，我们按下面七步把它们串起来，从事件身份一直走到修复验收。

#### 1. 固定事件身份

我们先记录 build fingerprint（系统构建指纹），保留原值，不拆开解析。再记下 Android 版本、进程、PID/UID、ANR 类型、`anrId/errorId`（若有）、组件、`T_deadline` 和用户动作。一个 bugreport 可能包含多次 ANR，PID 也会被新进程复用，因此时间与事件 ID 必须一起使用。

#### 2. 检查采集完整性

接着我们确认目标进程段是否完整、采样延迟多长、是否启用 `onlyDumpSelf`、ApplicationExitInfo 是否只包含第一进程段，以及 Perfetto 数据源是否覆盖 sched/Binder/log。缺失项要写进结论，避免把“没有采集到”表述为“没有发生”。

#### 3. 按 ANR 类型划定期限

我们从相应检测器的开始事件向后追到 deadline：

- 输入：输入事件、焦点窗口、目标连接、主线程分发；
- 广播：receiver 调度、`onReceive()`、异步 `PendingResult` 完成；
- Service：创建、启动、绑定或前台服务晋升所对应的检查点；
- ContentProvider：先区分发布失败保护与显式的远程调用探测。发布保护到期走的是初始化失败移除进程，与 Provider 调用 ANR 要分开记；
- Job：区分绑定、回调、运行期限和通知要求。r1 中绑定超时不触发 ANR；`onStartJob()`、`onStopJob()` 回应超时是否触发 ANR 还受兼容性变更 `258236856` 控制，默认对 targetSdk 34 及以上启用。正常运行期限耗尽要另记。[兼容条件](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/job/JobServiceContext.java#121)；[超时分支](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/job/JobServiceContext.java#1469)

类型划分和各类期限见 [§9.1 ANR 类型与触发条件](01-anr-mechanism-types-triggers.md)。

#### 4. 为主线程分类

我们先按 Linux 调度状态统计 Running、Runnable、`S`、`D` 等区间，再结合栈、锁和 flow 判断是否在等 monitor、Binder 或 I/O。一次同步 Binder 调用可能跨过好几种调度状态，它的整段时长和状态区间有重叠，只作参照，别再加到状态总和上。采样栈与时间线不一致时，要说明从超时到抓栈之间发生了什么。

#### 5. 沿等待边追到资源拥有者

锁等待要找到持锁线程，Binder 等待要找到服务端线程，I/O 等待要追到文件系统或块设备，Runnable 则要找 CPU 竞争者。每向下一层追踪，我们都记录 PID/TID、开始时间、结束时间和出处。

#### 6. 检查系统放大因素

我们检查 CPU 竞争与频率、thermal、GC、reclaim（内存回收）、PSI、lmkd（低内存终止守护进程）、I/O 和 freezer。系统异常与应用慢路径可以同时存在，报告中要分别列出主因、触发条件和让超时更容易发生的因素。

#### 7. 用反事实验证修复

一条能够指导修复的根因，应能回答：移除某段同步工作、缩短某个持锁区、改变某个 Binder 协议或解除某项资源限制后，为什么 deadline 就能满足。修复后我们要在相同场景下比较期限内的主线程状态、P95/P99 耗时和 ANR Rate，避免只让采样时的栈顶换了位置。

### 线上工具链

开发阶段把采集、对齐的流程跑通之后，线上还要拿得到数据。这一节我们看应用侧可以自建的几类入口：系统回捞、Watchdog 探针、触发式采集，以及 SIGQUIT hook（挂接系统行为）能覆盖到哪里。

#### `ApplicationExitInfo` 回捞

Android 11（API 30）起，应用可以查询历史退出记录。系统只保留环形缓冲中的近期记录，按退出时间从新到旧返回。下面的 `null` 匹配调用方 UID 下的所有包，`0` 表示不限 PID，`20` 是返回条数上限。示例只在这批结果里找第一条 `REASON_ANR`；它没有遍历所有历史记录。

共享 UID 时要核对进程名和 PID。通过 `BIND_EXTERNAL_SERVICE` 绑定的外部服务进程也可能出现在记录里。查询其他 UID 的包需要 `DUMP` 权限。[源码：getHistoricalProcessExitReasons()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java#4787)

下面是后台执行器中的采集片段。生产代码还要处理打开和复制时的 `IOException`，限制累计复制字节数，并在写完临时文件后原子替换目标文件。64 KB 缓冲区只限制每次复制的块大小。

```kotlin
if (Build.VERSION.SDK_INT >= 30) {
    val activityManager =
        context.getSystemService(ActivityManager::class.java)
    val exit = activityManager
        ?.getHistoricalProcessExitReasons(null, 0, 20)
        ?.firstOrNull {
            it.reason == ApplicationExitInfo.REASON_ANR
        }

    exit?.traceInputStream?.use { input ->
        val destination = File(
            context.noBackupFilesDir,
            "anr-${exit.timestamp}.txt"
        )
        destination.outputStream().buffered().use { output ->
            input.copyTo(output, bufferSize = 64 * 1024)
        }
    }
}
```

这段示例只查找退出原因为 `REASON_ANR` 的记录，经历过 ANR 的进程它找不全：应用可能在 ANR 后恢复，稍后因其他原因退出，保留的 ANR trace 仍可能附在那条退出记录上。`exit.timestamp`（`getTimestamp()`）是进程退出的 epoch 毫秒时间，示例用它命名文件；这个时间点记的是进程退出，ANR 触发时间要从 ANR 文件头部和时间线里定位。[源码：ApplicationExitInfo.java L943–949、L999–1010](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java#999)

若要扩大回捞范围，我们先按退出原因和产物格式分流。Android 12（API 31）起，`REASON_CRASH_NATIVE` 的 `getTraceInputStream()` 返回 native tombstone 的 protobuf（结构化二进制格式），要交给对应 schema 的解析器；不要把任意非空流都当成 ANR 文本解码。流仍可能为 `null`，打开或读取也可能抛出 `IOException`；记录存在，产物也未必仍可读取。[源码：ApplicationExitInfo.java L999–1038](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java#999)

应用能读到的 ANR 文本只包含文件头和目标进程的第一段转储，比完整 bugreport 少了 `DurationsV5` 和后续进程栈。上线后我们还要限制文件保留数量、大小和上传网络条件，并按隐私规范清洗用户数据。

Android 17（API 37）起，退出原因为 `REASON_ANR` 时，还可以查 `ApplicationExitInfo.getAnrInfo()`。拿到结果后，我们用 `getAnrType()` 和 `getAnrId()` 关联同一次事件，`getTimeoutMillis()` 给出等待时长。其他退出原因返回 `null`；即使是 ANR，r1 也要启用 `includeAnrInfo` 且拿到过期计时器，输入分发超时等路径可能缺这份信息。结构化信息和 trace 流要分开判空。[源码：createAnrInfo()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#815)

#### Watchdog 与业务埋点

应用自建的 Watchdog 线程会定期向主线程投递探针任务，可以在系统判定 ANR 前保存消息队列、页面、业务阶段和自定义栈。它直接测量的是“探针没有按期执行”；GC、调度饥饿、debugger 和设备休眠都可能造成这种现象，所以它和系统 ANR 统计是两个来源，我们要放在一起看。

在 API 37 上，`ActivityManager.registerAnrWarningListener()` 还能接收系统的超时预警。我们用后台 `Executor`，在回调里保存 `AnrWarningResult` 的类型、ID 和 `getConsumedMillis()`。这个时长按 uptime 计算，表示发出预警时已经等了多久。下次启动若有 `AnrInfo`，用类型和 ID 一起核对。

预警取决于计时路径和功能开关。回调可能来不及执行或完成，多个监听器也没有通知顺序保证。收到预警后应用仍可能恢复，别把预警计入 ANR 次数。停止监听时，把注册时的同一个 `Consumer` 实例传给 `unregisterAnrWarningListener()`。[官方说明：预警与退出记录](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs#pre-anr-warnings)

高价值埋点通常包括：

- 主线程长消息的开始/结束与业务标签；
- 关键同步 Binder 的接口、对端和 wall time；
- 主线程 I/O 与锁持有时间；
- 页面、输入动作、广播/Service/Job 生命周期；
- build、设备、thermal 状态、内存等级和采样延迟。

探针阈值我们要按业务场景和设备能力分组设置；线上上报还需要采样、限制频率和去重，避免监控本身造成负担。

#### ProfilingManager 触发式采集

`ProfilingManager` 在 Android 15（API 35）加入公开 API；Android 16（API 36）的 `ProfilingTrigger` 提供 `TRIGGER_TYPE_ANR`。ANR 触发后，系统可以从当时正在后台运行的系统 trace 环形缓冲区里截取一份快照。后台 trace 是周期性随机采样，间歇运行，平时并不常开，它也不会等到 ANR 发生才开始录 trace；所以产物能否覆盖超时之前的过程，取决于 system trace 当时是否已经在运行、缓冲区还保留多少内容，以及系统规则和设备配置。触发之后应用未必被杀，每次都产生文件也没有保证，rate limit（频率限制）还会拦住一部分请求。

<!-- gracker-diagram: ch09-02-31-random-trigger-history -->
![系统触发式采集从已在运行的环形 trace 取历史](../../assets/diagrams/ch09/ch09-02-31-random-trigger-history.png)

图：API 35 主动采集、API 36 ANR trigger；图不保证 trigger 先于进程终止，r1 报告路径与公开注释存在已标明差异。

排查启动期卡死或异常退出时，先核对触发类型。[ProfilingTrigger](https://developer.android.com/reference/android/os/ProfilingTrigger) 列出了最低 API 级别；下面几种触发器在 r1 上的产物和采集条件不同。

| 触发器 | 最低 API | 采集方式与产物 | 诊断边界 |
|---|---|---|---|
| `TRIGGER_TYPE_ANR` | 36 | 截取正在运行的后台系统 trace | 没有运行中的后台 trace，就拿不到触发前的历史 |
| `TRIGGER_TYPE_APP_FULLY_DRAWN` | 36 | 由 Activity 发起的冷启动中，调用 `reportFullyDrawn()` 后截取后台系统 trace | 它在完成时取快照，不会从冷启动起点新开采集 |
| `TRIGGER_TYPE_COLD_START` | 37 | 系统判定为 `START_TYPE_COLD` 时新开系统 trace 并采样调用栈 | 调用 `reportFullyDrawn()` 时停止，否则默认采集 5 秒；开始采集可能有延迟 |
| `TRIGGER_TYPE_KILL_EXCESSIVE_CPU_USAGE` | 37 | 截取正在运行的后台系统 trace | 对应因过量 CPU 使用被杀、退出原因为 `REASON_EXCESSIVE_RESOURCE_USAGE` 的事件，CPU 占比高本身不够 |
| `TRIGGER_TYPE_OOM` | 37 | 新采集 Java heap dump | 自定义未捕获异常处理器须调用默认处理器，否则不能用这个触发器，需另行主动请求；堆转储不提供 ANR 前的调度时间线 |

`COLD_START` 使用 discard 缓冲区：写满后丢弃新事件，保留已经采到的早期事件。ANR 后台 trace 用的是环形缓冲，两者的覆盖范围要分开算。`isValidRequestTriggerType()` 还会检查 Android 17 新类型对应的 feature flag。源码里定义了常量，每台设备是否启用该能力，还要看这个开关。[触发类型检查](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java#285)；[冷启动采集参数](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java#4236)

下面是 API 36 及以上的注册示例。应用启动完成后，在需要接收结果的进程中调用一次，传入应用已有的后台 `Executor`。系统也可能在这个执行器上清理旧文件。每次进程启动都要恢复全局监听；只有首次启用或更新 ANR 采集策略时才传入 `updateTrigger = true`。

```kotlin
fun registerAnrProfiling(
    context: Context,
    backgroundExecutor: Executor,
    updateTrigger: Boolean
) {
    if (Build.VERSION.SDK_INT < 36) return
    val profilingManager =
        context.getSystemService(ProfilingManager::class.java) ?: return

    profilingManager.registerForAllProfilingResults(
        backgroundExecutor
    ) { result ->
        if (result.errorCode != ProfilingResult.ERROR_NONE) {
            Log.w(
                "AnrProfiling",
                "profiling failed: ${result.errorCode}, ${result.errorMessage}"
            )
        } else if (result.triggerType == ProfilingTrigger.TRIGGER_TYPE_ANR) {
            val resultPath = result.resultFilePath
            if (resultPath != null) {
                Log.i("AnrProfiling", "ANR profile saved: $resultPath")
            }
        }
    }

    if (!updateTrigger) return
    profilingManager.addProfilingTriggers(
        listOf(
            ProfilingTrigger.Builder(
                ProfilingTrigger.TRIGGER_TYPE_ANR
            )
                .setRateLimitingPeriodHours(24)
                .build()
        )
    )
}
```

[公开注释](https://developer.android.com/reference/android/os/ProfilingTrigger#TRIGGER_TYPE_ANR) 把 ANR trigger 放在系统尝试杀应用之前。[Android 17 r1 的 AnrHelper](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrHelper.java#241) 则在 `r.appNotResponding()` 返回后才尝试发送 trigger；静默后台 ANR 路径此时可能已经调用了 `killLocked()`。所以原进程未必还在，回调可能要等下次启动。

触发式结果只投递给 `registerForAllProfilingResults()` 注册的全局监听器。注册的触发器跨进程重启和系统重启保留，直到显式移除或卸载应用。重新提交同一类型会替换旧配置。一次提交只列有效且不重复的类型。服务不可用时，请求可能没有生效，方法返回了，将来也未必拿得到文件。[注册规则](https://developer.android.com/reference/android/os/ProfilingManager#addProfilingTriggers(java.util.List%3Candroid.os.ProfilingTrigger%3E))；[触发器生命周期](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture#trigger-lifecycle)

未投递结果最多保留 7 天。r1 从采集开始时刻计算，超过 7 天会在清理时丢弃。重试达到上限也可能提前清理。所以应用启动完成后，我们要恢复全局监听，并及时保存或上传收到的可读产物。[官方文档：Callback lifecycle](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture#callback-lifecycle)；[源码：ProfilingService.java L142–145、L3609–3645](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java#3609)

关闭远程开关、设备退出灰度分组或结束诊断时，应显式调用 `removeProfilingTriggersByType(intArrayOf(ProfilingTrigger.TRIGGER_TYPE_ANR))` 移除 ANR 注册；需要停止本应用全部触发类型时调用 `clearProfilingTriggers()`。后续启动时跳过 `addProfilingTriggers()`，已经保存的注册仍然有效。[源码：ProfilingManager.java L754–834](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java#754)

Android 17（API 37）的 `TRIGGER_TYPE_ANOMALY` 面向系统检测到的通用异常，产物类型取决于异常类型，`getTag()` 提供补充信息。区分触发来源读 `getTriggerType()`，ANR 采集继续用 `TRIGGER_TYPE_ANR`。同一 UID 的多个包都注册 `TRIGGER_TYPE_ANOMALY` 时，系统可能不提供部分异常产物；单个包注册成功，也排除不了这项可用性限制。[源码：ProfilingTrigger.java L103–115](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java#103)

对上面的 ANR 示例，`setRateLimitingPeriodHours(24)` 设置同一触发类型的应用侧最短冷却时间，叠加在系统限流之上；设为 `0` 只取消应用指定的冷却时间。它管的只是冷却间隔：间隔结束是否一定收到文件、调用栈采样频率、文件大小、后台 trace 是否启动，都不在它的控制范围内。[源码：ProfilingTrigger.java L221–242](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java#221)

这套冷却解释不适用于全部异常触发器，它们在注册检查里走的是另一条路径。`performTriggerRegistrationCheckAndRateLimiting()` 先处理 anomaly 分支：内存限制异常走专用 limiter（限流器）分支，其他异常在这个检查中直接放行，两者都先于普通应用冷却和普通系统配额检查返回。所以异常的采集方式和限流要按具体异常核对，靠这个参数统一控制所有异常产物的频率是行不通的。[源码：ProfilingService.java L2727–2801](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java#2727)；[官方文档：Anomaly triggers](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture#anomaly-triggers)

应用收到的是脱敏产物，只包含请求进程的特定信息。我们先核对错误码、触发类型、tag 和路径，再检查文件是否可读、起止时间是否覆盖 ANR 窗口。若缺少 Binder 对端或系统事件，还得用有权限采集的 Perfetto 和 bugreport 补齐。上传前按隐私规范处理。[源码：结果范围](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java#111)

开发调试我们可以用 Perfetto CLI。普通应用的系统触发入口是 `ProfilingManager`，API 37 公开 SDK 中没有 `android.os.PerfettoManager`。如果要主动发起 `requestProfiling()`，我们按官方建议，大多数场景优先使用 AndroidX 封装；直接调用时，执行器和监听器要在同一次调用中成对设置。可以预先注册全局监听，也可以在发起请求时传入，或两处都设置。采集可能延迟，也可能受限流影响。[主动请求说明](https://developer.android.com/reference/android/os/ProfilingManager#requestProfiling(int,%20android.os.Bundle,%20java.lang.String,%20android.os.CancellationSignal,%20java.util.concurrent.Executor,%20java.util.function.Consumer%3Candroid.os.ProfilingResult%3E))

#### SIGQUIT hook 的适用范围

部分 APM 会拦截或旁路观察 `SIGQUIT`，再自行采集线程栈。Java 转储主路径仍由 `debuggerd_client` 发送 `SIGQUIT`；观察到这个信号，说明进程收到了转储请求。系统是否已经判定 ANR、对应的检测器、期限和原始阻塞点，我们都要另外确认。这类 hook（挂接系统行为）依赖 ART、信号处理、tombstoned 路径和厂商改动，可能与系统 dump 竞争，也可能在目标版本失效。经过版本验证后，它可以作为 `ApplicationExitInfo`、Perfetto 和系统事件之外的补充信号；判定事件身份和窗口，仍以对应的系统报告与时间线为准。[源码：debuggerd_client.cpp L234–250](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/client/debuggerd_client.cpp#234)

### 线上指标与聚类

进入线上之后，我们先把指标怎么算统一住，再谈把原因相近的 ANR 合并成组。自建监控可以同时保留三种统计方式，并明确各自的分子、分母和去重周期：

- **事件率**：ANR 事件数 / 会话数，能反映同一会话反复发生的情况；
- **受影响会话率**：发生过至少一次 ANR 的会话数 / 会话数；
- **受影响用户率**：发生过至少一次 ANR 的用户数 / 活跃用户数。

Google Play Android vitals 按日统计活跃用户：同一用户同一天使用多台设备时分别计数，同一设备同一天有多名用户使用时只计一个活跃用户。ANR rate 的分子是当天至少遇到一次任意 ANR 的用户；user-perceived ANR rate 的分子是当天至少遇到一次用户感知 ANR 的用户。当前公开定义只把 `Input dispatching timed out` 计入用户感知 ANR。[官方定义：ANR rate metrics](https://support.google.com/googleplay/android-developer/answer/9844486?hl=en#anr)

这组数据来自选择共享使用情况与诊断数据的用户，只覆盖部分 Android 设备和系统版本；指标排除未认证机型，以及未通过 Google Play 安装的应用版本。厂商平台和自建 APM 可能使用会话、事件或设备作为分母，因此我们对比报表时要同时核对样本覆盖、去重周期、前后台过滤条件和分母。只按事件总量排序会掩盖低频但影响面大的问题，也会让单个高频触发用户放大计数。[官方说明：Data types and metrics](https://support.google.com/googleplay/android-developer/answer/9844486?hl=en)

聚类这一步，我们把原因相近的 ANR 合并为一组；聚类键可以按稳定程度分层：

1. ANR 类型、组件与规范化主线程栈；
2. 第一条应用帧、等待对象或 Binder 接口；
3. build、设备 SoC（片上系统）、Android 版本和厂商；
4. 前台页面、业务动作与系统压力标签；
5. 采样延迟、trace 完整度和材料可信度。

代码行号和混淆方法名可能随构建变化，锁对象的身份哈希或地址也只在单个进程实例内有效，直接拿来当长期 fingerprint（特征签名）并不合适。修复验收时我们应同时观察该聚类的发生率、影响用户数、P95/P99 超时路径耗时，以及新旧 build 的样本分布。P95/P99 表示 95%/99% 的样本不超过该耗时，用来观察长尾是否改善。

### 系统日志信号速查

排查时我们常从系统日志里的信号入手；每种信号能说明什么、单凭它还说明不了什么，下面分开列。

| 信号 | 能说明什么 | 不能直接说明什么 |
|---|---|---|
| `am_anr` / `ANR in` | event log 与 logcat 中的 ANR 事件及报告信息 | 二者的时间差不能单独证明系统负载高 |
| `Slow dispatch` / `Slow delivery` | Handler 回调执行过久，或从消息计划执行时间 `when` 到真正开始执行之间的延迟过长 | 必须结合日志所属进程、Looper 线程和消息内容定位责任方 |
| `dvm_lock_sample` | ART 采样到了 monitor（`synchronized` 使用的对象锁）竞争 | 阈值和采样策略会随构建配置变化 |
| `service_manager_slow` | `ServiceManager` 记录了耗时达到阈值且符合日志策略的服务查询 | 只覆盖相应查询，不能当作所有慢 Binder 调用的清单 |
| `binder thread pool (…) starved for … ms` | 进程执行 Binder 命令的线程数达到上限，回落时记录了这段持续时间 | 不能据此确定哪笔事务排了多久，还要看线程池里的锁和 I/O |
| `am_kill` / `am_proc_died` | 前者记录系统的终止操作和原因，后者记录进程死亡 | 核对 PID、进程实例和退出原因，不要只凭死亡记录归因于 ANR |
| `lmkd` / reclaim / PSI | `lmkd`（低内存终止守护进程）活动、内存页回收和资源压力 | 单条事件不能证明它导致了当前 ANR |
| freeze / unfreeze | 进程或 cgroup（控制组）的冻结状态发生变化 | 需要与目标 PID 和超时窗口对齐 |

遇到 `binder_sample` 等其他标签，我们先按目标构建的事件定义和写入点核对含义。日志中的固定毫秒阈值往往来自设备配置、采样策略或厂商修改。写报告时我们保留原始字段并注明构建版本，避免把某台设备的阈值写成 Android 平台保证。

### 已验证的公开 API 演进

- **Android 11（API 30）**：加入 `ActivityManager.getHistoricalProcessExitReasons()` 与 `ApplicationExitInfo`，应用可查询 `REASON_ANR` 并尝试读取保留 trace。
- **Android 15（API 35）**：加入 `ProfilingManager`，应用可以请求 profiling（性能剖析）并注册接收结果的全局 listener。
- **Android 16（API 36）**：加入 `ProfilingTrigger`、`TRIGGER_TYPE_ANR` 与触发式 profiling 注册，系统检测到 ANR 后可以自动采集指定产物。
- **Android 17（API 37）**：可用 `AnrWarningResult` 和 `ApplicationExitInfo.AnrInfo` 关联系统预警与退出记录。新增的 `TRIGGER_TYPE_ANOMALY`、冷启动、OOM、过量 CPU 使用被杀等触发器各有采集条件；ANR 继续用 `TRIGGER_TYPE_ANR`。

文件名、dump 进程范围和日志格式属于实现细节，我们以目标构建源码为准。

## 调度、锁、I/O 与内核等待

Java 或 Native 栈给出线程停留位置，内核轨迹解释它为什么长时间没有推进。ANR trace 回答“取样时各线程停在哪里”，Perfetto 回答“超时窗口内发生过什么”；两者处在两个时间尺度上，联合诊断要做的是把线程转储中的等待点放回调度、Binder、文件系统和块设备的时间线上。

`nativePollOnce`、`BinderProxy.transactNative` 和 `D` 状态都只是现象：

- 主线程停在 `nativePollOnce`，可能只是消息队列在正常休眠；若超时消息仍未执行，还要检查输入焦点、消息投递和取样延迟。
- 主线程等待同步 Binder，瓶颈可能在调用方、对端用户空间代码、对端调度、嵌套 Binder 调用或驱动路径。
- 看到 `D`，先区分实际等待和冻结等状态映射。块 I/O、direct reclaim、驱动等待都可能产生这种状态。怀疑是 direct reclaim 时，先核对回收事件是否发生在这个线程上，回收区间是否与等待重合。

所以，看到 native 帧，先别急着下“内核故障”的结论；这些现象我们要分别放回后面的调度、Binder 和块设备轨迹里解释。

### 1. ANR trace 能回答什么

我们先看这份文件是怎么来的。`StackTracesDumpHelper` 对 Java 进程调用 tombstoned/ART 的 Java backtrace（调用栈）接口，Java 转储失败时才回退到 native backtrace。一份转储可以包含线程状态、Java 帧、进入 native 的位置和调度统计，不过它仍然是某个时间点附近的样本。等待从什么时候开始、由谁唤醒、在 CPU 运行队列里排了多久、此前经历过哪些 Binder 事务，这些过程信息超出了单次采样的范围，要靠其他材料补上。

所以从一份 ANR trace 里，我们能可靠拿到的是：

- 取样时的线程栈与 Java monitor 关系；
- 主线程当时落在 Java 帧还是 native 调用路径上；
- 同一份转储中已采集进程的瞬时状态；
- trace header（文件头）、ANR reason（超时原因）和进程调度摘要。

下面这些问题，单凭一份转储还回答不了：

- 某个栈帧是否持续了整个超时窗口；
- `RUNNABLE` 线程是否一直占用 CPU。Java/ART 栈中的该状态区分不了线程正在运行还是等待调度，也给不出整个窗口的 CPU 占用；
- `D` 状态由哪一个块请求导致；
- 同步 Binder 的耗时属于驱动、对端排队还是对端业务代码；
- 转储时看到的状态是否就是触发超时那一刻的状态。

线程栈与业务记录已能解释超时时，例如主线程持锁做长计算、业务日志又覆盖了整个窗口，我们就不必为每个 ANR 补抓内核事件。下面这些情况更适合引入 Perfetto：

- 主线程栈与超时原因对不上，怀疑 dump 到达时现场已经变化；
- 主线程在同步 Binder、`fsync`、page fault、direct reclaim 或驱动等待附近；
- 主线程长时间处于 `R`/`R+`，但 CPU 运行片段很少；
- 多个进程同时卡顿，需要区分全局资源压力与单进程缺陷；
- 问题只在特定 SoC、存储介质、thermal 状态或厂商内核上出现。

### 2. 采集前先定义问题

内核 trace 事件量很大，采集前我们至少记录以下信息：

1. ANR 类型和 timeout reason（超时原因）；
2. 目标包名、进程 PID、主线程 TID，以及 trace 内用于区分生命周期的 `upid/utid`；
3. 需要覆盖的时间窗；
4. 想验证的假设，例如“主线程等 system_server 的同步 Binder”；
5. 目标设备的 build fingerprint、平台 tag 与 kernel release（内核版本）。

不同 ANR 的 deadline 并不相同，窗口不要一律向前看 5 秒：输入超时、广播、Service、ContentProvider 和 Job 的计时起点各不相同，窗口要从对应 timeout record（超时记录）或业务事件起点向后覆盖到系统识别 ANR。起点未知时，可以先抓一段更宽的环形窗口，再靠到手的数据缩小范围。

### 3. Android 17 中可用的数据源

#### 3.1 atrace category（事件类别）与 ftrace event

`atrace.cpp` 定义了 category 到 tracepoint（内核埋设的事件记录点）的对应关系。诊断时我们应区分“category 名称”和“内核 event 名称”。

| 目标 | Android 17 配置 | Perfetto 侧主要入口 | 能回答的问题 |
|---|---|---|---|
| ActivityManager 标记 | atrace `am`；Track Event `debug.anr` | `slice`（带起止时间的事件片段）、Track Event（自定义时间标记） | ANR instant、系统侧阶段与 error id（事件标识） |
| 调度 | atrace `sched` | `sched`、`thread_state` | 运行、Runnable、Sleep、D-state 各持续多久 |
| CPU 频率 | atrace `freq`，按需加 `idle` | CPU frequency/idle counters（计数器） | 当时的频点、idle 和频率上限 |
| Binder | atrace `binder_driver` | Binder slices、flow（跨线程关联线）、`android.binder` stdlib（标准查询库） | 调用方、对端、事务与回复的 wall time |
| 文件系统与 bio | atrace `disk` | raw ftrace（原始内核事件）、filesystem slices | 设备支持的文件系统写入与同步、bio queue/complete |
| 块请求 | 显式启用 `block/block_rq_*` | `ftrace_event` 与 `args` | request 的 insert（入队）、issue（下发）、complete（完成）阶段 |
| 内存回收 | atrace `memreclaim` | reclaim slices/raw ftrace | 主线程或系统是否进入 direct reclaim |

这里有三条容易混淆的实现细节：

- 磁盘 category 叫 `disk`；atrace 里没有名为 `block` 的 category。
- `binder_driver` 只要求 transaction、received 和 alloc-buffer 事件。`binder_lock` 是另一个可选 category；`android17-6.18-2026-06_r6` 的 common kernel `binder_trace.h` 里已经没有这些旧式全局锁事件。
- `ftrace_event` 的事件字段存放在 `args`（参数）表中，`debug_id`、`to_proc`、`sector` 都要到 `args` 里取。

#### 3.2 先检查设备暴露了哪些 tracepoint

目标设备是否暴露分析所需的 event，我们先用下面的命令检查，避免采集结束后才发现数据源缺失：

```bash
adb shell '
for event in \
  sched/sched_switch \
  sched/sched_waking \
  sched/sched_blocked_reason \
  binder/binder_transaction \
  binder/binder_transaction_received \
  block/block_rq_insert \
  block/block_rq_issue \
  block/block_rq_complete \
  power/cpu_frequency; do
  if [ -e "/sys/kernel/tracing/events/$event/enable" ]; then
    echo "yes $event"
  else
    echo "no  $event"
  fi
done'
```

`no` 只说明当前 shell 在这个路径下看不到 `enable` 节点，原因可能是内核配置、厂商裁剪、权限或 tracefs 挂载路径不同。`yes` 也只是说明节点存在；事件有没有真的采到，我们再查 Perfetto 的数据源错误、丢事件统计和实际轨道。

#### 3.3 推荐的 Perfetto 配置

下面的 textproto（Perfetto 文本配置格式）用于实验室复现。它保留调度、Binder、块请求、频率、idle 和 reclaim 事件，并抓取进程与线程的对应关系：

```textproto
buffers {
  size_kb: 65536
  fill_policy: RING_BUFFER
}
duration_ms: 30000

data_sources {
  config {
    name: "linux.ftrace"
    target_buffer: 0
    ftrace_config {
      atrace_categories: "am"
      atrace_apps: "com.example.app"

      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      ftrace_events: "sched/sched_blocked_reason"

      ftrace_events: "binder/binder_transaction"
      ftrace_events: "binder/binder_transaction_received"
      ftrace_events: "binder/binder_transaction_alloc_buf"

      ftrace_events: "block/block_rq_insert"
      ftrace_events: "block/block_rq_issue"
      ftrace_events: "block/block_rq_complete"
      ftrace_events: "block/block_bio_queue"
      ftrace_events: "block/block_bio_complete"

      ftrace_events: "power/cpu_frequency"
      ftrace_events: "power/cpu_frequency_limits"
      ftrace_events: "power/cpu_idle"

      ftrace_events: "vmscan/mm_vmscan_direct_reclaim_begin"
      ftrace_events: "vmscan/mm_vmscan_direct_reclaim_end"
    }
  }
}

data_sources {
  config {
    name: "linux.process_stats"
    target_buffer: 0
    process_stats_config {
      scan_all_processes_on_start: true
    }
  }
}

data_sources {
  config {
    name: "track_event"
    target_buffer: 0
    track_event_config {
      enabled_categories: "debug.anr"
    }
  }
}
```

若需要在同一 trace 内解析 EventLog/logcat，再增加下面的数据源；前面的配置没有自动包含 `android.log`。`atrace_apps` 也要换成目标包名。

```textproto
data_sources {
  config {
    name: "android.log"
    android_log_config {
      log_ids: LID_EVENTS
      log_ids: LID_SYSTEM
      log_ids: LID_DEFAULT
    }
  }
}
```

`debug.anr` 是 `PerfettoCategories.ANR_CATEGORY` 的 category 名。64 MB 环形缓冲和 30 秒时长只是复现起点，我们要按设备事件速率、丢事件统计、问题周期和内存预算调整；这组数值适合实验室，不宜直接照搬到线上。

临时复现也可以用 atrace 快速抓取。下面的命令会在设备上抓 30 秒并把输出保存到主机：

```bash
adb shell atrace -z -b 32768 -t 30 \
  sched freq idle binder_driver disk memreclaim am \
  > anr-repro.atrace
```

`-b 32768` 的单位是 KB。atrace 对各 category 的覆盖由目标版本 `atrace.cpp` 决定；若要拿到 `block_rq_insert/issue/complete`，应使用前面的显式 Perfetto 配置。

### 4. 建立可靠的时间参照

`ProcessErrorStateRecord` 在 ANR 处理中写入 `AM_ANR` EventLog，在有 `AnrInfo` 时还会通过 Perfetto SDK 发出名为 `ANR Detected` 的 instant（没有持续时间的瞬时事件），参数可以包含 `anrId`、`errorId`、timeout、PID。这两处标记都发生在异步消费阶段；instant 没有设置历史 timestamp，它的 `ts` 只能标记 `T_report`。能否采到该事件，还受 feature flag（功能开关）、ANR 路径和 trace category 影响。[源码：ProcessErrorStateRecord.java L449–474](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#449)

对齐时我们分开处理事件身份和检测器窗口：

1. 搜索 `ANR Detected`，核对 PID、ANR id 或 error id，再用 `AM_ANR`、stats atom（系统统计事件）、系统日志和 timeout reason 确认是同一次事件，并记录 `T_report`。
2. 用 `TimeoutRecord.mEndUptimeMillis` 或完整 ANR 文件 `DurationsV5` 的首值定位检测器记录的触发时刻，再按对应类型的原始事件、业务起点和计时规则还原窗口。`mEndTakenBeforeLocks` 表示记录时间是否取在潜在锁等待之前，应保留它所反映的精度限制。[源码：TimeoutRecord.java L76–110](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/TimeoutRecord.java#76)
3. 头部的 `TimeoutStart` 取自 `ExpiredTimer.mStartMs`，`Timeout` 取自 `mDurationMs`。native 层通知到期时用 `now() - t.started` 计算已过时间，计时器若有延期也算在内。两者相加只能近似定位到期通知时刻。要核对最初配置的期限，另查对应检测器的启动参数。通知发出、处理消息、记录超时也可能相隔一段时间。[写入文件头](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/StackTracesDumpHelper.java#240)；[ExpiredTimer](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/utils/AnrTimer.java#328)；[native 计时](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_utils_AnrTimer.cpp#1131)
4. 缺少触发记录时，用输入、生命周期或任务起点与日志建立带误差范围的宽窗口，标明 `T_deadline` 尚未精确定位。应用侧 ANR 子集里没有 `DurationsV5`，单从 `T_report` 倒扣固定期限是补不出来的。

Perfetto SQL 的 `ts` 使用 trace 内部时钟，`mEndUptimeMillis` 与 `DurationsV5` 首值使用 uptime 毫秒，EventLog 和日志文件常带 wall clock（日期时间）。我们手工对齐不同产物时，先换算单位，再用 trace 中的 clock snapshot（时钟对应关系快照）或同一个业务标记换算时钟；“纳秒 ts”和日期字符串要先过这一步才能相减。

<!-- gracker-diagram: ch09-02-38-cross-clock-alignment -->
![TimeoutStart、uptime、日期与 trace ts 先做时钟对齐](../../assets/diagrams/ch09/ch09-02-38-cross-clock-alignment.png)

图：`ANR Detected` 标记报告时刻；无论有没有这个 instant，都要另行校准检测器窗口。缺少触发记录时，用业务起点和日志建立带误差范围的时间参照；应用标记和系统 detector 的到期记录是两回事。

### 5. 从主线程状态开始

#### 5.1 `sched` 与 `thread_state` 各自表示什么

`sched` 的每一行表示某线程在 CPU 上运行的一段时间，线程键 `utid` 是 Perfetto 在本次 trace 内分配的线程标识。`end_state` 表示该运行片段结束后进入的状态：

| 值 | 含义 |
|---|---|
| `R` / `R+` | 离开 CPU 后仍可运行，常见于抢占或时间片结束 |
| `S` | 可中断睡眠，等待唤醒 |
| `D` | 按不可中断睡眠上报，含可能映射到 `D` 的冻结和 RT 锁等待 |
| `X` / `Z` | 退出或 zombie（进程已结束但退出状态尚未被父进程回收） |
| `NULL` | 没有解析到运行片段的结束状态，常见于 trace 截止时仍未闭合 |

`end_state` 不会用 `Running` 表示当前片段；行本身就是 Running 区间。要统计等待时间，我们查询 `thread_state`，它会给出 `Running`、`R`、`S`、`D` 等状态区间。

下面的 SQL 用于列出目标进程主线程在分析窗口内的状态，并把跨出窗口的 slice 裁剪到窗口以内：

```sql
WITH params AS (
  SELECT
    42 AS target_utid,
    123000000000 AS window_start,
    133000000000 AS window_end
), ordered AS (
  SELECT s.*, LEAD(s.ts) OVER (ORDER BY s.ts, s.id) AS next_ts
  FROM thread_state s
  JOIN params ON s.utid = params.target_utid
), observed AS (
  SELECT
    MAX(s.ts, params.window_start) AS ts,
    MIN(
      CASE WHEN s.dur = -1 THEN COALESCE(s.next_ts, trace_bounds.end_ts)
           ELSE s.ts + s.dur END,
      params.window_end, trace_bounds.end_ts
    ) AS end_ts,
    s.state, s.io_wait, s.blocked_function,
    s.dur = -1 AS observed_open
  FROM ordered s
  CROSS JOIN params
  CROSS JOIN trace_bounds
  WHERE s.ts < params.window_end
    AND (s.dur > 0 OR s.dur = -1)
    AND s.ts < trace_bounds.end_ts
)
SELECT ts, CASE WHEN NOT observed_open THEN end_ts - ts END AS dur,
       CASE WHEN observed_open THEN end_ts - ts END AS unknown_span_ns, state,
       io_wait, blocked_function, observed_open
FROM observed
WHERE end_ts > ts
ORDER BY ts;
```

先替换主线程 `utid` 和窗口两端的纳秒时间戳。`dur=-1` 表示缺少结束记录，可能在 trace 末尾，也可能出现在中间。譬如，后一条记录已经是 `S`，前一条未闭合的 `R` 就以下一条记录为界截止，再往后的时间属于 `S`，和它无关。[源码：丢事件时不回填 dur](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/common/thread_state_tracker.cc#200)

查询先在同一个 `utid` 内用 `LEAD` 找下一条记录，再裁剪到分析窗口。未闭合的行保留 `observed_open`，`dur` 留空；`unknown_span_ns` 只标出从该行到下一条记录、窗口终点或 trace 终点三者中最早一处的待查范围。这个范围属于待查的未知部分，和已闭合行算出的等待时间分开记。

可以用 Perfetto 的[公开历史样本](https://storage.googleapis.com/perfetto/test_data/android_binder_metric_trace.atr-64f323d9561628a1de87372504ffa900b53d6d214319e3c00b083d0ba8a2bfa5)检查未闭合记录是怎样被截断的。在 Trace Processor v58.2 中，取 `utid=436`，窗口设为 `[21600214358, 26375979653)` 纳秒。第一条 `R` 没有结束记录，下一条 `S` 在 42898 纳秒后就出现了。查询把这段间隔列为未知，后面的 `S` 单独计时。这里选的是 `adbd` 的一个线程，只用来演示缺失终点的处理。

这张表回答的是“线程经历了什么状态”；要解释原因，我们还得把栈、Binder flow、reclaim、I/O 和 CPU 负载放到同一段时间上对齐。

<!-- gracker-diagram: ed09-02-state-window-and-open-tail -->
![选定线程实例后，区分运行、离开状态与窗口交集](../../assets/diagrams/ch09/ed09-02-state-window-and-open-tail.png)

图：`sched` 的一行是 Running，`end_state=D` 说明切出时上报了 `D`。看等待时长要查 `thread_state`。图中的 `R*` 位于末尾，没有下一条记录，虚拟终点只用于标出待查范围，和线程何时恢复无关。

下面按状态汇总已闭合区间。把各行的 `duration_ms` 加起来和窗口长度比较，缺口保留为未知，不要补成 Sleeping。`open_intervals` 单独统计与窗口可能相交的未闭合记录数：

```sql
WITH params AS (
  SELECT
    42 AS target_utid,
    123000000000 AS window_start,
    133000000000 AS window_end
), ordered AS (
  SELECT s.*, LEAD(s.ts) OVER (ORDER BY s.ts, s.id) AS next_ts
  FROM thread_state s
  JOIN params ON s.utid = params.target_utid
), observed AS (
  SELECT
    MAX(s.ts, params.window_start) AS ts,
    MIN(
      CASE WHEN s.dur = -1 THEN COALESCE(s.next_ts, trace_bounds.end_ts)
           ELSE s.ts + s.dur END,
      params.window_end, trace_bounds.end_ts
    ) AS end_ts,
    s.state, s.io_wait, s.blocked_function,
    s.dur = -1 AS observed_open
  FROM ordered s
  CROSS JOIN params
  CROSS JOIN trace_bounds
  WHERE s.ts < params.window_end
    AND (s.dur > 0 OR s.dur = -1)
    AND s.ts < trace_bounds.end_ts
)
SELECT state,
       SUM(CASE WHEN observed_open THEN 0 ELSE end_ts - ts END) / 1e6 AS duration_ms,
       SUM(observed_open) AS open_intervals
FROM observed
WHERE end_ts > ts
GROUP BY state
ORDER BY duration_ms DESC;
```

运行占比没有通用的 30% 分界线。10 秒窗口里主线程只运行 50 ms，可能是在等待一个正常的异步结果，也可能遭遇调度饥饿；我们还要看它在等待什么、何时被唤醒，以及完成期限是否已经到期。

#### 5.2 Runnable 时间

`thread_state.state` 为 `R` 或 `R+` 时，线程具备运行条件却没有占用 CPU。遇到长 Runnable 区间，我们继续检查：

- 同期哪些进程消耗了 CPU；
- 目标线程的 nice、cgroup（控制组）、uclamp 和调度策略；
- 是否有实时线程、长 IRQ（硬件中断）或 vendor（厂商） driver activity（厂商驱动活动）；
- CPU 是否 online（已启用），频率上限是否受 thermal/power policy（温控或功耗策略）约束；
- 唤醒发生在哪个 CPU，线程迁移是否频繁。

下面的查询用于列出窗口内 CPU 时间最高的进程：

```sql
WITH params AS (
  SELECT
    123000000000 AS window_start,
    133000000000 AS window_end
), observed AS (
  SELECT
    p.upid, p.pid,
    COALESCE(p.name, '[unresolved process]') AS process_name,
    MAX(s.ts, params.window_start) AS ts,
    MIN(
      s.ts + s.dur,
      trace_bounds.end_ts,
      params.window_end
    ) AS end_ts
  FROM sched s
  JOIN thread t USING (utid)
  LEFT JOIN process p USING (upid)
  CROSS JOIN params
  CROSS JOIN trace_bounds
  WHERE COALESCE(t.is_idle, 0) = 0
    AND s.dur > 0
    AND s.ts < params.window_end
)
SELECT upid, pid, process_name,
       SUM(end_ts - ts) / 1e6 AS cpu_ms
FROM observed
WHERE end_ts > ts
GROUP BY upid, pid, process_name
ORDER BY cpu_ms DESC
LIMIT 20;
```

这里我们按 `upid` 区分同名进程的不同生命周期，并排除 idle 线程。无进程元数据的线程归入 unresolved，仅凭 NULL 还认定不了它是内核线程。排名只累加已闭合的运行片段。若 `sched` 中有 `dur=-1`，实际运行时间可能被低估，我们要单独核对相应 CPU 的切换记录。各 CPU 上运行时间相加后，多核设备的 `cpu_ms` 可以高于实际经过的窗口时长。排名给出的是同期有哪些 CPU 竞争者。要指认“谁抢走了主线程的 CPU”，光靠 `sched_switch.next_pid` 一项还不够。

#### 5.3 `sched_blocked_reason`

在 `android17-6.18-2026-06_r6` 中，`sched_blocked_reason` 的注释和事件定义都限定为 uninterruptible sleep（不可中断睡眠）。事件字段为：

- `pid`：被记录的线程；
- `caller`：`__get_wchan()` 得到的内核等待位置；
- `io_wait`：该 task（内核任务）当时的 `in_iowait` 标记。

这个事件在 `try_to_wake_up()` 的唤醒路径上检查 `TASK_UNINTERRUPTIBLE`，它的时间戳是唤醒路径上的时刻，阻塞的起点在它之前，两者要分开。若抓取结束时线程仍未被唤醒，就可能看不到它。Perfetto 按事件里的 `pid` 找到被唤醒线程，给已有的阻塞记录回填 `io_wait`，符号可解析时再填 `blocked_function`。普通 `S` 状态 futex 等待的通用调用栈，不在它的覆盖范围内。[内核触发点](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c#4818)；[Perfetto 回填逻辑](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/common/thread_state_tracker.cc#109)

`blocked_function` 给出的是等待位置线索。`io_schedule`、文件系统 wait、driver completion（驱动完成回调）或 reclaim 函数，我们都要结合相邻事件和符号化质量（地址能否正确解析为函数名）解释。`io_wait=1` 能增强 I/O 假设，却标识不了某个具体 request（请求）。

#### 5.4 CPU 频率与 thermal

低频本身证明不了 thermal throttling（温控限频）：线程休眠或负载很低时，DVFS（动态电压频率调节）主动降频是正常行为。我们认定 thermal 影响，至少要同时满足：

- 目标线程存在持续 Runnable 等待或业务工作量；
- `cpu_frequency` 与 `cpu_frequency_limits` 显示可用上限下降；
- thermal zone（温度区域）、cooling device（限频或散热控制设备）或厂商 power/thermal track 在同一时间变化；
- 高频竞争、CPU hotplug（CPU 核动态上下线）和 idle 解释得并不比 thermal 更好。

如果 trace 只采到了 `cpu_frequency`，结论应写成“低频与延迟时间重合，thermal 原因待补证”。

### 6. Binder：拆开客户端等待与服务端处理

从客户端发起同步 Binder 调用到调用返回，这段 wall time 可以拆成以下几段：

1. 客户端组包和进入驱动；
2. 事务投递及服务端 Binder 线程获得运行机会；
3. 服务端方法执行，期间还可能发起嵌套 Binder；
4. reply 投递；
5. 客户端线程重新获得 CPU、读取回复并返回。

`binder_transaction` 在发送事务的线程上下文触发，common kernel 字段包括 `debug_id`、`target_node`、`to_proc`、`to_thread`、`reply`、`code` 和 `flags`。发送方 PID 不在 payload（事件携带的数据字段）中，应通过 `ftrace_event.utid` 关联 `thread`、`process`。`to_thread` 可以为 0，这时发送点还没有指定接收线程。`binder_transaction_received` 只带对应的 `debug_id`，可以从它的线程上下文找实际接收者。请求和回复各有自己的 `debug_id`，所以我们不拿请求的编号去配回复。

从 send 到 received 的间隔，除了驱动执行还包含接收线程取得事务、获得 CPU，并运行到 received tracepoint 之前的等待。我们若固定用 10 ms 判定“驱动竞争”，就会把调度和线程池排队时间误算到驱动。

#### 6.1 优先使用 Perfetto Binder 标准库

Perfetto 会根据 Binder tracepoint 生成 transaction slice 和 flow。我们用下面的查询查看目标进程发起且与窗口相交的同步 Binder 事务：

```sql
INCLUDE PERFETTO MODULE android.binder;

WITH params AS (
  SELECT 7 AS client_upid,
         123000000000 AS window_start,
         133000000000 AS window_end
)
SELECT
  txn.binder_txn_id, txn.client_ts,
  txn.client_upid, txn.client_utid,
  txn.client_dur / 1e6 AS client_wall_ms,
  txn.client_process, txn.client_thread,
  txn.server_upid, txn.server_utid,
  txn.server_process, txn.server_thread,
  CASE WHEN txn.server_dur >= 0 THEN txn.server_dur / 1e6 END
    AS server_wall_ms,
  txn.aidl_name, txn.interface, txn.method_name
FROM android_binder_txns txn
CROSS JOIN params
WHERE txn.client_upid = params.client_upid
  AND txn.is_sync = 1
  AND txn.client_dur > 0
  AND txn.client_ts < params.window_end
  AND txn.client_ts + txn.client_dur > params.window_start
ORDER BY txn.client_dur DESC;
```

先替换 `client_upid` 和时间窗。r1 的 `android.binder` 通过 flow 关联同步事务，要求双方切片都已闭合，且客户端时长不短于服务端时长。上面的 SQL 还排除了 oneway 和客户端时长为零的记录。只要和窗口相交就会入选，输出仍是整段切片的时长。没有查到记录时，我们回到原始事件、slice 和 flow 检查是否漏采或截断。[源码：同步事务筛选](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql#138)

`client_wall_ms` 从发送请求算到客户端收到回复，`server_wall_ms` 从服务端收到请求算到发出回复。调用前的组包和收到回复后的解包不在这两个切片里；要量接口全程，在调用点外再包一层应用埋点。服务端切片很长时，对照 `thread_state` 看时间花在排队等 CPU、实际运行，还是等锁或嵌套调用。若其他版本返回 NULL，我们按未知处理。[源码：Binder 切片起止](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/binder_tracker.cc#280)

<!-- gracker-diagram: ch09-02-45-binder-sql-scope -->
![Binder 查询显式限定同步、实例和窗口](../../assets/diagrams/ch09/ch09-02-45-binder-sql-scope.png)

图：查询只覆盖能关联且满足时长条件的同步事务。没有结果，只说明这条查询没匹配到，Binder 等待仍可能存在。

主机侧 Perfetto 工具支持较新的标准库时，可以加载 `android.binder_breakdown`，查看同一事务的延迟主要发生在 client 侧还是 server 侧：

```sql
INCLUDE PERFETTO MODULE android.binder;
INCLUDE PERFETTO MODULE android.binder_breakdown;

WITH params AS (
  SELECT 7 AS client_upid,
         123000000000 AS window_start,
         133000000000 AS window_end
)
SELECT
  txn.binder_txn_id, txn.client_ts,
  txn.client_process, txn.server_process, txn.aidl_name,
  breakdown.reason_type, breakdown.reason,
  SUM(
    MIN(breakdown.ts + breakdown.dur, params.window_end)
      - MAX(breakdown.ts, params.window_start)
  ) / 1e6 AS duration_ms
FROM android_binder_txns txn
JOIN android_binder_client_server_breakdown breakdown
  USING (binder_txn_id)
CROSS JOIN params
WHERE txn.client_upid = params.client_upid
  AND txn.is_sync = 1
  AND breakdown.dur > 0
  AND breakdown.ts < params.window_end
  AND breakdown.ts + breakdown.dur > params.window_start
GROUP BY txn.binder_txn_id, txn.client_ts,
  txn.client_process, txn.server_process, txn.aidl_name,
  breakdown.reason_type, breakdown.reason
ORDER BY duration_ms DESC;
```

标准库会随 trace processor（Perfetto trace 解析器）演进。查询报“module/table 不存在”时，我们先核对模块名、工具版本和字段，可以升级主机侧工具重试，或者改用兼容的原始表查询。升级只解决解析能力；如果原 trace 没采 Binder、调度或所需字段，仍需要重新采集，缺失的事件事后补不出来。

#### 6.2 用原始事件核对字段

Binder 原始事件有哪些参数，我们用下面的查询确认：

```sql
SELECT
  event.ts,
  event.name,
  thread.tid,
  process.pid,
  process.name AS process_name,
  args.key,
  args.int_value,
  args.string_value
FROM ftrace_event event
LEFT JOIN thread USING (utid)
LEFT JOIN process USING (upid)
JOIN args USING (arg_set_id)
WHERE event.name IN (
  'binder_transaction',
  'binder_transaction_received'
)
ORDER BY event.ts, args.key;
```

字段键名受 trace processor 版本影响，我们先查看 `args.key`，再编写 `EXTRACT_ARG()` 查询更稳妥。要把 `code` 解释为具体方法，还需结合正确的 AIDL interface（接口）和该 build 生成的 transaction 常量。

#### 6.3 判断路径

- 客户端长等待，服务端很晚才开始：检查服务端 Binder 线程可运行时间、线程池占用和调度压力。
- 服务端及时开始但执行很久：展开服务端 slice、嵌套 Binder、锁、I/O 和 CPU 栈。
- 服务端很快回复，客户端晚恢复：检查客户端 Runnable 时间、freezer（进程冻结机制）和优先级。
- 多个调用方同时等待同一服务：检查服务端共享锁、全局队列和资源依赖。
- trace 没有对应 transaction：核对采集窗口、PID/TID 复用、oneway（异步 Binder 事务）语义和 event 是否启用。

Binder 线程名随 Java/native 实现和进程而变化，只用 `Binder:<N>` 过滤会漏掉目标，所以我们以 flow、PID/TID 和事务 slice 为主。

### 7. I/O：区分调用点、文件系统和设备阶段

Java 栈停在 `FileDescriptor.sync()`、SQLite checkpoint 或资源读取附近，说明的是取样点接近 I/O。完整路径还可能经过 page cache（文件页缓存）、writeback、文件系统 journal（日记账）、dm-crypt/dm-default-key（块设备加密层）、device mapper（设备映射层）、blk-mq（多队列块层）和 UFS 存储驱动。

#### 7.1 `write()` 之后的等待位置

普通 buffered `write(2)`（缓冲写）往往把数据复制进 page cache 后返回。线程更容易在以下位置产生长等待：

- page fault 或内存分配进入 direct reclaim；
- dirty page throttling（脏页过多时限制继续写入）；
- `fsync`/`fdatasync` 等待数据和 metadata（元数据）持久化；
- SQLite transaction、WAL sync 或 checkpoint；
- direct I/O（绕过页缓存的直接读写）；
- 文件系统、device mapper 或驱动 completion。

所以，我们如果把每次 `write()` 都描述成“主线程进入 D，直到 `block_rq_complete`”，就与实际的多种路径不符。

#### 7.2 6.18 内核的块事件

块层用 request 表示送往设备的请求，用 bio 表示块 I/O 操作。`android17-6.18-2026-06_r6` 中的事件含义如下：

- `block_rq_insert`：request 即将插入队列；
- `block_rq_issue`：request 发送给 device driver；
- `block_rq_complete`：驱动报告 request 的一部分完成，可能仍有尚未完成的 bio；
- `block_bio_queue` / `block_bio_complete`：bio 进入块层及全部工作完成。

能确认是同一笔 request 时，insert→issue 可用来估计排队时间，issue→complete 反映从下发到这次完成通知的间隔。请求也可能直接下发，没有对应的 insert。遇到重新排队或部分完成时，还会有多次下发或完成通知。不要把其中一段当作整次 `fsync()` 的耗时。[直接下发](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/block/blk-mq.c#3311)；[重新排队](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/block/blk-mq.c#1534)

这些 raw event 都没有可以稳定跨事件使用的 request id。仅用 `dev + sector（设备号与扇区号）` 配对，会在并发、merge、split（请求拆分）、重复访问同一扇区和 partial completion（部分完成）时发生错配。完成事件也常在 IRQ 或 kworker（内核工作线程）上下文触发，按 `ftrace_event.utid` 归属到最初发起 I/O 的应用会张冠李戴。

<!-- gracker-diagram: ch09-02-48-block-request-stages -->
![request 入队、下发与完成有不同含义](../../assets/diagrams/ch09/ch09-02-48-block-request-stages.png)

图：原始事件通常不带稳定 request ID；完成事件的发射线程可能是 IRQ 或 kworker，别记到原始应用头上。

下面的查询用于查看目标窗口内块事件的真实参数，避免在依据不足时做一对一配对：

```sql
SELECT
  event.ts,
  event.name,
  thread.name AS emitter_thread,
  process.name AS emitter_process,
  args.key,
  args.int_value,
  args.string_value
FROM ftrace_event event
LEFT JOIN thread USING (utid)
LEFT JOIN process USING (upid)
JOIN args USING (arg_set_id)
WHERE event.name IN (
  'block_rq_insert',
  'block_rq_issue',
  'block_rq_complete',
  'block_bio_queue',
  'block_bio_complete'
)
  AND event.ts >= 123000000000
  AND event.ts < 133000000000
ORDER BY event.ts, event.name, args.key;
```

拿到 `dev`、`sector`、`nr_sector`、`rwbs`、`comm` 和 error 等键后，我们可以按目标内核字段写一个局部分析脚本。结论中要保留 merge 与 partial completion 带来的不确定性。

#### 7.3 联合判断

一条可信的 I/O 归因通常要凑齐四组材料：

1. 应用栈或用户空间 slice 指向同步 I/O；
2. 在主线程的 `thread_state` 中找到重合的等待区间，再查同一 `utid` 的 reclaim 事件或同步等待栈；
3. 文件系统/bio/request 事件在窗口内出现异常长尾或排队；
4. request 完成、reclaim 结束或锁释放后，主线程被唤醒并继续执行。

若只有“主线程 D + 全机有慢 block request”，我们的结论只能写到相关性；要证明因果，还需要 syscall（系统调用）或内核栈采样、文件系统 trace、device mapper 路径或可控复现实验。

固定的 4 KB/50 ms、1 MB/100 ms 阈值不适用于所有设备。判断设备是否变慢时，我们要与同机型、同温度、同队列深度、同 request 类型的正常数据比较，并分开观察耗时分位数和明显偏离主体分布的样本。

### 8. 内存回收和全局压力

主线程 D-state 或耗时较长的 syscall 也可能来自 direct reclaim。采集 `mm_vmscan_direct_reclaim_begin/end` 后，我们检查：

- reclaim 是否发生在目标线程上下文；
- 回收区间是否与主线程等待重合；
- PSI memory（资源压力导致任务停顿的时间）、major fault、kswapd（后台内存回收线程）、compaction（内存规整）和 swap/zram（交换区或压缩内存）是否同时上升；
- 多个前台进程是否一起变慢；
- 触发点是一次大分配、缺页，还是全局内存压力。

应用发起大分配与系统内存紧张可以同时成立，我们写结论时不必把责任强行二分为“应用侧”或“系统侧”。修复可能包括降低内存峰值、把工作移出完成期限、避免同步触发缺页，也可能需要调整系统内存参数和 vendor 策略。

### 9. AnrHelper 与取样偏差

ANR 处理走异步队列：目标进程的转储先提交，完整 ANR 处理可能排队。检测路径把记录交给 `AnrHelper.appNotResponding()`；`AnrHelper` 先把目标进程的临时转储提交给 early-dump executor（执行器），再由 `AnrConsumer` 依次处理队列并调用 `ProcessErrorStateRecord.appNotResponding()`。后者设置 `notResponding` 状态、写入 `AM_ANR` EventLog，并在条件满足时发出 Perfetto ANR instant（瞬时事件）。

目标进程排在转储清单的首位。只有在非静默 ANR 且未启用 `onlyDumpSelf` 时，parent、`system_server` 和 persistent 进程才可能作为额外候选进入 `firstPids`。native interest（系统关注的 native 进程）另行筛选，还要看目标应用的类型。

`AnrHelper` 还会对同一 PID 的 predump（预转储）、queued ANR（已排队记录）和正在处理的 ANR 去重，由 consumer（队列消费者）串行处理记录。因此文件里各段栈来自不同时刻：

- 目标进程的 early dump 更接近超时现场，后续进程的栈可能晚数秒。
- 消费时 `reportLatency` 超过 10 秒或开机 uptime 不足 10 分钟的记录会走 `onlyDumpSelf`，从“文件里没有对端栈”推导不出“系统没有尝试采集对端”；这样处理的目的是避免已经失去时效的大范围采集继续增加系统压力。

排障时我们记录：

- ANR 检测时刻；
- early dump 的时刻；
- 完整 trace 中各 PID 段落的时间；
- `reportLatency`、dump duration（转储耗时）、超时或 fallback（回退路径）日志；
- 是否处于 `onlyDumpSelf`，或 silent/background ANR（不弹出前台 ANR 对话框的后台处理）路径。

我们靠这组时间来解释“ANR 时主线程被卡住，trace 却已经回到 `nativePollOnce`”一类矛盾。线程可能在 dump 到达前恢复，栈没有错，只是样本晚了。

### 10. eBPF 的适用范围

Android 的 eBPF 基础设施早于 Android 14。内核配置、SELinux、BPF loader（加载器）和稳定性评估允许时，系统组件可以用 BPF 在内核事件发生时做过滤和聚合。这份能力留在系统侧：第三方应用没有随意加载 BPF 程序的权限，BPF 在应用侧也当不了通用 ANR SDK。

BPF 程序仍会在事件路径上执行，事件频率、map（BPF 键值存储）操作、栈采样和上报都会产生开销。若系统团队采用它辅助 ANR，我们要在目标内核与 SoC 上测量 CPU、内存、功耗、丢事件情况和 verifier（内核安全校验器）限制，并提供停用开关。BPF 的校验和权限只说明程序满足加载约束；零开销、绝不扰动事件时序，都不在它的承诺之内。

### 11. 从证据生成分类

自动分类时，我们按下面的顺序产出“候选原因”：

1. 用 reason、PID、时间和事件 ID 确认事件身份；采到 `ANR Detected` 时，单独记录 `T_report`。再按超时记录、计时头和原始事件校准 `T_deadline` 与窗口：检测器触发时刻以校准结果为准，instant 的发出时刻只作参照；
2. 计算主线程 `thread_state` 分布；
3. 对长 `S` 检查 monitor、Binder flow 和嵌套调用；
4. 对长 `R` 或 `R+` 检查 CPU 竞争、优先级、频率上限与 thermal 状态；
5. 对长 `D` 检查冻结记录、`blocked_function`、reclaim、文件系统和 block 事件；
6. 对长 Running 检查用户态 slice、CPU sampling（定期采样调用栈）、GC 和业务阶段；
7. 输出依据、反证、置信度及仍缺的数据。

分类结果止步于“Binder ANR”“I/O ANR”这样的标签，指导修复的力度有限。报告还应写清主线程等待同步 Binder 的时长、server 线程开始运行的时刻、同一窗口 Binder 线程池的占用情况，以及客户端是否存在长 Runnable；这些字段都要来自同一事件的 trace。然后我们据此验证服务端线程池、共享锁或请求合并策略的假设，依据不足时保留为候选解释。

### 12. 生产采集策略

不同 SoC、kernel config（内核配置）、trace processor 和业务负载下的事件采集成本差异很大，固定百分比套不到所有组合。上线前我们要覆盖目标设备组合，把下面这些量出来：

- tracing 开关前后的 CPU、功耗、帧时延和 Binder/I/O P95/P99（95%/99% 样本不超过的分位值）；
- 每秒 trace 字节数、buffer wrap（环形缓冲覆盖一轮）周期与 `ftrace` 丢事件数量；
- ANR 快照成功率、覆盖时长、文件大小和限流命中率；
- 低内存、thermal、存储压力下的额外扰动；
- 脱敏、保留期、上传网络与用户授权。

实践上可分三层：

- 开发复现：按假设显式开启完整事件，保留 CPU sampling 和用户空间业务标记；
- 灰度诊断：只在一部分设备上启用，并限制时长和触发频率，验证数据质量及开销；
- 线上快照：优先使用系统提供的 trigger-based capture（按系统事件触发采集），只解析已经采到的类别，不声称 ANR 后能补回未采集的历史事件。

每次修改 category，我们都应重新测量。设备提供某个 tracepoint，未必适合持续开启；低频测试结果也外推不到 Binder 或 I/O 请求集中出现的场景。

### 13. 一份联合诊断报告应包含什么

交付给应用、Framework 或内核团队时，我们的报告至少包含：

- build fingerprint、它与 `android-17.0.0_r1` 的对应关系，以及内核与 `android17-6.18-2026-06_r6` 的对应关系；
- ANR 类型、reason、检测时刻、目标 PID/TID；
- ANR trace 中主线程栈及该段转储时间；
- Perfetto 分析窗口和时钟对齐方法；
- 主线程 Running/R/S/D 时长；
- Binder、reclaim、filesystem（文件系统）、block、frequency、thermal 的相关记录；
- 能排除的假设；
- 结论置信度、缺失事件与下一次复现要增加的数据源。

联合诊断靠的是时间一致性：线程栈说明取样位置，scheduler（调度器）说明线程何时能运行，Binder flow 说明跨进程依赖，filesystem/block 说明 I/O 经过了哪些阶段。只有这些材料在同一个窗口互相支持时，才适合把“相关”写成“根因”。

## 常见误区

ANR 分析里有几个反复出现的误判，我们把它们集中列出来，方便对照检查。

### 看到 `nativePollOnce` 就排除应用责任

`nativePollOnce` 这个栈帧本身说明不了主线程空闲：它的下游既可能在 epoll 等待，也可能在执行 native 回调。我们先看完整 native 栈和采样点附近的调度状态；确认当时在等待事件后，仍要回看 `T_deadline` 前的主线程消息、输入流和 ANR 类型，判断耗尽期限的工作是否已经结束。

### 应用 CPU 占比最高就直接优化 CPU

前台计算、渲染和启动都可能让应用成为采样区间内的 CPU 热点。我们先确认主线程是否长期处于 Running、热点是否位于超时路径，以及移除热点能否降低 wall time，再决定优化对象。

### `D` 状态等于磁盘慢或被冻结

`D` 是内核报告的状态，冻结任务和等待 RT 锁的任务也可能显示为 `D`。要判断具体原因，我们需要结合 kernel callstack（内核调用栈）、block I/O（块设备读写）、驱动事件或 cgroup 冻结记录。

### 高 Load 足以证明系统问题

Load 同时统计可运行任务和计入负载的不可中断等待任务，常见的 1、5、15 分钟数值还是衰减平均值，几秒钟的 ANR 窗口装不进这个尺度。要判断目标线程受到的影响，我们还是回到该窗口内的 sched 调度事件、CPU 频率、I/O 和 PSI 上看。

### trace 中的附加进程都是 Binder 对端

系统还会收集 parent、`system_server`、persistent、可能的输入法、native interest 和 CPU 活跃进程。对端关系要靠 Binder transaction flow（事务流）或调用双方的栈来证明。

### 一份 ANR trace 足够覆盖全程

线程转储只记录一个采样点，`ApplicationExitInfo` 保存的又只是目标进程的第一段 trace。疑难问题需要我们结合 Perfetto、系统日志、业务事件和多次同类样本，补齐超时前后的执行过程。

## 相关章节

- [9.1 ANR 机制、类型与触发条件](01-anr-mechanism-types-triggers.md)：监视器、deadline 与报告路径。
- [9.3 特殊与跨边界 ANR](03-special-anr.md)：冻结、焦点和厂商场景。
- [9.4 ANR 诊断案例集](04-case-studies.md)：把证据流程用于完整案例。
- [1.9 Android IPC 全景与 Binder 性能](../../part1-fundamentals/ch01-architecture/09-ipc-binder-performance.md)：同步事务、线程池与调用链。
- [14.6 Android Tracing 基础设施与自定义 Trace](../../part3-tools/ch14-perfetto/06-android-tracing-infrastructure-custom-trace.md)：ftrace、atrace 与 trace_marker。
- [26.2 崩溃与 ANR 监控](../../part5-app/ch26-observability/02-crash-anr-monitoring.md)：线上聚合与监控体系。

## 参考资料

- [Android Developers：诊断和修复 ANR](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)
- [Android Developers：Android vitals 的 ANR 指标](https://developer.android.com/topic/performance/vitals/anr)
- [Google Play Console Help：Android vitals 统计口径与数据范围](https://support.google.com/googleplay/android-developer/answer/9844486?hl=en)
- [Android Developers：ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [Android Developers：ProfilingTrigger](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [Android Developers：trigger-based capture](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [AOSP android-17.0.0_r1：ProcessErrorStateRecord](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java)
- [AOSP android-17.0.0_r1：ProcessCpuTracker](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java)
- [AOSP android-17.0.0_r1：AppProfiler](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppProfiler.java)
- [AOSP android-17.0.0_r1：ResourcePressureUtil](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/ResourcePressureUtil.java)
- [AOSP android-17.0.0_r1：StackTracesDumpHelper](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/StackTracesDumpHelper.java)
- [AOSP android-17.0.0_r1：AnrHelper](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrHelper.java)
- [AOSP android-17.0.0_r1：TimeoutRecord](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/TimeoutRecord.java)
- [AOSP android-17.0.0_r1：Java dump JNI](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp)
- [AOSP android-17.0.0_r1：MessageQueue JNI](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_MessageQueue.cpp)
- [AOSP android-17.0.0_r1：native Looper](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/libutils/Looper.cpp)
- [AOSP android-17.0.0_r1：debuggerd client](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/client/debuggerd_client.cpp)
- [AOSP android-17.0.0_r1：AnrLatencyTracker](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/anr/AnrLatencyTracker.java)
- [AOSP android-17.0.0_r1：AppExitInfoTracker](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java)
- [AOSP android-17.0.0_r1：ApplicationExitInfo](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java)
- [AOSP android-17.0.0_r1：ProfilingManager](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java)
- [AOSP android-17.0.0_r1：ProfilingTrigger](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java)
- [AOSP android-17.0.0_r1：ProfilingService](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java)
- [AOSP android-17.0.0_r1：ProfilingResult](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingResult.java)
- [Android Common Kernel android17-6.18-2026-06_r6：PSI](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/accounting/psi.rst)
- [Android Common Kernel android17-6.18-2026-06_r6：task state](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/sched.h)
- [Android Common Kernel android17-6.18-2026-06_r6：futex wait/wake](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/futex/waitwake.c)
- [Android Common Kernel android17-6.18-2026-06_r6：cgroup v2 freezer](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/cgroup-v2.rst)
- [高爷：Android App ANR 系列 2——ANR 分析套路和关键 Log 介绍](https://www.androidperformance.com/2025/02/08/Android-ANR-02-How-to-analysis-ANR/)
- [高爷：Android App ANR 系列 3——ANR 案例分享](https://www.androidperformance.com/2025/02/08/Android-ANR-03-ANR-Case-Share/)

- [Android Developers：ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager)
- [AOSP android-17.0.0_r1：PerfettoCategories](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PerfettoCategories.java)
- [AOSP android-17.0.0_r1：atrace categories](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/cmds/atrace/atrace.cpp)
- [Perfetto：CPU scheduling events](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [Perfetto：SQL tables](https://perfetto.dev/docs/analysis/sql-tables)
- [Perfetto：Binder standard library](https://perfetto.dev/docs/analysis/stdlib-docs#android-binder)
- [Perfetto：Android trace query cookbook](https://perfetto.dev/docs/analysis/common-queries)
- [Android Common Kernel android17-6.18-2026-06_r6：sched trace events](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h)
- [Android Common Kernel android17-6.18-2026-06_r6：Binder trace events](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_trace.h)
- [Android Common Kernel android17-6.18-2026-06_r6：block trace events](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/block.h)
