---
title: 线上排障、诊断通道与非 Play ROM 适配
chapter: '26.3'
section: '26.3'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37); ProfilingManager details include Android 16 minor API version 36.1
last_verified: '2027-01-02'
last_source_verified_at: '2027-01-02'
last_verified_against: >-
  2027-01-02: AOSP android-17.0.0_r1 ProfilingManager, ProfilingService, RateLimiter and RateLimiterBase, ProfilingTrigger, ProfilingResult, Configs, ART perfetto_hprof, StatsManagerService, statsd, LogcatManagerService, ActivityManager, ApplicationExitInfo, UsageStatsManager, PackageManager, JobScheduler, JobSchedulerImpl, JobSchedulerService, PerformanceHintManager, Build, NativeLibraryHelper, ProcessCpuTracker and bionic sysconf;
  Android Developers API references and guides through API 37, NDK ABI, Play vitals and staged rollout, Firebase Remote Config and Crashlytics, Linux proc_pid_stat(5). Both Kotlin examples compiled together against public API 30, 31 and 37 stubs. No device, OEM ROM or live rollout test.
last_idle_audit_at: '2026-11-22T18:37:14+08:00'
confidence: medium
sources:
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 35.md
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 33.md
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 32.md
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 7.md
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 20.md
- type: official
  path: https://developer.android.com/privacy-and-security/risks/log-info-disclosure
- type: official
  path: https://source.android.com/docs/core/tests/debug/understanding-logging
- type: official
  path: https://developer.android.com/studio/debug/bug-report
- type: official
  path: https://developer.android.com/topic/performance/tracing/on-device
- type: official
  path: https://developer.android.com/tools/perfetto
- type: official
  path: https://developer.android.com/topic/performance/vitals
- type: official
  path: https://firebase.google.com/docs/crashlytics/android/customize-crash-reports
- type: official
  path: https://firebase.google.com/docs/remote-config/rollouts/about
- type: official
  path: https://firebase.google.com/docs/remote-config/rollouts/get-started
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/6346149
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/AndroidManifest.xml
- type: official
  path: https://developer.android.com/reference/android/content/pm/PermissionInfo
- type: official
  path: https://source.android.com/docs/core/permissions/perms-allowlist
- type: source
  path: https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/stats/StatsManagerService.java
- type: source
  path: https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/main.cpp
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/retrieve-and-analyze
- type: official
  path: https://developer.android.com/training/permissions/usage-notes
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingResult.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc
- type: official
  path: https://developer.android.com/privacy-and-security/risks/dynamic-code-loading
- type: android-source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java
- type: android-source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java
- type: android-source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/usage/UsageStatsManager.java
- type: android-source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/PackageManager.java
- type: android-source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PerformanceHintManager.java
- type: android-doc
  path: https://developer.android.com/reference/android/os/ProfilingResult
- type: android-doc
  path: https://developer.android.com/guide/topics/manifest/profileable-element
- type: android-doc
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/querying-profiles
- type: android-doc
  path: https://developer.android.com/about/versions/17/features
- type: android-doc
  path: https://support.google.com/googleplay/android-developer/answer/9844486?hl=en
- type: android-doc
  path: https://developer.android.com/reference/android/content/pm/InstallSourceInfo
- type: android-doc
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: android-doc
  path: https://developer.android.com/reference/android/app/usage/UsageStatsManager
- type: android-doc
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: android-doc
  path: https://developer.android.com/reference/android/os/PerformanceHintManager
- type: android-doc
  path: https://developer.android.com/reference/android/app/job/JobScheduler
- type: android-doc
  path: https://developer.android.com/reference/android/app/job/JobParameters
- type: android-doc
  path: https://developer.android.com/topic/performance/tracing/profile-types-overview
- type: android-doc
  path: https://developer.android.com/ndk/guides/abis
- type: android-doc
  path: https://developer.android.com/reference/android/os/Build
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Build.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/content/NativeLibraryHelper.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/RateLimiter.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/logcat/LogcatManagerService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/framework/java/android/app/job/JobScheduler.java
- type: android-doc
  path: https://developer.android.com/reference/android/content/pm/PackageManager
- type: android-doc
  path: https://developer.android.com/reference/android/os/Trace
- type: android-doc
  path: https://developer.android.com/reference/android/os/FileObserver
- type: android-doc
  path: https://developer.android.com/reference/android/os/Build.VERSION_CODES_FULL
- type: android-doc
  path: https://developer.android.com/studio/publish/versioning
- type: android-doc
  path: https://developer.android.com/about/versions/15/behavior-changes-all
- type: android-doc
  path: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- type: android-doc
  path: https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work
- type: android-doc
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected
- type: android-doc
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/upload-worker
- type: official
  path: https://firebase.google.com/docs/remote-config/android/get-started
- type: android-doc
  path: https://developer.android.com/topic/performance/power/setup-battery-historian
- type: android-doc
  path: https://developer.android.com/develop/background-work/background-tasks/awake/wakelock/debug-locally
- type: android-doc
  path: https://developer.android.com/studio/inspect/task
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/util/src/com/android/profiling/utils/RateLimiterBase.java
- type: android-doc
  path: https://developer.android.com/reference/android/app/job/PendingJobReasonsInfo
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/framework/java/android/app/JobSchedulerImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/job/JobSchedulerService.java
- type: android-doc
  path: https://developer.android.com/reference/android/os/SystemClock
- type: android-doc
  path: https://developer.android.com/reference/android/os/Process
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/sysconf.cpp
- type: source
  path: https://man7.org/linux/man-pages/man5/proc_pid_stat.5.html
tags:
  - troubleshooting
  - remote-logging
  - user-feedback
  - online-trace
  - observability
  - logging
  - diagnostics
  - remote-debugging
related_chapters:
- '26.1'
- '16.3'
- '14.1'
- '14.4'
- '15.7'
- '16.1'
- '17.1'
- '26.6'
- '1.16'
- '25.1'
- '26.5'
- '26.13'
last_draft_polish_at: '2026-08-15T19:23:49+08:00'
last_review_finalize_at: '2027-01-02T18:21:52+08:00'
last_rework_at: '2027-01-02T17:39:11+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch26-observability/05-online-troubleshooting.md
- src/part5-app/ch26-observability/16-client-log-diagnostic-command-channel.md
- src/part5-app/ch26-observability/24-non-play-channel-rom-observability.md
---

# 线上排障、诊断通道与非 Play ROM（系统固件）适配

线上排障时，我们先按指标和版本圈定影响范围，再用受控日志、Trace（追踪记录）或诊断命令补齐现场记录。同一份 APK 从不同市场安装，Android vitals 统计不到非 Play 安装出现的问题。我们得提前准备自己的回传通道。至于设备上能调用哪些 API、能拿到哪些系统或厂商记录，要看系统版本和实际能力，单凭渠道名判断不了。

> 源码基线：AOSP `android-17.0.0_r1`，平台能力上界为 Android 17 / API 37。相关结论不依赖内核专有实现，因此不附加内核版本标签（kernel tag）；设备可能使用其他内核分支。

## 影响面、假设、证据与止损

### 线上问题排查流程

线上排障处理的是复现概率低、现场容易丢、影响范围会变化的问题。所以我们把排障效率拆成三件事来建设：事发前准备好必要的记录，事发时能按用户、版本、设备和时间把记录聚合起来，事发后把风险限制在小范围内。

26.1 节已经说明指标（Metrics）、日志（Logs）和追踪（Traces）的分工，16.3 节覆盖生产环境性能监控，14.1 节说明 Perfetto 抓取方式；远程日志、用户反馈与灰度控制属于应用架构，可以自己建设。落到排障实战，我们要做的是四个动作：接到反馈后收集记录、复现问题、打开临时日志或诊断开关、用灰度环境缩小影响范围。灰度指只向一部分用户发布版本或配置，再根据观测结果逐步扩大范围。

一次线上事件可以按以下顺序推进：

1. 建立事件编号，记录用户可见现象、首次发生时间、影响版本和当前影响面。
2. 先做安全处置：暂停扩大灰度，必要时关闭可疑功能，并保留已知记录。重启服务或清除缓存可能让现场消失，这两步放到取证之后。
3. 建立时间线。优先使用单调时间，也就是只随设备运行递增、不受校时影响的时钟；跨设备关联时改用带时区并经过校准的墙钟时间（wall clock）。我们把客户端日志、服务端追踪标识（traceId）、Crash / ANR、配置变更和发布记录放进同一时间线。
4. 列出缺口，想清楚还缺哪些材料才能验证当前假设，再选择动态日志、端侧性能剖析（profiling）、用户协助生成系统诊断包（bug report），或在测试环境复现。采集动作本身也要限时、限量并可撤销。
5. 修复或隔离后，沿用相同的用户分桶和操作路径验证指标是否恢复；同时记录哪些材料能够支持结论，哪些只能说明时间或分组相关。

<!-- gracker-diagram: a288-01-incident-evidence-and-reversible-mitigation -->
![线上事件：先止损和保存现场记录，再验证因果](../../assets/diagrams/ch26/a288-01-incident-evidence-and-reversible-mitigation.png)

图：事故流程同时管理影响面、证据缺口和推断强度，不以新增日志数量代替验证。

### 远程日志与动态日志级别

远程日志要解决的问题是，只靠线上已有的安装包，把一次会话的必要现场留下来。这类现场一旦丢失就很难再找回来，所以它要在事发前准备好；线上设备始终是用户的设备，我们按生产环境对待。动手设计前先回答四个问题：这是谁的设备、发生在哪个版本、当时走过哪些业务步骤、失败点附近有哪些系统状态。

一套可用的远程日志方案通常分成四层：

- **本地写入层**：把应用（App）自有日志写入 App 私有目录，按时间、字节和会话滚动，设置总容量与保留期限。多进程 App 可按进程分文件，上传前再按单调时间和进程名合并，避免多个进程竞争同一个文件。
- **采样与开关层**：发布版保留日常诊断需要的低成本事件；对目标用户、机型、版本或实验组临时增加字段与采样。`log.tag.<TAG>` / `Log.isLoggable()` 中的 tag 是日志分类标签，这组机制更适合使用 adb 调试设备、系统组件或本地构建。普通 App 应使用自己的类型化配置，远端下发的字符串只作为配置字段解释，不得当成系统属性或任意命令执行。
- **隐私与合规层**：密码、验证码、完整 token（令牌，例如登录凭据）、支付凭据、输入文本和联系人内容都留在日志之外。关联请求使用服务端生成的随机 ID 或经过密钥保护的令牌化标识；可枚举字段即使经过简单哈希（hash）仍可能被反推，要达到匿名化还需要更强的处理。字段在产生处分类，写盘与上传两处校验；App 私有目录只负责隔离，采集某类敏感数据是否成立，要另有依据。
- **拉取与主动上报层**：经用户同意的反馈、Crash、ANR 或严重业务失败可以触发受控上报。远程诊断任务必须使用有限动作集合，并携带目标范围、配置版本、过期时间、重放保护（防止旧指令再次生效）、总字节上限和网络条件；禁止下发 shell 命令、任意反射调用或任意文件路径。

工程上我们先从最小的一套做起：会话 ID、请求 ID、页面路径、关键业务状态、错误码、设备、系统和版本字段齐全，就已经能覆盖大量偶发问题；等现有记录定位不了，再增加动态诊断能力。

动态日志级别要先算清三类成本：CPU 成本来自字符串构造、序列化和压缩，I/O 成本来自频繁写文件与同步落盘，流量成本来自批量上传。所以开关按日志标签或结构化事件类型生效，只覆盖明确的用户分组，并由服务端到期时间和客户端累计预算共同终止。每次下发、命中、续期和撤销都写审计记录；签名、版本或有效期只要有一项验证失败，客户端就退回安全的默认级别。


### 用户反馈与问题复现

用户反馈如果只收一句"打不开"，排障就无从下手。我们要把反馈入口的产出做成可检索的证据包，也就是围绕同一事件收集的一组日志、时间线和环境信息。最小字段包括：事件编号、经过授权的用户或会话标识、App 版本、安装渠道、设备型号、Android 版本、发生时间与时区、网络类型、页面或功能入口、操作步骤、错误提示，以及可用的请求 ID。

截图和录屏要提醒用户检查通知、账号、聊天内容等屏幕隐私。

Android bug report 包含系统服务诊断输出、负责汇总设备状态的 `dumpstate` 产物，以及系统日志工具 `logcat` 的记录。普通用户需要启用开发者选项并主动生成、分享；生产环境里 App 读取它的途径，就是用户主动交出来的那份文件。文件可能包含设备与其他应用信息，接收方应提示风险、取得同意、限制访问并按事件保留期删除。

Crashlytics 一类平台的自定义键值字段（custom keys）与自定义日志适合附加 App 内现场信息，但仍受字段数量、大小和隐私规则约束。两类材料分工明确：bug report 偏系统现场，崩溃（Crash）平台偏应用内状态。

复现时先把问题分成四类：

- **强复现问题**：固定步骤能稳定触发。直接准备本地环境、打开 DEBUG 级别日志和 Perfetto，按 14.1 节流程抓取 Trace。
- **弱复现问题**：同一用户或同一机型偶尔触发。保留用户现场数据，按设备型号、系统版本、区域、网络、渠道分组，找重复出现的组合。
- **数据依赖问题**：只在某些账号、缓存、配置或服务端返回下触发。复现包要保存配置版本、接口返回摘要、数据库结构版本和迁移状态。
- **时序依赖问题**：只在启动、切后台、网络切换、进程恢复、灰度切换时触发。复现时要保留时间线，单条错误日志通常不够。

先看反馈里还缺什么：缺少关联键就补会话或请求标识，缺少时间线就补有限时长和容量的日志窗口，缺少业务状态就补经过审核的自定义字段。生成和检查 bug report 成本较高。补齐前几项仍定位不了、怀疑问题与系统状态有关，而且用户愿意配合时，再请用户提供。拿到材料后，再决定是否启用临时诊断、下发运行期开关或发布修复版本。

### 线上 Trace 抓取与分析

指标和版本把影响面缩小之后，时间花在哪里、线程为什么没有运行，这两个问题交给 Trace。它和日志分工明确：日志描述业务状态，Trace 描述线程、调度、锁、Binder 跨进程调用（IPC）、渲染和 I/O 的时间分布，两者要用同一套会话 ID 和时间戳关联。

在用户设备上，发布版 App 能抓到什么 Trace，取决于系统给出的路径。Android 9 起设备提供 System Tracing（系统追踪）应用，Android 10 起以 Perfetto 格式保存记录，这条路径需要用户或测试人员亲手操作。

Android 15 新增的 `ProfilingManager` 给普通 App 开了一条受系统约束的程序化性能剖析路径：返回的数据经过裁剪或脱敏，只与请求进程相关，所以它和 adb 条件下的全设备 Trace 是两种东西。表中的 36.1 是 Android 16 的次要 API 发布版本，编号体系和独立更新模块使用的 SDK Extensions 是两套。

**Android 线上诊断能力按版本分层**：

| 平台版本 | 普通 App 可用能力 | 需要记住的边界 |
|---|---|---|
| Android 10 / API 29 | System Tracing、bug report、App 内 trace section（追踪区段） | 系统 Trace 依赖用户或 adb；尚无 `ApplicationExitInfo` |
| Android 11 / API 30 | `getHistoricalProcessExitReasons()`、`getTraceInputStream()` | 查询退出历史；trace 可能为空或被系统环形缓冲区覆盖 |
| Android 12-14 / API 31-34 | 延续退出历史；API 31 起原生崩溃（Native crash）可返回 Protocol Buffers 格式的 tombstone（崩溃转储） | `reason` 表示本次退出原因，附带的 trace 可能来自更早的 ANR |
| Android 15 / API 35 | `ProfilingManager.requestProfiling()` | 请求可能延迟、失败或被限流；持续采集类型应提前开始，并用 `CancellationSignal` 取消信号停止 |
| Android 16 / API 36 | `ProfilingTrigger`、`addProfilingTriggers()` | 系统触发结果只投递给全局监听器（listener），不保证每次触发都有文件 |
| Android 16 次要版本 36.1 | `requestRunningSystemTrace()`、`addAllProfilingTriggers()` | 请求快照前要注册对应触发器，系统当时也得有正在录制的后台 trace |
| Android 17 / API 37 | OOM、冷启动、异常行为、兼容性等新增触发类型 | OOM 触发 Java heap dump，冷启动另起采集，两者都不依赖后台 trace 快照 |

Android 15 的 `requestProfiling()` 支持 system trace（系统追踪）、Java heap dump（Java 堆转储）、heap profile（堆分配剖析）和 stack sampling（调用栈采样）。先确认调用有没有抛异常，再看回调里的 `ProfilingResult`。系统按应用和整台设备分别限流，没收到回调时，限流只是候选原因之一。

同样是查冷启动，API 36 的 `TRIGGER_TYPE_APP_FULLY_DRAWN` 在应用调用 `Activity.reportFullyDrawn()` 后截取正在录制的后台 trace，没在录就拿不到快照。API 37 的 `TRIGGER_TYPE_COLD_START` 则尽早开始新采集。要查启动初期的等待，先弄清手里的记录是怎么来的。

客户端按成员的引入版本判断能否调用。主版本看 `Build.VERSION.SDK_INT`；调用 36.1 的成员时先确认 `SDK_INT >= 36`，再检查 `Build.VERSION.SDK_INT_FULL >= Build.VERSION_CODES_FULL.BAKLAVA_1`。设备版本看的是上面这几个字段，`targetSdk` 在这里替不了它们。次要版本规则见[完整版本常量](https://developer.android.com/reference/android/os/Build.VERSION_CODES_FULL)与[版本判断说明](https://developer.android.com/studio/publish/versioning)。详细 API 用法见 26.6 节。


生产环境方案仍要把能力分成三个等级：

- **常驻轻量标记**：在启动、页面切换、列表刷新、图片加载、数据库迁移和网络请求等位置加追踪区段。`Trace.beginSection()` 和 `Trace.endSection()` 必须在同一线程上成对调用，嵌套时先结束内层。区段只有在采集相应 Trace 时才可见，日常耗时指标仍要单独记。在 Android 10、11 上用本地工具观察发布版的 `Trace` 标记，还要检查 `<profileable android:shell="true" />`。
- **触发式 App 内记录**：对少量目标用户打开函数耗时、主线程卡顿、请求耗时、I/O 摘要、锁等待摘要。只保留聚合结果和短窗口明细，避免把每次方法调用都上报。
- **人工协助系统 Trace**：当问题影响面大、复现路径清楚、用户或测试设备可配合时，再引导抓取 bug report 或 Perfetto Trace。文件要带采集时间、场景说明、App 版本和会话 ID。

归档 Trace 前，我们先统一指标含义：P90、P95、P99 分别是 90、95、99 分位数，jank rate 是卡顿帧占比。TTFB（Time to First Byte）是从请求开始到收到首字节的时间，DNS 是域名解析，TLS 是加密连接协议。生产环境 Trace 可按同一张表归档：

| 场景 | 触发条件 | 必带轨道或字段 | 关联章节 |
|------|----------|----------------|----------|
| 慢启动 | 冷启动 P90/P99 突然上升 | 进程启动时间、主线程、RenderThread、Binder、磁盘 I/O、首屏业务阶段名 | 21.x、14.2 |
| 页面卡顿 | jank rate 或慢帧上升 | Choreographer、RenderThread、SurfaceFlinger、主线程长任务、GC | 22.x、14.2 |
| 网络疑难 | 请求超时或 5xx 集中出现 | traceId、DNS、连接建立、TLS 握手、TTFB、服务端日志索引 | 24.x、26.1 |
| ANR / 卡死 | 前台 ANR 或长时间无响应 | 主线程堆栈、Binder 等待、锁等待、CPU 调度、输入事件时间线 | 20.4、9.2、14.2 |

如果团队已经有 traceId 或 requestId，Trace section 名称只写稳定阶段名，高基数值放到日志或事件属性里。高基数表示字段有大量不同取值，例如把每个用户 ID 都当成一个类别；这种值一旦进了 section 名，Perfetto 视图和聚合统计就会被大量唯一名称污染。

### 灰度环境与问题隔离

灰度环境用于限制风险范围，并让诊断配置与功能开关能够撤销。它同时服务发版和线上排障：我们给小范围用户增加日志、下发诊断配置、关闭可疑功能或恢复旧配置，都应经过同一套授权、发布、监控和审计规则。

隔离策略按影响面从小到大排列：

- **单用户隔离**：经用户同意后，对反馈会话开启受控日志、诊断动作或备用配置。适合弱复现问题。
- **同类设备隔离**：按设备型号、系统版本、ABI（应用二进制接口）、渠道、地区、网络类型圈定。适合厂商 ROM、SoC（片上系统）或网络环境相关问题。
- **版本隔离**：按 App 版本、配置版本、资源版本、热修复版本切分。适合发版后指标异常或配置下发事故。
- **功能隔离**：用远程配置关闭可疑功能、切回旧实现、降采样、降低图片质量、停用高风险实验。适合一时发不了版、但可以止损的场景。

暂停 Google Play 分阶段发布（staged rollout）后，该版本不会再分发给新的用户。已经收到该版本的用户仍停留在这个版本，修复通常需要发布 `versionCode` 更高的新版本。

Firebase Remote Config rollout 支持编辑或回滚灰度配置。客户端要先拉取（fetch）再激活（activate）配置，才会用上新值。回滚没生效时，我们先查客户端有没有拉到新配置，再看是否已经激活。设备离线时可能根本没拉到，拉取成功后也可能仍在用旧值。两种灰度方式的生效时间不同，事故预案要分别准备「停止新增曝光」「运行期关闭功能」和「发布修复版本」。

远程开关也有失败模式：旧客户端可能不认识新字段，设备可能离线，配置缓存可能尚未刷新，服务端也可能误下发。所以关键功能要给出向后兼容默认值、配置结构版本和本地有效期；关闭功能的开关提前演练好，客户端会不会执行，在事故发生前就要验证过。

灰度期间，崩溃率只是起点。Android vitals 会评估用户感知崩溃率（user-perceived crash rate）、用户感知 ANR 率（user-perceived ANR rate）、启动、慢渲染、耗电、LMK（Low Memory Killer，低内存终止）等质量指标；业务侧还要看登录、支付、播放、下载等操作路径指标。我们同时盯两条线：技术指标止住恶化势头，用户操作指标没有冒出新异常。


### 扩展：证据包模板

每个线上疑难问题可以按同一份模板建单，排障过程就不会散在聊天记录里：

- **现象**：用户看到的结果、错误文案、截图或录屏。
- **范围**：影响用户数、版本、设备、系统、渠道、地区、网络。
- **时间线**：首报时间、指标开始异常时间、最近一次发版或配置变更时间。
- **材料**：日志文件、Crash / ANR 报告、bug report、Trace、服务端日志索引、用户反馈单。Android 11+ 补充 `ApplicationExitInfo` 退出记录，包括进程名、`reason`（退出原因）、`status`（状态码）、时间戳、`importance`（进程重要性），以及可用时的 trace。PSS 是按共享内存比例折算后的进程内存，RSS 是进程当前驻留在物理内存中的页总量；这里记录的是系统最近一次采样值，可能为 0，也不是进程死亡瞬间的精确快照。这些退出记录与 SDK 事件可按进程名、时间窗、退出原因、会话编号（session_id）和 trace 摘要做概率关联，关联结果要保留置信标记。
- **变更**：App 发版、热修复、远程配置、服务端发布、运营活动、第三方 SDK 版本。
- **处置**：已打开的日志开关、灰度策略、回滚动作、下一次观察窗口。
- **结论**：定位到的模块、修复方式、验证方式、后续防复发项。

这个模板用于减少遗漏：我们拿到单子后，可以直接判断缺哪类材料。结论栏要区分"已由复现实验或代码路径证明""由时间与分桶相关性支持""材料仍不充分"三档，同时发生的变更先留在候选里，结论栏按这三档如实填写。

### 从症状到证据的案例索引

下载卡在 99%，是数据还没收完，还是文件已经写完，正在校验或解压？单看进度条分不出来。我们先对照期望字节数和已写字节数，再查最后一次状态变化，看看下载任务走到了哪一步。

下表用几个症状示例说明各阶段要查哪些记录。用上面的模板为每起事件建一张工单，把查到的记录填进「材料」栏。怀疑哪个环节出了问题，先把它列为候选，等复现实验或代码路径能证明它引起了这次故障，再把它记为根因。

| 用户症状 | 需要拆分的阶段 | 必须关联的证据 | 典型止损动作 |
| --- | --- | --- | --- |
| 下载卡在 99% | 正文接收、文件缓冲区写盘（flush）、校验、解压、原子改名（rename）、数据库更新、UI 状态 | DNS / 连接建立 / TLS / TTFB、断点续传头 `Range` / `Content-Range`、期望与已写字节、剩余空间、校验结果、状态转换、request ID | 暂停有问题的断点续传或收尾路径，保留失败批次 |
| 低端机启动 P95 上升 | 进程创建、`Application`、ContentProvider 初始化、首帧、业务可用 | 启动类型、设备档位、本地数据量、编译状态、磁盘 I/O、类加载、初始化 Trace、构建与配置版本 | 缩小灰度，对受影响设备关闭可选初始化 |
| 支付页卡约 3 秒 | UI 主线程、Binder、网络、锁、服务端等待、超时重试 | 页面阶段名、线程状态、请求 ID、DNS / TLS / TTFB、服务端日志、配置版本、代表性 Trace | 关闭可疑实验或重试策略，切换受支持的备用处理路径 |
| 后台耗电无法复现 | 任务调度、唤醒锁（wakelock）、网络批次、前台服务、进程状态 | 任务入队 / 开始 / 停止、调度约束、省电与热状态、wakelock、网络、Perfetto 时间线 | 停止高频任务或诊断采集，启用更严格的后台约束 |

查后台耗电时，把任务的起止时间和唤醒锁的持有区间放在同一条时间线上，看任务结束后锁有没有释放。[Battery Historian 已不再积极维护](https://developer.android.com/topic/performance/power/setup-battery-historian)，需要重新采集时优先用系统追踪。复现时也可以在 API 26 及以上的测试设备上用 Android Studio 的 [Background Task Inspector](https://developer.android.com/studio/inspect/task) 对照作业和唤醒锁。要看活跃的 worker，还需使用 WorkManager 2.5.0 或更高版本。

这些案例共用一套处理顺序：我们先确认指标和状态定义，检查数据采集路径是否完整。再按版本、设备、渠道和场景圈定影响范围，查找同一时间窗内的发布、配置和服务端变更。然后抽取代表样本补充日志或 Trace，执行可撤销的止损。最后用原来的统计口径验证是否恢复。若只有时间相关性，结论保持为候选，直到代码路径、对照实验、回滚或可重复 Trace 提供更强的依据。

处置手册（runbook）至少要固定负责人、告警入口、记录查询、权限申请、止损开关、升级路径、恢复判定和复盘动作。每次演练还应覆盖队列满、上传失败、数据结构版本不兼容、时钟偏差和诊断开关下发失败；除了成功分支，这些失败路径也要在演练里走到。

### 平台与 OEM 补充：StatsD 的权限要求

Android 系统、设备厂商（OEM）和有相应权限的系统组件可以用 StatsD 做长期统计。配置和读取报告时，`StatsManagerService` 通过 Binder 与本地 `statsd` 守护进程通信，`StatsCompanionService` 负责部分系统协作。事件写入另有 `StatsLog` 等入口及 native 实现，是否经过 JNI 要看具体写入路径。

权限决定了适用对象：

| 操作 | Android 17 平台权限 | 对普通第三方 App 的含义 |
|---|---|---|
| 注册 pull atom callback | `REGISTER_STATS_PULL_ATOM`，`signature\|privileged` | pull atom 是由 statsd 按需拉取的结构化统计事件；该权限不能通过运行时申请获得 |
| 读取受限指标 | `READ_RESTRICTED_STATS`，`internal\|privileged` | 不属于公开应用能力 |
| 跨进程配置或读取一般统计数据 | 检查 `DUMP` 和 `PACKAGE_USAGE_STATS`；传入非空包名时还检查 usage-stats AppOp | AppOp 是系统对具体操作的授权检查；仅打开使用情况访问权限并不能获得 `DUMP` |

`signature|privileged` 由 signature 基础类型和 privileged 标志组成，具体授予取决于应用签名、安装位置与适用的许可清单；`internal|privileged` 还带有平台内部使用约束。这两种权限普通 App 在运行时弹窗里申请不到。

面向 Play 发布的普通 App 应使用自有指标、Android vitals、`ApplicationExitInfo` 和 `ProfilingManager`。如果没有读取 StatsD 报告的权限，就在工单的「材料」栏把这项标为「不可用」，向用户说明时也用这个词。业务字段按原名记录，「系统 atom」只指系统自己的统计事件。

平台或 OEM 项目如果已通过合规审查并导出了 StatsD 聚合结果，可以在同一栏记下 atom ID（统计事件编号）、config key / version、elapsed timestamp（单调时间戳）、聚合窗口和缺失状态，再与 Perfetto 时间线对照。


### StatsD 重启后的注册恢复

这一段只适用于平台、OEM 或具备权限的系统组件。StatsD 模块位于 `platform/packages/modules/StatsD/`，下面我们按源码讲。

`StatsManagerService.registerPullAtomCallback()` 会先把 `PullerKey` 与回调参数写入 `mPullers`，再通过 `getStatsdNonblocking()` 尝试通知本地守护进程。statsd 暂时不可用时，服务先保留 Java 侧注册；等 statsd 恢复，`statsdReady()` 更新 `mStatsd`、唤醒等待者，并由 `sayHiToStatsd()` 重新注册拉取器（puller）和 PendingIntent 回调订阅。各 `registerAll*()` 方法在锁内复制容器，释放锁后再执行 Binder 跨进程调用，避免持有 `mLock` 调用另一个进程。

数据读取路径使用 `waitForStatsd()`，`STATSD_TIMEOUT_MILLIS` 为 5000 毫秒。这个常量只限制单次等待守护进程连接的时长；停机期间缺不缺数据，还要看事件入口、队列、配置恢复时点和数据源本身。

排查平台侧 StatsD 时，可以据此区分三类状态：

- 注册调用已返回、守护进程当时不可用：先查 `statsdReady()` 后有没有 `StatsManager failed to (re-)register data with statsd` 日志。`sayHiToStatsd()` 依次恢复各类注册，中途遇到 `RemoteException` 会跳过余下的步骤。再核对目标 atom 的拉取回调有没有实际执行。
- 读取或配置调用失败：记录具体 API、config key、调用者 UID（Linux 用户标识）、权限 / AppOp 结果和连接超时，重试必须沿用同一配置键，并设置次数或时长上限。
- 指标时间线有空洞：Java 缓存还在只说明缓存本身在，停机期间的 atom 有没有保存，要同时核对 statsd 生命周期、配置生效时间和 atom 数据源。

本地 `statsd` 在 `main.cpp` 中仍创建容量上限为 50000 条且不预先分配内存的 `LogEventQueue`，随后启动本地套接字监听器（socket listener）、注册 Binder 服务并与 `StatsCompanionService` 建立联系。这个条数上限说的是队列能攒多少条事件；要换算 RSS 或判断 OOM 根因，还得靠其他记录。

## 日志缓冲、命令授权与结果回传

影响面圈定之后，接下来的问题是怎么从用户设备上安全地拿到记录。诊断通道只执行白名单、限时、可审计的采集动作，高开销 Trace 与敏感字段必须受配置控制。

这一节处理的始终是同一类现场：问题发生在用户设备上，常规监控只看得到结果，我们手里缺的是复现路径、运行状态和时间线。讨论范围是普通 App 用公开 API 和应用沙箱能建设的能力；排障流程见前文，26.6 节介绍 `ApplicationExitInfo`、`ProfilingManager` 与 `ProfilingTrigger` 的版本适用范围。

我们说一条日志通道"高可用"，指的是记录在进程被杀、断网或磁盘异常后仍尽量得到保存和恢复。它提高的是记录的可得性；每次故障能拿到多少材料，还受三件事约束：进程可能在缓冲区刷新前被杀，设备可能没有剩余空间，用户也可能清除数据或卸载 App。所以验收目标要写成可度量的丢失窗口、上传时限和隐私约束。

### 日志、Trace、诊断命令的分工

动手之前先分清三类材料各自回答什么问题：业务日志保存连续的业务状态，性能 Trace 按时间记录线程与系统事件。profile 通过采样或快照保存调用栈、内存等性能信息，诊断命令则在限定对象和时间窗内补采状态。三者成本、权限和保留周期不同，所以我们给它们分别设计文件格式与审批策略。

| 能力 | 适合回答的问题 | 端侧成本 | 典型触发 | 主要风险 |
|---|---|---:|---|---|
| 常规业务日志 | 用户进行到哪一步、状态怎样变化、请求在哪一阶段失败 | 低到中 | 常开采集、用户反馈、Crash/ANR 后恢复上传 | 敏感字段泄露、关键路径缺字段、写入过量 |
| 性能 Trace / profile | 线程为什么等待，Binder、锁、I/O、渲染和 CPU 时间花在哪里 | 中到高 | 一次性请求、系统触发、受控实验 | 文件较大、系统限流、方法名与内存对象泄露 |
| 诊断命令 | 配置、网络、缓存和文件元数据是否符合预期 | 中 | 工单、线上告警、受控设备排查 | 越权、重放、重复执行、误操作 |
| 动态采集规则 | 现有字段不足时，临时提高既有观察点的详细度 | 中到高 | 限定版本、设备和时间窗 | 性能回退、范围扩散、配置未及时失效 |

普通第三方 App 可以读取自身日志，不能把全设备 `logcat` 当作线上数据源。`READ_LOGS` 不供第三方应用使用。即便持有该权限，按[设备日志访问规则](https://source.android.com/docs/core/tests/debug/understanding-logging)，系统还要看访问请求来自哪里。以 Android 17 为例，`LogcatManagerService` 处理新请求时会查调用方 UID 的进程状态：处于 `PROCESS_STATE_TOP` 时可提示用户确认，后台请求默认拒绝，系统 UID、插桩测试等情形另有规则。单凭「由 OEM 提供」判断不了一个应用能读哪些日志。

Android 安全文档仍建议生产环境使用应用内部、可治理的日志设施，并避免把敏感数据写进 `logcat`，参见[日志信息泄露风险](https://developer.android.com/privacy-and-security/risks/log-info-disclosure)。

所以 App 自建日志要自己完成字段约束、脱敏、持久化、上传和删除；bug report、系统日志与 Perfetto 文件属于补充材料，业务状态仍由应用自己的结构化事件说明。

### 高可用日志通道的五个目标

"数据不丢"适合当方向；我们把验收落到可执行的指标上：高优先级事件允许丢失的时间窗或记录数、本地保存时限、网络恢复后的上传时限，以及超出预算后的降级行为。

- **丢失窗口有上限**：把关键记录连同长度和校验信息尽快从内存缓冲写入文件，便于恢复时识别没写完的记录。同步写入或 `fsync`（要求操作系统把缓冲数据提交给存储设备）会增加延迟和闪存写放大——少量逻辑数据引起更多物理写入。这类操作只用于少数经测量确认的事件，普通日志接受明确的缓冲丢失窗口。
- **写入开销可控**：主线程与渲染路径只提交小型结构化字段，由后台线程完成组块、压缩等工作；网络发送和大型对象序列化这类重活也都留在这条路径之外。
- **中断后可恢复**：上传失败保留可重试文件，进程重新启动或持久后台任务运行时重新扫描。磁盘满、数据损坏、清除数据和卸载等情形必须记录为能力限制。
- **时间线可关联**：记录 `session_id`、匿名主体标识、App 版本、进程、线程、wall clock（可被校时的日历时间）、单调时钟（只向前递增，适合计算时长）和请求标识。匿名标识要可轮换，关联范围也就限定在排障需要的场景之内。
- **敏感字段可治理**：写入 API 使用字段 allowlist（只接受预先登记的字段）、类型约束、保留期和采集目的。原始 URL、查询参数（query）、请求头（header）、请求体（body）、凭据（token）、手机号、精确位置、联系人以及未经检查的异常消息均不得直接进入线上日志。

常开字段只保存最少的排障信息。临时字段由带版本和期限的策略开启，并受设备范围、文件预算、流量预算与用户政策约束。关闭策略还要说明已有文件是继续上传、仅保留高优先级部分，还是立即删除。

### 采样、存储、上报三层架构

服务端开关表达的只是采集意图；写入成本、崩溃一致性、文件生命周期、后台执行限制和重试语义都落在端侧，因此我们给采样、存储与上报分别定策略和指标。


#### 采样层：保留可解释的时间线

采样层决定采集对象、事件范围和有效时长。

- **稳定分桶**：在同一策略和标识有效期内，让同一个匿名标识落入同一组，避免把一次会话切成几段。事件里记分桶结果、纳入概率和规则版本。输入字段的定义、分桶算法、盐值或密钥的版本由受控配置管理，别把原始标识、盐值或密钥写进日志。
- **避免长期跟踪**：未登录标识设置轮换周期和用途范围。跨设备、跨账号或跨产品关联需要另行评估，这一步已经超出"稳定采样"的范围。
- **事件分级**：Crash、ANR、数据一致性故障等可获得更高持久化和上传优先级；具体业务事件的等级由影响与隐私风险共同决定，名称只是参考。
- **临时窗口**：指定设备或用户的诊断策略包含生效时间、失效时间、最大记录数、最大文件量、网络预算、命令 ID 和审批 ID。过期后端侧自行恢复默认配置。
- **未知状态显式化**：配置尚未拉取、匿名标识不可用或策略版本认不出来时，记录 `unknown` 或使用保守默认值，让未知和未命中在数据里分开。

逐事件独立随机采样容易切断时间线。必须这样采样时，随事件记录纳入概率，供分析端加权。比如服务端只收到「开始下载」，没收到「下载完成」，可能是下载没完成，也可能是完成事件没采中、没写入或没传到。先对照端侧的采样、写入和上传计数；计数也没传回来时，原因就记为未知。

#### 存储层：用记录边界处理崩溃恢复

应用日志通常位于 App 私有目录，并按进程、优先级与时间窗口切分。文件名里我们只放非敏感的文件 ID、时间片和进程代号；账号、手机号、完整 URL 等信息不得出现在文件名中，因为文件名也会进入诊断和运维记录。

| 方案 | 优点 | 主要代价 | 适用范围 |
|---|---|---|---|
| 直接追加文件 | 实现和人工检查简单 | 系统调用较多，结构约束弱 | 低频业务事件 |
| 内存组块后写文件 | 可合并写入并集中编码 | 崩溃前尚未刷出的组块会丢失 | 中低频结构化日志 |
| mmap（内存映射）/ 环形文件 | 高频写入路径可控，可限制最大占用 | 崩溃恢复、并发协议和持久化语义复杂 | 经压测证明有需要的日志基础库 |

无论采用哪种方案，每条记录都应带上长度、schema（字段与编码结构）版本、序号和校验信息。比如，进程往文件里追加一条日志，写到一半就退出了。重启后，按长度逐条读取，核对序号和校验值。如果文件剩下的字节凑不齐最后一条，就只恢复前面通过校验的完整记录。

`mmap` 让进程通过虚拟内存页访问文件。写进映射区的数据可能还没落盘。校验只能判断读到的记录是否完整，掉电后能保住哪些记录，还要看同步策略、文件系统和设备。关键元数据另存为一份独立的小型状态记录，上传状态以它为准，文件名只用来找文件。

应用私有目录提供的是进程与普通应用之间的沙箱隔离；业务需要的保密性、完整性和可恢复性要另行设计。是否额外加密取决于威胁模型，即要保护什么、攻击者是谁、攻击者拥有哪些权限。密钥与密文都由同一已被攻陷的进程访问时，应用层加密挡不住该进程读取明文。

#### 上报层：持久调度与幂等恢复

Android 不保证某个应用进程长期存活，所以各进程可以写自己的文件，上传交给满足约束的持久后台任务调度——持久任务会把调度状态保存下来，App 退出或设备重启后重新安排执行。例如 [WorkManager 持久工作](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)适合表达网络、充电和重试约束，但执行时间仍由系统决定。每次进程启动和每次任务运行都重新扫描状态；我们靠重扫恢复，不靠"保活进程"持续监听。

上传任务至少要处理以下几种情况：

- **网络与电量**：高优先级小包可以在允许的计量网络上传——计量网络是系统认为可能按流量收费的网络。大文件是否等待非计量网络由产品时效与用户成本决定。网络条件满足只说明任务具备运行条件，系统仍可能延后任务。
- **文件年龄与空间预算**：按优先级、创建时间和总字节数淘汰。达到硬上限时优先保留短小的故障索引，再按既定策略删除低优先级正文。
- **错误分类**：超时、连接中断和部分服务器错误可退避重试——让连续重试的间隔逐步增加；鉴权失败、格式不支持和服务端明确拒收需要停止盲目重试，并记录终止原因。
- **幂等语义**：文件或证据包携带 `file_id`、内容摘要、schema 版本、命令 ID 和分片序号。服务端用稳定幂等键去重，同一份材料重传多次也只生成一份业务结果；客户端在确认服务端接收后才转入可清理状态。
- **状态恢复**：状态至少区分待处理、上传中、已确认、待删除和永久失败。进程在任一步骤退出后，新任务都能从持久状态继续；租约是带过期时间的执行权记录，过期后允许其他执行者重新处理。
- **触发审计**：用户操作、故障恢复、自动策略和人工命令分别记录触发来源、策略版本与审批信息。

队列可能在采样、编码、落盘、调度、上传、服务端解析或隐私检查任一阶段失败。我们在每个阶段都配低基数字段——取值种类有限、便于聚合的字段——和稳定错误码，这样一句"上传失败"才能落到具体是哪一环。


### 多进程写入与单进程上报

主进程、应用声明的WebView宿主进程、播放器进程和推送进程同时写入一个 Binder（Android 跨进程调用机制）服务，会把日志压力转成 IPC（跨进程通信）队列压力；每个进程独立上传又会增加连接、退避和状态竞争。常用的分法是我们让每个进程独立写文件，由任一取得上传租约的执行者统一扫描和传输。

这里的"单执行者"描述并发协议，任一持有租约的执行者都算，进程身份可以变：

- 每个进程只修改自身正在写入的文件。切片完成后，在同一文件系统内 rename 到待上传目录。
- 在同一挂载点内，rename 成功时，目标文件名的切换是原子的。文件出现在待上传目录后，仍要按长度、序号和校验值检查记录是否完整。要防止掉电丢数据，还得安排好文件同步、必要的目录同步和提交顺序，并在目标文件系统上验证。同步失败时，即使文件已改名，也要保留失败状态。
- [`FileObserver`](https://developer.android.com/reference/android/os/FileObserver) 的通知只用来唤醒扫描。API 29 起用接收 `File` 的构造方法替代已弃用的字符串路径构造方法。监听期间要持有观察者的强引用，对象被回收就收不到通知了。要跟踪子目录内部的变化，需另行监听。进程启动、后台任务运行和上传完成后都重扫索引目录，补上漏掉的事件。
- 上传执行者使用跨进程文件锁或带过期时间的租约。持有者退出后其他进程可以接管；即便出现双执行者，服务端幂等键也应避免产生两份业务结果。
- WorkManager 的 unique work 会按唯一名称和既定冲突策略处理重复入队，可限制同一调度数据库里的重复工作，但它不是任意多进程代码的锁。多进程初始化方式、实际运行进程和数据库访问策略必须在目标 App 中验证。

进程退出时，正在写入的文件可能没有切片。恢复扫描应识别所有进程的遗留文件，校验完整记录，给恢复动作写入 `recovered_by` 与恢复原因，再进入待上传状态。磁盘满时，恢复逻辑可能连新的状态文件都建不了，因此要预留小额应急空间或采用可原地更新的固定大小索引，并在故障注入测试中验证。

事件排序同时保存 wall clock 与 `elapsedRealtime`。后者只在同一次开机周期内可比较，因此还要记录开机会话标识；跨设备或跨重启排序依赖服务端接收时间及已知的时钟偏差，直接按客户端 wall clock 合并会出错。

如果已有应用性能监控（APM）SDK，可以和它共享会话 ID、请求 ID、设备维度和调度能力。聚合指标与可读日志仍需不同的 schema、采样和保留策略，否则任一侧的字段变更都可能破坏另一侧分析。

<!-- gracker-diagram: a288-08-multiprocess-writers-and-upload-lease -->
![多进程独立写入，上传者由可恢复租约决定](../../assets/diagrams/ch26/a288-08-multiprocess-writers-and-upload-lease.png)

图：单执行者描述并发协议，不绑定主进程；监听事件丢失时靠索引重扫恢复。

### 诊断命令通道

诊断命令让端侧在限定范围内执行一次预定义动作。我们把它归为远程控制面——服务端下发并约束管理动作的协议，安全级别要高于普通远程配置。

命令信封是包在命令正文外的元数据与安全字段，至少包含：

- `command_id`、命令类型、参数 schema 版本和策略版本；
- 目标包名、签名或渠道、App 版本、API level、设备或匿名主体范围；
- 签发时间、过期时间、nonce（每条命令唯一的随机值）或单调序列、最大执行次数；
- 允许的网络、文件与时长预算，结果字段 allowlist；
- 审批 ID、签名算法、签名密钥 ID，以及用于密钥轮换的版本信息。

端侧先验证签名、受众、版本、期限、nonce 和本地政策，再写入持久执行记录。设备 wall clock 不可信时，服务端时间基准、短有效期与本地单调时间可共同缩小重放窗口；有效期确认不了时，采用拒绝或最低权限策略。`command_id` 和 nonce 存入有限期防重放表，服务端也要用同一命令 ID 幂等接收结果。

| 命令类型 | 端侧动作 | 返回证据 | 风险控制 |
|---|---|---|---|
| 拉取日志 | 选择限定会话或时间窗的既有文件 | 文件索引、日志包、脱敏统计 | 字节上限、字段策略、授权与保留期 |
| 网络诊断 | 执行固定 DNS、连接、TLS、HTTP 探测 | 阶段耗时、错误码、请求标识 | 固定端点、固定 payload（请求内容）、频率与流量限制 |
| 文件状态检查 | 读取白名单目录中指定类型的元数据 | 大小、mtime（最近修改时间）、摘要、schema 版本 | 规范化路径、防目录穿越（利用 `../` 等越过白名单目录）、禁止任意内容读取 |
| 配置快照 | 输出允许回传的配置元数据 | 配置版本、规则 ID、分桶结果 | 敏感值不回传，保留命中依据 |
| 一次性 profile | 请求 `ProfilingManager` 或写入 App Trace 标记 | 系统结果、文件接收与上传状态 | 平台检查、系统配额、短时采集、敏感级别审批 |

服务端和端侧应分别记录 `issued`、`delivered`、`validated`、`started`、`result_created`、`uploaded`、`expired`、`blocked_by_policy` 与失败阶段。命令没送达端侧，不计入执行失败；结果文件已生成但未上传，也不计入 profiling 失败。

线上协议只暴露经过代码评审的命令类型。任意 Java、Lua、shell、反射、文件读取或网络请求能力会把诊断服务变成远程代码执行入口，因此被排除在普通用户路径之外。熔断开关用于紧急停用某类命令，应能按命令类型、版本、区域和签名密钥缩小范围，并在客户端离线时依靠命令过期自行生效。

<!-- gracker-diagram: a288-09-diagnostic-command-state-machine -->
![诊断命令：授权、持久执行和结果交付分别记状态](../../assets/diagrams/ch26/a288-09-diagnostic-command-state-machine.png)

图：未送达不是执行失败，文件未上传不是profiling失败；防重放表和结果状态都需要持久化。

### 与 ProfilingManager / Perfetto 的分工

Android 15 / API 35 引入 `ProfilingManager`，本节按[`ProfilingManager` 源码](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java)这一版实现来讲。

`requestProfiling()` 发起一次性采集请求，受系统配额和脱敏规则约束。要持续记录业务状态，仍得靠应用自己的日志。

同样是排查内存增长，想知道采集时谁还引用着某个 Java 对象，就用 Java heap dump 看堆快照里的引用链；想知道一段时间内哪些代码分配了较多内存，就用 heap profile 看分配样本。查线程调度和等待时间用 system trace，查 CPU 热点用 stack sampling 定期采集调用栈。

官方当前建议多数场景优先使用 AndroidX 高层封装来构造请求，以减少参数组合错误。无论使用哪层封装，系统配额与 `ProfilingResult` 的结果语义都不变。

API 36 起可以注册系统触发器。Android 16 次要版本 36.1 增加了 `requestRunningSystemTrace()` 和 `addAllProfilingTriggers()`。要拿到正在录制的后台 trace 快照，先用 `addProfilingTriggers()` 注册 `TRIGGER_TYPE_APP_REQUEST_RUNNING_TRACE`，或用 `addAllProfilingTriggers()` 注册全部类型，再调用 `requestRunningSystemTrace()`。

我们能否拿到结果，取决于系统当时是否在运行后台 trace、配额是否充足、请求是否被执行；结果只通过全局监听器投递。这项 API 的能力范围就是这一类受约束的剖析；任意启动全设备追踪，留给受控测试设备上的 Perfetto 工具路径。

设计一次性采集命令时，先区分调用当场失败和系统接到请求后返回错误：

- 请求会被系统限流，也可能因为另一项 profiling 正在执行、磁盘空间不足、请求无效或执行失败而没有文件；提交了请求，系统也未必生成结果。
- `Executor` 安排回调在哪个线程执行，监听器接收 `ProfilingResult`。可以在 `requestProfiling()` 里成对传入这两个参数，也可以提前用 `registerForAllProfilingResults()` 注册全局监听器和对应的 `Executor`。如果这次没传齐，而且当前 `ProfilingManager` 没有注册任何监听器，调用会同步抛出 `IllegalArgumentException`。这时不用等回调。两处都注册时，同一结果可能投递两次，上传前要去重。
- 收到 `ERROR_FAILED_INVALID_REQUEST`，先对照采集类型检查参数。以 Android 17 的 system trace 为例，[`Configs`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java) 会把越界的采集时长调到允许范围内，但遇到不支持的参数键或无效的缓冲区填充策略，系统会拒绝请求。原样重试解决不了这类错误。
- 按[采集指南](https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture)，持续采集可以用 `CancellationSignal` 提早停止并保留已有记录。取消和超时哪个先到就按哪个结束；没设时长时仍有系统默认超时。Java heap dump 则要在本地核对实际快照时机。
- 发布版采集 Java heap dump、heap profile 和 stack sampling，先查合并后的 Manifest。[`<profileable>`](https://developer.android.com/guide/topics/manifest/profileable-element) 的 `android:enabled` 从 API 30 起可用，默认开启，设为 `false` 会禁用 profiling。`android:shell` 控制本地调试工具的访问，不是线上采集的开关。
- 公开 API 只暴露 Perfetto 配置的一部分。需要任意 Perfetto 配置、设备范围系统追踪或调试构建能力时，应使用受控测试设备上的 Perfetto 工具路径。

[`ProfilingResult`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingResult.java)定义了以下结果码：

| 结果码 | 含义 |
|---|---|
| `ERROR_NONE` | 系统生成了可用结果 |
| `ERROR_FAILED_RATE_LIMIT_SYSTEM` | 系统级配额限制 |
| `ERROR_FAILED_RATE_LIMIT_PROCESS` | 应用侧配额限制；Android 17 的服务按调用方 UID 计算用量，同一 UID 下换进程不会获得独立配额 |
| `ERROR_FAILED_PROFILING_IN_PROGRESS` | 已有 profiling 正在进行 |
| `ERROR_FAILED_EXECUTING` | 采集执行失败 |
| `ERROR_FAILED_POST_PROCESSING` | 结果后处理失败 |
| `ERROR_FAILED_NO_DISK_SPACE` | 可用磁盘空间不足 |
| `ERROR_FAILED_INVALID_REQUEST` | 请求参数无效 |
| `ERROR_UNKNOWN` | 未归入上述类型的失败 |

排查「没拿到文件」时，我们先查有没有收到回调。如果进程在采集期间退出，系统可能在应用下次注册全局监听器时补发结果。按[投递说明](https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected)，系统队列里未投递的结果最多保留 7 天。Android 17 的 `ProfilingService` 清理队列时从采集开始计时，重试次数达到上限也会丢弃结果。没收到回调时，不能假定系统一定还留着文件。

收到回调后，先看 `getErrorCode()`。按 `ProfilingResult` 的约定，失败时路径为 `null`；只有 `ERROR_NONE` 才取 `getResultFilePath()`。上传任务执行时，还要确认应用目录里的文件仍然存在。

已投递的文件另有清理规则。Android 17 的 `ProfilingManager` 启用旧文件清理后，注册全局监听器或投递单次请求的结果时都可能触发检查，删除最后修改时间距今超过 5 天的文件。停止接收回调后，清理可能也不再执行。应用仍要限制容量和保留期，服务端确认接收后[及时删除文件](https://developer.android.com/topic/performance/tracing/profiling-manager/upload-worker)。

系统 trace 会按平台规则脱敏，其他进程的 CPU 活动只合并显示在 `OtherProcesses` 中，以隐藏进程身份和具体行为；脱敏之后的文件仍要按敏感材料保管。`ProfilingManager` 的 Java heap dump 输出为 `.perfetto-java-heap-dump`，保存类、对象大小、GC roots（垃圾回收根对象）、引用链与少量框架尺寸元数据，不包含普通对象的原始字段值、字符串正文或原始数组载荷。类名与引用结构仍需访问控制和保留期限。通过 `Debug.dumpHprofData()` 等路径取得的 `.hprof` 则可能包含完整对象数据，应按最高敏感级别保管；两种格式的读取能力与隐私风险要分别评估。

**触发器和监听器的寿命不同。** 按[触发器生命周期说明](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture#trigger-lifecycle)，已登记的触发器可以跨进程重启和设备重启保留，监听器却随进程退出而消失。应用启动完成后，给全局监听器配一个后台 `Executor` 并重新注册。上次回调失败时，系统[可能尝试重新投递](https://developer.android.com/reference/android/os/ProfilingManager)，是否补齐以实际收到的结果为准。

灰度结束后，即使下次启动时不再注册，旧触发器仍可能触发采集。只登记了指定类型，就用 `removeProfilingTriggersByType()` 撤销。注册和撤销前都要去重并剔除无效类型，否则整次请求都可能被忽略。

如果曾用 `addAllProfilingTriggers()`，只移除单项还可能匹配「全部类型」。Android 17 的 [`ProfilingService.getTriggerDataObject()`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java) 会先查具体类型，查不到再查全量注册。要从全量改为部分采集，先确认哪些诊断任务还在用，统一调用 `clearProfilingTriggers()`，再按当前授权重新登记。服务不可用时，撤销调用可能直接返回。下次有运行机会时要重新核对策略，已排队的结果在上传前也要重新检查授权。

排障时分开记「触发器已登记」「系统已产生结果」「文件已上传」。API 36 起，收到结果后可用 `ProfilingResult.getTriggerType()` 对照[各触发器的契约](https://developer.android.com/reference/android/os/ProfilingTrigger)。ANR 等触发器依赖后台 trace 和可用配额；OOM 触发器的前提和它不同，核对时分开看。

Android 17 的几类触发器还有各自的限制：

- `TRIGGER_TYPE_OOM` 要求自定义 `Thread.UncaughtExceptionHandler` 继续调用默认未捕获异常处理器；截断这条调用链会使系统 OOM 触发失效。这种情况下，应用仍可通过 `requestProfiling()` 自行请求 Java heap dump，但请求仍受配额与执行条件约束。
- `TRIGGER_TYPE_ANOMALY` 若被同一 UID 下的多个包注册，系统对部分异常可能不提供产物。排查缺失结果时，要核对同 UID 的注册情况，并保留 `ProfilingResult.getTag()` 给出的异常类型信息。
- `TRIGGER_TYPE_COLD_START` 会新启动 system trace 与 stack sampling，采集到应用调用 `Activity.reportFullyDrawn()`，未调用时默认在 5 秒后停止。缓冲区满后丢弃新事件，采集开始仍可能延迟，冷启动最早阶段在结果里是否完整，要以实际采集到的内容为准。

命令回执保存经过筛选的请求参数、平台版本、结果码、脱敏后的错误摘要、结果文件 ID 和上传状态。`tag` 可能进入文件名，不要填账号或请求内容。`rate_limited` 是派生值，原始 `error_code` 要一并保存。时长和缓冲设置记为 `requested_*`，除非系统 API 明确返回实际采用值。

Perfetto 解释线程、调度、Binder、锁、I/O、渲染与 CPU 时间，App 日志解释业务状态、配置和用户操作。两类文件通过 `command_id`、`trace_session_id`、请求 ID 和单调时间窗关联，且各自保持独立的权限与保留期。


### 网络诊断命令与 traceId 协同

做网络诊断时，我们要把 DNS、连接、TLS、HTTP、CDN（内容分发网络）、网关和业务服务的记录按一次尝试关联起来。`trace_id` 可表示分布式调用，客户端还应区分逻辑请求 `request_id` 与每次重试 `attempt_id`，否则多个地址、协议或连接复用会被误合并。

24.5、26.10 说明网络质量与请求归因；这里规定诊断命令如何安全触发和回传。命令可执行以下受限动作：

- 对业务控制的诊断域名解析，回传解析耗时、IP 版本、A /AAAA（IPv6 地址）记录数量和分类错误码。DNS 服务器地址与原始结果列表通常留在端侧。
- 向固定探测端点建立 TCP / TLS 连接，回传阶段耗时、协议和错误类别；证书正文、请求 header 或 body 都留在端侧。
- 向专用 GET 或 HEAD 端点发送固定请求。HEAD 可能未被服务端支持，也可能具有不同缓存行为，因此协议要约定允许的方法与预期响应。
- 读取最近一次业务请求的脱敏摘要，回传 URL 模板 ID、请求 ID、attempt ID、状态与重试原因。
- 记录当时的网络能力快照及回调时间。网络状态会变化，快照代表的只是记录那一刻的网络。

主机名（host）、CDN 节点、代理、VPN、DNS 与 IP 可能暴露用户位置或网络环境。服务端优先接收内部端点 ID、分类结果和阶段耗时；确需原值时采用更高审批等级、短保留期和严格访问控制。


### 动态部署与远程调试的风险

诊断命令不得分发可执行代码。Android 的[动态代码加载安全指南](https://developer.android.com/privacy-and-security/risks/dynamic-code-loading)指出，从远程来源加载代码会增加代码注入与篡改风险，许多远程动态加载形式还可能违反 Google Play 政策。补日志可以通过预埋观察点、结构化配置和签名命令调整采集级别，无需下载新的 Java、DEX、native 或脚本代码。

如果产品另有经过授权的更新或补丁系统，它应作为独立安全系统设计：代码签名、版本约束、回滚保护、兼容性测试、发布审批和分发政策都不得借用诊断命令的较低权限。App 商店与设备管理政策也需要单独核对。

JDWP（Java Debug Wire Protocol，用于调试器与虚拟机通信）、远程调试和高权限脚本只适合明确登记的测试设备、企业受管设备或用户主动参与的专项会话。我们让生产账号和普通用户设备上的诊断命令保持预定义、无任意文件访问、无任意网络目标、无反射调用、无长期驻留。

### 数据自监控与质量指标

日志通道失效时，服务端天然看不到端侧未送达的数据。我们看任何"到达率"，都要先问分母来源、覆盖率和未知量；服务端已收到的记录只代表送达的那部分，全部端侧生成量要从端侧自己的计数去估。

| 指标 | 定义与边界 | 诊断价值 |
|---|---|---|
| 写入结果 | 成功、缓冲丢弃、编码失败、磁盘满等本地计数 | 定位采集与持久化问题 |
| 可对账到达率 | 只看已回传端侧计数的批次：服务端去重后收到的事件数 / 同批次端侧持久化的待传事件总数 | 另报对账覆盖范围；未回传计数的批次不计入分子或分母，不能据此推算全部设备的到达率 |
| 上传延迟 | 文件完成时间到服务端确认时间的分布 | 区分调度等待、网络传输和服务端处理 |
| 本地积压 | 分优先级的文件数、字节数与最老年龄 | 发现调度、网络、拒收或清理异常 |
| 丢弃原因 | 缓冲溢出、空间预算、TTL（存活期限，过期后清理）、隐私拦截、格式拒收等 | 判断缺失发生的阶段 |
| 命令阶段转化 | `delivered → validated → started → result_created → uploaded` | 区分送达、安全策略、执行和上传失败 |
| 隐私阻断 | 按政策版本和字段类型统计，避免记录敏感值 | 发现规则误配或业务越界 |
| 用户成本 | 分计量网络与非计量网络的上传字节、CPU 和电量样本 | 约束诊断对用户体验的影响 |

本地生成计数应足够小且独立持久化，并在主通道恢复后延迟对账。低频健康探针（health ping）是只报告通道是否还能工作的轻量请求，可以使用更小的 payload、独立优先级或独立端点。它仍可能遭遇同一网络、DNS、进程和证书故障，因此只提供额外观察面。看板要标注存活偏差：能上报健康信息的设备通常也是通道状况较好的设备。

### 隐私、合规与灰度开关

日志 SDK 要在数据进入文件前完成约束。服务端脱敏只能补救已上传的数据，本地文件、系统备份、崩溃材料或传输过程中的暴露仍然存在。

- **结构化 allowlist**：字段包含类型、最大长度、采集目的、敏感级别和保留期。自由文本只允许用于经审查的低风险内容；异常 `message`、URL 和序列化对象也按不可信输入处理。
- **分级审批**：普通状态日志、system trace、stack sample、网络诊断与 heap dump 采用不同审批级别。HPROF 可包含完整对象数据，应限制到明确授权的受控场景；`ProfilingManager` 堆图虽省略原始内容，类名、对象大小和引用关系仍需审批、访问控制与保留期限。
- **本地与服务端期限**：命令、采集开关、文件、索引和备份分别设置 TTL，并验证删除任务。用户撤回授权或政策变更时，要有停止采集与处理遗留文件的规则。
- **加密按威胁模型设计**：传输使用现代 TLS；落盘加密需定义要防护的攻击者、密钥来源、锁屏状态和轮换策略。字段最小化与访问控制不可省略，加密替代不了它们。
- **地区与主体政策**：地区、渠道、企业设备、未成年人账号和用户授权状态可能对应不同规则。端侧在执行命令前再次判断，拒绝时只回传必要的政策错误码。
- **审计最小化**：审计记录包含操作者、审批 ID、目标范围、命令摘要和结果文件 ID，不复制原始敏感内容。

Android 的[日志安全建议](https://developer.android.com/privacy-and-security/risks/log-info-disclosure)明确要求避免记录凭据和 PII（可识别个人身份的信息）。App 私有存储与受限服务端权限只能减少暴露面，仍需配合数据最小化、保留期、访问审计和删除验证。

### Xlog、Logan、Holmes 类方案的结构对比

这里我们只比较 Xlog、Logan、Holmes 代表的三类架构。选型时要针对实际采用的版本，逐项核对具体实现、许可证、安全算法、加密协议、崩溃恢复机制、服务端组件和维护状态。

如果方案用到了 native 库，光看设备的 CPU 架构还不够。核对 ABI 兼容性时，打开实际分发的 APK 和分包，找到存放该库的 [`lib/<abi>/` 目录](https://developer.android.com/ndk/guides/abis)，再看对应的 ABI 是否在目标设备的 [`Build.SUPPORTED_ABIS`](https://developer.android.com/reference/android/os/Build#SUPPORTED_ABIS) 列表里。

| 方案类型 | 主要价值 | 工程成本 | 适用条件 |
|---|---|---|---|
| 高性能本地日志 | 高频路径保留可恢复的时间线 | native / mmap、文件协议、加密和恢复较复杂 | Java/Kotlin 写入已被测量为显著成本 |
| 统一日志平台 | 按匿名主体、会话和请求组织多种证据 | 索引、权限、检索、删除与成本治理较重 | 多业务线、多日志源且排障入口分散 |
| 动态日志插桩（在预定位置插入采集逻辑） | 在已有可审查观察点上临时增加细节 | 插桩兼容性、包体、性能和误触风险较高 | 受控版本、受控对象、短期专项排查 |

较稳妥的演进顺序是：统一结构化写入 API 与隐私规则，增加私有目录持久化和幂等上传，再建设受签名保护的诊断命令。只有压测和线上指标证明现有写入路径不足时，才增加 mmap、native 库或插桩系统的复杂度。

### 实施清单

一套可上线的最小版本，我们按以下顺序推进：

1. 定义威胁模型、数据分类、丢失预算、上传时限、空间预算和删除期限。
2. 统一结构化日志 API：字段 allowlist、长度限制、敏感级别、会话 ID、请求 ID、进程与线程信息。
3. 建立每进程文件协议：记录长度、序号、schema、校验、切片状态和损坏恢复。
4. 建立持久上传任务：网络约束、退避、跨进程租约、服务端幂等、确认后删除。
5. 上线签名命令协议：期限、nonce、受众绑定、最大执行次数、审批与分阶段回执。
6. 接入 API 35+ profiling：全局监听器、完整错误码、结果路径校验、敏感级别和文件清理。
7. 建立自监控：本地持久计数、阶段转化、积压年龄、未知量、用户资源成本和隐私阻断。
8. 做故障注入，即主动制造可控失败：让进程在每个状态转换点退出，并覆盖磁盘满、文件尾损坏、锁过期、重复上传、断网、超时、服务端拒收、命令过期、签名篡改和重放。
9. 做隐私验证：字段模糊测试（用随机、超长和异常格式输入验证约束）、路径穿越测试、日志与 heap dump 人工抽检、权限审计、TTL 与删除结果核验。

完成这些基础项后，团队获得的是一条可度量、可恢复、可审计的记录通道。它减少线上问题对偶然复现的依赖，同时把系统配额、进程生命周期、网络失败和隐私风险保留为明确的限制。

## 渠道差异、ROM 能力与替代方案

标准通道不可用时，我们要按应用商店、系统权限、后台限制和厂商服务逐项降级，替代方案仍要保持同一套事件定义。

### 非 Play 分发的观测缺口

[Android Vitals](https://support.google.com/googleplay/android-developer/answer/9844486?hl=en) 的数据来自选择共享使用情况与诊断信息的部分用户和设备。官方说明明确排除未通过 Google Play 安装的应用版本，以及未通过认证的设备型号。

APK 是 Android 应用安装包。同一个 APK 即使同时发布到 Play 与其他市场，Vitals 看到的仍只是 Play 安装的那部分，非 Play 安装产生的问题要靠自己的通道补上。

这里我们说的 ROM，指设备厂商基于 Android 定制的系统构建，沿用的是行业叫法，与"只读存储器"的硬件含义是两回事。渠道则指应用的分发来源或构建变体，例如 Google Play、厂商市场或企业分发。渠道字段适合分组，单独使用时说明不了性能原因。

国内 ROM 仍可能提供诊断能力，应用市场也可能有自己的质量报表，只是二者的覆盖条件与 Vitals 各有前提，我们比较时先看清各自的前提。可靠的做法是把平台公共 API、应用自身事件与服务端统计组成可审计的数据路径，再把厂商和渠道作为分析维度。

APM 是 Application Performance Monitoring 的缩写，指持续采集应用性能与稳定性信号的一类系统；厂商控制台、应用市场报表和第三方 APM 都可以补充自建数据，而确认具体版本、场景和采集质量，靠的还是应用侧自己的记录。

### 端云数据路径

数据路径上，我们仍要把非 Play 场景的指标、崩溃事件和 trace 分开处理：指标是可聚合的数值，崩溃事件描述一次离散故障，trace 保存一段时间内的细粒度事件与时间戳。三者体积、采样方式、隐私风险和服务端查询方式各不相同，塞进同一种日志，容量与上传限额很容易失控。

三类采集各有schema与预算，先经过有界持久队列，再机会式批量上传；服务端按类型分库，并关联准确构建与符号文件。

<!-- gracker-diagram: a288-12-separate-telemetry-streams-and-ack -->
![非 Play 端云数据路径：分类型采集与持久 ACK](../../assets/diagrams/ch26/a288-12-separate-telemetry-streams-and-ack.png)

图：没有收到事件与指标值为零分开；进程可能在回传前退出，本地状态需跨进程恢复。

"机会式"表示满足网络、电量和调度条件时才尝试上传，不承诺精确执行时刻。进程也可能在上传前结束，因此本地队列要限制容量与保存期限，写入要能抵抗进程中断；收到服务端确认后再删除对应批次。

服务端这边，我们要把"没有收到事件"和"指标值为零"分开。前者可能表示进程、调度、网络或队列出了问题；若把两种情况合并，后台限制较强的设备会从统计中消失。

每条事件至少需要以下几组字段：

| 字段组 | 建议内容 | 用途与边界 |
|---|---|---|
| 事件身份 | schema 版本、事件 ID、会话 ID、事件类型 | 会话 ID 不应包含账号或设备标识 |
| 时间 | wall clock、elapsed realtime、进程启动时刻 | wall clock 便于服务端对齐；单调时钟用于进程内耗时 |
| 应用构建 | versionCode、versionName、构建 ID、签名证书摘要、base/split 摘要 | 摘要用于确认是否为同一产物，不上传证书原文 |
| 分发 | 应用内声明的渠道、installing package、initiating package | 安装来源可能为空或发生变化，不能代替构建渠道 |
| 平台 | API、release、安全补丁、构建增量、fingerprint 的受控表示 | fingerprint 基数很高，应按隐私策略归一化或哈希 |
| 硬件群组 | manufacturer、model、device、ABI、page size、低内存设备标记 | 用于群组统计，不应拼成持久用户身份 |
| 运行状态 | 前后台、进程 importance、省电、热状态、刷新率、后台限制、standby bucket | 状态必须和被测事件尽量同时记录 |
| 采集质量 | collector 版本、采样原因、丢弃计数、队列年龄、上传重试状态 | 用于判断缺数和采集器自身回归 |

时间字段的分工是：wall clock 是可能被用户或网络校时调整的日历时间，便于服务端按日期归并。elapsed realtime 从设备启动起单调递增，适合计算同一设备、同一次开机区间内的耗时；跨重启须另存开机区间标识。跨设备比较前，仍要先转换到共同时间基准。

进程 importance 由 `ActivityManager` 分类，例如是否承载前台界面或用户可感知工作；它会随组件生命周期变化，所以记录时要保留原始常量和 API 版本。

表里的构建字段和采集字段需要再解释一下。构建 ID 与证书、APK 摘要用来回答“事件对应哪份产物”。摘要是原数据经过散列函数得到的固定长度值，可用于一致性比较，散列只是摘要，隐私风险仍要另行处理。

把 [`Build.FINGERPRINT`](https://developer.android.com/reference/android/os/Build#FINGERPRINT) 当作不透明的系统构建标识，别拆字符串推断产品或版本，分组时直接用对应的公开字段。即使只保存指纹的散列值，也可能把样本切成很小的群组，服务端仍要设最小样本门槛。

collector 则是执行采集的客户端模块；把它的版本、丢弃计数和队列年龄记下来，我们才能区分业务指标的变化与采集器自身的回归。

ANR 是 Application Not Responding（应用无响应），表示主线程等关键响应路径在系统规定时间内没有完成。Native 崩溃指 C/C++ 等本地代码触发的进程故障。

API 30 起，`getInstallerPackageName()` 已弃用，改用 [`PackageManager.getInstallSourceInfo()`](https://developer.android.com/reference/android/content/pm/PackageManager#getInstallSourceInfo(java.lang.String))。查不到目标包时可能抛出 `NameNotFoundException`。查询成功后，[`InstallSourceInfo`](https://developer.android.com/reference/android/content/pm/InstallSourceInfo) 里的字段仍可能为空。

- `installingPackageName` 是当前登记的安装器名称，可以更改。通过 adb 安装时，这个字段可能为空。
- `initiatingPackageName` 指请求安装或更新的包，不随登记的安装器改名而改变。发起方已卸载时，只有非即时应用查询自身安装信息，才可能拿到发起方信息。
- `originatingPackageName` 由发起方提供，框架不验证。调用方没有 `INSTALL_PACKAGES` 权限时，这个字段返回 `null`。

应用还应保留编译或分包阶段写入的明确渠道字段。平台字段与自有渠道不一致时记录差异，并把结果标为待解释，"用户来自哪个市场"这个问题等差异解释清楚再回答。

### 采集公共能力快照

Kotlin 示例用于在 Android 12 至 Android 17 上读取当前应用可见的公共信号，读取范围限于公开 API，设备标识和隐藏 API 都在范围之外。

```kotlin
import android.app.ActivityManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.os.Build
import android.os.PowerManager
import android.os.SystemClock
import android.system.Os
import android.system.OsConstants

data class Readout<T>(val value: T?, val error: String? = null)

fun <T> observe(read: () -> T): Readout<T> = try {
    Readout(read())
} catch (e: Exception) {
    Readout(null, e.javaClass.simpleName)
}

fun <T, R> Readout<T>.mapRead(read: (T) -> R): Readout<R> =
    if (error != null) Readout(null, error)
    else observe { read(requireNotNull(value)) }

data class RuntimeCapabilitySnapshot(
    val readStartedElapsedMillis: Long,
    val readFinishedElapsedMillis: Long,
    val sdkInt: Int,
    val release: String,
    val securityPatch: String,
    val manufacturer: String,
    val model: String,
    val supportedAbis: List<String>,
    val pageSizeBytes: Readout<Long>,
    val lowRamDevice: Readout<Boolean>,
    val backgroundRestricted: Readout<Boolean>,
    val standbyBucket: Readout<Int>,
    val powerSaveMode: Readout<Boolean>,
    val thermalStatus: Readout<Int>,
    val ignoringBatteryOptimizations: Readout<Boolean>,
    val installingPackage: Readout<String?>,
    val initiatingPackage: Readout<String?>
)

fun readRuntimeCapabilitySnapshot(context: Context): RuntimeCapabilitySnapshot {
    val started = SystemClock.elapsedRealtime()
    val am = observe { requireNotNull(context.getSystemService(ActivityManager::class.java)) }
    val usage = observe { requireNotNull(context.getSystemService(UsageStatsManager::class.java)) }
    val power = observe { requireNotNull(context.getSystemService(PowerManager::class.java)) }
    val source = observe {
        context.packageManager.getInstallSourceInfo(context.packageName)
    }
    val pageSize = observe {
        Os.sysconf(OsConstants._SC_PAGESIZE).also { check(it > 0) }
    }
    val lowRam = am.mapRead { it.isLowRamDevice }
    val restricted = am.mapRead { it.isBackgroundRestricted }
    val bucket = usage.mapRead { it.appStandbyBucket }
    val powerSave = power.mapRead { it.isPowerSaveMode }
    val thermal = power.mapRead { it.currentThermalStatus }
    val exempt = power.mapRead { it.isIgnoringBatteryOptimizations(context.packageName) }
    val installing = source.mapRead { it.installingPackageName }
    val initiating = source.mapRead { it.initiatingPackageName }
    return RuntimeCapabilitySnapshot(
        readStartedElapsedMillis = started,
        readFinishedElapsedMillis = SystemClock.elapsedRealtime(),
        sdkInt = Build.VERSION.SDK_INT,
        release = Build.VERSION.RELEASE,
        securityPatch = Build.VERSION.SECURITY_PATCH,
        manufacturer = Build.MANUFACTURER,
        model = Build.MODEL,
        supportedAbis = Build.SUPPORTED_ABIS.toList(),
        pageSizeBytes = pageSize,
        lowRamDevice = lowRam,
        backgroundRestricted = restricted,
        standbyBucket = bucket,
        powerSaveMode = powerSave,
        thermalStatus = thermal,
        ignoringBatteryOptimizations = exempt,
        installingPackage = installing,
        initiatingPackage = initiating
    )
}
```

我们让示例保留同次开机内的读取开始/结束时间，表示一个观测窗口，它只说明这几个服务状态在这段时间内被读到过，并不声称它们原子一致。每个 `Readout` 的 `error != null` 表示读取失败；`error == null && value == null` 可表示安装来源正常不可得。异常只记类别，不直接上传异常消息；不要捕获并吞掉 `Error`。省电、热状态、standby bucket 和后台限制会变化，首次启动快照解释不了几天后的任务延迟。

standby bucket（应用待机分组）是系统按近期使用情况给应用划分的活跃程度类别，并据此调整后台资源；热状态则是 `PowerManager` 报告的设备热压力等级。存储这些整数值时还要记录 API 与采集器版本，服务端按对应版本的常量解释；读取失败或值不可用时写"未知"，零留给实际取值。

示例只查询当前包，因此 `getAppStandbyBucket()` 不需要 `PACKAGE_USAGE_STATS`。注意 `Readout` 只能记录抛到应用这一层的异常。Android 17 的 `UsageStatsManager` 捕获 `RemoteException` 后会返回 `STANDBY_BUCKET_ACTIVE`。所以即使 `error == null`，一个 `ACTIVE` 也可能只是那次远程调用失败的返回值，待机限制还要另行核对。服务端归并 `Build.MANUFACTURER` 与 `Build.MODEL` 的别名时，还要限制原始值的保存期限和访问范围。


[`ActivityManager.isBackgroundRestricted()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java) 的文档给出了明确语义。返回 `true` 时，系统至少会阻止作业和闹钟执行，并在应用不处于前台时阻止其启动前台服务；这项用户施加的限制在充电时仍然有效。该值只能证明系统报告了限制状态，具体设置页面、策略模块或厂商组件，要另外排查。

[`UsageStatsManager.getAppStandbyBucket()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/usage/UsageStatsManager.java) 读到的是当前分组。要查任务等待期间分组有没有变过，用 `queryEventsForSelf()` 按墙钟时间查 `STANDBY_BUCKET_CHANGED` 事件，再对照入队和启动时间。不要直接传 `elapsedRealtime()`。API 30 起，[文档](https://developer.android.com/reference/android/app/usage/UsageStatsManager) 提醒用户尚未解锁时查询可能返回 `null`；Android 17 的封装还会把空返回或远程调用异常转成空结果。没查到事件时，分组有没有变过就留作未知。

`isIgnoringBatteryOptimizations()` 只说明应用当前是否在电池优化豁免名单中。普通应用改善统计完整度，要靠自己的调度与上传设计；诱导用户豁免并不合适，豁免本身也换不来后台常驻承诺。

### 进程退出：用 ApplicationExitInfo 记录事实

Android 11 / API 30 引入 `ApplicationExitInfo`。

[`ApplicationExitInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java) 定义了退出原因、状态码、进程重要性、时间戳、PSS、RSS、描述和可选 trace 流。

`getHistoricalProcessExitReasons()` 按从新到旧的顺序返回系统仍保留的记录。传入本包名时，如果应用曾通过 `BIND_EXTERNAL_SERVICE` 绑定外部服务，结果还可能包含外部服务进程。先核对进程名和 UID，再归因。`description` 可能为空，格式在设备和版本间也不稳定，只供人阅读，不要用它解析原因码或直接上传原文。

我们让示例重扫系统仍保留的受限历史窗口，先过滤已经落盘或 ACK 的记录，再按调用方的批量上限选取最旧未处理项。它复用上文 `Readout` 和 `observe`，应在受控后台执行器上调用。

```kotlin
import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import java.io.ByteArrayOutputStream
import java.io.DataOutputStream
import java.security.MessageDigest

data class ExitRecord(
    val key: String,
    val timestampMillis: Long,
    val pid: Int,
    val realUid: Int,
    val packageUid: Int,
    val processName: String?,
    val reason: Int,
    val status: Int,
    val importance: Int,
    val pssKilobytes: Long,
    val rssKilobytes: Long,
    val description: String?
)

fun exitRecordKey(info: ApplicationExitInfo): String {
    val bytes = ByteArrayOutputStream()
    DataOutputStream(bytes).use { out ->
        out.writeInt(1) // 本地身份编码版本
        out.writeLong(info.timestamp)
        out.writeInt(info.pid)
        out.writeInt(info.realUid)
        out.writeInt(info.packageUid)
        out.writeInt(info.reason)
        out.writeInt(info.status)
        val name = info.processName?.toByteArray(Charsets.UTF_8)
        out.writeInt(name?.size ?: -1) // null 与空串不同
        if (name != null) out.write(name)
    }
    return MessageDigest.getInstance("SHA-256")
        .digest(bytes.toByteArray())
        .joinToString("") { "%02x".format(it.toInt() and 0xff) }
}

// 使用上文 Readout / observe；查询失败与成功但无记录分开表示。
fun readUnseenExitRecords(
    context: Context,
    batchLimit: Int,
    isPersistedOrAcked: (String) -> Boolean
): Readout<List<ExitRecord>> {
    require(batchLimit > 0)
    return observe {
        val am = requireNotNull(context.getSystemService(ActivityManager::class.java))
        // maxNum=0 返回系统当前仍保留的全部记录，并非无限历史。
        // 最旧记录先入队，避免最新的已处理记录反复占满查询上限。
        am.getHistoricalProcessExitReasons(context.packageName, 0, 0)
            .asReversed().asSequence()
            .map { info ->
                ExitRecord(
                    key = exitRecordKey(info),
                    timestampMillis = info.timestamp,
                    pid = info.pid,
                    realUid = info.realUid,
                    packageUid = info.packageUid,
                    processName = info.processName,
                    reason = info.reason,
                    status = info.status,
                    importance = info.importance,
                    pssKilobytes = info.pss,
                    rssKilobytes = info.rss,
                    description = info.description
                )
            }
            .distinctBy { it.key }
            .filterNot { isPersistedOrAcked(it.key) }
            .take(batchLimit).toList()
    }
}
```

示例把 trace 内容留给独立采样流程，因为 trace 的体积、I/O、脱敏和保存策略要由它控制。ANR 进程若恢复后因其他原因退出，记录里仍可能带有较早的 ANR trace。

从 API 31 开始，Native 崩溃还可能提供 protobuf 格式的 tombstone。tombstone 是系统保存的 Native 崩溃诊断记录，protobuf 是 Protocol Buffers 的二进制编码格式。先用 `reason` 判断本次退出原因，再核对附件格式。读取 `getTraceInputStream()` 时，把返回 `null` 和抛出 `IOException` 分开记。系统的全局环形缓冲区可能已被其他应用的新记录覆盖；即使读不到附件，也要保留这条退出记录。

示例按固定顺序写入版本和数值字段，进程名先写字节长度，再写内容，最后取 SHA-256 作为本地去重键。不同退出记录如果这些字段恰好相同，仍可能被合并。存储层的唯一约束只负责挡住同一个键重复入库；它对应的是否唯一一次退出、匿名化是否到位，都要另外处理。

应用下次获得运行机会时尽早重扫。`isPersistedOrAcked` 查询已落盘待上传或已确认的键。调用方把记录和键原子提交，收到服务端确认后再更新状态，并保留重复或冲突计数。不要只记最大时间戳。系统历史窗口一旦覆盖旧记录，重扫也找不回来。

PSS 是 proportional set size（比例集大小），会把共享内存页按共享进程数折算后计入；RSS 是 resident set size（常驻集大小），统计当前驻留在物理内存中的页面，共享页会在每个进程的 RSS 中出现。`pss` 与 `rss` 的单位均为 kB，字段保存的是系统最近一次采样值，可能早于退出时刻；系统没有样本时还会返回零。两者适合辅助分组；要把一次退出归因到内存，还需要其他记录支持。

<!-- gracker-diagram: a288-14-exit-history-dedup-before-batch-limit -->
![退出历史：先重扫与去重，再限制持久入队批次](../../assets/diagrams/ch26/a288-14-exit-history-dedup-before-batch-limit.png)

图：如果只查最近 `batchLimit` 条再过滤已处理项，可能漏掉窗口里的旧记录。示例生成的去重键可能合并不同记录，不能当作平台事件 ID。

解释退出原因时，有几处容易读错的地方：

- `REASON_CRASH`、`REASON_CRASH_NATIVE`、`REASON_ANR`、`REASON_USER_REQUESTED`、`REASON_PACKAGE_UPDATED` 等是平台给出的分类，可作为直接信号；
- `REASON_USER_REQUESTED` 覆盖多种用户发起的停止动作，原因码本身区分不了"设置中的强行停止"和"从最近任务移除"等具体入口；Android 14 / API 34 之前，应用更新或组件状态变化也可能使用这个原因码。API 34 起才分别提供 `REASON_PACKAGE_UPDATED` 与 `REASON_PACKAGE_STATE_CHANGE`，因此旧版本记录要归因到用户主动停止，`REASON_USER_REQUESTED` 一个原因码还不够；
- 部分设备不支持可靠报告 `REASON_LOW_MEMORY`。先查 `ActivityManager.isLowMemoryKillReportSupported()`。不支持时，低内存终止可能只表现为 `REASON_SIGNALED` 与 `SIGKILL`；
- API 33 起，`REASON_FREEZER` 表示进程被系统的应用冻结机制终止。它指明的只是系统机制，要归到某个具体的厂商后台管理功能，还需要其他记录；
- `REASON_UNKNOWN` 或一般的 `REASON_SIGNALED` 信息不足，"被安全中心杀死"这类标记要另有依据；
- subreason 是比公开 reason 更细的原因码，在平台源码中属于隐藏信息，普通应用的依赖面只放在公开 reason 上。

可以用 `ActivityManager.setProcessStateSummary()` 写入少量、无敏感信息的当前业务阶段，帮助下一次启动解释退出发生前的应用状态。参数最多 128 字节；系统可能限制调用频率，调用过多还可能抛出 `RuntimeException`。这份数据适合版本化的稳定枚举，内容限于业务阶段：UI 恢复用不上它，URL、搜索词、账号和自由文本也都不放进来。

### 缺失数据也要有语义

APM 事件中断只说明服务端没有继续收到数据。以下情况都可能产生相似表象：

- 进程正常或异常退出；
- 作业尚未获得运行机会，或者约束未满足；
- 网络不可用、服务器拒绝请求或本地队列已满；
- 用户关闭后台运行、撤回采集同意或清除应用数据；
- 用户强行停止应用。处于停止状态时，别指望原有的作业或闹钟唤醒应用。按 [Android 15 的停止状态规则](https://developer.android.com/about/versions/15/behavior-changes-all#enhanced-stop-states)，用户直接启动或通过分享面板等入口主动交互，都可能解除这一状态。Android 15 起，进入停止状态还会取消所有 `PendingIntent`，解除后可在收到 `ACTION_BOOT_COMPLETED` 时按需重新注册；
- 应用被卸载，此后不会再有"下次启动"上传退出记录。

因此，我们在服务端把会话结束、最近一次成功上传时刻、队列年龄和下一次启动时的退出补记放在一起看。若一直没有下次启动，应用进程也就没有机会自行说明原因；周期性心跳同样受进程、调度和网络条件约束，改变不了这一点。

以下 A—D 分级是本文采用的工程约定，Android API 没有定义这套等级。时间相关或群组相关只表示两个现象一起变化；要说明因果关系，还需要控制其他条件、重复实验，并找到符合 API 契约的作用机制。

| 等级 | 含义 | 可写出的结论 |
|---|---|---|
| A：平台直接信号 | 公共 API、系统回调、退出记录或明确异常 | “系统报告后台受限”“退出原因为 ANR” |
| B：时间相关 | 状态变化与问题在同一时间窗出现 | “问题与进入省电状态同时出现” |
| C：群组相关 | 某机型、版本或渠道的比率显著不同 | “该群组异常率较高，待对照实验” |
| D：用户描述 | 截图、客服反馈或复现叙述 | “用户报告开启某设置后恢复” |

A 级证据可以按字段原义陈述平台报告的事实，扩写则以公共 API 提供的细节为限。B、C、D 级证据用于提出和筛选假设，改写成"该厂商会执行某策略"就越界了。


### 后台任务与前台服务怎么记录

`JobScheduler` 是 Android 平台的作业调度服务，WorkManager 是 Jetpack 提供的可延后后台工作调度库。enqueue（入队）指把任务及其约束交给调度器等待执行；worker 是 WorkManager 中实际运行任务逻辑的组件。两套接口都不承诺精确启动时刻。我们观察一项后台任务时，至少记录：

- enqueue、计划条件和唯一工作名称；
- 系统契约允许的最早运行条件，不写自行计算的"应当启动"时刻；
- worker 实际开始、结束、重试次数和输出状态；
- 当时的网络、充电、存储、standby bucket、后台限制与省电状态；
- WorkManager 或 JobScheduler 提供的停止原因：API 31 起可在 `onStopJob()` 中读取 `JobParameters.getStopReason()`，用于诊断，不要让关键业务决策依赖这组可能扩展的原因码；
- 前台服务启动请求、异常类型、`onStartCommand()` 和 `onDestroy()` 时刻。

一个任务晚于业务期望启动，可能仍符合 API 契约。只有在同一应用构建、相同约束和受控设备设置下做对照实验，才能判断某个系统版本是否引入了额外差异。固定延迟值只按观测结果记录，某个 ROM 的默认规则以对照实验结论为准。

从 API 34 起，作业迟迟不启动时，趁它还在等待就查 [`JobScheduler` 的等待原因](https://developer.android.com/reference/android/app/job/JobScheduler)。先核对 `jobId` 和命名空间。比如上传任务用 `forNamespace("upload")` 返回的调度器入队，查询时也要用这个命名空间。在默认命名空间里查同一个 `jobId`，可能查不到，也可能查到另一个作业。

- API 34、35：`getPendingJobReason(jobId)` 只返回一个原因。即使看到网络条件未满足，也不能排除作业还在等充电。
- API 36 起：优先用 `getPendingJobReasons(jobId)` 看当前有哪些限制。想知道限制何时变化，再查 `getPendingJobReasonsHistory(jobId)`。[历史记录的时间戳](https://developer.android.com/reference/android/app/job/PendingJobReasonsInfo) 是自 Unix 纪元起的毫秒数，不能直接和 `elapsedRealtime()` 相减。历史长度有限，记录间隔不固定，设备重启后不保留。
- API 37：`getPendingJobReasonStats(jobId)` 按原因汇总等待时长。网络和充电条件同时不满足的那段时间会计入两项，直接相加会重复计算。设备重启、作业成功完成或取消后，统计都会清空。

同一个作业可能在两次查询之间结束。Android 17 的 [`JobSchedulerService`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/job/JobSchedulerService.java) 找不到作业时，查当前原因会返回 `PENDING_JOB_REASON_INVALID_JOB_ID`，查历史或统计则会抛出 `IllegalArgumentException`。如果返回 `PENDING_JOB_REASON_EXECUTING`，说明作业已经在运行。拿上传任务来说，这时该查文件读取和网络请求进度了。

统计表为空就能断定作业从没等过吗？作业可能确实立刻就运行了，但 Android 17 的 [`JobSchedulerImpl`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/framework/java/android/app/JobSchedulerImpl.java) 捕获 `RemoteException` 后，查统计也会返回空表，查历史会返回空列表，查当前原因则返回 `PENDING_JOB_REASON_UNDEFINED`。这时我们还得对照入队和实际开始时间，不能直接把等待时长填成零。

前台服务（FGS）用于执行用户可感知的工作，并按平台规则关联通知。排查[后台启动限制](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)时，同时记录系统版本、`targetSdk`、服务类型和当时的前后台状态。Android 12 起，目标 API 31 及以上的应用从后台启动前台服务，不满足豁免条件时会抛出 `ForegroundServiceStartNotAllowedException`。Android 14 起，目标 API 34 及以上的应用还要在创建服务时通过权限检查。即使允许后台启动，也可能因为相机、麦克风等「仅在使用期间」权限当时不可用而抛出 `SecurityException`。两种异常分开统计，厂商日志只作为实验室取证的补充。

### ADPF：能力协商与效果验证

ADPF 是 Android Dynamic Performance Framework，中文可理解为 Android 动态性能框架。它允许应用描述工作负载和性能目标，由系统结合热状态、功耗与硬件能力做调度决策。

Android 12 / API 31 起，应用可以通过 [`PerformanceHintManager`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PerformanceHintManager.java) 创建性能提示会话。

hint session（性能提示会话）把一组应用线程、目标工作时长和后续实际工作时长关联起来。SoC 是 system-on-chip（片上系统），即集成 CPU、GPU 等部件的主芯片。

`createHintSession()` 在设备不支持 hint session 或线程不属于调用应用等情况下可以返回 `null`；空线程列表、非正目标时长等错误参数会抛出 `IllegalArgumentException`。应用应按服务和 session 的实际结果协商能力，支持与否以每次调用的返回值为准。

一次可分析的 hint session，我们记录这些字段：

- manager 是否可取得、session 是否创建成功和失败类型；
- 目标工作时长及每次上报的实际工作时长：前者表示应用希望在多久内完成，后者表示一次工作已经花费多久；
- 参与线程集合变更；
- session 对应的渲染或计算阶段；
- 同场景下的帧、CPU time、热状态、功耗代理指标和质量级别。

ADPF 是向系统表达负载意图的控制接口，API 返回值只说明能力与请求结果。体验是否改善，要用帧耗时、任务时长、热状态和功耗代理指标验证。若该能力不可用，应用应回到自身已有的质量分级、工作量控制和线程模型，继续记录结果；CPU 频率交给系统调度，提升线程优先级可以是局部手段，通用替代方案仍是上面这三样。


### ProfilingManager 的请求与结果

[`ProfilingManager`](https://developer.android.com/reference/android/os/ProfilingManager) 从 Android 15 / API 35 开始提供面向应用的性能采样请求。profile 在这里指一份用于定位性能问题的采样产物，四种类型各自回答不同问题：

- system trace 记录进程、线程、调度、CPU 运行和系统或应用事件的时间关系，适合分析延迟与卡顿；
- Java heap dump 保存某一时刻 Java 堆的类型、对象大小与引用图，适合查找重复对象和内存泄漏。`ProfilingManager` 的这类产物省略字符串正文等原始对象内容，不用于读取 token 或业务文本；
- heap profile 在发生内存分配时抽样并关联调用位置，适合观察分配热点和内存抖动；
- stack sampling 按固定频率抽取正在 CPU 上运行的调用栈，适合定位 CPU 热点和代码执行路径。

系统 trace、heap profile 和 stack sampling 从发出请求到实际开始采集可能有延迟。查启动卡顿时，先看录制窗口有没有覆盖目标阶段。再看主线程没运行的那段时间，`OtherProcesses` 轨道上是否有大量 CPU 活动。这条轨道合并了其他进程的活动，可以帮助判断设备负载；要点名某个应用抢占了 CPU，还得另找记录。

Android 16 / API 36 增加 `ProfilingTrigger`。Android 17 / API 37 又增加异常行为、应用兼容问题、冷启动、因 CPU 使用过多而终止及 OOM 等触发类型。OOM 是 Out of Memory，指内存不足异常。

具体常量见 [`ProfilingTrigger`](https://developer.android.com/reference/android/os/ProfilingTrigger) 和 [Android 17 功能说明](https://developer.android.com/about/versions/17/features)。例如 `TRIGGER_TYPE_ANR` 表示系统已经识别到 ANR，进程是否因此退出则是另一回事。要判断进程后来是否退出、为什么退出，再查 `ApplicationExitInfo`。

系统触发的结果只投递给 `registerForAllProfilingResults()` 注册的全局 listener。它按 UID 生效；UID 是系统为应用分配的 Linux 用户标识。系统触发同样可能受限而没有产物，进程在采集期间被杀后，系统也可能在应用重新注册全局 listener 时尝试再次投递。

遇到「请求没有结果」，我们先核对设备版本和系统服务，再查调用时的异常。调用正常返回但一直没收到回调，才记为超时、原因未知。按请求类型和时刻核对监听器注册、进程退出和后台录制窗口，再到目标设备复现。已经拿到结果码的请求，按结果码分类；文件上传失败单独统计。

API 35 以下没有 ProfilingManager，可使用适合该版本的公共指标、Android Studio、Perfetto 或 Simpleperf 完成实验室诊断。Perfetto 用于记录和查询系统 trace，Simpleperf 用于采样 CPU 性能数据。

读取受保护的 ftrace 内核跟踪节点，或通过 hook 拦截平台私有实现，都不适合作为线上降级方案。hook 在这里指替换或截获函数调用的非公开做法。profile 的查询与脱敏规则可参考官方的 [ProfilingManager profile 查询说明](https://developer.android.com/topic/performance/tracing/profiling-manager/querying-profiles)。

### 帧、CPU 与系统状态

`FrameMetrics` 提供窗口帧各阶段的耗时字段，AndroidX JankStats 在兼容不同 Android 版本的同时标记卡顿帧，`Choreographer` 则按显示垂直同步节奏安排应用回调。我们用这三者和应用内 trace，看到的都只是各自覆盖的事件，厂商策略的原因要另行取证。

进入省电、热限制或刷新率切换后，帧节奏和预算可能变化，所以事件旁边要记录显示模式、刷新率、热状态和省电状态。不同机型上采到的帧耗时有差异，先核对这些条件和采集方式。仅凭这组差异，推断不出厂商修改了 `FrameMetrics` 的计时精度。

CPU time 表示进程或线程实际占用处理器运行的累计时间。`ProcessCpuTracker` 属于 framework 内部实现，第三方应用没有受支持的公共 API 契约。线上应用可使用：

- `Process.getElapsedCpuTime()` 读取本进程累计占用 CPU 的毫秒数；
- 节点可读时，从 `/proc/self/stat` 看进程，从 `/proc/self/task/<tid>/stat` 看线程。`/proc` 是内核动态提供的伪文件系统。要算一段时间内用了多少 CPU，把同一进程或线程两次采样之间 [`utime` 和 `stime`](https://man7.org/linux/man-pages/man5/proc_pid_stat.5.html) 的增量相加，再除以 `Os.sysconf(OsConstants._SC_CLK_TCK)` 返回的每秒时钟滴答数，得到 CPU 秒数；
- ProfilingManager、Perfetto 或 Simpleperf 在各自允许的环境中做采样分析。

`/proc` 可见性、字段解析和采样开销应按 [26.13 heapprofd、procfs CPU 与 Page Fault 分析](13-heapprofd-procfs-page-fault.md) 一文的约束处理。某个节点不可读时记录能力缺失，权限范围和其他进程都保持原样。

### 渠道性能比较如何避免误判

渠道通常和厂商、型号、地区、系统版本、应用产物、ABI、签名、安装时间及用户群一起变化。与渠道同时变化、又会影响性能结果的因素称为混杂因素。我们直接比较"渠道 A 平均启动时长"和"渠道 B 平均启动时长"，很容易把设备结构差异误写成安装市场影响。

实验室比较应满足这些条件：

- 使用同一源码和等价构建参数，记录 base APK、split APK、签名与 Native 库摘要。split APK 是按 ABI、语言或功能等条件拆出的安装分包；
- 明确安装方式、首次安装或覆盖安装、应用数据状态和编译状态；
- 在相同设备与系统镜像上交叉安装，重复冷启动和热启动；
- 记录 ABI、page size、存储余量、温度、充电状态和网络条件。ABI 是应用二进制与处理器约定的接口，page size 是系统管理虚拟内存的基本页大小；
- 把安装完成到首次启动的系统日志作为辅助记录。

线上分析则按应用版本、产物摘要、API、厂商、型号、系统构建、ABI、page size、地区、安装来源和明确渠道分层，并报告样本量、分位数和置信区间。置信区间给出统计估计在既定假设下的不确定范围，样本偏差仍要另行控制。

跨群组比较时，可用匹配让两组样本在已知特征上更接近，或用回归模型估计并控制这些特征的影响。没有记录或建模不了的那些差异属于未观测混杂，结论中要明确保留这一限制。

dexopt 是 Android 对 dex 字节码进行校验、优化或编译的一组处理。启动快慢都只是线索，单凭它判断不了商店有没有执行 dexopt、市场有没有做预优化；我们要验证编译因素，就得在受控设备上检查 package 编译状态、安装会话和用于编译决策的运行时 profile，并保持 APK 与数据状态一致。


### 厂商安全中心与用户引导

"加入白名单"的引导按条件触发，所有用户第一次启动时统一走一遍并不合适。触发条件可以这样定：

1. 公共 API 已显示后台受限，或多次任务记录显示约束满足后仍未运行；
2. 该功能依赖及时后台执行，延迟会给用户带来可解释的影响；
3. 当前机型和系统版本的页面路径经过验证；
4. UI 说明用户将改变什么设置、可能增加什么耗电，以及如何恢复。

Intent 是 Android 用于描述要执行的操作及目标数据的消息对象。设置页面和厂商说明会变化，应用应使用当前官方文档和受支持的 Intent；打开失败时停留在系统通用设置。安全中心只通过受支持的 Intent 进入，监控所需的权限也以功能实际用到的为限。

"白名单"是用户和厂商文档中常见的统称，各设备上的实际开关可能分别控制电池优化、后台启动或任务清理，没有统一公共 API 语义。

所谓"厂商行为库"应保存记录，传闻留在结论之外。每条记录至少包含机型、系统构建、应用构建、复现步骤、观察信号、对照组、证据等级和失效日期。系统升级后重新验证，旧 ROM 的结论到失效日期为止。

### 自建与第三方 APM 的选型

产品名单、套餐和厂商支持会变化，静态营销对照表维护不住。选型时，我们用同一组样例事件和目标设备验证以下项目：

| 维度 | 需要验证的问题 |
|---|---|
| 信号覆盖 | Java/Native 崩溃、ANR、ApplicationExitInfo、启动、帧、网络、trace 分别如何采集 |
| 符号化 | R8 mapping、native symbol、build ID、split 和动态特性如何对应 |
| 离线能力 | 队列容量、过期、断点续传、进程中断后的写入一致性 |
| 采集开销 | 不同事件密度下的 CPU、内存、I/O、包体和网络变化 |
| 数据质量 | 采样率、丢弃计数、重复事件、时钟和 schema 升级是否可见 |
| 隐私与安全 | 同意、字段脱敏、传输与存储加密、数据驻留、删除和访问审计 |
| 数据控制 | 原始数据能否导出、保存周期、查询接口、SDK 与后端是否可替换 |
| 运维 | 限流、告警、符号上传、版本回滚和 SDK 自身故障如何处理 |

符号化是把混淆后的类名或机器地址还原为可定位的源码位置。R8 mapping 用于还原 Java/Kotlin 混淆名称，Native symbol 用于解析 Native 地址，build ID 则把崩溃事件与生成该二进制的符号文件对应起来；三者都必须和具体构建严格配对。动态特性指按需交付的 dynamic feature 模块，也需要登记所属分包与构建标识。

Tinker 是热修复框架，职责是下发代码补丁，与持续采集和分析性能信号的 APM 范围不同。厂商控制台或应用市场若提供性能报告，也要确认它覆盖哪些安装、设备和采样人群，再决定它能否补充自建数据。

### 排障顺序

遇到"某渠道、某 ROM 数据少或性能差"时，我们按以下顺序推进：

1. 核对事件 schema、采样、限流、队列和服务端接收，排除采集器回归。
2. 核对应用构建、签名、split、ABI、安装来源和明确渠道，确认比较对象。
3. 查看后台限制、standby bucket、省电、热状态、网络与任务生命周期。
4. API 30 及以上的设备，在应用下次启动时补记 `ApplicationExitInfo`。没有退出记录时保留「原因未知」。
5. 按机型、系统构建和应用版本分群，检查样本量与置信区间。
6. 用同一设备、同一产物和受控状态复现，并保存系统 trace 或 profiler 记录。
7. 只有在直接记录支持时，才形成厂商或系统版本级结论，并设置复验日期。

我们按这套顺序走，每个判断都要能回到记录、API 契约或可重复实验。非 Play 可观测性的难点在于明确数据覆盖范围，以及每个归因所依据的证据等级。


## 全文小结

回头看，线上排障的主线，是用最小的必要采集拿到经得起验证的记录。远程日志保存业务状态，用户反馈给出复现入口，Trace 解释线程与调度时间线，灰度和运行期开关限制新增影响；诊断通道则负责让这些材料在进程退出、断网和多进程环境下可恢复、可授权、可审计。

非 Play 与 OEM 场景，我们继续复用同一套事件定义，并把安装来源、系统能力、后台状态和采集缺口作为分层维度；品牌和渠道只是其中两个维度，根因要到每一层的记录里去找。

profiling 与退出记录始终运行在权限、配额和结果缺失的约束里；所以我们让每条结论都标明依据等级，并用同一套定义的指标或受控实验去验证。

## 参考资料

- [Android 日志信息泄露风险](https://developer.android.com/privacy-and-security/risks/log-info-disclosure)
- [抓取和阅读 bug report](https://developer.android.com/studio/debug/bug-report)
- [设备端系统 Trace](https://developer.android.com/topic/performance/tracing/on-device)
- [`ApplicationExitInfo` API](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [`ProfilingManager` API](https://developer.android.com/reference/android/os/ProfilingManager)
- [`ProfilingTrigger` API](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [基于触发器采集 profiling 数据](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [Google Play staged rollout](https://support.google.com/googleplay/android-developer/answer/6346149)
- [Firebase Remote Config rollout](https://firebase.google.com/docs/remote-config/rollouts/about)
- [AOSP Android 17：平台权限声明](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/AndroidManifest.xml)
- [Android 权限保护级别](https://developer.android.com/reference/android/content/pm/PermissionInfo)
- [特权权限许可清单](https://source.android.com/docs/core/permissions/perms-allowlist)
- [AOSP Android 17：`StatsManagerService`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/stats/StatsManagerService.java)
- [AOSP Android 17：`statsd` 启动入口](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/main.cpp)
- [ProfilingManager 采集指南](https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture)、[限流与投递](https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected)与 [Manifest 的 `<profileable>` 设置](https://developer.android.com/guide/topics/manifest/profileable-element)
- [ProfilingManager 产物分析与 ART heap dump 格式](https://developer.android.com/topic/performance/tracing/profiling-manager/retrieve-and-analyze)
- [AOSP Android 17：Profiling 配置中的 Java heap dump 数据源](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java)
- [AOSP Android 17：ART Perfetto heap graph 写出实现](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc)
