---
title: Android View 渲染管线与分析方法
chapter: '13.1'
section: '13.1'
status: finalized
applicable_versions: Android 9 (API 28) - Android 17 (API 37)
last_verified_against: AOSP android-17.0.0_r1 View / HWUI / BLASTBufferQueue / SurfaceFlinger / Composer3 + Perfetto android-17.0.0_r1; SQL synthetic trace and diagram review 2026-12-15
confidence: high
tags:
  - rendering-pipeline
  - blast
  - surfaceflinger
  - hwui
  - surfaceview
  - textureview
  - vulkan
  - opengl-es
related_chapters:
- '2.4'
- '2.9'
- '2.8'
- '14.7'
- '14.10'
- '14.13'
- '15.15'
- '16.1'
- '13.2'
- '2.14'
- '13.3'
- '13.4'
- '13.5'
- '2.1'
consolidated_from:
- src/part2-performance/ch13-rendering-pipelines/20-pipeline-analysis-methodology.md
- src/part2-performance/ch13-rendering-pipelines/01-pipeline-overview.md
- src/part2-performance/ch13-rendering-pipelines/02-android-view-standard.md
sources:
- type: internal-reference
  path: rendering_pipelines/S01_rendering_types_overview.md
  role: App 出图类型公共基线、12 个显示锚点与版本演进
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java
  role: 帧调度与五类 callback 顺序
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
  role: Traversal、batched input 与 HWUI 交接
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
  role: BufferItem 到 SurfaceControl transaction 的转换
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.h
  role: BufferTX pending-buffer counter 语义
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
  role: transaction readiness 与 latch-unsignaled 条件
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
  role: validate、presentOrValidate、present 与 fence
- type: perfetto
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/prelude/after_eof/events.sql
  role: actual_frame_timeline_slice schema
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java
  role: Android 17 producer throttling 的查询、控制与诊断边界
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6
  role: dma-buf、dma-fence、sync_file 与 DRM/KMS 的统一 kernel 锚点
- type: internal-reference
  path: rendering_pipelines/S02_aosp_standard_type.md
  role: 标准 HWUI 页面分型、完整证据链与版本演进
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java
  role: VSync callback、五阶段 doFrame 与 buffer stuffing recovery
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
  role: Traversal、同步屏障与 HWUI 入口
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
  role: UI thread unblock、syncFrameState 与 RenderThread draw
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp
  role: HWUI draw、FrameTimeline 信息与 ADPF hint session
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp
  role: BufferQueue slot 状态与 dequeue/queue 约束
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
  role: BufferItem transaction、release channel 与 buffer wait callback
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
  role: SurfaceFrame actual end、DisplayFrame 与 jank 分类
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
  role: HWC skip-validate、present 与 release fence
- type: perfetto
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/prelude/after_eof/events.sql
  role: FrameTimeline SQL table schema
- type: official
  path: https://developer.android.com/develop/ui/compose/phases
  role: Compose Composition、Layout 与 Drawing 阶段
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6
  role: 调度、cpuset、uclamp、cpufreq、dma-buf 与 sync_file 的统一 kernel 锚点
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java
  role: 独立 Surface 的层序、弃用迁移、透明度与模糊区域
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/api/current.txt
  role: 公开的 VSync 重载与 Surface、SurfaceView 的 API 开关
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp
  role: 额外 acquire 条件与 release fence 保存位置
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/TransactionHandler.cpp
  role: 事务队列与未就绪 buffer 的候选选择
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/PresentOrValidate.aidl
  role: Composer3 的 Presented 和 Validated 两个返回值
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/ReleaseFences.aidl
  role: 有释放依赖的 layer 集合
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/PresentFence.aidl
  role: 显示反馈及特定电视设备的图层例外
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Output.cpp
  role: CLIENT 复用、释放依赖合并与替换
- type: perfetto
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/proto/frame_timeline_event_parser.cc
  role: Expected 去重、呈现分类与 Is Buffer? 参数
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/tracing
  role: 两种 Compose 追踪的版本要求、开销与计时限制
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/stability/strongskipping
  role: 强跳过的编译器版本及适用对象
last_verified: '2026-12-15'
last_source_verified_at: '2026-12-15'
last_idle_audit_at: '2026-10-31'
last_rework_at: '2026-12-15'
last_consolidated_at: '2026-08-24'
---

# Android View 渲染管线与分析方法

遇到渲染问题，我们先确定 Producer、Surface、layer（合成图层）和合成位置，再沿具体线程与 fence（同步完成信号）往下分析。标准 View 管线在这里只充当分类基线，SurfaceView、TextureView、Flutter、Camera 和视频会改变其中若干节点。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

## 按 Producer、Surface 与合成位置分类

### 为什么需要理解渲染管线

在 Perfetto 里看到一帧超时，我们先回答三个问题，再去看各段 trace slice（追踪时间区间）有多长。一上来就盯着最长的那段，容易把原因归到错误的阶段：

1. 谁在生产本帧 buffer（图像缓冲区）？
2. buffer 写入哪个 `Surface`，是否形成独立 layer？
3. 本帧在哪里合成，又在哪个时刻完成 present（帧呈现）？

第一问的答案在 Producer 一侧。Producer 指生成并提交 buffer 的组件：标准 App Window 通常由 HWUI 的 RenderThread 生产 buffer，HWUI 也就是 Android 的硬件加速 UI 渲染器；SurfaceView、Camera、Video、WebView、Flutter、游戏和 React Native 则可能把生产工作交给引擎线程、解码器或硬件模块。BufferQueue 则架在 Producer 与读取 buffer 的 Consumer 之间，负责传递数据。

生产之外，系统侧还有三个角色：SurfaceFlinger（SF）组织各个 layer，HWC（Hardware Composer，硬件合成器）选择硬件合成路径，FrameTimeline 记录预期帧与实际帧的时间。不同出图类型在线程、layer 数量、合成位置与 FrameTimeline 覆盖程度上的差别，就是我们分类的起点。

`queueBuffer()` 成功，说明 Producer 已把 buffer 交回队列。SF 在 `latch` 时采纳新 buffer。HWC 可以先返回 `present fence`，等它发出信号，才有这一轮显示的时间反馈。比如 trace 里 `queueBuffer()` 还没返回，SF 侧的计数就变了，原因可能是 Producer 通知 Consumer 后又进入了等待。

分析深入到 dma-buf（跨设备共享 buffer 的内核机制）、sync_file（把同步 fence 暴露为文件描述符的接口）、DRM/KMS（内核显示与模式设置子系统）或调度器时，我们回到导语里的内核基线核对。单个内核函数解释不了 Framework 选了哪条显示路径。

### 用四个坐标识别出图类型

光看框架名称，定不下 trace 里的图形路径。`SurfaceView`、`TextureView`、WebView、Flutter 和 Compose 都是 API 或框架名称，同一个名字底下可能藏着不同的宿主和队列：同一个 Flutter 页面可能用 `SurfaceView` 或 `TextureView` 作宿主，嵌入的 Platform View（嵌入 Flutter 的原生平台视图）还可能改变 layer 拓扑。播放器用 `SurfaceView` 时，独立 layer 也可以走 BufferQueue。遇到 tunneled 播放，再查它是否使用了绕开普通 buffer 队列的 sideband stream。所以要确定路径，还得看页面实际用到的宿主和队列。

每次分析，我们先固定四个坐标：

| 坐标 | 要确认的对象 | Trace 或源码证据 |
|---|---|---|
| Producer | HWUI RenderThread、GL/Vulkan thread、Chromium、Flutter raster thread（光栅化线程）、Camera HAL（相机硬件抽象层）、MediaCodec、游戏引擎或其他模块 | 线程 slice、GPU submission（命令提交）、decoder/camera 事件 |
| 输出目标 | App Window、独立 `Surface`、`SurfaceTexture`、swapchain（轮换使用的一组可显示 buffer）、离屏 `HardwareBuffer` 或 sideband stream | BufferQueue、ANativeWindow（NDK 窗口接口）、SurfaceControl、layer dump |
| layer 拓扑 | 内容进入宿主窗口，还是形成一个或多个独立 child layer | layer parent、relative layer、Z-order（前后叠放顺序）、`BufferTX` |
| 合成与 present | 宿主 HWUI 采样、SurfaceFlinger CLIENT composition（用 GPU 合成）、HWC DEVICE composition（由显示硬件合成）或专用媒体路径 | RenderEngine（SurfaceFlinger 的 GPU 合成引擎）、composition type、HWC、present fence |

线程名告诉我们的是某段代码在哪条线程执行；确认渲染类型时，我们还要用对象标识把线程、swapchain/BufferQueue、SurfaceControl 和目标 layer 对到同一条路径。比如看到 `GLThread`，要再确认它是否写入独立 layer；看到 `SurfaceView` 对象，要再确认本帧是否被 HWC 作为 overlay（独立硬件图层）处理。

### 版本与架构对照表

Android 9 到 Android 17 的图形栈，用“Legacy”与“BLAST”二分来讲太粗了。对 trace 更有帮助的写法，是逐版本标出可以用哪些对象和观测方法。这里先统一两个词：BLAST 指协调窗口 buffer 更新与 `SurfaceControl.Transaction` 提交的机制，Legacy 是对更早 BufferQueue/layer 路径的概括称呼。

| 平台 | 公共显示主线 | Trace 判读要点 |
|---|---|---|
| Android 9 / API 28 | App Window 常见传统 BufferQueue producer/consumer 路径 | 不应期待 BLAST 或 FrameTimeline；以 `Choreographer`、HWUI、`queueBuffer`、SF/HWC slice 为主 |
| Android 10 / API 29 | `SurfaceControl.Transaction` 能力扩展，该 tag 的 libgui 尚无 BLASTBufferQueue，App Window 按当时 BufferQueue 路径分析 | 不要只凭系统版本断定采用 BLAST，要以进程内对象和 trace 为证 |
| Android 11 / API 30 | BLAST 进入平台主线，窗口 buffer 与 layer transaction 的组织方式开始改变 | 旧资料中的 `BufferStateLayer` 只适合对应旧源码 tag，不能拿来解释 Android 17 的 FrontEnd（layer 状态处理阶段） |
| Android 12 / API 31 | BLAST 与 FrameTimeline 构成现代 trace 基线 | 标准 App Window 可用 SurfaceFrame/DisplayFrame token（跨阶段关联一帧的标识）对齐；独立 Surface 仍需 layer、BufferQueue 与 fence 证据 |
| Android 13 / API 33 | `AutoSingleLayer` 下的 latch-unsignaled 策略成为重要边界 | acquire fence 尚未 signal（发出完成信号）时，符合条件的 buffer 也可能先被采纳；硬件读取仍要遵守同步约束 |
| Android 14 / API 34 | 公共 Choreographer→HWUI→BLAST→SF→HWC 骨架延续；SurfaceView 支持中间 alpha 值及生命周期策略 | 在窗口上方时 alpha 作用于 Surface，下方时作用于宿主打孔区，重叠时可能混合异常。Surface 生命周期默认跟随可见性，也可改为跟随挂接状态 |
| Android 15 / API 35 | Window/SurfaceView 源码与 API 面开始提供 desired HDR headroom（SDR 白场以上的 HDR 亮度余量），15、16 的 r1 签名带 `limited_hdr` 开关 | Android 17 r1 的这两个签名已不带该开关。Window 与 SurfaceView 分别请求；实际余量还受色深、显示能力和环境影响 |
| Android 16 / API 36 | SurfaceView 源码增加整数 `compositionOrder`，r1 API 签名带 `@FlaggedApi`；公共主线延续 | 多 Surface 页面要记录 parent、relative layer、flag 状态与 Z-order |
| Android 17 / API 37 | 锚定 FrontEnd `RequestedLayerState` / `LayerSnapshot`、预测 present time、现行 BLAST/HWC 路径；SurfaceView blur region 与 `compositionOrder` 仍带 flag 边界 | 源码按 `android-17.0.0_r1` 的对象名解释；旧 `DispSync`、固定 phase offset（相位偏移）和逐个旧 Layer latch 模型不能直接套用 |

BLAST 改变了 buffer 与窗口状态进入 SF 的方式，Producer/Consumer 分工和 acquire/release fence 仍然适用。版本分界可对照 [Android 10 libgui 目录](https://android.googlesource.com/platform/frameworks/native/+/android-10.0.0_r1/libs/gui/)、[Android 11 BLAST](https://android.googlesource.com/platform/frameworks/native/+/android-11.0.0_r1/libs/gui/BLASTBufferQueue.cpp) 和 [Android 13 默认 latch 策略](https://android.googlesource.com/platform/frameworks/native/+/android-13.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)。设备可以覆盖默认策略。

多层视频页要特别留意 [SurfaceView 的层序接口](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java#930)。在 Android 16、17 的 r1 签名中，`setZOrderMediaOverlay()`、`setZOrderOnTop()` 的弃用标记和替代接口 `setCompositionOrder(int)` 受不同开关控制。先确认目标 SDK 和设备支持新接口。非负值在窗口上方，负值在下方；同级 SurfaceView 中值大的在上，同值的相对顺序未定义。

沿用旧接口时，两者互相覆盖。`setZOrderMediaOverlay()` 要在窗口挂接前调用；`setZOrderOnTop()` 也应在挂接前设置，应用以 API 30 或更高版本为目标且底层 Surface 已创建时才支持动态切换。r1 的 `setBlurRegions()` 另有开关，区域坐标相对 SurfaceView，每次调用会替换旧区域，尺寸变化后要更新。

### 典型模式对比

把四个坐标套到常见页面上，就得到下面的主干模式；每一行还标注了这类模式容易误判的点：

<!-- gracker-diagram: ch13-01-04-host-or-child -->
![宿主采样与独立 Layer 的区别](../../assets/diagrams/ch13/ch13-01-04-host-or-child.png)

图：标准 UI、TextureView 与 SurfaceView 的合成位置不同。独立 Layer 拿不拿到 overlay，要看现场合成结果；TextureView 的成本是纹理采样，按采样路径计，把它笼统写成固定 CPU 拷贝就走偏了。

| 模式与章节 | Producer 与输出对象 | 合成位置 | 容易误判的点 |
|---|---|---|---|
| 标准 Android View<br>本篇 | MainThread 准备状态，HWUI RenderThread/GPU 产出<br>→ 宿主 App Window | SF 与 HWC 协商 DEVICE 或 CLIENT | MainThread `draw()` 结束不等于 buffer 已提交 |
| Software / 离屏<br>[13.2](02-android-software-offscreen-mixed-rendering.md)、[13.6](06-surfacecontrol-hardwarebuffer-renderer.md) | `lockCanvas()` 线程、CPU raster（CPU 光栅化）或离屏 GPU<br>→ 可见 Surface 或离屏 buffer | 可见目标进入 SF/HWC；离屏目标由下游消费 | “软件绘制”不等于没有 BufferQueue；离屏完成 fence 也不是 present fence |
| 混合渲染<br>[13.2](02-android-software-offscreen-mixed-rendering.md) | 宿主 HWUI + 一个或多个独立 Producer<br>→ App Window 与 child layer 并存 | SF/HWC 合成多个 layer | 不能用宿主窗口一条 FrameTimeline 代表所有独立 Surface |
| 多窗口<br>[2.14](../../part1-fundamentals/ch02-rendering/14-multiwindow-desktop-rendering.md) | 独立应用窗口通常各有 ViewRoot/Surface；线程可能同进程共享，也可能跨进程<br>→ 多个 Window layer | 每个 display 分别组织输出 | “多窗口必定同一主线程串行”只适用于部分同进程场景 |
| SurfaceView<br>[13.3](03-surfaceview-textureview-pipelines.md) | 解码器、Camera、GL/Vulkan 或其他 Producer<br>→ 独立 child Surface/layer | 常由 SF/HWC 与宿主拼层 | 独立 layer 有利于 overlay，但不保证低延迟或 DEVICE composition |
| TextureView<br>[13.3](03-surfaceview-textureview-pipelines.md) | 外部 Producer 向关联 `SurfaceTexture` 的 Surface 提交 buffer<br>→ 内容作为纹理进入宿主 View 树 | 宿主 HWUI 再采样到 App Window | 要求硬件加速窗口，软件绘制时不显示内容。仅看到 SurfaceTexture 不能认定用了 TextureView |
| OpenGL ES<br>[13.4](04-opengl-egl-angle.md) | GL thread / engine thread<br>→ EGL window surface 对应的原生窗口 | 按目标区分独立 layer 与宿主采样 | `eglSwapBuffers()` 返回不代表 GPU 写完或已经 present |
| Vulkan<br>[13.5](05-vulkan-hwui-multi-queue.md) | engine/render thread<br>→ `VkSwapchainKHR` 对接 ANativeWindow | 取决于窗口对应的 Consumer | CPU 成本要结合引擎、同步和驱动分析 |
| WebView<br>[13.9](09-webview-rendering.md) | Chromium renderer/compositor、Viz（Chromium 的显示合成服务）与宿主进程协作<br>→ Chromium surface 与宿主窗口组合，具体拓扑依实现而定 | Chromium 合成后进入 Android 显示链 | 多进程模式下还要看沙箱 renderer，不能假定总有独立 GPU 进程 |
| Flutter<br>[13.7](07-flutter-rendering-pipeline.md) | UI/raster/platform thread 与 Impeller/Skia 渲染后端<br>→ 宿主可用 SurfaceView 或 TextureView；Platform View 再增加分支 | 按实际宿主和嵌入方式确认哪些内容独立成层 | 框架名不能确定宿主 render mode（渲染承载方式），线程组织还随 Flutter/Engine 版本变化 |
| Camera<br>[13.10](10-camera-pipeline.md) | Camera HAL、ISP（图像信号处理器）与应用/系统消费者<br>→ 预览 Surface、ImageReader、编码器等多消费者 | 预览常通过独立 layer 参与合成 | request/result 完成不等于预览已 present |
| Video / HWC<br>[13.11](11-video-overlay-media3-codec-pipeline.md) | MediaCodec、解码器、播放器<br>→ SurfaceView buffer queue 或 tunneled/sideband 路径 | 普通队列查 DEVICE/CLIENT；SIDEBAND 需硬件能力支持，切回 DEVICE/CLIENT 不保证正确显示 | 解码完成、releaseOutputBuffer 与上屏时间不是同一边界 |
| 游戏引擎<br>[13.12](12-game-engine.md) | game/render thread、GL/Vulkan queue<br>→ ANativeWindow swapchain，可能叠加独立 UI/video layer | SF/HWC | 平均 FPS 会掩盖 frame pacing（帧输出节奏）、queue depth（排队帧数）与 present 抖动 |
| Compose<br>[13.8](08-compose-rendering-pipeline.md) | Compose runtime 与 UI thread 生成状态，HWUI RenderThread/GPU 产出<br>→ 默认仍是宿主 App Window | SF/HWC | recomposition（重组）、layout、draw 与 GPU 提交属于不同阶段 |
| React Native<br>这里只给分型基线 | 新架构下，JS、Fabric 与宿主 UI 协作，普通 View 由 HWUI 出图；第三方原生组件可另建 Surface<br>→ 标准 View 树或 SurfaceView/TextureView 分支 | 取决于宿主与原生组件拓扑 | JS 工作结束不能代表 present |

[13.6 SurfaceControl 与 HardwareBufferRenderer](06-surfacecontrol-hardwarebuffer-renderer.md) 与 [13.4 OpenGL ES、EGL 与 ANGLE](04-opengl-egl-angle.md) 分别解释 layer 控制和 GLES→Vulkan 翻译。[2.14 多窗口、PiP 与桌面模式渲染管线](../../part1-fundamentals/ch02-rendering/14-multiwindow-desktop-rendering.md)、[2.2 帧率、刷新率与显示模式选择](../../part1-fundamentals/ch02-rendering/02-framerate-refresh-display-mode.md)、[13.13 Android 17 / Android XR 空间 UI 与环境资产渲染性能](13-android-xr-spatial-ui-rendering.md) 继续分析 window/display 分支。本节后半给出所有路径共用的采集与记录步骤。

#### 快速识别当前管线

拿到一段 trace，我们可以先做四项检查：

1. 找到目标 Window、Surface 和 layer，确认是一层还是多层。
2. 找到 Producer：MainThread/RenderThread、GL/Vulkan thread、解码器、Camera、Chromium、Flutter raster thread 或其他引擎线程。
3. 确认提交点：`queueBuffer`、BLAST buffer transaction、SurfaceControl transaction（图层状态更新）或硬件模块输出。
4. 确认合成与显示：latch、composition type（合成类型）、RenderEngine、HWC、FrameTimeline 和 present feedback（显示结果反馈）。

这四项检查做完，当前管线基本就能定下来。线程名在其中只是线索，定案靠的是线程、队列与目标 layer 的对象对应。

### 阅读路径

App 滑动卡顿，我们从本篇开始；有视频、地图或相机预览时，再读 [13.2 Android 软件、离屏与混合渲染路径](02-android-software-offscreen-mixed-rendering.md) 和 [13.3 SurfaceView 与 TextureView 渲染管线](03-surfaceview-textureview-pipelines.md)。

音视频开发者可以按 [13.11 视频 Overlay、Media3 与专业编解码管线](11-video-overlay-media3-codec-pipeline.md) → [2.2 帧率、刷新率与显示模式选择](../../part1-fundamentals/ch02-rendering/02-framerate-refresh-display-mode.md) 阅读。播放器卡顿，光查刷新率往往不够，还要对齐解码输出、buffer timestamp（内容时间戳）、acquire fence、latch 和 present。

游戏与自研引擎可以按 [13.4 OpenGL ES、EGL 与 ANGLE](04-opengl-egl-angle.md) / [13.5 Vulkan 原生管线与 HWUI 多队列](05-vulkan-hwui-multi-queue.md) → [13.12 Android 17 游戏引擎渲染链路](12-game-engine.md) → 本节的分析方法阅读。要同时观察 game/render thread、GPU queue、swapchain 深度、FrameTimeline、Game Mode 与温控。

Framework 工程师可先读前面的公共主线，再看 [13.6 SurfaceControl 与 HardwareBufferRenderer](06-surfacecontrol-hardwarebuffer-renderer.md)、[2.2 帧率、刷新率与显示模式选择](../../part1-fundamentals/ch02-rendering/02-framerate-refresh-display-mode.md) 和 [13.5 Vulkan 原生管线与 HWUI 多队列](05-vulkan-hwui-multi-queue.md)。遇到 vendor（设备或芯片厂商）显示问题时，还要补充 Composer HAL、display driver（显示驱动）和面板侧的记录。

### 公共主线：十二个检查点

要把不同 Producer 的路径放到同一组检查点上比较，先得有一个公共骨架。我们先把标准 App Window 压缩成十二个检查点：

`VSYNC-app → doFrame → syncAndDrawFrame → dequeueBuffer → GPU submit → queueBuffer → BLAST transaction → SF snapshot/latch → HWC strategy → 可选 CLIENT composition → present → present feedback`

这十二个点是跨路径比较用的坐标。实际动作可能重叠执行，特殊 Producer 也可能只走其中几段，所以在一帧里未必凑齐完整的 HWUI slice。标准 View 的逐调用链解释放在后文；这里只保留比较不同 Producer 所需的公共检查点。

| 检查点 | 先回答的问题 | 不能据此断言 |
| --- | --- | --- |
| `VSYNC-app` | SF 的 EventThread 何时收到 VSync 回调 | 目标进程已经收到事件或上了 CPU |
| `doFrame` | 哪类 callback（帧回调）或前序消息占用预算 | GPU 一定正常或异常 |
| `syncAndDrawFrame` | UI 状态何时交给 RenderThread | buffer 已提交或显示 |
| `dequeueBuffer` | Producer 是否拿到候选 slot（缓冲区槽位）及其 release fence | 等待一定由 buffer 数不足造成 |
| GPU submit | 命令何时进入 GPU queue | submit 返回即 GPU 完成 |
| `queueBuffer` | slot、元数据和 production fence（Producer 完成写入的同步信号）何时交回 | SF 已采纳像素 |
| BLAST / `BufferTX` | 前者如何提交，后者何时计入 SF 的待处理更新 | 每次通知都立即提交，或 acquire fence 已满足 |
| snapshot / latch | SF 在这次合成中采纳哪个 layer 状态和 buffer | Android 13+ 的 buffer 已可读 |
| HWC strategy | 本帧采用哪种 composition type | 结果由 API 名称固定决定 |
| CLIENT composition | RenderEngine 新绘制了 client target（GPU 合成目标），还是复用了已有内容 | 看到 CLIENT 就能断定本帧有新绘制 |
| present / release | HWC 何时接收输出、何时归还 layer buffer | panel（物理显示面板）已完成光学响应 |
| present feedback | display 到达 Android 可观测显示边界 | 单个 layer 的 release 时间 |

### 统一分析方法

分清类型是第一步；要定位一帧的问题，我们还得把观察、关联和结论分开，落到可核对的对象上。

#### 先区分事实、关联与结论

我们把一次观察按层次分开写，每一层配一个例子，并标明它离确认根因还有多远：

| 层次 | 示例 | 是否足以确认根因 |
| --- | --- | --- |
| 观察事实 | 目标窗口的 `dequeueBuffer()` 比相邻帧长 | 否 |
| 时间关联 | 等待期间，旧 buffer 的 release fence 还没 signal | 不能据此判断选槽在等这个 fence |
| 因果结论 | 同一队列没有可选 slot，Producer 进入 `waitForBufferRelease()`；Consumer 归还 slot 后，重试选槽成功 | 能解释这次选槽等待。要追到 HWC，还得查该 buffer 的持有方和释放路径 |

“同一时间发生”离“前者导致后者”还差一步：对象身份对上之前，长 slice 先列为候选。

#### Step 1：锁定对象与路径

我们先建立一张对象记录表：

| 字段 | 用途 |
| --- | --- |
| package、UID、PID、关键 TID | 用应用包名、UID（应用身份标识）、PID（进程 ID）和 TID（线程 ID）锁定 Producer 与线程 |
| displayId、mode、刷新率 | 区分内外屏、虚拟显示和显示模式切换 |
| Window、Surface、layer id | 对齐 WindowManagerService（WMS）、SurfaceFlinger（SF）、Perfetto 与 Winscope（窗口和图层检查工具） |
| parent、Z-order | 确认宿主内容和独立 child layer |
| BufferQueue / BLAST | 对齐 dequeue、queue 与 `BufferTX` |
| surface/display token | 对齐 App SurfaceFrame 与 SF DisplayFrame |
| 输入动作与时间窗 | 锁定用户看到的目标帧 |

控件或框架名给出的是候选；要定案，我们还得用 Producer、输出 `Surface`、layer 拓扑和合成结果来验证。

#### Step 2：记录 Producer、Consumer 与 fence 的关系

我们按路径逐行看：谁在生产、第一接收点在哪、SurfaceFlinger 侧对应哪个对象。

| 路径 | Producer | 第一接收点 | SF 主要对象 |
| --- | --- | --- | --- |
| 标准硬件加速 View / Compose（r1） | HWUI RenderThread / GPU | 应用进程内 BLAST | 宿主窗口 transaction |
| SurfaceView | codec、Camera、GL/Vulkan 等 | r1 常规队列路径上的独立 BLAST Consumer | 独立 child layer |
| TextureView | codec、Camera、GL | App 内 `SurfaceTexture` | HWUI 采样后的宿主窗口 |
| WebView | Chromium 与宿主 HWUI | functor（把 Chromium 绘制接入 HWUI 的桥接对象）或 child Surface | 以现场拓扑为准 |
| HardwareBufferRenderer（API 34 起） | HWUI RenderThread / GPU | 调用方 `HardwareBuffer` | 消费结果前须确认 `RenderResult.SUCCESS` 并等待 `SyncFence`。关闭渲染器不会关闭传入的 buffer，另行送显才涉及 SF |

三类 fence 各回答一个问题：acquire fence 说明“buffer 何时可读”，release fence 说明“buffer 何时可复用”，present fence 说明“这次显示合成何时得到呈现反馈”。顺着这组关系，我们把两类常见现象分开查：`dequeueBuffer` 长时间等待时，检查同一队列的可用 slot、Consumer 持有量和上一轮 release；`BufferTX` 积压时，检查 transaction readiness（事务是否满足处理条件）、acquire 的状态，以及 buffer 最终被 latch 还是 drop（丢弃）。

队列加深可能增加 buffer 内存占用。如果排队的帧数增多，延迟也可能随之增加。只调高队列上限，内存占用和延迟都未必会变，动手前先看实际排队的帧数有没有增加。

<!-- gracker-diagram: ed13-01-fence-ownership-and-optical-boundary -->
![acquire 管可读，release 管复用，present 管显示反馈](../../assets/diagrams/ch13/ed13-01-fence-ownership-and-optical-boundary.png)

图：slot 归还、收到 release 通知和允许安全覆写可能是三个时刻。先看 slot 状态，再沿着这块 buffer 的 release fence 查下次写入。display 的 present fence 则要和同一次显示合成对齐。

`Surface.isProducerThrottlingEnabled()` 查的是 EGL/Vulkan Producer 的 CPU 节流配置。Android 17（API 37）r1 的查询和设置接口都带 `bq_producer_backpressure_control` 开关，原生窗口无效时可抛出 `IllegalArgumentException`。EGL/Vulkan Producer 默认开启这项节流，但 HWUI 的 [`CanvasContext`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp#342) 成功绑定且持有原生 Surface 时会请求关闭它。

配置和实际等待要分开看。r1 的 [EGL 分支](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp#1223)先通知 Consumer，再按条件等待上一次提交的写完成 fence。即使设置了 `setProducerThrottlingEnabled(false)`，异步模式仍会节流，EGL 在 `mDequeueBufferCannotBlock` 为真时也会保留这次等待。查到 `queueBuffer()` 很长，先看时间花在 Consumer 回调里，还是花在 `Throttling EGL Production` 等待上。

关闭这项节流不改变帧率投票，也不会消除 dequeue 或 Vulkan 获取下一张图像时的背压。[Surface 文档](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java#1250)建议 Vulkan 应用关闭这项节流并自行正确同步，不要依赖偶然的 CPU 停顿。

#### Step 3：对齐同一帧

采集 trace 时，要覆盖目标 App、SF、`system_server` 和上游 Producer 的线程调度，以及 gfx/view/wm 图形类别、FrameTimeline、BufferQueue/SF、GPU 与设备可提供的 HWC/Display 轨迹；layer 层级和 transaction 变化可配合 Winscope 检查。

| 轨道 | 重点 |
| --- | --- |
| App / RenderThread / 引擎 | `doFrame`、draw、dequeue/queue、GPU submit |
| codec / Camera / Chromium / Flutter | 非标准 Producer 的节奏 |
| BufferQueue / BLAST | queue 周转、transaction、`BufferTX` |
| SurfaceFlinger | transaction、snapshot/latch、RenderEngine |
| FrameTimeline | expected/actual（预期/实际时间）、surface/display token、jank type（卡顿类型） |
| GPU / HWC / Display | 异步执行、composition type 与 present |

我们按“锁定 token（跨阶段关联帧记录的标识）/layer → 帧开始 → CPU/GPU 生产 → transaction 到达 → acquire/latch → SF/HWC/present → 上一帧 release”的顺序复原路径。相邻帧会重叠，光看时间是否接近，容易把对象配错。

先把 `com.example.app` 换成现场进程名。这条 Perfetto SQL 按时间从新到旧列出最多 20 条有具体 `jank_type` 标记、已经结束的 SurfaceFrame，方便我们挑出要追的 layer。它也会列出丢帧等记录，返回行数算不出卡顿率。

```sql
INCLUDE PERFETTO MODULE android.frames.timeline;

WITH expected_unique AS (
  SELECT upid, surface_frame_token,
         MIN(id) AS expected_id, MIN(ts) AS expected_ts,
         MIN(dur) AS expected_dur
  FROM expected_frame_timeline_slice
  WHERE surface_frame_token IS NOT NULL
  GROUP BY upid, surface_frame_token
  HAVING COUNT(*) = 1 AND MIN(dur) >= 0
)
SELECT p.name AS process_name, a.upid, a.id AS actual_id, a.layer_name,
       a.surface_frame_token, a.display_frame_token,
       e.expected_id, e.expected_ts, e.expected_dur,
       a.ts AS actual_ts, a.dur AS actual_dur,
       EXTRACT_ARG(a.arg_set_id, 'Is Buffer?') AS is_buffer,
       a.prediction_type, a.jank_type, a.jank_tag, a.present_type, a.on_time_finish
FROM actual_frame_timeline_slice AS a
JOIN process AS p ON a.upid = p.upid
LEFT JOIN expected_unique AS e
  ON a.upid = e.upid
 AND a.surface_frame_token = e.surface_frame_token
WHERE p.name = 'com.example.app'
  AND a.surface_frame_token IS NOT NULL
  AND a.layer_name IS NOT NULL AND a.layer_name != ''
  AND a.dur >= 0
  AND a.jank_type NOT IN ('', 'None', 'Unspecified')
ORDER BY a.ts DESC
LIMIT 20;
```

r1 的 [Perfetto 解析器](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/proto/frame_timeline_event_parser.cc#424)按 `upid + surface_frame_token` 给 Expected 去重。同一进程的多个 layer 可能共用一份预测，Expected 上的名字只来自最先记录的那一层。如果把 layer 名也写进 JOIN，其他层就会丢掉预测。这里按 `actual_id` 保留各层记录，只关联唯一且完整的 Expected。`expected_id` 为 NULL 时，先查预测是否缺失、未结束或异常重复。

`Late Present` 是 `present_type` 的值，回答这一帧呈现得晚不晚。`jank_type` 可以包含 `Buffer Stuffing` 等多个分类，`jank_tag` 是解析器用于展示的标签。要找晚呈现，用 `present_type = 'Late Present'` 替换上面的 `jank_type` 条件，别在 `jank_type` 里搜这个名字。

#### Step 4：按模式归因

我们按模式逐行看，每种模式主要靠哪些记录支撑，又有哪些结论得另找依据。

| 模式 | 主要证据 | 不能直接推断 |
| --- | --- | --- |
| 主线程 / RenderThread CPU 重 | expected/actual 与明确 CPU 子段一致 | 整段 wall time（实际经过时间）都是 GPU |
| App GPU 晚完成 | submit 不晚，GPU stage（执行阶段）或 acquire readiness（可读取条件）较晚 | `queueBuffer` 返回等于完成 |
| Buffer 队列阻塞 | dequeue 与同队列 release/Consumer 对上 | 只需增加 buffer |
| Producer 抖动 | codec/Camera/引擎 cadence（输出间隔）不稳 | SF 复用旧 buffer 就是 SF 卡顿 |
| SF CPU/GPU 超预算 | SF actual、CPU/GPU 与 jank type 相互印证 | SF actual 全属主线程 CPU |
| HWC 路径变化 | composition type、client target、GPU/功耗同变 | SurfaceView 必然获得 DEVICE |
| 显示后段延迟 | App、latch、composition 按时，present 晚 | framework trace 覆盖面板响应 |
| VRR 口径错误 | 内容帧率、render rate、refresh rate 不一致 | 固定 16.6 ms 适合所有模式 |

帧率、端到端延迟和功耗要分别记录。队列更深可能让吞吐稳定但交互更慢；CLIENT composition 可能保持帧率，却增加 GPU、带宽和功耗。

### 选型与复核

下面的决策树用于按输出对象和合成需求选择渲染入口：

```text
普通 Android UI？
├── 是：View / Compose → HWUI → 宿主窗口
└── 否：上游能否直接向 Surface 生产 buffer？
    ├── 是：需要独立 layer 或避免宿主二次采样？
    │   ├── 是：SurfaceView 等独立图层的 Surface
    │   └── 否：需要宿主采样并变换纹理？是 → 硬件加速窗口中的 TextureView
    └── 否：RenderNode 输出到自管 HardwareBuffer？是 → HardwareBufferRenderer（API 34 起）
```

`Surface` 和 `ANativeWindow` 只标识输出目标，单凭它们判断不了是否独立成层。SurfaceView 提供独立 layer，DEVICE、低功耗或低延迟还要看现场合成结果；TextureView 通常增加一次宿主采样。WebView、Flutter 和游戏必须核查真实宿主、Producer、BufferQueue、layer 与 HWC。

复盘完成前，我们逐项确认：

- [ ] package/PID、display、Window、layer、BufferQueue 和时间窗已经锁定；
- [ ] Producer、第一 Consumer、SF layer 与送显路径已经记录；
- [ ] acquire、release、present fence 没有混用；
- [ ] token、frame number（帧序号）和队列、layer 身份指向同一帧；
- [ ] CPU wall time（实际经过时间）、GPU execution（执行时间）与 fence wait（同步等待）已分开；
- [ ] 上一帧 release 是否让当前帧等待已经检查；
- [ ] FrameTimeline、GPU/HWC 轨迹缺失时，已说明结论止步于哪一步；
- [ ] DEVICE/CLIENT 只作为设备现场结论；
- [ ] 帧率、端到端延迟、功耗分别验收；
- [ ] 修复前后设备、场景、输入和采集配置一致。

### 公共主线的源码入口

下面的源码入口覆盖公共主线，全部固定到 `android-17.0.0_r1`：

- [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java)：`scheduleFrameLocked()`、`doFrame()` 与五类 callback 顺序；
- [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)：`scheduleTraversals()`、batched input、`performTraversals()`、`performDraw()`；
- [`HardwareRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/HardwareRenderer.java) 与 [`ThreadedRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java)：Java HWUI 入口；
- [`RenderProxy.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/RenderProxy.cpp)、[`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)、[`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp)：RenderThread 状态同步、绘制、dequeue/queue duration；
- [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)：`onFrameAvailable()`、`acquireNextBufferLocked()`、`Transaction::setBuffer()`；
- [`SurfaceFlinger FrontEnd`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/) 与 [`Layer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp)：requested state、snapshot、`BufferTX`、latch 与 release callback（归还通知，安全覆写还要看 fence）；
- [`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)：transaction readiness、latch-unsignaled、composite；
- [`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp) 与 [`HWC2.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWC2.cpp)：validate/presentOrValidate/present 和 fences；
- [`FrameTimeline.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)：SurfaceFrame、DisplayFrame 与 present feedback。
- [`events.sql`](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/prelude/after_eof/events.sql)：`actual_frame_timeline_slice` 的列定义；查询字段应跟随实际执行查询的 Trace Processor 版本，另查设备是否记录了相关参数。

内核侧按 [`android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6) 核对 dma-buf、dma-fence/sync_file、DRM atomic 与 vblank。Vendor GPU、Composer、display driver 和面板时序要用目标设备源码与 trace 补证。

### 按角色读 trace

看到任何 App 出图问题，我们先确定 Producer、Surface/layer、合成位置和 present 发生的时刻，再进入线程耗时。标准窗口从 `VSYNC-app → doFrame → RenderThread → BLAST → SurfaceFlinger → HWC` 建立基线；特殊框架与硬件 Producer 只是在某些节点替换角色或增加分支。

四个信号各管一段：`queueBuffer` 成功说明内容已提交，`BufferTX` 大于零说明 SF 仍有待处理的 buffer 更新，latch 说明 SF 已采纳目标 buffer，present fence 提供显示管线完成呈现的时间反馈。要区分帧开始晚、Producer 完成晚、Consumer 等待、退回 GPU 合成和显示后段延迟，我们得对齐同一笔更新的记录，调用返回的先后顺序在这里当不了依据。

## View、HWUI 与 BLAST 标准路径

分类确定内容属于普通 App Window 之后，我们沿 ViewRootImpl、RenderThread、BLAST 和 SurfaceFlinger 还原一帧，再对照 trace 里每一站留下的记录。

标准 HWUI App Window 的页面主体由普通 View 或 Compose host（Compose 宿主容器）组织，RenderThread 生成宿主窗口 buffer。承载主体内容的独立 Surface、浏览器 compositor（合成器）、游戏引擎 swapchain、Camera HAL 或视频解码器 Producer 走的是其他管线，要按各自的路径分析。

Compose 独立于 Android platform 发布，我们在这里只说明它在标准 App Window 中的位置；某个 Jetpack 版本的行为要到它自己的版本里核对，从 Android 平台源码推不出来。

### 如何确认这是标准 HWUI 页面

要确认页面属于标准类型，我们依据的是主体内容由谁生产、经哪里提交。普通 View、纯 Compose 或 `ComposeView` 页面通常属于标准类型；页面里出现的框架控件名，只算线索。

| 条件 | 标准类型的证据 | 需要切换章节的信号 |
|---|---|---|
| 主体 Producer | `ViewRootImpl`、HWUI RenderThread 与 App GPU queue | Chromium、Flutter raster、Camera HAL、MediaCodec 或游戏引擎主导主体内容 |
| 输出目标 | 当前 App Window 的 `Surface` / BLAST BufferQueue | 独立 Surface、SurfaceTexture 输入、sideband stream 或另一条 swapchain |
| layer 拓扑 | 主体像素落在 App Window layer | 出现承载主体内容的 child layer 或多个独立 Producer layer |
| 帧节奏 | `Choreographer#doFrame` 与窗口 SurfaceFrame 能解释主体更新 | 引擎、解码器或硬件模块维护独立 cadence（输出间隔） |

常规列表页、详情页和设置页是典型标准页面。它们可能包含复杂布局、耗时较高的 shader 或大量 Compose 重组；“标准”描述的是路径，负载大小另算。页面嵌入视频、地图、相机预览或大型 WebView 后，我们就要按实际占主体内容的 Producer 和 layer 重新分类。

### 一帧的完整旅程

标准页面可以按 12 个观察点还原。系统状态栏、导航栏、壁纸等 layer 也会同时参加 display composition（显示合成）；下面我们只跟踪目标 App Window。

#### ⓪ 帧为什么被安排

输入、动画、`invalidate()`、`requestLayout()`、Insets 或窗口状态变化都可能触发后续遍历。多次申请为什么常常只看到一次 traversal？`ViewRootImpl.scheduleTraversals()` 先检查 `mTraversalScheduled`。还没安排遍历时，它才在主线程消息队列中插入同步屏障，注册回调。`Choreographer` 再用 `mFrameScheduled` 合并待执行的帧申请。

看 r1 源码时，注意 `postVsyncCallback()` 的两个重载：

| 入口 | 回调在哪个阶段执行 |
| --- | --- |
| `ViewRootImpl` 内部的 `postVsyncCallback(CALLBACK_TRAVERSAL, mTraversalCallback)` | TRAVERSAL。`TraversalCallback` 实现 `Choreographer.VsyncCallback`，双参数重载标为 `@hide` |
| API 33 起公开的 `postVsyncCallback(VsyncCallback)` | ANIMATION。应用不能用这个重载指定 TRAVERSAL |

`invalidate()` 标记重绘需求，实际绘制要等后续遍历。屏障能让异步帧消息越过屏障后的同步消息，但抢占不了正在执行的任务。主线程已经 runnable 却迟迟不上 CPU，就要看调度记录。

#### ① `vsync-app` 安排应用帧事件

Scheduler 根据预测 present time，以及描述工作时长和就绪余量的 app `workDuration`、`readyDuration` 参数计算应用 wakeup（唤醒时刻），再经 EventThread / DisplayEventReceiver 把 VSync 事件送到进程。

r1 中，`EventThread::onVsync()` 翻转 `VSYNC-app` 计数，随后才向各连接分发事件。发送可能失败，所以还要核对 App 侧 `DisplayEventReceiver` 接收、`Choreographer#doFrame` 和主线程调度。线程本来就在运行时，可能不会出现新的 `sched_wakeup`。

<!-- gracker-diagram: ch13-01-18-vsync-delivery -->
![VSync 计划、分发与 App 执行](../../assets/diagrams/ch13/ch13-01-18-vsync-delivery.png)

图：从 SF 的帧计划继续核对 App 接收和线程执行。发送可能失败；线程已在运行时，就不一定产生新的 sched_wakeup。

#### ② MainThread 组织本帧

`Choreographer#doFrame()` 的 callback 顺序是：

`INPUT → ANIMATION → INSETS_ANIMATION → TRAVERSAL → COMMIT`

这一段我们看三个关键点：

- INPUT 的重要工作之一是按帧集中消费 batched motion event（批量触摸事件）；普通输入事件也会通过 InputChannel 与 Looper 消息循环异步处理。
- Traversal 按本帧状态决定本帧要不要 measure、layout 与 draw，遍历范围随之而定，不是每帧都走完整棵 View 树。
- 硬件加速路径的 `draw()` 主要更新 RenderNode/DisplayList（可复用的绘制指令记录），描述“画什么”；像素生产发生在后面的 RenderThread/GPU 阶段。

#### ③ `syncAndDrawFrame()` 交给 RenderThread

`ViewRootImpl.performDraw()` 经 `ThreadedRenderer` / `HardwareRenderer` 更新 root RenderNode（窗口绘制树的根节点），然后调用 `syncAndDrawFrame()`。native 侧由 `RenderProxy` 把 `DrawFrameTask` 投递到 RenderThread。

UI 线程会在 `DrawFrameTask::postAndWait()` 等待 RenderThread 完成必要的同步。`DrawFrameTask::run()` 先执行 `syncFrameState()`；该函数返回 `info.prepareTextures`，表示当前帧的纹理准备是否允许提前放行 UI 线程：

- 返回 true 时，RenderThread 可以在 draw 前 `unblockUiThread()`；
- 返回 false 时，UI 线程要等 draw 或 `waitOnFences()` 之后再被放行。

这一段我们解释的是 UI 线程和 RenderThread 在哪里同步；GPU 是否完成、何时 present，要往后看。

下面按调用关系标出 UI 线程等待和放行的位置，省略了回调和错误处理：

```text
RenderProxy::syncAndDrawFrame()
    DrawFrameTask::drawFrame()
        postAndWait()

DrawFrameTask::run()
    canUnblockUiThread = syncFrameState(info)
    if (canUnblockUiThread)
        unblockUiThread()
    if (canDrawThisFrame)
        CanvasContext::draw()
    else
        CanvasContext::waitOnFences()
    if (!canUnblockUiThread)
        unblockUiThread()
```

`CanvasContext::prepareTree()` 之后，如果纹理缓存空间不足，`info.prepareTextures` 可能为 false。这时 UI 线程的长等待会覆盖后面的绘制或 `waitOnFences()`，读这段等待时要把状态同步和后面的部分分开算。

<!-- gracker-diagram: ed13-01-rendernode-sync-and-ui-unblock -->
![UI 更新绘制记录，RenderThread 同步结果决定何时放行 UI](../../assets/diagrams/ch13/ed13-01-rendernode-sync-and-ui-unblock.png)

图：UI 线程按脏状态更新或复用绘制记录。对齐 `postAndWait()` 和 RenderThread 的绘制区间，可以看出 UI 线程在哪一步获准继续执行。

#### ④～⑥ RenderThread 生产窗口 buffer

RenderThread 使用 App Window 的 `Surface` / BufferQueue Producer：

1. `dequeueBuffer()` 取得候选 slot 与 release fence。没有可用 slot 或队列约束不满足时，可能等待、超时或返回 `WOULD_BLOCK`。已 queue 过 buffer 且达到 max-dequeued 上限时，r1 返回 `INVALID_OPERATION`。返回的 release fence 由 Producer 的 EGL/Vulkan 等实现遵守，等待可能移到后端或首次写入前。分析时我们要把这部分等待和 BufferQueue 的选槽等待分开记。
2. HWUI 经 Skia 的 OpenGL ES 或 Vulkan 后端录制并提交 GPU 命令。
3. `queueBuffer()` 提交 slot、timestamp（内容时间戳）、dataspace、crop/transform（裁剪与变换）和 Producer 写完成 fence。`BufferQueueProducer` 递增队列自己的计数器，把本帧的 `frameNumber` 写进 `BufferItem`。跨队列时，光看帧号就对不上记录。

CPU 命令提交完成、`queueBuffer()` 返回时，GPU 仍可能继续写入。Producer completion fence 在 Consumer 侧作为 acquire fence，约束 Consumer 何时能安全读取这块 buffer。

#### ⑥' BLAST 把 buffer 变成 transaction

标准窗口的 BLASTBufferQueue 在 App 进程里。`onFrameAvailable()` 收到通知后，`acquireNextBufferLocked()` 尝试取得 `BufferItem`。这里可以先拿到 buffer 和尚未 signal 的 fence；`Transaction::setBuffer()` 会把 buffer、acquire fence、帧号和释放回调关联到目标 `SurfaceControl`。跨进程传递用的是句柄或缓存引用，不通过 Binder 复制整帧像素。

从 `queueBuffer()` 往下追，先分清是谁提交 transaction：

| 路径 | transaction 从哪里来 | 暂时取不到 buffer 或取得后的行为 |
| --- | --- | --- |
| 普通更新 | `acquireNextBufferLocked()` 创建局部 transaction | 暂无可用 buffer 时可以稍后重试。取得后合并待处理更新，由 BLAST 自行 `apply()` |
| 同步更新 | 调用方传入回调，[`syncNextTransaction()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp#887) 在 BLAST 内创建 `mSyncTransaction` | 同步分支遇到 `NO_BUFFER_AVAILABLE` 会等待并重试。单 buffer 模式下，BLAST 通过回调把填好的 transaction 交给协调方合并或提交；连续同步可以复用它 |

Perfetto 里有两个名字很像的计数。App 侧的 `QueuedBuffer - …BLAST#…` 按 `mNumFrameAvailable + mNumAcquired - mPendingRelease.size()` 记录，包括已取得但未列入待释放列表的 buffer。SF 侧的 [`BufferTX - <layerName>`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.h#556) 只统计该层待处理的 buffer 更新。SF 收到有效更新时加一，latch 和 drop 都会减一。

如果前一个计数升高，后一个没动，我们先查 BLAST 能否 acquire、同步回调是否交出事务、事务何时提交。`BufferTX` 已经升高却迟迟不降，再查 SF 的处理顺序和 acquire fence。看到下降，还要用帧号区分是采纳还是被后续更新替换。

#### ⑦～⑧ SF FrontEnd 与 latch

transaction 到达后，接下来的工作都在 SurfaceFlinger 进程里：它在 `VSYNC-sf` 对应的合成周期内按队列检查 transaction 是否就绪，FrontEnd 把请求合入 `RequestedLayerState`，再由 `LayerLifecycleManager` / `LayerSnapshotBuilder` 生成当前帧的 `LayerSnapshot`。

`latch` 表示 SF 采纳了目标 layer 的新 buffer。判断能否先采纳，看 [SF 的事务检查](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp#5444)。在 `AutoSingleLayer` 配置下，未 signal 的更新必须只有一个 layer 状态、属于简单 buffer 更新，是本批的首笔事务，且不在 early VSync 配置中。即使通过这些检查，[`TransactionHandler`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/TransactionHandler.cpp#118) 也只有在本批没有选出其他事务时才会取出这笔候选。RenderEngine 或 HWC 真正读取像素前仍要遵守 acquire fence。

<!-- gracker-diagram: ch13-01-27-latch-unsignaled -->
![latch 未完成 buffer 的条件与限制](../../assets/diagrams/ch13/ch13-01-27-latch-unsignaled.png)

图：允许提前采纳只改变 SF 处理事务的时机，不会提前完成 Producer 的写入。

#### ⑨～⑪ HWC composition 与 present

SurfaceFlinger 为目标 display 筛选并组织参与输出的 layer，再与 HWC 协商每个 layer 的 composition type。被遮挡、被过滤或属于其他 display 的 layer 可能不会交给该 display 的 HWC。

`HWComposer::getDeviceCompositionChanges()` 先看当前方案是否需要 CLIENT 合成。需要就单独调用 `validate()`；不需要时，还得检查最早允许 present 的时刻。Composer 支持接收预期呈现时间，或调度器判断不会提前呈现时，可以不设这个时刻。未设置或已到时，才尝试 `presentOrValidate()`。

在 Composer3 的 [`PresentOrValidate.Result`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/PresentOrValidate.aidl#26) 里只有两种成功结果。沿着 trace 继续看，区别在于后面是否还要调用 `present()`：

| 本次走的分支 | SF 接下来做什么 |
| --- | --- |
| `presentOrValidate()` 返回 `Presented` | HAL 已执行 present。`HWComposer` 保存 present fence 和返回的 release fence 集合，后续 `presentAndGetReleaseFences()` 刷出待处理命令并检查错误，不再 present 一次 |
| `presentOrValidate()` 返回 `Validated` | 已完成 validate。读取 composition type 变化和 display/layer 请求，调用 `acceptChanges()`，按最终方案准备输出，再 present |
| 不满足组合调用条件 | 单独 `validate()`，随后同样要处理变更和请求，必要时等到允许的时间再 present |

如果最终有 CLIENT 层，SF 需要准备 client target。要判断 GPU 有没有重新绘制，先找 [`ClientCompositionCacheHit`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Output.cpp#1432)。缓存启用且目标 buffer 与合成请求匹配时可以复用已有内容；需要新绘制时才由 RenderEngine 合成。走 `setClientTarget()` 时要告诉 HWC 使用哪个 slot，并传入同步依赖；命中 slot 缓存时不必重传 buffer 句柄。

#### ⑫ present 与 release feedback

`Presented` 只说明 HAL 走完了 present 分支。对物理显示，我们看有效的 display present fence 何时发出信号；虚拟显示的输出目标是 buffer。Composer3 的 [`LayerPresentFence`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/PresentFence.aidl#32) 是受限例外：只有需要特定画质处理的电视设备，才允许相应视频层晚于同批其他内容呈现。

要查旧 buffer 何时能重写，得另看 [`ReleaseFences`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/ReleaseFences.aidl#39)。HWC 只列出有 release fence 的层，`getLayerReleaseFence()` 找不到该层时返回 `NO_FENCE`。SF 还可能合并或替换来自 client target 的同步依赖，再通过释放回调或 release channel 把结果传回 BLAST。没查到 HWC 的单层 fence 时，能否立即覆写还下不了结论。

面板扫描、像素响应和触摸到屏幕发光的完整延迟，还要结合显示驱动记录或外部测量。

### BLAST Buffer 生命周期

#### Slot 状态机

我们用下面的状态图展示普通非 shared-buffer 模式的主要循环。它没有穷尽 `cancelBuffer`、丢弃 queued buffer、attach/detach、断连和 shared-buffer 等分支：

```mermaid
stateDiagram-v2
    [*] --> FREE
    FREE --> DEQUEUED: Producer dequeueBuffer
    DEQUEUED --> QUEUED: Producer queueBuffer
    QUEUED --> ACQUIRED: BLAST Consumer acquireBuffer
    ACQUIRED --> FREE: Consumer releaseBuffer
```

`releaseBuffer()` 把 slot 归还到可 dequeue 的状态，但 slot 仍可能携带上一轮 release fence。Producer 再次写入前必须遵守该 fence；`FREE` 表示 slot 已成为候选，硬件是否允许立即覆盖，要看它携带的 fence。

| 状态 | 主要持有方 | 含义 |
|---|---|---|
| `FREE` | BufferQueue | 可作为 dequeue 候选，可能带待遵守的 release fence |
| `DEQUEUED` | Producer/RenderThread | 已取出，准备写入或正在写入 |
| `QUEUED` | BufferQueue | Producer 已提交，等待 Consumer acquire；acquire fence 可能尚未 signal |
| `ACQUIRED` | BLAST/BufferItemConsumer | Consumer 已取得，后续通过 transaction 进入 SF pending/latch/release 路径 |

#### 队列深度由运行时约束共同决定

“BLAST 始终维护三个 buffer”这个说法与源码不符。BufferQueue 有一组 slot，我们逐项看运行时约束：

- `maxDequeuedBufferCount`：Producer 同时持有的 DEQUEUED 上限；
- `maxAcquiredBufferCount`：Consumer 的配置值，任一瞬间的实际持有量可能高于它；
- 同步或异步队列模式、Producer 能否阻塞，以及 queued backlog（已排队但尚未消费的数量）；
- 当前各 slot 的状态；
- release fence、BLAST pending release（等待处理的释放信息）；
- 当前/最大刷新率对应的 acquired-count 策略。

以普通非共享队列为例，设 `maxAcquiredBufferCount` 为 N。为便于先取新 buffer、再还旧 buffer，Consumer 可以短时持有 N+1 块。BLAST 还启用了 `setAllowExtraAcquire(true)`。已持有 N+1 块时，[`acquireBuffer()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp#279) 会检查队首的 `mIsDroppable`：可丢弃就返回 `NO_BUFFER_AVAILABLE`，不可丢弃且其他条件满足才有机会再取一块。BLAST 已持有 N+2 块时会在入口停止获取。这里要看条件表达式，该分支的日志把可丢弃性写反了。

三缓冲可能减少 Producer 与 Consumer 互等，也可能让在途帧增多。多一个 slot 是否增加一帧延迟，要看实际排队帧数、提交节奏、latch 和 present。

`dequeueBuffer()` 等待的对象，未必是“上一帧那块 buffer”。普通模式可选择满足队列和分配约束的 FREE slot，并把该 slot 的 release fence 返回；哪怕该 fence 尚未 signal，这个 FREE slot 也仍在候选之列。没有合适候选时再按阻塞/超时配置处理，达到 max-dequeued 上限则可能直接报错。Producer 安全写入前的 fence 等待，我们要另行定位。

<!-- gracker-diagram: ed13-01-dequeue-outcomes-and-safe-reuse -->
![dequeue 的等待、上限错误与返回 fence 分开定位](../../assets/diagrams/ch13/ed13-01-dequeue-outcomes-and-safe-reuse.png)

图：看 `dequeueBuffer()` 时先分清返回值。等待可选 slot、超过持有上限直接报错、取到 slot 后仍需遵守 release fence，分别对应不同的排查路径。

#### BLAST 的 release 路径

SF 通过回调或 release channel 把释放信息传给 BLAST。`BLASTBufferQueue::releaseBuffer()` 找到对应的已提交记录，再交给 `BufferItemConsumer::releaseBuffer()` 归还 slot。事务完成回调发现更早的提交仍未归还时，还能补发通知（`fakeRelease`），传入已有的 `previousReleaseFence` 或 `NO_FENCE`。补的是通知，回调时间和内核 fence 的完成时间要分开记。

<!-- gracker-diagram: ch13-01-34-release-sources -->
![正常释放与 stale buffer 补释放](../../assets/diagrams/ch13/ch13-01-34-release-sources.png)

图：按来源区分正常释放、完成回调补通知和真正的 fence 完成。fake release 是补回调，不是伪造内核已完成信号。

释放信息可以带回 `currentMaxAcquiredBufferCount`。SF 计算它时优先看该 UID 的帧率覆盖值，否则再看活动显示模式。对 EGL 提交，BLAST 可按 `max(0, mMaxAcquiredBuffers - mCurrentMaxAcquiredBufferCount)` 暂存释放信息。这就解释了为什么 SF 已经通知释放，App 侧的 slot 却还没归还。查 `PendingRelease` 时，把两个配置值和实际持有数分开记。

<!-- gracker-diagram: ch13-01-35-egl-acquired-policy -->
![刷新率与 EGL pending release 策略](../../assets/diagrams/ch13/ch13-01-35-egl-acquired-policy.png)

图：EGL 路径可暂存一部分释放信息。超过要暂存的数量，BLAST 才从列表头部取出记录归还 slot。

#### Buffer stuffing recovery

`dequeueBuffer()` 等得久，未必会触发 buffer stuffing recovery。r1 的 `BBQBufferQueueProducer::waitForBufferRelease()` 成功读到释放信息、交给 BLAST 处理后，才会通过已注册的回调上报这段时间。超时、中断或读取失败会提前返回。`ViewRootImpl` 通过 HWUI 把这个回调接到 `Choreographer.onWaitForBufferRelease()`。

r1 中，只有上报的等待时长超过最近一个帧间隔的一半，`onWaitForBufferRelease()` 才把 `isStuffed` 设为 true。接下来的 `doFrame()` 如果选择 `DELAY_FRAME`，会请求下一次 VSync 并跳过这次回调分发。后续还可能进入 `OFFSET` 分支，从动画帧时间中减去一个帧间隔。

`buffer_stuffing_multi_recovery` 控制同一段动画是否允许多次恢复。`buffer_stuffing_recovery_threshold` 启用时，在允许多次 recovery 的分支中，已累计 delay 达到 100 ms 后，这次就不再追加主动 delay；它按帧间隔累计，最后一次追加可能跨过 100 ms，所以 100 ms 只是一条近似封顶线。两项都是可变的 aconfig flag（平台配置开关），目标设备的取值要从配置或 trace 确认。

<!-- gracker-diagram: ed13-01-stuffing-trigger-flags-and-delay -->
![Stuffing 恢复先看触发与资格，再判断是否追加主动 delay](../../assets/diagrams/ch13/ed13-01-stuffing-trigger-flags-and-delay.png)

图：先判断等待是否超过阈值，再检查当前动画能否追加延迟。足够长的空闲间隔可使恢复状态和累计延迟复位。

主动延后提交有机会减轻积压，减少输入到显示的额外延迟；GPU 和显示硬件的处理能力维持原样。Perfetto 中看到 `Buffer stuffing recovery`、`buffer stuffed` 或 `Negative offset` 时，我们要同时检查 dequeue wait、FrameTimeline `Buffer Stuffing` 和 queue backlog 是否回落。

### 渲染时序图（BLAST Sequence）

下面跟一帧普通的 BLAST 更新。图中选的是 RenderThread 可以提前放行 UI 线程的分支，主线程后续的 COMMIT 和 RenderThread 绘制可以重叠。

```mermaid
sequenceDiagram
    participant MT as App MainThread
    participant RT as HWUI RenderThread
    participant BBQ as BLASTBufferQueue
    participant GPU as GPU queue
    participant SF as SurfaceFlinger
    participant HWC as HWC / Composer
    participant DD as Display path

    MT->>MT: ⓪ invalidate/requestLayout/animation
    SF-->>MT: ① EventThread / DisplayEventReceiver event
    MT->>MT: ② INPUT → ANIMATION → INSETS_ANIMATION → TRAVERSAL
    MT->>RT: ③ TRAVERSAL 内 syncAndDrawFrame
    RT-->>MT: syncFrameState 后提前放行
    par UI 线程
        MT->>MT: TRAVERSAL 返回后执行 COMMIT
    and RenderThread
        RT->>BBQ: ④ dequeueBuffer
        RT->>GPU: ⑤ Skia record/submit
        RT->>BBQ: ⑥ queueBuffer + producer completion fence
        BBQ->>SF: ⑥' setBuffer / merge / apply
    end
    Note over SF: ⑦ VSYNC-sf 调度独立于 App 的提交
    SF->>SF: ⑧ transaction flush / snapshot / latch
    SF->>HWC: ⑨ validate or presentOrValidate
    alt Presented
        HWC-->>SF: present fence and available release fences
    else Validated or separate validate
        HWC-->>SF: composition changes and requests
        SF->>HWC: acceptChanges
        opt CLIENT composition required
            opt new drawing needed
                SF->>GPU: ⑩ RenderEngine draws client target
            end
            SF->>HWC: setClientTarget + acquire fence
        end
        SF->>HWC: ⑪ present
        HWC-->>SF: present fence and available release fences
    end
    par display feedback
        DD-->>SF: ⑫ present fence signal
    and old buffer release
        SF-->>BBQ: release callback or channel with dependencies
    end
```

读这张图时别把上下位置都当成先后约束。`VSYNC-sf` 并不等 App 提交才安排。旧 buffer 的释放通知和本次 display present fence 的信号也没有固定的先后顺序。查释放时，按旧 buffer 的身份核对同步依赖。

<!-- gracker-diagram: ed13-01-submit-gpu-and-consumer-overlap -->
![CPU 提交可先返回，Consumer 真正读取仍等写入完成](../../assets/diagrams/ch13/ed13-01-submit-gpu-and-consumer-overlap.png)

图：一种可能的异步执行顺序，条长只是示意，不对应实测耗时。CPU 已经提交命令、SF 已经采纳更新时，GPU 仍可能在写。RenderEngine 或 HWC 真正读取前要遵守 acquire fence。

### Trace 视角

判断某个阶段慢不慢，我们把实际区间与本帧的 expected timeline（预期时间线）、线程状态和显示时间预算对齐。换了刷新率、设备或场景，毫秒阈值也要跟着重新取。

| 阶段 | 主要信号 | 需要回答的问题 |
|---|---|---|
| App 收帧 | `Choreographer#doFrame`、app FrameTimeline | App 是按时醒来，还是 runnable 等待或消息队列处理已经延误 |
| MainThread | INPUT、ANIMATION、INSETS_ANIMATION、TRAVERSAL、COMMIT | 哪个 callback 或业务工作先增加 |
| UI→RT | `syncAndDrawFrame`、RenderThread `DrawFrames <vsyncId>` | UI 在等状态同步，还是 RT 已进入 draw |
| Buffer 生产 | `dequeueBuffer`、GPU slice/fence、`queueBuffer` | slot 等待、CPU submission、GPU completion、queue 中哪一段较晚 |
| App→SF | `BufferTX - <layerName>`、transaction、latch | buffer update 是否到达 SurfaceFlinger，SF 是否采纳了这次更新 |
| SF/HWC | SF actual、composition type、DisplayHAL、present feedback | 系统 CPU、CLIENT GPU、HWC/display 哪段晚 |

#### MainThread、RenderThread 与 GPU 分开看

r1 的 [`DrawFrameTask::run()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp#89) 用 `DrawFrames <vsyncId>` 标记 RenderThread 帧区间，`<vsyncId>` 对应本帧的 FrameTimeline VSync id。该区间的 wall time 也可包含阻塞等待，和纯 CPU Running 时间、GPU duration（GPU 执行时长）是三个不同的量。线程状态还要区分：

- Running 长：线程实际占用 CPU 的时间长，还要查执行了什么、当时的频率和 CPU 落点；
- Runnable 长：线程已可运行但没有及时上 CPU；
- Sleeping/blocked 长：线程处于睡眠或阻塞状态，可能在等待 futex（线程同步原语）、Binder、buffer、fence 或其他资源。

提高 CPU 频率对阻塞等待的帮助有限；要解释这些等待，我们应把 `sched_wakeup`、`sched_switch`、线程状态、CPU frequency 和目标 slice 对齐，再讨论调度、cpuset（可运行的 CPU 集合）、uclamp（调度利用率上下限）或 thermal（温控限制）。

#### 四个关口

一帧我们可以按以下顺序排查：

1. `doFrame` 内哪个 callback 的耗时先变长？
2. RenderThread 是同步、绘制、GPU 提交，还是 `dequeueBuffer` 等待？
3. 同一帧的 `queueBuffer`、`BufferTX` 增量和 latch 分别在什么时刻发生？
4. App 按时交付后，SF actual、composition type、HWC/DisplayHAL 和 present 是否按时？

`主线程短 + RenderThread 短 + Jank` 只是起点；要下“SurfaceFlinger 或 HWC 问题”的结论，应同时核对 `jank_type`、`present_type`、`on_time_finish` 与 expected/actual 的区间末端。分类不是 `None`，App 也可能仍按时完成：r1 的 [`SurfaceFrame::classifyJankLegacyLocked()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#724) 在 App 按时完成但提前 present 时，也可能标记 `Prediction Error` 或 `SurfaceFlinger Scheduling`。GPU completion、buffer transaction、acquire fence、display prediction error 都可能发生在两个 CPU slice 之外。

#### 用 RecyclerView 滑动校准观察顺序

我们拿一次跟手滑动当例子，把上述关口连成一帧：

1. `ACTION_MOVE` 经输入通道到达应用，同一 VSync 周期积累的 batched motion event 在 INPUT callback 中消费；滚动容器据此更新偏移并请求 redraw（重绘）。
2. ANIMATION、INSETS_ANIMATION 与 TRAVERSAL 继续执行。RecyclerView 是复用 DisplayList，还是重新 bind（绑定数据）、measure、layout item，要以本帧 slice 和 layout request 为准。
3. `ThreadedRenderer.draw()` 更新 root RenderNode，RenderThread 取得窗口 buffer、提交 GPU 命令并 `queueBuffer()`。
4. BLAST 从 `BufferItem` 取出 buffer、帧号和 fence，写入 transaction。SurfaceFlinger 计入待处理队列时 `BufferTX` 增加，latch 或 drop 后下降。
5. SF 与 HWC 协商 composition type，DisplayFrame 与 present fence 给出显示栈的时间基准；触摸到光子的完整时延还需要输入、driver 与外部测量。

手指抬起进入 fling 后，RecyclerView 的 `ViewFlinger` runnable 通过 `ViewCompat.postOnAnimation()` 继续调度，在主线程回调中调用 `OverScroller.computeScrollOffset()` 计算位移——`OverScroller` 只承担状态与插值，动画节奏仍由主线程按帧驱动。INPUT 工作减少属于正常变化。这里对应 [AndroidX RecyclerView 源码快照](https://android.googlesource.com/platform/frameworks/support/+/37226c5aa663533d0eae15507b9d3d3d3e0a7fd5/recyclerview/recyclerview/src/main/java/androidx/recyclerview/widget/RecyclerView.java)，分析目标应用时要对照实际依赖版本。

<!-- gracker-diagram: ch13-01-41-scroll-fling -->
![拖动与 fling 的位移来源](../../assets/diagrams/ch13/ch13-01-41-scroll-fling.png)

图：拖动依赖输入，惯性滚动由按帧 runnable 继续更新位移。两者仍进入同一宿主 HWUI 显示链；OverScroller 不是独立线程。

### FrameTimeline 与 Jank 检测

FrameTimeline 从 Android 12 起为标准 App Window 提供 `SurfaceFrame` 和 `DisplayFrame` 各自的 expected/actual 时间线。FrameTimeline VSync id 标识本帧关联的预测时间线；该信息沿 HWUI/BLAST transaction 进入 SurfaceFlinger。

我们先分清两类 token：

- `surface_frame_token` 是应用工作对应的 VSync token，同一进程的多个 layer 可以共享它。结合 `upid`、`layer_name` 和 Actual 的 `id` 区分记录；
- `display_frame_token` 关联合成后的 DisplayFrame。

一个 DisplayFrame 可以包含多个进程、多个 layer 的 SurfaceFrame；追踪端到端要同时携带 surface token 与 display token 两个标识，二者各管一段。

<!-- gracker-diagram: ch13-01-42-surface-display-token -->
![多个 SurfaceFrame 汇入一个 DisplayFrame](../../assets/diagrams/ch13/ch13-01-42-surface-display-token.png)

图：显示合成帧可汇入多个进程、多个 Layer 的 SurfaceFrame。surface token 管应用侧的一帧，display token 关联合成后的帧，端到端追踪要把两个都带上。

#### Expected 与 Actual

比较 deadline（截止时间）时，我们要用完整区间：

- expected end = `expected.ts + expected.dur`；
- actual end = `actual.ts + actual.dur`；
- `overrun_ns = actual end - expected end`，正值表示晚于预期，负值表示早于预期。

这里最容易配错的是 queue time。标准 BLAST 窗口里，[`SurfaceFlinger::setTransactionState()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp#5631) 在 SF 进程记下 `postTime`。[`Layer`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp#391) 把它作为 SurfaceFrame 的 queue time。App 里的 `queueBuffer()` 可能还在等回调或等待上一帧的 fence，所以 queue time 以 SF 记下的 `postTime` 为准，调用返回时刻要分开看。

| SurfaceFrame 记录 | r1 写入 trace 的 Actual 末端 | 能否用来比较本帧 buffer 的交付时间 |
| --- | --- | --- |
| 普通 buffer 已采纳，latch 时能取到 acquire 信号时间 | `max(postTime, acquireSignalTime)` | 可以比较记录的末端，但这不是 present 时刻 |
| 提前采纳，取值时 fence 仍为 pending | `setAcquireFenceTime()` 记下 `postTime` | 差值可能低估等待，需另查真实 fence；不能凭负差值认定 GPU 按时完成 |
| 未携带 buffer 的普通事务 | 以 `postTime` 同时记录 queue 和 acquire | 没有这次像素生产可供比较 |
| `Dropped Frame` | `traceActuals()` 使用 `mDropTime` | 只知道何时被丢弃，不能当成交付或呈现时间 |

这张表针对普通窗口 buffer。`Layer::getAcquireSignalTime()` 对携带 render command buffer 帧标识的更新另取相应的队列时间，它和 GPU fence 采样是两回事。SurfaceFrame 预测过期时 SF 不写 Expected；缺少有效的 surface 或 display token 时，这对时间线也可能看不到。

`jank_type` 给出的是卡顿分类线索，根因还要靠对应阶段的记录来确定。`Buffer Stuffing` 要结合 dequeue wait、queued backlog、`BufferTX`、latch、release fence 和 recovery trace 来看；SQL `jank_type` 中的 `SurfaceFlinger CPU Deadline Missed`、`SurfaceFlinger GPU Deadline Missed`、`Display HAL`、`Prediction Error` 分别指向 SF CPU、SF GPU、显示 HAL 或预测误差，也要与对应的线程或硬件记录对齐。

下面这条查询保留目标 layer 已结束的 Actual，只在有唯一完整的 Expected、预测有效、明确带 buffer 且呈现分类为按时、提前或晚呈现时计算差值。`Is Buffer?` 是 slice 的参数，要从 `arg_set_id` 提取。

```sql
INCLUDE PERFETTO MODULE android.frames.timeline;

WITH expected_unique AS (
  SELECT upid, surface_frame_token,
         MIN(id) AS expected_id, MIN(ts) AS expected_ts,
         MIN(dur) AS expected_dur
  FROM expected_frame_timeline_slice
  WHERE surface_frame_token IS NOT NULL
  GROUP BY upid, surface_frame_token
  HAVING COUNT(*) = 1 AND MIN(dur) >= 0
)
SELECT
  a.upid, a.id AS actual_id, a.surface_frame_token, a.display_frame_token,
  EXTRACT_ARG(a.arg_set_id, 'Is Buffer?') AS is_buffer, a.prediction_type,
  a.ts AS actual_ts, a.dur AS actual_dur,
  e.expected_id, e.expected_ts, e.expected_dur,
  CASE WHEN e.expected_id IS NOT NULL
         AND a.prediction_type = 'Valid Prediction'
         AND EXTRACT_ARG(a.arg_set_id, 'Is Buffer?') = 'Yes'
         AND a.present_type IN ('On-time Present', 'Early Present', 'Late Present')
       THEN (a.ts + a.dur) - (e.expected_ts + e.expected_dur)
  END AS overrun_ns,
  a.jank_type, a.present_type, a.on_time_finish, a.layer_name
FROM actual_frame_timeline_slice AS a
JOIN process AS p ON a.upid = p.upid
LEFT JOIN expected_unique AS e
  ON a.upid = e.upid
 AND a.surface_frame_token = e.surface_frame_token
WHERE p.name = 'com.example.app'
  AND a.surface_frame_token IS NOT NULL
  AND a.layer_name = 'TARGET_LAYER_FROM_TRACE'
  AND a.dur >= 0
ORDER BY a.ts;
```

把 `com.example.app` 和 `TARGET_LAYER_FROM_TRACE` 换成现场进程名和精确的 layer 名。layer 名不一定包含包名；同名进程重启过，要用 `upid` 分开看。旧 trace 没有 `Is Buffer?`，或记录为 `Unspecified` 时，查询保留该行并让 `overrun_ns` 为 NULL。缺预测、无 buffer、已丢弃或呈现状态不明也同样留空，别把 NULL 补成零。

比如同一进程的两个 layer 共享 token，第一条查询可能列出两个 `actual_id` 和同一个 `expected_id`。第二条查询只看目标层。即便这一层 `overrun_ns` 为负，`present_type` 仍可能是 `Late Present`。先确认 acquire 是否已完成，再用 `display_frame_token` 找到对应 DisplayFrame，沿 SF 合成、HWC 和 present fence 往下查。DisplayFrame 的 present 时间异常时，[SF 写 trace 的代码](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#1947) 还有回退值，每条 slice 的末端未必都是实测信号。

#### FrameTimeline 的覆盖范围

标准 HWUI App Window 是 FrameTimeline 覆盖较完整的场景。SurfaceView 主体、Camera、Video、游戏引擎或其他独立 Producer 提供的 App actual slice 就未必这么完整。缺少目标 layer/token 时，我们回到 producer queue、frame number、`BufferTX`、latch、HWC 和 present timing。

### Compose 在标准 App Window 中的位置

纯 Compose 或 `ComposeView` 不会因声明式 UI 自动创建独立 Surface。在普通宿主中，Compose 内容仍通过 Android owner（连接 Compose 与 Android View/HWUI 的宿主对象）写入当前 App Window；`syncAndDrawFrame()` 之后继续走 RenderThread、BLAST、SurfaceFlinger 与 HWC。

Compose 改变的是 MainThread 生成 UI 内容的方式：

- Composition 执行相关 composable（Compose UI 函数），更新需要重新生成的 UI tree；
- Layout 测量节点尺寸并确定放置位置；
- Drawing 把绘制操作交给 Android Canvas/HWUI。

Compose 会跟踪各阶段的状态读取。例如只在放置节点时读取偏移量，偏移量变化后可能只需要重新布局和绘制。[Compose 阶段文档](https://developer.android.com/develop/ui/compose/phases)还列出了 `BoxWithConstraints`、`LazyColumn` 和 `LazyRow`：子项的组合可以依赖父项布局。看到阶段交错，先查状态在哪里读、子项在哪里组合，不要据此断言同一个子项可以在一次普通测量中任意反复测量。

判断类型时看 Producer、Surface 和 layer：

| 页面结构 | 默认分类 |
|---|---|
| View 页面嵌 `ComposeView` | 标准 HWUI |
| Compose 页面嵌普通 `AndroidView` | 通常仍是标准 HWUI |
| Compose 中嵌 `SurfaceView`/视频/Camera | SurfaceView 或混合类型 |
| Compose 中嵌 `TextureView` | TextureView 或混合类型 |
| 页面主体为 WebView/Flutter 等引擎 | 对应引擎类型 |

分析前单独记下 Compose Runtime、Compiler、Kotlin、BOM（依赖版本清单）和 tracing 版本。[Strong skipping](https://developer.android.com/develop/ui/compose/performance/stability/strongskipping) 从 Kotlin 2.0.20 起默认开启，非 restartable 的函数仍不可跳过。哪些 composable 会重组，光看 Android 平台版本推不出来。

要在系统 trace 中定位单个 composable，按 [Composition tracing 文档](https://developer.android.com/develop/ui/compose/tooling/tracing) 配置 `runtime-tracing`。该流程要求 Android Studio Flamingo、Compose UI 和 Compiler 1.3.0 或更高版本，设备至少为 API 30。计时用可分析、非调试构建，并留意跟踪字符串会增加 APK 体积。另一个功能 recomposition tracing 要求 `runtime-tracing` 至少为 1.13.0，设备至少为 API 29，开销较高，适合调试重组，不拿它做性能计时。

### 系统策略的核对方法

#### ADPF hint 的效果核对

从 API 31 起，应用可通过 ADPF（Android 动态性能框架）的 `PerformanceHintManager.Session` 更新目标工作时长、上报实际工作时长。`createHintSession()` 要求非空的本进程线程 ID 列表和正的初始目标时长。设备不支持或线程不属于应用时可能返回 `null`；会话用完要关闭。

HWUI 也通过 `CanvasContext` / `HintSessionWrapper` 管理会话。先确认会话是否启用并成功创建。即便已经上报，Power HAL 和厂商实现如何响应仍取决于设备，API 不保证绑核、锁频或提速。

要证明 ADPF 产生了效果，我们至少要对齐 session 上报、vendor hint 响应和后续调度/频率变化；单看频率升高或 API 调用，结论立不住。

#### HWC 路径看 composition 结果

HWC 能否使用 overlay，以及是否支持某种 transform（变换）、format（像素格式）、dataspace（颜色空间与范围）、blend（混合）或 protected content（受保护内容），取决于设备实现和当时可用资源。要查看每个 layer 的 composition type、client composition、FrameTimeline GPU composition、HWC trace 或 dumpsys。

功耗下降、SF slice 变短或 present 提前，每一项都只是旁证；要坐实目标 layer 使用 DEVICE composition，我们还是回到 per-layer 的 composition type 和 HWC/GPU composition 记录。

#### 预取的实际收益

RecyclerView 的 [`GapWorker`](https://android.googlesource.com/platform/frameworks/support/+/37226c5aa663533d0eae15507b9d3d3d3e0a7fd5/recyclerview/recyclerview/src/main/java/androidx/recyclerview/widget/GapWorker.java#295) 可以提前请求后面可能用到的 ViewHolder。Compose Lazy 预取、图片预热和着色器缓存也要分别查实际提前做了什么。它们不会改变 `Choreographer` 五类回调的先后顺序。

先看预取工作是否提前执行，再对照相同场景，检查后续关键帧的 bind、measure、上传或图形管线创建成本是否下降。还要看预取有没有挤占当前帧的 CPU。即使这些工作都提前完成，也还说明不了系统已经画好了下一帧。

<!-- gracker-diagram: ch13-01-50-prefetch-critical-path -->
![预取把已知工作移出后续关键帧](../../assets/diagrams/ch13/ch13-01-50-prefetch-critical-path.png)

图：先证明工作提前发生，再确认后续关键帧的对应成本下降。预取只能搬已知工作，未知状态要等运行时才确定；Choreographer 五阶段顺序照旧。

#### 下结论前要保存的记录

下结论之前，我们先把想确认的结论、要留下的记录和只能当旁证的信号逐项对上。

| 想确认的结论 | 至少要保存的证据 | 单独不足的信号 |
|---|---|---|
| UI/RenderThread 调度等待下降 | 同场景 runnable delay、线程状态、CPU 落点和优先级/cgroup（控制组）对比 | 单帧 duration 变短 |
| ADPF 产生设备侧响应 | HintSession 上报、vendor hint 响应、随后发生的调度或频率变化 | 只有 API 调用或只有 cpufreq 上升 |
| BufferQueue 深度改变 | 按同一队列对照实际排队帧数、slot 周转、acquired/dequeued 配置、异步模式和等待 | 只有配置上限变化或 `dequeueBuffer` 变短 |
| stuffing recovery 生效 | recovery trace、主动 delay 与 backlog 回落 | 只有 FrameTimeline `Buffer Stuffing` |
| HWC 使用 DEVICE composition | per-layer composition type、HWC 或 GPU composition 证据 | 功耗下降、SF slice 变短或 present 提前 |

### 标准路径的源码入口

标准路径的平台源码入口如下：

- [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java) 与 [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)：VSync 申请、五类 callback、buffer stuffing recovery、traversal；
- [view flags](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/flags/view_flags.aconfig)：`buffer_stuffing_multi_recovery` 与 `buffer_stuffing_recovery_threshold` 的可变 flag 定义；
- [`ThreadedRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java)、[`HardwareRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/HardwareRenderer.java) 与 [HWUI JNI](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/jni/android_graphics_HardwareRenderer.cpp)：Java 到 native HWUI；
- [`RenderProxy.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/RenderProxy.cpp)、[`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)、[`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp)：UI unblock、RenderThread draw、buffer duration、hint session；
- [`BufferQueueProducer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp)、[`BufferQueueConsumer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp) 与 [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)：slot 状态、dequeued/acquired 上限、buffer transaction 与 release；
- [`SurfaceFlinger FrontEnd`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/)、[`Layer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp) 与 [`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)：requested state、snapshot、`BufferTX`、transaction readiness 与 latch；
- [`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp)、[`HWC2.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWC2.cpp) 与 [`FrameTimeline.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)：composition strategy、present/release fence、SurfaceFrame/DisplayFrame。
- [Perfetto `events.sql`](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/prelude/after_eof/events.sql)：`actual_frame_timeline_slice` 与 `expected_frame_timeline_slice` 的字段定义。

Kernel 侧固定到 `android17-6.18-2026-06_r6`：

- [`kernel/sched/core.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c)、[`kernel/cgroup/cpuset.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/cgroup/cpuset.c)：调度、uclamp 与 cpuset；
- [`kernel/sched/cpufreq_schedutil.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/cpufreq_schedutil.c)：schedutil 如何根据调度利用率调整 CPU 频率；
- [`drivers/dma-buf/`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/) 与 [`drivers/dma-buf/sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)：共享 buffer 和用户态 fence fd 的通用内核机制。

Vendor governor（厂商的频率调节策略）、Power HAL、GPU driver、Composer、display driver 与 panel 时序不在 common kernel 结论范围内，必须用目标设备源码和 trace 补证。

## 版本与实现边界

标准路径跨版本比较时，要单独核对的节点集中在下表：

| 平台 | 标准页面相关节点 | 分析影响 |
|---|---|---|
| Android 11 / API 30 | BLAST 进入平台主线 | 旧 tag 仍需按当时 Layer/transaction 对象分析 |
| Android 12 / API 31 | App Window BLAST 与 FrameTimeline 形成现代基线；`PerformanceHintManager` 公开 | 可关联 SurfaceFrame/DisplayFrame，ADPF 仍只提供 hint |
| Android 13 / API 33 | `AutoSingleLayer` latch-unsignaled 是该版本 AOSP 默认策略，设备可改 | transaction latch 与 acquire-fence signal 可以分离 |
| Android 14 / API 34 | 标准 Choreographer/HWUI/BLAST/SF/HWC 拓扑延续 | SurfaceView 的 alpha/lifecycle 变化不要套到 App Window |
| Android 15 / API 35 | 核对 HDR 请求开关；目标 API 35 起默认启用的 edge-to-edge（内容延伸到系统栏区域）可能改变 Insets/Traversal 成本 | HDR/Insets 变化不自动改变标准页面分类 |
| Android 16 / API 36 | 标准主拓扑延续 | 跨版本实验要固定 vendor、刷新率、应用构建与 Jetpack 版本 |
| Android 17 / API 37 | 当前锚点：FrontEnd snapshot、现行 BLAST acquired-count、buffer stuffing recovery、预测 present time 与 HWC fast path | 核对 r1 的方法名与开关，不反推首引版本。涉及 edge-to-edge 时另查目标 API 36 起限制退出的兼容性变更 |

## 结论

在标准 HWUI 窗口中，View 遍历触发绘制时，MainThread 准备状态，RenderThread/GPU 生成 App Window buffer，BLAST 把 buffer 和同步信息写进 SurfaceControl transaction，SurfaceFlinger/HWC 完成合成与 present。

定位问题时，我们依次对齐 `doFrame`、`syncAndDrawFrame`/`DrawFrames <vsyncId>`、dequeue/GPU/queue、`BufferTX`、latch、FrameTimeline 和 present feedback。每个信号只回答一个阶段；用 SurfaceFrame、同一队列的帧号和 layer 身份核实对应关系后，再区分 UI 工作量、调度等待、GPU 执行、BufferQueue 等待、SF 合成与 display 后段延迟。
