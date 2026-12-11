---
title: Flutter 渲染管线：Engine、Impeller 与 Surface
chapter: '13.7'
section: '13.7'
status: finalized
applicable_versions: Flutter 3.32 stable+（Merged Platform Model 主路径） / Flutter 3.27+（Android API 29+ Impeller 默认） / Flutter 3.44+（HCPP experimental opt-in） / Android 10-17
tags:
  - flutter
  - impeller
  - skia
  - fluttersurfaceview
  - fluttertextureview
  - flutterimageview
  - surfaceproducer
  - platformview
related_chapters:
- '13.3'
- '13.9'
- '2.1'
- '2.3'
- '2.4'
- '7.1'
- '22.3'
sources:
- type: internal-reference
  path: rendering_pipelines/S10_flutter_type.md
  role: Flutter root、external texture、PlatformView、fence、Perfetto 与版本边界
- type: internal-reference
  path: S10_flutter_architecture/source.md
  role: Flutter framework、engine、embedder 与 Android 显示架构
- type: internal-reference
  path: S10_flutter_engine_threads_architecture/source.md
  role: platform、Dart UI、Raster、IO 与 GPU 线程关系
- type: internal-reference
  path: S10_flutter_surface_render_mode_pipeline/source.md
  role: FlutterSurfaceView 独立 Surface 输出
- type: internal-reference
  path: S10_flutter_texture_render_mode_pipeline/source.md
  role: FlutterTextureView、SurfaceTexture 与宿主 HWUI 消费
- type: internal-reference
  path: S10_flutter_imageview_pipeline/source.md
  role: FlutterImageView、ImageReader 与宿主 Canvas/HWUI
- type: internal-reference
  path: S10_flutter_plugin_surfaceproducer_pipeline/source.md
  role: 插件 external texture 与 SurfaceProducer backing
- type: internal-reference
  path: S10_flutter_platformview_texturelayer_pipeline/source.md
  role: TLHC 与 VirtualDisplay 中转路径
- type: internal-reference
  path: S10_flutter_platformview_hybrid_composition_pipeline/source.md
  role: 原始 Hybrid Composition 的 ImageReader 与宿主层级
- type: internal-reference
  path: S10_flutter_hcpp_overlay_optimization_pipeline/source.md
  role: HCPP SurfaceControl、overlay 与 transaction synchronization
- type: official
  path: https://docs.flutter.dev/resources/architectural-overview
  role: Flutter 3.29 起 Android/iOS UI 与 platform thread 合并口径
- type: official
  path: https://github.com/flutter/flutter/issues/150525
  role: Flutter 3.32 stable 默认合并线程与 opt-out 的维护者说明
- type: official
  path: https://docs.flutter.dev/perf/impeller
  role: Flutter 3.27、Android API 29+ Impeller 默认范围与回退
- type: official
  path: https://docs.flutter.dev/platform-integration/android/platform-views
  role: TLHC、HC、HCPP 版本、条件、限制与回退
- type: official
  path: https://docs.flutter.dev/release/breaking-changes/android-surface-plugins
  role: SurfaceProducer 3.24 稳定边界、生命周期与 crop/rotation 迁移
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/vsync_waiter_android.cc
  role: NDK Choreographer 优先、Java VsyncWaiter 回退与 PlatformVsync
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/common/vsync_waiter.cc
  role: VsyncFireCallback、VsyncProcessCallback 与 UI task runner
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/common/rasterizer.cc
  role: Rasterizer::DoDraw 与 Rasterizer::DrawToSurfaces
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/android/FlutterActivity.java
  role: opaque/transparent BackgroundMode 的默认 root RenderMode
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/renderer/FlutterRenderer.java
  role: SurfaceProducer backing、ImageReader fence、surface swap 与 texture 注册
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/view/TextureRegistry.java
  role: SurfaceLifecycle、callback 与 handlesCropAndRotation 契约
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/plugin/platform/PlatformViewsController.java
  role: TLHC、VD、HC、FlutterImageView 与 overlay
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/plugin/platform/PlatformViewsController2.java
  role: HCPP SurfaceControl.Transaction、root control 与 overlay
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/android_context_dynamic_impeller.cc
  role: Impeller Vulkan 到 Impeller OpenGLES 的动态回退
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/renderer/backend/vulkan/pipeline_cache_data_vk.cc
  role: Vulkan pipeline cache 文件名、设备与驱动兼容校验
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java
  role: SurfaceTexture frame available、TextureLayer 更新与宿主绘制
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/SurfaceView.java
  role: 独立 child Surface、生命周期与 SurfaceControl
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
  role: buffer latch、composition 与 display present
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c
  role: 跨设备共享 buffer 基础
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c
  role: fence signal、callback 与 wait
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c
  role: dma-fence 的 sync_file fd 接口
- type: source
  path: https://github.com/flutter/flutter/tree/3.44.8/engine/src/flutter/shell/platform/android
- type: source
  path: https://github.com/flutter/flutter/tree/3.44.8/engine/src/flutter/impeller
- type: source
  path: https://github.com/flutter/flutter/blob/3.44.8/engine/src/flutter/shell/platform/android/flutter_main.cc
- type: source
  path: https://github.com/flutter/flutter/blob/3.44.8/engine/src/flutter/shell/platform/android/android_context_dynamic_impeller.cc
- type: official
  path: https://docs.flutter.dev/resources/architectural-overview
- type: official
  path: https://docs.flutter.dev/perf/impeller
- type: official
  path: https://docs.flutter.dev/platform-integration/android/platform-views
- type: official
  path: https://github.com/flutter/flutter/issues/150525
- type: official
  path: https://source.android.com/docs/core/graphics/implement-vulkan
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/
- type: material
  path: rendering_pipelines/S10_flutter_type.md
- type: material
  path: https://juejin.cn/post/7698709811564068915
  role: iOS 文字灰度与字距对照；不外推 Android 像素统计
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/typographer/backends/skia/typographer_context_skia.cc
  role: Skia 字形绘制、CPU 位图与 atlas 上传
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/entity/shaders/glyph_atlas.frag
  role: atlas 采样与文字颜色应用
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/skia/BUILD.gn
  role: A8 Gamma 编译宏与固定 Gamma/Contrast 分支
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/typographer/font_glyph_pair.h
  role: ComputeTone 的 macOS 与 iOS 平台边界
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/packages/flutter/lib/src/cupertino/text_theme.dart
  role: Cupertino 默认正文的字号与字距
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/packages/flutter/lib/src/widgets/text.dart
  role: Text.build 对 DefaultTextStyle 的继承与合并
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/DEPS
  role: 固定 Skia revision
- type: skia
  path: https://github.com/google/skia/blob/6ecffccd32d5ab4f2818a4d5f0c4744e2fa97560/src/ports/SkScalerContext_mac_ct.cpp
  role: CoreGraphics 字形像素与 A8 preblend 查表
- type: skia
  path: https://github.com/google/skia/blob/6ecffccd32d5ab4f2818a4d5f0c4744e2fa97560/src/core/SkMaskGamma.h
  role: 灰度校正表每行 256 项
- type: skia
  path: https://github.com/google/skia/blob/6ecffccd32d5ab4f2818a4d5f0c4744e2fa97560/gn/skia.gni
  role: fixed Gamma 的 Android 默认值
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/flutter_main.cc
  role: 软件渲染与 Impeller 配置冲突的 fatal check 及 renderer 选择
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/fml/logging.h
  role: FML_CHECK 的 fatal 日志语义
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/fml/logging.cc
  role: fatal 日志触发 KillProcess 与 abort
- type: flutter
  path: https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/renderer/backend/vulkan/swapchain/ahb/ahb_swapchain_impl_vk.cc
  role: transaction completion、previous release fence 与 AHB 池复用
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/include/android/surface_control.h
  role: OnComplete 与 previous release fence 契约，以及 API 36 起推荐的 buffer release 回调
last_body_apply_at: '2026-11-19T07:18:20+08:00'
last_deep_review_at: '2026-11-19T08:43:19+08:00'
last_review_finalize_at: '2026-11-19T10:18:40+08:00'
last_source_verified_at: '2026-11-19'
verification_scope_note: 静态核对固定 Flutter commit、DEPS 锁定的 Skia revision、Android 17 显示源码和 android17-6.18 同步基础；核对官方 PlatformView 启用与限制、SurfaceProducer 迁移、DevTools 和 Channel 文档。覆盖线程与 VSync、root/外部纹理、renderer 回退与软件渲染冲突、HC/HCPP 事务与 buffer 回收、文字子路径。未做设备运行、iOS 像素复现或性能测量。
last_verified_against: Flutter official docs source snapshots verified 2026-11-19 (architecture, Impeller, Android platform views, SurfaceProducer migration and breaking-change notices, DevTools, platform channels) / Flutter commit 8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2 (Android task runners, VSync, Animator, Rasterizer, embedding, SurfaceProducer, renderer selection, Impeller cache, PlatformViewsController/2, HCPP transactions and AHB recycling) / Flutter 3.44.8 MediaTek backend-selection contrast / DEPS-pinned Skia 6ecffccd32d5ab4f2818a4d5f0c4744e2fa97560 (glyph preblend and gamma configuration) / android-17.0.0_r1 (TextureView, SurfaceView, SurfaceFlinger, HWComposer, CompositionEngine Output, surface_control.h) / android17-6.18-2026-06_r6 (dma-buf, dma-fence, sync_file) / Perfetto FrameTimeline and Dart Timeline API docs
last_verified: '2026-11-19'
confidence: high
last_idle_audit_at: '2026-07-29T22:35:32+08:00'
consolidated_from:
- src/part2-performance/ch13-rendering-pipelines/12-flutter-rendering.md
- src/part1-fundamentals/ch02-rendering/08-flutter-rendering.md
---

# Flutter 渲染管线：Engine、Impeller 与 Surface

Flutter 在 Android 上既遵循平台的 VSync、Surface 与合成规则，Engine、Dart isolate 和 Impeller 又各有自己的调度节奏。我们定位 Flutter 掉帧时，先确认当前 RenderMode 和 external texture 路径，再把 UI、Raster、平台线程与显示帧的时间线逐段对齐。

> 源码基线：Flutter engine commit `8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2`；AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

## 为什么 Flutter 的渲染链需要单独分析

Flutter framework 在 Dart 侧完成 widget 更新、layout、paint 和 scene 构建；Android View 体系主要负责承载 `FlutterView`、处理输入与生命周期、嵌入 PlatformView，以及提供最终输出对象。所以我们排查原生 View 页面时常用的 `ViewRootImpl.performTraversals()` → HWUI `DrawFrame` 观察法，带进 Flutter 页面能覆盖的只是其中一部分链路。

排查 Flutter 卡顿时，至少要分四段来看：

1. platform/Dart UI work 是否按时生成 scene；
2. Raster thread 是否按时把 layer tree/display list 转换为 GPU 工作；
3. Flutter root、external texture 和 PlatformView 分别写入什么 Android 对象；
4. SurfaceFlinger 是否按时 latch（选中用于本次合成）对应 buffer，并完成本次 Display present。

这条链路分段推进：Dart frame callback 返回时，本轮 scene 未必已经提交；framework 交出 scene、Raster CPU 工作结束时，画面有没有显示，要由后半段回答。后半段走哪条路，取决于 Root RenderMode、PlatformView 策略、GPU 完成和宿主窗口的消费节奏，所以取证也要跟着分段走。


## Android 与 Flutter 的两套版本坐标

分析要用两套互相独立的版本坐标：

- Android 平台：Android 17/API 37/`android-17.0.0_r1`；
- kernel：`android17-6.18-2026-06_r6`；
- Flutter：官方版本号、App 携带的 engine revision（引擎代码版本）、Impeller backend 和插件版本。

Flutter framework、engine 和 Android embedding 都不属于 AOSP，系统升到 Android 17 也不会更新它们，同一台设备上可以同时运行携带不同 Flutter engine 的 App。这就是两套坐标要分开记的原因：分析报告里除了 “Android 17 + Flutter”，还要写明决定线程、renderer 和嵌入行为的 engine 版本信息。


### 三条容易混淆的 Flutter 版本线

| 能力 | 可靠边界 | 分析口径 |
|---|---|---|
| UI 与 platform thread 合并 | Flutter 3.27 release notes 已出现 Android/iOS 支持；当前架构文档写 3.29 起合并；Flutter issue #150525 的维护者更新则写 3.32 stable 起默认合并并可 opt-out | 以 3.32 stable+ 作为保守的默认合并基线；3.29—3.31 按 engine revision 和启动配置核对 |
| Android 默认启用 Impeller | Flutter 3.27，Android API 29+ | API 29+ 仍要核对 Impeller 是否被关闭，以及运行时选择 Vulkan 还是 GLES |
| HCPP | Flutter 3.44 起提供，当前为实验性 opt-in（显式选择加入） | 还需 Android API 34+、Impeller、Vulkan 和运行时 SurfaceControl swapchain 可用 |

本文以 3.32 stable 的默认合并模型为主线，与 issue #150525 的维护者说明一致；架构文档把合并起点写为 3.29。两者一个讲合并从哪个版本开始出现，一个讲默认从哪个版本开启。落到 3.29—3.31、定制 engine 或显式配置的 App 上，我们记录实际 revision，并在 Perfetto 中确认 Dart UI work 与平台回调的 tid；后续 engine 是否保留相同 opt-out，也以当时的实际配置为准。[来源：线程合并说明](https://github.com/flutter/flutter/issues/150525)


## 一帧的公共前半段

我们先用下图概括普通 Flutter 帧从 VSync 调度到显示反馈的关系。Root mode 与 PlatformView 决定 target 获取、绘制和提交方式，这些选择在 Raster 工作开始前或其内部就已生效；图中把下游分叉画在提交点只是便于阅读，输出 target 的选择远在 GPU 工作结束之前。

```mermaid
flowchart LR
    Vsync["Android frame callback / VsyncWaiter"] --> Main["UI task runner: 需构建时处理 Dart frame"]
    Main --> Scene["Animator Render / EndFrame: scene pipeline"]
    Main --> Reuse["external texture-only: 可复用上一棵 layer tree"]
    Scene --> Raster["Raster: AcquireFrame / Raster / Submit"]
    Reuse --> Raster
    Raster --> Submit["提交 buffer 与 Producer 完成依赖"]
    Raster --> GPU["GPU 异步执行 / 完成信号"]
    Submit --> RootSurface["普通 surface root: 独立 Surface / BLAST"]
    Submit --> RootTexture["texture / image root: 中间 image"]
    RootTexture --> Host["宿主 HWUI 采样 / App Window 提交"]
    Host --> SF["SF readiness / latch"]
    RootSurface --> SF
    SF --> Read["实际读取前满足各自 acquire 依赖"]
    GPU --> Read
    GPU -->|源 image 读取依赖| Host
    Read --> Compose["HWC: DEVICE / 可选 CLIENT 与显示输出"]
    Compose --> Feedback["display present 反馈"]
```

从提交点往下游看，普通 root 分成两条出口：`FlutterSurfaceView` 通常进入独立 Surface/BLAST layer；`FlutterTextureView` 与 `FlutterImageView` 先形成中间 image，再由宿主 HWUI 采样并生产 App Window buffer。CPU submit 和 GPU 完成可以重叠，SF 的 readiness/latch 与 acquire fence signal 是两个时刻，latch 早于 signal 是允许的。HCPP 的 AHardwareBuffer/SurfaceControl 直接提交分支留在后文单独说明。


### Platform / Dart UI work

Engine 请求帧后，VSync callback 才驱动对应工作，系统 vsync 来一次也未必就要重建一次 Widget tree。需要生成新 scene 时，Dart framework 处理 animation、build、layout 和 paint，`Animator::Render` 按 view id 收集 `LayerTree`，`Animator::EndFrame` 完成 producer continuation，把本轮任务交给 raster pipeline。`Animator::BeginFrame` 先申请 pipeline 空位；失败会记录 `PipelineFull` 并重新请求帧，所以我们读这个 slice 时，要把申请空位的部分和 Dart build 分开看。[来源：Animator](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/common/animator.cc)


在 3.32 stable+ 的主线模型中，UI task runner 与 Android platform task runner 都映射到宿主 Main thread，MethodChannel 回调、Activity 生命周期、输入事件和 Dart frame work 在同一线程上串行竞争：耗时较长的插件回调会推迟 Dart build；过重的 Dart work 也会拖慢平台消息和输入处理。

Raster task runner 通常仍独立。`Rasterizer::Draw()` 从 pipeline 消费任务，随后 `DrawToSurfaces` 逐 view 处理，取得输出 frame，再经 compositor preroll/paint 与 `Submit()` 或 external-view embedder 提交；失败、discard 和 retry 分支有没有走到产出新 buffer，要看这一轮的实际结果。IO task runner 负责图片或资源相关工作，解码、上传与实际使用之间仍可能有跨线程依赖。另有一条捷径：仅 external texture 更新时，`Animator::DrawLastLayerTrees()` 还可以跳过本轮 Dart build，复用先前 layer tree 再绘制。[来源：Rasterizer](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/common/rasterizer.cc)

<!-- gracker-diagram: ed13-07-new-scene-and-texture-reuse -->
![新 scene 先取 pipeline 空位，texture-only 可复用旧树再绘制](../../assets/diagrams/ch13/ed13-07-new-scene-and-texture-reuse.png)

图：VSync callback 来时按需要生成新 scene，不是每个系统 VSync 都重建 Widget。新构建先在 BeginFrame 申请 pipeline 空位，失败 PipelineFull 早退并重请求帧；成功才 Dart animation/build/layout/paint，Render 按 view 收集 LayerTreeTask，EndFrame 有任务才完成 producer continuation。仅 external texture 更新且可复用时 DrawLastLayerTrees 跳过本轮 Dart build，但 Raster 仍采样更新输入、重绘 root。Draw/DrawToSurfaces 的 discard/retry/失败结果须另看，CPU 返回不证明新 buffer 或 GPU 完成。

### 两种“线程合并”

Flutter Android 上，“线程合并”这个词出现在两个不同的语境里：

- 新版 engine 的 UI + platform 合并：Dart UI work 与 Android 平台工作共享 Main thread，Raster thread 通常保持独立；
- 原始 HC 的 raster + platform 动态合并：embedder 在出现 platform layers 时使用 `MergeWithLease()`，把 raster tasks 转到 platform 线程，并可能先 skip/retry；在 UI 已与 platform 合并的模型下，才形成三类工作共享 Main 的竞争。它协调的是 task queue，Raster thread 本身一直都在。
- HCPP 的 embedder 明确返回 `SupportsDynamicThreadMerging() == false`；它仍有平台任务、事务同步和可能的初始化等待，线程模型要按它自己的实现来读。

所以在 trace 或文档里看到 “merged thread” 时，我们先确认上下文指的是哪一种合并；两者画成同一个线程模型，主线程竞争的来源就会判断错。


### 与原生 Android HWUI 的分工

原生 View 页面的一般路径是：

```text
Choreographer
  → ViewRootImpl traversal
  → View measure / layout / draw
  → RenderNode / DisplayList
  → HWUI RenderThread
  → App Window buffer
```

纯 Flutter 的通常 surface-root 路径里，Widget tree 绘制由 framework 生成 DisplayList、交给 Flutter Raster/GPU 写入目标，绕开了 Android View 的 `performTraversals()` → HWUI RenderThread；宿主 Main 仍处理输入、尺寸和生命周期，texture/image root、PlatformView 和宿主原生 UI 还可能把 View traversal/HWUI 重新带回来。“Flutter 自绘”说的是 Widget 这一层，窗口里 Android traversal 的部分照常存在。


两条路径仍共享 Android 显示后半段：

- 通常 root 通过 `Surface`/`ANativeWindow` 接入 BufferQueue/BLAST；HCPP 的 Impeller AHB swapchain 还可用 `SurfaceControl` transaction 直接设置 buffer，与传统 dequeue/queue 链是两种提交方式；
- SurfaceFlinger 按 readiness 规则采纳/latch 可见 layer 的 buffer；条件允许时可 latch 尚未 signal 的 acquire fence，但实际读取仍须满足对应写入依赖；
- SF/HWC 为各 Layer 确定合成类型；DEVICE 路径由显示硬件处理，使用 CLIENT 时由 RenderEngine 生成 client target。`presentOrValidate` 还可能走快速 present，validate 或 RenderEngine 是否出现由当帧合成类型决定；
- 再往底层是内核侧的三个基本件：dma-buf 在进程和设备之间共享 buffer，dma-fence 记录异步硬件工作是否完成，sync_file 把 fence 封装成可跨进程传递的文件描述符。

PlatformView、`RenderMode.texture`、`RenderMode.image` 和宿主 Android UI 会把 ViewRoot/HWUI 重新带回来，上面的分工说的是纯 Flutter root 主路径。

## Flutter 怎样接入 Android VSync

VSync 从哪里进来？`VsyncWaiterAndroid::AwaitVSync()` 先判断 NDK `AChoreographer` 是否可用：符号可用时，它在 UI task runner 上注册 NDK frame callback；否则退回 platform task runner，调用 Java `VsyncWaiter.asyncWaitForVsync()`，再由 `Choreographer.FrameCallback` 回调 `FlutterJNI.onVsync()`。


两条入口随后汇合到 `VsyncWaiter::FireCallback()`，由 `VsyncFireCallback` flow 关联到 UI task runner 上的 `VsyncProcessCallback`，回调再按需要进入 `Animator::BeginFrame` 或 `DrawLastLayerTrees`。NDK 路径用 frame start 加当前刷新周期估计 target；我们把它当 engine 自己的时序记录来读，它和 SF 的 App FrameTimeline token、显示完成时间都还有距离。[来源：VsyncWaiterAndroid](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/vsync_waiter_android.cc)

可以用下面这条调用关系检查 trace，箭头表示逻辑先后，每个 slice 未必紧挨着出现：

<!-- gracker-diagram: ed13-07-vsync-ingress-and-runner-queue -->
![NDK / Java VSync 汇入 UI runner 后仍会排队](../../assets/diagrams/ch13/ed13-07-vsync-ingress-and-runner-queue.png)

图：AwaitVSync 按 NDK AChoreographer 符号是否可用选择入口：可用时在 UI runner 注册 NDK frame callback，否则在 platform runner 经 Java Choreographer/JNI；两者都经 FireCallback 投递 UI runner 上的 ProcessCallback，按需要 BeginFrame 或 DrawLastLayerTrees。默认 UI/platform 可能同在 Main，图中轨道表示的是事件职责，并不保证是两个不同线程。NDK target 按 frame start + 刷新周期估计，SF token 和显示完成时间要另找。已有任务可以推迟 ProcessCallback，要结合 flow/tid/RunningRunnable 和前序任务看；条长只表示依赖关系，不是实测。

`PlatformVsync` → `VsyncFireCallback` → `VsyncProcessCallback` →（新 scene：`BeginFrame` / `Render` / `EndFrame`；或复用：`DrawLastLayerTrees`）→ Raster task → `Rasterizer::DrawToSurfaces`

我们沿这条链往下读：`PlatformVsync` 已经出现而 `VsyncProcessCallback` 很晚才运行，就查 UI task runner 所在线程的 Running/Runnable 状态和前序任务；`Animator::BeginFrame` 及时开始但 `Animator::Render` 很晚，问题更接近 Dart build/layout/paint；Raster slice 很长，再查 layer、shader、纹理上传和 GPU。

## Root RenderMode：surface、texture、image

`io.flutter.embedding.android.RenderMode` 有 `surface`、`texture` 和 `image` 三个值，描述 Flutter root 内容如何接入 Android View 与显示链路；PlatformView 的合成策略是另一组配置，后面单独讲。

### `RenderMode.surface`

<!-- gracker-diagram: ch13-07-11-surface-lifecycle -->
![FlutterSurfaceView 的输出生命周期](../../assets/diagrams/ch13/ch13-07-11-surface-lifecycle.png)

图：Surface 创建后才连接 renderer，尺寸与销毁回调继续控制 target 生命周期。 连接 Surface 不保证立即有 buffer；HCPP 还可能在其下建立 AHB/control 输出。

`FlutterSurfaceView` 持有 `SurfaceHolder`。`surfaceCreated()` 之后，embedding 把 `Surface` 交给 `FlutterRenderer.startRenderingToSurface()`，engine 直接向该 Producer target 渲染。SurfaceView 对应独立 child layer，SurfaceFlinger 可以直接观察该 layer 的 buffer 更新。

这条路径少一次宿主 HWUI 的纹理采样，适合不透明的全屏 Flutter 页面；我们为独立 layer 付出的代价是：

- 叠放位置受限，普通 View 那种自由夹在两个 Android View 之间的做法，在这里做不到；
- 任意 rotation、复杂 clip 与普通 View 的行为有差别；不过 Android 7+ 已同步平移/缩放，Android 14+ 支持任意 alpha，只是 alpha 的作用对象受 Surface 的 composition order 影响，写结论时要逐项核对；
- Surface 创建、尺寸变化、暂停和销毁必须与 engine target 切换同步；
- z-order 调整会改变 SurfaceFlinger layer 关系。

透明 SurfaceView 是特殊配置。`FlutterSurfaceView(renderTransparently=true)` 会设置透明 pixel format，并调用 `setZOrderOnTop(true)`；而 `FlutterActivity` 使用透明背景时，默认选择的是 `RenderMode.texture`。透明页面实际走哪条路，看默认映射和对象树。


### `RenderMode.texture`


`FlutterTextureView` 把底层 `SurfaceTexture` 包装成 `Surface`，再交给 `FlutterRenderer`。Flutter Raster/GPU 先生成 SurfaceTexture image，宿主 HWUI 随后把它作为 `TextureLayer` 采样并绘入 App Window buffer。

`TextureView` 的 frame-available 回调标记 layer 需要更新并 `invalidate()`。宿主 Main 的 `TextureView.draw()` 通过 `RecordingCanvas.drawTextureLayer()` 记录绘制，纹理的实际消费与窗口像素的生产发生在后续的宿主 HWUI/RenderThread/GPU；Java `draw()` 返回的只是绘制记录，纹理读取要看后面几段。这也要求硬件加速窗口，软件 Canvas 下不会显示 TextureView 内容。[来源：TextureView](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/TextureView.java)

这条路径有两段独立的生产/消费节奏：


1. Flutter Producer 让 SurfaceTexture 获得新 image；
2. 宿主 Main/RenderThread 在窗口帧中消费它并提交 App Window buffer。

TextureView 便于参与普通 View 的 alpha、rotation、scale、clip 和 z-order，也增加宿主 traversal、HWUI 采样与同步成本。Flutter Raster CPU 已提交而显示仍晚时，我们继续查输入 image 的 GPU 完成依赖、`TextureView#draw()`、宿主 `DrawFrame`、窗口 queue 与显示后段；Raster slice 结束只推进到提交这一步，根因在哪一段要看后续环节。

### `RenderMode.image`

`FlutterImageView` 使用 `ImageReader` 接收 engine 输出，再在 `onDraw()` 中把 image 绘回 Android Canvas。它主要服务 Hybrid Composition 的 root/overlay 转换和少数 embedding 场景，常规页面默认不会使用这一模式。

API 29+ 上，它会取得 `Image.getHardwareBuffer()`，再用 `Bitmap.wrapHardwareBuffer()` 包装为 hardware bitmap，避开 pre-29 分支的逐像素 CPU copy；ImageReader acquire、image 生命周期管理、Canvas/HWUI 采样和宿主窗口提交这些成本仍然在，这条路径省掉的只是 copy 这一段。


### `FlutterActivity` 的默认选择

| `BackgroundMode` | 默认 `RenderMode` | 承载对象 |
|---|---|---|
| `opaque` | `surface` | `FlutterSurfaceView` |
| `transparent` | `texture` | `FlutterTextureView` |

这一映射来自 `FlutterActivity.getRenderMode()`。`FlutterFragment`、add-to-app 或直接构造 `FlutterView` 时，调用方可能显式选择其他模式，诊断时我们从对象树确认实际选择。


### Root 模式对照

<!-- gracker-diagram: ed13-07-ordinary-root-targets-and-host-consumption -->
![普通 root 三种模式：独立 Surface 或中间 image 再由宿主生产窗口](../../assets/diagrams/ch13/ed13-07-ordinary-root-targets-and-host-consumption.png)

图：只描述普通 root，HCPP 的 AHB/SurfaceControl 分支另见专图。target 在绘制前或绘制中就选定，远在 GPU 完成之前。surface 模式由 FlutterSurfaceView/SurfaceHolder 把 Surface 交给 engine，成为独立 child layer，宿主 RenderThread 不采样 root，但宿主 Main 的输入和生命周期仍然影响它。texture 模式用 SurfaceTexture 包装 Surface，frame-available 在 attach 的 handler 上触发 update/invalidate；宿主 Main 的 RecordingCanvas.drawTextureLayer 只做记录，宿主 RenderThread/GPU 满足源 image 依赖后才采样、生产 App Window buffer 和新的完成 fence，并且需要硬件加速窗口。image 模式用 ImageReader acquireLatest，API 29+ 走 HardwareBuffer→wrapHardwareBuffer，pre-29 走 copyPixelsFromBuffer；Canvas/HWUI 绘回宿主、image 生命周期和窗口成本都还在，可能跳过中间 image。两段生产的帧率不保证一一对应，按 buffer/texture/token 的映射追踪；普通 Flutter 自绘也不会消除宿主自身的 traversal。

| Root mode | 中间对象 | SurfaceFlinger 侧主要对象 | 常见等待 |
|---|---|---|---|
| `surface` | 独立 Surface buffer | Flutter root child layer | dequeue、GPU completion fence、SF latch |
| `texture` | SurfaceTexture image | Host App Window | image ready、host invalidate/draw、HWUI sample、window queue |
| `image` | ImageReader image | Host App Window | image acquire、HardwareBuffer/Bitmap 包装、Canvas/HWUI、window queue |

## External texture 与 `SurfaceProducer`

相机、视频或 native renderer 可以通过 `TextureRegistry` 向 Flutter scene 提供 external texture。插件 Producer 先写入 Android `Surface`，Flutter Raster 在生成 root scene 时采样该 image，随后仍按 root RenderMode 输出最终内容。

这会形成两个生产阶段：


- 插件侧生成 camera、codec 或 native graphics buffer；
- Flutter engine 采样 external texture，再生产 root buffer。

插件帧率与 Flutter 帧率可以不同：相机 buffer ready 只说明输入可供消费，Flutter 是否已经采样要看它自己的帧；Flutter 触发新帧时，插件也可能还没送来新 image。所以两段节奏要放在一起看。

`FlutterRenderer.createSurfaceProducer()` 的选择规则很明确：


- 未强制使用 GL texture、API 29+ 且设备不在已知 HardwareBuffer 缺陷列表时，使用 `ImageReaderSurfaceProducer`；
- 其他情况使用 `SurfaceTextureSurfaceProducer`。

`TextureRegistry.SurfaceProducer` 在 Flutter 3.22 进入源码，官方迁移文档把 3.24 定为插件可以采用的最低稳定版本。`onSurfaceAvailable()` 与 `handlesCropAndRotation()` 的新契约在 3.27 提供；3.29 用销毁前通知的 `onSurfaceCleanup()` 取代了旧的 `onSurfaceDestroyed()`——3.28 及更早的旧回调要等 Surface 销毁后才触发，想在销毁前停止绘制，靠的是新回调。所以排查一个插件时，我们先看它声明的 Flutter 最低版本和实际实现的回调：旧插件的行为按它发布时的契约查，当前 API 文档只覆盖当前版本。[来源：Surface 插件迁移说明](https://docs.flutter.dev/release/breaking-changes/android-surface-plugins)

`createSurfaceProducer()` 默认采用 `SurfaceLifecycle.manual`。实现上只有请求 `resetInBackground` 且选中 ImageReader backing 时，才注册内存压力清理回调；`onSurfaceCleanup()` 在清理前通知调用方停用旧 Surface，恢复后再取得新 Surface。`SurfaceTextureSurfaceProducer.setCallback()` 是空实现。`getSurface()` 的契约要求按需重新取得，resize/重建后以重新取得的 Surface 为准；callback 出现与否跟随 backing 实现，resize 后没有 callback 也属正常。[来源：TextureRegistry](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/view/TextureRegistry.java)


插件还要检查 `handlesCropAndRotation()`：ImageReader backing 返回 `false`，SurfaceTexture backing 返回 `true`。相机画面方向或裁剪出错时，我们先查插件有没有遵守该契约，再考虑 SurfaceFlinger transform。

<!-- gracker-diagram: ed13-07-surfaceproducer-backing-lifecycle-and-transform -->
![SurfaceProducer 的 backing 决定通知与 crop / rotation 契约](../../assets/diagrams/ch13/ed13-07-surfaceproducer-backing-lifecycle-and-transform.png)

图：选择规则：未强制使用 GL texture、API 29+ 且设备不在已知 HardwareBuffer 缺陷列表里才用 ImageReader，否则用 SurfaceTexture；这个选择独立于 root mode、renderer backend 和 HC/VD fallback。默认 manual；只有 ImageReader 加 resetInBackground 才注册内存压力回调，cleanup 前停用旧 Surface，恢复后再 getSurface；SurfaceTexture 的 setCallback 是空实现，同一通知等不到。getSurface 按需重新取得，resize/重建后使用新对象，resize 后没有 callback 也正常。ImageReader 的 handlesCropAndRotation=false，插件按传感器、设备和输出自行处理；SurfaceTexture 返回 true，按它的变换契约来，避免重复处理；插件版本要符合 SurfaceProducer/API 回调的演进，旧版本按自己当时的契约。

在 Perfetto 中分析 external texture 卡顿时，分别记录 texture id、插件输入队列、engine frame 与 root buffer。中间 texture 通常只在 Flutter 内部被采样，在 SF layer tree 里往往找不到对应 layer。ImageReader producer 在 API 33+ 的 `acquireLatestImage()` 路径还会调用 `Image.getFence().awaitForever()`，这可能形成 Raster 调用链中的 CPU 等待；API 29–32 缺少同一 Java fence API，这个调用名只到 33+ 为止。安全读取依赖要按 backing 与 backend 分别看。[来源：FlutterRenderer](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/renderer/FlutterRenderer.java)

<!-- gracker-diagram: ed13-07-external-input-and-raster-fence-wait -->
![外部输入先被 Flutter 采样，ImageReader API33+ 可在 CPU 等 fence](../../assets/diagrams/ch13/ed13-07-external-input-and-raster-fence-wait.png)

图：camera、codec 或 native 先写插件 Surface，提供 texture image；Flutter Raster 采样后另外生产 root buffer。输入帧和 Flutter/display 帧不一一对应，中间 texture 通常没有独立的 SF layer。ImageReader producer 在 API 33+ 的 acquireLatestImage 里调用 Image.getFence().awaitForever，可能阻塞 Raster 调用链；API 29–32 没有同名的 Java API，不表示就没有同步依赖，其他 backing/backend 分别查。取得 HardwareBuffer 后仍有导入、layout 和采样依赖。仅 texture 更新时可复用 layer tree，但仍重绘 root，最终显示按 root mode 继续走宿主或独立 layer。

## Impeller 与 Skia：先辨认 renderer，再讨论成本

讨论 Impeller 与 Skia 的成本之前，我们先把两件事分开：renderer 是 Impeller 还是 Skia，backend 是 Vulkan 还是 GLES。Flutter 3.27 起在 Android API 29+ 默认启用 Impeller，而运行时的选择比“Vulkan 不可用就改用 Skia”这句经验之谈多几个分支：


1. 通常构建中，Impeller 启用、API 29+ 且不是 Vivante workaround 分支时，`SelectedRenderingAPI()` 返回动态选择；非 release 还支持显式指定 GLES/Vulkan，需与默认 autoselect 区分；
2. `AndroidContextDynamicImpeller` 尝试创建 Vulkan context；
3. 模拟器、已知问题 SoC、缺失能力或无效 Vulkan context 会让它改用 **Impeller OpenGLES**；
4. 默认选择中的低 API、显式关闭 Impeller 或 Vivante workaround 可进入 Skia GLES；在 `!SLIMPELLER` 构建中，同时启用软件渲染与 Impeller 会触发 `FML_CHECK`，随后调用 `abort()` 终止进程。排查这种启动失败时，应先核对配置；需要软件渲染时显式关闭 Impeller。`SLIMPELLER` 等构建条件也会改变可选路径。[来源：FlutterMain](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/flutter_main.cc#L267-L302)、[FML fatal 处理](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/fml/logging.cc#L185-L199)

所以报告里要把 renderer 与 backend 分开记录：`Impeller/Vulkan`、`Impeller/OpenGLES` 或 `Skia/OpenGLES`——没有 Vulkan backend 时，也可能正在用 Impeller GLES。revision 同样要记下来：这个 commit 对 MediaTek 优先读取 `ro.vendor.build.version.sdk`，缺失时用 OS API，以有效 API `< 32` 避让 Vulkan；`3.44.8` 对照则用设备 API `< 31` 避让。vendor/engine 条件要按 revision 逐个看，OS 版本新旧替代不了。[来源：固定 commit](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/android_context_dynamic_impeller.cc)、[3.44.8 对照](https://github.com/flutter/flutter/blob/3.44.8/engine/src/flutter/shell/platform/android/android_context_dynamic_impeller.cc)

<!-- gracker-diagram: ed13-07-renderer-backend-and-mediatek-revision -->
![Renderer 与 backend 分开选择，MediaTek 避让条件再按 revision 核对](../../assets/diagrams/ch13/ed13-07-renderer-backend-and-mediatek-revision.png)

图：通常构建里，Impeller 启用、API 29+ 且不是 Vivante workaround 时才动态选择；非 release 构建里强制 backend、SLIMPELLER 编译条件这些另查。动态 context 先尝试 Vulkan，模拟器、已知问题 SoC、缺能力或无效 context 可能转到 Impeller GLES；低 API、关闭 Impeller 或 Vivante 可走 Skia GLES；!SLIMPELLER 构建同时启用 software 与 Impeller 会触发 FML_CHECK 并终止进程。MediaTek 属性存在时，这个 commit 优先读 vendor SDK，缺失就用 OS API，有效 API<32 避让；3.44.8 对照用设备 API<31。所以 Android 17 推不出现场用的是哪个 backend。图画的是通常分支，没有穷尽全部构建配置；Vulkan 不可用时，也未必是 Skia。

### Impeller 解决了什么

Impeller 的 shader 资产在 engine 构建期生成并打包。Android Vulkan context 会把编入二进制的 shader mappings 交给 `ContextVK::Create()`，同时把 App cache directory 传给 pipeline cache。Vulkan cache 文件名是 `flutter.impeller.vkcache`，读取时会校验 driver version、vendor/device id、ABI 和 pipeline cache UUID，避免复用不兼容的数据。

<!-- gracker-diagram: ch13-07-25-impeller-cache -->
![离线 shader 与运行时 pipeline cache](../../assets/diagrams/ch13/ch13-07-25-impeller-cache.png)

图：编入 shader 资产并重载兼容的磁盘 cache，减少重复工作。 cache 有 driver/device/ABI/UUID 校验，首次 pipeline 创建与 GPU 像素工作仍按实际发生计。

这些设计减少了不可预测的运行时 shader 工作，也让同一 App 的后续进程能从磁盘重载兼容的 Vulkan pipeline cache；cache 归单个 App 自己使用，并发进程之间的自动同步不在承诺之内。下面这些成本仍会留在路径上：


- blur、saveLayer、overdraw 与大面积半透明带来的像素成本；
- 大图解码、上传与 external texture 同步；
- 首次创建尚未命中的 pipeline；
- GPU 频率、带宽、thermal throttling（温控降频）和驱动 fence wait。

至于具体的 shader 变体数量、毫秒耗时、帧率跌幅以及特定 GPU 的 cache 命中率，目前都没有一手基准支持，我们写报告时先按未知数处理；本节讲的只是源码能证明的编译、选择与缓存机制。

### Impeller 的文字仍会用到 Skia

启用 Impeller 后，字形生成仍可能经过 Skia。`TypographerContextSkia` 用 `SkCanvas::drawGlyphs()` 把字形画入 CPU 位图，再通过 blit 上传到 Glyph Atlas（字形纹理缓存）；文字 shader 随后采样 atlas 绘制文字。Renderer 与字形栅格化是两层选择；看到 Impeller 时，Skia 对文字像素的影响还要单独看。[已验证: [typographer_context_skia.cc](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/typographer/backends/skia/typographer_context_skia.cc#L253-L376)、[glyph_atlas.frag](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/entity/shaders/glyph_atlas.frag#L25-L49)]

[iOS 文字对照材料](https://juejin.cn/post/7698709811564068915)给出了一个具体例子：CoreGraphics 生成字形像素后，Skia 的灰度处理仍会改变进入 atlas 的覆盖率。`skia/BUILD.gn` 定义了 `SK_GAMMA_APPLY_TO_A8`；其 DEPS 锁定的 Skia revision `6ecffccd32d5ab4f2818a4d5f0c4744e2fa97560` 中，Apple 字形路径在 A8 分支按 `fPreBlend.isApplicable()` 决定是否查表，校正表每行有 256 项。这里调整的是覆盖率到灰度值的映射；字形轮廓有没有变细，它证明不了。[来源: 材料 7698709811564068915；已验证: [BUILD.gn](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/skia/BUILD.gn#L84-L94)、[DEPS](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/DEPS#L19)、[SkScalerContext_mac_ct.cpp](https://github.com/google/skia/blob/6ecffccd32d5ab4f2818a4d5f0c4744e2fa97560/src/ports/SkScalerContext_mac_ct.cpp#L464-L519)、[SkMaskGamma.h](https://github.com/google/skia/blob/6ecffccd32d5ab4f2818a4d5f0c4744e2fa97560/src/core/SkMaskGamma.h#L172-L176)]

这条路径按平台分叉。`ComputeTone()` 仅在 macOS 非 iOS 分支区分明暗文字，iOS 返回 `Tone::kDark`；这只描述 atlas 字形的选取，由它推不出屏幕上只能绘制深色文字。另一个构建开关 `skia_use_fixed_gamma_text` 默认跟随 `is_android`，启用后才设置 Gamma 1.4、Contrast 0.0。这组 Android 默认值解释不了 iOS 样本；材料中的 iOS 像素差异，也外推不成 Android 17 的固定损失比例。[已验证: [font_glyph_pair.h](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/typographer/font_glyph_pair.h#L39-L55)、[skia.gni](https://github.com/google/skia/blob/6ecffccd32d5ab4f2818a4d5f0c4744e2fa97560/gn/skia.gni#L54-L58)、[BUILD.gn](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/skia/BUILD.gn#L88-L94)]

做 Flutter 与原生的截图对比时，建议把检查拆开：

- 先固定 engine revision、实际字体、字号、缩放倍率、文字与背景颜色，再比较字形边缘灰度；这些是材料对照成立的条件。
- 行宽、换行或按钮布局不同，再单独看字距。Cupertino 默认正文样式显式设置了 `fontSize: 17.0` 和 `letterSpacing: -0.41`；手写 `TextStyle(fontSize: 17)` 时，要检查实际继承的主题，同样的字距要单独确认。
- 回到 Android 上复现时，使用该 App 的字体、构建配置和截图重新验证。SF Pro、CoreGraphics 与 iOS 原生文字的对照只用于说明这条文字子路径，Android 侧的结论要靠 Android 上的复现结果。

[来源: [材料 7698709811564068915](https://juejin.cn/post/7698709811564068915)；已验证: [Cupertino text_theme.dart](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/packages/flutter/lib/src/cupertino/text_theme.dart#L18-L26)、[Text.build 的样式合并](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/packages/flutter/lib/src/widgets/text.dart#L715-L721)]

## PlatformView：TLHC、HC 与 HCPP

Flutter root RenderMode 与 PlatformView composition mode 是两组配置。一个页面可以使用 `FlutterSurfaceView` 作为 root，同时把 WebView 通过 TLHC 转成 texture；也可以在 HC/HCPP 中同时出现 Flutter image/overlay 和原生 View/Surface。


下面的图用于区分三种 PlatformView 的主要数据流。图中省略输入和无障碍桥接，只关注像素如何进入最终显示链路。

```mermaid
flowchart TD
    NativeView["Android PlatformView"] --> TLHC["TLHC: wrapper HardwareCanvas / texture target"]
    TLHC --> FlutterRaster["Flutter Raster 采样 / root 输出"]
    FlutterRaster --> Root["按实际 root mode 进入独立 layer 或宿主窗口"]
    NativeView --> HCView["HC: 原生 View hierarchy"]
    HCFlutter["HC: FlutterImageView / overlay image"] --> Host["宿主 HWUI / App Window"]
    HCView --> Host
    NativeView --> HCPPView["HCPP 普通 View: 仍在宿主 hierarchy"]
    HCPPView --> Host
    NativeView --> Child["内含 SurfaceView: 独立 child Surface"]
    HCPPRaster["HCPP Impeller: AHB + SurfaceControl transaction"] --> SF["SF: 多 layer 与显示输出"]
    Root --> SF
    Host --> SF
    Child --> SF
    FlutterRaster --> HCFlutter
```

TLHC 把 PlatformView 结果绘入中间 target，交给 Flutter Raster 采样；原始 HC 保留原生 View hierarchy，并用 FlutterImageView/overlay 协调 Flutter 内容。HCPP 则让 Impeller 使用 AHB/SurfaceControl 提交并同步宿主事务，但普通 PlatformView 仍可绘在宿主窗口，只有实际独立 Surface 的对象才对应额外 layer。三者的中间 buffer、线程竞争与 fence 关系，我们分别在下面看。

### Texture Layer Hybrid Composition（TLHC）

`configureForTextureLayerComposition()` 将 PlatformView 放入 `PlatformViewWrapper`；wrapper 的 `draw()` 对 render target 的 Surface 调用 `lockHardwareCanvas()`，将子树画到这个 Canvas，再 `unlockCanvasAndPost()`。普通子树仍由 Android View traversal 驱动，draw 照常执行，只是绘制落点换成了中间 target。render target 按 API/flag 选择 SurfaceProducer、ImageReader 或 SurfaceTexture，SurfaceProducer 内部又有 backing 选择。[来源：PlatformViewWrapper](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/plugin/platform/PlatformViewWrapper.java)

<!-- gracker-diagram: ch13-07-28-tlhc-hardware-canvas -->
![TLHC 中间 target 的生产过程](../../assets/diagrams/ch13/ch13-07-28-tlhc-hardware-canvas.png)

图：Android 子树被投影到 target Surface，再供 Flutter Raster 采样。 TLHC 仍需 Android traversal；Android View 仍是 Android View，只是像素改道中间 target。

是否回退 HC/VD 是更前面的另一项判断：包含不支持 TLHC 的 View 类型时，按创建请求的 `TEXTURE_WITH_HYBRID_FALLBACK` 等模式选择；target backing 的切换属于另一层选择，与 HC/VD fallback 在图上要分开标。


TLHC 的优点是 Flutter transform、clip 和 opacity 更容易保持一致，Flutter Raster 可以把 PlatformView texture 与其他 Flutter 内容一起合成。代价包括中间 buffer、texture acquire、invalidate、输入坐标映射和无障碍桥接。快速滚动 WebView 可能出现抖动；PlatformView 内含 `SurfaceView` 时，如何转接独立 Surface 像素与 accessibility 也更复杂。

文字放大镜还有一个 root 条件：官方文档指出，Flutter 内容未渲染到 `TextureView` 时，TLHC 的 text magnifier 会失效。需要文字放大镜时，应核对 root 是否为 `RenderMode.texture`，同时评估宿主 HWUI 采样成本。[来源：Texture layer 限制](https://docs.flutter.dev/platform-integration/android/platform-views#texture-layer)

### 原始 Hybrid Composition（HC）

HC 会把原生 View 加入 Android View hierarchy。`PlatformViewsController` 在需要同步时调用 `FlutterView.convertToImageView()`，把 Flutter root 临时切换到 `FlutterImageView`；Flutter overlay 也通过 ImageReader-backed View 绘回宿主层级。`FlutterMutatorView` 负责对原生 View 应用位置、变换、裁剪和可见性。


这条路径保留了较完整的原生 View 行为，但增加了 Flutter image、overlay、宿主 View 与 PlatformView 的同步。Flutter 官方文档还指出：

- 原始 HC 会把 raster tasks 动态合并到 platform runner；在 UI/platform 默认合并时，也与 Dart UI、OS message 和主线程插件竞争；
- Android 10 之前每帧存在 graphics memory → main memory → GPU texture 的往返 copy；
- 文档用 Android 10+ “copy 一次”概括相对旧 HC 的改进；固定 `FlutterImageView` 的 API 29+ 实际用 `Bitmap.wrapHardwareBuffer()`，避免 pre-29 的 `copyPixelsFromBuffer()`，后续仍需宿主 GPU 采样写窗口。这句“copy 一次”是概括说法，落到设备上的实际行为以 `FlutterImageView` 的实现为准。

所以在 Android 10+ 上，普通 HC 的形态看源码：Java 主路径仍包含 `convertToImageView()`、ImageReader overlay 和宿主 View hierarchy；把它画成 SurfaceControl 多 Surface 直出，就和源码对不上了。

<!-- gracker-diagram: ed13-07-default-main-and-hc-dynamic-merge -->
![默认 UI/platform 合并与原始 HC 动态迁移 task queue 是两件事](../../assets/diagrams/ch13/ed13-07-default-main-and-hc-dynamic-merge.png)

图：这里按 Flutter 3.32 stable+ 的保守默认，也就是 UI/platform 共用 Main 的模型来画；3.29—3.31、opt-out 或定制 engine 按 revision 和 tid 核对；Raster 通常独立。原始 HC 出现 platform layers 时按 merger 状态走：未合并时 CancelFrame、MergeWithLease、SkipAndRetry，同一棵 layer tree 重试，raster tasks 转到 platform；已合并则延长 lease，必要时切换 surface 重新提交。动态合并的是 task queue，Raster thread 不会销毁；只有默认 Main 已经承载 Dart 时，才形成三类竞争。HCPP 的 SupportsDynamicThreadMerging=false，但仍有平台协调、借用事务和首次 overlay 的初始化等待。

同步开启时，`finishFrame()` 还需确认本帧 root 与所有使用中的 overlay 都 acquire 到 image，才让本帧使用的原生 parent 可见；图像不齐时设为 `GONE`。这项完整性检查与 raster 动态合并是两类机制，overlay 是否准备好，看 image acquire 的结果，与线程是否合并无关。[来源：PlatformViewsController](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/plugin/platform/PlatformViewsController.java)

<!-- gracker-diagram: ch13-07-32-hc-images-ready -->
![HC 的 root 与 overlay 图像完整性检查](../../assets/diagrams/ch13/ch13-07-32-hc-images-ready.png)

图：原始 HC 在帧结束检查所需 image，避免把不完整的 Flutter overlay 与原生 View 混合。 固定同步开启时，所需 root/overlay 图像未齐会隐藏本帧原生 parent；不是每次 endFrame 都可见。

### Hybrid Composition++（HCPP）

HCPP 从 Flutter 3.44 起提供，当前仍是实验性 opt-in（显式选择加入）。运行或测试时可以使用 `--enable-hcpp`，但 `flutter build` 不接受这个 flag，构建时应在 `AndroidManifest.xml` 的 `<application>` 下设置 `io.flutter.embedding.android.EnableHcpp=true`。[来源：HCPP 启用方式](https://docs.flutter.dev/platform-integration/android/platform-views#hcpp)

配置写上只是应用提出了请求，运行时还要再过几个条件：


- Android API 34+；
- Impeller 已启用；
- backend 是否为 `kImpellerVulkan`；
- Vulkan context 允许 SurfaceControl swapchain。

条件满足时，`PlatformViewsController2` 使用 `SurfaceControl.Transaction`、root `AttachedSurfaceControl` 与 overlay SurfaceControl；但它仍把普通 PlatformView 加入 `FlutterMutatorView` 和 `FlutterView`，普通 View 像素由宿主窗口承载，内部的 SurfaceView 才可有独立 child Surface。

<!-- gracker-diagram: ch13-07-34-hcpp-real-topology -->
![HCPP 的实际 View、窗口与 AHB layer](../../assets/diagrams/ch13/ch13-07-34-hcpp-real-topology.png)

图：普通原生 View 仍在宿主窗口，Impeller AHB 和内部 SurfaceView 可作为独立 Layer。 不会为每个 PlatformView 强制创建独立 Surface；Layer 存在也不保证 DEVICE composition。

Impeller AHB swapchain 用 `ASurfaceTransaction_setBuffer()` 提交 root buffer 与完成 fence，Java 创建的借用 transaction 在 native `Apply()` 中只注册 completion callback，实际留给 Java 合并并通过 `applyTransactionOnDraw()` 与宿主绘制同步。条件不满足则回到原有 PlatformView 策略。[来源：PlatformViewsController2](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/plugin/platform/PlatformViewsController2.java)、[SurfaceTransaction](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/toolkit/android/surface_transaction.cc)

<!-- gracker-diagram: ch13-07-35-hcpp-deferred-transaction -->
![HCPP 借用 transaction 的实际 apply 时机](../../assets/diagrams/ch13/ch13-07-35-hcpp-deferred-transaction.png)

图：native 填入 buffer 和回调，Java 再把借用事务与宿主绘制同步。native 的 SurfaceTransaction.Apply 对借用的 Java transaction 不直接调用 NDK apply；此时 GPU 仍可能未完成。

HCPP 可以降低原始 HC 的同步负担，并避开它的动态 raster/platform 合并；等待只是换了位置——实现上首次建立 overlay 时，仍会把任务投递到 platform runner 并等待 latch。

实现上只使用一个顶层 overlay，并用 difference clip 模拟部分叠放。官方列出的已知问题是：`Flutter canvas → PlatformView → Overlay → 透明 PlatformView` 四层相交时，透明 PlatformView 会显示错误。使用这种布局时，要把叠放关系列入画面正确性检查。[来源：HCPP 已知限制](https://docs.flutter.dev/platform-integration/android/platform-views#hcpp)

旧 Flutter App 想用 HCPP，要自己升级 engine 并显式开启，系统升到 Android 14–17 也不会代劳。[来源：HCPP embedder](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/external_view_embedder/external_view_embedder_2.cc)

<!-- gracker-diagram: ed13-07-hcpp-gates-overlay-and-init-wait -->
![HCPP 先过运行条件，单 overlay 与平台初始化等待仍存在](../../assets/diagrams/ch13/ed13-07-hcpp-gates-overlay-and-init-wait.png)

图：HCPP 是 Flutter 3.44 的实验性 opt-in，flag 或 manifest 只是请求；还须 API 34+、Impeller 启用、实际 backend 为 kImpellerVulkan，且 context 允许 SurfaceControl swapchain。条件不满足就回到 App 原来配置的 PlatformView 策略，fallback 并不统一固定成一种。条件满足时可以使用 embedder 2，避开原始 HC 的动态 raster/platform 合并，但仍有平台事务同步。当前只有一个顶层 overlay，用 difference clip 处理后面的 PlatformView 矩形，透明的复杂穿插可能受限。首次创建 overlay 会投递 platform 任务并等待初始化 latch；这只是换了等待的位置，别和 SF 的 buffer latch 混为一谈。普通 PlatformView 仍可在宿主窗口，实际的 child Surface 要另确认，有 Layer 也不保证 DEVICE composition。

AHB 池复用还要分清当前与上一块 buffer：提交 B 的 transaction completion 是显示端的事务完成通知，实现上用它查询 previous A 的 release fence，再把旧 A 连同 fence 放回池；以后重新取得 A 时把该 fd 导入 Vulkan semaphore，GPU 写入前遵守 Consumer 最后使用依赖。B 的 completion 单独证明不了 B 已可覆写，B 自己何时可复用另看它的 release 依赖；Producer fence 的 signal 也只表示写入完成。[来源：AHB swapchain](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/renderer/backend/vulkan/swapchain/ahb/ahb_swapchain_impl_vk.cc)

Android 17 的 NDK 头文件保留了这套 API 29+ 契约，并从 API 36 起推荐 `ASurfaceTransaction_setBufferWithRelease()` 与 `ASurfaceTransaction_OnBufferRelease`。采用新回调后，要继续遵守随回调返回的 release fence，避免再经 `OnComplete` 重复释放同一 buffer。这个 Flutter commit 仍使用旧方案，系统升级不会自动替换 engine 的回收实现。[来源：Android 17 SurfaceControl 契约](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/include/android/surface_control.h)

<!-- gracker-diagram: ch13-07-36-hcpp-ahb-reuse -->
![HCPP AHB 池复用的 fence 依赖](../../assets/diagrams/ch13/ch13-07-36-hcpp-ahb-reuse.png)

图：提交 B 时携带 Producer 写完成依赖；B 的 transaction completion 中查询的是 previous A 的 release fence，旧 A 回池后仍要等该依赖满足才能重写。B 自己的可复用时机另看其 release 依赖；GPU wait semaphore 与 CPU 等待分开判断。

### PlatformView 选型

| 模式 | 像素路径 | 长处 | 重点代价 |
|---|---|---|---|
| TLHC | Native View → texture → Flutter Raster → root | Flutter transform、clip、opacity 较完整；普通 Flutter 渲染性能较稳定 | 快速滚动可能抖动；存在中间 texture；SurfaceView、a11y（无障碍）有限制；text magnifier 需要 TextureView root |
| HC | Native View 保留在宿主 hierarchy；Flutter root/overlay 可转 ImageReader View | 原生输入、无障碍与 View 行为较完整 | raster/platform 动态合并、Flutter image/overlay 同步；Android 10 前 copy 很重 |
| HCPP | 原生 View/child Surface + Impeller AHB/SurfaceControl → SF | 避免原始 HC 动态 merge，改善同步 | Flutter 3.44+ 实验性；API 34+、Impeller Vulkan；单 overlay 叠放限制 |
| VD fallback | Native View → VirtualDisplay → 中转 texture → Flutter | 兼容部分无法使用 TLHC 的对象 | buffer、内存、延迟和输入/a11y 桥接成本更高 |

### Z-order、手势与无障碍

Flutter widget tree 与 Android View hierarchy 是两套不同的对象树。PlatformView 的视觉位置、输入命中和无障碍节点需要分别协调：

- TLHC 由 Flutter scene 决定视觉叠放，触摸事件经过 Flutter hit test（命中测试）后映射回 Android View；
- HC 由 `FlutterMutatorView` 和宿主 View hierarchy 参与 z-order，Flutter overlay 还要遮盖 PlatformView 上方的 Flutter 内容；
- HCPP 的叠放关系落在 SurfaceControl layer 与 transaction 上，View hierarchy 只是其中一层；
- 嵌入 `SurfaceView` 的 PlatformView 拥有自己的 child Surface，clip、alpha 与 accessibility 要按 child Surface 的规则另查。

画面位置正确、触摸位置出错时，我们同时检查 Flutter transform、Android View bounds 和 MotionEvent 坐标映射；视觉遮挡出问题时，再对照 Flutter overlay、宿主 View z-order 和 SurfaceFlinger layer tree。

对于自行更新 `SurfaceView` / `SurfaceTexture` 内容的 PlatformView，官方还要求在内容绘制后（更具体地说，swapchain 翻转后）对自身或父 View 调用 `invalidate()`。输入 buffer 更新了、宿主却没有重绘时，先检查这个通知是否送达；它只请求 View 更新，实际读取 buffer 仍需满足完成依赖。[来源：PlatformView 手动 invalidation](https://docs.flutter.dev/platform-integration/android/platform-views#manual-view-invalidation)


## Buffer、fence 与显示边界

到了显示端，我们要看的几项是固定的：Producer 写入依赖、SF readiness/latch、按 Layer 决定的合成类型和 display present 反馈；CPU 提交可以早于 GPU 完成，条件允许的 latch 也可早于 acquire signal。普通 Surface root 使用 BufferQueue/BLAST，HCPP 的 Impeller AHB swapchain 则通过 buffer transaction 直交 SF——两条提交链都要遵守共享 buffer 的引用与同步，BufferQueue 只是其中一条。


- `RenderMode.surface`：Flutter root 有独立 Producer queue、acquire fence 和 SurfaceFlinger layer；
- `RenderMode.texture`：SurfaceTexture 是中间 image，宿主 HWUI 采样后再为 App Window 生成新的 GPU completion fence；
- `RenderMode.image`/HC：ImageReader image 被宿主 Canvas/HWUI 消费，overlay 可能拥有额外 image 与 View；
- external texture：实际读取必须满足插件 Producer 的写入依赖，究竟在 CPU 等待还是 GPU 同步由 backing/backend 决定；CPU submit 只说明提交动作完成，写入是否结束看依赖；
- HCPP：Flutter root、PlatformView 与 overlay 可能各自拥有 SurfaceControl layer 和 transaction。

FrameTimeline 要按实际输出对象与覆盖来解释。Perfetto 官方仍列出 SurfaceView 覆盖限制，独立的 Flutter root 或 HCPP child 有没有标准 HWUI App 的 Expected/Actual，要看目标 Layer 的实际时间线；engine frame number、`PlatformVsync` target 与 SF token 是三套体系各自的 id，external texture 的中间 image 通常没有独立显示帧。所以我们先检查目标 Layer 有没有完整时间线，再按 engine frame、texture id、buffer id、layer id、明确依赖与时间窗口补证；slice 缺失时，回到这些同帧标识与依赖来补齐判断。[来源：FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)

<!-- gracker-diagram: ch13-07-40-frametimeline-coverage -->
![先确认 Layer 的 FrameTimeline 覆盖](../../assets/diagrams/ch13/ch13-07-40-frametimeline-coverage.png)

图：覆盖完整才使用对应时间线，独立 Surface 要另外准备同帧标识来对齐。engine frame、vsync target、SF token 不可互换；官方仍有 SurfaceView 覆盖限制。

内核版本 `android17-6.18-2026-06_r6` 提供 dma-buf 和 dma-fence/sync_file 基础。GPU、camera、codec 和 HWC 驱动的具体 tracepoint 由设备实现决定。看到 fence wait 时，我们先确认等待者位于插件 Producer、Flutter GPU、宿主 HWUI、SurfaceFlinger 还是 HWC。

## 在 Perfetto 中识别 Flutter 渲染管线

前面把对象和版本都定下来了，这一节把它们带进 Perfetto：我们先记录采样配置，再从对象树决定观察对象，然后按 Engine 事件和五类常见卡顿逐段排查。

### 采样前记录配置

建议使用 profile 或 release 构建复现问题，并记录：

- Android build fingerprint（系统构建标识）和刷新率；
- Flutter SDK 版本和 engine revision；
- UI/platform task runner 是否合并；
- renderer 和 backend；
- root RenderMode；
- PlatformView mode、HCPP flag 与插件版本；
- 复现页面是否包含相机、视频、WebView、地图或其他 external texture。

Flutter trace event 会随 build mode、engine revision 和 trace 配置变化，两次采集的关键词集合可能差很多。关键词没出现，只说明本次 trace 没有记录到该事件；对应阶段存不存在，要另找依据。


### 从对象树决定观察对象

我们先看 Android View hierarchy 与 SurfaceFlinger layer tree：

- 出现独立 Flutter child layer 时，通常对应 `FlutterSurfaceView` 或 HCPP Surface；
- 只看到 Host App Window，而 Flutter 内容位于其中，通常是 TextureView/ImageView/HC 宿主消费路径；
- 有 WebView/Map/SurfaceView child layer，再确认它来自普通 HC、HCPP 或 PlatformView 内部 Surface；
- 相机或 codec 的 Producer layer 不一定直接可见，因为它可能只是由 Flutter Raster 消费的 external texture。


### Engine 侧常用事件


| 事件/轨道 | 源码含义 | 诊断用途 |
|---|---|---|
| `PlatformVsync` | NDK/Java VSync 入口记录 frame start/target | 判断帧时钟何时到达 engine |
| `VsyncFireCallback` / `VsyncProcessCallback` | callback flow 与 UI task runner 上的处理任务 | 判断任务排队和线程映射 |
| `Animator::BeginFrame` | 记录 build start 并申请 pipeline 空位，可能早退 | 结合 `PipelineFull` 再判断 Dart 是否执行 |
| `Animator::Render` | framework 把本帧 layer tree 交给 engine | 估算 build/layout/paint 区间 |
| `PipelineFull` | raster pipeline 没有空位 | 表示 Raster 侧尚未及时消费前序 scene |
| `GPURasterizer::Draw` / `Rasterizer::DoDraw` / `Rasterizer::DrawToSurfaces` | pipeline 消费与逐 target 绘制的不同范围 | 结合重试/提交结果判断；slice 结束不等于 GPU 完成 |
| Impeller/GPU events | render pass、command buffer、queue work | 区分 CPU 录制与 GPU 执行 |

新版 merged model 下，`VsyncProcessCallback` 和 `Animator::BeginFrame` 应位于 UI task runner 对应的宿主 Main thread；旧版、opt-out 或定制 engine 可能仍有独立 UI thread。线程名也可能被 engine 改写，所以我们结合 tid、task runner 映射和相邻事件来判断。


### 五类常见卡顿的检查顺序


| 现象 | 检查顺序 | 常见方向 |
|---|---|---|
| Dart/UI work 晚 | `PlatformVsync` → `VsyncProcessCallback` → `Animator::BeginFrame` → `Animator::Render` | Main Runnable/Running、plugin callback、build/layout/paint |
| Raster 晚 | `Animator::Render` → `Rasterizer::DrawToSurfaces` → GPU submit | saveLayer、blur、图片上传、pipeline 创建、raster pipeline 满 |
| Flutter 已提交但 root 晚 | root buffer/fence → SF latch → present | GPU fence、dequeue backpressure、SurfaceView lifecycle |
| Texture/Image root 晚 | 中间 image ready → host invalidate/draw → App Window buffer → SF | Host Main、RenderThread、TextureView/ImageReader acquire |
| PlatformView 错位或掉帧 | Flutter frame + host traversal + overlay/PlatformView layer + transaction | HC thread merge、image/overlay 缺帧、HCPP transaction、TLHC texture |

### SurfaceView 与 TextureView 的 trace 差异

`FlutterSurfaceView` 路径中，宿主 RenderThread 不负责采样 Flutter root。宿主 Main 仍会影响 VSync、Dart work、插件和生命周期，但 root buffer 可以直接进入独立 Surface layer。

`FlutterTextureView` 中，Producer 先提交 SurfaceTexture image；frame-available 在 View attach handler 上触发更新与 invalidation，宿主 HWUI 随后消费。若 Raster CPU slice 已结束而窗口未更新，我们仍要把该 image 的 GPU 完成时间与宿主调度、纹理采样、窗口提交分别对齐；两个 CPU slice 的先后只说明提交顺序，瓶颈在哪段看对齐结果。


### DevTools：先区分 Framework 与 Raster

性能对比使用 Profile 或 Release：DevTools Performance view 主要在 Profile 采集；Release 的系统 trace 能力须另行配置，Profile 同款的 VM service/时间线在 Release 里要按实际配置重新确认。Android engine 在启动时检测 ATrace，也可用 systrace 配置转发 Flutter/Dart 事件；Release 的 timeline handler 取决于 `trace_systrace`。Debug 的 JIT、assert 和工具开销会改变时序。[来源：DevTools](https://docs.flutter.dev/tools/devtools/performance)、[FlutterMain](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/flutter_main.cc)

DevTools 适合回答：

- 哪一帧的 UI/Framework 或 Raster 时间超预算；
- 哪些 Dart 函数占 CPU；
- Widget rebuild、layout、paint 是否异常；
- 内存/GC、图片与 shader 事件是否相关。

DevTools 的“帧完成”停在 Framework/Raster 这一段，panel 是否已显示要看系统 trace；CPU 调度、GPU fence、SurfaceFlinger、HWC 与 present 也都要靠系统 trace 补齐。


### 自定义 Trace：关联 Dart、Native 与系统事件

Dart 可用 `dart:developer` 标注业务阶段。同一同步调用栈内用 `Timeline.startSync()` / `finishSync()` 并以 `try/finally` 保证配对；跨 `await` 的任务使用 `TimelineTask` 的异步语义，同步 slice 只留在同一同步调用栈内。标记覆盖解析、模型生成或插件往返这类能逐段对上的位置，再用 request/frame id 关联其他语言和线程。[来源：Timeline.startSync](https://api.dart.dev/dart-developer/Timeline/startSync.html)、[TimelineTask](https://api.dart.dev/dart-developer/TimelineTask-class.html)


事件名保持稳定，并附 request/frame id，才能与 native callback、buffer id 和 FrameTimeline 对上——它们正是把同一次业务请求和同一帧跨语言关联起来的标识。整次交互包成一个大 slice 会掩盖内部等待，拆到能逐段核对的位置才看得清。

### 单变量 A/B 与验收

可控制的变量包括：

- Widget 更新范围；
- 图片 decode 尺寸；
- blur/saveLayer/opacity/clip；
- PlatformView 数量与策略；
- Impeller opt-out；
- root RenderMode；
- external texture 帧率与尺寸；
- 页面分辨率和刷新率。

比较 P50/P95/P99 frame time（分别有 50%、95%、99% 的帧不超过该耗时）、missed deadline（错过显示截止时间的次数）、input-to-present（从输入事件到画面显示的延迟）、内存、功耗和画面正确性。平均 FPS 会掩盖少量长帧。


## 从慢帧证据到优化动作

等 trace 把延迟定位到 Framework、Raster、GPU、插件或宿主消费阶段，我们再选对应动作；先改代码再回头找原因，容易把等待转移到下一段。

### Widget rebuild 范围过大

先用 DevTools 的 rebuild/layout/paint 信息确认哪一阶段超时，常见的修复有：

- 把状态放到最小更新范围；
- 对稳定子树使用 `const`；
- 避免在构建阶段做同步 I/O、JSON 解析或大计算；
- 把大计算移到额外 isolate（独立 Dart 执行单元）前，评估消息复制与调度成本；
- 别为了减少 rebuild 引入更昂贵的 layout 或 repaint。

rebuild 数量只是线索。一个很小但高频的 Widget rebuild 可能便宜，一个触发全屏 layout/paint 的单次更新可能更贵。

### 列表滚动卡顿

列表滚动卡顿很少只有一种成本，常见的有：

- item build/layout 过重；
- intrinsic layout（为取得内容固有尺寸而增加的布局计算）或高度反复变化；
- 图片解码、缩放、上传和 cache miss；
- blur、clip、opacity、`saveLayer` 与大阴影；
- PlatformView、WebView 或地图；
- GC（垃圾回收）、Dart heap（Dart 对象堆）与 native/GPU 内存压力；
- 合并线程上的 Android 回调与插件竞争。

排查时我们固定列表数据与滚动手势，分别关闭图片、复杂效果、PlatformView 和业务计算，一次只改变一个变量，再比较 UI/Raster/GPU/display。


### Raster 或 GPU 慢

Raster thread 上的长 slice（trace 中的一段持续事件）里，线程可能在准备 DisplayList、上传资源、创建 pipeline、提交工作，也可能在等下游解除 back-pressure；GPU 是否正在执行，要看提交和 fence 的时间。

下面几项要分开看：

<!-- gracker-diagram: ed13-07-source-root-reuse-and-display-fences -->
![源 image、最终 buffer、旧内容复用与 display present 分别追踪](../../assets/diagrams/ch13/ed13-07-source-root-reuse-and-display-fences.png)

图：Raster CPU 的 wall time 可以包含录制、提交和等待，和 GPU busy 不是一回事；插件或中间 image 的完成依赖保护着 Flutter 或宿主的真实采样，CPU/GPU 等待按 backing/backend 查。最终 buffer 由 Flutter/Impeller 或宿主 HWUI 写入，CPU queue 或 HCPP transaction 可以带着尚未 signal 的 producer fence；SF readiness/latch 和 signal 分开，条件允许时先 latch，但实际读取必须满足最终的 acquire 依赖。release 保护的是旧 buffer 将来的重写，可能涉及 CLIENT 的 GPU 读取，和当前 buffer 的提交完成是两件事；display present 是显示栈的时间基准，既不说明 buffer 可复用，也不是面板的光学响应。轨道画的是同一个最终 buffer 合法的异步关系，不是测量结果，也不规定 root queue 与 HCPP 必须用同一种实现。queue/transaction 由 CPU 侧的 WSI 或 embedding 提交，而不是 GPU 硬件直接去调用窗口。

- Raster CPU Running/Runnable；
- driver/pipeline 相关 slice；
- GPU submission（提交）与 completion（完成）；
- root producer fence；
- SurfaceFlinger latch 与 display present。

降低效果覆盖面积或 render target 像素数后，同一目标的 GPU completion 时间同步下降，支持像素相关成本参与瓶颈；要区分 fragment 运算、带宽和其他成本，还需 pass、GPU counters 或进一步对照。Raster thread 忙或分辨率 A/B 只能把嫌疑引到像素成本上，确认 fragment shader 还要靠这些对照结果。

### Platform Channel 与 plugin

标准 MethodChannel 的 Dart 调用走异步消息/返回值，“同步 Platform Channel”这个叫法会把排查带偏。消息编解码与平台 handler 仍有真实执行成本：默认 handler 在平台 Main，配置 TaskQueue 后可在后台线程，FFI 则通常占用调用它的 Dart isolate 所在线程。在默认 UI/platform 合并模型中，Main 上执行的插件代码与 Dart frame work 会竞争；native callback 落在哪条线程，按它的执行者逐个确认。[来源：Platform channels](https://docs.flutter.dev/platform-integration/platform-channels)

<!-- gracker-diagram: ch13-07-51-channel-executors -->
![Channel、TaskQueue 与 FFI 的执行线程](../../assets/diagrams/ch13/ch13-07-51-channel-executors.png)

图：分别确认消息返回语义和实际执行者，才能解释 Main 与 Dart 的竞争。 异步消息省下的是等待，编解码与 native 工作量照旧；FFI/native callback 的线程按执行者确认。

我们要记录：

- 调用方向与 payload（消息携带的数据）；
- serialization/deserialization（序列化与反序列化）；
- Dart 与 Java/Kotlin/native 执行时间；
- task 是否处于 Runnable、但尚未得到 CPU 的状态；
- 是否等待 Surface、Binder IPC、锁或 I/O。

异步 API 释放的是调用方的等待，总工作量并不会因此自动减少；高频小消息还可能被调度和序列化成本放大。

## 容易出现的误判

| 误判 | 应改成的检查方式 |
|---|---|
| Flutter 固定有独立 UI、platform、Raster 三线程 | 3.32 stable+ 先按 UI+platform 合并分析；3.29—3.31、opt-out 与定制 engine 查实际 task runner |
| `PlatformVsync` 出现就会立即执行 Dart | 继续看 `VsyncFireCallback`、`VsyncProcessCallback` 与 UI task runner 排队 |
| 没有 Vulkan 就一定回退 Skia | API 29+ 的当前动态选择可能使用 Impeller OpenGLES |
| Impeller 消除了所有 shader/pipeline 卡顿 | 区分离线 shader、运行时 pipeline、cache 命中与 GPU 像素成本 |
| `RenderMode.texture` 只有一条 BufferQueue | 分开 SurfaceTexture producer 与 Host App Window producer |
| Flutter Raster 结束就是上屏 | 继续追 target buffer、fence、SF latch 和 Display present |
| `AndroidView` 固定使用 HC | 核对 TLHC、VD fallback、HC、HCPP 与运行时回退 |
| Android 10+ 的 HC 等同于 HCPP | 原始 HC 仍可使用 FlutterImageView/overlay；HCPP 从 Flutter 3.44 起且需要显式启用 |
| Android 14+ 自动开启 HCPP | 还需 Flutter 3.44+、flag、API 34+、Impeller Vulkan 与 SurfaceControl swapchain |
| external texture 更新等于相机帧已显示 | 继续追踪 Flutter Raster 采样、root 提交和 Display present |

## Android 12—17 与 Flutter 的版本演进

Android 与 Flutter 的变化应分开记录。Android 决定 View、Surface、HWUI、SurfaceFlinger/HWC 和内核语义；Flutter 决定 engine、thread、renderer、embedding 和 PlatformView 策略。


| 版本 | 相关边界 |
|---|---|
| Android 12 / API 31 | BLAST 与 FrameTimeline 已形成现代分析基线；仍不能用 OS 版本推断 Flutter renderer |
| Android 13 / API 33 | Image fence API 可供较新的 ImageReader Consumer 使用；是否采用仍由 App 携带的 Flutter engine 决定 |
| Android 14 / API 34 | 提供 HCPP 需要的 transaction synchronization 平台条件；不会自动启用 HCPP |
| Android 15 / API 35 | 16 KB page size 设备要求 Flutter engine 与 native plugin 满足 ELF/APK 对齐，完整检查统一见 [4.5 16 KB Page Size 与 Android 性能](../../part1-fundamentals/ch04-memory/05-16kb-page-size.md)；Flutter 3.27 同期默认启用 Impeller 属于 Flutter 发布决策 |
| Android 16 / API 36 | 旧 App 可保留旧线程/renderer。GPU IOCTL 策略要核对具体设备和 OEM 配置；官方说明标准 Vulkan/OpenGL API 不受影响，直接使用受限私有 IOCTL 的定制代码才需单独排查。[来源](https://developer.android.com/about/versions/16/behavior-changes-16#gpu-syscall-filtering) |
| Android 17 / API 37 | 平台锚点；按 `android-17.0.0_r1` 的 TextureView、SurfaceView、SurfaceFlinger 与 AIDL Composer 解释显示端 |
| Flutter 3.27 | Android API 29+ 默认启用 Impeller；Android/iOS 合并线程能力进入 release notes |
| Flutter 3.29—3.31 | 官方架构文档把 3.29 写为合并起点；对这段版本核对 engine revision 与 opt-out |
| Flutter 3.32 stable | issue #150525 明确写为 Android/iOS 默认合并且可 opt-out；作为保守分析基线 |
| Flutter 3.44 | HCPP 作为 API 34+、Impeller Vulkan 条件下的实验性 opt-in 能力 |

## 固定源码入口

### Flutter

本文的 Flutter 源码固定到 commit `8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2`。分析线上问题时，仍应切换到 App 实际携带的 engine revision。

- [`VsyncWaiterAndroid`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/vsync_waiter_android.cc)、[`VsyncWaiter`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/common/vsync_waiter.cc) 与 [`Animator`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/common/animator.cc)：VSync、UI task runner 和 frame trace；
- [`Rasterizer`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/common/rasterizer.cc)：Raster 和 target 提交；
- [`RenderMode`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/android/RenderMode.java)、[`FlutterSurfaceView`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/android/FlutterSurfaceView.java)、[`FlutterTextureView`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/android/FlutterTextureView.java) 与 [`FlutterImageView`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/android/FlutterImageView.java)：root target；
- [`FlutterRenderer`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/renderer/FlutterRenderer.java)、[`TextureRegistry`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/view/TextureRegistry.java) 与 [`SurfaceTextureSurfaceProducer`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/embedding/engine/renderer/SurfaceTextureSurfaceProducer.java)：external texture backing 和 lifecycle；
- [`PlatformViewsController`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/plugin/platform/PlatformViewsController.java) 与 [`PlatformViewsController2`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/io/flutter/plugin/platform/PlatformViewsController2.java)：TLHC、HC、VD fallback 和 HCPP；
- [`AndroidContextDynamicImpeller`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/shell/platform/android/android_context_dynamic_impeller.cc) 与 [`pipeline_cache_data_vk.cc`](https://github.com/flutter/flutter/blob/8a9f61cfd67396fb2f9afc3cd7854035e9cd6fc2/engine/src/flutter/impeller/renderer/backend/vulkan/pipeline_cache_data_vk.cc)：Impeller backend 选择和 Vulkan cache。

版本与行为说明以 [Flutter architecture](https://docs.flutter.dev/resources/architectural-overview)、[issue #150525](https://github.com/flutter/flutter/issues/150525)、[Impeller](https://docs.flutter.dev/perf/impeller) 和 [Android Platform Views/HCPP](https://docs.flutter.dev/platform-integration/android/platform-views) 为准。

### Android 17 与 kernel

- Android 17 [`TextureView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/TextureView.java) 与 [`SurfaceView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java)：宿主 View、SurfaceTexture 更新和独立 Surface；
- Android 17 [`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)：latch、composition 和 present 主线；
- 内核 [`dma-buf.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)、[`dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c) 与 [`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)：共享 buffer、fence signal/wait 和 sync_file fd 接口。

## 与其他章节的关系

- [13.3 SurfaceView 与 TextureView 渲染管线](03-surfaceview-textureview-pipelines.md)：Android 容器的源码细节；
- [13.9 Android 17 WebView 渲染管线](09-webview-rendering.md)：WebView 作为 PlatformView 时的 Chromium 与 Android 显示路径。
- [4.5 16 KB Page Size 与 Android 性能](../../part1-fundamentals/ch04-memory/05-16kb-page-size.md)：Flutter engine、AOT 与 native plugin 的 16 KB 兼容检查。

## 小结

Flutter 页面要按三组对象展开：

- root RenderMode 决定 Flutter 主画面使用独立 Surface，还是由宿主 View/HWUI 消费；
- external texture 增加插件 Producer 与 Flutter Raster 采样阶段；
- PlatformView 策略决定原生像素经中间 texture 进入 Flutter，还是与 Flutter 内容在宿主/显示端协调；HCPP 的普通 View 仍可在宿主窗口，Impeller AHB 与内部 SurfaceView 的独立 Layer 按真实对象树确认。

我们用 Perfetto 分析时，先固定 Android 与 Flutter 两套版本，再确认 View/Surface/layer 对象树；随后对齐 VSync、platform/Dart UI work、Raster、GPU fence、root/host queue、SurfaceFlinger latch 和 Display present。走完这条对齐链，Flutter framework、Raster/GPU、插件 Producer、宿主消费和系统合成各自慢在哪一段，就能分开回答。


