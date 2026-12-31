---
title: SystemUI 性能分析
chapter: '7.4'
section: '7.4'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
tags:
- systemui
- jank
- launcher
- statusbar
- navigationbar
- notification-shade
- perfetto
related_chapters:
- '2.3'
- '2.4'
- '7.1'
- '7.2'
- '14.2'
confidence: medium-high
last_verified: '2026-12-28'
last_idle_audit_at: '2026-12-12T14:39:24+08:00'
last_source_verified_at: '2026-12-28'
verification_scope_note: '核对 Android 17 r1 的窗口、线程、Scene 与通知路径、显示策略、转场和帧关联，以及通知权限、自定义模板、AsyncTask 弃用和启动画面迁移条件。SQL 用合成事件验证筛选和单位；未在设备上测量性能，也未验证厂商实现。'
last_verified_against: 'AOSP android-17.0.0_r1: SystemUI, RemoteViews, AsyncTask, Choreographer, ViewRootImpl, HWUI, WM Shell, Launcher3 Quickstep, DisplayContent, BLAST and SurfaceFlinger Scheduler/FrameTimeline; AOSP aconfig, Android Developers and Perfetto documentation; Perfetto Trace Processor v54.0-7616314b3.'
last_rework_at: '2026-12-28T17:40:18+08:00'
sources:
- type: aosp
  path: frameworks/base/packages/SystemUI/aconfig/systemui.aconfig
- type: aosp
  path: frameworks/base/packages/SystemUI/res/layout/super_notification_shade.xml
- type: aosp
  path: frameworks/base/packages/SystemUI/res/layout/scene_window_root.xml
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/shade/ShadeViewProviderModule.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/shade/ShadeWindowLayoutParams.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/shade/NotificationShadeWindowView.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/stack/NotificationStackScrollLayout.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/collection/NotifInflaterImpl.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/collection/inflation/NotificationRowBinderImpl.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationRowContentBinderImpl.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/BigPictureIconManager.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/icon/ui/viewmodel/NotificationIconContainerStatusBarViewModel.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/icon/ui/viewbinder/NotificationIconContainerStatusBarViewBinder.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/phone/ui/StatusBarIconControllerImpl.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/window/StatusBarWindowControllerImpl.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/navigationbar/views/NavigationBar.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/navigationbar/views/NavigationBarView.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/navigationbar/gestural/DisplayBackGestureHandler.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/navigationbar/gestural/EdgeBackGestureHandler.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/util/concurrency/SysUIConcurrencyModule.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/scene/shared/flag/SceneContainerFlag.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/scene/SceneContainerFrameworkModule.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/scene/ui/view/SceneWindowRootViewBinder.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/compose/features/src/com/android/systemui/scene/ui/composable/SceneContainer.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/compose/scene/src/com/android/compose/animation/scene/SceneTransitionLayout.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/shade/shared/flag/DualShadeFlag.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/scene/ui/view/SceneJankMonitor.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/scene/ui/view/SceneTransitionLatencyMonitor.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/scene/ui/viewmodel/SceneTransitionBlurViewModel.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/collection/coordinator/PreparationCoordinator.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/collection/render/ShadeViewManager.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/collection/render/ShadeViewDiffer.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationInlineImageResolver.java
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationCustomContentMemoryVerifier.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationCustomContentCompat.java
- type: aosp
  path: frameworks/base/packages/SystemUI/res/layout/status_bar.xml
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/statusbar/window/StatusBarWindowControllerStore.kt
- type: aosp
  path: frameworks/base/packages/SystemUI/src/com/android/systemui/navigationbar/NavigationBarControllerImpl.java
- type: aosp
  path: frameworks/base/core/java/android/widget/RemoteViews.java
- type: aosp
  path: frameworks/base/core/java/android/os/AsyncTask.java
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java
- type: aosp
  path: frameworks/base/libs/WindowManager/Shell/src/com/android/wm/shell/dagger/WMShellConcurrencyModule.java
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: frameworks/native/services/inputflinger/PointerChoreographer.cpp
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/DisplayContent.java
- type: aosp
  path: frameworks/base/libs/WindowManager/Shell/src/com/android/wm/shell/startingsurface/StartingWindowController.java
- type: aosp
  path: frameworks/base/libs/WindowManager/Shell/src/com/android/wm/shell/transition/Transitions.java
- type: aosp
  path: packages/apps/Launcher3/quickstep/src/com/android/quickstep/views/RecentsView.java
- type: aosp
  path: packages/apps/Launcher3/quickstep/src/com/android/quickstep/TouchInteractionService.kt
- type: aosp
  path: packages/apps/Launcher3/quickstep/src/com/android/quickstep/TouchInteractionHandler.java
- type: official
  path: https://source.android.com/docs/setup/build/feature-flagging/flip-a-flag
- type: official
  path: https://developer.android.com/develop/ui/views/notifications
- type: official
  path: https://developer.android.com/develop/ui/views/launch/splash-screen
- type: official
  path: https://developer.android.com/develop/ui/views/launch/splash-screen/migrate
- type: official
  path: https://developer.android.com/develop/ui/compose/notifications
- type: official
  path: https://developer.android.com/develop/ui/compose/notifications/notification-permission
- type: official
  path: https://developer.android.com/about/versions/12/behavior-changes-12#custom-notifications
- type: official
  path: https://developer.android.com/reference/android/os/AsyncTask
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://perfetto.dev/docs/analysis/sql-tables#slice
---

# SystemUI 性能分析

普通 App 卡顿时，受影响的画面往往只在一个任务里。SystemUI 负责的状态栏、通知抽屉、锁屏和导航覆盖面大得多，同一段阻塞还可能与 Launcher（桌面与最近任务组件）、WM Shell（窗口管理的交互与动画组件）和目标 App 自己的动画重叠。只看 `com.android.systemui` 的主线程，容易分不清窗口由谁创建、工作落在哪个线程、最终画面何时呈现。这篇文章要做的，就是把这几个问题拆开回答。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。版本差异的讨论以 Android 12—16 的演进为参照，现行结论统一取 Android 17 / API 37。

在 `dumpsys window` 里搜到 `NotificationShade`，能判断设备用的是 legacy shade（传统通知面板）还是 SceneContainer（基于场景切换的新容器）吗？两条路径的窗口标题相同，甚至都能看到通知列表的测量。我们还得看目标构建的 flag（功能开关）、实际挂接的视图树和执行绘制的线程。

## 版本、flag、窗口和线程

先看版本和 flag。AOSP tag（源码版本标签）能告诉我们有哪些分支。比如 `status_bar_ui_thread` 和 `notification_shade_ui_thread` 分别描述状态栏和通知抽屉的线程配置，`edge_back_gesture_handler_thread` 则控制边缘返回的线程选择。前两个开关的声明只是配置本身；窗口有没有真的迁到专用线程、通知回调有没有跟着迁，我们要分别到窗口记录和线程轨道上确认。

我们先用下面这组只读命令，把设备身份、aconfig（Android 平台功能开关系统）状态、线程名和窗口名保存下来：

```bash
adb shell getprop ro.build.fingerprint
adb shell aflags list | grep -E 'com\.android\.systemui\.(scene_container|dual_shade|status_bar_popup_chips|status_bar_for_desktop|status_bar_root_modernization|status_bar_system_status_icons_in_compose|status_bar_ui_thread|notification_shade_ui_thread|edge_back_gesture_handler_thread|physical_notification_movement)'
adb shell ps -A -T
adb shell dumpsys window windows
```

把输出和 Perfetto trace（系统跟踪）一起保存。我们先从完整窗口记录里找 `NotificationShade`、`StatusBar` 和 `NavigationBar`，记下所属进程和 display id，再按 PID 查线程，别只留下匹配窗口名或线程名的那一行。线程存在只能说明它已创建；要确认哪条线程在画这个窗口，还得对照该帧的 ViewRoot traversal（视图树遍历）。

`aflags list` 用于读取当前设置。旧版本或量产构建若不提供该命令或不显示某个 flag，这项开关的状态就还没读到，可查产品配置，或在对应的 userdebug（可调试系统构建）上补查。工程机若按 aconfig 文档更改可写开关，需重启后复查设置和实际分支。

### 组件归属

下面这张表按画面或工作整理主要实现，以及分析时我们要确认的窗口或线程：

| 画面或工作 | Android 17 的主要实现 | 分析时要确认的窗口或线程 |
| --- | --- | --- |
| 状态栏窗口 | <code>Status<wbr>Bar<wbr>Window<wbr>Controller<wbr>Impl</code>、状态栏 View/Compose root（根节点）、通知与系统图标绑定 | <code>Status<wbr>Bar</code> 或 <code>Status<wbr>Bar(display<wbr>Id=N)</code> 窗口；主线程或专用 UI 线程 |
| 通知抽屉与锁屏主窗口 | legacy <code>Notification<wbr>Shade<wbr>Window<wbr>View</code>，或 <code>Scene<wbr>Window<wbr>Root<wbr>View</code> 承载的 View/Compose 混合树 | <code>Notification<wbr>Shade</code> 窗口；主线程或专用 UI 线程 |
| 通知列表 | <code>Shared<wbr>Notification<wbr>Container</code> 与 <code>Notification<wbr>Stack<wbr>Scroll<wbr>Layout</code>（简称 NSSL，通知列表容器） | Scene 与 legacy 两条路径都可能出现 NSSL |
| 三按钮导航 | <code>Navigation<wbr>Bar</code>、<code>Navigation<wbr>Bar<wbr>View</code> | <code>Navigation<wbr>Bar<wbr>N</code> 窗口及其 ViewRoot |
| 边缘返回 | <code>Edge<wbr>Back<wbr>Gesture<wbr>Handler</code>、<code>Display<wbr>Back<wbr>Gesture<wbr>Handler<wbr>Impl</code>、Back Panel（返回手势箭头面板） | <code>edge-swipe</code> input monitor（输入监听器）；<code>Back<wbr>Panel<wbr>Ui<wbr>Thread</code> 或主线程 |
| Overview / Recents | Launcher3 Quickstep 的 <code>Recents<wbr>View</code> 等组件 | 设备当前 Launcher 进程，包名不必然是 <code>com.<wbr>android.<wbr>launcher3</code> |
| 窗口转场与起始窗口 | WM Shell <code>Transitions</code>、<code>Starting<wbr>Window<wbr>Controller</code> | Shell main/animation/splashscreen executor（主逻辑/动画/启动画面执行器）所在线程及宿主进程 |
| 最终合成与显示 | SurfaceFlinger、HWC（Hardware Composer，硬件合成器）、显示驱动 | SurfaceFlinger、FrameTimeline（逐帧时间线）、fence（同步栅栏）与显示时序 |

在 AOSP 中，`SystemUIInitializer` 会组装 WM Shell 组件。`WMShellConcurrencyModule` 创建的动画和启动画面线程分别叫 `wmshell.anim`、`wmshell.splashscreen`。只有启用 `config_enableShellMainThread` 时才单独找 `wmshell.main`；关闭时，Shell 主执行器复用宿主的主执行器。没搜到 `wmshell.main`，先看宿主主线程上的转场回调。产品可能更换宿主，定位时以进程 `cmdline`（命令行标识）、PID 和线程轨道为准。

## 三个系统栏窗口的拓扑

我们先从布局文件看起：`super_notification_shade.xml` 的根节点是 `NotificationShadeWindowView`，并通过 `<include>` 引入 `status_bar_expanded`。注意 `status_bar_expanded` 是展开面板的布局名，和屏幕顶部的状态栏窗口是两回事。状态栏、通知抽屉/锁屏主窗口和三按钮导航栏，各自通过 `WindowManager.addView()` 路径创建窗口，三个入口都能从 `WindowManager.LayoutParams` 直接对上：

| 窗口 | 类型 | AOSP 标题 | 源码入口 |
| --- | --- | --- | --- |
| 顶部状态栏 | <code>TYPE_<wbr>STATUS_<wbr>BAR</code> | 默认屏为 <code>Status<wbr>Bar</code>，辅助屏为 <code>Status<wbr>Bar(display<wbr>Id=N)</code> | <code>Status<wbr>Bar<wbr>Window<wbr>Controller<wbr>Impl.<wbr>get<wbr>Bar<wbr>Layout<wbr>Params<wbr>For<wbr>Rotation()</code> |
| 通知抽屉/锁屏主窗口 | <code>TYPE_<wbr>NOTIFICATION_<wbr>SHADE</code> | <code>Notification<wbr>Shade</code> | <code>Shade<wbr>Window<wbr>Layout<wbr>Params.<wbr>create()</code> |
| 三按钮导航栏 | <code>TYPE_<wbr>NAVIGATION_<wbr>BAR</code> | <code>Navigation<wbr>Bar<wbr>N</code> | <code>Navigation<wbr>Bar.<wbr>get<wbr>Bar<wbr>Layout<wbr>Params()</code> |

窗口名和 Layer（图层）也未必一一对应：一个窗口可以在 SurfaceFlinger 中产生多个图层。窗口由谁创建，用 `dumpsys window` 确认；到了合成阶段，再按名称和时间在 SurfaceFlinger Layers 里找对应图层。

### Legacy shade 的树

`ShadeViewProviderModule` 在 `SceneContainerFlag.isEnabled == false` 时直接 inflate（按布局资源创建 View）`super_notification_shade.xml`。这棵树包含：

- 背景、通知区和前景 Scrim（半透明遮罩）；
- `status_bar_expanded`；
- `KeyguardRootView`；
- `SharedNotificationContainer`；
- bouncer（锁屏认证界面）、light reveal（亮屏揭示动画）等兼容内容。

<!-- gracker-diagram: ch07-04-legacy-shade-tree -->
![Legacy Shade 的视图职责](../../assets/diagrams/ch07/ch07-04-legacy-shade-tree.png)

图：Legacy Shade 的 XML 根直接包含展开面板、Scrim、锁屏与共享通知容器等区域；共享容器是根的直接子节点，与展开面板 status_bar_expanded 平级，NSSL 还可能由运行时 section 移入共享容器。

`NotificationShadeWindowView` 会在 `onMeasure()` 中写入 `NotificationShadeWindowView#onMeasure` slice（时间区间），并在 `requestLayout()` 时写入 instant event（瞬时事件）。它的类注释也写明：该 View 可以担任主 SystemUI 窗口的根节点，不过根节点只是它可能出现的位置之一，分析时我们以它实际挂接的位置为准。

### Scene shade 是 Compose 与 View 的混合树

Scene flag 开启时，`ShadeViewProviderModule` 改为 inflate `scene_window_root.xml`。该 XML 以 `SceneWindowRootView` 为根，仍通过 include 引入完整的 `super_notification_shade.xml`。随后，`SceneWindowRootViewBinder` 会：

1. 创建承载 `SceneContainer` 的 `ComposeView`。
2. 将 `legacy_window_root`（传统窗口根节点）设为不可见。
3. 把包含 NSSL 的 `SharedNotificationContainer` 从旧父节点移出，放到 Scene ComposeView 之后，作为同一窗口中的兄弟 View。

所以 Scene 开启后，我们仍要保留 NSSL 相关观察点：锁屏、Shade、QS（Quick Settings，快捷设置）等场景切换进了 Compose，通知行仍可以走 View 体系。一次面板展开，可能同时包含 Compose 的 recomposition/layout/draw（重组/布局/绘制）、NSSL 的 View 测量与状态计算、UI 线程的绘制记录、RenderThread 的绘制执行与提交，以及 SurfaceFlinger 合成。

<!-- gracker-diagram: ch07-04-scene-view-hybrid -->
![Scene Shade 的 Compose 与 View 混合树](../../assets/diagrams/ch07/ch07-04-scene-view-hybrid.png)

图：SceneWindowRootViewBinder 添加 ComposeView、隐藏 legacy root，并把共享通知容器移到根下。省略教育提示、Bouncer 专用 ComposeView 和认证涟漪等附加兄弟节点。

## SceneContainer 的开关与场景

要确认 Scene 路径有没有在跑，我们先看 `SceneContainerFlag.isEnabled`：它在 `android-17.0.0_r1` 中等于 `Flags.sceneContainer() && isEnabledOnVariant`，这个判定只看这两项，secondary flags（辅助开关）那一组不在条件之内。Automotive 等 SystemUI variant（产品变体）可以通过 `isEnabledOnVariant` 强制关闭；普通产品仍以目标构建的 aconfig 值为准。

Scene 开启后，`SceneContainerFrameworkModule` 的基础场景有 `Gone`、`Communal`、`Dream`、`Occluded`、`Lockscreen`。overlay（覆盖层）包括通知 Shade、QS Shade 和 Bouncer，Quick Actions 只在 `StatusBarPopupChips.isEnabled` 时加入。

要找 `Shade` 和 `QuickSettings` 两个场景，我们还得看 Dual Shade（通知和快捷设置分成两个面板）。在这个 tag 中，`DualShadeFlag.isEnabled` 的条件是 `(dualShade() || isDesktopDevice) && SceneContainerFlag.isEnabled`。这里的 `isDesktopDevice` 暂用 `statusBarPopupChips()` 的值，所以只查 `dual_shade` 一项会漏掉条件里的另一半；这个值只服务于开关判定，设备形态要另找依据。只有 Dual Shade 生效且资源 `config_includeQSAndShadeScenes` 为假时，才省去这两个场景。此时展开面板要跟踪对应的 overlay 过渡。

<!-- gracker-diagram: ch07-04-scene-configuration-branches -->
![Scene 内容集合的条件分支](../../assets/diagrams/ch07/ch07-04-scene-configuration-branches.png)

图：Dual Shade 开启并且资源配置不要求保留时，才省去 Shade/QS 两个 scene。通知与 QS overlay 仍在配置中；Quick Actions 另有条件。

### 性能观察点

- `SceneWindowRootViewBinder` 是传给 `view.viewModel()` 的 `traceName`，跟踪根节点挂接时的绑定。它不标记单次转场的起止。
- `SceneJankMonitor` 将特定 scene transition（场景过渡）映射到 `InteractionJankMonitor` 的 CUJ（Critical User Journey，关键用户操作流程）。
- `SceneTransitionLatencyMonitor.onTransitionStart()` 在目标为 Shade/QS scene 或相应 overlay 时启动 `ACTION_EXPAND_PANEL`，再向 `@Main Handler` 的队首投递结束回调。源码注释把它限定为首帧相关区间：以符合条件的转场开始通知启动，主线程队首回调结束；它不等待整段转场完成，也不以 present fence 为结束条件。
- `SceneTransitionBlurViewModel.requestWindowBackgroundBlur()` 根据过渡状态和进度计算模糊半径。这里仅在算出半径且状态为 `Idle` 时，才通过 `logRequestWindowBackgroundBlur()` 把请求值和支持状态记入 `WindowBackgroundBlur` 日志缓冲区。这条日志只到请求值这一层，动画逐帧的模糊半径要另外去量。
- `status_bar_root_modernization` 与 `status_bar_system_status_icons_in_compose` 是分别控制状态栏迁移的开关；只凭 `scene_container` 一个值推不出它们各自的状态，我们要到目标构建配置里逐项核对。

<!-- gracker-diagram: ch07-04-scene-monitor-boundaries -->
![Scene 监控的区间与呈现时点](../../assets/diagrams/ch07/ch07-04-scene-monitor-boundaries.png)

图：要量整段转场，找 `SceneContainer` 的转场起止回调和对应的 CUJ；要确认哪一帧显示出来，查 FrameTimeline 和呈现信号。`ACTION_EXPAND_PANEL` 的结束回调只覆盖它自己那段计时，这两个终点各按上面的对象去找。

要测模糊的成本，可以在可控分支中把模糊半径设为零，在同一设备、同一场景和相近热状态下与原配置对照，比较目标帧的 RenderThread、GPU 和 SurfaceFlinger 数据。

比较 PSS（按比例分摊的进程内存）时，还要记下场景数量和 `alwaysCompose` 配置。设为 `true` 的场景即使不可见也会保持组合。我们可以按 flag 组合分别记录冷启动后、稳定待机、展开 Shade、通知集中到达后的内存，再查状态对象、缓存、OEM 内容和 native/GPU（原生/GPU）分配；切换到 Compose 后 PSS 是涨是跌，要由这些对照数据来回答。

## 通知从入库到显示的路径

如果 App 调了 `notify()`，抽屉里却找不到这条通知，先查通知渠道是否可用。Android 13（API 33）起，非豁免通知还要查 `POST_NOTIFICATIONS` 授权。新装应用默认关闭通知；设备升级到 Android 13 或更高版本时，系统会为符合条件的已有应用预先授权。确认通知进入 SystemUI 的集合后，再把内容绑定、列表更新和窗口绘制分开看：

1. `NotifInflaterImpl.inflateViews()` 或 `rebindViews()` 把 entry（SystemUI 中的一条通知记录）交给 `NotificationRowBinderImpl`。
2. `NotificationRowBinderImpl` 创建或复用 `ExpandableNotificationRow`（可展开的通知行 View），更新图标，并通过 `RowContentBindStage` 请求需要的 contracted、expanded、public、single-line（折叠、展开、隐私、单行）等内容形态。
3. `NotificationRowContentBinderImpl` 创建 `AsyncInflationTask`；正常异步路径先在 `@NotifInflation Executor` 上恢复 Builder、生成模板与部分 View，加载所需图片并等待预加载任务。该阶段的结果经 `onPostExecute()` 回到 SystemUI 主线程，再发起 RemoteViews apply。
4. 新建 RemoteViews 内容走 `applyAsync()`，复用已有 View 走 `reapplyAsync()`，两者都显式传入同一个 `inflationExecutor`。worker（工作线程）按需创建 View、准备 Action。随后，`AsyncApplyTask.onPostExecute()` 在 `context.getMainLooper()` 对应的线程上执行剩余 Action，回调 `onViewApplied()` 或 `onError()`。
5. 异步 apply 失败时，`OnViewAppliedListener.onError()` 会在 UI 回调路径尝试同步 `apply()` 或 `reapply()`，用来区分异步框架的异常和通知内容自身的 inflate 失败。
6. 所需内容都处理完后，`finishIfDone()` 更新 row 并通知上层。`PreparationCoordinator.onInflationFinished()` 登记控制器，触发列表重新求值。要看哪些行挂到了树上，再查 `ShadeViewManager.onRenderList` 和 `ShadeViewDiffer.applySpec`。已有 row 可以原地更新，不必重新挂接。

<!-- gracker-diagram: ed07-04-notification-binding-handoffs -->
![通知绑定的执行器交接、图片等待预算与呈现时点](../../assets/diagrams/ch07/ed07-04-notification-binding-handoffs.png)

图：限定 Android 17 r1 的正常异步内容绑定：entry/row 请求所需形态，模板与图片准备、RemoteViews 准备共用同一 NotifInflation 执行器，中间经 SystemUI 主 looper 发起 apply，剩余 Action 与结果回调回到 RemoteViews Context 的主 looper。1000 ms 仅为该批 URI 预加载等待的共享预算，无 cache 或目标 URI 时可跳过。其他阶段另计。reapply 可在整批完成前修改已有 View。实际 ViewRoot 线程及窗口呈现仍须另查，异步失败的同步回退见下文。

在 r1 的 trace 里搜到 `NotificationContentInflater.AsyncInflationTask#doInBackground`，要去 `NotificationRowContentBinderImpl.kt` 找实现。`doInBackground()` 仍用这个旧名字打点。这里的平台代码还在用 `AsyncTask`，该类从 API 30 起已弃用，App 新代码应使用 `java.util.concurrent` 或 Kotlin 并发工具。

### 异步绑定后的线程分工

`NotifInflation` 在参考实现中是单个后台优先级 `HandlerThread`，由 `ExecutorImpl` 投递任务；Builder/模板阶段与后续 RemoteViews 准备阶段共享这个执行器，所以两边可能互相排队。回到线程上，`AsyncInflationTask.onPostExecute()` 使用默认主 looper，RemoteViews 回调使用其 Context 的主 looper，完成部分 Action、wrapper 更新和内容挂接等工作。

普通 RemoteViews 有 Action 时，在 worker 上找准备阶段的 `RemoteViews#initActionAsync`，在回调线程上找执行阶段的 `RemoteViews#applyActionsAsync`。两个名字里都有 `Async`，工作却分属两条线程。使用绘制指令的分支还会给两个名字加上 `WithDrawInstructions` 后缀。再到实际 ViewRoot 的 UI 线程上查 traversal。大量通知短时间内到达时，可能观察到：

- `NotifInflation` 队列持续工作；
- 多个异步结果在相近时刻完成；
- UI 线程集中把通知 row 加入 View 树；
- NSSL 与状态栏图标容器在随后几帧反复更新；
- RenderThread 或 SurfaceFlinger 在同一时间段承接更大的绘制与合成负载。

同步 fallback（后备路径）我们要单独标记。如果日志里出现 `Async Inflation failed but normal inflation finished normally.`，说明异步调用报错后，同步重试返回了结果。前面的异步准备已经花了时间，UI 回调又多做了一次同步处理。降低更新频率可能减少触发次数，失败原因还得沿原异常去查自定义 `RemoteViews`、资源、URI 权限或厂商控件。

<!-- gracker-diagram: ch07-04-async-apply-fallback -->
![异步 apply 失败后的同步回退](../../assets/diagrams/ch07/ch07-04-async-apply-fallback.png)

图：异步失败会在 UI 回调里尝试同步 apply/reapply；即使成功，这段同步路径的耗时也留在 UI 回调里。应定位失败原因，并核对同步回退是否拖延目标帧。

### NSSL 的测量成本由什么决定

`NotificationStackScrollLayout#onMeasure` 先调用父类测量并更新侧边距，再检查 `mSuppressChildrenMeasureAndLayout`。若为真，就跳过后面的显式遍历；否则对全部直接 child（子 View）调用 `measureChild()`，连 `GONE` 的也算，因为算法要用这些高度估算面板能容纳多少条通知。`View.measure()` 还会检查布局请求、测量规格和缓存，所以只数屏幕上看得见的通知行，我们既算不出遍历次数，也算不出有多少子树重新测量。

<!-- gracker-diagram: ch07-04-nssl-measure-branches -->
![NSSL 显式测量的抑制与 GONE 分支](../../assets/diagrams/ch07/ch07-04-nssl-measure-branches.png)

图：抑制标志控制 NSSL 自己的子项遍历。要比较两次展开时的测量成本，还需记录以下条件：

- entry 和 row 的数量要分开统计，因为有 entry 的通知未必有对应的 row；
- 分组展开/折叠和 heads-up（悬浮通知）状态；
- public、contracted、expanded、single-line 等内容变体是否已绑定；
- OEM 增加的包装层和装饰 View；
- 配置变化、字体缩放、屏幕形态切换触发的重新测量。

legacy 通过 pre-draw listener（绘制前监听器）调用 `updateChildren()`。Scene 则在 `onDraw()` 开始时调用 `onJustBeforeDraw()`，仅在 `mChildrenUpdateRequested` 为真时更新。两条路径的 slice 都叫 `NSSL#updateChildren`，里面会运行通知堆叠布局算法，应用当前状态或启动状态动画。最后都会调用 `avoidNotificationOverlaps()`，但 `physicalNotificationMovement()` 为假时，该方法直接返回。

<!-- gracker-diagram: ch07-04-nssl-update-entry-points -->
![Legacy 与 Scene 的 NSSL 更新入口](../../assets/diagrams/ch07/ch07-04-nssl-update-entry-points.png)

图：Legacy 使用 pre-draw listener；Scene 在 onDraw 开始且有待更新请求时进入。两条路径共用 NSSL#updateChildren，随后选择直接应用状态或启动状态动画。

### 普通模板、自定义 RemoteViews 与大图

我们按负载整理主要风险，以及分析时该查的位置：

| 负载 | 主要风险 | 证据入口 |
| --- | --- | --- |
| 标准模板高频更新 | entry 反复 rebind（重新绑定）、图标变化、多个完成回调集中到达 | <code>Notif<wbr>Inflation</code> 队列、row bind 日志、NSSL requestLayout |
| 自定义 <code>Remote<wbr>Views</code> | 层级复杂、资源异常、异步 apply fallback、内存校验失败 | <code>apply<wbr>Async/reapply<wbr>Async</code>、<code>on<wbr>Error</code>、<code>Custom<wbr>View<wbr>Memory<wbr>Size<wbr>Exceeded<wbr>Exception</code> |
| 大图通知 | 解码与缩放、像素常驻、异步预加载等待、纹理上传 | worker CPU、bitmap/native（位图/原生）内存、RenderThread 与 GPU |
| 分组通知 | summary/child（摘要/子通知）内容形态、展开状态与动画、更多 row 参与测量 | group 状态变化、NSSL measure/updateChildren |

从 Android 12（API 31）起，系统会为 `targetSdk >= 31` 的 App 套用标准通知模板，自定义内容只能占模板内的那块区域。复现时要记录 `targetSdk`，分别检查折叠、展开和悬浮布局。

Android 17 r1 还有一层独立的检查。开启 `notificationCustomViewUriRestriction()` 且通知含自定义 View 时，`NotificationCustomContentMemoryVerifier` 会检查图片内存。即使超过移除阈值，也要看该 UID 的 `CHECK_SIZE_OF_INFLATED_CUSTOM_VIEWS` 是否生效。这个兼容性变更默认对 `targetSdk > 36` 的应用启用，未启用时可以只告警。`onViewApplied()` 中的校验失败与 `onError()` 触发的同步重试，我们要分开查。

`BigPictureLayoutInflaterFactory` 只给展开布局中的 `BigPictureNotificationImageView` 接入 `BigPictureIconManager`。View 已显示时直接加载；尚未显示时，部分 URI/resource（资源）类型可先用占位图，取不到占位图就直接加载。bitmap（位图）、adaptive bitmap（自适应位图）和 data 类型会跳过这套延迟策略，因为图标本身已持有位图或数据。

<!-- gracker-diagram: ch07-04-big-picture-loading-types -->
![大图通知的类型与延迟加载条件](../../assets/diagrams/ch07/ch07-04-big-picture-loading-types.png)

图：BigPictureIconManager 对 bitmap、adaptive bitmap 和 data 类型跳过这套延迟策略；URI/resource 等类型能否延迟，还要结合功能开关、可见性和消费方状态。

`NotificationRowContentBinderImpl` 的正常异步任务为 `waitForPreloadedImages()` 传入 1000 ms。resolver 为这一批目标 URI 共用一个截止时间，并逐张递减剩余等待预算。也就是说，这一秒由整批图片共用，它只约束预加载等待这一段，整个绑定任务的总耗时要在其他阶段另行测量。该等待发生在 worker 中，UI 线程未必跟着卡一秒，但队列延迟、完成回调集中到达和后续纹理上传，仍可能影响可见帧。

App 更新同一条仍有效的通知时，沿用相同的 `(tag, id)`；未指定 tag 时按 `null` 处理。原通知已被清除，再调 `notify()` 就会新建通知。我们可以合并进度更新，内容未变时少调 `notify()`，保持模板稳定，避免频繁替换大图，控制自定义 RemoteViews 的层级。多条相关通知可以分组，但分组后仍要数实际参与测量的 row。SystemUI 侧则要保留异步路径，修复触发 fallback 的原因，并用同场景对照验证合并更新或增加缓存的效果。

## 状态栏图标：通知图标与系统状态图标分开看

状态栏图标在左右哪一侧，和它归哪一类是两回事。以 `status_bar.xml` 为例，时钟和通知图标区都在起始侧，但时钟更新不走通知集合。要追通知图标，我们从 `statusbar/notification/icon/ui` 的数据流看起：

- `NotificationIconContainerStatusBarViewModel.icons` 从 `iconsInteractor.statusBarNotifs` 生成 `NotificationIconsViewData`。map 在后台 context（协程执行上下文）中执行，更新再经过 `conflate()` 与 `distinctUntilChanged()` 控制：前者在下游来不及处理时保留最新值，后者过滤相邻相等结果。至于更新是否被压到“每帧最多更新一次”，要到实际帧里统计确认。
- `NotificationIconContainerStatusBarViewBinder.bindWhileAttached()` 按 `displayId` 选择图标 View store，再绑定到 `NotificationIconContainer`。
- 默认屏复用通知处理流程保存的 status bar icon；辅助屏使用 `ConnectedDisplaysStatusBarNotificationIconViewStore`，按通知 key 缓存为目标 display context 创建的 `StatusBarIconView`。

<!-- gracker-diagram: ch07-04-notification-icon-flow -->
![通知图标 Flow 的合并与去重](../../assets/diagrams/ch07/ch07-04-notification-icon-flow.png)

图：图标集合在后台映射，再合并积压值和过滤相邻相等值；算子之后的更新频率与最终呈现，仍要靠后续 View 与帧时间线分析。

`NICStatusBar#bindWhileAttached` 只覆盖绑定关系建立的过程。每次通知变化产生的帧耗时，我们还要从 Flow（异步数据流）更新、View 容器变化、ViewRoot traversal 与 FrameTimeline 中观察。

<!-- gracker-diagram: ch07-04-icon-store-by-display -->
![通知图标 View 的 per-display 选择](../../assets/diagrams/ch07/ch07-04-icon-store-by-display.png)

图：同一条通知数据可以对应不同的 View 实例：默认屏复用通知处理流程中的图标，辅助屏按 display context 创建并缓存 View。绑定入口的 trace 只到绑定为止，每次通知更新的完整帧要另行跟踪。

系统状态图标要按数据来源查。例如热点图标可以从 `PhoneStatusBarPolicy` 追到 `StatusBarIconControllerImpl`，网络、电话、电池、时钟、隐私指示和 OEM 扩展则分别找对应的状态源与绑定位置。产品若开启 `status_bar_system_status_icons_in_compose`，还要看迁入 Compose 的区域。通知图标增删和系统状态更新可能落在同一帧，合并通知更新并不会减少热点状态变化。

## 导航输入的两条路径

这里对比三按钮和边缘返回。三按钮从 `NavigationBarView` 查起，边缘返回看 `edge-swipe`。如果慢的是上滑回桌面或进最近任务，在 Launcher3 Quickstep 中应查 `TouchInteractionHandler` 的 `swipe-up` 输入监听和 `onInputEvent()` 选择的事件处理器。

### 三按钮导航

`NavigationBarView.onInterceptTouchEvent()` 和 `onTouchEvent()` 把事件交给 `mTouchHandler`，按钮再触发 back、home、recents（返回、主页、最近任务）等行为。定位三按钮延迟时，时间线应包含：

`InputDispatcher` 投递 → `NavigationBarN` 窗口 UI 线程 → 事件与按钮处理。此后分开记录导航栏 pressed/动画反馈帧，以及按钮行为触发的 WM/Launcher 或目标 App 状态变化与转场；两条结果路径可交叠，反馈帧不必等目标窗口切换完成。

<!-- gracker-diagram: ch07-04-three-button-parallel-results -->
![三按钮导航的反馈与行为分支](../../assets/diagrams/ch07/ch07-04-three-button-parallel-results.png)

图：从导航栏事件处理处分开跟踪反馈帧与目标窗口行为。底部只是可交叠的阶段示意，具体先后与耗时应读取设备 trace。

如果 Input 已经送达，按钮 pressed（按下状态）或动画却迟到了，先查这个窗口的 UI 线程和 ViewRoot；如果按钮反馈及时、窗口切换迟到，就继续看 WM Shell、Launcher 或目标 App。归因时我们按这两段分开算，整段延迟并不都记在 `NavigationBarView` 上。

### 边缘返回手势

`EdgeBackGestureHandler` 按 `displayId` 保存 `DisplayBackGestureHandler`。每个 `DisplayBackGestureHandlerImpl` 创建自己的 `InputMonitorCompat("edge-swipe", displayId)`，用 `UiThreadContext` 的 looper（消息循环）与 Choreographer 建立 input receiver（输入接收器），并注册系统手势排除区域监听器。外接屏还要确认处理器有没有建起来，例如 `onDisplayAddSystemDecorations()` 在该屏不支持桌面模式时就会返回。

`edge_back_gesture_handler_thread` 开启时，`SysUIConcurrencyModule` 创建具有显示相关优先级的 `BackPanelUiThread`；关闭时，同一个 `UiThreadContext` 改用 SystemUI 主线程。由此得到两个诊断分支，外加一条后续检查：

<!-- gracker-diagram: ch07-04-edge-back-thread-branches -->
![边缘返回的 per-display 输入与线程分支](../../assets/diagrams/ch07/ch07-04-edge-back-thread-branches.png)

图：边缘返回不依赖三按钮窗口的触摸入口；它使用 per-display input monitor。线程开关决定 UiThreadContext 使用专用 BackPanelUiThread 还是主线程。

- trace 中有 `BackPanelUiThread`：检查 input receiver、手势判定、Back Panel 绘制与该线程的 Choreographer；
- 没找到该线程：先查采集范围和线程名是否截断，确认开关关闭后再到 SystemUI 主线程找同一路径；
- 手势进入 back animation 后：继续看 WM Shell back transition、目标窗口与 SurfaceFlinger。

三按钮路径和边缘返回共享部分窗口管理结果，但输入入口不同：gesture mode（手势导航模式）中的边缘返回走 edge-swipe input monitor 和 Back Panel，我们只搜 `NavigationBarView` 会漏掉这一路径。

## 多显示、折叠屏与桌面窗口模式

折叠屏或外接屏设备上有几个状态栏，我们按 display 查。`StatusBarWindowControllerImpl` 持有 `mDisplayId`，辅助屏窗口标题带 display id（显示屏标识）。`MultiDisplayStatusBarWindowControllerStore` 按 display 提供 controller；通知图标 binder（绑定器）也接受 `displayId`。这些接口支持多屏；每块屏上有没有真的建起状态栏，我们回到窗口列表确认。

`DisplayContent.isSystemDecorationsSupported()` 先排除 VR 2D display 和不可信 display，再检查显示窗口设置与 `FLAG_SHOULD_SHOW_SYSTEM_DECORATIONS`。任一显式允许就返回支持。

两者都没放行时，只有 `ENABLE_DISPLAY_CONTENT_MODE_MANAGEMENT` 关闭才会检查旧的强制桌面分支。它要求打开强制桌面选项，目标是非私有的辅助屏，支持自由窗口模式，虚拟屏则不在它的目标之内。这里还会排除带 `FLAG_REAR` 的背面显示屏。该限制不影响前面显式放行的情况。

<!-- gracker-diagram: ch07-04-display-decor-policy -->
![Display 系统装饰的策略判断](../../assets/diagrams/ch07/ch07-04-display-decor-policy.png)

图：系统装饰支持先经过安全排除，再看设置/flag 与旧桌面条件。`FLAG_REAR` 排除仅属于旧强制桌面分支；设置或 flag 已显式允许时，不再进入该分支。要证明每块屏建起了系统栏，还要回到运行时窗口列表。

还有三件事容易混：

- `NavigationBarControllerImpl` 用 `SparseArray<NavigationBar>` 按 display 管理导航栏，并通过 WMS（WindowManagerService，窗口管理服务）查询该 display 是否有 navigation bar/taskbar（导航栏/任务栏）。连接屏的 Taskbar 可能由 Launcher 管理，SystemUI 的 `TaskbarDelegate` 负责协调状态与回调。
- AOSP Shade 是 display-aware（能够识别不同显示屏）的单例主窗口，可以在 display 之间移动，或在 display 移除时重新挂到默认屏；“每块屏都有一套 NotificationShade”的说法，要从窗口列表单独验证。
- 桌面任务布局、窗口装饰与转场主要属于 WM Shell desktop mode。任务应用的 View、Shell 的窗口装饰与输入系统的光标应按实际宿主分别分析；三者分开归因，desktop mode 渲染只覆盖其中一部分。

多显示性能，我们至少要分别记录：单屏折叠态、单屏展开态、外屏连接但休眠、双屏点亮、桌面窗口模式，以及导航栏与 Taskbar 两种界面形态。实验记录还要包含分辨率、刷新率、Layer 数、状态栏实例数和通知 Shade 所在 display。CPU、GPU、显存或 PSS 的增幅，只能根据同一设备上的对照数据得出。

## App 启动与 Overview 的参与者

从桌面或 Overview 启动 App，我们先分清启动类型。Android 12（API 31）起，系统在冷启动和需要创建 Activity 的温启动时提供启动画面，热启动不显示系统 SplashScreen。从最近任务恢复时，还要看 Shell 选的是任务快照、启动画面，还是无需起始窗口。

如果看到了两段连续的启动画面，我们先查 App 是否还保留独立的闪屏 Activity。旧方案若只覆盖 `android:windowBackground`，Android 12 起系统会用默认启动画面替代它。官方建议迁移到 `SplashScreen` API，优先使用 AndroidX 兼容库。平台 API 从 Android 12 起提供，兼容库可覆盖到 API 23。

下面按职责列出参与者。起始窗口、目标 App 生产 buffer、系统栏更新和转场可以交叠，不必按编号串行：

1. Launcher/Quickstep 接收点击或手势，更新 workspace（桌面工作区）、任务卡片或 Overview 状态。
2. system_server 的窗口管理核心创建并推进 transition（窗口过渡）。
3. WM Shell `Transitions` 接收 request/ready（请求/就绪）回调，选择 transition handler（过渡处理器），由 Shell main executor 调度；动画执行位置取决于所选 handler，可能在 Shell animation executor，也可能委托 Launcher 等 remote transition 宿主。
4. `StartingWindowController` 调用 `StartingWindowTypeAlgorithm` 在 splashscreen executor 中选择 snapshot（任务快照）、solid-color splash（纯色启动画面）、SplashScreen、windowless starting surface（无独立窗口的起始 Surface）或无起始窗口，并执行相应创建；移除请求先由 Shell main 上的 observer 协调，再把实际移除提交给 splashscreen executor。
5. 目标 App 提交首批 buffer。
6. SystemUI 更新状态栏、导航栏、锁屏或 Shade 的相关状态。
7. SurfaceFlinger 合成 Launcher、starting window、目标 App 与系统栏，并交给 HWC 和显示设备呈现。

<!-- gracker-diagram: ch07-04-launch-participants-overlap -->
![启动与 Overview 的多方参与](../../assets/diagrams/ch07/ch07-04-launch-participants-overlap.png)

图：启动职责按交叠关系排布，Shell handler、起始画面、目标 App 与系统栏可能同时在场；示意条长不表示真实耗时，生产者也未画全。

`Transitions.java` 保留了 `dispatchRequest: <type>`、`playTransition: <type>` 与 `<Handler>#startAnimation animated <type>` 等 WM trace。`StartingWindowController` 同时使用 Shell main executor 和 splashscreen executor；起始窗口的工作要按 executor 分开核对，Shell main 承担协调，创建与移除的实际执行在 splashscreen executor。

<!-- gracker-diagram: ch07-04-starting-surface-executors -->
![起始 Surface 的创建与移除执行器](../../assets/diagrams/ch07/ch07-04-starting-surface-executors.png)

图：添加请求分别提交 Shell main 状态协调与 splashscreen 创建工作；类型选择含 windowless/none。移除请求先协调，再派发实际移除。

Overview 卡顿时，在 Launcher 进程里搜 `RecentsView.applyLoadPlan`。r1 的 Quickstep 用 `TRACE_TAG_APP` 显式标记这个区间。展开它，能分别查 `RecentsView.applyLoadPlan.removeAllViews`、`RecentsView.applyLoadPlan.forLoop.bind` 和 `RecentsView.applyLoadPlan.forLoop.addTaskView`。其中 `forLoop.createTaskView` 包住的是从池里取任务卡片的操作，按这个名字数出的次数也就说明不了新建次数。

没有这条 slice 时，先确认是否采集了 Launcher 的应用打点。`mPendingAnimation` 非空时，方法会注册动画结束回调后返回，推迟处理；任务列表为 `null` 或为空时，它会清理卡片后返回。这两个分支都在 `traceBegin()` 之前。

Launcher 的包名和进程名受产品实现影响：AOSP 的参考实现是 Launcher3 Quickstep，Pixel 或 OEM 构建可能用不同包名。我们通过默认 HOME activity、进程 `cmdline` 和窗口 owner（所有者）找到当前宿主，固定的 `com.android.launcher3` 只是其中一个候选。

## 把 SystemUI 放回标准渲染管线

SystemUI 特殊在窗口数量多、状态来源多，还能通过开关选择专用线程；但 HWUI 的主路径仍遵循标准时序：

`VSync` 驱动对应窗口 UI 线程的 Choreographer。`doFrame()` 按 `INPUT`、`ANIMATION`、`INSETS_ANIMATION`、`TRAVERSAL`、`COMMIT` 顺序分发回调。输入和动画更新发生在相应阶段，ViewRoot 的 traversal/绘制记录及向 RenderThread 同步通常位于 `TRAVERSAL`，早于 `COMMIT`。RenderThread/HWUI 经 BLAST buffer queue（窗口缓冲队列）向 SurfaceFlinger 提交结果，再由 HWC/present 链路处理。各线程阶段可流水交叠，`COMMIT` 不等待 GPU 或显示呈现完成；它们的完成时刻需在各自时间线上确认。

<!-- gracker-diagram: ch07-04-ui-callback-render-pipeline -->
![SystemUI 的回调阶段与渲染流水](../../assets/diagrams/ch07/ch07-04-ui-callback-render-pipeline.png)

图：ViewRoot traversal 通常在 TRAVERSAL 回调中记录绘制并与 RenderThread 同步；COMMIT 在其后，GPU 或屏幕呈现的完成点要另找 fence 与 present。底部只表示可能流水交叠，不按时长比例绘制。

我们沿着这条路径核对时，记住几点：

- `doFrame` 很长，首先说明该 slice 的墙钟区间较长；其中可能包含 CPU 执行、Runnable 排队和阻塞等待。先结合 sched 分解，再判断输入、动画、measure/layout、绘制记录或同步等待哪一段变长。
- `Traversal` 包含 measure/layout、绘制记录和向 RenderThread 同步等工作。其尾部的 `syncAndDrawFrame()` 可能等待 RenderThread 状态同步；后续阶段处理不及时造成的 backpressure（反压）也可能延长 traversal。
- 对照窗口 UI 线程上的 Compose 重组、布局与绘制记录，核实哪些工作影响了这次 traversal。GPU 工作和显示合成要继续查 RenderThread、GPU、SurfaceFlinger 和 HWC。
- `requestLayout` instant event 只说明请求已经发出，当场是否完成 layout 要看后续的 measure/layout。
- 在 `actual_frame_timeline_slice` 中，一条 `SurfaceFrame` 记录同时带有 `surface_frame_token` 和 `display_frame_token`。前者标识生产端的帧，后者用于关联 SurfaceFlinger 的 `DisplayFrame`。不要把前者与后者直接判等。同一进程可能用同一个 `surface_frame_token` 更新多个图层，还要核对 `layer_name` 和进程身份。

### Perfetto 中的观察顺序

FrameTimeline 从 Android 12（API 31）起可用，我们采集时要启用 `android.surfaceflinger.frametimeline`。Perfetto 文档注明 `SurfaceView` 暂不受支持；遇到这类独立 Surface，要把它和宿主窗口的帧分开看，图层、buffer 和 fence 另查。下文的线程 slice 依赖目标进程的应用打点，要拆分 CPU 执行和等待时间还需采集调度事件。

先在用户操作对应的时间段比较 Expected 和 Actual。点选一条 `DisplayFrame`，沿连线找这次合成涉及的图层；如果只有通知抽屉停了一下，也可以反过来从 `NotificationShade` 查起。显示帧按时呈现是一回事，目标图层有没有按时交新内容是另一回事。看 `present_type` 时要把丢弃和迟到分开；标为丢弃的帧归丢弃一类，与已显示的帧分开统计。

| 步骤 | 要回答的问题 | 主要轨道或证据 |
| --- | --- | --- |
| 确认呈现异常 | 目标图层是否更新，生产端是否按时完成，显示帧是否按时呈现 | FrameTimeline 的 <code>on_time_finish</code>、<code>present_type</code>、<code>jank_type</code>，VSYNC、HWC |
| 找到受影响 Surface | 是 NotificationShade、StatusBar、NavigationBar、Launcher 还是目标 App | <code>Surface<wbr>Frame</code>、SurfaceFlinger Layers、窗口 owner |
| 确认生产者线程 | 哪个进程和 ViewRoot 产生该 buffer | 目标进程 UI 线程、RenderThread、BLAST |
| 细分应用或系统 UI 工作 | 输入、动画、绑定、measure/layout、绘制记录中哪段变长 | slice、sched（调度）、binder、CPU frequency（频率） |
| 检查后续阶段的反压 | UI 是否等待 RenderThread，RenderThread 是否等待 GPU/buffer，SurfaceFlinger 是否错过合成 | <code>sync<wbr>And<wbr>Draw<wbr>Frame</code>、dequeue/queue（出队/入队）、fence、SurfaceFlinger/HWC |
| 回到源码 | trace 名对应哪个 Android 17 方法，目标 flag 是否选择该实现 | <code>android-17.<wbr>0.<wbr>0_<wbr>r1</code> 源码、aflags、产品差异 |

下面的 Trace Processor SQL 用于列出 SystemUI 中三个已核对的通知列表 slice：

```sql
SELECT
  s.id AS slice_id,
  p.upid,
  p.pid,
  p.name AS process_name,
  t.utid,
  t.tid,
  t.name AS thread_name,
  s.ts,
  s.dur,
  s.dur / 1e6 AS wall_dur_ms,
  s.name
FROM slice AS s
JOIN thread_track AS tt ON s.track_id = tt.id
JOIN thread AS t USING (utid)
JOIN process AS p USING (upid)
WHERE p.name GLOB '*systemui*'
  AND s.dur >= 0 -- 排除尚未结束的 slice；空结果不证明该工作没有发生
  AND s.name IN (
    'NotificationShadeWindowView#onMeasure',
    'NotificationStackScrollLayout#onMeasure',
    'NSSL#updateChildren'
  )
ORDER BY s.ts;
```

查询结果给出已完成 slice 的墙钟时长，包含运行、调度等待或阻塞，与线程 CPU 时间是两个量。进程名和三个 slice 名只适用于相应实现及采集覆盖。空结果也可能来自 OEM 改名、未采集或未完成区间。接下来用实际进程/线程身份、Surface 与逐帧关联，核对同一时间范围内的 `SurfaceFrame`、`DisplayFrame`、RenderThread、SurfaceFlinger 和调度状态。时间重叠只能筛出候选，要认定用户可见卡顿，我们还得逐帧去看。

## 四类常见现场

下面把前面的窗口、线程和绑定知识用到四类现场上：Shade 展开、通知集中到达、返回手势、启动动画。每一类都从用户可见的异常帧入手，再回到对应的生产者线程。

### Shade 展开掉帧

先在 FrameTimeline 找到 `NotificationShade` 的异常帧，对照关联的显示帧和该窗口的 UI 线程：

- legacy 路径关注 `NotificationShadeWindowView#onMeasure`、NSSL measure 和 `NSSL#updateChildren`；
- Scene 路径还要加入 Compose recomposition/layout/draw、scene transition/CUJ、blur 请求；
- 两条路径都要检查 NSSL，因为 Scene 仍保留 View 通知容器；
- UI 线程没有超过该帧可用时间时，继续查看 RenderThread、buffer queue、SurfaceFlinger 和 GPU。

如果 NSSL 测量区间随通知总数增长，先用 sched 分清 CPU 执行和等待，再对照直接子项数、内容形态和层级。确认重测拖延了目标帧，再从减少重测入手。`NSSL#updateChildren` 变长，就检查分组、heads-up、动画状态与同一帧中的更新次数。UI 与 RenderThread 都没有异常而显示帧仍迟到，继续检查 SurfaceFlinger/HWC、其他图层或显示模式切换。

### 通知集中到达

我们分别检查三组信号：`NotifInflation` worker、SystemUI 窗口 UI 线程，以及状态栏/NotificationShade 的 FrameTimeline。常见原因包括 worker 排队、图片预加载、异步 apply fallback、完成回调集中到达、row 批量挂接、图标批量变化和 NSSL 连续重新计算。

主线程里没看到 `RemoteViews.apply()`，也要查 `RemoteViews#applyActionsAsync` 和后续列表更新。比如，worker 排队可能让新通知晚出现，但抽屉仍然滚动流畅。此时要量的是通知从进入集合到首次显示的延迟；要解释滚动掉帧，还得证明哪一步拖延了滚动中的目标帧。

### 返回手势反馈迟缓

我们以 input event 到达 `edge-swipe` receiver 为起点，以 Back Panel 首帧或目标窗口 transition 为终点。若 `BackPanelUiThread` 存在，主线程上的通知工作未必会直接阻塞箭头绘制；两条线程仍可能通过共享状态、WM 调用和合成资源相互影响。若 input receiver 很快、Back Panel 也按时出帧，只有窗口切换阶段变慢，就应检查 WM Shell 和目标 App。

### 启动动画不连贯

同一个时间范围内，我们应同时比较 Launcher、Shell、starting window、目标 App、SystemUI 和 SurfaceFlinger 的轨道，并区分：

- Launcher 任务卡或 workspace 自身掉帧；
- Shell handler 选择或动画执行延迟；
- starting window 创建慢或移除时机不合适；
- 目标 App 首 buffer 晚；
- StatusBar/NavigationBar 同期更新超预算；
- SurfaceFlinger/HWC 合成或 present 延迟。

归因时我们要走完三步：受影响的系统栏 SurfaceFrame 与其 UI/RenderThread 工作在时间上对应，这只建立候选。再证明最早拖延该帧的是哪个依赖，区分本地计算与等待外部资源。最后用同场景对照验证。时间重叠和 CPU 峰值都停在第一步，要认定 SystemUI 是根因，我们还得走完后两步。

## OEM 差异的处理方式

厂商经常改动状态栏层级、QS、锁屏、通知模板、插件、模糊、动画和线程开关。AOSP 方法可以提供稳定的分析起点，但具体类名与 trace slice 仍可能变化。所以我们审查厂商实现时，先保留三类材料：

- AOSP 基准源码与 flag；
- 产品分支相对 AOSP 的 diff；
- 目标设备的窗口、线程、Layer、Perfetto 和日志。

我们写结论时也要带上适用条件。例如，“Scene path 的 NSSL 仍参与通知行布局”有 AOSP 源码直接支持。“某机型在 120 Hz 下展开通知面板时 blur 是瓶颈”需要该机型的对照 trace。“连接显示器后会创建第二个 StatusBar”还需要 display policy（显示策略）与运行时窗口列表证明。

## 实战检查清单

采集前，我们先把现场固定下来：

- 记录 build fingerprint（系统构建指纹）、刷新率、分辨率、导航模式、折叠状态和外接屏状态。
- 保存相关 aconfig 值。
- 在 `dumpsys window` 里按 display id 记录实际存在的状态栏、通知抽屉和导航栏窗口，注明导航栏是否由 Taskbar 替代。
- 保存 SystemUI、Launcher、Shell 相关线程分别属于哪个进程。
- 固定通知集合、分组、图片和更新频率，控制温度与电源状态。

读 trace 时，我们按这几条来：

- 从异常 `DisplayFrame` 或未按预期更新的目标图层查起，核对帧关联、呈现状态和窗口 owner。
- 区分 MainThread、专用窗口 UI 线程、`NotifInflation`、RenderThread 和 Shell executor。
- 将 `requestLayout` 当成触发信号，将 measure/layout/draw 与 `syncAndDrawFrame` 分开。
- 对照 legacy/Scene、View/Compose、三按钮/手势、单屏/多屏分支。
- 检查 CPU 调度、频率、binder、GPU、buffer queue、SurfaceFlinger/HWC，避免只凭一条 slice 判断责任。

形成结论时，我们照这几条写：

- 写明 Android 17 tag、产品分支、flag 和 display 条件。
- 给出 FrameTimeline 与线程 slice 的时间关系。
- 标明直接源码事实、trace 观察和工程推断。
- 优化后复测同一场景，并报告分位数、missed frame 类型和 thermal（温控）状态。

## 与其他章节的关系

- **§2.4 MainThread 与 RenderThread 协作**：介绍标准 HWUI、BLAST 与 SurfaceFlinger 的分工；SystemUI 还需检查专用 UI 线程。
- **§7.1 卡顿的定义与分类**：SystemUI 仍需从 FrameTimeline 的用户可见帧开始判断责任。
- **§7.2 典型卡顿场景**：Shade、导航、启动和 Overview 的现象，需要结合这里的窗口与组件归属进一步分析。
- **§14.2 Perfetto View 解读**：线程、FrameTimeline、Layer 和 SQL 操作可参考该章。

## Android 17 源码与官方资料

- AOSP [`systemui.aconfig`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/aconfig/systemui.aconfig)
- AOSP [`super_notification_shade.xml`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/res/layout/super_notification_shade.xml)
- AOSP [`scene_window_root.xml`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/res/layout/scene_window_root.xml)
- AOSP [`ShadeViewProviderModule.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/shade/ShadeViewProviderModule.kt)
- AOSP [`ShadeWindowLayoutParams.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/shade/ShadeWindowLayoutParams.kt)
- AOSP [`NotificationShadeWindowView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/shade/NotificationShadeWindowView.java)
- AOSP [`SceneContainerFlag.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/scene/shared/flag/SceneContainerFlag.kt)
- AOSP [`SceneContainerFrameworkModule.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/scene/SceneContainerFrameworkModule.kt)
- AOSP [`SceneWindowRootViewBinder.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/scene/ui/view/SceneWindowRootViewBinder.kt)
- AOSP [`NotificationStackScrollLayout.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/stack/NotificationStackScrollLayout.java)
- AOSP [`NotificationRowContentBinderImpl.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationRowContentBinderImpl.kt)
- AOSP [`NotificationIconContainerStatusBarViewBinder.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/icon/ui/viewbinder/NotificationIconContainerStatusBarViewBinder.kt)
- AOSP [`StatusBarWindowControllerImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/window/StatusBarWindowControllerImpl.java)
- AOSP [`NavigationBarControllerImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/navigationbar/NavigationBarControllerImpl.java)
- AOSP [`DisplayBackGestureHandler.kt`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/navigationbar/gestural/DisplayBackGestureHandler.kt)
- AOSP [`DisplayContent.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/DisplayContent.java)
- AOSP [`Transitions.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/WindowManager/Shell/src/com/android/wm/shell/transition/Transitions.java)
- AOSP [`StartingWindowController.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/WindowManager/Shell/src/com/android/wm/shell/startingsurface/StartingWindowController.java)
- AOSP Launcher3 [`RecentsView.java`](https://android.googlesource.com/platform/packages/apps/Launcher3/+/android-17.0.0_r1/quickstep/src/com/android/quickstep/views/RecentsView.java)
- Android Open Source Project：[读取和修改 aconfig flag](https://source.android.com/docs/setup/build/feature-flagging/flip-a-flag)
- Android Developers：[View 应用的通知入口](https://developer.android.com/develop/ui/views/notifications)、[通知渠道与分组](https://developer.android.com/develop/ui/compose/notifications)
- Android Developers：[SplashScreen API](https://developer.android.com/develop/ui/views/launch/splash-screen)

- [NotificationInlineImageResolver.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationInlineImageResolver.java)
- [RemoteViews.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/widget/RemoteViews.java)
- [AsyncTask.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/AsyncTask.java)
- [SceneTransitionLatencyMonitor.kt](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/scene/ui/view/SceneTransitionLatencyMonitor.kt)
- [StatusBarWindowControllerStore.kt](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/window/StatusBarWindowControllerStore.kt)
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Perfetto slice 表与线程时间字段](https://perfetto.dev/docs/analysis/sql-tables#slice)

- [Launcher3 TouchInteractionService：服务入口](https://android.googlesource.com/platform/packages/apps/Launcher3/+/android-17.0.0_r1/quickstep/src/com/android/quickstep/TouchInteractionService.kt) 与 [TouchInteractionHandler：上滑手势的输入监听与分派](https://android.googlesource.com/platform/packages/apps/Launcher3/+/android-17.0.0_r1/quickstep/src/com/android/quickstep/TouchInteractionHandler.java#1006)
- [PointerChoreographer：输入系统光标控制（Android 17 r1）](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/inputflinger/PointerChoreographer.cpp)
- [WMShellConcurrencyModule：Shell 线程与执行器](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/WindowManager/Shell/src/com/android/wm/shell/dagger/WMShellConcurrencyModule.java#101)
- [DualShadeFlag：双面板启用条件](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/shade/shared/flag/DualShadeFlag.kt#36) 与 [SceneTransitionBlurViewModel：模糊请求和日志](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/scene/ui/viewmodel/SceneTransitionBlurViewModel.kt#98)
- [PreparationCoordinator：绑定完成](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/collection/coordinator/PreparationCoordinator.java#481) 与 [ShadeViewDiffer：通知树更新](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/collection/render/ShadeViewDiffer.kt#49)
- [NotificationCustomContentMemoryVerifier：图片内存校验与告警](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationCustomContentMemoryVerifier.kt#40) 与 [NotificationCustomContentCompat：目标版本条件](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/statusbar/notification/row/NotificationCustomContentCompat.java#34)
- [FrameTimeline.cpp：SurfaceFrame 与显示帧的关联](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#1215)
- Android Developers：[自定义通知的模板限制](https://developer.android.com/about/versions/12/behavior-changes-12#custom-notifications)、[通知运行时权限](https://developer.android.com/develop/ui/compose/notifications/notification-permission)、[AsyncTask 弃用说明](https://developer.android.com/reference/android/os/AsyncTask)、[启动画面迁移](https://developer.android.com/develop/ui/views/launch/splash-screen/migrate)
