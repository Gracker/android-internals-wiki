---
title: MainThread、RenderThread 与 Hardware Layer
chapter: '2.4'
status: finalized
section: '2.4'
applicable_versions: Android 5.0 (API 21) - Android 17 (API 37)
last_verified: '2026-12-30'
last_verified_against: AOSP android-17.0.0_r1 frameworks/base HWUI/View/animation/ADPF, frameworks/native BufferQueue/BLAST/SurfaceFlinger, Perfetto and public SDK; Compose UI 1.11.4 graphicsLayer; android17-6.18-2026-06_r6 scheduler and dma-buf; historical tags only for version evolution
confidence: medium
last_idle_audit_at: '2026-11-13T14:41:54+08:00'
last_rework_at: '2026-12-17T13:43:03+08:00'
last_deep_review_at: '2026-12-17T16:49:06+08:00'
last_body_apply_at: '2026-12-30T15:18:50+08:00'
last_source_verified_at: '2026-12-30'
verification_scope_note: >-
  Android 17 source checks cover View recording and animation drivers, DrawFrameTask wakeups,
  image pinning and Bitmap uploads, GL/Vulkan submission, slot reuse, unsignaled latching,
  FrameTimeline and GPU_DURATION, hint session accounting and headroom availability,
  Hardware Layer promotion, allocation, damage, debug overlays, TextureView and PixelCopy.
  Compose UI 1.11.4 and kernel checks are scoped to the cited code. SQL tested on synthetic
  traces only; no device benchmarks, vendor driver validation or full historical survey.
  Macrobenchmark and offset examples use the cited Android Developers guidance and the
  2026-12-28 androidx-main snapshots of Metric.kt, FrameTimingQuery.kt and Offset.kt, not a
  release tag. The Android 5.0 animation comparison is limited to android-5.0.0_r1.
sources:
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/RenderThread.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/ReliableSurface.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/VulkanManager.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/VulkanSurface.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/CanvasContext.h
- type: aosp
  path: platform/frameworks/base/libs/hwui/TreeInfo.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/pipeline/skia/SkiaDisplayList.cpp
- type: aosp
  path: platform/external/skia/include/gpu/ganesh/GrDirectContext.h
- type: aosp
  path: platform/frameworks/base/libs/hwui/FrameInfo.cpp
- type: aosp
  path: platform/frameworks/base/core/java/android/view/FrameMetrics.java
- type: aosp
  path: platform/frameworks/base/core/java/android/view/Choreographer.java
- type: aosp
  path: platform/frameworks/native/libs/gui/Surface.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/Properties.h
- type: aosp
  path: platform/frameworks/base/graphics/java/android/view/PixelCopy.java
- type: aosp
  path: platform/prebuilts/sdk/current/public/data/api-versions.xml
- type: aosp
  path: platform/external/perfetto/src/trace_processor/importers/proto/frame_timeline_event_parser.cc
- type: aosp
  path: platform/frameworks/base/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/CanvasContext.cpp
- type: obsidian
  path: Cubox/结合源码和Perfetto分析Android渲染机制-2024-12-13.md
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/DrawFrameTask.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/RenderProxy.cpp
- type: aosp
  path: platform/frameworks/base/core/java/android/view/ThreadedRenderer.java
- type: aosp
  path: platform/frameworks/base/graphics/java/android/graphics/HardwareRenderer.java
- type: aosp
  path: platform/frameworks/base/libs/hwui/jni/android_graphics_HardwareRenderer.cpp
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/HintSessionWrapper.cpp
- type: aosp
  path: platform/frameworks/base/core/java/android/view/View.java
- type: aosp
  path: platform/frameworks/base/graphics/java/android/graphics/Bitmap.java
- type: aosp
  path: platform/frameworks/base/graphics/java/android/graphics/BaseCanvas.java
  ref: android-17.0.0_r1
  note: drawBitmap, throwIfCannotDraw and throwIfHwBitmapInSwMode
- type: aosp
  path: platform/frameworks/native/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  path: platform/frameworks/native/libs/gui/BufferQueueProducer.cpp
- type: aosp
  path: platform/frameworks/native/libs/gui/BufferQueueConsumer.cpp
- type: aosp
  path: platform/frameworks/native/libs/gui/include/gui/IGraphicBufferProducer.h
- type: aosp
  path: platform/frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: platform/frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: platform/frameworks/native/services/surfaceflinger/FrontEnd/RequestedLayerState.cpp
- type: aosp
  path: platform/frameworks/native/services/surfaceflinger/FrontEnd/TransactionHandler.cpp
- type: aosp
  path: platform/frameworks/base/core/java/android/os/health/SystemHealthManager.java
- type: aosp
  path: platform/frameworks/base/libs/hwui/pipeline/skia/RenderNodeDrawable.cpp
- type: aosp
  path: platform/packages/apps/Settings/src/com/android/settings/development/HardwareLayersUpdatesPreferenceController.java
- type: kernel
  path: kernel/common/drivers/dma-buf/sync_file.c
  ref: android17-6.18-2026-06_r6
- type: aosp
  path: platform/external/perfetto/docs/data-sources/frametimeline.md
- type: kernel
  path: kernel/common/kernel/sched/core.c
  ref: android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/kernel/sched/fair.c
  ref: android17-6.18-2026-06_r6
- type: obsidian
  path: Writer/rendering_pipelines/S01_rendering_types_overview.md
- type: obsidian
  path: Writer/rendering_pipelines/S02_aosp_standard_type.md
- type: blog
  path: https://www.androidperformance.com/2019/07/27/Android-Hardware-Layer/ (高爷原创)
- type: official
  path: developer.android.com/reference/android/view/View#setLayerType(int,%20android.graphics.Paint)
- type: official
  path: developer.android.com/topic/performance/hardware-accel
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/core/java/android/view/View.java (buildLayer/buildDrawingCache)'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/graphics/java/android/graphics/RenderNode.java (setUseCompositingLayer/getUseCompositingLayer)'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/core/java/android/view/ViewPropertyAnimator.java (withLayer)'
- type: aosp
  path: platform/frameworks/base/core/java/android/animation/ValueAnimator.java
- type: aosp
  path: platform/frameworks/base/core/java/android/animation/AnimationHandler.java
- type: aosp
  path: platform/frameworks/base/core/java/android/view/RenderNodeAnimator.java
- type: aosp
  path: platform/frameworks/base/graphics/java/android/graphics/animation/RenderNodeAnimator.java
- type: aosp
  path: platform/frameworks/base/graphics/java/android/graphics/drawable/RippleForeground.java
- type: aosp
  path: platform/frameworks/base/core/java/android/view/ViewPropertyAnimator.java
  ref: android-5.0.0_r1
  note: mRTBackend is checked but never assigned in this tag
- type: aosp
  path: platform/frameworks/base/core/java/android/view/ViewPropertyAnimatorRT.java
  ref: android-5.0.0_r1
  note: internal backend implementation; its presence does not imply use by View.animate()
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/libs/hwui/RenderProperties.h (promotedToLayer/effectiveLayerType/fitsOnLayer)'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/libs/hwui/RenderNode.cpp (prepareLayer/pushLayerUpdate)'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/libs/hwui/renderthread/CanvasContext.cpp (buildLayer)'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/libs/hwui/LayerUpdateQueue.cpp'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/libs/hwui/pipeline/skia/SkiaPipeline.cpp'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/libs/hwui/pipeline/skia/SkiaGpuPipeline.cpp'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/libs/hwui/Properties.cpp'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/core/java/android/view/TextureView.java'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/graphics/java/android/graphics/TextureLayer.java'
- type: aosp
  path: 'AOSP android-17.0.0_r1: frameworks/base/libs/hwui/DeferredLayerUpdater.cpp'
- type: kernel
  path: kernel/common/drivers/dma-buf/dma-buf.c
  ref: android17-6.18-2026-06_r6
  note: boundary reference; a View layer is not guaranteed to be an exported dma-buf
- type: official
  path: https://developer.android.com/develop/ui/compose/graphics/draw/modifiers
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui/1.11.4/ui-1.11.4-sources.jar
- type: obsidian
  path: Writer/rendering_pipelines/S04_textureview_type.md
- type: obsidian
  path: Writer/rendering_pipelines/S07_software_offscreen_type.md
- type: obsidian
  path: DeepResearch/2026-12-28-Compose迁移与性能回归-深度调研.md
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: official
  path: https://developer.android.com/codelabs/jetpack-compose-performance
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/bestpractices
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/tracing
- type: official
  path: https://github.com/androidx/androidx/blob/androidx-main/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Metric.kt
  note: 2026-12-28 snapshot, lines 181–205 and 226–249
- type: official
  path: https://github.com/androidx/androidx/blob/androidx-main/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/perfetto/FrameTimingQuery.kt
  note: 2026-12-28 snapshot, lines 25–78, 100–107, 120–137 and 150–247
- type: official
  path: https://github.com/androidx/androidx/blob/androidx-main/compose/foundation/foundation-layout/src/commonMain/kotlin/androidx/compose/foundation/layout/Offset.kt
  note: 2026-12-28 snapshot, lines 110–113 and 258–268
tags:
  - renderthread
  - mainthread
  - displaylist
  - rendernode
  - syncframestate
  - hwui
  - 渲染流水线
  - GPU绘制
related_chapters:
- '2.3'
- '2.9'
- '2.8'
- '3.1'
- '7.1'
- '22.1'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part1-fundamentals/ch02-rendering/05-main-render-thread.md
- src/part1-fundamentals/ch02-rendering/07-hardware-layer.md
---

# MainThread、RenderThread 与 Hardware Layer

一帧画面从 View 树到上屏，中间要经过好几个执行者：主线程负责视图状态、布局和 DisplayList 录制，RenderThread 负责 HWUI（Android 的硬件加速 UI 渲染器）渲染与 GPU 提交。排查卡顿时，我们要分清的就是每个阶段做了什么、把工作交给了谁。Hardware Layer 可以复用离屏结果，但也会增加显存、更新和合成成本。
> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

## 主线程、RenderThread 与 GPU 提交

### 标准硬件加速窗口路径

在普通硬件加速窗口里，应用进程内的 HWUI 直接渲染时，一帧沿这条路径走：

`Choreographer → ViewRootImpl → ThreadedRenderer → HWUI RenderThread → Surface / BLASTBufferQueue → SurfaceFlinger`

这里的 MainThread 指持有目标 `ViewRootImpl` 的 UI 线程：多数 Activity 窗口使用进程主线程，`ViewRootImpl` 也允许绑定其他具有 Looper 的线程。

RenderThread 是应用进程里共享的 HWUI 渲染线程。`CanvasContext::create()` 在 `useIpcCanvas` 为真时会另选 `SkiaIpcPipeline`。这条分支、软件 Canvas、`SurfaceView` 自建 Producer 和游戏引擎直接使用 EGL/Vulkan 都不在这里讨论的本地 HWUI 路径内。

后文会反复用到几个名字，我们先在这里过一遍。RenderNode 保存一个渲染节点的属性和绘制记录，它里面的 DisplayList 是可回放的绘制命令列表，由 RecordingCanvas 录制出来。CanvasContext 则管理一条窗口渲染上下文。buffer 与 transaction 的协调靠另外两个概念：BLAST 把窗口 buffer 和 SurfaceControl transaction（对 Layer 属性或 buffer 的一组更新）的更新打包协调。fence 则标记异步读写何时完成。

标准路径的线程分工见下图：

```mermaid
flowchart LR
    V["VSync-app / Choreographer"] --> U["UI 线程<br/>measure / layout / Record DisplayList"]
    U --> S["syncAndDrawFrame&#40;&#41;<br/>UI 等待 DrawFrameTask"]
    S --> P["RenderThread<br/>syncFrameState / prepareTree"]
    P --> D["CanvasContext::draw&#40;&#41;<br/>HWUI / Skia 后端"]
    D --> B["Surface / BLASTBufferQueue<br/>queueBuffer + Producer completion fence"]
    D --> G["GPU 异步执行"]
    B --> F["SurfaceFlinger<br/>检查 transaction / latch"]
    F --> C["合成与显示<br/>读取 buffer 内容"]
    G -. "acquire fence 约束读取" .-> C
    C --> H["HWC / Display"]
    P -. "满足提前解锁条件" .-> U
```

从 RenderThread 指回 UI 线程的虚线表示可以提前唤醒 UI。同步时若没能把可变图像固定在 GPU 缓存里，RenderThread 会等到 draw 或 skip（跳过绘制）处理完再通知 UI。另一条虚线表示 GPU 写入完成的信号。窗口 buffer 成功入队后，仍要分别确认 SurfaceFlinger 有没有 latch（选中并取得 buffer）以及何时显示。

### 四类执行者各自负责什么

我们把四个执行者的主职责，和只看单个阶段时看不出来的结论，放在下面这张表里：

| 执行者 | Android 17 主职责 | 不宜由该阶段单独推断的结论 |
|:---|:---|:---|
| UI 线程 | 输入与动画回调、measure、layout、把 View 绘制操作记录到 RenderNode、调用 `syncAndDrawFrame()` | `onDraw()` 返回不代表像素已经生成 |
| RenderThread | 同步 RenderNode 状态、准备渲染树和资源、驱动 HWUI/Skia 后端、获取并提交窗口 buffer | RenderThread 的 CPU slice 结束不代表 GPU 已完成 |
| GPU | 执行图形命令，写入目标 buffer | GPU 完成不代表 SurfaceFlinger 已 latch 或 display 已呈现 |
| SurfaceFlinger / HWC | 接收 layer buffer 与 transaction、latch、合成、提交显示 | present fence 描述显示管线进度，不能代表光子已到达人眼 |

RenderThread 还在画当前帧时，UI 线程可能已经在处理后续消息和下一帧工作。要画出 UI 刚提交的变化，RenderThread 得先同步这些变化。只推进已有的原生动画时，它也可以使用已经同步过的渲染树。

### MainThread：从 View 树得到 RenderNode DisplayList

#### Measure 与 Layout

UI 线程拿到这一帧后，`ViewRootImpl.performTraversals()` 根据本帧状态决定是否执行 measure 和 layout：

- measure 自顶向下传播 `MeasureSpec`，再自底向上返回测量结果；
- layout 确定 View 的位置和尺寸；
- 是否重复执行，取决于布局请求、尺寸变化、窗口属性、Insets（系统栏、输入法占位）等条件。

层级更深，遍历工作通常越多；measure 次数和层数之间，倒没有“每多一层必然翻倍”的固定关系。我们要结合 Trace 与代码确认的，是自定义 `onMeasure()`、多轮 `requestLayout()`、权重测量和父子约束反复变化这几种情况。

#### 硬件加速路径中的绘制以记录为主

`View.updateDisplayListIfDirty()` 是框架内部方法，标有 `@hide`。View 没有 attach 或没有 `ThreadedRenderer` 时，它直接返回现有的 `RenderNode`。下面只摘出可以录制 DisplayList、且未设置软件层时的主要分支，省略滚动、overlay（额外叠加内容）等处理。软件层会先尝试生成 Bitmap 缓存，拿到缓存后再把 `drawBitmap()` 录进 DisplayList。

```java
// frameworks/base/core/java/android/view/View.java
// AOSP android-17.0.0_r1，结构摘录
public RenderNode updateDisplayListIfDirty() {
    final RenderNode renderNode = mRenderNode;
    if ((mPrivateFlags & PFLAG_DRAWING_CACHE_VALID) == 0
            || !renderNode.hasDisplayList()
            || (mRecreateDisplayList)) {
        if (renderNode.hasDisplayList() && !mRecreateDisplayList) {
            mPrivateFlags |= PFLAG_DRAWN | PFLAG_DRAWING_CACHE_VALID;
            mPrivateFlags &= ~PFLAG_DIRTY_MASK;
            dispatchGetDisplayList();
            return renderNode;
        }

        mRecreateDisplayList = true;
        final RecordingCanvas canvas =
                renderNode.beginRecording(getWidth(), getHeight());
        try {
            if ((mPrivateFlags & PFLAG_SKIP_DRAW) == PFLAG_SKIP_DRAW) {
                dispatchDraw(canvas);
            } else {
                draw(canvas);
            }
        } finally {
            renderNode.endRecording();
            setDisplayListProperties(renderNode);
        }
    } else {
        mPrivateFlags |= PFLAG_DRAWN | PFLAG_DRAWING_CACHE_VALID;
        mPrivateFlags &= ~PFLAG_DIRTY_MASK;
    }
    return renderNode;
}
```

`Canvas.drawRect()`、`drawText()`、`drawBitmap()` 在 `RecordingCanvas` 上主要记录操作，后续才由 HWUI/Skia 生成窗口像素。父节点已有 DisplayList 且无需重建时，即使缓存标记失效，也可以通过 `dispatchGetDisplayList()` 让子节点按需更新，跳过父节点自身的重录。

判断是否重录，要看 `invalidate()` 的来源、内容和尺寸变化、layer 类型以及 View 自身的绘制实现。单看 `requestLayout()` 或位置变化都判定不了。只改 translation（位移）、scale（缩放）、rotation（旋转）或 alpha（透明度），通常可以复用原有记录。举个例外：`View.setAlpha()` 调用子类的 `onSetAlpha()`，如果返回 `true`，就会让父缓存失效并调用 `invalidate(true)`，不走直接更新 RenderNode 透明度的分支。

#### 根 RenderNode 与帧信息

`ThreadedRenderer.updateRootDisplayList()` 先更新 View 树。只有 `mRootNodeNeedsUpdate` 为真或根节点没有 DisplayList 时，才重新录制窗口根节点，把对 View 树 RenderNode 的引用录进根 DisplayList。所以 Trace 里出现 `Record View#draw()` 时，根节点有没有重录还要另找依据。随后 `ThreadedRenderer.draw()` 取得 `FrameInfo`（本帧各阶段时间戳与 VSync 信息），调用 `syncAndDrawFrame(frameInfo)`。

从 Java 进入 native HWUI（HWUI 的 C++ 实现）时，`HardwareRenderer.syncAndDrawFrame(FrameInfo)` 是隐藏入口。框架内部调用关系如下：

```text
ViewRootImpl.performDraw()
  → ThreadedRenderer.draw(...)
    → updateRootDisplayList(...)
    → getUpdatedFrameInfo()
    → HardwareRenderer.syncAndDrawFrame(frameInfo)
      → nSyncAndDrawFrame(...) [JNI: android_view_ThreadedRenderer_syncAndDrawFrame]
        → RenderProxy::syncAndDrawFrame()
          → DrawFrameTask::drawFrame()
```

调用链走到 `DrawFrameTask::drawFrame()`，UI 线程会在这里等一次。这里我们要分清等待的对象：HWUI 在两条线程之间同步的是 RenderNode 树、属性、资源引用和本帧状态，DisplayList 并不整棵复制到 RenderThread。

### SyncFrameState：UI 线程究竟等到什么时候

#### `postAndWait()` 是当前帧交接点

UI 线程从 `syncAndDrawFrame()` 进去之后到底在等什么，我们要从 `DrawFrameTask` 的投递方式看起：它把任务投进 RenderThread 的 WorkQueue（顺序执行的渲染任务队列），UI 线程再在条件变量上等：

```cpp
// frameworks/base/libs/hwui/renderthread/DrawFrameTask.cpp
// AOSP android-17.0.0_r1，省略无关分支
int DrawFrameTask::drawFrame() {
    mSyncResult = SyncResult::OK;
    mSyncQueued = systemTime(SYSTEM_TIME_MONOTONIC);
    postAndWait();
    return mSyncResult;
}

void DrawFrameTask::postAndWait() {
    AutoMutex _lock(mLock);
    mRenderThread->queue().post([this]() { run(); });
    mSignal.wait(mLock);
}
```

`postAndWait` 这段时间从投递前算到 UI 线程返回。这期间可能要等 RenderThread 拿到 CPU、处理前面的任务或同步本帧，晚解锁时还可能包括绘制。即使 RenderThread 已发出信号，UI 线程也得重新拿到 CPU 和锁才能返回。看 Perfetto 时，把 UI 的唤醒点、唤醒后等 CPU 的区间和 RenderThread 的 `DrawFrames` 对齐，别把整段都算成 GPU 耗时。

#### `syncFrameState()` 做了什么

RenderThread 在 `DrawFrameTask::run()` 里创建 `TreeInfo`，用它保存渲染树遍历所需的状态和结果。UI 提交的帧使用 `MODE_FULL`，随后进入 `syncFrameState(info)`：

1. 把 VSync、intended VSync、VSync ID、frame deadline 和 frame interval 交给 RenderThread 的 `TimeLord`，由这个内部对象维护帧时序状态。
2. 调用 `CanvasContext::makeCurrent()`。已停止的上下文直接返回失败。SkiaGL 通过 EGL 切换或复用当前上下文；SkiaVulkan 按需重建窗口 Surface，再检查上下文是否就绪。
3. 解除上次固定的图像，应用延迟的 layer 更新。
4. 调用 `CanvasContext::prepareTree()`，把 UI 侧变化同步进 RenderThread 使用的 RenderNode 树，并准备动画和资源。
5. 根据输出目标、停止状态、本次 VSync 是否已绘制、是否有可绘内容等设置 skip reason（跳过绘制的原因）。
6. 汇总 `UIRedrawRequired`（需要 UI 重新绘制）、`FrameDropped`（本帧被放弃）等同步结果。

`CanvasContext::prepareTree()` 导入 UI 侧的 `FrameInfo`，标记 `SyncStart`，推进动画并遍历渲染树。一个窗口如果有多个根节点，只有本次提交的目标根节点按 `MODE_FULL` 同步属性和 DisplayList，其余根节点按 `MODE_RT_ONLY` 遍历。遍历结束后，HWUI 会释放没有用到的预建 layer。

这里有个容易看错的调用：普通窗口没有其他跳帧原因时，`prepareTree()` 会调用 `mNativeSurface->reserveNext()`，返回值不为 `OK` 时会标记 `NoBuffer`。

但在 `android-17.0.0_r1` 的设备端实现 `ReliableSurface.cpp` 里，HWUI 把 `DISABLE_BUFFER_PREFETCH` 定为 `true`。`reserveNext()` 直接返回 `OK`，不会执行后面的 `ANativeWindow_dequeueBuffer()`，也就不会从这里触发 `NoBuffer`。我们要查 buffer 反压，就得去找后端实际取 buffer 的位置。

#### UI 解锁存在早、晚两条路径

`syncFrameState()` 的返回值决定何时通知 UI，`skippedFrameReason` 决定是否调用 `draw()`。两个判断相互独立：

```cpp
// frameworks/base/libs/hwui/renderthread/DrawFrameTask.cpp
// AOSP android-17.0.0_r1，结构摘录
TreeInfo info(TreeInfo::MODE_FULL, *mContext);
const bool canUnblockUiThread = syncFrameState(info);
const bool canDrawThisFrame = !info.out.skippedFrameReason.has_value();

if (canUnblockUiThread) {
    unblockUiThread();
}

if (canDrawThisFrame) {
    context->draw(...);
} else {
    // 同步阶段可能已产生纹理上传或删除工作。
    if (GrDirectContext* grContext = mRenderThread->getGrContext()) {
        grContext->flushAndSubmit();
    }
    context->waitOnFences();
}

if (CC_UNLIKELY(frameCompleteCallback)) {
    std::invoke(frameCompleteCallback);
}
if (!canUnblockUiThread) {
    unblockUiThread();
}
```

`syncFrameState()` 返回 `info.prepareTextures`。值为 `true` 时，RenderThread 在 draw 或 skip 之前通知 UI；为 `false` 时，要等相应分支处理完，如果有 `frameCompleteCallback`，还要等它返回。前一种情况允许 UI 与绘制并行，具体何时跑起来我们还得看调度。

这里常说的“SyncFrameState 栅栏”是 UI 线程在条件变量上等待 RenderThread 的通知，没有固定时长。Linux 的 `sync_file` 把图形同步 fence 暴露为文件描述符，和这里的条件变量是两种对象。

<!-- gracker-diagram: ch02-04-ui-unblock-branches -->
![UI 等待结束点由 prepareTextures 分支决定](../../assets/diagrams/ch02/ch02-04-ui-unblock-branches.png)

图：UI 在 postAndWait 等待 DrawFrameTask 的解锁点。prepareTextures 为 true 时可在 draw 前解锁；为 false 时推迟到 draw/skip 处理之后。两者都没有把 GPU 执行完成作为这一条件变量的直接含义。

### RenderThread：准备、绘制与 buffer 提交

#### RenderThread 是进程级共享线程

UI 线程交出去之后，轮到 RenderThread 干活。`RenderThread::getInstance()` 在应用进程内返回单例，一个进程里的多个 HWUI `CanvasContext` 共用这一个 RenderThread。线程初始化时设置显示优先级、绑定 Looper、创建线程局部渲染资源，然后循环处理 WorkQueue 与帧回调。

RenderThread 驱动 HWUI/Skia 选中的后端，并持有相关渲染上下文。Skia 是 Android 使用的二维图形引擎，后端决定它通过 OpenGL ES 还是 Vulkan 等图形 API 提交工作。我们把 RenderThread 的活概括成“逐条把 DisplayList 翻译成一条 GLES/Vulkan 命令”，会漏掉 Skia 的录制、资源准备、批处理与后端差异。

#### `CanvasContext::draw()` 的主线

我们下面摘出 `CanvasContext::draw()` 通过跳帧检查后的主路径。只有渲染目标存在且 VSync ID 有效时，才向后端设置本帧的 FrameTimeline 信息。

```cpp
// frameworks/base/libs/hwui/renderthread/CanvasContext.cpp
// AOSP android-17.0.0_r1，结构摘录
void CanvasContext::draw(bool solelyTextureViewUpdates) {
    SkRect dirty;
    mDamageAccumulator.finish(&dirty);

    Frame frame = getFrame();
    SkRect windowDirty = computeDirtyRect(frame, &dirty);

    IRenderPipeline::DrawResult drawResult = mRenderPipeline->draw(
            frame, windowDirty, dirty, mLightGeometry,
            &mLayerUpdateQueue, mContentDrawBounds, mOpaque,
            mLightInfo, mRenderNodes, &profiler(),
            mBufferParams, profilerLock());

    waitOnFences();
    if (mRenderPipeline->hasRenderTarget() &&
            mCurrentFrameInfo->get(FrameInfoIndex::FrameTimelineVsyncId)
                    != UiFrameInfoBuilder::INVALID_VSYNC_ID) {
        ANativeWindowFrameTimelineInfo ftl = { /* 本帧 timing 数据 */ };
        mRenderPipeline->setFrameTimelineInfo(ftl);
    }

    bool requireSwap = false;
    bool didSwap = mRenderPipeline->swapBuffers(
            frame, drawResult, windowDirty,
            mCurrentFrameInfo, &requireSwap);
}
```

`getFrame()` 从后端取得目标 frame。以普通 Vulkan 窗口为例，`SkiaVulkanPipeline::getFrame()` 经 `VulkanManager::dequeueNextBuffer()` 进入 `VulkanSurface::dequeueNativeBuffer()`，这里才会向 NativeWindow（图形 Producer 操作 Surface 的原生接口）取 buffer。SkiaGL 的入口是 `EglManager::beginFrame()`，要沿 EGL 路径找实际的 dequeue。

窗口这一帧变了多少，和手里这块 buffer 要补画多少，可能差得很远。`computeDirtyRect()` 保存窗口的 `windowDirty`，再根据 buffer age 调整绘制区域 `dirty`。尺寸和 Surface 没变时，age 为 1 可以沿用上一帧内容；大于 1 时要合并中间几帧的损伤。历史不足或 age 为 0 时就得整帧重画。

这里还有一个容易混淆的同名概念：`CanvasContext::waitOnFences()` 等待的是 `mFrameFences` 中的 `std::future<void>`。这些 future 是异步任务的完成凭据，由 HWUI 的共享工作线程池 `CommonPool::async()` 创建，用来保证相关任务在本帧结束前完成。方法名里虽有 `Fences`，等待对象却是 std::future，跟 `sync_file` 图形 fence、“等待 SurfaceFlinger release fence”都对不上号。GraphicBuffer 的 Producer/Consumer fence 由 NativeWindow、BufferQueue、BLAST 和 SurfaceFlinger 路径携带，排查时按来源区分。

<!-- gracker-diagram: ch02-04-waits-three-objects -->
![同名等待要先辨认被等待的对象](../../assets/diagrams/ch02/ch02-04-waits-three-objects.png)

图：三类等待的参与者和完成含义不同。CanvasContext::waitOnFences 在此等待 CommonPool future；buffer 的 acquire/release fence 则保护异步图形读写与复用。方法名里的 Fence 或 Sync 只是命名，等的是 SF、GPU 还是线程池任务，要按被等待的对象来分辨。

#### `queueBuffer()` 表示 Producer 已提交

走到 `swapBuffers()`，窗口有没有新 buffer 仍要往下看。普通 Vulkan 窗口用 `drawResult.success` 判断要不要交换；SkiaGL 的条件是 `drawResult.success || mEglManager.damageRequiresSwap()`。`CanvasContext::draw()` 会核对 `requireSwap`、`didSwap` 和窗口错误。比如 dequeue 失败后，`ReliableSurface` 可能给后端一块临时 buffer，交回这块 buffer 时拦截器直接返回 `OK`，不会把它送进窗口队列。

我们要跟到 `BufferQueueProducer::queueBuffer()` 成功入队，才能这样解读普通窗口的这次提交：

- Producer 已把 slot（BufferQueue 里可复用的编号位置）从 `DEQUEUED` 推向 `QUEUED`；
- Consumer 能取得 buffer 元数据；
- Consumer 使用内容前仍需遵守输入 fence；
- SurfaceFlinger 是否在目标周期 latch、怎样合成、何时 present，需要继续看下游事件。

`queueBuffer()` 随 buffer 传递的 fence 描述 Producer 写入的完成状态。Android 11 之后的普通窗口通常经过应用进程内的 BLAST Consumer，由它把 `BufferItem`（一次入队的 buffer 及其元数据）组织进 `SurfaceControl.Transaction`。一次成功入队之后，GPU 是否已完成、SurfaceFlinger 是否已 latch、compose 和 present，都要分别往下确认。

### Fence：先按“谁等待谁”来命名

Trace 里看到 SurfaceFlinger 已经 latch 时，App 的 GPU 工作未必已经结束。我们先看同一块 buffer 上的两条读写依赖：

| 谁要访问 buffer | fence 从哪里来 | 什么时候可以访问 |
|:---|:---|:---|
| Consumer 读新内容 | Producer 随 `queueBuffer()` 提交的 input fence，到 Consumer 侧叫 acquire fence | Producer 写完才可以读。BLAST 可以先取得 `BufferItem`，把 fence 随 buffer 交给 SurfaceFlinger |
| Producer 覆盖旧内容 | Consumer 归还 slot 时交回的 release fence，复用原 buffer 时由 `dequeueBuffer()` 返回 | Consumer 读完才可以写。拿到 slot 时，这条 fence 可能还没发出信号 |

在 `AutoSingleLayer` 模式下，SurfaceFlinger 可以在 acquire fence 发信号前选中 buffer。`shouldLatchUnsignaled()` 要求事务只更新一个 Layer、是这批事务中的第一笔，且当前没有使用 early VSync 配置。`isSimpleBufferUpdate()` 还要确认是简单的 buffer 更新，比如同时改变位置或 alpha 就不符合条件。即使提前选中，实际读取像素时仍得满足 acquire fence 的依赖。

Perfetto 里如果出现 `fence unsignaled try allowLatchUnsignaled`，说明这笔事务进入了候选范围。`TransactionHandler::applyUnsignaledBufferTransaction()` 最后还会检查：如果已经选了其他事务，就不会再取这笔。要判断它何时显示，继续查对应的 DisplayFrame 和 present fence，别把这条候选记录当成 latch 或 present 的时间。

#### buffer 数量由哪些配置决定

`CanvasContext.cpp` 里有一个文件内静态函数 `setBufferCount()`：它查询 `NATIVE_WINDOW_MIN_UNDEQUEUED_BUFFERS`，再设置 `min_undequeued_buffers + 2`；`CanvasContext::setupPipelineSurface()` 只在 NativeSurface 尚未设置额外 buffer 时调用它。

这个值很容易被读成“每个 Surface 固定三块 buffer”，但设备、Surface 和时刻不同时，块数未必都是三块。要判断 Producer 能否继续 dequeue、拿到 slot 后能否立即写入，我们还要看这些条件：

- max dequeued 与 max acquired 配置；
- async / non-blocking（异步/不等待）模式；
- slot 当前处于 `FREE`、`DEQUEUED`、`QUEUED` 还是 `ACQUIRED`；
- release fence 是否已经 signal（变为完成状态）；
- BLAST 是否还有 pending release（尚未处理完的 buffer 释放回调）；
- Surface 生命周期、尺寸变化与重新分配。

`dequeueBuffer` 很长，先查 Producer 是否在等可用 slot，或需要按新尺寸、格式等重新分配 buffer。再把 BLAST 的释放回调和 SurfaceFlinger 的 latch 对齐，看反压从哪一帧开始。

拿到 slot 后还要看返回的 fence。以 Vulkan 为例，`VulkanManager::dequeueNextBuffer()` 可以把尚未完成的依赖导入信号量，交给 GPU 等待；复制文件描述符、创建或导入信号量失败时，才可能在这里退回 `sync_wait()`。所以即使 dequeue 很快，GPU 也可能仍要等这条依赖才能写这块 buffer。

### Bitmap 资源准备：首帧开销该怎样判断

#### 普通 Bitmap 可能需要上传

首帧开销的问题，我们最先遇到的往往是 Bitmap：硬件加速 Canvas 绘制 Bitmap 时，HWUI/Skia 要先让图形后端读得到它的像素。尚未准备好的图片、发生修改的 mutable Bitmap（允许修改像素）、被缓存淘汰后的资源，都可能带来纹理创建或上传工作。这些工作可能出现在 RenderThread 的同步阶段，也可能出现在绘制阶段，具体 slice 名由版本、后端和 trace 配置决定。

给图片尺寸套一个固定的上传毫秒数没有意义：上传成本受像素格式、尺寸、内存布局、缓存状态、GPU、总线、后端和系统负载共同影响。可靠的做法是在目标设备上，把同一帧的资源 slice、RenderThread 时间、GPU 工作和 FrameTimeline 对齐了看。

#### `Bitmap.prepareToDraw()`

`Bitmap.prepareToDraw()` 从 API 4 就有。Android 7.0（API 24）起，普通 Bitmap 尚未上传时，调用它可以让 RenderThread 异步准备上传。图片解码后，先做完绘制前的像素修改，快显示时再调用。不提前准备，通常到第一次绘制才会触发上传。上传后又改了像素，再画时还得重新上传。`SkiaGpuPipeline::prepareToDraw()` 要求有可用的图形上下文，并跳过硬件 Bitmap。

它降低的是“首次可见帧才遇到上传”的概率。图片解码、内存分配、导入和其余 GPU 准备工作是否完成，我们仍要各自确认。调用时机过早，还会增加纹理驻留时间和缓存压力。

#### `Bitmap.Config.HARDWARE`

Android 8.0 引入了 `Bitmap.Config.HARDWARE`。官方文档说明，这种 Bitmap 不可变，像素只存储在图形内存（graphic memory）中，适合只需绘制的场景。相比普通 mutable Bitmap，它可以减少因像素改动引起的重复上传。GraphicBuffer 导入、资源绑定、同步和内存占用的成本仍在，软件 Canvas 的访问也仍受限制。

选择 HARDWARE Bitmap 前，我们先确认后续是否需要读写像素、软件绘制、序列化或兼容旧 API。把它当成“零上传、零首帧成本”的开关，只会带来新的误判。

#### `prepareTextures` 与 UI 解锁的关系

`TreeInfo::prepareTextures` 是 HWUI 内部状态。`MODE_FULL` 下它初始为 `true`。遍历 DisplayList 时，`SkiaDisplayList::prepareListAndChildren()` 通过 `pinImages()` 尝试把可变图像固定在 GPU 缓存里，避免复制像素。一旦固定失败，就把这个值改为 `false`，解除已有的固定，并在本次遍历中停止继续尝试。

`DrawFrameTask` 的注释提到了纹理缓存不足。再看 `SkiaGpuPipeline::pinImages()`，它在没有可用的 `GrDirectContext` 时直接返回 `false`，调用 `PinAsTexture()` 失败时也返回 `false`。所以晚解锁之后，缓存是否已满还要另找依据。我们要追到具体原因，可以在这两个返回点分别记录结果，再对齐同一帧的 `syncFrameState`、上传和 draw 或 skip 区间。

### Deferred GPU Commands（延迟提交的 GPU 命令）与 flush 边界

DisplayList 里的操作有先后顺序。只要绘制结果不变，HWUI/Skia 可以合并批次、缓存资源或推迟提交，但重排仍受裁剪、混合、保存与恢复等操作约束。

在 Android 17 使用的 Skia Ganesh 后端，`GrDirectContext::flush()` 把待处理的绘制转成后端工作。GL 会把命令交给驱动，但这一步不调用 `glFlush()`；Vulkan 则把命令录进命令缓冲区。要保证工作提交给 GPU，还要调用 `submit()`。`flushAndSubmit()` 依次执行这两步，默认用 `GrSyncCpu::kNo`，不要求 CPU 等 GPU 执行完。显式传 `GrSyncCpu::kYes` 才要求等已提交的工作完成。

即使这一帧没画窗口，HWUI 在有 `GrDirectContext` 时仍可能提交已有工作：

- 同步阶段决定跳帧时，`DrawFrameTask` 不调用 `draw()`，直接 `flushAndSubmit()`，以免已经排队的纹理上传或删除工作滞留。
- 进入 `CanvasContext::draw()` 后，绘制被禁用，或脏区为空、允许跳过空帧且 Surface 无需重绘时，也会调用 `flushAndSubmit()`。这样上传才能继续，Skia 随后可以释放 staging buffer（暂存上传数据的缓冲区）。这条路径会在取 frame 和交换 buffer 前返回。

我们在 Perfetto 里看到的 flush 切片名随 Skia 后端、系统版本和 atrace 配置变化。看到 flush，窗口有没有提交新 buffer 还要往后看；CPU 侧的时长也只是 CPU 这一段，GPU 执行时长要另对照 GPU 队列、fence 和 FrameTimeline。

### RenderThread Animations：哪些动画能离开 UI traversal

同样是改 `translationX`，每帧的新值由谁算？Android 17 的 HWUI 可以在 RenderThread 上继续推进已交给它的原生动画，不用 UI 线程逐帧提交。但从 alpha、translation、scale、rotation 这些属性名看不出动画跑在哪条线程，得追到创建动画和更新属性的代码。

在 `android-17.0.0_r1`，`ViewPropertyAnimator.startAnimation()` 直接创建 `ValueAnimator`。`AnimationHandler` 通过 Choreographer 的帧回调推进动画，`onAnimationUpdate()` 再更新 View/RenderNode 属性并触发失效。普通窗口中，这些工作仍在目标 View 的 UI 线程上执行。

比如下面这段动画，即使没设置 update listener，Android 17 也在 UI 线程上更新位移和透明度：

```java
view.animate()
        .translationX(100f)
        .alpha(0.5f)
        .setDuration(300)
        .start();
```

内容不变时，这类属性动画通常可以复用 DisplayList，使用 Hardware Layer 时还可能复用已栅格化的内容。`withLayer()` 负责建立临时层、恢复原来的层类型，不改变动画的驱动线程。

`android-5.0.0_r1` 里确实有 `ViewPropertyAnimatorRT`，但 [ViewPropertyAnimator.startAnimation()](https://android.googlesource.com/platform/frameworks/base/+/android-5.0.0_r1/core/java/android/view/ViewPropertyAnimator.java#862) 只有在 `mRTBackend` 非空时才会调用它。这个版本的 `ViewPropertyAnimator` 声明了该字段，却没有给它赋值，所以普通 `View.animate()` 仍会执行 `ValueAnimator.ofFloat()`。

框架内部仍有 RT 动画入口。例如 `RippleForeground` 的硬件路径创建 `RenderNodeAnimator`，再通过 `RecordingCanvas` 设置目标并启动。Android 17 的 `android.view.RenderNodeAnimator` 及其 `android.graphics.animation` 基类都标有 `@hide`，属于平台内部接口，普通 App 可用的公开 SDK 方案里没有它们。

`RenderThread` 用 `AChoreographer` 的 VSync callback 驱动自己的帧回调。`CanvasContext::prepareTree()` 检测到仍有动画时，会检查全局与当前上下文的 RT 动画开关。需要 UI redraw（重新执行 UI 绘制记录）时，要回到 UI 路径，否则可继续注册 RenderThread frame callback。VSync 到达后，`CanvasContext::doFrame()` 调用 `prepareAndDraw(nullptr)`，后者用 `TreeInfo::MODE_RT_ONLY` 准备树并绘制。`RenderProxy::drawRenderNode()` 同步调用的也是同一个 `prepareAndDraw(node)` 入口。

我们检查动画线程归属与缓存收益时，把下面几项分开看：

- 动画创建入口与推进回调：是 UI 侧 `ValueAnimator`，还是框架内部注册的原生动画；
- 属性能否由 RenderNode 表示，以及内容不变时能否复用 DisplayList 或 layer；
- 动画是否修改布局尺寸、位置关系或 View 内容，是否要求重新构建 DisplayList；
- 是否有 update listener 每帧回到 UI 改状态，或调用 `requestLayout()`、修改文本；
- RT 动画开关、`requiresUiRedraw`、surface 和渲染上下文是否允许继续绘制。

Perfetto 中可把 UI 的 animation 回调、traversal 与 RT 的 `prepareAndDraw`、帧标识对齐，确认各自承担了哪些工作。RT 动画仍受 GPU、BufferQueue 和 SurfaceFlinger 的帧 deadline 约束。

### ADPF：性能提示与频率的关系

Trace 里有 ADPF（Android Dynamic Performance Framework）的性能提示，CPU 就提频了吗？要回答这个问题，先分清 HWUI 上报的工作时长和 CPU 实际运行的时间。

AOSP Android 14 已经用 `HintSessionWrapper` 上报工作时长。看 Android 17 的实现，先分清会话里的两个值：

- **目标时长**：`CanvasContext::draw()` 传入 `WorkloadTarget`。`HintSessionWrapper` 按 `Properties::targetCpuTimePercentage` 缩放，只有结果在有效范围内且不同于上次的值，才更新目标。
- **实际工作时长**：`didDraw` 为真时，HWUI 从 `FrameStartTime` 到统计点的时间里扣除本帧记入的 dequeue 时长和 `mIdleDuration`，再扣除同步延迟与上次记入的 dequeue 时长中较小的一个。结果交给 `reportActualWorkDuration()`。会话初始化失败或时长超出有效范围，就不会上报。

对照 Trace 时，别把看到的每段 `dequeueBuffer` 都减掉。普通窗口里，dequeue 如果早于本帧的 `SyncStart` 开始，HWUI 就把本帧的 `DequeueBufferDuration` 记为零。`mIdleDuration` 则由 RenderThread 的 `doFrame()` 根据当前时间和帧时间计算，跟 CPU 的 idle 状态无关。

提示只给调度和电源策略提供参考。温控、功耗、并发负载和设备策略都会影响结果。我们要核对线程在哪个 CPU 上运行、对应的频率和空闲状态，再看 GPU 工作和这一帧是否按时完成。

Android 16（API 36）起，我们还可以在 `SystemHealthManager` 实例上调用 `getCpuHeadroom(null)` 和 `getGpuHeadroom(null)`，用默认参数查询 CPU 和 GPU 的估算余量。设备不支持相应查询时会抛出 `UnsupportedOperationException`；暂时取不到数据时可能返回 `Float.NaN`，别把它当成余量为零。

查询涉及同步 Binder 调用，首次调用或更改参数后可能更慢。`getCpuHeadroomMinIntervalMillis()` 和 `getGpuHeadroomMinIntervalMillis()` 分别给出最小查询间隔，查得更勤可能拿到缓存结果。不要在 UI 线程或 RenderThread 上发起查询或等结果；判断某次提示有没有生效，我们看一段时间内的多次读数。

### Perfetto：沿同一个 VSync ID 找证据

在 App 内，我们用 VSync ID 对齐 UI 和 RenderThread。追到 SurfaceFlinger 时，改看 FrameTimeline 的连线：一次显示合成可能包含多个应用、多个窗口的帧，它们的编号和 DisplayFrame 的编号未必相同。

#### 第一步：从 FrameTimeline 选择问题帧

Android 12（API 31）起，我们可以用 FrameTimeline 对照 App `SurfaceFrame` 和系统 `DisplayFrame` 的 expected/actual 时间线。先选 App 的 actual 切片，记下进程、`surface_frame_token`、layer 名和 jank type（系统给出的卡顿分类）。同一进程可能同时更新多个 Surface，token 相同还得靠 layer 名区分。该版本的 Perfetto 文档把 `SurfaceView` 列为不支持的情况，这里只看普通窗口。

未丢弃的窗口 buffer 帧如果有对应的 expected 切片，就比较两条切片的结束时间。Android 17 的 `SurfaceFrame::setAcquireFenceTime()` 取实际入队时刻和 acquire fence 信号时间中较晚的一个；传入 `SIGNAL_TIME_PENDING` 时用入队时刻。丢弃帧的 actual 切片则结束在丢弃时刻。别拿这个时刻算 App 完成绘制花了多久。

如果只有 actual，先查预测是否过期。Android 17 的 `SurfaceFrame::trace()` 在预测过期时会跳过 expected，连 actual 的起点也是从结束时间往前推算的。这种切片的长度是从结束时刻往前推出来的，要查 UI 线程何时开始执行，我们直接看 `Choreographer#doFrame`。

App actual 的结束时间和上屏时间是两回事。高刷新率、可变刷新率和调度 offset（相对目标 VSync 的时间偏移）都会影响帧预算，所以每一帧的截止时间要跟着它自己的帧预算走，16.67 ms 只是其中一种情况。

#### 第二步：检查 UI 线程

UI 侧我们通常关注这些 slice：

- `Choreographer#doFrame <vsyncId>`；
- `input`、`animation`、`insets_animation`、`traversal`、`commit`；
- `traversal` 回调范围，以及实际存在的 `measure`、`layout`、`draw-VRI[...]` 等区间；
- `Record View#draw()` 或相关 DisplayList 记录 slice；
- `syncAndDrawFrame()` 内的 `postAndWait`，以及 UI 线程被唤醒后等 CPU 的时间。

slice 名可能因 `user`（量产）/`userdebug`（保留更多调试能力） build、trace category（采集类别）和厂商插桩而不同。颜色只代表 UI 展示规则，根因要另找依据。

#### 第三步：检查 RenderThread

UI 线程看完，我们再到同一 VSync ID 附近的 RenderThread 上查看：

- UI 提交的 `DrawFrames <vsyncId>`；RT 自己推进动画时还可以找 `prepareAndDraw <vsyncId>`；
- `syncFrameState` 及其中的渲染树准备工作，`prepareTree()` 不一定有独立切片；
- 资源上传、layer 更新和 `Frame skipped: <原因>` 瞬时事件；
- 后端实际执行的 `dequeueBuffer` 及其前后的线程状态；
- 后端绘制、swap 和 `queueBuffer`；
- RenderThread 是否 runnable（已经可运行）却长时间拿不到 CPU。

UI 线程上看到的只是等待，`syncFrameState` 的工作本身运行在 RenderThread。把两条 track 叠在一起，我们才能分清“本帧同步慢”和“RenderThread 前方还有旧工作”。

#### 第四步：继续追 buffer、GPU 与显示

从 App actual 切片沿 flow 连线找到对应的 DisplayFrame。查 `actual_frame_timeline_slice` 时，拿 App 行里的 `display_frame_token` 去匹配 SurfaceFlinger 的 DisplayFrame 行。同一次合成里，多个 App 行可能共用这个值。不要拿 `surface_frame_token` 去匹配显示帧。没有对应连线时，先检查丢帧状态和采集数据，再核对这些事件：

- App 进程的 BufferQueue slot 状态，以及 BLAST 的 `acquireNextBufferLocked`、`releaseBuffer`；
- SurfaceFlinger 收到 transaction 的时间、就绪检查和 latch；
- Producer 写入完成的 acquire fence，以及保护后续复用的 release fence；
- GPU 队列、完成时间和设备提供的忙碌率等硬件计数器；
- SurfaceFlinger 合成、HWC present 和 FrameTimeline DisplayFrame。

例如，`queueBuffer()` 按时返回，SurfaceFlinger 也已 latch，但 acquire fence 很晚才发信号。这时我们还得回头查 App 的 GPU 队列和它等待的依赖；latch 到 present 这整段时间里，等 acquire fence 的部分和 SurfaceFlinger 自己的工作要分开算。

#### 一条可移植性较高的 SQL 起点

这条 SQL 筛选进程主线程和名为 `RenderThread` 的线程上超过 1 ms 的候选切片，阈值可以按场景调整。若目标 `ViewRootImpl` 绑在其他线程上，把 `t.tid = p.pid` 换成 `t.tid = 目标线程号`，执行前填入 Trace 里的数字。

```sql
SELECT
  p.name AS process_name,
  t.name AS thread_name,
  s.name AS slice_name,
  s.ts / 1e6 AS ts_ms,
  s.dur / 1e6 AS dur_ms
FROM slice s
JOIN thread_track tt ON s.track_id = tt.id
JOIN thread t ON tt.utid = t.utid
LEFT JOIN process p ON t.upid = p.upid
WHERE (t.tid = p.pid OR t.name = 'RenderThread')
  AND s.dur > 1000000
  AND (
    s.name GLOB 'Choreographer#doFrame*'
    OR s.name GLOB 'DrawFrame*'
    OR s.name GLOB 'prepareAndDraw*'
    OR s.name = 'postAndWait'
    OR s.name GLOB '*syncAndDrawFrame*'
    OR s.name GLOB '*syncFrameState*'
    OR s.name GLOB '*dequeueBuffer*'
    OR s.name GLOB '*queueBuffer*'
  )
ORDER BY s.ts;
```

`s.dur` 是切片起止之间的时间，包含线程睡眠和等 CPU 的时间。我们筛出长切片后，还要看调度轨道、GPU 工作、fence 和 FrameTimeline。

#### 从 Macrobenchmark 的帧耗时回到 Trace

列表从 Views 迁到 Compose，滚到同一行时截图一样，滚动也一样流畅吗？用同一台真机，给两个版本都配好接近发布版、可分析（`profileable`）且不可调试的构建。保持编译模式、列表数据和滑动路径一致，再比较 `FrameTimingMetric` 给出的帧耗时分布。[来源: Compose 性能实战课](https://developer.android.com/codelabs/jetpack-compose-performance)

我们把首次进入页面和连续滚动分开测。比如只测滚动，可以把 `startupMode` 设为 `null`，在 `setupBlock` 打开列表并等它就绪，在 `measureBlock` 里滑动。这样测不到打开页面的成本。别把这套准备步骤原样搬到 `StartupMode.COLD`：它会在两个代码块之间杀掉应用进程。要测首次进入，就把打开页面的操作放进测量段，并记清当时进程是否已经启动。Android 14 之前，Macrobenchmark 重置编译状态时需要重装 APK，上次准备的应用数据可能已经不在了。[来源: Macrobenchmark 的准备与测量步骤](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)

在 2026-12-28 的 `androidx-main` 源码快照里，`FrameTimingMetric` 用 `FrameTimingQuery` 配对切片、计算时间差，再把纳秒换成毫秒。核对项目结果时，要看实际依赖的 `benchmark-macro` 版本。[来源: Metric.kt:226–249](https://github.com/androidx/androidx/blob/androidx-main/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Metric.kt#L226-L249)

- `frameDurationCpuMs` 从进程主线程的 `Choreographer#doFrame` 开始，算到同一帧 RenderThread 上以 `DrawFrame` 开头的切片结束。比如主线程在 `postAndWait` 里等 RenderThread 处理完上一帧，这段等待也算在内。别把这个时间跨度当成两条线程的 `Running` 时间之和。[来源: FrameTimingQuery.kt:25–65、102](https://github.com/androidx/androidx/blob/androidx-main/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/perfetto/FrameTimingQuery.kt#L25-L102)
- `frameOverrunMs` 从 Android 12（API 31）起可用。查询取 App 的 actual 切片和 RenderThread 绘制切片中较晚的结束时刻，减去 expected 切片的结束时刻。正值表示超时，负值表示还有余量。源码注释解释了为什么要取较晚的一个：actual 切片有时会过早结束，直接用它的结束时刻算，会低估耗时。[来源: FrameTimingQuery.kt:77–78、104–107](https://github.com/androidx/androidx/blob/androidx-main/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/perfetto/FrameTimingQuery.kt#L77-L107)

数一遍 Trace 里的 `DrawFrames`，为什么和 `frameCount` 对不上？这个快照只统计配对成功的帧。前面 SQL 筛出的 `prepareAndDraw` 不匹配 `DrawFrame` 前缀。即使是 `DrawFrames`，也要看同一帧的其他切片是否齐全：

- API 31 起，先用 RenderThread 切片的帧 ID 找主线程的 `doFrame`。再从还没用过的 actual 切片里倒着找一条，要求它覆盖 `doFrame` 的中点，且起点早于 `doFrame` 开始后 50 微秒。最后用这条 actual 的帧 ID 找 expected。四条切片缺一条，这一帧就进不了样本。如果有 UI 和 RT 切片，整段 Trace 却缺少 actual 或 expected，查询会直接报错。
- API 31 之前，查询按时间配对，找包含 RenderThread 绘制起点的 `doFrame`，不要求有 FrameTimeline。[来源: FrameTimingQuery.kt:120–247](https://github.com/androidx/androidx/blob/androidx-main/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/perfetto/FrameTimingQuery.kt#L120-L247)

所以看 P95、P99 时，我们也要对照 `frameCount`。比如去掉一批耗时很短的无效刷新，慢帧占比就可能升高，分位值反而变大。[来源: 帧指标与分位数](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics) [来源: Metric.kt:194–202](https://github.com/androidx/androidx/blob/androidx-main/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Metric.kt#L194-L202)

即使 `frameOverrunMs` 的 P95、P99 从负变正，要归因到重组还得回到 Trace，因为计算式只用到了几个时间戳。我们选一帧确实超时的滚动样本，对齐 `doFrame`、`DrawFrames` 和调度轨道，看主线程是在执行组合、布局，还是在等 CPU 或 RenderThread。[来源: FrameTimingQuery.kt:100–107](https://github.com/androidx/androidx/blob/androidx-main/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/perfetto/FrameTimingQuery.kt#L100-L107)

要查哪次状态读写触发了重组，可以单独录一份重组追踪。按官方文档，设备需要 API 29 或以上版本，`runtime-tracing` 需要 1.13.0 或更高版本。重组追踪比普通组合追踪开销高，只用于调试。复测帧耗时前先关掉它。[来源: Compose 系统追踪文档](https://developer.android.com/develop/ui/compose/tooling/tracing)

### 六种常见 Trace 组合

下表按 trace 上先看到的现象排列，我们查表时重点看最后一列要排除的下游原因。

| Trace 组合 | 优先检查 | 仍需排除 |
|:---|:---|:---|
| UI `doFrame` 很长，RenderThread 很晚才接到本帧 | input、animation、measure、layout、DisplayList 记录、UI runnable delay | RenderThread 可能同时有旧帧积压 |
| UI 长时间停在 `postAndWait`，RT 同期执行 `syncFrameState` | 渲染树遍历、资源准备、layer 更新、可变图像固定 | 还要检查是否晚解锁和 UI 唤醒后的调度延迟 |
| UI 在等待，RT 仍处理前一帧 draw/swap | GPU queue、buffer slot、fence、旧帧 deadline | 后一帧同步工作本身可能很短 |
| RT CPU slice 不长，App actual 因 GPU completion 延后 | GPU workload（工作量）、overdraw（同一像素被重复绘制）、shader、纹理带宽、频率与温控 | SurfaceFlinger/HWC 也可能贡献 GPU 工作 |
| `dequeueBuffer` 很长 | FREE slot、max dequeued/acquired、BLAST pending release、重新分配 | 拿到 slot 后的 release fence 依赖要另查 |
| App `queueBuffer` 按时，DisplayFrame 仍迟到 | BLAST transaction、SF latch、composition、HWC/present | App 侧的 completion fence 也可能晚 signal |

#### 主线程过重：RenderThread 得到的时间窗口变窄

复杂布局、自定义绘制、同步 I/O、锁竞争或运行队列等待，都可能让 UI 线程错过提交时间。排查时我们先分清线程状态——运行、RUNNABLE、SLEEPING 还是 BLOCKED——再定位 Java/Kotlin/native 调用栈。一个很长的 `traversal` 回调区间还要继续拆成 measure、layout、record 和 `syncAndDrawFrame`，只按总时长优化 View 数量往往没抓到重点。

改动也要和 trace 上看到的问题对得上：

- measure/layout 慢：检查多轮测量、布局请求来源和约束变化；
- DisplayList 记录慢：检查自定义绘制循环、文本、Path、阴影和无效区域；
- runnable delay 长：检查 CPU 竞争、线程优先级、cgroup（Linux 资源控制组）与调度；
- 阻塞调用长：检查锁持有者、Binder、I/O 或同步任务。

#### RenderThread 同步或资源准备慢

大量 RenderNode 状态变化、layer 更新、首次资源准备和纹理缓存压力都可能拉长 `syncFrameState`。DisplayList 命令数量通常没有稳定的公开逐 View counter，我们先用 trace 找到重录和上传发生的帧，再通过局部埋点、逐步禁用一半页面区域或可复现实验缩小到具体 View。

hardware layer（把 View 内容缓存为可复用纹理的硬件层）适合内容稳定、又要反复做几何变换的区域；代价是纹理内存和更新成本，内容频繁变化时可能适得其反。优化前后应比较同场景的 record、upload、RT/GPU 和内存数据。

#### GPU 过载

连续高 overdraw、复杂 fragment shader（逐像素运行的着色器）、大面积模糊与阴影、高分辨率纹理和频繁离屏渲染都可能增加 GPU 工作。completion fence 晚到时，我们还得对照 GPU 队列、依赖和硬件计数器，分清排队、等待和执行，再用 App 与 SF 的 FrameTimeline 确认帧结果。

`FrameMetrics` 从 API 24 提供，`GPU_DURATION` 从 API 31 才有。Android 17 用 `GPU_COMPLETED` 减去 `COMMAND_SUBMISSION_COMPLETED`，单位为纳秒。`getMetric()` 返回 `-1` 表示数据不可用。

这两个时间戳怎么来的？`CanvasContext::draw()` 取后端报告的提交时间和 `SwapBuffers` 时间戳中较晚的一个，记为 `CommandSubmissionCompleted`。

如果 SurfaceFlinger 提前 latch，Surface 统计回调里拿到的可能还是一条 fence。`onSurfaceStatsAvailable()` 会等它发信号，再取信号时间。找到对应帧后，HWUI 把 acquire 完成时间和 `CommandSubmissionCompleted` 中较晚的一个记为 `GpuCompleted`。如果需要交换 buffer 却不接收这类回调，HWUI 会用 `FrameCompleted` 填入 `GpuCompleted`。所以这个差值和 GPU 忙于执行本帧命令的时长是两回事。这里等的 acquire fence 和前面 `waitOnFences()` 等的线程池任务也要分开看。

“GPU utilization（利用率）接近 100%”也要结合频率与采样周期解读：低频运行时的高利用率和满频饱和含义不同；某些 counter 还混合 App、SurfaceFlinger 和其他进程工作。优化时保持刷新率、分辨率、场景、温度和固件一致。

#### buffer 反压

Producer 提交过快、Consumer/SF 处理变慢、acquire fence 迟到、release 回调积压或队列上限变化，都可能让可用 slot 减少。`dequeueBuffer` 变短也可能是少了一次分配。要判断反压是否缓解，得核对等槽时间、队列深度和释放进度。

系统还有 buffer stuffing（Producer 持续提交，导致多个 buffer 排队等待）的检测与恢复逻辑。遇到 `Buffer stuffing recovery`、`swap chain stuffed`、`buffer stuffed` 或 `Negative offset` 等 slice 时，我们结合后续 queued count（排队数量）、dequeue wait 和 FrameTimeline，判断系统是在主动控制排队延迟，还是 CPU/GPU 吞吐不足。

### 多窗口：共享关系要按进程划分

我们把多窗口问题按进程分开看。同一进程的多个 HWUI 窗口共享 `RenderThread::getInstance()`，常常也使用同一主线程。但 UI 线程归属取决于各自 `ViewRootImpl` 的 Looper。RenderThread WorkQueue（顺序执行渲染任务的工作队列）是共享的，一个窗口的长同步、资源上传或 draw，可能把排在队列后方的另一个窗口一起推迟。

来自不同进程的分屏应用拥有各自的 UI 线程和 RenderThread，但系统 GPU、SurfaceFlinger、HWC、内存带宽和显示 deadline 仍是共用的，所以两边 App 都按时 `queueBuffer()`，仍可能在合成或显示阶段相互影响。

Dialog、PopupWindow、画中画、嵌入式 Surface 等场景还要确认是否创建独立 Window 或 Producer。减少 Window 数量有时能降低调度与 buffer 成本，但 UI 语义、无障碍、输入、层级和生命周期同样是设计约束，线程数量只是其中一个变量。

<!-- gracker-diagram: ch02-04-shared-renderthread -->
![同一进程的 HWUI 窗口共享 RenderThread](../../assets/diagrams/ch02/ch02-04-shared-renderthread.png)

图：同一应用进程内的多个 HWUI CanvasContext 共用 RenderThread 单例与工作队列，一个窗口的长任务可能推迟另一个窗口。其他进程有自己的 RenderThread，仍与前者共享 GPU、系统合成和内存带宽。

### Kernel 侧：调度延迟与图形 fence 分开看

kernel 侧的调度依据可从以下文件核对：

- `kernel/sched/core.c`：唤醒、调度核心与任务状态转换；
- `kernel/sched/fair.c`：普通任务的 fair 调度类及 EEVDF（Earliest Eligible Virtual Deadline First，优先选择已满足资格且虚拟截止时间最早的任务）运行队列逻辑。

UI 线程或 RenderThread 长时间处于 runnable 时，我们可结合 `sched_wakeup`、`sched_switch`、CPU 频率、idle、优先级和 cgroup 判断调度延迟。线程在睡眠（SLEEPING）或等待锁/fence 时，调整 scheduler（调度器）参数通常帮不上忙，瓶颈在上游依赖。

GPU 与 display fence 的等待点还涉及 `dma_fence`（内核表示异步硬件任务完成关系的对象）、`sync_file` 框架和厂商 GPU、DRM/display 驱动。AOSP framework 的 `syncAndDrawFrame()` 条件变量、CommonPool 的 `std::future` 与 GraphicBuffer acquire/release fence 属于不同层次。前两者是用户态任务协调。图形 fence 的信号来源和驱动路径要结合设备实现来看，已经超出 `kernel/sched` 两个文件的范围。详细 fence 生命周期见 [2.8 BufferQueue、Gralloc 与 Sync Fence](08-bufferqueue-gralloc-sync-fence.md)。

### 版本演进：历史变化与当前实现

我们把已核对的变化按版本列在下表，并给出每项变化对分析方法的影响。

| 版本 | 已核对的变化 | 对分析方法的影响 |
|:---|:---|:---|
| Android 5.0 / API 21 | 已有 HWUI RenderThread、`RenderNodeAnimator` 和 `ViewPropertyAnimatorRT` | UI 录制、RT 渲染。`android-5.0.0_r1` 的 `ViewPropertyAnimator` 没有初始化 `mRTBackend`，不能据此把 `View.animate()` 算作 RT 动画 |
| Android 7.0 / API 24 | FrameMetrics API；`Bitmap.prepareToDraw()` 文档说明从 N 起可触发 RenderThread 异步上传 | App 可观察更细帧耗时，也可提前准备即将绘制的 Bitmap |
| Android 8.0 / API 26 | `Bitmap.Config.HARDWARE` | 适合只绘制的不可变图片；仍要考虑导入、同步、内存与软件访问限制 |
| Android 11 / API 30 | `BLASTBufferQueue.cpp` 已进入 AOSP 主线 | 普通窗口的 buffer 与 SurfaceControl transaction 结合更紧，BufferQueue slot/fence 机制仍在 |
| Android 12 / API 31 | FrameTimeline 可用于系统级帧追踪；Performance Hint 公开 API | 可用 expected/actual timeline 对齐 App 与 DisplayFrame；hint 不能当成频率保证 |
| Android 14 / API 34 | 该版本 AOSP HWUI 已有 `HintSessionWrapper` 帧工作时长上报 | 分析 RT 时可检查 ADPF session，同时仍需频率与帧结果证据 |
| Android 16 / API 36 | CPU/GPU headroom API 扩展性能余量观察能力 | headroom 查询与 HWUI 每帧 hint session 要分别解释 |
| Android 17 / API 37 | 源码基线：`android-17.0.0_r1`；kernel 基线：`android17-6.18-2026-06_r6`；`ViewPropertyAnimator` 由 UI 侧 `ValueAnimator` 驱动 | 方法名、条件分支、BLAST buffer 状态和调度边界均按该版本复核；历史 `ViewPropertyAnimatorRT` 不代表当前 `View.animate()` 路径 |

版本表只收录能由对应源码或官方 API 文档支持的变化。当前源码里有一段逻辑，只能证明 Android 17 有这项实现；要说它是 Android 17 首次加入的，还得逐个历史 tag 追溯。

### 常见误解校正

下面每一条误解，我们都放回前文某个容易被读错的阶段来看：

#### “UI 的 `draw` 已经画出像素”

硬件加速 View 路径中的 `draw` 主要记录 DisplayList。后续 RenderThread、GPU、BufferQueue、SurfaceFlinger 和显示阶段仍未完成。

#### “`syncAndDrawFrame()` 长就是 GPU 慢”

先把 `postAndWait` 对齐到 RenderThread 上。前一帧 draw 或 swap 没结束，本帧任务就得排队；本帧同步、资源准备、晚解锁和 UI 被唤醒后的调度延迟也可能拉长这段时间。GPU 慢不慢要另看数据。

#### “同步结束后 UI 总会立刻返回”

`info.prepareTextures` 为 `true` 时可在 draw 前通知 UI。固定可变图像失败使它变成 `false` 时，通知推迟到 draw 或 skip 及可选的完成回调之后。

#### “`queueBuffer()` 返回就是一帧完成”

先确认 `BufferQueueProducer::queueBuffer()` 成功入队。仅凭函数返回时间，判断不了 Producer 的写入是否完成、BLAST 是否已取得 buffer，也判断不了 SurfaceFlinger 何时 latch、合成和显示。

#### “RenderThread 的 `waitOnFences()` 就是在等 SF release fence”

`CanvasContext::waitOnFences()` 处理 CommonPool 异步帧任务。GraphicBuffer release fence 来自 Producer/Consumer 路径；两者要按对象与调用栈区分。

#### “所有窗口都使用相同的 buffer 数量”

buffer 数由 NativeWindow 的最小不可 dequeue 数量和其他队列配置计算得出。能否继续 dequeue，要看 slot 状态、队列模式和上限；拿到 slot 后能否立即改写原来的 buffer，还要看 release fence。

### 源码锚点速查

要验证前文某条结论时，我们按下表回查对应的源码位置。

| 需要验证的结论 | Android 17 源码锚点 |
|:---|:---|
| View 何时重录/复用 DisplayList | `core/java/android/view/View.java`：`updateDisplayListIfDirty()` |
| 根 DisplayList 与 Java → native 入口 | `core/java/android/view/ThreadedRenderer.java`、`graphics/java/android/graphics/HardwareRenderer.java` |
| UI 线程怎样等待 RT | `libs/hwui/renderthread/DrawFrameTask.cpp`：`drawFrame()`、`postAndWait()` |
| 早/晚解锁条件 | `DrawFrameTask.cpp`：`syncFrameState()`；`TreeInfo.cpp`、`SkiaDisplayList.cpp`、`SkiaGpuPipeline.cpp`：`prepareTextures` 与 `pinImages()` |
| 渲染树准备与 buffer 获取 | `CanvasContext.cpp`：`prepareTree()`；`ReliableSurface.cpp`：`DISABLE_BUFFER_PREFETCH`；`SkiaVulkanPipeline.cpp`：`getFrame()` |
| HWUI 绘制、异步任务 fence、swap | `CanvasContext.cpp`：`draw()`、`waitOnFences()` |
| 进程级 RT 与 RT VSync callback | `libs/hwui/renderthread/RenderThread.cpp` |
| View 属性动画的驱动线程 | `core/java/android/view/ViewPropertyAnimator.java`：`startAnimation()`、`onAnimationUpdate()`；`core/java/android/animation/ValueAnimator.java`、`AnimationHandler.java` |
| 框架内部 RT 动画与隐藏接口边界 | `graphics/java/android/graphics/drawable/RippleForeground.java`、`graphics/java/android/graphics/animation/RenderNodeAnimator.java`、`core/java/android/view/RenderNodeAnimator.java` |
| BLAST transaction 与 release callback | `frameworks/native/libs/gui/BLASTBufferQueue.cpp` |
| Producer slot、queue/dequeue fence | `frameworks/native/libs/gui/BufferQueueProducer.cpp` |
| runnable delay 与公平调度 | kernel `kernel/sched/core.c`、`kernel/sched/fair.c` |

遇到厂商设备特有的 GPU、display 或 fence 行为，还要补充对应 kernel vendor driver、HAL 实现和设备 Trace——AOSP framework 解释不了所有硬件差异。

### 主线程与 RenderThread 的分工

MainThread 负责计算 View 层级并记录 RenderNode DisplayList。RenderThread 同步渲染树、准备资源、驱动 HWUI/Skia 后端并提交窗口 buffer。GPU、SurfaceFlinger 和 HWC 继续完成异步执行、latch、合成与显示。线程拆分让相邻帧可以重叠，两者之间的同步与反压也仍然存在。

分析卡顿时，我们按下面的顺序找数据：

1. 用 FrameTimeline 选定 VSync ID 和错过的 deadline；
2. 在 UI 线程拆分 input、animation、traversal、record 与 `syncAndDrawFrame()`；
3. 在 RenderThread 对齐 `syncFrameState`、资源准备、draw、dequeue 和 queue；
4. 结合 completion、acquire 和 release fence 检查 BLAST，再沿 flow 关联 SurfaceFlinger 的 DisplayFrame；
5. 用 GPU 与 scheduler 的数据区分执行过重、buffer 反压和 runnable delay。

按这个顺序走下来，UI 等待、RT CPU 工作、GPU 完成、buffer 提交和显示呈现各自花的时间就分开了，不会被压成一个“渲染耗时”。

## Hardware Layer 的录制、缓存与失效

DisplayList 可以复用绘制指令，不必先建 Hardware Layer。再加一层离屏缓存，能复用的是子树已经画好的像素。值不值，取决于内容稳定性、更新范围和显存压力。

### 区分三种“Layer”

“Hardware Layer”这个名字容易混淆，因为 Android 图形栈里至少有三种对象都叫 layer：

| 名称 | 所在范围 | 是否有独立 BufferQueue / SurfaceControl | SurfaceFlinger 能否单独看到 |
|:---|:---|:---|:---|
| View Hardware Layer / RenderNode compositing layer | 应用进程 HWUI 内部 | 否 | 否，它先被合成进 App Window buffer |
| `TextureLayer` / `TextureView` 输入层 | 应用进程，HWUI 消费外部 SurfaceTexture | 输入端有独立 BufferQueue，但最终采样进宿主窗口 | 通常只能看到最终宿主 App Window |
| SurfaceFlinger Layer | 系统合成层，来自 SurfaceControl | 通常携带独立 buffer/transaction 状态 | 是 |

我们先把本文反复出现的四个对象约定清楚。HWUI 是 Android 渲染 View 的硬件加速管线。`RenderNode` 保存一个 View 子树的绘制指令与合成属性。`DisplayList` 是其中可重放的绘制指令列表。layer surface 或 render target 是 GPU 接收绘制结果的目标图像。这里讨论第一种 Layer：HWUI 为某个 View/RenderNode 子树创建中间渲染结果，后续将它作为一个整体参与 App Window 绘制。这种 Layer 不会为 View 创建新的窗口，也不会给 HWC 增加一个可独立分配 overlay plane（显示控制器硬件叠加通道）的 Layer。

整体关系如下：

```mermaid
flowchart LR
    V["View 子树"] --> DL["RenderNode / DisplayList"]
    DL --> L["HWUI compositing layer<br/>离屏 SkSurface / render target"]
    L --> W["App Window render target"]
    W --> B["BLAST buffer transaction"]
    B --> S["SurfaceFlinger Layer"]
    S --> D["HWC / Display"]
```

Hardware Layer 的收益与代价都发生在 `DL → L → W` 这一段：先把 View 子树画到离屏目标，再把这个中间结果合成进窗口。SurfaceFlinger 只处理最终窗口 Layer，SF Layer 数量里看不出某个 View 是否使用了 Hardware Layer。

<!-- gracker-diagram: ch02-04-internal-layer-placement -->
![View Hardware Layer 先合成进宿主窗口](../../assets/diagrams/ch02/ch02-04-internal-layer-placement.png)

图：HWUI Hardware Layer 是 RenderNode 子树的离屏中间结果，随后采样进入 App Window buffer；交给 SurfaceFlinger 的通常仍是宿主窗口 Layer。给 View 建 Hardware Layer 不会自动产生独立 SurfaceControl、BufferQueue 或 HWC plane。

### 硬件加速与 Hardware Layer

硬件加速描述整个窗口的渲染管线：View 绘制调用记录进 RenderNode/DisplayList，HWUI 在 RenderThread 上通过 OpenGL 或 Vulkan 等图形后端生成窗口 buffer。

Hardware Layer 描述单个 RenderNode 的中间合成策略：先把该节点及其子树绘制到离屏 render target，再把结果作为一个整体画回窗口。后续只改变 translation、scale、rotation、alpha 这类 layer 属性时，系统可以复用已经栅格化为像素的内容。

两者组合出四种情况：

- 窗口开启硬件加速，View 保持 `LAYER_TYPE_NONE`：现代 App 的常规路径；
- 窗口开启硬件加速，View 使用 `LAYER_TYPE_HARDWARE`：显式要求中间 hardware layer；
- View 使用 `LAYER_TYPE_SOFTWARE`：该 View 走软件 Bitmap cache，再进入宿主绘制；
- 窗口没有硬件加速：普通 View 即使设了 `LAYER_TYPE_HARDWARE`，绘制行为也和 `LAYER_TYPE_SOFTWARE` 一样，不会在 RenderThread 上建硬件层。

`LAYER_TYPE_NONE` 只表示没有显式 View layer，它不会强制每帧 measure、layout 或重录 DisplayList。这些工作是否发生，我们仍要看布局请求、`invalidate()`、当前帧属性和 RenderNode dirty state（内容或属性已失效、等待更新的状态）。

设备端 `CanvasContext::create()` 根据 `Properties::getRenderPipelineType()` 选择 SkiaGL 或 SkiaVulkan，默认值由 `skiagl`/`skiavk` 配置决定。两条路径都继承 `SkiaGpuPipeline`，其 `createOrUpdateLayer()` 使用 `SkSurfaces::RenderTarget()` 创建 budgeted `SkSurface`。budgeted 的意思是该资源计入 Skia 的 GPU 资源缓存预算、由缓存策略管理，并不预先承诺一块固定内存。

所以“GPU 纹理缓存”概括的是设备端的常见效果。跟源码时，更准确的对象是“RenderNode 持有的 layer surface / GPU render target”。它没有独立的 BufferQueue、GraphicBuffer 或 SurfaceControl，也交不到 SurfaceFlinger 或 HWC 手里。

### `setLayerType()` 做了什么

#### 类型切换会触发一次失效

`View.setLayerType()` 检查类型范围，把类型写入 RenderNode，清理不再需要的软件 drawing cache（以 Bitmap 保存的旧式绘制缓存），更新 layer Paint，并使父缓存与当前 View 失效。下面是结构摘录：

```java
// frameworks/base/core/java/android/view/View.java
// AOSP android-17.0.0_r1，结构摘录
public void setLayerType(@LayerType int layerType, @Nullable Paint paint) {
    if (layerType < LAYER_TYPE_NONE || layerType > LAYER_TYPE_HARDWARE) {
        throw new IllegalArgumentException(...);
    }

    boolean typeChanged = mRenderNode.setLayerType(layerType);
    if (!typeChanged) {
        setLayerPaint(paint);
        return;
    }

    if (layerType != LAYER_TYPE_SOFTWARE) {
        destroyDrawingCache();
    }

    mLayerType = layerType;
    mLayerPaint = mLayerType == LAYER_TYPE_NONE ? null : paint;
    mRenderNode.setLayerPaint(mLayerPaint);
    invalidateParentCaches();
    invalidate(true);
}
```

动画开始后才切到 HARDWARE，建层成本可能落在首个动画帧。若我们实测有收益，可以在动画前预建。普通 View 不需要保留自定义 layer Paint 时，也可以用 `ViewPropertyAnimator.withLayer()` 管理下一次动画的临时层。

#### 三种 LayerType

各 LayerType 的行为和适用范围我们列在下表。

| LayerType | Android 17 行为 | 适用边界 |
|:---|:---|:---|
| `NONE` | 使用常规 RenderNode/DisplayList 路径，HWUI 仍可按属性自动升层 | 默认选择 |
| `SOFTWARE` | `buildLayer()` 调用 `buildDrawingCache(true)` 尝试生成软件 Bitmap 缓存；超出缓存大小限制时可能失败 | 硬件路径不支持的绘制，或必须使用软件绘制行为的局部内容；需要实测 |
| `HARDWARE` | RenderNode 类型设为 `RenderLayer`；HWUI 创建或更新离屏 layer surface | 内容稳定、会被多帧复用，或需要明确的离屏合成行为 |

Software Layer 的 Bitmap 在硬件加速窗口中仍需成为 GPU 可采样资源，内容频繁变化会同时增加主线程软件绘制、Bitmap 更新和图形资源准备成本，把它当通用性能优化并不合适。

`View.buildLayer()` 内部仍会为软件层调用 `buildDrawingCache(true)`，但公开的 `buildDrawingCache()` 和它的布尔参数重载从 API 28 起都已废弃。硬件加速窗口里手动建这份缓存，可能多做一次软件绘制并占用内存。动画需要临时层时用 `setLayerType()`。

只想给一小块 View 做软件快照，可以用可变 Bitmap 创建 Canvas，再调用 `view.draw(canvas)`。先查子树里有没有 `Bitmap.Config.HARDWARE`。在 Android 17，普通软件 Canvas 的 `drawBitmap()` 画到这种图片时，[BaseCanvas](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/BaseCanvas.java#729) 会抛出 `IllegalArgumentException`。`TextureView` 则不会画出外部内容。即使生成了快照，实时阴影和轮廓裁剪也可能与窗口里的效果不同。

要截取窗口内容，API 26 起可以用 `PixelCopy.request()` 的 Window 重载。它复制的是窗口 Surface 最近入队的 buffer，这帧有没有上屏要另找依据。目标 Bitmap 必须可变且未回收，`Bitmap.Config.HARDWARE` 不在此列。

窗口还没有 DecorView 或有效的 Surface 时，请求会抛出 `IllegalArgumentException`。可以用 `OnDrawListener` 确认窗口至少绘制过一次再请求。若回调返回 `ERROR_SOURCE_NO_DATA`，说明还没有可复制的 buffer，等窗口产出一帧后再试。源受硬件保护或已经销毁时，可能返回 `ERROR_SOURCE_INVALID`。

### `buildLayer()`：显式预建的调用链

`View.buildLayer()` 从 API 12 提供。普通 View 的类型为 `NONE` 时直接返回；设为 `SOFTWARE` 或 `HARDWARE` 后，尚未 attach 会抛出 `IllegalStateException`，宽或高为零则直接返回。硬件分支还要有 `ThreadedRenderer` 和有效的 DisplayList，才会请求预建：

```java
// frameworks/base/core/java/android/view/View.java
// AOSP android-17.0.0_r1
public void buildLayer() {
    if (mLayerType == LAYER_TYPE_NONE) return;

    final AttachInfo attachInfo = mAttachInfo;
    if (attachInfo == null) {
        throw new IllegalStateException(
                "This view must be attached to a window first");
    }
    if (getWidth() == 0 || getHeight() == 0) return;

    switch (mLayerType) {
        case LAYER_TYPE_HARDWARE:
            updateDisplayListIfDirty();
            if (attachInfo.mThreadedRenderer != null
                    && mRenderNode.hasDisplayList()) {
                attachInfo.mThreadedRenderer.buildLayer(mRenderNode);
            }
            break;
        case LAYER_TYPE_SOFTWARE:
            buildDrawingCache(true);
            break;
    }
}
```

`RenderProxy::buildLayer()` 通过 `runSync()` 把任务交给 RenderThread，调用方要等它返回。`CanvasContext::buildLayer()` 先打 `buildLayer` 标记，渲染上下文没准备好就直接返回。通过检查后才暂停绘制，用 `MODE_FULL` 准备目标子树，关闭这次遍历的动画推进，再调用 `renderLayers()` 处理更新队列。

目标节点随后放进 `mPrefetchedLayers`（等待下一帧使用的预建层集合）。正常遍历用到它时，`markLayerInUse()` 会把它移出集合。剩下的节点由 `freePrefetchedLayers()` 记录警告并销毁相应的层。

`buildLayer()` 适合的场景，是我们已确认首帧建层会影响动画、且 View 即将参与下一次绘制。无条件提前为大量 View 预建，会占用 RenderThread、GPU 和缓存，并可能因节点未被使用而白做。

### 自动升层：应用没有手动设置也可能出现离屏层

#### `RenderProperties::promotedToLayer()`

自动升层由一组确定的布尔条件决定，并受最大纹理尺寸限制，与“绘制指令复杂度评分”无关：

```cpp
// frameworks/base/libs/hwui/RenderProperties.h
// AOSP android-17.0.0_r1
bool fitsOnLayer() const {
    const DeviceInfo* deviceInfo = DeviceInfo::get();
    return mPrimitiveFields.mWidth <= deviceInfo->maxTextureSize() &&
           mPrimitiveFields.mHeight <= deviceInfo->maxTextureSize() &&
           mPrimitiveFields.mWidth > 0 && mPrimitiveFields.mHeight > 0;
}

bool promotedToLayer() const {
    return mLayerProperties.mType == LayerType::None && fitsOnLayer() &&
           (mComputedFields.mNeedLayerForFunctors || mLayerProperties.mImageFilter != nullptr ||
            mLayerProperties.getStretchEffect().requiresLayer() ||
            (!MathUtils::isZero(mPrimitiveFields.mAlpha) && mPrimitiveFields.mAlpha < 1 &&
             mPrimitiveFields.mHasOverlappingRendering));
}

LayerType effectiveLayerType() const {
    return CC_UNLIKELY(promotedToLayer()) ? LayerType::RenderLayer : mLayerProperties.mType;
}
```

显式类型为 `None`、宽高都大于零且不超过最大纹理尺寸时，我们再往下看这几个条件，满足一条就会请求升层：

- functor（外部渲染组件交给 HWUI 执行的绘制回调）需要隔离；
- 设置了 `ImageFilter` 图像滤镜；
- `StretchEffect` 要求使用离屏层；
- alpha 小于 1、按 `MathUtils::isZero()` 判断不为零，且节点声明内容可能重叠。

<!-- gracker-diagram: ch02-04-auto-layer-conditions -->
![自动升层由语义条件触发](../../assets/diagrams/ch02/ch02-04-auto-layer-conditions.png)

图：半透明只是一种升层条件。即使没有重叠绘制的声明，滤镜等其他条件也可能触发升层。满足条件不保证分配成功或后续能复用。

#### `hasOverlappingRendering()` 为什么重要

比如文字画在背景图上，分别给文字和背景乘 alpha，和先把两者画到离屏层、再对整体乘 alpha，文字覆盖的区域可能看起来不一样。内容互不重叠时，HWUI 才有机会直接给每条绘制指令乘 alpha，省掉为透明度单独建的层。

`promotedToLayer()` 读的是节点上的标记，并不逐个像素检查有没有重叠。`View.hasOverlappingRendering()` 从 API 16 提供，默认返回 `true`。API 24 起，调用过 `forceHasOverlappingRendering()` 的 View 会优先采用指定值，重写 `hasOverlappingRendering()` 也改变不了它。`View.setDisplayListProperties()` 把 `getHasOverlappingRendering()` 返回的有效值写进 RenderNode。

所以，自定义 View 做淡入淡出时，如果我们看不到内容重叠却发生了升层，先查这个有效值。只有确认背景、内容和子 View 等在动画期间都不会重叠，才考虑声明 `false`，否则可能改变画面。

#### `RenderNode.setUseCompositingLayer()`

从 API 29 起，应用可以对自己创建的 `RenderNode` 使用公开的合成接口：

- `setUseCompositingLayer(true, paint)`：把 native layer type 设为 RenderLayer，并设置合成阶段使用的 Paint；
- `setUseCompositingLayer(false, null)`：恢复默认，让 HWUI 决定是否自动升层；
- `getUseCompositingLayer()`：查询是否显式设置了 layer type。

官方注释把 `false` 作为默认且通常推荐的值。合成 Paint 可提供额外 alpha、blend mode（源像素与目标像素的混合方式）和 `ColorFilter`。使用 compositing layer 还会带来 `clipToBounds=true`，即超出 RenderNode 范围的像素会被裁掉，视觉结果我们要同时检查。

`View.setLayerType()` 还要管理 View 的软件缓存、失效和类型状态。源码里调用的 `RenderNode.setLayerType()`、`RenderNode.setLayerPaint()` 都标有 `@hide` 和 `@Deprecated`，应用操作独立的 RenderNode 时用 `setUseCompositingLayer()`。`getUseCompositingLayer()` 返回 `false` 也不排除 HWUI 自动升层。

### layer 内容怎样更新

#### dirty 与重绘、重分配的关系

`RenderNode::prepareTreeImpl()` 先计算有效 layer type，再进入 `pushLayerUpdate()`：

```text
RenderNode::prepareTreeImpl()
  → prepareLayer()
  → prepare DisplayList and children
  → pushLayerUpdate()
      if no longer a layer / not renderable / invalid size / too large
          destroy existing layer surface
      else
          CanvasContext::createOrUpdateLayer(...)
          LayerUpdateQueue::enqueueLayerWithDamage(node, dirtyRect)

CanvasContext::buildLayer() → SkiaPipeline::renderLayers()  // 显式预建
CanvasContext::draw() → GL/Vulkan 后端 draw() → SkiaPipeline::renderFrame()  // 窗口帧

两条路径都调用 SkiaGpuPipeline::renderLayersImpl()
  → 逐项检查 layer surface
  → SkiaPipeline::renderLayerImpl() 按 damage 裁剪、清除并重放内容
窗口帧随后通过 renderFrameImpl() 绘制窗口
```

`LayerUpdateQueue::enqueueLayerWithDamage()` 把受损区域向外取整，裁到节点范围内。空区域不入队，同一节点的多次损伤会合并。内容 `invalidate()` 后，HWUI 可以在原有 layer surface 上重画这些区域。节点不再需要层、不可渲染或尺寸不合要求时，`pushLayerUpdate()` 才会在这里丢弃已有的 surface。图形上下文销毁也可能让资源失效。

<!-- gracker-diagram: ch02-04-layer-reuse-damage -->
![复用、重绘和重分配是三种不同情况](../../assets/diagrams/ch02/ch02-04-layer-reuse-damage.png)

图：只改整体变换且内容稳定时，可复用已栅格化结果。内容 dirty 时需要重绘受影响区域，但未必重新分配。尺寸、格式或上下文等变化则可能重建资源。是否划算要同时看建层、更新、采样、内存和复用帧数。

#### 属性变化与内容变化

我们把各类变化对 DisplayList、layer 内容和中间结果复用的影响放在下表里。

| 变化 | DisplayList 是否可能重录 | layer 内容是否要重绘 | 可否复用中间结果 |
|:---|:---|:---|:---|
| translation / rotation / scale | 通常不需要 | 通常不需要 | 可以 |
| 整体 alpha、合成 Paint | 通常不需要 | 取决于是否只在合成阶段应用 | 常可复用 |
| 子 View 文本、图片、Path、draw state（影响绘制结果的状态） | 需要或使节点 dirty | 需要 | 更新后才能复用 |
| View 尺寸变化 | 可能需要 | 需要 | 可能还要重分配 |
| RenderEffect/ImageFilter 参数或输入变化 | 取决于属性和内容 | 通常需要重新执行受影响效果 | 需测量 |

“属性动画”也可能在 listener 中修改文本、布局或绘制状态。我们判断缓存命中率，要看完整动画代码和 Trace，光看 Animator 的属性名会看错。

### 成本模型

#### 1. 离屏内存

`Properties.h` 把 `LAYER_SIZE` 定为 64 像素。`SkiaGpuPipeline::createOrUpdateLayer()` 先把节点宽高向上取整，再比较已有 surface 的宽高。已有 surface 且尺寸匹配就复用，否则才尝试创建。

```text
W = ceil(w / 64) × 64
H = ceil(h / 64) × 64
单个 layer surface 的未压缩像素数据量 = W × H × b
```

`w`、`h` 是 RenderNode 尺寸，`b` 是选定格式每个像素的字节数。这个算式估算的是未压缩像素数据量，设备上的物理内存占用可能比它低，两者要分开看。我们估算总成本时还要考虑：

- row/tile（行或分块）对齐和 allocator（内存分配器）的分配粒度；
- 像素格式、色彩空间与 HDR 精度；
- 图形 backend/driver 为 render target 保存的纹理元数据；
- blur（模糊）、shadow、MSAA（多重采样抗锯齿）或效果处理使用的临时 surface；
- 缓存、staging 中转资源与延迟释放。

64 像素是 HWUI layer surface 的尺寸取整，与 Linux 页面大小是两回事。CPU 进程使用 16KB 页面，推不出 GPU texture 也按 16KB 固定取整；GraphicBuffer/gralloc、GPU 驱动和 HWUI/Skia allocator 各有各的策略，真实占用要用目标设备的 memtrack（Android 图形内存统计接口）、GPU memory counter（GPU 内存计数器）、厂商工具或可复现实验测量。

#### 2. 首次建立

首次建立要创建或取得 layer surface，并把整个有效 dirty 区域栅格化。对只使用一次的内容，这一步还增加一轮离屏 render pass（向一个渲染目标提交的一组 GPU 绘制）和一次把结果合成回窗口的工作。

比如给一棵内容不变的子树做平移动画，我们可以在同一台设备上跑两遍：一遍保持 `LAYER_TYPE_NONE`，一遍用 `withLayer()`。从动画准备开始录，先看建层有没有拖慢第一帧，再看后续帧有没有反复出现同一节点的 `drawLayer`，最后比较整段动画错过 deadline 的情况。只截取动画中段，容易漏掉最贵的那次建层。

内存单独比较，和帧耗时分开算。即使两次都没掉帧，也要看多占了多少图形内存。刷新率、分辨率、GPU、Skia 后端、子树复杂度和复用帧数都会影响判断，没有跨设备通用的建层阈值。

#### 3. 内容重绘

内容 dirty 后，HWUI 可只重绘 layer 的受损区域，但复杂裁剪、effect（图像效果）、子树 damage 扩散或整层清除会扩大工作范围。内容每帧变化时，Hardware Layer 仍可能每帧执行离屏绘制，再额外合成回窗口，成本可能高于常规路径。

#### 4. 采样质量与裁剪

Hardware Layer 是已经栅格化的图像：大幅放大可能暴露采样模糊，旋转、透视和缩放的视觉结果还受纹理 filter（采样过滤方式）与像素密度影响；强制 compositing layer 的 clip-to-bounds 行为也可能裁掉原先越界绘制的内容。

#### 5. GPU 与内存带宽

离屏 pass 会写 layer surface，最终窗口 pass 又要读取它。复杂子树复用可以节省重复光栅化，但大面积 layer 会增加 render target 写入、纹理采样和内存带宽。Tile-based GPU（把画面分块后在片上缓存中处理的 GPU）能否把部分工作留在片上、何时写回外部内存，取决于 backend 与驱动，AOSP View API 给不出统一结论。

#### Kernel 与 driver 侧的范围

View Hardware Layer 是 HWUI/Skia 内部 render target，不保证每个 layer 都对应一个导出的 dma-buf，`drivers/dma-buf/dma-buf.c` 里也单独识别不出它。dma-buf 是 Linux 在设备和进程间共享缓冲内存的机制。最终 App Window `GraphicBuffer` 通常跨进程共享，内部 layer texture 则可能只存在于 GPU 驱动和图形 API 的资源空间。

所以，进程 dma-buf 总量、`dumpsys SurfaceFlinger` Layer 数和 View Hardware Layer 数之间没有一一对应关系。我们分析内部纹理分配要依赖 GPU/driver 工具。最终窗口 buffer 才进入 gralloc——Android 图形缓冲分配模块——dma-buf、BufferQueue 与 SurfaceFlinger 的共享路径。

### 什么时候值得显式使用

有了成本模型，我们回到最实际的问题：哪些场景适合显式使用 Hardware Layer，哪些场景容易吃亏。

#### 候选场景

- 大而复杂的子树内容保持稳定，却要连续多帧做 translation、scale、rotation；
- 整棵子树做 alpha 动画，重叠内容要求整体离屏合成；
- 需要用 layer Paint 对整棵子树施加 blend mode 或 ColorFilter；
- Trace 已显示常规路径反复栅格化同一稳定内容，预建后能把成本移出关键动画帧；
- 某些 RenderEffect/隔离语义要求中间结果，并已确认内存与 GPU 预算可接受。

#### 高风险场景

- 文本、图片、列表 item 或自定义绘制内容每帧变化；
- layer 接近全屏或数量很多，内存和带宽压力明显；
- 子树绘制本来很便宜，复用帧数又少；
- View 尺寸在动画中持续变化；
- 内容需要清晰的大幅缩放；
- 依赖越界绘制，clip-to-bounds 会改变结果；
- 现代 HWUI 已自动升层，手动设置只增加生命周期管理。

做决定时我们建议用 A/B 对照：除是否使用 Hardware Layer 外，设备、刷新率、页面数据、动画阶段和热状态保持一致，分别比较 layer build/update、RenderThread、GPU、FrameTimeline 与内存。

### 动画期间怎样管理生命周期

#### 优先考虑 `withLayer()`

`ViewPropertyAnimator.withLayer()` 从 API 16 提供。调用时，它只记下 View 的 layer type。下一次动画准备时，它调用 `setLayerType(View.LAYER_TYPE_HARDWARE, null)`；View 已 attach 时还会调用 `buildLayer()`。动画结束后，它调用 `setLayerType(currentLayerType, null)` 恢复原类型。

注意这两次传入的 `null`。即使原来就是硬件层，`View.setLayerType()` 在类型不变时也会调用 `setLayerPaint()`，原来的自定义 Paint 不会自动恢复。对不依赖这份 Paint 的普通 View，我们确认建层有收益后可以这样写：

```java
view.animate()
        .translationX(240f)
        .rotation(8f)
        .setDuration(300)
        .withLayer()
        .start();
```

`withLayer()` 只对下一次动画有效。调用后再独立改变 layer type，动画结束时会恢复到调用 `withLayer()` 时的类型。需要自定义 Paint 的 View，应由调用方管理类型和 Paint。内容持续变化时，还要实测重绘成本。

#### 其他 Animator 要覆盖取消路径

使用 `ObjectAnimator` 或自定义动画时，如实测证明需要 layer，我们应在 start 前设置，在 end 与 cancel 都恢复原类型。还要处理 View detach、动画被替换和多个动画重叠，避免一个 listener 提前释放另一个动画仍在使用的 layer。

<!-- gracker-diagram: ch02-04-layer-prebuild-lifetime -->
![预建层需要即将使用，并覆盖动画结束与取消](../../assets/diagrams/ch02/ch02-04-layer-prebuild-lifetime.png)

图：硬件层预建需要 View 已 attach、尺寸有效、渲染器可用，随后还要在实际绘制树中用到它。动画结束或取消时恢复原类型。`withLayer()` 不保存自定义 Paint，手动管理还要处理动画重叠和 View detach。

长期把整个页面或 RecyclerView item 固定为 HARDWARE，通常缺少收益依据。动态场景更适合把稳定背景与频繁变化内容拆成不同节点，再单独评估稳定部分。

### Perfetto 中怎样找 Hardware Layer 成本

#### 先锁定线程与帧

HWUI 侧我们可以关注这些线索：

- UI 线程：DisplayList record、View invalidation、Software Layer 的 drawing cache 工作；
- RenderThread：在 `buildLayer` 下找预建的 `draw layers`，在 `DrawFrames <vsyncId>` 里找窗口帧的 `drawLayer [name]`；
- GPU：离屏 pass、GPU duration，以及 texture/render-target allocation（设备支持时）；
- FrameTimeline：对照 App SurfaceFrame 的 expected/actual 时间线，查看 jank type。要判断这一帧有没有按时显示，再沿连线找到对应的 DisplayFrame，核对 present 数据；
- 内存：memtrack、GPU memory counter 或厂商图形工具。

先看切片的父子关系。`buildLayer` 只表示进入了预建入口，`draw layers` 也可能拿到空队列。普通窗口帧可以直接进入 `renderLayersImpl()`，即使没有 `draw layers` 这段切片，仍可能重画离屏层。

两条路径都可能出现 `drawLayer [name]`。它后面的宽高取自 RenderNode 属性，没有按 64 像素取整，和本次重绘面积也是两回事。判断是否连续重画，要对齐节点名、失效来源和动画阶段；要确认重分配，还得检查 `createOrUpdateLayer()` 的创建分支。切片能否看到取决于系统构建、采集类别和渲染后端。

#### 四种典型组合

我们按 Trace 现象把解释方向和下一步列在下表。

| Trace 现象 | 解释方向 | 下一步 |
|:---|:---|:---|
| 动画开始前一次 `buildLayer`，后续内容稳定 | 预建可能命中 | 比较后续 GPU/RT 与无 layer 版本 |
| 每帧都有 `drawLayer [name]`，同时内容 invalidate | layer 内容持续重绘 | 找出 dirty 来源，评估拆分稳定与动态节点 |
| layer build/update 很短，但 GPU/带宽上升 | 离屏面积或额外采样成本 | 比较 GPU counter、分辨率和 layer bounds |
| 去掉手动 layer 后视觉不变且帧时间更低 | HWUI 自动路径已足够 | 保持 `LAYER_TYPE_NONE` |

#### “显示硬件层更新”的用途与局限

打开开发者选项里的“显示硬件层更新”（Show hardware layer updates），看到整块区域闪绿，不一定是整层都重画了。

`SkiaPipeline::renderLayerImpl()` 按 `layerDamage` 限制绘制范围，并把 `hasRenderedSinceRepaint` 置为 `false`。重绘后第一次把这层画回去时，`RenderNodeDrawable::drawContent()` 把标记改回 `true`。如果打开了调试开关，它还会按节点宽高叠一层半透明绿色。

所以，闪绿能帮我们找到反复更新的节点，却量不出实际重绘面积。要查 HWUI 限定的重绘范围，可以在 `renderLayerImpl()` 记录 `layerDamage`。要测耗时和内存，关掉闪色再采集 Perfetto 和设备内存数据。

### RenderEffect 与 Hardware Layer

`View.setRenderEffect()` 把 effect 写入 RenderNode；自动升层条件里包含非空 `ImageFilter`，因此这类效果通常需要中间合成结果。

`RenderEffect` 用于产生 blur、color filter（颜色过滤）或其他图像效果，显式 Hardware Layer 用于控制中间结果复用与 layer Paint。二者可能在同一 RenderNode 汇合，“叠加两个 API 就一定缓存一次”却没有保证；effect 输入或参数变化时，仍需执行相应绘制与滤镜工作。

我们分析 RenderEffect 时，除 layer update 外还要检查 effect 范围、blur 半径、HDR/颜色空间、GPU pass 和 damage。全屏模糊即使内容稳定，也可能带来很高的中间 surface 与采样成本。

### Compose `graphicsLayer`：与平台版本分开看

Jetpack Compose 属于 AndroidX，`graphicsLayer` 行为由应用依赖的 artifact（发布到 Maven 仓库的库组件）版本决定，只写“Android 17 就是某个 Compose 实现”会把平台和库的版本混在一起。我们把下面的语义固定到 `androidx.compose.ui:ui:1.11.4` 的 `GraphicsLayerModifier.kt` 与 `GraphicsLayerScope.kt`，并与 Android Developers 文档交叉核对。

Compose UI 1.11.4 的核心语义是：

- `Modifier.graphicsLayer` 先提供绘制指令隔离与整体 transform（位移、旋转、缩放等变换）；
- 创建 draw layer 本身未必分配离屏 buffer；
- layer 被 rasterize（栅格化为像素）时，内容才会进入 offscreen buffer；
- 内容绘制指令不变时，渲染管线可以重新发出已有指令，而不必重跑应用绘制代码。

`renderEffect` 仍受平台版本限制：Compose UI 1.11.4 的源码注释说明该参数只在 Android 12 及以上生效，旧版本会忽略。

`CompositingStrategy` 决定何时强制离屏：

| 策略 | 官方语义 | 风险 |
|:---|:---|:---|
| `Auto` | 默认；alpha < 1 或在 Android 12+ 设置 RenderEffect 等条件会使用 offscreen | 由参数决定，不能只看 modifier 名称 |
| `Offscreen` | 总是先渲染到离屏 buffer，再合成到目标 | 增加内存、render pass 和边界裁剪 |
| `ModulateAlpha` | 把 alpha 乘到每条绘制指令上，避免单为 alpha 创建离屏层 | 内容重叠时，结果可能和整层混合不同 |

选了 `ModulateAlpha` 也可能看到离屏绘制。先查有没有生效的 `RenderEffect`，以及是否正在做需要离屏层的越界滚动效果。再查 `GraphicsLayerScope` 的两个属性：在 Compose UI 1.11.4 中，`blendMode` 只要偏离默认的 `SrcOver`（源内容覆盖目标），或者 `colorFilter` 不为 `null`，都会强制离屏，效果等同于 `Offscreen`。

如果希望 `BlendMode.Clear` 只清除当前 composable 的内容，不影响背后已经画好的像素，可以显式指定 `Offscreen`。下面只展示图层配置，没画蒙版：

```kotlin
Box(
    Modifier.graphicsLayer {
        alpha = 0.7f
        rotationZ = 8f
        compositingStrategy = CompositingStrategy.Offscreen
    }
)
```

如果一部分内容没画出来，先对照绘制坐标和图层范围。Compose UI 1.11.4 中，`Offscreen` 会裁掉范围之外的内容。即使用默认的 `Auto`，把 alpha 调到小于 1 也可能遇到同样的裁剪，光看 `clip = false` 判断不了。

如果只改旋转角度或平移距离，内容不变，已有的绘制结果就有机会复用。状态变化引起内容重绘时，离屏结果也要更新。排查时把重组（recomposition）、测量与布局、图层绘制、宿主 RenderThread 与 GPU 的工作分开看。

比如，标题跟着列表滚动，截图能看出标题的位置，却看不出移动它时有没有触发重组。在组合函数里先读滚动值，再把算好的偏移量传给 `Modifier.offset(x, y)`，滚动值变化就可能触发重组。如果只需要移动标题，可以在 `Modifier.offset { ... }` 的 lambda 里读滚动值，把读取推迟到布局阶段，省去这次读取引起的重组。只把算好的值包进 lambda，读取时机没变。[来源: Compose 性能实践，推迟状态读取](https://developer.android.com/develop/ui/compose/performance/bestpractices)

具体推迟到什么时候？看 Compose Foundation 的 `Offset.kt`（2026-12-28 的 `androidx-main` 快照），`OffsetPxNode.measure()` 先测量子元素，到了布局的放置阶段才调用 `offset()` 取偏移量。对比两种写法时，先看滚动期间主线程上的组合和布局切片，再看同一段滚动的帧耗时。[来源: Offset.kt:258–268](https://github.com/androidx/androidx/blob/androidx-main/compose/foundation/foundation-layout/src/commonMain/kotlin/androidx/compose/foundation/layout/Offset.kt#L258-L268)

### 与 TextureView、SurfaceFlinger Layer 的区别

`TextureView` 的 `TextureLayer` 用来消费外部 `SurfaceTexture` buffer。`DeferredLayerUpdater` 按 BufferQueue slot（缓冲槽位）包装或复用 `SkImage`，再把外部内容采样进宿主 App Window。这个对象与 View Hardware Layer 都在 HWUI 内部，数据来源和生命周期却是两回事：

- Hardware Layer 的内容来自 View/RenderNode 子树重放；
- TextureLayer 的内容来自外部 Producer 的 BufferQueue；
- 两者最终都进入宿主窗口 buffer；
- HWC 通常只能把宿主 App Window 当成一个 SurfaceFlinger Layer 处理。

`TextureView` 只能在硬件加速窗口里显示外部内容，软件绘制时不会画出这部分内容。它的 `getLayerType()` 固定返回 `LAYER_TYPE_HARDWARE`，`setLayerType()` 忽略类型，只更新 Paint，`buildLayer()` 也不做预建。把它设成 `LAYER_TYPE_SOFTWARE` 解决不了软件截图缺图的问题，返回的层类型也说明不了 HWC 是否分配了独立 overlay。外部 Producer 入队、SurfaceTexture 获取 buffer 或 fence 等待的问题，我们要沿输入路径排查。

### 常见误解

#### “窗口开启硬件加速，每个 View 就有 Hardware Layer”

默认 View 使用 `LAYER_TYPE_NONE`。HWUI 只在显式要求或 `promotedToLayer()` 条件满足时创建中间 layer。

#### “用了 Hardware Layer 就能跳过 measure/layout”

Layer 缓存的是绘制结果。measure/layout 是否执行由布局请求和约束变化决定。

#### “内容 invalidate 会重新分配纹理”

内容失效后通常能按 damage 重画。只要原来的 layer surface 还在，且取整后的宽高不变，`createOrUpdateLayer()` 就复用它。

#### “Hardware Layer 一定能让属性动画更快”

简单内容、复用帧少、内容持续变化或 layer 面积过大时，首次建立和额外 pass 可能超过节省的工作。现代 HWUI 还会自动升层。

#### “16KB 页设备的 layer 内存可以直接按 16KB 取整”

CPU 页面大小决定不了 GPU/gralloc allocator 的全部粒度，内存结论要来自目标设备的实际统计。

#### “View Hardware Layer 会在 SurfaceFlinger 中出现独立 Layer”

它先合成进 App Window buffer。SurfaceFlinger 通常只看到窗口 SurfaceControl Layer。

### 源码锚点

要确认某个问题时，我们按下表找到源码入口。

| 需要确认的问题 | 源码入口 |
|:---|:---|
| View layer type 切换、Paint 与失效 | `core/java/android/view/View.java`：`setLayerType()` |
| SOFTWARE/HARDWARE 预建 | `View.java`：`buildLayer()` |
| 动画临时 layer 与恢复 | `core/java/android/view/ViewPropertyAnimator.java`：`withLayer()` |
| RenderNode 显式 compositing API | `graphics/java/android/graphics/RenderNode.java` |
| 自动升层与尺寸限制 | `libs/hwui/RenderProperties.h`：`promotedToLayer()`、`fitsOnLayer()` |
| layer surface 保留、销毁与 damage | `libs/hwui/RenderNode.cpp`：`prepareLayer()`、`pushLayerUpdate()` |
| dirty rect 合并 | `libs/hwui/LayerUpdateQueue.cpp` |
| 显式预建与 prefetched layer | `libs/hwui/renderthread/CanvasContext.cpp`：`buildLayer()`、`freePrefetchedLayers()` |
| 预建与窗口帧重绘 | `libs/hwui/pipeline/skia/SkiaPipeline.cpp`：`renderLayers()`、`renderFrame()`、`renderLayerImpl()`；`SkiaGpuPipeline.cpp`：`renderLayersImpl()` |
| GPU layer surface 的 64 像素尺寸取整与分配 | `libs/hwui/Properties.h`：`LAYER_SIZE`；`libs/hwui/pipeline/skia/SkiaGpuPipeline.cpp`：`createOrUpdateLayer()` |
| 设备端 SkiaGL/SkiaVulkan 选择 | `libs/hwui/Properties.cpp`、`renderthread/CanvasContext.cpp` |
| TextureView 输入与 HWUI 采样 | `core/java/android/view/TextureView.java`、`graphics/java/android/graphics/TextureLayer.java`、`libs/hwui/DeferredLayerUpdater.cpp` |

### Hardware Layer 的适用范围

Hardware Layer 是 HWUI 内部的 RenderNode 中间渲染结果。它用一次离屏绘制换取后续多帧对子树结果的复用，也会增加内存、render pass、采样、失效重绘和生命周期管理成本。

决策时我们依次回答：

1. View 内容在动画期间是否稳定；
2. 变化的是 layer 属性，还是子树绘制内容或尺寸；
3. 自动升层是否已经覆盖该场景；
4. 首次 build、后续 update、GPU 与内存各花多少；
5. 复用帧数是否足以覆盖建层成本；
6. clip、alpha overlap、采样质量是否保持正确。

没有性能数据时，普通 View 先保持 `LAYER_TYPE_NONE`。确认动画需要临时层，而且不用保留自定义 layer Paint 时，再考虑 `withLayer()`。显式预建与长期缓存都要以目标设备的 A/B 数据为准。

## 版本与实现边界

我们把与 Hardware Layer 有关的已核对变化按平台版本列在下表，右列是当前解释。

| 版本 | 已核对的变化 | 当前解释 |
|:---|:---|:---|
| Android 3.0 / API 11 | `View.setLayerType()`、Hardware Layer 随硬件加速 View 系统进入 API | 早期 API 起点 |
| Android 5.0 / API 21 | HWUI 已有 RenderThread | 分析硬件层时要区分 UI 录制与 RT 侧的准备、离屏绘制 |
| Android 10 / API 29 | `RenderNode` 成为公开 API，提供 `setUseCompositingLayer()` | 可在 RenderNode 级显式要求中间缓冲 |
| Android 12 / API 31 | `View.setRenderEffect()` / RenderEffect 进入公开 API | ImageFilter/effect 需要结合自动升层与离屏成本分析 |
| Android 17 / API 37 | 源码锚点：`promotedToLayer()`、`effectiveLayerType()`、damage queue、Skia layer render 与 `CanvasContext::buildLayer()` | 当前条件、方法名和资源生命周期按 `android-17.0.0_r1` 解读 |

Compose 的 `graphicsLayer`、`CompositingStrategy` 与 `rememberGraphicsLayer()` 由 AndroidX artifact 版本管理，不放进平台 API 版本表。检查时记录应用的 Compose UI 依赖版本。

## 参考资料

### Android 17 AOSP

- [View.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java)
- [ViewRootImpl.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)
- [ThreadedRenderer.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java)
- [HardwareRenderer.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/HardwareRenderer.java)
- [HWUI JNI](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/jni/android_graphics_HardwareRenderer.cpp)
- [RenderProxy.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/RenderProxy.cpp)
- [DrawFrameTask.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)
- [CanvasContext.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp)
- [HintSessionWrapper.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/HintSessionWrapper.cpp)
- [RenderThread.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/RenderThread.cpp)
- [Bitmap.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/Bitmap.java)
- [BLASTBufferQueue.cpp](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)
- [BufferQueueProducer.cpp](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp)
- [BufferQueueConsumer.cpp](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp)
- [ReliableSurface.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/ReliableSurface.cpp#27)
- [SkiaOpenGLPipeline.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp#110)
- [SkiaVulkanPipeline.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp#58)
- [VulkanManager.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/VulkanManager.cpp#583)
- [SkiaDisplayList.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaDisplayList.cpp#93)
- [GrDirectContext.h](https://android.googlesource.com/platform/external/skia/+/android-17.0.0_r1/include/gpu/ganesh/GrDirectContext.h#323)
- [FrameMetrics.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameMetrics.java#167)
- [api-versions.xml](https://android.googlesource.com/platform/prebuilts/sdk/+/android-17.0.0_r1/current/public/data/api-versions.xml#20355)
- [frame_timeline_event_parser.cc](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/proto/frame_timeline_event_parser.cc#394)
- [FrameTimeline.cpp](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#481)
- [SurfaceFlinger：acquire fence 未就绪时的事务检查](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp#5442)
- [RequestedLayerState：简单 buffer 更新的条件](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/RequestedLayerState.cpp#708)
- [TransactionHandler：何时选取候选事务](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/TransactionHandler.cpp#118)
- [SystemHealthManager：CPU 与 GPU headroom 查询限制](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/health/SystemHealthManager.java#151)
- [PixelCopy：Window 与目标 Bitmap 检查](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/view/PixelCopy.java#256)
- [RenderNodeDrawable：显示硬件层更新](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/RenderNodeDrawable.cpp#378)

#### Kernel

- [`kernel/sched/core.c`](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/kernel/sched/core.c)
- [`kernel/sched/fair.c`](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/kernel/sched/fair.c)

#### 官方文档

- [Hardware acceleration](https://developer.android.com/topic/performance/hardware-accel)
- [Bitmap.prepareToDraw](https://developer.android.com/reference/android/graphics/Bitmap#prepareToDraw())
- [Bitmap.Config.HARDWARE](https://developer.android.com/reference/android/graphics/Bitmap.Config#HARDWARE)
- [FrameMetrics](https://developer.android.com/reference/android/view/FrameMetrics)
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)

#### 相关章节

- [2.3 VSync、Choreographer 与 SurfaceFlinger 调度](03-vsync-choreographer-sf-scheduling.md)
- [2.9 SurfaceFlinger 合成、FrontEnd 与事务队列](09-surfaceflinger-frontend-transaction.md)
- [2.8 BufferQueue、Gralloc 与 Sync Fence](08-bufferqueue-gralloc-sync-fence.md)

- [ViewPropertyAnimator.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewPropertyAnimator.java)
- [ValueAnimator.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/animation/ValueAnimator.java)
- [AnimationHandler.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/animation/AnimationHandler.java)
- [android.view.RenderNodeAnimator（平台隐藏接口）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/RenderNodeAnimator.java)
- [android.graphics.animation.RenderNodeAnimator（平台隐藏接口）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/animation/RenderNodeAnimator.java)
- [RippleForeground.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/drawable/RippleForeground.java)
- [Android 5.0 ViewPropertyAnimator.java（检查 mRTBackend 的声明与调用条件）](https://android.googlesource.com/platform/frameworks/base/+/android-5.0.0_r1/core/java/android/view/ViewPropertyAnimator.java)
- [Android 5.0 ViewPropertyAnimatorRT.java（历史内部实现）](https://android.googlesource.com/platform/frameworks/base/+/android-5.0.0_r1/core/java/android/view/ViewPropertyAnimatorRT.java)
- [RenderNode.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/RenderNode.java)
- [RenderProperties.h](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/RenderProperties.h)
- [RenderNode.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/RenderNode.cpp)
- [LayerUpdateQueue.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/LayerUpdateQueue.cpp)
- [SkiaPipeline.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaPipeline.cpp)
- [SkiaGpuPipeline.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaGpuPipeline.cpp)
- [Properties.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/Properties.cpp)
- [TextureView.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/TextureView.java)
- [TextureLayer.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/TextureLayer.java)
- [DeferredLayerUpdater.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/DeferredLayerUpdater.cpp)

#### Kernel 补充参考

- [`drivers/dma-buf/dma-buf.c`](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)

- [View.setLayerType](https://developer.android.com/reference/android/view/View#setLayerType(int,%20android.graphics.Paint))
- [ViewPropertyAnimator.withLayer](https://developer.android.com/reference/android/view/ViewPropertyAnimator#withLayer())
- [RenderNode.setUseCompositingLayer](https://developer.android.com/reference/android/graphics/RenderNode#setUseCompositingLayer(boolean,%20android.graphics.Paint))
- [Compose graphics modifiers](https://developer.android.com/develop/ui/compose/graphics/draw/modifiers)
- [Compose UI 1.11.4 sources](https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui/1.11.4/ui-1.11.4-sources.jar)

- [7.1 卡顿定义、分类与原因体系](../../part2-performance/ch07-smoothness/01-jank-definition-causes.md)
- [22.1 View 布局与自定义绘制优化](../../part5-app/ch22-rendering-practice/01-view-layout-custom-drawing.md)
