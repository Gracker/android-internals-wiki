---
title: BufferQueue、Gralloc 与 Sync Fence
chapter: '2.8'
section: '2.8'
status: finalized
last_rework_at: '2026-12-16T13:43:41+08:00'
applicable_versions: Android 4.1 (API 16) - Android 17 (API 37)
tags:
  - bufferqueue
  - blastbufferqueue
  - graphicbuffer
  - surface
  - 渲染管线
  - gralloc
  - surfaceflinger
  - 三缓冲
related_chapters:
- '2.1'
- '2.3'
- '2.4'
- '2.9'
- '7.1'
- '4.1'
- '4.2'
- '1.9'
last_verified: '2026-12-16'
last_idle_audit_at: '2026-11-10T18:40:23+08:00'
last_source_verified_at: '2026-12-16T14:22:36+08:00'
last_verified_against: AOSP android-17.0.0_r1 + kernel android17-6.18-2026-06_r6 + Android 4.1/7/8.1/11/12 historical tags + Android SDK/NDK HardwareBuffer API reference + Android graphics and page sizes documentation + Perfetto FrameTimeline + Vulkan 1.4.335
confidence: high
sources:
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueCore.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativewindow/include/system/window.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativewindow/include/android/hardware_buffer.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativewindow/libnativewindow.map.txt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/TransactionHandler.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/AidlComposerHal.cpp
- type: aosp
  path: https://android.googlesource.com/platform/hardware/libhardware/+/android-7.0.0_r1/include/hardware/hwcomposer2.h
- type: aosp
  path: https://android.googlesource.com/platform/hardware/libhardware/+/android-8.1.0_r81/include/hardware/hwcomposer2.h
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence-unwrap.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf-sysfs-stats.c
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferProducer.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferConsumer.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/BufferSlot.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/BufferItem.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/BufferQueueCore.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferReleaseChannel.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/Surface.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/RequestedLayerState.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/window/SurfaceSyncGroup.java
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c
- type: material
  path: rendering_pipelines/S01_rendering_types_overview.md
- type: material
  path: rendering_pipelines/S02_aosp_standard_type.md
- type: material
  path: rendering_pipelines/S05_mixed_rendering_type.md
- type: material
  path: rendering_pipelines/S06_multi_window_type.md
- type: official
  path: https://source.android.com/docs/core/graphics/architecture
- type: official
  path: https://source.android.com/docs/core/graphics/unsignaled-buffer-latch
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/GraphicBuffer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/GraphicBufferAllocator.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/GraphicBufferMapper.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/Gralloc5.cpp
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/allocator/aidl/android/hardware/graphics/allocator/IAllocator.aidl
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/allocator/aidl/android/hardware/graphics/allocator/BufferDescriptorInfo.aidl
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/mapper/stable-c/include/android/hardware/graphics/mapper/IMapper.h
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/common/aidl/android/hardware/graphics/common/BufferUsage.aidl
- type: aosp
  path: https://android.googlesource.com/platform/system/memory/libdmabufheap/+/android-17.0.0_r1/BufferAllocator.cpp
- type: official
  path: https://source.android.com/docs/core/graphics/reduce-consumption
- type: official
  path: https://source.android.com/docs/core/architecture/kernel/dma-buf-heaps
- type: official
  path: https://developer.android.com/ndk/reference/group/a-hardware-buffer
- type: official
  path: https://developer.android.com/reference/android/hardware/HardwareBuffer
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: official
  path: https://perfetto.dev/docs/quickstart/heap-profiling
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/driver-api/dma-buf.rst
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/dma-buf.h
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-heap.c
- type: material
  path: rendering_pipelines/S08_native_graphics_type.md
- type: material
  path: rendering_pipelines/S11_camera_type.md
- type: material
  path: rendering_pipelines/S12_video_overlay_hwc_type.md
- type: official
  path: https://source.android.com/docs/core/graphics/sync
- type: official
  path: https://github.com/KhronosGroup/Vulkan-Docs/blob/v1.4.335/chapters/synchronization.adoc
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/Fence.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/FenceTime.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWC2.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/EglManager.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/VulkanManager.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/android-8.1.0_r81/libsync/sync.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sw_sync.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/dma_fence.h
- type: material
  path: S01_baseline_12_anchor_pipeline/source.md
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part1-fundamentals/ch02-rendering/32-graphic-buffer-memory-pool.md
- src/part1-fundamentals/ch02-rendering/24-graphic-memory-dmabuf-gralloc-16kb-boundary.md
- src/part1-fundamentals/ch02-rendering/13-buffer-queue.md
- src/part1-fundamentals/ch02-rendering/15-dmabuf-gralloc.md
- src/part1-fundamentals/ch02-rendering/16-sync-fence.md
---

# BufferQueue、Gralloc 与 Sync Fence

我们排查渲染问题时，迟早会走到三个基础机制上：BufferQueue 管理 Producer（生产者）与 Consumer（消费者）之间的缓冲区所有权，Gralloc 和 DMA-BUF 提供实际内存，fence（异步工作完成信号）表示读写何时完成。是否阻塞、能否复用、跨进程共享是否安全，都由这三层共同决定。本文按这三层依次展开。

> 源码基线：AOSP（Android Open Source Project） `android-17.0.0_r1`，内核 `android17-6.18-2026-06_r6`；历史对照覆盖 Android 4.1 至 17，设备可能使用其他内核分支。

## BufferQueue 的槽位、所有权与反压

### 从 Perfetto 现象定位到 BufferQueue

我们在 Perfetto 里看到以下现象时，BufferQueue 是必须检查的一层：

- RenderThread 的 `dequeueBuffer()` 变长；
- App 已调用 `queueBuffer()`，SurfaceFlinger 迟迟没有采用新内容；
- 窗口尺寸、crop（裁剪区域）或位置已经改变，内容仍像上一帧；
- 连续几帧越积越深，输入响应随之变迟；
- Producer 已拿回 slot，却还要等上一轮的 release fence 才能写入。

这些现象横跨“取 buffer、写 buffer、交 buffer、合成、释放”五个阶段，所以我们要把五个阶段连起来看。要把责任定位到具体阶段，就得把 App CPU、GPU busy（GPU 正在执行工作）和 SurfaceFlinger 这几条轨道放在一起对照。

### 一组 slot（可循环复用的槽位索引）如何代替整帧复制

BufferQueue 把一个 Producer 和一个 Consumer 连在一起。`BufferQueueCore` 维护一组槽位，记录各自的状态、帧号和 fence。双方按 slot 编号找到当前绑定的 `GraphicBuffer`，Producer 往里写内容，Consumer 从中读取。

槽位可以暂时为空，重新分配后也可能指向另一个 `GraphicBuffer`。要判断两帧是否复用了同一块 buffer，除了看 slot 编号，还得对照 buffer ID。

`GraphicBuffer` 通常通过 handle 引用一份或多份 dma-buf。交接时传的是 slot、必要的 buffer 引用、时间戳、crop、transform（旋转或翻转）、dataspace（颜色空间和传输特征）和 fence。BufferQueue 不把整帧像素复制给对端。

fence 表示一项异步访问何时结束。正常完成时，acquire fence 允许下游开始读，release fence 允许上游再次写入。如果工作以错误结束，等待同样会结束，这时内容是否有效还得另外确认。

当然，“零拷贝”说的只是 BufferQueue 这一段交接。TextureView 回流、截图、格式转换或 SurfaceFlinger 的 CLIENT composition（由 RenderEngine 用 GPU 合成输入图层）照样可能增加采样和输出 buffer。

BLAST（BufferQueue Layer Aware Surface Transactions）把窗口内容与图层事务关联起来。分析时，我们先找出当前 Surface 的 Consumer，再沿着它追到 SurfaceFlinger（SF）和 Hardware Composer（HWC，硬件合成器）。

| 场景 | 常见 Producer | BufferQueue Consumer 所在处 | 最终去向 |
|---|---|---|---|
| 标准 App Window | HWUI RenderThread | App 进程内的 BLAST | `SurfaceControl.Transaction` 进入 SF |
| `SurfaceView`/视频/Camera 输出 | 应用、codec HAL（编解码硬件抽象层） | 取决于该 Surface 的创建路径 | 独立 SF layer 或中间消费者 |
| `TextureView` 输入 | 外部 Producer | App 进程中的 `SurfaceTexture` | 被宿主 HWUI 再采样 |
| Vulkan swapchain（轮换呈现的一组图像） | Vulkan 的窗口系统接口（WSI）通过 `ANativeWindow` 取还 buffer | 由目标 Surface 决定，例如标准窗口的 BLAST | 对应 Surface 的消费链 |

所以“App 是 Producer、SF 是 Consumer”这幅图，只在一部分历史模型和独立 Surface 上成立；分析标准 App Window 时，我们要按 App 进程内的 BLAST Consumer 来看。

### Producer 的三个主调用

我们顺着 Producer 的调用顺序看：通常先用 `dequeueBuffer()` 选 slot，按需调用 `requestBuffer()` 取得 buffer 引用，最后用 `queueBuffer()` 提交内容。下面节选 `IGraphicBufferProducer` 的三个接口。

```cpp
// android-17.0.0_r1
virtual status_t dequeueBuffer(
        int* slot, sp<Fence>* fence,
        uint32_t w, uint32_t h,
        PixelFormat format, uint64_t usage,
        uint64_t* outBufferAge,
        FrameEventHistoryDelta* outTimestamps) = 0;

virtual status_t requestBuffer(int slot, sp<GraphicBuffer>* buf) = 0;

virtual status_t queueBuffer(
        int slot, const QueueBufferInput& input,
        QueueBufferOutput* output) = 0;
```

三步分别回答“用哪个 slot”“这个 slot 绑定哪块内存”“本帧何时可供 Consumer 读取”。接口里的 `usage`（预期访问方式）描述 CPU、GPU、显示或视频等使用方式。`outBufferAge` 按该 BufferQueue 的入队帧号计算：复用时为 `mCore->mFrameCounter + 1 - mSlots[found].mFrameNumber`，重新分配时为 0。它的用途是决定局部重绘范围；距离上次显示经过了多少次屏幕刷新，是另一个量。

#### 1. `dequeueBuffer()`：选出满足约束的 slot

普通模式下，`BufferQueueProducer::dequeueBuffer()` 优先从 `mFreeBuffers` 取已绑定 buffer 的 FREE slot，再检查规格是否兼容。空闲表里没有已分配的 buffer 且允许分配时，才从 `mFreeSlots` 取空 slot。

这里我们先把两件事分开：

- FREE 表示 slot 已回到 BufferQueue 的可选集合；
- 返回的 fence 标记为完成后，Producer 才能安全覆盖 buffer 的旧内容。

`BufferQueueProducer` 可以先把 slot 和 fence 交回来，等 fence 的是 EGL（OpenGL ES 与原生窗口系统之间的接口）、Vulkan、HWUI（Android View 的硬件加速渲染器）或其他 Producer：它们要么原地等待，要么把 fence 导入后续 GPU 工作。所以一次高层 `dequeue` 的时长，可能同时包含“等 free slot”和图形后端处理 fence 两段时间，我们分析调用栈时要把它拆开。

#### 2. `requestBuffer()`：按需取得新映射

这个调用按需发生：首次分配、尺寸或格式改变、原有 usage 覆盖不了新要求，或保护属性改变时，都可能需要重分配。`BUFFER_NEEDS_REALLOCATION` 提醒 Producer 刷新 slot 映射，Consumer 重新附着 buffer 也可能触发这个标志。`Surface::dequeueBuffer()` 收到标志或发现本地缓存为空时，才调用 `requestBuffer()`。

我们再看稳定渲染时的情况：Producer 已经缓存了 slot 到 `GraphicBuffer` 的映射。native handle 是跨进程描述底层内存和相关文件描述符的句柄，每帧都完整传一份会带来 Binder 与句柄映射成本，slot 机制的存在就是为了省掉这笔开销。

#### 3. `queueBuffer()`：提交 slot、元数据和生产完成 fence

Producer 提交写入工作后就可以调用 `queueBuffer()`。`QueueBufferInput` 带有生产完成 fence、时间戳、crop、transform、dataspace、surface damage（本帧更新区域）等信息。下游把这条 fence 当作 acquire fence，读之前要等写入完成。

`queueBuffer()` 成功返回只说明提交成功。以下工作有的可能已经发生，有的还没完成：

- GPU 完成写入；
- App 内的 BLAST 取得 `BufferItem`；
- buffer transaction（携带 buffer 更新的事务）到达 SF；
- SF latch（选用）这块 buffer；
- HWC 呈现包含这块 buffer 的显示帧。

### slot 状态与访问时序

`BufferState` 用计数器和 shared 标志表达状态。shared buffer mode（共享 buffer 模式）允许双方围绕固定 buffer 重复交接，几种状态可以同时成立。下面只列出判断状态用到的字段和方法。

```cpp
// frameworks/native/libs/gui/include/gui/BufferSlot.h
struct BufferState {
    uint32_t mDequeueCount;
    uint32_t mQueueCount;
    uint32_t mAcquireCount;
    bool mShared;

    bool isFree() const {
        return !isAcquired() && !isDequeued() && !isQueued();
    }
    bool isDequeued() const { return mDequeueCount > 0; }
    bool isQueued() const { return mQueueCount > 0; }
    bool isAcquired() const { return mAcquireCount > 0; }
    bool isShared() const { return mShared; }
};
```

普通单 Producer、单 Consumer 路径通常呈现以下顺序：

```text
FREE
  -> dequeueBuffer()
DEQUEUED
  -> queueBuffer()
QUEUED
  -> acquireBuffer()
ACQUIRED
  -> releaseBuffer(releaseFence)
FREE + releaseFence
```

`mShared` 可以和非零的 dequeue、queue、acquire 计数并存，计数也可以大于 1。共享 slot 已选定后，如果新规格要求重分配，`dequeueBuffer()` 会返回 `BAD_VALUE`。下面的表只描述普通模式。

状态和访问权限的对应关系如下：

| 状态/动作 | 所有权含义 | fence 约束 |
|---|---|---|
| FREE | BufferQueue 可把 slot 交给 Producer | slot 仍可能保存上一轮 release fence |
| DEQUEUED | Producer 已取得 slot | 写入前等待 `dequeueBuffer()` 返回的 fence |
| QUEUED | Producer 已提交，等待 Consumer | Consumer 读取前等待生产完成 fence |
| ACQUIRED | Consumer 已取得 `BufferItem` | Consumer/HWC/RenderEngine 继续遵守 acquire fence |
| `releaseBuffer()` | Consumer 归还 slot | release fence 表示何时可安全复用旧内容 |

普通模式下，`releaseBuffer()` 保存 release fence，把 slot 放回 `mFreeBuffers`，不用等 fence 完成。Producer 可能立刻拿到这个 slot，原来的内容则要等这条 release fence 完成后才能覆盖。共享模式下，仍标为 shared 的 slot 不进这张空闲表；再次取出已选定的共享 slot 时，Producer 得到的是 `NO_FENCE`。共享 buffer 是否还有人在访问，要另外确认，普通模式下的一次归还说明不了这一点。

<!-- gracker-diagram: ch02-08-slot-buffer-fence -->
![slot、实际分配与 fence 是三个独立对象](../../assets/diagrams/ch02/ch02-08-slot-buffer-fence.png)

图：slot 表达队列持有状态，GraphicBuffer/handle 关联共享内存，fence 表达异步工作完成条件。FREE 槽位可能尚未绑定 buffer，也可能保留旧 buffer 和未完成的 release fence；它只是逻辑上可选，“已经可写”和“内存已释放”要分别从 fence 和引用去确认。

### buffer 数量由什么决定

“三缓冲”描述的是一种常见工作形态。`maxDequeuedBufferCount` 和 `maxAcquiredBufferCount` 分别是 Producer 和 Consumer 的持有数配置。Consumer 可以临时多取一块，先接手新帧再释放旧帧。BLAST 还开启了 `setAllowExtraAcquire(true)`：已经多取一块时，若队首帧不可丢弃，还可能再取一块。计算队列容量时，`BufferQueueCore::getMaxBufferCountLocked()` 用的仍是配置值：

```text
maxBufferCount =
    maxAcquiredBufferCount
  + maxDequeuedBufferCount
  + (asyncMode || dequeueBufferCannotBlock ? 1 : 0)

最终结果还受 mMaxBufferCount 上限限制
```

`BLASTBufferQueue::initialize()` 先调用 `setMaxDequeuedBufferCount(2)`，Producer 可以覆盖这个默认值。BLAST 还会向 SF 查询最大刷新率下建议的 acquired 数，设置给 `BLASTBufferItemConsumer`。SF 取该刷新率下 late VSync 配置的 `appWorkDuration + sfWorkDuration` 作为 `presentLatency`，除以刷新周期，向上取整后减 1，再按 `min_acquired_buffers` 和可选的 `max_acquired_buffers` 限制结果。这里用的是调度预算，排查时别拿某帧实测的 present 耗时直接代入。

SF 归还 buffer 时还会反馈当前建议值。计算时优先用该 UID 的帧率覆盖值，否则看当前显示模式。对 EGL Producer，BLAST 会按初始化值与当前建议值之差暂留部分已收到 release 消息的 buffer，差值为负时不暂留。排查可用深度时，要一起看：

- max dequeued 与 max acquired；
- async/non-blocking（异步/不可阻塞）配置；
- DEQUEUED、QUEUED、ACQUIRED 的实时数量；
- BLAST 已收到释放消息、尚未交还队列的 `mPendingRelease`；
- buffer 是否需要重分配；
- release fence 的完成时间。

所以看到三个 buffer 时，我们可以叫它“三缓冲工作形态”；一个 Surface 到底有几块 buffer 可用，答案就在上面这几项配置里。

#### slot 复用与显存池的区别

我们先看 slot 本身。`BufferQueueCore` 默认准备 64 个 slot 索引，但刚创建的队列可以一块 `GraphicBuffer` 都没有。slot 分布在四类容器：

- `mFreeSlots` 保存尚未绑定 buffer 的 FREE slot；
- `mFreeBuffers` 保存仍绑定旧 buffer 的 FREE slot；
- `mUnusedSlots` 保存当前不计入可用数量且无 buffer 的 slot；
- `mActiveBuffers` 保存 DEQUEUED、QUEUED、ACQUIRED 等活动 slot。

64 只描述可用索引的容量，实际分配了多少块内存要看运行状态；经过 Consumer/Producer 显式协商的路径还可以扩展 slot 数。

普通模式先取 `mFreeBuffers.front()`。即使它已绑定 buffer，规格不匹配时也可能在原 slot 上换一块。`requestBuffer()` 把当前映射交给 Producer 缓存，分配发生在 `dequeueBuffer()` 里。

`GraphicBufferAllocator` 的 `sAllocList` 记录当前 handle、请求者和估算尺寸，用于 dump（状态转储）与 `mem.gralloc.*` trace；gralloc 是 Android 分配图形 buffer 的硬件抽象接口。条目在释放时移除，所以这张表只回答“现在挂着什么”，按规格查已释放 handle 要另找途径。稳定渲染中的“池化”，主要来自 slot 保留 `GraphicBuffer` 绑定。vendor allocator（厂商内存分配器）或驱动层是否另有 free-list（空闲对象表）、heap cache（堆缓存）或压缩布局，AOSP 这一层看不到，我们要从设备实现和对象身份去确认。

清理 slot 时，释放的也只是 BufferQueue 自己持有的引用。Producer `Surface` 缓存、Consumer/BLAST/SF buffer cache、EGLImage、Vulkan import（图形 API 对该 buffer 建立的资源映射）、其他进程 handle，以及驱动在解除 attachment（设备与 DMA-BUF 的绑定）前持有的引用，都可能延长底层分配的寿命。所以要分别确认三件事：slot 回到 `FREE`，slot 里的 `GraphicBuffer` 已经清空，底层物理页已经回收。

### `dequeueBuffer()` 等待的精确条件

`waitForFreeSlotThenRelock()` 先统计当前 dequeued/acquired 数，再选择 free buffer 或 free slot。这里要区分三种结果，我们逐条看：

1. 历史标志 `mBufferHasBeenQueued` 已为 true，且 `dequeuedCount >= mMaxDequeuedBufferCount`：直接返回 `INVALID_OPERATION`。它表示 Producer 试图超过 dequeued 上限，属于调用状态不合法；不要求当前 `mQueue` 非空，也不会等待 Consumer release。
2. 没有满足条件的 free slot，或 `mQueue.size() > maxBufferCount`：进入重试。
3. 重试时，只有 `(mDequeueBufferCannotBlock || mAsyncMode)` 成立且 `acquiredCount <= mMaxAcquiredBufferCount`，才返回 `WOULD_BLOCK`。如果 Consumer 正临时多持有一块，即使开启了 async，Producer 也会进入 `waitForBufferRelease()`。等待超时可返回 `TIMED_OUT`，被唤醒后重新检查条件。

看一组临界值就能区分这两条路径。假设开启了 async，队列没有可用 slot，Producer 也没触发 `INVALID_OPERATION`：

| Consumer 持有数 | `waitForFreeSlotThenRelock()` 的处理 |
|---|---|
| 等于配置的 max acquired | 返回 `WOULD_BLOCK` |
| 比配置多 1 | 进入等待分支，按超时设置等待或返回 |

背压指下游消费不及，上游生产被迫停住。`INVALID_OPERATION`、`WOULD_BLOCK` 和长时间等待是三种不同原因的结果，我们判断背压时要把返回码、Surface 模式、slot 数量和 Consumer 进度一起记下来。

<!-- gracker-diagram: ch02-08-dequeue-outcomes -->
![dequeue 的错误、不可阻塞返回与等待要分开](../../assets/diagrams/ch02/ch02-08-dequeue-outcomes.png)

图：waitForFreeSlotThenRelock 的主要分支。已排过 buffer 且 Producer 持有数达上限会直接报 INVALID_OPERATION；需要重试时，只有满足不可阻塞与 acquired 条件才返回 WOULD_BLOCK，其余等待状态变化后重新检查，也可能超时。

### 通用 BufferQueue 与 BLAST 的等待方式

#### 通用路径：条件变量

`BufferQueueCore::mMutex` 是保护 slot、free lists、FIFO（先进先出队列）队列、计数和大部分队列配置的互斥锁，Producer 与 Consumer 操作共享 core 时都会短暂持有它。BufferQueue 另外还有 callback（回调） lock、allocation condition（等待分配的条件变量）、BLAST 自身 mutex 等同步对象，所以我们在 trace 里看到 `mCore->mMutex` 时，它只代表队列自身的加锁，整条图形管线的锁要分开看。

通用 `BufferQueueProducer::waitForBufferRelease()` 使用 `mDequeueCondition.wait()`/`wait_for()` 等待条件变化。等待期间 `std::unique_lock` 会释放 `mCore->mMutex`，Consumer 才能进入 `acquireBuffer()` 或 `releaseBuffer()` 改变状态。`releaseBuffer()`、`cancelBuffer()`、队列消费及部分配置变化都会调用 `notifyBufferReleased()`，默认实现再通过 `notify_all()` 唤醒等待者，让它们重新检查条件。

listener callback（监听器回调）也在 core lock 之外执行。所以看到 Perfetto 里一条较长的 `dequeueBuffer` slice，我们先把锁外的等待和回调算进去，`mCore->mMutex` 实际被占用多久再单独确认。

#### 标准 App Window：`BufferReleaseChannel`

BLAST 创建 `BBQBufferQueueCore` 和 `BBQBufferQueueProducer`，仍复用通用 slot 状态机，但等待 release 时走了专门路径：

```text
BBQBufferQueueProducer::waitForBufferRelease()
  clear pending interrupt
  unlock mCore->mMutex
  BufferReleaseReader::readBlocking()
    epoll waits for:
      - SF buffer release message
      - local interrupt
  BLASTBufferQueue::releaseBufferCallback()
  BLASTBufferItemConsumer::releaseBuffer(releaseFence)
  reacquire mCore->mMutex and retry
```

BLAST 初始化时创建 `BufferReleaseChannel` 两端，并通过独立的 `SurfaceControl.Transaction::setBufferReleaseChannel()` 把 Producer 侧的 endpoint 交给 SF。等待侧用 epoll（Linux 事件等待接口）同时监听 SF 的 buffer release 消息和本地 interrupt（中断等待）消息。

`Layer::callReleaseBufferCallback()` 会把 `ReleaseCallbackId`（一次 buffer 提交的释放标识）、release fence 和当前刷新率的 acquired 数写回 channel；transaction 的 release callback 入口仍然存在，BLAST 会对重复的 release 信息去重。channel 传回“哪块 buffer 被释放以及对应 fence”，后续仍可能存在 fence wait。

`BBQBufferQueueCore::notifyBufferReleased()` 可以中断阻塞读，让等待线程重新检查本地 free slot。因此，标准窗口在等 slot 时，除了 `mDequeueCondition`，还要看 `BufferReleaseReader::readBlocking()`。后者等的是释放消息或中断，不是在等 fence signal。

正常归还主要来自 SF 的 release callback 或 release channel。BLAST 注册的 transaction-completed callback 还有一条兜底：如果较新的 transaction 已越过仍留在 `mSubmitted` 中的旧 buffer，它会以 `fakeRelease=true` 为这条过时的旧提交补记一次 release，再由同一个 `releaseBufferCallbackLocked()` 去重和归还。这个“fake”只处理漏掉正常 release 的旧提交，所以我们在 trace 里看到 transaction-completed callback 归还 buffer 时，把它当作兜底路径，正常的回收要回到 release callback 或 channel 上找。

<!-- gracker-diagram: ch02-08-release-channel -->
![BLAST 等待 release 时会释放 core 锁并读 channel](../../assets/diagrams/ch02/ch02-08-release-channel.png)

图：标准 BLAST Producer 等待空闲槽位时，可通过 BufferReleaseReader 做可中断的阻塞读；等待期间不持有 BufferQueue core mutex。SF 的 per-buffer release 信息与本地中断都可唤醒它，归还后仍需保留 release fence 供未来安全复用。

### BLAST 如何把 buffer 变成 transaction

`ViewRootImpl.updateBlastSurfaceIfNeeded()` 在应用进程中创建或更新 `BLASTBufferQueue`。窗口启用硬件加速时，HWUI 把内容画到 BLAST 提供的 `Surface` 上。BLAST 内部包含 Producer、`BufferQueueCore`、`BufferQueueConsumer` 和 `BLASTBufferItemConsumer`。

下面以普通窗口直接提交本地事务为例。箭头所表达的是调用关系，BLAST 的回调可以嵌在 `queueBuffer()` 内部。

```text
RenderThread / Producer
  Surface::dequeueBuffer()
  draw or submit GPU work
  Surface::queueBuffer(producerCompletionFence)

BLASTBufferQueue::onFrameAvailable()
  acquireNextBufferLocked()
    BLASTBufferItemConsumer::acquireBuffer()
    Transaction::setBuffer(
        surfaceControl,
        graphicBuffer,
        acquireFence,
        frameNumber,
        producerId,
        releaseBufferCallback,
        dequeueTime)
    set dataspace / HDR metadata / damage / crop / transform
    merge pending transactions up to frameNumber
    Transaction::apply()

SurfaceFlinger
  receive pending buffer transaction
  evaluate readiness and select buffer for a display frame
  compose / present
  send per-buffer release information back to BLAST
```

`Surface::queueBufferImpl()` 调用 Producer 时会先放开自己的锁。对于本地队列，`BufferQueueProducer::queueBuffer()` 可以在返回前直接回调 `onFrameAvailable()`，BLAST 也可能在这个调用栈里就取得 `BufferItem`。如果在等前一笔事务的回调，获取动作又可能推迟。

`Transaction::setBuffer()` 只把 buffer 和 fence 写入事务。本地事务可以马上 `apply()`；同步路径用传入的事务，交给同步方决定提交时机。看 trace 时，`queueBuffer()` 的右端只代表这次调用结束，BLAST 开始工作或 SF 收到事务的时刻要另外去找。

#### geometry 同步能保证到哪里

`mergeWithNextTransaction(transaction, frameNumber)` 允许窗口 resize、crop、position 或其他受控 `SurfaceControl` 状态按 frame number 与目标 buffer 合并。`syncNextTransaction()`、transition sync 和 `SurfaceSyncGroup` 还能协调参与同一同步协议的对象，让这些对象满足 ready 条件后再一起提交。

我们把这些机制的覆盖范围，划到“已经加入 transaction 或 sync group 的状态与 buffer”为止。外部 codec（编解码器）、Camera、另一个进程的独立帧循环，以及未加入同步组的 Surface，同屏显示只是把它们画在同一块屏幕上，各自的帧循环仍然独立；acquire fence 未满足时，目标更新也可能被推迟。

BLAST 划定的是明确的 transaction 范围；所有窗口始终使用同一帧，已经超出了它的范围。

<!-- gracker-diagram: ch02-08-blast-transaction -->
![标准窗口先由本地 BLAST 消费，再提交 SF 事务](../../assets/diagrams/ch02/ch02-08-blast-transaction.png)

图：BLAST 位于 App 进程，先 acquire 本地 BufferItem，再把 buffer、acquire fence 和相关状态放进 SurfaceControl.Transaction。按帧号合并的几何更新只覆盖参与该协议的对象；外部独立 producer 要同步到同一业务帧，需要它自己加入同一套同步协议。

#### latch 与读取是两个同步边界

Android 13 引入了 `AutoSingleLayer`。在 `android-17.0.0_r1`，`debug.sf.auto_latch_unsignaled` 默认开启，关闭后走 `Disabled`。`transactionReadyBufferCheck()` 遇到尚未 signal 的 acquire fence 时，会检查 `shouldLatchUnsignaled()` 和 `RequestedLayerState::isSimpleBufferUpdate()`：事务只能包含一个 layer，必须是这次处理的第一笔事务，不在 early VSync 配置下，也没有位置、裁剪等实际几何变化。这个条件我们只用在单层更新上，多层同步事务另算。

通过检查，事务先被标为 `NotReadyUnsignaled`。只有这次还没选中其他事务，`TransactionHandler` 才会考虑这笔更新。即使 SF 提前 latch，RenderEngine 或 HWC 读像素前仍要遵守 acquire fence。

### 三类 fence 的方向

这里先讨论 BufferQueue 交接，后文继续解释 sync_file 与 dma-fence。我们排障时至少写明三件事：这条 fence 的粒度、由谁产生并交给谁、它能证明什么。

| 名称 | 粒度 | 产生方与流向 | 能证明什么 |
|---|---|---|---|
| Producer completion/acquire fence | 每块输入 buffer | Producer 随 `queueBuffer()` 提交，交给 Consumer/SF/HWC | 写入何时完成、下游何时可读 |
| layer release fence | 每个被消费的 layer buffer | HWC/RenderEngine 经 SF 回到 BLAST/BufferQueue | 下游何时不再读、何时可复用 |
| display present fence | 每个 display frame | HWC present 返回给 SF | 本轮 display present 到达 Android 显示栈可观察边界 |

present fence 对应整个显示帧，和单块 App buffer 没有一一对应关系。release fence 则对应图层使用的 buffer，SF 可能根据图层的使用方式选择或合并 release fence。

以一次 CLIENT composition 为例，RenderEngine 读取各图层的 buffer 前，要先等对应的 acquire fence。GPU 把这些图层合成到 client target（交给显示硬件的合成结果 buffer）里。SF 把这块 buffer 和 GPU 的完成 fence 一起交给 HWC。对 HWC 来说，这条 fence 就是 client target 的 acquire fence。

进入 kernel 后，native fence fd（文件描述符）由 `sync_file` 暴露，底层依赖 `dma_fence` 的 signal、callback 与 wait。公共 kernel 讲清的是通用同步机制；vendor GPU、DPU（显示处理单元）或 codec 在某台设备上为何晚 signal，要靠设备驱动、vendor trace 和调用现场来回答。

<!-- gracker-diagram: ch02-08-fence-role-granularity -->
![输入 acquire、逐层 release 与逐显示 present 粒度不同](../../assets/diagrams/ch02/ch02-08-fence-role-granularity.png)

图：Producer 完成 fence 到下游成为 acquire 依赖，保护新 buffer 的读取。每层 release 约束旧 buffer 的复用。display present 按显示帧报告平台能观察到的呈现时点。CLIENT 合成还会为 client target 建立新的完成依赖，这些 fence 要按归属分开算，应用 GPU 时间只占其中一部分。

### 队列拥塞时的 buffer-stuffing recovery

队列里的在途帧太多，Producer 可能因为拿不到空闲 buffer 而停下来。标准窗口中，`BBQBufferQueueProducer::waitForBufferRelease()` 读到释放消息、处理完回调后，才会上报这段耗时。超时或被中断直接返回的分支不会上报。`ViewRootImpl` 通过 `ThreadedRenderer` 把回调接到 `Choreographer.onWaitForBufferRelease()`。

等待超过上一帧间隔的一半后，`Choreographer` 把队列标记为 stuffed（队列拥塞）。随后的 `doFrame()` 可以：

- 主动推迟一个 VSync，给队列释放空间；
- 恢复期间给动画 frame time 加一个负 offset（从动画使用的帧时间中减去一段时间，修正主动跳过 VSync 后的动画进度）；
- 检测到空闲后结束恢复。

`buffer_stuffing_multi_recovery` 控制一次恢复期间能否反复主动延迟。在多次恢复分支里，启用 `buffer_stuffing_recovery_threshold` 后，系统会在决定是否再推迟一帧前，检查累计延迟是否已达到 `MAX_BUFFER_STUFFING_DELAY_NS`（100 ms）。每次按整帧间隔累加，所以累计值可能超过 100 ms。实际走哪个分支，要看设备上的开关和 trace。

这套策略在队列已经过深时主动少生产一帧，以降低后续延迟。所以我们在 Perfetto 里看到 `Buffer stuffing recovery`、`buffer stuffed` 或 `Negative offset` 时，就知道系统正在恢复排队状态；此时的主动 delay（延后执行）来自恢复策略本身，归因时要把它和 CPU 执行慢分开。

### 在 Perfetto 中定位责任阶段

Perfetto 里的绝对毫秒阈值会随刷新率、Surface 类型、GPU/HWC、热状态和 trace 开销变化。我们先采集同机型、同刷新率、同场景的顺畅基线，再比较异常段。

#### 三个时间点需要分开

对标准 App Window，分别标出下面三个位置。前两项在 trace 上可能重叠：

1. App `queueBuffer()` 的起止位置；
2. BLAST 取得 buffer、填入事务以及实际 `apply()` 的位置；
3. SF 收到 pending buffer transaction，随后 latch/select/present。

常见的观测对象包括：

| 观测项 | 所在处 | 解读 |
|---|---|---|
| `dequeueBuffer - <surface>`/`queueBuffer` | App Producer | Producer 取出或提交 slot |
| `QueuedBuffer - <name>BLAST#<id>` | App 内 BLAST counter（计数器） | `mNumFrameAvailable + mNumAcquired - mPendingRelease.size()`，不能直接当作 FIFO 长度 |
| `BufferTX - <layerName>` | SurfaceFlinger | SF 服务端 pending buffer transaction 数 |
| FrameTimeline `SurfaceFrame` | App/目标 Surface | 该 Surface 帧的 expected/actual（预期/实际时刻）与 jank（卡顿原因）分类 |
| FrameTimeline `DisplayFrame` | SurfaceFlinger/display | 整屏 expected/actual present |
| release/present fence | SF/HWC/display | buffer 回收和显示完成边界 |

`BufferTX` 增加，说明 SF 记下了一笔待处理的 buffer 更新。`Layer::gatherBufferInfo()` 取用不同的 buffer，或 `releasePreviousBuffer()` 丢掉被后一次更新覆盖的 buffer，都可能使计数下降。仅凭下降判断不了这帧有没有上屏，还要核对同步条件、latch 和对应的 DisplayFrame。

Perfetto 的 FrameTimeline 数据源要求 Android 12 或更高版本。官方文档注明暂不支持 `SurfaceView`。分析独立视频层时，宿主窗口的 SurfaceFrame 和视频帧要分开，我们按目标 layer、buffer ID 和 SF 的呈现记录交叉核对。

`BLASTBufferQueue::acquireNextBufferLocked()` 按 frame number 查找待提交的 FrameTimeline 信息，匹配时调用 `Transaction::setFrameTimelineInfo()`。`queueBuffer` 的 slice 名没有 VSync ID。对齐帧时，我们把 BLAST 提交记录中的 frame number 和 VSync ID、图层、buffer ID 与相邻 DisplayFrame 对起来。`SurfaceFrame::traceActuals()` 还可能用预测起点代替缺失的实际起点，线程何时开始执行，光凭轨道左端还下不了结论。

#### `dequeueBuffer()` 变长

按以下顺序检查：

1. 返回码是成功、`INVALID_OPERATION`、`WOULD_BLOCK` 还是 `TIMED_OUT`；
2. 当前 Surface 是 App Window BLAST、SurfaceView、SurfaceTexture、codec 还是 Vulkan swapchain；
3. max dequeued/acquired、async mode 和已分配 buffer 数；
4. `QueuedBuffer` 与 `BufferTX` 是否持续堆高；
5. SF 是否迟迟未选用或释放旧 buffer；
6. release fence 是否晚到，返回 slot 后又在哪里等待 fence；
7. 是否出现 buffer-stuffing recovery。

这里有个容易看反的地方：`Surface::dequeueBuffer()` 通常把 fence fd 交给调用方。要是它很快就返回了，而后面才出现 `sync_wait`，就去查这条 fence 保护的旧访问。要是时间花在 `dequeueBuffer()` 里面，先看等 slot、分配和 `requestBuffer()`。未启用 `BQ_GL_FENCE_CLEANUP` 的构建还要检查旧的 EGLSync 等待分支。一个窗口的长 dequeue 也说明不了别的窗口在等什么。

#### `queueBuffer()` 后很久才显示

我们沿下游逐段确认：

1. BLAST 是否及时 acquire；
2. SF 的 `BufferTX` 何时增加；
3. transaction 是否受 sync group、barrier、desired present（期望显示时刻）或 acquire fence 影响；
4. 本轮 display frame 采用新 buffer，还是沿用旧内容；
5. HWC strategy 是否发生 DEVICE/CLIENT 切换，即从显示硬件直接合成改为 GPU 合成，或反向切换；
6. present fence 与 FrameTimeline actual present 位于哪里。

Producer 完成早而 `BufferTX` 晚，优先查 App 内 BLAST 与 transaction。`BufferTX` 已到而 latch 晚，查 transaction readiness（事务是否可以进入后续处理）和 fence。latch 已完成而 present 晚，继续查 CompositionEngine、RenderEngine、HWC 和 display。

#### native 锁竞争

`android.monitor_contention` 只覆盖 Java/Kotlin monitor，native BufferQueue 的 `BufferQueueCore::mMutex` 争用要结合函数 slice、thread state、futex（Linux 用户态锁的内核等待机制）、scheduler blocked reason（调度器记录的阻塞原因）、调用栈与 Consumer 时序一起看。又因为 wait 会释放 core mutex，我们看到一条 sleeping 状态的 `dequeueBuffer` 时，要先区分它等的是 mutex 还是 free slot，mutex contention（互斥锁竞争）只是其中一种可能。

### 版本差异

下表左边是能由 tag 确认的变化，右边是对应的排障模型，我们按版本逐行对照着看。

| 版本 | 可由 tag 确认的变化 | 排障模型 |
|---|---|---|
| Android 4.1/API 16 | `android-4.1.2_r1` 已包含 native `BufferQueue.cpp` | BufferQueue 是 Project Butter 时代已有的图形基础组件 |
| Android 11 / API 30 | `android-11.0.0_r48` 已包含 `BLASTBufferQueue.cpp`，`ViewRootImpl` 已有 BLAST 创建路径 | 可确认 BLAST 已进入窗口代码，不能由文件存在推断所有设备都默认采用 |
| Android 12/API 31 | BLAST 与 FrameTimeline 构成现代 App Window 分析基线 | 分开 App queue、BLAST transaction、SF `BufferTX` 和 display present |
| Android 13—16/API 33—36 | 主体仍沿 BLAST/SurfaceControl transaction 演进，公开同步与 transaction API 继续增加 | 版本差异应落到具体 API、flag、Surface 类型和设备实现 |
| Android 17/API 37 | 当前实现包含 `BufferReleaseChannel`、动态 acquired-count 反馈、buffer-stuffing recovery 与现行 FrontEnd（SF 前端状态处理）/SF 观测 | 等待路径不能只套经典 `mDequeueCondition`，队列深度也不能写成固定三缓冲 |

版本表只陈述能从固定 tag（版本标签）或官方文档确认的内容。当前源码里存在某个实现，只能说明这个 tag 包含它；判断引入版本时，还要比较历史 tag 和提交。

### 常见误区

#### 把 FREE 当成 fence 已 signal

`releaseBuffer()` 可以先把 slot 归还 FREE，再把尚未 signal 的 release fence 交给 Producer。我们分开记：FREE 描述所有权，fence 描述访问时序。

#### 把 `queueBuffer()` 当成已经上屏

提交成功不保证上屏。BLAST 可能在 `queueBuffer()` 返回前就提交了事务，也可能还在等同步方。要判断这一帧是否显示，得对照 SF 选中的 buffer 和对应的 display present。

#### 把三缓冲当成常量

我们看到的可用深度，由 max dequeued、max acquired、async extra、SF 刷新率反馈和 pending release 共同决定。

#### 把 BLAST 当成纯性能加速器

BLAST 的职责是把 buffer、frame number、fence 和受控 layer 状态放进一个范围明确的 transaction。未参与同步的外部 Producer，它的业务帧一致不在 BLAST 的职责之内。

#### 由一条 slice 判断责任方

`BufferTX` 高，表示待处理的更新多。是哪笔事务在等、哪块 buffer 被丢掉、哪一帧最终显示，还得沿着同一图层的帧号查下去。

## Gralloc 分配与 DMA-BUF 共享

前一节讲的是槽位、所有权与 fence 时序；再往下一层，GraphicBuffer 背后的物理页、格式和映射就交给 Gralloc 与 DMA-BUF 决定了。

BufferQueue 负责回答“哪个 slot 归谁使用”，Gralloc（graphics allocator，图形 buffer 分配接口）负责回答“按什么规格分配、怎样导入和访问”，DMA-BUF 负责回答“同一份 buffer 怎样被多个设备驱动和进程引用”。三者解决的是三个不同问题，我们分开看。

我们先把几组容易混同的对象名分开。handle 是描述 buffer 及其文件描述符、私有整数等信息的不透明句柄；raw handle 是它尚未导入当前进程时的传输形态，imported handle 则是 Mapper（Gralloc 的导入与访问接口）导入后可供当前进程使用的形态。

backing storage 是存放像素和元数据的底层存储。attachment 记录的是哪个硬件设备接入了这块 DMA-BUF。设备要通过 DMA 访问它，还得建立相应的映射。关闭一个 fd（文件描述符）、释放一个 handle、解除一次 attachment 和回收 backing storage 是四个不同动作。

带着这组区分，我们再看下面几条结论：

- Binder 传递 `GraphicBuffer` 时会复制元数据和文件描述符引用，不会复制整帧像素；
- “零拷贝”只描述跨模块共享这一段，后续仍可能有 GPU 合成、格式转换、resolve（转写多重采样或中间结果）或 CPU copy；
- handle 传到另一个进程后还要由 Mapper 执行 import，得到该进程可用的 imported handle；
- 同一个 BufferQueue slot 在两端都有缓存，稳定阶段通常只传 slot、fence 和帧元数据；
- fd、imported handle、设备 attachment、内存映射和队列引用都会延长生命周期，关闭某一个 fd，backing storage 未必立即释放。

Gralloc 的分配策略和 handle 布局由 SoC（System on Chip，系统级芯片）厂商实现；AOSP 源码能证明的，是接口与框架行为。

### 1. 图形 buffer 与普通 Binder 数据的区别

我们先算一笔账：一张 1080 × 2400、每像素 4 字节的未压缩 RGBA 图像，按 1 MiB（1 MiB = 1,048,576 字节）换算，紧密排布估算约为 9.9 MiB：

```text
1080 × 2400 × 4 = 10,368,000 bytes ≈ 9.9 MiB
```

这个数只用于说明数量级。stride（相邻两行起点之间的跨度）可能包含行尾的 padding（对齐填充）。有些格式会把亮度、色度等分量放在不同的 plane（图像平面）里。Gralloc 分配的空间还可能包括压缩元数据、对齐区和实现私有区域。要查这块 buffer 在设备上分配了多少字节，我们得看 Gralloc 元数据里的分配大小。

若每帧都把像素从应用复制到 SurfaceFlinger，60 fps 时仅这一处跨进程交接就要复制约 593 MiB/s 的像素数据；按源端读取一次、目标端写入一次计算，逻辑读写量合计约 1187 MiB/s。这只是紧密排布下的估算，实际 DRAM 流量还受缓存、压缩和实现影响。Android 因而让参与者共享 buffer，并用 handle 传递访问能力。

共享省掉的是跨进程交接时的整帧复制。GPU 渲染要写，SurfaceFlinger 或 HWC 要读。执行 CLIENT composition 时，GPU 还要读取源图层，把合成结果写入 client target。

### 2. 从 API 到内核的分层

我们用下图区分对象、接口和内核资源。箭头表示控制或引用关系；DMA-BUF Heap 只是 backing storage 的来源之一，具体由谁提供取决于设备。AIDL/HIDL 是 Android HAL（硬件抽象层）的接口描述机制，Stable-C 则用稳定 C ABI（二进制调用约定）连接 framework 与厂商 Mapper。

```mermaid
flowchart TD
    API["Surface / HardwareBuffer / AHardwareBuffer"]
    GB["GraphicBuffer<br/>尺寸、格式、usage、native handle"]
    BQ["BufferQueue / BLAST<br/>slot 与帧元数据"]
    Alloc["GraphicBufferAllocator<br/>选择 Gralloc 2/3/4/5 wrapper"]
    AIDL["Stable AIDL IAllocator"]
    Mapper["HIDL IMapper 2-4<br/>或 Stable-C AIMapper 5/6"]
    Vendor["vendor allocator / mapper"]
    Handle["buffer_handle_t / native_handle<br/>fds + ints"]
    DmaHeap["DMA-BUF Heap 或 vendor allocator"]
    DmaBuf["struct dma_buf<br/>fd / attachment / sg_table"]
    Devices["GPU / display / camera / codec"]
    Fence["dma-fence / sync_file"]

    API --> GB
    GB --> BQ
    GB --> Alloc
    Alloc -->|Gralloc 5| AIDL --> Vendor
    Alloc -->|旧版适配| Vendor
    GB --> Mapper --> Vendor
    Vendor --> Handle
    Vendor --> DmaHeap --> DmaBuf
    Handle --> DmaBuf
    DmaBuf --> Devices
    Fence -. 异步完成关系 .-> Devices
```

图中的 `sg_table` 是 scatter-gather table，即把多个物理页段描述成一份 DMA 映射的数据结构。`buffer_handle_t` 是指向 `const native_handle_t` 的指针。句柄可以带多个 fd 和整数；第一个 fd 是不是像素 DMA-BUF、厂商私有整数是什么意思，AOSP 都交给实现定义。解释一个具体 handle，靠的是 Mapper metadata（描述 buffer 布局和属性的元数据） API、厂商文档和内核 fd 信息。

#### 2.1 GraphicBuffer 与 AHardwareBuffer

`GraphicBuffer` 是 framework native 层的包装对象，保存 width、height、stride、format、layer count、usage、generation number（区分 Surface 重新配置前后 buffer 的代次）、ID 和 handle；usage 描述的是预期的访问方式。像素本身并不在这个 C++ 对象里。

Android 8.0（API 26）起，应用可以用 NDK 的 `AHardwareBuffer` 或 Java 的 `HardwareBuffer` 分配和引用图形 buffer。兼容的 buffer 可以映射给 CPU，也可以导入 EGL 或 Vulkan。

从 Android 10（API 29）起，可以先用 `AHardwareBuffer_isSupported()` 或 `HardwareBuffer.isSupported()` 查询尺寸、格式、层数和 usage 组合。NDK 查询忽略 stride。返回不支持时，这个组合就分配不了；返回支持时，资源耗尽仍会导致分配失败。API 26–28 没有这两个查询入口，直接检查分配结果。

#### 2.2 Gralloc Allocator

分配的主线接口是 Stable AIDL（可跨版本稳定通信的 AIDL 接口） `IAllocator`。当前接口包含：

- `allocate2(BufferDescriptorInfo, count)`：按结构化 descriptor（分配规格描述）分配；
- `isSupported()`：判断 descriptor 是否受支持，内存等资源耗尽仍可能让后续实际分配失败；
- `getIMapperLibrarySuffix()`：定位 vendor Stable-C Mapper SP-HAL（同进程加载的稳定厂商 HAL 库）；
- `isMultiViewSupported()`/`allocateMultiView()`：multi-view（同一分配具有多个视图）接口。

从 `android.hardware.graphics.allocator-V2` 与 `AIMAPPER_VERSION_5` 这一组合起，旧的 `allocate(byte[] descriptor, count)` 已弃用，由 `allocate2()` 替代。仍使用 `mapper@4` 的设备必须实现旧入口。

`BufferDescriptorInfo` 包含名称、宽高、layer count、format、usage、`reservedSize`（为调用方保留的额外区域大小）与 `additionalOptions`。`additionalOptions` 用于不改变总体 usage、却影响分配方式的扩展条件。AIDL 注释以 surface compression level（表面压缩级别）为例。源码里 `AHardwareBuffer_allocateWithOptions()` 声明在 `vndk/hardware_buffer.h`，导出表标注为 `llndk systemapi`。普通 NDK 应用没有这个入口。

#### 2.3 Gralloc Mapper

Mapper 负责把 raw handle 导入当前进程，并提供 metadata 查询、CPU lock（映射并取得 CPU 可访问地址）/unlock、reserved region（保留区域）和释放 imported handle 等操作。我们在当前源码中看到：

- IMapper 2–4 使用 HIDL；
- C 风格 `AIMapper` 从版本 5 开始；
- `AIMapperV6` 增加 multi-view 查询与 view handle 导入；
- framework 的 `GraphicBufferMapper` 把 Stable-C 路径归在 `GRALLOC_5` wrapper 下，同时保留 Gralloc 2/3/4 wrapper。

Stable-C `IMapper.h` 明确说明它是 `libui` 与 vendor Mapper 之间的 SP-HAL 接口，普通应用走 NDK，并不直接调用它。

#### 2.4 Usage 的含义与局限

usage 会影响 allocator 对内存布局、压缩、缓存策略和安全属性的选择。常见对应关系如下：

| NDK 标志（省略 `AHARDWAREBUFFER_USAGE_` 前缀） | 典型含义 |
|---|---|
| `CPU_READ_RARELY` / `CPU_READ_OFTEN`、`CPU_WRITE_RARELY` / `CPU_WRITE_OFTEN` | 声明允许的 CPU 读写方式，`NEVER` 不授予相应权限 |
| `GPU_SAMPLED_IMAGE` | GPU 作为纹理或 sampled image 读取 |
| `GPU_FRAMEBUFFER` / `GPU_COLOR_OUTPUT` | 两者同值，用作 framebuffer attachment，包括深度或模板附件 |
| `COMPOSER_OVERLAY` | buffer 可能交给 Composer HAL（显示合成硬件抽象层）使用 |
| `VIDEO_ENCODE` | 视频编码器读取 |
| `PROTECTED_CONTENT` | 仅允许受保护路径，禁止普通 CPU 访问 |
| `FRONT_BUFFER` | 请求 front-buffer（直接更新当前显示使用的前台 buffer）用途，其他 usage 会影响具体行为 |

用法必须与创建时的 usage 兼容，否则行为未定义，甚至可能导致进程终止。NDK 文档特别指出，用 `ASurfaceTransaction_setBuffer()` 提交自行分配的 buffer 时需要声明 `COMPOSER_OVERLAY`。声明了它，HWC 仍然只是可能分配 overlay plane（硬件合成平面）。Java 的 `HardwareBuffer.USAGE_COMPOSER_OVERLAY` 和 `USAGE_FRONT_BUFFER` 从 API 33 才提供。

我们查 HAL 源码时还要换一组名字。例如 `BufferUsage.aidl` 用 `GPU_TEXTURE`、`GPU_RENDER_TARGET` 和 `PROTECTED` 表示上表中对应的采样、渲染目标和保护用途。

### 3. DMA-BUF：共享框架与分配来源

Linux DMA-BUF 把共享对象表示为 `struct dma_buf`，并能以 fd 暴露给用户空间。我们把内核文档里的相关能力归成三个主要原语：

- `dma-buf`（Linux 内核的共享 buffer 机制）：共享 buffer，内部关联 backing storage 与 attachment；
- `dma-fence`：异步硬件工作完成信号；
- `dma-resv`：为某个 dma-buf 管理一组 implicit synchronization fence（由驱动隐式关联的同步依赖）。

Android 图形栈大量使用显式 fence fd。内核虽然提供 `dma-resv`，Android GPU、HWC 与 Camera 的访问顺序，我们仍按显式 fence 来分析。

#### 3.1 Exporter（导出方）与 importer

Exporter 决定怎样分配 backing storage，实现 `dma_buf_ops`，并通过 `dma_buf_export()` 建立共享对象。Importer（导入方）通过 fd 获得引用，再为自己的硬件设备建立 attachment 与 DMA mapping（设备可访问的 DMA 地址映射）。典型内核接口包括：

- `dma_buf_get()` / `dma_buf_put()`：取得与释放引用；
- `dma_buf_attach()` / `dma_buf_detach()`：把设备关联到共享对象；
- `dma_buf_map_attachment()`/`dma_buf_unmap_attachment()`：获得或释放适合该设备 DMA 的 scatter-gather 映射，即把多个不连续内存段组成设备可访问的列表；
- `dma_buf_begin_cpu_access()`/`dma_buf_end_cpu_access()`：在 CPU 访问前后处理 coherency（CPU 与设备看到一致内容所需的同步和缓存维护）。

Importer 看到的是适合自身设备的 DMA 地址与 scatterlist。IOMMU（输入输出内存管理单元）可以把设备看到的地址映射到一组物理页，所以我们说“共享一份 buffer”，共享的是同一块 backing storage，各设备看到的地址可以各不相同；scatter-gather、压缩布局与迁移也可能由 exporter 和驱动处理。

#### 3.2 fd 传递与引用

Binder 把 fd 传到目标进程时，会在那里安装一个指向同一 file object（内核文件对象）的新 fd。两个进程里的整数编号通常不同，每个 fd 也都有自己的 close 生命周期。像素 payload（实际数据内容）没有随 Parcel 复制。

backing storage 的寿命也不只由可见 fd 数量决定。imported handle、`mmap`（把对象映射进进程虚拟地址空间）映射、设备 attachment、内核引用和对象缓存都可能继续持有它。最后一个相关引用释放后，dma-buf exporter 的 `release` 才有机会回收资源。

DMA-BUF 文档要求 exporter 创建 fd 时支持原子设置 `O_CLOEXEC`，使该 fd 在进程执行新程序时自动关闭，避免多线程程序在 `fork`/`exec` 之间的竞态窗口泄漏访问能力。这既是资源问题，也是安全问题。

#### 3.3 DMA-BUF Heap 与 ION

DMA-BUF 本身不规定 backing storage 从哪里来。DMA-BUF Heap 是一个标准用户空间分配前端，通过 `/dev/dma_heap/<heap-name>` 分配并返回 dma-buf fd；GPU GEM（图形执行管理器的内存对象）、Camera 或 vendor allocator 也可以成为 exporter。

Android 12 的 GKI（Generic Kernel Image，通用内核镜像）2.0 用 DMA-BUF Heaps 替换了旧的 ION 分配框架。官方迁移指南把过渡方案限定在 5.4 内核，`android12-5.10` 分支已禁用 `CONFIG_ION`。不要把指南中 `libdmabufheap` 的 ION 回退逻辑套到 Android 17 上。

`Alloc()` 打开 `/dev/dma_heap/<name>` 失败就返回错误，成功后通过 `DMA_HEAP_IOCTL_ALLOC` 分配。带旧参数的重载和 `MapNameToIonHeap()` 已弃用，仅为二进制兼容保留，`CheckIonSupport()` 固定返回 false。

设备上的 heap 名称、安全或物理连续策略、cache policy（缓存策略）与访问权限仍由产品和 vendor 决定。我们看到 `/dev/dma_heap/system` 等节点时，能确认的只是分配入口；物理内存控制器或带宽是否已经隔离，还要另外验证。

### 4. 一次分配怎样发生

我们以不含 BLAST 特有封装的通用 BufferQueue 为例，`BufferQueueProducer::dequeueBuffer()` 会先选择可用 slot，再检查该 slot 的 `GraphicBuffer` 是否为空，或 width、height、format、layer count、usage 是否需要重新分配。

需要新 buffer 时，流程如下：

1. `BufferQueueProducer` 清理旧映射，设置 `BUFFER_NEEDS_REALLOCATION`；
2. 创建新的 `GraphicBuffer`；
3. `GraphicBufferAllocator` 按 Mapper 版本选择 Gralloc 2/3/4/5 allocator wrapper（对不同代接口的适配封装）；
4. vendor Allocator 按 descriptor 分配，并返回 raw native handle；
5. 常规 `GraphicBuffer` 分配会把 allocator 返回的 raw handle 导入为当前进程可用的 handle。只有显式请求 raw handle 的内部调用方会跳过这一步；
6. producer 看到 reallocation（重新分配） flag 后调用 `requestBuffer(slot)`，取得这一 slot 的 `GraphicBuffer`；
7. `queueBuffer()` 检查 slot 已经 dequeue，且 `mRequestBufferCalled` 为 true。普通复用时沿用已有映射；Producer 通过 `attachBuffer()` 附着外部 buffer 时也会设置这个标志。

`GraphicBufferAllocator` 只调用适配当前 Gralloc 版本的 allocator，它自己对用哪个 DMA-BUF Heap 不作承诺。AOSP 的 `sAllocList` 只用于 `dump()`、`getTotalSize()` 与 atrace（Android 系统 trace 标记）计数；它的字段与“不保留已释放 buffer”的约定在 BufferQueue 一节已经说明。

#### 4.1 什么时候会复用 slot 中的 buffer

`GraphicBuffer::needsReallocation()` 在以下条件变化时返回 true：

- width 或 height；
- pixel format；
- layer count；
- 现有 usage 覆盖不了新 usage；
- protected usage 状态变化。

扩展分配 flag 开启时，附加分配选项的 generation 变化同样会触发重新分配。反过来，属性仍兼容且 slot 中已有 buffer 时，dequeue 可以复用对象，不经过新的物理分配。

这里的“复用”是 BufferQueue slot 持有同一个 `GraphicBuffer`。vendor allocator 释放后是否缓存 backing storage 属于设备实现，我们要从设备实现去确认，AOSP `GraphicBufferAllocator` 和 slot 状态里都没有这个信息。

#### 4.2 16 KB page size（内存页大小）怎样影响估算

Android 15 起平台支持 16 KB page size 的设备。它会影响 ELF 可执行文件、`mmap`、页表和许多按页管理的区域。图形 buffer 这一层要另看：它可能采用多 plane、tile（分块布局）、压缩或 vendor 私有布局，最终 allocation size 由 allocator 和 exporter 决定，把“每个 GraphicBuffer 都按 16 KB 向上取整”当作估算会和实际布局脱节。

评估图形内存时至少要区分：

- 逻辑尺寸：width × height；
- stride 与 plane layout；
- format、compression metadata 和 alignment；
- `reservedSize`；
- IOMMU/CPU mapping 与页表成本；
- 多进程统计是否重复计算同一 dma-buf inode（内核中标识同一文件对象的编号）。

`GraphicBufferAllocator` 的 `stride × height × bytesPerPixel` 只是部分格式的估算，源码也把 dump 文案写成 estimate。判断 16 KB 设备上的变化时，我们用 allocator metadata、dma-buf size 和目标设备测量。

#### 4.3 DMA-BUF Heap 的页对齐

在 `android17-6.18-2026-06_r6` 中，通用 `dma_heap_buffer_alloc()` 会对传入长度执行 `__PAGE_ALIGN`（按内核页大小向上对齐）。16 KB 内核因而把交给 DMA-BUF Heap 的最终长度向上取整到 16 KB；这一步发生在 Gralloc 已经决定 stride、plane、压缩 metadata 和实现对齐之后，所以“所有 GraphicBuffer 的 stride 都是 16 KB 倍数”这个推论，我们在这一层找不到依据。

通用 system heap 可以用多个不同 order（连续页块大小等级）的连续页块构造 `sg_table`，不承诺整块 buffer 物理连续。IOMMU domain（同一套 I/O 地址空间）还会按自己的 `pgsize_bitmap` 选择支持的映射页大小；CPU base page、IOMMU page 和 GPU page table 是彼此不同的参数。

`libdmabufheap` 已经移除 ION 实现，没有可回退的旧路径（3.3 节）。带 `legacy_align` 的 overload 只保留二进制兼容。`AllocSystem()` 是否选择 `system-uncached` 也只描述通用库入口；vendor Gralloc 仍可根据 format、usage、protected content 和硬件约束选择其他 exporter。

#### 4.4 16 KB App 兼容与图形内存的关系

同一台 16 KB 设备上，APK 对齐检查通过了，`mmap()` 仍可能失败。我们分开查：

- 在设备上执行 `adb shell getconf PAGE_SIZE`。返回 `16384` 说明当前内核用的是 16 KB 页。
- 用 `readelf -lW libfoo.so` 看每个 `LOAD` 段的 `Align`，检查是否至少为 `0x4000`。用 Build-Tools 35.0.0 或更高版本执行 `zipalign -c -P 16 -v 4 app.apk`，另查 APK 内未压缩 `.so` 的对齐。文件名换成实际产物。
- 这两项静态检查都看不到代码里写死的 `4096`。检查传给 `mmap()` 的文件偏移等需要按页对齐的参数。需要系统页大小时，用 `getpagesize()` 或 `sysconf(_SC_PAGESIZE)`，再到 16 KB 环境里跑实际路径。

兼容模式能让部分未对齐的应用启动，首次启动还可能出现提示。能启动是一回事，对齐检查和运行测试仍然要做。这些结果也回答不了 GraphicBuffer 的布局或 GPU/HWC 性能发生了什么变化。

排查时我们把三组信息分开保存：页大小与原生二进制文件兼容性，Surface、slot、buffer id、format/usage 和 fence 生命周期，以及 dma-buf inode、size、exporter 与跨进程引用。估算同一时刻的共享 buffer 总大小时，先按 dma-buf inode 去重，每个对象的 `size` 只算一次。这个总数和驻留物理内存是两回事。

### 5. GraphicBuffer 怎样跨进程

`GraphicBuffer` 实现 flatten/unflatten，即把对象序列化为可传输数据，再在接收端恢复。`flatten()` 写入 13 个基础整数，其中包括尺寸、格式、usage、ID、generation number、transport fd 数量和 transport int 数量；transport ints 是随 handle 传输的普通整数，fd 则放入独立数组，私有整数跟在扁平数据之后。

接收端的 `unflatten()`，我们按顺序看：

1. 校验格式、数量与范围；
2. 创建临时 `native_handle`；
3. 填入 Binder 已安装到本进程的 fd 和 transport ints；
4. 调用 `GraphicBufferMapper::importBuffer()`；
5. 关闭并删除临时 raw handle，保存 imported handle；
6. 对象析构时按 owner（负责释放资源的一方）类型调用 Mapper `freeBuffer()` 或 Allocator `free()`。

因此 fd 传递成功，Mapper import 仍可能失败：vendor metadata 不兼容、资源不足或错误 handle 都可能让 import 返回错误。

#### 5.1 BufferQueue 为何不在每帧重传 handle

`BufferQueueConsumer::acquireBuffer()` 首次交出新映射时会带上 `mGraphicBuffer`。如果消费端已经取得过这份映射，`mAcquireCalled` 为 true，返回的 `mGraphicBuffer` 就可以为空。看到空指针时，先查 Consumer 的 slot 缓存。后续帧仍要传递 slot、帧号、fence、crop、transform、dataspace、damage 和时间信息。

以下序列用于说明通用 BufferQueue 的 handle 缓存点。以跨进程 consumer 为例，首次返回的 `GraphicBuffer` 在 IPC（跨进程调用）反序列化时由 `GraphicBuffer::unflatten()` 调用 Mapper import；consumer 侧业务代码不会额外发起这次调用。

```mermaid
sequenceDiagram
    participant P as Producer
    participant BQ as BufferQueue
    participant C as Consumer

    P->>BQ: dequeueBuffer(attributes)
    BQ->>BQ: slot 为空或属性不兼容，分配 GraphicBuffer
    BQ-->>P: slot + BUFFER_NEEDS_REALLOCATION
    P->>BQ: requestBuffer(slot)
    BQ-->>P: GraphicBuffer handle
    P->>BQ: queueBuffer(slot, fence, metadata)
    C->>BQ: acquireBuffer()
    BQ-->>C: 首次返回 slot + GraphicBuffer transport + acquire fence
    C->>C: IPC unflatten 导入 raw handle，满足 acquire 依赖后读像素
    C->>BQ: releaseBuffer(slot, frameNumber, releaseFence)
    P->>BQ: 再次 dequeueBuffer，假设选中同一 slot 且无需重分配
    BQ-->>P: slot + releaseFence
    P->>P: 遵守 releaseFence 后再写入
    P->>BQ: queueBuffer(slot, 新的生产完成 fence, metadata)
    C->>BQ: 后续 acquireBuffer()
    BQ-->>C: slot + null GraphicBuffer + fence
```

图中 import 的进程和 IPC 次数取决于 BufferQueue 拓扑。同进程 producer/consumer 不需要跨 Binder 复制 fd。标准应用窗口常由应用进程内的 BLASTBufferQueue 先消费窗口 buffer，再用 `SurfaceControl.Transaction` 把 buffer 与窗口状态提交给 SurfaceFlinger；此时 SF 侧还有自己的 buffer cache 与自己的 import 路径。所以通用 BufferQueue 的单次 IPC 示意，我们要结合具体拓扑来读。

<!-- gracker-diagram: ch02-08-handle-cache -->
![新对象传 handle，稳定帧复用 slot 映射](../../assets/diagrams/ch02/ch02-08-handle-cache.png)

图：左侧是新分配或映射需更新时的 handle 路径，跨进程反序列化会调用 Mapper import。右侧是已经缓存同一对象的稳定帧。requestBuffer 取得映射，分配通常已在 dequeue 内发生。每帧仍要传同步和内容元数据。

### 6. 同步：共享地址与读写顺序

Producer 随 buffer 提交写入完成的依赖，Consumer 读之前要满足它。反方向也一样：Consumer 可以在读取结束前归还 slot，靠 release fence 告诉 Producer 何时能再次写入。Android native fence fd 通常由 `sync_file` 包装一个或多个 `dma_fence`。

这里有三条独立的线索：

- dma-buf/native handle 传递“访问哪块 buffer”；
- dma-fence/sync_file 传递“前一项异步工作何时完成”；
- BufferQueue slot 状态传递“当前所有权处于哪个阶段”。

关掉 fence fd 不会释放 slot，关掉 buffer fd 也同样说明不了 GPU 已经完成访问。

#### 6.1 CPU lock 也要处理同步与 cache

`AHardwareBuffer_lock()` 从 API 26 起可用，要求 buffer 的 layer count 为 1，并接收一个 fence fd。fence 非负时，API 会在 lock 过程中等待。传入负值时，调用者要保证先前写入已经完成。lock 还可能因硬件工作尚未完成、缓存同步或实现条件而阻塞。一个 layer 可以包含多个 plane。从 API 29 起，可以用 `AHardwareBuffer_lockPlanes()` 访问这些 plane，但它同样要求 buffer 只有一个 layer。

`lock()` 的 usage 只能指定与创建时兼容的 CPU 访问方式。受保护 buffer 禁止同时声明 CPU 读写。多个线程可以一起读；对普通图像 buffer，并发加锁时只要有写入，行为就未定义。NDK 对 `AHARDWAREBUFFER_FORMAT_BLOB` 另有规定，它允许像共享内存那样并发读写。

用完映射要调用 `AHardwareBuffer_unlock()`。成功时，若传入 fence 输出指针，得到的是有效 fd 或 `-1`；前者由调用者在用完后关闭，后者表示解锁已经完成。若传入 `nullptr`，调用会阻塞到解锁完成。

### 7. 生命周期与内存占用

一块图形 buffer 可能同时被以下对象持有：

- allocator/exporter 的 backing storage；
- 各进程中的 raw 或 imported native handle；
- BufferQueue producer/consumer slot；
- BLAST 或 SurfaceFlinger transaction/buffer cache；
- RenderEngine、HWC、Camera、codec 或 GPU driver（驱动）的设备 attachment；
- CPU mmap、EGLImage、Vulkan image/memory import；
- 尚未完成的异步工作与 fence 关联对象。

`HardwareBuffer.close()` 之后这个 Java 对象就作废了，但其他进程仍可能持有同一份分配。我们排查泄漏时要同时确认 fd、imported handle、queue slot、layer、API image 与驱动对象的寿命。

常见错误包括：

- clone/dup（复制 handle 或 fd 引用）后遗漏 `native_handle_close()` 或关闭 fd；
- Mapper import 成功后遗漏 `freeBuffer()`；
- `AHardwareBuffer_acquire()` 与 `AHardwareBuffer_release()` 不配对；
- `Image`、`HardwareBuffer`、EGLImage 或 Vulkan import 对象关闭顺序错误；
- Surface 断开后，业务缓存仍持有旧 buffer；
- 异常路径提前返回，跳过 unlock、release 或 transaction release callback。

### 8. 怎样观测与归因

#### 8.1 先按 dma-buf inode 去重

`/proc/<pid>/fd` 可以找到进程持有的 fd，`/proc/<pid>/fdinfo/<fd>` 在内核与驱动支持时提供 inode、size、exporter 等信息。不同进程中的两个 fd 若指向同一 dma-buf，按进程分别相加会重复统计，因此应先按 inode 去重。

内核开启 `CONFIG_DMABUF_SYSFS_STATS` 时，`/sys/kernel/dmabuf/buffers/<inode>/` 可提供 `size` 与 `exporter_name`。有 debugfs（内核调试文件系统）可用的调试设备上，还可以看 `/sys/kernel/debug/dma_buf/bufinfo`。user build（面向用户发布的系统构建）是否开放这些节点由内核配置与权限决定。

以下命令用于在有权限的设备上快速查看某个进程的 fd 与 fdinfo，执行前先把 `<pid>` 替换为目标进程的数字 PID。它给出的是原始 fd 列表，vendor handle 的识别和按 inode 汇总还要我们接着做。

```bash
adb shell 'for f in /proc/<pid>/fd/*; do readlink "$f"; done'
adb shell 'for f in /proc/<pid>/fdinfo/*; do echo "$f"; cat "$f"; done'
adb shell 'find /sys/kernel/dmabuf/buffers -maxdepth 2 -type f -print 2>/dev/null'
```

第一条命令列出 fd 的链接目标，第二条按 fd 给出可关联字段。第三条只列 sysfs 文件名，要取数还得读对应 inode 目录里的 `size` 和 `exporter_name`。生产设备可能限制这些节点的访问，输出为空时先确认权限和内核配置。

#### 8.2 Perfetto 与系统 dump

`GraphicBufferAllocator.cpp` 定义了两个直接观察点：

- `mem.gralloc.buffers`：当前注册在该进程 `sAllocList` 中的数量；
- `mem.gralloc.allocations`：分配事件带有请求者、尺寸和 handle，释放事件记录 `free - <handle>`。在同一进程里配对查看，能判断分配器何时移除了这条记录。

它们只覆盖经过该进程 `GraphicBufferAllocator` 的对象，系统全部 dma-buf 要从内核一侧看。设备支持时还可采集 `dmabuf_heap/dma_heap_stat` ftrace event（内核函数跟踪事件）；事件是否存在取决于内核配置和 vendor 实现，先检查 tracefs（内核 trace 接口文件系统）的 `available_events`。

下表把观测点和它能回答的问题配在一起，定位时先从问题出发选：

| 证据 | 回答的问题 |
|---|---|
| BufferQueue/BufferTX、slot 与 frame number | 哪条数据流在增加或长期持有 buffer |
| `mem.gralloc.*` | 哪个进程、请求者和尺寸触发 framework 分配 |
| dma-buf fdinfo/sysfs inode | 同一 backing storage 被哪些进程引用、大小与 exporter 是什么 |
| SurfaceFlinger layer trace/dump | layer 是否仍存在，buffer cache 与合成路径怎样 |
| fence、GPU 与 HWC trace | buffer 因异步工作未完成而不能复用，还是引用没有释放 |
| PSI（Pressure Stall Information，资源压力停顿统计）、direct reclaim（当前线程直接回收内存）、IOMMU/GPU driver 事件 | 分配慢是否来自内存压力或设备映射 |

看到 buffer 长时间处于 ACQUIRED 状态时，我们先判断 consumer 是否按协议持有，再看 release fence 和队列上限。Mapper import 通常发生在新 handle 首次出现时；所以 ACQUIRED 的某次停留可能是 import，也可能是异常持有，我们要分辨。

### 9. 三类常见性能问题

#### 9.1 分配抖动

Surface resize、format/usage 变化、protected 状态变化、slot 被清理、外部 buffer 的 attach/detach，以及 additional options 更新，都可能触发 reallocation。分配路径会跨 framework、HAL、vendor allocator 和内核，内存压力下还可能伴随 reclaim（内存回收）或 IOMMU mapping。

我们优化时先查谁改变了 descriptor，再考虑预分配、稳定尺寸、减少对象池重建或延后非关键资源。分配耗时要按设备、格式和压力条件分别评估，统一的毫秒数在这里参考价值有限。

#### 9.2 Camera/codec/display 的带宽竞争

Camera preview（相机预览）常把 HAL 产出的 buffer 交给 SurfaceTexture、ImageReader、GPU filter、codec 或 HWC。一个 camera buffer 可以在模块间共享，但 ISP（图像信号处理器）写入、GPU 采样、颜色转换、编码器读取和显示扫描都消耗内存带宽。

所以零拷贝照样要付带宽。分析相机打开后 UI 掉帧时，我们分别测量 Camera fence、GPU render pass、最终 Surface present、内存控制器与热状态；heap 名称只是分配入口的名字，物理带宽是否隔离要靠测量回答。两条 BufferQueue 与中间的 consumer/producer 也分别检查，确认积压位置。

视频也遵循同一原则。SurfaceView 视频可能保留独立 layer，TextureView 会把解码 buffer 再采样进宿主窗口；是否获得 HWC DEVICE composition 取决于格式、变换、protected 属性、plane 和带宽等整屏条件。“共享同一 buffer”“省去一次 RenderEngine 合成”和“没有内存带宽成本”是三种不同结论。

#### 9.3 引用泄漏

fd 数量上涨只是线索。若 imported handle 被释放但进程还保留 mmap，或 fd 已关闭但 GPU object 仍持有 attachment，单看 `/proc/<pid>/fd` 都会漏判。反过来，同一个 dma-buf 在多个进程各有 fd，按 fd 数量乘以 size 会重复计算。所以这个数字我们要和 mmap、attachment 一起看，并按 inode 去重。

我们应把分配事件、dma-buf inode、BufferQueue slot/layer、API 对象和释放时点放在同一时间范围内。只有确定“哪个引用超过预期寿命”，才能修正实际持有方。

### 10. 源码入口

下表左边是要查的目标，右边是对应的源码位置，我们按目标去找。

| 目标 | 源码 |
|---|---|
| GraphicBuffer transport 与释放 | `frameworks/native/libs/ui/GraphicBuffer.cpp` |
| allocator wrapper、统计 trace | `frameworks/native/libs/ui/GraphicBufferAllocator.cpp` |
| slot 分配与 producer 复用 | `frameworks/native/libs/gui/BufferQueueProducer.cpp` |
| consumer 首次 handle 传递 | `frameworks/native/libs/gui/BufferQueueConsumer.cpp` |
| BLAST transaction buffer 路径 | `frameworks/native/libs/gui/BLASTBufferQueue.cpp` |
| Stable AIDL Allocator | `hardware/interfaces/graphics/allocator/aidl/.../IAllocator.aidl` |
| Stable-C Mapper v5/v6 | `hardware/interfaces/graphics/mapper/stable-c/.../IMapper.h` |
| dma-buf exporter/importer | `drivers/dma-buf/dma-buf.c`、`include/linux/dma-buf.h` |
| DMA-BUF Heap | `drivers/dma-buf/dma-heap.c` |
| native fence fd | `drivers/dma-buf/sync_file.c` |

### 版本差异

#### Android 12 / API 31

Android 12 的 GKI 2.0 以 DMA-BUF Heaps 替换 ION 分配框架。BufferQueue、GraphicBuffer 和 dma-buf 共享早已存在，变化集中在 allocator 的内核入口与 GKI 可维护性。旧版本或 vendor 私有组件仍可能保留 ION，所以节点是否存在我们要按设备实际查看，系统 API level 只是线索；Android 17 AOSP 的 `libdmabufheap` 本身不再提供 ION fallback（备用路径）。

#### Android 13–14

Android 14 的图层缓存清理，适用的设备范围有明确规定。按官方文档，出厂搭载 Android 14 或更高版本的设备必须实现 Composer HAL 3.2 的清理接口。升级到 Android 14 的设备若走向后兼容方案，HAL 要能在一次 present 周期内处理同一图层的多条 `setLayerBuffer` 命令，否则有些设备上的 Composer HAL 可能崩溃。排查缓存占用时，先核对设备的出厂版本和 HAL 实现。

#### Android 15–16

16 KB page size 支持让 native library 与映射对齐受到更多关注；图形内存我们仍以 allocator 返回的布局和 dma-buf size 为准。Stable AIDL Allocator 与 Stable-C Mapper 路径继续取代旧接口的主线位置，同时保留 vendor 兼容层。

#### Android 17 / API 37

`android-17.0.0_r1` 中，Stable AIDL `IAllocator` 同时提供 `allocate2()`、capability（支持能力）查询和 multi-view 分配；Stable-C `IMapper.h` 同时声明 `AIMAPPER_VERSION_5` 与 `AIMAPPER_VERSION_6`，后者增加 multi-view 操作。framework 仍有 Gralloc 2/3/4/5 wrapper，我们由此知道当前系统需要适配多代 vendor HAL。

在内核 `android17-6.18-2026-06_r6` 中，dma-buf、dma-fence、dma-resv、sync_file 与 DMA-BUF Heap 仍是共享和同步基础。具体 GPU、display、Camera 与 codec driver 的 exporter、attachment、IOMMU 和 tracepoint（可供 trace 采集的内核事件点）要按设备补齐。

### 常见误区

#### GraphicBuffer 里保存了整帧像素

`GraphicBuffer` 保存描述信息与 handle。像素在 handle 引用的 backing storage 中，CPU lock 后我们获得的虚拟地址也只是一次映射。

#### 跨进程传 GraphicBuffer 会复制像素

flatten/Binder 传递元数据、transport ints 和 fd 引用，不复制整帧 payload。后续 GPU 合成、格式转换或软件 copy 仍可能产生新的像素写入，我们要按渲染拓扑判断。

#### 一个 GraphicBuffer 只有一个 dma-buf fd

常见 RGBA buffer 可能只有一个主 fd，但 `native_handle` 约定支持多个 fd 和整数。多 plane 与 vendor metadata 的布局由 Mapper 实现决定。

#### 只要关闭 fd，内存就会释放

其他 fd、imported handle、mmap、attachment、queue slot 或驱动对象仍可持有引用。我们应追踪对象的完整生命周期。

#### BufferQueue slot 复用等于 vendor 显存池

slot 复用表示继续持有同一个 `GraphicBuffer`。buffer 被释放后，vendor allocator 是否缓存 backing storage 是另一层策略，AOSP `sAllocList` 不提供该能力。

#### 零拷贝意味着不占内存带宽

共享省去的是跨进程交接的整帧副本，producer 写入、consumer 读取、合成与显示仍消耗带宽。Camera、GPU、codec 和 display 并发时尤其明显。

## Acquire、Release 与 Present Fence

缓冲区要在 CPU、GPU、HWC 和显示设备之间流转，每次所有权交接都靠 fence 约束访问顺序；等待条件写错时，看到的就是卡顿、撕裂或过早复用 buffer。排查这类现象，我们最终都要回答同一个问题：谁在等哪条 fence，等的条件对不对。

Fence（同步栅栏）是异步工作的完成凭证，本身相当轻：它只表达一条依赖——这项工作完成之前，后续访问都要排在它后面；像素数据、slot 所有权、线程互斥都不归它管。

Android 图形链路需要 fence，因为 CPU、GPU、Camera ISP（Image Signal Processor，图像信号处理器）、codec、SurfaceFlinger、HWC 和 display controller（显示控制器）可以并行工作。Producer 可以先把 buffer 与 fence 交给 consumer，再让 GPU 继续写；consumer 也可以先安排显示，再返回一条稍后才 signal 的 release fence。这样既避开了 CPU 在每个阶段的同步阻塞，也避开了 consumer 读到尚未写完的像素。

fence 的名称由观察位置决定：同一个同步对象从 producer 传到 consumer 之后，角色名称可能就变了，所以我们读名字时先确认自己站在哪一侧。

### 1. Fence 的三种状态

我们从用户空间查询，结果只有三种：fence 初始处于 pending，完成后报告成功或错误：

- pending：异步工作尚未完成；
- signaled（成功）：状态为 1，工作正常完成；
- error（错误）：状态为负值，工作以错误结束，等待方必须按接口约定处理。

signal 是单向状态变化，已经结束的 fence 不会回到 pending。内核也会给出错的 fence 发信号，所以要读 `sync_file_info.status` 才能区分成功和错误。驱动可以在同一执行上下文中用递增的 seqno（序列号）表示顺序，用户空间拿到的 sync_file fd 仍代表一个固定完成条件。

很多 Android 图形接口用 `-1` 表示 `NO_FENCE`，即没有需要等待的 fd。具体调用是否成功仍要看返回码和日志，尤其要区分“无需等待”和“没有导出有效 fd”。

### 2. Fence 的三层实现

#### 2.1 内核：dma-fence

`struct dma_fence` 是内核中跨驱动的基础同步对象。内核的 `drivers/dma-buf/dma-fence.c` 定义了 context（执行上下文）、seqno、signal、error、timestamp（时间戳）、callback 与 wait 的语义；我们在 Perfetto 里按 context 和 seqno 定位一条 fence，依据的就是这里定义的语义。

同一 context 中的 fence 按 seqno 完全有序；不同 context 可能来自独立的 GPU engine（执行引擎）、显示管线或 codec queue（编解码队列），跨 context 直接比 seqno 大小没有意义，seqno 只在同一 context 内用来排序。驱动还必须保证 fence 在合理时间内结束，并提供 hang recovery（挂起恢复）或强制完成策略，防止等待永久卡住内存管理和其他设备。

#### 2.2 从内核到用户空间：sync_file

`sync_file` 把一个 `dma_fence` 或 fence 集合包装成匿名文件，用户空间通过 fd 传递，用 poll（等待 fd 状态变化）、wait 和查询接口观察它。`drivers/dma-buf/sync_file.c` 的主要职责包括：

- `sync_file_create()`：持有 fence 引用并建立文件对象；
- `sync_file_get_fence()`：从 fd 取得 fence 引用；
- `SYNC_IOC_MERGE`：建立新的合并 sync_file；
- `SYNC_IOC_FILE_INFO`：返回 sync_file 名称、整体状态，以及内部 fence 的 driver、timeline（时间线）、状态与 signal timestamp；
- poll callback：fence signal 后唤醒等待者。

关闭一个 sync_file fd 只是放掉一个文件引用。若还有 `dup()` 出来的副本，文件对象仍会持有 fence。关闭 fd 既不会让工作提前完成，也不会替 BufferQueue 归还 slot。

#### 2.3 Framework：`android::Fence`

`frameworks/native/libs/ui/Fence.cpp` 用 `unique_fd` 管理一个 sync_file fd。`unique_fd` 会在对象离开作用域时自动关闭 fd，减少遗漏释放：

- `Fence::wait()` 向下调用 `sync_wait()`；
- `waitForever()` 先等 3 秒，超时后打印 fence 信息，再继续无限等待；
- `Fence::merge()` 调用 `sync_merge()`；
- `getSignalTime()` 通过 `sync_file_info()` 读取状态与最晚 signal timestamp；
- flatten/unflatten（序列化/反序列化）只传 0 或 1 个 fd；
- `Fence::NO_FENCE` 内部持有 `-1`。

这种 RAII（资源获取即初始化）式的封装能减少 framework 内的 fd 泄漏，但我们在跨 API 交接时仍要遵守所有权规则。

### 3. 旧 sync 术语与当前内核对象

Android 官方同步文档仍用 `sync_timeline`、`sync_pt`、`sync_fence` 解释早期模型。它们适合帮助理解“时间线、完成点、完成点集合”，但 Android 17 内核的主线类型已经是 `dma_fence`、`sync_file` 与 `dma_resv`。

| 历史/文档术语 | Android 17 对应理解 |
|---|---|
| `sync_timeline` | 某个执行上下文的有序工作序列；内核 fence 使用 context/seqno 表达 |
| `sync_pt` | 序列中的一个完成点；由具体 `dma_fence` 表达 |
| `sync_fence` | 旧 Android sync 对象名称；现代用户空间边界主要看到 sync_file fd |
| `sync_file_info`/`sync_fence_info` | 用户空间查询 sync_file 及其内部 fence 的 UAPI（用户空间与内核之间的接口） |
| `dma_resv` | 随 dma-buf 保存 implicit fence（驱动隐式关联的 fence）集合，和 Android 显式传 fd 的路径要分开分析 |

Android 8.1 的 `libsync` 已同时处理旧、新两套 ioctl（设备控制调用）。读历史代码时我们保留旧名；分析 Android 17 trace 时，以 driver、timeline、context、seqno 和实际 fd 流向为准。

### 4. Acquire、release、present：先看方向

这三种名称描述的都是接口角色，落到内核对象上仍是同一种类型；我们先把方向认清，再去对应内核对象。

| 名称 | 谁产生或返回 | 谁等待 | 保护的访问 |
|---|---|---|---|
| acquire fence（获取栅栏） | producer 随新 buffer 提交 | consumer、SurfaceFlinger、HWC 或下一处理级 | producer 对新 buffer 的写入尚未完成 |
| release fence（释放栅栏） | consumer 释放旧 buffer 时返回 | producer 再次写旧 buffer 前 | consumer 对旧 buffer 的读取尚未完成 |
| present fence（显示栅栏） | HWC `present`/`presentDisplay` 每个显示帧返回 | SurfaceFlinger、时间统计与后续显示资源管理 | 本轮显示合成的完成条件 |

#### 4.1 生产完成点到 consumer 侧叫 acquire fence

应用调用 `queueBuffer(buffer, fence)` 时，写入可能还在进行。`QueueBufferInput` 的成员名是 `fence`，`BufferQueueProducer::queueBuffer()` 把它取到局部变量 `acquireFence`，再写入 slot 和 `BufferItem.mFence`。

这里有两个常见说法：

- 从 producer 看：GPU completion（完成通知） fence 或 render-done fence，即 GPU 渲染完成栅栏；
- 从 consumer 看：acquire fence，读取 buffer 前要遵守的依赖。

两种说法可以指向同一项同步依赖。经过 `dup()` 或跨进程传递，fd 的整数值未必相同。

#### 4.2 Consumer 释放后，producer 侧拿到 dequeue/release fence

普通模式下，`BufferQueueConsumer::releaseBuffer()` 把 release fence 存回 slot。下次复用同一块 buffer 时，`BufferQueueProducer` 把它作为 `outFence` 返回，并清空 slot 里的引用。发生重分配时，旧 buffer 的 fence 不跟着新 buffer 走。

在 Vulkan、EGL 和 `ANativeWindow` 代码里，我们常看到这个返回值叫 `dequeue_fence`。它保护的是前一次访问：正常消费后通常来自 Consumer，取消入队时也可能来自 Producer 的 `cancelBuffer()`。Producer 可以把依赖导入 GPU 命令队列，也可以让 CPU 同步等待，后者会阻塞调用线程。

#### 4.3 Present fence 的覆盖范围

HWC 交回 fd 和 fence 发出信号是两个时刻。物理显示的 present fence 标记显示协议约定的呈现时点，虚拟显示的 present fence 则标记输出 buffer 何时可以安全读取。它按显示帧返回，和某个图层旧 buffer 的 release fence 是两回事。

present fence 很接近显示完成点，面板光学测量和输入到显示延迟测试我们仍然要另外做。可变刷新率、panel scanout（面板逐行扫描输出）与厂商显示管线会影响“用户看到”的具体时刻。

### 5. 一帧中的 fence 流向

我们用下面的图过一遍标准应用窗口的 BLAST 路径，区分生产完成、显示消费与旧 buffer 回收。

```mermaid
sequenceDiagram
    participant RT as App RenderThread
    participant GPU
    participant BBQ as BLASTBufferQueue
    participant SF as SurfaceFlinger
    participant HWC
    participant D as Display

    RT->>BBQ: dequeueBuffer()
    BBQ-->>RT: old buffer + dequeue/release fence
    RT->>GPU: import/wait old-buffer release dependency, then render
    RT->>BBQ: queueBuffer(new buffer, producer completion fence)
    BBQ->>BBQ: acquire BufferItem
    BBQ->>SF: setBuffer 填入事务，apply 提交
    SF->>HWC: set layer state + DEVICE candidate buffer/fence
    SF->>HWC: validate（图示为普通路径）
    opt CLIENT composition required
        SF->>GPU: RenderEngine waits source fences and composes
        GPU-->>SF: client target completion fence
        SF->>HWC: setClientTarget(buffer, fence)
    end
    SF->>HWC: present
    HWC->>D: 提交显示帧
    HWC-->>SF: present fence，另由 getReleaseFences 取得旧 buffer 的释放依赖
    SF-->>BBQ: 旧提交的 release ID 和 fence
    BBQ-->>RT: 下次复用对应 buffer 时交出 fence
```

图中 BLASTBufferQueue 位于应用进程，先作为窗口 BufferQueue 的 consumer，再把 buffer 与窗口状态放进 `SurfaceControl.Transaction`。`BLASTBufferQueue.cpp` 会复制 `BufferItem.mFence`，作为这次 transaction 的 acquire fence；SurfaceFlinger 返回 release fence 后，BLAST 进入 `releaseBufferCallback()`，再调用本地 consumer 的 `releaseBuffer()`。

BLAST 还有一条 `BufferReleaseChannel` 路径。SurfaceFlinger 可把 callback ID（用于匹配回调的编号）、release fence 和当前最大 acquired buffer（已被 consumer 取得的 buffer）数量写入 channel。应用侧平时做非阻塞 drain（持续读取到暂时无数据），没有空闲 slot 时再由 `BBQBufferQueueProducer::waitForBufferRelease()` 做可中断的阻塞读取。旧的 transaction listener（事务监听器）和 completion 信息仍参与释放与兜底。排查时我们要把这几条路径分别打点，只当成一次同步 Binder callback 会漏掉它们。

`SurfaceView`、Camera、codec 和自定义 native producer 可以有不同的进程连接关系。三类 fence 的方向仍相同，但 producer、consumer 与 IPC 跨进程的位置，我们要从对应 BufferQueue 和 layer 确认。Camera 还会有 HAL 输出的 acquire/release fence；display present fence 代替不了相机帧的处理完成点。

### 6. SurfaceFlinger 与 HWC 的 fence

SurfaceFlinger 给 HWC 的 `setLayerBuffer` 和 `setClientTarget` 都可以携带 acquire fence。present 成功后，两类结果要分开看：

- `getReleaseFences()` 返回需要等待的图层释放依赖，保护的是同一图层上一张 buffer，每层每帧未必都有一个有效 fd；
- display present fence：本轮 display frame 的 present 完成条件。

`HWComposer.cpp` 有两条 present 路径：

1. `presentOrValidate()` 返回 state 1 时，present 已在快路径完成，代码直接保存 `outPresentFence` 并获取 release fences；
2. 普通路径在 validate/accept 后，由 `presentAndGetReleaseFences()` 调用 `present()`，再调用 `getReleaseFences()`。

`validateWasSkipped` 是 `HWComposer` 的内部状态。AIDL 路径对应的是 `PresentOrValidate::Result::Presented` 或 `Validated`。看 trace 时，先找 `HwcPresentOrValidateDisplay`，再查有没有走后续的 `present()`。快路径提交成功之后，present fence 可能还没 signal。

排查 CLIENT composition 时，我们先看谁在等哪块 buffer。RenderEngine 等的是输入图层的 acquire fence，HWC 等的是 client target 的 acquire fence。如果本帧由 RenderEngine 重新合成，后者对应 SurfaceFlinger 的 GPU 工作。trace 里同时出现应用 GPU、SurfaceFlinger GPU 和 display 的 fence 时，别把合成耗时也算到应用头上。

### 7. Fence merge 的语义

一个操作若依赖两项或更多异步工作，我们可以合并 fence。`Fence::merge(name, f1, f2)` 调用 `sync_merge()`；内核的 `sync_file` merge 会建立一个新文件对象，并通过 `dma_fence_unwrap_merge()` 组合输入 fence。

合并成功后，要等所有尚未完成的依赖结束。内核可以略过已完成项、去掉重复依赖，结果里的 fence 数量不一定等于输入数量。合并不会关闭原来的 fd。只有一条有效输入时，framework 会把它与自身合并；两条都无效或 `sync_merge()` 出错时都会返回 `NO_FENCE`。出错分支有错误日志，所有工作是否都成功，凭返回值还下不了结论。

是否需要合并，取决于下一步访问究竟依赖哪些工作。

<!-- gracker-diagram: ch02-08-fence-wrapper-merge -->
![Fence 包装完成依赖，merge 表达同时满足](../../assets/diagrams/ch02/ch02-08-fence-wrapper-merge.png)

图：android::Fence 管理 sync_file fd，内核文件再引用 dma_fence 或其组合；关闭 fd 只释放对应引用，不会替 BufferQueue 归还槽位。merge 新建合并结果，等待所有有效前置依赖，原输入仍独立有效且由调用方按约定管理。

- HWC layer release fence 本来就按 layer 生成；
- present fence 按 display 生成；
- 为了方便只保留一个 fd 而合并无关 fence，会扩大等待范围并掩盖慢依赖；
- 合并前记下各输入的名称、driver、timeline 和状态，避免合并后丢掉定位最慢依赖的线索。

### 8. EGL 与 Vulkan 怎样桥接 native fence

#### 8.1 EGL

HWUI 检查 `EGL_ANDROID_native_fence_sync` 和 `EGL_KHR_wait_sync`。两者都支持时，`EglManager::fenceWait()` 复制输入 fd，创建 `EGLSyncKHR`，再用 `eglWaitSyncKHR()` 把等待交给 GPU。缺少相应扩展时，调用线程会在 CPU 侧等。

导出时，`EglManager::createReleaseFence()` 优先创建 `EGL_SYNC_NATIVE_FENCE_ANDROID`，在 `glFlush()` 后用 `eglDupNativeFenceFDANDROID()` 取得 fd。若设备只支持普通 EGL fence sync，`SkiaOpenGLPipeline::flush()` 会在 CPU 侧调用 `eglClientWaitSyncKHR()`。等待成功、超时或失败，这条回退路径返回的 fd 都是 `-1`。排查时我们要看超时和错误日志，单凭 `-1` 判断不了同步是否成功。

#### 8.2 Vulkan

在 HWUI 的 Vulkan 后端，`VK_EXTERNAL_SEMAPHORE_HANDLE_TYPE_SYNC_FD_BIT` 用来桥接 native fence fd 和 binary semaphore（二值信号量）。正常路径有两个方向：

- 对仍需等待的 dequeue fence，先 `dup()`，再把副本临时导入 `VkSemaphore`，由 GPU 等待。复制、创建信号量或导入失败时，这条路径会回到 CPU 上等待原 fd；
- Skia flush 触发一个可导出的 binary `VkSemaphore`，随后用 `vkGetSemaphoreFdKHR()` 取出 sync fd，随 buffer 提交。

源码中的 `VkSemaphoreCreateInfo` 没有挂接 `VkSemaphoreTypeCreateInfo`，因此这条路径用的是 binary semaphore。变量 `VkDrawResult.presentFence` 最终传给 `presentCurrentBuffer()`；站在 BufferQueue consumer 侧看，它是新 buffer 的 acquire fence，与 HWC 的 display present fence 是两回事。

`SYNC_FD` 只支持临时导入，成功后由 Vulkan 接管 fd。提交下一次 semaphore wait 后，信号量恢复原有的永久同步状态。导出采用 copy transference 语义：对源信号量的效果等同于一次 wait，同一次 signal 导出一次就用掉了。导出的前提是没有队列在等这个信号量，相关的 signal 操作也必须已提交。

Vulkan 1.4.335 对这种导出要求使用 binary semaphore。这个限制只适用于 Vulkan 桥接，BufferQueue、SF 和 HWC 交接的是 native fence，不要求双方使用 Vulkan。Vulkan 1.2 的 timeline semaphore（时间线信号量）可在引擎内部用计数值表达多轮依赖，使用前仍要查询设备能力。

### 9. fd 所有权与错误处理

Fence fd 的所有权由每个 API 约定。这里的“所有权”指谁负责最终调用 `close()`。Android 官方 HAL 约定可以概括为：

- API 把 fd 提供给调用方时，接收方负责关闭；
- 调用方把 fd 传给会接管所有权的 API 后，不再自行关闭；
- 还需要继续使用时，先 `dup()`，再传副本。

看 `ANativeWindow` 就有一个具体例子。`dequeueBuffer()` 交回的有效 fd 由调用者负责。如果没等这条 fence 就取消绘制，要把它传给 `cancelBuffer()`，这样下次取到这块 buffer 的人仍能等到上一次访问结束。`queueBuffer()` 和 `cancelBuffer()` 都会接管传入的 fd，调用者此后既不使用也不关闭它。

`VulkanManager` 则把复制出的 fd 交给 Vulkan。导入成功，Vulkan 接管副本；导入失败，这段代码会自己关闭副本。

Fence fd 泄漏会占用进程的 fd 表项、延长 fence 引用寿命，它与 GraphicBuffer 泄漏是两类问题。BufferQueue 是否把 slot 放回空闲集合取决于 consumer release 协议；GraphicBuffer 的 backing storage 是否回收取决于 handle、Mapper、设备 attachment 与 buffer 引用。两类问题可以同时出现，也可以互不相关。

error fence 我们要按错误处理，静默跳过会出问题。`sync_file_info.status` 小于 0 表示 error；`Fence::getSignalTime()` 会返回 invalid（无有效时间）。驱动 hang recovery 可能强制结束 fence 并附带错误，所以等待结束之后，还要确认 GPU 输出内容是否有效。

### 10. Perfetto：先确定谁在等哪条 fence

Fence wait 是因果链的观察点，它本身只是一次等待。我们先确定是哪个线程或设备在等、等的是哪条 fence、保护的是哪块 buffer，再看 signal 之前发生了什么。

| 现象 | 初步解释 | 需要补的证据 |
|---|---|---|
| SF/HWC 等 layer acquire fence | producer 写入未到完成点 | 应用 submit（提交）、GPU Render Stages（GPU 阶段轨道）、buffer ID |
| App `dequeueBuffer()` 变长 | 可能在等 slot、分配或更新映射；先定位等待栈 | queue depth（队列深度）、分配事件、release callback、取到 fd 后的等待位置 |
| present fence 晚 | display present 链路晚 | HWC validate/present、display mode、FrameTimeline（系统帧时间线） |
| CPU 上 `sync_wait` 很长 | 调用线程被同步阻塞 | 调用栈、是否可改为 GPU-side wait（由 GPU 等待）、driver forward progress（驱动是否持续推进） |
| fence 已 signal 但帧仍晚 | 同步完成后还有调度、latch（锁存新帧）、composition（合成）或 present 延迟 | sched（线程调度）、SF snapshot（SurfaceFlinger 状态快照）、HWC 与 display |
| fence 长期 pending 且 driver 无进展 | GPU/display hang（挂起）或依赖环 | driver error、reset（复位）、IOMMU fault（设备地址映射故障）、内核日志 |

标准窗口里，若 `BufferTX` 的上升沿落在 App 的 `queueBuffer()` 区间内，先按图层和帧号确认是不是同一笔提交。本地 BLAST 可以在回调里直接 `apply()`，两段时间可能重叠，相加时要先把重叠部分分开。

#### 10.1 可用的 trace 事件

内核的 `include/trace/events/dma_fence.h` 定义了 emit、init、destroy、enable_signal、signaled、wait_start 和 wait_end 等 tracepoint。下面是 Perfetto 的数据源配置片段。把它加入已有的 trace 配置，在允许采集这些事件的设备上使用。

```text
data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "dma_fence/dma_fence_emit"
      ftrace_events: "dma_fence/dma_fence_signaled"
      ftrace_events: "dma_fence/dma_fence_wait_start"
      ftrace_events: "dma_fence/dma_fence_wait_end"
      atrace_categories: "gfx"
      atrace_categories: "view"
    }
  }
}
```

设备上我们要先检查 tracefs 中的 `available_events`。厂商内核可能裁剪事件，user build 也可能限制访问。缺少 dma_fence 事件时，可以结合 `gfx` atrace、`FenceMonitor`、BufferQueue/BufferTX、FrameTimeline、GPU Render Stages、HWC slice（时间片段）与内核日志相互印证。

#### 10.2 四步归因

1. 锁定 Surface ID、buffer ID、slot 和 frame number。
2. 标出 queue、transaction、latch、validate/present、release callback 与下一次 dequeue。
3. 找出长 wait 对应的驱动、时间线、上下文、序列号和信号时刻。
4. 回到 signal 方之前的 CPU 调度、GPU queue（命令队列）、HWC、display 或 error 事件。

等了多久只是线索。把发信号的时刻与线程重新得到 CPU 的时刻分开，才能区分依赖本身晚结束和等待线程晚恢复执行。

### 11. `sw_sync` 的适用范围

内核的 `drivers/dma-buf/sw_sync.c` 提供软件 timeline，主要用于测试、selftest（内核自测试）与受控软件路径。普通应用不该用可任意 signal 的 fence 去冒充 GPU/HWC 完成；设备节点权限和 SELinux 通常也会阻止这类访问。

我们写测试代码使用 `sw_sync` 时，仍需保证依赖图会向前推进。由用户空间任意决定 signal 的 fence 进入内核资源回收或设备依赖后，容易形成内核看不清完整因果关系的死锁。

### 12. 源码入口

下表左边是要查的目标，右边是对应的源码位置，我们按目标去找。

| 目标 | 源码 |
|---|---|
| 用户空间 Fence 的 wait/merge/signal time | `frameworks/native/libs/ui/Fence.cpp` |
| BufferQueue producer acquire fence | `frameworks/native/libs/gui/BufferQueueProducer.cpp` |
| consumer release fence 回传 | `frameworks/native/libs/gui/BufferQueueConsumer.cpp` |
| BLAST transaction、release callback 与 channel | `frameworks/native/libs/gui/BLASTBufferQueue.cpp`、`BufferReleaseChannel.cpp` |
| HWC present/release fence | `frameworks/native/services/surfaceflinger/DisplayHardware/HWComposer.cpp` |
| HWUI EGL bridge | `frameworks/base/libs/hwui/renderthread/EglManager.cpp` |
| HWUI Vulkan binary semaphore bridge | `frameworks/base/libs/hwui/renderthread/VulkanManager.cpp` |
| 内核 fence 约定 | `drivers/dma-buf/dma-fence.c`、`include/linux/dma-fence.h` |
| sync_file UAPI | `drivers/dma-buf/sync_file.c`、`include/uapi/linux/sync_file.h` |
| fence tracepoints | `include/trace/events/dma_fence.h` |

### 版本差异

#### Android 7 / API 24

`android-7.0.0_r1` 的 HWC2 已区分输入 acquire fence 与上一张 buffer 的 release fence。这个版本的 `presentDisplay()` 输出参数还叫 `outRetireFence`：对物理显示，它标记上一帧合成结果不再需要的时刻。

#### Android 8–11

到 `android-8.1.0_r81`，`presentDisplay()` 已使用 `outPresentFence`。物理显示上，它标记当前帧开始显示或开始传入面板内存的 VSync；虚拟显示上，它标记输出可读。该版本的 `libsync` 还同时兼容旧 Android sync ioctl 与较新的 sync_file UAPI。

#### Android 12 / API 31

BLAST 与 FrameTimeline 成为现代应用窗口诊断基线。应用 RenderThread 的 queue 先进入进程内 BLAST consumer，再通过 buffer transaction 到 SurfaceFlinger；fence 方向未改变，我们只是多了一层观察点。

#### Android 13–16

Composer HAL 向 Stable AIDL 演进。EGL 和 Vulkan 仍可用 sync fd 与显示栈交接；Vulkan 内部的 timeline semaphore 不改变这个接口。

#### Android 17 / API 37

`android-17.0.0_r1` 的 BufferQueue、BLAST release callback、SurfaceFlinger `presentOrValidate` 快路径、HWUI GL/Vulkan fence 桥接仍遵循 acquire、release、present 三类方向。`android17-6.18-2026-06_r6` 继续以 dma-fence、sync_file 与对应 tracepoint 提供内核同步基础。16 KB page size 与 fence signal latency（发出信号的延迟）之间，Android 17 没有给出通用性能保证，两者的关系我们要按设备测量。

### 常见误区

#### `queueBuffer()` 的 fence 一定叫 release fence

从 Producer 看，它可能叫 render-done fence。到了 Consumer 一侧，它承担 acquire 依赖。看源码还要分清传输字段 `fence` 和接收它的局部变量 `acquireFence`。

#### `dequeueBuffer()` 返回的是 acquire fence

先看上一轮做了什么。正常消费后复用同一块 buffer，拿到的通常是 Consumer 的 release fence；取消入队、重新分配或复用共享 slot 时，来源和有效性可能不同。

#### Present fence 等于屏幕每个像素完成发光

它是 HWC/display 协议的完成点。面板扫描与光学响应仍需专用测量。

#### Fence signal 后 buffer 一定释放

signal 表示这项工作已经结束，成功与否还要看状态。slot 状态、GraphicBuffer 引用、Mapper handle、HWC/GPU cache 与应用对象仍会影响 buffer 生命周期。

#### Timeline semaphore 能直接导出 Android sync fd

`SYNC_FD` 桥接用的是 binary semaphore；Timeline semaphore 可用于 Vulkan 内部计数同步，替换不了 native fence fd。

#### Fence wait 很长就是 Fence 框架的问题

Fence 让等待过程变得可见。GPU 工作慢、HWC 持有、display 迟到、queue 深度、调度延迟与 driver hang 都可能让它变长；根因位于 signal 方或依赖关系时，我们要去改 signal 方，wait 本身不动。

## 参考资料

- Android 17 AOSP：
  - [`BufferQueueCore.cpp`：容量计算](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueCore.cpp#260)
  - [`IGraphicBufferProducer.h`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferProducer.h)
  - [`BufferSlot.h`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/BufferSlot.h)
  - [`BufferQueueProducer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp)
  - [`BufferQueueConsumer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp)
  - [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)
  - [`BufferReleaseChannel.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferReleaseChannel.cpp)
  - [`Surface.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/Surface.cpp)
  - [`Layer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.cpp)
  - [`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)
  - [`RequestedLayerState.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/RequestedLayerState.cpp)
  - [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)
  - [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)
  - [`TransactionHandler.cpp`：未就绪事务的选择](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/TransactionHandler.cpp#124)
  - [`IAllocator.aidl`：新旧分配接口](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/allocator/aidl/android/hardware/graphics/allocator/IAllocator.aidl#35)
  - [`libnativewindow.map.txt`：公开接口与系统接口](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativewindow/libnativewindow.map.txt#5)
  - [`EglManager.cpp`：EGL 等待与导出](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/EglManager.cpp#689)，回退等待见 `SkiaOpenGLPipeline.cpp` 的 `flush()`。
  - [`VulkanManager.cpp`：导入与导出同步 fd](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/VulkanManager.cpp#593)
- HWC2 历史接口：[Android 7 的 `outRetireFence`](https://android.googlesource.com/platform/hardware/libhardware/+/android-7.0.0_r1/include/hardware/hwcomposer2.h#1345)、[Android 8.1 的 `outPresentFence`](https://android.googlesource.com/platform/hardware/libhardware/+/android-8.1.0_r81/include/hardware/hwcomposer2.h#1381)。
- Kernel `android17-6.18-2026-06_r6`：
  - [`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)
  - [`dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)
  - [`dma-buf.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)
- 官方文档：
  - [Graphics architecture](https://source.android.com/docs/core/graphics/architecture)
  - [Unsignaled buffer latching](https://source.android.com/docs/core/graphics/unsignaled-buffer-latch)
  - [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- 交叉阅读：§2.1、§2.3、§2.4、§2.9、§7.1。

- [Reduce graphics memory consumption](https://source.android.com/docs/core/graphics/reduce-consumption)
- [Transition from ION to DMA-BUF Heaps](https://source.android.com/docs/core/architecture/kernel/dma-buf-heaps)
- [AHardwareBuffer NDK reference](https://developer.android.com/ndk/reference/group/a-hardware-buffer)
- [HardwareBuffer API reference](https://developer.android.com/reference/android/hardware/HardwareBuffer)
- [Support 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)
- [Perfetto memory profiling：DMA-BUF ftrace event](https://perfetto.dev/docs/quickstart/heap-profiling)
- [Linux DMA-BUF documentation](https://docs.kernel.org/6.18/driver-api/dma-buf.html)

- [Android synchronization framework](https://source.android.com/docs/core/graphics/sync)
- [Vulkan 1.4.335 synchronization specification](https://github.com/KhronosGroup/Vulkan-Docs/blob/v1.4.335/chapters/synchronization.adoc)
