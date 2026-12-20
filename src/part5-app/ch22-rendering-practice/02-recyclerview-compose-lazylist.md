---
title: RecyclerView 与 Compose LazyList 性能
chapter: '22.2'
section: '22.2'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-20'
last_source_verified_at: '2026-12-20'
last_rework_at: '2026-12-20T17:38:19+08:00'
last_idle_audit_at: '2026-12-15T14:43:09+08:00'
last_verified_against: RecyclerView 1.4.0; Compose BOM 2026.08.00, Foundation, Runtime and UI 1.12.0; Foundation 1.13.0 migration; Android 17 android-17.0.0_r1, MessageQueue guidance, Paging 3.2.0, Benchmark 1.3.0, Compose tracing and Perfetto FrameTimeline checked 2026-12-20
confidence: medium-high
androidx_source_note: 截至 2026-12-20，RecyclerView 官方发布说明仍以 androidx.recyclerview:recyclerview:1.4.0 为稳定版。本文以其 sources.jar 为不可变源码基线；RecyclerView 是独立 AndroidX artifact，不属于 android-17.0.0_r1 platform tag。
sources:
- type: androidx
  path: androidx.recyclerview:recyclerview:1.4.0 sources.jar (RecyclerView.java)
- type: androidx
  path: androidx.recyclerview:recyclerview:1.4.0 sources.jar (DiffUtil.java)
- type: androidx
  path: androidx.recyclerview:recyclerview:1.4.0 sources.jar (AsyncListDiffer.java)
- type: androidx
  path: androidx.recyclerview:recyclerview:1.4.0 sources.jar (ListAdapter.java)
- type: androidx
  path: androidx.recyclerview:recyclerview:1.4.0 sources.jar (LinearLayoutManager.java)
- type: androidx
  path: androidx.recyclerview:recyclerview:1.4.0 sources.jar (GapWorker.java)
- type: androidx
  path: androidx.recyclerview:recyclerview:1.4.0 sources.jar (SimpleItemAnimator.java)
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/recyclerview#recyclerview-1.4.0
- type: official
  path: https://developer.android.com/jetpack/androidx/versions
- type: official
  path: https://developer.android.com/reference/androidx/recyclerview/widget/RecyclerView.Adapter
- type: official
  path: https://developer.android.com/reference/androidx/recyclerview/widget/DiffUtil
- type: official
  path: https://developer.android.com/reference/androidx/recyclerview/widget/ListAdapter
- type: official
  path: https://developer.android.com/reference/androidx/recyclerview/widget/LinearLayoutManager#setInitialPrefetchItemCount(int)
- type: official
  path: https://developer.android.com/develop/ui/compose/lists
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/bestpractices
- type: official
  path: https://developer.android.com/about/versions/17/changes/messagequeue
- type: official
  path: https://developer.android.com/blog/posts/under-the-hood-android-17-lock-free-message-queue
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 如何通过 GC 抑制来提升启动速度？.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 任务调度优化：线程+CPU，提升任务调度优先级.md
- type: clippings-structure-ref
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 24.md
- type: androidx
  path: androidx.compose.foundation:foundation:1.12.0 sources.jar (LazyList.kt)
- type: androidx
  path: androidx.compose.foundation:foundation:1.12.0 sources.jar (LazyListMeasure.kt)
- type: androidx
  path: androidx.compose.foundation:foundation:1.12.0 sources.jar (LazyListItemProvider.kt)
- type: androidx
  path: androidx.compose.foundation:foundation:1.12.0 sources.jar (LazyLayoutPrefetchState.kt)
- type: androidx
  path: androidx.compose.foundation:foundation:1.12.0 sources.jar (LazyLayoutCacheWindow.kt)
- type: androidx
  path: androidx.compose.foundation:foundation:1.12.0 sources.jar (LazyListState.kt, LazyListLayoutInfo.kt, LazyListMeasureResult.kt, LazyLayout.kt, LazySaveableStateHolder.kt, LazyListPrefetchStrategy.kt, ComposeFoundationFlags.kt)
- type: androidx
  path: androidx.compose.foundation:foundation-android:1.12.0 sources.jar (PrefetchScheduler.android.kt)
- type: androidx
  path: androidx.compose.runtime:runtime:1.12.0 sources.jar (SnapshotFlow.kt, SnapshotState.kt, Composition.kt, PausableComposition.kt)
- type: androidx
  path: androidx.compose.runtime:runtime-saveable:1.12.0 sources.jar (RememberSaveable.kt, SaveableStateHolder.kt)
- type: androidx
  path: androidx.compose.foundation:foundation:1.13.0 sources.jar (LazyDsl.kt, LazyList.kt, LazyListState.kt, LazyListPrefetchStrategy.kt, LazyListDefaults.kt, LazyListLayoutInfo.kt, LazyLayoutCacheWindow.kt, ComposeFoundationFlags.kt, LazyLayoutPrefetchState.kt)
- type: androidx
  path: androidx.compose:compose-bom:2026.08.00 POM
- type: androidx
  path: androidx.compose.ui:ui-android:1.12.0 sources.jar (SubcomposeLayout.kt, NestedScrollModifier.kt)
- type: androidx
  path: androidx.recyclerview:recyclerview:1.4.0 sources.jar (DefaultItemAnimator.java, AsyncDifferConfig.java, ConcatAdapter.java, NestedAdapterWrapper.java)
- type: androidx
  path: androidx.paging:paging-compose:3.2.0 sources.jar (LazyPagingItems.kt, LazyFoundationExtensions.kt)
- type: androidx
  path: androidx.paging:paging-common:3.2.0 sources.jar (PagingConfig.kt, Pager.kt, RemoteMediator.kt)
- type: androidx
  path: androidx.benchmark:benchmark-common:1.3.0 sources.jar (Arguments.kt)
- type: androidx
  path: androidx.benchmark:benchmark-macro:1.3.0 sources.jar (Macrobenchmark.kt, Metric.kt, FrameTimingQuery.kt)
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Trace.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.h
- type: official
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/stability/strongskipping
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-foundation
- type: official
  path: https://developer.android.com/guide/app-compatibility/test-debug
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/paging/compose/LazyPagingItems
- type: official
  path: https://developer.android.com/reference/androidx/benchmark/macro/FrameTimingMetric
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/benchmark
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/tracing
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: research
  path: intake/research-feeds/2026-04-01-12-compose-performance-milestone-2025.md
tags:
  - recyclerview
  - viewholder
  - diffutil
  - prefetch
  - nested-scroll
  - compose
  - lazylist
  - lazygrid
related_chapters:
- '22.1'
- '2.3'
- '22.3'
- '22.7'
- '7.3'
- '13.6'
consolidated_from:
- src/part1-fundamentals/ch02-rendering/18-compose-pausable-composition-guide.md
- src/part5-app/ch22-rendering-practice/16-deliqueue-recyclerview-prefetch.md
- src/part5-app/ch22-rendering-practice/33-compose-pausable-composition-performance.md
- src/part5-app/ch22-rendering-practice/02-recyclerview-practice.md
- src/part5-app/ch22-rendering-practice/16-compose-lazylist-performance.md
- src/part2-performance/ch07-smoothness/05-recyclerview-performance.md
last_consolidated_at: '2026-08-24'
---

# RecyclerView 与 Compose LazyList 性能

滑动列表时，`RV OnLayout` 很短，列表就没有布局瓶颈吗？RecyclerView 开启 AutoMeasure 后，部分布局工作可能已经在测量阶段做完了。排查时我们要对齐同一条慢帧，看 `ViewHolder` 的创建与绑定、列表更新、预取和嵌套滑动各花了多少时间。换成 Compose LazyList，还要分清组合（Composition）、测量和放置。

> 平台源码以 Android 17（API 37）的 `android-17.0.0_r1` 为准。RecyclerView 独立于平台发布，本文使用 `androidx.recyclerview:recyclerview:1.4.0` 的 `sources.jar`。截至 2026 年 12 月 20 日，[RecyclerView 发布说明](https://developer.android.com/jetpack/androidx/releases/recyclerview)仍将 1.4.0 列为稳定版。Compose 以 BOM 2026.08.00 对应的 Foundation、Runtime 和 UI 1.12.0 为准，另列 Foundation 1.13.0 的迁移差异。

RecyclerView 的 trace 主要反映主线程上的输入、滚动、绑定和 Traversal（遍历 View 树，完成测量、布局和绘制）。之后还有 RenderThread、图形缓冲区、SurfaceFlinger 与 HWC（硬件合成器）的工作，完整链路见 [2.4 MainThread、RenderThread 与 Hardware Layer](../../part1-fundamentals/ch02-rendering/04-main-render-thread-hardware-layer.md)。

RecyclerView 通过 ViewHolder 复用和预取控制滚动成本，Compose LazyList 通过组合、测量和槽位复用管理可见项。两者都要稳定 item 身份、减少重复工作并限制预取压力。

## RecyclerView 布局与缓存状态机

### `dispatchLayout()` 三步与 AutoMeasure

在 Perfetto 里，`RV OnLayout` 包住的是 RecyclerView 在 `onLayout()` 中调用的 `dispatchLayout()`，不包括此前的 `onMeasure()`。处理待更新的数据时，`dispatchLayout()` 也可能出现在 `RV FullInvalidate` 或 `RV PartialInvalidate` 里。RecyclerView 1.4.0 把一次完整布局分成三步，trace 里未必有同名切片：

| 内部步骤 | 主要职责 | Trace 解读 |
| --- | --- | --- |
| `dispatchLayoutStep1()` | 处理 Adapter 更新和动画标记，记录 pre-layout 信息；predictive animation 时还会执行预布局 | 位于外层更新或布局 slice 中，没有独立同名轨道 |
| `dispatchLayoutStep2()` | 消费更新，进入最终状态的 `LayoutManager.onLayoutChildren()`；宽高约束不全是 `EXACTLY` 时可能执行多次 | 在 `RV OnLayout`、`RV FullInvalidate`、`RV PartialInvalidate` 的调用栈里找 layout、create、bind 和子 View measure |
| `dispatchLayoutStep3()` | 匹配 pre/post-layout 信息，启动 item animation，回收 scrap，恢复焦点并清理状态 | 仍属于外层布局 slice，不能用一条动画 slice 代替整个 step3 |

`consumePendingUpdateOperations()` 在首次布局尚未完成、数据集整体失效或有增删、移动操作时走 `RV FullInvalidate`。若首次布局已完成、数据集没有整体失效，且待处理的操作只有 `UPDATE`，就先走 `RV PartialInvalidate`：若没有推迟的布局请求，RecyclerView 会检查当前子 View，有 holder 需要更新才调用 `dispatchLayout()`。如果预处理期间推迟了布局请求，结束拦截时也可能补做布局。

开启 AutoMeasure 且已设置 Adapter 时，只要宽高有一个不是 `EXACTLY`，`onMeasure()` 就可能先执行 step1 和 step2。`shouldMeasureTwice()` 为真时，RecyclerView 还会按第一次测出的宽高再做一次 step2。到了 `onLayout()`，如果前两步已经完成，可能只剩 step3；有待处理的更新或尺寸变化时，也可能再做一次 step2。

所以 `RV OnLayout` 很短时，往前看同一帧的 `measure`。这是 `ViewRootImpl` 测量整棵 View 树的区间。要判断有多少时间花在列表上，得结合调用栈或给自定义 `LayoutManager.onLayoutChildren()` 加跟踪，不能把整段 `measure` 都算给 RecyclerView。

## ViewHolder 复用、绑定与 GapWorker 预取

### ViewHolder 复用与 `viewType` 设计

ViewHolder 设计的目标是让滑动尽量命中缓存，少做反复 `inflate`（解析 XML 并创建 View 树）和完整绑定。`RecycledViewPool` 可以在多个 RecyclerView 之间共享 ViewHolder，并按 `viewType`（可复用的视图类型）分桶；1.4.0 中每种类型默认最多保留 5 个，应用可用 `setMaxRecycledViews()` 调整。RecyclerView 自身的 `mCachedViews` 会保留仍带绑定状态的 holder：请求大小默认是 2；启用 item prefetch（条目预取）时，`mViewCacheMax` 等于请求值加上 LayoutManager 记录的最大预取数。这个值是上限，缓存不一定填满。如果这项最大值来自嵌套列表的初始预取，step3 会将它清零，重新计算上限。

#### 实际的 holder 查找顺序

`tryGetViewHolderForPositionByDeadline()` 的主要查找顺序还包括 changed scrap、hidden child（子 View）与 stable ID 二次查找：

| 来源 | 参与条件 | 取得后是否可能 bind |
| --- | --- | --- |
| changed scrap | pre-layout 按 position 或 stable ID 查找变化前 holder | 取决于 pre-layout 状态和标记 |
| attached scrap / hidden child / `mCachedViews` | 按 position 查找；非预布局时校验 `viewType`，启用 stable ID 时校验 ID | 有效且未标记 update/invalid 时可直接复用；scrap 也可能重新 bind |
| stable ID 二次查找 | Adapter 开启 stable IDs 时，按 ID 与 viewType 再查 scrap/cache | 状态需要更新时仍会 bind |
| `ViewCacheExtension` | 应用显式提供扩展时 | 由返回 holder 的状态决定 |
| `RecycledViewPool` | 前面都没有兼容 holder | 重置内部状态后通常要 bind |
| 新建 holder | Pool 也未命中且 deadline 允许 | 有截止时间时，create 成功后还要单独判断 bind 预算 |

Attached scrap 是布局期间暂时分离的 holder，复用它也可能重新 bind。1.4.0 的 create 和 bind 切片只标了十六进制的 `viewType`，看不出 holder 来自哪层缓存，也没有 position。要验证预取和上屏时处理的是不是同一项，可以在调试构建的绑定入口记录业务 ID、当时的 position 和 holder 实例标识，再对照滚动前后的切片。

<!-- gracker-diagram: a233-02-holder-lookup -->
![Holder 查找按状态逐层降级](../../assets/diagrams/ch22/a233-02-holder-lookup.png)

图：查找失败才继续；pre-layout、stable ID 和 holder 标记共同决定是否重新绑定。

`viewType` 应按“ViewHolder 是否能安全交叉复用”来划分：两个 item 的 View 结构和绑定规则相同，只是文案、图片或按钮状态不同，通常应共用同一个类型。若按颜色、角标等业务状态拆出过多类型，回收池会被切成许多小桶——一种类型刚回收的 ViewHolder 服务不了另一种类型，滑动时更容易重新创建。

Perfetto 中的 slice 是带起止时间的轨道条目，下表把代码决策与常见时间片对应起来：

| 设计点 | 推荐写法 | 风险写法 | Perfetto 表现 |
| --- | --- | --- | --- |
| `viewType` | 按兼容的 ViewHolder 结构和绑定规则分组 | 按业务状态、颜色、角标拆类型 | `RV onCreateViewHolder type=...` 在滑动中频繁出现 |
| `onCreateViewHolder()` | 只做 inflate、子 View 查找、一次性对象创建 | 发起请求、解码图片、读取磁盘 | create 时间片在慢帧中持续占据较大比例 |
| `onBindViewHolder()` | 只绑定当前数据，重活交给异步组件 | 每次 bind 都重建复杂对象、重复设置监听 | bind 时间片在慢帧里变长 |
| `RecycledViewPool` | 结构一致的嵌套列表共享回收池 | 每个子列表独立持有池 | 外层滑动时内层列表反复 create |

嵌套横向列表的共享池我们可以写成下面这样。重点是让 ViewHolder 结构与绑定规则一致的子列表共用同一批对象，再按首屏数量调容量。

```kotlin
private val sharedPool = RecyclerView.RecycledViewPool().apply {
    setMaxRecycledViews(TYPE_CARD, 12)
    setMaxRecycledViews(TYPE_BANNER, 4)
}

fun bindHorizontalList(holder: SectionHolder, items: List<Card>) {
    val list = holder.recyclerView
    if (list.recycledViewPool !== sharedPool) {
        list.setRecycledViewPool(sharedPool)
        (list.layoutManager as? LinearLayoutManager)?.setRecycleChildrenOnDetach(true)
    }
    holder.adapter.submitList(items)
}
```

这段代码让子列表共用一个 Pool，原来各个池里的 holder 不会自动搬过来。Pool 只按整数 `viewType` 分桶。两个 Adapter 恰好用同一个整数却创建不同布局时，交叉复用可能导致类型转换异常、错误绑定或残留状态。用 `ConcatAdapter` 时还要注意，它默认会把各子 Adapter 的类型映射到不同的编号。只有同一编号的 holder 确实能互换，才考虑用 `setIsolateViewTypes(false)` 关闭隔离。

示例中的 12 和 4 是容量上限。可以用同屏子列表数乘以每个子列表的可见卡片数，粗估同屏需要多少张卡片，但屏幕上正在用的 holder 不在池里。调大 `setMaxRecycledViews()` 不会预先创建 holder，调小则会立即移除超出上限的 holder。我们在同一路径上来回滑动，比较 `RV onCreateViewHolder` 的次数和内存占用，再决定多保留这些 View 和图片引用是否划算。

`setHasStableIds(true)` 只适合每个 item 都有唯一且稳定业务 ID 的列表：即使条目移动到新位置，`getItemId(position)` 返回的 `long` 也必须保持不变，当前列表中的不同条目之间也不共用 ID。stable ID 帮的是 RecyclerView 在更新和动画期间识别同一个 item；增量更新交给 DiffUtil 做，错误的 `viewType` 设计要单独修。ID 重复或随位置变化，换来的是动画异常、状态串扰和错误复用。

### DiffUtil 与增量更新

整表刷新是列表卡顿的高发来源。`notifyDataSetChanged()` 不区分哪些条目发生了插入、删除或内容变化，LayoutManager 只好重新绑定并布局全部可见 View；启用 stable ID 时，RecyclerView 可以为可见项推导部分结构变化以维持动画，这次完整的重新绑定和重新布局仍然省不掉。`DiffUtil` 则比较两份列表，把插入、删除、移动和内容变化分发成细粒度的 Adapter 更新。

`DiffUtil` 用 Eugene W. Myers 的差分算法找出把旧列表变成新列表所需的最短插入/删除序列，预期时间复杂度为 O(N + D²)。N 是两份列表的长度之和，D 是最短编辑序列长度。识别移动还要再扫描一遍，额外耗时为 O(新增项数 × 删除项数)。`calculateDiff(callback, detectMoves)` 的第二个参数控制这一步。1.4.0 的 `DiffUtil` 对单份列表有 `2^26` 项的实现上限。

`ListAdapter#submitList()` 把列表交给 `AsyncListDiffer`。新旧列表都不为 `null` 且引用不同时，即使其中一份是空列表，默认也会在后台计算 diff。主线程只分发最新一代的结果；新提交不会中止已经在算的 diff，过期提交的 commit callback 也不保证执行。

有三条路径直接在调用线程处理：提交当前列表的同一实例、从 `null` 首次提交列表、提交 `null` 清空列表。第一种情况仍会递增提交代次，并立即执行传入的 commit callback。因此，给 UI Adapter 提交列表时，建议统一在主线程调用。

我们评价 DiffUtil 写得好不好，看的是三个回调：

- `areItemsTheSame()`：判断新旧位置是否代表同一个业务对象，通常比较服务端 ID 或本地稳定 ID。
- `areContentsTheSame()`：比较所有会影响当前 UI 的内容。返回 `true` 时，`DiffUtil` 不为该 item 分发内容变化通知；新进入视口或被回收后取得的 holder 仍可能需要绑定。
- `getChangePayload()`：在身份相同、内容不同的情况下返回变更描述，让 Adapter 只更新受影响的 View。

payload 是一次局部更新携带的“变化说明”。下面的 `Card` 只有 ID、标题和头像三个字段；新增影响 UI 的字段时，要同时扩展 diff 和 payload。`CardHolder.create(parent)` 是项目提供的 ViewHolder 工厂，`bind()` 必须恢复完整状态。同一 item 只改标题时只绑定标题；payload 为空、未知或格式不符时都回退完整绑定。

```kotlin
data class Card(val id: Long, val title: String, val avatarUrl: String)
data class TitleChanged(val title: String)
data class AvatarChanged(val url: String)

class CardDiff : DiffUtil.ItemCallback<Card>() {
    override fun areItemsTheSame(oldItem: Card, newItem: Card): Boolean {
        return oldItem.id == newItem.id
    }

    override fun areContentsTheSame(oldItem: Card, newItem: Card): Boolean {
        return oldItem == newItem
    }

    override fun getChangePayload(oldItem: Card, newItem: Card): Any? {
        val changes = mutableListOf<Any>()
        if (oldItem.title != newItem.title) changes += TitleChanged(newItem.title)
        if (oldItem.avatarUrl != newItem.avatarUrl) changes += AvatarChanged(newItem.avatarUrl)
        return changes.takeIf { it.isNotEmpty() }
    }
}

class CardAdapter : ListAdapter<Card, CardHolder>(CardDiff()) {
    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): CardHolder =
        CardHolder.create(parent)

    override fun onBindViewHolder(holder: CardHolder, position: Int) {
        holder.bind(getItem(position))
    }

    override fun onBindViewHolder(holder: CardHolder, position: Int, payloads: MutableList<Any>) {
        val changes = payloads.flatMap { (it as? List<*>) ?: listOf(it) }
        if (changes.isEmpty() || changes.any { it !is TitleChanged && it !is AvatarChanged }) {
            onBindViewHolder(holder, position)
            return
        }
        // 多次更新的 payload 可合并；只用它判断字段，值从当前快照读取。
        val item = getItem(position)
        if (changes.any { it is TitleChanged }) holder.bindTitle(item.title)
        if (changes.any { it is AvatarChanged }) holder.bindAvatar(item.avatarUrl)
    }
}
```

这段写法减少的是完整 bind 次数，不会缩短 diff 计算本身。列表中只有标题、点赞数、关注状态这类小字段变化时，payload 往往能缩短主线程绑定时间；如果字段变化会改变 item 尺寸并触发重新测量，还要回到 [22.1 View 布局与自定义绘制优化](01-view-layout-custom-drawing.md) 检查布局成本。

payload 优化的是局部绑定，状态正确性要靠完整绑定兜底：目标 ViewHolder 未 attach（未挂接到当前 RecyclerView）时，payload 可能被丢弃，所以无 payload 的完整 bind 必须能仅凭当前 item 恢复全部 UI 状态，包括清理旧图片、选中态、监听器和无障碍描述。

大列表还有三件事要单独注意：

- 数据源按同一规则排序且 item 不会交换位置时，自行调用 `DiffUtil.calculateDiff(callback, false)` 可以省去 move detection。`ListAdapter` / `AsyncListDiffer` 的标准路径调用单参数重载，默认开启移动检测，`AsyncDifferConfig` 没有关闭开关；若改为自管 diff，还要自行处理提交批次、不可变快照和主线程更新分发。
- `areContentsTheSame()` 不要直接带入与 UI 无关的字段。埋点时间戳、临时曝光状态或调试字段如果参与比较，会让 DiffUtil 把无关变化判成需要更新。
- `ListAdapter` / `AsyncListDiffer` 仍在使用的列表及参与比较的字段都要保持不变。即使这次 diff 已算完，当前列表还是下次比较的旧快照。原地改完再提交同一实例，不会分发更新。内容有变化就提交新列表，替换变化的 item，其他不可变 item 可以共用。

### 预取机制与配置

GapWorker 是 RecyclerView 的预取任务：它根据滚动方向收集即将需要的 adapter position（Adapter 位置），并尝试在条目进入视口前取得、创建或绑定 ViewHolder。AndroidX 1.4.0 的滚动路径会调用 `mGapWorker.postFromTraversal()` 记录方向和距离，再通过 `recyclerView.post(this)` 把这个 Runnable 投递到主线程消息队列。GapWorker 跑在主线程上，预取的 create / bind 占的也是主线程时间。

<!-- gracker-diagram: a233-07-gapworker-main -->
![GapWorker 将创建与绑定提前到主线程](../../assets/diagrams/ch22/a233-07-gapworker-main.png)

图：预取改变发生时机；排队延迟、创建与绑定成本仍要在同一主线程解释。

GapWorker 执行时，用可见 RecyclerView 中最近的 drawing time（绘制时间）加刷新周期估算下一帧 deadline（截止时间）。任务排序先看下一帧是否需要，再看列表的滚动量和条目距离。对于有截止时间的任务，Pool 按 `viewType` 分别记录创建和绑定的历史耗时，供 `willCreateInTime()` 和 `willBindInTime()` 判断。没有对应耗时记录时，检查会放行。如果创建赶得上，绑定却赶不上，GapWorker 会把未绑定的 holder 交给 Pool。对应的桶满了就留不住它；即使下次命中，也还要绑定。

读 1.4.0 的 trace 时，有两个名字很像的切片：

- `RV Prefetch forced - needed next frame`：当条目距离不大于这次横纵滚动量的绝对值之和时，外层任务使用 `FOREVER_NS`，跳过创建和绑定的耗时检查。
- `RV Nested Prefetch forced - needed next frame`：`flushTaskWithDeadline()` 把原始 `deadlineNs` 传给内层列表，外层的 `FOREVER_NS` 不会传下去。`prefetchInnerRecyclerViewWithDeadline()` 恰好在截止时间有限时选用这个带 `forced` 的名字。看到它，仍要检查内层的 create 和 bind 是否都在预取时完成。

还有个容易看错的地方：1.4.0 的 `GapWorker.prefetchPositionWithDeadline()` 只在 `deadlineNs == FOREVER_NS` 且跟踪开启时调用 `Trace.beginSection()`，却在 `finally` 里无条件调用 `Trace.endSection()`。按 Android 17 的 [`Trace.endSection()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Trace.java) 规则，它会结束同一线程上最近打开的区间。普通预取走到这里时，外层 `RV Prefetch` 或嵌套预取切片可能提前结束。遇到 bind 看起来落在预取切片之外，先核对调用栈和目标条目，别直接把外层切片的长度当成整轮预取耗时。

<!-- gracker-diagram: a233-08-prefetch-budgets -->
![两种紧急预取的预算检查不同](../../assets/diagrams/ch22/a233-08-prefetch-budgets.png)

图：RecyclerView 外层任务标为 forced 时，会跳过耗时检查。Compose 的 urgent 请求仍要有可用预算。

`LinearLayoutManager#setInitialPrefetchItemCount()` 只影响嵌套 RecyclerView 首次进入视口前的 initial prefetch（初始预取）数量，非嵌套列表调用它没有效果。还要开启 item prefetch，内层 Adapter 有待处理的更新时会跳过这次收集。该值取接近内层列表首次显示的 item 数即可；设得更大并不会自动让滑动更流畅，反而会多出不必要的 bind、View 创建和活跃对象。

GapWorker 提前取得 holder，按需执行 create 和 bind；下一帧的 item Measure / Layout 仍由布局阶段自己完成。所以若 trace 中 prefetch 和 bind 都正常，下一帧 `RV OnLayout` 或 framework `measure` / `layout` 仍然很长，我们就要转向 item 尺寸、布局结构和图片结果触发的 `requestLayout()` 去找原因。

共享 Pool 也共享按 `viewType` 统计的 create / bind 运行均值。多个 Adapter 共享同一 Pool 时，除了 ViewHolder 结构要兼容，构造和绑定成本也不宜差异悬殊，否则一个 Adapter 的历史均值会影响另一个 Adapter 的 deadline 判断。

配置建议按这几步做：

1. 横向子列表首次出现时能看到 3 个完整卡片和半个卡片，就从 4 开始测试；不要直接设成整组数据长度。
2. 子列表 item 结构和绑定规则相同，可以先共享 `RecycledViewPool`，再调 `setInitialPrefetchItemCount()`。预取不依赖共享池也能生效，共享池的作用是减少内层列表重复创建 ViewHolder 的机会。
3. bind 中图片加载要交给图片库缓存和异步解码，Adapter 只提交 URL 和占位状态；不要在 bind 里同步解码 Bitmap。
4. 用 Perfetto 看 `RV Prefetch`、`RV Nested Prefetch`、带 `forced - needed next frame` 的预取切片，以及 `RV onCreateViewHolder type=...`、`RV onBindViewHolder type=...` 的相对位置。预取切片出现但下一帧仍然 create，说明目标 position、预算、缓存或 `viewType` 还要继续核对。

`setItemViewCacheSize()` 设置的是缓存请求值。调大后，更多刚滑出屏幕的 ViewHolder 可以保留绑定状态，短距离回滑时可能少做几次 bind；代价是持有更多 View、图片引用和 item 状态。Feed 流、瀑布流和长列表别先凭经验调大，应先根据 create、bind、内存与 GC（垃圾回收）数据判断，并检查 `viewType`、payload 和共享 Pool。

Android 17 对 `targetSdkVersion >= 37` 的应用启用新的 MessageQueue 实现。它可以消除旧队列中的一类入队锁竞争，GapWorker 的 position 收集、排序、create / bind 预算和主线程执行属性都维持原样；具体差异见后文 DeliQueue 小节。

### 嵌套滚动与多 RecyclerView 场景优化

多 RecyclerView 场景常见于首页 Feed、频道页、卡片流和 ViewPager2。性能问题通常来自多层列表在同一帧里同时触发布局、绑定和预取，我们排查时要落到具体是哪一层触发的。

处理顺序可以固定下来：

- **避免无界测量**：不要把 RecyclerView 放进纵向 `NestedScrollView` 后，再让父容器要求它按全部内容高度测量。RecyclerView 可能一次准备大量 item，回收优势随之消失，行为接近把所有子 View 放进普通 `LinearLayout`。
- **优先合并同向列表**：纵向 RecyclerView 里再放纵向 RecyclerView，会增加触摸分发、NestedScrolling（父子容器协商滚动距离）和测量的复杂度。页面能由单个 RecyclerView 的多种 `viewType` 表达时，可以用 `ConcatAdapter` 把多个 Adapter 串成一个列表。
- **异向嵌套先共享 Pool**：纵向 Feed 里的横向卡片列表，如果 ViewHolder 创建规则兼容，可给内层列表共享 `RecycledViewPool`，再设置 initial prefetch。
- **容器尺寸不受数据影响时声明 fixed size**：`setHasFixedSize(true)` 表示 Adapter 内容变化不会改变 RecyclerView 自身的测量宽高。它不要求每个 item 等高，也不会阻止 item 内部重新 Measure / Layout。RecyclerView 为固定高度或 `match_parent` 时常可使用；若 RecyclerView 自身为 `wrap_content`，增删 item 会改变容器尺寸，就别开启。
- **动画按收益打开**：频繁局部刷新、点赞态变化、倒计时列表中，`DefaultItemAnimator` 的 change animation（内容变更动画）可能带来额外布局和闪烁。可以只关闭这类动画，保留插入、删除或移动动画。

下面这段代码用于“外层纵向 Feed + 内层横向卡片”的基础配置。它声明容器尺寸稳定、共享回收池，并按首次可见卡片数设置 initial prefetch。

```kotlin
fun RecyclerView.configureHorizontalCards(
    sharedPool: RecyclerView.RecycledViewPool,
    visibleCardCount: Int,
) {
    setHasFixedSize(true)
    setRecycledViewPool(sharedPool)
    layoutManager = LinearLayoutManager(context, RecyclerView.HORIZONTAL, false).apply {
        initialPrefetchItemCount = visibleCardCount + 1
        recycleChildrenOnDetach = true
    }
    (itemAnimator as? SimpleItemAnimator)?.supportsChangeAnimations = false
}
```

这段配置把 `visibleCardCount` 定义为“首次出现时完整可见的卡片数”，额外的 1 用来覆盖部分露出或紧邻视口的卡片。它还假设内层 RecyclerView 的自身尺寸由外层卡片确定，Adapter 内容变化不会改变其测量宽高。内层 item 可以有不同宽度或高度，`setHasFixedSize(true)` 也不会掩盖 child 的尺寸变化——它只表示 RecyclerView 处理 Adapter 更新时可以依赖容器尺寸不变。`recycleChildrenOnDetach = true` 会在 LayoutManager 分离时回收当前 child，方便其他列表复用，但恢复原列表时可能要多做工作。还要检查图片、播放器或 ComposeView 的资源清理时机。

### 变更动画与局部刷新的配合

局部刷新做完后，还要看 ItemAnimator。1.4.0 的 `DefaultItemAnimator.canReuseUpdatedViewHolder(holder, payloads)` 对非空 payload 直接允许复用原 holder，通常不会为这类更新走新旧 holder 的交叉淡入淡出；它仍可能执行移动等动画。空 payload、自定义 ItemAnimator 或其他状态要按实际路径分析，某次更新会不会走双 holder 过渡，以那条路径的实际行为为准。点赞、关注、计数器这类高频状态变更，通常只需要文本或图标状态切换，整行 change animation 可以省掉。

我们在同一台设备上录两段 Perfetto，一段保留 change animation，一段关闭 `supportsChangeAnimations`。如果关闭后 `RV OnLayout`、`RV onBindViewHolder` 和慢帧数量下降，并且交互视觉没有损失，就只在目标 RecyclerView 上关闭。`supportsChangeAnimations` 是 `SimpleItemAnimator` 的属性；同一个 RecyclerView 上用 `ConcatAdapter` 串起来的子 Adapter 会一起受到影响。

### SnapHelper、LayoutManager 与 ItemDecoration 的热路径

扩展组件容易把线性列表的局部工作重新放大成整表工作：

- 自定义 `SnapHelper` 只检查可见或邻近候选项，几何计算要覆盖 `reverseLayout`、RTL、padding、ItemDecoration 和可变尺寸 item；不要在 fling 目标计算中遍历完整数据集或触发新布局。
- 自定义 `LayoutManager` 必须正确处理 Adapter 更新、pre-layout、焦点、无障碍、滚动范围和回收规则。`onLayoutChildren()` 与 fill 路径要避免从头扫描全部数据，prefetch position 和 distance 要从布局几何推导。
- `ItemDecoration.getItemOffsets()` 位于布局计算，`onDraw()` / `onDrawOver()` 位于绘制阶段。这里应避免对象分配、复杂 Path 和整表扫描；缓存要使用稳定输入作为 key，防止 position 移动后复用旧结果。

这三类扩展组件的改动我们同样要放进同设备的 A/B trace 里验收；动画相关的收益判断见上一节。

### Android 17 的 DeliQueue

Android 17 在 `targetSdkVersion >= 37` 时默认启用无锁 MessageQueue 实现 DeliQueue。旧实现用一个 monitor（Java 对象锁）保护按时间排序的消息链表；DeliQueue 改成让生产者通过 Treiber stack 提交消息——一种用 CAS（Compare-And-Swap，比较并交换）更新栈顶的无锁栈——消费顺序仍由 Looper 独占、按执行时间排序的 min-heap（按执行时间排序的最小堆）维护。它削减的是旧 MessageQueue 的这类锁竞争；`onCreateViewHolder()`、`onBindViewHolder()`、item 测量/布局、图片解码、RenderThread 或 SurfaceFlinger 的耗时，仍要回到各自的路径去优化。

RecyclerView 1.4.0 的 `GapWorker.postFromTraversal()` 仍通过 `RecyclerView.post()` 把预取任务送入主线程队列。从投递到 GapWorker 开始执行之间仍可能排着更早到期的消息，也可能遇到长回调或 CPU 调度延迟——无锁入队之后，任务照样要等自己的执行时机。预取自身也只覆盖 holder 获取、create 和 bind，下一帧的测量/布局仍需单独分析。

我们排查时按现象分流：

- 主线程出现指向旧 `MessageQueue` 的 `monitor contention`（等待对象锁）时，才把队列锁列为候选。在 Android 17 量产系统上，用同一个 debuggable APK 切换 `USE_NEW_MESSAGEQUEUE`，每次重启进程后对照。这个[兼容性开关](https://developer.android.com/guide/app-compatibility/test-debug)用于定位原因，发布版性能另测。
- `RV Prefetch` 很晚、却没有队列锁等待时，检查前序 Looper 消息、主线程 Runnable 执行时间和 CPU 调度轨道。
- `RV onCreateViewHolder` / `RV onBindViewHolder` 很长时，回到 Pool、payload、图片和数据转换；`RV OnLayout` 很长时，回到约束和布局层级。
- App SurfaceFrame（应用侧帧）按时而 DisplayFrame（显示侧帧）迟到时，继续检查目标 layer、fence（跨处理单元同步信号）、SurfaceFlinger 与 HWC，别把它归到 DeliQueue。

适配 `targetSdkVersion 37` 时，还要清点通过反射读取 `MessageQueue.mMessages` 的测试、监控和调试工具；DeliQueue 只为二进制兼容保留该字段，启用新实现后它始终为 `null`。官方要求升级到 Espresso 3.7.0 或更高版本、Robolectric 4.17 或更高版本，并把 Robolectric 的 `@LooperMode(LEGACY)` 迁移到 `@LooperMode(PAUSED)`。业务侧仍要合并同一 item 的高频结果、限制主线程单次批量消费的工作量，并在页面生命周期结束时取消尚未应用的更新；无锁队列救不了消息堆积。

### RecyclerView vs LazyColumn 性能对比

`LazyColumn` 和 RecyclerView 都围绕可见窗口按需准备 item，也可能因预取，或焦点搜索、动画等 beyond-bounds（越过当前布局边界）访问，准备窗口之外的内容。Compose 的 `key` 为 item 提供跨位置变化仍稳定的身份，`contentType` 则告诉 Lazy 列表哪些 item 具有可兼容的组合结构。它和 RecyclerView 的 `viewType` / Pool 思路相近：类型划分越贴近可复用的 UI 结构，复用越稳定。

两者的选型要按页面条件来看：

| 页面条件 | 更适合 RecyclerView | 更适合 LazyColumn |
| --- | --- | --- |
| 既有 View 页面 | 已有 Adapter、图片库、曝光、分页和共享 Pool，单独引入 Compose 的混排成本高 | 实测迁移收益能覆盖 View/Compose 混排和回归验证成本 |
| item 类型很多 | Pool、`viewType`、payload 已经调好 | `key`、`contentType` 清晰，item 状态已移到稳定的数据层 |
| 高频局部刷新 | payload 和 ItemAnimator 可细调 | 状态粒度拆得足够细，避免整行重组 |
| 团队能力 | 熟悉 Perfetto + RecyclerView trace | 熟悉 Compose 重组、Layout Inspector、Macrobenchmark |

我们做迁移判断，要看同一设备、同一数据集和同一交互脚本。至少对比四组指标：慢帧率、P95 帧耗时（95% 的采样不超过该值）、内存峰值、首屏可交互时间。Compose 写法上，`LazyColumn` 的 `items` 内容里如果有反复排序、过滤或创建大对象的工作，这些工作会随重组重复发生，应按[官方 Compose 性能建议](https://developer.android.com/develop/ui/compose/performance/bestpractices)移到列表外计算，并用 `remember` 或更上游的数据层保存结果。

### RecyclerView 1.4 与自适应刷新率协作

RecyclerView 1.4.0 要求 `compileSdk >= 35`。运行在 API 35 及以上时，`OverScroller` 驱动的 fling（惯性滑动）或 smooth scroll（平滑滚动）如果还要继续，`ViewFlinger` 会尝试调用 `View.setFrameContentVelocity()`。设备上这个方法不可用时，`Api35Impl` 会捕获 `LinkageError`。

在 `android-17.0.0_r1` 的 `View.java` 中，只有 View 已挂接且 `mViewVelocityApi` 开启时才记录速度，有效期到下一次绘制。开启 `view` 跟踪后，可以找 `RecyclerView - setFrameContentVelocity:` 事件；自定义子类要按实际类名查。它只说明上报了速度。判断刷新率有没有变，还得对照 Display 支持范围、系统的刷新率决策和实际帧数据。

### 验收清单

RecyclerView 优化完成后，我们至少要跑一次本地 trace 和一次线上指标回看：

- Perfetto 中 `RV onCreateViewHolder type=...` 若在稳定滑动阶段持续出现，回看 Pool、`viewType`、新类型进入窗口和 initial prefetch。
- `RV onBindViewHolder type=...` 应结合完整帧 deadline 与同一帧其他主线程工作判断；如果 bind 耗时的高分位值持续变长，回看 payload、图片加载、文本处理和同步 I/O。
- `RV Prefetch` / `RV Nested Prefetch` 及 forced 变体出现后，核对目标 position 的 create / bind 是否前移，并检查后续关键帧成本；不要只按切片是否存在判断命中。
- 慢帧集中在 `RV OnLayout` 时，回到 22.1 节查 item 布局层级、`requestLayout()` 来源和 change animation。
- UI 线程按时完成后仍有 jank（卡顿），继续看 RenderThread、图形缓冲区入队 `queueBuffer` 和 SurfaceFlinger。Android 17 的 [`BufferTX - <layerName>`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.h) 是目标图层待处理缓冲区的计数器。计数上升说明有缓冲区到达，下降既可能是被采纳（latch），也可能是被丢弃。对照 `latchBuffer` 和 `setBuffer` 区分两种情况，再看对应 DisplayFrame 的送显时刻。FrameTimeline 需要 Android 12（API 31）及以上。
- 线上按页面、机型、刷新率、列表类型拆指标；只看全局平均值会把低端机和复杂页面的问题稀释掉。

这套检查的目标是把 RecyclerView 问题拆成四类：复用没命中、增量更新没生效、预取没赶上、嵌套布局太重。分类清楚后，优化动作才不会互相抵消。

### 源码与文档

- [RecyclerView 1.4.0 source jar](https://dl.google.com/dl/android/maven2/androidx/recyclerview/recyclerview/1.4.0/recyclerview-1.4.0-sources.jar)：`RecyclerView`、`GapWorker`、`DiffUtil`、`AsyncListDiffer`、`ListAdapter` 与 `LinearLayoutManager` 的固定源码基线。
- [RecyclerView 1.4.0 release notes](https://developer.android.com/jetpack/androidx/releases/recyclerview#recyclerview-1.4.0)：版本变化与 Adaptive Refresh Rate 的支持范围。
- [AndroidX versions](https://developer.android.com/jetpack/androidx/versions)：当前稳定版与预览版总表。
- [`RecyclerView.Adapter`](https://developer.android.com/reference/androidx/recyclerview/widget/RecyclerView.Adapter)：stable ID、整表更新与 payload 的契约。
- [`RecyclerView.setHasFixedSize()`](https://developer.android.com/reference/androidx/recyclerview/widget/RecyclerView#setHasFixedSize(boolean))：RecyclerView 自身尺寸不受 Adapter 内容影响的契约。
- [`DiffUtil`](https://developer.android.com/reference/androidx/recyclerview/widget/DiffUtil)：差异计算、move 检测与回调语义。
- [`AsyncListDiffer`](https://developer.android.com/reference/androidx/recyclerview/widget/AsyncListDiffer)：后台 diff、列表提交与只读当前列表。
- [`LinearLayoutManager.setInitialPrefetchItemCount()`](https://developer.android.com/reference/androidx/recyclerview/widget/LinearLayoutManager#setInitialPrefetchItemCount(int))：嵌套列表 initial prefetch 的范围。
- [Compose lists](https://developer.android.com/develop/ui/compose/lists)：Lazy 列表、key 与 `contentType`。
- [Compose performance best practices](https://developer.android.com/develop/ui/compose/performance/bestpractices)：列表外预计算、`remember` 与重组控制。
- [Android 17 `View.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java)：`setFrameContentVelocity()` 的平台入口。
- [Android 17 MessageQueue behavior change](https://developer.android.com/about/versions/17/changes/messagequeue)：target SDK 37 的 MessageQueue 行为变化。
- [Android 17 lock-free MessageQueue internals](https://developer.android.com/blog/posts/under-the-hood-android-17-lock-free-message-queue)：Treiber stack、min-heap 与锁竞争分析。

## LazyList 组合、测量与预取

RecyclerView 的复用单位是 ViewHolder，LazyList 的复用单位跟组合和 key 相关；我们把两边的机制对照着看，迁移时缓存数量和预取参数都要按这边的模型重新评估。

惰性布局（Lazy layout）把数据集总量与同时参与组合的列表项数量分开；单项耗时过长、身份错误、重复测量、同步输入输出或 GPU 过载这些老问题，仍要我们逐项排查。Compose Foundation 独立发布，LazyList 的键、复用和预取语义由库版本决定，`targetSdk=37` 改变的只是平台侧行为。

普通 `LazyColumn` 和惰性网格仍通过宿主应用窗口的标准 HWUI 路径生成画面。主线程上的组合、测量、放置（placement）和 `DisplayList` 更新只是前半程，后续还有 `RenderThread`、GPU、图形缓冲区提交、`SurfaceFlinger`、HWC 与送显。完整显示链路见 [13.8 Jetpack Compose 渲染管线：Composition、Layout 与 RenderNode](../../part2-performance/ch13-rendering-pipelines/08-compose-rendering-pipeline.md)，重组基础见 [22.3 Compose 性能、Compiler 与 Modifier.Node 诊断](03-compose-compiler-modifier-diagnostics.md)，列表动画的阶段判断见 [22.7 View、Compose 动画与共享元素性能](07-view-compose-animation-shared-transition.md)。

### 1. LazyLayout 每次滚动会做什么

一次滚动到底触发多少工作，我们从 `LazyLayout` 的测量策略看起。Foundation 1.12.0 的 `LazyColumn`、`LazyRow`、普通网格和交错网格都用到 `LazyLayout`，它在内部调用 `SubcomposeLayout`；DSL（声明列表用的配置语法）描述整个数据集，测量策略只为当前需要的索引请求界面内容。焦点或无障碍功能要求的 beyond-bounds 项目、粘性项目和动画暂时保留的项目，都可能让测量范围超出可见窗口。预取项和留待复用的槽位也会占内存，但不一定参与这次测量。

滚动增量不一定触发一次完整重测。Compose 1.12.0 的 `LazyListState.onScroll()` 会先尝试 `copyWithScrollDeltaWithoutRemeasure()`：

- 可见列表项集合不变、增量没有从一个项目跨进另一个项目、也没有粘性项目等特殊情况时，可以直接更新位置，只请求放置阶段。
- 新项目进入、旧项目离开、首项变化、约束变化或特殊布局条件出现时，会重新测量。
- 重新测量时，`LazyListMeasuredItemProvider` 按索引取得键、`contentType` 和已测量的可放置对象；已有的兼容组合可以复用，缺失或失效的内容才需要执行相应组合。

所以跟踪数据里出现布局区间，离“所有可见项目都重新组合”的结论还差一步确认：我们要分清组合、测量和放置，并核对本帧有没有从一个项目跨进另一个项目。

### 2. key 管业务身份

列表项没有提供自定义键时，`LazyLayout` 用位置生成默认键；显式返回索引，得到的同样是位置身份。两种键标识的都是位置，业务实体要靠稳定键来代表。还要留意，默认键对象与显式整数键是两种不同的键，切换键策略时身份连续性并没有保证。比如在列表头插入一条数据后，数字键 `0、1、2...` 照旧存在，只是这些位置已经对应不同的业务对象。常见后果包括：

- `remember` 状态可能跟着位置留给另一条数据。
- 内层 LazyRow 的滚动位置、输入状态或动画身份可能错配。
- 原本只需移动位置的项目需要按新参数更新。
- `animateItem()` 拿位置键只能做位置级别的判断，业务实体的新增、删除和移动要靠稳定键才能识别。

所以插入数据后，索引键照旧有效，只是指向换了内容：位置键仍然存在，变的是它对应的业务对象；“所有项目一律销毁”这个结论从这里推不出来。

<!-- gracker-diagram: a233-14-keys -->
![位置键会把状态留给错误实体](../../assets/diagrams/ch22/a233-14-keys.png)

图：稳定、唯一且可保存的业务键用于身份；默认位置键和显式整数键的对象类型不同。

自定义键必须稳定、唯一，并且在 Android 上可由 `Bundle` 保存，才能支持项目内 `rememberSaveable` 的恢复。数据库主键、稳定的 `Long`/`String` ID 或可保存的复合 ID 都是合适的选择；`hashCode()` 可能碰撞，也可能随对象实现变化，做唯一身份并不保险。

我们来看一个同时声明业务身份和结构类型的列表。

```kotlin
LazyColumn {
    items(
        items = rows,
        key = { row -> row.id },
        contentType = { row -> row.kind },
    ) { row ->
        when (row) {
            is FeedRow.Article -> ArticleRow(row)
            is FeedRow.Ad -> AdRow(row)
            is FeedRow.Divider -> DividerRow(row)
        }
    }
}
```

`id` 要在同一列表中唯一，`kind` 要反映可组合内容的结构。数据移动时，`LazyLayout` 可以用键查找新索引、维持首个可见项目的业务身份，并让保存状态跟随项目移动。

### 3. contentType 管复用兼容性

业务身份由键负责，`contentType` 管的是另一件事：它告诉 `LazyLayout` 哪些项目的组合结构兼容，可以把滚出后的旧槽位（slot，即可复用的组合位置）交给新项目。默认值 `null` 也是有效类型；未提供时，所有项目都被视为同一兼容类型。

Compose Foundation 1.12.0 的 `LazyLayoutItemReusePolicy` 用 `contentType` 相等判断槽位是否兼容，并为每种类型最多保留 7 个可复用槽位。这个数量属于当前内部实现，会随版本调整，设计时按“结构相近才复用”划分即可。

划分类型时，我们遵循两条约束：

- 文章卡、广告、分隔线、加载行等结构差异明显的项目使用不同类型。
- 同一结构、只有文本或数据不同的项目共用一个类型。

把每个业务 ID 当作 `contentType` 会阻断跨项目复用；把差异很大的结构都留为 `null`，会让 Compose 运行时尝试在不相似的内容之间复用。复用提供的是兼容的槽位，写入新数据时仍可能执行重组。

RecyclerView 的 `viewType` 与 Compose 的 `contentType` 都表达兼容分组，但容器、状态和复用实现不同；两者的内存或帧率表现，要各自测过再下结论。

### 4. 项目状态：remember、rememberSaveable 与数据状态

列表项滚出屏幕后，普通 `remember` 的值能保留多久？对应的组合还在使用、`remember` 的键也没变时，重组会沿用这个值；组合被移除后，值也随之丢失，即使节点还留着准备复用，`ReusableComposition.deactivate()` 也会清掉记住的值。所以稳定键管的是身份，`remember` 的值能活多久，只看组合是否还在、`remember` 自己的键有没有变。

`LazyLayout` 用 `SaveableStateHolder` 包装列表项。键和值都可保存时，`rememberSaveable` 可以让项目滚回来时恢复少量界面状态。但滚回来和重建 `Activity` 有个区别：Foundation 1.12.0 的 `LazySaveableStateHolder.performSave()` 会先清掉已离开组合且尚未回来的项目状态，避免把整份列表塞进 `Bundle`。别指望重建后能恢复每个离屏项。业务数据和大对象应交给 `ViewModel`、数据仓库或专用缓存。

例如，外层列表用 `items(key = …)` 指定稳定业务键，内层 `LazyRow` 用 `rememberLazyListState()` 保存首项索引和偏移。这样外层行移动时，滚动位置能跟着对应的行走。外层只用位置键，内层滚动位置就可能跟错行。不要把业务键传给 `rememberSaveable(key = …)`：这个自定义键重载已弃用，会绕过组合中的位置作用域。

#### 列表数据更新时缩小无效工作

页面层收到一份新列表，哪些行会重组？先看列表 `State` 的比较策略。`mutableStateOf` 默认按结构判等，换成内容相等的新列表不会触发更新。即使列表状态变了，`LazyLayout` 也只请求当前需要的项目。

再看行参数。Kotlin 2.0.20 起默认启用[强跳过模式（Strong Skipping）](https://developer.android.com/develop/ui/compose/performance/stability/strongskipping)。对于可跳过的行函数，稳定参数按 `equals()` 比较，不稳定参数按 `===` 比较。把每一行都重新构造成内容相同的新实例，如果行参数被推断为不稳定，仍可能失去跳过重组的机会。把同一个 `Flow` 分散到每行收集，又可能多出大量收集协程。

更可靠的做法包括：

- 行模型使用不可变数据，未变化的行尽量复用实例。
- 可组合函数参数只表达当前行需要的数据，避免把整个页面状态传进每一行。
- 回调捕获稳定 ID；用编译器报告和 Layout Inspector 确认哪些行可以跳过。
- 排序、分组、日期格式化等工作放在数据层，或按输入用 `remember` 缓存。
- 项目内容中不要同步执行数据库查询、文件读取和图片解码。

格式化器不变时，`remember(item.createdAt) { formatter.format(item.createdAt) }` 能避免同一次组合生命周期内重复计算。若格式化结果还依赖语言或时区，这些输入变化时也要让缓存失效。项目离开组合后再回来仍会重算。线程安全要看格式化器的实现，`remember` 本身给不了这层保证。

### 5. 高频滚动状态放在合适的观察位置

先看「回到顶部」按钮：它的显示条件通常只需读 `LazyListState.firstVisibleItemIndex`。这个索引不计入只出现在内容内边距里的项目；首项已经滚走一部分时，索引可能仍是 0，变化的是 `LazyListState.firstVisibleItemScrollOffset`。这两个属性都直接属于 `LazyListState`。

要看包括内边距在内的可见项，我们再读 `layoutInfo.visibleItemsInfo`。代价是 `layoutInfo` 每次滚动或重测后都会更新，在组合中直接读取它可能引起频繁重组，甚至陷入重组循环。

读取位置上我们按用途选工具：`derivedStateOf` 适合把高频输入转换成低频布尔值或离散结果，`snapshotFlow` 适合把滚动变化发送给埋点等副作用逻辑；前者控制状态通知频率，后者把 Compose 状态转换成可收集的数据流。

下面示例里，按钮的显示条件是 `firstVisibleItemIndex > 0`。只要索引还在 0，偏移量再大也不会触发 `onLeftTop()`；如果开始收集时索引就大于 0，首次发出的 `true` 也会触发回调。

```kotlin
@Composable
fun ScrollSignals(
    listState: LazyListState,
    onLeftTop: () -> Unit,
) {
    val showScrollToTop by remember(listState) {
        derivedStateOf { listState.firstVisibleItemIndex > 0 }
    }
    val currentOnLeftTop by rememberUpdatedState(onLeftTop)

    LaunchedEffect(listState) {
        snapshotFlow { listState.firstVisibleItemIndex > 0 }
            .filter { it }
            .collect { currentOnLeftTop() }
    }

    AnimatedVisibility(showScrollToTop) {
        ScrollToTopButton()
    }
}
```

`snapshotFlow` 只在观察到的结果与上次不同时再发值，`.filter { it }` 只放行 `true`。收集期间如果先观察到 `false`，再观察到 `true`，就会再次回调。快速往返时，中间状态可能被合并，回调次数和手势次数也就对不上。若界面需要连续视差，我们可以在 `Modifier.offset { ... }`、绘制回调或 `graphicsLayer` 回调中读取偏移量，把更新延后到布局或绘制阶段。

### 6. 项目切分与尺寸对首屏的影响

排查首屏的组合和测量开销时，我们先看列表 DSL 里每个 `item` 放了多少内容。`LazyLayout` 按索引请求列表项。把多个大型组件放在同一项里，哪怕首屏只露出其中一个，其余组件也要一起组合和测量。大块内容应各占一项，这样 `scrollToItem()` 才能按索引分别定位。轻量的分隔线可以和相邻内容放在同一项里。

零尺寸或严重低估尺寸的占位内容（placeholder），会让容器误判可见区域（viewport）能容纳很多项目，从而在首轮请求更多内容。异步加载后尺寸突变，又会改变可见范围和滚动位置。图片流应尽早给出宽高比或稳定高度；Paging 占位内容应接近加载后的尺寸。

项目尺寸不必全部相同，需要检查尺寸计算是否稳定：

- 文本、图片比例和约束是否在加载前后大幅跳变。
- `animateContentSize`、展开/收缩与位置动画是否叠加。
- 项目内的 `SubcomposeLayout`、自定义固有尺寸（intrinsic）测量或多次测量是否出现在慢帧。
- 同一帧新进入的复杂项目是否过多。

列表长度达到十万条，同屏组合的部分通常照旧；数据容器、Paging 内存、键到索引的查找、图片缓存和单次更新的差异规模，仍要单独测量。

### 7. 预取运行在主线程的剩余时间里

预取用的是主线程每一帧剩下的时间。Foundation 1.12.0 的默认策略会沿滚动方向请求相邻的下一项，执行预组合和预测量；方向改变或目标失效时，策略会取消旧请求。如果再滚动同样的距离就可能用到这项，策略会将请求标为 urgent（紧急），这时只要可用时间大于 0，就能通过 `shouldExecute()` 检查，无需超过该步骤的历史平均耗时。

1.12.0 的 `LazyListPrefetchStrategy` 仍是实验 API，`prefetchScheduler` 属性已弃用，官方不再支持自定义调度器。排查旧项目时却不能假定这个属性已经失效。`LazyListState` 仍会把它传给 `LazyLayoutPrefetchState`，`LazyLayout` 只有在它为 `null` 时才选用平台默认调度器。下文的 Android 调度时序以默认实现为准。

嵌套场景里，父 `LazyLayout` 预组合出包含子列表的项目后，会尝试预取子项。没有历史估算时，内层 LazyList 默认从首个可见索引开始请求预组合 2 项。测量结果会提供实际可见项数，供后续预取调整。若子树或数据随后改变，这些工作就可能白做。

Android 上的默认调度器 `AndroidPrefetchScheduler` 通过 `View.post` 和 `Choreographer.FrameCallback` 调度请求。通常它取 `View.drawingTime` 和最近一次帧起点中较晚的时刻，加上缓存的刷新周期，估算下一帧开始前还剩多少时间。预算不够时，未完成的工作留到后续帧。1.12.0 检测到 Robolectric 时会改用空调度器，别用这类单元测试判断真机上的预取是否生效。

有个例外：Foundation 1.12.0 中，如果距上次绘制时间已超过两个刷新周期，调度器会进入 `compose:lazy:prefetch:idle_frame`，给队首请求返回 `Long.MAX_VALUE` 作为可用时间。请求执行一次后就重置空闲标记，同一轮后续请求重新按剩余时间判断；该分支和 urgent 都在主线程执行。

分段执行还有一个实验开关：Foundation 1.12.0 中，回退标志 `ComposeFoundationFlags.isPausableCompositionInPrefetchEnabled` 默认是 `true`，启用后复杂项目的预组合可以多次恢复和暂停，后续有预算时再继续；组合完成后才应用结果，按需预测量。分段可能缩短单次占用主线程的时间，总耗时和内存占用我们还得分别测。遇到回归时，`ComposeFoundationFlags` 允许应用临时关闭新路径；官方也把这些标志定义为临时入口，长期方案要另外安排。

<!-- gracker-diagram: a233-19-compose-prefetch -->
![Compose 预取的阶段门禁](../../assets/diagrams/ch22/a233-19-compose-prefetch.png)

图：Foundation 1.12 可暂停的仅是组合阶段；应用结果、嵌套预取和预测量按需执行，也占用 UI 线程。

#### LazyLayoutCacheWindow 的前向与后向窗口

1.12.0 的 `LazyLayoutCacheWindow` 仍标注为实验 API：

- 前向窗口（ahead window）预先准备滚动方向前方的项目。
- 后向窗口（behind window）保留反方向上已经离开可见区域的项目，减少快速回滚时的重建。

窗口既可用 `Dp` 指定，也可按可见区域比例指定。两种形式表达的都是缓存范围，计量单位是距离或比例，与项目个数无关。

Foundation 1.12.0 的 Dp 窗口通过实验性重载 `rememberLazyListState(cacheWindow = …)` 设置：

```kotlin
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun CachedFeed(rows: List<FeedRow>) {
    val state = rememberLazyListState(
        cacheWindow = LazyLayoutCacheWindow(
            ahead = 200.dp,
            behind = 100.dp,
        )
    )

    LazyColumn(state = state) {
        items(rows, key = { it.id }) { row ->
            FeedRowContent(row)
        }
    }
}
```

上面的 `200.dp/100.dp` 只用于说明 API，算不上推荐参数。窗口越大，越可能提前完成组合和测量，也会保留更多组合、图片请求和状态；是否采用及窗口大小，我们按目标设备上的滚动速度、项目成本、内存峰值和帧耗时决定，API 31 及以上还可以看 `frameOverrunMs`。

升级到 Foundation 1.13.0 时，`LazyListPrefetchStrategy` 和在 `LazyListState` 上配置策略或窗口的重载都已弃用。按[迁移指南](https://developer.android.com/develop/ui/compose/lists)改用 `val state = rememberLazyListState()`，把窗口传给 `LazyColumn(state = state, cacheWindow = window)` 或 `LazyRow`。只改布局参数还不够。若创建 `state` 时仍传了旧策略或窗口，1.13.0 的 `LazyList` 会优先用 `state.legacyPrefetchStrategy`，新传的窗口就不起作用。

没有自定义配置时，1.13.0 的 LazyList 按可见项的主轴平均尺寸加上项间距估算前向窗口。估算值为 0 时窗口为 0，否则限制在视口的 10% 到 50% 之间。默认后向窗口为 0，非滚动事件也不会主动填充默认窗口。这样一来，短行可能一次预取多项，高卡片则可能预取得太晚。升级后先看目标项何时开始组合、何时完成测量，再决定是否调整窗口。

### 8. 嵌套滚动的约束与轴向

垂直 `LazyColumn` 内放水平 `LazyRow` 是官方支持的常见结构。两个方向的手势、预取和状态我们仍要分别分析。自定义 `NestedScrollConnection` 要按滚动前/后与惯性滚动前/后的协议报告已消费位移或速度；错误的消费值可能造成位移丢失、父子同时响应或速度突变。

同方向可滚动容器在子项没有有限尺寸时会遇到无限约束，典型例子是在带 `verticalScroll` 的 `Column` 内直接放入没有固定高度的 `LazyColumn`。此结构会抛出 `IllegalStateException`。可选设计包括：

- 合并为一个 LazyColumn，用 `item`、`items`、`stickyHeader` 表达页面段落。
- 子列表确有独立滚动语义时，给它有限高度。
- 父子使用不同滚动方向。

改用 `Row(Modifier.horizontalScroll(rememberScrollState())) { … }` 会一次组合全部子项，适合数据量明确且总内容较少的情况。切换前在目标设备上比较首屏组合耗时和内存占用，单看项数定不了分界线。

### 9. Paging 3 的数据预取与界面预取

Paging 的 `prefetchDistance` 控制访问列表位置时何时请求更多数据；`LazyLayout` 的预取和缓存窗口控制哪些界面项目提前组合、测量或保留。两者的单位与触发条件不同，参数数值无需相等。

[Paging Compose 3.2.0](https://developer.android.com/jetpack/androidx/releases/paging#3.2.0) 已提供 `itemKey` 和 `itemContentType`。示例用消息 ID 作业务键，已加载的消息共用 `"message"` 类型。

```kotlin
val lazyPagingItems = pager.flow.collectAsLazyPagingItems()

LazyColumn {
    items(
        count = lazyPagingItems.itemCount,
        key = lazyPagingItems.itemKey { message -> message.id },
        contentType = lazyPagingItems.itemContentType { "message" },
    ) { index ->
        val message = lazyPagingItems[index]
        if (message == null) {
            MessagePlaceholder(Modifier.height(72.dp))
        } else {
            MessageRow(message)
        }
    }
}
```

只有启用 `PagingConfig.enablePlaceholders`，而且 `PagingSource` 能算出尚未加载的条目数，Paging 才会为这些位置提供 `null` 占位项。示例中 `itemKey` 为已加载的消息保留业务身份，`itemContentType` 给占位项单独的内容类型。

把示例中的 `72.dp` 换成接近实际列表项的高度。占位项太矮，列表会继续请求后面的索引，可能让 `RemoteMediator`（负责协调远端与本地数据）连续加载多页，直到填满视口或数据耗尽。Paging 3.2.0 中，使用 `RemoteMediator` 和接收它的 `Pager` 构造函数仍需显式选择启用 `ExperimentalPagingApi`。

`lazyPagingItems[index]` 会把这次访问通知给 Paging，可能触发数据预取。上面的代码在组合列表项时就读取了数据，所以即使条目还没上屏，预组合也可能带来加载请求。排查请求为什么提前时，把索引访问和预组合的时间对齐。只想检查当前位置的内容时，用 `peek(index)`，它不发送访问通知。

下拉刷新等界面操作可以调用 `refresh()`。Paging 会创建新的 `PagingSource` 和新一代 `PagingData`，无需重新收集 `pager.flow`。配置了 `RemoteMediator` 时还会触发 `LoadType.REFRESH`。数据库更新等仓库层信号应走 `PagingSource.invalidate()`。刷新后要重组多少项目，仍取决于当前窗口、数据快照、键、`contentType` 和加载状态。

走 Paging 路径时，我们还要检查：

- `map`、`insertSeparators` 等转换放在 `PagingData` 数据流上，避免在项目函数体中同步执行耗时工作。
- 加载/错误行有独立键和结构类型，动画数量受控。
- 占位内容与真实内容的尺寸接近。
- 数据加载线程、数据库查询和网络耗时与主线程界面跟踪数据分开分析。

### 10. 网格与交错网格

Compose Foundation 1.12.0 包含 `LazyVerticalStaggeredGrid` 和 `LazyHorizontalStaggeredGrid`。普通网格按行（line）组织项目，交错网格按轨道安排主轴尺寸不同的项目；交错布局由 Foundation 直接提供。

普通网格的跨列数（span）会影响行划分和每个项目的尺寸约束。列数、可用宽度或跨列数变化后，相关可见行需要重新测量。复用兼容性仍由 `contentType` 判断；按 `(contentType, spanSize)` 组合分组的复用属于未承诺行为，设计时把复用判断建立在 `contentType` 上即可。

网格页面我们重点检查：

- `GridCells.Adaptive` 在窗口或折叠状态变化后是否改变列数。
- 自定义跨列数回调是否轻量，跨满整行的标题是否过多。
- 同一行中高度差异是否造成额外空白或频繁尺寸变化。
- 交错网格图片是否提前提供宽高比，避免加载后轨道大幅调整。
- 项目位置动画是否与列数变化同时运行。

大屏、多窗口和桌面模式下，交叉轴尺寸约束可能频繁变化。窗口、VSync、`FrameTimeline` 和 HWUI 行为由平台决定，网格的行/跨列算法仍由所用 Compose Foundation 版本决定。

### 11. 内存占用的来源与评估

`LazyLayout` 同时持有的内容可能来自多处：

- 当前测量需要的可见项目。
- 按 `contentType` 保留的可复用槽位。
- 尚未消费或取消的预取。
- 缓存窗口中的前向/后向项目。
- 当前被粘性定位、焦点、无障碍、动画或可见区域外操作固定的项目。
- `SaveableStateHolder` 保存的少量项目界面状态。

粘性标题只在候选项成为当前固定标题等需要时参与布局，历史上滚过的标题并不会都留在组合里。项目离开组合后，普通 `remember` 持有的大对象可以释放；图片加载库、业务缓存或 `ViewModel` 中的引用可能继续持有对象，需要分别检查这些缓存。

我们做内存评估时，应记录稳定的用户流程：冷启动进入列表、连续滚动、反向滚动、刷新和离开页面。比较 Java/Kotlin 堆、原生图形内存、图片缓存和 GC 停顿；对象由谁持有，要靠这些流程前后的对比回答，单次 `Debug.getMemoryInfo()` 快照回答不了。

### 12. 用 Perfetto 和 Macrobenchmark 归因

我们测量时要用 release 构建，开 R8 优化，并标记 profileable、non-debuggable。Debug 版本的编译状态、未优化代码、调试检查和工具连接可能放大惰性布局成本；Debug 版本里哪些代码是解释执行、哪些已经编译，取决于当时的编译状态。

我们按下面的顺序收集数据：

1. Macrobenchmark 用 UI Automator 重复同一次惯性滚动或拖动，采集 `FrameTimingMetric`。
2. 对照 `frameDurationCpuMs` 和 `frameCount`。[Benchmark 1.3.0](https://developer.android.com/jetpack/androidx/releases/benchmark#1.3.0) 的 `FrameTimingQuery` 从主线程 `Choreographer#doFrame` 开始算到对应的 RenderThread `DrawFrame` 结束。这个时间差不含 `doFrame` 开始前的等待，也不能拿两条线程的 CPU 时间相加来算。去掉不必要的轻量帧后，剩余帧的耗时分位数可能反而升高，这时要看帧数变了多少。Android 12（API 31）及以上优先看 `frameOverrunMs`，正值表示超出截止时间。
3. Android 12 及以上，在 Perfetto 的 `FrameTimeline` 中对齐应用帧的预期和实际时间线，再看对应的显示帧。Perfetto 文档注明这条路径不支持 `SurfaceView`，不要用宿主窗口的帧代替独立 Surface 的送显结果。
4. 查看主线程上的组合、测量、放置、输入输出和 ART/GC 区间。
5. 查看 `RenderThread`、GPU、图形缓冲区入队与 SurfaceFlinger，排查图片、阴影、透明度、模糊或缓冲区反压。
6. 用组合跟踪（Composition tracing）定位哪些项目执行了组合，用 [Layout Inspector](https://developer.android.com/develop/ui/compose/tooling/debug) 核对重组和跳过次数。

`Choreographer#doFrame` 覆盖主线程的帧回调，GPU 完成和送显要看后续轨道。普通系统跟踪默认看不到各个可组合函数。按[官方组合跟踪指南](https://developer.android.com/develop/ui/compose/tooling/tracing)用 Android Studio 采集时，至少需要 Flamingo、Compose UI 和 Compiler 1.3.0、API 30。应用要引入 `androidx.compose.runtime:runtime-tracing`，本文的 BOM 对应 1.12.0。跟踪字符串会增加 APK 体积。

手动录制和用 Macrobenchmark 录制时，`androidx.tracing:tracing-perfetto` 和 `androidx.tracing:tracing-perfetto-binary` 加在哪个模块，取决于谁发起采集：

- 从终端录制：把这两个依赖加到应用模块，给 Perfetto 配置 `track_event` 数据源。启动应用后，按指南向目标应用的 `androidx.tracing.perfetto.TracingReceiver` 发送 `androidx.tracing.perfetto.action.ENABLE_TRACING` 广播，再开始录制。
- 用 Macrobenchmark 录制：把两个依赖加到测试模块。Benchmark 1.3.0 在 API 30 及以上才会启用这条路径。测试参数用 `androidx.benchmark.perfettoSdkTracing.enable=true`。指南里的 `androidx.benchmark.fullTracing.enable` 是兼容名，只有没设前者时才会读取。

要查哪次状态写入引发了重组，官方另有重组跟踪（Recomposition tracing），需要 `runtime-tracing` 1.13.0 及以上和 API 29 及以上。它的开销更高，适合定位原因，不要用这份录制结果比较帧耗时。系统没有通用的 `compose-recomposition` atrace 开关，[`slice` 表](https://perfetto.dev/docs/analysis/sql-tables#slice)也没有可直接求和的通用 `skipped` 列。写查询前先核对实际的区间名和字段。

下面的 PerfettoSQL 用于列出与指定交互时段相交、标有卡顿类型的应用帧（API 31 及以上，需采集 FrameTimeline）。

```sql
SELECT
    a.id AS frame_slice_id,
    a.upid,
    a.ts / 1e6 AS ts_ms,
    a.dur / 1e6 AS actual_dur_ms,
    a.jank_type,
    a.on_time_finish,
    a.present_type,
    a.layer_name
FROM actual_frame_timeline_slice AS a
JOIN process AS p USING (upid)
WHERE p.name = 'com.example.app'
  AND a.dur >= 0
  AND a.ts < $end_ts
  AND a.ts + a.dur > $start_ts
  AND a.jank_type != 'None'
ORDER BY a.ts;
```

`$start_ts/$end_ts` 是待绑定的 SQL 参数，使用跟踪数据的纳秒时间基准；在没有参数绑定的查询环境中，先替换为整数。查询选取与 `[start_ts, end_ts)` 相交的已完成区间，时长仍保留整帧，不裁切到窗口。相同进程名可能对应不同 `upid`，一进程也可能有多个 layer，单窗口归因需继续限定目标 `upid` 与 `layer_name`。`actual_dur_ms` 是应用实际帧时间线区间的时长，结束点取应用 GPU 完成与图形缓冲区入队中较晚的时刻；它不等同于主线程 CPU 时间。

下面的查询用于列出同一时间段内主线程最长的区间事件。

```sql
SELECT
    s.id AS slice_id,
    p.upid,
    s.ts / 1e6 AS ts_ms,
    s.dur / 1e6 AS dur_ms,
    s.name
FROM slice AS s
JOIN thread_track AS tt ON s.track_id = tt.id
JOIN thread AS t ON tt.utid = t.utid
JOIN process AS p ON t.upid = p.upid
WHERE p.name = 'com.example.app'
  AND t.tid = p.pid
  AND s.dur >= 0
  AND s.ts < $end_ts
  AND s.ts + s.dur > $start_ts
ORDER BY s.dur DESC
LIMIT 100;
```

这些是完整区间的 inclusive 墙钟时长，可能包含子区间与线程等待；父子区间之间可能互相包含，要分别看，它们和 Running CPU 时间也是两个不同的量。先从结果中识别 Compose、测量、图片、业务跟踪或 GC 相关名称，再回到时间轴核对线程状态。区间名称会随库版本和是否开启组合跟踪而变化，固定字符串只在特定版本、特定跟踪配置下有效。

如果怀疑对象频繁分配和回收，应使用分配记录（allocation recording）或合适的堆分析器（heap profiler）查找分配调用栈；堆大小计数器只能显示存量变化，给不出每次分配的类型与调用点。GC 与卡顿同时出现只说明时间上相关，我们还要找出造成回收压力的对象来源。

### 13. PausableComposition 的适用范围

`PausableComposition` 是 Compose Runtime 提供的可暂停子组合状态机，Foundation 的惰性预取决定是否使用它。它能暂停的只有组合阶段，测量、图片解码、Binder、GPU 或任意 Kotlin 代码都切分不了。Foundation 1.12.0 的可暂停预取先组合、再应用结果；有嵌套列表时还会尝试预取子项，请求带有测量约束时才预测量。只有组合阶段能在编译器生成的合法暂停点让出执行权。

`setPausableContent()` 返回 `PausedComposition`。反复调用 `resume(shouldPause)`，直到 `isComplete` 为 `true`，再调用 `apply()`。`shouldPause` 返回 `true` 只是请求暂停，当前调用可能继续到下一个合法暂停点。若没有立即 `apply()`，其间读过的 `State` 又变了，`isComplete` 可能变回 `false`。所以应用结果前要再检查一次，必要时继续 `resume()`。

`apply()` 或 `cancel()` 后都不能再用这个暂停句柄。取消后，创建句柄的组合处于不确定状态，必须丢弃。执行中抛出异常也会让暂停组合失效。普通列表由 Foundation 管理这些步骤。

Android 端预取调度器在主线程消息队列的帧间空隙运行。Foundation 1.12.0 使用 `View.drawingTime`、最近一次帧起点、静态缓存的显示刷新周期，以及历史组合/测量成本判断是否还有预算；它不直接读取 Android 17 `FrameData` 的截止时间。平台首选 `FrameTimeline` 与 Compose 预取预算来自不同数据源，跟踪分析时要分别记录。

`LazyLayoutCacheWindow` 决定前方准备和后方保留的范围，`PausableComposition` 只改变候选项目的组合调度。扩大前向窗口可能增加预取工作，扩大后向窗口则可能延长节点、状态和图片资源的生命周期。我们判断回归时，应分别查看 `compose:lazy:prefetch:*` 中的 `compose`、`apply`、`measure` 区间、下一帧启动时间、`FrameTimeline` 超期时间与内存峰值。组合区间变短而应用或测量区间仍然很长，预取仍可能造成卡顿。

业务优化顺序仍是提供稳定键和合适的 `contentType`、移出同步输入输出与复杂转换、稳定项目尺寸，再调整缓存窗口与预取。A/B 实验要记录版本标志、显示刷新率、数据集、构建类型和设备热状态；结论以实验数据为准，“升级到某版 Compose”本身说明不了问题。

### 14. Android 17 平台与内核的分工

平台侧提供的是 `Choreographer`、`FrameTimeline`、HWUI、窗口和系统合成路径。Compose 1.12.0 的 `LazyLayout` 算法打包在应用内；可暂停组合、缓存窗口或新的项目复用策略，都随所用 Compose 版本走，升级 `targetSdk` 单独开启不了它们。

本文用于源码定位的内核参考标签是 `android17-6.18-2026-06_r6`，各台 Android 17 设备的实际内核版本可能不同：调度器、CPU 调频（cpufreq）、热限制（thermal）、内存回收和同步 fence 等待影响主线程、`RenderThread` 或 GPU 驱动任务何时运行；键/`contentType`、项目移除和 `PagingData` 代际则由应用侧代码决定。跟踪数据出现线程可运行但迟迟未获调度、频率或热限制、内存回收或 fence 等待时，我们再看内核侧数据即可。

### 15. LazyList 与 RecyclerView 的选型

选型没有脱离页面场景的固定胜者。Compose `LazyLayout` 与 `RecyclerView` 都支持按需创建和复用，状态模型、布局、预取、动画和工具链各有差异；我们下结论要看当前应用自己的发布版基准测试，公开资料只作参考。

- 新 Compose 页面可优先使用 `LazyLayout`，并建立键/`contentType`、Paging 和 Macrobenchmark 基线。
- 已稳定运行的 `RecyclerView` 页面无需只为统一技术栈而迁移；迁移收益要覆盖互操作、功能回归和性能验证成本。
- `RecyclerView` 项目内大量使用 `ComposeView` 会增加组合生命周期管理；`LazyColumn` 中大量使用 `AndroidView` 也会增加 View 创建、复用和桥接成本。
- 同一页面的两种实现要在相同数据、图片缓存、编译模式、设备温度和交互脚本下比较。

### 16. 版本升级、同版本 A/B 与回退

Pausable Composition 是 Compose Runtime 与 Foundation 的库能力，不由 Android API 级别开启。我们排查前要确认最终解析出的 Runtime、Foundation 与 UI 版本；BOM 或 version catalog 中声明的版本只是声明值，三者被传递依赖分别升级或降级时，源码默认值和运行时行为都可能与预期不同。

```bash
./gradlew :app:dependencyInsight \
  --dependency androidx.compose.runtime:runtime \
  --configuration releaseRuntimeClasspath

./gradlew :app:dependencyInsight \
  --dependency androidx.compose.foundation:foundation \
  --configuration releaseRuntimeClasspath

./gradlew :app:dependencyInsight \
  --dependency androidx.compose.ui:ui \
  --configuration releaseRuntimeClasspath
```

`ComposeFoundationFlags.isPausableCompositionInPrefetchEnabled` 是临时实验开关，1.10.6 曾因稳定性问题默认关闭，1.12.0 默认开启。[Foundation 发布说明](https://developer.android.com/jetpack/androidx/releases/compose-foundation)在 1.13.0-alpha03 记录了移除这个开关的变更，1.13.0 正式版已没有这个字段。升级到 1.13.0 时我们应移除赋值和对应的 R8 规则；那一版已经没有这个字段，再拿这个开关做对照也就无从谈起。

排查 Foundation 1.12.0 的回归时，我们用同一份代码构建两个独立变体，在同一台设备上对照：一个保留默认值，一个在首次使用 Compose 前关闭该标志。下面使用 `attachBaseContext()`，早于通常的 ContentProvider 初始化；仍须检查 Application 的静态/字段初始化及其他更早入口是否已经使用 Compose。

Compose 代码加载后再改标志属于未定义行为，所以同一进程运行中也没法动态切换；两组都要冷启动独立进程，并保持 R8、Baseline Profile、数据、图片缓存、刷新率和温度条件一致。发布变体还应按该版本 `ComposeFoundationFlags` 的源码建议，配套固定值的 R8 `-assumevalues` 规则，并核查最终 APK 的分支；运行时赋值之外，发布构建仍要单独核验。

```kotlin
@OptIn(ExperimentalFoundationApi::class)
class BenchmarkLegacyPrefetchApp : Application() {
    override fun attachBaseContext(base: Context) {
        ComposeFoundationFlags.isPausableCompositionInPrefetchEnabled = false
        super.attachBaseContext(base)
    }
}
```

我们对照这两个 1.12.0 变体时，在 API 31 及以上设备上先比较 `frameOverrunMs` 的 p50/p90/p95/p99 与内存峰值，再在 Perfetto 中区分 `compose:lazy:prefetch:compose`、`apply`、`resolve-nested` 和 `measure`。只有同版本对照稳定指向可暂停预取，而且短期没有已修复补丁时，才把关闭标志当成生产回退。长期方案仍是升级修复版本、减轻列表项工作或调整缓存窗口，并在回退后重新测量旧的完整组合路径。

### 17. 源码与资料索引

Compose 行为按 BOM 2026.08.00 与 1.12.0 source JAR 复核：

- [Compose BOM 2026.08.00 POM](https://dl.google.com/dl/android/maven2/androidx/compose/compose-bom/2026.08.00/compose-bom-2026.08.00.pom)。
- [`androidx.compose.foundation:foundation:1.12.0` 源码](https://dl.google.com/dl/android/maven2/androidx/compose/foundation/foundation/1.12.0/foundation-1.12.0-sources.jar)：`LazyListState.kt`、`LazyListMeasure.kt`、`LazyListPrefetchStrategy.kt`、`LazyLayout.kt`、`LazyLayoutItemContentFactory.kt`、`LazyLayoutPrefetchState.kt`、网格与交错网格实现。
- [`androidx.compose.foundation:foundation-android:1.12.0` 源码](https://dl.google.com/dl/android/maven2/androidx/compose/foundation/foundation-android/1.12.0/foundation-android-1.12.0-sources.jar)：`PrefetchScheduler.android.kt`。
- [`androidx.compose.runtime:runtime:1.12.0` 源码](https://dl.google.com/dl/android/maven2/androidx/compose/runtime/runtime/1.12.0/runtime-1.12.0-sources.jar)：`PausableComposition.kt`、`SnapshotFlow.kt`、`SnapshotState.kt` 与 `Composition.kt`。
- [`androidx.compose.runtime:runtime-saveable:1.12.0` 源码](https://dl.google.com/dl/android/maven2/androidx/compose/runtime/runtime-saveable/1.12.0/runtime-saveable-1.12.0-sources.jar)：`RememberSaveable.kt` 和 `SaveableStateHolder.kt`。
- [Foundation 1.13.0 迁移对照源码](https://dl.google.com/dl/android/maven2/androidx/compose/foundation/foundation/1.13.0/foundation-1.13.0-sources.jar)：`LazyDsl.kt`、`LazyListState.kt`、`LazyListPrefetchStrategy.kt`、`ComposeFoundationFlags.kt`。

对照 Compose 1.10.0 的实现：

- [`androidx.compose.foundation:foundation:1.10.0` 源码](https://dl.google.com/dl/android/maven2/androidx/compose/foundation/foundation/1.10.0/foundation-1.10.0-sources.jar)：`LazyListState.kt`、`LazyListMeasure.kt`、`LazyListPrefetchStrategy.kt`、`LazyLayout.kt`、`LazyLayoutItemContentFactory.kt`、`LazyLayoutPrefetchState.kt`、Grid 与 Staggered Grid 实现。
- [`androidx.compose.foundation:foundation-android:1.10.0` 源码](https://dl.google.com/dl/android/maven2/androidx/compose/foundation/foundation-android/1.10.0/foundation-android-1.10.0-sources.jar)：`PrefetchScheduler.android.kt`。
- [`androidx.compose.runtime:runtime:1.10.0` 源码](https://dl.google.com/dl/android/maven2/androidx/compose/runtime/runtime/1.10.0/runtime-1.10.0-sources.jar)：Snapshot 与 Composition 的运行时实现。

平台与内核固定基线：

- [Android 17 `Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)。
- [`android17-6.18-2026-06_r6` kernel tag](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/)。

API、测量和诊断资料：

- [Lazy lists、grids、staggered grids、key、contentType 与 Paging](https://developer.android.com/develop/ui/compose/lists)。
- [Compose 性能实践](https://developer.android.com/develop/ui/compose/performance/bestpractices)。
- [Compose phases 与延后 State 读取](https://developer.android.com/develop/ui/compose/phases)。
- [Paging `LazyPagingItems` API](https://developer.android.com/reference/kotlin/androidx/paging/compose/LazyPagingItems)。
- [Composition tracing](https://developer.android.com/develop/ui/compose/tooling/tracing)。
- [Macrobenchmark FrameTimingMetric](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)，以及 [FrameTimingMetric 各指标的适用范围](https://developer.android.com/reference/androidx/benchmark/macro/FrameTimingMetric)。
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)。

### 检查清单

- 键是否稳定、唯一、可由 `Bundle` 保存，并代表业务实体？
- `contentType` 是否代表结构兼容性，划分是否过粗或过细？
- 项目离开组合后，普通 `remember` 状态是否允许丢失？需要恢复的状态是否适合 `rememberSaveable`？
- 高频 `layoutInfo`/偏移量读取发生在组合、布局还是绘制阶段？
- 一个 DSL 项目是否包含过多独立内容？
- 占位内容与真实项目的尺寸是否接近？
- 默认预取、嵌套预取或缓存窗口是否增加主线程和内存压力？
- 同方向嵌套滚动是否有有限约束？
- Paging 数据预取与 `LazyLayout` 界面预取是否分别测量？
- 网格的列数、跨列数、轨道和图片比例变化是否造成重新测量？
- 慢帧是否由 `FrameTimeline`、主线程、`RenderThread`/GPU 和系统合成共同证明？

## 全文小结

RecyclerView 的优化单位是 ViewHolder 的创建、绑定、复用与布局，LazyList 则要分别管理项目身份、组合、测量和预取。无论哪一边，我们都先减少可见路径上的无效工作，再决定要不要扩大缓存或预取窗口；扩大保留范围会增加内存占用，也可能占用下一帧需要的主线程时间。迁移与调参要在相同数据、滑动场景和设备上同时验证慢帧、分配与页面退出后的资源回落。
