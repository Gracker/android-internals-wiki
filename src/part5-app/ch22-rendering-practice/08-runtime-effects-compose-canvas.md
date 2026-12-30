---
title: Runtime 图形效果与 Compose Canvas
chapter: '22.8'
section: '22.8'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2026-12-30'
last_verified_against: AOSP android-17.0.0_r1 + Compose UI 1.12.0 + Macrobenchmark 1.5.0 + Android Developers + Perfetto
last_idle_audit_at: '2026-12-30T22:46:51+08:00'
confidence: high
tags:
  - rendereffect
  - runtimeshader
  - agsl
  - hwui
  - gpu
  - compose
  - canvas
  - custom-drawing
related_chapters:
- '2.4'
- '2.7'
- '13.1'
- '22.7'
- '2.1'
- '2.3'
- '22.3'
- '22.4'
sources:
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/graphics/java/android/graphics/RenderEffect.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/graphics/java/android/graphics/RuntimeShader.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/graphics/java/android/graphics/RuntimeColorFilter.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/graphics/java/android/graphics/RuntimeXfermode.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/view/View.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/graphics/java/android/graphics/RenderNode.java
- type: official
  path: https://developer.android.com/reference/android/graphics/RenderEffect
- type: official
  path: https://developer.android.com/reference/android/graphics/RuntimeShader
- type: official
  path: https://developer.android.com/reference/android/graphics/RuntimeColorFilter
- type: official
  path: https://developer.android.com/reference/android/graphics/RuntimeXfermode
- type: official
  path: https://developer.android.com/develop/ui/views/graphics/agsl/using-agsl
- type: official
  path: https://developer.android.com/develop/ui/compose/graphics/draw/modifiers
- type: official
  path: https://source.android.com/docs/compatibility/16/android-16-cdd
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar
  note: FrameTimingQuery.kt 的帧结束时间与 Metric.kt 的单位换算
- type: official
  path: https://developer.android.com/reference/android/os/health/SystemHealthManager
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/os/Debug.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/libs/hwui/jni/Shader.cpp
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/libs/hwui/jni/RenderEffect.cpp
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/libs/hwui/RenderProperties.h
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/libs/hwui/SkiaCanvas.cpp
- type: aosp
  path: AOSP android-17.0.0_r1 external/skia/include/core/SkCanvas.h
- type: official
  path: https://gpuinspector.dev
- type: official
  path: https://developer.android.com/agi/frame-trace/frame-profiler
- type: official
  path: https://developer.android.com/android-performance-analyzer
- type: research
  path: AutoResearchClaw调研报告/2026-05-01-rendereffect-gpu-rendering-pipeline-analysis.md
- type: clippings
  path: Clippings/Android 性能优化 - Android 性能优化总结.md
- type: clippings
  path: Clippings/Android 性能优化 - 原理：掌握 App 运行时的内存模型.md
- type: clippings
  path: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md
- type: clippings
  path: Clippings/Android 性能优化 - 资源文件的体积优化实战.md
- type: official
  path: https://developer.android.com/develop/ui/compose/graphics/draw/overview
  note: Compose Canvas、DrawScope、坐标与 drawIntoCanvas 官方文档
- type: official
  path: https://developer.android.com/develop/ui/compose/graphics/draw/modifiers
  note: drawBehind、drawWithContent、drawWithCache、graphicsLayer 与 CompositingStrategy 边界
- type: official
  path: https://developer.android.com/develop/ui/compose/phases
  note: Compose 阶段与状态读取后的重启范围
- type: official
  path: https://developer.android.com/develop/ui/compose/graphics/draw/brush
  note: RuntimeShader / ShaderBrush 与 API 33 可用性
- type: source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/Canvas.kt
  note: Compose UI 1.12.0 Canvas = Spacer + drawBehind 源码锚点
- type: source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/drawscope/CanvasDrawScope.kt
  note: Compose UI 1.12.0 DrawScope Paint 复用源码锚点
- type: source
  path: https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayerV29.android.kt
  note: Compose UI 1.12.0 Android graphicsLayer / RenderNode / compositing 源码锚点
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/LayerOutsets
  note: Compose UI 1.12.0 图形层可视边界扩展
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/GraphicsLayerScope
  note: outsets 与 renderEffect 各自的适用条件
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui/maven-metadata.xml
  note: Compose UI 稳定版与预览版核对
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
  note: Android 17 HWUI RenderThread draw frame 源码锚点
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp
  note: Android 17 HWUI CanvasContext 源码锚点
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp
  note: Android 17 tag 中 HWUI Skia OpenGL pipeline 源码锚点
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp
  note: Android 17 tag 中 HWUI Skia Vulkan pipeline 源码锚点
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/overview
  note: Baseline Profile / ART AOT 覆盖范围边界
consolidated_from:
- src/part5-app/ch22-rendering-practice/19-runtimecolorfilter-runtimexfermode-performance.md
- src/part5-app/ch22-rendering-practice/09-runtime-graphics-effects.md
- src/part5-app/ch22-rendering-practice/28-compose-canvas-custom-drawing.md
last_consolidated_at: '2026-08-24'
---

# Runtime 图形效果与 Compose Canvas

在硬件加速窗口里，给 View 或 RenderNode 设置 `RenderEffect`，HWUI 就能对节点的绘制结果做模糊、颜色过滤、混合或偏移。Android 13（API 33）又加入了基于 Android Graphics Shading Language（AGSL，Android 图形着色语言）的自定义效果。如果内容要先画入离屏缓冲区，再作为纹理读取，就要考虑 RenderThread 的提交工作、GPU 的逐像素计算、纹理读写带宽和图形内存。图层能否复用，会影响每帧要做多少工作。

应用侧要回答三个问题：哪些效果值得实时做，什么时候降级，以及怎样用性能 trace（按时间记录系统事件的轨迹）和 GPU 工具验证。标准 View 或 Compose 内容都沿同一条显示路径前进：UI 线程 → RenderThread → BLAST / BufferQueue（把图形缓冲区交给系统） → SurfaceFlinger（系统合成服务） → HWC（Hardware Composer，硬件合成器） / RenderEngine（硬件合成器或系统 GPU 合成器） → present（送往显示设备）。`RenderEffect` 改变的是 HWUI 的绘制工作，显示路径本身原样保留；我们排查时仍沿这条路径逐段看。RenderNode 与 Hardware Layer（硬件图层）见 2.4，完整渲染管线见 13.1，GPU 瓶颈分类见 2.7。

> 源码（android-17.0.0_r1）基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`；Compose UI 1.12.0，源码快照 `963bf914f78b389bdddef0da7f36bee19d897274`。

在 Compose Canvas 里，可以把 `RuntimeShader` 包装成 `ShaderBrush` 直接绘制，也可以通过 `RenderEffect` 处理整个节点的绘制结果。两种用法都要看 shader（着色器）的编译、采样和像素覆盖范围，但更新参数的方式不同。排查 Compose 自定义绘制时，还要看哪些状态变化让绘制回调重跑，哪些对象可以复用。

## RenderEffect、RuntimeShader 与离屏成本

### RenderEffect 的适用场景

要用对 `RenderEffect`，我们先回到 AOSP 给它的定义：一个中间渲染步骤，从 Android 12（API 31）开始提供。它可以配置到 `RenderNode`，也可以通过 `View.setRenderEffect()` 配置到 View 背后的 RenderNode；`View.setRenderEffect()` 调用 `mRenderNode.setRenderEffect()`，属性确有变化时 View 会请求重新绘制。以模糊为例，`RenderNode.setRenderEffect()` 的注释说明内容会先绘制到独立图层，再对该图层做模糊。这里的独立图层就是离屏图层：像素先写入一块暂不直接显示的缓冲区，处理完成后再合成到目标画面。

<!-- gracker-diagram: a239-01-effect-offscreen -->
![RenderEffect 改变窗口内的图像处理工作](../../assets/diagrams/ch22/a239-01-effect-offscreen.png)

图：效果增加的是应用 HWUI 图像处理，不会提供读取任意背后窗口的权限。

适合用 `RenderEffect` 的场景有三个共同点：效果区域可控、内容变化频率不高、视觉收益足以覆盖 GPU 成本。

| 场景 | 可用 API | 适合程度 | 判断依据 |
|---|---|---|---|
| 局部卡片自身内容模糊、头像遮罩 | `createBlurEffect()` / `createColorFilterEffect()` | 高 | 作用区域小，帧内内容变化少，可以接受离屏处理 |
| 浮动 Window 的跨窗口毛玻璃 | `Window.setBackgroundBlurRadius()` | 取决于设备 | 窗口需设为半透明且浮动，背景不能遮住模糊区域；系统可能在运行中关闭跨窗口模糊 |
| 同一 Window 内的毛玻璃背板 | 明确提供背景图层或快照，再对该内容使用 `RenderEffect` | 中 | 未指定输入效果时，模糊的是目标 RenderNode 的内容，不会自动读取背后的兄弟 View |
| 列表项（item）每帧动态模糊 | `createBlurEffect()` | 低 | 列表项数量多、区域反复进入和离开，离屏纹理占用与采样量会增加 |
| 颜色统一处理、灰度、着色（tint） | `createColorFilterEffect()` | 中到高 | 简单颜色处理通常比模糊轻，但仍需在目标机型上验证 |
| 自定义像素效果 | `RuntimeShader` + `createRuntimeShaderEffect()` | 中 | Android 13+，适合小范围、可降级、可缓存的动态效果 |

需要处理 View 的当前画面时，`RenderEffect` 可以直接留在 HWUI 管线中，不必先把内容读回 Bitmap 再由 CPU 逐像素修改，代价是每次内容变化仍可能让 GPU 重新处理这块区域。静态背景、固定遮罩、品牌氛围图优先预生成或缓存；手势跟随、转场、局部反馈这类短时动态效果再考虑 `RenderEffect`。

给空白背板 View 设置模糊，为什么看不到后面的列表？三参数的 `createBlurEffect()` 取的是背板自身的内容。要模糊一张已有的背景快照，可以用 `createBitmapEffect()` 把它作为输入，传给四参数的 `createBlurEffect()`。

跨窗口模糊则由系统处理。Android 12 起，`Window.setBackgroundBlurRadius()` 可以模糊窗口范围内的后方画面，前提是窗口同时设置 `windowIsTranslucent` 和 `windowIsFloating`。跨窗口模糊可能因 GPU 能力而不可用，也可能因省电模式、视频直通（multimedia tunneling，编解码器与显示路径直接协作的播放模式）或系统配置而临时关闭，所以我们用 `WindowManager.addCrossWindowBlurEnabledListener()` 监听变化，关闭时提高背景不透明度，窗口分离时移除监听。不要通过反射调用 `setBackdropRenderEffect()` 一类隐藏接口。

版本封装只需记一条：API 31 之前直接返回，连 `View.setRenderEffect()` 都不调用，因为 Android 11 及以下没有这个方法。

```kotlin
fun View.applyBlurEffectIfSupported(
    enabled: Boolean,
    radiusPx: Float,
) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return

    if (!enabled || !radiusPx.isFinite() || radiusPx <= 0f) {
        setRenderEffect(null)
        return
    }

    setRenderEffect(
        RenderEffect.createBlurEffect(
            radiusPx,
            radiusPx,
            Shader.TileMode.CLAMP,
        ),
    )
}
```

这段代码的行为很直接：API 31 以下直接返回，API 31+ 才允许清空或设置效果；禁用、非有限或非正半径统一清空效果。动画性能里的 RenderEffect 降级封装详见 22.7 节。

### HWUI 管线中的成本来源

`RenderEffect` 的成本不只来自 API 调用本身。我们拿模糊这类效果，看 AOSP 注释给出的运行路径：先把目标 RenderNode 的内容绘制到独立图层，再处理该图层——中间纹理和对应的读写开销就来自这里。

一块 1080 × 2400、RGBA_8888 格式的全屏中间纹理，未压缩的逻辑像素量是 9.9 MiB，按十进制计量约 10.4 MB。实际占用还受行跨度（stride，每行实际分配的字节数）、内存对齐、分块渲染缓冲区（tile buffer）、驱动复用池、压缩和实际格式影响；所以这个数字只用来估量级，进程图形内存的实际占用要按这些因素另行核算。

分析时别只看 Java 堆。Android 17 的 `dumpsys meminfo` 里，`Graphics` 汇总已经包含 `GL mtrack`、`EGL mtrack` 两项的私有内存部分，所以别把它们再相加，共享图形内存要另外算。驱动上报的 mtrack（图形内存记账）数据可能有偏差，如果 trace 里有 GPU memory（GPU 内存）轨道，可以对照开关效果前后的变化。

成本主要有四类：

- **离屏层分配**：效果区域越大，中间纹理越大。全屏模糊、沉浸式背景模糊、多个浮层叠加，都会增加 GPU 内存和带宽压力。
- **额外绘制与采样**：内容先画到中间层，再作为纹理读取并写回目标帧。模糊半径越大，单个输出像素周围要读取的输入像素范围越大。
- **失效与重绘**：`setRenderEffect()` 变更会触发 View 属性失效；内容本身频繁 `invalidate()` 时，效果输入也会跟着更新。动画中同时改变内容和效果参数，最容易把成本放进每一帧。
- **链式效果叠加**：`createChainEffect(outer, inner)` 表示 `outer(inner(source))`。每个子效果都会增加处理工作；至于会不会引入独立的中间纹理，由 HWUI / Skia 的具体实现决定。是否变慢、慢在哪一层，要靠逐项开关和 trace 判断。

这些代价和 2.4 节的 Hardware Layer 很像，但用途不同。Hardware Layer 把相对稳定的绘制结果缓存为 GPU 图层，供后续帧复用；`RenderEffect` 处理已经画好的像素。两者都可能使用离屏缓冲区，收益取决于作用区域、复用次数和内容变化频率。

### RuntimeShader 与 AGSL 的实践

`RuntimeShader` 从 Android 13（API 33）开始提供，它让我们把 AGSL 写进 Canvas 或 RenderNode 的绘制过程：在管线的某个位置逐像素计算颜色，顶点处理、光栅化等更前面的阶段仍由完整 GPU 管线自己负责。动手写之前先记住三件事：

- uniform（着色器参数）是一次绘制中对所有像素保持一致、可由应用更新的参数；
- `shader` 类型的 uniform 能通过 `eval(coord)` 求出指定坐标的输入颜色；
- AGSL 的 `coord` 使用 Canvas 的局部像素坐标，原点在左上角，不是 0—1 的归一化纹理坐标。

`RenderEffect.createRuntimeShaderEffect(shader, uniformShaderName)` 负责最后一步绑定：把目标 RenderNode 的内容接到这个 `shader` uniform 上。

<!-- gracker-diagram: a239-06-agsl-input-binding -->
![AGSL 使用局部像素坐标读取内容](../../assets/diagrams/ch22/a239-06-agsl-input-binding.png)

图：坐标不是默认归一化纹理坐标，input.eval 的实际成本也取决于输入 shader。

AGSL 适合做系统模糊 API 覆盖不到的小范围像素处理，例如水波、局部遮罩、扫描线、渐变扰动。复杂图像算法若每帧覆盖大面积 UI，GPU 很容易超出帧预算。每次 `input.eval(coord)` 都会计算一次输入：输入是 BitmapShader 时通常涉及纹理采样，输入是渐变或另一个 RuntimeShader 时则执行相应着色器；多点采样、循环采样和多个输入叠加，都会继续增加每个像素的工作量。

下面的写法复用编译后的 `RuntimeShader`，每次更新 uniform 后重新创建并安装 `RenderEffect`。两者的生命周期不同：JNI 层把 shader builder 交给 Skia 图像滤镜，滤镜保存 builder 副本，uniform 数据写入时采用复制后写入；已经创建的旧效果不会自动获得后续 uniform。这个动态路径仍有每次效果创建的分配成本，固定不变的效果才适合直接复用。

```kotlin
@RequiresApi(Build.VERSION_CODES.TIRAMISU)
class HighlightEffect {
    private val shader = RuntimeShader(
        """
        uniform shader content;
        uniform float2 size;
        uniform float progress;

        half4 main(float2 coord) {
            half4 src = content.eval(coord);
            float x = coord.x / max(size.x, 1.0);
            float band = smoothstep(progress - 0.08, progress, x)
                       - smoothstep(progress, progress + 0.08, x);
            half highlight = half(band * 0.12);
            return half4(mix(src.rgb, half3(src.a), highlight), src.a);
        }
        """.trimIndent(),
    )

    fun applyTo(view: View, progress: Float) {
        require(progress.isFinite())
        shader.setFloatUniform("size", view.width.toFloat(), view.height.toFloat())
        shader.setFloatUniform("progress", progress.coerceIn(0f, 1f))
        // 更新参数后创建新的效果快照，setRenderEffect 会使属性失效
        view.setRenderEffect(
            RenderEffect.createRuntimeShaderEffect(shader, "content"),
        )
    }

    fun clear(view: View) {
        view.setRenderEffect(null)
    }
}
```

这段示例每个输出像素只调用一次 `content.eval()`，动态参数也只有 `size` 和 `progress`。AGSL 的 `float2` 是两个 `float` 组成的向量，`half4` 是四个半精度分量，常用来表示 RGBA。`View.setRenderEffect()` 在效果属性变化时请求重绘；本例安装新建效果，既更新参数快照也触发属性失效。只修改 shader uniform 后再对旧效果调用 `invalidate()`，旧效果里的参数副本还是原样。示例由 UI 线程操作，一个 `HighlightEffect` 实例只服务一个 View。参见 [Android JNI](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/jni/RenderEffect.cpp)、[Skia 滤镜副本](https://android.googlesource.com/platform/external/skia/+/android-17.0.0_r1/src/effects/imagefilters/SkRuntimeImageFilter.cpp) 与 [uniform 复制后写入](https://android.googlesource.com/platform/external/skia/+/android-17.0.0_r1/include/effects/SkRuntimeEffect.h)。

<!-- gracker-diagram: a239-07-uniform-effect-copy -->
![RuntimeShader 更新与 RenderEffect 快照是两层状态](../../assets/diagrams/ch22/a239-07-uniform-effect-copy.png)

图：仅修改 RuntimeShader 后重画旧 RenderEffect 不会替换其参数副本；动态效果要重新创建并设置。

这个高光示例保持输入 alpha，把 RGB 向 `half3(src.a)` 插值，适用于普通 SDR 高光，并保持透明边缘的预乘关系。AGSL 要求 `main()` 返回预乘 alpha 颜色，也就是透明度为 A 时，RGB 要先乘 A；直接给透明像素加非零 RGB 会破坏该关系。广色域或 HDR 的高光色与亮度应按目标颜色空间另外设计。

工程中还要补三个保护：

- API 33 以下使用静态效果或不加效果；
- 页面不可见时清空效果；
- 低端机或省电模式下关闭动态着色器。

`RuntimeShader(shaderSource)` 构造时会编译 AGSL，源码不合法，或后续设置的 uniform 名称、类型、分量数量不匹配时，会抛出 `IllegalArgumentException`。构造期解析/编译 AGSL 与驱动在首次绘制准备 GPU 程序不是同一个阶段，首次使用仍应单独测量。不要在动画回调或 Composable 的频繁执行路径里构造它，也不要在页面加载时创建所有着色器。按场景懒创建、按效果实例复用，并在扩大用户范围前用目标设备检查编译失败与驱动差异。如果要提前初始化，只创建首屏短时间内会用到的效果，避免延长启动时间。

`RuntimeShader` 默认在目标缓冲区的颜色空间中计算。直接把它用作 `Paint` 的 shader 时，Android 17（API 37）新增的 `setWorkingColorSpace()` 允许先在指定的 RGB 颜色空间中计算，再转换到目标颜色空间，适合在线性空间做光照。传 `null` 恢复默认行为，传入非 RGB 颜色空间会抛出 `IllegalArgumentException`。颜色 uniform 应声明为 `layout(color)`，并通过 `setColorUniform()` 赋值。

用 `createRuntimeShaderEffect()` 时要注意：在 `android-17.0.0_r1` 中，直接绘制走 `RuntimeShader.createNativeInstance()`，会把工作颜色空间传给 [Shader.cpp](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/jni/Shader.cpp)；创建图像滤镜只传递 shader builder 和输入名称，所以 `setWorkingColorSpace()` 会不会也改变这个滤镜的工作颜色空间，还要另外核实。

### 常见 UI 效果的选型

判断 `RenderEffect` 是否合适，我们可以同时看内容变化频率和作用面积：变化越频繁、面积越大，实时处理越容易超出帧预算。

| UI 效果 | 推荐方案 | 不推荐方案 | 验证指标 |
|---|---|---|---|
| 浮动弹窗背后的毛玻璃 | 设备支持时使用 Window background blur（窗口背景模糊）；不支持时提高背景不透明度 | 在空白背板 View 上设置 `RenderEffect` 并期待它读取后方窗口 | FrameTimeline 卡顿类型、跨窗口模糊开关、图形内存 |
| 同一窗口局部背景模糊 | 把明确的背景图层或快照限制在背板区域，再应用 `RenderEffect` | 对整页根 View 做全屏模糊 | `frameOverrunMs`、RenderThread `DrawFrame`、图形内存 |
| 首页大背景氛围图 | 预模糊 Bitmap / WebP / 远端下发素材 | 每次进入页面实时生成大半径模糊 | 首帧耗时、纹理上传、图形内存 |
| 列表项圆角 + 阴影 + 蒙版 | 尽量用图片解码裁剪、Outline、静态阴影资源；只对焦点列表项使用动态效果 | 每个列表项同时启用模糊、蒙版、透明度和 RuntimeShader | 滑动帧耗时 P90 / P99（90 / 99 分位数）、GPU 忙碌率、过度绘制次数 |
| 转场中的背景淡化 | 透明度、缩放或颜色滤镜优先；必要时短时间使用局部模糊 | 转场全程改变模糊半径并覆盖全屏 | 转场期间的 actual timeline、GPU completion（GPU 完成时间） |
| 品牌动效或扫描光 | 缩小 AGSL 覆盖范围、减少采样。直接用 `ShaderBrush` 时更新 uniform 并重绘；用 `createRuntimeShaderEffect()` 时还要重建并设置效果 | 多层 RuntimeShader 链式叠加 | 设备可用的片元着色、纹理采样计数器 |

列表场景需要单独保守处理。RecyclerView 会把同一个列表项 View 绑定到不同数据，离屏层的输入也随之变化。单个列表项的效果耗时不多，几十个列表项在滑动中轮流进入可视区时，离屏纹理占用、采样量和过度绘制仍会一起增加。列表中可以只给当前有交互焦点的列表项保留动态效果，其余列表项使用静态资源。

### Perfetto 与 GPU 工具观测

加上 `RenderEffect` 后，UI Thread（应用主线程）用时变化不大，画面却开始卡顿，怎么判断时间花在了哪里？Android 12 起，可以在 Perfetto 的 FrameTimeline 里对照同一帧的两条时间线。对标准应用窗口，expected slice 是系统留给应用绘制这一帧的时间段。actual slice 从 `Choreographer#doFrame` 实际开始算起。它什么时候结束，要看 GPU 完成绘制和应用向 SurfaceFlinger 提交这一帧，哪件事发生得更晚。

比如，`queueBuffer()` 成功返回时 GPU 还在画，应用的 actual slice 就可能继续延伸。即使应用按时完成，缓冲区积压（`BufferStuffing`）也可能导致送显延迟。所以我们选中应用的 SurfaceFrame 后，先看 `On time finish`，再沿关联线找到 SurfaceFlinger 的 DisplayFrame，核对 `Present Type` 和 `Jank Type`。同一个帧标识对应多个 Surface 时，用 `Layer Name` 区分。Perfetto 文档注明这套分析不支持 `SurfaceView`，不要用宿主窗口的帧代替独立 Surface 的帧。

我们按下面的顺序排查：

1. **找出超期帧**：API 31 起，我们可以用 Macrobenchmark（针对完整应用场景的 Jetpack 基准测试）的 `frameOverrunMs` 筛选正值，再回到 trace 核对同一帧。也可以比较 `FrameMetrics.TOTAL_DURATION` 和 `FrameMetrics.DEADLINE`：两者都是以纳秒计的时长，后者是系统给应用的预算，和送显时间戳是两种量，要分开看。平均帧耗时容易掩盖偶发慢帧。
2. **UI Thread 与 RenderThread**：UI Thread 用时不多而 RenderThread `DrawFrame` 耗时增加，原因可能是绘制、纹理上传、GPU 提交或等待 GPU；UI Thread 自身耗时很长，则检查布局、绘制命令记录和主线程任务。
3. **GPU 轨道与计数器**：先枚举设备的 Perfetto producer（写入 trace 数据的组件）提供的计数器名称和 ID。若有 `gpu_busy` 或类似利用率计数器，再放进对照。以 Android 16 CDD 7.1.4.6 的手持设备条款为例，设备通过 `graphics.gpu.profiler.support` 声明支持 GPU 性能分析后，输出必须符合 Perfetto 的 GPU counters 和 RenderStages 格式。条款没有统一要求名为 `gpu_busy` 的计数器。采样方式和精度也可能因设备而异，缺项时再查厂商工具能否提供片元着色、纹理采样或内存带宽数据。
4. **开关对照**：在同一设备、页面和操作脚本下，分别测量“无效果 / 小半径 / 大半径 / 静态预渲染”，排除网络、数据加载和动画时序的影响。

普通 View 或 Compose 页面可以用 Android Studio Profiler 和 Perfetto 排查。Android 官方推荐用 Android Performance Analyzer（APA）分析游戏；[APA 的适用范围](https://developer.android.com/android-performance-analyzer/quickstart)是游戏和基于 Vulkan 的图形负载。APA System Profiler 要求设备运行 Android 12 或更高版本，并通过工具的设备验证。

用 Android GPU Inspector（AGI）时，我们先确认捕获路径。Frame Profiler 可以直接捕获 Vulkan；捕获 OpenGL ES 时要选 OpenGL on ANGLE，由 ANGLE 把 GLES 调用转换到 Vulkan，这样得到的结果和原厂 GLES 驱动下的无扰动测量是两回事。如果应用使用了 AGI 不支持的扩展，回放 trace 还可能出错或崩溃。System Profiler 能显示哪些计数器和 GPU 时间片也取决于设备。换工具做对照时，我们尽量保持 Perfetto 采集配置和操作脚本一致。

### 优化清单

上线前我们把 RenderEffect 作为可降级的 GPU 功能处理，不要把它当普通 View 属性。

- **限制区域**：优先给最小子 View 设置效果，不要把根 View、整页容器、RecyclerView 作为默认作用对象。
- **限制半径**：把模糊半径做成配置项，按设备档位和运行时超期值分级。可变刷新率设备不使用固定 16 ms 或 8.33 ms 阈值，API 31+ 直接看该帧的 deadline。
- **限制时长**：转场结束后调用 `setRenderEffect(null)`；页面不可见、应用进入后台、列表项离开可视区时移除效果。若业务对象还持有 `RenderEffect`，清空 View 属性并不会自动释放该对象。
- **减少输入变化**：内容每帧变化时，优先分为两层：静态背景层做效果，动态内容层直接绘制。
- **避免链式叠加**：模糊、颜色滤镜、RuntimeShader、透明度和裁剪同时使用时，每增加一种效果都要重新跑一轮 trace 对照。
- **缓存静态结果**：大背景、固定蒙版、品牌氛围图优先用预渲染资源；图片压缩、格式选择和使用频率要分别考虑。
- **建立降级开关**：Android 16（API 36）起，支持的设备上可以调用 `SystemHealthManager.getGpuHeadroom(GpuHeadroomParams)`，使用默认参数时传 `null`。返回值估算的是 GPU 的整体余量，逐帧利用率要靠别的指标。有效值为 0—100，0 表示没有余量，`Float.NaN` 表示暂时拿不到结果。参数有效时，每次调用至少有一次同步 Binder 事务（要等另一个进程返回），耗时可能超过 1 ms，首次调用或更换参数后还可能更慢。所以我们按 `getGpuHeadroomMinIntervalMillis()` 返回的最小间隔轮询，UI Thread、RenderThread 或逐帧回调里都不要查询或等待结果，过密还可能读到缓存值。设备不支持时处理 `UnsupportedOperationException`，参数无效时处理 `IllegalArgumentException`。旧版本或不支持该能力的设备，继续按设备档位、温控、帧超期分布和远程配置降级。
- **写清版本要求**：`RenderEffect` 需要 API 31+，`RuntimeShader` / `createRuntimeShaderEffect()` 需要 API 33+。版本判断要包住所有调用点，包括清空效果。

### RuntimeColorFilter 与 RuntimeXfermode：区分节点效果和绘制命令

`RenderEffect` 作用于 RenderNode 或图层的最终结果；API 36 的 `RuntimeColorFilter` 与 `RuntimeXfermode` 则装到 `Paint` 上，影响使用该 Paint 发出的具体绘制命令。`Paint.setColorFilter()` 安装前者，`Paint.setXfermode()` 安装后者。三者都能使用 AGSL，但作用位置不同：`RenderEffect` 处理整棵已绘制内容，`RuntimeColorFilter` 改写当前绘制命令产生的新颜色（source color），`RuntimeXfermode` 决定新颜色与目标中已有颜色（destination）怎样合成。

`RuntimeColorFilter` 的 AGSL 入口接收一个 sRGB 输入色，输出也按 sRGB 解释。`RuntimeXfermode` 的 `main(src, dst)` 同时接收 source 与 destination，输入和输出同样按 sRGB 解释。destination 是当前 Canvas 渲染目标里已有的像素。直接在父 Canvas 上混合，命令覆盖的区域内可能已经有父组件画好的内容。要隔离这些像素，用 `saveLayer()` 新建绘制目标；要限制混合的矩形范围，显式调用 `clipRect()`。绘制顺序决定了新图层里哪些像素会作为 destination。

透明边缘要单独做像素对照，避免把 straight alpha（RGB 尚未乘透明度）与 premultiplied alpha（RGB 已乘透明度）混用；`RuntimeShader` 的预乘约束可参考前面的高光示例。`RuntimeColorFilter` 和 `RuntimeXfermode` 的 sRGB 契约在广色域或 HDR 窗口里尤其需要截图验证，确认色域转换和精度满足设计要求。

动态 uniform 可以复用同一个 `RuntimeColorFilter` 或 `RuntimeXfermode` 实例并更新数值；框架会在绘制前通过 `Paint.getNativeInstance()` 取得更新后的底层对象。uniform 的赋值方法不会替 View 请求重绘，动画仍要调用 `invalidate()` 或 `postInvalidateOnAnimation()`。只有 AGSL 程序结构、混合方式或作用范围改变时才重建对象，不要逐帧重新解析源码。

<!-- gracker-diagram: a239-11-paint-uniform-refresh -->
![Paint 级动态参数在绘制前取得新 native 对象](../../assets/diagrams/ch22/a239-11-paint-uniform-refresh.png)

图：更新 uniform 不会自动请求帧，Paint 消费更新后的 native 对象也不同于旧 RenderEffect 快照。

测量时我们分成四组：普通 `SrcOver`、只加颜色滤镜、只加 `RuntimeXfermode`、完整的颜色滤镜 + `RuntimeXfermode` / 离屏图层。比较 UI 线程的绘制命令记录、RenderThread、GPU 用时、离屏目标和 FrameTimeline。

像素正确性用截图覆盖透明边缘、不同背景、裁剪区和版本判断。API 36 以下要使用明确的兼容方案，清理时也要从 Paint 和业务对象中移除旧的 `RuntimeColorFilter` / `RuntimeXfermode` 引用。

### 扩展

#### RenderEffect 与 Hardware Layer 的交互

`RenderEffect` 和 Hardware Layer 都可能让内容先进入离屏 GPU 纹理，但它们是两个独立的优化开关。Hardware Layer 的收益来自“内容不变、后续复用”；`RenderEffect` 的收益来自“视觉效果由 GPU 处理”。当一个 View 同时有 `LAYER_TYPE_HARDWARE`、透明度、裁剪和 `RenderEffect` 时，HWUI 的合成策略会更复杂，trace 里也更难把成本归因到某一个属性。

我们一次只改变一个变量：测出不加 Hardware Layer 时的 `RenderEffect` 成本，再检查 Hardware Layer 是否减少重复绘制。如果只为动画启用硬件图层，动画结束后就恢复原来的图层类型，避免继续占用图形内存。若 Perfetto 中频繁出现 `buildLayer` slice（HWUI 构建硬件图层的时间片），或图形内存反复升降，应先调整 View 层级或缩小效果区域。Hardware Layer 的判断方法见 2.4 节。

#### Compose graphicsLayer / RenderEffect 对应关系

在支持 `RenderEffect` 的硬件窗口里，`graphicsLayer` 设置了效果就需要离屏合成，改用 `ModulateAlpha` 也省不掉这一步。`ModulateAlpha` 能省的是仅由透明度引起的离屏开销：它把透明度分别应用到每条绘制命令上，内容重叠时结果可能不同。裁剪或阴影本身并不必然新增缓冲区，判断时要看完整的 `graphicsLayer` 参数。

效果应挂到能覆盖目标视觉区域的最小 Composable 节点。Compose RenderEffect 在 Android 11（API 30）及以下会被忽略，可以用 `RenderEffect.isSupported()` 做能力判断。

Compose 与 View 在 RenderThread 之后共用标准管线，详见 13.1 节。排查 Compose 页面时，我们在 `MainThread` 轨道观察 recomposition（重组）和 layout；RenderThread 和 GPU 侧仍按上述 `RenderEffect` 方法做对照。

#### 厂商 GPU 对模糊效果的差异

不同 GPU 执行模糊和 RuntimeShader 的耗时差异很大。Adreno、Mali、PowerVR 的驱动、分块渲染缓冲区、纹理缓存、着色器编译和 GPU 计数器命名并不统一；同一段 AGSL 在不同设备、驱动和温控状态下可能产生不同程度的帧超期，固定耗时增量要在目标设备上实测。

上线策略上，我们不要只看一台 Pixel 或一台旗舰机：测试设备至少覆盖用户量占比高的低端、中端与高刷新率机型；每类设备都测“冷启动后首次进入页面”和“持续滑动 / 转场”两个受控场景。记录 `frameOverrunMs` 分布、卡顿帧数、总帧数、设备实际提供的 GPU 计数器、图形内存、温度和显示模式（分辨率与刷新率）。

## Canvas 状态、DrawScope 与重绘控制

同样是给图表加一条扫描光，进度变化时要不要重新计算整条折线？在 Compose Canvas 里，这取决于在哪里读取进度、在哪里构建 `Path`。即使复用了 `Path`，每帧仍可能要重新录制绘制命令。

### 1. 三条版本线

复现 Android 上的 Compose Canvas 性能问题时，我们除了记录系统版本，还要记下 Compose 版本和设备环境：

- Android platform 决定 View、RecordingCanvas、RenderNode、HWUI、RenderThread 与窗口 buffer 的路径；
- Compose UI 决定 `Canvas`、绘制类 `Modifier`、`DrawScope` 与 `GraphicsLayer` 的实现；
- 内核和设备厂商实现会影响线程调度、频率、内存压力与 GPU 驱动等待。

同一台 API 37 设备可以运行多个 Compose 版本，所以从 `android-17.0.0_r1` 推不出 Compose 1.12.0 的具体实现，两边要分开记录。本节固定使用 2026 年 8 月 15 日复核的 Compose UI 1.12.0 基线；1.13.0-alpha01 是当时的预览记录，后续已有 1.12.1 稳定补丁，具体实现仍按文中固定源码核对。

#### 1.1 常见说法对照

这些说法成立与否，取决于绘制目标、Compose 版本和设备实现这些前提，我们逐条对照。

| 常见说法 | Android 17 / Compose 1.12.0 的适用边界 |
| --- | --- |
| 每次 Compose Canvas 调用都直接进入 Skia/GPU | 标准 `AndroidComposeView` 接收 framework Canvas；硬件窗口通常先把命令录入 RenderNode/display list，再由 RenderThread 执行。绘制到 `ImageBitmap` 等软件目标时走 CPU 即时栅格路径 |
| Compose 会逐帧创建 Paint | `CanvasDrawScope` 会延迟创建并复用内部填充/描边 `Paint`；应用自己创建的 Path、Brush、Shader、文本测量器与 `android.graphics.Paint` 仍需管理 |
| 用 `rememberObject` 缓存绘制资源 | Compose 没有这项通用公开 API；组合阶段使用 `remember`，资源依赖尺寸或仅供绘制时使用 `drawWithCache` |
| `graphicsLayer` 等于硬件纹理缓存 | 图形层先提供 RenderNode/display list 隔离；alpha（透明度）、RenderEffect（渲染效果）、混合模式、颜色滤镜或显式策略需要时，才会进入离屏合成 |
| `drawBehind` 不触发重组 | 状态在 draw lambda（绘制回调）中读取时，变化只请求重新绘制；若状态已在组合阶段读取，仍会触发重组 |
| Perfetto 的 `FrameTimeslice` 可标记绘制 | Android/Perfetto 没有可依赖的稳定事件名；应结合 FrameTimeline、`Choreographer#doFrame`、当前源码中的 `AndroidOwner:draw`、RenderThread `DrawFrame` 与 GPU 轨道 |
| Profile Installer 保证绘制代码 AOT | Baseline Profile 只引导 ART 对覆盖到的代码路径做 AOT（Ahead-of-Time，预编译）；它不会减少 Skia shader 指令、GPU 像素填充、纹理带宽或离屏 pass（渲染步骤） |
| Android 17 固定改变了 Skia GPU 线程模型 | `android-17.0.0_r1` 同时保留了 Skia OpenGL 和 Vulkan 两套后端。仅凭系统版本无法判断设备选择了哪个后端，也无法推断驱动和线程调度行为 |

### 2. Compose Canvas 怎样进入 HWUI

#### 2.1 `Canvas` 是没有子内容的绘制 Modifier

要看 `Canvas` 的真实身份，我们直接读 Compose Foundation 1.12.0 的源码，关键代码只有一行：

`Canvas(modifier, onDraw) = Spacer(modifier.drawBehind(onDraw))`

> 当前源码出处：[`Canvas.kt`（Compose 1.12.0 源码快照）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/Canvas.kt)（Compose UI 1.12.0 快照）。

这一行代码说清了它的身份：

- `Canvas` 仍参加 Compose layout（布局），需要 `Modifier` 给出尺寸；
- `onDraw` 在 drawing phase（绘制阶段）执行，不在 composition scope（组合作用域）内；
- `Canvas` 没有可由 `drawContent()` 绘制的业务子节点；
- `Canvas` 自身不会创建独立 Surface、BufferQueue 或 SurfaceFlinger layer。

所以在 `onDraw` 中调用 `@Composable` 函数会报错。需要准备字体测量器、图片、Shader、Path 或 `android.graphics.Paint` 时，应在外层组合阶段创建，或使用 `drawWithCache`。

#### 2.2 `DrawScope` 包装 Android Canvas

Android 端用 `AndroidCanvas` 包装平台 Canvas。`AndroidComposeView.dispatchDraw(android.graphics.Canvas)` 通过可复用的 `CanvasHolder` 把 framework Canvas 交给 Compose 根节点；`DrawScope.drawIntoCanvas` 把对应的 Compose Canvas 传给绘制回调，`nativeCanvas` 可再取得 `android.graphics.Canvas`。

> 当前源码出处：[`AndroidCanvas.android.kt`（Compose 1.12.0 源码快照）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/AndroidCanvas.android.kt)、[`AndroidComposeView.android.kt`（Compose 1.12.0 源码快照）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt)。

这层包装做的是参数转换，一个 `drawRect()` 到 GPU 工作之间还有下面几步。标准硬件窗口里，一次绘制大致沿这条路走完：

1. UI Thread 执行 Compose 绘制 lambda；
2. `DrawScope` 把 draw 参数转换为 Android Canvas 调用；
3. framework RecordingCanvas / RenderNode 记录绘制命令；
4. `syncAndDrawFrame()` 把当前 RenderNode 树状态交给 RenderThread；
5. RenderThread 准备树并通过 Skia OpenGL 或 Vulkan 后端提交 GPU 工作；
6. App Window buffer 经 BLAST 缓冲提交机制、SurfaceFlinger 系统合成器和 HWC 进入显示。

> 平台源码出处：[`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)、[`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp)、[Skia OpenGL 后端](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp) / [Vulkan 后端](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp)（`android-17.0.0_r1`）。

UI Thread 上的 draw lambda 耗时主要反映 Kotlin 计算、Path/Brush 构造、文本测量、display list 录制和调用开销。draw op 是一条绘制操作，GPU 执行它的时间落在后续的 RenderThread/GPU 区间，所以 draw lambda 的同步耗时只能说明录制这一段，GPU 那一段要单独读。

<!-- gracker-diagram: a239-15-canvas-recording -->
![DrawScope 包装后的硬件窗口路径](../../assets/diagrams/ch22/a239-15-canvas-recording.png)

图：一次 drawRect 到 GPU 调用之间还有录制与同步几步；同步录制耗时与后续 GPU 工作时长是两段。

#### 2.3 绘制目标决定执行方式

同一套 Compose Canvas API 可以面对不同目标。

| 目标 | 常见行为 | 诊断重点 |
| --- | --- | --- |
| 硬件加速 App Window | UI Thread 录制 display list，RenderThread/GPU 生成窗口 buffer | 绘制录制、RenderThread、GPU、FrameTimeline |
| `Canvas(ImageBitmap)` / software Bitmap | CPU 对 Bitmap 执行软件 Canvas 绘制 | CPU 栅格、Bitmap 分配、内存带宽 |
| `GraphicsLayer` | 录制到独立 RenderNode/display list；按属性决定是否离屏 | 图形层重录、属性更新、离屏面积 |
| `SurfaceView` 或 front-buffer renderer（前缓冲渲染器） | 独立 Surface 与生产节奏 | 自有渲染线程、BufferQueue、图层同步 |

所以我们说“Compose Canvas 使用 GPU”时，指的只是标准硬件目标：即使 Activity 窗口开着硬件加速，把同一 View 或 Compose 内容画入 Bitmap 时，当前 Canvas 仍可能是软件 Canvas。

#### 2.4 与 View `onDraw()` 的关系

Compose Canvas 与 View `onDraw(Canvas)` 都能进入 Android Canvas/HWUI，但两者的 invalidation（失效后请求重绘）机制、节点树、图形层管理和状态观察不同。给定相同几何、Paint、目标面积和硬件 Canvas，后半段 Skia/GPU 成本可能接近；还可能不同的是 UI Thread 录制成本与失效范围。

所以“Compose Canvas 比 View Canvas 快”“二者完全等价”这两种说法都缺前提；我们做迁移评估时，要用相同图形、相同构建类型、相同设备和相同帧指标来比。

### 3. 三种绘制 Modifier 的语义

这一节我们看 `drawBehind`、`drawWithContent` 和 `drawWithCache`：前两个管自定义绘制与业务内容的先后顺序，`drawWithCache` 把缓存构建与每帧绘制分开。

#### 3.1 `drawBehind`

`DrawBackgroundModifier.draw()` 的执行顺序是先调用自定义 `onDraw()`，再调用 `drawContent()`。它适合背景、装饰线、选中态、网格和不遮挡内容的效果。

`Canvas` 采用的就是这个 `Modifier`。给现有 `Text`、`Image` 或容器增加背景时，直接使用 `drawBehind` 可以少建一个布局节点。

#### 3.2 `drawWithContent`

`drawWithContent` 则把顺序交给调用方，一切看 `drawContent()` 放在哪里：

- 在自定义绘制之前调用：后续绘制会覆盖业务内容；
- 在自定义绘制之后调用：业务内容会覆盖已有的自定义绘制；
- 不调用：业务内容不会被画出；
- 调用多次：业务内容也会被重复绘制。

遮罩、局部高亮、前景装饰和混合效果常用它。涉及 `BlendMode.Clear`、`DstIn` 等影响目标像素的操作时，还要判断是否需要 `CompositingStrategy.Offscreen`，否则混合操作可能作用到图形层之外已有的窗口内容。

#### 3.3 `drawWithCache`

`drawWithCache` 把工作分成缓存构建与实际绘制：

- 缓存构建 block（回调）可以创建 Brush、Shader、Path、`TextLayoutResult`、Stroke 或受管 `GraphicsLayer`；
- `onDrawBehind` / `onDrawWithContent` 返回每次绘制都会执行的 block；
- `size`、density（屏幕密度）、layout direction（LTR/RTL 布局方向）、缓存构建 block 的身份，或该 block 读取的 snapshot 状态变化时，缓存失效；
- 绘制 block 中读取的 snapshot 状态只请求重新绘制，不会重建缓存构建 block。

snapshot 状态是 Compose 可观察状态的一种，我们按变化频率来摆放：静态 Path 和 Brush 放缓存构建 block；进度、alpha、指针坐标等高频状态留在返回的绘制 block。

这个折线图示例按画布尺寸和 `samples` 缓存折线路径，只在绘制阶段读取动画进度。

```kotlin
@Composable
fun Sparkline(
    samples: List<Float>,
    progress: State<Float>,
    modifier: Modifier = Modifier,
) {
    Spacer(
        modifier = modifier.drawWithCache {
            require(samples.all { it.isFinite() })
            val path = Path()
            val minValue = (samples.minOrNull() ?: 0f).toDouble()
            val maxValue = (samples.maxOrNull() ?: 0f).toDouble()
            val range = (maxValue - minValue).takeIf { it > 0.0 } ?: 1.0
            val stepX =
                if (samples.size > 1) size.width / samples.lastIndex else 0f

            samples.forEachIndexed { index, value ->
                val x = index * stepX
                val fraction = ((value.toDouble() - minValue) / range).toFloat()
                val y = size.height * (1f - fraction)
                if (index == 0) path.moveTo(x, y) else path.lineTo(x, y)
            }

            val stroke = Stroke(width = 2.dp.toPx())

            onDrawBehind {
                val p = progress.value.let { if (it.isFinite()) it.coerceIn(0f, 1f) else 0f }
                val right = size.width * p
                clipRect(right = right) {
                    drawPath(path, color = Color(0xFF1565C0), style = stroke)
                }
            }
        }
    )
}
```

调用时用 `modifier` 给 `Spacer` 指定宽高，或由父布局提供确定的尺寸，否则绘制区域可能为零。把 `samples` 作为不可变数据提交；原地修改普通 `MutableList` 不会自动建立 Snapshot 通知。本例在缓存构建阶段拒绝非有限样本，使用 Double 计算跨度，空列表不生成线段，非有限进度按 0 处理。

对照失效路径：`samples` 或 `Modifier` lambda 更新会重建缓存，尺寸变化也会重建 Path；`progress.value` 位于绘制 block，只让绘制失效。每个动画帧仍会重新录制 `drawPath` 和 clip 命令，缓存保存的是对象与几何计算结果，上一帧像素不在其中。

<!-- gracker-diagram: a239-18-cache-draw-invalidation -->
![drawWithCache 的缓存依赖与每帧绘制分开](../../assets/diagrams/ch22/a239-18-cache-draw-invalidation.png)

图：缓存里是对象与几何，上一帧像素不在其中；普通可变 List 原地修改不会自动通知 Snapshot。

没有可缓存对象时，`drawWithCache` 会增加 lambda 与缓存管理。简单的单色 `drawRect()` 使用 `drawBehind` 更合适。

#### 3.4 坐标、density 与变换

`DrawScope.size` 与绘制 API 使用像素坐标，原点为 `(0, 0)`，x 轴正方向向右，y 轴正方向向下。设计尺寸使用 `dp.toPx()`，与画布大小成比例的图形直接基于 `size` 计算。

`translate`、`rotate`、`scale`、`inset` 和 `withTransform` 只改变当前绘制的坐标，节点在布局阶段报告的宽高保持原样。图形变换后越过节点 `bounds` 时，是否可见取决于父级裁剪、图形层、离屏范围和窗口范围。视觉位置变化我们还要与输入区域、语义和相邻布局一起验证。

### 4. 状态读取决定重启哪个阶段

Compose 会记录 snapshot 状态在哪个 restart scope（可重启作用域）中被读取；状态变化后，系统从对应阶段重新执行必要工作。我们按下表判断最小工作范围：

| 读取位置 | 状态变化后的最小工作范围 | 例子 |
| --- | --- | --- |
| Composable 函数体 | Composition，必要时继续 Layout/Drawing | 在 `Modifier` 参数外读取 `colorState.value` |
| placement lambda（放置回调） | 重新放置；尺寸或位置变化时再绘制 | `Modifier.offset { ... }` |
| `Canvas` / `drawBehind` / `drawWithContent` | Drawing | 在绘制 lambda 内读取动画颜色 |
| `graphicsLayer {}` | 图形层属性更新 | 在 block 内读取旋转角度或 alpha 状态 |
| `drawWithCache` 缓存构建 block | 缓存重建与 Drawing | 用状态生成 Path 或 Shader |

#### 4.1 状态的读取位置决定阶段

同样是观察一个颜色状态，下面两种写法触发的工作范围完全不同：

- 在 Composable 函数体求出 `val color = colorState.value`，再传给 `Modifier`：变化触发 composition；
- 在 `drawBehind { drawRect(colorState.value) }` 内读取：变化只触发 drawing。

高频动画只改像素，节点结构、尺寸都保持原样时，我们把读取延后到绘制阶段，可以省去 composition 和 layout。若颜色变化还会影响语义、布局或子节点选择，就在对应的较早阶段读取，别为了减少重组把必要更新藏起来。

#### 4.2 绘制失效仍可能重录 display list

“只触发 drawing”省掉的是 composition/layout 重跑。绘制回调和 display list 仍可能更新，已有像素也不会自动增量复用。

当 draw node（绘制节点）失效时，Compose 会重新执行相关绘制 block，并更新对应 display list 或图形层。一个不断增长的 Path 仍可能逐帧重录整条路径。我们可以采用这些处理方式：

- 把历史笔迹按 segment（路径分段）拆开，只有活动分段高频变化；
- 对过密输入点做有误差界限的简化；
- 把不变背景放进独立图形层；
- 对低延迟墨迹评估 front-buffer（前缓冲）专用方案。

### 5. 对象分配与缓存

#### 5.1 DrawScope 已复用内部 Paint

Compose UI 1.12.0 的 `CanvasDrawScope` 有两个延迟创建字段：

- `fillPaint` 用于 Fill；
- `strokePaint` 用于 Stroke。

> 当前源码出处：[`CanvasDrawScope.kt`（Compose 1.12.0 源码快照）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/drawscope/CanvasDrawScope.kt)。

第一次需要时创建，后续 draw call 复用。所以 `drawRect(color)`、`drawCircle()`、`drawPath(..., style = Stroke)` 这些调用复用的都是内部已有的底层 Paint。

我们自己创建的对象仍要逐项留意：

- 每帧新建复杂 `Path`；
- 每帧生成渐变 Brush/Shader；
- 每帧执行文本测量；
- 每帧构造大的点列表、排序或几何索引；
- `drawIntoCanvas` 中新建 `android.graphics.Paint`、Path、Drawable；
- 每帧创建 Bitmap 或改变 Bitmap 像素。

#### 5.2 `remember` 与 `drawWithCache` 的选择

| 对象依赖 | 合适位置 |
| --- | --- |
| 与绘制尺寸无关，且有组合作用域 | `remember(key)` |
| 依赖当前 `size`、density 或 layout direction | `drawWithCache` 的缓存构建 block |
| 每帧变化的标量 | 在绘制 block 中直接读取，不要放进缓存键 |
| 由后台计算的大数据 | ViewModel/worker（工作线程）生成不可变快照，UI 只消费 |
| Android native 绘制对象 | 外层 `remember`，在 `drawIntoCanvas` 中使用 |

这个示例使用的旧 `Drawable` 只接受 framework Canvas，对象创建留在组合阶段。

```kotlin
@Composable
fun LegacyDrawableCanvas(
    modifier: Modifier = Modifier,
) {
    val drawable = remember {
        ShapeDrawable(OvalShape()).apply {
            paint.color = android.graphics.Color.rgb(21, 101, 192)
        }
    }

    Canvas(modifier = modifier) {
        drawIntoCanvas { canvas ->
            drawable.setBounds(0, 0, size.width.toInt(), size.height.toInt())
            drawable.draw(canvas.nativeCanvas)
        }
    }
}
```

这段代码每次绘制只更新 `bounds` 并调用 `Drawable.draw()`，Drawable 和 Paint 都已在外层 `remember` 里建好。`drawIntoCanvas` 是兼容入口；已有 `DrawScope` API 能表达的图形优先使用 Compose API，减少平台类型耦合。

#### 5.3 缓存的生命周期

缓存 Path、Bitmap、Shader 或 GraphicsLayer 时，生命周期要一并定下来：

- 数据改变时怎样失效；
- size/density 改变时怎样重算；
- 页面离开后怎样释放 native（平台层）/GPU 资源；
- 是否会同时保留旧列表和新几何；
- 多窗口或不同 density 下是否发生错误共享。

大对象保留时间过长，可能只是拿内存压力换较小的 CPU 节省；这笔账我们要结合对象分配、GC（垃圾回收）、图形内存与帧数据一起算。

### 6. `graphicsLayer`：display list 隔离与离屏合成

#### 6.1 API 29+ 使用公开 RenderNode

Compose UI 1.12.0 的 Android `GraphicsLayerV29`：

- 创建 `RenderNode("graphicsLayer")`；
- 用 `beginRecording()` / `endRecording()` 录制图形层内容；
- 用 `Canvas.drawRenderNode()` 把图形层放进父 Canvas；
- 通过 RenderNode 属性设置平移、缩放、旋转、alpha、裁剪、阴影和 RenderEffect。

> 当前源码出处：[`GraphicsLayerV29.android.kt`（Compose 1.12.0 源码快照）](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayerV29.android.kt)。

Android 12—17 都走 API 29+ 实现。`graphicsLayer` 仍属于宿主 App Window 的 RenderNode 树，SurfaceFlinger 通常看不到同名的独立图层。

#### 6.2 图形层不等于离屏纹理

图形层的基础能力是隔离绘制指令：内容未失效时，父节点变化可以重新引用已有 display list，子树的 Kotlin 绘制代码就可以跳过；至于结果要不要栅格化到离屏 buffer，由 compositing（合成）条件决定。

<!-- gracker-diagram: a239-21-layer-recording -->
![GraphicsLayer 首先隔离绘制命令](../../assets/diagrams/ch22/a239-21-layer-recording.png)

图：RenderNode 命令隔离与 GPU 离屏纹理是不同层次；图形层仍属于宿主窗口。

| `CompositingStrategy` | 行为 | 使用边界 |
| --- | --- | --- |
| `Auto` | 由 alpha、效果等属性决定；默认策略 | 通用选择 |
| `Offscreen` | 显式请求离屏合成；默认按图形层 `bounds`，可由 `LayerOutsets` 扩展 | 遮罩、受控混合、明确需要隔离 |
| `ModulateAlpha` | 把 alpha 调制到各 draw op，通常省去 alpha 离屏 | 内容不重叠且视觉结果允许 |

在 Compose UI 1.12.0 中，我们看到 `GraphicsLayerV29` 遇到以下任一条件就会要求离屏合成：

- `RenderEffect` 非空；
- `blendMode` 不是 `SrcOver`；
- `colorFilter` 非空；
- 显式 `Offscreen`。

`Auto` 会告诉 RenderNode，图层内的绘制可能重叠。[RenderProperties.h](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/RenderProperties.h) 在判断是否为透明度单独建层时，还要求 alpha 小于 1 且不被视为零。所以完全透明时，单凭 `alpha < 1f` 还断定不了已经分配了纹理。正在生效的越界拉伸效果也会要求离屏。HWUI 还会检查节点宽高是否为正、是否超过设备的最大纹理尺寸。

如果开启离屏合成后，卡片边缘的光晕被切掉了，先看离屏缓冲区是否只覆盖了卡片的布局矩形。Compose UI 1.12.0 新增的 `LayerOutsets` 可以向四边扩展图层的可视范围，各边取值必须非负。扩得越多，离屏像素就越多。它不改变布局尺寸、裁剪形状、阴影或变换基准。如果是父级裁掉了光晕，扩大缓冲区也无济于事。`graphicsLayer` 的 `renderEffect` 需要 API 31，`outsets` 没有这个限制。

#### 6.3 `ModulateAlpha` 会改变重叠像素

`ModulateAlpha` 对图形层内每条 draw command（绘制命令）分别应用 alpha。两个图形重叠时，重叠区域会叠加多次，结果与“先把整个图形层画为不透明，再统一乘 alpha”不同。

我们确认图形层内内容不重叠，或差异符合设计时，才适合用它减少离屏工作。透明文本、阴影、图片和多层图形通常要实机对比。

#### 6.4 属性动画使用 lambda overload

`graphicsLayer {}` 允许在 block 内读取 Compose 状态；变化只更新图形层属性，recomposition 与 remeasure（重新测量）都省掉。block 可能被调用多次，内部应只做属性赋值。

这个示例里我们旋转一份内容不变的图标。

```kotlin
@Composable
fun RotatingIcon(
    angle: State<Float>,
    image: ImageVector,
    modifier: Modifier = Modifier,
) {
    Icon(
        imageVector = image,
        contentDescription = null,
        modifier = modifier.graphicsLayer {
            rotationZ = angle.value
        },
    )
}
```

这段代码在 `angle.value` 变化时更新 RenderNode rotation（旋转）属性；图标内容保持有效，绘制 block 就无需重跑。RenderThread/GPU 仍要在每个可见动画帧合成变换后的图形层。

#### 6.5 多层嵌套的成本

每个 `graphicsLayer` 至少增加 RenderNode、属性同步、几何变换/裁剪处理和 display list 引用。触发 offscreen（离屏渲染）时，还会增加中间 render target（GPU 渲染目标）、清理、栅格化与采样。

嵌套数量本身没有通用安全阈值，我们评审时逐层问一遍：

- 哪些层只为一个默认属性而存在；
- 多个相邻变换能否放进同一层；
- 离屏图形层的像素面积；
- 子内容是否每帧失效，导致缓存价值消失；
- alpha、模糊、阴影与混合是否叠加多个 pass；
- 图形层是否扩大裁剪或越界绘制范围。

### 7. 离屏、BlendMode、模糊与阴影

#### 7.1 `saveLayer()` 与 Offscreen 都产生中间结果

我们把可能生成 GPU 中间目标的几条路径放在一起看：硬件加速 Canvas 的 `saveLayer()`、`CompositingStrategy.Offscreen`、RenderEffect 和某些 alpha/混合路径；它们与 CPU Bitmap 缓存是两类东西。

中间目标常见成本包括：

- 按 `bounds` 分配或复用 render target；
- 清理目标；
- 把内容栅格化一次；
- 再采样并合成到父目标；
- 增加 GPU 内存与带宽；
- 大范围模糊还会扩大采样区域或增加 pass。

Android Canvas 的 `saveLayer(bounds, paint)` 把后续绘制重定向到离屏目标，配对的 `restore()` 才用传入的 `paint` 把结果合回父目标。旧的带 `saveFlags` 重载已弃用。这个操作开销较高，如果只是对整个 View 统一应用透明度、颜色滤镜或混合模式，可先评估硬件图层。

`bounds` 尽量只覆盖效果所需的区域，但别把它当裁剪命令。Android 17 的 [SkiaCanvas.cpp](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/SkiaCanvas.cpp) 把矩形传给 Skia 作为图层尺寸提示。[SkCanvas.h](https://android.googlesource.com/platform/external/skia/+/refs/tags/android-17.0.0_r1/include/core/SkCanvas.h) 明确要求用 `clipRect()` 限制矩形绘制范围。例如，只想在头像矩形内混合时，先 `save()`，再 `clipRect()`、`saveLayer()`，画完后用 `restoreToCount()` 恢复到最初 `save()` 返回的层级，避免裁剪影响后续绘制。

#### 7.2 BlendMode 要先定义作用域

用 `BlendMode.Clear`、`DstIn`、`SrcIn` 这类混合时，我们先明确它与哪些像素混合。没有离屏隔离时，操作可能影响父 Canvas 已有内容。Compose 的 `Offscreen` 把混合隔离在当前图层中；设置了 `LayerOutsets` 时，离屏范围可能比布局矩形大。

Offscreen 留给上面这些需要隔离的混合操作；像简单的 `SrcOver`、不重叠 alpha 或普通裁剪，可能用不上中间目标。正确性可用对照截图验证，性能再用 GPU 与帧数据判断。

#### 7.3 渐变与 RuntimeShader

大面积渐变和 AGSL 的成本取决于覆盖像素数、shader 指令复杂度、采样次数、精度与后端/驱动。直接用 `ShaderBrush` 绘制时，可以复用 shader 和不变的参数，每帧只更新动态 uniform。

`android.graphics.RuntimeShader` 从 API 33 提供。这个示例里我们缓存 shader 与 brush，在 `size` 改变时更新 `resolution`，动画时间只在绘制阶段写入。

```kotlin
private const val WAVE_SHADER = """
    uniform float2 resolution;
    uniform float time;

    half4 main(float2 position) {
        float2 uv = position / resolution;
        float wave = 0.5 + 0.5 * sin(time + uv.x * 6.2831853);
        return half4(half(wave), half(uv.y), half(1.0 - wave), 1.0);
    }
"""

@RequiresApi(Build.VERSION_CODES.TIRAMISU)
@Composable
fun ShaderBackground(
    timeSeconds: State<Float>,
    modifier: Modifier = Modifier,
) {
    val shader = remember { RuntimeShader(WAVE_SHADER) }
    val brush = remember(shader) { ShaderBrush(shader) }

    Spacer(
        modifier = modifier.drawWithCache {
            shader.setFloatUniform("resolution", maxOf(1f, size.width), maxOf(1f, size.height))
            onDrawBehind {
                val time = timeSeconds.value.let { if (it.isFinite()) it else 0f }
                shader.setFloatUniform("time", time)
                drawRect(brush)
            }
        }
    )
}
```

这段代码要求 API 33，并应在低版本提供普通 Brush 作为降级方案。它避免每帧编译 AGSL 或新建 Shader，分辨率至少设为 1，非有限时间按 0 处理。这里 shader 直接作为 Paint/Brush 的绘制输入，当前绘制会取得它更新后的 native instance；这与前文 `RenderEffect` 保存图像滤镜参数副本的路径不同。全屏 `drawRect` 仍会执行每个 fragment（片元，最终对应待计算像素）的着色工作，逐像素的数学成本和缓存与否无关。

<!-- gracker-diagram: a239-25-brush-uniform -->
![ShaderBrush 直接绘制读取更新后的 shader](../../assets/diagrams/ch22/a239-25-brush-uniform.png)

图：直接画 ShaderBrush 与 RenderEffect 参数副本是两条消费路径，缓存规则要分开记。

### 8. Bitmap 与 Canvas 的互操作

#### 8.1 Hardware Bitmap 适合作为只读绘制源

`Bitmap.Config.HARDWARE` 从 API 26 提供，像素位于图形内存且 Bitmap 永远不可变。它适合解码后只用于显示的图片：可以包装为 Compose `ImageBitmap` 画到标准硬件 Canvas。反过来，继续写像素的可变 Bitmap、`Canvas(bitmap)` 这种可写目标、把图片源画到 software Canvas，都要改用软件内存分配或显式复制；需要读回像素、软件滤镜或画入 Bitmap 时也是这样。

Hardware Bitmap 的零拷贝是有条件的：缩放、颜色空间转换、采样、RenderEffect、离屏图形层与窗口合成都可能增加 GPU 工作。

#### 8.2 频繁修改软件 Bitmap 会引入上传

如果应用每帧在 CPU Bitmap 上改像素，再把它画进硬件窗口，HWUI 需要让更新后的内容对 GPU 可见，可能产生纹理上传和同步。动态图表、粒子或墨迹通常应直接录制矢量绘制命令；复用像素结果能减少更多工作时，再考虑 Bitmap 像素缓存。

#### 8.3 `drawImage` 仍要控制解码与目标尺寸

解码尺寸由我们自己选定，Canvas 不负责这一步，大图缩到很小仍会占用解码内存和采样带宽。图片加载应在解码阶段设置目标尺寸、颜色空间和 allocator（像素存储分配方式），详见 22.9。

### 9. 常见自定义绘制场景

#### 9.1 图表

图表适合 Compose Canvas：大量图元可以放进一个 layout node（布局节点），我们按下面的顺序做优化：

1. 数据排序、聚合与坐标索引放到数据层或缓存构建阶段；
2. Path、网格 Brush、Stroke 和文字测量按数据与 `size` 缓存；
3. 只生成当前 viewport（可视区域）内的点和标签；
4. 手势状态在绘制或 placement（放置）阶段读取；
5. 大数据更新使用不可变快照，避免 draw 时遍历正在修改的集合；
6. 用 Macrobenchmark 固定缩放、拖动和 fling（惯性滚动）场景。

Canvas 省的是 Composable 节点数量，draw op 数量、Path 复杂度和文字栅格成本照旧。

#### 9.2 粒子与动画背景

一个 Canvas 画多个粒子通常比为每个粒子创建 Composable 更轻。仍需控制：

- 活跃粒子数量与屏幕外剔除；
- 每帧对象分配；
- 随机数、碰撞和物理计算；
- 透明 overdraw（同一像素在一帧内被重复绘制）；
- 大面积模糊、阴影与混合；
- UI Thread 录制时间。

我们把计算和绘制分开：粒子状态可以在后台计算后提交不可变帧快照，但 Canvas 绘制 block 本身由 Compose 绘制阶段调用，别随意迁移到后台线程。需要独立的生产节奏或更重的 GPU 管线时，应评估 SurfaceView、OpenGL/Vulkan 或专用引擎。

#### 9.3 墨迹与手写

普通表单签名可以用 Canvas：

- 合并同一指针事件携带的历史采样点；
- 按 stroke/segment（笔画/路径分段）保存 Path；
- 活动笔画高频更新，已完成笔画分组缓存；
- 缩小无效区域和对象分配；
- 在后台做保存、压缩与矢量简化。

专业手写关注触笔到像素显示的总延迟。AndroidX 的 `CanvasFrontBufferedRenderer` 要求 API 29 及以上。它在 SurfaceView 上用 front buffer（前缓冲）绘制活动笔迹，再把内容提交到 multi buffer（多缓冲）层。绘制回调在内部渲染线程执行，不要阻塞这个线程。从普通 Compose Canvas 换过来之前，还要评估独立图层、Surface 生命周期、图层事务和 tearing（画面撕裂）的影响。

#### 9.4 动态全屏 Shader

RuntimeShader 适合连续程序化背景，但我们要准备好：

- API 32 及以下的降级方案；
- 编译失败或设备不兼容时的降级方案；
- 不同分辨率与刷新率的压力测试；
- 低功耗或减少动态效果模式；
- shader uniform 与时间基准；
- 大面积离屏、RenderEffect 和多重采样检查。

shader 的 GPU 成本，不会因为 Kotlin 分配减少而消失。Perfetto 要同时查看应用帧、RenderThread、GPU frequency/queue（频率与任务队列）和设备热状态。

#### 9.5 自定义绘制仍要提供语义

Canvas 中的线、点、柱和图标不会自动成为独立语义节点。纯装饰可以由父组件描述；表达业务信息或响应点击时，应使用带 `contentDescription` 的 Canvas overload（重载）、`Modifier.semantics`、custom action（自定义无障碍操作），或为可交互元素提供可访问的 Compose 节点。

我们做优化时，一张图表画得更快，读屏服务却拿不到数据，这只算完成了一半。语义节点数量也应按可操作信息设计，避免为每个装饰像素创建节点。

### 10. 何时转向 SurfaceView

| 需求 | Compose Canvas | SurfaceView / 前缓冲 / 原生生产者 |
| --- | --- | --- |
| 图表、装饰、有限动画 | 合适，容易与 UI 布局和语义协作 | 通常增加不必要的复杂度 |
| 与 UI 同步刷新的 shader | 可用，应测量 UI 录制与 GPU | 全屏高负载且需独立调度时再评估 |
| 视频、相机、外部 decoder（解码器） | 不适合作为持续像素生产者 | SurfaceView 更符合独立 buffer 语义 |
| 专业手写低延迟 | 普通签名可用 | 前缓冲路径更适合低延迟目标 |
| 游戏或大量持续 GPU 工作 | UI overlay 可保留 Compose | 主体使用 EGL/Vulkan/引擎 |
| 需要独立渲染线程 | 绘制 block 仍由 Compose 绘制阶段调用 | 独立生产者可自行调度 |

SurfaceView 会创建独立 SurfaceControl layer，并带来 Z-order（图层前后顺序）、同步、生命周期、截图和无障碍协调。TextureView 依赖硬件加速窗口，它把外部 buffer 再采样进宿主窗口，在软件渲染窗口里不会显示内容。选择要依据像素生产者、刷新节奏与合成需求，性能差异要实测。

### 11. 性能工具：分别量 UI 录制、RenderThread 与 GPU

#### 11.1 Macrobenchmark 作为回归入口

以 Macrobenchmark 1.5.0 的 `FrameTimingMetric` 为例，三个指标我们要放在一起看：

- `frameOverrunMs`（API 31 起）：取应用 actual slice 和对应 RenderThread slice 中较晚的结束时刻，减去应用 expected slice 的结束时刻，再换算成毫秒。正值表示超期，负值的绝对值表示剩余预算。这个差值和送显延迟是两回事；
- `frameDurationCpuMs`：从 UI 帧开始到对应 RenderThread slice 结束的墙钟跨度，包含这段时间里的等待，不含 `doFrame` 开始前的等待，两线程 Running 时间之和是另一个量；
- `frameCount`：测量区间内纳入统计的帧数。比如去掉一些不必要的轻量重绘后，帧数减少，另外两项耗时指标的分位数反而可能升高。遇到这种情况，我们回到 trace 看少了哪些帧。

Canvas 性能场景应固定输入轨迹、数据、动画时长、viewport、图片缓存和 shader warmup（预热）。目标应用应处于 profileable、non-debuggable 的构建状态，我们每轮都保留 trace。

#### 11.2 Perfetto 里的 Canvas 耗时定位

在 Perfetto 里找单个 Canvas 的耗时，我们先要看清 `AndroidOwner:draw` 量的是什么：Compose 1.12.0 的 `AndroidComposeView.dispatchDraw()` 里，它是根节点绘制加 dirty layer（待更新图形层）处理这一整段。假如页面上有一张折线图，它的录制耗时要从更窄的区间里分出来，可以单独标记它的绘制回调。

[Composition Tracing](03-compose-compiler-modifier-diagnostics.md) 记录 Composable 在组合阶段的执行时序，不会自动给每个绘制 Modifier 的函数体或 GPU draw op 建立 slice。两类 trace 要分开使用。

我们按下面的层次定位：

1. 在 FrameTimeline 中找到目标 App SurfaceFrame（应用 Surface 对应的一帧）；
2. UI Thread 查看 `Choreographer#doFrame`、Traversal（View 树遍历）、`AndroidOwner:draw` 与自定义 marker（追踪标记）；
3. 检查绘制区间里的 GC、锁、Binder、I/O 和线程调度状态；
4. RenderThread 查看 `DrawFrame`、buffer 出队/入队与 GPU completion（完成时刻）；
5. 结合 GPU 轨道、频率和 render stage（渲染阶段）判断 shader、像素填充、纹理与离屏 pass；
6. 沿 SurfaceFrame 与 DisplayFrame 的关联检查 SurfaceFlinger actual timeline（实际时间线）与 present（送显时刻），区分应用超期和合成、送显延迟。

查询和监控协议里都不要引用不存在的 `FrameTimeslice`；内部 slice 名会随 Compose/HWUI 版本变化，录制后先确认当前 trace。

#### 11.3 自定义 trace 只测 draw recording

我们可以在一个耗时已经确认偏高的绘制 block 外围使用 `androidx.tracing`，名称保持固定且不含动态数据。该 slice 记录 UI Thread 执行 lambda 与录制命令的实际经过时间，GPU 执行时间要看后续的 GPU 轨道。

不要给每个 draw primitive（基础绘制操作）添加 marker。大量 trace event 会改变被测代码的耗时和 trace 体积。

#### 11.4 Layout Inspector 能看什么

Layout Inspector 能看到 Compose 节点树、图形层、重组/跳过计数和 `Modifier` 顺序；绘制失效次数和每个 Canvas 的 GPU 时间不在它的范围内。正式计时时我们关掉 Inspector，用接近发布配置的构建复测。

#### 11.5 Baseline Profile 覆盖的范围

Baseline Profile 可以覆盖图表页面、Canvas 绘制代码、数据准备和交互路径，引导 ART 对包含的方法做 AOT 优化。下面这些成本它帮不上忙：

- 过大的 Path 或 draw op 数量；
- 全屏 overdraw；
- GPU shader 指令；
- Bitmap 上传；
- RenderEffect/Offscreen 带宽；
- SurfaceFlinger 或驱动等待。

生成 profile 后，我们还要用 `CompilationMode.Partial` 等对应生产条件的构建验证，“已经依赖 Profile Installer”这句话本身算不上测量。

### 12. Android 12 到 17 的版本变化

#### Android 12 / API 31

标准 Compose Canvas 已经运行在 Android View/HWUI 路径上。API 31 开始提供公开的 `RenderEffect`，更早的 Android 版本会忽略 Compose `graphicsLayer` 上的 `renderEffect`。`LayerOutsets` 随 Compose UI 1.12.0 提供，和平台的 `RenderEffect` 分开判断。Android 12 也开始支持用 FrameTimeline 对照应用绘制与系统送显。

#### Android 13 / API 33

公开 `RuntimeShader` 让 AGSL 可用于 Compose `ShaderBrush`。Hardware Bitmap 仍是只读绘制源；shader 与 bitmap 都位于图形侧，也要计算目标面积、采样和颜色空间转换成本。

#### Android 14 / API 34

API 34 新增的 `HardwareBufferRenderer` 可以把 RenderNode 画到 HardwareBuffer，不会替换普通 Compose Canvas 的宿主窗口路径。它和 `HardwareRenderer` 共用渲染线程，绘制前不会自动清空目标缓冲区。复用缓冲区时要处理上一帧留下的像素；关闭渲染器也不会替调用方关闭传入的 `HardwareBuffer`。

#### Android 15 / API 35

Canvas/RenderNode/HWUI 主路径延续。设备刷新率、frame-rate hint（帧率提示）、GPU 后端与厂商驱动可能改变结果，跨版本比较要固定设备和应用构建。

#### Android 16 / API 36

没有需要把 Compose Canvas 改写成独立 Surface 的公开架构变化。Compose artifact（库制品）继续独立更新，平台升级测试必须同时记录 Compose 版本。

#### Android 17 / API 37

我们把 Compose UI 1.12.0 的宿主代码和 `android-17.0.0_r1` 的平台代码分开看：

- `AndroidComposeView` 仍在 `dispatchDraw()` 接收 framework Canvas；
- framework 硬件绘制仍使用 RecordingCanvas/RenderNode/display list；
- `DrawFrameTask` 在 RenderThread 上同步帧状态，调用 `CanvasContext.prepareTree()` 准备绘制；
- HWUI 中同时有 Skia OpenGL 和 Vulkan 两套后端源码；
- 最终 App Window buffer 仍经过 BLAST、SurfaceFlinger 与 HWC。

因此，“Android 17 为 Compose Canvas 固定切换 Vulkan”“固定更改 Skia GPU 线程模型”这类说法都立不住；实机走的是哪个后端，要结合设备配置、trace、dumpsys 和驱动情况确认。

### 13. 评审清单

- Android platform 是否固定为 `android-17.0.0_r1`，Compose UI 是否单独固定为 1.12.0；
- 是否把 `Canvas` 说明为 `Spacer + drawBehind`，并为它提供明确尺寸；
- 是否把标准硬件 Canvas 的 UI Thread 录制与 RenderThread/GPU 执行分开；
- 是否根据目标 Canvas 判断硬件或软件路径；
- `drawWithContent` 是否在正确位置调用且只调用所需次数的 `drawContent()`；
- 简单绘制是否避免无意义的 `drawWithCache`；
- Path、Brush、Shader、Stroke 和文本测量是否按尺寸与状态正确缓存；
- 高频状态是否在绘制 block 读取，避免每帧重建缓存；
- 是否错误地把绘制阶段重启理解为增量保存上一帧像素；
- 是否知道 DrawScope 已复用内部 fill/stroke Paint；
- `android.graphics.Paint`、Drawable 和 Path 是否在绘制回调外创建；
- `graphicsLayer` 是否用于明确需要的隔离、变换或效果；
- 是否误把 RenderNode/display list 图形层当作固定离屏纹理；
- alpha、RenderEffect、blend、color filter 和 Offscreen 是否扩大中间目标；
- 使用 `ModulateAlpha` 时内容是否存在重叠；
- 多层嵌套是否产生重复离屏、模糊、阴影或大面积透明合成；
- `LayerOutsets` 是否只扩到效果所需范围，避免放大离屏像素面积；
- Hardware Bitmap 是否只作为不可变绘制源；
- 是否每帧修改 software Bitmap 并触发上传；
- RuntimeShader 是否只在 API 33+ 使用，并有低版本降级方案；
- shader 是否缓存，动态 uniform 是否在绘制阶段更新；
- 图表是否只处理 viewport 内的数据，文本和 Path 是否缓存；
- 墨迹是否按 segment 管理，低延迟需求是否评估前缓冲；
- Canvas 中的重要信息与操作是否提供语义；
- 是否把 SurfaceView/TextureView 当成无条件优化；
- Macrobenchmark 是否使用 profileable、non-debuggable 构建和固定脚本；
- Perfetto 是否从 FrameTimeline 关联 UI、RenderThread、GPU 和送显时刻；
- 是否删除了不存在的 `FrameTimeslice` 假设；
- Layout Inspector 计数是否没有被误当成 draw/GPU 计时；
- Baseline Profile 是否覆盖目标用户路径，并与 GPU/带宽优化分开；
- 内核结论是否止于 `android17-6.18-2026-06_r6` 的标准机制，没有推断设备 GPU 驱动策略。

### Canvas 小结

Compose Canvas 在 Android 上沿用 Canvas、RenderNode 和 HWUI 路径。`Canvas` 是一个带 `drawBehind` 的 Spacer，`DrawScope` 提供绘制接口并复用内部 Paint，AndroidComposeView 再把命令送入宿主窗口的 display list。

性能分析要区分三段：UI Thread 的几何计算与录制、RenderThread 的树准备与 Skia 提交、GPU 的像素和离屏工作。`drawWithCache` 处理对象与几何复用，`graphicsLayer` 处理指令隔离和属性变换；复杂 Path、全屏 shader 或多重离屏的像素成本仍然在。

到 Android 17 为止，Compose Canvas 走的仍是标准显示管线，没有专属管线。我们分析时应固定 Compose 与平台版本，控制状态读取阶段和缓存失效范围，再用 Macrobenchmark 与 Perfetto 沿 FrameTimeline、UI Thread、RenderThread、GPU、SurfaceFlinger 逐段验证。

## 全文小结

Runtime 图形效果和 Compose Canvas 的共同主线是“先确定效果作用在哪块内容、多大面积，再算这块面积每帧变化什么”。`RenderEffect`、RuntimeShader、`graphicsLayer` 和 `saveLayer()` 可以把工作留在 HWUI/GPU 路径，离屏目标、采样、像素填充、带宽和图形内存成本仍然在；降级与选型看的还是作用面积、内容变化率和效果链长度。

以折线图为例，`drawWithCache` 可以省掉重复构建 `Path` 的工作，`graphicsLayer` 可以隔离绘制命令和属性更新。两者都不保证复用上一帧的像素。开关效果做对照时，先看 UI 录制、RenderThread 和 GPU 花了多少时间，应用有没有超出帧预算，再看对应的 DisplayFrame 有没有按时送显。图形内存单独比较，尤其要看扩大效果区域后增加了多少占用。

## 参考资料

**AOSP 源码，android-17.0.0_r1：**

- [`RenderEffect.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/RenderEffect.java)
- [`RuntimeShader.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/RuntimeShader.java)
- [`RuntimeColorFilter.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/RuntimeColorFilter.java)
- [`RuntimeXfermode.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/RuntimeXfermode.java)
- [`View.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java)
- [`RenderNode.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/RenderNode.java)

**官方文档：**

- [RenderEffect API](https://developer.android.com/reference/android/graphics/RenderEffect)
- [RuntimeShader API](https://developer.android.com/reference/android/graphics/RuntimeShader)
- [RuntimeColorFilter API](https://developer.android.com/reference/android/graphics/RuntimeColorFilter)
- [RuntimeXfermode API](https://developer.android.com/reference/android/graphics/RuntimeXfermode)
- [AGSL 使用指南](https://developer.android.com/develop/ui/views/graphics/agsl/using-agsl)
- [Compose 图形 modifier](https://developer.android.com/develop/ui/compose/graphics/draw/modifiers)
- [Window blur 指南](https://source.android.com/docs/core/display/window-blurs)
- [SystemHealthManager API](https://developer.android.com/reference/android/os/health/SystemHealthManager)
- [Android 16 CDD](https://source.android.com/docs/compatibility/16/android-16-cdd)
- [FrameTimeline 数据源](https://perfetto.dev/docs/data-sources/frametimeline)
- [FrameMetrics.DEADLINE](https://developer.android.com/reference/android/view/FrameMetrics#DEADLINE) 与 [Macrobenchmark 1.5.0 源码包](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar)：`FrameTimingQuery.kt` 的结束时刻选择和 `Metric.kt` 的单位换算。
- [`Debug.MemoryInfo.getSummaryGraphics()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java#782)：图形内存汇总口径与驱动记账限制。
- [HardwareBufferRenderer](https://developer.android.com/reference/android/graphics/HardwareBufferRenderer)：共享渲染线程、缓冲区内容与资源生命周期。
- [AGI Frame Profiler](https://developer.android.com/agi/frame-trace/frame-profiler)
- [AGI System Profiler](https://developer.android.com/agi/sys-trace/system-profiler-gui)
- [Android Performance Analyzer](https://developer.android.com/android-performance-analyzer)

- [Graphics in Compose](https://developer.android.com/develop/ui/compose/graphics/draw/overview)：Canvas、DrawScope、坐标、Path、文本、图片和 `drawIntoCanvas`。
- [Graphics modifiers](https://developer.android.com/develop/ui/compose/graphics/draw/modifiers)：`drawBehind`、`drawWithContent`、`drawWithCache`、图形层与合成策略。
- [Jetpack Compose phases](https://developer.android.com/develop/ui/compose/phases)：Composition、Layout、Drawing 的状态读取与重启范围。
- [Brush and RuntimeShader](https://developer.android.com/develop/ui/compose/graphics/draw/brush)：AGSL `RuntimeShader`、`ShaderBrush` 与 API 33 要求。
- [Compose UI release notes](https://developer.android.com/jetpack/androidx/releases/compose-ui)：Compose UI 各版本变化与 `LayerOutsets` 引入记录。
- [Google Maven：Compose UI 版本元数据](https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui/maven-metadata.xml)：核对 1.12.0 稳定版与 1.13.0-alpha01 预览版。
- [`LayerOutsets` API](https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/LayerOutsets)：扩大图形层可视范围的语义与限制。
- [`GraphicsLayerScope.outsets`](https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/GraphicsLayerScope#outsets) 与 [`renderEffect`](https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/GraphicsLayerScope#renderEffect)：图层外扩和渲染效果各自的版本条件。
- [`Canvas.kt`，Compose 1.12.0 源码快照](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/Canvas.kt)：`Spacer(modifier.drawBehind(onDraw))` 实现。
- [`DrawModifier.kt`（Compose 1.12.0 源码快照），Compose 1.12.0 源码快照](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/draw/DrawModifier.kt)：绘制 Modifier 顺序、缓存失效与 `CacheDrawScope`。
- [`CanvasDrawScope.kt`，Compose 1.12.0 源码快照](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/drawscope/CanvasDrawScope.kt)：内部填充/描边 Paint 的延迟创建与复用。
- [`AndroidCanvas.android.kt`，Compose 1.12.0 源码快照](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/AndroidCanvas.android.kt)：framework Canvas 包装、`CanvasHolder` 与 `nativeCanvas`。
- [`GraphicsLayerModifier.kt`（Compose 1.12.0 源码快照），Compose 1.12.0 源码快照](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/graphics/GraphicsLayerModifier.kt)：图形层属性、状态读取、placement 与 `LayerOutsets`。
- [`GraphicsLayerV29.android.kt`，Compose 1.12.0 源码快照](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayerV29.android.kt)：RenderNode 录制、合成策略与强制离屏条件。
- [`AndroidComposeView.android.kt`，Compose 1.12.0 源码快照](https://android.googlesource.com/platform/frameworks/support/+/963bf914f78b389bdddef0da7f36bee19d897274/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt)：`dispatchDraw()`、`AndroidOwner:draw` 与待更新图形层。
- [`Canvas.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/Canvas.kt)：保留旧版 `Canvas` 实现出处。
- [`DrawModifier.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/draw/DrawModifier.kt)：保留旧版绘制节点出处。
- [`CanvasDrawScope.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/drawscope/CanvasDrawScope.kt)：保留旧版 Paint 复用出处。
- [`AndroidCanvas.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/AndroidCanvas.android.kt)：保留旧版 Canvas 包装出处。
- [`GraphicsLayerModifier.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/commonMain/kotlin/androidx/compose/ui/graphics/GraphicsLayerModifier.kt)：保留旧版图形层 Modifier 出处。
- [`GraphicsLayerV29.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayerV29.android.kt)：保留旧版 Android 图形层出处。
- [`AndroidComposeView.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt)：保留旧版宿主 View 出处。
- [Android hardware acceleration](https://developer.android.com/topic/performance/hardware-accel)：Compose 硬件加速与透明度开销。[Hardware acceleration (Views)](https://developer.android.com/topic/performance/views/hardware-accel-views)：View 的 display list、硬件图层与 `saveLayer()` 的使用范围。
- [`RecordingCanvas.java`（`android-17.0.0_r1`）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/RecordingCanvas.java)：Android 17 framework 硬件绘制录制入口。
- [`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp) 与 [`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp)：UI Thread 到 RenderThread 的同步、树准备与绘制。
- [Skia OpenGL 后端](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp) 与 [Skia Vulkan 后端](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp)：Android 17 中并存的两套 HWUI 实现。
- [FrameTimingMetric](https://developer.android.com/reference/androidx/benchmark/macro/FrameTimingMetric) 与 [FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)：帧回归 metric 和 App/SF 时序分析。
- [Baseline Profiles overview](https://developer.android.com/topic/performance/baselineprofiles/overview)：ART AOT 覆盖范围与 Profile Installer 的局限。
- [`Bitmap.Config.HARDWARE`](https://developer.android.com/reference/android/graphics/Bitmap.Config#HARDWARE)：Hardware Bitmap 的不可变与只读显示语义。
- [`CanvasFrontBufferedRenderer`](https://developer.android.com/reference/androidx/graphics/lowlatency/CanvasFrontBufferedRenderer)：SurfaceView front/multi-buffer 低延迟绘制路径。
- [Android common kernel（`android17-6.18-2026-06_r6`）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/)：内核基线；Compose Canvas 没有专属 kernel API。

### 旧版本参考锚点

以下链接保留用于核对 Compose 1.11.4、BOM 2026.06.00 到 1.12.0 的实现差异；正文版本结论仍以文中说明为准。

- [`Canvas.kt`，Compose 1.11.4 源码快照](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/Canvas.kt)
- [`CanvasDrawScope.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/commonMain/kotlin/androidx/compose/ui/graphics/drawscope/CanvasDrawScope.kt)
- [`AndroidCanvas.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/AndroidCanvas.android.kt)
- [`GraphicsLayerV29.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui-graphics/src/androidMain/kotlin/androidx/compose/ui/graphics/layer/GraphicsLayerV29.android.kt)
- [`AndroidComposeView.android.kt`](https://android.googlesource.com/platform/frameworks/support/+/854220f44ea8ea80fee824a6c5a045f39bede289/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeView.android.kt)
