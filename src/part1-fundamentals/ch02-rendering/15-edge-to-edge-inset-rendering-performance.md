---
title: Android 17 Edge-to-Edge 渲染与 WindowInsets 处理性能
chapter: '2.15'
section: '2.15'
status: finalized
applicable_versions: Android 15 (API 35) - Android 17 (API 37)
last_verified: '2026-12-28'
last_source_verified_at: '2026-12-28'
verification_scope_note: '2026-12-28 核对 Android 15～17 的版本条件、Android 17 r1 的窗口与动画分发、View 和 Compose 避让、IME 与预测性返回、FrameTimeline 和逐图层合成。Kotlin 片段做了编译检查，SQL 核对了表结构和筛选条件，未实测设备性能。'
last_rework_at: '2026-12-28T13:40:51+08:00'
last_idle_audit_at: '2026-10-20T14:37:40+08:00'
last_verified_against: 'Android 17 / API 37 / android-17.0.0_r1: PhoneWindow.java, DecorView.java, ViewRootImpl.java, InsetsController.java, InsetsState.java, InsetsSource.java, WindowInsets.java, WindowInsetsAnimation.java, ViewRootInsetsControllerHost.java, View.java, ViewGroup.java, Choreographer.java, ActivityInfo.java, WindowState.java, WindowRelayoutResult.java, WindowManagerService.java, DisplayPolicy.java, FrameTimeline.cpp, OutputLayer.cpp, Composition.aidl; Android Developers 15/16/17 behavior changes; Android edge-to-edge / software keyboard / WindowInsets / WindowManager.LayoutParams docs; Perfetto FrameTimeline; AndroidX Core 1.17.0 WindowCompat.java and API reference'
confidence: high
sources:
- type: official
  path: https://developer.android.com/about/versions/15/behavior-changes-15
- type: official
  path: https://developer.android.com/about/versions/16/behavior-changes-16
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all
- type: official
  path: https://developer.android.com/develop/ui/views/layout/edge-to-edge
- type: official
  path: https://developer.android.com/develop/ui/compose/system/insets
- type: official
  path: https://developer.android.com/develop/ui/views/layout/sw-keyboard
- type: official
  path: https://developer.android.com/reference/android/view/WindowInsets
- type: official
  path: https://developer.android.com/reference/android/view/WindowInsetsAnimation
- type: official
  path: https://developer.android.com/reference/android/view/WindowInsetsAnimation.Callback
- type: official
  path: https://developer.android.com/reference/android/view/WindowInsetsAnimation.Bounds
- type: official
  path: https://developer.android.com/reference/android/view/WindowInsets.Type
- type: official
  path: https://developer.android.com/reference/android/view/WindowManager.LayoutParams#SOFT_INPUT_ADJUST_RESIZE
- type: official
  path: https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/reference/androidx/core/view/WindowCompat
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/core/core/1.17.0/core-1.17.0-sources.jar
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/policy/PhoneWindow.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/policy/DecorView.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/InsetsController.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/InsetsState.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/InsetsSource.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/WindowInsets.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/WindowInsetsAnimation.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/DisplayPolicy.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: source
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/OutputLayer.cpp
- type: source
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/Composition.aidl
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootInsetsControllerHost.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewGroup.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/content/pm/ActivityInfo.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowState.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/WindowRelayoutResult.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowManagerService.java
- type: official
  path: https://developer.android.com/reference/android/view/Window
- type: official
  path: https://developer.android.com/reference/android/view/WindowInsetsController
- type: official
  path: https://developer.android.com/reference/android/view/WindowInsetsAnimationController
- type: official
  path: https://developer.android.com/reference/android/view/DisplayCutout
- type: official
  path: https://developer.android.com/reference/android/view/RoundedCorner
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/compose/foundation/layout/WindowInsets.Companion
- type: official
  path: https://developer.android.com/develop/ui/compose/system/insets-ui
- type: official
  path: https://developer.android.com/develop/ui/compose/phases
- type: official
  path: https://developer.android.com/develop/ui/compose/layouts/adaptive/support-desktop-windowing
- type: official
  path: https://developer.android.com/reference/android/app/Activity#onBackPressed()
- type: official
  path: https://developer.android.com/reference/android/window/OnBackInvokedCallback
- type: official
  path: https://source.android.com/docs/core/graphics/hwc
- type: official
  path: https://perfetto.dev/docs/analysis/sql-tables
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/InsetsAnimationThreadControlRunner.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ImeBackAnimationController.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/flags/windowing_frontend.aconfig
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/InsetsStateController.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/WindowManagerGlobal.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/RenderThread.cpp
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
- type: source
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Display.cpp
- type: source
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
tags:
  - edge-to-edge
  - windowinsets
  - rendering
  - system-bar
  - transparency
  - predictive-back
  - ime-animation
related_chapters:
- '2.14'
- '22.11'
- '22.6'
- '22.13'
---

# Android 17 Edge-to-Edge 渲染与 WindowInsets 处理性能

Android 15（API 35）开始对满足版本条件的 Activity 强制 Edge-to-Edge（内容延伸到系统栏和屏幕缺口后方）。它改变的是三件事：窗口布局、系统栏背景，以及 Insets（系统界面占用或建议避让的边缘区域）由谁负责。应用自己的渲染管线原样保留。

普通硬件加速窗口里的 View 或 Compose 页面仍沿 `ViewRootImpl → HWUI RenderThread（硬件加速渲染线程）→ App Window BLAST（应用窗口缓冲队列）→ SurfaceFlinger → HWC（Hardware Composer，硬件合成器）` 生成并显示。状态栏、导航栏、桌面 caption（标题栏）和 IME（输入法窗口）则作为系统 UI 或受控 Surface 参与同一 Display 的合成。

我们做性能分析时，先把问题分到三类里：

1. **窗口几何**：应用窗口是否覆盖系统栏和 cutout（屏幕缺口）区域；
2. **Insets 数据**：哪些系统区域与当前窗口相交，何时分发给 View 树；
3. **像素与 layer（合成图层）**：当前帧哪些内容重绘，SurfaceFlinger 与 HWC 最终如何合成。

这三层要分开查。混在一起容易看错对象：透明系统栏会被当成新增 GPU 合成层，Insets 动画会被当成每帧完整重新布局。

<!-- gracker-diagram: ch02-15-three-responsibility-boundaries -->
![Edge-to-Edge 的三层责任：几何、数据、像素](../../assets/diagrams/ch02/ch02-15-three-responsibility-boundaries.png)

图：窗口是否延伸到系统栏后方属于几何策略；WindowInsets 告知各组件需要避让的区域。应用和系统窗口最终各自产生像素并参与合成。DecorView color view 画入当前 App Window buffer，透明配置本身说明不了新增 Layer 或 HWC CLIENT 回退。

## 1. Android 15 到 Android 17 的行为变化

### 1.1 Edge-to-Edge 由运行平台和 target SDK 共同决定

同一个 target SDK 36 的应用，在 Android 15 上还能用 `windowOptOutEdgeToEdgeEnforcement` 退出 Edge-to-Edge，换到 Android 16 或 17 就不行了。Android 15～17 对 target SDK 35 及以上的应用默认启用 Edge-to-Edge；从 Android 16 起，这个临时退出项已弃用，且对 target SDK 36 及以上的应用禁用。迁移时要移除退出项，在两种导航模式下检查控件有没有被遮住。

落到源码上，`PhoneWindow` 里对应两项兼容性变更：

- `ENFORCE_EDGE_TO_EDGE` 从 `VANILLA_ICE_CREAM`（Android 15）target 开始启用；
- `DISABLE_OPT_OUT_EDGE_TO_EDGE` 从 `BAKLAVA`（Android 16）target 开始启用。

强制条件成立后，`PhoneWindow` 会设置 `PRIVATE_FLAG_EDGE_TO_EDGE_ENFORCED`，把 `mDecorFitsSystemWindows` 置为 `false`，并把状态栏颜色和导航栏分隔线颜色置为透明。Decor 不再把内容自动限制在系统栏以内。平台的 `Window.setDecorFitsSystemWindows()` 从 API 35 起弃用，强制模式下调用它也换不回旧布局策略。需要留白的控件由所在容器按 Insets 避让。

> 版本判断要同时记录 Android 设备版本和 target SDK，只看 `compileSdk`（编译时使用的 API 级别）或设备系统版本是不够的。

### 1.2 四类可见变化

| 区域 | Android 15+ 强制行为 | 应用需要处理的事 |
|---|---|---|
| 状态栏 | 背景默认透明，内容可以画到其下方 | View 用 `insets.getInsets(WindowInsets.Type.statusBars())` 读取避让量；Compose 可用 `WindowInsets.statusBars` |
| 手势导航栏 | 背景透明，内容可以画到手势区域 | 区分视觉内容与可滑动、可点击内容，必要时使用 `systemGestures()` |
| 三键导航栏 | 内容仍画到其后；默认可有 80% 不透明的对比度保护 | 手势导航和三键导航的颜色行为应分别处理 |
| Display cutout（屏幕缺口） | 非浮动窗口的 `DEFAULT`、`SHORT_EDGES`、`NEVER` 按 `ALWAYS` 处理 | 用 `displayCutout()` 保护关键内容，不能依靠黑边 |

同一批变化里还有 `Configuration` 尺寸。Android 15 起，target 35 及以上应用的 `screenWidthDp`、`screenHeightDp` 不再排除系统栏，尺寸与系统栏 Insets 解耦。资源限定符仍可使用这些值；运行时我们要拿布局几何，就改用实际容器、`WindowMetrics`（窗口边界指标）和 `WindowInsets`。

### 1.3 `enableEdgeToEdge()` 实际做了什么

`WindowCompat.enableEdgeToEdge(window)` 从 AndroidX Core 1.17.0 开始提供。按 [Core 1.17.0 源码包](https://dl.google.com/dl/android/maven2/androidx/core/core/1.17.0/core-1.17.0-sources.jar) 中的 `androidx/core/view/WindowCompat.java`，它会让内容延伸到窗口边缘、请求透明系统栏颜色，并按运行平台设置 cutout 模式；API 29 及以上还会关闭状态栏与导航栏对比度保护。剩下两件事要应用自己做：系统栏图标明暗由应用根据栏后内容通过 `WindowInsetsControllerCompat` 配置，三键导航的保护背景也按需处理。

为什么同样调用 `setNavigationBarColor()`，切换导航模式后效果不同？从 API 35 起，`setStatusBarColor()` 和 `setNavigationBarColor()` 都已弃用。强制 Edge-to-Edge 时，前者不再改变状态栏颜色，后者对手势导航无效，但仍可能影响三键导航的保护背景。`setStatusBarContrastEnforced()` 也在 API 35 弃用，在 Android 15 上仍可生效。需要自定义背景时，我们把它画在对应的系统栏后方。

## 2. Edge-to-Edge 与标准 App Window 出图拓扑

普通硬件加速 Activity 的出图主线维持原样，我们先把它摆出来对照：

```text
Insets / input / animation / invalidate / requestLayout
    ↓
Choreographer#doFrame（有到期回调时执行相应阶段）
    INPUT → ANIMATION → INSETS_ANIMATION → TRAVERSAL → COMMIT
                                            │
                              ViewRootImpl.doTraversal()
                                            ↓
                              performTraversals() 中按需绘制
                                            ↓
HWUI RenderThread → App Window BLASTBufferQueue
    ↓
SurfaceFlinger → HWC / RenderEngine → Display present
```

我们用这段骨架定位问题落在哪一层。Edge-to-Edge 带来的变化集中在两端：App Window 的内容可能覆盖更大的窗口区域，Insets 变化可能触发 traversal（View 树遍历）；生成与提交这一段照旧——Edge-to-Edge 没有自动另建一个应用 Producer（BufferQueue 生产端），出帧仍走 App Window 的 BLAST 队列。

### 2.1 系统栏背景画在哪里

系统栏透明之后，我们先要弄清这些栏的内容各自画在哪里。系统栏图标、手势 handle（导航手势提示条）、caption 控件等 SystemUI 内容可以有自己的窗口或 layer；应用侧的系统栏背景处理还可能发生在 `DecorView` 内部：

- `DecorView.updateColorViews()` 维护状态栏和导航栏的 color view（绘制栏背景的辅助 View）；
- `calculateNavigationBarColor()` 在 Edge-to-Edge 强制场景中可把三键导航栏颜色转成对比度 scrim（半透明保护层）；
- 这些 color view 最终画进当前 App Window buffer，统计应用 Surface 时按这个 buffer 算即可。

所以系统栏透明后有没有新增透明 layer、覆盖区域有没有新增绘制，都要落到实际对象上确认：layer 数量以 SurfaceFlinger layer tree（图层树）为准；App Window 内部的普通 View 或 DecorView color view，哪怕视觉上像一层遮罩，也仍然是 App Window 的一部分，不会因此变成 HWC layer。

### 2.2 HWC 回退 CLIENT 的判断依据

SurfaceFlinger 可以先要求某个图层走 `CLIENT`（客户端合成），例如输出设备不支持该图层的 dataspace（颜色数据空间）。HWC 在校验时也可以要求把 `DEVICE` 改为 `CLIENT`。我们要对照整个 Display 的可见图层，区分 SurfaceFlinger 提交的类型和校验后的类型。可以从这些条件查起：

- layer 的 format（像素格式）、dataspace、blend（混合方式）、transform（变换）、crop（裁剪）和 protected usage（受保护内容标志）；
- 可用 overlay plane（硬件叠加平面）、scaler（缩放器）、带宽与厂商限制；
- SystemUI、IME、transition leash（转场期间使用的临时父 Surface）、dim layer（调暗层）、多窗口和视频 layer；
- 当前 Display mode、分辨率、色彩模式与全局 transform。

透明或半透明 layer 可能影响合成策略；至于哪个图层交给 RenderEngine 合成、耗时多少，要从这一帧的实际记录里读。我们先在 FrameTimeline 里看目标 DisplayFrame 的 `GPU Composition`，再用同一帧的 HWC 记录和 layer trace 核对逐图层合成类型。场景能稳定复现时，也可以用 dumpsys（系统诊断输出）快照辅助判断。

### 2.3 新增绘制成本由哪些因素决定

窗口内容延伸到边缘之后，布局次数和像素绘制量要分开看：

- 如果边缘区域本来就在 App Window buffer 内，内容也没变，应用可以复用已有的 RenderNode 与 DisplayList（可重复回放的绘制命令）；
- Insets 数值变化或监听器修改 padding、margin、LayoutParams 时，可能请求 layout；
- 如果新增的边缘区域需要重绘，渐变、模糊、大图、视频采样或持续动画都可能增加绘制开销；
- 还要看 dirty region（需要重绘的区域）和 buffer age（缓冲区内容保留轮次）。跨设备比较时，也要考虑 GPU 分块渲染方式和驱动差异。

评估 Edge-to-Edge 的 GPU 成本，我们对比的是同一设备、页面和导航模式下的 App GPU 与 RenderThread、SurfaceFlinger composition 和功耗。系统栏高度乘屏幕宽度只能作粗估，以实测为准。

## 3. WindowInsets 分发链

### 3.1 系统状态到 View 树

排查 Insets 相关开销时，我们先弄清这份状态从哪里来、经谁计算、什么时候到达 View 树。主路径可以概括为：

```text
WMS InsetsStateController / InsetsSourceProvider
    ↓  InsetsState 与 InsetsSourceControl
ViewRootImpl
    ↓  InsetsController.onStateChanged()
ViewRootImpl.notifyInsetsChanged()
    ↓  mApplyInsetsRequested + requestLayout()，按需 scheduleTraversals()
ViewRootImpl.performTraversals()
    ↓  dispatchApplyInsets(root)
root.dispatchApplyWindowInsets(WindowInsets)
    ↓
View / ViewGroup hierarchy
```

WMS（WindowManagerService，窗口管理服务）维护带类型的 `InsetsState`、Insets source（区域数据源）和 `InsetsSourceControl`（控制权信息）。应用侧的 `InsetsController` 调用 `InsetsState.calculateInsets()`，结合数据源的可见性和窗口属性算出 `WindowInsets`。计算以窗口矩形 `mFrame` 为参照，附着在宿主上的 Insets 还要用到宿主矩形 `mBounds`。

状态变化需要重新分发时，`InsetsController` 通过宿主调用 `ViewRootImpl.notifyInsetsChanged()`。这个方法会设置 `mApplyInsetsRequested`、调用 `requestLayout()`，并在需要时安排 traversal。应用调用 `View.requestApplyInsets()` 则是请求根节点在本地重新分发已有状态，不会按 Insets type 分别发起 Binder（跨进程通信）请求。

<!-- gracker-diagram: ch02-15-state-to-view-dispatch -->
![InsetsState 到 View 树：先更新状态，再安排 traversal](../../assets/diagrams/ch02/ch02-15-state-to-view-dispatch.png)

图：系统状态变化经 ViewRootImpl / InsetsController 更新当前窗口 Insets，notifyInsetsChanged 请求布局和 traversal；应用 requestApplyInsets 也可要求本地重新分发。如果变化发生在 traversal 期间，当前这次遍历就可能分发新的 WindowInsets，不必等到下一帧。

### 3.2 一次 `WindowInsets` 可以同时携带多种 type

状态栏、导航栏、caption、IME、cutout、system gestures（系统手势区域）等信息可以出现在同一个 `WindowInsets` 中。下面用 AndroidX 的 `WindowInsetsCompat` 读取系统栏和缺口的合并结果，`insets` 就是监听器收到的对象：

```kotlin
val safe = insets.getInsets(
    WindowInsetsCompat.Type.systemBars() or
        WindowInsetsCompat.Type.displayCutout()
)
```

`systemBars()` 包含状态栏、导航栏、标题栏和系统覆盖层，不含 IME 和 cutout。这里用 `or` 合并 type mask（类型位掩码），`getInsets()` 对左、上、右、下分别取最大值。状态栏和缺口都占用顶部时，取两者中较大的避让量，不把高度相加。旋转、窗口 resize（调整大小）或系统栏显隐可能连续产生多个状态，实际分发几轮要看 trace 或日志。

### 3.3 Listener 和 override 处在同一条 dispatch 路径

`View.dispatchApplyWindowInsets()` 的实现规则很直接：

- 设置了 `OnApplyWindowInsetsListener` 时调用 listener（监听器）；
- 没有 listener 时调用 View 的 `onApplyWindowInsets()`；
- listener 可以主动调用 View 的默认实现，但平台不会替它再调用一次。

`ViewCompat.setOnApplyWindowInsetsListener()` 提供 AndroidX 兼容层和统一 API；“它能带来纳秒级调度优化”的说法缺乏依据。选 listener 还是 override（重写）方法，看组件封装方式和生命周期即可。

### 3.4 消费语义中的后代与兄弟节点

`ViewGroup` 自身返回 consumed（已消费）时，分发会在进入其子树前停止。父容器继续分发时，Android 11（API 30）及以上且 target SDK ≥ 30 的标准 `ViewGroup` 会把相同的 Insets 分别交给兄弟节点。target SDK 低于 30 时仍走旧路径：上一个子节点的返回值会传给下一个，遇到已消费的结果就停止。

如果在 `decorView` 根节点无条件返回 `CONSUMED`，再把 Insets 放入 `ViewModel` 供所有子 View 自行读取，会带来一组连锁问题：

- 切断依赖标准分发的 Material、Fragment、ComposeView 或 WebView 子树；
- 把窗口几何状态混入业务状态，增加生命周期与多窗口同步问题；
- 让同一组件在 Dialog、分屏或外接 Display 中拿到错误缓存。

我们把消费放在明确负责这块避让区域的容器里，并测试它的后代和兄弟节点仍然正常。

<!-- gracker-diagram: ch02-15-listener-consumption -->
![listener 与默认实现二选一；消费先影响当前子树](../../assets/diagrams/ch02/ch02-15-listener-consumption.png)

图：当前 View 有 listener 时调用 listener，否则调用 onApplyWindowInsets。ViewGroup 自身返回 consumed 会停止其子树分发；现代路径把相同输入分别交给兄弟节点，前一个子节点的返回值不会覆盖后一个节点的输入。target < 30 的兼容路径仍会顺序消费。

## 4. Insets Animation 的两条分发路径

排查 Insets 动画的开销时，我们先要知道动画帧落在 `Choreographer` 的哪个阶段。`Choreographer` 按下面的顺序执行回调，Insets 动画的调度位置由此决定：

```text
INPUT → ANIMATION → INSETS_ANIMATION → TRAVERSAL → COMMIT
```

`InsetsController.scheduleApplyChangeInsets()` 通常把进度更新投到 `CALLBACK_INSETS_ANIMATION`，排在普通动画之后、traversal 之前。但在动画启动期间，或由应用直接控制动画时，这个方法会立即执行进度回调。所以 trace 里没有 `insets_animation` 区间时，动画也可能正在推进。

### 4.1 有动画回调：分发 `onProgress()`

平台从 API 30 起提供 `WindowInsetsAnimation.Callback`。以系统驱动、正常结束的动画为例，注册了回调的 View 会依次收到：

- `onPrepare()`：布局切换前记录起始状态；
- `onStart()`：普通 Insets 已按结束状态分发，View 树已按需布局，还没绘制。这时从 View 读取终点位置。参数 `bounds` 给出动画期间 Insets 的上下限；
- `onProgress()`：动画进行时收到插值后的 Insets 与 running animations（当前仍在运行的动画列表）；
- `onEnd()`：动画完成或收尾时清理临时属性。

应用自行控制动画时，`WindowInsetsAnimationController.setInsetsAndAlpha()` 不会为每次进度更新触发完整的 Insets 分发。调用 `finish(shown)` 后才按指定的显隐状态收尾，控制器也不再可用。另一个容易漏掉的情况是取消：从 Android 12（API 31）起，如果动画在 `onStart()` 前取消，View 会在 `onPrepare()` 之后直接收到 `onEnd()`。

`ViewGroup` 根据 callback 的 dispatch mode（分发模式）决定是否把动画继续传给后代。这里分发的是 WindowInsets Animation 的回调树，与每帧调用普通 `onApplyWindowInsets()` 是两条路。

普通 Activity 的 View 动画回调在主线程执行。修改 `translationY`、alpha 这类渲染属性，通常不会引起 measure；修改 padding、margin、约束或列表结构则可能请求 layout。要判断开销，我们先看回调改了什么；可见列表项数只能作参考。

### 4.2 同步 Insets 动画的启用条件

没注册 View 动画回调，键盘滑动时也会逐帧收到普通 Insets 吗？[官方键盘指南](https://developer.android.com/develop/ui/views/layout/sw-keyboard)将默认同步动画的启用方式标为从 API 37.2 起可用，适用于采用默认窗口调整方式、没有自定义动画回调的应用。`android-17.0.0_r1` 已有相关代码，但代码存在和“API 37 基线设备默认启用”是两回事，后者要单独确认。读这版源码时，我们分两步看。

1. **窗口是否允许同步。** 对普通应用窗口，`WindowState` 先查 Activity，再查应用的 `PROPERTY_COMPAT_ALLOW_SYNCHRONIZED_INSETS_ANIMATION` 属性。两处都没配置时，才看可覆盖的兼容性变更 `ActivityInfo.ENABLE_SYNCHRONIZED_INSETS_ANIMATION`，它从 target SDK 36 起默认启用。WMS 在添加窗口和重布局的结果中都写入 `usesSyncedInsetsAnimation`。`ViewRootImpl.setView()` 从添加窗口的结果读取这个值，别把每次 relayout 都当成重新判定。
2. **这次动画走哪条路。** 对没有 View 回调的系统显隐动画，只要平台开关 `synced_insets_animation` 没开，或窗口不允许同步，`InsetsController` 就会选用独立的动画线程。显式跳过回调的动画也走这个线程。走到 `ViewRootImpl` 的进度分发时，逐帧 apply 还要求开关开启、窗口允许同步、`ActivityManager.isHighEndGfx()` 返回 `true`，且 `mHandlesWindowInsetsAnimation` 为 `false`。

最后一个条件要看一起运行的动画。只要其中有应用控制的动画、调整大小的动画，或带 View 回调的动画，`mHandlesWindowInsetsAnimation` 就会置为 `true`。即使其中一个动画先结束，也要等所有动画结束才清零。这样可以避免中途切换分发方式。

满足逐帧 apply 条件时，`dispatchWindowInsetsAnimationProgress()` 保存当前进度的 Insets，再调用 `notifyInsetsChanged()` 请求布局。源码注释指出这条路径可能消耗更多资源，因此排除了低端设备。排查时我们还要在 trace 里核对 `dispatchApplyInsets` 是否随动画反复出现，以及每次 traversal 里实际做了哪些布局工作。

<!-- gracker-diagram: ch02-15-animation-dispatch-branches -->
![Insets 动画：回调分发与条件式逐帧 apply](../../assets/diagrams/ch02/ch02-15-animation-dispatch-branches.png)

图：INSETS_ANIMATION 位于普通 ANIMATION 之后、TRAVERSAL 之前。有 View 动画 callback 时向回调树分发进度；没有 callback 且满足同步动画的其他条件时，进度 Insets 可经 notifyInsetsChanged 进入普通 apply / traversal。修改渲染属性和修改布局属性的成本仍取决于具体代码。

### 4.3 IME 动画的时长与回调次数

`WindowInsetsAnimation.getDurationMillis()` 在动画没有固定时长时返回 `-1`。即使时长已知，刷新率和掉帧也会影响实际回调次数。要还原输入框的运动过程，我们会记录回调时间和插值后的进度 `interpolatedFraction`。

假设系统驱动 IME 显隐，父容器已根据结束状态完成布局，动画期间父容器本身不移动。`target.bottom` 是相对父容器的坐标，拿起点和终点的差值就能让控件从原位滑到新位置。下面给单个 View 安装回调，期间由它独占 `translationY`。其他类型的动画也可能同时开始，所以记录起点、终点时都要筛选 IME。

```kotlin
fun installImeCallback(target: View) {
    val imeType = WindowInsetsCompat.Type.ime()
    val callback = object : WindowInsetsAnimationCompat.Callback(
        WindowInsetsAnimationCompat.Callback.DISPATCH_MODE_CONTINUE_ON_SUBTREE
    ) {
        private var startBottom = 0f
        private var endBottom = 0f
        private var baseTranslationY = 0f

        override fun onPrepare(animation: WindowInsetsAnimationCompat) {
            if ((animation.typeMask and imeType) == 0) return
            baseTranslationY = target.translationY
            startBottom = target.bottom.toFloat()
        }

        override fun onStart(
            animation: WindowInsetsAnimationCompat,
            bounds: WindowInsetsAnimationCompat.BoundsCompat
        ): WindowInsetsAnimationCompat.BoundsCompat {
            if ((animation.typeMask and imeType) != 0) {
                endBottom = target.bottom.toFloat()
            }
            return bounds
        }

        override fun onProgress(
            insets: WindowInsetsCompat,
            runningAnimations: MutableList<WindowInsetsAnimationCompat>
        ): WindowInsetsCompat {
            val ime = runningAnimations.firstOrNull {
                (it.typeMask and imeType) != 0
            } ?: return insets

            target.translationY = baseTranslationY +
                (startBottom - endBottom) * (1f - ime.interpolatedFraction)
            return insets
        }

        override fun onEnd(animation: WindowInsetsAnimationCompat) {
            if ((animation.typeMask and imeType) != 0) {
                target.translationY = baseTranslationY
            }
        }
    }
    ViewCompat.setWindowInsetsAnimationCallback(target, callback)
}
```

这里用的是几何差值，避开了直接写 `translationY = -imeBottom` 的做法：直接用 IME 底部距离，容易重复计算原有 padding 与位置，并在浮动 IME、分屏或横屏下把内容移到错误位置。

### 4.4 Android 17 的 IME 可见性变化

从 Android 17 起，无论 target SDK 是多少，应用没有自行处理配置变更时，系统都不再恢复之前的 IME 可见性。例如旋转导致 Activity 重建后，页面若仍需显示键盘，可以设置 `android:windowSoftInputMode="stateAlwaysVisible"`，或在新 Activity 的 `onCreate()` 中明确请求显示。

这会直接影响测试序列：旋转后的“IME 没有再次出现”不一定是 Insets 动画丢帧，我们先确认新 Activity 是否请求了 IME，再分析动画和布局性能。

## 5. 静态 Insets 的处理

### 5.1 组件原始 padding 与更新时机

监听器可能因 attach（挂接到 View 树）、可见性、窗口移动、系统栏变化或应用主动请求而多次执行，所以我们下面的写法每次都用组件原始 padding 加上当前读到的系统栏 Insets，回调重复执行也不会累加。

```kotlin
val initialLeft = list.paddingLeft
val initialTop = list.paddingTop
val initialRight = list.paddingRight
val initialBottom = list.paddingBottom

ViewCompat.setOnApplyWindowInsetsListener(list) { view, windowInsets ->
    val safe = windowInsets.getInsets(
        WindowInsetsCompat.Type.systemBars() or
            WindowInsetsCompat.Type.displayCutout()
    )

    val left = initialLeft + safe.left
    val top = initialTop + safe.top
    val right = initialRight + safe.right
    val bottom = initialBottom + safe.bottom

    if (view.paddingLeft != left ||
        view.paddingTop != top ||
        view.paddingRight != right ||
        view.paddingBottom != bottom
    ) {
        view.setPadding(left, top, right, bottom)
    }
    windowInsets
}
```

返回原对象，后代就能继续按各自的责任处理。只有当前容器明确拥有整个子树的避让策略时，我们才考虑返回 `CONSUMED`。

<!-- gracker-diagram: ch02-15-idempotent-padding -->
![每次用原始 padding 加当前 Insets，避免累加](../../assets/diagrams/ch02/ch02-15-idempotent-padding.png)

图：初始 padding 在安装监听器时保存一次；每次回调用当前窗口的 Insets 计算目标值，而不是继续加在上一次的结果上。目标值变化时才 setPadding，默认返回原 Insets，让后代继续处理自己的避让责任。

### 5.2 滚动内容与固定控件采用不同策略

- 列表背景和滚动内容可以延伸到系统栏后方，常见做法是设置内边距并关闭 `clipToPadding`（不按 padding 裁剪滚动内容）；
- FAB（悬浮操作按钮）、输入框、底部操作按钮等交互控件应避开 `systemBars()`；
- 依赖边缘滑动的 carousel（轮播控件）、bottom sheet（底部抽屉）或游戏控制区还要考虑 `systemGestures()`；
- 给三键导航栏画保护背景时，可以用 `tappableElement()` 取避让量。不要把导航栏的高度当成手势提示条的高度；
- 在 View 里，拿到平台的 `WindowInsets` 后，用 `insets.getInsets(WindowInsets.Type.displayCutout())` 读取缺口安全边距。API 30 起可用 `insets.displayCutout?.waterfallInsets` 单独判断瀑布屏弯曲区域。`displayCutout` 可能已在分发途中被消费，读到 `null` 时屏幕也可能有缺口。圆角的位置和半径则从 API 31 起用 `insets.getRoundedCorner(position)` 查询，指定位置没有圆角时返回 `null`。

### 5.3 Compose 中的 Insets 处理

标准 `ComposeView` 仍画入当前 App Window。Compose 的 `WindowInsets.safeDrawing` 和 `WindowInsets.waterfall` 都是属性。前者覆盖系统栏、缺口和 IME，后者描述瀑布屏弯曲区域。

以 `LazyColumn` 为例，列表用 `Modifier.imePadding()`，末尾的 `Spacer` 用 `Modifier.windowInsetsBottomHeight(WindowInsets.systemBars)`。键盘升起时，列表的底部 padding 逐渐增大，已经用掉的那部分 Insets 不会在 `Spacer` 里再算一次。等 padding 覆盖了底部系统栏，`Spacer` 的高度就降到 0。尺寸修饰符会扣除已消费的部分，自身不再消费 Insets。

性能判断仍要回到 Compose 的三阶段：

- 状态读取是否引起不必要的 recomposition（重组）；
- Insets modifier 是否让大范围 layout 重算；
- drawing（绘制）是否只更新需要变化的节点。

按 [Compose 的 Insets 指南](https://developer.android.com/develop/ui/compose/system/insets-ui)，Insets 在组合之后、布局之前更新。在组合阶段直接读数值，通常会晚一帧；内置的 Insets 布局修饰符把读取推迟到布局阶段。排查时我们记下 Compose 和 AndroidX 版本，对照重组和布局的 trace 来判断每帧做了多少工作，`remember` 只能作参考。

## 6. 多窗口、桌面窗口化与浮动 IME

同一进程的 Activity 和 Dialog 可以有各自的 `ViewRootImpl`、Insets 状态、Surface 和 BLAST 队列，却共用同一个 UI Looper（界面线程的消息循环）。这时两个窗口的 traversal 在同一线程上串行执行，普通硬件加速窗口还共享进程内的 RenderThread。看到主线程忙，我们先分清是哪一个窗口在更新。

桌面窗口化还要处理 caption：

- caption bar（窗口标题栏）即使在 immersive（沉浸式）模式下也可能保持可见；
- 使用 `systemBars()` 时已包含 caption，也可以单独读取 `captionBar()`；
- 自定义标题区域时，从 API 35 起可以用 `insets.getBoundingRects(WindowInsets.Type.captionBar())` 避开关闭、最大化等按钮。矩形已裁到窗口范围内，用的是窗口内的相对坐标。`insets.getFrame()` 返回计算 Insets 时假定的窗口尺寸，可能与布局结果不同，别拿它反推实际窗口大小；
- 调整桌面窗口大小时，在开启了 View 跟踪的 trace 里找 `handleResized`，看 `frameChanged` 的值。再对照同一帧的窗口位置和尺寸、Insets source 与 control、App traversal、Shell transition leash 和 App Window buffer geometry（缓冲区几何）。

浮动键盘明明挡住了输入框，为什么读到的 IME 底部避让量还是 0？`insets.isVisible(WindowInsets.Type.ime())` 看的是输入法是否可见。按 `WindowInsets.Type.ime()` 的 API 说明，键盘浮动或未停靠时，`insets.getInsets(WindowInsets.Type.ime())` 返回 `Insets.NONE`，所以 `bottom` 为 0。用 `getInsetsIgnoringVisibility()` 查询 IME 会抛出 `IllegalArgumentException`。

r1 的 `InsetsSource.calculateArbitraryInsets()` 用的是 IME 数据源矩形，它和屏幕上看得见的键盘轮廓可能不同。对可见的 IME 数据源，这个方法取它与窗口矩形的交集高度作为底部避让量，没有交集就返回 `Insets.NONE`。排查时，我们把 `InsetsState` 里的矩形和实际收到的 Insets 对上，再核对 windowing mode（窗口模式）、IME 窗口和 leash 的位置与尺寸。

软键盘的 `SOFT_INPUT_ADJUST_RESIZE` 和 `SOFT_INPUT_ADJUST_PAN` 互斥；底部避让量要看前面说的几何与可见性，调整模式本身给不了这个值。旧代码里，设置了 `FLAG_FULLSCREEN` 的窗口会忽略 `SOFT_INPUT_ADJUST_RESIZE`，这两个常量从 API 30 起都已弃用。隐藏状态栏可调用 `window.insetsController?.hide(WindowInsets.Type.statusBars())`，窗口取得控制权后请求才会生效。强制 Edge-to-Edge 时，在根内容 View 的 Insets 监听器里处理 `WindowInsets.Type.ime()`。

## 7. Predictive Back 与 Insets 的关系

Predictive Back（预测性返回）让用户在完成返回手势前预览目的地。Android 15 起，已启用预测性返回的应用或 Activity 不再需要打开开发者选项。Android 16、17 上，target SDK 36 及以上的应用默认启用系统返回动画。按默认行为，系统不再调用 `Activity.onBackPressed()`，也不再分发 `KEYCODE_BACK`。

`Activity.onBackPressed()` 从 API 33 起弃用。需要拦截返回事件时，可用 AndroidX Activity 1.6.0 及以上的 `OnBackPressedCallback` 接入预测性返回，或用 API 33 起提供的 `OnBackInvokedCallback`。消费返回事件可能阻止系统动画。若在应用或 Activity 上临时设置 `android:enableOnBackInvokedCallback="false"`，系统会关闭预测性返回动画并忽略平台回调，AndroidX 的 `OnBackPressedCallback` 仍可执行。

返回手势并不要求应用在同一个窗口里绘制两份页面。排查时，我们先看手势在控制什么：

- 返回桌面、跨任务、跨 Activity 时，系统可以基于窗口、Task 和 transition leash 组织动画；
- Fragment、Navigation 或 Compose 的自定义进度动画可以在应用内部更新 UI；
- 应用回调是否触发 composition、layout、draw，取决于具体导航库和页面实现；
- 如果返回手势先收起键盘，r1 的 `ImeBackAnimationController` 在允许预览时会根据手势进度调用 `setInsetsAndAlpha()`，不需要逐帧调用 `requestApplyInsets()`。在 `WINDOWING_MODE_MULTI_WINDOW` 或输入法全屏模式下，这条预览路径会跳过，确认返回时仍可走普通隐藏动画。

返回手势卡顿时，我们先把系统 transition（转场）与应用自定义动画分开。系统路径检查 WM Shell、SurfaceFlinger 的 layer 与 transaction，以及 DisplayFrame；应用路径检查返回进度回调、Compose 或 Fragment 状态变化、`doFrame` 和 App SurfaceFrame。详见 22.11。

## 8. Perfetto：定位 Insets 成本

到这里，分发路径已经理清；这一节我们把它们在 Perfetto 里逐个对上。

### 8.1 应用回调的 trace 标注

`ViewRootImpl.dispatchApplyInsets()` 自带名为 `dispatchApplyInsets` 的 trace section（跟踪区段），但同一线程上的多个窗口会用同一个名字。调试时，给业务监听器和动画回调加上带页面或窗口名的 `Trace.beginSection()`，并在同一线程的 `finally` 里调用 `Trace.endSection()`。

建议同时采集：

- 目标进程的 `Choreographer#doFrame` 与五类帧阶段 callback；
- `dispatchApplyInsets`、Choreographer 的 `traversal` 回调范围，以及实际存在的 `measure`、`layout`、`draw-VRI[...]` 等区间；
- 自定义 `InsetsApply/<screen>`、`ImeProgress/<screen>` section；
- RenderThread 上的 `DrawFrames <vsyncId>`（Android 17 的 `DrawFrameTask`）、dequeue 与 queue buffer（取出和提交缓冲区）；
- App 和 SurfaceFlinger FrameTimeline；
- WMS 与 WM Shell 的 Insets、IME、transition 和 SurfaceControl transaction；
- HWC composition type、client composition（客户端合成）和 present。

### 8.2 `traversal` 回调区间与实际执行的 layout

同一窗口已有待执行的遍历时，`ViewRootImpl.scheduleTraversals()` 用 `mTraversalScheduled` 避免重复投递。反过来，`Choreographer` 的一个 `traversal` 区间可以执行多个到期回调，包括同一线程上不同窗口的遍历。这个区间的个数只对应到期的回调批次；单个窗口遍历了几次、实际做了几次 layout，我们要展开区间看里面的子段。

我们先在 Perfetto 的 `process` 表里找到目标进程实例，把 `:upid` 换成它的 `upid`。把 `:start_ts` 和 `:end_ts` 换成 trace 中的纳秒时间戳。下面只统计应用主线程上起点落在这个半开区间内、已结束的切片，耗时按整个切片计算。窗口若建在其他线程上，改用该线程的 `utid` 筛选。

```sql
SELECT
  s.name,
  COUNT(*) AS count,
  ROUND(SUM(s.dur) / 1e6, 3) AS total_ms,
  ROUND(MAX(s.dur) / 1e6, 3) AS max_ms
FROM slice AS s
JOIN thread_track AS tt ON tt.id = s.track_id
JOIN thread AS t ON t.utid = tt.utid
WHERE t.upid = :upid AND t.is_main_thread = 1
  AND s.ts >= :start_ts AND s.ts < :end_ts
  AND s.dur >= 0
  AND s.name IN ('dispatchApplyInsets', 'traversal')
GROUP BY s.name;
```

`android-17.0.0_r1` 没有用名为 `performTraversals` 的切片包住整个方法。`dispatchApplyInsets` 可能嵌在 `traversal` 里，两行的 `total_ms` 只能分开读。我们先用自定义区段找准窗口，再展开同一帧的 `measure`、`layout` 和 `draw-VRI[...]`。如果普通分发随 IME 动画逐帧出现，核对第 4.2 节的条件；如果反复出现的只有 `ImeProgress`，就检查回调里有没有修改布局属性。

### 8.3 用 FrameTimeline 判断帧有没有错过显示时机

按 [Perfetto 的 FrameTimeline 文档](https://perfetto.dev/docs/data-sources/frametimeline)，这项数据源要求 Android 12 及以上，文档注明不支持 `SurfaceView`。这里查普通应用窗口，采集时开启 `android.surfaceflinger.frametimeline`。60 Hz 下的 16.67 ms 只是刷新周期的近似值，判断一帧有没有超期，以调度器给这帧的截止时间为准。

沿用上面的 `:upid`。先从 `actual_frame_timeline_slice` 查出该进程的 `layer_name`，把 `:layer_name` 换成带单引号的目标图层名。同一个帧标识可能对应多个 Surface，先筛图层再按耗时排序。

```sql
SELECT
  a.ts,
  a.dur / 1e6 AS actual_ms,
  a.surface_frame_token,
  a.display_frame_token,
  a.present_type,
  a.on_time_finish,
  a.jank_type,
  a.layer_name
FROM actual_frame_timeline_slice AS a
WHERE a.upid = :upid AND a.layer_name = :layer_name
  AND a.surface_frame_token != 0
  AND a.dur >= 0
ORDER BY a.dur DESC
LIMIT 40;
```

`actual_ms` 从应用开始处理帧算到 GPU 完成和帧提交两者中较晚的时刻，主线程耗时只是其中一段；一帧是否超期，要以它的截止时间来衡量。我们按进程和 `surface_frame_token` 对照预期时间线，先看 `on_time_finish` 判断应用是否按时完成，再看 `present_type` 判断显示时机。`jank_type` 只能缩小范围，还要把同一帧的应用回调、布局、RenderThread 和 SurfaceFlinger 的 DisplayFrame 对上。

### 8.4 整个 Display 的合成对照

要验证“Edge-to-Edge 导致 CLIENT composition”，至少完成以下对照：

1. 固定设备、Display mode、导航方式和页面内容；
2. 对比变更前后的可见 layer tree；
3. 用 `display_frame_token` 找到对应的 DisplayFrame。它的 `GPU Composition` 只标明这一帧是否用了 GPU 合成。对照变更前后目标图层最终的合成类型，可以判断它是否从 `DEVICE` 转为 `CLIENT`。要归因到 HWC，还得在同一帧看到 SurfaceFlinger 提交 `DEVICE`、HWC 校验后要求改为 `CLIENT`；
4. 检查是否同时出现 IME、transition、视频、dim、HDR 或多窗口变化；
5. 查看 RenderEngine client composition 和 present 路径，而非只看一个 `composeSurfaces` slice 的时长。

透明栏出现、SF duration 变长或功耗上升，任何一项都只是线索；HWC 回退的结论要建立在上面这组对照上。

## 9. 常见误判

我们把每个现象、它容易直接推出的结论和继续检查的对象放在一起对照：

| 现象 | 不能直接得出的结论 | 继续检查 |
|---|---|---|
| 内容画到状态栏后方 | 多了一个应用 Surface | App Window layer、SystemUI layer、DecorView color view |
| Insets 数值变化 | 每种 type 分别完成一次 Binder 分发 | `InsetsState` 序列、`dispatchApplyInsets` 次数 |
| `onProgress()` 每帧出现 | 每帧都执行普通 `onApplyWindowInsets()` | callback 路径与同步 apply 条件 |
| `traversal` 回调区间出现 | measure、layout、draw 全部发生 | traversal 内部子段和 View 请求来源 |
| 三键导航有半透明背景 | SurfaceFlinger 必须 CLIENT composition | DecorView scrim、layer composition type |
| IME 的底部避让量为 0 | 键盘已隐藏，输入框不会被挡住 | IME 可见性、键盘是否浮动、输入框位置和 IME 数据源矩形 |
| Predictive Back 卡顿 | 应用固定双份渲染页面 | 系统 transition 与应用自定义 progress 分开 |
| `doFrame` 超过 16.67 ms | 所有刷新率下都已超时 | 预期截止时间、`on_time_finish` 和 `present_type` |

## 10. 源码入口

以下平台入口我们按 Android 17（API 37）的 `android-17.0.0_r1` 核对：

- [`PhoneWindow.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/policy/PhoneWindow.java)：Edge-to-Edge compat change、opt-out 的版本条件、`decorFitsSystemWindows` 和系统栏颜色；
- [`DecorView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/policy/DecorView.java)：color view、三键导航 scrim、系统栏消费；
- [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)：Insets 状态变化、`dispatchApplyInsets`、同步动画条件与 traversal；
- [`InsetsController.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/InsetsController.java) 和 [`ViewRootInsetsControllerHost.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootInsetsControllerHost.java)：动画 runner（执行器）、`CALLBACK_INSETS_ANIMATION`、progress 分发；
- [`View.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java) 和 [`ViewGroup.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewGroup.java)：listener 与 override、消费和新旧兄弟分发语义；
- [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java)：Input、Animation、Insets Animation、Traversal、Commit 的帧内顺序；
- [`ActivityInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/content/pm/ActivityInfo.java)、[`WindowState.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowState.java)、[`WindowRelayoutResult.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/WindowRelayoutResult.java) 和 [`WindowManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowManagerService.java)：同步 Insets 动画 compat change、窗口资格计算，以及 add/relayout result 如何把 `usesSyncedInsetsAnimation` 传给 `ViewRootImpl`。

跟踪键盘返回动画时，从 [`ImeBackAnimationController.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ImeBackAnimationController.java) 的 `isBackAnimationAllowed()` 看起。要查谁要求 `CLIENT` 合成，对照 [`OutputLayer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/OutputLayer.cpp) 的 `writeCompositionTypeToHWC()` 和 [`Display.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Display.cpp) 的 `applyChangedTypesToLayers()`。

如果还要查 CPU 调度、频率或 fence，我们以 `android17-6.18-2026-06_r6` 为内核源码参照，分析具体设备时还要核对它实际运行的内核。

## 11. 检查清单

我们按下面的清单逐项核对：

- [ ] 是否按“运行平台 + target SDK”判断 Edge-to-Edge 和退出项？
- [ ] 是否分别处理手势导航、三键导航、status bar、caption 和 cutout？
- [ ] 是否避免用 `Configuration.screenHeightDp` 推导系统栏后的可用高度？
- [ ] Insets listener 是否保留原始 padding 与 margin，避免重复累加？
- [ ] 是否在明确了负责避让的容器之后才消费 Insets？
- [ ] IME 动画是否区分 callback progress 与同步 apply 路径？
- [ ] 是否记录实际动画时长、刷新率和回调次数，区分有无固定时长的动画？
- [ ] 多窗口是否按 Window、ViewRoot、layer、Display 分组？
- [ ] Predictive Back 是否区分系统 transition 与应用自定义动画？
- [ ] HWC `CLIENT` 与 `DEVICE` 结论是否有同一帧的 composition 记录支持？
- [ ] 是否对照 FrameTimeline 的预期和实际时间线，分清应用是否按时完成、帧是否按时显示？

## 总结

Edge-to-Edge 把“避开系统栏”的责任从窗口默认留白转给了应用布局，标准 App Window 的生产与显示主线保持原样。性能风险主要来自 Insets 变化后的主线程工作、错误的布局更新范围、动画期间逐帧 apply 或 progress，以及实际 Display layer 集合对 HWC 策略的影响。

排查时我们先识别路径：普通状态变化、动画 callback、同步 Insets 动画、桌面窗口 resize 和 Predictive Back 各有不同的调度时机与 layer 记录。把路径分清，再用 `dispatchApplyInsets`、traversal 子段、FrameTimeline 和 composition type（合成类型）对齐同一帧，才能判断该修 View 层、动画逻辑、窗口策略还是显示合成。
