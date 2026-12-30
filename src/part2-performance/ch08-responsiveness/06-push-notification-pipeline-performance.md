---
title: 推送通知管线性能：FCM 投递、NMS 入队与 SystemUI 渲染
chapter: '8.6'
section: '8.6'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2026-12-30'
last_verified_against: AOSP android-17.0.0_r1 frameworks/base NotificationManager / INotificationManager / NotificationManagerService / NotificationUsageStats / RateEstimator / TimeToLiveHelper / Notification / RemoteViews / SystemUI notification row; Android common kernel android17-6.18-2026-06_r6 binder.c; Firebase receive, priority, message lifespan, collapse, delivery, HTTP v1 and FCM Data API v1beta1; AndroidConfigV2 EAP; Firebase Messaging dc0ce88130e7f9621506471af919054cb2453aae and EAP 4f7b092e70f9f58eed51d0c4b135fe269ed9ca86; Android notification, FGS, MetricStyle and Live Update docs
last_idle_audit_at: '2026-12-30T14:48:45+08:00'
confidence: medium-high
sources:
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/notification/NotificationManagerService.java
- type: aosp
  path: frameworks/base/core/java/android/app/NotificationManager.java
- type: aosp
  path: frameworks/base/core/java/android/app/INotificationManager.aidl
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/notification/NotificationUsageStats.java
- type: aosp
  path: frameworks/base/core/java/android/app/Notification.java
- type: aosp
  path: frameworks/base/core/java/android/service/notification/RateEstimator.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/notification/TimeToLiveHelper.java
- type: aosp
  path: frameworks/base/core/java/android/widget/RemoteViews.java
- type: aosp
  path: packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationRowContentBinderImpl.kt
- type: kernel
  path: drivers/android/binder.c
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/android/receive-messages
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/android-message-priority
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/understand-delivery
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/send/v2-api
- type: official
  path: https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages
- type: official
  path: https://firebase.google.com/docs/reference/fcmdata/rest/v1beta1/projects.androidApps.deliveryData/list
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/customize-messages/setting-message-lifespan
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/customize-messages/collapsible-message-types
- type: official
  path: https://developer.android.com/develop/ui/views/notifications/channels
- type: official
  path: https://developer.android.com/develop/ui/views/notifications/notification-permission
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- type: official
  path: https://developer.android.com/develop/ui/views/notifications/metric-style
- type: official
  path: https://developer.android.com/reference/androidx/core/app/NotificationCompat.MetricStyle
- type: official
  path: https://developer.android.com/develop/ui/views/notifications/live-update
- type: official
  path: https://developer.android.com/about/versions/17/features#live-update
tags:
  - fcm
  - 通知
  - notification
  - 推送
  - 延迟
  - notificationmanagerservice
related_chapters:
- '9.5'
- '8.2'
- '25.3'
- '11.3'
last_deep_review_at: '2026-08-19T16:43:11+08:00'
---

# 推送通知管线性能：FCM 投递、NMS 入队与 SystemUI 渲染

“推送慢”至少可能指五件事：业务服务端发出请求晚、FCM 传输晚、设备收到回调晚、应用发布通知晚，或 SystemUI 显示晚。FCM（Firebase Cloud Messaging）是消息传输服务，SystemUI 则负责通知抽屉、锁屏通知等系统界面。我们排查时面对的，就是这样一条横跨云端、Google Play services、应用进程、`system_server` 和 SystemUI 的链路，而公开 API 里没有一个能用同一时钟记录全部阶段，所以每个阶段都要用自己的时钟来观测。

> 源码基线：AOSP `android-17.0.0_r1`（Android 17，API 37）；内核 `android17-6.18-2026-06_r6`。

平台侧结论用固定版本的 NMS（NotificationManagerService，通知管理系统服务）、`RemoteViews` 和 SystemUI 源码核查。Google Play services 的传输与代理包含闭源组件，这部分按 Firebase 公开契约描述，开源 Messaging SDK 另按固定提交核对。下文以旧 `AndroidConfig` 与 `onMessageReceived()` 为主线，EAP `AndroidConfigV2` 单列说明——这属于消息配置的代际切换，与 Android OS 版本切换是两回事。

## 先定义“到达”和“显示”

我们先把“到达”和“显示”拆成不同的端点。业务服务端拿到 FCM 成功响应，只说明消息已被 FCM 接受，还说明不了设备已经收到。设备 SDK 收到消息，也还说明不了通知已进入 NMS。即使 `NotificationManager.notify()` 已经返回，SystemUI 也可能尚未创建通知视图。用户最终能否看到这条通知，还要看通知权限、channel（通知渠道）、锁屏、勿扰模式和 SystemUI 状态。

<!-- gracker-diagram: ch08-06-01-legacy-pipeline -->
![旧 AndroidConfig 的处理与自动展示分支](../../assets/diagrams/ch08/ch08-06-01-legacy-pipeline.png)

图：旧配置按前后台与消息形态分流；两种展示路径都需经 NMS 和 SystemUI，拒绝或系统状态可使通知不可见。

<details>
<summary>查看 Mermaid 源码</summary>

```mermaid
flowchart LR
    A["业务服务端"] --> B["FCM 接受与传输（旧 AndroidConfig）"]
    B --> C{"消息形态与 App 状态"}
    C -->|"data 或前台消息"| D["FirebaseMessagingService 回调"]
    D --> E["应用构造 Notification"]
    E --> F["App NotificationManager.notify"]
    C -->|"后台 notification message"| G["FCM 自动展示路径"]
    F --> H["NotificationManagerService"]
    G --> H
    H --> I["ranking / listener 分发"]
    I --> J["SystemUI 后台准备与主线程应用"]
    J --> K["按权限和界面状态展示"]
```

</details>

图中标出的“FCM 自动展示路径”，意思是应用无需在业务 `onMessageReceived()` 中构造通知，但各设备实现未必都绕开应用进程——高优先级 notification message 还可能由 Google Play services 代理展示。所以单凭应用进程当时是否存在，还推断不出消息类型或实际展示路径。

既然端点不同，工程指标就应使用不同名称：


| 时间点 | 含义 | 是否等于用户可见 |
|---|---|---|
| `fcm_accepted_at` | 服务端请求被 FCM 接受 | 否 |
| `sdk_callback_at` | 应用进入 `onMessageReceived()` 回调 | 否 |
| `notify_start/end` | 应用进入和离开同步 `notify()` 调用 | 否 |
| `nms_posted` | 平台已接受并分发 notification record（通知记录） | 否；普通应用没有直接回调 |
| `systemui_applied` | SystemUI 已 apply / reapply，即创建或复用通知视图 | 接近显示准备完成，仍受界面状态影响 |
| `impression` | Firebase 报表只统计 Android 应用在后台时展示的 notification message；产品自定义事件需另定口径 | 记录了展示，无法判断用户是否看过 |

## FCM 消息形态与应用的参与方式

端点拆开之后，我们先看消息形态和应用状态怎样决定应用的参与方式。[FCM Android 接收文档](https://firebase.google.com/docs/cloud-messaging/android/receive-messages) 的下表适用于旧 `AndroidConfig`：

| payload（消息负载）与 App 状态 | 到达时的公开行为 | 应用能控制什么 |
|---|---|---|
| notification message，前台 | 调用 `onMessageReceived()` | 解析消息并决定是否发布通知 |
| notification message，后台 | FCM SDK 处理展示，不调用业务 `onMessageReceived()` | 用户点击后处理启动 Intent |
| data message，前台或后台 | 成功交付到此路径后调用 `onMessageReceived()` | 构造通知、更新数据或安排后续工作 |
| notification + data，后台 | FCM SDK 处理 notification，data 放入启动 Activity 的 Intent extras（附加参数） | 用户点击后读取 data |
| notification + data，前台 | 两部分都交给 `onMessageReceived()` | 由应用决定 UI 和数据处理 |


后台 notification message 跳过了业务回调，看上去省了一步，但展示仍要经过 FCM 设备端组件、NMS 和 SystemUI，代理展示、权限和设备状态都会改变实际路径。换成旧 data message，处理交给应用，等待时间可能包括进程启动、`Application.onCreate()` 和通知构造。走 SDK 自动展示路径时，[`DisplayNotification`](https://github.com/firebase/firebase-android-sdk/blob/dc0ce88130e7f9621506471af919054cb2453aae/firebase-messaging/src/main/java/com/google/firebase/messaging/DisplayNotification.java) 也可能先等远端图片下载。所以比较两条路径的快慢，要把从 FCM 设备端组件到 SystemUI 的整段都算进去，单看有没有执行业务回调说明不了哪条更快。

再看进程这一侧。消息需要进入应用组件而进程还不存在时，Android 才会启动进程，并在相应进程中执行 `Application.onCreate()`、创建 `FirebaseMessagingService`；代理展示可以不启动 App。这里要区分进程为什么不存在：被系统回收和被用户 force-stop 是两种状态，看到“进程不存在”时，这次推送会不会拉起进程要看属于哪一种。进程若处于 cached/frozen（缓存或冻结）状态，系统可能先将它解冻再继续工作。

<!-- gracker-diagram: ch08-06-04-process-start -->
![进入应用组件时才讨论进程启动成本](../../assets/diagrams/ch08/ch08-06-04-process-start.png)

图：需要应用执行时可能冷启动或解冻；代理可不启动 App，用户 force-stop 与系统回收是两回事。

Android 没有为这些状态规定固定延迟，线上分析套用“缓存进程固定增加 100 ms”一类的常量会出错；我们该做的，是比较同一设备组在不同进程状态下的回调时间分布。

### AndroidConfigV2：EAP 另设路径

v2 另设了一套处理路径，我们先看它的前提。[v2 迁移指南](https://firebase.google.com/docs/cloud-messaging/send/v2-api) 目前标为预览版：服务端仍调用 HTTP v1 的 `messages:send`，把 `message.android` 换成 `message.android_v2`，[两者同时发送会被拒绝](https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages)。客户端示例使用本地 Maven 仓库分发的 `firebase-messaging:26.1.0-eap01`，即使用了 Firebase BoM 也要显式指定这个版本。所以能否进入新回调，还要看 SDK、Google Play services 和应用实现，光看 Android 版本判断不了。


| 配置 | 处理入口与默认行为 |
|---|---|
| 旧 `AndroidConfig` | 沿用上表前后台分流及 normal / high |
| v2 `RemoteNotification` | 按通知意图及时调度；默认由 GMS Core 展示，前后台均不沿用旧表；`mutable_content=true` 才进入应用的 `onNotificationReceived()` 生成响应 |
| v2 `BackgroundSync` | 进入 `onBackgroundSyncReceived()`，可批量或延迟交付，用于静默同步，不用于发布可见通知 |

<!-- gracker-diagram: ch08-06-06-eap-intents -->
![v2 按通知或同步意图选择处理路径](../../assets/diagrams/ch08/ch08-06-06-eap-intents.png)

图：RemoteNotification 默认自动展示，mutable 才让应用生成响应；BackgroundSync 面向可延迟同步，不沿用旧前后台表。

设了 `mutable_content=true`，服务端仍要提供 `remote_notification.notification` 作为备用内容，因为按当前预览规则，`onNotificationReceived()` 要在 20 秒内返回 `NotificationResponse`，回调超时，或应用在后台抑制展示的比例超过 25% 时，GMS Core 就会发布这份备用通知。前台抑制不计入这个比例，获准在后台不受限制运行的应用也不受该比例约束。超时和比例在正式发布前都可能变化。

一次回调内要逐条发布或取消通知，可以用 [`FcmNotificationManager`](https://github.com/firebase/firebase-android-sdk/blob/4f7b092e70f9f58eed51d0c4b135fe269ed9ca86/firebase-messaging/src/main/java/com/google/firebase/messaging/FcmNotificationManager.java)，结束时返回 `manager.finished()`。这个 manager 只在本次回调内有效，回调返回后它就失效了，`postNow()` 或 `cancelNow()` 别再从后台线程调用。

<!-- gracker-diagram: ch08-06-07-eap-manager-lifetime -->
![EAP 通知 manager 只在当前回调有效](../../assets/diagrams/ch08/ch08-06-07-eap-manager-lifetime.png)

图：FcmNotificationManager 的 postNow/cancelNow 有寿命和 deadline 检查，finished 或回调结束后即不再有效。

迁移时，服务端发了 v2 消息，客户端却可能还在走旧路径。FCM 会为旧 SDK 转换消息：`RemoteNotification` 默认转为旧 notification message，只有从旧 data message 迁移、希望旧客户端仍收到纯数据时，才设 `use_as_v1_data_message=true`。应用没实现相应的新回调时，GMS Core 还可能回退到 `onMessageReceived()`。所以排查时，要同时记录发送配置、客户端 SDK 版本和实际回调入口。

## high priority 的传输语义与降级

优先级是 FCM 排查里最容易被高估的旋钮，我们先摆正它的位置：high priority 是给传输层看的调度提示。旧 `AndroidConfig` 的 Android 下行消息可设 normal（普通）或 high（高）优先级，v2 改按消息意图选择调度。设备进入 Doze（深度休眠节电状态）后，normal 消息可能被延迟，high 消息则会尝试尽快交付，必要时唤醒休眠设备，并为应用提供有限的处理时间。不过网络离线、TTL（消息有效期）、设备限制和服务状态仍可能造成等待或丢弃。

<!-- gracker-diagram: ch08-06-08-high-normal -->
![旧 high 是及时调度提示](../../assets/diagrams/ch08/ch08-06-08-high-normal.png)

图：normal 可能因 Doze 延迟；high 尝试唤醒及时交付，但网络、有效期与设备限制仍影响结果。

[FCM priority 文档](https://firebase.google.com/docs/cloud-messaging/android-message-priority) 对高优先级还给出一组可验证规则：

- high 应用于时间敏感、面向用户的通知；
- FCM 会根据每个 App 实例最近 7 天的行为，决定是否把 high 降为 normal，或将符合条件的 notification message 交给 Google Play services 代理展示；
- 单条消息可比较 `RemoteMessage.getOriginalPriority()` 与 `getPriority()`；
- 降级和代理展示的整体趋势可查 FCM Aggregate Delivery Data API（聚合交付数据接口），两项比例的分母不同；
- 通知权限被关闭后，高优先级消息失去了形成用户可见通知的前提，也会增加降级风险。

<!-- gracker-diagram: ch08-06-09-priority-feedback -->
![降级与代理按 App 实例行为判断](../../assets/diagrams/ch08/ch08-06-09-priority-feedback.png)

图：单消息比较原始与交付优先级；7 天行为、代理和聚合趋势不是 dumpsys deviceidle 能直接给出的判断。

`dumpsys deviceidle` 能查设备的 idle（空闲节电）状态、白名单和临时豁免，查不到单条消息有没有降级。单条消息有没有降级，要进入回调后看：原始优先级为 high、交付优先级为 normal，才能判定这条消息被降级。任一值为 `PRIORITY_UNKNOWN` 时，保留为未知。

没有回调，我们先核对发送入口。旧配置的通知代理仍标为 Beta：在 Android 10 及以上、Google Play services 版本不低于 `19054000` 时默认启用，符合条件的 HTTP v1 通知可以走代理。Firebase 控制台和旧版 API 发出的消息不走这条代理路径。应用或单条消息也可以禁用代理。


对照 [FCM Data API 的交付数据](https://firebase.google.com/docs/reference/fcmdata/rest/v1beta1/projects.androidApps.deliveryData/list) 时，按 `America/Los_Angeles` 时区划分发送日，把下面几类情况分开统计：

| 因素 | 影响 | 可用依据 |
|---|---|---|
| 设备离线 | FCM 可暂存消息；`ttl` 为 `"0s"` 时，无法立即投递就丢弃 | `delayedDeviceOffline` 只统计离线后又成功交付的消息；`pending` 统计发送日结束时仍因离线而待投递的消息 |
| normal + Doze | 可能等到维护窗口或退出 Doze | 交付优先级、设备 idle 状态、`delayedDeviceDoze` |
| collapse key | 发往同一应用实例、折叠键相同的可折叠消息，新消息会替换尚未交付的旧消息 | 对照服务端配置和 BigQuery 的 `collapse_key`，用 `collapsed` 看整体比例 |
| TTL 到期 | 过期消息不再投递 | 核对服务端 TTL；跨日才过期的消息不计入发送日的 `droppedTtlExpired` |
| high 被降级 | 交付行为按 normal 处理 | original priority 与 delivered priority |
| Play services 代理 | notification 可由代理路径显示 | Proxy Notification Insights；普通 GA（Google Analytics）指标可能出现缺口 |
| 权限或 channel 被阻止 | 消息到设备但通知不可见 | `areNotificationsEnabled()`、channel importance、权限状态 |

<!-- gracker-diagram: ch08-06-10-offline-collapse-ttl -->
![传输有效期和折叠只作用于待交付消息](../../assets/diagrams/ch08/ch08-06-10-offline-collapse-ttl.png)

图：离线和 Doze 可能延迟投递。折叠和 TTL 到期都可能让旧消息不再投递，但原因不同。

排查“只收到最后一条”时，要看发送配置。[旧 `AndroidConfig` 的 notification message](https://firebase.google.com/docs/cloud-messaging/customize-messages/collapsible-message-types) 总是可折叠，并忽略自定义 `collapse_key`，旧 data message 默认不可折叠。按 v2 迁移指南，`RemoteNotification` 和 `BackgroundSync` 默认都不可折叠，可以显式配置。FCM 不保证交付顺序，所以我们判断消息有没有被折叠，要回到发送配置上，到达先后只能作参考。

## 旧回调的时间预算与后续工作

进入应用侧，我们先看 `onMessageReceived()` 这段代码能跑多久。Firebase 文档说明它在独立工作线程调用，建议只用数秒完成处理，high 通常比 normal 稍长。固定开源 SDK 的方法注释另写应在 20 秒内完成，不过这个数字说明的是回调该在多久内结束，端到端时限和性能预算都要另外定。回调里适合做的事是校验少量字段、构造通知并立即发布。如果在这里发起额外网络请求、下载图片或跑长事务，回调结束后系统可能不再保证进程继续运行，通知可能因此延迟，甚至未能发布。

这些后续工作按交付优先级安排：

<!-- gracker-diagram: ch08-06-13-workmanager -->
![附加工作交给有生命周期的调度设施](../../assets/diagrams/ch08/ch08-06-13-workmanager.png)

图：短回调先用现有内容发布；额外网络或同步交给 WorkManager，紧邻 high callback 的 expedited 豁免有条件。

- high 且需要附加工作：在 callback 后立即安排 expedited WorkManager job（加急后台任务）；FCM 为紧邻 high callback 创建的这类任务提供短暂配额豁免。
- normal：安排普通 `WorkRequest`，接受系统根据资源和电量状态调度。
- 只为补充 App 内数据：可以先发布 payload 中已有的通知内容，再在后台同步。
- 必须长时间运行，且工作本身符合 FGS（Foreground Service，前台服务）使用场景：评估前台服务类型、权限和后台启动豁免。

Android 12（API 31）及以上、target 31+ 的后台启动 FGS 限制中，有一类豁免恰好属于交付后仍为高优先级的 FCM 消息。这项豁免持续时间很短，且只在交付优先级仍为 high 时成立，所以启动前我们要检查 `RemoteMessage.getPriority()`：若消息已经降级，调用 `startForegroundService()` 可能抛出 `ForegroundServiceStartNotAllowedException`。FGS 类型、对应权限和 while-in-use 权限的限制仍然照常适用，竞态中的启动失败要另行防范。当前限制的完整范围见 [后台启动 FGS 限制](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)。

<!-- gracker-diagram: ch08-06-14-fgs-not-universal -->
![高优先级消息只是一项后台启动 FGS 豁免](../../assets/diagrams/ch08/ch08-06-14-fgs-not-universal.png)

图：设备 API 31+ 且 target 31+ 才进入该后台启动限制；交付 high 也不免除类型、权限及 while-in-use 限制。

下面的旧 data message 代码骨架只记录应用能够直接观测的时间点，并在短回调内完成通知构造与发布：

```kotlin
override fun onMessageReceived(message: RemoteMessage) {
    val callbackStartNs = SystemClock.elapsedRealtimeNanos()
    var outcome = "notify_returned"
    Trace.beginSection("Push:onMessageReceived")
    try {
        val notification = trace("Push:build") {
            buildNotificationFromPayload(message.data)
        }
        trace("Push:notify") {
            notificationManager.notify(stableNotificationId(message), notification)
        }
    } catch (error: Exception) {
        outcome = failureFamily(error)
        throw error
    } finally {
        val callbackCostMs =
            (SystemClock.elapsedRealtimeNanos() - callbackStartNs) / 1_000_000
        Trace.endSection()
        PushMetrics.recordCallback(
            originalPriority = message.originalPriority,
            deliveredPriority = message.priority,
            outcome = outcome,
            callbackCostMs = callbackCostMs
        )
    }
}
```

`trace()` 指 AndroidX Tracing 的同名函数，用来在 Perfetto 中生成应用自定义区间。`buildNotificationFromPayload()` 内部不要发起网络请求，也不要从磁盘解码大图。`failureFamily()` 要把异常归入数量有限的类别。埋点保留原始和交付优先级，方便事后区分降级和未知。三个 trace section 分别覆盖 callback 主体、通知构造，以及 Framework 预处理加同步 Binder 调用。`recordCallback()` 在外层 trace 结束后执行，整次方法因此还包含这段埋点开销——它必须短小且不抛异常。

<!-- gracker-diagram: ch08-06-12-callback-spans -->
![短回调内的计时区间与埋点尾部](../../assets/diagrams/ch08/ch08-06-12-callback-spans.png)

图：Push:notify 包括 Framework 预处理和同步 IPC；recordCallback 在外层 trace 后，整次 callback 还包括这段开销。

## `notify()` 返回前后分别发生什么

`notify()` 这一步，我们先看应用进程内的同步工作。[`NotificationManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/NotificationManager.java) 在 `notifyAsUser()` 中先执行 `fixNotification()`，再同步调用 `INotificationManager.enqueueNotificationWithTag()`；应用侧的同步工作包括补充 context 字段、校验 small icon（状态栏小图标）、执行 `reduceImageSizes()` 缩减图片，以及移除不必跨进程传输的内容。


`system_server` 中的 [`NotificationManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/notification/NotificationManagerService.java) 在 Binder 入口继续执行：


1. 校验调用 UID、包名、user 与 allowlist token（白名单授权令牌）；
2. 处理 FGS / UIJ policy；UIJ 是 user-initiated job，即用户发起的数据传输任务；
3. 查询 channel，创建 `NotificationRecord`；
4. 检查权限、数量、更新速率等拒绝条件；
5. 把 `EnqueueNotificationRunnable` 投递到 NMS Handler 队列。

上面五步走的是通知被接受时的路径，拒绝分支也可能不抛异常而直接返回。`EnqueueNotificationRunnable` 投递到 NMS Handler 之后，队列工作就可以与 Binder 返回并行，“先返回 App、再执行队列”的顺序并无保证。通知排序、listener（通知监听器）分发和 SystemUI 内容创建，都在 `notify()` 必须等待的范围之外。因此：

<!-- gracker-diagram: ed08-06-notify-handler-handoff -->
![notify 的同步阶段与 NMS、SystemUI 的异步交接](../../assets/diagrams/ch08/ed08-06-notify-handler-handoff.png)

图：App 先做 fixNotification、图片缩减与 delivery clone/Parcel，再同步进入 NMS 检查。只有接受路径投递 Handler。拒绝可直接正常返回或按具体错误抛异常。Enqueue 处理旧记录、timeout、分组与 assistant，再投递 Post 发布、ranking 和 listener 分发，SystemUI 另行准备与应用内容。分叉和三轨表示成功投递后队列可与 Binder 返回交叠的一种允许次序，无实测比例。notify 不等待 SystemUI 完成，正常返回也不证明已接受、posted、apply 或用户可见。

- `notify_call_ms` 覆盖 Framework 预处理、对象传输、Binder 等待和 NMS 入队前检查；
- `notify()` 很快返回，还证明不了通知已经显示；
- `notify()` 变慢时，检查调用线程、Parcel 内容、Binder 等待与 `system_server`；
- SystemUI 卡顿时，应用侧调用常常早已返回。

顺带一提，在 `BroadcastReceiver.onReceive()` 中发布已经构造好的通知是常见用法，不必一律回避。但接收器仍有执行时间限制，图片读取、数据库迁移或网络请求应移出同步 callback。FCM callback 即使运行在工作线程，处理时间同样有限。

## NMS 更新限速的判定

回到上一节的入队前检查，应用侧最容易撞上的平台闸门，是 NMS 的更新限速。`android-17.0.0_r1` 的 NMS 把默认值定为 5.0（`DEFAULT_MAX_NOTIFICATION_ENQUEUE_RATE = 5f`），并允许 `Settings.Global.MAX_NOTIFICATION_ENQUEUE_RATE` 覆盖。限速判断看的，是 [`RateEstimator.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/service/notification/RateEstimator.java) 算出的 EWMA（指数加权移动平均）到达率，和“最近一秒内调用了多少次”的简单计数是两回事。

<!-- gracker-diagram: ch08-06-18-ewma-estimator -->
![EWMA 平滑间隔再换算到达率](../../assets/diagrams/ch08/ch08-06-18-ewma-estimator.png)

图：固定 r1 用 α=0.7 平滑到达间隔，再取倒数。默认阈值 5f 不表示简单每秒允许五次调用。

这项限速由 `checkDisqualifyingFeatures()` 执行，对象是非系统、非通知 listener 的包。我们看它怎么找旧记录：先按 key 倒查待发布列表，找不到再查已发布记录。只有存在旧记录、前后 `progressState` 相同且不属于自动分组时，它才比较速率和阈值。

这里容易漏掉的一点是：NMS 按通知 key 找旧记录，速率却按包名估算。通过上述检查后，NMS 才调用 [`registerEnqueuedByAppAndAccepted()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/notification/NotificationUsageStats.java) 更新到达间隔，所以同一个包刚发的一批新通知，哪怕 key 各不相同，只要被接受，也会影响下一次更新的速率估计。我们要复现这个判断，就得按包名来看被接受的通知，只数某个 ID 调了几次 `notify()` 是对不上的。

<!-- gracker-diagram: ch08-06-19-rate-gating -->
![更新限速按 previous 和底层进度状态分支](../../assets/diagrams/ch08/ch08-06-19-rate-gating.png)

图：非系统 / 非 listener 包只有 previous 存在、progressState 相同且非自动分组时比较更新率；阈值相等不走大于分支。

这里的 progress 状态指底层字段：从 ongoing（进行中）变为 complete（完成）时不会命中检查，但只把标题改成“暂停”或“失败”，`getProgressState()` 未必跟着变——这项比较按 progress/max/indeterminate 字段计算，业务状态词当不成豁免凭证。超过阈值时，NMS 会记录 over-rate 并返回 false。调用方既收不到 posted callback（发布成功回调），也收不到异常。

<!-- gracker-diagram: ch08-06-20-progress-state -->
![底层进度状态不同于业务状态文字](../../assets/diagrams/ch08/ch08-06-20-progress-state.png)

图：getProgressState 只按 progress、max、indeterminate 分 NONE/ONGOING/COMPLETE。业务文字变化不保证绕过更新限速。

同一份源码还限制普通包同一 user 的通知数，已发布和已入队项都计入。`getNotificationCount(pkg, userId, id, tag)` 只从已发布列表排除同 tag / ID 旧项，已入队列表仍逐项计数，普通路径上限为 50。FGS、UIJ 和部分聚合通知适用单独规则。更新速率限制和通知数量上限是两类问题，指标也要分别记录。


进度或指标通知可采用以下发布策略：

- 使用稳定的 tag / ID 更新同一条通知；
- 按有意义的进度变化与最长等待时间合并更新；
- 对中间值使用 `setOnlyAlertOnce(true)`，避免每次更新都打扰用户；
- 完成、失败、暂停等状态变化立即发布；
- 记录 attempted update（尝试更新）和业务状态，不把 `notify()` 返回当成“已显示确认”。

固定 500 ms 或 1 s 的更新间隔，只有在设备上测试之后才能定为产品节奏。平台使用 EWMA，OEM 也可以改变阈值。应用还要为同一包名下的其他通知留出更新余量。


### `timeoutAfter` 由 AlarmManager 驱动

我们再把两个都写成 0 的配置放在一起看。同样设为 0，[FCM TTL](https://firebase.google.com/docs/cloud-messaging/customize-messages/setting-message-lifespan) 表示不暂存消息；用 `setTimeoutAfter(0)` 更新通知，NMS 处理入队时会清除同一 key 原有的超时项。前者管投递前的等待，后者管通知入队后的超时取消。内容过期就失去展示价值时，要分别设置和记录这两个值。

NMS Handler 处理入队时，[`TimeToLiveHelper`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/notification/TimeToLiveHelper.java) 用 elapsed realtime（不受墙钟调整影响的设备运行时间）加上正的超时间隔，算出到期点，再用 `AlarmManager.setExactAndAllowWhileIdle()` 安排最近一次到期处理。更新相同 key 会重新安排，主动取消会移除超时项。计时从入队处理开始，用户看到通知时可能已经过去一段时间。NMS 到期取消时还会排除带 FGS、UIJ 等标志的通知，所以通知在屏幕上停留多久，还要把这些豁免算进去。


固定 r1 还有一个实现缺口：`TimeToLiveHelper` 的 `TreeSet` 比较器只比较到期毫秒，两个不同 key 若到期值完全相同，第二项可能加入集合失败，同一批通知未必都成功安排了超时。批量场景要核对设备版本和实际取消结果。

<!-- gracker-diagram: ch08-06-24-ttl-helper-and-collision -->
![超时集合与相同到期毫秒的固定版本缺口](../../assets/diagrams/ch08/ch08-06-24-ttl-helper-and-collision.png)

图：r1 helper 只按到期毫秒比较 TreeSet 项；不同 key 的同到期值可能冲突，批量超时须验证实际设备结果。

## RemoteViews 与 SystemUI 的真实成本

通知被 NMS 接受之后，SystemUI 还要处理事件、过滤排序、内容绑定、布局与绘制。这一节我们只拆 `RemoteViews` 相关的内容创建和更新成本。标准 notification style 同样会生成 `RemoteViews`，系统模板并没有一条完全绕开它的通用捷径：[`RemoteViews.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/widget/RemoteViews.java) 保存 `ArrayList<Action> mActions`，跨进程时将其序列化进 Parcel。应用到 View 树时，再执行 inflate（创建视图）和各项 action（属性更新操作）。

<!-- gracker-diagram: ch08-06-25-remoteviews-actions -->
![系统模板同样可以生成 RemoteViews](../../assets/diagrams/ch08/ch08-06-25-remoteviews-actions.png)

图：RemoteViews 保存布局描述与 action，跨 Binder 序列化后再创建和更新 View；系统模板不普遍绕过这套机制。

SystemUI 侧的 [`NotificationRowContentBinderImpl.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationRowContentBinderImpl.kt) 用 inflation executor 准备内容、资源和可异步初始化的 action，再在主线程完成应用、回调和视图接入。要注意 `RemoteViews.AsyncApplyTask.onPostExecute()` 仍会执行 action，也就是说主线程上仍留有一部分 View 更新，异步失败时还可能回退到同步 apply / reapply。复用是有条件的：新旧 `RemoteViews` 的 package 与 layout ID 相同、旧视图没有禁止复用的标记时，SystemUI 可以调用 `reapplyAsync()` 复用现有 View，否则会通过 `applyAsync()` 创建新 View。

<!-- gracker-diagram: ch08-06-26-apply-reapply -->
![RemoteViews 复用仍有主线程应用工作](../../assets/diagrams/ch08/ch08-06-26-apply-reapply.png)

图：包名和 layout 相同且旧描述允许复用时可 reapply；async 仍有主线程 action 与错误回退，复用同样有成本。

性能成本主要来自这些内容特征：

| 特征 | App / Binder 侧 | SystemUI 侧 |
|---|---|---|
| 大 bitmap 或多张图片 | 缩放、复制、Parcel 体积 | preload（预加载）、解码、内存与绘制 |
| 深层自定义布局 | action 与资源描述更多 | inflate、measure、layout 成本更高 |
| 高频更新 | 多次同步 Binder 与 NMS 检查 | 反复 apply / reapply、排序和界面刷新 |
| 稳定系统模板 | 结构和 action 受平台控制 | 更容易保持稳定 layout ID 并尝试 reapply 复用 |
| style 或 layout 改变 | 传输完整的新描述 | 更可能重新 inflate |

`MediaStyle`、自定义 `RemoteViews` 和 `ProgressStyle` 之间，排不出一个适用于所有通知的固定耗时顺序——内容大小、图片、action 数量、是否成功复用以及 SystemUI 状态都会改变结果。所以做对比实验时，我们先固定 payload 和设备，再分别比较 `Push:build`、`Push:notify` 与 SystemUI inflation 耗时。


### ProgressStyle、MetricStyle 与 Live Update

Android 16（API 36）引入了 `Notification.ProgressStyle`，Android 17（API 37）新增 [`Notification.MetricStyle`](https://developer.android.com/develop/ui/views/notifications/metric-style)，适合健身、计时和出行。`MetricStyle` 至少要有一个指标，最多展示三个。折叠时第二、第三个指标只有能完整放下才显示。

[`NotificationCompat.MetricStyle`](https://developer.android.com/reference/androidx/core/app/NotificationCompat.MetricStyle) 从 `androidx.core:core` 1.19.0 开始提供，构造器标有 `@RequiresApi(37)`。建议按 API 级别分支：在 API 37 上构造指标模板，低版本把关键信息放进普通通知正文。兼容库文档说明，低版本回退到标准布局时不显示指标。

如果用户说“计时没更新”，先分清应用发的是固定数值还是计时基准。普通业务数值变化要由应用更新通知，仍受 NMS 限速。`Metric.TimeDifference` 可以把计时基准交给系统 Chronometer，应用无需每秒调用 `notify()`，暂停、继续或基准变化时再更新即可。

<!-- gracker-diagram: ch08-06-28-metric-style -->
![MetricStyle 的数值更新与计时特例](../../assets/diagrams/ch08/ch08-06-28-metric-style.png)

图：MetricStyle 最多渲染三个 metric；TimeDifference 可交给系统连续计时，无需每秒 notify，其他业务变化仍按需更新并受限速。

Live Update 是一种获得系统突出展示的资格，与具体某个 notification style 是两回事。当前 [Live Update 文档](https://developer.android.com/develop/ui/views/notifications/live-update) 要求通知使用标准 style、`BigTextStyle`、`CallStyle`、`ProgressStyle` 或 `MetricStyle`，声明 `POST_PROMOTED_NOTIFICATIONS`，请求 promoted ongoing（提升展示的持续通知），并满足 ongoing、content title、channel 等通用条件。

自定义内容 View、group summary（通知组摘要）和 `colorized=true` 都不符合通用资格。标题检查要看 style：固定 r1 的 `hasTitle()` 对 `CallStyle` 检查通话对象 `Person` 的名称是否非空。开启 `apiMetricStyle` 时，`MetricStyle` 可以不设 `contentTitle`，提升展示后可用指标或应用名补位。

从 API 36 起，`Notification.hasPromotableCharacteristics()` 可查通知本身是否符合要求，`NotificationManager.canPostPromotedNotifications()` 可查应用是否获准发布提升展示的通知。两项都返回 `true`，通知仍可能没被提升。例如在固定 r1 中，[NMS 的 `isPromotable()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/notification/NotificationManagerService.java#9855) 还会排除 importance 小于等于 `IMPORTANCE_MIN` 的渠道，以及系统内部用 `isBundleChannel()` 识别的聚合渠道。用户可以降级通知，OEM 也能附加条件。判断结果要看系统处理后的 `FLAG_PROMOTED_ONGOING`。

Android 17 的 [Semantic Coloring API](https://developer.android.com/about/versions/17/features#live-update) 为安全、警示、危险和中性信息提供语义色。[文字样式可能被移除](https://developer.android.com/reference/android/app/Notification#createSemanticStyleAnnotation%28int%29)，即使没有颜色，文案也要能表达原意。语义色不改变通知更新频率和图片处理成本的排查方法。


## channel importance 与传输优先级分别控制

展示层还有一组旋钮容易和优先级混淆，我们先分清楚。`NotificationChannel` importance（渠道重要程度）控制声音、震动、状态栏和 heads-up（横幅通知）等展示行为。它管的是展示这一层：FCM 传输优先级它改变不了，App 发往 NMS 的 Binder 请求调度优先级它也提高不了。


Android 8（API 26）起，channel 创建后由用户掌控其行为，App 这边没有任意提高打扰级别的余地；固定 API 契约则允许在用户未改过该 channel 设置时，通过重新创建降低 importance。名称和描述也可更新，按具体字段和用户锁定状态判断即可。

<!-- gracker-diagram: ch08-06-33-channel-mutation -->
![channel 创建后的控制权与有限修改](../../assets/diagrams/ch08/ch08-06-33-channel-mutation.png)

图：用户掌控 channel 行为；App 没有任意提高 importance 的余地，固定 API 允许未被用户改动时条件性降低。

heads-up 通常需要 high importance，还会受到设备是否解锁、勿扰模式、用户设置和 OEM policy 的影响。它没有适用于所有设备的固定动画时长或驻留秒数。是否使用高 importance 由业务紧急程度决定，想靠它缩短 FCM 传输时间，这条路走不通。

Android 13（API 33）起，普通通知需要 `POST_NOTIFICATIONS` 运行时权限。用户拒绝后，非豁免通知不会出现在 notification drawer（通知抽屉）。FGS 仍要提供通知，但相关提示可能只出现在 Task Manager（活动应用管理界面）中。发送端若继续大量发送 high 消息，却形成不了用户可见通知，还可能触发 FCM 降级。

<!-- gracker-diagram: ch08-06-34-permission-visibility -->
![通知权限与 FGS 的展示位置分别判断](../../assets/diagrams/ch08/ch08-06-34-permission-visibility.png)

图：API 33+ 普通通知受 POST_NOTIFICATIONS 约束；拒绝时 FGS 仍需通知，但提示可仅在 Task Manager 出现。

通知分组用于组织信息和控制重复提醒。`setGroup()` 并不保证减少 SystemUI 创建的 child row（子通知视图），也不会让 NMS 跳过每条通知的 ranking（排序与策略计算）。消息类场景可以用 `MessagingStyle`、稳定 ID、group summary 和 `setGroupAlertBehavior(GROUP_ALERT_SUMMARY)` 控制通知数量与重复提示。每个 child 仍应能独立表达内容。


## 端到端观测：每段使用自己的时钟

前面几节把链路拆开看了，这一节我们把它接回去：每一段用自己的时钟记下的数据，怎么拼成一条能核对的记录。查单条消息时，用同一个 `message_trace_id` 关联业务服务端和设备上能采到的事件。埋点不要上传 registration token（设备注册令牌）、Firebase Installation ID（FID）、完整 payload 或消息正文。[HTTP v1 的 `Message` 定义](https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages) 已将目标字段 `token` 标为弃用，建议改用 `fid`。两者都不要拿来做 trace ID。

查一批消息时，[FCM Data API](https://firebase.google.com/docs/reference/fcmdata/rest/v1beta1/projects.androidApps.deliveryData/list) 按应用、日期和 analytics label 分组。没有 label 的消息在同一应用、同一天归到一起。自定义批次号只留在服务端，FCM 分组时看不到它，所以要对齐两边的数据，就选少量不含个人信息的 label，别给每条消息分配一个新 label。使用 analytics label 需集成 Analytics SDK 并开启与 Firebase 的数据共享。

| 阶段 | 推荐字段 | 时钟说明 |
|---|---|---|
| 服务端发送 | `fcm_request_start/end`、priority、TTL、collapse key、analytics label、FCM 响应 message ID | 服务端单调时钟计算请求耗时，墙钟用于跨系统粗略关联 |
| FCM 传输 | 交付、等待、丢弃、延迟原因、代理和降级比例；启用 BigQuery 导出时的消息事件 | FCM Data API 按应用、日期和 label 聚合，查不到单条设备 trace |
| SDK callback | `RemoteMessage.sentTime`、original / delivered priority、callback wall time | 只覆盖进入回调的消息；`sentTime` 是发送时的 Unix 时间戳（毫秒），不能与设备的 `elapsedRealtime` 直接相减 |
| App 发布 | build、notify duration、process state bucket、permission / channel state | 设备内阶段使用 `elapsedRealtime` 单调时钟 |
| SystemUI | apply / reapply、row inflation、主线程和 inflation executor 状态 | 需要 Perfetto、平台日志或 userdebug 调试版本能力 |
| 用户行为 | impression、tap、dismiss | 必须说明事件来源和适用消息形态 |

BigQuery 中的 `MESSAGE_DELIVERED` 只表示设备上的 FCM SDK 收到消息。查不到这个事件，先核对[导出设置](https://firebase.google.com/docs/cloud-messaging/understand-delivery)：BigQuery 导出需要 Google Analytics，Android FCM SDK 从 20.1.0 起支持导出设备交付数据，应用级默认关闭，实例级设置优先。代理通知的分析数据需要 FCM SDK 24.0.0 及以上，等应用启动后才会上报，应用没打开就可能一直缺失。

FCM Data API 不依赖 Google Analytics，数据有抽样、舍入和延迟。按 `v1beta1` 字段定义，降级比例 `messageInsightPercents.priorityLowered` 的分母是已接受的消息数 `countMessagesAccepted`，代理展示比例 `proxyNotificationInsightPercents.proxied` 的分母是已接受的通知数 `countNotificationsAccepted`。这两个百分比各有各的分母，相加得到的数说明不了高优先级消息中受影响的比例。


旧 AndroidConfig 的后台 notification message 不进入业务 `onMessageReceived()`，应用这边在消息到达时也就没有入口可以写自定义 callback 埋点。若产品必须取得应用处理和自定义展示的记录，可以选择 data message，但应用要自行满足进程生命周期与后台执行约束。这项选择会同时影响可靠性、功耗和用户体验。

## Perfetto 关联查询与时间窗

下面的 SQL 用来列出前述三个应用自定义 trace section 及其所属进程、线程和耗时。查询结果只覆盖应用侧区间，还说明不了 SystemUI 已经完成显示：

```sql
SELECT
  s.id AS slice_id,
  p.upid,
  p.name AS process_name,
  t.utid,
  t.name AS thread_name,
  s.name,
  s.ts / 1e6 AS ts_ms,
  s.dur / 1e6 AS dur_ms
FROM slice AS s
JOIN thread_track AS tt ON s.track_id = tt.id
JOIN thread AS t ON tt.utid = t.utid
LEFT JOIN process AS p ON t.upid = p.upid
WHERE s.dur >= 0
  AND s.name IN (
  'Push:onMessageReceived',
  'Push:build',
  'Push:notify'
)
ORDER BY s.ts;
```

查询按照 `slice -> thread_track -> thread -> process` 逐层关联。如果把所有 FCM slice 与所有 SystemUI `inflate` slice 直接 join（连接），就会产生笛卡尔积——每条 FCM 记录都与每条 SystemUI 记录组合，这样算出的延迟在单条事件之间没有对应关系。


AOSP 的 SystemUI 提供 `NotificationContentInflater.AsyncInflationTask#doInBackground` trace section，覆盖后台内容准备，后续 apply / reapply 是另一阶段。另有异步任务区间 `NotificationRowContentBinderImpl.AsyncInflationTask` 和 apply 区间，单凭其中任何一个都定不了首次用户可见或屏幕实际呈现的端点。OEM 可以改变类名、线程名和 trace 埋点。实验室排查时，我们可在同一时间窗口观察：

<!-- gracker-diagram: ch08-06-39-systemui-trace-coverage -->
![后台准备、apply 和屏幕呈现分开观测](../../assets/diagrams/ch08/ch08-06-39-systemui-trace-coverage.png)

图：doInBackground 仅后台准备；其后的 apply/reapply、主线程接入和绘制另有阶段，单看这一段还判断不了用户是否已看到。

1. App 的 `Push:notify` 是否处于 Binder 等待；
2. `system_server` 是否在 NMS 入口或 Handler 队列等待；
3. SystemUI inflation executor、主线程和 RenderThread（渲染线程）是否繁忙；
4. 同一时间窗口是否伴随大量通知、图片解码、锁屏动画或 panel（通知面板）更新。

没有 notification key（通知唯一键）或平台日志时，这些现象只能说明时间上相关，单条通知的因果关系还没有建立。


## Android 17 平台与内核锚点

需要回到源码核对时，我们按下表找各层的固定入口，并留意每一层能核对到哪里：

| 层级 | 固定入口 | 能验证的范围 |
|---|---|---|
| App API | [`NotificationManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/NotificationManager.java) | `fixNotification()` 与同步 Binder 调用 |
| Notification 数据 | [`Notification.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/Notification.java) | timeout、style、progress state 与 MetricStyle |
| NMS | [`NotificationManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/notification/NotificationManagerService.java) | 校验、channel、限速、数量上限和异步入队 |
| 更新速率 | [`RateEstimator.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/service/notification/RateEstimator.java) | EWMA 到达率计算 |
| 通知超时 | [`TimeToLiveHelper.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/notification/TimeToLiveHelper.java) | elapsed realtime 与 AlarmManager |
| RemoteViews | [`RemoteViews.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/widget/RemoteViews.java) | action、Parcel 序列化、apply / reapply |
| SystemUI | [`NotificationRowContentBinderImpl.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationRowContentBinderImpl.kt) | 异步内容创建、缓存与复用 |
| GKI Binder | [`drivers/android/binder.c`](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/drivers/android/binder.c) | `BC_TRANSACTION` 到 `binder_transaction()` 的 IPC 传输 |

common kernel 的 Binder 代码能解释的，是 App、NMS 与 SystemUI 之间的 IPC 等待。FCM 云端接收、Google Play services 的优先级判断和通知代理都在 AOSP common kernel 之外，从 `binder.c` 推不出云端投递时延。

## 版本边界

按版本看，与这条链路有关的变化如下：

| Android 版本 | 相关变化 |
|---|---|
| Android 12 / API 31 | target 31+ 的应用在后台启动 FGS 受限；交付后仍为 high 的 FCM 消息是短暂豁免之一 |
| Android 13 / API 33 | `POST_NOTIFICATIONS` 运行时权限影响普通通知可见性 |
| Android 14 / API 34 | target 34+ 的 FGS 需要声明适用类型和对应权限 |
| Android 16 / API 36 | `Notification.ProgressStyle` 与 promoted ongoing / Live Update 能力 |
| Android 17 / API 37 | `Notification.MetricStyle`、Live Update Semantic Coloring；平台源码基线 `android-17.0.0_r1` |

FCM SDK、Google Play services 和 Android 平台版本要分别记录。即使设备都运行 Android 17，其 Firebase Messaging SDK 与 Play services 版本仍可能不同，`api_level` 一个字段代表不了三者。


## 小结

回头看整条链路，`MESSAGE_DELIVERED`、`notify()` 返回和用户看到通知，是三个不同事件。FCM 负责接受和传输消息。旧 `AndroidConfig` 的 data message 和前台消息走业务回调；v2 要看消息意图和客户端实际入口。通知发布时，NMS 同步完成校验和入队前工作，SystemUI 异步创建或复用通知内容。

NMS 用可配置的 EWMA 限制更新速率，SystemUI 支持异步 apply / reapply `RemoteViews`，`MetricStyle` 与 Live Update 则增加了系统模板和突出展示资格。要让推送稳定及时，需要发送用户可见内容、合理设置 priority、缩短 callback、合并高频更新，并按阶段留下记录。固定毫秒常量和未公开的 Play services 内部行为，都当不成可靠依据。

## 交叉引用

- [§9.5 Notification 性能与 ANR](../ch09-anr/05-notification-performance-anr.md)：`notify()` 同步阶段、NLS 回调和通知 ANR。
- [8.2 App 冷启动链路与 Binder Trace 分析](02-app-cold-start-binder-trace.md)：进程创建与 `Application.onCreate()`。
- [§25.3 WorkManager 实战](../../part5-app/ch25-power-size/03-wakelock-alarm-workmanager.md)：regular / expedited work 与后台调度。
- [§25.2 前台服务类型执行模型](../../part5-app/ch25-power-size/02-background-power-foreground-service.md)：FGS 类型、超时、Job 配额与恢复。
- [§4.3 Cached App Freezer](../../part1-fundamentals/ch04-memory/03-lmkd-freezer-memory-pressure.md)：缓存进程的冻结与解冻。
- [§1.9 Binder IPC](../../part1-fundamentals/ch01-architecture/09-ipc-binder-performance.md)：同步 Binder 与线程等待。

## 参考资料

- [FCM Android 消息接收](https://firebase.google.com/docs/cloud-messaging/android/receive-messages)
- [FCM Android 消息优先级与降级](https://firebase.google.com/docs/cloud-messaging/android-message-priority)
- [FCM 交付数据说明](https://firebase.google.com/docs/cloud-messaging/understand-delivery)
- [Android 通知 channel](https://developer.android.com/develop/ui/views/notifications/channels)
- [Android 通知运行时权限](https://developer.android.com/develop/ui/views/notifications/notification-permission)
- [Android 17 MetricStyle](https://developer.android.com/develop/ui/views/notifications/metric-style)
- [Live Update 通知](https://developer.android.com/develop/ui/views/notifications/live-update)

- [AndroidConfigV2 EAP 迁移与处理契约](https://firebase.google.com/docs/cloud-messaging/send/v2-api)
- [固定开源 Firebase Messaging 自动展示实现](https://github.com/firebase/firebase-android-sdk/blob/dc0ce88130e7f9621506471af919054cb2453aae/firebase-messaging/src/main/java/com/google/firebase/messaging/DisplayNotification.java)
- [通知 channel 创建接口的条件性 importance 更新](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/NotificationManager.java)
