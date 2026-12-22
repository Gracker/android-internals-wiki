---
title: App Widget 更新性能：RemoteViews IPC 与 Glance 渲染
chapter: '22.19'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
tags:
- appwidget
- remoteviews
- glance
- ipc
- widget-performance
related_chapters:
- '2.9'
- '22.3'
- '14.1'
last_verified: '2026-12-22'
last_verified_against: AOSP android-17.0.0_r1；Jetpack Glance 1.2.0 源码 JAR 与官方文档
last_source_verified_at: '2026-12-22'
verification_scope_note: Android 17 的快照合并、宿主通知与重连、旧式集合转换、调度和图像检查；Glance 1.2.0 的列表、尺寸和会话。源码与文档核对，未测设备耗时。
last_idle_audit_at: '2026-10-18T18:39:38+08:00'
last_body_apply_at: '2026-12-22T09:24:27+08:00'
last_review_finalize_at: '2026-12-22T10:24:27+08:00'
confidence: high
sources:
- type: aosp
  path: frameworks/base/core/java/android/widget/RemoteViews.java
- type: aosp
  path: frameworks/base/services/appwidget/java/com/android/server/appwidget/AppWidgetServiceImpl.java
- type: aosp
  path: frameworks/base/core/java/android/appwidget/AppWidgetHost.java
- type: aosp
  path: frameworks/base/core/java/android/appwidget/AppWidgetHostView.java
- type: aosp
  path: frameworks/base/core/java/android/appwidget/AppWidgetManager.java
- type: aosp
  path: frameworks/base/core/java/android/content/Context.java
- type: aosp
  path: frameworks/base/core/java/android/app/AppOpsManager.java
- type: aosp
  path: frameworks/base/core/java/android/app/PendingIntent.java
- type: article
  path: https://juejin.cn/post/7720962766128070690
- type: aosp
  path: frameworks/base/apex/jobscheduler/framework/java/android/app/AlarmManager.java
- type: aosp
  path: frameworks/base/apex/jobscheduler/service/java/com/android/server/alarm/AlarmManagerService.java
- type: official
  path: https://developer.android.com/develop/ui/views/appwidgets
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/glance
- type: aosp
  path: frameworks/base/core/java/android/widget/RemoteViewsAdapter.java
- type: aosp
  path: frameworks/base/core/java/android/widget/RemoteViewsService.java
- type: official
  path: https://developer.android.com/develop/ui/views/appwidgets/advanced
- type: official
  path: https://developer.android.com/develop/ui/views/appwidgets/collections
- type: official
  path: https://developer.android.com/develop/ui/compose/glance/build-ui
- type: official
  path: https://developer.android.com/reference/android/appwidget/AppWidgetManager
- type: official
  path: https://developer.android.com/reference/android/app/AlarmManager
- type: official
  path: https://developer.android.com/develop/background-work/services/alarms
- type: official
  path: https://developer.android.com/reference/androidx/work/PeriodicWorkRequest
- type: source-jar
  path: https://dl.google.com/dl/android/maven2/androidx/glance/glance-appwidget/1.2.0/glance-appwidget-1.2.0-sources.jar
- type: article
  path: https://juejin.cn/post/7678556373495971883
- type: aosp
  path: frameworks/base/packages/SystemUI/shared/src/com/android/systemui/shared/plugins/PluginActionManager.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/shared/src/com/android/systemui/shared/plugins/PluginInstance.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/plugin_core/src/com/android/systemui/plugins/Plugin.kt
- type: aosp
  path: frameworks/base/core/java/android/appwidget/AppWidgetProvider.java
- type: aosp
  path: frameworks/base/core/java/android/content/BroadcastReceiver.java
- type: aosp
  path: frameworks/base/core/api/current.txt
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17#memory-limit-widget
- type: official
  path: https://developer.android.com/reference/android/widget/RemoteViews
- type: official
  path: https://developer.android.com/reference/android/os/TransactionTooLargeException
- type: official
  path: https://developer.android.com/reference/android/app/AppOpsManager
- type: official
  path: https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- type: official
  path: https://developer.android.com/reference/android/widget/Chronometer
- type: official
  path: https://developer.android.com/topic/performance/tracing
- type: official
  path: https://developer.android.com/topic/performance/power/power-details
---

# App Widget 更新性能：RemoteViews IPC（进程间通信） 与 Glance 渲染

App Widget 的界面绘制发生在宿主进程：提供方生成 `RemoteViews` 交给 `system_server`（承载多数系统服务的系统进程）校验和缓存，再由 Launcher（桌面启动器）、SystemUI（系统界面进程）或其他实现了 `AppWidgetHost` 的宿主创建 View、执行属性动作并绘制。一次更新就这样穿过提供方、系统服务和宿主三个进程，所以我们在这套 IPC 模型下做优化，重点就是减少重复更新和无效动作，控制布局创建、集合数据与图像内存的成本。

> 本文讨论基于 XML 布局的 `RemoteViews` 和 Glance 生成的桌面组件。框架实现以 AOSP `android-17.0.0_r1`（Android 17 / API 37）为准，不把这些内部分支当成 Android 12 至 17 的共同契约。Glance 采用 2026-08-26 发布的稳定版 1.2.0，不含 1.3.0-alpha02 的预览能力。分析止于框架和 Jetpack 库，不延伸到内核实现。

## 一、执行模型：一次更新穿过三个进程

### 1. `RemoteViews` 中的布局说明与动作集合

分析 Widget 更新耗时，先要弄清提供方交出去的到底是什么。提供方交给宿主的是一份布局说明；创建 View 层级、加载布局、按顺序执行动作，这些都要等宿主收到说明后在自己的进程里完成。`RemoteViews` 保存的正是这份说明——布局资源、可能的尺寸变体，以及内部动作列表 `mActions`：`setTextViewText()` 记录一项文本属性设置，`setImageViewBitmap()` 记录携带位图的 `BitmapReflectionAction`。

说明与执行分处两个进程，我们的分析方法也顺着这个结构来：先把一次更新拆成三段看。

- 提供方进程的耗时主要来自取数、构造 `RemoteViews`、准备图像和发起 Binder 调用；
- `system_server` 负责检查调用者、更新缓存、检查图像内存，再把有效快照通知给宿主，快照就是一份描述 Widget 某一时刻界面状态的 `RemoteViews`；
- 宿主进程承担布局加载、动作应用、测量、布局、绘制等 UI 工作。

`updateAppWidget()` 返回时，桌面可能还没刷新。走旧式集合适配器的兼容转换分支时，单凭返回也判断不了系统服务是否收到了新快照。主线程会把任务投递给后台执行器；从其他线程调用，转换会直接启动，提交操作仍挂在 `CompletableFuture` 的完成回调上。失败信息可能只出现在 `AppWidgetManager` 的日志里。

排查时，我们给同一份数据记上版本号，分开记录提供方调用返回、宿主收到更新和界面实际显示的时间。观察不到宿主时，我们能记下的只有调用返回这一段，宿主收到和界面显示的时间仍然是未知数。

下图以 `updateAppWidget(id, views)` 为例，假设实例可访问、宿主已连接，没有遮罩，也不涉及旧式集合。提供方先把单个 ID 包进数组，再通过 Binder 调用服务端的 `updateAppWidgetIds()`。图中只画出提交成功并通知宿主的路径。[已验证: AppWidgetManager.java#updateAppWidget、AppWidgetServiceImpl.java#updateAppWidgetIds、scheduleNotifyUpdateAppWidgetLocked@android-17.0.0_r1]

```mermaid
sequenceDiagram
    participant P as "Widget 提供方进程"
    participant S as "system_server / AppWidgetServiceImpl"
    participant C as "system_server / CallbackHandler"
    participant H as "宿主 Binder 回调"
    participant M as "AppWidgetHost Handler"
    participant V as "AppWidgetHostView"

    P->>S: "updateAppWidgetIds(packageName, ids, views)"
    S->>S: "校验包名、URI 和实例访问权"
    S->>S: "替换缓存并检查图像内存"
    S->>C: "投递 MSG_NOTIFY_UPDATE_APP_WIDGET"
    C->>H: "IAppWidgetHost.updateAppWidget(...)"
    H->>M: "投递 HANDLE_UPDATE"
    M->>M: "AppWidgetHost.updateAppWidgetView(...)"
    M->>V: "updateAppWidget(views)"
    V->>V: "选择尺寸变体"
    alt "现有 View 可复用"
        V->>V: "reapply / reapplyAsync"
    else "需要新建布局"
        V->>V: "apply / applyAsync"
    end
```

读这张图时，先抓住两个 Binder 方向：一个从提供方到系统服务，一个从系统服务到宿主。服务端先把通知投递给 `mCallbackHandler`，由服务线程调用宿主；`AppWidgetHost.Callbacks` 收到 Binder 回调后，再向指定的 `Handler` 发送消息。两端各有一条消息队列，服务端通知队列和宿主消息队列都可能产生等待，测量时我们要分别定位。


### 2. 宿主对 `apply()` 与 `reapply()` 的选择

快照到了宿主这边，`AppWidgetHostView.applyRemoteViews()` 先选择适合当前尺寸的 `RemoteViews`。同步路径上，颜色映射没变且 `canRecycleView(mView)` 返回 `true`，宿主才会尝试 `reapply()`，否则就用 `apply()` 创建新内容。宿主配了异步 `Executor` 且这次允许异步执行时，`inflateAsync()` 按同样的条件选择 `reapplyAsync()` 或 `applyAsync()`。提供方没有能强制宿主执行 `reapply()` 的公开接口。

复用失败时，同步路径捕获 `reapply()` 抛出的 `RuntimeException` 后会再试 `apply()`；异步路径也可以从 `reapplyAsync()` 回退到 `applyAsync()`。即使宿主配了执行器，`onLayout()` 发现尺寸变体要切换时，也会传入 `useAsyncIfPossible = false`，同步应用新变体。排查拖动边框时的卡顿，别只看后台线程。[已验证: AppWidgetHostView.java#onLayout、applyRemoteViews、inflateAsync、ViewApplyListener.onError@android-17.0.0_r1]

下面这些变化容易让复用条件失效，或增加宿主的工作量：

- 完整更新切换了布局资源或尺寸变体；
- 响应式布局需要按宿主尺寸选择另一套结构；
- 宿主的颜色映射发生变化；
- 动作集合需要处理较大的图像或较多子 View；
- 宿主没有设置异步执行器，只能在自己的界面线程同步应用更新。

所以提供方要减少无意义的布局切换，并把稳定结构留在 XML 中。我们验证性能时还要看宿主侧的 Perfetto 系统跟踪，确认 `apply`、测量和绘制耗时；只测提供方函数，会漏掉桌面侧开销。

### 3. Launcher 插件卡片与标准 App Widget 的分界

排查 Widget 问题之前，先确认面对的是不是标准 App Widget。车机或定制桌面常把可插拔业务视图也叫“Widget”，但这类 Launcher 插件卡片走的通常不是 `AppWidgetManager`、`AppWidgetServiceImpl` 和 `RemoteViews` 缓存这条链路。我们以一篇移植 SystemUI Plugin Framework 的车机 Launcher 实践为例，看它是怎么接进来的：插件 APK 在 manifest 中把实现类声明成带 action 的 `service`，宿主用 `PackageManager.queryIntentServices()` 发现候选组件，再通过自定义 `WidgetViewPlugin` 接口取得插件提供的普通 View。`PluginActionManager` 的源码里也留着一条注释，说明这个 service 并不是真的 service、不该启动，只是为了便于用 PackageManager 管理插件。[来源: https://juejin.cn/post/7678556373495971883][已验证: packages/SystemUI/shared/src/com/android/systemui/shared/plugins/PluginActionManager.kt@android-17.0.0_r1]

在 AOSP 的 SystemUI 实现里，`PluginActionManager` 加载前会检查插件是否启用、有没有插件权限，非调试构建还要检查特权名单。`PluginInstance` 为插件创建 `PathClassLoader`，通过 `ClassLoaderFilter` 限制从宿主加载的类名必须匹配指定前缀，再用 `createApplicationContext()` 取得插件资源上下文。类可见性过滤只限制能加载的类名，对不可信代码来说算不上安全沙箱。插件仍在宿主进程里执行，阻塞宿主线程、崩溃或占用大量内存，影响的都是宿主。[已验证: PluginActionManager.kt#loadPluginComponent、PluginInstance.kt#createClassLoader、createPluginContext、Plugin.kt@android-17.0.0_r1]

所以排查这类自定义 Launcher 卡片时，我们要换一套工具：`adb shell dumpsys appwidget`、`partiallyUpdateAppWidget()` 和 `RemoteViews` 图像上限通常解释不了它的加载与刷新成本，该看的是 Launcher 进程内的插件发现、类加载、资源加载、接口回调和 View 绘制。本文后续的更新语义、缓存和 IPC 分析，只适用于通过标准 `AppWidgetProvider` 或 Glance 发布到系统 AppWidget 服务的桌面组件。[来源: https://juejin.cn/post/7678556373495971883][已验证: frameworks/base/services/appwidget/java/com/android/server/appwidget/AppWidgetServiceImpl.java@android-17.0.0_r1]


## 二、三种更新语义的分工

Android 的 Widget 更新接口分为完整更新、局部更新和集合数据刷新三类，我们在提供方代码里选的就是其中之一，三者操作的对象各不相同：

| 更新类型 | 公开入口 | Android 17 的处理方式 | 适用场景 |
| --- | --- | --- | --- |
| 完整更新 | `updateAppWidget()` | 用新 `RemoteViews` 替换已缓存快照 | 首次显示、结构变化、需要重建完整状态 |
| 局部更新 | `partiallyUpdateAppWidget()` | 在已有快照上合并动作，再调度宿主通知 | 已做过完整更新，布局不变，只改文字等少量属性 |
| 集合刷新 | `notifyAppWidgetViewDataChanged()` | 兼容转换关闭时通知宿主重新取数；开启时由提供方尝试重新收集并提交快照 | 仍使用 `Intent` 适配器的集合；该入口已在 API 35 弃用 |

以天气组件为例：首次显示要交付一份完整界面，只改更新时间可以用局部更新。要刷新未来几天的预报列表，就得先看列表用的是哪种适配器。


### 1. 完整更新与缓存基线

我们先看完整更新。`AppWidgetServiceImpl.updateAppWidgetInstanceLocked()` 在完整更新分支中直接替换 `widget.views`，所以系统缓存的对象必须能独立描述当前 Widget。提供方进程死亡后，`system_server` 里的缓存不会立即清除，宿主重新连接时仍可能收到这份快照；设备重启后的重新更新属于另一条生命周期路径，内存快照能否跨重启保留没有保证。

<!-- gracker-diagram: a250-05-full-snapshot-recovery -->
![完整快照与业务持久数据各自负责恢复](../../assets/diagrams/ch22/a250-05-full-snapshot-recovery.png)

图：内存快照负责的是提供方进程死亡后的恢复，跨设备重启不在它的保证范围内。

下面的 Kotlin 示例构造一份完整状态，并一次更新同一提供方的多个实例。

```kotlin
fun updateWeatherWidgets(
    context: Context,
    appWidgetIds: IntArray,
    temperatureText: CharSequence,
    updatedAtText: CharSequence,
) {
    if (appWidgetIds.isEmpty()) return

    val views = RemoteViews(context.packageName, R.layout.widget_weather).apply {
        setTextViewText(R.id.temperature, temperatureText)
        setTextViewText(R.id.updated_at, updatedAtText)
    }

    AppWidgetManager.getInstance(context).updateAppWidget(appWidgetIds, views)
}
```

这段代码适合所有实例展示相同内容的情况；若每个实例绑定了不同城市或账户，就分别构造快照——为了合并一次调用而发送错误内容，损失更大。

### 2. 局部更新对完整快照的依赖

两个 `partiallyUpdateAppWidget()` 重载都从 API 11 提供，也都要求提供方先给实例做一次完整更新。按 [API 参考](https://developer.android.com/reference/android/appwidget/AppWidgetManager) 的约定，缺少这一步，局部更新会被忽略。至于能否从缓存恢复，两个重载的文档表述不同：`int[]` 版说明从 API 17 起新属性会追加到缓存，单 ID 版则提醒调用方不要依赖局部命令恢复状态。

从实现看，单 ID 版会把 ID 包进数组，调用的还是 `int[]` 版。服务端有 `widget.views` 才合并；缓存为空时会直接保存传入对象。这个分支不会替我们补齐缺失的动作。即便某台设备上第一次局部更新就能显示，也要让首次提交和恢复时的完整快照能独立还原界面。[已验证: AppWidgetManager.java#partiallyUpdateAppWidget、AppWidgetServiceImpl.java#updateAppWidgetInstanceLocked@android-17.0.0_r1]

下面的示例只修改更新时间文字，调用方必须先为该实例提交过完整更新。

```kotlin
fun updateWidgetTimestamp(
    context: Context,
    appWidgetId: Int,
    updatedAtText: CharSequence,
) {
    val delta = RemoteViews(context.packageName, R.layout.widget_weather).apply {
        setTextViewText(R.id.updated_at, updatedAtText)
    }

    AppWidgetManager.getInstance(context)
        .partiallyUpdateAppWidget(appWidgetId, delta)
}
```

上例只往服务端发了一条设置时间的动作，宿主却可能重放温度和时间两条动作。`mergeRemoteViews()` 按动作的 `getUniqueKey()` 和 `mergeBehavior()` 决定替换、追加还是忽略。这里新的时间会替换旧值，温度动作保留；追加型动作则可能越积越多。[已验证: RemoteViews.java#mergeRemoteViews、BaseReflectionAction@android-17.0.0_r1]

服务随后调用 `getEffectiveViewsLocked()` 选择要显示的内容。宿主已连接、没有遮罩且不涉及旧式集合时，普通回调带的是合并后整份快照的副本。工作资料暂停等情况可能让系统改用 `maskedViews`，也就是系统提供的遮罩界面。局部更新能减少提供方发出的数据，宿主省下多少工作还得单独测。[已验证: AppWidgetServiceImpl.java#maskWidgetsViewsLocked、getEffectiveViewsLocked、scheduleNotifyUpdateAppWidgetLocked@android-17.0.0_r1]

业务状态容易偏离完整数据时，可以在配置变化、数据版本迁移这类明确事件后重新提交完整快照，让界面回到一致状态。这是一项工程策略，系统并没有要求按固定周期执行。

### 3. 集合刷新与适配器转换

列表类 Widget 的刷新走的是另一条路。旧式集合 Widget 通过 `RemoteViewsService` 创建 `RemoteViewsFactory`；在宿主仍使用 `RemoteViewsAdapter` 的传统路径中，服务按宿主请求提供列表项：调用 `notifyAppWidgetViewDataChanged(appWidgetId, viewId)` 后，宿主可以继续显示旧数据，同时触发 `onDataSetChanged()`，随后再调用 `getCount()`、`getViewAt()` 等方法读取新数据。

服务断开连接并不会触发 `onDataSetChanged()`，所以把刷新逻辑挂在断连事件上，不同宿主上的行为会不一致。

Android 12 / API 31 增加了 `RemoteViews.setRemoteAdapter(viewId, RemoteCollectionItems)`。集合项随 `RemoteViews` 一起提交，宿主无须绑定 `RemoteViewsService`。API 35 已弃用 `setRemoteAdapter(int, Intent)` 和 `notifyAppWidgetViewDataChanged()` 的两个重载。迁移后，每次数据变化都设置新的 `RemoteCollectionItems`，再按需做完整或局部更新，无须另发集合刷新通知。

维护旧代码时，代码里有 `RemoteViewsService`，宿主也未必按滚动位置逐项取数。`remoteAdapterConversion` 开启后，`AppWidgetManager.tryAdapterConversion()` 在提供方收集旧式列表项，再提交更新。如果只更新一个 ID、带有旧式列表且首次配置仍待完成，`shouldSkipListConversion()` 会让这次调用跳过转换和提交。集合刷新时，`notifyCollectionWidgetChange()` 也会跳过首次配置未完成的实例。对其他 ID，它先取回快照，找到要替换的集合才重新收集并调用 `updateAppWidgetIds()`。[已验证: AppWidgetManager.java#tryAdapterConversion、shouldSkipListConversion、notifyCollectionWidgetChange@android-17.0.0_r1]

宿主侧也多了一步。若有效快照的 `isLegacyListRemoteViews()` 返回 `true`，服务发的是 `updateAppWidgetDeferred(appWidgetId)`，回调只带 ID。`AppWidgetHost` 的默认监听器再用 `getAppWidgetViews()` 取当时最新的快照。连续提交时，回调次数只对应通知的次数，用户实际看到几个版本要另行确认。[已验证: AppWidgetServiceImpl.java#handleNotifyUpdateAppWidgetDeferred、AppWidgetHost.java#updateAppWidgetDeferred@android-17.0.0_r1]

旧式集合转换出问题时，先分清两种现象：

- **列表尾部缺项。** `RemoteViewsFactory.getRemoteCollectionItems()` 把各项依次写入同一个 `Parcel`。写入当前项后，若累计 `dataSize() > capSize`，或合并后的位图缓存用量 `>= capBitmapSize`，收集到此为止，当前项不加入结果。即使 `getViewAt()` 已经被调用，这一项也未必交付。对照 `getCount()`、最后请求的位置和宿主实际收到的项数，再试着减小单项图片。
- **宿主应用集合动作时报错。** `getViewAt()` 返回 `null` 也会中止收集，但还会给结果打上空项标记。宿主执行该动作、找到目标 View 后，检查到标记就会抛出 `RemoteViews.ActionException`。可以在宿主日志里搜 `Legacy null RemoteViews`，再回查哪个位置返回了 `null`。需要占位时，返回能显示的 `RemoteViews`。[已验证: RemoteViewsService.java#RemoteViewsFactory.getRemoteCollectionItems、RemoteViews.java#SetRemoteCollectionItemListAdapterAction.apply@android-17.0.0_r1]

<!-- gracker-diagram: a250-08-collection-capacity-stop -->
![集合转换在加入超限当前项之前停止](../../assets/diagrams/ch22/a250-08-collection-capacity-stop.png)

图：尾部缺项可由转换容量触发，排查时除了 factory 总行数，还要看实际交付的项目数。

维护集合 Widget 时，我们可以按数据规模判断：

- 项目较少、每项结构简单、数据已经在内存中：优先用 `RemoteCollectionItems`。若部分布局只偶尔出现，可用 `Builder.setViewTypeCount()` 指定最多会用到多少种布局，避免新增布局类型时因容量不足而重建适配器。
- 项目较多、取数需要服务生命周期：维护 `RemoteViewsService` 旧实现时，先确认是否发生兼容转换。若发生转换，要测量收集整份快照的耗时和容量；传统路径则要看滚动时单项多久能返回。
- 无论使用哪条路径，都要限制单项动作和图像体积。集合会把一次更新的成本放大到多个项目。

### 4. 集合项的优化位置

`RemoteViewsFactory.getViewAt(position)` 返回的是单项 `RemoteViews`。我们可以在 `onDataSetChanged()` 中完成一次数据快照，然后让 `getViewAt()` 只做确定性的映射：

1. 在后台完成数据库查询、排序和业务计算。
2. 生成不可变的数据列表，并在回调结束前通过 AtomicReference、volatile 引用或锁安全发布整份不可变新快照，读取方不会看到只更新了一半的数据。
3. `getViewAt()` 只读取快照，设置文本、资源和点击模板所需的填充参数。
4. 对相同内容复用资源引用，避免为每一项重复创建相同位图。
5. 数据暂不可用时返回稳定的加载或空状态，避免宿主反复收到结构差异很大的布局。

第 2 步的跨线程发布有两点要求：引用写入要不可分割，并且要保证可见性；发布之后不要再修改列表或项目内部的可变数据。

官方文档允许 `onDataSetChanged()` 和 `getViewAt()` 执行较重的同步工作，不过总延迟仍要我们自己盯：桌面滚动时项目迟迟交不出来，表现就是空白、占位或更新滞后。


## 三、更新调度与数据时效等级

更新频率要从产品语义来定。天气摘要、日历倒计时、媒体进度和即时告警各有各的机制，套用同一个周期会出问题；这一节我们按机制分别看。

### 1. `updatePeriodMillis` 的周期规则

我们先看提供方 XML 中的 `updatePeriodMillis`，它只适合低频周期刷新。`AppWidgetServiceImpl` 按以下规则注册更新：

- 值为 `0` 时不注册周期更新；
- 正值会与 `MIN_UPDATE_PERIOD` 取较大值；
- 非调试构建的 `MIN_UPDATE_PERIOD` 是 30 分钟；
- 服务端使用 `AlarmManager.setInexactRepeating(ELAPSED_REALTIME_WAKEUP, ...)`。

下面的配置关闭系统周期广播，把刷新交给业务事件或任务调度器。

```xml
<appwidget-provider
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_weather"
    android:minWidth="180dp"
    android:minHeight="110dp"
    android:updatePeriodMillis="0" />
```

关闭周期广播后，应用需要覆盖首次添加、配置变化、用户主动刷新、数据变化以及必要的后台任务；`0` 只是把系统周期广播关掉，新的调度来源还得应用自己建立。

### 2. `AppWidgetProvider` 广播入口的返回时限

`AppWidgetProvider` 继承 `BroadcastReceiver`。排查 `onUpdate()` 的广播 ANR，先看广播的 `Intent` 有没有设置 `FLAG_RECEIVER_FOREGROUND`，应用当时是否在前台只能作参考。按[官方 ANR 诊断指南](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)，Android 12、13 上，设置和未设置该标志的超时分别为 10 秒和 60 秒；Android 14 至 17 上分别为 10–20 秒和 60–120 秒，具体取决于进程能否及时分到 CPU 时间。

计时从 `system_server` 分发广播开始，冷启动也算在内。`goAsync()` 允许在 `onReceive()` 返回后继续处理，但不会自动切换线程，也不会重置超时。异步处理结束要及时调用 `PendingResult.finish()`，否则还可能拖慢后续广播。超时门槛只是上限，可用的计算时间要按比它更短的算。我们把联网、批量解码和大型迁移都移出广播，`onUpdate()` 可以这样处理：

1. 读取已经缓存的轻量状态；
2. 尽快提交可显示的 `RemoteViews`；
3. 需要联网或持久化计算时，登记受系统约束的后台任务；
4. 任务完成后根据最新 Widget ID 再提交一次更新。

后台任务通常交给 WorkManager：它是 Jetpack 的可延迟后台任务调度器，可以表达网络、电量、充电等约束，也能把一次性任务去重。它不保证精确执行时刻，周期任务还受最小周期、应用待机分桶（按活跃度分档限制后台）、省电模式和执行配额影响；把它当成精确定时器，就会误判数据时效。

`PeriodicWorkRequest` 的最小重复间隔是 15 分钟。即使过了 15 分钟，网络等约束还没满足，任务也不会执行。等待期间继续显示最近可用值和更新时间。

以 API 31 及以上为目标时，应用在后台直接调用 `startForegroundService()`，不符合豁免条件就会抛出 `ForegroundServiceStartNotAllowedException`。用户主动操作 Widget 可能符合[后台启动豁免条件](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)，单凭收到周期更新广播判断不了这一点。


### 3. API 37 监听器精确闹钟的进程生命周期限制

Android 17 / API 37 为 `AlarmManager` 增加了带 `Executor` 的监听器重载：

`setExactAndAllowWhileIdle(type, triggerAtMillis, tag, executor, listener)`

这个五参数重载在源码中标有 `@FlaggedApi(Flags.FLAG_ALLOW_LISTENERS_WHILE_IDLE)`，`tag`、`executor` 和 `listener` 都必须传非 `null` 的值。监听器形式不需要 `SCHEDULE_EXACT_ALARM`，只适合 `Activity`、`Service` 或 `ContentProvider` 等组件仍在运行期间的一次性任务。组件结束时要调用 `cancel(OnAlarmListener)`。进程没有运行中的组件时，系统可能取消闹钟；在相应兼容性变更生效时，服务还会在 UID 冻结后移除精确监听器闹钟。[已验证: AlarmManager.java#setExactAndAllowWhileIdle、AlarmManagerService.java#removeExactListenerAlarms@android-17.0.0_r1]

如果进程退出后还要触发任务，用 `PendingIntent`。只有面向用户的功能确实要求准点执行时，才考虑精确闹钟。以 Android 12 及以上为目标的应用，除豁免情形外，要满足精确闹钟的授权要求。我们使用 `SCHEDULE_EXACT_ALARM` 时，先调用 `canScheduleExactAlarms()`；用户或系统撤销授权后，已安排的后续精确闹钟会被取消。以 Android 13 及以上为目标时，别指望新安装就有这项授权；另一种权限 `USE_EXACT_ALARM` 只适用于受限用途，普通 Widget 刷新不在其中。

即使允许在空闲模式下触发，闹钟仍受配额限制，执行器排队还会推迟回调。这个重载不适合维持桌面秒级刷新。可以延迟的任务优先交给 WorkManager 或系统的非精确周期机制。


### 4. 可见状态与刷新节奏

标准 AppWidget API 没有“当前是否可见”的跨宿主统一回调；`onEnabled()`、`onDisabled()` 和 `onAppWidgetOptionsChanged()` 描述的是实例集合生命周期或尺寸选项变化，和可见性是两回事。所以刷新逻辑本身要具备这几条性质：

- 相同数据版本重复到达时不再发送同一份更新；
- 多个相同配置的实例可以合并取数和构造；
- 只有在自有宿主或当前存活组件能够提供可靠可见性时，才按可见状态启停高频内存计时器；
- 用户主动刷新可以提升优先级，但要做点击去重；
- 失败时保留最近一次可用快照，并显示可理解的时间戳或错误状态。

媒体播放进度一类高频信息，要优先考虑系统已有的媒体会话和宿主能力：用周期 Binder 更新去模拟每一帧进度，提供方、`system_server` 和 Launcher 三边的工作都会增加。

倒计时可以交给宿主里的 `Chronometer`，时钟可以用 `TextClock`。`RemoteViews.setChronometer()` 的 `long base` 以 `SystemClock.elapsedRealtime()` 为时基，墙上时间的时间戳没法直接传入。这样可以省下逐秒 IPC，业务数据的刷新仍要另行安排。


## 四、图像内存与 Binder 成本

更新发出去之后，每次调用本身有多重，这一节我们看两处：一次调用的 Binder 事务有多大，以及 AppWidget 服务对快照中图像内存的检查。前者关系这次调用能否成功，后者关系快照能否留在缓存里。

### 1. Widget 独立于 Binder 缓冲区的图像上限

遇到大图更新失败，先看异常。`TransactionTooLargeException` 涉及 Binder 事务缓冲区。文档所说的 1 MB 由进程中正在进行的事务共享，单次请求小于这个数也可能失败。仅凭异常分不清是请求没送达，还是响应没传回来，重试前要考虑请求可能已经生效。AppWidget 服务对图像内存还有另一道检查。

系统在启动时读取真实显示尺寸，并计算：

`mMaxWidgetBitmapMemory = 6 × displayWidth × displayHeight`

这个数的单位是字节，相当于 1.5 个屏幕、每像素 4 字节。普通应用提交非空快照后，服务检查的是该实例合并或替换后的 `widget.views`，也就是这次提交生效之后的整份快照；增量大小和进程内存都不参与这个比较。

做预算时，我们按 [`updateAppWidget()` 的 API 参考](https://developer.android.com/reference/android/appwidget/AppWidgetManager) 把普通位图和 `Icon` 内的位图合计。文档提示 Android 17 开始超限会报错，但行为变更说明中按目标版本划分警告和异常的规则，与 `android-17.0.0_r1` 的实现并不完全一致。

排查这版系统时，我们先看提供方的 `targetSdkVersion`，服务从提供方的 `ActivityInfo` 读取这个值，不看 Launcher 的目标版本。目标版本不高于 37 时，普通位图缓存超限，服务会清空该实例的快照并抛出 `IllegalArgumentException`。如果算上 `Icon` 内的位图才超限，服务只记警告。没抛异常也可能已经超出预算。[已验证: AppWidgetServiceImpl.java#ensureWidgetViewsMemoryLimitLocked、getWidgetTargetSdkLocked@android-17.0.0_r1]

折叠屏展开后，当前窗口可能比开机时的显示区域大。服务不会随这次尺寸变化重算上限，所以按 `currentWindowMetrics.bounds` 算出的预算，和服务端的实际阈值是两回事。[Android 17 行为变更说明](https://developer.android.com/about/versions/17/behavior-changes-17#memory-limit-widget)也提醒了这个差异。

估算时看 `Bitmap.getAllocationByteCount()`，把布局变体和集合图片算进去，JPEG 文件大小或 `Parcel` 大小都替代不了这个数。同一个位图型 `Icon` 用了多次，`estimateIconMemoryUsage()` 也会重复计入。峰值还要留出余量，宿主同时也在处理桌面、其他 Widget 和自身的图形资源。[已验证: RemoteViews.java#estimateIconMemoryUsage@android-17.0.0_r1]


### 2. 图像优化按来源处理

- 静态图标和背景优先使用资源 ID，让宿主按资源加载。
- 网络图片按 Widget 实际显示尺寸解码，避免先解码整张原图再缩放。替换 `ImageView` 位图或 `Icon` URI 时，按[官方图片更新建议](https://developer.android.com/develop/ui/views/appwidgets#remoteviews-bitmap-memory)重建完整快照，别指望局部更新一定能释放旧图片。
- 相同位图在一次快照中尽量复用，避免内容相同却创建多个对象。
- 使用内容 URI（统一资源标识符）时，先把图片缩到合适的尺寸，确认宿主有读权限，文件在显示期间仍可读。工作资料的 Widget 放到个人桌面时，`FileProvider` 的跨资料授权可能失败，优先直接传缩小后的位图。
- 提交新图片前先取消已经过时的下载或解码任务，并在完成回调重新核对用户、实例和数据版本；取消未必及时生效，旧结果晚到时，要靠回调里的核对来拦住。
- 集合中的缩略图要按总量估算，只盯着单项大小会漏算。

按实例 ID 更新时，`AppWidgetServiceImpl.checkRemoteViewsUris()` 会遍历 `RemoteViews` 中的 URI。对于 `content://`，服务检查的是调用 UID 是否可读；`android.resource://` 可以通过，`file://` 和其他方案会被拒绝。即使通过了这一步，也得单独确认宿主读得到图片。用 URI 可以少传大位图，但文件要保留到宿主读取时，读取耗时也要算在内。[已验证: AppWidgetServiceImpl.java#updateAppWidgetIds、checkRemoteViewsUris@android-17.0.0_r1]


### 3. 动作数量的累积

纯文本更新没有大位图，仍要序列化动作、执行 Binder 调用、合并缓存并由宿主重放动作。我们常用的减负方法有：

- 比较数据版本，跳过内容完全相同的更新；
- 把多字段变化合成一次完整更新；
- 布局不变、只改文字等轻量属性时使用局部更新；
- 多个实例内容相同且接口允许时，使用 `int[]` 批量提交；
- 局部更新时省去未变的点击动作、可见性和资源，完整更新仍要能独立还原界面。[已验证: AppWidgetManager.java#updateAppWidget、partiallyUpdateAppWidget@android-17.0.0_r1]

批量提交能省下提供方重复构造和调用的开销，服务端仍要逐个处理实例。服务收到非空 ID 数组后，先校验包名和 URI。这一步抛出异常，整批都还没开始更新。通过校验后，服务按数组顺序查找实例；找不到调用者可访问的实例，就跳过这个 ID，继续查下一个。[已验证: AppWidgetServiceImpl.java#updateAppWidgetIds、lookupWidgetLocked@android-17.0.0_r1]

图像内存检查则发生在循环里。假如旧代码用一次局部更新给多个实例换图，各实例原有图片不同，合并后就可能只有其中一个超出强制上限。服务会清空出错实例的快照，抛出 `IllegalArgumentException` 并中断循环。前面已写入的快照不会回滚，后面的 ID 还没处理。先逐个核对数据版本，缩小图片后再给需要恢复的实例提交完整快照。[已验证: AppWidgetServiceImpl.java#updateAppWidgetIds、updateAppWidgetInstanceLocked、ensureWidgetViewsMemoryLimitLocked@android-17.0.0_r1]


## 五、Glance 的成本模型

### 1. Glance 的 Compose Runtime 与 `RemoteViews` 输出

用 Glance 写 Widget 时，我们同样要关心成本落在哪一段。Glance 1.2.0 建立在 Compose Runtime 上，用声明式 API 生成 App Widget 内容：Compose Runtime 根据状态执行可组合函数并形成界面描述，Glance 再把这份描述转换成 `RemoteViews`。这一步不经过 Compose UI 的 `LayoutNode`（Compose UI 内部的布局节点）和绘制管线，也不支持任意 Compose UI 可组合组件——所以应用页面里的 Compose UI 组件，也就没法直接搬到桌面。

一次 Glance 更新大致包含：

1. 读取 `GlanceId` 对应状态；
2. 运行 Glance 组合；
3. 根据尺寸模式生成可表达为 `RemoteViews` 的结构与动作；
4. 通过 AppWidget 更新接口交给系统；
5. 由宿主应用并绘制结果。

Glance 1.2.0 的 `GlanceAppWidget` 会在 WorkManager 的协程工作单元 `CoroutineWorker`（用 Kotlin 协程执行任务的 WorkManager 工作单元）中执行 `provideGlance()`；内部会话类 `AppWidgetSession` 把组合结果转换成 `RemoteViews`，再调用 `AppWidgetManager.updateAppWidget()`。Glance 简化了状态到 Widget 界面的映射，但 Binder、服务端缓存、宿主布局创建和图像上限都还在，性能分析要覆盖完整跨进程路径。

<!-- gracker-diagram: a250-18-glance-runtime-to-remoteviews -->
![Glance组合翻译后仍经AppWidget与宿主](../../assets/diagrams/ch22/a250-18-glance-runtime-to-remoteviews.png)

图：Glance 把组合结果翻译成 `RemoteViews`，再通过 IPC 交给系统，最终由宿主绘制。

如果只在 `provideGlance()` 开头查了一次数据库，改完数据再调用 `update()`，桌面为什么还显示旧值？只要原会话还在运行，`update()` 就不会重启 `provideGlance()`。会话收到 `UpdateGlanceState` 后会按 `stateDefinition` 重读 Glance 状态，不会替我们重跑那次数据库查询。我们可以在组合里观察业务数据源，外部写完持久状态后仍调用 `update()`，这样即便上一次会话已结束，也能启动新会话。

Glance 1.2.0 在 `provideContent()` 之前受 WorkManager 的任务时限约束，之后组合通常还能运行约 45 秒，交互或更新请求可以延长这段时间。别把它当成常驻桌面的重组循环。[源码：glance-appwidget 1.2.0，GlanceAppWidget.kt#provideGlance、AppWidgetSession.kt#processEvent]


### 2. 状态变化的交付粒度

预报列表只改了明天的温度，`LazyColumn` 交付的仍是整个列表。看 Glance 1.2.0 的 `LazyListTranslator.kt`：每次翻译这个列表时，`translateEmittableLazyList()` 都遍历当前的子项，逐项生成 `RemoteViews` 并加入 `RemoteCollectionItems`。稳定的 `itemId` 有助于保持滚动位置，但不会把这次翻译变成单行增量更新。

平台从 API 31 就支持直接提交集合，Glance 1.2.0 判断的却是 `Build.VERSION.SDK_INT > Build.VERSION_CODES.S`。在 API 31 上，它先设置 `Intent` 适配器，再用 `GlanceRemoteViewsService.saveItems()` 保存集合并发出数据变化通知；在 API 32 至 37 上，它把整组项目转成平台的 `RemoteViews.RemoteCollectionItems`，随快照提交。排查同一份列表在两台设备上的耗时差异，先核对系统版本和适配器路径，再看列表项数和图片总量。[源码：glance-appwidget 1.2.0，GlanceRemoteViewsService.kt#setRemoteAdapter、AppWidgetSession.kt#processEmittableTree]

至于提供方能省下多少工作，光看 Compose 的重组跳过率还不够。我们一般这样做：

- 业务主动触发更新时，先比较会影响界面的持久状态版本，跳过完全相同的数据。平台生命周期事件仍按对应回调处理；
- 在 `provideContent()` 之前读取初始数据，多个尺寸共用的图片也在这里解码一次，后续变化通过可观察状态提供；
- 同一个列表项保持稳定的项目标识；
- 限制列表项数量、层级和图像；
- 用系统跟踪和宿主表现检验一次更新生成了多少工作。

### 3. 响应式尺寸的模式选择

从 Android 12 / API 31 起，宿主可以通过 `OPTION_APPWIDGET_SIZES` 告诉提供方实例可能占用的尺寸。Glance 默认的 `SizeMode.Single` 只提供一种界面。需要适配多个尺寸时，再选 `SizeMode.Responsive` 或 `SizeMode.Exact`。

如果只在几个宽高阈值处切换布局，用 `SizeMode.Responsive`。从 Android 12 起，Glance 会为这些预设尺寸分别生成内容，由框架选择合适的变体。布局随宽高连续变化、少数几个断点表达不了时，再考虑 `SizeMode.Exact`。它会随尺寸变化重新请求内容，复杂界面可能出现跳变，更新开销也可能增加。

`Exact` 能拿到多精确的尺寸，还得看 Launcher。Glance 1.2.0 的 `extractAllSizes()` 读不到非空尺寸列表时，会用最小、最大宽高估算横竖屏尺寸；这些值不全时才回退到最小尺寸。排查布局选错的问题，可以先把宿主传来的尺寸选项和组合里的 `LocalSize.current` 对照一下。[源码：glance-appwidget 1.2.0，SizeBox.kt#ForEachSize、AppWidgetUtils.kt#estimateSizes]

两种多尺寸模式都会按尺寸并发运行组合，每个尺寸各有一份 `remember` 状态。同一位置的点击 lambda 默认可能共用一个键，点一次就触发多个尺寸的对应动作。需要分开时可用 `key(LocalSize.current)` 区分；副作用仍会按尺寸执行，网络请求、写库等操作要另做去重。`RemoteViews(Map)` 最多接受 16 个尺寸变体，超过会抛出 `IllegalArgumentException`。[源码：glance-appwidget 1.2.0，SizeMode.kt；RemoteViews.java#MAX_INIT_VIEW_COUNT@android-17.0.0_r1]


### 4. 选择手写 `RemoteViews` 还是 Glance

| 维度 | 手写 `RemoteViews` | Glance |
| --- | --- | --- |
| 更新控制 | 可直接选择完整、局部和集合接口 | 由 Glance API 生成并提交内容 |
| 状态表达 | 需要自行维护数据与 View 动作映射 | 声明式状态映射较集中 |
| 可用组件 | 受 `RemoteViews` 允许的 View 类型和方法范围限制 | 受 Glance 组件和底层 `RemoteViews` 限制 |
| 性能定位 | 动作与平台调用较直观 | 还要观察组合和翻译阶段 |
| 迁移成本 | 既有 XML 与代码可继续维护 | 适合希望统一 Kotlin 声明式写法的团队 |

Glance 更适合集中维护声明式状态，手写 `RemoteViews` 对更新类型和动作控制更直接。二者都要经过同一套 AppWidget 服务与宿主，选择时我们同时核对功能约束、维护成本和实测结果。


## 六、权限、多用户与可靠性

### 1. 更新调用的身份校验

回到第二节的天气组件。假设后台任务取数时，用户删掉了其中一张卡片。任务仍把原来的 ID 数组交给 `updateAppWidget()`，我们怎么知道哪些 ID 还有效？

拿到 `AppWidgetManager` 只说明找到了调用入口。`Context.checkSelfPermission()` 查的是应用自身有没有某项权限，查不出某个 `appWidgetId` 是否还归这个提供方更新。服务端得根据这次 Binder 调用的身份和目标实例来判断，单凭传入的包名判断不了。[来源: 温杰Jay《权限系统怎样保护服务入口》][2026-12-22-77209627-Android系统服务_22_权限系统怎.md] [已验证: Context.java#checkSelfPermission、AppWidgetServiceImpl.java#SecurityPolicy.canAccessAppWidget@android-17.0.0_r1]

我们先看调用的是哪个重载。`updateAppWidget(ComponentName, RemoteViews)` 走 `updateAppWidgetProvider()`；下面讨论的是按 ID 提交的完整更新和局部更新，两者在服务端都走 `updateAppWidgetIds()`。[已验证: AppWidgetManager.java#updateAppWidget、partiallyUpdateAppWidget、AppWidgetServiceImpl.java#partiallyUpdateAppWidgetIds@android-17.0.0_r1]

**调用正常返回，某个实例没变。** `lookupWidgetLocked()` 找不到匹配且可访问的实例时返回 `null`，服务不会为这个 ID 单独报错。先在当前用户下调用 `appWidgetManager.getAppWidgetIds(provider)`，把这个提供方当前绑定的 ID 和后台任务保存的 ID 对照一下。确认实例已删除，就别再拿旧 ID 重试。列表里还有这个 ID，也只能说明查询时实例仍然绑定，宿主有没有画出新内容，单凭这份列表证明不了。[已验证: AppWidgetServiceImpl.java#getAppWidgetIds、lookupWidgetLocked、updateAppWidgetIds@android-17.0.0_r1]

**报 `SecurityException`。** `AppWidgetManager` 从 `Context.getOpPackageName()` 取包名，服务用 `Binder.getCallingUid()` 核对包名归属。看异常信息就能区分下面几种情况。涉及旧式集合异步转换时，还要看 `AppWidgetManager` 的错误日志，异常未必会抛到调用处。[已验证: AppWidgetManager.java#tryAdapterConversion、AppWidgetServiceImpl.java#SecurityPolicy.enforceCallFromPackage、checkRemoteViewsUris、AppOpsManager.java#checkPackage@android-17.0.0_r1]

| 异常信息片段 | 先查什么 |
| --- | --- |
| `does not belong to` | 传入的包名是否属于发起 Binder 调用的 UID |
| `cannot access URI` | 调用 UID 能否读取该用户下的 `content://` URI |
| `Disallowed URI` | `RemoteViews` 中是否混入了 `file://` 等不允许的 URI 方案 |

服务端内部仍在用 `AppOpsManager.checkPackage()`，这个公开方法已在 API 30 弃用。应用需要查询包对应的 UID 时，用 `PackageManager.getPackageUid()`；这个查询和服务端的实例访问检查是两回事。[已验证: AppOpsManager.java#checkPackage@android-17.0.0_r1]

工作资料里的实例还要核对数据来自哪个用户、图片由哪个 `ContentProvider` 提供，以及能否把读权限授给宿主。若界面已经刷新，只有点击没反应，再查 `PendingIntent` 的目标和可变性。以 API 31 及以上为目标时，创建时必须在 `FLAG_IMMUTABLE` 与 `FLAG_MUTABLE` 中二选一；不需要填充参数时优先用前者。以 API 34 及以上为目标时，新建可变的隐式 `PendingIntent` 还会受到限制，优先明确指定目标组件。[已验证: RemoteViews.java#setOnClickPendingIntent、PendingIntent.java#checkPendingIntent@android-17.0.0_r1]

### 2. 每个用户和配置文件分别维护状态

多用户环境下，`AppWidgetServiceImpl` 的提供方、宿主和实例记录都带有用户维度：个人资料与工作资料中的同名包属于不同身份，所以我们写代码时，数据库缓存、图片 URI、任务唯一名称和 `appWidgetId` 映射都要按用户区分。


也正因为这样，单凭一个整数 ID，说明不了跨资料的实例归属，也换不来访问权。资料暂停或移除时，应用可能就此停止执行代码，所以清理工作别押在移除后的某一次回调上；收到生命周期事件或恢复启动时，就核对当前绑定的实例、停止失效工作并整理还能访问的缓存。

### 3. 保留最近可用快照

Widget 更新涉及多个进程，任何一段都可能暂时不可用。我们写稳健实现时，通常保留一份可快速构造的最近数据：

- 首次添加时先显示结构完整的本地状态；
- 后台刷新成功后一次性发布完整的新数据版本；
- 网络失败时保留旧值并更新错误提示；
- 图片加载失败时使用稳定资源占位；
- 收到删除回调后取消该实例不再需要的工作。

这套策略也能缩短广播入口的执行时间，避免每次启动都等待网络再提交首屏。

保留旧值是应用自己的恢复策略。Glance 1.2.0 的 `onCompositionError()` 默认用 `errorUiLayout` 构造一份新的 `RemoteViews` 并提交；布局 ID 为 `0` 时会重新抛出异常。组合出错、会话关闭后，要靠持久状态重建内容。若问题出在图片超限，可以重写回调，先提交一份不带位图的错误布局，避免恢复时再次超限。[源码：glance-appwidget 1.2.0，GlanceAppWidget.kt#onCompositionError、AppWidgetSession.kt#notifyWidgetOfError]


## 七、测量与排查

### 1. 三段耗时的拆分测量

第一节的三段模型在这里直接可用，耗时按这三段分别记录：

1. 提供方：取数、图像准备、构造 `RemoteViews`、调用更新接口；
2. `system_server`：AppWidget 更新与回调调度；
3. 宿主：接收消息、`apply` 或 `reapply`、测量、布局和绘制。

我们在 Perfetto 中同时观察提供方进程、`system_server` 和当前 Launcher；只看到提供方函数很快结束，还判断不了桌面更新是否顺畅。帧问题还要结合 [渲染管线总览](../../part2-performance/ch13-rendering-pipelines/01-android-view-pipeline-analysis.md) 和 [Perfetto 入门](../../part3-tools/ch14-perfetto/01-perfetto-intro-capture-reliability.md) 的分析方法。

如果跟踪里有 `appwidget update-intent`，先看它在哪里结束。系统在处理用户解锁时为相应实例开始这段跟踪，首次调度更新通知时就结束，甚至早于检查 `host.callbacks`；实例还没更新就被移除，也会结束这段跟踪。它既不覆盖每次业务更新，也代表不了桌面首帧耗时。[已验证: AppWidgetServiceImpl.java#handleUserUnlocked、scheduleNotifyUpdateAppWidgetLocked@android-17.0.0_r1]

采集到宿主的跟踪标记后，搜 `RemoteViews#inflateView` 看布局加载，搜 `RemoteViews#applyActions` 看同步动作。异步路径把动作初始化和实际应用分成 `RemoteViews#initActionAsync`、`RemoteViews#applyActionsAsync` 两段。再往后对照宿主的测量、布局和绘制。没采到这些标记，宿主是否复用了布局就还下不了结论。[已验证: RemoteViews.java#inflateView、performApply、AsyncApplyTask@android-17.0.0_r1]

要查系统登记的提供方、宿主、实例和更新周期，用下面的命令：

```bash
adb shell dumpsys appwidget
```

在 `dumpsys` 输出的 `Widgets:` 一节，按 `id=` 找到实例，核对同一条记录下的 `provider=` 和 `host=`，再看两处：

- `host.callbacks=null` 只说明抓取时没有宿主回调。调度时如果也是这个状态，服务会先记下更新序号，再跳过通知。宿主重新 `startListening()` 时，服务按请求的 ID 和上次更新序号返回待处理的更新，不会逐次回放离线期间的所有快照。
- `views_bitmap_memory=` 只在 `widget.views` 非空时输出，统计普通位图和 `Icon` 内位图的合计估算值。这个数可能高于异常里用来判定超限的普通位图用量。若超限后缓存已清空，这一行会消失，缺行和占用为零是两回事。[已验证: AppWidgetServiceImpl.java#dumpWidget、startListening、getPendingUpdatesForIdLocked、RemoteViews.java#estimateTotalBitmapMemoryUsage@android-17.0.0_r1]

`dumpsys` 还能查提供方的 `updatePeriodMillis`，但测不出更新耗时。我们在应用日志里记下用户、实例 ID 和数据版本，再对照系统跟踪。宿主可控时，分别记录收到快照和应用完成的时间；Launcher 没有回执时，报告里就写明能观察到哪一步，API 返回时间只记作 API 返回时间。


### 2. 建立可复现的更新实验

我们要做一次有效的优化实验，至少要把以下条件固定下来：

- 同一设备、Launcher、Widget 尺寸和实例数量；
- 相同数据量、图片尺寸和缓存状态；
- 区分完整更新、局部更新与集合刷新；
- 同时记录宿主首次创建布局和复用现有布局的更新；
- 报告多次样本的分布，不用单次最小值代表结果；
- 检查省电模式、应用待机分桶（系统按活跃度限制后台资源的等级）和工作资料状态。

若优化只减少了提供方构造时间，宿主的布局或绘制没有变化，报告时就把收益写在这一段，别扩大到整条更新链路。

### 3. 常见现象与检查顺序

| 现象 | 优先检查 |
| --- | --- |
| 更新调用正常返回，桌面没有变化 | 对照当前用户下的绑定 ID 和宿主连接，再查完整快照是否存在、数据版本是否被去重 |
| 局部更新第一次无效 | 该实例是否先收到过完整更新 |
| 列表长时间显示旧数据 | 直接提交集合时查是否重建并提交了 `RemoteCollectionItems`；旧式适配器查首次配置、`onDataSetChanged()` 和转换日志 |
| 调整尺寸时跳变 | 尺寸模式、布局变体数量、是否使用 `SizeMode.Exact` |
| 更新抛出图像内存异常 | 解码尺寸、集合总图像量、缓存快照中的位图与 `Icon` |
| 只在应用前台收到监听器闹钟 | `OnAlarmListener` 的进程生命周期边界 |
| 多用户或工作资料显示错数据 | `UserHandle`（Android 的用户身份句柄）、实例映射、URI，以及用于隔离不同用户数据的数据库命名范围 |

排查时我们先确认实例、用户与宿主归属，再判断这次调用属于完整更新、局部更新还是集合刷新。身份或更新类型这两类错误排除掉之后，再进入图像解码和绘制耗时的排查，方向就不容易一开始找错。


## 八、全文小结

App Widget 的性能问题横跨提供方、`system_server` 和宿主进程三段。优化时先选对完整更新、局部更新或集合刷新语义，再控制 `RemoteViews` 动作、图像总量和更新频率；提供方调用快速返回时，Launcher 侧的应用和绘制通常还没完成。

Glance 改善的是状态到界面描述的组织方式，最终仍要生成 `RemoteViews` 并经过同一条跨进程链路。无论采用哪种写法，都应保留完整快照、按用户和实例隔离状态，并用覆盖三段进程的跟踪验证收益。

## 九、提交前检查清单

- [ ] 每个实例首次显示前提交完整 `RemoteViews`
- [ ] 局部更新只包含稳定布局上的少量属性变化
- [ ] 集合刷新路径与所用适配器类型匹配
- [ ] `RemoteViewsFactory` 从不可变快照读取数据
- [ ] `onUpdate()` 不执行网络、批量解码或长事务
- [ ] 调度机制与数据时效等级一致
- [ ] 不把 WorkManager 或非精确重复闹钟当成精确定时器
- [ ] API 37 监听器闹钟只用于进程组件仍存活的场景
- [ ] 位图按显示尺寸解码，换图时重建完整快照，合计普通位图和 `Icon` 内位图的用量
- [ ] 内容 URI 的授权与生命周期覆盖宿主读取
- [ ] 多实例共用取数结果，但保留实例配置差异
- [ ] 业务触发的 Glance 更新已按影响界面的持久状态版本去重
- [ ] 响应式布局优先使用有限尺寸断点
- [ ] Perfetto 覆盖提供方、`system_server` 和 Launcher

## 参考资料

- [AppWidgetManager.java（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/appwidget/AppWidgetManager.java)
- [AppWidgetServiceImpl.java（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/appwidget/java/com/android/server/appwidget/AppWidgetServiceImpl.java)
- [Context.java：应用自身的权限查询（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/Context.java#7499)
- [AppOpsManager.java：服务端使用的包名与 UID 校验（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/AppOpsManager.java#10494)
- [PendingIntent.java：目标与可变性检查（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/PendingIntent.java#442)
- [温杰Jay：Android 系统服务 22：权限系统怎样保护服务入口][2026-12-22-77209627-Android系统服务_22_权限系统怎.md]
- [AppWidgetHost.java（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/appwidget/AppWidgetHost.java)
- [AppWidgetHostView.java（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/appwidget/AppWidgetHostView.java)
- [RemoteViews.java（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/widget/RemoteViews.java)
- [RemoteViewsService.java（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/widget/RemoteViewsService.java)
- [AlarmManager.java（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/framework/java/android/app/AlarmManager.java)
- [AlarmManagerService.java（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/alarm/AlarmManagerService.java)
- [PluginActionManager.kt（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/SystemUI/shared/src/com/android/systemui/shared/plugins/PluginActionManager.kt)
- [PluginInstance.kt（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/SystemUI/shared/src/com/android/systemui/shared/plugins/PluginInstance.kt)
- [Plugin.kt（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/SystemUI/plugin_core/src/com/android/systemui/plugins/Plugin.kt)
- [高级 Widget 指南](https://developer.android.com/develop/ui/views/appwidgets/advanced)
- [集合 Widget 指南](https://developer.android.com/develop/ui/views/appwidgets/collections)
- [RemoteViews API 参考](https://developer.android.com/reference/android/widget/RemoteViews)
- [Android 17 的 Widget 图像内存限制](https://developer.android.com/about/versions/17/behavior-changes-17#memory-limit-widget)
- [AppOpsManager API 参考](https://developer.android.com/reference/android/app/AppOpsManager)
- [Jetpack Glance 概览](https://developer.android.com/develop/ui/compose/glance)
- [使用 Glance 构建响应式界面](https://developer.android.com/develop/ui/compose/glance/build-ui)
- [AlarmManager API 参考](https://developer.android.com/reference/android/app/AlarmManager)
- [AppWidgetManager API 参考](https://developer.android.com/reference/android/appwidget/AppWidgetManager)
- [Glance 1.2.0 发行说明](https://developer.android.com/jetpack/androidx/releases/glance#1.2.0)
- [`glance-appwidget:1.2.0` 源码 JAR](https://dl.google.com/dl/android/maven2/androidx/glance/glance-appwidget/1.2.0/glance-appwidget-1.2.0-sources.jar)
- [精确闹钟调度指南](https://developer.android.com/develop/background-work/services/alarms)
- [PeriodicWorkRequest API 参考](https://developer.android.com/reference/androidx/work/PeriodicWorkRequest)
- [后台任务的电源管理限制](https://developer.android.com/topic/performance/power/power-details)
- [Android 系统跟踪概览](https://developer.android.com/topic/performance/tracing)
- [【车载 Android】从 AAR 到 Plugin：Launcher 卡片插件化解耦实践](https://juejin.cn/post/7678556373495971883)
- [广播 ANR 的版本与优先级门槛](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)
- [TransactionTooLargeException](https://developer.android.com/reference/android/os/TransactionTooLargeException)
- [Chronometer时基](https://developer.android.com/reference/android/widget/Chronometer)：宿主本地计时。

[2026-12-22-77209627-Android系统服务_22_权限系统怎.md]: https://juejin.cn/post/7720962766128070690

升级 Android 或 Glance 后，要重新核对局部更新缓存、图像上限、集合适配器弃用状态、`GlanceAppWidget` 的会话执行方式和尺寸模式实现。
