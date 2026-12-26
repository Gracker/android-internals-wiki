---
title: 低带宽、流媒体与本地网络适配
chapter: '24.9'
section: '24.9'
status: finalized
applicable_versions: Android 15 (API 35) - Android 17 (API 37); Android 16 QPR2 约束卫星网络能力；低带宽/高时延网络场景
last_verified: '2026-12-23'
last_source_verified_at: '2026-12-23'
last_rework_at: '2026-12-23'
last_verified_against: Android 17 / API 37 android-17.0.0_r1; constrained networks, FCM FID migration, HTTP and DEFLATE RFCs, NSD, NDK and Media3 references checked 2026-12-23; T-Satellite product pages checked 2026-10-25
confidence: high
tags:
  - network
  - satellite
  - low-bandwidth
  - connectivity
  - reliability
  - streaming
  - local-network
related_chapters:
- '12.1'
- '1.21'
- '12.2'
- '24.5'
- '24.6'
- '24.3'
- '24.7'
- '26.1'
- '18.1'
- '26.10'
sources:
- type: official
  path: https://developer.android.com/develop/connectivity/satellite/constrained-networks
- type: official
  path: https://developer.android.com/about/versions/17/features
- type: official
  path: https://developer.android.com/about/versions/15/features
- type: official
  path: https://developer.android.com/develop/connectivity/network-ops/reading-network-state
- type: official
  path: https://developer.android.com/reference/android/net/NetworkCapabilities
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback
- type: aosp
  path: packages/modules/Connectivity/service/src/com/android/server/ConnectivityService.java
- type: official
  path: https://developer.android.com/reference/androidx/work/NetworkType#UNMETERED
- type: official
  path: https://developer.android.com/reference/android/telephony/satellite/SatelliteManager
- type: official
  path: https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages#Message
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/migrate/tokens-to-fids
- type: official
  path: https://firebase.google.com/docs/cloud-messaging/android/client
- type: official
  path: https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages#androidconfig
- type: official
  path: https://firebase.google.com/docs/reference/admin/node/firebase-admin.messaging.androidconfig
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc9112#section-9.3
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc9110#section-10.1.1
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc1951#section-1.1
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc8446#section-4.1.2
- type: aosp
  path: packages/modules/Connectivity/framework/src/android/net/NetworkCapabilities.java
- type: aosp
  path: packages/modules/Connectivity/framework/src/android/net/ConnectivityManager.java
- type: aosp
  path: frameworks/base/telephony/java/android/telephony/ServiceState.java
- type: aosp
  path: frameworks/base/telephony/java/android/telephony/satellite/SatelliteManager.java
- type: carrier
  path: https://www.t-mobile.com/coverage/satellite-phone-service
- type: carrier
  path: https://www.t-mobile.com/news/network/t-satellite-data-ready-app-expansion
- type: clipping
  path: Clippings/Android 性能优化 - 缓存优化：冷热端分离+重排序，提升缓存命中率.md
- type: local
  path: intake/daily-info/2026-05-20.md
- type: official
  path: https://developer.android.com/reference/android/telephony/SubscriptionInfo#getStreamingAppMaxDownlinkKbps()
- type: official
  path: https://developer.android.com/reference/android/telephony/SubscriptionInfo#getStreamingAppMaxUplinkKbps()
- type: official
  path: https://developer.android.com/reference/android/telephony/SubscriptionManager#getActiveSubscriptionInfoList()
- type: official
  path: https://developer.android.com/reference/android/telephony/SubscriptionManager#getActiveDataSubscriptionId()
- type: official
  path: https://developer.android.com/reference/android/telephony/TelephonyCallback.ActiveDataSubscriptionIdListener
- type: aosp
  path: frameworks/base/telephony/java/android/telephony/SubscriptionManager.java
- type: official
  path: https://developer.android.com/reference/android/net/NetworkCapabilities#getSubscriptionIds()
- type: official
  path: https://developer.android.com/privacy-and-security/local-network-permission
- type: official
  path: https://developer.android.com/privacy-and-security/local-network-definition
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17
- type: official
  path: https://developer.android.com/blog/posts/android-17-is-here
- type: official
  path: https://developer.android.com/reference/android/net/nsd/NsdManager
- type: official
  path: https://developer.android.com/reference/android/net/nsd/NsdManager.ServiceInfoCallback
- type: official
  path: https://developer.android.com/reference/android/net/nsd/NsdServiceInfo
- type: official
  path: https://developer.android.com/reference/android/net/Network#getSocketFactory()
- type: official
  path: https://developer.android.com/reference/android/net/nsd/DiscoveryRequest
- type: aosp
  path: frameworks/native/include/android/multinetwork.h
- type: official
  path: https://developer.android.com/privacy-and-security/local-network-permission#errors
- type: official
  path: https://developer.android.com/reference/androidx/media3/exoplayer/trackselection/AdaptiveTrackSelection
- type: official
  path: https://developer.android.com/reference/androidx/media3/exoplayer/upstream/DefaultBandwidthMeter
- type: official
  path: https://developer.android.com/reference/androidx/media3/exoplayer/upstream/BandwidthMeter
- type: official
  path: https://developer.android.com/reference/androidx/media3/common/util/UnstableApi
- type: official
  path: https://developer.android.com/privacy-and-security/security-config
- type: official
  path: https://developer.android.com/about/versions/17/changes/messagequeue
- type: official
  path: https://developer.android.com/ndk/reference/group/networking
- type: research-feed
  path: intake/research-feeds/2026-04-08-11-android17-network-data-plan-streaming-access-local-network-tls.md
- type: daily-info
  path: intake/daily-info/2026-05-24.md
- type: clippings-structure
  path: '[结构参考: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md]'
- type: clippings-structure
  path: '[结构参考: Clippings/Android 性能优化 - 缓存优化：冷热端分离+重排序，提升缓存命中率.md]'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch24-io-network/10-satellite-low-bandwidth-network.md
- src/part5-app/ch24-io-network/14-android17-streaming-local-network.md
---

# 低带宽、流媒体与本地网络适配

卫星直连指手机与卫星直接通信，在地面基站覆盖不足时提供有限连接。这类网络通常吞吐较低、往返时延较高，连接可能间歇可用，系统还可能限制后台应用访问。我们在本文里把应用在一种网络状态下允许使用的字节数、访问频率和后台活动范围统称为“数据预算”，请求优先级、离线队列、媒体规格、推送投递和监控都从这一份预算里支出。适配做到这一步才算完成，只在状态栏挂一个卫星图标是交代不过去的。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`。

Android 15 和 Android 16 QPR2 用于说明公开 API 的版本变化；QPR（Quarterly Platform Release）是 Android 的季度平台更新。至于卫星短信、紧急通信、运营商开通和卫星调制解调器控制，它们游离在普通应用的数据网络适配之外，本文不再展开。

低带宽和卫星网络要求应用缩小请求、延长容错窗口并允许离线。流媒体还要根据吞吐预算调整码率。在 Android 17 上，目标 API 为 37 的应用发现或连接局域网设备时，还要区分系统选择器授予的单项访问权和本地网络运行时权限。

## 低带宽与卫星网络的数据预算

### 平台版本与公开能力

我们先看 Android 平台分三步公开了哪些信号：

| 版本 | 公开能力 | 应用能得出的结论 |
| --- | --- | --- |
| Android 15 / API 35 | `TRANSPORT_SATELLITE`；`ServiceState.isUsingNonTerrestrialNetwork()` | 网络使用卫星传输；电话业务注册在非地面网络 |
| Android 16 / API 36 | `NET_CAPABILITY_NOT_BANDWIDTH_CONSTRAINED`；`SatelliteManager.registerStateChangeListener()` | 网络是否受带宽约束；卫星状态监听受权限约束 |
| Android 16 QPR2（36.1）至 Android 17 | 约束卫星网络（constrained satellite network）接入；`SatelliteManager.PROPERTY_SATELLITE_DATA_OPTIMIZED` | 在 `AndroidManifest.xml` 中声明已优化的应用，可以在仅有约束卫星网络时使用数据 |

表里的 `TRANSPORT_SATELLITE = 10` 和 `NET_CAPABILITY_NOT_BANDWIDTH_CONSTRAINED = 37` 都定义在 [`NetworkCapabilities.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/NetworkCapabilities.java) 中：前者在 API 35 / U 扩展 12 公开，后者在 API 36 / U 扩展 16 公开。Android 17 功能页说明，约束卫星网络支持随 Android 16 QPR2 上线，17 延续并记录了这项能力。

旧设备如果不支持带宽约束位，查不到它只能记为“未知”。在支持这两个信号的设备上，传输方式和带宽约束要分开看：

- `hasTransport(TRANSPORT_SATELLITE)` 表示网络使用卫星传输。
- 缺少 `NET_CAPABILITY_NOT_BANDWIDTH_CONSTRAINED` 表示网络受带宽约束。
- 卫星网络也可能带有“不受带宽约束”能力。官方仍建议在所有卫星网络上减少数据用量。
- 非卫星网络也可能缺少“不受带宽约束”能力，应用应按约束网络处理。

`NET_CAPABILITY_NOT_METERED` 描述计费属性，`NET_CAPABILITY_NOT_CONGESTED` 描述当前拥塞状况，这两个位各有各的用途，带宽约束位要单独看。`getLinkDownstreamBandwidthKbps()` 和 `getLinkUpstreamBandwidthKbps()` 估算的是设备与接入网络之间的首跳带宽，应用到服务端的吞吐要另测。

应用请求并使用[受带宽约束的网络](https://developer.android.com/reference/android/net/NetworkCapabilities#NET_CAPABILITY_NOT_BANDWIDTH_CONSTRAINED)时，下载和上传速率必须分别低于对应的首跳估算值，还要限制访问频率。哪怕每次只传几个字节，轮询太频繁也可能被系统阻断。高带宽传输同样可能触发阻断，系统还可能禁止非前台应用访问这条网络。

<!-- gracker-diagram: a269-01-independent-network-signals -->
![卫星、约束与计费分别形成预算](../../assets/diagrams/ch24/a269-01-independent-network-signals.png)

图：卫星但不约束、约束但非卫星都成立；预算还要结合应用可用性与真实请求结果。

### AndroidManifest.xml 的接入声明

Android 应用默认绕开约束卫星网络，完成数据预算适配之后，才轮到我们在 `<application>` 中加入平台要求的元数据。下面的清单声明该应用已经针对卫星数据做过优化：

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

<application ...>
    <meta-data
        android:name="android.telephony.PROPERTY_SATELLITE_DATA_OPTIMIZED"
        android:value="com.example.app" />
</application>
```

`INTERNET` 用于联网，`ACCESS_NETWORK_STATE` 用于注册网络回调；`android:value` 要替换为应用包名。根据 [`constrained satellite networks` 指南](https://developer.android.com/develop/connectivity/satellite/constrained-networks)，这项声明允许应用在约束卫星网络是唯一网络时使用该网络，也让系统设置页能够识别已经优化的应用。声明只说明应用一侧完成了适配；设备是否具备卫星功能、用户是否订阅、运营商是否放行、当前位置有没有覆盖，都要另行确认。

这项元数据要由宿主应用自己加入。声明代表的是完整应用已经控制数据量和访问频率，而图片、视频、后台任务和遥测事件（应用为分析运行情况而记录并上传的行为或性能数据）都握在宿主手里，网络库替它作不了这个承诺。


### 以“最佳匹配网络”驱动应用预算

先看请求走哪条网络。如果应用只走[默认网络](https://developer.android.com/develop/connectivity/network-ops/reading-network-state#listening-events)，用 `registerDefaultNetworkCallback()` 跟踪它就够了。默认网络可以是 VPN。切网后，新连接走新的默认网络，已有连接却可能还在原来的网络上。

如果要像卫星网络指南那样监听满足特定条件的网络，`registerNetworkCallback()` 会报告所有匹配项。Wi-Fi、蜂窝与卫星并存时，把每次回调都写进同一个布尔值，最后留下的只是最近一次回调的结果。下面用 `registerBestMatchingNetworkCallback()` 只跟踪满足这份请求的最佳网络。它不会要求系统新建网络，也不会把应用的流量切过去。

`registerBestMatchingNetworkCallback()` 从 API 31 起可用。示例还用到了 API 36 的带宽约束位，按 Android 16 和 Android 17 的要求处理 `ConnectivityManager` 异常。监听器复用调用方的 `Handler`，把同一条网络的状态合成一份不可变快照。`null` 表示当前没有可用的预算，自动传输先暂停。

```kotlin
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.os.Handler
import android.os.Looper
import androidx.annotation.RequiresApi
import java.io.Closeable

@RequiresApi(36)
class ConstrainedNetworkMonitor(
    private val connectivityManager: ConnectivityManager,
    private val handler: Handler,
    private val onChanged: (Snapshot?) -> Unit,
    private val onMonitorError: (RuntimeException) -> Unit,
) : Closeable {

    data class Snapshot(
        val network: Network,
        val constrained: Boolean,
        val satellite: Boolean,
        val validated: Boolean,
        val metered: Boolean,
        val suspended: Boolean,
        val blocked: Boolean,
        val downstreamKbps: Int,
        val upstreamKbps: Int,
    ) {
        val useReducedDataMode: Boolean
            get() = constrained || satellite

        val canTransfer: Boolean
            get() = validated && !suspended && !blocked
    }

    private var current: Network? = null
    private var latestCaps: NetworkCapabilities? = null
    private var blocked: Boolean? = null
    private var started = false
    private var registered = false

    private val request = NetworkRequest.Builder()
        .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        .removeCapability(
            NetworkCapabilities.NET_CAPABILITY_NOT_BANDWIDTH_CONSTRAINED,
        )
        .build()

    private val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            if (!registered) return
            current = network
            latestCaps = null
            blocked = null
            onChanged(null)
        }

        override fun onCapabilitiesChanged(
            network: Network,
            caps: NetworkCapabilities,
        ) {
            if (!registered || network != current) return
            latestCaps = caps
            publish(network)
        }

        override fun onBlockedStatusChanged(
            network: Network,
            blocked: Boolean,
        ) {
            if (!registered || network != current) return
            this@ConstrainedNetworkMonitor.blocked = blocked
            publish(network)
        }

        private fun publish(network: Network) {
            val caps = latestCaps ?: return
            val isBlocked = blocked ?: return
            onChanged(
                Snapshot(
                    network = network,
                    constrained = !caps.hasCapability(
                        NetworkCapabilities.NET_CAPABILITY_NOT_BANDWIDTH_CONSTRAINED,
                    ),
                    satellite = caps.hasTransport(
                        NetworkCapabilities.TRANSPORT_SATELLITE,
                    ),
                    validated = caps.hasCapability(
                        NetworkCapabilities.NET_CAPABILITY_VALIDATED,
                    ),
                    metered = !caps.hasCapability(
                        NetworkCapabilities.NET_CAPABILITY_NOT_METERED,
                    ),
                    suspended = !caps.hasCapability(
                        NetworkCapabilities.NET_CAPABILITY_NOT_SUSPENDED,
                    ),
                    blocked = isBlocked,
                    downstreamKbps = caps.linkDownstreamBandwidthKbps,
                    upstreamKbps = caps.linkUpstreamBandwidthKbps,
                ),
            )
        }

        override fun onLost(network: Network) {
            if (registered && network == current) {
                current = null
                latestCaps = null
                blocked = null
                onChanged(null)
            }
        }
    }

    private fun requireHandlerThread() {
        check(Looper.myLooper() == handler.looper)
    }

    fun start() {
        requireHandlerThread()
        check(!started)
        started = true
        try {
            connectivityManager.registerBestMatchingNetworkCallback(
                request,
                callback,
                handler,
            )
        } catch (error: RuntimeException) {
            onChanged(null)
            onMonitorError(error)
            return
        }
        registered = true
    }

    override fun close() {
        requireHandlerThread()
        if (!registered) return
        registered = false
        current = null
        latestCaps = null
        blocked = null
        try {
            connectivityManager.unregisterNetworkCallback(callback)
        } catch (error: RuntimeException) {
            onMonitorError(error)
        } finally {
            onChanged(null)
        }
    }
}
```

示例从 `NetworkRequest.Builder` 的默认条件里移除了“不受带宽约束”，所以受约束和不受约束的网络都能匹配。请求仍保留 `NET_CAPABILITY_NOT_VPN`。如果应用走 VPN，回调里这条非 VPN 网络的预算就只能当参考，隧道自己的预算另算。

Android 16 和 Android 17 上，网络初次可用时的公开回调顺序是 `onAvailable()` → `onCapabilitiesChanged()` → `onLinkPropertiesChanged()` → `onBlockedStatusChanged()`。示例不需要链路属性，所以没覆写第三个方法。别在 `onAvailable()` 里同步查询能力或链路属性，查询结果可能已经过时。

`onAvailable()` 先让旧预算失效。等同一条网络的能力和阻断状态都到齐，监听器才发布快照。`blocked` 指系统是否限制当前 UID（应用的 Linux 用户标识）访问这条网络。`onLost()` 只清除当前网络，避免旧网络的丢失事件清掉新预算。

`canTransfer` 只检查公网验证、暂停和阻断状态。在约束网络上，即使它返回 `true`，调度器仍要按快照里的上下行估算值限速并控制访问频率。Android 17 [用 `0` 表示首跳带宽未指定](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/NetworkCapabilities.java#1760)。这时我们建议先推迟相应方向的自动传输，把 `0` 按未知处理。

每个监听器只启动一次。`start()`、`close()` 和回调都在同一 `Handler` 线程上执行。`close()` 先停止处理回调，再尝试注销，即使注销失败也会清空预算。调用方应在 `onMonitorError` 中记录异常，注销失败时按配额尚未释放来处理。若调用方持有 `HandlerThread`（带消息循环的后台线程），应先注销再退出线程。

排查注册失败时，要把同一 UID 下其他没注销的请求和回调一起算进去。[每个 UID 最多有 100 个尚未释放的请求或回调](https://developer.android.com/reference/android/net/ConnectivityManager)。`registerBestMatchingNetworkCallback()`、`registerNetworkCallback()` 及其变体、`requestNetwork()` 和 `ConnectivityDiagnosticsManager.registerConnectivityDiagnosticsCallback()` 共享这份配额。超限会抛出 `RuntimeException`，应查找未注销的回调，避免反复注册。

接入约束卫星网络本身没有特定的 SDK 依赖。编译 SDK 决定代码能否引用符号，设备 API 级别和 SDK 扩展版本决定运行时提供哪些能力。官方允许在较低版本上直接使用前述两个常量的整数值，但设备是否支持相应能力，要另行确认。没有跨 QPR 验证环境时，把数值留在适配层；不支持相应能力时，继续使用默认网络回调和应用实测指标。

排查“明明切了网，为什么还在限速”时，把回调里的 `Snapshot.network` 和客户端绑定的 `Network` 对照起来。两者不同时，按绑定网络自己的能力做预算。没显式绑定的连接，还要看它建立时的默认网络以及之后有没有重连。测试时把 VPN 打开、关掉各试一次。

### NTN（非地面网络）状态与数据网络能力的分工

NTN 是 non-terrestrial network，即非地面网络。Android 15 的 [`ServiceState.isUsingNonTerrestrialNetwork()`](https://developer.android.com/reference/android/telephony/ServiceState#isUsingNonTerrestrialNetwork%28%29) 表示设备的电话业务注册信息中存在非地面网络。

[`ServiceState.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/telephony/java/android/telephony/ServiceState.java) 的实现遍历 `NetworkRegistrationInfo`，只要一个电话业务注册条目标记为 NTN，就返回 `true`。

这个值适合解释电话业务状态，却证明不了当前应用的数据正在经过卫星：应用还可能在使用 Wi-Fi、VPN 或另一张订阅的数据网络。所以我们做数据访问与低数据模式决策时，以 `NetworkCapabilities` 为准；确有电话业务界面需要时，再通过具备相应权限的电话服务回调读取 `ServiceState`。

[`SatelliteManager`](https://developer.android.com/reference/android/telephony/satellite/SatelliteManager) 和 `registerStateChangeListener()` 从 API 36 起公开，清单所用的 `PROPERTY_SATELLITE_DATA_OPTIMIZED` 常量到 36.1 才公开。注册和注销状态监听器需要 `READ_BASIC_PHONE_STATE`、`READ_PHONE_STATE`、`READ_PRIVILEGED_PHONE_STATE` 或运营商特权之一。声明清单元数据不会授予监听权限。

源码中的 `getSatelliteDataOptimizedApps()`、`requestNtnSignalStrength()`、`requestTimeForNextSatelliteVisibility()` 和 `getSatelliteDisallowedReasons()` 都标为 `@SystemApi`，并要求 `SATELLITE_COMMUNICATION` 特权权限。`@SystemApi` 只向指定系统组件开放，普通第三方应用的网络策略要建立在公开 API 之上。

### 先定义数据预算，再调整网络参数

约束网络适合把少量待发送的数据攒起来一次传完；空闲时段停掉轮询，只为维持连接的周期心跳也一并停掉。每个功能动手前先回答四个问题：

- 用户没有立即发起时，这项请求能否推迟；
- 发送失败后，数据是否已经安全保存在本地；
- 同一目标能否和相邻操作合并；
- 服务端能否用幂等键识别重复提交。幂等键是客户端为一次业务操作生成的唯一标识。重试时沿用同一个键，服务端要在约定的有效期内据此去重，避免重复扣款等业务后果。

在此基础上，我们可以把请求分成四类。分类依据是这项操作对用户的意义，URL 和 HTTP 方法只是表面特征：

| 类别 | 典型操作 | 约束网络策略 |
| --- | --- | --- |
| 用户关键 | 用户主动发送短文本、确认回执、当前任务必需的小型配置 | 允许发送，缩减字段，分别显示本地保存与服务端确认状态 |
| 用户交互 | 手动刷新轻量列表、低清地图或缩略图 | 用户触发后发送，减小页大小，不连续预取 |
| 可延迟 | 内容预取、推荐刷新、非必要配置轮询 | 暂停，等待非约束网络 |
| 批量传输 | 原图、视频、大文件、全量同步、历史行为事件回传 | 默认暂停；确需发送时采用可恢复协议并给出进度 |

“用户关键”给的是发送优先级，重试的账照样要算。怎么算？先看这次尝试走到了哪一步。复用 [HTTP/1.1 持久连接](https://www.rfc-editor.org/rfc/rfc9112#section-9.3)时，不必再算一次建连握手。客户端带着 [`Expect: 100-continue`](https://www.rfc-editor.org/rfc/rfc9110#section-10.1.1) 等待响应时，服务端可能在请求体发出前就返回 `401`。这时请求头和响应已经占了流量，请求体却一个字节也没发。

握手、请求和响应各自收发的字节，逐次都按同一种计算方式记录，传了一部分就只计那一部分。客户端还要把排队状态、最近一次错误和下一次允许尝试的时间写入持久化存储，进程重启后继续遵守同一策略。


### 超时、重试与退避

普通移动网络的超时值放到高时延网络上并不合适，把所有超时统一放大同样解决不了问题。建立连接、写入请求、等待响应头和读取响应体是不同阶段，我们应按真实卫星链路的测量分布和业务期限分别配置。

只有同时满足这些条件，重试才有意义：

- 请求是幂等的，或服务端支持幂等键；
- 失败发生在可恢复的网络阶段；
- 本地仍有足够的数据预算；
- 服务端给出 [`Retry-After`](https://www.rfc-editor.org/rfc/rfc9110#section-10.2.3) 时，重试时间以它指定的时间为最早时间。这个值可以是 HTTP 日期，也可以是从收到响应起要等的秒数；
- 新尝试不会越过用户可理解的任务期限。

连续失败后，我们逐步延长等待时间，这就是重试退避；再在等待时间上加一点随机偏移，让大量设备错开同一时刻再次请求，这个偏移常称为随机抖动。退避状态按主机、接口和业务队列隔离。HTTP 429 表示请求过多，503 表示服务暂时不可用，这两类要和网络不可达分别记录；TLS 证书错误、身份验证（鉴权）失败和业务校验失败则要另行处理，网络重试帮不上忙。应用从无网络恢复时也别同时启动所有队列，调度器应按优先级分批提交。

Android 后台任务框架 WorkManager 的 `UNMETERED` 约束只表示网络不按流量计费，和 `NET_CAPABILITY_NOT_BANDWIDTH_CONSTRAINED` 这个能力位是两回事。所以 WorkManager 批量任务开始传输前，需要再次读取应用保存的网络预算；发现约束网络后结束本次工作或延后执行，同时避免反复重新入队造成额外唤醒。

<!-- gracker-diagram: a269-05-retry-eligibility-and-deadline -->
![重试受幂等、服务端退避和任务期限约束](../../assets/diagrams/ch24/a269-05-retry-eligibility-and-deadline.png)

图：429/503 与无网络分别分类；证书、鉴权和业务校验错误不靠重复网络重试解决。

### Firebase Cloud Messaging（FCM）的约束网络投递

用 FCM HTTP v1 给一个应用实例发轻量提示，`message.fid` 指定发给谁，`message.android.bandwidth_constrained_ok` 控制是否允许在约束网络上投递。请求中的 `FIREBASE_INSTALLATION_ID` 要换成客户端向 FCM 注册成功后上报的 Firebase Installation ID（FID，Firebase 安装标识符）：

```json
{
  "message": {
    "fid": "FIREBASE_INSTALLATION_ID",
    "data": {
      "type": "message_hint",
      "id": "server_message_id"
    },
    "android": {
      "bandwidth_constrained_ok": true,
      "collapse_key": "message_hint"
    }
  }
}
```

[`Message`](https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages#Message) 的发送目标必填且互斥：`fid`、`token`、`topic`（主题）或 `condition`（条件）只能选一个。`token` 已弃用。迁移时只把字段名从 `token` 改成 `fid` 会出错，`fid` 不接受旧注册令牌。

按 [FID 迁移指南](https://firebase.google.com/docs/cloud-messaging/migrate/tokens-to-fids)，Android 客户端的 `firebase-messaging` 最低版本是 `25.1.0`，推荐 `25.1.2` 或更高版本。在清单中把 `firebase_messaging_installation_id_enabled` 设为 `true`，用 `FirebaseMessagingService.onRegistered()` 替代 `onNewToken()`。SDK 默认开启自动初始化。手动注册时，用 `register()` 替代 `getToken()`。`register()` 只触发注册，FID 从回调里取。即使回调给出的 FID 没变，也要同步到服务端，因为上一次上传可能没成功。

新旧客户端并存时，我们建议服务端按上报的标识类型选字段，别靠字符串长度或格式猜。未迁移实例的有效旧令牌仍走 `token`，已注册的 FID 走 `fid`。暂时分不清类型时，过渡期内 `token` 可以接收两种标识。这个字段将来会移除，迁移完成后应切到 `fid`。一旦某个实例用 FID 注册成功，它原来的令牌就失效了。继续向旧令牌发送会收到 `UNREGISTERED`（HTTP `404`），这时该清理旧记录，它和弱网重试是两回事。

客户端主动关闭推送时，用 `unregister()` 替代 `deleteToken()`。注销只停止接收 FCM 消息，不删除 FID。要让下次启动后仍保持注销，还要关闭自动初始化。仍用旧版 Instance ID API 管理注册的应用也要迁移：[Firebase 提醒](https://firebase.google.com/docs/cloud-messaging/android/client)，Instance ID 支持最早可能于 2027 年 9 月 29 日停止。这个日期只针对 Instance ID，`token` 字段的移除时间是另一回事。

多个项目给同一个实例发消息时，实例只能在一个主项目下注册一个 FID。其他项目取得跨项目授权后，也要通过主项目的端点向这个 FID 发消息，消耗主项目的配额。非主题消息的发送方标识会变成主项目的发送方 ID。旧客户端若靠这个字段区分发送方，迁移期间要保留旧令牌对应的发送路径。新客户端要区分业务来源时，可以在 `data` 中显式传递来源标识，别再依赖已弃用的 `RemoteMessage.getSenderId()`。

只有验证过应用能在约束网络上处理消息，才给需要及时送达的轻量提示设置 `bandwidth_constrained_ok: true`。不设置时，FCM 会等到设备连上非约束网络再投递，消息仍受存活时间限制。提示里只带资源标识，客户端按当前预算决定是否获取详情。

`restricted_satellite_ok` 单独控制受限卫星网络上的投递。只有应用已获准使用这类网络、消息也能在该网络上处理时才开启。能否接入还取决于运营商设置和设备型号。两项标记在 [Firebase Admin Node.js SDK](https://firebase.google.com/docs/reference/admin/node/firebase-admin.messaging.androidconfig) 中分别叫 `bandwidthConstrainedOk` 和 `restrictedSatelliteOk`。用该 SDK 发送 FID 消息至少需要 `14.1.0`。

`collapse_key` 是折叠键。假设设备离线时，服务端按上面的格式连发了两条提示，`id` 不同，折叠键都是 `message_hint`。恢复联网时，客户端可能只收到后一条。只关心最新状态时，按最后一个 `id` 拉取详情就够了。要补齐每一条消息，就把提示当作同步信号，按本地保存的游标拉取缺失的记录。TTL（time to live，存活时间）决定 FCM 最长保留消息多久，应按提示的有效期设置。

<!-- gracker-diagram: a269-06-fcm-two-conditions -->
![FCM投递标记与业务数据拉取分别控制](../../assets/diagrams/ch24/a269-06-fcm-two-conditions.png)

图：TTL 控制等待期限，collapse_key 适合只需最新状态的消息；服务端标记必须对应实际适配。

### 先减少载荷和网络往返

业务载荷过大时，调协议参数只能省下剩余开销。低数据模式下，我们可以从这些位置减少字节：

- 列表只取当前界面需要的字段，控制单页记录数。增量游标是服务端返回的同步位置标记，客户端下次携带它，只请求该位置之后的变化；
- 图片按显示尺寸请求缩略图，禁止自动下载原图；
- 音视频关闭自动播放，按实测选择较低的码率，体验维持不住时明确暂停；
- 写操作先持久化，合并可交换的相邻操作，保留每项操作的幂等键；
- 产品行为事件（常称埋点）先聚合和采样，超过保留期限后按产品规则丢弃低价值事件；
- 服务端响应避免重复返回客户端已持有的静态配置。

加密和压缩是两件事。比如，看到连接使用 [TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446#section-4.1.2)，推不出应用有没有压缩载荷。给已压缩的图片或视频再套一层通用压缩，也未必能省流量。[RFC 1951 §1.1](https://www.rfc-editor.org/rfc/rfc1951#section-1.1) 指出，不存在能让所有输入都变小的无损压缩算法。取同一批业务数据，比较开启和关闭压缩时传输的字节数，再看设备 CPU 时间、耗电和服务端兼容性。压缩算法、缓存策略、离线写入与冲突处理见 [24.3 数据缓存与离线优先](03-data-cache-offline-first.md)。

### 本地队列与投递状态

界面文案里，我们要区分这几种状态：

- 已保存到本地；
- 等待网络发送；
- 服务端已经接收；
- 发送失败，需要用户处理。

卫星覆盖可能间歇中断，本地入队离“已送达”还有一段网络路径，界面要把这两件事分开。删除、支付、权限修改等敏感操作要显示服务端确认结果：客户端把请求写了出去，只说明发送流程启动了。


### 协议选型

HTTP/1.1、HTTP/2、HTTP/3、gRPC 和 WebSocket 的表现取决于代理、网关、服务端、握手复用与连接存活时间。RTT（往返时间）是数据从客户端到对端再返回所需的时间。RTT 较高时，减少往返次数、复用已建立连接通常有价值；至于哪个协议在卫星网络上固定胜出，从这些机制本身是推不出来的。

工程决策上，我们靠得住的是这几条：

- 保持请求主机集合稳定，复用已有连接，避免每项小操作都建立独立客户端；
- 同步交互改为“本地提交、后台发送、回执更新”，界面不等待一次长往返；
- WebSocket 和 gRPC 流的心跳、重连受服务端策略控制，后台不可用时停止保活；
- HTTP/3 需要在真实运营商路径上验证。它使用的 QUIC 传输协议通常基于 UDP，可能受网关和 UDP 路径可用性影响；
- 大文件使用可恢复上传或 HTTP 范围请求（按字节范围分段下载）时，要同时控制分块数量，避免过小分块增加往返次数；
- HTTPDNS（通过 HTTP 或 HTTPS 获取域名解析结果）查询不进入 `Dns.lookup()` 的同步路径，按 [24.7 HTTPDNS 与 OkHttp Dns 的执行边界](07-httpdns-okhttp-dns-boundary.md)处理。

卫星网络可能只允许部分应用、目标地址和协议。连接库识别出卫星传输，只说明传输层的事实，运营商允许访问哪些站点是另一层规则。产品界面需要提供“当前服务不可用”的明确状态。

### 运营商产品规则与平台声明

平台元数据只表明应用已经按低数据预算适配；运营商仍可按设备、套餐、地区、覆盖和合作范围决定服务可用性。T-Mobile 的 [`T-Satellite` 服务页](https://www.t-mobile.com/coverage/satellite-phone-service) 和 [应用扩展公告](https://www.t-mobile.com/news/network/t-satellite-data-ready-app-expansion)可以用于了解一个商用产品的限制；其他 Android 卫星网络是否采用相同的受支持应用列表、速度或应用类别，要逐家确认。

落到客户端，我们按平台能力控制数据预算，再由服务端功能配置决定自家功能是否开放；一家运营商的公开列表只能说明它自己的状态。界面上的“服务已经开通”要另有依据。

### 观测数据的分层与隐私

适配效果要靠数据说话：每次网络预算变化记录一项轻量事件，每个请求继续使用已有网络监控系统采集各阶段耗时。我们建议保留这些信息：

| 观察对象 | 字段 | 用途 |
| --- | --- | --- |
| 平台能力 | 是否卫星、是否约束、是否具备 `NET_CAPABILITY_VALIDATED`、是否计费、网络切换序号 | 解释为何进入低数据模式；网络切换序号由应用在当前 `Network` 变化时递增，用于关联同一条路径上的事件 |
| 带宽提示 | 首跳上下行估算值、值是否未知 | 观察平台提示，避免当成设备到服务端的实际测速 |
| 请求阶段 | DNS、连接尝试、TLS、请求结束至响应头事件的等待、上传、下载、总耗时 | 明确各库事件边界；HTTPS 的连接阶段可能已包含 TLS，响应头事件差只是首字节等待的代理指标，不能重复累计 |
| 数据预算 | 请求与响应字节、压缩后字节、重试额外字节 | 检查降级是否减少流量 |
| 队列状态 | 待发送数量、最老任务年龄、合并数、丢弃原因 | 判断离线队列是否可恢复 |
| 用户结果 | 用户关键操作成功率、取消率、手动重试率 | 判断策略是否影响任务完成 |

`NetworkCapabilities` 的带宽字段是首跳估算，数值未知时就按未知记录，拿虚构的默认值填进去会误导分析。记录请求字节时还要注明测量范围：应用载荷、HTTP 头、TLS 加密开销与链路层开销处在不同层，来源不同的数字直接放在一起比较没有意义。

卫星、位置和运营商信息可能构成敏感数据。日志使用网络类别和内部切换序号即可，避免上报精确位置、完整域名、订阅标识或设备可见卫星信息。普通应用没有必要为了性能面板申请电话状态权限。

### 验证覆盖状态变化与故障恢复

策略写完我们先过单元测试这一关：构造不同的网络预算快照，验证业务策略在每种组合下的行为：

- 约束但非卫星、卫星但不约束、两者同时存在三种组合；
- 网络未验证、已验证、丢失和快速切换；
- 批量任务暂停后不会循环入队；
- 幂等提交在进程重启后不产生重复业务结果；
- FCM 提示只触发轻量拉取，不自动启动大同步；
- 缓存界面在本地保存、发送中、确认和失败之间正确转换。

过了单元测试，下一步是集成测试：用可控的服务端延迟、限速、断连和错误响应，验证请求往返次数、字节数、超时与退避。平台回调可以由测试替身模拟；测试替身是行为可控、用于代替真实系统组件的实现。设备验收仍需要支持该服务的设备、系统版本和运营商网络：只模拟一个 `TRANSPORT_SATELLITE` 标志，覆盖不到真实卫星链路的网关、覆盖变化与访问控制。

上线门槛来自应用现有目标和实验基线；基线是改动前的历史数据或同一实验中的对照组：

- 用户关键任务成功率的下降没有超过团队预先约定的范围；
- 自动预取、批量上传和后台唤醒按设计减少；
- 重试产生的额外字节没有抵消载荷优化；
- 从约束网络切回普通网络后，队列分批恢复，不在短时间内集中发出大量请求；
- HTTPDNS、推送和业务服务任一不可用时，队列仍能保持可恢复状态。

卫星产品、地区和业务差异很大，吞吐、时延或重试阈值因此没有通用值；脱离测试条件的固定数字没有参考价值。每个阈值都要附带设备、运营商、网络状态、样本量和业务载荷。

### 工程检查清单

- 应用是否已经完成数据预算适配，再加入卫星优化元数据；
- 库是否避免替宿主声明 `PROPERTY_SATELLITE_DATA_OPTIMIZED`；
- 用于监听或接受约束网络的请求是否移除默认的 `NOT_BANDWIDTH_CONSTRAINED` 能力；
- 是否同时检查缺少该能力和 `TRANSPORT_SATELLITE`；
- 是否按连接实际使用的网络生成预算，区分默认网络、请求的最佳匹配网络和显式绑定的网络；
- 回调是否按生命周期注销，`HandlerThread` 若由应用创建是否正常退出；
- 是否把 `ServiceState` 限定为电话业务视角；
- 是否避免调用 `SatelliteManager` 的 `@SystemApi` 方法；
- 请求是否按产品语义分级，用户关键操作是否先持久化；
- 重试是否仅用于可恢复且幂等的请求，并遵守服务端退避；
- WorkManager 任务是否在传输前复查约束网络状态；
- FCM 标记是否只用于已经适配且需要及时投递的轻量消息；
- 图片、媒体、分页、行为事件和批量同步是否共享同一网络预算；
- 是否按约束网络的首跳估算值分别限制上下行速率，同时限制访问频率，并单独测量端到端吞吐；
- 真实设备验证是否覆盖运营商限制、VPN、切网和间歇断连。

### 低带宽部分的参考与验证

- [Android 约束卫星网络指南](https://developer.android.com/develop/connectivity/satellite/constrained-networks)
- [Android 17 功能与 API](https://developer.android.com/about/versions/17/features)
- [Android 17 `NetworkCapabilities.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/NetworkCapabilities.java)
- [Android 17 `ConnectivityManager.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/ConnectivityManager.java)
- [Android `NetworkCapabilities` API](https://developer.android.com/reference/android/net/NetworkCapabilities)
- [Android `ConnectivityManager` API](https://developer.android.com/reference/android/net/ConnectivityManager)
- [Android `ConnectivityManager.NetworkCallback` API](https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback)
- [Android `ServiceState` API](https://developer.android.com/reference/android/telephony/ServiceState)
- [Android 17 `ServiceState.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/telephony/java/android/telephony/ServiceState.java)
- [Android `SatelliteManager` API](https://developer.android.com/reference/android/telephony/satellite/SatelliteManager)
- [Android 17 `SatelliteManager.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/telephony/java/android/telephony/satellite/SatelliteManager.java)
- [FCM HTTP v1 Message](https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages#Message) 与 [AndroidConfig](https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages#androidconfig)
- [FCM 注册令牌迁移到 FID](https://firebase.google.com/docs/cloud-messaging/migrate/tokens-to-fids) 与 [Android 客户端注册](https://firebase.google.com/docs/cloud-messaging/android/client)
- [Firebase Admin Android message configuration](https://firebase.google.com/docs/reference/admin/node/firebase-admin.messaging.androidconfig)


## 区分流媒体、本地网络与普通互联网请求

通用低带宽策略确定后，我们把剩下的请求按路径分开看：流媒体按播放缓冲和码率控制流量；局域网功能则要在权限未授予时停止发现或提供替代入口。

### Android 17 的两项新网络输入

Android 17 增加了流媒体数据计划速率接口和本地网络访问权限，前者影响媒体质量选择，后者决定局域网访问范围：

- `SubscriptionInfo` 的新接口描述运营商为某个订阅提供的流媒体速率上限，用于视频、音频、直播或实时音视频通信（RTC）的质量预算。
- `ACCESS_LOCAL_NETWORK` 授予广泛的局域网访问权，涵盖设备发现、主动连接和本地服务器接收入站连接。只连接用户选中的设备时，可以走系统选择器。

登录、信息流（Feed）、配置和图片列表等请求如果访问的是公网服务，仍按域名解析（DNS）、连接、重试与弱网规则处理。相同的 HTTP 请求一旦改为访问局域网地址，我们就得检查本地网络授权。

低带宽与卫星网络的处理见本文前半部分；通用请求预算见 [24.5 移动网络架构、连接生命周期与容灾策略](05-mobile-network-connection-resilience.md)，ECH 与证书透明度见 [24.6 HTTP/2、HTTP/3、gRPC 与 ECH](06-http2-http3-grpc-ech.md)。

### 按网络路径分类

同一页面可能同时包含媒体分片、诊断事件上报和投屏发现。若只按页面统计网络失败，三种问题会混在一起，所以我们按网络路径分类。表格里会用到三个词：ABR 是 Adaptive Bitrate 的缩写，指播放器根据带宽和缓冲状态自动切换码率。mDNS 是组播 DNS，SSDP 是简单服务发现协议，两者常用于局域网设备发现。

| 路径 | 典型业务 | Android 17 变化 | 主要失败形态 | 决策入口 |
| --- | --- | --- | --- | --- |
| 蜂窝流媒体 | 点播、直播、音频流、RTC 上行 | 订阅对象提供流媒体上下行速率上限 | 初始质量过高、缓冲增加、上行编码超出预算 | ABR、编码器和清晰度选择 |
| 本地网络 | Google Cast 投屏、物联网（IoT）、mDNS、SSDP、本地 HTTP 服务 | 目标 API 升到 37 时默认阻断，需系统设备选择器或运行时权限 | 发现失败、UDP `EPERM`、TCP 超时、入站连接失败 | 权限与设备选择流程 |
| 普通互联网请求 | 登录、信息流、配置、图片、诊断事件 | 不由上述速率上限或本地网络权限统一控制 | DNS、传输层安全协议（TLS）、连接、服务端或队列失败 | 24.7、24.6、26.10 |

我们建议在诊断事件中记录 `request_class` 这类取值种类固定且较少的低基数字段，例如 `media_segment`、`lan_discovery` 和 `api`。低基数字段便于聚合，也不会因每个用户或设备都产生新取值而放大存储成本。订阅标识、设备地址和服务实例名不得写入通用诊断事件。

## 流媒体码率预算

蜂窝流媒体的初始质量选得太高，播放时就容易卡在缓冲上；直播推流则是上行编码码率超出预算的问题。这一节我们给两种场景找同一个参照：当前订阅的速率上限，用的时候要分清上下行方向。

### 流媒体速率接口表达什么

Android 17 为 `SubscriptionInfo` 增加了两个读取接口：

- `getStreamingAppMaxDownlinkKbps()`：流媒体应用在该订阅上的最大下行速率。
- `getStreamingAppMaxUplinkKbps()`：流媒体应用在该订阅上的最大上行速率。

单位均为 Kbps（kilobits per second，每秒千比特），语义来自移动通信行业组织 GSMA 的 TS.43 服务配置规范。运营商未提供该值或该值不适用时，接口返回 `SubscriptionPlan.BITRATE_UNKNOWN`；在 API 37 的公开签名中，该常量为 `-1L`。我们读到的是数据计划或运营商策略给出的上限。播放器测得的端到端吞吐、服务器供给能力、无线传输状态和设备解码能力仍要单独测量。

读取订阅列表还有两个前提：

- `getActiveSubscriptionInfoList()` 要求 `READ_PHONE_STATE`，或者应用拥有运营商特权（carrier privilege），即 SIM 或运营商授予特定应用的电话接口访问资格。这是一个可选优化，普通媒体应用在没有明确业务理由时，别为它强迫用户授予电话状态权限。
- 返回值只包含调用方可见的活动订阅。Android SDK 35 起文档承诺不再返回 `null`，但仍可能是空列表，也可能因设备不支持订阅功能而抛出 `UnsupportedOperationException`。

#### 匹配承载媒体的订阅

假设卡 1 仍是默认数据卡，系统临时用卡 2 上网。此时 `getDefaultDataSubscriptionId()` 返回的是卡 1 的订阅 ID。按它查套餐，或者取两张卡的最低上限，都可能让卡 1 限制卡 2 上的播放质量。我们要找的是承载这次媒体传输的订阅。

如果播放器走的是当前蜂窝互联网连接，用 [`SubscriptionManager.getActiveDataSubscriptionId()`](https://developer.android.com/reference/android/telephony/SubscriptionManager#getActiveDataSubscriptionId()) 取活动数据订阅 ID。如果客户端显式绑定了为指定订阅请求的蜂窝 `Network`，用申请这条网络时保存的订阅 ID。下面的函数只负责在可见订阅里查找传入的 ID，不猜测媒体走哪张卡。

```kotlin
data class StreamingPlanLimit(
    val subscriptionId: Int,
    val downlinkKbps: Long?,
    val uplinkKbps: Long?,
)

@RequiresApi(37)
fun readStreamingPlanLimit(
    context: Context,
    subscriptionId: Int,
): StreamingPlanLimit? {
    val supportsSubscriptions = context.packageManager.hasSystemFeature(
        PackageManager.FEATURE_TELEPHONY_SUBSCRIPTION,
    )
    if (!supportsSubscriptions) {
        return null
    }

    if (!SubscriptionManager.isValidSubscriptionId(subscriptionId)) {
        return null
    }

    val manager = context.getSystemService(SubscriptionManager::class.java)
        ?: return null
    val subscriptions = try {
        manager.activeSubscriptionInfoList.orEmpty()
    } catch (_: SecurityException) {
        return null
    } catch (_: UnsupportedOperationException) {
        return null
    }

    val subscription = subscriptions.firstOrNull {
        it.subscriptionId == subscriptionId
    } ?: return null

    fun known(value: Long): Long? {
        return value.takeIf {
            it != SubscriptionPlan.BITRATE_UNKNOWN && it > 0L
        }
    }

    val downlink = known(subscription.streamingAppMaxDownlinkKbps)
    val uplink = known(subscription.streamingAppMaxUplinkKbps)
    if (downlink == null && uplink == null) {
        return null
    }

    return StreamingPlanLimit(
        subscriptionId = subscriptionId,
        downlinkKbps = downlink,
        uplinkKbps = uplink,
    )
}
```

找不到匹配的订阅、没有读取权限、设备不支持订阅，或两个方向都没有可用上限时，函数返回 `null`。只有一个方向有值，就只用这个方向的上限。示例只采用正数，这是应用的取值策略；平台表示未知用的是 `BITRATE_UNKNOWN`。没有可用上限时，继续用经过验证的初始质量和实时吞吐估计。

系统可能临时选用一份辅助蜂窝订阅，也就是机会型订阅。收到 [`TelephonyCallback.ActiveDataSubscriptionIdListener`](https://developer.android.com/reference/android/telephony/TelephonyCallback.ActiveDataSubscriptionIdListener) 的通知时，先让走活动数据订阅的旧预算失效，再按新 ID 查询。注册这个回调同样需要 `READ_PHONE_STATE` 或运营商特权。

Wi-Fi、虚拟专用网络（VPN）和企业专网上的媒体，活动数据订阅的上限只能当参考。想靠 `NetworkCapabilities.getSubscriptionIds()` 反查媒体走哪张卡，这条路只对持有 `NETWORK_FACTORY` 特权的调用方有效，系统只为这些调用方填充这个集合。确认不了承载媒体的是哪份订阅时，我们就先跳过这项优化，也不退回默认数据卡的上限。

默认或活动数据订阅变化、飞行模式恢复以及媒体连接从 Wi-Fi 切到蜂窝时，我们都要重新计算。`subscriptionId` 只在设备本地用于匹配，当作稳定用户标识上传是靠不住的。


### 把运营商上限接入 ABR

Media3 是 AndroidX 的媒体播放库，ExoPlayer 是其中的播放器实现。播放器通过 `BandwidthMeter` 估计可用带宽。即便订阅上限没变，刚下载完的几个分片也可能让播放器下调吞吐估计。选轨时我们要分开看这几项输入：

| 输入 | 含义 | 更新时机 | 适合影响 |
| --- | --- | --- | --- |
| 运营商速率上限 | 该订阅为流媒体分配的最大上下行速率 | 订阅或承载网络变化 | 候选质量上界、初始质量、编码目标 |
| `BandwidthMeter` 估计 | 最近媒体传输样本推导的可用吞吐 | 分片传输持续更新 | 播放中的升降档 |
| 缓冲与播放状态 | 已缓冲时长、卡顿、直播延迟和解码能力 | 播放会话内更新 | 是否允许升档、是否快速降档 |

按 2026-12-23 的 Media3 API 参考，`AdaptiveTrackSelection.DEFAULT_BANDWIDTH_FRACTION` 为 `0.7f`，选轨时默认按估算带宽的 70% 计算可用带宽。`DefaultBandwidthMeter.DEFAULT_INITIAL_BITRATE_ESTIMATE` 为 `1_000_000` bps（bits per second，每秒比特），用于设备离线或网络类型未知时的默认初始估计。

这两个类和 `BandwidthMeter` 接口都标有 [`@UnstableApi`](https://developer.android.com/reference/androidx/media3/common/util/UnstableApi)。Media3 不保证它们跨版本兼容，升级时接口可能改变或移除。直接引用时，默认的 lint 检查会报错，可用 `@OptIn` 显式声明接受这项风险。记录性能基线时写清播放器和 Media3 的精确版本，升级后重新核对默认值。

`SubscriptionInfo` 给出的是这份订阅的流媒体上下行速率上限。单凭这两个值，我们不知道运营商如何统计整场会话的流量。播放器做预算时，建议把音频、封装、媒体清单、加密、请求头、重传和质量探测的开销也算进去，视频只分到下行上限的一部分。候选轨道指同一内容的不同码率或分辨率版本。具体选轨或设置上行编码目标时，可以这样做：

1. 将已知的 Kbps 按十进制换算为 bps。
2. 根据音频与协议成本，为视频或上行编码保留经过实验验证的余量。
3. 使用该预算过滤候选轨道或约束编码器目标。
4. 仍由实时吞吐、缓冲状态和解码能力在剩余候选中选择。

运营商上限和 `DefaultBandwidthMeter` 的采样结果应作为两个独立输入。我们把它们合并成一个数的话，数据计划允许的速率和当前路径测得的吞吐就会混在一起，网络切换后的估计也会失真。

<!-- gracker-diagram: a269-09-media-plan-and-abr -->
![运营商上限约束候选而实时ABR继续择档](../../assets/diagrams/ch24/a269-09-media-plan-and-abr.png)

图：计划上限、路径测量和缓冲分别参与选轨。图中的 0.7 和 1 Mbps 是库的默认参数，不是性能目标。

点播与直播下行可以约束候选视频轨道，RTC 或直播推流则使用上行接口约束编码目标。信令、小型控制请求和鉴权走控制路径，它们的开销和视频轨道或编码器的码率目标是两回事；它们仍消耗整体网络流量和链路容量，应在应用数据预算中预留成本。上行速率未知时，应用仍然可以建连。

若服务端参与清晰度选择，客户端只需上传离散的预算档位或受控区间。服务端仍要保留兼容的媒体清单和切换能力。HLS 和 DASH 是两种常见的分段流媒体协议，它们用媒体清单列出可选轨道；一次上报只反映当时的预算，低质量轨道要继续保留。

## Android 17 本地网络授权

目标 API 升到 37 之后，应用访问局域网默认被阻断，要么由用户在系统选择器里点选设备，要么由应用申请运行时权限。这一节我们按范围、两条授权路径、失败归因的顺序过一遍。

### 本地网络的界定范围

判断请求是否受本地网络保护，先看它走的接口，再看目标地址。[官方定义](https://developer.android.com/privacy-and-security/local-network-definition)涵盖 Wi-Fi、以太网等支持广播的接口，排除蜂窝无线广域网（WWAN）和 VPN 连接。地址范围比 RFC 1918 私有 IPv4 地址更广：

- IPv4 链路本地地址、运营商级网络地址转换（CGNAT）使用的 `100.64.0.0/10` 共享地址，以及 RFC 1918 私有地址。
- IPv6 链路本地地址、直连路由、Thread 等存根网络和多子网。存根网络只连接上级网络，不转发其他网络之间的流量；这里的 Thread 是面向物联网设备的低功耗网状网络协议，不是程序线程。
- IPv4/IPv6 组播地址以及 IPv4 广播地址。组播把数据发给加入同一组的一批接收者，广播则面向同一广播域内的所有设备。

我们判断某个功能要不要权限时，按上面这几类地址范围来核对，`192.168.x.x` 只是其中一种。以下行为都落在影响范围内：

- mDNS、SSDP、`.local` 名称解析；
- 局域网 HTTP、OkHttp 或 Cronet 访问本地地址、WebView 内的本地请求；
- 应用监听端口接受局域网连接。

WebView 沿用宿主应用的权限状态。

系统配置的 DNS 服务器位于本地网络时，发往其 53 端口的域名解析流量属于官方列出的例外。这个例外只保证系统 DNS 可用；应用要访问其他本地 DNS 服务或端口，仍然需要相应权限。


### Android 16 到 Android 17 的迁移

判断应用能否直接访问局域网，我们要同时看设备系统版本和应用的目标 API。Android 17 上，同一台设备里的两个应用可能因为目标 API 不同，拿到不同的默认权限。

| 环境 | 默认行为 | 测试或发布要求 |
| --- | --- | --- |
| Android 16 | 默认开放本地网络访问 | `RESTRICT_LOCAL_NETWORK` 开关配合 `NEARBY_WIFI_DEVICES` 的旧测试方案已弃用 |
| Android 17，`targetSdk < 37` | 持有 `INTERNET` 的旧应用获得临时隐式授权 | 不要声明或请求 `ACCESS_LOCAL_NETWORK`；这只是迁移兼容 |
| Android 17，`targetSdk >= 37` | 本地网络默认阻断 | 使用系统设备选择器，或声明并请求 `ACCESS_LOCAL_NETWORK` |

[Android 16 的旧测试开关](https://developer.android.com/privacy-and-security/local-network-permission#android-16-guidance)只限制应用进程里的本地网络套接字，覆盖不到 `NsdManager` 等在进程外执行的网络操作。迁移验收直接用目标 API 37 的构建，在 Android 17 上分别测试设备选择、直接访问、拒绝和撤权。


### 两条授权路径

#### 路径一：系统设备选择器

如果我们只需要连接用户明确选择的一台设备，优先走系统代为发现和授权的路径：

- Google Cast 场景可使用 Output Switcher，也就是系统提供的媒体输出设备面板。
- 基于 DNS 的服务发现（DNS-SD）场景可使用 `DiscoveryRequest.FLAG_SHOW_PICKER`；mDNS 常用来在局域网内承载 DNS-SD 查询。
- 用户选中的服务会获得按服务授权，不需要应用取得整个局域网的访问权限。

NSD 是 Network Service Discovery 的缩写，即 Android 的网络服务发现 API。Android 17 的 NSD 设备选择器也通过 T SDK Extension 22 提供。

这里的 T 指 Android 13，SDK Extension 是系统模块更新带来的 API 版本，让设备在不升级完整 Android 大版本的情况下也可能获得新接口。运行在可接收模块更新的旧平台时，应检查 T 扩展版本；示例只展示 Android 17 直接路径。

带 `FLAG_SHOW_PICKER` 的请求只选一次。用户选中服务时，`onServiceUpdated()` 交回所选服务，随后系统自动注销回调。用户取消时，系统也会自动注销，但不会交回服务。所以，单看 `onServiceInfoCallbackUnregistered()` 判断不了用户是否取消。

示例要求传入按顺序串行执行回调的 `Executor`，例如主线程执行器。`onResult(null)` 表示选择结束时没有拿到服务。注册失败则单独走 `onError`，不再等待注销通知。

```kotlin
@RequiresApi(37)
fun showNsdServicePicker(
    nsdManager: NsdManager,
    executor: Executor,
    serviceType: String,
    onResult: (NsdServiceInfo?) -> Unit,
    onError: (Int) -> Unit,
): NsdManager.ServiceInfoCallback {
    val request = DiscoveryRequest.Builder(serviceType)
        .setFlags(DiscoveryRequest.FLAG_SHOW_PICKER)
        .build()

    val callback = object : NsdManager.ServiceInfoCallback {
        private var selected = false

        override fun onServiceUpdated(serviceInfo: NsdServiceInfo) {
            selected = true
            onResult(serviceInfo)
        }

        override fun onServiceLost() = Unit

        override fun onServiceInfoCallbackRegistrationFailed(errorCode: Int) {
            onError(errorCode)
        }

        override fun onServiceInfoCallbackUnregistered() {
            if (!selected) onResult(null)
        }
    }

    nsdManager.registerServiceInfoCallback(request, executor, callback)
    return callback
}
```

页面提前退出、选择尚未结束时，可以把函数返回的回调对象传给 `unregisterServiceInfoCallback()`，主动取消选择。正常选完或取消后，无需再注销。

选中服务后，把 `NsdServiceInfo` 返回的地址列表、端口和 `Network` 一起用。例如建立 TCP 连接时，可用这条网络的 [`getSocketFactory()`](https://developer.android.com/reference/android/net/Network#getSocketFactory()) 创建套接字，连接到 `getHostAddresses()` 中的地址和 `getPort()` 指定的端口。不要只存一个 IP，下次拿默认网络去连。

[`getNetwork()` 可能返回 `null`](https://developer.android.com/reference/android/net/nsd/NsdServiceInfo#getNetwork())，例如服务来自没有对应 `Network` 的网络共享下游接口。依赖指定网络建连的客户端此时应暂停这条连接，提示当前没有可用路径，别把它记成用户拒绝了权限。原网络一旦断开，从它取得的套接字工厂和套接字也就失效了。

`getHost()` 和一次性解析服务的 `resolveService()` 在 API 34 已弃用。前者只给出一个地址，后者返回的结果可能马上过期。要持续跟踪选中的服务，另建一个回调，调用 `registerServiceInfoCallback(selectedService, executor, listener)`，其中 `selectedService` 是选中的 `NsdServiceInfo`。这个重载从 API 34 / T 扩展 7 起可用。用 `onServiceUpdated()` 刷新地址和网络，服务丢失时关闭失效连接并更新界面。API 37 / T 扩展 22 的 `onServiceLost(NsdServiceInfo)` 还能区分同名服务在哪条网络上丢失。

停止跟踪时主动调用 `unregisterServiceInfoCallback(listener)`，收到注销通知后才能复用 `listener`。T 扩展低于 22 时，注销未注册的回调会抛出 `IllegalArgumentException`。

系统会记住用户批准的服务，授权可跨重启保留，但用户或系统仍可能撤销。DHCP（动态主机配置协议）可能重新分配 IPv4 地址，IPv6 地址和承载网络也会变。重连前把服务实例名和类型传给 `checkPermissionForService()`。回调返回 `SERVICE_PERMISSION_GRANTED` 时，通过服务回调重新获取地址和网络；返回 `SERVICE_PERMISSION_DENIED` 时，让用户重新选择。只查找已批准的服务且不显示选择界面时，用 `FLAG_USER_APPROVED_ONLY`；它与 `FLAG_SHOW_PICKER` 互斥。


#### 路径二：运行时权限

持续扫描、多设备控制、后台维护连接、本地服务器或自定义发现协议通常需要访问整个局域网。目标 API 37 的应用先在清单中声明：

```xml
<uses-permission android:name="android.permission.ACCESS_LOCAL_NETWORK" />
```

声明不会自动授权。下面的 `ComponentActivity` 片段里，我们只在用户启动直接局域网功能时请求权限，并为旧系统保留原有路径。

```kotlin
private val requestLocalNetworkPermission =
    registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted) {
            startDirectLanFlow()
        } else {
            showSystemPickerOrOfflineAlternative()
        }
    }

private fun startLanFeature() {
    val granted = Build.VERSION.SDK_INT < 37 ||
        ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_LOCAL_NETWORK,
        ) == PackageManager.PERMISSION_GRANTED

    if (granted) {
        startDirectLanFlow()
    } else {
        requestLocalNetworkPermission.launch(
            Manifest.permission.ACCESS_LOCAL_NETWORK,
        )
    }
}
```

权限属于 `NEARBY_DEVICES`（附近设备）权限组。用户已经允许同组其他权限时，系统可能直接返回已授权，不显示新弹窗。拒绝或在设置中撤销后，要停止扫描、关闭相关套接字，并改用系统设备选择器或说明功能暂不可用。手动输入本地 IP 仍会撞上同一道权限；后台里也别反复发起权限请求。

<!-- gracker-diagram: a269-12-lan-two-authorizations -->
![设备选择授权与广泛局域网权限两条路径](../../assets/diagrams/ch24/a269-12-lan-two-authorizations.png)

图：权限路径与选择器路径分别统计；手动输入本地地址仍受保护，拒绝不触发后台反复请求。

### 失败分类与归因

本地网络权限、TLS 和弱网在界面上都可能表现为连接失败，诊断字段必须分开。我们先把 TLS 握手里会碰到的术语过一遍：TLS 负责加密传输。ECH 加密 TLS 初始握手中的服务器名称指示（SNI），减少网络中间设备看到目标域名的机会。应用层协议协商（ALPN）用于在握手时选择 HTTP/2 等上层协议。

| 类别 | Android 17 常见表现 | 记录字段 | 不应推断 |
| --- | --- | --- | --- |
| 本地网络阻断 | UDP 与一般权限拒绝通常返回 `EPERM`，即操作系统的权限不足错误；TCP 通常表现为超时 | target SDK、权限状态、传输协议、目标地址类别、设备选择器路径 | 服务器下线或 TLS 证书错误 |
| TLS / ECH | TLS 握手、证书验证、SNI/ECH 或 ALPN 失败 | 域名分组、TLS 版本、网络库、证书错误类别 | 缺少本地网络权限 |
| 弱网与低带宽 | 首包慢、媒体分片超时、缓冲下降 | 网络会话、吞吐估计、缓冲时长、运营商速率是否已知 | 运营商上限一定生效 |
| NSD 选择器 | `FAILURE_PERMISSION_DENIED`、未选择服务、服务授权被撤销 | API/扩展版本、服务类型分组、授权查询结果 | 用户拒绝广泛权限 |

TCP 超时后，如果网络库能拿到仍未关闭的套接字描述符，可以在 Android 17（API 37）上调用 NDK 的 [`android_getnetworkblockedreason(sockFd)`](https://developer.android.com/ndk/reference/group/networking#android_getnetworkblockedreason)。[头文件 `android/multinetwork.h`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/include/android/multinetwork.h#314) 把它标为 `__INTRODUCED_IN(37)`。兼容旧设备的库要先检查构建所用 NDK 和运行时符号可用性，再决定是否调用该符号。

查询会读出并清除该套接字的阻断记录，建议在关闭套接字前查一次，把结果交给上层。只有 `ANDROID_NETWORK_BLOCKED_REASON_LNP` 能确认本地网络保护（Local Network Protection，LNP）阻断。`ANDROID_NETWORK_BLOCKED_REASON_NONE` 既可能表示没有阻断，也可能只是没有记录；负值表示查询遇到了 POSIX 错误。只拿到 Java/Kotlin 层的 TCP 超时，还认定不了用户拒绝了权限。

`android-17.0.0_r1` 的实现里有两处我们可以直接核对：

- `PermissionMonitor` 接收 `ACCESS_LOCAL_NETWORK` 权限位，并把结果同步到网络 BPF 权限映射。BPF 是 Linux 内核中可编程的数据包处理机制，这里的映射保存应用在 Linux 中的用户标识（UID）及其联网策略。
- Connectivity 的 C/C++ 接口读取套接字的 `SO_ANDROID_DROP_REASON`，只在阻断原因包含本地网络保护时返回 `ANDROID_NETWORK_BLOCKED_REASON_LNP`。

保护位于操作系统网络栈，更换 OkHttp、Cronet 或 Java Socket 不会改变权限结果。

<!-- gracker-diagram: a269-14-lnp-error-evidence -->
![TCP超时需明确阻断原因才能归因LNP](../../assets/diagrams/ch24/a269-14-lnp-error-evidence.png)

图：权限经 PermissionMonitor 进入 BPF 策略；更换 OkHttp/Cronet/Socket 不改变系统授权结论。

## 跨路径诊断、验证与发布

前面几节各有各的预算和权限规则，到了发布阶段它们会在同一条诊断事件、同一次实验里碰头。这一节我们先把几类输入的分工说清，再按实验顺序验证，最后列发布前的检查项。

### 预算、权限与安全配置的分工

运营商流媒体上限只是媒体预算来源之一，我们还要结合 `NetworkCapabilities`、实时吞吐、缓冲、漫游、计费和卫星网络状态。下面的字段名取自一份诊断事件示例，是自定义事件，不是 Android 强制规定的接口：

- `media_plan_limit_kbps` 只约束当前订阅上的媒体质量。
- `measured_bps` 反映近期路径吞吐，用于短周期升降档。
- `network_profile` 描述蜂窝、Wi-Fi、卫星、VPN、漫游和计费状态。
- `local_access_state` 描述广泛权限、设备选择授权、拒绝和旧应用隐式授权。
- `request_class` 决定媒体、本地发现、控制和普通 API 各自使用哪组规则。

本地网络权限被拒绝时，受影响的是局域网路径，让所有互联网请求跟着降级就扩大了范围；蜂窝数据计划上限同样管不到 Wi-Fi 局域网控制。

Android 17 为目标 API 37 及以上应用把 ECH 默认模式设为 `enabled`。这项配置只对已经集成 ECH 的网络库生效，远端服务器也必须发布可用配置；HttpEngine、WebView 或 OkHttp 等库的具体版本仍需单独确认。未获得可用 ECH 配置时，支持该机制的客户端可能发送内容随机的 ECH GREASE 扩展，避免中间设备只接受未携带该扩展的固定握手格式。单凭 GREASE 的出现，我们还确认不了服务器是否接受了真正的 ECH；已有配置被拒绝后的重试还必须遵守对应网络库的验证规则。

`<domainEncryption>` 控制全局或指定域名的 ECH 模式，它不授予局域网访问，也不改变 `ACCESS_LOCAL_NETWORK` 的判定。相关配置细节见 [24.6 HTTP/2、HTTP/3、gRPC 与 ECH](06-http2-http3-grpc-ech.md)。

### 验证与分阶段发布

#### 流媒体速率实验

上线前我们先把新输入放进实验里验证：对照组和候选组使用相同播放器、Media3 版本、媒体清单、内容分发网络（CDN）和服务端配置，只改变运营商速率上限如何进入质量选择。至少并列报告：

- 速率上限已知、未知、无读取权限和不支持订阅功能的样本数。
- 当前网络、媒体流量所用订阅与默认、活动数据订阅的匹配情况，以及切网前后重新计算的结果。双卡测试要覆盖默认卡和上网卡不同、切卡后新订阅不可见两种情况，检查播放器是否还在沿用旧上限。
- 启播成功率、首缓冲分布、首个媒体分片质量、升降档次数、重缓冲次数与时长。
- 下行媒体字节、重复下载字节、直播延迟或 RTC 上行质量。
- 按运营商分组的结果，但不保存原始订阅标识。

只统计成功播放会漏掉候选策略导致的早期失败。评估质量变化时，还要同时检查流量、功耗、解码丢帧和设备温度。

#### 本地网络迁移实验

`targetSdkVersion` 是构建时写入应用清单的目标系统版本，同一个安装包里按用户随机切换是做不到的，对比要靠不同版本的发布。我们按以下顺序验证：

1. 盘点直接套接字、网络库与框架 API，在 Android 17 上记录持有 `INTERNET`、目标 API 低于 37 的旧构建能访问哪些设备。
2. 在同一台 Android 17 设备上换用目标 API 37 的预发布构建，验证系统设备选择器、广泛权限、拒绝和撤权路径。
3. 通过应用商店测试轨道或逐步增加发布比例，对比新旧应用版本，并分别记录 target SDK 和版本号。
4. 发布前为投屏、设备发现、设备连接、本地服务器和权限入口分别设定停止放量的指标阈值。

权限授权率的分母应是用户主动触发且业务确需广泛访问的次数。已有 `NEARBY_DEVICES` 授权的用户可能看不到弹窗，设备选择器路径也不会请求广泛权限；这些会话要单独统计，并入权限弹窗转化率会算错分母。

本地网络功能至少覆盖：

- 出站 TCP，入站 TCP，本地 UDP 单播、组播和广播。
- mDNS、SSDP、`.local` 名称、本地 HTTP/HTTPS、WebView 内本地请求。
- 系统设备选择器选中或取消后自动注销；持续监听另行注册和注销，覆盖 `getNetwork()` 为空、跨重启重连、服务地址变化和授权撤销。
- 广泛权限首次允许、拒绝、设置中撤销和再次进入功能。
- Wi-Fi、以太网、IPv4、IPv6、多子网，以及 VPN 和蜂窝路径，确认它们未被误判为本地网络阻断。

#### 区分回调延迟与网络传输延迟

套接字或播放器已经收到数据后，主线程排队仍可能延迟界面更新。Android 17 为目标 API 37 及以上应用启用新的无锁 `MessageQueue` 实现，源码中称为 DeliQueue。主线程有没有积压，我们靠分别记录网络完成、播放器消费和界面提交的时间来看，再按 1.8 的回调投递方法排查，避免把排队时间算进网络耗时。反射读取 `mMessages` 的办法在新实现里已经用不了：[这个字段始终为 `null`](https://developer.android.com/about/versions/17/changes/messagequeue)，即使队列里还有消息。

<!-- gracker-diagram: a269-15-network-to-ui-delay -->
![数据到达、播放器消费与界面提交分别计时](../../assets/diagrams/ch24/a269-15-network-to-ui-delay.png)

图：网络已经完成后，线程排队、播放器处理和主线程提交仍可增加用户等待；分别记录各阶段的时间点。

### `android-17.0.0_r1` 源码位置

我们按职责列出 `android-17.0.0_r1` 中的源码位置与复核重点：

| 职责 | 源码 | 复核重点 |
| --- | --- | --- |
| 公开 API 集合 | [`37.0/public/api/android.txt`](https://android.googlesource.com/platform/prebuilts/sdk/+/refs/tags/android-17.0.0_r1/37.0/public/api/android.txt) | 两个流媒体速率接口、`BITRATE_UNKNOWN`、权限和 NSD 设备选择器签名 |
| 订阅速率字段 | [`SubscriptionInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/telephony/java/android/telephony/SubscriptionInfo.java) | 上下行值的单位、未知值和对象字段 |
| 活动订阅读取 | [`SubscriptionManager.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/telephony/java/android/telephony/SubscriptionManager.java) | 权限、可见订阅、默认数据订阅 |
| 权限声明 | [`AndroidManifest.xml`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/AndroidManifest.xml) | `ACCESS_LOCAL_NETWORK` 的危险权限声明 |
| NSD 请求 | [`DiscoveryRequest.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework-t/src/android/net/nsd/DiscoveryRequest.java) | `FLAG_SHOW_PICKER` 与 `FLAG_USER_APPROVED_ONLY` 的约束 |
| NSD 生命周期 | [`NsdManager.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework-t/src/android/net/nsd/NsdManager.java) | 服务选择、权限查询、回调注册与取消 |
| 权限传播 | [`PermissionMonitor.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/connectivity/PermissionMonitor.java) | 权限位如何进入网络 BPF 策略映射 |
| 阻断原因 | [`connectivity_native.cpp`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/libconnectivity/src/connectivity_native.cpp) | `SO_ANDROID_DROP_REASON` 与 LNP 原因映射 |

这张表用于核对 Android 17 首发版本的实现范围。应用代码仍应调用公开 SDK，并记录设备系统构建、SDK Extension、播放器与网络库版本；隐藏接口与具体 BPF 映射布局留给源码核对，业务代码以公开接口为准。


### 发布前检查清单

- 流媒体速率上限只用于实际承载媒体流量的订阅和网络。
- 未知、无权限、无订阅功能都有经过验证的默认质量策略。
- 双卡设备优先匹配活动数据订阅或业务指定订阅，没有对所有 SIM 取最小值。
- 运营商上限没有覆写实时吞吐估计，也没有直接等同于视频轨道码率。
- 下行、上行、普通 API 与局域网请求使用各自的预算和错误分类。
- 目标 API 37 的构建已在 Android 17 真机上验证本地网络默认阻断和两条授权路径。
- 只连接用户选择设备的业务优先使用 Output Switcher 或 NSD 设备选择器。
- 广泛权限只在明确的用户动作后请求，拒绝和撤销会停止相关网络操作。
- 系统选择的 NSD 服务在每次连接前刷新地址与 `Network`。
- TCP 超时不直接标记为 LNP；API 37 的原生诊断保留首次查询结果，旧系统不依赖新符号。
- ECH、TLS、本地网络权限和弱网指标没有混用。
- 每次分阶段发布同时观察功能成功率、媒体体验、字节、功耗和权限路径。

## 全文小结

低带宽与卫星网络要求应用先建立统一数据预算，再让请求分级、持久队列、超时重试、推送和媒体载荷共同遵守它。卫星传输、带宽约束、计费与公网验证是不同信号；平台能力决定采用哪套策略，真实业务吞吐和成功率仍要靠应用自己测量。

流媒体速率上限、本地网络授权与普通互联网请求又是三条独立决策路径。运营商上限约束媒体质量但不替代实时 ABR，本地网络功能按设备选择器或运行时权限授权，TLS/ECH、弱网和权限错误分别归因。最终发布应同时验证网络切换、权限撤销、离线恢复、媒体体验、流量和功耗。


## 参考资料

- [Android 17 正式发布](https://developer.android.com/blog/posts/android-17-is-here)
- [Android 17 目标版本行为变更](https://developer.android.com/about/versions/17/behavior-changes-17)
- [Android 本地网络权限](https://developer.android.com/privacy-and-security/local-network-permission)
- [Android 本地网络定义](https://developer.android.com/privacy-and-security/local-network-definition)
- [`SubscriptionInfo` API](https://developer.android.com/reference/android/telephony/SubscriptionInfo)
- [`SubscriptionManager.getActiveSubscriptionInfoList()`](https://developer.android.com/reference/android/telephony/SubscriptionManager#getActiveSubscriptionInfoList())
- [`SubscriptionManager.getActiveDataSubscriptionId()`](https://developer.android.com/reference/android/telephony/SubscriptionManager#getActiveDataSubscriptionId())
- [`NetworkCapabilities.getSubscriptionIds()`](https://developer.android.com/reference/android/net/NetworkCapabilities#getSubscriptionIds())
- [`SubscriptionPlan.BITRATE_UNKNOWN`](https://developer.android.com/reference/android/telephony/SubscriptionPlan#BITRATE_UNKNOWN)
- [`NsdManager` API 与本地服务授权](https://developer.android.com/reference/android/net/nsd/NsdManager)
- [`DiscoveryRequest` API](https://developer.android.com/reference/android/net/nsd/DiscoveryRequest)
- [Android 本地网络权限错误说明](https://developer.android.com/privacy-and-security/local-network-permission#errors)
- [Media3 `AdaptiveTrackSelection`](https://developer.android.com/reference/androidx/media3/exoplayer/trackselection/AdaptiveTrackSelection)
- [Media3 `DefaultBandwidthMeter`](https://developer.android.com/reference/androidx/media3/exoplayer/upstream/DefaultBandwidthMeter)
- [Android 网络安全配置与 ECH](https://developer.android.com/privacy-and-security/security-config)
