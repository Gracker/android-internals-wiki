---
status: finalized
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
chapter: '17.11'
confidence: high
last_verified: '2026-12-28'
last_idle_audit_at: '2026-12-28T18:42:09+08:00'
last_verified_against: >-
  AOSP android-17.0.0_r1, AndroidX WebKit 1.18.0 sources, W3C performance specifications,
  Lighthouse 10 and Chrome 151 documentation, Flutter 3.27.0 (engine 83bacfc), 3.29.0,
  3.35.0, 3.38.0, 3.41.0, 3.44.0 and 3.47.0 sources. Node host simulation for the
  document observer. Prior API 37 / WebKit 1.18.0 compilation and Kotlin, Node and Dart
  host fixtures dated 2026-10-26; no device measurements.
related_chapters:
- '17.0'
- '17.1'
section: '17.11'
sources:
- type: official
  path: https://developer.android.com/reference/android/view/PixelCopy
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail)
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewRenderProcessClient
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewRenderProcess#terminate()
- type: official
  path: https://www.w3.org/TR/performance-timeline/
- type: official
  path: https://developer.chrome.com/blog/lighthouse-10-0
- type: official
  path: https://developer.android.com/reference/java/util/concurrent/ThreadPoolExecutor
- type: reference
  path: https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/flow/frame_timings.cc
- type: reference
  path: https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/common/shell.cc
- type: reference
  path: https://api.flutter.dev/flutter/dart-ui/FrameTiming-class.html
- type: reference
  path: https://api.flutter.dev/flutter/scheduler/SchedulerBinding/addTimingsCallback.html
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/handle-termination
- type: official
  path: https://docs.flutter.dev/install/archive
- type: official
  path: https://docs.flutter.dev/resources/architectural-overview
- type: reference
  path: https://github.com/flutter/flutter/releases/tag/3.47.0
- type: reference
  path: https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/vsync_waiter_android.cc
- type: reference
  path: https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/io/flutter/view/VsyncWaiter.java
- type: reference
  path: https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/loader/FlutterLoader.java
tags:
- apm
- webview
- flutter
- hybrid
title: 混合栈与跨平台 APM (WebView / Flutter)
---

# 混合栈与跨平台 APM (WebView / Flutter)

混合栈指同一 App 页面或业务流程同时经过 Android Native、WebView 与 Flutter。给这样的 App 做 APM（Application Performance Monitoring，应用性能监控），我们要同时面对三套运行时，每套运行时的事件都有各自的含义。

三边各知道一部分事情：Android 宿主掌握 Activity、Window、主线程、网络和 native crash（C/C++ 等原生层崩溃），WebView 掌握网页导航、绘制与 JavaScript 事件，Flutter engine 则提供 UI 构帧阶段（通常包含 Dart build/layout/paint）、raster（栅格化阶段）与异常线索。把这些事件关联到同一条会话时间线上是可行的；一旦压成一个“首屏耗时”，诊断信息就没了。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`；Flutter 实现固定到 `3.47.0` tag（官方 SDK 归档的 `release_date` 为 2026-08-12 UTC，framework ref `4cf2416`）。2026-10-26 查得 stable 已为 `3.47.8`（归档时间 2026-10-23 UTC）；下文机制仍按固定 tag 解释，不把动态 API 文档的最新版与该 tag 混为一体。

只记 Android 版本还不够。WebView provider 是实际提供 WebView 内核、可独立于系统更新的软件包，所以我们要另外记录它的 Chromium 版本。Flutter 则要看 APK 携带的 framework 版本、engine revision（引擎源码版本）和宿主配置。排查线上数据时，两边的版本我们分开记。

## 1. WebView 加载：用事件时间线计算端到端耗时

### 1.1 一次加载的阶段划分

排查 WebView 首屏慢，我们手上通常只有一堆零散的回调，所以先把一次加载拆成阶段：Native 创建一次 `session_id`，每次 main-frame（顶层页面，不含 iframe）导航再分配一个 `navigation_id`。一条加载时间线可以包含：

| 阶段 | Native 事件 | Web 事件 | 结论边界 |
| --- | --- | --- | --- |
| 容器创建 | Activity/Fragment 进入、WebView 构造、attach | 无 | 宿主准备成本 |
| 导航请求 | `loadUrl()`、用户点击、重定向策略 | Navigation Timing | 请求发起和页面 time origin |
| main-frame 状态 | `onPageStarted()`、<code>on<wbr>Page<wbr>Commit<wbr>Visible()</code>、<code>on<wbr>Page<wbr>Finished()</code> | <code>DOMContent<wbr>Loaded</code>、`loadEventEnd` | 文档生命周期；不直接证明内容有效 |
| 内容出现 | Window 首帧、visual-state callback | FCP、LCP candidate | 页面开始绘制和主要内容候选 |
| 业务可用 | Bridge ready、首个可用交互 | 业务 `app_ready` | 产品定义的可操作状态 |

表里的 Web 事件那一列用到两个基础概念：Navigation Timing 是浏览器记录文档导航、网络和文档事件时刻的标准性能条目，DOM（Document Object Model）则是浏览器用节点树表示的当前文档结构。这张表里我们最容易高估的是 `onPageFinished()`：它只表示 main frame 加载完成，官方 API 明确说明下一帧未必已经包含当时的 DOM。所以内容画出来没有，要去看绘制信号；能否操作，则要看业务状态。

绘制侧我们主要看两个指标：FCP（First Contentful Paint）记录首个文本、图片等内容开始绘制的时刻，LCP（Largest Contentful Paint）跟踪加载期间最大的内容元素候选。业务 `app_ready` 则由产品定义，表示数据、路由和关键交互已经可用。文档生命周期、内容绘制和业务可用是三类不同的问题，我们要分开回答。

TTI（Time to Interactive）估计页面何时能稳定响应输入。这个指标对偶发网络请求和 Long Task（长时间占用网页主线程的任务）过于敏感，浏览器也没有对应的 Performance Entry（标准化的性能记录对象），从 `loadEventEnd` 推不出它；Lighthouse 10 把它的评分权重降到 0，在 HTML 报告中隐藏了它，但当时的 JSON 输出仍保留这个值。所以线上 WebView 我们用业务 `app_ready`，再按 provider 支持情况补充 LCP、Long Tasks 或 INP（Interaction to Next Paint，衡量用户交互到下一次绘制的响应延迟）。

SPA（Single Page Application，单页应用）还会带来一类特殊情况：same-document navigation（不创建新文档的页面内导航）在页面内完成，因此既不会自动产生新的 Navigation Timing，也不会重置常规 document 级 LCP。H5 指 WebView 中运行的网页业务，它的路由层需要自己发出 `route_id`、route start 和 route ready。一次 document load 的 LCP 只属于这一次加载，后续每个 soft navigation（不重新加载顶层文档的软导航）我们都要单独计算。

Chrome 151 文档已公布 `soft-navigation` 与 `interaction-contentful-paint` 两类性能条目；目标 WebView provider 若实际暴露相应能力，可以补充这套浏览器软导航指标。它保留原文档时间轴：软导航耗时需减去相应 soft-navigation 的 `startTime`；绘制候选主要按 `interactionId` 关联，条目里可能属于前一个导航的 `navigationId` 只能当参考。浏览器 ID 与 SDK 的 `navigation_id` 也是两个命名空间。下面的简化脚本只收 document 加载指标，尚未接入这两个新 API；SPA 仍须保留业务 route start/ready。

<!-- gracker-diagram: ch17-11-04-navigation-scopes -->
![新文档、SPA 与历史恢复的指标归属](../../assets/diagrams/ch17/ch17-11-04-navigation-scopes.png)

图：新文档加载、同文档路由和 bfcache 恢复分别对应不同的指标归属。 软导航条目需 provider 实际支持；interactionId 与 SDK navigation_id 分属不同命名空间。

### 1.2 `performance.now()` 与 `elapsedRealtime` 需要校准

Web 指标的 `startTime` 和 `performance.now()` 都相对于当前页面的 `performance.timeOrigin`，也就是该文档高精度时间轴的起点；Native 事件通常用 `SystemClock.elapsedRealtime()`。我们要是把 Native 发起 `evaluateJavascript()` 的时刻直接配给脚本里返回的 `performance.now()`，中间的 UI 排队、renderer（执行网页代码的渲染进程）调度和回传延迟就全被忽略了。

校准要靠多次往返采样，具体做法是：

1. Native 在调用脚本前记录 `t0`，同时捕获当前导航 ID；脚本返回网页上下文的导航 ID、`performance.now()` 和 `timeOrigin`。
2. 回调到达 Native 时记录 `t1`；只接受 Native 导航仍一致、网页回传 ID 匹配且数值有限的样本，保存 `timeOrigin`。
3. 用 `t0 + (t1 - t0) / 2` 估计执行时刻。half RTT 只是“本次往返区间半宽”：同一文档、时钟速率稳定且忽略计时器量化时才可作传输误差参考，全部校准误差的保守上界还要另找依据。
4. 同一文档内选 RTT 较小的有效样本估计 `nativeElapsed ≈ jsTime + offset`；更小 RTT 有助于减小排队影响，两方向延迟是否对称它说不上来，量化、暂停及漂移仍按未知项另记。
5. 每次 main-frame 导航重新校准；进程从长时间后台恢复后再做一次，检查漂移。

下面的 Kotlin 结构展示一个校准样本，它必须在 WebView 所在线程调用，回调也回到该线程。

```kotlin
data class WebClockSample(
    val navigationId: String,
    val timeOriginMs: Double,
    val offsetMs: Double,
    val uncertaintyMs: Double,
    val roundTripMs: Double,
    val uncertaintyScope: String = "transport_half_rtt_only"
)

@MainThread
fun sampleWebClock(
    webView: WebView,
    navigationId: String,
    currentNavigationId: () -> String?,
    onSample: (WebClockSample?) -> Unit
) {
    if (currentNavigationId() != navigationId) {
        onSample(null)
        return
    }
    val sentNs = SystemClock.elapsedRealtimeNanos()
    val script = """
        (() => {
          const c = window.__APM_CONTEXT__;
          return {
            navigationId: c ? c.navigationId : null,
            nowMs: performance.now(),
            timeOriginMs: performance.timeOrigin
          };
        })()
    """.trimIndent()
    webView.evaluateJavascript(script) { encodedResult ->
        val receivedNs = SystemClock.elapsedRealtimeNanos()
        val result = try {
            encodedResult?.let { JSONObject(it) }
        } catch (_: JSONException) {
            null
        }
        val jsNowMs = result?.optDouble("nowMs") ?: Double.NaN
        val timeOriginMs = result?.optDouble("timeOriginMs") ?: Double.NaN
        if (currentNavigationId() != navigationId ||
            result?.optString("navigationId") != navigationId ||
            !jsNowMs.isFinite() || jsNowMs < 0 ||
            !timeOriginMs.isFinite() || timeOriginMs <= 0 ||
            receivedNs < sentNs
        ) {
            onSample(null)
            return@evaluateJavascript
        }
        val roundTripMs = (receivedNs - sentNs) / 1_000_000.0
        val midpointNs = sentNs + (receivedNs - sentNs) / 2
        onSample(
            WebClockSample(
                navigationId = navigationId,
                timeOriginMs = timeOriginMs,
                offsetMs = midpointNs / 1_000_000.0 - jsNowMs,
                uncertaintyMs = roundTripMs / 2.0,
                roundTripMs = roundTripMs
            )
        )
    }
}
```

校准之后，我们就能映射事件时间：`native_elapsed_ms = offset_ms + web_entry.startTime`。端到端 FCP 按“映射后的 FCP 时刻减去容器开始时刻”来算；各阶段时长可能重叠，直接相加会把重叠部分重复计入。wall clock（可对应日历日期的系统时间）只用于跨设备日志关联，且要额外记录时钟偏移——用户改时间或网络校时都会让它跳变。

<!-- gracker-diagram: ch17-11-05-clock-calibration -->
![往返校准与旧导航样本的拒绝](../../assets/diagrams/ch17/ch17-11-05-clock-calibration.png)

图：用 t0、t1 和网页来源时间估算 offset。示例在往返前后核对导航 ID，保存回传的 timeOrigin；汇总多次采样时还要比对 timeOrigin。half RTT 只描述本次往返半宽，量化、暂停、漂移和不对称延迟仍需保留不确定性。

### 1.3 PerformanceObserver 上报要兼容 provider 差异

采集我们用 `PerformanceObserver`。示例只在受控 HTTPS 顶层文档中执行。宿主已按允许的来源配置 `AndroidApm`，并在文档开始加载时提供 `__APM_CONTEXT__`，其中只含短期 session/navigation 和低基数 route key。校准脚本也核对这里的 `navigationId`。

要把结果解释为 document 加载指标，还须从文档开始跟踪首次可见性。晚装时即使 `buffered` 能取到旧条目，也补不回已经丢失的可见性历史，此时只按候选/缺失报告；本示例不是完整的 Web Vitals SDK。

```javascript
(() => {
  const source = window.__APM_CONTEXT__;
  const sink = window.AndroidApm;
  if (!source || !sink || typeof sink.postMessage !== 'function' ||
      window.__APM_DOCUMENT_METRICS_INSTALLED__) return;
  const context = Object.freeze({
    sessionId: source.sessionId,
    navigationId: source.navigationId,
    routeKey: source.routeKey
  });
  if (Object.values(context).some((v) => typeof v !== 'string' || v.length > 128)) return;
  window.__APM_DOCUMENT_METRICS_INSTALLED__ = true;

  const emit = (metric, valueMs, extra = {}) => {
    if (valueMs != null && (!Number.isFinite(valueMs) || valueMs < 0)) return;
    const event = Object.assign({}, context, {metric}, extra);
    if (valueMs != null) event.valueMs = Math.round(valueMs);
    try { sink.postMessage(JSON.stringify(event)); } catch (_) { /* drop */ }
  };
  const canObserve = (type) => {
    if (typeof PerformanceObserver === 'undefined') return false;
    const supported = PerformanceObserver.supportedEntryTypes;
    return !Array.isArray(supported) || supported.includes(type);
  };
  let ended = false;
  let paintObserver = null;
  let fcpReported = false;
  let lcpObserver = null;
  let latestLcp = null;
  let lcpStopped = false;
  const reportFcp = (entries) => {
    if (ended || fcpReported) return;
    const fcp = entries.find((e) => e.name === 'first-contentful-paint' &&
      Number.isFinite(e.startTime) && e.startTime >= 0);
    if (!fcp) return;
    fcpReported = true;
    emit('fcp', fcp.startTime);
    paintObserver.disconnect();
  };
  const updateLcp = (entries) => {
    for (const entry of entries) {
      if (Number.isFinite(entry.startTime) && entry.startTime >= 0) latestLcp = entry;
    }
  };
  const flushLcp = (reason) => {
    if (lcpStopped) return;
    if (lcpObserver) {
      try { updateLcp(lcpObserver.takeRecords()); } catch (_) { /* unavailable */ }
      lcpObserver.disconnect();
    }
    lcpStopped = true;
    emit('lcp', latestLcp ? latestLcp.startTime : null, {
      status: latestLcp ? 'observed' : 'not_observed',
      finalizationReason: reason
    });
  };
  const onInput = (event) => {
    if (event.isTrusted) flushLcp('first_input_observed');
  };
  const finish = (reason) => {
    if (ended) return;
    if (paintObserver && !fcpReported) {
      try { reportFcp(paintObserver.takeRecords()); } catch (_) { /* unavailable */ }
      if (!fcpReported) {
        paintObserver.disconnect();
        emit('fcp', null, {status: 'not_observed'});
      }
    }
    flushLcp(reason);
    ended = true;
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('pointerdown', onInput, true);
    window.removeEventListener('keydown', onInput, true);
  };
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') finish('visibility_hidden');
  };
  const onPageHide = () => finish('pagehide');

  if (document.visibilityState !== 'visible') {
    lcpStopped = true;
    ended = true;
    emit('document_metrics', null, {status: 'not_observed', reason: 'initially_hidden'});
  } else {
    if (canObserve('paint')) {
      try {
        paintObserver = new PerformanceObserver((list) => reportFcp(list.getEntries()));
        paintObserver.observe({type: 'paint', buffered: true});
      } catch (_) {
        paintObserver = null;
        emit('fcp', null, {status: 'unsupported'});
      }
    } else emit('fcp', null, {status: 'unsupported'});

    if (canObserve('largest-contentful-paint')) {
      try {
        lcpObserver = new PerformanceObserver((list) => {
          if (!ended && !lcpStopped) updateLcp(list.getEntries());
        });
        lcpObserver.observe({type: 'largest-contentful-paint', buffered: true});
      } catch (_) {
        lcpStopped = true;
        emit('lcp', null, {status: 'unsupported'});
      }
    } else {
      lcpStopped = true;
      emit('lcp', null, {status: 'unsupported'});
    }
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pointerdown', onInput, true);
    window.addEventListener('keydown', onInput, true);
  }
  emit('bridge_ready', performance.now());
})();
```

页面隐藏或触发 `pagehide` 时，FCP 可能已经进了观察器队列，回调却还没执行。`disconnect()` 会清空队列，所以还没报过 FCP 时，我们先用 `takeRecords()` 取出待派发的条目。回调和收尾逻辑共用 `reportFcp()`，只报一次。观察器已安装但到收尾时仍没取到有效 FCP，就记 `not_observed`。

LCP observer 给出的是候选序列。示例在可信的 `pointerdown`、`keydown`、页面隐藏或 `pagehide` 时先 `takeRecords()`，再上报最后一个有效候选；没有候选就记 `not_observed`。`finalizationReason` 记录的是采集器这一侧为什么停止观察 LCP；浏览器何时停止生成候选，要另找依据判断。页面持续可见且无输入时，超时快照只能叫 `lcp_candidate`。

采集范围上，示例只取顶层文档首次可见期间的绘制条目，不汇总 iframe 内的绘制。首次隐藏或 `pagehide` 就解除监听，此时文档可能还在。同一个 document 我们不重复安装，避免 SPA 或 bfcache 恢复后用 `buffered` 重放旧 FCP/LCP。bfcache 返回是旧文档恢复，恢复、业务 ready 与可见状态要另记，旧文档的 LCP 仍归原来那次加载。合法骨架、轮播和业务内容替换各有各的语义，我们判定页面可用时要把它们考虑进去，最大元素候选只是其中一个输入。

每条样本同时记录 WebView provider 包名、`versionName`、Chromium 主版本、AndroidX WebKit 版本和 `supportedEntryTypes`（当前 provider 支持的性能条目类型）。已知缺少某项能力时记 `unsupported`。如果拿不到类型列表，`observe()` 又没抛异常，支持与否还要看后面有没有条目到达：浏览器可能忽略不认识的类型。此时没收到条目就记 `not_observed`，我们改看可用的绘制指标、业务 ready、DOM 与像素信号，不给缺失值填 0。

## 2. H5 白屏：多信号判定与三态像素结论

用户报白屏时，单个信号很容易判错；我们至少要把三类信号放在一起看：

| 信号 | 优点 | 容易误判的场景 |
| --- | --- | --- |
| <span style="white-space:nowrap">生命周期</span> | <code>on<wbr>Page<wbr>Commit<wbr>Visible()</code>、visual-state callback、<code>on<wbr>Page<wbr>Finished()</code> 成本低 | 页面只画了背景，资源还未到达 |
| DOM / 业务 | 可见节点面积、文本/图片、`app_ready` | canvas/WebGL 的程序绘制内容、video、跨域 iframe 与仅用于占位的骨架屏 |
| 像素 | 目标 Window 根 Surface 中可复制的区域内容 | 合法白页、主题、同窗口遮罩/骨架；独立 Surface、IME 或其他 Window 不属于这份根 Surface 拷贝 |

先看成本最低的生命周期信号，它也最容易误读：`onPageCommitVisible()` 的官方语义是旧导航内容不会再被绘制，下一次 draw 可能只显示 WebView 背景，也可能显示新页面的一部分；单看它，我们确定不了首屏是否有效。

`postVisualStateCallback()`（API 23 起）保证回调完成后的下一次 draw 包含发起请求时已有的 DOM 更新，也可能包含后续更新。要保证这第一帧能画出来，WebView 必须已挂到视图树上。如果它是 `INVISIBLE`，要在 `onComplete()` 中改成 `VISIBLE`；如果是 `GONE`，除了在回调里设为可见，还要事先给布局参数指定固定宽高。`onPageCommitVisible()` 同样受这些条件约束。

如果 WebView 已挂到窗口上，正要从屏外移入，可以考虑 `setOffscreenPreRaster(true)`（API 23 起，默认关闭）减少闪烁。预栅格化会增加内存占用，官方建议只给少量可见或即将移入的 WebView 开启，尺寸不要超过设备屏幕。

回调到达时，像素未必已经显示。`postOnAnimation` 是帧回调，通常早于该帧 draw，因此在里面立刻 PixelCopy，采到的未必是已提交的新像素。所以要更接近“已提交”这一步，API 29+ 且硬件渲染时可结合 `registerFrameCommitCallback()`，等帧已提交 swap chain 再复制；这一步也只到 swap chain，面板呈现还在后面。API 26—28 至少观察真实 draw，并把后续 PixelCopy 视作未严格绑定特定帧的快照。visual state 覆盖普通元素、图片、CSS animation、WebGL 和 canvas，video tag 不在其保证范围内。

<!-- gracker-diagram: ch17-11-09-draw-commit-copy -->
![visual state、draw、commit 与 PixelCopy](../../assets/diagrams/ch17/ch17-11-09-draw-commit-copy.png)

图：先满足真实绘制前提，再把 PixelCopy 作为受约束的像素快照。 postOnAnimation 在绘制前；frame commit 到 swap chain 提交为止，面板呈现都在这两步之后。

### 2.1 低分辨率 PixelCopy 与三态结果

像素信号我们用 PixelCopy 来取。Android 8 / API 26 起可复制 Window 指定 Rect 到较小 Bitmap；固定 r1 实际取 `ViewRootImpl.mSurface`，复制该 Surface 的缓冲区内容，并按目标 Bitmap 尺寸缩放，拷贝范围也就到这个根 Surface 为止，独立 SurfaceView、其他 Window 和硬件合成层都在范围之外。Window 须已有 backing surface，至少观察一次 draw；WebView 也应 attached、可见、尺寸有效，并且采样时仍属于当前导航与活动页面。

<!-- gracker-diagram: ch17-11-10-root-surface-scope -->
![Window 根 Surface 与屏幕最终合成的区别](../../assets/diagrams/ch17/ch17-11-10-root-surface-scope.png)

图：Window 形式的 PixelCopy 固定从 ViewRootImpl 的根 Surface 复制受控区域。 独立 SurfaceView、IME、其他 Window 与硬件合成结果，从这份快照里反推不出来。

Kotlin 示例把有效区域的分类结果和 `Inconclusive` 分开。`Classified.blankCandidate` 只代表所采区域的空白候选；PixelCopy error、导航过期、页面不活动、空区域或无效分类分数都归入 `Inconclusive`。要确认业务白屏，除了有效像素，我们还要结合 DOM、业务状态、主题和多次采样。

```kotlin
sealed interface PixelSample {
    data class Classified(
        val blankCandidate: Boolean,
        val blankScore: Double
    ) : PixelSample

    data class Inconclusive(
        val reason: String,
        val copyResult: Int? = null
    ) : PixelSample
}

@MainThread
@RequiresApi(26)
fun sampleWebViewPixels(
    activity: Activity,
    webView: WebView,
    navigationId: String,
    isSampleCurrent: (String) -> Boolean,
    workerHandler: Handler,
    onResult: (PixelSample) -> Unit
) {
    // isSampleCurrent is a thread-safe, nonblocking navigation/visibility gate.
    // Keep workerHandler alive until every pending copy has completed.
    fun deliver(sample: PixelSample) {
        onResult(
            if (isSampleCurrent(navigationId)) sample
            else PixelSample.Inconclusive("stale_or_inactive_sample")
        )
    }
    if (!webView.isAttachedToWindow || !webView.isShown ||
        activity.isFinishing || activity.isDestroyed ||
        webView.width <= 0 || webView.height <= 0 ||
        !isSampleCurrent(navigationId)
    ) {
        workerHandler.post {
            deliver(PixelSample.Inconclusive("view_not_ready"))
        }
        return
    }

    val location = IntArray(2)
    webView.getLocationInWindow(location)
    val source = Rect(
        location[0], location[1],
        location[0] + webView.width,
        location[1] + minOf(webView.height, 720)
    )
    val decor = activity.window.decorView
    if (!source.intersect(0, 0, decor.width, decor.height) || source.isEmpty) {
        workerHandler.post {
            deliver(PixelSample.Inconclusive("empty_window_rect"))
        }
        return
    }

    val sampleWidth = 160
    val sampleHeight = (
        source.height().toDouble() * sampleWidth / source.width()
    ).roundToInt().coerceIn(1, 320)
    val bitmap = Bitmap.createBitmap(sampleWidth, sampleHeight, Bitmap.Config.ARGB_8888)
    try {
        PixelCopy.request(activity.window, source, bitmap, { copyResult ->
            val sample = try {
                when {
                    !isSampleCurrent(navigationId) ->
                        PixelSample.Inconclusive("stale_or_inactive_sample")
                    copyResult != PixelCopy.SUCCESS ->
                        PixelSample.Inconclusive("pixel_copy_failed", copyResult)
                    else -> {
                        val classified = WhiteScreenDetector.classify(bitmap)
                        if (classified is PixelSample.Classified &&
                            (!classified.blankScore.isFinite() ||
                             classified.blankScore !in 0.0..1.0)
                        ) PixelSample.Inconclusive("invalid_classifier_score")
                        else classified
                    }
                }
            } catch (_: RuntimeException) {
                PixelSample.Inconclusive("classifier_failed")
            } finally {
                bitmap.recycle()
            }
            deliver(sample)
        }, workerHandler)
    } catch (_: IllegalArgumentException) {
        bitmap.recycle()
        workerHandler.post {
            deliver(PixelSample.Inconclusive("window_surface_not_ready"))
        }
    }
}
```

几何信息在主线程读取，结果在 worker Handler 交付；`isSampleCurrent` 必须线程安全、非阻塞，同时校验导航代次、可见状态和容器生命周期。调用方在所有 PixelCopy 请求完成前必须保持这个 Handler/Looper 存活，并限制每个容器的在途采样数。分类器运行时异常与 PixelCopy 参数异常都会回收 Bitmap；清理是否完成，要以在途请求全部结束为准。

示例最多取顶端 720 个窗口像素，Bitmap 宽 160、高最多 320，这只是受控区域样本。API34 新的 Request/Result 形式之外，API26 的回调形式仍然可用。

区域分类可以组合近背景色比例、颜色熵、边缘/有效色块与主题基线。Bitmap 只在设备内分析并释放，截图不上传；已知 Native toolbar、骨架和同窗口遮罩要排除。示例仅适用于事先验证的轴对齐区域，父级裁剪、变换或覆盖关系不清楚时记为 `Inconclusive`。依赖独立 SurfaceView/video 的页面要单独取证：根 Surface 拷贝里缺少的内容只说明这份快照没拍到它，白屏结论要靠它自己的信号。

<!-- gracker-diagram: ch17-11-11-pixel-lifecycle -->
![区域像素采样的代次检查与回收](../../assets/diagrams/ch17/ch17-11-11-pixel-lifecycle.png)

图：采样前后核对页面代次，限制区域与在途请求，并保证 Bitmap 生命周期完整。 160像素宽、顶端720窗口像素只是示例预算；复杂变换和独立 Surface 需另行验证。

### 2.2 从“疑似”到“确认”

白屏判定我们建议用一个状态机管理，只在预先定义的状态和转换条件之间推进：

- `loading`：main-frame 导航已开始；
- `visual_committed`：收到 `onPageCommitVisible()`，后续 draw 不再绘制旧导航的内容，屏幕上是否已换帧仍未知；
- `suspected_blank`：业务 ready 超时，且 DOM 或首次像素信号为空；
- `confirmed_blank`：间隔采样仍为空，并排除 renderer（执行网页代码并绘制内容的渲染进程） gone、网络错误、容器隐藏和合法空状态；
- `inconclusive`：PixelCopy 失败、页面在后台、尺寸无效或各项信号相互冲突。

<!-- gracker-diagram: ch17-11-12-blank-state -->
![白屏状态机与不可判定分支](../../assets/diagrams/ch17/ch17-11-12-blank-state.png)

图：loading、视觉提交、疑似与确认按预定条件推进，材料不足转入不可判定。 后台 heartbeat 超时和 PixelCopy 无数据只够记不可判定，确认白屏仍按业务定义。

还要记住后台这个前提：页面进入后台后，JS timer、renderer 和 App 进程都可能被节流或冻结，此时 heartbeat（网页定期发送的存活信号）超时与 PixelCopy 无数据只能记成不可判定。线上按关键超时点采样一到两次，不按帧截图；白屏检测自己的 CPU、Bitmap 字节和执行时长，也要进入 APM 自监控。

## 3. WebView renderer：退出是直接证据，无响应是状态信号

在多进程模式下，WebView 把网页代码执行与绘制放在独立的 sandboxed renderer process（受权限隔离的渲染进程）里，所以 renderer 退出时，App 进程可能还活着。这时我们只接 Java/Kotlin crash handler（异常处理回调），就可能漏掉黑屏、白屏或重载前的 renderer 退出与无响应事件；反过来，如果整个 App 进程被系统回收，`onRenderProcessGone()` 也就指望不上了。

### 3.1 API 26+：处理 `onRenderProcessGone()`

`WebViewClient.onRenderProcessGone()` 回调一到，我们就能确定 renderer 已经退出：

- `didCrash()` 为 `true` 表示 renderer crash，为 `false` 通常表示系统终止了 renderer；
- `rendererPriorityAtExit()` 记录退出时的绑定优先级，也就是系统当时保护该 renderer 的相对级别，至于进程为什么被杀，这个字段给不出答案；
- 一个 renderer 可以服务同一 App 的多个 WebView，每个受影响 WebView 都会收到回调；
- 回调只负责参数中的 WebView，其他实例是否受影响，交给它们各自的回调；
- 该 WebView 已不可用，必须移出视图树、销毁并清除 Activity、Fragment、adapter 和缓存中的引用；
- 完成旧实例清理并决定后续界面后返回 `true`，表示 App 已处理这次退出。返回 `false` 会让 renderer crash 导致 App crash，或让系统结束 App。

客户端这边，我们要守住退出处理的顺序：采集器的运行时异常单独计数，清理流程照常走；`onDeadWebView` 由容器清除 Activity、adapter、缓存等全部强引用，并决定错误页或重建。它须有界且不抛异常；清理失败时返回 true 就等于虚报已处理。`finally` 只保证尝试 destroy，Activity、adapter、缓存里的引用要在这一步之前由容器清掉。

```kotlin
class ApmWebViewClient(
    private val navigationIdOf: (WebView) -> String?,
    private val reportExit: (RendererExitSample) -> Unit,
    private val onDeadWebView: (WebView) -> Unit
) : WebViewClient() {
    private val reportFailures = AtomicLong()

    override fun onRenderProcessGone(
        view: WebView,
        detail: RenderProcessGoneDetail
    ): Boolean {
        try {
            reportExit(
                RendererExitSample(
                    navigationId = navigationIdOf(view),
                    didCrash = detail.didCrash(),
                    rendererPriorityAtExit = detail.rendererPriorityAtExit(),
                    observedElapsedMs = SystemClock.elapsedRealtime()
                )
            )
        } catch (_: RuntimeException) {
            reportFailures.incrementAndGet()
        }
        // Container cleanup must be bounded/non-throwing and clear every strong reference.
        try {
            (view.parent as? ViewGroup)?.removeView(view)
            onDeadWebView(view)
        } finally {
            view.destroy()
        }
        return true
    }
}
```

这段代码没有自动重放 POST、表单和支付导航。恢复前我们先看重复执行会不会增加业务副作用，也就是操作是否幂等；支付或表单提交，默认按非幂等操作处理。即使请求可以安全重试，如果是加载特定页面时 renderer 崩溃，新建 WebView 后立即加载同一页也可能再次崩溃。样本还要记录 provider 版本、前后台状态、进程内存压力、容器是否仍可见，以及退出前最近一次导航和 Bridge 活动。

<!-- gracker-diagram: ch17-11-13-renderer-cleanup -->
![renderer 退出后的逐实例清理](../../assets/diagrams/ch17/ch17-11-13-renderer-cleanup.png)

图：每个受影响 WebView 单独记录退出、移出树、清除强引用并尝试销毁。 一个 renderer 可服务多个 WebView；采集失败也照常清理，重建需遵守业务幂等性。

### 3.2 API 29+：unresponsive 回调可能重复

退出之外，renderer 卡住是另一类事件。`WebViewRenderProcessClient.onRenderProcessUnresponsive()` 表示 renderer 在合理时间内没有处理输入或导航，常见诱因是长时间 JavaScript 任务。只要无响应持续，回调就可能重复到达，连续两次最短间隔 5 秒；恢复时 `onRenderProcessResponsive()` 回调一次。注册同一 client 的多个 WebView，也可能因同一个 renderer 事件分别收到通知。

这类回调适合形成一段状态区间：

```text
renderer_unresponsive_start
renderer_unresponsive_repeat
renderer_responsive
```

同一次无响应期间，我们只累计重复回调的次数。5 秒是连续两次回调的最短间隔，卡住的起始时刻要另找依据推算。单进程模式下 `renderer` 可以为 `null`。收到无响应通知后，WebView 不会自动终止 renderer，我们也不建议默认调用 `terminate()`。

多进程模式下，如果业务决定调用 `WebViewRenderProcess.terminate()`（API 29 起），要把调用结果和退出事件分开记。返回 `true` 表示可以终止该 renderer，`false` 表示未能终止；对尚未启动或已经退出的 renderer 调用没有效果。确认退出看 `onRenderProcessGone()`。共享该 renderer 的每个 WebView 都要处理这个回调，漏掉任何一个，App 进程也会被终止。

<!-- gracker-diagram: ch17-11-14-renderer-interval -->
![无响应的起点、重复与恢复](../../assets/diagrams/ch17/ch17-11-14-renderer-interval.png)

图：把连续无响应回调聚成一个状态区间，重复计数并以 responsive 结束。 重复回调最短间隔5秒，实际间隔可更长；terminate 可能影响共享 renderer 的全部实例。

用 AndroidX WebKit 兼容接口时，我们先通过 `WebViewFeature.isFeatureSupported()` 分别检查 `WEB_VIEW_RENDERER_CLIENT_BASIC_USAGE`（监听响应状态）和 `WEB_VIEW_RENDERER_TERMINATE`（终止 renderer）。较低 Android API 上也可能由新 provider 提供兼容功能，所以两项要分开检查：能监听无响应是一回事，能终止进程是另一回事。

### 3.3 组合信号与 `suspected` 标记

API 26—28 没有平台 `WebViewRenderProcessClient`，provider 又不支持兼容接口时，我们手上只剩组合信号：业务 ready 超时、Bridge heartbeat、DOM 状态和像素采样。这几种信号每一种都有别的解释，单凭它们还判断不了 renderer 是否已经卡死：

- 后台页面的 timer、renderer 与 App 进程都可能被节流或冻结；
- main frame 完成时，异步数据和子资源可能还在路上；
- 长任务会延迟 heartbeat，但它也可能是业务允许的计算；
- 网络失败、页面跳转和容器销毁都可能让心跳消失。

所以我们的样本要明确写 `signal_strength=direct|state|suspected` 和 `signal_source`，三档依次是直接回调、状态变化信号和间接怀疑。只有 `onRenderProcessGone()` 能把 renderer 退出写成直接事件，超时推断到 suspected 为止，冒充 crash 会把归因带偏。

## 4. JSBridge：先保证来源可信，再测排队和序列化

JSBridge 是网页 JavaScript 与 Android 代码之间的通信接口，它的安全风险和性能问题经常一起出现：一个允许任意 frame 调用的高频接口，既可能被不可信 iframe 触发，也会让宿主承担消息解析、排队和线程切换的成本。

### 4.1 带 origin 规则的 Web message listener

当前 AndroidX WebKit 里我们首选 `WebViewCompat.addWebMessageListener()`：它按 `allowedOriginRules` 注入对象，回调还能拿到 `sourceOrigin` 与 `isMainFrame`。使用前先检查 `WebViewFeature.WEB_MESSAGE_LISTENER`；规则要写完整的 scheme、host 和必要的 port，别用 `*`。

以 AndroidX WebKit `1.18.0` 为例，`onPostMessage()` 在 UI 线程执行。我们只接受受控 HTTPS 主 frame 的消息，先检查 `message.type` 再取载荷：对 ArrayBuffer 消息调用字符串 `data` getter 会抛 `IllegalStateException`。字符串长度是 UTF-16 单元数，还要检查实际 UTF-8 字节数是否超过示例设定的 64 KiB。解析、schema 与导航校验交给后台 worker。

参数类型 `Executor` 本身不保证换线程。这里我们要求调用方提供带有界队列的后台执行器，拒绝任务时抛 `RejectedExecutionException`，例如使用 `ThreadPoolExecutor.AbortPolicy`。如果改用 `CallerRunsPolicy`，队列饱和时解析工作可能回到 UI 线程；用 `DiscardPolicy` 静默丢弃，示例的 `dropCount` 又会漏计。

```kotlin
@UiThread
fun installApmMessageListener(
    webView: WebView,
    worker: Executor,
    dropCount: AtomicLong,
    enqueue: (
        payload: String,
        sourceOrigin: Uri,
        receivedElapsedNs: Long,
        workerStartElapsedNs: Long
    ) -> Unit
): Boolean {
    if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
        return false
    }
    val trustedOrigin = Uri.parse("https://m.example.com")
    WebViewCompat.addWebMessageListener(
        webView, "AndroidApm", setOf(trustedOrigin.toString()),
        object : WebViewCompat.WebMessageListener {
            override fun onPostMessage(
                view: WebView,
                message: WebMessageCompat,
                sourceOrigin: Uri,
                isMainFrame: Boolean,
                replyProxy: JavaScriptReplyProxy
            ) {
                val receivedNs = SystemClock.elapsedRealtimeNanos()
                if (!isMainFrame || sourceOrigin != trustedOrigin ||
                    message.type != WebMessageCompat.TYPE_STRING
                ) {
                    dropCount.incrementAndGet()
                    return
                }
                val payload = message.data ?: return
                // Cheap UTF-16 cap first, then the actual bounded UTF-8 byte count.
                if (payload.length > 64 * 1024 ||
                    payload.toByteArray(Charsets.UTF_8).size > 64 * 1024
                ) {
                    dropCount.incrementAndGet()
                    return
                }
                try {
                    worker.execute {
                        try {
                            enqueue(payload, sourceOrigin, receivedNs,
                                SystemClock.elapsedRealtimeNanos())
                        } catch (_: RuntimeException) {
                            dropCount.incrementAndGet()
                        }
                    }
                } catch (_: RejectedExecutionException) {
                    dropCount.incrementAndGet()
                }
            }
        }
    )
    return true
}
```

这里 allowlist 是第一道来源约束，回调里的 main-frame 与精确 origin 检查是第二道，重复校验的意义在于降低单点配置错误的风险。生产实现还要验证消息 schema（允许的字段、类型和大小规则），验证事件名、session 与 navigation 是否仍有效，并限制 worker queue 容量：队列满时丢掉低价值性能样本、累计 drop count（被丢弃的样本数），让队列保持有界。

Native 主动向页面发送 Web message 时，同样要指定精确 `targetOrigin`。容器负责安装和卸载监听器。调用 `removeWebMessageListener()` 后，当前网页里可能仍能访问注入的对象，但新消息不会再送到这个监听器。丢弃消息只计数，不把载荷存进日志。跨进程序列化与分配成本发生在入口大小检查之前，所以发送侧也必须限频限量。

<!-- gracker-diagram: ch17-11-16-bridge-gates -->
![来源、消息类型、真实字节与有界队列](../../assets/diagrams/ch17/ch17-11-16-bridge-gates.png)

图：Bridge 入口按精确来源、主 frame、消息类型和真实大小过滤，再交有界 worker。 同源 XSS 仍需业务授权；序列化与内存成本发生在入口检查之前，入口只负责过滤。

也要清楚 origin 校验的极限：它拦不住受信任站点自身的 XSS（Cross-Site Scripting，跨站脚本）漏洞调用 Bridge。对敏感 Native 操作，“来自允许域名”只是第一道门，还要再验证消息 schema、业务状态与权限，才谈得上完整授权。

### 4.2 `addJavascriptInterface()` 的使用限制

旧 provider 只能使用 `addJavascriptInterface()` 时，需要接受以下约束：

- 对象会注入页面的所有 frame，包括嵌入式子页面 iframe；
- App 没有可靠办法从接口调用中识别调用 frame 的 origin，`WebView.getUrl()` 也回答不了这个问题；
- JavaScript 调 Java 是同步的，JavaScript 会等方法返回；
- `targetSdkVersion` ≥ 17 时，只有标注 `@JavascriptInterface` 的 public 方法可供 JavaScript 调用；目标版本 ≤ 16 时，继承来的 public 方法也会暴露。调用发生在 WebView 的私有后台线程，不在主线程；
- `addJavascriptInterface()` 和 `removeJavascriptInterface()` 的变化都要到下一次页面加载或重载才反映到 JavaScript。

所以我们的用法是把该接口限定在 App 完全控制的文档里，不加载第三方 iframe，不让不可信导航复用同一 WebView。暴露的方法只复制小载荷并入有界队列，不同步等待主线程、网络或磁盘。需要切到主线程的工作应异步完成，再由独立消息返回结果。

Native 调 JavaScript 这边同样有线程纪律：`evaluateJavascript()` 必须在 WebView 的 UI 线程调用，结果回调也回到 UI 线程。它虽然是异步 API，但调用之前的 UI 排队、renderer 执行、结果序列化和回调派发，每一环都可能慢。

### 4.3 Bridge 调用的阶段拆解

我们要让一次 Bridge 调用经得起事后解释，建议为抽样的调用记录：

- `direction`：`js_to_native` 或 `native_to_js`；
- `method_key`：低基数方法标识，不存业务参数；
- `payload_bytes` 与 `result_bytes`：按 UTF-8 或二进制实际字节计算；
- `source_origin_key`、`is_main_frame`、provider 版本；
- `receive_elapsed_ns`、`worker_start_elapsed_ns`、`finish_elapsed_ns`；
- queue wait（进入队列到开始执行的等待时间）、解析、业务处理、结果编码和端到端耗时；
- queue depth（采样时的排队任务数）、drop count、是否超时或取消。

高频埋点按批发送，动画与滚动期间提高丢弃优先级。有一类内容从一开始就不进 APM：base64（把二进制数据编码成文本、同时会增加体积）图片，以及完整 HTML、token、URL query 和用户输入。监控代码自己的 CPU、内存分配、queue wait 与主线程占用也要抽样上报，否则 Bridge APM 可能变成新的卡顿来源。

示例在进入回调时就记了 `receivedNs`。用 worker 开始时刻减去它，算进去的还有来源检查、UTF-8 编码和大小校验。想区分入口慢还是排队慢，可以在 `worker.execute()` 前再记一次时间；从提交到开始执行仍包含调度开销。要单独量队列等待，还得在实际入队和出队处打点。

如果 JS 发请求和收到回复都在同一文档，直接用两次 `performance.now()` 相减就能算往返耗时。要把 Native 的接收、执行和完成时刻放进这段往返里，再按 1.2 节校准两边的时钟。

<!-- gracker-diagram: ch17-11-18-bridge-timing -->
![Bridge 接收后阶段与完整往返](../../assets/diagrams/ch17/ch17-11-18-bridge-timing.png)

图：receive 到 worker start 包含入口校验、排队和调度，三个 Native 时间戳只覆盖宿主侧。跨时钟做差前需要校准。

## 5. Flutter APM：版本决定线程归属，`FrameTiming` 决定诊断语义

进入 Flutter 部分，我们先把三层分清：Flutter framework 是 App 直接使用的 Dart UI 框架，engine 负责 Dart 运行时、调度与渲染，embedder 把 engine 接入 Android 生命周期、线程和 Surface。三者的版本与配置都会改变 APM 看到的线程关系，所以排查时我们看的是 APK 携带的 framework/engine revision、embedder 配置与运行时 trace，它们比 Android API level 更有判别力。

### 5.1 merged platform/UI thread 的版本演进

| Flutter 范围 | Android 主线行为 | APM 处理 |
| --- | --- | --- |
| 3.27.0（对应 engine `83bacfc`） | Android 命令行解析器只在 enable-merged 开关存在时合并，常规默认仍分离；已提供 manifest opt-in | 核对实际 task runner，不从 `Settings` 成员初始值推导最终默认 |
| 3.29—3.35 | UI 与 Platform 线程默认合并；manifest key <code>Disable<wbr>Merged<wbr>Platform<wbr>UIThread</code> 仍可退出该模式 | 记录 engine revision 和该 key；不能把默认值当成每个 APK 的实际配置 |
| 3.38—3.41 | 默认合并；`FlutterLoader` 发现旧 opt-out key 为 `true` 时抛出异常 | 升级前移除旧 key，按合并模型解释主线 engine |
| 3.44—3.47.0 | 默认合并；旧 key 移入 <code>Flutter<wbr>Engine<wbr>Flags.<wbr>DISABLED_<wbr>FLAGS</code>，`FlutterLoader` 发现该 metadata key 存在即拒绝，并非静默忽略 | 升级前删除旧 key，设成 false 也不能代替删除；Android Native 同样拒绝禁用合并 |

task runner 是 engine 向某类线程角色投递工作的执行队列。合并后，Dart framework 的 build/layout/paint 与 Android Platform 共享宿主主线程，Raster（把图层数据转成 GPU 可绘制内容）和 IO runner 仍是独立角色。

排查插件耗时，我们先看 Android 端创建 `MethodChannel` 时传了什么 `TaskQueue`。默认的消息处理器跑在平台主线程，合并后它执行得太久会挤占 Dart UI 时间，长 Dart build 也会推迟平台回调。若插件指定了 `makeBackgroundTaskQueue()` 创建的后台队列，我们就要看处理器在哪个线程执行、哪些工作又切回了主线程。旧版或定制 engine 中，Platform 和 UI 也可能分属不同的 OS 线程。

维护者 issue 在 2025-05-20 的更新中说明 3.32 stable 已默认合并，这描述的是当时的状态；首次默认合并的版本，我们要按各个 tag 的解析器与 task runner 创建逻辑核对，本表另外核对了 3.29 tag。

这里的默认值来自完整初始化链，我们要沿整条链核对：3.27 的 `Settings` 成员虽初始为 true，Android 的命令行解析又按 enable 开关重设；3.29 则按“没有 disable 开关”得出 true。3.44/3.47 的 Java flag 表和 Native `SettingsFromCommandLine(..., true)` 共同限制旧退出方式。只搜索 `FlutterLoader` 某个字符串是否消失，或只读一个 C++ 成员初值，都会判断错。

<!-- gracker-diagram: ch17-11-20-flutter-init-chain -->
![线程默认值要沿初始化链核对](../../assets/diagrams/ch17/ch17-11-20-flutter-init-chain.png)

图：成员初值、命令行解析、Java flag 校验与 task runner 创建共同决定实际模型。 单处默认值与字符串搜索不足以推断最终线程；定制 engine 仍需现场 trace。

### 5.2 Flutter 与 Android Choreographer 的关系

vsync 是显示系统按刷新周期发出的垂直同步信号，Flutter 接的也是它。Flutter 3.47.0 的 Android `VsyncWaiter` 从平台信号取得帧时序：可用时走 `impeller::android::Choreographer` 封装的 NDK（Native Development Kit，Android 原生代码工具与 API） Choreographer 路径，回退实现用 Java `Choreographer.postFrameCallback()`，再经 `FlutterJNI.onVsync()` 交给 engine；engine 据此调度 Dart frame 与 raster。

“使用同一个 vsync 源”和“走完整 Android View 绘制阶段”是两回事。FlutterView 完成宿主接入后，Dart framework 负责构建、布局和绘制，`RenderView.compositeFrame()` 把 layer tree（待合成的图层树）构造成 `Scene`，交给 engine 栅格化。Android 的 JankStats、FrameMetrics 和主线程消息能反映宿主侧的帧和线程症状。要区分 UI 构帧慢、raster 慢，还是从 vsync 到栅格化结束的总耗时过长，我们看 `FrameTiming`；需要逐帧关联线程时，再采 Perfetto 系统 trace。

### 5.3 `FrameTiming` 同时看 build、raster 与 total span

线上采样适合从 `SchedulerBinding.addTimingsCallback()` 入手，我们看它给出的几个字段：

- `buildDuration` 是 `buildStart` 到 `buildFinish` 的 UI 构帧区间，通常覆盖 framework 的 build/layout/paint 整段，单次 Widget.build 只是其中一环；
- `rasterDuration` 是 raster 阶段耗时；
- `totalSpan` 从 vsync start 到 raster finish，衡量这段渲染管线的延迟；
- 回调列表按帧时间升序排列；
- 首帧单独发送。后续批次在 release 下约每 1 秒、debug/profile 下约每 100 ms 报一次。`3.47.0` 的 `Shell` 在未上报帧数达到 100 时也会直接发送，不必等定时任务。回调执行时间仍受线程调度影响；
- 同一 callback 添加两次会执行两次，停止采集时要用同一实例移除。

排查帧问题时，我们先把 build/raster 超过预算的帧记为超预算样本，再与目标设备的实际呈现结果关联。`totalSpan` 只覆盖 vsync start 到 raster finish 的 engine 区间，输入到面板可见的延迟要另测，GPU、SurfaceFlinger 或显示是否完成也要另外确认。流水并行时，build/raster 各自都在预算内，totalSpan 仍可能超过一个刷新周期。60Hz 周期约 16.67ms，120Hz 约 8.33ms；16ms 这个固定值只是近似阈值，可变刷新率下还要记录当帧模式或可观测 vsync 间隔及其不确定性。

<!-- gracker-diagram: ch17-11-23-frame-phases -->
![FrameTiming 三个区间的结束点](../../assets/diagrams/ch17/ch17-11-23-frame-phases.png)

图：build、raster 与 totalSpan 分别描述 engine 内的不同区间，并按实际刷新周期比较。 totalSpan 结束于 raster finish，不证明 GPU、SurfaceFlinger 或面板完成，也不是输入延迟。

下面的 reporter 保留 callback 引用，直接把 Map 交给 StandardMethodCodec（Flutter platform channel 的标准结构化编码器），并提供采样入口，省掉先 `jsonEncode()` 再让 MethodChannel 编码第二次的环节。

```dart
import 'dart:async';
import 'dart:ui';

import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

class FlutterFrameReporter {
  FlutterFrameReporter({
    required this.sessionId,
    required this.engineId,
    required this.shouldKeep,
    MethodChannel? channel,
    this.maxFramesPerBatch = 60,
  }) : _channel = channel ?? const MethodChannel('apm/flutter_frame') {
    if (maxFramesPerBatch <= 0 || maxFramesPerBatch > 120) {
      throw ArgumentError.value(maxFramesPerBatch, 'maxFramesPerBatch');
    }
  }

  final String sessionId;
  final String engineId;
  final bool Function(FrameTiming timing) shouldKeep;
  final int maxFramesPerBatch;
  final MethodChannel _channel;
  TimingsCallback? _callback;
  bool _inFlight = false;
  int _droppedFrames = 0;
  int get droppedFrames => _droppedFrames;

  void start() {
    if (_callback != null) return;
    _callback = (List<FrameTiming> timings) {
      if (_inFlight) {
        _droppedFrames += timings.length;
        return;
      }
      final frames = <Map<String, Object>>[];
      for (final timing in timings) {
        if (frames.length >= maxFramesPerBatch) {
          _droppedFrames++;
          continue;
        }
        bool keep;
        try { keep = shouldKeep(timing); } catch (_) {
          _droppedFrames++;
          continue;
        }
        if (!keep) continue;
        frames.add(<String, Object>{
          'frameNumber': timing.frameNumber,
          'buildUs': timing.buildDuration.inMicroseconds,
          'rasterUs': timing.rasterDuration.inMicroseconds,
          'totalSpanUs': timing.totalSpan.inMicroseconds,
          'rawVsyncStartUs': timing.timestampInMicroseconds(FramePhase.vsyncStart),
          'rawBuildStartUs': timing.timestampInMicroseconds(FramePhase.buildStart),
          'rawRasterFinishUs': timing.timestampInMicroseconds(FramePhase.rasterFinish),
        });
      }
      if (frames.isNotEmpty) unawaited(_send(frames));
    };
    SchedulerBinding.instance.addTimingsCallback(_callback!);
  }

  void stop() {
    final callback = _callback;
    if (callback == null) return;
    SchedulerBinding.instance.removeTimingsCallback(callback);
    _callback = null;
  }

  Future<void> _send(List<Map<String, Object>> frames) async {
    _inFlight = true;
    try {
      await _channel.invokeMethod<void>('frameTimings', <String, Object>{
        'sessionId': sessionId,
        'engineId': engineId,
        'droppedFrames': _droppedFrames,
        'frames': frames,
      });
    } on PlatformException {
      _droppedFrames += frames.length;
    } on MissingPluginException {
      _droppedFrames += frames.length;
    } catch (_) {
      _droppedFrames += frames.length;
    } finally {
      _inFlight = false;
    }
  }
}
```

我们看这份 reporter 的几处约束。它保留同一 callback 实例来移除注册；每个实例最多一批通道调用在途，上一批还没返回时，新到的一批直接丢弃并计数。每批上限默认 60 帧，可设为 1—120。代码按时间顺序挑帧，名额用完后连 `shouldKeep` 都不再调用，排在后面的异常帧也可能丢失。`shouldKeep` 返回 `false` 的普通抽样跳过不计入 `droppedFrames`。

发送错误（包括 MissingPluginException）与采样器异常都不会传进业务回调；stop 不取消已发送的一批，也不承诺对端已经处理。多 engine 场景还需在 Native 汇总预算。这里直接传结构化 Map，避免先 JSON 编码再交给 MethodChannel 重复编码。

<!-- gracker-diagram: ch17-11-24-reporter-backpressure -->
![Flutter 帧上报的单批在途与丢弃](../../assets/diagrams/ch17/ch17-11-24-reporter-backpressure.png)

图：reporter 保留回调身份，每实例最多一批在途，结构化 Map 直接交 MethodChannel。 stop 只解除注册，不取消已发送批次；多 engine 还需 Native 统一预算。

### 5.4 raw timestamp（未经跨运行时时钟映射的原始时间戳）与 Native 接收时间的时钟差异

`FrameTiming.timestampInMicroseconds(phase)` 返回微秒数。要算一帧有多慢，先看取的是哪个 `phase`。示例记录的 `vsyncStart`、`buildStart`、`rasterFinish` 在同一条帧时间轴上，我们可以在同一 engine 内排序、做差。API 不保证这条时间轴的参考起点与 Dart `DateTime` 或 Android `elapsedRealtime` 一致，所以微秒数除以 1000 得到的只是 engine 时间轴上的毫秒数，直接写进 `elapsed_realtime_ms` 就混用了两条时间轴。

`FramePhase.rasterFinishWallTime` 要单独存。Flutter `3.47.0` 的 `FrameTimingsRecorder::RecordRasterEnd()` 连续读了两次时间：`rasterFinish` 取 `TimePoint::Now()`，`rasterFinishWallTime` 取 `TimePoint::CurrentWallTime()`。后者用来和系统日历时间对照，可能随校时跳变。计算 `totalSpan` 要用 `rasterFinish - vsyncStart`，换成 `rasterFinishWallTime` 就混用了两种时钟。

Native 这边，我们在收到 `frameTimings` 时记录：

- `batch_receive_elapsed_ns`；
- `delivery_mode=batched`（按批传输，每批未必等满了定时窗口）；
- 构建模式与批次大小；
- MethodChannel 的排队时间（需另有入队和开始执行的时间戳）；
- 每帧原始 phase timestamp 与时长。

接收时间只说明这一批最迟此时已经到达。首帧可能很快送到，暂停、冻结、线程拥塞和通道排队又可能让整批晚到，所以到达时刻和各帧发生时刻之间的差距，没有对称的 `±1000 ms` 可写，“至少延迟了 1000 ms”这样的下界也给不出。在同一条帧时间轴上按秒聚合时，我们用原始帧时间戳和时长就够了。要判断某一帧是否和 Native ANR、Binder 调用或 SurfaceFlinger 合成帧重叠，还要在同一次测试里检查 Perfetto 的 engine、Choreographer、gfx（图形）和 sched（线程调度）轨迹。

<!-- gracker-diagram: ch17-11-25-batched-clock -->
![批次到达时间与每帧 raw 时间](../../assets/diagrams/ch17/ch17-11-25-batched-clock.png)

图：用帧时间轴上的时间戳排序和做差，排除 `rasterFinishWallTime`。Native 另记批次接收时间；约 1 秒或 100 ms 只是通常的交付节奏，校准误差上限要另找依据估算。

### 5.5 Dart 异常的“是否已处理”语义

`FlutterError.onError` 接收 Flutter framework 捕获的异常，默认处理器是 `FlutterError.presentError`。监控接入时我们先保存原处理器，采集失败也要让原处理器照常执行。若应用显式设为 `null`，框架会静默忽略错误。Flutter 不推荐这样配置，但监控擅自补调 `presentError` 会改变应用的日志行为。上报代码自身的异常要自己捕获，框架不会替这个处理器捕获异常。

isolate 是 Dart 拥有独立内存和事件循环的执行单元。`PlatformDispatcher.instance.onError` 接收 root isolate（应用入口所在 isolate）的未捕获错误。返回 `true` 表示已经处理，返回 `false` 则交给宿主的兜底机制。APM 要保留原处理器的返回语义：写入监控队列只算采集到，返回值仍沿用原处理器的结果。如果虚拟机或进程在回调前已终止或失去响应，这里也收不到错误；即使回调执行了，进程仍可能退出。child isolate（应用额外创建的 isolate）的错误不会直接触发这个回调，需要通过 isolate error listener 或应用已有的转发机制接入。

<!-- gracker-diagram: ch17-11-26-dart-error-boundaries -->
![framework、root 与 child isolate 的错误路径](../../assets/diagrams/ch17/ch17-11-26-dart-error-boundaries.png)

图：`FlutterError.onError` 没有布尔返回值。root isolate 的 `PlatformDispatcher.onError` 才用返回值表示是否已处理；child isolate 的错误需要另行监听或转发。

事件类型我们至少区分下面几种：

- framework-caught error：例如构建失败时，框架可以用 `ErrorWidget` 替代出错的组件。是否恢复看业务处理，单凭错误回调还判定不了 crash；
- root-isolate unhandled error：保留 handler 的 handled 结果；
- child-isolate error：记录 isolate 与转发来源；
- Android/NDK engine 或 plugin crash：进入 Native crash 管道；
- engine detach、surface 丢失和 OOM（Out of Memory，内存耗尽）：不冒充 Dart exception。

样本同时保留 Flutter framework 版本、engine revision、线程模型、renderer backend（实际使用的渲染后端）、GPU、route 与 `engine_id`——同一进程可以创建多个 engine，只有 `session_id` 时区分不开它们。

## 6. Session Timeline：共享关联键，保留各运行时语义

前面各节的事件分散在 Native、WebView 和 Flutter 三边，我们要用一条统一时间线把 FCP、Flutter UI 构帧和 Android first draw 各自放回正确的位置，并保留事件与观察时刻。这里的 `surface_id` 是 SDK 的逻辑容器标识（Window/WebView/FlutterView 实例），不是 Native Surface 句柄或 SurfaceFlinger Layer ID；如需同系统帧关联，还要现场对应真实对象与代次。根 ID 由 Native 容器生成：

- `session_id`：一次业务页面访问或流程；
- `surface_id`：Activity Window、WebView 或 FlutterView 实例；
- `navigation_id`：每次 WebView main-frame navigation；
- `route_id`：H5 soft navigation 或 Flutter route；
- `engine_id`：FlutterEngine 实例；
- `parent_span_id` / `span_id`：span 是一次有起止时刻或明确事件范围的追踪单元，这两个字段保存容器、导航、网络和渲染事件的父子关系。

<!-- gracker-diagram: ch17-11-28-identity-scopes -->
![Session、容器、导航、路由和 engine 的关联](../../assets/diagrams/ch17/ch17-11-28-identity-scopes.png)

图：根会话关联逻辑容器，导航、路由、engine 与 span 各自保留生命周期身份。 surface_id 是 SDK 容器 ID，不是 Native Surface 或 SurfaceFlinger Layer ID。

### 6.1 事件 schema

schema 是所有运行时共同遵守的字段名称、类型和含义约定，它统一关联方式，同时保留来源时间和信号强度这些差异：

| 字段 | 说明 |
| --- | --- |
| `runtime` | `native`、`webview`、`flutter` |
| `event_name` | 如 <code>container_<wbr>create</code>、`fcp`、`renderer_gone`、`flutter_frame` |
| <code>observed_<wbr>elapsed_<wbr>ns</code> | Native 观察或接收事件的单调时钟 |
| `source_time` / `source_clock` | Web `performance.now`、Flutter raw phase 等原始时间 |
| `uncertainty` | 往返校准误差、批次交付窗口或 `unknown` |
| `value` / `unit` | 指标数值和 `ns`、`us`、`ms`、`bytes`、`count` |
| `signal_strength` | `direct`、`state`、`suspected` |
| `runtime_version` | Android 17、WebView provider、Flutter engine 等版本轴 |
| `sampling` | 采样率、保留原因、drop count（因限流或队列满而丢弃的数量） |
| `route_key` | 脱敏后的低基数页面标识 |

我们把事件时间与观察时间分开存，查询端才不会把 MethodChannel 收包时刻当作 Flutter 单帧发生时刻，或把 `onPageFinished()` 当作像素已经显示。缺失字段使用 `unsupported`、`not_observed` 或 `inconclusive`，不使用 0。

### 6.2 会话 ID 在复用与进程重启下的维护

WebView 返回历史页时，旧 document 可能还在；bfcache、same-document route 与 main-frame navigation 的指标统计方式各不相同。FlutterView 可以 detach 后再 attach，同一个 FlutterEngine 还可能服务新的页面。ID 我们建议按下面的规则维护：

- 新业务访问生成新 `session_id`；
- WebView 每次 main-frame navigation 生成新 `navigation_id`，SPA route 只换 `route_id`；
- FlutterEngine 创建时生成 `engine_id`，route 变化不更换 engine；
- surface detach/attach 生成新的 surface generation，也就是同一 surface 每次重新接入宿主后的代次编号；
- App 进程重启后另起一个单调时钟会话，服务端可用业务 trace 做弱关联，两段记录是否连续要另行确认；
- 页面进入后台时关闭像素判断窗口，恢复后重新校准 Web 时钟与可见状态。

同一会话里我们可以并排看容器创建、WebView 导航、FCP/LCP、业务 ready、白屏判定、Bridge 高耗时、Flutter 慢帧、网络与异常，各运行时保留自己的指标定义。时钟还没对齐时，收包顺序只能当参考，事件先后要等时钟对齐后再推断；即使先后明确，判断因果也要核对调用关系和线程轨迹。

### 6.3 上线前验证采集器本身

混合栈 APM 上线前，我们至少做四组回归：

1. WebView：受控重定向、SPA、跨域 iframe、合法纯白页、canvas/video、renderer crash 与后台冻结；
2. Flutter：build 慢、raster 慢、两者各自未超预算但 `totalSpan` 超过刷新周期、多个 engine、旧/新线程模型和异常恢复；
3. 时钟：冷启动、长时间后台、系统时间跳变、provider/engine 更新与高负载队列；
4. 开销：主线程时间、worker queue、Bitmap 峰值、MethodChannel bytes、CPU、drop count 和上传量。

最后是隐私和采样预算：白屏截图不上传，Bridge 参数默认不采集，URL 去掉 query（`?` 后的查询参数）、fragment（`#` 后的页内标识）与用户标识，异常栈按现有隐私策略脱敏。采样器达到 CPU、内存或队列预算时，优先丢正常帧和重复状态，保住 renderer gone、确认白屏与异常摘要。

## 参考资料

### Android 17 / WebView

- [AOSP `WebView.java`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebView.java)
- [AOSP `WebViewClient.java`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebViewClient.java)
- [AOSP `WebViewRenderProcessClient.java`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebViewRenderProcessClient.java)
- [AOSP `PixelCopy.java`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/view/PixelCopy.java)
- [Android WebView API reference](https://developer.android.com/reference/android/webkit/WebView)
- [WebViewClient API reference](https://developer.android.com/reference/android/webkit/WebViewClient)
- [WebViewRenderProcessClient API reference](https://developer.android.com/reference/android/webkit/WebViewRenderProcessClient)
- [WebViewRenderProcess](https://developer.android.com/reference/android/webkit/WebViewRenderProcess)：`terminate()` 的返回值、无效调用和共享进程的处理要求。
- [WebSettings](https://developer.android.com/reference/android/webkit/WebSettings)：屏外预栅格化的条件和内存开销。
- [PixelCopy API reference](https://developer.android.com/reference/android/view/PixelCopy)
- [ViewTreeObserver API](https://developer.android.com/reference/android/view/ViewTreeObserver)：硬件帧提交回调。
- [WebMessageCompat API](https://developer.android.com/reference/androidx/webkit/WebMessageCompat)：消息类型与访问器约束。
- [AndroidX WebKit `WebViewCompat`](https://developer.android.com/reference/androidx/webkit/WebViewCompat)
- [AndroidX WebKit `WebViewFeature`](https://developer.android.com/reference/androidx/webkit/WebViewFeature) 与 [1.18.0 源码包](https://dl.google.com/dl/android/maven2/androidx/webkit/webkit/1.18.0/webkit-1.18.0-sources.jar)
- [Executor](https://developer.android.com/reference/java/util/concurrent/Executor) 与 [ThreadPoolExecutor](https://developer.android.com/reference/java/util/concurrent/ThreadPoolExecutor)：执行线程和任务拒绝策略。
- [WebView Native Bridge 指南](https://developer.android.com/develop/ui/views/layout/webapps/native-api-access-jsbridge)
- [WebView Native Bridge 安全风险](https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges)
- [Handle WebView termination](https://developer.android.com/develop/ui/views/layout/webapps/handle-termination)

### Web Performance

- [Paint Timing](https://www.w3.org/TR/paint-timing/)
- [Largest Contentful Paint](https://www.w3.org/TR/largest-contentful-paint/)
- [Navigation Timing Level 2](https://www.w3.org/TR/navigation-timing-2/)
- [High Resolution Time Level 3](https://www.w3.org/TR/hr-time-3/)
- [TTI 的计算方法](https://web.dev/articles/tti) 与 [Lighthouse 10 发布说明](https://developer.chrome.com/blog/lighthouse-10-0)：评分、HTML 展示和 JSON 输出的区别。
- [FCP](https://web.dev/articles/fcp) 与 [LCP](https://web.dev/articles/lcp)：后台、iframe 和 bfcache 恢复对采集的影响。
- [Chrome Soft Navigations](https://developer.chrome.com/docs/web-platform/soft-navigations)：Chrome151的新条目、interactionId配对与时间轴。
- [Performance Timeline](https://www.w3.org/TR/performance-timeline/)：观察器队列与takeRecords。

### Flutter

- [Flutter SDK archive](https://docs.flutter.dev/install/archive)
- [官方 macOS 归档元数据](https://storage.googleapis.com/flutter_infra_release/releases/releases_macos.json)：stable与精确tag的release_date、framework ref和Dart版本。
- [Flutter3.47 FlutterEngineFlags](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/FlutterEngineFlags.java)：旧key列入disabled表。
- [Flutter3.44 FlutterEngineFlags](https://github.com/flutter/flutter/blob/3.44.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/FlutterEngineFlags.java)：同一迁移分界点。
- [Flutter3.27 engine.version](https://github.com/flutter/flutter/blob/3.27.0/bin/internal/engine.version) 与 [固定engine解析器](https://flutter.googlesource.com/mirrors/engine/+/83bacfc52569459a4a654727cad2546820cb0d6a/shell/common/switches.cc)：Android opt-in默认。
- [Flutter3.29解析器](https://github.com/flutter/flutter/blob/3.29.0/engine/src/flutter/shell/common/switches.cc) 与 [Flutter3.47 Android入口](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/flutter_main.cc)：最终线程模式检查。
- [Flutter 3.47.0 stable tag](https://github.com/flutter/flutter/releases/tag/3.47.0)
- [Flutter architectural overview](https://docs.flutter.dev/resources/architectural-overview)
- Flutter 3.47.0 [RenderView](https://github.com/flutter/flutter/blob/3.47.0/packages/flutter/lib/src/rendering/view.dart) 与 [MethodChannel](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/io/flutter/plugin/common/MethodChannel.java)：场景提交与 Android 处理器的执行线程。
- [Flutter 3.32 release notes](https://docs.flutter.dev/release/release-notes/release-notes-3.32.0)
- [Flutter 3.38 release notes](https://docs.flutter.dev/release/release-notes/release-notes-3.38.0)
- [Flutter merged platform/UI thread tracking issue](https://github.com/flutter/flutter/issues/150525)
- [Flutter 3.29.0 `FlutterLoader.java`：默认合并与旧 opt-out](https://github.com/flutter/flutter/blob/3.29.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/loader/FlutterLoader.java)
- [Flutter 3.35.0 `FlutterLoader.java`：旧 opt-out 仍可用](https://github.com/flutter/flutter/blob/3.35.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/loader/FlutterLoader.java)
- [Flutter 3.38.0 `FlutterLoader.java`：拒绝 Android 旧 opt-out](https://github.com/flutter/flutter/blob/3.38.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/loader/FlutterLoader.java)
- [Flutter 3.41.0 `FlutterLoader.java`：仍拒绝 Android 旧 opt-out](https://github.com/flutter/flutter/blob/3.41.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/loader/FlutterLoader.java)
- [Flutter 3.44.0 `FlutterLoader.java`：旧 opt-out key 已移除](https://github.com/flutter/flutter/blob/3.44.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/loader/FlutterLoader.java)
- [Flutter 3.47.0 `FlutterLoader.java`：当前主线线程配置](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/loader/FlutterLoader.java)
- [FrameTiming API](https://api.flutter.dev/flutter/dart-ui/FrameTiming-class.html)
- [`timestampInMicroseconds()` API](https://api.flutter.dev/flutter/dart-ui/FrameTiming/timestampInMicroseconds.html)
- [FramePhase](https://api.flutter.dev/flutter/dart-ui/FramePhase.html) 与 Flutter 3.47.0 的 [frame_timings.cc](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/flow/frame_timings.cc)、[time_point.cc](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/fml/time/time_point.cc)：区分帧时间和日历时间。
- [Flutter 3.47.0 shell.cc](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/common/shell.cc)：首帧、帧数阈值和定时上报。
- [`SchedulerBinding.addTimingsCallback()` API](https://api.flutter.dev/flutter/scheduler/SchedulerBinding/addTimingsCallback.html)
- [`PlatformDispatcher.onReportTimings` API](https://api.flutter.dev/flutter/dart-ui/PlatformDispatcher/onReportTimings.html)
- [`PlatformDispatcher.onError` API](https://api.flutter.dev/flutter/dart-ui/PlatformDispatcher/onError.html)
- [`FlutterError.onError` API](https://api.flutter.dev/flutter/foundation/FlutterError/onError.html)
- [Flutter 3.47.0 `vsync_waiter_android.cc`](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/vsync_waiter_android.cc)
- [Flutter 3.47.0 `VsyncWaiter.java`](https://github.com/flutter/flutter/blob/3.47.0/engine/src/flutter/shell/platform/android/io/flutter/view/VsyncWaiter.java)
- [Flutter 3.44.8 `vsync_waiter_android.cc`](https://github.com/flutter/flutter/blob/3.44.8/engine/src/flutter/shell/platform/android/vsync_waiter_android.cc)
- [Flutter 3.44.8 `VsyncWaiter.java`](https://github.com/flutter/flutter/blob/3.44.8/engine/src/flutter/shell/platform/android/io/flutter/view/VsyncWaiter.java)
- [Flutter 渲染管线](../../part2-performance/ch13-rendering-pipelines/07-flutter-rendering-pipeline.md)
- [WebView 渲染管线](../../part2-performance/ch13-rendering-pipelines/09-webview-rendering.md)
