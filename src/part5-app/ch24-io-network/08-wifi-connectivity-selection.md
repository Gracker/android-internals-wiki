---
title: Wi-Fi 评分、网络选择与连接切换性能
chapter: '24.8'
section: '24.8'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2027-01-02'
last_source_verified_at: '2027-01-02T12:27:06+08:00'
last_verified_against: AOSP android-17.0.0_r1 (Wifi, Connectivity, NetworkStack and frameworks/base); Android Developers connectivity, HttpEngine and Cronet API docs; OkHttp parent-5.5.0 source and parent-5.5.1 changelog; RFC 9000 and RFC 9114
confidence: high
sources:
- type: aosp
  path: packages/modules/Wifi/service/java/com/android/server/wifi/WifiConnectivityManager.java
- type: aosp
  path: packages/modules/Wifi/service/java/com/android/server/wifi/WifiScoreReport.java
- type: aosp
  path: packages/modules/Connectivity/service/src/com/android/server/ConnectivityService.java
- type: aosp
  path: packages/modules/Connectivity/service/src/com/android/server/NetIdManager.java
- type: aosp
  path: packages/modules/Wifi/service/java/com/android/server/wifi/WifiNetworkSelector.java
- type: aosp
  path: packages/modules/Wifi/service/java/com/android/server/wifi/WifiCandidates.java
- type: aosp
  path: packages/modules/Wifi/framework/java/android/net/wifi/WifiManager.java
- type: aosp
  path: packages/modules/Connectivity/service/src/com/android/server/connectivity/NetworkRanker.java
- type: aosp
  path: packages/modules/Connectivity/service/src/com/android/server/connectivity/FullScore.java
- type: aosp
  path: packages/modules/NetworkStack/src/com/android/server/connectivity/NetworkMonitor.java
- type: official
  path: https://source.android.com/docs/core/connect/wifi-network-selection
- type: official
  path: https://source.android.com/docs/core/connect/network-selection
- type: official
  path: https://developer.android.com/develop/connectivity/network-ops/reading-network-state
- type: official
  path: https://developer.android.com/reference/android/net/NetworkCapabilities
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback
- type: official
  path: https://developer.android.com/reference/android/net/Network
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/wifi/WifiNetworkSelector.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/wifi/ThroughputScorer.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/ConnectivityManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/connectivity/NetworkRanker.java
- type: upstream
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.5.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt
- type: upstream
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.5.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealRoutePlanner.kt
- type: upstream
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.5.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/RetryAndFollowUpInterceptor.kt
- type: upstream
  path: https://raw.githubusercontent.com/lysine-dev/okhttp/parent-5.5.1/CHANGELOG.md
- type: official
  path: https://developer.android.com/privacy-and-security/risks/bad-dns
- type: official
  path: https://security.googleblog.com/2022/07/dns-over-http3-in-android.html
- type: official
  path: https://developer.android.com/reference/android/net/http/HttpEngine.Builder
- type: official
  path: https://developer.android.com/reference/android/net/http/ConnectionMigrationOptions.Builder
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/CronetEngine.Builder
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/ConnectionMigrationOptions.Builder
- type: blog
  path: DeepResearch/2026-05-14-android-wifi-scoring-connectivity-service.md
- type: book_structure
  path: Clippings/Android 性能优化 - 原理:重新认识应用的速度优化.md
- type: book_structure
  path: Clippings/Android 性能优化 - CPU 优化(下):减少 CPU 闲置时刻和等待,提升利用率.md
- type: book_structure
  path: Clippings/Android 性能优化 - 缓存优化:冷热端分离+重排序,提升缓存命中率.md
- type: book_structure
  path: Clippings/线上疑难问题该如何排查和跟踪?-Android开发高手课-极客时间 18.md
- type: book_structure
  path: Clippings/线上疑难问题该如何排查和跟踪?-Android开发高手课-极客时间 19.md
- type: book_structure
  path: Clippings/线上疑难问题该如何排查和跟踪?-Android开发高手课-极客时间 20.md
tags:
  - wifi
  - connectivity
  - network
  - latency
  - scoring
related_chapters:
- '12.1'
- '24.5'
- '24.6'
- '16.3'
last_review_finalize_at: '2027-01-02T12:29:41+08:00'
last_draft_polish_at: '2026-08-15T11:11:04+08:00'
last_idle_audit_at: '2026-10-02T18:35:34+08:00'
last_rework_at: '2027-01-02T09:38:24+08:00'
---

# Wi-Fi 评分、网络选择与连接切换性能

Wi-Fi 信号越来越弱，为什么应用还没切到蜂窝网络？这里有两层选择。Wi-Fi 模块决定要不要换一个 AP（access point，无线接入点）。Connectivity 模块则在 Wi-Fi、蜂窝、以太网、VPN 等网络中，为应用或系统的请求选择合适的网络。即使 Wi-Fi 一直连着同一个 AP，应用的默认网络也可能改变。

> 源码基线：AOSP `android-17.0.0_r1`；平台 Android 17，API 37。

Wi-Fi 图标反映的是界面显示的连接状态，RSSI（received signal strength indicator，接收信号强度）描述无线信号，`NET_CAPABILITY_VALIDATED` 表示系统把这条网络标记为已验证。至于目标服务能否使用，还得看业务请求的结果。排查时，我们把默认网络通知、HTTP 请求过程和业务恢复时刻分开记录。连接池、TLS 与 HTTP 协议细节见 [12.1 网络请求](../../part2-performance/ch12-apk-network/01-android-network-tls-performance.md)、[24.5 移动网络架构、连接生命周期与容灾策略](05-mobile-network-connection-resilience.md) 和 [24.6 HTTP/2、HTTP/3、gRPC 与 ECH](06-http2-http3-grpc-ech.md)。

## 系统怎样选出默认网络

### ConnectivityService 与 Wi-Fi 模块各管一层

排查切网问题时，我们先把系统这一层拆开看。同名的 Wi-Fi 可能来自不同的 AP。Wi-Fi 模块用 BSSID（basic service set identifier，基本服务集标识）在扫描结果中查找当前连接。各网络模块通过 `NetworkAgent` 向 Connectivity 报告网络及其能力。下面以一次扫描后需要重选、随后连上新 Wi-Fi 的情况为例：

```text
Wi-Fi 扫描结果进入 WifiNetworkSelector.getCandidatesFromScan()
  → 更新扫描缓存与提名器，调用 filterScanResults() 过滤结果
  → 判断是否需要选网（已连接时可能检查当前连接是否足够好）
  → NetworkNominator 提名，活动评分器比较候选
  → 建立连接的过程中，Wi-Fi 模块通过 WifiNetworkAgent 上报网络状态

ConnectivityService 重新匹配网络与请求
  → NetworkRanker 筛出满足 NetworkRequest 的网络，有多个才按策略比较
  → 应用默认网络变化时，ConnectivityManager 通知已注册的应用
```

`Network` 是 Android 提供的网络句柄。`NetworkRequest` 描述请求条件：要求的能力要全部满足，指定了多种允许的传输类型时，匹配其中一种即可。默认网络请求只是其中一类。VPN 还可能让不同 UID（user identifier，Android 中标识应用身份的整数）看到不同的应用默认网络。

### Wi-Fi 模块怎样决定连哪个网络

#### 当前连接是否需要重选

看日志时，先分清“这次要不要扫”和“扫完要不要选”。以周期性扫描为例，设备已连接 Wi-Fi，且没有同时使用多条互联网连接的请求时，`WifiConnectivityManager.startPeriodicSingleScan()` 会检查当前连接是否足够好。如果足够好，支持固件漫游的设备可以跳过这次扫描，其他设备可以缩小扫描范围。别的来源触发的扫描仍可能进入选网流程。

`WifiNetworkSelector.isNetworkSufficient()` 会提前返回。例如，连接刚由用户选定、还在保护期内，或正在进行 Hotspot 2.0 的 OSU（Online Sign-Up，在线注册），就可以判为足够好。走到后续分支时，外部评分器报告不可用、未启用外部评分器时主连接得分过低、OEM paid/private 标记（厂商付费或专用网络）、按量计费、非预期的无互联网记录、关闭充分性检查或 IP 配置超时，都可能让它返回 `false`。

只有走到最后的无线质量判断，才看 RSSI 是否达标、收发流量是否活跃。RSSI 不达标且成功发送、接收的包速率都没超过活跃阈值，这一项才判为不足。光看信号格数还原不出前面的判断。官方《Wi-Fi 网络选择》描述的是 Android 12。这里的执行顺序以 Android 17 源码为准。

#### 扫描结果怎样过滤、候选怎样提名

非空扫描结果进入 `getCandidatesFromScan()` 后，`filterScanResults()` 先排除空 SSID，再直接保留当前 BSSID。其余结果才检查 BSSID 阻止列表、入网 RSSI 阈值、MBO/OCE 的禁止关联指示、设备管理策略、已启用的安全类型弃用规则和自动加入限制。MBO（Multi Band Operation）与 OCE（Optimized Connectivity Experience）是 Wi-Fi 联盟定义的接入管理和连接优化能力。

如果一次扫描没覆盖当前 AP 的信道，扫描列表里可能只有别的 AP。只要有一个已连接接口的分数不低于 `WIFI_POOR_SCORE`、当前 BSSID 缺失且充分性检查已启用，过滤器就会清空结果。此时 `getCandidatesFromScan()` 直接返回，连评分器都没跑。排查“明明扫到了更强的 AP，为什么没切”时，先查 `dumpsys wifi` 中有没有 `is not in the scan results. Skip network selection`，再去找候选分数。

过滤后还有结果，才轮到 `skipSufficiencyCheck || isNetworkSelectionNeeded(cmmStates)`。没有跳过检查时，已连接接口还要看是否允许切换、距上次选网是否足够久，再判断当前连接是否足够好。即使常规重选条件不成立，若允许关联时选网且能找到用户偏好的配置，仍可只比较当前网络和用户偏好的网络。

当前网络的配置、BSSID 和上次使用的安全参数齐全时，系统先把它放进候选集合。已注册的 `NetworkNominator`（候选提名器）再从过滤结果中提名已保存网络、应用建议的网络等。Android 10（API 29）起，应用可以通过 `WifiNetworkSuggestion` 提交建议，最终连哪个 AP 仍由系统决定。应用首次提交时，Android 10 通过通知提示用户。从 Android 11 起，前台应用用对话框，后台应用用通知。

#### 候选如何评分

`selectNetwork()` 使用当前启用的 `CandidateScorer`（候选评分器），预设为 `ThroughputScorer`。它先用候选属性划分优先级区间，再用 RSSI、预测吞吐和当前网络等奖励在区间内比较。区间内的加分有上限。评分后，如果允许用户偏好覆盖结果，系统还会检查用户以前的连接选择。

| 输入 | 系统侧含义 | 应用侧判断方式 |
| --- | --- | --- |
| RSSI、频率和信道宽度 | 参与 RSSI 分和频段奖励 | 信号格数不能替代吞吐、时延和丢包观测 |
| 单链路预测吞吐 | 由制式、信道、RSSI、空间流等估算 | 它是系统估算，不是业务下载测速 |
| MLO 能力与多链路预测吞吐 | MLO（Multi-Link Operation，多链路操作）允许使用多条 Wi-Fi 链路。选网前，系统按芯片支持的并发频段组合和候选链路估算吞吐；候选支持 MLO 且多链路预测更高时才用该值 | 预测值不能证明连接后实际协商或启用了几条链路 |
| 当前网络 | 没有非预期的无互联网记录时，可获得“当前网络奖励”（current-network bonus） | 可解释边缘信号下为何暂不切换 |
| 是否已保存、是否可信、安全属性和 OEM 标记 | 参与划分优先级区间；受限或不可信的候选会失去已保存和未计费奖励 | 应用提交建议后不能读取内部最终分数 |
| 计费属性 | Wi-Fi 候选评分器可奖励未计费网络 | 业务仍以 `NET_CAPABILITY_NOT_METERED` 判断 |
| 历史无互联网、IP 配置超时 | 降低或清除部分奖励 | 与当前回调中的 `VALIDATED` 不是同一项状态 |
| 近期用户选择 | 最近一次选择的权重仍为正，且候选类型和配置允许时，可把候选提到最高优先级 | 计费和未计费网络的时间窗口可分别配置；这与 `isNetworkSufficient()` 里的保护期是两处判断 |

评分里的这些参数由 `ScoringParams` 和资源覆盖（设备厂商对 AOSP 默认资源值的替换）控制，两者一起决定入网阈值、足够 RSSI、吞吐奖励和多个优先级参数。所以旧资料里的固定阈值只说明特定版本的 AOSP 默认配置。跨版本、跨厂商参考时，我们以目标设备的实际配置为准。

<!-- gracker-diagram: a268-03-scoring-buckets -->
![候选评分先区分优先区间再比较无线奖励](../../assets/diagrams/ch24/a268-03-scoring-buckets.png)

图：预测吞吐是评分输入；实际业务吞吐、RTT 和恢复时间需要独立测量。

### ConnectivityService 与 NetworkRanker 怎样排序请求

`ConnectivityService` 逐个处理需要重新匹配的请求。`NetworkRanker.getBestNetwork()` 先筛出满足该请求的网络。没有候选就返回 `null`，只有一个就直接选它，剩下多个才进入 `getBestNetworkByPolicy()`。比较的是同一请求下的候选网络，Wi-Fi 的候选分数不会拿来跟蜂窝网络比大小。

| 顺序 | 优先保留的候选 | 说明 |
| --- | --- | --- |
| 1 | `POLICY_IS_INVINCIBLE` | 只用于评估网络提供方提出的连接方案（offer）。已连接网络的 `FullScore` 不设置这一位 |
| 2 | 已连接 VPN | 应用默认网络可能是 VPN，物理承载网络位于其下层 |
| 3 | 用户选择且接受未验证 | 保留用户明确接受的无互联网网络 |
| 4 | 已验证或允许未验证 | 同时处理蜂窝向“较差 Wi-Fi”让路的策略 |
| 5 | 未进入退出状态 | 避开即将断开的网络 |
| 6 | 组内主网络（primary） | 按传输类型集合分组。例如双 SIM 优先保留主数据网络，没有主网络的组仍保留全部候选 |
| 7 | 传输类型偏好 | 源码顺序为以太网、Wi-Fi、蓝牙、蜂窝 |
| 8 | VCN、未销毁网络、当前满足者 | VCN（Virtual Carrier Network，虚拟运营商网络）供运营商组织底层网络；其余规则处理等价候选并减少无意义切换 |

各项策略不相加。某一步没有候选符合偏好，就保留原来的候选继续比较；只剩一个就结束。网络模块用 `NetworkScore` 携带 `POLICY_TRANSPORT_PRIMARY`、`POLICY_EXITING` 等属性，Connectivity 再把验证状态、VPN 和销毁状态等信息合入 `FullScore`。

比如蜂窝已经验证，Wi-Fi 尚未验证，也没有用户接受未验证网络或蜂窝让路等例外。如果前面的规则没分出胜负，蜂窝在第 4 步就胜出，根本轮不到第 7 步的 Wi-Fi 偏好。

计费也要分层看：请求明确要求 `NET_CAPABILITY_NOT_METERED` 时，计费网络过不了第一道筛选；Wi-Fi 评分器也可以奖励未计费候选。但在 Android 17 的 `NetworkRanker` 里，“未计费一律优先”仍是 TODO，对应代码被注释掉了。

如果看到旧日志里有一个网络分数，先确认系统版本：

| 版本 | Connectivity 选择机制 | 边界 |
| --- | --- | --- |
| Android 10 / 11（API 29–30） | `NetworkAgent` 整数分数，加上验证状态、VPN 等奖励或惩罚 | 同分行为未定义 |
| Android 12–17（API 31–37） | 网络模块改用 `NetworkScore` 表达策略，`NetworkRanker` 按策略比较 | 已连接网络之间不再比较旧整数分数。Android 17 的 `FullScore.makeProspectiveScore()` 仍读取 offer 的旧整数，判断是否设置第 1 步的标记 |

回到开头的问题。RSSI 下降时，Wi-Fi 可能仍判定当前连接足够好。即便开始重选，建立新连接和验证网络也需要时间。Connectivity 这边，如果通过各项筛选后仍有多个候选，当前满足请求的网络也在其中，`NetworkRanker` 会继续用它。

### 怎样度量连接切换

系统侧的决策时刻，普通应用是看不到的：`NetworkRanker` 什么时候开始排序，公开回调里没有对应事件，“系统选网耗时”也就无从算起。我们能稳定观测的是另外四类信号：默认网络通知、能力变化、HTTP 事件和业务恢复，对应下面这张表：

| 指标 | 起点 | 终点 | 适合回答的问题 |
| --- | --- | --- | --- |
| 初始能力通知间隔 | `onAvailable(new)` | 紧随其后的 `onCapabilitiesChanged(new)` | 应用多久后收到首份能力快照，间隔也包含前一个回调自身的工作 |
| 验证状态变化 | 新网络第一次能力记录 | 同一网络取得或失去 `VALIDATED` | 首份快照已验证时，无法倒推出验证花了多久 |
| 异步排队 | `dispatcherQueueStart` | `dispatcherQueueEnd` | OkHttp 异步调度器中等了多久；立即调度的请求没有这对事件 |
| DNS、连接尝试、TLS | 同一解析或尝试对应的 `start` | 对应的 `end`，或该阶段可观测的失败事件 | HTTPS 的 connect 阶段包含 TLS；DNS 失败可能只表现为 Call 失败，缺失 end 不能记零 |
| 响应头等待 | 普通非双工请求有请求体时取 `requestBodyEnd`，无请求体时取 `requestHeadersEnd` | 同一交换的 `responseHeadersStart` | 包含网络和服务端等开销，不能单独归因于服务端。双工或 `Expect: 100-continue` 另分析 |
| 业务恢复 | 业务操作进入等待或失败 | 首次满足业务语义的成功结果 | 用户可感知的中断时间 |

刚注册默认网络回调时，第一次 `onAvailable(A)` 可能只是告诉我们当前默认网络是 A。这时只记下当前默认网络即可，切换要靠后面的通知来确认。继续观察，同一个回调可能收到两种不同的序列：

- `onAvailable(A) → onAvailable(B)`：省略中间的能力等通知。收到 B 时，回调改为跟踪 B，不再报告 A 的事件。A 可能还连着。把收到 B 的时刻记作应用观察到替换的时刻，不要等 `onLost(A)`。
- `onAvailable(A) → onLost(A) → onAvailable(B)`：丢失 A 时没有替代网络。后两个通知之间是应用观察到的默认网络空档。业务若更晚才恢复，还要继续查请求时间线。

这些判断只针对默认网络回调。`registerNetworkCallback()` 可以同时跟踪多个匹配的网络，上面的计数方法在这里要另算。

<!-- gracker-diagram: a268-05-default-callback-order -->
![默认网络回调在新选择后跟踪新网络](../../assets/diagrams/ch24/a268-05-default-callback-order.png)

图：默认网络直接替换时看新网络的 `onAvailable()`；能力变化也可能发生在同一个 `Network` 上。

OkHttp 的重试、重定向和认证可能让一个 `Call` 包含多次交换。直接命中连接池时，可以没有 DNS 和建连事件；但 `RealRoutePlanner.plan()` 在拿到地址列表后还会再查一次连接池。所以看到 `dnsEnd` 后紧接着 `connectionAcquired`，中间没有 `connectStart`，也可能是复用了连接。双工请求的收发事件还可能交错。

下面的 Kotlin 片段省略了导入和客户端装配，按 OkHttp 5.5.0 的接口记录部分事件。`SystemClock.elapsedRealtimeNanos()` 从开机起单调计时，包含深度睡眠，不受用户改时间或系统校时影响。`defaultGeneration` 用来读取下文追踪器最近一次观察到的默认网络序号。

```kotlin
data class CallMark(
    val name: String,
    val elapsedNanos: Long,
)

data class CallTimeline(
    val callId: Long,
    val defaultGenerationAtStart: Long?,
    val terminal: String,
    val marks: List<CallMark>,
)

class TimelineEventListener(
    private val callId: Long,
    private val defaultGeneration: () -> Long?,
    private val report: (CallTimeline) -> Unit,
) : EventListener() {
    private val marks = mutableListOf<CallMark>()
    private var generationAtStart: Long? = null
    private var reported = false

    @Synchronized
    private fun mark(name: String) {
        marks += CallMark(name, SystemClock.elapsedRealtimeNanos())
    }

    override fun callStart(call: Call) {
        generationAtStart = defaultGeneration()
        mark("callStart")
    }

    override fun dispatcherQueueStart(call: Call, dispatcher: Dispatcher) =
        mark("dispatcherQueueStart")

    override fun dispatcherQueueEnd(call: Call, dispatcher: Dispatcher) =
        mark("dispatcherQueueEnd")

    override fun dnsStart(call: Call, domainName: String) {
        mark("dnsStart")
    }

    override fun dnsEnd(call: Call, domainName: String, inetAddressList: List<InetAddress>) {
        mark("dnsEnd")
    }

    override fun connectStart(call: Call, inetSocketAddress: InetSocketAddress, proxy: Proxy) {
        mark("connectStart")
    }

    override fun secureConnectStart(call: Call) {
        mark("secureConnectStart")
    }

    override fun secureConnectEnd(call: Call, handshake: Handshake?) {
        mark("secureConnectEnd")
    }

    override fun connectEnd(
        call: Call,
        inetSocketAddress: InetSocketAddress,
        proxy: Proxy,
        protocol: Protocol?,
    ) {
        mark("connectEnd")
    }

    override fun connectionAcquired(call: Call, connection: Connection) {
        mark("connectionAcquired")
    }

    override fun requestHeadersEnd(call: Call, request: Request) {
        mark("requestHeadersEnd")
    }

    override fun requestBodyEnd(call: Call, byteCount: Long) {
        mark("requestBodyEnd")
    }

    override fun responseHeadersStart(call: Call) {
        mark("responseHeadersStart")
    }

    override fun responseBodyEnd(call: Call, byteCount: Long) {
        mark("responseBodyEnd")
    }

    override fun callEnd(call: Call) {
        finish("callEnd")
    }

    override fun callFailed(call: Call, ioe: IOException) {
        finish("callFailed:${ioe.javaClass.name}")
    }

    private fun finish(terminal: String) {
        val timeline = synchronized(this) {
            if (reported) return
            marks += CallMark(terminal, SystemClock.elapsedRealtimeNanos())
            reported = true
            CallTimeline(
                callId = callId,
                defaultGenerationAtStart = generationAtStart,
                terminal = terminal,
                marks = marks.toList(),
            )
        }
        report(timeline)
    }
}
```

示例用 5.5.0 对照回调签名，不建议为了复现埋点而降级。5.5.1（2026-10-22）加入了对一批受影响的中间证书的拦截。该版变更记录说明，带 Google Play 服务的 Android 设备已由 Google 自动更新，AOSP 设备和 JVM 则要留意这项修复。升级依赖后，以对应版本的 `EventListener` 源码为准。

我们用 `EventListener.Factory` 为每个 `Call` 单独创建监听器。分析时按每次解析、连接尝试和 HTTP 交换分组。拿末次 `dnsEnd` 减第一次 `dnsStart`，会把中间几轮请求也算进 DNS 耗时。

仅凭名称与时间戳，并行连接尝试还做不到精确配对。要配得准，生产埋点还应记录地址、代理、连接与交换标识，补齐 `connectFailed`、`requestFailed`、`responseFailed` 等失败事件及所需的起止回调。`canceled` 只表示发起过取消，可能与其他回调并发，甚至早于 `callStart` 或晚于 `callEnd`。单独记录它，整次调用仍以 `callEnd` 或 `callFailed` 收尾。

`EventListener` 在触发事件的线程上运行。示例里的 `defaultGeneration` 和 `report` 都必须快速返回，不抛异常、不重入客户端，也不要等外部锁。`report` 只把快照放入队列，文件和网络 I/O 留给其他线程。

`defaultGenerationAtStart` 记录的是 `callStart` 时应用已收到的通知。回调可能还在排队，复用连接可能建立在更早的默认网络上，显式绑定的客户端也可能使用其他 `Network`。要确认套接字实际经过哪条网络，还要结合绑定配置、系统追踪数据或网络数据包捕获结果。

<!-- gracker-diagram: a268-06-call-and-network-timelines -->
![请求时间线与默认网络时间线只作关联](../../assets/diagrams/ch24/a268-06-call-and-network-timelines.png)

图：HTTPS connect 阶段已包含 TLS；响应头等待是代理指标，统计时与连接、TLS 分开计，避免重复累计。

### 弱网与多网络并存时怎样判断

弱网和多网络并存的场景里，我们先把能力字段放回各自的层级：

| 能力或传输 | 表示什么 | 不表示什么 |
| --- | --- | --- |
| `NET_CAPABILITY_INTERNET` | 网络配置为可访问互联网 | 已经通过公网探测 |
| `NET_CAPABILITY_VALIDATED` | 系统已将该网络标记为验证通过；对正常探测的互联网网络，表示探测时公网可达 | 每次都执行了完整探测，或业务域名、账号和服务端一定可用 |
| `NET_CAPABILITY_CAPTIVE_PORTAL` | 系统探测识别到登录门户 | 所有 HTTP 请求都会失败 |
| `NET_CAPABILITY_NOT_METERED` | 系统将该网络归为未计费网络 | 传输类型必定是 Wi-Fi |
| `TRANSPORT_VPN` | 这条 `Network` 是 VPN；若来自默认网络回调，它就是应用当前的默认网络 | 物理承载只有一种；VPN 网络可同时带有 Wi-Fi 或蜂窝传输 |

通常，`NetworkMonitor` 在目标 `Network` 上执行 DNS 和 HTTP/HTTPS 探测，把成功、登录门户或部分连通等结果报告给 Connectivity。探测 URL、代理、Private DNS（系统级加密解析配置）和设备配置都会影响探测过程。Android 17 还有例外：不要求验证的网络可能跳过探测。用户接受部分连通且 HTTPS 探测已关闭时，系统可以同时报告验证通过和部分连通。只凭一个 `VALIDATED` 位还原不出具体探测过程，要还原，还得结合上面这些探测条件和例外。

排查 Private DNS 时也别只查 DNS-over-TLS。按 Google 公布的更新范围，Android 11 起以及部分较早接入 Google Play 系统更新的 Android 10 设备，在收到相应更新、使用受支持的已知解析服务时，还可能走 DNS-over-HTTP/3。

应用侧可以按下面的情况处理：

- 没有应用默认网络时，依赖默认路由的公网请求建不了新连接；显式请求的其他网络要单独判断。
- 有 `INTERNET` 但没有 `VALIDATED` 时，可展示离线数据并降低后台重试，把可用的操作留给用户。
- 有 `CAPTIVE_PORTAL` 时，可引导用户完成系统登录流程。
- 已有 `VALIDATED` 时，业务请求仍需处理 DNS、路由、TLS、服务端和账号错误。
- VPN 的传输集合会随承载网络改变；诊断时同时记录 VPN、Wi-Fi 与蜂窝标记。

`activeNetwork` 只是一份快照。没有默认网络、默认网络对当前应用被阻止，都可能返回 `null`。持续观测时要把网络丢失和应用访问受阻分开记录。

### 应用侧能做什么

系统 Wi-Fi 的最终评分，普通应用既读不到也控制不了；我们在应用侧能做的，是保留有序的网络事件，并按请求语义处理失败。

#### 1. 用 NetworkCallback 维护网络状态记录

`registerDefaultNetworkCallback()` 从 API 24 提供，下面使用的 `Handler` 重载从 API 26 提供。两者都要求在清单中声明 `ACCESS_NETWORK_STATE`。实际发起网络请求、打开套接字还需要 `INTERNET` 权限。

从 Android 8.0、API 26 起，新默认网络触发 `onAvailable()` 后，系统会紧接着按序发送 `onCapabilitiesChanged()`、`onLinkPropertiesChanged()` 的初始状态。`onBlockedStatusChanged()` 是 API 29 新增的公开回调，在本文适用的 API 29–37 范围还会紧随其后提供初始阻塞状态。这些回调里，我们避开同步查询 `getNetworkCapabilities()` 或 `getLinkProperties()`：网络状态可能在收到回调与发起查询之间变化，查询结果会过期或为 `null`。

这段追踪器把回调放到调用方提供的 `Handler` 消息队列，并为每次新默认网络分配递增序号：

```kotlin
sealed interface DefaultNetworkEvent {
    data class Selected(
        val generation: Long,
        val networkId: String,
        val elapsedNanos: Long,
    ) : DefaultNetworkEvent

    data class Capabilities(
        val generation: Long,
        val networkId: String,
        val wifi: Boolean,
        val cellular: Boolean,
        val vpn: Boolean,
        val internet: Boolean,
        val validated: Boolean,
        val captivePortal: Boolean,
        val notMetered: Boolean,
        val downstreamKbpsEstimate: Int,
        val elapsedNanos: Long,
    ) : DefaultNetworkEvent

    data class Blocked(
        val generation: Long,
        val blocked: Boolean,
        val elapsedNanos: Long,
    ) : DefaultNetworkEvent

    data class Lost(
        val generation: Long,
        val elapsedNanos: Long,
    ) : DefaultNetworkEvent
}

class DefaultNetworkTracker(
    context: Context,
    private val callbackHandler: Handler,
    private val onEvent: (DefaultNetworkEvent) -> Unit,
) : ConnectivityManager.NetworkCallback() {
    private val cm = checkNotNull(context.getSystemService(ConnectivityManager::class.java))
    private var current: Network? = null
    private var nextGeneration = 0L

    @Volatile
    var currentGeneration: Long? = null
        private set

    fun start() {
        cm.registerDefaultNetworkCallback(this, callbackHandler)
    }

    fun stop() {
        cm.unregisterNetworkCallback(this)
        current = null
        currentGeneration = null
    }

    override fun onAvailable(network: Network) {
        current = network
        val generation = ++nextGeneration
        currentGeneration = generation
        onEvent(
            DefaultNetworkEvent.Selected(
                generation,
                network.toString(),
                SystemClock.elapsedRealtimeNanos(),
            )
        )
    }

    override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) {
        if (network != current) return
        val generation = currentGeneration ?: return
        onEvent(
            DefaultNetworkEvent.Capabilities(
                generation = generation,
                networkId = network.toString(),
                wifi = caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI),
                cellular = caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR),
                vpn = caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN),
                internet = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET),
                validated = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED),
                captivePortal = caps.hasCapability(
                    NetworkCapabilities.NET_CAPABILITY_CAPTIVE_PORTAL
                ),
                notMetered = caps.hasCapability(
                    NetworkCapabilities.NET_CAPABILITY_NOT_METERED
                ),
                downstreamKbpsEstimate = caps.linkDownstreamBandwidthKbps,
                elapsedNanos = SystemClock.elapsedRealtimeNanos(),
            )
        )
    }

    override fun onBlockedStatusChanged(network: Network, blocked: Boolean) {
        if (network != current) return
        val generation = currentGeneration ?: return
        onEvent(
            DefaultNetworkEvent.Blocked(
                generation,
                blocked,
                SystemClock.elapsedRealtimeNanos(),
            )
        )
    }

    override fun onLost(network: Network) {
        if (network != current) return
        val generation = currentGeneration ?: return
        current = null
        currentGeneration = null
        onEvent(
            DefaultNetworkEvent.Lost(
                generation,
                SystemClock.elapsedRealtimeNanos(),
            )
        )
    }
}
```

这段代码只采集选中、能力、阻塞和丢失事件，省略了导入和 `onLinkPropertiesChanged()` 的记录。需要核对 DNS、路由或代理时，用该回调传入的 `LinkProperties`。Android 12 起，回调默认剔除位置敏感信息；确实需要时才考虑 `FLAG_INCLUDE_LOCATION_INFO`，系统还会检查定位权限和位置开关，并可能记录位置访问。

在 `callbackHandler` 所在线程成对调用 `start()` 和 `stop()`，不要重复注册。`stop()` 清掉当前序号，停止观测期间，之前记下的状态就不再作数。`onEvent` 只负责快速入队。

按 UID 计算，默认网络回调与 `requestNetwork()` 等共用 100 个未释放名额，超限会抛出异常。API 30 起，`ConnectivityDiagnosticsManager` 的诊断回调也计入这个上限。诊断回调只面向提供网络连接的应用，如符合条件的运营商应用、活动 VPN 和 Wi-Fi 建议提供方，还要求定位权限，算不上普通应用的通用监听入口。

`network.toString()` 输出内部 `netId`，网络释放后编号可以复用。所以我们把日志按追踪器实例和 `generation` 关联，这个字符串只是一个临时标识。`linkDownstreamBandwidthKbps` 也只估计第一跳的下行带宽，业务吞吐量要另外测。

#### 2. 在连接层附近区分失败原因

默认网络变化后，按默认路由新建的连接会使用新网络，旧网络上剩余的连接稍后会被系统终止。新发起的 `Call` 却可能复用旧连接。先查它有没有建连、有没有重试，再看失败在哪一步。共享 `OkHttpClient` 和连接池可以保留，没必要每次收到 `onAvailable()` 就清空整个池。

- DNS 返回多个地址时保留全部结果，让 OkHttp 的路由重试与 `fast fallback`（错开尝试备用地址，以较快成功的连接继续）有选择空间。
- 自定义解析时，HTTPS URL 保留原主机名。把域名换成 IP 会改变证书校验的目标，还可能影响 SNI（Server Name Indication，TLS 握手中携带目标主机名的扩展）和虚拟主机路由。改 HTTP `Host` 请求头改变不了此前的 TLS 握手。
- GET 等可安全重试的操作可以交给网络库按配置恢复。OkHttp 5.5.0 的 `RetryAndFollowUpInterceptor.recover()` 会检查重试开关、请求体能否重发、异常类型和剩余路由，并不按 HTTP 方法一律排除 POST。如果重复提交会产生副作用，要评估关闭 `retryOnConnectionFailure`，由业务决定如何恢复。支付或下单结果未知时，先查询结果，或用服务端认可的同一个幂等键重试，让服务端识别重复提交。
- WebSocket、流式响应和上传任务保存应用层进度，在一次调用明确失败后按协议重连。
- 可延后的后台任务可以交给 WorkManager（持久后台任务调度库），按需设置未计费等网络约束。运行中约束不再满足时，WorkManager 会停止工作，等约束重新满足后再试，所以任务要能从持久化进度恢复。

显式使用非默认网络只适合少数场景，把套接字绑定到后台网络还要求 `CHANGE_NETWORK_STATE` 权限。

用 OkHttp 指定网络时，给客户端配置 `network.socketFactory`，并让 DNS 实现通过同一个 `network.getAllByName()` 解析域名。否则套接字和 DNS 可能经过不同网络。目标网络一旦断开，原来的工厂和它创建的套接字就不再可用。此时取消相关请求，重新取得可用的 `Network` 后再建连接。需要单独清理连接时，给绑定客户端配置专用连接池。仅调用 `newBuilder()` 仍会共享原来的池。

<!-- gracker-diagram: a268-09-recover-by-operation -->
![切网后的恢复按连接和业务语义推进](../../assets/diagrams/ch24/a268-09-recover-by-operation.png)

图：连接异常后结果可能未知；收到 VALIDATED 或一次回调之后，重发哪些任务仍要按连接和业务语义逐个判断。

#### 3. 弱网降级按请求类型分层

我们按请求类型分别处理弱网降级，下面这张表列出各类请求的处理方式和不建议做的事：

| 请求类型 | 弱网处理 | 不建议做的事 |
| --- | --- | --- |
| 首屏读取 | 本地数据、分阶段加载、按错误类型重试 | 并发复制同一个请求 |
| 图片与列表资源 | 分页、调整资源质量、延后预取 | 与交互接口争用全部异步额度 |
| 遥测与日志 | 批量、压缩、持久队列 | 网络变化时集中重发 |
| 文件传输 | 断点、校验、持久任务状态 | 仅凭 `TRANSPORT_WIFI` 启动大流量任务 |
| 支付与提交 | 服务端幂等键、结果查询、明确未知状态 | 连接异常后无条件重发 |

超时、并发数、重试次数和恢复时限应来自本项目的实测数据与服务端约定，各业务之间没有通用的固定数值。

### 怎样采集系统侧记录

应用日志能证明应用观察到了什么。系统为什么选某个网络，要靠系统侧的记录回答。可复现设备上，我们应同时采集 Connectivity、Wi-Fi 与请求时间线。

#### dumpsys connectivity

`dumpsys` 是经 ADB（Android Debug Bridge，Android 调试桥）导出系统服务内部状态的诊断命令。我们用这条命令保存 ConnectivityService 当前状态：

```bash
adb shell dumpsys connectivity > connectivity.txt
```

我们先按目标 UID 找到对应的请求和满足它的网络，再核对网络能力与 `LinkProperties`（接口、地址、路由、DNS、代理等链路配置）。VPN 可能让应用默认网络与系统默认网络不同。单份快照只能说明采集时的状态，要判断切换顺序，还得对照故障前后的快照、日志和回调时间线。

检查以下信息：

- 候选 `NetworkAgent` 是否满足目标请求；
- `INTERNET`、`VALIDATED`、`CAPTIVE_PORTAL`、`NOT_METERED` 与传输集合；
- `LinkProperties` 中的 DNS、代理、路由、接口和 MTU（最大传输单元）；
- VPN 与底层物理网络是否同时存在；
- 请求与网络的满足关系是否在故障发生的时间段内变化。

#### dumpsys wifi

Wi-Fi 服务的状态，我们用这条命令保存：

```bash
adb shell dumpsys wifi > wifi.txt
```

不同版本和厂商会改变输出字段，解析脚本要按字段语义取值，避免依赖一段固定文本。人工复核时关注：

- 当前网络、BSSID、频段、RSSI、链路速率与 `usability`（系统估计的连接可用性）；
- 候选与过滤原因，包括低 RSSI、阻止列表、管理策略和关联拒绝；
- `roam`（接入点间漫游）、断开原因、认证、关联和 IP 配置失败；
- PNO（芯片低功耗扫描已保存网络）、MLO、双 STA、外部评分器与设备资源覆盖，其中双 STA 指同时工作的两个 Wi-Fi 终端接口；
- 时间戳是否能与应用记录的默认网络序号和请求编号对应。

#### bugreport

`bugreport` 是包含多个系统服务状态、日志和配置的诊断包，难以稳定复现的问题现场我们用它保存：

```bash
adb bugreport bugreport-wifi-switch.zip
```

`bugreport` 可包含 Connectivity、Wi-Fi、`netd`、NetworkStack、系统日志和设备配置。路由和防火墙问题可以查原生网络守护进程 `netd`，网络验证看 NetworkStack 里的 `NetworkMonitor`。DNS 配置不要只查 `netd`：从 Android 10 起，解析器配置的 Binder 接口已移到 DNS Resolver 模块。`DnsManager` 直接调用 `mDnsResolver.setResolverConfiguration()`。

采集时记下操作步骤、单调时钟时间、应用请求编号和预期结果。文件可能含网络标识、地址与用户数据，应限制访问，并按隐私策略及时删除。

#### Perfetto

Perfetto 是 Android 的系统追踪工具，适合判断网络回调之后是否又被线程调度、主线程工作或存储 I/O 延迟：

- 结合 `sched_waking` 和 `sched_switch`，区分回调线程、网络线程和主线程是在阻塞等待，还是已可运行却迟迟没上 CPU；
- `android.log` 数据源在设备允许时保存 Connectivity、NetworkMonitor、Wi-Fi 与 netd 日志；
- 用应用自定义追踪事件标记 `onAvailable`、能力变化、OkHttp 事件和业务恢复。`Trace.beginSection()` 与 `endSection()` 必须在同一线程配对，跨线程操作可以在 API 29 起使用异步区间并用相同的名称和标识配对；
- 流量字节使用应用或系统中已经核对过定义和单位的统计源，不假设每台设备都提供某个 Perfetto 网络计数器。

应用事件、系统追踪与服务端日志至少要共享请求编号，并记录单调时钟与墙上时钟的对应关系。这种关联是定位的前提：缺少它时，我们最多知道“切网和超时发生在相近时间”。不过时间接近或共享编号只是定位的起点，确认因果还要结合实际失败阶段、系统状态和可控复现。


## OEM 差异与 HTTP/3 切网边界

### OEM Wi-Fi 评分为何不同

排查时如果发现同一套 Wi-Fi 环境换台设备表现就不一样，我们先把评分策略由谁决定弄清楚。从 Android 12 起，通用选网策略位于可独立更新的 Connectivity Mainline 模块。按 AOSP 的升级要求，厂商应通过 `NetworkAgent` 的 `NetworkScore` 策略标记表达偏好，模块内的排序代码不在定制范围内。Wi-Fi 侧的资源覆盖、HAL（hardware abstraction layer，连接系统框架与厂商实现的硬件抽象层）、芯片固件、内核驱动、漫游策略、双 STA 和厂商服务仍可能造成设备差异。

`WifiManager.WifiConnectedNetworkScorer` 是 `@SystemApi`。注册方法要求 `WIFI_UPDATE_USABILITY_STATS_SCORE`（`signature|privileged`），一次只能设置一个评分器，普通第三方应用注册不了。系统组件应使用 `onStart(WifiConnectedSessionInfo)`，旧的 `onStart(int)` 已弃用。接入之后，看 `ScoreUpdateObserver` 时，我们要区分分数和可用性：

- `notifyScoreUpdate()` 的数值只用于 Wi-Fi 统计，不直接驱动网络选择；
- `notifyStatusUpdate()` 报告当前连接是否可用。会话有效、相关开关开启时，`WifiScoreReport` 可把不可用状态反映到 `NetworkScore` 的退出标记上，影响前面第 5 步的选择；
- `requestNudOperation()` 请求一次 NUD（neighbor unreachability detection，邻居不可达检测），用来检查同一链路上的网关等邻居是否仍可达。系统会限频，不保证立即执行；
- `blocklistCurrentBssid()` 建议暂时阻止当前 BSSID；
- `setPreEvaluationEnabled()` 受功能标志控制，针对当前网络的下一次连接。启用后先在受限状态下评估，评分器用 `notifyStatusUpdate()` 报告结果，通过后向其他应用开放，失败则触发断开。

外部评分器的输入可来自 `WifiUsabilityStatsEntry`，包括 RSSI、链路速率、频率和数据包统计。接口存在只说明平台提供了这条通道。具体设备有没有安装外部评分器、有没有启用由功能标志控制的行为，要逐台确认。


我们做工程判断时，材料要分三层看：

| 层级 | 可验证材料 | 判断边界 |
| --- | --- | --- |
| AOSP 系统框架 | `WifiNetworkSelector`、`ThroughputScorer`、`NetworkRanker`、`NetworkMonitor` | 说明 Android 17 通用机制 |
| 设备配置 | 资源覆盖、功能标志、`dumpsys wifi`、厂商日志 | 结论限于该系统构建与配置 |
| 固件和驱动 | 厂商 bugreport、内核日志、芯片资料、射频实验 | 缺少材料时不推断具体阈值 |

我们做跨机型实验时，要固定 AP、频段、信道、业务请求、服务端和干扰条件，用可控衰减逐步改变信号，并同时记录默认网络序号、能力、候选原因、HTTP 时间线、切换次数和功耗。要得出整个平台的规律，还需要多机型的重复实验。

### HTTP/3、QUIC 与网络切换

OkHttp 5.5.0 自带的传输实现支持 HTTP/1.1 和 HTTP/2。要用基于 QUIC 的 HTTP/3，可以选平台的 `HttpEngine`、Cronet（Chromium 网络栈的 Android 库），或用 Cronet Transport for OkHttp 替换传输层。传输层一换，上面的 OkHttp 建连事件就看不到 QUIC 迁移了，判断迁移要看传输层这一侧的记录。

平台的 `HttpEngine.Builder.setConnectionMigrationOptions()` 从 API 34 或 S 扩展版本 7 起提供。API 31–33 上要先判断 `SdkExtensions.getExtensionVersion(Build.VERSION_CODES.S) >= 7`。API 29–30 没有这条平台路径。

独立 Cronet 库有自己的 `CronetEngine.Builder.setConnectionMigrationOptions()`，文档标为 `@ConnectionMigrationOptions.Experimental`。如果通过 Google Play 服务加载 Cronet，创建引擎前先调用 `CronetProviderInstaller.installProvider(context)`，等安装成功，并为加载失败准备回退方案。两边的迁移设置都只在启用 QUIC 时有意义。

QUIC 用连接 ID 识别连接，IP 地址或端口改变后仍可能沿用原连接。主动迁移要等握手确认，还受对端迁移限制和新路径验证的约束。排查时，区分两个触发条件：

- 默认网络改变：平台用 `setDefaultNetworkMigration()`，Cronet 用 `enableDefaultNetworkMigration()`。启用后，活动 QUIC 连接才有机会随默认网络迁移。HTTP/3 协商成功和连接迁移是两回事，迁移要另行确认。
- 当前路径变差：平台的 `setAllowNonDefaultNetworkUsage()` 只有在 `setPathDegradationMigration()` 启用后才生效。继续使用非默认网络可能消耗用户的计费流量，开启前要评估成本。

我们分批启用 HTTP/3 时，至少分别记录：

- 实际协商协议与默认网络序号；
- QUIC 建连、迁移尝试、迁移结果，以及改用 HTTP/2 的原因；
- HTTP/3 与 HTTP/2 各自的请求分布和失败分类；
- 切网前后的长连接恢复；
- 非默认计费网络的使用情况。

支付、下单和上传仍需幂等与恢复协议：连接迁移保住的是传输连续性，业务一致性要靠协议自己保证。协议细节见 [24.6 HTTP/2、HTTP/3、gRPC 与 ECH](06-http2-http3-grpc-ech.md)。

## 工程检查清单

- 默认网络由 `registerDefaultNetworkCallback()` 持续观测，回调与进程生命周期一致。
- `INTERNET`、`VALIDATED`、`CAPTIVE_PORTAL`、`NOT_METERED` 和传输集合分别记录。
- 首次通知、直接替换和失去默认网络后的恢复分别计数。直接替换时用新网络的 `onAvailable()`，不等旧网络的 `onLost()`。
- OkHttp 保存完整事件序列，多次交换不会覆盖前一组时间戳。
- 请求编号、默认网络序号、系统追踪与服务端日志能够关联。
- 大文件任务依据计费能力、用户意图与持久任务状态执行。
- DNS、连接、TLS 与业务重试都保留失败分类和幂等适用范围。
- VPN、OEM 配置、MLO、双 STA 与 HTTP/3 结论都有对应设备上的验证记录。

## 全文小结

遇到“Wi-Fi 变弱后请求超时”，先看系统有没有重选 AP，再看应用的默认 `Network` 有没有变。两者都没变，就别从信号格数推算切网耗时。默认网络确实换了，也要把网络序号、能力变化、OkHttp 事件和服务端请求编号对起来，才能继续判断请求是在等新连接、复用了旧连接，还是已经到了服务端。最后用业务结果标记恢复，尤其别把连接恢复当作支付成功或失败的依据。

## 参考资料

- [AOSP android-17.0.0_r1 · WifiConnectivityManager.java](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/wifi/WifiConnectivityManager.java)
- [AOSP android-17.0.0_r1 · WifiNetworkSelector.java](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/wifi/WifiNetworkSelector.java)
- [AOSP android-17.0.0_r1 · WifiCandidates.java](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/wifi/WifiCandidates.java)
- [AOSP android-17.0.0_r1 · ThroughputScorer.java](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/wifi/ThroughputScorer.java)
- [AOSP android-17.0.0_r1 · ScoringParams.java](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/wifi/ScoringParams.java)
- [AOSP android-17.0.0_r1 · WifiManager.java](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/framework/java/android/net/wifi/WifiManager.java)
- [AOSP android-17.0.0_r1 · WifiScoreReport.java](https://android.googlesource.com/platform/packages/modules/Wifi/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/wifi/WifiScoreReport.java)
- [AOSP android-17.0.0_r1 · ConnectivityService.java](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/ConnectivityService.java)
- [AOSP android-17.0.0_r1 · NetIdManager.java](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/NetIdManager.java)
- [AOSP android-17.0.0_r1 · NetworkScore.java](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/NetworkScore.java)
- [AOSP android-17.0.0_r1 · ConnectivityManager.java](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/ConnectivityManager.java)
- [AOSP android-17.0.0_r1 · NetworkRanker.java](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/connectivity/NetworkRanker.java)
- [AOSP android-17.0.0_r1 · FullScore.java](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/connectivity/FullScore.java)
- [AOSP android-17.0.0_r1 · NetworkMonitor.java](https://android.googlesource.com/platform/packages/modules/NetworkStack/+/refs/tags/android-17.0.0_r1/src/com/android/server/connectivity/NetworkMonitor.java)
- [Android Open Source Project · Wi-Fi network selection](https://source.android.com/docs/core/connect/wifi-network-selection)
- [Android Open Source Project · Network selection](https://source.android.com/docs/core/connect/network-selection)
- [Android Open Source Project · DNS Resolver](https://source.android.com/docs/core/architecture/modular-system/dns-resolver) 与 [Android 17 · DnsManager.java](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/connectivity/DnsManager.java)
- [Android Developers · Wi-Fi suggestion API](https://developer.android.com/develop/connectivity/wifi/wifi-suggest)
- [Android Developers · Read network state](https://developer.android.com/develop/connectivity/network-ops/reading-network-state)
- [Android Developers · ConnectivityManager](https://developer.android.com/reference/android/net/ConnectivityManager)
- [Android Developers · ConnectivityManager.NetworkCallback](https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback)
- [Android Developers · ConnectivityDiagnosticsManager](https://developer.android.com/reference/android/net/ConnectivityDiagnosticsManager)
- [Android Developers · Network](https://developer.android.com/reference/android/net/Network)
- [Android Developers · NetworkCapabilities](https://developer.android.com/reference/android/net/NetworkCapabilities)
- [Android Developers · NetworkRequest.Builder](https://developer.android.com/reference/android/net/NetworkRequest.Builder)
- [Google Security Blog · DNS-over-HTTP/3 in Android](https://security.googleblog.com/2022/07/dns-over-http3-in-android.html)
- [Perfetto · CPU Scheduling events](https://perfetto.dev/docs/data-sources/cpu-scheduling) 与 [Android Log](https://perfetto.dev/docs/data-sources/android-log)
- [Android Developers · Define work requests](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)
- [Android Developers · SDK Extensions](https://developer.android.com/guide/sdk-extensions)
- [Android Developers · HttpEngine.Builder](https://developer.android.com/reference/android/net/http/HttpEngine.Builder)
- [Android Developers · ConnectionMigrationOptions.Builder](https://developer.android.com/reference/android/net/http/ConnectionMigrationOptions.Builder)
- [Android Developers · Network stacks](https://developer.android.com/media/media3/exoplayer/network-stacks)
- [Android Developers · Use Cronet with other libraries](https://developer.android.com/develop/connectivity/cronet/integration)
- [Android Developers · Cronet 初始化](https://developer.android.com/develop/connectivity/cronet/start)、[CronetEngine.Builder](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/CronetEngine.Builder) 与 [Cronet ConnectionMigrationOptions.Builder](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/ConnectionMigrationOptions.Builder)
- [RFC 9000 §9 · Connection Migration](https://www.rfc-editor.org/rfc/rfc9000.txt) 与 [RFC 9114 §2 · HTTP/3 Protocol Overview](https://www.rfc-editor.org/rfc/rfc9114.txt)
- [OkHttp · Connections](https://lysine.dev/okhttp/features/connections/)
- [OkHttp 5.5.0 · EventListener.kt](https://github.com/lysine-dev/okhttp/blob/parent-5.5.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt)
- [OkHttp 5.5.0 · RealRoutePlanner.kt](https://github.com/lysine-dev/okhttp/blob/parent-5.5.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealRoutePlanner.kt) 与 [RetryAndFollowUpInterceptor.kt](https://github.com/lysine-dev/okhttp/blob/parent-5.5.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/RetryAndFollowUpInterceptor.kt)
- [OkHttp 5.5.1 · Changelog](https://raw.githubusercontent.com/lysine-dev/okhttp/parent-5.5.1/CHANGELOG.md)
