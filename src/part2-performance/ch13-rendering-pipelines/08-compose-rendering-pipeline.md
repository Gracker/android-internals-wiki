---
title: Jetpack Compose 渲染管线：Composition、Layout 与 RenderNode
chapter: '13.8'
section: '13.8'
section_title: Android 17 Jetpack Compose 渲染管线架构
status: ready-for-review
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2026-12-10'
last_verified_against: Compose BOM 2026.06.01 / Runtime、UI、Foundation 1.11.4 at AndroidX commit 854220f44ea8ea80fee824a6c5a045f39bede289 / android-17.0.0_r1 / Writer rendering_pipelines S01、S02、S05 / android17-6.18-2026-06_r6
last_source_verified_at: '2026-12-30'
last_body_apply_at: '2026-12-30T11:21:37+08:00'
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

Compose 改变了 UI 的声明方式、状态追踪和节点更新，窗口一侧仍走 Android 的 App Window 渲染管线。App Window 指应用主窗口及其图形 buffer。开启硬件加速、没有额外独立 Surface 的普通 Compose 页面，像素仍依次经过 `ViewRootImpl`、HWUI、RenderThread、BLAST BufferQueue（协调窗口 buffer 与 SurfaceControl transaction 提交的队列机制）、SurfaceFlinger 和 HWC（Hardware Composer，硬件合成器）到达屏幕。

排查 Compose 卡顿时，我们先分清两层职责。Composition 根据 composable 调用生成和更新 UI 结构，Layout 负责测量与放置，Drawing 负责记录绘制内容，这三阶段属于 Compose；窗口 buffer 的生产、系统合成与 present（提交到显示设备）属于 Android 图形栈。只盯着 recomposition 次数，RenderThread、GPU 或 SurfaceFlinger 造成的慢帧就找不到原因。

## 复核基线与阅读边界

本文固定使用下表的 Compose 1.11.4 与 Android 17 源码基线，不代表当前最新版。平台、Jetpack Compose、Kotlin 编译器与内核版本各自记录，Compose 版本以应用依赖为准。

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
2. `ViewRootImpl` 的 traversal callback 驱动窗口 measure、layout、draw 与 HWUI 提交。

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
        V->>W: "traversal phase / TraversalRunnable"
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

Recomposer 默认帧内顺序是：分发 BroadcastFrameClock 时间 → 发送待处理 Snapshot apply 通知 → 记录 composition 失效 → 按需 recompose → applyChanges / late changes / changesApplied。没有动画等待者时可跳过前两步；有帧等待者时 Recomposer 会被唤起，重组本身仍按需发生。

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

我们按硬件加速 draw 的调用顺序往下看：`ViewRootImpl.performDraw()` 进入 `ThreadedRenderer.draw()`，后者先通过 `updateRootDisplayList()` 更新 View 树的 display list（期间调用 `AndroidComposeView.dispatchDraw()`），随后执行 `syncAndDrawFrame()`。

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

切换布局方向后，徽标为什么反着走了？给 `offset` 传入正的水平偏移量，在从左到右（LTR）的布局中会向右移，在从右到左（RTL）的布局中会向左移。要让正值始终向右，可以改用 `.absoluteOffset { IntOffset(offsetPx.value, 0) }`，这个重载调用的是 `placeWithLayer()`。[来源: Offset.kt:91–148、262–269；Placeable.kt:300–326]

<!-- gracker-diagram: ch13-08-12-moving-badge -->
![MovingBadge 中的两组观察关系](../../assets/diagrams/ch13/ch13-08-12-moving-badge.png)

图：`offset {}` 在放置时读 `offsetPx.value`，`graphicsLayer {}` 则单独观察同一个值，用它计算 `alpha`。更新图层属性时可以复用内部 display list；其他在 Composition 中读取该值的 scope 仍可能重组。[来源: Offset.kt:262–269；NodeCoordinator.kt:585–600、1596–1605；GraphicsLayerOwnerLayer.android.kt:262–275；Compose phases]

要验证读取时机的影响，两组都用 `offset {}`，只把其中一组计算位置时对 `offsetPx.value` 的读取移到函数体里。给两个 `Box` 加上相同的可见内容，让偏移量在两个正值之间切换，这样 `alpha` 始终是 `1f`。先在 composition trace 里对照 `MovingBadge` 是否重组，再用同一段动画做 benchmark。重组次数少了，帧耗时未必跟着变短。[来源: 上例；Android Developers，Compose phases、Composition tracing]

### Recomposition 与重绘的关系

Recomposition 重新执行需要更新的 composable scope，并计算对现有 UI 结构的变更。父 scope 执行时，满足跳过规则的未失效子调用可以复用；子 scope 自己读取的 state 已失效时，参数相同也不足以让它被跳过。变更若只影响副作用或无障碍语义，也可能没有新的绘制内容。

没有 Recomposition 也能更新画面：`Canvas` / `drawWithContent` 内的 state 变化会使所属绘制范围失效，重录相关 draw 内容；`graphicsLayer {}` 的 state 变化则可只更新 layer 参数并触发 repaint。后者是 layer 属性更新，和再次执行 draw lambda 是两回事。

Strong Skipping 属于 Compose Compiler / Kotlin 工具链，从 Kotlin 2.0.20 起默认启用，与 Android 17 平台版本无关。启用后 restartable composable 通常可被编译为 skippable；稳定参数按 `equals`、不稳定参数按实例相等比较。是否实际跳过，我们要结合 scope 的失效状态、参数变化以及 `@NonSkippableComposable` 等条件一起看，stable 标签或重组计数单独都说明不了问题。

## LayoutNode 的测量与放置

`LayoutNode` 是 Compose UI 树的布局节点。父节点通过 `Constraints(minWidth, maxWidth, minHeight, maxHeight)` 给出允许的尺寸范围，子节点测量后返回 `Placeable`（带测量尺寸、可被放置的结果），父节点再在 `MeasureResult` 的 placement block 中确定它的位置。同一父测量调用中一个 child 只测量一次，这是常规布局协议的要求，违反时默认抛错。

<!-- gracker-diagram: ch13-08-15-measure-place-protocol -->
![约束、尺寸和放置的方向](../../assets/diagrams/ch13/ch13-08-15-measure-place-protocol.png)

图：父向子传约束，子向父交尺寸，随后 placement 决定位置。一次常规父测量调用中同一 child 只测一次；这张图说的是单次测量调用，和整棵树每帧走几遍是两回事。

约束从父向子传递，尺寸结果向父返回，placement 再向子确定位置。这条协议只管单次测量调用；intrinsic 查询、lookahead 与实际 measure 各有范围，SubcomposeLayout/Lazy 也可在 measure 中创建所需子内容。下列机制各有额外工作，但各有各的入口，普通 measure pass 里对同一 child 任意重复测量仍然违反协议：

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

图：无独立 layer 的普通 LayoutNode，其 draw 变化先让最近所属 layer 的内容 dirty；普通函数 / group / LayoutNode 与 RenderNode 不一一对应。固定Android12–17/Compose1.11.4主路径为 GraphicsLayerOwnerLayer → GraphicsLayerV29 → 公开 RenderNode。内容 dirty 才 record、begin/endRecording；内容未变时可保留 display list 并独立改属性，再由 Canvas.drawRenderNode 引用进宿主 HWUI。未失效的独立子 layer 可继续引用旧记录。App 内 layer 只是绘制复用单位，对应不到独立 Surface 或系统 Layer，复用的 GPU 成本也未必为零。

### layer 边界与离屏 buffer

`Modifier.graphicsLayer` 会建立一个起隔离作用的图形 layer。offscreen buffer 是先把内容画进中间纹理、再参与最终合成的缓冲区；要不要它由合成策略和效果共同决定。

| 条件 | RenderNode / layer 边界 | offscreen buffer |
| --- | --- | --- |
| 普通 LayoutNode，无显式 layer | 通常并入最近所属 layer | 无额外 offscreen |
| `graphicsLayer` + 平移/缩放/旋转 | 有 | 通常不需要 |
| `CompositingStrategy.Auto` + `alpha < 1` | 有 | 按整层 alpha 语义自动采用中间层；并非先检测实际内容重叠再决定 |
| `RenderEffect` | 有 | 需要中间结果 |
| 非默认 `SrcOver` 的 `BlendMode` 或非空 `ColorFilter` | 有 | Compose 1.11.4 强制按 Offscreen 处理 |
| `CompositingStrategy.Offscreen` | 有 | 始终启用 |
| `CompositingStrategy.ModulateAlpha` | 有 | 仅避免为 alpha 单独建离屏层；RenderEffect、BlendMode、ColorFilter 等仍可要求 Offscreen；重叠时结果可不同 |

离屏渲染可能增加中间纹理、像素填充、内存带宽与 GPU 内存压力，成本取决于中间区域、复用和效果。`ModulateAlpha` 只在逐指令 alpha 满足视觉要求时采用：它只省掉为 alpha 单独建的那层离屏，RenderEffect、BlendMode、ColorFilter 这类效果仍然可能需要离屏的中间结果；RenderNode 也仍是 App 内的 layer，不会变成独立窗口 Surface。

<!-- gracker-diagram: ed13-08-offscreen-strategy-and-effects -->
![先检查强制条件，再区分整层 alpha 与逐指令 alpha](../../assets/diagrams/ch13/ed13-08-offscreen-strategy-and-effects.png)

图：固定Compose1.11.4：Offscreen 显式策略、RenderEffect、非 SrcOver BlendMode 或非空 ColorFilter 等会要求中间结果，这些条件对 ModulateAlpha 同样适用。无其他强制条件时，Auto + alpha < 1 按整层语义使用中间层，不先检测内容是否实际重叠。ModulateAlpha 只避免为 alpha 单独离屏，逐指令调制在重叠时可能改变视觉结果。平移、缩放、旋转或建立 layer 本身，还谈不上创建离屏 buffer，更谈不上独立窗口 Surface。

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

RenderThread trace slice 的长度反映的是 CPU 侧耗时，里面可能有等待；GPU 可能在 RenderThread 提交返回后继续工作，设备侧执行时长要用 GPU completion、fence 或 GPU counter 判断。`syncAndDrawFrame()` 返回通常也早于 present 完成；显示结果要结合 present fence 或 FrameTimeline 判断。

<!-- gracker-diagram: ed13-08-queue-gpu-read-and-present -->
![queue、GPU 写完、系统采纳与 display present 分别取证](../../assets/diagrams/ch13/ed13-08-queue-gpu-read-and-present.png)

图：同一窗口 buffer 由 RenderThread / Skia 准备并提交；CPU slice 可含等待，长度反映的是 CPU 侧耗时，GPU busy 时间要另看。CPU queue 交付 buffer 与 Producer completion fence，Consumer 侧称 acquire；GPU 异步写入完成另发 signal，queue 与 signal 无固定先后，受限 readiness / latch 也可先于 signal。实际读取前满足 acquire，DEVICE 或必要 CLIENT 合成后追目标 display present。queue 之后 buffer 是否被选中仍待 latch 决定；present 反馈对应的只是显示栈时序，像素光学响应在它之外，旧 buffer 复用另受 release 依赖约束。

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

它的适用范围要划清：这一预取用途调整的是尚未使用的子 composition 的准备时机，当前可见页面的常规 recomposition 并不会被它切成多帧，用普通 setContent / setContentWithReuse 也拿不到暂停语义。至于 draw、GPU 或 SurfaceFlinger 的工作量，从这一点推不出变化。取消后必须丢弃相应 composition，可见布局只接收完整并 apply 过的结果。

### API 与暂停语义

Compose 1.11.4 的关键 API 是：

- `PausableComposition.setPausableContent()` / `setPausableContentWithReuse()` 返回 `PausedComposition`；
- 调用方反复执行 `resume(shouldPause)`；
- `shouldPause` 返回 `true` 表示请求暂停；执行只会在支持暂停的位置停下，未必立即停止；
- `resume()` 返回后仍要检查 `isComplete`，完成时再同步调用 `apply()`；
- 暂停期间读过的 state 若发生变化，原本已完成的结果可能再次需要处理；
- 放弃预取时调用 `cancel()`，并按 API 契约丢弃状态不再确定的 composition。

### 1.11.4 的默认预取路径

PausableComposition 最初在 Runtime `1.8.0-alpha02` 作为实验性 API 加入，Compose 1.7 的稳定特性里还没有它。Foundation 的 Lazy 预取开关后来经历过调整：

- Foundation 1.10.6 因稳定性考虑把 `isPausableCompositionInPrefetchEnabled` 设为 `false`；
- Foundation 1.11.4 源码中的该 flag 为 `true`；
- `LazyLayoutPrefetchState` 在 flag 开启时调用 paused precomposition，并分别记录 resume、pause、apply 与 measure 的历史耗时。

<!-- gracker-diagram: ed13-08-paused-prefetch-lifecycle-and-steps -->
![未使用 item 的分段准备：完成并 apply 后才能使用](../../assets/diagrams/ch13/ed13-08-paused-prefetch-lifecycle-and-steps.png)

图：PausableComposition 只安排尚未使用的子 composition，典型为 Lazy 预取；普通 setContent 不会自动获得暂停语义，可见页面的常规重组也不会因此拆成多帧。反复 resume(shouldPause) 到完成，pause 在支持暂停的位置生效，apply 同步执行，完成且结果有效后才能使用；完成后、延迟 apply 期间 state 变化可能需要重新处理。后续的预取 apply 与预测量分别按请求和预算评估并更新步骤成本，这些步骤非任意可抢占。放弃则 cancel 并丢弃 composition；预取与可见帧共享 Main，这张图不保证 GPU 工作下降。

默认 Android 预取调度器在主线程用 `View.display.refreshRate` 估算并静态缓存 `frameIntervalNs`，之后各帧沿用这个缓存值。普通预算是 `max(0, max(frameStartTimeNanos, viewDrawTimeNanos) + frameIntervalNs - now)`。距上次 draw 超过两个缓存帧间隔时，首个请求可进入 idle 处理，把可用时间视为 `Long.MAX_VALUE`；处理一个请求后会重置 idle 状态。

Lazy 请求还会把剩余时间与该步骤的历史平均成本比较；urgent 请求只要求剩余时间为正，可绕开平均成本阈值。resume / pause 的停止点也由可暂停函数划定，所以这是一种启发式安排，对主线程占用给不出硬时限。

<!-- gracker-diagram: ed13-08-prefetch-budget-and-thresholds -->
![缓存帧间隔估算预算，再按请求类型决定是否执行](../../assets/diagrams/ch13/ed13-08-prefetch-budget-and-thresholds.png)

图：固定 Foundation 默认 Android 预取调度器：View.display.refreshRate 估算并静态缓存 frameIntervalNs，普通 available = max(0, max(frameStartTimeNanos, viewDrawTimeNanos) + frameIntervalNs - now)。距上次 draw 超过两个缓存间隔时首个请求可按 idle 处理，可用时间取 Long.MAX_VALUE，执行一个请求后重置 idle。普通步骤要求可用时间超过历史平均成本，urgent 只需正值。暂停位置与非分段步骤仍可超估算；这里的预算既没有读 preferred frame deadline，也不按实时刷新率逐帧计算，更谈不上硬时限。

这套调度没有直接读取 `Choreographer.FrameData.getPreferredFrameTimeline().getDeadlineNanos()`。`availableTimeNanos()` 只是 Compose Foundation 当前对剩余时间的估算，和平台提供的 frame deadline 是两个来源。

上述公开 Java API 从 Android 13（API 33）起可用；Android 12 起可采集系统 FrameTimeline，两者的版本起点不同。`FrameData` 与 `FrameTimeline` 对象只在 `VsyncCallback.onVsync()` 回调内有效，需要留存时，我们要在回调中复制 deadline 等数值。

## 互操作：按 Surface 拓扑分类

`AndroidView` 或 `ComposeView` 只说明 UI 框架如何嵌套；图形管线走哪条路，我们还要确认四件事：谁生产 buffer、谁消费 buffer、是否新建 Surface，以及 SurfaceFlinger 中是否出现独立 layer。

| 场景 | 常见 Producer / Surface | 管线判断 |
| --- | --- | --- |
| Compose 中嵌普通 `TextView`、`ImageView` | 仍由 App Window HWUI Producer 生成窗口 buffer | 单一标准 App Window 路径 |
| View 树中嵌普通 `ComposeView` | 仍由 App Window HWUI Producer 生成窗口 buffer | 单一标准 App Window 路径 |
| `AndroidView` 内含 `SurfaceView` | 子内容通常有独立 BufferQueue / SurfaceControl layer | 多 Surface 混合路径 |
| `AndroidView` 内含 `TextureView` | 独立 Producer 先写 SurfaceTexture，再作为纹理进入 App Window | Producer 独立，但常回到 App Window 合成 |
| 视频、相机、WebView 或厂商组件 | 取决于内部采用 SurfaceView、TextureView、SurfaceTexture 或软件绘制 | 必须用 dumpsys/trace 验证 |

### AndroidView 的职责范围

`AndroidViewHolder` 把 Compose Constraints 转成 View MeasureSpec，按其适配规则测量传统 View，并在 Compose placement 中调用 View layout。普通 View invalidation 经 holder 传播到 Compose 绘制范围；内容在宿主 draw 链中绘制。这层包装本身不创建独立 Surface，实际成本和显示对象仍取决于内部 View；嵌入 SurfaceView / TextureView 时要另查其 Producer。

<!-- gracker-diagram: ch13-08-36-android-view-adapter -->
![AndroidViewHolder 的布局和绘制适配](../../assets/diagrams/ch13/ch13-08-36-android-view-adapter.png)

图：holder 连接两套布局协议，并把普通 View 的内容放回宿主 draw 链。包装本身不创建 Surface；内部若含独立 Producer，需另查其生命周期和同步。

### ComposeView 的 root 与状态归属

每个已创建内容的 ComposeView 都有自己的 composition root 与 AndroidComposeView 宿主，但 state 的所有权由应用决定。未显式指定 parent context 时，宿主会查找 View tree composition context，或取得可共享的 window Recomposer；重挂载、销毁和生命周期策略仍各自管理。所以 root 的数量说明不了状态隔离，每个 root 也未必独占 Recomposer。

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

从 FrameTimeline 的 expected/actual slice（期望帧与实际帧时间片）或目标 jank 帧出发，我们先记录 frame token（关联同一帧的标识）、时间区间和刷新率。60 Hz 的名义间隔约为 16.67 ms，120 Hz 约为 8.33 ms，但应用实际可用的预算还受回调相位、deadline、buffer 压力与系统调度影响。单凭刷新率，算不出 Composition、Layout 和 Drawing 各有多少时间。[来源: Perfetto，FrameTimeline；Choreographer.java:1385–1402]

### 再沿线程和队列逐段检查

我们按下面顺序检查：

1. **Main thread**：检查目标 `Choreographer#doFrame` 内是否出现 composition、snapshot apply、measure/layout、display-list recording、GC、Binder 或业务代码。
2. **Compose scope**：trace 若没有 composition 细节，确认匹配依赖基线的 runtime-tracing、编译器支持与采集配置。正式性能比较使用 non-debuggable / profileable 构建；终端采集还需配置相应 track_event 数据源。缺少 slice 只说明这件事没被采到，重组有没有发生要另找依据。
3. **RenderThread**：检查 `DrawFrame`、tree sync、`dequeueBuffer` 等等待，以及线程处于 runnable 却未获得 CPU 的调度空档。整段 RenderThread slice 的时长要拆开看，GPU 时间以 GPU completion、fence 或 GPU counter 为准。
4. **GPU / fences**：有 GPU counters、GPU completion 或 fence 时，再判断复杂绘制 path、过度离屏、像素填充、纹理上传或频率限制。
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

`derivedStateOf` 观察输入并缓存派生计算；下游读者最终按派生结果及其相等策略处理失效，本身仍有观察与计算成本。它适合输入高频变化、读者关心的输出低频变化的场景，例如由滚动位置得到“是否显示返回顶部”。源 state 的写入频率不受它影响；创建时通常还应 remember 合适实例，并用 benchmark 验证收益。

<!-- gracker-diagram: ch13-08-43-derived-state -->
![derivedStateOf 的输入与输出频率](../../assets/diagrams/ch13/ch13-08-43-derived-state.png)

图：高频输入映射到低频派生结果，读者只关心输出语义的变化。源 state 仍照常写入；派生观察和计算有成本，实例与相等策略要匹配用途。

## 版本演进：平台与 Compose 分开记

| 时间/版本 | 相关变化 |
| --- | --- |
| Compose 1.0（2021） | AndroidComposeView、LayoutNode、Snapshot 与基础硬件加速接入进入稳定版 |
| Runtime 1.8.0-alpha02（2024-09） | 加入实验性 PausableComposition，供可暂停的子 composition 使用 |
| Kotlin 2.0.20 | Strong Skipping 默认启用；这是编译器边界 |
| Foundation 1.10.6 | Lazy 预取的 PausableComposition flag 因稳定性问题暂时默认关闭 |
| Runtime 1.11.0 | 用于保存 composition group 与节点关联的新 SlotTable/link-buffer 内部实现仍处于实验阶段且默认关闭；旧实验性 concurrent recomposition API 已移除 |
| Compose 1.11.4 / BOM 2026.06.01 | Jetpack 基线；Foundation 源码中 Lazy PausableComposition 预取 flag 为 `true` |
| Android 17 / API 37 | 平台上限；标准 App Window 仍走 ViewRoot/HWUI/RenderThread/SurfaceFlinger |

和 Android 17 同期可用的 Compose 版本由应用带入，系统里没有内置的一份。Compose Runtime/UI/Foundation 由应用依赖决定，同一台 Android 17 设备上可以运行由不同 Compose 版本构建的应用。

## 常见误区

### “每个 Composable 都对应一个 RenderNode”

Composable 对应函数调用与 composition group，LayoutNode 是 UI 节点，RenderNode/GraphicsLayer 是绘制复用单位，三者没有一一对应关系。普通 LayoutNode 的绘制内容通常录入最近的所属 layer。

### “Compose 的 FrameCallback 会直接 measure、layout、draw”

AndroidUiFrameClock / AndroidUiDispatcher 执行等待帧的 onFrame；默认窗口布局与绘制由 traversal 接入：按需 onMeasure / onLayout，接着 ThreadedRenderer.draw 更新 display list（期间可能进入 dispatchDraw），最后 syncAndDrawFrame。顺序上 dispatchDraw 发生在 ThreadedRenderer.draw 之内，SubcomposeLayout 的 measure-time composition 也须另看。

### “graphicsLayer 一定创建离屏纹理”

graphicsLayer 建立的是 layer 本身。平移、缩放、旋转等属性通常可以由 RenderNode 处理；Offscreen 策略、特定 alpha 语义、RenderEffect、BlendMode 或 ColorFilter 才可能需要中间 buffer。

### “RenderThread slice 就是 GPU 时长”

RenderThread 负责准备和提交 GPU 工作，也可能等待 buffer 或 fence。GPU 可以异步执行，实际执行时长必须结合 GPU completion、counter 或 fence 判断。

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
| Lazy 预取 flag 与分段执行 | Compose Foundation 1.11.4 [`ComposeFoundationFlags.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/ComposeFoundationFlags.kt)、[`LazyLayoutPrefetchState.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/LazyLayoutPrefetchState.kt) 与 [`PrefetchScheduler.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/androidMain/kotlin/androidx/compose/foundation/lazy/layout/PrefetchScheduler.android.kt) |
| ViewRoot 到 HWUI 提交 | AOSP Android 17 [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)、[`ThreadedRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java) 与 [`HardwareRenderer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/HardwareRenderer.java) |
| RenderThread 到窗口 buffer | AOSP Android 17 [`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)、[`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp) 与 [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp) |
| SurfaceFlinger 与 HWC | AOSP Android 17 [SurfaceFlinger FrontEnd](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/FrontEnd/) 与 [`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp) |
| 内核机制边界 | ACK `android17-6.18-2026-06_r6` [`sched/core.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c)、[`dma-buf.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c) 与 [`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c) |

Compose 版本可以在 Android Developers 的 [Compose BOM 页面](https://developer.android.com/develop/ui/compose/bom)、[BOM 映射表](https://developer.android.com/develop/ui/compose/bom/bom-mapping) 与 [Compose Runtime release notes](https://developer.android.com/jetpack/androidx/releases/compose-runtime) 交叉核对。平台源码以 `android-17.0.0_r1` 固定标签为准，持续变化的开发分支顶替不了它。

## 总结

Compose 渲染性能的排查先分成两块职责：Compose 负责内容生成，Android 图形栈负责窗口合成；落到具体动作，再拆成三层：

1. **Compose 层**：Snapshot 失效范围、Recomposition、Layout、Drawing、GraphicsLayer 与 Lazy 预取；
2. **App Window 层**：ViewRoot traversal、UI display-list recording、RenderThread、Skia/GPU 与 BLAST BufferQueue；
3. **系统合成层**：SurfaceFlinger latch、LayerSnapshot、HWC/RenderEngine 和 present。

普通 Compose 页面仍通过标准 App Window 生产 buffer。Compose 决定窗口内容如何生成；独立 Surface、GPU fence、SurfaceFlinger 合成与显示时序则要沿 Android 图形栈取证。我们把阶段、线程、buffer 和 present timeline 放在同一时间轴上，才能判断慢帧发生在 recomposition、布局、display-list recording、GPU、队列还是系统合成。
