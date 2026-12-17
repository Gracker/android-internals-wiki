---
title: Android 渲染架构与版本演进
chapter: '2.1'
section: '2.1'
applicable_versions: Android 3.0 (API 11) - Android 17 (API 37)
last_verified: '2026-12-17'
last_verified_against: 'AOSP android-17.0.0_r1: View/ViewGroup/ViewRootImpl/Choreographer (traversal dispatch, invalidation and frame-rate voting), FrameRateVelocityData, ScrollView/ThreadedRenderer/HardwareRenderer/BaseRecordingCanvas, HWUI RenderNode/DrawFrameTask/CanvasContext/Properties/Skia pipelines, GraphicsEnvironment ANGLE manifest eligibility and driver-choice priority, FrameMetrics GPU duration endpoints and CanvasContext SurfaceStats/fallback, Window frame-metrics listener hardware-mode/lifetime contracts and FrameTimeline tracing fallback/drop endpoints, Perfetto token flow and SQL, input/animation/Insets metrics, BLAST defaults on Android 11 and 12, View velocity voting, AndroidX WebGPU 1.0.0-alpha06 signatures, BufferQueue/IGraphicBufferProducer/BLASTBufferQueue, SurfaceFlinger FrontEnd/Scheduler/HWComposer/HWC2/ComposerHal/CompositionEngine Output/RenderEngine, hwcomposer2 and Composer3 DisplayCommand/PresentFence/DisplayConfiguration/VrrConfig contracts, ARR VSync/TE and presentation cadence; Android 16/17 CDD Vulkan clauses and Implement Vulkan discrepancy; kernel android17-6.18-2026-06_r6 boundary; Writer rendering_pipelines S01/S02'
confidence: medium
sources:
- type: official
  path: https://developer.android.com/guide/topics/graphics/overview
- type: official
  path: https://source.android.com/docs/core/graphics/unsignaled-buffer-latch
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: blog
  path: https://www.yuque.com/docs/share/0a92fc0e-185c-4f03-a088-458bb9f3913f
- type: blog
  path: https://mp.weixin.qq.com/s?__biz=MzkxMDc4NTc0OQ==&mid=2247483817&idx=1&sn=f280eb86b50d803c89113ff2c7bb105b
- type: research
  path: AOSP 源码分析 frameworks/base/core/java/android/view
- type: aosp
  path: frameworks/base/core/java/android/view/View.java
- type: aosp
  path: frameworks/base/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java
- type: aosp
  path: frameworks/base/core/java/android/view/ThreadedRenderer.java
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/HardwareRenderer.java
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/BaseRecordingCanvas.java
- type: aosp
  path: frameworks/base/libs/hwui/RenderNode.h
- type: aosp
  path: frameworks/base/libs/hwui/RenderNode.cpp
- type: aosp
  path: frameworks/base/libs/hwui/renderthread/DrawFrameTask.cpp
- type: aosp
  path: frameworks/base/libs/hwui/renderthread/CanvasContext.cpp
- type: aosp
  path: frameworks/base/libs/hwui/Properties.cpp
- type: aosp
  path: frameworks/base/core/java/android/os/GraphicsEnvironment.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/HWUIProperties.sysprop (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/ThreadedRenderer.java (android-5.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/renderthread/DrawFrameTask.cpp (android-5.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/renderthread/CanvasContext.cpp (android-5.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/ViewRootImpl.java (android-11.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/pipeline/skia/SkiaPipeline.cpp
- type: aosp
  path: frameworks/base/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp
- type: aosp
  path: frameworks/base/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueCore.cpp
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueProducer.cpp
- type: aosp
  path: frameworks/native/libs/ui/GraphicBuffer.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueConsumer.cpp
- type: aosp
  path: frameworks/native/libs/gui/include/gui/IGraphicBufferProducer.h (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  path: frameworks/native@android-11.0.0_r1/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Layer.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/FrontEnd/
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/
- type: aosp
  path: frameworks/native/services/surfaceflinger/DisplayHardware/HWComposer.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/DisplayHardware/HWC2.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/DisplayHardware/ComposerHal.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/CompositionEngine/src/Output.cpp (android-17.0.0_r1)
- type: aosp
  path: hardware/libhardware/include_all/hardware/hwcomposer2.h (android-17.0.0_r1)
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayCommand.aidl (android-17.0.0_r1)
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayConfiguration.aidl (android-17.0.0_r1)
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/VrrConfig.aidl (android-17.0.0_r1)
- type: official
  path: https://source.android.com/docs/core/graphics/arr?hl=en
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/PresentFence.aidl (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/libs/renderengine/
- type: research
  path: Writer/rendering_pipelines/S01_rendering_types_overview.md
- type: research
  path: Writer/rendering_pipelines/S02_aosp_standard_type.md
- type: official
  path: developer.android.com/about/versions
- type: official
  path: developer.android.com/about/versions/16/features
- type: official
  path: developer.android.com/about/versions/17/summary
- type: official
  path: developer.android.com/develop/ui/views/graphics/hardware-accel
- type: official
  path: developer.android.com/develop/ui/views/animations/adaptive-refresh-rate
- type: official
  path: developer.android.com/develop/ui/views/graphics/webgpu
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/webgpu#webgpu-1.0.0-alpha05
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/webgpu#webgpu-1.0.0-alpha06
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/webgpu/webgpu/1.0.0-alpha06/webgpu-1.0.0-alpha06.aar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/webgpu/webgpu/1.0.0-alpha06/webgpu-1.0.0-alpha06-sources.jar
- type: official
  path: developer.android.com/reference/androidx/webgpu/GPUSurface
- type: official
  path: developer.android.com/reference/android/view/Choreographer.FrameTimeline
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer#postVsyncCallback(android.view.Choreographer.VsyncCallback)
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer.VsyncCallback#onVsync(android.view.Choreographer.FrameData)
- type: official
  path: developer.android.com/reference/android/view/Display
- type: official
  path: developer.android.com/reference/android/view/FrameMetrics
- type: official
  path: developer.android.com/games/develop/vulkan/overview
- type: official
  path: developer.android.com/ndk/guides/graphics/android-vulkan-profile
- type: official
  path: perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: source.android.com
- type: official
  path: source.android.com/docs/compatibility/16/android-16-cdd
- type: official
  path: https://source.android.com/docs/compatibility/17/android-17-cdd
- type: official
  path: source.android.com/docs/core/graphics/implement-vulkan
- type: official
  path: github.com/KhronosGroup/Vulkan-Profiles/blob/1e7889df491ae9284ca096fcc1eb2bfcd1f367cb/profiles/VP_ANDROID_16_minimums.json
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java (android-5.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java (android-6.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/Properties.cpp (android-8.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/Properties.cpp (android-9.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/Display.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/FrameRateVelocityPoint.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/FrameMetrics.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/Window.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/RuntimeColorFilter.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/RuntimeXfermode.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/animation/RenderNodeAnimator.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/libs/gui/BLASTBufferQueue.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.h (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/protos/perfetto/trace/android/frame_timeline_event.proto (android-17.0.0_r1)
- type: kernel
  path: kernel/common/drivers/dma-buf/dma-buf.c (android17-6.18-2026-06_r6)
- type: kernel
  path: kernel/common/drivers/dma-buf/dma-fence.c (android17-6.18-2026-06_r6)
- type: kernel
  path: kernel/common/drivers/dma-buf/sync_file.c (android17-6.18-2026-06_r6)
- type: writer
  path: Writer/rendering_pipelines/S01_rendering_types_overview.md
- type: writer
  path: Writer/rendering_pipelines/S02_aosp_standard_type.md
- type: writer
  path: Writer/rendering_pipelines/S03_surfaceview_type.md
- type: writer
  path: Writer/rendering_pipelines/S04_textureview_type.md
- type: writer
  path: Writer/rendering_pipelines/S05_mixed_rendering_type.md
- type: writer
  path: Writer/rendering_pipelines/S06_multi_window_type.md
- type: writer
  path: Writer/rendering_pipelines/S07_software_offscreen_type.md
- type: writer
  path: Writer/rendering_pipelines/S08_native_graphics_type.md
- type: writer
  path: Writer/rendering_pipelines/S09_webview_type.md
- type: writer
  path: Writer/rendering_pipelines/S10_flutter_type.md
- type: writer
  path: Writer/rendering_pipelines/S11_camera_type.md
- type: writer
  path: Writer/rendering_pipelines/S12_video_overlay_hwc_type.md
- type: writer
  path: Writer/rendering_pipelines/S13_game_type.md
- type: writer
  path: Writer/rendering_pipelines/S14_react_native_type.md
- type: writer
  path: Writer/rendering_pipelines/images/DIAGRAM_MANIFEST.md
- type: aosp
  path: frameworks/base/core/java/android/view/ViewGroup.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/TextureView.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/SurfaceView.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/widget/ScrollView.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/display/config/FrameRateVelocityData.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/RecordingCanvas.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/libs/gui/BufferItemConsumer.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/libs/gui/SurfaceComposerClient.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/services/surfaceflinger/Layer.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VSyncPredictor.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/libs/hwui/Properties.cpp (android-8.1.0_r1)
- type: official
  path: https://developer.android.com/about/versions/jelly-bean
- type: official
  path: https://developer.android.com/reference/android/view/View#invalidate(android.graphics.Rect)
- type: official
  path: https://developer.android.com/reference/android/view/View#setFrameContentVelocity(float)
- type: official
  path: https://developer.android.com/ndk/reference/group/native-activity#asurfacetransaction_setframetimeline
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/FrameInfo.java (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/src/trace_processor/importers/proto/frame_timeline_event_parser.cc (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/WindowManagerService.java (android-11.0.0_r1)
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/WindowManagerService.java (android-12.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/ViewRootImpl.java (android-12.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/SurfaceView.java (android-12.0.0_r1)
- type: aosp
  path: frameworks/native/libs/gui/include/gui/BufferSlot.h (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/animation/AnimationHandler.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/animation/ValueAnimator.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java (android-4.1.1_r1)
- type: aosp
  path: frameworks/base/libs/hwui/renderthread/RenderThread.cpp (android-5.0.0_r1)
- type: aosp
  path: prebuilts/sdk/current/public/data/api-versions.xml (android-17.0.0_r1)
- type: official
  path: https://source.android.com/docs/core/graphics/hwc
- type: official
  path: https://source.android.com/docs/core/graphics/architecture
- type: official
  path: https://android-developers.googleblog.com/2017/05/here-comes-treble-modular-base-for.html
- type: official
  path: https://developer.android.com/about/versions/nougat/android-7.0
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/webgpu/webgpu/1.0.0-alpha05/webgpu-1.0.0-alpha05.aar
tags:
  - rendering
  - hwui
  - skia
  - surfaceflinger
  - gpu
  - triple-buffering
  - rendering-pipeline
  - bufferqueue
related_chapters:
- '2.2'
- '2.3'
- '2.4'
- '2.9'
- '2.7'
status: finalized
last_rework_at: '2026-12-16T21:42:36+08:00'
last_deep_review_at: '2026-12-12T08:42:08+08:00'
last_source_verified_at: '2026-12-17'
verification_scope_note: '2026-12-17 核对 android-17.0.0_r1 窗口绘制、队列、合成与显示同步，区分 FrameTimeline 连线、丢弃与实际呈现，复核 FrameMetrics 端点、ARR 投票、ANGLE 和历史版本分界。对照 Android 16/17 CDD、Vulkan 实现指南、AndroidX WebGPU 发布说明及制品、android17-6.18-2026-06_r6 共享与同步接口。用合成 FrameTimeline 事件在 Perfetto v54.0 验证 SQL 关联，不代表设备、GPU 或面板实测。以下为此前的分项核验记录：2026-12-16 分项核对 android-17.0.0_r1 普通硬件加速窗口的录制、绘制、BufferQueue 与 BLAST 事务、合成和 fence，复核 deadline、受保护内容、槽位容量与 buffer stuffing。对照 Vulkan NDK 声明和 AndroidX WebGPU 1.0.0-alpha06 源码区分命令记录与提交。未做设备或 GPU 实测，其他版本结论沿用此前核验范围。2026-12-15 沿 android-17.0.0_r1 核对回调顺序、View 失效与绘制、HWUI 同步和取帧、BLAST 事务、Layer 与 FrameTimeline 关联、合成及 fence、ARR 滚动速度和后端选择。交叉核对历史节点、Android 16/17 CDD、WebGPU alpha06 发布说明与制品、android17-6.18-2026-06_r6 同步接口。主机 JVM 探针只验证速度换算、阈值选择和回退等分支，依赖使用测试桩；未做设备、GPU 或面板实测。此前分项核验记录：2026-12-14 核对 android-17.0.0_r1 FrameMetrics 的同步指标端点、DrawFrameTask 的入队与解锁分支、CanvasContext 的 SyncStart 记录位置，补明 SyncQueued 到 SyncStart 之间既可能有队列等待，也可能有已接单后的准备工作，并给出按 VSyncId 对齐 postAndWait/DrawFrames 与检查线程调度的入口。保持 FrameMetrics 源码不变的主机 JVM 探针通过 15 个场景、164 条断言；依赖桩和合成时间数组仅验证指标运算、不可用 ID 与复制，不代表 Android 线程调度、设备或 GPU 实测。另复核 traversal 调度、Choreographer 回调顺序、FrameMetrics 官方 API 级别与 Perfetto 的 Android 12/SurfaceView 覆盖提示。历史里程碑、CDD、kernel 及其他图形 API 未全量重新认证，status 保持 ready-for-review，confidence 维持 medium。2026-12-12 核对 android-17.0.0_r1 GraphicBuffer 的 usage 包含关系与 protected 位一致性，以及 BufferQueueProducer 的 Consumer usage 合并、槽位等待、独立分配等待和新建 buffer 分支；修正 usage 变化必然重分配的表述，并标明该 tag 的 buffer reallocation 事件中 actual/requested 标签与参数来源相反。原样提取 needsReallocation 的主机 C++ 探针通过 1032 个测试用例，类包装与 usage 值为测试桩和输入，不代表实际分配、BufferQueue 并发、设备或 GPU 实测。历史里程碑、CDD 与 kernel 未全量重新认证，status 保持 ready-for-review，confidence 维持 medium。2026-12-12 核对 android-17.0.0_r1 GraphicsEnvironment 的 manifest ANGLE 偏好分支、设备/vendor API 门槛、选择优先级及加载前提示边界，并与官方 Vulkan/ANGLE 文档交叉核对；补明 Essential Tier、低内存和 ro.vendor.api_level < 202604 仅约束该请求分支。原样提取 queryAngleChoice 及两个 helper 的主机 JVM 探针通过 14 个用例，依赖与输入使用测试桩，不代表 Android 设备、驱动加载或 GPU 实测。另复核 RenderNode 字段、DrawFrameTask 解锁时序、HWUI 默认后端、Display 速度映射及 View layer 契约；历史里程碑、CDD 和 kernel 未全量重新认证，status 保持 ready-for-review，confidence 维持 medium。2026-12-10 核对 android-17.0.0_r1 Window 的 FrameMetrics 监听硬件渲染前提、回调内对象有效期与丢报告计数，以及 FrameTimeline.cpp 的 actual 起点回退、预测失效和 dropped 结束点；对照 Perfetto 官方文档修正多 Surface 时间线覆盖承诺，补明按 Layer、Prediction type、Present Type 和 On time finish 判读。另复核 FrameMetrics 指标端点、FLAG_JANK_API 与 IGraphicBufferProducer 的 dequeue fence 契约。未作设备或 GPU 实测，历史里程碑、CDD 与 kernel 结论未全量重新认证，status 保持 ready-for-review，confidence 维持 medium。2026-12-10 核对官方 ARR 概览及 android-17.0.0_r1 Composer3 的 DisplayConfiguration、VrrConfig、DisplayCommand 契约，修正将基础 VSync 周期与内容呈现间隔混同的解释；补明同一显示模式内的解耦、非 ARR 配置边界与 Perfetto 轨道判读。复核 FrameMetrics 指标端点、不可用返回值及 Display 建议帧率、速度映射查询契约。240 Hz/120 Hz 示例来自官方文档并校验换算，未作设备、面板或 GPU 实测；其余历史里程碑、兼容条款及 kernel 结论未逐项重新认证，status 保持 ready-for-review，confidence 维持 medium。2026-12-09 核对 android-17.0.0_r1 Choreographer 的一次性 VsyncCallback、Looper 线程归属、FrameData/FrameTimeline 有效期和纳秒时基，并与官方回调契约交叉核对。用保持源码类实现不变的主机 JVM 探针验证回调外访问、数组浅拷贝和对象复用，补明异步处理应在回调内复制 long 值；该探针使用依赖桩和测试输入，不代表设备调度或 GPU 实测。另核对 FrameRateVelocityPoint 阈值示例和 Perfetto FrameTimeline 覆盖限制；未重新认证其余历史里程碑、兼容条款及 kernel 结论，status 保持 ready-for-review，confidence 维持 medium。2026-12-08 核对 Android 17 FrameMetrics 的 TOTAL_DURATION、GPU_DURATION 与 DEADLINE 端点，沿 CanvasContext 的 SurfaceStats 回调及无统计回退分支追踪 GPU 完成时间，修正把 GPU_DURATION 当作硬件执行时长或工作量的解释；补明不可用指标返回 -1 与 VSyncId 的 FLAG_JANK_API 条件。另复核 Display 的建议帧率参数、当前 Display 速度映射与重新查询契约，以及 Perfetto 的 Android 12 起始版本、SurfaceView 覆盖限制和 App actual timeline 结束点。其余条目保留既有核验范围，未作全篇逐项重新认证，confidence 维持 medium。2026-10-22 核对 Android 17 的 HWC/CompositionEngine、hwcomposer2 与 Composer3 契约，区分物理/虚拟显示的 present fence、上一帧 buffer 的 release fence 和 TV 特定图像处理延迟，并修正客户端合成与 present 顺序及 presentOrValidate 适用条件。对照 Android 16/17 CDD 的 Vulkan 1.1 强制条款与 1.3 强烈推荐，移除仅据 Implement Vulkan 推导的统一 Vulkan 1.4 launch-device 保证，保留两类官方材料尚未对齐的边界。2026-10-22 依据 Android 17 BufferQueueProducer/Consumer 与 IGraphicBufferProducer 契约修正 dequeue/acquire 上限的持有方，并补明 Producer 再次写入与 Consumer 读取所需的 fence 依赖；复核 FrameMetrics 指标端点、Display 帧率映射、DrawFrameTask 同步与 AutoSingleLayer 条件，并保留官方文档对旧 Always 模式风险及 FrameTimeline 的 Android 12 起始版本和 SurfaceView 覆盖限制。2026-10-20 核验了 Android 17 的 traversal 调度、HWUI 后端属性、BLAST buffer transaction、BufferTX、AutoSingleLayer 条件、FrameTimeline 对象与 Display 帧率查询签名；历史核验覆盖 Android 5.0 的 OpenGLRenderer/RenderThread 分工及 Android 11 的 BLAST 接入分支。官方文档核对了旧 Always 模式风险和 FrameTimeline 的 SurfaceView 覆盖提示。另核对了 Android 17 FrameMetrics 指标端点与 VSyncId、ANGLE 的可选性及 prefer_angle 回退契约、Implement Vulkan 的 launch-device 条件，并用 WebGPU alpha06 发布说明及 Google Maven 实际 AAR/源码核对最低 SDK、Java Builder 迁移与文档警告。其余版本里程碑、CDD 全部兼容条款及 kernel 结论未逐项重新核验。'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part1-fundamentals/ch02-rendering/01-rendering-overview.md
- src/part1-fundamentals/ch02-rendering/09-rendering-evolution.md
---

# Android 渲染架构与版本演进

一次触摸已经改变了 View 的状态，下一帧却没有按时出现在屏幕上。问题可能出在主线程遍历、RenderThread、GPU、应用侧 BufferQueue、SurfaceFlinger，甚至显示合成阶段。只看一段 `draw` 耗时，我们很难判断阻塞发生在哪里。

分析这类问题，我们先把两个问题问清楚：

1. 谁在生产图形缓冲区，缓冲区交给了哪一个 Surface？
2. 当前观察到的事件位于“生成内容”“提交缓冲区”“系统合成”还是“显示呈现”阶段？

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`；历史部分覆盖 Android 3.0 到 Android 17。

下文以普通应用的硬件加速窗口为例，从 View 和 HWUI（View 的硬件加速渲染管线）讲到 BufferQueue、BLAST、SurfaceFlinger、Hardware Composer（HWC）和显示设备。内核部分只讨论缓冲区共享与同步。

我们先记住几个贯穿全文的对象。Producer 通过 Surface 提交图形缓冲区（buffer），BufferQueue 管理 buffer 在 Producer 与 Consumer 之间的流转；到了 SurfaceFlinger，我们按 Layer 区分参与合成的内容。

BLAST 把窗口的 buffer 更新与 Layer 属性变化协调到 SurfaceControl 事务里。SurfaceFlinger 为这一帧选定 buffer 的动作叫 latch。选中和能读是两件事：异步读写什么时候完成，要看相应的同步信号（fence）。

分析一帧时，我们沿应用的 VSync 回调追到 UI 线程、RenderThread，再按 buffer 和 fence 的依赖关系追到 SurfaceFlinger 与 HWC。GPU 工作可能在 buffer 提交后才完成。

## 帧生产、缓冲与系统合成

这一节我们沿一帧的完整路线走一遍：先分清内容走哪条输出路径，再依次看主线程、HWUI、BufferQueue、BLAST、SurfaceFlinger 与 HWC 各自负责什么，最后讲怎么用 Perfetto 把这些阶段串成一条可核对的链路。

### 1. 输出拓扑分类

拿到一段渲染 trace，我们先要分清内容从哪条路径画出来。这里的输出拓扑，指一类内容由哪个 Producer 生成、经过哪个 Surface 和 BufferQueue，并最终成为哪个 Layer。“Android 渲染”包含多种数据路径，它们可能同时出现在一个窗口里，Producer 和 BufferQueue 却未必是同一套。

| 内容类型 | 主要生产者 | 提交目标 | 常见特征 |
| --- | --- | --- | --- |
| 普通 View / Compose UI | 应用进程中的 HWUI | 宿主 App Window 的 Surface | 主线程生成 UI 状态和绘制记录，RenderThread 驱动 Skia 绘制 |
| `TextureView` 内容 | 相机、解码器、OpenGL 等生产者 | 关联 `SurfaceTexture` 的 Surface | HWUI 采样外部纹理，结果进入宿主窗口缓冲区；软件绘制时 `TextureView` 不显示内容 |
| `SurfaceView` 内容 | 相机、解码器、游戏引擎等生产者 | 独立 Surface / Layer | 内容有独立缓冲区队列，SurfaceFlinger 与宿主窗口一起合成 |
| 视频解码 | Codec / vendor 组件 | Surface 对应的 BufferQueue | 生产节拍、色彩格式和保护内容约束与普通 UI 不同 |
| 游戏或自建引擎 | EGL / Vulkan 应用代码 | NativeWindow / Surface | 应用自行组织渲染循环与 GPU 工作 |
| WebView / Flutter 等框架 | 框架自身加上 HWUI 或独立 Surface | 取决于具体实现和模式 | 不能仅凭控件名称推断缓冲区拓扑 |

“标准应用窗口路径”指普通 View 或 Compose 内容经过承载 View 树的 App Window，再从该窗口的 HWUI Surface 输出。`SurfaceView` 走的是独立内容生产路径，Flutter、WebView、Camera、视频这些场景也各有自己的拓扑，都要按实际路径单独分析。

Perfetto 中出现多个 Layer 时，先按生产者和 Surface 拆开看。比如视频画面停了，播放器的按钮还在响应：如果视频用的是 `SurfaceView`，先查独立 Surface 是否仍然有效，再追解码器提交的 buffer。绘制线程只能在 `surfaceCreated()` 和 `surfaceDestroyed()` 之间访问这块 Surface。

<!-- gracker-diagram: ch02-01-surface-topologies -->
![SurfaceView 与 TextureView 改变内容合成位置](../../assets/diagrams/ch02/ch02-01-surface-topologies.png)

图：SurfaceView 内容通常保留独立 Surface/Layer，与宿主窗口分别进入系统合成；TextureView 的外部 buffer 则由 HWUI 作为纹理采样，主体内容进入宿主 Window buffer。是否使用硬件叠加平面由整屏条件与设备能力决定。

### 2. 标准应用窗口的一帧经过哪些阶段

下面以普通硬件加速窗口中需要绘制并提交 buffer 的一帧为例，把 UI 线程的回调和下游处理分开画，免得把并行工作读成串行调用。

```text
UI 线程
  状态变化 → invalidate() / requestLayout() → ViewRootImpl.scheduleTraversals()
  Choreographer.doFrame()
    INPUT → ANIMATION → INSETS_ANIMATION → TRAVERSAL
      └─ TraversalCallback.onVsync() → doTraversal() → performTraversals()
           按需 measure / layout / draw，更新 RenderNode 的 DisplayList
           ThreadedRenderer → HardwareRenderer.syncAndDrawFrame() → 提交给 RenderThread
    TRAVERSAL 回调返回后 → COMMIT

渲染与显示（从上面的提交点接着看）
  RenderThread 同步状态 → 获取窗口 buffer → Skia 绘制并提交 GPU 工作
    ↓ queueBuffer（携带写入完成的 fence）
  BLASTBufferQueue 取得 buffer，将它写入 SurfaceComposerClient::Transaction
    ↓ 事务提交
  SurfaceFlinger 筛选并应用事务 → 更新 Layer 快照 → latch
    ↓
  HWC 协商合成方式（满足条件时可通过 presentOrValidate 直接提交）
    ↓ 常规路径
  需要客户端合成时，由 RenderEngine 生成 client target
    ↓
  HWC present → 取得 present fence 和适用的 Layer release fence
```

其中，client target 是 SurfaceFlinger 执行客户端合成时生成的中间输出缓冲区。present fence 标记接口约定的呈现时刻：物理显示可能是开始呈现或开始向面板传输，虚拟显示则是输出 buffer 写入完成。release fence 保护相应 buffer 何时可以再次写入；两者对应的对象和帧号可能不同，signal 的先后顺序要按具体契约判断，见下文 Fence 一节。

这些阶段大多是并行推进的：主线程、RenderThread、GPU、SurfaceFlinger 和显示硬件常常重叠处理不同的帧。所以分析时我们要保留帧号、VSync 周期和 fence 依赖，各段耗时直接相加，得不出整帧的结论。

#### 一帧至少跨越三个调度域

我们按执行域来读这张表，每一行给出代表线程或组件，以及它在这一帧里承担的工作：

| 调度域 | 代表线程或组件 | 主要职责 |
| --- | --- | --- |
| 应用 UI | `main` / `ViewRootImpl` / `Choreographer` | 处理输入、动画、布局和绘制记录 |
| 应用渲染 | `RenderThread` + GPU 队列 | 同步 RenderNode、执行 Skia 管线、产生窗口缓冲区 |
| 系统显示 | SurfaceFlinger / HWC / 显示设备 | 选择缓冲区、确定合成策略并呈现 |

“应用主线程已经画完”通常只说明 UI 侧工作到达了某个提交点；GPU 是否完成、SurfaceFlinger 是否 latch、像素是否开始被面板扫描，都要另外确认。

### 3. 主线程：从状态变化到 Traversal

这一节我们看主线程上的一轮遍历怎么排出来、又做了什么。Traversal 是 `ViewRootImpl` 发起的一轮窗口级遍历，做哪些 measure、layout 和 draw 由当前状态决定；一轮 traversal 未必覆盖整棵 View 树，重绘范围跟着失效状态走。

#### 3.1 `scheduleTraversals()` 合并同一轮请求

`ViewRootImpl.scheduleTraversals()` 用 `mTraversalScheduled` 避免重复调度，再把遍历回调交给 `Choreographer`。下面是[源码节选](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java#3307)，省略了注释：

```java
void scheduleTraversals() {
    checkThreadCompat();
    if (!mTraversalScheduled) {
        mTraversalScheduled = true;
        postTraversalBarrier();
        mChoreographer.postVsyncCallback(
                Choreographer.CALLBACK_TRAVERSAL, mTraversalCallback);
        notifyRendererOfFramePending();
        pokeDrawLockIfNeeded();
    }
}
```

这里的双参数 [`postVsyncCallback()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java#656) 是框架内部重载，`ViewRootImpl` 用它指定 `CALLBACK_TRAVERSAL`；应用从 API 33 起可以调用的是单参数版本，这种回调会被放进 `CALLBACK_ANIMATION`。所以在自己的 `onVsync()` 里打点，量到的是动画阶段的时刻，窗口开始遍历的时刻要从 traversal 回调的记录里找。

一次遍历还在等待执行时，多次 `invalidate()` 或 `requestLayout()` 可以共用这次调度。[`doTraversal()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java#3347) 先清掉 `mTraversalScheduled`，移除同步屏障，再调用 `performTraversals()`。我们判断请求会不会合并，看「是否已经有遍历在排队」，比看「是否还在同一轮消息循环」更可靠。

#### 3.2 Choreographer 的回调顺序

`Choreographer` 负责把输入、动画和 traversal 回调放到统一的帧节拍上分发。我们先把回调类型列出来：

```text
CALLBACK_INPUT
CALLBACK_ANIMATION
CALLBACK_INSETS_ANIMATION
CALLBACK_TRAVERSAL
CALLBACK_COMMIT
```

`doFrame()` 按这个顺序分发到期的回调。某一阶段没有到期回调时，`doCallbacks()` 直接返回，trace 上不一定能看到五段区间。

- 输入回调可以先改变状态，动画随后更新属性，traversal 再读取这些结果。
- 主线程在 INPUT 或 ANIMATION 阶段耗时过长，会挤压同一帧留给 TRAVERSAL 的时间。
- COMMIT 排在 TRAVERSAL 之后。本帧有没有提交新 buffer、有没有上屏，我们分别到 `queueBuffer` 和 present 记录里确认；COMMIT 回调执行过，说明不了这两件事。

#### 3.3 `performTraversals()` 按条件执行三大流程

`ViewRootImpl.performTraversals()` 是窗口级遍历的核心入口。根据布局请求、尺寸、可见性、Surface 状态和脏区域，它可能执行：

- 测量（measure）：计算 View 所需尺寸；
- 布局（layout）：确定 View 在父容器中的位置；
- 绘制（draw）：录制或更新需要重绘的内容。

三者都有条件判断。`android-17.0.0_r1` 的 `performTraversals()` 没有提供同名的显式系统 trace 区间，我们改为从 `Choreographer#doFrame` 的 traversal 回调范围，以及实际存在的 `measure`、`layout`、`draw-VRI[...]` 等区间来判断做了哪些工作。厂商或自定义 trace 即使标出方法名，也只说明这个方法被调用过；完整三步或整棵 View 树是否执行，要看实际存在的区间。

##### Measure：父子双方参与尺寸协商

父 View 通过 `MeasureSpec` 把尺寸约束传给子 View：

| 模式 | 含义 |
| --- | --- |
| `EXACTLY` | 尺寸已确定，子 View 应使用该尺寸 |
| `AT_MOST` | 子 View 可以选择不超过上限的尺寸 |
| `UNSPECIFIED` | 父容器没有给出这一方向的上限 |

自定义 View 需要依据内容、建议最小尺寸、padding 和 `MeasureSpec` 调用 `setMeasuredDimension()`。测量次数变多时，我们沿嵌套权重、父容器多轮协商、窗口尺寸变化、布局请求传播这几个方向排查；一次 `AT_MOST` 本身给不出根因。

##### Layout：位置与裁剪的分工

Layout 通过 `layout(l, t, r, b)` 和 `onLayout()` 确定子 View 的位置和尺寸。这两项都由父容器决定；内容是否被裁剪则属于绘制阶段的行为，还会受 `clipChildren`、`clipToPadding`、outline、显式 clip 和变换影响。

因此，我们把“子 View 位于父 View 范围内”与“超出父 View 范围的像素会不会显示”分开判断，后者由绘制阶段的裁剪逻辑决定。

##### Draw：生成绘制记录

硬件加速窗口中，`View.draw()` 及其相关分发逻辑通过 `RecordingCanvas` 记录绘制命令。它们描述“画什么”和状态变换；主线程通常不在这里当场把最终像素光栅化到显示缓冲区，光栅化留给后面的渲染阶段。

我们看 [`View.draw()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java#25493) 的实现，不需要边缘渐隐时，主要顺序是：

1. `drawBackground()` 绘制背景；
2. `onDraw()` 绘制自身内容；
3. `dispatchDraw()` 绘制子 View；
4. 按需绘制自动填充高亮和 Overlay；
5. `onDrawForeground()` 绘制前景、滚动条等，再按需绘制默认焦点高亮。

启用边缘渐隐时，绘制内容前还可能保存图层，画完子 View 后再绘制渐隐效果并恢复图层。滚动偏移在录制时就可能通过 `canvas.translate()` 处理，不是画完背景后的固定步骤。

#### 3.4 `invalidate()` 与 `requestLayout()` 的分工

这两种请求表达的失效类型不同，下表列出各自的意思和可能触发的工作：

| API | 主要表达 | 可能触发的工作 |
| --- | --- | --- |
| `invalidate()` | 整个 View 的显示内容失效 | 请求重绘，不主动请求重新测量或布局 |
| `requestLayout()` | 当前 View 的测量结果或位置可能失效 | 向父级传播布局请求，并调度 traversal |

自定义 View 的绘制数据变了，通常在 UI 线程调用 `invalidate()`；从其他线程请求重绘，用 `postInvalidate()`。如果变化还会影响测量结果，就要同时考虑 `requestLayout()`。它会标记当前 View 需要布局，父级已经请求过布局时，不再向该父级重复传递。两种请求都可能汇入下一次 traversal。

这里的「整个 View 失效」说的是 View 这一侧的失效范围，GPU 实际重画哪块区域要另外看。[`invalidate(Rect)` 和四个坐标参数的重载](https://developer.android.com/reference/android/view/View#invalidate(android.graphics.Rect)) 在 API 28 弃用。文档说明，API 21 起系统自行计算更新区域，不再按调用者传入的矩形限定重绘；API 19 及以下还可能改写传入的 `Rect`。[`ViewGroup.invalidateChild()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewGroup.java#6244) 在硬件加速路径上直接通知 `onDescendantInvalidated()`，由 RenderThread 计算实际变化区域。排查时我们把两件事分开看：哪些 View 重新录制了绘制命令，以及最终哪些像素需要更新。

我们排查主线程问题时，建议同时看：

- 调用频率：是否在循环或动画中反复请求布局；
- View 树规模：深度、宽度以及复杂容器；
- 自定义 `onMeasure()`、`onLayout()`、`onDraw()` 的耗时；
- 是否发生窗口 relayout（重新协商尺寸和 Surface）、Insets（系统栏等占用区域）或配置变化；
- traversal 相对 VSync 的开始时间和结束时间。

### 4. HWUI：从绘制命令到 RenderThread

主线程把绘制命令录进 RenderNode 之后，这些命令要由 RenderThread 同步，再由 Skia 和 GPU 变成窗口 buffer。这一节我们看命令怎么保存、怎么录制，以及 UI 线程在哪个点上把它们交给 RenderThread。

#### 4.1 RenderNode 保存可复用的绘制记录

硬件加速的 View 树会用 `RenderNode` 表示可独立更新和复用的渲染节点。主线程把 Canvas 操作录制为 DisplayList（可回放的绘制命令列表），后续帧若某个节点内容没有失效，HWUI 可以复用已有记录。

复用也有复用的成本：属性同步、树遍历、裁剪、合批（合并可一起提交的绘制操作）、资源生命周期和最终 GPU 工作仍可能涉及该节点。DisplayList 省下的，主要是重复执行 Java 绘制代码和重复生成绘制命令这部分开销。

native `RenderNode` 同时维护当前状态与暂存状态（staging state）。与 DisplayList 同步有关的字段和方法见下面的声明节选（按字段和方法分组）：

```cpp
bool mNeedsDisplayListSync;
DisplayList mDisplayList;
DisplayList mStagingDisplayList;

void syncDisplayList(TreeObserver& observer, TreeInfo* info);
void pushStagingDisplayListChanges(TreeObserver& observer, TreeInfo& info);
```

这些声明与实现位于：

- `frameworks/base/libs/hwui/RenderNode.h`
- `frameworks/base/libs/hwui/RenderNode.cpp`

主线程更新 staging 数据，RenderThread 在同步阶段把需要的变化推入渲染侧状态。例如我们看 `syncDisplayList()`：它会把 `mStagingDisplayList` 移到 `mDisplayList`，供渲染侧使用。

#### 4.2 `RecordingCanvas` 负责录制

Java 层 `RecordingCanvas` 的绘制 API 最终进入 `BaseRecordingCanvas` 等实现。以绘制 RenderNode 为例，native 入口由框架内部桥接完成。阅读源码时要区分：

- Java Canvas API；
- JNI/native 方法；
- Skia/HWUI DisplayList 操作；
- RenderThread 上的执行。

我们看到 `drawRect()`、`drawBitmap()` 或 `drawRenderNode()` 返回，说明相应的调用已经完成；对硬件加速 Canvas 来说，GPU 的执行通常还在后面。

<!-- gracker-diagram: ch02-01-traversal-record-sync -->
![重复 UI 请求合并调度，再按状态录制与同步](../../assets/diagrams/ch02/ch02-01-traversal-record-sync.png)

图：mTraversalScheduled 合并的是待执行遍历的调度，实际 measure/layout/draw 仍由状态决定。硬件加速路径先录制 RenderNode/DisplayList，再同步到 RenderThread；录制返回时，GPU 的像素生成通常还在后面的阶段。

#### 4.3 `syncAndDrawFrame()`：UI 到 RenderThread 的提交点

`ThreadedRenderer` 通过 `HardwareRenderer` 把帧信息提交给 native 渲染代理，核心入口名为 `syncAndDrawFrame()`。它连接两类工作：

1. UI 线程准备帧信息和 RenderNode 变化；
2. RenderThread 同步状态并安排绘制。

[`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp#106) 里有两个独立判断。`syncFrameState()` 的返回值决定能否提前唤醒 UI 线程；是否跳过本帧绘制，则要看 `skippedFrameReason`。允许提前唤醒时，UI 线程可以在 `CanvasContext::draw()` 之前继续执行；否则要等 RenderThread 处理完绘制或跳过绘制的分支。

排查主线程的提交等待时，我们还要检查 `SyncStart` 之前发生了什么。[`DrawFrameTask::drawFrame()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp#72) 先记录 `SyncQueued`，再入队并等待；`SyncStart` 到 [`CanvasContext::prepareTree()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp#544) 才记录。两点之间可能包含 RenderThread 队列等待，也可能包含任务已开始后的 `makeCurrent()`、layer 更新等准备工作。[`FrameMetrics.SYNC_DURATION`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameMetrics.java#297) 只按 `ISSUE_DRAW_COMMANDS_START - SYNC_START` 计算；数值很短时，此前的等待也仍然可能存在。

`syncAndDrawFrame()` 的返回值或 slice 结束，只说明这次提交告一段落；GPU、BufferQueue 消费和屏幕呈现推进到哪一步，要看后续阶段的记录。

#### 4.4 RenderThread 与 GPU 的并行

RenderThread 负责准备并提交 GPU 命令。GPU 在独立队列中执行这些命令，因此可能出现：

```text
主线程准备 Frame N+1
RenderThread 提交 Frame N
GPU 执行 Frame N-1
SurfaceFlinger 合成更早的一帧
```

这种重叠是图形管线维持吞吐量的基础。在 GPU track（Perfetto 中记录 GPU 工作的时间轨道）上看到一段工作超过一个刷新周期，先别急着判定掉帧。我们要沿着 fence 找到目标帧依赖的 GPU 工作，再结合队列深度和 FrameTimeline，确认它是否让这一帧错过了 deadline（该帧必须就绪的截止时刻）。

<!-- gracker-diagram: ch02-01-pipeline-overlap -->
![不同执行域可以同时推进不同帧](../../assets/diagrams/ch02/ch02-01-pipeline-overlap.png)

图：轨道只是并行关系示意，宽度和相位按示意阅读即可，各域也未必总相差一帧。应使用目标帧号、fence 和 deadline 关联依赖；一段 GPU 工作跨刷新周期，还要结合依赖和 deadline 确认它是否真的挡住目标帧。

#### 4.5 SkiaGL、SkiaVulkan 与渲染后端

Skia 是 Android 使用的二维图形引擎；渲染后端决定它通过哪套图形 API 把命令交给 GPU。HWUI 包含 Skia OpenGL 与 Skia Vulkan 两条管线：

- `SkiaOpenGLPipeline`
- `SkiaVulkanPipeline`

先看 [`Properties::peekRenderPipelineType()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/Properties.cpp#216)。后端尚未确定时，`ro.hwui.use_vulkan` 为 true，`debug.hwui.renderer` 的默认值就是 `skiavk`，否则是 `skiagl`。最终读到 `skiavk` 走 SkiaVulkan，其他值走 SkiaGL。`getRenderPipelineType()` 会保存选择结果，之后再查询就直接返回它。

所以我们要区分启动时的配置和进程已经选定的后端。只看当前属性，尤其是进程启动后改过的调试属性，我们判断不了这个进程是否已经切换后端，也看不到它加载了哪个 GPU 驱动。

Vulkan 与 OpenGL ES 的 CPU 开销、驱动行为、着色器编译、内存压力和功耗表现依赖具体设备及负载；要判断某一帧的快慢，回到该帧的 trace 和计数器，后端名称本身给不出答案。

### 5. BufferQueue：共享缓冲区的流转

窗口 buffer 在 Producer 和 Consumer 之间怎么流转、槽位处于什么状态、什么时候会等，都要从 BufferQueue 的规则里看。这一节我们按这个顺序来看。

#### 5.1 Producer 与 Consumer

绘制记录要变成屏幕上的像素，先得解决缓冲区在两边怎么流转。一条 BufferQueue 连接一个图形缓冲区生产者和一个消费者：

```text
Producer                         Consumer
dequeueBuffer()
    ↓
满足 dequeue 返回的 fence 依赖（如有）
    ↓
写入或渲染 GraphicBuffer
    ↓
queueBuffer(fence)
                                acquireBuffer()
                                    ↓
                                满足传入的 fence 依赖后才能读取像素
                                    ↓
                                releaseBuffer(releaseFence)
```

`queueBuffer()` 主要提交缓冲区槽位、元数据和同步信息。GraphicBuffer 背后的内存通过句柄共享，正常路径不需要在 `queueBuffer()` 时复制整张图片。

`dequeueBuffer()` 返回的 fence 约束 Producer 再次写入的时机：要等这个 fence signal 之后才能覆写 buffer；`queueBuffer(fence)` 携带的 fence 则交给 Consumer，约束读取本帧内容的时机。槽位交还了，上一轮异步使用却可能还在进行；前一项契约见 [`IGraphicBufferProducer.h`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferProducer.h#233)。

我们看到 `queueBuffer()` 成功，只说明生产者把缓冲区置为可消费状态；SurfaceFlinger 有没有 latch、显示设备有没有呈现，要沿下游的 transaction 和 fence 继续看。

#### 5.2 槽位状态

BufferQueue 中常见的槽位状态为：

| 状态 | 含义 |
| --- | --- |
| `FREE` | 当前可供生产者选择 |
| `DEQUEUED` | 已由生产者取得，正在写入或准备 |
| `QUEUED` | 已提交，等待消费者获取 |
| `ACQUIRED` | 已由消费者获取，尚未释放 |

`mMaxDequeuedBufferCount` 约束 Producer 取走的 buffer，`mMaxAcquiredBufferCount` 对应 Consumer 持有的 buffer。后者是配置值，和 Consumer 某一时刻的实际持有数是两回事：[`acquireBuffer()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp#98) 允许 Consumer 先取得新 buffer 再释放旧 buffer，另有 `mAllowExtraAcquire` 控制的额外分支。

`BufferQueueCore` 的初始配置中可看到最大 acquired 和 dequeued 数的默认值；实际最大缓冲区数量由运行时条件计算，并不是全系统固定的三个，要以当时的队列状态为准。

<!-- gracker-diagram: ch02-01-bufferqueue-slot-cycle -->
![BufferQueue 槽位流转与两次安全使用条件](../../assets/diagrams/ch02/ch02-01-bufferqueue-slot-cycle.png)

图：常见流转是 FREE→DEQUEUED→QUEUED→ACQUIRED→FREE。dequeue 返回的 fence 保护生产者再次写入，queue 携带的 fence 则保护消费者读取；槽位回到可流转状态时，此前的异步工作可能仍在收尾。

#### 5.3 “三缓冲”与队列状态

双缓冲或三缓冲常被用来描述生产、消费和显示可以同时占用多个缓冲区，但 Android 的 BufferQueue 深度具有动态性：

- 所选 buffer 的尺寸、格式或 usage（缓冲区用途属性）不满足请求时，可能需要重新分配；
- `getMinUndequeuedBufferCountLocked()` 根据 Consumer 的 acquire 配置和队列模式，计算 Producer 至少要留下多少个 buffer 不取走；
- async（异步入队） / shared buffer（共享同一缓冲区）等模式会改变规则；
- dequeue/acquire 上限（分别对应 Producer 的 DEQUEUED buffer 和 Consumer 的 ACQUIRED buffer）会限制可并行持有的缓冲区；
- fence 未完成时，槽位即使逻辑上可流转，也未必能安全复用。

我们判断 usage 是否满足请求，要按位看。`dequeueBuffer()` 先合并 Consumer 的 usage；在尺寸、格式和 `layerCount` 均匹配时，[`GraphicBuffer::needsReallocation()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/ui/GraphicBuffer.cpp#234) 检查现有 usage 是否覆盖请求位，并要求 `USAGE_PROTECTED`（受保护内容用途位）一致。仅减少部分非 protected 用途位，并不必然重分配；仅凭 usage 数值变化，判断不了实际是否发生过分配。

多一个可用缓冲区有时能减少生产者因暂时无槽位而停顿，但队列持续堆积也可能增加输入到显示的延迟。“三缓冲”对卡顿和延迟的净效果，我们要按队列状态逐帧看。

#### 5.4 队列背压的表现

背压（backpressure）指 Consumer 的处理或释放速度反过来限制 Producer，通常就体现为 Producer 等待可用槽位：队列有上限，压力以等待的形式传回生产侧。

应用生产速度超过消费者处理速度时，常见结果包括：

- `dequeueBuffer()` 等待可用槽位；
- 应用被 VSync 节奏约束，生产节奏有上限；
- 队列中的缓冲区在特定模式下按规则被替换或跳过；
- SurfaceFlinger 选择满足 latch 条件的缓冲区；
- `Choreographer` 收到等待 buffer 释放的通知后，可能进入 buffer stuffing（缓冲区持续积压）恢复流程，调整后续帧的节奏。

不同 Surface 类型、present mode（缓冲区如何排队与呈现的模式）和 BufferQueue 配置都会改变行为；“多画的帧都会被丢掉”这类笼统说法，要放回这些具体条件下才能评判。

排查长 `dequeueBuffer` 区间时，我们还要把槽位等待、分配等待与实际分配分开。[`dequeueBuffer()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp#508) 在没有空闲 buffer 且已有分配尚未完成时，会进入 `waitWhileAllocatingLocked()`；选定槽位后，也可能新建 `GraphicBuffer`。启用相应 trace 后可以搜 `waitWhileAllocatingLocked` 和 `buffer reallocation`，再对照 BufferQueue 槽位与调用栈，确认时间花在哪个分支。

在 `android-17.0.0_r1` 的 [`buffer reallocation` 事件](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp#598) 中，`actual` 后打印的是本次请求参数，`requested` 后打印的是原 buffer 属性；这两个文本标签与参数含义相反。我们分析时按参数来源辨认新旧属性，其他版本需重新核对。

### 6. BLAST：把窗口缓冲区与 SurfaceControl 事务对齐

#### 6.1 标准 App Window 中的 BLASTBufferQueue

普通硬件加速窗口里，HWUI 是 Producer，应用进程内的 `BLASTBufferQueue` 是 Consumer。看 [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp#589)，它调用 `acquireBuffer()` 时把 `waitForFence` 设为 `false`。也就是说，BLAST 可以先拿到 buffer 和 fence，转交给下游，不必在这里等 GPU 写完像素。

[`setBuffer()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp#667) 把 buffer、fence、帧号和释放回调等写进 `SurfaceComposerClient::Transaction`。使用本地事务时，BLAST 合并待处理的更新后调用 `apply()`；如果调用方传入了事务，这里只更新该事务，由外部提交。

这条路径可以简化为：

```text
HWUI Producer
    │ queueBuffer
    ▼
应用进程内 BLASTBufferQueue
    │ acquire buffer
    │ Transaction::setBuffer(...) → 本地提交或交给外部提交
    ▼
SurfaceFlinger 中对应 Layer 的待处理事务
```

这里我们提两个容易踩的坑：

- 事务传递的是缓冲区句柄、同步对象和元数据，SurfaceFlinger 并不通过 Binder 接收整帧像素副本。
- BLAST acquire 到缓冲区之后，还要经过事务应用、Layer 状态更新、latch、合成与 present，BLAST 事件离显示完成还有一段距离。

#### 6.2 `BufferTX - <layerName>` 的含义

SurfaceFlinger 的 Layer 追踪中可看到形如 `BufferTX - <layerName>` 的计数器，命名定义位于 `frameworks/native/services/surfaceflinger/Layer.h`。

SurfaceFlinger 收到有效的 buffer 更新时递增计数；[`Layer`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp#858) 在待处理的 buffer 被覆盖丢弃、或 latch 时换入不同的 buffer 等路径上递减计数。所以我们看到计数下降，先查对应 Layer 的 `setBuffer` 和 `latchBuffer` 事件里记录的帧号，再看 present 记录。只凭一次下降，我们还分不出这个 buffer 是被采用还是被替换。

分析时应把下面几类指标分开：

| 指标 | 所在边界 |
| --- | --- |
| dequeue / queue / acquire / release | 某条 BufferQueue 的槽位生命周期 |
| `BufferTX - layerName` | SurfaceFlinger Layer 的缓冲区事务积压 |
| FrameTimeline expected / actual | 分别记录 App 或 SurfaceFlinger 的预期与实际工作区间；App 区间结束不等于已经上屏 |
| HWC validate/ present | 显示合成与提交阶段 |

### 7. Fence：说明“什么时候可以安全使用”

图形管线用 fence 表达跨 CPU、GPU、合成器和显示设备的异步完成关系。几类 fence 名称相近，等待的方向却不一样，我们按下表区分：

| Fence | 谁等待 | 表达的条件 |
| --- | --- | --- |
| acquire fence | Consumer | Producer 对该缓冲区的写入何时完成，Consumer 何时可以安全读取 |
| release fence | 后续复用该缓冲区的一方 | 当前 Consumer 何时不再使用该缓冲区，何时可以安全重写 |
| present fence | SurfaceFlinger / 显示时序追踪 | 物理显示开始呈现或传输本帧的边界；虚拟显示则表示输出 buffer 写入完成 |

从应用进程到 SurfaceFlinger 这条队列上，应用是 producer，BLAST/系统侧消费逻辑接收带有 acquire fence（保护 buffer 读取时机的同步对象）的缓冲区。到了 HWC 和显示设备一侧，SurfaceFlinger 又要处理 client target、各 Layer 和 display present 相关的 fence。

#### 7.1 Present fence 的信号时机

[`hwcomposer2.h` 的 `presentDisplay` 契约](https://android.googlesource.com/platform/hardware/libhardware/+/android-17.0.0_r1/include_all/hardware/hwcomposer2.h#1805) 区分了三种情况：物理显示的视频模式面板在本帧开始出现的 VSync 发出信号；命令模式面板在开始向面板内存传输时发出信号；虚拟显示在输出 buffer 写入完成、可以安全读取时发出信号。物理显示的 present fence 信号发出时，整屏扫描和所有像素的光学响应未必已经完成。

HWC 返回的某个 Layer release fence 则约束该 Layer 上一帧 buffer 的读取结束时机。SurfaceFlinger 还可能合并客户端合成的 GPU 读取依赖，见 [`Output::presentFrameAndReleaseLayers()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/CompositionEngine/src/Output.cpp#1726)。我们排查复用阻塞时，要核对 release fence 对应的 Layer、buffer 和帧号；本帧 buffer 何时可覆写，以对应的 release fence 为准。

Android 17 的 Composer3 还允许特定 TV 图像处理路径返回 `LayerPresentFence`，记录某层相对 Display present 的额外延迟；[`PresentFence.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/PresentFence.aidl#31) 明确注明，这种行为偏离 `SurfaceControl.Transaction` 的通常契约，仅允许用于需要该功能的 TV 设备。分析这类设备时，还需区分 Display 与 Layer 的呈现时刻。

对于“输入到用户看到变化的总延迟”，应用 trace、FrameTimeline 和 present fence 只能覆盖其中一部分，还需结合触摸采样、显示扫描、像素响应、显示后处理和外部显示设备特性。

#### 7.2 fence 等待的上游原因

一次 fence wait 只能说明依赖尚未满足。上游原因可能是：

- GPU 工作排队或执行时间长；
- producer 提交过晚；
- 前一消费者仍持有缓冲区；
- HWC 或显示设备尚未释放资源；
- 跨进程事务与目标 VSync 错位。

我们要沿 fence 的生产者方向追上去，才能确定责任阶段。

### 8. SurfaceFlinger：接收事务、选择内容并组织合成

SurfaceFlinger 管理系统可见 Layer 的状态，接收来自 WindowManager、应用和系统组件的 SurfaceControl transaction（对 Layer 状态的一组原子更新）。现在的实现已经把 Layer 前端状态、快照生成、调度、合成规划和显示设备交互分到多个模块，早已超出“收到 VSync 后遍历所有 Layer 并画到屏幕”这一个函数的规模。

一轮显示处理涉及的核心概念包括：

1. 接收事务，在处理待提交事务时检查时间、依赖和 acquire fence 等条件；
2. 应用符合条件的事务，更新 Layer 前端状态与可见性；
3. 生成供当前合成决策使用的 Layer 快照；
4. 根据 Layer 是否有新内容或需要释放旧 buffer 等条件决定是否执行 latch；
5. 结合 damage（本帧相对上一帧变化的区域）、几何、色彩、protected content（受保护内容）等信息准备合成；
6. 与 HWC 协商合成方式，常规路径调用 validate；
7. 对需要客户端合成的部分调用 RenderEngine，准备 client target 及其 acquire fence；
8. 向 HWC 提交 present，并传播 present 与 release 同步信息。

具体执行路径受 Scheduler、显示设备、Layer 状态、预测结果和 HWC 返回值影响。我们在 trace 里分析 SurfaceFlinger 时，围绕当前帧的事务、Layer、FrameTimeline 与 HWC 事件建立对应关系。

#### 8.1 Latch 的选择条件

SurfaceFlinger 选择缓冲区时要考虑：

- acquire fence 是否满足；
- 缓冲区期望呈现时间；
- Layer 与事务状态；
- 当前调度和 latch 策略；
- 当前版本与场景是否允许在严格条件下处理尚未 signal（完成）的 fence。

Android 13 引入 `AutoSingleLayer`，允许在受限条件下 latch acquire fence 尚未完成的 buffer；`unsignaled` 表示“尚未完成”。在 `android-17.0.0_r1` 中，至少要核对以下条件：

- `debug.sf.auto_latch_unsignaled` 启用；
- 事务只更新一个 Layer，且满足 `isSimpleBufferUpdate()`；几何变化和跨 Layer 同步事务不适用；
- 当前处理的是首个事务（`firstTransaction`）；
- 调度器未处于 early VSync 配置，避免 RenderEngine 等待未完成的 buffer 等情况造成卡顿。

这些判断位于 [`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp#5543)，fence 检查处还会联合判断 `isSimpleBufferUpdate()`。[官方文档](https://source.android.com/docs/core/graphics/unsignaled-buffer-latch) 对旧 `Always` 模式提示了显示冻结等风险，并注明该模式可能弃用；Android 17 的 `getLatchUnsignaledConfig()` 只返回 `AutoSingleLayer` 或 `Disabled`，我们读配置时也只认这两个取值，旧 `debug.sf.latch_unsignaled` 的用法已经对不上当前实现。Perfetto 中可搜索 `fence unsignaled try allowLatchUnsignaled`，再结合 Layer、事务与 fence 时间确认实际命中的路径。

#### 8.2 SurfaceFlinger VSync 与应用 VSync

应用和 SurfaceFlinger 都受显示节拍驱动，但调度器可以给它们设置不同的唤醒相位与 deadline。调度目标是让应用先生产，SurfaceFlinger 再在合适的时间消费并提交显示。

高刷新率、可变刷新率和多显示设备让“固定 16.67 ms、应用与 SurfaceFlinger 同时唤醒”的模型失效。这时我们直接读当前显示模式，以及 FrameTimeline 给出的 expected（预期） / actual（实际）时序。

### 9. HWC 与 RenderEngine：每帧决定如何合成

SurfaceFlinger 选好这一帧的内容之后，要和 HWC 商量由谁来合成。这一节我们先看 validate 的分支，再区分设备合成与客户端合成。

#### 9.1 HWC validate

Hardware Composer HAL 连接 SurfaceFlinger 与设备显示合成能力。SurfaceFlinger 为 Layer 提供候选 composition type（合成方式），HWC 在 validate 阶段可以接受或要求调整。

独立的 validate 调用不一定每帧出现，是否跳过取决于合成路径、时间条件和 HWC 返回结果。[`HWComposer::getDeviceCompositionChanges()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp#537) 在没有客户端合成、且满足最早呈现时间约束时，会尝试 `presentOrValidate()`；HWC 若接受跳过 validate，便直接完成 present 提交，否则返回需要验证的结果。常规客户端合成路径则要先准备 client target，再提交 present；GPU 写入是否完成由传给 HWC 的 acquire fence 约束。我们分析 trace 时，结合这两条路径来判断；缺了单独的 validate slice，先看这帧是否走了 `presentOrValidate()` 直通路径。

合成决策可能受以下因素影响：

- Layer 数量和硬件 plane 数量，plane 是显示控制器可以独立缩放、叠加并输出的一路硬件图层；
- 像素格式、压缩格式与 buffer usage（缓冲区用途标志）；
- 缩放、旋转、裁剪和其他变换；
- alpha、混合模式和遮挡关系；
- dataspace（色彩空间等颜色描述）、HDR、色彩转换和显示能力；
- Layer 是否含有 protected content，显示路径能否满足相应的保护要求；
- 设备厂商的 HWC 实现和当前资源占用；
- 多显示器、虚拟显示器及 client target 约束。

“Layer 太多或有透明混合才会转 GPU 合成”只覆盖了其中少数几种，归因时要回到上面这些条件上。

#### 9.2 Device composition 与 Client composition

下表按执行者对照设备合成与客户端合成：

| 类型 | 主要执行者 | 说明 |
| --- | --- | --- |
| 设备合成（Device composition） | 显示控制器 / HWC 能力 | Layer 可由硬件 plane 等资源直接组合 |
| 客户端合成（Client composition） | SurfaceFlinger 的 RenderEngine | 先把相应 Layer 合成为 client target（供 HWC 使用的中间输出），再交给 HWC |

同一帧可以混合使用两者。某个 Layer 的 composition type 也可能随帧变化，因此我们以该帧的 HWC/SurfaceFlinger 数据为准；按应用或控件类型做永久归类，会漏掉这些变化。

<!-- gracker-diagram: ch02-01-hwc-validation-branches -->
![presentOrValidate 成功时不再重复 present](../../assets/diagrams/ch02/ch02-01-hwc-validation-branches.png)

图：无客户端合成且满足时序条件时，SurfaceFlinger 可以尝试 presentOrValidate。若直接提交成功，就不再重复 present；若只完成验证，或走普通 validate，则读取变更类型与请求，按需准备 client target 后再 present。

#### 9.3 RenderEngine 与应用 HWUI 的分工

两者都可能使用 Skia、OpenGL ES 或 Vulkan 相关图形能力，但职责不同：

- 应用 HWUI 把 View/Compose 绘制记录生成应用窗口缓冲区；
- SurfaceFlinger RenderEngine 在客户端合成、模糊、色彩处理等系统合成任务中生成输出。

应用 GPU slice 短，SurfaceFlinger 的 client composition（由 RenderEngine/GPU 先生成 client target）未必短，反过来也一样；所以我们在 Perfetto 里按进程和上下文区分 GPU 工作来源。

#### 9.4 色彩处理位于多个可能阶段

色彩空间转换、色调映射、显示颜色变换可能由 RenderEngine、HWC、显示处理单元或面板侧能力负责，位置取决于 Layer、输出显示和设备实现。我们看色彩处理时要把这几个位置都考虑进去：它未必是显示前的收尾，成本也可能相当可观。

### 10. 从应用缓冲区到显示输出的各段缓冲区

把前面各阶段放到一起看，链路上同时存在好几份缓冲区：普通窗口的 App BufferQueue 保存应用生成的窗口缓冲区，SurfaceFlinger 若执行 client composition，还会生成 client target。显示控制器和面板扫描又可能有各自的内部缓冲与流水结构。

这些对象属于不同阶段：

```text
App Window GraphicBuffer
    ↓ 作为一个 Layer 的输入
SurfaceFlinger / HWC composition
    ↓ 可能产生 client target
Display present
    ↓
显示控制器扫描与面板响应
```

把它们统一称作“前台、后台、显示中三个缓冲区”，会把应用 BufferQueue、HWC client target 与 scanout（显示控制器的扫描输出）混在一起。排查时我们应明确当前 buffer 的 owner（持有者）、queue、slot（BufferQueue 管理 buffer 的槽位）、frame number（Producer 分配的递增帧号）和 fence。

### 11. 硬件加速与软件绘制

同一棵 View 树，走硬件加速还是软件绘制，开销的来源不一样。这一节我们看硬件加速与软件绘制各自的成本，以及开关能在哪一层设置。

#### 11.1 硬件加速窗口

硬件加速窗口中，View 绘制命令通常录制进 DisplayList，由 HWUI、RenderThread 和 GPU 生成 GraphicBuffer。优势来自命令复用、GPU 并行和图形管线，但性能仍受内容特征影响：

- 大量离屏层（先画到中间缓冲区再合成）和过度绘制会增加像素工作；
- 复杂 path、阴影、模糊和滤镜可能引入额外 rendering pass（一次独立的渲染处理）；
- 位图上传和纹理缓存失效会增加内存与传输成本；
- shader（着色器）编译或图形管线缓存未命中可能造成耗时抖动；
- 大量 RenderNode 更新也会增加 CPU 同步成本。

#### 11.2 `setLayerType()` 的含义

`View.setLayerType(View.LAYER_TYPE_SOFTWARE, ...)` 在硬件加速窗口里让该 View 的 layer 内容由软件生成，再由硬件管线把它当作纹理参与合成。它不会把整个 Window 切换成软件渲染。

[硬件加速文档](https://developer.android.com/develop/ui/views/graphics/hardware-accel) 对开关方向有限制：应用和 Activity 可在清单中启用或关闭硬件加速；Window 可以用 flag 开启，单靠这个 flag 关不掉一个 Window，关闭要在应用或 Activity 层级设置。反过来，窗口本身是软件渲染时，给单个 View 设 `LAYER_TYPE_HARDWARE` 也开不了硬件加速，这时它的行为与软件层相同。

#### 11.3 软件渲染与硬件渲染的适用条件

软件 Canvas 由 CPU 执行光栅化，某些小型、低频或特定操作可能成本可控；复杂动画、大面积更新和高分辨率内容通常更容易受 CPU 与内存带宽限制。硬件渲染也可能受驱动、GPU 队列和资源管理影响。

我们选择渲染方式时，依据的是目标设备、内容和 trace；“GPU 核心更多”或固定倍数，推不出速度与功耗的结论。

### 12. 用 Perfetto 核对整帧链路

把某个阶段的结束当成整帧完成，很容易误判渲染问题。我们从用户感知的异常帧开始反向追踪。

#### 12.1 第一步：锁定目标帧

帧率描述一段时间内的吞吐量。要查某次滑动为什么停了一下，我们先在出问题的时间段里，对照 App 和 SurfaceFlinger 各自的 expected、actual 时间线、deadline 和当时的刷新率、VSync 周期。FrameTimeline 从 Android 12 起可用，采集时要启用数据源 [`android.surfaceflinger.frametimeline`](https://perfetto.dev/docs/data-sources/frametimeline#traceconfig)。

选中 App 的 [actual slice](https://perfetto.dev/docs/data-sources/frametimeline#selecting-an-actual-timeline-slice)，先核对进程和 `Layer Name`。同一 token 可能对应多个 Layer，`Is Buffer?` 能帮我们区分 buffer 帧和无 buffer 的动画更新。再看 `Prediction type`、`Present Type`、`On time finish` 和 `Jank Type`。例如 `BufferStuffing` 时，应用可能按时完成，画面却晚呈现，输入延迟也随之增加。

**有连线，不代表这块 buffer 上了屏。** 以 Android 17 为例，假设同一 Layer 的两个 buffer 先后到达，前一个还没 latch 就被后一个覆盖。[`Layer::releasePreviousBuffer()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Layer.cpp#853) 会把前一个 buffer 对应的、尚未呈现的 `SurfaceFrame` 标为丢弃。这条记录仍能带着 `display_frame_token` 写入 trace，[Perfetto 解析器](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/proto/frame_timeline_event_parser.cc#399) 按这个 token 建立连线。所以先看应用帧自己的呈现结果，再看关联的 `DisplayFrame`。

在 Perfetto 的 SQL 查询窗口里，可以把带有 Layer 名称的应用帧和沿连线找到的显示帧并排列出来：

```sql
SELECT s.id, s.ts, s.upid, s.layer_name, s.surface_frame_token,
       s.display_frame_token, s.present_type, s.on_time_finish, s.jank_type,
       d.id AS sf_slice_id, d.present_type AS sf_present_type
FROM actual_frame_timeline_slice AS s
LEFT JOIN flow AS f ON f.slice_out = s.id
LEFT JOIN actual_frame_timeline_slice AS d
  ON d.id = f.slice_in AND d.display_frame_token = s.display_frame_token
WHERE s.layer_name IS NOT NULL
ORDER BY s.ts, s.id;
```

按 `upid`（trace 内的进程标识）、`layer_name` 和 `ts` 找到目标行。`surface_frame_token` 标识应用帧，`display_frame_token` 用来关联显示帧，[两者不要求相等](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/trace/android/frame_timeline_event.proto#29)。

- 若 `present_type` 是 `Dropped Frame`，即使 `sf_present_type` 是 `On-time Present`，按时呈现的也是显示帧。回到这个 Layer，按帧号查 `setBuffer` 和 `latchBuffer`，看最后选中了哪块 buffer。
- 若 `sf_slice_id` 为空，这一行没有匹配到显示帧。`LEFT JOIN` 保留了应用侧记录，方便继续查事务和 fence；缺一条连线本身不能判定丢帧。
- 遇到 `Expired Prediction`，先检查时间线端点的回退规则，见下文 FrameTimeline 一节。

#### 12.2 第二步：检查应用主线程

关注：

- Choreographer `doFrame` 是否启动过晚；
- `input`、`animation`、`insets_animation`、`traversal` 各占了多长时间；
- `performTraversals` 内是否发生 measure、layout、draw；
- Binder、锁、I/O、GC 或调度延迟是否阻塞主线程；
- `requestLayout()` 或 `invalidate()` 是否异常频繁。

主线程很早完成时，我们还要继续检查 RenderThread 与后续阶段。

#### 12.3 第三步：检查 RenderThread 和 GPU

关注：

- 按所属 `doFrame` 的 VSyncId，对齐主线程的 `postAndWait` 与 RenderThread 的 `DrawFrames <vsyncId>`，确认目标任务何时开始；
- `syncFrameState` 中的上下文准备、layer 更新与 RenderNode 同步；
- dequeue 是否在等待可用缓冲区、等待正在进行的分配，或执行实际分配；
- Skia 绘制与 `swapBuffers`；
- GPU queue、GPU completion（完成时间）与相关 fence；
- 资源上传、着色器和图形管线编译、缓存未命中。

RenderThread 尚未执行目标任务时，先查它前面在处理什么，再看它是否处于 Runnable 却没有获得 CPU；任务已经开始后，再沿 `syncFrameState` 区分准备与同步阶段。`SYNC_DURATION` 只覆盖后面的部分区间；主线程整段提交等待，我们按前面讲的 `SyncQueued`、`SyncStart` 等端点前后的记录一起看。

RenderThread 的 CPU slice 长度记录的是 CPU 侧这段工作的跨度。GPU 是否在排队、何时开始执行和完成，要结合 GPU slices、队列事件和 fence 判断；CPU 与 GPU 的工作可能重叠，也可能通过 fence 形成依赖。`FrameMetrics.GPU_DURATION` 的统计端点与 GPU 硬件执行区间不同，见下文 FrameMetrics 一节。

#### 12.4 第四步：检查 BufferQueue 与 BLAST

沿目标 Surface 查看：

- dequeue、queue、acquire、release 的时间；
- slot 和 frame number 是否对应；
- acquire fence 何时 signal；
- `BufferTX - layerName` 是否积压；
- BLAST transaction 何时进入 SurfaceFlinger；
- 队列深度是否带来背压或延迟。

一个进程里有多条 Surface 时，我们先确认 Layer 名称与生产者，避免把 SurfaceView、视频或宿主窗口混在一起。

#### 12.5 第五步：检查 SurfaceFlinger 与 HWC

关注：

- 事务应用与 Layer 快照；
- 目标缓冲区是否按期 latch；
- SurfaceFlinger 是否错过自己的 deadline；
- HWC validate 返回的 composition type；
- 是否发生 RenderEngine client composition；
- present fence 和 release fence 的时间；
- 多显示器、刷新率切换或显示模式变化。

我们给 SurfaceFlinger 算预算时，按当前显示模式、调度相位、预测和 FrameTimeline 现算；“只剩几毫秒”这类固定值，套不上真实的调度场景。

#### 12.6 常见错误推断

下表左边是我们常看到的观察，中间一列是看到它之后容易顺手得出的结论，右边一列是下这个结论之前还要补的记录：

| 观察 | 不能直接推出 | 还需要的证据 |
| --- | --- | --- |
| 已确认 traversal 回调执行 | 完整 measure/layout/draw 都已执行 | 实际 measure/layout/draw 区间、布局标志、脏区域 |
| `syncAndDrawFrame` 返回 | GPU 或显示已完成 | GPU fence、`queueBuffer`、FrameTimeline |
| `queueBuffer` 成功 | 画面已经显示 | BLAST/SF latch、HWC present |
| GPU Track 超过一个周期 | 该工作必然导致当前帧掉帧 | GPU 依赖、frame id、deadline |
| `BufferTX` 增加 | App BufferQueue 一定塞满 | 对应 Layer 事务与 BQ slot 状态 |
| HWC 使用 CLIENT | 一定是 Layer 太多 | 每层 composition reason 与设备能力 |
| present fence signal | 面板像素完成响应 | 面板扫描和硬件测量数据 |

### 13. 一个可复用的排查例子

假设列表滑动时出现一次明显停顿，我们按下面的顺序检查：

1. 在 FrameTimeline 中锁定实际晚到的帧，不要只找最长 slice。
2. 查看应用 `doFrame` 是否晚启动；若晚启动，继续看 Runnable、Binder、锁、GC 和调度。
3. 若 `doFrame` 按时启动，检查 INPUT、ANIMATION、TRAVERSAL 的耗时与条件分支。
4. 若 UI 侧按时提交，检查 RenderThread 是否在同步、dequeue、绘制或 swap 阶段等待。
5. 若应用已按时 `queueBuffer`，按 Surface 和 frame number 追踪 BLAST transaction。
5. 若应用已按时 `queueBuffer`，按 Surface 和 frame number 追踪 BLAST 事务。若这一帧已被丢弃，查它在哪一步被替换，再跟踪同一 Layer 后续被选中的 buffer。
7. 检查 HWC composition type、RenderEngine 工作和 present 时序。
8. 对照 deadline，找出哪一步开始晚了、哪些等待是上游迟到的结果。若多个阶段都超时，分别记录；缺少关键 fence 或调度记录时，把目前还区分不了的原因也标出来。

按这个顺序走，即使主线程出现一次长调用，我们也应把后续异步阶段检查完再下结论。

### 标准应用窗口的七个环节

以 Android 17 上使用 BLAST 的普通硬件加速窗口为例。我们沿着一帧新内容往下查，遇到等待，就在对应环节核对 fence：

1. Choreographer 分发 traversal 回调，ViewRootImpl 按需执行测量、布局和绘制。
2. UI 线程按需录制或更新 RenderNode 的 DisplayList，RenderThread 同步这些变化。
3. RenderThread 通过 Skia 提交绘制命令，GPU 向窗口的 GraphicBuffer 写入像素。
4. HWUI 通过 BufferQueue 提交 buffer。BLAST 无需等 GPU 写完，就能把 buffer、acquire fence 和帧号写入事务，由 BLAST 或调用方提交。
5. SurfaceFlinger 筛选并应用事务，更新 Layer，按条件 latch buffer 并组织合成。
6. SurfaceFlinger 与 HWC 协商合成方式。需要客户端合成时，RenderEngine 先准备 client target。HWC 负责 present。
7. 同步依赖贯穿整条路径：acquire fence 约束何时可以读，release fence 约束何时可以覆写，present fence 标记显示接口约定的呈现时刻。

定位问题时，我们先确认输出拓扑，再按 frame id、Surface、BufferQueue slot、fence 和 FrameTimeline 逐段核对，区分应用生产晚、GPU 执行晚、队列背压、SurfaceFlinger 合成晚和显示呈现晚，避免用单个 slice 为整帧下结论。

### 14. 源码阅读索引

#### 应用主线程与 HWUI Java 层

- `frameworks/base/core/java/android/view/View.java`
- `frameworks/base/core/java/android/view/ViewRootImpl.java`
- `frameworks/base/core/java/android/view/Choreographer.java`
- `frameworks/base/core/java/android/view/ThreadedRenderer.java`
- `frameworks/base/graphics/java/android/graphics/HardwareRenderer.java`
- `frameworks/base/graphics/java/android/graphics/BaseRecordingCanvas.java`

#### HWUI native 层

- `frameworks/base/libs/hwui/RenderNode.h`
- `frameworks/base/libs/hwui/RenderNode.cpp`
- `frameworks/base/libs/hwui/renderthread/DrawFrameTask.cpp`
- `frameworks/base/libs/hwui/renderthread/CanvasContext.cpp`
- `frameworks/base/libs/hwui/Properties.cpp`
- `frameworks/base/libs/hwui/pipeline/skia/SkiaPipeline.cpp`
- `frameworks/base/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp`
- `frameworks/base/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp`

#### BufferQueue 与 BLAST

- `frameworks/native/libs/gui/BufferQueueCore.cpp`
- `frameworks/native/libs/gui/BufferQueueProducer.cpp`
- `frameworks/native/libs/gui/BufferQueueConsumer.cpp`
- `frameworks/native/libs/gui/BLASTBufferQueue.cpp`

#### SurfaceFlinger、HWC 与 RenderEngine

- `frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp`
- `frameworks/native/services/surfaceflinger/Layer.h`
- `frameworks/native/services/surfaceflinger/FrontEnd/`
- `frameworks/native/services/surfaceflinger/Scheduler/`
- `frameworks/native/services/surfaceflinger/DisplayHardware/HWComposer.cpp`
- `frameworks/native/services/surfaceflinger/DisplayHardware/HWC2.cpp`
- `frameworks/native/services/surfaceflinger/DisplayHardware/ComposerHal.h`
- `frameworks/native/libs/renderengine/`

## 版本演进改变了哪些责任边界

主路径讲完之后，我们再来看版本差异落在哪些接口和线程上。Project Butter、RenderThread、Treble、BLAST 和 FrameTimeline 分别改变了帧调度、绘制和观测方式。

Android 渲染史要记的是每条线从哪里来。拿到一份 Perfetto，我们要能靠版本信息回答三个问题：

1. 这一版由哪个线程记录 View 绘制命令，又由哪个线程准备和提交 GPU 工作？
2. App buffer 经过哪种队列与事务交给 SurfaceFlinger，页面里是否还有独立 Surface？
3. 当时有哪些 VSync、帧截止时间和 jank 数据可以使用？

这三条线的变化速度不同。Android 5.0 增加 RenderThread，页面仍要经过 SurfaceFlinger 显示。Android 11 引入 BLAST，BufferQueue 依然存在。Android 12 增加 FrameTimeline，Trace 里标红的卡顿帧也还是要一帧一帧去查根因。

下面提到的旧版本，用来说明每条线从哪里来；当前的类名与行为，以 Android 17 的实现为准。

<!-- gracker-diagram: ch02-01-responsibility-evolution -->
![三个版本节点改变三种不同的职责分工](../../assets/diagrams/ch02/ch02-01-responsibility-evolution.png)

图：RenderThread 改变 HWUI 的执行线程分工，BLAST 改变窗口 buffer 与事务的配合，FrameTimeline 增加帧之间的关联和结果观测。后者加入后前面的机制仍然存在；设备是否启用还需核对版本分支和条件。

### 时间线速查

查表之前，先约定表里的缩写：HWUI 是 Android 的 View 硬件加速渲染管线，NDK 是供 C/C++ 应用使用的 Native Development Kit，BLAST 把 buffer 更新与 Surface transaction 按帧组织。

`FrameMetrics` 按 Window 报告一帧各阶段的时间，FrameTimeline 则关联应用帧、显示帧及其预期与实际时间。AGSL 是 Android Graphics Shading Language。ARR 是 Adaptive Refresh Rate（自适应刷新率）。ANGLE 是把 OpenGL ES 调用映射到其他图形 API 的兼容层。WebGPU 是独立发布的现代 GPU 接口。

HAL 指 framework 与厂商硬件实现之间的接口，QPR 是 Android 的季度平台更新。launch device 指出厂时就搭载该 Android 版本的设备，和后来通过 OTA 升级到该版本的设备是两类。

| 版本 | 已验证的里程碑 | 分析 Trace 时的影响 |
| --- | --- | --- |
| Android 3.0 / API 11 | View 2D 硬件加速、显示列表模型、`View.setLayerType()` | 同一个 `Canvas` API 可能走软件或 HWUI 路径 |
| Android 4.0 / API 14 | 对 target API 14 及以上应用默认启用硬件加速 | 不能只按设备版本判断某个 Window 是否硬件加速 |
| Android 4.1 / API 16 | Project Butter 流畅性工程、Choreographer、VSync 驱动的 UI 节拍、三重缓冲策略 | 帧工作开始与显示节拍建立明确关系 |
| Android 5.0 / API 21 | HWUI RenderThread | UI 线程记录与同步、RenderThread 执行需要分开看 |
| Android 6.0 / API 23 | Choreographer 增加 COMMIT 回调阶段 | 现代回调顺序开始接近当前形态 |
| Android 7.0 / API 24 | Vulkan NDK API、`FrameMetrics` | 原生渲染多一种底层 API；App 可按 Window 取得帧阶段数据 |
| Android 8.x / API 26–27 | AOSP HWUI 可通过 `debug.hwui.renderer` 选择 SkiaGL/SkiaVulkan，未设置时仍使用旧 OpenGL renderer | 看到 Skia 后端类不等于该版本默认启用 |
| Android 9 / API 28 | AOSP 将 `debug.hwui.renderer` 的默认值改为 `skiagl` | 不要把旧 `OpenGLRenderer` 类名套到 Android 9 以后的 AOSP 默认主路径 |
| Android 11 / API 30 | 主窗口已有受开关控制的 BLASTBufferQueue 接入分支 | buffer 与 SurfaceControl transaction 的关系更紧 |
| Android 12 / API 31 | FrameTimeline；`FrameMetrics` 增加 GPU duration 与 deadline | 可关联 App SurfaceFrame 和 DisplayFrame，并区分 CPU/GPU/显示责任 |
| Android 13 / API 33 | `Choreographer.FrameData` / `FrameTimeline` 公共 API；AGSL `RuntimeShader` | App 可获取候选帧时间线；Canvas 增加运行时 shader |
| Android 15 / API 35 | ARR 在支持 Android 15 QPR1 与相应 HAL 的设备上可用；ANGLE 成为可选的 GLES-on-Vulkan（把 OpenGL ES 调用映射到 Vulkan）层 | VSync 基础节拍、内容提交帧率与显示刷新率需分开观察；GLES 后端需看设备选择 |
| Android 16 / API 36 | `Display.hasArrSupport()`、`getSuggestedFrameRate(category)`；`RuntimeColorFilter` / `RuntimeXfermode`；实现文档列出 Vulkan 1.4 | App 能查询 ARR；AGSL 可用于滤镜与混合；Vulkan 兼容要求需另核对 CDD，不能由版本号推定 1.4 |
| Android 17 / API 37 | GLES `prefer_angle` manifest 请求；`Display.getFrameRateVelocityMapping()`；发布说明另列 Jetpack WebGPU | ANGLE 仍是偏好请求；滚动帧率可结合速度映射；WebGPU 的最低 SDK 取决于库版本 |

表中的平台版本说明接口或实现从何时可用。Jetpack 库单独发布，设备的 GPU、显示 HAL、驱动和默认后端也要分别确认。

### Android 3.0–4.0：View 硬件加速成为标准路径

#### Android 3.0：HWUI 与显示列表

Android 3.0 以前，普通 View 的 `Canvas` 主路径使用 Skia 软件光栅化。应用仍可以通过 OpenGL ES 等 API 自行使用 GPU，“Android 2.x 所有图形都由 CPU 绘制”的说法只覆盖了默认路径。

API 11 开始，Android 2D View 管线支持硬件加速：硬件加速 Window 中，View 的绘制操作会记录到显示列表，也就是一组可由渲染管线重复执行的绘制指令。这样未失效的 View 可以复用已有记录。在现代 HWUI 中，位置、缩放、旋转或 alpha 等属性还可以作为 RenderNode 状态处理。RenderNode 是 HWUI 保存绘制指令与合成属性的节点。Android 3.x 的实现与现代 RenderNode、RenderThread 架构不同，拿 Android 17 的类关系去解释 Android 3.x 的行为会出错。

我们在这里要区分两件事：

- `View.draw()` / `onDraw()` 的 Java 调用负责描述绘制；
- GPU 何时把这些命令光栅化为像素，取决于 HWUI 后续回放、buffer 和驱动调度。

所以在显示列表模型下，`canvas.drawRect()` 这类调用先进入记录，GL 命令何时执行由后续回放决定。

API 11 同时提供 `View.setLayerType()`。`LAYER_TYPE_HARDWARE` 可以把稳定内容放入硬件层，便于后续做合成属性动画；它会占用图形内存。内容失效后仍要重新绘制并更新 layer，尺寸或渲染上下文变化时还可能重新分配；要不要长期给所有 View 强制开启，先把这笔图形内存的账算进去。

#### Android 4.0：默认值与 target API 有关

硬件加速从 API 11 可用，从 target API 14 起默认启用；target API 是应用声明自己已适配的 Android API 级别。以下两种情况下都可能出现软件 Canvas：

- 应用或 Activity 显式关闭硬件加速；
- 硬件加速 View 被绘制到 Bitmap 等软件 Canvas。

所以我们判断一个自定义 View 当前走哪条路径，看 `Canvas.isHardwareAccelerated()`；`View.isHardwareAccelerated()` 反映的是 View 附着的 Window 是否硬件加速。软件 Canvas 则由 CPU 把绘制结果写入 Bitmap 等内存目标。

### Android 4.1：Project Butter 建立 VSync 驱动的帧节拍

Project Butter 是 Android 4.1 面向交互流畅度的一组系统改进，它把输入、动画和 View traversal（View 树的测量、布局、绘制）放到统一的帧节拍中，也包含触摸响应优化。`Choreographer` 在 API 16 成为公共 API，早期 AOSP 的回调队列如下：

```text
INPUT → ANIMATION → TRAVERSAL
```

Android 6.0 加入 COMMIT（帧遍历后的提交阶段），后续又加入 INSETS_ANIMATION（Insets 动画阶段）。到 Android 17，顺序变成：

```text
INPUT → ANIMATION → INSETS_ANIMATION → TRAVERSAL → COMMIT
```

读这段顺序时，我们还要知道这些队列运行在 Choreographer 所属的 Looper 线程上；Looper 是从消息队列中持续取出并分发任务的线程循环。应用主 ViewRoot 通常在主线程上，而 native engine（C/C++ 渲染引擎）、SurfaceFlinger 客户端或其他 Looper 也可以拥有不同用途的 Choreographer。

#### `VSYNC-app` 与 `VSYNC-sf` 的调度含义

Perfetto 里的 `VSYNC-app`、`VSYNC-sf` 或相关预测轨道描述的是调度节拍：现代系统根据硬件 VSync 样本、显示模式与工作时长，预测 App 和 SurfaceFlinger 的唤醒时间。所以我们把它们读成调度节拍就好，逐条解释成“应用直接收到一次硬件中断”会出偏差。

旧 AOSP 资料常出现 `DispSync`，Android 17 的主线使用的是 Scheduler 与 `VSyncPredictor` 等组件，内部预测器跨版本持续变化。所以我们分析 Trace 时，关注本帧的 expected/actual timeline（预期与实际时间线）、deadline 和 present 就够了，预测器类名留给读源码的时候。

#### 三重缓冲与流水线容量

Project Butter 将三重缓冲作为流畅性策略之一。它允许 Producer、GPU 与 Consumer 在更多情况下并行推进，减少“前一块 buffer 未释放，下一帧无处可画”的概率。我们把这里的“三重缓冲”理解成管线并行策略就好，具体 BufferQueue 怎么配置还是要单独查。

每个 Surface 可用的 slot 未必都是三个。现代 BufferQueue 的容量取决于槽位总数、Producer 的 dequeue 上限、Consumer 的 acquire 上限和异步模式等条件。

如果前面的帧还在排队等着呈现，Producer 又持续提交新帧，积压的 buffer 就会增加输入到显示的延迟。即使卡顿过后画面恢复流畅，这段额外的延迟也可能还在。从 Android 12 起，FrameTimeline 可能把这种状态标为 buffer stuffing。

### Android 5.0–6.0：RenderThread 接管 HWUI 的渲染执行

Android 5.0 的 `libs/hwui/renderthread/RenderThread.cpp` 已包含独立 RenderThread。该版本源码中的普通硬件加速 View 路径为：

1. UI 线程执行输入、动画、measure、layout，并更新失效 View 的显示列表；
2. `ThreadedRenderer` 通过 native `RenderProxy`（Java 与 native 渲染器之间的代理）把帧任务交给 RenderThread；
3. `DrawFrameTask::syncFrameState()` 准备 RenderNode 树和资源状态，RenderThread 随后按条件解除 UI 线程等待；
4. RenderThread 上的 `CanvasContext` 使用当时的 `OpenGLRenderer` 回放 RenderNode，提交 OpenGL ES 绘制；
5. `EglManager::swapBuffers()` 经 EGL 提交窗口缓冲区，后续由 BufferQueue、SurfaceFlinger 和显示栈处理消费与合成。

对应实现见 Android 5.0 的 [`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-5.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp#92) 和 [`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-5.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp#106)。这一阶段的 HWUI 使用旧 OpenGL renderer；Skia GPU 后端和 BLAST buffer transaction 分别属于后续的版本变化。

主线程与 RenderThread 的衔接比“首尾相接的两段”更松散：同步阶段必须处理本帧状态，条件满足时，UI 线程可以在 RenderThread 完成本帧 GPU 工作前继续运行；阻塞点在不同 Android 版本与场景里也各不相同。

回到当前的 Perfetto 记录，RenderThread 上的 `DrawFrames <vsyncId>` 可能包含：

- RenderThread 的 CPU 工作；
- RenderNode 或资源同步；
- 着色器、图形管线准备与纹理上传；
- `dequeueBuffer`、fence 或 buffer back-pressure（下游不释放 buffer，反压上游）；
- GPU 命令提交与 GPU 完成等待。

我们区分 GPU 排队与执行，要结合 GPU 时间片、完成 fence、硬件计数器或 Android GPU Inspector（AGI）。`FrameMetrics.GPU_DURATION` 能帮我们检查提交后的完成时间；要量化 GPU 工作量，还得靠上面这些 GPU 侧的记录。

#### RenderThread 上的动画范围

`RenderNodeAnimator` 和基于 `CanvasProperty`（渲染线程可更新的绘制属性）的部分动画可以在 RenderThread 上推进。普通 View 动画中，运行在 UI 线程上的 `ValueAnimator`、`ObjectAnimator` 默认仍通过 `AnimationHandler` 向该线程的 Choreographer 注册帧回调。依赖 UI 线程更新的业务状态也得等它执行。所以看到 RenderThread 存在，主线程卡住时动画未必都能继续。

顺带一提，Android 5.0 的 Choreographer 源码仍有 INPUT、ANIMATION、TRAVERSAL 三类回调，Android 6.0 才增加 COMMIT。这个差异会影响我们阅读早期源码；RenderThread 由 HWUI 自己管理这一点，在两个版本里是一样的。

### Android 7.0–10：观测 API 与 GPU 后端扩展

除了下面要讲的观测 API 和 GPU 后端，这一阶段我们还要看到两处结构变化。Android 8.0 的 Project Treble 把 Android framework 与 vendor 实现之间的接口进一步标准化，HWC HAL 的系统侧与厂商侧分工更清晰，设备合成能力仍由具体硬件与 vendor 实现决定。Android 10 / API 29 的 SurfaceControl 事务和渲染相关公开 API 继续扩展，系统合成与应用内容提交的关系更容易通过 trace 观察。

#### Android 7.0：FrameMetrics

API 24 增加 `Window.addOnFrameMetricsAvailableListener()` 和 `FrameMetrics`。这个监听入口要求 Window 处于硬件渲染模式，见 [`Window.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Window.java#1038)；它报告宿主 Window 的 UI/HWUI 帧，不覆盖独立 SurfaceView 生产者的完整链路。收不到报告时，先确认窗口是否硬件加速、监听是否注册在目标 Window 上，再沿目标 Surface 检查 BufferQueue、事务和 fence。各阶段指标如下：

| 指标 | 主要含义 |
| --- | --- |
| `UNKNOWN_DELAY_DURATION` | `INTENDED_VSYNC` 到 `HANDLE_INPUT_START`。这段时间包含输入回调前的准备，不能全算成主线程等 CPU 的时间 |
| `INPUT_HANDLING_DURATION` | `HANDLE_INPUT_START` 到 `ANIMATION_START`，覆盖输入回调阶段 |
| `ANIMATION_DURATION` | `ANIMATION_START` 到 `PERFORM_TRAVERSALS_START`，覆盖 `animation` 和 `insets_animation` 两个阶段 |
| `LAYOUT_MEASURE_DURATION` | 从开始分发 TRAVERSAL 回调到绘制起点，可能包含测量和布局以外的工作 |
| `DRAW_DURATION` | 从 `DRAW_START` 到 `SYNC_QUEUED`，包括显示列表更新等工作 |
| `SYNC_DURATION` | 显示列表同步阶段（`SYNC_START` → `ISSUE_DRAW_COMMANDS_START`），不含此前的入队等待与准备 |
| `COMMAND_ISSUE_DURATION` | 从 `ISSUE_DRAW_COMMANDS_START` 到 `SWAP_BUFFERS`，包含取帧和绘制等工作 |
| `SWAP_BUFFERS_DURATION` | 从 `SWAP_BUFFERS` 到 `SWAP_BUFFERS_COMPLETED`，不是显示耗时 |
| `TOTAL_DURATION` | 从 intended VSync（该帧原本对应的 VSync）到 frame completed（应用侧完成该帧）的跨度 |

表中端点按 Android 17 的 [`DURATIONS`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameMetrics.java#286) 解释。比如输入法弹出时，`ANIMATION_DURATION` 变长，但页面动画的回调很短，时间花在哪儿了？看 [`Choreographer.doFrame()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java#1201) 就能发现，普通动画回调结束后还要分发 Insets 动画回调，随后才记录遍历起点。我们在同一帧里展开 `animation` 和 `insets_animation`，看各自的调用栈。没有到期回调时，对应的区间可能不出现。

再看 `COMMAND_ISSUE_DURATION`。如果它偏长，先别把整段时间都算成发 GPU 命令的开销。[`CanvasContext::draw()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp#730) 先标记起点，再调用 `getFrame()`；[SkiaVulkan 的取帧路径](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp#69) 就会调用 `dequeueNextBuffer()`。我们可以在同一帧的 RenderThread 上先找取 buffer 的等待，再看绘制和提交。各指标既有未覆盖的间隔，也可能重叠，所以 `TOTAL_DURATION` 还是要按它自己的起止端点读，靠相加还原不出来。

统计滑动卡顿时，先把 [`FIRST_DRAW_FRAME`](https://developer.android.com/reference/android/view/FrameMetrics#FIRST_DRAW_FRAME) 为 `1` 的帧单列出来。它标记的是新 Window 布局下的首次绘制。Android 17 的 [`ViewRootImpl`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java#4238) 在首次遍历或可见性改变时会设置相应标志，所以同一进程里可能不止一次看到它。按文档建议，统计显示卡顿时通常排除这类帧。

API 31 又增加：

- `GPU_DURATION`：按 `GPU_COMPLETED - COMMAND_SUBMISSION_COMPLETED` 计算的纳秒跨度，记录命令提交完成端点到 GPU 完成端点之间的时间；
- `DEADLINE`：应用生产该帧的时间预算。在 Android 17 中，`getMetric()` 返回 `FRAME_DEADLINE - INTENDED_VSYNC`，单位是纳秒。把它和同一帧的 `TOTAL_DURATION` 比较，可以检查应用是否在预算内完成；要确认呈现结果，还得看 FrameTimeline。

`GPU_DURATION` 的端点定义见 [`FrameMetrics.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameMetrics.java#311)。[`CanvasContext::onSurfaceStatsAvailable()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp#1031) 根据 SurfaceStats 的 acquire 时间或 acquire fence 的 signal time 推导 GPU 完成端点，并取不早于命令提交完成的值；不期待 SurfaceStats 的分支则用本地 `FrameCompleted` 时间回填 `GpuCompleted`，见同文件的 [`draw()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp#885)。

所以这个跨度可能包含排队等待，也可能不包含提交结束前已执行的 GPU 工作。想知道 GPU busy time（硬件忙碌时长）或着色器执行耗时，还要结合 GPU slices、队列和硬件计数器，`GPU_DURATION` 单独给不出这两个数。上述端点是 Android 17 的实现，分析旧版本时我们要查对应版本的源码。

API 36 增加 `FRAME_TIMELINE_VSYNC_ID`，可与 compositor（SurfaceFlinger 等显示合成组件）的帧时间线数据关联；Android 17 源码中该指标还受 `FLAG_JANK_API` 控制。`getMetric()` 对不可用指标返回 `-1`，采集时我们把这个不可用状态原样保留，它和零耗时是两回事。

[`OnFrameMetricsAvailableListener` 的契约](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Window.java#724) 规定，传入的 `FrameMetrics` 会被复用，引用只在本次回调内有效。需要在回调后保存或处理数据时，应在回调内调用 `new FrameMetrics(frameMetrics)` 复制，再把计算或存储移到其他线程。回调执行太久会丢报告；`dropCountSinceLastInvocation` 统计的是自上次回调以来丢失的报告数量，它和屏幕掉帧数是两回事。

#### Android 7.0：Vulkan 进入 NDK

Vulkan 从 API 24 可供 native 应用使用。应用把 GPU 命令录进 command buffer（命令缓冲区），再将它提交给队列。Vulkan 减少了驱动的隐式管理，应用要自己管理资源同步和内存。代价是同步、资源生命周期管理和跨设备能力判断更复杂。

Vulkan API 可用，说的是“公共 API”这一层；应用自带的 Vulkan renderer、HWUI SkiaVulkan、ANGLE-on-Vulkan 是三条不同路径，View/HWUI 走哪条，我们要分别确认。

#### Android 8.x–9：HWUI 转向 Skia GPU 后端

早期 HWUI 自己维护大量 OpenGL renderer 逻辑。Android 8.0/8.1 的 `Properties.cpp` 已识别 `skiagl` 和 `skiavk`，但 `debug.hwui.renderer` 未设置时仍回退旧 OpenGL renderer；Android 9.0 的同一文件把属性默认值明确改为 `skiagl`。绘制 API 仍是 View/Canvas/RenderNode，底层由 HWUI 直接管理 GL 的路径逐步转向 Skia GPU backend（连接图形 API 与驱动的后端）。

Android 17 的 `libs/hwui/pipeline/skia/` 仍有 `SkiaOpenGLPipeline`、`SkiaVulkanPipeline` 和公共 `SkiaGpuPipeline`。HWUI 的默认选择与产品配置和调试属性有关；所以判断某台设备走哪个 backend，查它的实际配置比看 Android 版本可靠。

在 `android-17.0.0_r1` 的 [HWUI 渲染管线目录](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/) 和默认后端选择逻辑里，没有看到独立的 Graphite 管线；单凭这一点，也认定不了设备默认使用 Graphite。

#### Vulkan 版本要求与 launch-device 条件

官方 Vulkan 实现文档给出的主要版本阶段是：

- Android 7：Vulkan 1.0；
- Android 9：Vulkan 1.1；
- Android 13：Vulkan 1.3；
- Android 16：Vulkan 1.4。

上面列的是实现文档给出的 API 版本对应关系；同期设备的最低兼容要求，要看 CDD 条款和设备上报的能力。该文档的 `Choose Vulkan support` 又要求 64 位、非 low-memory（低内存设备）的 Android 16 launch device 支持 Vulkan 1.4，而这一表述与 Android 16/17 CDD 没有对齐，具体条款差异见下文。所以我们无论是看新机还是 OTA 升级设备，是否具备 Vulkan 1.4 都按设备各自上报的版本来确认。

应用应查询 `FEATURE_VULKAN_HARDWARE_VERSION`、extension（扩展能力）、profile（成组定义的一套 Vulkan 能力）。Android 11 起，支持 Vulkan 的设备还需上报 dEQP level（设备声明通过的图形兼容性测试所对应的日期）。实现文档还注明：Android 14 及以上支持 Vulkan 的设备需要 Vulkan 1.1 驱动，并满足 Android Baseline 2021 profile；较新版本的 launch-device 条件面向新机，升级设备的兼容要求依旧适用。

`VP_ANDROID_16_minimums`、Android Vulkan Baseline Profile 和 Compatibility Definition 解决的问题不同：前两者描述成组的 Vulkan 能力，CDD（兼容性定义文档）规定设备兼容要求，应用的最低 Vulkan version/extension 则由自己的渲染器决定。这里的 Vulkan Baseline Profile 和用于优化应用启动的 ART Baseline Profile 是两个不同的概念。

### Android 11：BLAST 改变 buffer 与 transaction 的配合

Android 11 的 AOSP 已包含 `BLASTBufferQueue.cpp`，`ViewRootImpl` 也已有由系统标志控制的 BLAST 接入分支；具体设备、具体 Surface 类型是否启用，还要按实际观察确认。BLAST 把窗口 buffer 与几何属性等更新放进同一帧的 Surface transaction。

BLAST 内部仍然使用 BufferQueue。Java 层的事务类型是 `SurfaceControl.Transaction`，BLAST 的 C++ 实现用的是 `SurfaceComposerClient::Transaction`；buffer、帧号、裁剪范围、变换与窗口几何更新可以放在同一笔事务里。

现代 App Window 的简化路径是：

```text
RenderThread
  → Surface / BufferQueue producer
  → BLASTBufferQueue consumer
  → Transaction::setBuffer() → 本地或外部提交事务
  → SurfaceFlinger FrontEnd
```

`queueBuffer()` 返回的时刻只能当参考，拿它当 SurfaceFlinger 收到事务的时间戳会出错：有的事务还在等合并，有的已经提交。我们先用 Layer 和帧号对上事务，再看它何时满足 latch 条件、参与合成。

两版 AOSP 对开关的默认处理也不同。[Android 11 的 WindowManagerService](https://android.googlesource.com/platform/frameworks/base/+/android-11.0.0_r1/services/core/java/com/android/server/wm/WindowManagerService.java#1186) 读取 DeviceConfig 时默认关闭 BLAST 适配器；[Android 12](https://android.googlesource.com/platform/frameworks/base/+/android-12.0.0_r1/services/core/java/com/android/server/wm/WindowManagerService.java#1252) 改读全局设置，缺省值为开启。具体窗口还要看 `ADD_FLAG_USE_BLAST` 和 `ViewRootImpl.useBLAST()`。Android 12 的 [`SurfaceView`](https://android.googlesource.com/platform/frameworks/base/+/android-12.0.0_r1/core/java/android/view/SurfaceView.java#1367) 也有自己的 BLAST 路径，非 BLAST 队列仍然存在。在 Perfetto 里，我们按 Layer、队列连接、事务和 buffer id 确认路径，不能只搜一个固定的 slice 名称。

### Android 12–14：FrameTimeline 把 App 帧与显示帧关联起来

#### Android 12：SurfaceFrame 与 DisplayFrame

FrameTimeline 在系统侧维护 App `SurfaceFrame` 与 SurfaceFlinger `DisplayFrame` 的 expected/actual timing（预期与实际时间）。`SurfaceFrame` 同时记录正常帧和卡顿帧，是否卡顿由 jank type 等分类信息表达：

- `SurfaceFrame` 观察应用向某个 Layer 提交的一帧是否按选定时间线完成；
- `DisplayFrame` 观察 SurfaceFlinger/HWC 组织的一次显示帧是否按时 present；
- 应用侧 token 用来关联 `doFrame` 与 RenderThread；`SurfaceFrame` 另有 `display_frame_token`，对应 `DisplayFrame` 的 token；
- jank type 是系统根据时间关系给出的分类，能帮我们区分 App 错过 deadline、SurfaceFlinger CPU/GPU 超时、Display HAL 问题和 prediction error 等情况，也能标出 buffer stuffing。

[Perfetto 文档](https://perfetto.dev/docs/data-sources/frametimeline#ui) 把常规 App buffer 帧的 actual 区间概括为：从应用帧回调开始，到 buffer 提交和 GPU 完成两者中较晚的时刻结束。这里的提交指帧送到 SurfaceFlinger，未必是应用里 `queueBuffer()` 返回的时刻。

[`SurfaceFrame::setAcquireFenceTime()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#481) 有个例外：传入 `Fence::SIGNAL_TIME_PENDING` 时，结束点直接取 `mActualQueueTime`。看到 actual 提前结束，尤其在允许 latch 未完成 buffer 的路径上，我们还要核对 acquire fence 何时真正发出信号。这个端点本身说明不了 GPU 是否已完成，也说明不了画面是否已呈现。

[`SurfaceFrame::traceActuals()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#1172) 在缺少实际起点时用预测起点。若预测已经失效，起点改为从结束时刻往前推一段时间，`trace()` 也不再输出对应的 expected slice。应用侧被丢弃的帧以 `mDropTime` 结束。遇到 `Expired Prediction` 或 `Dropped Frame`，我们回到 `doFrame`、RenderThread、buffer 和 fence 记录里找实际工作区间。

显示侧也有回退。Android 17 的 [`DisplayFrame::classifyJank()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#1565) 发现 present 时间早于这帧的起点时，会改用 SurfaceFlinger 传给 `setSfPresent()` 的本地时间。若写 trace 时结束时间仍早于或等于起点，[`traceActuals()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#1947) 就把结束点写成起点加 4 ms。源码举的例子是息屏时拿到了过期的 fence。看到一段 4 ms 的显示帧，先对照屏幕状态和原始 present fence；单凭宽度既不能断定发生了回退，也不能把它当成合成实测耗时。

[Perfetto 的 FrameTimeline 文档](https://perfetto.dev/docs/data-sources/frametimeline) 标注该功能从 Android 12 起可用，并注明 SurfaceView 尚不支持。所以目标设备是否为某个独立 Surface 生成了完整时间线，我们要按 Layer 和实际采集结果确认；`SurfaceFrame::trace()` 在应用帧或显示帧的 token 无效时也会直接返回。缺少记录时，继续用 BufferQueue、事务与 fence 对照下游显示帧。

读原始事件时，注意 [`FrameTimelineEvent`](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/trace/android/frame_timeline_event.proto#142) 对 `jank_type_experimental` 和 `present_type_experimental` 的说明：这两个实验字段不用于卡顿分析。应用侧优先用公共 API 和 Perfetto 的表结构；追查 `TimelineItem`、`SurfaceFrame` 及 token 的保存方式时，按目标版本查源码。

#### Android 13：App 可以读取候选帧时间线

API 33 增加：

- `Choreographer.postVsyncCallback()`；
- `Choreographer.FrameData`；
- `Choreographer.FrameTimeline`；
- `getDeadlineNanos()`、`getExpectedPresentationTimeNanos()` 和 `getVsyncId()`。

一份 `FrameData` 可以包含多个候选 timeline，并标出平台偏好的 timeline；不同候选项代表系统允许应用瞄准的不同呈现时刻。从 API 33 起，native 应用也可以通过 `AChoreographer_postVsyncCallback()` 取得候选项，用 [`ASurfaceTransaction_setFrameTimeline()`](https://developer.android.com/ndk/reference/group/native-activity#asurfacetransaction_setframetimeline) 指定目标 VSyncId。过期或无效的 ID 会被忽略，选定目标也不保证按时呈现。

[`postVsyncCallback()`](https://developer.android.com/reference/android/view/Choreographer#postVsyncCallback(android.view.Choreographer.VsyncCallback)) 每次注册只执行一次，执行后自动移除。持续自绘时需继续注册下一帧回调，停止时用 `removeVsyncCallback()` 移除尚未执行的回调；`onVsync()` 在该 `Choreographer` 所属的 Looper 线程上执行。

`FrameData` 和其中的 `FrameTimeline` 只在 `onVsync()` 内有效。相应的 getter 通过 `checkInCallback()` 检查这一条件，回调外读取会抛出 `IllegalStateException`。所以要做异步记录或跨线程处理，我们应在回调内把选定时间线的 VSyncId、deadline 和期望呈现时间复制为 `long` 值；仅保存对象引用或浅拷贝 `FrameTimeline[]`，有效期还是只在 `onVsync()` 之内。见 [`VsyncCallback.onVsync()` 的有效期约定](https://developer.android.com/reference/android/view/Choreographer.VsyncCallback#onVsync(android.view.Choreographer.FrameData)) 与 [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java#1353)。

这里的 deadline 与期望呈现时间使用 `System.nanoTime()` 时基，都是绝对时刻；所以估算剩余预算时，我们用 deadline 减去当前同一时基的时间，deadline 本身是一个时间点，要和耗时分开看。这些 API 提供的是时间目标；应用是否真的在 deadline 前完成，还是要看 buffer/fence/present 的直接观测。

#### Android 13–16：AGSL 扩展 Canvas 效果

Android 13 的 `RuntimeShader` 让应用用 Android Graphics Shading Language（AGSL）编写运行时 shader，并作为 Canvas `Shader` 使用。Android 16 增加 `RuntimeColorFilter` 和 `RuntimeXfermode`，把 AGSL 扩展到颜色过滤和 source/destination（新绘制内容与目标中已有内容）混合。这两个类在 Android 17 源码中都标有 `@FlaggedApi(Flags.FLAG_RUNTIME_COLOR_FILTERS_BLENDERS)`。

AGSL 属于 Canvas/HWUI 效果接口。我们评估成本时，复杂 shader、离屏 layer、模糊或多个 render pass（围绕一个渲染目标组织的一组 GPU 绘制）的成本仍由实际内容与 GPU 决定，API 版本号本身给不出性能保证。

### Android 15–16：ARR、ANGLE 与 Vulkan 1.4

#### ARR 解耦 VSync 节拍与显示刷新率

ARR 从 Android 15 开始提供，官方文档把可用条件写为支持相应 HAL 且运行 Android 15 QPR1 及以上。启用还要求 OEM 实现所需的 kernel/系统改动和 Composer3 API v3。所以我们判断一台设备是否支持 ARR，要逐项核对这些条件，版本号本身说明不了。它让显示刷新节奏按内容 render rate（应用产生新内容的帧率）以离散的 VSync 步进变化，减少不必要的高刷新率驻留和 mode switch（在不同显示模式之间切换）。同一显示模式内，显示刷新率可以变化，作为基础节拍的 VSync/TE（面板的撕裂效应同步信号）周期无需随每次呈现间隔一起变化。

Android 17 的 Composer3 契约把这两个间隔分开定义：[`DisplayConfiguration.vsyncPeriod`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayConfiguration.aidl#56) 是显示内部的 VSync 周期，[`VrrConfig.minFrameIntervalNs`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/VrrConfig.aidl#21) 是相邻两帧允许呈现的最短间隔；两者都以纳秒计。`vrrConfig` 为 `null` 的模式不启用 ARR。[`DisplayCommand.frameIntervalNs`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayCommand.aidl#179) 的值大于零时，HWC 可以据此了解后续帧的预期节奏。

[官方 ARR 示例](https://source.android.com/docs/core/graphics/arr?hl=en#overview) 使用 240 Hz 的 TE 和 120 Hz 的最高刷新率：基础 VSync 周期约 4.17 ms，最短呈现间隔约 8.33 ms；满足最短间隔后，帧可以在后续的 VSync 时刻呈现。若两帧选择相隔约 16.67 ms 的呈现时刻，基础 VSync 周期仍可保持约 4.17 ms。这是时序示例，具体设备的模式、空闲状态与面板策略仍需单独确认。

Android 16 / API 36 增加 `Display.hasArrSupport()` 和 `getSuggestedFrameRate(category)`。Android 17 源码中，两者分别带有 `FLAG_ENABLE_HAS_ARR_SUPPORT` 和 `FLAG_ENABLE_GET_SUGGESTED_FRAME_RATE` 标注。`getSuggestedFrameRate(category)` 要求传入 `Display.FRAME_RATE_CATEGORY_NORMAL` 或 `Display.FRAME_RATE_CATEGORY_HIGH`，传入其他类别会抛出 `IllegalArgumentException`。有效类别返回显示配置建议的帧率；查询本身不提交帧率请求。应用还可以通过 View、Surface、ANativeWindow 的 frame-rate API 提交帧率偏好。在 `ViewGroup` 上调用 `setRequestedFrameRate(float)`，偏好不会自动传给子 View。系统还要综合同一显示上的其他 View、Layer、系统 UI、触摸和功耗策略，最终刷新率要看显示端的记录。

在 Perfetto 中看到应用回调或 present fence 相隔 8.33 ms、16.67 ms 或更久时，我们先辨认轨道记录的是应用调度、内容呈现还是硬件 VSync，再查选定时间线、deadline、requested frame rate（应用请求的帧率）和 active display mode（当前生效的显示模式）。mode id 未变时，ARR 的呈现节奏仍可能改变；要确认 TE 周期和这一间隔的来源，得回到硬件 VSync 轨道和 display mode，间隔变长本身还够不上卡顿的结论。

#### ANGLE 是可选 GLES-on-Vulkan 路径

Android 15 起，ANGLE 作为可选兼容层把 OpenGL ES（GLES）调用映射到 Vulkan。官方仍支持 GLES，但不再为它主动开发新特性。[官方指南](https://developer.android.com/games/develop/vulkan/overview#about-angle) 建议新项目使用 Vulkan；让更多新设备默认使用 ANGLE 仍是路线图。兼容性和性能表现仍要看设备、驱动和负载。

GLES 应用、原生 Vulkan 应用和 HWUI 页面是三类对象，我们要分开对待；ANGLE 是否启用，和应用源码有没有迁移到 Vulkan API，是两个独立的问题。

#### Android 16 launch device 的 Vulkan 1.4

[`Implement Vulkan`](https://source.android.com/docs/core/graphics/implement-vulkan#choose-vulkan-support) 要求支持 64 位 ABI 且非低内存的 Android 16 及以上 launch device 支持 Vulkan 1.4。截至 2026-12-17，[Android 16 CDD §7.1.4.2](https://source.android.com/docs/compatibility/16/android-16-cdd#7142_vulkan) 和 [Android 17 CDD 的同一节](https://source.android.com/docs/compatibility/17/android-17-cdd#7142_vulkan) 都要求支持 Vulkan 的设备为每个枚举出的 `VkPhysicalDevice` 完整实现 Vulkan 1.1（`C-1-3`）；对支持 GLES 3.1 或带屏幕/视频输出的设备，Vulkan 1.3 是 STRONGLY RECOMMENDED（强烈推荐，`C-SR-1` / `C-SR-2`）。这两节对 Vulkan 1.4 都没有 MUST（强制要求）级别的规定。

两版 CDD 的 §2.2.1 还对支持任一 64 位 ABI、且 `ActivityManager.isLowRamDevice()` 返回 false 的手持设备规定 Vulkan 1.1 要求（`7.1.4.2/H-2-1`），Android 17 的措辞为“1.1 或更高”。所以引用时，我们把实现文档的 1.4 表述和 CDD 已确认的统一最低版本分开来看。GPU 驱动由 SoC 厂商或 IHV（独立硬件供应商）提供，OTA 也不会自动改变硬件能力；应用要根据设备上报的 Vulkan 版本、扩展和所需 Vulkan feature set（功能与限制的能力集）决定能否启用渲染器。

### Android 17：WebGPU、ANGLE 偏好与滚动帧率映射

#### WebGPU

Android 17 的发布说明把 WebGPU 列为图形新能力。公开接口来自独立发布的 Jetpack `androidx.webgpu:webgpu`，不属于 `android.*` framework API。这里以 2026-10-07 发布的 `1.0.0-alpha06` 为例；alpha 表示仍在早期预览阶段，接口可能变化。

这个独立库的适用范围，要看它的依赖版本。`alpha06` 将最低 SDK 从 API 24 提高到 API 26（Android 8.0）；也就是说，库的最低系统要求跟着依赖版本走，和 Android 17 的发布归类是两回事。该版本还移除了描述符和配置结构构造函数上的 `@JvmOverloads`；依赖旧构造函数重载的 Java 代码需按迁移说明改用嵌套 `Builder`。升级时还要检查 `WebGpu` 辅助类的单线程执行要求，以及用 `@ExperimentalWebGpuApi` 标记的实验性接口。

[`alpha05` 与 `alpha06` 的发布说明](https://developer.android.com/jetpack/androidx/releases/webgpu#webgpu-1.0.0-alpha06) 均提示：库文档由 Google Gemini 生成，可能有误。涉及具体 API 时，应同时核对所用版本的源码与官方 WebGPU 规范；`alpha06` 的 `GPUSurface` 源文件也保留了这条提示。

比如 [`GPUSurface.present()` 的参考页](https://developer.android.com/reference/androidx/webgpu/GPUSurface#present()) 在返回值说明里提到操作状态，但 Java 签名是 `void`，`alpha06` 源码声明的是 `public external fun present(): Unit`。`getCurrentTexture()` 返回的 `GPUSurfaceTexture.status` 说的是纹理获取结果。`present()` 本身不返回状态，调用返回也说明不了画面是否已经上屏。

该库提供 Kotlin/Java 绑定，用比 Vulkan 更高层的对象组织 GPU 工作。adapter 表示可选的 GPU 实现，device 是应用取得的逻辑 GPU 设备。应用把命令录制成 command buffer，可以一次向 queue 提交多个 command buffer。WGSL 是 WebGPU Shading Language。

使用 WebGPU 不会自动切换 View/Compose、WebView 或其他 GLES 内容的渲染后端。排查离屏计算时，先沿 buffer、texture 和 queue 看资源依赖与提交；对于输出到窗口的内容，从 `GPUSurface.getCurrentTexture()` 取得的纹理追到 `GPUQueue.submit()` 和 `GPUSurface.present()`，再沿目标 `ANativeWindow`、BufferQueue 和 SurfaceFlinger Layer 核对呈现结果。

#### `prefer_angle` 偏好请求

Android 17 起，应用可以在 manifest 中请求优先使用 ANGLE 作为 GLES driver。下面以游戏应用为例，配置声明的是一个偏好：

```xml
<application android:appCategory="game">
    <meta-data
        android:name="com.android.graphics.driver.prefer_angle"
        android:value="true" />
</application>
```

这项请求还有设备条件。[`GraphicsEnvironment.queryAngleChoice()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/GraphicsEnvironment.java#565) 在处理这项 metadata 时，会跳过 `ro.soc.et` 为 true 的 Essential Tier 设备、被系统判为低内存的设备，以及 `ro.vendor.api_level` 小于 `202604` 的设备；该属性未设置时按 `0` 处理。因此，升级到 Android 17、GPU 支持 Vulkan，都不足以保证这项 manifest 请求会被采纳。

这些限制针对 manifest 偏好分支。源码会先读取全局和按应用的驱动设置、平台 allowlist（允许名单），再按 feature flag 处理 denylist（排除名单）和游戏策略。更早的分支可能直接决定选择；manifest 请求被跳过，只说明偏好分支没有采纳它，设备仍然可能用上 ANGLE。

我们排查时，先查 `ro.soc.et`、`ro.vendor.api_level` 和系统的低内存判定，再看 `GraphicsEnvironment` 的选择日志、按应用设置与平台名单。[源码还提醒](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/GraphicsEnvironment.java#886)，`ANGLE In Use` 提示发生在库加载完成前；最后还要读取当前 EGL/GLES context 的 renderer/driver，确认加载结果。平台用不了 ANGLE 时会回退厂商 GLES driver，manifest 本身也不保证选中哪个实现。

#### API 37 的 frame-rate/velocity mapping

API 37 的 [`Display.getFrameRateVelocityMapping()`](https://developer.android.com/reference/android/view/Display#getFrameRateVelocityMapping()) 返回当前 Display 的滚动速度阈值和对应帧率。公开契约是只读、非空列表，Android 17 [源码](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Display.java#1481) 标有 `FLAG_FRAME_RATE_MAPPING_API`。窗口从内屏移到外屏，或收到 `DisplayListener.onDisplayChanged()` 时，要从窗口当前所在的 Display 重新查询。

[`ScrollView`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/widget/ScrollView.java#1640) 在速度功能启用时会自己上报，不需要应用再逐帧查表。自定义滚动控件可以从 API 35 起调用 [`setFrameContentVelocity()`](https://developer.android.com/reference/android/view/View#setFrameContentVelocity(float))，传入速度大小，单位为 **px/s**。在 Android 17 的[实现](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java#35083)里，View 已附着且速度功能启用时才会记录这个值。它只对接下来绘制的一帧有效，平滑滚动或惯性滑动期间要逐帧更新。

[官方说明](https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate) 区分了两种行为：手指按住时，默认的触摸提频仍然生效；抬手之后，惯性滑动才会随速度变化调整帧率。文档不建议关闭触摸提频，非滚动控件也不会因为调用速度接口就获得这项滚动优化。

使用 `RecyclerView` 或 `NestedScrollView` 时还要检查 AndroidX 依赖，文档列出的对应版本为 `recyclerview` 1.4.0 和 `core` 1.15.0。

注意，映射表的单位是 **dp/s**。在 `frameRateMappingApi()` 开启且当前 Display 映射非空时，[`View.convertVelocityToFrameRate()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java#35040) 先用 px/s 除以 density，再[逐项比较阈值](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java#35221)，以首项帧率为初值，每达到一个阈值就改用该项帧率（比较条件是 `>=`）。以[默认表](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/display/config/FrameRateVelocityData.java#180)为例，速度刚好达到 300 dp/s 就能选中 120 fps。这里的 120 fps 只是候选值。设备可配置其他映射，未走这条分支时还有其他回退规则。

如果速度换算出来的帧率和 trace 里的投票不同，看同一个 View 的 [`votePreferredFrameRate()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java#34954)。当 `ViewRootImpl.shouldCheckFrameRate()` 允许投票且速度候选有效时，View 会比较两个数：

- 显式请求的帧率大于或等于速度换算值：用显式值，兼容模式为 `FRAME_RATE_COMPATIBILITY_FIXED_SOURCE`。
- 速度换算值更高：用这个值，兼容模式为 `FRAME_RATE_COMPATIBILITY_AT_LEAST`。

在 Perfetto 中启用 `view` 类别，搜 `setFrameContentVelocity` 和 `votePreferredFrameRate`。先确认速度有没有逐帧更新，再对照显式偏好和窗口内其他 View 的请求。最后沿显示帧的 present 记录检查实际节奏。

#### 当前的标准 HWUI 主线

回到当前版本的普通 View/Compose App Window，我们按以下对象分析：

```text
Choreographer / UI Thread
  → View traversal + RenderNode display list
  → HardwareRenderer / RenderProxy
  → RenderThread / DrawFrameTask / CanvasContext
  → SkiaOpenGL / SkiaVulkan
  → App Window BLAST buffer transaction
  → SurfaceFlinger FrontEnd RequestedLayerState / LayerSnapshot
  → CompositionEngine / HWComposer / Composer HAL
  → display present
```

页面有 `SurfaceView`、`TextureView`、视频、Camera、WebView、Flutter、游戏或 React Native 时，要先确认 Producer、Consumer 与最终 Layer。`SurfaceView` 常有独立 child Surface，`TextureView` 会先被宿主 HWUI 采样进 App Window；Surface 拓扑要按实际页面确认，框架名本身给不出答案。

这里的 child Surface 是挂在宿主窗口层级之下、拥有自己 buffer 提交路径的 Surface。主线末端的 CompositionEngine 为每个 Display 组织可见 Layer，HWComposer 再通过 Composer HAL 与显示硬件协商并 present。

### 怎样用版本信息读 Perfetto

#### 1. 记录设备与构建信息

动手之前，我们先把设备和构建信息记下来：

- `Build.VERSION.SDK_INT`、build fingerprint（系统构建版本的唯一标识）和 vendor image（厂商分区镜像）；
- app target SDK、图形 API 与实际使用的 renderer/driver；
- display mode、刷新率、ARR 支持；
- 页面里的 Window、SurfaceView、TextureView 和其他独立 Surface；
- Perfetto/Android Studio/AGI 版本与采集配置。

Track 是 Perfetto 中按线程、计数器或数据源组织的时间轴，slice 是其中带起止时间的事件；atrace 是 Android 代码写入这类 Trace 事件的传统插桩接口。Track 名和 atrace slice 属于实现细节，厂商也会增加或改名。旧教程里的名字找不到了，机制本身往往还在。

#### 2. Android 5.0+ 分开 UI 与 RenderThread

UI 线程慢时看 input、animation、traversal、measure/layout 和 display-list record；RenderThread 慢时继续分辨 CPU、资源、buffer、fence、GPU submit 和 completion。我们区分这两段，靠的是各自的 slice，最长的那条 slice 本身给不出 GPU/CPU 结论。

#### 3. Android 11+ 同时看 BLAST、BufferQueue 和 transaction

这一步我们要回答四个问题：

1. Producer 何时 queue 哪个 frame number；
2. BLAST 何时把 buffer 放入哪次 transaction；
3. SurfaceFlinger 何时认为 transaction ready 并 latch；
4. 这次合成何时提交 present，关联的 present fence 何时发出信号。Android 11 没有 FrameTimeline 的 `DisplayFrame` 可查。

`BufferTX - <layerName>` 的变化，说明的是 SurfaceFlinger server 侧待处理的 buffer transaction 数量变了；屏幕上有没有显示，要继续看后续的 present 记录。

#### 4. Android 12+ 用 FrameTimeline 锁定帧

我们按进程、Layer 和 token 锁定目标 `SurfaceFrame`，先看它是否被丢弃，再查关联的 `DisplayFrame`。App deadline missed、SF deadline missed 和 Display HAL 问题各有各的判断依据。多 Surface 页面上，宿主 App Window 的 timeline 只覆盖自己的帧；独立 Surface 是否有完整记录，要按实际 Layer 逐一确认，别默认都已覆盖。对官方文档尚未支持的 SurfaceView，或其他缺少时间线的路径，继续沿各自的 BufferQueue、事务和 fence 对照下游 DisplayFrame；该 Surface 有没有生产或显示内容，要靠这些记录来判断。

#### 5. Android 15+ 分开渲染帧率与显示刷新率

App 可能以 30 fps 更新，显示以 60/90/120 Hz 或 ARR 步进工作；多个 Layer 也可能按不同 cadence（内容更新与显示刷新的节奏关系）运行。所以我们判断一帧是否准时，按选定的 timeline 和 deadline 来算；16.67 ms 只是其中一种情况，在刷新率可变的设备上拿它当通用预算会出错。

### API、平台实现与设备能力三个层次

下表把“支持某个能力”分成几层，每层给出例子和对应的检查方式：

| 层次 | 例子 | 正确检查方式 |
| --- | --- | --- |
| 公共 API | `FrameMetrics`、`Choreographer.FrameTimeline`、`Display.hasArrSupport()`；独立发布的 Jetpack WebGPU | 平台接口查 API level、功能开关与官方契约；Jetpack 库还要查依赖版本、最低 SDK 和迁移说明 |
| AOSP 平台实现 | RenderThread、BLAST、SurfaceFlinger FrontEnd、Skia 渲染管线 | 看目标 tag（源码版本标签）的源码和系统属性 |
| 设备能力 | GPU/Vulkan extension、ANGLE、HWC plane、ARR HAL、counter | 看运行时查询、dumpsys（系统服务状态快照）、driver 与目标设备 Trace |

“Android 17 支持某 API”说的是第一层；“AOSP 有某条渲染管线”说的是第二层。具体手机是否启用、性能如何，仍由第三层决定。

### Kernel 与厂商实现

本节涉及的 kernel 文件都来自 `android17-6.18-2026-06_r6`。其中 `drivers/dma-buf/dma-buf.c` 管理可在设备和进程间共享的 buffer 对象，`dma-fence.c` 定义异步任务的完成依赖，`sync_file.c` 把 fence 封装成可跨进程传递和等待的文件描述符；通用 kernel 还提供线程调度、内存回收和频率框架等基础机制。

HWUI backend、Vulkan/GLES driver、GPU job（提交给 GPU 的一组工作）调度、图形内存分配、DPU（显示处理单元）/HWC plane 与 ARR HAL 含有大量厂商实现，framework 的版本里程碑和 vendor driver 采用的策略之间并没有同步保证。Kernel fence 回答的是异步依赖有没有完成；要解释迟到原因，我们还要找到 fence owner（负责让该 fence 完成的组件）、提交者和对应硬件工作。

### 源码与官方资料

#### 历史版本源码

- [Android 5.0 `RenderThread.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-5.0.0_r1/libs/hwui/renderthread/RenderThread.cpp)：RenderThread 已进入 HWUI。
- [Android 5.0 `Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-5.0.0_r1/core/java/android/view/Choreographer.java)：INPUT、ANIMATION、TRAVERSAL。
- [Android 6.0 `Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-6.0.0_r1/core/java/android/view/Choreographer.java)：COMMIT 回调阶段。
- [Android 8.0 `Properties.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-8.0.0_r1/libs/hwui/Properties.cpp)、[Android 9.0 `Properties.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-9.0.0_r1/libs/hwui/Properties.cpp)：SkiaGL/SkiaVulkan 可选路径与 SkiaGL 默认值的版本分界。
- [Android 11 `BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-11.0.0_r1/libs/gui/BLASTBufferQueue.cpp)：BLAST 初期实现。

#### Android 17 / `android-17.0.0_r1`

- [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java)：当前回调顺序、FrameData 与 FrameTimeline。
- [`FrameMetrics.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameMetrics.java)、[`Window.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Window.java)：当前指标、GPU duration、deadline、VSyncId，以及监听的硬件渲染前提、对象有效期和丢报告计数。
- [`GraphicsEnvironment.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/GraphicsEnvironment.java)：ANGLE manifest 请求的设备条件、驱动选择优先级，以及加载前提示的出现时机。
- [`Display.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Display.java)、[`FrameRateVelocityPoint.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameRateVelocityPoint.java)：ARR 查询、建议帧率与速度映射的 API 37 实现。
- [`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)、[`CanvasContext.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/CanvasContext.cpp)：UI/RenderThread 同步、绘制和 buffer 提交。
- [`SkiaOpenGLPipeline.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaOpenGLPipeline.cpp)、[`SkiaVulkanPipeline.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/pipeline/skia/SkiaVulkanPipeline.cpp)：当前 HWUI GPU backend。
- [`BLASTBufferQueue.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)：buffer 与 transaction。
- [SurfaceFlinger `FrameTimeline.h`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.h)、[`FrameTimeline.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)：SurfaceFrame、DisplayFrame 与 jank classification。
- [SurfaceFlinger FrontEnd](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/FrontEnd/)、[`HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp)：RequestedLayerState、LayerSnapshot、validate/present。

#### Kernel / `android17-6.18-2026-06_r6`

- [`dma-buf.c`](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)：共享 buffer 对象，以及设备 attachment/map（设备附着与地址映射）的接口。
- [`dma-fence.c`](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)、[`sync_file.c`](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)：异步完成依赖与 `sync_file` fd（文件描述符）。

#### 官方文档

- [Hardware acceleration](https://developer.android.com/develop/ui/views/graphics/hardware-accel)
- [FrameMetrics](https://developer.android.com/reference/android/view/FrameMetrics)
- [FrameTimeline in Perfetto](https://perfetto.dev/docs/data-sources/frametimeline)
- [Choreographer.FrameTimeline](https://developer.android.com/reference/android/view/Choreographer.FrameTimeline)
- [Adaptive refresh rate](https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate)
- [Android 16 graphics features](https://developer.android.com/about/versions/16/features#graphics)
- [Implement Vulkan](https://source.android.com/docs/core/graphics/implement-vulkan)
- [Vulkan and ANGLE on Android](https://developer.android.com/games/develop/vulkan/overview)
- [Android 17 features and changes](https://developer.android.com/about/versions/17/summary)
- [WebGPU for Android](https://developer.android.com/develop/ui/views/graphics/webgpu)、[AndroidX WebGPU releases](https://developer.android.com/jetpack/androidx/releases/webgpu)、[`GPUSurface`](https://developer.android.com/reference/androidx/webgpu/GPUSurface)
- [Display API](https://developer.android.com/reference/android/view/Display)


## 常见误区

### “BLAST 已经替代 BufferQueue”

BLAST 使用并管理 BufferQueue，把 buffer update 纳入 Surface transaction。现代系统里两者同时存在。

### “RenderThread 的 DrawFrame 长就是 GPU 慢”

Android 17 的 `DrawFrames <vsyncId>` 包含 RenderThread 上的同步、资源处理、绘制以及可能的等待。判断 GPU 是否拖慢这一帧，要继续核对 GPU 工作和完成 fence。

### “Android 16/17 设备都用 SkiaVulkan 或 Graphite”

Android 17 AOSP 的 HWUI 提供 SkiaOpenGL 与 SkiaVulkan 两条 GPU 管线，默认选择取决于配置。在这个 AOSP 版本的 HWUI 后端选择逻辑和 Skia 管线目录中，未见独立的 Graphite 管线。

### “Vulkan 1.4 要求适用于所有升级设备”

实现文档的 launch-device 表述与 CDD 条款要分开引用。Android 16/17 CDD 的 Vulkan 1.1 强制要求和 Vulkan 1.3 强烈推荐，与实现文档中的 1.4 要求没有对齐；新机和 OTA 升级设备是否支持 Vulkan 1.4，以各自上报的版本与扩展为准，光看系统版本号推不出来。

### “ARR 让 VSync 随意变化”

ARR 按设备支持情况和各 View/Surface 提交的帧率偏好，在 VSync/TE 基础节拍上选择离散的呈现间隔。显示刷新率可以在同一模式内变化，基础 VSync 周期无需逐帧跟随；应用回调、内容 present 与硬件 VSync 要分开观察。间隔变化可以来自正常策略、mode switch 或调度问题，需要结合 display mode、FrameTimeline 与 fence 判断。

### “FrameMetrics 可以解释 SurfaceFlinger”

FrameMetrics 是 App Window 的渲染里程碑。SurfaceFlinger、HWC 和多 Layer 的显示问题，要在 Perfetto 里结合 layer state、composition type 与 present/fence 来看。
