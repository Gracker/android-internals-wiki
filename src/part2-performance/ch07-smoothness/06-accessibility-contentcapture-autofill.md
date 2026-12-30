---
title: Accessibility、ContentCapture 与 Autofill 性能
chapter: '7.6'
section: '7.6'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
tags:
  - accessibility
  - jank
  - layout
  - a11y
  - rendering
  - contentcapture
  - autofill
  - ipc
related_chapters:
- '7.1'
- '7.2'
- '2.4'
- '9.1'
- '3.1'
- '22.1'
- '1.9'
last_verified: '2026-12-28'
last_verified_against: AOSP android-17.0.0_r1；核对节点缓存与预取、ContentCapture 的 SDK 范围和线程、Autofill 等待与结构传输；对照 API 29、33、34 的 SDK 签名
last_idle_audit_at: '2026-12-28'
confidence: medium-high
sources:
- type: aosp
  path: frameworks/base/core/java/android/view/accessibility/AccessibilityManager.java
- type: aosp
  path: frameworks/base/services/accessibility/java/com/android/server/accessibility/AccessibilityManagerService.java
- type: aosp
  path: frameworks/base/core/java/android/view/View.java (onInitializeAccessibilityNodeInfo)
- type: official
  path: https://developer.android.com/reference/android/view/accessibility/AccessibilityManager
- type: official
  path: https://developer.android.com/guide/topics/ui/accessibility/service
- type: aosp
  path: frameworks/base/core/java/android/view/accessibility/AccessibilityInteractionClient.java
- type: aosp
  path: frameworks/base/core/java/android/view/accessibility/AccessibilityCache.java
- type: aosp
  path: frameworks/base/core/java/android/view/accessibility/AccessibilityRecord.java
- type: aosp
  path: frameworks/base/core/java/android/view/contentcapture/
- type: aosp
  path: frameworks/base/core/java/android/service/contentcapture/ContentCaptureService.java
- type: aosp
  path: frameworks/base/core/java/android/service/contentcapture/ContentCaptureServiceInfo.java
- type: official
  path: https://developer.android.com/reference/android/view/contentcapture/ContentCaptureSession
- type: official
  path: https://developer.android.com/reference/android/view/contentcapture/ContentCaptureManager
- type: aosp
  path: frameworks/base/services/contentcapture/java/com/android/server/contentcapture/
- type: aosp
  path: frameworks/base/core/java/android/view/autofill/
- type: aosp
  path: frameworks/base/services/autofill/java/com/android/server/autofill/
- type: aosp
  path: frameworks/base/core/java/android/app/assist/AssistStructure.java
- type: official
  path: https://developer.android.com/reference/android/view/ViewStructure
- type: official
  path: developer.android.com/identity/autofill/autofill-optimize
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch07-smoothness/13-accessibility-manager-performance.md
- src/part2-performance/ch07-smoothness/14-contentcapture-autofill-performance.md
---

# Accessibility（无障碍）、ContentCapture 与 Autofill 性能

Accessibility、ContentCapture 和 Autofill 都会读取或描述界面状态，三者的触发条件、数据范围和服务端组件各不相同，性能问题通常来自频繁事件、视图树遍历、跨进程调用或第三方服务处理。我们排查这类性能问题时，先把开销定位到具体的链路和进程，再谈优化。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。全文讨论 framework、Binder、应用 UI 线程和无障碍服务进程，不涉及需要厂商内核 trace 标签才能识别的专有机制。

讨论无障碍开销时，我们先把“无障碍是否开启”这一档拆开来看。无障碍框架既支持屏幕阅读、开关控制、放大和语音控制，也被测试自动化等场景使用；不同服务订阅的事件类型、读取窗口内容的能力、节点查询频率、输入模式和实现方式都有差异。

## 无障碍事件、节点查询与服务开销

### 两条方向相反的性能链

排查无障碍开销时，我们先要回答的问题是开销落在哪条路径、哪个进程。无障碍框架里影响性能的工作主要落在两条路径上：

- **事件上报**：应用把点击、焦点、文本、滚动或窗口内容变化通知给系统，系统再按照各项服务配置分发事件。
- **节点查询**：`AccessibilityService` 查询窗口或节点，目标应用在 ViewRoot 所在线程生成 `AccessibilityNodeInfo`，再通过回调返回结果。ViewRoot 连接界面树和窗口系统，普通应用里这项工作通常运行在主线程消息循环上。

下图标出了两条路径的方向和实际等待结果的一方。

<!-- gracker-diagram: ch07-06-a11y-opposite-directions -->
![事件上报与节点查询的相反方向](../../assets/diagrams/ch07/ch07-06-a11y-opposite-directions.png)

图：上排是事件上报，下排是节点查询。应用不等待服务业务回调完成；查询结果通常由目标 ViewRoot looper 生成，服务查询线程等待。图省略输入过滤等独立路径。

<details>
<summary>对应 Mermaid 源码（保留，可展开）</summary>

```mermaid
flowchart LR
    subgraph App["目标应用进程"]
        UI["View / Compose / WebView<br/>UI thread"]
        VR["ViewRootImpl"]
        AM["AccessibilityManager"]
        AICtrl["AccessibilityInteractionController<br/>ViewRoot looper"]
    end

    subgraph SS["system_server"]
        AMS["AccessibilityManagerService"]
        Conn["AccessibilityServiceConnection<br/>events + query routing"]
    end

    subgraph Svc["AccessibilityService 进程"]
        Client["AccessibilityService callback"]
        AIC["AccessibilityInteractionClient<br/>cache + bounded wait"]
    end

    UI -->|"AccessibilityEvent"| VR --> AM
    AM -->|"oneway Binder"| AMS --> Conn -->|"Binder callback"| Client

    Client --> AIC
    AIC -->|"sync routing request"| Conn
    Conn -->|"oneway IAccessibilityInteractionConnection"| AICtrl
    AICtrl -->|"create node / provider / prefetch"| UI
    AICtrl -->|"result callback"| AIC
```

</details>

两条路径的等待方向正好相反：事件通过 `oneway` Binder 调用上报，应用把事务发出去就继续往下走，`AccessibilityService` 什么时候处理完由服务侧自己安排；节点查询则是服务侧在等结果，目标应用在自己的 ViewRoot looper（消息循环）上生成节点。所以我们分析阻塞时，第一步是判断走的是哪条路径，再按各自的等待方向找阻塞的一方。

### 事件上报：oneway 调用的剩余成本

`IAccessibilityManager.aidl` 把 `sendAccessibilityEvent()` 声明为 `oneway`，调用方把事务发出去就返回。以常规 View 上报为例，调用方执行以下 1—4 步，第 5 步由 `system_server` 异步完成，两边各按各的时间线走：

1. View 或 ViewParent 创建并补全 `AccessibilityEvent`；
2. `AccessibilityManager` 检查当前状态以及 `mRelevantEventTypes`，后者记录当前服务关心的事件类型；
3. 将事件对象序列化到 Parcel——Binder 传输参数用的数据容器；
4. Binder 驱动接收这笔 `oneway` 事务并排队；
5. `system_server` 的 Binder 线程处理权限、用户、窗口和事件来源信息。

所以 `oneway` 省掉的只是等待远端方法完成这一段；事件构造、字符串复制、Parcel 写入和 Binder 入队仍由调用链承担，高频事件照样消耗 UI 线程 CPU、Binder 传输缓冲区和 `system_server` 资源。

<!-- gracker-diagram: ch07-06-oneway-event-cost -->
![Oneway 上报的发送成本与异步处理](../../assets/diagrams/ch07/ch07-06-oneway-event-cost.png)

图：oneway 免去的是等待远端方法结束，构造、复制、序列化和入队仍有成本。轨道只示意异步关系，起点与条长同样只是示意。

#### system_server 怎样过滤和排队

事件到达 `system_server` 后，`AccessibilityManagerService.sendAccessibilityEvent()` 先校验调用用户和包名，更新活动窗口和无障碍焦点，必要时让 WindowManager 重新计算可访问窗口；随后遍历当前用户已经绑定到系统的无障碍服务。

每个 `AbstractAccessibilityServiceConnection` 会按以下条件决定是否接收：

- 服务声明的 `eventTypes`；
- 服务声明的 `packageNames`；
- 事件来源是否被标记为对无障碍重要；
- 服务是否要求 `FLAG_INCLUDE_NOT_IMPORTANT_VIEWS`；
- 敏感事件是否只允许 `isAccessibilityTool=true` 的服务；
- 当前服务是否具备相应的访问权限。

这里要区分“业务需要事件”和“缓存一致性需要事件”两条独立的判断线。`notifyAccessibilityEvent()` 在 `clientWantsEvent` 为假、但已使用无障碍缓存且事件属于 cache-critical 类型时，仍可继续发送，随后还会检查访问权限。服务客户端先把缓存更新好，只在 `serviceWantsEvent=true` 且连接有效时才调用业务 `onAccessibilityEvent()`。所以我们统计时要把 Binder 事件数和业务回调数分开，前者是 Binder 上的事件流量，后者才是服务实际处理的量。每个继续分发的连接会获得事件副本，再投递到 `mEventDispatchHandler`。

<!-- gracker-diagram: ch07-06-event-cache-business-gates -->
![缓存维护与业务事件回调的分流](../../assets/diagrams/ch07/ch07-06-event-cache-business-gates.png)

图：系统兴趣判断与缓存一致性是两个入口；通过权限与连接检查后，客户端仍先维护缓存，再判断是否运行服务业务回调。

当 `notificationTimeout > 0` 时，同一服务通常只保留同类型事件中最新的一条待发送记录。但 `TYPE_WINDOW_CONTENT_CHANGED` 是个例外：它绕开这组 `mPendingEvents` 合并，每条消息仍通过 `sendMessageDelayed(..., mNotificationTimeout)` 投递——合并没有了，投递延迟还在。我们分析去重效果时，要把它单独拿出来看。

<!-- gracker-diagram: ch07-06-event-timeout-merge-exception -->
![notificationTimeout 的合并例外](../../assets/diagrams/ch07/ch07-06-event-timeout-merge-exception.png)

图：notificationTimeout 为正时，普通事件按类型替换待发项；内容变化事件不走这组替换，但仍应用配置的投递延迟。

View 侧还有一层内容变化节流。`ViewRootImpl.SendWindowContentChangedAccessibilityEvent` 会合并兼容的 change types（变化类型），并按照 `ViewConfiguration.getSendRecurringAccessibilityEventsInterval()` 给出的间隔安排发送。

统计对象分配时先看版本。API 33 起，`AccessibilityEvent` 停用了对象池，`obtain()` 和 `recycle()` 也已弃用：r1 里 `obtain()` 每次都创建新对象，`recycle()` 是空方法，所以应用在 API 33 及以上需要新建事件时，直接用构造函数就行。至于节流省了多少次上报，我们数的是实际发出的 Binder 事务。

<!-- gracker-diagram: ch07-06-viewroot-content-change-throttle -->
![ViewRoot 内容变化事件的合并与调度](../../assets/diagrams/ch07/ch07-06-viewroot-content-change-throttle.png)

图：ViewRoot 在发送前合并兼容变化，再按 recurring interval 调度；这是源端节流。r1 的 obtain/recycle 不再说明对象池复用。

#### 高频从哪里产生

下表列出高频事件的常见来源，以及分析时要盯住的重点。

| 事件类别 | 常见来源 | 分析重点 |
|---|---|---|
| `TYPE_VIEW_SCROLLED` | 列表、滚动容器、虚拟节点 | 每次滚动是否都附带大量文本，或触发额外节点查询 |
| <code>TYPE_<wbr>WINDOW_<wbr>CONTENT_<wbr>CHANGED</code> | 子树、文本、状态、内容描述变化 | change type、source、ViewRoot 合并情况 |
| <code>TYPE_<wbr>VIEW_<wbr>TEXT_<wbr>CHANGED</code> | 输入框、编辑器、自定义文本控件 | 是否手动重复发送，Parcel 文本是否过大 |
| 焦点事件 | 键盘焦点、无障碍焦点、虚拟节点 | touch exploration（触摸探索）与焦点移动节奏 |
| 窗口事件 | Activity、Dialog、PIP、系统窗口变化 | WMS 可访问窗口计算与服务窗口查询 |

事件数量只反映调用流量。单个事件携带的文本长度、事件是否触发后续节点查询、服务能否命中缓存，以及目标应用生成节点的开销，都会影响最终表现。

### 节点查询：工作落在目标应用的 ViewRoot looper

读 `event.source` 就可能发起一次节点查询。`AccessibilityRecord.getSource()` 拿到有效的连接、窗口和节点 ID 后，会调用 `AccessibilityInteractionClient`。客户端先用窗口 ID 和节点 ID 查当前连接的 `AccessibilityCache`，命中就返回，未命中才向系统发请求。

那连续两次调用 `getRootInActiveWindow()` 呢？r1 的客户端也查缓存，但用的是 `ACTIVE_WINDOW_ID` 和 `ROOT_NODE_ID` 两个占位 ID。系统收到请求后才解析出活动窗口，目标应用再找到根 View。返回的普通 View 节点按实际窗口 ID 和来源节点 ID 存入缓存，下一次用占位 ID 查，通常命不中刚返回的根节点。所以看 trace 时，两次查的是同一个页面，第二次照样可能带着一次跨进程调用和节点构造。

`findFocus()` 有单独的焦点缓存检查。按文本或 View ID 搜索没有查询前的缓存短路；无参 `refresh()` 则显式传入 `bypassCache=true`。

<!-- gracker-diagram: ch07-06-node-cache-api-boundary -->
![节点查询的缓存适用范围](../../assets/diagrams/ch07/ch07-06-node-cache-api-boundary.png)

图：常规按 ID 查询和 findFocus 可利用缓存，refresh/bypass 与文本、View ID 搜索要按各自实现核对。缓存策略会改变目标应用工作量。

请求先由 `AccessibilityServiceConnection` 找到目标窗口的 `IAccessibilityInteractionConnection`，随后进入目标应用的 `AccessibilityInteractionController`。这个 controller 用的是 `ViewRootImpl.mHandler` 所在线程的 looper，所以常规 View 树的节点生成和应用的 UI 工作跑在同一条线程上。

节点创建有两种入口：

- 普通 View 调用 `View.createAccessibilityNodeInfo()`，进而执行 `onInitializeAccessibilityNodeInfo()`；
- 暴露虚拟节点的控件调用 `AccessibilityNodeProvider.createAccessibilityNodeInfo()`。虚拟节点没有一一对应的真实 View，常见于画布、自定义控件和 WebView 内部内容。

这解释了 trace 里一个常见现象：应用没有主动刷新 UI，主线程上却出现无障碍节点构造。触发查询的可能是另一个进程里的 `AccessibilityService`，也可能是测试工具使用的 `UiAutomation`；r1 的部分 ContentCapture flag 路径也会构造节点，后文单独说明。

#### prefetch（预取）策略与查询规模

一次查询会带多大的量，要看 prefetch 策略。框架提供 ancestors（祖先节点）、siblings（同级节点），以及 hybrid、depth-first、breadth-first 三种后代节点遍历顺序，同时配了三条硬性限制：

- 预取结果列表以 `MAX_NUMBER_OF_PREFETCHED_NODES = 50` 为上限。可中断模式先返回请求节点，再单独回传预取列表；不可中断模式把请求节点计入同一个结果列表。这个数不限制所有节点查询 API 的返回量，也不限制单个 provider 回调的执行时间；
- 可中断 prefetch 判断待处理消息，用的是 controller 自己的 `PrivateHandler.hasMessagesOrCallbacks()`，检测范围止于这个 handler，整个 ViewRoot 队列里的其他输入消息要另行查看；
- 客户端根据近期观测到的窗口滚动事件判断滚动状态，并在相应按 ID 查询中清除 prefetch flags；绕过缓存或缓存被禁用时也可清除这些标志。

<!-- gracker-diagram: ch07-06-prefetch-batch-and-interruption -->
![Prefetch 计数与可中断模式](../../assets/diagrams/ch07/ch07-06-prefetch-batch-and-interruption.png)

图：客户端可在滚动、禁用缓存或 bypass 时清除预取标志，两种返回模式的计数范围不同。PrivateHandler 只检测以自身为 target 的消息与回调，而这些消息仍位于关联 Looper 的共享队列中，PrivateHandler 看到的只是其中一部分。

滚动判断也要对上窗口 ID。客户端按滚动事件的实际窗口 ID 记时间，查询时却用请求传入的窗口 ID 查表。`getRootInActiveWindow()` 传的是 `ACTIVE_WINDOW_ID`，所以列表正在滚动时，预取有没有关闭要看这次请求的窗口 ID 能否和滚动记录对上。我们定位成本时，要同时记录请求 API、窗口 ID、prefetch flags、缓存是否命中、虚拟节点 provider 和实际返回的节点数。

服务侧先通过同步的 `IAccessibilityServiceConnection` 方法完成系统路由，再进入 `AccessibilityInteractionClient` 的结果等待；后一个阶段的超时常量为 5000 ms，发生在发起查询的服务线程。这个超时只管结果等待这一段；超时那一刻，应用里已经在运行的节点回调照旧继续执行。目标应用承担的是另一类风险：ViewRoot looper 上多了节点创建任务，同一条线程上的输入分发、traversal（测量、布局与绘制）或逐帧回调就可能往后排。


### 成本应按四个进程位置拆开

下表按进程位置列出无障碍链路上的工作，以及卡顿时在 trace 里能看到的表现。

| 位置 | 工作 | 卡顿表现 |
|---|---|---|
| 目标应用 | 事件构造与 Parcel 写入；节点创建、provider 查询、prefetch | UI 线程 CPU 增长，frame callback 或 traversal 排队 |
| `system_server` | 权限过滤、窗口状态维护、bound service 遍历、事件复制与排队 | Binder 或 `system_server` CPU 上升、锁竞争 |
| <code>Accessibility<wbr>Service</code> | <code>on<wbr>Accessibility<wbr>Event()</code>、cache miss 后的查询、业务处理 | 服务主线程阻塞、事件积压、反馈延迟 |
| Binder 与调度 | oneway event、query request、result callback | 线程唤醒、Parcel 处理开销、目标线程调度延迟 |

同时开启两个服务，成本也未必是一个服务时的两倍。我们对比开销时，`eventTypes`、`packageNames`、`notificationTimeout`、读取窗口内容的 capability、缓存使用方式和查询策略，往往比服务数量更能解释差异。

Touch exploration（触摸探索）、按键过滤、手势观察和放大还会改变输入处理链。遇到点击延迟或手势行为变化时，要分别检查输入过滤和 `AccessibilityEvent` / `AccessibilityNodeInfo` 开销；按键过滤的系统路径见 [3.1 Input 分发、拦截与安全边界](../../part1-fundamentals/ch03-input/01-input-dispatch-interception-security.md)。


### 应用侧：保持语义正确，再去掉无意义工作

无障碍上的优化有一条底线：可操作节点保留、状态可见、必要事件照发，性能要从这三者之外的无意义工作里省出来。无障碍功能一旦退化，依赖屏幕阅读器、语音控制或开关控制的用户可能连操作都完成不了。

#### `importantForAccessibility` 只处理装饰与重复语义

纯装饰图片、分隔线，以及语义已经由父控件完整表达的重复子元素，适合设置 `importantForAccessibility="no"`。`no` 不会自动隐藏重要的后代，`NO_HIDE_DESCENDANTS` 则把自身及后代都标为不重要，只适用于已经保留等价语义与操作的场景。服务若请求 `FLAG_INCLUDE_NOT_IMPORTANT_VIEWS`，框架仍可能纳入这些节点；importance 与隐私隔离是两回事，各次查询减少的节点数也未必一样。

<!-- gracker-diagram: ch07-06-a11y-importance-scope -->
![Accessibility importance 的语义与范围](../../assets/diagrams/ch07/ch07-06-a11y-importance-scope.png)

图：no 针对当前节点，NO_HIDE_DESCENDANTS 声明整个子树不重要。服务请求包含不重要节点时，实际可见范围仍会变化。

下面的 XML 仅把无交互、无信息价值的装饰图排除在无障碍树外。

```xml
<ImageView
    android:id="@+id/cardDecoration"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:importantForAccessibility="no"
    android:src="@drawable/card_decoration" />
```

这项设置只用来减少没有信息或操作价值的节点；按钮图标、错误提示、金额和开关状态这些用户需要感知的信息，仍然要留在无障碍树里。

#### 节点回调内只读取已准备好的状态

滚动、焦点移动或自动化查询期间，`onInitializeAccessibilityNodeInfo()` 和 `AccessibilityNodeProvider` 都可能被频繁调用，而它们通常处在目标应用的 UI 工作路径上。回调里只做一件事：读取已经准备好的状态。网络、磁盘或数据库访问，以及大型 JSON 解析、位图分析、全量集合排序，都放到回调之外去做。

下面的自定义 View 在业务状态变化时预先生成语义文本，节点查询时只需读取已有字段。API 34 及以上版本还可以在节点上声明内容变化的最小处理间隔，供服务采用；这不会自动减少应用发往系统的事件数量。

```kotlin
class PriceTickerView(context: Context) : View(context) {
    fun updatePrice(price: BigDecimal, change: BigDecimal) {
        contentDescription = formatPriceForAccessibility(price, change)
        invalidate()
    }

    override fun onInitializeAccessibilityNodeInfo(info: AccessibilityNodeInfo) {
        super.onInitializeAccessibilityNodeInfo(info)
        info.className = PriceTickerView::class.java.name

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            info.minDurationBetweenContentChanges = Duration.ofMillis(500)
        }
    }
}
```

这个示例把格式化工作放在业务状态更新处：`View.setContentDescription()` 在描述变化时通知无障碍框架，后续节点初始化直接读 View 已保存的属性。`AccessibilityService` 可以读取节点声明的最小间隔，据此限制来自该节点的内容变化事件频率。`setMinDurationBetweenContentChanges()` 适合进度、计时器、行情这类持续变化但无须逐次朗读的节点；间隔按用户能理解的更新节奏设置，焦点、错误、可操作状态和关键结果仍要及时上报。


批量更新时，把真实内容临时设置成 `NO_HIDE_DESCENDANTS` 换来的问题更多：当前焦点节点消失、节点树结构改变，还可能额外触发内容变化。列表更新应该走增量数据加正确的 change type，交给 ViewRoot 或控件库已有的事件合并机制。

#### RecyclerView

标准 RecyclerView 路径里，节点和集合信息主要由当前附着的 item 与 LayoutManager 提供，一次常规节点查询和遍历全部数据项是两回事；自定义 delegate 或 provider 扩展的虚拟层级仍须另外核对。应用侧更常见的额外开销来自这些做法：

- item delegate（列表项无障碍代理）动态拼接复杂描述；
- 每次 bind（绑定数据）都重复安装 delegate，或创建大量 action；
- 使用全量 `notifyDataSetChanged()`，使语义信息和可见内容一起大范围失效；
- item 的语义状态没有随数据更新，导致服务反复调用 `refresh()`。

改法也直接：用 `DiffUtil` / `ListAdapter` 精确更新发生变化的列表项，复用稳定的 delegate，并在业务状态改变时同步更新简洁的 `stateDescription`、文本和 action。


### Compose：按逻辑控件设计 semantics tree（语义树）

Compose 在 UI 树之外维护一棵 semantics tree，供无障碍服务和测试工具读取；哪些 layout node（布局节点）会成为 semantics node，取决于它是否带语义属性。我们给 `Column` 添加 `Modifier.semantics {}` 时，也推不出框架每次都会递归重建这个 `Column` 的全部子树。

分析时要区分：

- **unmerged tree（未合并树）**：保留各个 semantics node，`AccessibilityService` 会结合 `mergeDescendants` 自行处理；
- **merged tree（合并树）**：测试 API 默认使用的视图，会按照 `mergeDescendants` 和 `clearAndSetSemantics` 简化节点。

Material 与 Foundation 中的 `Button`、`clickable`、`toggleable` 已经提供常用语义和合并规则。自定义组件可以减少重复或没有信息价值的节点，但仍要把一项逻辑控件需要的说明和操作完整保留下来：

- 装饰性或重复内容可用 `hideFromAccessibility()`；它保留测试等用途的语义。装饰性 `Icon` / `Image` 可用 `contentDescription = null`，空字符串起不到统一隐藏任意组件的作用；
- 一组文字、图标和单一点击动作可按逻辑合并；
- 子项有独立动作时保留独立节点；
- `clearAndSetSemantics` 会覆盖无障碍服务和测试工具随后看到的子树语义，使用前要验证 TalkBack、Switch Access、Voice Access 以及自动化测试；
- 动画每帧变化但用户无需逐帧感知的数值，不要每帧写入语义属性。

Compose 属于 AndroidX 依赖，性能行为要按项目锁定的 Compose 版本核对，Android 17 的平台 tag 代替不了库版本。

<!-- gracker-diagram: ch07-06-compose-two-semantics-views -->
![Compose 未合并与合并语义树](../../assets/diagrams/ch07/ch07-06-compose-two-semantics-views.png)

图：同一界面可有合并与未合并两种语义视图。合并应服务于逻辑操作；节点更少要以语义和测试正确性都保住为前提。

### AccessibilityService 开发者：缩小订阅与查询范围

如果我们可以修改 `AccessibilityService` 的实现，通常应先检查服务配置和查询策略。

下面假设这是面向残障用户的辅助工具：它只订阅目标包中的点击与窗口切换业务事件，并声明读取窗口内容的能力。`isAccessibilityTool=true` 如实描述用途即可；开销和数据访问范围的调整，要落在事件订阅与 capability 这些实际配置上。缓存维护事件仍按前述独立路径处理。

```xml
<accessibility-service
    android:accessibilityEventTypes="typeViewClicked|typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackSpoken"
    android:notificationTimeout="100"
    android:packageNames="com.example.target"
    android:canRetrieveWindowContent="true"
    android:isAccessibilityTool="true" />
```

需要支持所有应用时，省略 XML 中的 `android:packageNames`，或在运行时把 `packageNames` 设为 `null`。只有需要读取窗口内容时才声明 `canRetrieveWindowContent`。注册服务时还要在 Manifest 的 `<service>` 上用 `android:permission` 要求绑定方持有 `android.permission.BIND_ACCESSIBILITY_SERVICE`。

服务侧建议遵守以下约束：

1. `eventTypes` 只订阅功能需要的类型，运行时场景变化可用 `setServiceInfo()` 调整。
2. 为可合并事件设置合理的 `notificationTimeout`，同时针对 `TYPE_WINDOW_CONTENT_CHANGED` 绕开合并的特殊处理单独实测。
3. 让 `onAccessibilityEvent()` 尽快返回；网络、磁盘、模型推理和大规模解析转到工作线程执行。
4. 优先用事件已有的类型、文本和状态。只有这些信息不够时才读 `event.source`（来源节点），把这次读取也算进查询次数。
5. 避免每个事件都调用 `getRootInActiveWindow()`，也不要从 root 反复扫描寻找同一个节点。
6. 跨线程只传需要的稳定字符串、ID 和业务值，或明确复制的快照，避免持有大对象和过期语义状态。
7. 记录查询 API、缓存命中 / 未命中、返回节点数和业务触发原因，以便和目标应用的 trace 对照。

服务主线程等待节点查询结果期间，该服务收到的其他事件也可能排队。频繁查询 root 节点既会增加目标应用的 UI 线程工作，也会延迟服务自身的反馈。


### 测量条件与 A/B 设计

#### A/B 条件

先把条件钉死：设备、build（系统构建版本）、刷新率、温度、账号数据和交互脚本保持一致，至少比较以下四组条件。

1. 没有目标服务；
2. 只启用目标服务；
3. 目标服务与用户常用服务共同启用；
4. 服务功能不变，但减少 event types（事件类型）、节点查询和后台工作的版本。

要停用用户辅助服务的测试，只能在受控测试设备上进行，并确保用户明确知情；线上产品要改善帧率，从应用和服务自身的配置入手，用户的 `AccessibilityService` 保持原样。

#### Perfetto：定位线程和帧

采 trace 时至少带上 FrameTimeline、应用主线程、`system_server`、`AccessibilityService` 进程、Binder driver、sched、freq，以及应用自定义的业务 slice（时间片标记）——sched / freq 记录线程调度和 CPU 频率，slice 是应用标注的一段工作区间。拿到 trace 后，我们按这条线检查：

- App frame（应用帧）迟到前，是否出现节点查询任务或耗时较长的 `onInitializeAccessibilityNodeInfo()`；
- 事件上报的 oneway Binder 数量与 Parcel 大小是否异常；
- `system_server` 是否忙于窗口计算、服务过滤或其他锁；
- 服务主线程是否停在 `AccessibilityInteractionClient` 中等待结果；
- 节点结果返回后，服务是否立即进入长 CPU、I/O 或 Binder 工作。

`BinderProxy.transactNative` 能证明的只有这里发生了一次 Binder 调用；调用目的要结合 interface / method（接口与方法）、调用进程和回调时序来认。事件上报和节点查询方向相反，我们认出具体路径之后再往下归因。


#### accessibility trace 的启用条件

`userdebug` 和 `eng` 构建带有面向调试和工程验证的系统能力，可以启用专用的 accessibility trace。下面的命令只打开相关接口类型，避免其他无障碍调用占满 trace。

```bash
adb root
adb shell cmd accessibility start-trace -t \
  IAccessibilityManager \
  IAccessibilityServiceConnection \
  IAccessibilityInteractionConnection \
  IAccessibilityInteractionConnectionCallback \
  AccessibilityService

# 复现目标操作

adb shell cmd accessibility stop-trace
adb pull /data/misc/a11ytrace/a11y_trace.winscope
```

r1 源码明确禁止在面向普通用户发布的 user build 上启用这项 trace。要看客户端按 ID 查询是否命中缓存，我们可以在 `-t` 的类型列表里加上 `AccessibilityInteractionClient`：命中时，客户端会在启用相应追踪的路径上记录 `findAccessibilityNodeInfoByAccessibilityId cache`；没看到这条记录，就回头核对客户端追踪有没有生效、有没有向系统发出对应的查询。

停止命令会异步写入 Winscope 文件，我们拉取前要先确认文件已经生成。Tracing 会记录调用参数、线程和调用栈，本身也会增加运行开销，因此只适合短时间定位问题。


#### dumpsys 的用途与局限

`adb shell dumpsys accessibility` 可以查看当前用户处于 bound、enabled、binding 或 crashed 状态的服务，也就是已连接、已启用、正在连接或已崩溃的服务；每个 bound service 的 dump 会列出 label、feedback type、capabilities、event types、`notificationTimeout` 和 accessibility button 请求。

配置查到这里就够了，事件率和查询率要换一条路来测。AOSP dump 提供的是配置视图，通用的“Event Dispatch Statistics”或“Interaction Connection Pool”计数器它并不输出，在 AOSP 设备上需要通过 trace、自有计数或服务日志来测。厂商版本如果扩展了字段，应在报告中标明 build。

### 归因表

我们把常见现象、还需要补齐的信息和更可能的负责位置放在下表里。

| 现象 | 还缺的证据 | 更可能的负责位置 |
|---|---|---|
| App 主线程长时间执行节点回调 | 查询来源、node / provider、prefetch、返回数量 | App 自定义 View、Compose adapter 或 WebView provider |
| App 有大量短 oneway event transaction | 事件类型、source、文本大小、ViewRoot 合并 | App 事件设计或高频状态更新 |
| 服务主线程停在 <code>Accessibility<wbr>Interaction<wbr>Client</code> | cache miss、目标窗口、callback 时间 | 目标 App UI、`system_server` 路由或服务查询策略 |
| 服务收到事件后长时间运行 | <code>on<wbr>Accessibility<wbr>Event()</code> 后续 CPU/I/O | AccessibilityService 实现 |
| `system_server` 中 A11yMS 段变长 | bound service 数、窗口计算、锁和 CPU 调度 | framework、WMS 或设备系统实现 |
| 开启 touch exploration 后输入节奏变化 | `InputFilter`、手势 / 按键配置、事件与帧 | Accessibility input path（无障碍输入路径），不能只看节点树 |

归因要落到具体路径上：“无障碍开启时更慢”只是起点，我们写报告时要说清事件、查询、节点、服务或输入中的哪条路径发生了变化。

### 运行时上下文与隐私

`AccessibilityManager.isEnabled()` 查询的是框架当前是否启用了无障碍事件发送，适合作为监控上下文。节点查询、输入辅助和具体服务的完整能力，要配合其他信息一起看。Javadoc 也提醒过：产品 UI 或交互行为的调整要另找依据——专门设置的分支往往测试不足，辅助技术用户反而拿到维护较差的体验。

性能监控可把以下信息作为受控实验上下文：

- `accessibility enabled` 状态；
- `touch exploration enabled` 状态；
- 当前页面是否包含 SurfaceView、WebView、Compose 或大量虚拟节点；
- 测试设备上启用服务的数量和反馈类型。

`getEnabledAccessibilityServiceList()` 会发起跨 Binder 查询，调用位置放在低频路径上。启用哪些服务还可能暴露敏感的设备使用状态，线上采集前要过隐私评审，优先记录匿名化的能力类别和数量，服务组件名这类可定位到具体应用的标识留在设备本地。


### Android 12—17 版本边界

- **Android 12 / API 31**：`AccessibilityServiceInfo.isAccessibilityTool()` 成为公开 API，系统可以区分面向残障用户的辅助工具和其他服务。
- **Android 13 / API 33**：新增节点 prefetch strategy 与 `MAX_NUMBER_OF_PREFETCHED_NODES = 50`；多项 `obtain()` / `recycle()` 对象池 API 被废弃。
- **Android 14 / API 34**：新增 `setMinDurationBetweenContentChanges()` 和 accessibility data sensitive（无障碍数据敏感）能力，为高频内容节流和敏感事件过滤提供公开接口。
- **Android 17 / API 37**：事件通过 `oneway` 的 `sendAccessibilityEvent()` 上报，服务连接按配置过滤和延迟投递。需要目标应用生成节点时，工作通常落在 ViewRoot looper 上。50 个节点的上限只针对预取结果列表。

平台版本代替不了 `AccessibilityService`、TalkBack、Compose、WebView 和厂商 framework 的具体版本。任何以百分比表示的性能结论都应附带设备、服务版本、页面、交互过程和 trace 条件，换一台设备就要重新验证。



### 无障碍源码与资料

- [`AccessibilityEvent.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/accessibility/AccessibilityEvent.java) 与 [`AccessibilityService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/accessibilityservice/AccessibilityService.java)：已停用对象池、缓存维护事件与业务回调门控。

- [`AccessibilityManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/accessibility/AccessibilityManager.java) 与 [`IAccessibilityManager.aidl`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/accessibility/IAccessibilityManager.aidl)：客户端状态、相关事件过滤和 `oneway` 上报。
- [`AccessibilityManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/accessibility/java/com/android/server/accessibility/AccessibilityManagerService.java)：事件安全检查、窗口更新与 bound service 分发。
- [`AbstractAccessibilityServiceConnection.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/accessibility/java/com/android/server/accessibility/AbstractAccessibilityServiceConnection.java)：事件类型、包名、敏感数据、重要性与 `notificationTimeout` 处理。
- [`AccessibilityInteractionClient.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/accessibility/AccessibilityInteractionClient.java) 与 [`AccessibilityInteractionController.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/AccessibilityInteractionController.java)：cache、5000 ms 等待、ViewRoot handler、节点创建和 prefetch。
- [`AccessibilityRecord.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/accessibility/AccessibilityRecord.java)、[`AccessibilityCache.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/accessibility/AccessibilityCache.java) 与 [`AccessibilityTrace.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/accessibilityservice/AccessibilityTrace.java)：`getSource()` 的查询入口、缓存读写用的 ID 和客户端追踪类型。
- [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java) 与 [`View.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java)：事件上报、窗口内容变化合并与节点初始化。
- [`AccessibilityNodeInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/accessibility/AccessibilityNodeInfo.java) 与 [`AccessibilityServiceInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/accessibilityservice/AccessibilityServiceInfo.java)：prefetch、最小内容变化间隔、事件订阅与服务配置。
- [`AccessibilityTraceManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/accessibility/java/com/android/server/accessibility/AccessibilityTraceManager.java) 与 [`AccessibilityController.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/AccessibilityController.java)：trace 命令、user build 限制与输出文件。
- [AccessibilityManager API](https://developer.android.com/reference/android/view/accessibility/AccessibilityManager)、[AccessibilityServiceInfo API](https://developer.android.com/reference/android/accessibilityservice/AccessibilityServiceInfo) 与 [创建 AccessibilityService](https://developer.android.com/guide/topics/ui/accessibility/service)：公开接口契约。
- [Compose semantics](https://developer.android.com/develop/ui/compose/accessibility/semantics) 与 [merging/clearing](https://developer.android.com/develop/ui/compose/accessibility/merging-clearing)：merged / unmerged tree 与语义的合并、清除。


## 内容捕获、自动填充与视图结构传输

ContentCapture 和 Autofill 的开销要先和无障碍分开看：无障碍服务面向交互辅助，ContentCapture 和 Autofill 面向内容理解与字段填充。三者都可能遍历同一棵视图树，但开关状态、触发条件和归因方法，我们要各自独立判断。

入口先分清：ContentCapture 持续向系统选定的服务报告页面内容变化；Autofill 由会话、字段焦点和显式请求等条件触发，需要新结构或响应时采集快照，也可以复用上下文。遍历是否发生、发生几次都由触发条件决定：一次焦点变化可能触发遍历，也可能只是复用上下文；一个会话可能采集一次，也可能采集多次。数据模型和进程路径随之不同。

密码管理器、IME 和 WebView 同时参与时，我们要分别判断每条路径产生了什么开销。

### 三个容易混在一起的数据模型

我们分析前先区分三套框架及其数据对象：

| 框架 | 主要数据对象 | 生成方式 | 常见消费者 |
|---|---|---|---|
| Accessibility | `AccessibilityEvent`、<code>Accessibility<wbr>Node<wbr>Info</code> | 事件上报；服务按需查询节点 | TalkBack、Switch Access、自动化工具 |
| ContentCapture | `ContentCaptureEvent`、轻量 `ViewNode` / `ViewStructure` | 初始结构报告；View 出现、消失、文本变化等增量事件 | 系统选中并授权的 <code>Content<wbr>Capture<wbr>Service</code> |
| Autofill | `AssistStructure`、`FillRequest` | Autofill 会话触发后采集应用窗口结构 | `AutofillService`、密码管理器、Credential Manager 相关提供方 |

ContentCapture 的常规采集走自己的 `ContentCaptureEvent` 和轻量 `ViewNode`，增量变化时并不重建完整的 `AssistStructure`；承载完整结构快照的是 Autofill 管线。三者混在一起统称“无障碍全树扫描”时，请求由谁发起、工作在哪个线程执行就看不清了，对应的优化位置也随之丢失。


下图给出 ContentCapture 和 Autofill 的主要调用方向。

<!-- gracker-diagram: ch07-06-contentcapture-autofill-directions -->
![ContentCapture 与 Autofill 的主要调用方向](../../assets/diagrams/ch07/ch07-06-contentcapture-autofill-directions.png)

图：两列各有会话和授权条件。ContentCapture 连接建立后事件直送服务；Autofill 由系统请求应用构建结构并路由给提供方，相邻的工作要按各自的触发者分开认。

<details>
<summary>对应 Mermaid 源码（保留，可展开）</summary>

```mermaid
flowchart LR
    subgraph App["目标应用进程"]
        Draw["首次 draw 成功路径 + capture gates"]
        CCUI["UI thread<br/>ContentCapture ViewStructure"]
        CCBG["BackgroundThread<br/>queue / merge / flush"]
        Focus["View focus / requestAutofill"]
        AFM["AutofillManager"]
        ATH["ActivityThread<br/>handleRequestAssistContextExtras"]
        AS["AssistStructure<br/>View traversal"]
    end

    subgraph System["system_server"]
        CCMS["ContentCaptureManagerService<br/>session broker"]
        AFMS["Autofill Session"]
        ATM["ActivityTaskManager<br/>assist request"]
    end

    subgraph Providers["服务进程"]
        CCS["ContentCaptureService<br/>main looper"]
        AFS["AutofillService / password provider"]
        IME["IME inline suggestions"]
    end

    Draw --> CCUI --> CCBG
    CCMS -->|"direct service binder"| CCBG
    CCBG -->|"oneway sendEvents"| CCS

    Focus --> AFM
    AFM -->|"oneway call + result receiver"| AFMS
    AFMS --> ATM --> ATH --> AS
    AS -->|"结构 + 传输通道"| ATM --> AFMS
    AFMS -->|"ensureData / FillRequest"| AFS
    AFMS <-->|"可选 inline request / response"| IME
```

</details>

看这张图的走向：ContentCapture 会话由 `system_server` 协调，连接建立后，应用通过服务提供的 direct Binder 直接发送事件批次，无须每一批再过一遍 `system_server`。Autofill 的结构请求则由 `system_server` 发回应用，在应用主线程采集完成后再送给数据提供方。两条路径可能在同一时间窗口出现；时间重叠只说明两边都在工作，是否重复采集了同一份结构，要从各自的数据对象和触发条件确认。

### ContentCapture：初始 UI 遍历与后台事件管线

#### `system_server` 负责会话，事件直送服务

排查时先确认 Activity 能拿到 `ContentCaptureManager`，再看 `isContentCaptureEnabled()` 和服务的 allowlist（允许列表）。服务可以只允许某个包里的部分 Activity。r1 中，主会话尚未建立时，`isContentCaptureEnabled()` 也可能返回 `true`，所以连接有没有就绪，还要看主会话是否已经建立。

Activity 创建时，非 lite 模式的 `ContentCaptureManager` 通过主会话调用 `IContentCaptureManager.startSession()`，请求 `ContentCaptureManagerService` 建立会话。这个 AIDL 接口是 `oneway`。系统检查用户、组件和访问范围，`ContentCaptureService` 建立会话后通过 `IResultReceiver` 把状态和 `IContentCaptureDirectManager` Binder 返回给应用。

有了 direct Binder，后续事件就无须逐批经过 `system_server`：`MainContentCaptureSession` 调用 direct interface（直连接口）的 `sendEvents()`，把装有一批 `ContentCaptureEvent` 的 `ParceledListSlice` 直接发往 `ContentCaptureService`，这个接口同样是 `oneway`。

<!-- gracker-diagram: ch07-06-contentcapture-broker-and-direct -->
![ContentCapture 会话代理与事件直连](../../assets/diagrams/ch07/ch07-06-contentcapture-broker-and-direct.png)

图：系统代理决定会话与连接，后续 sendEvents 由应用直达 ContentCaptureService。oneway 返回和服务 main looper 处理完成是两个不同的时点。

应用仍要创建事件、复制文本、写入 Parcel 并提交 Binder 事务。一个批次也可能对应多笔事务：如果首个 Parcel 没装下整个列表，`BaseParceledListSlice` 会附上一个 Binder，接收端在解包时通过它同步取回剩余条目。trace 里看到服务进程反向调用应用时，可以对照批次大小和调用栈，区分这段取数和后续的服务主线程回调。

#### UI 线程上的初始结构生成

`ViewRootImpl` 在 `performDraw()` 的成功路径上检查初始报告标志，标志有效才调用 `performContentCaptureInitialReport()`。此时绘制路径走通了，画面未必已经上屏。

打开 `view` 追踪时，ViewRoot 确认采集已启用就开始记录 `dispatchContentCapture() for ...`，再调用根 View 的 `dispatchInitialProvideContentCaptureStructure()`。根 View 在这个方法里检查自身的 importance 和 session，任一检查不通过就返回。所以 trace 里有这段 slice，也可能没遍历子树。

通过检查后，`ViewGroup.dispatchProvideContentCaptureStructure()` 才会遍历允许采集的子节点，各节点通过 `onProvideContentCaptureStructure()` 填充自己的结构信息。

这段工作属于 ViewRoot 的一次 traversal 路径。自定义 View 如果在回调中访问磁盘、数据库或网络，或者临时解析大型对象，会直接延长这次主线程任务。

<!-- gracker-diagram: ch07-06-contentcapture-initial-report-gates -->
![ContentCapture 初始遍历的入口与门控](../../assets/diagrams/ch07/ch07-06-contentcapture-initial-report-gates.png)

图：初始报告在 ViewRoot 绘制成功路径中执行，经过启用、根节点和 session 检查后遍历；回调耗时会延长对应 UI 任务。

遍历范围由 `importantForContentCapture` 和 View 的启发式判断共同决定。`no` 只排除当前节点，框架仍可能访问它的子节点；`noExcludeDescendants` 才是整棵子树都不参与采集。父节点一旦用了 exclude-descendants（排除后代）模式，子节点即使显式设置为重要，也回不到这次采集里。

<!-- gracker-diagram: ch07-06-contentcapture-importance-pruning -->
![ContentCapture 的节点与子树范围](../../assets/diagrams/ch07/ch07-06-contentcapture-importance-pruning.png)

图：普通容器 no 只排除自身，重要后代仍可被寻找；exclude-descendants 模式由祖先约束后代。根节点初始报告还有独立入口检查。

#### 后续变化按 traversal 批量转交

初始结构之后，View 的出现、消失和交互变化先记录在 `AttachInfo` 中。`ViewRootImpl` 在 traversal 结束阶段调用 `notifyContentCaptureEvents()`，按队列分开处理：交互事件把 `AutofillId` 交给后台线程，消失事件也只需 ID。新出现的 View 才需要主会话通过 `mUiHandler` 准备 `ViewStructure`，随后交给应用进程的 `BackgroundThread`。r1 的 `mUiHandler` 绑定应用主 looper，普通应用窗口通常与它同线程，自建 ViewRoot 要单独确认。

<!-- gracker-diagram: ch07-06-contentcapture-dynamic-thread-handoff -->
![动态 ContentCapture 的两类入口与线程切换](../../assets/diagrams/ch07/ch07-06-contentcapture-dynamic-thread-handoff.png)

图：动态 View 报告先准备结构，再交给后台；文本等通知还可经过独立事件队列。消失 ID 不需要重建对应 View 结构，图省略交互类细节。

- `ConcurrentLinkedQueue` 接收来自不同线程的事件；
- 输入法仍在组合候选文本期间产生的 composing 事件，可以与同一节点的待发事件合并；
- 连续的 disappeared 事件可合并为一个带多个 ID 的事件；
- buffer 达到 `maxBufferSize`，或遇到会话开始、结束，显式 flush、idle timeout、text-change timeout 时发送。这里的 flush 表示尝试发送当前缓冲批次。空批次、禁用状态或 direct Binder 尚未就绪时可能返回或延后，服务端有没有收到、处理到哪一步，要看服务侧的记录；
- 批次通过 direct `oneway` Binder 进入 ContentCaptureService。


我们分析 ContentCapture 性能时要两头看：UI 线程上的 `ViewStructure` 准备，后台线程上的事件合并、Parcel 写入和 Binder 发送。只看到其中一侧，开销落在哪里就还是个问号。

r1 还存在按 flag 与采集条件启用的桥接路径：`newHeuristicsForImportanceEnabled()` 可让部分非 TextView 的结构准备调用 `View.createAccessibilityNodeInfo()` 补充描述；`enableExportAssistVirtualNodeToCcapi()` 配合 provider 与相应 condition 时，可在 ContentCapture 后台线程导出虚拟子节点。这条桥接服务于 ContentCapture 自己的结构描述，促成它的是 flag 和采集条件，与服务发起的无障碍查询、`AccessibilityEvent` 驱动的常规采集都对不上号。看到节点回调时，我们先核对实际调用栈、flag 和线程。

<!-- gracker-diagram: ch07-06-contentcapture-optional-node-bridge -->
![ContentCapture 可选节点语义桥接](../../assets/diagrams/ch07/ch07-06-contentcapture-optional-node-bridge.png)

图：r1 可按开关复用节点语义或导出虚拟子节点；这条路径服务于 ContentCapture 自己的结构描述，常规事件模型保持原样，AccessibilityService 那边的查询另有入口。

#### 服务主线程上的回调分派

批次到达服务端后，`ContentCaptureService` 的 direct Binder stub（接收 Binder 调用的服务端对象）把消息投递到服务进程的 main looper，再按事件类型分派：普通内容事件进入 `onContentCaptureEvent()`，会话创建、销毁则交给对应的生命周期回调。回调里如果有大规模解析、同步 I/O 或模型推理，后续消息就可能在主线程排队。要判断 Binder 是否也有积压，得另看事务的提交、接收和返回时间。

<!-- gracker-diagram: ch07-06-contentcapture-service-main-queue -->
![ContentCaptureService 的回调队列](../../assets/diagrams/ch07/ch07-06-contentcapture-service-main-queue.png)

图：内容与生命周期回调在服务主 looper 分派。服务回调慢首先影响其队列与反馈，是否进一步影响 App，仍要看传输和调度两方面的记录。

同样数量的 View，节点字段、文本长度和虚拟层级都可能不同。比较 ContentCapture 的结构大小和耗时时，还要记录更新频率、服务配置和设备 CPU。

### Autofill：会话等待、AssistStructure 与提供方响应

#### Autofill 的触发入口

支持自动填充的标准 View 获得焦点、满足触发条件时，会间接调用 `AutofillManager.notifyViewEntered()`。自定义控件也可以在用户明确选择自动填充时调用 `requestAutofill()`。View 树建好并不会自动触发一次完整采集；焦点变化后是否要取新结构，还得看会话状态。

`IAutoFillManager` 是 `oneway` 接口，但 `AutofillManager` 在需要注册客户端或启动会话时，会分别传入 `SyncResultReceiver` 等结果。`addClient()` 等的是客户端状态标志，比如 Autofill 是否启用；`startSession()` 等的是会话 ID 等结果。两处等待各有 5000 ms 的超时预算，都不等提供方生成填充建议。

焦点事件通常来自 UI 线程。看到主线程停在 `SyncResultReceiver` 时，我们先看上层调用栈，分清在等注册还是在等会话，再沿 Binder flow（跨进程调用流）查 `system_server`。正常耗时以实测为准。

#### AssistStructure 在应用主线程采集

会话建立后，Autofill Session 需要新结构时通过 `ActivityTaskManager.getService().requestAutofillData()` 请求应用提供 assist data（辅助上下文数据）。应用的 `ActivityThread.handleRequestAssistContextExtras()` 在主线程创建 `AssistStructure`，记录窗口和可填充节点的结构快照。常规采集路径枚举 Activity 的 ViewRoot，调用根 View 的 `dispatchProvideAutofillStructure()`：

1. `View.onProvideAutofillStructure()` 写入资源 ID、尺寸、可见性、autofill type、hints、value 等字段；
2. `View.onProvideAutofillVirtualStructure()` 允许 WebView、自绘控件等暴露没有对应实体 View 的虚拟节点；
3. `ViewGroup` 选择需要进入结构的子节点并递归采集；
4. `ActivityThread` 记录 acquisition start / end（采集开始 / 结束），再把结构的传输通道报告给 `system_server`。

<!-- gracker-diagram: ch07-06-autofill-assist-main-thread -->
![Autofill 主线程结构采集与通道报告](../../assets/diagrams/ch07/ch07-06-autofill-assist-main-thread.png)

图：ActivityThread 处理 Autofill 类型的 assist 请求时创建结构，枚举窗口并调用结构回调。采集时间戳结束后仍可能存在异步补齐和多轮取数。

这些回调和应用 UI 工作共享线程。Autofill 的虚拟子节点可以异步填充：先在父结构上调用 `setChildCount()` 或 `addChildCount()` 预留位置，再用 `asyncNewChild(index)` 创建子结构，填完后对这个子结构调用一次 `asyncCommit()`。ContentCapture 的轻量 `ViewStructure` 不支持这套异步子节点接口。

传输通道开始写结构时，`AssistStructure.waitForReady()` 才等待尚未提交的子节点，预算为 5000 ms。普通跨进程读取中，等待落在应用处理取数请求的 Binder 线程上；超时后传输头中的窗口数为 0。`ActivityThread` 的 acquisition start / end 只记录前面的采集阶段，异步补齐、分段传输和提供方响应的耗时要另计。

<!-- gracker-diagram: ed07-06-three-wait-budgets -->
![三个5000ms等待预算的调用方向与线程范围](../../assets/diagrams/ch07/ed07-06-three-wait-budgets.png)

图：三行是独立调用路径：服务线程在同步路由返回后等节点结果，Autofill 调用线程按需等客户端状态/session ID，AssistStructure 惰性取数时，应用处理 Binder 请求的线程可等异步子节点。各自 5000 ms 是阶段保护预算，加起来估不出正常或端到端耗时。节点超时不取消应用任务，会话结果也不等全部建议生成。虚拟子节点超时可令传输头窗口数为 0，主线程 acquisition 之后的等待、分段传输与提供方响应仍需另计。

#### 大结构的分段传输

`Session.AssistDataReceiverImpl.onHandleAssistData()` 调用 `ensureDataForAutofill()`，沿应用提供的传输通道取回结构。r1 的 `ParcelTransferWriter` 每写完一个条目才检查 `out.dataSize() > IBinder.MAX_IPC_SIZE`。超过阈值时写入续传令牌，接收方凭令牌请求下一段。单个字段或节点过大，仍可能导致传输失败。取数成功后，系统把结构放进 `FillContext`，再创建 `FillRequest`。

排查大结构时，可以从应用进程的 `Flattened partial assist data` 和 `Flattened final assist data` 日志看每段的字节数、窗口数和 View 数。按同一次取数把各段对齐，再结合文本规模、主线程采集时长和 Binder 往返次数，区分遍历、字段复制和序列化、反序列化的开销。

<!-- gracker-diagram: ch07-06-assiststructure-chunked-transfer -->
![AssistStructure 的惰性分段取数](../../assets/diagrams/ch07/ch07-06-assiststructure-chunked-transfer.png)

图：结构先报告通道，系统再按片段读取；应用通道端等待异步子节点并写数据。分段控制批次体积；检查发生在写入之后，异常大的单个 entry 仍有传输失败的风险。

#### 密码管理器、IME 与结构采集的关系

用户选中的 `AutofillService` 通常由密码管理器提供。IME inline suggestions（输入法内联建议）是展示 Autofill 数据集的一条可选路径。提供方需要在服务 XML 中声明 `supportsInlineSuggestions`，IME 也要支持。当前请求允许内联展示时，Autofill Session 向 IME 获取 `InlineSuggestionsRequest`，随 `FillRequest` 交给提供方，再协调建议的渲染与 IME 展示。不支持或请求为空时，仍可走其他建议 UI 路径。

这组协作会增加 `system_server`、提供方、IME 和渲染服务之间的 IPC 与等待，也可能与键盘显示动画重叠。好在这条协作建立在现成结构上：IME 无须为此单独再建一份 `AssistStructure`，主、次提供方路径也可以复用已有的 `FillContext`，提供方数量与应用 View 树的遍历次数之间没有换算关系。

<!-- gracker-diagram: ch07-06-autofill-inline-optional-path -->
![Autofill 与 IME 的可选 inline 协作](../../assets/diagrams/ch07/ch07-06-autofill-inline-optional-path.png)

图：inline 是可选展示路径，IME 参与内联请求与建议展示，无须为此独立再建一份 AssistStructure。候选晚到应沿系统、提供方、IME 与渲染分段取证，遍历次数与提供方数量之间没有换算关系。

IME 自身的启动、`InputConnection` 和窗口动画问题见 [3.5 InputMethodManager 与软键盘性能](../../part1-fundamentals/ch03-input/05-input-method-manager-performance.md)。Binder 等待和异步事务容量可结合 [1.9 Android IPC 全景与 Binder 性能](../../part1-fundamentals/ch01-architecture/09-ipc-binder-performance.md) 继续分析。

### 把成本按线程和进程拆开

下表把 ContentCapture 和 Autofill 的工作按线程和进程位置拆开，并给出各自的 trace 表现。

| 位置 | ContentCapture | Autofill | trace 中的表现 |
|---|---|---|---|
| 应用 UI 线程 | 初始结构遍历；动态节点的 `ViewStructure` 准备 | 按需等待注册或会话结果；遍历 View 树构建 `AssistStructure` | frame / traversal 延长、主线程 waiting 或 Runnable |
| 应用后台线程 | 事件合并、buffer、Parcel、direct Binder | 通常不负责遍历标准 View 的 `AssistStructure` | `BackgroundThread` CPU、Binder transaction |
| `system_server` | 会话、allowlist、服务连接 | Session、assist request、`FillContext`、IME 协调 | Autofill / ATM handler、Binder、锁与调度 |
| <code>Content<wbr>Capture<wbr>Service</code> | 主线程逐个处理增量事件 | 无 | 服务 main looper 积压 |
| `AutofillService` / 密码提供方 | 无 | 解析 `FillRequest`、生成 dataset、处理认证 | provider CPU / I/O、response latency |
| IME | 无 | inline request、展示与交互 | IME main/render、窗口动画 |

应用 UI 线程出现长任务时，我们先看调用栈。ContentCapture 初始报告在 ViewRoot 的 traversal 里，Autofill 采集通常由 `ActivityThread` 处理另一条消息，后者也可能让下一帧的 traversal 晚开始。后台 `sendEvents()` 变长时，检查事件批次、Parcel 和 Binder 异步压力。

如果建议出现得晚而 App frame 正常，我们就继续分解系统路由、提供方响应、IME 与建议渲染的时延，用分段记录锁定主要耗时方。App 帧正常只说明当前样本未观察到对应的帧异常，其他应用侧工作与跨进程等待仍要检查。端到端时延按链路分段记录，与 App 渲染卡顿分开看。

### 应用侧结构设计

#### 让登录字段保留明确语义

下面的 XML 为登录字段提供稳定的 hints（字段类型提示），并把纯装饰图片声明为对 ContentCapture 与 Autofill 不重要。ContentCapture 的常规遍历据此过滤；Autofill 的实际包含范围仍受请求 flags 和设备选项影响，这份 XML 只是第一步，两套结构是否都删掉了该节点，我们还要按请求模式核对。

```xml
<LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="vertical">

    <ImageView
        android:layout_width="match_parent"
        android:layout_height="96dp"
        android:importantForAutofill="no"
        android:importantForContentCapture="no"
        android:src="@drawable/login_decoration" />

    <EditText
        android:id="@+id/username"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:autofillHints="username"
        android:importantForAutofill="yes"
        android:inputType="textEmailAddress" />

    <EditText
        android:id="@+id/password"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:autofillHints="password"
        android:importantForAutofill="yes"
        android:inputType="textPassword" />
</LinearLayout>
```

`autofillHints` 帮助提供方稳定识别字段用途，系统该做的结构采集一样要做；用户名、密码、地址和银行卡这些待自动填充的字段完整保留，缩小结构的工作交给纯装饰内容。

只有在整块 UI 都没有可填充字段或可采集内容时，才值得考虑在容器上用 `noExcludeDescendants`：ContentCapture 会据此排除整棵子树，之后其中新增的有效内容服务也看不到了。Autofill 的同名模式表达相同意图，但请求 flags 和系统配置选项仍可能要求包含更多节点，复用组件和动态页面都要覆盖回归测试。

Android 14 / API 34 起，`View.isImportantForAutofill()` 的文档把焦点触发和结构收录分开了：是否触发还看其他 View 属性和优化条件；结构可以包含所有 importance 取值的 View，包括 `no` 和 `noExcludeDescendants`。

要确认 r1 里某个子节点为什么被收进来，先查 `AssistStructure`。手动请求、compat mode（兼容模式）或 PCC detection（Autofill 的字段分类检测流程）会设置 `AUTOFILL_FLAG_INCLUDE_NOT_IMPORTANT_VIEWS`。即使没设这个标志，`ViewGroup.populateChildrenForAutofill()` 仍会检查子节点的 importance、WebView 和字段特征以及设备配置。所以 `importantForAutofill` 的定位是语义提示，和隐私开关是两回事。

<!-- gracker-diagram: ch07-06-autofill-importance-request-gates -->
![Autofill 结构范围的组合判断](../../assets/diagrams/ch07/ch07-06-autofill-importance-request-gates.png)

图：字段类型提示改善识别，不省略系统必要采集。实际结构由 importance、请求 flags、View 属性与设备选项组合决定，回归应覆盖相关请求模式。

#### 保持结构回调纯内存

`onProvideAutofillStructure()`、`onProvideAutofillVirtualStructure()` 和 `onProvideContentCaptureStructure()` 应当只读取已经准备好的 UI 状态。以下工作应移出回调：

- 数据库、文件、网络和跨进程查询；
- 为描述临时解码图片或解析整份文档；
- 对全量业务集合排序、去重或格式转换；
- 等待锁、`Future` 或主线程之外的渲染进程；
- 每次回调重新构造不变的 hints、资源映射和长文本。

自绘控件要保持虚拟节点的 `AutofillId` 稳定，让框架在多次请求间认得出同一个节点。Autofill 需要能识别待填字段，ContentCapture 还可能需要页面中没有交互动作的文本。两者不要共用一条「只报可交互节点」的过滤规则。

自己维护虚拟层级时，ContentCapture 的出现和消失通知有不同的版本要求：

- 节点出现：Android 12、13 上按挂接顺序逐个调用 `notifyViewAppeared()`。API 34 起可按这个顺序把多个 `ViewStructure` 放进列表，一次调用 `notifyViewsAppeared()`。r1 仍会逐项生成通知，所以事件数和 Binder 事务数都要按实际发生的去数，一次调用本身给不出这两个数。
- 节点消失：`notifyViewsDisappeared()` 从 API 29 就可用。传入非虚拟宿主 View 的 `AutofillId` 和非空的虚拟子节点 ID 数组。r1 会根据兼容性开关决定是否在这组通知前后加上视图树事件。应用的 target SDK 从 34 起默认启用这个开关。

#### 避免重复触发

标准 `TextView`、`EditText` 和常见 View 已经接入 Autofill 与 ContentCapture。自定义组件只有在以下情况中才需要补充通知：

- 虚拟节点进入、离开或值改变；
- 自绘文本发生用户可感知的语义变化；
- 用户明确选择“自动填充”操作；
- 子 ContentCaptureSession 的上下文发生切换。

反过来，每次 `onDraw()`、动画帧，或数据没有变化的 bind 都去调 `requestAutofill()`、`notifyValueChanged()` 或 ContentCapture 文本通知，就纯属浪费；焦点在相邻节点间反复切换，也会产生额外的会话更新、结构请求或建议 UI 显示与隐藏。


`ContentCaptureManager.getContentCaptureConditions()` 用带超时的结果接收器查询系统服务。浏览器可以根据 URL 条件判断是否报告虚拟页面，这条查询安排在低频路径上调用即可。

### 隐私控制与性能路径

普通应用通过 `ContentCaptureManager` 和 `ContentCaptureSession` 报告内容。接收端 `ContentCaptureService` 是 `@SystemApi`，不在普通应用的公开 SDK 中。r1 查找非临时服务时只匹配系统应用，还会检查服务是否要求绑定方持有签名级权限 `android.permission.BIND_CONTENT_CAPTURE_SERVICE`。普通应用无须向用户申请这项权限。

`ContentCaptureManager.setContentCaptureEnabled()` 在 API 37 已弃用。r1 中，弃用 flag 和针对 target SDK 37 及以上应用的兼容性变更同时启用时，这个调用不再生效。即使调用仍然有效，设备重启后也不会保留设置。官方建议面向 SDK 37 及以上的应用改用 `WindowManager.LayoutParams.FLAG_SECURE` 让敏感窗口退出内容捕获。它同时限制截图和非安全显示，不适合当性能开关。

r1 的 `ViewStructure` 采集路径还可用 `importantForContentCapture` 控制页面内的报告范围。Autofill 要单独看：在 `AssistStructure.WindowNode` 的 Autofill 分支里，仅有 `FLAG_SECURE` 仍可继续调用 `dispatchProvideAutofillStructure()`。密码字段需要自动填充时，应保留正确的字段语义，再按字段敏感性、请求 flags、允许值和填充或保存阶段核对框架交给所选提供方的数据；这几项核对给不出“提供方永远接触不到密码等值”的保证。


### WebView 与跨框架页面

WebView 可以通过 `onProvideAutofillVirtualStructure()` 向 Autofill 暴露 HTML 虚拟节点，也可以通过 `ContentCaptureSession` 报告虚拟页面内容——“WebView 会绕过系统 Autofill”这种笼统说法站不住脚。

同一 WebView 同时参与两条管线时，成本可能包含：

- Autofill 会话触发的一次 AssistStructure 与虚拟节点构建；
- ContentCapture 初始结构及后续增量事件；
- WebView 渲染进程准备虚拟节点的语义数据；
- provider、IME 与 ContentCaptureService 各自的处理。

是否存在重复计算，取决于 WebView 的版本和实现，所以我们同时记录 WebView provider 版本、页面 DOM（文档对象模型）规模、虚拟节点数、目标字段、ContentCapture 采集条件和 Autofill request ID，再从 trace 判断哪条路径占用了 UI 线程。


### 观测与复现

#### Perfetto 中使用源码存在的标记

采 Perfetto trace 时打开 `view`、`am`、`wm` 这些 atrace 类别，并启用 app、`system_server`、provider 和 IME 的线程调度与 Binder 数据。源码里能直接对应到实现位置的 slice 包括：

- `dispatchContentCapture() for ...`：ViewRoot 已进入初始报告路径，是否遍历子树还要核对根节点检查和结构回调；
- `flushContentCapture for ...`：ViewRoot 焦点相关的 flush 调用范围，服务侧处理是否完成，要看服务侧的记录；
- `sendEventAsync`：ContentCapture 后台处理 view-tree appearing / appeared 事件之间的异步标记，跨进程端到端采集时长要另行计量；
- `notifyContentCaptureEvents`：应用 `BackgroundThread` 处理动态结构事件，不覆盖此前的主 looper 结构准备。交互事件另看 `notifyContentCaptureInteractionEvents`；
- `handleRequestAssistContextExtras`：应用主线程处理 assist 请求的入口；Autofill 是其中一种 request type，同一标记还服务其他 assist 用途，归因时先确认 request type。

设备上出现其他标记时，先确认是 framework、厂商组件、提供方还是应用在打点，再用调用栈和 Binder flow 对照请求方向。


#### dumpsys 确认服务与会话

下面的命令用于确认当前设备上两套服务的启用状态、会话和配置，输出字段可能随厂商 build 变化。

```bash
adb shell dumpsys content_capture
adb shell dumpsys autofill
```

`dumpsys` 适合确认“哪个服务、哪个会话、使用了哪些配置选项”，代替不了帧时间、线程 slice、Binder flow 和结构规模数据。输出里可能有账号、字段、组件或采集条件等敏感信息，分享前要脱敏。

#### 一轮可复核的 A/B

使用受控测试用户并固定 provider 版本，保持设备温度、刷新率、页面数据、IME、账号和输入脚本一致，至少采集以下五组条件：

1. 页面进入但不聚焦 Autofill 字段；
2. 聚焦字段并等待 provider 建议；
3. 开启与关闭 IME inline suggestions 的相同操作；
4. ContentCapture 服务允许该页面与不允许该页面的相同操作；
5. 移除回调中的耗时工作，或排除无关虚拟子树后的版本。

我们每组都记录 App frame、主线程 `handleRequestAssistContextExtras`、ContentCapture 初始 slice、`BackgroundThread`、`AssistStructure` acquisition 时间、provider 首次响应时间和 IME 建议出现时间。用户日常使用的设备上，密码管理器、辅助服务和内容采集组件保持原样，实验放到受控测试设备上做。


### 归因检查表

下表按现象列出需要补充的信息和可能的修复位置。

| 现象 | 需要补充的证据 | 可能的修复位置 |
|---|---|---|
| 首屏 draw 后主线程出现长任务 | <code>dispatch<wbr>Content<wbr>Capture()</code>、节点数、回调栈 | App 自定义 ContentCapture structure、无关子树 |
| 聚焦输入框时主线程处于 waiting | `SyncResultReceiver` 上层的 `addClient` 或 `startSession` 调用、`system_server` flow | 客户端注册、会话建立、`system_server` 锁或调度 |
| 主线程执行大量结构回调 | <code>handle<wbr>Request<wbr>Assist<wbr>Context<wbr>Extras</code>、request ID、virtual nodes | App View / WebView / custom provider |
| 应用 BackgroundThread CPU 高 | ContentCapture queue、flush reason、batch size、文本长度 | App 事件频率、虚拟节点报告 |
| 密码建议出现较晚但帧正常 | provider response、IME inline request、render service | `AutofillService`、IME 或 inline 渲染 |
| <code>Content<wbr>Capture<wbr>Service</code> 事件积压 | 服务 main looper、每事件处理时间、I/O | <code>Content<wbr>Capture<wbr>Service</code> 实现 |
| 大结构出现多段 Binder | window/node/文本规模、partial transfer 日志 | App 结构设计、虚拟层级、字段体积 |

我们写性能报告时，至少写明触发字段、request / session ID、目标线程、provider / IME / WebView 版本和结构规模。只记一句“开启密码管理器后变慢”，会话等待、结构遍历、服务响应和建议 UI 各自的耗时就分不开了。

### Android 8—17 版本边界

- **Android 8.0 / API 26**：Autofill Framework 和 `importantForAutofill` 进入公开 API。
- **Android 10 / API 29**：公开 SDK 提供 `ContentCaptureManager` 和 `ContentCaptureSession`，包括单个节点出现和批量消失通知。接收端 `ContentCaptureService` 属于系统 API。
- **Android 11 / API 30**：`importantForContentCapture` 和 IME inline suggestions 相关公开 API 可用。
- **Android 14 / API 34**：`ContentCaptureSession` 新增批量出现通知 `notifyViewsAppeared()`。Autofill 结合 importance、其他 View 属性和优化条件判断焦点触发，标为不重要的 View 仍可能进入结构。
- **Android 17 / API 37**：按 `android-17.0.0_r1` 核对。ContentCapture 使用 UI 结构准备、应用 `BackgroundThread` 缓冲和 direct `oneway` Binder；Autofill 仍通过 `ActivityThread` 构建 `AssistStructure`。`setContentCaptureEnabled()` 在 API 37 已 deprecated，目标 SDK 37 及以上版本应按照 `FLAG_SECURE` 契约处理敏感窗口。

这些路径属于 framework 和应用 / 服务进程。Binder 驱动、线程调度和内存压力会影响时延，但这里讨论的调用关系没有用到内核分支专属的机制。

### ContentCapture 与 Autofill 源码与资料

- [`SyncResultReceiver.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/util/SyncResultReceiver.java) 与 [`IContentCaptureManager.aidl`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/contentcapture/IContentCaptureManager.aidl)：结果等待与异步会话入口。

- [`ContentCaptureManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/contentcapture/ContentCaptureManager.java)、[`MainContentCaptureSession.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/contentcapture/MainContentCaptureSession.java) 与 [`IContentCaptureDirectManager.aidl`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/contentcapture/IContentCaptureDirectManager.aidl)：会话、后台队列、事件合并、flush 和 direct `oneway` Binder。
- [`View.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java)、[`ViewGroup.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewGroup.java) 与 [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)：两套 structure 回调、importance、初始报告、动态事件和 AOSP trace slice。
- [`ContentCaptureManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/contentcapture/java/com/android/server/contentcapture/ContentCaptureManagerService.java) 与 [`ContentCaptureService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/service/contentcapture/ContentCaptureService.java)：会话代理、direct service Binder 与服务 main-looper 回调。
- [`ContentCaptureServiceInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/service/contentcapture/ContentCaptureServiceInfo.java)、[公开 SDK 签名](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/api/current.txt)与[系统 SDK 签名](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/api/system-current.txt)：接收端的服务选择、绑定权限和可见范围。API 29 的分类可对照 Android 10 的[公开接口](https://android.googlesource.com/platform/frameworks/base/+/android-10.0.0_r1/api/current.txt)与[系统接口](https://android.googlesource.com/platform/frameworks/base/+/android-10.0.0_r1/api/system-current.txt)。
- [`ContentCaptureSession` API](https://developer.android.com/reference/android/view/contentcapture/ContentCaptureSession)、[`ContentCaptureSession.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/contentcapture/ContentCaptureSession.java) 与 [`BaseParceledListSlice.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/content/pm/BaseParceledListSlice.java)：虚拟节点批量通知的版本、顺序和跨进程取数。
- [`ViewStructure` API](https://developer.android.com/reference/android/view/ViewStructure)、[`ViewNode.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/contentcapture/ViewNode.java) 与 [`FillRequest` API](https://developer.android.com/reference/android/service/autofill/FillRequest)：异步子节点的前置条件、ContentCapture 的接口限制和内联建议的启用条件。
- [`AutofillManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/autofill/AutofillManager.java) 与 [`IAutoFillManager.aidl`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/autofill/IAutoFillManager.aidl)：焦点触发、会话状态、`oneway` 调用和结果接收器等待。
- [`ActivityThread.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityThread.java) 与 [`AssistStructure.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/assist/AssistStructure.java)：主线程采集、虚拟节点等待与分段 Binder 传输。
- [`Session.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/autofill/java/com/android/server/autofill/Session.java) 与 [`AutofillInlineSuggestionsRequestSession.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/autofill/java/com/android/server/autofill/AutofillInlineSuggestionsRequestSession.java)：assist request、FillContext、provider 与 IME inline suggestions 协作。
- [Autofill 优化指南](https://developer.android.com/identity/autofill/autofill-optimize)、[View API](https://developer.android.com/reference/android/view/View) 与 [ContentCaptureManager API](https://developer.android.com/reference/android/view/contentcapture/ContentCaptureManager)：公开属性、版本行为与 API 37 的弃用说明。
