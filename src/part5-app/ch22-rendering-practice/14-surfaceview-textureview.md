---
title: SurfaceView 与 TextureView：渲染路径、选型与排障
chapter: '22.14'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
tags:
- surfaceview
- textureview
- surfacecontrol
- rendering
- gpu
- video
- camera
related_chapters:
- '22.9'
- '2.1'
- '13.3'
- '13.11'
last_verified: '2026-12-18'
last_verified_against: AOSP android-17.0.0_r1；android17-6.18-2026-06_r6；Compose BOM 2026.08.00 / UI 与 Foundation 1.12.0（963bf914f78b389bdddef0da7f36bee19d897274）；CameraX 1.6.2 与 Media3 1.11.1 发布源码；Perfetto FrameTimeline 文档
last_idle_audit_at: '2026-12-18T22:48:20+08:00'
confidence: high
last_review_finalize_at: '2026-08-15T05:59:06+08:00'
last_draft_polish_at: '2026-08-15T05:59:06+08:00'
sources:
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java
  note: Android 17 SurfaceView 的 BLAST、生命周期、合成层级、透明度与模糊区域实现
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/TextureView.java
  note: Android 17 TextureView 的 TextureLayer 更新与回调时序
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/DeferredLayerUpdater.cpp
  note: RenderThread 获取 SurfaceTexture 输入并转换为 SkImage 的实现
- type: source
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
  note: BLASTBufferQueue 的 buffer 与 transaction 合并实现
- type: source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/androidMain/kotlin/androidx/compose/foundation/AndroidExternalSurface.android.kt
  note: Compose Foundation 1.12.0 外部 Surface 的类型与生命周期
- type: source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/viewinterop/AndroidView.android.kt
  note: Compose UI 1.12.0 AndroidView 的 update、onReset 与 onRelease 语义
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/SurfaceSyncGroup.java
  note: 公开参与者、等待条件与超时处理
- type: source
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.h
  note: BufferTX 计数的增减条件
- type: source
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
  note: SurfaceFrame 写入 trace 的 token 条件
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
  note: FrameTimeline 的系统版本要求与 SurfaceView 覆盖范围
- type: source
  path: https://dl.google.com/android/maven2/androidx/camera/camera-view/1.6.2/camera-view-1.6.2-sources.jar
  note: PreviewView 的实现选择与 SurfaceProvider 设置顺序
- type: source
  path: https://dl.google.com/android/maven2/androidx/media3/media3-ui/1.11.1/media3-ui-1.11.1-sources.jar
  note: PlayerView 的默认控件、Surface 生命周期和 API 34 同步开关
- type: source
  path: https://dl.google.com/android/maven2/androidx/media3/media3-ui-compose/1.11.1/media3-ui-compose-1.11.1-sources.jar
  note: PlayerSurface 的播放器切换与同步处理
- type: official
  path: https://developer.android.com/media/camera/camerax/preview
  note: CameraX PreviewView 的 PERFORMANCE / COMPATIBLE 选型与回退条件
- type: official
  path: https://developer.android.com/media/media3/ui/surface
  note: Media3 Surface 类型、PlayerView 互操作限制与 PlayerSurface
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/compose/compose-bom/maven-metadata.xml
  note: Compose BOM 稳定版本核对
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/
  note: Android 17 内核同步基线
---

# SurfaceView 与 TextureView：渲染路径、选型与排障

`SurfaceView` 和 `TextureView` 都能接收 Camera、MediaCodec、EGL 或 Vulkan 生成的 buffer（图像缓冲区），差别在于消费 buffer 的位置：

- `SurfaceView` 保留独立内容流，SurfaceFlinger 能看到对应的 buffer layer；
- `TextureView` 由应用进程内的 HWUI 消费输入 buffer，再把像素画入宿主应用窗口（App Window）。


这个分界决定了延迟组成、GPU 带宽、HWC 机会、变换能力、生命周期和 trace（性能轨迹）读法。这些收益能否兑现，要回到当前设备的 Producer、BufferQueue、layer、fence 和 display present 上核对；控件名称只能指出候选路径，选型时我们先看消费者在哪里。

两条端到端管线的源码解释放在 [SurfaceView 与 TextureView 渲染管线](../../part2-performance/ch13-rendering-pipelines/03-surfaceview-textureview-pipelines.md)；本文只保留选型所需的最小拓扑模型，重点讲生命周期、场景决策、Compose 包装与 Perfetto 排障步骤。

正文保留源码和 Perfetto 中可检索的英文名，含义统一如下：

- **Producer / Consumer**：Producer 是写入画面的生产者，例如相机、解码器或游戏引擎；Consumer 是取得并使用 buffer 的消费者，例如 SurfaceFlinger 或 HWUI。
- **BufferQueue / slot**：BufferQueue 管理可循环复用的 buffer；slot 是队列中标识某块 buffer 的槽位。队列里有几个 slot 由 Producer 与 Consumer 协商决定，双缓冲或三缓冲都只是可能的结果之一。
- **layer**：SurfaceFlinger 可独立定位、裁剪并参与合成的图层。`TextureView` 的 `TextureLayer` 是 HWUI 对象，不属于 SurfaceFlinger layer。
- **transaction**：一组原子提交的图层或 buffer 更新；同一 transaction 内的状态一起生效，但不会让尚未完成的 buffer 提前就绪。
- **fence**：跨 CPU、GPU 与显示硬件的同步信号。acquire fence 通知消费者何时能读，release fence 通知生产者何时能覆盖旧内容，present fence 标记一次显示提交的完成。拿到 fence 和等到它发信号是两件事。
- **latch / present**：latch 表示 SurfaceFlinger 为某个显示周期采纳候选 buffer。特定 latch-unsignaled 路径下 acquire fence 此刻仍可能未就绪。present 表示该周期已经交给显示路径，仍早于面板像素的光学响应完成。
- **HWC 与 DEVICE / CLIENT composition**：HWC（Hardware Composer，硬件合成器）按当前整屏图层集合选择合成方式。DEVICE 表示交给显示硬件处理；CLIENT 表示 RenderEngine 先用 GPU 合成 client target（供 HWC 使用的中间整屏目标）。
- **BLAST**：Android 用来协调 BufferQueue 内容与 `SurfaceControl.Transaction` 的缓冲提交路径，源码和 trace 中常见 `BLASTBufferQueue`、BLAST child 与 `BufferTX`。
- **hole-punch**：宿主窗口把 `SurfaceView` 对应区域处理为透明，露出处在更低合成层级的独立内容图层。


## 版本基线与术语校正

本文核对的源码与组件版本如下：

| 层级 | 基线 | 用途 |
| --- | --- | --- |
| Android 平台 | Android 17 / API 37 / `android-17.0.0_r1` | `SurfaceView`、`TextureView`、BLAST、HWUI、SurfaceFlinger、HWC |
| Android 内核 | `android17-6.18-2026-06_r6` | sync file、dma-fence 等底层同步语义 |
| Jetpack Compose | 固定 Compose BOM 2026.08.00；UI / Foundation 1.12.0 | `AndroidView` 与外部 Surface 的互操作边界 |
| Media3 / CameraX | Media3 1.11.1 / CameraX 1.6.2 发布源码 | 组件独立发布，排查时看工程锁定的依赖版本，不能从 Android 平台版本推断组件行为 |

版本演进只覆盖 Android 12—17 的现代路径，Android 10/11 只用于兼容性判断；讲行为时我们以 Android 17 的实现为准。

2026-10-25 时，Compose UI 与 Foundation 的稳定版均为 1.12.1。这里分析的是 BOM 2026.08.00 指定的 1.12.0，源码固定到同一份 AndroidX 提交。

几项常见描述需要按当前实现收窄：

| 常见描述 | Android 17 中的准确边界 |
| --- | --- |
| SurfaceView 是“独立窗口” | 它仍是宿主 View 树中的 View；内容由宿主 bounds layer 下的 container、BLAST child 与背景 color layer 承载，不是另一个应用 Window |
| TextureView 是“View 树内硬件层” | Java `TextureLayer` 是应用内 HWUI 对象，不是 SurfaceFlinger layer；RenderThread 通过 `DeferredLayerUpdater` 消费 `SurfaceTexture` |
| SurfaceView 固定低延迟 | 独立路径有机会省去宿主纹理采样；端到端结果仍受 Producer、queue、fence、latch、HWC 和 display 约束 |
| TextureView 固定多一个 SurfaceFlinger GPU 渲染步骤 | 宿主 HWUI 必须采样输入纹理；SurfaceFlinger 只看到最终宿主 layer，是否生成 client target 由整屏 HWC 合成策略决定 |
| SurfaceView 固定双缓冲、TextureView 固定三缓冲 | BufferQueue slot、最大 dequeued 数和 present mode 由 Producer、Consumer 与配置决定，没有通用固定值 |
| `SurfaceControl.BufferChangedListener` | API 37 没有这个公开类型；应区分 transaction committed/completed listener、BLAST callback 与 acquire/release/present fence |
| SurfaceView 必定走 overlay | 独立 layer 只获得被 HWC 单独评估的机会；DEVICE/CLIENT 结果由整屏 layer 集合与硬件能力决定 |
| Vulkan 直接绑定 SurfaceControl | Vulkan WSI 使用 `ANativeWindow` 创建 `VkSurfaceKHR`；SurfaceControl 管 layer 状态，不是 Vulkan swapchain 的通用直接目标 |

## 一、两条显示拓扑

选型之前，我们先建立两条路径的对象图：内容在哪里排队、由谁消费、SurfaceFlinger 能看到什么。后面的延迟、功耗与排障结论都以这两张拓扑为基准。

### SurfaceView：宿主和内容各走一条生产线

`SurfaceView.createBlastSurfaceControls()` 维护三个主要对象：

- `mSurfaceControl`：container layer，承载位置、crop、相对层级等管理状态；
- `mBlastSurfaceControl`：container 的 BLAST child，接收 Producer buffer；
- `mBackgroundControl`：按条件显示的 background color layer。

它们挂在 `ViewRootImpl.updateAndGetBoundsLayer()` 返回的宿主 bounds layer 下。`SurfaceHolder.getSurface()` 暴露 Producer 侧 `Surface`，Producer 可以位于应用线程、codec/camera 服务或厂商进程。

<!-- gracker-diagram: a245-03-surfaceview-layer-tree -->
![SurfaceView的container与内容子层](../../assets/diagrams/ch22/a245-03-surfaceview-layer-tree.png)

图：SurfaceHolder暴露Producer侧Surface；承载Producer buffer的是BLAST child，container和背景层另有分工。

默认 composition order 小于 0 时，内容 layer 的合成层级低于宿主窗口。宿主 HWUI 把对应区域处理为透明，并通过 `Canvas.punchHole()` 露出独立内容。控制条、字幕和其他 View 仍画进宿主应用窗口；视频、预览或游戏帧进入独立 BLAST child。


宿主和内容可以各自提交，不要求每次刷新都同时提交：

1. 宿主侧：`Choreographer#doFrame()` 驱动 View 树更新，按需调整 hole-punch 和 SurfaceView 几何；
2. 内容侧：Producer 按自己的节奏向独立 Surface 提交 buffer。

SurfaceFlinger 合成这一屏时，宿主 layer 和 SurfaceView child 各自可以采用新 buffer，也可以继续使用上次内容。


宿主 120 Hz、视频 30 fps 时，多次 display present 复用同一视频 buffer 属于正常节奏。我们这时要核对的是新 buffer 有没有赶上业务期望的 present，以及几何、遮罩和内容是否落在同一业务时刻。

### TextureView：外部流先回到宿主 HWUI

`TextureView` 至少涉及两套 BufferQueue：


1. 外部 Producer → `SurfaceTexture`；
2. 宿主 HWUI → App Window BLAST → SurfaceFlinger。

从输入到上屏的主要执行点如下：

<!-- gracker-diagram: a245-07-texture-update-callback -->
![TextureView回调到RenderThread更新](../../assets/diagrams/ch22/a245-07-texture-update-callback.png)

图：UI的onSurfaceTextureUpdated只说明提交layer update这一步已完成，RT取输入、GPU采样和present是否完成要往下追。

1. Producer 向 `SurfaceTexture` queue buffer；
2. `OnFrameAvailableListener` 投递到 ViewRoot 所在线程；
3. listener 调用 `updateLayer()` 与 `invalidate()`；
4. UI 线程的 `TextureView.draw()` 调用 `TextureLayer.updateSurfaceTexture()`，把 updater 加入 RenderThread pending list；
5. `DrawFrameTask::syncFrameState()` 处理 pending update；
6. `DeferredLayerUpdater::apply()` 通过 `ASurfaceTexture_dequeueBuffer()` 取得最新 `AHardwareBuffer`；
7. HWUI 将其包装为可采样 `SkImage`，与其他 View 一起画进 App Window；
8. 宿主 RenderThread 再向 App Window BLAST 提交窗口 buffer。

`onSurfaceTextureUpdated()` 发生在 UI 线程提交 layer update 之后，只说明提交这一步已经完成；要确认 RenderThread 已取得输入、GPU 已完成采样或画面已经 present，还得往下追后续环节。

固定实现的 `ASurfaceTexture_dequeueBuffer()` 路径还会丢弃除最新一块外的中间排队输入。一块输入已经 queue，只说明它进了队；我们排查视频/相机丢帧时，要把 Producer frame number 与实际采样内容对上，才能知道哪几块被丢掉。

### 一张图比较两条路径

我们把决定选型的对象关系压成一张图。

```mermaid
flowchart LR
    P1["SurfaceView Producer"] --> Q1["Independent BufferQueue / BLAST child"]
    Q1 --> SF1["SurfaceFlinger independent layer"]

    P2["TextureView Producer"] --> Q2["SurfaceTexture BufferQueue"]
    Q2 --> RT["App RenderThread / DeferredLayerUpdater"]
    UI["Host View / Compose"] --> RT
    RT --> HQ["Host App Window BLAST"]
    HQ --> SF2["SurfaceFlinger host layer"]

    Host["SurfaceView host UI / hole-punch"] --> HQ2["Host App Window BLAST"]
    HQ2 --> SF3["SurfaceFlinger host layer"]

    SF1 --> HWC["HWC evaluates visible layer set"]
    SF2 --> HWC
    SF3 --> HWC
    HWC --> Present["Display present"]
```

对照上图，SurfaceView 内容保持独立 layer，宿主 UI 仍有自己的窗口 buffer；TextureView 输入则在 RenderThread 结束第一套队列周转，SurfaceFlinger 收到的是已经包含该内容的宿主 buffer。


## 二、延迟、功耗与内存怎样比较

延迟、功耗、内存经常被混在一起比较。这一节我们把它们拆开，分别说明各自该怎么测、怎么比。

### 两条路径的延迟组成

我们先看两条路径各自要经过哪些环节。SurfaceView 的一块内容帧大致经过：

`Producer fill → queueBuffer → BLAST acquire/transaction → SF readiness/latch → HWC/RenderEngine → present`

TextureView 的一块内容帧大致经过：

`Producer fill → SurfaceTexture queue → frame-available → host frame → RT acquire/sample → host queue → SF readiness/latch → HWC/RenderEngine → present`

TextureView 多了宿主 callback、宿主帧截止点、输入 acquire 和纹理采样。若输入恰好赶上已经安排的 host frame，这些工作可能落在同一 VSync 周期；若输入到达晚于 RenderThread pending layer update，就要等下一次宿主帧。延迟差随输入到达时机变化，逐帧对时序才有结论。


SurfaceView 也可能迟到：

- Producer 没有按目标 timestamp 提交；
- acquire fence 未 signal；
- BLAST transaction 受同步条件阻挡；
- 独立 layer 因 HWC 能力回到 CLIENT；
- display mode、frame-rate override 或 present deadline 不匹配；
- Producer 被自己的 release fence 与 queue slot 反压。

评估触摸到显示、相机 sensor 到预览或解码到显示时，我们先给起点和终点下定义。Perfetto 的 present fence 提供的是 Android 显示栈这一段的完成信号；面板的光学响应要靠光电传感器测。

### 功耗差异与合成策略

SurfaceView 常用于视频和相机，因为独立 layer 能交给 HWC 单独评估。若该 layer 满足格式、缩放、旋转、颜色、保护和 plane 资源等要求，HWC 可以选择 DEVICE composition，从而避免宿主 GPU 对大面积内容再次采样。

这个机会能否兑现取决于整屏状态，以下变化都可能让 strategy 改变：


- 透明度、blend、复杂 crop 或旋转；
- HDR、dataspace、color transform；
- protected/secure 属性；
- 同屏 overlay plane、scaler 或带宽被其他 layer 占用；
- 系统栏、圆角、dim、窗口动画或外接显示；
- 厂商 Composer HAL 的限制与错误回退。

TextureView 的输入必须经宿主 GPU 采样。外部 buffer 通常以 `AHardwareBuffer` 导入 GPU，不需要 CPU 逐像素复制；仍会产生 image import、fence、缩放、过滤、颜色处理、blend、采样带宽和宿主 render pass 成本。

功耗测试至少记录：

- 视频/预览分辨率、帧率、bit depth、dataspace；
- 显示刷新率、亮度、HDR/SDR、温度和电源状态；
- SurfaceView child 与宿主 layer 的 DEVICE/CLIENT 结果；
- RenderEngine、应用 GPU、memory bandwidth 和相关 power rail；
- 同一内容、同一时长和相同 UI overlay。

只比较整机平均电流会混入 modem、音频、显示亮度、解码器和温控差异；我们先固定这些变量，再解释 Surface 类型带来的增量。

### 内存按两套队列核算

SurfaceView 页面通常有宿主窗口队列与独立内容队列；TextureView 页面有外部 `SurfaceTexture` 队列与宿主窗口队列。两者都有两套 buffer 周转，我们算内存时把它们分开，因为 Consumer 和最终 layer 位置不同。

一块单平面、未压缩 buffer 的粗略占用估算必须先说明 stride 单位：

`rowStrideBytes × allocationHeight`；若 stride 以像素计，则是 `stridePixels × allocationHeight × bytesPerPixel`。`Image.Plane.getRowStride()` 返回相邻两行起点之间的字节数，无须再乘一次每像素字节数。`RAW_PRIVATE` 等格式没有定义行跨度，调用这个方法会抛出 `UnsupportedOperationException`。

YUV、多平面、压缩 modifier、tile 对齐、metadata、HDR 与厂商 gralloc 会改变占用，`width × height × 4` 只覆盖最简单的单平面未压缩情形。总量还取决于：


- 已分配 slot 数与当前 dequeued/queued/acquired 状态；
- Producer swapchain 或 codec/camera 内部池；
- TextureView 的 `SkImage`/导入缓存；
- 宿主 App Window buffer；
- 中间 render target、client target 和截图/特效资源。

测量时结合 `dumpsys SurfaceFlinger --list`、完整 SurfaceFlinger dump、layer trace、Perfetto graphics memory、`dumpsys meminfo`、GPU/vendor 工具和 gralloc dump。任何“某分辨率固定占用 N MB”的结论都要同时给出 format、stride、slot、usage、压缩与设备信息。

### 跨 SoC 对比的受控基准

不同 SoC 的 GPU、DPU、plane、scaler、内存压缩、编解码与相机处理路径、Composer HAL 差异很大，延迟、功耗或内存很难用一个统一的“典型区间”概括。

一个可靠的基准，下面这些维度的条件我们都要固定：

| 维度 | 固定条件 | 输出 |
| --- | --- | --- |
| 内容 | 同一视频/相机配置/游戏场景 | Producer 出帧节奏、分辨率、format、HDR |
| UI | 相同遮罩、变换、动画与窗口状态 | layer 集合、crop、alpha、composition type |
| 设备 | 同型号、同系统 build、同刷新率 | thermal、频率、驱动与 HAL 版本 |
| 时序 | 预热（warmup）后多轮、相同持续时间 | 中位数、P90/P95/P99、丢帧与延迟 present |
| 功耗 | 同亮度、网络、音频、温度区间 | 电源轨能耗、GPU busy、带宽、CLIENT 时间 |
| 内存 | 相同 slot 稳态与操作步骤 | gralloc allocation、heap、GPU resource |

跨设备对比回答的是兼容性和分布；一台设备的 overlay 成功率要推广到另一台设备，得在那台设备上重新验证。


## 三、SurfaceControl 负责什么

SurfaceControl 管理图层状态与提交路径。自建子层、对准某一帧、多 Surface 同步交付，这些需求最后都落到它身上。我们先看几何与内容两条更新线，再看 apply 的同步语义、公开回调与多 Surface 同步，最后落在 HWC 合成的判定上。

### 几何 transaction 与内容 buffer

SurfaceView 的 position、matrix、crop、alpha、composition order、show/hide 等状态由 `SurfaceControl.Transaction` 管理；内容 Producer 的 frame 则进入 BLAST child BufferQueue。两类更新可以合进同一 transaction，也可能来自不同时间。


硬件加速路径使用 `RenderNode.PositionUpdateListener` 取得最终位置和 host frame number，再经 `ViewRootImpl.mergeWithNextTransaction()` 与宿主目标帧合并。UI 线程的其他更新可由 `applyTransactionOnDraw()` 随下一次 ViewRoot draw 应用。

从 API 29 起，可以用 `SurfaceView.getSurfaceControl()` 取得自建子层的父节点。它的有效期跟随 Surface，以 `surfaceCreated()` 和 `surfaceDestroyed()` 为界。我们对它只做一件事：把自建子层挂到它下面。位置、裁剪和透明度由 SurfaceView 管理，直接修改可能被覆盖，要改就走相应的 View 或 SurfaceView 接口。

API 34 起，`SurfaceView.applyTransactionToFrame()` 可以让一笔 transaction 随内容帧生效。要对准某一帧，先暂停向这个 Surface 渲染，调用该方法把 transaction 交给系统，再渲染目标帧。连续出帧时，API 不保证它会跟哪一帧一起生效。底层 Surface 不存在时会抛出 `IllegalStateException`；调用后没有新帧，更新也可能不生效。

### `apply()`、sync 与 async

公开 `Transaction.apply()` 会原子提交这笔 transaction 内的状态，并清空对象供后续复用。固定实现调用 `apply(sync=false, oneWay=false)`：没有等待同步应用，也不是 one-way Binder 调用。隐藏的 `applyAsyncUnsafe()` 才走 one-way，且明确警告可能乱序。`apply(boolean sync)` 是隐藏入口，注释直接称其为更容易造成 jank 的版本。


同步 apply 返回，说明这笔 transaction 已经应用；acquire fence 是否已经发信号、指定 display 是否已经 present，我们分别去查 fence 和 present 的记录。

API 35 起，`setDesiredPresentTimeNanos()` 用 `CLOCK_MONOTONIC` 指定期望的呈现时间。系统会尝试在这个时刻或之后呈现；后提交的 transaction 即使带更早的时间戳，也抢不到前面。

`setFrameTimeline(vsyncId)` 使用 Choreographer 提供的帧时间线，过期或无效的 ID 会被忽略。这两种方式都是在排呈现时间；显示硬件要读的 buffer，仍然要等它写完。

### `BufferChangedListener` 与公开回调

API 37 没有公开的 `SurfaceControl.BufferChangedListener`。要判断一笔 transaction 进展到哪一步，先分清回调和 fence：

| 机制 | 回调或信号时点 | 能回答什么 |
| --- | --- | --- |
| `addTransactionCommittedListener()`（API 33 起） | transaction 已应用，更新可供呈现 | 已进入可呈现阶段；不能证明 present 或 buffer release |
| `addTransactionCompletedListener()`（API 35 起） | transaction 已呈现 | 可取得显示栈的完成信息；仍不等于面板光学响应完成 |
| acquire fence | Producer 完成写入后 signal | Consumer 何时能安全读这块 buffer |
| per-layer release fence | HWC 不再读取该层的上一块 buffer 后 signal | 该次读取何时结束，不能据此推断何时能取到 slot |
| present fence | 对应 display present 的完成边界 | 最终 display 时序反馈 |

BLAST 内部还有 buffer transaction、frame number 和 release callback。我们分析时写明对象和队列，避免把任意回调统称为“buffer changed”。

`TransactionStats.getLatchTimeNanos()` 是 CLOCK_MONOTONIC 下的采纳/排队时间；精确呈现要看其 `getPresentFence()` 信号。固定实现会在 listener 正常返回后关闭内部 stats，所以回调返回之后，这部分我们就当作已经关闭的资源。我们作为调用方拿到的是新的 fence 引用，需要自行 `close()`；设备不支持 present fence 时，还可能拿到无效 fence。


### BLAST 怎样提交内容

我们先看 Consumer 侧这一步：`BLASTBufferQueue::acquireNextBufferLocked()` 从 Consumer 侧取得 `BufferItem`，把 buffer、acquire fence、frame number、dataspace、HDR metadata、crop 与 transform 等写入 `SurfaceComposerClient::Transaction`。

上面说连续出帧时 `applyTransactionToFrame()` 保证不了对准某一帧，原因在 BLAST 的取帧进度。SurfaceView 先用 `getLastAcquiredFrameNum() + 1` 算出目标帧号，再调用 `mergeWithNextTransaction()`：如果 BLAST 此时已经取得目标帧或更晚的帧，就直接提交这笔 transaction；否则先挂起，等 `mergePendingTransactions()` 处理到帧号大于或等于目标值的 buffer 时再合并。

### 多 Surface 同步的参与者

API 34 起，`SurfaceSyncGroup` 的公开 `add()` 接受 `AttachedSurfaceControl` 或 `SurfaceControlViewHost.SurfacePackage`。加入前者时要在创建该 UI 元素的线程上调用，通常是主线程。两种重载都要检查返回值，只有返回 `true` 才算加入成功。额外的 transaction 用 `addTransaction()` 加入；这些都放在 `markSyncReady()` 之前做完，标记之后这个组就封闭了。

正常情况下，同步组等已加入的子组完成后再交付合并的 transaction。超时处理会清空仍在等待的子组并调用 `markSyncReady()`。所以日志里出现 `Failed to receive transaction ready` 时，我们要回到各层核对实际采用的 buffer：组已完成只说明合并的 transaction 交付了，各帧是否到齐要分别确认。

源码里直接接收 `SurfaceView` 的 `add()` 重载标有 `@hide`，不属于 API 37 的公开接口。即使宿主窗口加入了同步组，Camera HAL、MediaCodec 或游戏引擎仍可能独立向 Surface 输出。要判断哪块 buffer 对应业务期望的帧，还得核对 Producer 的出帧记录。


Perfetto 中看到 Android 13 引入的 `AutoSingleLayer` latch-unsignaled 路径时，我们先记住它的范围：AOSP 把它限制在单 layer 的纯 buffer update，跨 layer、几何变化和 sync transaction 都在这个优化范围之外。所以它回答不了多个 Surface 是否已经同步。

### HWC 硬件叠加的成立条件

SurfaceFlinger 为当前 display 构建可见 layer 集合，HWC 再返回 DEVICE/CLIENT composition 建议。SurfaceView child 作为独立 layer，可获得独立的格式、source crop、destination frame、dataspace 和保护属性。

以下说法要分开：

- **DEVICE composition**：HWC 接受该 layer 交给 display hardware；
- **CLIENT composition**：SurfaceFlinger 的 RenderEngine 先把相关 layer 合成 client target；
- **overlay plane**：设备硬件实现细节，常与 DEVICE composition 相关，但公共 trace 不一定暴露具体 plane 编号；
- **宿主 layer DEVICE**：TextureView 已经画在宿主 buffer 中，DEVICE 的对象是整块宿主 layer，内部视频区域只是其中像素。

多 SurfaceView 对 GPU 的影响并不随 layer 数线性变化：增加一个独立 layer，可能让视频进入 DEVICE，也可能消耗有限 plane，让另一层回到 CLIENT。

## 四、生命周期与黑屏

生命周期要回答两件事：Producer 什么时候可以开始用 Surface，什么时候必须停；黑屏时我们按什么顺序逐个对象排查。

### SurfaceView 以 SurfaceHolder 回调为边界

Activity 已恢复（resumed）、View 已附着（attached）与 Surface 可用（valid）是三个独立状态。我们让 Producer 只在 `surfaceCreated()` 之后使用当前 Surface，并且在 `surfaceDestroyed()` 返回前停掉所有线程对它的访问。

这段骨架强调 Surface 所有权；`FrameProducer` 是业务接口。

```kotlin
private interface FrameProducer {
    fun attach(surface: Surface)
    fun resize(width: Int, height: Int, format: Int)
    fun detachAndWaitUntilIdle()
}

private fun installSurfaceProducer(
    surfaceView: SurfaceView,
    producer: FrameProducer,
): SurfaceHolder.Callback {
    val callback = object : SurfaceHolder.Callback {
        override fun surfaceCreated(holder: SurfaceHolder) {
            producer.attach(holder.surface)
        }

        override fun surfaceChanged(
            holder: SurfaceHolder,
            format: Int,
            width: Int,
            height: Int,
        ) {
            producer.resize(width, height, format)
        }

        override fun surfaceDestroyed(holder: SurfaceHolder) {
            producer.detachAndWaitUntilIdle()
        }
    }
    surfaceView.holder.addCallback(callback)
    return callback
}
```

`detachAndWaitUntilIdle()` 必须保证 EGL/Vulkan、codec、camera 或远端 Producer 不再碰旧 Surface。只发一个异步 stop 消息后立即返回，仍可能与底层销毁竞态。

我们把这个注册示例装在 holder Surface 创建之前，owner 结束时移除返回的 callback，并按同一停止契约处理当前生产方。同步停止若反过来等待主线程执行一个停止任务，就会形成主线程销毁回调等工作线程、工作线程又等主线程的死锁。长期硬件释放要提早到业务生命周期中处理，销毁回调里的等待必须有界。

<!-- gracker-diagram: a245-18-holder-producer-lifecycle -->
![SurfaceHolder回调约束生产方所有权](../../assets/diagrams/ch22/a245-18-holder-producer-lifecycle.png)

图：Activity恢复和View附着是另外两个状态，Surface可用要看自己的回调；停止流程若等待主线程会形成死锁。

Android 14 起，`setSurfaceLifecycle()` 可选择随 visibility 或 attachment 管理 Surface。attachment 策略能在暂时不可见时保留 Surface，减少重建，也会延长 buffer 和 Producer 资源寿命。Media3 的 `PlayerView` 从 Android 14 起会利用 attachment 策略改善滚动/复用时机。


### TextureView 以 SurfaceTextureListener 为边界

`TextureView` 的内容要显示出来，窗口必须开启硬件加速。同一实例在同一时刻只接一个 Producer。`onSurfaceTextureDestroyed()` 的返回值决定 `SurfaceTexture` 由谁释放。

这段骨架同时管理应用创建的 `Surface`。

```kotlin
private interface TextureFrameProducer {
    fun attach(surface: Surface, width: Int, height: Int)
    fun resize(width: Int, height: Int)
    fun detachAndWaitUntilIdle()
}

private fun installTextureProducer(
    textureView: TextureView,
    textureProducer: TextureFrameProducer,
) {
    var producerSurface: Surface? = null
    textureView.surfaceTextureListener = object : TextureView.SurfaceTextureListener {
        override fun onSurfaceTextureAvailable(
            surfaceTexture: SurfaceTexture,
            width: Int,
            height: Int,
        ) {
            val target = Surface(surfaceTexture)
            producerSurface = target
            try {
                textureProducer.attach(target, width, height)
            } catch (failure: Exception) {
                try {
                    textureProducer.detachAndWaitUntilIdle()
                } finally {
                    target.release()
                    producerSurface = null
                }
                throw failure
            }
        }

        override fun onSurfaceTextureSizeChanged(
            surfaceTexture: SurfaceTexture,
            width: Int,
            height: Int,
        ) {
            textureProducer.resize(width, height)
        }

        override fun onSurfaceTextureUpdated(surfaceTexture: SurfaceTexture) = Unit

        override fun onSurfaceTextureDestroyed(surfaceTexture: SurfaceTexture): Boolean {
            textureProducer.detachAndWaitUntilIdle()
            producerSurface?.release()
            producerSurface = null
            return true
        }
    }
}
```

返回 `true` 表示由 TextureView 释放当前 SurfaceTexture；返回 `false` 表示调用方接管，后续必须自行调用 `release()`。应用通过 `Surface(surfaceTexture)` 创建的包装对象始终由应用调用 `release()`。

这个安装函数我们只在当前 TextureView 尚未可用且尚无旧 Producer 时调用一次。若绑定一个已经可用的实例，应由 owner 主动接入当前 `surfaceTexture`；仅设置 listener 不会补发过去的 available 回调。更换 listener 或手动 `setSurfaceTexture()` 前，先明确停用旧生产方并释放旧包装对象。

<!-- gracker-diagram: a245-20-texture-owned-wrapper-lifecycle -->
![TextureView与应用Surface包装的释放方](../../assets/diagrams/ch22/a245-20-texture-owned-wrapper-lifecycle.png)

图：包装Surface始终由应用释放；返回false还要自行管理SurfaceTexture的后续release。

`setSurfaceTexture(newTexture)` 会立即释放旧对象；旧对象的 destroyed 回调和新对象的 available 回调都不会被调用。新传入对象必须先从所有 OpenGL ES context 分离，当前同一实例和已 released 的对象都排除在外。移交前我们显式停止旧 Producer、释放旧 Surface 包装并记录新旧所有权。

<!-- gracker-diagram: a245-21-texture-replacement-transfer -->
![手动替换SurfaceTexture的移交](../../assets/diagrams/ch22/a245-21-texture-replacement-transfer.png)

图：setSurfaceTexture不会为旧对象发destroyed，也不会为新对象发available。

### 黑屏按对象逐项检查

两种控件黑屏时，我们先确认查的是哪条路径。SurfaceView 要找 container 和 BLAST child，TextureView 要在应用里查 `TextureLayer`，SurfaceFlinger 那边只有宿主 layer。

1. 确认相应的图层已经创建，Producer 连接的是当前 Surface，首个 buffer 已经入队。
2. 用 frame number 追这块 buffer，查 acquire fence 是否在消费者读取前发出信号。
3. 对 SurfaceView，查 layer 的可见性、crop、alpha 和 composition order。内容在宿主下方时，再查宿主有没有给它留出透明区域。
4. 对 TextureView，查窗口硬件加速、listener、RenderThread 取帧和宿主窗口提交。
5. 查 HWC 对目标 layer 的 format、dataspace 和保护属性的支持。切换模式后，重新确认 layer id、BufferQueue 和 Producer。

`SurfaceView.setSecure(true)` 用来防止画面出现在截屏或非安全显示器上，必须在宿主窗口附加到 WindowManager **之前**设置。它不是一般黑屏的修复手段，也不会把普通 buffer 变成 protected buffer。

受保护的内容要求整条显示路径都支持保护；设备、外接显示或 HWC 不满足条件时，可能拒绝显示。排查时保持 secure 开启，别为了读取受保护的内容去关它。


我们再看 `setAlpha()`，它的行为也有明确划分。Android 14 起 SurfaceView 支持任意 alpha；composition order 小于 0 时 alpha 调制 hole-punch，非负时直接作用于 Surface 内容。多个重叠的 Z-below SurfaceView 未必得到普通 View 那样的混合结果。

## 五、场景选型

拓扑和生命周期都清楚了，这一节把选型落到具体场景：相机预览、视频播放、地图与游戏、直播弹幕，最后是一张快速决策表。每个场景我们都从同一件事出发：页面要对画面做什么变换，内容落在哪一层；然后再对照前面的两条拓扑定控件。

### 相机预览

相机预览先看 `PreviewView` 用哪种实现。CameraX 1.6.2 默认用 `PERFORMANCE`，优先选 SurfaceView；`COMPATIBLE` 用 TextureView。`PERFORMANCE` 的 `STREAMING` 状态可能早于首帧可见，排查启动黑屏时还得查首个 buffer 和 present。

目标旋转与屏幕旋转不一致时，切换得由应用自己做：1.6.2 的 `ImplementationMode` 注释把旋转不一致列为回退条件，但 `shouldUseTextureView()` 里这条分支仍是 TODO。代码实际检查的是 API ≤ 24、LEGACY 相机、`SurfaceViewStretchedQuirk`、`SurfaceViewNotCroppedByParentQuirk` 和模式值。

如果两种旋转不一致，或要给预览做 View 动画，显式选 `COMPATIBLE`。直接使用 `Preview` 时，在主线程先设模式，再给 `Preview` 设置 `SurfaceProvider`。已经绑定后改模式，也要重新设置 provider：

```kotlin
previewView.implementationMode =
    PreviewView.ImplementationMode.COMPATIBLE
preview.setSurfaceProvider(previewView.surfaceProvider)
```

这条路径由宿主采样，我们要在目标设备上核对裁剪和旋转。常规预览关注功耗或延迟时，保留 `PERFORMANCE`，再确认实际使用的控件和 HWC 合成策略。

相机选型我们还要逐项考虑：

- 预览是否需要任意旋转、动画、复杂 clip 或 shader；
- 画面分析是否另走 `ImageAnalysis`，preview Surface 只留给预览；
- sensor timestamp 到 present 的延迟目标；
- protected camera、HDR、10-bit 与 color space；
- 前后台和 session 重建期间的首 buffer。

### 视频播放

视频播放我们先看 Media3 `PlayerView`：它的 `surface_type` 默认是 `surface_view`，官方也建议常规视频优先 SurfaceView，理由包括多设备上的功耗、帧时序、HDR、secure output 和 Android TV 全分辨率。所以常规视频页就从默认值起步。

页面需要 TextureView 语义时才改这段 XML：

```xml
<androidx.media3.ui.PlayerView
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/player_view"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    app:surface_type="texture_view" />
```

先看内容是否要求安全输出。需要安全输出的 DRM 视频用支持保护路径的 SurfaceView；黑屏了就沿着这条保护链查，切到 TextureView 解决不了这个问题。Android 13 起 TextureView 对 HDR 的支持仍有限。普通视频改用 TextureView 后，要重新验证色彩、功耗和宿主 GPU 开销。

如果贴纸只是普通 View 或 Compose 覆盖层，默认的 SurfaceView 就能让宿主 UI 盖在视频上。只有贴纸必须与视频像素一起经过 shader、mask 或统一纹理变换，且内容允许采样时，再考虑 TextureView 或 GL 视频路径。


### 地图与游戏

地图页先看 SDK：输出方式由具体版本和配置决定，“地图”这个标签本身说明不了输出方式，我们要去查它实际提供什么。若 SDK 能提供 SurfaceView 和 TextureView 两种模式，按变换、层级、功耗与设备兼容性基准选择。

`GLSurfaceView` 建立在 SurfaceView 上；Vulkan 引擎则通常从 Java `Surface` 得到 `ANativeWindow`，再创建 `VkSurfaceKHR` 和 swapchain。这个 Surface 可以来自 Activity 主窗口，也可以来自 SurfaceView 暴露的 Surface。

下面这段原生代码展示的是 Vulkan WSI 的对象关系：

```cpp
VkResult createAndroidSurface(
    JNIEnv* env, jobject javaSurface, VkInstance instance,
    VkSurfaceKHR* outSurface) {
    *outSurface = VK_NULL_HANDLE;
    ANativeWindow* window = ANativeWindow_fromSurface(env, javaSurface);
    if (window == nullptr) {
        return VK_ERROR_SURFACE_LOST_KHR;
    }

    VkAndroidSurfaceCreateInfoKHR createInfo{
        VK_STRUCTURE_TYPE_ANDROID_SURFACE_CREATE_INFO_KHR
    };
    createInfo.window = window;
    VkResult result =
        vkCreateAndroidSurfaceKHR(instance, &createInfo, nullptr, outSurface);
    ANativeWindow_release(window);
    return result;
}
```

`vkCreateAndroidSurfaceKHR` 使用 `ANativeWindow`；SurfaceControl 负责 layer tree 与 transaction。引擎还要管理 swapchain 重建、预旋转（pre-rotation）、semaphore/fence 和帧节奏控制（Frame Pacing）。`vkAcquireNextImageKHR` 和 `vkQueuePresentKHR` 的阻塞行为，我们都不拿来同步无关的 CPU 工作。

上例要求有效的 `instance`、已启用的 Android Surface 扩展及非空 `outSurface`，返回的 `VkResult` 由调用方检查。NDK 转换取得一份 window 引用，Vulkan 创建成功会再持有一份，`vkDestroySurfaceKHR()` 才释放后者，所以创建调用后释放本地引用是正确的。

创建成功只是开始：VkSurface 仍要由 owner 在 swapchain 停用、相关使用结束后销毁。引用存活只说明 Vulkan 侧还握着它，SurfaceHolder 底层内容目标未必仍然可用；同一 window 同一时刻也只接一个 EGLSurface 或 VkSurface。

<!-- gracker-diagram: a245-25-vulkan-native-window-ownership -->
![Vulkan与ANativeWindow引用计数](../../assets/diagrams/ch22/a245-25-vulkan-native-window-ownership.png)

图：创建调用后释放本地引用合法。空window和创建失败分别处理；持有引用时底层Surface也未必一直可用。

Unity、Unreal 或自研引擎的内部 Surface 拓扑会随版本、渲染后端和嵌入方式变化。用这类引擎时，是否获得独立 layer、是否多一次采样，我们必须从实际 layer tree 和队列确认。

### 直播与弹幕

常见方案有三类：

| 方案 | 优点 | 约束 |
| --- | --- | --- |
| SurfaceView 视频 + 宿主 View/Compose 弹幕 | 视频可独立评估 HWC；弹幕开发简单 | 两路出帧节奏独立，字幕时间要靠 media clock 对齐 |
| TextureView 视频 + 宿主弹幕 | 视频可按 View 语义变换 | 视频仍经宿主 GPU，弹幕与视频未自动成为同一纹理 pass |
| 视频和弹幕统一进 GL/Vulkan | shader、mask、滤镜和时钟更可控 | GPU、内存带宽、颜色/HDR 与资源生命周期由应用负责 |

如果我们的需求只是让弹幕盖在视频上，留在默认的 Z-below SurfaceView 上就可以：它允许宿主 UI 覆盖。需要复杂交叉透明，或者要把两者一起做后处理时，再评估统一 GPU 路径。


### 快速决策表

我们把前面的判断压成一张表，按需求查优先候选和切换条件。

| 需求 | 优先候选 | 切换条件 |
| --- | --- | --- |
| 常规 Media3 视频 | SurfaceView | 必须使用普通 View 级纹理变换或统一 shader |
| CameraX 常规预览 | `PERFORMANCE` | CameraX 回退条件或明确需要 `COMPATIBLE` |
| DRM/secure/HDR 视频 | SurfaceView | 目标设备与内容链另有受支持方案 |
| 任意 rotation/scale/alpha/clip | TextureView | SurfaceControl API 已覆盖视觉需求且实测更合适 |
| 大尺寸高帧率外部内容 | SurfaceView | 业务必须由宿主采样，或实测其他路径更合适；仅凭持续走 CLIENT 不能判断换用 TextureView 会更快 |
| 小尺寸低帧率动效纹理 | TextureView | GPU/带宽或宿主 frame deadline 不满足 |
| 游戏全屏 | 主窗口 Surface 或 SurfaceView | 嵌入 UI、层级和引擎架构要求改变 |
| 同像素 pass 的滤镜/贴纸 | TextureView 或统一 GL/Vulkan | 普通 overlay 已能满足 |

## 六、Perfetto 中怎样证明路径

路径到底走没走对，最后要在 Perfetto 里证明。这一节我们先列采集项，再按 SurfaceView 和 TextureView 各自的对象表去认轨迹，最后给出从异常 present 反向查的顺序和几类常见等待的位置。

### 采集项

先确认设备和当前构建能采到哪些数据：

- 应用的 `gfx` / `view` atrace 与 `sched`；
- SurfaceFlinger 的 transaction 和 layer trace；Android 12 起可再采集 FrameTimeline；
- fence/sync 与可用的 GPU 数据源；
- Camera、codec、Binder 或厂商轨迹，按场景添加；
- 支持时采集 HWC composition type 或 Winscope layer 信息。

FrameTimeline 里的 DisplayFrame 对应一次显示合成，可以关联多个 SurfaceFrame。后者既可能来自带 buffer 的更新，也可能只对应图层状态变化。同一个 token 下有多条记录时，先用 `layer_name` 区分宿主窗口和内容层。

Perfetto 文档把 SurfaceView 列为 FrameTimeline 尚不支持的场景；`SurfaceFrame::trace()` 在 SurfaceFrame 或 DisplayFrame 的 token 无效时会直接返回。宿主有记录、视频层没有记录时，视频是否丢帧，我们还得查独立的 BLAST child、Producer 队列和 fence。

`BufferTX - <layer 名>` 是 SurfaceFlinger 按层记录的待处理 buffer 计数。收到 buffer 时计数增加，latch 或丢弃时都可能减少。看到计数下降，我们先对照该层的 frame number 和 latch，再查目标 display 的 present。哪一帧上了屏，答案在这组对照里；计数本身只说明待处理的 buffer 多了还是少了。

### SurfaceView 的对象表

SurfaceView 路径下，我们按下表认对象：

| 对象 | 主要字段 | 目的 |
| --- | --- | --- |
| 宿主应用窗口 | layer id/name、host BLAST、FrameTimeline token | 观察控制层与 hole-punch |
| SurfaceView container | parent、position、crop、composition order | 观察几何和层级 |
| SurfaceView BLAST child | buffer size、frame number、dataspace、composition type | 观察主体内容 |
| background / embedded child | parent、visible region、type | 避免把辅助层当内容 |
| Producer | connect/dequeue/queue、completion fence | 判断内容生成和反压 |

layer 名称可能包含 SurfaceView tag、窗口短名与 SurfaceFlinger 序号。我们用 parent-child 关系、buffer 属性和 Producer connection 一起确认身份，只靠硬编码正则容易认错对象。


### TextureView 的对象表

TextureView 路径下，我们按时间点认对象：

| 对象 | 主要时间点 | 目的 |
| --- | --- | --- |
| 外部 Producer | dequeue、fill、queue、completion fence | 输入是否按时 |
| SurfaceTexture queue | frame available、acquire latest、release slot | 第一套队列是否反压 |
| TextureView/TextureLayer | listener、invalidate、applyUpdate | UI 是否提交更新 |
| RenderThread | pending layer apply、image import、GPU sample | 宿主帧采到哪块输入 |
| Host BLAST | host queue、BufferTX 计数、latch | 宿主是否按时提交 |
| DisplayFrame / HWC | 对照显示周期、整屏合成策略、present fence 与各层 release fence | 区分画面呈现和旧 buffer 释放 |

SurfaceFlinger layer tree 中找不到独立 TextureView buffer layer 属于预期结果。第一套队列我们得从应用、Producer、SurfaceTexture callback 或业务 trace 回溯。


### 从异常 present 反向查

我们按下面的顺序从异常 present 反向查：

1. 按用户看到异常的时刻找对应的 display present。有 FrameTimeline 记录时，关联到 DisplayFrame；没有记录时，从 SurfaceFlinger 的合成和 present fence 往回查；
2. 列出该轮可见 layer 和每层采用的新/旧 buffer；
3. 记录 DEVICE/CLIENT composition 与 client target；
4. SurfaceView 路径继续检查 container 几何、host hole-punch 和 BLAST child；
5. TextureView 路径展开宿主 buffer，检查外部 queue → callback → RT acquire → host queue；
6. 给每个 acquire、release、present fence 标明归属方；
7. 回到最早偏离业务 deadline 的 Producer 或同步环节。

从最长 CPU slice 开始容易把结果当成原因。比如宿主主线程很空，SurfaceView Producer 仍可能迟到；Producer queue 很早，TextureView 也可能错过宿主 acquire。


### HWC overlay 的判定依据

名为 “layer type: overlay” 的标记在不同设备与 trace 配置之间并不统一，我们判定时靠下面这些材料：

- layer trace / Winscope 中目标 layer 的 composition type；
- SurfaceFlinger dump 中 DEVICE/CLIENT 结果；
- RenderEngine client target 是否出现、面积和 GPU 时间；
- HWC validate changes、display requests 与 vendor Composer 轨迹；
- 变化前后相同 layer 属性和整屏 layer 集合。

目标 SurfaceView child 走 DEVICE，我们只把它当作当前 display frame 的 HWC 合成策略接受了它；固定使用哪个硬件 plane、后续帧或另一台设备是否同样走 DEVICE，都要另行取证。

### 四类常见等待

等待通常落在下面这些位置，每个都有常见的上游：

| 等待位置 | 队列/对象 | 常见上游 |
| --- | --- | --- |
| SurfaceView Producer dequeue/swap | 独立内容队列 | child release fence、slot、display 反压 |
| TextureView Producer dequeue/swap | SurfaceTexture 队列 | HWUI 消费慢、输入 slot release |
| TextureView RenderThread acquire | SurfaceTexture 输入 | Producer completion、import/ownership |
| 宿主 RenderThread dequeue | 应用窗口 BLAST | host release fence、缓冲堆积（buffer stuffing）、display 反压 |

排查 `dequeueBuffer()` 慢时，我们先分开看两个时间点：Producer 什么时候拿到 slot，什么时候能覆盖旧内容。普通 BufferQueue 里，Consumer 归还 slot 时可以带上一条尚未发信号的 release fence，所以 Producer 可能已经拿到 slot，却还要等这条 fence 才能写这块 buffer。把队列名、layer、slot、frame number 和 fence 归属方对上，才能区分等空槽和等上一次读取结束。

## 七、常见陷阱

这一节我们把容易踩的几类坑放在一起：TextureView 与 SurfaceView 的动画和半透明、多 SurfaceView 的 plane 资源、secure/HDR 与颜色，以及 Compose 包装。

### TextureView 动画

对 TextureView 做 scale、rotation、alpha 或 clip 时，外部内容能够按普通 View 语义参与宿主绘制。代价可能包括更大的采样区域、非整数过滤、blend、离屏或更高宿主 GPU 带宽。

`TextureView.setTransform()` 只变换纹理内容，不改变 View 的大小和位置。比如把纹理缩小后，内容可能盖不满 View。TextureView 默认按不透明处理，这时要调用 `setOpaque(false)`。

调用 `animate()` 并不会固定增加一个渲染步骤；该动画怎样改变 draw、clip 和图形层缓存，我们要从 RenderThread 和 GPU 捕获的结果确认。动画期间还应检查 Producer 帧率与宿主刷新率是否不同。

### SurfaceView 动画和半透明

Android 7.0 起，SurfaceView 位置与 View 渲染已经同步；现代设备上出现错位，旧版本的异步位置伪影解释不了全部问题，我们要检查 host frame number、container transaction、hole-punch 和内容 buffer。

Android 14 起可以设置任意 alpha。Android 16（API 36）起，`setCompositionOrder()` 用整数控制层级：负值在宿主窗口下方，非负值在上方。多个 SurfaceView 中，值越大越靠上；值相同的相对顺序没有定义。

Android 17 源码把 `setZOrderMediaOverlay()` 和 `setZOrderOnTop()` 标为 `@Deprecated`，建议迁移到 `setCompositionOrder()`。兼容 API 36 以下的设备时，旧接口会互相覆盖，通常要在宿主窗口附加到 WindowManager 前设置。Android 11 起，目标 SDK 为 30 或更高的应用可以在 Surface 创建后动态调用 `setZOrderOnTop()`。

`AndroidView` 默认不按自身布局范围裁剪，包装 SurfaceView 时按需设置 `clipToOutline`。Android 17 新增的 `setBlurRegions()` 使用相对 View 范围的坐标，尺寸变化后要更新区域。每次调用都会替换原有区域，传 `null` 或空集合可以清除模糊。


### 多 SurfaceView 与 plane 资源

多独立 layer 会增加 HWC 选择空间，也会竞争有限 plane、scaler、bandwidth 和颜色处理资源。有没有退化，我们看 DEVICE/CLIENT 变化、client target、GPU/power 和 vendor HWC 输出；SurfaceView 数量本身说明不了什么。

### secure、HDR 与颜色

这一类问题我们按下面几条核对：

- secure SurfaceControl 与 protected buffer 解决不同层级的问题，必须满足完整保护链；
- dataspace、buffer format、HDR metadata、desired HDR headroom 与 display mode 共同影响结果；
- TextureView 经宿主 HWUI 后，颜色处理还受宿主 window 与 Skia backend 约束；
- API 35 起，`SurfaceView.setDesiredHdrHeadroom()` 指定 HDR 与 SDR 白点亮度的期望比值，独立于 Window 的颜色模式和 HDR headroom 设置。传 `0` 恢复自动选择；其他值须在 1 到 10000 之间。实际比值受面板、环境和位深限制；
- 黑屏、偏色或亮度跳变都要按目标 buffer 和 display present 查证。

### Compose 中包装 SurfaceView/TextureView

`AndroidView.factory` 对每个 View 实例调用一次，随后执行 `update`；后续重组可以再次执行 `update`。`update` 内读取的 Compose 快照状态也会被观察，其变化会安排新的更新。无论是哪种触发方式，重组都不会自动重建 Surface。危险操作包括：

- 在 `update` 中重复切换 Player surface；
- 每次重组注册新的 `SurfaceHolder.Callback` 或 listener；
- 状态 setter 无条件触发 View `requestLayout()`；
- Lazy 列表项没有 `onReset`/`onRelease`，旧 Producer 继续输出；
- 节点离开组合后只释放 View，未停止 codec/camera/EGL/Vulkan。

这段 Compose 宿主里，我们把 listener 安装、复用后的重新绑定和资源释放放在明确位置。`CameraPreviewProducer` 是业务接口，其中 `bindIfSurfaceValid()` 必须幂等：启用本次绑定，且只在 holder 已有有效 Surface、尚未绑定时连接。`detachAndWaitUntilIdle()` 还必须把该绑定标为停用，保证保留的 callback 在下一次 bind 前不会因迟到事件自行重新启动 Producer。

```kotlin
interface CameraPreviewProducer {
    val surfaceCallback: SurfaceHolder.Callback

    fun bindIfSurfaceValid(holder: SurfaceHolder)
    fun detachAndWaitUntilIdle()
}

private class ProducerIdentityKey(private val owner: Any) {
    override fun equals(other: Any?): Boolean =
        other is ProducerIdentityKey && other.owner === owner
    override fun hashCode(): Int = System.identityHashCode(owner)
}

@Composable
fun CameraSurfaceHost(
    producer: CameraPreviewProducer,
    modifier: Modifier = Modifier,
) {
    key(ProducerIdentityKey(producer)) {
        AndroidView(
            modifier = modifier,
            factory = { context ->
                SurfaceView(context).also { view ->
                    view.holder.addCallback(producer.surfaceCallback)
                }
            },
            update = { view ->
                producer.bindIfSurfaceValid(view.holder)
            },
            onReset = {
                producer.detachAndWaitUntilIdle()
            },
            onRelease = { view ->
                view.holder.removeCallback(producer.surfaceCallback)
                producer.detachAndWaitUntilIdle()
            },
        )
    }
}
```

`onReset` 先解除旧绑定；同一 View 再次启用时，后续 `update` 会检查当前 holder 并重新连接。Compose 也允许 View 在 reset 后暂时处于未启用状态，此时不会立即调用 `update`，所以 reset 阶段就要停住输出。

<!-- gracker-diagram: a245-32-compose-view-binding-lifecycle -->
![Compose复用时的生产方门控](../../assets/diagrams/ch22/a245-32-compose-view-binding-lifecycle.png)

图：reset后可能暂时没有update；业务停用门控必须覆盖迟到回调，避免复用中的旧Producer重启。

`key(ProducerIdentityKey(producer))` 使 Producer 身份变化时旧 View 退出组合，避免回调仍指向旧对象。业务实现还要保证 `detachAndWaitUntilIdle()` 幂等。`producer` 由上层持有时，整个 Producer 的终止释放应由上层所有者负责；这里仅解除当前 Surface。

Compose 的 `key` 默认按 equality 比较，直接传 producer 不保证引用身份变化就换掉 View；上例显式用 `===` 做身份键。此接口的停用门控、串行切换与幂等停止仍由业务实现提供；我们把它当作 Surface 层的包装，完整的相机 session 管理在它之外。


用 Compose 做播放器时，我们优先用 `media3-ui-compose` 的 `PlayerSurface` 或 `ContentFrame`。Media3 1.11.1 中两者都标有 `@UnstableApi`。`ContentFrame` 内部使用 `PlayerSurface`，后者默认创建 SurfaceView，也能改用 TextureView。切换播放器时，`PlayerSurface` 会检查新旧 Player 是否各自支持 `COMMAND_SET_VIDEO_SURFACE`，再决定能否清除旧关联、绑定新输出。

如果用 `AndroidView` 包装 `PlayerView`，遇到视频拉伸、裁剪或画面越界，先查系统版本和实际的 Surface 类型。Media3 1.11.1 的 `PlayerView.setEnableComposeSurfaceSyncWorkaround()` 标有 `@UnstableApi`，只在 API 34 的 SurfaceView 路径上起作用。它会影响 XML View 的共享元素转场，默认关闭。`PlayerSurface` 在 API 34 的 SurfaceView 路径上已有自己的同步处理，所以这里我们直接用它，外面再套一层 `PlayerView` 是多余的。

自管渲染时，Compose Foundation 1.12.0 的 `AndroidExternalSurface` 用 SurfaceView 提供独立图层，`AndroidEmbeddedExternalSurface` 用 TextureView 把内容交给宿主 GPU 合成。两者都通过 `onSurface`、`onChanged` 与 `onDestroyed` 通知应用，收到 `onDestroyed` 就要停止访问旧 Surface。这两个组件限制了对底层 View 的访问；Player 跟踪 Surface 创建、尺寸变化所需的 View 接口，和它们提供的回调是两套东西。


## 八、Android 12—17 演进

| 平台 | SurfaceView | TextureView / HWUI |
| --- | --- | --- |
| Android 12 / API 31 | 已使用 BLAST、container/child 与 host frame transaction 合并 | `DeferredLayerUpdater` 已用 AHardwareBuffer/SkImage 消费输入 |
| Android 13 / API 33 | 主 BLAST 结构延续；公开 Transaction buffer 与 committed listener | HWUI 增加 HDR metadata 处理 |
| Android 14 / API 34 | 任意 alpha、`setSurfaceLifecycle()` | listener→TextureLayer→host window 主结构延续 |
| Android 15 / API 35 | `setDesiredHdrHeadroom()` | frame-rate 请求桥接受平台 flag 与系统策略约束 |
| Android 16 / API 36 | `setCompositionOrder()` | 应用内 Consumer 与宿主再提交路径延续 |
| Android 17 / API 37 | `setBlurRegions()`；当前 container + BLAST + background 锚点 | 当前 `DeferredLayerUpdater` 继续处理 crop、transform、dataspace、HDR 与槽位图像缓存 |

我们用版本表确认某项 API 从何时可用；表里未列出的结构变化仍可能有厂商 backport。定位设备差异时，还要记录 build fingerprint、vendor graphics stack、codec/camera 和应用库版本。

## 九、检查与基准清单

### 架构

- [ ] 已确认外部 buffer 的 Producer 和 Consumer；
- [ ] 已确认主体像素最终进入独立 layer 或宿主应用窗口；
- [ ] SurfaceView container 与 BLAST child 分开记录；
- [ ] TextureLayer 与 SurfaceFlinger layer 没有混称；
- [ ] HWC 合成机会没有写成硬件叠加保证。

### 生命周期

- [ ] SurfaceHolder 或 SurfaceTexture callback 划定 Producer 有效期；
- [ ] 销毁回调返回前，工作线程不再访问旧目标；
- [ ] 应用创建的 `Surface`、接管的 `SurfaceTexture` 有明确 release 方；
- [ ] 模式切换后重新建立 layer、queue 和 Producer 身份；
- [ ] secure/HDR 失败不会用破坏安全或色彩语义的回退掩盖。

### 性能

- [ ] 延迟起点、终点和目标分位数已定义；
- [ ] 两套队列的 slot、fence 和反压分别记录；
- [ ] 记录 DEVICE/CLIENT、client target 和 display mode；
- [ ] 功耗测试固定亮度、内容、音频、网络与温度；
- [ ] 内存结论包含 format、stride、slot、usage 和设备；
- [ ] 没有引用脱离设备条件的“Android 17 典型值”。

### Perfetto

- [ ] 从异常 present 反向追输入，有 DisplayFrame 时按 token 和图层名关联；
- [ ] 已把 BufferTX 计数关联到具体 layer，并用帧号核对 latch 和丢弃；
- [ ] 每个 fence 都标明 acquire/release/present 和归属方；
- [ ] SurfaceView 不只看宿主 FrameTimeline；
- [ ] TextureView 不在 SurfaceFlinger layer tree 里寻找输入 slot；
- [ ] HWC overlay 结论有 composition type 与 client target 支撑。

## 全文小结

SurfaceView 把内容保留在独立 BLAST child，使 Producer 与宿主窗口各自按自己的出帧节奏工作，也让 HWC 能单独评估这块内容。它有机会降低大面积视频、相机和游戏内容的宿主 GPU 采样与功耗，同时增加 Surface 生命周期、几何、hole-punch、独立 fence 和跨 layer 同步工作。

TextureView 把外部 BufferQueue 交给应用内 HWUI。它能够使用普通 View 的变换、裁剪、alpha 和兄弟节点混合；代价是输入必须赶上宿主帧，并由 RenderThread 采样进宿主应用窗口。到了 SurfaceFlinger 那里，这块区域已是宿主像素的一部分，拆不出独立视频 overlay。

选型时我们先确定视觉和安全约束，再在目标设备上测延迟、功耗、内存和 HWC 合成策略。Perfetto 分析从目标 present 反向查：SurfaceView 要区分宿主、container 与 BLAST child，TextureView 要区分外部队列、宿主 acquire 与 host BLAST。控件名称只能指出候选路径，trace 和源码才决定结论。


## 相关章节

- [Hardware Bitmap 与 RenderNode](09-image-bitmap-rendernode.md)
- [Adaptive Refresh Rate 实战](13-adaptive-refresh-rate.md)
- [Compose ↔ View 互操作性能实战](06-compose-view-interop.md)
- [Media3 视频渲染管线性能实战](17-media3-video-rendering.md)

## 参考资料

- [Android `SurfaceView` reference](https://developer.android.com/reference/android/view/SurfaceView)
- [Android `TextureView` reference](https://developer.android.com/reference/android/view/TextureView)
- [Android `SurfaceHolder.Callback` reference](https://developer.android.com/reference/android/view/SurfaceHolder.Callback)
- [Android `SurfaceTexture` reference](https://developer.android.com/reference/android/graphics/SurfaceTexture)
- [Android `SurfaceControl.Transaction` reference](https://developer.android.com/reference/android/view/SurfaceControl.Transaction)
- [Android `SurfaceSyncGroup` reference](https://developer.android.com/reference/android/window/SurfaceSyncGroup)
- [CameraX PreviewView implementation mode](https://developer.android.com/reference/androidx/camera/view/PreviewView.ImplementationMode)
- [CameraX preview](https://developer.android.com/media/camera/camerax/preview)
- [Media3 surface types](https://developer.android.com/media/media3/ui/surface)
- [Media3 `PlayerView`](https://developer.android.com/reference/androidx/media3/ui/PlayerView)
- [Compose BOM Maven metadata](https://dl.google.com/dl/android/maven2/androidx/compose/compose-bom/maven-metadata.xml)
- [Compose Foundation 1.12.0 `AndroidExternalSurface` source](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/androidMain/kotlin/androidx/compose/foundation/AndroidExternalSurface.android.kt)
- [Compose UI 1.12.0 `AndroidView` source](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/viewinterop/AndroidView.android.kt)
- [Compose `AndroidView`](https://developer.android.com/reference/kotlin/androidx/compose/ui/viewinterop/AndroidView.composable)
- [Compose `AndroidExternalSurface`](https://developer.android.com/reference/kotlin/androidx/compose/foundation/AndroidExternalSurface.composable)
- [Compose `AndroidEmbeddedExternalSurface`](https://developer.android.com/reference/kotlin/androidx/compose/foundation/AndroidEmbeddedExternalSurface.composable)
- [Vulkan on Android](https://developer.android.com/codelabs/beginning-vulkan-on-android)
- [Android game native/Vulkan engine support](https://developer.android.com/games/develop/vulkan/native-engine-support)
- [BufferQueue and gralloc](https://source.android.com/docs/core/graphics/arch-bq-gralloc)
- [HWC composition operations](https://source.android.com/docs/core/graphics/implement-hwc#display_comp_ops)
- [AutoSingleLayer unsignaled buffer latch](https://source.android.com/docs/core/graphics/unsignaled-buffer-latch)
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android 17 `SurfaceView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java)
- [Android 17 `TextureView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/TextureView.java)
- [Android 17 `TextureLayer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/TextureLayer.java)
- [Android 17 `DeferredLayerUpdater.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/DeferredLayerUpdater.cpp)
- [Android 17 `DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)
- [Android 17 `BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)
- [Android 17 `SurfaceControl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceControl.java)
- [Android 17 `SurfaceSyncGroup.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/SurfaceSyncGroup.java)
- [Android 17 SurfaceFlinger FrontEnd](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/)
- [Android 17 `HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp)
- [Android 17 `Layer.h`：BufferTX 计数含义](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.h#556)
- [Android 17 `Layer.cpp`：丢弃和采纳 buffer](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp)
- [Android 17 `FrameTimeline.cpp`：SurfaceFrame 的 trace 条件](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#1277)
- [Android 17 `IGraphicBufferProducer.h`：dequeue 返回的 fence](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferProducer.h#233)
- [Android 17 `BufferQueueConsumer.cpp`：归还 slot 和 release fence](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp#561)
- [Android 同步框架：acquire、release 与 present fence](https://source.android.com/docs/core/graphics/sync)
- [Android 17 kernel `sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)
- [Android 17 kernel `dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)

- [CameraX 1.6.2 发布源码包：PreviewView 实际回退分支](https://dl.google.com/android/maven2/androidx/camera/camera-view/1.6.2/camera-view-1.6.2-sources.jar)
- [CameraX 1.6.2 `Preview.setSurfaceProvider()`](https://dl.google.com/android/maven2/androidx/camera/camera-core/1.6.2/camera-core-1.6.2-sources.jar)
- [Media3 UI 1.11.1：PlayerView 的 API 34 兼容处理](https://dl.google.com/android/maven2/androidx/media3/media3-ui/1.11.1/media3-ui-1.11.1-sources.jar)
- [Media3 UI Compose 1.11.1：PlayerSurface 与 ContentFrame](https://dl.google.com/android/maven2/androidx/media3/media3-ui-compose/1.11.1/media3-ui-compose-1.11.1-sources.jar)
- [BOM 2026.08.00 POM](https://dl.google.com/android/maven2/androidx/compose/compose-bom/2026.08.00/compose-bom-2026.08.00.pom)
- [Image.Plane：rowStride 字节单位](https://developer.android.com/reference/android/media/Image.Plane)
- [Vulkan：Android Surface 引用计数和独占连接](https://docs.vulkan.org/refpages/latest/refpages/source/vkCreateAndroidSurfaceKHR.html)
- [NDK：ANativeWindow_fromSurface 本地引用](https://developer.android.com/ndk/reference/group/native-activity)
