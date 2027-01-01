---
title: Android 软件、离屏与混合渲染路径
chapter: '13.2'
status: finalized
applicable_versions: Android 9 (API 28) - Android 17 (API 37)
section: '13.2'
last_verified: '2027-01-01'
last_idle_audit_at: '2027-01-01T10:42:24+08:00'
last_body_apply_at: '2026-11-16T17:20:49+08:00'
last_verified_against: AOSP android-17.0.0_r1 ViewRootImpl/View/Surface/GraphicBuffer/HardwareBufferRenderer/SurfaceControl/SurfaceFlinger + kernel android17-6.18-2026-06_r6
confidence: high
sources:
- type: internal-reference
  path: rendering_pipelines/S07_software_offscreen_type.md
  role: software 与 offscreen 正交分类、生产/消费路径与版本演进
- type: official
  path: https://developer.android.com/develop/ui/views/graphics/hardware-accel
  role: View layer 与 hardware/software Canvas 公开语义
- type: official
  path: https://developer.android.com/reference/android/view/View#buildDrawingCache(boolean)
  role: API 28 drawing cache 弃用、PixelCopy 截图建议与软件快照兼容性限制
- type: official
  path: https://source.android.com/docs/core/graphics/arch-sh
  role: Surface Canvas 类型与 CPU Producer 连接持续到 Surface 销毁的警告
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
  role: 整窗口 drawSoftware 主链
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java
  role: LAYER_TYPE_SOFTWARE、buildLayer 与 drawing cache 分支
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/Surface.cpp
  role: dequeue、copyback、lock/unlock 与 queue
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/GraphicBuffer.cpp
  role: lockAsync 与 unlockAsync fence
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/HardwareBufferRenderer.java
  role: RenderNode 到 HardwareBuffer 的离屏 HWUI 路径
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceControl.java
  role: 合成树节点与内部 container/effect 类型；Transaction setBuffer、production fence 与 release callback
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/include/android/surface_control.h
  role: NDK buffer fence 与 setBufferWithRelease
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
  role: 可见结果的 composition、present 与 release fence
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/driver-api/dma-buf.rst
  role: 共享 buffer 的 kernel 语义
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/driver-api/sync_file.rst
  role: dma-fence 到 sync_file fd 的语义
- type: internal-reference
  path: rendering_pipelines/S05_mixed_rendering_type.md
  role: 混合出图的对象模型、三类拓扑、同步边界与 Perfetto 证据链
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/TextureView.java
  role: SurfaceTexture frame-available、updateLayer 与宿主 invalidation
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
  role: syncFrameState 中的 pending layer update
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/DeferredLayerUpdater.cpp
  role: SurfaceTexture 最新 buffer 的 acquire 与宿主采样
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java
  role: container、BLAST child、hole-punch、redraw、composition order 与 blur
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
  role: 独立 Surface 的 buffer transaction 与 release
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceControl.java
  role: 多 Surface 状态、buffer、listener、desired present 与 FrameTimeline
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/SurfaceSyncGroup.java
  role: 受控 Surface 的同步组与 merged transaction
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/
  role: RequestedLayerState、layer lifecycle 与 snapshot
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
  role: validate、present-or-validate、present 与 release fences
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c
  role: dma-fence 的 sync_file fd 接口
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c
  role: fence signal、callback 与 wait
- type: official
  path: https://developer.android.com/reference/android/view/SurfaceView
  role: SurfaceView 的公开 API 与版本语义
- type: official
  path: https://developer.android.com/reference/android/view/SurfaceControl.Transaction
  role: Transaction 原子状态、listener 与调度 API
- type: official
  path: https://developer.android.com/reference/android/window/SurfaceSyncGroup
  role: 公开同步组契约
- type: article
  path: https://juejin.cn/post/7670404221932306474
  role: 数据流与控制流的概念入口；对象和节点类型以 Android 17 源码为准
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java
  role: Consumer 创建 Surface 的类注释、CPU Canvas 连接及硬件 Canvas 全量覆盖契约
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferItemConsumer.cpp
  role: acquireBuffer 的 waitForFence 分支
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp
  role: slot 复用与每次 queue 时分配的 frame number
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
  role: 事务筛选、状态合并、层级和快照更新、latch 的调用顺序
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp
  role: 待处理 buffer 计数与未呈现就被替换的 buffer 回收
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Output.cpp
  role: CLIENT 合成缓存、旧 buffer 的 release fence 与 GPU 依赖
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/ComposerHal.cpp
  role: Composer 工厂按服务选择 AIDL 或 HIDL 实现
- type: official
  path: https://source.android.com/docs/core/graphics/aidl-hwc
  role: Android 13 起 HWC HAL 的 AIDL 定义与 HIDL 2.1 至 2.4 弃用范围
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
  role: FrameTimeline 的平台要求、SurfaceView 限制与帧关联字段
tags:
  - software-rendering
  - offscreen-rendering
  - cpu-rasterization
  - skia
  - canvas
  - lockcanvas
  - hardwarebufferrenderer
  - surfacecontrol
related_chapters:
- '2.1'
- '2.4'
- '13.1'
- '13.5'
- '2.9'
- '2.14'
- '13.10'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch13-rendering-pipelines/03-android-view-software.md
- src/part2-performance/ch13-rendering-pipelines/04-android-view-mixed.md
---
# Android 软件、离屏与混合渲染路径

软件渲染回答“谁生成像素”，离屏渲染回答“像素先写到哪里”，这是两个独立的维度：CPU 可以直接写可见 `Surface`，GPU 也可以先把结果画进离屏纹理或 `HardwareBuffer`（可在 CPU、GPU 和硬件模块之间共享的图形 buffer）。拿到一个渲染问题，我们先按顺序确认 Producer（生成 buffer 的组件）、输出位置、Consumer（取得并读取 buffer 的组件）和最终可见 layer。


> 源码基线：平台 AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`（涉及 dma-buf（共享 buffer 的内核机制）、dma-fence（内核同步对象）、sync_file（把 fence 暴露为文件描述符的接口）、调度与内存回收时以内核为准）。

## CPU 光栅化与离屏缓冲区

在 trace 里看到软件路径，或者看到一块内容先落到 Bitmap、`HardwareBuffer` 再进窗口时，我们首先要分清它走的是哪条路。这一节先按“像素由谁生产、结果写到哪里”把常见路径分类，再依次走一遍整窗口软件绘制、业务线程直接写 `Surface`、单 View software layer 与 GPU 离屏，把 CPU 直写可见 Surface 的 lock、draw、post 拆开，最后落到 trace 上怎样识别、成本怎样估算。

### 软件与离屏路径的分类

#### 按“生产方式 × 结果去向”分类

碰到一条渲染路径，我们先问两件事：像素由谁生产，结果先写到哪里。按这两个维度，常见路径可以归纳成四组：

| 生产者 | 结果先写到 | 最终可见对象 | 典型入口 |
|---|---|---|---|
| CPU | 当前窗口或独立 `Surface` buffer | 对应 SurfaceFlinger layer | `ViewRootImpl.drawSoftware()`、`SurfaceHolder.lockCanvas()` |
| CPU | Bitmap 中间结果 | 宿主 App Window | `LAYER_TYPE_SOFTWARE`、显式 Bitmap Canvas |
| HWUI / GPU | GPU render target（渲染目标）或 `HardwareBuffer` | 取决于后续消费者 | 硬件 Canvas 的 `saveLayer()`、`RenderEffect`、`HardwareBufferRenderer` |
| App GPU | `HardwareBuffer` | 独立 `SurfaceControl` layer | EGL / Vulkan 生产后调用 `Transaction#setBuffer()` |

表格前两行是 CPU 软件栅格化，也就是由 CPU 把绘制指令转换成像素；后两行是 GPU 离屏渲染，和软件渲染分属两个维度。所以判断一条路径的性质时，我们盯住生产者和中间结果的去向：中间结果若只交给编码器、算法或缓存，它就停在显示链之外，后面自然也就看不到 SurfaceFlinger latch、HWC present 和 display present fence。

下面的图用于确认中间结果的消费者，以及它是否进入显示链：

```mermaid
flowchart TD
    Classify["确认 Producer 与输出位置"]
    CpuVisible["CPU → 可见 Surface buffer"]
    CpuBitmap["CPU → Bitmap 中间结果"]
    GpuOffscreen["HWUI / GPU → 离屏目标"]
    Direct["HardwareBuffer → SurfaceControl"]
    Host["宿主窗口采样"]
    Pure["编码 / 算法 / 缓存"]
    Layer["可见 layer"]
    SF["SurfaceFlinger<br/>readiness / snapshot / latch"]
    Display["HWC / display<br/>present feedback"]

    Classify --> CpuVisible --> Layer
    Classify --> CpuBitmap --> Host --> Layer
    Classify --> GpuOffscreen --> Host
    GpuOffscreen --> Pure
    GpuOffscreen --> Direct --> Layer
    Layer --> SF --> Display
    Pure --> NoDisplay["没有 display present<br/>除非后续消费者再提交"]
```

从图上看，三条分支的去向各不相同。纯离屏分支停在编码、算法或缓存消费者手里，到这一步还没有产生 SF layer。走宿主窗口采样的，显示链上的记录要到宿主 App Window 上找。走 `Transaction#setBuffer()` 提交的，我们接着跟踪目标 `SurfaceControl` layer 的 transaction、latch、composition、present 与 release。


#### 整窗口软件绘制

这一类对应表格第一行：应用或 Activity 关闭硬件加速时，普通 View 树改由 `ViewRootImpl.drawSoftware()` 绘制。我们沿调用顺序看：锁住窗口 `Surface`，取得 software Canvas，调用 `mView.draw(canvas)`，最后执行 `unlockCanvasAndPost()`。

这条路径通常仍由 `ViewRootImpl` 的测量、布局、绘制遍历和 `Choreographer#doFrame()` 驱动，变的只是窗口 buffer 改由 CPU Canvas 生成：HWUI RenderThread 的 GPU 绘制不参与，VSync 调度则照旧可能起作用。所以 trace 里少了 RenderThread slice，单凭这一点还断定不了在走软件路径，判定要靠后文 Trace 视角列出的那组组合特征。


#### 业务线程直接写 `Surface`

另一类入口由业务代码自己驱动：`Surface.lockCanvas()`、`SurfaceHolder.lockCanvas()` 或 `lockHardwareCanvas()` 是显式 Surface 生产接口：

- `lockCanvas()` 返回 CPU Canvas；
- `lockHardwareCanvas()` 返回硬件加速 Canvas，走的是 GPU 路径；
- `SurfaceHolder` 的生产循环可以放在业务线程中，节奏由应用决定，未必跟随宿主窗口 `Choreographer`。

使用这些入口时，有两点要守住：

- `lockHardwareCanvas()` 每次都必须完整覆盖目标 Surface，buffer 内容不保证跨帧保留，不支持 dirty rect 式局部更新。这个要求写在 [`Surface.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java#606) 的方法注释里。
- `lockCanvas()` 建立的 CPU Producer 连接会一直持续到 Surface 销毁，`unlockCanvasAndPost()` 解除不了它。[官方说明](https://source.android.com/docs/core/graphics/arch-sh)对此有明确警告：连接存续期间，同一 Surface 要改交给 GLES 或视频解码器，就得先重建 Surface 生命周期。

在 trace 里看到 lock/post（取得 Canvas 后提交）时，我们要同时确认线程、Surface/layer 和 Canvas 类型：它可能是软件 Producer，也可能是独立硬件 Canvas Producer。

<!-- gracker-diagram: ch13-02-04-surface-canvas -->
![软件与硬件 Canvas 的目标和执行者](../../assets/diagrams/ch13/ch13-02-04-surface-canvas.png)

图：同样的 lock/post 外形可以对应 CPU 写入或 HWUI/GPU 绘制。Surface.lockHardwareCanvas 使用该 Surface 自己的上下文，我们把它和宿主窗口绘制树分开看。

#### 单个 View 的 software layer

`View#setLayerType(LAYER_TYPE_SOFTWARE, paint)` 只改变该 View 子树的绘制方式。`View.buildLayer()` 的 software 分支调用 `buildDrawingCache(true)`，由 CPU 把子树画到 Bitmap。宿主窗口若开启硬件加速，后续仍有 RenderThread、窗口 BufferQueue、BLAST transaction 和 SurfaceFlinger layer。

如果开启 software layer 后整块内容消失，我们先看缓存有没有建成。[`View.buildDrawingCacheImpl()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java#24650) 在宽或高不大于零、预估大小超过 `getScaledMaximumDrawingCacheSize()` 或分配 Bitmap 遇到 `OutOfMemoryError` 时会标记 `mCachingFailed` 并返回。硬件宿主录制这棵子树时，[`updateDisplayListIfDirty()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java#24342) 只有拿到非空缓存才会录制 `drawBitmap()`。尺寸超限时，我们可以在日志里找 `too large to fit into a software layer`，对比所需字节数和上限。

缓存可用时，这块 Bitmap 和其他 View 内容在应用侧一起画进宿主窗口 buffer。SurfaceFlinger 看到的是 App Window，不会为这棵子树单独建一个 layer。


公开的 `buildDrawingCache()` 从 API 28 起已弃用，业务代码应避免依赖它。[`View` 官方文档](https://developer.android.com/reference/android/view/View#buildDrawingCache(boolean))建议 UI 截图使用 `PixelCopy`；小范围的软件快照可以显式创建 Bitmap Canvas 并调用 `View.draw()`，但这条路径对 `Bitmap.Config.HARDWARE` 图片、实时阴影和 outline clipping（轮廓裁剪）存在兼容性限制。

源码里出现内部 drawing-cache 分支，设备上也未必有名为 `uploadToTexture` 的固定 Perfetto slice；更稳的依据是 CPU Bitmap 栅格化、缓存失效、宿主 HWUI 帧以及可能的纹理上传成本。

#### 三种常被混淆的 layer

| 入口 | 软件 Canvas | 硬件 Canvas |
|---|---|---|
| `LAYER_TYPE_SOFTWARE` | Bitmap 软件层 | 子树先栅格化到 Bitmap，再由宿主硬件帧采样 |
| `LAYER_TYPE_HARDWARE` | 硬件加速关闭时按 software layer 行为处理 | HWUI/GPU 中间层 |
| `Canvas.saveLayer()` | 按需要使用软件中间像素存储 | 按需要使用 GPU 中间渲染目标；不保证每次都新建 FBO |

`saveLayer()` 由 CPU 还是 GPU 执行，取决于当前 Canvas 类型，光看 API 名判断不出来。要确认 Canvas 类型，我们看 `Canvas.isHardwareAccelerated()`，它回答当前 Canvas 是否硬件加速；`View.isHardwareAccelerated()` 只说明 View 所在窗口是否开启硬件加速。所以硬件加速窗口中的 View，仍可能被画到 Bitmap software Canvas 上。


GPU 驱动错误、Surface 失效或资源不足，各有各自的恢复和错误处理路径；“系统会自动把整个窗口降级为软件渲染”这类笼统说法，省掉的恰恰是入口确认这一步。所以 trace 里看到软件路径时，我们回到窗口配置、Canvas 类型、`setLayerType()` 和调用栈，把入口逐一确认。


### 完整执行流程

#### 整窗口 `drawSoftware()` 主链

CPU 直写窗口 Surface 时，可以沿这些调用点跟踪一次成功的绘制：

```text
ViewRootImpl.drawSoftware(...)
  → mSurface.lockCanvas(dirty)
    → nativeLockCanvas(...)
      → Surface::lock(...)
        → dequeueBuffer(&backBuffer, &fenceFd)
        → backBuffer->lockAsync(..., fenceFd)
  → mView.draw(canvas)
  → surface.unlockCanvasAndPost(canvas)
    → unlockSwCanvasAndPost(canvas)
      → nativeUnlockCanvasAndPost(mLockedObject, canvas)
        → Surface::unlockAndPost()
          → mLockedBuffer->unlockAsync(&fd)
          → queueBuffer(sp<GraphicBuffer>::fromExisting(mLockedBuffer.get()), sp<Fence>::make(fd))
```

这条链绕开了 App HWUI RenderThread 的 GPU 绘制，但 BufferQueue slot、release fence、内存映射和下游消费速度仍然约束着它。CPU 栅格化只发生在 lock 成功到 unlock 之间，覆盖不了整条提交和显示路径，所以归因时我们把 lock、draw、post 这几段分开计时。


#### Lock：取得可写 buffer

还没有 CPU 连接时，`Surface::lock()` 先以 `NATIVE_WINDOW_API_CPU` 连接 Surface。随后通过 `dequeueBuffer()` 取得候选 `GraphicBuffer` 和 fence fd（承载同步 fence 的文件描述符），按需补回旧像素，再调用 `GraphicBuffer::lockAsync()`。这一步可能撞上三类成本：

- 没有满足约束的 FREE slot 时，可能按阻塞/超时配置等待或失败。达到 max-dequeued 上限等情况也可直接报错；
- slot 已返回，但 release fence 尚未允许 CPU 写入；
- buffer 首次映射、page fault（访问页尚未映射）或 reclaim（内存回收）拖慢了映射路径。

`lockCanvas()` 的耗时没有跨设备通用的正常值：它除了可能执行 mmap（把 buffer 映射到进程地址空间），还要先经过 dequeue、fence 等步骤。16KB page size（内存页大小）可能改变页表和 fault 行为，但判断某次 GraphicBuffer 映射的快慢，我们要把 gralloc（图形 buffer 分配器）、buffer 复用、访问模式和内存压力一起放进测量，页大小只是其中一个变量。


#### Draw：CPU 生成像素

software Canvas 的 `drawPath()`、`drawText()`、`drawBitmap()` 等操作由 Skia CPU 后端在调用线程上栅格化，写入锁定像素内存。硬件 Canvas 则记录绘制操作，再由 HWUI RenderThread/GPU 执行；这里要分清两条录制链：普通 View 使用宿主绘制树，`Surface.lockHardwareCanvas()` 则使用该 Surface 自己的 `HwuiContext`、`HwuiCanvas` RenderNode 与 HardwareRenderer，是一条独立的录制链，所以我们分析时把它和“录制宿主窗口 DisplayList”分开写。

CPU 栅格化成本由脏区面积、像素格式、混合、裁剪区域、路径复杂度、文字与图片采样共同决定。“每条命令逐像素串行执行”是对它的常见误解：Skia 和 vendor（设备或芯片厂商）库可以动用 SIMD（单条指令并行处理多个数据）、专用实现或内部任务。反过来也一样，Skia 能并行，并不保证 Android View 的 software Canvas 就会把一帧自动均匀分摊到多个 CPU。


#### Unlock & Post：把 buffer 交给 Consumer

`Surface::unlockAndPost()` 调用 `GraphicBuffer::unlockAsync(&fd)`，再用该 fd 构造 fence 并 `queueBuffer()`。CPU 路径没有 HWUI 的 GPU draw completion fence（完成同步信号），但 gralloc unlock 仍可能返回有效 fd，所以软件渲染同样可能带着同步 fence 提交。

取到 buffer 时，像素未必已经可读。比如 [`BLASTBufferQueue`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp#600) 调用 `acquireBuffer()` 时把 `waitForFence` 设为 `false`，拿到队列项就可以把 buffer 和 fence 一起交给 `setBuffer()`。下游读取像素前，仍须等有效的 acquire fence 发出信号。


下面的时序图以 App Window 的 `drawSoftware()` 为主，把 CPU 生产、BLAST/SF transaction 和显示消费分开：

```mermaid
sequenceDiagram
    participant App as MainThread / Surface thread
    participant BQ as Surface + BufferQueue
    participant CPU as Skia CPU raster
    participant BLAST as BLASTBufferQueue
    participant SF as SurfaceFlinger
    participant HWC as HWC / Composer
    participant RE as RenderEngine
    participant DD as Display path

    App->>BQ: lockCanvas(dirty)
    BQ->>BQ: dequeue buffer + release fence
    BQ->>BQ: copyback as needed / CPU lock obeys fence
    BQ-->>App: software Canvas after successful lock
    App->>CPU: Canvas.draw...
    CPU-->>App: pixels written
    App->>BQ: unlockCanvasAndPost
    BQ->>BQ: queueBuffer + producer completion fence
    BLAST->>BQ: acquireBuffer with waitForFence=false
    BQ-->>BLAST: BufferItem + fence
    BLAST->>SF: setBuffer / apply transaction
    SF->>SF: readiness / snapshot / latch
    SF->>HWC: validate or presentOrValidate
    alt presentOrValidate already presented
        HWC-->>SF: cached present / release fences
    else validate completed, present still needed
        SF->>SF: accept composition changes / requests
        opt CLIENT target needs rendering
            SF->>RE: render client target
            RE-->>SF: target buffer + acquire fence
        end
        opt CLIENT target needed
            SF->>HWC: setClientTarget + acquire fence
        end
        SF->>HWC: present
        HWC-->>SF: present fence + available release fences
    end
    par Display feedback
        DD-->>SF: present fence signals if supported
    and Previous buffer replaced
        SF-->>BLAST: release callback for old buffer + fence if any
        BLAST-->>BQ: releaseBuffer for old buffer
    end
```

看图时我们记住两点：`queueBuffer()` 返回了，buffer 未必已经上屏；latch 发生了，panel（物理显示面板）也未必完成扫描。CPU buffer 可能被 HWC 直接消费，也可能由 RenderEngine 采样进 client target（GPU 合成后的显示目标）；走哪条路，由 format（像素格式）、dataspace（颜色空间与范围）、transform（变换）、crop（裁剪）、alpha（透明度）、保护属性、设备能力和本轮其他 layer 共同决定。


自定义 Surface Producer 可能连接自己的 BufferQueue/layer，未必经过图中同一个 App Window BLAST adapter（适配层），它的生产线程和节奏也要单独确认。

#### Dirty Rect 与 copyback（从旧 buffer 补回复用区域）

software Canvas 支持 dirty region（需要重画的区域），也就是只重画需要更新的部分；不过分析要往下再走一步，看看保留的旧像素是怎么补回来的。`Surface::lock()` 比较的是本轮的 back buffer（待写入的后备 buffer）与上一块已提交的 `mPostedBuffer`：

- 上次 `mPostedBuffer` 存在且尺寸、format 兼容时，按内部记录的 `mDirtyRegion.subtract(newDirtyRegion)` 计算需要补回的区域，经 `copyBlt()` 从上一块 buffer 复制到当前 back buffer；
- 没有兼容的 `mPostedBuffer` 时，把新脏区扩成整个 bounds，并清理 slot 的 dirty-region 记录。至于 `copyBlt()` 运行失败，源码里推不出“任意失败都会自动全量重绘”这样的行为；
- `Surface::lock()` 先把最终 dirty bounds 写回传入的矩形（如果有），再用这组 bounds 执行 `lockAsync()`。成功拿到 Canvas 后，调用方必须覆盖这个可能扩大的范围。


所以小脏区是一笔双向的账：CPU 重画可能少了，旧 buffer 到新 buffer 的内存复制却可能多了。尺寸变化、format 变化、Surface 重建、buffer 被丢弃或大范围脏区都会削弱收益。要判断 Dirty Rect 是否有效，我们同时测量 CPU draw 与 copyback 的内存流量。

<!-- gracker-diagram: ed13-02-copyback-branch-and-total-cost -->
![copyback 分支决定保留区域与最终 dirty bounds](../../assets/diagrams/ch13/ed13-02-copyback-branch-and-total-cost.png)

图：copyback 的分支与成本画在一起。有尺寸/format 兼容的 mPostedBuffer 时，按内部 mDirtyRegion 减去 newDirtyRegion 的区域 copyBlt 到 back buffer；没有兼容的前一块 buffer，才把脏区扩成整个 bounds 并清掉 slot 的 dirty 记录。至于 copyBlt 失败后会不会自动全量重画，从源码推不出来。最终的 dirty bounds 会回写给调用方，成功 lock 后要覆盖实际范围。尺寸/format/Surface 生命周期变化会削弱收益，所以 CPU draw 和 copyback 的内存流量要一起测，请求的小矩形只作参考。

#### 单 View software layer 的链路

宿主窗口开启硬件加速时，单个 software layer 可以概括为：

`View 子树 → CPU Bitmap 栅格化/缓存 → 宿主 RenderNode/DisplayList 引用 → RenderThread/GPU 采样 → App Window buffer`

这条路径 CPU 和 GPU 成本并存。缓存有效时可以直接复用 Bitmap；频繁失效或尺寸变化可能让 CPU 反复栅格化。开启 View 跟踪时，我们可以找以 `buildDrawingCache/SW Layer for` 开头的 slice，再对照宿主 RenderThread 的同一帧。缓存重建耗时和纹理上传耗时要分开算，上传另查渲染后端的记录。

<!-- gracker-diagram: ed13-02-software-cache-and-host-sampling -->
![software layer 的缓存分支汇入宿主硬件帧](../../assets/diagrams/ch13/ed13-02-software-cache-and-host-sampling.png)

图：硬件加速宿主内的 software View 链路与缓存分支。有效的 Bitmap 可以直接复用；失效、尺寸变化等会带来 CPU 栅格化与缓存更新，分配和上传按实际后端取证，既不保证每次都有上传，也不保证出现固定的 uploadToTexture slice。两条分支都由宿主 RenderNode 引用，再由 RT/GPU 采样进 App Window buffer；SF 看不到独立的 software View layer。它和整窗口 `drawSoftware()` 是两回事；公开的 `buildDrawingCache()` 自 API 28 起已弃用，内部缓存分支不改变这一结论。

#### GPU 离屏与 `HardwareBuffer`

`HardwareBufferRenderer` 属于 GPU 离屏生产，和整窗口 software Canvas 是两回事：它把 RenderNode 输出到调用方持有的 `HardwareBuffer`，返回的 completion fence 要满足 signal 条件，才算像素生产完成；光收到回调或 fence 对象还差一步，结果有没有送显，还要到显示链上找记录。复用、清屏、所有权和后续提交的完整规则统一见 [13.6 SurfaceControl 与 HardwareBufferRenderer](06-surfacecontrol-hardwarebuffer-renderer.md)；我们在这里只借它说明“离屏”与“软件”是两个独立维度。


#### `SurfaceControl.Transaction#setBuffer()` 直接提交

`Transaction#setBuffer()` 可以绕过该 layer 的常规 `dequeueBuffer()` / `queueBuffer()` 循环，直接把 buffer 交给 SurfaceFlinger。Java `setBuffer()` 要求 `HardwareBuffer` 同时带有 `HardwareBuffer.USAGE_COMPOSER_OVERLAY` 和 `HardwareBuffer.USAGE_GPU_SAMPLED_IMAGE`，以支持显示硬件或 GPU 消费。像素还没写完时要传入有效的 production/acquire fence，传 `null` 或无效 fence 等同于没有提供这项依赖。

Java 的 release callback 是可选参数。[`setBuffer()` 文档](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceControl.java#5060) 建议连续绘制时注册它，跟踪每块 buffer 何时能再写。回调带回有效的 `SyncFence` 时，我们要等它发出信号，或把这项等待交给下游。省略回调时，旧 buffer 已可复用这件事要另行确认，新帧的 present 时间是另一回事。

NDK 从 API 36 起推荐用 [`ASurfaceTransaction_setBufferWithRelease()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/include/android/surface_control.h#391)。输入 buffer 需要 `AHARDWAREBUFFER_USAGE_GPU_SAMPLED_IMAGE`，传入的 acquire fence fd 由框架接管。回调返回的 release fence fd 则归接收方：`-1` 表示已释放，非负时要等信号再复用，用完关闭 fd。注册了这个回调，就不要再从 `ASurfaceTransaction_OnComplete` 重复释放同一块 buffer。

usage（buffer 的允许用途标志）声明的只是 buffer 允许的用途，HWC 会不会选 DEVICE（显示硬件合成）composition，仍要经过本帧的合成协商才知道。完整提交与回收协议由 [13.6 SurfaceControl 与 HardwareBufferRenderer](06-surfacecontrol-hardwarebuffer-renderer.md) 维护。

<!-- gracker-diagram: ch13-02-17-direct-buffer-reuse -->
![直接 setBuffer 的提交与回收协议](../../assets/diagrams/ch13/ch13-02-17-direct-buffer-reuse.png)

图：直接 buffer transaction 可以替代该 Layer 的普通生产队列循环。production fence 约束读取，release 通知携带的有效 fence 仍须满足后才能复用。

### 与硬件加速路径的核心差异

选路径之前，我们把“CPU 直写可见 Surface”和标准 HWUI App Window 放在一起对比：差异集中在像素生产和等待点上；单 View software layer 则混合了两者。

| 维度 | CPU 直写可见 Surface | 标准 HWUI App Window |
|---|---|---|
| 窗口像素生产者 | App 线程上的 Skia CPU raster | HWUI RenderThread / GPU |
| 主线程职责 | 整窗口软件 draw 时直接生成像素 | 更新状态、measure/layout、录制 RenderNode/DisplayList |
| RenderThread | 窗口 buffer 生产不依赖 HWUI RenderThread | 执行 sync、draw 与 GPU submission |
| 主要 Producer 等待 | `dequeueBuffer()`、release fence、CPU buffer lock | UI↔RT sync、dequeue、GPU queue/fence |
| 提交后 | 目标若为可见 Surface，继续走对应 Consumer/SF/HWC；App Window 常经 BLAST | 经宿主 BLAST/SF/HWC 显示 |
| 部分更新 | dirty region 可能触发 copyback | RenderNode/display list 复用、damage（内容变化区域）与 GPU/HWC 策略 |
| 适合的证据 | App 线程 Running、lock/post、CPU memory traffic | `doFrame`、`syncAndDrawFrame`、`DrawFrame`、GPU、queue |

选路径时我们还要算上 GPU 的初始化、同步和资源转换成本。极小、低频、一次性的 Bitmap 生成交给 CPU 可能更划算；持续窗口动画、大面积混合、模糊和高分辨率重绘通常更适合硬件路径。最终下结论，要拿目标设备的 CPU/GPU 时间、内存流量、功耗和 deadline（截止时间）数据来支撑。

#### 三类 fence 的分工

| fence | 保护的边界 | 典型等待方 |
|---|---|---|
| production / acquire fence | Producer 已写完，Consumer 可以读 | 宿主 GPU、SurfaceFlinger、编码器或算法模块 |
| display present fence | 本轮 display frame 到达显示 present 边界 | SurfaceFlinger 显示时间线 |
| layer release fence | Consumer 不再读取该 buffer，可以回池复用 | Producer / buffer pool |

纯离屏任务通常只涉及生产完成与消费者 release 这两条同步关系；没有可见 layer，也就没有该结果对应的 SF latch、HWC present 和 display present fence。

<!-- gracker-diagram: ed13-02-cpu-unlock-and-three-fences -->
![CPU unlock 的完成信号，与 present、release 分开跟踪](../../assets/diagrams/ch13/ed13-02-cpu-unlock-and-three-fences.png)

图：`GraphicBuffer::unlockAsync()` 可能返回有效 fd，也可能没有 fence。queue 时传递的依赖约束像素读取，取到队列项时未必已经满足。Producer 再写旧 buffer 前要等对应的有效 release fence；收到通知、fd 或对象，和信号已到是两回事。纯离屏结果没有对应的 display present；显示链上的 present 与 release、面板光学测量要分别核对。

进入内核后，共享图形 buffer 通常由 dma-buf 表示，生产与消费依赖 dma-fence，sync_file 把 fence 暴露为 fd。上层的 `SyncFence`、native fence fd 和内核 dma-fence 是同一条同步路径上的不同接口层；各自保护哪个生命周期阶段，我们按调用上下文来判断。

### Trace 视角

“`lockCanvas < 1ms`、draw 占 80%、`doFrame < 16ms`”这类门槛，换一组刷新率、分辨率、设备或业务就可能不成立。所以我们拿到一段 Perfetto，先不比数字，先问四个问题：

1. 谁生产像素：MainThread、Surface thread、HWUI RenderThread、App GL/Vulkan thread，还是外部硬件？
2. 结果写到哪里：可见 Surface buffer、Bitmap、GPU render target 还是 `HardwareBuffer`？
3. 谁消费结果：宿主窗口、SurfaceFlinger、编码器、ImageReader、算法模块还是缓存？
4. 结果是否进入显示链：有没有目标 layer 的 transaction、latch、composition 与 present？

#### 识别整窗口软件路径

下面几条同时出现时，我们手里的依据就比较强：

- 窗口配置关闭硬件加速，或调用栈进入 `ViewRootImpl.drawSoftware()`；
- MainThread traversal（测量、布局和绘制遍历）内出现 `Surface.lockCanvas()`、`mView.draw()`、`unlockCanvasAndPost()`；
- 目标 App Window 仍有 buffer transaction / latch；
- 同一窗口帧没有对应 HWUI `DrawFrame` 和 GPU window draw。

其中“没有 `DrawFrame`”单独拿出来说明不了什么：trace 可能漏采，窗口可能没有重绘，画面主体也可能来自 SurfaceView、游戏引擎、Camera 或视频 Producer。


#### 识别单 View software layer

这类路径的特征是宿主 HWUI 帧和前置的 CPU Bitmap 工作同时出现，我们可以关注：

- software layer 的创建、缓存失效和 Bitmap 分配；
- App 线程 CPU raster、Bitmap upload 或 texture update；
- 宿主 `syncAndDrawFrame` / RenderThread `DrawFrame`；
- 最终 App Window 的 transaction、latch 和 present。

slice 名会随渲染后端、vendor 和 trace 配置变化。找不到固定的 `uploadToTexture` 字符串时，我们改用调用栈、buffer/texture id、线程和明确的相邻时序，把这些线索串成一条链。


#### 拆开 lock、draw 与 post

`lockCanvas()` 变长时先看线程状态：

- Sleeping/blocked 且落在 dequeue、futex（线程同步原语）或 fence wait：优先查 slot、release 和 Consumer 节奏；
- Running 且伴随 page fault、reclaim 或高内存流量：查映射、copyback 和内存压力；
- lock 成功后 `View.draw()` / Canvas draw 长时间 Running：再归因到 CPU 栅格化与业务绘制。

`unlockCanvasAndPost()` 变长时，直接写成“CPU 画慢”同样草率；我们要查的是 gralloc unlock、queueBuffer、Binder/transaction、队列是否因 Consumer 处理较慢而阻塞，以及线程调度。

<!-- gracker-diagram: ed13-02-lock-draw-post-evidence -->
![按 lock、draw、post 区间分开查工作与等待](../../assets/diagrams/ch13/ed13-02-lock-draw-post-evidence.png)

图：CPU 直写 Surface 的各个区间与对应线索画在一起，这些区间没有固定的正常耗时。lock 段分选槽/数量约束、release fence 和映射 fault/reclaim/copyback；无槽可等待、超时或失败，数量上限也可能直接报错。只有成功 lock 之后的实际 software Canvas draw 才归 CPU 栅格化；post 继续拆 gralloc unlock、queue、事务和调度，按对应 Consumer 与 buffer 看背压。blocked/Running 要结合调用栈判断，post 长推不出 CPU 画慢，queue 返回也推不出已显示。

#### 离屏结果的确认依据

`HardwareBufferRenderer` 的回调延后时，我们分别看同进程 HWUI RenderThread 的排队/提交和回调 Executor 的执行等待；回调中还要检查 `RenderResult` status，并在消费前等待或向下游传递其 completion fence。GPU 执行与 fence signal 可能晚于回调到达，判断 GPU 完成要看 fence signal，callback 时间只作参考。`setBuffer()` 已 apply 但 layer 未更新时，再查 production fence、transaction readiness、desired present time、可见性与旧 buffer 是否沿用。


纯离屏任务没有目标 SF layer 属于正常现象；这时我们去找编码器、ImageReader、缓存或算法 Consumer，用 buffer id、fence 和 request/callback 把生产和消费关联起来。

<!-- gracker-diagram: ed13-02-hbr-result-callback-and-gpu-fence -->
![HBR 回调的到达，与 GPU 写入完成分开观察](../../assets/diagrams/ch13/ed13-02-hbr-result-callback-and-gpu-fence.png)

图：HBR 请求、结果与四轨异步依赖画在一起。同进程共享的 HWUI RT 先排队/同步/提交 GPU 工作，Executor 另行执行 RenderResult，先检查 status；只有成功结果才继续按对应 completion fence 消费，或把依赖传给下游。回调可以早于 GPU 完成，也可能因 Executor 忙而延后；四轨长度没有实测依据，也不是三段固定串行时长。回调或 fence 对象到达替代不了 signal，结果是否显示仍由后续 Consumer 和显示链决定。

#### 连续帧量化

我们连续跟踪几帧，记录请求、拿到可写 buffer、生产完成和提交的时间。进入显示链的帧再对齐 latch 和 present，回收时单独核对旧 buffer 的 release。同一块 buffer 会反复使用，[`BufferQueueProducer::queueBuffer()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp#1087) 每次成功入队都会分配新的 frame number。走 BufferQueue 时，先按队列和 frame number 区分提交，再用 buffer id、SurfaceFrame token 或 transaction id 对照上下游，区分下面四种情况：


- Producer 工作变慢；
- Consumer 间隔变长；
- buffer 池耗尽后迫使 Producer 等待；
- App 按时提交，但 SF/HWC/display 后段错过 deadline。

FrameTimeline 只覆盖进入相应可见 SurfaceFrame/DisplayFrame 的部分。Bitmap、纯离屏 GPU pass（一次离屏渲染过程）或编码输入生成完成，并不会自动得到 FrameTimeline present 结论。

### 性能特征与适用场景

#### 像素存储估算

估算成本时，我们先从像素存储入手。RGBA_8888 的红、绿、蓝、透明度通道各占 8 bit，每个像素占 4 byte。对尺寸相同、像素紧密排列的 buffer，像素存储总量（字节）为：

`width × height × 4 × 同时存活的 buffer 数`

1440 × 3200 的单块紧密排列 RGBA_8888 像素数据约为 17.6 MiB；若同时存活三块，约 52.7 MiB。这是未计 stride、对齐、压缩/布局元数据和额外资源的估算，实际分配字节数需查 allocator 与 buffer 描述。这里的“三块”只是示例，BufferQueue 或 buffer pool 未必固定就是三缓冲。


像素存储之外，还可能有 dirty copyback、CPU 写入、纹理上传、GPU 采样、client target 和编码/算法 Consumer 的开销。单块 buffer 的字节数只表示存储容量，一帧在各阶段读写的总内存流量往往比它大得多。

#### 常见成本

- 大面积 CPU raster：路径、模糊、复杂 clip（裁剪区域）、图片缩放和多层 alpha 会增加算术与访存；
- copyback：小脏区减少重画时，也可能产生旧 buffer 到新 buffer 的内存复制；
- software layer 失效：重复生成 Bitmap、CPU draw、上传，以及 GC 或 native 分配带来的回收与分配开销；
- GPU 离屏 pass：中间 render target 过大、渲染次数过多或 completion fence 较晚；
- buffer 池过深：更多实际分配会占内存，实际积压增加才会拉长排队延迟。仅提高池上限不保证两者同时增加；
- format/transform/alpha 不匹配：可能增加 RenderEngine CLIENT（SurfaceFlinger 使用 GPU 合成） composition。

另外，要写 thermal throttling（温控降频）结论，光有 CPU 高占用还不够，我们应同时看到温度/thermal event、频率上限变化、调度状态和持续负载；单帧 CPU raster 只证明该帧存在 CPU 绘制工作。


#### CPU 与离屏路径的适用场景

可以合理使用 CPU software 或离屏路径的场景包括：

- 生成小尺寸、低频、一次性的 Bitmap 快照，且内容能由 software Canvas 表达；
- 兼容性验证，需要比较 software 与 hardware Canvas 行为；
- 明确由 CPU 算法写入、随后交给非显示 Consumer 的 buffer；
- 简单、低刷新率的独立 Surface 绘制，且实测满足功耗和 deadline；
- 需要 `HardwareBufferRenderer`、EGL/Vulkan 离屏或 `setBuffer()` 直接提交的系统级处理路径。

反过来有两条常见误用：仅为解决一次硬件绘制问题就长期关闭整个窗口硬件加速，或者把 `LAYER_TYPE_SOFTWARE` 当作通用性能开关。发现意外的软件路径时，我们检查 Manifest/Activity 的 `hardwareAccelerated`、`setLayerType()`、实际 Canvas 类型和 Surface Producer 调用栈。


#### Android 12—17 版本边界

| 平台 | 相关公开能力 | 诊断影响 |
|---|---|---|
| Android 12 / API 31 | CPU Surface、View software layer、HWUI 离屏路径已成熟；`RenderEffect` 公开 | BLAST/FrameTimeline 是现代显示分析背景，纯离屏结果仍没有显示时间线 |
| Android 13 / API 33 | `SurfaceControl.Transaction#setBuffer()`、`SyncFence`、Java release callback 和 `addTransactionCommittedListener()` 公开 | 可跟踪事务应用和 buffer 回收；committed 不等于已呈现 |
| Android 14 / API 34 | `HardwareBufferRenderer` 公开 | `RenderNode → HardwareBuffer` 使用同进程共享的 HWUI RenderThread |
| Android 15 / API 35 | `setFrameTimeline()`、`setDesiredPresentTimeNanos()` 和 `addTransactionCompletedListener()` 公开，受 `sdk_desired_present_time` flag 约束 | 直接提交可以表达目标显示周期；completed 仍不等于 buffer release |
| Android 16 / API 36 | NDK `ASurfaceTransaction_setBufferWithRelease()` | Native producer 获得专门的 buffer release callback |
| Android 17 / API 37 | 四条主路径延续，SF 使用 FrontEnd snapshot 和 CompositionEngine，Composer 仍有 AIDL 与 HIDL 两个分支 | 按 `android-17.0.0_r1` 核对服务类型、调用入口和 flag，不能仅凭系统版本选定 HAL 路径 |


#### 平台源码入口

平台侧源码入口如下：

- [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)：`drawSoftware()`、窗口 Surface lock/draw/post；
- [`Surface.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java) 与 [`android_view_Surface.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_view_Surface.cpp)：Java Canvas 到 native Surface；
- [`Surface.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/Surface.cpp) 与 [`GraphicBuffer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/GraphicBuffer.cpp)：dequeue、copyback、`lockAsync()`、`unlockAsync()`、queue；
- [`View.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java) 与 [View layer 官方说明](https://developer.android.com/develop/ui/views/graphics/hardware-accel)：`LAYER_TYPE_SOFTWARE` 的 Bitmap 语义和 Canvas 判断；
- [`HardwareBufferRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/HardwareBufferRenderer.java)：common render thread、completion fence、清屏和所有权规则；
- [`SurfaceControl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceControl.java)：`setBuffer()`、usage、production fence、release callback 和 present-time API；
- [`include/android/surface_control.h`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/include/android/surface_control.h)：NDK acquire fence 与 API 36 `ASurfaceTransaction_setBufferWithRelease()`；
- [`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp) 与 [`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp)：可见 layer 的 transaction、composition、present 和 release。

内核侧源码入口如下：

- [`Documentation/driver-api/dma-buf.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/driver-api/dma-buf.rst)：共享 buffer；
- [`Documentation/driver-api/sync_file.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/driver-api/sync_file.rst) 与 [`drivers/dma-buf/sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)：dma-fence 到 fence fd；
- [`mm/`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/)：page fault、reclaim、PSI（Pressure Stall Information，压力停顿信息）等内存侧线索。实际 gralloc、GPU driver 和 dma-buf heap 的行为，仍要用目标设备上的记录来补充。

交叉阅读：

- [13.1 Android View 渲染管线与分析方法](01-android-view-pipeline-analysis.md)
- [13.6 SurfaceControl 与 HardwareBufferRenderer](06-surfacecontrol-hardwarebuffer-renderer.md)
- [2.8 BufferQueue、Gralloc 与 Sync Fence](../../part1-fundamentals/ch02-rendering/08-bufferqueue-gralloc-sync-fence.md)
- [2.7 GPU 渲染与图形 API 选型](../../part1-fundamentals/ch02-rendering/07-gpu-rendering-graphics-api.md)

#### 小结

CPU `lockCanvas()` 可以直接生成可见 Surface buffer。`LAYER_TYPE_SOFTWARE` 只把 View 子树栅格化成 Bitmap。硬件 Canvas 可直接生成目标 Surface 内容，也可产生中间目标。`HardwareBufferRenderer` 与 EGL/Vulkan 离屏路径可生成 GPU 中间结果。`Transaction#setBuffer()` 把 `HardwareBuffer` 接入独立 layer。

定位问题时，我们按 Producer、中间 buffer、Consumer、可见 layer 的顺序逐项确认，再分别核对 production fence、display present fence 和 layer release fence 各自约束的是哪一段，这样才能区分像素生成、buffer 等待、Consumer 处理与 SF/HWC/display 后段延迟。

## CPU、GPU 与多 Surface 混合

离屏结果进入最终窗口后，可能与 HWUI、SurfaceView 或 GPU 内容共同合成，这时我们要明确每块内容的生产者和同步信号。混合渲染页面可能包含普通 View、Compose、`TextureView`、`SurfaceView`、嵌入式 `SurfaceControlViewHost`、视频、Camera、地图或游戏引擎等多种内容路径。

AOSP 能证明的是公共接口与系统合成行为；目标应用采用哪种 Producer、buffer format（像素格式）和 layer 拓扑，则要根据当前 trace、实际图层层级和业务配置来确认。

### 什么是混合渲染

“混合渲染”是我们的诊断分类，Android framework 里没有对应的类。页面满足下面两个条件时，适用这里的方法：

- 存在两条以上能区分 Producer 或 Consumer 的内容路径；
- 这些路径共同影响同一屏的可见结果。

只看到多个线程、多个 `queueBuffer()` 或多个 SurfaceFlinger layer 还不够，因为 SystemUI、壁纸、输入法和导航栏本来就会参与 display composition（显示合成）；我们关注的是目标页面自身引入的多路内容关系。

#### 三种拓扑

##### 宿主采样型

外部 Producer 把 buffer 交给 `SurfaceTexture`，应用进程内的 HWUI Consumer 取得最新纹理内容，再采样进宿主 App Window——`TextureView` 是典型入口。走这条路，外部内容最终成为宿主窗口 buffer 的一部分。

正因为外部内容是先被宿主取走、再写进窗口 buffer 的，SurfaceFlinger 通常只看到最终的宿主 layer，与该 Texture 输入一一对应的独立可见 layer 是找不到的；错帧可能发生在外部 queue、宿主 acquire、GPU 采样或 host BLAST 提交中的任一阶段，我们得逐段看。

##### 独立 layer 型

`SurfaceView`、应用自管 `SurfaceControl` 或嵌入式 Surface hierarchy（图层层级）保留独立 buffer layer。宿主与独立内容各自提交，所以目标 display frame 用哪块 buffer、哪组位置和裁剪等几何状态，由 SurfaceFlinger/HWC 决定。


##### 组合型

页面既有由宿主采样的 Texture 输入，也有独立 layer。宿主 buffer 已经包含多路输入，SurfaceFlinger 又把宿主与独立内容组合起来，此时至少有三个 deadline 要盯：

1. Texture 输入是否赶上宿主取帧/采样，并在实际读取前满足 acquire fence；
2. 宿主 App Window 是否赶上目标 SF display frame；
3. 独立 layer 的 buffer 与几何是否赶上同一个 display frame。

我们用下面的拓扑图区分“由宿主采样”和“保持独立 layer”：


```mermaid
flowchart TD
    HostState["View / Compose host state"] --> HostRT["Host HWUI RenderThread"]

    TextureProducer["Texture producer"] --> ST["SurfaceTexture BufferQueue"]
    ST --> DLU["DeferredLayerUpdater<br/>app-process consumer"]
    DLU --> HostRT

    HostRT --> HostBLAST["Host App Window BLAST"]
    HostBLAST --> HostLayer["Host buffer layer"]

    IndependentProducer["Independent producer"] --> IndependentQueue["Independent Surface / BLAST"]
    IndependentQueue --> IndependentLayer["Independent buffer layer"]

    HostLayer --> FE["SurfaceFlinger FrontEnd<br/>state + snapshot"]
    IndependentLayer --> FE
    FE --> CE["CompositionEngine"]
    CE --> HWC["HWC / Composer"]
    CE -. "CLIENT GPU composition" .-> RE["RenderEngine client target"]
    RE -->|"client target + acquire fence"| HWC
    HWC --> Display["Display present + release feedback"]
```

图中 Texture 输入在 App RenderThread 中变成宿主窗口像素，独立 Surface 保持单独的 SF buffer layer。分析前我们先判断每路内容走的是哪条路径。

#### 一次 display 更新怎样汇合

我们以“宿主控制层 + TextureView 地图 + SurfaceView 视频”为例，看一次可见更新要经过哪些阶段：

1. 地图 Producer 向 `SurfaceTexture` 提交 buffer，frame-available（新帧可用）回调借此请求宿主更新；
2. 宿主 MainThread 在 `Choreographer#doFrame()` 中更新 View/Compose 状态和 RenderNode；
3. RenderThread 在 `DrawFrameTask::syncFrameState()` 处理 pending 的 `DeferredLayerUpdater`，需要更新纹理时取得最新队列内容，读取前仍须遵守其 fence；
4. HWUI 将地图、普通 View、遮罩和控制层画入宿主 App Window buffer；
5. 宿主 BLAST 把 host buffer transaction 交给 SurfaceFlinger；
6. 视频 Producer 按自己的 cadence（输出间隔）向 SurfaceView BLAST child 提交独立 buffer 和 acquire fence；
7. SurfaceView container（控制位置和层级的容器 layer）的 position、crop、alpha、visibility 与 relative Z（相对其他 layer 的叠放顺序）都由相应 Transaction 更新；
8. SurfaceFlinger FrontEnd 处理各路状态和 buffer readiness（buffer 是否具备处理条件）。没有选中新 buffer 的 layer 可以沿用此前已选中的内容；
9. SurfaceFlinger/CompositionEngine 与 HWC 针对目标 display 参与输出的 layer 协商 DEVICE 合成还是 CLIENT 合成，前者交给显示硬件，后者在必要时由 SurfaceFlinger 用 RenderEngine 生成 client target；
10. present 路径分别收集 display 的 present fence 和可用的 layer release fence。后者可能对应被替换的旧 buffer，HWC 也可能没有为某个 layer 返回有效 fence。

这十步之间，系统不会自动创建一个共享的“业务帧”对象：目标 present 可能组合新宿主与旧视频，也可能让新视频配上旧 container 几何。需要同步的业务关系，必须由应用或受控 Surface 的同步机制明确表达。


#### 常见组合

| 页面组合 | SurfaceFlinger 侧常见形态 | 诊断入口 |
|---|---|---|
| 普通 View + `TextureView` | 通常只有宿主 App Window 主体 layer | 外部 queue、SurfaceTexture acquire、宿主 GPU、host BLAST |
| 普通 View + `SurfaceView` | 宿主 layer + SurfaceView container/content hierarchy | 宿主帧、独立 buffer、几何、hole-punch（在宿主中清出透明区域）、每个 layer 的内容选择 |
| `TextureView` + `SurfaceView` | Texture 内容进入宿主，另有独立 SurfaceView layer | 两套输入队列、宿主采样、独立 layer、HWC |
| 多个 `SurfaceView` / `SurfaceControl` | 宿主 + 多个独立 layer | parent/Z-order、每路 `BufferTX`、同步组、composition type |
| `SurfaceControlViewHost` 嵌入 | 宿主 hierarchy 下有跨进程 child | `SurfacePackage`（跨进程传递 Surface 层级的对象）、`AttachedSurfaceControl`（宿主提供的附着点）、sync group、可见性 |
| WebView / Flutter / 游戏 + 原生 Surface | 取决于引擎承载模式 | 先恢复真实 layer/BufferQueue 拓扑，再分析引擎线程 |

拿框架名去定拓扑是常见误区：同一个播放器可能在不同模式下使用 `TextureView` 或 `SurfaceView`，同一个 Camera 页面也可能输出到预览 Surface、ImageReader 和编码 Surface，所以拓扑我们以实际配置为准。

#### 生命周期变化与拓扑

播放器切换承载模式、Camera 重建 output 或 WebView 进入全屏视频时，我们先对比切换前后的 layer id 和 BufferQueue，确认哪一路换了对象。父子关系变化（reparent）这件事本身，说明不了旧 layer 或队列已失效。

例如，视频 layer 的 id 没变，画面却在换父节点后被裁掉了。先沿新父链检查变换、裁剪、可见性和 Z-order。API 29 起公开的 [`Transaction.reparent()`](https://developer.android.com/reference/android/view/SurfaceControl.Transaction#reparent(android.view.SurfaceControl,%20android.view.SurfaceControl)) 会改变子层继承这些属性的来源。源码里的 [`RequestedLayerState`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/RequestedLayerState.cpp#309) 在 `eReparent` 分支更新 `parentId`，另行判断 layer 能否销毁。

| 对象 | 生命周期信号 | 常见失败 |
|---|---|---|
| `SurfaceView` | `surfaceCreated/Changed/Destroyed`、lifecycle strategy（Surface 保留或销毁策略） | Producer 仍写旧 Surface、container 已显示但承载内容的 child layer 无首帧 |
| `TextureView` | `onSurfaceTextureAvailable/Destroyed`、visibility、`setSurfaceTexture()` | Producer 已换队列，分析仍跟旧 `SurfaceTexture` |
| `SurfaceControlViewHost` | `SurfacePackage` attach/clear/reparent、远端 Binder | child hierarchy 断开、同步组对象退出 |
| Media/Camera output | session/output config（会话/输出配置）、codec surface switch、secure 属性 | 切换期无 buffer、旧 buffer 保留、保护能力不匹配 |
| App Window | attach/detach、relayout、window Surface replacement | host layer id、BLAST queue、FrameTimeline token 改变 |


黑屏排查可按“对象与 Producer → 首 buffer transaction → readiness/本轮是否采纳 → layer 可见与几何 → 读取前 fence → composition/present”逐项检查。这是排查顺序，各事件可异步交错，fence signal 未必先于 latch。`surfaceCreated()` 已回调只说明对象生命周期走到该阶段，离“有可显示 buffer”还有后面几步。


### 并行生产机制

以“宿主控制层 + TextureView 地图 + SurfaceView 视频”为例，三路内容各有各的节奏，我们逐路看。

#### 宿主 View / Compose

宿主按 `vsync-app` 驱动 MainThread 与 RenderThread：

1. `Choreographer#doFrame()` 处理 INPUT、ANIMATION、INSETS_ANIMATION、TRAVERSAL、COMMIT；
2. View/Compose 更新 RenderNode/DisplayList；
3. RenderThread 生成宿主窗口 buffer；
4. host BLAST 把 buffer transaction 送到 SurfaceFlinger。


#### TextureView 由宿主采样

地图或视频 Producer 向 `SurfaceTexture` queue buffer。这里以硬件加速宿主为前提，因为 `TextureView` 在软件渲染窗口中不会绘出内容。frame-available 回调安排 layer update 和 View invalidation，宿主硬件 draw 记录 `TextureLayer`；到了 `DrawFrameTask::syncFrameState()`，pending layer 由 `DeferredLayerUpdater::apply()` 处理，只有需要更新纹理时才经 `ASurfaceTexture_dequeueBuffer()` 取得队列内容，后续宿主 GPU 采样仍须满足输入 fence。

源码注释明确指出，`ASurfaceTexture_dequeueBuffer()` 会丢弃此前尚未消费的帧，只保留最新一帧。所以外部 Producer 已经 queue buffer，还说明不了宿主本帧采到了它；我们把 frame-available、宿主 traversal、`DeferredLayerUpdater` acquire 与 host draw 的时序逐段对齐。

<!-- gracker-diagram: ch13-02-35-texture-latest -->
![TextureView 的通知、取帧与采样](../../assets/diagrams/ch13/ch13-02-35-texture-latest.png)

图：frame-available 只是请求宿主更新。宿主随后更新纹理时才取帧，可能丢弃排队的旧帧，只取最新内容。所以已 queue 不证明宿主本帧采到了它。

#### 独立 Surface

视频、Camera、游戏或嵌入式 UI 可以向独立 Surface 提交 buffer。它可能由应用线程、codec、provider/HAL（服务提供进程或硬件抽象层）、引擎或远端进程生产，未必统一经过 App UI Thread、HWUI RenderThread 或同一个 BLAST adapter（适配层），我们得逐路确认它的生产线程。

内容节奏可以是 24/30/60 fps、sensor（传感器）节奏或引擎 VSync，与宿主 `vsync-app` 不同，但几路内容仍共享：

- SurfaceFlinger/HWC 的 display composition；
- overlay plane（硬件叠加平面）、scaler（硬件缩放器）、bandwidth（内存带宽）等硬件资源，以及 GPU 与内存；
- container 的 position、crop、alpha、visibility 和 Z-order；
- display mode、present 与 release 节奏。

所以“两路独立”只指 Producer 和队列可以分别推进，资源与状态上的依赖仍然存在。主线程卡顿时视频解码未必停止，但遮罩、container 几何、hole-punch 或可见性可能停留在旧状态。


#### 谁生产、写到哪里、谁消费

分析混合页从建立对象清单开始。清单要区分数据流与控制流：`Surface` 通常由图像 Consumer 创建，再交给 Producer 绘制；`SurfaceControl` 控制合成树中的节点，`Transaction` 更新位置、裁剪、层级等显示属性，也能通过 `setBuffer()` 提交 buffer。像素的生产、提交和消费，以及图层状态的更新，要分别核对，再关联到同一内容对象。[来源: [Android 图形系统全景 §3：层级之间的关系](https://juejin.cn/post/7670404221932306474)] [已验证: `android-17.0.0_r1` 的 [`Surface.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java) 类注释；[`SurfaceControl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceControl.java) 类注释与 `Transaction#setBuffer()`。]

`Surface` 对关联的 Consumer 只起弱引用作用；仅持有 `Surface`，Consumer 仍然可能被回收。维护 Producer 的同时，也要保持 `SurfaceTexture` 等 Consumer 的有效生命周期。[`Surface.java` 类注释](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java#51)明确说明了这一点。

layer tree 中还包含不承载 buffer 的节点：container layer 本身不渲染，effect layer 没有关联 buffer。统计 Producer 和队列前，先核对节点类型与 parent/child，找到实际承载 buffer 的节点。[已验证: `android-17.0.0_r1`，`SurfaceControl.java` 的内部 `Builder#setContainerLayer()` / `setEffectLayer()`（均为 `@hide` 源码入口），以及 [`SurfaceView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java) 的 `createBlastSurfaceControls()`。]

每条内容路径至少记录一行：

| 字段 | 要记录的内容 | 常用证据 |
|---|---|---|
| 内容 | 视频、预览、地图、控制层、远端 UI | 页面结构、layer name、业务配置 |
| Producer | 应用线程、codec、camera provider/HAL、引擎、远端进程 | BufferQueue connect、queue、调用栈、进程/线程 |
| Consumer | HWUI SurfaceTexture Consumer、BLAST/SF、ImageReader、编码器 | layer tree、BufferQueue 名、源码路径 |
| 最终 SF layer | 宿主、独立 content child、color/effect layer（纯色/效果图层） | layer trace、dumpsys |
| 几何所有者 | ViewRoot、SurfaceView container、应用 Transaction、远端 host | parent、crop、matrix（变换矩阵）、relative-Z transaction |
| 帧节奏 | `vsync-app`、媒体 timestamp（内容时间戳）、sensor cadence、引擎 VSync | Choreographer、Producer timestamp、业务 trace |
| fence | acquire/release 属于哪块 buffer 和哪条队列 | fence fd、sync wait、release callback、driver trace |
| 同步约束 | 同一 Transaction、SurfaceSyncGroup、frame number、desired present | API 调用、transaction id、sync trace |

Producer 进程没有一张固定名单可查。可靠的做法是我们从目标 BufferQueue connection、queue 调用和 completion fence 反向查找，进程名只能帮助缩小范围。


### 宿主透明区域与合成

多路内容叠在同一屏上时，我们先看宿主窗口要给下方的 SurfaceView 让出哪块透明区域，再看 SurfaceFlinger 和 HWC 怎样把这些 layer 合成到一起。

#### SurfaceView 的 hole-punch

默认位于宿主下方的 SurfaceView，需要把宿主窗口对应区域清成透明，这一步就是 hole-punch。行为可以从源码直接确认：`SurfaceView.draw()` / `dispatchDraw()` 在 `mDrawFinished` 且 Surface 位于 parent 下方时调用 `clearSurfaceViewPort()`，后者通过 `Canvas.punchHole()` 处理矩形或圆角区域及 alpha。

`mDrawFinished` 在 `surfaceRedrawNeededAsync` 的回调集合完成后置为 `true`，它表示 Framework 认为 Surface redraw 回调阶段已经结束。至于 Producer 有没有提交首个 buffer、该 buffer 有没有被 latch 或 present，我们还要继续看 Producer connection、首个 buffer transaction、acquire fence、layer 可见性和目标 present。

<!-- gracker-diagram: ch13-02-38-hole-punch -->
![SurfaceView 在宿主下方时的透明区域](../../assets/diagrams/ch13/ch13-02-38-hole-punch.png)

图：宿主下方的内容要透过宿主里的透明区域才能被看到。mDrawFinished 表示 redraw 回调阶段结束，不证明首 buffer 已提交、latch 或 present。

看 SurfaceView 时，我们还要分清它内部的三个对象：

- `mSurfaceControl`：container，管理位置、裁剪、透明度、blur 等状态；
- `mBlastSurfaceControl`：承载 Producer buffer 的 BLAST content child；
- `mBackgroundControl`：按 format、Z-order 和配置决定显隐的背景纯色 color layer（纯色图层）。

container 的 position 更新了，content child 未必就用上了新 buffer——position update listener（位置更新监听器）还会把 parent scale、child buffer scale 与 crop 同步提交，以降低缩放和移动时的闪烁。所以要把两个对象分开看，才不会误判更新已生效。

<!-- gracker-diagram: ch13-02-39-surfaceview-objects -->
![SurfaceView container、content 与背景分工](../../assets/diagrams/ch13/ch13-02-39-surfaceview-objects.png)

图：几何容器、Producer 内容和可选背景 Layer 分开对应。几何更新不证明 child 用上了新 buffer；背景显隐取决于格式、Z-order 和配置。

SurfaceView 位于宿主上方时无需对宿主打洞。API 34 起，Z-above 的 alpha 直接作用于 Surface，Z-below 的 alpha 则作用于 hole-punch；由于后者没有直接调制 Surface 内容，宿主下方多个 SurfaceView 重叠时，混合结果就可能偏离预期。`TextureView` 没有独立可见的 SurfaceView child：它的内容被宿主 GPU 采样，也就没有这套打洞问题。


#### SurfaceFlinger/HWC 合成

SurfaceFlinger 先为当前 display 构造可见 layer 集合，再由 HWC 协商 DEVICE/CLIENT composition。CPU/GPU 生产者类型、YUV format 或 `SurfaceView` 名称，都决定不了该 layer 能拿到 overlay 硬件平面；能否拿到，要看下面这些条件：

影响 composition strategy（各 layer 采用硬件还是 GPU 合成）的条件包括：

- format、modifier（buffer 内存布局修饰信息）、dataspace、HDR metadata（HDR 元数据）；
- protected buffer usage、SurfaceControl secure flag 与目标 display 的相应保护能力，分别核对这些不同字段；
- crop、destination frame（输出目标矩形）、scale、rotation、alpha、blend（混合方式）；
- overlay plane、scaler、bandwidth 和 vendor 限制；
- 同屏其他 layer 对硬件资源的占用；
- display mode、color mode 与全局 color transform（颜色变换）。

新增 layer 可能让视频从宿主 GPU 采样改为 DEVICE composition，也可能占用 plane，把其他 layer 挤到 CLIENT。成本也未必随 layer 数线性增长，所以“最多 4～8 个 overlay”这类阈值跨设备套用没有意义。


protected 内容用不了目标设备的受保护路径时，“改交给普通的非保护 RenderEngine 合成”这条路是不存在的。黑屏或合成失败时我们检查 usage、secure flag、display capability 与 vendor Composer 结果。


### 渲染时序图

下面的时序图同时画出 Texture 回流、宿主窗口和独立 Surface：

```mermaid
sequenceDiagram
    participant TP as Texture producer
    participant ST as SurfaceTexture
    participant UI as Host MainThread
    participant RT as Host RenderThread
    participant HB as Host BLAST
    participant IP as Independent producer
    participant IB as Independent Surface / BLAST
    participant SF as SF FrontEnd / CompositionEngine
    participant HWC as HWC / Composer
    participant RE as RenderEngine
    participant DD as Display path

    par Texture input
        TP->>ST: queue buffer T
        ST-->>UI: onFrameAvailable / invalidate
    and Independent content
        IP->>IB: queue buffer I + acquire fence
        IB->>SF: independent buffer transaction
    and Host frame
        SF-->>UI: EventThread / DisplayEventReceiver event
        UI->>RT: host RenderNode / DisplayList
        RT->>ST: DeferredLayerUpdater acquire latest T
        RT->>HB: queue host buffer H
        HB->>SF: host buffer transaction
    end

    SF->>SF: filter pending transactions for readiness
    SF->>SF: apply selected states / update hierarchy and snapshots
    SF->>SF: select new or retained content per layer
    SF->>HWC: validate or eligible presentOrValidate
    alt presentOrValidate already presented
        HWC-->>SF: cached present / release fences
    else validation completed, present still needed
        SF->>SF: accept composition changes / requests
        opt CLIENT target needs rendering
            SF->>RE: generate client target
            RE-->>SF: target buffer + acquire fence
        end
        opt CLIENT target needed
            SF->>HWC: setClientTarget + acquire fence
        end
        SF->>HWC: present
        HWC-->>SF: present fence + available release fences
    end
    par Display feedback
        DD-->>SF: present fence signals if supported
    and Host buffer replaced
        SF-->>HB: release previous host buffer
    and Independent buffer replaced
        SF-->>IB: release previous independent buffer
    end
```

同一个 display frame 可以合法地组合出“新宿主 + 旧独立内容”或“旧宿主 + 新独立内容”。如果宿主中还包含 TextureView，我们还要注明宿主 buffer H 采到了哪个 Texture buffer T：业务上的字幕、遮罩、位置与内容可能要求同一逻辑时刻，而系统没法从像素推断这种关系，只能靠应用自己表达。


`presentOrValidate()` 的 `PresentSucceeded` 只表示该 Composer/HWC 调用已执行 present 分支并保存了 fences，物理显示面板是否已完成扫描，要另找依据。`Validated` 或普通 validate 路径还要处理 composition changes，必要时生成 client target，再调用 present。

### 跨 Surface 同步机制

混合页的同步问题分四类：状态原子提交、等待受控 Surface、调度目标、buffer 生命周期。每类 API 只解决其中一类，选型前我们先想清楚手头是哪一类问题。

#### 同一 Transaction

`SurfaceControl.Transaction` 可以同时更新多个 SurfaceControl 的 position、crop、alpha、layer、reparent，也可以通过公开 `setBuffer()` 提交调用方掌握的 `HardwareBuffer`。同一 transaction 中已加入的状态由 SF 原子应用；至于另一路尚未生成的 buffer，它留在事务之外，多个 display 也不承诺在同一物理时刻完成扫描。

下面这个职责模型用来区分同一 Transaction 内的状态与外部 BufferQueue 事件；它只表达职责划分，不是可编译代码：

```text
Transaction T
  setPosition(surfaceA)
  setCrop(surfaceA)
  setAlpha(surfaceB)
  optional setBuffer(surfaceC, hardwareBuffer, acquireFence)
  apply T atomically

external producer
  queueBuffer(surfaceB)
  remains a separate BufferQueue event
```

`surfaceB` 的 alpha 属于 Transaction T，外部 Producer 之后提交的 buffer 仍是另一项事件。若业务要求新 alpha、新几何和新内容出现在同一逻辑帧，我们还要把对应 buffer transaction 纳入控制，或使用能够等待目标 Surface 的同步机制。

原子性只覆盖已经加入 Transaction 的状态：Camera、codec 或游戏 Producer 之后向另一个 BufferQueue queue 的“下一帧”会留在 Transaction 外。所以两个 container 几何同帧生效、某个 child 仍沿用旧 buffer，还说明不了 Transaction 丢了状态。


#### SurfaceSyncGroup

API 34 的 `SurfaceSyncGroup` 可收集成功加入的 `AttachedSurfaceControl`、`SurfaceControlViewHost.SurfacePackage` 和附加 Transaction，并协调跨进程 child sync。正常路径在 `markSyncReady()` 后等待已注册 child 完成，再交付合并 transaction；这不是在等待所有实际 Producer 的 GPU 或业务帧。源码里还配置了 transaction-ready 超时：超时分支会清除 pending sync 并主动标记 ready，所以故障路径下的“组已完成”也可能出自超时，我们要回到成员与超时记录逐个核对。

<!-- gracker-diagram: ch13-02-45-sync-group-branches -->
![SurfaceSyncGroup 的正常与超时分支](../../assets/diagrams/ch13/ch13-02-45-sync-group-branches.png)

图：正常路径下，组等待已注册 child 的结果；故障超时则主动结束等待。组完成只说明等待已结束，全部 Producer 是否成功返回、GPU 是否完成，仍要检查成员注册与超时记录。

按[公开契约](https://developer.android.com/reference/android/window/SurfaceSyncGroup)，`add(AttachedSurfaceControl, Runnable)` 要在创建该 UI 元素的线程上调用，通常是主线程。我们要检查每次 `add(...)` 的返回值，把成员和附加事务都加完再调用 `markSyncReady()`，此后组不再接受追加的数据。Android 17 对已完成的组另有处理：此时调用 `addTransaction()` 会直接 apply 这笔事务，不会并入原组。

MediaCodec、Camera HAL 或引擎 Producer 若没有通过受控 Surface 参与，同步组不会等待它们的下一逻辑帧。源码中的 `add(SurfaceView, …)` 标有 `@hide`，应用侧只把它当作内部实现。


#### committed、completed 与 release

| 回调/信号 | 能证明什么 | 不能证明什么 |
|---|---|---|
| API 33 committed listener | transaction 已应用，update 已具备后续呈现条件 | display 已 present、buffer 已 release |
| API 35 completed listener | transaction 已 presented，并返回包含完成信息的 `TransactionStats` | panel 光学响应完成、旧 buffer 可无条件写 |
| buffer release callback/fence | 收到归还通知，并满足有效 release fence 后，才可安全复用目标 buffer | 新内容已在目标时间显示 |
| display present fence | 本轮 display 到达 Android 显示栈 present 边界 | panel 扫描/像素响应完成 |

`TransactionStats` 中的 latch 时间和 present fence 各有语义；completed listener 返回后，该 stats 持有的资源会被关闭。如需在回调外使用，我们应在回调内取得独立 `getPresentFence()` 结果并自行关闭；设备不支持 present fence 时可能返回空 fence，精确呈现时刻也就无从谈起。


#### desired present 与 FrameTimeline

这两个 API 表达的是我们希望 transaction 在什么时候显示；能否按时显示，还要看 fence 和事务顺序。

API 35 的 `setDesiredPresentTimeNanos()` 请求 transaction 在指定 monotonic clock（不受系统时间校准影响的单调时钟）时间或之后显示；`setFrameTimeline(vsyncId)` 把 Choreographer 提供的 VSync id 交给 SurfaceFlinger，选择对应的 expected presentation timeline（预期呈现时间线）。

这两个 API 提供的是调度目标：buffer 仍要业务自己生成，fence wait 也仍然存在。Java 文档明确要求：desired present time 再早，也要等所有 acquire fence 发出 signal 后 transaction 才能显示。上述两个调度 API 与 completed listener 还受 `sdk_desired_present_time` flag 控制；flag 关闭时 Java 分支记录警告并返回，对应的设置和监听注册也就不会完成。失效或过期 VSync id 会被忽略；排在前面的较晚目标事务保持原位，较早的 desired time 抢占不了它。

<!-- gracker-diagram: ch13-02-48-schedule-not-production -->
![desired present 与 FrameTimeline 是调度目标](../../assets/diagrams/ch13/ch13-02-48-schedule-not-production.png)

图：请求目标时刻或 VSync timeline 不会代替生产与同步。相关 flag 关闭时可直接返回；过期 id 被忽略，早目标抢占不了前面较晚的事务。

#### 三类 fence

| fence | 粒度 | 回答的问题 |
|---|---|---|
| acquire / production fence | 每块输入 buffer | Producer 何时写完，Consumer 何时可读 |
| release fence | 每个被消费的 layer/buffer | Consumer/HWC 何时不再读取，旧 buffer 何时可复用 |
| present fence | 每个 display present | 本轮 display 何时到达显示栈 present 边界 |

TextureView 回流多一套 SurfaceTexture acquire/release，宿主窗口还有 host BLAST acquire/release。下面这些完成信号，我们都要核对有效 fence 的 signal，只看 fd、SyncFence 对象或回调已到达是不够的。报告里的 fence 要注明队列、layer、buffer 与方向，否则读者无从对号。

<!-- gracker-diagram: ch13-02-49-nested-fence-queues -->
![Texture 与宿主窗口有两套 buffer 同步](../../assets/diagrams/ch13/ch13-02-49-nested-fence-queues.png)

图：Texture 输入的周转和宿主窗口输出的周转分别对应 buffer 与 fence。每个 fence 写清队列、Layer、buffer 和方向，句柄或回调到达还谈不上完成。

#### AutoSingleLayer 的适用范围

Android 13 的 `AutoSingleLayer` latch-unsignaled 模式只适用于满足条件的单 layer 简单 buffer update，跨 layer、几何变化和 sync transaction 恰好是它的限制所在。

它可以把某次 acquire-fence wait 后移到内容读取阶段，但多个 Producer 的逻辑帧不会因此自动一致，我们做跨 Surface 同步仍要靠 Transaction 或 SurfaceSyncGroup。


### SurfaceFlinger 在多 Layer 时的 latch 行为

这一节我们看 SurfaceFlinger 在一轮 display frame 里采纳哪些更新、沿用哪些旧内容，以及 HWC 的 present 路径怎样走。

#### FrontEnd 的对象模型

在 [`SurfaceFlinger::updateLayerSnapshots()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp#2807) 里，事务先过就绪检查，选中的更新才进入快照。[`TransactionHandler::flushTransactions()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/TransactionHandler.cpp#50) 按时间线、buffer 和 barrier 等条件筛选待处理事务。符合 latch-unsignaled 条件时，选中的 buffer 仍可能带着尚未发出信号的 acquire fence。

`LayerLifecycleManager` 把选中的更新合入各层的 `RequestedLayerState`，并管理 layer 生命周期。`LayerHierarchyBuilder` 更新父子层级，`LayerSnapshotBuilder` 再更新可见性、几何和效果快照。后续处理有新内容的 layer 时还会走到 `latchBufferImpl()`。如果目标更新没出现在快照里，我们先查它有没有通过筛选；快照已有新位置时，再查对应的 content child 换没换 buffer。


#### 旧内容的沿用

SurfaceFlinger 并未要求每个可见 layer 在每个 display frame 都有新 buffer。某一路没有新内容时，可以继续使用已选中的上次内容；低帧率视频与高刷新率 UI 的组合会自然出现这种复用。

视觉错位通常来自业务对象没有在同一逻辑时刻更新，“SF 必须等待所有 layer”这个归因是站不住的。典型组合有三种：


- 新宿主 UI + 旧视频：字幕或遮罩已经更新，视频仍是上一帧；
- 新视频 + 旧宿主几何：内容推进，container/crop 仍在旧位置；
- 新地图标记 + 旧 Texture 输入：宿主 UI 与被采样底图属于不同业务时刻。

定位时我们要回答：目标 present 对每个对象分别用了什么？

1. 宿主 App Window 用了哪次提交的 buffer，能否对上队列的 frame number 和宿主 SurfaceFrame；
2. 每个独立 content child 使用新 buffer，还是沿用上次选中的内容；
3. container position/crop/relative-Z 是否已更新；
4. 宿主内部的 TextureView 采到了哪个输入 buffer；
5. 哪些 layer 为 DEVICE，哪些进入 CLIENT。

`BufferTX - <layerName>` 是 SurfaceFlinger 侧待处理 buffer 更新的计数器，和 transaction id 是两回事。SF 采纳新 buffer 时计数可能下降，[尚未呈现的 buffer 被后一次提交替换](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp#853)时也会下降。后一种情况下，提交方仍可能收到被替换那块 buffer 的 release 回调。要确认目标帧显示了什么，还得核对 layer 的 frame number、latch 和 display present。


#### transaction ready 与 fence 的先后

先确认事务到没到 SF。`SurfaceSyncGroup` 还在等成员时，合并事务可能尚未交付；事务已经进了 SF 队列，再看前序事务、barrier（同步屏障）、desired present 和 acquire fence。即使允许提前 latch，RenderEngine 或 HWC 读取像素前仍须满足输入 fence。

所以 transaction committed、`BufferTX` 增加或 snapshot 更新，都还说明不了目标 display 已用上新 buffer；要下判断，我们还要看 fence 与实际读取。

<!-- gracker-diagram: ed13-02-readiness-latch-and-safe-read -->
![readiness、先采纳与真正读取是不同关口](../../assets/diagrams/ch13/ed13-02-readiness-latch-and-safe-read.png)

图：事务就绪、允许提前 latch 和可以读取像素是三个判断。即使 acquire fence 已满足，前序事务、barrier 或目标显示时间仍可能让更新留在队列里。`AutoSingleLayer` 只对符合条件的单层简单更新放宽 latch 限制，不负责对齐跨层业务帧。

#### HWC present 路径

`HWComposer::getDeviceCompositionChanges()` 在本轮没有 CLIENT composition，且 Composer 支持预期 present 时间、或当前已到 earliest-present 时间点时，才允许尝试 `presentOrValidate()`：

- PresentSucceeded：本次组合调用已执行 present，保存 present/release fences，并把 `validateWasSkipped` 置为 true；
- Validated：validate 已完成，随后读取 changed composition types/requests 并 `acceptChanges()`；
- 不满足 skip 条件：走普通 `validate()`，再处理 changes 与 `acceptChanges()`。

看到 CLIENT layer，这一帧有没有发生 GPU 重绘，我们还要往下查。[`Output::composeSurfaces()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Output.cpp#1430) 会在启用缓存时核对目标 buffer id 和合成请求。命中 `ClientCompositionCacheHit` 时可以复用已有结果，跳过这次 RenderEngine 绘制。排查 GPU 耗时时，把缓存记录和 `drawLayers()` 对起来看。

提交 client target 时，`setClientTarget()` 携带对应的 acquire fence。`presentAndGetReleaseFences()` 走 fast path（前一步已完成 present 的快速路径）时只需提交积累的 commands；其他路径调用 present 并取得可用的 release fences。[`Output::presentFrameAndReleaseLayers()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Output.cpp#1749) 还可能把 client target 的 GPU 依赖合入旧 buffer 的 release fence。我们查复用阻塞时，要跟到返回给 Producer 的那条 fence。

<!-- gracker-diagram: ch13-02-55-hwc-fast-present -->
![HWC 的 fast present 与后续合成路径](../../assets/diagrams/ch13/ch13-02-55-hwc-fast-present.png)

图：无 CLIENT 且时间条件允许时，组合调用可能直接完成 HAL present。fast-present 成功和重新生成 CLIENT target/再 present 是互斥路径；HAL 返回时面板未必扫描完。

### 性能特征与陷阱

#### 共享的显示资源

独立 Producer 的价值是内容生产可以不跟随宿主 MainThread：主线程短暂卡顿时，如果 Surface 已建立且几何状态稳定，视频仍可能继续更新；反过来，视频解码迟到，也未必会拖住宿主按钮动画。

但我们面对的几路内容共享显示和硬件资源，container 状态通常仍由宿主控制。所以“视频帧率稳定”推不出“主线程问题与视频无关”，“UI 帧率稳定”同样推不出独立 layer 已按时 present。

#### 常见故障

| 现象 | 优先检查 | 不应直接下的结论 |
|---|---|---|
| 新字幕配旧视频 | host buffer、视频 child buffer、目标 present | SF 会自动理解逻辑帧关系 |
| 视频已动，遮罩位置旧 | container geometry（位置和裁剪等几何状态）、hole-punch、sync transaction | 视频 Producer 慢 |
| 地图标记与底图错位 | Texture queue、宿主 acquire、标记所在 host frame | SF 多 layer latch 错 |
| 首屏局部黑 | lifecycle、Producer connect、首 buffer、visibility | 主线程已画完，所以所有内容已存在 |
| GPU 功耗跳升 | DEVICE→CLIENT、client target、透明/transform/layer 集合 | layer 数增加必然线性增成本 |
| Producer dequeue 很长 | 对应队列 slot 与 release fence | 所有 Producer 被同一个 display fence 卡住 |
| committed 后画面未变 | completed/present、buffer readiness、目标 display | committed 等于 present |
| desired present 仍迟到 | acquire fence、cadence、transaction 顺序、display mode | API 会强制在指定纳秒显示 |
| protected 视频黑屏 | secure/protected path、display、HWC capability | 改走普通 GPU fallback（备用路径）就能解决 |


#### Perfetto 复原顺序

我们从用户看到异常的 display present 开始，沿显示路径向 Producer 检查，这比从最长 CPU slice 开始更容易识别错帧组合：

1. 锁定异常 present time 与 `display_frame_token`；
2. 列出该 display 的可见 layer、parent 和 hierarchy；
3. 标记每个 layer 使用的新/旧 buffer 与几何状态；
4. 展开宿主 buffer 内的 TextureView、WebView functor（把 WebView 绘制接入宿主 HWUI 的桥接对象）或引擎纹理；
5. 对齐 Transaction、SurfaceSyncGroup、desired present 和 FrameTimeline；
6. 标明每个 acquire/release/present fence 的所有者；
7. 比较 DEVICE/CLIENT strategy、client target、display mode 和 color mode；
8. 找到最早偏离业务期望的 Producer 或同步环节。

[`FrameTimeline` 需要 Android 12 及以上](https://perfetto.dev/docs/data-sources/frametimeline)。有记录时，用宿主 SurfaceFrame 对照 SF DisplayFrame。Perfetto 文档注明不支持 `SurfaceView`，不要拿宿主的 app actual slice（应用实际帧记录）代替视频 child 的帧记录。独立 Surface 要补查自己的 queue、layer、fence 和 HWC 记录；`TextureView` 输入则要对齐外部 queue、宿主 acquire 和采样。


#### 对比 HWC strategy 变化前后

发生 GPU、功耗或延迟跳变时，我们选择变化前后相邻的 display frame，记录：

- 可见 layer 集合与 Z-order；
- format、dataspace、protected、alpha、transform、crop；
- 每个 layer 的 DEVICE/CLIENT composition type；
- client target 面积和 GPU duration；
- display mode、刷新率、color mode；
- vendor Composer request、error 或 fallback（备用处理路径）。

静止与动画期间可能使用不同 strategy，测试要覆盖出现问题的动态状态。


#### Android 12—17 版本边界

| 平台 | 混合出图相关变化 | 诊断影响 |
|---|---|---|
| Android 12 / API 31 | BLAST 与 FrameTimeline 构成现代窗口/Surface 基线 | 可用 host SurfaceFrame、SF DisplayFrame、layer/`BufferTX` 复原多路显示 |
| Android 13 / API 33 | Composer HAL 开始用 AIDL（Android Interface Definition Language，接口定义语言）定义，HIDL 2.1 至 2.4 弃用；`AutoSingleLayer` 默认；committed listener 与 Java `setBuffer()` 公开 | 按设备服务选 Binder/trace 入口；latch-unsignaled 不解决跨 layer 同步 |
| Android 14 / API 34 | `SurfaceSyncGroup`、SurfaceView lifecycle strategy 与任意 alpha 公开 | 受控跨进程 Surface 可同步；保留/销毁与半透明规则改变 |
| Android 15 / API 35 | desired present、transaction FrameTimeline、completed listener、desired HDR headroom（SDR 白场以上的 HDR 亮度余量） | 调度和完成反馈更明确，buffer/fence 与设备能力仍决定结果 |
| Android 16 / API 36 | `SurfaceView.setCompositionOrder(int)` API；固定 r1 签名带 `@FlaggedApi` | 负值在宿主下，非负值在宿主上；同值的同级（peer）Surface 顺序未定义 |
| Android 17 / API 37 | `SurfaceView.setBlurRegions()` 带 flag，区域坐标相对 SurfaceView 边界 | 尺寸变化时应更新区域，同时核对 crop、transform、位置和 flag |

[HWC HAL 迁移到 AIDL](https://source.android.com/docs/core/graphics/aidl-hwc) 后，Android 17 的 [`Composer::create()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/ComposerHal.cpp#26) 仍会按服务选择实现。服务名带 AIDL Composer 接口前缀，或对应的 AIDL 服务已声明时，工厂创建 `AidlComposer`，否则创建 `HidlComposer`。选择 HAL 实现和每帧协商 DEVICE/CLIENT 是两件事。

调整 SurfaceView 层级时，还要区分 API 公开时间与弃用标记。Android 17 的 [SDK 签名](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/api/current.txt#54580) 给 `setZOrderOnTop()` 和 `setZOrderMediaOverlay()` 同时标了 `@Deprecated` 和 `@FlaggedApi`。[`SurfaceView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java#971) 建议迁移到 `setCompositionOrder(int)`，这个接口从 API 36 起才公开。

这些版本变化可以从一手入口复核：[Android 13 release notes](https://source.android.com/docs/whatsnew/android-13-release)、[unsignaled buffer latch](https://source.android.com/docs/core/graphics/unsignaled-buffer-latch)、[API 33 Transaction diff](https://developer.android.com/sdk/api_diff/33/changes/android.view.SurfaceControl.Transaction)、[SurfaceSyncGroup 官方 API（标注 API 34）](https://developer.android.com/reference/android/window/SurfaceSyncGroup)、[API 35 Transaction diff](https://developer.android.com/sdk/api_diff/35/changes/android.view.SurfaceControl.Transaction)、[API 36 SurfaceView diff](https://developer.android.com/sdk/api_diff/36/changes/android.view.SurfaceView) 与 [API 37 SurfaceView diff](https://developer.android.com/sdk/api_diff/37/changes/android.view.SurfaceView)。


#### 平台源码入口

平台侧源码入口如下：

- [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java) 与 [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java)：宿主 traversal、VSync 与 window transaction；
- [`TextureView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/TextureView.java) 与 [`DeferredLayerUpdater.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/DeferredLayerUpdater.cpp)：SurfaceTexture frame-available、App Consumer 与宿主 GPU 采样；
- [`SurfaceView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java)：container/BLAST child、hole-punch、几何、lifecycle、composition order 与 blur；
- [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)：buffer transaction、frame-number merge 与 release；
- [`SurfaceControl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceControl.java) 与 [`SurfaceComposerClient.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/SurfaceComposerClient.cpp)：multi-Surface state、listeners、desired present、FrameTimeline 与 fence；
- [`SurfaceSyncGroup.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/SurfaceSyncGroup.java)：child sync、跨进程 `SurfacePackage` 与 merged transaction；
- [SurfaceFlinger FrontEnd](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/)、[`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)：state、lifecycle、snapshot 与 transaction readiness；
- [CompositionEngine](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/)、[`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp) 与 [`HWC2.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWC2.cpp)：visible layer（可见图层）、DEVICE/CLIENT、present/release fence。

内核侧源码入口如下：

- [`drivers/dma-buf/sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)：fence fd；
- [`drivers/dma-buf/dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)：signal、callback 与 wait；
- [`drivers/dma-buf/dma-buf.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)：dma-buf attach/map 与引用管理。

common kernel 解释不了 vendor GPU、codec、Camera 或 DPU（Display Processing Unit，显示处理单元）的 fence 创建和 signal 原因，这部分要靠目标设备驱动与 vendor trace。

交叉阅读：

- [13.1 Android View 渲染管线与分析方法](01-android-view-pipeline-analysis.md)
- [13.3 SurfaceView 与 TextureView 渲染管线](03-surfaceview-textureview-pipelines.md)
- [2.9 SurfaceFlinger 合成、FrontEnd 与事务队列](../../part1-fundamentals/ch02-rendering/09-surfaceflinger-frontend-transaction.md)
- [2.4 MainThread、RenderThread 与 Hardware Layer](../../part1-fundamentals/ch02-rendering/04-main-render-thread-hardware-layer.md)

## 小结

软件渲染由 CPU 生成像素，离屏渲染把结果写入中间目标，两者可以组合，也可以分别出现。分析时我们先确认输出是可见 Surface 还是离屏资源，再追踪它的 Consumer；离屏任务完成只证明中间结果可用，画面有没有呈现，要看显示链上的记录。

混合页按内容对象分析：每个对象确认 Producer、Consumer、最终 SF layer、几何所有者、帧节奏、buffer 与 fence；宿主窗口内部还可能包含 TextureView 等需要再次采样的输入。

同一 Transaction 保证已加入状态的原子应用，`SurfaceSyncGroup` 在正常路径协调已注册的受控 Surface，故障时还需检查超时退出，desired present 与 FrameTimeline 提供调度目标；这三者都不会自动纳入未参与同步的外部 Producer 下一帧。

定位错帧时，我们从异常 display present 开始，列出每个 layer 使用的新旧 buffer 与几何状态，再检查宿主内部输入，直到找到最早偏离业务期望的 Producer 或同步环节。


