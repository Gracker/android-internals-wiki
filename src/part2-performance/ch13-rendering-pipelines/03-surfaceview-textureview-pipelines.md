---
title: SurfaceView 与 TextureView 渲染管线
section: '13.3'
chapter: '13.3'
applicable_versions: Android 1.0 (API 1) - Android 17 (API 37)
last_verified: '2026-12-16'
last_source_verified_at: '2026-12-16'
last_rework_at: '2026-12-16'
last_idle_audit_at: '2026-10-18'
last_verified_against: AOSP android-17.0.0_r1 SurfaceView.java / TextureView.java / DeferredLayerUpdater.cpp / DrawFrameTask.cpp / SurfaceTexture native consumers / BLASTBufferQueue.cpp / BufferQueueCore.cpp / HWComposer.cpp / FrameTimeline.cpp + Android SurfaceView/TextureView/ADB docs + Perfetto FrameTimeline
verification_scope_note: 2026-12-16 对照 Android 17 r1 源码、公开 API 文档和 Perfetto 示例，核对了两类 View 的生命周期、层级与帧绑定、HWUI 取帧、两条输入归还路径、宿主背压和 FrameTimeline 分类；对照 Android 12—17 的 r1 实现与 API 34—37 的 SurfaceView 差异表。2026-10-24 的全文核验涵盖 SurfaceView/TextureView、Consumer 取帧、输入释放、HWUI 同步、BufferQueue 扩展、BLAST、FrontEnd 和 HWC 契约，另核对了 Android 12—17 的目标文件及 API 34—37 的引入版本。两段 Kotlin 回调骨架补齐外层函数后通过本地 API 37 桩库编译。示意图不表达实测时长，未做 Android 设备或 SDK 运行时验证。
confidence: high
sources:
- type: internal-reference
  path: rendering_pipelines/S03_surfaceview_type.md
  role: SurfaceView 双生产线、三层对象、几何同步、HWC 与 Perfetto 证据链
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java
  role: hole-punch、container/BLAST/background、生命周期、几何、composition order 与 blur
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
  role: buffer acquire、buffer transaction、frame merge 与 release
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueCore.cpp
  role: slot 状态、buffer 数量与队列配置
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp
  role: dequeue、queue、async 与 backpressure
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/
  role: RequestedLayerState、snapshot、hierarchy 与 readiness
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
  role: composition strategy、present 与 release fences
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c
  role: dma-fence 的 sync_file fd 接口
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c
  role: fence signal、callback 与 wait
- type: official
  path: https://developer.android.com/reference/android/view/SurfaceView
  role: SurfaceView 公开 API 与版本语义
- type: official
  path: https://developer.android.com/reference/android/view/SurfaceHolder.Callback
  role: Surface 有效期与回调责任
- type: official
  path: https://source.android.com/docs/core/graphics/architecture
  role: BufferQueue、SurfaceFlinger、HWC 与 protected overlay 架构
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
  role: SurfaceView 的 FrameTimeline 支持边界
- type: internal-reference
  path: rendering_pipelines/S04_textureview_type.md
  role: TextureView 双队列、宿主采样、生命周期、版本边界与 Perfetto 证据链
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java
  role: hardware acceleration、listener、lifecycle、draw/applyUpdate、visibility 与 frame-rate bridge
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/SurfaceTexture.java
  role: Producer/Consumer、回调、释放与应用自管的 OpenGL ES 纹理
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/TextureLayer.java
  role: native updater、pushLayerUpdate 与 SurfaceTexture 绑定
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/DeferredLayerUpdater.cpp
  role: latest buffer、AHardwareBuffer/SkImage、GL/Vulkan fence、crop、transform、dataspace 与 HDR
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
  role: pending layer updates 与 RenderThread 帧同步
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/nativedisplay/surfacetexture/surface_texture.cpp
  role: ASurfaceTexture_dequeueBuffer 取帧循环与停止条件
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/nativedisplay/surfacetexture/ImageConsumer.cpp
  role: 输入 acquire fence、outQueueEmpty 与旧 buffer release
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/nativedisplay/surfacetexture/LegacyImageConsumer.cpp
  role: 旧消费实现中的 acquire fence 与取帧停止保护
- type: official
  path: https://developer.android.com/tools/adb#shellcommands
  role: 主机与设备端 shell 的引用边界、远端命令和文件拉取
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp
  role: 输入队列 dequeue、queue、slot 与背压
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp
  role: 输入队列 acquire、release 与 slot 状态
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
  role: 宿主窗口 buffer transaction、acquire 与 release
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/
  role: 宿主 layer state、snapshot 与 transaction readiness
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
  role: 宿主 layer 的 composition strategy、present 与 release fences
- type: official
  path: https://developer.android.com/reference/android/view/TextureView
  role: TextureView 公开 API、硬件加速与生命周期语义
- type: official
  path: https://developer.android.com/reference/android/graphics/SurfaceTexture
  role: SurfaceTexture 公开队列、时间戳、变换与所有权语义
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
  role: 宿主 SurfaceFrame、DisplayFrame 与 jank 字段
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
  role: SurfaceFrame 的 Buffer Stuffing 标记、完成时间与显示时间
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/JankInfo.h
  role: BufferStuffing 与 SurfaceFlingerStuffing 的区别
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferItemConsumer.cpp
  role: 归还 GraphicBuffer 时按 slot 处理 release fence
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/ConsumerBase.cpp
  role: 旧 slot 的 release 依赖与 BufferQueue 归还参数
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/BufferQueueCore.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/BufferSlot.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativedisplay/surfacetexture/SurfaceTexture.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativedisplay/surfacetexture/LegacySurfaceTexture.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Output.cpp
- type: official
  path: https://developer.android.com/sdk/api_diff/34/changes/android.view.SurfaceView
- type: official
  path: https://developer.android.com/sdk/api_diff/35/changes/android.view.SurfaceView
- type: official
  path: https://developer.android.com/sdk/api_diff/36/changes/android.view.SurfaceView
- type: official
  path: https://developer.android.com/sdk/api_diff/37/changes/android.view.SurfaceView
- type: aosp
  path: https://android.googlesource.com/platform/prebuilts/sdk/+/android-17.0.0_r1/current/public/data/api-versions.xml
  role: SurfaceView、TextureView 与 SurfaceTexture 的历史 API 级别及旧 Z-order 的弃用标记
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Build.java
  role: 区分 CUR_DEVELOPMENT 占位值与已发布平台版本
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
  role: 宿主事务的立即应用与合并条件、traversal 调度
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/view/SurfaceCallbackHelper.java
  role: 重绘回调的完成条件
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java
  role: Surface 包装对象与 SurfaceTexture 的引用关系
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/Surface.cpp
  role: dequeue 返回的 fence fd 与旧接口内的等待
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaRecordingCanvas.cpp
  role: DisplayList 记录 LayerDrawable
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/LayerDrawable.cpp
  role: 绘制时取得 layer 的当前 image
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.h
  role: 主分类字段与备用分类字段的选择
- type: official
  path: https://source.android.com/docs/core/graphics/arch-st
  role: 受保护的 GLES 上下文与设备扩展要求
- type: official
  path: https://developer.android.com/reference/android/view/TextureView.SurfaceTextureListener
  role: 销毁回调的返回值与释放责任
tags:
  - surfaceview
  - blast
  - surfaceflinger
  - hwc
  - direct-producer
  - 独立Layer
  - overlay
  - 渲染路径
related_chapters:
- '2.1'
- '2.9'
- '2.8'
- '2.7'
- '13.1'
- '13.4'
- '13.5'
- '13.2'
status: finalized
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch13-rendering-pipelines/06-surfaceview.md
- src/part2-performance/ch13-rendering-pipelines/07-textureview.md
---

# SurfaceView 与 TextureView 渲染管线

视频还在播，控制条却卡住了。为什么同一页面上的两块内容可以各走各的节奏？先看视频像素最后写进了哪个 buffer。SurfaceView 的内容有独立的 Surface 和 SurfaceFlinger（SF）图层；TextureView 的输入由宿主窗口的 HWUI 取出，再由 GPU 采样，和控制条一起画进窗口 buffer。前者要对齐内容和宿主几何，后者要看输入能否赶上宿主绘制。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。SurfaceView 从 API 1 起可用，SurfaceTexture 从 API 11 起可用，TextureView 和 `Surface(SurfaceTexture)` 则从 API 14 起可用。下文的 BLAST 和 HWUI 实现以 Android 17 为准。

## SurfaceView 的独立 Layer 与同步

### 为什么需要 SurfaceView

页面上要放一段视频或一个相机预览时，SurfaceView 让主体内容无须先画进宿主窗口的 buffer。这里的宿主窗口，指包含 SurfaceView 和其他普通 View 的 App Window；视频解码器、Camera 或 EGL/Vulkan 渲染线程等 Producer（内容生产方）向另一条独立的 buffer 队列提交内容，控制条、遮罩等普通 View 则仍由宿主窗口的主线程与 RenderThread 生成。我们用下面的简图区分这两条内容生产线：

```text
宿主窗口：Choreographer → UI Thread → RenderThread → Host BufferQueue ───────┐
主体内容：Codec / Camera / EGL / Vulkan → SurfaceView BufferQueue ─────────┤
                                                                         ↓
                                                        SurfaceFlinger → HWC → Display
```

这张简图划分的是像素归属，并以现代硬件加速宿主为例，宿主普通 View 由 UI 线程和 RenderThread/HWUI 组织绘制。SurfaceView 本身不要求宿主必须硬件加速，软件宿主可由 CPU 生成 host buffer。这里的“独立”指主体像素拥有自己的 Surface、BufferQueue 和 SF layer；View 与几何仍由 ViewRoot 管理，内容 Producer 也可能就在应用进程内。

这套结构带来三项直接收益：

- 主体内容可以采用与宿主 UI 不同的帧率。低帧率视频无须迫使宿主窗口按同样节奏重画，宿主窗口刷新时也不要求视频每轮都提供新 buffer。
- 主体内容不经过宿主 RenderThread 的纹理采样。对视频、相机等大面积内容，这可能减少 GPU 工作和内存带宽。
- SurfaceFlinger 能把主体作为独立 layer 交给 HWC（Hardware Composer，硬件合成器）评估。设备条件满足时可使用 DEVICE composition，由显示硬件直接参与合成；条件不满足时则可能进入 CLIENT composition，由 RenderEngine 先生成整屏合成所需的 client target。

这些收益各有适用范围。回到 trace 上，主线程卡住时，独立 Producer 仍可能提交新的视频帧，但 SurfaceView 的布局、裁剪、透明洞、控制条和生命周期处理可能停在旧状态。独立 layer 拿到的也只是被 HWC 单独评估的机会，Overlay（硬件叠加层）是否用得上、功耗和时延是否更低，都要看设备的具体条件。所以分析时我们分别回答三个问题：内容是否继续生产、宿主几何是否更新、该帧采用何种合成方式。

SurfaceView 适合主体像素由独立 Producer 持续提供的场景，例如：

- MediaCodec 或 Codec2 的视频输出；
- Camera preview stream（相机预览流）；
- 游戏、地图或可视化引擎的 EGL/Vulkan 输出；
- 需要 secure 防截取策略或 protected buffer 保护链路的内容；
- API 30 起，通过 `setChildSurfacePackage()` 嵌入 `SurfaceControlViewHost` 提供的远端 View 层级。此时 SurfaceView 接管传入的 `SurfacePackage`，远端仍负责释放 `SurfaceControlViewHost`。嵌入的子树要和直接写入 SurfaceView 的内容层分开看。

反过来，内容需要频繁参与普通 View 的旋转、复杂裁剪、着色器效果或父子透明度动画时，TextureView 往往更容易实现。选型时我们回到三件事：像素归属、变换需求和目标设备的合成能力；“视频用 SurfaceView、动画用 TextureView”这类口诀，当作固定规则会出错。

### 独立 Surface 与挖洞机制

#### SurfaceView 的对象层次

`SurfaceView.createBlastSurfaceControls()` 维护的主要对象如下：

```text
ViewRootImpl bounds layer
  └─ mSurfaceControl：SurfaceView container
       ├─ mBlastSurfaceControl：BLAST buffer layer
       └─ mBackgroundControl：background color layer
```

看这张层次图，我们先区分组织层和内容层。`mSurfaceControl` 本身不携带像素，它作为 container 负责 SurfaceView 子树的位置、变换、裁剪、相对层级和部分视觉状态。承载 Producer buffer 的是 `mBlastSurfaceControl` 内容层。`mBackgroundControl` 则是同一 container 下的纯色背景 child，通过相对宿主窗口的层级配置放到背景位置。另外，图中的 parent-child 关系说的是对象组织，屏幕 Z 顺序是另一回事，两者分开看。

背景层显示与否，由一条明确的条件链决定：`updateBackgroundVisibility()` 要求 `mSubLayer < 0`（内容位于宿主下方）、内容层带 `OPAQUE`（不透明）标志，并且背景层未被禁用，三条同时满足才显示。`mBlastBufferQueue.update()` 设置目标内容层、尺寸和格式，新建时 `copySurface()` 再调用 `mSurface.copyFrom(mBlastBufferQueue)`，让 Producer 能通过这个 `Surface` 提交内容。

<!-- gracker-diagram: ed13-03-sv-hierarchy-and-background -->
![SurfaceView 的内容与背景是 container 下不同 child](../../assets/diagrams/ch13/ed13-03-sv-hierarchy-and-background.png)

图：实线表示父子关系，虚线表示背景层的显隐条件。即使 `mBackgroundControl` 已经显示，也不能据此判断 `mBlastSurfaceControl` 有没有收到首帧，或该帧是否已显示。

Java `SurfaceView` 位于应用进程，但 buffer 填充者不一定也在该进程：应用内游戏线程可以直接使用 `Surface`，MediaCodec、Camera 或嵌入式层级也可能由系统服务和厂商组件参与生产。确认 Producer 身份时，我们沿目标 BufferQueue 的 connect、dequeue（取出）、queue（放回待消费队列）、fence 和 layer id 回溯；拿常见进程名当依据，只是猜测。

#### 默认 Z-below 与透明洞

SurfaceView 默认采用 Z-below，即内容层位于宿主窗口下方。宿主窗口若仍在同一矩形内绘制不透明像素，下面的内容就会被遮住，所以宿主绘制时要在宿主 buffer 中留出透明区域，也就是 hole-punch（挖洞）。关键实现包括：

- `gatherTransparentRegion()` 在内容位于宿主下方、`mDrawFinished` 为真且 View 跳过自身绘制时，会把宽高均为正的 View 矩形并入调用方提供的 `Region`（若非 `null`）。其他绘制路径交给父类处理；
- `draw()` 或 `dispatchDraw()` 在 `mDrawFinished && !isAboveParent()` 时调用 `clearSurfaceViewPort()`；
- `clearSurfaceViewPort()` 把 alpha 传给 `Canvas.punchHole()`。有圆角时从 Canvas 的裁剪范围计算挖洞区域，按需与 View 的 clip bounds 取交集；无圆角时传入整个 View 矩形；
- `mDrawFinished` 初始为 `false`。`SurfaceCallbackHelper` 收齐重绘完成通知后，SurfaceView 才能走到 `performDrawFinished()` 把它置为 `true`。普通 `Callback` 直接计为完成；重写 `Callback2.surfaceRedrawNeededAsync()`（API 26 起）时，要在重绘结束后调用传入的 `Runnable`。兼容旧系统时仍要实现同步的 `surfaceRedrawNeeded()`。

“挖洞”做的事只有一件：在宿主 buffer 的对应区域保留透明度。视频像素留在自己的内容层里，剩下的交给 SurfaceFlinger 按 layer 层级合成宿主与 SurfaceView 内容；宿主这边既没有多出一个黑色 View，也没有发生一次像素复制。

`mDrawFinished` 不是每帧重置的标志。Android 17 r1 的 `handleSyncBufferCallback()` 还会等同步事务，`handleSyncNoBuffer()` 则没有这一步。排查首帧黑屏时，不能只看这个布尔值。我们依次检查 Producer 连接、首次 queue、BLAST 的 buffer transaction、SF 是否 latch（选中这块 buffer）、读前的 acquire fence、图层可见性和目标 Display 的 present。

Z-above 时，内容位于宿主之上，不用挖洞，普通 View 也盖不到它上面。API 36 起可用 [`setCompositionOrder(int)`](https://developer.android.com/reference/android/view/SurfaceView#setCompositionOrder(int)) 控制层级：负数在宿主下方，非负数在上方。同级 SurfaceView 中数值越大越靠上，相同值的相对顺序未定义。

兼容旧系统时，`setZOrderMediaOverlay()` 和 `setZOrderOnTop()`（均从 API 5 起可用）会互相覆盖。前者设为 `true` 时仍在宿主下方，只高于普通 SurfaceView。两者原则上都要在宿主窗口接入 WindowManager 前设置。`setZOrderOnTop()` 有个例外：从 Android 11 起，应用的 `targetSdkVersion` 至少为 30 且底层 Surface 已创建时，可以动态调整。

Android 16 和 17 的 r1 源码都给这两个旧接口标了 `@Deprecated` 和 `@FlaggedApi(FLAG_DEPRECATE_SURFACE_VIEW_Z_ORDER_APIS)`，建议改用 `setCompositionOrder()`。[公开参考页](https://developer.android.com/reference/android/view/SurfaceView#setZOrderOnTop(boolean)) 的弃用级别对应 `Build.VERSION_CODES.CUR_DEVELOPMENT`，是开发占位值，不能据此认定正式弃用始于 API 36 或 37。

#### alpha、HDR、composition order 与 blur

从 Android 7.0（API 24）起，SurfaceView 的窗口位置随其他 View 的绘制同步更新。透明区域仍按布局位置计算：如果兄弟 View 只靠布局后的变换移到 SurfaceView 上方，二者可能无法正确叠加。排查时要同时看布局边界和变换后的实际位置。

| 平台 | SurfaceView 相关变化 | 分析含义 |
|---|---|---|
| Android 12 / API 31 | 固定 r1 的 BLAST 分支已有 container、BLAST child、background 与 RenderNode 位置同步；同文件也保留非 BLAST 创建分支 | 先确认设备走哪条分支，几何 transaction 与内容 buffer 按不同对象观察 |
| Android 13 / API 33 | 主体结构延续 | 设备差异仍要核对厂商 Composer、gralloc（图形内存分配器）与 Producer，不能预设 AOSP 拓扑已经换代 |
| Android 14 / API 34 | 支持 0 到 1 之间的任意 alpha，此前会忽略中间值。公开 `setSurfaceLifecycle()` 与 `applyTransactionToFrame()` | Z-below 的 alpha 调节透明洞的混合比例，Z-above 的 alpha 作用于 Surface 内容；生命周期可以跟随 visibility 或 attachment |
| Android 15 / API 35 | 增加 `setDesiredHdrHeadroom()`；Android 16 固定 r1 仍带 `limited_hdr` 注解 | 期望值是 HDR/SDR 白点比，独立于 Window 的颜色模式和 headroom。传 0 恢复自动选择，其他值的范围是 `[1, 10000]`；实际值受面板、位深和环境约束 |
| Android 16 / API 36 | 增加 `setCompositionOrder()`；固定 r1 有 `surface_view_set_composition_order` 注解 | 多 SurfaceView 用整数层级；相同 order 顺序未定义，需核对 SDK/flag/设备 |
| Android 17 / API 37 | [API 37 差异表](https://developer.android.com/sdk/api_diff/37/changes/android.view.SurfaceView)列出新增的 `setBlurRegions()`；当前 r1 带 `surface_view_set_blur_regions` 注解 | 区域相对 SurfaceView，尺寸变化后要重新设置。每次替换整组区域，传 `null` 或空集合可清除，集合内不能含 `null` |

Z-below 的 alpha 作用于宿主透明洞与内容层之间的混合比例，内容 buffer 中的 alpha 通道保持原样。多个位于宿主下方的 SurfaceView 相互重叠时，混合结果也和普通 View 按父子顺序逐层混合不同。所以排查叠加异常时，我们同时记录 composition order、宿主 hole-punch、内容层 alpha 与 HWC composition type（DEVICE 或 CLIENT 等合成类型）。

<!-- gracker-diagram: ed13-03-sv-z-alpha-and-hole-punch -->
![相对宿主的 Z 决定透明洞与 alpha 的作用位置](../../assets/diagrams/ch13/ed13-03-sv-z-alpha-and-hole-punch.png)

图：先看图层在窗口上方还是下方，再找 alpha 作用的位置。下方看宿主挖洞，上方看 Surface 内容。两种方式都不改写 Producer 提交的像素；重叠时还要核对各层的 order。

#### 生命周期与 Surface 有效期

Activity 可见、View 已 attach（接入 View 层级）和底层 `Surface` 有效是三个状态。`SurfaceHolder.Callback` 运行在窗口线程上，通常就是主线程。工作线程只能在 `surfaceCreated()` 到 `surfaceDestroyed()` 之间访问当前 Surface。若由工作线程绘制，回调里就不要再向同一 Surface 绘制。销毁回调返回前，必须确认工作线程或远端 Producer 已停止访问旧 Surface；只发一条异步 stop 消息还不够。

<!-- gracker-diagram: ch13-03-09-sv-lifecycle -->
![SurfaceHolder 有效期约束 Producer](../../assets/diagrams/ch13/ch13-03-09-sv-lifecycle.png)

图：Producer 使用当前 Surface 的有效期由 created/destroyed 回调限定。Activity 可见、View attach 与 Surface 有效是三个状态；销毁回调返回前停止旧目标访问。

下面的代码用应用自有接口表达所有权划分，`FrameProducer` 不是 Android SDK 类型：

```kotlin
private interface FrameProducer {
    fun attach(surface: Surface)
    fun resize(width: Int, height: Int, format: Int)
    fun detachAndWaitUntilIdle()
}

surfaceView.holder.addCallback(object : SurfaceHolder.Callback {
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
})
```

这段骨架强调 `detachAndWaitUntilIdle()` 必须同步等到旧 Surface 不再被使用：EGL/Vulkan 线程停止对旧 native window 的 swap/present，MediaCodec 或 Camera 撤销旧 output，具体停止 API 取决于 Producer。API 34 起，`setSurfaceLifecycle()` 的默认策略跟随可见性；改用 `SURFACE_LIFECYCLE_FOLLOWS_ATTACHMENT` 后，Surface 在 View 暂时不可见时仍可保留，代价是 buffer、连接和硬件资源的持有时间也被拉长。

### 完整渲染路径

#### 从 Producer 到显示设备

以 Android 17 上最终被选中显示的一块内容 buffer 为例：

1. Producer 从目标 Surface 对应的 BufferQueue `dequeue` 一个候选 slot/buffer，并取得约束旧内容复用的 release fence；真正开始写入前仍须满足这项依赖。
2. Codec、Camera、CPU、GLES 或 Vulkan 填充内容。若写入还没完成，Producer 需提供相应的完成依赖。
3. Producer 把 buffer `queue` 回待消费队列，随帧提交时间戳、crop、transform、dataspace（颜色空间等解释信息）及适用的 HDR metadata。
4. BLAST consumer 取得描述该帧的 `BufferItem`，在 `BLASTBufferQueue::acquireNextBufferLocked()` 周围把 buffer、acquire fence、frame number 与 layer 状态写入 `SurfaceComposerClient::Transaction`。
5. SurfaceFlinger 检查事务的时序与 buffer 就绪条件。通过检查的事务进入 FrontEnd，更新请求状态、图层层级和快照。若新事务还在等待，合成时可能继续使用旧 buffer。
6. CompositionEngine 为目标 Display 组织可见输出；HWC 按条件走 `validate()` 或 `presentOrValidate()`。后者可直接 present 成功；需要 CLIENT 时才先由 RenderEngine 生成 client target，再走显示提交。
7. HWC 提供目标 Display 的 present/release 反馈；SF 的 layer release 依赖还可能合并 RenderEngine/client target 的 GPU 完成条件，再沿 BLAST/BufferQueue 返回 Producer。归还的是对应旧 buffer，收到归还通知后仍须满足有效 release fence 才能重写。

下面的时序图把宿主几何和内容提交画在两条线上：

```mermaid
sequenceDiagram
    participant Host as "Host UI / RenderThread"
    participant Producer as "Codec / Camera / EGL / Vulkan"
    participant BLAST as "SurfaceView BLAST"
    participant SF as "SurfaceFlinger / CompositionEngine"
    participant RE as "RenderEngine"
    participant HWC as "Composer / Display"

    par 宿主更新（独立节奏）
        Host->>SF: "宿主 buffer / hole-punch + 对齐的几何事务"
    and 主体更新（独立节奏）
        Producer->>BLAST: "queueBuffer(buffer, acquire fence)"
        BLAST->>SF: "主体 buffer transaction"
    end
    SF->>SF: "readiness / 状态与新旧 buffer 选择"
    alt presentOrValidate 直接 present 成功
        SF->>HWC: "presentOrValidate（满足跳过 validate 条件）"
        HWC-->>SF: "present / release 反馈"
    else validate 或 presentOrValidate 返回 validated
        SF->>HWC: "validate，或组合调用的 validated 结果"
        opt 该帧需要 CLIENT composition
            SF->>RE: "绘制 client target（遵守 acquire fence）"
            RE-->>SF: "client target + GPU 完成依赖"
            SF->>HWC: "setClientTarget"
        end
        SF->>HWC: "present"
        HWC-->>SF: "present / release 反馈"
    end
    SF-->>BLAST: "对应旧主体 buffer 的 release（可合并 GPU 依赖）"
    BLAST-->>Producer: "归还旧 buffer；满足有效 fence 后才能写"
```

图里的宿主 buffer、container 几何和主体 buffer 各有独立节奏，一次 display frame 并不要求三者同时更新；宿主几何可以和对应的宿主 buffer 合并提交。各队列的 frame number 也不共享命名空间。所以分析时我们要确认，目标 Display 的 present 用的是哪一组新旧内容与几何。图里回到 Producer 的箭头，表示的是对应旧 buffer 的归还，和“新 buffer 一经显示就立即归还”是两回事。

#### 内容节奏的时钟来源

内容从哪套时钟来，各家 Producer 各有答案：MediaCodec 可以按媒体时间戳释放输出帧，Camera 受 sensor 与 HAL stream 节奏约束，游戏线程可能由 `Choreographer`、`AChoreographer`、Swappy 或引擎时钟驱动。SurfaceView 对 Producer 走不走宿主的 `ViewRootImpl#doTraversal()` 也没有要求；某个 Producer 是否跟随 VSync 或 Choreographer，取决于它用哪套 pacing（供帧节奏控制）机制。

宿主刷新率与内容帧率不同很常见。看到多个 DisplayFrame 使用同一块视频 buffer，我们先别急着判丢帧：要确认的是新内容是否在目标 present deadline 前可用、旧 buffer 是否符合媒体节奏，以及控制层与主体是否使用相容的几何状态。

#### 几何 transaction 与内容 transaction

常见的对齐方式至少有三种：

- `SurfaceViewPositionUpdateListener` 从记录 View 绘制属性的 RenderNode 取得宿主 frame number，再通过 `ViewRootImpl.mergeWithNextTransaction()`，把 container 的 position、matrix、crop 等状态与对应的宿主 buffer transaction 合并。
- UI 线程发起的部分状态更新走 `ViewRootImpl.applyTransactionOnDraw()`。在仍有效的硬件加速宿主上，事务并入下一次绘制；如果 ViewRoot 已移除或未启用硬件加速，Android 17 r1 会直接调用 `apply()`。
- 公开 API `SurfaceView.applyTransactionToFrame()` 以 SurfaceView 内容帧为目标，调用 `mBlastBufferQueue.mergeWithNextTransaction()`。

要让子图层的事务跟某一帧视频一起生效，可以从 API 34 起用第三种方式。先暂停向 SurfaceView 渲染，确认底层 Surface 存在，再调用 `applyTransactionToFrame()`，然后绘制目标帧。系统接管传入的事务；Surface 不存在时会抛出 `IllegalStateException`。持续渲染时无法指定究竟是哪一帧，调用后不再渲染，事务也可能一直不生效。

为什么要先暂停？Android 17 r1 先读 BLAST 已取得的最后一个帧号，加一作为目标，再调用合并接口。如果这期间 BLAST 已经取得目标帧，就直接应用事务；否则保存起来等待合并。位置和裁剪通常跟宿主帧走，不能拿宿主帧号去指定内容帧。`getSurfaceControl()`（API 29 起）返回的对象只供应用挂接子图层。不要直接改它的位置或裁剪，SurfaceView 随时可能覆盖这些属性。

<!-- gracker-diagram: ed13-03-sv-host-versus-content-binding -->
![事务先明确绑定宿主帧，还是 SurfaceView 内容帧](../../assets/diagrams/ch13/ed13-03-sv-host-versus-content-binding.png)

图：透明洞跟着宿主窗口绘制，视频 buffer 由另一条队列提交。两边的帧号各自计数。即便几何事务已和宿主帧对齐，Producer 仍要自己交出新尺寸的内容。

#### fence：fd、依赖与所有权

`queueBuffer()` 返回时，像素未必已经可读：Producer 可以随 buffer 提交一个尚未 signal（触发）的完成 fence，从 BLAST 或 SurfaceFlinger 的角度看，这就是 acquire fence。SurfaceFlinger 使用 buffer 前必须先满足该依赖；即使启用了允许 unsignaled latch 的受限优化，开始硬件读取前 fence 仍要满足。

我们把这三类 fence 分开看，它们分别对应三个同步点：

- acquire fence：说明上游 Producer 何时写完这块内容 buffer，消费者何时可以读取；
- per-layer release fence：说明 HWC 或合成路径何时用完某个 layer buffer，Producer 何时可以复用；
- present fence：标记一次 Display present 在显示栈里的同步完成点，用于显示时序反馈；面板光学扫描何时完成，要另找测量手段。

在内核基线 `android17-6.18-2026-06_r6` 中，`drivers/dma-buf/sync_file.c` 负责把 fence 暴露为 fd（文件描述符），`drivers/dma-buf/dma-fence.c` 提供 signal、callback 与 wait 等基础语义。这两个文件讲清的是同步机制本身；GPU、codec、camera 或 DPU（Display Processing Unit，显示处理单元）中的哪项工作延迟了 signal，要结合用户空间 Producer、厂商 HAL、驱动 timeline 与调度轨迹才能定位。

### BufferQueue 行为与 Triple Buffering

Android 17 没有适用于所有 SurfaceView 场景的固定三槽模型。

`BufferQueueCore` 维护 slot 与 GraphicBuffer 的所有权，可用数量由 `mMaxDequeuedBufferCount`、`mMaxAcquiredBufferCount`、async/cannot-block 和配置上限共同决定。当前 r1 的槽表按 `BufferQueueDefs::NUM_BUFFER_SLOTS` 初始化，默认禁止扩展；Consumer 可在 Producer 连接前通过 `allowUnlimitedSlots(true)` 允许扩展，之后 Producer 才能用 `extendSlotCount()` 请求增大槽表。所以这个常量描述的是初始槽表大小，各连接的上限要按它自己的配置来看。槽表容量、已分配 buffer、queued/acquired/dequeued 数量也各自不同；看到三块活跃 buffer，我们能说的只是这次连接当时呈现出的三缓冲表现。

#### 状态与背压

通用状态流如下：

```text
FREE → DEQUEUED → QUEUED → ACQUIRED → FREE
          Producer          Consumer
```

这个状态图描述普通非 shared-buffer 路径的主要所有权周转，省略了 cancel、丢弃/释放 queued buffer、detach/attach 等分支。Producer dequeue 之后，要再满足返回的 release fence 才可写入；Consumer release 只是让所有权变得可回收，fence 此时未必已经 signal。shared-buffer 模式下状态可以并存，这条独占状态环只描述普通路径。

<!-- gracker-diagram: ch13-03-16-sv-ownership-cycle -->
![普通队列的所有权状态与 fence](../../assets/diagrams/ch13/ch13-03-16-sv-ownership-cycle.png)

图：主要非 shared-buffer 路径按 dequeue、queue、acquire、release 周转。省略 cancel、drop、detach/attach；FREE 或已 release 不自动表示有效 fence 已完成。

Producer 的 `dequeueBuffer()` 变长，可能来自没有候选 slot、分配及兼容实现中的等待。普通 native release fence 通常随 slot 返回，再由 Producer 的 EGL/Vulkan/CPU 写入路径满足，所以长 dequeue 的成因要逐个核对，它和该 fence 的 CPU wait 之间没有固定的对应关系。无槽时还可能超时或按 cannot-block 条件失败，达到最大 dequeued 数也可能报错，等待只是其中一种可能。下面这些原因要结合实际调用栈一起核对：

<!-- gracker-diagram: ch13-03-17-sv-dequeue-causes -->
![长 dequeue 的成因与核对入口](../../assets/diagrams/ch13/ch13-03-17-sv-dequeue-causes.png)

图：候选 slot 等待、分配与写前 fence 依赖必须按调用栈区分。无槽可等待、超时或失败；max-dequeued 违规也可能报错，单靠增加深度解决不了。

- Consumer/HWC 仍在使用 buffer，release fence 迟到；
- GPU、codec 或 camera 的前序工作使队列周转变慢；
- Producer 生成速度长期高于 Display/Consumer 的消费能力；
- resize、格式变化或重新分配期间出现额外等待；
- queue 要求保留帧顺序，旧帧走不了异步丢弃这条路。

看到一条较长的 `dequeueBuffer` slice，先别直接归因于“队列深度太小”；下结论前，我们要核对目标 layer 的 queued/acquired 状态、release fence、Consumer 消费节奏、Producer timestamp，以及当时是否正在分配 buffer。

#### 两套队列独立，但仍共享设备资源

宿主窗口与 SurfaceView 内容拥有各自的 Producer/Consumer 状态和 release fence 返回路径。宿主 `dequeueBuffer()` 发生等待时，SurfaceView 队列仍可以照常流转；SurfaceView Producer 遭遇背压，即生产速度受消费速度限制，宿主按钮也仍可以照常刷新。

当然，两条队列仍共享系统资源：CPU 调度、GPU、内存带宽、SurfaceFlinger、HWC plane/scaler、Display deadline 与功耗策略都可能相互影响。所以这里要分两层看：队列所有权和背压状态相互独立，资源竞争与最终合成仍然相关。

增加可用 buffer 数量可能降低 Producer 阻塞概率，也可能增加内存占用和排队时延。实时交互更关注旧帧是否堆积，离线处理更关注 Producer 是否会被短暂抖动打断。调整 buffer count 或 async 行为前，我们先确定业务优先保障吞吐、时延还是逐帧顺序。

### SurfaceView vs TextureView

两者都能向 Producer 提供 `Surface`，但入口不同：SurfaceView 通过 `holder.surface` 提供；TextureView 公开的是 `SurfaceTexture`，应用通常用 `Surface(surfaceTexture)` 构造并负责释放包装对象。主要差异是由谁消费内容流，以及主体像素最终落在哪个 buffer：

```text
SurfaceView:
Producer → SurfaceView BufferQueue → BLAST buffer transaction
         → SurfaceFlinger 独立 layer → HWC / Display

TextureView:
Producer → SurfaceTexture BufferQueue → RenderThread 组织绘制 → GPU 采样
         → Host Window BufferQueue → SurfaceFlinger 宿主 layer → HWC / Display
```

TextureView 路径的附加工作，是应用 RenderThread 组织输入 image 的获取与宿主绘制，再由 GPU 采样并写入宿主 buffer；RenderThread 这个 CPU 线程本身不执行 GPU 纹理采样。通常也不是 CPU 逐像素拷贝，成本取决于分辨率、变换、格式、刷新率和 GPU 实现。

<!-- gracker-diagram: ed13-03-sv-tv-pixels-and-draw-records -->
![SurfaceView 独立送显，TextureView 把输入采样进宿主](../../assets/diagrams/ch13/ed13-03-sv-tv-pixels-and-draw-records.png)

图：SurfaceView 的内容 I 与宿主 H 在 SF 汇合。TextureView 的输入 T 先由 GPU 采样进 H，SF 通常只看到 H。DisplayList 记录绘制引用，不存整帧视频像素。两次生产也不代表固定多等两个刷新周期。

按维度对照，两条管线的差异如下：

| 维度 | SurfaceView | TextureView |
|---|---|---|
| 主体像素的最终位置 | 独立的 BLAST child layer | 通常进入宿主窗口 buffer |
| 宿主 RenderThread | 不采样主体内容；仍负责普通 View 和几何相关工作 | 消费 SurfaceTexture，并把它作为 TextureLayer 参与宿主绘制 |
| 帧节奏 | 内容可与宿主不同；SF 可复用旧内容 buffer | 新内容要经过宿主 draw 才能出现在新的宿主 buffer 中 |
| 变换与混合 | 受 SurfaceControl、composition order、crop 和 hole-punch 语义约束 | 作为 View/纹理参与父层变换、alpha、clip 和效果 |
| HWC 视角 | 主体 layer 可独立判断 DEVICE/CLIENT | HWC 通常只看到已包含主体像素的宿主窗口 layer |
| secure/protected 内容 | 可以建立独立的受保护显示链路 | 公开能力表不列为 DRM 播放路径，不能把普通宿主采样当作受保护输出 |
| trace 重点 | host、container、BLAST child、两套 buffer 与 fence | Producer queue、SurfaceTexture 更新、RenderThread 和 host buffer |

选型时我们按下面的顺序判断：

1. 主体是否必须成为独立 secure layer，或者是否希望 HWC 单独评估大面积视频/相机内容？优先评估 SurfaceView。
2. 是否需要普通 View 语义下的连续旋转、复杂裁剪、shader 效果或父子透明度？评估 TextureView。
3. 主体更新能否接受等待宿主 RenderThread？等不起时，SurfaceView 的独立内容流更合适。
4. 页面是否大量依赖普通 View 覆盖内容？SurfaceView 的 Z-below 允许宿主 View 覆盖，但要验证 hole-punch、alpha 与设备合成代价；Z-above 会让宿主 View 盖不到内容上方。
5. 是否已有目标设备 trace 和功耗数据？数据到手前，“SurfaceView 一定省电”或“TextureView 一定卡”都只是预设。

### HWC Overlay 与合成策略

SurfaceView 提供独立 layer，HWC 因此可以单独评估其 buffer；这只代表该 layer 拿到了使用硬件 Overlay plane 的机会，最终用不用由整屏条件决定。HWC 的 validate 面向整屏可见 layer 集合，判断会受以下条件共同影响：

- buffer format、内存布局 modifier、用途标志 usage、颜色解释 dataspace 与 HDR metadata；
- source crop（源裁剪区域）、destination frame（屏幕目标区域）、缩放、旋转、alpha 与 blending；
- secure/protected 要求和外接显示保护状态；
- 同屏其他 layer 对 plane、scaler、bandwidth 和颜色处理单元的占用；
- Display mode、刷新率、面板能力与厂商 Composer 限制。

YUV 内容经常适合硬件视频 plane，但格式本身定不了 HWC 的最终选择。SurfaceView 上方存在控制条，同样不必然导致 CLIENT composition：有些硬件可以叠加多个 plane，某些变换或混合条件则会让部分 layer 进入 client target。Overlay plane 的数量和能力属于设备实现细节，写死“三到四个”没有依据。

普通 layer 用不上 DEVICE composition 时，SurfaceFlinger 可以让 RenderEngine 先把 CLIENT layers 合成到 client target，再交给 HWC。protected buffer 没有普通 RGBA 内容那种无条件改走非保护 GPU 路径的选项。设备建立合规保护链路失败时，可能黑屏、拒绝显示或播放失败。

SF 侧入口集中在 `HWComposer::getDeviceCompositionChanges()` 周围。当前 r1 仅在无 CLIENT、且 Composer 能处理 expected-present time 或 earliest-present 时刻已到时尝试 `presentOrValidate()`。直接 present 成功就保存 fence，后续不再重复 present；否则按 validated 结果继续，或先独立 `validate()`。ComposerHal 对应组合、validate 与 present 接口。HAL 返回与 fence 创建不证明面板物理扫描已经完成。

<!-- gracker-diagram: ch13-03-23-sv-hwc-branches -->
![HWC 快速 present 与 validated 分支](../../assets/diagrams/ch13/ch13-03-23-sv-hwc-branches.png)

图：无 CLIENT 且时间条件允许时，组合调用可直接完成 HAL present。直接成功后不重复 present；HAL 返回或 fence 创建不证明面板扫描完成。

#### 怎样验证 composition type

一次 `dumpsys SurfaceFlinger` 只能给出采样时刻的状态，适合快速确认 layer 树和 composition type；分析动画或瞬时回退时，应使用 layer trace/HWC 轨迹。下面的命令先在设备上保存完整输出，再拉到主机，避免用硬编码 layer 名的 `grep` 漏掉 BLAST child：

```bash
adb shell 'dumpsys SurfaceFlinger > /data/local/tmp/sf.txt'
adb pull /data/local/tmp/sf.txt
```

第一行的单引号让 `>` 交给设备端 shell 处理；第二行把设备文件复制到主机当前目录。主机与设备端 shell 会分别解释命令参数，引用规则见 [ADB shell 文档](https://developer.android.com/tools/adb#shellcommands)。

在输出中应先根据 parent-child 关系、buffer 尺寸、dataspace 和 layer id 确认目标 `mBlastSurfaceControl`，再读取 DEVICE、CLIENT 或 SOLID_COLOR 等类型。composition type 发生变化时，我们要比较同一 DisplayFrame 的整屏 layer 条件；只比较 SurfaceView 自身属性，会漏掉整屏条件的变化。

### Trace 视角

#### 采集前提与支持范围

建议同时采集应用 `gfx/view` 事件、线程调度、SurfaceFlinger transactions/layers、sync/fence，以及与场景对应的 GPU、codec、camera、Binder 或厂商数据源。Android 12 起可启用 `android.surfaceflinger.frametimeline`。[Perfetto 官方文档](https://perfetto.dev/docs/data-sources/frametimeline)明确注明 SurfaceView 尚不在支持范围；trace 里缺少主体内容独立的 App FrameTimeline slice 时，先别断定 Producer 没有提交新帧。

主体内容的时间线要通过 layer trace、目标 BufferQueue/BLAST、Producer queue、acquire fence、SurfaceFlinger 状态和 Display present 共同复原。宿主窗口和 SurfaceFlinger 的 FrameTimeline 仍可用来定位宿主帧与最终显示帧。

#### 建立 layer 身份表

trace 分析应先记录对象身份：

| 对象 | 建议记录 | 用途 |
|---|---|---|
| Host App Window | layer id、name、buffer layer、parent | 对齐普通 View、hole-punch 与宿主 buffer |
| SurfaceView container | layer id、parent、relative-Z（相对层级）、position、crop | 对齐布局和几何 transaction |
| SurfaceView BLAST child | layer id、parent、buffer size、dataspace、composition type | 对齐主体 buffer 与 Producer |
| background/embedded child | layer id、parent、visible region | 避免把辅助层误认为主体 |

layer 名可能包含 Java tag、`(BLAST)`、SurfaceFlinger 分配的序号或 transaction 前缀；不同 trace 配置下，slice 名也可能变化。识别对象时，我们依赖的是 parent-child 关系、buffer 属性、Producer connection、frame number 和 transaction id；固定字符串在这里算不上稳定 API。

#### 分开观察宿主组和内容组

宿主组关注：

- `Choreographer#doFrame`、Input/Animation/Traversal；
- `syncAndDrawFrame`、RenderThread 与宿主 GPU work；
- 宿主窗口的 buffer transaction；
- SurfaceView position/crop transaction；
- 包含 hole-punch 的宿主 buffer。

内容组关注：

- Codec、Camera、EGL/Vulkan 或其他 Producer 的工作；
- 目标 Surface 的 connect、dequeue 与 queue；
- BLAST child 的 buffer transaction；
- buffer frame number、timestamp、dataspace、crop、transform；
- acquire fence 与对应 layer 的 release fence。

宿主与视频内容按相同帧号配对并不可靠，因为视频、相机和宿主刷新可能处于不同节奏。分析一次异常显示帧时，我们至少要确认：宿主使用哪块 buffer、container 使用哪组几何、主体使用哪块 buffer、对应 acquire fence 何时 ready，以及 HWC 选择了哪种 composition type。

#### 常见证据模式

下面的表把常见现象、要对照的记录和容易误判的点放在一起：

| 现象 | 需要对照的证据 | 容易误判的点 |
|---|---|---|
| 控制条卡，视频继续更新 | 主线程与 RenderThread、宿主和 SurfaceView 各自的 buffer transaction | 视频流畅不代表布局与 hole-punch 也在更新 |
| 视频卡，按钮流畅 | Producer queue、SV acquire fence、BLAST child buffer | 主线程空闲无法排除 codec、camera、GPU、SF 或 HWC 问题 |
| resize 时错位 | Traversal bounds、PositionUpdateListener frame、宿主透明洞、container transaction、内容 buffer | Android 7 以前的异步窗口模型不能解释所有现代错位 |
| Producer 长时间 dequeue | 目标队列状态、release fence、HWC/Consumer 节奏 | 较长的 slice 无法证明固定三槽数量不够 |
| 功耗升高 | 每层的 DEVICE/CLIENT、RenderEngine、client target 面积和 Display mode | composition type 变化是结果，还要查明触发条件 |
| 首帧黑屏 | SurfaceHolder callbacks、Producer connect、first queue/fence、layer show、background | `surfaceCreated()` 只代表 Surface 有效，不代表已有可显示 buffer |

#### fence wait 的读法

遇到 `sync_wait` 或 fence timeline 时，应依次确认：

1. 等待者属于哪个线程和 layer；
2. fence 是内容 acquire、client target acquire、per-layer release，还是 Display present；
3. fence 创建者来自 GPU、codec、camera、RenderEngine，还是显示设备；
4. signal 时刻是否越过目标 present deadline；
5. 同期 CPU 线程是在执行（running）、已就绪但在等 CPU（runnable），还是阻塞在某项依赖上（blocked）。

“线程在等 fence”只说明它依赖上游工作完成，责任归属我们靠下面的对照来定：内容 acquire fence 迟到，指向 Producer 或其上游工作没有及时完成；HWC release fence 迟到，则会延后 Producer 复用旧 buffer。两者都可能让画面或 Producer 变慢，排查方向却不同。

### 常见性能问题与优化

#### 主线程卡住，内容仍动

这种现象说明主体内容这条生产线没被宿主 draw 卡住；我们还要逐项检查页面状态：宿主控制层是否停止更新、container 是否还在使用旧几何、hole-punch 是否匹配当前位置。此时通常要优化的是主线程工作、宿主 RenderThread 或布局更新；视频还在播，交互卡顿也还在。

#### Producer 阻塞或主体掉帧

我们先确认阻塞发生在目标 SurfaceView 队列，排除宿主窗口队列。随后对齐 `dequeueBuffer()`、queue timestamp、acquire/release fence、BLAST child 是否采用新 buffer，以及 HWC present 周期。降低 Producer 帧率、减少 GPU/codec 工作或调整队列行为都可能有效，选哪一种要看上面的对照结果；盲目增加 buffer 数量，可能用更高的显示时延换取较少的阻塞。

#### resize、滚动和转场错位

把以下三个对象放到同一时间轴上：

1. 宿主 buffer 中透明洞的新位置；
2. container 的 position/matrix/crop transaction；
3. BLAST child 的新 buffer 和 destination frame。

BLAST 提供 transaction 同步能力；Producer 是否按时给出新尺寸内容、各状态是否绑定到同一帧，仍要调用方自己保证。频繁 resize 时，我们应减少没有实际作用的尺寸往返，明确 Producer 切换 buffer size 的时刻，并用宿主 frame number 验证几何 transaction 与哪一帧合并。

<!-- gracker-diagram: ch13-03-29-sv-resize-sync -->
![resize 需要对齐三项内容](../../assets/diagrams/ch13/ch13-03-29-sv-resize-sync.png)

图：透明洞、container 几何与新尺寸内容要按具体宿主帧关联。BLAST 不替 Producer 按时生成新尺寸内容，也不创建业务层跨队列帧号。

#### 首帧延迟和生命周期竞态

以 Android 17 r1 的 BLAST 路径为例，首次创建并开始供帧时，可以按下面的顺序查。Android 12 还保留非 BLAST 分支，分析前要先确认走的是哪条路径。

```text
ViewRoot/bounds layer 就绪
→ SurfaceControl 与 BLASTBufferQueue 创建
→ SurfaceHolder callback
→ Producer connect
→ 第一块 buffer queue / 对应事务到达
→ layer 状态与 buffer 采纳（受限路径可先采纳未 signal buffer）
→ 真正读取前满足 acquire fence，再进入目标 display present
```

这条路径用于定位首帧耗时。我们应分别测量每个阶段，避免把整段时间都归给 `surfaceCreated()` 或 SurfaceFlinger。`surfaceDestroyed()` 后仍向旧 Surface 提交、重建后复用旧 EGLSurface/ANativeWindow，或者只在 `onResume()` 启动 Producer，都可能造成生命周期竞态：回调顺序与异步生产线程的实际状态不一致。

#### Z-order、alpha、圆角与 blur 异常

我们先记录 composition order 的正负和值，再判断 alpha 作用于内容层还是 hole-punch。圆角和 clip 同时涉及宿主透明洞与 container crop；API 37 的 blur region 还要随 SurfaceView bounds 更新。`setZOrderOnTop(true)` 会让宿主普通 View 盖不住内容，算不上通用的性能修复。

#### DEVICE 变成 CLIENT

我们对比变化前后的整屏 layer 集合、buffer format/dataspace、alpha、crop、scale、rotation、HDR、secure flag、Display mode 和厂商 HWC 日志。弹幕、圆角或 YUV 这类单一条件，单独哪一个都证明不了原因。业务允许时，可以尝试减小 client target 面积、降低混合复杂度或调整层级结构；是否值得采用，要根据目标设备的 GPU、带宽、功耗和视觉要求验证。

#### protected 内容黑屏

我们分别检查 layer 的 `SECURE` 策略、buffer 的 protected usage、目标 Display 保护能力、HDCP/外接屏状态和厂商错误。`SurfaceView.setSecure(true)`（API 17 起）必须在宿主窗口接入 WindowManager 前设置。它限制截屏和在非安全显示设备上显示，不会把普通 buffer 转成受保护分配，也不能替代 DRM/codec 的输出配置。保护要求对普通非保护 CLIENT 路径同样生效；内屏正常而外接屏黑屏时，要先核对目标显示设备与系统策略。

#### 输入延迟

以宿主窗口接收触摸、主线程再把状态交给渲染线程的应用为例，我们把端到端输入时延分为下面几段：

- InputDispatcher 到应用主线程；
- 主线程把输入状态交给内容 Producer；
- Producer 生成并 queue 下一块受影响的 buffer；
- SF latch、实际读取前满足 acquire fence、HWC present，直至画面可见。fence 也可能在 latch 前就已满足。

游戏或地图的 Producer 可能受 frame pacing 约束；视频和 Camera 的内容节奏通常不会因一次触摸而改变。完整的输入到显示时延，要回到上面几段分别看，`doFrame` 或 `queueBuffer` 的单段耗时只覆盖其中一段。

#### 复核清单

每次分析我们至少回答这些问题：

1. 主体像素是否位于独立 BLAST child，而非宿主 buffer？
2. Producer 是谁，在哪个线程或服务填充 buffer？
3. 当前 Surface 的有效期由哪套 callback 与 lifecycle strategy 控制？
4. 宿主 hole-punch 在哪里形成，何时随 draw 更新？
5. container 的 parent、position、crop 与 composition order 是什么？
6. 几何跟宿主 frame 对齐，还是绑定到下一块内容 buffer？
7. acquire、release 与 present fence 分别属于哪个对象？
8. SurfaceFlinger 在目标显示帧中采用新 buffer 还是复用旧 buffer？
9. HWC 把主体判为 DEVICE 还是 CLIENT，前后条件有何变化？
10. 用户看到的异常对应哪次 display present？

这些问题都有源码或 trace 佐证后，才能把“SurfaceView 卡了一帧”定位到 Producer、宿主、BLAST/SF、HWC 或显示设备中的具体环节。

#### 源码锚点

本节涉及的主要源码与文档如下：

- [`SurfaceView.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/SurfaceView.java)：hole-punch、container/BLAST/background 创建、生命周期、位置回调、composition order、blur 和 transaction 对齐；
- [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)：buffer acquire、buffer transaction、`mergeWithNextTransaction()` 与 release callback；
- [`BufferQueueCore.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueCore.cpp)、[`BufferQueueProducer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp)：队列容量计算、dequeue 与背压；
- [`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp) 与 [`FrontEnd`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/)：transaction、layer state、snapshot 与 hierarchy；
- [`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp)、[`HWC2.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWC2.cpp)：validate、present、composition type 与 fences；
- [`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)、[`dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)：内核 fence fd（文件描述符）与等待语义；
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)：SurfaceView 支持范围；
- [Android Graphics Architecture](https://source.android.com/docs/core/graphics/architecture) 与 [BufferQueue/Gralloc](https://source.android.com/docs/core/graphics/arch-bq-gralloc)：平台图形模型。

相关章节：

- [13.4 OpenGL ES、EGL 与 ANGLE](04-opengl-egl-angle.md)
- [13.5 Vulkan 原生管线与 HWUI 多队列](05-vulkan-hwui-multi-queue.md)
- [2.8 BufferQueue、Gralloc 与 Sync Fence](../../part1-fundamentals/ch02-rendering/08-bufferqueue-gralloc-sync-fence.md)
- [2.9 SurfaceFlinger 合成、FrontEnd 与事务队列](../../part1-fundamentals/ch02-rendering/09-surfaceflinger-frontend-transaction.md)

## TextureView 的 SurfaceTexture 与宿主合成

讲完 SurfaceView，我们换到 TextureView。SurfaceView 的 buffer 作为独立 layer 的内容提交；TextureView 的宿主 DisplayList 则只记录 TextureLayer 绘制引用，输入像素随后由 HWUI/GPU 采样写入宿主 buffer，整帧像素并不进 DisplayList。于是一次可见更新分成两段：外部 Producer 把内容交给 `SurfaceTexture`，宿主再把这部分内容画进自己的窗口 buffer。把两者放在一起比较时，我们看的是变换需求、延迟和合成方式。

### 为什么要理解 TextureView 的链路

TextureView 参与普通 View 的布局与绘制顺序，可以跟随父布局应用 alpha、scale、rotation、clip 和 transition，也能与兄弟 View 混合。不过，它显示的主体像素不由普通 `onDraw()` 直接生成：Camera、MediaCodec、EGL/Vulkan 或其他 Producer 先向 `SurfaceTexture` 背后的 BufferQueue 提交 buffer，宿主 HWUI 再把选中的输入作为纹理采样，绘入 App Window buffer。

因此，一次可见更新包含两次 buffer 生产：外部 Producer 生成输入内容，宿主 HWUI 再生成包含该内容的最终窗口 buffer。

```text
外部内容：Producer → SurfaceTexture BufferQueue
宿主窗口：SurfaceTexture → HWUI / RenderThread → App Window BufferQueue
```

这张简图区分了两套队列，两个同名调用含义并不相同：外部的 `queueBuffer()` 表示内容进入应用侧 Consumer 的输入队列，宿主的 `queueBuffer()` 表示窗口 buffer 进入宿主队列，随后由 BLAST 取出并通过事务交给 SurfaceFlinger。从外部 queue 到用户看到新内容，中间还要经过宿主帧调度、输入 acquire fence、HWUI 采样、宿主 GPU 绘制、SurfaceFlinger/HWC 合成和 Display present。

TextureView 的价值是让外部内容遵循普通 View 的合成语义。业务需要连续旋转、父级裁剪、交叉淡入淡出、滤镜，或者要把内容与 UI 一起截图时，这种结构比独立 Surface 更直接。相应成本也来自这条宿主合成链路：

- 新内容需要等待宿主 View 帧把 TextureLayer 更新送到 RenderThread；
- 宿主 GPU 要读取外部 image，再写出包含 TextureView 的窗口 buffer；
- SurfaceFlinger 只能看到最终的 App Window layer，其中的 TextureView 区域再也分不出独立 video overlay（视频硬件叠加层）；
- 输入队列与宿主窗口队列各有 fence、slot 和背压，任一段迟到都可能导致旧内容被复用，或者整个窗口延迟提交。

[TextureView 官方文档](https://developer.android.com/reference/android/view/TextureView)建议一般的 Surface 渲染需求优先考虑 SurfaceView。两者没有固定的性能排名：小尺寸、低帧率 TextureView 的采样成本可能很低，SurfaceView 也可能因为整屏 layer 条件复杂而进入 CLIENT composition。选型时我们比较目标分辨率、帧率、视觉变换、protected 内容要求、功耗，以及设备的 HWC/GPU 能力。

#### 硬件加速是前提

`TextureView` 只能在硬件加速窗口中显示内容。`onAttachedToWindow()` 会在硬件加速关闭时记录警告，`draw()` 也只在 `canvas.isHardwareAccelerated()` 返回 `true` 时创建并绘制 `TextureLayer`。

所以即使 TextureView 显示不出来，外部 Producer 仍可能继续 queue，“Camera/codec 正常输出”排除不了 TextureView 黑屏。排查时我们同时确认这几项：Window/ViewRoot 是否启用硬件加速、SurfaceTexture 是否处于有效生命周期、Producer 是否正确连接，以及宿主窗口是否绘制。

### 三阶段链路详解

#### 第一阶段：外部 Producer

这一段从外部 Producer 开始。它可以是 Camera、codec、GLES、Vulkan、Canvas 或业务引擎，从 `SurfaceTexture` 背后的 BufferQueue 取得可写 buffer，填充内容，再随时间戳、crop、transform、dataspace、HDR metadata 和完成 fence 一起提交。从应用侧 Consumer 的角度看，这个说明写入何时完成的同步条件就是输入 acquire fence。

Producer 没有统一的线程或进程模式。MediaCodec、Camera 的生产链路可能跨越应用、系统服务、provider/HAL 和厂商组件；EGL/Vulkan Producer 也可能就在应用进程内。识别责任对象时，我们沿目标 BufferQueue、frame number 和 fence 回溯；固定进程名当不了依据。

#### 第二阶段：TextureView 与宿主 HWUI

以可见窗口中已有 TextureLayer 的一次更新为例，UI 线程提交更新请求，RenderThread 取输入并安排 GPU 绘制：

1. `TextureView.getTextureLayer()` 创建 layer 时，注册内部 `OnFrameAvailableListener` 并传入 `mAttachInfo.mHandler`。`SurfaceTexture` 用它的 Looper 创建异步 Handler，回调仍在宿主 ViewRoot 线程执行。
2. 外部 Producer 提交新 buffer，`SurfaceTexture` 通过这个异步 Handler 投递可用通知。
3. listener 调用 `updateLayer()` 与 `invalidate()`：前者设置 `mUpdateLayer` 待更新标志，后者把 View 标记为需要重绘。
4. 宿主 `Choreographer#doFrame()` 进入 traversal；`TextureView.draw()` 在硬件 Canvas 上执行 `applyUpdate()`。
5. `TextureLayer.updateSurfaceTexture()` 通过 `HardwareRenderer.pushLayerUpdate()`，把 native updater 加入 RenderThread 的 pending layer updates（待处理 layer 更新）列表。
6. `DrawFrameTask::syncFrameState()` 处理待更新对象；`DeferredLayerUpdater::apply()` 只在初次取得 Consumer ownership 或 `mUpdateTexImage` 标志置位时调用 `ASurfaceTexture_dequeueBuffer()`。后者可返回输入 `AHardwareBuffer`，没有新输入时可沿用旧内容，出错也可返回空，所以每次 apply 未必都取到新帧。
7. HWUI 按 slot 建立或复用 `SkImage`，应用 crop、transform、dataspace、HDR metadata、alpha 和过滤，再把内容与其他 View 一起绘入 App Window buffer。

`onSurfaceTextureUpdated()` 到底能说明什么？Android 17 r1 在 `applyUpdate()` **内部**调用它，位置就在 `mLayer.updateSurfaceTexture()` 之后。这时 UI 线程已经提交更新请求，RenderThread 却未必取到了新 buffer。用这个回调统计上屏帧数，会把请求和实际显示混在一起。

如果应用用 OpenGL ES 自行消费 SurfaceTexture，调用 `updateTexImage()` 前要把纹理所属的 GL 上下文绑定到当前线程。Android 12—17 的 TextureView 正常绘制走的是 HWUI 内部的 `DeferredLayerUpdater::apply()` 和 `ASurfaceTexture_dequeueBuffer()`，应用不需要在回调里再取一次。

<!-- gracker-diagram: ed13-03-tv-ui-request-and-rt-consumption -->
![UI 提交 updater，RenderThread 再按条件取得输入](../../assets/diagrams/ch13/ed13-03-tv-ui-request-and-rt-consumption.png)

图：UI 线程把更新请求交给 HWUI，RenderThread 再按需取帧。多个通知可能合并，取帧也可能沿用旧内容或返回空。通知数、输入帧数和 VSync 次数不一定相等。

#### 第三阶段：宿主 BLAST、SurfaceFlinger 与 HWC

RenderThread 把宿主 GPU 绘制工作提交后，可在 GPU 尚未完成时将 App Window buffer 与完成 fence 经宿主 BLAST 交出。SF 收到宿主 layer 的 buffer transaction，真正读取前仍须满足宿主 acquire fence；外部 SurfaceTexture stream 在应用内消费，没有因此成为独立可见的 SF layer。

SurfaceFlinger 更新 FrontEnd layer state 和 snapshot，再选择宿主的新 buffer，或者继续使用旧 buffer，随后由 CompositionEngine/HWC 处理整屏 layer 集合。HWC 可以把整个 App Window layer 判为 DEVICE 或 CLIENT composition，却没法只为窗口内部的 TextureView 矩形分配独立 Overlay plane。

下面的时序图把外部提交和宿主提交放在同一条时间线上：

```mermaid
sequenceDiagram
    participant P as "External Producer"
    participant ST as "SurfaceTexture Consumer"
    participant UI as "Host UI / TextureView"
    participant RT as "Host RenderThread / HWUI"
    participant SF as "SurfaceFlinger / CompositionEngine"
    participant HWC as "Composer / Display"

    P->>ST: "queueBuffer(input + completion fence)"
    ST-->>UI: "frame available on ViewRoot handler"
    UI->>UI: "updateLayer + invalidate / traversal / applyUpdate"
    UI->>RT: "syncAndDrawFrame + pending TextureLayer update"
    RT->>ST: "ASurfaceTexture_dequeueBuffer（更新标志置位时）"
    opt 切换旧输入（以 Legacy 路径示意）
        ST->>RT: "createReleaseFence，约束旧输入的未完成读取"
        RT-->>ST: "旧输入 release 依赖"
        ST-->>P: "归还旧输入；有效 fence 满足后才可重写"
    end
    ST-->>RT: "选中的 AHardwareBuffer / 输入依赖与属性"
    Note over ST,RT: 输入回收与当前宿主 display present 无固定先后关系
    RT->>RT: "组织 GPU 采样与宿主绘制，遵守输入依赖"
    RT->>SF: "host BLAST buffer transaction + GPU 完成 fence"
    alt presentOrValidate 直接 present 成功
        SF->>HWC: "presentOrValidate"
        HWC-->>SF: "present / release 反馈"
    else 先获得 validated 结果
        SF->>HWC: "validate 或组合调用的 validated 结果"
        SF->>SF: "需要时生成 CLIENT target，再交给 HWC"
        SF->>HWC: "present"
        HWC-->>SF: "present / release 反馈"
    end
```

图中的 `onFrameAvailable()`、RenderThread acquire 和宿主 buffer transaction 是三个不同的检查点。通知先由 UI `applyUpdate()` 提交为待消费更新，RenderThread 随后从输入队列取帧。判断新内容能否进入当前宿主帧，我们分别核对 UI 提交更新和 RenderThread 取帧的时刻。

### SurfaceTexture 机制深入

#### 两套 Producer/Consumer

TextureView 页面至少有两套 buffer 周转：

```text
External Producer
  → SurfaceTexture BufferQueue
  → app-process HWUI Consumer / DeferredLayerUpdater
  → GPU image sampling
  → App Window buffer Producer
  → host BLASTBufferQueue
  → SurfaceFlinger / HWC
```

两套队列分别维护自己的帧号、slot 和 acquire/release fence。宿主窗口的 buffer transaction（下文简记为 `BufferTX`）看不出输入队列积了多少帧。外部 Producer 的 `dequeueBuffer()` 变长，也只能先把范围缩到输入侧。要确认背压，还得看它是在等空闲 slot，还是在分配新 buffer。

#### TextureView 链路的对象分工

- `TextureView`：管理 View 生命周期、dirty（待重绘）状态、listener、opaque（不透明）、内容变换和绘制入口。
- `SurfaceTexture`：向 Producer 提供 BufferQueue 的生产端，并向应用发送 frame-available 通知。
- `TextureLayer`：Java 层的 HWUI 对象，持有 native `DeferredLayerUpdater`，通过 `pushLayerUpdate()` 把更新交给 RenderThread。
- `DeferredLayerUpdater`：取得输入 `AHardwareBuffer`，按 slot 维护对应的 `SkImage` 包装，并处理 crop、transform、dataspace、buffer format 和 HDR 最大亮度。
- App Window `Surface`/BLAST：接收宿主 HWUI 生成的最终 buffer，再把宿主 layer 提交给 SurfaceFlinger。

HWUI `TextureLayer` 属于应用内的绘制对象，SurfaceFlinger layer 则属于系统合成树。两者名称都含有 “layer”，位置却在不同进程和 Consumer 体系里；所以我们写 trace 报告时，注明对象属于应用 HWUI 还是系统合成。

#### 最新帧选择

取帧的目标是尽量显示较新的输入。`DeferredLayerUpdater::apply()` 在更新标志置位时调用 `ASurfaceTexture_dequeueBuffer()`；循环位于后者内部，反复调用 Consumer 的取帧接口，尝试跳过旧 pending frame，调用方不需要先判断同步/异步模式。队列暂空而已有 current buffer 时还可能返回旧内容。

取帧循环还受 acquire fence 限制。Consumer 遇到未 signal 的 fence 时，会把 `outQueueEmpty` 设为 `true`，再调用后端 `fenceWait()` 建立或等待读取依赖；成功返回后外层即停止追新，CPU 此时未必已经等到 GPU 工作完成。所以这个信号是停止循环的保护提示，队列是否物理为空要另看；取帧失败返回空同样会终止循环。一次调用拿到的，也就未必是返回那一刻队列里最新的 buffer。

还有一个读代码时要留意的分支：当前 r1 的 `wb_surfacetexture` 构建开关会选择 `SurfaceTexture/ImageConsumer` 或 `LegacySurfaceTexture/LegacyImageConsumer`，前者按 GraphicBuffer 建立 image-slot 映射，后者使用 BufferQueue slot 索引，两套编号要按分支分开读。

<!-- gracker-diagram: ed13-03-tv-latest-loop-and-exit -->
![取帧循环可以追新，也会因 fence、暂空或失败停止](../../assets/diagrams/ch13/ed13-03-tv-latest-loop-and-exit.png)

图：取帧循环能跳过较早的输入，但遇到尚未 signal 的 acquire fence 后，即便队列中还有帧，也可能就此停止。`outQueueEmpty` 在这里表示不用再取，不能直接当作队列深度。

<!-- gracker-diagram: ch13-03-42-tv-slot-identity -->
![当前构建分支决定输入 image slot 的含义](../../assets/diagrams/ch13/ch13-03-42-tv-slot-identity.png)

图：比较输入时必须记录构建分支、buffer 身份及实际 frame。wb_surfacetexture 选择新旧 Consumer；image cache 编号与另一分支的 BQ slot 要分开读。

以下环节仍可能增加延迟：

- Producer 在目标时间之后才 queue；
- frame-available 回调被宿主线程上的其他工作延迟；
- 通知晚于 UI `applyUpdate()`，且此前没有其他待消费更新；
- 输入 acquire fence 迟到；
- image import（把硬件 buffer 映射为 GPU 可采样图像）、颜色处理、缩放或宿主 GPU 过载；
- App Window BLAST/HWC 尚未释放宿主 buffer；
- Display present 使用了上一块宿主 buffer。

预览可以跳过中间帧。若业务要求逐帧处理，应选择有明确取帧和归还规则的 ImageReader、MediaCodec buffer 模式或自管队列，并核对是否允许丢帧、消费速度能否跟上。逐帧处理也不保证逐帧显示。

#### image import、GL 与 Vulkan

输入 buffer 通常通过 `AHardwareBuffer` 导入为 GPU 可采样 image，从而避免 CPU 逐像素复制整帧。`DeferredLayerUpdater` 同时支持 SkiaGL 与 SkiaVulkan：

- SkiaGL 分支通过 `EglManager` 建立 wait/release fence；
- SkiaVulkan 分支通过 `VulkanManager` 建立 wait/release fence，并管理 image 的 queue ownership（队列所有权）；
- 两条分支最终都把输入 image 交给 HWUI layer，再写入宿主窗口。

所以 TextureView 没有固定的 OES/SkiaGL 后端。应用自行管理 `SurfaceTexture.updateTexImage()` 时常用 `GL_TEXTURE_EXTERNAL_OES`；HWUI 路径更准确的描述是 `ASurfaceTexture_dequeueBuffer()`、`AHardwareBuffer`、Skia image 和当前 `RenderPipelineType`。切换 GL/Vulkan backend 不会消除宿主采样这项结构成本，但会改变 image import、同步、shader/颜色处理和驱动行为。

<!-- gracker-diagram: ch13-03-43-tv-gl-vulkan -->
![GL 与 Vulkan 都要导入输入并遵守同步](../../assets/diagrams/ch13/ch13-03-43-tv-gl-vulkan.png)

图：当前 RenderPipelineType 决定 image、wait 和 release 的后端实现。改变后端不消除宿主 GPU 采样和最终 buffer 写出。

#### 生命周期与所有权

使用 TextureView 默认创建的 `SurfaceTexture` 时，要等 View 接入窗口且对象可用后再连接 Producer。下面的示例在对象创建前就注册了 `TextureView.SurfaceTextureListener`。如果注册得晚，先检查 `isAvailable()` 和 `getSurfaceTexture()`；设置 listener 本身不会补发 `onSurfaceTextureAvailable()`，也别重复连接。

| 回调 | 含义 | 应用责任 |
|---|---|---|
| `onSurfaceTextureAvailable()` | 当前 SurfaceTexture 及其尺寸可用 | 创建并保存 `Surface`，连接一个 Producer |
| `onSurfaceTextureSizeChanged()` | View 尺寸改变，默认 buffer size 已更新 | 更新输出尺寸、viewport、crop 或内容变换 |
| `onSurfaceTextureUpdated()` | UI 线程已把 TextureLayer update 加入宿主流程 | 只能作为更新请求通知，不能当作 acquire、GPU 完成或画面可见时刻 |
| `onSurfaceTextureDestroyed()` | TextureView 将放弃当前 SurfaceTexture | 返回 `true` 时由 TextureView release；返回 `false` 时由调用方接管并负责 release |

同一个 TextureView 在同一时刻只连接一个 Producer；Camera preview、MediaCodec output 和 `lockCanvas()` 也要串行使用同一 SurfaceTexture。

下面的代码用应用自有接口表达停止与资源释放，`FrameProducer` 不是 Android SDK 类型：

```kotlin
private interface FrameProducer {
    fun attach(surface: Surface, width: Int, height: Int)
    fun resize(width: Int, height: Int)
    fun detachAndWaitUntilIdle()
}

private var producerSurface: Surface? = null

textureView.surfaceTextureListener = object : TextureView.SurfaceTextureListener {
    override fun onSurfaceTextureAvailable(st: SurfaceTexture, width: Int, height: Int) {
        producerSurface = Surface(st).also {
            frameProducer.attach(it, width, height)
        }
    }

    override fun onSurfaceTextureSizeChanged(st: SurfaceTexture, width: Int, height: Int) {
        frameProducer.resize(width, height)
    }

    override fun onSurfaceTextureUpdated(st: SurfaceTexture) = Unit

    override fun onSurfaceTextureDestroyed(st: SurfaceTexture): Boolean {
        frameProducer.detachAndWaitUntilIdle()
        producerSurface?.release()
        producerSurface = null
        return true
    }
}
```

多数应用像示例一样返回 `true`。先等 Producer 停止访问，释放自建的 `Surface` 包装，再由 TextureView 释放 `SurfaceTexture`。返回 `false` 时，应用接管 `SurfaceTexture`，要保留它的强引用；仅持有 `Surface(st)` 不足以防止 `st` 被回收。用完后要先停 Producer，再自行调用 `release()`。队列一旦进入 abandoned 状态就不能恢复，其他对象仍持有的 buffer 也未必立即释放。

<!-- gracker-diagram: ch13-03-44-tv-lifecycle-ownership -->
![destroyed 返回值决定谁释放 SurfaceTexture](../../assets/diagrams/ch13/ch13-03-44-tv-lifecycle-ownership.png)

图：返回 true 走停止 Producer 后由 TextureView 释放，false 则应用接管。应用自建 Surface 包装另行负责释放；接管后仍须自管停止和最终 release。

`setSurfaceTexture(newTexture)`（API 16 起）会直接更换输入。TextureView 会立即 release 旧对象，也不会为旧对象调用 `onSurfaceTextureDestroyed()`；传入的新对象同样不会触发 `onSurfaceTextureAvailable()`。调用前，先让旧 Producer 停止访问并释放自建的旧 `Surface` 包装。新对象必须脱离所有 GL 上下文，不能传当前对象或已释放的对象。

<!-- gracker-diagram: ch13-03-45-tv-replace -->
![替换 SurfaceTexture 不补发旧新生命周期回调](../../assets/diagrams/ch13/ch13-03-45-tv-replace.png)

图：替换前停止旧目标并准备 detached 的新对象，替换后自行管理新连接。旧对象立即 release；不调用旧 destroyed，也不调用新 available。

`onVisibilityChanged()` 收到非 `VISIBLE` 状态且已有 SurfaceTexture 时，会移除内部 frame-available listener。恢复可见时，若 layer 仍在，就重新注册；有 SurfaceTexture 时还会调用 `updateLayerAndInvalidate()`。此处的可见性变化不等同于窗口被遮挡。Tab、RecyclerView 或前后台切换后卡在旧帧时，要分别查通知是否恢复、输入对象是否更换、Producer 是否重连，以及队列里有没有新 buffer。

<!-- gracker-diagram: ch13-03-46-tv-visibility -->
![不可见时移除通知，重新可见时恢复](../../assets/diagrams/ch13/ch13-03-46-tv-visibility.png)

图：可见性控制内部 frame-available listener 与后续更新请求。不可见期间 Producer 未必自动停止，继续供帧可能背压或丢帧。

### 额外纹理采样的性能代价

#### 采样与宿主 render pass

TextureView 的额外成本通常不是 CPU 把整块像素 `memcpy` 到宿主窗口。常见路径会把 `AHardwareBuffer` 导入为 GPU image，再由 HWUI 采样，成本主要来自：

- image import、缓存和所有权转换；
- 输入 acquire fence 等待；
- 纹理过滤、缩放、rotation、crop 和其他内容变换；
- buffer format/dataspace 相关的颜色转换；
- alpha、blend、clip、color filter 和其他 View 的组合；
- 高分辨率输入的读取带宽；
- 宿主 App Window render pass（一次渲染过程）和最终 buffer 写出。

这条路径的形态随输入而变：可能是多平面 external format、RGBA 或驱动支持的其他形式；队列中的 buffer 数量、宿主尺寸、像素格式、保留策略和 GPU 缓存都会改变内存占用。所以估算时我们直接读取目标设备上的实际 buffer format、尺寸、slot 状态和 `gfx/meminfo` 数据，“每帧上传 YUV”“内存翻倍”这类固定描述都靠不住。

#### 宿主调度门槛

我们从 `onFrameAvailable()` 看起：它只会设置待更新标记并调用 `invalidate()`。宿主已有 pending traversal（待执行的遍历）时，请求可以合并；没有的话，ViewRoot 会注册 traversal 回调，是否还需申请 VSync 取决于 Choreographer 有没有安排好这一帧。通知驱动的更新要先赶上 UI `applyUpdate()`，把待更新对象送入 RenderThread；随后由 `ASurfaceTexture_dequeueBuffer()` 从输入队列取帧。

`DrawFrameTask::syncFrameState()` 处理完待更新对象后，才有可能提前解除 UI 的同步等待；提前解除不了的话，等待可能延续到 draw/flush 之后。正常消息循环中，内部 listener 与 traversal 在同一个 ViewRoot 线程上串行，所以 UI 在等 RT 的这段时间里，新的 listener 只能等 UI 线程回来再执行。外部 Producer 则可继续并发 queue；updater 已有待消费更新时，RenderThread 可能取得比触发通知的那一帧更新的 buffer。

TextureView 增加的等待有多长，取决于通知与取帧的相对时机：通知及时触发 UI 更新、输入又赶上当前 RenderThread 取帧时，额外等待可能小于一个刷新周期。本次没有待消费更新，或新输入在取帧结束后才入队时，新内容就要等待后续宿主 draw。

#### 两套同步与背压

沿着输入 T、宿主窗口 H 和显示设备这三个对象看，acquire、release 和 present 分别约束哪一步？

<!-- gracker-diagram: ed13-03-tv-two-queues-fences-and-backpressure -->
![输入 T 与宿主 H 分别周转，present 属于 Display](../../assets/diagrams/ch13/ed13-03-tv-two-queues-fences-and-backpressure.png)

图：外部 Producer 写 T，HWUI 读 T、写 H，SF/HWC 再读 H。虚线表示安全复用需要满足的依赖。旧 T 何时可重写，与当前 H 何时 present 没有固定先后关系。

- 输入 acquire fence：外部 Producer 何时完成当前内容 buffer；
- 输入 release fence：HWUI 何时不再读取旧输入 slot，Producer 何时可以复用；
- 宿主 acquire/release fence：宿主 GPU 何时写完 App Window buffer，以及 SF/HWC 何时不再读取；
- present fence：显示栈里一次 Display present 的同步完成点，属于 Display，不属于某个 TextureView 输入 slot。

同一可见帧可能先等待外部 acquire fence，又受到宿主 GPU 和 App Window release 返回路径的约束。所以我们写报告时，把等待者、创建者和对应队列的所有权一并写清，责任才定位得下来；只写一句“GPU fence 慢”，这些信息就都丢了。

⚠️ Producer 要等 HWUI 读完旧的输入 buffer 才能重写它。在 Android 17 r1 上追踪 release fence，先查目标设备的 `wb_surfacetexture` 构建开关选了哪条归还路径：

- 上面的时序图画的是 Legacy 路径。如果 `createReleaseFence` 生成了 native fence，[`LegacyImageConsumer`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativedisplay/surfacetexture/LegacyImageConsumer.cpp) 会先调用 `addReleaseFenceLocked()`，把它加入旧 slot 的 release 依赖，再归还旧 buffer。
- 新分支的 `ImageConsumer` 通过 `createFence` 回调拿到 native fence 后，会把它合入 `mCurrentFence`。但归还旧 buffer 时，[`SurfaceTexture::releaseBufferLocked()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativedisplay/surfacetexture/SurfaceTexture.cpp) 传给 `BufferItemConsumer::releaseBuffer()` 的是 `Fence::NO_FENCE`。

`NO_FENCE` 是这一次调用传入的参数。`BufferItemConsumer` 还要按 GraphicBuffer 找到 slot，`ConsumerBase` 最终归还的是该 slot 保存的 fence。要确认 HWUI 的读取依赖是否传回了 Producer，还得查设备上的同步实现，看 Producer 再次 dequeue 同一块 buffer 时拿到了什么 fence。判断是否发生数据竞争，则要对照 HWUI 读完这块 buffer 和 Producer 开始重写的时刻。

这一层仍是内核里那两个文件：`drivers/dma-buf/sync_file.c` 提供 fence fd 接口，`drivers/dma-buf/dma-fence.c` 提供 signal、callback 和 wait 语义，讲的只是同步机制本身；某台设备上的 GPU、codec、camera 或 Display fence 为何迟到，还要结合驱动 timeline、vendor service 和硬件轨迹才能回答。

#### Android 12—17 的版本边界

下表按平台列出 TextureView 链路已核实的变化，以及它对分析的含义：

| 平台 | 已核实变化 | 分析含义 |
|---|---|---|
| Android 12 / API 31 | `DeferredLayerUpdater` 已使用 `ASurfaceTexture_dequeueBuffer()`、`AHardwareBuffer` 与 `SkImage` | Android 12 已是当前 HWUI 消费模型的基线，不能只用旧 `updateTexImage()` 名称描述 |
| Android 13 / API 33 | 增加 CTA-861.3 / SMPTE 2086 HDR metadata 读取 | HDR 分析还要检查 dataspace、metadata、宿主颜色策略和 Display 能力 |
| Android 14 / API 34 | listener→TextureLayer→DeferredLayerUpdater→App Window 主拓扑延续 | SurfaceView 的 API 34 alpha/lifecycle 变化不能套到 TextureView |
| Android 15 / API 35 | flag 启用后，`OnSetFrameRateListener` 可把输入流请求传给 View requested frame rate | 仅传递刷新率提示，不保证系统切换到指定刷新率 |
| Android 16 / API 36 | AHardwareBuffer/SkImage 消费与 frame-rate bridge 延续 | 跨版本差异应核对应用、Skia backend、驱动和刷新率策略 |
| Android 17 / API 37 | 当前实现继续处理 crop、transform、dataspace、HDR 和 slot image cache | 现有机制延续到 API 37，不代表它们都在 API 37 新增 |

### 链路级对比：SurfaceView vs TextureView

两者都能向 Producer 提供 `Surface`，差异在于谁消费主体像素，以及它们何时进入 SF layer：

```text
SurfaceView:
Producer → independent BufferQueue/BLAST child → SurfaceFlinger → HWC

TextureView:
Producer → SurfaceTexture → app HWUI sampling → host App Window
         → SurfaceFlinger → HWC
```

这张对比图表明，TextureView 增加的是应用内 Consumer 与宿主采样阶段，通常不会增加一次 CPU 逐像素拷贝。SurfaceView 的主体保持为独立 layer，TextureView 的主体则进入宿主窗口 buffer。

| 维度 | SurfaceView | TextureView |
|---|---|---|
| 主体最终可见对象 | 独立 BLAST child layer | 宿主 App Window buffer 中的一部分 |
| 宿主 RenderThread | 不采样主体；仍处理普通 View 与几何相关工作 | acquire 输入 image，并与其他 View 一起绘制 |
| View 变换 | 受 SurfaceControl、composition order、crop 和 hole-punch 语义约束 | 支持普通 View 的 transform、alpha、clip 与绘制顺序 |
| 帧节奏 | 内容可与宿主 UI 不同 | 新内容要经过一次宿主 HWUI frame |
| HWC | 可以独立评估主体采用 DEVICE 或 CLIENT composition | 只能评估整个宿主 layer |
| protected 内容 | 可建立 secure/protected 独立路径 | 普通 TextureView 不提供 DRM 受保护输出保证 |
| 队列 | 内容队列与宿主队列在 SF 汇合 | 输入队列先由应用消费，再生成宿主队列 |
| trace 重点 | host、container、BLAST child、HWC | 输入 queue、listener、TextureLayer、RT acquire、host BufferTX |

SurfaceView 不一定更快，TextureView 的额外等待也随时机浮动。迁移前我们先回答：

1. 是否需要普通 View 级的旋转、裁剪、滤镜和交叉混合？
2. 是否要求 protected/secure 内容？
3. 主体分辨率和更新频率带来的宿主 GPU/带宽成本能否接受？
4. 页面是否需要主体内容绕开宿主 UI 卡顿继续更新？
5. 目标设备上的 SurfaceView 能否满足层级和动画要求，HWC composition type 是否稳定？

游戏引擎、WebView、Flutter、React Native 或地图框架的名称，说明不了渲染路径：它们可能使用 TextureView、SurfaceView、普通 App Window 或嵌入式 SurfaceControl。我们先确认 layer/BufferQueue 拓扑，再分析引擎线程。

### onFrameAvailable 回调模型

下面是 TextureView 内部 listener 的调用关系，省略了创建 layer 和检查可见性的分支：

```text
SurfaceTexture.setOnFrameAvailableListener(mUpdateListener, mAttachInfo.mHandler)

mUpdateListener.onFrameAvailable(surfaceTexture)
  updateLayer()   // mUpdateLayer = true
  invalidate()    // mark TextureView dirty
```

这段调用关系适用于 TextureView 内部的 listener。应用直接使用 `SurfaceTexture` 时，从 API 21 起可以指定回调 handler；未指定时不能假定回调在哪个线程执行，更不能假定所需的 GL 上下文已经绑定。

#### invalidate 的合并

`invalidate()` 请求重绘。若宿主已有待执行的 traversal，请求可以合并。否则 `ViewRootImpl.scheduleTraversals()` 注册 `CALLBACK_TRAVERSAL`。在使用 VSync 的路径上，只有 `Choreographer` 还没安排帧时才需要申请 VSync。外部每次 queue 和 `vsync-app` 没有一一对应关系。

常见时序如下：

- 通知先于 UI `applyUpdate()`，更新被送入 RenderThread，取帧时输入已入队，当前宿主帧可能采到新内容；
- 通知晚于 UI `applyUpdate()`，且此前没有其他待消费更新，当前宿主帧继续使用旧输入，等待后续宿主 draw；
- 已有待消费更新时，Producer 在 RenderThread 取帧期间又 queue 新 buffer，消费者可能选择更新的输入。通知与输入 frame number 不保证一一对应；
- 宿主当时没有 pending frame，回调触发下一次宿主帧。

先看待更新对象有没有进入目标宿主帧的 `syncFrameState()`，再看取帧循环最后选了哪块输入。`ASurfaceTexture_dequeueBuffer()` 成功时返回 `AHardwareBuffer` 指针，输出参数里有 slot，却没有帧号。能给平台插桩时，可在 `ImageConsumer` 或 `LegacyImageConsumer` 更新 `mCurrentFrameNumber` 的位置记录 `BufferItem.mFrameNumber`、队列和 buffer 身份，再对照循环退出时返回的 buffer。只有应用回调或 `doFrame` 时间时，无法据此认定某个输入帧已被采样。

<!-- gracker-diagram: ed13-03-tv-two-gates-and-coalescing -->
![本次 updater 与实际取帧，分别决定 T 能否进入 H](../../assets/diagrams/ch13/ed13-03-tv-two-gates-and-coalescing.png)

图：先看更新请求有没有赶上 UI 提交，再看输入 T 有没有赶上 RenderThread 取帧。已有待处理请求时，Producer 还可以继续入队，最终选中的 T 可能比触发通知的那帧更新。时间轴只表示先后关系。

#### 尺寸、opaque 与 transform

`onSizeChanged()` 在已有 SurfaceTexture 时调用 `setDefaultBufferSize()`，标记 layer 更新，并通知已注册的 listener。这个默认尺寸（API 15 起可设）要等 Producer 下次申请 buffer 才能生效，视频和相机还会用自己的输出尺寸覆盖它。排查拉伸时先比对实际 buffer 尺寸和 View bounds。自管 EGL 的 Producer 要确保新默认尺寸生效，还需解除旧 EGLSurface 的当前绑定、销毁并重建它。

TextureView 默认假设内容 opaque。`setOpaque(false)` 会改变 HWUI 的 blending 方式，但不会替 Producer 生成正确的 alpha 通道。`setTransform()` 只改变内容在 TextureView bounds 内的采样变换，不改变 View layout 或触摸命中区域；Camera 方向、镜像、center-crop 和触摸坐标应使用同一套映射关系。

<!-- gracker-diagram: ch13-03-54-tv-size-transform -->
![尺寸、内容变换与触摸布局分开](../../assets/diagrams/ch13/ch13-03-54-tv-size-transform.png)

图：默认 buffer size 是建议值，内容 transform 不改变 View 的布局和命中区域。opaque=false 不替 Producer 生成 alpha；方向、crop 与触摸应共用映射依据。

#### frame-rate hint

Android 15—17 的 `TextureView.getTextureLayer()` 在创建 layer 且 `toolkitSetFrameRateReadOnly()` 为真时注册内部的 `SurfaceTexture.OnSetFrameRateListener`（非 SDK 接口），把输入流的 frame-rate 请求转换为 TextureView 的 requested frame rate 与 compatibility。该机制只向系统刷新率策略提供提示，不保证 Display mode 会切换到请求值。我们在 trace 里同时检查 flag、Producer 请求、Window requested rate、FrameRateOverride、Display mode 和其他 layer 的请求。

<!-- gracker-diagram: ch13-03-55-tv-frame-rate-hint -->
![输入帧率请求经 flag 桥接到 View](../../assets/diagrams/ch13/ch13-03-55-tv-frame-rate-hint.png)

图：`toolkitSetFrameRateReadOnly()` 控制监听器的注册。输入流的请求传到 View 后，系统还会结合其他请求决定显示模式。

### Trace 视角

#### 证明 TextureView 拓扑

要确认实际用的是 TextureView 宿主合成链路，我们把下面几项组合起来看：

1. 外部 Producer 的目标是 SurfaceTexture 或由它创建的 `Surface`；
2. 应用 HWUI 中存在 `TextureView`、`TextureLayer`、pending layer update 或 `DeferredLayerUpdater` 相关行为；
3. 新输入沿 `onFrameAvailable → updateLayer/invalidate → 宿主 frame` 传播；
4. RenderThread 取得输入 image，再提交宿主 App Window buffer；
5. SurfaceFlinger layer tree 中没有与该输入 stream 对应的独立可见 buffer layer。

单独出现 SurfaceTexture、EGL swap、MediaCodec、Camera 或宿主 GPU 繁忙，确认不了这条拓扑：普通 HWUI 页面也可能只有一个 App Window layer，应用也可以绕开 TextureView，自己用 OpenGL ES 消费 SurfaceTexture。

#### 建立对象与时间表

我们按下表给每个对象记下身份字段和对应的时间点：

| 对象 | 身份字段 | 时间点 |
|---|---|---|
| 外部 Producer | 进程/线程、目标 queue、frame number | dequeue、填充、queue 和 completion fence |
| SurfaceTexture 队列 | Producer/Consumer、slot、queued/acquired | frame available、实际 acquire 的 frame 和 release old |
| TextureView/TextureLayer | ViewRoot、handler、updater | callback、invalidate、applyUpdate、pending update |
| Host App Window | layer id/name、BLAST queue | doFrame、DrawFrame、宿主 queue、BufferTX 和 latch |
| DisplayFrame | Display token、composition | validate、client target、present/release fence |

SurfaceFlinger layer tree 通常只能帮助确认宿主窗口，列不出应用内的 SurfaceTexture slot。第一套队列我们要从应用/Producer trace、BufferQueue 名、frame callback 或业务 instrumentation（插桩记录）中回溯。

#### 对齐两次生产

我们把以下时间点放在同一条时间轴上：

1. 外部 Producer queue；
2. frame-available callback；
3. `invalidate()` / `scheduleTraversals()`；
4. 宿主 `Choreographer#doFrame()`；
5. UI `TextureView.draw()` / `applyUpdate()`；
6. RenderThread `syncFrameState()` 与 pending layer apply；
7. `ASurfaceTexture_dequeueBuffer()` 循环结束时实际选中的输入，必要时通过平台插桩确认；
8. 宿主 GPU draw 与 host queue；
9. 宿主 BufferTX、SF/HWC 与 Display present。

回调较早到达时，仍要检查待更新对象是否进入目标宿主帧，以及取帧循环实际返回了哪个输入 frame。acquire fence 决定已取得的 buffer 何时可读；尚未 signal 的 fence 还会触发取帧循环的停止条件，应把等待依赖和选择输入分开记录。通知晚于 UI `applyUpdate()`、且该帧没有其他待消费更新时，新请求要等后续宿主 draw。

#### 分开等待位置

我们按等待位置记下它所属的队列和常见上游：

| 等待位置 | 所属队列 | 常见上游 |
|---|---|---|
| 外部 Producer dequeue/swap | SurfaceTexture 输入队列 | HWUI 消费较慢、旧 slot release fence 未完成、Producer 生产过快 |
| RenderThread input wait/import | SurfaceTexture 输入队列 | codec/camera/GPU 未完成、driver ownership/import |
| 宿主 RenderThread dequeue | App Window BLAST 队列 | SF/HWC 未释放宿主 buffer、Display 消费形成背压 |
| SF/HWC 等宿主 acquire fence | App Window BLAST 队列 | 宿主 GPU 尚未完成 TextureView 与 UI 绘制 |

报告“卡在 `dequeueBuffer()`”时，我们必须注明目标队列和 layer；报告“等待 fence”时，必须注明 acquire/release/present 类型和创建者。两套背压可以在同一个可见帧中同时出现。

#### FrameTimeline 与 HWC

从 Android 12 起，采集了 FrameTimeline 的 trace 可以查 `actual_frame_timeline_slice`。先按进程和 `layer_name` 确认宿主窗口，用 `surface_frame_token` 对照应用帧，再用同一行的 `display_frame_token` 找 SurfaceFlinger 的 DisplayFrame。外部输入帧要另查 SurfaceTexture 队列的帧号、时间戳和 fence。

为什么要先分图层？[Perfetto 文档的查询结果](https://perfetto.dev/docs/data-sources/frametimeline)里，NavigationBar 和 Launcher 的 `surface_frame_token` 都是 `3139`，对应的 `display_frame_token` 却分别是 `3142` 和 `3146`。只按 `3139` 配对，就会把不同窗口的显示结果混到一起。

同一示例中，Launcher 的 `on_time_finish` 是 `1`，`present_type` 却是 `Late Present`，同时标有 `Buffer Stuffing`。应用在前一帧显示前持续提交新帧，可能让 buffer 排队。前一帧占用了当前帧原定的 VSync，即使绘制按时完成，显示也可能推迟。

还要看「按时」是按哪个期限算的。Android 17 r1 的 [`FrameTimeline.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp) 在传统分类中识别到 Buffer Stuffing 后，会以上一次 latch 的时刻加上 `displayFrameRenderRate` 对应的一个周期为新期限，重新判断是否按时完成。实验分类也有按显示延迟调整期限的分支。两种分类中哪一种写入主字段，取决于 `use_experimental_jank_classification`。`on_time_finish = 1` 不能单独证明赶上了原始 deadline；要对照 expected 和 actual 轨迹。这里查的是宿主 SurfaceFrame，别和显示帧的 `SurfaceFlinger Stuffing` 混在一起。

TextureView 没有独立的 composition type。宿主 DEVICE 只说明整个窗口 layer 被 HWC 处理，已混入窗口 buffer 的视频矩形没有因此获得独立 Overlay plane。当前 `HWComposer.cpp` 用 `state == 1` 注释为 present succeeded；这个 HAL 返回和保存的 fence 不证明面板完成扫描，也不证明某块外部输入已赶上宿主帧。

### 常见性能问题与优化

#### Producer 已 queue，画面仍旧

我们依次检查回调是否进入宿主 handler、View 是否可见、`invalidate()` 是否并入目标 traversal、UI 是否执行 `applyUpdate()`、RenderThread 选择了哪个输入 frame，以及输入 acquire fence 何时 ready。Producer 按时 queue，只能证明第一套队列已经收到内容。

#### 主线程或宿主帧迟到

TextureView 的新内容要经过宿主帧，因此主线程 I/O、锁竞争、GC 和复杂布局都会延迟 listener 与 traversal。优化时我们应先定位具体的主线程工作；如果业务不需要 View 级混合，也可以根据目标设备数据评估 SurfaceView。`doFrame` 的预算不是固定的 16 ms：高刷新率与动态刷新率设备具有不同 deadline，应使用 FrameTimeline 的 expected/actual 时间判断。

#### RenderThread 或输入 fence 慢

我们先区分 CPU slice、GPU wait 和 driver queue。`DeferredLayerUpdater::fenceWait()` 会根据 SkiaGL/SkiaVulkan 使用不同的 manager；等待可能直接出现在 CPU 上，也可能表现为 GPU-side dependency（GPU 任务间依赖）。随后沿 fence 创建方继续检查 codec、camera、外部 GPU 或 image import；只优化 TextureView draw，覆盖不了这些来源。

#### 外部 Producer dequeue 变长

先查输入队列里有没有空闲 slot，以及是否因尺寸或格式变化重新分配了 buffer。拿到 slot 后，写入前还要满足旧 buffer 的有效 release fence。若 View 变为不可见、内部 listener 已被移除，再核对 HWUI 是否还在取帧。继续全速供帧可能引起阻塞或丢帧；盲目增加 buffer 数量也可能增加内存开销或排队时延。

#### 宿主窗口背压

宿主 RenderThread 的 `dequeueBuffer()` 变长时，先排除分配耗时。若确实在等宿主窗口的空闲 slot，外部输入队列仍可能完全正常。我们先查旧的宿主 buffer 何时归还，再看对应的 release fence 何时 signal。若宿主帧的 `jank_type` 里有 `Buffer Stuffing`，就把相邻几帧的提交、显示时间与宿主队列的 slot 状态对齐，看排队时是否还有可用的 buffer。同时检查 SF/HWC 的合成方式、Display mode 和其他窗口的合成情况。

#### 高分辨率内容导致 GPU/带宽上升

我们读取输入 buffer 的尺寸、format、dataspace、缩放比例和宿主刷新率，并结合 GPU counter（硬件性能计数器）与功耗测量判断。减少无效超采样、按 View 尺寸配置 Producer、降低不必要的 alpha/滤镜，或迁移到独立 Surface，都可能有效。固定的“1080p 每帧多少 MB × 三缓冲”估算，代替不了设备上的实测数据。

#### 黑屏、旧帧与生命周期泄漏

黑屏时我们优先检查硬件加速、SurfaceTexture available/destroyed 状态、Producer connection、Surface 是否已 release、View visibility 和 protected usage。destroyed 返回 `false` 后一直没有 release，可能延迟 native 队列与 GraphicBuffer 的回收；调用 `setSurfaceTexture()` 前未停止旧 Producer，则可能留下无效连接或引发生命周期竞态。

[TextureView 的公开能力表](https://developer.android.com/reference/android/view/TextureView)只把 SurfaceView 列为 DRM 内容的播放路径。普通 TextureView 遇到受保护内容时，播放器可能拒绝配置、显示黑屏或改用安全的 SurfaceView，具体表现取决于 DRM、codec、gralloc 和设备能力。Android 7.0 起支持的[受保护纹理播放](https://source.android.com/docs/core/graphics/arch-st#st_vid_play)要求受保护的上下文和相应的 EGL/GLES 扩展，不能据此推断普通 TextureView 也具备这条路径。

#### 预览跳帧但交互延迟较低

核对 `ASurfaceTexture_dequeueBuffer()` 是否持续选择最新 frame，以及 Producer 供帧频率是否高于宿主消费频率。对于显示预览，这可能是主动丢弃过时内容；对于逐帧处理，则说明 API 选型不合适。中间 frame 没有显示，不足以证明 BufferQueue 损坏。

#### HDR、折叠与坐标错位

TextureView 从 Android 13 起对 HDR 的支持仍有限。能读到 HDR metadata，不等于宿主会按输入的动态范围显示。排查时要同时检查 buffer format、dataspace、CTA-861.3/SMPTE 2086 metadata、宿主 Window color mode、Skia backend 和 Display policy。折叠、多窗口或 cutout（屏幕挖孔）不会为 TextureView 增加专用渲染路径；Window bounds 变化仍通过普通 View layout 与 `onSizeChanged()` 传播。排查画面方向、crop 和触摸坐标时，我们要一起核对 View layout、TextureView content transform 与 Producer transform。

#### 复核清单

分析 TextureView 问题时，我们至少回答这些问题：

1. TextureView 是否处于硬件加速窗口？
2. 谁创建 SurfaceTexture、谁创建并 release `Surface`？
3. destroyed 返回值与资源所有权是否一致？
4. 同一时刻是否只有一个 Producer？
5. 输入 buffer 尺寸、format、dataspace、crop 与 View bounds 是否匹配？
6. frame-available 投递到哪个 Looper，是否被宿主线程延迟？
7. 输入 frame 是否赶上目标 RenderThread layer apply？
8. 输入、宿主与 display 三类 fence 分别属于谁？
9. HWC 看到哪个宿主 layer，是否有人把它误称为 TextureView Overlay？
10. 结论是否限定到具体 Android、应用和 vendor 版本，并有源码或 trace 佐证？

#### 源码锚点

TextureView 部分对应同一组平台与内核版本，重点查阅以下对象：

- [`TextureView.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java)：硬件加速、listener、lifecycle、draw/applyUpdate、visibility 和 frame-rate bridge；
- [`SurfaceTexture.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/SurfaceTexture.java)：公共 Producer/Consumer、callback、release 和应用自管 OpenGL ES 纹理的语义；
- [`TextureLayer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/TextureLayer.java)：native updater、`pushLayerUpdate()` 与 SurfaceTexture 绑定；
- [`DeferredLayerUpdater.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/DeferredLayerUpdater.cpp)：输入 buffer、AHardwareBuffer/SkImage、SkiaGL/SkiaVulkan fence、crop、transform、dataspace 和 HDR；
- [`surface_texture.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/nativedisplay/surfacetexture/surface_texture.cpp)、[`ImageConsumer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/nativedisplay/surfacetexture/ImageConsumer.cpp)、[`LegacyImageConsumer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/nativedisplay/surfacetexture/LegacyImageConsumer.cpp)：循环取帧、acquire fence 与停止条件；
- [`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)、[`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp)：pending layer updates、prepareTree、draw 和宿主 swap；
- [`BufferQueueProducer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp)、[`BufferQueueConsumer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp)：输入队列 slot、acquire/release 与背压；
- [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)、[SurfaceFlinger FrontEnd](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/)、[`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp)：宿主 BufferTX、layer state、validate/present 和 fence；
- [`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)、[`dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)：内核 fence fd 与等待语义；
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)：宿主 SurfaceFrame、DisplayFrame、expected/actual 与 jank 字段。

相关章节：

- [13.4 OpenGL ES、EGL 与 ANGLE](04-opengl-egl-angle.md)
- [2.8 BufferQueue、Gralloc 与 Sync Fence](../../part1-fundamentals/ch02-rendering/08-bufferqueue-gralloc-sync-fence.md)
- [2.9 SurfaceFlinger 合成、FrontEnd 与事务队列](../../part1-fundamentals/ch02-rendering/09-surfaceflinger-frontend-transaction.md)

## 小结

SurfaceView 让主体内容保留独立 BufferQueue 和 SurfaceFlinger layer，TextureView 则让外部内容先经 SurfaceTexture 被宿主 HWUI 采样。前者的关键在内容 buffer、container 几何与 hole-punch 的同步，后者的关键在输入队列、宿主帧与第二次 buffer 提交。

选型时我们先确认 protected/secure、View 级变换、独立节奏和目标设备 HWC 能力；诊断时分别对齐 Producer、两套队列、acquire/release fence、宿主或独立 layer 与 display present。组件名直接推断不出 Overlay、固定延迟或性能高低。
