---
title: Winscope、Layout Inspector 与 UI 状态调试
chapter: '15.15'
section: '15.15'
status: finalized
last_rework_at: '2026-12-30T21:40:16+08:00'
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-30'
last_source_verified_at: '2026-12-30'
last_verified_against: AOSP android-17.0.0_r1 (frameworks/base, frameworks/native, external/perfetto); kernel android17-6.18-2026-06_r6; Winscope guides 2026-12-16; Layout Inspector guide 2026-12-15 and Android Studio known issues 2026-12-28
confidence: high
sources:
- type: official
  path: https://source.android.com/docs/core/graphics/winscope/overview
- type: official
  path: https://source.android.com/docs/core/graphics/winscope/capture/winscope
- type: official
  path: https://source.android.com/docs/core/graphics/winscope/capture/adb
- type: official
  path: https://source.android.com/docs/core/graphics/winscope/analyze/sf
- type: official
  path: https://source.android.com/docs/core/graphics/winscope/analyze/search
- type: official
  path: https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowTracingPerfetto.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Tracing/
- type: official
  path: https://developer.android.com/agi/frame-trace/frame-profiler
- type: official
  path: https://developer.android.com/agi/start
- type: official
  path: https://developer.android.com/android-performance-analyzer/quickstart
- type: official
  path: https://developer.android.com/android-performance-analyzer/frame-profiler
- type: official
  path: https://developer.android.com/android-performance-analyzer/frame-profiler/compatibility
- type: official
  path: https://source.android.com/docs/core/graphics/sync
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/reference/android/view/SurfaceView
- type: official
  path: https://developer.android.com/reference/android/view/AttachedSurfaceControl
- type: aosp
  path: frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Tracing/TransactionProtoParser.cpp
- type: aosp
  path: external/perfetto/protos/perfetto/trace/android/surfaceflinger_transactions.proto
- type: aosp
  path: external/perfetto/protos/perfetto/config/android/android_input_event_config.proto
- type: aosp
  path: frameworks/native/services/inputflinger/trace/AndroidInputEventProtoConverter.h
- type: official
  path: https://developer.android.com/studio/debug/layout-inspector
- type: official
  path: https://developer.android.com/studio/views/layout-inspector-views
- type: official
  path: https://developer.android.com/studio/releases/past-releases/as-panda-2-release-notes
- type: official
  path: https://developer.android.com/studio/known-issues
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/iterative-development
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/tracing
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/stability/strongskipping
- type: official
  path: https://developer.android.com/reference/android/view/ViewParent
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/debug
- type: official
  path: https://developer.android.com/studio/debug/dev-options
- type: official
  path: https://developer.android.com/develop/ui/views/layout/improving-layouts/optimizing-layouts
- type: official
  path: https://developer.android.com/training/testing/other-components/ui-automator-legacy
- type: official
  path: https://developer.android.com/reference/androidx/test/uiautomator/UiDevice
- type: official
  path: https://developer.android.com/training/testing/other-components/ui-automator
- type: aosp
  path: frameworks/base/cmds/uiautomator/cmds/uiautomator/src/com/android/commands/uiautomator/DumpCommand.java
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java
- type: aosp
  path: frameworks/base/core/java/android/view/ViewGroup.java
- type: aosp
  path: frameworks/base/core/java/android/view/ViewDebug.java
- type: aosp
  path: frameworks/base/core/java/android/view/View.java
- type: aosp
  path: frameworks/base/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: frameworks/base/core/java/android/view/ThreadedRenderer.java
- type: aosp
  path: frameworks/base/core/java/android/view/inspector/
- type: aosp
  path: frameworks/base/core/java/android/view/SurfaceView.java
- type: aosp
  path: frameworks/base/core/java/android/view/TextureView.java
tags:
  - winscope
  - surfaceflinger
  - windowmanager
  - perfetto
  - tracing
  - rendering
  - input
  - layout-inspector
related_chapters:
- '2.9'
- '1.19'
- '2.8'
- '3.1'
- '14.2'
- '14.7'
- '15.4'
- '22.1'
- '15.1'
- '22.3'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch15-other-tools/21-winscope-window-composition-debugging.md
- src/part3-tools/ch15-other-tools/22-layout-inspector-viewdebug.md
---

# Winscope、Layout Inspector 与 UI 状态调试

排查窗口显示、转场、输入这类问题时，我们常常需要把系统各服务的状态放到同一条时间轴上对照。Winscope 就是 AOSP 提供的系统状态录制、回放和分析工具，它把 WindowManager（WMS，窗口管理服务）、SurfaceFlinger（SF，系统合成器）、Shell transition、`SurfaceControl.Transaction`、Input、IME、ProtoLog 和 ViewCapture 等数据放到同一时间轴。这几个名字后文会反复出现：Shell transition 是系统窗口转场状态机，`SurfaceControl.Transaction` 把一组 layer 属性修改放进同一次提交，ProtoLog 承担 Android 系统服务的结构化日志，ViewCapture 用来记录受支持系统窗口的 View 属性。

整个窗口偏了，先用 Winscope 对照窗口和合成状态；如果窗口位置没变，只有里面的按钮偏了，就用 Android Studio 的 Layout Inspector 查应用当前的 View 或 Compose 层级和属性。

具体到排障，Winscope 适合回答这些问题：目标窗口是否进入可见状态，目标 layer 是否带 buffer，哪一层遮住了它，哪笔 transaction 修改了位置或透明度，转场参与者是否被合并或中止，触摸区域与焦点是否匹配。

下文沿用 trace 和源码里的英文名，我们先约定几个词：layer 是 SurfaceFlinger 管理的合成节点，buffer 承载 Producer 提交的像素，transaction 是一批状态修改。fence 用来协调 CPU、GPU 和显示硬件的读写，present 指显示栈的呈现动作与反馈。物理屏上的 present fence 提供系统侧的呈现时间线索，虚拟显示的 present fence 表示输出 buffer 何时可读。要知道某个像素何时点亮，还得做光学测量。

> 源码基线：AOSP `android-17.0.0_r1`；涉及 fence 或显示驱动等待时，kernel 参考 `android17-6.18-2026-06_r6`。

Winscope 记录的是系统状态；至于 CPU 调度、Binder（Android 跨进程调用机制）、RenderThread（HWUI 渲染线程）、GPU 工作、fence 等待和 present 时延，则要交给 Perfetto（系统 trace 采集与分析工具）、AGI（Android GPU Inspector）与设备侧图形轨迹去解释。

## 窗口、Layer 与输入状态时间线

### 1. Winscope 记录了什么

WindowManager 和 SurfaceFlinger 描述的是同一块屏幕的不同层次，Winscope 把这两层状态放到同一条时间轴上，供我们逐帧对照。先看 WindowManager 一侧：它维护 Display（逻辑显示设备）、DisplayArea（显示区域）、Task、Activity、WindowToken（窗口身份与归属的令牌）和 WindowState 等容器，窗口生命周期、焦点、Insets（状态栏、导航栏等占用或避让区域）、方向、转场与几何都由它们控制。

应用、解码器或相机等 Producer（画面生产者）通过 Surface 提交 buffer。layer 的位置、裁剪、层级和显隐，则由 WindowManager 和 WM Shell（负责系统窗口行为和动画的进程组件）用 `SurfaceControl.Transaction` 修改，同一笔有效 transaction 的状态修改按原子事务提交。这个原子性只覆盖状态应用本身：相关 buffer 的写入 fence 完成与否、多个 Display 是否在同一光学时刻更新，都要另行确认。

SurfaceFlinger 把这些状态整理成 layer snapshot（图层状态快照）。对物理屏，CompositionEngine 与 HWC（Hardware Composer，硬件合成接口）协商哪些层交给硬件合成、哪些需要客户端合成，最后由 HWC 提交显示。

<!-- gracker-diagram: ch15-15-02-geometry-buffer-channels -->
![几何事务与像素提交是两条输入](../../assets/diagrams/ch15/ch15-15-02-geometry-buffer-channels.png)

图：WM/Shell 提交几何状态，Producer 提交 buffer，两条输入在 SF 状态模型中汇合。原子状态事务只管状态应用，写入 fence 完成与否、多 Display 是否同一光学时刻更新要另行核对。

Winscope 里各个数据源分别记录什么、能确认什么，我们列在下表。

| 数据源 | 记录内容 | 能确认什么 | 仍需其它证据的问题 |
| --- | --- | --- | --- |
| WindowManager | WindowContainer 层级、bounds（矩形边界）、visibility、focus、orientation、Insets 等 | 窗口与 Task 是否处于预期逻辑状态 | 应用是否及时提交新像素，某段代码为何耗时 |
| SurfaceFlinger layers | 每个 snapshot 的 layer 层级、buffer、requested/calculated geometry（请求值/计算值）、可见区域、输入区域等 | layer 在该状态下能否参与显示，父层与遮挡关系是否正确 | buffer 内的像素是否正确，present 是否按目标时限完成 |
| SurfaceFlinger transactions | 初始状态与提交到 SF 的原子状态变化 | 哪个 PID/UID（进程/用户标识）、transaction id、layer id 改了属性 | 发起方为何晚提交，某次 GPU 工作何时结束 |
| Shell transitions | transition id、类型、flags、目标 leash/window、起止 bounds、开始/结束 transaction 与时间戳 | 启动、返回、旋转、分屏、PiP、Recents 的系统转场状态；leash 是转场期间承载动画的临时父 layer | App 内部动画每帧的绘制成本 |
| Input / IME | 输入事件链与输入法（Input Method Editor）状态 | 事件是否进入系统、在哪一段停住，IME 状态是否一致 | 应用回调内部为何阻塞 |
| ViewCapture | 支持该能力的系统窗口 View 属性 | SystemUI、Launcher 等受支持窗口的 View 位移、alpha（透明度）、可见性 | 任意第三方应用的完整 View 树 |
| Screen recording / screenshot | 用户能看到的画面 | 把状态时间点与视觉现象对齐 | 窗口树、layer 树或 transaction 的系统状态证据 |

这些状态写进 Perfetto 时各有注册路径：WMS 一侧由 `WindowTracingPerfetto` 注册 `android.windowmanager`，按配置把 `WindowManagerService` 状态序列化到 Perfetto；SurfaceFlinger 一侧，`LayerDataSource` 注册 `android.surfaceflinger.layers`，`TransactionDataSource` 注册 `android.surfaceflinger.transactions`。

排查本地一两帧的错位，我们通常选 `MODE_ACTIVE`，让 SF 直接记录运行时的 layer 快照。只看一个时刻可以用 `MODE_DUMP`。另两种模式从 SF 的 transaction ring buffer 重建快照：`MODE_GENERATED` 在 flush 时生成，`MODE_GENERATED_BUGREPORT_ONLY` 只响应 bugreport 触发的 flush。循环缓冲区写满就会覆盖最早的记录，重建时也要消耗 CPU 和内存。


### 2. 读 layer tree 前先判断出图拓扑

读 layer tree 之前，我们要先判断“出图拓扑”：像素从哪里产生、经过哪些 Surface、最终对应哪些 SF layer。同一张画面，在 SurfaceFlinger 里可能只有一个 App Window buffer layer，也可能包含宿主窗口加多个独立内容 layer。跳过这一步，很容易把“没找到视频 layer”误判成“视频没有提交”。

先看三种常见的像素路径，再看窗口和 Display 增多时怎么定位。它们可以同时出现在一个页面里。

#### 标准 View / Compose 窗口

在硬件加速窗口里，普通 View 和纯 Compose 内容通常画进同一个 App Window buffer。UI 线程在 traversal/draw 中更新 RenderNode 的 display list，HWUI（Android 的硬件加速 UI 渲染器）再通过 RenderThread 处理渲染和 GPU 提交。SF 能看到宿主窗口的内容层，不会为其中每个按钮或 Compose 节点各建一层。

如果整个窗口都偏了，我们在 Winscope 里分别核对窗口和宿主 layer 的 bounds（位置和尺寸），再看宿主 layer 有没有 buffer、是否被遮挡。如果只有一个按钮偏了，就在 Layout Inspector 里选中它，查看它相对父布局的位置。

#### SurfaceView 与独立 Surface

SurfaceView 的主体内容走独立的 buffer stream（连续提交的图像缓冲序列）。在 SF 快照里展开 SurfaceView container（容器层），可以找到接收内容的 BLAST child 和按条件显示的背景 color layer。`BLASTBufferQueue` 把 buffer、fence 和 frame number 放进事务。查位置、crop（裁剪区域）、显隐和相对 Z，先看 container；查内容帧和 destination frame，选中 BLAST child。

container 移动了，只能说明这次快照里的几何变了。要判断同一帧是否换了内容，先对比前后快照中同一个 child 的 buffer 和 frame number，再核对目标 Display 的合成与 present 记录。

宿主窗口与 SurfaceView 各有自己的 buffer 更新和归还节奏。acquire fence 表示消费者何时可以读取 buffer，release fence 表示生产者何时可以安全复用它。黑屏或一帧错位时，我们分别检查：

- SurfaceView 在宿主下方时，宿主有没有留出透明区域（hole-punch）；在上方时，有没有盖住本应可见的 UI；
- container 的 calculated geometry 能否由请求值、父层变换和裁剪解释；
- BLAST child 是否收到新 buffer，frame number 是否推进；
- parent、relative Z（相对另一 layer 的层级）、crop、alpha 与 visible region 是否匹配；
- 宿主 geometry transaction 与内容 buffer 是否在预期 display frame 生效。

看半透明效果还要分版本。Android 14（API 34）以前，SurfaceView 忽略 0 和 1 之间的 alpha。自 API 34 起，合成顺序非负时 alpha 直接作用于 Surface，负值时作用于宿主留出的透明区域。多个 SurfaceView 在宿主下方重叠时，混合效果可能和预期不同。

#### TextureView

TextureView 需要窗口开启硬件加速，软件渲染时不会绘制内容。外部 buffer 先进入应用进程内的 SurfaceTexture queue（纹理缓冲队列），HWUI 再把纹理采样到宿主 App Window buffer 中。SurfaceFlinger 通常看不到独立的 TextureView layer。

碰到 TextureView 黑屏，我们先在 Winscope 里看宿主 layer 是否可见、有没有新 buffer。宿主的 frame number 只对应窗口这一路 buffer，单看这个序号，判断不了纹理有没有更新。再结合应用日志、Perfetto 或对应图形 API 的采集工具，查 SurfaceTexture 有没有发出新帧通知、HWUI 有没有更新纹理、纹理内容对不对。AGI 捕获 GLES 帧时用 ANGLE 把调用转成 Vulkan 命令，看到的是转译后的路径。


#### 多窗口、PiP、分屏与多 Display

分析顺序是 `Display → Window/Task → SF layer/leash → 内容 Producer`。屏幕上两个 pane（并排区域）可能只是同一 Window 内的普通 View，也可能是两个 Task 或两个顶层 Window；layer 偏多时，还要想到壁纸、系统栏、IME、dim layer（压暗背景的图层）或 transition leash。

多 Display 场景要分开记录 `displayId`（逻辑显示设备编号）、目标窗口、可见 layer 集、刷新率、color mode 与 present 时间。一个进程可以在多个 Display 上有窗口，而每个 Display 都有自己的帧与 present 时间线，两个 Display 在相近时刻的 present 要分开解释。


### 3. Winscope 面板与源码对象对照

Winscope 报告里的对象，我们可以回到下面这些源码入口对照。

| 面板或字段 | Android 17 源码入口 | 阅读重点 |
| --- | --- | --- |
| WM hierarchy | <code>Window<wbr>Container</code>、<code>Display<wbr>Content</code>、<code>Task</code>、<code>Activity<wbr>Record</code>、<code>Window<wbr>State</code> | 逻辑 parent、display、bounds、visibility、focus、Insets |
| WM Perfetto trace | <code>Window<wbr>Tracing<wbr>Perfetto</code>、<code>Window<wbr>Tracing<wbr>Data<wbr>Source</code> | <code>LOG_<wbr>LEVEL_<wbr>*</code>、<code>LOG_<wbr>FREQUENCY_<wbr>*</code> 与 WMS dump 序列化 |
| Shell transition | <code>Transition<wbr>Controller</code>、system_server 与 WM Shell 各自的 <code>Perfetto<wbr>Transition<wbr>Tracer</code>、<code>Transition<wbr>Data<wbr>Source</code> | sync/transition id、target leash layer id、start/finish transaction、handler（处理器）分派、merge（转场合并）、finish/abort（完成/中止） |
| Surface transaction | <code>Surface<wbr>Control.<wbr>Transaction</code>、<code>Surface<wbr>Composer<wbr>Client</code> | position、matrix、crop、alpha、layer、reparent、buffer 与 transaction id |
| SF runtime state | <code>Requested<wbr>Layer<wbr>State</code>、<code>Layer<wbr>Lifecycle<wbr>Manager</code>、<code>Layer<wbr>Snapshot<wbr>Builder</code> | transaction 状态怎样变成当前 snapshot，父层属性怎样影响计算结果 |
| SF layer trace | <code>Layer<wbr>Data<wbr>Source</code>、<code>Layer<wbr>Tracing</code> | active snapshot 与 generated snapshot 的来源 |
| SF transaction trace | <code>Transaction<wbr>Data<wbr>Source</code>、<code>Transaction<wbr>Tracing</code>、<code>Transaction<wbr>Proto<wbr>Parser</code> | continuous 输出的历史、active 记录的提交批次、单笔事务的 PID/UID、layer id 和帧标识 |

固定 tag 的入口如下：

- [WMS `WindowTracingDataSource.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowTracingDataSource.java)
- [WMS `PerfettoTransitionTracer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/PerfettoTransitionTracer.java)
- [WM Shell `PerfettoTransitionTracer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/WindowManager/Shell/src/com/android/wm/shell/transition/tracing/PerfettoTransitionTracer.java)
- [Framework `TransitionDataSource.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/tracing/transition/TransitionDataSource.java)
- [Framework `SurfaceControl.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/SurfaceControl.java)
- [SurfaceFlinger FrontEnd](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/)
- [SurfaceFlinger tracing](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Tracing/)

读 Winscope 报告卡在某个字段上时，这些源码能解释字段来源与状态流转。如果还不熟悉 SF 状态模型，可先读 [SurfaceFlinger FrontEnd 与 RequestedLayerState](../../part1-fundamentals/ch02-rendering/09-surfaceflinger-frontend-transaction.md)。

还有一条现实限制：HWC plane（显示控制器可直接扫描输出的硬件图层）分配、DPU（Display Processing Unit，显示处理器）限制、GPU driver 和 protected display path（受保护内容的安全显示链路），通常位于 vendor（设备厂商或芯片厂商）实现中，AOSP trace 只能提供公共框架侧线索。

### 4. 版本与采集入口

#### Android 15—17

Android 15 起，各类 Winscope trace 接入 Perfetto：每种 trace 都是一个独立的 data source（Perfetto 可单独启停的数据采集模块），可以在同一个 tracing session 里组合：

- `android.windowmanager`
- `android.protolog`
- `android.input.inputevent`
- `android.surfaceflinger.layers`
- `android.surfaceflinger.transactions`
- `com.android.wm.shell.transition`
- `android.inputmethod`
- `android.viewcapture`

这套 data source 在 Android 17 上继续沿用。平台 tag 更新到新版本，viewer 字段在厂商构建上也未必完整：产品裁剪、权限和 trace flag（开关值）都会影响数据。

#### Android 14 及更早版本

Android 14 及更早版本要按数据源查命令。例如 WM 用 `adb shell wm tracing start` 和 `adb shell wm tracing stop`，文件在 `/data/misc/wmtrace` 下。这只是 WM 一路的入口，其他旧版数据源要分别确认：官方旧版指南里的 SF transactions 已经用 Perfetto，userdebug/eng 的转场跟踪默认常开，具体入口和字段看目标构建。

旧 trace 仍可用 Winscope 加载。Android 17 的 `RequestedLayerState` 是 SF FrontEnd 接收的请求状态，`LayerSnapshot` 是计算继承、裁剪和可见性后的快照，这套对象模型和旧版实现不一一对应。

#### 网页端与命令行

手动采集优先用 Winscope Web UI。Winscope Proxy 需要本机安装 Python 3.10 或更高版本和 adb。Web Device Proxy 要运行本机守护进程，分别授权网页来源和设备；[官方连接指南](https://source.android.com/docs/core/graphics/winscope/capture/winscope)注明暂不支持 macOS。

需要脚本控制启停或取回文件时再用 adb。下面的采集脚本要求 userdebug/eng 构建，且 `adb root` 后设备端 shell 的 UID 确实为 0。普通量产 user 构建不在这个示例的适用范围内。

### 5. 一份短时、可复现的采集配置

下面的 Bash 脚本用于在 Android 15—17 上复现一次窗口转场。15 秒内只采 WM、SF layers、SF transactions 和 Shell transitions。`TRACE_FLAG_BUFFERS` 让几何不变时的 buffer 更新也能触发快照。要看虚拟显示上的 layer，还要加 `TRACE_FLAG_VIRTUAL_DISPLAYS`。

```bash
#!/usr/bin/env bash
set -euo pipefail
adb root
adb wait-for-device
winscope_uid=$(adb shell id -u)
winscope_uid=${winscope_uid//$'\r'/}
[[ "$winscope_uid" == 0 ]] || { printf '%s\n' 'adbd未取得root，停止采集' >&2; exit 1; }
adb shell perfetto \
  -c - --txt \
  -o /data/misc/perfetto-traces/winscope_window_debug.perfetto-trace <<'EOF'
duration_ms: 15000
unique_session_name: "winscope_window_sf_debug"
buffers: {
  size_kb: 65536
  fill_policy: RING_BUFFER
}
data_sources: {
  config {
    name: "android.windowmanager"
    windowmanager_config: {
      log_level: LOG_LEVEL_DEBUG
      log_frequency: LOG_FREQUENCY_FRAME
    }
  }
}
data_sources: {
  config {
    name: "android.surfaceflinger.layers"
    surfaceflinger_layers_config: {
      mode: MODE_ACTIVE
      trace_flags: TRACE_FLAG_INPUT
      trace_flags: TRACE_FLAG_COMPOSITION
      trace_flags: TRACE_FLAG_BUFFERS
    }
  }
}
data_sources: {
  config {
    name: "android.surfaceflinger.transactions"
    surfaceflinger_transactions_config: {
      mode: MODE_ACTIVE
    }
  }
}
data_sources: {
  config {
    name: "com.android.wm.shell.transition"
  }
}
EOF
adb pull /data/misc/perfetto-traces/winscope_window_debug.perfetto-trace .
```

在 Perfetto 采集期间复现问题。脚本结束后，用 Winscope 打开拉回的文件，先看四条时间线有没有覆盖异常时段。脚本不录屏，也不采输入事件、FrameTimeline 或线程调度；需要画面对照时，可改用网页端同时录屏。

两个 `MODE_ACTIVE` 写出的内容不同。layers 先取当前快照，再记录变化；transactions 启动时先输出 SF 内部循环缓冲区里的起始状态和保留的历史，再按提交批次写入。最早一笔事务可能早于脚本启动，别把它当成复现动作的起点。

省略模式时，layers 默认用 `MODE_GENERATED_BUGREPORT_ONLY`，transactions 默认用 `MODE_CONTINUOUS`，后者在 flush（请求输出缓冲内容）时写出保留的事务。对性能敏感时，官方建议用前一种 layer 模式降低采集开销，但普通 flush 不会生成这组快照。Android 15 起，网页端旧的 SF `Buffer size` 选项已弃用；示例里的 `buffers.size_kb` 配置的是 Perfetto 会话缓冲区。

单快照的触发时刻容易看错。官方配置说明把 WM 的 `LOG_FREQUENCY_SINGLE_DUMP` 写成启动时采样；在 Android 17 的 `WindowTracingPerfetto.onStop()` 中，停止时才投递采样任务。SF 的 `LayerTracing::onStop()` 也在停止时请求 `MODE_DUMP` 快照。对齐现场看快照时间戳。后文的 `dumpsys` 命令走另一条路径。

示例没有启用 `TRACE_FLAG_EXTRA`、`TRACE_FLAG_HWC`、WindowManager verbose、ProtoLog stacktrace（调用栈）和全量 input event。额外的 layer 元数据和非结构化 HWC 信息都很占内存，记录调用栈也会拖慢设备。只有确实需要相应字段时，才在短时本地采集中开启。

官方把 `LOG_FREQUENCY_FRAME` 描述为每帧状态，把 `LOG_FREQUENCY_TRANSACTION` 描述为每次 WMS transaction commit 的状态。实现上，`WindowTracing.logState()` 在 transaction 频率下立即调用 `log(where)`；frame 频率则合并多次请求，只安排一次 Choreographer frame callback 后采样，这个采样点和每个显示刷新的自动 dump、SF 的 commit 或 present 时刻都是两回事。未指定配置时，默认映射到 DEBUG 对应的 TRIM 级别和 FRAME 频率。显式保存配置便于复查。


### 6. 从录像到窗口、layer 与 transaction

一轮分析，我们按七个检查点走。

#### 6.1 锁定 Display 与时间点

我们先记录异常发生的 `displayId` 和时间戳。Winscope 录屏默认选活动 Display，多显示屏选择要求设备上的 `screenrecord` 为 1.4 或更高版本，旧版只能选单屏。用录像定位现象，再点选时间轴上的 WM 或 SF 行，用左右方向键查看该数据源相邻的状态。一步对应一条采样记录，不一定是一次屏幕刷新。

#### 6.2 在 WindowManager 找逻辑对象

接下来在 WindowManager 一侧找逻辑对象。我们用 title、token、parent token、Task、Activity、WindowState、display、bounds、`is_visible` 与 focused window 锁定目标；其中 token 是对象身份标识，parent token 用于确认父子归属。relayout 是应用与 WMS 重新协商窗口几何和 Surface 状态的过程。

WM 中还不可见时，继续检查 Activity/Task 状态、transition、Insets、relayout 和焦点分配；WM 中可见，也只说明窗口管理状态满足条件，SF 那边有没有可显示 buffer 还要另看。

#### 6.3 按出图类型找 SF 对象

视频、相机和游戏的画面都可能走不同的 Surface，我们先查解码器、相机或 EGL/Vulkan 实际往哪里写。EGL 是连接 OpenGL ES 等渲染 API 与窗口 Surface 的接口。输出到 SurfaceView 时展开独立内容层；走 TextureView 时和普通 View/Compose 一样，先看宿主 App Window layer。SF 里到底有没有多出一层，要看像素实际写到了哪个 Surface，单凭内容类型或图形 API 还判断不了。

PiP（Picture-in-Picture，画中画）、分屏和桌面窗口还要记录 task leash、transition leash、caption（窗口标题栏）、dim、wallpaper、IME 和 SystemUI layer。

layer 名称只是检索入口，确认对象要结合 owner PID/UID、layer id、parent、buffer、frame number（该 buffer 流中的帧序号）、bounds 和 transaction，避免把同名旧 layer 或 container 当成当前内容 layer。


#### 6.4 解释 SurfaceFlinger 可见性

Winscope 的 rects view（矩形视图）用 layer 的 bounds、z-order（前后层级）、opacity（是否不透明）、relative Z 和圆角画出屏幕占位。`V` 标记只表示该层被判定为可见，还要查遮挡和真实像素。Android 15 起，层级树上的 HWC/GPU 标记已弃用，旧 trace 中仍可见。要判断合成方式，采集时启用 `TRACE_FLAG_COMPOSITION`，再查该帧的合成类型和可见区域。

可见性检查包含：

- `HIDDEN`、父层隐藏、没有 buffer、visible region 为空等 invisibility reason（不可见原因）；
- `Occluded`：上方 opaque layer 完全遮挡；
- `Partially Occluded`：上方 opaque layer 遮挡一部分；
- `Covered`：上方被标识为非 opaque 的 layer 覆盖，底层可能透出；若其实际像素全不透明，底层也可能完全看不见。
- buffer 是否存在、frame number 是否更新、destination frame（buffer 映射到的目标矩形）是否正确；
- input touchable region（可接收触摸的区域）和 focus 属性是否匹配。

即使目标 buffer layer 标为 `visible`，也没有被遮挡，应用仍可能提交一张纯黑帧。要确认 decoder（解码器）或 shader（GPU 着色程序）写入了什么，得回到 Producer 或 GPU 侧查像素。


#### 6.5 对比 requested 与 calculated

Requested geometry/effects 是该 layer 提交的几何与效果请求，Calculated 是叠加父层继承、坐标变换和裁剪后用于当前合成的值。所以 requested 正确而 calculated 错误时，我们去查 parent、leash、crop、relative Z、transform 与 display 变换；requested 本身就错时，沿 transaction 找提交者。


#### 6.6 回到 transaction 与 transition

在 Android 17 的 [transaction proto](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/surfaceflinger_transactions.proto) 里，`vsync_id` 出现了两次。查「哪一批改动一起生效」，看 `TransactionTraceEntry.vsync_id`，它对应 SF 的提交批次。查「这笔事务带了哪个帧标识」，看 `transactions[i].vsync_id`，它来自这笔事务的 `frameTimelineInfo`。两者不一定相等，帧标识也不是时间戳。

对实际入队的事务，`transactions[i].post_time` 取自 SF 处理 `setTransactionState()` 时的 `systemTime()`。不要把它当成客户端调用 `apply()` 的时刻，也别拿循环缓冲区重建的起始状态来算延迟。要算客户端到 SF 的耗时，还得有客户端的时间记录，并先对齐时钟。

看到 bounds、alpha、crop 或 reparent（更换父 layer）异常后，搜索对应 transaction，确认它来自 App、`system_server`（承载 WMS 等系统服务的进程）、SystemUI/WM Shell 还是其它进程。

这里有个容易踩的点：源码里有两份同名的 `PerfettoTransitionTracer`。system_server 中的 `com.android.server.wm.PerfettoTransitionTracer` 记录 transition id、create/send/finish/abort 时间、start/finish transaction id、目标 leash layer id、window id、起止 display/rotation/bounds；WM Shell 中的 `com.android.wm.shell.transition.tracing.PerfettoTransitionTracer` 记录 handler 分派、合并请求、合并到了哪个正在播放的转场，以及中止时间。两者都通过 `TransitionDataSource` 注册 `com.android.wm.shell.transition`。

先用 transition id 对齐 WM 和 Shell 的转场记录，再拿 start/finish transaction id 去查 SF。找不到独立的事务时，检查它是否出现在另一笔事务的 `merged_transaction_ids` 中。最后用目标 window id 和 layer id 回查窗口和图层。转场已 finish，仍要核对目标层的 buffer 和可见区域。

<!-- gracker-diagram: ch15-15-11-transition-transaction-join -->
![转场与事务的稳定标识关联](../../assets/diagrams/ch15/ch15-15-11-transition-transaction-join.png)

图：用 transition、start/finish transaction、目标 window/layer 等身份关联两侧状态。system_server 记录创建/发送/完成等，Shell 记录分派/合并/中止；finish 不是显示正确证明。

#### 6.7 时序问题转到 Perfetto

Winscope 能定位第一次观察到异常的快照。状态都对但画面卡顿时，另采包含线程调度和渲染信息的 Perfetto trace，检查 UI thread、RenderThread、Binder、SF、HWC/DisplayHAL、GPU 与 I/O。DisplayHAL 是系统访问显示硬件的接口层。

Android 12 起可加 `android.surfaceflinger.frametimeline`。在 Perfetto 里选中应用的 Actual Timeline 切片，对照 Expected Timeline，再沿连线看对应的 SF 帧。先确认层名和帧标识：[Perfetto 指南](https://perfetto.dev/docs/data-sources/frametimeline)注明不支持 SurfaceView，Android 17 的 `SurfaceFrame::trace()` 也会跳过帧标识无效的记录。所以宿主帧代表不了独立内容帧，两者要分开看；切片缺失也说明不了 Producer 没出帧。

若 buffer 到达、latch（SF 选取 buffer 进入本次合成）或 present 受 fence 限制，再核对指定 kernel tag 的 [`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c) 和 [`dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c) 语义，并结合设备 vendor 驱动轨迹；AOSP kernel 文件解释的是公共同步语义，具体等待来源取决于设备驱动。

### 7. 典型问题的排查顺序

#### 白屏或黑屏

白屏或黑屏，我们按下面的顺序收集依据。

1. 在录像中锁定异常帧与 Display。
2. 在 WM 中确认目标窗口、starting window（应用内容就绪前的临时启动窗口）、splash 与上层系统窗口的状态。
3. 按出图类型找到宿主与独立内容 layer。
4. 检查 buffer、frame number、visible region、occlusion、parent、crop、alpha 和 z-order。
5. 有 layer 且有 buffer 时，区分“上层遮挡”“提交黑色像素”“protected/secure 内容受安全策略限制而截不到图”。
6. 几何/显隐错误沿 transaction 追提交者。buffer 迟到转到 BLAST、BufferQueue（连接 Producer 与 Consumer 的缓冲队列）和 Perfetto。像素内容错误转到 HWUI、MediaCodec、Camera、GL/Vulkan 或 AGI。

官方 Winscope flicker 样例就是这个情形：Activity layer 被设为 visible/opaque，但 visible region 为空，屏幕上可见的是上方 opaque 的 `NotificationShade`。WM 里 visible 和 SF 最终算出来的可见结果，我们要分开验证。


#### 首帧与 starting window

首帧问题，我们把 Activity/Window、starting window、splash layer、App Window buffer 和 transition 放到同一时间轴上：splash 是 starting window 中显示的启动画面，而 WM Activity visible、App 第一块 buffer 进入 SF、splash 移除 transaction、用户看到首帧这四个时刻可能各不相同。App layer 没有 buffer 时走启动/BLAST 路径；buffer 已存在但 splash 过早移除时，检查 transition 与 starting-window policy（启动窗口的显示和移除策略）。

#### SurfaceView 一帧错位

SurfaceView 一帧错位时，同时选中宿主 App Window、SurfaceView container 和 BLAST child，对比 container geometry transaction、宿主 draw transaction、BLAST child frame number、buffer transaction 与目标 display snapshot。

container 已移动而 child 沿用旧 buffer，未必是异常：几何和内容本来就来自不同状态源。我们要检查的是，几何与 buffer 更新有没有通过同步组、同一有效 `SurfaceControl.Transaction`，或者按 frame number 合并到一起；这些机制负责协调状态，入口用上之后，还要逐项验证实际匹配对象、提交/合并时机与 fence 条件，才算确认目标帧同步成功。

如果持续错位，先问一句：这笔修改要跟宿主重绘，还是跟 SurfaceView 的下一帧？

- 跟宿主重绘：`AttachedSurfaceControl.applyTransactionOnDraw()`（API 31 起）请求把事务并入下一次绘制，本身不安排重绘。没有其他变化时，可能需要调用 `View.invalidate()`。Android 17 的 `ViewRootImpl` 在窗口已移除或未启用硬件渲染时会直接 `apply()`，这时返回 `true` 只对应那次直接 `apply()`，宿主帧有没有等到还要另行核对。
- 跟 SurfaceView 内容：`SurfaceView.applyTransactionToFrame()`（API 34 起）要求底层 Surface 已存在，否则抛出 `IllegalStateException`。要精确绑定下一帧，先暂停渲染，调用后再出帧。持续出帧时，绑到哪一帧没有定义；之后不再出帧，事务可能一直不生效。

读平台源码时再跟进 `mergeWithNextTransaction()`：`SurfaceView` 的位置更新可以交给 `ViewRootImpl`，而 `applyTransactionToFrame()` 取自身 BLAST 队列最后获取的帧号加一。先核对是哪条队列，再比较帧号。这个合并方法是内部实现入口。

<!-- gracker-diagram: ch15-15-13-surfaceview-sync-conditions -->
![SurfaceView 几何与内容的同步条件](../../assets/diagrams/ch15/ch15-15-13-surfaceview-sync-conditions.png)

图：同时追 container 几何和 BLAST child 内容，验证所需的同步关系及帧绑定条件。applyTransactionToFrame 精确绑定要求先暂停再产下一帧；持续出帧未定义对应帧，无新帧时可能一直得不到应用。下方为合成状态示意，条长非实测时间。

#### TextureView 黑屏

SF 中找不到独立 TextureView layer 属于正常拓扑。我们先确认宿主 App Window 有没有新 buffer 并可见，再检查 SurfaceTexture 的 frame-available 通知、HWUI texture acquire（取得待采样纹理）、宿主 RenderThread 和外部 Producer；只在 Winscope 里反复搜“TextureView layer”，是搜不出有效线索的。

#### 转场、旋转、分屏与 PiP

从 transition id 进入目标转场，记录参与的 WindowContainer、leash layer、起止 bounds/display/rotation、start/finish transaction 和 played/merged/aborted（已播放/已合并/已中止）状态，再逐帧检查 child buffer 与 leash geometry。

位置跳变的候选来源不少：WCT（`WindowContainerTransaction`，批量修改窗口容器的事务）、WM sync（协调多项窗口更新同步提交）、Shell leash 动画、应用 resize buffer 迟到、SF parent 变换；区分它们要靠 transition 与 transaction 记录。

#### 点击无响应

SF 的 `TRACE_FLAG_INPUT` 记录输入窗口属性和 touchable region，看到的是输入窗口的配置；某次点击实际派发给了谁，要看派发记录，还得采 `android.input.inputevent`。Android 17 在 `ro.debuggable` 为假时不创建这个后端；普通 user 构建即使配了规则也拿不到这路数据。

在 userdebug/eng 上，`android_input_event_config` 默认走 `TRACE_MODE_USE_RULES`。检查 `trace_dispatcher_input_events`（事件）和 `trace_dispatcher_window_dispatch`（发往哪个窗口）是否按需开启，再看首条匹配规则。没有匹配规则就不记录，脱敏级别还会省去指针坐标等字段。所以只填数据源名时看不到记录，说明不了事件没进系统。`TRACE_MODE_TRACE_ALL` 绕过隐私过滤，仅限本地或测试，禁止用于现场采集。现场或用户发起的采集必须配置严格的过滤规则。

先按事件类别分流。指针触摸从 Display 和坐标出发，检查 touchable region、遮挡/触摸策略、手势当前 target 与 InputDispatcher 派发，再追应用回调；按键和非指针 motion 则重点检查 focused window，IME 还需自己的焦点/输入连接。追的时候我们把触摸 target、focused window 和可见 layer 当成三个独立对象来看：它们可能各不相同，点击命中也未必经过 focus。

<!-- gracker-diagram: ch15-15-14-pointer-focus-input -->
![触摸命中与键盘焦点分开](../../assets/diagrams/ch15/ch15-15-14-pointer-focus-input.png)

图：指针按坐标、区域和手势目标分派，按键及非指针 motion 主要走焦点目标。可见最上层、focused window 和触摸 target 可能不同；还需追应用回调和窗口输入策略。

### 8. Search viewer 与 Perfetto SQL

前面都是逐帧翻看；要按条件批量筛状态时，我们转到 Search viewer。Winscope 在 Search viewer 首次初始化时创建 helper views，这些视图在独立的 Trace Processor 中未必预先存在。

Search viewer 借助 Perfetto Trace Processor 提供 `sf_layer_search`、`transactions_search`、`transitions_search`、`viewcapture_search`、`wm_search` 等 helper view（预先整理好的 SQL 视图）。字段上有两个细节：`property` 保留 repeated field（proto 中可重复出现、类似数组的字段）的下标，`flat_property` 忽略下标；`value` 与 `previous_value` 用字符串表示，布尔值写成 `0`/`1`。

比如我们想定位候选时间点，下面的查询列出目标 App layer 被计算为可见的状态：

```sql
SELECT DISTINCT ts, layer_id, layer_name
FROM sf_layer_search
WHERE layer_name LIKE '%com.example%'
  AND is_visible = 1
ORDER BY ts;
```

结果中的 `ts` 是 trace 时间戳，可直接映射到 Winscope 时间轴。可见记录很多时，再加 `layer_id` 过滤当前实例，避免混入旧 layer 或同包其它窗口。

WM 这边的查询寻找窗口容器的可见采样状态。WM 与 SF 按不同触发条件写快照，所以这两个查询并没有自动做区间连接；要判断同一时间区间内的关系，我们还要按稳定对象身份、相邻快照有效区间及丢失情况逐段对照：

```sql
SELECT DISTINCT ts, title, token, parent_token
FROM wm_search
WHERE title LIKE '%DetailActivity%'
  AND is_visible = 1
ORDER BY ts;
```

如果 WM 可见采样早于 SF 可见采样，我们可以继续查 App buffer、starting window 和 transition；不过采样频率不同或缺失也可能造成先后差，所以认定真实延迟之前，先把这两类原因分开。

下面的查询用官方 helper view 字段，寻找把 layer x 改为 `-54.0` 的 transaction：

```sql
SELECT ts, transaction_id, value
FROM transactions_search
WHERE flat_property = 'transactions.layer_changes.x'
  AND value = '-54.0'
ORDER BY ts;
```

这条查询没有限定 layer，返回的是候选事务。用 `android_surfaceflinger_transaction` 里的 `transaction_id`、`pid`、`uid` 和 `layer_id` 核对对象；要找 SF 提交批次，用该表的 `snapshot_id` 关联 `surfaceflinger_transactions.id`，再读后者的 `vsync_id`。如已采 ProtoLog，可对照提交方日志。数值比较前先把 `value` 转成数值。直接查 `args` 时还要注意，helper view 补出的默认值不一定有对应的 `args` 行。


### 9. Dump、bugreport 与 trace

静态问题，比如“当前点不到”或“当前谁盖住谁”，可以用 WM/SF proto dump：proto dump 把服务当前状态序列化为 Protocol Buffers 二进制快照。下面两条命令分别保存 WindowManager 与 SurfaceFlinger 快照，供 Winscope 加载。

```bash
adb exec-out dumpsys window --proto > window_dump.winscope
adb exec-out dumpsys SurfaceFlinger --proto > surfaceflinger_dump.winscope
```

先检查命令退出状态，再用 Winscope 打开两个文件。重定向可能先创建空文件，服务端错误也可能写进文件。即使都能解析，两条命令也是先后执行的，两个快照各对应自己执行时的时刻，WM 和 SF 状态要按两个时间点来对照。

dump 记录的只是单个时刻。闪屏、转场顺序或一帧错位这类时序问题，要靠连续 trace 才能看到，而连续 trace 又受开销和 ring buffer 容量影响；bugreport 是 Android 的综合故障报告，适合保留故障前的 ring-buffer 历史，代价是包含的系统信息更多、隐私等级更高。三种产物按问题选用。


### 10. 采集成本、隐私与保真度

采集配置怎么选，要看下面这些成本、隐私和保真度的影响。

- SF layer `MODE_ACTIVE` 会在 layer 状态变化时直接采集 snapshot，计算开销高；长时间性能测试应使用开销更低的模式。
- `TRACE_FLAG_BUFFERS` 让 active 采集覆盖仅更新 buffer 的情形。Android 17 的 `doActiveLayersTracingIfNeeded()` 在可见区域未标脏且未开这个选项时跳过快照。所以快照数量要和 Producer 实际提交的帧数分开统计。
- `TRACE_FLAG_EXTRA` 与 `TRACE_FLAG_HWC` 数据量大。HWC flag 提供未结构化厂商元数据，跨设备字段一致性没有保证。
- WindowManager transaction 频率能捕获一帧内中间状态，开销高于 frame 频率。
- ProtoLog stacktrace 会为日志附加调用栈，采集速度慢，适合短时本地复现。
- Input、IME、screen recording、ViewCapture、ProtoLog 和 bugreport 可能包含操作轨迹、文本、窗口标题、应用标识与画面。采集、传输、存储和分享都要按敏感诊断数据管理。
- ring buffer 太小会覆盖故障前状态；过大又增加内存压力。短时确定性复现优先于十几分钟全量采集。
- `FLAG_SECURE` 限制窗口截图及在非安全显示设备上的显示；protected buffer 则要求合成路径支持受保护内容。两者要分开查。录像里视频区域是黑的，说明不了 Producer 没出帧。

### 11. Winscope、Perfetto、AGI 与 dumpsys 的分工

| 工具 | 主要证据 | 适合的判断 |
| --- | --- | --- |
| Winscope | WM/SF/transition/transaction/input 状态序列 | 对象是谁，窗口与 layer 状态何时偏离预期 |
| Perfetto | 调度、slice（持续时间区间）、counter（数值序列）、Binder、FrameTimeline、ftrace（内核事件）、部分图形数据源 | 哪个阶段迟到，CPU/锁/Binder/fence/I/O 等待在哪里 |
| Android Performance Analyzer（APA） | System Profiler 看系统轨道；Frame Profiler 用 GFXR 重放单帧，测量渲染阶段 | 适用于游戏和 Vulkan 图形分析。重放前会把 GPU 频率推到最高，测得的时间不能代替现场帧耗时 |
| AGI / RenderDoc | 在兼容设备上检查单帧的资源、绘制调用与渲染结果 | 核对图形 API、驱动、扩展和重放条件。AGI 的 GLES 路径经过 ANGLE，不能据此还原原生 GL 驱动行为 |
| <code>dumpsys</code> | 当前时刻的文本/proto 状态 | 快速复核静态现场或脚本化取证 |

游戏和 Vulkan 的系统分析，AGI 指南已推荐改用 APA。APA 要求受支持的 Android 12 或更高版本设备，能看到的轨道取决于设备和 GPU。[Frame Profiler](https://developer.android.com/android-performance-analyzer/frame-profiler) 仍是 Canary 版的实验功能，支持 Vulkan；OpenGL 需要通过 ANGLE 运行在 Vulkan 上。设备验证通过之后，仍可能遇到不兼容的游戏引擎。

用 AGI 抓帧需要受支持的 Android 11 或更高版本设备、兼容的 GPU 驱动和 debuggable 应用。原生 Vulkan 应用要先启用验证层，处理完警告和错误再采集。重放不支持的扩展可能出错甚至崩溃。查黑帧时，先在 Winscope 里排除窗口和遮挡问题，再决定要查 Producer 写出的像素，还是去 Perfetto 查哪一段迟到了。

### 12. 排查清单

1. 异常发生在哪个 `displayId` 和时间点？
2. 目标是一个 Window、一个 SF layer、一个 transition leash，还是宿主内部 UI 节点？
3. 页面属于标准窗口、SurfaceView、TextureView、混合出图还是多窗口？
4. WM 逻辑可见与 SF 计算可见是否分别确认？
5. 目标 SF 对象是 container、buffer layer、background、leash 还是旧实例？
6. requested 与 calculated geometry 的差异能否由父层、裁剪或坐标变换解释？
7. frame number、buffer、visible region、occlusion、crop、alpha 与 relative Z 是否一致？
8. 改动对应哪个 transaction id、PID/UID 和 layer id？查到的 `vsync_id` 属于 SF 提交批次还是单笔事务？
9. transition id、目标 window/layer、start/finish transaction 和 finish/abort 状态是否匹配？
10. 现象属于状态错误、buffer 迟到、像素错误还是 present 迟到？
11. trace 模式和 flags 是否足以观察该变化，又是否改变了被测性能？
12. Input、录像、bugreport 与 ProtoLog 是否按敏感数据处理？


## View、Compose 结构与属性检查

系统窗口状态确认后，我们把视角收进应用内部，用 Layout Inspector 或 ViewDebug 查布局问题。这两类工具的时间维度和权限范围并不相同。

Layout Inspector 是 Android Studio 中检查运行时 UI 的工具，看的是应用进程内的 View、Compose 或混合 UI：节点是否存在、父子关系如何、bounds 与属性是什么、Compose 节点重组或跳过了多少次。它给我们的材料是组件树和当前属性；一帧为何变慢、画面最终有没有进屏幕，要靠下面这组分工。

帧耗时交给 Perfetto，窗口与 SurfaceFlinger layer 状态回到前文的 Winscope 时间线，GPU 命令和 buffer 像素问题根据图形 API 转到 AGI 或对应 Producer 工具。

下面按 Android Studio 默认的嵌入式界面操作。入口和已知问题随 IDE 版本变化，排查时记下 Android Studio 版本，别只记设备的 Android 版本。

### 1. 当前 Layout Inspector 的入口与界面

当前官方指南默认使用嵌入 Running Devices 的 Layout Inspector：运行 debuggable 应用后，我们在 Running Devices 窗口点击 Toggle Layout Inspector，IDE 会自动连接当前设备前台的 debuggable 进程。`debuggable` 表示该构建允许调试器和检查工具附着，通常对应开发用的 debug 变体；物理设备则要先启用 device mirroring（把设备画面和输入映射到 IDE）。

当前界面有三个主要区域：

- Component Tree：View、composable（由 `@Composable` 函数产生的 Compose 节点）与混合节点的层级；
- Layout Display：当前渲染结果、bounds、标签、放大视图与参考图 overlay（叠加图）；
- Attributes：选中节点的运行时属性、Compose 参数和 semantics（供无障碍服务与测试理解 UI 含义的语义信息）。

开启 Deep Inspect 后，点击镜像画面会选中组件，右键点击重叠区域可以列出候选节点。要继续操作应用，记得关闭 Deep Inspect。支持视图隔离时，可在树上右键选 Show Only Subtree 或 Show Only Parents。Android Studio 的[已知问题](https://developer.android.com/studio/known-issues#layout-inspector-isolate-view)列出了嵌入模式下视图隔离暂时失效的情况；遇到时直接在完整组件树里沿父链检查。

Layout Inspector 能直接确认什么、什么要转其它工具，见下表。

| 问题 | 能直接确认的证据 | 需要转到其它工具的部分 |
|---|---|---|
| 节点没有出现 | Component Tree 中是否存在、父节点是否符合预期 | 状态更新或分支为何没有执行：日志、调试器、Compose tracing |
| 尺寸或位置错误 | layout bounds、margin/padding、constraint（约束关系）、translation（绘制平移）、父层裁剪 | 一帧内为何晚更新：Perfetto |
| 点击无响应 | clickable/enabled、节点层级、可见 bounds、semantics | 父层拦截、TouchDelegate（代理触摸区域）、InputDispatcher（系统输入分发器）、窗口遮挡：事件 trace/Winscope |
| Compose 更新异常 | recomposition/skipped count（重组/跳过次数）、参数、semantics、源码跳转 | 重组成本和帧影响：Compose tracing/Perfetto |
| View 层级过深 | 节点数量、嵌套与重复容器 | 是否造成性能问题：measure/layout/draw 时间 |
| 黑屏或遮挡 | 宿主 UI 树是否存在，SurfaceView/TextureView 节点属性 | SF layer、独立 buffer、系统窗口、protected（受安全策略保护的）内容：Winscope/Perfetto |

一个节点在 Component Tree 中存在，说明应用进程里有这个 UI 对象；节点最终有没有可见像素、输入事件有没有送到它，还要分别到渲染和输入链路上确认。


### 2. Live 检查、snapshot 与参考图

官方建议优先用嵌入模式。边改 Compose 代码边看 UI 更新时，按指南检查 Live Edit。若在 Settings → Tools → Layout Inspector 取消 Enable embedded Layout Inspector，切到独立窗口后，用工具栏的 Live Updates 开关控制实时更新。

[Live Edit](https://developer.android.com/develop/ui/compose/tooling/iterative-development#limitations) 只支持 debuggable 进程，设备或模拟器至少为 API 30。Android Studio Giraffe 起还要求 Compose Runtime 1.3.0+ 和 AGP 8.1.0-alpha05+。它能更新函数体，修改函数签名或增删函数后需要重新运行应用。不要用经过 Live Edit 的构建测性能。

Snapshot 会保存详细渲染结果、View/Compose/hybrid（混合）组件树和节点属性，可用于离线复盘与团队协作，导出和导入都走 Snapshot Export/Import 入口。排查偶发错位时，我们要在错误状态还在时就抓 snapshot；等界面恢复了，snapshot 就还原不出此前的树了。

参考图 overlay 适合核对设计稿：Inspector 把 bitmap（位图）缩放到布局显示区域，Overlay Alpha 控制叠加图透明度，可以暴露间距、尺寸和文字基线的差异。像素级截图对比还是要单独做——缩放、设备镜像、字体栅格化（字形转成像素）、动态颜色与系统栏都会影响视觉结果。

Android Studio Panda 2 已将 Layout Inspector 3D Mode 标为 deprecated（已弃用）。当前文档以标准 2D Layout Display 与 Component Tree 为主，团队文档里 3D 可以不列为必需步骤。


### 3. View 属性检查与 Activity 重启

为什么刚连上 Inspector，想看的页面就变了？Views 指南说明，Inspector 启动时会自动开启 `debug_view_attributes`，前台 Activity 可能因此重启。查启动画面或只消费一次的事件时，先连好工具，再复现。

在 Android 17 的 [`ActivityThread.updateDebugViewAttributeState()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java) 里，全局开关非零，或 `debug_view_attributes_application_package` 与当前包名相同，都会开启属性检查。收到设置变更后，只有这个进程的有效开关发生变化，`onCoreSettingsChange()` 才会请求重启进程内的 Activity。重复连接时开关没变，就不会因为这条路径再次重启。这里重建的只是进程内的 Activity，和进程冷启动是两回事。

用 `adb shell settings get global debug_view_attributes_application_package` 核对按包设置。下面的 Bash 脚本只临时改全局开关，保存为脚本后在终端运行，保持同一台设备连接。

```bash
#!/usr/bin/env bash
set -euo pipefail
inspector_previous=$(adb shell settings get global debug_view_attributes)
inspector_previous=${inspector_previous//$'\r'/}
case "$inspector_previous" in
  null|0|1) ;;
  *) printf '%s\n' '原值不是null/0/1，保留现场并停止' >&2; exit 1 ;;
esac
inspector_restore() {
  if [[ "$inspector_previous" == null ]]; then
    adb shell settings delete global debug_view_attributes
  else
    adb shell settings put global debug_view_attributes "$inspector_previous"
  fi
}
trap inspector_restore EXIT
adb shell settings put global debug_view_attributes 1
printf '%s\n' '完成属性检查后按Enter，脚本将恢复原值'
read -r inspector_done
```

`put 1` 的作用范围是全设备。脚本退出时尝试恢复原值，原先未设置时才删除该项。恢复也可能触发 Activity 重启，设备断连时还可能恢复失败。测性能前断开 Inspector，重新读回两个设置并核对页面状态。

`View.mAttributes` 以“属性名、属性值”相邻成对的数组保存这类调试信息，`debug_view_attributes` 对应的开发者选项负责启用 View 属性检查。属性缺失时，依次检查构建是否 debuggable、Activity 是否已按新设置重启、目标是否为前台进程，以及厂商系统是否限制调试通道。


### 4. 读懂坐标、变换与层级

View 的 `left/top/right/bottom` 给出它相对父 View 的布局范围。平移不会改写这组值，但 `x = left + translationX`，`y = top + translationY`，不要再加一次平移。父 View 做触摸命中测试时也会把坐标变换到子 View 的局部空间。与整屏截图比较时，还要核对父层滚动、matrix（缩放、旋转等变换）、窗口偏移、Insets、letterbox（适配宽高比留下的边带）和 Display 变换。

排查位置问题时，我们按以下顺序记录：

1. 目标节点和直接 parent 的 layout bounds；
2. margin、padding、constraint 或 LayoutParams；
3. translation、scale、rotation、pivot 与 elevation/Z；
4. parent 的 scroll、clipChildren、clipToPadding 和 matrix；
5. App Window 相对 Display 的位置、Insets 与多窗口 bounds。

即使 `visibility=VISIBLE` 且 `alpha>0`，节点仍可能被父层裁剪、被兄弟节点覆盖，或落在窗口外。应用内的层级用 Inspector 查；如果整个宿主窗口被别的窗口或系统 layer 遮住，就用 Winscope 查。

点击无响应时，先查系统把事件发给了哪个窗口，再查父 View 的 `onInterceptTouchEvent()` 是否拦截、`TouchDelegate` 是否代理了触摸，以及节点的 `enabled`、`clickable`、`focusable` 和 Compose pointer input。`clickable=true` 只是节点的自身设置，事件有没有送到还要沿这条链路确认。若只有无障碍或自动化操作点不到，再看子节点的 semantics 是否合并到了父节点。


### 5. Compose 层级、重组计数与 semantics

Component Tree 的两列计数分别记录节点参与组合和被跳过的次数。查看计数要求设备 API 29+、Compose 1.2.0+。如果有节点却没有计数列，在 View Options 里选 Show Recomposition Counts。如果整棵 Compose 子树都不见了，先检查打包时是否移除了 `META-INF/androidx.compose.*.version`。只有部分节点检查不了时，再对照 Android Studio 已知问题中记录的旧版 Compose 缺陷，该问题在 1.5.0-alpha04 修复。

重组计数要围绕一个受控交互读取：

1. 点击 Reset 清零计数；
2. 只执行一次目标动作；
3. 找计数上升的最小 composable 子树；
4. 双击节点跳到源码，核对参数与状态读取。Kotlin 2.0 的 lambda 可能跳转不了，这时从调用处查；
5. 在包含 composition tracing 的系统 trace 里核对执行时间，看这部分工作有没有占用目标帧。

次数多，单次执行可能很轻。先看状态在哪里读取、列表 key 是否稳定，再看有没有反复创建参数对象。尤其要注意 [Strong Skipping](https://developer.android.com/develop/ui/compose/performance/stability/strongskipping)：Kotlin 2.0.20 起默认开启。开启后，可重启的 composable 即使带有不稳定参数也可能跳过执行，这类参数按实例是否相同来比较。只看参数类型，解释不了计数为什么变了。


选中 composable 后，Attributes 可以显示参数，不过 inline function（编译器把函数体展开到调用点的内联函数）的参数可能展示不出来。Semantics 信息要区分 declared（节点直接声明）与 merged：merged 的信息从子节点合并而来。视觉树、Compose composition tree、semantics tree 和测试节点树用途不同，节点合并或清除 semantics 后，自动化工具看到的层级可能与 Component Tree 不同。


### 6. Layout Inspector、`ViewDebug` 与 typed inspector 的职责

Layout Inspector 是 IDE 工具，`ViewDebug` 提供基于注解和反射的旧式导出能力，`android.view.inspector` 定义强类型属性读取接口。面板里出现了某个属性，只说明 IDE 读到了这个值；它走的是哪条读取路径，要按下面三节分别对照。

#### `debug_view_attributes` 与 `View.mAttributes`

开发者选项让 View 保存 XML 属性名和值，Layout Inspector 可显示这部分属性来源信息。

#### `android.view.inspector`

API 29 起的 typed inspector（强类型检查接口）使用 `InspectionCompanion`、`PropertyMapper` 和 `PropertyReader`：companion 先把属性名和类型映射为整数 ID，再按 boolean、int、color、resource ID、object 等具体类型读取值。`StaticInspectionCompanionProvider` 按“被检查类名 + `$InspectionCompanion`”查找内部类或生成类。

整数 ID 与类型专用的读写方法能减少重复字符串比较和 primitive boxing（把 `int`、`boolean` 等基本类型包装成对象），也让枚举、flags（按位组合的开关值）与资源 ID 更清晰。这些 framework 接口和隐藏 inspection 注解主要供平台与工具链使用，应用代码里不要把隐藏注解当成公开 API。自定义组件优先提供稳定 getter，并为无障碍和测试补全 semantics。

#### `ViewDebug.ExportedProperty`

`ViewDebug` 仍提供 `@ExportedProperty` 与 `@CapturedViewProperty`：`View` 本身就大量用 `@ExportedProperty` 标记 measurement、layout、drawing、focus、accessibility 等字段或 getter。`ViewDebug` 按 Class 缓存反射得到的属性描述，再按 category（分类）、resource ID、enum/flag mapping（枚举/位标志映射）等规则格式化。

`dumpCapturedView()` 会把 `@CapturedViewProperty` 标记的值格式化后写入 log。它适合在受控环境中临时取证，不适合作为线上高频监控：反射、字符串构造与日志都会增加运行成本，输出也可能包含业务数据。


### 7. `invalidate()`、`requestLayout()` 与 RenderNode

布局错误和绘制更新错误要分开处理。`requestLayout()` 沿父链请求新的 measure/layout（测量尺寸/确定位置）；`invalidate()` 只标记需要重绘的区域，尺寸维持原样。`requestLayout()` 之后框架也可能复用满足条件的测量结果，未必要每个节点重新 measure。`RenderNode` 是硬件加速渲染中的节点，保存绘制属性和 display list。

下面是硬件加速窗口里，子 View 的一次有效重绘请求经过父链的典型路径。已经安排了 traversal 时，后续请求可以合并。

```text
View.invalidate()
  → View.invalidateInternal(...)
  → ViewGroup.invalidateChild(...)
  → ViewGroup.onDescendantInvalidated(...)
  → ViewRootImpl.onDescendantInvalidated(...) → invalidate()
  → ViewRootImpl.scheduleTraversals()
  → Choreographer.CALLBACK_TRAVERSAL → ViewRootImpl.doTraversal(...)
  → ViewRootImpl.performTraversals(...)
  → ThreadedRenderer / RenderNode display list
```

`invalidateInternal()` 通过条件检查后设置 `PFLAG_DIRTY`，需要重建缓存时还会设置 `PFLAG_INVALIDATED`，再通知父节点。`ViewParent.invalidateChild()` 自 API 26 起已弃用，框架内部仍会调用它。硬件加速路径下，`ViewGroup` 转到 `onDescendantInvalidated()`；自定义父容器要观察后代更新，用后一个回调。

`ViewRootImpl.scheduleTraversals()` 放置同步屏障，再通过 `Choreographer.postVsyncCallback(CALLBACK_TRAVERSAL, ...)` 安排下一次遍历。这个带回调类型的重载是框架内部接口。屏障之后的普通同步消息要等，显式异步消息仍可调度。`doTraversal()` 先移除屏障，再调用 `performTraversals()`，按需执行 measure、layout 和 draw。排进回调队列时，目标帧还没画完。

硬件加速路径下，`ThreadedRenderer.updateViewTreeDisplayList()` 根据 `PFLAG_INVALIDATED` 设置 `mRecreateDisplayList`，清除 flag 后调用 `updateDisplayListIfDirty()`。display list 就是交给 RenderNode/HWUI 的绘制命令记录。节点属性正确但屏幕内容没更新时，我们按四个阶段检查：

- 状态是否已写入 View 或 RenderNode；
- 是否调用 `requestLayout()`、`invalidate()` 或对应 Compose state update；
- traversal/display-list 录制是否发生；
- RenderThread、App Window buffer、SurfaceFlinger 与 present 是否继续推进。

前三项属于应用 UI 和渲染提交，第四项已经离开 Layout Inspector 能看到的范围；这条调用链本身，也证明不了“像素已经出现在屏幕上”。

<!-- gracker-diagram: ch15-15-24-invalidate-to-present -->
![更新请求、UI 录制与渲染提交](../../assets/diagrams/ch15/ch15-15-24-invalidate-to-present.png)

图：按状态写入、更新请求、UI traversal/display list 和渲染提交分段检查。有效 invalidation 才进入相应调度；同步屏障允许异步消息，display list 更新不证明已 present。

### 8. SurfaceView、TextureView 与宿主窗口

Layout Inspector 展示 View/Compose 层级，SurfaceFlinger 展示参与系统合成的 layer；两棵树描述的层次不同，节点之间没有一一对应关系。

- 普通 View 与纯 Compose 通常绘制进宿主 App Window buffer。Inspector 能选到内部节点，Winscope 主要看到宿主窗口 layer。
- SurfaceView 在 Layout Inspector 里有对应的 View 节点。外部 Producer 的内容 buffer 不在宿主 View 的 display list 里，Inspector 看不到这路 buffer 有没有更新。先确认采集配置包含 buffer 变化，再在 Winscope 里展开 SurfaceView container，选中 BLAST buffer child，对比前后快照里这一层的 buffer 和 frame number。同级的 background layer 只在特定条件下显示，别把它当成内容层。
- TextureView 也有 View 节点，但外部 buffer 先由 SurfaceTexture/HWUI 采样进宿主 App Window。SurfaceFlinger 通常没有独立可见的 TextureView layer；外部 queue、acquire fence 和纹理像素是否正确，Inspector 同样看不到。

黑屏排查时我们先判断像素进入了哪个 Surface：SurfaceView 转到 Winscope 检查 container/BLAST child、buffer、crop 与 Z 层级；TextureView 检查 SurfaceTexture、宿主 RenderThread 与 App Window buffer；标准 View/Compose 则检查宿主 display list 和窗口 buffer。

### 9. `uiautomator dump`、Accessibility 与 Inspector

Layout Inspector 读取可调试应用的内部 View/Compose 结构。UI Automator 和无障碍服务看到的是应用向外暴露的 `AccessibilityNodeInfo`。在 Android 17 的 `DumpCommand` 里，`uiautomator dump` 默认从活动窗口的根节点导出，加 `--windows` 才会查询各个 Display 的窗口。对比结果前，先确认两边看的是同一个窗口。

在 AndroidX 测试代码里，`UiDevice.dumpWindowHierarchy(File)` 和 `dumpWindowHierarchy(OutputStream)` 从 2.2.0 起可用，导出各窗口的 XML。接收 `String` 的重载在 2.2.0 已弃用。新测试优先看 [UI Automator 2.4 引入的现代 API](https://developer.android.com/training/testing/other-components/ui-automator)，这套 API 仍在开发中。旧版指南的 API 18 下限指的是旧框架，新版库的兼容范围要另查它的文档。

| 入口 | 适合的场景 | 主要限制 |
|---|---|---|
| Layout Inspector | 自家 debug 构建、源码定位、运行时属性、Compose 重组 | 依赖 debuggable 进程和 IDE 调试通道 |
| <code>uiautomator dump</code> | 黑盒 release App、脚本化获取已暴露的文本/bounds/clickable | 节点可能合并或缺失，不能代表完整 View 树；旧式 shell 命令的可用性还取决于系统版本 |
| Accessibility service | 无源码辅助功能与自动化检查 | 受权限、隐私、semantics 和窗口策略限制 |

Accessibility bounds 可以复核自动化工具看到的节点范围。要确认点击命中了谁，还得查事件派发。XML 不包含 View 私有字段、RenderNode 绘制命令或 Compose 重组记录，这些问题要分别查源码、调试器或对应的 trace。


### 10. px、dp 与坐标系

核对 UI 差异时，先确认两边用的是同一种单位。密度换算使用 `density = densityDpi / 160`，因此 `dp = px / density`；dp（density-independent pixel，密度无关像素）用于跨密度描述界面尺寸，px 是实际像素单位。截图像素、设备镜像像素、View layout 坐标和设计稿 dp 可能属于不同坐标系，换算前我们要记录物理/override（命令覆盖）尺寸、density、窗口 bounds 与 Insets。

下面的命令用于读取显示尺寸、density 和当前窗口/Display 信息。

```bash
adb shell wm size
adb shell wm density
adb shell dumpsys window displays
```

前两条命令默认查主屏，可能同时列出初始值和 override 值。Android 17 上查副屏时，给 `wm size` 和 `wm density` 加 `-d DISPLAY_ID`，把 `DISPLAY_ID` 换成目标逻辑显示编号。换算应用布局时以该窗口上下文的 `resources.displayMetrics.density` 为准。先还原镜像缩放，扣除窗口偏移，再把同一坐标系里的 px 换算成 dp，和设计值比较。多窗口、letterbox、cutout（屏幕开孔区域）和系统栏都可能改变可用区域。

### 11. 与 Perfetto、Winscope 联合诊断

Inspector 用来确认结构与属性。属性检查开关变化可能触发 Activity 重建，实时更新、镜像和重组计数也会改变被测环境。测性能时断开 Inspector，用相同操作单独抓 Perfetto。

普通系统 trace 默认看不到每个 composable。按 [Composition tracing 指南](https://developer.android.com/develop/ui/compose/tooling/tracing)采集，最低要求是 Android Studio Flamingo、Compose UI 1.3.0、Compose Compiler 1.3.0 和 API 30 的设备或模拟器，还要引入 `androidx.compose.runtime:runtime-tracing`。这和显示重组计数的门槛不同。若另外引入 `androidx.tracing:tracing-perfetto-binary`，不要把它打进生产包，它会明显增加包体积。

| Inspector 现场 | 时间或系统证据 | 排查方向 |
|---|---|---|
| 重复容器多、层级深 | <code>measure/<wbr>layout</code> 在目标帧持续过长 | 扁平化高频列表 item，减少重复 measure |
| Compose 子树计数高 | composition/recomposition slice 与目标帧重合 | 缩小 state 读取范围，检查参数稳定性与 key |
| bounds/属性正确，内容没更新 | traversal、display list、RenderThread、buffer | 区分状态没写入、没 invalidation、没录制与 buffer 没显示 |
| 应用树正确，仍有遮挡或焦点错 | WM/SF/input trace | Winscope 检查系统窗口、layer、touchable region |
| SurfaceView 节点存在但画面黑 | 独立 BLAST child、buffer、protected path | Winscope、Producer trace、Media/Camera/GPU 工具 |

在有对应 FrameTimeline 记录的 Android 12 及以上设备上，先分清应用帧有没有按时交给 SF、SF 有没有按时呈现。即使 `measure/layout` 的切片很长，也要结合调用次数和节点规模再判断，单凭「树很深」还定不了根因。

### 12. 连接失败与一轮可复查流程

连接失败时，我们先记录现场：Android Studio 版本、设备 API、目标进程、构建是 debug 还是 release、Compose 版本、Android 用户/profile（工作资料等独立用户空间）、adb 状态和厂商 ROM（系统构建）。排查顺序如下：

1. 确认运行的是前台 debuggable 进程，Running Devices 选择了正确设备；
2. 物理设备启用 mirroring，adb 已授权且 `pidof` 能返回目标进程的 PID；
3. 若属性检查触发 Activity 重建，等页面恢复后再复现；
4. Compose 节点缺失时检查版本 metadata（描述 Compose 版本的 APK 元数据）是否被 packaging 规则删除；
5. 属性缺失时核对全局开关、按包设置和当前进程，确认页面是在设置生效后创建的；
6. 条件允许时，在 Pixel/AOSP 设备复现同一问题，帮助区分应用问题与厂商调试限制；
7. 错误状态出现时导出 snapshot，并记录截图、操作脚本和代码提交；
8. 按问题类型另抓 Perfetto 或 Winscope，避免 Inspector 附着改变性能结果。

一份可复查记录至少包含：设备与构建信息、复现步骤、snapshot、目标节点路径、异常属性、源码位置和后续 trace 链接。点击或遮挡问题还要记录 Window/displayId；SurfaceView/TextureView 问题还要记录内容 Producer 与对应 SF layer。



## 参考资料

### Winscope

- [Winscope overview](https://source.android.com/docs/core/graphics/winscope/overview)
- [Capture traces with Winscope](https://source.android.com/docs/core/graphics/winscope/capture/winscope)
- [Capture Winscope traces with adb](https://source.android.com/docs/core/graphics/winscope/capture/adb)
- [Winscope SurfaceFlinger viewer](https://source.android.com/docs/core/graphics/winscope/analyze/sf)
- [Winscope trace search](https://source.android.com/docs/core/graphics/winscope/analyze/search)
- [SurfaceFlinger and WindowManager](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)
- [AOSP WMS tracing, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowTracingPerfetto.java)
- [AOSP transition tracing, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/PerfettoTransitionTracer.java)
- [AOSP WM Shell transition tracing, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/WindowManager/Shell/src/com/android/wm/shell/transition/tracing/PerfettoTransitionTracer.java)
- [AOSP `SurfaceView.java`, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/SurfaceView.java)
- [AOSP `TextureView.java`, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java)
- [AOSP SurfaceFlinger tracing, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Tracing/)
- [AOSP SurfaceFlinger FrontEnd, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/)
- [Kernel sync file, `android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)
- [AGI Frame Profiler](https://developer.android.com/agi/frame-trace/frame-profiler)
- [AGI 设备与应用要求](https://developer.android.com/agi/start)、[APA System Profiler](https://developer.android.com/android-performance-analyzer/quickstart)、[APA 帧分析兼容性](https://developer.android.com/android-performance-analyzer/frame-profiler/compatibility)
- [同步框架与 HWC fences](https://source.android.com/docs/core/graphics/sync)、[SurfaceView](https://developer.android.com/reference/android/view/SurfaceView)、[AttachedSurfaceControl](https://developer.android.com/reference/android/view/AttachedSurfaceControl)
- [Android 17 输入事件配置与隐私规则](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/android/android_input_event_config.proto)

### Layout Inspector

- [Android Studio: Debug your layout with Layout Inspector](https://developer.android.com/studio/debug/layout-inspector)
- [Layout Inspector for Views](https://developer.android.com/studio/views/layout-inspector-views)
- [Compose UI debugging](https://developer.android.com/develop/ui/compose/tooling/debug)
- [Android Studio 已知问题](https://developer.android.com/studio/known-issues)、[ViewParent 回调](https://developer.android.com/reference/android/view/ViewParent)
- [Android Studio Panda 2 release notes](https://developer.android.com/studio/releases/past-releases/as-panda-2-release-notes)
- [Android developer options: view attribute inspection](https://developer.android.com/studio/debug/dev-options)
- [Optimize layout hierarchies](https://developer.android.com/develop/ui/views/layout/improving-layouts/optimizing-layouts)
- [UI Automator legacy API guide](https://developer.android.com/training/testing/other-components/ui-automator-legacy)
- [UiDevice API reference](https://developer.android.com/reference/androidx/test/uiautomator/UiDevice)
- [AOSP `DumpCommand.java`, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/cmds/uiautomator/cmds/uiautomator/src/com/android/commands/uiautomator/DumpCommand.java)
- [AOSP `View.java`, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java)
- [AOSP `ViewRootImpl.java`, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)
- [AOSP `ThreadedRenderer.java`, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java)
- [AOSP `ViewDebug.java`, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewDebug.java)
- [AOSP view inspector package, `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/inspector/)
