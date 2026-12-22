---
title: 移动网络架构、连接与容灾
chapter: '24.5'
section: '24.5'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
tags:
  - okhttp
  - connection-pool
  - httpdns
  - weak-network
  - dispatcher
  - network
  - cronet
  - http3
confidence: high
sources:
- type: legacy-reference-preserved
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealConnection.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/CHANGELOG.md
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/OkHttpClient.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dispatcher.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dns.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/ResponseBody.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/RequestBody.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealConnection.kt
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/android-17.0.0_r1/framework/src/android/net/NetworkCapabilities.java
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/data-transfer-options
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/android-17.0.0_r1/framework/src/android/net/ConnectivityManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/android-17.0.0_r1/framework/src/android/net/DnsResolver.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/StrictMode.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework-t/src/android/net/TrafficStats.java
- type: official
  path: https://source.android.com/docs/core/ota/modular-system/dns-resolver
- type: official
  path: https://developer.android.com/develop/connectivity/network-ops/reading-network-state
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/uidt
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/long-running
- type: legacy-reference-preserved
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/OkHttpClient.kt
- type: legacy-reference-preserved
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dispatcher.kt
- type: legacy-reference-preserved
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dns.kt
- type: legacy-reference-preserved
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt
- type: legacy-reference-preserved
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/ResponseBody.kt
- type: legacy-reference-preserved
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/RequestBody.kt
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc9110.html
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc6585.html
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc7233.html
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/res_cache.cpp
- type: official
  path: https://developer.android.com/develop/connectivity/network-ops/network-access-optimization
- type: official
  path: https://developer.android.com/develop/connectivity/cronet
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/CronetEngine.Builder
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/NetworkQualityRttListener
- type: official
  path: https://developer.android.com/privacy-and-security/security-config
- type: official
  path: https://developer.android.com/privacy-and-security/security-ssl
- type: official
  path: https://developer.android.com/topic/performance/vitals/bg-network-usage
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17
- type: official
  path: https://developer.android.com/reference/android/net/http/HttpEngine
- type: official
  path: https://developer.android.com/reference/android/net/http/HttpEngine.Builder
- type: official
  path: https://developer.android.com/topic/performance/measuring-performance
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/benchmarking-overview
- type: legacy-reference-preserved
  path: https://github.com/square/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/OkHttpClient.kt#L750-L766
- type: aosp
  path: https://android.googlesource.com/platform/prebuilts/sdk/+/refs/tags/android-17.0.0_r1/37.0/public/api/android.txt
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/Network.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/ConnectivityService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/NetworkSecurityConfig/platform/src/android/security/net/config/NetworkSecurityConfig.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/NetworkSecurityConfig/platform/src/android/security/NetworkSecurityPolicy.java
- type: official
  path: https://developer.android.com/reference/android/net/DnsResolver
- type: official
  path: https://developer.android.com/training/data-storage/shared/documents-files
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/CronetEngine
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/RequestFinishedInfo.Metrics
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/UrlResponseInfo
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Address.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealRoutePlanner.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealCall.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/FastFallbackExchangeFinder.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/CallServerInterceptor.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/RetryAndFollowUpInterceptor.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/RealInterceptorChain.kt
- type: official
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/BridgeInterceptor.kt
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc8470.txt
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc9000.txt
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc9002.txt
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc9114.txt
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc9659.txt
- type: clipping-structure
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 18.md
- type: clipping-structure
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 19.md
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/LinkProperties.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/SystemClock.java
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc8767.txt
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc6066.txt
- type: reference
  path: https://www.rfc-editor.org/rfc/rfc8586.txt
last_verified: '2026-12-22'
verification_scope_note: '2026-12-22 核对 Android 17 首版公开签名与源码、OkHttp 5.4.0、Cronet 接口、传输恢复与协议边界。Kotlin 示例补齐导入后编译，连接复用和 100-continue 事件顺序在 JVM 回环环境验证。未做 Android 实机切网、Cronet 提供程序对比或性能测量。'
last_verified_against: >-
  2026-12-22: AOSP android-17.0.0_r1 API 37.0, Connectivity, DnsResolver, NetworkSecurityConfig, StrictMode and SystemClock; android17-6.18-2026-06_r6 udp.c;
  OkHttp parent-5.4.0 sources and okhttp-jvm 5.4.0; Android Developers network state, transfers, HttpEngine, Cronet, security and performance docs; Chromium Cronet API;
  RFC 6066, 6585, 8470, 8586, 8767, 9000, 9002, 9110, 9113, 9114 and 9659.
related_chapters:
- '24.6'
- '12.1'
- '24.7'
- '26.10'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch24-io-network/08-io-network-case-studies.md
- src/part5-app/ch24-io-network/14-network-request-performance-playbook.md
- src/part5-app/ch24-io-network/04-network-architecture.md
- src/part5-app/ch24-io-network/13-network-performance-baseline.md
last_review_finalize_at: '2026-12-22T14:34:26+08:00'
last_draft_polish_at: '2026-08-15T10:05:57+08:00'
last_rework_at: '2026-12-22T13:39:16+08:00'
---

# 移动网络架构、连接与容灾

从 Wi-Fi 切到蜂窝网络，刚才提交的订单超时了。应用可以通过 `ConnectivityManager` 看到默认 `Network`（系统分配给一条具体网络的句柄）和网络能力的变化，但服务端有没有创建订单，从这两个信号判断不了。切网后，解析结果和连接能否沿用，要看它们属于哪条网络；能否重发请求，要看这笔订单的幂等约定和剩余时间。

> 源码基线：平台 AOSP `android-17.0.0_r1`，Android 17 / API 37；客户端 OkHttp 5.4.0，2026 年 6 月 8 日发布。OkHttp 独立于 Android 发布，升级客户端版本后，默认参数、拦截器能力和事件定义要按所升版本重新核对。

## 网络架构、连接生命周期与容灾策略

### 一次网络请求为何会变慢

订单提交后一直没有结果，请求发出去了吗？它可能还在 Dispatcher（OkHttp 的异步调用调度器）里排队，也可能卡在 DNS 查询、多地址竞速建连、TLS 握手、等待服务端响应或读取响应体的某一步。先找出时间花在哪儿，再决定该改哪一个超时参数。

所以网络层的架构要回答四个问题：怎样复用连接，怎样选择解析策略，怎样隔离不同类型的流量，以及怎样在网络变化和请求失败时控制重试。一次调用的分段计时、协议细节与 TLS 信任配置，我们放到 [12.1 Android 网络与 TLS 性能优化](../../part2-performance/ch12-apk-network/01-android-network-tls-performance.md) 里展开。

### 把网络层拆成四类职责

我们先把网络层拆成连接、解析、调度和容错四类职责。这样分工之后，配置、故障和指标都有了明确的归属。

| 职责 | 负责的问题 | 常见故障 | 主要观测点 |
| --- | --- | --- | --- |
| 连接 | TCP、TLS 和 HTTP 连接如何创建、复用与释放 | 频繁冷建连、响应体未关闭、HTTP/2 复用率低 | `connectStart`、`secureConnectStart`、`connectionAcquired`、协议 |
| 解析 | 主机名如何得到候选地址 | DNS 慢、地址族回退慢、缓存跨网络污染 | `dnsStart`、`dnsEnd`、候选地址数、目标 `Network` |
| 调度 | 哪些请求立即执行，哪些延迟、取消或批量执行 | 首屏流量被大文件占用、同步调用绕过并发限制 | 业务队列、Dispatcher 队列、取消率、后台约束 |
| 容错 | 失败是否重试，何时读取缓存或进入离线队列 | 重试风暴、重复写入、切网后持续使用旧地址 | 失败阶段、尝试次数、幂等键、缓存状态、网络变化序号 |

四类职责各自保留接口与指标。它们如果全部写进一个拦截器，一次逻辑调用里的重定向、认证、传输恢复和业务重试就会搅在一起，统一的调用截止时间也难以设置。OkHttp 5.4.0 的应用拦截器可以为后续调用链覆盖缓存、连接池、DNS 和套接字工厂。网络拦截器执行时已经选好了连接，`RealInterceptorChain` 会拒绝这些修改。所以诊断日志里要记下实际采用的配置，客户端构造时的默认值只能作参考。

### OkHttp 连接池与复用策略

#### 进程级共享客户端

连接复用要从客户端对象说起。`OkHttpClient` 持有连接池、Dispatcher、DNS、TLS 配置和拦截器，这些资源都跟着客户端对象走。所以 OkHttp 官方建议在应用内共享客户端；每次请求都新建客户端，得到的是彼此隔离的连接池与线程资源。

示例中，我们让进程级共享客户端沿用 OkHttp 默认的连接池、并发和超时参数。实际取值要看项目的链路数据和服务等级目标，比如请求耗时要控制在多久以内、成功率至少要达到多少。

```kotlin
object NetworkClient {
    val shared: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .eventListenerFactory { NetworkEventListener() }
            .build()
    }
}
```

`lazy` 只负责避免重复构造，应用仍要保证各处用的是同一个对象。需要为某类请求单独调整时，优先从 `shared.newBuilder()` 派生：OkHttp 5.4.0 的 `newBuilder()` 会继承配置，并共享连接池、调度器所用线程池等资源；直接调用新的 `OkHttpClient.Builder()`，拿到的就是另一套独立资源。

#### 连接池的空闲连接上限

客户端共享之后，我们来看连接池本身。OkHttp 5.4.0 默认连接池构造参数中的数量，表示最多保留多少条**空闲连接**。这个数字只管空闲的那部分：正在使用的连接总数由当时的请求决定，域名数量和它也没有对应关系。HTTP/1.1 通常在连接空闲后复用；HTTP/2 更进一步，一条连接上可以并发跑多个逻辑流，每个流承载一组请求与响应。默认值是库自身的调优选择，客户端升级后可能变化，抄进架构文档当常量会跟着过时。

OkHttp 用 `Address`（连接地址配置）和 `Route`（具体连接路径）判断连接能否复用：

- `Address` 保存协议方案、主机、端口、DNS、代理、套接字工厂、TLS 配置、主机名校验器和证书固定策略等。复用时并不逐一比较所有字段。
- `Route` 在此之上记录本次连接的具体路径：代理、候选 IP 与套接字地址。
- 跨主机的 HTTP/2 连接合并还要求直连路径、IP、证书覆盖、主机名校验、证书固定规则等条件同时满足。

两个域名解析到同一 IP，也未必共享 HTTP/2 连接；反过来，证书覆盖多个域名，同样未必能合并。OkHttp 5.4.0 的 [`RealConnection.isEligible()`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealConnection.kt#L181-L237) 先检查连接能否接收新请求，再调用 [`Address.equalsNonHost()`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Address.kt#L194-L204) 比较 DNS、代理、端口、`sslSocketFactory` 等配置。注意，这里没有比较普通的 `socketFactory`。如果派生客户端只改了这个工厂，同一主机的请求仍可能用上池里的旧连接。


可以用一个本地 HTTP/1.1 服务验证这点。给两个普通套接字工厂 A、B 的 `createSocket()` 分别加计数。用 A 发请求，读完并关闭响应，再用 `newBuilder()` 换成 B，直连同一地址。服务端保持连接时，第二次请求复用了原连接，B 的计数还是 `0`。给 B 换一个空连接池再请求，计数才变成 `1`。这个 JVM 回环实验只验证了连接选择，指定网络上的实际路由还要在设备上检查。

#### 响应体关闭与连接复用

同步和异步调用都要关闭 `Response` 或 `ResponseBody`。HTTP/1.1 的下一次交换通常要等当前响应处理完；HTTP/2 还有可用流时，其他请求可以同时使用这条连接。下面用 `use` 读取短文本，让正常返回、异常和提前退出都走关闭逻辑。

```kotlin
fun executeText(client: OkHttpClient, request: Request): String {
    return client.newCall(request).execute().use { response ->
        check(response.isSuccessful) {
            "HTTP ${response.code}"
        }
        response.body.string()
    }
}
```

`use` 在离开作用域时关闭响应体。响应体如果没有正确消费或关闭，可能持续占用套接字、HTTP/2 流和其他资源，复用能力随之下降；之后这条连接还能否复用，取决于内容是否读完、协议和关闭方式，光靠池配置是修不好的。流式下载别先调用 `string()`，消费结束、取消或异常时同样要关闭响应体。


#### 用事件区分排队、解析、建连与服务端等待

OkHttp 通过 `EventListener` 通知调用进度。下面只列出部分回调签名，空实现不会产生计时数据。实际采集时，用单调时钟记录事件并写入低开销的内存队列。回调里不要等待外部锁、抛出异常、读写文件、发网络请求或重新调用同一个客户端。

```kotlin
class NetworkEventListener : EventListener() {
    override fun dnsStart(call: Call, domainName: String) = Unit

    override fun dnsEnd(
        call: Call,
        domainName: String,
        inetAddressList: List<InetAddress>,
    ) = Unit

    override fun connectStart(
        call: Call,
        inetSocketAddress: InetSocketAddress,
        proxy: Proxy,
    ) = Unit

    override fun secureConnectStart(call: Call) = Unit

    override fun connectionAcquired(
        call: Call,
        connection: Connection,
    ) = Unit

    override fun responseHeadersStart(call: Call) = Unit

    override fun responseHeadersEnd(call: Call, response: Response) = Unit

    override fun callFailed(call: Call, ioe: IOException) = Unit
}
```

连接池命中时，DNS 与建连事件可能全部缺席；重定向、认证和连接路径重试，又可能让同一组事件出现多次。所以我们采集时要以一次逻辑 `Call` 为父级，再为每次 DNS、建连和交换分配事件序号；第一组事件只对应第一次尝试，把它当成整次调用的唯一阶段，时间线就会读错。

一次请求在进入 DNS 之前，还可能先停在业务队列、OkHttp Dispatcher 或缓存判定里。我们从业务入队开始计时，依次记录排队、缓存判定、解析、每次连接与 TLS 尝试、请求写入、响应首部、响应体消费和解码入库。

`responseHeadersStart` 很容易被当成收到第一个字节的时刻。看一下 5.4.0 的 [`CallServerInterceptor`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/CallServerInterceptor.kt#L47-L127)：它先调用 `readResponseHeaders()`，返回后才通知 `responseHeadersStart`。遇到 `Expect: 100-continue`，这个事件甚至可能早于请求体写入。服务端先回 `103` 等临时响应时，它也未必对应最终响应。

对普通非双工请求，我们在同一次 HTTP 交换里，从 `requestBodyEnd`（无请求体时用 `requestHeadersEnd`）量到 `responseHeadersEnd`。这段时间包含等响应和读取首部的开销，与服务端处理时间或首字节时间（TTFB）是两回事。接收首部的回调里不要读响应体。缺少起点或终点就记录原因；流式上传、双工请求、协议升级及提前响应另行统计。

我们把指标按四层分开，免得重试把一次用户动作统计成多次失败：

| 层级 | 示例 | 应记录的标识与预算 |
| --- | --- | --- |
| 逻辑操作 | 刷新首页、提交订单、上传草稿 | `operation_id`、总截止时间、允许的总字节、最终结果 |
| 网络调用 | 一次 OkHttp `Call` 或 Cronet `UrlRequest` | `call_id`、调用序号、缓存路径、取消原因 |
| 连接尝试 | IPv6、IPv4、代理或替代地址 | `attempt_id`、地址族、匿名化 `Network`、失败分类 |
| HTTP 交换 | 初始请求、重定向后的请求、401 后的认证请求 | `exchange_id`、响应码、发送/接收字节 |

逻辑操作成功率、网络调用成功率、连接尝试成功率和缓存可用率，必须各用各的分母。我们以 Fast Fallback（并行尝试多个候选地址、优先采用先成功连接的机制）为例：把它的每个地址尝试都当成一次请求，会虚增失败率；只保留获胜连接，又看不到某个地址族在持续故障。线上监控只用路由模板、错误分类与匿名化网络标识；完整 URL、查询参数、Cookie、Authorization、原始 IP、证书正文和未经清洗的异常消息，一律不进上报数据。

<!-- gracker-diagram: a265-04-metric-parentage -->
![操作、调用、连接尝试与交换分别计数](../../assets/diagrams/ch24/a265-04-metric-parentage.png)

图：四层标识与分母分别保留；缓存命中可无新连接，多地址失败后仍可能完成同一次操作。

### DNS 优化与 HTTPDNS

#### 系统 DNS 的默认解析链路

我们先看默认链路。OkHttp 5.4.0 的 `Dns.SYSTEM` 最终调用 `InetAddress.getAllByName()`，进入当前 Android `Network`（系统分给一条网络的句柄）对应的系统解析链路；这条路会受 VPN、Private DNS（系统级加密 DNS 设置）、每个网络的缓存和网络切换影响。DNS Resolver 自 Android 10 起由可独立更新的 `com.android.resolv` Mainline 模块提供，应用无需再自己维护一份永久 IP 表。

`Dns.lookup()` 是同步接口，OkHttp 在选择连接路径时调用它，实现类还必须支持并发调用。再看自定义解析：HTTPDNS 指应用通过 HTTP 或 HTTPS 接口获取域名地址的自定义解析方案；它未必采用标准化的 DNS over HTTPS（DoH）协议。

若 `lookup()` 内使用同一个业务客户端向 HTTPDNS 服务发请求，该服务的域名也可能重新进入自定义 `Dns`，形成递归解析；若查询又依赖同一组受限执行资源，还可能出现线程相互等待。排查这类问题时，我们先检查解析路径有没有依赖自身——把它归因成“连接池没有空闲连接”，方向就查偏了。

#### HTTPDNS 接入前的策略约定

HTTPDNS 可用于处理特定地区的解析污染、CDN（Content Delivery Network，内容分发网络）地址选择或解析时延；接入之前，先把以下规则写清楚：

- HTTPS URL 保留原主机名，自定义 `Dns` 只返回候选地址。TLS 握手中的 SNI（Server Name Indication，服务器名称指示）扩展用来向服务端指明目标主机名。主机名校验、证书或公钥固定和 Cookie 域规则仍以原主机名为准。
- TTL（Time to Live，解析结果的缓存有效期）以 HTTPDNS 响应或服务协议为准。没有通用规则要求把缓存时长设为 TTL 的某个固定百分比。
- 缓存键至少包含主机名与 Android `Network` 身份；默认网络变化后，旧网络的结果不要直接沿用。
- 缓存保留 IPv4、IPv6 和多个候选地址。OkHttp 5.4.0 默认开启 Fast Fallback，会并行错峰尝试候选连接；只保留一个地址会丢失这项恢复能力。这类策略也常称为 Happy Eyeballs。
- HTTPDNS 查询要用独立的引导解析策略，避免依赖正在执行的自定义解析器本身。
- 系统 DNS 回退由产品策略决定。严格隐私模式若承诺只使用指定解析服务，静默转向系统 DNS 就违反了承诺；允许回退时也要记录原因。
- 自定义 HTTPDNS 绕过了系统解析器。当前网络启用 Private DNS 时，应用自行发起的 DNS 查询也必须加密。严格模式指定了服务器名，应用要先验证证书，验证通过后只能向该服务器查询。机会模式不指定服务器名，应用应使用 `LinkProperties` 列出的 DNS 服务器。即使后续连接仍走企业 VPN，HTTPDNS 查询也不会自动遵循系统的分流 DNS（不同域名交给不同解析器）规则。企业内网、专网和本地域名尤其需要实机验证。

下面的工程骨架只在同步路径读取缓存。`HttpDnsCache` 是应用接口，异步刷新、持久化和服务鉴权应在它的实现外完成。

```kotlin
interface HttpDnsCache {
    fun lookup(
        network: Network,
        hostname: String,
        nowElapsedRealtimeMs: Long,
    ): List<InetAddress>
}

class CachedHttpDns(
    private val currentNetwork: () -> Network?,
    private val cache: HttpDnsCache,
    private val systemDns: Dns = Dns.SYSTEM,
) : Dns {
    override fun lookup(hostname: String): List<InetAddress> {
        val network = currentNetwork() ?: return systemDns.lookup(hostname)
        val cached = cache.lookup(
            network = network,
            hostname = hostname,
            nowElapsedRealtimeMs = SystemClock.elapsedRealtime(),
        )
        return cached.ifEmpty {
            systemDns.lookup(hostname)
        }
    }
}
```

这里把 `elapsedRealtime()` 的返回值传给进程内缓存，用来判断 TTL 是否已到期。这样，即使用户把设备时间往回调，也不会延长缓存有效期。缓存要跨重启持久化的话，还要同时保存可恢复的过期依据，并在重启后按协议重新校验。缓存写入端应直接解析数值 IP，避免在同步 `lookup()` 中用主机名解析 API 间接触发另一轮 DNS。

示例只适用于允许回退到系统 DNS 的场景。禁止回退时，缓存未命中就要显式报告解析失败。`currentNetwork()` 只代表查缓存那一刻的网络；拿不到网络身份时，应跳过按网络缓存的结果，别把所有未知网络都归到同一个 `null` 键下。

如果请求必须走指定的 `Network`，就捕获这个对象，用它的 `getAllByName()` 做系统解析，用它的 `getSocketFactory()` 创建直连套接字，并为这条网络单独管理连接池。为什么连池也要管？[`RealRoutePlanner.plan()`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealRoutePlanner.kt#L63-L82) 在解析新路由前就会查池。切网后如果只看到 `connectionAcquired`，没有 `dnsStart` 和 `connectStart`，先核对连接创建时的网络编号与当前目标是否一致。网络断开后，对应的套接字工厂和套接字也会失效，重连后的网络要另外获取工厂和套接字。

排查时我们要分清四种事件。HTTPDNS 查询失败、返回空地址，属于解析服务与缓存策略。地址连接失败要落到具体连接路径上，TLS 校验失败则回到证书与主机名。关闭主机名校验换来的“兼容”，只是把故障藏了起来。


### 网络状态作为动态信号

前文几次提到 `Network` 身份，这一节我们看系统给出的网络能力本身。[`NetworkCapabilities`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/android-17.0.0_r1/framework/src/android/net/NetworkCapabilities.java) 对三个常用能力给出了明确语义：

- `NET_CAPABILITY_INTERNET` 表示网络被配置为访问一般互联网，当前是否可达要另行确认。
- `NET_CAPABILITY_VALIDATED` 表示系统最近一次验证一般互联网成功，业务端点此刻是否可达要另行确认。
- `NET_CAPABILITY_NOT_METERED` 表示系统把这条网络标记为非计费网络。大传输要看这个标记和用户偏好；接入方式只能作参考，这个标记也推算不出实际账单。

`VALIDATED` 适合用来提示离线状态、延迟非紧急公网同步和标记监控数据，不适合当作每个 API 请求的前置条件：系统验证可能刚失效，业务端点仍可达。局域网、企业专网和登录门户（captive portal，需要网页登录或同意条款的受限网络）也可能没有一般互联网验证。Android 17 的局域网访问约束见 [24.9 低带宽、流媒体与本地网络适配](09-low-bandwidth-streaming-local-network.md)。

#### 回调时序与网络身份

`getNetworkCapabilities()` 返回的是调用瞬间的快照，源码注释也说明它可能立即过时。所以我们要注册 `NetworkCallback`，直接用 `onCapabilitiesChanged()` 传入的对象；若在回调里重新同步查询 `getNetworkCapabilities()` 或 `getLinkProperties()`，查到的可能是更新后的状态，和当前回调对不上——这个不一致就是竞态。

下面的代码维护当前 UID（Android 为应用分配的 Linux 用户标识）的默认网络信号，收到能力回调后才发布状态；Android 8.0 / API 26 起，`onAvailable()` 后会按序收到 `onCapabilitiesChanged()`。

```kotlin
data class DefaultNetworkState(
    val network: Network? = null,
    val hasInternetCapability: Boolean = false,
    val validated: Boolean = false,
    val notMetered: Boolean = false,
)

class DefaultNetworkMonitor(
    private val publish: (DefaultNetworkState) -> Unit,
) : ConnectivityManager.NetworkCallback() {
    private var currentNetwork: Network? = null

    override fun onAvailable(network: Network) {
        currentNetwork = network
    }

    override fun onCapabilitiesChanged(
        network: Network,
        capabilities: NetworkCapabilities,
    ) {
        if (network != currentNetwork) return

        publish(
            DefaultNetworkState(
                network = network,
                hasInternetCapability = capabilities.hasCapability(
                    NetworkCapabilities.NET_CAPABILITY_INTERNET,
                ),
                validated = capabilities.hasCapability(
                    NetworkCapabilities.NET_CAPABILITY_VALIDATED,
                ),
                notMetered = capabilities.hasCapability(
                    NetworkCapabilities.NET_CAPABILITY_NOT_METERED,
                ),
            ),
        )
    }

    override fun onLost(network: Network) {
        if (network == currentNetwork) {
            currentNetwork = null
            publish(DefaultNetworkState())
        }
    }
}
```

声明 `ACCESS_NETWORK_STATE` 后，用 `registerDefaultNetworkCallback(monitor)` 注册这个对象，不再观察时调用 `unregisterNetworkCallback(monitor)`。系统限制同一 UID 可同时注册的请求和回调数量。默认回调使用系统内部的 `Handler`，也可以传入自己的 `Handler`。如果再把事件交给线程池处理，记得保留顺序。

切网时不要等旧网络的 `onLost()` 才更新状态。系统可以直接用新网络的 `onAvailable()` 通知默认网络已变，旧网络此时可能还连着。对默认网络回调来说，只有最后通知的网络丢失且没有替代网络时，才会收到它的 `onLost()`。

默认网络从 Wi-Fi 切到蜂窝时，新旧网络对象具有不同身份；接入点断开后重连，也可能得到新的 `Network`。HTTPDNS 缓存、按网络绑定的套接字以及诊断记录都应保留这一身份；只存一个“Wi-Fi/蜂窝”字符串，区分不了这些变化。


### 网络请求优先级与调度

#### Dispatcher 的管辖范围

并发上限由 Dispatcher 把关，我们先看它管到哪些调用。OkHttp 5.4.0 的 `Dispatcher` 是异步调用调度器：`maxRequests` 和 `maxRequestsPerHost` 控制通过 `Call.enqueue()` 提交的调用，超过并发上限的调用留在内存队列，等待已有异步调用结束。通过 `Call.execute()` 发起的同步调用虽然会计入 `runningCalls()`，排队与放行的判断却都绕过这两个上限。按 Dispatcher 的统计方式，“异步调用结束”指 `onResponse` / `onFailure` 返回；同步调用则在 `execute()` 返回时移出运行集合。但响应体若被交给其他线程继续消费，仍可能占用连接、流和内存，所以 `runningCalls()` 只是调度器眼里的在途调用数，应用做端到端并发限制时，要按实际资源的生命周期来算。

这一区别会影响架构选择：

- Dispatcher 参数管不到任意线程上的同步 `execute()`，全局层面的限流要在调用方自己实现。
- Dispatcher 没有业务优先级，首屏、预取、监控上报和大文件之间的时效差异，要由上层调度表达。
- `maxRequestsPerHost` 按初始请求 URL 的主机名计数，重定向后不会按新主机重新排队。多个主机可能指向同一 IP 或代理。WebSocket 不计入该单主机限制。
- 限额调小只会阻止新的异步调用进入执行状态，已经运行的调用不会被中止。

业务调度应位于 OkHttp 之上：

| 层级 | 职责 | 示例 |
| --- | --- | --- |
| UI / ViewModel | 生命周期与用户意图 | 页面离开时取消；重复点击合并 |
| 数据访问层（Repository） | 数据来源与新鲜度 | 选择内存、磁盘、网络或离线队列 |
| 业务调度器 | 优先级、去重、配额与截止时间 | 首屏先于预取；监控数据合批 |
| OkHttp Dispatcher | 异步总并发与单主机并发 | 执行 `enqueue()` 调用 |
| WorkManager / JobScheduler | 持久后台工作的系统约束 | 网络、电量、充电和存储条件 |

若大文件流量经过 `enqueue()`，并且确认它会影响交互请求，可以为它配置独立 Dispatcher；派生时仍从共享客户端出发，以继续复用兼容的连接。下面的函数展示资源关系，限额由调用方传入项目配置。

```kotlin
fun OkHttpClient.withDispatcherLimits(
    maxRequests: Int,
    maxRequestsPerHost: Int,
): OkHttpClient {
    require(maxRequests > 0)
    require(maxRequestsPerHost in 1..maxRequests)

    val dispatcher = Dispatcher().apply {
        this.maxRequests = maxRequests
        this.maxRequestsPerHost = maxRequestsPerHost
    }
    return newBuilder()
        .dispatcher(dispatcher)
        .build()
}
```

派生客户端使用新的 Dispatcher，连接池仍沿用基准客户端的。并发上限应来自本项目的数据，定值时同时观察 Dispatcher 排队、服务端并发能力、HTTP/2 逻辑流、文件吞吐和交互请求的尾延迟——尾延迟指 P95、P99 等较慢分位的耗时，平均值代表不了它。

<!-- gracker-diagram: a265-07-dispatcher-scope -->
![Dispatcher 限制异步而非所有在途工作](../../assets/diagrams/ch24/a265-07-dispatcher-scope.png)

图：独立 Dispatcher 隔离异步调度；连接仍可共享，活跃流与带宽竞争需另行测量。

需要取消时，由持有 `Call` 的业务作用域调用 `Call.cancel()`，或用支持取消传播的协程适配器。`queuedCalls()` 和 `runningCalls()` 都是快照，遍历后按标签取消容易误伤其他页面。共享请求可以按订阅者计数，最后一个订阅者退出时才取消。

取消只能尽力而为。发出取消信号后，响应仍可能到达，回调更新界面前要检查订阅是否还有效。无论结果是否还用得上，都要关闭收到的响应体。服务端已经执行的写操作也不会因为客户端取消而自动撤销。

#### 后台传输的 API 选择

Android 官方的[后台数据传输选择指南](https://developer.android.com/develop/background-work/background-tasks/data-transfer-options)区分了可延迟同步和用户发起的长传输：

| 场景 | 推荐机制 | 边界 |
| --- | --- | --- |
| 非用户发起、可延迟的同步或上传 | WorkManager | 普通工作通常应能在约 10 分钟内完成，并且可停止、可重试；约束满足不保证精确开始时间 |
| 用户主动发起、需要显示进度且中断会影响体验的长上传或下载 | Android 14 / API 34 起可用 User-Initiated Data Transfer Job（UIDT，用户发起的数据传输任务） | 通常要在应用可见时调度，除非满足系统规定的例外；运行期间必须展示通知 |
| 平台已有专用传输 API 的场景 | 专用 API | 优先使用平台已提供的生命周期与系统集成 |
| WorkManager 和专用 API 均不适合的短时关键工作 | 符合类型要求的前台服务 | 受后台启动、时长和前台服务类型限制 |

UIDT 通过 `JobScheduler` 调度。应用要声明 `RUN_USER_INITIATED_JOBS` 权限，在 `JobInfo.Builder` 上调用 `setUserInitiated(true)`，并在 `JobService` 中调用 `setNotification()`。它不占普通任务配额，但网络约束不再满足或设备过热时，系统仍可能停止传输。尤其要注意，用户从任务管理器点停止时，系统会直接终止应用进程，不调用 `onStopJob()`，也不重新调度这些用户可见任务。已确认的进度要在传输过程中保存。

Jetpack 尚未提供 UIDT 的兼容实现。Android 14 以下可考虑 WorkManager 的长运行 Worker。WorkManager 即使用前台服务执行长任务，也仍通过 `JobScheduler` 调度。面向 API 34 及以上时，所有长运行 Worker 都要声明并在运行时指定相应的前台服务类型，满足该类型的权限等要求。Android 16 起，这些任务可能耗尽应用的任务配额。

可延迟的传输可以合并，再用 `UNMETERED`、充电和电量等约束表达成本偏好。传输结束后，无线电还可能在较高功耗状态停留一段时间。持续多久取决于设备、制式和运营商配置，不宜把某个固定秒数写进调度算法。


#### 大文件传输的可恢复状态

大文件一次失败的成本远高于普通 API。我们先看下载任务：它至少要持久化资源标识、临时文件、已验证字节数、总长度、强 ETag（服务器为特定字节表示生成且不带弱校验前缀 `W/` 的版本标识）、内容摘要与任务状态。上传任务还要区分“客户端已发送”和“服务端已确认”——进度只放在内存里，一遇切网、进程终止或系统停止任务就会丢。

以下以带强 ETag、总长度已知的单区间下载为例。范围请求按 [RFC 9110 §14](https://www.rfc-editor.org/rfc/rfc9110.html#section-14) 处理，该规范已取代 RFC 7233：

- 以本地已验证的连续字节数为偏移，发送 `Range: bytes=<offset>-`，用 `If-Range` 携带强 ETag，不用弱 ETag；
- 收到 `206 Partial Content` 时先检查 `Content-Type` 和 `Content-Range`。对 `bytes start-end/total`，确认表示未变、`start` 等于偏移、`start ≤ end < total`，且总长度与记录一致。收到的字节数应为 `end - start + 1`，校验通过才推进断点。服务端可以只返回所请求范围的一部分，尚未到文件末尾就从 `end + 1` 继续；
- 收到 `200 OK` 说明服务端发送完整表示，此时要丢弃或重建旧临时文件，从头接收；
- 收到 `416 Range Not Satisfiable` 时，若有 `Content-Range: bytes */total`，用它核对本地长度。缺少该字段或版本确认不了时，重新获取资源信息，`416` 和完成通知是两回事；
- 字节范围按内容编码后的表示计算。首次下载和续传要使用同一种表示，例如都请求 `Accept-Encoding: identity` 并检查实际响应编码。本地解压后的长度并不适用，偏移要按压缩表示计算；
- 完成后校验长度、摘要或签名，再用一次不可分割的替换发布正式文件，避免其他读取方看到半成品。

上传前不要把整份文件读入字节数组。可以把 `content://` 指向的内容复制到应用自己的不可变暂存文件。若要跨重启读取原文档，用 `ACTION_OPEN_DOCUMENT` 让用户选择文档后，还要根据返回的授权标志调用 `ContentResolver.takePersistableUriPermission()`。持久授权不保证内容不变，文档移动或删除后可能要请用户重新选择。

OkHttp 的文件请求体可流式发送，但暂存文件在重试完成前必须保持路径、长度和内容不变。

断点上传还要服务端协议配合。创建稳定的 `uploadId`（一次上传会话的唯一标识），每个分片携带范围、长度与校验值。服务端以不可分割的操作确认分片，重复提交同一分片得到相同结果。客户端只持久化已确认范围。完成操作使用幂等语义，并由服务端验证完整长度与摘要。幂等指同一操作重复执行不会重复产生业务效果。

分片并发与大小应依据网络、服务端限制和设备读写实测，进度回调按时间或变化幅度限制频率。

验收时我们先验证恢复正确性，再比较吞吐：用例要覆盖 `206`/`200`/`416`、远端表示变化、网络切换、进程终止、任务停止、存储不足、URI 失效、多任务争用和计费网络策略。完整传输的本地长度/摘要、正式文件发布状态与服务端完成状态必须一致。

<!-- gracker-diagram: a265-09-range-download-recovery -->
![断点下载按响应与表示版本决定追加](../../assets/diagrams/ch24/a265-09-range-download-recovery.png)

图：断点针对稳定字节表示；客户端已发送和服务端已确认是两个状态，上传恢复需要服务端协议。

### 弱网失败的阶段定位

弱网优化的第一步，是把失败落到具体阶段上。直接延长全部超时并增加重试次数，失败请求会占用更多连接、线程、电量和用户等待时间，问题本身还留在原地。

| 阶段 | 可观测信号 | 处理方向 |
| --- | --- | --- |
| Dispatcher 排队 | `dispatcherQueueStart` 到 `dispatcherQueueEnd`，直接放行时没有这对事件 | 调整业务优先级、合并请求、隔离大传输 |
| DNS | 成功时看 `dnsStart` 到 `dnsEnd`；解析抛出异常时可能没有 `dnsEnd` | 结合 `UnknownHostException` 检查目标网络、Private DNS、自定义解析和候选地址 |
| 建连尝试 | `connectStart` 到 `connectEnd` 或 `connectFailed`，HTTPS 建连可能包含 TLS | 对照握手事件、代理和地址族，别把整个区间算成 TCP 握手 |
| TLS | `secureConnectStart` 后成功或连接失败 | 检查证书链、主机名、证书固定规则、TLS 协商与连接复用 |
| 请求写入 | 请求体事件、已发送字节 | 检查上传体积、写超时、取消与请求体是否可重新发送 |
| 响应首部 | 同一次交换从 `requestBodyEnd` 或 `requestHeadersEnd` 到 `responseHeadersEnd` | 对照服务端排队、CDN、上行完成时间和首部读取开销 |
| 响应体 | 响应体事件、读取字节 | 分页、压缩、断点续传、消费方读取速度 |

我们先用这张表定位失败阶段，再选相应措施；阶段还没确定时的统一延长、统一加重试，只会掩盖原始问题。

#### 分阶段的超时预算

`connectTimeout` 约束 TCP 建连，`readTimeout` 和 `writeTimeout` 约束单次读写。`callTimeout` 默认是 `0`，即不设整次调用超时。设置后，普通 HTTP 调用的 DNS、建连、写入、等待响应、读取响应体以及调用内的重试和重定向共用这段时间。

看 5.4.0 的 [`RealCall`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealCall.kt)：同步调用进入 `execute()` 时开始计时，异步调用要等执行器开始执行 `AsyncCall` 才计时。Dispatcher 排队和放行后等待执行线程的时间都不算在内。业务总截止时间要从用户动作开始算，覆盖排队、多次调用和退避，超限时主动取消。排队长或 DNS 慢，调大读超时都没有用。

<!-- gracker-diagram: a265-03-queue-and-call-timeouts -->
![异步排队与Call执行预算分开计时](../../assets/diagrams/ch24/a265-03-queue-and-call-timeouts.png)

图：异步 Dispatcher 等待不计入 callTimeout；用户路径用外层总截止时间统一限制多次调用与重试。

参数由同一接口在不同网络类别下的耗时分位数、用户交互截止时间和服务端服务等级目标得出。分位数描述一组请求中有多少比例不超过该耗时，例如 P95 是 95% 的样本不超过的值；流式下载与短 API 的读取模型不同，共用一组机械常数并不合适。

#### 传输恢复与业务重试

OkHttp 5.4.0 的 `retryOnConnectionFailure` 默认开启，用于从部分连接故障中恢复，例如失效的池连接或可替代连接路径。我们先分清两件事：它恢复的是传输，业务操作要不要重新提交是另一个问题。一次 `Call` 内部发生传输恢复后，应用层拦截器若又执行重试，实际尝试次数可能高于业务代码表面上的计数。`RetryAndFollowUpInterceptor.recover()` 主要按异常类别、请求是否开始发送、`isOneShot()` 与剩余连接路径判断，HTTP 方法是否幂等、服务端会不会重复处理，通常不在这份判断里；可重放的 POST 也可能被传输层重发。所以结果未知的业务写，要先设计好服务端幂等键或状态查询，“库内恢复”并不保证副作用只发生一次。

HTTP 语义提供起点，但服务端契约仍需确认：

- RFC 9110 把 GET、HEAD 等安全方法，以及 PUT、DELETE，定义为幂等方法。幂等描述重复相同请求的预期服务端效果；响应是否相同、服务端是否严格照规范实现，都不在它的保证范围内。
- 对非幂等方法，“尚未收到响应”推不出服务端没有执行；支付、下单、发消息这类 POST 请求，要靠服务端幂等键、状态查询或事务协议兜住。
- 一次性请求体重放起来并不可靠。自定义流式 `RequestBody` 若只能写一次，应实现 `isOneShot()`，把“该内容不可重新生成”明确告诉客户端，避免不安全的重传。
- `Retry-After` 可以是 HTTP 日期或等待秒数。429 和 503 都可能带这个字段。OkHttp 5.4.0 不会替业务定时重试 429；对 503，只有等待值解析为零且上一次响应不是 503 等条件满足时，才可能立即再试。需要等待时由上层调度，若已取消或剩余时间不够，就停止重试。

一个可审计的重试策略至少包含以下字段：

| 字段 | 要回答的问题 |
| --- | --- |
| 失败阶段 | DNS、连接、TLS、写入、响应首部还是响应体失败 |
| 已发送状态 | 请求头或请求体是否可能已到达服务端 |
| 操作语义 | 方法是否幂等，服务端是否支持幂等键 |
| 请求体能力 | 能否重新生成；是否为 `one-shot`（只能写一次）或 `duplex`（请求与响应可同时流动的双工传输） |
| 服务端提示 | 是否有合法的 `Retry-After` |
| 总预算 | 已尝试多少次，还剩多少调用时间 |
| 网络变化 | 默认网络是否已变化，旧连接路径是否仍适用 |
| 取消状态 | 页面、任务或用户是否已取消 |

重试间隔可以按指数逐次增大，并在每次间隔中加入随机偏移，避免大量客户端同时重试。起始间隔、上限和次数要来自业务恢复目标、服务端容量与整次截止时间；对所有接口都安全的一组毫秒值，并不存在。

<!-- gracker-diagram: a265-10-retry-admission -->
![重试先核对语义、请求体和剩余预算](../../assets/diagrams/ch24/a265-10-retry-admission.png)

图：多层重试共享同一逻辑操作预算；可重放请求体只是必要条件之一，业务副作用是否幂等要另行确认。

#### 网络状态与端点结果

默认网络为空时，应用可以显示离线提示，但切网回调与请求执行之间仍有时序差。网络带 `VALIDATED`，业务域名也可能故障；没有 `VALIDATED`，局域网端点仍可能可达。所以我们要把请求结果、端点健康和 `NetworkCapabilities` 分别记录。

回到开头那笔超时的订单。如果请求可能已经送达，先用原操作标识查询结果。已创建就展示原订单；结果仍未知时，只有服务端支持按同一个幂等键去重、请求体可重放且时间允许，才考虑重发。换了网络，订单还是同一笔。

弱网体验还要数据策略配合：列表可展示带新鲜度标记的缓存，图片可按资源版本选择较小变体，上传可持久化进度并支持断点，非必要模块可以延迟请求。缓存控制与离线写入见 [24.3 数据缓存与离线优先架构](03-data-cache-offline-first.md)。

Android 的网络调用要放在后台线程执行。AOSP 的 `StrictMode` 在启用网络检测和对应终止策略时，会由 `onNetwork()` 抛出 `NetworkOnMainThreadException`；UI 线程等待后台 `Future`、锁或 `runBlocking` 不一定触发同一异常，却照样卡住输入与绘制，排查时要同时检查线程等待关系。

#### 流量归因的统计范围

归因我们先看 UID 级计数。`TrafficStats.getUidRxBytes()` 与 `getUidTxBytes()` 返回当前 UID 自开机以来、跨所有网络接口累计的网络层字节，适合做前后差值与粗粒度异常发现。要注意统计会合并同一 UID 的多个进程，这组数字说的是整个 UID，直接当成当前进程的用量会算错；在 Android 7.0（API 24）及以上，应用只能查询调用方自身 UID 的这两个计数。

单请求、单域名或后台移动网络的字节，要另找数据源：这两个接口给不出，设备重启后归零，不支持时返回 `UNSUPPORTED`。VPN 转发和 CLAT（把应用的 IPv4 流量转换到仅 IPv6 网络的兼容机制）也可能改变计数的范围，结算和安全审计要用别的数据源。历史用量走 `NetworkStatsManager`，并遵守权限与用户授权；`setThreadStatsTag()` 只是添加归因标签，限流、取消和后台约束仍要应用自己实现。

网络方案上线时，我们至少比较逻辑操作的 P50、P95、P99 和超时率。再看每个操作产生的调用数、连接尝试数与总字节，缓存直接或条件命中率，切网或页面退出后的遗留请求，以及后台移动流量和任务完成时效。平均耗时下降而 P99、重试次数或后台字节上升，还谈不上优化有效。

### 账号、安全与资源隔离

复用连接本身不会复制上一条请求的 `Cookie` 或 `Authorization`，但 `newBuilder()` 默认继承原客户端的 `CookieJar`、认证器和拦截器。OkHttp 默认不保存 Cookie；一旦配置了 `CookieJar`，`BridgeInterceptor` 就会按请求 URL 取出匹配的 Cookie。匿名请求即使没手写 `Cookie`，也可能带上登录态。排查时先检查这些对象和缓存是否按账号隔离，换个连接池是退不出登录的。

按请求认证的普通 HTTP 业务可以共享兼容连接。认证绑定在连接上、客户端证书不同或必须走指定网络时，要单独检查连接池的共享范围。核对 DNS、代理、TLS 套接字工厂、主机名校验器和证书固定策略，尤其不要把普通 `socketFactory` 当成连接池的隔离条件。任何情况下都要保留证书链和主机名校验。

是否使用独立连接池，可按以下条件判断：

- 是否需要独立释放资源或独立进程生命周期。
- 大传输是否经过实测持续影响交互请求，且只隔离 Dispatcher 仍不足。
- 代理、套接字创建器或连接安全策略是否存在不可共享的要求。
- 独立连接池带来的额外建连、TLS 和内存成本是否可接受。

按业务团队各建一个客户端，对网络层没有实际意义，还会让拦截器、认证、缓存和指标配置产生多份版本。客户端应按传输与安全策略管理，而不是按模块目录管理。

### Wi-Fi 选网的应用侧观测

默认网络由 Android 连接服务按请求能力、网络评分、用户选择、验证状态和设备配置决定，我们拿一个 RSSI（接收信号强度，通常以 dBm 表示）阈值是复现不了系统结果的。相关源码链路见 [24.8 Wi-Fi 评分、网络选择与连接切换性能](08-wifi-connectivity-selection.md)。

应用侧应记录：

- 默认 `Network` 身份与变化序号。
- 传输类型、`VALIDATED`、`NOT_METERED`、VPN 和登录门户等取值种类有限的信号；限制取值种类可以控制指标维度数量，避免监控系统负担失控。
- Dispatcher 排队、DNS、每次连接尝试、TLS、请求写入、响应首部等待与读取、响应体读取。网络栈另有 TTFB 时，单列并注明起点。
- 使用的协议、连接是否复用、缓存命中与失败阶段。

应用侧记录上面这些信号，系统侧再结合 `bugreport`（Android 诊断信息包）、`dumpsys connectivity` 与 `dumpsys wifi`（分别导出连接服务和 Wi-Fi 服务状态的命令）、Perfetto 系统追踪和 `logcat` 系统日志，把选网过程还原出来。应用指标里的“Wi-Fi”只说明传输类型，计费、互联网可达性和信号质量要看对应的字段。

### 工程检查清单

- 是否共享基准 `OkHttpClient`，并明确哪些派生客户端共享连接池。
- 同步 `execute()` 是否由调用方限流，是否错误地把 Dispatcher 参数当成同步限额。
- 是否关闭每个响应体，并测试取消、异常和提前返回路径。
- `EventListener` 是否允许事件缺席、重复和交错，回调中是否避免阻塞工作。
- HTTPDNS 是否保留原主机名、TTL、多地址、网络身份和引导解析策略。
- HTTPDNS 对 Private DNS、VPN、企业分流和隐私承诺的影响是否经过评审。
- 网络状态是否来自回调参数，是否避免把 `VALIDATED` 当作业务端点前置条件。
- 页面取消是否直接作用于所持有的 `Call`，共享请求是否保护其他订阅者。
- 可延迟工作、用户发起的长传输和前台服务是否按平台规则选择。
- 重试是否同时检查失败阶段、幂等语义、请求体能力、服务端提示和总截止时间。
- 大传输是否根据 `NOT_METERED` 与用户意图决策，而不是只看 Wi-Fi 传输类型。
- 是否用 `MockWebServer` 等测试工具覆盖断连、慢响应体、TLS 失败、重定向和重试，并在设备上覆盖 VPN、Private DNS、IPv6、切网与登录门户。

### 架构与容灾小结

回到整体：我们把网络层拆成连接、解析、调度和容错四类独立责任，再让每次逻辑操作统一约束调用数、连接尝试、字节和总截止时间。系统网络能力只提供动态背景；恢复策略仍要结合失败阶段、请求体是否可重放、服务端幂等协议和用户取消状态。

### 相邻专题边界

- [24.6 HTTP/2、HTTP/3、gRPC 与 ECH](06-http2-http3-grpc-ech.md)：HTTP/2、HTTP/3、gRPC 与协议协商。
- [24.3 数据缓存与离线优先架构](03-data-cache-offline-first.md)：HTTP 缓存、多级缓存、新鲜度、离线队列与冲突处理。
- [24.8 Wi-Fi 评分、网络选择与连接切换性能](08-wifi-connectivity-selection.md)：系统评分、默认网络与切换。
- [24.9 低带宽、流媒体与本地网络适配](09-low-bandwidth-streaming-local-network.md)：局域网能力与 Android 17 的访问限制。

### 架构与连接部分的源码依据

#### 当前平台与客户端依据

- [AOSP `android-17.0.0_r1` NetworkCapabilities](https://android.googlesource.com/platform/packages/modules/Connectivity/+/android-17.0.0_r1/framework/src/android/net/NetworkCapabilities.java)
- [AOSP `android-17.0.0_r1` ConnectivityManager 与 NetworkCallback](https://android.googlesource.com/platform/packages/modules/Connectivity/+/android-17.0.0_r1/framework/src/android/net/ConnectivityManager.java)
- [AOSP `android-17.0.0_r1` DnsResolver](https://android.googlesource.com/platform/packages/modules/Connectivity/+/android-17.0.0_r1/framework/src/android/net/DnsResolver.java)
- [AOSP `android-17.0.0_r1` StrictMode](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/StrictMode.java)
- [Android DNS Resolver Mainline 模块](https://source.android.com/docs/core/ota/modular-system/dns-resolver)
- [Android 读取网络状态指南](https://developer.android.com/develop/connectivity/network-ops/reading-network-state)
- [Android 后台数据传输选择指南](https://developer.android.com/develop/background-work/background-tasks/data-transfer-options)
- [Android User-Initiated Data Transfer Job](https://developer.android.com/develop/background-work/background-tasks/uidt)
- [Android WorkManager 长运行 Worker](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/long-running)
- [OkHttp 5.4.0 变更记录](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/CHANGELOG.md)
- [OkHttp 5.4.0 OkHttpClient](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/OkHttpClient.kt)
- [OkHttp 5.4.0 Dispatcher](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dispatcher.kt)
- [OkHttp 5.4.0 Dns](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dns.kt)
- [OkHttp 5.4.0 EventListener](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt)
- [OkHttp 5.4.0 ResponseBody](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/ResponseBody.kt)
- [OkHttp 5.4.0 RequestBody](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/RequestBody.kt)
- [OkHttp 5.4.0 RealConnection](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealConnection.kt)

#### 保留的旧版本源码锚点

- [OkHttp 5.3.0 RealConnection](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealConnection.kt)
- [OkHttp 5.3.0 OkHttpClient](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/OkHttpClient.kt)
- [OkHttp 5.3.0 Dispatcher](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dispatcher.kt)
- [OkHttp 5.3.0 Dns](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dns.kt)
- [OkHttp 5.3.0 EventListener](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt)
- [OkHttp 5.3.0 ResponseBody](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/ResponseBody.kt)
- [OkHttp 5.3.0 RequestBody](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/RequestBody.kt)

#### HTTP 规范

- [RFC 9110：HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [RFC 6585：Additional HTTP Status Codes](https://www.rfc-editor.org/rfc/rfc6585.html)
- [RFC 7233：Range Requests（旧版范围请求规范）](https://www.rfc-editor.org/rfc/rfc7233.html)


## 网络性能基线、故障实验与发布门禁

系统网络状态确定后，应用传输层还要处理域名解析、连接建立、协议回退和网络切换，重试要始终受幂等性和总截止时间约束。这一部分我们接着讨论样本设计、对照实验和发布阻断规则。

### 基线范围

谈基线之前，我们先约定它指什么：性能基线是一组可重复测量、可与后续版本比较的数据分布，记录中要写清用户路径、应用与系统版本、网络状态、缓存与连接方式，以及成功和失败的计数规则。缺了这些条件的“平均耗时”，说明不了新版本有没有退化。

协议与解析分别在 24.6（HTTP/2、HTTP/3 与 QUIC）和 24.7（HTTPDNS 接入）展开。这里讨论怎样用这些数据判断一次改动能否发布。比如成功请求的 P95 降了，但更多请求提前失败，用户等到结果的机会反而少了。只给耗时设阈值，就会放过这样的回归。

### 三类基线各自回答一个问题

工程中我们至少保留三类基线。它们的环境和用途不同，数据合并后算出的分位值说明不了问题。

| 基线 | 环境 | 回答的问题 | 适合自动阻断的指标 |
| --- | --- | --- | --- |
| 确定性基线 | 本地测试服务、固定响应、受控故障代理 | 客户端排队、读写、解码、取消和重试语义是否退化 | 操作耗时、调用数、尝试数、字节数、功能不变量 |
| 设备实验室基线 | 固定真机、系统版本、接入点、服务端，并人为控制带宽、延迟和丢包 | DNS、建连、协议、切网与功耗改动是否符合预期 | 分阶段分布、成功率、协议使用率、恢复时间、能耗 |
| 线上基线 | 真实地区、运营商、设备与服务端版本 | 改动对用户路径和慢请求有什么影响 | 页面完成、请求成功、P50/P95/P99、后台流量、业务正确性与资源上限 |

P50、P95、P99 分别表示 50%、95%、99% 的样本不超过该值；P95/P99 描述分布尾部的慢请求，常称“尾延迟”。三类基线里，确定性基线可以进入 CI（持续集成）随每次提交执行。公共互联网和生产 CDN 受调度、拥塞、证书、服务端发布与时间段影响，适合定时实验和分阶段发布验证，当不了每次提交的单一阻断条件。分阶段发布是先让少量用户用上候选版本，观察指标后再逐步扩大范围，也常称“灰度发布”。


基线对象也应从用户路径开始。“首页可交互”这样的路径可能包含配置、列表、图片和本地解码，单个 API 变快，页面未必跟着变快。每条关键路径都要定义：

- 开始事件与完成事件。
- 必须成功的请求、允许使用旧缓存的请求和可延后请求。
- 用户等待截止时间与取消条件。
- 允许的网络调用数、连接尝试数和总字节。
- 服务端写操作的幂等与结果查询方式，例如重复请求不会创建两笔订单。

### 请求阶段拆分使用同一份指标字典

基线字段我们沿用前文的请求时间线。一个“逻辑操作”——用户或业务发起的一次目标，例如刷新首页——可能触发多次网络库调用；一次网络库调用又可能因多地址连接、重试或重定向，产生多次连接尝试和 HTTP 交换。报告至少保留这四个层级，把内部恢复和用户请求分开数，才不会把前者误算成后者。

| 阶段 | 起止边界 | 缺失时如何解释 | 不能混入的时间 |
| --- | --- | --- | --- |
| 业务队列 | 用户动作到调用网络层 | 无队列也要记录零或明确缺失原因 | OkHttp `Dispatcher` 等待 |
| OkHttp 调度队列 | `dispatcherQueueStart` 到 `dispatcherQueueEnd` | 同步调用或直接放行时没有这对事件 | 放行后等待执行线程的时间、DNS、代理选择、缓存查找 |
| 缓存路径 | 缓存判定到命中，或转入网络 | 未配置缓存与缓存未命中要分开 | 响应解码与业务缓存 |
| DNS | 解析开始到结果或错误 | 复用连接时通常没有 DNS | 地址建连和 Fast Fallback 等待 |
| 建连尝试（connect） | 每次 `connectStart` 到 `connectEnd` 或 `connectFailed` | 复用连接时没有新建连 | OkHttp HTTPS 的成功区间包含 TLS 子区间，不可再与 TLS 时长直接相加 |
| TLS | 握手开始到验证结束 | 明文、复用连接或库未暴露时为空 | 服务端应用处理 |
| 上传 | 请求头发送开始到请求体完成 | 无请求体时以请求头发送完成为界 | 排队和响应等待 |
| OkHttp 响应首部等待与读取 | 同一交换内从 `requestBodyEnd`（无请求体用 `requestHeadersEnd`）到 `responseHeadersEnd` | 直接命中缓存时无网络交换；双工、提前响应等单列 | 其他交换和响应体下载；不能当作 TTFB |
| 响应体消费 | 响应体开始到读取完成或关闭 | 提前关闭要记录取消或截断 | 可能包含内联解压与消费方等待，需额外埋点才能拆分 |
| 本地消费 | 字节可用到业务消费完成 | 后台预取可能没有界面事件 | 网络等待 |

阶段值允许为空，但要连同原因一起记录：阶段未发生、请求提前失败，还是所用网络栈没有暴露数据。复用连接时缺失的 DNS、connect、TLS 就留空，填成零会把它写成“瞬间完成”；只有实际计时起止相同，才可按接口契约解释为未阻塞或零观测间隔。

另有两处重叠要留意：OkHttp HTTPS 的 connect 包含 TLS 子区间，流式响应体读取也可能与解压、本地消费重叠，所以各段相加之前，先确认它们的起止互不重叠。聚合前，按缓存路径、连接复用、协议、成功/失败和取消分别统计。

<!-- gracker-diagram: a265-12-missing-and-overlapping-stages -->
![未发生、不可观测与重叠阶段区别表达](../../assets/diagrams/ch24/a265-12-missing-and-overlapping-stages.png)

图：保留缺失原因；分段只有在起止互不重叠时才可相加，响应头事件作为代理指标须写明定义。

#### 用结构化键约束样本

我们用下面的 Kotlin 数据结构给实验记录建立最小约束：它不发请求，只规定哪些环境字段必须随样本保存。

```kotlin
enum class RequestPathState {
    NETWORK_NEW_CONNECTION,
    NETWORK_REUSED_CONNECTION,
    CACHE_HIT,
    CACHE_REVALIDATED,
    MIXED,
    UNKNOWN,
}

enum class OperationOutcome {
    SUCCEEDED,
    FAILED,
    CANCELED,
    DEADLINE_EXCEEDED,
}

data class NetworkBaselineKey(
    val platformApi: Int,
    val platformBuildId: String,
    val appVersionCode: Long,
    val networkStackName: String,
    val networkStackVersion: String,
    val networkStackConfigId: String,
    val scenarioId: String,
    val requestPathState: RequestPathState,
    val networkSessionId: Long?,
    val transports: Set<Int>,
    val validated: Boolean?,
    val metered: Boolean?,
)

data class NetworkBaselineSample(
    val key: NetworkBaselineKey,
    val operationElapsedNanos: Long,
    val outcome: OperationOutcome,
    val negotiatedProtocol: String?,
    val sentBytes: Long?,
    val receivedBytes: Long?,
    val networkCallCount: Int,
    val connectionAttemptCount: Int,
)
```

字段怎么填，我们按样本的实际情况来。`networkSessionId` 是进程内为每个新观察到的 `Network` 分配的临时编号，系统网络句柄本身不上传；还没收到能力回调就失败时，未知字段留空，计费状态也别写成 `false`。请求路径这一项按实际走过的路来标：同一次操作走了多条路径就标 `MIXED`，判断不了时标 `UNKNOWN`。切网前后的网络编号、能力和协议另外记到各次尝试上，汇总时我们逐条看各次尝试，不随便选一条代表整次操作。

实验室里可以保存完整系统构建号；线上数据则按预先定义的版本或设备类别分组，属性组合一旦过细，就可能形成可识别单台设备的指纹。这种把连续或高种类数据归入有限类别的做法常称“分桶”。

`scenarioId`、网络栈配置编号和传输集合必须来自白名单，账号、URL、IP 和文档名一律排除在外。

分位值只在 `NetworkBaselineKey` 相同、或分析者明确选择的维度内计算；系统版本、网络栈提供程序、缓存路径或计费状态不同的样本直接混合，环境构成变化会被误判成代码回归。

### DNS 与地址选择的基线怎么建

解析这一段，我们先看系统提供的查询入口。Android 10 / API 29 起，应用可以通过 `DnsResolver` 异步查询域名。指定 `Network` 后，[`DnsResolver.query()`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/DnsResolver.java#453) 用这条网络的内部编号发起系统解析。它和应用自行向 HTTPDNS 服务请求地址是两条路径。

[`DnsResolver.getInstance()`](https://developer.android.com/reference/android/net/DnsResolver#getInstance()) 在 API 37 已弃用。新构造器 `DnsResolver(Context, Looper)` 从 API 37 或 S 扩展 22 起可用，未提供该构造器的旧设备仍用 `getInstance()`。这里的 `Looper` 用于监听 DNS 应答，传 `null` 时使用主线程的 Looper；查询回调交给 `query()` 的 `Executor` 执行。测回调耗时时，要把执行器排队也考虑进去。

每种解析方案单独建组：

| 解析路径 | 固定条件 | 必须记录 | 不能由结果推断 |
| --- | --- | --- | --- |
| 系统 DNS | Android `Network`、Private DNS 状态、网络会话 | 是否执行查询、耗时、结果数量、错误类别 | 具体递归解析器的完整内部耗时 |
| HTTPDNS | 服务版本、缓存版本、系统 DNS 回退策略 | 本地命中、过期、请求结果、回退原因 | 返回地址一定可连接或证书一定匹配 |
| 应用内 DoH | DoH 提供方、引导地址、连接复用状态 | 引导方式、查询耗时、HTTP 状态、回退 | Android 系统 DNS 的行为 |
| 平台 Private DNS | 系统设置与 `LinkProperties` 快照 | `isPrivateDnsActive()`、是否指定服务器名、网络会话 | 某次查询实际使用的服务器或各服务器的验证结果 |

DoH（DNS over HTTPS）把 DNS 查询装入 HTTPS 请求；Android 的 Private DNS 则是用户或管理员配置的平台级加密 DNS。`LinkProperties` 提供某条网络的链路属性快照，包括 DNS 服务器等配置。

“冷 DNS”通常指没有可用解析缓存的首次查询。应用能清理自己的 HTTPDNS 缓存，系统解析缓存通常既独占不了、也清理不干净；控制系统缓存做不到时，报告就写“新应用客户端、无应用缓存”，别写成“系统冷解析”。

OkHttp 5.4.0 默认启用 Fast Fallback。读 [`FastFallbackExchangeFinder.find()`](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/FastFallbackExchangeFinder.kt#L51-L104) 时要看两个条件：还有 TCP 建连在进行时，按 250 ms 的间隔错峰启动候选；如果在途尝试都失败了，有下一条路径就可以立即试，不必等满 250 ms。TCP 先连上的路径继续做 TLS 等后续工作，其他在途尝试被取消并推迟。后续步骤失败时，仍可能改走别的路径。

记录候选数、地址族、尝试顺序、重叠区间和最终采用的路径。把竞速落败后主动取消的尝试与真实连接故障分开，否则可能把较慢的地址族误判为不可用。线上不保存原始 IP，可用地址族、匿名化边缘节点编号和服务端返回的区域标记分组。

TTL 规定 DNS 记录可以缓存多久，到期只影响后续解析：已经复用的连接不会随之自动失效，清空连接池也模拟不了普通的 TTL 刷新。HTTPDNS 与 OkHttp 同步接口的衔接见 24.7。

### 连接复用与队头阻塞的分路径测试

队头阻塞指排在前面的数据丢失或处理变慢时，后续数据也被迫等待。做连接复用实验时，我们至少建立四种请求路径：

| 路径 | 实验准备 | 验证目标 |
| --- | --- | --- |
| 新连接 | 无可复用连接，明确 DNS 缓存条件 | 解析、地址选择、connect、TLS 和首个交换 |
| 复用空闲连接 | 同一网络、代理、地址与安全配置，前一请求已完成 | 连接池命中与省去握手后的收益 |
| 多路复用并发 | 同一 HTTP/2 或 HTTP/3 连接发出多请求 | 流数量、优先级、丢包时的尾延迟与大响应干扰 |
| HTTP 缓存 | 分别制造直接命中、条件请求和未命中 | 缓存语义、线上字节与本地读取成本 |

注意，我们新建一个客户端时，网络状态未必都已清空：系统 DNS、TLS 会话状态、Cronet 磁盘数据、服务器 QUIC 信息和 CDN 边缘状态都可能保留。报告要列出清理了哪些状态、保留了哪些状态。

HTTP/1.1 的并发通常依赖多条连接。HTTP/2 让多个请求在一条 TCP 连接上交错传输，但 TCP 按序交付字节，前面缺了一段，后面已经到达的其他流的数据也可能交不到应用手里。HTTP/3 使用 QUIC，各条流分别按序交付。丢一个包时，携带在这个包里的多条流都可能等重传，其他流仍可继续。即便如此，同一路径上的流还要共享拥塞窗口和带宽，大响应仍可能拖慢小请求。


连接合并指多个主机在证书、DNS、代理、地址和网络库规则都允许时，共用同一条 HTTP/2 连接；实验里要单独标记这一情况。主机数替换不了连接数，单看连接复用率也证明不了页面更快。

### Cronet、OkHttp、HttpEngine 与 Mars 的可比性

选型实验里，我们要记录实际实现，“Cronet 组”“OkHttp 组”这种过宽标签说明不了问题：`CronetProvider` 决定 Cronet 引擎由哪个实现提供，同一个 API 可能落到原生引擎，也可能落到功能较少的 Java 回退实现。Mars 是微信开源的长连接网络组件，消息确认与重连模型不同于一次 HTTP 请求，也要单独定义指标。

| 网络栈 | 基线必须固定 | 可用观测 | 主要边界 |
| --- | --- | --- | --- |
| OkHttp 5.4.0 | 精确版本、拦截器顺序、`Dispatcher`、连接池、DNS、协议列表 | `EventListener`、`Response.protocol`、应用事件 | 标准公开配置没有 HTTP/3；事件可因复用、重试和重定向而缺失或重复 |
| Cronet 库 | Maven 版本、实际 `CronetProvider`、引擎版本、缓存目录和配置 | `RequestFinishedInfo.Metrics`、`UrlResponseInfo`、网络质量估计、NetLog | Java 回退实现与原生实现不等价；NetLog 只用于受控诊断 |
| 平台 `HttpEngine` | API/SDK 扩展版本、模块版本、缓存与 QUIC/Brotli 配置 | `UrlResponseInfo` 的协议、接收字节、缓存标记和应用记录的回调时间 | 基础 API 从 API 34 或 S 扩展 7 起可用；`android-17.0.0_r1` 的公开签名没有 `FinishedRequestTimings`，不能据此填写 DNS、建连和 TLS 分段 |
| Mars 或自有长连接 | 仓库提交、协议版本、心跳、连接复用、加密与重连策略 | 团队定义的消息确认、积压、重连和字节指标 | 指标需和 HTTP 请求分开，不能用库名称代替具体实现 |

Cronet 的 `RequestFinishedInfo.Metrics` 可以提供请求、DNS、连接、TLS、发送和响应等时间。`getSocketReused()` 为真时，DNS、连接和 TLS 时间为空。`getMetrics()` 把重定向链的 TTFB 定义为从最初发起请求到最终响应首部，和前面按单次交换计算的 OkHttp 首部耗时起止点不同，两者要分开看。接收字节还有一处容易读错，见下文「数据体积与传输成本的两个轴」。

NetLog 会记录所有活跃 Cronet 引擎的事件。开启 `logAll` 还可能写入 Cookie、凭据和传输内容，只有用户同意且日志不公开时才考虑用于受控诊断。日常统计用 `UrlRequest.Builder.addRequestAnnotation()` 标记请求类型，从固定集合里取值，不放 URL、用户 ID 或其他个人信息。

要用 Cronet 的网络质量估计器，先在构建引擎时调用 `enableNetworkQualityEstimator(true)`。未启用就注册 RTT 监听器，或调用 `getHttpRttMs()`、`getTransportRttMs()`、`getDownstreamThroughputKbps()`，按 [CronetEngine 的接口约定](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/CronetEngine) 会抛异常。启用后暂时没有估计值，这三个查询才用 `CONNECTION_METRIC_UNKNOWN` 表示未知。接入时要区分「没启用」和「启用了但还没有估计值」。

RTT（往返时延）样本可能来自 TCP、QUIC 或 URL 请求层，下行吞吐估计反映网络栈观察到的传输速率。要看某条请求的 DNS、TTFB 或下载耗时，还得看请求自身的计时。

跨网络栈比较时，业务拦截器、缓存、压缩、Cookie、代理、证书验证、线程执行器和响应读取方式必须一致。若同时从 OkHttp 切到 Cronet 并启用 HTTP/3，结果就同时包含实现变化与协议变化，差异来自哪个变量说不清——统计实验把这种情况称为“混杂”。

### HTTP/3、QUIC 与网络切换的实验设计

QUIC 是主要运行在用户空间、以 UDP 为承载的传输协议，HTTP/3 构建在 QUIC 之上。我们要单独观察协议影响时，优先在同一个 Cronet 或 `HttpEngine` 实现中只改变 QUIC 开关，其余配置保持一致。实验组还要按以下状态分开：

- 首次连接、已有 QUIC 服务器信息、具备可用会话状态。
- HTTP/3 成功、主动禁用、UDP 不可达后回到 HTTP/2 或 HTTP/1.1。
- 直接响应、重定向、HTTP 缓存命中和条件请求。
- 请求前切网、上传期间切网、等待响应时切网、下载期间切网。

每次切网实验记录旧、新 `Network` 的临时编号和能力快照、切换发生时的请求阶段、已发送与已接收字节、最终协议、是否重新建连、业务层是否重复提交。QUIC 允许连接在地址变化后继续使用，不过主动迁移要等握手确认之后。迁移还受对端的 `disable_active_migration` 参数、路径验证和客户端实现限制。代理、VPN 和 NAT（网络地址转换）都会影响观测结果。只看到切网后请求成功，分不清是连接迁移还是重新建连。

UDP 阻断测试必须保留从首次 QUIC 尝试到 HTTP 回退完成的总耗时；只比较成功的 HTTP/3 与成功的 HTTP/2，协议探测失败造成的慢请求就漏掉了。服务端同时记录 ALPN（Application-Layer Protocol Negotiation，TLS 握手中的应用协议协商）、QUIC 版本、连接 ID 迁移、重试令牌和错误分类，协议以这些记录为准，客户端不要从端口或 URL 反推。

<!-- gracker-diagram: a265-14-quic-fallback-experiment -->
![协议实验固定实现并计入失败回退](../../assets/diagrams/ch24/a265-14-quic-fallback-experiment.png)

图：同时换库与协议，差异就归不到单一变量；最终协议用网络栈结果或受控服务端记录确认。

0-RTT 允许在恢复 TLS/QUIC 会话时提前发送应用数据，可能省去一次往返等待。早期数据有重放风险，要单独建组。没有额外的安全依据时，只能考虑安全方法；PUT、DELETE 虽然幂等，却不是安全方法。客户端和服务端还要验证重复到达时的业务效果。收到 `425 Too Early` 后若重试，这条请求不再带早期数据。

QUIC 状态机位于用户空间网络栈，也就是普通进程可实现的协议层；UDP 套接字、IP、路由、队列和驱动归 Android common kernel（Android 通用内核）负责。内核源码以 `android17-6.18-2026-06_r6` 为准，UDP 发送路径可从 [`net/ipv4/udp.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/net/ipv4/udp.c) 继续检查。内核 UDP 统计说的是套接字层面的事，要看 HTTP/3 的请求结果，还得回到应用层指标。

### 弱网故障测试的不变量

故障注入指测试环境主动制造 DNS 超时、断网、截断响应等异常，用来验证“不重复提交、按时取消、资源能关闭”这类在故障下仍必须成立的条件——这些条件称为不变量。每种故障我们都要写出客户端允许做什么、禁止做什么。

| 故障 | 要验证的行为 | 主要风险 |
| --- | --- | --- |
| DNS 超时、无答案、NXDOMAIN | 错误分类、系统 DNS 或缓存回退、总截止时间 | 多层解析同时重试 |
| 单个地址超时或拒绝连接 | Fast Fallback、失败隔离、尝试上限 | 并行连接过多 |
| 证书链或主机名错误 | 立即失败并保留安全错误 | 被错误归类为可重试弱网 |
| 上传后连接断开 | 结果未知、幂等查询或恢复 | 重复下单、支付或发消息 |
| 429、503 与 `Retry-After` | 尊重服务端等待要求和逻辑操作截止时间 | 客户端请求风暴 |
| 响应头慢、响应体截断 | 分别记录首部和响应体耗时，校验内容完整性并关闭资源 | 只看响应码就判定成功 |
| 网络切换、VPN 变化 | 取消或恢复符合幂等规则 | 全量清池与集中重建 |
| 页面退出与任务取消 | 取消无人订阅的调用，关闭迟到的响应，不再更新已退出的页面 | 遗留下载和无效解码 |

DNS 这一行先分清结果：NXDOMAIN 表示域名不存在，NODATA 表示域名存在但没有所查类型的记录，查询超时则根本没有拿到答案。若采集点只拿到 `UnknownHostException`，没有 DNS 响应码，它属于哪一类还判断不了，NXDOMAIN 要以响应码为准。计算总等待时间时，网络库内部恢复、业务重试、图片库重试和 WorkManager 退避都要算进同一个逻辑操作。

熔断器在某类请求连续失败达到阈值后暂时拒绝新请求，等待后再用少量探测判断服务是否恢复。熔断范围通常限定到具体服务、路由或接入点，并限制探测并发；对全站共用一个状态，局部故障可能就此扩大成整站不可用。切换到备用域名或 IP 时，仍须核对证书、SNI、Host、Cookie、鉴权和服务端反滥用规则。如果只换了连接用的 IP，URL 中的域名没变，TLS 握手时仍应通过 SNI 指明原主机名。

### 数据体积与传输成本的两个轴

序列化格式决定业务数据怎样表示，内容编码决定表示结果怎样压缩。这是两个可以独立改变的变量，我们先比较 JSON、Protocol Buffers 等表示在相同字段集合下的大小和解析成本，再比较 gzip、Brotli、Zstandard 等内容编码在相同输入上的网络传输字节与 CPU 成本。

| 变量 | 需要固定 | 需要测量 | 兼容边界 |
| --- | --- | --- | --- |
| JSON 字段集合 | 业务语义、空值与默认值策略 | 未压缩字节、解析 CPU、对象分配 | 服务端与旧客户端字段兼容 |
| Protocol Buffers | 消息结构（schema）、未知字段、默认值与版本 | 编码字节、序列化/反序列化 CPU | 结构演进和调试工具 |
| gzip | 压缩级别、服务端实现、响应类型 | 线上字节、压缩与解压 CPU | 客户端透明解压后的字段口径 |
| Brotli | 质量等级、静态或动态响应、网络栈开关 | 线上字节、首包与 CPU | HttpEngine 默认关闭 Brotli，实际配置要入样本 |
| Zstandard | 客户端/服务端支持、内容协商、可选字典版本 | 传输字节、CPU、内存和失败回退 | 先确认网络栈支持 `zstd`；RFC 9659 §3 要求 HTTP 编码端所需窗口不超过 8 MB，解码端须支持到 8 MB |
| 压缩字典 | 字典 ID、版本、分阶段发布与回滚 | 命中率、字节、解码失败 | 客户端与服务端必须同时拥有兼容字典 |

这里的 schema 是消息字段、类型和编号的结构定义，决定 Protocol Buffers 如何编码与兼容演进。压缩字典则保存一组常见字节序列，编码端和解码端必须使用兼容版本。请求字段裁剪、分页和差量更新通常能先减少无用数据，再考虑是否更换压缩算法。基线因此要同时记录业务实际使用的字节和网络传输字节，防止“压缩率提高”掩盖响应仍包含大量首屏不用的字段。

Cronet 有两个同名的 `getReceivedByteCount()`，统计时要把类名也记下来：

- [`UrlResponseInfo`](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/UrlResponseInfo) 给出解压前网络接收字节数的下限，含重定向的首部和数据，不保证计入 IP、TCP/UDP、TLS 和代理等全部开销。传输中数值还会变化，等请求结束再取最终值。
- [`RequestFinishedInfo.Metrics`](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/RequestFinishedInfo.Metrics) 的方法注释写明不含先前重定向的字节，未采集时可为 `null`；外层 `getMetrics()` 的概述却说接收字节包含整条重定向链。两处说明不一致。要比较这项指标，先固定提供程序和版本，分别请求直达地址和带已知大小重定向响应的地址，逐次对照两个返回值与服务端记录。确认前分列保存，不要相加或互相填补。

OkHttp 事件字节、响应体长度和 `TrafficStats` 的 UID 差值也要分开。比如同一 UID 下还有后台上传，前后两次读数之差里就混着后台上传的字节。


序列化和解压 CPU 用 Microbenchmark 在固定输入上重复测量单段代码；端到端页面用 Macrobenchmark 启动应用并测量完整用户流程。两者都应配合本地固定响应：远程网络波动会混入 CPU 微基准，真实互联网请求就别放进循环测试。

### 验证与回归测试

#### A/B 实验的环境控制

做 A/B 时，我们把样本分成基线组 A 与候选组 B，尽量只改变待验证的一个变量。同一轮实验至少固定：

- 物理设备、Android 版本、系统构建和相关 Mainline 模块状态。Mainline 是可通过 Google Play 系统更新独立于整机 OTA 升级的系统模块机制。
- 发布型 APK、编译状态、代码压缩配置和应用数据准备方式。
- 网络接入点、代理/整形配置、计费与验证能力、VPN 和 Private DNS 状态。
- 网络栈版本、提供程序、缓存目录、协议开关和连接预热方式。
- 服务端版本、响应内容、缓存指令、边缘节点与证书配置。
- 实验顺序、并发背景任务、充电与温度条件。

Android 官方性能指南要求使用接近发布版本的构建，并在同一设备与系统版本上做 A/B。Debug 构建、调试器、持续抓包和详细 NetLog 都会增加开销，只用于定位，不进入正式基线。

为降低时间漂移，可以在同一设备上交错运行基线组与候选组，并随机化用例顺序。网络切换、DNS 缓存、CDN 状态等跨用例状态仍需显式重置或记录；“重新启动应用”不是完整清理方案。

#### 总样本构成

我们建议报告顺序固定为：

1. 样本数、成功、失败、取消和截止时间超限。
2. 每个逻辑操作的网络调用数、连接尝试数和总字节。
3. 成功样本的 P50、P95、P99 与置信区间。置信区间表示根据当前样本推断总体指标时的不确定范围。
4. 按缓存路径、协议、网络能力、地区、运营商、设备和版本分组。
5. 页面完成、业务正确性、后台流量和功耗限制。

只对成功样本计算延迟会产生幸存者偏差：失败样本被排除后，留下的成功请求代表不了全部请求；候选方案若更早失败，成功请求反而可能看起来更快。成功率和延迟必须并列展示，失败请求也要保留失败阶段与已消耗时间。

<!-- gracker-diagram: a265-16-release-gate-denominators -->
![发布判断先看全样本构成再看成功延迟](../../assets/diagrams/ch24/a265-16-release-gate-denominators.png)

图：更早失败会让成功样本看似更快；分母、结果构成、尾延迟与资源成本共同评估。

回归阈值来自用户体验目标、历史波动、样本量和实验成本。固定的通用毫秒阈值盖不住首页 API、媒体、长连接和后台同步之间的差别。自动阻断配置应保存基线版本、适用场景、统计窗口和阈值来源；基线也别一直指向“上一轮结果”，否则连续小幅退化会被逐次接受。

#### 工具各看一层

我们按工具逐个对照：每种工具适合观察什么，又回答不了哪些问题。

| 工具 | 适合观察 | 不适合回答 |
| --- | --- | --- |
| OkHttp `EventListener` | 调度、DNS、连接、TLS、交换、缓存和重试决策 | Cronet、WebView 或自有套接字流量 |
| Cronet 完成信息与网络质量估计 | Cronet 请求时间、字节、协议与网络状态样本 | 平台外部网络栈或业务页面完成 |
| `NetworkCapabilities` / `LinkProperties` | 网络会话、能力、传输集合、路由与 DNS 配置 | 端到端实测速率；带宽字段只估算设备到接入网络这一段 |
| `TrafficStats` | 当前 UID 跨接口的粗粒度累计字节 | 单请求、单域名、后台移动流量或协议开销 |
| Perfetto 与应用 Trace | 线程调度、CPU、Binder、GC 和本地处理时间关系 | 完整 DNS、TLS、HTTP/3 语义 |
| 服务端追踪记录 | 接入层排队、上游耗时、响应字节与限流 | 客户端队列、无线网络和本地解码 |
| Macrobenchmark | 带固定数据源的用户路径完成与系统 Trace | 把不受控公共互联网结果用作稳定的协议阻断条件 |

Play Console 的 Android vitals 可用来观察后台移动网络用量。排查耗电时注意，Battery Historian 已不再积极维护，优先用系统追踪、Macrobenchmark 的功耗指标或 Power Profiler。实验室确认协议收益后，仍要分阶段发布，并为失败率、P99、重试数、后台字节、服务端 CPU 和业务成功率分别设置停止条件。

### 扩展：Android 10 到 Android 17 的网络基线变化

Android 版本和可独立更新的 Mainline 模块都会改变实验环境，因此同一应用版本也可能出现不同结果。

| 平台节点 | 与基线相关的变化 | 记录要求 |
| --- | --- | --- |
| Android 10 / API 29 | `DnsResolver` 成为公开异步 API；DNS Resolver 以 `com.android.resolv` APEX 交付 | 系统构建、解析路径、Private DNS 和模块状态 |
| Android 14 / API 34 | 平台加入 `HttpEngine`，也标注为 Android S 扩展 7 | API/扩展版本、HttpEngine 配置与实现版本 |
| Android 17 / API 37 | 面向 API 37 的应用默认启用 CT；平台为 TLS 连接提供 ECH 配置 | `targetSdk`、安全配置、网络库 ECH 支持和系统构建 |

APEX 是 Android 用于封装和独立更新底层系统组件的文件格式；我们的实验记录里，模块版本和整机版本都要有。`NetworkCapabilities.getLinkDownstreamBandwidthKbps()` 与上行对应接口只表示系统估计的首跳传输带宽，也就是设备到接入网络这一段，服务器到应用的端到端吞吐要另看实测。Wi-Fi、蜂窝、VPN 和卫星等传输类型同样回答不了计费、延迟或可用带宽的问题。源码定义可在 [`NetworkCapabilities.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/NetworkCapabilities.java) 中核对。

IPv6 同样不单独判定快慢：IPv6-only 表示接入网络只提供 IPv6，NAT64 会把 IPv6 客户端流量转换到 IPv4 服务端，它们与双栈地址顺序、代理、运营商、边缘节点和服务端路由共同决定请求结果。基线用连接尝试与端到端结果回答问题，不按地址族预判快慢。

### 扩展：安全策略与基线条件

证书透明度（CT）用于核验证书是否按要求记入公开日志。Android 16 / API 36 支持应用主动开启 CT；在 Android 17 上，面向 API 37 的应用默认开启，也可以全局或按域名退出。实验还要记录实际信任锚：域名配置包含用户证书库或应用内置证书时，默认不做 CT 验证，除非显式开启。未单独配置的 `localhost` 默认也不强制 CT。本地测试通过了，公网证书还要单独验证。

Android 17 加入了 ECH（Encrypted Client Hello）支持，用来加密 TLS ClientHello 中的 SNI。这里要区分平台默认策略和显式配置。按 `android-17.0.0_r1` 的 [`defaultDomainEncryptionMode()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/NetworkSecurityConfig/platform/src/android/security/net/config/NetworkSecurityConfig.java#245)，目标版本对应的兼容变更和功能开关都开启时，默认策略是 `opportunistic`，否则是 `disabled`。[前者在服务端不支持时不使用 GREASE](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/NetworkSecurityConfig/platform/src/android/security/NetworkSecurityPolicy.java#148)；显式设为 `enabled` 时，没有可用的 ECH 配置也可以发送模拟 ECH 的 GREASE 扩展。

在 API 37 上，可以用 `NetworkSecurityPolicy.getInstance().getDomainEncryptionMode(hostname)` 查看应用对这个主机的策略。网络库必须接入 ECH，服务端也必须支持。看到 GREASE，SNI 未必已加密；`targetSdk`（应用的目标 API 版本）和配置文件也只能作参考。要确认某次请求是否用了 ECH，查网络栈公开的结果或受控服务端记录。详细机制见 24.6。

性能实验里，握手失败不靠信任所有证书、放宽主机名校验或回退到明文来消除。`TrustManager` 校验服务端证书链；直接用 `SSLSocket` 时，还要单独校验预期主机名。调用 `HostnameVerifier.verify()` 要检查返回值，抛没抛异常说明不了校验结果。测试代理需要解密 HTTPS 时，只在测试构建中配置调试 CA（证书颁发机构），把经过代理和直接连接的样本分开。


Android 官方文档不建议普通应用做证书固定。网络安全配置里的公钥固定要求可信证书链中至少有一个公钥匹配预设值。若评估后仍采用，应准备多个备用公钥，至少一个由自己控制，并设置足够短的有效期。过期后固定规则不再生效。轮换演练要覆盖旧版客户端，毕竟客户端连不上服务端时，远程配置也未必送得达。

TLS 会话恢复与 0-RTT 在基线里要分成两个字段：0-RTT 有重放风险，只允许经过服务端确认的可重放操作；测试还要验证早期数据被拒绝后的重发语义。

### 扩展：系统源码查询入口

应用观察到 DNS 慢、切网或连接失败时，我们按职责查源码：

| 层级 | Android 17 源码位置 | 能回答的问题 |
| --- | --- | --- |
| 应用 DNS API | [`DnsResolver.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/DnsResolver.java) | 查询如何绑定 `Network`、取消和回调 |
| 网络能力模型 | [`NetworkCapabilities.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/NetworkCapabilities.java) | 验证、计费、受限、传输与设备到接入网络的带宽字段语义 |
| 系统网络选择 | [`ConnectivityService.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/ConnectivityService.java) | 默认网络匹配、能力变化与回调分发 |
| DNS Resolver 模块 | [`packages/modules/DnsResolver`](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/) | 系统存根解析器（stub resolver）、缓存和解析实现 |
| Linux UDP | [`udp.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/net/ipv4/udp.c) | QUIC 所依赖的 UDP 发送、套接字与错误路径 |

存根解析器接收应用的域名查询，再把请求交给递归 DNS 服务并缓存结果。DNS Resolver 从 Android 10 起以 `com.android.resolv` APEX 交付。官方模块说明指出，它由 Android 网络守护进程 `netd` 动态链接，同时直接服务本地 Unix socket `/dev/socket/dnsproxyd`；解析器配置的 Binder 跨进程入口也已移到该模块。Android 17 上，再拿 Android 9 以前“所有解析都由 netd 内部实现”的结构解释问题，就对不上了。

这些源码用于确认平台职责和公开语义。普通应用仍应通过 SDK、网络库和服务端观测定位，不绕过平台路由、权限、证书验证或后台限制。

### 上线前检查清单

- 每条基线都带场景、版本、网络栈配置、网络会话、缓存路径和结果状态。
- 持续集成、设备实验室和线上基线没有混算。
- 无应用 DNS 缓存、无可复用连接、复用连接与缓存命中的准备条件写清楚。
- 失败、取消和截止时间超限进入分母，不只统计成功请求。
- DNS、建连、TLS 缺失表示阶段未发生或不可观测，不填零。
- 协议来自网络栈公开结果，HTTP/3 失败后的回退时间计入逻辑操作。
- A/B 只改变计划验证的变量；网络栈与协议同时变化时，报告明确写出两个变量都变了，单独归因给其中一个并不成立。
- 弱网用例检查幂等、取消、资源关闭和尝试上限。
- 压缩比较区分 JSON/Protocol Buffers 等数据表示、网络内容编码、解压后字节和 UID 总流量。
- CT、ECH、网络能力和 Mainline 模块状态进入实验记录。
- 发布阻断规则说明阈值来源，并同时检查成功率、P95/P99、字节、功耗与业务正确性。

## 全文小结

回到整章，我们的主线是先把一次用户操作拆成业务排队、网络调用、连接尝试和 HTTP 交换，再分别管理连接复用、解析、调度与失败恢复。网络切换、HTTPDNS、超时和重试的调参，都要放在 `Network` 生命周期、请求幂等性和总截止时间的约束之下。

性能基线则要把确定性测试、设备实验室和线上分布分开，允许未发生的阶段为空，并同时报告成功率、尾延迟、调用数、尝试数和字节。协议、网络栈或安全策略变化必须做单变量对照；弱网不变量和发布停止条件应先于平均耗时收益。

## 参考资料

- [Android 17 / API 37 公开 API 签名](https://android.googlesource.com/platform/prebuilts/sdk/+/refs/tags/android-17.0.0_r1/37.0/public/api/android.txt)
- [读取 Android 网络状态](https://developer.android.com/develop/connectivity/network-ops/reading-network-state)
- [Cronet 功能与接入](https://developer.android.com/develop/connectivity/cronet)
- [Cronet RequestFinishedInfo 源码](https://chromium.googlesource.com/chromium/src/+/lkgr/components/cronet/android/api/src/org/chromium/net/RequestFinishedInfo.java)
- [Cronet 网络质量 RTT](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/NetworkQualityRttListener)
- [Android 网络安全配置](https://developer.android.com/privacy-and-security/security-config)
- [Android 网络协议安全与证书固定建议](https://developer.android.com/privacy-and-security/security-ssl)
- [Android vitals：后台移动网络使用过多](https://developer.android.com/topic/performance/vitals/bg-network-usage)
- [Android 17 行为变化](https://developer.android.com/about/versions/17/behavior-changes-17)
- [Android API：`HttpEngine`](https://developer.android.com/reference/android/net/http/HttpEngine)
- [Android API：`HttpEngine.Builder`](https://developer.android.com/reference/android/net/http/HttpEngine.Builder)
- [Android 文档选择器与持久授权](https://developer.android.com/training/data-storage/shared/documents-files)
- [OkHttp 5.4.0 源码：Fast Fallback](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/FastFallbackExchangeFinder.kt)
- [OkHttp 5.4.0 源码：传输恢复与后续请求](https://github.com/lysine-dev/okhttp/blob/parent-5.4.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/RetryAndFollowUpInterceptor.kt)
- [HTTP 早期数据：RFC 8470](https://www.rfc-editor.org/rfc/rfc8470.txt)
- [Android DNS Resolver 模块](https://source.android.com/docs/core/ota/modular-system/dns-resolver)
- [Android 应用性能测量](https://developer.android.com/topic/performance/measuring-performance)
- [Android Benchmark 概览](https://developer.android.com/topic/performance/benchmarking/benchmarking-overview)
- [TrafficStats API](https://developer.android.com/reference/android/net/TrafficStats)
- [Zstandard Content-Encoding：RFC 9659](https://www.rfc-editor.org/rfc/rfc9659.html)
- [QUIC 传输与流：RFC 9000](https://www.rfc-editor.org/rfc/rfc9000.html)
- [HTTP/3：RFC 9114](https://www.rfc-editor.org/rfc/rfc9114.html)
