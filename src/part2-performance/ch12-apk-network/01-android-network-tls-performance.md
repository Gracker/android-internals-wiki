---
title: Android 网络与 TLS 性能优化
chapter: '12.1'
section: '12.1'
status: finalized
last_rework_at: '2026-12-30T13:40:12+08:00'
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-30'
last_verified_against: AOSP android-17.0.0_r1；Android 公开 API 与 CT 政策；OkHttp 5.3.0 提交 0960b47ec28a02e893499d2a7e53bf462a62875e 及 Android/JVM 源码包；Play services Cronet 18.0.1 POM 和 cronet-api 72.3626.96 AAR；Chromium 139.0.7258.66 计时实现示例；HTTP、TLS、QUIC 与 ECH RFC
confidence: high
sources:
- type: official
  path: https://developer.android.com/develop/connectivity/network-ops/reading-network-state
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback
- type: official
  path: https://developer.android.com/reference/android/net/NetworkCapabilities
- type: official
  path: https://developer.android.com/develop/connectivity/cronet
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/start
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/CronetEngine.Builder
- type: official
  path: https://developer.android.com/reference/android/net/http/HttpEngine.Builder
- type: official
  path: https://developer.android.com/reference/androidx/tracing/Trace
- type: official
  path: https://developer.android.com/reference/android/telephony/SubscriptionInfo
- type: official
  path: https://developer.android.com/privacy-and-security/local-network-permission
- type: source
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/README.md
- type: source
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/OkHttpClient.kt
- type: source
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/ConnectionPool.kt
- type: source
  path: https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc9113
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc9114
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc9000
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc9001
- type: aosp
  path: packages/modules/Connectivity/framework/src/android/net/ConnectivityManager.java
- type: aosp
  path: packages/modules/Connectivity/framework/src/android/net/NetworkCapabilities.java
- type: aosp
  path: packages/modules/Connectivity/service/src/com/android/server/ConnectivityService.java
- type: aosp
  path: packages/modules/NetworkStack/src/com/android/server/connectivity/NetworkMonitor.java
- type: aosp
  path: frameworks/base/telephony/java/android/telephony/SubscriptionInfo.java
- type: aosp
  path: libcore/luni/src/main/java/libcore/io/BlockGuardOs.java
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17
- type: official
  path: https://developer.android.com/privacy-and-security/security-config
- type: official
  path: https://developer.android.com/privacy-and-security/certificate-transparency-policy
- type: official
  path: https://developer.android.com/about/versions/10/behavior-changes-all#tls-1.3
- type: official
  path: https://developer.android.com/about/versions/15/behavior-changes-15
- type: official
  path: https://developer.android.com/privacy-and-security/security-ssl
- type: official
  path: https://developer.android.com/reference/android/net/ssl/EchConfigMismatchException
- type: official
  path: https://developer.android.com/reference/android/net/LinkProperties
- type: official
  path: https://developer.android.com/reference/android/crypto/hpke/package-summary
- type: official
  path: https://developer.android.com/reference/android/crypto/hpke/Hpke
- type: official
  path: https://developer.android.com/reference/android/crypto/hpke/HpkeSpi
- type: official
  path: https://android.googlesource.com/platform/external/conscrypt/+/android-17.0.0_r1/common/src/main/java/org/conscrypt/SSLParametersImpl.java
- type: official
  path: https://android.googlesource.com/platform/external/conscrypt/+/android-17.0.0_r1/platform/src/main/java/org/conscrypt/Platform.java
- type: official
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/android-17.0.0_r1/PrivateDnsConfiguration.cpp
- type: official
  path: https://www.rfc-editor.org/rfc/rfc8446
- type: official
  path: https://www.rfc-editor.org/rfc/rfc9180
- type: official
  path: https://www.rfc-editor.org/rfc/rfc9849
- type: source
  path: https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/CallServerInterceptor.kt
- type: source
  path: https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/RetryAndFollowUpInterceptor.kt
- type: source
  path: https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealConnection.kt
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/QuicOptions.Builder
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/RequestFinishedInfo.Metrics
- type: official
  path: https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/RequestFinishedInfo
- type: source
  path: https://chromium.googlesource.com/chromium/src/+/refs/tags/139.0.7258.66/components/cronet/android/java/src/org/chromium/net/impl/CronetMetrics.java
- type: official
  path: https://dl.google.com/dl/android/maven2/com/google/android/gms/play-services-cronet/18.0.1/play-services-cronet-18.0.1.pom
- type: official
  path: https://dl.google.com/dl/android/maven2/org/chromium/net/cronet-api/72.3626.96/cronet-api-72.3626.96.aar
- type: aosp
  path: external/conscrypt/nsc/src/android/security/net/config/NetworkSecurityConfig.java
- type: aosp
  path: external/conscrypt/nsc/src/android/security/net/config/XmlConfigSource.java
- type: aosp
  path: external/conscrypt/platform/src/main/java/org/conscrypt/ct/PolicyImpl.java
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc8470
- type: rfc
  path: https://www.rfc-editor.org/rfc/rfc9848
tags:
  - network
  - okhttp
  - http/2
  - http/3
  - quic
  - weak-network
  - network-security
  - tls
related_chapters:
- '12.2'
- '1.22'
- '24.5'
- '24.6'
- '8.1'
- '1.2'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch12-apk-network/03-network-performance-deep.md
- src/part2-performance/ch12-apk-network/01-network-performance.md
- src/part2-performance/ch12-apk-network/02-network-security-tls-performance.md
---

# Android 网络与 TLS（传输层安全） 性能优化

一次接口调用的等待时间，分散在客户端排队、DNS（域名系统） 解析、路由尝试、建连与拥塞控制、加密握手、上传、边缘节点、服务端、响应传输、解析和界面更新里。所以拿到“接口耗时 2 秒”这样一个结果，我们还回答不了“这 2 秒花在哪一段”。

移动网络持续变化，但客户端能控制的始终是请求时机、复用、总期限、缓存、重试和内容降级这几件事。所以优化工作的第一步是把计时方式统一起来，再按协议、请求组织和网络状态选择策略——这也是全篇的展开顺序。

> 版本基线：Android 17 / API 37、AOSP `android-17.0.0_r1`、OkHttp 5.3.0（`parent-5.3.0` 对应提交 `0960b47ec28a02e893499d2a7e53bf462a62875e`）。旧 square 仓库链接现重定向到 lysine-dev。Play services Cronet 18.0.1 只是接入依赖，设备实际加载的网络实现要另行确认。内核、Conscrypt 等模块也可能与源码快照不同。

`netd`（Android 网络管理守护进程） 与 DNS Resolver（解析器） 的内部细节见 12.2，系统选网与 `NetworkAgent` 见 1.22。

## DNS、连接、传输与应用处理

这一节从请求经过的层次说起：先把一次请求的计时拆开，再比较三代 HTTP 协议，然后看请求组织、CDN 与 DNS、弱网策略，最后落到监控和排查清单。

### 应用网络栈和主线程边界

动手之前，我们先看应用用哪个库发请求。OkHttp 自己管理连接池，TCP 通常经 `java.net.Socket`，TLS 默认走平台 JSSE 接口及其 Conscrypt 实现。原生 Cronet 使用 Chromium 网络栈，`HttpEngine`（API 34 或 S Extensions 7 起）则由设备提供实现。排查连接复用和协议协商时，我们要找的是实际管理连接的那一层。

路径不同，HTTP/3 的位置也不同：HTTP/3/QUIC 的状态机跑在 Cronet/HttpEngine 的用户空间 provider（实现提供方） 里，内核只看到 UDP/IP/socket。OkHttp 5.3.0 的内置实现不支持 QUIC/HTTP/3：源码里虽有 `Protocol.HTTP_3` 和 `QUIC` 枚举，枚举本身却不提供相应传输实现。

<!-- gracker-diagram: ch12-01-01-network-stack-layers -->
![Android 应用 HTTP 栈的实现落点](../../assets/diagrams/ch12/ch12-01-01-network-stack-layers.png)

图：先确定由哪个网络实现管理连接、TLS 与协议状态。 内核接口是概念共用层，省略JNI/Binder细节；OkHttp枚举h3只是预留枚举，说明不了内置已有HTTP/3实现。

主线程的网络限制要区分“直接发起网络”与“等待后台网络”两种情况。先看前一种。`Inet6AddressImpl` 在 DNS 缓存检查前调用 `BlockGuard.getThreadPolicy().onNetwork()`，BlockGuard 就靠这类钩子检测线程违规 I/O；`BlockGuardOs` 会在非 UDP 的 connect、超时不为 0 的 poll、recvmsg 等入口触发相应检查。UDP connect 是这里的明确例外，所以主线程“没抛异常”也说明不了网络风险已经排除。JNI 直接 I/O 也可能避开部分 Java 检测。

再看后一种。主线程用 `Future.get()`、`CountDownLatch.await()` 或 `runBlocking` 等后台请求完成，等待本身不会触发 `NetworkOnMainThreadException`，却仍可能造成卡顿甚至 ANR（应用无响应）。如果 `runBlocking` 里的代码直接在主线程做网络 I/O，就要按前一种情况查。


### 一次请求应当怎样计时

普通顺序请求，我们先按下面的概念链路观察。`execute()` 不经过异步 Dispatcher 并发排队；双工、`Expect: 100-continue`、提前响应和升级连接则另行记录交错事件：

```text
enqueue / execute
  → 异步 Dispatcher 排队（execute 不走此队列）
  → 代理选择与 DNS
  → 路由尝试
  → TCP + TLS，或 QUIC + TLS
  → 请求头与请求体
  → 响应头
  → 响应体
  → 反序列化、业务处理与界面更新（流式解析可与读取重叠）
```

缓存命中或连接复用会跳过若干阶段，重定向、认证、路由回退和重试又可能让某些阶段出现多次；双工请求还允许请求体与响应交错。所以监控系统要保存的是事件序列。我们判断某段计时从哪里开始、到哪里结束，看的是它前后的事件；每种事件出现几次，则以实际序列为准。

<!-- gracker-diagram: ch12-01-03-call-event-sequence -->
![Call 事件序列与可跳过、重复的阶段](../../assets/diagrams/ch12/ch12-01-03-call-event-sequence.png)

图：保留实际事件序列，区分缺席、重试和交错。 上方是普通顺序路径；新鲜缓存可跳过网络，连接合并仍可能有DNS，双工与100-continue另记。条长没有时长含义。

#### 需要分开的指标

| 指标 | 建议边界 | 能回答的疑问 |
|---|---|---|
| Call 总耗时 | `callStart` 到 `callEnd` / `callFailed` | 用户发起的单次 `Call` 在网络库内停留多久 |
| Dispatcher 异步排队 | 对应 `dispatcherQueueStart` 到 `dispatcherQueueEnd` | `maxRequests` / `maxRequestsPerHost` 是否造成等待；自定义 Executor 内部排队需另测 |
| DNS | 同一次 `dnsStart` 到 `dnsEnd` | `Dns.lookup()` 花了多久；仅凭时长不能判断是否命中解析缓存。解析失败可能没有 `dnsEnd`，不要补成 0 |
| 建连前置阶段 | HTTPS 的 `connectStart` 到 `secureConnectStart`；明文到 `connectEnd` | 新路由、TCP 及可能的代理 CONNECT 隧道准备，不能一律命名为纯 TCP RTT |
| TLS | `secureConnectStart` 到 `secureConnectEnd` | 加密握手与证书处理消耗多少时间 |
| 请求发送 | `requestHeadersStart` 到 `requestBodyEnd`，无请求体时到 `requestHeadersEnd` | 上传或请求体生产是否缓慢 |
| 响应头等待近似值 | 普通顺序请求发送结束到同一次交换的 `responseHeadersStart`；另记 `responseHeadersEnd` | 前者在库读到头后触发，不是线上首字节。遇到 1xx 或提前响应时不能直接相减 |
| 响应体交付 / 消费 | `responseBodyStart` 到 `responseBodyEnd`，同时保存字节数与关闭方式 | 包含应用读取节奏；空体或提前关闭也可能触发事件，不能等同完整资源下载成功 |
| 内容可用时间 | 业务发起到数据可展示 | 网络、解析、数据库和 UI 的整体结果 |

<!-- gracker-diagram: ed12-01-call-consumption-and-content -->
![Call 终态、响应消费和内容可展示分别计时](../../assets/diagrams/ch12/ed12-01-call-consumption-and-content.png)

图：`execute()` 返回响应时，`Call` 不一定已经结束。应用读得慢，响应体交付也会变慢；提前关闭则可能在下载完成前结束调用。流式解析可以和读取重叠，`callEnd` 与界面可见没有固定的先后顺序。两条轨道只表示依赖关系，双工、`100-continue` 和协议升级要看实际事件序列。

OkHttp 5.3.0 的 `callStart` 在调用 `enqueue()` 或 `execute()` 后触发。表里这对 queue 事件只对应异步 Dispatcher 的资源等待：立即获准执行的调用没有这对事件，同步 `execute()` 也不受它的并发上限约束。至于 HTTP/2 stream 容量、连接分配和自定义 Executor 里的等待，要另行测量，别都算进这对事件。相关约束写在同版本的 [`EventListener.kt`](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt) 中。

#### TTFB 的两种起点

我们常把下面两段都叫 TTFB（Time to First Byte），但它们回答的问题不同。以先收到 302、跟随重定向再收到 200 为例：

- 从 `callStart` 到首个 `responseHeadersStart`，算上了此前的排队、DNS、建连、握手和上传，但只等到了第一跳的响应头。要看用户等了多久才拿到 200 的响应头，就要量到第二跳的 `responseHeadersEnd`。
- 从请求发送结束到 `responseHeadersStart`，要在每次 HTTP 交换内配对。普通顺序请求这样算，排除了前置阶段，仍包含往返、代理、CDN 和服务端等待。要定位慢在哪一侧，还得对照 `Server-Timing`、CDN 缓存状态和服务端 trace（性能跟踪）。

OkHttp 5.3.0 的 [`CallServerInterceptor`](https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/CallServerInterceptor.kt) 在 `readResponseHeaders()` 返回后才触发 `responseHeadersStart`，4.3 之前则是在准备读取时就触发。所以我们拿到的这个时间点，离线上首字节仍有距离；比如 `Expect: 100-continue` 可能让它早于上传结束。一次交换中，库可以继续读过中间响应，直到拿到该次交换的最终响应才触发 `responseHeadersEnd`；中间的 1xx 未必各自带一对回调。

Cronet 这边，[`getMetrics()`](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/RequestFinishedInfo) 把重定向算在内，起点是原始请求，终点看最后一次响应。[`getTtfbMs()`](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/RequestFinishedInfo.Metrics) 的文档写的是到响应头首字节的毫秒数，未采集时为 `null`；`getResponseStart()` 则是收完响应头的时间点。但在 [Chromium 139.0.7258.66 的 `CronetMetrics`](https://chromium.googlesource.com/chromium/src/+/refs/tags/139.0.7258.66/components/cronet/android/java/src/org/chromium/net/impl/CronetMetrics.java) 中，接收各阶段时间戳的构造函数直接用 `responseStartMs - requestStartMs` 计算 TTFB。这只是一个实现示例，设备上实际跑的版本要另行核对。所以跨库比较之前，我们先核对实际实现，再看它把重定向算在哪一段，别把这个数跟 OkHttp 第一跳的等待时间放进同一组。

<!-- gracker-diagram: ch12-01-05-ttfb-endpoints -->
![TTFB 起点、响应事件与中间响应](../../assets/diagrams/ch12/ch12-01-05-ttfb-endpoints.png)

图：给每个响应等待指标写清起点、终点和中间响应规则。 固定5.3.0的responseHeadersStart在库读到头后触发，不是wire首字节；100-continue可早于上传结束。

#### 传输速率怎么算

传输速率适合用在大响应、上传和媒体流上。计算时至少记录：

- 有效载荷字节数与计时起止点；
- 内容编码，例如 gzip、Brotli；
- 是否命中 HTTP cache；
- 应用是否因读取响应过慢产生 backpressure（上游被迫等待的背压）；
- 协议、网络 transport（传输类型）、是否 metered（按流量计费）、是否 roaming（漫游）；
- 中断、续传和重试字节。

`NetworkCapabilities.getLinkDownstreamBandwidthKbps()` 返回的是系统估计的**第一跳 transport 带宽**，也就是设备到所连接网络的链路能力；我们把它当参考信号就好，拿它当实际请求吞吐会有很大偏差。


### HTTP/1.1、HTTP/2 与 HTTP/3

| 能力 | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| 传输 | TCP | TCP | QUIC over UDP（基于 UDP 的 QUIC） |
| 加密 | 可选；Android 业务通常使用 TLS | HTTPS 场景使用 TLS | TLS 1.3 集成在 QUIC 握手中 |
| 同连接并发 | 常规实现中一条连接一次处理一个请求 | 多个 stream（请求流）复用一条连接 | 多个 QUIC stream 复用一条连接 |
| 头部压缩 | 无协议级动态压缩 | HPACK（HTTP/2 头部压缩） | QPACK（HTTP/3 头部压缩） |
| 丢包影响 | 该 TCP 连接等待缺失字节 | 同一 TCP 连接上的 stream 都受传输层顺序约束 | 丢失数据所属 stream 等待重传；共享拥塞控制仍会影响整条连接 |
| 网络迁移 | 通常重建连接 | 通常重建连接 | 协议具备 Connection ID（连接标识）与路径验证能力，能否迁移取决于实现和服务端 |


把三代协议放在一起看，HTTP/2 首先把应用层组织并发时对多条连接的依赖降了下来，靠 multiplexing（多路复用） 和 HPACK 减少重复开销。但 TCP 仍按字节顺序交付，一段数据丢失后，后续字节都要等重传；服务端允许的最大并发 stream、优先级实现和单连接拥塞也会影响最终结果。

HTTP/3 把 HTTP 映射到 QUIC stream，某个请求流的缺失数据不再迫使无依赖的其他请求流等待同一 TCP 字节序列。不过，TCP 这一层的问题解决之后，流与流之间照样会互相等待：QPACK 动态表依赖、关键控制流和连接级流量控制仍可带来跨流等待。再加上连接级拥塞窗口、设备 CPU、服务器调度和 UDP 路径仍是共享资源，存在丢包时 HTTP/3 也不一定更快。

<!-- gracker-diagram: ch12-01-08-loss-and-qpack -->
![HTTP/3 避开 TCP 队头阻塞后的共享约束](../../assets/diagrams/ch12/ch12-01-08-loss-and-qpack.png)

图：丢失数据不再要求独立请求流等待同一 TCP 字节序列，但依赖仍需单独检查。 轨道是机制示意；QUIC共享拥塞/连接流控，QPACK动态表依赖和关键控制流仍可能阻塞多个请求。

#### 0-RTT 早期数据

QUIC 恢复连接时可能发送 TLS early data（握手完成前的早期数据），把一次往返省下来，这个过程称为 0-RTT。它需要已有会话状态、客户端允许、服务端接受并保留相应配置。服务端也可以拒绝 early data，客户端随后按正常握手继续。所以我们按 0-RTT 失败的路径设计功能正确性，把它当成可能落空的一次往返节省。


Early data 可能被重放。同一笔订单即使带了幂等键，也得确认服务端确实会去重。按 [RFC 8470 §4](https://www.rfc-editor.org/rfc/rfc8470#section-4)，没有其他安全依据时，客户端只能考虑 HTTP 语义安全的方法，不得提前发送不安全或安全性未知的方法。支付、发帖和创建订单等写操作默认等握手完成。

拒绝还分两种，我们要分开处理。TLS 层拒绝 early data 时，原先发出的请求按未交付处理；如果仍要执行，就在握手后按实际协商的协议重新发送。若服务端已经返回 [HTTP 425（Too Early）](https://www.rfc-editor.org/rfc/rfc8470#section-5.2)，使用了早期数据的客户端必须重试，且这次不得再用早期数据。业务层先查网络库有没有重发，别再发一份。

在提供 `QuicOptions` 的 Cronet API 中，实验性选项 `QuicOptions.Builder.enableTlsZeroRtt()` 只在启用 QUIC 时有意义。`addAllowedQuicHost()` 限制哪些主机可以使用 QUIC，不控制某条业务请求能否提前发送。下文的 Play services 依赖单独使用时没有这组接口。

#### QUIC 连接迁移的条件

QUIC 靠 Connection ID 在 IP 或端口变化后识别原连接。[RFC 9000 §9](https://www.rfc-editor.org/rfc/rfc9000#section-9) 要求握手确认后才能发起主动迁移，还要遵守对端的迁移限制。客户端换了本地地址，可以先向原来的服务端地址发包。对端接受迁移后，如果还没开始验证新地址，就必须发起路径验证。切换 Wi‑Fi 和蜂窝网络时，provider 配置、服务端支持、NAT（网络地址转换）、VPN 和中间网络都可能影响结果，业务仍要处理取消、重试和幂等。

支持 [`ConnectionMigrationOptions`](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/ConnectionMigrationOptions.Builder) 的 Cronet 实现还可配置非默认网络的使用。握手确认前出错后换网重试，和迁移已有连接是两件事。两者都可能用到计费网络，启用这些实验性选项前，要限制计费流量、迁移次数和驻留时间。配置迁移时不要同时启用 `closeSessionsOnIpChange` 或 `goawaySessionsOnIpChange`。

<!-- gracker-diagram: ch12-01-10-quic-migration -->
![QUIC 切网迁移与业务恢复](../../assets/diagrams/ch12/ch12-01-10-quic-migration.png)

图：路径验证用来确认新路径可达，并不要求验证结束后才能发出第一个包。轨道只示意迁移与业务恢复的关系，不表示实际时长。

#### Android 上怎样使用 HTTP/3

OkHttp 5.3.0 的稳定协议栈覆盖 HTTP/1.1 与 HTTP/2，需要 HTTP/3 时，我们可以评估 Cronet。当前 Android 官方接入使用下面的 Play services 依赖：

```kotlin
dependencies {
    implementation("com.google.android.gms:play-services-cronet:18.0.1")
}
```

这行依赖能用哪些 API？[18.0.1 的 POM](https://dl.google.com/dl/android/maven2/com/google/android/gms/play-services-cronet/18.0.1/play-services-cronet-18.0.1.pom) 引入 `org.chromium.net:cronet-api:72.3626.96`。如果项目没有另外引入或解析到其他版本，这个 AAR 里有 `CronetEngine.Builder.enableQuic()` 和 `addQuicHint()`，没有 `QuicOptions` 和 `ConnectionMigrationOptions`。遇到找不到类，先查 Gradle 最终解析的 `cronet-api`，更新设备上的 Play services 解决不了编译问题。

运行时，先调用 [`CronetProviderInstaller.installProvider(Context)`](https://developers.google.com/android/reference/com/google/android/gms/net/CronetProviderInstaller)，等返回的 `Task` 成功后再用这个 provider 构造 `CronetEngine`。需要用户更新 Play services 和设备不支持该 provider，要分开处理。若另外打包了 `cronet-fallback`，可以显式选择 Java 实现；不要把它当成原生 Cronet 来统计 HTTP/3、连接迁移或性能。

我们再记录 `CronetEngine.getVersionString()`，并从 `UrlResponseInfo.getNegotiatedProtocol()` 看请求实际协商的协议。返回空字符串时单列为协议未确定；单凭它判断不了是否发生了 HTTP/2 回退。按 `addQuicHint()` 的文档，跨会话利用 0-RTT 还需要启用 `HTTP_CACHE_DISK`；有磁盘缓存和提示，也不保证服务端接受早期数据。

一个进程通常只创建一个 `CronetEngine`，多个 engine 避免并发使用同一个 storage directory（存储目录）。若应用打包 native Cronet provider，还要按 [25.10 应用体积分析与优化：DEX、Native SO 与资源](../../part5-app/ch25-power-size/10-apk-r8-resource-optimization.md) 验证 ABI（应用二进制接口）、符号和 16 KB page size（内存页大小） 兼容性；页大小变化对初始化耗时没有通用收益比例。

<!-- gracker-diagram: ch12-01-11-cronet-provider -->
![Cronet provider 安装与运行时能力](../../assets/diagrams/ch12/ch12-01-11-cronet-provider.png)

图：先查编译时能用哪些接口，再确认设备加载了哪个 provider。多个请求复用同一个 engine，按实际协商的协议分组，Java 备用实现单独统计。

#### 协议选择的线上分组

HTTP/3 发布至少要按这些维度分组：

- 协商后的协议，而非客户端“已启用 QUIC”的配置值；
- 首次连接、会话恢复和已有连接复用；
- Wi‑Fi、蜂窝、VPN、漫游与 metered 状态；
- 地区、运营商、CDN POP（边缘节点）和服务端版本；
- P50、P95、P99 延迟（50/95/99 分位数），以及失败率、回退率和重试率；
- 请求大小、响应大小与电量成本。

发布 HTTP/3 要客户端、服务端和网络路径一起就位：服务器正确发布能力，CDN 和防火墙放行相应 UDP 路径，客户端还要保留 HTTP/2 回退。先向少量流量开放；之后若尾部延迟或失败率变差，我们按网络与地区逐组定位，整体平均值在这一步容易掩盖问题。


### 请求组织：复用、并发、合并与预热

协议之外，客户端能直接下手的是请求组织。这一节按连接复用、并发与聚合、预连接预热的顺序展开，它们共同决定一次请求要重复付出多少建连和调度成本。

#### 共享 OkHttpClient

OkHttp 官方建议复用一个 `OkHttpClient`：每个 client 都自带连接池和线程资源，每次请求新建 client 会丢失复用机会，还会留下空闲资源。

下面的代码创建一个共享 client，并从它派生不同超时策略：

```kotlin
data class TimeoutPolicy(
    val callMs: Long,
    val connectMs: Long,
    val readMs: Long,
    val writeMs: Long,
)

val sharedClient = OkHttpClient()

fun clientFor(
    base: OkHttpClient,
    policy: TimeoutPolicy,
): OkHttpClient = base.newBuilder()
    .callTimeout(policy.callMs, TimeUnit.MILLISECONDS)
    .connectTimeout(policy.connectMs, TimeUnit.MILLISECONDS)
    .readTimeout(policy.readMs, TimeUnit.MILLISECONDS)
    .writeTimeout(policy.writeMs, TimeUnit.MILLISECONDS)
    .build()
```


`newBuilder()` 派生的 client 会共享连接池和线程资源。我们可按交互请求、上传、流式读取等类别配置策略；只有代理、信任管理器、证书固定、DNS 或协议要求相互冲突时，才值得认真评估独立 client。

OkHttp 5.3.0 默认最多保留 5 条**空闲**连接 5 分钟——这条默认值只描述空闲连接的回收；这不是总连接数上限或每域名 5 条限制。正在承载 HTTP/2 stream 的连接不算空闲；异步请求还受 Dispatcher 限制，同步 `execute()` 的并发要由应用另控，其余限制来自服务端 stream 配置、socket 与系统资源。所以要判断池子够不够用，我们先统计新建连接率、空闲回收和服务端 keep-alive（保持连接） 策略，再决定是否调整默认数字。


OkHttp 5.3.0 的 `RealConnection.isEligible()` 先看连接是否还能接收新请求，再用 `Address.equalsNonHost()` 比较 DNS、代理及其认证器和选择器、协议列表、连接规格、`sslSocketFactory`、主机名校验器、证书固定器和端口。普通 `socketFactory` 不在这组比较里。同主机通过这些检查就具备复用资格；跨主机还要求 HTTP/2、双方直连且 socket 地址匹配、使用内置主机名校验器、证书覆盖新主机、pin 检查通过，并且连接没有禁止跨主机合并。这条跨主机合并路径只对非代理连接开放。

<!-- gracker-diagram: ch12-01-15-connection-eligibility -->
![连接复用与跨主机合并的筛选](../../assets/diagrams/ch12/ch12-01-15-connection-eligibility.png)

图：先检查连接与Address资格，同主机复用和跨主机合并走不同后续条件。 固定5.3.0概念分支，省略内部对象锁；跨主机需要H2、直连路由相同socket地址、端口/证书/校验器/pin和容量均满足。

OkHttp 5 默认启用 fast fallback（快速回退），并行尝试可用路由以降低 IPv6 / IPv4 连接等待。默认算法交错启动 TCP 尝试，成功后取消/延后落败的 TCP 路由，再对胜者执行 TLS 等后续步骤，并不是所有地址都同时完整握手。这会让 connect 事件重叠；应按路由 attempt 分别保存，重叠耗时直接相加对不上墙钟时间。

<!-- gracker-diagram: ch12-01-16-fast-fallback -->
![Fast fallback 的 TCP 竞速与 TLS 后续](../../assets/diagrams/ch12/ch12-01-16-fast-fallback.png)

图：交错尝试TCP路由，选出胜者后再完成TLS等连接准备。 阶段轨道只示意并行关系；固定算法的250ms只是调度参考间隔，实际连接时间以每次为准，TLS不与所有地址同时竞速。

#### 并行请求与聚合接口的取舍

聚合接口能减少网络往返、重复 header（请求头） 和客户端调度，但也会放大响应体、缓存失效范围和单次失败的影响。反过来，HTTP/2 / HTTP/3 的并行请求允许各数据块独立缓存、独立失败和按优先级展示。

两种组织方式怎么选，我们把几组量摆在一起比较：

- 页面最早可展示时间与全部数据完成时间；
- 每个接口的缓存周期和权限范围；
- 部分失败是否允许展示；
- 聚合服务的超时与下游 fan-out（一次请求扇出为多个下游调用）；
- header、序列化和重复字段占比；
- 取消页面后还有多少无用请求继续执行。

同一页面每次打开都发出相同请求时，缓存或状态复用通常比单纯增加并发更有效。而搜索联想、滚动图片和页面切换，要及时取消过期请求，把 Dispatcher、stream 和带宽资源让给当前可见的内容。


#### 预连接的真实成本

OkHttp 5.3.0 的 `OkHttpClient` 没有公开的 `preconnect()` 方法。用 HEAD 或请求空响应的 GET 预热，仍会产生 DNS、建连、TLS、服务端处理、流量和电量成本。网络切换、不同的 authority（这里指主机和端口）、证书条件、空闲连接回收或服务端关闭连接，都可能让后续请求用不上这条连接。

若冷启动指标证明预热有收益，我们可以设置无副作用、低成本、允许失败的专用 endpoint（服务端接口），并满足这些条件：

- 与后续请求使用同一 authority 和网络栈；
- 不触发鉴权刷新、业务统计、昂贵后端或 WAF（Web Application Firewall）规则；
- 只在很快会使用该域名时执行；
- 不阻塞首屏，也不把失败展示给用户；
- 记录复用命中率、额外字节和电量变化。

DNS 预解析只能节省 resolver（解析器）阶段的时间，省不掉 TCP、TLS 或 QUIC 握手。即使给 Cronet 配了 QUIC hint（提示客户端可尝试用 QUIC 连接指定主机），又有可复用的会话元数据，也得看运行时的协商结果，才知道这次连接有没有用上 QUIC。

<!-- gracker-diagram: ch12-01-18-warmup-costs -->
![预热的复用机会与真实代价](../../assets/diagrams/ch12/ch12-01-18-warmup-costs.png)

图：只有很快需要的同authority、同栈请求才值得验证预热复用收益。 HEAD/GET预热是真实请求，会消耗网络、服务端和电量；DNS预解析只覆盖解析这一步，TCP/TLS仍要另行建立，hint也只是提示，建连结果以运行时为准。

### CDN、DNS 与图片

请求组织之外，CDN、DNS 和图片体量同样影响每一段耗时。这一节看客户端在这三处分别能观察到什么、能改动什么。

#### 客户端如何观察 CDN

CDN 会改变 DNS 答案、边缘节点距离、TLS 会话、协议协商、缓存命中和回源（边缘节点访问源站）路径。客户端可在不泄露敏感信息的前提下记录：

- 业务域名的匿名分组；
- 协议与 IP family；
- CDN 提供的 POP / cache 状态响应头白名单；
- DNS、connect、TLS、响应头等待和传输耗时；
- 响应码、重试、回退和字节数。

单靠客户端的 TTFB，我们很难分清边缘排队、cache miss（缓存未命中） 与源站处理，CDN 日志和服务端 trace ID 要补上这一环；两者都应采用白名单传递，并避免把完整 URL、query（查询参数）、Cookie、Authorization 或用户标识写入 APM（应用性能监控系统）。


#### 自定义 DNS 与系统边界

我们可以通过 OkHttp 的 `Dns` 接口接入 HTTPDNS（通过 HTTP 查询的业务 DNS）或 DoH（DNS over HTTPS，通过 HTTPS 加密传输 DNS 查询和响应）。自定义解析时，要处理 TTL（解析结果有效期）、IPv6、多个地址、负缓存（缓存解析失败结果）、取消、故障回退和缓存隔离。

直连 HTTPS 服务时，解析得到的 IP 用来建连，URL 里仍应保留原域名。OkHttp 默认用这个域名生成 Host，校验证书时也用它核对主机名。TLS 握手中的 SNI（Server Name Indication，服务器名称指示）通常也携带这个主机名。把 URL 里的域名换成裸 IP，再补上 Host 头，恢复不了 TLS 握手和证书校验所用的域名。

<!-- gracker-diagram: ch12-01-21-domain-and-ip -->
![连接地址与 HTTPS 域名身份分开处理](../../assets/diagrams/ch12/ch12-01-21-domain-and-ip.png)

图：解析结果决定连接地址，原始URL域名继续用于HTTP与TLS身份语义。 仅把URL改成裸IP再补Host头，SNI和主机名验证是否保持原样要单独核对；专门设计的IP证书服务须单独处理。

自定义 DNS 前先查当前网络的 [`LinkProperties`](https://developer.android.com/reference/android/net/LinkProperties)。从 API 28 起，`isPrivateDnsActive()` 为 `true` 时，应用不得发送未加密的 DNS 查询。接下来要看 `getPrivateDnsServerName()`：

- 返回指定主机名，表示严格模式。先确认证书对该主机名有效，再把加密查询发给指定服务器。换成另一个 DoH 服务也不符合这个要求。
- 返回 `null`，表示机会模式。此时应把加密查询发给 `getDnsServers()` 列出的服务器。系统解析器会处理这两种情况，自定义解析也要遵循同样的规则。

自定义解析还可能绕开 VPN 或企业分域解析策略，影响局域网域名和门户认证。业务流量走不走 VPN 隧道，则要另查 socket、`Network` 绑定和系统路由。怀疑系统 DNS 慢时，先按网络分组看解析事件，别因为个别超时就全量切换。


#### 图片网络优化

图片请求优化的主要手段，仍是减少无用字节和无用工作：

- 按显示尺寸、密度和裁剪方式请求合适分辨率；
- 列表优先缩略图，进入详情后再请求大图；
- 使用内存与磁盘 cache，服务端提供稳定 cache key（缓存键）、`ETag` 或合理的 `Cache-Control`；
- 页面离开后取消不再可见的请求；
- 根据请求观测和用户设置选择画质，Wi‑Fi / 蜂窝标签只作参考信号；
- 渐进式图片仅在编码格式、解码器和渲染组件均支持时采用。

缩略图和原图要使用可推导或可关联的 cache key，防止列表滚动时重复下载。渐进式传输如果需要多次解码，还会增加 CPU 和内存成本，这时必须同时测量首个可用画面出现时间与完整解码时间。


### 弱网策略：期限、重试、缓存与降级

弱网下的体验，取决于期限、重试、缓存与降级这四件事怎么配置，这一节按这个顺序展开。

#### 各层超时的含义

OkHttp 5.3.0 的默认 connect、read、write timeout 都是 10 秒，默认没有覆盖完整 `Call` 的总 timeout。这几个数字的含义并不相同：

- `callTimeout` 在已开始执行的调用内覆盖 DNS、建连、写入、服务端处理、读取和内部恢复。**固定 5.3.0 的异步超时在 `AsyncCall.run()` 才启动，Dispatcher 和 Executor 此前的排队不计入这段 timeout**；`callStart` 总耗时则包含它们。同步 `execute()` 在执行入口启动 timeout。WebSocket 和双工调用只在初始建立阶段应用此总超时。
- `connectTimeout` 只约束新 TCP socket 的连接阶段，DNS 和完整调用在它之外。
- `readTimeout` 约束 socket 与单次读取操作，覆盖不了整个响应体的时间。
- `writeTimeout` 约束写入操作，上传业务的完整截止时间要另行设定。

超时值应来自接口 SLO（服务目标）、用户等待预算、请求体大小和可恢复方式。交互接口需要从业务发起时计算总期限，并约束排队、重试退避与执行；`callTimeout` 只覆盖其中一段，这条端到端期限要在业务层单独成立。另外，取消也不保证底层同步 DNS 等不可中断阶段立即返回。

请求形态不同，做法也要跟着变：大文件上传更适合分片、进度与断点续传；长连接和流媒体要按心跳或 segment（媒体分段） 设计；后台同步则应使用 WorkManager 的网络约束与重试调度。

把弱网 timeout 一律调大，会延长用户等待并占用并发资源；一律调小，则会放大尾部网络上的失败与重试。每类请求都先记录超时发生在哪一段，我们再据此调整对应的那一项。

<!-- gracker-diagram: ch12-01-23-timeout-and-deadline -->
![业务期限、排队与执行期 callTimeout](../../assets/diagrams/ch12/ch12-01-23-timeout-and-deadline.png)

图：从业务发起计算总期限，分别约束排队、执行和退避。 固定5.3.0异步callTimeout在AsyncCall.run才启动，排队不计入；取消不保证同步DNS立刻返回，长连接初始建立另有范围。

#### 失败分类与重试决策

请求失败可以分成几类：

| 失败位置 | 风险 | 处理方向 |
|---|---|---|
| DNS 或尚未发送请求的连接失败 | 服务端大多尚未收到业务请求 | 允许网络库尝试其他地址或路由，并受总期限限制 |
| TLS 证书、主机名或协议校验失败 | 安全配置或中间网络异常 | 停止盲目重试，保留错误分类 |
| 请求体发送后连接中断 | 客户端不知道服务端是否已经执行 | 查询业务状态，或依赖幂等键去重 |
| HTTP 408、429、503 | 服务端可能允许稍后尝试 | 按接口契约和 `Retry-After` 决定 |
| 其他 4xx | 请求、权限或业务状态通常需要修改 | 按响应语义处理 |
| 响应体中途失败 | 已接收部分数据 | 支持 Range / ETag 的下载可续传，其他请求按业务语义恢复 |


指数退避要加入随机抖动（随机延迟），并受尝试次数、总期限、前后台状态和用户取消约束。服务端给出 `Retry-After`（建议的重试时间） 时优先遵守；恢复网络时，挂起请求要避免同时齐发。

OkHttp 5.3.0 默认开启 `retryOnConnectionFailure`，会尝试从部分路由和连接错误中恢复。一次 `Call` 还可能因重定向、认证或特定响应发出后续请求。例如，满足其他重试条件时，408 没有 `Retry-After` 也可能重试；503 需要明确的零秒延迟，429 没有对应的自动重试分支。`RetryAndFollowUpInterceptor.retryAfter()` 只解析十进制秒数，不会替应用按 HTTP 日期安排定时重试。

业务层另做重试时，分别统计业务尝试次数和每个 `Call` 里的实际请求次数。退避交给请求编排层或 WorkManager 调度，别在 Interceptor（拦截器）里阻塞执行线程。

<!-- gracker-diagram: ed12-01-retry-classification-and-attempts -->
![失败先分类，库内尝试与业务重试分别计数](../../assets/diagrams/ch12/ed12-01-retry-classification-and-attempts.png)

图：上层决定是否再发一个 `Call`，下层记录这个 `Call` 已经尝试过哪些路由、认证和重定向。写请求发出后断链，先查执行结果或确认服务端能去重，再按 `Retry-After` 和剩余期限安排重试。轨道不表示耗时或次数上限。

HTTP 方法的规范语义只是初筛线索：一个声明为 PUT 或 DELETE 的接口，仍可能包含审计、通知或外部系统副作用。支付、订单和发帖等写操作，应由服务端提供幂等键和可查询结果。

#### HTTP cache 与业务离线数据

OkHttp cache 遵守 HTTP 缓存语义。每个磁盘目录只能由一个 `Cache` 实例独占；该实例可由派生 client 共享。目录与容量由拥有者配置，下面函数接收已创建的实例，避免每次调用都对同一目录创建新 cache：

```kotlin
fun withHttpCache(
    base: OkHttpClient,
    sharedCache: Cache,
): OkHttpClient = base.newBuilder()
    .cache(sharedCache)
    .build()
```

<!-- gracker-diagram: ed12-01-shared-client-cache-owner -->
![派生 client 共享连接资源，磁盘 Cache 由唯一 owner 管理](../../assets/diagrams/ch12/ed12-01-shared-client-cache-owner.png)

图：共享资源与磁盘目录所有权合图：固定5.3的newBuilder派生client沿用连接池/Dispatcher，按请求类别配置超时。一个目录只由一个Cache实例独占；派生client可配置同一sharedCache，或继承base已配置实例，并不表示任意独立client自动共享缓存。容量/清理/关闭由owner统一管理，页面只管理自己的Call；共享池不替代完整Address资格、同步并发或服务端stream资源约束。

服务端应正确返回 `Cache-Control`、`ETag`、`Last-Modified` 和 `Vary`。客户端 cache 只保存符合规则的 HTTP 响应；Room、SQLite 或文件层的业务离线数据，要在对应的层里另建。

离线时若产品允许使用已经过期但仍在可接受时限内的 stale 响应，我们可以显式构造只读 cache 请求：

```kotlin
fun offlineRequest(
    url: HttpUrl,
    maxStaleSeconds: Int,
): Request {
    val policy = CacheControl.Builder()
        .onlyIfCached()
        .maxStale(maxStaleSeconds, TimeUnit.SECONDS)
        .build()

    return Request.Builder()
        .url(url)
        .cacheControl(policy)
        .build()
}
```

没有可用缓存策略时，`onlyIfCached()` 返回本地生成的 504，不会自动访问网络。`maxStale` 不会覆盖服务端 `must-revalidate` / `no-cache` 等验证要求；504 本身也区分不了从未缓存、过旧或必须重新验证，需要额外元数据。UI 的“旧数据并刷新中”属于另一次显式网络刷新或业务数据策略，这个只读缓存请求给不了。

<!-- gracker-diagram: ch12-01-27-http-cache-decision -->
![只读缓存、重新验证与本地 504](../../assets/diagrams/ch12/ch12-01-27-http-cache-decision.png)

图：先按HTTP策略判断缓存能否使用，再决定验证或本地失败。 onlyIfCached禁止网络；maxStale不越过must-revalidate/no-cache，单个504分辨不出不存在、过旧或需验证。

#### 弱网降级的依据

弱网降级时，我们可以选择已有缓存、较低分辨率、较小分页、暂停自动播放或延后非交互同步。网络 transport 只是提示：同一 Wi‑Fi 可能经过拥塞链路，蜂窝也可能有良好吞吐。策略输入应结合用户设置、metered、roaming、系统估计和近期请求观测，并设置滞回——为升降级使用不同阈值，避免频繁切换画质。


### 平台提供的策略输入

Android 17（API 37）新增的 `SubscriptionInfo.getStreamingAppMaxDownlinkKbps()` 和 `getStreamingAppMaxUplinkKbps()` 返回运营商为该订阅的流媒体应用分配的速率上限。未知或不适用时返回 `SubscriptionPlan.BITRATE_UNKNOWN`。选初始画质时可以参考这个值，播放中还得测实际吞吐。

连接局域网设备时，TCP 超时也可能是缺少授权。应用运行在 Android 17 且 targetSdk ≥ 37 时，先看系统选择器授予的访问范围能否覆盖目标设备；需要更广泛的局域网访问时，声明并按需申请 `ACCESS_LOCAL_NETWORK` 运行时权限。targetSdk ≤ 36 且持有 `INTERNET` 的应用暂时获得隐式授权，不要提前申请新权限。Android 16 用 `RESTRICT_LOCAL_NETWORK` 和 `NEARBY_WIFI_DEVICES` 做选择性测试的旧指引已弃用。详见[局域网权限迁移说明](https://developer.android.com/privacy-and-security/local-network-permission)和 [1.22 Connectivity 服务、网络选择与回调](../../part1-fundamentals/ch01-architecture/22-connectivity-service.md)。


### 长连接、解析与后台流量

WebSocket 适合高频双向消息，但长连接不会自动省电。固定 ping/pong（心跳请求/响应）、代理或 NAT 空闲超时、网络切换后的重复重连，都可能让蜂窝 radio（无线基带） 频繁保持活跃；低频通知优先复用 FCM（Firebase Cloud Messaging）等系统通道，高频业务则要和服务端共同定义心跳、退避、会话恢复和消息去重。

<!-- gracker-diagram: ch12-01-30-heartbeat-radio -->
![长连接心跳、重连与基带活跃](../../assets/diagrams/ch12/ch12-01-30-heartbeat-radio.png)

图：心跳与反复重连会改变无线活跃窗口，应和服务端共同设计恢复。 轨道仅示意可能阶段；tail依RAT、信号、设备与运营商变化，WebSocket不自动保证省电。

Retrofit 的 suspend adapter（协程适配器） 也不会让协议本身变快。EventListener 已显示网络完成、业务仍迟迟拿不到数据时，我们要继续区分 Converter/JSON 解析、数据库和 UI 映射；协程取消还要确认会传到 `Call.cancel()`。网络、CPU 解析和界面提交分别记录 trace，避免把网络完成后的 CPU 时间计入 TTFB。


日志、遥测和可延迟同步应在应用内合批，交给 WorkManager/JobScheduler 设置网络、电量和充电约束。蜂窝 tail time（请求结束后基带继续活跃的时长）会受设备、RAT（无线接入技术）、信号和运营商配置影响，写死一个固定时长会出错；是否节能要比较唤醒次数、radio 活跃窗口、字节量和任务完成率。

### 监控：EventListener 与 NetworkCallback

前面的策略都要靠数据支撑。这一节我们看客户端的两条观测通道——OkHttp 的 EventListener 与系统的 NetworkCallback——以及怎样用 Perfetto 把网络事件和线程对齐。

#### OkHttp EventListener

需要维护调用内状态时，用 `EventListener.Factory` 为每个 Call 创建独立 listener。事件可来自不同线程，路由事件还能重叠，所以回调须快速返回、不抛异常、不做 I/O，也不重新进入 client。我们的做法是先用非阻塞 offer 写入有容量上限的队列，满时计数丢弃，再由后台消费，避免遥测积压占满内存。

下面的示例记录总耗时与 Dispatcher 排队时间，不采集 URL 或 header：

```kotlin
data class CallMetric(
    val totalMs: Long,
    val queueMs: Long?,
    val failed: Boolean,
)

class CallTimingListener(
    // 必须快速、不阻塞且不抛异常；下面用有界队列的 offer。
    private val emit: (CallMetric) -> Unit,
) : EventListener() {
    private val stateLock = Any()
    private var callStartNs: Long? = null
    private var queueStartNs: Long? = null
    private var queueTotalNs = 0L
    private var queueSeen = false
    private var finished = false

    override fun callStart(call: Call) {
        synchronized(stateLock) { callStartNs = System.nanoTime() }
    }

    override fun dispatcherQueueStart(call: Call, dispatcher: Dispatcher) {
        synchronized(stateLock) {
            queueSeen = true
            queueStartNs = System.nanoTime()
        }
    }

    override fun dispatcherQueueEnd(call: Call, dispatcher: Dispatcher) {
        synchronized(stateLock) {
            queueStartNs?.let { queueTotalNs += System.nanoTime() - it }
            queueStartNs = null
        }
    }

    override fun callEnd(call: Call) = finish(failed = false)

    override fun callFailed(call: Call, ioe: IOException) = finish(failed = true)

    private fun finish(failed: Boolean) {
        val metric = synchronized(stateLock) {
            if (finished) return
            val startNs = callStartNs ?: return
            finished = true
            val endNs = System.nanoTime()
            val activeQueueNs = queueStartNs?.let { endNs - it } ?: 0L
            CallMetric(
                totalMs = TimeUnit.NANOSECONDS.toMillis(endNs - startNs),
                // 观察到的短排队可舍入为 0 ms；没有 queue 事件才是 null。
                queueMs = if (queueSeen) {
                    TimeUnit.NANOSECONDS.toMillis(queueTotalNs + activeQueueNs)
                } else null,
                failed = failed,
            )
        }
        emit(metric)
    }
}

val metricQueue = ArrayBlockingQueue<CallMetric>(1024)
val droppedMetricCount = AtomicLong()
val monitoredClient = OkHttpClient.Builder()
    .eventListenerFactory {
        CallTimingListener { metric ->
            if (!metricQueue.offer(metric)) droppedMetricCount.incrementAndGet()
        }
    }
    .build()
```

<!-- gracker-diagram: ch12-01-32-event-listener-pipeline -->
![每 Call 计时状态与有界遥测队列](../../assets/diagrams/ch12/ch12-01-32-event-listener-pipeline.png)

图：用独立listener维护调用状态，快速入队后由后台批量消费。 事件可跨线程或并行；短排队可舍入0ms，没有事件才为null。队列满时丢弃计数，回调须快速返回，阻塞与抛异常都要避免。

生产监控可以按同样的方式增加 DNS、connect、secure connect、request、response 和 `connectionAcquired`（取得可用连接） span（时间区间）。DNS、connect、请求与响应事件可能因重定向和恢复重复出现，应追加到 attempt 列表；复用已有连接时可没有新 connect/TLS 事件，但跨主机合并仍可能先做 DNS 来核对路由。缓存、复用与重试应靠多事件联合判断，仅凭某个阶段缺席还反推不出唯一原因。

回到上面的示例，还有几处要留意。`callEnd` 包含调用者延迟消费响应体的时间；HTTP 状态错误、提前关闭和业务解析失败，单靠示例的 `failed` 布尔值识别不了。返回的响应体/升级流应按所有权关闭，只调用 `Call.cancel()` 不替代资源关闭。

指标上传要限制基数——控制字段不同取值的数量——并保护隐私。建议记录经过白名单映射的接口模板、协议、状态码、错误类别和时间分段；完整 URL、query、header、请求体、响应体、Cookie 与 token 都要留在网络性能日志之外。

#### 用 Perfetto 对齐网络与线程

Perfetto 不会自动把 OkHttp `Call` 展成 DNS、TLS 和 TTFB。我们可以用 AndroidX Tracing 的异步 slice（时间片段） 标记整个逻辑调用，用唯一 cookie（关联编号） 区分同名并发请求。阶段事件仍由 EventListener 使用单调时钟记录，计时取同一单调时钟的差值，不受墙钟校时影响。`nanoTime()` 的起点是任意值，0 或负数照样可能是真实读数，所以“尚未启动”的状态要另行标记；这些时间点之后再按 Call、route（路由） 和 attempt 关联。trace 名称沿用同一套低基数与隐私约束，不写完整 URL、用户 ID、token 或查询参数。

主线程出现 `nativePollOnce` 通常只说明 Looper 正在等待消息。只有调用栈、线程状态和时间重叠共同指向 `Future.get()`、锁、socket 或协程桥接点时，我们才能判断 UI 在等待网络。网络 slice 与主线程慢区间重叠只能建立相关性，要补足因果依据，还得靠业务 request ID（贯穿两端的同一请求标识） 和同步对象栈。

<!-- gracker-diagram: ch12-01-33-trace-causality -->
![Perfetto 时间相关性与 UI 等待因果](../../assets/diagrams/ch12/ch12-01-33-trace-causality.png)

图：用Call关联号、异步slice和线程侧记录一起判断UI为何等待。 网络slice重叠只说明相关；nativePollOnce常是Looper空闲，单独拿来定性网络卡顿会出错。轨道非真实trace。

#### NetworkCallback 的职责范围

`NetworkCallback` 测不了业务域名的 DNS、TLS 或响应延迟。`INTERNET` 是网络能力声明，`VALIDATED` 是系统对连通性的验证结果。即使两者都有，请求仍可能因路由、证书、CDN 或服务端问题失败。

从 API 26 起，收到 `onAvailable()` 后，等紧接着的 `onCapabilitiesChanged()` 和 `onLinkPropertiesChanged()` 提供对应快照。别在 `onAvailable()` 里同步回查，拿到的状态可能已经变了。计费状态、VPN 和网络切换可用来调整策略；`onBlockedStatusChanged(Network, boolean)` 到 API 29 才提供。相关网络请求和回调共享每 UID 100 个未释放名额，不再使用就注销。配额范围、FullScore（系统选网评分）和 linger（旧网络保留期）见 [1.22 Connectivity 服务、网络选择与回调](../../part1-fundamentals/ch01-architecture/22-connectivity-service.md)。

后台任务若只关心“有网”或“非计费网络”，优先使用 WorkManager/JobScheduler constraint（约束条件）。网络切换后不要统一清空连接池或立即重放全部失败请求；先让网络库处理连接状态，再由业务幂等和退避策略决定恢复。

<!-- gracker-diagram: ed12-01-platform-inputs-and-request-quality -->
![平台状态、速率字段、局域网授权与实际请求质量分开](../../assets/diagrams/ch12/ed12-01-platform-inputs-and-request-quality.png)

图：第一跳带宽是估计值，运营商分配的流媒体速率是上限，`BITRATE_UNKNOWN` 要保留为未知。两者都代替不了实际请求的吞吐。局域网请求超时时，先排除权限或系统选择器的访问范围问题，再查 DNS、TLS 和传输耗时。

### 排查清单

#### 指标

- [ ] 总耗时、排队、DNS、connect、TLS、响应头等待和响应体传输已分开
- [ ] 计时使用单调时钟
- [ ] 重定向、路由回退和重试按 attempt 保存
- [ ] 协议、cache、network、metered 与失败类别进入低基数分组
- [ ] APM 没有记录完整 URL、query、凭证或正文

#### 协议与请求组织

- [ ] OkHttpClient 或 CronetEngine 在进程内复用
- [ ] HTTP/3 指标按协商协议统计，并保留 HTTP/2 回退
- [ ] 0-RTT 只用于可容忍重放的业务
- [ ] 聚合接口与并行请求比较了缓存、部分失败和最早展示时间
- [ ] warmup 有专用 endpoint、命中率和额外流量数据
- [ ] 页面离开后会取消失效请求

#### 弱网

- [ ] 每类接口有总期限和阶段 timeout
- [ ] 重试受幂等、结果未知、`Retry-After`、尝试次数和总期限约束
- [ ] 网络恢复采用抖动，避免请求同步重发
- [ ] HTTP cache 与业务离线数据职责清楚
- [ ] 降级策略结合近期请求观测，带有滞回

#### Android 平台

- [ ] default network callback 在不再使用时注销
- [ ] `INTERNET`、`VALIDATED`、metered、transport 与请求结果没有混用
- [ ] 第一跳带宽估计没有写成实时吞吐
- [ ] Android 17 流媒体 carrier cap（运营商速率上限） 正确处理 `BITRATE_UNKNOWN`
- [ ] target 37 的局域网功能已适配权限或系统 picker


## TLS 握手、证书与安全边界

基础网络路径之上，TLS 又加上了密钥协商、证书验证和会话恢复。一个 HTTPS 请求在发送业务数据前，可能依次经过 DNS 解析、传输层连接、TLS 握手和证书验证；业务数据很少的短请求里，这些准备工作反而可能占据大部分等待时间。所以我们先把“时间花在哪一段”量清楚，再谈优化，而且优化始终以保住验证强度为前提：放宽验证换来的延迟下降只是表面的，耗时也要记到具体阶段名下，别都记成笼统的“TLS”。

后文会反复出现几个缩写：Encrypted Client Hello（ECH）、Certificate Transparency（CT，证书透明度）；它们与明文流量策略、HPKE 的版本差异都按前文基线核对，版本迭代只保留会影响迁移判断的节点。

### 先把一次安全连接分段

RTT（Round-Trip Time）表示报文往返一次的时间。网络制式、无线信号、运营商路由和服务端地域会让 RTT 相差很大，所以我们这里不用固定毫秒数估算握手成本。一次新 HTTPS 连接可按下列阶段记录：

| 阶段 | 常见工作 | 观测重点 |
|:---|:---|:---|
| DNS | A/AAAA 查询，分别获取 IPv4/IPv6 地址；ECH 场景还可能读取 DNS HTTPS 资源记录 | 缓存命中、解析器类型、查询并发 |
| 传输层 | TCP 三次握手；QUIC 则把传输参数协商与 TLS 1.3 握手结合 | 新连接比例、IPv4/IPv6 竞速、丢包 |
| TLS | ClientHello（客户端提出的能力与参数）、密钥协商、证书和 Finished（握手完整性确认）消息 | TLS 版本、完整握手或恢复、ECH |
| 证书验证 | 信任链、主机名、有效期、CT 等检查 | 失败类型、证书链、SCT（签名证书时间戳） |
| HTTP | 发送请求并等待响应头与响应体 | 协议、连接复用、服务端处理 |


HTTP/2 和 HTTP/3 都可以让多个请求复用一条连接，省去新建传输层连接和重新握手的等待。不过，排查时看到 DNS 事件，复用有没有发生还要接着往下看：OkHttp 合并跨主机的 HTTP/2 连接时，可能先解析新域名、核对路由，再检查已有连接的证书和 pin。我们把 `dnsEnd`、`connectionAcquired`、连接标识和新建连接事件放在一起看。

### TLS 1.3 减少了哪些等待

#### 完整握手

我们先看完整握手。在常见的 TLS 1.2 完整握手中，客户端要等收到服务器第一轮握手消息后才能发送密钥交换与 Finished，服务器确认后进入应用数据阶段，所以连接成本通常按两个网络往返理解。TLS 1.3 的常见完整握手则在首个 ClientHello 中发送 key share，客户端在一个 TLS 往返后就可以发送应用数据；这里不含 TCP 建连、HelloRetryRequest 追加往返、重传、排队或业务处理。我们比较的是协议消息路径，直接换算成固定百分比或固定毫秒数并不可靠。

<!-- gracker-diagram: ch12-01-36-tls-full-handshake -->
![TLS 1.2 与 1.3 的常见完整握手等待](../../assets/diagrams/ch12/ch12-01-36-tls-full-handshake.png)

图：比较完整握手中客户端何时能够发送应用数据。 仅常见协议路径：TLS1.2约2个TLS往返、1.3约1个；不含TCP、HRR、丢包或业务处理，固定性能百分比推不出来。

Android 10（API 29）起，平台 TLS 实现默认启用 TLS 1.3。[Android 10 行为变更](https://developer.android.com/about/versions/10/behavior-changes-all#tls-1.3)写明该实现不支持 0-RTT；启用 TLS 1.3 时，`setEnabledCipherSuites()` 也单独关不掉它的加密套件。到了 Android 17，仍要看具体网络库和服务端的协商结果。直接用 `SSLSocket` 时还要注意，默认不会替应用验证主机名；若自行调用 `HostnameVerifier.verify()`，必须检查返回值——没有抛异常，说明不了验证已经通过。

#### 连接复用和会话恢复

连接复用、会话恢复和 0-RTT 这三个概念容易混淆，我们先放在一起对比：

| 机制 | 是否新建传输层连接 | 是否重新进行 TLS 握手 | 适用时机 |
|:---|:---:|:---:|:---|
| HTTP 连接复用 | 否 | 否 | 原连接仍可用 |
| TLS 会话恢复 | 是 | 是，但使用 PSK（预共享密钥）或缓存的 session state（会话状态）缩短协商 | 原连接已关闭，双方仍保留恢复状态 |
| TLS 1.3 0-RTT | 是 | 恢复握手中提前发送 early data（握手确认前的早期数据） | 网络栈、服务端和业务语义均允许 |


连接复用能否命中，取决于池内是否还有可用连接；池容量与 keep-alive 的默认值见前文「共享 OkHttpClient」。要判断复用有没有发生，我们先统计 `connectionAcquired` 回调、新建连接率、域名数量和服务端空闲超时，再调整 `maxIdleConnections` 与 keep-alive。

会话恢复发生在新连接上。客户端持有可用的 session ticket（会话票据），服务端仍可能让这次连接退回完整握手：服务端重启、用于保护票据的 ticket key 轮换、负载均衡把请求转到其他节点，以及票据过期，都可能造成这个结果。要确认恢复是否发生，我们把客户端的 `secureConnectStart`/`secureConnectEnd` 和 TLS 库日志、服务端的 full/resumed handshake（完整/恢复握手） 指标放在一起看。

<!-- gracker-diagram: ch12-01-38-session-ticket-lifetime -->
![会话票据可用性与完整握手回退](../../assets/diagrams/ch12/ch12-01-38-session-ticket-lifetime.png)

图：客户端持有票据与服务端实际接受恢复是两个条件。 过期、重启、密钥轮换或负载均衡可能使恢复不可用；secureConnect时长本身证明不了是否恢复。

#### 0-RTT 与可重放风险

前面说过 early data 可能被重放，这里我们再往前推一步：即使是 GET，请求也可能消费一次性令牌、改变计数器或读取带时序约束的敏感资源，所以只列一份 GET/HEAD 白名单还不够。反过来，给 POST 加一个幂等键之后，它是否有资格发送早期数据，仍要另行确认。服务端能否跨节点识别重复请求、鉴权材料能否提前发送，都要按实际协议约定判断。

<!-- gracker-diagram: ed12-01-zero-rtt-eligibility-and-rejection -->
![0-RTT 先审业务资格，再记录接受或拒绝后的恢复](../../assets/diagrams/ch12/ed12-01-zero-rtt-eligibility-and-rejection.png)

图：只有网络栈和服务端都支持恢复、请求也能承受重放时，才考虑发送早期数据。0-RTT 数据只受 PSK 保护，不具备前向保密性。服务端接受这批数据，并不表示握手已经完成或业务已经成功；拒绝后重发仍要计入总期限。

OkHttp 5.3.0 的稳定公开协议配置没有 HTTP/3 或 TLS early-data 开关。平台 `HttpEngine` 从 API 34 起支持 QUIC hint，S Extensions 7 也提供这项能力。单看提示，判断不出某个请求是否发送了早期数据。Cronet 的实验性开关与编译依赖限制见前文「0-RTT 早期数据」和「Android 上怎样使用 HTTP/3」。启用前应确认以下事项：

- 网络库版本和具体传输协议支持 0-RTT；
- 服务端具备重放（replay）防护，并能区分 early data；
- 请求语义允许重放，鉴权材料也允许在 early data 中发送；
- 指标能区分普通恢复、0-RTT 被接受和 0-RTT 被拒绝后重发。

### 网络安全能力的版本演进

我们先把平台侧的变化按版本列出来，右列是它对迁移的含义：

| 版本 | 已核对的平台变化 | 迁移含义 |
|:---|:---|:---|
| Android 6.0 / API 23 | `android:usesCleartextTraffic` 与 `NetworkSecurityPolicy` 进入平台 | 应用可声明和查询明文策略 |
| Android 7.0 / API 24 | Network Security Configuration（网络安全配置）上线 | 可按域名配置明文、信任锚（证书验证的信任起点）、调试证书和证书固定 |
| Android 9 / API 28 | targetSdk 28 及以上默认不允许明文流量 | 旧应用升级 targetSdk 时要检查 HTTP 端点 |
| Android 10 / API 29 | 平台 TLS 1.3 默认启用；平台 TLS socket 不支持 0-RTT | TLS 版本与 early data 能力要分别判断 |
| Android 15 / API 35 | 新增 `android.crypto.hpke.HpkeSpi`；平台不再允许面向 Android 15 的应用使用 TLS 1.0 和 1.1 | SPI 供安全服务提供者实现；升级 targetSdk 前检查只支持旧版 TLS 的端点 |
| Android 16 / API 36 | 应用可在 Network Security Configuration 中选择启用 CT | 升级 targetSdk 37 前可先做兼容性验证 |
| Android 17 / API 37 | ECH 进入平台网络安全配置；targetSdk 37 及以上默认启用 CT；新增应用层 HPKE API | 同时核对运行系统、targetSdk、网络库和服务端 |

Android 的 Java TLS 路径由 Conscrypt 等安全 provider 实现，底层使用 BoringSSL。模块化更新能让部分实现随 Google Play 系统更新交付，但设备、模块版本和厂商支持存在差异，所以我们写诊断报告时要记下设备 build fingerprint（用于定位系统镜像版本的构建指纹）、provider 名称与版本——一句“Android 17”概括不了这些差异。


### Android 17 的 Encrypted Client Hello（ECH，加密客户端问候）

我们先看普通握手里什么被暴露了。普通 TLS 握手中，ClientHello 会暴露 SNI 等元数据，链路上的观察者通常能从 SNI 读出目标主机名。ECH（RFC 9849）把真实的 SNI 等敏感内容放进加密的 inner ClientHello（承载真实连接参数的内层 ClientHello），外层仍保留路由和兼容协商所需的信息。ECH 协商成功后，完成 TLS 握手的服务端仍能看到内层参数。链路上的观察者即使读不到真实的 SNI，仍可能从 IP、流量形态和 DNS 推断访问目标。

#### 四个生效条件

Android 17 上，应用的 targetSdk 升到 37，没拿到 ECHConfig 时就一定会发 GREASE 吗？[行为变更说明](https://developer.android.com/about/versions/17/behavior-changes-17)和[网络安全配置文档](https://developer.android.com/privacy-and-security/security-config#EncryptedClientHelloSummary)描述的默认行为是 `enabled`。但排查固定版本 `android-17.0.0_r1` 时，还要区分默认策略和显式配置。

在 [r1 的 `NetworkSecurityConfig`](https://android.googlesource.com/platform/external/conscrypt/+/refs/tags/android-17.0.0_r1/nsc/src/android/security/net/config/NetworkSecurityConfig.java) 中，兼容性变更和功能开关都开启时，`defaultDomainEncryptionMode()` 返回 `OPPORTUNISTIC`，否则返回 `DISABLED`。前者在 `SSLParametersImpl` 中对应 `enableGrease=false`。显式写 `<domainEncryption mode="enabled"/>` 才会映射到 `ENABLED`，允许在没有配置时发送 GREASE。要判断某台设备实际走了哪条路径，先查域名策略、Conscrypt 模块版本和连接日志。

<!-- gracker-diagram: ch12-01-42-ech-default-version-difference -->
![ECH 当前文档与固定 r1 默认策略差异](../../assets/diagrams/ch12/ch12-01-42-ech-default-version-difference.png)

图：同样没有 ECHConfig，r1 默认策略走到 `OPPORTUNISTIC` 时不会发 GREASE，显式配置 `enabled` 则允许发送。只看 targetSdk 区分不了这两种情况。

要让 Android 的这项配置在一次连接中真正保护 SNI，还要同时满足：

1. 应用使用的网络库已经接入 Android ECH 能力；
2. DNS 或网络库获得了服务端可用的 ECHConfig，即包含服务端公钥和算法参数的 ECH 配置；
3. 负责终止 TLS、实际完成握手的 CDN、代理或服务节点支持对应配置；
4. 当前连接路径没有绕过平台网络安全策略，例如没有改用完全自管且不读取该策略的网络栈。

<!-- gracker-diagram: ch12-01-41-ech-inner-outer -->
![ECH 配置、内外 ClientHello 与可见信息](../../assets/diagrams/ch12/ch12-01-41-ech-inner-outer.png)

图：可用配置、已接入的库和实际TLS终止点共同完成ECH。 ECH保护路径观察者看到的敏感Hello内容；终止TLS的服务端可解密，目标IP与流量形态仍可见。

官方文档对 `enabled` 的定义很具体：存在 ECHConfig 时要求使用 ECH；没有配置时发送 ECH GREASE——占位扩展，让中间设备习惯 ECH 报文格式，避免其把现有格式写死、阻碍协议升级。`disabled` 既不启用 ECH，也不发送 GREASE。GREASE 只是占位扩展，证明不了真实 SNI 已被 ECH 加密；无可用配置时，“有 ECH 扩展”要单独归类，别统计成 ECH 成功。应用通常无需自行解析和安装 ECHConfig，交给已经调用平台 ECH 能力的网络库处理即可。

在 r1 中，`SSLParametersImpl.getEchOptions()` 按域名策略生成选项。服务端拒绝 ECH 配置时，`Platform.wrapEchRejectedException()` 会把错误包装为 [`EchConfigMismatchException`](https://developer.android.com/reference/android/net/ssl/EchConfigMismatchException)（API 37 或 C Extensions 22 起）。如果由网络库处理重试，排查时重点看它有没有按以下顺序验证：

1. 先取 `getPublicHostname()`。它返回的是要验证的公开主机名；若为 `null`，必须忽略重试配置。
2. 确认证书对这个公开主机名有效。只有启用了 `HTTPS` 端点识别且使用平台默认 `TrustManager` 时，才可以依赖握手已完成这项校验。其他情况下客户端要自行核验。认证或握手失败就报错：这时重试配置弃用，也不要借这个失败去关闭 ECH。
3. 验证通过后再读 `getRetryConfigList()`，结果仍可能为 `null`。有受支持的配置时，按 [RFC 9849 §6.1.6](https://www.rfc-editor.org/rfc/rfc9849#section-6.1.6) 用新的传输连接重试；被拒绝的那条外层连接就此停用，不再承载业务数据。没有可用配置时，网络库也未必会静默回退。

<!-- gracker-diagram: ch12-01-43-ech-grease-and-retry -->
![ECH、GREASE 与配置不匹配后的处理](../../assets/diagrams/ch12/ch12-01-43-ech-grease-and-retry.png)

图：显式启用 ECH 后，没有配置时发出的 GREASE 不保护真实 SNI。服务端拒绝配置时，先验证公开主机名，再决定是否另建连接重试。

#### ECH 性能的分段测量

ECHConfig 常由 DNS HTTPS 资源记录分发——DNS 中携带服务参数的一类记录。查询是否产生额外网络等待，取决于缓存、解析器是否并行查询 A/AAAA 与 HTTPS 记录、加密 DNS 连接是否复用，以及网络库自己的解析流程，所以我们要逐项分开测量，统一写成“ECH 增加一次 DNS RTT”会失真。

ClientHello 加密使用 HPKE。客户端只在新 TLS 握手中执行相关密码运算，已建立连接上的 HTTP 请求不会重复执行。评估时我们把下面几项分开记：

- HTTPS 资源记录的缓存命中和查询时长；
- 有 ECHConfig、仅 GREASE、配置不匹配三类连接；
- 完整握手、会话恢复和连接复用比例；
- 同一设备、同一网络条件下的 CPU 时间与握手墙钟时间，即用户实际等待的经过时间。


### Android 17 的 Certificate Transparency（CT，证书透明度）

再来看证书这一侧。CA（Certificate Authority，证书颁发机构）签名和系统信任链只能证明证书能追溯到受信任根。CT 通过公开日志和 Signed Certificate Timestamp（SCT，签名证书时间戳）留下可供审计的签发记录，用于发现误签或恶意签发。

#### CT 默认值的决定条件

Android 16（API 36）允许应用选择启用 CT。应用运行在 Android 17 且 targetSdk 37 及以上时，平台默认启用 CT；运行在旧系统上的同一 APK 拿不到 Android 17 的平台 CT 验证，targetSdk 低于 37 的应用仅凭“设备是 Android 17”也推断不出默认已开启，判断时要连同 targetSdk 一起看。

Network Security Configuration 的规则还包含一个容易遗漏的分支：

1. 当前配置显式设置 CT `true` 或 `false` 时，采用该值；
2. 否则，当前配置的任一信任锚条目为 `user` 或应用资源证书（如 `@raw/...`）时，关闭该配置的 CT 要求；
3. 否则递归继承上层；没有上层时再根据运行实现、flag 与 targetSdk 兼容性规则取默认值。

私有 PKI 与抓包调试配置常落入第二种情况，但我们判断的单位是域名匹配到的配置，不只是本次证书链最后选了哪张根证书。如果同一个配置同时列出 system 与 user/资源证书，它也可能整体关闭 CT 要求；只有把公网与私网配置正确隔离并验证后，才能说明哪类连接执行 CT。若业务确需让自定义信任锚也执行 CT，应显式配置并验证证书签发流程，公网证书的经验在这里替代不了测试。

<!-- gracker-diagram: ch12-01-45-ct-config-precedence -->
![CT 要求的配置优先级](../../assets/diagrams/ch12/ch12-01-45-ct-config-precedence.png)

图：逐层计算当前匹配配置是否要求CT，包含显式false与自定义锚。 判断单位是配置，不是本次选中的链根；任一user/资源锚可关闭未显式设置的当前配置CT。

#### Android CT Policy 的判定条件

Android CT Policy 会按 SCT 交付方式、证书有效期、日志状态和日志运营者判断，我们先看两种交付方式各自的要求：

| SCT 交付方式 | Android CT Policy 的检查要点 |
|:---|:---|
| 嵌入证书 | 至少 1 个来自检查时 Qualified / Usable / ReadOnly 日志；计数集合可包含检查时 Qualified / Usable / ReadOnly / Retired 的不同日志，有效期≤180天需要2个，>180天需要3个；计数集合至少覆盖2个运营者。Retired 日志的 SCT 还须满足退休时间约束 |
| OCSP stapling（服务端在握手中附带证书状态响应）或 TLS 扩展 | 至少 2 个 SCT 来自检查时合格的不同日志，并覆盖至少 2 个日志运营者 |


两种交付方式只要有一组满足条件即可；两组分别计数，各自不足的 SCT 不跨组相加。按 Android CT Policy，运营者按 SCT 签发时的归属判断；检查日志退休时间时，Android 会参考所提交 SCT 中最早的时间戳。部署证书前应按当时的政策和预发布设备复测。

配置要求 CT，设备也未必正在强制执行。设备没有可用日志表，或日志表时间戳距今超过 70 天时，平台暂停强制执行 CT；证书链和主机名仍须验证。排查离线设备时，要同时查配置和日志表状态。

应用应使用平台提供的 CT 机制。[Android CT 日志表](https://developer.android.com/privacy-and-security/certificate-transparency-policy#log-list)没有稳定 API 或可用性保证。未经 Android CT 团队明确书面许可，不得用这份表在 Android 平台以外的 TLS 客户端强制执行 CT。

<!-- gracker-diagram: ch12-01-46-ct-enforcement-loglist -->
![CT 配置要求与实际强制执行](../../assets/diagrams/ch12/ch12-01-46-ct-enforcement-loglist.png)

图：把配置要求、可用日志表与证书政策检查分开。 当前Android政策：日志表不可用或时间戳超过70天暂停CT强制；基础信任链与主机名校验继续。

CT 检查通常用握手携带的证书、OCSP 响应或 TLS 扩展在本地完成，按“额外一次网络请求”估算会走偏。迁移期间更常见的影响反而是握手直接失败，例如 SCT 缺失、日志状态不满足政策、证书链发送错误；这时客户端要保留异常类型、域名、系统版本和证书摘要，服务端要监控 targetSdk 37 分批放量期间的 TLS 失败率。

### 明文策略、信任锚和证书链

#### 明文默认值

Android 7.0（API 24）起，可以用 Network Security Configuration 按域名管理明文流量和信任锚。配置了它，系统就忽略清单里的 `android:usesCleartextTraffic`。对普通安装应用的远端请求，Android 8.0/8.1 默认允许明文；从 Android 9 起，targetSdk ≥ 28 默认不允许，targetSdk ≤ 27 默认允许。这个策略依赖网络栈配合，排查第三方或原生实现时要看它是否遵守 `NetworkSecurityPolicy`。

Android 17 对未显式配置的 `localhost`、`ip6-localhost` 和回环 IP 地址另有隐式配置：允许明文，不强制 CT 或证书固定，信任锚按配置文档继承自 `<base-config>`。在 r1 的 `XmlConfigSource` 中，这条分支还受 `networkSecurityConfigLocalhost()` 开关控制。局域网里另一台设备的 IP 不属于回环地址。

从 HTTP 迁移时，客户端应直接配置 HTTPS URL。先访问 HTTP 再跟随 301/302 会多一次明文请求、一次服务端响应和一条新的 HTTPS 连接路径，还会在重定向前暴露请求元数据。WebView 的 mixed content（HTTPS 页面加载 HTTP 资源） 策略是另一组配置，不要拿普通 API 客户端的明文策略去推 WebView 行为。


#### 证书链与证书固定

TLS 服务端应发送叶子证书（直接签发给目标域名的证书）和客户端建立信任链所需的中间证书，通常不发送根证书，也不发送无关中间证书。证书数据会进入握手字节数；在带宽低、丢包高的网络上，过大的握手更容易跨越多个传输包并触发重传。判断“过长”要看实际链路字节和兼容性，没有固定的层数标准。

[Android 官方不建议应用使用证书公钥固定](https://developer.android.com/privacy-and-security/security-ssl)。服务端换证或更换 CA 后，旧版本应用可能再也连不上。如果威胁模型确实要求固定公钥，应准备多个备用 pin（公钥摘要），其中至少一个对应自己完全掌控的密钥。设置较短的有效期可以降低旧客户端长期失联的风险，但到期后就不再执行这组 pin 校验。轮换前要演练恢复流程；如果恢复配置只能从已被错误 pin 拦住的入口下载，远端开关也救不回来。想降低耗时，也得保住验证强度：信任所有证书或放宽主机名校验，这两种做法一概排除。


### API 35 与 API 37 的 HPKE 位于不同接口层

Hybrid Public Key Encryption（HPKE，混合公钥加密，RFC 9180）把 KEM（密钥封装机制）、KDF（密钥派生函数） 和 AEAD（带关联数据的认证加密） 组合成标准公钥加密方案。它适合用接收方公钥加密较短的消息或会话材料，但不替代 HTTPS 的身份验证、连接管理和传输协议。

Android 的 API 演进分为两步：

- Android 15 / API 35 新增 `android.crypto.hpke.HpkeSpi`。它是安全 provider 实现 HPKE 引擎的 SPI，供加密服务实现者接入平台；对应用开发者来说它不是日常加密入口。
- Android 17 / API 37 新增 `Hpke`、`Sender`、`Recipient`、`Message` 及参数规范。`Hpke.getInstance()` 用于获取实例，`seal()`/`open()` 是 one-shot（单次调用完成一次加密或解密） 操作；`Sender`/`Recipient` 面向需要在同一上下文中处理多条消息的场景。

当前 Android 文档标明平台 HPKE 只支持 RFC 9180 的 base mode（基本模式）：它用接收方公钥建立加密上下文，发送方身份则不在认证范围内。业务要求发送方认证时，应在协议层增加经过审计的签名或身份绑定设计——“使用接收方公钥加密”本身当不了双向身份认证。

ECH 协议内部也使用 HPKE 加密 inner ClientHello，但应用不需要调用 `android.crypto.hpke.Hpke` 来实现 ECH；自行用应用层 HPKE 包裹 HTTP payload（业务载荷），也得不到 ECH 对 ClientHello 元数据的保护。

<!-- gracker-diagram: ch12-01-50-hpke-api-layers -->
![HPKE 组成、API 层与 ECH 的分工](../../assets/diagrams/ch12/ch12-01-50-hpke-api-layers.png)

图：区分provider SPI、应用加密入口与TLS内部ECH。 Android当前只支持base mode：接收方公钥加密不认证发送方；应用payload加密保护的是业务载荷，覆盖不到ClientHello，也顶替不了HTTPS。

### 加密 DNS 与 ECH 的关系

Android 9 引入 Private DNS 的 DNS over TLS（DoT）设置。AOSP `android-17.0.0_r1` 的 DnsResolver 在 `PrivateDnsConfiguration.cpp` 中配置 DoT 和 DoH。要判断一次查询走哪条路径，我们还得看当前网络的 Private DNS 模式和服务器验证结果。DoT/DoH 保护客户端到解析器之间的 DNS 传输，ECH 保护 TLS ClientHello 中的敏感字段：

- 只有 DoT/DoH：链路上的第三方不易读到 DNS 查询内容，但普通 TLS 握手中的明文 SNI 仍可能暴露目标域名；
- 只有 ECH：ClientHello 的敏感字段被保护，但明文 DNS 仍可能暴露查询；
- 两者均启用：目标 IP、包长、时序和连接频率仍然可见。

DoH 首次查询的成本取决于已有 HTTP/2/HTTP/3 连接、DNS 缓存、连接竞速（并行尝试多个地址或协议）和解析器实现，并不固定增加一个 RTT。应用层自定义 DNS 还可能绕过系统 Private DNS、HTTPS 记录处理，以及网络切换后的缓存和重新解析规则，采用前要评估这些副作用。

<!-- gracker-diagram: ch12-01-51-dns-ech-privacy -->
![加密 DNS 与 ECH 各自保护的范围](../../assets/diagrams/ch12/ch12-01-51-dns-ech-privacy.png)

图：按DNS传输、Hello内容和流量元数据分别说明保护范围。 DoT/DoH只保护客户端到解析器的传输；两者都有仍可见IP、包长和时序，DoH成本不固定增加一次RTT。

### 客户端与服务端的性能证据

#### 客户端事件

OkHttp `EventListener` 可记录 `dnsStart`/`dnsEnd`、`connectStart`、`secureConnectStart`/`secureConnectEnd`、`connectionAcquired`、库读到响应头后触发的 `responseHeadersStart` 和失败回调。这些时间点能回答“时间花在哪一段”；至于会话有没有恢复、ECH 有没有被接受、CT 的某条规则有没有命中，还要靠更多信号。

我们用应用 trace slice 把网络事件与线程、CPU、蜂窝基带和进程状态对齐，再对照平台网络日志和服务端 TLS 指标。调试 Cronet 时要注意，[NetLog](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/CronetEngine) 会收集所有活跃 engine 的事件。`logAll=true` 连 Cookie、凭证和传输的全部字节都会写入，只能在用户同意、日志不会公开的受控场景使用。生产日志不要记录会话密钥、完整证书、鉴权头或用户请求内容。

#### 服务端指标

服务端这边，我们在实际终止 TLS 的节点记录连接指标。能关联到应用版本和灰度发布批次时，再按这些维度分组：

- TLS 版本、cipher suite（加密套件）、ALPN（Application-Layer Protocol Negotiation，应用层协议协商）与完整/恢复握手比例；
- HTTP/2、HTTP/3 连接比例和 0-RTT 接受/拒绝情况；
- ECH 是否被接受；仅凭扩展存在但未解密，区分不了 GREASE 和配置不匹配，重试还要对照客户端记录；
- 证书链版本、SCT 交付方式与 TLS alert（TLS 协议错误通知）；
- 新连接率、连接寿命、空闲超时和负载均衡节点切换。

HTTP 请求已经送达时，我们用双方都记录的 request ID 关联事件。握手在发送 HTTP 请求前就失败时，服务端收不到请求头里的 ID；这时先对照客户端错误、TLS 终止节点的握手日志和时间窗口，对不上同一次请求时，就只比较分布。两端的时钟读数要先做时钟同步或偏差校正再相减；比较分布时固定网络类型、设备组和发布阶段，避免把用户构成变化误判为协议收益。

<!-- gracker-diagram: ed12-01-cdn-protocol-joint-evidence -->
![把客户端、CDN 与服务端三处的记录关联起来再解释性能](../../assets/diagrams/ch12/ed12-01-cdn-protocol-joint-evidence.png)

图：对已送达的请求，用 request ID 对照客户端事件、CDN 节点的缓存与回源记录和服务端 trace。单个 TTFB 拆不出 CDN 和源站各花了多久，`secureConnect` 耗时也证明不了会话恢复、ECH 或 CT 的结果。关联用的 ID 不作为指标分组标签。

#### 排查对照表

| 现象 | 优先核对 | 常见误判 |
|:---|:---|:---|
| 同一域名频繁出现 `secureConnectStart` | 客户端实例是否复用、服务端 keep-alive、网络切换、连接失败 | 直接增大空闲连接上限 |
| 首次请求慢，后续请求正常 | DNS 缓存、新连接、完整 TLS 握手，以及首次访问触发的服务端初始化或缓存未命中 | 把整段都归为证书验证 |
| targetSdk 37 分批发布后 TLS 失败增加 | Android 17 设备占比、CT Policy、SCT 与自定义信任锚 | 关闭全部证书校验 |
| Android 17 上 ECH 连接失败 | 网络库是否接入、HTTPS 记录、ECHConfig 更新；遇到 `EchConfigMismatchException` 先核对公开主机名和证书验证结果 | 未验证就使用重试配置，或假定平台总会静默降级 |
| 开启 DoH 后解析变慢 | DoH 连接复用、缓存、解析器地域、网络切换 | 固定认为多一个 RTT |
| HPKE 解密失败 | suite（算法组合）、info（上下文信息）、AAD（参与认证但不加密的附加数据）、密钥格式和 base mode 边界 | 把 HPKE 当作 TLS 会话 |


## 版本与实现基线

| 版本 | 相关变化 |
|---|---|
| Android 8 / API 26 | 范围下界；`onAvailable()` 后的 capabilities（网络能力）与 link properties（链路属性）callback 顺序得到公开保证 |
| Android 11 / API 30 | 平台改进 5G 场景的带宽估计；返回值仍是第一跳估计 |
| Android 17 / API 37 | `SubscriptionInfo` 增加流媒体分配速率；target 37 的局域网访问受 `ACCESS_LOCAL_NETWORK` 约束 |
| OkHttp 5.3.0 | 客户端锚点；共享 client、fast fallback、EventListener 排队事件与默认 timeout（超时）口径以此版本为准 |
| `play-services-cronet:18.0.1` | 声明依赖 `cronet-api:72.3626.96`；编译时查最终解析版本，运行时查 provider 和协商协议 |


## 与其他部分的关联

- **前文「DNS、连接、传输与应用处理」**：连接池、缓存、HTTP/2、HTTP/3 与 OkHttp 事件决定新连接出现的频率并提供分段指标。
- **§12.2 netd 与 DnsResolver**：系统 DNS、Private DNS、HTTPS 资源记录与每网络解析状态。
- **§1.2 版本演进**：适合核对 targetSdk 与运行系统共同改变行为的案例。


## 参考资料

- [Read network state](https://developer.android.com/develop/connectivity/network-ops/reading-network-state)
- [`ConnectivityManager`](https://developer.android.com/reference/android/net/ConnectivityManager)
- [`ConnectivityManager.NetworkCallback`](https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback)
- [`NetworkCapabilities`](https://developer.android.com/reference/android/net/NetworkCapabilities)
- [OkHttp 5.3.0 README](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/README.md)
- [OkHttp 5.3.0 `OkHttpClient.kt`](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/OkHttpClient.kt)
- [OkHttp 5.3.0 `EventListener.kt`](https://github.com/lysine-dev/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt)
- [Perform network operations using Cronet](https://developer.android.com/develop/connectivity/cronet)
- [Send a simple Cronet request](https://developer.android.com/develop/connectivity/cronet/start)
- [`CronetEngine.Builder`](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/CronetEngine.Builder)
- [`QuicOptions.Builder`](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/QuicOptions.Builder)
- [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113)
- [RFC 9114: HTTP/3](https://www.rfc-editor.org/rfc/rfc9114)
- [RFC 9000: QUIC](https://www.rfc-editor.org/rfc/rfc9000)
- [RFC 9001: Using TLS to Secure QUIC](https://www.rfc-editor.org/rfc/rfc9001)
- [`SubscriptionInfo`](https://developer.android.com/reference/android/telephony/SubscriptionInfo)
- [Android 17 local network permission](https://developer.android.com/privacy-and-security/local-network-permission)

- [Android 17 behavior changes](https://developer.android.com/about/versions/17/behavior-changes-17)：ECH 与 targetSdk 37 的 CT 默认行为。
- [Network Security Configuration](https://developer.android.com/privacy-and-security/security-config)：明文、信任锚、CT、ECH 和证书固定配置。
- [Android Certificate Transparency Policy](https://developer.android.com/privacy-and-security/certificate-transparency-policy)：SCT 数量、日志状态和运营者要求。
- [Android 10 TLS 1.3](https://developer.android.com/about/versions/10/behavior-changes-all#tls-1.3)、[Android 15 行为变更](https://developer.android.com/about/versions/15/behavior-changes-15)：平台 TLS 默认值、0-RTT 限制与旧版 TLS 迁移。
- [Android HPKE package](https://developer.android.com/reference/android/crypto/hpke/package-summary)、[Hpke](https://developer.android.com/reference/android/crypto/hpke/Hpke) 与 [HpkeSpi](https://developer.android.com/reference/android/crypto/hpke/HpkeSpi)：API 35/37 的接口层次与 base mode 限制。
- [AOSP Conscrypt `SSLParametersImpl.java`](https://android.googlesource.com/platform/external/conscrypt/+/android-17.0.0_r1/common/src/main/java/org/conscrypt/SSLParametersImpl.java) 与 [`Platform.java`](https://android.googlesource.com/platform/external/conscrypt/+/android-17.0.0_r1/platform/src/main/java/org/conscrypt/Platform.java)：Android 17 ECH 策略映射与配置不匹配异常。
- [AOSP DnsResolver `PrivateDnsConfiguration.cpp`](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/android-17.0.0_r1/PrivateDnsConfiguration.cpp)：Android 17 DoT/DoH 实现锚点。
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)、[RFC 9180: HPKE](https://www.rfc-editor.org/rfc/rfc9180)、[RFC 9849: ECH](https://www.rfc-editor.org/rfc/rfc9849)。
- [OkHttp 5.3 `ConnectionPool.kt`](https://github.com/square/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/ConnectionPool.kt) 与 [`EventListener.kt`](https://github.com/square/okhttp/blob/parent-5.3.0/okhttp/src/commonJvmAndroid/kotlin/okhttp3/EventListener.kt)：连接池默认值和客户端事件的起止点。
- [Cronet `QuicOptions.Builder`](https://developer.android.com/develop/connectivity/cronet/reference/org/chromium/net/QuicOptions.Builder.html)：QUIC/TLS 0-RTT 的实验性配置面。
- OkHttp 5.3.0 的 [RealCall](https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealCall.kt)、[Dispatcher](https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Dispatcher.kt)、[Cache](https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/Cache.kt)：异步超时起点、排队与缓存目录所有权。
- OkHttp 5.3.0 的 [RealConnection](https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/connection/RealConnection.kt)、[RetryAndFollowUpInterceptor](https://github.com/lysine-dev/okhttp/blob/0960b47ec28a02e893499d2a7e53bf462a62875e/okhttp/src/commonJvmAndroid/kotlin/okhttp3/internal/http/RetryAndFollowUpInterceptor.kt)：连接合并与库内重试条件。
- AOSP r1 的 [NetworkSecurityConfig](https://android.googlesource.com/platform/external/conscrypt/+/refs/tags/android-17.0.0_r1/nsc/src/android/security/net/config/NetworkSecurityConfig.java)、[XmlConfigSource](https://android.googlesource.com/platform/external/conscrypt/+/refs/tags/android-17.0.0_r1/nsc/src/android/security/net/config/XmlConfigSource.java)：ECH 默认策略和 CT 配置优先级。
- [RFC 9204：QPACK](https://www.rfc-editor.org/rfc/rfc9204)、[RFC 9111：HTTP 缓存](https://www.rfc-editor.org/rfc/rfc9111)、[RFC 9848：通过 SVCB 和 HTTPS 记录发布 ECH 配置](https://www.rfc-editor.org/rfc/rfc9848)。
