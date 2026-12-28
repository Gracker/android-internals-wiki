---
title: App 耗电优化与案例
chapter: '11.2'
status: finalized
section: '11.2'
applicable_versions: Android 5.0 (API 21) - Android 17 (API 37)
last_verified: '2026-12-28'
last_verified_against: AOSP android-17.0.0_r1, android17-6.18-2026-06_r6, Android Developers API 21–37, WorkManager 2.12.0, Google Play services Location, Firebase AndroidConfigV2 preview
confidence: medium-high
last_idle_audit_at: '2026-08-30T22:50:37+08:00'
last_rework_at: '2026-12-28T21:39:21+08:00'
sources:
- type: official
  path: https://developer.android.com/topic/performance/power/power-details
- type: official
  path: https://developer.android.com/training/monitoring-device-state/doze-standby
- type: official
  path: https://developer.android.com/topic/performance/vitals/excessive-wakelock
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/persistent
- type: official
  path: https://developer.android.com/develop/background-work/services/alarms
- type: official
  path: https://developer.android.com/training/location
- type: official
  path: https://developer.android.com/training/location/geofencing
- type: official
  path: https://developer.android.com/about/versions/14/changes/schedule-exact-alarms
- type: official
  path: https://developer.android.com/about/versions/14/changes/fgs-types-required
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/timeout
- type: official
  path: https://developer.android.com/about/versions/16/behavior-changes-all#job-quota-opt
- type: official
  path: https://developer.android.com/about/versions/17/changes/bg-audio
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/android/message-priority
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/send/v2-api
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/work#2.12.0
- type: official
  path: https://developer.android.com/reference/androidx/work/WorkInfo#getStopReason()
- type: official
  path: https://developer.android.com/about/versions/14/behavior-changes-14#jobscheduler-reinforces-behavior
- type: official
  path: https://developer.android.com/reference/android/app/AlarmManager
- type: official
  path: https://developer.android.com/reference/android/app/Service#onTimeout(int)
- type: official
  path: https://developer.android.com/studio/profile/power-profiler
- type: aosp
  path: frameworks/base/core/java/android/os/SystemClock.java
- type: aosp
  path: frameworks/base/core/java/android/app/Service.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/framework/java/android/app/job/JobParameters.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/location/provider/LocationProviderManager.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/power/LowPowerStandbyController.java
- type: aosp
  path: frameworks/base/core/java/android/os/PowerManager.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/power/PowerManagerService.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/framework/java/android/app/job/JobScheduler.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/service/java/com/android/server/job/JobSchedulerService.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/framework/java/android/app/AlarmManager.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/service/java/com/android/server/alarm/AlarmManagerService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActiveServices.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/audio/AudioService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/audio/HardeningEnforcer.java
- type: kernel
  path: include/linux/pm_wakeup.h
- type: kernel
  path: drivers/base/power/wakeup.c
- type: blog
  path: Obsidian Cubox - 借助 Android Studio 中的功耗性能分析器进行 A-B 测试
- type: blog
  path: Obsidian Cubox - 谈功耗是什么
- type: blog
  path: Obsidian Cubox - SoC 低功耗问题定位及优化的 10 个思路
- type: blog
  path: Obsidian Cubox - BatteryHistorian Android 手机耗电分析神器
- type: blog
  path: Obsidian Cubox - 抖音功耗优化实践
- type: deepresearch
  path: AOSP android-17.0.0_r1 source paths listed in source_repos; Android Developers Android 17 features, JobScheduler API, foreground-service timeout, Doze/App Standby, and background-location documentation; Android common kernel android17-6.18-2026-06_r6; DeepResearch/2026-06-17-battery-saver-location-power-policy-aosp-deep-dive.md; DeepResearch/2026-06-20-job-scheduler-throttling-mechanism.md; DeepResearch/2026-06-18-jobscheduler-source-verification.md; DeepResearch/2026-06-18-radio-power-state-machine-source-analysis.md; DeepResearch/2026-06-18-adaptive-battery-app-standby-coordination.md
tags:
  - wakelock
  - jobscheduler
  - workmanager
  - doze
  - location
  - alarm
  - power
  - fgs
related_chapters:
- '11.1'
- '5.2'
- '5.5'
- '11.3'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch11-power/02-app-power-optimization.md
- src/part2-performance/ch11-power/04-case-studies.md
---

# App 耗电优化与案例

我们治理应用耗电，先从场景、时间窗口和组件活动入手，再逐项检查 WakeLock、Alarm、网络、定位、动画和后台任务，最后在相同设备状态和业务负载下复测修复结果。

## 机制、系统边界与排查

### 从系统行为理解 App 耗电

我们从一个基本事实开始：App 并不直接决定电池消耗多少。它做的是提交工作、请求硬件资源、保持设备唤醒，剩下的交给系统：调度器、HAL（硬件抽象层）和驱动负责完成这些请求。所以拿到一个耗电问题时，我们先检查四件事：

- **设备被唤醒多久**：WakeLock、Alarm、Job、FGS（Foreground Service，前台服务）有没有延长 CPU 活跃时间。
- **哪些硬件保持工作**：GNSS（全球导航卫星系统）、蜂窝网络、Camera、麦克风、编解码器有没有超出业务生命周期。
- **单位工作量有多大**：采样频率、分辨率、上传字节数、重试次数是否与用户功能匹配。
- **工作能否延后或合并**：可延迟任务交给系统批处理，用户正在等待的任务保留及时性。

这些检查都要落到具体设备上。电流值脱离设备、网络、屏幕、温度和测量窗口就没有可比性：同一段代码跑在两款手机上，底层可能是不同的 modem（蜂窝基带）、GNSS、codec（编解码器）和调度策略。所以工程判断要看目标设备的时间线和能量数据，某款设备上的一次测试结果只对那台设备成立。

#### 先选合适的执行机制

我们按业务性质选入口，同时接受它附带的系统限制：

| 业务性质 | 建议入口 | 必须接受的系统边界 |
| --- | --- | --- |
| 用户正在界面里等待 | 协程、线程池或进程内异步任务 | 页面退出时取消无用工作，耗时工作不能阻塞主线程 |
| 可延迟、要求进程重启后继续 | WorkManager；平台组件可直接用 JobScheduler | 受约束、配额、standby bucket（应用待机分组）和 Doze（设备空闲省电模式）影响，执行时间不精确 |
| 用户要求在某个时刻收到提醒 | AlarmManager | 优先不精确闹钟；精确闹钟有权限和使用场景限制 |
| 用户知情的持续任务 | 对应类型的前台服务 | 提供通知，满足类型和权限要求；从后台启动时另查豁免，部分类型有时长限制 |
| 服务端有新事件才处理 | FCM（Firebase Cloud Messaging）或业务推送通道 | 按时效和用户可见性选消息类型或优先级，离线与厂商环境要有降级方案 |

入口选好之后，系统还剩多少合并和延后的空间就基本定了。我们如果把普通同步放进精确闹钟或长期 FGS，等于主动放弃大量省电机会。

#### Doze 与前台服务

Doze 会暂停普通网络访问，把普通 Job、同步和 Alarm 推迟到 maintenance window（维护窗口）。开着前台服务，设备该进 Doze 还是会进，它带不来设备级的 Doze 豁免。所以熄屏静置后，服务还在，网络请求却没发出去，我们就要查设备有没有进入 Doze。若是 Job 没跑，还要看系统版本：Android 16 起，与 FGS 并发的普通 Job 也受运行时配额限制。

### WakeLock 的适用窗口

`PARTIAL_WAKE_LOCK` 在策略允许时阻止系统因空闲而挂起，屏幕仍可关闭。至于 CPU 是否持续执行指令、频率多高、网络是否可用，它都不做承诺。旧的 `SCREEN_DIM_WAKE_LOCK`、`SCREEN_BRIGHT_WAKE_LOCK` 和 `FULL_WAKE_LOCK` 已废弃。Activity 需要防止屏幕熄灭时，应使用 `FLAG_KEEP_SCREEN_ON` 或 `View.setKeepScreenOn()`，这样界面不可见后系统能恢复正常屏幕策略。

直接持锁之前，我们先看高层 API 管到哪一步。WorkManager、JobScheduler 和 DownloadManager 会在执行工作时管理唤醒锁，播放音频时音频系统也会代劳。定位回调则可能只在交付期间短暂持锁。把工作转交给另一条线程的话，这把锁未必能撑到线程跑完。

只有高层 API 覆盖不到、业务又确实需要阻止挂起时，才考虑自己持锁。在 Manifest 中声明 `android.permission.WAKE_LOCK`，给锁指定单一所有者和稳定、不含隐私的 tag，按业务截止时间设置超时，并在 `finally` 中释放。超时只兜故障的底，正常路径仍要靠主动释放。

`WakeLock.isHeld()` 返回 `true`，只说明应用侧还握着这把锁。要判断它有没有阻止系统挂起，还得把 App 的 tag、PowerManagerService 的 suspend blocker（挂起阻止项）、SystemSuspend 和内核 `wakeup_source`（唤醒源）放到同一条时间线上看。它们之间没有一一对应关系。源码调用链、持锁示例、Doze 和 LPS（Low Power Standby，低功耗待机）下的适用范围，以及 Android Vitals 的统计与排障方法，见 [11.3 WakeLock 机制与功耗分析](03-wakelock.md)。

<!-- gracker-diagram: ch11-02-04-wakelock-owner -->
![持锁区间与业务所有者对齐](../../assets/diagrams/ch11/ch11-02-04-wakelock-owner.png)

图：持锁之后，CPU 未必始终忙碌，网络未必可用，休眠路径也未必全部被拦下。客户端 held 与系统实际 blocker、内核 wakeup source 之间同样没有一对一关系。

### WorkManager 与 JobScheduler：把延迟空间交给系统

WorkManager 适合需要可靠完成、允许延迟、进程重启后还要继续的工作。JobScheduler 是平台原生调度器，系统组件、不引入 Jetpack 的项目或需要平台能力的代码可以直接用。本文 WorkManager 契约核对到 2.12.0（2026-09-23 发布，最低 API 24）。文章覆盖 API 21–37 是全书的版本范围，当前库未必仍支持所有旧平台。内部调度器随库版本与设备变化，应用依赖的是公开契约。持久化任务我们仍要写成可重入、能响应取消；至于任何环境下都准时完成，它给不了这个保证。

#### 约束表达的是业务条件

下面的 Kotlin 片段要求设备正在充电、网络不计费。`UploadWorker` 遇到可恢复错误并返回 `Result.retry()` 时，WorkManager 按指数退避重试。这里把首次退避的最短等待时间设为 30 秒，方便测试和统一调整；返回 `Result.failure()` 不会触发这套重试。示例只展示如何构造和提交请求，`UploadWorker` 和后面的 `MessageSyncWorker`、`OutboxUploadWorker` 都由应用实现。

```kotlin
private const val UPLOAD_RETRY_DELAY_SECONDS = 30L

val uploadConstraints = Constraints.Builder()
    .setRequiresCharging(true)
    .setRequiredNetworkType(NetworkType.UNMETERED)
    .build()

val upload = OneTimeWorkRequestBuilder<UploadWorker>()
    .setConstraints(uploadConstraints)
    .setBackoffCriteria(
        BackoffPolicy.EXPONENTIAL,
        UPLOAD_RETRY_DELAY_SECONDS,
        TimeUnit.SECONDS
    )
    .build()

WorkManager.getInstance(context).enqueueUniqueWork(
    "pending-media-upload",
    ExistingWorkPolicy.KEEP,
    upload
)
```

`UNMETERED` 的判断依据是 `ConnectivityManager` 报告的网络是否计费，跟 Wi‑Fi 没有绑定关系：某些 Wi‑Fi 可能被标记为计费，某些蜂窝套餐或设备环境也可能被标记为不计费。业务只需要联网时，我们用 `CONNECTED` 就够了。多加的约束只会推迟任务，还可能让积压工作在条件满足时集中执行。

<!-- gracker-diagram: ch11-02-05-constraints-and-stop -->
![约束检查会影响开始和执行中的工作](../../assets/diagrams/ch11/ch11-02-05-constraints-and-stop.png)

图：两个条件都满足，工作才有资格运行。上传中途拔掉充电线，WorkManager 检测到约束不再满足时会停止 Worker，等条件重新满足后再尝试。我们要保存上传进度，避免重传已确认的数据。

#### 周期、加急与唯一工作

周期、加急和唯一工作的公开契约，我们放在一起看：

- `PeriodicWorkRequest` 的最小重复间隔为 15 分钟。这是请求下限，系统可以因为约束、Doze、配额或 standby bucket 延后某一轮，也不承诺固定相位。
- flex window（弹性窗口）允许系统在周期尾部选择执行时间，适合对时刻不敏感的刷新。
- Expedited work（加急工作）适合用户刚触发、需要尽快开始的短任务。应用在后台时受加急配额限制，额度用完后按 `OutOfQuotaPolicy` 处理。Android 12 以前，WorkManager 可能用前台服务兼容加急请求；调用 `setExpedited()` 时要按 Worker 类型实现 `getForegroundInfo()` 或 `getForegroundInfoAsync()`，否则旧平台上可能崩溃。
- 唯一工作按名称与策略处理已有链；例如 `KEEP` 遇到同名 `ENQUEUED` 或 `RUNNING` 工作会忽略新请求，不会合并新输入。能合并的上报、清理、索引操作应在业务层保存待处理记录。
- `Result.retry()` 只用于可恢复错误。鉴权失败、参数错误等永久失败继续重试，只会重复唤醒设备和服务器。

<!-- gracker-diagram: ch11-02-07-period-flex -->
![周期窗口给系统选择执行时机](../../assets/diagrams/ch11/ch11-02-07-period-flex.png)

图：两条是不同周期的局部示意，不共用绝对时间轴。没有画出固定相位或保证每个窗口都执行。业务时刻敏感时，别把最小周期当 SLA。

`PerformanceHintManager.Session.setPreferPowerEfficiency(true)` 是 Android 15+ 对正在运行线程的能效提示，属于 ADPF（Android Dynamic Performance Framework）能力。它不参与 WorkManager 排队，也不保证绑定到某类 CPU。设备是否采纳提示由系统和 Power HAL 决定。计算密集型代码想用它，我们先在实机上做 A/B 验证。

#### Android 16 的 Job runtime quota

Android 16（API 36）调整了 regular 与 expedited job（加急任务）的运行时配额：

- 在 App 处于 top state（最前台状态）时启动、界面消失后继续运行的 job，要遵守 job runtime quota（运行时长配额）。
- 与 FGS 并发执行的 job，也要遵守 job runtime quota。
- WorkManager、JobScheduler 和 DownloadManager 调度的相关工作都受影响。

FGS 按类型计时，JobScheduler 单独算运行时配额，所以服务还有时间可用时，Job 仍可能因为配额不足而等待。Android 14（API 34）起，用户发起的大文件传输可评估 user-initiated data transfer job（UIDT）：应用要声明 `RUN_USER_INITIATED_JOBS`，在窗口可见或满足特定条件时调度，并在执行时调用 `JobService.setNotification()`。后台启动 FGS 的资格是一回事，调度 UIDT 的资格是另一回事。

<!-- gracker-diagram: ed11-02-fgs-and-job-independent-gates -->
![同一 App 的 FGS 与 Job，准入和时间预算都分别判断](../../assets/diagrams/ch11/ed11-02-fgs-and-job-independent-gates.png)

图：两条轨道不按时长比例绘制。看 FGS 时查类型、权限、启动资格和超时。看 Job 时查约束、Doze、待机分组和配额。即便两者在同一进程，时间额度仍然分开计算。

我们先分清任务是没开始，还是跑到一半被停了：

- **已经启动又被停止**：API 31 起，原生 Job 在 `onStopJob()` 里读 `JobParameters.getStopReason()`。WorkManager 2.9.0 起可在 API 31+ 用 `WorkInfo.getStopReason()` 查上一次执行被停止的原因。
- **还在等调度**：对自己调度的原生 Job，API 34 起用 `getPendingJobReason()` 查一个原因，API 36 起用 `getPendingJobReasons()` 查多个原因。`getPendingJobReasonsHistory()` 也从 API 36 提供，记录会截断、采样间隔不固定，重启后不保留。遇到延迟就按 Job ID 和 namespace（命名空间）及时采集。

### AlarmManager：精确性有明确成本

AlarmManager 适合安排按时间触发的事件；普通同步、清理和重试更适合 WorkManager。用户能接受时间窗口时，我们选 `set()`、`setWindow()` 或不精确重复闹钟。Android 12 起，target 31+ 的应用调用 `setWindow()`，小于 10 分钟的窗口通常会被放宽到 10 分钟。确实需要在空闲时交付，再考虑 `setAndAllowWhileIdle()`（API 23+）。

#### 精确闹钟权限与例外

精确闹钟没有触发时，我们先核对权限规则。Android 12（API 31）引入 “Alarms & reminders” 特殊应用访问权限。以 `PendingIntent` 安排精确闹钟时，运行在 Android 12+ 且 target 31+ 的应用，除非符合豁免条件，否则要有精确闹钟权限。Android 13+ 且 target 33+ 时，可按用途选择以下权限：

| 能力 | 授权方式 | 适用边界 |
| --- | --- | --- |
| `SCHEDULE_EXACT_ALARM` | 用户授予，也可被用户或系统撤销 | 使用面较宽；调用前检查 `canScheduleExactAlarms()` |
| `USE_EXACT_ALARM` | 安装时自动授予，用户不可撤销 | 只允许闹钟、计时器、日历等受限核心场景，并受 Google Play 政策约束 |

Android 14 对 target 33+ 的多数新安装应用不再预授予 `SCHEDULE_EXACT_ALARM`；备份恢复到 Android 14 设备时也按拒绝处理。已有授权随系统升级通常会保留。

用户撤销 `SCHEDULE_EXACT_ALARM` 时，系统会停止应用并取消依赖这项权限的精确闹钟。`ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED` 在授权时发出，撤销时不发。收到广播后，再查一次 `canScheduleExactAlarms()`，只恢复仍然有效的提醒。没有权限时，能接受延迟的提醒可改用不精确闹钟。

`setExact()` 的 `OnAlarmListener` 重载从 API 24 提供。排查同一段代码在两台手机上表现不同时，先对照[这个重载的版本说明](https://developer.android.com/reference/android/app/AlarmManager#setExact(int,%20long,%20java.lang.String,%20android.app.AlarmManager.OnAlarmListener,%20android.os.Handler))：

- **Android 12、13**：target 31+ 的应用仍要检查精确闹钟权限，用了 listener 也一样要查，电池限制豁免等例外另计。
- **Android 14 起**：这个重载不要求 `SCHEDULE_EXACT_ALARM`，但应用离开有效生命周期后，系统会移除闹钟。判断闹钟还在不在，要按应用的有效生命周期来看；进程还在，闹钟也照样会被移走。

<!-- gracker-diagram: ch11-02-10-alarm-process-lifetime -->
![精确 Alarm 的形式决定交付寿命](../../assets/diagrams/ch11/ch11-02-10-alarm-process-lifetime.png)

图：这里的 listener 免权限规则适用于 Android 14 起的 `setExact()`。它不会在进程退出后重新拉起应用。提醒需要跨进程生命周期交付时，用 `PendingIntent` 让系统代为执行，并处理设备重启和权限变化后的恢复。

#### Doze 与 allow-while-idle

- `setAlarmClock()` 面向用户可见闹钟，系统会为交付离开低功耗模式。
- `setExactAndAllowWhileIdle()` 能穿过 Doze，但受到严格频率限制。
- `setAndAllowWhileIdle()` 允许在空闲状态交付不精确闹钟。
- 普通 Alarm 在 Doze 中可能延后到 maintenance window。

allow-while-idle 会按应用限频，实际交付还受设备状态和平台配额影响。Doze 指南中的“每应用九分钟”描述空闲限制。`AlarmManager` API 则以正常运行约一分钟、空闲时可能显著更长（如十五分钟）说明节流。它们的适用状态不同，这些量级也不是准点 SLA 或推荐轮询周期。闹钟回调只安排短操作。需要持久执行时，我们把后续工作交给 JobScheduler 或 WorkManager，并接受相应网络、Doze 和配额限制。

<!-- gracker-diagram: ch11-02-11-alarm-three-axes -->
![精确、空闲交付与唤醒是三个独立选择](../../assets/diagrams/ch11/ch11-02-11-alarm-three-axes.png)

图：九分钟的 Doze 指南量级只描述空闲限制，照搬到正常运行条件就错了。API 的约一分钟与空闲可能十五分钟同样只是节流说明，谈不上统一固定常量或轮询建议。

### 前台服务的运行限制

运行 FGS 会提高进程的重要性，启动时要提供通知。Android 13 起，`POST_NOTIFICATIONS` 不是启动 FGS 的前提。用户拒绝通知权限后，非豁免通知不会出现在通知栏，用户仍能在任务管理器看到前台服务提示。我们排查服务是否还在跑时，要看 `adb shell dumpsys activity services`，别只看通知栏。

启动失败时，我们先对照设备版本和应用的 target SDK，再看异常在哪一步抛出：

- Android 12 起，target 31+ 的应用从后台启动自己的 FGS，不符合豁免条件时会遇到 `ForegroundServiceStartNotAllowedException`。
- Android 14 起，target 34+ 的应用未声明 `android:foregroundServiceType`，调用 `startForeground()` 时可能触发 `MissingForegroundServiceTypeException`。
- 同一版本条件下，缺少该类型要求的 `FOREGROUND_SERVICE_*` 权限，或启动 `location`、`camera`、`microphone` 等类型时不满足 while-in-use（WIU，仅使用期间允许）权限要求，可能触发 `SecurityException`。从后台启动的许可是一回事，这些资源的使用权是另一回事。

还要看是谁发起的。Android 15 起，target 35+ 的应用从 `BOOT_COMPLETED` 广播接收器启动 `dataSync` 或 `mediaPlayback` 前台服务，会被系统拒绝。

#### Android 14 与 Android 15 的超时

我们按类型核对平台限制、超时回调和未及时停止的后果：

| 类型 | 平台限制 | 超时回调 | 未及时停止 |
| --- | --- | --- | --- |
| `shortService` | Android 14+，约三分钟 | API 34 调用 `Service.onTimeout(int)`；API 35 起还调用 `onTimeout(int, int)` | 宽限期内仍未停止会触发 ANR（应用无响应） |
| `dataSync` | Android 15+、target 35+，后台每 24 小时累计六小时 | `Service.onTimeout(int, int)` | 几秒内不停止会抛内部远程服务异常并终止进程 |
| `mediaProcessing` | Android 15+、target 35+，后台每 24 小时累计六小时 | `Service.onTimeout(int, int)` | 与 `dataSync` 相同 |

`shortService` 需要 `FOREGROUND_SERVICE`，不另需类型专属权限。它既不支持 sticky 重启，也启动不了其他 FGS。启动时若同时指定其他类型，系统会忽略 `shortService`，仍按其他类型检查。兼容 API 34 要保留单参数回调。两个重载都实现时，把收尾逻辑写成可重复调用，避免释放两次。

六小时按类型分别计时，同一 App 的多个同类型服务共享该类型额度。用户把 App 带到前台会重置计时器。额度耗尽后继续启动同类型服务会收到 `ForegroundServiceStartNotAllowedException`。

在 `android-17.0.0_r1` 中，`ActiveServices.getTimeLimitedFgsType()` 处理 `dataSync` 和 `mediaProcessing`。宽限期结束时服务仍以受限类型运行，`onFgsCrashTimeout()` 会通过 `ForegroundServiceDidNotStopInTimeException` 终止宿主进程。查 `shortService` 的 ANR 则看 `onShortFgsAnrTimeout()`。

<!-- gracker-diagram: ch11-02-13-fgs-timeout-paths -->
![shortService 与累计类型走不同超时路径](../../assets/diagrams/ch11/ch11-02-13-fgs-timeout-paths.png)

图：条宽不按时长比例。六小时按类型分别计，同 App 同类型共享，用户带到前台会重置。混合声明类型的源码选择还需看 getTimeLimitedFgsType，不把图当完整多类型算法。

进度要在工作过程中陆续保存。收到超时回调，尽快释放资源并调用 `stopSelf()`，别把最后几秒花在等网络返回上。数据同步可以评估 WorkManager、UIDT 或 DownloadManager，各自的调度和配额规则仍然适用。

#### Android 17 后台音频

Android 17（API 37）把后台播放、音频焦点请求和音量修改纳入音频 hardening（限制强化）：

- 所有运行在 Android 17 上的 App，无论 targetSdk，都要有可见 Activity，或正在运行一个类型不是 `shortService` 的 FGS，才能进行这些后台音频交互。
- target 37 的 App 在后台进行这些操作时，FGS 还要具备 while-in-use 能力。排查时，我们要看 FGS 是怎么启动的：在 App 可见时启动，或由用户操作触发，通常就能获得这项能力。
- App 具有精确闹钟权限并操作 `USAGE_ALARM` 音频流时，WIU 要求可豁免；前一条“可见 Activity 或非 shortService FGS”仍然存在。

<!-- gracker-diagram: ch11-02-14-audio-two-gates -->
![Android 17 后台音频先过基础门槛，再查 WIU](../../assets/diagrams/ch11/ch11-02-14-audio-two-gates.png)

图：普通 App 的公开默认规则。音频焦点、播放与音量修改的源码入口并不完全相同；闹钟音频例外也要先过前面的基础资格。

条件不满足时，播放和音量 API 可能静默失败，音频焦点请求返回 `AUDIOFOCUS_REQUEST_FAILED`。我们先跑 `adb shell dumpsys audio`，再按包名和时间在 logcat 里搜 `AudioHardening`。先分清 `muted` 和 `would be muted`：后者表示这次绕过了限制。再看限制级别：`level: partial` 先查有没有合格的 FGS，`level: full` 再查 WIU。不要只凭这个字段反推服务状态。

对照 `AudioService.java` 和 `HardeningEnforcer.java` 时，要按具体操作检查特权、豁免和功能开关。尤其要确认测试机是否用 `adb shell cmd audio set-enable-hardening <enable|disable|throw>` 覆盖了默认策略。三个参数只能选一个：`enable` 会对所有应用强制检查 WIU，连闹钟例外也不保留；`throw` 还会改变失败表现，`disable` 则关闭这些限制。

需要熄屏继续播放时，在用户发起播放、界面还可见时启动 `mediaPlayback` FGS，并按版本声明类型和权限。官方建议，不足 10 分钟的临时缓冲故障或短暂焦点丢失期间，保留播放意图和服务。播放结束、永久丢失焦点或用户明确停止后，再关闭播放器、media session 和 FGS。

### 位置服务：priority 与请求参数

Fused Location Provider（融合位置提供方）的 priority 表达精度与功耗偏好，公开契约没有规定固定传感器组合或固定精度：

| Priority | 契约含义 | 合适的业务 |
| --- | --- | --- |
| `PRIORITY_HIGH_ACCURACY` | 偏向高精度，可能增加功耗 | 用户可见导航、运动轨迹、一次高精度确认 |
| `PRIORITY_BALANCED_POWER_ACCURACY` | 在精度与功耗之间平衡 | 城市天气、附近内容、非连续位置感知 |
| `PRIORITY_LOW_POWER` | 偏向低功耗，允许降低精度 | 对误差容忍度较高的低频场景 |
| `PRIORITY_PASSIVE` | 只接收其他客户端产生的位置，不为本请求额外计算 | 辅助更新、维护缓存时效性 |

高精度请求不保证 GNSS 一定启用，平衡模式也不保证只用 Wi‑Fi 和基站——系统设置、权限、设备能力、环境和其他客户端都会改变最终结果。所以我们拿到位置后，先看它的 `accuracy` 和时间戳，再结合业务容差判断它是否可用。

#### 间隔、批量与生命周期

下面的请求用于允许批量交付的轨迹场景。几个时长是产品根据交互延迟和会话上限定义的常量，不是平台推荐值。

```kotlin
private val TRACK_SAMPLE_INTERVAL = 30.seconds
private val TRACK_BATCH_DELAY = 2.minutes
private val TRACK_SESSION_LIMIT = 45.minutes

val request = LocationRequest.Builder(
    Priority.PRIORITY_HIGH_ACCURACY,
    TRACK_SAMPLE_INTERVAL.inWholeMilliseconds
).apply {
    setMinUpdateIntervalMillis(TRACK_SAMPLE_INTERVAL.inWholeMilliseconds)
    setMaxUpdateDelayMillis(TRACK_BATCH_DELAY.inWholeMilliseconds)
    setDurationMillis(TRACK_SESSION_LIMIT.inWholeMilliseconds)
}.build()
```

`interval` 表达的是期望采样间隔，首次定位多久出结果，它管不着。这里还显式设置了最小更新间隔，限制通常情况下最快的更新速率（允许小幅时间抖动）。最大延迟达到间隔的两倍时可允许批量，提供方仍可不采用批量。拿到批量交付的回调，我们要把回调时间和每个位置的采样时间分开看：单批内时间有序，跨批可能乱序，乱序样本未必满足最小间隔与距离约束，所以要逐个核对位置时间戳。实时导航场景里，过长的批量延迟还会影响交互。

<!-- gracker-diagram: ch11-02-16-location-batch-clock -->
![采样时间与批量回调时间分开记录](../../assets/diagrams/ch11/ch11-02-16-location-batch-clock.png)

图：轨道不按比例，也不承诺实际采样和批量周期。跨批乱序的样本可能不适用最小间隔/距离约束。max delay 达到两倍 interval 才允许批量，设备仍可不采用。

释放应跟随真正的请求所有者：UI 拥有的请求随页面退出取消。用户主动导航由定位 FGS 拥有时，可在界面不可见后继续，到导航结束、权限撤销或服务停止时再调用 `removeLocationUpdates()`。请求时长上限只是兜底保护，正常移除还是要靠业务主动完成。

<!-- gracker-diagram: ch11-02-17-location-owner -->
![请求随实际所有者结束](../../assets/diagrams/ch11/ch11-02-17-location-owner.png)

图：Activity 不可见时，合格的定位 FGS 未必就该结束。前提仍包括启动资格、类型与位置权限，后台定位或围栏另查相应权限。

还可以按需求设置最小位移、最大更新次数、请求时长以及“等待更准确的首个位置”。这些条件来自产品容差，不宜复制一组固定数字到所有场景。

#### Geofencing 的适用范围

Geofencing（地理围栏）适合“进入或离开区域时通知”这类事件驱动需求：判断交给系统，App 无需再用短周期定位轮询维持它，Play services 与位置栈还能合并多个客户端的请求。要注意响应速度——Android 8.0+ 在后台交付地理围栏事件时可能放宽到几分钟量级，秒级轨迹或严格到达时间超出了它的能力范围。

硬件是否参与围栏判断属于设备实现。公开 App 契约里，`GnssCapabilities`、`dumpsys location` 的字段都没有承诺能稳定表示 Play services Geofencing 的完整执行路径；单凭“设备支持 GNSS geofencing”，我们推不出“当前业务已由硬件独立处理”。

先看导航从哪里启动。用户在页面上开始导航，合规启动并满足 WIU 条件的 `location` FGS 可以在页面不可见后继续前台定位。反过来，应用已经在后台才新建服务，Android 11 起通常还需要 `ACCESS_BACKGROUND_LOCATION` 才能访问位置。拿到了后台位置权限，FGS 的启动限制照样适用。

Play services 地理围栏要求 `ACCESS_FINE_LOCATION`；在 Android 10+ 上，target 29+ 的应用还要申请 `ACCESS_BACKGROUND_LOCATION`。围栏在 Wear 设备上并不省电，官方不建议在这类设备上使用。

### 网络请求：减少唤醒、传输与失败重试

网络功耗由传输字节、连接建立、无线状态切换、信号质量、协议和设备实现共同决定。蜂窝与 Wi‑Fi 谁更省电没有跨设备结论，我们能下手的是业务可控制的行为。

#### 合并可延迟请求

- 日志、埋点、已缓存媒体和索引数据可以积累到大小、时限或网络条件满足后批量上传。
- 用户点击发送、支付确认等交互请求要保持即时，别为批量而延后。
- 复用 HTTP 连接，开启协议支持的压缩，使用增量接口、ETag（资源版本标识）或版本游标减少重复字节。
- 失败按错误类型处理：网络瞬断可退避，服务端限流遵守 `Retry-After`（服务端建议的重试时间），客户端参数错误应停止重试。
- 大文件支持断点续传和幂等提交（重复提交不会产生额外副作用），避免一次失败重传全部内容。

<!-- gracker-diagram: ch11-02-20-retry-classification -->
![重试先分类，再控制恢复成本](../../assets/diagrams/ch11/ch11-02-20-retry-classification.png)

图：重试不是可靠性的唯一来源，服务端确认与业务幂等同样必要。具体错误分类按协议决定，鉴权恢复后可按业务重新发起。

批量的收益来自减少 App 唤醒与连接建立次数。如果每次传输大到容易超时或触发内存压力，我们就要缩小批次，并在目标网络环境重新测量。

<!-- gracker-diagram: ch11-02-19-network-batching -->
![批量给无线链路留下空闲机会](../../assets/diagrams/ch11/ch11-02-19-network-batching.png)

图：驻留取决于无线系统、网络与信号。图示不量化 tail 或收益。批次过大也可能增超时与内存成本，应受产品时限和大小限制。

#### 推送替代固定轮询

只有服务端状态变化时才需要更新的业务，适合用 FCM 或同类推送。维护旧 `AndroidConfig` 时，能延后的同步用 normal priority；high priority 留给时间敏感、用户可见的内容。长期没有可见结果，高优先级消息可能被降级或交给 Google Play services 代为展示。

Android 的 Doze 指南已将这套 v1 消息模型标为弃用，建议迁移到 v2。注意区分消息模型和 HTTP 接口：[Firebase 迁移示例](https://firebase.google.com/docs/cloud-messaging/send/v2-api)仍向 `/v1/projects/…/messages:send` 发请求，变化在消息体和客户端回调。`AndroidConfigV2` 仍标为预览版，支持可能有限。示例用的 `firebase-messaging:26.1.0-eap01` 即使用了 Firebase BoM 也要显式指定版本。

- `RemoteNotification` 用于紧急、用户可见的通知。默认 `mutable_content` 为 `false`，Play services 可以直接展示，不必启动应用代码。需要修改通知时，在 `onNotificationReceived()` 回调结束前调用 `finished()`；回调返回后，这次的 `FcmNotificationManager` 就不再能发出或取消通知。
- `BackgroundSync` 用于静默同步，可能合批或延后，由 `onBackgroundSyncReceived()` 处理，不要用它发用户可见的通知。迁移期间，FCM 会为旧客户端转换消息；客户端尚未实现对应的新回调时，还要检查旧的 `onMessageReceived()` 路径。

推送既不保证准时唤醒，也不授予持续后台执行的资格。消息可能重复、延迟或丢失，客户端要用版本号或游标补齐数据；低频恢复同步可以交给 WorkManager。

### Camera 与 Audio 资源生命周期

#### Camera

Camera 的开销受 sensor mode（传感器工作模式）、分辨率、帧率、HDR、稳定算法、ISP（图像信号处理器）和编码路径影响。优化重点是让配置满足业务下限，并把资源生命周期限制在功能可见期间：

- 扫码或普通取景无需默认选择最大输出尺寸。
- `CONTROL_AE_TARGET_FPS_RANGE` 是请求范围，设备会结合 AE（自动曝光）与硬件能力选择帧率，不构成恒定帧率保证。
- 页面拥有的相机会话随页面退出结束。其他用户会话按实际所有者结束。停止 repeating 只阻止后续重复请求，已经在途的 capture 不因此立即结束。`CameraCaptureSession.close()` 异步拆会话，关闭设备可直接用 `CameraDevice.close()`，这条路径会丢弃剩余请求，不再等待它们的成功或失败回调。等对应的完成/关闭回调把消费者协调好，再释放自己拥有且不再使用的 Surface。借用的输出要留给它的所有者释放。
- App 退到后台后若 `dumpsys media.camera` 仍显示活跃 client，我们应检查会话和错误分支。

<!-- gracker-diagram: ch11-02-22-camera-async-close -->
![相机停止与关闭需要处理在途请求](../../assets/diagrams/ch11/ch11-02-22-camera-async-close.png)

图：轨道展示 CameraCaptureSession.close 的异步完成路径。CameraDevice.close 则直接丢弃剩余请求，不等成功/失败回调；两者都应按关闭事件协调消费者，再释放自有输出，借用的 Surface 留给它的所有者释放。

#### Audio

采样率、声道数、格式、缓冲区、编解码器、offload（交给专用音频硬件处理）能力和输出路由共同决定音频开销。44.1 kHz、48 kHz、96 kHz 之间没有统一的优劣排序，合适的取值跟着内容和设备走：优先用内容和设备都支持的原生配置，省掉无收益的重采样。长时间播放，我们要检查硬件 offload 是否生效，短提示音则别维持不必要的常驻播放对象。

API 29 起，用 `AudioTrack.isOffloadedPlayback()` 可以查这条音轨是否采用了 offload 配置，实际节电效果还要测量。用户会话真正结束时，停止录音或播放，释放音频焦点和 media session。此时还持有 WakeLock 或保留 FGS，才是我们要追查的额外待机成本。

### 证据驱动的排查流程

#### 建立可复现窗口

我们先把可复现的测试窗口搭起来：记录机型、系统 build（构建版本）、App 版本、网络、屏幕亮度、温度、电池电量区间和操作脚本。对照组一次只改一个变量，重复多轮后比较时间线与分布。测试期间的 USB 供电、调试器和屏幕常亮都可能改变结果，要一并固定。

只在专用测试机上执行第一条命令：`--reset` 会清空设备之前累计的电池统计。测电池供电时的消耗，重置后先断开 USB 供电，执行固定脚本，结束后再接回采集数据。记下插拔和脚本起止时间，别把采集过程也算进测试窗口。

```bash
adb shell dumpsys batterystats --reset
# 执行固定测试脚本
adb shell dumpsys batterystats > batterystats.txt
adb shell dumpsys jobscheduler > jobscheduler.txt
adb shell dumpsys alarm > alarm.txt
adb shell dumpsys location > location.txt
adb shell dumpsys activity services > services.txt
adb shell dumpsys media.camera > camera.txt
adb shell dumpsys audio > audio.txt
```

结合 bugreport（系统诊断包）和 Perfetto 时间线读这些文件。服务快照能帮我们看当时谁还在工作，Batterystats 还包含累计统计和历史记录。Battery Historian 官方已注明不再积极维护，沿用它时要检查新版本数据是否缺失；新测试优先考虑系统跟踪、Macrobenchmark 的功耗指标或 Android Studio Power Profiler。

#### 按时间线归因

我们按现象找到对应的记录入口，再顺着最后一列继续核对：

| 现象 | 证据入口 | 继续核对 |
| --- | --- | --- |
| 熄屏后仍无法 suspend（系统休眠） | Battery Historian、batterystats history、Perfetto suspend | WakeLock UID/tag、wakeup source、Alarm 与 Job 是否重叠 |
| Job 被推迟或中止 | 未开始查 `dumpsys jobscheduler` 和等待原因；中止查 `WorkInfo` 或 `JobParameters` 的停止原因 | 待机分组、约束、Android 16 起的运行时配额 |
| 位置持续活跃 | `dumpsys location`、Battery Historian | 请求 UID、priority、间隔、后台权限和移除时机 |
| 周期性唤醒 | Alarm、JobScheduler 时间线 | exact/allow-while-idle、重复 PendingIntent、失败重试 |
| FGS 长时间存在 | `dumpsys activity services`、Perfetto CPU/network | service type、业务进度、timeout、硬件资源 |
| 后台音频静默 | `dumpsys audio`、`AudioHardening` 日志 | Activity 可见性、FGS、WIU、targetSdk、usage |
| Camera 退出后仍活跃 | `dumpsys media.camera`、cameraserver trace | session、device、Surface 的关闭路径 |

Perfetto 轨道依赖 trace（性能跟踪） config（采集配置）、系统 build 和厂商实现。标准 user build 上看不到 location、camera 或 wakelock 专用轨道时，我们回到 bugreport 与系统服务状态继续查；“没有轨道”只说明这条轨没采到，说明不了“没有耗电”。

## 案例：能量归因、修复与复测

通用检查项用来缩小范围。到了案例这一层，我们要保留功耗基线、异常组件、修改变量和复测窗口。

功耗问题很少由一行代码单独造成。常见过程是：应用发起工作，系统为它安排 CPU、网络、定位或存储资源，硬件进入高功耗状态，工作结束后资源又未及时释放。

以下六个案例说明怎样从业务现象追到系统侧的记录，再选择合适的 Android API 修复问题。它们分别是：用前台服务轮询消息、后台持续请求高精度定位、零散网络请求反复激活蜂窝链路、组件泄漏伴随周期回调、用 WakeLock 和 Alarm 对抗 Doze、多个模块各自注册后台任务。

这六个案例都不给通用的“节电百分比”：芯片、基带、信号、屏幕、温度、账号数据和 OEM（设备厂商）策略都会改变结果。脱离 bugreport、trace、测试脚本与环境记录的数字，撑不起工程决策。

### 案例分析的共同步骤

每个案例我们都按同一组问题过一遍：

1. **功能契约是什么**：用户能接受多大延迟？工作是否由用户发起？错过一次是否可恢复？
2. **谁发起了资源请求**：记录 UID（Linux 用户标识，Android 通常用它区分应用及资源归属）、线程、Job ID、WakeLock tag（唤醒锁标签）、定位请求、网络调用和时间戳。
3. **系统为何准许或推迟**：检查 Doze、App Standby bucket（应用待机分组）、Battery Saver（省电模式）、后台限制、热状态和 Job quota。
4. **硬件是否被激活**：CPU 在跑，蜂窝基带未必在发射；收到了定位回调，也说明不了 GNSS 只服务当前 UID。判断要把应用、系统服务和硬件三个层级分开。
5. **修复是否破坏业务**：同时比较成功率、端到端延迟、重试量和能耗指标。

<!-- gracker-diagram: ed11-02-aligned-evidence-and-validation -->
![在同一业务窗口对齐应用、系统、硬件记录并验收功能](../../assets/diagrams/ch11/ed11-02-aligned-evidence-and-validation.png)

图：按业务 ID、UID 和时间戳对齐请求、调度、资源活动与能量，图中时长不按比例。比如上传请求变少了，先确认同样多的记录都已送达，再比较同一范围、同一单位的能量。少传了一部分数据，省下的这部分还算不上同等工作量下的节电收益。

我们建议把下面这些测试信息一并保留：

| 类别 | 至少记录的内容 |
|---|---|
| 构建 | 设备型号、Android build（系统构建版本）、应用版本、target SDK（目标 API 级别） |
| 环境 | Wi-Fi/蜂窝、信号、温度区间、屏幕状态、充电状态 |
| 负载 | 账号数据量、请求数量、文件大小、测试时长 |
| 功能 | 成功率、延迟分布、丢失与重复次数 |
| 系统 | bugreport、Perfetto、`dumpsys batterystats`、相关服务的 dumpsys（状态快照） |
| 统计 | 样本数、预热规则、中位数与离散程度 |

Batterystats 能把活动关联到 UID。Android Studio 的 Power Profiler 可以通过 ODPM（On Device Power Rails Monitor）查看各子系统的电源轨。官方列出的支持范围是运行 Android 10（API 29）及以上版本的 Pixel 6 及后续 Pixel 机型，具体有哪些轨道还得看设备。一条基带电源轨可能同时服务多个应用，它的读数和某个 UID 的独占消耗、整机能量都不是一回事。要比较整机能量，我们可以用外接功耗仪在相同供电范围、相同业务窗口内测量。

### 案例一：用前台服务轮询消息

#### 故障代码

我们先看一个试图用前台服务“保活”的反例片段，只看轮询线程，省略通知构建、查询实现和服务声明。每查完一次，线程就调用 `SystemClock.sleep(5_000)`。

```java
public final class MessagePollingService extends Service {
    private volatile boolean stopped;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        startForeground(1, buildNotification());
        new Thread(() -> {
            while (!stopped) {
                checkNewMessages();
                SystemClock.sleep(5_000);
            }
        }, "message-poll").start();
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        stopped = true;
    }
}
```

这五秒按 `uptimeMillis()` 计时，不含深度睡眠。`sleep()` 本身不会把设备从挂起状态唤醒。如果中途挂起，剩余时间要等设备醒来再走。两次查询的开始时间还隔着上一次查询的耗时。所以看到熄屏后有规律的设备唤醒，这个循环先只能当候选，要对齐唤醒源和请求时间再定案。

设备醒着时，即使没有消息，线程仍会反复查询。每次 `onStartCommand()` 都新建线程，多次启动还会叠加循环。`START_STICKY` 可能让系统在进程被终止后重建服务，却不保证消息送达。至于每次查询有没有重新握手，要看连接复用记录。

<!-- gracker-diagram: ch11-02-26-polling-loop -->
![无消息时轮询仍反复制造工作](../../assets/diagrams/ch11/ch11-02-26-polling-loop.png)

图：每条轨道代表一次启动留下的轮询循环。线程都叫 `message-poll`，要按线程 ID 和请求时间查有没有重复查询，再核对设备醒来时是谁触发了唤醒。图中没有实测唤醒次数。

#### 按业务时效选择机制

我们按业务要求选机制，并接受随之而来的说明：

| 业务要求 | 合适机制 | 说明 |
|---|---|---|
| 用户可见的实时消息 | 共享推送；旧配置的高优先级或 v2 的 RemoteNotification 对应可见通知 | 避免每个应用维护独立的定时探测连接（心跳） |
| 后台内容刷新 | 旧配置 normal 或 v2 BackgroundSync，另加低频恢复同步 | Doze 中允许延后 |
| 可延迟上传或同步 | WorkManager / JobScheduler | 声明网络、电量、充电等约束 |
| 用户正在感知的连续任务 | 与用途匹配的前台服务类型 | 导航、播放等工作结束后立即停服务 |

下面的 WorkManager 示例用于一次可恢复同步。同名工作尚在排队或运行时，`KEEP` 忽略本次新请求，避免排出一串等价工作；新业务数据须先持久化，被忽略的那次请求带不进任何输入。

```java
public final class MessageSync {
    private static final String UNIQUE_WORK = "message-recovery-sync";

    public static void enqueue(Context context) {
        Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();

        OneTimeWorkRequest request =
                new OneTimeWorkRequest.Builder(MessageSyncWorker.class)
                        .setConstraints(constraints)
                        .setBackoffCriteria(
                                BackoffPolicy.EXPONENTIAL,
                                30,
                                TimeUnit.SECONDS)
                        .build();

        WorkManager.getInstance(context).enqueueUniqueWork(
                UNIQUE_WORK,
                ExistingWorkPolicy.KEEP,
                request);
    }
}
```

`KEEP` 抑制的是同名排队中或运行中工作的重复入队；漏消息、重试和重复投递，仍要靠 Worker 里的服务端游标或幂等键处理。周期任务的 15 分钟是最小周期，不是准点承诺，实时收消息别指望它。

<!-- gracker-diagram: ed11-02-unique-work-and-message-recovery -->
![KEEP 只减少调度重复，消息恢复依靠持久状态与游标](../../assets/diagrams/ch11/ed11-02-unique-work-and-message-recovery.png)

图：如果 Worker 已经读完最后一批数据，还没退出，新记录这时入库，`KEEP` 会忽略新的入队请求。先保存业务记录，再用低频同步按游标补漏。唯一工作既不保证实时送达，也不保证消息只处理一次。

#### 调度限制与应用契约

固定的 `android-17.0.0_r1` 中，`JobScheduler` 位于 `frameworks/base/apex/jobscheduler/`。应用无需为正在执行的 Job 再持有 CPU WakeLock，系统会在 Job 的整个执行期内代为持有。下面几条限制，比内部可调常量更适合作为应用契约：

- Android 12 起，每个应用最多保有 150 个已调度 Job，expedited job 也计入。
- Android 11（API 30）起，系统会限制过于频繁的调度调用，不论 target SDK。别靠反复 `schedule()` 或 `enqueue()` 催任务执行。
- App Standby bucket、后台限制、Doze、Battery Saver、热状态、约束和 quota 都可能让 Job 等待。
- Android 16 的 `getPendingJobReasons()` 能返回同时存在的多个 pending reason（等待原因）。
- Android 17 的 `getPendingJobReasonStats()` 会按原因累计等待时长；统计在重启后不保留，Job 成功完成或取消后也会清除。

下面的 API 37 代码用于读取我们自己直接调度、且仍存在的原生 Job；`MESSAGE_SYNC_JOB_ID` 必须属于当前 `JobScheduler` namespace。WorkManager 的 WorkRequest UUID 也替代不了原生 Job ID。

```java
if (Build.VERSION.SDK_INT >= 37) {
    JobScheduler scheduler = context.getSystemService(JobScheduler.class);
    try {
        Map<Integer, Duration> stats =
                scheduler.getPendingJobReasonStats(MESSAGE_SYNC_JOB_ID);
        stats.forEach((reason, duration) ->
                Log.i("JobDebug", "reason=" + reason + ", wait=" + duration));
    } catch (IllegalArgumentException noLongerPending) {
        // 查询前 Job 可能已经完成或取消；也要排查 ID/namespace 是否正确。
        Log.i("JobDebug", "Job unavailable: " + MESSAGE_SYNC_JOB_ID);
    }
}
```

多个原因可以同时阻止一个 Job，各项时长之和可能超过实际总等待时间，画成互斥占比会误导。空 Map 可能只是任务无需等待就执行了，说明不了没有任何调度延迟。我们要在问题发生时采集，并连同 Job ID、namespace、业务请求 ID 及生命周期一起记录。完成、取消和重启都会影响可用数据。

<!-- gracker-diagram: ch11-02-28-pending-overlap -->
![Job 等待原因可同时累计](../../assets/diagrams/ch11/ch11-02-28-pending-overlap.png)

图：条宽为说明，不含测量值，原因不是互斥饼图。成功完成、取消或重启会清除相关统计。Job 不再 pending 可抛异常，空 Map 也证明不了零延迟。

#### 超时与调度机制的分工

排查轮询服务为什么停了，先看实际运行的类型。单独使用 `shortService` 时，Android 14 起约三分钟就会超时。Android 15 起，target 35+ 的 `dataSync` 和 `mediaProcessing` 在后台分别按每 24 小时累计六小时计时，同一类型的多个服务共享额度。收到超时回调后要在几秒内停止。

这些限制拦的是前台服务滥用：轮询套上 FGS，也不会变成可靠同步。我们把可恢复的数据传输保存进度后交给调度 API；用户可见且不可中断的工作，才放进对应类型的前台服务。

#### 验证

修复前后，我们比较：

- 单位时间内进程唤醒次数、CPU running（CPU 保持运行）时间和网络请求次数；
- Job 的 pending reason、stop reason（停止原因）、重试次数和端到端消息延迟；
- 前台服务运行时长以及 `onTimeout()`、ANR、crash（崩溃）日志；
- Wi-Fi 与蜂窝两组测试，避免把基带变化误算成代码收益。

### 案例二：后台持续请求高精度定位

#### 故障代码

下面的反例按 API 30+ 编写，假定已获位置权限、GPS provider（位置提供方）可用，调用线程有 Looper。最小时间间隔是一秒，最小位移为零。页面退出不会自动注销这个请求。兼容更早版本时，还要实现 `LocationListener` 的旧回调，或使用 `LocationListenerCompat`；`onStatusChanged()` 已在 API 29 废弃。

```java
public final class LocationTracker implements LocationListener {
    private final LocationManager locationManager;

    public LocationTracker(Context context) {
        locationManager = context.getSystemService(LocationManager.class);
    }

    public void start() {
        locationManager.requestLocationUpdates(
                LocationManager.GPS_PROVIDER,
                1_000,
                0,
                this);
    }

    @Override
    public void onLocationChanged(Location location) {
        // 省略业务处理。
    }
}
```

问题出在两处：请求参数没有依据产品场景，生命周期里也缺少与注册对应的 `removeUpdates()`。系统可能因后台限制降低回调频率，但应用自己仍要主动修正请求、及时注销。

#### 把定位需求写成产品参数

定位策略至少要区分三类场景，我们按场景决定请求方式和退出条件：

| 场景 | 请求方式 | 退出条件 |
|---|---|---|
| 页面展示一次附近位置 | `getCurrentLocation()` 或缓存位置 | 得到结果、超时、页面离开 |
| 用户主动导航 | 连续高精度请求；按运动状态和 UI 需求设间隔、最小距离 | 导航停止、权限撤销、FGS 结束 |
| 后台地理围栏 | Geofencing 等系统能力 | 围栏移除、业务失效 |

下面使用平台 `LocationManager`（与前面的 GMS FLP API 区分）：`getCurrentLocation()` 从 API 30 提供，公共 `FUSED_PROVIDER` 常量从 API 31 提供，因此本例限定 API 31+。调用方先处理位置权限、provider 可用性与异常。所有 `request()`、`cancel()` 和回调都在主线程。新请求先取消旧请求，代次检查再拦截已排队的旧回调。结果可能为 `null`，也可能是最近的缓存位置，调用方仍须按精度与时间戳判断可用性。

```java
public final class CurrentLocationRequest {
    private final LocationManager locationManager;
    private final Executor mainExecutor;
    private CancellationSignal cancellationSignal;
    private long generation;

    public CurrentLocationRequest(Context context) {
        if (Build.VERSION.SDK_INT < 31) {
            throw new UnsupportedOperationException("API 31 required");
        }
        locationManager = context.getSystemService(LocationManager.class);
        mainExecutor = context.getMainExecutor();
    }

    @MainThread
    public void request(Consumer<Location> consumer) {
        cancel();
        final long token = generation;
        final CancellationSignal signal = new CancellationSignal();
        cancellationSignal = signal;
        locationManager.getCurrentLocation(
                LocationManager.FUSED_PROVIDER,
                signal,
                mainExecutor,
                location -> {
                    if (generation != token || signal.isCanceled()) return;
                    cancellationSignal = null;
                    consumer.accept(location); // 允许 null，由调用方处理。
                });
    }

    @MainThread
    public void cancel() {
        generation++;
        CancellationSignal previous = cancellationSignal;
        cancellationSignal = null;
        if (previous != null) previous.cancel();
    }
}
```

一次定位也可能启用高成本 provider；这种 API 的价值是给请求设置明确终点。导航等连续场景仍应使用 `LocationRequest`，参数须由可接受延迟、路径误差和运动速度推导，并在停止导航时移除 listener（监听器）。

#### 系统端的检查链

排查系统端时，先看 `LocationManagerService.registerLocationListener()` 是否接受请求，再到 `LocationProviderManager` 看注册、合并和交付。我们按下面几项查，别把它们都当成注册时的一次权限检查：

1. Manifest 声明、runtime permission（运行时权限）与 AppOps（应用操作权限状态）；
2. 用户是否启用位置、当前用户与 allowlist（允许列表）；
3. UID 前后台状态及后台定位资格；
4. Battery Saver 对 location service（位置服务）的模式；
5. 后台请求的最小间隔与其他豁免条件。

`isActive()` 决定这条注册是否活跃。普通后台请求被节流时，`calculateProviderLocationRequest()` 可能只把间隔拉长，请求仍然活跃。`mergeRegistrations()` 合并活跃请求时还会跳过被动请求。交付回调时也有 AppOps 检查。我们要分别查请求有没有参与合并、合并后的间隔是多少、位置有没有交到应用手里。

即使当前请求不再驱动 provider，导航、系统服务或其他应用也可能还在请求位置。只看当前 UID 没有回调，推不出整机 GNSS 已经关闭。

API 28 起可用 `PowerManager.getLocationPowerSaveMode()` 查询省电模式下的位置策略：不改变、熄屏禁 GPS、熄屏禁全部位置、只允许前台请求，或熄屏节流。`SystemLocationPowerSaveModeHelper` 监听 `PowerManagerInternal` 的状态变化，`LocationProviderManager` 据此更新注册状态。别把“熄屏节流”理解成固定降频：在 `android-17.0.0_r1` 的 `isActive()` 中，这个分支会让没有豁免的普通请求在设备非交互时变为非活跃。

后台位置限制从 Android 8.0 就已存在：AOSP 里能找到后台节流间隔的配置默认值，设备配置和 OEM 策略都可以修改它，应用应依赖的公开行为只有“后台大约每小时少量更新”这一条。Android 12 增加的是精确/大致位置等权限变化，别把它当成后台节流的起点。

导航应用应在用户操作时启动 `location` FGS，导航结束就移除请求。若要从后台新建服务，Android 12 起对 target 31+ 检查启动资格，Android 14 起对 target 34+ 还会在创建时检查 WIU 等权限条件。这和已经在运行的导航服务随页面退到后台是两件事。

#### Battery Saver 与 Thermal 的分工

`PowerManager.getCurrentThermalStatus()`（API 29+）给出当前热状态，`getThermalHeadroom()`（API 30+）估计设备离严重热限频还有多少余量。设备不支持或查询过于频繁时，后者可能返回 `NaN`。这条位置策略路径没有把热状态直接换算成省电模式。产品允许时，应用可以监听热状态，自行降低更新频率。

<!-- gracker-diagram: ed11-02-location-policy-and-active-provider -->
![省电策略与 App 热适配先影响请求，active registration 才参与合并](../../assets/diagrams/ch11/ed11-02-location-policy-and-active-provider.png)

图：省电策略可以让一条请求暂时不参与合并，应用也可以根据热状态主动拉长请求间隔。对照 `dumpsys location` 时，同时看其他客户端：只要还有更频繁的活跃请求，我们调慢自己的请求，底层采样就未必跟着变慢。厂商策略要在目标设备上另查。

#### 验证

- `adb shell dumpsys location`：检查各 provider 的 request、registration、前后台与频率限制状态；
- bugreport 与 Battery Historian：对齐位置请求、WakeLock、屏幕、Doze 和 Battery Saver 时间线；
- Perfetto：检查 CPU 调度、Binder（进程间通信）与设备提供的定位 trace；
- 设备电源轨或外接仪表：判断 GNSS、CPU 和整机能量是否同步下降。

我们的测试必须覆盖权限被撤销、仅大致位置、熄屏、后台、Battery Saver、导航 FGS 和其他应用同时定位等状态。

### 案例三：零散网络请求反复激活蜂窝链路

#### Android 与 modem 的分工

要看清蜂窝链路为什么被反复激活，我们先分清 Android 框架和 modem 各管什么。Android Radio HAL（无线硬件抽象层）的 `RadioState` 描述无线电处于 `OFF`、`UNAVAILABLE` 还是 `ON`。在 `RadioModemProxy.setRadioPower()` 里，可以看到 AIDL（Android 接口定义语言）的 `IRadioModem` 调用和兼容旧设备的 HIDL（HAL 接口定义语言）分支。这是系统电话服务控制无线电开关的路径；一次上传之后基带忙了多久，它是看不出来的。

<!-- gracker-diagram: ch11-02-32-radio-state-vs-rrc -->
![Android 无线电开关状态与 RRC 驻留分层观察](../../assets/diagrams/ch11/ch11-02-32-radio-state-vs-rrc.png)

图：RadioState.ON 与 RRC_CONNECTED 是两个层面的状态；从 App 看到的一次网络请求，也推不出固定 tail。优化批量后，要用设备 modem / rail / 仪表检查真实变化。

LTE/5G 的 RRC（Radio Resource Control，无线资源控制）连接态、DRX（Discontinuous Reception，非连续接收）周期、inactivity timer（空闲计时器）和发射功率，由 modem、网络制式、运营商参数及信号共同决定。我们能在公开 Android API 里找到的，没有一套跨设备可靠的 RRC 状态。把 3G 的 DCH/PCH（专用信道/寻呼信道）、LTE 的 RRC Connected/Idle 和 5G 状态塞进同一张固定电流表，只会得出错误结论。

短间隔请求可能让基带来不及回到低功耗状态。至于有没有多做 DNS 查询、建连和 TLS 握手，要查缓存命中和连接复用。我们把最后一批数据发完后基带仍维持活跃的时间叫作 tail time（尾时长）。有没有这段额外开销、持续多久，要在目标设备和网络上测量。

#### 使用持久化 outbox 合并可延迟上传

outbox 是本地持久化的待发送队列。我们用一个示例说明：业务事件写入 outbox 后，按唯一名称抑制重复上传 Worker；已有 Worker 运行时也会忽略新的 enqueue。

```java
public final class TelemetryUpload {
    private static final String UNIQUE_UPLOAD = "telemetry-outbox-upload";

    public static void notifyOutboxChanged(Context context) {
        Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();

        OneTimeWorkRequest upload =
                new OneTimeWorkRequest.Builder(OutboxUploadWorker.class)
                        .setConstraints(constraints)
                        .setBackoffCriteria(
                                BackoffPolicy.EXPONENTIAL,
                                30,
                                TimeUnit.SECONDS)
                        .build();

        WorkManager.getInstance(context).enqueueUniqueWork(
                UNIQUE_UPLOAD,
                ExistingWorkPolicy.KEEP,
                upload);
    }
}
```

Worker 在一次运行中循环读取大小受限的批次，收到服务端确认后再通过事务删除。达到本次执行额度且 outbox 尚未清空时返回 `Result.retry()`。数据库保存唯一可信的待发送记录，还要安排低频恢复同步，以处理两类缝隙：“写入 outbox”与“调用 enqueue”进不了同一事务，以及 `KEEP` 判断期间出现并发请求的竞争窗口。

网络客户端应复用连接，并分别设置连接、读写与整次调用的超时。交互请求、支付确认和用户正在等待的发送操作，需要单独的及时执行路径；批量只作用于允许延迟的请求。

<!-- gracker-diagram: ed11-02-outbox-scheduling-gaps-and-ack -->
![持久化 outbox 的调度恢复、服务端确认与事务删除串成一条完整链路](../../assets/diagrams/ch11/ed11-02-outbox-scheduling-gaps-and-ack.png)

图：写库后、入队前崩溃，靠低频扫描找回没调度的记录。服务端已经确认、本地还没来得及标记就崩溃，下次仍可能重发，靠稳定的业务键防止重复生效。没收到确认就保留记录，只对可恢复错误做有界退避。虚线表示后续还有执行机会时才继续，约束、配额和网络超时仍然有效。

#### 诊断证据

我们按问题选对应的记录来源：

| 问题 | 证据 |
|---|---|
| 请求是否过碎 | 客户端调用日志、服务端 access log（访问日志）、包大小与时间间隔 |
| 是否重复握手 | 网络库 event listener（事件监听器）、Perfetto socket/CPU 事件、抓包 |
| 哪个 UID 产生流量 | Android 7.0 起，`TrafficStats` 的 UID 字节接口只返回调用方的数据；跨应用查历史统计要看 `NetworkStatsManager` 的访问权限，或对照测试机的 bugreport |
| modem 是否长时间活跃 | 设备支持的 modem/ODPM（设备端功耗测量）电源轨、厂商 trace、外接仪表 |
| 是否由弱信号放大 | 相同业务在 Wi-Fi、强信号蜂窝、弱信号蜂窝下分组测试 |

`TrafficStats` 统计的是字节数，和电流、能量之间没有直接的换算关系。同样多的字节，在 Wi-Fi、5G 弱信号和漫游网络下，传输时间和能耗可能相差很大。比较时我们按网络环境分组，分别对齐请求和功耗曲线。

### 案例四：组件泄漏伴随周期回调

#### 故障代码

下面是一个泄漏的反例：Activity 片段用了 API 24 起提供的默认网络回调，省略了业务方法 `renderNetwork()`。匿名内部类持有 Activity 引用，注册后没有注销，页面销毁后仍可能收到网络变化事件。这类事件由网络变化触发，不一定周期性发生；若日志有固定周期，还得查回调里有没有另外安排定时工作。

```java
public final class NetworkScreen extends Activity {
    private final ConnectivityManager.NetworkCallback callback =
            new ConnectivityManager.NetworkCallback() {
                @Override
                public void onAvailable(Network network) {
                    renderNetwork(network);
                }
            };

    @Override
    protected void onStart() {
        super.onStart();
        getSystemService(ConnectivityManager.class)
                .registerDefaultNetworkCallback(callback);
    }
}
```

泄漏的直接后果是对象的生命周期结束了却收不回。若回调还会刷新 UI、查询数据库或发起网络请求，已销毁的页面就会继续触发 CPU、Binder 和 I/O 工作。堆占用高只是线索，我们要坐实耗电，就要找到对象被保留后继续干活的完整链条。

#### 对称释放

下面的修复限定 API 26+（带 `Handler` 的默认网络回调重载），需要 `ACCESS_NETWORK_STATE`。默认重载在内部线程回调，更新 UI 还得先切线程。这里显式切到主线程，让注册、注销和代次检查处于同一线程。每次 `onStart()` 我们使用新回调，阻止停止或重启前排队的旧事件更新当前界面。`@RequiresApi` 与 `@MainThread` 来自 AndroidX annotations，仍需宿主遵守平台范围和线程契约。

```java
@RequiresApi(26)
public final class NetworkScreen extends Activity {
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private boolean registered;
    private long generation;
    private ConnectivityManager.NetworkCallback callback;

    @Override
    protected void onStart() {
        super.onStart();
        if (registered) return;
        final long token = ++generation;
        callback = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network network) {
                if (registered && generation == token) renderNetwork(network);
            }
        };
        getSystemService(ConnectivityManager.class)
                .registerDefaultNetworkCallback(callback, mainHandler);
        registered = true;
    }

    @Override
    protected void onStop() {
        boolean wasRegistered = registered;
        registered = false;
        generation++;
        if (wasRegistered) {
            getSystemService(ConnectivityManager.class)
                    .unregisterNetworkCallback(callback);
        }
        callback = null;
        super.onStop();
    }
}
```

本例已防止同轮重复注册。生产代码还应按 UI 是否需要后台更新选择 `onStart/onStop` 或更长的实际所有者。`onAvailable()` 只表示网络出现，互联网可用或 validated 状态需观察后续 capabilities，单凭这一次回调推不出来。协程、Rx stream（ReactiveX 数据流）、sensor listener（传感器监听器）、location listener（位置监听器）和 Handler callback（回调）都要明确由谁注册、由谁取消。

#### 从泄漏到功耗的证据链

把“泄漏”和“耗电”连起来，我们要按顺序建立四步：

1. heap dump（堆转储）显示已销毁组件仍被某个 listener、线程或队列引用；
2. trace 或日志显示该对象仍收到回调；
3. 回调带来可量化的 CPU、binder、网络、定位或存储工作；
4. 修复后 retained object（仍被引用的对象）数量、回调量和对应资源使用时间同时下降。

GC（垃圾回收）次数增加可能带来 CPU 成本，内存压力也可能触发 reclaim（内存回收）、内存压缩或 swap（交换空间）。具体路径取决于设备内核与内存配置。`android17-6.18-2026-06_r6` 中页面回收的通用入口可从 `mm/vmscan.c` 追踪，但应用侧把 RSS（Resident Set Size，进程驻留内存）的变化直接换算成能耗是行不通的。

Android 17（API 37）起可以注册 `ProfilingTrigger.TRIGGER_TYPE_ANOMALY`。内存异常可能拿到堆转储，过多的 Binder 调用则可能拿到栈采样。先查设备是否支持、触发器是否已注册，再看 `ProfilingResult.getTag()`。共享 UID 的多个包都注册了这个触发器时，部分异常可能没有产物。它不会为每个泄漏自动留下一份堆转储，复现脚本、对象引用链和功耗测量仍然得自己准备。

### 案例五：用 WakeLock 和 Alarm 对抗 Doze

#### 长持锁与精确闹钟的组合

我们先看一种常见实现：在服务里长时间持有 WakeLock，检测到 `isDeviceIdleMode()` 后再安排 `setExactAndAllowWhileIdle()` 继续唤醒设备。这样会压缩系统合并后台工作的机会：

- Doze 会推迟普通 Job、同步、闹钟和网络访问。应用侧持锁也保证不了持续执行。判断某把锁是否被忽略，还要在 `PowerManagerService.setWakeLockDisabledStateLocked()` 里看 UID 进程状态和豁免名单。
- allow-while-idle 表示允许空闲时交付，是否唤醒设备还要看 alarm type。`*_WAKEUP` 与非唤醒类型也要区分开。交付受限频影响。只有业务确实要求空闲时到达才使用，是否精确另由业务选择。

即时消息应优先使用共享推送通道。普通后台刷新交给 WorkManager/JobScheduler，接受维护窗口或 quota 带来的延迟。只有闹钟、日历提醒这类用户明确要求准时发生的事件，我们才去评估 exact Alarm（精确闹钟）资格。

#### Android 17 的 listener 型 idle Alarm

API 37 新增接收 `Executor` 与 `OnAlarmListener` 的 `setExactAndAllowWhileIdle()`。在 `android-17.0.0_r1` 中，这个重载走 `AlarmManagerService` 的直接回调分支，不要求 `SCHEDULE_EXACT_ALARM`，仍受空闲交付限制。下面的代码只适合当前组件存活期间的精确回调；这条权限豁免只跟 listener 重载走，`PendingIntent` 重载仍按前面的权限规则处理。

```java
public final class VisibleSessionDeadline {
    private final AlarmManager alarmManager;
    private final Executor executor;
    private AlarmManager.OnAlarmListener listener;
    private long generation;

    public VisibleSessionDeadline(Context context) {
        if (Build.VERSION.SDK_INT < 37) {
            throw new UnsupportedOperationException("API 37 required");
        }
        alarmManager = context.getSystemService(AlarmManager.class);
        executor = context.getMainExecutor();
    }

    @MainThread
    public void schedule(long delayMillis, Runnable action) {
        if (delayMillis < 0) throw new IllegalArgumentException("negative delay");
        cancel();
        final long token = generation;
        listener = () -> {
            if (generation != token || listener == null) return;
            listener = null;
            generation++;
            action.run();
        };
        alarmManager.setExactAndAllowWhileIdle(
                AlarmManager.ELAPSED_REALTIME_WAKEUP,
                Math.addExact(SystemClock.elapsedRealtime(), delayMillis),
                "visible-session-deadline",
                executor,
                listener);
    }

    @MainThread
    public void cancel() {
        generation++;
        AlarmManager.OnAlarmListener previous = listener;
        listener = null;
        if (previous != null) alarmManager.cancel(previous);
    }
}
```

本例的构造、`schedule()`、`cancel()` 与回调均按主线程使用。代次用于拒绝已经入队但所属会话已取消的回调。系统可在调用进程不再有 Activity、Service 或 ContentProvider 时取消 listener Alarm，组件结束时我们也应调用 `cancel(listener)`。要在进程终止后仍可靠送达的用户提醒，用合适的 `PendingIntent` 方案，并遵守 exact Alarm 权限和政策。

<!-- gracker-diagram: ed11-02-generation-guards-across-callback-apis -->
![定位、网络与 listener Alarm 共用代次保护，各自保留 API 条件](../../assets/diagrams/ch11/ed11-02-generation-guards-across-callback-apis.png)

图：三个示例都在主线程取消旧会话并更新代次，回调先核对 token。一次定位（API 31+ 示例）还查 `CancellationSignal`，默认网络回调（API 26+ 示例）查 `registered`，闹钟（API 37）消费后清空 listener。代次只能拦下已经排队的旧事件，注销这一步仍然要单独做。这三条时序相互独立，长度也不是按耗时画的。

#### Doze 与 Low Power Standby

API 23 起，`PowerManager.isDeviceIdleMode()` 可查 Doze 的深度空闲限制是否正在生效。维护窗口内限制暂时解除，这时也会返回 `false`。API 33 起，`isLowPowerStandbyEnabled()` 查的是低功耗待机有没有启用，不表示限制已经生效。看 `LowPowerStandbyController.updateActiveLocked()` 的正常路径，还要检查设备是否非交互、是否达到超时，以及维护窗口里策略是否继续生效。生效后，受影响 UID 的网络受限、WakeLock 被忽略；前台服务不会自动获得豁免。

<!-- gracker-diagram: ch11-02-40-lps-effective-state -->
![LPS 从支持与启用到实际限制还需状态检查](../../assets/diagrams/ch11/ch11-02-40-lps-effective-state.png)

图：这是状态判断顺序概括，具体 active 条件和设备配置按固定 r1 方法核对。LPS 与 Doze 是不同策略，一个状态查询替不了另一个。

平台进入 suspend 时会检查 wakeup source（内核唤醒源）。内核侧的对应文件是 `kernel/power/suspend.c` 与 `drivers/base/power/wakeup.c`。应用在 BatteryStats 中看到的 WakeLock 归因和内核 wakeup source 处于不同层级，我们排查时要通过时间线建立关联。

下面的命令用于在测试设备上强制进入和退出 Doze。

```bash
adb shell dumpsys deviceidle force-idle
adb shell dumpsys deviceidle
adb shell dumpsys deviceidle unforce
```

测试期间应确认设备未充电，并在结束后执行 `unforce`。用例要检查推送送达、普通同步延迟、维护窗口恢复、网络失败后的幂等重试，以及用户唤醒设备后的状态一致性。

### 案例六：多个模块各自注册后台任务

#### 问题

同步、日志、配置和清理模块若各自创建周期 Job，容易产生这些后果：

- 多个 Job 具有相同网络约束与相近时限，却分别启动进程和网络；
- 页面、广播和 push（推送）都重复调用 `schedule()`；
- 每个模块独立重试，服务恢复时形成请求峰值；
- Job 数量、调度入口频率和 App Standby quota 更快触及限制。

我们合并的前提是约束语义一致，时间接近只是表象：精确时限、网络类型、充电要求、失败语义或用户可见性不同的工作，应保留独立调度。

#### 同约束工作使用一个 JobInfo

`JobScheduler.enqueue()` 从 API 26 提供，但 API 26–33 给持久化 Job 调用它会抛 `IllegalArgumentException`；到 Android 14（API 34）起，`JobWorkItem`（队列中的工作项）才可以随 Job 跨重启保留。下面我们只展示 API 34+ 的入队端。所有条目都允许延迟、都要求不计费网络，所以共用同一个 Job ID 和配置。`Intent` 随 Job 持久化不了，每条记录的参数放进 `JobWorkItem` 的 `PersistableBundle`。

先核对 Manifest，否则代码可能在入队时就失败，根本等不到调度：

- `setPersisted(true)` 要求应用声明 `android.permission.RECEIVE_BOOT_COMPLETED`。
- 示例调用了 `setRequiredNetworkType()`。Android 14 起，target 34+ 的应用还要声明 `android.permission.ACCESS_NETWORK_STATE`，否则调度时会抛 `SecurityException`。换用 `setRequiredNetwork()` 也一样。
- 声明并启用 `DeferredJobService`，在 `<service>` 上设置 `android:permission="android.permission.BIND_JOB_SERVICE"`，限制谁能绑定它。

```java
public final class DeferredWorkQueue {
    private static final int JOB_ID = 4100;

    public static int enqueue(
            Context context,
            String operation,
            long recordId) {
        if (Build.VERSION.SDK_INT < 34) {
            throw new UnsupportedOperationException("API 34 required");
        }
        ComponentName service =
                new ComponentName(context, DeferredJobService.class);

        JobInfo job = new JobInfo.Builder(JOB_ID, service)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED)
                .setPersisted(true)
                .build();

        PersistableBundle extras = new PersistableBundle();
        extras.putString("operation", operation);
        extras.putLong("record_id", recordId);

        JobWorkItem item = new JobWorkItem.Builder()
                .setExtras(extras)
                .build();

        return context.getSystemService(JobScheduler.class)
                .enqueue(job, item);
    }
}
```

调用方先检查 `enqueue()` 的返回值。`RESULT_SUCCESS` 表示入队成功，不表示业务已完成。返回 `RESULT_FAILURE` 时保留待处理记录。`NETWORK_TYPE_UNMETERED` 看的是网络是否计费，不限定 Wi-Fi。

在应用的 `DeferredJobService` 里，把取出、确认和停止分开处理：

1. 在 `onStartJob()` 里把耗时工作交给工作线程，尽快返回 `true`。`onStartJob()` 和 `onStopJob()` 都在主线程回调。Android 14 起，target 34+ 的应用阻塞回调导致超时会触发 ANR。
2. 工作线程调用 `dequeueWork()`，每项成功后调用 `completeWork(item)`，再取下一项。即使刚刚确认了最后一项，也要再取一次。只有取到 `null` 且没有未确认的在途工作，系统才会自动结束这个 Job。此时别再调用 `jobFinished()`，否则可能丢掉并发入队的新工作。
3. 若系统先调用了 `onStopJob()`，通知工作线程停止。仍有可恢复的未完成工作时返回 `true` 请求重新调度；这条路径也不需要补调 `jobFinished()`。

<!-- gracker-diagram: ed11-02-semantic-merge-and-persisted-workitems -->
![同契约工作共享稳定 JobInfo，再按工作项确认与恢复](../../assets/diagrams/ch11/ed11-02-semantic-merge-and-persisted-workitems.png)

图：同一队列保留稳定的 `JobInfo`，每个条目单独确认。排查时先分清没能入队、入队后等待、执行中被停这三种情况。图中网络约束还要求 target 34+ 的应用声明 `ACCESS_NETWORK_STATE`。

业务记录要有自己的幂等键，保证重复处理不会产生额外副作用；`JobWorkItem` 只负责排队，业务数据的唯一可信来源仍然在应用自己的存储里。

`JobScheduler.enqueue()` 的文档建议避免给队列的 `JobInfo` 设置 extras，尤其不要设置 `ClipData`：即便内容相同，系统也会把它当成不同的 `JobInfo`，可能停掉正在执行的 Job 再重启。合并之后，150 个 Job 的上限、调用频率限制、待机分组和运行时配额照样生效。持久化工作项本身也有数量限制，这个队列要按有限容量来用。

#### App Standby 与等待原因

Adaptive Battery（自适应电量管理）或系统使用记录会影响 App Standby bucket，`QuotaController` 再按 bucket 与设备状态判断 Job 是否还有可用 quota。应用能做的是按业务时限选择普通、expedited 或 user-initiated 工作；频繁重新调度换不来执行机会。

API 37 起，我们可以用 `getPendingJobReasonStats()` 看网络约束、App Standby、配额、设备状态或调度优化各自阻挡了多久。API 34–36 上可查当前等待原因，低版本或记录已经清除时，结合当时采集的 `dumpsys jobscheduler` 排查。等待符合已声明的约束，但超过业务时限时，应重新选择 API 或调整业务契约。

#### 验证

合并有没有生效，我们比较合并前后的：

- 待调度 Job 数与每小时调度 API 调用数；
- 进程启动、Job session（任务执行批次）、网络连接和失败重试数量；
- 每类操作的最长等待、成功率和重复处理；
- `STOP_REASON_*`、pending reason stats 与当前 standby bucket；
- 单位业务量的 CPU time、网络字节和设备能量。

### 跨案例判断表

我们把几组容易误判的现象放在一起，列出各自还需要补什么记录：

| 现象 | 不能直接得出的结论 | 需要补的证据 |
|---|---|---|
| UID 网络字节下降 | 蜂窝功耗按同比例下降 | 信号、制式、modem rail（基带电源轨）、请求时间线 |
| 定位回调停止 | GNSS 已关闭 | 其他 registration、provider request、电源轨 |
| RSS 下降 | 电池续航提升 | GC/reclaim/CPU/I/O 与能量变化 |
| Job 长时间 pending | JobScheduler 出错 | pending reason、standby bucket、quota、设备状态 |
| FGS 仍在通知栏 | 网络和 WakeLock 可在 Doze 中自由使用 | Doze/LPS 状态、网络与 WakeLock trace |
| 唤醒次数下降 | 用户体验没有损失 | 成功率、延迟、丢失与恢复结果 |

### 复核清单

- [ ] 后台工作是否有明确的延迟与可靠性契约，并用 WorkManager 或 JobScheduler 承载、只添加必要约束？
- [ ] 用户不可见的工作是否误用了前台服务、WakeLock 或精确闹钟？
- [ ] WakeLock 是否有稳定 tag、业务上限和覆盖成功、失败、取消的释放路径？
- [ ] 是否把 `UNMETERED` 错当成 Wi‑Fi，或把周期最小间隔错当成准时保证？
- [ ] 是否用唯一工作或稳定的 Job ID 减少重复调度，用持久记录、游标和幂等键处理漏发与重发？
- [ ] 带网络约束的 Job 是否声明了所需权限？是否分开记录入队结果、停止原因和原生 Job 的等待原因，并对照待机分组与电源状态？
- [ ] 定位请求是否由场景推导精度、间隔、距离和退出条件，priority 按业务容差选择，退出后移除更新？
- [ ] Geofencing 是否被当成分钟级事件入口，而非秒级轨迹服务？
- [ ] 网络是否合并可延迟上传、复用连接、区分可重试与永久错误，且批量只作用于允许延迟的请求？
- [ ] 推送是否区分旧 AndroidConfig 优先级与 v2 预览消息意图，紧急通知是否对应用户可见结果？
- [ ] 精确闹钟是否用于用户需要的准点功能？撤权后能否降级？用 `OnAlarmListener` 时，是否按系统版本查过权限，并在组件结束时取消？
- [ ] FGS type、权限、启动资格和 timeout 是否分别处理？
- [ ] Android 17 后台音频是否有合格的非 `shortService` FGS？target 37 时，是否核对了 WIU 和闹钟音频例外的条件？
- [ ] Camera、Audio、Surface、media session 是否在业务结束时关闭？
- [ ] listener、callback、线程、协程和 WakeLock 是否对称释放？
- [ ] 功耗结论是否来自目标设备、固定脚本和多轮对照，并附带设备、网络、温度、样本与原始产物？
- [ ] AOSP 引用是否来自 `android-17.0.0_r1`，内核引用是否来自 `android17-6.18-2026-06_r6`？

### 与其他章节的关系

§11.1 解释系统如何把 CPU、屏幕、网络、GNSS 与其他组件能量归因到 UID；这里讨论 App 怎样减少这些组件的活跃时间。§5.3 说明 Doze、App Standby 与 JobScheduler/WorkManager，§11.3 追踪 WakeLock 在 PowerManagerService 与 suspend 路径中的实现。遇到“任务被推迟”或“设备不休眠”时，应沿这些章节的系统路径继续定位。

## 版本与实现边界

| Android 版本 | 相关变化 |
| --- | --- |
| Android 5.0 / API 21 | JobScheduler 引入 |
| Android 6.0 / API 23 | Doze 与 App Standby 引入 |
| Android 8.0 / API 26 | 后台执行、后台位置与隐式广播限制趋严 |
| Android 12 / API 31 | target 31+ 的精确闹钟特殊访问权限和后台启动 FGS 限制；`JobParameters.getStopReason()` |
| Android 13 / API 33 | target 33+ 可按资格选择 `USE_EXACT_ALARM`；通知权限；`isLowPowerStandbyEnabled()` |
| Android 14 / API 34 | target 34+ 的 FGS 类型与权限、Job 网络权限及回调超时 ANR；`shortService` 时限；多数 target 33+ 新安装不预授予 `SCHEDULE_EXACT_ALARM`；listener 型 `setExact()` 免该权限但受生命周期限制；Job 等待原因及持久化 `JobWorkItem` |
| Android 15 / API 35 | target 35+ 的 `dataSync`、`mediaProcessing` FGS 后台累计时限；`shortService` 超时也调用 `Service.onTimeout(int, int)`；ADPF 能效偏好提示 |
| Android 16 / API 36 | top-started 与 FGS 并发 job 恢复受 runtime quota 约束；`getPendingJobReasons()` 返回多个等待原因；新增 pending job reasons history |
| Android 17 / API 37 | 后台音频 hardening；target 37 后台音频增加 WIU 能力要求；`getPendingJobReasonStats()`；listener 版本 `setExactAndAllowWhileIdle()`；平台源码锚点 `android-17.0.0_r1` |

## 参考资料

- [Android 官方：WorkManager 2.12.0 与最低 API](https://developer.android.com/jetpack/androidx/releases/work)
- [Android 官方：WorkInfo 停止原因](https://developer.android.com/reference/androidx/work/WorkInfo#getStopReason())
- [Android 官方：Android 14 的 JobScheduler 回调及网络权限](https://developer.android.com/about/versions/14/behavior-changes-14#jobscheduler-reinforces-behavior)
- [Android 官方：用户发起的数据传输任务](https://developer.android.com/develop/background-work/background-tasks/uidt)
- [Android 官方：Service 超时回调](https://developer.android.com/reference/android/app/Service#onTimeout(int))
- [Android 官方：前台服务的后台启动与 WIU 限制](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)
- [Android 官方：Android 15 前台服务类型变化](https://developer.android.com/about/versions/15/changes/foreground-service-types)
- [Android 官方：SystemClock 与深度睡眠](https://developer.android.com/reference/android/os/SystemClock)
- [Android 官方：Power Profiler 与电源轨](https://developer.android.com/studio/profile/power-profiler)
- [Android 官方：ProfilingTrigger 异常类型](https://developer.android.com/reference/android/os/ProfilingTrigger#TRIGGER_TYPE_ANOMALY)
- [Google Play services：LocationRequest.Builder](https://developers.google.com/android/reference/com/google/android/gms/location/LocationRequest.Builder)
- [Android 官方：LocationManager](https://developer.android.com/reference/android/location/LocationManager)
- [Android 官方：ConnectivityManager](https://developer.android.com/reference/android/net/ConnectivityManager)
- [Firebase 官方：AndroidConfigV2 预览迁移](https://firebase.google.com/docs/cloud-messaging/send/v2-api)
- [Android 官方：减少周期网络更新成本](https://developer.android.com/develop/connectivity/minimize-effect-regular-updates)
- [HTTP Semantics：Retry-After](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after)
- [Android 官方：JobParameters 队列生命周期](https://developer.android.com/reference/android/app/job/JobParameters#dequeueWork())
- [Android 官方：电源管理资源限制](https://developer.android.com/topic/performance/power/power-details)
- [Android 官方：Doze 和 App Standby](https://developer.android.com/training/monitoring-device-state/doze-standby)
- [Android 官方：Excessive partial wake locks](https://developer.android.com/topic/performance/vitals/excessive-wakelock)
- [Android 官方：Persistent work](https://developer.android.com/develop/background-work/background-tasks/persistent)
- [Android 官方：WorkManager 定义工作请求](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)
- [Android 官方：位置服务](https://developer.android.com/training/location)
- [Google Play services：Location priority](https://developers.google.com/android/reference/com/google/android/gms/location/Priority)
- [Android 官方：Geofencing](https://developer.android.com/training/location/geofencing)
- [Android 官方：Alarm 调度](https://developer.android.com/develop/background-work/services/alarms)
- [Android 官方：Android 14 精确闹钟变化](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms)
- [Android 官方：Android 14 FGS type](https://developer.android.com/about/versions/14/changes/fgs-types-required)
- [Android 官方：FGS timeout](https://developer.android.com/develop/background-work/services/fgs/timeout)
- [Android 官方：Android 16 JobScheduler quota](https://developer.android.com/about/versions/16/behavior-changes-all#job-quota-opt)
- [Android 官方：Android 17 后台音频](https://developer.android.com/about/versions/17/changes/bg-audio)
- [Firebase 官方：Android 消息优先级](https://firebase.google.com/docs/cloud-messaging/android/message-priority)
- [Android 官方：Battery Historian](https://developer.android.com/topic/performance/power/setup-battery-historian)
- [AOSP：PowerManager.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/core/java/android/os/PowerManager.java)
- [AOSP：PowerManagerService.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/services/core/java/com/android/server/power/PowerManagerService.java)
- [AOSP：JobScheduler.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/apex/jobscheduler/framework/java/android/app/job/JobScheduler.java)
- [AOSP：JobSchedulerService.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/apex/jobscheduler/service/java/com/android/server/job/JobSchedulerService.java)
- [AOSP：AlarmManager.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/apex/jobscheduler/framework/java/android/app/AlarmManager.java)
- [AOSP：AlarmManagerService.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/apex/jobscheduler/service/java/com/android/server/alarm/AlarmManagerService.java)
- [AOSP：ActiveServices.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/services/core/java/com/android/server/am/ActiveServices.java)
- [AOSP：AudioService.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/services/core/java/com/android/server/audio/AudioService.java)
- [AOSP：HardeningEnforcer.java](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/base/services/core/java/com/android/server/audio/HardeningEnforcer.java)
- [Android 17 Kernel：pm_wakeup.h](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/include/linux/pm_wakeup.h)
- [Android 17 Kernel：wakeup.c](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/drivers/base/power/wakeup.c)

### Android 17 / API 37

- [Android 17 features and APIs](https://developer.android.com/about/versions/17/features)
- [JobScheduler API reference](https://developer.android.com/reference/android/app/job/JobScheduler)
- [AlarmManager API reference](https://developer.android.com/reference/android/app/AlarmManager)

#### 后台执行与位置

- [Foreground service timeouts](https://developer.android.com/develop/background-work/services/fgs/timeout)
- [Optimize for Doze and App Standby](https://developer.android.com/training/monitoring-device-state/doze-standby)
- [Background location limits](https://developer.android.com/about/versions/oreo/background-location-limits)
- [Android 16 JobScheduler quota changes](https://developer.android.com/about/versions/16/behavior-changes-all#job-quota-opt)
- [Power management resource limits](https://developer.android.com/topic/performance/power/power-details)

#### AOSP `android-17.0.0_r1`

- `frameworks/base/apex/jobscheduler/service/java/com/android/server/job/JobSchedulerService.java`
- `frameworks/base/apex/jobscheduler/service/java/com/android/server/job/JobServiceContext.java`
- `frameworks/base/apex/jobscheduler/service/java/com/android/server/job/controllers/QuotaController.java`
- `frameworks/base/apex/jobscheduler/framework/java/android/app/AlarmManager.java`
- `frameworks/base/services/core/java/com/android/server/am/ActiveServices.java`
- `frameworks/base/services/core/java/com/android/server/location/injector/SystemLocationPowerSaveModeHelper.java`
- `frameworks/base/services/core/java/com/android/server/location/provider/LocationProviderManager.java`
- `frameworks/opt/telephony/src/java/com/android/internal/telephony/RadioModemProxy.java`
- `hardware/interfaces/radio/aidl/android/hardware/radio/modem/IRadioModem.aidl`

#### Android common kernel `android17-6.18-2026-06_r6`

- `kernel/power/suspend.c`
- `drivers/base/power/wakeup.c`
- `mm/vmscan.c`
