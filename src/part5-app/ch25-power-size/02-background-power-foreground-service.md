---
title: 后台功耗与前台服务执行边界
chapter: '25.2'
section: '25.2'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-21'
last_source_verified_at: '2026-12-21'
last_verified_against: AOSP android-17.0.0_r1、内核 android17-6.18-2026-06_r6；2026-12-21 核对 Android Developers 的后台调度、UIDT、FGS、位置、传感器、BAL 和音频文档，AndroidX WorkManager、Google Play services 与 Firebase 迁移说明
confidence: high
sources:
- type: official
  path: https://developer.android.com/training/monitoring-device-state/doze-standby
- type: official
  path: https://developer.android.com/topic/performance/appstandby
- type: official
  path: https://developer.android.com/topic/performance/power/power-details
- type: official
  path: https://developer.android.com/about/versions/16/behavior-changes-all
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/optimize-battery
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/service-types
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/timeout
- type: official
  path: https://developer.android.com/about/versions/14/changes/fgs-types-required
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- type: official
  path: https://developer.android.com/about/versions/oreo/background-location-limits
- type: official
  path: https://developer.android.com/develop/sensors-and-location/location/battery/scenarios
- type: official
  path: https://developers.google.com/android/reference/com/google/android/gms/location/Priority
- type: aosp
  path: frameworks/base/apex/jobscheduler/service/java/com/android/server/DeviceIdleController.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/service/java/com/android/server/usage/AppStandbyController.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/service/java/com/android/server/job/controllers/QuotaController.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/framework/java/android/app/job/JobScheduler.java
- type: aosp
  path: frameworks/base/core/java/android/app/usage/UsageStatsManager.java
- type: aosp
  path: frameworks/base/core/java/android/content/pm/ServiceInfo.java
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 如何才能做好 Android 性能优化？.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - CPU 优化（上）：合理使用线程池，提升 CPU 利用率.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - CPU 优化（下）：减少 CPU 闲置时刻和等待，提升利用率.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 任务调度优化：线程+CPU，提升任务调度优先级.md
- type: aosp
  path: frameworks/base/apex/jobscheduler/framework/java/android/app/job/JobParameters.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/OomAdjuster.java
  status: legacy-reference-preserved
- type: aosp
  path: frameworks/base/core/java/android/content/Context.java
- type: official
  path: https://developer.android.com/develop/background-work/services/foreground-services
  status: legacy-reference-preserved
- type: blog
  path: Clippings/Android 性能优化 - 任务调度优化：线程+CPU，提升任务调度优先级.md
  status: legacy-reference-preserved
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs
- type: official
  path: https://developer.android.com/guide/components/activities/secure-bal
- type: official
  path: https://developer.android.com/about/versions/16/behavior-changes-all#job-quota-opt
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/uidt
- type: official
  path: https://developer.android.com/reference/android/app/job/JobService
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/work/WorkInfo
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/work/WorkRequest.Builder
- type: official
  path: https://developer.android.com/about/versions/15/behavior-changes-15#fgs-boot-completed
- type: official
  path: https://developer.android.com/about/versions/16/behavior-changes-16#health-fitness-permissions
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/handle-user-stopping
- type: official
  path: https://developer.android.com/develop/ui/views/notifications/notification-permission
- type: official
  path: https://developer.android.com/reference/android/app/Service
- type: official
  path: https://developer.android.com/reference/android/content/IntentSender
- type: official
  path: https://developer.android.com/reference/android/app/ActivityOptions
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/send/v2-api
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17
- type: official
  path: https://developer.android.com/about/versions/17/changes/bg-audio
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActiveServices.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/psc/OomAdjusterImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/IntentSender.java
tags:
  - background-power
  - doze
  - app-standby
  - bucket
  - workmanager
  - jobscheduler
  - foreground-service
  - location-power
related_chapters:
- '25.1'
- '25.3'
- '25.4'
- '5.3'
- '11.2'
- '8.5'
last_draft_polish_at: '2026-08-15T14:15:48+08:00'
last_review_finalize_at: '2026-12-21T18:27:11+08:00'
last_rework_at: '2026-12-21T17:40:42+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch25-power-size/13-fgs-timeout-jobscheduler-quota.md
- src/part5-app/ch25-power-size/02-background-power.md
- src/part5-app/ch25-power-size/15-foreground-service-execution-model.md
---

# 后台功耗与前台服务执行边界

后台功耗来自唤醒、网络、定位、传感器和持续计算；前台服务只承载用户可感知的持续任务，同时受类型、启动时机、通知和超时的约束。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`；`main` 分支与预览版行为不作为版本结论。

## 后台唤醒、网络与任务预算

### 治理范围

后台功耗治理关注应用如何控制不可见阶段的资源消耗，本文的主线是其中的执行资格：任务为什么被允许跑、什么时候会被叫停，以及前台服务在这条线上的位置。相邻专题的分工如下：

- Doze（设备空闲低功耗模式）、App Standby（应用待机）和 Job（由系统调度的后台任务）配额的系统实现见 §5.3。
- WakeLock（唤醒锁）、Alarm（定时任务）、定位与 FCM（Firebase Cloud Messaging，Firebase 云消息推送）的横向策略见 §11.2。
- 诊断流程见 §25.1。
- 前台服务（Foreground Service，FGS）超时和 Android 16 Job 配额由本文后半部分集中说明。

我们按四条要求设计后台工作：允许延后的交给系统调度，同一目的的工作可以合并，业务条件失效后可以取消，运行与停止的原因可以观测。系统负责限制 CPU（中央处理器）、网络、Job、Alarm 和位置访问，但它不知道某次同步是否还有业务价值，也不知道某段轨迹何时可以降低采样频率——任务有效期、停止条件和资源预算，只能由应用自己定义。

还有一件事要分清：进程活着，任务也未必能一直跑，因为进程存活、组件生命周期、后台启动资格、Job 配额、资源访问权限是五件不同的事。工作已经进了进程，仍可能因为约束变化、配额用完或服务超时被叫停。


### Android 后台执行限制演进（Doze / App Standby / 待机分组）

后台任务被推迟或者迟迟没有触发时，我们回到三组条件上找原因——后台工作能否执行，至少受它们的共同影响：

- **设备状态**：设备未充电、静止且屏幕关闭一段时间后，可能进入 Doze。对未获豁免的后台应用，系统会暂停网络访问，忽略用于保持 CPU 运行的普通 WakeLock，并把普通 Job、同步和常规 Alarm 推迟到维护窗口或设备退出 Doze 时。
- **应用使用状态**：App Standby Buckets（应用待机分组）根据用户近期与应用的交互情况，对 Job、Alarm 和网络施加不同限制。
- **任务接口与权限**：WorkManager（Jetpack 的持久后台工作调度库）、JobScheduler（Android 系统任务调度器）、AlarmManager 和前台服务各有调度语义、配额、启动资格及权限要求。

[Doze 与 App Standby 官方说明](https://developer.android.com/training/monitoring-device-state/doze-standby)将前两组条件分开定义：Doze 关注整台设备是否空闲，App Standby 关注某个应用近期是否被使用。这两组条件可以同时作用于同一个 WorkManager 任务：应用不可见时，WorkManager 的持久化工作由 JobScheduler 调度。

| 版本阶段 | 后台规则变化 | 应用侧治理动作 |
|----------|--------------|----------------|
| Android 6.0 | 引入 Doze 与 App Standby | 可延后工作迁到 JobScheduler 或 WorkManager；消息到达使用 FCM，避免轮询 |
| Android 8.0 | [后台服务限制](https://developer.android.com/about/versions/oreo/background)默认适用于目标 API 26 及以上的应用；后台定位限频不分目标版本 | 可延期工作改用调度任务；区域触发使用地理围栏，机会式位置使用被动请求 |
| Android 9 | 引入 App Standby Buckets | 测试和监控记录待机分组，区分系统延迟与任务故障 |
| Android 12 | 默认限制以 API 31 及以上为目标的应用从后台启动 FGS；启用 `restricted` 分组（API 30 已有常量，但未启用） | 从用户可见状态或官方豁免场景启动 FGS，并处理 `ForegroundServiceStartNotAllowedException` |
| Android 14 | 以 API 34 及以上为目标时须声明 FGS 类型和该类型要求的权限；创建服务时检查使用中权限 | 一起验证清单声明、启动来源和运行时权限；`shortService` 没有类型专用权限 |
| Android 15 | 目标版本 35 及以上的 `dataSync`、`mediaProcessing` FGS 获得后台运行时限 | 实现 `Service.onTimeout(int, int)`，主动保存进度并停止服务 |
| Android 16 | Job 运行配额覆盖更多情形，包括应用离开前台后继续执行的 Job，以及与 FGS 并行的 Job | 记录停止原因和待执行原因历史；不要用 FGS 规避 Job 配额 |
| Android 17 | 后台音频播放、音频焦点和音量操作受到更严格的生命周期检查 | 媒体任务按 Android 17 的音频资格要求审查，参见 §25.5 |

按 [App Standby Buckets](https://developer.android.com/topic/performance/appstandby) 的说明，Android 13 及以上未获豁免的应用进入 `restricted` 分组后，普通 Job 每天最多有一次集中运行的机会，最长十分钟。即使还有配额，同时也得有至少一个其他 Job 正在运行或等待执行，它可以来自其他应用。应用能运行的 expedited Job（加急任务）也更少，每天最多触发一次 Alarm。这些[资源限制](https://developer.android.com/topic/performance/power/power-details)是排查时的参考值，不保证每天都能拿到一个执行窗口。

在 r1 的 AOSP 实现里，充电不会自动解除这个分组的 Job 配额限制；不过普通 Job 用完配额后，如果设备正在充电、处于空闲状态且电量不低，任务仍有机会运行，需要联网的 Job 还得用非计费网络。Doze 豁免名单中的应用不受待机分组限制。OEM（设备厂商）可以调整分组算法，应用侧应测试不同分组下的表现，别去诱导系统分组。

#### 平台源码中的职责分工

图中画的是哪些组件会影响调度，一次后台任务不一定依次经过所有组件。

<!-- gracker-diagram: a275-02-framework-scheduling-controls -->
![设备空闲与待机分组分别约束Job](../../assets/diagrams/ch25/a275-02-framework-scheduling-controls.png)

`DeviceIdleController` 管理设备空闲与维护窗口，`AppStandbyController` 管理待机分组，`QuotaController` 参与 Job 配额计算。内核记录系统挂起和唤醒源（wakeup source）的活动，并不认识 `STANDBY_BUCKET_RARE` 这类框架层概念。要判断某个 Job 和一次唤醒有没有关系，得把框架调度信息、应用任务日志和内核事件放到同一条时间线上对照。

平台源码我们可以从这些入口开始核对：

- [`DeviceIdleController.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/DeviceIdleController.java)：Doze 状态机、白名单和维护过程。
- [`AppStandbyController.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/usage/AppStandbyController.java)：待机分组的框架实现与事件处理。
- [`QuotaController.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/job/controllers/QuotaController.java)：Job 配额约束。
- [`JobScheduler.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/framework/java/android/app/job/JobScheduler.java)：调度接口和待执行原因。已经开始执行的 Job 为什么被叫停，要看 [`JobParameters.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/framework/java/android/app/job/JobParameters.java)。
- [`UsageStatsManager.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/usage/UsageStatsManager.java)：`ACTIVE`、`WORKING_SET`、`FREQUENT`、`RARE`、`RESTRICTED` 等待机分组常量。
- [`ServiceInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/ServiceInfo.java)：`FOREGROUND_SERVICE_TYPE_*` 常量及服务类型定义。
- [`drivers/base/power/wakeup.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/base/power/wakeup.c) 与 [`kernel/power/suspend.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/power/suspend.c)：内核基线中的 wakeup source 和系统休眠入口。

应用可以通过 `UsageStatsManager.getAppStandbyBucket()` 读取自己的当前分组。Android 16（API 36）起，用 [`JobScheduler.getPendingJobReasonsHistory(jobId)`](https://developer.android.com/reference/android/app/job/JobScheduler#getPendingJobReasonsHistory(int)) 查看这个 Job 在不同时间点有哪些约束没满足。记录间隔不固定，历史会截断，重启后也不保留。排查偶发延迟时要及时采集，别等到设备重启后再查。

评审一个后台任务时，我们可以连续追问：

- 任务是否由用户刚刚发起，用户是否正在等待结果？
- 结果允许延迟到什么时刻，超过时限后还有没有执行价值？
- 网络、充电、空闲、电量等条件中，哪些是业务要求？
- 重复触发时应保留旧工作、替换旧工作，还是追加新工作？
- 页面关闭、退出账号、权限撤销或数据已被删除时，谁负责取消任务？
- 任务被系统停止后，哪些进度可以安全恢复，哪些步骤必须保证幂等，也就是重复执行不会产生额外副作用？

### 后台任务最佳实践

我们把后台任务按时效和用户可见性分类，这比按业务模块分类更有用。用户正在等待的工作走即时路径，需要可靠完成但允许延后的走 WorkManager；周期同步和维护用带约束的持久化调度，只为维持进程活跃的轮询直接删掉。官方的[后台任务耗电优化指南](https://developer.android.com/develop/background-work/background-tasks/optimize-battery)也建议检查任务是否重复、约束是否合理，以及任务为何被系统停止。

| 任务类型 | 推荐 API | 功耗治理点 | 不建议的做法 |
|----------|----------|------------|--------------|
| 用户发起的长时间上传、下载 | API 34 起可选用户发起的数据传输任务（UIDT）；也可评估 `dataSync` FGS | 显示进度，提供取消入口，定义中断后的恢复方式 | 把自动同步当作用户发起的传输 |
| 本地导出 | 可延后时用 WorkManager；用户需要持续看到进度时评估 `dataSync` FGS | 区分本地处理与网络传输，短时紧急工作可评估加急工作 | 为纯本地任务申请 UIDT |
| 可靠但可延后的同步 | WorkManager `OneTimeWorkRequest` | 设置网络、充电、电量不低等约束；同类任务用唯一工作合并 | 每个业务各起一个周期线程 |
| 周期性刷新 | WorkManager 周期工作或 JobScheduler | 根据数据时效设置周期；后台只同步必要数据 | 用短周期轮询模拟即时消息 |
| 缓存清理、日志压缩、索引构建 | WorkManager / JobScheduler 空闲与充电约束 | 只在空闲、充电、非低电量时运行；任务可中断 | 应用启动后立刻扫描全部文件 |
| 即时消息 | FCM | 旧版消息只为时效性强、用户可见的通知设置高优先级，负载带上展示所需信息 | 收到推送后再发起多轮网络请求 |

Android 的 [Doze 指南](https://developer.android.com/training/monitoring-device-state/doze-standby)已将 FCM 的 `AndroidConfig` v1 标为弃用，建议迁移。注意 [Firebase 迁移指南](https://firebase.google.com/docs/cloud-messaging/send/v2-api)仍将 `AndroidConfigV2` 标为预览版，客户端 SDK 处于早期访问阶段。接入前要核对服务端配置和客户端回调。新版按消息类型决定紧急程度：`RemoteNotification` 用于时效性强的可见通知，`BackgroundSync` 用于可延后的静默同步。

下面是批量同步收件箱的调度片段，假设项目已实现 `InboxSyncWorker`。这项工作可以等到网络不计费、电量不低时再跑。重试的初始退避时间由业务传入，后续重试间隔按指数退避策略延长。

```kotlin
fun enqueueBulkInboxSync(
    context: Context,
    retryBackoffMillis: Long,
) {
    require(
        retryBackoffMillis in
            WorkRequest.MIN_BACKOFF_MILLIS..WorkRequest.MAX_BACKOFF_MILLIS
    )

    val constraints = Constraints.Builder()
        .setRequiredNetworkType(NetworkType.UNMETERED)
        .setRequiresBatteryNotLow(true)
        .build()

    val request = OneTimeWorkRequestBuilder<InboxSyncWorker>()
        .setConstraints(constraints)
        .setBackoffCriteria(
            BackoffPolicy.EXPONENTIAL,
            retryBackoffMillis,
            TimeUnit.MILLISECONDS,
        )
        .addTag("inbox-sync")
        .build()

    WorkManager.getInstance(context).enqueueUniqueWork(
        "inbox-sync",
        ExistingWorkPolicy.KEEP,
        request,
    )
}
```

示例假定已导入 `java.util.concurrent.TimeUnit`。`UNMETERED` 表示非计费网络约束，`BatteryNotLow` 表示电量过低时不运行；两者会减少高成本网络与低电量阶段的执行，但也会增加等待时间，只适合允许延迟的批量同步。

`KEEP` 表示同名工作尚未结束时忽略新请求；如果新请求代表更新后的用户意图，应重新评估 `REPLACE` 或 `APPEND_OR_REPLACE`。

上例中，Worker（WorkManager 的任务执行单元）返回 `Result.retry()` 时会按设置的策略退避。WorkManager 2.11.0 起还提供实验性的 [`setBackoffForSystemInterruptions()`](https://developer.android.com/reference/kotlin/androidx/work/WorkRequest.Builder)，显式启用后，系统造成的中断也使用该策略。网络请求自身的超时和幂等仍要单独设计。

收件箱一直没更新，先看 Worker 有没有开始过。一次都没开始，就查网络、电量、Doze、待机分组和调度队列。开始过又回到队列，再区分主动重试和系统中断：

- WorkManager 2.9.0 起，Kotlin 读 [`WorkInfo.stopReason`](https://developer.android.com/reference/kotlin/androidx/work/WorkInfo#stopReason)，Java 调用 `getStopReason()`。`runAttemptCount > 0` 且状态为 `ENQUEUED`，也可能是 Worker 主动返回了 `Result.retry()`，这时原因是 `STOP_REASON_NOT_STOPPED`。
- 直接使用 JobScheduler 时，API 31 起在 `JobService.onStopJob()` 里读 [`JobParameters.getStopReason()`](https://developer.android.com/reference/android/app/job/JobParameters#getStopReason())。低版本没有这个接口。停止原因用于诊断，单凭它决定不了是否重放业务操作。Android 14 及以上，Job 频繁超时可能让应用进入 `restricted` 分组。

Android 16 进一步扩大了 Job 运行配额的适用范围：

- 应用在前台启动的 Job，如果应用离开可见状态后仍继续运行，会受配额约束。
- 与前台服务同时运行的 Job 也受配额约束。
- 这些变化会影响直接使用 JobScheduler 的任务，也会影响基于它实现的 WorkManager 和 DownloadManager（系统下载管理器）。
- `ACTIVE` 分组拥有较宽裕的运行配额，但仍有上限。

这些变化适用于运行在 [Android 16](https://developer.android.com/about/versions/16/behavior-changes-all#job-quota-opt) 和 Android 17 上的应用，不取决于目标 SDK。这里说的是普通和加急 Job；UIDT 的条件见 §5.4。旧代码里用来标记前台重要性的 `setImportantWhileForeground()` 已在 API 31 弃用，Android 16 起不再生效。短时紧急工作可评估加急任务，仍要考虑后台配额。

使用 [WorkManager 加急工作](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)（2.7.0 起）时，还要考虑 Android 12 之前的设备。WorkManager 可能用 FGS 执行这类任务，必须按 Worker 类型实现 `getForegroundInfoAsync()` 或 `getForegroundInfo()` 来提供通知，否则可能在运行时崩溃。

要还原一次调度，我们至少记录这些字段：

| 字段 | 用途 |
|------|------|
| `task_name` | 区分业务任务，避免只看到 Worker 类名 |
| `trigger_source` | 标记来自用户动作、推送、周期任务、冷启动补偿还是重试 |
| `visible_to_user` | 记录任务是否对用户可见，另查启动来源、类型权限与配额 |
| `constraints` | 回放时知道任务为什么没到运行条件 |
| `standby_bucket` | 解释 Job / WorkManager 延迟和配额变化 |
| `stop_reason` | 区分配额、超时、约束变化、取消与其他系统停止原因 |
| `attempt` / `enqueue_time` / `start_time` / `end_time` | 按每次尝试分别计算排队时长和执行耗时，统计重试次数 |
| `network_bytes` / `cpu_time_ms` | 和 §25.1 的 BatteryStats / Perfetto 数据对齐 |

统一封装能一致地记录调度语义，平台差异则要留在记录里让人看得见。业务仍需明确时效、幂等键、取消条件和数据归属；基础组件负责记录调度接口、系统约束、停止原因和资源用量。一个 Worker 为什么被排队、停止或重复触发，答案在这些记录里，只改它的执行逻辑是回答不了的。


### 前台服务的适用场景

后台任务需要持续运行、又要让用户知道它在跑时，我们会考虑前台服务。它适用于用户明确知道且希望持续进行的工作，例如导航、通话、媒体播放或运动记录；拿它做进程保活，是用错了地方。Doze、Job 配额、后台启动限制和受保护资源的权限检查，在它运行期间照常生效。

评审 FGS 时，我们应分别确认业务是否对用户可感知、当前能否启动、Manifest 类型与权限是否匹配、while-in-use 资源能否访问，以及类型运行时限是否满足。位置权限和后台启动资格是两道独立门槛，服务内部启动的 Worker 或 Job 也继续受自身配额约束。完整的类型、晋升、WIU、超时与停止语义由下一部分集中展开。

### 后台定位与传感器管控

从 Android 8.0 起，无论目标 SDK 是多少，系统通常每小时只为后台应用计算几次新位置。批量回调里可以有更密的历史点，但回调本身仍可能每小时只有几次。长期请求接近实时的位置会明显缩短续航，缩短请求间隔也保证不了准点到达。

区域进入或离开可使用 Geofencing API（地理围栏接口），允许延迟的轨迹可使用批量位置；只希望复用其他客户端已经计算的位置时，可使用被动请求。参见[后台位置限制](https://developer.android.com/about/versions/oreo/background-location-limits)和[位置功耗场景指南](https://developer.android.com/develop/sensors-and-location/location/battery/scenarios)。

| 场景 | 推荐策略 | 功耗边界 |
|------|----------|----------|
| 地图、导航、运动记录 | 只在页面显示时按需请求；离开页面还要持续导航或记录时评估 `location` FGS | 提交前台服务通知，场景结束立即注销监听并停止服务 |
| 到店提醒、区域进入或离开 | Geofencing API | 根据业务时效设置停留延迟和响应时间，不假设秒级到达 |
| 天气、城市级推荐等机会式需求 | 被动位置或低功耗请求 | 被动请求可能长期没有结果，不能用来承诺时限 |
| 允许延迟上传的轨迹 | 批量位置 | 接受批量回调延迟，避免持续高精度上传 |
| 仅为刷新首页内容 | 前台按需获取或使用仍符合时效的最近位置 | 不在后台持续订阅位置 |

下面用 Google Play services 的 [`LocationRequest.Builder`](https://developers.google.com/android/reference/com/google/android/gms/location/LocationRequest.Builder) 构造被动请求，不要导入同名的 `android.location.LocationRequest`。参数范围是示例的业务约束。即便最大延迟达到请求间隔的两倍，设备也不一定批量回调；处理被动或批量结果时，要按位置时间戳检查顺序和时效。

```kotlin
fun buildPassiveLocationRequest(
    desiredIntervalMillis: Long,
    minUpdateIntervalMillis: Long,
    maxUpdateDelayMillis: Long,
): LocationRequest {
    require(desiredIntervalMillis > 0L)
    require(minUpdateIntervalMillis in 1L..desiredIntervalMillis)
    require(maxUpdateDelayMillis >= desiredIntervalMillis)

    return LocationRequest.Builder(
        Priority.PRIORITY_PASSIVE,
        desiredIntervalMillis,
    )
        .setMinUpdateIntervalMillis(minUpdateIntervalMillis)
        .setMaxUpdateDelayMillis(maxUpdateDelayMillis)
        .build()
}
```

当前 Google Play services API 使用 `Priority.PRIORITY_PASSIVE`。这种请求不会为了自己额外计算位置，只接收其他客户端产生的位置，因此可能没有任何回调。

`desiredIntervalMillis` 同样只是期望值。业务如果要在规定时间内拿到位置，应在用户可见阶段使用与精度需求匹配的优先级，并限制持续时间，避免把被动请求悄悄改成长时间 `PRIORITY_HIGH_ACCURACY`。参见 [`Priority` API](https://developers.google.com/android/reference/com/google/android/gms/location/Priority)。

Android 14 起，目标 API 34 及以上的 `health` FGS 要声明 `FOREGROUND_SERVICE_HEALTH`，还得满足至少一项类型前提，例如声明 `HIGH_SAMPLING_RATE_SENSORS`、获授 `ACTIVITY_RECOGNITION` 或相应的健康数据读取权限。能用 `health` 类型，和能读心率是两回事。身体传感器的权限按系统版本区分：

- API 35 及以下的身体传感器使用 `BODY_SENSORS`。
- 设备和目标 API 都达到 36 时，改用相应的细分读取权限，例如 `READ_HEART_RATE`、`READ_SKIN_TEMPERATURE`、`READ_OXYGEN_SATURATION`。手机应用[迁移到细分权限](https://developer.android.com/about/versions/16/behavior-changes-16#health-fitness-permissions)时还要声明展示隐私政策的 Activity。旧目标版本仍需核对兼容授权路径。
- API 33～35 的后台身体传感器访问需要 `BODY_SENSORS_BACKGROUND`；在 API 36 及以上且 target ≥36 时改用 `READ_HEALTH_DATA_IN_BACKGROUND`。

这些权限决定能否访问数据，FGS 后台启动资格仍需独立检查。具体类型与前提条件以[前台服务类型文档](https://developer.android.com/develop/background-work/services/fgs/service-types)为准。

落到应用侧，我们把定位和传感器都按采样预算管理：


- 每个业务声明采样目的、前后台状态、精度、最短间隔、最长持续时间。
- 页面不可见后降级采样；任务结束、权限撤销、账号退出时释放监听。
- 多业务复用一个位置源，避免首页、推荐、风控、埋点各自启动一套请求。
- 在同一时间范围内关联 GNSS（全球卫星导航系统）、传感器、CPU 和网络数据，再用 §25.1 的 BatteryStats 与 Perfetto（Android 系统追踪工具）分析归因。

### 后台任务回归守门

做后台功耗回归时，我们要同时覆盖调度结果和资源消耗：只检查任务是否成功，会漏掉重复执行和过度重试；只检查总耗电，又难以定位责任业务。测试至少记录后台唤醒、排队与运行时长、停止原因、CPU 时间、网络流量、位置请求和 FGS 持续时间。

在 Android 12 及以上的专用测试机上，分开测 Doze 和 `restricted`。下面是主机端 Bash 命令，分段执行。先确认设备没有其他电池模拟或强制空闲设置，保存需要的 BatteryStats 数据，`--reset` 会清空统计。

```bash
pkg=com.example.app
original_bucket=$(adb shell am get-standby-bucket "$pkg")
printf '原分组：%s\n' "$original_bucket"
# 确认读到可恢复的分组编号后再继续
adb shell dumpsys battery unplug
adb shell dumpsys batterystats --reset
adb shell dumpsys deviceidle force-idle
adb shell dumpsys deviceidle
# 观察排队状态，解除强制空闲后再看任务是否恢复
adb shell dumpsys deviceidle unforce
adb shell dumpsys deviceidle
adb shell am set-standby-bucket "$pkg" restricted
adb shell am get-standby-bucket "$pkg"
# 观察分组限制后，恢复原值并复查
adb shell am set-standby-bucket "$pkg" "$original_bucket"
adb shell dumpsys battery reset
adb shell am get-standby-bucket "$pkg"
```

在 `android-17.0.0_r1` 中，`get-standby-bucket` 返回编号，`set-standby-bucket` 也接受编号。先确认镜像支持数字回写、原分组可设置；读数异常或应用享有豁免时不要强行改组。中途退出也要解除强制空闲、恢复分组和电池状态。强制分组能复现这个条件下的行为，预测不了设备何时会自动把应用分到这里。

回归场景里的息屏时长和推送条数，要从本业务推出来：测试周期应覆盖本业务完整的调度、超时和重试窗口，事件数量来自线上基线或明确的容量目标。测试分五步进行：

1. 记录开始时间，清理测试任务并重置 BatteryStats。
2. 执行业务场景，覆盖网络变化、任务重复触发、退出账号、权限撤销和进程重启。
3. 分别在正常状态、Doze 和目标待机分组下运行。
4. 导出 bugreport（Android 系统诊断报告）、Perfetto 轨迹、WorkManager 或 JobScheduler 原因，以及应用任务日志。
5. 按时间关联每次唤醒、任务状态变化和资源用量，与稳定版本的分布比较。

多种资源各算各的：CPU 下降可能伴随位置请求增加，网络流量减少也可能伴随 FGS 时间增长。每类资源应有独立预算，每个超限项都要能定位到任务名和责任业务。

### 后台任务小结

后台功耗治理要回答三个问题：任务为何此时执行，系统为何允许它执行，它何时必须停止。Doze 描述设备空闲，App Standby Buckets 描述应用使用状态，任务接口与权限决定具体执行资格；三者各管一段，合起来才是完整的执行资格。

应用侧需要明确任务时效、约束、幂等、取消条件、停止原因和资源预算。评审时我们把框架源码与 `android17-6.18-2026-06_r6` 内核侧事实分层使用：框架说明调度与配额决定，内核说明休眠和唤醒的事实。§25.3 统一说明 WakeLock、Alarm 与 WorkManager 的唤醒价值、延后或合并规则，以及如何稳定复现。

## 前台服务类型、启动与停止语义

后台任务需要持续运行时，我们先判断它是否符合前台服务场景。类型声明只负责说明用途，后台启动限制、及时停止和资源释放仍要各自处理。

前台服务用于承载用户已经知晓、离开页面后仍需继续的工作，例如播放、导航、通话和屏幕采集。它要求应用提交通知，也会让承载进程较难被回收，但不会让应用独占 CPU、无限运行，或者随时从后台启动服务、打开页面。

Android 17 沿用了 Android 12 至 Android 16 逐步增加的 FGS 限制，并新增两处需要单独处理的 API 37 规则：

- 后台音频交互需要合法的非 `shortService` FGS；以 API 37 为目标时，FGS 还要具有 while-in-use（WIU，“仅在使用期间”）能力。这里的 WIU 能力表示 FGS 来自用户可感知的交互上下文，因而可以继续执行需要“正在使用”状态的受保护操作；闹钟音频有受限例外。
- `IntentSender.sendIntent()` 纳入后台 Activity 启动（Background Activity Launch，BAL）的发送方显式授权规则。BAL 管的是应用不在前台时能否打开 Activity，与能否启动 FGS 不是同一项许可。

### 1. FGS 启动的三道检查

工程上最容易出现的误判，是把“能调用 `startForegroundService()`”“能晋升为 FGS”“能访问敏感资源”当成同一个条件。系统分别判断三个问题：

| 检查 | 发生时机 | 典型失败 |
|---|---|---|
| 调用方能否从当前状态启动 FGS | `startForegroundService()` 请求进入 ActivityManagerService（AMS，`system_server` 中负责应用组件生命周期和进程管理的核心服务）时 | `ForegroundServiceStartNotAllowedException` |
| Service 能否按 AndroidManifest.xml（文中简称 Manifest）声明的类型晋升 | `startForeground()` 进入 `ActiveServices.setServiceForegroundInnerLocked()` 时 | 启动资格变化或额度耗尽可抛 `ForegroundServiceStartNotAllowedException`；类型和权限错误另见 §3.3 |
| 晋升后能否访问目标资源并继续运行 | 类型权限、WIU 能力、运行时额度和具体子系统再次检查时 | 资源访问被拒、`onTimeout()`、ANR 或 `RemoteServiceException` |

ANR（Application Not Responding，应用无响应）不一定是主线程卡死。即使主线程还能处理消息，`shortService` 超时后迟迟不退出也会触发 ANR。另一类故障是系统向应用进程投递的 `RemoteServiceException`，它和 Binder（Android 的跨进程调用机制）调用中的 `RemoteException` 是两回事。

比如，实际按高优先级送达的 FCM 消息可能临时允许应用从后台启动 FGS。此时能否使用摄像头、麦克风或位置，还得看 WIU 和资源权限。即使服务已经在运行，打开 Activity 也要另查 BAL。

这张图把主状态变化压缩成一条可用于日志设计的路径：图中的 `ServiceRecord` 是 AMS 为每个 Service 保存的内部运行记录，不是应用可以创建或持有的公开对象。

沿着这条路径，我们分别记录启动资格、服务回调中的及时晋升、类型校验和后续运行约束；失败路径各自取证。

<!-- gracker-diagram: a275-05-fgs-start-promotion-runtime -->
![FGS启动、晋升与持续运行是三次检查](../../assets/diagrams/ch25/a275-05-fgs-start-promotion-runtime.png)

`startForeground()` 正常返回，能否据此认定服务已在前台？在 `android-17.0.0_r1` 中，应用操作策略（AppOps）返回 `MODE_IGNORED` 或某些后台限制生效时，`ActiveServices` 可以只记警告，忽略晋升请求。遇到调用没抛异常、服务状态却不对的情况，按 §10.1 对照 `isForeground` 和系统日志。即使确认晋升，资源访问、时间额度、用户停止和进程回收仍要分开看。

### 2. 从 `startForegroundService()` 到 `startForeground()`

#### 2.1 两段式调用的职责

调用方通过 `Context.startForegroundService()` 请求系统启动 Service。Service 收到生命周期回调后，应尽快调用 `startForeground()`，提交非零通知 ID、通知对象和本次使用的 FGS 类型。[启动指南](https://developer.android.com/develop/background-work/services/fgs/launch)要求通知优先级至少为 `PRIORITY_LOW`。

`android-17.0.0_r1` 的 `ActiveServices.scheduleServiceForegroundTransitionTimeoutLocked()` 会启动晋升计时器。计时器到期后，`serviceForegroundTimeout()` 停止仍在等待晋升的服务，并准备 ANR 记录；Service 在等待期间被提前销毁时，`serviceForegroundCrash()` 可向应用投递 `ForegroundServiceDidNotStartInTimeException`。

AOSP 中，`ActivityManagerConstants.DEFAULT_SERVICE_START_FOREGROUND_TIMEOUT_MS` 默认为 30 秒，超时后默认再延迟 10 秒处理 ANR。系统组件通过 DeviceConfig（系统动态配置机制）读取这两个值，设备上的实际配置可能与默认值不同。系统在向应用进程发送服务启动参数前就开始计时，冷启动时的主线程排队和依赖初始化都可能占用这段时间，所以 Service 进入回调后应尽早调用 `startForeground()`。

#### 2.2 晋升前的初始化时机

如果在 `onCreate()` 里同步创建数据库、恢复大对象、连接网络或等 Binder 调用返回，主线程可能一直排不到 `startForeground()`。计时器从系统安排晋升检查时开始计时，进程冷启动的全部耗时并不都算在里面；也不要把 AOSP 默认值当作可用的初始化预算。

更稳妥的顺序，我们按下面的步骤走：

1. 预先创建通知渠道。
2. Service 进入回调后立即构造轻量通知并调用 `startForeground()`。
3. 把业务工作交给可取消的异步任务。
4. 工作完成、失败或取消时停止服务。只有一个请求时可直接调用 `stopSelf()`；多次启动要处理完成顺序，见 §3.2。

FGS 不会把 Service 回调移出主线程。`onCreate()`、`onStartCommand()`、`onTimeout()` 默认仍由应用主线程接收，重 I/O 和计算要转移到合适的执行器。

<!-- gracker-diagram: a275-06-promotion-before-heavy-initialization -->
![先轻量晋升，再启动可取消业务](../../assets/diagrams/ch25/a275-06-promotion-before-heavy-initialization.png)

图：冷启动、主线程排队和初始化会占用晋升窗口；通知与晋升不等待业务完成。

### 3. 类型声明与晋升时校验

#### 3.1 公开的类型集合

下表按 API 37 列出公开类型，旧版本未必全都支持。以 API 29 及以上为目标时，持续定位要声明 `location`；以 API 30 及以上为目标时，使用相机、麦克风要分别声明 `camera`、`microphone`。Android 14 起，目标 API 34 及以上的应用须为每个 FGS 声明适当的类型、基础权限和适用的类型专用权限。类型专用权限是普通权限，访问资源仍然要靠运行时授权。通过 Google Play 分发时还要按要求在 Play Console 申报类型。

| 类型 | 适用工作 | 额外条件摘要 |
|---|---|---|
| `dataSync` | 上传、下载、备份、恢复、导入导出 | `FOREGROUND_SERVICE_DATA_SYNC`；以 API 35+ 为目标时受 6 小时额度约束 |
| `mediaPlayback` | 音乐、视频、有声内容播放 | `FOREGROUND_SERVICE_MEDIA_PLAYBACK`；建议配合 Media3 的播放会话组件 `MediaSessionService` |
| `phoneCall` | Telecom 框架通过 `ConnectionService` 管理的持续通话 | `FOREGROUND_SERVICE_PHONE_CALL`，并持有 `MANAGE_OWN_CALLS` 或默认拨号角色 |
| `location` | 导航、位置共享、持续定位 | `FOREGROUND_SERVICE_LOCATION`，位置服务已开启，获授粗略或精确位置权限；另查 WIU |
| `connectedDevice` | 蓝牙、Wi-Fi、USB、NFC、超宽带（UWB）等设备交互 | `FOREGROUND_SERVICE_CONNECTED_DEVICE`，并满足至少一项设备访问前提 |
| `mediaProjection` | `MediaProjection` 屏幕采集 | `FOREGROUND_SERVICE_MEDIA_PROJECTION`；先取得用户同意，再启动 FGS，之后调用 `getMediaProjection()` |
| `camera` | 持续相机使用 | `FOREGROUND_SERVICE_CAMERA` 和 `CAMERA`；受 WIU 约束 |
| `microphone` | 录音、语音通信 | `FOREGROUND_SERVICE_MICROPHONE` 和录音权限；受 WIU 约束 |
| `health` | 运动、健康传感器采集 | `FOREGROUND_SERVICE_HEALTH`，并满足前文列出的至少一项类型前提；另查数据读取权限 |
| `remoteMessaging` | 跨设备消息连续性 | `FOREGROUND_SERVICE_REMOTE_MESSAGING` |
| `shortService` | 约 3 分钟内完成的关键短任务 | 无类型专用权限；仍需 `FOREGROUND_SERVICE` |
| `mediaProcessing` | 视频、图片等离线媒体处理 | `FOREGROUND_SERVICE_MEDIA_PROCESSING`；以 API 35+ 为目标时受 6 小时额度约束 |
| `specialUse` | 其他有效且无法归类的 FGS 场景 | `FOREGROUND_SERVICE_SPECIAL_USE`，Manifest 中说明子类型，并接受商店审核 |
| `systemExempted` | 满足平台指定资格的场景 | `FOREGROUND_SERVICE_SYSTEM_EXEMPTED`；仅声明权限不够，还要满足系统规定的资格 |

`ServiceInfo` 里还有个隐藏的 `fileManagement` 常量。`ForegroundServiceTypePolicy` 定义了策略对象，却没有注册它。单独传入这个未知类型时，策略查询会回退到 `none`；组合里有 `specialUse` 时，`ActiveServices` 传入的回退类型是 `specialUse`。这些回退行为，和三方应用能否使用 `fileManagement` 是两回事。`FOREGROUND_SERVICE_TYPE_NONE` 也已弃用，目标 API 34 及以上仍要声明一个有效类型。

类型描述业务目的。晋升时系统校验声明、类型权限和运行前提，Camera、Audio、Location、MediaProjection 等子系统在访问资源时还会检查权限和状态。仅凭某一刻没在用硬件，系统会不会移除通知、会不会把服务降为普通 Service，都还下不了结论。

#### 3.2 Manifest 类型与运行时类型

这段 Manifest 为一个 `dataSync` 服务声明基础权限和类型，通知权限用于常规通知展示：

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application>
        <service
            android:name=".SyncService"
            android:exported="false"
            android:foregroundServiceType="dataSync" />
    </application>
</manifest>
```

从 Android 13（API 33）起，拒绝 [`POST_NOTIFICATIONS`](https://developer.android.com/develop/ui/views/notifications/notification-permission) 不会阻止原本合法的 FGS 启动，服务仍须提交通知。上例的普通同步通知不会出现在通知抽屉，用户仍可在任务管理器中看到提示。媒体会话通知和符合条件的自管理通话通知有例外。目标 API 32 及以下的应用被拒一次后，通常要等重装或把目标版本升到 API 33 及以上才会再弹授权提示。

下面是单次同步的 Kotlin 片段，使用 `compileSdk` 35 及以上、AndroidX Core 1.12.0 及以上和 Kotlin 协程。通知 ID、`buildNotification()`、`runSync()` 和延期调度函数 `enqueueConstrainedWork()` 由应用提供。示例假定这次同步允许延期。

```kotlin
class SyncService : Service() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = buildNotification()
        try {
            ServiceCompat.startForeground(
                this, NOTIFICATION_ID, notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
            )
        } catch (e: IllegalStateException) {
            if (Build.VERSION.SDK_INT < 31 || e !is ForegroundServiceStartNotAllowedException) {
                throw e
            }
            stopSelf(startId)
            enqueueConstrainedWork(applicationContext)
            return START_NOT_STICKY
        }

        scope.launch {
            try {
                runSync()
            } finally {
                stopSelf(startId)
            }
        }
        return START_NOT_STICKY
    }

    override fun onTimeout(startId: Int, fgsType: Int) {
        scope.cancel("FGS time limit reached")
        stopSelf()
    }

    override fun onDestroy() {
        scope.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
```

`buildNotification()` 应只读取内存中的轻量状态，通知渠道应在更早阶段创建。`stopForeground(int)` 只让服务退出前台，不会停止服务。`stopForeground(boolean)` 自 API 33 起弃用；要移除通知或解除它与服务的关联，分别用 `STOP_FOREGROUND_REMOVE` 或 `STOP_FOREGROUND_DETACH`。任务结束时仍要调用 `stopSelf()` 或由其他组件调用 `stopService()`。

`startId` 是系统为每次 Service 启动请求递增分配的编号。`stopSelf(startId)` 只会在该编号仍是最新请求时停止服务，可避免旧请求结束时误停更新的启动请求；它的另一面是不会等待更早的异步任务完成——最新请求先结束时，仍会停止整个 Service，触发 `onDestroy()` 取消旧工作。所以并发请求需要业务队列、合并规则或任务计数；超时路径取消全部工作后直接 `stopSelf()`，避免依赖可能过时的 startId。真实项目还要让 `runSync()` 支持协作式取消，并做到幂等恢复，也就是同一任务重试多次不会重复写入结果或产生额外副作用。

<!-- gracker-diagram: a275-08-start-id-is-not-task-reference-count -->
![最新startId先完成仍会停止整个Service](../../assets/diagrams/ch25/a275-08-start-id-is-not-task-reference-count.png)

图：`startId` 标识启动请求，不是未完成任务的数量。超时时取消全部工作并调用 `stopSelf()`，避免旧编号阻止停止。

调用入口这里，我们要记录用户动作，并处理当前状态不准启动 FGS 的结果：

```kotlin
fun startUserRequestedSync(context: Context) {
    val intent = Intent(context, SyncService::class.java)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        startSyncOnApi31(context, intent)
    } else {
        ContextCompat.startForegroundService(context, intent)
    }
}

@androidx.annotation.RequiresApi(31)
private fun startSyncOnApi31(context: Context, intent: Intent) {
    try {
        ContextCompat.startForegroundService(context, intent)
    } catch (e: ForegroundServiceStartNotAllowedException) {
        enqueueConstrainedWork(context)
    }
}
```

为什么两处都要处理 `ForegroundServiceStartNotAllowedException`？调用方只能捕获启动请求当场抛出的异常。等 Service 调用 `startForeground()` 时，启动资格可能已经失效，类型额度也可能已经耗尽。此时由 Service 停止这次工作，允许延期才转交调度器，否则提示用户重试。类型或权限错误要查清单和运行前提，别当作临时拒绝反复重试。

#### 3.3 `ActiveServices` 的四类校验结果

`setServiceForegroundInnerLocked()` 先读取 Manifest 类型。运行时类型必须是 Manifest 类型位集合的子集，否则抛出 `IllegalArgumentException`。随后 `validateForegroundServiceType()` 调用 `ForegroundServiceTypePolicy`，我们把结果映射为：

- 未声明有效类型：`MissingForegroundServiceTypeException` 或 `InvalidForegroundServiceTypeException`。
- 类型专用权限或运行前提不满足：`SecurityException`。
- 兼容阶段的宽松拒绝：记录警告；是否强制取决于目标 SDK 和兼容开关。兼容开关是系统按应用单独启停行为变化的测试或迁移机制。
- 校验通过：记录类型、进入 FGS 状态并发布通知。

多个类型可以按位组合，但每个类型的权限和前提都要满足。`shortService` 与其他类型组合时会被系统忽略，服务按其他类型运行，也失去 short 类型的约 3 分钟语义。拿组合类型规避类型要求，是行不通的。


### 4. 后台启动许可与 WIU 能力

#### 4.1 后台启动例外的来源与时效

排查后台启动失败，我们先问许可从哪里来。Android 12 起，目标 API 31 及以上的应用从后台启动 FGS，默认会被系统拒绝。跨应用启动时，这条限制要求双方的目标 API 都达到 31。用户界面交互、用户请求的精确闹钟、实际按高优先级送达的 FCM、特定系统广播或角色、NFC 交易等都可能构成例外，具体要看[后台启动条件](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)：

- 通过配套设备管理器启动，还要声明相应的后台启动权限，优先用 `REQUEST_COMPANION_START_FOREGROUND_SERVICES_FROM_BACKGROUND`。
- Android 15 起，目标 API 35 及以上的应用要靠 `SYSTEM_ALERT_WINDOW` 获得例外，调用时还得有可见的悬浮窗。
- `BOOT_COMPLETED` 只放行部分类型。Android 14 起，目标 API 34 及以上的开机广播例外对 `microphone` 无效；[Android 15 起](https://developer.android.com/about/versions/15/behavior-changes-15#fgs-boot-completed)，目标 API 35 及以上还禁止 `camera`、`dataSync`、`mediaPlayback`、`mediaProjection` 和 `phoneCall`。不要从开机广播启动上面的 `SyncService`。

旧版 FCM 消息可能被降为普通优先级。在 `onMessageReceived()` 中检查 `RemoteMessage.getPriority()`，不要只看服务端发送时设置的优先级。即使消息没有降级，临时许可也可能在异步处理期间过期。

在框架侧，按 UID 查 `ActivityManagerService.mFgsStartTempAllowList`，可以核对到期时间、原因码、原因文本和授权调用方 UID。`ActiveServices` 查询到有效条目时会用其中的原因码判断能否放行。经 `DeviceIdleController` 加入临时名单时，授权时长还可能受 DeviceConfig 上限约束。不要把消息回调的处理时限当成 FGS 启动许可的有效期。

Doze 临时豁免和 FGS 启动许可可能来自同一次授权，但生效条件不同。UID 出现在启动许可名单里，与进程是否已获得 FGS 对应的内存回收优先级，是两回事；后者要看 `OomAdjusterImpl` 计算出的进程状态。

#### 4.2 WIU 能力的独立检查

Camera、Microphone、Location 和部分 Health 场景依赖 while-in-use 权限。这类权限只在应用处于用户可感知的使用状态时生效。应用即使已获授权，处于后台时 `checkSelfPermission()` 仍可能返回 `PERMISSION_GRANTED`，这只说明用户授予过“使用期间可用”的权限；后台进程当前是否可以访问资源，还要另行判断。

Android 14 之前，即使服务能启动，也可能要等到访问资源时才失败。Android 14 起，目标 API 34 及以上的应用在创建这类 FGS 时就要满足权限前提。缺少当前有效的授权且不符合 WIU 例外时，可能在晋升阶段就抛出 `SecurityException`。通用后台启动例外不保证 WIU 能力。

以导航为例，用户在可见 Activity 里开始导航，应用趁页面可见启动位置服务，和应用退到后台后才新建服务，是两种情况。Android 11 起，普通应用从后台启动 FGS 要访问位置，通常还得有 `ACCESS_BACKGROUND_LOCATION`。有后台位置权限，也仍要满足 FGS 启动条件。若入口是通知或 Widget，核对服务是否由用户点击直接触发，别把收到通知和用户点击通知混为一谈。


### 5. 三种超时的区分

FGS 相关的超时有三种，分别在晋升、类型时限和累计额度上触发，失败的结果也不同。排查时我们先分清手里的日志属于哪一种。

#### 5.1 晋升超时

我们先看晋升超时：它覆盖 `startForegroundService()` 后迟迟没有调用 `startForeground()` 的情况，发生在业务工作开始阶段，和 `Service.onTimeout()` 无关。

AOSP 默认使用 30 秒晋升计时器，超时后再安排额外 10 秒的 ANR 处理；Service 被提前收回时还可能收到 `ForegroundServiceDidNotStartInTimeException`。诊断时搜索这段错误文本：

```text
Context.startForegroundService() did not then call Service.startForeground()
```

这段文本说明故障点位于晋升阶段。修复方向是缩短 Service 主线程路径、提前创建通知渠道和去除同步初始化。

#### 5.2 `shortService` 超时

Android 14（API 34）引入 `shortService`。从 `startForeground()` 调用时开始计时，默认约 3 分钟。即使用户关闭电池优化，时限也仍然有效。到期后：

1. API 34 调用 `Service.onTimeout(int)`。API 35 起还会调用 `onTimeout(int, int)`，r1 中先调单参数版本，再调双参数版本。两个都实现时，清理逻辑要能重复执行。API 33 及以下没有这项回调，业务完成后应主动停止服务。
2. 从到期点起默认约 5 秒后，进程失去 short FGS 对应的进程状态保护。
3. 从到期点起默认约 10 秒后仍未停止，`onShortFgsAnrTimeout()` 触发 ANR。

三个时间都可由 DeviceConfig 调整；约 3 分钟是 API 语义，别当成高精度定时器。

`shortService` 没有 sticky（返回 `START_STICKY` 后由系统尝试重建 Service）重启模式：返回 `START_STICKY` 后，系统同样不会尝试重建它；它正在运行这件事，也不会给它从后台启动另一个 FGS 的资格。`shortService` 可以切换为其他类型，但切换时应用必须具备启动新 FGS 的资格。续期这件事我们要看资格：再次用 `shortService` 调用 `startForeground()`，只有在应用当前可见或符合后台启动例外时才能延长时限；后台续期靠的是这两种资格，重复调用本身算不上续期信号。

`shortService` 没有“禁止启动 Activity”的专用规则。Activity 能否启动仍由 BAL 判断；只挂着一个 short FGS，通常拿不到 BAL 许可。

#### 5.3 `dataSync` 与 `mediaProcessing` 的累计额度

Android 15（API 35）引入 `mediaProcessing` 和双参数 `onTimeout()`。从这个版本起，目标 API 35 及以上的应用在后台运行 `dataSync` 和 `mediaProcessing` 时，每种类型各有 24 小时内累计 6 小时的额度。低版本没有这个回调，收尾要靠业务自己完成。r1 按 UID 和类型记录用量：

- 两个 `dataSync` 服务共同消耗同一份 `dataSync` 额度。
- `dataSync` 与 `mediaProcessing` 分开计时。
- 用户把应用带到前台会重置额度。
- 额度耗尽后继续运行会收到 `onTimeout(int, int)`；宽限期内仍不停止时，源码会通过 `ForegroundServiceDidNotStopInTimeException` 这一 `RemoteServiceException` 子类终止应用。
- 额度尚未重置就再次晋升为同一类型，可能在 `startForeground()` 处抛出 `ForegroundServiceStartNotAllowedException`，日志包含 `Time limit already exhausted`。

`getTimeLimitedFgsType()` 只处理 `dataSync` 和 `mediaProcessing`。上面的独立计时指分别运行这两类服务。若同一个服务同时传入两种类型，r1 在这个方法里只选一个计时类型，默认时限相同时选 `mediaProcessing`，这个服务也就只按一份额度计时。播放、定位、通话不套用这套累计时限，但仍受子系统状态、用户停止、后台限制和内存回收影响。

<!-- gracker-diagram: a275-10-three-timeout-classes -->
![晋升、shortService与累计额度三种超时](../../assets/diagrams/ch25/a275-10-three-timeout-classes.png)

图：晋升超时不调用 `Service.onTimeout()`。超过宽限期还不停止，`shortService` 触发 ANR，`dataSync` 和 `mediaProcessing` 则导致应用崩溃。

#### 5.4 Android 16 以后的 Job 配额

长时间运行的 FGS 可以让应用进入 `active` 分组，但从 Android 16 起，这个分组也有 Job 配额。比如 [WorkManager 的长时间 Worker](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/long-running) 即使用了 FGS，底层仍靠 JobScheduler 调度。同步服务没超时，Job 却因为配额用尽停了，两条日志完全可能同时成立。排查时，我们把 FGS 类型、起止时间和超时回调，与 Job 的运行区间、待机分组、待执行原因和停止原因放在一起看。

用户点了「下载」并等着看进度，文件又很大，可以考虑 [UIDT（user-initiated data transfer）](https://developer.android.com/develop/background-work/background-tasks/uidt)。它从 API 34 起可用，不占用待机分组的 Job 配额。短时、可中断的传输可以继续用 WorkManager；纯本地导出、自动同步不属于 UIDT。

1. 声明 `RUN_USER_INITIATED_JOBS`，用 `JobInfo.Builder.setUserInitiated(true)` 并指定所需网络。目标 API 34 及以上使用网络约束还须声明 `ACCESS_NETWORK_STATE`。缺权限可能抛 `SecurityException`。
2. 趁应用可见或满足 UIDT 允许的其他条件时调度，检查 `schedule()` 的返回值。启动条件不符会返回 `RESULT_FAILURE`，FGS 的后台启动例外在这里并不适用。
3. 每次进入 `onStartJob()` 都检查 `params.isUserInitiatedJob()`。如果为真，[`JobService` 的接口约定](https://developer.android.com/reference/android/app/job/JobService)要求在 10 秒内调用 `setNotification()`，逾期可能触发 ANR 并停止任务。这个时限与 FGS 晋升无关。
4. 把取消入口放在通知里。约束失效、设备过热或内存不足都可能中断传输。用户通过任务管理器停止 UIDT 时，系统直接终止进程，不调用 `onStopJob()`，也不允许自动重排这项用户可见的工作。


#### 5.5 长任务的检查点与恢复

系统没有向应用公开 `dataSync` 或 `mediaProcessing` 的精确剩余额度，所以我们要随着任务推进，持续提交已被文件系统或服务端确认的检查点，别攒到 `onTimeout()` 才集中保存。检查点是可持久化的进度标记，任务重启后从这里继续：

- 下载按 HTTP Range（按字节区间请求）与校验块记录，上传按服务端确认分片记录，转码按输入时间段与输出校验记录；
- 每个分片具备幂等键，也就是同一键对应的操作重复提交仍只产生一次业务结果，防止“结果已写入、状态未更新”时产生重复副作用；
- `onTimeout()` 只记录原因、发出取消信号、释放资源并停止服务，不在主线程同步等待数据库、网络或编码线程结束；
- FGS、UIDT、Job 与 WorkManager 共享同一份持久任务状态，并用租约或原子状态保证只有一个执行者。租约是带过期时间的执行权，原子状态变更则保证“检查并占用任务”不可被并发操作拆开；
- 约束与任务价值匹配：用户正在等待的工作，别被无意义的充电、空闲约束拖住。

Job/Worker 收到停止，只表示调度器结束了本次执行，应用自建线程、C/C++ 原生代码里的工作或子进程并不会跟着终止。取消信号必须一路传到底层，否则旧执行残留会和新一轮恢复并发，既增加 CPU 和功耗，也会破坏幂等性。


### 6. FGS 对进程优先级和性能的影响

#### 6.1 常见内存回收档位

在 r1 的 `services/core/java/com/android/server/am/psc/` 下，可以对照 `OomAdjusterImpl` 的分支和 [`Constants.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/psc/Constants.java) 的取值。TOP 的典型场景是进程承载着用户正在操作的 Activity。`oom_score_adj` 是内存回收评分的调整值，数值越小，通常越不容易被选中；回收顺序单凭这个值预测不了。

| 状态 | `oom_score_adj` 基准值 | 进程状态 |
|---|---:|---|
| 普通非 short FGS | `PERCEPTIBLE_APP_ADJ = 200` | `PROCESS_STATE_FOREGROUND_SERVICE` |
| 仍在有效期内的 short FGS | `PERCEPTIBLE_MEDIUM_APP_ADJ + 1 = 226` | `PROCESS_STATE_FOREGROUND_SERVICE` |
| 刚从 TOP 转为普通 FGS 的短暂保护期 | `PERCEPTIBLE_RECENT_FOREGROUND_APP_ADJ = 50` | 依上下文继续计算 |
| 当前可见或 TOP Activity | 可见 Activity 通常为 100，TOP Activity 为 0 | 由 Activity 可见性决定 |

表中是 FGS 分支给出的基准档位，进程绑定关系、可见组件、ContentProvider 依赖、最近前台状态和 OEM 内存策略还会参与最终计算。LMKD（Low Memory Killer Daemon，低内存终止守护进程）会结合这些分值与内存压力选择回收对象，所以 FGS 进程仍可能因极端内存压力、崩溃、ANR、用户停止或策略违规而退出。

表格的结论是：FGS 会提高进程在内存压力下的存活优先级，进程本身仍在回收候选之列；short FGS 的基准保护还弱于普通 FGS。


#### 6.2 FGS 的能力范围

创建 FGS 之后，下面这些能力仍然各自独立，每一项都要分开处理：

- 更高的 CPU 频率或固定调度优先级。
- WakeLock、网络、传感器或存储资源。
- Doze 的通用豁免或 Android 16 起的 JobScheduler 无限配额。FGS 可以影响 App Standby 的活跃判断和 bucket；具体 Job、Alarm 与设备状态限制仍逐项适用。
- 免受 LMKD 回收的保证。
- 后台 Activity 启动权。
- 超出类型时间额度的运行权。

业务若要求熄屏后持续执行，我们还要单独评估是否需要 WakeLock，并严格控制持有时长；需要联网时还要处理网络约束和重试。FGS 只解决用户可感知性、服务运行身份和一部分进程重要性问题。

#### 6.3 业务测量的性能指标

FGS 启动延迟和进程被回收的比例没有统一的 API 保证。我们按业务场景分别统计：

- `startForegroundService()` 调用到 `onStartCommand()` 的分位延迟。
- `onStartCommand()` 到 `startForeground()` 返回的分位延迟，另记异常和系统实际的前台状态。
- 冷启动与热启动分布。
- 各类型运行时长、停止原因和超时回调次数。
- 用户停止、进程死亡、系统拒绝和权限拒绝的比例。
- 任务完成率、重试次数、流量、WakeLock 时长和电量贡献。

记录时要带上应用版本、设备型号、系统版本、目标 SDK、调用来源、可见性、FGS 类型和异常类。缺少这些维度，单个耗时值很难用于定位。

### 7. FGS 与 BAL 的授权关系

服务已经以前台服务的形式在跑，`startActivity()` 却没有把页面拉起来——遇到这种情况，我们要查的是 BAL。运行 FGS 时直接调用 `startActivity()`，仍要通过 `BackgroundActivityStartController` 的 BAL 检查；持续通知本身、FGS 类型、`FgsTempAllowList` 命中都没有成为通用 BAL 例外。

普通 FGS 要打开详情页，通常让用户点击通知里的 `PendingIntent`。它允许另一方稍后以创建方的身份发送预先封装的操作。系统分别检查两条路径：创建方是否委托了权限且当前符合 BAL 例外，发送方是否贡献了权限且当前符合例外。满足其中一条即可，不要求双方同时授权。

不要拿 `fullScreenIntent` 代替点击。Android 14 起，目标 API 34 及以上的应用要注意[来电和闹钟场景的全屏通知限制](https://developer.android.com/about/versions/14/behavior-changes-14)。核对通知权限、渠道和 `USE_FULL_SCREEN_INTENT`；清单声明之外，还要用 `NotificationManager.canUseFullScreenIntent()` 检查当前授权。

Android 14 起，目标 API 34 及以上的发送方若要贡献自己的 BAL 权限，须通过 `ActivityOptions.setPendingIntentBackgroundActivityStartMode()` 显式授权。Android 15 起，目标 API 35 及以上的创建方若要委托自身权限，也要显式设置创建方模式。旧的 `MODE_BACKGROUND_ACTIVITY_START_ALLOWED` 已在 API 36 弃用。[Android 17 的迁移建议](https://developer.android.com/about/versions/17/behavior-changes-17)是优先使用 `MODE_BACKGROUND_ACTIVITY_START_ALLOW_IF_VISIBLE`。只有确实需要后台授权时才考虑范围更宽的 `MODE_BACKGROUND_ACTIVITY_START_ALLOW_ALWAYS`。

注意两个容易混淆的入口：`Context.startIntentSender()` 从 Android 14 起就要考虑发送方授权，`IntentSender.sendIntent()` 到 Android 17 才纳入同一规则。r1 中，旧重载的默认授权行为取决于 `balCoverIntentSender` 和 `COVER_INTENT_SENDER`，后者默认对目标 API 37 及以上启用。下面这个带 `Bundle` 和 `Executor` 的重载及可见性模式在 API 36 就已提供：

```kotlin
if (Build.VERSION.SDK_INT >= 36) {
    val options = ActivityOptions.makeBasic().apply {
        setPendingIntentBackgroundActivityStartMode(
            ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOW_IF_VISIBLE
        )
    }
    intentSender.sendIntent(
        context, requestCode, fillInIntent, requiredPermission,
        options.toBundle(), context.mainExecutor, onFinished
    )
}
```

片段只展示 API 36 及以上的发送分支，发送方仅在窗口可见时贡献权限。即使 `sendIntent()` 没抛异常，Activity 也未必已经打开。BAL 拦截通常不会直接通知发送方，可在 Logcat 搜索 `Background activity launch blocked!`。

<!-- gracker-diagram: a275-14-bal-creator-sender-opt-in -->
![BAL授权看创建方、发送方与实际可见性](../../assets/diagrams/ch25/a275-14-bal-creator-sender-opt-in.png)

图：把同一次点击对应的窗口状态、授权模式和 BAL 拦截日志放在一起看。

Android 16+ 可以在测试构建中启用 StrictMode 检测。StrictMode 是开发阶段发现不当 API 使用方式的诊断机制，不是生产环境的授权开关：

```kotlin
if (Build.VERSION.SDK_INT >= 36) {
    StrictMode.setVmPolicy(
        StrictMode.VmPolicy.Builder()
            .detectBlockedBackgroundActivityLaunch()
            .penaltyLog()
            .build()
    )
}
```

这项检测适合尽早放入测试版 `Application.onCreate()`，用于发现当前已被拦截或提高目标 SDK 后将被拦截的调用。

### 8. Android 17 的后台音频限制

Android 17 对播放、音频焦点和音量修改增加了后台状态检查。音频焦点是系统协调多个应用谁应当播放、暂停或压低音量的机制：

- 运行在 Android 17 上的所有应用，后台操作音频时需要可见 Activity，或运行一个类型不为 `shortService` 的 FGS。
- 以 API 37 为目标的应用若在后台操作音频，FGS 还要具有 WIU 能力。用户在应用可见时发起操作并启动 FGS，通常可以保留该能力。
- 应用拥有精确闹钟权限且操作 `USAGE_ALARM` 音频流时，WIU 条件有受限例外，媒体播放不在其中。
- 音频播放和音量 API 可能静默失败；音频焦点请求返回 `AUDIOFOCUS_REQUEST_FAILED`。

播放应用宜使用 Media3 `MediaSessionService`，在用户启动播放时创建 `mediaPlayback` FGS。短暂缓冲或收到 `AUDIOFOCUS_LOSS_TRANSIENT` 时，用户可能还在等播放恢复，别急着停服务。官方建议在不足 10 分钟的短暂中断期间保留 FGS，这不是系统超时值。播放结束且没有下一首、永久失焦或遇到不可恢复的错误时，再结束媒体会话并停止 FGS，等用户明确要求后再恢复。


我们先用 `adb shell cmd audio help` 核对设备镜像。下面的命令来自 `android-17.0.0_r1` 的 [`AudioManagerShellCommand`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/AudioManagerShellCommand.java)，假设测试前没有其他音频策略覆盖。先在默认策略下复现，再强制开启限制做对照：

```bash
adb shell cmd audio help
adb shell cmd audio set-hardening enable
# 重复相同的播放、音频焦点或音量操作
adb shell dumpsys audio
adb logcat -d | grep AudioHardening
# 测试结束：清除覆盖，恢复平台默认策略
adb shell cmd audio clear-hardening
```

[音频指南](https://developer.android.com/about/versions/17/changes/bg-audio)写的是 `set-enable-hardening <enable|disable|throw>`，命令名与 r1 不同。`enable` 对所有目标版本强制完整的 WIU 检查，并取消默认策略中的精确闹钟豁免。`throw` 还会让音量和焦点操作抛 `IllegalStateException`，播放写入持续返回错误码，没有显式写入的播放模式可能导致应用崩溃。不要用强制模式的结果推断默认行为。

`disable` 是关闭全部限制，和恢复默认是两回事；r1 的 `clear-hardening`（或 `set-hardening default`）才清除覆盖，其他镜像按其帮助与源码恢复原模式。`AudioHardening` 记录中的 `partial` 表示缺少 FGS，`full` 表示存在 FGS 但缺少 WIU 能力。

相关的音频功耗与生命周期设计参见 [25.5 后台音频、AudioTrack 与 Offload 功耗](05-background-audio-audiotrack-offload.md)。

### 9. 选择 FGS、Job 或 WorkManager

选方案时，我们按任务特征对照下表的候选方案和判断依据：

| 任务特征 | 候选方案 | 判断依据 |
|---|---|---|
| 用户正在听、看、导航、通话或采集屏幕 | 对应类型 FGS | 用户需要持续感知和随时停止 |
| 用户发起的大文件上传或下载 | API 34 起可选 UIDT；低版本按时效评估 WorkManager 或 `dataSync` FGS | 确认网络约束、启动条件、通知和中断恢复 |
| 可延期、可重试、有网络或充电约束 | WorkManager 或 JobScheduler | 系统安排时机，天然支持约束和重试 |
| 能在约 3 分钟内完成且无法延期的关键短任务 | API 34 起可选 `shortService`，须满足启动条件 | 到期后立即停止，超过宽限期仍未停止会触发 ANR |
| 精确到时的用户闹钟 | [精确闹钟](https://developer.android.com/develop/background-work/services/alarms/schedule)（Exact Alarm） | API 31 起，目标 API 31 及以上用 `PendingIntent` 设精确闹钟前先查 `canScheduleExactAlarms()`；不要假设已获授权 |
| 收到推送后刷新缓存 | 普通 WorkManager；不为静默刷新申请高优先级 | 收到推送不保证有 FGS 启动许可 |

精确闹钟会增加唤醒成本。走 `SCHEDULE_EXACT_ALARM` 路径时，用户可以撤销授权；在 Android 14 上全新安装、目标 API 33 及以上的普通应用不要依赖预授权。API 33 起另有 `USE_EXACT_ALARM`，适用场景和 Google Play 政策都有限制。只为刷新缓存，既不需要精确闹钟，也不值得为此常驻一个 FGS。

推送触发细节参见 [8.6 推送通知管线性能：FCM 投递、NMS 入队与 SystemUI 渲染](../../part2-performance/ch08-responsiveness/06-push-notification-pipeline-performance.md)。OEM 额外后台策略的取证方法参见 [25.1 功耗诊断与 OEM 后台限制](01-power-diagnosis-oem-background.md)。

### 10. 可观测性与故障注入

可观测性是通过日志、指标和系统状态还原实际执行过程；故障注入则是主动缩短时限或切换兼容行为，验证异常路径是否可恢复。两者结合，我们才能区分平台拒绝、业务取消和设备差异。

#### 10.1 基础诊断命令

我们先用这组命令查看 ServiceRecord、进程状态和最近的系统拒绝记录：

```bash
adb shell dumpsys activity services com.example.app
adb shell dumpsys activity processes com.example.app
adb logcat -v threadtime ActivityManager:I ActivityTaskManager:I '*:S'
```

`procState` 是组件活跃程度的粗粒度进程状态，`adj` 是内存回收优先级调整值。`services` 输出可核对 `isForeground`、通知 ID、FGS 类型、启动时间和 short FGS 状态；`processes` 输出用于对照 `procState` 与 `adj`。不同厂商可能追加字段，脚本应优先匹配字段名和事件语义，避免依赖固定行号。

#### 10.2 压缩限时类型的测试周期

在 Android 15 及以上的专用测试机上，我们先读出并保存以下两个配置的原值，确认测试包没有既有的兼容开关覆盖。DeviceConfig 的改动会影响设备上的其他应用。以下示例要求设备允许修改配置，测试包允许切换兼容行为。目标 API 35 及以上默认启用时限，可跳过 `compat enable`。

```bash
adb shell device_config get activity_manager data_sync_fgs_timeout_duration
adb shell device_config get activity_manager media_processing_fgs_timeout_duration
# 用 60000 毫秒代替默认时长，缩短测试周期
adb shell am compat enable FGS_INTRODUCE_TIME_LIMITS com.example.app
adb shell device_config put activity_manager data_sync_fgs_timeout_duration 60000
adb shell device_config put activity_manager media_processing_fgs_timeout_duration 60000
```

测试应覆盖 `onTimeout()` 到达、协程取消、`stopSelf(startId)`、重复 startId、进程重建和额度耗尽后的再次启动。

只有原来没设置的键才用 `delete` 清除。原来有值的键用 `put` 写回原值。下面假设两项原来都没设置，且刚才显式启用了兼容开关：

```bash
adb shell device_config delete activity_manager data_sync_fgs_timeout_duration
adb shell device_config delete activity_manager media_processing_fgs_timeout_duration
adb shell am compat reset FGS_INTRODUCE_TIME_LIMITS com.example.app
```

兼容开关重置后，应重启应用进程并复核 DeviceConfig 输出；共享测试设备还要记录配置修改人和恢复时间。

#### 10.3 建议记录的应用事件

应用能观察到的回调和下一次启动才能查到的退出原因，要分开记录。同一次启动的阶段耗时用同一个单调时钟计算，避免用户改时间或网络校时影响结果：

1. 用户或系统触发源。
2. 调用 `startForegroundService()`。
3. `onCreate()` 与 `onStartCommand()`。
4. `startForeground()` 返回或抛出异常。
5. 工作开始、首个有效进度、完成或取消。
6. `onTimeout()`、`onTaskRemoved()`、`onDestroy()`。
7. 主动停止、用户停止、崩溃、ANR 或进程死亡原因。

从 Android 13（API 33）起，无论目标 SDK 是多少，用户在[任务管理器中停止运行 FGS 的应用](https://developer.android.com/develop/background-work/services/fgs/handle-user-stopping)，停的是整个应用。系统不会发停止回调，进度要在用户停止之前就保存好。已排定的普通 Job 和 Alarm 仍可按调度执行；用户主动停止的 UIDT 则按 §5.4 处理。

在测试机上可用 `adb shell cmd activity stop-app com.example.app` 复现。下次启动时用 `ActivityManager.getHistoricalProcessExitReasons()` 查最近的退出记录。`ApplicationExitInfo.REASON_USER_REQUESTED` 也可能来自设置里的强行停止等操作，单凭这个值断定不了用户点的是任务管理器的停止按钮。

事件中保存 FGS 类型位、startId、任务 ID 和触发源 ID，把系统日志与业务任务对应起来。日志里不要写通知正文、定位数据和用户内容。

### 11. 常见故障定位

排查 FGS 问题时，我们先在下表里对上现象，再顺着该行的优先核对项取证，最后按修复方向处理：

| 现象 | 优先核对 | 修复方向 |
|---|---|---|
| `startForegroundService()` 当场抛 `ForegroundServiceStartNotAllowedException` | 调用时可见性、例外来源、FCM 实际优先级 | 改由用户动作发起，或改用可调度任务 |
| `startForeground()` 抛 `ForegroundServiceStartNotAllowedException` | 启动许可是否过期、开机广播限制、同类型剩余额度 | 在 Service 中停止该请求，允许延期时另行调度 |
| `startForeground()` 已返回但 `isForeground` 为假 | 系统日志中是否有 `not allowed due to app op` 或 `not allowed due to bg restriction` | 核对应用后台限制，区分晋升被忽略和晋升后退出 |
| `startForeground()` 抛 `IllegalArgumentException` | 运行时类型是否为 Manifest 类型子集 | 统一 Manifest 与 `ServiceCompat.startForeground()` 类型 |
| `startForeground()` 抛 `SecurityException` | 类型专用权限、运行时权限、WIU 能力、MediaProjection 授权 | 在合法用户交互阶段请求权限并启动 |
| 出现 `did not then call Service.startForeground()` | Service 主线程阻塞、通知渠道和通知构造、冷启动依赖 | 提前建渠道，晋升后再做耗时工作 |
| 约 3 分钟后 ANR | `shortService` 是否处理 `onTimeout()` | 取消任务并立即停止；无法保证时长时更换调度方案 |
| 运行数小时后 `RemoteServiceException` | `dataSync` 或 `mediaProcessing` 的 24 小时累计额度 | 分段、可恢复执行，处理 `onTimeout()`，评估 Job |
| FGS 存在但相机、麦克风或位置不可用 | 启动时是否有 WIU 能力 | 从可见界面或受支持的用户交互重新启动 |
| FGS 中 `startActivity()` 没有页面 | BAL 日志、PendingIntent 创建方和发送方是否显式授权 | 用用户点击入口；按 API 级别设置 ActivityOptions |
| Android 17 后台播放静音或焦点失败 | FGS 类型、WIU 能力、`AudioHardening` 日志 | 在用户发起播放时启动 `mediaPlayback` FGS |
| OEM 设备早于 AOSP 预期停止 | 系统停止原因、厂商电池策略、应用自有停止逻辑 | 保留 AOSP 对照机证据，再进入 OEM 专项排查 |

### 12. 发布前核查清单

发布前，我们按这份清单逐项核对：

- [ ] 每个 FGS 都有明确的用户可感知用途和停止入口。
- [ ] Manifest 类型、类型专用权限和运行时传入类型一致。
- [ ] `startForeground()` 位于轻量回调路径，前面没有同步 I/O。
- [ ] Camera、Microphone、Location 和 Health 场景验证了 WIU 能力。
- [ ] `shortService`、`dataSync`、`mediaProcessing` 实现并测试了 `onTimeout()`。
- [ ] FGS 内启动的 Job 或 Worker 按自身配额设计。
- [ ] FGS、临时启动许可和 BAL 许可是三项状态，分别核对过。
- [ ] PendingIntent 与 IntentSender 按目标 API 配置 BAL 授权模式。
- [ ] Android 17 后台音频从用户动作启动，并保留 WIU 能力。
- [ ] 监控区分启动拒绝、类型拒绝、晋升超时、运行超时、ANR、崩溃和用户停止。
- [ ] 测试修改的 DeviceConfig 与 compat 开关已恢复。
- [ ] OEM 问题有 AOSP 对照结果，结论来自系统数据而非机型印象。

## 全文小结

到这里，我们可以把整篇收拢成三个问题：任务为何执行、系统为何允许、何时必须停止。Doze、待机分组、Job/WorkManager 约束和业务任务价值分别建模，任务具备幂等、取消、检查点与资源预算，才能在配额变化或进程重建后可靠恢复。

FGS 只承载用户可感知的持续任务。后台启动许可、Manifest 类型、类型权限、WIU 能力、晋升时限、类型累计额度、BAL 与资源访问是彼此独立的检查，持续通知和进程优先级都替代不了其中任何一项。发布前要用明确的启动来源、阶段事件、停止原因和故障注入，证明每条失败路径都可恢复。

## FGS 源码锚点

- [`ActiveServices.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActiveServices.java)：后台启动判断、类型校验、晋升超时、short FGS 和限时类型。
- [`ActivityManagerConstants.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerConstants.java)：30 秒晋升超时、short FGS 和 6 小时额度默认值。
- [`ActivityManagerService.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java)：`FgsTempAllowListItem` 与 `mFgsStartTempAllowList`。
- [`ForegroundServiceTypePolicy.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ForegroundServiceTypePolicy.java)：各类型权限、WIU 标志和策略结果。
- [`ServiceInfo.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/ServiceInfo.java)：API 37 类型常量与类型语义。
- [`Service.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/Service.java)：`onTimeout(int)` 与 `onTimeout(int, int)`。
- [`OomAdjusterImpl.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/psc/OomAdjusterImpl.java)：普通 FGS、short FGS 和 recent TOP 的进程档位。
- [`BackgroundActivityStartController.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/BackgroundActivityStartController.java)：BAL 创建方、发送方和可见性检查。
- [`IntentSender.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/IntentSender.java)：API 37 `sendIntent()` 的 BAL 兼容开关与 options 重载。

## 参考资料

- [Foreground services overview](https://developer.android.com/develop/background-work/services/fgs)
- [Changes to foreground services](https://developer.android.com/develop/background-work/services/fgs/changes)
- [Foreground service types](https://developer.android.com/develop/background-work/services/fgs/service-types)
- [Restrictions on starting a foreground service from the background](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)
- [Foreground service timeouts](https://developer.android.com/develop/background-work/services/fgs/timeout)
- [Activity security and BAL](https://developer.android.com/guide/components/activities/secure-bal)
- [Android 17 behavior changes for target API 37](https://developer.android.com/about/versions/17/behavior-changes-17)
- [Android 17 background audio hardening](https://developer.android.com/about/versions/17/changes/bg-audio)
