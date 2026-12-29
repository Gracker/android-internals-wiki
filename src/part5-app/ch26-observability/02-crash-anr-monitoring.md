---
title: Crash 与 ANR 监控体系
chapter: '26.2'
section: '26.2'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-27'
last_source_verified_at: '2026-12-27'
last_verified_against: AOSP android-17.0.0_r1 RuntimeInit, libcore, debuggerd, ART SIGQUIT, Binder, isolated UID, WebView, ANR warning dispatch, dump and exit-info paths; Android 10-17 API and behavior docs, POSIX signal safety, Kotlin coroutines, ProfilingManager, R8, NDK, Crashlytics, Android vitals and Play Developer Reporting API, 2026-12-27; static review only, no crash/ANR/device injection
last_idle_audit_at: '2026-10-19T10:40:11+08:00'
confidence: high
sources:
- type: clipping
  path: Clippings/线上疑难问题该如何排查和跟踪?-Android开发高手课-极客时间 1.md
- type: clipping
  path: Clippings/线上疑难问题该如何排查和跟踪?-Android开发高手课-极客时间 2.md
- type: clipping
  path: Clippings/线上疑难问题该如何排查和跟踪?-Android开发高手课-极客时间 3.md
- type: clipping
  path: Clippings/线上疑难问题该如何排查和跟踪?-Android开发高手课-极客时间 33.md
- type: clipping
  path: Clippings/线上疑难问题该如何排查和跟踪?-Android开发高手课-极客时间 35.md
- type: clipping
  path: Clippings/Android 应用稳定性剖析与优化 - Java Crash 监控:实现自定义 Crash 处理器.md
- type: clipping
  path: Clippings/Android 应用稳定性剖析与优化 - Native Crash 监控:为我们应用插上监控 Native Crash 的电子眼.md
- type: official
  path: https://developer.android.com/reference/java/lang/Thread.UncaughtExceptionHandler
- type: official
  path: https://developer.android.com/topic/performance/vitals/crash
- type: official
  path: https://developer.android.com/tools/retrace
- type: official
  path: https://developer.android.com/ndk/guides/ndk-stack
- type: official
  path: https://developer.android.com/build/include-native-symbols
- type: official
  path: https://firebase.google.com/docs/crashlytics/android/get-deobfuscated-reports
- type: official
  path: https://firebase.google.com/docs/crashlytics/ndk-reports
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int)
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/handle-termination
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/about/versions/17/features#profilingmanager-new-triggers
- type: aosp
  path: frameworks/base/core/java/com/android/internal/os/RuntimeInit.java
- type: aosp
  path: system/core/debuggerd/crash_dump.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/libdebuggerd/tombstone.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/proto/tombstone.proto
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java
- type: legacy-reference-preserved
  path: frameworks/base/core/java/android/app/ApplicationExitInfo.java
- type: legacy-reference-preserved
  path: developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,int,int)
- type: legacy-reference-preserved
  path: developer.android.com/topic/performance/vitals/anr
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo.AnrInfo
- type: official
  path: https://developer.android.com/reference/android/app/AnrWarningResult
- type: official
  path: https://developer.android.com/topic/performance/vitals/anr
- type: official
  path: https://developer.android.com/topic/performance/vitals
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewClient
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/9844486
- type: official
  path: https://developer.android.com/kotlin/coroutines/coroutines-adv
- type: official
  path: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/await.html
- type: official
  path: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.sync/-mutex/lock.html
- type: official
  path: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/run-blocking.html
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrHelper.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/StackTracesDumpHelper.java
- type: source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_catcher.cc
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/IBinder.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/IPCThreadState.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebView.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebViewRenderProcessClient.java
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/tombstoned/tombstoned.cpp
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_set.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrWarningController.java
- type: official
  path: https://pubs.opengroup.org/onlinepubs/9799919799/functions/V2_chap02.html
- type: official
  path: https://source.android.com/docs/core/tests/debug#debuggerd
- type: official
  path: https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs
- type: official
  path: https://developer.android.com/about/versions/14/behavior-changes-14
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: official
  path: https://firebase.google.com/docs/crashlytics/upgrade-to-crashlytics-gradle-plugin-v3
- type: official
  path: https://developers.google.com/play/developer/reporting/reference/rest/v1beta1/vitals.anrrate/query
tags:
  - crash-reporting
  - symbolication
  - deobfuscation
  - alerting
  - anr-monitoring
  - sigquit
  - main-thread-monitor
  - play-vitals
related_chapters:
- '26.1'
- '20.2'
- '20.3'
- '17.8'
- '20.1'
- '20.4'
- '9.2'
- '9.7'
- '17.11'
last_draft_polish_at: '2026-08-15T18:25:21+08:00'
last_review_finalize_at: '2026-12-27T10:26:38+08:00'
last_rework_at: '2026-12-27T09:39:20+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch09-anr/9.11-enterprise-anr-monitoring-platform-design.md
- src/part5-app/ch26-observability/02-crash-reporting.md
- src/part5-app/ch26-observability/04-anr-monitoring.md
---

# Crash 与 ANR（Application Not Responding，应用无响应）监控体系

线上应用崩溃（Crash）时，进程马上就要退出，定位要用的信息得尽量抢在退出前保存下来；归集、符号化和告警，都放到之后还有可用执行窗口的时候再做。Java Crash 指未处理的 Java/Kotlin 异常，Native Crash 指 C/C++ 等原生代码触发的致命信号，捕获机制见 20.2、20.3 和 17.9。符号化是把混淆名或二进制地址还原成可读的函数名、文件名和行号的过程。这一节我们要讲的是，本地留存、多进程归集、符号化、告警和发布门禁这一整套体系怎么搭。

> 源码基线：AOSP（Android Open Source Project，Android 开源项目） `android-17.0.0_r1`，平台上界 Android 17 / API 37。Crash 与 ANR 的主路径都位于 Android 框架、ART（Android Runtime，Android 运行时）、bionic C 库与 debuggerd（系统崩溃和线程转储服务）等用户空间组件，不依赖内核专有实现，因此不附加内核标签。

Crash 监控依赖异常或信号处置路径，ANR 监控依赖主线程、系统超时或退出记录。两者可以共享事件模型、设备信息和上传通道，现场采集的时机和可靠性却不一样，所以后面我们把这两条线分开讲。

## Java、Native Crash 现场与上报

### Crash SDK 的四段路径：捕获、序列化、持久化、上报

崩溃时，当前线程、堆、锁、文件描述符和线程池都可能已经出了问题。我们只在崩溃入口保存最小现场，随后继续默认退出链。构建标识要跟着现场一起存：如果用户更新了应用才重新打开，用这次启动的版本去找上次崩溃的符号文件，就可能找错。

扫描、补充设备信息、脱敏和上传交给下次启动或仍能正常工作的辅助进程。服务端再做符号化、聚合和告警。

<!-- gracker-diagram: a287-01-crash-preservation-and-next-healthy-window -->
![崩溃现场保全与后续上报使用不同执行窗口](../../assets/diagrams/ch26/a287-01-crash-preservation-and-next-healthy-window.png)

图：别指望故障进程的后台队列还能跑完。上报失败时保留原事件 ID 重试，收到服务端确认（ACK）后再回收本地记录。

#### 捕获：Java 与 Native 的执行环境

我们先看 Java 这边：未捕获异常的公开入口是 `Thread.UncaughtExceptionHandler`。在 AOSP 的 [`RuntimeInit.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java) 里，`LoggingHandler` 记录 `FATAL EXCEPTION`，`KillApplicationHandler` 向 ActivityManager（系统活动与进程管理服务）报告崩溃，并在 `finally` 中执行 `Process.killProcess()` 与 `System.exit(10)`。`mCrashing` 状态位负责挡住崩溃处理的递归进入。

为什么 logcat 里已经有了 `FATAL EXCEPTION`，还得继续调用默认处理器？看 [`Thread.dispatchUncaughtException()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java#3375) 的顺序：平台先调用负责记日志的预处理器，再调用线程的异常处理器。单看这行日志，还不知道异常有没有传到 `KillApplicationHandler`。

安装自定义默认处理器时，先保存原处理器。无论最小记录写入是否成功，都在 `finally` 中向原处理器转交一次，并检查调用链能否回到平台默认处理器。别转交给 `ThreadGroup`，也别临时查询当前默认处理器再调用，否则可能调回自己。处理器运行在抛出异常的线程上，别等网络、拿业务锁或遍历大型对象图。

Native Crash 这边，Android 平台的路径约束更多。debuggerd 是 Android 的原生崩溃诊断机制；它的 [`debuggerd_handler.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp) 预先准备辅助伪线程所用栈，并以 `SA_RESTART | SA_SIGINFO | SA_ONSTACK | SA_EXPOSE_TAGBITS` 注册信号处理。`SA_ONSTACK` 是在当前线程具备 alternate signal stack 时请求使用它，这份辅助线程栈要和备用信号栈分开看。

收到致命信号后，常规路径会启动辅助进程 `crash_dump`。[`crash_dump.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp) 通过 Linux 进程追踪接口 `ptrace` 读取线程状态，向 tombstoned（系统转储存储服务）申请输出文件描述符，写入文本和 protobuf 格式的 tombstone，完成后通知 tombstoned 保存。tombstone 包含信号、寄存器、线程栈和内存映射等信息。这条路径有时走不完，例如进程设置了 `no_new_privs` 时，处理器会走进程内的回退路径。

这条路径有两个容易踩错的地方：

- 信号处理代码在目标进程内初始化，`crash_dump` 与 tombstoned 只参与后续抓取和保存。调试时如果 `lldb` 或 `strace` 已经附加到目标进程，`crash_dump` 可能就附加不上了。遇到只在调试时缺失的 tombstone，先排除这个干扰。
- 平台处理器依赖预分配栈、管道、专用辅助进程和平台权限，普通 Crash SDK 照搬不来。自定义信号处理函数只能使用经过审计的异步信号安全（async-signal-safe）操作和预分配内存；构造 JSON、申请堆内存、获取普通互斥锁、发起网络请求，这些都要避开。

第三方应用通常读不到 `/data/tombstones`，所以应用侧一般通过经过验证的 Native Crash SDK 生成 minidump（只保存诊断所需线程、寄存器和选定内存信息的小型转储），或在后续启动时查询系统 API `ApplicationExitInfo`，由它返回近期进程退出原因。tombstone、bugreport（系统诊断包）、logcat（Android 日志工具）与 `ndk-stack` 主要用于开发和平台诊断；`ndk-stack` 是 NDK（Native Development Kit，Android 原生开发工具包）自带的地址符号化工具。

<!-- gracker-diagram: a287-03-debuggerd-crash-dump-and-tombstoned-fds -->
![crash_dump 负责抓取和写入，tombstoned 管理输出 FD](../../assets/diagrams/ch26/a287-03-debuggerd-crash-dump-and-tombstoned-fds.png)

图：公开 ExitInfo 的 native trace 需按 reason 和版本解码；protobuf tombstone 要先解码，和 Java 文本栈是两种数据。


#### 最小记录的字段设计

我们可以让捕获入口围绕一份版本化的 `CrashEnvelope` 组织数据。CrashEnvelope 是崩溃事件的外层数据结构，存放摘要和附件索引；Java 与 Native 路径能安全写出的字段集合并不相同。

| 字段 | 用途 | 采集边界 |
| --- | --- | --- |
| `schema_version` | 让服务端兼容旧客户端 | 表示数据结构版本；废弃字段仍保留解析能力 |
| `crash_id` / `sequence` | 幂等上传和端侧关联；幂等表示同一事件重复提交时只记一次 | 尽量提前生成；不要在 Native 信号处理器内临时创建 UUID（Universally Unique Identifier，通用唯一标识符） |
| `event_time_wall_ms` | 与发布、日志和服务端事件对时 | 系统日期时间可能被校准，不单独用于计算耗时 |
| `elapsed_realtime_ms` | 同一次开机内的事件排序 | `SystemClock.elapsedRealtime()` 从开机算起，包含深度睡眠。算进程启动后的时长要减去进程启动时保存的同口径读数，不能跨设备或跨重启相减 |
| `process_name` / `pid` / `thread_name` | 区分应用进程、进程 ID（PID）与线程 | Native 样本优先使用 minidump 或 tombstone 中已有字段 |
| `exception_type` / `signal` | 区分 Java 异常和 Native 致命信号 | 端侧不做复杂根因推断 |
| `raw_stack` / `top_frame` | 反混淆、符号化和初步聚合 | Native 侧还需 `.so` 共享库、相对地址、ABI（应用二进制接口）与 Build ID（构建时写入二进制的唯一标识） |
| `application_id` / `version_code` / `git_sha` | 绑定发布产物、R8 映射文件（mapping）和原生符号文件（symbols） | `git_sha` 是 Git 提交哈希；这些字段由构建流水线注入，不在崩溃现场拼装 |
| `breadcrumbs` | 提供崩溃前的有限操作轨迹；breadcrumb 是预先记录的关键事件摘要 | 平时写入固定容量环形缓冲区，现场只读取已完成槽位 |
| `privacy_policy_version` | 追踪脱敏与字段许可规则 | 不保存用户明文输入、认证令牌（token）或完整 URL |

对 Java 路径，我们可以在受控上限内输出异常类型和堆栈；对 Native 路径，推荐让成熟 SDK 或平台机制保存寄存器、线程和内存映射。如果取一个字段要分配堆内存、加锁或发起 Binder（Android 进程间通信机制）调用，就别在 Native 信号处理器里采集它。比如，同步跨进程调用会让崩溃线程等对端返回。

#### 序列化：摘要与附件分开演进

Crash 样本不宜直接复用普通业务埋点格式。它的单条价值更高，附件大小差异也更大，还需要跨多个线上版本保持可解析。我们把数据分成两层：

- 摘要：`crash_id`、数据结构版本、异常或信号、进程、线程、构建标识、栈顶帧（top frame）、采样策略版本。
- 附件：完整 Java 堆栈、minidump、可公开取得的 tombstone 数据、受限日志片段、崩溃前的有限操作记录或诊断追踪。

每个附件应记录类型、字节数、压缩方式、脱敏策略版本和内容摘要。服务端先接收小型摘要并完成幂等登记，再按问题组的出现时间、样本价值和流量策略请求附件——issue 就是服务端把同一根因候选的多条崩溃归在一起形成的问题组。字段新增保持向后兼容；任一端不认识新字段时，仍要允许最小样本入库。

#### 持久化：按捕获环境选择写入方式

“临时文件→同步数据（例如`fsync`）→原子重命名”的提交协议适合健康执行环境或受约束的 Java 记录，拿它来证明完整的 Native 信号处理代码安全，还不够。POSIX 把若干相关系统调用列为异步信号安全，但路径构造、缓冲区、FD、分配/锁、errno 保存和可能的阻塞，我们仍要逐步审计。原子名称切换只管改名这一步；整条处理路径是否有界完成、掉电后数据是否还在，都不在它的保证范围内。

对 Java 路径和后续整理进程，我们可以采用以下规则：

1. 每个应用进程写独立目录或独立文件，避免共享可变索引。
2. 先完成临时文件，再将其原子重命名为可扫描文件；需要抵御掉电时，还要考虑文件与父目录的持久化语义。
3. 下次启动只处理完整记录，损坏或半写文件进入隔离区，不反复阻塞上传队列。
4. 设置字节配额和保留策略，优先保存未上传的致命崩溃（fatal）样本及新问题组的代表附件。

SQLite 适合在进程恢复后做索引，记录“待上传、上传中、已确认”等状态转换；崩溃现场唯一的写入路径交给它却靠不住——崩溃线程可能正持有数据库锁，事务和连接状态也未必可用。

对 Native 路径，应使用经过验证的 minidump 实现、预打开文件描述符与固定大小缓冲区，或把复杂抓取交给健康的进程外组件。平台 debuggerd 用的是专用架构，别把它当成应用层任意信号处理器的通用模板。


#### 上报的执行者与优先级

上传由下次启动或健康的辅助进程执行。我们通常先扫描完整记录，按原构建标识补齐版本信息，再补充设备信息、脱敏、上传摘要，按服务端策略上传附件，确认后回收本地文件。fatal 指会导致进程退出的未处理崩溃，non-fatal 指应用捕获后继续运行的异常记录，两者要分开统计。

| 优先级示例 | 样本 | 处理方式 |
| --- | --- | --- |
| P0 | 新版本启动致命崩溃、核心交易路径致命崩溃 | 尽快上传摘要；附件仍受网络、隐私和大小策略限制 |
| P1 | 新问题组、Native Crash、影响面快速扩大的问题组 | 提高代表样本保留率，并核对符号文件状态 |
| P2 | 已知问题组的重复样本、非致命异常 | 保留计数和分层抽样，减少重复附件 |
| P3 | 大型日志或追踪文件 | 默认不进入崩溃首批上传，只在授权诊断流程中获取 |

服务端以 `crash_id` 和附件内容摘要实现幂等：同一份数据重复上传只入库一次，客户端的重试也就不会被计成多个受影响事件。采样记录还要带上策略版本与纳入概率，服务端才解释得了分层采样后的趋势。上传模块自身应公开待上传字节数、丢弃原因、重试次数和最近成功时间，免得“采集失效”被误读成“稳定性改善”。

### 多进程 Crash 上报的可靠性保证

多进程上报至少要区分三类进程：应用自己声明的普通进程、isolated service（隔离服务）进程，以及多进程模式下的 WebView renderer（负责解析和绘制网页的独立渲染进程）。隔离服务和渲染进程受到的系统限制不同，采集器能装在哪儿、由谁初始化，得分别看。

#### 普通应用进程：各自捕获，统一归集

对以 `android:process` 声明的普通应用进程，我们可以在每个进程安装轻量捕获模块，但只让主进程或专用上传进程拉取配置并执行网络上传。

| 层次 | 设计 | 需要验证的失败场景 |
| --- | --- | --- |
| 初始化 | 每个目标应用进程安装异常处理器，初始化要幂等 | 子进程早于主进程启动或直接崩溃 |
| 本地文件 | 以稳定的进程角色和唯一文件名隔离写入 | 多进程同时崩溃、PID 被系统复用 |
| 配置 | 主进程写版本化只读快照，其他进程读取 | 快照写到一半、配置过期、回滚 |
| 上传 | 一个健康进程扫描所有应用进程目录 | 主进程无法启动、上传中途再次被杀 |
| 服务端 | 事件幂等与问题组聚合分开 | 同一退出记录被 SDK 与系统历史重复发现 |

进程 ID 只在一次进程生命周期内有意义，单独拿来当崩溃事件 ID 会撞车。我们可以用预生成 ID，或用“还原不出原始安装标识的派生值 + 进程序列 + 单调时间 + 构建标识”形成事件关联键，并在服务端检测键冲突。

#### WebView 渲染进程：由宿主应用观察退出

WebView 渲染进程由系统和 WebView 实现管理，应用没有在里面安装普通 Crash SDK 的入口。API 26 起，[`WebViewClient.onRenderProcessGone()`](https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail)) 会把渲染进程退出通知宿主应用，并提供 `RenderProcessGoneDetail`（包含是否崩溃及渲染进程优先级等退出信息）。

回调送达时，这个 `WebView` 已经没法继续使用。宿主必须把它从视图层级移除、销毁并清理引用，再决定是否创建新实例。返回 `true` 表示应用已经处理该退出；只要任一共享该渲染进程的 `WebView` 返回 `false`，系统就会按渲染进程的退出情况终止应用，崩溃退出会表现为应用崩溃。多个 `WebView` 可能共享同一个渲染进程，所以每个受影响实例都要正确处理回调。

每次回调只清理参数里的那个 `WebView`。上报时记录 `detail.didCrash()`、`detail.rendererPriorityAtExit()`、页面的脱敏标识和宿主版本。`didCrash()` 为 `false` 表示渲染进程被系统终止；是不是低内存导致的，还得另找依据。若加载某页反复崩溃，别让新实例立即重载同一页。

这个回调的前提是宿主还活着。按 [WebView 退出处理指南](https://developer.android.com/develop/ui/views/layout/webapps/handle-termination)，漏处理回调导致的宿主被杀目前不会反映在 Play Console 崩溃报告里。排查网页闪退时，别只查宿主的崩溃率。

<!-- gracker-diagram: a287-06-renderer-gone-cleanup-all-affected-webviews -->
![renderer 退出后清理每个受影响 WebView，再决定重建](../../assets/diagrams/ch26/a287-06-renderer-gone-cleanup-all-affected-webviews.png)

图：渲染器未响应、恢复和退出要分开记。即使是宿主主动终止渲染进程，也要逐个处理受影响的 `WebView`。

#### 隔离服务进程的采集与上传

清单里设置 [`android:isolatedProcess="true"`](https://developer.android.com/guide/topics/manifest/service-element#isolated) 的 Service（Android 服务组件）会在特殊隔离进程中运行。该进程没有自己的应用权限，只能通过 Service 的启动或绑定接口与应用交互。它虽然来自同一个 APK，我们设计采集与上传时仍要把它当成一个能力受限的独立进程，默认它做不了直接访问应用私有状态、发起网络上传这类事。

隔离服务在正常运行时就应通过受控 IPC（Inter-Process Communication，进程间通信）把必要的诊断摘要交给应用的管理进程。等到隔离进程崩溃，最后一次 Binder 调用未必能完成。API 30 起，由管理进程查询本应用近期的 `ApplicationExitInfo`。`getPackageUid()` 返回应用包的用户标识（UID），`getRealUid()` 返回进程实际运行时的 UID。隔离进程的两者不同，按包 UID 过滤 `getRealUid()` 会漏掉这类记录。再用进程名、退出时间和原因核对现场。


#### 动态特性模块的版本记录

动态特性模块（dynamic feature）通常跟随同一个应用发布产物管理版本。我们在 Crash 记录里放已安装的分包（split）和模块集合、功能开关及实验配置，构建标识继续用应用的，用来关联 R8 映射文件与原生符号文件。只有业务系统确有独立插件版本时才记录插件版本；把普通动态特性模块描述成同一 `versionCode` 下可任意变化的模块版本，就失真了。

### 用 `ApplicationExitInfo` 补偿退出记录

API 30 起，应用可以通过 [`ActivityManager.getHistoricalProcessExitReasons()`](https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int)) 查询近期进程退出信息。它适合发现 SDK 没有保存到的低内存终止、ANR、Java Crash 和 Native Crash，也能帮助核对多进程退出。

低内存终止能否明确报告为 `REASON_LOW_MEMORY`，要先用同为 API 30 引入的 `ActivityManager.isLowMemoryKillReportSupported()` 检查设备支持情况。不支持时，低内存终止会记录为 `REASON_SIGNALED`，`getStatus()` 返回 `SIGKILL`；但仅凭 `SIGKILL` 还不足以确认低内存原因。

查本应用所有进程时，传入包名，把 `pid` 设为 `0`。包名传 `null` 会匹配调用方 UID 下的所有包；查其他 UID 的包需要 `DUMP` 权限。通过 `BIND_EXTERNAL_SERVICE` 绑定的外部服务进程也可能出现在本包的退出历史中。拿到结果后，还要注意四件事：

- 返回值来自有界历史记录，按时间从新到旧排列；调用方保存处理指纹与进度，游标单靠严格递增的时间戳不够，同毫秒记录、日期校准和重试都可能重叠。每次重扫受限历史窗口并按多字段指纹幂等，持久化成功后再推进进度，同时容忍旧记录淘汰。
- `ApplicationExitInfo` 的 trace（线程转储）存放在单独的全局循环存储中，可能被包括其他应用在内的后续记录覆盖；`getTraceInputStream()` 允许返回 `null`。
- API 30 的 trace 主要用于 ANR；API 31 起，`REASON_CRASH_NATIVE` 可以返回以 Protocol Buffers 编码的 tombstone 数据流。Protocol Buffers 是一种结构化二进制序列化格式。
- 同一个事件可能同时被 Crash SDK 和系统历史发现。去重应综合应用构建、进程名、相近的发生时间、退出原因、SDK 事件 ID，以及可用的致命信号、Build ID 或栈顶帧；只拼接“进程 ID + 时间戳”是靠不住的。

公开模型见 [`ApplicationExitInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java)；服务端怎么记录退出、怎么管理诊断 trace，可以接着读 [`AppExitInfoTracker.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java)。


### 符号化与反混淆服务

符号化要把混淆名和 Native 地址还原回源码，而这条对应关系要靠每次发布留下的符号产物。所以，每个可发布构建（release build），我们都要把应用包、R8 映射文件和原生符号文件归档成同一组不可变产物。

#### Java / Kotlin 的 R8 映射文件

SDK 的 [Command-Line Tools](https://developer.android.com/tools) 已取代旧的 SDK Tools。[`retrace`](https://developer.android.com/tools/retrace) 位于 `cmdline-tools/<version>/bin/retrace`，配合 R8 映射文件可以还原类名、方法名和映射中保留的行号。接入 [Firebase Crashlytics](https://firebase.google.com/docs/crashlytics/android/get-deobfuscated-reports) 后，Gradle 插件默认会上传构建生成的映射文件。若只有某个变体的栈仍是混淆名，先查该变体有没有把 `mappingFileUploadEnabled` 设为 `false`。

自建系统至少应绑定这些键：

- `application_id`、构建变体（variant）、`version_code` 与 `version_name`；
- 构建 ID 或 Git 提交哈希；
- R8 映射文件的内容摘要；
- 最终 APK（Android 应用安装包）或 AAB（Android App Bundle，应用商店发布包）的内容摘要，以及发布系统中的产物 ID。

同一版本号可能被重新构建，单靠 `versionCode` 选不准正确的 R8 映射文件。构建流水线应在发布前验证应用包与映射文件已经同时归档；启用混淆却缺失映射文件时，直接阻断发布，免得上线后只能把栈标成“不可反混淆”。

Kotlin 的协程（coroutine）、内联函数（inline function）和匿名函数都会改变栈的形态。我们做问题分组时，别只取原始栈顶帧文本：先用 retrace 反混淆，再结合异常类型、规范化后的异常消息、完整调用栈和构建范围生成候选签名。

#### Native：用 Build ID 找到准确的共享库

发布构建默认会从 Native 库中剥离符号表和调试信息。按 [Native debug symbols 文档](https://developer.android.com/build/include-native-symbols)，Android Gradle 插件（AGP）4.1 起可以为发布构建配置 `ndk.debugSymbolLevel`：`SYMBOL_TABLE` 提供函数名，`FULL` 还可提供源码文件和行号。配置后，AAB 可以携带符号交给 Play；构建 APK 时会另外生成 `native-debug-symbols.zip`，需要单独上传。依赖库交付时若已剥离调试信息，改成 `FULL` 也找不回丢掉的行号。

未剥离库和符号文件保存在受控产物库中，不随应用下发给用户。本地用 `ndk-stack` 处理 logcat 文本时，选对 ABI 和构建对应的未剥离库目录，还要保留崩溃日志开头那行星号，工具靠它识别起点。

Native 样本和符号产物至少要通过以下信息匹配：

| 信息 | 作用 |
| --- | --- |
| ABI | 区分同一共享库针对不同指令集生成的产物 |
| `.so` 文件名与 ELF Build ID | 选择准确的二进制和符号文件；ELF（Executable and Linkable Format，可执行与可链接格式）是 Android 原生二进制采用的文件格式 |
| 程序计数器（pc）、相对地址与加载映射（load map） | 计算模块内地址，并处理 ASLR（Address Space Layout Randomization，地址空间布局随机化）造成的装载地址变化 |
| NDK、编译器和链接参数 | 解释栈展开（unwind）、内联与帧指针（frame pointer）的差异；NDK 是 Android 的 Native 开发工具包 |
| 未剥离产物或独立符号文件 | 恢复函数名、源码文件和行号 |

别把 R8 映射文件的自动上传当成 Native 符号也已上传。按 [Crashlytics NDK 指南](https://firebase.google.com/docs/crashlytics/ndk-reports) 的 Gradle 方案，要启用 `nativeSymbolUploadEnabled`，每次构建后显式执行对应变体的符号上传任务。第三方库或特性模块可能还要指定 `unstrippedNativeLibsDir`。[插件 v3](https://firebase.google.com/docs/crashlytics/upgrade-to-crashlytics-gradle-plugin-v3) 移除了 `strippedNativeLibsDir`，`unstrippedNativeLibsDir` 的目录会累加。采用这套配置前，先核对 Gradle 8.0、AGP 8.1.0 和 Google Services 插件 4.4.1 这三个最低版本要求。

自建平台也别只查主模块的 CMake 输出。逐个对最终产物里的 `.so` 执行 `readelf -n`，核对 GNU Build ID 和符号库里的记录。任一目标 ABI 缺少匹配符号，就阻断相应发布产物。


#### 问题聚合的签名设计

混淆名、绝对地址和随构建变化的程序计数器，都当不了跨版本问题组的主键。我们要把“事件的固定 ID”和“可重新计算的问题签名”分开：

1. Java/Kotlin 候选签名：异常类型、反混淆后的稳定调用帧序列、规范化后的异常消息、构建范围。
2. Native 先按致命信号、ABI、模块 Build ID 与偏移在同一构建内分组。换了构建，再对照符号化后的调用帧、源码位置、模块和版本范围。Build ID 能用来选符号文件，跨版本的根因 ID 则要另找依据。
3. 服务端保留原始事件与问题组的对应关系；映射文件、符号文件或聚类算法更新后，可以重新符号化和归组，但不改动原始事件。

### Crash 实时告警与分级响应

“出现新问题组”只是一个信号。我们看到这个信号时，告警判断还要结合受影响用户、版本暴露量（实际使用该版本的用户数或会话数）、发生场景、相对稳定版本的变化和统计不确定性。否则低暴露版本容易因偶发样本触发误报，高暴露版本又可能因绝对数量大而长期告警。

#### 崩溃率指标的分母

[Android vitals](https://support.google.com/googleplay/android-developer/answer/9844486) 的两种崩溃率都以日活用户数为分母。计算 crash rate 时，用户当天至少遇到一次崩溃就计入分子。计算核心质量指标 user-perceived crash rate 时，只算用户可能察觉的崩溃，例如应用正在显示 Activity 或运行前台服务时发生的崩溃。同一用户当天遇到多次，也只计一次。

自建平台还常用 crash-free（无崩溃率）指标，它与 Vitals 的指标定义不同：

- `Crash-free users = 1 - 发生目标致命崩溃的去重用户数 / 同口径活跃用户数`，表示无崩溃用户比例。
- `Crash-free sessions = 1 - 包含目标致命崩溃的会话数 / 有效会话总数`，表示无崩溃会话比例。
- `Issue impact` 表示单个问题组的影响面，记录受影响用户、事件数、版本、设备、首次发生时间与最近发生时间。

这里的“目标致命崩溃”“活跃用户”“有效会话”和统计窗口必须写进指标定义。致命崩溃、非致命异常与业务主动捕获的异常分别统计；非致命异常留在自己的指标里，别混进 Vitals 风格的用户感知崩溃率。


#### 告警使用暴露量、基线和严重性

我们在这里用 S0/S1/S2 作为内部响应级别示例；Android 平台没有这套分级标准。

| 级别 | 触发信号示例 | 响应动作 |
| --- | --- | --- |
| S0 | 启动或核心交易路径出现高影响致命崩溃；灰度版本相对稳定基线显著恶化 | 暂停放量或回滚，通知值班负责人，保留代表性完整附件 |
| S1 | 单个问题组的影响持续增长；特定机型、系统版本或同一 `.so` 文件的 Build ID 明显集中 | 分派模块负责人，调整分层采样，评估热修或小版本 |
| S2 | 低影响非致命异常、老版本存量问题、已知问题组的稳定重复 | 进入排期或继续观察，不中断当前发布 |

阈值应由产品流量、基线波动、样本纳入概率和事故容忍度校准；固定的每日活跃用户数（DAU）、事件数或等待时间，写不成通用答案。告警页面至少要同时展示分母、趋势、置信区间或可信区间（表示估计的不确定范围）、版本与设备分布、符号化状态、近期发布记录和代表样本。这样值班人员才能判断这是发布回归、机型兼容还是数据质量问题。

#### 发布门禁检查可诊断性

我们的灰度平台可以根据以下条件决定是否自动扩大版本覆盖范围：

- 新版本暴露不足或不确定性过大时保持当前灰度，不根据几个样本自动扩量或回滚。
- 使用相同分母和窗口，对比候选版本与稳定基线；采样变化时先根据每层样本的纳入概率还原整体趋势。
- 未处置的高严重性新问题组阻止自动扩量。
- 启用 R8 却缺少映射文件，或包含 Native 库却缺少对应符号文件或 Build ID 时，阻断发布。
- Crash SDK 的本地丢弃率、上传成功率和符号化成功率异常时，将稳定性指标标记为数据不完整。

这类门禁把“应用是否稳定”和“出问题后是否能定位”同时纳入发布判断。


### Crash 数据隐私与成本控制

Crash 附件可能包含 URL、请求参数、用户输入、文件路径、设备标识和日志片段。采集前我们就要确定字段许可与保留策略：

- 端侧使用允许字段清单；操作轨迹摘要写入环形缓冲区前完成脱敏。
- URL 默认只保留必要的主机名（host）、路径模板和错误码，丢弃查询参数（query）、片段标识（fragment）与身份凭据。
- 日志按标签（tag）和字段清单截取，不上传认证令牌、Cookie、账号、手机号或用户正文。
- 大附件设定单独的字节配额、保留期和下载审计，过期后只保留统计摘要。
- 服务端实施项目隔离和最小权限，原始附件访问需要可审计的诊断理由。

新问题组、稀有设备、Native Crash 与核心场景要保住代表样本。已知问题组可以少传重复附件，但要记录事件的纳入概率，方便估算事件总数。看板还要展示丢弃事件数、配额占用、重试次数、附件大小分位数和符号化失败率。少传一份附件和漏记一次崩溃，影响不同：前者可能让定位更难，后者在活跃用户分母不变时可能让无崩溃用户率虚高。

### Android 10–17 的公开能力

下表我们只列与 Crash 上报直接相关的公开能力。`ApplicationExitInfo` 从 Android 11 开始提供，Android 10 没有这项 API。

| 平台版本 | API | 相关变化 |
| --- | ---: | --- |
| Android 10 | 29 | 没有 `ApplicationExitInfo`；应用依赖自己的 Crash SDK、平台日志和开发诊断工具 |
| Android 11 | 30 | 新增 `ApplicationExitInfo` 与 `getHistoricalProcessExitReasons()`；`getTraceInputStream()` 主要返回 ANR 诊断追踪数据 |
| Android 12 | 31 | `REASON_CRASH_NATIVE` 的 `getTraceInputStream()` 可以返回以 Protocol Buffers 编码的 tombstone 数据流 |
| Android 15 | 35 | 新增 `ProfilingManager`；它受频率限制且请求不保证执行，不是 Crash 捕获 API |
| Android 16 | 36 | 新增 `ProfilingTrigger`，可按受支持事件请求诊断采集 |
| Android 17 | 37 | 新增冷启动、OOM（内存耗尽）、因 CPU 使用过量被终止、异常行为和应用兼容性等诊断触发器 |

`ProfilingManager` 支持系统追踪（`PROFILING_TYPE_SYSTEM_TRACE`）、Java 堆转储（`PROFILING_TYPE_JAVA_HEAP_DUMP`）、堆性能剖析（`PROFILING_TYPE_HEAP_PROFILE`）和调用栈采样（`PROFILING_TYPE_STACK_SAMPLING`）。主动请求时，官方建议优先用 AndroidX 封装。普通应用拿到的结果经过脱敏，其他进程的完整现场不在其中。

API 36 起，用 `addProfilingTriggers()` 注册触发器，每种类型只传一个有效配置。系统会限频，不保证每次都有结果。按[触发式采集指南](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)，应用或设备重启后，触发器仍然有效。关闭远程采集开关时，只跳过注册还不够，还要用 `removeProfilingTriggersByType()` 移除相应类型，或用 `clearProfilingTriggers()` 全部清除。

容易漏掉的是结果回调。触发器能跨重启保留，回调却留不下来。每次应用启动完成后，都要用后台执行器调用 `registerForAllProfilingResults()` 注册全局监听器，才有机会收到上次退出前后采集的结果。单次请求的回调收不到这些数据。指南说明，系统对排队等待投递的结果最多保留 7 天。

- `TRIGGER_TYPE_APP_FULLY_DRAWN` 对应冷启动期间调用 `reportFullyDrawn()`，和首帧是两回事。API 37 新增的 `TRIGGER_TYPE_COLD_START` 则尽早开始采集，可能有启动延迟，缓冲区满后会丢弃新事件。
- `TRIGGER_TYPE_ANR` 在系统识别出 ANR 后、尝试终止应用前触发。即便拿到了系统追踪快照，也证明不了进程已经退出。
- API 37 的 `TRIGGER_TYPE_OOM` 针对 `OutOfMemoryError`，和系统因内存压力杀进程不同。自定义 `Thread.UncaughtExceptionHandler` 必须把异常传到默认处理器，否则用不了这个触发器，只能另行主动请求堆转储。
- API 37 的 `TRIGGER_TYPE_ANOMALY` 还有共享 UID 的限制：同一 UID 下多个包都注册时，部分异常可能拿不到采集结果。

### Crash 部分小结

可靠的 Crash 上报系统，有三条底线要守住：

- 崩溃现场只执行与捕获环境相符的最小操作。Java 未捕获异常处理器要继续平台默认退出链，Native 信号处理器要遵守异步信号安全约束。
- 普通应用进程、WebView 渲染进程与隔离服务分别处理；`ApplicationExitInfo` 用来补偿和核对近期退出，当不了永久档案。
- R8 映射文件、原生符号文件与发布包组成同一组构建产物。服务端完成符号化后再聚合，并以明确分母、暴露量和严重性驱动告警。

## 主线程监控、系统 ANR 与退出记录

系统判定 ANR 后，进程可能退出，也可能恢复。比如广播接收器调用 `goAsync()` 把工作交给线程池，主线程已经回到消息循环，工作线程却迟迟没调用 `PendingResult.finish()`。这时主线程哨兵可能一直正常，广播仍可能超时。

### ANR 监控解决什么问题

回到这个例子，我们要查两件事：系统判定的是哪类超时，广播任务当时执行到了哪一步。系统 ANR 记录用来确认事件，端侧预警和快照帮我们还原任务排队、执行和结束的时间。Google Play Android vitals 用来评估发布质量，它的用户感知 ANR 率并不包含这类广播超时。根因分析流程详见 9.2 节，治理策略详见 20.4 节，Crash / ANR 捕获实现详见 17.9 节。

### 部署层级与可用信息

同一个“ANR 监控 SDK”，装在不同权限和系统版本的设备上，能拿到的信息差别很大。主线程哨兵是定期向 Looper 投递标记任务、再检查任务是否按期执行的端侧监控；breadcrumb 则是记录关键操作或阶段的轻量事件。每个事件都要写明信息来自哪一层，缺什么就记什么，别把缺失字段伪装成同一套数据：

| 部署层级 | 可用入口 | 能证明什么 | 主要边界 |
|---|---|---|---|
| 普通 App，Android 10 | 主线程哨兵、自行记录的 Looper 派发历史、breadcrumb | 运行期出现过可疑长卡顿 | 不能据此确认 ANR，不能直接读取 `/data/anr` |
| 普通 App，Android 11 起 | 前述能力 + `ApplicationExitInfo` | 近期退出记录中的 `REASON_ANR` 可确认因 ANR 退出 | 历史有界，不能统计所有恢复后继续运行的 ANR |
| 普通 App，Android 17 | 前述能力 + `AnrWarningResult`、`ApplicationExitInfo.AnrInfo` | 预警和退出记录都带类型与 ID 时，可以尝试关联 | API 37；预警可能收不到，`AnrInfo` 也可能为空 |
| 系统 / 设备厂商（OEM）、root 或 userdebug | DropBox、`/data/anr`、系统日志、statsd、bugreport、Perfetto | 可进一步查跨进程调用、调度和系统依赖 | 受权限、SELinux 策略、追踪配置和采集时机限制 |

root 表示超级用户权限，userdebug 是保留调试能力的系统构建类型。DropBox 用于保存系统诊断条目，statsd 是系统统计守护进程，Perfetto 是系统追踪工具，SELinux 是 Android 的强制访问控制机制。普通应用通过 `ProfilingManager` 拿到自己的追踪结果，和调试设备上查看跨进程调度记录，能看到的内容不同。

`getProcessesInErrorState()` 只返回查询时仍处于错误状态的进程，没有可见错误时返回 `null`。Android 13 起，没有 `DUMP` 权限的普通应用只能看到本 UID。轮询既可能反复读到同一事件，也可能错过已经恢复的进程。`ApplicationExitInfo` 要等进程退出后才能查，所以单靠这两个接口中的任何一个，都统计不出所有 ANR。

事件模型至少要保留来源字段 `authority`：系统退出、当前错误状态、系统预警、端侧疑似卡顿、Play 聚合、OEM 系统事件分别入库，之后再关联。

API 37 起，可以用 `ActivityManager.registerAnrWarningListener()` 注册预警监听器。用非主线程的执行器接收回调，不再需要时用 `unregisterAnrWarningListener()` 注销。系统只尽力通知，可能来不及投递或执行，多个监听器的调用顺序也没有保证。`AnrWarningResult.getConsumedMillis()` 给的是生成预警时按 `uptimeMillis()` 计算的已耗时，`getTimeoutMillis()` 给的是总时限。两者相减，得到的是预警生成那一刻的剩余时间；回调执行时还剩多少，得另算。

多进程应用还有个陷阱：在 `android-17.0.0_r1` 的 [`AnrWarningController`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrWarningController.java#132) 里，系统按 UID 通知已注册的回调。主进程收到了预警，这次 ANR 却未必发生在主进程身上。先记下接收进程、`getAnrType()` 和 `getAnrId()`，后面再找系统记录。详见 [§9.7 Android 17 ANR 预警回调](../../part2-performance/ch09-anr/07-android17-anr-prewarning.md)。


### 系统侧 ANR 记录与 trace 采集

接着我们看系统这一侧怎么记录 ANR、怎么抓 trace。输入派发、Service 执行和广播各有超时条件，具体时限还受平台版本和 OEM 实现影响。远程 ContentProvider 查询要看客户端是否启用了无响应检测，给所有查询套同一个固定时限是行不通的。`JobService` 则要核对系统版本和应用的目标版本：在 Android 14 及以上，目标 API 34 及以上的应用若没及时从 `onStartJob()` 或 `onStopJob()` 返回，会收到明确的 ANR；目标 API 33 及以下时，这类超时按旧行为静默处理。

进入 system_server（Android 核心系统服务进程）后，`AnrHelper.appNotResponding()` 会跳过同一 PID 正在预抓取、排队或处理的重复记录，异步提交目标进程的 early dump（提前线程转储）。`AnrConsumer` 串行取出记录，发现进程 PID 已变就跳过，否则调用 `ProcessErrorStateRecord.appNotResponding()`。排队太久或刚开机时，系统可能只抓目标进程。

<!-- gracker-diagram: a287-12-early-dump-serialized-anr-and-recording -->
![early dump 抢现场，完整 ANR 处理由消费者串行执行](../../assets/diagrams/ch26/a287-12-early-dump-serialized-anr-and-recording.png)

图：先抓目标进程，减少排队期间现场变化的影响。写 trace、记入 DropBox 和保存退出信息是不同的动作。

`StackTracesDumpHelper` 会优先复制预抓取的结果。`android-17.0.0_r1` 中，完整抓取的基础预算是 20 秒，预抓取是 10 秒，单次 Native 转储是 2 秒，都要乘以 `Build.HW_TIMEOUT_MULTIPLIER`。`Debug.dumpJavaBacktraceToFileTimeout()` 失败或输出过小时，回退到 Native 抓栈还可能额外耗时。这些数值既不是抓取耗时的硬上限，也不是判定 ANR 的阈值。

有条件追加其他进程的栈时，`getExtraPids()` 用 `ProcessCpuTracker` 从候选 Java 进程中选出最多两个 CPU 活跃的进程。它们不一定是目标进程在等的对端。即使系统抓到了这些栈，`ProcessErrorStateRecord` 交给退出历史保存的也只是文件头和首个进程的转储，前提是成功取得了这一段的结束偏移。

#### SIGQUIT 在平台抓栈中的位置

顺着 `Debug.dumpJavaBacktraceToFileTimeout()` 往下看，JNI（Java Native Interface，Java 原生接口）请求 debuggerd 抓 Java 栈，debuggerd 客户端发送 `SIGQUIT`。ART 在线程中屏蔽这个信号，由专门的 `SignalCatcher` 线程同步等待，调用的是 [`SignalSet::Wait()` 里的 `sigwaitinfo64()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_set.h#57)。收到信号后，`HandleSigQuit()` 调用 `Runtime::DumpForSigQuit()`，再通过 `PaletteWriteCrashThreadStacks()` 将结果交给 tombstoned。

这条路径没有一个装在主线程上、可供 SDK 包装的普通 `SIGQUIT` 处理器。别改线程的信号掩码，也别用“保存旧 `sigaction` 再转发”的办法抢信号。单看 `SIGQUIT` 既不知道谁发的，也不知道系统是否判定了 ANR。

系统 ANR 转储文件位于 `/data/anr/anr_*`，普通应用读不到这个目录；在允许 `adb root` 的调试设备或模拟器上，可以通过 ADB（Android Debug Bridge，Android 调试桥）取回文件。生产环境里，运行时保存自己的现场，API 30 及以上再用 `ApplicationExitInfo` 核对退出原因。

<!-- gracker-diagram: a287-13-sigquit-signal-catcher-and-output -->
![SIGQUIT 由 ART 专用线程等待，不是主线程普通 handler](../../assets/diagrams/ch26/a287-13-sigquit-signal-catcher-and-output.png)

图：普通应用读不到 /data/anr；收到 SIGQUIT、捕获到线程栈、系统确认 ANR 是三件不同的事。

### Android 11+：用 ApplicationExitInfo 补系统确认

Android 11 引入 `ApplicationExitInfo` 后，App 可以在后续进程启动时通过 `ActivityManager.getHistoricalProcessExitReasons()` 查询退出历史。`REASON_ANR` 是系统确认 ANR 的直接依据，`getTraceInputStream()` 则可能返回进程死亡前保存的 trace。这两个信号我们要分开看，别用一条 `reason == REASON_ANR` 分支绑死：如果进程从 ANR 中恢复，后来又因其他原因退出，ANR trace 可能附在后一次退出记录上。所以采集器按时间倒序检查尚未处理的记录，先保留系统给出的实际 reason，再独立判断 trace 是否存在。

API 37 起，只有 `reason == REASON_ANR` 的记录才可能带 `AnrInfo`。即便如此，调用 `getAnrInfo()` 后也得判空。看 [`ProcessErrorStateRecord.createAnrInfo()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java#815)：输入派发超时可能没有对应的 `ExpiredTimer`，这时方法返回 `null`。有 `AnrInfo` 时再读类型、ID 和超时时长。缺少它，仍要保留这条因 ANR 退出的记录。

处理退出历史时还有四件事要记住：

- 它是历史查询接口，拿不到实时 ANR 回调；用户遇到卡顿后进程若恢复，现场还得靠运行期快照保存。
- trace 单独保存在全局环形缓冲区，其他应用的新记录也可能覆盖它。`getTraceInputStream()` 可能返回 `null`，打开或读取时也可能抛出 `IOException`。有可读流就及时限量复制到应用私有目录，关闭流，记下大小、摘要和是否截断。附件缺失或读取失败时，退出记录照样要留着。
- trace 主要提供线程和进程现场，业务语义要靠自己补：页面、经过脱敏的用户动作、请求阶段和实验分组，仍需端侧采集器保存。
- API 31 起，`REASON_CRASH_NATIVE` 的附件可能是 protobuf tombstone。先按版本和退出原因选择解析器，再校验实际内容。解析失败就保留失败状态，别把二进制流当 Java 文本栈，也别根据附件改写退出原因。

### ANR 率统计与 Android vitals 比对

ANR 指标我们分两套用：内部治理一套，Google Play Android vitals 一套。内部指标面向排查，关注版本、场景、页面、设备和线程状态；vitals 面向分发质量，关注 user-perceived ANR rate（用户感知 ANR 率）。

Play 当前把用户感知 ANR 率列为 core vital（会影响应用可发现性的核心质量指标），只计入 `Input dispatching timed out`。API 37 的 `AnrInfo.isUserPerceptible()` 描述系统是否向用户显示 ANR 对话框；直接拿这个布尔值去筛 Play 的分子，是筛不出来的。[公开的不良行为阈值](https://developer.android.com/topic/performance/vitals)是：所有设备合计，至少 0.47% 的日活用户遇到用户感知 ANR；单个手机型号至少 8%，单个手表型号至少 5%。

Android vitals 每日更新。Google Play 通常依据最近 28 天的数据评估质量，指标突增时也可能提前采取措施。达到不良行为阈值可能影响应用在 Google Play 的可发现性，也可能在商品详情中显示警告。筛选后没有数据，可能是样本不足，别填成零。

对比 28 天用户感知 ANR 率时，直接查 [Play Developer Reporting API](https://developers.google.com/play/developer/reporting/reference/rest/v1beta1/vitals.anrrate/query) 的 `userPerceivedAnrRate28dUserWeighted`。这个指标按每天的去重用户数加权，不支持小时粒度。日粒度按 `America/Los_Angeles` 划分日期，返回的 `distinctUsers` 经过舍入。简单平均每日百分比会忽略流量差异，跨天累加用户数又会重复计算同一用户。

Play 的“用户”按设备和自然日去重：同一账号在两台设备上会计为两个日活用户，同一设备上的多个账号计为一个。Android vitals 的数据又只来自满足这些条件的设备：从 Google Play 安装、通过 Play 认证，且用户选择共享使用情况与诊断信息。内部用户 ANR 率可以用相同的分子和分母去比趋势；逐条对齐 Play Console 的数值，这个预期本身就不成立。


内部指标别照搬“ANR 次数 / 启动次数”。更稳的拆法是：

| 指标 | 推荐口径 | 用途 |
|---|---|---|
| 用户 ANR 率 | 当日遇到至少一次 ANR 的设备用户数 / DAU | 接近 Play 的聚合方式，评估用户影响 |
| 用户感知 ANR 率 | 当日遇到至少一次输入派发超时 ANR 的设备用户数 / DAU | 与当前 Play core vital 的事件类型比较 |
| 会话 ANR 率 | 出现 ANR 的前台会话数 / 前台会话数 | 观察发布后回归 |
| 场景 ANR 率 | 某页面或操作下 ANR 用户数 / 进入该场景用户数 | 定位问题入口 |
| 设备 ANR 率 | 设备型号 + Android 版本维度的用户 ANR 率 | 发现厂商系统（ROM）、低端机和特定芯片问题 |
| 已恢复长卡顿会话占比 | 主线程超过自定阈值后恢复的会话数 / 受监控会话数 | 观察输入超时风险；未查到退出记录不能排除系统曾判定 ANR |

表中的 DAU（Daily Active Users）指日活用户数。告警规则分成“全量 + 维度分组”两层：全量指标观察版本发布质量，分组指标观察机型、系统版本、页面和实验组。0.47% 与 8% 是 Play 的不良行为阈值，企业内部一级、二级事故的分级线要另定。内部告警应结合历史基线、版本增量、曝光量与统计置信度设定，并在指标逼近 Play 阈值前触发人工判断；要不要暂停发布，还得结合增量版本、实验组和场景分布确认影响范围。

### 主线程卡顿监控与 ANR 预警

我们做主线程监控，任务是在系统 ANR 发生前把现场存下来；判定 ANR 是系统的事。工程上通常把三类信号组合起来用：

- Looper 消息耗时：`Looper.setMessageLogging(Printer)` 可以观察消息派发的开始和结束。它默认关闭，开启有开销，后装的 `Printer` 会替换原来的。打印文本没有稳定的结构化协议。需要 `what`、`callback`、`target` 等字段时，优先记录应用自己调度的任务；有框架埋点时也要按版本验证并准备降级路径。
- Choreographer / FrameMetrics / JankStats：这些帧级 API 记录帧延迟与页面状态，补充用户看到的渲染表现。它们只覆盖参与渲染的帧，每次长卡顿是否已达系统 ANR 条件，从这里看不出来。
- 轻量线程快照：在主线程超出阈值时抓取主线程栈、Binder 线程栈和业务线程池栈，适合还原锁等待、Binder 同步调用、磁盘 I/O（输入 / 输出）和数据库事务等现场。

阈值要分层，时间表按自己的应用定：可以依次设置“记录慢任务”“抓主线程栈”“补充有限的相关线程”“持久化疑似事件”几个阶段。具体时限由消息或任务预算、设备性能分布、屏幕刷新率、系统 ANR 类型和误报成本共同决定。官方给出的 AOSP/Pixel 输入派发默认超时可帮助理解系统行为，OEM 仍可能调整；端侧采集器别把它当成唯一的五秒倒计时。

监控时长要用单调时钟，免得系统日期时间被校准后出现跳变。看门狗线程自己也可能因 CPU 饥饿或调度延迟而晚醒，所以“观察到的阻塞时长”要连同进程 CPU、系统负载和采样延迟一起解释。

`Thread.getAllStackTraces()` 返回的各线程栈可能采自不同时刻，个别线程甚至可能只有空数组。别把它们当成同一瞬间的快照。高频抓栈还会扰动被观测进程。我们可以沿着锁、Binder 调用或自有线程池的线索选线程，连续触发时逐步延长采集间隔，应用进入后台后降低频率。同一会话、同一页面设置字节预算，栈摘要相同就累加计数。


### ANR 快照字段设计

ANR 现场还原依赖快照质量。只上传一段主线程栈，很多问题会停在“主线程在等锁 / 等 Binder / 等 I/O”：锁被谁拿着、Binder 对端是谁、I/O 对哪个文件发生，都看不出来。所以我们设计快照字段时，围绕“时间、线程、资源、场景、环境”展开。

| 字段 | 采集方式 | 排查价值 |
|---|---|---|
| `event_id` / `session_id` | 端侧生成，贯穿一次前台会话 | 关联日志、性能指标和崩溃记录 |
| 前台状态 | Activity / Fragment / Compose 页面可见状态 | 区分前台交互 ANR 与后台任务超时 |
| `last_user_action` | 点击、滑动、返回等经过脱敏的动作类型，不记录输入文本 | 匹配输入派发 ANR 的入口并控制隐私风险 |
| `main_thread_stack` | 超阈值时抓取主线程栈 | 判断卡在 I/O、锁、Binder、布局、数据库还是业务逻辑 |
| `peer_thread_stacks` | 本进程能采到的 Binder 线程、持锁线程、线程池活跃任务 | 查找等待关系；远端执行情况还得看对端记录或系统追踪 |
| `looper_message` | 可观测时记录任务标识、单调时钟耗时和队列摘要 | 找到阻塞主线程的任务来源 |
| 帧状态 | 有界的近期帧耗时摘要、掉帧和页面标识 | 区分渲染卡顿与输入无响应 |
| 资源状态 | 可获得时记录 CPU、内存压力、磁盘 I/O 和网络状态 | 判断系统负载和设备性能的影响 |
| `build_bucket` | App 版本、灰度批次、实验组、设备型号、系统版本 | 支持发布回滚和按维度告警 |
| `system_exit_info` | `ApplicationExitInfo` 的 `reason`、`status`、时间戳、trace 摘要及可选的 `description` | 以 `reason` 判断退出原因；描述文本可能为空、格式不稳定，只供人阅读 |

这些字段可以按需裁剪，每次上报不必全量。运行期可先写本地环形缓冲区（ring buffer，容量固定、写满后覆盖最旧记录）。疑似 ANR 出现时，按可配置的时间窗与字节上限截取关键记录。后续拿到退出历史时，再以进程、时间戳、session_id 和 trace 摘要做关联。关联不上的记录保持独立，硬凑成“完整事件”并不可取。

### 事件、落盘与去重

我们在设备侧要把“事实”和“推断”分开保存。最小事件外层记录（envelope）包含稳定的 `event_id`、`schema_version`、`event_kind`、`authority`、设备与应用构建、进程身份、观测时间、原始附件摘要，以及独立的 `derived` 区域；`derived` 专门保存服务端根据原始数据推导出的结果。服务端解析器只能按版本填写这一区域，退出原因、原始时间戳，以及校验附件内容是否相同的摘要（digest），都要保持原样。

别把保存现场的最后一步排到主线程上。它可能正被阻塞，即使还能处理消息，进程也可能很快退出。平时就维护好有界环形缓冲区，故障时只固定索引与少量元数据。本地持久化队列（spool）按诊断价值分级：

| 优先级 | 内容 | 策略 |
|---|---|---|
| P0 | 系统退出记录、预警关联键、trace / 性能剖析附件清单 | 独立配额；确认持久化写入后才推进查询游标 |
| P1 | 主线程哨兵、有限重复栈 | 每进程、每场景限频，合并同一次卡顿事件 |
| P2 | breadcrumb、资源趋势、普通样本 | 环形覆盖，拥塞时优先丢弃 |

本地持久化队列还要限制总容量、单文件大小、文件数和保留期，提供校验和（checksum）、数据结构版本、截断恢复与多进程写入策略。上传使用至少一次（at-least-once）语义：同一记录可能重传，服务端必须去重。连续失败时采用指数退避并加入随机偏移；收到服务端确认后再删除本地记录，响应丢失时依靠稳定的事件 ID 安全重传。

传输去重用事件 ID 和附件摘要。关联同一次事故时，API 37 的 `anrId` 只在对应类型内唯一。先限定设备、应用 UID 和时间范围，再用 `(anrType, anrId)` 匹配预警和退出记录。没有这组字段，或要关联自采快照时，就用进程身份、时间窗和任务线索找候选，依据不足时保留独立记录。最后再按超时类型、符号化后的调用帧、锁或 Binder 对端和构建版本聚类。预警、疑似卡顿和系统退出各带各的来源，其中只有一部分算 ANR。


### 服务端处理与治理

典型服务端由接入网关、原始事件库、附件对象存储、R8 / Native 符号化服务、可重放解析器、版本化聚类、指标告警和诊断工作台组成。R8 是 Android 的代码压缩与混淆工具；符号化服务负责把混淆后的方法名或 Native 地址还原成可读调用栈。组件选型可以变化，数据契约必须明确：原始附件在保留期内不被解析器改写，解析器版本与聚类规则版本可追溯，解析失败可以重放。R8 mapping（混淆映射文件）按 `versionCode` 和 mapping ID 匹配，Native 符号按构建标识（build ID）匹配。

候选归因必须保存支持它的记录 `supporting_evidence[]`、反证 `contradictions[]`、还缺的记录 `missing_evidence[]` 与规则版本。光有 `BinderProxy.transact()` 栈，还说明不了 Binder 对端处理缓慢。光有 I/O 等待或缺页事件，说明不了存储就是根因。光有系统负载数值，也说明不了进程遭遇 CPU 饥饿。机器学习适合在数据结构、符号化和人工标签稳定后做候选排序，别让它直接改动工单归属或自动回滚。

我们的指标至少要区分系统确认 ANR、受影响用户、用户感知 ANR、预警后恢复、疑似卡顿、trace / 性能剖析附件可用率和符号化成功率。自建平台与 Android vitals 的数据来源、采样和分母不同，趋势可以放在一起看，数值并成一条“统一 ANR 率”就行不通了。

trace、breadcrumb、URL、文件路径、Intent 和线程名都可能含敏感信息。设备侧优先保存枚举化的场景 ID，去除 URL 查询参数和片段，不上传输入文本、账号、认证令牌或完整的 Intent extras（附加参数）；原始 trace、R8 mapping 和 Native 符号使用独立权限、保留期、下载审计与删除流程。远程诊断配置必须带签名、TTL（Time To Live，配置有效期）、目标 cohort（指定的用户或设备群）、采样和资源上限，并且只能执行预编译的允许列表（allowlist）能力。

建设顺序上，我们先确定数据来源、事件 ID、隐私字段与原始事件库，再接入 `ApplicationExitInfo`、有界 breadcrumb、主线程哨兵、符号化服务与聚类，随后关联 Play 发布维度。API 36 可以按需接入 `ProfilingTrigger.TRIGGER_TYPE_ANR`，API 37 再接入 ANR 预警与 `ApplicationExitInfo.AnrInfo`。需要额外权限的 OEM 转储、DropBox 条目和跨进程 Perfetto 追踪单独接入。

验证清单至少覆盖 CPU 循环、Java monitor 锁、Binder、I/O 与内存回收、各类组件超时、ANR 后恢复或被终止、多进程、离线重传、trace 被覆盖，以及 SDK 自身的资源回归。

### 现场还原的分析顺序

拿到一条 ANR 记录，我们先确认谁报告的、哪项工作超时了，再决定查哪条线程。

1. 确认事件来源：Android vitals、`ApplicationExitInfo.REASON_ANR`、端侧疑似 ANR 三者分开标记。只有端侧疑似事件时，先按长卡顿处理。
2. 找到超时的工作：输入派发先看目标窗口和主线程，Service 看生命周期回调，远程 ContentProvider 查询看提供方的 Binder 线程。开头的异步广播则要把 `onReceive()` 返回、工作线程开始执行和 `finish()` 三个时间点放在一起看，分清任务是在队列里等，还是执行后迟迟没结束。类型判断详见 9.1 节。
3. 看相关线程的状态：Java 的 `RUNNABLE` 和正在占用 CPU 是两回事，线程可能在排队或等操作系统资源。结合 Perfetto 的线程状态、调度切片、CPU 计数与完整栈区分。`BLOCKED` 指向 Java monitor 锁竞争，`WAITING` / `TIMED_WAITING` 要结合栈里的 `wait()`、`join()`、`sleep()` 或 `LockSupport` 等调用判断。主线程栈停在 `nativePollOnce` 时，还要考虑抓栈太晚或查错了线程。
4. 找等待对端：主线程等待 Binder 时查对端处理线程；等待锁时查持锁线程；等待 I/O 时查文件、数据库、网络和调用栈。
5. 回到发布维度：按版本、实验组、页面、设备、系统版本聚合，确认是新增问题、存量问题恶化，还是特定机型问题。

这个顺序可以减少两个常见误判：把每个固定时长的卡顿都叫 ANR，或只盯主线程栈而忽略对端线程。有效的 ANR 记录应当给出下一步排查动作，而非单纯增加事件数量。


### 扩展

多进程和协程项目里还有两个常见场景，需要我们给 ANR 监控补充说明。

#### 多进程 App 的 ANR 监控

多进程 App 只在主进程装 ANR SDK 是不够的。播放器、推送、插件容器和图片编辑等应用进程都可能触发系统 ANR，也可能拖住主进程。对允许执行应用初始化代码的普通子进程，我们可以安装最小采集器：进程名、任务类型、主线程慢消息、线程池状态和最近一次跨进程调用。isolated process（隔离进程）还受文件访问约束，应通过受控 IPC 把必要摘要交给宿主，别默认它和主进程共享全部采集能力。

上报侧按 `process_name` 聚合，子进程的 ANR 记在子进程自己名下。主进程等待子进程 Binder 返回时，主进程记录的是等待现场，子进程记录的是执行现场，两条记录通过调用 ID、`session_id` 或时间窗口关联。

API 29 起，宿主可以用 `WebView.setWebViewRenderProcessClient()` 注册监听器。渲染器持续未响应时，同一个 `WebView` 可能多次收到 `onRenderProcessUnresponsive()`，恢复时则收到一次 `onRenderProcessResponsive()`。别按回调次数统计故障，也别把渲染器未响应算成 system_server 确认的宿主 ANR。

单进程模式下，回调的 `renderer` 参数为 `null`。多进程模式下，多个 `WebView` 可能共享同一个渲染进程。`terminate()` 返回 `false` 时，终止未必成功；渲染进程退出后，宿主必须为每个受影响的 `WebView` 处理 `WebViewClient.onRenderProcessGone()`，否则宿主也会退出。

#### Kotlin 协程与 ANR 现场

协程不改变 ANR 的系统判定：主线程没能及时处理输入或生命周期回调，仍可能触发系统 ANR。我们排查时要区分线程阻塞与协程挂起。`runBlocking` 会阻塞调用线程，在主线程使用时可能妨碍 Looper 处理消息。`Deferred.await()`、`Mutex.lock()` 等等待操作可以挂起协程，让出线程。`withContext(Dispatchers.IO)` 可以把阻塞 I/O 移到后台。协程回到主线程后执行的长计算或阻塞调用，仍可能造成无响应。

协程项目的 ANR 快照至少保留主线程栈，并在可观测时补充调度线程栈与自定义 dispatcher（协程调度器） / executor（任务执行器）的队列摘要。Kotlin 公共 API 不保证应用可以在发布构建中安全枚举全部活跃协程；没有稳定观测接口时，就保留线程栈和业务任务标识，调试探针不设为生产环境必选项。

`Dispatchers.IO` 或 `Default` 饱和本身不是 ANR 类型。主线程若同步等待这些任务，排队会拉长阻塞时间。即使主线程还能处理消息，异步广播任务排队也可能耽误 `PendingResult.finish()`，`goAsync()` 不会重置广播时限。`JobService` 的 `onStartJob()` 和 `onStopJob()` 在主线程执行，要及时返回；后台任务排队本身证明不了这两个回调超时。Java 崩溃与协程异常处理详见 20.2 节，ANR 治理策略详见 20.4 节。


### ANR 部分小结

回看开头的广播超时，主线程哨兵正常、Play 用户感知 ANR 率没变、没有 `REASON_ANR` 退出记录，这三件事可以同时成立。要判断故障发生在哪儿，还得对照系统的超时类型和工作线程的执行记录。

## 全文小结

Crash 与 ANR 可以共享事件信封、构建标识、附件存储、符号化和告警平台，现场假设却要各用各的：Crash 路径只在受约束的退出窗口保存最小现场，ANR 路径则要区分运行期疑似卡顿、系统预警与正式确认。最终事件始终带着各自的来源，再通过 `ApplicationExitInfo`、R8/Native 符号产物和发布维度完成去重、归因与门禁。

## 参考资料

- [Thread.UncaughtExceptionHandler](https://developer.android.com/reference/java/lang/Thread.UncaughtExceptionHandler)
- [Android Vitals：Crash](https://developer.android.com/topic/performance/vitals/crash)
- [ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [ActivityManager.getHistoricalProcessExitReasons](https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int))
- [WebView 渲染进程退出处理](https://developer.android.com/develop/ui/views/layout/webapps/handle-termination)
- [ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager)
- [ProfilingTrigger](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [Android 17：profiling triggers](https://developer.android.com/about/versions/17/features#profilingmanager-new-triggers)
- [触发式采集的注册、注销和结果投递](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [R8 retrace](https://developer.android.com/tools/retrace)
- [NDK stack](https://developer.android.com/ndk/guides/ndk-stack)
- [为 App Bundle 或 APK 添加 Native debug symbols](https://developer.android.com/build/include-native-symbols)
- [Firebase Crashlytics 反混淆](https://firebase.google.com/docs/crashlytics/android/get-deobfuscated-reports)
- [Firebase Crashlytics NDK 报告](https://firebase.google.com/docs/crashlytics/ndk-reports)
- [Crashlytics Gradle 插件 v3 迁移说明](https://firebase.google.com/docs/crashlytics/upgrade-to-crashlytics-gradle-plugin-v3)
- [POSIX.1-2024：异步信号安全函数与 `errno`](https://pubs.opengroup.org/onlinepubs/9799919799/functions/V2_chap02.html)
- [Android 原生崩溃转储与调试器附加限制](https://source.android.com/docs/core/tests/debug#debuggerd)
- [AOSP Android 17：`Thread.dispatchUncaughtException()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java#3375)
- [AOSP Android 17：`tombstoned` 的输出文件与完成通知](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/tombstoned/tombstoned.cpp)
- [AOSP Android 17：RuntimeInit.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java)
- [AOSP Android 17：debuggerd_handler.cpp](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)
- [AOSP Android 17：crash_dump.cpp](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp)
- [AOSP Android 17：tombstone.cpp](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/libdebuggerd/tombstone.cpp)
- [AOSP Android 17：tombstone.proto](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/proto/tombstone.proto)
- [AOSP Android 17：ApplicationExitInfo.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java)
- [AOSP Android 17：AppExitInfoTracker.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java)

- [ANR：Android vitals](https://developer.android.com/topic/performance/vitals/anr)
- [诊断并修复 ANR](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)
- [Android 14：JobScheduler 回调超时与目标版本](https://developer.android.com/about/versions/14/behavior-changes-14)
- [`ApplicationExitInfo.AnrInfo` API](https://developer.android.com/reference/android/app/ApplicationExitInfo.AnrInfo)
- [`AnrWarningResult` API](https://developer.android.com/reference/android/app/AnrWarningResult)
- [`WebViewRenderProcessClient` API](https://developer.android.com/reference/android/webkit/WebViewRenderProcessClient)
- [Google Play 技术质量说明](https://support.google.com/googleplay/android-developer/answer/9844486)
- [Play Developer Reporting API：ANR 率的统计窗口与权重](https://developers.google.com/play/developer/reporting/reference/rest/v1beta1/vitals.anrrate/query)
- [Android Kotlin 协程：主线程安全与调度器](https://developer.android.com/kotlin/coroutines/coroutines-adv)
- [Kotlin `Deferred.await()`：不阻塞线程的等待](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/await.html)
- [Kotlin `Mutex.lock()`：挂起等待互斥锁](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.sync/-mutex/lock.html)
- [Kotlin `runBlocking()`：阻塞调用线程](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/run-blocking.html)
- [AOSP Android 17：`AnrHelper`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrHelper.java)
- [AOSP Android 17：`ProcessErrorStateRecord`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java)
- [AOSP Android 17：`StackTracesDumpHelper`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/StackTracesDumpHelper.java)
- [AOSP Android 17：ART `SignalCatcher`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_catcher.cc)
- [AOSP Android 17：`SignalSet::Wait()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_set.h#57)
- [AOSP Android 17：`AnrWarningController` 按 UID 通知监听器](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AnrWarningController.java#132)
