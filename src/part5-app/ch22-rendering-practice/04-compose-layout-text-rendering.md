---
title: Compose 布局、测量与文字渲染
chapter: '22.4'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
tags:
  - compose
  - layout
  - measurement
  - intrinsic
  - 文本渲染
  - 实践
related_chapters:
- '22.3'
- '22.7'
- '22.2'
- '22.1'
- '2.3'
last_verified: '2026-12-23'
last_idle_audit_at: '2026-12-23T22:47:28+08:00'
last_verified_against: AOSP android-17.0.0_r1；Compose UI、Runtime 与 Foundation 1.12.0 源码（发行范围终点 963bf914f78b389bdddef0da7f36bee19d897274）；Benchmark 1.5.0 源码
confidence: medium-high
sources:
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/LayoutNode.kt
- type: official
  path: https://developer.android.com/jetpack/compose/layout
  note: 历史地址；2026-08-15 返回 404，现行入口见下一项
- type: official
  path: https://developer.android.com/develop/ui/compose/layouts
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-ui#1.11.4
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.11.4
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-ui#1.12.0
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.12.0
- type: official
  path: https://developer.android.com/develop/ui/compose/phases
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/tracing
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/LayoutNode.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/MeasurePassDelegate.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/MeasureAndLayoutDelegate.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/NodeChain.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/SubcomposeLayout.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/LookaheadScope.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/RemeasurementModifier.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/tooling/ComposeToolingFlags.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/LazyLayoutMeasureScope.kt
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-ui
- type: official
  path: https://developer.android.com/develop/ui/compose/text/configure-layout
- type: official
  path: https://developer.android.com/develop/ui/compose/text/fonts
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/stability
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/stability/strongskipping
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-instrumentation-args#fullTracing
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: androidx-source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.5.0/benchmark-common-1.5.0-sources.jar
- type: androidx-source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar
- type: androidx-source
  path: https://dl.google.com/dl/android/maven2/androidx/compose/runtime/runtime-tracing/1.12.0/runtime-tracing-1.12.0-sources.jar
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/ComposeView.android.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/Recomposer.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/LazyLayout.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/LazyDsl.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/runtime/runtime-annotation/src/commonMain/kotlin/androidx/compose/runtime/Stable.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/runtime/runtime-annotation/src/commonMain/kotlin/androidx/compose/runtime/Immutable.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/SpanStyle.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/TextStyle.kt
- type: androidx-source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/draw/DrawModifier.kt
- type: android-kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/BasicText.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/TextAutoSize.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/TextStringSimpleNode.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/TextAnnotatedStringNode.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/ParagraphLayoutCache.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/MultiParagraphLayoutCache.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/TextMeasurer.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-text/src/androidMain/kotlin/androidx/compose/ui/text/android/TextLayout.android.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/AnnotatedString.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-util/src/androidMain/kotlin/androidx/compose/ui/util/AndroidTrace.android.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/BasicText.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/TextAutoSize.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/TextStringSimpleNode.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/TextAnnotatedStringNode.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/ParagraphLayoutCache.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/MultiParagraphLayoutCache.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/TextMeasurer.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/androidMain/kotlin/androidx/compose/ui/text/android/TextLayout.android.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/AnnotatedString.kt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-util/src/androidMain/kotlin/androidx/compose/ui/util/AndroidTrace.android.kt
- type: legacy
  path: https://developer.android.com/jetpack/androidx/releases/compose-ui
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/LayoutNode.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/MeasurePassDelegate.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/MeasureAndLayoutDelegate.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/NodeChain.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/SubcomposeLayout.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/LookaheadScope.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/RemeasurementModifier.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/tooling/ComposeToolingFlags.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
- type: legacy
  path: https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/LazyLayoutMeasureScope.kt
  availability: preserved from previous_sources during the 2026-08-24 frontmatter migration; not treated as current evidence
consolidated_from:
- src/part5-app/ch22-rendering-practice/34-compose-subcompose-layout-performance.md
- src/part5-app/ch22-rendering-practice/19-compose-layout-measurement.md
- src/part5-app/ch22-rendering-practice/20-compose-text-performance.md
last_consolidated_at: '2026-08-24'
---

# Compose 布局、测量与文字渲染

排查一个 Compose 界面的布局开销，我们最终要回答三个问题：哪个状态读取触发了布局、哪些节点重新测量或放置、这些工作有没有让目标帧错过显示截止时间。重组是 Compose 因状态变化而重新执行部分可组合函数的过程，它解释的是组合阶段；要看清布局本身的工作，还要顺着测量和放置往下查。

> 源码基线：AOSP `android-17.0.0_r1`（Android 17 / API 37）；内核参考标签 `android17-6.18-2026-06_r6`，设备可能使用其他内核分支；Compose UI、Runtime 与 Foundation 1.12.0，发行范围终点 `963bf914f78b389bdddef0da7f36bee19d897274`。

两条版本线各管一段：Android 版本决定宿主 View 与系统显示路径，Compose 依赖版本决定 `LayoutNode`、Modifier 节点、前瞻布局（lookahead）和跟踪事件的形态。Compose UI、Compose Runtime 与 Compose Foundation 独立发布，所以分析报告要一并记录 Compose BOM（统一声明 Compose 库版本的物料清单）、Kotlin 版本和 Compose Compiler 插件。

布局耗时、优化百分比和重组阈值都要按场景来定：帧预算随刷新率变化，布局成本还受节点数量、文本、约束、设备性能、编译状态和业务数据影响。所有收益都要回到目标场景中测量。

Compose 布局由约束、测量和放置组成，`SubcomposeLayout` 可以把部分组合推迟到测量或放置时执行。文本频繁变化时，除了看父子节点的布局，还要看字体解析、整形、换行、段落布局和绘制。

## 约束、测量、放置与 Subcompose

### 一、Compose 布局处在整帧的什么位置

在 Perfetto 里看到 `AndroidOwner:measureAndLayout` 或 `Compose:measure` 时间片变长时，我们要判断的是：这次布局为什么发生、范围多大、上一轮的结果是否还能复用。这一部分就沿这条线索展开。

#### 1. 组合、布局、绘制三个阶段

Compose 官方文档把一次 UI 更新分成三个阶段：

1. **组合（Composition）**：执行需要运行的 Composable；Composable 是由 `@Composable` 标记、用来描述界面的函数。组合会创建或更新 UI 树。
2. **布局（Layout）**：测量节点尺寸，再放置节点位置。测量和放置各有自己的重启作用域。
3. **绘制（Drawing）**：让需要重绘的节点向 Canvas 发出绘制操作。

重启作用域是状态变化后可以单独重新执行的一段代码。这三个阶段描述的是状态依赖和可跳过的工作。一次变化落在哪一段，由状态的读取位置决定：某个状态只在绘制代码中读取时，变化可以只触发绘制；状态在放置代码中读取时，局部节点可以只重新放置。组合结果和尺寸约束都没变时，测量可以复用已有结果。

我们把 Compose 各阶段和标准应用窗口路径放到同一条时间线上，位置关系如下图。图中的 Snapshot 是 Compose 的状态快照系统，负责在一致的状态视图中记录读取并通知变化。

状态读取连接到对应的失效阶段；后续阶段是否需要执行由输出、约束和依赖共同决定。

<!-- gracker-diagram: a235-01-phase-dependencies -->
![读取依赖分别连接到组合、测量、放置与绘制](../../assets/diagrams/ch22/a235-01-phase-dependencies.png)

图：四条状态箭头表示不同读取位置；横向链是可能继续发生的阶段，不表示每次变化全部重跑。

Compose 用的仍是标准显示路径：`ComposeView` 和 `AndroidComposeView` 仍在 `ViewRootImpl` 管理的 View 树中。HWUI 是 Android 的硬件加速二维渲染库，`RenderThread` 是执行其中部分渲染工作的线程，二者把应用窗口内容写入图形缓冲区。缓冲区随后经过 BLAST BufferQueue（窗口缓冲区与事务协调队列）、SurfaceFlinger（系统合成服务）和 HWC（Hardware Composer，硬件合成接口）进入显示流程。

这条分界也划定了归因范围：Compose 布局变慢属于应用侧原因。`queueBuffer()` 表示应用提交图形缓冲区；它之后的排队、合成和显示等待，我们要沿标准渲染路径单独分析，与 Compose 测量耗时分开统计。

#### 2. Android 宿主如何调用 Compose 布局

Compose UI 1.12.0 的 `AndroidComposeView` 提供了几处明确入口：

- `onMeasure()` 会在根节点尚未挂载时先完成挂载，再把 View 的 `MeasureSpec`（父 View 传入的测量要求）转成 Compose `Constraints`（宽高最小值与最大值），更新根约束并调用 `measureOnly()`。
- `onLayout()` 调用 `measureAndLayout()`，完成仍待处理的测量与放置。
- `dispatchDraw()` 在绘制前再次处理待完成的 `measureAndLayout()`，随后调用根 `LayoutNode.draw()`。
- `onRequestMeasure()` 和 `onRequestRelayout()` 把节点失效交给 `MeasureAndLayoutDelegate`，再决定调用 View `requestLayout()` 还是 `invalidate()`。

`ViewRootImpl` 组织宿主 View 的测量、布局和绘制，硬件加速路径再由 `ThreadedRenderer` 进入 HWUI。组合和 View 遍历之间没有固定的先后关系：`ComposeView` 在挂载时可以创建组合，`onMeasure()` 也会检查组合是否已创建；后续重组可由 `Recomposer` 的帧时钟驱动，出现在 View 遍历之外，而 `SubcomposeLayout` 可以在测量或放置时按需组合。

所以在 Perfetto 里看到组合事件时，我们先看它落在哪个调用区间，再对照 `AndroidOwner:*`、`performTraversals()` 和 `syncAndDrawFrame()`。如果子组合嵌在布局时间片里，两段时长就有重叠。

### 二、测量与放置的重启作用域

#### 1. 状态读取位置决定失效范围

布局工作从宿主入口进来之后，我们接着要弄清的是：一个状态变了，哪些节点会重新测量或放置。这取决于读取该状态的代码处在哪个阶段，下表按读取位置列出直接失效范围。

| 状态读取位置 | 变化后的直接工作 | 可能继续发生的工作 |
| --- | --- | --- |
| Composable 函数体 | 重新组合读取者 | 组合结果改变后可能测量、放置和绘制 |
| `MeasureScope.measure()` | 重新测量对应节点 | 尺寸变化后父节点、放置和绘制可能更新 |
| `layout {}`、`Modifier.offset {}` | 重新执行放置 | 位置变化后绘制更新；局部测量可跳过 |
| `drawBehind`、`drawWithContent`、`Canvas` | 重新绘制 | 组合和布局可以跳过 |

同一个状态对象在不同阶段读取，触发的工作可能不同。`rememberSaveable` 改变的只是状态在 Activity 重建或已保存状态恢复时的存活方式，读取阶段照旧；失效范围始终由读取 `value` 的代码位置决定。

这段代码把高频位移状态推迟到放置用的匿名函数中读取，省略的只有导入语句。

```kotlin
@Composable
fun PlacementOffset(
    offsetYPx: () -> Int,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit,
) {
    Box(
        modifier = modifier.offset {
            IntOffset(x = 0, y = offsetYPx())
        },
        content = content,
    )
}
```

调用方把 `LazyListState` 或动画状态包装成 `offsetYPx`。该值变化时，读取落在放置步骤，这次读取本身不会让当前节点重新执行组合和测量。父子坐标依赖、对齐线或其他状态仍可能让相邻节点进入布局，最终以系统跟踪为准。

#### 2. 单遍测量规则

普通 Compose 布局遵守单遍测量规则：父节点给子节点一组 `Constraints`，每个 `Measurable`（尚未测量的子节点接口）在当前布局过程里只允许调用一次 `measure()`；调用返回 `Placeable`，保存测得的宽高，供放置阶段使用。父节点据此决定自身尺寸，再在 `layout(width, height) {}` 中放置子节点。若对同一个子节点用两组约束连续测量，会触发运行时错误。

以下自定义列布局展示一遍测量和一遍放置的完整结构，代码省略导入语句。

```kotlin
@Composable
fun OnePassColumn(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    Layout(
        content = content,
        modifier = modifier,
    ) { measurables, constraints ->
        val childConstraints = constraints.copy(minWidth = 0, minHeight = 0)
        val placeables = measurables.map { measurable ->
            measurable.measure(childConstraints)
        }

        val desiredWidth = placeables.maxOfOrNull { it.width } ?: 0
        val totalHeight = placeables.sumOf { it.height.toLong() }
        require(totalHeight <= Int.MAX_VALUE) { "Column height exceeds Int coordinates" }
        val desiredHeight = totalHeight.toInt()

        val width = constraints.constrainWidth(desiredWidth)
        val height = constraints.constrainHeight(desiredHeight)

        layout(width, height) {
            var y = 0
            placeables.forEach { placeable ->
                placeable.placeRelative(x = 0, y = y)
                y += placeable.height
            }
        }
    }
}
```

示例只接受 Int 能表示的总高度，超出的会被拒绝。父约束仍可能限制外框尺寸，内容溢出是否裁剪由调用者决定。测量代码必须保存 `Placeable`，放置阶段要用，为此创建一个列表，属于这个实现的明确成本。频繁执行的布局代码，我们先减少重复测量、无用节点和昂贵计算。必要的状态对象照常保留，用不着为了“零对象”去删。

#### 3. 对齐线依赖

`FirstBaseline` 等 `AlignmentLine`（对齐线）让子节点向父节点报告基线一类内部参考坐标。父节点在测量或放置阶段读取对齐线时，Compose 会记录依赖；子节点的对齐线变化后，对应父节点需要重新测量或放置。

文本基线、复杂表格和自定义对齐布局经常出现这种依赖。所以我们看到父节点重新布局时，除了检查传入约束，还要检查是否读取了对齐线。

### 三、测量结果如何复用

#### 1. 复用条件由约束和失效标记共同决定

Compose UI 1.12.0 的 `MeasurePassDelegate` 是处理常规测量的内部委托类，其 `remeasure()` 直接给出复用条件：

- `layoutNode.measurePending == true`：执行 `performMeasure()`；
- 本次 `Constraints` 与 `measurementConstraints` 不同：执行 `performMeasure()`；
- 两者都不成立：当前节点复用已有尺寸，同时检查子树中是否还有待测量节点。

`performMeasure()` 会清除当前节点的 `measurePending`，并通过 Snapshot 观察器记录测量代码读取了哪些状态。测量完成后通常会把放置标记为待处理。

这套机制跨帧保存上次约束和结果，作用范围比“同一帧缓存一个 `MeasureResult`”大。约束相同时，当前节点只有在没有待测量标记的情况下才复用已有尺寸，子树里则仍可能有工作：子节点可能因自己的状态读取而失效，`forceMeasureTheSubtree()` 会处理这些待测量节点。所以我们看到一次“复用”，还要接着看子树里有没有待测量节点。

#### 2. 测量与放置使用不同标记

`LayoutNode` 通过内部委托对象维护两组主要状态：

- `measurePending`：节点尺寸需要重新计算；
- `layoutPending`：节点或子节点位置需要重新计算。

`MeasureAndLayoutDelegate` 把待处理节点放进按树深排序的集合。父节点已经处于测量待处理状态时，子节点通常不用再作为独立根重复登记。子节点测量后尺寸发生变化，依赖它尺寸的父节点会继续更新。未放置或停用的节点会保留待处理标记，但不会无条件触发一轮完整树遍历。

失效传播没有固定的逐级父节点路径，我们要同时看这几项：节点是否被放置、父节点上次是在测量还是放置代码里使用子节点、尺寸是否变化，以及是否存在前瞻布局或对齐线依赖。

#### 3. `@Stable` 与布局缓存

`@Stable` 与 Compose Compiler 的稳定性推断，影响的是 Composable 能否跳过。`MeasurePassDelegate` 的约束比较、`measurePending` 的清除，都不受它直接控制。减少重组可能让相同的 Modifier、测量策略和节点结构继续复用，从而间接减少布局失效；标注错误时，UI 还可能漏更新。

排查时我们要分开看：

- Compose Compiler 报告列出哪些 Composable 可以跳过，Layout Inspector（Android Studio 的布局检查器）显示观察期间的重组和跳过次数；
- Compose 布局跟踪事件标出测量与放置区间，要定位具体节点还需结合调用栈或自定义标记；
- FrameTimeline（把应用帧与显示截止时间对应起来的 Perfetto 数据源）回答“这些工作是否影响目标帧”。

### 四、固有尺寸（Intrinsic）查询

#### 1. 固有尺寸查询的时机

`minIntrinsicWidth()`、`maxIntrinsicWidth()`、`minIntrinsicHeight()` 和 `maxIntrinsicHeight()` 用于在最终约束尚未确定时询问内容所需尺寸。官方文档明确说明：固有尺寸查询之后，同一个子节点仍只正式测量一次。父节点先查询固有尺寸，再根据结果生成最终约束，随后执行一次正式 `measure()`。

查询仍然需要计算。`IntrinsicSize.Min` 会递归询问相关子树，文本固有尺寸可能需要计算段落宽高，自定义 `MeasurePolicy` 的默认实现还会复用测量逻辑做近似。我们估算这项成本时，要看布局实现、查询方向、节点数量和内容；随树深线性增长的 `O(depth)`、指数增长、“一次完整子树测量”这类统一公式，在这里都对不上。

#### 2. 默认固有尺寸实现

自定义 `Layout` 没有覆写固有尺寸方法时，`MeasurePolicy` 会提供近似的默认实现。它对部分布局足够，但对需要在约束上做特殊协商的布局可能返回不合适的结果。

需要精确的固有尺寸语义时，应只覆写会被父节点查询的方法，并保证：

- 与正式测量的尺寸语义一致；
- 同一输入返回稳定结果；
- 不访问网络、磁盘或可变业务集合；
- 文本、密度和字体缩放变化后不会复用旧值；
- 基准测试覆盖真实内容长度和字体配置。

如果我们把固有尺寸结果缓存在业务层，同样要面对失效问题：字体、区域设置、`Density`、`fontScale`、布局方向、文本内容和约束输入都可能改变结果。

#### 3. Subcompose 布局与固有尺寸查询

Compose UI 1.12.0 的 `SubcomposeLayout` 使用 `NoIntrinsicsMeasurePolicy`。错误消息明确列出 Lazy 列表、`BoxWithConstraints`、`TabRow` 等基于 Subcompose 的组件，我们看到这个报错时，原因就在这里：这些组件在测量时才决定要组合哪些内容，组合之前父节点还拿不到可靠的固有尺寸。

对 `LazyColumn` 使用 `height(IntrinsicSize.Min)`，查询一旦传到列表的测量策略就会抛出异常，拿不到列表总高度。要匹配父尺寸，可以让外层自定义布局控制测量顺序，或用能直接返回所需固有尺寸的尺寸 Modifier 避免向内查询。

### 五、Modifier 链怎样映射到 `LayoutNode`

#### 1. `LayoutNode` 与 `Modifier.Node` 是两层结构

`Modifier` 是 Compose 为界面元素附加布局、绘制、输入和语义行为的有序链。`LayoutNode` 持有对应的 `NodeChain`；Modifier 元素会创建或更新 `Modifier.Node`。实现 `LayoutModifierNode` 的节点还会获得 `LayoutModifierNodeCoordinator`，由这个协调对象在被包装内容的外层参与约束转换、测量和放置。

所以 `padding + background + clickable` 增加的是几个 Modifier 节点，`LayoutNode` 的数量照旧：

- `padding` 属于布局 Modifier，会参与约束和尺寸计算；
- `background` 属于绘制 Modifier，参与绘制；
- `clickable` 涉及输入、交互状态和语义；
- 多能力 Modifier 节点还可以通过委托同时提供多种行为。

长链仍会增加节点更新、遍历和对应能力的工作，我们分析这部分时按节点类型来看；布局树的层数仍按 `LayoutNode` 来数。

Compose UI 1.12.0 把 Modifier 元素差异比较所用的临时列表改为 `MutableObjectList`，并从根 `NodeChain` 统一复用缓冲区和遍历栈；这里的栈是暂存待展开 Modifier 的后进先出列表。这是减少临时集合分配的实现调整，Modifier 节点和链的顺序语义都保持原样。

#### 2. Modifier 顺序决定语义

Modifier 从外到内包装内容。`padding(16.dp).size(40.dp)` 与 `size(40.dp).padding(16.dp)` 接收和传递的约束不同，最终外部尺寸也可能不同。`clip().background()` 与 `background().clip()` 的绘制范围同样不同。

调整顺序属于 UI 行为变更，我们要先确认设计语义，再测性能。`Modifier.then()` 只负责连接两段 Modifier，合并相邻节点、减少节点数量这两件事都在它的职责之外。

#### 3. 自定义布局 Modifier 的频繁执行路径

`Modifier.layout { measurable, constraints -> ... }` 的测量匿名函数运行在布局阶段。这里适合执行：

- 约束变换；
- 一次子节点测量；
- 基于 `Placeable` 尺寸的整数计算；
- 返回稳定的放置块。

业务取数、排序、字符串解析、图片解码和日志格式化，我们要在布局前做完。`LayoutCoordinates` 表示节点在布局树中的坐标关系，测量结果要回到 `measure()` 去拿。

### 六、Subcompose 与 Lookahead 的额外工作

#### 1. Subcompose 把部分组合推迟到测量

`SubcomposeLayout` 允许测量匿名函数根据当前约束或可见范围调用 `subcompose(slotId, content)`，把部分组合推迟到测量阶段。Lazy 布局、`BoxWithConstraints` 和部分 Material 组件依赖这一能力。它们会复用槽位（用于标识一份子组合内容）和节点。我们评估每次测量的工作量时，按这一轮实际新增、复用、重新组合、测量和处置的槽位来算；以下变化常让这些槽位工作增加：

- 约束变化导致可见项目或布局分支变化；
- 槽位键不稳定，旧内容复用失败；
- 单个可见项目组合或测量很重；
- 预取、前瞻布局和正式布局在同一交互中叠加；
- 组件嵌套让一个外层约束变化影响多个 Subcompose 区域。

普通 `Layout` 适合子节点集合在组合阶段已经确定的场景。单纯把内容参数改成可组合匿名函数，得到的仍是普通 `Layout`；“测量时按约束选择组合内容”的能力要靠 `SubcomposeLayout` 提供。第七节继续说明 Subcompose 的槽位身份、复用和测量成本。

#### 2. Compose 1.12.0 使用 `LookaheadScope`

当前公开模型以 `LookaheadScope` 和 `approachLayout` 为主。`LookaheadScope` 会让范围内布局先计算目标尺寸与位置，再运行接近阶段，逐步接近目标。源码会创建一个只用于组织前瞻坐标的虚拟根节点，`content` 下面的普通 `Layout` 结构照旧。

把 Lookahead 简化成“每帧固定两次测量，耗时翻倍”，会看错它的工作量。源码分别维护 `lookaheadMeasurePending`、`lookaheadLayoutPending`、`measurePending` 和 `layoutPending`；`isMeasurementApproachInProgress()` 与 `isPlacementApproachInProgress()` 都返回 `false` 后，系统可以跳过不再需要的接近阶段。

适合 Lookahead 的场景包括共享元素转场、布局尺寸过渡和需要提前知道目标坐标的动画。静态页面没有目标布局过渡时，预计算本身并不是扩大 Lookahead 范围的理由。评估时我们要分别统计：

- `Compose:lookaheadMeasure`；
- `Compose:lookaheadLayout`；
- `Compose:measure`；
- `Compose:layout`；
- 动画期间创建、复用和绘制的节点数。

### 七、SubcomposeLayout：槽位身份、复用与实际成本

普通 `Layout` 在测量前已经拿到确定的 `Measurable`，`SubcomposeLayout` 则允许测量代码根据约束或兄弟尺寸调用 `subcompose(slotId, content)`。它适合 Lazy 布局、`BoxWithConstraints`、先测主体再决定覆盖层这类确有测量依赖的场景；组件“复杂”本身并不是换用它的理由。

`slotId` 是子组合的身份标识；子组合指 `SubcomposeLayout` 独立创建并管理的一组内容。同一逻辑槽位的 ID 在相邻测量中必须保持稳定，同一遍布局内每个 ID 只用一次。无参 `SubcomposeLayoutState()` 使用 `NoOpSubcomposeSlotReusePolicy`，默认不保留已经离场的槽位。直接传保留数量的构造方法已弃用，按数量保留时改用 `SubcomposeLayoutState(SubcomposeSlotReusePolicy(maxSlotsToRetainForReuse))`。自定义策略要分别定义保留哪些 ID、两个 ID 是否兼容。

Foundation 1.12.0 的 `LazyLayout` 用 `key` 标识列表项，用 `contentType` 判断槽位能否复用。`LazyLayoutMeasureScope.compose(index)` 在同一遍测量中按索引缓存 `Measurable` 列表。再次取到同一列表，和把同一个子节点再测一遍，是两回事：单遍测量规则照旧，同一个子节点在这一遍里只测一次。旧的实验性接口 `measure(index, constraints)` 已弃用，替代写法是 `compose(index).map { it.measure(constraints) }`。复用池容量也要按具体版本核对。

一次测量的成本来自实际请求的槽位数、内容是否失效、产生的节点数量和子树测量，固定“两趟”的说法对不上它，嵌套层数本身也未必带来指数增长。父约束变化会重新执行测量策略。若结构只在少数尺寸断点变化，可先归纳为紧凑或展开模式（compact / expanded），避免每个列表项各自套一层 `BoxWithConstraints`。

如果调用栈里出现 `NoIntrinsicsMeasurePolicy`，我们先找出哪一层发起了 `IntrinsicSize.Min/Max` 查询。只改正式测量时传入的约束，解决不了此前已经失败的查询。Compose UI 1.12.0 没有公开的 `@IntrinsicMeasurer` 注解可绕过这项限制。

`SubcomposeLayout` 嵌在 `LookaheadScope` 里时，接近阶段可以直接取回前瞻阶段已组合的子节点。只有接近阶段才需要的槽位，1.12.0 的 `approachSubcompose()` 还可能为它预组合内容。若约束决定子树结构，官方建议两遍都按前瞻约束选择结构。排查时我们分开记录两遍布局请求的槽位和新增的子组合，免得把两次请求都算成新组合。

前瞻布局和正式布局的耗时，我们要与 GPU 渲染分开统计。要知道子组合和测量各执行了几次，可以结合 Perfetto、自定义计数或最小对照实验，单看 Compose Compiler 报告和 Layout Inspector 不够。

### 八、`Remeasurement.forceRemeasure()` 的适用场景

`RemeasurementModifier` 在挂到布局节点时，通过 `onRemeasurementAvailable()` 交出该节点的 `Remeasurement`。常规业务更新走 Snapshot 失效。只有滚动中必须同步消费偏移并重新测量子节点这类复杂布局，才需要考虑 `forceRemeasure()`。

Compose UI 1.12.0 的 `LayoutNode.forceRemeasure()` 先请求重测，不另行调度下一轮布局。节点有 Owner 和上次约束时，它在调用线程同步调用 `owner.measureAndLayout(this, lastConstraints)`。这条路径会跳过已停用的节点；节点已放置且 `layoutPending` 为真时，还会重新放置。没有上次约束时，调用退回宿主的 `measureAndLayout()`，没有 Owner 时则宿主布局不会执行。

调用方应在 UI 线程使用这个入口，检查调用频率和帧内位置。`MeasureAndLayoutDelegate` 禁止在测量布局过程中重入，根约束尚未就绪时也不会执行测量块。Compose UI 1.12.0 没有公开的 `Modifier.remeasure` 便捷扩展。

<!-- gracker-diagram: a235-10-force-remeasure -->
![强制重测走附着 Owner 的同步入口](../../assets/diagrams/ch22/a235-10-force-remeasure.png)

图：常规业务用 Snapshot 失效；没有公开通用 remeasure Modifier 便捷扩展。

高频动画我们还可以按需求选择更晚的读取阶段：

- 尺寸改变：测量阶段读取；
- 位置改变：`offset {}` 或自定义放置块读取；
- 纯视觉位移、缩放、透明度：优先评估 `graphicsLayer`；
- 颜色和绘制参数：`drawWithContent`、`drawBehind` 或 `Canvas` 中读取。

后移读取以保住 UI 语义为前提：点击区域、父布局占位或可访问性范围必须随位置变化时，图层变换和布局位移给出的行为是不同的，这时按需求在两者之间选择。

### 九、怎样测量 Compose 布局成本

#### 1. 跟踪事件名称与颜色

布局成本先从跟踪事件看起。Compose UI 1.12.0 的 `AndroidComposeView` 会写入 `AndroidOwner:onMeasure`、`AndroidOwner:onLayout` 和 `AndroidOwner:measureAndLayout`。更细的 `Compose:*` 布局事件受 `ComposeToolingFlags.isVerboseTracingEnabled` 控制；该开关默认是 `false`，因为详细跟踪会增加运行开销。

需要这些详细事件时，我们要在专用诊断构建中选择加入 `ComposeToolingApi`，并在 Compose 库代码加载前把 `ComposeToolingFlags.isVerboseTracingEnabled` 设为 `true`。加载后再切换可能导致未定义行为。比较性能数据时，基线与实验组必须使用相同开关状态。观察时应区分两层事件：

- 宿主入口：`AndroidOwner:onMeasure`、`AndroidOwner:onLayout`、`AndroidOwner:measureAndLayout`；
- 开启详细跟踪后：`Compose:measure`、`Compose:layout`；
- 开启详细跟踪后：`Compose:lookaheadMeasure`、`Compose:lookaheadLayout`；
- 开启详细跟踪后，`AndroidOwner:onMeasure` 下的 `measureOnly()` 还可能出现 `Compose:lookaheadRemeasure`、`Compose:remeasure`。

最后两个时间片记录的是从根节点检查待测量工作的过程。开启详细跟踪后，只要待处理集合非空、根约束已就绪，`measureOnly()` 就会进入这两个跟踪区间。是否需要重测前瞻布局，要进入 `Compose:lookaheadRemeasure` 后才判断。看到这个名字，只说明根节点开始检查待测量工作了；单凭它判断不了有节点执行了前瞻测量，也数不出重测的节点数。

Perfetto UI 会给时间片（一段带开始时间和持续时间的跟踪事件）分配颜色；“测量”“警告”“超预算”这些含义读不进颜色里。我们分析时以名称、线程、开始时间、持续时间和调用上下文为准。

下面的 PerfettoSQL（Perfetto Trace Processor 使用的 SQL 方言）用于汇总 Compose UI 1.12.0 的布局时间片，并保留进程与线程维度。未开启详细跟踪时，查询仍可返回 `AndroidOwner:*`，但不会出现受开关控制的 `Compose:*` 结果。

```sql
SELECT
  p.upid,
  p.name AS process_name,
  t.utid,
  t.tid,
  t.name AS thread_name,
  s.name AS slice_name,
  COUNT(*) AS occurrences,
  ROUND(SUM(s.dur) / 1e6, 3) AS total_ms,
  ROUND(MAX(s.dur) / 1e6, 3) AS max_ms
FROM slice AS s
JOIN thread_track AS tt ON s.track_id = tt.id
JOIN thread AS t ON tt.utid = t.utid
LEFT JOIN process AS p ON t.upid = p.upid
WHERE s.dur >= 0
  AND s.name IN (
    'AndroidOwner:onMeasure',
    'AndroidOwner:onLayout',
    'AndroidOwner:measureAndLayout',
    'Compose:measure',
    'Compose:layout',
    'Compose:lookaheadMeasure',
    'Compose:lookaheadLayout',
    'Compose:remeasure',
    'Compose:lookaheadRemeasure'
  )
GROUP BY p.upid, p.name, t.utid, t.tid, t.name, s.name
ORDER BY total_ms DESC;
```

`slice.dur` 的单位是纳秒，查询把总时长和最大值换算成毫秒，并以 `upid/utid` 区分同名进程生命周期和线程。这是全条跟踪中已完成、非负区间的 inclusive 墙钟时长聚合，包含等待。宿主与内部阶段可能嵌套，父子区间的时长要分开看。分析特定交互时还要限定目标 `upid` 与时间窗口。聚合结果用于寻找工作量集中在哪类阶段；具体到某个 Composable 或 `LayoutNode`，还要回到对应帧和调用栈去核对。

#### 2. Layout Inspector 与 Compose Compiler 报告的覆盖范围

Layout Inspector 可以显示 Composable 的重组次数和跳过次数。Compose Compiler 报告中的 `restartable` 表示重组可以从这里开始，`skippable` 表示满足条件时可以跳过。报告还会列出参数稳定性。开启强跳过后，即便参数类型不稳定，传入同一个实例也可能跳过。反过来，参数没变，函数内部读取的状态变了，仍可能触发重组。这些信息说的是组合阶段；要推算节点测量次数，得另找依据。

排查掉帧时，我们先定位帧，再决定用哪种工具：

1. 用 Macrobenchmark（从应用进程外启动并测量完整场景的基准测试库）记录目标交互，保留每次迭代的跟踪文件。`FrameTimingMetric` 中的 `frameOverrunMs` 从 API 31 起可用，正值表示超时，负值表示提前完成。Benchmark 1.5.0 的 `frameDurationCpuMs` 从 UI 帧开始量到对应 RenderThread 区间结束，和两个线程的 Running CPU 时间之和是两回事。
2. 在 Android 12（API 31）及以上，用 FrameTimeline 对照同一帧的 Expected Timeline 和 Actual Timeline，再按帧标识关联 `doFrame`、RenderThread 和 SurfaceFlinger。这里看的是普通应用窗口，Perfetto 文档注明该方法不支持 `SurfaceView`。
3. UI 线程变长时查看 `AndroidOwner:*`、已开启的 `Compose:*` 与业务自定义跟踪事件。
4. 组合时间片变长再看 Layout Inspector、组合跟踪和 Compose Compiler 报告。
5. 布局时间片变长再检查约束变化、状态读取阶段、固有尺寸、Subcompose、Lookahead 和 Modifier 类型。
6. App 侧按时提交后，继续沿 RenderThread、BLAST、SurfaceFlinger 与 HWC 查找等待。

调试构建、热重载和 Layout Inspector 连接都会改变性能。用于性能判断的应用应设为 `profileable`（允许性能分析工具附加）且 `non-debuggable`（关闭调试运行时开销），并尽量接近发布版；设备、刷新率、数据、滚动手势和编译模式也要固定。

#### 3. 组合跟踪（Composition tracing）的覆盖范围

系统跟踪默认不会列出每个 Composable。我们要看函数级组合事件，先在应用模块加入 `androidx.compose.runtime:runtime-tracing`，版本可由 Compose BOM 管理。官方给出的 Android Studio 采集条件是 Flamingo 或更高版本、Compose UI 和 Compose Compiler 均至少 1.3.0、设备或模拟器至少 API 30。

在 Android Studio 以外采集时，还要看是谁启用 Perfetto SDK：

- 从终端录制：按[官方步骤](https://developer.android.com/develop/ui/compose/tooling/tracing#terminal)在应用模块加入 `androidx.tracing:tracing-perfetto` 和 `androidx.tracing:tracing-perfetto-binary`，在 Perfetto 配置中加入 `track_event` 数据源。启动应用，向目标应用的 `TracingReceiver` 发送 `androidx.tracing.perfetto.action.ENABLE_TRACING` 广播，再开始录制。
- 用 Macrobenchmark 录制：这两个额外依赖加在基准测试模块。Benchmark 1.5.0 默认关闭这项采集，可传入测试参数 `androidx.benchmark.perfettoSdkTracing.enable=true`。源码优先读取这个参数，未设置时才读取[文档中的兼容参数](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-instrumentation-args#fullTracing) `androidx.benchmark.fullTracing.enable`。冷启动时初始化跟踪会增加启动工作，两组测试要保持配置一致。

从 1.3.0 起，Compose Compiler 会向应用注入未混淆的跟踪字符串，保留它们会增加 APK 体积。若发布构建用收缩规则移除了这些调用和字符串，排查时要核对受测包是否也做了同样的处理。`runtime-tracing` 负责把组合事件交给 Perfetto SDK，不会替应用开启详细布局跟踪。测试报告里要分别记录它和 `ComposeToolingFlags.isVerboseTracingEnabled` 的配置。

Composable 的时间片记录的是组合函数从进入到返回的区间。要知道它生成的节点后来花了多少时间测量和绘制，仍要看对应阶段，必要时用自定义 `Trace.beginSection()`、最小复现或基准变体来定位。

### 十、排查案例的判断顺序

#### 场景 A：没有明显重组，滚动仍掉帧

1. 用 FrameTimeline 选中具体的卡顿帧。
2. 确认 UI 线程是否卡在 `AndroidOwner:measureAndLayout` 或 `Compose:measure`。
3. 对比本帧与正常帧的约束、可见项目数、Subcompose 槽位和图片/文本数据。
4. 检查高频状态是否在测量匿名函数中读取。
5. UI 线程没超时则转向 RenderThread、缓冲区反压和显示侧；反压表示生产缓冲区的速度超过后续消费速度，队列开始积压。

“重组次数正常”排除掉的只是组合工作的一部分；局部重测量、放置、绘制或系统后段等待，我们都要逐项排查。

#### 场景 B：父布局频繁重新测量

1. 确认子节点尺寸是否变化。
2. 检查父节点是否在测量匿名函数中使用该子节点，或读取了固有尺寸、对齐线。
3. 检查窗口尺寸、`Insets`（状态栏、导航栏或输入法占用的边缘区域）、字体缩放和约束是否变化。
4. 检查 Modifier 顺序是否改变了约束语义。
5. 对 Subcompose 组件确认槽位键和布局分支是否稳定。

父节点传入相同约束时，子节点自身失效仍可能触发局部重测量；子节点返回尺寸变化后，父节点可能继续更新。这两种情况我们要分开记录。

#### 场景 C：布局动画启用后成本增加

1. 分开统计前瞻布局与正式测量、放置的时间片。
2. 缩小 `LookaheadScope` 到需要目标坐标的子树。
3. 检查接近阶段的完成条件能否按时返回 `false`。
4. 区分尺寸动画和纯图层变换，确认点击区域与语义要求。
5. 用相同动画进度、帧数和节点数据比较前后的系统跟踪。

只比较平均帧率会掩盖少数长帧。`FrameTimingMetric` 的分位数能反映长帧耗时，却不含帧的位置。要找出动画在哪一帧变慢，我们打开对应迭代的跟踪文件，在 FrameTimeline 里定位。

### 十一、提交前检查清单

- [ ] 记录 Android 版本、Compose BOM、Compose UI、Kotlin 与 Compose Compiler 插件
- [ ] 用 FrameTimeline 确认目标帧已经错过截止时间
- [ ] 区分组合、测量、放置、绘制和 RenderThread
- [ ] 按名称、线程、开始时间、持续时间和调用上下文读 Perfetto 时间片
- [ ] 需要 `Compose:*` 布局事件时，在专用诊断构建中尽早开启详细跟踪，并让对照组使用相同配置
- [ ] 高频状态读取位于满足 UI 语义的最晚阶段
- [ ] 自定义 Layout 对每个子节点只调用一次 `measure()`
- [ ] 测量匿名函数不做业务 I/O（磁盘或网络读写）、解码、排序或日志格式化
- [ ] 固有尺寸查询有明确的尺寸语义和真实成本测量
- [ ] 不对 Subcompose 组件请求不受支持的固有尺寸
- [ ] Modifier 调整顺序前确认布局、绘制、输入和语义变化
- [ ] Modifier 节点与 `LayoutNode` 分开计数
- [ ] Subcompose 槽位键稳定，并限制测量期新增内容
- [ ] Lookahead 范围只包含需要目标布局的节点
- [ ] `forceRemeasure()` 只用于少数复杂布局的同步场景
- [ ] Macrobenchmark 使用接近发布版的可分析构建
- [ ] 应用侧按时提交后继续检查 HWUI、BLAST、SurfaceFlinger 与 HWC

## 字体整形、文本布局与绘制缓存

文本组件在测量时根据约束排版，再把测得的尺寸交给父布局。固有尺寸查询和后台预热都可能更早触发文字度量。判断能否沿用上次的排版结果，要看文本、字体、样式和约束变了没有。

即使重组次数没变，文本更新也可能慢在测量、字体解析、绘制或显示系统。同样的 `Text` 调用还可能进入两套不同的 Modifier 节点实现。排查时我们要同时回答：哪项输入变了、是否重新排版、目标帧在哪个阶段错过显示截止时间。

本部分涉及调度、缺页（访问尚未驻留内存页时由内核处理）或内存回收时，应核对被测设备实际内核与跟踪配置，文首标签只作源码参考；普通文本排版的结论，沿应用侧路径单独推导。

这一部分的耗时、提升比例和文本长度阈值同样按场景来定。文字内容、字体、语言、字形、断行、约束、设备、刷新率和编译状态都会改变结果，性能判断必须附带可复现的场景和系统跟踪。

### 一、Android 上的一段 Compose 文本怎样显示

这一节我们先把一段 Compose 文本从 `Text` 调用追到上屏，看清每一层各做什么；后面的缓存复用和成本判断，都建立在这条路径上。

#### 1. 从 `Text` 到 Android 文本布局

下面的流程图用于区分 Compose 文本排版与 Android 整帧显示。虚线后的 HWUI、BLAST、SurfaceFlinger 和 HWC 属于普通应用窗口（App Window）的显示流程。

节点选择先看输入与所需能力；段落缓存之后才进入平台文本布局和宿主显示链。

<!-- gracker-diagram: a235-14-text-node-gates -->
![String 简化节点有三个同时满足的条件](../../assets/diagrams/ch22/a235-14-text-node-gates.png)

图：回调、选择与自动字号有产品价值时保留；测试要记录具体节点路径，再追平台文本布局。

组合阶段把文本和样式传给文字 Modifier 节点。节点比较新旧输入，按需请求重新测量或重绘，`Paragraph`/`MultiParagraph` 负责文本测量与排版。Android 实现只在同时满足三个条件时才走适合单行简单文本的 `BoringLayout`：

- 系统判定文本适合简化路径；
- 内容不换行时所需的最大宽度不超过可用宽度；
- 没有基线偏移样式。

其余情况交给支持换行和复杂样式的 `StaticLayout`。

绘制结果记录到宿主 `ComposeView` 所在窗口，再沿普通应用窗口的显示流程提交。声明一个 `Text` 不会创建独立图形缓冲层（Surface）。

`TextLayout:initLayout` 时间片很长时，先对照线程调度，看这段时间里 UI 线程是在执行排版代码，还是中途没拿到 CPU。若延迟出在 RenderThread 或 SurfaceFlinger，继续调整重组稳定性通常解决不了那一帧。

#### 2. 普通 `String` 文本有专用实现

Compose Foundation 1.12.0 的 `BasicText(String, ...)` 在以下条件都满足时使用 `TextStringSimpleNode`：

- 未启用文本选择；
- 没有 `onTextLayout` 回调；
- 没有启用 `autoSize`。

这个节点使用 `ParagraphLayoutCache`，并且只在无障碍语义请求布局结果时创建完整的 `TextLayoutResult`。只要需要选择、`onTextLayout` 或自动字号，`BasicText` 就会把 `String` 转为 `AnnotatedString`，改用 `TextAnnotatedStringNode` 和 `MultiParagraphLayoutCache`。

业务上该有的能力照留：选择、布局回调和自动字号有明确产品价值时应保留；我们写性能报告时要把它们记为测试变量，避免把两种实现的结果混在同一组数据中。

#### 3. `AnnotatedString` 保存样式和注解，内联内容另行传入

`AnnotatedString` 可以携带 `SpanStyle`（作用于字符范围的样式）、`ParagraphStyle`、链接和 TTS（文字转语音）注解。内联内容通过 `inlineContent` 映射单独传给 `BasicText`，再解析为占位范围和对应的可组合子节点，`AnnotatedString` 自身并没有这个字段。`MultiParagraph` 会按段落样式拆分输入，并把各段的 `Paragraph` 结果组合起来；文本排版给出占位区域后，布局还要测量和放置对应子节点。

复杂度要看输入结构，字符数只是其中一个变量。两段等长文本可能因为语言、双向文本、表情符号（emoji）、字体回退、连字、断词、段落数量和字符范围样式分布不同而产生不同成本。我们准备基准数据时，应包含线上会出现的语言和标记结构。

### 二、布局缓存怎样判断能否复用

#### 1. 节点把布局属性与绘制属性分开处理

`TextStringSimpleNode` 和 `TextAnnotatedStringNode` 更新参数时，都会分别调用 `hasSameLayoutAffectingAttributes()` 与 `hasSameDrawAffectingAttributes()`。对应的失效范围如下：

| 变化 | 常见例子 | 节点动作 |
|---|---|---|
| 文本内容或文字注解变化 | 字符、字符范围样式、段落样式、占位内容 | 更新缓存输入，重新测量并重绘 |
| 影响布局的样式变化 | 字号、字重、字体、字距、行高、断行相关样式，以及 1.12.0 纳入布局比较的 `TextStyle.background` | 重新测量并重绘 |
| 布局参数变化 | 约束、`maxLines`、`minLines`、`softWrap`、`overflow`、布局方向、密度 | 重新计算或更新布局结果 |
| 字体异步解析完成 | 回退字体换成目标 `Typeface`（Android 字体对象） | 旧的固有尺寸结果过期，重新测量 |
| 只改变顶层 `TextStyle` 的绘制属性 | 前景色、画刷、阴影、文字装饰、绘制样式 | 保留排版，重绘 |
| 回调对象变化 | `onTextLayout`、占位内容回调、选择控制器 | 完整节点会请求重新测量 |

表中的回调项我们常会忽略。`TextAnnotatedStringNode.doInvalidations()` 把回调对象变化纳入测量失效条件。高频父级重组中反复创建语义相同、身份不同的回调，会增加无用的测量请求；Compose Compiler 对匿名函数的记忆规则还受构建版本和实际参数影响，应通过编译器报告确认。

Compose 1.12.0 还把 `softWrap` 显式传入 `ParagraphIntrinsics` 和 `TextLayoutInput`。是否允许软换行会参与固有尺寸和布局输入；修改它时，要按布局输入来对待。

#### 2. 宽度与高度变化对复用的影响

`ParagraphLayoutCache` 和 `MultiParagraphLayoutCache` 都先检查有没有旧结果、字体解析结果是否过期、布局方向是否变化。旧结果仍有效、方向没变时，`newLayoutWillBeDifferent()` 才比较约束：

- 约束完全相同，直接复用。即使上次 `didExceedMaxLines` 为真，也不会单凭这个标记重新排版。
- `minWidth` 或 `maxWidth` 变化，需要重新排版。
- 只有高度约束变化时，若新的 `maxHeight` 小于旧段落高度，或旧段落的 `didExceedMaxLines` 为真，就要重新排版；否则可以沿用旧段落。

例如，列表项宽度没变，父节点只放宽了高度上限，旧段落没有超过行数限制，新高度也能容纳它。此时 `MultiParagraphLayoutCache` 可以沿用原来的 `MultiParagraph`，同时按新约束生成 `TextLayoutResult`。所以收到 `onTextLayout` 回调，只说明节点生成了新的布局结果，文本有没有重新断行要另看约束。反过来，窗口尺寸、折叠状态或 Insets 变化时，我们要检查父布局传下来的宽度约束是否跟着变了。

更完整的 Compose 测量失效机制见前一部分“约束、测量、放置与 Subcompose”。

#### 3. 新对象与重新排版的关系

`TextAnnotatedStringNode.updateText()` 比较字符内容和注解内容。新建但内容相等的 `AnnotatedString`，仅凭对象身份不同是不会让文本布局失效的。`TextStyle` 也按布局属性和绘制属性比较。

不过，新建大对象仍会产生分配和内容比较。`remember` 适合缓存构造昂贵、输入稳定的富文本；一个只有少量字段的 `TextStyle` 通常不值得为了“避免重排”单独缓存。主题样式还依赖 `CompositionLocal`（沿组合树提供配置值的机制），错误的 `remember` 键可能让颜色或排版参数停留在旧主题。

#### 4. 字体结果是布局输入

Compose 的 `FontFamily.Resolver`（字体解析器）返回可观察的字体状态。使用异步字体时，首轮排版可以先采用回退字体；目标字体返回后，`hasStaleResolvedFonts` 会让旧缓存失效，文本重新测量。两种字体的字宽、基线和行高不同，周围布局也可能变化。

首屏或滚动基准应分别覆盖冷字体缓存与热字体缓存。下载字体还要记录字体提供方、证书、网络状态、回退顺序和失败处理；一次下载等待属于字体获取环节的成本，要与 Compose 布局成本分开记录。

<!-- gracker-diagram: a235-18-font-resolution -->
![异步字体返回会让旧排版过期](../../assets/diagrams/ch22/a235-18-font-resolution.png)

图：字体冷／热缓存与提供方、网络、回退条件分别记录；字体等待和主线程排版分开归因。

Foundation Android 1.12.0 另有可选的文本度量预热：`LocalBackgroundTextMeasurementExecutor` 默认是 `null`，应用提供 Executor 后，`BasicText` 只对满足该版本内部条件的文本安排后台任务。实现要求 API 28+、文本长度至少 8 且小于 1000 个 UTF-16 code unit、运行时报告至少 4 个处理器，处理器条件会缓存。这些是固定实现的入选门禁，和通用性能阈值是两回事。

任务按顺序求 `maxIntrinsicWidth` 与 `minIntrinsicWidth`，预热平台文字度量与断词相关缓存；主线程仍需按最终约束完成排版、布局与绘制。任务可能被 Executor 拒绝，预热也不保证命中或净收益，我们应连同竞争、分配与目标帧一起测量。源码见 [Foundation Android 1.12.0 归档](https://dl.google.com/dl/android/maven2/androidx/compose/foundation/foundation-android/1.12.0/foundation-android-1.12.0-sources.jar) 中的 `BasicText.android.kt`。

### 三、哪些输入容易增加文本工作量

#### 1. 换行和字体塑形

文本排版至少要处理字符到字形的映射、字体回退、双向文本、字距、断行和行度量。Android 的 `TextLayout` 只把满足简化条件、能在给定宽度内显示的文本交给 `BoringLayout`，其余情况由 `StaticLayout` 处理。

下面这些变化常使一次排版包含更多工作：

- 文本变长，或段落数量增加；
- 可用宽度变窄，换行候选增加；
- 同一段中混合多种字体、字号、语言或文字方向；
- 大量字符范围样式在相邻范围频繁切换；
- 开启断词、两端对齐或更复杂的换行策略；
- 表情符号和缺字触发额外字体回退；
- 占位内容需要和文字基线共同布局。

`maxLines` 和省略号可以限制输出行数与显示尺寸，但 Android 文本布局仍要确定可见部分如何断行和省略；收益是否随行数同比下降，要用目标文本测量。

#### 2. 自动字号的候选字号试排

Compose 1.12.0 的 `TextAutoSize.StepBased` 用二分查找寻找能放入约束的最大字号，每次用 `performLayout()` 试排。搜索结束后先按步长向下取整，只有再加一步不超过 `maxFontSize` 时，才会试排大一档的字号。步长超过整个字号范围时直接用 `minFontSize`。如果连最小字号都放不下，文本仍可能溢出。

试排结果也有复用条件：最后一次试排的字号与选定字号相同，且 `overflow` 一致，`MultiParagraphLayoutCache` 才能直接沿用这次结果。否则还要按选定字号排版。新的文本或约束仍可能触发多轮试排。

步长越小，候选空间越密。标题、按钮等少量短文本可以直接测量；长文档列表中大面积启用自动字号时，我们应记录试排成本以及尺寸变化是否影响父布局。产品只要求限制行数时，固定排版规则通常更容易预测。

<!-- gracker-diagram: a235-20-auto-size -->
![自动字号对多个候选执行试排](../../assets/diagrams/ch22/a235-20-auto-size.png)

图：字号搜索减少候选次数，不是只布局一次；尺寸变化还可能影响父布局。

#### 3. `onTextLayout` 的节点类型与反馈更新

`onTextLayout` 只在节点计算出新的 `TextLayoutResult` 时调用，适合读取行数、基线、溢出和坐标映射。回调非空会让普通 `String` 放弃简化节点；只为了长期日志就给每个列表项挂上回调，通常并不划算。

回调中写 Compose 状态时，我们要避免用布局结果持续改动影响本次布局的输入。例如，根据 `lineCount` 改 `maxLines`，新一轮测量又改变 `lineCount`，很容易形成反复更新。需要保存结果时，先比较旧值，并让回调对象保持稳定。

下面的示例用于读取最终尺寸，同时避免每次重组都换一个回调对象，也不会重复写入相同尺寸。

```kotlin
@Composable
fun MeasuredTitle(
    text: String,
    onSizeChanged: (IntSize) -> Unit,
) {
    val latestOnSizeChanged by rememberUpdatedState(onSizeChanged)
    val lastSize = remember { mutableStateOf<IntSize?>(null) }
    val textLayoutCallback = remember {
        { result: TextLayoutResult ->
            if (result.size != lastSize.value) {
                lastSize.value = result.size
                latestOnSizeChanged(result.size)
            }
        }
    }

    Text(
        text = text,
        maxLines = 2,
        overflow = TextOverflow.Ellipsis,
        onTextLayout = textLayoutCallback,
    )
}
```

`rememberUpdatedState` 让稳定回调读取最新的外部处理函数，`lastSize` 过滤相同结果。I/O、解析和网络上报这类工作交给受控的异步任务，外部函数保持轻量。

#### 4. 选择、链接和无障碍语义的额外工作

可选择文本需要选择控制器、手势、选择高亮和坐标查询。链接需要命中区域与交互状态，占位内容要参与测量和放置。无障碍服务请求 `getTextLayoutResult` 时，简化节点也可能创建完整布局结果。

这些能力各有明确职责，去留按产品需求逐项决定。我们做基准时要与线上功能一致，并分别测试无障碍服务开启、文本选择和链接交互；测试环境的差异应写入报告。

### 四、重组稳定性的适用范围

#### 1. 强跳过模式下的参数比较

把 `List<T>` 传给 Composable（由 `@Composable` 标记、用于描述界面的函数），在强跳过模式下已经不再等价于“父级重组时该函数一定执行”。强跳过模式是 Compose Compiler 的编译选项，它能把带不稳定参数的可重启 Composable 标记为可跳过；从 Kotlin 2.0.20 起，该模式默认开启。比较时我们这样看：已知不稳定参数按对象身份比较，稳定参数按相等性比较。若像 22.3 的 Kotlin 2.4.10 样例那样被判为 runtime / `Uncertain`，比较分支就要结合运行时稳定性位和生成代码来判断，集合接口名只能当参考。项目若关闭强跳过模式，规则会不同。

因此，排查清单至少要记录：

- Kotlin 与 Compose Compiler 插件版本；
- 强跳过模式是否启用；
- 编译器报告中的 `restartable`（可重启）、`skippable`（可跳过）与参数稳定性；
- 调用点传入的是同一集合实例还是每次新建；
- 目标 Composable 是否读取了会变化的状态。

相关诊断方法见 [22.3 Compose 性能、Compiler 与 Modifier.Node 诊断](03-compose-compiler-modifier-diagnostics.md)。

#### 2. `@Stable` 与 `@Immutable` 的契约

`@Immutable` 是作者对类型的承诺：实例构造完成后，公开属性和字段的值不再变化。编译器不会验证这项承诺。给类或接口加 `@Stable` 则要同时满足三个条件：同一对实例的 `equals()` 结果始终一致，公开属性变化时会通知组合，所有公开属性的类型也都稳定。违反契约会导致未定义行为，界面可能漏更新。

`@Stable` 也能标注函数或属性，此时承诺的是同样的输入得到同样的结果。这个约定只有在参数和结果本身是稳定类型、不可变类型或基本类型时才有意义。对包含大集合的模型，我们还要量一下逐项比较的成本；一次 `equals()` 可能比直接重组更慢。

数据类只有 `val` 也不一定满足条件：属性类型如果是普通 `List`、可变容器或来自未运行 Compose Compiler 的模块，编译器仍可能拿不到它的稳定性证明。可选办法包括使用受支持的不可变集合、把外部模型转换为 UI 模型，或在确认契约后通过稳定性配置文件声明编译器分析不了的类型。注解应排在验证之后。

#### 3. Lazy 列表的 key 与身份

`LazyColumn` 没有显式指定 `key` 时，默认用列表位置标识项目。插入、删除或移动项目后，位置可能变了。要让可复用的状态跟着同一项走，我们可以用稳定的业务 ID 做键。同级列表项的键必须唯一，在 Android 上还应能通过 `Bundle` 保存。即便键没变，文本内容变了仍要排版，富文本构造的成本也还在。

下面的示例用业务 ID 维护段落身份，同时复用主题提供的排版样式。这里没有为了一个轻量 `TextStyle.copy()` 强行增加 `remember`。

```kotlin
@Immutable
data class ParagraphUiModel(
    val id: Long,
    val text: String,
)

@Composable
fun ArticleBody(paragraphs: List<ParagraphUiModel>) {
    val paragraphStyle =
        MaterialTheme.typography.bodyLarge.copy(lineHeight = 26.sp)

    LazyColumn {
        items(
            items = paragraphs,
            key = ParagraphUiModel::id,
        ) { paragraph ->
            Text(
                text = paragraph.text,
                style = paragraphStyle,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
            )
        }
    }
}
```

`ParagraphUiModel` 只有不可变的基础类型，满足示例中的 `@Immutable` 契约。`List` 参数本身仍要结合强跳过规则判断。长文章使用 Lazy 布局按当前需要组合内容，其中还可能包括预取、复用缓存、固定和动画保留项；详细复用条件见 [22.2 RecyclerView 与 Compose LazyList 性能](02-recyclerview-compose-lazylist.md)。

### 五、怎样写富文本和自绘文本

#### 1. 缓存昂贵的富文本构造

解析 Markdown、匹配关键词或建立大量字符范围样式时，构造成本可能高于短文本排版本身。输入不变时可以在组合作用域缓存 `AnnotatedString`；输入来自后台解析器时，也可以先在后台线程生成不可变结果，再交给 Compose 展示。

下面的示例只在正文、匹配范围或强调色变化时重建富文本。范围来自业务解析结果，不在组合中重新执行正则表达式；`highlights` 及其条目须作为不可变快照传入，变化时提交新列表。原地修改同一个普通集合，`remember` 察觉不到这次变化。

```kotlin
@Immutable
data class HighlightRange(
    val start: Int,
    val endExclusive: Int,
)

@Composable
fun HighlightedParagraph(
    text: String,
    highlights: List<HighlightRange>,
) {
    val emphasisColor = MaterialTheme.colorScheme.tertiary
    val annotatedText =
        remember(text, highlights, emphasisColor) {
            buildAnnotatedString {
                append(text)
                for (range in highlights) {
                    if (range.start in 0..text.length &&
                        range.endExclusive in range.start..text.length
                    ) {
                        addStyle(
                            style = SpanStyle(color = emphasisColor),
                            start = range.start,
                            end = range.endExclusive,
                        )
                    }
                }
            }
        }

    Text(text = annotatedText)
}
```

颜色属于绘制属性，但它被写进 `AnnotatedString` 的字符范围样式，变更时会产生新的注解内容并更新文字节点。若颜色需要高频动画，我们可考虑把视觉效果放到更适合的绘制层；先确认高亮范围、无障碍和选择语义没有改变。

#### 2. `TextMeasurer` 的适用场景

普通 `Text` 已有节点级 `ParagraphLayoutCache` 或 `MultiParagraphLayoutCache`，无需再包一层 `TextMeasurer`。`rememberTextMeasurer()` 主要用于 `Canvas`、`drawBehind`、`drawWithCache` 等自定义绘制场景。

`TextMeasurer` 用 LRU（最近最少使用）策略缓存 `TextLayoutInput` 到 `TextLayoutResult` 的映射。缓存键包含文字、布局样式、占位内容、最大行数、换行、溢出、密度、布局方向、字体解析器和约束。字号或宽度约束变了，缓存键也会变。即使键相同，字体解析结果过期后缓存也会失效，这一条要重新测量。

同样是改颜色，要看颜色传在哪里。`CacheTextLayoutInput` 只比较顶层 `TextStyle` 中影响布局的属性，所以只改前景色、画刷、阴影或文字装饰时可以复用排版。`text` 参数却按整个 `AnnotatedString` 比较，包括注解。像上面的高亮示例那样改动范围内的 `SpanStyle.color`，即使字符和字号都没变，缓存键也会变。

下面我们用示例绘制单行标签：在绘制区域尺寸或文本输入变化时建立测量结果，再用它绘制颜色。调用者必须给 Spacer 有限且非零的尺寸，例如通过 Modifier 设置宽度和高度；绘制代码不会按文字内容反向撑大 Spacer。测量范围扣除两侧内边距，超出时按单行省略处理。

```kotlin
@Composable
fun LabeledBackground(
    label: String,
    color: Color,
    modifier: Modifier = Modifier,
) {
    val textMeasurer = rememberTextMeasurer(cacheSize = 4)

    Spacer(
        modifier =
            modifier.drawWithCache {
                val horizontalPadding = 12.dp.toPx()
                val verticalPadding = 8.dp.toPx()
                val layoutResult =
                    textMeasurer.measure(
                        text = label,
                        style = TextStyle(fontSize = 16.sp),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        constraints = Constraints(
                            maxWidth = (size.width - 2 * horizontalPadding).coerceAtLeast(0f).toInt(),
                            maxHeight = (size.height - 2 * verticalPadding).coerceAtLeast(0f).toInt(),
                        ),
                    )

                onDrawBehind {
                    drawRoundRect(color = color.copy(alpha = 0.18f))
                    drawText(
                        textLayoutResult = layoutResult,
                        color = color,
                        topLeft = Offset(horizontalPadding, verticalPadding),
                    )
                }
            }
    )
}
```

示例里的 `color` 是函数参数，`onDrawBehind` 用它画背景和文字。重组传入新颜色时，捕获它的 `drawWithCache` 构建块也会换掉，节点因此清空绘制缓存。只要测量输入没变，`TextMeasurer` 仍可复用排版。若颜色每帧变化且重建开销可测，可以让构建块保持不变，只在 `onDrawBehind` 中读取颜色状态的 `value`。尺寸或构建时读取的状态变化时，仍要重建绘制缓存。Canvas 的其他约束见 [22.8 Runtime 图形效果与 Compose Canvas](08-runtime-effects-compose-canvas.md)。

<!-- gracker-diagram: a235-25-draw-cache-geometry -->
![绘制文字的可用空间先扣除内边距](../../assets/diagrams/ch22/a235-25-draw-cache-geometry.png)

图：drawWithCache 在尺寸或相关输入改变时重建；颜色重建也不必意味着重新排版。

#### 3. `TextMeasurer` 的缓存容量

`TextMeasurer` 的默认缓存容量，调大之后未必更快。容量单位是不同布局输入的数量。滚动中不断出现新文本时，过大的缓存会保留更多 `TextLayoutResult` 和段落数据；字号、约束或文本每帧变化时，大多数请求仍会未命中。

我们按场景选择：

- 少量静态标签反复绘制：容量覆盖会重复出现的布局输入；
- 每帧只测同一段文本：容量为 1 已有专用单项实现；
- 输入几乎每次都不同：可评估 `skipCache = true`。1.12.0 的实现只跳过缓存查找，新的布局仍会写入已存在的缓存；若目标是完全不保留测量缓存，应使用 `cacheSize = 0`，并核对目标版本实现。
- 需要长期保存大量文章段落：由业务设计明确的分页或缓存上限；`TextMeasurer` 的定位是测量缓存，全文存储交给业务层实现

### 六、用系统跟踪判断时间花在哪里

#### 1. 基准测试的输入条件

滚动、长文展示、主题切换、字体返回和文本更新是不同的用户操作，我们应把它们拆成独立用例。每组结果至少记录：

- 设备型号、SoC（片上系统）、刷新率、温度和电源状态；
- Android 版本、Compose 版本、Kotlin 与编译器插件；
- 可分析且不可调试、接近发布版的构建；
- 编译模式与基线配置文件（Baseline Profile）状态，该文件供 Android 运行时（ART）预编译关键代码；
- 文本条数、字符数分布、语言、字符范围样式数、字体缓存状态；
- 列表宽度、窗口模式、字体缩放和显示密度；
- 手势、迭代次数与启动模式。

Macrobenchmark 的 `FrameTimingMetric` 给出 `frameOverrunMs` 与 `frameDurationCpuMs` 分布，并为每次迭代保存系统跟踪文件。`frameOverrunMs` 要 Android 12 及以上；Android 10 到 11 的兼容测试，使用对应平台可用的帧指标和跟踪记录。

#### 2. 源码中的文本时间片

Foundation 1.12.0 的两个文本节点分别写入 `TextStringSimpleNode::measure` 和 `TextAnnotatedStringNode:measure`，注意前一个名字里有两个冒号。它们调用 Compose UI 的 `trace()`，Android 实现会调用 `Trace.beginSection()`。`TextLayout:initLayout` 来自 Compose UI 的 Android 文本布局实现，直接使用 Android Trace。三个事件都不受 `ComposeToolingFlags.isVerboseTracingEnabled` 控制，但跟踪配置仍要采集应用时间片，目标代码也必须在采集期间执行。

下面的 PerfettoSQL 用于汇总这些已确认的文本测量时间片，并保留进程和线程维度。

```sql
SELECT
  p.upid,
  p.name AS process_name,
  t.utid,
  t.tid,
  t.name AS thread_name,
  s.name AS slice_name,
  COUNT(*) AS occurrences,
  ROUND(SUM(s.dur) / 1e6, 3) AS total_ms,
  ROUND(MAX(s.dur) / 1e6, 3) AS max_ms
FROM slice AS s
JOIN thread_track AS tt ON s.track_id = tt.id
JOIN thread AS t ON tt.utid = t.utid
LEFT JOIN process AS p ON t.upid = p.upid
WHERE s.dur >= 0
  AND s.name IN (
    'TextStringSimpleNode::measure',
    'TextAnnotatedStringNode:measure',
    'TextLayout:initLayout'
  )
GROUP BY p.upid, p.name, t.utid, t.tid, t.name, s.name
ORDER BY total_ms DESC;
```

`slice.dur` 使用纳秒，查询换算为毫秒，同样保留 `upid/utid`，同名线程或进程重启前后的记录各自成组。它汇总全条跟踪的 inclusive 墙钟区间；不同文本阶段也可能嵌套，父子总时长要分开看，这个合计和 CPU 时间是两回事。聚合适合比较同一用例的前后版本。我们定位异常帧时还要回到单帧时间线，看对应时间片是否位于超时帧，以及调用前后是否有 GC（垃圾回收）、业务解析或父布局测量。

#### 3. 诊断顺序从目标帧开始

1. 在 FrameTimeline 中选中错过截止时间的应用帧。
2. 查看界面线程（UI 线程）是否出现 Compose 测量、`TextLayout:initLayout`、富文本构造、业务跟踪时间片、GC 或同步 I/O。
3. 文本测量较长时，对比文字、字符范围样式、字体、宽度、行数、自动字号和回调条件。
4. 组合工作较长时，再看 Layout Inspector、组合跟踪和 Compose Compiler 报告。
5. UI 线程按时完成后，继续检查 RenderThread、GPU、BLAST、SurfaceFlinger 和显示侧等待。

Compose Text 仍使用标准应用窗口显示流程。`queueBuffer()` 只表示生产者把图形缓冲区提交到队列，画面是否已经显示要看后续的提交与合成；整帧判断方法见 [13.1 Android View 渲染管线与分析方法](../../part2-performance/ch13-rendering-pipelines/01-android-view-pipeline-analysis.md)。

### 七、常见现象怎样归因

下表按现象整理先查什么与常见原因；最后一列是我们看到现象后先要放下的结论。

| 现象 | 先查什么 | 常见原因 | 不应直接得出的结论 |
|---|---|---|---|
| 列表滚动时 UI 线程文本测量变长 | 列表项宽度、文本和 `key` 是否稳定 | 新列表项首次排版、宽度变化、字体返回、富文本构造 | “所有 Text 都在重复重组” |
| 主题切换时大量文本更新 | 颜色来自顶层样式还是字符范围注解 | 只改顶层前景色通常只需重绘；字号、字体、背景色或范围注解变化可触发测量 | “颜色变化必然重新排版” |
| 首次进入页面慢，第二次正常 | 字体、编译、磁盘和文本缓存冷热状态 | 字体解析、类加载、JIT（即时编译）、首次段落构造 | “Paragraph 缓存有内存泄漏” |
| `onTextLayout` 页面反复测量 | 回调身份与回调写入的状态 | 新回调对象、布局反馈更新、父约束变化 | “回调本身每帧都会执行” |
| 自动字号卡顿 | 候选范围、步长、文本和约束 | 多轮候选字号试排 | “二分搜索只测一次” |
| UI 线程正常但仍有卡顿 | RenderThread、GPU、SF 与 HWC | 绘制复杂度、GPU 压力、缓冲区或显示等待 | “Compose 重组是唯一原因” |

### 八、提交前检查清单

- [ ] 记录 Android 17 / API 37 / `android-17.0.0_r1` 或实际历史测试版本
- [ ] 记录 Compose BOM、Compose UI、Kotlin、Compose Compiler 插件和强跳过配置
- [ ] 区分 `TextStringSimpleNode` 与 `TextAnnotatedStringNode` 的适用条件
- [ ] `onTextLayout` 只挂在需要读取布局结果的节点上
- [ ] 回调写状态前比较新旧值，并检查是否形成布局反馈更新
- [ ] 富文本解析不放在高频组合或测量代码中
- [ ] Lazy 列表使用唯一、稳定且不随显示内容变化的 key
- [ ] `@Stable` / `@Immutable` 的对象满足对应契约
- [ ] 普通 `List` 参数的可跳过性结合强跳过模式判断
- [ ] 不为轻量 `TextStyle` 构造默认增加 `remember`
- [ ] 自动字号记录候选范围、步长和试排成本
- [ ] 字体测试区分冷缓存、热缓存、回退字体和异步返回
- [ ] `TextMeasurer` 容量与重复布局输入数量相符
- [ ] Macrobenchmark 使用接近发布版的可分析构建
- [ ] 通过 FrameTimeline 确认目标帧超时后再归因
- [ ] UI 线程按时完成时继续检查 RenderThread 和显示端

## 全文小结

Compose 布局优化首先要定位状态在哪个阶段被读取，再区分组合、测量、放置和绘制的实际失效范围。约束是否改变、节点是否标记待测量、Subcompose 槽位身份和 Lookahead 范围，决定了布局结果能否复用；重组次数和稳定性注解解释的是组合阶段，布局工作以测量和放置的记录为准。

文本还涉及字体解析、整形、断行、段落缓存和绘制。只改顶层前景色通常不必重排，改动字符范围内的颜色却会改变注解。我们排查时要分清节点重新测量、收到布局回调和段落重新排版，再对照 Compose 时间片、宿主 View 遍历和 FrameTimeline，确认哪段工作影响了超时帧。

## 参考资料

### 布局、测量与诊断

- [Compose UI 1.12.0 发布说明](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.12.0)
- [Compose Foundation 1.12.0 发布说明](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.12.0)
- [Compose 布局](https://developer.android.com/develop/ui/compose/layouts)
- [Jetpack Compose phases](https://developer.android.com/develop/ui/compose/phases)
- [Compose phases and performance](https://developer.android.com/develop/ui/compose/performance/phases)
- [Custom layouts](https://developer.android.com/develop/ui/compose/layouts/custom)
- [Intrinsic measurements](https://developer.android.com/develop/ui/compose/layouts/intrinsic-measurements)
- [`MeasurePolicy` API](https://developer.android.com/reference/kotlin/androidx/compose/ui/layout/MeasurePolicy)
- [`Remeasurement` API](https://developer.android.com/reference/kotlin/androidx/compose/ui/layout/Remeasurement)
- [`LookaheadScope` API](https://developer.android.com/reference/kotlin/androidx/compose/ui/layout/LookaheadScope)
- [Debug your Compose UI](https://developer.android.com/develop/ui/compose/tooling/debug)
- [Composition tracing](https://developer.android.com/develop/ui/compose/tooling/tracing)
- [Runtime Tracing 1.12.0 源码：`ComposeTracingInitializer.kt`](https://dl.google.com/dl/android/maven2/androidx/compose/runtime/runtime-tracing/1.12.0/runtime-tracing-1.12.0-sources.jar)
- [Benchmark 1.5.0 源码：`Arguments.kt`、`PerfettoCaptureWrapper.kt`](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.5.0/benchmark-common-1.5.0-sources.jar)
- [Macrobenchmark 1.5.0 源码：`Macrobenchmark.kt`、`FrameTimingQuery.kt`](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar)
- [Macrobenchmark metrics](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
- [`LayoutNode.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/LayoutNode.kt)
- [`MeasurePassDelegate.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/MeasurePassDelegate.kt)
- [`MeasureAndLayoutDelegate.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/MeasureAndLayoutDelegate.kt)
- [`NodeChain.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/NodeChain.kt)
- [`SubcomposeLayout.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/SubcomposeLayout.kt)
- [`LookaheadScope.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/LookaheadScope.kt)
- [`RemeasurementModifier.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/RemeasurementModifier.kt)
- [`AndroidComposeView.android.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt)
- [`ComposeToolingFlags.kt`（Compose Runtime 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/tooling/ComposeToolingFlags.kt)
- [`LazyLayoutMeasureScope.kt`（Compose Foundation 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/LazyLayoutMeasureScope.kt)
- [`LazyLayout.kt`（槽位复用）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/layout/LazyLayout.kt)
- [`LazyDsl.kt`（列表项的键）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/LazyDsl.kt)
- [`ComposeView.android.kt`（挂载与首次测量）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/ComposeView.android.kt)
- [`Recomposer.kt`（帧时钟与重组）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/runtime/runtime/src/commonMain/kotlin/androidx/compose/runtime/Recomposer.kt)
- [`ViewRootImpl.java`（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)
- [`Choreographer.java`（Android 17）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)
- [FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [标准渲染管线](../../part2-performance/ch13-rendering-pipelines/01-android-view-pipeline-analysis.md)

本文的 Compose 内部实现固定到 1.12.0 的发行范围终点。升级 Compose 后，应重新核对测量复用条件、Subcompose 默认复用策略、LazyLayout 单次测量缓存、Lookahead 完成条件、强制重测量实现，以及详细布局跟踪的开关和事件名。

### 文本渲染与缓存

- [Compose 文本布局配置](https://developer.android.com/develop/ui/compose/text/configure-layout)
- [Compose 字体](https://developer.android.com/develop/ui/compose/text/fonts)
- [Compose 稳定性](https://developer.android.com/develop/ui/compose/performance/stability)
- [强跳过模式](https://developer.android.com/develop/ui/compose/performance/stability/strongskipping)
- [`Stable.kt`（Compose Runtime 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/runtime/runtime-annotation/src/commonMain/kotlin/androidx/compose/runtime/Stable.kt)
- [`Immutable.kt`（Compose Runtime 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/runtime/runtime-annotation/src/commonMain/kotlin/androidx/compose/runtime/Immutable.kt)
- [`SpanStyle.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/SpanStyle.kt)
- [`TextStyle.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/TextStyle.kt)
- [`DrawModifier.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/draw/DrawModifier.kt)
- [修复稳定性问题](https://developer.android.com/develop/ui/compose/performance/stability/fix)
- [`TextMeasurer` API](https://developer.android.com/reference/kotlin/androidx/compose/ui/text/TextMeasurer)
- [Compose 自定义绘制与文本测量](https://developer.android.com/develop/ui/compose/graphics/draw/overview)
- [Macrobenchmark Compose UI 交互](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [Macrobenchmark 指标](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
- [Android 17 common kernel 标签](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6)
- [`BasicText.kt`（Compose Foundation 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/BasicText.kt)
- [`TextStringSimpleNode.kt`（Compose Foundation 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/TextStringSimpleNode.kt)
- [`TextAnnotatedStringNode.kt`（Compose Foundation 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/TextAnnotatedStringNode.kt)
- [`ParagraphLayoutCache.kt`（Compose Foundation 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/ParagraphLayoutCache.kt)
- [`MultiParagraphLayoutCache.kt`（Compose Foundation 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/MultiParagraphLayoutCache.kt)
- [`TextAutoSize.kt`（Compose Foundation 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/TextAutoSize.kt)
- [`TextMeasurer.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/TextMeasurer.kt)
- [`TextLayout.android.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/androidMain/kotlin/androidx/compose/ui/text/android/TextLayout.android.kt)
- [`AnnotatedString.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/AnnotatedString.kt)
- [`AndroidTrace.android.kt`（Compose UI 1.12.0）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-util/src/androidMain/kotlin/androidx/compose/ui/util/AndroidTrace.android.kt)

本文的 Compose 内部实现固定到 1.12.0 的发行范围终点。升级 Compose 后，应重新核对简化文本节点的选择条件、段落缓存复用、自动字号搜索、`TextMeasurer` 缓存键、文本跟踪名称和强跳过默认配置。

### 旧版本参考链接

以下链接保留用于核对 Compose 1.11.4（含 BOM 2026.06.00）到 1.12.0 的实现差异；正文里的版本范围仍以文中说明为准。

- [Compose UI 1.11.4 发布说明](https://developer.android.com/jetpack/androidx/releases/compose-ui)
- [`LayoutNode.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/LayoutNode.kt)
- [`MeasurePassDelegate.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/MeasurePassDelegate.kt)
- [`MeasureAndLayoutDelegate.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/MeasureAndLayoutDelegate.kt)
- [`NodeChain.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/node/NodeChain.kt)
- [`SubcomposeLayout.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/SubcomposeLayout.kt)
- [`LookaheadScope.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/layout/LookaheadScope.kt)
- [`AndroidComposeView.android.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt)

- [`BasicText.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/BasicText.kt)
- [`TextStringSimpleNode.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/TextStringSimpleNode.kt)
- [`TextAnnotatedStringNode.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/TextAnnotatedStringNode.kt)
- [`ParagraphLayoutCache.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/ParagraphLayoutCache.kt)
- [`MultiParagraphLayoutCache.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/modifiers/MultiParagraphLayoutCache.kt)
- [`TextAutoSize.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/text/TextAutoSize.kt)
- [`TextMeasurer.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-text/src/commonMain/kotlin/androidx/compose/ui/text/TextMeasurer.kt)
- [`TextLayout.android.kt`（Compose UI 1.11.4）](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-text/src/androidMain/kotlin/androidx/compose/ui/text/android/TextLayout.android.kt)
