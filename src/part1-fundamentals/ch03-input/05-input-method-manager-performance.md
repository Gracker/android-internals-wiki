---
title: InputMethodManager 与软键盘性能
chapter: '3.5'
section: '3.5'
status: finalized
last_body_apply_at: '2026-12-15T09:21:42+08:00'
last_review_finalize_at: '2026-12-15T10:27:48+08:00'
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
tags:
- input
- ime
- keyboard
- animation
- latency
- rendering
related_chapters:
- '3.1'
- '3.2'
- '2.3'
- '7.2'
last_verified: '2026-12-15'
last_verified_against: AOSP android-17.0.0_r1
confidence: medium
last_idle_audit_at: '2026-11-14T14:39:20+08:00'
last_source_verified_at: '2026-12-15T10:27:47+08:00'
sources:
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/inputmethod/InputMethodManagerService.java
- type: aosp
  path: frameworks/base/core/java/android/view/inputmethod/InputMethodManager.java
- type: aosp
  path: frameworks/base/core/java/android/view/InsetsController.java
- type: aosp
  path: frameworks/base/core/java/android/view/InsetsSourceConsumer.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/inputmethod/InputMethodBindingController.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/ImeInsetsSourceProvider.java
- type: aosp
  path: frameworks/base/core/java/com/android/internal/policy/PhoneWindow.java
- type: aosp
  path: frameworks/base/core/java/android/view/WindowInsets.java
- type: aosp
  path: frameworks/base/core/java/android/view/WindowManager.java
- type: aosp
  path: frameworks/base/core/java/android/view/InsetsAnimationControlImpl.java
- type: aosp
  path: frameworks/base/core/java/android/inputmethodservice/InputMethodService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/Session.java
- type: aosp
  path: frameworks/base/core/res/res/values/config.xml
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/inputmethod/AutofillSuggestionsController.java
- type: aosp
  path: frameworks/base/core/java/android/view/WindowInsetsAnimation.java
- type: aosp
  path: frameworks/base/core/java/android/view/inputmethod/ImeTracker.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/inputmethod/ImeTrackerService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/inputmethod/ImeShellCommandController.java
- type: aosp
  path: frameworks/base/core/java/com/android/internal/inputmethod/ImeTracing.java
- type: aosp
  path: frameworks/base/core/java/com/android/internal/inputmethod/ImeTracingPerfettoImpl.java
- type: aosp
  path: frameworks/base/core/java/android/tracing/inputmethod/InputMethodDataSource.java
- type: aosp
  path: external/perfetto/protos/perfetto/config/perfetto_config.proto
- type: official
  path: developer.android.com/reference/android/view/inputmethod/InputMethodManager
- type: official
  path: developer.android.com/reference/android/view/WindowManager.LayoutParams#SOFT_INPUT_ADJUST_RESIZE
- type: official
  path: developer.android.com/reference/android/view/Window
- type: official
  path: developer.android.com/develop/ui/compose/system/insets-ui
- type: official
  path: source.android.com/docs/core/graphics/winscope/capture/adb
- type: official
  path: perfetto.dev/docs/reference/perfetto-cli
- type: official
  path: perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: developer.android.com/about/versions/15/behavior-changes-15#edge-to-edge
- type: official
  path: developer.android.com/about/versions/16/behavior-changes-16#edge-to-edge
- type: official
  path: developer.android.com/develop/ui/views/touch-and-input/keyboard-input/visibility
- type: official
  path: developer.android.com/develop/ui/views/layout/sw-keyboard
---

# InputMethodManager 与软键盘性能

点一下输入框，`showSoftInput()` 已经返回，键盘为什么还没出来？一次显示请求通常要经过应用、`system_server` 和输入法（IME）三个进程。调用返回后，系统可能还在启动输入法、创建会话，或等输入法窗口画好、把动画控制权交给应用。只量这次调用，算不出用户等了多久。这一章我们就沿着这条链路，看等待时间分别落在哪些进程和阶段。

> 源码基线：AOSP `android-17.0.0_r1`，对应 Android 17、API 37。

分析时我们把下面四件事分开看：

1. 显示请求从应用到达 IME 的路径；
2. `startInput`、IME 绑定和窗口显示的独立状态；
3. 应用布局与 `WindowInsetsAnimation` 各在哪个环节影响帧时间；
4. ImeTracker、`dumpsys input_method` 和 Perfetto 各自能定位哪些等待阶段。

本章说的“冷”“热”描述的是状态，具体的时延数字要按条件来看：IME 实现、设备性能、进程驻留、词库初始化和当前系统负载都会改变结果，所以性能结论要来自同一设备、同一构建和同一输入法上的分位数数据。

## 1. 先分清三件事

### 1.1 输入连接、显示请求与屏幕可见

排查键盘显示慢时，我们先把输入连接、显示请求和屏幕可见三件事分开，看它们各自由什么状态和回调表示。

一个可编辑 View 同时获得 View 焦点和窗口焦点后，`InputMethodManager` 才能把它登记为当前服务目标（served view），也就是当前允许与输入法建立连接的 View，并为它建立或重启输入连接。输入法侧的生命周期回调与这个过程对应：

- `onStartInput(EditorInfo, restarting)`：新的编辑器开始输入，或现有输入连接被重启；
- `onStartInputView(EditorInfo, restarting)`：当前输入视图将显示，并准备接收该编辑器的输入；
- `onFinishInputView(finishingInput)`：当前输入视图结束；
- `onFinishInput()`：当前输入会话结束。

`showSoftInput()` 只表达“希望显示当前 IME”。如果输入连接已经存在，显示一个暂时隐藏的 IME 可以直接进入 `onShowInputRequested()` 和 `showWindow()`，不必再次调用 `onStartInput()`。所以排查重复初始化时，我们要确认初始化代码挂在哪个生命周期回调里。

<!-- gracker-diagram: ch03-05-connection-request-presentation -->
![输入连接、显隐请求与最终呈现各有状态](../../assets/diagrams/ch03/ch03-05-connection-request-presentation.png)

图：输入连接对应编辑器与 IME 的输入会话，显隐 API 表达显示意愿，最终 Insets 可见状态和目标显示帧还要分别确认。已有输入连接可以重复隐藏与显示，未必再次触发 onStartInput，所以初始化耗时和显示耗时要分开算。

### 1.2 API 返回值与标志的弃用时间

调用 `InputMethodManager.showSoftInput(view, flags)` 时，先确认 `view` 自身和所在窗口都有焦点。框架还会检查两件事：

- `hasServedByInputMethodLocked()` 检查 `view` 是不是当前服务目标。两者不同时，如果当前服务目标的 `checkInputConnectionProxy(view)` 返回 `true`，也能通过检查。
- 如果用户正在控制 IME 动画，框架会避免抢走控制权。预测返回正在隐藏 IME 时属于例外。

`showSoftInput()` 返回 `true`，只说明请求进入了后续处理。反过来，调用 `hideSoftInputFromWindow()` 时，目标 SDK 为 36 及以上的应用即使传入的窗口令牌与当前服务目标不匹配，也会得到 `true`。目标 SDK 低于 36 时，返回值只表示是否发出了请求。所以这个 `true` 我们只当“请求已进入处理”看，显示结果要到后面用 Insets 可见状态和 ImeTracker 确认。

这两个方法带 `ResultReceiver` 的重载都在 API 36 弃用：回调反映显隐结果并不可靠，跨进程传递的接收器还可能长期持有 `Activity`。只发请求可以用双参数重载；需要确认状态时，用 `WindowInsetsController.show()` 或 `hide()` 发请求，再从窗口收到的 `WindowInsets` 中读取 `isVisible(WindowInsets.Type.ime())`。

还要区分标志失效和 API 弃用的时间。`SHOW_FORCED` 在旧系统上可能让键盘在应用关闭后仍然显示，API 33 起仅在调用方有焦点时生效，并从该版本起弃用。Android 16（API 36）起，`SHOW_FORCED`、`SHOW_IMPLICIT`、`HIDE_IMPLICIT_ONLY` 和 `HIDE_NOT_ALWAYS` 都不再生效，后三个常量到 API 37 才标为弃用。所以使用双参数重载时，标志传 `0`。

### 1.3 “动画开始”与“用户看到完整键盘”的间隔

再看“动画开始”这个时刻，它和用户看到完整键盘之间还隔着一段过程。应用收到 IME 的 `WindowInsetsAnimation.Callback.onStart()` 时，应用布局可能已经按动画结束时的 Insets 排好了。在正常下发动画控制柄（leash）的路径中，窗口管理服务（WMS）还要求 IME 窗口 `isDrawn()`、Insets 数据就绪且服务端可见。所以 `onStart()` 相对于首个 buffer 提交的先后要看具体路径，目标显示屏是否已经呈现这一帧，也要另外确认。

| 目标 | 观察入口 | 能回答的问题 |
|---|---|---|
| 显隐状态 | `WindowInsets.isVisible(Type.ime())` | 窗口收到的 Insets 是否标记 IME 可见 |
| 请求停在哪一层 | ImeTracker 的状态和阶段（phase） | 最后记录了哪个阶段，请求是成功、失败、取消还是超时 |
| 应用过渡是否流畅 | 应用 FrameTimeline 与主线程轨迹区段 | 应用是否错过帧截止时间 |
| IME 自身是否流畅 | IME 进程 FrameTimeline 与 RenderThread | 输入法窗口是否掉帧 |
| 用户端到端感知 | 高速摄像同时拍下操作和屏幕 | 从操作到指定像素出现等了多久；录屏只能核对录到的画面 |

## 2. 显示请求的主链路

这一节我们跟着一次显示请求，看它从应用经 WMS、IMMS 到输入法的完整路径。`showSoftInput()` 通过检查后，会把请求交给当前 `ViewRootImpl` 的 `InsetsController`。直接调用 `WindowInsetsController.show(WindowInsets.Type.ime())` 则从这里开始，不经过 `showSoftInput()` 的服务目标检查。下图以键盘原先隐藏、应用窗口控制 IME 动画为例，展示 WindowManagerService（WMS）和 InputMethodManagerService（IMMS）如何处理请求。键盘已经显示或正在弹出时，`InsetsController` 可能直接取消重复请求。

```mermaid
flowchart TD
    A["App: WindowInsetsController.show(ime)"] --> B["InsetsController 更新 requestedVisibleTypes"]
    B --> C["IWindowSession.updateRequestedVisibleTypes()"]
    C --> D["WMS: WindowState / InsetsPolicy"]
    D --> E["ImeInsetsSourceProvider 更新客户端可见性"]
    E --> F["WMS Handler 通知 IME requested changed"]
    F --> G["IMMS.showCurrentInputInternal()"]
    G -->|策略和系统状态允许，需要显示| H{"IME、当前 client、session 是否就绪"}
    H -->|否| I["记录 PHASE_SERVER_WAIT_IME，保存当前请求令牌"]
    I -->|接入输入会话且焦点窗口仍请求显示| G
    H -->|是| J["IInputMethod.showSoftInput()"]
    J --> K["InputMethodService: onShowInputRequested()"]
    K --> L{"IME 是否接受显示"}
    L -->|否| M["请求失败或取消"]
    L -->|是| N["InputMethodService.showWindow()"]
    N --> O["WMS 等待 IME Surface 与 leash"]
    O --> P["App: InsetsController 启动动画"]
    P --> Q["WindowInsetsAnimation 回调与帧提交"]
```

图中的 leash 是 WMS 下发的 SurfaceControl 动画控制柄。应用借助它变换输入法图层，对输入法窗口的 Surface 则没有直接访问权。

这条路径上有三处容易漏看的地方，我们逐一过一遍。

第一，`InsetsController` 通过 `IWindowSession.updateRequestedVisibleTypes()` 把请求可见的 Insets 类型交给 WMS。WMS 更新目标窗口的状态后，`ImeInsetsSourceProvider` 再把输入法可见性请求的变化通知 IMMS。所以把现代路径概括成“应用直接通过 Binder 调用 IMMS”，会漏掉 WMS 这一段状态机。

第二，IMMS 的 `showCurrentInputLocked()` 只有在以下对象同时存在时才调用 IME：

- `InputMethodBindingController.getCurIme()` 非空；
- 当前客户端非空；
- 当前客户端的 `mCurSession` 非空。

条件不足时，IMMS 记录 `PHASE_SERVER_WAIT_IME`，把当前请求令牌（token）存入 `mCurStatsToken`。接入新会话时，如果焦点窗口仍请求显示，IMMS 可以复用这个令牌。后来的显示请求也可能取消前一个等待中的请求。条件齐备后，IMMS 才记录 `PHASE_SERVER_HAS_IME`，再由 `performShowIme()` 调用 `IInputMethodInvoker.showSoftInput()`。此后 IMMS 就会把 `mInputShown` 设为 `true`，此时输入法未必已经接受显示。

第三，输入法接受显示并执行 `showWindow()` 后，应用也不一定立刻开始动画。WMS 的 `ImeInsetsSourceProvider` 需要等输入法 Surface 已绘制、Insets 几何信息可用，并且能把带 leash 的控制权交给目标窗口。客户端已收到控制对象、但其中还没有 leash 时，`InsetsSourceConsumer.applyLocalVisibilityOverride()` 会将输入法 Insets 源设为不可见。所以排查时我们分别确认控制对象、leash 和 Insets 可见状态；单凭缺少控制权，还判断不了 IME 不可见。

再看没有控制对象、以及控制权被收回时的处理：没有控制对象时，这个方法直接返回，不覆盖服务端下发的可见性；控制权被收回时，`setControl()` 会恢复最近一次服务端下发的可见性。

Android 17 已没有独立的 `ImeInsetsSourceConsumer.java`。IME 特殊分支位于通用的 `InsetsSourceConsumer` 和 `InsetsController` 中，旧类名只对应早期版本，读 `android-17.0.0_r1` 时按这两个类找。

<!-- gracker-diagram: ch03-05-show-through-wms-and-leash -->
![显示请求经 WMS 转发，再等待 IME 动画控制权](../../assets/diagrams/ch03/ch03-05-show-through-wms-and-leash.png)

图：应用的 `InsetsController` 上报 `requestedVisibleTypes`，WMS 通过 `ImeInsetsSourceProvider` 把请求变化通知 IMMS。接口、客户端、会话齐备后，IMMS 才向输入法发起显示请求。输入法接受请求、调用 `showWindow()` 后，还要等窗口绘制和 Insets 就绪，应用拿到带 leash 的控制对象才能推进动画。

## 3. 冷启动、绑定和会话等待

### 3.1 用状态划分冷热路径

同样是打开页面后第一次弹出键盘，有的样本要启动输入法进程，有的已经建好了会话。这两类样本的耗时构成不同，所以比较耗时前，我们先记录请求发出时的状态：

| 状态 | Android 17 证据 | 后续工作 |
|---|---|---|
| 显示热路径 | `mCurIme`、当前客户端、`mCurSession` 均存在 | IMMS 可直接向输入法发送显示请求 |
| 服务已连接、会话未就绪 | `mCurIme` 存在，`mCurSession` 为空 | 等待会话创建和客户端绑定 |
| 正在绑定 | `mMainConnection` 存在，`mCurIme` 为空 | 等待 `onServiceConnected()`、输入法初始化和会话创建 |
| 未绑定 | `mCurToken`、`mMainConnection` 为空 | 绑定服务，必要时启动输入法进程 |
| 绑定疑似卡住 | `mCurToken` 存在，但 `mCurIme` 仍为空 | 核对绑定已持续多久，以及哪条路径触发了重连 |

`InputMethodBindingController` 里的 `TIME_TO_RECONNECT_MS` 是 3000 ms。已有绑定令牌但还没拿到 IME 接口时，有两处会检查从 `mLastBindTime` 算起的等待时间：

- 发起显示时，`setImeVisibleOrReconnect()` 发现等待时间达到阈值，就解绑并重建主连接。
- 启动输入、尝试复用连接时，`tryReuseConnection()` 在阈值内返回 `SUCCESS_WAITING_IME_BINDING`。达到阈值后，它返回 `null`，IMMS 接着调用 `unbindIme()` 和 `bindIme()`。

这两处都要等代码执行到检查点，系统并不会因为这个常量就在第 3 秒自动重连。所以统计时我们把重连样本单列，正常冷启动的预算另算，3 秒这个阈值只用来解释重连样本。

### 3.2 多组绑定连接与进程重要性

绑定本身也分几种。`InputMethodBindingController` 使用多组服务绑定连接：

- 主连接（main connection）负责维持输入法接口，具体绑定标志受 `lowerImeOomImportance` 开关影响；
- 可见连接（visible connection）在输入法要显示时增加，包含 `BIND_TREAT_LIKE_ACTIVITY`、`BIND_FOREGROUND_SERVICE`、`BIND_INCLUDE_CAPABILITIES` 和 `BIND_SHOWING_UI`；
- 系统还为特定多用户和工作资料场景准备后台连接（background connection）。

这套设计说明“已绑定”和“正在显示”对应不同的进程重要性。统一的冷、热耗时，以及某个输入法是否一定常驻，这套设计本身给不出答案；进程是否仍在、资源是否已加载、会话是否可复用，我们根据现场数据逐项判断。

<!-- gracker-diagram: ch03-05-binding-readiness-states -->
![IME 冷热先按接口、连接和会话状态分组](../../assets/diagrams/ch03/ch03-05-binding-readiness-states.png)

图：未取得接口可能要等进程与服务绑定，接口已连接但会话为空时还要等 session，接口、client 与 session 都在才具备热显示请求条件。main connection 维持服务接口，visible connection 表达正在显示所需的重要性。输入法是否常驻、耗时是否固定，单看某一个绑定字段推不出来。

### 3.3 启动抑制配置与进程隔离

AOSP `android-17.0.0_r1` 的下面这项资源用于控制“非文本编辑器获得焦点时是否抑制输入法启动”，默认值为 `false`：

```xml
<bool name="config_preventImeStartupUnlessTextEditor">false</bool>
```

这个资源允许设备厂商通过资源覆盖（OEM overlay）改为 `true`。启用后，IMMS 可在当前焦点没有落在文本编辑器时避免启动输入法，并为配置中的输入法或应用保留例外。它管的是“何时启动输入法”；输入法是否运行在隔离进程（isolated process），和这个资源没有直接关系。

绑定状态还影响其他子系统对输入的暂存行为。`AutofillSuggestionsController` 在输入法尚未连接时可暂存行内建议（inline suggestions）请求，并在主连接的 `onServiceConnected()` 后继续处理。源码能证明的只是请求被延后。它究竟减少了多少次冷启动、节省了多少毫秒，单凭这一点还下不了结论。

## 4. 应用侧如何可靠显示和确认 IME

Activity 刚创建时，输入框可能已经有焦点，窗口却还没有。若打开页面就是为了输入，我们可以在 `onCreate()` 设置好内容视图后用 `WindowCompat.getInsetsController()` 请求显示。这个 API 从 AndroidX Core 1.5.0 起提供。启动时别同时设置 `SOFT_INPUT_STATE_HIDDEN` 或 `SOFT_INPUT_STATE_ALWAYS_HIDDEN`。

```kotlin
if (editText.requestFocus()) {
    WindowCompat.getInsetsController(window, editText)
        .show(WindowInsetsCompat.Type.ime())
}
```

窗口暂时没有控制权时，显示请求要等拿到控制权后才能生效。若业务依赖显隐状态，我们先给根视图 `root` 注册监听器，再发请求。下面的 `renderImeState()` 由应用实现：

```kotlin
ViewCompat.setOnApplyWindowInsetsListener(root) { _, insets ->
    val imeVisible = insets.isVisible(WindowInsetsCompat.Type.ime())
    val imeBottom = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom

    renderImeState(visible = imeVisible, bottomInset = imeBottom)
    insets
}
```

`imeVisible` 表示 IME 的可见状态，`imeBottom` 表示它在当前窗口底部占用的空间。键盘可见时，底部占用也可能为零。监听器可能收到多次回调，`renderImeState()` 应先比较新旧值，避免重复刷新数据、触发导航或改写布局参数。

如果必须使用 `InputMethodManager`，可以等窗口获得焦点再提交请求。下面是 Activity 只在首次获得窗口焦点时尝试弹出键盘的写法，`editText` 已在 `onCreate()` 中初始化：

```kotlin
private var showImeOnFirstFocus = true

override fun onWindowFocusChanged(hasWindowFocus: Boolean) {
    super.onWindowFocusChanged(hasWindowFocus)
    if (!hasWindowFocus || !showImeOnFirstFocus) return
    showImeOnFirstFocus = false
    if (!editText.requestFocus()) return

    editText.post {
        if (!editText.isFocused || !editText.hasWindowFocus()) return@post
        getSystemService(InputMethodManager::class.java)
            ?.showSoftInput(editText, 0)
    }
}
```

`post` 给框架留出更新当前服务目标的机会。等任务真正执行时，焦点可能已经换了，所以还要再检查一次。若每次窗口重新获得焦点都请求显示，用户刚收起的键盘可能又会弹出来。

## 5. Insets 动画与帧时间

### 5.1 回调在哪个帧阶段执行

键盘弹出卡不卡，要看动画回调和帧时间。我们先看回调落在帧的哪个阶段。`ViewRootInsetsControllerHost.postInsetsAnimationCallback()` 把任务提交到 `Choreographer.CALLBACK_INSETS_ANIMATION`，`Choreographer` 在这一帧的界面遍历之前处理这批任务。对于系统控制、正常开始并结束的动画，我们可以在 `WindowInsetsAnimation.Callback` 中这样记录位置：

- `onPrepare()`：重新布局前，记下控件的起始位置；
- `onStart()`：应用已按结束状态的 Insets 完成布局，尚未绘制，记下控件的结束位置；
- `onProgress()`：按动画进度更新控件的位置；
- `onEnd()`：清理临时变换。

如果动画在 `onStart()` 前取消，Android 12 起会直接回调 `onEnd()`，Android 11 则在 `onPrepare()` 后不再回调。应用自己控制动画时，显隐结果还取决于调用 `finish(shown)` 时传入的值。所以 `onEnd()` 的次数和键盘成功显示的次数是两回事，统计显示次数时要另外找依据。

`android-17.0.0_r1` 的 `InsetsController` 为默认 IME 动画选取时长时，会看窗口有没有动画回调，以及键盘完全显示时底部 Insets 是否为零。有回调且底部 Insets 非零时取 285 ms，其他情况取 200 ms。两个值都不含动画开始前的等待，设备定制、交互式控制和动画取消还都可能改变实际耗时。这两个值只是默认动画本身的时长，应用的延迟目标要另外定。

### 5.2 `onProgress()` 中适合做什么

判断 Insets 动画是否引起卡顿时，我们逐项检查下面这些地方：

- 每帧只读取已准备好的值，更新 `View.translationY` 等属性；
- 加载数据、解析资源、访问磁盘或同步等待锁这些工作放到回调之外；
- 避免每帧创建临时集合、修改复杂 `LayoutParams` 或触发整棵层级重新测量；
- 需要跟随键盘滚动时，先在 `onPrepare()`、`onStart()` 保存起止位置，再在 `onProgress()` 应用差值；
- 给回调里的应用代码加上跟踪标记，再对照线程调度记录，区分执行和等待。

下面是平台 `WindowInsetsAnimation.Callback` 的方法片段。回调也会收到其他类型的动画，所以先筛出包含 IME 的帧，再给应用自己的位移计算和属性更新打标。`applyPreparedTranslation()` 由应用实现。

```kotlin
override fun onProgress(
    insets: WindowInsets,
    runningAnimations: MutableList<WindowInsetsAnimation>
): WindowInsets {
    if (runningAnimations.none { (it.typeMask and WindowInsets.Type.ime()) != 0 }) {
        return insets
    }
    Trace.beginSection("AppImeInsetsProgress")
    return try {
        applyPreparedTranslation(insets)
        insets
    } finally {
        Trace.endSection()
    }
}
```

在 Perfetto 里，`AppImeInsetsProgress` 只覆盖两个标记之间经过的时间，其中也可能有线程等待。若这段很短却仍然掉帧，就继续检查同一帧的界面遍历（traversal）、RenderThread、输入法进程和 SurfaceFlinger。

### 5.3 `adjustResize`、`adjustPan` 与 `adjustNothing`

各模式下平台的行为和检查重点如下：
| 模式 | 平台行为 | 性能检查重点 |
|---|---|---|
| `adjustResize` | 请求为输入法缩小可用区域；设置了 `FLAG_FULLSCREEN` 时，系统忽略这个请求 | 检查焦点控件是否可见，以及滚动容器的测量和布局开销 |
| `adjustPan` | 平移窗口以尽量保持输入目标可见 | 平移后的交互与可见区域是否符合产品要求 |
| `adjustNothing` | 平台不为输入法调整窗口内容 | 应用是否正确处理 Insets、滚动焦点并处理动画 |

`adjustResize` 和 `adjustPan` 不要同时用。旧代码若设置了 `FLAG_FULLSCREEN`，还要注意这个标志已在 API 30 弃用。只想隐藏状态栏时，改用 `WindowInsetsController.hide(WindowInsets.Type.statusBars())`。

`WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE` 常量也在 API 30 弃用，Views 页面仍可在清单里配置 `android:windowSoftInputMode="adjustResize"`。当时的迁移建议是调用 `Window.setDecorFitsSystemWindows(false)`，在根视图监听并处理 IME Insets，这个平台方法本身在 API 35 也已弃用。采用 edge-to-edge 布局时，除了清单配置，还要在容器里为系统栏、屏幕挖孔和键盘留出空间。

比如，底部的发送按钮被挡住了。先收起键盘，看按钮是否已经和导航栏重叠；再弹出键盘，在第 4 节的监听器里对比 `insets.getInsets(WindowInsetsCompat.Type.systemBars()).bottom` 和 `imeBottom`。`systemBars()` 不包含输入法。若按钮只在键盘弹出后被挡住，就检查布局是否用到了 `imeBottom`。键盘是否可见，仍然以 `imeVisible` 为准。

单凭模式名称算不出耗时。一个浅层 View 布局使用 `adjustResize` 可能很稳定，一个手动处理 Insets 的复杂页面也可能每帧反复布局。先满足可访问性和焦点可见性，再用 FrameTimeline 与界面遍历轨迹区段验证。

Compose 中的 `WindowInsets.ime` 和 `imePadding()` 属于 AndroidX Compose Foundation Layout。`imePadding()` 在布局阶段应用并消费相应的 Insets，子组件需要考虑父组件已经处理了多少。直接在组合阶段读取动态 Insets，读到的值可能晚一帧。排查重组和测量开销时，记录 Compose BOM 和实际库版本，检查在哪个阶段、哪些可组合函数里读取了 Insets。`frameworks/base` 的版本则说明不了这些库的行为。

## 6. 自定义 IME 的性能要点

自定义输入法要把“服务可用”“输入会话可用”和“首帧可见”分别优化。下面按服务、输入视图分别列出要做的事。

### 6.1 服务与输入会话

- `InputMethodService.onCreate()` 只初始化服务级必需对象，词库、网络、皮肤和非当前语言资源按需加载；
- `onStartInput()` 可能因编辑器切换频繁执行，同步打开大文件或等待模型初始化这类工作要挪出这个回调；
- 通过 `restarting` 和 `EditorInfo` 判断能否复用输入引擎状态；
- 输入连接建立前所需的最小资源优先，其余工作放到后台线程，并设计可取消任务，避免焦点已切走仍在占用 CPU。

### 6.2 输入视图与候选栏

- 首次创建输入视图时先提供可绘制的最小 UI，再补齐非关键资源；
- 候选结果高频变化时合并过时任务，只提交最新序列；
- 列表差异（Diff）计算可以离开主线程，View 变更仍回到主线程；
- 控制候选项中的图片解码、字体加载和对象分配；
- 分别跟踪输入法主线程、RenderThread 和 Binder 线程，避免把应用侧空闲误判成系统等待。

系统的可见连接会在显示期间提高输入法的绑定重要性，但初始化路径的长短仍由输入法自己决定，首帧优化也仍取决于它自身的服务和渲染实现。

## 7. 用 ImeTracker 定位请求停点

请求发出后停在哪一层，我们靠 ImeTracker 的记录来定位。以 `showSoftInput()` 为例，`dumpsys input_method` 里如果同时出现 `STATUS_FAIL` 和 `PHASE_CLIENT_VIEW_SERVED`，说明服务目标检查失败，这时先查调用时机、View 焦点、窗口焦点和当前服务目标。进度日志里的 `onProgress at PHASE_CLIENT_VIEW_SERVED` 才表示这项检查通过。直接调用 `WindowInsetsController.show()` 的请求则跳过这一步。

ImeTracker 用令牌关联客户端、`system_server` 和输入法对同一请求的记录。下表解释的是 `onProgress` 上报的各个阶段分别代表什么；一次显示未必从头到尾走完这张表。

| 阶段 | 进度记录的含义 |
|---|---|
| `PHASE_CLIENT_VIEW_SERVED` | 请求 View 已通过当前服务目标检查 |
| `PHASE_CLIENT_INSETS_CONTROLLER_DISPATCH` | 已取得 `InsetsController`，接下来可能还要切到 View 线程 |
| `PHASE_CLIENT_REPORT_REQUESTED_VISIBLE_TYPES` | 客户端准备上报请求可见的 Insets 类型 |
| `PHASE_SERVER_UPDATE_REQUESTED_VISIBLE_TYPES` | WMS 已找到请求对应的窗口 |
| `PHASE_SERVER_UPDATE_CLIENT_VISIBILITY` | 输入法 Insets 源的客户端可见性发生变化 |
| `PHASE_SERVER_WAIT_IME` | 输入法接口、客户端或会话尚未齐备 |
| `PHASE_SERVER_HAS_IME` | IMMS 可以向输入法发请求 |
| `PHASE_IME_SHOW_SOFT_INPUT` | `InputMethodService.InputMethodImpl` 开始处理显示请求 |
| `PHASE_IME_ON_SHOW_SOFT_INPUT_TRUE` | `onShowInputRequested()` 接受显示 |
| `PHASE_IME_SHOW_WINDOW` | 输入法进入 `showWindow()` |
| `PHASE_SERVER_GET_CONTROL_WITH_LEASH` | WMS 取得带 leash 的控制对象，准备下发 |
| `PHASE_CLIENT_ON_CONTROLS_CHANGED` | 客户端处理控制权变化，准备应用显隐动画 |
| `PHASE_CLIENT_ANIMATION_RUNNING` | 客户端把动画加入运行队列 |
| `PHASE_CLIENT_ANIMATION_FINISHED_SHOW` | 客户端完成默认显示动画 |

在 `mImeTrackerService#History` 里，`mActiveEntries` 是进行中的记录，`mCompletedEntries` 才有完整的请求耗时。`ImeTrackerService` 为每个请求保存一个 `mPhase`，新进度会覆盖旧进度，失败或取消时还可能写入发生问题的阶段。`reason` 说明的是为什么发起请求，失败原因要结合 `STATUS_FAIL`、`STATUS_CANCEL` 或 `STATUS_TIMEOUT` 和最后的阶段一起看：

- `SERVER_WAIT_IME` 超时：检查进程启动、服务绑定、会话创建和输入法崩溃。若是取消，先查是否有新请求取代了它。
- `IME_ON_SHOW_SOFT_INPUT_TRUE` 失败：尽管名字里有 `TRUE`，这里表示输入法拒绝了显示请求。
- 已进入 `IME_SHOW_WINDOW` 却迟迟拿不到 leash：检查输入法窗口绘制、Insets 和 WMS 的控制权下发条件。
- 已到 `CLIENT_ANIMATION_RUNNING`：对齐应用、输入法和 SurfaceFlinger 的帧，检查哪一侧错过了截止时间。

<!-- gracker-diagram: ch03-05-tracker-stop-and-frame-diagnosis -->
![先找请求停在哪个 phase，再分析动画帧](../../assets/diagrams/ch03/ch03-05-tracker-stop-and-frame-diagnosis.png)

图：按请求标识、窗口和显示屏核对记录。`ImeInsetsSourceProvider` 取得带 leash 的控制对象时，如果找不到原令牌，会以 `CONTROLS_CHANGED` 为由新建请求。所以即使两条记录时间相邻，我们也要先核对它们是否属于同一请求，再拿时间戳相减。

## 8. `dumpsys input_method` 应该看哪些字段

ImeTracker 定位到停点之后，我们再用转储看当时的服务端状态。先保存问题发生后的完整状态：

```bash
adb shell dumpsys input_method > input_method.txt
```

输出包括下面这些部分：

- `mStartInputHistory`：最近的输入启动记录；
- `mSoftInputShowHideHistory`：显隐原因、请求窗口、输入法目标等历史；
- `mImeTrackerService#History`：显示和隐藏请求及最终阶段；
- `mBindingController`：`mSelectedImeId`、`mCurImeId`、主连接、可见连接、`mCurIme`、显示屏与窗口可见性；
- `mCurClient`、`mImeBindingState`、`mEnabledSession` 以及 `mClientController` 下各客户端的 `sessionRequested`、`curSession`；
- `mVisibilityStateComputer` 中的 `mInputShown` 和上次的输入法目标 `mLastImeTargetWindow`；
- 当前输入客户端与当前输入法的异步转储（相应进程可用时）。

看到 `SERVER_WAIT_IME` 时，我们先查同一用户的 `mBindingController`。`mMainConnection` 非空只说明主连接已经创建；若 `mCurIme` 还为空，先查服务绑定和 `onServiceConnected()`。若接口已经存在，按 `mCurClient` 找到 `mClientController` 中对应的客户端，核对 `sessionRequested` 和 `curSession`。这里打印的 `curSession` 就是第 3 节的 `mCurSession`，核对时要用这个客户端自己的会话，别的客户端的会话或单独一个 `mEnabledSession` 都代替不了它。

转储反映的是采集时的状态，此时接口和会话都在，先前也可能等过绑定。`mInputShown` 记录的是 IMMS 一侧的状态，键盘像素是否已经显示，它证明不了。

`mCurRootView` 属于应用进程中的 `InputMethodManager`，可能出现在 IMMS 触发的客户端异步转储中；IMMS 在 `system_server` 内维护的核心状态则没有这个字段。所以我们阅读转储时要保留缩进和进程来源，否则容易把客户端焦点状态归到服务端。

## 9. IME 状态跟踪与 Perfetto

### 9.1 捕获 IME 状态转移

转储只是一个时间点，要看状态怎么转移，我们得录一段 IME 跟踪。在 `android-17.0.0_r1` 上，`cmd input_method tracing start` 即使返回成功，也没有启动录制。`ImeShellCommandController` 仍然接受 `start` 和 `stop`，但它调用的 `ImeTracingPerfettoImpl.startTrace()` 和 `stopTrace()` 都是空实现，IMMS 随后只是把当前跟踪状态通知客户端。所以要采集 IME 状态，我们得让 Perfetto 启用 `android.inputmethod` 数据源。

下面按 Winscope 的 adb 采集方式操作，适用于可执行 `adb root` 的 `userdebug` 或 `eng` 调试构建。Android 15 起，Winscope 把这类跟踪集成到了 Perfetto，Android 14 及以下要查对应版本的采集命令。操作前先在测试设备上确认 `perfetto --query` 列出了 `android.inputmethod` 和 `android.surfaceflinger.frametimeline`。设备如果不允许这种采集，就先用第 8 节的转储和应用日志排查。

```bash
adb root
adb wait-for-device
adb shell perfetto --query
```

把下面的配置保存为电脑上的 `ime.pbtxt`。录制时长和缓冲区大小沿用 Perfetto 的配置示例，按复现需要调整，并把 `atrace_apps` 的值换成被测应用包名，以便看到第 5.2 节的标记。

```textproto
duration_ms: 10000
buffers { size_kb: 65536 fill_policy: RING_BUFFER }
data_sources { config { name: "android.inputmethod" } }
data_sources { config { name: "android.surfaceflinger.frametimeline" } }
data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      atrace_categories: "sched"
      atrace_categories: "binder_driver"
      atrace_categories: "view"
      atrace_categories: "wm"
      atrace_categories: "gfx"
      atrace_apps: "com.example.app"
    }
  }
}
```

然后在电脑的 Bash 终端发起录制，录制期间点一次输入框，等命令结束后拉取文件。`--txt` 适合手动调试，Perfetto 不保证这个参数是稳定的生产接口。

```bash
adb shell perfetto --txt -c - -o /data/misc/perfetto-traces/ime.perfetto-trace < ime.pbtxt
adb pull /data/misc/perfetto-traces/ime.perfetto-trace .
```

拿到文件后，用 Winscope 核对客户端、输入法服务和 IMMS 在各个采集点的状态，再用 Perfetto 查看同一时间段的线程调度和帧。第 7 节每个阶段的时间戳，IME 状态快照不会自动给出。

### 9.2 Perfetto 中的进程与轨迹区段

在 Perfetto 里我们先按进程找区段。下面是源码里的名称，实际能看到哪些取决于采集类别和请求走过的分支：

- 应用：`IC.showRequestFromApi`、`IC.showRequestFromApiToImeReady`。这两段异步跟踪都从 `InsetsController.show()` 开始，所以时长我们不相加。
- `system_server`：`IMMS.showCurrentInputInternal`、`IMMS.hideCurrentInputInternal`。需要绑定时，再找 `InputMethodBindingController.bindIme` 和 `IMMS.onServiceConnected`。
- 输入法：`IMS.showSoftInput`、`IMS.showWindow`。如果前者出现而后者没有，先对照第 7 节检查输入法是否接受了请求。

FrameTimeline 从 Android 12 起可用。先选进程，再用帧标识（frame token）配对 Expected Timeline 和 Actual Timeline，比较预期截止时间与实际完成时间。同一帧标识对应多个图层时，再按图层名区分。这里的帧标识和 ImeTracker 的请求令牌是两回事。

`AppDeadlineMissed` 表示应用错过截止时间；`Buffer Stuffing` 表示缓冲区积压，画面即使看起来连贯，呈现也可能滞后。帧异常类型不会直接标出是 `LAYOUT` 还是 `MEASURE` 耗时，要展开主线程的遍历、测量和布局区段，再对照 RenderThread 与 GPU 的工作。窗口帧数据和独立 `SurfaceView` 的逐帧记录也分开看。

应用窗口和输入法窗口通常各有自己的 Surface。把请求阶段和两边的帧放在同一时间轴上，常见的情况有：

1. 应用帧稳定，输入法窗口掉帧；
2. 输入法帧稳定，应用因 Insets 回调掉帧；
3. 两边提交都及时，SurfaceFlinger 或 GPU 未按时合成；
4. 动画本身流畅，但开始前已经在等绑定、会话或 leash。

<!-- gracker-diagram: ch03-05-app-ime-display-frames -->
![App 与 IME 各自产生窗口内容，动画控制与合成是另外的环节](../../assets/diagrams/ch03/ch03-05-app-ime-display-frames.png)

图：应用处理 Insets、布局和自身 HWUI 帧，IME 进程独立绘制键盘与候选栏。Insets 动画控制更新 IME leash，SurfaceFlinger 再把两侧可用 buffer 与几何状态合成到目标 Display。动画前的绑定、会话和控制权等待，以及动画中的两侧慢帧，需要分开统计。

## 10. 可复现的测量方法

前面几节的判断要落到数字上，实验条件得先固定下来。一次有效的 IME 性能实验应记录以下条件：

- Android 构建与 `ro.build.fingerprint`；
- 设备型号、刷新率和电源、温控状态；
- 输入法包名、版本、子类型（subtype）和主题；
- 应用版本、目标 SDK、View 或 Compose 及对应 AndroidX 版本；
- 第一次显示、进程驻留、服务已连接、会话已就绪等起始状态；
- 是否外接硬件键盘，是否启用无障碍服务；
- 至少记录 P50、P90、P95 分位数和异常样本，而非单次结果。

要把一次显示拆开计时，还需要带时间戳的进度记录。`ImeTracker` 通过 `persist.debug.imetracker` 控制是否记录 `onProgress`，默认关闭。调试构建允许时，我们启用它；启用后按请求标识（tag）查找 `onProgress at`，并根据构建配置查看 ProtoLog 或 logcat。复现结束后恢复原设置。只有一份 `dumpsys` 时，我们只能判断请求最后停在哪儿，下面各段的耗时就还原不了。

下表以从隐藏到显示的默认动画为例，阶段名省略 `PHASE_`。算之前先确认两端属于同一请求，且时间戳使用同一时钟或已经对齐。只计算实际记录到起止点的区间，缺一个点就标为测不到，别填零。

| 区间 | 起点 | 终点 |
|---|---|---|
| 客户端处理 | 应用标记的 API 调用开始 | `CLIENT_REPORT_REQUESTED_VISIBLE_TYPES` |
| 服务端首次判断 | `CLIENT_REPORT_REQUESTED_VISIBLE_TYPES` | 首次 `SERVER_HAS_IME` 或 `SERVER_WAIT_IME` |
| 等待接口、客户端或会话（若发生） | `SERVER_WAIT_IME` | 同一请求后续的 `SERVER_HAS_IME` |
| 分发到输入法并准备显示 | `SERVER_HAS_IME` | `IME_SHOW_WINDOW` |
| 等待窗口和控制柄 | `IME_SHOW_WINDOW` | `SERVER_GET_CONTROL_WITH_LEASH` |
| 控制权下发与客户端准备 | `SERVER_GET_CONTROL_WITH_LEASH` | `CLIENT_ANIMATION_RUNNING` |
| 客户端动画 | `CLIENT_ANIMATION_RUNNING` | `CLIENT_ANIMATION_FINISHED_SHOW` |
| 用户感知（单独测量） | 用户操作 | 指定像素首次出现，或键盘完全展开，两种终点分别统计 |

例如，请求在 `SERVER_WAIT_IME` 被取消，下一条请求很快就到了 `SERVER_HAS_IME`。这两个时间戳分属两次请求，不能相减。我们把取消的请求单列，再按第 8 节核对当前会话。统计成功请求时，首次启动进程、已连接但还在等会话、会话已就绪的样本也分开算。

## 11. 版本差异

这一章的结论都落在 Android 17 上，往前几个版本的差别我们列在这里：

- Android 11、API 30 引入可公开使用的 `WindowInsetsAnimation` 协同能力，是后续输入法动画分析的历史起点；
- Android 12—14 延续 Insets 控制模型，具体修复应按对应源码标签查证；
- Android 15、API 35 起，目标 SDK 为 35 及以上的应用默认采用 edge-to-edge 布局；
- Android 16、API 36 起，传统显示和隐藏标志不再生效，`showSoftInput()` 和 `hideSoftInputFromWindow()` 带 `ResultReceiver` 的重载均已弃用；
- Android 17、API 37 的 `android-17.0.0_r1` 使用通用 `InsetsSourceConsumer`，显示请求经 WMS 和 `ImeInsetsSourceProvider` 通知 IMMS。第 7 节的阶段名和第 9 节的采集方法以这个版本为准。

同一个 APK，为什么在 Android 15 上发送按钮还在导航栏上方，升级到 Android 16 后却可能被挡住？我们先收起键盘，按第 5.3 节的方法对比按钮的位置。若这时已经出现遮挡，就先查窗口主题和应用的 `targetSdkVersion`。

例如，应用的目标 SDK 是 36，主题属性 `android:windowOptOutEdgeToEdgeEnforcement` 设为 `true`。在 Android 15 上，这个窗口仍能退出强制 edge-to-edge 布局。Android 16 起这个属性已弃用；在 Android 16 和 17 上，目标 SDK 达到 36 时系统会忽略它。迁移时移除这个属性，在容器里处理 Insets，再回到 Android 15 上检查同一页面。

API 37 后续小版本或 AndroidX 新版本才提供的动画行为，我们不用来解释 `android-17.0.0_r1`。遇到平台季度版本、厂商修改或 Compose 行为时，应切换到对应源码与依赖版本复核。

## 12. 源码索引

- [`InputMethodManager.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/inputmethod/InputMethodManager.java)
- [`InsetsController.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/InsetsController.java)
- [`InsetsSourceConsumer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/InsetsSourceConsumer.java)
- [`InputMethodService.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/inputmethodservice/InputMethodService.java)
- [`InputMethodManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/inputmethod/InputMethodManagerService.java)
- [`InputMethodBindingController.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/inputmethod/InputMethodBindingController.java)
- [`ImeVisibilityStateComputer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/inputmethod/ImeVisibilityStateComputer.java)
- [`ImeInsetsSourceProvider.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ImeInsetsSourceProvider.java)
- [`ImeTracker.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/inputmethod/ImeTracker.java)
- [`ImeTrackerService.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/inputmethod/ImeTrackerService.java)
- [Handle input method visibility](https://developer.android.com/develop/ui/views/touch-and-input/keyboard-input/visibility)
- [Control and animate the software keyboard](https://developer.android.com/develop/ui/views/layout/sw-keyboard)
- [第 1 节：InputMethodManager 的返回值与弃用说明](https://developer.android.com/reference/android/view/inputmethod/InputMethodManager)
- [第 3 节：启动抑制配置与例外](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/config.xml#3827)、[行内建议的暂存与分发](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/inputmethod/AutofillSuggestionsController.java#95)
- [第 4 节：WindowCompat](https://developer.android.com/reference/androidx/core/view/WindowCompat)、[WindowInsetsControllerCompat](https://developer.android.com/reference/androidx/core/view/WindowInsetsControllerCompat)
- [第 5.1 节：动画回调顺序与取消](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/WindowInsetsAnimation.java#343)、[默认时长](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/InsetsController.java#590)、[底部 Insets 判断](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/InsetsAnimationControlImpl.java#292)
- [第 5.3 节：窗口调整模式](https://developer.android.com/reference/android/view/WindowManager.LayoutParams#SOFT_INPUT_ADJUST_RESIZE)、[Window 的迁移说明](https://developer.android.com/reference/android/view/Window)、[系统栏与输入法类型](https://developer.android.com/reference/androidx/core/view/WindowInsetsCompat.Type)、[Compose 的 Insets 消费与读取时机](https://developer.android.com/develop/ui/compose/system/insets-ui)
- [第 9.1 节：旧命令入口](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/inputmethod/ImeShellCommandController.java#388)、[跟踪实现的选择](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/inputmethod/ImeTracing.java#61)、[Perfetto 会话](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/inputmethod/ImeTracingPerfettoImpl.java#179)、[IME 数据源](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/tracing/inputmethod/InputMethodDataSource.java#72)
- [Winscope 采集前提与 IME 示例](https://source.android.com/docs/core/graphics/winscope/capture/adb)、[Perfetto 配置示例](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/concepts/config.md#14)、[命令行参数](https://perfetto.dev/docs/reference/perfetto-cli)、[FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)
- [第 11 节：Android 15 默认启用 edge-to-edge 的条件](https://developer.android.com/about/versions/15/behavior-changes-15#edge-to-edge)、[Android 16 退出选项的适用范围](https://developer.android.com/about/versions/16/behavior-changes-16#edge-to-edge)
- [Android 17 窗口布局规则](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/attrs.xml#2793)、[PhoneWindow 的主题与兼容性检查](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/policy/PhoneWindow.java#459)
- [系统栏遮挡案例：掘金《同一个 App，五种手机五种死法：2026 年 Android 五大 ROM 兼容的 8 个真实坑》「坑 8」](https://juejin.cn/post/7708649352419852339)
