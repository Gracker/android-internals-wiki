---
title: WebView 性能优化实战
chapter: '22.16'
section: '22.16'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-26'
last_source_verified_at: '2026-12-26T10:30:29+08:00'
last_verified_against: AOSP android-17.0.0_r1; android17-6.18-2026-06_r6; AndroidX WebKit 1.18.0 published AAR/sources and release notes; Android Developers and Perfetto docs; Chromium main architecture and drawing paths
confidence: high
consolidated_from:
- src/part2-performance/ch07-smoothness/11-webview-performance.md
sources:
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 虚拟内存优化（下）：一些“黑科技”优化手段.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 物理内存优化实战：Java Heap 内存优化.md
- type: clippings-structure-ref
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 39.md
- type: historical-consolidation
  path: src/part2-performance/ch07-smoothness/11-webview-performance.md
  note: Historical consolidation source retained in consolidated_from; the former file is absent and its current content is in this article.
- type: existing-aiw
  path: src/part2-performance/ch13-rendering-pipelines/09-webview-rendering.md
- type: existing-aiw
  path: src/part5-app/ch20-stability/05-oom-webview-renderer-recovery.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebView.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebViewFactory.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebViewClient.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebSettings.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java
- type: official
  path: https://developer.android.com/tools/dumpsys
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/RenderProcessGoneDetail.java
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/webview
- type: official
  path: https://developer.android.com/reference/android/webkit/WebView
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewClient
- type: official
  path: https://developer.android.com/reference/android/webkit/JavascriptInterface
- type: official
  path: https://developer.android.com/reference/android/webkit/WebSettings
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/webkit
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/optimize-webview-startup
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/load-local-content
- type: official
  path: https://developer.android.com/reference/androidx/webkit/WebViewAssetLoader
- type: official
  path: https://html.spec.whatwg.org/multipage/browsers.html#origin
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/speculative-loading
- type: official
  path: https://developer.android.com/reference/androidx/webkit/Profile
- type: official
  path: https://developer.android.com/reference/androidx/webkit/WebViewCompat
- type: official
  path: https://developer.android.com/reference/androidx/webkit/WebViewCompat#startUpWebView(android.content.Context,androidx.webkit.WebViewStartUpConfig,androidx.webkit.WebViewOutcomeReceiver%3Candroidx.webkit.WebViewStartUpResult,androidx.webkit.WebViewStartupException%3E)
- type: official
  path: https://developer.android.com/reference/androidx/webkit/WebViewCompat#addWebMessageListener(android.webkit.WebView,java.lang.String,java.util.Set%3Cjava.lang.String%3E,androidx.webkit.WebViewCompat.WebMessageListener)
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/webkit/webkit/1.18.0/webkit-1.18.0-sources.jar
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/private/hwui/WebViewFunctor.h
- type: chromium
  path: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/docs/architecture.md
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c
- type: official
  path: https://docs.kernel.org/6.18/driver-api/dma-buf.html
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/SystemClock.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/PackageInfo.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebResourceRequest.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebResourceResponse.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebViewLibraryLoader.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/task_mmu.c
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/vmscan.c
- type: chromium
  path: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/java/src/org/chromium/android_webview/AwContents.java
- type: chromium
  path: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/browser/aw_contents.cc
- type: chromium
  path: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/docs/java-bridge.md
- type: chromium
  path: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/docs/how_cc_works.md
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/webkit/webkit/1.18.0/webkit-1.18.0.aar
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/managing-webview
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/native-api-access-jsbridge
- type: official
  path: https://developer.android.com/reference/android/webkit/RenderProcessGoneDetail
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://perfetto.dev/docs/data-sources/cpu-scheduling
- type: official
  path: https://www.rfc-editor.org/rfc/rfc9111.html
- type: official
  path: https://www.rfc-editor.org/rfc/rfc9110.html
- type: official
  path: https://www.w3.org/TR/performance-timeline/
- type: research-note
  path: OpenClaw定时任务/AutoResearchClaw调研报告/2026-05-02-webview-render-process-recovery.md
- type: research-note
  path: OpenClaw定时任务/AutoResearchClaw调研报告/2026-05-05-webview-render-process-oom-recovery-onrendeprocessgone.md
tags:
- webview
- preload
- offline-package
- jsbridge
- h5-performance
related_chapters:
- '22.1'
- '13.9'
- '26.2'
- '20.5'
last_idle_audit_at: '2026-08-19T14:38:36+08:00'
last_body_apply_at: '2027-01-02T07:19:34+08:00'
last_rework_at: '2026-12-26T09:43:04+08:00'
---

# WebView 性能优化实战

WebView 页面性能由实例初始化、Chromium 渲染、资源加载和页面脚本共同决定，只优化其中一段，瓶颈往往换个位置。这一篇我们按这个思路展开：先按业务可见节点拆开页面打开时间，再依次处理启动初始化（startup）与实例所有权、离线包与缓存、JS Bridge 和页面侧执行。最后沿显示路径与渲染进程生命周期定位卡顿、内存和恢复问题。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。同为 Android 17 的设备可能装着不同的 provider 版本，也可能使用其他内核分支。

WebView provider（实现包）可以独立更新，复现时记下包名、`versionName` 和完整版本号 `longVersionCode`。下文的库接口以 AndroidX WebKit 1.18.0（2026-10-21 发布）为准；Chromium 的 `main` 分支只用来说明架构和排查入口，要解释某台设备的行为，还得核对它的 provider 对应的源码版本（revision）。

## WebView 优化要同时看四段

页面打开后出现白屏、点了没反应、滚动掉帧或页面重载，我们通常把责任点拆到四段里找：

1. 宿主容器创建与 WebView 启动初始化；
2. 网络、HTTP 缓存、离线资源与页面数据；
3. 网页侧的 JavaScript 执行、Blink（Chromium 的网页渲染引擎）的样式计算、布局与绘制，以及 Chromium 合成器调度的光栅化与合成；
4. 宿主 View 树遍历、HWUI（Android 硬件加速 UI 渲染器）的 WebView functor（WebView 交给 HWUI 的绘制接口）、窗口缓冲区、SurfaceFlinger 系统合成与显示。

拆开是为了看清每项改动到底省下了哪一段。只盯一个“WebView 加载时间”，我们分不清收益来自哪里：预热把 provider 装载提前了，用户点开页面时可能少等一会儿，但装载本身未必更快，App 启动期的内存占用还可能升高；离线包命中能省掉网络等待，版本混用却可能导致白屏；复用实例省了构造时间，也可能把旧页面状态带入新页面。所以每项优化都要记录命中、代价、失败和回退。

查这些问题时，我们按归属选源码：框架、HWUI 和显示系统的行为看平台源码；内存回收，以及 dma-buf（设备间共享缓冲区）、fence（跨 CPU、GPU 和显示设备传递完成状态的同步对象）这类基础语义看内核。平台源码能说明 `WebViewFactory` 怎样选择和加载 provider，对应的 Chromium 源码版本（revision）仍要单独核对。更完整的线程与显示路径见 [13.9 Android 17 WebView 渲染管线](../../part2-performance/ch13-rendering-pipelines/09-webview-rendering.md)。

## 页面打开时间怎样量

### 业务可用性定义的终点

我们先把“打开”这件事量准，后面每一步优化才有对照。一次 H5（App 内嵌网页）打开过程至少记录下列时间点：

| 时间点 | 含义 | 适合回答的问题 |
|---|---|---|
| `open_requested` | App 原生侧（Native）收到打开页面请求 | 用户等待从何时开始 |
| `container_attached` | WebView 已加入可见容器 | 宿主容器花了多久 |
| `navigation_started` | App 调用 `loadUrl()` 或页面导航开始 | 导航前准备花了多久 |
| `page_commit_visible` | `onPageCommitVisible()` 到达 | 复用实例何时不会再画旧页面 |
| `page_usable_signal` | 页面主动报告首屏数据、事件处理与关键内容就绪 | 用户何时能完成当前业务动作 |
| `usable_visual_state` | 收到页面可用信号后，再通过 `postVisualStateCallback()` 确认对应 DOM（页面节点树）状态可被绘制 | 页面状态何时进入 WebView 绘制序列 |

`onPageFinished()` 只说明 main frame（页面顶层框架）完成加载，至于下一帧有没有反映当时的 DOM 状态、首屏数据和交互处理是否就绪，它都不负责回答。复用 WebView 时，主框架的 `onPageCommitVisible()`（API 23 起）告诉我们，下一次绘制不会再带出旧页面；不过这时 CSS 和图片可能还没到，画出来的甚至可能只有背景色。

`page_usable_signal` 应由页面按业务定义发出。例如商品页可在标题、价格、主图占位和购买按钮事件完成后上报；帮助页可在首屏正文与目录点击就绪后上报。页面侧还可以上报 FCP（首次内容绘制）、LCP（最大内容绘制）、Long Task（网页主线程长任务）与资源时间，但这些指标由可更新 provider 的 Web 能力实现，采集前要在目标 provider 上验证。

`postVisualStateCallback()`（API 23 起）保证的是 `onComplete()` 返回后的下一次绘制：它会反映提交回调之前的 DOM 更新，包括图像、CSS 动画、WebGL 和 canvas；`<video>` 的状态不在其列。提交之后的更新也可能画进去，只是没有保证。回调到达的时刻和这一帧上屏的时刻是两回事。

要保证回调后的首帧能画出来，WebView 必须挂在 View 树上。原来是 `INVISIBLE` 或 `GONE` 的，要在 `onComplete()` 里改为 `VISIBLE`；`GONE` 还得预先设好固定宽高。用 `onPageCommitVisible()` 控制复用实例的显示时机也要满足相应的挂载、尺寸和可见性条件。已挂载的实例从屏外移入时，如果有闪烁，可以评估 `setOffscreenPreRaster(true)`。它默认关闭，开启会多占内存，只宜用于少量即将显示、尺寸不超过屏幕的实例。

### 单调时钟与导航身份

采集时间点有两个坑：用户改时间会干扰计时，旧页面的迟到回调还可能写进新导航。下面的片段用单调时钟计时，并检查调用方传入的导航 ID。`H5OpenReport` 是业务侧的报告类型。

```kotlin
class H5OpenTiming(
    private val pageKey: String,
    private val navigationId: String
) {
    private val startNs = SystemClock.elapsedRealtimeNanos()
    private val marksNs = ConcurrentHashMap<String, Long>()

    fun mark(name: String, callbackNavigationId: String) {
        if (callbackNavigationId != navigationId) return
        marksNs.putIfAbsent(name, SystemClock.elapsedRealtimeNanos())
    }

    fun snapshot(): H5OpenReport {
        val provider = WebView.getCurrentWebViewPackage()
        val elapsedMs = marksNs.mapValues { (_, valueNs) ->
            TimeUnit.NANOSECONDS.toMillis(valueNs - startNs)
        }
        return H5OpenReport(
            pageKey = pageKey,
            navigationId = navigationId,
            elapsedMs = elapsedMs,
            providerPackage = provider?.packageName,
            providerVersionName = provider?.versionName,
            providerVersionCode = provider?.longVersionCode
        )
    }
}
```

`elapsedRealtimeNanos()` 不受用户改时间或网络校时影响，也计入设备深度睡眠时间。计时从构造 `H5OpenTiming` 开始，所以要在收到打开请求时就创建它，记录 `open_requested`。每次单独统计的导航用一个采集器，重定向是否沿用同一个 ID 由业务约定。

`mark()` 只能比对 ID。页面信号要带回原导航的 `navigationId`，视觉状态回调可用提交时的 `requestId` 关联导航。`onPageCommitVisible()` 和 `onPageFinished()` 只给出实例和 URL，同一实例连续打开同一个 URL 时，单凭这两项分不清是哪一次。所以对不上 ID 的回调我们单独记一类，不要拿回调到达时的“当前 ID”补填。

`WebView.getCurrentWebViewPackage()`（API 26 起）本身不装载 provider。装载前查到的是当时的候选包，可能变化，也可能为 `null`。要记录实际使用的版本，在装载成功后再取快照。provider 包发生切换时，系统会终止已经装载它的应用进程，这和单独的渲染进程退出要分开统计。

报告里我们还要带上页面 bundle（前端构建产物）版本、离线包版本、预热状态、实例来源、网络类型、设备内存档位、前后台状态和错误码。平均值只适合观察趋势；要判定一次发布，至少要看分位数、低内存设备、弱网和各 provider 版本。

## WebView 初始化耗时优化

### 启动初始化、实例创建与首个页面

冷进程里 WebView 第一次构造卡住主线程时，我们先在 trace（时间轴）里找 `WebViewFactory.getProvider()` 和 `WebViewFactory.loadNativeLibrary()`。如果主线程第一次构造 WebView 时才触发初始化，构造耗时里可能包含等待系统返回 provider、校验包、加载 Java 类和原生库、启动 Chromium 的时间；渲染进程（renderer）和 GPU 资源何时创建还要看 provider，从构造函数的耗时里看不出这一点。所以我们分开做下面几组对照：

| 阶段 | 对照实验 | 观察证据 |
|---|---|---|
| WebView 启动初始化 | 进程内首次调用与已经完成初始化后的同一路径 | 主线程阻塞位置、provider 与原生库装载 |
| 实例创建 | 启动初始化完成后比较 `WebView(context)` 的首个与后续实例 | 构造耗时、Java / 原生 / 图形内存增量 |
| 导航启动 | 空白实例调用 `loadUrl()` | renderer、网络服务、DNS / TLS、主文档 |
| 页面可用 | 导航开始到页面可用信号 | HTML、CSS、JS、数据、图片与 Bridge |
| 用户看到 | 页面状态到宿主窗口上屏（present） | renderer、functor、HWUI、SurfaceFlinger（SF）/ 硬件合成器（HWC） |

在 Perfetto（Android 系统跟踪工具）里看到 `CrRendererMain`、raster worker（光栅化工作线程）或 GPU service（GPU 服务）线程出现，只说明对应执行域已经活动。线程名会随 provider 改版变化，诊断时还要结合进程关系、slice（时间片）、调用栈与 SurfaceFlinger layer（合成图层）。

### AndroidX WebKit 1.16.0 起稳定的异步启动初始化

AndroidX WebKit 1.16.0 把库的 `minSdk` 提高到 24。进入稳定版的是接收 `WebViewOutcomeReceiver` 的 `WebViewCompat.startUpWebView()`，旧的 `WebViewStartUpCallback` 重载已弃用。下例用 1.18.0 的三参数接口，传入 Application Context 和后台 executor（任务执行器）。这个接口可以在任意线程调用，无需先查 `WebViewFeature`。

启动初始化每个进程只发生一次。能在后台做的工作交给 executor，其余仍在 UI 线程上做，能否分段执行取决于 provider 和启动配置。想尽量减少主线程等待，把其他 `android.webkit` 和 `androidx.webkit` 调用（包括普通的特性查询）放到成功回调之后。多进程的数据目录配置是例外，必须在启动前完成。

下面的代码用于在可控时机启动 WebView，并记录启动初始化是否曾阻塞 UI 线程。

```kotlin
class WebViewBootstrap(
    private val executor: Executor,
    private val metrics: WebViewStartupMetrics
) {
    fun start(
        context: Context,
        onReady: () -> Unit,
        onFailure: (WebViewStartupException) -> Unit
    ) {
        val config = WebViewStartUpConfig.Builder(executor).build()

        WebViewCompat.startUpWebView(
            context.applicationContext,
            config,
            object : WebViewOutcomeReceiver<
                WebViewStartUpResult,
                WebViewStartupException
            > {
                override fun onResult(result: WebViewStartUpResult) {
                    metrics.record(
                        uiBlockingLocations =
                            result.uiThreadBlockingStartUpLocations,
                        backgroundBlockingLocations =
                            result.nonUiThreadBlockingStartUpLocations
                    )
                    onReady()
                }

                override fun onError(error: WebViewStartupException) {
                    onFailure(error)
                }
            }
        )
    }
}
```

上面这个重载在主线程回调。收到 `onResult()` 后再创建 WebView；收到 `onError()` 就记录失败，停止调用其他 WebView API，后续调用很可能抛异常或使进程崩溃。`startUpWebView()` 可以多次调用，初始化完成后再调用会很快回调，不要在失败后循环重试。

`WebViewStartupMetrics` 是业务接口，以上两项应接收可空 `List<StartUpLocation>?`：null 记为“不支持诊断”，空列表才是已支持但未记录到阻塞位置。executor 拒绝提交这类同步调用失败，以及 provider 装载阶段的异常，都未必经 `onError()` 送达；owner 应提供受控失败状态，避免在未收到成功回调时误判已就绪。

那我们该在什么时机调用？这取决于页面是不是启动主路径：

- App 启动不依赖 H5：在首屏关键工作结束后、预测用户即将进入 H5 前启动，并尽量等待回调；
- App 启动依赖 H5：可在 `Application.onCreate()` 较早调用，让后台部分与其他启动工作并行。创建 WebView 前仍要减少同一时段的 UI 线程任务；
- H5 使用率很低：保持按需启动，通常比常驻 provider 与 renderer 更省内存。

只想提前做后台工作时，第一次用 `setShouldRunUiThreadStartUpTasks(false)`。这时即使收到 `onResult()`，也只代表后台阶段完成；和上例不同，整体就绪的标记要留到需要 WebView 前再用默认值 `true` 调用一次、做完余下的 UI 线程工作之后。中途就创建实例，主线程仍可能等待。若异步启动没有收益，先查阻塞位置的调用栈，看看 SDK、`ContentProvider` 或包含 WebView 的布局是否更早触发了初始化。

老项目里常用 `WebSettings.getDefaultUserAgent()` 强制预热。查询浏览器标识字符串并不承诺何时完成初始化，官方建议迁移到 `startUpWebView()`。如果 provider 两种异步启动接口都不支持，而配置又要求执行 UI 启动任务，1.18.0 内部也会用这个方法回退，但拿不到阻塞位置。

### 预创建的适用条件与所有权

异步启动解决不了全部问题：如果系统 trace 仍显示单个 WebView 实例创建占用可观的主线程时间，并且目标页面大概率会用上预创建实例，我们可以评估预创建。预创建实例需要一个明确的所有者：

- 它在 UI 线程创建和销毁；
- 它使用将来展示它的 Activity Context；
- 它只服务同一个 Activity 生命周期和同一个安全域；
- Activity 结束、进程进入内存压力状态或预测失效时销毁。

下面的单槽实现只缓存尚未导航的空白实例，用于说明最小所有权范围。

```kotlin
@MainThread
class ActivityWebViewSlot(
    private val activity: Activity
) : Closeable {
    private var idle: WebView? = null
    private var closed = false

    private fun checkUsable() {
        check(Looper.myLooper() == Looper.getMainLooper())
        check(!closed && !activity.isFinishing && !activity.isDestroyed)
    }

    fun prepare() {
        checkUsable()
        if (idle == null) {
            idle = WebView(activity)
        }
    }

    fun take(): WebView {
        checkUsable()
        return idle.also { idle = null } ?: WebView(activity)
    }

    override fun close() {
        check(Looper.myLooper() == Looper.getMainLooper())
        if (closed) return
        closed = true
        val unused = idle
        idle = null
        unused?.destroy()
    }
}
```

这个实现没有复用加载过页面的实例，也没有跨 Activity 改 Context，两条红线是有意的：用 Application Context 创建后再展示，可能在主题资源、窗口 token（标识所属窗口的令牌）、文件选择、Autofill（自动填充）、弹窗和其他 UI 能力上出问题。用 `MutableContextWrapper` 切换基础 Context，provider 内部保存的所有引用也未必都已更新。只为启动初始化提速时，异步启动比缓存一个不可见 WebView 更容易控制。

`take()` 交付后，页面接管实例，负责在 Activity 或 renderer 退出时移除并销毁它；`close()` 只销毁还在槽里的空白实例。槽一旦关闭，`prepare()` 和 `take()` 就不再可用。

<!-- gracker-diagram: a247-08-blank-slot-ownership -->
![Activity空白实例槽的所有权转移](../../assets/diagrams/ch22/a247-08-blank-slot-ownership.png)

图：槽关闭时只销毁槽内的空白实例，已交付的页面实例另行销毁。

### WebView 池的状态机与准入

加载过页面的实例还带有导航历史、JavaScript 状态、Bridge、客户端回调、表单、焦点、滚动位置、媒体、权限请求和 provider 侧资源。我们可以在应用的池里定义 `ACTIVE → RESETTING（重置中） → IDLE（空闲）`，清理失败或超时就销毁，转入 `DESTROYED`。这些状态由应用维护。最容易踩的坑是把发起 `about:blank` 导航当作重置完成。这次导航是异步的，马上交给下一位调用者，可能看到旧内容、收到旧回调，甚至退回上一个页面。

<!-- gracker-diagram: a247-09-pool-reset-state-machine -->
![复用实例必须经过异步重置](../../assets/diagrams/ch22/a247-09-pool-reset-state-machine.png)

图：about:blank 发起后要等异步重置完成再归还；重置和销毁分别定义。

池的准入条件应同时满足：

- 同一个 Activity 或明确的容器所有者；
- 同一账号与同一隐私范围；
- 同一组可信 origin（网页来源，HTTP(S) 下由协议、主机和端口共同决定）、Bridge 能力和 WebSettings 策略；
- 页面明确支持复用；
- trace 证明复用收益仍然存在；
- 有内存压力收缩与 renderer 退出处理。

池容量没有跨设备通用值。我们先在池为空时记录宿主和关联渲染进程的 PSS（进程内存占用，私有页全额计入，共享页按比例分摊）和图形内存。池里保留空闲实例后，在相同负载下再测一次。根据两次测量的差值，结合并发打开数量、低内存设备回收率和池命中率确定容量。支付、第三方登录、用户输入 URL、外部网页、文件上传和权限敏感页面更适合新建实例或交给 Custom Tabs。

归还实例时还要避开几类会影响共享状态的全局操作：

- 平台把 `clearCache()` 定义为应用级资源缓存清理：传 `false` 只清内存，传 `true` 还清磁盘，影响范围都是整个应用；
- 清 Cookie 或 Web Storage 会影响共享同一 profile（WebView 浏览数据空间）的其他 WebView。使用多个 profile 时，先确认操作的是哪一个；
- 替换 `WebViewClient`、`WebChromeClient` 与 Bridge 后，业务持有的协程、回调表和权限请求仍需显式取消；
- `clearHistory()` 只处理历史列表，页面执行环境是否已经清空要另行确认。

### 多进程的数据目录配置

多进程使用 WebView 的 App，要先解决各进程的数据目录分配。Android P / API 28 起，`WebView.setDataDirectorySuffix()` 用于给同一 App 的不同进程分配独立 WebView 数据目录。调用顺序很严格：我们要保证它早于本进程的任何 WebView 实例，也早于其他 `android.webkit` 方法。需要异步启动的进程，应先设置 suffix（目录后缀），再调用 `startUpWebView()`。

最多一个使用 WebView 的进程使用默认目录，其余进程各用唯一 suffix，且 suffix 必须避开路径分隔符。目录分开之后，Cookie、LocalStorage 与缓存也就不会直接共享，所以确有跨进程登录需求时，要通过受控协议显式同步。对大多数 App 来说，把 WebView 集中在一个进程更合适。至于确定不需要 WebView 的进程，可在初始化前调用 `WebView.disableWebView()`（API 28 起），之后 SDK 若尝试创建 WebView，会抛异常。注意两个方法在初始化后调用都会抛 `IllegalStateException`。

## 离线包与资源拦截

### 缓存层各自解决什么

WebView 的缓存与预取，我们按谁来控制拆开看；每一层适合放什么内容、受什么约束，列在下表：

| 层级 | 控制者 | 适合内容 | 主要约束 |
|---|---|---|---|
| HTTP 缓存 | provider 与服务器响应头 | 可缓存的 HTML、CSS、JS、图片与接口响应 | 遵守 `Cache-Control`、缓存验证器、`Vary` 与 Cookie 语义 |
| Service Worker / Cache Storage（网页后台脚本 / 网页缓存空间） | 受控网页 | 页面团队可维护的离线与更新策略 | 生命周期、作用域、版本迁移与 provider 支持 |
| APK 静态资源 | App | 协议、帮助、内置说明等固定内容 | 随 App 发版，适合 `WebViewAssetLoader` |
| 动态离线包 | App 与发布系统 | 强控制业务的 HTML、CSS、JS、图片 | 签名、原子切换、同版本资源、灰度与回退 |
| 推测加载（speculative loading） | provider 与 App | 高概率的后续导航 | 网络、CPU、内存、隐私与未命中流量 |

即使资源从本地加载，也要保留 HTTP 和 origin 的语义。把任意 URL 映射到本地文件、忽略 MIME（媒体类型）、把多个版本的 HTML 与 JS 混用，都会让“加速”转成安全或一致性问题。

### `shouldInterceptRequest()` 的线程与协议约束

`WebViewClient.shouldInterceptRequest()` 在非 UI 线程回调，且可能并发发生，所以我们的实现里既不访问 View，也不等待 UI 线程。解压大包、校验整包这类工作同样离开高频路径，交给更新线程：先完成下载、签名与哈希验证和解压，再用不可变索引原子切换到新版本。

下面用 API 21 起提供的 `WebResourceRequest` 重载，旧的字符串重载已在 API 21 弃用。示例只服务清单内已验签、与账号和请求头无关的静态资源，且只处理 HTTPS GET。`SignedOfflineClient` 和后面的恢复示例各展示一个回调；实际接入时，把它们合到同一个 `WebViewClient`，后设置的 client 会替换前一个。

```kotlin
class SignedOfflineClient(
    private val index: OfflineIndex
) : WebViewClient() {
    override fun shouldInterceptRequest(
        view: WebView,
        request: WebResourceRequest
    ): WebResourceResponse? {
        val url = request.url
        if (request.method != "GET" || url.scheme != "https") {
            return null
        }
        if (request.requestHeaders.keys.any {
                it.equals("Range", ignoreCase = true)
            }) {
            return null
        }

        val entry = index.openVerified(
            url = url,
            isMainFrame = request.isForMainFrame
        ) ?: return null

        return WebResourceResponse(
            entry.mimeType,
            entry.charset,
            200,
            "OK",
            entry.responseHeaders,
            entry.inputStream
        )
    }
}
```

`OfflineIndex` 和返回的条目都由应用实现。一次导航固定一份不可变的 manifest（资源清单与校验信息）和账号范围。更新时验证签名、哈希、大小，防止解压路径越界。主文档按规范化后的完整 URL 或受控模板匹配；子资源还要核对清单中的 URL、MIME、响应头和版本。`isForMainFrame` 为 `false` 也可能是 iframe 文档，所以同域请求也要按清单核对之后才放行。

注意 `openVerified()` 只接收 URL 和主框架标志。比如同一 URL 会按 `Accept-Language` 返回不同语言，而响应带有 `Vary: Accept-Language`，这个索引就分不清该取哪一份。发布清单时应排除这类资源、依赖 Cookie 或授权的响应和用户私有接口，交给 provider 处理。

这个示例把 Range（字节范围）请求交回 provider；若离线包需要承载音视频或大文件，必须完整实现字节范围与 `206 Partial Content` 语义。返回 `null` 表示交回 provider 正常加载。

构造 `WebResourceResponse` 时，保留每个资源的 CSP（内容安全策略）、缓存和内容类型等响应头。MIME 与字符集分开传，图片等没有字符集的资源传 `null`；`Content-Encoding` 是另一回事，别把它当作字符集。流要支持 `read(byte[])`，交付后由 WebView 关闭，交付前出错则由应用关闭。这个构造方法只接受 100–299 和 400–599 的状态码，3xx 落在这个范围之外，所以它承担不了重定向。

该回调还有三个常被漏掉的限制：

- `javascript:`、`blob:`、`file:///android_asset/` 与 `file:///android_res/` 不进入该回调；
- 发生重定向时，只为初始资源 URL 回调，后续重定向 URL 不会再次进入；
- 启用 Safe Browsing（安全浏览检查）时，拦截请求并不会跳过相应 URL 的检查。

App 调用 `loadUrl()` 前要自己校验目标。`shouldOverrideUrlLoading()` 可以观察部分跳转，用 API 24 起的 `WebResourceRequest` 重载，字符串重载已在 API 24 弃用。这个回调看到的只是页面发起的跳转：App 主动发起的 `loadUrl()` 或 POST 在它视野之外，而且它还可能收到子框架和非 HTTP(S) 请求。允许继续时直接返回 `false`，同一 URL 再手动加载一遍是多余的。主框架的白名单之外，子资源、iframe 和 Bridge 权限要各自单独检查。

### 静态本地内容与 `WebViewAssetLoader`

加载协议、帮助和内置说明这类静态页面，建议用 `WebViewAssetLoader` 代替 `file://`。AndroidX WebKit 从 1.1.0 起就提供了这个类。它把 APK 的 assets 或 resources 映射到 HTTP(S) URL，默认只允许 HTTPS，页面仍遵守 Same-Origin Policy（同源策略）。

WebView 把 `file://` 和 `data:` 页面的来源视为 opaque origin（不透明来源，只与自身同源）。比如，`loadData()` 用的是 `data:` URL，页面读到的 `window.origin` 是字符串 `"null"`；即使两个页面都读到 `"null"`，这个相同的值也说明不了它们同源或可信。

用 `setAllowFileAccessFromFileURLs(true)` 或 `setAllowUniversalAccessFromFileURLs(true)` 放宽访问限制，可能让 `file://` 页面里的恶意脚本读到应用私有文件。这两个方法从 API 16 起可用，API 30 起已弃用。Android 官方建议在各个版本上都把这两项显式设为 `false`。

另一个开关 `setAllowFileAccess()` 控制文件系统访问，默认值取决于 `targetSdk`：29 及以下为 `true`，30 起为 `false`。接收外部 URL 的页面把它显式关掉，外部传入的 `file://` 地址一律不加载。关掉之后，APK 的 assets 和 resources 照常可读。地址优先使用默认的 `https://appassets.androidplatform.net/`，用自有域名时为本地资源保留独立路径；`MIXED_CONTENT_ALWAYS_ALLOW` 则保持原样，别为了加载混合内容去开它。动态离线包仍需自己的签名、版本与回退系统。

### 动态离线包的发布协议

做一份可回退的离线包，我们至少需要：

1. manifest 标识业务页面、包版本、最低容器版本、资源列表、MIME 与哈希；
2. 下载后验证签名和每个资源的哈希；
3. 在临时目录完成验证与解压，再通过原子指针发布；
4. 单次导航固定一个 manifest snapshot（清单快照），禁止中途切版本；
5. 本地未命中时，只有线上资源与当前清单兼容才单独回源。兼容性确认不了就整页走网络，校验失败则回到上一份健康清单；
6. 监控命中率、校验失败、解析错误、JS 异常、白屏、回退和版本分布。

HTML、JS 与 CSS 必须来自同一兼容集合。只更新主文档或只更新一个 bundle，可能导致 Bridge 协议、chunk（构建分块）清单或资源哈希对不上。回退单位也应是一整份 manifest。

<!-- gracker-diagram: a247-16-manifest-atomic-publish -->
![动态离线包按完整清单发布](../../assets/diagrams/ch22/a247-16-manifest-atomic-publish.png)

图：HTML/JS/CSS/Bridge协议需来自兼容集合，回退单位是清单。

### 预连接、预取与预渲染

知道用户大概率要去哪个域名，就可以考虑预连接。知道具体 URL 后，再看是否值得预取或预渲染。以下按 WebKit 1.18.0 发布包区分接口，使用前用 `WebViewFeature.isFeatureSupported()` 检查对应能力。通过 `ProfileStore` 获取 profile 还要检查 `MULTI_PROFILE`。缺少支持时保留普通导航。

- `Profile.preconnect()`（`PRECONNECT`）：在 UI 线程发起，仍需选择启用 `ExperimentalPreconnect`。按 origin 提前做 DNS 查询、TCP/TLS 或支持时的 QUIC 握手，成本较低。优先选还没访问过的 origin，已有可复用连接时收益有限。
- 旧的 `Profile.prefetchUrlAsync()`（`PROFILE_URL_PREFETCH`）：可从任意线程发起，只支持 HTTPS。预取主 HTML 到 profile 的网络缓存，供同一 profile 下的 WebView 匹配，不执行 JS，也不连带加载 CSS。这个接口仍标有 `ExperimentalUrlPrefetch`，且已弃用。
- `WebViewCompat.prerenderUrlAsync()`（`PRERENDER_WITH_URL`）：在 UI 线程为指定 WebView 发起，只支持 HTTPS。隐藏页面会加载子资源、执行脚本，CPU、内存与网络开销最高。预渲染数量有限，内存紧张或页面在后台尝试播放音频、弹出对话框等操作时，预渲染可能被取消。

预取或预渲染完成后，仍要有实际导航才能显示页面。默认按完整 URL 匹配，若服务端返回 `No-Vary-Search`，还要看它允许忽略哪些查询参数；业务参数要原样保留，别为了提高命中率自行丢掉。

预取的后台请求会跳过 `shouldInterceptRequest()`，拦截器里补的认证信息也不会带上。用户导航时，主 HTML 才进入拦截回调。返回 `null` 才有机会用到预取缓存；若返回离线包的 `WebResourceResponse`，provider 会直接用它。排查“预取成功却没命中”时，先看这次导航的主文档到底是谁返回的。

Cookie、Service Worker 和代理状态都可能影响预取。旧接口还明确说明，`loadUrl(url, additionalHttpHeaders)` 的附加头不参与预取匹配，所以依靠这些头区分账号或内容的页面，复用结果时要把头也纳入判断，只按 URL 是不够的。预取与预渲染都不保证取消成功，要统计未命中流量和取消后才完成的请求。

迁移时要看具体重载。1.18.0 推荐的 `PrefetchCache.prefetchUrlAsync()` 仍是实验接口，获取它的 `Profile.getPrefetchCache()` 和对应的 `PREFETCH_CACHE_V1` 都有 `@RestrictTo(LIBRARY_GROUP)`，对外部应用来说，指南里的写法只能当参考，算不上公共 API。预渲染可用不带配置参数的五参数重载；接收 `SpeculativeLoadingParameters` 的旧重载已弃用，替代它的 `PrerenderParameters` 重载仍标有 `ExperimentalUrlPrefetch`。迁移前同时核对依赖版本、lint 和设备能力。

触发阈值怎么定？固定点击率或固定字节数都靠不住，我们让它由页面转化率、网络类型、未命中流量、服务端 QPS（每秒请求数）、取消率、过期率、内存压力和用户隐私共同决定，并通过远程配置与 A/B 实验调整。预渲染只适合用户高度可能进入且副作用受控的页面；带登录写操作、支付、音视频或敏感权限的页面要单独评估。

## JS Bridge 性能优化

### Bridge 两侧的线程规则

这里的 Bridge 指 JavaScript 与 App 原生侧之间的通信接口。它在线程上最容易出问题，我们先把两侧的线程规则摆清楚：`addJavascriptInterface()` 暴露的方法虽然运行在该 WebView 的私有后台线程，但调用仍是同步的，JavaScript 要等 Java 方法返回。Bridge 方法里执行磁盘 I/O、数据库等待、网络请求或跨线程 `join()`，会阻塞网页调用方；如果它又同步等待主线程，而主线程正在等待 WebView 相关结果，还可能形成循环等待。

反方向调用也要注意：`evaluateJavascript()` 只能在创建 WebView 的 UI 线程调用，结果回调也在 UI 线程。它是异步 API，结果靠回调接收；用 `CountDownLatch.await()`、`Future.get()` 或阻塞式协程桥接把它改成同步等待，属于禁止用法。

Bridge 的处理步骤更适合保持短小：

<!-- gracker-diagram: a247-20-bridge-sync-and-async -->
![Bridge入口短返回，业务异步执行](../../assets/diagrams/ch22/a247-20-bridge-sync-and-async.png)

图：Java暴露方法运行在私有后台线程，但调用该方法的JavaScript同步等待返回。

1. 校验长度、协议版本、方法名与字段；
2. 生成或读取 `requestId`；
3. 把工作投递到有生命周期的协程或 executor；
4. 立即从 Java 暴露方法返回；
5. 完成后在 UI 线程通过消息通道或安全编码的 JS 回调响应；
6. 页面销毁、导航切换、超时或 renderer 退出时取消未完成请求。

### 可校验 origin 的消息通道

选 Bridge 通道时我们还要过安全这一关。`addJavascriptInterface()` 会把对象注入符合页面加载条件的所有 frame（网页框架），而 App 原生侧单看方法调用，无从得知具体调用 frame 的 origin。页面包含第三方 iframe（内嵌框架）时，只校验 main frame URL，Bridge 仍可能被第三方 frame 调用到。

支持 `WEB_MESSAGE_LISTENER` 时，在导航前用 `WebViewCompat.addWebMessageListener()` 指定 HTTPS origin。之后每次导航，匹配规则的 frame 都会得到这个对象，所以还得在 UI 线程回调里核对 `sourceOrigin` 和 `isMainFrame`。下例的 `check()` 是前置条件断言，调用方要先判断支持情况，不支持就跳过安装。`AccountBridgeService` 是业务接口，耗时任务交给后台调度器，结果通过原 frame 的 reply proxy（消息回复代理）发回。

```kotlin
@MainThread
fun installAccountBridge(
    webView: WebView,
    scope: CoroutineScope,
    dispatcher: CoroutineDispatcher,
    service: AccountBridgeService,
    onFailure: (Exception) -> Unit
) {
    check(WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER))
    val trustedOrigin = Uri.parse("https://h5.example.com")

    WebViewCompat.addWebMessageListener(
        webView,
        "AccountBridge",
        setOf(trustedOrigin.toString()),
        object : WebViewCompat.WebMessageListener {
            override fun onPostMessage(
                view: WebView,
                message: WebMessageCompat,
                sourceOrigin: Uri,
                isMainFrame: Boolean,
                replyProxy: JavaScriptReplyProxy
            ) {
                if (
                    !isMainFrame ||
                    sourceOrigin != trustedOrigin ||
                    message.type != WebMessageCompat.TYPE_STRING
                ) {
                    return
                }
                val raw = message.data ?: return
                if (raw.length > service.maxRequestChars) {
                    return
                }

                scope.launch(dispatcher) {
                    try {
                        val reply = service.handle(raw)
                        withContext(Dispatchers.Main.immediate) {
                            replyProxy.postMessage(reply)
                        }
                    } catch (cancelled: CancellationException) {
                        throw cancelled
                    } catch (failure: Exception) {
                        withContext(Dispatchers.Main.immediate) {
                            onFailure(failure)
                        }
                    }
                }
            }
        }
    )
}
```

来源白名单里不要放 `*`。上例的监听器捕获了本次导航的 `scope`，取消它不会注销监听器，所以离开页面时除了撤销授权、取消任务，还要在仍可用的实例上从 UI 线程调用 `WebViewCompat.removeWebMessageListener(webView, "AccountBridge")`。移除之后，旧文档里仍能看到 JS 对象，但后续发出的消息就不再送进这个监听器。下一次受控导航前，用新的 `scope` 安装监听器。

移除监听器前已经到达的消息，可能晚到 `destroy()` 之后才回调，所以处理账号请求时要丢弃过期消息，已销毁的实例不再触碰。渲染进程退出后重建的 WebView 也不会继承旧监听器，要在加载页面前重新注册。官方指南列出的最低版本是 WebView 82 和 AndroidX WebKit 1.3.0，实际接入仍以特性检查为准。

长度限制只是入口保护，`service.handle()` 里还要检查协议版本、方法白名单、参数类型、授权、超时、并发和排队上限、响应大小。`onFailure` 在主线程接收异常，必须轻量且自身不抛出。业务应返回约定的错误响应或记录失败，异常堆栈只留在 App 原生侧。

<!-- gracker-diagram: a247-22-bridge-lifecycle-and-failure -->
![Bridge任务跟随导航结束并处理异常](../../assets/diagrams/ch22/a247-22-bridge-lifecycle-and-failure.png)

图：协程取消必须继续传播；服务异常要接住并转成受控失败。

如果必须回退到 `addJavascriptInterface()`，只在内容完全受控、没有第三方 frame 的页面启用 JavaScript 并注入接口。`targetSdk` 为 17 及以上时，只有带 `@JavascriptInterface` 的公开方法可被调用；16 及以下连继承的公开方法也会暴露。注入和 `removeJavascriptInterface()` 都要到下一次加载才反映到 JavaScript。离开可信域前，先在原生授权层撤销旧导航的权限，再移除接口。外部链接更适合交给不带该接口的新容器或 Custom Tabs。

### Bridge 协议的批量、超时与取消

一份可维护的 Bridge 消息封装（envelope）可以包含这些字段：

| 字段 | 用途 |
|---|---|
| `version` | 协议演进和兼容判断 |
| `requestId` | 响应配对、去重与取消 |
| `method` | 进入 App 原生侧方法白名单 |
| `params` | 结构化参数 |
| `deadlineMs` | 调用方允许的等待时间 |
| `traceId` | 串接页面、App 原生侧与服务端日志 |

页面获取用户、设备、网络、主题与实验配置时，我们优先一次批量请求。埋点也应分批提交，并在页面隐藏或达到上限时 flush（立即提交）。合并请求可以减少跨线程调度，但单包变大后，序列化的总耗时未必下降。要限制单包大小，避免把大图片、文件或超长 JSON 经字符串 Bridge 传输。

每个方法记录调用量、排队时间、执行时间、响应大小、失败码、超时和取消原因。只记录总平均耗时，会漏掉某个高频小调用造成的累计调度成本。

### `evaluateJavascript()` 的异步执行

下面的辅助函数用 JSON 字符串编码参数，避免把未转义内容直接拼进脚本。

```kotlin
@MainThread
fun WebView.resolveBridgeCall(
    requestId: String,
    payload: String,
    onEvaluated: (String?) -> Unit
) {
    val script = buildString {
        append("window.__nativeResolve(")
        append(JSONObject.quote(requestId))
        append(',')
        append(JSONObject.quote(payload))
        append(')')
    }
    evaluateJavascript(script, onEvaluated)
}
```

`evaluateJavascript()`（API 19 起）在当前页面执行脚本。发出脚本前我们就要核对页面是否存活、导航是否仍获授权，这一步要赶在发出之前，等到 `onEvaluated` 回来再查就晚了。回调只给出表达式的执行结果，业务响应仍靠 `requestId` 配对，旧导航的结果直接丢弃。函数名由协议固定。`targetSdk` 为 24 及以上时，空白 WebView 里预先定义的函数不会跨 `loadUrl()` 保留，`window.__nativeResolve` 要在目标文档中就绪后再调用。

## 页面侧需要一起治理

前面几段都是 App 原生侧的事。我们能缩短的是容器、缓存和通信这几段，页面自己的解析、执行、布局、绘制与资源，还得页面团队一起治理：

- 主文档尽快给出可读骨架，关键 CSS 避免被非关键资源阻塞；
- JS bundle 按路由和功能拆分，非首屏任务延后，长任务拆成可调度的小段；
- 服务端或页面缓存直接提供首屏数据时，要处理过期与一致性；
- 图片按显示尺寸与设备能力下发，使用响应式资源，减少解码和 GPU 纹理压力；
- 滚动中合并样式读写，减少强制同步布局。动画评估 `transform`（几何变换）、`opacity`（透明度）与合成层数量；
- App 原生侧运行时信息批量提供，避免页面启动阶段循环调用 Bridge；
- 先检查目标 provider 是否支持 `PerformanceObserver`，再看 `PerformanceObserver.supportedEntryTypes` 是否包含要采集的条目类型。网页性能、资源时间和业务 mark（时间标记）都要带上 bundle 与容器版本。

资源预算应按页面类型制定。资讯正文、商品详情和活动页的 DOM、JS、图片与交互目标不同，统一的固定阈值会把合理页面误报，也会放过高端机上暂时不明显的问题。预算由线上分位数、低端机 trace 和发布回归共同校准。

## WebView 卡顿要沿显示路径定位

### 网页主体的显示路径

滚动掉帧时，我们要先知道网页内容走的是哪条显示路径。标准硬件加速路径可以概括为：

1. renderer 侧执行 JavaScript、样式计算、布局和绘制，并准备 compositor frame（合成器帧）与光栅化资源；
2. provider 的 browser（浏览器进程）/ GPU 侧把结果交给宿主 WebView；
3. App 主线程在 View 树遍历中记录 WebView functor 与绘制范围；
4. HWUI RenderThread 执行 DrawFn，把网页内容与其他 View 合入 App 窗口缓冲区；
5. 窗口缓冲区经 BLAST / BufferQueue（窗口缓冲区队列）交给 SurfaceFlinger，再由 CompositionEngine（合成引擎） / HWC 送显。

这五段描述的是内容与提交的职责关系，时间上可以交错：宿主主线程可能先记录 functor，而 renderer 后续才产生新帧，HWUI draw 再消费届时可用内容。GPU Service、Network Service 在 Chromium WebView 架构中运行于宿主进程内，名称里带 GPU 的服务也在其中；实际 PID 与 provider revision 要在设备上查。

普通 DOM 图层、CSS transform、canvas 和图片通常不会逐个成为 SurfaceFlinger layer；视频、受保护内容、provider overlay（叠加层）或 `WebChromeClient.onShowCustomView()` 托管的全屏媒体则可能增加独立 Surface / `SurfaceControl` layer。所以我们看到额外 layer 时，先核对所有者、父节点、缓冲区与 transaction（合成事务），再下结论。

硬件绘制失败后会自动改用软件绘制吗？看 Chromium `main` 的 `AwContents.onDraw()`：如果 `requestDraw()` 返回 `false`，代码会记录 `NativeDrawFailed` 并画背景色。所以这个事件只说明硬件绘制请求失败，软件绘制有没有发生要看另外两处：先核对 View 是否挂载、目标 Canvas 是否启用硬件加速，再看 `AwContents::OnDraw()` 是否走到 `BrowserViewRenderer::OnDrawSoftware()`。设备性能和 CSS 复杂度只是背景信息，我们下结论时以调用栈为准。

### Perfetto 现象对照表

回到 trace 上，我们把现象、优先检查的位置和后续要追的对象放在一张表里对照：

| 现象 | 优先检查 | 后续证据 |
|---|---|---|
| `loadUrl()` 前主线程长时间阻塞 | WebView 启动初始化或实例构造 | 启动阻塞位置、provider 装载、原生库 |
| renderer 主线程长任务 | JS、样式计算、布局、绘制 | Chrome DevTools、Long Task、renderer CPU 栈 |
| 光栅化或解码延迟 | tile（网页分块）、图片解码、缓存未命中 | raster worker、Skia / 解码时间片、I/O 与内存 |
| renderer 已有新帧，宿主迟迟未绘制 | App 主线程或 View 树遍历 | `Choreographer#doFrame()`、Runnable、ViewRoot |
| RenderThread 的 WebView DrawFn 变长 | 资源导入、functor 同步、GPU service 或 fence | DrawFn 时间片、GPU 队列、线程状态、fence |
| 宿主窗口已入队，屏幕仍旧 | acquire fence（获取栅栏）、SF latch（接收缓冲区）、合成事务或显示合成 | FrameTimeline（Android 12 起的帧时间线）、layer、composition type（合成类型）、present fence（上屏栅栏） |
| 网页 UI 正常，视频卡顿或漂移 | media producer（媒体生产者）/ overlay transaction | 编解码输出、视频图层缓冲区、几何事务 |

长时间片还要结合线程状态解释。Running 表示 CPU 正在执行；Runnable 长通常指向调度等待。Sleeping（休眠）、futex（用户态互斥量等待）或 blocked（阻塞）状态可能在等 IPC（进程间通信）、任务或 fence。只看时间片的 wall time（实际经过时间），容易把等待误算成计算。

从 Android 12（API 31）起，采到 FrameTimeline 时，先按宿主进程和 `layer_name` 找到窗口的 `actual_frame_timeline_slice`，再沿关联线找到 SurfaceFlinger 对应的帧，核对 `present_type` 和上屏时间。App 侧时间片结束只表示提交和 GPU 工作都已完成，上屏时间要到 SurfaceFlinger 那一侧的帧上去读。即使找到了这帧，也要结合页面标记判断里面画的是哪次导航的内容。

Android 10、11 或缺少这条轨迹时，改查宿主窗口的缓冲区入队、SurfaceFlinger 接收与合成、present fence。Perfetto 的 FrameTimeline 文档还注明不支持 `SurfaceView`。视频走独立图层时，要另查视频缓冲区和几何事务，宿主窗口的帧说明不了视频图层的情况。只有提交记录时，就把结论停在提交这一步。

## 内存、泄漏与渲染进程生命周期

### WebView 内存的分布

WebView 的内存问题容易被漏判，原因是一个复杂页面的内存可能同时分布在多处：

- 宿主 Java 对象、Activity / Fragment 与回调；
- provider 浏览器进程侧的原生内存；
- 渲染进程的 DOM、V8 JavaScript 堆、图片解码结果与 raster tile（网页光栅化分块）；
- 宿主进程内 GPU Service 使用的纹理与驱动关联的图形资源，宿主的 PSS 未必已经覆盖这些分配；
- 宿主 HWUI、窗口缓冲区与可选媒体图层。

我们先记下宿主和关联渲染进程的 PID（进程号），对每个不同的 PID 分别执行 `adb shell dumpsys meminfo <pid>`；多个 WebView 共享一个渲染进程时只计一次，池里的空闲实例也要算进来。有读取权限时，再看 `/proc/<pid>/smaps_rollup`。比较之前先确认两边的算法一致：Android 17 的 `Debug.MemoryInfo.getTotalPss()` 加上了 `getTotalSwappedOutPss()`，直接拿它和 `smaps_rollup` 的 `Pss` 一项对账，结论并不可靠。然后用 Perfetto 的进程和内存计数器还原时间变化，再结合 LeakCanary 和 Chrome DevTools Memory 定位对象。

如果内存问题表现为抖动，我们再往内核侧看。在 `android17-6.18-2026-06_r6` 内核侧，可以继续检查 page fault（缺页）、direct reclaim（业务线程同步回收内存）、`kswapd`（内核后台回收线程）、PSI memory（内存压力停顿指标）、设备启用时的 zram（压缩内存交换区）、dma-buf 分配与 GPU driver wait（GPU 驱动等待）。这些内核指标能说明系统压力和等待发生在哪里；要指出页面对象由谁持有，还是要回到宿主、渲染进程与 provider 分析。

### 展示实例的销毁顺序

内存问题的另一头是释放。正常销毁时，先切断宿主引用和回调，再在创建 WebView 的线程调用 `destroy()`；展示态 WebView 通常由主线程创建，所以销毁也多在主线程。下面的代码用于销毁不再复用的实例。

```kotlin
@MainThread
fun destroyWebView(
    webView: WebView,
    bridgeNames: Collection<String>
) {
    (webView.parent as? ViewGroup)?.removeView(webView)
    webView.stopLoading()
    bridgeNames.forEach(webView::removeJavascriptInterface)
    webView.webChromeClient = null
    webView.webViewClient = WebViewClient()
    webView.setDownloadListener(null)
    webView.destroy()
}
```

销毁前，页面所有者还要取消协程、文件选择和权限请求，清空 Bridge 回调表，注销业务监听器。传入的 `bridgeNames` 只对应 `addJavascriptInterface()`。如果还装过消息监听器，正常销毁前按名称移除。至于共享缓存、Cookie 和 Web Storage，销毁单个实例时保持原样即可，`about:blank` 也可以省掉。`destroy()` 返回后，这个实例就不再接受任何调用。

如果实例将进入池，流程又不同：它要先进入 `RESETTING`，完成异步空白导航、旧内容不可见确认、历史与业务状态清理，再进入 `IDLE`。销毁和复用是两条流程，我们给它们分开命名，避免用一个语义含糊的 `release()` 把两者混在一起。

### 渲染进程退出后的恢复

API 26 起，独立渲染进程崩溃或被系统终止时，`WebViewClient.onRenderProcessGone()` 会收到已失效的 WebView。这时上面的 `destroyWebView()` 就不再适用，它会对失效实例调用 `stopLoading()` 等操作。要继续运行，我们先从宿主保存的状态读取现场，把旧实例从 View 树移除、清掉引用并销毁，再决定是否创建新实例。

```kotlin
class RecoveringWebViewClient(
    private val owner: WebViewOwner,
    private val retryPolicy: RendererRetryPolicy,
    private val metrics: RendererGoneMetrics
) : WebViewClient() {
    override fun onRenderProcessGone(
        view: WebView,
        detail: RenderProcessGoneDetail
    ): Boolean {
        val failedNavigation = owner.navigationSnapshotFor(view)
        owner.detachAndClearReferences(view)
        view.destroy()

        val retry = retryPolicy.shouldRetry(
            navigation = failedNavigation,
            didCrash = detail.didCrash()
        )
        metrics.record(
            didCrash = detail.didCrash(),
            rendererPriorityAtExit = detail.rendererPriorityAtExit(),
            retryAllowed = retry
        )
        owner.showRendererFailure(failedNavigation, retry)
        return true
    }
}
```

`navigationSnapshotFor()` 读的是宿主在导航期间保存的快照，旧 WebView 的 `getUrl()` 也不去碰。多个 WebView 可以共享一个渲染进程，每个受影响的实例都会收到回调；每次只清理参数里的实例，每一个受影响的实例都要清到。返回 `true` 表示已经处理，和是否重试无关。返回 `false` 时，渲染进程崩溃会导致应用进程一起崩溃；渲染进程被系统终止，应用进程也会被终止。

`didCrash()` 为 `false` 表示渲染进程被系统终止。低内存是常见原因，但要坐实 OOM 还得结合退出前的内存压力和系统日志。`RenderProcessGoneDetail` 直接读回调传入的那个对象，自行构造的写法从 API 29 起已弃用。

示例中的 `WebViewOwner`、重试策略与 metrics 是业务契约，由应用自己定义；detachAndClearReferences 必须取消该导航任务/Bridge/媒体与权限回调、从父容器移除旧实例，并避免触碰旧 renderer。清理中任一异常都可能妨碍返回 true，生产实现应保证清理路径和错误页显示可终结且幂等。

<!-- gracker-diagram: a247-30-renderer-recovery -->
![渲染进程退出后重建实例](../../assets/diagrams/ch22/a247-30-renderer-recovery.png)

图：旧 renderer 退出后实例随之作废；现场信息改从所有者保存的导航快照读取。

重试策略先区分崩溃与系统终止，再看页面 URL 模板、前后台状态、Activity 生命周期和剩余重试次数。同一页面连续崩溃时，反复重载会形成 crash loop（崩溃循环），应转到错误页，并上报 provider 版本、页面版本与复现信息。

`setRendererPriorityPolicy()`（API 26 起）默认不论可见性都请求 `RENDERER_PRIORITY_IMPORTANT`。降低优先级会增加渲染进程被回收的风险，先保证所有相关实例都能处理退出。把 `waivedWhenNotVisible` 设为 `true`，只会让这个 WebView 在不可见时按 `RENDERER_PRIORITY_WAIVED` 请求。共享渲染进程取各关联实例请求的最高优先级，所以 `rendererPriorityAtExit()` 可能比当前实例的请求值高。

OOM（out of memory，内存不足）与恢复设计见 [20.5 OOM、进程资源治理与 WebView Renderer 恢复](../ch20-stability/05-oom-webview-renderer-recovery.md)。

### WebView 预留地址的处理原则

32 位设备上还流传着一种“优化”：部分 32 位系统与 provider 会在进程 maps 中出现 WebView 相关的虚拟地址预留，有人通过 hook（函数挂钩）、`munmap()` 或私有符号去释放这块区域。这条捷径我们不走：虚拟地址范围很大，同等大小的物理内存未必已经被占用；这样释放还会破坏 provider 后续初始化的前提，也适配不了厂商实现和 provider 更新造成的差异。

工程治理应采用 64 位进程、明确的 WebView 进程范围、受控池容量、页面资源预算、渲染进程恢复与内存压力收缩。预留 VMA（虚拟内存区域）只作为特定设备上的分析线索，不要当成通用优化方案。

## 一套可执行的优化顺序

这些手段不必同时上，我们按测量结果逐步推进：

1. 固定 Android 系统构建版本、provider、App、容器、页面和离线包版本；
2. 用 `navigationId` 关联原生侧和页面侧的标记，再按时间、窗口和帧信息核对显示记录；
3. 在冷进程中分别测量启动初始化、实例创建、导航和页面可用时间；
4. 用 `startUpWebView()` 处理已经确认的启动初始化阻塞，再复测启动期 CPU 与内存；
5. 实例构造仍是显著成本时，评估 Activity 作用域预创建。池化需要另做状态污染和内存实验；
6. 网络占主导时，按 HTTP 缓存、静态资源、动态离线包、preconnect / prefetch / prerender 的成本逐级选择；
7. Bridge 按线程、origin、批量、payload（载荷）、超时和取消能力检查；
8. 滚动与首屏绘制问题按渲染进程、functor、宿主窗口、SurfaceFlinger / HWC 的顺序追踪；
9. 所有策略配置开关、灰度、观测和回退。

发布检查可以使用下表：

| 项目 | 必须具备的证据 | 失败时的动作 |
|---|---|---|
| 启动初始化 | 阻塞位置、命中率、目标分位数、启动期内存 | 关闭或推迟预启动 |
| 预创建 / 池 | 实例成本、池命中、状态污染测试、空闲 PSS | 收缩容量或停用复用 |
| 离线包 | 签名 / 哈希值、同版本资源、原子发布、回退演练 | 回到网络资源或上一个健康包 |
| 推测加载 | 命中、未命中流量、QPS、取消、内存 | 降级为 preconnect 或关闭 |
| Bridge | 来源、方法白名单、线程、超时、载荷与取消 | 禁用能力或切换到只读协议 |
| 页面 | 可用信号、Web 指标、bundle（前端资源包）版本、低端机结果 | 回退资源包或关闭高开销功能 |
| 渲染进程 | `onRenderProcessGone()`、重试预算、错误页 | 停止自动重载 |
| 显示 | 从渲染进程产帧到 display present（屏幕显示）的分段证据 | 在出现延迟的执行域修复 |

P50（中位数）变快不足以证明方案有效。还要看 P95、P99 等尾部分位，并检查低内存设备、弱网、后台切前台、provider 更新、页面回退与 App 启动时的表现是否仍在可接受范围内。

## 全文小结

WebView 优化要沿 provider 启动、实例所有权、导航与缓存、页面执行、Bridge 和显示提交一路做下来，段段要有测量支撑，单个预热开关顾不过来这么多环节。我们先用 `navigationId` 与 provider 版本固定现场，再只在已证明的阻塞点上引入异步启动、预创建、离线包或推测加载。

一项方案只有同时定义命中、资源代价、状态隔离、失败恢复和灰度回退才可以发布。页面发出可用信号，只能说明页面侧就绪，用户当时是否已经看到，要以显示路径为准；收尾时要把 renderer、WebView functor、宿主窗口、SurfaceFlinger 与 actual present 放进同一条时间线核对。

## 源码与文档入口

### Android 平台

- [`WebView.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebView.java)：API 线程约束、provider 代理、JS Bridge、data directory 与 renderer 策略。
- [`WebViewFactory.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebViewFactory.java)：provider 选择、包校验、类加载与 factory 缓存。
- [`WebViewClient.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebViewClient.java)：页面生命周期、资源拦截和 renderer 退出回调。
- [`RenderProcessGoneDetail.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/RenderProcessGoneDetail.java)：退出原因与优先级信息。
- [`WebViewFunctor.h`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/private/hwui/WebViewFunctor.h)：HWUI 与 provider 的 DrawFn / overlay 约束。
- [管理 WebView 实例](https://developer.android.com/develop/ui/views/layout/webapps/managing-webview) 与 [Bridge 生命周期](https://developer.android.com/develop/ui/views/layout/webapps/native-api-access-jsbridge)：渲染进程退出、优先级、迟到消息和新实例的监听器。
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)：App 与 SurfaceFlinger 时间片的终点、图层名和帧关联。

### WebView provider、Jetpack 与 Linux 内核

- [Chromium Android WebView architecture](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/docs/architecture.md)：provider 的 browser、renderer 与 service 架构；排障时切换到设备 provider 对应 revision。
- [`AwContents.java`](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/java/src/org/chromium/android_webview/AwContents.java) 与 [`aw_contents.cc`](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/browser/aw_contents.cc)：对照 `requestDraw()` 失败分支与 `OnDrawSoftware()` 的调用条件。
- [AndroidX WebKit 发布记录](https://developer.android.com/jetpack/androidx/releases/webkit)：本文核对的 1.18.0 稳定版、1.16.0 startup 稳定化记录、最低 API 级别与变更记录。
- [WebView startup 优化](https://developer.android.com/develop/ui/views/layout/webapps/optimize-webview-startup) 与 [`WebViewCompat.startUpWebView()`](https://developer.android.com/reference/androidx/webkit/WebViewCompat#startUpWebView(android.content.Context,androidx.webkit.WebViewStartUpConfig,androidx.webkit.WebViewOutcomeReceiver))：稳定版异步启动初始化的时序与错误处理。
- [`WebViewClient`](https://developer.android.com/reference/android/webkit/WebViewClient)、[本地内容](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content) 与 [speculative loading](https://developer.android.com/develop/ui/views/layout/webapps/speculative-loading)：回调约束、`WebViewAssetLoader`、preconnect、prefetch 与 prerender。
- [`WebViewCompat.addWebMessageListener()`](https://developer.android.com/reference/androidx/webkit/WebViewCompat#addWebMessageListener(android.webkit.WebView,java.lang.String,java.util.Set%3Cjava.lang.String%3E,androidx.webkit.WebViewCompat.WebMessageListener))：可校验消息来源的 Bridge。
- Linux 内核 `android17-6.18-2026-06_r6` 的 [`dma-buf.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)、[`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c) 与 [Linux 6.18 dma-buf 文档](https://docs.kernel.org/6.18/driver-api/dma-buf.html)：缓冲区共享与 fence 的基础语义。
- [WebKit 1.18.0 发布源码包](https://dl.google.com/dl/android/maven2/androidx/webkit/webkit/1.18.0/webkit-1.18.0-sources.jar)：接口线程、实验/弃用/RestrictTo 注解与兼容分支，以发布包为准。
