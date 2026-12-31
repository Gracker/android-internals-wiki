---
title: HTTPDNS 与 OkHttp Dns 的执行边界
chapter: '24.7'
section: '24.7'
status: finalized
applicable_versions: Android 8 (API 26) - Android 17 (API 37); synchronous Dns model pinned to OkHttp 5.4.0, 5.5+ DNS API requires separate review
tags:
- network
- httpdns
- okhttp
- dns
- latency
confidence: high
sources:
- type: reference
  path: Clippings/Android 性能优化 - 缓存优化:冷热端分离+重排序,提升缓存命中率.md
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dns.kt
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealRoutePlanner.kt
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RouteSelector.kt
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp-dnsoverhttps/src/main/kotlin/okhttp3/dnsoverhttps/DnsOverHttps.kt
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/net/InetAddress.java
- type: official
  path: https://source.android.com/docs/core/ota/modular-system/dns-resolver
- type: official
  path: https://developer.android.com/reference/android/net/LinkProperties
- type: official
  path: https://developer.android.com/reference/android/net/DnsResolver
- type: official
  path: https://developer.android.com/reference/android/net/Network
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager
- type: example
  path: https://api.example.com/
- type: example
  path: https://203.0.113.10/
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/InetAddressOrder.kt
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/FastFallbackExchangeFinder.kt
- type: reference
  path: https://lysine.dev/okhttp/features/events/
- type: official
  path: https://developer.android.com/privacy-and-security/risks/bad-dns
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/res_cache.cpp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/res_send.cpp
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback
- type: official
  path: https://developer.android.com/reference/android/net/dns/HttpsEndpoint
- type: official
  path: https://developer.android.com/privacy-and-security/security-config
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealCall.kt
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dispatcher.kt
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/ConnectPlan.kt
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/jvmTest/kotlin/okhttp3/internal/connection/FastFallbackExchangeFinderTest.kt
- type: reference
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/CallServerInterceptor.kt
last_verified: '2026-12-31'
last_verified_against: AOSP android-17.0.0_r1 libcore and DnsResolver; Android API 26-37 and S Extensions 22 documentation; OkHttp parent-5.4.0 routing, DoH, dispatcher, pool, TLS, events and Fast Fallback test source; 4.12.0 ExchangeFinder and 5.5.1 changelog; RFC 2308, 8767 and 9460
last_idle_audit_at: '2026-12-31T22:40:33+08:00'

related_chapters:
- '12.1'
- '12.2'
- '24.5'
- '24.6'
- '26.1'
last_review_finalize_at: '2026-08-15T11:23:47+08:00'
last_draft_polish_at: '2026-08-15T11:23:47+08:00'
---

# HTTPDNS 与 OkHttp Dns 的执行边界

本文所说的 HTTPDNS，是指应用通过 HTTP 或 HTTPS 解析服务取得“域名到 IP 地址”的结果。OkHttp 通过自定义 `Dns` 接入这组地址，解析服务请求本身仍是普通 HTTP/HTTPS 请求。

OkHttp 直连一个域名、需要为它查找新地址时，会调用 `Dns.lookup()` 取得一组 `InetAddress`，也就是 Java 中表示 IP 地址的对象。如果在这个同步回调里再请求 HTTPDNS，业务请求就要等查询返回，才能用这批地址发起 TCP 连接。

平台基准是 Android 17 / API 37 / `android-17.0.0_r1`，OkHttp 同步接口与源码基准固定为 5.4.0 的 `parent-5.4.0` 标签。不要把整个 4.x 都归为 `StreamAllocation`：例如 4.12.0 已使用 [`ExchangeFinder`](https://github.com/lysine-dev/okhttp/blob/parent-4.12.0/okhttp/src/main/kotlin/okhttp3/internal/connection/ExchangeFinder.kt)。本文按 5.4 的 `RealRoutePlanner`、`RouteSelector` 和 `FastFallbackExchangeFinder` 分析。

据 [5.5.1 标签下的发布记录](https://raw.githubusercontent.com/lysine-dev/okhttp/parent-5.5.1/CHANGELOG.md)，5.5.0 的 DNS API 已支持多种记录类型、异步流式结果和内存缓存。ECH 需要主动启用，还依赖平台 TLS 栈支持，发布时支持的平台是 Android 17。迁移到 5.5+ 时须重新核对 DNS 接口、HTTPS 记录和兼容适配。

[24.5 移动网络架构、连接生命周期与容灾策略](05-mobile-network-connection-resilience.md)讨论网络架构，[24.6 HTTP/2、HTTP/3、gRPC 与 ECH](06-http2-http3-grpc-ech.md)讨论 HTTP 与传输协议。理解 HTTPDNS 的执行边界，需要区分四件事：

- `Dns.lookup()` 何时执行，哪些请求不会执行它；
- HTTPDNS 查询、缓存和系统解析各自应处于哪条路径；
- 默认网络、指定 `Network`、VPN 与 Private DNS 怎样影响解析结果；
- 如何证明自定义解析改善了业务指标，同时没有削弱兼容性与安全性。

## `Dns.lookup()` 位于路由规划的同步路径

OkHttp 5.4.0 的 [`Dns`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dns.kt) 只有一个同步方法：

```kotlin
fun interface Dns {
    @Throws(UnknownHostException::class)
    fun lookup(hostname: String): List<InetAddress>
}
```

这段接口定义带来两个限制。调用方要等到整个地址列表返回后才能继续；同一个 `Dns` 实例可能被多个请求同时调用，因此缓存、重复刷新合并和失败记录都要支持并发访问。默认实现 `Dns.SYSTEM` 调用 `InetAddress.getAllByName(hostname)`。

以默认开启 Fast Fallback、直连域名且需要新查地址为例，调用顺序如下：

```text
RealCall.initExchange()
  → FastFallbackExchangeFinder.find()
    → launchTcpConnect()
      → RealRoutePlanner.plan()
        → planConnect()
          → RouteSelector.next()
            → nextProxy() → resetNextInetSocketAddress(proxy)
              → address.dns.lookup(socketHost)
            → 用返回的地址生成候选 Route
        → 带着候选路线再次查连接池
      → 仍需新建连接时，异步执行 plan.connectTcp()
```

[`RealRoutePlanner.planConnect()`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealRoutePlanner.kt) 在列举地址的位置注明 `Dns.lookup()` 可能阻塞。[`RouteSelector`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RouteSelector.kt) 先触发 `dnsStart`，同步调用 `lookup()`，确认结果非空，再触发 `dnsEnd` 并生成 `InetSocketAddress`。空列表会被转换成 `UnknownHostException`，表示没有可供连接的地址。

这条路径还包含几个分支：

- 在 `planConnect()` 之前就能复用当前调用的连接或池中连接时，跳过这次路线解析。
- 直连时，如果 URL 主机是 IP 字面量，即直接写出的 IPv4 或 IPv6 地址，`RouteSelector` 直接构造地址，不调用 `Dns`。使用 HTTP 代理时，即使 URL 写的是 IP，也可能需要解析代理主机名。
- SOCKS 是一种由代理服务器代为建立连接的协议。使用 SOCKS 代理时，OkHttp 保留未解析的 `InetSocketAddress`，把目标主机名交给代理解析。
- 使用 HTTP 代理时，路线中的套接字目标是代理服务器；代理地址仍是未解析主机名时才调用 `Dns`，已携带数值地址时可跳过。目标站点通常由代理解析。
- HTTP/2 跨主机合并可能先解析目标主机。第二次查池时，OkHttp 可以检查两条直连路线的套接字地址是否相同、证书是否也适用于新主机等条件。因此，看到连接复用，不能反推本次没有执行 DNS。

生产日志中没有 `dnsStart`，不能据此断定解析模块没有生效。连接复用、IP 字面量和代理模式都可能让该事件不出现。

<!-- gracker-diagram: a267-01-synchronous-route-boundary -->
![5.4路由规划中的同步解析与旁路](../../assets/diagrams/ch24/a267-01-synchronous-route-boundary.png)

图：没有 DNS 事件可能是复用、IP 或代理；最终复用也不能反推 DNS 一定未发生。

## 在同步回调中请求 HTTPDNS 的故障形态

这段代码展示一种应当避免的结构：

```kotlin
class BlockingHttpDns(
    private val client: OkHttpClient,
    private val endpoint: HttpUrl,
) : Dns {
    override fun lookup(hostname: String): List<InetAddress> {
        val request = Request.Builder()
            .url(
                endpoint.newBuilder()
                    .addQueryParameter("host", hostname)
                    .build(),
            )
            .build()

        return client.newCall(request).execute().use { response ->
            parseAddresses(response)
        }
    }
}
```

业务请求必须等待内层 HTTPDNS 请求完成。若 `client` 也安装了这个 `Dns`，内层请求又需要解析 HTTPDNS 服务域名，就会再次进入 `lookup()`，形成递归调用。

这里的 `execute()` 同步占用调用线程，发起网络请求还要用到套接字和带宽，但它不等 Dispatcher 的异步并发配额。换成 `enqueue()` 再等待结果，故障就不同了：如果外层异步调用占满了同一个 Dispatcher 的总配额，内层查询可能一直排队，外层也就无法继续。排查时要把解析递归和队列饥饿分开。

HTTPDNS 服务变慢、TLS 握手失败或响应解析异常，都会延长外层业务请求在建连前的等待。

`connectTimeout` 只约束套接字连接，不限制 DNS 等待。`callTimeout` 包含 DNS 耗时，但取消一个 `Call` 无法保证自定义阻塞代码立即返回。OkHttp 5.4.0 的异步调用要到 `AsyncCall` 开始执行时才启动这个计时器，之前在 Dispatcher 里排队的时间不算在内。业务总截止时间要从用户动作开始计算，并覆盖排队、解析、重试及取消传播。

OkHttp 自带的 [`DnsOverHttps`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp-dnsoverhttps/src/main/kotlin/okhttp3/dnsoverhttps/DnsOverHttps.kt) 也受同步接口约束。DoH（DNS over HTTPS）把 DNS 查询放入 HTTPS 请求。5.4.0 的 `lookupHttps()` 默认提交 A（IPv4）和 AAAA（IPv6）两项查询；设置 `includeIPv6(false)` 后只查 A。每项查询都用 `enqueue()` 提交，调用 `lookup()` 的线程仍要在 `CountDownLatch.await()` 等待已提交的查询完成。默认配置下，即使 A 记录先返回，也要等 AAAA 查询成功或失败。

`DnsOverHttps.Builder` 默认用 `Dns.SYSTEM` 解析服务域名，也可以指定引导地址。它通过传入客户端的 `newBuilder()` 替换 `Dns`，默认沿用原来的 Dispatcher 和连接池。排查内层请求排队时，要看传入的客户端与业务客户端是否共用 Dispatcher；只换引导解析不能隔离并发配额。

<!-- gracker-diagram: a267-02-nested-dns-wait -->
![嵌套HTTPDNS的递归与队列饥饿分别分析](../../assets/diagrams/ch24/a267-02-nested-dns-wait.png)

图：独立引导避免解析依赖自身；隔离调度和预算，连接池是否独立按安全与实测需求决定。

## Android 17 系统解析器提供了哪些语义

在 `android-17.0.0_r1` 中，[`InetAddress.getAllByName()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/net/InetAddress.java) 传入 `NETID_UNSET`，由系统决定用哪个网络解析。Android 10 起，系统解析器从 Bionic 和 `netd` 中拆出。[`com.android.resolv`](https://source.android.com/docs/core/ota/modular-system/dns-resolver) 是可独立更新的 DNS Resolver 模块，负责 DNS 查询和缓存，并为 `InetAddress.getAllByName()`、`Network.getAllByName()` 等接口提供系统解析能力。

使用 `Dns.SYSTEM` 可以保留这些平台语义：

- 未做进程级网络绑定时跟随默认网络；`bindProcessToNetwork()` 等进程级设置也会影响默认解析与连接路径；
- 解析器使用当前网络提供的 DNS 配置和系统缓存；
- Android 9 引入 Private DNS，支持 DNS over TLS（DoT）。[Google Play 系统更新](https://security.googleblog.com/2022/07/dns-over-http3-in-android.html)还为 Android 11 起的设备和部分 Android 10 设备提供了 DNS over HTTP/3（DoH3）支持，能否使用取决于系统更新和解析服务；
- VPN、企业网络的分域解析和本地网络名称仍能按系统策略工作；分域解析会按域名后缀选择不同的 DNS 服务器；
- 网络变化时，平台解析器能按相应网络配置查询。

自定义 HTTPDNS 命中时，OkHttp 直接使用返回的地址，系统解析器没有机会为这个域名选择 DNS 服务器。即使 HTTPDNS 用了 HTTPS，查询也可能发错地方。Android 9（API 28）起，可从当前网络的 [`LinkProperties`](https://developer.android.com/reference/android/net/LinkProperties#getPrivateDnsServerName()) 区分两种情况：

- `getPrivateDnsServerName()` 非空：严格模式。查询必须加密，发给指定主机，并验证该主机的证书。
- 主机名为空且 `isPrivateDnsActive()` 为 `true`：机会模式。查询也要加密，并发给 `getDnsServers()` 列出的服务器之一。

企业 VPN 可能通过分域 DNS 返回内网地址，校园网和酒店网络可能要求先完成登录门户认证。支持 mDNS（multicast DNS，组播域名解析）的设备还可以在局域网内解析 `.local` 名称。Android 17 系统解析器的 [mDNS 分支不适用于 VPN 和蜂窝网络](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/res_cache.cpp#1562)，也[不走普通 DNS 的缓存](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/res_send.cpp#474)。

域名不在允许列表内、当前 VPN 或门户策略不适用，或 HTTPDNS 端点不符合 Private DNS 要求时，应在读缓存和投递刷新任务之前停用这条路径。允许系统解析时交给系统；若业务还限定了解析服务，且没有符合要求的路径，就明确返回解析失败。

## Android 17 的 `DnsResolver` 仍不能改变 OkHttp 接口

[`DnsResolver`](https://developer.android.com/reference/android/net/DnsResolver) 从 API 29 起提供异步查询。Android 17（API 37）弃用了 `getInstance()`，建议改用 `DnsResolver(Context, Looper)`。构造参数 `Looper` 用来监听 DNS 回复，传 `null` 时用主线程的 Looper。结果回调由查询时传入的 `Executor` 调度，调用方可以用 `CancellationSignal` 取消查询。

新构造方法和并发查询 A、AAAA、HTTPS 记录的 `query()` 重载都在 API 37 和 S Extensions 22 中提供。后者通过回调交付 [`HttpsEndpoint`](https://developer.android.com/reference/android/net/dns/HttpsEndpoint)。HTTPS 记录是携带服务端点和连接参数的 DNS 记录。`httpsTimeoutMillis` 控制 A、AAAA 查询结束后还要等多久，不限制整个查询。设为 `HTTPS_QUERY_WAIT_NONE` 可能漏掉已有的 HTTPS 记录；等待到超时则可能在丢包时增加耗时。收到 `ERROR_PARSE` 应按解析失败处理。

这些能力适合后台预取，也适合明确指定 `Network` 的系统 DNS 查询，却不能把 OkHttp 的同步 `Dns` 接口改成异步接口。用 `CountDownLatch` 或 `Future.get()` 等待回调结果，只是让异步 API 再次阻塞当前线程。若应用使用 `DnsResolver` 预取地址或填充自建缓存，查询与回调都应在后台完成；`Dns.lookup()` 仍只读取已经发布的结果。

API 29 的地址查询重载通过回调交付 `List<InetAddress>`，列表里没有 TTL（time to live，记录的缓存有效期）。需要 TTL 时，应使用明确返回 TTL 的服务，或通过 `rawQuery()` 取得原始 DNS 响应，自行负责协议解析、安全校验和版本兼容。不要把并发查询等同于在一个 DNS 报文中放入多个问题；不支持多问题的服务器可能不响应，导致超时。

## 查询与读取分离

移动端 HTTPDNS 可以把网络查询与校验放到后台。`Dns.lookup()` 命中缓存时只读内存，不等刷新；没有可用地址时，是否还能查系统 DNS 取决于解析策略。

```text
后台刷新
  触发条件
    → 对 hostname + network 做并发去重
    → 独立客户端请求 HTTPDNS
    → 校验主机名、地址、TTL 与响应来源
    → 原子发布不可变快照

OkHttp 路由规划
  Dns.lookup(hostname)
    → 读取当前 network 对应的内存快照
    → 记录不存在或到达刷新时间时，异步请求刷新
    → 去掉已过期或暂时不可用的地址
    → 没有可用地址时，按策略回退或明确失败
```

刷新线程完成全部校验后，一次性替换不可变快照。这里的“快照”是一份发布后不再修改的地址记录集合；“原子发布”保证读取方只能看到完整的旧集合或新集合，不会读到写了一半的状态。HTTPDNS 命中路径不遍历正在修改的集合，也不等待自建磁盘或刷新任务；未命中后调用系统 DNS 时仍可能等待网络。流程图中的 `network` 指产生这份结果时使用的 Android `Network`。


缓存记录至少需要下列信息：

```kotlin
data class CacheKey(
    val hostname: String,
    val networkHandle: Long?,
)

data class HttpDnsRecord(
    val addresses: List<InetAddress>,
    val receivedAtEpochMs: Long,
    val ttlMillis: Long,
    val refreshAtElapsedMs: Long,
    val expiresAtElapsedMs: Long,
    val source: Source,
)
```

`networkHandle` 区分实际出站网络；没有显式绑定网络时，也应记录刷新开始时的默认网络标识。网络句柄只适合关联该网络对象的存活期，不能当作跨设备重启的永久标识。

内存中的刷新与过期判断使用单调时钟，它只随设备运行时间前进，不受用户改时间或系统校时影响；墙上时钟则是日历时间，可能被用户或系统调整。磁盘记录无法跨重启保留 `elapsedRealtime` 的时间基准，加载时要根据服务端 TTL、接收时的墙上时钟和合理性检查重新计算，不能直接复用旧的单调时钟值。

下面的 `lookup()` 假设调用方已确认该域名在当前网络上可以使用 HTTPDNS。示例省略具体存储和地址排序策略：

```kotlin
class CachedHttpDns(
    private val records: AtomicReference<Map<CacheKey, HttpDnsRecord>>,
    private val networkKey: () -> Long?,
    private val quarantine: IpQuarantine,
    private val scheduleRefresh: (CacheKey) -> Unit,
    private val fallback: Dns = Dns.SYSTEM,
    private val elapsedRealtimeMs: () -> Long = SystemClock::elapsedRealtime,
) : Dns {
    override fun lookup(hostname: String): List<InetAddress> {
        if (hostname.isBlank()) {
            throw UnknownHostException("hostname is empty")
        }

        val now = elapsedRealtimeMs()
        val key = CacheKey(hostname.lowercase(Locale.US), networkKey())
        val record = records.get()[key]

        if (record == null || now >= record.refreshAtElapsedMs) {
            scheduleRefresh(key) // 只投递任务，并按 key 合并重复刷新。
        }

        val cached = record
            ?.takeIf { now < it.expiresAtElapsedMs }
            ?.addresses
            .orEmpty()
            .filterNot { quarantine.isBlocked(key, it, now) }

        return cached.ifEmpty { fallback.lookup(hostname) }
    }
}
```

HTTPDNS 命中路径只读内存、检查时间并筛选地址。`scheduleRefresh()` 必须立即返回，并按 `CacheKey` 合并同时到来的刷新。缓存未命中、强制过期或所有地址不可用时，示例会调用 `fallback.lookup()`；默认依赖是 `Dns.SYSTEM`，该同步回退仍可能等待网络，且需要匹配对应的 `Network`。严格解析策略应注入符合承诺的回退或明确失败，不能静默换解析服务；返回给 OkHttp 的成功结果仍须非空。

磁盘快照不应在每次 `lookup()` 中同步读取。应用可在进程初始化阶段异步装载并原子发布；装载完成前按缓存未命中处理。这样能避免慢存储、文件损坏和解密操作进入每个新连接的路由规划。

## TTL 约束记录的最长有效期

HTTPDNS 服务返回的 TTL 限制记录可以缓存多久，不保证地址在这段时间里一直可达。工程实现通常需要两个时间点：

- `refreshAtElapsedMs` 到达后启动后台刷新，旧记录在 TTL 内仍可使用；
- `expiresAtElapsedMs` 到达后停止把旧记录作为 HTTPDNS 结果返回。

刷新时间可以加入随机偏移，避免大量客户端在同一秒请求解析服务；偏移范围应来自服务约定和生产环境测量，不能写成适用于所有域名的常量。超出 TTL 后继续使用旧 IP 属于额外的陈旧数据策略，必须由域名所有者确认。没有这项约定时，应停止返回旧 HTTPDNS 结果，按缓存未命中处理。

失败结果不能无限缓存。NXDOMAIN 是 DNS 的名称错误响应，含义为查询名称不存在；应用通常从递归解析器收到它，单凭该响应码不能证明自己直接访问了权威服务器或已验证响应来源。它与 NODATA（名称存在但无所查类型）、空响应、服务错误、签名失败和本地解析异常应分开。只有服务契约明确给出负缓存与可信来源规则时才按规则缓存；其他失败按既定解析策略恢复，不自动承诺无条件系统回退。

<!-- gracker-diagram: a267-04-ttl-refresh-expiry -->
![TTL内刷新与到期停止返回的时序](../../assets/diagrams/ch24/a267-04-ttl-refresh-expiry.png)

图：refreshAt 启动刷新而不阻塞命中；expiresAt 后停止返回旧HTTPDNS地址，陈旧策略需另有明确契约。

## HTTPDNS 刷新客户端必须独立

刷新客户端至少应在这些方面与业务客户端分开：

- 不安装业务 `CachedHttpDns`，避免解析服务域名再次进入同一套逻辑；
- 为刷新与业务建立独立的调度和并发预算，必要时使用独立 `Dispatcher`；连接池可在安全配置兼容时共享，需独立释放资源或隔离实测争用时再分池，不能仅凭池是否共享推断异步配额；
- 设置与解析服务相符的调用、连接和读取期限；
- 仅访问固定的 HTTPS 解析端点，并执行正常的证书与主机名校验；
- 限制刷新域名集合、并发数和重试次数。

允许通过默认网络的系统 DNS 查找 HTTPDNS 端点时，刷新客户端可以保留 `Dns.SYSTEM`。若服务方提供固定的引导地址，自定义 `Dns` 只能对解析端点主机返回这些地址。其他主机按各自的解析策略处理。固定地址也要支持更新、IPv4/IPv6 双栈和撤销，不能作为永久有效的常量。

刷新成功后要验证响应属于请求的 `hostname`，地址列表非空，TTL 可解析，地址族（IPv4 或 IPv6）和地址范围符合该域名的策略。解析响应中的文本 IP 时应直接构造 `InetAddress`，不要再用名称查询把字符串转换成地址。

## 指定 `Network` 时要同时约束解析和套接字

默认网络客户端可以使用 `Dns.SYSTEM`。显式指定 Wi-Fi、蜂窝或其他 `Network` 时，Android 建议优先为每次解析和套接字指定网络，避免用 `bindProcessToNetwork()` 改变整个进程后续的默认解析和连接。直连域名时，可以这样配对：

```kotlin
fun OkHttpClient.onNetwork(network: Network): OkHttpClient {
    val networkDns = Dns { hostname ->
        network.getAllByName(hostname).toList()
    }

    return newBuilder()
        .dns(networkDns)
        .socketFactory(network.socketFactory)
        .build()
}
```

`Network.getAllByName()` 在指定网络上解析，[`Network.getSocketFactory()`](https://developer.android.com/reference/android/net/Network) 创建发往同一网络的套接字。解析和连接走不同网络时，可能选错企业内网地址、NAT64 合成地址或 CDN 节点。NAT64 让仅有 IPv6 的网络访问 IPv4 服务，DNS64 合成地址时用的前缀可能因网络而异；CDN（content delivery network，内容分发网络）也可能按查询来源返回不同节点。

排查流量没走指定网络时，先看是否复用了旧连接。`newBuilder()` 默认共享连接池。OkHttp 5.4.0 判断[连接能否复用](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Address.kt#L194-L204)时会比较 `dns`，却不比较普通的 `socketFactory`。只换工厂不能保证已有连接改走新网络。示例为指定网络创建了单独的 `Dns`，不要把它换成所有网络共用、在内部切换网络的同一个实例。

再看代理类型。5.4.0 的 [`ConnectPlan.connectSocket()`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/ConnectPlan.kt#L261-L276) 在直连和 HTTP 代理下使用配置的工厂，后者连接的是代理。SOCKS 分支直接用代理创建套接字，不经过这个工厂，不能靠这段代码保证出站网络。

`Network` 断开后，它的 `SocketFactory` 以及过去或将来创建的套接字都会失效；绑定客户端应随该网络释放。

HTTPDNS 刷新同样要记录实际出站网络。可为刷新任务创建绑定到目标 `Network` 的独立客户端，并在写缓存前确认该网络仍有效。若刷新过程使用默认网络，而默认网络已经改变，该响应就不应写入新网络对应的缓存项。

<!-- gracker-diagram: a267-05-network-paired-dns-sockets -->
![指定Network时成对约束DNS与套接字](../../assets/diagrams/ch24/a267-05-network-paired-dns-sockets.png)

图：只绑定解析或套接字之一会混入另一网络的语义；VPN、NAT64和企业分域需实机验证。

## 网络切换后只使用对应网络的记录

`registerDefaultNetworkCallback()`（API 24 起）需要 `ACCESS_NETWORK_STATE` 权限。不再监听时调用 `unregisterNetworkCallback()`，避免耗尽应用的回调配额。从 Android 8（API 26）起，`onAvailable()` 后会紧接着收到 `onCapabilitiesChanged()` 和 `onLinkPropertiesChanged()`。直接用回调参数判断网络能力和 DNS 配置，不要在回调中同步查询这两项，查询结果可能已过时。

收到新默认网络的 [`onAvailable()`](https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback) 就应切换缓存键，不能等旧网络的 `onLost()`。例如 Wi-Fi 取代蜂窝成为默认网络时，蜂窝网络可能仍然连着，默认网络回调已经不再跟踪它。可以等 `NET_CAPABILITY_VALIDATED` 出现后再刷新公网域名；这个标志只表示系统探测时公网可达，不保证 HTTPDNS 端点可用。

网络代次是应用为每次默认网络变化分配的递增序号。网络切换时执行这些动作：

- 原子更新当前默认网络标识和网络代次；
- 新查找只读取新网络键下的记录；
- 合并同一主机、同一网络上的刷新任务；
- 保留其他网络的缓存项供该网络再次出现时校验，但不跨网络直接复用；
- 默认网络回调收到 `onLost()` 时，清除相应的默认网络标识，停止依赖它的刷新；不要据此认定所有显式绑定到该网络的套接字都已失效，也不要删除无关网络记录；
- VPN 开启或关闭、同一网络的 Private DNS 配置发生变化时，重新判断该域名是否仍允许走 HTTPDNS；不能只凭网络句柄没变就继续用旧记录。

切网时不必同步清空磁盘。新网络的 HTTPDNS 结果尚未准备好时，只有策略允许，才能回退到新网络的系统解析。网络断开后，即使设备又连上同一个 Wi-Fi，也要按新的 `Network` 处理。


## 失败地址隔离要使用可归因的证据

这里的“地址隔离”是暂时降低某个地址的优先级或停止选择它。隔离键采用 `hostname + IP + network`，因为同一地址可能只在特定主机或网络上失败；并非每种失败都能归因到某个 IP。

适合短时间降低某个地址优先级的证据包括：

- 直连该地址时发生连接超时、拒绝连接或无路由；
- 同一网络下的多次独立连接都在该地址失败，而其他地址成功；
- 服务端管理系统明确标记该地址已经下线。

下列信号不应直接判定 IP 不可用：

- TLS 证书或主机名校验失败，原因可能是配置、安全拦截或证书发布问题；
- HTTP 5xx，响应可能来自共享集群，连接本身已经成功；
- 请求超时，耗时可能发生在上传、服务端处理或响应读取阶段；
- 使用 HTTP 代理时的 `connectFailed`，其中的套接字地址属于代理，不是目标站点；
- Fast Fallback（错开启动多个候选地址的连接尝试）中被取消的竞速连接，没有产生可归因的连接失败。

OkHttp 本身会记录失败路由并尝试其他候选，自定义隔离层不应设置过长期限，也不应因一个地址失败而删除整个主机记录。成功连接可以提前恢复对应地址的优先级。隔离期限和触发次数应由故障演练与生产数据确定。

<!-- gracker-diagram: a267-07-attributable-address-failures -->
![地址隔离只采用可归因的连接证据](../../assets/diagrams/ch24/a267-07-attributable-address-failures.png)

图：竞速输掉不等于连接失败；代理地址也不等于目标站点IP，隔离不能削弱TLS验证。

## 不要把 HTTPS URL 改写为 IP

HTTPDNS 只应替换 `Dns` 返回的连接地址，原始 URL 仍保留域名。没有显式设置 `Host` 时，OkHttp 根据 URL 生成它；HTTP/2 用这个值构造 `:authority`。新建 TLS 连接时，OkHttp 用 URL 主机名校验证书，并在启用 TLS 扩展时把这个名称交给平台配置 SNI（Server Name Indication）。Cookie 也按请求 URL 选择。

把 `https://api.example.com/` 改成 `https://203.0.113.10/`，再手工补一个 `Host` 请求头，会改变 TLS 主机名、连接合并、重定向和 Cookie 规则。`example.com` 与 `203.0.113.0/24` 都是文档示例保留值，不是可访问的业务端点。

关闭 `HostnameVerifier`、信任所有证书，或放宽 [Network Security Config](https://developer.android.com/privacy-and-security/security-config) 来适配 URL 改写，都会削弱 HTTPS 校验。Android 用这份 XML 配置受信任的 CA、明文流量和证书锁定等规则。

如果为该域名配置了证书锁定，证书链中至少要有一个公钥的哈希匹配预置值。锁定不能代替正常的证书校验。[OkHttp 的 `CertificatePinner` 文档](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/CertificatePinner.kt#L114-L124) 提醒，锁定会限制证书轮换和 CA 迁移，启用前要和服务端负责人确认，并预留备用密钥。

HTTPDNS 响应也属于不可信网络输入。应用至少要校验 HTTPS 端点、响应主机、地址格式和允许的地址范围。公网业务域名若返回回环地址（只指向本机）、链路本地地址（只在当前二层网络有效）、组播地址或未指定地址，应拒绝该结果。企业内网域名可能合法返回私有地址，这类例外需要按域名配置，不能用一条全局规则覆盖。


## 多地址与 OkHttp 5 Fast Fallback

HTTPDNS 只返回一个“最优 IP”会移除连接层的备用路线。只要服务约定允许，结果应保留经过验证的多个候选，以及可用的 IPv6、IPv4 地址。候选顺序表达服务端偏好，但 OkHttp 5 启用 Fast Fallback 后不会严格串行等待每个地址超时。

OkHttp 5.4.0 默认启用 `fastFallback`。[`InetAddressOrder`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/InetAddressOrder.kt) 从 IPv6 开始交替排列双栈地址，保持每个地址族内部的相对顺序。`dnsEnd` 在重排前触发，所以日志里排在第一位的地址未必是第一个 `connectStart` 的地址。

[`FastFallbackExchangeFinder`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/FastFallbackExchangeFinder.kt) 启动一次 TCP 尝试后，如果还有连接在尝试中，就按 250 ms 的间隔调度下一个候选。如果所有在途尝试都已失败，还有候选就可以立即再试，不必等满 250 ms。[上游测试](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/jvmTest/kotlin/okhttp3/internal/connection/FastFallbackExchangeFinderTest.kt#L697-L764)用模拟时钟覆盖了这个分支：第 500 ms 启动第三次尝试，第 530 ms 在途尝试全部失败，第四次随即启动。

某个 TCP 连接成功后，OkHttp 会取消其他竞速连接，再由胜出路线完成代理隧道、TLS 等步骤；若 TLS 阶段失败，路由规划仍可尝试后续方案。

Fast Fallback 能缩短坏地址带来的连接等待，却无法缩短 `Dns.lookup()` 本身。地址列表要在竞速开始前完整返回。HTTPDNS 若只返回 IPv4，也会让 OkHttp 失去双栈选择空间。

<!-- gracker-diagram: a267-09-dns-before-tcp-race -->
![完整DNS结果先于TCP候选竞速](../../assets/diagrams/ch24/a267-09-dns-before-tcp-race.png)

图：Fast Fallback 改善地址连接选择，不能缩短此前lookup等待；保留多个IPv6/IPv4候选。

## TTL 到期不会驱逐已复用连接

DNS 参与新路线生成，不管理已经进入连接池的连接。一个 HTTP/2 连接可以在 DNS TTL 到期后继续服务请求，只要 OkHttp 判断连接健康且仍符合主机与证书规则。新的 DNS 结果不会自动关闭它。

DNS TTL 约束名称解析记录，不约束现有 TCP/TLS 会话的存活时间。若服务端需要紧急撤下节点，应配合负载均衡、连接排空、服务端关闭连接和客户端版本策略。连接排空是停止把新请求分配给待下线节点，同时等待已有请求结束。`connectionPool.evictAll()` 只驱逐空闲连接，不会立即关闭仍在用的连接；频繁执行会损失复用，并影响共享同一池的无关域名。需要单独处置时，应让特殊业务使用独立客户端和连接池。


## 系统 DNS、DoH 与 HTTPDNS 的选择

| 方案 | 保留的平台语义 | 主要代价 | 适合的用途 |
| --- | --- | --- | --- |
| `Dns.SYSTEM` | 默认网络、Private DNS、VPN、分域解析和系统缓存 | 地址调度受当前网络 DNS 限制 | 默认方案、兼容方案、非核心域名 |
| DoH | 取决于 DoH 客户端配置，查询传输可加密 | 引导解析、同步等待、企业网络兼容和服务可用性 | 有明确隐私策略并能控制解析服务的场景 |
| HTTPDNS | 由业务服务控制 TTL、候选地址和调度 | 自建缓存、网络隔离、安全、合规，以及解析服务故障时仍保持可用的责任 | 少量经过评估的核心公网域名 |

系统 DNS 通常作为默认选择；自定义解析故障时能否回退，必须服从用户、企业与产品已经声明的解析策略。严格指定解析服务时，故障应明确失败或进入已授权恢复路径，不能静默切到另一服务。HTTPDNS 和 DoH 不宜未经评估覆盖所有域名；应用还应确认查询目的地、日志保留与隐私说明。

## 观测不能只依赖 `dnsStart` 与 `dnsEnd`

OkHttp [`EventListener`](https://lysine.dev/okhttp/features/events/) 提供 DNS、TCP、TLS、请求和响应阶段事件。连接复用时，DNS 与连接事件可能都不存在；自定义 `lookup()` 抛出异常时，`RouteSelector` 也不会执行正常的 `dnsEnd`。HTTPDNS 实现还要记录自己的查询结果，不能只用两个事件相减。回调里只采集必要信息，避免外部锁、抛异常、修改事件参数和重入客户端；写文件和上报放到异步任务中。

排查 DoH 等待时，要看内层 `Call` 的 `dispatcherQueueStart` 和 `dispatcherQueueEnd`。5.4.0 只为需要排队的异步调用发送这对事件。若外层停在 `dnsStart` 之后，内层已有排队开始事件却迟迟没有结束事件，先检查两个客户端是否共用已满的 Dispatcher。

响应首部也有容易误读的地方。普通请求中，5.4.0 的 [`CallServerInterceptor`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/CallServerInterceptor.kt#L95-L127) 先调用 `readResponseHeaders()`，返回后才触发 `responseHeadersStart`。用 `responseHeadersEnd` 减去 `responseHeadersStart` 会漏掉此前等首部的时间。

一次 OkHttp `Call` 表示一项逻辑请求，内部可能包含重试、重定向或认证产生的多次网络交换。应按 `Call` 关联以下信息：

| 观察对象 | 建议字段 | 解释 |
| --- | --- | --- |
| 解析决策 | 来源、缓存年龄、网络代次、地址数量、改用系统解析的原因 | 解释这次返回了哪组地址 |
| 网络阶段 | 排队、DNS、连接尝试、TLS、请求发完到收到响应首部的间隔、整次调用耗时 | 写明事件边界与缺失原因。HTTPS 建连耗时包含 TLS，不能重复相加。响应首部回调时间不等于网卡收到首字节的时间 |
| 路线结果 | 目标地址族、连接成功或失败、是否复用连接 | 判断地址质量和连接池影响 |
| 网络环境 | 传输类型、是否有 `NET_CAPABILITY_VALIDATED`、是否 VPN、网络代次 | 避免把不同网络混在一起 |
| 安全与合规 | 只记录归类后的错误码和域名分组 | 不在日志中泄露完整查询与用户信息 |

地址、域名和网络信息可能具有隐私属性。生产日志应采样、脱敏并设置保留期限，不能把完整 URL、DNS 响应和用户标识一起上传。

## 验证方案从故障分支开始

单元测试可以用测试专用的 `Dns`、可控时钟和 MockWebServer 验证确定性逻辑。MockWebServer 是 OkHttp 提供的本地测试服务器，可按脚本返回响应并记录请求：

- TTL 内命中、刷新时间到达、强制过期三种状态；
- 同一个缓存键的并发刷新只发出一项任务；
- 空响应、格式错误、服务端错误按既定策略系统回退或明确失败；
- 单地址隔离不会删除同一主机的其他候选；
- 网络代次变化后不读取上一网络的 HTTPDNS 记录；
- 磁盘快照损坏、过期或来自上次启动时不会进入同步路径。

设备与网络实验应覆盖：

- Wi-Fi、蜂窝、双栈、仅 IPv4 和 NAT64 网络；
- VPN 开关、Private DNS 严格模式和机会模式、企业分域 DNS，核对实际查询目的地；
- 门户认证前后以及网络从未验证到已验证；
- HTTPDNS 端点超时、证书失败、空响应和错误 TTL；
- 多地址中首个地址不可达，以及 Fast Fallback 开启和关闭；
- 连接池命中与新建连接，确认两者的事件差异。

发布判断应使用应用既有的成功率和分位耗时目标，分别比较缓存命中、系统解析、网络类型和地址族。P90 与 P99 分别表示 90% 和 99% 的样本不超过该耗时。不能预设一组通用 P90/P99 数值或“切网后若干秒”的门槛；阈值应来自改造前实测值、用户体验目标和允许的失败额度。

还要通过故障演练确认解析服务完全不可用时的策略：允许系统回退的产品验证该路径能否继续服务，严格解析产品验证明确失败、用户提示与恢复入口。安全和业务恢复条件通过后，再判断平均 DNS 耗时是否改善。


## 工程检查清单

- HTTPDNS 命中路径是否只执行并发安全的内存读取和筛选，系统回退等待是否单独计时；
- 刷新任务是否立即返回，并按主机和网络合并重复请求；
- HTTPDNS 是否有独立引导、调度与并发预算，连接池共享或隔离是否符合安全配置和实测需求；
- 缓存键是否包含实际出站网络，网络变化后是否避免跨网络复用；
- TTL 到期后是否停止返回旧记录，陈旧结果策略是否得到服务方确认；
- 缓存为空、过期或地址全被隔离时，是否只在策略允许时回退到对应网络的系统解析，否则走获准的恢复路径或明确失败；
- VPN、Private DNS、内网域名和门户认证是否有明确的禁用条件或系统解析策略；
- 是否保留多个有效候选，让 OkHttp 5 的 Fast Fallback 有选择空间；
- 是否只依据可归因的连接失败隔离地址，并忽略竞速取消与 HTTP 5xx；
- HTTPS URL 是否始终保留原主机名，证书与主机名校验是否保持开启；
- 指定 `Network` 时，DNS 与 `SocketFactory` 是否绑定同一个网络；
- 指标是否区分连接复用、解析来源、网络代次和地址族；
- 故障演练是否验证 HTTPDNS 失效时按所选策略回退，或明确失败并提供恢复入口。

## 全文小结

OkHttp 5.4.0 的 `Dns.lookup()` 位于新连接的同步路由规划路径，适合读取已经发布的内存快照，不适合现场发起 HTTPDNS 或等待异步查询。把查询、校验和缓存发布放到后台，按主机名和实际出站 `Network` 隔离结果。缓存不可用时，只能按解析策略回退；没有获准的解析路径就明确失败。

HTTPDNS 只改变候选连接地址，不能改写原始 HTTPS URL，也不能绕开主机名、证书、Private DNS、VPN 和企业分域解析的安全边界。TTL、多地址、Fast Fallback、失败地址隔离与连接池要分别治理，并通过网络切换和解析服务完全失效的实验验证兼容路径。

## 参考资料

- [Android 17 `InetAddress`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/net/InetAddress.java)
- [Android DNS Resolver 模块](https://source.android.com/docs/core/ota/modular-system/dns-resolver)
- [Android `DnsResolver` API](https://developer.android.com/reference/android/net/DnsResolver)
- [Android `Network` API](https://developer.android.com/reference/android/net/Network)
- [Android `LinkProperties` API](https://developer.android.com/reference/android/net/LinkProperties)
- [Android `ConnectivityManager` API](https://developer.android.com/reference/android/net/ConnectivityManager)
- [Android 不安全 DNS 配置风险](https://developer.android.com/privacy-and-security/risks/bad-dns)
- [OkHttp 5.4.0 `Dns`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dns.kt)
- [OkHttp 5.4.0 `RouteSelector`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RouteSelector.kt)
- [OkHttp 5.4.0 `RealRoutePlanner`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealRoutePlanner.kt)
- [OkHttp 5.4.0 Fast Fallback](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/FastFallbackExchangeFinder.kt)
- [OkHttp 5.4.0 `DnsOverHttps`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp-dnsoverhttps/src/main/kotlin/okhttp3/dnsoverhttps/DnsOverHttps.kt)
