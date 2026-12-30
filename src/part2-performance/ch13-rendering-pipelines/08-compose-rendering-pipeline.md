---
title: Jetpack Compose 渲染管线：Composition、Layout 与 RenderNode
chapter: '13.8'
section: '13.8'
section_title: Android 17 Jetpack Compose 渲染管线架构
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2026-12-30'
last_verified_against: Compose BOM 2026.06.01 / Runtime、UI、Foundation 1.11.4 at AndroidX commit 854220f44ea8ea80fee824a6c5a045f39bede289 / android-17.0.0_r1 / Writer rendering_pipelines S01、S02、S05 / android17-6.18-2026-06_r6
last_source_verified_at: '2026-12-30'
last_body_apply_at: '2026-12-30T12:18:43+08:00'
last_idle_audit_at: '2026-12-10'
confidence: high
sources:
- type: internal-reference
  path: rendering_pipelines/S01_rendering_types_overview.md
  role: 标准 App Window 从 Choreographer、HWUI、BLAST 到 present 的公共基线
- type: internal-reference
  path: rendering_pipelines/S02_aosp_standard_type.md
  role: 纯 Compose 仍属标准 HWUI App Window、三阶段失效与 Perfetto 分层
- type: internal-reference
  path: rendering_pipelines/S05_mixed_rendering_type.md
  role: AndroidView、SurfaceView、TextureView 引入多 Producer 后的拓扑与取证边界
- type: official
  path: https://developer.android.com/develop/ui/compose/bom/bom-mapping
  role: BOM 2026.06.01 到 Runtime、UI、Foundation 1.11.4 的映射
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.11.4
  role: Compose Runtime 1.11.4 稳定版与版本演进
- type: official
  path: https://developer.android.com/develop/ui/compose/phases
  role: Composition、Layout、Drawing 与状态读取阶段
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/stability/strongskipping
  role: Kotlin 2.0.20 Strong Skipping 默认值与参数比较规则
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/tracing
  role: Compose composition tracing 的依赖与 trace 配置
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidUiFrameClock.android.kt
  role: 一次性 Choreographer FrameCallback、dispatcher 与取消语义
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt
  role: Compose 1.11.4 的 onMeasure、onLayout、dispatchDraw 与 graphics layer 入口
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/LayoutNode.kt
  role: LayoutNode 节点、测量、放置与绘制状态
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/GraphicsLayerOwnerLayer.android.kt
  role: Android 17 上 Compose OwnedLayer 的 dirty display-list 更新
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayerV29.android.kt
  role: 公开 RenderNode 的 beginRecording、endRecording 与 drawRenderNode 路径
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayer.kt
  role: GraphicsLayer 内容记录、属性与离屏需求
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/layer/CompositingStrategy.kt
  role: Auto、Offscreen 与 ModulateAlpha 的语义
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/PausableComposition.kt
  role: PausableComposition 的 resume、isComplete、apply 与 cancel 契约
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/ComposeFoundationFlags.kt
  role: Foundation 1.11.4 Lazy PausableComposition 预取开关
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/LazyLayoutPrefetchState.kt
  role: Lazy 预取的 pause、resume、apply、measure 分段与耗时历史
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/androidMain/kotlin/androidx/compose/foundation/lazy/layout/PrefetchScheduler.android.kt
  role: refreshRate 帧间隔、idle 判断与 availableTimeNanos 预算估算
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/fb2dac31a06bf2648b0d9e06b4b80814ee5141b9%5E%21/
  role: 1.10.x 稳定性问题期间关闭 PausableComposition 预取开关的变更
- type: research
  path: intake/research-feeds/2026-04-10-07-compose-pausable-composition-choreographer-deadline.md
  role: PausableComposition、Choreographer 与预算语义的研究入口
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java
  role: Android 17 callback 队列与窗口帧调度
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
  role: traversal、performDraw 与 App Window 提交入口
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java
  role: View 树 display list 更新与 HardwareRenderer draw 入口
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/RenderNode.java
  role: Android 17 RenderNode 公开记录与属性契约
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/HardwareRenderer.java
  role: syncAndDrawFrame 的 Java 边界
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
  role: UI/RenderThread 同步、tree preparation 与 UI unblock
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp
  role: HWUI draw、swap、dequeue/queue duration 与 GPU 提交
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
  role: App Window buffer transaction 与 release callback
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/
  role: SurfaceFlinger RequestedLayerState 与 LayerSnapshot
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp
  role: HWC validate、present-or-validate 与 fence 处理
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
  role: expected/actual SurfaceFrame、DisplayFrame 与 jank 证据边界
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer.FrameData
  role: FrameData 与 getPreferredFrameTimeline 的公开 Java API 从 API 33 起可用
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer.FrameTimeline
  role: getDeadlineNanos 的公开 Java API 从 API 33 起可用，deadline 使用 System.nanoTime 时基
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c
  role: Main、RenderThread 与 SurfaceFlinger 的调度机制锚点
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/cgroup/cpuset.c
  role: 线程 CPU 集合约束锚点
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/cpufreq_schedutil.c
  role: 调度利用率到 cpufreq policy 的通用路径
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c
  role: 图形缓冲区共享的通用内核基础
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c
  role: dma-fence 经文件描述符传递的同步基础
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidUiDispatcher.android.kt
  role: dispatcher 帧回调批次与取消路径
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/Recomposer.kt
  role: 默认 frame clock / BroadcastFrameClock / 重组应用顺序
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/NodeCoordinator.kt
  role: draw 与 layer 参数的独立观察与失效
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/snapshots/SnapshotStateObserver.kt
  role: 读者集合与通知
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/GlobalSnapshotManager.android.kt
  role: 全局状态写通知的主线程合并发送
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/ComposeView.android.kt
  role: parent context 与 window Recomposer 查找
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/viewinterop/AndroidViewHolder.android.kt
  role: Constraints/MeasureSpec 与互操作绘制
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation-layout/src/commonMain/kotlin/androidx/compose/foundation/layout/Offset.kt
  role: offset 两种重载的测量与放置、lambda 的读取时机以及 absoluteOffset 的方向语义
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/Placeable.kt
  role: 带图层放置时的 RTL 镜像与移动时的内容复用
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/libraryversions.toml
  role: 固定提交中的 Compose 1.11.4 版本
- type: primary
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/ComposeRuntimeFlags.kt
  role: link-buffer 默认 false
- type: primary
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/SurfaceView.java
  role: 独立 Surface 生命周期与合成边界
- type: primary
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java
  role: 输入纹理与宿主窗口采样
- type: primary
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
  role: readiness / latch 与显示后段边界
- type: primary
  path: https://developer.android.com/develop/ui/compose/performance/bestpractices
  role: derivedStateOf 与延迟读取的使用条件
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/compose/compose-bom/2026.06.01/compose-bom-2026.06.01.pom
  role: 固定 BOM 中 runtime-tracing、Runtime、UI 和 Foundation 的版本
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer
  role: 公开的单参数 postVsyncCallback 从 API 33 起可用
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java
  role: updateDisplayListIfDirty 的复用和重录分支
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.cpp
  role: buffer 帧排队、采纳和丢弃时如何记录时间
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
  role: SurfaceFrame 的 actual 终点、信号时间缺失和丢弃帧处理
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.10.6
  role: Foundation 1.10.6 因稳定性问题默认关闭分段预取
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/PrefetchScheduler.kt
  role: 自定义预取调度器的弃用声明与替代方式
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/SubcomposeLayout.kt
  role: 常规布局遇到未应用的预组合时，按内容决定取消或继续完成
- type: androidx
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/AndroidGraphicsContext.android.kt
  role: Android 图形上下文按平台版本选用 GraphicsLayerV29
tags:
- compose
- rendering
- rendernode
- choreographer
- pausable-composition
- display-list
related_chapters:
- '2.3'
- '2.4'
- '2.9'
- '22.3'
- '22.4'
- '22.9'
consolidated_from:
- src/part2-performance/ch13-rendering-pipelines/23-compose-rendering-pipeline.md
---
# Jetpack Compose 渲染管线：Composition、Layout 与 RenderNode

Compose 改变了 UI 的声明方式、状态追踪和节点更新。普通 Compose 页面开启硬件加速、没有额外的独立 Surface 时，仍由 `ViewRootImpl` 驱动应用窗口（App Window）的遍历。UI 线程记录绘制指令，HWUI 的 RenderThread 提交 GPU 工作。窗口 buffer 经 BLAST BufferQueue 随 SurfaceControl 事务交给 SurfaceFlinger，再由显示系统协调合成和显示，HWC（Hardware Composer，硬件合成器）参与其中。

排查 Compose 卡顿时，我们先分清两层职责。Composition 根据 composable 调用生成和更新 UI 结构，Layout 负责测量与放置，Drawing 负责记录绘制内容，这三阶段属于 Compose；窗口 buffer 的生产、系统合成与 present（提交到显示设备）属于 Android 图形栈。只盯着 recomposition 次数，RenderThread、GPU 或 SurfaceFlinger 造成的慢帧就找不到原因。

## 复核基线与阅读边界

本文固定使用下表的 Compose 1.11.4 与 Android 17 源码基线，正文描述的是这组版本的行为。平台、Jetpack Compose、Kotlin 编译器与内核版本各自记录，Compose 版本以应用依赖为准。

| 层级 | 基线 | 说明 |
| --- | --- | --- |
| Android 平台 | Android 17 / API 37 / `android-17.0.0_r1` | `Choreographer`、`ViewRootImpl`、`ThreadedRenderer`、`HardwareRenderer`、HWUI、SurfaceFlinger |
| Jetpack Compose | Compose BOM `2026.06.01`，Runtime/UI/Foundation `1.11.4` | Compose 独立发布，不属于 `android-17.0.0_r1` 源码标签 |
| Android 内核 | `android17-6.18-2026-06_r6` | 调度、cpuset、cpufreq、dma-buf 与 fence 等机制；内核不包含 Composition 或 LayoutNode |

本文讨论 Android 12 至 Android 17 上开启硬件加速的 App Window。软件 Canvas、截图或离屏捕获、Preview，以及 `SurfaceView`、`TextureView`、视频或相机等独立 Producer（buffer 生产方）都会改变局部路径；落到这类页面，单一窗口 buffer 的结论要重新确认。

## Compose 改了什么，复用了什么

我们先看 Compose 自己提供的四组机制：

- `Snapshot` 为状态读写提供版本化视图，并通知读取过相应状态的观察者；
- `Recomposer` 对失效的 restart scope（编译器标出的可单独重新执行范围）执行 recomposition，再通过 `applyChanges` 把结果写入现有 UI 结构；
- `LayoutNode` 树承载 Compose UI 节点，执行测量、放置、绘制和语义处理；
- `OwnedLayer` / `GraphicsLayer` 保存可复用的绘制内容与 layer 属性。

窗口侧仍由 Android 平台负责：

- `AndroidComposeView` 作为 `ViewGroup` 接入 View 树；
- `ViewRootImpl` 安排 traversal，即窗口的 measure、layout、draw 遍历；
- UI 线程把 View/Compose 的绘制操作录入 RenderNode display list，即可复用的绘制指令列表；
- RenderThread 同步 RenderNode 树，通过 Skia 构建并提交 GPU 工作；
- App Window Producer 提交 buffer 及生产完成 fence；queue 时 GPU 写入可以尚未完成；
- SurfaceFlinger latch buffer，即选定本轮合成要使用的 buffer，再把合成状态交给 HWC 或 RenderEngine；
- 显示系统以选定 frame timeline 为目标安排 present；帧是否按时显示以实际反馈为准，目标时间只是目标。

所以“Compose 有独立渲染引擎”把职责说过头了。Compose 有自己的 UI runtime 和节点系统；在 Android 的常规硬件加速窗口中，把像素画出来的图形后端仍是 HWUI。

## 两条帧驱动在同一主线程会合

Compose 与 View traversal 都跑在主线程上，也都用 `Choreographer`，即主线程上的帧回调调度器，但两类回调承担的工作不同：

1. `Recomposer` 有帧级工作时等待 parent frame clock；Android 默认接到 `AndroidUiFrameClock`，通常经 `AndroidUiDispatcher` 排入 Choreographer 帧回调。它先向 composition 的 BroadcastFrameClock 等待者分发帧时间，再处理本轮失效、recomposition 与变更应用。多个动画等待者可以共用这一个平台回调。
2. Android 17 的 `ViewRootImpl.scheduleTraversals()` 把 `mTraversalCallback` 排入 `CALLBACK_TRAVERSAL` 阶段。`TraversalCallback.onVsync()` 从 `FrameData` 取出帧时间，交给 `doTraversal()`。如果遍历请求仍有效，`performTraversals()` 才会按需测量、布局和绘制窗口。[来源: ViewRootImpl.java:3307–3352、11445–11451]

这里有个容易混淆的重载。`ViewRootImpl` 用的是框架内部的 `postVsyncCallback(int, VsyncCallback)`。应用从 API 33 起能调用的是 `postVsyncCallback(VsyncCallback)`，只接收回调，在 Android 17 上排入 animation 阶段；指定 traversal 阶段的重载只在框架内部使用。[来源: Choreographer.java:647–681；[Choreographer API](https://developer.android.com/reference/android/view/Choreographer#postVsyncCallback(android.view.Choreographer.VsyncCallback))]

两类回调各自落在哪个阶段，我们画在下面的时序图里：

```mermaid
sequenceDiagram
    participant V as "Choreographer / Main"
    participant F as "AndroidUiDispatcher / FrameClock"
    participant R as "Recomposer"
    participant W as "ViewRootImpl"
    participant A as "AndroidComposeView"
    participant H as "ThreadedRenderer / HWUI"
    participant T as "RenderThread"

    opt 有等待帧的工作且回调到期
        V->>F: "animation phase / FrameCallback"
        F->>R: "parent withFrameNanos 的 onFrame"
        R->>R: "BroadcastFrameClock 分发时间；收集失效"
        opt 有需要执行和应用的变更
            R->>R: "recompose + applyChanges"
            R-->>W: "按变更请求 invalidate / requestLayout"
        end
    end
    opt 已安排窗口 traversal
        V->>W: "traversal phase / TraversalCallback.onVsync"
        W->>W: "doTraversal → performTraversals（请求仍有效时）"
        W->>A: "onMeasure / onLayout（按需）"
        W->>H: "draw(root View)，有 draw 工作时"
        H->>A: "按失效更新 display list / dispatchDraw"
        A->>A: "待办 measureAndLayout；root.draw；dirty layer 更新"
        H->>T: "syncAndDrawFrame"
    end
```

主线程 Choreographer 默认按 animation、traversal 等阶段处理到期 callback，所以及时安排的变更可以赶上同一 doFrame 的 traversal；晚到、被推迟或没有请求 traversal 的变更，就未必赶得上。读图时我们还要记住，Recomposer 的 frame work 与窗口 traversal 各自按需执行，图上的完整链路只描述所有步骤都有工作时的顺序。这里讨论默认窗口接入，SubcomposeLayout 在测量时创建子 composition 的情况另算。

Compose 1.11.4 的 `AndroidUiFrameClock` 使用一次性回调。帧到来时，`callback` 调用 `onFrame(frameTimeNanos)`，再通过 `co.resumeWith()` 把结果或异常交回等待的协程。下面是 `withFrameNanos()` 中注册和取消回调的两个分支。[来源: AndroidUiFrameClock.android.kt:32–55]

```kotlin
if (uiDispatcher != null && uiDispatcher.choreographer == choreographer) {
    uiDispatcher.postFrameCallback(callback)
    co.invokeOnCancellation { uiDispatcher.removeFrameCallback(callback) }
} else {
    choreographer.postFrameCallback(callback)
    co.invokeOnCancellation { choreographer.removeFrameCallback(callback) }
}
```

`AndroidUiDispatcher` 先处理排队的协程任务，再把当前帧的回调列表和备用列表交换，最后执行刚取出的这批回调。执行期间新注册的回调进了另一张列表，不会在这一批里接着执行。后续是否还要请求帧，取决于有没有新的等待者或工作。[来源: AndroidUiDispatcher.android.kt:65–123]

`Recomposer` 在帧回调中先看 `BroadcastFrameClock` 有没有等待者。有才分发帧时间并调用 `Snapshot.sendApplyNotifications()`，让动画等工作刚写入的状态有机会在同一帧生效。接着收集失效，按需重组，再依次处理 `applyChanges()`、`applyLateChanges()` 和 `changesApplied()`。所以收到帧回调只是进入了这一轮检查，重组要等确有失效才发生。[来源: Recomposer.kt:626–655、733–762]

<!-- gracker-diagram: ed13-08-frameclock-registration-and-recomposer-work -->
![FrameClock 的一次性注册汇入按需 Recomposer 工作](../../assets/diagrams/ch13/ed13-08-frameclock-registration-and-recomposer-work.png)

图：Compose 1.11.4 默认的 Android 帧调度。`Recomposer` 有帧级工作才等 parent clock。匹配同一 `Choreographer` 的 `AndroidUiDispatcher` 时，dispatcher 先换列表再执行这批回调；否则直接注册一次性 `FrameCallback`。`Recomposer` 按需分发帧时间、处理失效并应用重组结果，窗口绘制仍由 traversal 驱动。[来源: AndroidUiFrameClock.android.kt:32–55；AndroidUiDispatcher.android.kt:96–110；Recomposer.kt:618–762；ViewRootImpl.java:3307–3331、4903]

## AndroidComposeView：Compose 与 ViewRoot 的连接点

`ComposeView` / `AbstractComposeView` 负责创建 composition，即一棵 composable 内容的运行实例；承载 Compose 节点树的是内部的 `AndroidComposeView`。它继承 `ViewGroup`，而普通 Compose 子节点只是这棵树里的节点，并不会各自变成 Android `View`。

Compose 1.11.4 的三个入口各有明确职责：

| Android 入口 | Compose 工作 | 需要注意的边界 |
| --- | --- | --- |
| `onMeasure()` | 把 View 的 `MeasureSpec` 转成 Compose `Constraints`，更新根节点约束并执行所需测量 | 仍受父 View 的测量契约约束 |
| `onLayout()` | 调用 `MeasureAndLayoutDelegate.measureAndLayout()`，完成待处理测量/放置并更新根边界 | Layout 不在 `AndroidUiFrameClock` 回调里直接完成 |
| `dispatchDraw()` | 再执行一次 `measureAndLayout()` 检查，调用 `root.draw()`，更新标记为 dirty、等待重录的 `OwnedLayer` | draw 前仍可完成刚产生的布局请求 |

硬件加速窗口需要绘制时，`ViewRootImpl.performDraw()` 沿绘制路径进入 `ThreadedRenderer.draw()`。后者先调用 `updateRootDisplayList()`，再执行 `syncAndDrawFrame()`。只有需要重录宿主绘制内容时，更新 display list 才会进入 `AndroidComposeView.dispatchDraw()`。所以在 trace 里看到 `Record View#draw()`，我们还要展开看里面有没有 `AndroidOwner:draw`，算 Compose 的时间时以这一段为准。[来源: ThreadedRenderer.java:721–732、827–848；View.java:24306–24368；AndroidComposeView.android.kt:2191–2215]

这条宿主 draw 路径上，UI 线程录制 Compose 的 RenderNode display list，RenderThread 同步节点状态、准备目标并提交 Skia/GPU 工作。树、内容和 layer 属性可独立复用，所以一次 draw 入口只重录需要更新的部分。RenderThread 还可处理自身的渲染动画，“Compose 内容在 Main 录制”说的只是录制这一步，其余图形工作另有归属。

## Composition、Layout、Drawing 可以分别失效

Composable 函数的一次执行并不直接包办 Composition、Layout、Drawing 三个阶段。状态在哪个阶段读取，决定哪些观察范围收到失效通知；同一状态可同时被多个范围读取，所以这些分支可以同时触发。按 mutation policy 等价的写入未必产生有效变化；普通对象内部字段的变化也不会自动变成 Snapshot state 通知。

| 状态读取位置 | 变更后的主要工作 | 可能跳过的阶段 |
| --- | --- | --- |
| Composable 函数体 | Recomposition，随后按变更结果请求 Layout 或 Drawing | 无法预先保证 |
| 测量 lambda | 重新测量受影响节点和必要祖先/子树 | 可跳过 Recomposition |
| 放置 lambda | 重新放置相关节点 | 可跳过 Recomposition，常可跳过测量 |
| draw lambda | 重录所属 layer 的绘制内容 | 可跳过 Recomposition 和 Layout |
| `graphicsLayer {}` 属性 lambda | 更新 layer 属性 | 内容未变时可复用 display list |

看 `MovingBadge` 里的两次 `offsetPx.value`。这里省略了徽标内容，只看位置和透明度分别在哪儿计算：

```kotlin
@Composable
fun MovingBadge(offsetPx: State<Int>) {
    Box(
        Modifier
            .offset { IntOffset(offsetPx.value, 0) }
            .graphicsLayer {
                alpha = if (offsetPx.value > 0) 1f else 0.6f
            }
    )
}
```

上例中，`OffsetPxNode` 到放置时才调用 `offset()`，这时才读 `offsetPx.value` 来计算位置。单看这次读取，偏移变化可以跳过重组和测量，直接重新放置。如果在 `MovingBadge` 函数体里先写 `val x = offsetPx.value`，再写 `.offset { IntOffset(x, 0) }` 呢？传的还是 lambda，但它拿到的 `x` 在 Composition 时就已经读出来了，偏移变化仍可能让 `MovingBadge` 重组。[来源: Compose Foundation 1.11.4，Offset.kt:110–118、258–271；Android Developers，Compose phases · Offset with lambda]

`offset` 的两个重载都用原约束测量子项，向父布局报告子项测得的宽高。传 `Dp` 时，`OffsetNode` 把偏移量换算成像素，调用 `placeRelative()`。上例的 lambda 直接返回像素偏移，走的是 `placeRelativeWithLayer()`。如果只有位置变了，子项的绘制内容没有失效，就可以移动图层，复用已有的绘制记录。[来源: Offset.kt:49–61、187–212、247–272；Placeable.kt:284–305]

切换布局方向后，徽标为什么反着走了？给 `Box` 加上有宽度的内容再试：正的水平偏移量在从左到右（LTR）的布局中向右移，在从右到左（RTL）的布局中向左移。`placeAutoMirrored()` 在 RTL 下用 `parentWidth - width - x` 计算横坐标。这里 `offset` 报告的宽度与子项相同，算出来就是 `-x`。如果空 `Box` 测出来的宽度为零，`parentWidth == 0` 这个分支会跳过镜像。要让正值始终向右，可以用 `.absoluteOffset { IntOffset(offsetPx.value, 0) }`，它调用 `placeWithLayer()`。[来源: Offset.kt:91–148、262–269；Placeable.kt:300–326、430–444]

<!-- gracker-diagram: ch13-08-12-moving-badge -->
![MovingBadge 中的两组观察关系](../../assets/diagrams/ch13/ch13-08-12-moving-badge.png)

图：`offset {}` 在放置时读 `offsetPx.value`，`graphicsLayer {}` 则单独观察同一个值，用它计算 `alpha`。更新图层属性时可以复用内部 display list；其他在 Composition 中读取该值的 scope 仍可能重组。图层属性 lambda 可能多次执行，甚至早于副作用执行，里面只放必要的属性计算。[来源: Offset.kt:262–269；NodeCoordinator.kt:585–601、1596–1605；GraphicsLayerOwnerLayer.android.kt:262–275；[GraphicsLayerModifier.kt:610–621](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/graphics/GraphicsLayerModifier.kt#610)]

要验证读取时机的影响，两组都用 `offset {}`，只把其中一组计算位置时对 `offsetPx.value` 的读取移到函数体里。给两个 `Box` 加上相同的可见内容，让偏移量在两个正值之间切换。这样 `alpha` 始终是 `1f`，但 `graphicsLayer {}` 仍会读取状态，变化后仍可能重新计算属性。先确认两组的 composition trace 都能看到首次执行，再对照偏移变化时 `MovingBadge` 是否重新执行，最后用同一段动画做 benchmark。重组次数少了，帧耗时未必跟着变短。[来源: 上例；NodeCoordinator.kt:600–601、1596–1605；Android Developers，Compose phases、Composition tracing]

### Recomposition 与重绘的关系

Recomposition 重新执行需要更新的 composable scope，并计算对现有 UI 结构的变更。父 scope 执行时，满足跳过规则的未失效子调用可以复用；子 scope 自己读取的 state 已失效时，参数相同也不足以让它被跳过。变更若只影响副作用或无障碍语义，也可能没有新的绘制内容。

没有 Recomposition 也能更新画面：`Canvas` / `drawWithContent` 内的 state 变化会使所属绘制范围失效，重录相关 draw 内容；`graphicsLayer {}` 的 state 变化则可只更新 layer 参数并触发 repaint。后者是 layer 属性更新，和再次执行 draw lambda 是两回事。

Strong Skipping 属于 Compose Compiler / Kotlin 工具链，从 Kotlin 2.0.20 起默认启用，与 Android 17 平台版本无关。启用后，restartable composable 默认可跳过，`@NonSkippableComposable` 可以退出这一规则；不可重启的函数仍不可跳过。稳定参数用 `equals` 比较，不稳定参数用 `===` 比较。别只为了减少重组就给带大集合的模型加 `@Stable` 或 `@Immutable`：除了要满足稳定性契约，逐项比较集合的成本也可能超过重组本身。[来源: [Strong skipping mode](https://developer.android.com/develop/ui/compose/performance/stability/strongskipping)]

## LayoutNode 的测量与放置

`LayoutNode` 是 Compose UI 树的布局节点。父节点通过 `Constraints(minWidth, maxWidth, minHeight, maxHeight)` 给出允许的尺寸范围，子节点测量后返回 `Placeable`（带测量尺寸、可被放置的结果），父节点再在 `MeasureResult` 的 placement block 中确定它的位置。同一父测量调用中一个 child 只测量一次，这是常规布局协议的要求，违反时默认抛错。

<!-- gracker-diagram: ch13-08-15-measure-place-protocol -->
![约束、尺寸和放置的方向](../../assets/diagrams/ch13/ch13-08-15-measure-place-protocol.png)

图：父向子传约束，子向父交尺寸，随后 placement 决定位置。一次常规父测量调用中同一 child 只测一次；这张图说的是单次测量调用，和整棵树每帧走几遍是两回事。

如果在同一帧里看到多段测量，先分清这些工作来自哪儿，再判断有没有在同一次普通测量中重复测量同一个子项：

- Intrinsic measurement 会先查询内容在给定条件下需要的最小或最大固有尺寸；
- `SubcomposeLayout` 可以在测量过程中根据约束再生成需要测量的内容；
- Lazy 容器会根据可见视口、缓存窗口与预取策略组合和测量 item；
- Lookahead 会保存目标布局的预测结果，为后续动画或位置变化提供参考；
- 约束、内容或依赖状态在 traversal 中变化时，可能产生新的测量请求；
- `dispatchDraw()` 仍会处理尚未完成的 measure/layout 请求。

所以单凭“每个 child 在一次 measure pass 中只测量一次”，我们推不出 Compose 一定比 View 更快。差距往往在测量范围被扩大，具体节点、布局策略和状态变化要到 Perfetto 里逐一核对。

## Drawing、GraphicsLayer 与 RenderNode

### LayoutNode 与 RenderNode 的对应关系

Composable 函数调用、composition group、LayoutNode 与绘图 layer 是四种不同的对象，没有一一对应关系：`Text`、`Row`、`Column` 通常不会因为各自出现就创建独立 Android RenderNode；无独立 layer 的绘制会录入最近的所属 layer，Compose root 自身也有 layer。这里的 layer / RenderNode 只是 App 内的绘制复用单位，和 SurfaceFlinger 的独立 Layer 或独立 BufferQueue 是两码事。

所以绘制失效的粒度，我们要落到 layer 上看。display list 以 `OwnedLayer` / `GraphicsLayer` 这类 layer 为复用单位；普通 LayoutNode 的 draw 内容变化时，可能要重录包含它的最近所属 layer。

### graphicsLayer 的主路径

在 Android 12 至 Android 17 上，Compose 1.11.4 的 `AndroidComposeView.createLayer()` 主路径会创建 `GraphicsLayerOwnerLayer`；它用的图形实现是 `GraphicsLayerV29`，内部调用公开的 `android.graphics.RenderNode`：

- `GraphicsLayerOwnerLayer.updateDisplayList()` 只在 dirty 时调用 `graphicsLayer.record(...)`；
- `GraphicsLayerV29` 通过 `RenderNode.beginRecording()` / `endRecording()` 保存绘制操作；
- 绘制时通过 `Canvas.drawRenderNode()` 引用该节点；
- translation、scale、rotation、alpha 等 layer 属性可以在绘制内容不变时单独更新，避免重录内部 draw commands。

`RenderNodeLayer` 仍保留在兼容代码中，不过 Android 17 + Compose 1.11.4 这组基线的主路径是上面的 `GraphicsLayerOwnerLayer`。

<!-- gracker-diagram: ed13-08-nearest-layer-recording-and-reuse -->
![先找到所属 layer，再按 dirty 决定重录或复用](../../assets/diagrams/ch13/ed13-08-nearest-layer-recording-and-reuse.png)

图：从绘制内容变化的节点向上找最近的 layer。需要重录这个 layer 时，未失效的独立子 layer 仍可沿用旧记录。只改平移等属性时，连这个 layer 自己的记录也可能复用。省下的是重录指令的工作，GPU 仍可能要执行这些指令。[来源: NodeCoordinator.kt:1385–1391；GraphicsLayerOwnerLayer.android.kt:262–275；GraphicsLayerV29.android.kt:241–260]

### layer 边界与离屏 buffer

`Modifier.graphicsLayer` 会建立一个起隔离作用的图形 layer。offscreen buffer 是先把内容画进中间纹理、再参与最终合成的缓冲区；要不要它由合成策略和效果共同决定。

| 条件 | RenderNode / layer 边界 | offscreen buffer |
| --- | --- | --- |
| 普通 LayoutNode，无显式 layer | 通常并入最近所属 layer | 无额外 offscreen |
| `graphicsLayer` + 平移/缩放/旋转 | 有 | 通常不需要 |
| `CompositingStrategy.Auto` + `alpha < 1` | 有 | 按整层 alpha 语义自动采用中间层；并非先检测实际内容重叠再决定 |
| 图层设置了 `RenderEffect` | 有 | Android 12（API 31）起支持，需要中间结果；更早版本忽略该属性 |
| 图层的 `blendMode` 不是 `BlendMode.SrcOver`，或 `colorFilter` 非空 | 有 | Compose 1.11.4 强制按 Offscreen 处理 |
| `CompositingStrategy.Offscreen` | 有 | 始终启用 |
| `CompositingStrategy.ModulateAlpha` | 有 | 仅避免为 alpha 单独建离屏层；RenderEffect、BlendMode、ColorFilter 等仍可要求 Offscreen；重叠时结果可不同 |

离屏渲染可能增加中间纹理、像素填充、内存带宽与 GPU 内存压力，成本取决于中间区域、复用和效果。`ModulateAlpha` 只在逐指令 alpha 满足视觉要求时采用：它只省掉为 alpha 单独建的那层离屏，RenderEffect、BlendMode、ColorFilter 这类效果仍然可能需要离屏的中间结果；RenderNode 也仍是 App 内的 layer，不会变成独立窗口 Surface。

<!-- gracker-diagram: ed13-08-offscreen-strategy-and-effects -->
![先检查强制条件，再区分整层 alpha 与逐指令 alpha](../../assets/diagrams/ch13/ed13-08-offscreen-strategy-and-effects.png)

图：先查图层有没有必须离屏的效果，再比较 alpha 策略。图层内有重叠内容时，先画完整层再调透明度，与每条绘制指令分别调透明度，重叠处的颜色可能不同。只有确认内容不会重叠时，才适合用 `ModulateAlpha` 省掉单为 alpha 建的中间层。[来源: CompositingStrategy.kt:31–62；GraphicsLayer.kt:208–223、328–338]

## 从状态写入到 present

下面的流程图把 Compose、HWUI、窗口队列和 SurfaceFlinger 串成一条可按时间核对的链：

```mermaid
flowchart TD
    A["有效 Snapshot state 变更 / apply 通知"] --> B["通知已记录的读者集合；可命中多个分支"]
    B --> C["Composition 读者：Recomposer 按需重组 / apply"]
    B --> D["Measure / placement 读者：请求对应布局工作"]
    B --> E["Draw 读者：使所属 layer 内容 dirty"]
    B --> F["Layer 参数读者：更新属性并 repaint"]
    C -.->|"仅当结果需要"| D
    C -.->|"仅当结果需要"| E
    D --> G["Android owner 安排窗口更新"]
    E --> G
    F --> G
    G --> H["窗口 traversal / 按需 measure、layout、display-list 更新"]
    H --> I["UI syncAndDrawFrame → RenderThread tree sync / target / GPU submit"]
    I --> J["queueBuffer + Producer 完成 fence，经 BLAST 提交 buffer TX"]
    I --> K["GPU 异步执行并发出完成信号"]
    J --> L["SF readiness / latch / 确定各 Layer 合成类型"]
    L --> M["实际读取前满足 acquire 依赖"]
    K --> M
    M --> N["HWC DEVICE；需要 CLIENT 时 RenderEngine 生成 client target"]
    N --> O["display present 反馈"]
```

在这条链路中，成功 `queueBuffer` 表示 Producer 向队列交付了 buffer 与完成依赖；这个 buffer 后来是否被选中显示，要看后面的 latch。Producer completion fence 在 Consumer 侧称为 acquire fence，约束读取前的写完成；readiness / latch 的采纳时点与 fence signal 的时刻并不要求一致。定位用户实际看到的帧时，我们还要对齐 BufferTX、目标 Layer、FrameTimeline、合成与 present；present fence 只是显示栈反馈，像素发光的光学延迟在它的测量范围之外。

### UI 线程与 RenderThread 的分工

UI 线程主要完成：

- Snapshot 通知、recomposition 与 `applyChanges`；
- Compose 测量和放置；
- 录制 View/Compose display list；
- 调用 `syncAndDrawFrame()` 并参与 HWUI 同步。

RenderThread 主要完成：

- 同步 RenderNode tree 和渲染属性；
- `dequeueBuffer` 取得窗口 buffer 及复用依赖；对上次 Consumer release fence 的等待可在 CPU 或 GPU 侧处理，写入前必须满足复用约束。所以 dequeue 返回只是第一步，旧读者是否读完要以 release fence 为准；
- 让 Skia 构建/提交 GLES 或 Vulkan GPU 工作；
- 完成 swap/queue，并把 producer completion fence 随 buffer 提交。

`syncAndDrawFrame()` 返回时，RenderThread 可能还没开始画。在 Android 17 的 `DrawFrameTask` 中，如果 `syncFrameState()` 允许提前唤醒 UI 线程，`unblockUiThread()` 就在 `context->draw()` 之前执行。UI 线程结束等待，对应的是 `syncAndDrawFrame()` 返回；GPU 完成和窗口显示各有自己的时间点，我们要分开看。[来源: DrawFrameTask.cpp:82–160]

RenderThread 的 slice 记录从开始到结束经过了多久，线程等 buffer、等 fence 或被调度出去的时间都可能算在里面。即使拿到了 GPU 完成时间，也只知道一个时间点。比如 `CanvasContext` 在需要交换缓冲区却不等待 Surface 统计回调的分支里，直接把 `FrameCompleted` 写入 `GpuCompleted`。要估算 GPU 实际忙了多久，还得看设备提供的 GPU 执行区间或忙碌度计数器。[来源: CanvasContext.cpp:885–909、1055–1061]

<!-- gracker-diagram: ed13-08-queue-gpu-read-and-present -->
![queue、GPU 写完、系统采纳与 display present 分别取证](../../assets/diagrams/ch13/ed13-08-queue-gpu-read-and-present.png)

图：沿同一个 buffer 核对 queue、GPU 写完、SurfaceFlinger 采纳和显示反馈。queue 和 fence signal 没有固定先后；在允许提前 latch 的条件下，系统可以先采纳 buffer，但读取前仍要满足 acquire 依赖。旧 buffer 何时能再写，要另看 release fence。[来源: SurfaceFlinger.cpp:5446–5455、5543–5572；[Android 同步框架](https://source.android.com/docs/core/graphics/sync)]

## Snapshot 与 Recomposer 的并发边界

涉及跨线程写 state 时，我们先弄清 Snapshot 与 Recomposer 的几条并发约定。Snapshot 为状态保存可见的版本记录，读观察器追踪依赖，写入和 apply 通知再让相应 observer 处理变更。全局 state 写入的通知还会由 Android 的 GlobalSnapshotManager 调度并合并发送，所以 setter 返回时，UI reader 未必都已执行完。版本化也不承诺完全无锁，同一个 composition 的重组也不会因此并行。

<!-- gracker-diagram: ch13-08-27-snapshot-notifications -->
![全局 state 写入后的通知安排](../../assets/diagrams/ch13/ch13-08-27-snapshot-notifications.png)

图：全局写观察器请求通知，主线程合并派发后由读者决定后续工作。这是默认 Android 全局通知入口；mutable snapshot apply 与重组内通知另有调用路径。

Android UI 性能分析可以依赖以下约定：

- 同一个 composition 不会被 Recomposer 同时执行两次 recomposition；
- Runtime 1.11.0-alpha01 已移除曾经的实验性 concurrent recomposition API；旧版本里的字段只说明当时的实现，当前版本是否支持并发 composition 以现行 API 为准；
- 多个 `ComposeView` 各有 composition root（各自的组合根），但可以共享 window Recomposer、parent composition context，也可以显式共享同一份 state；
- 后台线程可用 Snapshot state。若多个值要一起可见，用明确的 mutable snapshot 并处理 apply 结果。快照事务只覆盖 Snapshot state，普通字段、I/O 或 Android View 操作都在它之外；
- `apply()` 可能遇到并发修改冲突；Snapshot 的定位是状态版本与通知，跨线程数据结构要另选合适的工具；
- Android `View`、`AndroidComposeView`、绘制对象与副作用仍受各自线程约束。state 可以跨线程更新，UI 对象仍只能在所属线程上访问。

Runtime 内部的锁与字段会随 Compose 版本调整；我们要依赖的是 composition 单实例串行、状态冲突处理和 Android UI 线程约束这些公开约定，某一版本的锁实现行号只适合读源码时参考。

## PausableComposition 与 Lazy 预取

### 分段处理哪类工作

Lazy 容器会提前为可能进入视口的 item 做准备，而每帧留给这份准备的时间有限。`PausableComposition` 可以分段执行尚未投入使用的子 composition：当前空闲时间不足时请求暂停，后续再调用 `resume()` 继续。只有 `isComplete` 为真并完成 `apply()` 后，结果才能加入布局树。

这里我们要划清它的适用范围：这一预取用途调整的是尚未使用的子 composition 的准备时机，当前可见页面的常规 recomposition 并不会被它切成多帧，用普通 setContent / setContentWithReuse 也拿不到暂停语义。至于 draw、GPU 或 SurfaceFlinger 的工作量，从这一点推不出变化。取消后必须丢弃相应 composition，可见布局只接收完整并 apply 过的结果。

### API 与暂停语义

Compose 1.11.4 的关键 API 是：

- `PausableComposition.setPausableContent()` / `setPausableContentWithReuse()` 返回 `PausedComposition`；
- 调用方反复执行 `resume(shouldPause)`；
- `shouldPause` 返回 `true` 表示请求暂停；执行只会在支持暂停的位置停下，未必立即停止；
- `resume()` 返回 `true` 表示已完成，此时再调 `resume()` 会抛异常。若没有立即同步调用 `apply()`，之前读过的状态可能发生变化，`isComplete` 也可能变回 `false`。因此应用结果前要再检查，未完成就继续 `resume()`；
- `apply()` 过的结果只应用一次。若在应用前放弃，调用 `cancel()`，并丢弃状态不再确定的 composition。还有未应用的 `PausedComposition` 时，普通 `setContent()` 或 `setContentWithReuse()` 要等它处理完之后再调用。[来源: PausableComposition.kt:54–64、115–177、270–326]

### 1.11.4 的默认预取路径

Runtime `1.8.0-alpha02` 首次加入 `PausableComposition` 时，暂停所需的编译器支持还在开发，`1.8.0-alpha06` 又有不兼容的 API 调整。早期示例只能对照当时的 API 来读，Compose 1.7 的稳定特性里也没有它。Lazy 预取是否默认使用它，还要看 Foundation 版本：

- Foundation 1.10.6 因稳定性考虑把 `isPausableCompositionInPrefetchEnabled` 设为 `false`；
- Foundation 1.11.4 源码中的该 flag 为 `true`；
- `LazyLayoutPrefetchState` 在 flag 开启时调用 paused precomposition，并分别记录 resume、pause、apply 与 measure 的历史耗时。

`ComposeFoundationFlags` 是临时的实验性开关。排查回归时要在 Compose 代码加载前设好，加载后再切换可能产生未定义行为；发布构建还要核对 R8 规则。`PrefetchScheduler` 的自定义入口已经弃用，`LazyLayout` 会在内部选择调度器。使用 `LazyLayoutPrefetchState` 时应选不传调度器的重载。[来源: [Foundation 1.10.6](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.10.6)；ComposeFoundationFlags.kt:24–54、80–87；PrefetchScheduler.kt:43–49；LazyLayoutPrefetchState.kt:50–67]

<!-- gracker-diagram: ed13-08-paused-prefetch-lifecycle-and-steps -->
![未使用 item 的分段准备：完成并 apply 后才能使用](../../assets/diagrams/ch13/ed13-08-paused-prefetch-lifecycle-and-steps.png)

图：预取没做完，列表已经滚到这一项了，怎么办？常规布局请求同一个 slot 时，`SubcomposeLayout` 会检查内容。若还是同一个内容函数，就用 `resume { false }` 把剩下的工作做完，再 `apply()`；换了内容函数，就取消旧的预组合。因此即使前几帧做过预取，这一帧的测量里仍可能有组合开销。[来源: SubcomposeLayout.kt:641–655、1285–1296]

默认 Android 调度器用 `view.post(this)` 把预取工作排到主线程。时间不够或请求还有工作时，它注册一次 `FrameCallback`，下一帧的 `doFrame()` 记下帧时间，再用 `view.post(this)` 排队。我们找预取耗时时，别只展开 `Choreographer#doFrame`，还要看后面的主线程消息。[来源: PrefetchScheduler.android.kt:152–211]

调度器第一次估算 `frameIntervalNs` 时，只有在非编辑模式、能拿到 `Display` 且刷新率至少为 30 Hz 时才采用 `display.refreshRate`，否则按 60 Hz 算。算出的间隔静态缓存，不随刷新率逐帧更新。普通预算是 `max(0, max(frameStartTimeNanos, viewDrawTimeNanos) + frameIntervalNs - now)`。距上次 draw 超过两个缓存帧间隔时，首个请求可按 idle 处理，可用时间取 `Long.MAX_VALUE`；执行一个请求后就重置 idle 状态。[来源: PrefetchScheduler.android.kt:149–187、246–275]

普通请求按 item 的 `contentType` 查历史耗时。继续组合时，剩余时间要大于 `resume` 和 `pause` 两项平均耗时之和；`apply` 和预测量则各看自己的平均耗时。紧急请求（urgent）在这项比较中只要求剩余时间大于零。通过检查只说明可以开始这一步，到点能否停下仍取决于支持暂停的位置。[来源: LazyLayoutPrefetchState.kt:572–578、638–679、711–724、765–785]

<!-- gracker-diagram: ed13-08-prefetch-budget-and-thresholds -->
![缓存帧间隔估算预算，再按请求类型决定是否执行](../../assets/diagrams/ch13/ed13-08-prefetch-budget-and-thresholds.png)

图：对照 trace 时，在主线程找 `compose:lazy:prefetch:compose`、`compose:lazy:prefetch:apply` 和 `compose:lazy:prefetch:measure`。首项按空闲处理时，外层有 `compose:lazy:prefetch:idle_frame`；紧急请求另有 `compose:lazy:prefetch:execute:urgent`。前者改变可用时间，后者改变执行门槛。两条组合路径都用 `compose:lazy:prefetch:compose`，只看这个名字分不出是否用了可暂停组合。[来源: PrefetchScheduler.android.kt:152–161；LazyLayoutPrefetchState.kt:600–607、646–676、716–720]

这套调度没有直接读取 `Choreographer.FrameData.getPreferredFrameTimeline().getDeadlineNanos()`。`availableTimeNanos()` 只是 Compose Foundation 当前对剩余时间的估算，和平台提供的 frame deadline 是两个来源。

上述公开 Java API 从 Android 13（API 33）起可用；Android 12 起可采集系统 FrameTimeline，两者的版本起点不同。`FrameData` 与 `FrameTimeline` 对象只在 `VsyncCallback.onVsync()` 回调内有效。要留存 deadline，就在回调里复制数值。它是与 `System.nanoTime()` 同一时基的时间点，剩余时长要另外算。

## 互操作：按 Surface 拓扑分类

`AndroidView` 或 `ComposeView` 只说明 UI 框架如何嵌套；图形管线走哪条路，我们还要确认四件事：谁生产 buffer、谁消费 buffer、是否新建 Surface，以及 SurfaceFlinger 中是否出现独立 layer。

| 场景 | 常见 Producer / Surface | 管线判断 |
| --- | --- | --- |
| Compose 中嵌普通 `TextView`、`ImageView` | 仍由 App Window HWUI Producer 生成窗口 buffer | 单一标准 App Window 路径 |
| View 树中嵌普通 `ComposeView` | 仍由 App Window HWUI Producer 生成窗口 buffer | 单一标准 App Window 路径 |
| `AndroidView` 内含 `SurfaceView` | 子内容通常有独立 BufferQueue / SurfaceControl layer | 多 Surface 路径；只在 `surfaceCreated()` 到 `surfaceDestroyed()` 之间使用该 Surface |
| `AndroidView` 内含 `TextureView` | 独立 Producer 先写 SurfaceTexture，再作为纹理进入 App Window | 需要硬件加速窗口；输入独立，通常仍由宿主窗口合成 |
| 视频、相机、WebView 或厂商组件 | 取决于内部采用 SurfaceView、TextureView、SurfaceTexture 或软件绘制 | 必须用 dumpsys/trace 验证 |

### AndroidView 的职责范围

`AndroidViewHolder` 把 Compose Constraints 转成 View MeasureSpec，按其适配规则测量传统 View，并在 Compose placement 中调用 View layout。普通 View invalidation 经 holder 传播到 Compose 绘制范围；内容在宿主 draw 链中绘制。这层包装本身不创建独立 Surface，实际成本和显示对象仍取决于内部 View；嵌入 SurfaceView / TextureView 时要另查其 Producer。

<!-- gracker-diagram: ch13-08-36-android-view-adapter -->
![AndroidViewHolder 的布局和绘制适配](../../assets/diagrams/ch13/ch13-08-36-android-view-adapter.png)

图：holder 连接两套布局协议，并把普通 View 的内容放回宿主 draw 链。包装本身不创建 Surface；内部若含独立 Producer，需另查其生命周期和同步。

### ComposeView 的 root 与状态归属

每个已创建内容的 `ComposeView` 都有自己的 composition root 与 `AndroidComposeView` 宿主，但 state 的所有权由应用决定。未显式指定 parent context 时，宿主先查 View 树，再尝试复用仍有效的缓存，最后才取可共享的 window Recomposer。不同 root 可以共享同一个 Recomposer，也可以显式共享状态，各自的挂载和销毁策略仍要单独看。[来源: ComposeView.android.kt:318–357、421]

如果动画在页面退到后台后停了，先查窗口的生命周期。默认的 `createLifecycleAwareWindowRecomposer()` 在 `ON_STOP` 暂停向 composition 分发帧时间，在 `ON_START` 恢复。创建它的 View 脱离窗口或生命周期到达 `ON_DESTROY` 时，Recomposer 会被取消。这是默认 window Recomposer 的行为；应用自己提供 parent context 时，暂停、恢复和取消的时机要按那个 context 的实现来看。[来源: [WindowRecomposer.android.kt:300–317、388–405](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/WindowRecomposer.android.kt#300)]

<!-- gracker-diagram: ed13-08-composeview-hosts-and-shared-context -->
![独立 composition root 与可共享 context / state 分别建模](../../assets/diagrams/ch13/ed13-08-composeview-hosts-and-shared-context.png)

图：ComposeView / AbstractComposeView 管理 composition，内部 AndroidComposeView 作为 ViewGroup 承载 LayoutNode / Modifier 树，普通 LayoutNode 不是逐一 AndroidView。不同 ComposeView 各有 root / owner 与生命周期；可查找 View tree composition context 或共享 window Recomposer，也可显式设置 parent context。应用 state 可被多个 root 显式共享；context / root 数量既证明不了状态隔离，也证明不了 Recomposer 独占。

### 混合页面中的动画同步

Compose 与普通 View 往往共享主线程 Choreographer 和窗口 traversal，这只代表二者受同一窗口调度。内部若存在 SurfaceView、视频解码器或其他独立 Producer，各 Producer 的 dequeue、render、queue、fence 与 SurfaceFlinger latch 时序仍可能不同。所以画面是否同步，我们要逐个对象对齐 frame timeline 来确认。

<!-- gracker-diagram: ed13-08-interop-output-objects-and-producer-timing -->
![先辨认输出对象，再判断宿主与独立 Producer 是否同帧](../../assets/diagrams/ch13/ed13-08-interop-output-objects-and-producer-timing.png)

图：普通 View / Compose 通常由宿主 HWUI 共同生产 App Window；AndroidView 包装本身不新建 Surface。独立 Producer 若用 TextureView / SurfaceTexture，宿主满足输入依赖后采样并另产窗口 buffer，输入通常不是独立显示 Layer；若用 SurfaceView，子内容有独立 Surface / Layer 与宿主分别提交。两条路线按实际组件选择，同一输入不因此自动双投递。即使共用 Main / Choreographer，SF 仍按本轮 readiness 与依赖选各 Layer 新旧内容，判断画面是否同步须用 buffer / TX / fence 取证。

FrameTimeline 中 SurfaceFrame 关联一个 Surface 的帧交付，DisplayFrame 关联显示侧合成与 present。先确认目标对象确实接入采集：官方 Perfetto 文档仍明确列出 SurfaceView 不在该页面描述的支持范围，宿主 App Window 的 App Timeline 代表的是宿主自己，SurfaceView 要有自己的时间线才作数；SurfaceTexture 输入同样需要单独取证。分析混合页面时，从异常 DisplayFrame 反向找宿主 BufferTX、独立 layer 的新旧 buffer 与 Texture 输入的采样依赖，覆盖不足就用 buffer / transaction / fence 补齐。

<!-- gracker-diagram: ch13-08-39-frametimeline-coverage -->
![宿主 FrameTimeline 与独立输入的覆盖](../../assets/diagrams/ch13/ch13-08-39-frametimeline-coverage.png)

图：先确认目标 Surface 的采集覆盖，再按缺失部分补齐记录。官方文档所述 FrameTimeline 暂不支持 SurfaceView；宿主 App Timeline 代表不了独立输入流。

## 用 Perfetto 定位慢帧

### 先确认看到的是哪一帧

在 Perfetto 的 App Actual Timeline 里选中慢帧，先看 `Layer Name` 和 `Is Buffer?`。一个进程同一帧可能更新多个 Surface，几个 slice 可以共用一个 token。确认是目标窗口的 buffer 帧后，再用 token 对照 Expected Timeline、主线程的 `Choreographer#doFrame` 和 RenderThread 的 `DrawFrames`，沿 flow 找对应的 SurfaceFlinger DisplayFrame。[来源: [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline) · Selecting an actual timeline slice、Flow events；Choreographer.java:1110；DrawFrameTask.cpp:90–91]

App 的 Actual slice 到底在哪儿结束？对 Android 17 采纳的普通 buffer 帧，`SurfaceFrame` 取记录的 queue 时间与 acquire fence 信号时间中较晚的一个。若信号时间仍是 `SIGNAL_TIME_PENDING`，这里用 queue 时间；丢弃帧另记 drop 时间。所以 App slice 结束只是 App 侧的一个时点，GPU 完成和实际显示我们都要另找记录。对照 `On time finish` 和 `Present Type`：如果应用按时完成、显示却晚了，就沿 flow 继续查对应的 DisplayFrame 和 present 反馈。[来源: Layer.cpp:454–466、494–506；FrameTimeline.cpp:476–487、1249–1263]

同时记下时间区间和刷新率。60 Hz 的名义间隔约为 16.67 ms，120 Hz 约为 8.33 ms，但应用实际可用的预算还受回调相位、deadline、buffer 压力与系统调度影响。单凭刷新率，算不出 Composition、Layout 和 Drawing 各有多少时间。

### 再沿线程和队列逐段检查

我们按下面顺序检查：

1. **Main thread**：如果 `Choreographer#doFrame` 开始就晚了，先看前一条消息、GC、Binder 和线程调度。进入回调后，对照 `Recomposer:recompose`、`AndroidOwner:onMeasure`、`AndroidOwner:onLayout`、`AndroidOwner:draw`，区分重组、布局和绘制记录，再看 Snapshot 通知和业务代码占了多少时间。
2. **Compose scope**：系统 trace 默认不展示每个 composable。官方的 composition tracing 要求设备至少为 API 30，Compose UI 和 Compiler 至少为 1.3.0，使用 Android Studio 时至少为 Flamingo。本文的 BOM 对应 `androidx.compose.runtime:runtime-tracing:1.11.4`，依赖仍要显式添加。它能帮我们看函数何时执行，不会直接列出引发重组的状态读写。

   用终端采集时，按[官方步骤](https://developer.android.com/develop/ui/compose/tooling/tracing#terminal)添加 `tracing-perfetto` 和 `tracing-perfetto-binary`，配置 `track_event`。启动应用后，先发送广播启用 tracing，再开始录制。性能对比要用 `profileable` 且 `non-debuggable` 的构建，并确认构建规则没移除追踪调用。trace 里缺少 slice 时，重组是否发生仍要另找依据。

3. **RenderThread**：展开同一 vsync ID 的 `DrawFrames`，对照线程状态，分清同步节点树、等待 `dequeueBuffer` 和已经 runnable 却没拿到 CPU 的时间。
4. **GPU / fences**：先用同一 buffer 的 fence 核对读写依赖，再结合 GPU 执行轨迹和计数器排查复杂 path、离屏合成、像素填充、纹理上传或频率限制。只有完成时间点时，不推算 GPU 忙碌时长。
5. **BufferQueue / SurfaceFlinger**：对齐 queue、BufferTX、latch、composition 和 present，确认 App Window 是否错过目标 timeline。
6. **HWC**：检查 layer 集合与 DEVICE/CLIENT 选择。DEVICE 表示 HWC 直接处理该 layer，CLIENT 表示先由 RenderEngine 合成。独立 Surface 过多、效果或格式限制都可能增加 CLIENT 合成。
7. **内核**：在 `android17-6.18-2026-06_r6` 范围内查看 sched、cpuset、cpufreq、dma-buf 与 fence 等机制；这一层回答的是线程为何没运行、fence 为何没到，哪个 composable 被重组要到上面几层里找。

### 按阶段选择优化手段

| 证据 | 优先检查 | 常见改法 |
| --- | --- | --- |
| Recomposition 范围大 | 状态读取位置、参数稳定性、无效派生状态 | 缩小 state reader scope；只在输出变化频率低于输入时使用 `derivedStateOf` |
| 高频状态把 Composition 拉进来 | 动画/滚动值在函数体读取 | 能满足语义时，把读取移到 placement、draw 或 layer property lambda |
| Measure/Layout 重 | Intrinsics、Subcompose、Lazy 嵌套、自定义 MeasurePolicy | 减少重复 intrinsic 查询；降低布局层级；让 constraints 稳定；用 benchmark 验证 |
| Display-list recording 重 | 大范围 draw invalidation、复杂 path/text、所属 layer 过大 | 缩小绘制失效范围；缓存可复用计算；选择合适 layer 边界 |
| GPU 重 | Offscreen、blur、blend、overdraw（同一像素被重复绘制）、大纹理 | 降低中间 buffer 面积；减少高成本 effect；核对色彩/格式和纹理上传 |
| dequeue / queue 阻塞 | buffer 压力、消费者落后、独立 Producer 时序 | 沿 BufferQueue 和 fence 找等待方，避免只改 Compose 代码 |
| SurfaceFlinger / HWC 重 | Layer 数量、CLIENT 合成、显示侧 deadline | 调整 Surface 拓扑或效果；与设备合成能力一起验证 |

`derivedStateOf` 观察输入并缓存计算结果，下游读者按派生结果及其相等策略处理失效。比如，首个可见项的索引从 1 变到 2，“返回顶部”按钮仍然要显示。按钮只关心索引是否大于 0，可以用 `remember(listState) { derivedStateOf { listState.firstVisibleItemIndex > 0 } }`。别把 `listState.firstVisibleItemIndex` 本身当作 `remember` 的 key，否则索引一变就会重建派生状态。源 state 仍照常写入，观察和计算也有成本，收益要用 benchmark 验证。[来源: [Compose 性能建议](https://developer.android.com/develop/ui/compose/performance/bestpractices#use-derivedstateof)；DerivedState.kt:347–363]

<!-- gracker-diagram: ch13-08-43-derived-state -->
![derivedStateOf 的输入与输出频率](../../assets/diagrams/ch13/ch13-08-43-derived-state.png)

图：高频输入映射到低频派生结果，读者只关心输出语义的变化。源 state 仍照常写入；派生观察和计算有成本，实例与相等策略要匹配用途。

## 版本演进：平台与 Compose 分开记

Compose 与平台各自发布，下面把两边的版本变化分开列出：

| 时间/版本 | 相关变化 |
| --- | --- |
| Compose 1.0（2021） | AndroidComposeView、LayoutNode、Snapshot 与基础硬件加速接入进入稳定版 |
| Runtime 1.8.0-alpha02（2024-09） | 加入 `PausableComposition` API，当时暂停所需的编译器支持仍在开发 |
| Kotlin 2.0.20 | Strong Skipping 默认启用；这是编译器边界 |
| Foundation 1.10.6 | Lazy 预取的 PausableComposition flag 因稳定性问题暂时默认关闭 |
| Runtime 1.11.0 | 保存组合层次和记忆值的新 SlotTable 实现仍处于实验阶段，默认关闭；旧实验性 concurrent recomposition API 已移除 |
| Compose 1.11.4 / BOM 2026.06.01 | Jetpack 基线；Foundation 源码中 Lazy PausableComposition 预取 flag 为 `true` |
| Android 17 / API 37 | 平台上限；标准 App Window 仍走 ViewRoot/HWUI/RenderThread/SurfaceFlinger |

排查 SlotTable 实现差异时，注意 Runtime 1.11.4 的 `isLinkBufferComposerEnabled` 必须在首次 `setContent()` 前确定，首次 `setContent()` 之后就固定了。用 R8 优化的发布构建以 ProGuard 规则为准，代码里的赋值只能作参考。[来源: ComposeRuntimeFlags.kt:21–60]

同一台 Android 17 设备上的应用可以使用不同的 Compose 版本。BOM 不会自动引入库，也不决定 Compose 编译器版本。应用还可以覆盖 BOM 中的库版本，我们排查时以实际解析出的依赖为准。

## 常见误区

### “每个 Composable 都对应一个 RenderNode”

Composable 对应函数调用与 composition group，LayoutNode 是 UI 节点，RenderNode/GraphicsLayer 是绘制复用单位，三者没有一一对应关系。普通 LayoutNode 的绘制内容通常录入最近的所属 layer。

### “Compose 的 FrameCallback 会直接 measure、layout、draw”

AndroidUiFrameClock / AndroidUiDispatcher 执行等待帧的 onFrame；默认窗口布局与绘制由 traversal 接入：按需 onMeasure / onLayout，接着 ThreadedRenderer.draw 更新 display list（期间可能进入 dispatchDraw），最后 syncAndDrawFrame。顺序上 dispatchDraw 发生在 ThreadedRenderer.draw 之内，SubcomposeLayout 的 measure-time composition 也须另看。

### “graphicsLayer 一定创建离屏纹理”

graphicsLayer 建立的是 layer 本身。平移、缩放、旋转等属性通常可以由 RenderNode 处理；Offscreen 策略、特定 alpha 语义、RenderEffect、BlendMode 或 ColorFilter 才可能需要中间 buffer。

### “RenderThread slice 就是 GPU 时长”

RenderThread 负责准备和提交 GPU 工作，也可能等待 buffer 或 fence。GPU 可以在提交返回后继续执行。线程 slice 包含等待，单个完成信号又没有起点，GPU 执行时长要靠设备提供的执行区间或忙碌度计数器来估算。

### “queueBuffer 代表已经上屏”

queue 之后仍有 SurfaceFlinger latch、合成决策、HWC/RenderEngine 工作与 present。看到 queue，我们知道的只是 Producer 已交付 buffer。

### “多个 ComposeView 的状态天然隔离”

不同 composition root 仍可显式共享 state，也可能使用同一个 Recomposer。判断状态是否隔离，要看 parent composition context、window Recomposer 和业务状态所有权。

### “PausableComposition 会降低 GPU 工作量”

它主要安排 Lazy 预取子 composition 的执行时机。draw 和 GPU 工作是否减少，取决于最终进入屏幕的内容与绘制方式。

## 源码核对索引

下表列出关键结论及其固定版本源码。其余观察与调度细节可查：[AndroidUiDispatcher](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidUiDispatcher.android.kt)、[Recomposer](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/Recomposer.kt)、[NodeCoordinator](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/NodeCoordinator.kt)、[SnapshotStateObserver](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/snapshots/SnapshotStateObserver.kt) 与 [DerivedState](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/DerivedState.kt)。

| 结论 | 基线源码 |
| --- | --- |
| 一次性 frame callback | Compose UI 1.11.4 [`AndroidUiFrameClock.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidUiFrameClock.android.kt) |
| 偏移的读取时机、放置与方向 | Compose Foundation Layout 1.11.4 [`Offset.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation-layout/src/commonMain/kotlin/androidx/compose/foundation/layout/Offset.kt)；Compose UI 1.11.4 [`Placeable.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/Placeable.kt)；[Compose phases](https://developer.android.com/develop/ui/compose/phases#offset-lambda) 与 [Composition tracing](https://developer.android.com/develop/ui/compose/tooling/tracing) |
| 公开 frame deadline API 的版本与有效期 | Android API 文档 [`FrameData`](https://developer.android.com/reference/android/view/Choreographer.FrameData) 与 [`FrameTimeline`](https://developer.android.com/reference/android/view/Choreographer.FrameTimeline)：API 33 起可用；AOSP Android 17 [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)：对象只在 vsync callback 内有效 |
| AndroidComposeView 的 measure/layout/draw 接缝 | Compose UI 1.11.4 [`AndroidComposeView.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt) |
| Android 17 主 graphics layer | Compose UI 1.11.4 [`GraphicsLayerOwnerLayer.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/GraphicsLayerOwnerLayer.android.kt)；UI Graphics 1.11.4 [`GraphicsLayerV29.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayerV29.android.kt) |
| offscreen 策略 | Compose UI Graphics 1.11.4 [`GraphicsLayer.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayer.kt) 与 [`CompositingStrategy.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/layer/CompositingStrategy.kt) |
| PausableComposition 契约 | Compose Runtime 1.11.4 [`PausableComposition.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/PausableComposition.kt) |
| 预取与可见布局相遇、调度器弃用边界 | Compose 1.11.4 [`SubcomposeLayout.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/SubcomposeLayout.kt) 与 [`PrefetchScheduler.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/PrefetchScheduler.kt) |
| Lazy 预取 flag 与分段执行 | Compose Foundation 1.11.4 [`ComposeFoundationFlags.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/ComposeFoundationFlags.kt)、[`LazyLayoutPrefetchState.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/LazyLayoutPrefetchState.kt) 与 [`PrefetchScheduler.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/androidMain/kotlin/androidx/compose/foundation/lazy/layout/PrefetchScheduler.android.kt) |
| ViewRoot 到 HWUI 提交 | AOSP Android 17 [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)、[`ThreadedRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java) 与 [`HardwareRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/HardwareRenderer.java) |
| RenderThread 到窗口 buffer | AOSP Android 17 [`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)、[`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp) 与 [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp) |
| SurfaceFlinger 与 HWC | AOSP Android 17 [SurfaceFlinger FrontEnd](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/) 与 [`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp) |
| App Actual Timeline 的结束时间 | AOSP Android 17 [`Layer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.cpp) 与 [`Scheduler/FrameTimeline.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp) |
| 内核机制边界 | ACK `android17-6.18-2026-06_r6` [`sched/core.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c)、[`dma-buf.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c) 与 [`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c) |

Compose 版本可以在 Android Developers 的 [Compose BOM 页面](https://developer.android.com/develop/ui/compose/bom)、[BOM 映射表](https://developer.android.com/develop/ui/compose/bom/bom-mapping) 与 [Compose Runtime release notes](https://developer.android.com/jetpack/androidx/releases/compose-runtime) 交叉核对。平台源码以 `android-17.0.0_r1` 固定标签为准，持续变化的开发分支顶替不了它。

## 总结

Compose 渲染性能的排查先分成两块职责：Compose 负责内容生成，Android 图形栈负责窗口合成；落到具体动作，再拆成三层：

1. **Compose 层**：Snapshot 失效范围、Recomposition、Layout、Drawing、GraphicsLayer 与 Lazy 预取；
2. **App Window 层**：ViewRoot traversal、UI display-list recording、RenderThread、Skia/GPU 与 BLAST BufferQueue；
3. **系统合成层**：SurfaceFlinger latch、LayerSnapshot、HWC/RenderEngine 和 present。

普通 Compose 页面仍通过标准 App Window 生产 buffer。Compose 决定窗口内容如何生成；独立 Surface、GPU fence、SurfaceFlinger 合成与显示时序则要沿 Android 图形栈取证。我们把阶段、线程、buffer 和 present timeline 放在同一时间轴上，才能判断慢帧发生在 recomposition、布局、display-list recording、GPU、队列还是系统合成。
