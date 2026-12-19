---
status: finalized
title: 文字渲染性能
chapter: '2.6'
section: '2.6'
applicable_versions: Android 8.0 (API 26) - Android 17 (API 37)
last_verified: '2026-12-19'
last_source_verified_at: '2026-12-19'
verification_scope_note: 2026-12-19 核对了 android-17.0.0_r1 的 TextView 重排、布局选择、整形与断行、缓存、HWUI 录制和回放、FrameTimeline 及 SDK 版本表；AndroidX 部分按当日 androidx-main 核对。示例做了编译检查，未在设备上测量耗时。
last_rework_at: '2026-12-19T09:41:39+08:00'
last_idle_audit_at: '2026-10-24T10:39:20+08:00'
last_verified_against: AOSP android-17.0.0_r1 frameworks/base + frameworks/minikin + external/harfbuzz_ng + external/skia; AndroidX androidx-main emoji2 + appcompat; Android Developers PrecomputedText + StaticLayout.Builder + emoji2; Perfetto Android system tracing
confidence: high
sources:
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/widget/TextView.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/BoringLayout.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/StaticLayout.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/DynamicLayout.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/PrecomputedText.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/MeasuredParagraph.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/text/MeasuredText.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/SkiaCanvas.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaRecordingCanvas.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaRecordingCanvas.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/method/SingleLineTransformationMethod.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/include/minikin/LayoutCache.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/LayoutCore.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/FontCollection.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/WordBreaker.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/LineBreaker.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/include/minikin/Hyphenator.h
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/frametimeline.md
- type: aosp
  path: https://android.googlesource.com/platform/external/harfbuzz_ng/+/refs/tags/android-17.0.0_r1/meson.build
- type: aosp
  path: https://android.googlesource.com/platform/external/skia/+/refs/tags/android-17.0.0_r1/src/text/gpu/StrikeCache.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/attrs.xml
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/TextLine.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/include/minikin/Constants.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/Font.cpp
- type: aosp
  path: https://android.googlesource.com/platform/prebuilts/sdk/+/refs/tags/android-17.0.0_r1/current/public/data/api-versions.xml
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/androidx-main/appcompat/appcompat/src/main/java/androidx/appcompat/widget/AppCompatTextView.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/androidx-main/core/core/src/main/java/androidx/core/text/PrecomputedTextCompat.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/androidx-main/emoji2/emoji2/src/main/java/androidx/emoji2/text/EmojiCompat.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/androidx-main/emoji2/emoji2/src/main/java/androidx/emoji2/text/EmojiCompatInitializer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/androidx-main/emoji2/emoji2/src/main/java/androidx/emoji2/text/TypefaceEmojiRasterizer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/support/+/androidx-main/recyclerview/recyclerview/src/main/java/androidx/recyclerview/widget/RecyclerView.java
- type: official
  path: https://perfetto.dev/docs/data-sources/atrace
- type: official
  path: https://developer.android.com/reference/android/text/PrecomputedText
- type: official
  path: https://developer.android.com/reference/android/text/StaticLayout.Builder
- type: official
  path: https://developer.android.com/develop/ui/views/text-and-emoji/emoji2
- type: official
  path: https://perfetto.dev/docs/learning-more/android
- type: material
  path: rendering_pipelines/S01_rendering_types_overview.md
- type: material
  path: rendering_pipelines/S02_aosp_standard_type.md
tags:
  - text
  - rendering
  - minikin
  - skia
  - emoji
  - layout
  - textview
  - staticlayout
related_chapters:
- '2.1'
- '2.3'
- '2.4'
- '22.2'
- '22.1'
---

# 文字渲染性能

一段文字从业务数据变成屏幕像素，至少要经过内容处理、段落测量、换行、View 绘制命令录制、Skia glyph（字形）资源准备和窗口 buffer 提交。这些工作分布在不同线程，也受不同缓存约束，把文字卡顿只记在 `TextView.onMeasure()` 头上，往往会查偏方向。

排查时我们先回答两个问题：

1. 本帧为什么需要重新排版或重录文字？
2. 最早超时的是主线程、RenderThread 与 GPU，还是后续窗口显示链路？

比如，列表项换了一段文字，trace 里 `setText()` 很长，后面却没有对应的 `TextView.onMeasure()`。这时就能排除排版开销吗？不能。宽度固定时，`TextView` 可能在 `setText()` 返回之前就排好了版。反过来，RenderThread 上有文字绘制开销，也不能据此断定主线程重新做了文字整形（shaping）。

下面以 Android 17（`android-17.0.0_r1`）的硬件加速 View 窗口为例。内部方法、缓存容量和 trace 名称按这个版本解读，公开 API 的起始版本另行标注。

## 文字工作的五个层次

拿到文字相关的卡顿，我们第一步是按线程和产物把工作拆开：同样表现为“文字慢”，慢的可能在测量、在绘制录制，也可能在字形准备，对应的优化完全不同。普通 View 页面走的是标准 HWUI（Android 硬件加速 UI 渲染库）应用窗口路径，文字工作可以分成五层：

| 层次 | 常见线程 | 主要产物 | 典型触发条件 |
|---|---|---|---|
| 内容处理 | 调用 `setText()` 的线程，通常是主线程 | `CharSequence`、Span（附加在文本区间上的样式或行为）、EmojiCompat 处理结果 | bind（把数据绑定到 View）、文本更新、filter（过滤器）、linkify（识别并添加链接）、emoji 处理 |
| 排版准备 | 主线程，或显式预计算线程 | `MeasuredParagraph` 与 `MeasuredText`、行断点、`Layout` | 新文本、宽度或测量参数变化 |
| 绘制录制 | 主线程 | RenderNode 与 DisplayList（可重复回放的绘制命令列表）中的文字绘制命令、Skia text blob（批量文字绘制数据） | View 失效、DisplayList 需要重录 |
| 绘制执行 | RenderThread 与 GPU | strike 与 glyph（特定字体参数下的字形资源）、应用窗口 buffer | DisplayList 回放、字形资源冷启动、GPU 提交 |
| 显示 | SurfaceFlinger、HWC（Hardware Composer，硬件合成器）与 Display | 合成后的 display frame（显示帧） | buffer latch（把本帧 buffer 纳入合成）、composition（合成）、present（送显） |

标准 View 路径中，`SkiaCanvas::drawGlyphs()` 在主线程录制时就通过 `SkTextBlobBuilder` 构造 text blob，并把绘制命令交给 `SkiaRecordingCanvas` 的内部录制器。RenderThread 后续回放这些命令，准备绘制所需的 strike/glyph 资源。排查时我们要把 text blob 构造与字形资源准备分开计时。

以已有文字 Layout 的 `TextView` 为例，换了内容之后，重排可能发生在两个地方。图中只画需要重新排版的路径；软件 Canvas、自定义原生文字引擎或独立 Surface 要另行分析。

```mermaid
flowchart LR
    ST["setText"] --> RL{"checkForRelayout"}
    RL -->|可沿用布局宽度| LS["makeNewLayout / makeSingleLayout"]
    RL -->|需重新确定宽度| RQ["nullLayouts / requestLayout"]
    RQ --> OM["后续 TextView.onMeasure"]
    OM --> LS
    LS --> BL["BoringLayout"]
    LS --> DL["DynamicLayout"]
    LS --> SL["StaticLayout"]
    SL --> MP["取得或构建 MeasuredParagraph / MeasuredText"]
    MP --> LB["LineBreaker 换行"]
    BL --> LD["Layout.draw / TextLine"]
    DL --> LD
    LB --> LD
    LD --> RN["RecordingCanvas / RenderNode DisplayList"]
    RN --> RT["RenderThread / Skia"]
    RT --> BW["App Window buffer / BLAST"]
    BW --> SF["SurfaceFlinger / HWC / present"]
```

看一个常见的例子：列表标题宽高固定，扣掉内边距后还有空间，没有 hint（提示文字），也没开跑马灯。`checkForRelayout()` 会按原宽度直接调用 `makeNewLayout()`。这条分支可以在 `autoSizeText()` 和 `invalidate()` 后返回，无须再为这次换字调用 `requestLayout()`。如果高度随内容变化，排完发现高度变了，仍可能再请求 View 布局。

反过来，看到 `requestLayout()` 也不能断定文字 Layout 重建了。`ViewRootImpl.performTraversals()` 处理窗口的布局请求，`View.measure()` 还要看尺寸约束和测量缓存。即使进了 `TextView.onMeasure()`，已有布局仍可能满足要求。滚动时如果只是列表项的位置变了，连 DisplayList 也可能复用。

## `TextView` 怎样选择 Layout

一段文本最终交给哪个 Layout 排版，`TextView` 有一套固定的判断顺序。`TextView.makeNewLayout()` 最终调用 `makeSingleLayout()`：先看文本是否需要 `DynamicLayout`；其余文本由 `BoringLayout.isBoring()` 做资格检查，资格和宽度条件都通过时用 `BoringLayout`，否则用 `StaticLayout`。常见的“单行用 Boring、多行用 Static、EditText 用 Dynamic”只是这条顺序的粗略概括。我们评估文字测量成本前，先要弄清目标文本实际落在哪条路径上。

### `DynamicLayout`：面向可变或可选择文本

我们先看 `TextView` 什么时候判定文本需要 `DynamicLayout`：`TextView.useDynamicLayout()` 在以下任一条件成立时返回 true：

- 文本可选择；
- `mSpannable` 非空，并且当前文本没有以 `PrecomputedText` 形式保存。

可选择的普通 `TextView` 也可能走这条路。`DynamicLayout.reflow()` 会把修改范围扩到段落边界，遇到 `WrapTogetherSpan` 还可能继续往外扩，排完再更新供硬件加速绘制使用的文本分块。所以改一个字不必重排全文，但如果全文只有一个长段落，改一个字也可能要重排整段。

### `BoringLayout` 的资格条件

轮不到 `DynamicLayout` 的文本，`TextView` 会把经过 transformation（文本转换）的显示文本 `mTransformed` 交给 `BoringLayout.isBoring()` 做资格检查。实现会拒绝以下几类显示文本：

- 换行符或制表符；
- 可能影响双向文本的字符和 surrogate code unit（UTF-16 代理代码单元）；
- 按 text-direction heuristic（文本方向判断规则）判定为 RTL（从右向左）的整段文本；
- 任意 `ParagraphStyle`。

`CharacterStyle` 未必让 `isBoring()` 失败。通过检查后，还要看两个宽度：文字宽度不能超过排版宽度 `wantWidth`；如果只超过了省略宽度 `ellipsisWidth`，允许 ellipsize（截断并显示省略号）时仍可用 `BoringLayout`。启用横向滚动后，`wantWidth` 可能远大于控件的可见宽度。

`maxLines = 1` 只限制最大行数。`setSingleLine(true)` 还会启用横向滚动，安装 `SingleLineTransformationMethod`，把换行符显示为空格、回车符替换为不可见的 `U+FEFF`。所以原文里有换行符，显示文本里未必还有。要确认实际走了哪条路，等布局完成后再看 `textView.layout?.javaClass?.simpleName`；刚改完文字或宽度时，`getLayout()` 可能返回 `null`。

XML 属性 `android:singleLine` 从 API 15 起已弃用。静态文本用 `android:maxLines` 限制行数，可编辑文本用 `android:inputType` 中的 `textMultiLine` 标志控制多行输入。两者同时指定时，`inputType` 的标志优先于 `singleLine`。

Java 方法 `setSingleLine(boolean)` 没有弃用。在 Android 17 上，对 `EDITABLE` 缓冲区开启单行时，如果没有 `InputFilter.LengthFilter`，系统会加上 5000 个 UTF-16 代码单元的长度限制，并重新过滤已有文本。关闭单行也不会自动还原之前的所有自定义设置。

显示文本仍包含 RTL、用 UTF-16 代理对表示的 emoji 或段落级样式时，单行显示仍可能落到 `StaticLayout`；反过来，部分 BMP（Unicode 基本多文种平面）文字即使不是拉丁字母，只要满足上述条件，也可能被判定为 boring。

`BoringLayout` 的“简单”指单行、LTR（从左向右）和较少的段落结构，整形这一步照常执行：`isBoring()` 仍要通过 `TextLine.metrics()` 计算宽度和字体指标，ellipsize 后还可能再次测量。它的工作量少于完整的多行换行，但单次 `Paint.measureText()` 估算不了它。

<!-- gracker-diagram: ch02-06-layout-choice -->
![TextView 先检查 Dynamic，再判断 Boring 资格与宽度](../../assets/diagrams/ch02/ch02-06-layout-choice.png)

图：DynamicLayout 优先于 Boring 判断。其余文本需要通过字符、方向和段落结构资格检查，再满足宽度或省略条件，才会使用 BoringLayout；否则进入 StaticLayout。单行配置不会跳过这些判断，Boring 也仍然需要测量与整形。

### `StaticLayout`：不可变多行文本的主路径

`StaticLayout.Builder` 从 API 23 起可用，旧的公开构造方法从 API 28 起弃用。自己构建 `StaticLayout` 时，用 `StaticLayout.Builder.obtain()` 取得 Builder。调用 `build()` 后就不能再用这个 Builder，即使只想换个宽度，也要重新 `obtain()`。

`StaticLayout` 排版时主要做两件事：

1. 为每个段落取得或创建 `PrecomputedText.ParagraphInfo`，其中保存 `MeasuredParagraph`；
2. 用断行策略、hyphenation（自动连字符）、两端对齐等参数配置 `LineBreaker`。逐段调用 `computeLineBreaks()` 时，传入 `measuredPara.getMeasuredText()`、包含宽度和缩进等信息的段落约束，以及已经排出的行数。

`StaticLayout` 还要处理 `LeadingMarginSpan`、`LineHeightSpan`、制表位、ellipsize、最大行数、行高和每行方向信息。排查长文本时，除了字符数，我们还要看段落数、Span 把文本切成了多少个测量片段、可用宽度、断行策略，以及有没有发生字体 fallback（当前字体缺字时尝试换用其他字体）。

## Minikin：字体选择、整形和断行

字体选择和整形不一定要等到选定 Layout 以后。前面 `isBoring()` 要算宽度，后面讲的 `PrecomputedText` 也能提前测量。需要新建 `LayoutPiece` 时，Minikin 调用 `FontCollection::itemize()`，根据字体覆盖范围等条件把输入分成连续的文本片段。每个片段内再按文字体系细分，分别调用 HarfBuzz 的 `hb_shape()`。`android-17.0.0_r1` 中的 `external/harfbuzz_ng` 对应 HarfBuzz 11.4.1。

整形（shaping）把 Unicode 输入映射成 glyph、cluster（共同参与排版的一组字符）、advance（排版推进距离）和 offset（字形偏移）。按“一个 Unicode 码点对应一个 glyph”来估整形复杂度会走样：连字、组合附加符号、emoji ZWJ（Zero Width Joiner，零宽连接符）序列、variation selector（变体选择符）和字体 fallback 都会影响码点与 glyph 的对应关系。不同语言文字体系之间也没有固定的开销倍数，所以复杂度这一项，我们以目标字体、真实语料和设备上的实测为准。

### 断行包含两个阶段

Minikin 的 `WordBreaker` 通常用 ICU break iterator（Unicode 断行迭代器）查找候选断点，再做筛选。比如，ZWJ 后面紧跟 emoji 时，`WordBreaker` 会跳过两者之间的断点。URL 有专门的断行规则，CJK（中日韩文字）和泰文的规则也各不相同，“CJK 都靠字典查找”的说法只覆盖了部分情况。

有了候选断点，`LineBreaker` 再结合测量结果、当前可用宽度和 break strategy（断行策略），决定每一行在哪里断开。比如 Android 17 的 `breakIntoLines()` 遇到制表符就会走贪心断行，即使设置了高质量断行。做断行策略的对照实验时，先检查语料里有没有制表符。

在 `PrecomputedText.createMeasuredParagraphs()` 里，只有断行策略不为 `BREAK_STRATEGY_SIMPLE`，且 hyphenation frequency（自动连字符频率）不为 `NONE`，才会开启连字符测量。高质量或平衡断行配合 `NORMAL`、`FULL` 会增加排版工作。几个入口的默认值并不一样：

- Android 10 之前，主题默认可能是 `HYPHENATION_FREQUENCY_NORMAL`；Android 10 起，`TextView` 和 `EditText` 的主题默认改为 `NONE`；
- Android 17 上，`StaticLayout.Builder.obtain()` 默认用 `SIMPLE` 和 `NONE`；
- `PrecomputedText.Params.Builder(TextPaint)` 默认用 `HIGH_QUALITY` 和 `NORMAL`。给已有 `TextView` 预计算时，优先从目标 View 取得 `getTextMetricsParams()`（API 28 起）。

动手优化前，我们先读出设备上实际的 `breakStrategy` 和 `hyphenationFrequency`：默认已是 `NONE` 的设备上再设置一遍，省不下排版工作。

<!-- gracker-diagram: ch02-06-shaping-linebreak -->
![字体整形产出 glyph，断行还需要宽度与策略](../../assets/diagrams/ch02/ch02-06-shaping-linebreak.png)

图：字体匹配与 HarfBuzz shaping 生成 glyph、位置和推进距离；ICU 规则提供候选断点，LineBreaker 再结合测量、可用宽度和策略确定实际断行。字符数与 glyph 数是两个量，复杂文字或 emoji 的成本要按实测来估。

### LayoutCache 与 StrikeCache

整形结果和字形资源各有自己的缓存，我们先把每个缓存各自复用的对象分清。整形结果缓存在 Minikin 的 `LayoutCache` 里：这是进程内单例的 LRU（Least Recently Used，最近最少使用）缓存，当前最多保存 5000 个条目；待整形的 piece（文本片段）长度达到 128 个 UTF-16 code unit 时，会绕过这层缓存直接计算。

缓存键包括文字上下文与 range（范围）、font collection ID（字体集合标识）、字号、scale/skew（缩放与倾斜）、letter/word spacing（字距与词距）、locale（语言区域）、方向、font feature（字体特性）和 variation settings（可变字体轴设置）。

可用宽度本身不在键里，但 Minikin 会把行首和行尾的 hyphen edit（断词时对文本所做的编辑）分别记入缓存键。排查整形结果能否复用时，我们要区分这几种情况：

- 宽度变化通常会让 `StaticLayout` 重新断行，但相同的 shaping piece 仍可能命中 Minikin 缓存。如果同一片段原先不用改动，现在要在行尾补一个连字符，缓存键就变了；
- 文本、字体、locale、方向或 variation settings 改变，会形成不同的缓存键；
- 两条业务文本只有局部字词相同时未必共享缓存，因为键里还包含传入的文字上下文和 range。

整形缓存之外，`TextLine` 另有一个容量为 3 的静态对象池，用来减少临时对象分配；它缓存的是可复用对象，排版结果不在里面。再往绘制执行一侧，Skia 的 `StrikeCache` 管理 GPU 文字 strike/glyph 资源，一个 strike 对应同一字体、字号和变换参数下的一组字形。它和 Minikin 的整形缓存处在流水线的不同阶段，我们分开统计各自的命中率，不合成一个笼统的“文字缓存命中率”。

<!-- gracker-diagram: ch02-06-text-cache-scopes -->
![整形缓存、对象池与 GPU 字形资源的分工](../../assets/diagrams/ch02/ch02-06-text-cache-scopes.png)

图：Minikin 复用整形结果，TextLine 池复用临时对象，Skia GPU StrikeCache 管理绘制执行侧的字形资源。宽度变化会影响行布局，却不直接成为 Minikin LayoutCache 的键；字体、字号、方向或 variation 等变化则可能打破整形复用。

## Span 与 Emoji 的成本层次

Span 和 emoji 是文字内容里最常见的两个变量。它们把成本加在哪一层，直接决定优化时该动谁：Span 看它改变的是测量、绘制还是交互，emoji 则要先分清走的是系统字体路径还是 EmojiCompat。

### Span 类型与排版成本

我们按 Span 改变的层次来分类：

| Span 类型 | 主要影响 |
|---|---|
| `MetricAffectingSpan` | 改变字号、Typeface、scale 等测量参数，可能把原来连续的文本切成多个测量片段 |
| `ReplacementSpan` 与 `ImageSpan` | 通过 `getSize()` 提供替代宽度，并在 draw 阶段执行自定义绘制 |
| `ParagraphStyle` | 影响 margin（边距）、tab stop（制表位）、行高或段落布局；也会让 `BoringLayout.isBoring()` 失败 |
| `CharacterStyle` | 通常改变颜色、背景或绘制效果；不一定改变测量 |
| `ClickableSpan` | 主要增加点击命中和 movement method（键盘、触摸移动处理）开销，本身不是文字测量参数 |

这几个类型有继承关系。`MetricAffectingSpan` 也是 `CharacterStyle`，`ReplacementSpan` 又是 `MetricAffectingSpan` 的子类。评估富文本时，我们看测量参数在哪些位置变了，再单独看替换内容的 `getSize()`、`draw()` 和段落级样式，别把各类 Span 的数量直接相加。

### 系统 emoji 与 EmojiCompat 是两条路径

系统 emoji 走系统或厂商字体的正常路径，参与 fallback、整形和 Skia 绘制。Android 11 及以下的系统 emoji 字体不能独立更新。用 AppCompat 接入 emoji2 时，官方指南要求 AppCompat 1.4.0-alpha01 或更高版本，还要确认实际用的是支持 emoji2 的控件。

`EmojiCompat` 会给需要兼容的序列加上 `EmojiSpan`。在 AndroidX `androidx-main` 的实现里，`TypefaceEmojiSpan` 最终切换到 emoji 字体并调用 `Canvas.drawText()`，并不需要每次绘制都先解码位图。

排查时要分开看字体加载、文本处理和绘制：

- 默认的 `EmojiCompatInitializer` 先配置 EmojiCompat，等首个 Activity 进入 resumed 状态后再安排加载字体。首屏可能短暂显示系统 emoji。手动加载时也应避开首屏，分别测量字体下载和初始化。
- 手动调用 `EmojiCompat.process()` 前，先确认 `getLoadState()` 为 `LOAD_STATE_SUCCEEDED`，否则可能抛出 `IllegalStateException`。可以在后台处理并缓存结果，但传入 `Spannable` 时可能直接修改原对象，不要和界面共用一份可变文本。
- `EmojiSpan` 继承自 `ReplacementSpan`。排版时看 `getSize()`，录制时看 `draw()`，首次绘制新字形时再查 Skia 的资源准备。

## 减少无效重建

前面把文字工作拆到了线程、层次和缓存，优化要解决的就是其中的重复劳动：让没变的内容复用旧结果，把重算留给真正变化的部分。

### `PrecomputedText` 预计算了什么

平台从 API 28 起提供 `PrecomputedText.create()`，可以提前测量段落、计算字形位置。Android 17 上，`StaticLayout` 收到 `PrecomputedText` 后，会检查文本范围和测量参数。两者都匹配时，可以直接复用 `ParagraphInfo` 里的 `MeasuredParagraph` 和底层 `MeasuredText`。如果过滤器或显示转换把它换成了普通字符串，这条复用路径就走不通了。

`PrecomputedText.Params` 包括 `TextPaint`、文字方向、断行策略和自动连字符频率，API 33 起还支持 `LineBreakConfig`。里面没有 View 的最终可用宽度。哪怕预计算结果完全可用，`StaticLayout` 仍要按宽度断行，处理 `maxLines`、省略、行距和高度。

富文本要先加好影响测量的 Span。`create()` 不会把原文的 `NoCopySpan` 复制到结果里；对结果再添加或移除 `MetricAffectingSpan` 会抛出 `IllegalArgumentException`。比如要用 `EmojiSpan` 替换表情，就要把这一步放在预计算之前。

下面是列表项的写回示例（API 28 起）。`bind()` 和 `recycle()` 在主线程调用，`executor` 是后台执行器。这里用不可变的 `String`，避免后台测量时原文还在变。

```kotlin
class MessageHolder(
    private val textView: TextView,
    private val executor: Executor
) {
    private val main = textView.context.mainExecutor
    private var bindGeneration = 0

    fun bind(content: String) {
        val generation = ++bindGeneration
        textView.text = "" // 等待期间不显示上一个列表项的文字
        val params = textView.textMetricsParams

        executor.execute {
            val computed = PrecomputedText.create(content, params)
            main.execute {
                if (generation == bindGeneration) {
                    textView.text = if (textView.textMetricsParams == params) {
                        computed
                    } else {
                        content
                    }
                }
            }
        }
    }

    fun recycle() {
        ++bindGeneration
    }
}
```

在 `Adapter.onViewRecycled()` 中调用 `recycle()`。列表项被回收或重新绑定后，旧任务的结果直接丢弃。如果还是同一条消息，只是字号等参数变了，就用原文让 `TextView` 按当前参数排版。示例先清空旧文字，代价是多一次 `setText()`，等待期间还会留白。实际项目里，能提前预取就尽量在绑定时直接显示结果，同时限制队列长度、取消无用任务。

为什么要检查参数？Android 17 的 `TextView.setText(CharSequence)` 收到 `PrecomputedText` 并进入参数检查分支时，如果断行策略、连字符频率、`LineBreakConfig` 或画笔的测量参数不匹配，会抛出 `IllegalArgumentException`。仅文字方向判断规则不同时，框架会在这里重新计算。

<!-- gracker-diagram: ch02-06-precompute-bind-guard -->
![预计算提前测量，写回仍要核对 holder 与参数](../../assets/diagrams/ch02/ch02-06-precompute-bind-guard.png)

图：从目标 TextView 取得 Params 后，在后台计算段落测量与 glyph positioning。写回 UI 时同时检查 bind generation 和测量参数；兼容结果可复用，但最终宽度、maxLines、省略和行高仍需在 Layout 阶段处理。

AndroidX 还要看依赖版本。以 `androidx-main` 为例，`PrecomputedTextCompat.create()` 在 API 29 及以上且有平台参数时才委托给平台实现；在 API 26～28 上，它构造一次 `StaticLayout` 来预热内部缓存，随后丢弃这个布局。

`AppCompatTextView.setTextFuture()` 只是保存任务并请求布局。之后 `getText()` 和 `onMeasure()` 哪个先消费这个任务，哪个就会调用 `future.get()`。后台没算完，主线程哪怕只是读一下 `textView.text` 也可能等在那里。要尽量提前预取，提交任务后也别再改字号、字体或字距，否则应用结果时可能抛出 `IllegalArgumentException`。

### 列表场景的触发源

列表里反复创建 Layout 时，我们优先检查这几处：

1. 用 payload（局部更新信息）或内容 diff（差异比较）避免对未变化字段重复 `setText()`。RecyclerView 可能丢弃未附着列表项的 payload，收到空列表时仍要完整绑定；
2. 固定 item 的文字宽度约束，避免动画期间反复改变可用宽度；
3. 在数据层预先生成稳定的富文本或 EmojiCompat 结果，避免 bind（数据绑定）时重复扫描；
4. 缩小 `MetricAffectingSpan` 与 `ReplacementSpan` 的数量和覆盖范围；
5. 对长文本使用预计算，并让任务在 item measure 前完成；
6. 把字体下载、Typeface 创建和大段文本解析移出首个需要显示它们的帧。

`TextView.setText()` 除了保存引用，还可能执行 filter、通知 listener（监听器）、处理 spannable/watcher（富文本变化监听）和 auto-link（自动识别链接）。如果配置了 transformation，排版用的就是转换后的显示文本。已有 Layout 时，`TextView` 会通过 `checkForRelayout()` 判断是否要立即重建文字 Layout、请求 View 重新布局。列表项的内容没变，就别重复调用 `setText()`。

### `includeFontPadding` 与 glyph bounds（字形边界）选项

`includeFontPadding` 决定首尾行用 font top/bottom 还是 ascent/descent（基线上方与下方的高度指标）。关掉它，布局可能更紧凑，但不能据此推断测量会更快。对阿拉伯文、Kannada（卡纳达文）或带高低延伸的字体，还要验证首尾有没有裁切。相邻两行挤在一起则要另查回退字体的行高。自建 `StaticLayout` 时，`setUseLineSpacingFromFallbacks()`（API 28 起）默认关闭；官方建议开启，尤其是可能显示缅甸文或藏文时。

API 35 起，`TextView` 在应用 target SDK 为 35 及以上时默认启用 `useBoundsForWidth`，而 `StaticLayout.Builder.obtain()` 在 Android 17 上默认关闭它。两边用同一段文字对比换行时，记得显式对齐这个选项。`shiftDrawingOffsetForStartOverhang` 控制是否为起始悬垂平移绘制位置，默认关闭，只有启用了 `useBoundsForWidth` 才生效。

这一组选项的用途，是修正 advance width（排版推进宽度）与 glyph bounds 对不上时造成的裁切和对齐问题，会影响宽度、断行或 drawing offset（绘制偏移）。开启前我们做的是视觉回归和基准测试；“只有微秒级成本”这类脱离字体与文本的结论，并不可靠。

### 可变字体动画与缓存

Minikin 的 `Font.cpp` 会缓存调整过的 HarfBuzz font 和 typeface；variation settings 同时也是 `LayoutCacheKey` 的一部分。动画反复落在同一组 axis（可变字体轴）值上，对象和整形结果都可能复用；连续扫过大量不同的 axis 值，则会不断产生新的 cache key（缓存键）。

字重动画若每帧修改 variation settings，可能同时带来排版、DisplayList 重录和 glyph 资源变化。我们先用真实动画范围做 cold/warm（首次运行与缓存已热）两组测量，再决定是否降低更新频率、量化 axis 值，或改用不改变文字 metrics 的视觉方案。

## 用 Perfetto 定位文字卡顿

在 Android 17 上，先在主线程找 `measure`、`layout` 和以 `draw-` 开头的时间片（例如 `draw-VRI[窗口名]`）。`ViewRootImpl` 用 `TRACE_TAG_VIEW` 记录的是整个窗口的工作。要看到 `onMeasure TextView ...`、`onLayout ...`，还得启用框架的逐 View 遍历跟踪。没看到控件名，不能据此判断它没测量过。

`draw-...` 也不等于录制耗时。`ThreadedRenderer.draw()` 先更新 DisplayList，再调用 `syncAndDrawFrame()`。把里面的 `Record View#draw()` 和随后的同步分开看，才知道该查哪一边。

用设备自带的 Perfetto 采集时，Android 11 起跟踪服务默认启用；Android 9、10 先确认服务已开启。Android 9 不支持 `--txt`，要用二进制 protobuf 配置。Android 12 之前的非 root 设备建议从标准输入传配置，Android 10 之前若不能直接拉取 trace 文件，可用 `adb shell` 输出文件内容。Android 8 上可以采集 ATrace 事件，不能照搬下面的 FrameTimeline 步骤。

采集时按设备能力选择：

- `view`、`gfx` 两个 atrace 分类和目标应用的 atrace 事件；
- `sched` 调度数据与 CPU 频率、空闲状态；
- Android 12 及以上的标准应用窗口：启用 `android.surfaceflinger.frametimeline`。这里不含 `SurfaceView` 独立提交的帧；
- 需要判断 GPU 时，再加入设备支持的 GPU 数据源。

有 FrameTimeline 时，在应用的 `Actual Timeline` 选中卡顿帧。同一个 token 对应多个窗口时，用 `Layer Name` 找到目标窗口。看 `On time finish` 和 `Jank Type`，再沿连线找到 SurfaceFlinger 的显示帧，把两边的实际时间线分别与各自的 `Expected Timeline` 对照。应用帧的结束时间取 GPU 完成和提交给 SurfaceFlinger 两者中较晚的时刻，不能拿主线程 `doFrame` 的结束时间代替。

| 观察结果 | 下一步 |
|---|---|
| `setText()` 很长，窗口 `measure` 很短或没出现 | 用采样栈区分过滤器、监听器和 `checkForRelayout()` 内的同步重排 |
| 主线程窗口级 `measure` 很长 | 检查本帧的布局请求和宽度变化，再用采样栈或自定义 trace 定位具体控件 |
| `Record View#draw()` 很长 | 检查哪些 View 重录了 DisplayList，再查 `ReplacementSpan.draw()`、阴影、路径文字和重复的 `invalidate()` |
| 录制很短，同步阶段或 RenderThread 的 `DrawFrames <vsyncId>` 很长 | 对照线程状态和 GPU 轨道，区分缓冲区等待、Skia 字形资源准备、其他 View 的绘制和 GPU 工作 |
| App SurfaceFrame（应用窗口帧）按时，DisplayFrame（显示帧）超时 | 沿 BLAST 缓冲队列、SurfaceFlinger、HWC 和 present（提交显示）继续分析，不能只改文字布局 |
| 只在首次字体、emoji 或生僻字出现时变慢 | 对比首次运行与缓存已热的运行，检查字体准备、EmojiCompat 初始化和 Skia strike/glyph cache（字形资源缓存） |

回到开头那个问题。要知道换字时究竟慢在哪儿，可以在主线程绑定代码里加两处标记。下面是片段，`buildMessageSpans()` 代表业务里的富文本构造函数，`textView` 是目标控件。`Trace.beginSection()` 和 `endSection()` 要在同一线程配对使用。打点本身有开销，不用给每个字符或每个 Span 都打点。

```kotlin
Trace.beginSection("messageText/buildSpans")
val displayText = try {
    buildMessageSpans(message)
} finally {
    Trace.endSection()
}

Trace.beginSection("messageText/setText")
try {
    textView.text = displayText
} finally {
    Trace.endSection()
}
```

先对照线程状态看这两段墙钟时间：主线程是在执行、等调度，还是阻塞了？如果 CPU 采样集中在 `buildSpans`，先查富文本构造。如果 `setText` 很长，采样栈里又有 `checkForRelayout()` → `makeNewLayout()`，排版就发生在绑定时。两段都短而后续窗口 `measure` 很长，再看那次测量涉及哪些控件、宽度和字体参数有没有变。

### 基准测试的对照组

重复显示同一段文字可能掩盖首次显示的开销。做基准测试时，我们分别控制下面几个变量：

| 维度 | 对照组 |
|---|---|
| 缓存 | 首次显示、重复显示 |
| 内容 | 短拉丁文本、CJK、RTL 与复杂文字体系、emoji ZWJ、混合字体 |
| 排版 | 固定宽度、宽度变化；简单断行、高质量断行与 hyphenation |
| 样式 | 纯文本、`MetricAffectingSpan`、`ReplacementSpan`、`ParagraphStyle` |

跑分时我们记录 Android 系统 build、字体文件与版本、locale、刷新率、应用构建类型和文本长度。缺了这些条件，跨设备的“快几倍”就没法比较。

## 版本演进

下表按版本与组件列出我们可以核对的变化，以及每一项对性能分析的影响。

| 版本与组件 | 可核对变化 | 对性能分析的影响 |
|---|---|---|
| Android 5.0（API 21） | AOSP 已有独立 `frameworks/minikin` | 平台文字测量可沿 Minikin 源码分析 |
| Android 6.0（API 23） | `StaticLayout.Builder` 公开 | 自定义多行排版可显式设置断行、hyphenation（自动连字符）和 ellipsize（省略策略）等参数 |
| Android 8.0（API 26） | `StaticLayout.Builder.setJustificationMode()` 公开 | justification（两端对齐）成为需要单独记录的排版变量 |
| Android 9（API 28） | `PrecomputedText` 公开 | shaping（文字整形）与 measurement（测量）可以提前执行，按最终宽度断行仍留在 Layout 构建阶段 |
| Android 10（API 29） | `TextView` 与 `EditText` 主题默认 hyphenation 改为 `NONE` | 不能把“关闭默认 hyphenation”当成 Android 10 及以上版本的通用优化 |
| Android 12（API 31） | `Canvas.drawGlyphs()` 公开；FrameTimeline 可用于标准 App Window | 自定义 glyph 绘制有公开入口，掉帧归因应关联 App SurfaceFrame 与 DisplayFrame |
| Android 13（API 33） | `LineBreakConfig` 公开 | line-break style（断行样式）与 word style（单词边界样式）进入测量参数和预计算兼容性判断 |
| Android 15（API 35） | bounds-for-width、start overhang 和 minimum font metrics（最小字体指标）API 公开；target SDK 35 及以上版本的 `TextView` 默认使用 glyph bounds 计算宽度 | 升级 target SDK 后需要回归文字宽度、换行、对齐与裁切 |
| Android 17（API 37） | 当前源码锚点；Minikin 当前的排版与可变字体缓存、HarfBuzz 11.4.1，以及 HWUI 到 Skia text blob 的路径 | 当前方法名和缓存 key 按 `android-17.0.0_r1` 解读；若要判断某项是否由 Android 17 新增，还需查历史 tag（源码版本标签） |
| AndroidX emoji2 与 appcompat | 独立于 Android 平台版本发布 | 记录具体依赖版本、字体来源、初始化策略，以及 `setTextFuture()` 是否等待 |

## 常见误区

### 列表滚动时，每个 TextView 都会重走 measure、layout、draw

滚动时先看脏标记、`MeasureSpec`（父 View 下发的尺寸约束）和缓存。能复用 DisplayList 的列表项可能只需改变位置。要确认文字有没有重排，既要看绑定时的 `setText()`，也要看后续测量，不能只数 `requestLayout()` 的次数。

### 单行文本一定使用 BoringLayout

单行配置还要经过文本转换、字符与方向检查、段落级 Span 检查，以及宽度和 ellipsize 判断。`isBoring()` 检查的是显示文本；`setSingleLine(true)` 会转换换行符，所以我们判断 Layout 类型时，看的是转换后的显示文本。

### 所有 Span 都会让 shaping 成本成倍增加

直接改变对应排版阶段的，是改变 metrics 的 Span、`ReplacementSpan` 或段落级 Span；颜色和点击 Span 的主要成本在绘制或交互，我们统计时要把它们与 `MetricAffectingSpan` 分开算。

### PrecomputedText 已经算好最终换行

我们要分清它预计算的范围。它预计算的是段落测量和 glyph positioning，Params 里没有最终宽度；`StaticLayout` 仍要按当时的宽度、maxLines、ellipsize 和行距计算行布局。

### RenderThread 慢说明 TextView.onMeasure 慢

`onMeasure()` 在主线程执行，RenderThread 处理 DisplayList、Skia 与 GPU 工作以及窗口 buffer。同一次文本变化可能让两边同时变忙，归因时我们要分别取证。

## 与其他机制的关系

- **§2.1、§2.3 Choreographer**：文字更新只有在触发 traversal 或 draw 时才进入帧生产。
- **§2.4 MainThread 与 RenderThread**：主线程负责内容处理、排版和 DisplayList 录制，RenderThread 与 GPU 负责后续执行及窗口 buffer 处理。
- **§22.2 RecyclerView**：prefetch、payload、holder 复用和宽度稳定性决定预计算是否来得及完成。
- **§22.1 View 体系**：先找 `requestLayout()` 与脏区域来源，再判断 TextView 是否为主要贡献者。

## 参考资料

- [AOSP Android 17 `TextView`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/widget/TextView.java)
- [AOSP Android 17 `View`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java)
- [AOSP Android 17 `ViewRootImpl`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)
- [AOSP Android 17 `BoringLayout`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/BoringLayout.java)
- [AOSP Android 17 `StaticLayout`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/StaticLayout.java)
- [AOSP Android 17 `DynamicLayout`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/DynamicLayout.java)
- [AOSP Android 17 `PrecomputedText`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/PrecomputedText.java)
- [AOSP Android 17 `MeasuredParagraph`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/MeasuredParagraph.java)
- [AOSP Android 17 `MeasuredText`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/text/MeasuredText.java)
- [AOSP Android 17 `TextLine`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/TextLine.java)
- [AOSP Android 17 HWUI `SkiaCanvas`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/SkiaCanvas.cpp)
- [AOSP Android 17 HWUI `SkiaRecordingCanvas` 实现](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaRecordingCanvas.cpp)
- [AOSP Android 17 HWUI `SkiaRecordingCanvas` 声明](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaRecordingCanvas.h)
- [AOSP Android 17 `SingleLineTransformationMethod`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/text/method/SingleLineTransformationMethod.java)
- [Minikin Android 17 `LayoutCache`](https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/include/minikin/LayoutCache.h)
- [Minikin Android 17 `LayoutCore`](https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/LayoutCore.cpp)
- [Minikin Android 17 `WordBreaker`](https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/WordBreaker.cpp)
- [Minikin Android 17：断行策略与可用宽度](https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/LineBreaker.cpp#24)
- [Minikin Android 17：行首和行尾的连字符编辑](https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/include/minikin/Hyphenator.h#69)
- [Minikin Android 17：字体回退与字符覆盖范围](https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/FontCollection.cpp#410)
- [Minikin Android 17 `Font`](https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/libs/minikin/Font.cpp)
- [HarfBuzz Android 17 snapshot](https://android.googlesource.com/platform/external/harfbuzz_ng/+/refs/tags/android-17.0.0_r1/meson.build)
- [Skia Android 17 `StrikeCache`](https://android.googlesource.com/platform/external/skia/+/refs/tags/android-17.0.0_r1/src/text/gpu/StrikeCache.cpp)
- [Android Developers：`PrecomputedText`](https://developer.android.com/reference/android/text/PrecomputedText)
- [Android Developers：`StaticLayout.Builder`](https://developer.android.com/reference/android/text/StaticLayout.Builder)
- [Android Developers：EmojiCompat / emoji2](https://developer.android.com/develop/ui/views/text-and-emoji/emoji2)
- [AndroidX `AppCompatTextView`](https://android.googlesource.com/platform/frameworks/support/+/androidx-main/appcompat/appcompat/src/main/java/androidx/appcompat/widget/AppCompatTextView.java)
- [AndroidX `PrecomputedTextCompat`](https://android.googlesource.com/platform/frameworks/support/+/androidx-main/core/core/src/main/java/androidx/core/text/PrecomputedTextCompat.java)
- [AOSP Android 17：`setText()` 内直接重排与请求布局的分支](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/widget/TextView.java#11770)
- [AOSP Android 17：`android:singleLine` 的迁移说明](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/attrs.xml#5914)
- [AOSP Android 17：`ThreadedRenderer` 更新 DisplayList 与同步](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ThreadedRenderer.java#827)
- [AOSP Android 17：RenderThread 的 `DrawFrames` 标记](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp#89)
- [AOSP Android 17：公开 API 的引入和弃用版本](https://android.googlesource.com/platform/prebuilts/sdk/+/refs/tags/android-17.0.0_r1/current/public/data/api-versions.xml)
- [Minikin Android 17：整形缓存的长度阈值](https://android.googlesource.com/platform/frameworks/minikin/+/refs/tags/android-17.0.0_r1/include/minikin/Constants.h#28)
- [AndroidX：`EmojiCompat.process()` 的调用条件](https://android.googlesource.com/platform/frameworks/support/+/androidx-main/emoji2/emoji2/src/main/java/androidx/emoji2/text/EmojiCompat.java#1001)
- [AndroidX：`EmojiCompatInitializer` 的加载时机](https://android.googlesource.com/platform/frameworks/support/+/androidx-main/emoji2/emoji2/src/main/java/androidx/emoji2/text/EmojiCompatInitializer.java#84)
- [AndroidX：`TypefaceEmojiRasterizer` 绘制字形](https://android.googlesource.com/platform/frameworks/support/+/androidx-main/emoji2/emoji2/src/main/java/androidx/emoji2/text/TypefaceEmojiRasterizer.java#121)
- [AndroidX：RecyclerView 局部绑定与完整绑定](https://android.googlesource.com/platform/frameworks/support/+/androidx-main/recyclerview/recyclerview/src/main/java/androidx/recyclerview/widget/RecyclerView.java#8196)
- [Perfetto：Android system tracing](https://perfetto.dev/docs/learning-more/android)
- [Perfetto：用 FrameTimeline 关联应用帧和显示帧（Android 17 源码附带文档）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/frametimeline.md)
- [Perfetto：ATrace](https://perfetto.dev/docs/data-sources/atrace)
