---
title: 图片加载、Bitmap 解码与 RenderNode
chapter: '22.9'
section: '22.9'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-21'
last_idle_audit_at: '2026-12-21T10:51:28+08:00'
last_verified_against: AOSP android-17.0.0_r1; Glide 5.0.9; Coil 3.5.0; Android Developers docs
confidence: medium-high
sources:
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - Native 内存优化（下）：Bitmap 的内存占用优化.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 资源文件的体积优化实战.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 原理：掌握 App 运行时的内存模型.md
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/Bitmap.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/BitmapFactory.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/BitmapRegionDecoder.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/ImageDecoder.java @ android-17.0.0_r1
- type: official
  path: https://developer.android.com/topic/performance/graphics/manage-memory
- type: official
  path: https://developer.android.com/develop/ui/views/graphics/reduce-image-sizes
- type: official
  path: https://developer.android.com/reference/android/graphics/BitmapFactory.Options
- type: official
  path: https://developer.android.com/reference/android/graphics/BitmapRegionDecoder
- type: official
  path: https://developer.android.com/reference/android/graphics/ImageDecoder
- type: library-doc
  path: https://bumptech.github.io/glide/doc/caching.html
- type: library-doc
  path: https://bumptech.github.io/glide/doc/resourcereuse.html
- type: library-doc
  path: https://coil-kt.github.io/coil/
- type: library-doc
  path: https://coil-kt.github.io/coil/image_loaders/
- type: library-release
  path: https://github.com/bumptech/glide/releases/tag/v5.0.9
- type: library-release
  path: https://github.com/coil-kt/coil/releases/tag/3.5.0
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/ImageDecoder.java
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/BitmapFactory.java
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/Bitmap.java
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/Gainmap.java
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/BitmapRegionDecoder.java
- type: aosp
  path: frameworks/base/libs/hwui/jni/ImageDecoder.cpp
- type: aosp
  path: frameworks/base/libs/hwui/hwui/Bitmap.cpp @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/libs/hwui/jni/BitmapFactory.cpp @ android-17.0.0_r1
- type: official
  path: https://developer.android.com/reference/android/graphics/Bitmap
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: official
  path: https://developer.android.com/reference/android/content/ComponentCallbacks2
- type: official
  path: https://developer.android.com/media/platform/supported-formats
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: library-source
  path: https://github.com/bumptech/glide/blob/v5.0.9/library/src/main/java/com/bumptech/glide/Glide.java
- type: library-source
  path: https://github.com/bumptech/glide/blob/v5.0.9/library/src/main/java/com/bumptech/glide/request/SingleRequest.java
- type: library-source
  path: https://github.com/coil-kt/coil/blob/3.5.0/coil-core/src/commonMain/kotlin/coil3/ImageLoader.kt
- type: library-source
  path: https://github.com/coil-kt/coil/blob/3.5.0/coil-network-core/src/commonMain/kotlin/coil3/network/NetworkFetcher.kt
- type: library-doc
  path: https://github.com/square/picasso/blob/e94d6116e3fff99b3932103e0ab22ff5b44a1273/README.md
tags:
  - image-loading
  - glide
  - coil
  - bitmap-decode
  - image-cache
  - bitmap
  - image-decoder
  - decode-pipeline
related_chapters:
- '22.1'
- '23.4'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch07-smoothness/10-image-bitmap-performance.md
- src/part5-app/ch22-rendering-practice/17-hardware-bitmap-rendernode.md
- src/part5-app/ch22-rendering-practice/06-image-loading.md
- src/part5-app/ch22-rendering-practice/26-bitmap-decode-imagedecoder.md
---

# 图片加载、Bitmap 解码与 RenderNode

同一个 URL，命中内存缓存时可以直接复用已解码的结果；只命中原始数据磁盘缓存时，省了下载，仍要解码，可能还要缩放、裁剪。排查首图慢、列表掉帧或内存峰值时，我们先看请求走了哪条路径，再跟着这张图看 UI 更新、HWUI（Android 硬件加速 UI 渲染系统）采样、窗口缓冲区提交和最终上屏（present）。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

解码完成之后，图片还没到屏幕上。软件 Bitmap 解码完成后，宿主 View 先更新 DisplayList（记录待执行绘制命令的显示列表）；随后专用渲染线程 RenderThread 通过 HWUI 采样 Bitmap，提交应用窗口缓冲区。硬件 Bitmap 的像素存储位于图形内存，适合只在硬件加速 Canvas 上显示；它同样占用图形资源，图片是否按期上屏还要看显示管线后段，这一段可以结合 [Android View 标准渲染路径](../../part2-performance/ch13-rendering-pipelines/01-android-view-pipeline-analysis.md) 阅读。Hardware Bitmap 与 RenderNode 能减少这条链路上的一部分复制或录制成本，代价是要受可变性、内存和生命周期约束，后文会围绕这两样展开。

<!-- gracker-diagram: a240-01-request-to-present -->
![图片请求成功后仍要进入窗口显示](../../assets/diagrams/ch22/a240-01-request-to-present.png)

图：请求、像素和帧身份一起关联；单看库回调成功，看不出图片何时对用户可见。

## 请求、缓存、尺寸与显示生命周期

首图慢、列表掉帧和内存峰值这三类问题，在请求这一层就有线索：选了哪个加载框架、请求怎么配、命中了哪层缓存、解码成多大、显示目标什么时候拿到图。这一节我们按这个顺序走一遍，最后收成诊断与上线检查。

### Glide 与 Coil：按版本和约束选型

选框架之前先定版本。截至 2026-08-14，第三方库相关行为以 Glide `5.0.9` 与 Coil `3.5.0` 为准。两者独立于 Android 平台发布；库升级之后，我们要重新核对默认解码器、缓存键、网络组件和 Compose API。

| 维度 | Glide 5.0.9 | Coil 3.5.0 | 评审问题 |
| --- | --- | --- | --- |
| Android View | 提供 `RequestManager`、`ViewTarget`、资源引用计数和 `BitmapPool` | `ImageView.load()` 与 `ImageRequest` 可直接使用 | 现有模块使用哪套生命周期、扩展组件和监控 |
| Compose | 独立的 beta 模块，官方提示部分 API 变更正在回退 | `AsyncImage`、`rememberAsyncImagePainter`、`SubcomposeAsyncImage` 是主文档 API | 核对 Compose 模块版本和迁移说明；是否需要跨平台 |
| 内存资源 | 正在使用的资源（active resources）、内存缓存和资源复用池 | 单例 `ImageLoader` 的内存缓存 | 同屏尺寸、硬件位图策略、变换产生的中间资源 |
| 磁盘 | 原始数据与变换后资源可按策略缓存 | 同一进程内的 `ImageLoader` 默认共享一个 `DiskCache` | 缓存的是原始响应还是输出结果；失效标识是什么 |
| 网络 | 默认可用 HttpURLConnection，也可接入其他网络栈 | 核心依赖模块默认不含网络支持，需要 OkHttp、Ktor 或自定义 `NetworkClient` 组件 | 连接池是否共享；HTTP 缓存语义是否满足服务端协议 |

即使 URL 相同，目标尺寸、变换、色彩配置、硬件位图策略和生命周期也会影响内存峰值与首帧时间。所以对比框架时，我们用同一台设备和同一批资源，固定目标尺寸，把各层缓存命中与未命中的请求分开看。

#### Glide 的请求管理与资源释放

先看一次请求在 Glide 里怎么走。Glide 5.0.9 的 `Engine` 在请求允许内存缓存时，先查正在使用的资源和内存缓存；未命中或跳过内存时，再查进行中的 `EngineJob`。任务去重除了相同缓存键，还区分 `onlyRetrieveFromCache`（只允许从缓存取）；同组已有任务则加入回调，否则启动新的 `DecodeJob`。原始数据和变换后资源怎么进磁盘缓存，由请求决定。

同一个 ImageView 上再次调用 `into(imageView)` 时，Glide 先比较新旧请求：请求等价，正在执行的旧请求可以继续跑，已完成的请求可以重新交付结果；若旧请求已完成而新请求跳过内存缓存，即使两者等价也会替换。请求不等价时，Glide 会清理旧请求再绑定新请求。RecyclerView 回收列表项后若暂时不绑定新图，我们主动调用 `clear(imageView)`。

页面停止后仍在加载图片，先看 `Glide.with()` 命中了哪个重载。在主线程传入 AndroidX 的 `FragmentActivity` 或已附着的 `Fragment`，`RequestManager` 会跟随对应的生命周期。Glide 5.0.9 已弃用接收 `android.app.Activity` 和 `android.app.Fragment` 的重载，两者都转用 Application Context（应用级 Context），页面停止时它不会自动暂停请求。即使对象是 `FragmentActivity`，如果变量声明为 `android.app.Activity`，直接传入也会选中已弃用的重载。

`Glide.with(view)` 在主线程查找宿主 `FragmentActivity`，优先使用其中包含该 View 的 AndroidX `Fragment`。找不到 `FragmentActivity`，或者在后台线程调用这些界面入口时，会回退到应用级 `RequestManager`。

Glide 可能通过引用计数和 `BitmapPool` 管理 Bitmap。清理请求后继续使用旧 Bitmap，或在 Transformation（变换实现）中手动调用 `recycle()` 回收输入，都可能导致图片错乱或崩溃。

#### Coil 的实例与网络配置

Coil 3.5.0 建议全应用共享一个 `ImageLoader`。按页面分别调用 `ImageLoader.Builder(context)` 构建实例，默认会各建一份内存缓存，还可能重复创建网络资源。磁盘缓存不同：默认构建路径调用 `singletonDiskCache()`，同一进程里的多个加载器会用到同一个实例。

如果两个账号用相同的 URL 请求不同图片，只分开 `ImageLoader`，磁盘数据仍然共用，因为 `NetworkFetcher` 默认用 URL 作磁盘键。所以要核对内存键和磁盘键是否都区分了账号；需要物理隔离时，给各自的 `DiskCache` 配置不同目录并明确生命周期。**同一个目录只交给一个 `DiskCache` 实例管理；两个实例同时管同一目录，缓存可能损坏。**

Compose 中，`AsyncImage` 会结合可组合项的布局约束（constraints）与 `ContentScale` 推导请求尺寸。直接调用 `rememberAsyncImagePainter(model)` 感知不到显示尺寸，默认会请求原始尺寸，要按显示尺寸加载就得提供 `SizeResolver`。`SubcomposeAsyncImage` 用子组合为不同状态提供插槽（slot）。官方文档提示，子组合开销更高，可能不适合 `LazyList` 这类性能敏感的场景。

Coil 3 的网络行为要单独配置：

- URL 网络获取要靠单独引入的 `coil-network-*` 依赖模块，`coil-compose` 或 `coil` 本身不含；
- 3.5.0 可使用 `coil-network-okhttp`、`coil-network-ktor2` 或 `coil-network-ktor3`；
- 默认缓存策略与 HTTP `Cache-Control` 无关。允许写盘时，`NetworkFetcher` 可缓存 2xx 和部分其他状态码的响应，收到 304 且有旧响应时只更新元数据；
- 需要遵循响应缓存头时，引入 `coil-network-cache-control` 并配置 `CacheControlCacheStrategy`；相关 `CacheStrategy` API 在该版本仍标记为 `ExperimentalCoilApi`。

这些行为与 OkHttp 自身的 HTTP 缓存属于两层。评审缓存命中时，我们要记录命中的具体层和 Coil 网络组件配置。


#### 混用两套框架的成本

迁移期允许 Glide 与 Coil 并存，但要留意可能出现的重复开销：一个页面同时请求同一批图片时，两套内存缓存、磁盘缓存、解码任务和网络连接都可能重复。迁移方案应按功能模块或页面切分，并采集两套 data source 指标；同一个 RecyclerView 里按列表项随机挑图片框架，是我们要明确避免的。

### 解码尺寸、像素内存与硬件位图

排查内存峰值时，我们先算像素。压缩文件大小和解码后内存是两回事，解码内存要按像素算：一张 4000 × 3000 的 ARGB_8888 Bitmap 仅按像素计算就是：

`4000 × 3000 × 4 = 48,000,000 bytes ≈ 45.8 MiB`

显示目标为 1000 × 750 时，同配置像素约 2.86 MiB，两者像素数量相差 16 倍。这还只是纯像素开销：行跨度（row stride）、色彩配置、复用空间、辅助解码缓冲区和图形驱动资源都会再增加运行时占用。


Android 8.0 / API 26 起，普通软件 Bitmap 的像素数据默认位于原生堆（native heap），指定共享内存分配器时另算。`Bitmap` 通过 `NativeAllocationRegistry` 登记原生内存分配。复用过的 Bitmap 可能保留较大的底层空间，此时 `getAllocationByteCount()` 大于当前的 `getByteCount()`。

`Bitmap.Config.HARDWARE` 的像素存放在图形内存，并且始终不可变：`getPixel()`、`getPixels()` 与 `copyPixelsToBuffer()` 等直接访问会抛出异常，软件 Canvas 也画不了它。把硬件 Bitmap 显式复制成软件 Bitmap 时，可能触发把图形内存读回 CPU 可访问内存的回读（readback），这部分开销要单独测量。


#### BitmapFactory：先读宽高，再按 2 的幂采样

先看 `BitmapFactory` 这条路。下面的函数只负责文件解码，调用方必须把它放到解码线程池。它会先读取文件头拿到图片宽高，再在原图足够大的前提下，选择让宽、高各自都不小于请求尺寸的最大 2 的幂；原图任一维已经小于请求值时保留采样 1，这里只管缩小。

```kotlin
@WorkerThread
fun decodeSampledFile(
    path: String,
    requestedWidth: Int,
    requestedHeight: Int,
): Bitmap {
    require(requestedWidth > 0 && requestedHeight > 0)

    val bounds = BitmapFactory.Options().apply {
        inJustDecodeBounds = true
    }
    BitmapFactory.decodeFile(path, bounds)
    require(bounds.outWidth > 0 && bounds.outHeight > 0) {
        "Unsupported or corrupt image: $path"
    }

    var sampleSize = 1
    while (sampleSize <= Int.MAX_VALUE / 2) {
        val nextSampleSize = sampleSize * 2
        if (bounds.outWidth / nextSampleSize < requestedWidth ||
            bounds.outHeight / nextSampleSize < requestedHeight
        ) {
            break
        }
        sampleSize = nextSampleSize
    }

    val options = BitmapFactory.Options().apply {
        inSampleSize = sampleSize
        inPreferredConfig = Bitmap.Config.ARGB_8888
    }
    return requireNotNull(BitmapFactory.decodeFile(path, options))
}
```

`BitmapFactory.Options` 文档规定，`inSampleSize <= 1` 按 1 处理；大于 1 时，非 2 的幂会向下取到最近的 2 的幂。所以上面的代码主动选用 2 的幂。

如果传入 3，内存是否可以直接按 2 估算？`android-17.0.0_r1` 的 `BitmapFactory.cpp` 中，`doDecode()` 把非正值修正为 1，随后把采样值传给 `getSampledDimensions()`，必要时再缩放，并不会统一把 3 改成 2。所以排查尺寸偏差时，我们记录请求的 `inSampleSize` 和返回 Bitmap 的宽高，再看 ImageView 或图片库做了哪些缩放与裁剪。服务端能提供接近目标的资源时，应先减少下载尺寸。

<!-- gracker-diagram: a240-06-bitmapfactory-sampling -->
![BitmapFactory 先读宽高再确定粗采样](../../assets/diagrams/ch22/a240-06-bitmapfactory-sampling.png)

图：采样是粗粒度输出尺寸决策；资源 density 还可能改变最终大小。

`inBitmap` 能复用可变 Bitmap 的已分配空间。API 19 起，只要新结果所需字节不超过旧 Bitmap 的 `getAllocationByteCount()`，复用限制比早期版本宽；配置、可变性、色彩空间以及旧对象是否仍在展示，都会影响能否复用。普通业务应交给经过测试的框架资源池，手写池需要处理并发占用、拒绝复用和异常回退。

#### ImageDecoder：默认结果通常是硬件 Bitmap

`ImageDecoder` 从 API 28 提供。`decodeBitmap()` 是同步调用，头信息回调也跑在调用它的线程上，解码线程要由调用方安排。下面的函数接收专用协程调度器（dispatcher），按目标尺寸等比缩小；只有调用方需要像素访问或软件 Canvas 时，才强制使用软件内存。

```kotlin
@RequiresApi(Build.VERSION_CODES.P)
suspend fun decodeSized(
    source: ImageDecoder.Source,
    requestedWidth: Int,
    requestedHeight: Int,
    decodeDispatcher: CoroutineDispatcher,
    requireSoftwarePixels: Boolean,
): Bitmap = withContext(decodeDispatcher) {
    require(requestedWidth > 0 && requestedHeight > 0)

    ImageDecoder.decodeBitmap(source) { decoder, info, _ ->
        val sourceWidth = info.size.width
        val sourceHeight = info.size.height
        val scale = minOf(
            requestedWidth.toDouble() / sourceWidth,
            requestedHeight.toDouble() / sourceHeight,
            1.0,
        )
        decoder.setTargetSize(
            (sourceWidth * scale).toInt().coerceIn(1, minOf(sourceWidth, requestedWidth)),
            (sourceHeight * scale).toInt().coerceIn(1, minOf(sourceHeight, requestedHeight)),
        )
        if (requireSoftwarePixels) {
            decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
        }
    }
}
```

`ALLOCATOR_DEFAULT` 通常产生 `Bitmap.Config.HARDWARE`，小图或与硬件分配不兼容的选项可能回到软件分配。设置 `setMutableRequired(true)`、需要读写像素、绘制到软件 Canvas 或执行只支持软件 Bitmap 的算法时，应请求软件结果；只在硬件 Canvas 展示时可以保留默认策略，让 Glide / Coil 按变换与设备能力决定。

#### 从解码完成到图片可见

解码完成的回调时间，离图片可见还有距离。在 Glide 5.0.9 里，`RequestListener.onResourceReady()` 先于显示目标的 `Target.onResourceReady()` 执行；只要有监听器返回 `true`，Glide 就会跳过这次对 Target 的调用。所以只记监听器的时间还不够，我们还要确认 ImageView 是否真的收到了新图。

目标收到图片后，软件 Bitmap 第一次被硬件 Canvas 使用时，RenderThread / GPU 可能还要准备纹理；硬件 Bitmap 省掉一部分软件像素到图形资源的转换，但图形内存分配、同步和采样成本还在。排查首图慢时，我们先分四类现象：

| 现象 | 观察点 | 可能位置 |
| --- | --- | --- |
| 解码时间片（decode span）很长 | 图片库事件、工作线程的 Running（正在运行）/ Runnable（已就绪、等待 CPU）状态、I/O | 文件读取、编解码器、缩放、变换 |
| UI 回调或 View 树遍历很长 | UI 线程、ImageView / Compose 失效请求、布局 | 设置 Drawable 改变尺寸、主线程变换、过量重组 |
| UI 按时，RenderThread 首次绘制变长 | `DrawFrame`、纹理与图形内存、GPU 工作区间 | 软件 Bitmap 上传、图形分配、复杂裁剪或混合 |
| 应用帧已提交，上屏仍晚 | FrameTimeline、BLAST（应用窗口缓冲区交接）、SurfaceFlinger（系统合成服务）、HWC（硬件合成器） | 缓冲区积压、合成或显示阶段 |

然后给请求、目标更新和首次绘制这张图的操作标上同一个请求标识。Android 12 / API 31 起，我们可以在 Perfetto 的 FrameTimeline（帧时间线）中，按帧令牌和图层名找到对应的窗口帧，再沿关联线查看 SurfaceFlinger 的呈现记录。同一帧可能画了多张图片，帧令牌只能定位到帧，具体是哪张图要靠请求标识。Perfetto 文档注明这项分析不覆盖 `SurfaceView`。Android 10—11 可以对齐应用切片和 `FrameMetrics` 分析窗口绘制；没有呈现记录时，提交时间只能记作提交时间。

`getAllocationByteCount()` 统计单个 Bitmap 的底层像素存储，硬件 Bitmap 也有这个值：HWUI 先向图形缓冲区映射器查询分配大小，查询失败或返回 0 时再按缓冲区尺寸、行跨度和格式估算。这个值只覆盖像素存储，编解码临时缓冲区、额外的纹理副本和其他缓存对象都在它之外。

排查进程内存峰值时，还要一起看原生堆、图形资源与 dma-buf（设备间共享缓冲区）、PSS（按比例归属进程的物理内存）、GC（垃圾回收）、缺页（page fault）、内存回收（reclaim）和进程 OOM（内存不足）状态。

Linux 6.18 内核基线下，还可以补看 PSI memory（内存压力停顿）、`kswapd` 后台回收、direct reclaim（当前线程同步回收）、zram 压缩交换和 GPU 驱动等待，避免把内存回收停顿错写成解码器算法问题。

### 大图与 BitmapRegionDecoder

长图、地图和超高分辨率海报的内存问题要换一种模型来看。一次解码完整图片再裁切，占的是完整图片的像素内存；所以我们按缩放层级计算可见源坐标，只解码当前视口和有限预取区，离开视口的分块进入有上限的缓存，这就是分块（tile）模型。

典型状态包括：

1. 原图宽高、方向与坐标系；
2. 当前缩放比例、视口（viewport）和分块网格（tile grid）；
3. 正在执行、已取消、已缓存和正在显示的分块；
4. 每个缩放层级对应的 `inSampleSize`；
5. 内存预算和预取距离。

调用方要把 `decodeTile()` 放到工作线程，`@WorkerThread` 只标明调用要求。函数取请求矩形和原图的交集，解码一个分块。这里有意不用 `inBitmap`：`decodeRegion()` 复用时保留候选 Bitmap 的宽、高和配置，采样后的内容超出这块区域就会被裁掉。所以要从池里取 Bitmap，除了看容量，我们还要核对分块的输出宽高。

```kotlin
@WorkerThread
fun decodeTile(
    decoder: BitmapRegionDecoder,
    requestedRect: Rect,
    sampleSize: Int,
): Bitmap {
    val imageBounds = Rect(0, 0, decoder.width, decoder.height)
    val boundedRect = Rect()
    require(boundedRect.setIntersect(requestedRect, imageBounds)) {
        "Tile is outside the source image"
    }

    val options = BitmapFactory.Options().apply {
        inSampleSize = sampleSize.coerceAtLeast(1)
        inPreferredConfig = Bitmap.Config.ARGB_8888
    }
    return requireNotNull(decoder.decodeRegion(boundedRect, options))
}
```

`BitmapRegionDecoder` 用内部锁保护原生解码器，同一个实例一次只能执行一个 `decodeRegion()`。给同一解码器配很多工作线程，解码仍是一条一条排队，等待和过期任务反而更多。预取队列应支持取消、优先当前视口，并限制尚未消费的结果数量。

<!-- gracker-diagram: a240-09-tile-viewport -->
![超大图以视口、层级和有界分块管理](../../assets/diagrams/ch22/a240-09-tile-viewport.png)

图：同一个 BitmapRegionDecoder 一次只执行一个 decodeRegion，多线程只会排队；完整解码后再裁切，原图的像素内存照样要占。

平台支持的区域解码格式随版本演进：

| 平台 | 源码列出的区域解码格式 |
| --- | --- |
| Android 10—11 | JPEG、PNG |
| Android 12—16 | JPEG、PNG、WebP、HEIF |
| Android 17 | JPEG、PNG、WebP、HEIF、AVIF |

这是 Android 框架当前公开的格式范围，设备编解码器、具体文件编码特征和损坏输入仍要实测。服务端向 Android 10/11 下发需要平移缩放的超大图时，应准备 JPEG / PNG 分块或客户端支持的替代解码器；AVIF 区域解码要到 Android 17 才进入平台 `BitmapRegionDecoder` 的声明。


Android 10—11 要用带 `isShareable` 的 `newInstance()` 重载，平台已忽略这个参数。Android 12 / API 31 起，这些重载弃用。字节数组、输入流和文件路径改用不带布尔参数的重载；文件描述符入口从 `newInstance(FileDescriptor, boolean)` 改为 `newInstance(ParcelFileDescriptor)`。等所有分块请求结束且不再使用解码器时，再调用 `recycle()` 释放原生对象；回收之后，这个实例就不再提供宽高读取和解码。

`ImageDecoder.setCrop()` 发生在解码和缩放输出流程中，源码明确说明它不用于替代 `BitmapRegionDecoder.decodeRegion()`。单次裁掉边缘用裁剪（crop）就够了；可缩放长图仍需分块、请求调度和缓存。

### 内存、磁盘与网络缓存

图片缓存有好几层，每层省掉的工作不同，我们看指标时也要把它们分开。

| 层级 | 常见内容 | 命中省掉的工作 | 主要风险 |
| --- | --- | --- | --- |
| 正在使用或显示的资源 | 正在被显示目标使用的 Drawable / Bitmap | 重复加载和解码，新目标仍需持有引用 | 清理后仍持有被资源池接管的对象 |
| 内存缓存 | 已解码并可能已变换的结果 | 磁盘读取、解码、变换 | 原生堆或图形内存峰值，尺寸变体互相挤占 |
| Bitmap / 资源复用池 | 可安全复用的已分配空间或数组 | 频繁分配与释放 | 把仍在显示或不可变的对象放入池 |
| 变换结果磁盘缓存 | 已缩放或变换后重新编码的输出 | 网络、原图解码与部分变换；缓存输出仍需解码 | 尺寸或变换版本遗漏导致错误命中 |
| 原始数据磁盘缓存 | 原始压缩数据 | 网络 | 同一 URL 内容变化、认证隔离和过期策略 |
| HTTP 缓存 / CDN | HTTP 响应或内容分发网络（CDN）的边缘资源 | 客户端命中新鲜响应可省去网络请求；CDN 命中可省去回源，客户端仍要下载 | `Cache-Control`、`ETag`、`Vary` 或客户端实现不一致 |

这些层节省的工作不同，把命中率合并成一个“缓存命中”数字会掩盖差异。我们先确认慢请求缺的是哪一层，再决定调整容量、缓存键还是服务端响应头。


#### 缓存键与内容身份

缓存键要分层看。Glide 的内存键会纳入尺寸、Transformation、Options 和结果类型。Coil 3.5.0 自动生成内存键时，有变换才会额外写入目标尺寸；网络请求的磁盘键则取 `diskCacheKey`，未指定时用 URL。所以改了目标尺寸，别指望原始数据会跟着失效，磁盘键仍由 URL 或 `diskCacheKey` 决定。

内容版本由业务和服务端提供，优先使用内容哈希或版本化 URL。URL 不变而内容会更新时，Glide 可使用 `signature`；Coil 要分别核对内存键和磁盘键是否包含版本。不同用户、鉴权请求头、租户或隐私域共享缓存前，要确认缓存键和缓存目录不会串数据。

业务层再增加一份 URL → Bitmap 的强引用缓存，往往造成双份持有、错误失效和绕过内存裁剪策略。确有跨框架共享需求时，更适合共享原始文件或统一网络 / 磁盘层，并明确所有权。


#### 峰值场景下的缓存容量

- 信息流要同时计算可见列表项、预取列表项、交叉淡入淡出（crossfade）期间的新旧 Drawable 和请求并发；这些加起来就是同一时刻的解码峰值，扩大内存缓存也消不掉它。
- 相册与聊天应让缩略图、预览图、原图使用不同内容标识和目标尺寸，避免原图挤掉高复用缩略图。
- 多进程各有独立堆，进程内的单例只在它自己那个进程里有效。只有展示图片的进程才应初始化完整图片栈。多个进程都要用 Coil 磁盘缓存时，分别指定目录。
- 页面退出时主动释放不再使用的 RecyclerView adapter（适配器）、Compose 状态、预取结果和自建强引用。框架按策略裁剪缓存，应用还可在收到 `TRIM_MEMORY_UI_HIDDEN` 或 `TRIM_MEMORY_BACKGROUND` 时释放可重建的资源。API 34 起系统不再发送 `TRIM_MEMORY_RUNNING_*`、`TRIM_MEMORY_MODERATE` 和 `TRIM_MEMORY_COMPLETE`，这些常量在 API 35 弃用。
- 清空整个缓存会把后续访问变成冷加载。它属于诊断或明确的账户 / 隐私清理操作，常规掉帧修复用不上它。


#### 响应头与客户端网络缓存

服务端应提供版本化 URL，或正确的 `ETag`、`Last-Modified`、`Cache-Control` 与 `Vary`。客户端是否使用这些响应头取决于网络组件：

- Glide 的原始数据磁盘缓存与底层 HTTP 缓存是两层；接入 OkHttp 后也要确认是否配置了 `Cache`；
- Coil 3 默认磁盘缓存行为自行判断，`Cache-Control` 要额外配置才会生效；
- 使用带签名 URL 时，短期 token（临时凭证）进入 URL 可能降低缓存命中，应由安全与后端共同设计稳定内容标识；
- 失败响应、重定向和认证差异也要进入缓存测试。

命中率统计应分成正在使用的资源、内存、变换结果磁盘、原始数据磁盘、HTTP 与网络六类。只记录一个 `from cache`，下一步该调整哪一层就看不出来了，所以要分层记。

### AVIF、WebP、JPEG 与 PNG

服务端要下发 AVIF，先分清整图解码、位深和区域解码。Android 12 / API 31 起支持基线配置的 8 位 AVIF 整图解码，10 位解码是可选能力，设备能否解码 10 位 AV1 由 `ImageDecoder.isMimeTypeSupported("image/avif")` 检查；它返回 `false` 时，8 位 AVIF 仍可能正常解码。Android 10—11 需要 WebP、JPEG、PNG 或库自带解码器作为兼容路径。

| 格式 | 适合内容 | Android 10—17 边界 | 评审重点 |
| --- | --- | --- | --- |
| JPEG | 照片、无透明度内容 | 全范围可用 | 有损质量、EXIF（拍摄元数据）方向、渐进编码与服务端尺寸 |
| PNG | UI 资源、无损和透明内容 | 全范围可用 | 照片体积、色板优化、透明像素 |
| WebP | 有损照片、无损或透明图片 | Android 10—17 均可解码 | 编码模式、质量、动画需求、区域解码的平台差异 |
| AVIF | 服务端可协商的高压缩静态图；图像序列需另验具体解码器 | API 31 起支持基线 8 位整图，10 位需另验；区域解码声明到 Android 17 才包含 AVIF | 低端机解码时间、色彩 / HDR（高动态范围）、兼容回退、图片库解码器 |

文件更小省的是传输和磁盘字节，解码或首个可见帧却未必跟着变短。所以同一组代表性图片要在目标设备上比较：


- CDN 输出字节、TTFB（首字节到达时间）与完整下载时间；
- 冷 / 热原始数据缓存下的解码与变换时间；
- 输出 Bitmap 尺寸、配置、分配空间和图形内存；
- UI 回调、RenderThread 首次采样，以及 Android 12 起可采集的 FrameTimeline；
- 视觉质量、透明度、色彩空间、HDR 和 EXIF 方向；
- Android 10、Android 11 与 Android 12—17 的兼容回退。

### 诊断与上线检查

上面几节的问题收成一张表：遇到哪类问题，至少要记下哪些项。

| 问题 | 至少记录的证据 |
| --- | --- |
| 首图慢 | 请求排队、DNS / 连接 / 下载、data source（数据来源）、解码、变换、显示目标回调、首个可见帧 |
| 列表掉帧 | 列表项目标尺寸、请求并发与取消、UI 树遍历、RenderThread、纹理或图形内存分配 |
| 内存峰值 | 同屏与预取数量、Bitmap 配置与分配空间、内存缓存、原生堆、图形 / dma-buf 内存、内存回收 |
| 图片错位 | 显示目标复用、请求缓存键、取消时机、稳定的列表项标识、占位图状态 |
| 缓存失效 | 内容版本、各层缓存键、响应头、Coil `CacheStrategy` 或 Glide `DiskCacheStrategy` |
| 大图卡顿 | 视口与分块队列、同一解码器串行等待、过期任务、分块缓存与缩放层级 |

上线前逐项确认：

- View 或可组合项的目标尺寸在发起请求前可解析，未约束尺寸不会退回原图。
- 解码、变换和磁盘 I/O 不运行在 UI 线程。
- RecyclerView 回收、Fragment `onDestroyView()`、Compose 项离开组合和页面停止时，按各自请求管理契约处理暂停、取消与引用释放；像素离屏与项离开组合是两回事，缓存也未必立即释放。
- 预取数量、请求并发、交叉淡入淡出和缓存容量经过低内存设备测试。
- 软件与硬件 Bitmap 的选择符合像素访问、Canvas 类型、变换和图形内存限制。
- 自定义 Transformation 不调用 `recycle()` 回收框架仍拥有的输入资源。
- Coil 3 的网络依赖模块与 `Cache-Control` 策略已经显式记录。
- Android 10 / 11 收到 AVIF 时有服务端兼容回退或经过验证的库解码器。
- 下发 10 位 AVIF 前已验证设备能力；平台 AVIF 区域解码只在 Android 17 上验证通过后启用。
- 监控能区分获取、各级缓存、解码、UI 提交、RenderThread 与上屏。

图片优化的验收结果应写成可复现数据：输入资源、目标像素、缓存状态、库版本、设备、刷新率、各阶段耗时和峰值内存。这样我们才能判断收益来自减少下载、减少解码、降低内存分配，还是缩短了图片进入显示路径后的等待。

## 解码、像素存储与绘制提交

请求这一层定了之后，剩下的耗时落在解码和绘制上：像素格式、内存位置和 GPU 上传由这两个阶段决定，请求与解码两层的目标尺寸还要保持一致。这一节我们按顺序看一次解码包含哪些工作、像素放在哪里、线程怎么排、内存怎么统计，以及 RenderNode 在首次纹理准备里的角色。

> **本节源码**：Java 侧 `ImageDecoder.java`、`BitmapFactory.java`、`Bitmap.java`；Native 侧 `frameworks/base/libs/hwui/jni/ImageDecoder.cpp`、`BitmapFactory.cpp`。编解码器实现、图形内存分配和内存统计还会受 SoC（片上系统）、厂商图形缓冲分配器 `gralloc` 与驱动影响，设备实测仍是性能结论的一部分。

同样是 `decodeBitmap()` 耗时变长，可能是读文件慢，也可能是硬件 Bitmap 把上传工作提前到了返回结果之前。要区分这两种情况，得把解码线程和首次绘制放在一起看。Bitmap 内存治理见 [23.4 Bitmap 与图片内存优化](../ch23-memory-practice/04-bitmap-optimization.md)。

### 1. 一次解码包含的工作

从静态图片解码到硬件加速窗口绘制，前六步发生在解码阶段，最后一步发生在显示阶段：

1. 从文件描述符、流、字节数组或 `ByteBuffer` 读取压缩数据；
2. 识别格式并解析头信息，得到原始尺寸、MIME 类型、动画与色彩空间信息；
3. 根据目标尺寸、采样、裁剪、色彩空间和内存策略确定输出规格；
4. 编解码器把压缩数据还原成可写像素；
5. 按需要执行缩放、裁剪、色彩转换、增益图提取或 `PostProcessor`；
6. 把结果放入普通原生堆（native heap）、共享内存或 Hardware Bitmap；
7. UI 使用结果时，HWUI 记录绘制命令，其渲染线程 RenderThread 再把图片作为采样资源提交给 GPU。

这几步的成本性质并不相同：文件读取受页缓存和存储影响，像素解码主要消耗 CPU 与内存带宽，Hardware Bitmap 的创建还包含图形缓冲分配和上传。所以诊断时我们要把阶段分开，只记 `decodeBitmap()` 的总耗时就把问题归因到格式，结论下得太早。

压缩文件大小和解码后内存同样是两回事。普通 `ARGB_8888` 图片的像素存储通常接近 `rowBytes × height`，`rowBytes` 是一行像素实际占用的字节数；行对齐、色彩格式、增益图和中间缓冲会让实际分配偏离简单的 `width × height × 4`。

### 2. ImageDecoder 与 BitmapFactory 的分工

`BitmapFactory` 和 `ImageDecoder` 都是同步 API，适合在工作线程调用，后台任务要由调用方自己创建。

`ImageDecoder.decodeBitmap()` 与 `decodeDrawable()` 标注了 `@WorkerThread`。`OnHeaderDecodedListener` 是头信息回调，它在调用解码方法的同一线程执行，并且发生在方法返回之前，和异步通知是两回事。这个时机正好给调用方一个窗口，在头信息已读到、完整像素解码尚未开始时配置本次请求。

| 维度 | `BitmapFactory` | `ImageDecoder` |
| --- | --- | --- |
| 初始版本 | API 1 | API 28 |
| 调用语义 | 同步 | 同步 |
| 头信息决策 | `inJustDecodeBounds` 后再次调用解码 | 同一次调用中的 `OnHeaderDecodedListener` |
| 缩小输出 | `inSampleSize` 粗采样，按返回的宽高校验；资源密度还可能追加缩放 | `setTargetSampleSize()` 或 `setTargetSize()`，以最后一次调用为准 |
| 像素复用 | `Options.inBitmap` | 没有把现有 Bitmap 设为目标的公开 API |
| 存储选择 | `inPreferredConfig` 等选项 | DEFAULT、SOFTWARE、SHARED_MEMORY、HARDWARE 四种 allocator（分配器） |
| 静态输出 | `Bitmap` | `Bitmap`、`BitmapDrawable` 或 `NinePatchDrawable` |
| 动画输出 | 不负责通用动画 Drawable | `decodeDrawable()` 可返回 `AnimatedImageDrawable` |
| 损坏输入 | 返回 `null`、抛异常或给出部分结果，取决于入口与错误 | `OnPartialImageListener` 决定是否接受可用的部分结果 |

`ImageDecoder.setCrop()` 只是从已经解码、缩放后的结果中裁剪输出，官方文档明确说明它不替代 `BitmapRegionDecoder.decodeRegion()`。所以超大图只显示局部时，应先判断格式和区域解码能力；把 `setCrop()` 当成降低完整解码成本的保证，是靠不住的。

#### 2.1 ImageDecoder 的后台解码用法

这段代码在调用方提供的后台调度器中解码一张只用于显示的静态图片，并在头信息回调中限制输出尺寸。它与前面「默认结果通常是硬件 Bitmap」一节演示的是同一条路径，这里显式使用 `ALLOCATOR_DEFAULT`，需要像素读写时再改分配器。

```kotlin
@RequiresApi(Build.VERSION_CODES.P)
suspend fun decodeForDisplay(
    resolver: ContentResolver,
    uri: Uri,
    targetWidth: Int,
    targetHeight: Int,
    decodeDispatcher: CoroutineDispatcher,
): Bitmap = withContext(decodeDispatcher) {
    require(targetWidth > 0 && targetHeight > 0)

    val source = ImageDecoder.createSource(resolver, uri)
    ImageDecoder.decodeBitmap(source) { decoder, info, _ ->
        val sourceWidth = info.size.width
        val sourceHeight = info.size.height
        val scale = minOf(
            1.0,
            targetWidth.toDouble() / sourceWidth,
            targetHeight.toDouble() / sourceHeight,
        )

        decoder.setTargetSize(
            (sourceWidth * scale).toInt().coerceIn(1, minOf(sourceWidth, targetWidth)),
            (sourceHeight * scale).toInt().coerceIn(1, minOf(sourceHeight, targetHeight)),
        )
        decoder.setAllocator(ImageDecoder.ALLOCATOR_DEFAULT)
    }
}
```

`withContext` 决定代码在哪个线程池执行，`ImageDecoder` 本身仍是同步调用。协程被取消时可以阻止排队任务开始或阻止结果交付，但已经进入原生编解码器的任务不一定会立即中断。列表快速滑动时，结果返回后我们还要核对请求身份。

<!-- gracker-diagram: a240-07-imagedecoder-header -->
![ImageDecoder 的头信息回调仍在同步调用内](../../assets/diagrams/ch22/a240-07-imagedecoder-header.png)

图：withContext 负责调度，ImageDecoder 不会因存在回调就自动后台执行。

若输出需要 `getPixel()`、`copyPixelsToBuffer()` 或作为软件 Canvas 的图片源，应选择 `ALLOCATOR_SOFTWARE`；如果还要在返回后原地修改像素或把结果作为可写 Canvas 目标，必须再设置 `setMutableRequired(true)`，因为软件分配本身仍然遵守默认的不可变契约。如果只需要在解码时画一次圆角，可以用 `ImageDecoder.setPostProcessor()` 在内部软件像素上绘制，保留默认的不可变输出。后处理与 `setUnpremultipliedRequired(true)` 互斥，同时设置会让解码抛出 `IllegalStateException`。


#### 2.2 BitmapFactory 的两阶段尺寸决策

文件来源必须使用 `BitmapFactory` 时，第一次调用只读取宽高，第二次才分配像素。这一段与前面 BitmapFactory 的采样示例是同一条两阶段流程，差别在失败处理：这里读不到尺寸就返回 `null`，由调用方决定回退。

```kotlin
@WorkerThread
fun decodeSampledFileOrNull(
    path: String,
    requestedWidth: Int,
    requestedHeight: Int,
): Bitmap? {
    require(requestedWidth > 0 && requestedHeight > 0)

    val bounds = BitmapFactory.Options().apply {
        inJustDecodeBounds = true
    }
    BitmapFactory.decodeFile(path, bounds)
    if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null

    var sampleSize = 1
    while (
        sampleSize <= Int.MAX_VALUE / 2 &&
        bounds.outWidth / (sampleSize * 2) >= requestedWidth &&
        bounds.outHeight / (sampleSize * 2) >= requestedHeight
    ) {
        sampleSize *= 2
    }

    val decodeOptions = BitmapFactory.Options().apply {
        inSampleSize = sampleSize
        inPreferredConfig = Bitmap.Config.ARGB_8888
    }
    return BitmapFactory.decodeFile(path, decodeOptions)
}
```

这里的 `inSampleSize` 只做粗粒度降采样。若 View 需要精确尺寸，后续仍可能发生缩放。对资源解码还要考虑 `inDensity` 与 `inTargetDensity`；所以推断最终 Bitmap 尺寸时，文件原始宽高之外还要算上密度缩放。

### 3. Source 的文件读取路径

`ImageDecoder.Source` 只是数据来源描述，创建 Source 通常只是记下来源，读取发生在 `decodeBitmap()` 或 `decodeDrawable()` 中。

`android-17.0.0_r1` 的具体路径如下：

- `File` 来源创建 `FileInputStream`。文件描述符可用时进入原生层的 `nCreate`；
- 原生层代码复制文件描述符，调用 `fdopen()`，再构造 `SkFILEStream`；
- `content://` 来源先尝试 `AssetFileDescriptor`，拿不到时回退到 `InputStream`；
- Java `InputStream` 在原生层由输入流适配器包装，并增加满足编解码器探测需求的前置缓冲；
- `ByteBuffer` 与 `byte[]` 使用各自的流适配器。

`mmap` 是把文件区间映射到进程虚拟地址空间的内存映射机制。文件 Source 是否走 `mmap`，源码没有给出保证。`SkFILEStream`、C 标准 I/O、内核页缓存和具体编解码器可以减少重复物理读取，但离零拷贝还有距离。即使应用自己建立 `MappedByteBuffer`，编解码器仍要读取压缩数据并写入新的像素存储。


是否采用映射应由访问模式决定：

- 多次随机访问同一个本地大文件时，映射可能减少应用层缓冲区管理；
- 顺序读取一次的图片可能从普通文件流和页缓存获得相近效果；
- `content://` 的真实来源可能是本地文件、Binder 代理、云端文档或动态生成数据；
- 加密缓存、压缩容器和只支持顺序读取的流会改变 I/O 路径。

我们测量文件 I/O 时，要区分冷缓存与热缓存，并把网络下载、解密、磁盘读取和像素解码分别计时。想跨设备判断内存映射是否更优，固定文件大小阈值给不出答案，要回到上面的访问模式上判断。

### 4. Hardware Bitmap 的图形存储与解码

`Bitmap.Config.HARDWARE` 表示结果的像素由图形缓冲持有，普通 CPU 像素 API 读写不了它。它说明的是像素存在哪里；JPEG、PNG、WebP、HEIF 或 AVIF 是否由专用硬件编解码器处理，这个配置本身没有承诺。

静态图的关键顺序，我们直接看 `ImageDecoder_nDecodeBitmap()`：

1. 根据目标尺寸、色彩空间和内存策略建立一个可写 `SkBitmap`，它是 Skia 内部的像素容器；
2. SOFTWARE、DEFAULT 与 HARDWARE 静态图路径先通过 `Bitmap::allocateHeapBitmap()` 分配普通像素；SHARED_MEMORY 使用 `allocateAshmemBitmap()`；
3. `decoder->decode()` 把像素写入这块 CPU 可写存储；
4. `PostProcessor` 如存在，会在该 Bitmap 的 `Canvas` 上执行；
5. 若最终结果应为 Hardware Bitmap，`Bitmap::allocateHardwareBitmap(bm)` 再创建图形缓冲并上传；
6. DEFAULT 的硬件分配失败时可以返回软件 Bitmap，HARDWARE 被显式要求时则报告失败。

所以 Hardware Bitmap 没有省掉 CPU 解码和像素传输，它做的是把图形缓冲准备挪到解码结果构建阶段，免掉普通软件 Bitmap 首次绘制时再由 HWUI 建立纹理副本这一步。变的是成本发生的时间和后续存储形态，“图片由 GPU 直接解码”这个说法与源码顺序对不上。

<!-- gracker-diagram: a240-16-hardware-decode-allocation -->
![硬件位图把图形分配与上传前移到结果构建](../../assets/diagrams/ch22/a240-16-hardware-decode-allocation.png)

图：Config.HARDWARE 不表示 GPU 直接解码；显式 HARDWARE 分配失败报错，DEFAULT 可以回退软件结果。

#### 4.1 四种分配器的语义

| allocator（分配器） | Android 17 公开语义 | 适合场景 | 主要约束 |
| --- | --- | --- | --- |
| `ALLOCATOR_DEFAULT` | 通常尝试 Hardware Bitmap，不兼容或分配失败时可回退软件结果 | 静态、只上屏图片 | 不能假设结果一定是 HARDWARE |
| `ALLOCATOR_SOFTWARE` | 普通软件像素存储 | CPU 读写、软件 Canvas、业务后处理 | 绘制时可能需要建立或更新 GPU 采样资源 |
| `ALLOCATOR_SHARED_MEMORY` | 共享内存像素 | 跨进程传递且确有共享需求 | 仍需计算像素内存与 IPC 生命周期 |
| `ALLOCATOR_HARDWARE` | 必须返回 `Config.HARDWARE` | 调用方能满足全部硬件限制的静态图 | 与可变输出、透明度蒙版（alpha mask）等选项冲突时抛异常 |

官方 API 文档说 DEFAULT “通常”产生 Hardware Bitmap，也保留小图走软件或不兼容时回退的权利。所以业务判断要看返回值的 `config`，默认策略只是起点，兼容性以实际返回值为准。


#### 4.2 可变性、后处理和动画

`setMutableRequired(true)` 只适用于 `decodeBitmap()`，并与 `ALLOCATOR_HARDWARE` 冲突。`decodeDrawable()` 请求可变结果会抛出 `IllegalStateException`。

`setPostProcessor()` 在解码和缩放后获得一个 `Canvas`，适合一次性绘制遮罩、圆角或颜色效果。原生实现先完成这一步，再尝试生成 Hardware Bitmap，所以用了 PostProcessor 的结果仍然可以是 Hardware Bitmap。如果业务要在返回后继续修改，仍需可变的软件结果。

当输入是动画且调用 `decodeDrawable()` 时，返回的是 `AnimatedImageDrawable`。allocator 对动画 Drawable 会被忽略，数据源还可能在返回后继续被动画对象读取。由 `byte[]` 或 `ByteBuffer` 创建动画 Source 时，底层内容要等动画不再使用后再修改。

#### 4.3 Hardware Bitmap 在显示管线中的位置

Hardware Bitmap 是应用绘制命令使用的资源，它自己不会变成 SurfaceFlinger 图层（layer）；标准窗口仍按这条路径显示：

`UI Thread 记录 DisplayList` → `RenderThread/HWUI` → `Skia GPU` → `App Window buffer` → `BLAST` → `SurfaceFlinger` → `HWC`

其中 `DisplayList` 是录制后的绘制命令列表，BLAST 负责衔接应用窗口缓冲队列与 SurfaceFlinger。普通软件 Bitmap 可能在 RenderThread 侧产生上传；Hardware Bitmap 已具备 GPU 可采样的图形存储。二者最终都由宿主窗口提交，除非应用另行把 `HardwareBuffer` 交给独立 `SurfaceControl`。

### 5. 图片格式的性能比较

文件更小，下载、磁盘和缓存成本可能随之下降，像素解码却未必更快。格式复杂度、图片内容、位深、透明通道、动画、增益图、目标尺寸、编解码器实现和 SoC 都会改变结果。

| 格式 | 稳定特征 | 评测时容易遗漏的变量 |
| --- | --- | --- |
| JPEG | 常用于有损照片，无 alpha | 渐进式编码（progressive）、色度采样、EXIF 方向元数据、目标色彩空间 |
| PNG | 无损，支持 alpha | 滤波类型、位深、透明通道、图片内容可压缩性 |
| WebP | 支持有损、无损、alpha 与动画 | 静态和动画路径不同，编码参数差异很大 |
| HEIF | 容器可承载 HEVC 图像及附加信息，设备解码支持可选 | 8 位可查 `ImageDecoder.isMimeTypeSupported("image/heif")`，10 位还要核对 HEVC Main 10 支持；另验增益图和设备实现 |
| AVIF | 基于 AV1 图像编码，支持较丰富的色彩能力 | 编码配置、位深、设备实现、目标尺寸 |

`BitmapRegionDecoder.java` 明确列出 JPEG、PNG、WebP、HEIF 和 AVIF。这个列表表示当前平台区域解码器接受这些格式；旧 API 版本未必有相同能力，各格式的输入特性也未必能等价处理，版本兼容要在应用最低 API 和目标设备上验证。

#### 5.1 Ultra HDR 与 Gainmap

Android 14 / API 34 起，Ultra HDR 图片可以在 SDR 基础图之外携带增益图（gainmap），记录从 SDR 基础图恢复 HDR 亮度所需的增益信息。`BitmapFactory.cpp` 在主图解码成功后尝试取得增益图，单独解码成 Bitmap。硬件路径还要为增益图分配硬件存储，分配成功才会把它附到硬件基础图上。`Gainmap.java` 保存增益图内容 Bitmap 与显示参数。

`ImageDecoder.cpp` 只在主图解码成功、未设置 `PostProcessor` 且未选择优先节省 RAM 的内存策略时自动提取增益图。后处理会跳过提取，因为平台推断不出任意 Canvas 处理应怎样等价作用于增益图；`MEMORY_POLICY_LOW_RAM` 也会跳过自动提取。Ultra HDR 输入若还要做解码期后处理，验收时要同时看 `hasGainmap()` 和显示效果，只检查最终 Bitmap 是否为 `Config.HARDWARE` 还不够。

<!-- gracker-diagram: a240-18-gainmap-gates -->
![Ultra HDR 增益图有独立的提取与存储条件](../../assets/diagrams/ch22/a240-18-gainmap-gates.png)

图：后处理或节省 RAM 策略可能跳过自动增益图提取；HDR 验收要看 hasGainmap 与实际显示。

计算这类图片的驻留内存与解码峰值时，要纳入基础 Bitmap、增益图 Bitmap 和解码、缩放期间的临时缓冲；生成硬件结果时，软件像素与硬件像素存储还可能短暂共存。

基础图的 `getAllocationByteCount()` 只包含自身的像素存储，附着的增益图要另外算：`hasGainmap()` 返回 `true` 时，可通过 `getGainmap().getGainmapContents()` 取得第二张 Bitmap。我们分别记录两张图的分配大小、尺寸、配置和行跨度（row stride，即相邻两行像素起始位置之间的字节数），再对照进程 Graphics、Native Heap 和 PSS 的变化。两张图的分配量之和只是驻留量，解码峰值还要把上面说的临时缓冲算进去。

`bitmap.setGainmap(null)` 只解除基础 Bitmap 对增益图的关联；其他 Java 或原生层引用结束后，对应资源才具备释放条件。移除增益图还会改变 HDR 效果、显示能力适配和色彩一致性，所以在低端机上把它当成无条件的省内存开关并不安全。


选择线上格式时，我们对同一视觉内容记录：

- 编码字节数与下载时间；
- 头信息解析和完整解码耗时；
- 输出 `width`、`height`、`config`、色彩空间与 `allocationByteCount`；
- 解码期间的 CPU 时间、峰值内存和能耗；
- 首次绘制是否出现软件 Bitmap 上传；
- 失败率，以及服务端回退格式是否生效。

一台旗舰设备的单次结果不足以推导全量策略。设备分组应来自实际 SoC、系统版本、内存等级和业务样本，格式性能则由各组实测给出。

### 6. 解码线程调度与并发上限

专用线程、线程池和协程解决的是任务组织问题，编解码器的计算量它们改变不了。

| 模型 | 特点 | 适用条件 |
| --- | --- | --- |
| 单个专用线程 | 顺序明确，内存峰值容易控制 | 请求稀疏，或单次解码占用较大 |
| 有界线程池 | 可以提高吞吐，也会增加 CPU 竞争和同时存活的中间像素 | 列表、多路图片请求，且已通过设备实测确定并发上限 |
| 协程 + 有界调度器（dispatcher） | 生命周期与请求取消更易表达 | Kotlin 项目；底层仍需要受控的执行器或并行度 |

`Dispatchers.IO` 的名字不表示任务是轻量 I/O。图片解码在读完数据后会长时间占用 CPU，和数据库、网络或文件任务共用一个宽线程池时可能互相影响。所以自定义图片管线应给解码建立可观测的有界执行资源，并根据以下信号调节：

- 主线程与 RenderThread 已可运行但仍在等待 CPU 的调度延迟；
- 单次解码 CPU 时间和墙钟时间；
- 同时解码时的原生堆、共享内存或图形内存峰值；
- 视口请求命中率与被取消任务比例；
- 不同设备组的吞吐和卡顿变化。

两张大尺寸、广色域图片可能先受内存带宽和分配峰值限制，多张小缩略图则可能受调度与请求管理成本限制，所以并发数单看 CPU 核数是定不准的。


#### 6.1 请求取消的时机与校验

图片请求至少有三种取消时机：

1. 尚在队列中：直接移除，不进入编解码器；
2. 正在读取自定义数据源：关闭来源或让读取逻辑响应取消；
3. 已进入 `BitmapFactory` 或 `ImageDecoder` 原生层解码：公开 API 没有可靠的逐请求强制中断协议。`BitmapFactory.Options.requestCancelDecode()` 从 API 24 起已弃用，调用它不会中断解码。

所以列表复用时，完成回调处必须比较请求键、条目标识或代次编号（generation）。旧任务返回的 Bitmap 可以进入合适的缓存，只是要避开已绑定新数据的 View 或 Compose 状态。


### 7. inBitmap 的复用规则

`BitmapFactory.Options.inBitmap` 允许符合条件的解码复用一块可变 Bitmap 存储。原生实现会检查现有 `allocationByteCount`，并在有密度缩放或其他中间步骤时选择不同分配器。

下面是普通 `BitmapFactory` 整图解码的复用规则。`BitmapRegionDecoder` 保留候选宽高和配置、超出时裁切，是另一套判定，整图的容量规则套不到它身上。

- Android 4.4 / API 19 起，候选 Bitmap 必须可变，且新结果的字节数不大于候选的 `allocationByteCount`；
- API 19 以前还有额外限制：输入需为 JPEG 或 PNG、尺寸相同、`inSampleSize == 1`；
- `Config.HARDWARE` 始终不可作为 `inBitmap`；
- 候选未被回收；
- 解码方法可能因为候选不兼容而抛 `IllegalArgumentException`；
- 无论是否期待复用，都必须使用解码方法的返回值；返回值未必是传入的候选对象。

`ImageDecoder` 可以选择目标尺寸和分配器，但没有把已有 Bitmap 作为解码目标的公开 API。如果图片库从 `BitmapFactory` 切换到 `ImageDecoder`，要重新评估原有 Bitmap 复用池在解码阶段还能省下多少分配。


手工维护池还要证明对象已经不再显示、不会被另一个请求并发使用，并处理色彩格式与容量匹配。大多数应用应优先使用成熟图片库的缓存和复用策略；自定义池应记录命中、拒绝、错误与峰值内存，无需追求一个通用命中率阈值。

### 8. Android 17 的 Bitmap 内存模型

普通软件 Bitmap 的像素存储随平台版本变化，下表只看普通软件 Bitmap，共享内存和硬件 Bitmap 不在其中。

| 平台区间 | 像素数据位置 |
| --- | --- |
| Android 2.3.3 / API 10 及以下 | 原生内存，与 Dalvik 堆中的 Bitmap 对象分离 |
| Android 3.0 / API 11 至 Android 7.1 / API 25 | 与 Bitmap 对象一起计入 Dalvik/ART 托管堆 |
| Android 8.0 / API 26 及以上 | 原生堆 |

普通 Bitmap Java 对象通过 `NativeAllocationRegistry` 关联原生分配，运行时靠这个注册机制感知原生内存压力和释放动作；像素仍在原生堆，原生分配也未必在 Java 引用失效的瞬间释放。

#### 8.1 ashmem 与共享像素

`ashmem` 是 Android 的匿名共享内存机制。解码时指定 `ImageDecoder.ALLOCATOR_SHARED_MEMORY`，走的是 `Bitmap::allocateAshmemBitmap()`。如果手里已有 Bitmap，Android 12 / API 31 起可以调用公开的 `Bitmap.asShared()`，取得适合通过 Parcel 跨进程传递的不可变共享位图。原图已满足条件时，返回的可能就是原对象。`Bitmap.java` 中的 `createAshmemBitmap()` 是隐藏接口，应用不要直接调用。

共享内存改变的是后端存储和跨进程共享方式，解码后的像素总量原样保留，另外还会引入文件描述符、映射和对象生命周期问题。

#### 8.2 HardwareBuffer、dma-buf 与厂商实现

从 Android 12 / API 31 起，可以调用 `Bitmap.getHardwareBuffer()` 取得硬件 Bitmap 的 `HardwareBuffer`。对软件 Bitmap 或已回收的 Bitmap 调用会抛出 `IllegalStateException`。句柄不附带颜色空间，要同时保留 `Bitmap.getColorSpace()`。Bitmap 还在访问缓冲区时修改其内容，行为未定义。由应用负责关闭的 `HardwareBuffer` 包装对象，等其他使用者不再依赖它时再 `close()`，关闭之后这个对象就不再可用。

应用层拿到的是标准化的 AHardwareBuffer/HardwareBuffer 图形缓冲句柄；实际 `gralloc` 分配堆、压缩布局、IOMMU（I/O 内存管理单元）映射与统计归类由设备实现决定。

在 `android17-6.18-2026-06_r6` 内核基线下，图形缓冲跨设备或跨进程共享通常会使用 Linux 的共享缓冲机制 dma-buf，生产者和消费者同步会关联 dma-fence。这套机制证明不了“每个 Hardware Bitmap 都来自相同分配堆、采用相同物理布局”，单凭一个文件描述符（FD）也推断不出 GPU 已完成写入。

#### 8.3 怎样看内存统计

我们用这组命令同时观察进程级 PSS 分类和图形缓冲信息，避免只凭某一个字段定性。

```bash
adb shell dumpsys meminfo your.package.name
adb shell dumpsys gfxinfo your.package.name
adb shell dumpsys SurfaceFlinger
```

`dumpsys meminfo` 中 Native Heap、Graphics、GL 和 Other 的归类依赖 Android 版本、图形内存统计接口 memtrack HAL 与厂商实现。PSS 表示按共享关系折算后的物理内存贡献，与某个 Java 对象的独占字节数含义不同。应用内的 `allocationByteCount`、进程 PSS、原生堆分析器 heapprofd 和图形缓冲统计应互相校验。


### 9. FrameMetrics 与 Perfetto 的分工

`FrameMetrics` 按窗口帧统计耗时，Perfetto 里看到的是线程上的切片，两者覆盖的阶段不同。这一节我们看它们各自能回答什么。

#### 9.1 FrameMetrics 覆盖的阶段

`FrameMetrics` 按窗口帧统计耗时。排查图片首次绘制时，先按设备版本选指标：

| 可用版本 | 指标 | 怎么看 |
| --- | --- | --- |
| API 24 起 | `LAYOUT_MEASURE_DURATION`、`DRAW_DURATION` | 设置图片后，测量、布局或绘制是否变慢 |
| API 24 起 | `SYNC_DURATION`、`COMMAND_ISSUE_DURATION`、`SWAP_BUFFERS_DURATION` | 对照 RenderThread 切片，检查同步、发出绘制命令和交换缓冲区的耗时 |
| API 24 起 | `TOTAL_DURATION` | 从帧开始到渲染并提交给显示子系统的总时长；各阶段可能重叠，不能直接相加 |
| API 31 起 | `GPU_DURATION`、`DEADLINE` | 前者是 GPU 完成该帧所用的时间，后者是系统给应用的帧时间预算，可与 `TOTAL_DURATION` 比较 |

`getMetric()` 返回 `-1` 表示指标不可用，统计时要把这些值单独标出来，别混成零耗时。`TOTAL_DURATION` 覆盖的是帧开始到提交这一段；屏幕实际呈现的时刻它给不出，后台解码耗时单靠它也量不出来。

如果在主线程解码，先看它是否推迟了 VSync 响应，或占用了某个 UI 阶段。解码在后台时，再看 CPU 竞争、内存带宽和内存回收有没有拖慢 UI 线程或 RenderThread。解码已经结束、首次绘制才变慢，还要查软件 Bitmap 的纹理准备。


#### 9.2 Perfetto 中的 Android 17 源码切片

系统跟踪中带有时间区间的事件（`trace`）在 Perfetto 中显示为切片。`ImageDecoder.java` 记录这些资源 trace：

- `ImageDecoder#decodeBitmap`
- `ImageDecoder#decodeDrawable`
- 内层描述 `ID#w=<sourceWidth>;h=<sourceHeight>;dw=<targetWidth>;dh=<targetHeight>;src=<source>`

开启相应跟踪类别后，外层 `ImageDecoder#decodeBitmap` 从创建解码器之前开始，包含读取头信息和执行头信息回调的时间。内层 `ID#…` 在回调之后、计算资源密度缩放之前开始。对资源图片，还要拿返回 Bitmap 的宽高核对最终尺寸。

原生 `ImageDecoder_nDecodeBitmap()` 中的 `Decoding <width>x<height> bitmap` 从分配好可写像素、即将调用 `decoder->decode()` 时开始，直到函数退出才结束。它可能覆盖增益图提取、`PostProcessor` 或硬件 Bitmap 分配与上传。看到这个切片变长，先核对分配器和后处理配置；整段时间里有多少属于编解码器，要扣掉这几步再算。

这段代码给业务自己的获取、解码和交付阶段增加同一个请求标识，便于与系统切片对齐。

```kotlin
inline fun <T> tracedImageStage(
    requestId: String,
    stage: String,
    crossinline block: () -> T,
): T {
    val sectionName = "Image:$stage:$requestId"
    require(sectionName.length <= 127)
    Trace.beginSection(sectionName)
    return try {
        block()
    } finally {
        Trace.endSection()
    }
}
```

`beginSection()` 与 `endSection()` 必须在同一线程成对执行，本例用 `crossinline` 限定同步 block；挂起点、跨线程的请求总时长，留给后面说的异步区间来覆盖。

名称上限是 127 个 UTF-16 code unit，`requestId` 只用短的不透明关联号，不写 URL、令牌或用户数据；`stage` 使用固定枚举值。异步或挂起请求的端到端区间可另用 API 29+ 的 `beginAsyncSection` / `endAsyncSection`，按相同名称与 cookie 配对。各同步切片仍可用关联号串到同一个请求。


做一次可靠的线下分析时，我们同时检查以下几项：

1. 应用自定义请求、获取、解码和交付切片；
2. `ImageDecoder#decodeBitmap` 或 `BitmapFactory` 调用所在的线程；
3. `sched` 调度事件中 UI Thread、RenderThread 与解码线程已可运行但仍在等待 CPU 的时长；
4. Android 12 起，普通窗口在 FrameTimeline 中对应的应用帧和 SurfaceFlinger 帧；
5. RenderThread/GPU 是否在软件 Bitmap 首次出现时增加资源准备成本；
6. heapprofd、Java 托管堆与 `dumpsys meminfo` 中的分配峰值；
7. 冷缓存和热缓存是否混在同一组数据里。

如果需要按图片统计分配量，可以在请求日志中记录实际返回的 Bitmap 配置、宽高和 `getAllocationByteCount()`，按请求标识对齐切片。临时分配的峰值另用内存采样核对。

### 10. 九宫格和瀑布流的调度策略

列表图片管线的目标，是让当前视口在内存可控的前提下及时得到正确尺寸的结果。

设计时我们依次确定：

1. **请求身份**：用 URL、业务版本和访问范围区分原始内容；复用解码结果前，再核对目标尺寸、变换和色彩策略；
2. **目标尺寸**：布局尺寸确定后再请求，避免按原图解码后立即缩小；
3. **任务去重**：获取策略相容时可共享原始数据，输出要求也相同时再共享解码任务；
4. **优先级**：视口内高于预取，滚动方向上的近邻高于远端；
5. **取消与交付校验**：离开视口时取消排队任务，完成后核对条目身份；
6. **有界并发**：同时执行数由设备测量和图片尺寸决定；
7. **内存预算**：同时存活的解码中间结果、内存缓存和待上传 Bitmap 都要计入；
8. **预取验证**：预取命中和浪费都要记录，单看缓存命中率会漏掉浪费。

按 dp（密度无关像素）把图片固定分成“小、中、大”，内存估不准：解码目标最终是像素尺寸，还要受屏幕密度、输出配置、广色域和增益图影响。预算至少用预计 `rowBytes × height`，解码完成后再用实际 `allocationByteCount` 校准。

只凭上一帧耗时调整并发数，容易让队列反复波动。我们还要看刷新率、CPU 压力和图片内存峰值；Android 12 起可对照 FrameTimeline 中应用帧的预期完成时间。可按设备组离线确定安全区间，线上只做缓慢、可回退的调整。


### 11. Glide、Coil 与 Picasso 的版本核查

图片库的默认解码器、Hardware Bitmap 条件、线程配置和缓存策略会随版本改变。Glide 和 Coil 要按项目锁定的版本核对。Picasso 维护方已在 README 中宣布弃用：现有版本仍可使用，仓库可能继续接收内部维护和迁移所需的改动，但不再向 Maven Central 发布新版本。维护方建议新项目选用 Coil 等替代库，已有项目规划迁移，尤其是使用 Compose 的项目。

| 框架 | 官方资料可确认的能力 | 主要核查点 |
| --- | --- | --- |
| Glide 5.0.9（本文基线） | 请求生命周期、内存/磁盘缓存、`BitmapPool`、可配置 Hardware Bitmap | 当前版本是否启用 ImageDecoder；该路径不能使用 `inBitmap` 作为解码目标 |
| Coil 3.5.0 | Interceptor、Mapper、Keyer、Fetcher、Decoder 组件链，内存/磁盘缓存 | 注册了哪个 Decoder、`allowHardware` 与变换是否要求软件像素 |
| Picasso（已弃用） | ImageView 复用处理、请求取消、变换与缓存 | 迁移前确认当前依赖版本、解码器和网络缓存的提供方 |

选择时我们先检查项目已经使用的 UI 技术、现有缓存命中、定制格式、生命周期接入和可观测性。成熟框架能处理大量细节，但服务端格式、设备分组和业务内存预算仍要由应用自己决定。

若性能问题只发生在少数请求，先从框架的请求监听器、事件监听或自定义解码器取得分阶段数据。直接绕开框架自建下载、缓存、解码和取消系统，往往会增加重复请求与生命周期错误。

### 12. Android 17 的 ImageDecoder 新增项

Android 17 / API 37 的公开 API 差异为 `ImageDecoder` 增加了四个默认头信息监听方法：

- `setDefaultThreadListener()` / `getDefaultThreadListener()`
- `setDefaultProcessListener()` / `getDefaultProcessListener()`

在 `imageDecoderDefaultListener` 功能开关启用的源码分支中，调用顺序是：

1. 当前线程设置了线程级监听器时，先调用它，并跳过进程级监听器；
2. 当前线程没有线程级监听器时，调用进程级监听器；
3. 本次 `decodeBitmap()` 或 `decodeDrawable()` 显式传入的监听器始终随后执行。

线程级监听器存在 `ThreadLocal` 中，每个线程各自保存一份值；进程级监听器则由进程内所有线程共享。它们适合由基础设施统一附加保守默认值或观测逻辑，但有两个工程风险：


- 进程级设置会影响同进程内的图片库和其他模块；
- 显式监听器后执行，可以覆盖默认监听器设置的参数。

业务请求若只需要配置自己的尺寸、分配器或颜色空间，继续使用每次调用的显式监听器更清楚。使用默认监听器时，还要明确安装、覆盖和清理时机，避免测试或线程池复用带来隐藏状态。

`setTargetColorSpace()`、`setOnPartialImageListener()` 和四种分配器都早于 API 37，属于 Android 17 之前的既有能力；Android 17 的公开变化以 API 差异中的这四个监听方法为准。

### 13. RenderNode 与首次纹理准备

`RenderNode` 是 HWUI 中可跨帧复用的绘制节点，`DisplayList` 是它录制的绘制命令列表。Hardware Bitmap 进入 View 或 Compose 后，仍是宿主 RenderNode 的 DisplayList 所引用的图片资源。RenderNode 保存的是命令和属性，整块栅格结果不在这里；`translation`、`scale`、`alpha` 等属性可在内容不变时复用已录制命令，图片对象或绘制内容变化仍要重录。

`RecordingCanvas` 会保留所画 Bitmap 的引用，业务缓存移除对象后，仍存活的 View 或 RenderNode 可能还引用着它；自建 RenderNode 结束生命周期时可调用 `discardDisplayList()`，框架 View 的内部节点交给框架管理。

<!-- gracker-diagram: a240-27-rendernode-retention -->
![图片引用与录制命令可能比业务缓存活得更久](../../assets/diagrams/ch22/a240-27-rendernode-retention.png)

图：RenderNode 缓存的是命令和属性，不是自动缓存整张栅格图；框架内部节点交给框架管理。

从 API 24 起，`Bitmap.prepareToDraw()` 可以为尚未上传的软件 Bitmap 提前发起异步上传。要改像素，先改完再调用；上传后又修改，绘制时还要重新上传。Hardware Bitmap 已有图形存储，会跳过这段纹理准备路径；格式转换、AHardwareBuffer 分配、GL/Vulkan 提交和驱动等待仍可能发生在解码返回前或首次使用时。

`prepareToDraw()` 是提前发起准备：`RenderProxy` 没有现成 RenderThread 时会直接返回，有线程时把工作投递给它；GPU context 可用且 Bitmap 非硬件时才执行 pin/unpin 与提交。方法返回时 GPU 可能还没完成，图片也未必已经上屏。参见 [RenderProxy](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/RenderProxy.cpp) 与 [SkiaGpuPipeline](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaGpuPipeline.cpp)。

做对照实验时，我们固定同一图片字节、目标尺寸、色彩空间、缓存冷热和页面，分别采集软件 Bitmap 直接显示、软件 Bitmap 提前 `prepareToDraw()`、Hardware Bitmap 显示，以及三组内存缓存命中。比较从请求开始到目标帧呈现（present）的总等待，并记录解码、上传或准备切片、`DrawFrame`、GPU 完成时刻和 Graphics、dma-buf、PSS。若 Hardware 组首绘更稳定但解码完成更晚，先对照上传和分配切片，检查这部分工作是否前移。端到端是否改善仍要看总等待。


Hardware Bitmap 不会变成 SurfaceFlinger 独立图层，`computeApproximateMemoryUsage()` 也不包含子 RenderNode 和 Bitmap。页面退出后的评审要同时检查图片库仍在使用的资源（active resource）、View、Drawable 和 DisplayList 引用、Graphics/GL/PSS、dma-buf、GPU 内存与 FD 趋势；按“每张图固定一个 FD”或 `width × height × 4` 估算完整代价会漏项。

### 14. 错误恢复与不可信输入

解码器能提供部分结果时，`OnPartialImageListener` 会收到 `DecodeException`。不设监听器或返回 `false`，默认中止解码并抛出异常；返回 `true` 则接受部分结果，尚未解码的行可能为空白。即使基础图看起来完整，也要留意增益图是否丢失，特别是还要编辑和保存图片时。接受部分结果与支持渐进式网络加载是两回事；它也证明不了损坏的输入是安全的。

对不可信图片来源，我们要同时限制：

- 压缩数据来源、协议和下载字节数；
- 头信息中声明的尺寸、帧数和色彩信息；
- 目标解码尺寸与同时解码数量；
- 超时、取消和失败回退；
- 原生编解码器安全更新对应的系统版本。

在 `android-17.0.0_r1` 中，原生解码路径会在分配像素前检查非零的分配上限。配置上限的 Java 接口标有 `@FlaggedApi`，不在 API 36 → 37 的公开新增方法中。所以面向 API 37 的应用拿不到这个公开配置入口，尺寸预检、并发和内存预算仍然放在请求层做。

### 15. 评审清单

遇到图片解码或首次绘制问题时，依次核查：

- 解码是否在工作线程，头信息监听器是否被误解成异步；
- 输出像素尺寸是否接近实际显示尺寸；
- `ImageDecoder` 按比例采样用 `setTargetSampleSize()`，指定输出尺寸用 `setTargetSize()`；如果两个都调用了，最后生效的是哪一个；
- 需要复用已有像素存储时，当前解码路径是否支持 `inBitmap`；
- CPU 读写需求是否与分配器匹配；
- Hardware Bitmap 是否被误写成专用硬件编解码器；
- 文件 Source 是否被想当然地描述成固定内存映射；
- `setCrop()` 是否被误当成区域解码；
- `inBitmap` 候选是否可变、容量足够且不再显示；
- 动画 Drawable 是否仍依赖原始字节数组、`ByteBuffer` 或流；
- FrameMetrics 是否只用于帧影响，解码耗时是否另有 trace 记录；
- 格式性能是否来自同尺寸、同设备、冷热缓存分开的测量；
- 原生堆、共享内存和图形内存是否用多种观测互相校验。

### 解码与绘制小结

Bitmap 解码优化需要控制输出像素、明确存储需求，并把 I/O、编解码器、分配、上传和绘制分别测量。

`ImageDecoder` 提供同一次同步调用中的头信息配置、四种分配器、静态与动画 Drawable 支持；现有 Bitmap 复用和后台调度都要调用方自己解决。`BitmapFactory` 仍是有效且持续维护的 API，尤其适合需要 `inBitmap` 的成熟管线。

Hardware Bitmap 解决的是最终图形存储与绘制准备问题，与硬件解码是两回事。静态图源码显示，CPU 可写像素解码完成后才分配 Hardware Bitmap；这一顺序可以解释“解码变慢但首绘更稳定”“软件 Bitmap 解码快但首次显示多一次资源准备”这类现象。

## 全文小结

排查首图慢时，我们把同一次请求的缓存命中、数据获取、目标尺寸、解码、变换、目标更新和首个可见帧对齐。比如 Glide 的成功监听器很早就返回了，先查目标有没有收到图片，再看哪一帧画了它，以及那一帧何时呈现。换用另一个图片库，也要重新核对缓存键、目标像素、并发、取消和显示生命周期。

Bitmap 侧我们则要区分压缩字节、CPU 可写像素、共享内存、图形缓冲和 RenderNode 引用。最终验收要在发布构建中用相同资源、目标尺寸和缓存状态，同时证明解码、内存峰值、RenderThread/GPU 资源准备与 actual present 都在预算内；“图片库回调成功”离验收结论还差得远。

## 参考资料

- [AOSP Android 17 `Bitmap.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/Bitmap.java)
- [AOSP Android 17 `BitmapFactory.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/BitmapFactory.java)
- [AOSP Android 17 `BitmapRegionDecoder.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/BitmapRegionDecoder.java)
- [AOSP Android 17 `ImageDecoder.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/graphics/java/android/graphics/ImageDecoder.java)
- [AOSP Android 10 `BitmapRegionDecoder.java`](https://android.googlesource.com/platform/frameworks/base/+/android-10.0.0_r1/graphics/java/android/graphics/BitmapRegionDecoder.java)
- [AOSP Android 11 `BitmapRegionDecoder.java`](https://android.googlesource.com/platform/frameworks/base/+/android-11.0.0_r1/graphics/java/android/graphics/BitmapRegionDecoder.java)
- [AOSP Android 12 `BitmapRegionDecoder.java`](https://android.googlesource.com/platform/frameworks/base/+/android-12.0.0_r1/graphics/java/android/graphics/BitmapRegionDecoder.java)
- [AOSP Android 16 `BitmapRegionDecoder.java`](https://android.googlesource.com/platform/frameworks/base/+/android-16.0.0_r1/graphics/java/android/graphics/BitmapRegionDecoder.java)
- [Android `BitmapFactory.Options`](https://developer.android.com/reference/android/graphics/BitmapFactory.Options)
- [Android `BitmapRegionDecoder`](https://developer.android.com/reference/android/graphics/BitmapRegionDecoder)
- [Android `ImageDecoder`](https://developer.android.com/reference/android/graphics/ImageDecoder)
- [Android Bitmap 内存管理](https://developer.android.com/topic/performance/graphics/manage-memory)
- [Android 图片格式与传输尺寸](https://developer.android.com/develop/ui/views/graphics/reduce-image-sizes)
- [Glide 5.0.9 release](https://github.com/bumptech/glide/releases/tag/v5.0.9)
- [Glide 5.0.9 `Engine.java`](https://github.com/bumptech/glide/blob/v5.0.9/library/src/main/java/com/bumptech/glide/load/engine/Engine.java)
- Glide 5.0.9 [`Glide`](https://github.com/bumptech/glide/blob/v5.0.9/library/src/main/java/com/bumptech/glide/Glide.java) 与 [`RequestManagerRetriever`](https://github.com/bumptech/glide/blob/v5.0.9/library/src/main/java/com/bumptech/glide/manager/RequestManagerRetriever.java)：已弃用的重载、宿主查找和应用级回退。
- Glide 5.0.9 [`RequestBuilder`](https://github.com/bumptech/glide/blob/v5.0.9/library/src/main/java/com/bumptech/glide/RequestBuilder.java) 与 [`SingleRequest`](https://github.com/bumptech/glide/blob/v5.0.9/library/src/main/java/com/bumptech/glide/request/SingleRequest.java)：等价请求复用、成功监听器和目标交付顺序。
- [Glide 5.0.7 release](https://github.com/bumptech/glide/releases/tag/v5.0.7)
- [Glide 5.0.7 `Engine.java`](https://github.com/bumptech/glide/blob/v5.0.7/library/src/main/java/com/bumptech/glide/load/engine/Engine.java)
- [Glide cache 文档](https://bumptech.github.io/glide/doc/caching.html)
- [Glide resource reuse 文档](https://bumptech.github.io/glide/doc/resourcereuse.html)
- [Glide Compose integration 状态](https://bumptech.github.io/glide/int/compose.html)
- [Coil 3.5.0 changelog](https://coil-kt.github.io/coil/changelog/)
- [Coil 3.5.0 release](https://github.com/coil-kt/coil/releases/tag/3.5.0)
- Coil 3.5.0 [`ImageLoader.Builder`](https://github.com/coil-kt/coil/blob/3.5.0/coil-core/src/commonMain/kotlin/coil3/ImageLoader.kt) 与 [`DiskCache`](https://github.com/coil-kt/coil/blob/3.5.0/coil-core/src/commonMain/kotlin/coil3/disk/DiskCache.kt)：默认共享实例和目录使用限制。
- Coil 3.5.0 [`MemoryCacheService`](https://github.com/coil-kt/coil/blob/3.5.0/coil-core/src/commonMain/kotlin/coil3/memory/MemoryCacheService.kt)、[`NetworkFetcher`](https://github.com/coil-kt/coil/blob/3.5.0/coil-network-core/src/commonMain/kotlin/coil3/network/NetworkFetcher.kt) 和 [`DefaultCacheStrategy`](https://github.com/coil-kt/coil/blob/3.5.0/coil-network-core/src/commonMain/kotlin/coil3/network/internal/DefaultCacheStrategy.kt)：缓存键和默认读写规则。
- [Coil 3.5.0 `CacheStrategy.kt`](https://github.com/coil-kt/coil/blob/3.5.0/coil-network-core/src/commonMain/kotlin/coil3/network/CacheStrategy.kt)
- [Coil 3.5.0 `CacheControlCacheStrategy.kt`](https://github.com/coil-kt/coil/blob/3.5.0/coil-network-cache-control/src/commonMain/kotlin/coil3/network/cachecontrol/CacheControlCacheStrategy.kt)
- [Coil Compose 文档](https://coil-kt.github.io/coil/compose/)
- [Coil ImageLoader 文档](https://coil-kt.github.io/coil/image_loaders/)
- [Coil network 文档](https://coil-kt.github.io/coil/network/)
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [FrameMetrics 指标及可用版本](https://developer.android.com/reference/android/view/FrameMetrics) 与 [AOSP `TraceUtils.h`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/TraceUtils.h)：窗口帧统计与原生切片的作用域。
- [Android 图片格式支持表](https://developer.android.com/media/platform/supported-formats)、[Bitmap API](https://developer.android.com/reference/android/graphics/Bitmap) 与 [ComponentCallbacks2](https://developer.android.com/reference/android/content/ComponentCallbacks2)：位深、共享内存、硬件缓冲区和内存回调的版本范围。
- Android 17 [`Bitmap.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/hwui/Bitmap.cpp)、[`SkAndroidCodec.cpp`](https://android.googlesource.com/platform/external/skia/+/refs/tags/android-17.0.0_r1/src/codec/SkAndroidCodec.cpp) 与 [`SkSampledCodec.cpp`](https://android.googlesource.com/platform/external/skia/+/refs/tags/android-17.0.0_r1/src/codec/SkSampledCodec.cpp)：硬件像素存储计量和采样尺寸计算。
- [Android 17 kernel common `android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/)

- [`ImageDecoder.java`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/ImageDecoder.java)：同步调用、默认监听器、动画、trace 与参数校验。
- [`ImageDecoder.cpp`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/jni/ImageDecoder.cpp)：Source 适配、像素解码、ashmem、PostProcessor 与 Hardware Bitmap 创建。
- [`BitmapFactory.java`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/BitmapFactory.java) 与 [`BitmapFactory.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/jni/BitmapFactory.cpp)：采样、复用、缩放和硬件上传。
- [`Bitmap.java`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/Bitmap.java)：NativeAllocationRegistry、ashmem、HardwareBuffer 与 CPU 访问限制。
- [`Gainmap.java`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/Gainmap.java)：增益图内容 Bitmap、显示参数与引用关系。
- [`BitmapRegionDecoder.java`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/BitmapRegionDecoder.java)：Android 17 区域解码支持格式。
- [`RenderNode.java`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/RenderNode.java)：DisplayList 生命周期与近似内存统计口径。
- [`FrameMetrics.java`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/FrameMetrics.java)：窗口帧公开时长字段。
- [ImageDecoder API](https://developer.android.com/reference/android/graphics/ImageDecoder) 与 [API 36 → 37 diff](https://developer.android.com/sdk/api_diff/37/changes/android.graphics.ImageDecoder)：公开契约和 Android 17 新增监听器。
- [BitmapFactory.Options API](https://developer.android.com/reference/android/graphics/BitmapFactory.Options)：`inBitmap` 与 `inSampleSize` 约束。
- [Android 早期 Bitmap 内存管理文档](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-7.1.0_r1/docs/html/training/displaying-bitmaps/manage-memory.jd)与 [Android Bitmap 内存管理](https://developer.android.com/topic/performance/graphics/manage-memory)：普通软件位图的像素存储历史和 API 26 起的原生堆分配。
- [BitmapRegionDecoder API](https://developer.android.com/reference/android/graphics/BitmapRegionDecoder)：当前区域解码格式与入口。
- [Glide BitmapPool 配置](https://bumptech.github.io/glide/doc/configuration.html)、[Coil 图片处理组件](https://coil-kt.github.io/coil/image_pipeline/)、[Picasso 官方站点](https://square.github.io/picasso/)与 [Picasso 弃用及迁移说明](https://github.com/square/picasso/blob/e94d6116e3fff99b3932103e0ab22ff5b44a1273/README.md)。
- [Android common kernel（`android17-6.18-2026-06_r6`）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/)：内核基线及 dma-buf/dma-fence 语义来源。
