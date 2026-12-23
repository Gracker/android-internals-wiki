---
title: 帧率、刷新率与显示模式选择
chapter: '2.2'
section: '2.2'
status: finalized
last_rework_at: '2026-12-21T13:41:03+08:00'
applicable_versions: Android 4.1 (API 16) - Android 17 (API 37)
last_verified: '2026-12-21'
last_source_verified_at: '2026-12-21T14:39:01+08:00'
last_idle_audit_at: '2026-10-30T14:46:17+08:00'
last_body_apply_at: '2026-10-31T22:19:23+08:00'
last_verified_against: 'AOSP android-17.0.0_r1: Context, Display, Surface, FrameMetrics, Choreographer, ViewRootImpl, DisplayModeDirector, LayerHistory, RefreshRateSelector, FrameRateOverrideMappings, DisplayModeController, Scheduler, SurfaceFlinger, FrameTimeline, Composer3; public SDK 21–37; kernel android17-6.18-2026-06_r6; Android Developers; Perfetto wattson_jank_cuj.pb'
verification_scope_note: '核对显示查询、帧率投票、候选过滤与评分、UID 覆盖、单屏和批量模式切换、帧计时与计数口径。用 API 37 公开 SDK 编译加上外围声明的 Java 和 Kotlin 片段，以 Android 17 头文件检查 NDK 示例语法，在 Perfetto 公开样例上运行三段 SQL。样例用于核对字段和多图层关联，不代表特定设备的 Android 17 行为。未做真机切换时延、功耗或面板响应实测。'
confidence: high
sources:
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer
- type: official
  path: https://developer.android.com/games/sdk/frame-pacing
- type: official
  path: https://developer.android.com/games/optimize/adpf/gamemode/gamemode-api
- type: official
  path: https://developer.android.com/reference/android/view/Surface#setFrameRate(float,int,int)
- type: official
  path: https://developer.android.com/reference/android/view/Surface#setProducerThrottlingEnabled(boolean)
- type: official
  path: https://developer.android.com/reference/android/view/Display
- type: official
  path: https://developer.android.com/reference/android/content/Context#getDisplay()
- type: aosp
  path: frameworks/base/core/java/android/app/ContextImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/prebuilts/sdk/+/refs/tags/android-17.0.0_r1/37.0/public/api/android.txt
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/test/data/wattson_jank_cuj.pb.sha256
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: official
  path: https://developer.android.com/reference/android/view/View#setRequestedFrameRate(float)
- type: official
  path: https://developer.android.com/reference/android/view/Window#setFrameRatePowerSavingsBalanced(boolean)
- type: official
  path: https://developer.android.com/reference/android/view/SurfaceControl.Transaction#setFrameTimeline(long)
- type: official
  path: https://source.android.com/docs/core/graphics/multiple-refresh-rate
- type: official
  path: https://source.android.com/docs/core/graphics/arr
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: aosp
  path: frameworks/base/core/java/android/view/DisplayEventReceiver.java
- type: aosp
  path: frameworks/base/core/java/android/view/SurfaceControl.java
- type: research
  path: Android-Internal-Wiki/intake/research-feeds/2026-03-30-15-arr-vsync-android15-16.md
- type: aosp
  path: frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java
- type: aosp
  path: frameworks/base/core/java/android/view/Display.java
- type: aosp
  path: frameworks/base/core/java/android/view/View.java
- type: aosp
  path: frameworks/base/core/java/android/view/ViewGroup.java
- type: aosp
  path: frameworks/base/core/java/android/view/Window.java
- type: aosp
  path: frameworks/base/core/java/android/view/Surface.java
- type: aosp
  path: frameworks/base/core/java/android/view/FrameMetrics.java
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/LayerHistory.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/Scheduler.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayConfiguration.aidl
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/VrrConfig.aidl
- type: kernel
  path: drivers/gpu/drm/drm_vblank.c
- type: kernel
  path: include/drm/drm_vblank.h
- type: research
  path: Writer/rendering_pipelines/S01_rendering_types_overview.md
- type: research
  path: Writer/rendering_pipelines/S02_aosp_standard_type.md
- type: research
  path: Writer/rendering_pipelines/S13_game_type.md
- type: official
  path: https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate
- type: official
  path: https://developer.android.com/reference/android/view/View
- type: official
  path: https://developer.android.com/reference/android/view/Surface
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer.FrameData
- type: research
  path: intake/research-feeds/2026-04-05-19-android16-arr-surfaceflinger-choreographer-frame-pacing.md
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Display.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/DisplayInfo.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Window.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/display/DisplayManagerService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/display/mode/DisplayModeDirector.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/Scheduler.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/VsyncModulator.cpp
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayConfiguration.aidl
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/VrrConfig.aidl
- type: aosp
  path: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/IComposerClient.aidl
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/metrics/sql/android/jank/frames.sql
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/gpu/drm/drm_vblank.c
- type: material
  path: S01_baseline_12_anchor_pipeline/source.md
- type: material
  path: rendering_pipelines/S08_native_graphics_type.md
- type: material
  path: rendering_pipelines/S12_video_overlay_hwc_type.md
- type: aosp
  path: https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Display/DisplayModeController.cpp
- type: aosp
  path: https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp
- type: aosp
  path: https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/LayerHistory.cpp
- type: aosp
  path: https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/DisplayHardware/HWComposer.cpp
- type: aosp
  path: https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayConfiguration.aidl
- type: aosp
  path: https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayCommand.aidl
- type: aosp
  path: https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/ActiveConfigCommand.aidl
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/gpu/drm/drm_atomic_helper.c
- type: official-doc
  path: https://source.android.com/docs/core/graphics/multiple-refresh-rate
- type: official-doc
  path: https://source.android.com/docs/core/graphics/arr
- type: official-doc
  path: https://developer.android.com/media/optimize/performance/frame-rate
- type: material
  path: rendering_pipelines/S01_rendering_types_overview.md
- type: aosp
  path: frameworks/native/services/surfaceflinger/Display/DisplayModeController.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Display/DisplayModeController.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Display/DisplayModeRequest.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameRateCompatibility.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameRateOverrideMappings.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/include/scheduler/FrameRateMode.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/DisplayHardware/DisplayMode.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VSyncReactor.cpp
- type: aosp
  path: frameworks/native/libs/nativewindow/include/android/native_window.h
- type: official
  path: https://docs.vulkan.org/refpages/latest/refpages/source/vkQueuePresentKHR.html
- type: research
  path: vault/DeepResearch/2026-07-17-android17-displaymode-refreshrateselector-sourcecode.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Display/DisplayModeController.cpp
tags:
  - framerate
  - refresh-rate
  - frame-time
  - jank
  - frame-pacing
  - ltpo
  - vrr
  - arr
related_chapters:
- '2.1'
- '2.3'
- '2.9'
- '7.1'
- '2.8'
- '2.12'
- '22.13'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part1-fundamentals/ch02-rendering/02-framerate.md
- src/part1-fundamentals/ch02-rendering/18-adaptive-refresh-rate.md
- src/part1-fundamentals/ch02-rendering/19-refresh-rate-switching.md
- src/part1-fundamentals/ch02-rendering/34-display-mode-refresh-rate-selection.md
- src/part2-performance/ch13-rendering-pipelines/13-variable-refresh-rate.md
---

# 帧率、刷新率与显示模式选择

打开 Perfetto 后，应用轨道里可能有一帧标红，Display 轨道的刷新率又恰好从 120 Hz 切到 60 Hz。两件事在时间上挨着，离因果结论还差一步：红色帧可能来自应用迟交、GPU 迟完成或 BufferQueue 积压；刷新率变化也可能是内容投票，或系统 policy（结合功耗、温度和硬件能力形成的选择范围）作用下的正常选择。

分析帧率问题时，我们先把三个概念分开：

- **应用帧率**：应用向某个 Surface 产出新帧的速率；
- **显示刷新率（display refresh rate）**：显示设备更新画面的速率；
- **呈现节拍**：连续 display frame 在时间轴上的间隔是否均匀。

> 源码基线：AOSP `android-17.0.0_r1`，Android 17 / API 37；内核 `android17-6.18-2026-06_r6`。

回到这帧，我们先沿 FrameTimeline 看应用有没有按时交帧，再查 `LayerHistory`（图层历史记录）收到了哪些需求、`RefreshRateSelector` 选了什么模式。如果确实要切换物理模式，还得看 SurfaceFlinger 何时发出请求，HWC（Hardware Composer，硬件合成器）怎样回应。

## 帧率、刷新率与截止时间

### 1. 术语与统计口径

#### 1.1 FPS（Frames Per Second）与它的统计对象

FPS 是单位时间内生成或呈现的帧数。我们看到这个数字时，先要问它统计的是哪一段：

| 写法 | 统计对象 | 适合回答的问题 |
| --- | --- | --- |
| App FPS | 应用提交的 SurfaceFrame | 应用平均生产速度如何 |
| GPU FPS | GPU 完成的应用帧 | GPU 能否持续完成目标负载 |
| 显示 FPS（Present FPS） | 显示端实际呈现的新帧 | 用户看到的新内容更新速度如何 |
| 显示刷新率（Display refresh rate） | 显示扫描或更新频率 | 显示设备当前以什么节拍工作 |

这几种 FPS 各说各的事。一个应用可以在 120 Hz 显示上稳定输出 60 FPS，显示端通常在两个刷新周期里使用同一应用帧，呈现节拍仍可保持均匀。反过来，应用平均值达到 60 FPS，中间也可能夹杂长帧簇或长时间停顿。所以 FPS 适合比较一段稳定区间的吞吐量；要解释某一帧为什么晚，我们回到那一帧自己的时间线上去看。

#### 1.2 刷新周期与目标呈现间隔

固定刷新率下，我们先按下面的公式估算周期：

```text
refresh period = 1 second / refresh rate

60 Hz  ≈ 16.67 ms
90 Hz  ≈ 11.11 ms
120 Hz ≈  8.33 ms
144 Hz ≈  6.94 ms
```

这些数值是相邻两次刷新机会之间的距离。主线程、RenderThread 和 GPU 分处管线的不同阶段，同一时刻可以处理不同的帧，无需串行挤进同一个时间片。所以我们检查的是目标帧有没有满足自己的 FrameTimeline deadline（截止时间）；把各线程的 Perfetto slice（带起止时间的事件区间）简单相加再与 8.33 ms 比较，回答不了这个问题。

#### 1.3 “帧时间（Frame Time）”的四种量法

工程讨论里最容易混淆的词是帧时间。我们先统一几个叫法：FrameTimeline 把某个 Surface 产出的应用帧记为 SurfaceFrame，把 SurfaceFlinger 组织的一次显示帧记为 DisplayFrame；expected 表示系统计划的时间线，actual 表示实际结果。单说“帧时间”时，我们要先问清量的是哪一段，常见的四种量法如下：

| 口径 | 起点与终点 | 能证明什么 |
| --- | --- | --- |
| `Choreographer#doFrame` duration | 主线程进入到退出该回调 | 主线程本轮 frame callback 的占用时间 |
| RenderThread `DrawFrame` duration | RenderThread 进入到退出该任务的经过时间 | 包含同步、准备、提交和等待，不能全算成 CPU 执行时间 |
| App SurfaceFrame actual duration | 普通已呈现缓冲帧的起点到入队与 acquire fence 就绪两者中较晚的时刻 | 结合预期截止时间判断应用侧是否按时，时间戳缺失和丢弃帧另看 |
| DisplayFrame actual duration | SurfaceFlinger/display 帧的 actual timeline | 系统合成与显示端是否按计划完成 |

`doFrame` 覆盖不到完整的 GPU 和显示阶段，`DrawFrame` 的时长也代替不了 GPU 耗时。所以看到文章、指标平台或测试报告只写“Frame Time”时，我们先追问它用的是哪一组时间戳。

#### 1.4 呈现间隔与视觉节奏

平均 FPS 相同，节拍也可能差很多。比如在固定 120 Hz 的屏幕上，连续新画面可以每隔 2 个刷新周期呈现一次，也可以交替间隔 1 个和 3 个周期。两者平均都是 60 FPS，前者的呈现间隔约为 16.67 ms，后者却在约 8.33 ms 和 25 ms 之间交替。节拍不均匀常见于下面几种情况：

- 内容帧率与显示刷新率没有良好的整数倍关系；
- Producer（buffer 生产者）没有正确进行 frame pacing（主动对齐帧的生成与提交节奏），帧时早时晚；
- 某些帧错过 deadline（截止时间）；
- BufferQueue 中有多帧积压；
- 显示模式或渲染帧率（render rate）在观测区间内变化。

呈现间隔和输入延迟是两个量。input-to-present 指从输入事件产生到对应画面呈现的总时间，其中还要计入输入采样、业务处理、GPU、队列和显示阶段。

### 2. 帧率与刷新率怎样匹配

#### 2.1 整数倍关系

显示刷新率是内容帧率的整数倍时，每个内容帧可以保持相同数量的显示周期：

| 内容帧率 | 显示刷新率 | 理想节拍（cadence） |
| --- | --- | --- |
| 60 FPS | 120 Hz | 每帧保持 2 个刷新周期 |
| 30 FPS | 120 Hz | 每帧保持 4 个刷新周期 |
| 24 FPS | 120 Hz | 每帧保持 5 个刷新周期 |
| 45 FPS | 90 Hz | 每帧保持 2 个刷新周期 |

整数倍关系让 cadence（内容帧在各刷新周期中的重复规律）容易保持均匀，每个内容帧占相同数量的刷新周期。这只是理想情况；应用是否按时交帧、系统最终是否选择该配置，我们还要看投票与 policy。

#### 2.2 非整数倍关系

24 FPS 和 60 Hz 之间没有整数倍关系，常见做法是 3:2 下拉（pulldown）：有的内容帧保持 3 个刷新周期，有的保持 2 个。内容播放速度可以正确，但帧保持时长交替，平移镜头中容易看到节拍抖动（judder）。

45 FPS 内容直接映射到 120 Hz 时，同样要在 2 个和 3 个刷新周期之间安排 cadence。设备若同时支持 90 Hz，90 Hz 往往更适合 45 FPS；最终选择我们还要看其他 Layer、显示 policy、切换是否要求 seamless（切换时不出现明显黑屏或闪烁）以及设备能力。

<!-- gracker-diagram: ch02-02-content-cadence -->
![同为 24 FPS，帧保持时长可以不同](../../assets/diagrams/ch02/ch02-02-content-cadence.png)

图：理想映射示意：相同的约 166.67 ms 内均显示 4 个内容帧。120 Hz 下每帧保持 5 个周期；60 Hz 的 3:2 下拉让保持时长在 50 ms 与约 33.33 ms 之间交替。平均内容帧率相同，节奏仍可能不同。

#### 2.3 旧缓冲区的重复显示

显示设备到达下一刷新机会时，如果目标 Layer 没有可用新缓冲区，系统可以继续显示旧缓冲区。我们在 trace 里看到一次旧帧重复时，先看它属于下面哪一种情况：

- 应用可能按设计只输出 30 FPS；
- 静态页面没有必要每个 VSync 都重画；
- 视频可能按源帧率工作；
- 应用也可能因为晚交而错过目标帧。

它是否属于 jank（时序异常帧），要结合该帧的 expected timeline、actual timeline、呈现类型（present type）和业务目标判断。

### 3. MRR、ARR、VRR 与 LTPO（Low-Temperature Polycrystalline Oxide，低温多晶氧化物）

这几个词分属不同层级：MRR 和 ARR 是 Android 平台的机制，VRR 是硬件能力的泛称，LTPO 是面板技术。我们逐个看。

#### 3.1 MRR：多个显示配置之间切换

Android 11 为多刷新率（Multiple Refresh Rate，MRR）增加了专门的平台和 Composer HAL（显示合成硬件抽象层） 2.4 支持。设备可以暴露多个 display config（包含分辨率、刷新率等参数的显示配置），例如 1080p@60 Hz 和 1080p@120 Hz。

`CONFIG_GROUP` 标识显示配置所属的组。同组配置除刷新率外的关键显示属性通常兼容，平台可以据此要求 seamless switch（无明显画面中断的切换）。硬件当时能否满足无缝切换的要求，我们还要看 HWC 的返回结果。

MRR 的特征是：选择结果可能要求从一个 display mode 切换到另一个 mode。

#### 3.2 ARR：单个显示配置内按离散 VSync 步进更新

Android 15 引入自适应刷新率（Adaptive Refresh Rate，ARR）。面向应用的[开发指南](https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate)把可用范围限定为 Android 15 QPR1 及以上、实现相应 HAL 接口的设备。在支持 ARR 的配置中：

- display VSync/TE（Tearing Effect）节拍与内容实际刷新节拍可以解耦，TE（Tearing Effect，防撕裂同步信号）是面板给出的扫描时序信号；
- 面板在同一 display mode 内按离散 VSync 步进选择呈现时机；
- 内容刷新率可以取 TE 速率允许的离散除数；
- 减少了仅为改变刷新率而切换 display mode 的需求。

Composer3 的 `DisplayConfiguration.aidl` 与 `VrrConfig.aidl` 用 `vsyncPeriod`、`minFrameIntervalNs` 这些字段描述上述能力。特定 display configuration 的 `vrrConfig` 为空时，它按非 ARR 配置处理。面板用了 LTPO，并不说明 ARR 已启用；ARR 是否启用，我们以这里的配置为准。

<!-- gracker-diagram: ch02-02-mrr-arr -->
![MRR 切换配置，ARR 在配置内改变节拍](../../assets/diagrams/ch02/ch02-02-mrr-arr.png)

图：左侧是普通 MRR 的配置切换；右侧采用官方 ARR 示例：TE 约 240 Hz，最小帧间隔约 8.33 ms。ARR 的更新机会落在 TE 步进上，并受最小间隔约束。LTPO 只是面板技术的名称，ARR 是否启用要另看配置。

#### 3.3 VRR：硬件能力的泛称

可变刷新率（Variable Refresh Rate，VRR）描述显示硬件可以改变刷新节拍的能力。AOSP ARR 代码中也会使用 `vrr` 命名，所以我们读代码时要留意：硬件市场语境里的 VRR、Composer3 `VrrConfig` 和 Android 的 ARR policy 是三个不同层面的东西，需要分开理解。

判断一段刷新率变化是否来自 ARR，先查能力，再查实际节拍：

1. 系统版本与设备实现满足 ARR 要求；
2. API 36 起可用 `Display.hasArrSupport()` 查当前显示器的能力。Android 15 QPR1 没有这个公开方法，需从系统侧核对当前配置的 `vrrConfig`；
3. 在同一物理显示上对齐 mode ID、render rate 和实际送显间隔。ARR 可以保持 mode ID 不变；render rate 变了，面板是否跟着改变刷新节奏，要靠实际送显间隔来确认；
4. 需要确认面板实际怎样刷新时，再查 HWC、厂商驱动或硬件测量记录。

#### 3.4 LTPO 面板与 Android 可见的能力

LTPO（Low-Temperature Polycrystalline Oxide）是显示面板的背板技术，通常有利于实现较低刷新率和较宽的动态范围。这个名称本身能告诉我们的信息有限，下面几项都要在目标设备上逐个确认：

- 最低刷新率是多少，是否达到 1 Hz；
- 1 到 120 Hz 之间能否连续取任意值；
- 在所有亮度、分辨率、AOD（Always-On Display，息屏显示）和温度条件下范围是否相同；
- Android ARR 是否已启用；
- 切换是否无感、有没有功耗代价。

Android framework 看到的是 HWC 报告的 display configuration、mode group、VSync period 与 ARR 配置。具体面板驱动、TE 和厂商功耗策略需要在目标设备上验证。

### 4. SurfaceFlinger 如何选择 render rate

这里的 render rate 是系统为内容生产与应用 VSync 安排的目标节拍，它可以与当前显示配置的 physical refresh（物理刷新基准）不同。Layer vote 是每个 Layer 提交的需求或偏好，display policy 则限定系统当前允许选择的 mode 与帧率范围。

选择过程分两步：系统先收集 vote，再在 policy 允许的候选中评分，和“找到所有 Layer 帧率的最小公倍数”是两回事。

```text
应用/API/内容检测/系统信号
        ↓
LayerHistory：维护活跃 Layer 与投票
        ↓
LayerHistory::summarize()
        ↓
Scheduler::chooseRefreshRateForContent()
        ↓
RefreshRateSelector：过滤候选、评分、排序
        ↓
选定 FrameRateMode / 需要时切换 display mode
        ↓
更新应用 VSync/render rate 与 HWC 显示配置
```

也就是说，“应用请求 120 FPS”和“显示最终运行在 120 Hz”之间隔着上面这些决策层。

#### 4.1 LayerHistory 收集哪些信息

`LayerHistory::summarize()` 会为活跃 Layer 生成 `LayerRequirement`，它的重要字段包括：

- Layer 名称与 owner UID（Android 为应用沙箱分配的 Linux 用户标识）；
- vote 类型和期望帧率；
- 帧率类别（frame rate category）；
- 是否要求 seamless；
- Layer 在显示区域中的面积权重；
- Layer 是否 focused；
- 该 Layer 适用于哪个输出显示。

这些字段来自几个方向：显式 `setFrameRate()` 请求、根据内容提交节拍作出的启发式判断、View category、Game Mode（游戏模式） override（系统或厂商对应用帧率作出的覆盖设置）等信息都会影响投票。可见性决定显式意见是否有效，活跃性决定 Layer 是否进入本轮汇总；进入评分的 Layer 再按其显示面积计算权重。

#### 4.2 九种投票类型

`RefreshRateSelector.h` 中的 `LayerVoteType` 有九种：

| 类型 | 语义 |
| --- | --- |
| `NoVote` | 对帧率没有意见 |
| `Min` | 偏好允许范围内的最低帧率 |
| `Max` | 偏好允许范围内的最高帧率 |
| `Heuristic` | 平台根据内容节拍估算的帧率 |
| `ExplicitDefault` | 应用以 default compatibility 提交具体帧率 |
| `ExplicitExactOrMultiple` | 应用希望精确值或整数倍 |
| `ExplicitExact` | 应用希望精确 render rate |
| `ExplicitGte` | 应用希望至少达到给定帧率 |
| `ExplicitCategory` | 应用提交 LOW、NORMAL、HIGH 等 category |

同一个候选在不同投票类型下会走不同的评分分支：

- 整数倍匹配通常得到高分；
- 59.94 与 60 一类分数帧率对（fractional pair）有专门判断，24 FPS 与 60 Hz 的 3:2 下拉则进入非整数节拍匹配评分；
- `ExplicitGte` 对大于等于请求值的候选给高分；
- `ExplicitExact` 在支持 content frame-rate override 时可以接受其整数倍候选，再按该应用的 UID 覆盖其 render rate；
- category 先映射到选择器定义的评分范围。这些范围与 Display 返回给应用的建议值要分别检查；
- non-seamless 候选会受到惩罚或直接被某些 Layer 排除。

现行源码中的 `0.95`、`0.8` 等常量属于特定评分分支的内部实现，谈不上跨版本稳定的公开契约。我们读源码或复盘评分时，要把它们放回各自的分支里看。

#### 4.3 policy 与全局信号改变候选范围

候选模式还会受到以下条件约束：

- DisplayManager 设置的 primary/physical/render ranges；
- 当前和默认 display mode group；
- Layer 是否允许 non-seamless 切换；
- touch、idle、display power 等全局信号；
- 当前是否有显式 Layer vote；
- power-on（`powerOnImminent`）状态；
- 多个显示器的 pacesetter/follower 关系：pacesetter 是调度基准显示器，follower 跟随其节拍；
- 省电、温度和 vendor policy 最终形成的允许范围。

代码中 touch 与 idle 都有提前返回的分支，但触发条件受显式投票、category 和 policy 影响。所以描述这两个信号时，我们要带上触发条件，“任何触摸都会无条件拉满，停止后固定若干秒降频”是把条件省掉之后的说法。

#### 4.4 24 FPS 视频与 60 FPS UI 的例子

假设屏幕上同时有下面这些条件：

- 一个 focused 的 24 FPS 视频 Layer，使用固定源（fixed-source）语义；
- 一个持续更新的 60 FPS UI Layer；
- 候选 render rates 为 60、90、120 Hz。

120 Hz 同时是 24 和 60 的整数倍，通常具有较好的 cadence。不过下面任何一个条件都可能改变结果：

- 120 Hz 不在当前 policy 范围；
- fixed-source multiple threshold（固定源参与高倍频候选评分的阈值）限制低帧率 Layer 对高档位的贡献；
- 某 Layer 只允许 seamless；
- UI 没有持续更新或面积权重很低；
- 设备处于省电、热限制或其他策略状态；
- 当前 display configuration 只支持另一组 render rates。

源码能说明算法如何评分；具体设备在某一帧选了什么，我们去看 trace 或 dumpsys 的记录。

### 5. 应用怎样表达帧率需求

#### 5.1 `Surface.setFrameRate()`

Android 11 / API 30 增加两参数版本，Android 12 / API 31 增加带切换策略的三参数版本。这个请求只对交给系统合成器显示的 Surface 有效。若消费者是媒体编码器，调用它不会改变显示刷新率。应用仍要自己控制产帧速度，系统也不一定采用请求值。

下面的调用用于长时间播放的固定 24 FPS 视频：

```java
surface.setFrameRate(
        24f,
        Surface.FRAME_RATE_COMPATIBILITY_FIXED_SOURCE,
        Surface.CHANGE_FRAME_RATE_ALWAYS);
```

`FIXED_SOURCE` 适合视频等固有帧率内容。`CHANGE_FRAME_RATE_ALWAYS` 表示应用接受非无缝切换；用户也要在系统设置中允许这类切换。长视频可以考虑接受播放前后的短暂中断，短视频预览通常只允许无缝切换。

游戏或自建渲染器若以 60 FPS 为目标，通常使用默认兼容性（default compatibility），并自行 pacing：

```java
surface.setFrameRate(
        60f,
        Surface.FRAME_RATE_COMPATIBILITY_DEFAULT,
        Surface.CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS);
```

该调用只提供投票。游戏仍要控制逻辑节拍、GPU in-flight frame（已提交但尚未完成呈现的帧）数量和 presentation time（期望呈现时间）。

#### 5.2 `View.setRequestedFrameRate()`

Android 15 / API 35 为 View 增加帧率偏好。可以传正数，也可以传 category：

```java
recyclerView.setRequestedFrameRate(
        View.REQUESTED_FRAME_RATE_CATEGORY_HIGH);
progressView.setRequestedFrameRate(60f);
```

这个请求只在该 View 持续 invalidate（请求重绘）时才有意义。调用 ViewGroup 的同名方法时，偏好只留在 ViewGroup 这一层；要传给子 View，得用 Android 16 / API 36 的 `ViewGroup.propagateRequestedFrameRate()`，是否强制覆盖子节点由参数决定。

category 由平台和显示配置解释，HIGH 在不同设备上未必对应 120 Hz。普通 View 动画用 category 表达需求，比硬编码某个赫兹值更能适配不同设备。

#### 5.3 Window 级功耗与触摸提示

Android 15 / API 35 的 Window API 包括：

- `setFrameRatePowerSavingsBalanced(boolean)`；
- `setFrameRateBoostOnTouchEnabled(boolean)`。

前者允许系统在该窗口上更积极地平衡帧率与功耗；后者控制窗口是否参与 touch boost（触摸时短暂提高目标帧率）。现行实现中，只有相应的框架功能开关开启，这两个方法才会更新窗口属性。两者都是提示，具体的刷新率、持续时间和功耗比例仍由系统决定。

#### 5.4 查询 ARR 与设备建议值

Android 16 / API 36 提供：

- `Display.hasArrSupport()`；
- `Display.getSuggestedFrameRate(FRAME_RATE_CATEGORY_NORMAL/HIGH)`。

应用可先查询设备建议，再把结果用于 Surface 或渲染循环。`getSuggestedFrameRate()` 返回的是设备定义的建议值；当前显示刷新率要另查，应用也不必把它当成必须达到的性能目标。

Android 17 / API 37 的 `Display.getFrameRateVelocityMapping()` 暴露滚动速度到建议帧率的配置点，View 滚动组件可以随速度降低逐步降低请求值。映射与 Display 相关；窗口迁移到其他显示器，或收到 `DisplayListener.onDisplayChanged()` 后，要从当前窗口所在 Display 重新查询。我们还要留意单位：映射点的速度单位为 dp/s，`View.setFrameContentVelocity()` 的输入则为 px/s，使用映射时应按当前显示密度换算，阈值随显示密度走，不写死在代码里。

#### 5.5 `SurfaceControl.Transaction.setFrameTimeline()`

Android 13 / API 33 的 `Choreographer.FrameData` 可以提供多个候选 timeline。公开的 `SurfaceControl.Transaction.setFrameTimeline(long vsyncId)` 在 Android 15 / API 35 加入 SDK：

```java
Choreographer.getInstance().postVsyncCallback(frameData -> {
    Choreographer.FrameTimeline timeline =
            frameData.getPreferredFrameTimeline();

    transaction.setFrameTimeline(timeline.getVsyncId());
    transaction.apply();
});
```

选择某个 `vsyncId` 只是告诉 SurfaceFlinger 期望的呈现时机；过期或无效的值会被忽略，acquire fence、事务顺序和 deadline 仍需满足。普通 View/HWUI（Android 硬件加速 UI 渲染库）窗口的 timeline 由框架维护，业务代码通常用不着自己设置。

#### 5.6 `preferredDisplayModeId` 的适用场景

需要同时指定分辨率和刷新率时，例如部分电视播放场景，可从当前 Display 的 `getSupportedModes()` 里选一个 ID，写入 `WindowManager.LayoutParams.preferredDisplayModeId`（API 23+）。0 表示没有偏好。系统可以忽略这个请求；一旦指定了模式 ID，同一窗口的 `preferredRefreshRate` 就不再生效。

只关心内容帧率时，优先用 Surface/View 的帧率 API。若使用窗口的 `preferredRefreshRate`（API 21+），API 34 以前要从该显示器支持的刷新率中选择，应用于默认模式；API 34 起可填写期望值，由系统选择匹配的刷新率。

### 6. Choreographer 与 Frame Pacing

#### 6.1 Choreographer 合并待处理帧请求

普通 View 窗口由 `ViewRootImpl` 和 `Choreographer` 对齐应用 VSync。`mFrameScheduled` 用来合并尚未处理的 frame request，`doFrame()` 按以下顺序执行回调：

```text
INPUT
ANIMATION
INSETS_ANIMATION
TRAVERSAL
COMMIT
```

同一轮多次 `invalidate()` 通常汇入一个 pending frame。没有更新需求时，应用也不必在每个显示 VSync 执行一次完整 `doFrame()`。

我们统计“显示 FPS”时，看的是呈现结果；相邻 `doFrame` 的起点间隔回答不了这个问题，原因有四个：

- 静态窗口可能没有对应回调；
- callback 起点会受主线程调度影响；
- SurfaceView、视频或游戏主体可能由另一 producer 出帧；
- callback 完成后仍有 RenderThread、GPU、BufferQueue 和显示阶段。

`doFrame` 适合观察主线程帧调度，呈现结果应看 FrameTimeline 或显示侧时间戳。

#### 6.2 FrameData 提供多个候选 timeline

API 33 及以上的 `Choreographer.VsyncCallback` 接收 `FrameData`。每个 `FrameTimeline` 包含：

- `vsyncId`；
- expected presentation time；
- deadline。

`getPreferredFrameTimeline()` 是平台建议值。自建 SurfaceControl transaction（窗口状态事务）可以选另一个可满足的 timeline，再通过 API 35 的 `setFrameTimeline()` 提交。选择更晚 timeline 会改变目标呈现时机，渲染工作量本身还是那么多。

#### 6.3 Frame pacing 控制的是 cadence 和队列深度

Frame pacing 的目标包括：

- 让内容帧在正确的显示机会呈现；
- 避免短帧和长帧造成不均匀 cadence；
- 限制 in-flight frame，减少 queue stuffing（队列内等待的帧持续增加）；
- 在允许的显示配置中表达合适帧率。

“每次收到 VSync 就立即渲染”只覆盖起帧节奏。若 producer 总是尽快提交，BufferQueue 可能积压，输入延迟仍会升高。

#### 6.4 Swappy 适合游戏与自建渲染循环

AGDK（Android Game Development Kit）中的 Frame Pacing Library 又称 Swappy，支持 OpenGL ES 和 Vulkan 游戏。它结合：

- Choreographer 时序；
- presentation timestamp（期望显示时间戳）；
- EGL/Vulkan 同步对象；
- swap interval（每帧保持的时间）与 CPU、GPU 各阶段的并行方式；
- 多刷新率设备的 frame-rate hint。

Swappy 可以主动等待以限制队列深度。我们在 trace 中看到 swap 或 fence wait 时，要先判断它是合理的 pacing、GPU 依赖还是被动背压，三种情况的含义不同。

#### 6.5 Buffer stuffing 的吞吐与延迟

producer 连续提交速度高于显示消费速度时，多个缓冲区可能在队列中等待。表现可能是：

- FPS 看起来稳定；
- 帧总是比 expected timeline 晚一个或多个周期；
- input-to-present 延迟增加；
- producer 最终卡在 dequeue、swap 或 present；
- FrameTimeline 标记 `Buffer Stuffing`。

Choreographer/HWUI 还包含 buffer stuffing recovery（积压恢复机制）。我们看到 recovery trace 时，应同时检查队列深度、主动延迟和后续积压是否回落。

<!-- gracker-diagram: ch02-02-hint-pacing-queue -->
![表达帧率需求与控制生产节奏是两件工作](../../assets/diagrams/ch02/ch02-02-hint-pacing-queue.png)

图：帧率 hint 进入系统的选模与节奏决策；应用循环仍需安排生产时机、时间戳和显式同步，并控制在途帧。连续尽快提交可能维持平均 FPS，却在队列里增加等待与输入延迟。

#### 6.6 Producer throttling 与队列节拍

API 37 增加 `Surface.setProducerThrottlingEnabled(boolean)`，用于控制 Vulkan/EGL Producer 的 CPU throttling（主动阻塞生产线程以限制提交速度）。默认机制会在 Consumer 仍处理前一缓冲区时给 Producer 施加背压。

这个 API 管的是队列节拍。官方建议 Vulkan Producer 做好显式同步并关闭默认 throttling，不要依赖 `vkQueuePresentKHR()` 阻塞 CPU 来同步生产者和消费者。没有空闲缓冲区时，dequeue 仍可能阻塞。异步模式下 throttling 始终启用，开关无效；原生窗口无效时，调用会抛出 `IllegalArgumentException`。

### 7. Janky、late、dropped 与 missed

这些词在口语中经常混用，诊断时我们还是要回到工具字段。

#### 7.1 FrameTimeline 的两类帧

Perfetto 的 FrameTimeline 数据源要求 Android 12 / API 31 及以上。[官方文档](https://perfetto.dev/docs/data-sources/frametimeline)目前明确注明尚不支持 `SurfaceView`；分析独立 `SurfaceView`、视频或游戏输出时，我们要以它自己的 Layer、buffer 时间戳、fence、HWC 与 present 为准。

FrameTimeline 同时描述：

- **SurfaceFrame**：某个 Layer/Surface 的应用帧；
- **DisplayFrame**：SurfaceFlinger 把多个 SurfaceFrame 组合成的一次显示帧。

两者 token 不同：

- `surface_frame_token` 关联应用 producer；
- `display_frame_token` 关联系统显示帧。

一个 DisplayFrame 可以包含多个进程、多个 Layer 的 SurfaceFrame，两种 token 也就没法合成一个“端到端帧号”。

#### 7.2 Expected 与 Actual

Expected timeline 是调度器给该帧的预期时间窗口。沿 flow（连接应用帧和显示帧的跨轨道连线）查看 actual 时，先看终点：普通应用缓冲帧通常取入队时间与 acquire fence 信号时间中的较晚者，DisplayFrame 还涉及系统合成和送显。应用按时完成，显示帧仍可能迟到。

有些时间戳要按特殊情况解释。[`SurfaceFrame::setAcquireFenceTime()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp#481) 收到 `SIGNAL_TIME_PENDING` 时用入队时间作终点，这时终点记录的是入队时刻，GPU 是否完成还要另找依据。`traceActuals()` 对丢弃帧记录丢弃时间；实际起点缺失时可能借用预测起点，预测过期时甚至会从终点倒推一个起点。遇到这些情况，我们先查 `prediction_type`、`present_type` 和 fence，再解释 `dur`。

#### 7.3 当前 Perfetto 文档中的颜色

Perfetto 文档对帧颜色的说明如下。

| 颜色 | 常见含义 |
| --- | --- |
| 绿色 | 没有检测到 jank |
| 红色 | 当前进程被归因为 jank 来源 |
| 黄色 | 应用帧异常，但原因归到 SurfaceFlinger |
| 蓝色 | 丢帧（dropped frame） |
| 浅绿色 | 高延迟状态（high-latency state），节拍可能稳定但整体呈现偏晚 |

颜色只作提示。我们判断一帧为什么标红时，还要看 `jank_type`（卡顿类型，即异常原因分类）、`present_type`（呈现结果类型）、`on_time_finish`（是否按期完成）、Layer 名称，以及 flow 指向哪个 DisplayFrame。

#### 7.4 Janky 的判定条件

帧 deadline 由当前调度和 timeline 决定。所以判断 janky 时，我们以该帧的 deadline 为准；下面任何一种情况都可能产生不同的分类：

- 应用完成晚，错过自己的 deadline；
- 应用按时，SurfaceFlinger CPU 或 GPU 合成晚；
- DisplayHAL 没按目标 VSync 呈现；
- prediction error（系统预测的呈现时机与实际条件不符）；
- buffer stuffing 导致稳定但高延迟；
- 一帧被更新的帧替代；
- UI 状态没有及时同步到 RenderThread。

在高刷或 ARR 场景里，目标间隔可能变化，不同阶段还会并行处理不同帧。拿固定的 16.67 ms 或 8.33 ms 去比任意 slice，会把判断带偏。

#### 7.5 Missed 与 dropped 的指代对象

“错过目标帧（missed frame）”可以表示错过目标 deadline，也可以泛指显示端没有更新新内容。“丢帧（dropped frame）”在 FrameTimeline 有具体分类：SurfaceFlinger 可能选择更新的帧，应用侧也可能没有及时把 UI 状态推给 RenderThread。

分析记录里，我们用下面这些具体信息来描述 missed：

- 哪一个 SurfaceFrame；
- 它的 expected 与 actual 是什么；
- 是否关联到 DisplayFrame；
- `present_type` 与 `jank_type` 是什么；
- 旧帧被重复、目标帧晚呈现，还是该帧没有进入最终显示。

### 8. 测量工具各自的覆盖范围

#### 8.1 FrameMetrics

`FrameMetrics` 从 API 24 起提供窗口帧分段指标。常用字段包括：

| 字段 | 语义 |
| --- | --- |
| `TOTAL_DURATION` | 帧从开始到渲染完成并提交给显示子系统的总时长 |
| `DEADLINE` | 系统分配给应用生产该帧的时间，API 31+ |
| `GPU_DURATION` | 该应用帧在 GPU 上完成所用的时长（纳秒），API 31+ |
| `LAYOUT_MEASURE_DURATION` | 失效 View 层级的 measure/layout 时间 |
| `DRAW_DURATION` | draw callback 阶段 |
| `SYNC_DURATION` | DisplayList 与 RenderThread 同步时间 |
| `COMMAND_ISSUE_DURATION` | 向 GPU 发出绘制命令的时间 |
| `SWAP_BUFFERS_DURATION` | 向显示子系统提交 framebuffer 的时间 |
| `INTENDED_VSYNC_TIMESTAMP` / `VSYNC_TIMESTAMP` | 预期起点与本帧回调、动画和绘制实际采用的 VSync 时间戳，API 26+ |

API 31 及以上，我们先确认 `TOTAL_DURATION` 与 `DEADLINE` 都可用，再用 `TOTAL_DURATION < DEADLINE` 判断应用是否满足其生产 deadline。`getMetric()` 对不可用的指标返回 `-1`，这些值应先剔除；`FIRST_DRAW_FRAME` 标识的首绘帧通常也应单列，和稳定动画的 jank 比率分开算。

`TOTAL_DURATION` 统计到提交给显示子系统为止，屏幕 present 时间在它之外。各阶段还可能并行，所以它和所有 duration 字段之和也未必相等。`GPU_DURATION` 按 `GPU_COMPLETED - COMMAND_SUBMISSION_COMPLETED` 计算，是两个内部时间戳的差值，表示的是时长。GPU 完成时刻要另找。[源码：FrameMetrics.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/FrameMetrics.java) 定义了这些端点及不可用值的返回规则。

`Window.OnFrameMetricsAvailableListener` 会复用传入的 `FrameMetrics`。要异步统计，先在回调内用 `new FrameMetrics(frameMetrics)` 复制，再把副本交给其他线程。处理不及时可能丢通知，`dropCountSinceLastInvocation` 统计的是丢失的通知数，和屏幕掉帧数是两回事。

#### 8.2 JankStats

JankStats 为不同 API 级别封装 frame timing（帧耗时数据）并附加 UI 状态。默认 heuristic multiplier（启发式倍数）为 2，这是库自己的报告阈值，和系统 FrameTimeline 的 jank 定义是两回事。

用于线上监控时，我们应记录：

- JankStats/metrics library 版本；
- 设备 API、刷新率和窗口状态；
- `frameDurationUiNanos` 等实际字段；
- 页面、交互和业务状态；
- 采样、聚合与上报规则。

JankStats、FrameMetrics 和 FrameTimeline 的“jank count”覆盖面与判定方式不同，三者分别记录、分别比较。

#### 8.3 `dumpsys gfxinfo`

`adb shell dumpsys gfxinfo <package>` 适合快速查看 View/HWUI 窗口的帧统计和分位数。自建 Surface、视频、Camera、游戏或外部 compositor 路径并不都在它的覆盖范围之内。

分位数能显示慢帧落在分布中的位置，通常比平均值更有用，但仍要结合场景持续时间和样本量。可感知的 jank 比例因刷新率、交互类型和长帧聚集方式而异，“jank 超过 5% 就一定可感知”这类固定阈值用不上。

#### 8.4 Perfetto FrameTimeline

我们先列出目标进程的 actual SurfaceFrame。每行对应一条记录，而进程一次更新可能涉及多个图层，所以行数和显示帧数要分开看：

```sql
SELECT
  a.upid,
  a.ts,
  a.dur,
  a.surface_frame_token,
  a.display_frame_token,
  a.prediction_type,
  a.jank_type,
  a.present_type,
  a.on_time_finish,
  a.layer_name
FROM actual_frame_timeline_slice AS a
JOIN process AS p USING (upid)
WHERE p.name = 'com.example.app'
ORDER BY a.ts;
```

用 Perfetto 的 [wattson_jank_cuj.pb](https://storage.googleapis.com/perfetto/test_data/wattson_jank_cuj.pb-dc1a17d76931b24cf4e07a2f13f6072145e783215321457d31c7e74474b51d1a) 试一下。把包名换成 `com.android.systemui`，查看 `surface_frame_token = 289884` 的两行：一行是 `TX - StatusBar#1206`，另一行是 `TX - NotificationShade#1284`，两行的 `display_frame_token` 都是 `289905`。两个图层参与了同一显示帧，按行计数就会多算一帧。

所以，统计单个 Surface 的更新时，先按 `upid` 和 `layer_name` 限定范围，再用帧 token 对照 actual 和 expected。想知道这次更新何时显示，就选中应用的 actual slice，沿 flow 找到对应的 SurfaceFlinger DisplayFrame。分析 SurfaceView 或独立视频输出时，要另查对应的 Layer、buffer 时间戳和 fence，光看宿主窗口的记录还不够。表结构可能随 Perfetto 版本变化，执行前先查当前 trace processor 的表与字段定义。

### 9. 一套可重复的诊断顺序

排查帧率问题时，我们按下面的顺序逐步缩小范围。

#### 第一步：记录测试条件

至少记录：

- 设备、系统 build、分辨率和 display mode；
- 当前显示配置的 physical refresh、系统选定的 render rate，以及该配置是否支持 ARR；
- App 目标 FPS 与调用的帧率 API；
- Surface 类型和 Layer 名称；
- 电量模式、Game Mode、温度、亮度和充电状态；
- 测试动作、持续时间和 trace config（采集的数据源与缓冲区配置）。

两次 trace 的刷新率和热状态不同时，比较帧预算前先让这两项条件一致。

#### 第二步：锁定目标 SurfaceFrame

在 FrameTimeline 选择异常帧，确认：

- 进程和 Layer 名称；
- surface/display token；
- expected 与 actual；
- `jank_type`、`present_type` 和 `on_time_finish`；
- flow 指向哪个 DisplayFrame。

若主体是 SurfaceView、视频或游戏 Surface，我们应跟踪它自己的 Layer，光看宿主 App Window 会看偏。

#### 第三步：判断应用是否晚

沿同一帧检查：

- `Choreographer#doFrame` 是否晚启动；
- INPUT、ANIMATION、INSETS_ANIMATION、TRAVERSAL、COMMIT；
- RenderThread `DrawFrame`；
- GPU submission 与 completion；
- dequeue/queue 和 producer fence；
- App SurfaceFrame actual end。

主线程短未必意味着应用帧按时，RenderThread slice 长也未必等于 GPU 一直忙。

#### 第四步：判断队列是否积压

检查：

- `dequeueBuffer` 是否等待；
- queue depth 与 release fence；
- `BufferTX - <layerName>`；
- BLAST transaction 与 SurfaceFlinger latch；
- `Buffer Stuffing` 分类与 recovery trace；
- present-to-present 间隔和输入延迟。

稳定 FPS 加上稳定的晚呈现，往往比偶发长帧更像队列延迟问题。

#### 第五步：判断系统显示阶段是否晚

检查：

- SurfaceFlinger actual timeline；
- HWC validate/present；
- CLIENT/DEVICE composition；
- DisplayHAL jank；
- present fence（显示提交完成信号）；
- display mode 或 render rate 是否在该帧附近改变。

若应用 SurfaceFrame 按时、DisplayFrame 迟到，优先查 SurfaceFlinger、HWC 和显示端。两边都晚时，先对齐交帧和锁存时间，再看系统合成是否也超时。

#### 第六步：解释刷新率选择

解释这一步时，我们需要把下面这些记录放在一起：

- 当前 display policy ranges；
- active display mode/group；
- Layer vote 与 desired frame rate；
- touch/idle/power 信号；
- MRR mode switch 或 ARR render-rate 变化；
- 选定的 mode/帧率；
- 切换前后的 expected timeline。

刷新率轨道的变化只是一个入口：是哪一个 Layer 在请求、它和当前 jank 有没有关系，都要靠上面这些记录来回答。

### 10. Game Mode 与 120 Hz 功耗

#### 10.1 Game Mode 是协作接口

Game Mode API 在部分 Android 12 设备上提供，Android 13 及以上设备支持更完整。`PERFORMANCE` 与 `BATTERY` 让游戏针对低延迟/帧率或续航调整自身策略。

它表达的是用户的选择，下面这些都不在它的承诺之内：

- 固定 CPU/GPU 频率；
- 固定 120 Hz；
- OEM（设备厂商）一定采用相同 intervention（厂商侧干预策略）；
- 切到 PERFORMANCE 后 FPS 一定提高。

游戏每次从暂停恢复时都要在 `onResume()` 重新查询 `getGameMode()`。`BATTERY` 只针对游戏，不改变系统省电模式。厂商可能自行启用干预；游戏一旦声明支持某个模式，就要自己实现相应优化，平台会重置此前应用的厂商干预。测试时要记录实际生效的配置，再比较分辨率、画质、目标 FPS 和 pacing。

#### 10.2 高刷新率的功耗构成

从 60 Hz 提升到 120 Hz 可能增加：

- 面板与显示控制器更新次数；
- SurfaceFlinger/HWC 活动；
- 应用 CPU/GPU 出帧频率；
- 内存带宽与 buffer 周转；
- 高性能状态驻留时间。

增长幅度受面板、亮度、内容、合成方式、SoC（System on Chip，系统级芯片）和应用是否提高帧率影响，固定百分比要在目标设备上测过才给得出。

#### 10.3 稳定目标与峰值帧率的取舍

一个游戏若只能在 120 FPS 与 80 FPS 之间持续波动，稳定 90 FPS 或 60 FPS 可能提供更均匀的 cadence、更低的队列压力和更好的持续性能。我们判断目标值时同时看：

- CPU/GPU frame-time 分布；
- 1% low（最慢 1% 帧对应的帧率水平）与长帧簇；
- 温升后的稳态性能；
- input-to-present；
- 功耗和表面温度；
- 设备支持的 render rates。

Swappy 或引擎 pacing 应根据这些数据选择 swap interval，并保持稳定，不必逐帧追随瞬时耗时。

### 11. Kernel 与 vendor 显示层

SurfaceFlinger 通过 Composer HAL 把显示配置请求或预期送显时间交给设备实现。再往下可能涉及厂商显示驱动、面板 TE、DRM/KMS、VBlank、时钟和电源管理。DRM/KMS（Direct Rendering Manager / Kernel Mode Setting）是 Linux 内核的显示设备与模式设置框架。VBlank 指相邻两帧有效扫描之间的垂直消隐期。

在 `android17-6.18-2026-06_r6` 中，`drivers/gpu/drm/drm_vblank.c`（垂直消隐期相关实现）与 `include/drm/drm_vblank.h` 提供通用 DRM VBlank 计数、事件和时间戳机制。这几份源码能说明的范围有限：

- Android 设备的 DRM 驱动路径因厂商而异；
- common kernel 里的 vendor 面板与显示控制器实现并不齐全；
- framework 的 render-rate 选择要从 framework 源码里读，通用 vblank 源码回答不了这个问题；
- 面板的最低刷新率、TE 与无缝切换能力要查设备配置和 vendor trace。

当问题已经定位到 HWC 之后，我们可继续收集：

- Composer HAL 调用与返回；
- display mode/refresh callbacks；
- vendor display tracepoints（显示驱动跟踪事件点，用于记录内核或驱动中的显示事件）；
- DRM VBlank/page-flip 事件（设备支持时）。page-flip 表示显示控制器切换到另一扫描缓冲区。
- present fence；
- 面板或外接显示器的硬件测量。

### 12. 版本演进到 Android 17

下表按版本顺序列出帧率与刷新率相关能力的演进。

| 版本 | 帧率与刷新率边界 |
| --- | --- |
| Android 4.1 / API 16 | Java `Choreographer` 建立应用 VSync 帧调度基线 |
| Android 11 / API 30 | 平台正式支持 MRR、Composer HAL 2.4、config group；`Surface.setFrameRate(float, int)` 公开 |
| Android 12 / API 31 | 三参数 `Surface.setFrameRate()`；FrameTimeline 可用于 Perfetto；FrameMetrics 增加 `DEADLINE`、`GPU_DURATION` |
| Android 13 / API 33 | `Choreographer.FrameData` / `FrameTimeline` 公开多个候选 timeline |
| Android 15 / API 35 | ARR 平台能力；View/Window 帧率提示；公开 `SurfaceControl.Transaction.setFrameTimeline()` |
| Android 16 / API 36 | `Display.hasArrSupport()`、`getSuggestedFrameRate()`；ViewGroup 帧率请求传播 API |
| Android 17 / API 37 | `Display.getFrameRateVelocityMapping()`；`Surface` producer throttling 控制；RefreshRateSelector 现行九类 vote 与 ARR/MRR 分支按 `android-17.0.0_r1` 解读 |

当前源码能证明 Android 17 的实现状态；至于某段逻辑是否从 Android 17 才有，我们还要同时检查 API level、旧 tag（版本标签）或官方版本说明。

### 13. Android 17 源码索引

本篇引用的源码文件按应用 API、SurfaceFlinger 调度和 ARR/kernel 分组列在下面。

#### 应用 API 与帧时序

- `frameworks/base/core/java/android/view/Choreographer.java`
- `frameworks/base/core/java/android/view/DisplayEventReceiver.java`
- `frameworks/base/core/java/android/view/Display.java`
- `frameworks/base/core/java/android/view/View.java`
- `frameworks/base/core/java/android/view/ViewGroup.java`
- `frameworks/base/core/java/android/view/Window.java`
- `frameworks/base/core/java/android/view/Surface.java`
- `frameworks/base/core/java/android/view/SurfaceControl.java`
- `frameworks/base/core/java/android/view/FrameMetrics.java`

#### SurfaceFlinger 调度

- `frameworks/native/services/surfaceflinger/Scheduler/LayerHistory.cpp`
- `frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.h`
- `frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp`
- `frameworks/native/services/surfaceflinger/Scheduler/Scheduler.cpp`
- `frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp`
- `frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp`

#### ARR 与 kernel 相关源码

- `hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayConfiguration.aidl`
- `hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/VrrConfig.aidl`
- `drivers/gpu/drm/drm_vblank.c`
- `include/drm/drm_vblank.h`

### 帧率协作小结

帧率评估需要检查 producer、SurfaceFlinger 和显示设备能否以一致的目标节拍协作：

1. FPS 是吞吐量，present interval 描述视觉节拍，input-to-present 描述交互延迟；
2. `doFrame`、RenderThread、SurfaceFrame 和 DisplayFrame 各有不同的 frame-time 量法；
3. MRR 在 display mode 之间切换，ARR 在支持的配置内按离散 VSync 步进改变刷新节拍，LTPO 只是可能提供这些能力的面板技术；
4. LayerHistory 汇总 Layer vote，RefreshRateSelector 再在 policy 允许的候选中评分；
5. Surface、View、Window 和 SurfaceControl API 都是提示或目标表达，应用自身的 pacing 仍要自己做；
6. Jank 结论应来自目标 SurfaceFrame、DisplayFrame、token、deadline、fence 和 present 记录；
7. 平均 FPS、单条 `doFrame`、单次刷新率切换都不足以独立解释卡顿。

排查时我们先锁定目标 Surface 和 FrameTimeline，再判断应用、队列、SurfaceFlinger 与显示端谁先错过时序。刷新率变化需要放回 Layer vote、display policy 与选模结果中解释。

### 常见误区

帧率分析里常见的误判，以及更可靠的检查方式，见下表。

| 误判 | 更可靠的检查 |
| --- | --- |
| 相邻 `doFrame` 间隔 33 ms，所以屏幕掉了一帧 | 查看目标 SurfaceFrame 与 DisplayFrame；静态窗口本就可能没有回调 |
| 120 Hz 下每个线程都必须在 8.33 ms 内结束 | 查目标帧的 deadline 和跨线程依赖，区分各阶段的并行工作与串行等待 |
| 60 FPS 在 120 Hz 一定浪费一半 GPU | 应用只需生产 60 帧；显示重复不要求 GPU 重画同一帧 |
| 高刷新率一定更流畅 | 检查应用是否按时、cadence、输入延迟和队列深度 |
| LTPO 等于 Android ARR | 查询 `hasArrSupport()`、HWC 配置和 trace |
| 1–120 Hz LTPO 可以取任意连续值 | 查看设备报告的离散能力和限制条件 |
| `surface.setFrameRate(120f, Surface.FRAME_RATE_COMPATIBILITY_DEFAULT)` 会把屏幕锁到 120 Hz | 这是一项图层投票，结果还受 policy、其他图层和设备能力影响 |
| `Display.getRefreshRate()` 不等于请求值，所以发生 override | 可能是正常选模、policy、其他 Layer 或 ARR；需要系统侧证据 |
| Game Mode PERFORMANCE 会锁高频 | Game Mode 表达用户选择，游戏和 OEM intervention（厂商按模式施加的帧率、分辨率等调整）共同决定策略 |
| FrameMetrics `TOTAL_DURATION` 是触摸到屏幕延迟 | 它只计算到提交给显示子系统为止，不包含完整输入与面板边界 |
| `DrawFrame` 很长就说明 GPU 慢 | 区分 CPU 工作、dequeue/fence wait、GPU completion |
| 平均 FPS 达标就没有卡顿 | 同时看分位数、长帧簇、present interval 和 high-latency state |

## 自适应刷新率的输入与约束

即使刷新率固定，应用按时交帧之后，合成和送显也可能迟到。分析自适应刷新时，我们还得先弄清楚：这一帧原本应该什么时候显示？

习惯固定刷新率之后，容易把帧预算当成常数：60 Hz 永远是 16.67 ms，120 Hz 永远是 8.33 ms。支持 ARR 的设备会按内容更新节奏改变显示间隔。滚动时可以提高刷新率，页面静止后可以降低刷新率。这时再拿固定的 16.67 ms 阈值检查每一帧，会把正常降频误判成卡顿，也可能漏掉高刷场景中的超时。

所以在 ARR 配置里，我们要把这几个量分开看：

- **内容帧率**：视频源或应用内容的更新节奏，例如视频 24 FPS、UI 60 FPS、游戏 120 FPS。
- **渲染帧率（render rate）**：调度器选出的目标节拍。多个图层可以共用这个节拍，各自的产帧速度却不同。
- **显示刷新率**：面板更新屏幕图像的节奏。
- **VSync/TE 信号频率**：系统和面板用来对齐时序的硬件节拍。TE 通常由面板提供；在 ARR 配置里，它的频率可以高于实际显示刷新率。

应用能表达的只有内容需求和偏好。最终刷新率还要同时满足用户设置、低电量模式、温度策略、其他可见 Layer、显示硬件能力和厂商策略——任何 `setFrameRate` 或 View 投票都只是一种输入，屏幕最终跑在哪个 Hz 由系统决定。

### 1. 多刷新率与 ARR 是两套机制

两者都能让刷新率随内容变化，差别在于 MRR 要切换整个显示模式，ARR 只在同一个配置内改变呈现间隔。我们先按版本顺序看清这两条路径，再去看控制链。

#### 1.1 Android 11—14：在多个固定模式之间选择

Android 11 / API 30 公开 `Surface.setFrameRate()` 后，应用可以声明 Surface 的内容帧率。MRR 设备通常提供若干固定显示模式，例如 60 Hz 和 120 Hz。系统需要改变 active mode（当前生效的显示模式）才能改变物理刷新节奏；部分切换可以无缝完成，另一些切换可能出现短暂黑屏或时序抖动。Android 12 / API 31 的三参数 `Surface.setFrameRate()` 允许应用说明是否接受非无缝切换，这仍属于 mode switching（显示模式切换）：候选对象是若干固定模式。

#### 1.2 Android 15 起：同一显示配置内改变刷新间隔

Android 15 引入 ARR 平台能力。面向应用的官方指南把可用范围写为 Android 15 QPR1（Quarterly Platform Release 1，季度平台更新 1）及以上，并要求设备实现对应的 Composer HAL 接口。系统版本满足条件仍不够，我们还要在 API 36 及以上调用 `Display.hasArrSupport()` 检查当前 Display。

ARR 配置中，显示 VSync/TE 信号频率与实际刷新率可以解耦。相邻两次呈现可以间隔整数个 TE 周期。间隔固定时，呈现频率就是 TE 频率的整数分频；间隔一旦变化，一段时间内的平均帧率就只是统计结果，面板在哪几个档位之间切换，要按各次呈现间隔来判断。

以官方示例为例：

- `vsyncPeriod = 4.16 ms`，对应 240 Hz TE；
- `minFrameIntervalNs = 8.33 ms`，表示两次有效刷新至少间隔 8.33 ms，因此最高刷新率是 120 Hz；
- 之后可以在满足最小间隔的 TE 时机展示新帧，例如 120 Hz、80 Hz、60 Hz 等离散档位。

`DisplayConfiguration.vrrConfig != null` 表示该显示配置支持 ARR；`vrrConfig == null` 表示普通非 ARR 配置。这项检查针对的是具体配置，一块屏上某个配置查到的结果，换到其他配置还要各自再查。Composer3 用 `getDisplayConfigurations()` 查询配置，旧的 `getDisplayConfigs()` 和 `getDisplayAttribute()` 已弃用，保留用于兼容。

LTPO 面板常用于实现宽范围刷新率，不过 Android 公共 API 并没有要求应用先判断面板材料；应用关注的是 `hasArrSupport()`、系统支持的 render rate 和自身内容节奏。

### 2. 控制链

我们把系统路径拆成“约束候选范围”和“按内容选择”两段，读源码会容易很多。

#### 2.1 DisplayModeDirector 先计算允许范围

`DisplayModeDirector` 是系统侧的显示模式策略组件。它的 `getDesiredDisplayModeSpecs(int)` 从 `VotesStorage` 读取全局投票和指定 Display 的投票，再由 `VoteSummary` 合并约束。输入包括：

- 用户设置的最低、峰值和默认刷新率；
- 低电量、亮度、温度与系统策略；
- 应用请求的尺寸、物理刷新率范围和 render frame-rate 范围；
- 是否允许同组或跨组 mode switching；
- 设备支持的 mode、ARR 能力和 work duration（调度工作时长）配置。

结果是 `DesiredDisplayModeSpecs`：其中包含基准模式 base mode（基准显示模式）、primary 与 app-request 两组 physical/render rate 范围、`allowGroupSwitching` 等信息。`DisplayManagerService.DesiredDisplayModeSpecsObserver` 把结果写入 `LogicalDisplay`，`LocalDisplayAdapter` 再转换为 `SurfaceControl.DesiredDisplayModeSpecs` 交给 SurfaceFlinger。

这一段决定“哪些模式和帧率仍可被选择”；逐帧估算当前内容需要多少 Hz 是下一段的事。

<!-- gracker-diagram: ch02-02-policy-content-selection -->
![允许范围与内容需求在选择器汇合](../../assets/diagrams/ch02/ch02-02-policy-content-selection.png)

图：DisplayModeDirector 合并显示策略并下发允许范围；LayerHistory 汇总可见内容的有效投票。RefreshRateSelector 在候选范围内结合投票与全局信号选择 FrameRateMode，结果再影响应用节奏和按需发生的物理模式切换。

#### 2.2 SurfaceFlinger Scheduler 再按可见内容选择

SurfaceFlinger 完成 transaction flush（处理已提交的窗口状态事务）和 buffer latch（锁存本轮使用的 buffer）后，会在 `SurfaceFlinger.cpp` 的 `Refresh Rate Selection` trace 区间调用：

```cpp
mScheduler->chooseRefreshRateForContent(
        &mLayerHierarchyBuilder.getHierarchy(),
        updateAttachedChoreographer);
```

这段代码说明选择发生在 Layer 状态更新之后。`Scheduler::chooseRefreshRateForContent()` 先让 `LayerHistory` 汇总可见内容，再把内容帧率需求应用到刷新率策略。产生显示模式请求后，SurfaceFlinger 仍会调用 `RefreshRateSelector::isModeAllowed()` 检查候选是否符合 DisplayManager 下发的范围。

当调用参数允许更新应用节奏时，`chooseRefreshRateForContent()` 还会把已选的 pacesetter fps（主导显示设备的帧率）交给 `updateAttachedChoreographers()`。该函数遍历 layer hierarchy（图层层级），依据 `FIXED_SOURCE`、`DEFAULT` 等 vote 计算显示节奏与应用回调节奏之间的整数 divisor（分频系数），再更新对应的 `EventThreadConnection.frameRate`。所以 trace 中 `VSYNC-app` 间隔的变化，既可能来自应用请求，也可能是显示选择结果反馈给 attached Choreographer；只观察物理 Display mode 会漏掉这一层。

我们分析“为什么没有升到 120 Hz”时，至少要同时检查：

1. Layer 有没有给出帧率偏好，更新节奏又是多少；
2. 用户峰值刷新率、低电量和温度策略是否收窄范围；
3. 当前显示配置是 MRR 还是 ARR；
4. 其他可见 Layer 是否给出更高或不兼容的请求；
5. Scheduler 最终选择的 render rate 和 mode。

#### 2.3 Composer HAL 把 ARR cadence 交给显示硬件

这里的 cadence 指连续帧的展示节奏。ARR 设备需要 Composer3 v3 或更高版本的接口。涉及的关键字段和调用如下：

- `DisplayConfiguration.vsyncPeriod`：ARR 配置中表示 TE 信号周期；
- `VrrConfig.minFrameIntervalNs`：两次展示之间的最小间隔，也就是该配置的最高刷新率上限；
- `DisplayCommand.frameIntervalNs`：提示后续帧的 cadence；
- `IComposerClient.notifyExpectedPresent()`：在下一帧偏离既有 cadence，或空闲时间超过 HAL 声明的 timeout（超时时间）时，提前通知期望展示时间与后续间隔。

SurfaceFlinger 的 `onExpectedPresentTimePosted()` 会读取当前 mode 的 `VrrConfig.notifyExpectedPresentConfig`。`notifyExpectedPresentIfRequired()` 判断下一帧是否仍在原 cadence 内、是否超时；需要通知时，再经 `HWComposer::notifyExpectedPresent()` 进入 Composer HAL。

按 `VrrConfig.aidl` 的约定，`notifyExpectedPresentConfig == null` 表示无需这项提示，`timeoutNs == 0` 则要求每帧提示。`headsUpNs` 给出提示至少要领先预期送显时刻多久，不会增加应用的帧预算。读 `isExpectedPresentWithinTimeout()` 时还要注意：没有 timeout 只会排除超时触发，是否偏离原有节拍另有判断。排查实际调用要对照 HAL 记录。

这套接口允许面板在不切换 mode 的情况下准备下一次刷新。它的作用也只到这里：晚提交、错误时间戳、BufferQueue 堆积或 acquire fence 过晚，仍要在应用和队列那一侧解决。

#### 2.4 VsyncModulator 与工作预算

刷新率变化时，trace 里还可能看到 `VsyncModulator` 在以下配置间切换：

- `Early`：刷新率正在变化、有提前唤醒请求或近期 transaction；
- `EarlyGpu`：近期使用 GPU composition（GPU 合成）；
- `Late`：常规状态。

这些配置调整应用与 SurfaceFlinger 的 work duration/offset（工作时长与相对 VSync 的偏移），让事务、GPU 合成或 mode transition（显示模式切换）获得合适的执行时间。刷新率由 Display policy（显示策略）、`LayerHistory` 和 `RefreshRateSelector` 决定，`VsyncModulator` 只改变调度预算。所以我们看到 `Vsync-Early` 或 `Vsync-EarlyGpu` counter（计数轨道）时，读到的是工作预算的切换。

### 3. 普通 UI：优先使用 View 和 Compose

多数 View 应用无需改代码也能从 ARR 获益。系统会收集本帧发生重绘的 View 投票，合并后把偏好传到下层 Layer。常规策略倾向于采用最高的有效投票，但实现细节可能随平台版本调整。

#### 3.1 View 的类别投票

常用的类别是：

- `REQUESTED_FRAME_RATE_CATEGORY_DEFAULT`：清除显式请求，恢复框架默认判断；
- `REQUESTED_FRAME_RATE_CATEGORY_NO_PREFERENCE`：该 View 明确不影响本帧帧率选择；
- `REQUESTED_FRAME_RATE_CATEGORY_NORMAL`：适合普通动画，通常接近 60 Hz；
- `REQUESTED_FRAME_RATE_CATEGORY_HIGH`：适合对平滑度要求较高的动画，会增加功耗。

下面的代码让普通动画保持 `Normal`，只在快速运动阶段投 `High`，结束后恢复默认：

```java
private void updateFrameRateVote(View animatedView, boolean fastMotion) {
    animatedView.setRequestedFrameRate(
            fastMotion
                    ? View.REQUESTED_FRAME_RATE_CATEGORY_HIGH
                    : View.REQUESTED_FRAME_RATE_CATEGORY_NORMAL);
}

private void clearFrameRateVote(View animatedView) {
    animatedView.setRequestedFrameRate(
            View.REQUESTED_FRAME_RATE_CATEGORY_DEFAULT);
}
```

`setRequestedFrameRate()` 也接受 30、60、120 等正数。数值表示内容偏好，不要求它正好等于设备的物理刷新率。

多个数值投票互为整数倍时，`ViewRootImpl` 选择能覆盖其他投票的较高值；整除不了时，源码会设置 conflict（冲突）标记，停止直接提交该数值，并按最大请求是否高于 60 fps 回退到 `HIGH` 或 `NORMAL` 类别。因此，我们在 trace 中看到类别投票时，可能是业务直接调用了类别 API，也可能是数值冲突后的回退结果。官方文档明确说明这套合并策略可能调整，业务代码里只把它当成大致的倾向。

还有两点行为要记住：

- View 只有在需要重绘时才参与当前帧投票；
- 在 `ViewGroup` 上设置请求时，偏好留在 ViewGroup 这一层，传给子 View 要靠 Android 16 / API 36 的 `ViewGroup.propagateRequestedFrameRate()`。

[`View.REQUESTED_FRAME_RATE_CATEGORY_LOW`](https://developer.android.com/reference/android/view/View#REQUESTED_FRAME_RATE_CATEGORY_LOW) 从 API 35 起也是公开常量。ARR 开发指南主要介绍上面四种类别。`LOW` 表达的是偏低的类别倾向，具体落在哪个刷新率，还要看系统怎样合并其他投票。

#### 3.2 滚动组件的速度输入

启用 touch boost 的窗口收到按下事件时，系统通常会提高 render rate。手指抬起后，较高的帧率还可能维持一小段时间。进入 fling（惯性滚动）后，刷新率可以随滚动速度降低。`ScrollView`、`ListView`、`GridView` 已接入这类策略。AndroidX 侧至少需要：

- `androidx.recyclerview:recyclerview:1.4.0`；
- `androidx.core:core:1.15.0`，用于 `NestedScrollView` 等组件。

自定义滚动组件从 API 35 起可以用 `View.setFrameContentVelocity(float)` 上报速度的绝对值，单位是像素每秒。手指还在屏幕上时，默认的 touch boost 仍会起作用；抬手后才随惯性滚动速度调整。速度在每次重绘后重置，平滑滚动或 fling 期间要逐帧更新。

下面的片段展示自定义 View 在每帧把当前速度交给框架：

```java
private void reportFlingVelocity(View scrollingView, float velocityPxPerSecond) {
    scrollingView.setFrameContentVelocity(Math.abs(velocityPxPerSecond));
}
```

框架利用速度判断 fling 处于快速还是减速阶段。非滚动 View 的位移和尺寸动画已有独立策略，对它们调用这个 API 并不会额外产生预期效果。

#### 3.3 Compose 入口

Compose 1.9 提供 `Modifier.preferredFrameRate(...)`，可以传具体帧率或 `FrameRateCategory`。它表达的是 Composable（Compose UI 节点）的偏好，最终仍由窗口、其他内容与显示策略共同决定。无需为“启用 ARR”而把整个界面固定在 High；默认策略不足时，我们再对有明确体验问题的局部动画增加请求。

#### 3.4 Window 级开关

Android 15 / API 35 提供两个 Window 级控制：

- `setFrameRateBoostOnTouchEnabled(boolean)`：控制触摸时是否升频，默认启用；
- `setFrameRatePowerSavingsBalanced(boolean)`：控制该 Window 是否允许 ARR 的功耗平衡策略，默认启用。

官方指南不建议关闭 touch boost，这可能明显影响触摸体验。关闭功耗平衡也可能增加高刷新率驻留时间和功耗。只有在问题严重影响用户体验时才考虑关闭窗口的 ARR 策略，先用目标设备的 trace 和功耗数据确认影响。

### 4. Surface：给独立 Layer 声明内容节奏

视频、游戏引擎、自建 EGL/Vulkan Surface 或独立 `SurfaceView` 更常直接使用 `Surface.setFrameRate()`。兼容性参数应按内容类型选择：

| 内容 | compatibility | 含义 |
|---|---|---|
| 视频 | `FRAME_RATE_COMPATIBILITY_FIXED_SOURCE` | 内容帧率固定，系统应优先选择便于形成整数倍 cadence 的显示刷新率 |
| 游戏 | `FRAME_RATE_COMPATIBILITY_DEFAULT` | 游戏可以适应系统最终选择的 render rate |
| UI、动画、滚动、fling | `FRAME_RATE_COMPATIBILITY_AT_LEAST` | API 36 起，请求显示帧率不低于给定值 |

下面的 API 36+ 片段分别为视频请求固定源 24 FPS、为 UI 请求至少 60 FPS。最后一行用于视频停止交帧但画面仍可见的时刻，UI 的请求不受影响：

```java
videoSurface.setFrameRate(
        24f,
        Surface.FRAME_RATE_COMPATIBILITY_FIXED_SOURCE,
        Surface.CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS);

uiSurface.setFrameRate(
        60f,
        Surface.FRAME_RATE_COMPATIBILITY_AT_LEAST,
        Surface.CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS);

// 播放暂停或结束后，视频 Surface 仍可见且不再交帧时执行：
videoSurface.clearFrameRate(); // API 34+
```

`frameRate` 未必与设备公开的物理档位相同。系统可能让 24 FPS 内容运行在 48 Hz、72 Hz、120 Hz 等兼容节奏上，也可能因其他图层或策略维持当前模式。

`setFrameRate()` 只影响 SurfaceFlinger 对显示帧率的选择，Producer 的产帧速度仍由自己控制。它可能间接改变 Choreographer 回调时间和 buffer 释放间隔，frame pacing 还是引擎自己的事：`eglSwapBuffers()`、`vkQueuePresentKHR()` 或播放器提交时间戳都要由引擎安排，否则高频生产会让 queue 填满，增加输入延迟。

Android 17 / API 37 的 `Surface.setProducerThrottlingEnabled()` 调整 EGL/Vulkan Producer 在 queue 阶段承受的 CPU backpressure（下游忙时对上游形成的反压），属于队列节拍控制，和刷新率投票是两件事。该 API 的细节见 2.11；排查 ARR 时我们应分别检查 `setFrameRate()` 的投票和 producer 限速。

### 5. Display 与 Choreographer 能查到什么

应用这一侧能查到的信息来自 Display 和 `Choreographer.FrameData`：前者暴露 ARR 能力、建议帧率和支持的渲染帧率，后者暴露本帧的候选时间线。我们分别看。

#### 5.1 Display 能力查询

API 36 及以上可以先判断 ARR 能力，再读取系统对 Normal/High 类别的建议值。这里的 `activity` 是承载当前窗口的 Activity。[`Context.getDisplay()`](https://developer.android.com/reference/android/content/Context#getDisplay()) 从 API 30 起可用。在没有关联 Display 的 Context 上调用它会抛出 `UnsupportedOperationException`，检查返回值是否为 `null` 也没用。

```java
Display display = activity.getDisplay();
if (display.hasArrSupport()) {
    float normal = display.getSuggestedFrameRate(
            Display.FRAME_RATE_CATEGORY_NORMAL);
    float high = display.getSuggestedFrameRate(
            Display.FRAME_RATE_CATEGORY_HIGH);
    float[] renderRates = display.getSupportedRefreshRates();
}
```

`getSuggestedFrameRate(int)` 只接受 Display 的 `FRAME_RATE_CATEGORY_NORMAL` 和 `FRAME_RATE_CATEGORY_HIGH`，其他类别会抛出 `IllegalArgumentException`。折叠屏的内外屏和外接显示器可能支持不同的帧率，窗口移到另一块屏幕后要重新查询。

`getSupportedRefreshRates()` 从 API 21 起提供，API 23～35 标为已弃用，API 36 起取消弃用标记，返回支持的渲染帧率。旧版按默认模式的分辨率收集刷新率，可能返回多个值。`DisplayInfo.getDefaultRefreshRates()` 在渲染帧率列表为空时仍按旧办法查询。要查模式，用 API 23 起的 `getSupportedModes()`。返回列表里可能有系统合成的模式，所以它和硬件配置清单是两回事，核对硬件档位时只能拿它作参考。

`DisplayInfo.getRefreshRate()` 先取有效的应用覆盖值，再看 `renderFrameRate`，两者都不可用才取活动模式刷新率；没有可用模式时返回 0。`Display.getRefreshRate()` 反映的是框架当时报告给应用的值，判断整段 ARR 行为仍要看连续的调度和送显记录。

#### 5.2 Choreographer.FrameData 的字段

公开回调是 `Choreographer.VsyncCallback.onVsync(FrameData)`。API 33 起的 `FrameData` 提供：

- `getFrameTimeNanos()`；
- `getFrameTimelines()`；
- `getPreferredFrameTimeline()`。

下面的回调读取当前帧的首选时间线，用它安排动画或渲染工作：

```java
Choreographer.getInstance().postVsyncCallback(frameData -> {
    long frameStartNs = frameData.getFrameTimeNanos();
    Choreographer.FrameTimeline preferred =
            frameData.getPreferredFrameTimeline();
    long expectedPresentNs =
            preferred.getExpectedPresentationTimeNanos();
    long deadlineNs = preferred.getDeadlineNanos();

    // 仅在当前回调中读取这些值，用于本帧的动画和渲染决策。
});
```

`FrameData` 只在回调期间有效，公开字段里也没有 `refreshRate`；内部 `DisplayEventReceiver.VsyncEventData` 的字段同样不要写进应用示例。判断节奏变化时，我们结合连续回调间隔、Display 信息和系统 trace 来看。

### 6. Perfetto：先确认刷新节奏，再判断 jank

分析 ARR trace 时，我们先放下“是否超过 16.67 ms”的固定阈值，按以下顺序观察。

#### 6.1 先记录测试条件

至少记录设备与固件、Display、分辨率、亮度、用户刷新率设置、低电量模式、温度、应用版本、内容类型和目标帧率。游戏还要记录 Game Mode、FPS intervention（系统对游戏帧率的干预）和引擎 pacing 配置。缺少这些条件，跨设备或跨版本的 Hz 对比没有可重复性。

#### 6.2 同一时间窗内的四组记录

1. **应用节拍**：`vsync-app`、`Choreographer#doFrame` 或引擎 frame marker（帧标记）；
2. **内容生产**：RenderThread、EGL/Vulkan present、BufferQueue 和 acquire/release fence；
3. **系统选择**：SurfaceFlinger 的 `Refresh Rate Selection`、active mode、render rate 与相关 counter；
4. **最终显示**：FrameTimeline、SurfaceFlinger DisplayFrame、HWC、present fence 和设备显示驱动事件。

滑动时应用帧间隔变短，fling 减速后逐步变长，同时 FrameTimeline 没有连续 jank，通常符合 ARR 策略。若切换配置时出现黑屏或长间隔，优先核对 MRR 是否发生了非无缝切换。若 Producer 晚交 buffer，先对齐它收到的目标时间、队列等待和实际交帧时间；先后顺序本身只是线索，刷新率变化对这一帧有没有影响，要等这几项对齐之后再判断。

Perfetto 官方文档注明尚不支持 SurfaceView 的 FrameTimeline。标准 HWUI 应用窗口可以优先查看应用的 actual/expected timeline；SurfaceView、视频和游戏还需要核对独立 Layer、buffer timestamp、fence、HWC 与 present。

#### 6.3 用正确的键关联 expected/actual FrameTimeline

以下查询用于检查指定进程的应用 FrameTimeline。它沿用 Perfetto metric（预置分析指标）的关联方式，以 `upid + name` 连接 expected 与 actual；`upid` 是 Perfetto 为进程分配的唯一标识，`name` 是 frame token（帧关联标识）的字符串形式。

```sql
SELECT
  process.name AS process_name,
  actual.upid,
  actual.name AS frame_id,
  actual.layer_name,
  actual.prediction_type,
  ROUND(actual.ts / 1e6, 2) AS actual_start_ms,
  ROUND(actual.dur / 1e6, 2) AS actual_duration_ms,
  ROUND(expected.dur / 1e6, 2) AS expected_duration_ms,
  ROUND((expected.ts + expected.dur) / 1e6, 2) AS expected_end_ms,
  ROUND((actual.ts + actual.dur) / 1e6, 2) AS actual_end_ms,
  actual.present_type,
  actual.on_time_finish,
  actual.jank_type
FROM actual_frame_timeline_slice AS actual
LEFT JOIN expected_frame_timeline_slice AS expected
  ON expected.upid = actual.upid
 AND expected.name = actual.name
 AND expected.dur > 0
JOIN process
  ON process.upid = actual.upid
WHERE process.name = 'your.package.name'
  AND actual.dur > 0
ORDER BY actual.ts;
```

把包名换成 trace 里的进程名，按 `upid` 和 `layer_name` 看同一条输出。`expected_duration_ms` 用来看预算怎么变；判断有没有赶上截止时间，要对齐起点再比较两条时间线的终点。比如应用晚启动，实际耗时即使比预算短，结束时也可能已经迟了。表中毫秒值经过舍入，临界帧要回到纳秒时间戳和 `on_time_finish`、`jank_type`、`present_type`。

查询只保留时长为正的 actual 记录。缺少有效 expected 时，左连接保留 actual，预算和预期终点留空，不拿固定刷新周期补齐。若同一 `upid + name` 对应多条 expected，先查清匹配关系，行数要等匹配关系确认之后再累加。`actual.ts` 是应用时间线的起点，最终上屏还要沿 flow 对照 DisplayFrame、present fence 或显示驱动记录。

`display_frame_token` 是否逐一连续，单凭它判断不了 ARR 是否正常：应用可以按低于 TE 的节奏产帧，Surface 也不必每个 VSync 都提交新 buffer，trace 裁剪还会造成 token gap（标识不连续）。token 的用途是关联同一帧；“漏 VSync”要另找计数依据。

#### 6.4 判断问题属于哪一层

下表把现象和应优先检查的层面对应起来。

| 现象 | 优先检查 |
|---|---|
| View 已投 `High`，仍长期保持较低 render rate | Window 开关、用户峰值、低电量与温度策略、其他图层、设备 ARR 能力 |
| render rate 已提高，应用仍短帧与长帧交替 | 应用 pacing、提交时间戳、BufferQueue 深度 |
| 应用按时完成，SurfaceFlinger/DisplayFrame 仍晚 | SurfaceFlinger work duration、GPU/HWC composition、present fence、显示驱动 |
| 惯性滚动结束后一直不降频 | 每帧 velocity 是否更新、View 是否持续重绘、touch boost 与窗口策略 |
| 静态页面仍驻留高刷 | 活跃动画、不可见但持续 invalidate（请求重绘）的 View、视频/Surface 请求、系统 UI Layer |
| 切换时只有单次长间隔 | 区分 ARR cadence 调整与 MRR mode switch，再检查是否持续复现 |

### 7. 功耗、体验与设备实现

高刷新率可能增加面板和显示控制器的负担，合成和应用产帧的工作量是否增加，还要看内容有没有跟着提速。面板、亮度、分辨率、SoC、内容、OEM 策略和环境温度都会改变结果。评估应同时记录：

- 高刷新率驻留时间与实际 render/present cadence；
- 应用、GPU、SurfaceFlinger 和显示子系统功耗；
- 触摸到显示延迟、帧时间分布与连续 jank；
- 测试过程中的亮度、温度和系统模式。

低频面板的 Gamma（灰阶到亮度的映射）、亮度补偿或 self-refresh（面板自行维持静态画面）细节通常由面板、固件与厂商显示 HAL 实现。Composer3 的 ARR 标准接口定义了 `vrrConfig`、`minFrameIntervalNs`、`notifyExpectedPresent` 和 `frameIntervalNs`，“实时 Gamma 补偿”的应用 API 则没有通用的。低亮闪烁的归因要以设备厂商文档或驱动侧记录为据；手头缺这些材料时，我们先记作待查，不急着落到某个 AOSP Gamma 算法上。

### 8. 内核与驱动侧的依据

我们读公共同步语义时，可以从下面几份内核源码入手，它们取自 `android17-6.18-2026-06_r6`：

- `drivers/dma-buf/dma-fence.c`：跨设备异步工作完成关系；
- `drivers/dma-buf/sync_file.c`：把 dma-fence 暴露为 sync_file 文件描述符；
- `drivers/gpu/drm/drm_vblank.c`：采用 DRM/KMS 的设备上，vblank 计数与时间事件的公共实现。

ARR 的面板控制、TE 分频、self-refresh、带宽和时钟策略通常位于厂商显示驱动、固件和 Composer HAL，Android 设备也并不都走主线 DRM/KMS 路径。排查具体机型时，应在 AOSP trace 之外补充厂商 HWC 日志、display tracepoint、present fence、时钟与带宽配置请求及面板事件；某款面板的私有策略，要从这些材料里读，通用内核 tag 给不出。

### 9. Android 11—17 的版本演进

下表按版本列出与自适应刷新率相关的平台变化。

| 版本 | 相关变化 |
|---|---|
| Android 11/API 30 | `Surface.setFrameRate(float, int)` 与 Surface frame-rate compatibility 公开，多刷新率设备可按 Layer 内容选择 mode |
| Android 12/API 31 | 三参数 `setFrameRate()` 允许说明是否接受非无缝切换；FrameTimeline 成为现代显示诊断基线 |
| Android 13/API 33 | `Choreographer.FrameData` 与 `FrameTimeline` 公开；HWC HAL 开始采用 AIDL，HIDL Composer 2.1～2.4 已弃用，旧设备仍可能使用 |
| Android 14/API 34 | `Surface.clearFrameRate()` 公开，便于撤销旧请求 |
| Android 15/API 35 | ARR 平台能力进入支持设备；View/Window 帧率管理 API 与触摸、滚动策略成为应用入口 |
| Android 16/API 36 | `Display.hasArrSupport()`、`getSuggestedFrameRate()` 与 render-rate 查询语义公开；增加 `FRAME_RATE_COMPATIBILITY_AT_LEAST` |
| Android 17/API 37 | 源码锚点更新到 Android 17；DisplayManager、SurfaceFlinger Scheduler 与 Composer3 ARR 主路径延续。新增 `Surface.setProducerThrottlingEnabled()`，用于控制 Producer 反压，不参与 ARR 投票 |

版本表只圈定 API 和平台能力的范围。某台设备是否支持 ARR、支持哪些 render rate、是否允许某类 mode switch，我们仍要在运行时查询，并以 trace 为准。

### 常见误区

**把 ARR 写成 60 Hz/120 Hz mode switching。**

ARR 可以在同一显示配置内按 TE 的离散分频改变刷新间隔；MRR 则在多个固定 mode 之间切换。

**把 `setFrameRate()` 写成强制刷新率。**

它是 Layer 的内容帧率提示。系统还会合并其他图层和全局约束。

**认为刷新率选择等于 frame pacing。**

刷新率选择决定系统倾向于什么显示节奏；pacing 决定 Producer 在何时提交哪一帧。缺少任一环节，都可能让 queue 填满或形成不均匀 cadence。

**把 `getSuggestedFrameRate()` 当成任意 FPS 映射器。**

它只接受 `Normal` 和 `High` 两个类别。

**从 `FrameData` 读取不存在的 `refreshRate`。**

公开 API 提供帧起点与候选时间线。刷新节奏要通过连续样本、Display 和 trace 判断。

**看到 VSync 间隔改变就判为掉帧。**

先确认当前目标预算是否也改变，再看 actual timeline、jank 类型和最终 present。

**把 `VsyncModulator` 当成刷新率选择器。**

它调整 Early/EarlyGpu/Late 工作预算；内容选择发生在 Scheduler 和 `RefreshRateSelector`。

## 模式切换、应用适配与抖动

看到刷新率变化附近有掉帧，我们先查 SurfaceFlinger 有没有请求切换物理模式。只调整渲染节拍时，根本不必切换配置；确实发起了切换，也要对齐交帧、合成和送显记录，才能判断两者有没有关系。

先分清三个时刻：

1. SurfaceFlinger 选出了新的显示模式；
2. Composer HAL 开始执行模式切换；
3. SurfaceFlinger 将目标模式更新为 active。

第三步取决于 `refreshRequired`。如果不需要额外的刷新帧，SurfaceFlinger 可以直接更新 active 状态，DisplayCommand modeset（通过显示命令切换模式）成功时就走这条路径。如果 HAL（硬件抽象层）要求先提交刷新帧，SurfaceFlinger 会等待相关 `FrameTarget`（显示提交的状态记录）退出待定状态。

后一条路径要看 present fence 是否已发出信号。这个信号标记对应显示提交的完成时刻。至于硬件是否重配了 PLL（Phase-Locked Loop，锁相环）、面板执行了哪些命令、扫描周期怎样变化，单靠它判断不了。

这些时刻可能相隔若干次合成。模式切换是否已经完成、掉帧是否由它引起，要沿显示链路往下查；应用主线程、`Choreographer#doFrame` 或某一帧的 CPU 耗时，都给不出这个答案。

下面重点看离散多刷新率（MRR）的切换。ARR 在同一配置内调整呈现间隔的机制，见前文[自适应刷新率的输入与约束](#自适应刷新率的输入与约束)。

### 1. 先区分三类变化

我们说“帧率变了”时，可能指三件不同的事：三者的控制路径不同，在 trace 里能看到的现象不同，要查的东西也不同。

| 变化 | Android 17 中的含义 | 是否一定调用 HWC modeset |
|---|---|---|
| Render rate（内容渲染帧率）变化 | SurfaceFlinger 改变调度和合成节奏，物理 display mode 不变 | 否 |
| MRR 模式切换 | 在多个离散 display mode 之间切换，例如 60 Hz → 120 Hz | 是 |
| ARR 刷新节奏调整 | 在一个 ARR 配置内按 TE/VSync 的离散倍数改变刷新或自刷新间隔；配置的 `vsyncPeriod` 仍表示 TE/VSync 基准 | 否，走 ARR cadence（连续帧展示节奏）提示与面板自刷新控制路径 |

#### 1.1 Render rate 变化与显示模式切换

`DisplayModeController::setDesiredMode()` 先判断是否能合并已有的 desired 请求，再比较目标与当前模式：

- 已有可合并的 desired 请求时，更新该请求并返回 `MergeDisplayModeSwitch`；
- 没有可合并请求、`force` 为 false、mode ID 相同，且满足当前状态机的 pending 与分辨率条件时，才区分渲染帧率变化和无需变化，分别返回 `InitiateRenderRateSwitch` 或 `None`；
- 其余情况记录新的 desired 请求，返回 `InitiateDisplayModeSwitch`。

看 Perfetto 时，把 `ActiveModeFps` 和 `RenderRateFps` 放在一起。前者记录模式的 VSync 基准频率，后者记录渲染节拍。即使两者都变了，也要核对 mode ID 和送显记录，才能判断显示设备实际怎样刷新。

#### 1.2 MRR 是离散配置之间的切换

MRR 设备向系统暴露多个显示配置。每个配置包含分辨率、VSync 周期以及 `configGroup` 等属性。SurfaceFlinger 在显示策略允许的范围内，根据可见 Layer 的请求、内容检测结果和系统信号选择候选模式。

在 MRR 下，最终模式由调度器决定：`Surface.setFrameRate()` 提供内容帧率偏好，调度器还要考虑：

- DisplayManager 下发的最小、最大和默认模式策略；
- 前台 Layer 的帧率投票及其可见性、焦点状态；
- 省电模式等系统限制；
- 设备支持的模式及其切换能力；
- 厂商在平台允许范围内加入的策略。

所以应用要保证请求未被满足时仍能正常运行。

#### 1.3 ARR 在一个配置内调整实际刷新节奏

Android 15 QPR1 起的平台 ARR 支持允许兼容硬件在一个显示配置内调整实际刷新节奏。ARR 配置中的 `DisplayConfiguration.vsyncPeriod` 表示 TE 信号周期；面板可以在满足 `minFrameIntervalNs` 的前提下，选择 TE/VSync 周期的离散倍数来展示下一帧。其中，`FRAME_RATE_CATEGORY_*`、`requestedFrameRate` 以及平台的启发式分类可以参与 ARR 决策。

ARR 减少了频繁切换离散模式的需求；应用自身的帧生产抖动、错误的 presentation timestamp、GPU 超预算或 HWC 合成延迟，仍然要由各自那一层解决。排查时我们仍要把“应用生产”“SurfaceFlinger 合成”“显示消费”分开观察。

### 2. 无缝切换的契约

#### 2.1 `configGroup` 表达什么

Composer3 的 `DisplayConfiguration.configGroup` 是显示配置分组标识。同组配置除 VSync 周期外，其余属性应当相似，Android 可以据此识别“只改变刷新率”的候选配置。

同组是请求无缝切换的必要条件；硬件在当前时刻能否真的无缝切换，则由 HAL 的返回决定。Composer3 对两类失败作了区分：

- `EX_SEAMLESS_NOT_ALLOWED`：请求要求无缝，但目标配置与当前配置不在同一组；
- `EX_SEAMLESS_NOT_POSSIBLE`：配置关系允许无缝切换，但显示硬件在当前条件下避不开可见伪影。

按 `IComposerClient.setActiveConfigWithConstraints()` 的契约，若先前返回 `EX_SEAMLESS_NOT_POSSIBLE`，条件变化后有可能无缝切换时，HAL 必须通过 `onSeamlessPossible` 通知客户端重试。仅凭分辨率相同判断不了两个配置是否同组，同组也不保证此刻能成功切换。

#### 2.2 应用如何表达是否接受非无缝切换

三参数 `Surface.setFrameRate()` 的 `changeFrameRateStrategy` 决定应用是否接受可能出现可见中断的模式切换。下面的调用用于声明固定帧率视频只接受无缝切换：

```kotlin
videoSurface.setFrameRate(
    sourceFrameRate,
    Surface.FRAME_RATE_COMPATIBILITY_FIXED_SOURCE,
    Surface.CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS
)
```

这段调用说明视频源帧率固定，并且当前内容只接受无缝模式切换；它表达的是偏好。

对于长时间播放的电影，应用可以在用户也开启“匹配内容帧率”的前提下使用 `CHANGE_FRAME_RATE_ALWAYS`。此时系统可以选择非无缝切换；开始或结束播放处可能出现显示中断。对短视频、滚动列表中的自动播放内容来说，这次中断的代价通常高于切换带来的收益。

#### 2.3 `getAlternativeRefreshRates()` 的含义

Android 12/API 31 增加了 `Display.Mode.getAlternativeRefreshRates()`。返回值表示：如果系统在当前模式与这些刷新率之间切换，该切换保证无缝。它只说明切换能否无缝；系统是否切换、显示策略是否放行，都由别处决定。

只想表达刷新率偏好时，我们应优先使用 `Surface.setFrameRate()` 或 `WindowManager.LayoutParams.preferredRefreshRate`。`preferredDisplayModeId` 还会绑定分辨率等模式属性，所以留给需要指定某个显示模式的场景。

### 3. 模式切换状态机

从诊断角度，我们把显示模式请求分成 `desired`（已选目标）、`pending`（正在发起或等待完成）和 `active`（平台当前记录的模式）。控制器在调用 HWC 前就写入 `pendingModeOpt`，所以看到这个字段有值时，HWC 是否已接受请求，还要等后面的记录来确认。

源码中的内部状态还受 `modeset_state_machine` 平台 flag 控制。启用新状态机时，`pendingModeOpt` 明确保存待完成请求。旧路径还会使用 `isModeSetPending`。flag 会改变请求合并、pending 保存和完成清理的实现。下面的三阶段模型及四组 trace 计数器仍适合跨设备定位问题；某台设备的系统镜像内部走哪个代码分支，还要看它的 flag 配置。

```text
Layer 请求 / 内容检测 / 系统策略
                │
                ▼
      RefreshRateSelector 选出候选
                │
                ▼
             desired
                │  取出目标，准备提交
                ▼
             pending
                │  HWC 调用成功后直接完成，或等刷新帧退出 pending
                ▼
             active
```

三者的时间差是判断切换延迟的重点。

#### 3.1 选择候选模式

`RefreshRateSelector` 对 Layer 需求、显示策略和全局信号进行评分。源码里并没有一张固定的“视频最高、动画居中、静态最低”优先级表；结果取决于投票类型、焦点、候选模式、无缝约束和策略范围。

`Surface.setFrameRate()` 的兼容性参数在 `LayerHistory` 中映射为不同投票：

| 应用参数 | SurfaceFlinger 投票语义 | 适用内容 |
|---|---|---|
| `FRAME_RATE_COMPATIBILITY_DEFAULT` | `ExplicitDefault` | 游戏及一般渲染 |
| `FRAME_RATE_COMPATIBILITY_FIXED_SOURCE` | `ExactOrMultiple` 映射为 `ExplicitExactOrMultiple` | 固定帧率视频 |
| `FRAME_RATE_COMPATIBILITY_AT_LEAST` | `Gte` 在 VRR 上映射为 `ExplicitGte`，在 MRR 上映射为 `Max` | UI 动画、滚动、fling |

`AT_LEAST` 从 API 36 提供，适合 UI 动画一类“显示刷新率至少达到请求值”的需求。普通游戏的默认选择仍是 `DEFAULT`，之后再根据稳定帧率和功耗目标调整请求。

#### 3.2 `desired`：记录最新请求

SurfaceFlinger 调用 `DisplayModeController::setDesiredMode()`。如果已有可合并的目标请求，控制器用新目标替换旧目标，保留两次请求中置位的 `force` 和 `emitEvent`。启用 `modeset_state_machine` 时，只有分辨率一致才走这个合并分支。

若需要物理模式切换，`SurfaceFlinger::setDesiredMode()` 会：

- 请求调度下一次合成；
- 让 Scheduler 针对目标模式重新同步 VSync 预测模型；
- 通过 `VsyncModulator` 进入刷新率变化期间的调度状态；
- 标记有待处理的模式变化。

这一步表示系统准备切换；硬件是否已经用上新模式，我们还要看后面的路径。

#### 3.3 `pending`：向 Composer HAL 发起切换

`SurfaceFlinger::initiateDisplayModeChanges()` 构造 `VsyncPeriodChangeConstraints`（VSync 周期切换约束）：

- `desiredTimeNanos`：`CLOCK_MONOTONIC`（系统单调时钟）时间点，显示周期不得早于该时间改变；
- `seamlessRequired`：这次切换是否必须无缝。

`seamlessRequired` 在接口契约中表示是否要求无缝，但这个调用点有分支：不支持 DisplayCommand modeset 时，SurfaceFlinger 因旧 `setActiveConfig` 的无缝约束支持问题而把它设为 `false`。支持 DisplayCommand 时才使用请求的 `seamless` 值。应用偏好仍参与上层候选评分与过滤；某台设备怎样执行无缝限制，我们要结合分支和 HAL 参数一起看，单看参数名会推断错。

未启用批量提交时，SurfaceFlinger 调用 `DisplayModeController::initiateModeChange()` 的单显示重载，按 Composer 能力分两条路径：

- Composer 不支持 DisplayCommand modeset：调用 `setActiveModeWithConstraints()`，向 HAL 请求受约束的 active config（当前生效配置）切换，并接收 `VsyncPeriodChangeTimeline`；
- Composer 支持 DisplayCommand modeset：调用 `setDisplayMode()`，由 `DisplayCommand.activeConfig` 携带目标 config 和 `seamlessRequired`。源码把成功结果视为立即生效，设置 `refreshRequired = false`，并以当前 `systemTime()` 填入 `newVsyncAppliedTimeNanos`。

同时开启 `modeset_multi_display`、`modeset_state_machine` 且 Composer 支持 DisplayCommand 时，SurfaceFlinger 按 `displaySynchronizationToken` 归集请求。即便这批只有一块屏，也走批量重载。控制器对同批请求的 `seamless` 取逻辑与，再调用 `setDisplayModes()`。只有全部请求都要求无缝时，整批才要求无缝。成功后也无须额外刷新帧。

受约束切换路径返回的 `VsyncPeriodChangeTimeline` 是硬件预计的周期切换时间线，包含：

- `newVsyncAppliedTimeNanos`：硬件预计开始使用新周期的时间；
- `refreshRequired`：切换前是否需要客户端再提交一帧；
- `refreshTimeNanos`：需要提交该帧的预计时间，`refreshRequired` 为假时忽略。

Scheduler 使用时间线调整 VSync 预测。如果 `refreshRequired` 为真，SurfaceFlinger 会安排相应的合成；Composer 后续也可以通过 timing-changed（切换时间变化）回调更新这条时间线。DisplayCommand 分支以及其他返回 `refreshRequired = false` 的成功路径会直接调用 `finalizeDisplayModeChange()`，不进入刷新帧等待。

#### 3.4 `active`：完成平台侧状态更新

需要刷新帧的模式切换在命令提交后不会立即被记为 active。commit（提交）路径通过 `FrameTarget::isFramePending()` 检查相关前序显示提交；该状态包含 present fence 的完成情况：

- 只要有一块屏同时满足 `isFramePending()` 和 `isModeSetPending()`，SurfaceFlinger 就安排下一帧，提前结束这次 commit；
- 没有这样的屏时，逐屏检查仍待完成的模式请求，调用 `finalizeDisplayModeChange()`。如果它返回 `false`，SurfaceFlinger 也会重新调度；
- 正常完成时，`RefreshRateSelector` 记录新的活动模式和渲染帧率。

DisplayCommand modeset 成功且 `refreshRequired = false` 时不经过这段等待，SurfaceFlinger 会立即 finalize（完成状态更新）。对于需要等待的路径，present fence 给出了“对应显示提交已经完成”的时序记录，通常比请求发起时间更接近用户看到新模式的时刻；面板内部时序单靠它是测不出来的。

<!-- gracker-diagram: ch02-02-modeset-completion -->
![物理模式切换有两条提交路径与不同完成条件](../../assets/diagrams/ch02/ch02-02-modeset-completion.png)

图：物理模式切换的成功主路径。HAL 时间线要求额外刷新时，平台等待相关显示提交退出 pending；不需要刷新时可直接 finalize。DisplayCommand 的立即 finalize 只是平台侧的状态处理，面板像素的光学响应是否完成，要另找依据。

#### 3.5 分辨率切换

跨配置组切换可能同时改变分辨率。完成模式切换时，平台会区分纯刷新率变化和分辨率变化；后者还可能触发 `DisplayDevice` 或 framebuffer（帧缓冲）相关重建。

跨分辨率模式切换的代价，与纯 60 Hz → 120 Hz 刷新率切换是两回事。trace、`dumpsys` 和 HWC 日志都应同时记录模式 ID、分辨率、`configGroup` 与刷新率。

### 4. 切换附近为什么会出现卡顿

#### 4.1 帧预算突然改变

我们先看帧预算的变化：从 60 Hz 切到 120 Hz 后，一次刷新周期从约 16.67 ms 变为约 8.33 ms。硬件即使完成了无缝切换，应用的 CPU 与 GPU 负载若只能稳定在 60 fps，稳定的 120 fps 还要应用自己跟得上。

游戏尤其需要区分：

- 屏幕已经在 120 Hz；
- 游戏请求了 120 FPS；
- 游戏引擎能否持续平均每 8.33 ms 交一帧，并赶上各帧自己的 deadline。

第三项要我们用 FrameTimeline、CPU/GPU slice（时间片段）和 present timing（显示时序）来确认，display mode 本身给不出答案。

#### 4.2 受约束切换的 HAL 时间线与额外刷新帧

`setActiveModeWithConstraints()` 路径中的某些显示实现需要 SurfaceFlinger 在切换前发送一帧，Composer HAL 会通过 `refreshRequired` 和 `refreshTimeNanos` 明确表达。若该帧准备、合成或显示较晚，切换窗口附近会出现较长帧。DisplayCommand modeset 成功路径明确填写 `refreshRequired = false`，所以“额外刷新帧”只是受约束切换路径上可能出现的步骤，谈不上所有模式切换的固定步骤。

切换时长取决于面板、显示控制器、Composer 实现、当前队列和切换类型，我们要从目标设备的 trace 与 HAL 侧记录得出，“一到三帧”这类固定说法并不成立。

#### 4.3 非无缝切换的可见中断

电视、机顶盒及部分面板在切换模式时可能黑屏。Android 默认不会仅因 `setFrameRate()` 请求而选择这类非无缝切换；应用和用户都允许后，系统才可以采用。

这种显示中断我们要和应用掉帧分开记：应用时间线可能平稳，显示输出却在模式重配置期间不可见，记混了会把优化方向带偏。

#### 4.4 模式切换与队列抖动的并发

应用开始播放视频或进入战斗场景时，通常会同时发生资源加载、解码器启动、Surface 更新和帧率请求。一次 trace 中，“切换计数器变化”和 jank 帧相邻只说明时间接近；因果要靠下面几个问题来确认：

1. 新模式请求何时进入目标状态；
2. 何时进入 pending，何时成为 active；
3. jank 帧阻塞在应用、GPU、SurfaceFlinger 还是显示阶段；
4. 对照实验中禁用模式切换后，其他工作负载是否保持不变。

### 5. 应用如何提交帧率请求

#### 5.1 视频：提交源的准确帧率

视频应提交准确源帧率，29.97 就写 29.97，不要四舍五入成 30。下面的视频和游戏片段用三参数重载，要求 API 31 及以上；API 30 请用两参数重载，只允许无缝切换：

```kotlin
fun updateVideoFrameRate(
    surface: Surface,
    sourceFrameRate: Float,
    allowNonSeamlessSwitch: Boolean
) {
    val strategy = if (allowNonSeamlessSwitch) {
        Surface.CHANGE_FRAME_RATE_ALWAYS
    } else {
        Surface.CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS
    }

    surface.setFrameRate(
        sourceFrameRate,
        Surface.FRAME_RATE_COMPATIBILITY_FIXED_SOURCE,
        strategy
    )
}
```

`FIXED_SOURCE` 告诉系统源帧率不可自由调整，系统可以选择该帧率的整数倍，例如 24 FPS 内容可匹配 48 Hz、72 Hz 或 120 Hz。最终结果仍由设备模式和系统策略决定。

视频 Surface 仍然可见但已经暂停，或播放完毕并停止提交 buffer 时，我们应传入 0，或在 API 34 以上调用 `clearFrameRate()` 清除偏好。Surface 已销毁或因切换应用而隐藏时，无需额外清除。

播放端还要设置正确的 presentation timestamp。即使系统没有采用请求的刷新率，显示系统也能据此避免过早展示帧，并按可用周期转换节拍。

#### 5.2 游戏：请求可持续的目标

游戏通常使用 `FRAME_RATE_COMPATIBILITY_DEFAULT`：

```kotlin
gameSurface.setFrameRate(
    targetFps,
    Surface.FRAME_RATE_COMPATIBILITY_DEFAULT,
    Surface.CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS
)
```

这段调用适合游戏在画质档、场景或热状态变化后更新目标帧率；逐帧重复调用没有必要，为了得到高刷新率把游戏伪装成固定帧率视频，也不可取。

从 Android 15 开始，系统对游戏的默认刷新率可能限制为 60 Hz；需要高刷新率的游戏应主动请求。请求值应来自可持续的渲染能力，并配合 Android Frame Pacing Library（Swappy，帧节奏控制库）或等价的 present timing 控制。屏幕进入 120 Hz 后仍以不规则节奏提交 70～100 FPS，不会得到稳定的 120 FPS 观感。

#### 5.3 普通 UI：让 View 系统表达分类

普通 View/Compose UI 优先使用框架提供的 ARR 与 View 帧率分类能力。若有明确的自定义动画需求，可对合适的 View 使用 `requestedFrameRate` 或 frame-rate category（帧率类别）。

直接对 Window 或 Surface 设置长期高帧率偏好，会影响整个 Surface。只有一个局部动画时，这个请求范围往往过大。调用频率也要受控：在场景状态变化时更新，保持稳定，不随每一帧的瞬时耗时来回变。

#### 5.4 多 Surface：分别报告各自内容

画中画、分屏、视频控件加 UI 覆盖层时，各 Surface 应分别报告自身内容帧率。SurfaceFlinger 负责在多个 Layer 之间选择显示模式；应用若把 UI、视频和游戏画面全部写成同一个高帧率，会丢失内容信息，也会让系统难做合理选择。

### 6. 用 Perfetto 判断切换发生在哪里

#### 6.1 先看 Android 17 的四组显示计数器

`DisplayModeController` 为每个物理显示创建以下计数器：

- `HasDesiredMode <physical-display-id>`
- `PendingModeFps <physical-display-id>`
- `ActiveModeFps <physical-display-id>`
- `RenderRateFps <physical-display-id>`

下面的查询列出这些计数器的变化，把请求、待完成模式、活动模式和渲染节奏放到同一条时间轴上：

```sql
SELECT
  t.name,
  c.ts,
  c.value
FROM counter AS c
JOIN counter_track AS t
  ON c.track_id = t.id
WHERE t.name GLOB 'HasDesiredMode *'
   OR t.name GLOB 'PendingModeFps *'
   OR t.name GLOB 'ActiveModeFps *'
   OR t.name GLOB 'RenderRateFps *'
ORDER BY c.ts;
```

读数时我们要注意：

- `HasDesiredMode` 为 1：控制器还保留着目标请求。新状态机取出匹配的请求时就归零，旧路径可能已经用过请求，却要等到清理时才归零。所以它的下降沿和 HWC 受理时间是两回事，后者要另找依据；
- `PendingModeFps` 写入目标 VSync 频率：设置模式的调用返回 `OK`，`initiateModeChange()` 返回 `Changed`；
- `ActiveModeFps` 变化：SurfaceFlinger 记录的活动模式 VSync 频率变了。这个计数器不含模式 ID，也测不到面板实际刷新间隔；
- 只有 `RenderRateFps` 变化：可能只是调度节奏变化，没有发生物理 modeset。

[`DisplayModeController`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Display/DisplayModeController.cpp#254) 的 `clearPendingMode()` 和 `finalizeModeChange()` 都不清零 `PendingModeFps`。比如它一直显示 120，可能只是上次成功调用写入的值。查完成时间要找 `finalizeDisplayModeChange` 区间和活动模式记录；只有需要额外刷新帧的路径才沿着相关 present fence 查等待时间。

计数器名字包含 physical display ID（物理显示标识）。折叠屏、外接屏或虚拟显示场景中，我们先确认分析的是哪块物理显示。

#### 6.2 再看选择过程

SurfaceFlinger 的 trace 中可见 `Refresh Rate Selection` 一类选择区间。它适合回答“为什么候选模式改变”；选择区间结束，面板未必已完成切换。

我们的分析顺序可以固定为：

1. 找到用户可见的 jank 帧；
2. 查看相邻时间内的 `HasDesiredMode` 和选择事件；
3. 按物理显示 ID 和目标模式，对照 `initiateDisplayModeChanges`、`finalizeDisplayModeChange` 区间与模式计数器，确认是否有合并、拒绝或额外刷新；
4. 对齐 SurfaceFlinger commit、present fence 和 FrameTimeline；
5. 回到应用、RenderThread、GPU/HWC 路径确定最长阶段。

#### 6.3 FrameTimeline 回答帧卡在哪里

FrameTimeline 可以区分应用生产帧和 SurfaceFlinger 展示帧各自的 deadline。常见组合包括：

| 证据 | 更可能的方向 |
|---|---|
| 应用帧已 missed（错过截止时间），模式计数器无变化 | 应用 CPU/GPU 或帧节奏问题 |
| 应用按时完成，SurfaceFlinger 帧 missed，恰有 pending 窗口 | 继续检查 HWC、present fence 和切换时间线 |
| `ActiveModeFps` 已改变，后续应用连续 missed | 新帧预算下应用负载过高 |
| 只有 `RenderRateFps` 改变 | 先按调度/帧节奏问题分析，不要归因于 modeset |

我们可以在 Perfetto 里对齐应用帧、显示帧和模式计数器。光看通用的 AOSP trace 名称，判断不了某个 OEM 的显示驱动是否重配了 PLL，也看不出面板命令的执行顺序。这些细节要查该设备的 Composer、内核或固件资料。

#### 6.4 `dumpsys` 快照

`dumpsys SurfaceFlinger` 和 `dumpsys display` 可用于确认当前 active mode、策略范围和支持模式。`dumpsys` 输出是采样时刻的状态快照，测量一次短暂切换的起止时间要靠 Perfetto 计数器。

开发者选项中的“显示刷新率”overlay（屏幕叠加层）也只适合快速确认当前值。做因果分析时，我们仍以 Perfetto 计数器、FrameTimeline 和显示路径 fence 为准。

### 7. 三个常见场景

#### 7.1 视频开始或暂停

视频开始播放时，播放器设置准确源帧率，SurfaceFlinger 可能选择匹配模式或其整数倍。若只允许无缝切换，系统也可能保持当前模式。

暂停后：

- Surface 继续可见且不再提交帧：清除帧率偏好；
- Surface 隐藏或销毁：无需额外清除；
- 暂停画面上仍有 UI 动画：UI Surface 应继续提交自己的需求。

诊断时我们同时记录解码器启动和首帧提交。首帧慢与显示模式切换可以落在同一个时间窗口。

#### 7.2 游戏菜单进入战斗

菜单可能稳定在较低帧率，战斗场景请求更高帧率。切换前先确认目标帧率能否持续达到；否则显示进入高刷新模式后，GPU 仍会不断错过更短的 deadline。

比较实验应至少保留：

- 相同画质和负载，只固定显示模式；
- 相同显示模式，只改变游戏目标帧率；
- 同时查看 `ActiveModeFps`、FrameTimeline 和 GPU 完成时间。

这样我们才能区分“模式切换瞬间的显示延迟”和“高刷新率下长期性能不足”。

#### 7.3 相机与系统转场

“相机一定运行在 60 Hz、桌面一定运行在 120 Hz”这种固定映射，平台规则里并没有；相机预览帧率、相机应用的 Surface 请求、系统动画、厂商显示策略和面板能力都会改变结果。

我们从相机进入多任务时，应先用 trace 确认是否有 `PendingModeFps` 和 `ActiveModeFps` 变化。trace 里没有物理模式变化时，排查重点就转到预览 Surface 消失、窗口动画、GPU 合成和 RenderThread 上。

### 8. 平台、HAL 与内核各管什么

平台源码基线 `android-17.0.0_r1` 能确认：

- SurfaceFlinger 如何选择和记录模式请求；
- Composer3 约束与时间线怎样传递；
- Scheduler 如何调整 VSync 预测；
- present fence 如何参与模式完成确认。

内核基线 `android17-6.18-2026-06_r6` 中，主线 DRM（Linux 显示管理框架）的 `drm_vblank.c`、atomic modeset helper（原子模式设置辅助代码）和 DMA fence 提供了 VBlank（垂直消隐期）、原子提交与 fence 的通用实现参考。但量产 Android 设备常使用厂商显示驱动、专用 Composer 实现和面板固件。

因此，下面这些结论必须来自目标设备：

- 一次模式切换是否重配 PLL；
- 面板是否需要特定命令序列或空白期；
- HWC 何时返回 `refreshRequired`；
- 非无缝切换的可见时长；
- 驱动如何标记和追踪模式提交。

AOSP 给出契约与上层状态机，内核和厂商实现决定具体硬件时序。

### 9. 排查清单

1. 记录设备支持模式、当前模式、`configGroup` 和系统刷新率设置。
2. 明确应用设置帧率的 Surface、准确值、compatibility 和 change strategy。
3. 在 Perfetto 中定位 `HasDesiredMode`、`PendingModeFps`、`ActiveModeFps`、`RenderRateFps`。
4. 用 FrameTimeline 判断应用还是 SurfaceFlinger 错过截止时间。
5. 对齐 HWC 与 present fence，确认模式何时完成。
6. 区分纯刷新率切换、跨分辨率切换、render rate 调整和 ARR 刷新节奏变化。
7. 在目标设备上核对 Composer 与内核日志，以设备上的记录为准。
8. 固定显示模式做对照实验，避免把同时发生的解码、加载或 GPU 压力误归因给 modeset。

### 常见误区

#### 误区一：请求 60 FPS 会把屏幕固定到 60 Hz

它是内容偏好。系统可能选择 60 Hz、可整除的更高刷新率，或因策略限制保持当前模式。

#### 误区二：同组模式一定能立即无缝切换

同组只满足配置关系约束。当前硬件条件不允许时，HAL 仍可返回 `EX_SEAMLESS_NOT_POSSIBLE`。

#### 误区三：看到 VSync 周期变化就说明发生了 modeset

ARR 或 render rate 调整也会改变调度观测。确认 MRR modeset 时，我们要同时看 `PendingModeFps`、`ActiveModeFps` 和显示路径上的记录。

#### 误区四：高刷新率一定更流畅

刷新周期变短，应用的目标帧率却未必提高。即使应用也提速了，赶不上新的 deadline 时，呈现间隔仍会抖动，功耗也可能增加。

#### 误区五：相机、多任务、游戏都有固定刷新率

Android 平台没有这种通用映射。结果由内容请求、系统策略、设备模式和厂商实现共同决定。

#### 误区六：一次相邻事件足以证明因果

模式计数器变化与 jank 帧相邻只能作为线索。还要检查 pending 窗口、FrameTimeline 阶段、present fence，并做控制变量实验。

## RefreshRateSelector 的候选模式与评分

SurfaceFlinger 把多类投票转成候选模式分数。我们复现模式选择时，要同时保存 layer vote、触摸状态、idle timer、设备配置和最终得分。

这一节只讲源码能确认的行为；面板切换耗时、显示驱动跟踪点和功耗收益仍由具体设备实现决定。

例如，屏幕保持 120 Hz，应用却只收到 60 fps 的回调。先看 `RefreshRateSelector` 选了哪个模式和渲染节拍，再看 `DisplayModeController` 执行了什么动作。若渲染节拍仍是 120 fps，还要查 `FrameRateOverrideMappings` 有没有给这个 UID 单独设置覆盖值。

### 1. 选择链路

决策路径可以压缩成下面的顺序：

1. DisplayManager 策略给出默认模式、主范围、应用请求范围，以及是否允许跨模式组。
2. `LayerHistory` 根据活动图层、显式 `setFrameRate()`、内容检测、帧率类别和游戏模式（Game Mode）干预，生成表示图层需求的 `LayerRequirement`。
3. `Scheduler::chooseDisplayModes()` 为各物理显示器调用 `RefreshRateSelector`，得到排序后的 `FrameRateMode`。
4. `Scheduler::applyPolicy()` 把选中结果包装成 `DisplayModeRequest`，经回调交给 SurfaceFlinger。
5. `SurfaceFlinger::setDesiredMode()` 调用 `DisplayModeController::setDesiredMode()`，按返回的 `DesiredModeAction` 更新渲染帧率，或发起物理模式切换。
6. 物理模式请求通过检查后，`DisplayModeController::initiateModeChange()` 经 Composer 调用 HWC。活动模式在完成阶段更新；VSync 重同步可以更早开始。需要同步切换分辨率时，SurfaceFlinger 还会提前发模式变化事件，让 DisplayManager 提交尺寸事务。

在这条路径中，DisplayManager 策略划定允许范围，图层投票（vote）表达内容偏好，Scheduler 负责排列候选顺序，`DisplayModeController` 负责执行。`DisplayModeRequest` 是 SurfaceFlinger 内部请求，应用提交不了这个接口。

排障时我们先看目标档位是否进入候选集合，再看 `getRankedFrameRatesLocked()` 是否提前返回。只有进入逐图层评分的分支，才需要按权重和同分规则复算排名。

#### 1.1 策略包含两层范围

`RefreshRateSelector::Policy`（选择策略）有两个范围字段：

- `primaryRanges` 是常态选择区域；
- `appRequestRanges` 可以更宽，显式图层请求在满足条件时允许离开主范围。

范围之外另有两项限制：

- 常规候选构造受应用请求范围限制。没有匹配候选时还会尝试放宽渲染范围，见下文的空候选回退；
- `allowGroupSwitching` 决定能否考虑其他模式组。一个模式组通常收纳可以无缝互切的模式，因此源码把“是否同组”作为判断无缝切换的重要条件。

每个范围又分为 `physical` 与 `render`。前者约束物理模式的峰值刷新率 `DisplayMode::getPeakFps()`，后者约束渲染节拍 `FrameRateMode::fps`。“允许选择 120 Hz 物理模式”离“应用一定会以 120 fps 收到回调”还差一层。

### 2. 候选模式的生成

#### 2.1 `DisplayMode` 保存什么

`DisplayMode` 保存模式 ID、HWC 配置 ID、分辨率、DPI（像素密度）、模式组、VSYNC 频率、可选的 VRR 配置和 HDR 输出类型。`getPeakFps()` 的定义如下：

- 没有 VRR 配置：峰值刷新率等于 `mVsyncRate`；
- 有 VRR 配置：峰值刷新率由 `minFrameIntervalNs` 换算。

在 ARR 或 VRR 设备上，`getVsyncRate()`、`getPeakFps()` 和当前 `FrameRateMode::fps` 代表不同层次，互相替代不了。

#### 2.2 构造候选时的过滤

`constructAvailableRefreshRates()` 以策略中的默认模式为基准，过滤条件包括：

- 分辨率与默认模式相同；
- DPI 与默认模式相同；
- 模式组满足策略；
- 峰值刷新率位于物理范围；
- 渲染帧率位于渲染范围，关闭帧率覆盖时，物理峰值也要满足渲染范围；
- 开启 `enable_user_preferred_hdr_mode` 时，HDR 输出类型与默认模式相同。

选择器分别构造 `mPrimaryFrameRates`、`mAppRequestFrameRates` 和 `mAllFrameRates`。逐图层评分主要用 `mAppRequestFrameRates`，不一定覆盖设备公布的所有模式。非 VRR 显示器开启 `mrr_full_frame_rate_list` 时，构造 `mAllFrameRates` 可以跨组，但只有默认模式所在组能用大于 1 的除数生成候选。这项放宽不适用于前两个集合。

构造结果为空时，`filterRefreshRates()` 会记录 `No matching frame rate modes for %s range.`，再把空的 render range 传给 `createFrameRateModes()`。这一步放宽了渲染帧率过滤，却仍沿用原来的模式过滤函数：物理范围、分辨率、DPI、模式组和 HDR 条件都保留，关闭帧率覆盖时，物理峰值也仍要满足原渲染范围。重试后仍无候选会触发致命检查。源码的 `TODO(b/292105422)` 说明 DisplayManager 可能下发低于支持下限的渲染范围，排查越界时先找这条日志。

#### 2.3 MRR 与 VRR 的渲染帧率候选

MRR 在多个固定刷新率模式之间切换，VRR 允许显示器在可变范围内调整刷新节拍。对每个通过过滤的 `DisplayMode`，`createFrameRateModes()` 用该模式的 VSYNC 频率除以 divisor，算出候选渲染帧率。除数越大，一个渲染周期跨过的 VSYNC 周期就越多：

- 帧率覆盖关闭时，除数只有 1，算出的帧率等于该模式的 VSYNC 频率。如果它超过模式的峰值刷新率，这个候选仍会被过滤掉；
- 没有 VRR 配置的模式按 VSYNC 频率的整数除数枚举，除数大于 1 时，低于 20 Hz 的候选会被截掉；
- 有 VRR 配置的模式先使用帧率锚点 `{1, 2, 5, 10, 15, 20, 24, 30, 48, 60} Hz`，加入允许范围的端点，并过滤范围或峰值之外的锚点。每个锚点再按 `round(vsyncRate / anchorFps)` 转成整数除数，去重后在较大的帧率间隙中补充候选，目标数量为 15；
- 同一个渲染帧率、同一个组出现多个物理模式时，通常保留物理峰值更低的那个；主物理范围是单值时，优先保留该范围内的模式。

去重后，`createFrameRateModes()` 还会找到 VSync 基准频率最低的物理模式对应的第一个候选，删除排在它前面的条目。因此按除数算出来的帧率未必留在最终列表里。这些离散 `FrameRateMode` 用于调度和帧率覆盖；它们在 1 Hz 到 120 Hz 之间列出多少档，和面板能否在这个范围内任意取值是两回事。

<!-- gracker-diagram: ch02-02-candidate-layers -->
![先构造可用候选，再按投票分支排名](../../assets/diagrams/ch02/ch02-02-candidate-layers.png)

图：候选需要通过分辨率、DPI、模式组及 physical/render 范围等过滤，再形成 FrameRateMode。内容选择主要在 app-request 集合中进行；投票类型、全局信号、权重和同分偏好都会影响结果，距离公式并不适用于全部分支。

### 3. 图层投票从哪里来

#### 3.1 公共兼容性参数与内部投票使用不同枚举

`FrameRateCompatibility.h` 描述图层提交帧率时声明的兼容方式；评分阶段使用的是内部枚举 `RefreshRateSelector::LayerVoteType`，它包含：

`NoVote`、`Min`、`Max`、`Heuristic`、`ExplicitDefault`、`ExplicitExactOrMultiple`、`ExplicitExact`、`ExplicitGte`、`ExplicitCategory`。

`LayerHistory` 的主要映射如下：

| 图层兼容性或来源 | VRR 或 ARR 显示器 | MRR 显示器 |
|---|---|---|
| `Default` | `ExplicitDefault` | `ExplicitDefault` |
| `Min` | `Min` | `Min` |
| `ExactOrMultiple` | `ExplicitExactOrMultiple` | `ExplicitExactOrMultiple` |
| `Exact` | `ExplicitExact` | `ExplicitExact` |
| `Gte` | `ExplicitGte` | `Max` |
| `NoVote` | `NoVote` | `NoVote` |
| 未显式指定、由内容检测估算 | `Heuristic` | `Heuristic` |

`Gte` 在 MRR 显示器上会转换为 `Max`。源码注释给出的理由是，滚动和动画更看重平滑度，而 MRR 做不到 ARR 那样在同一个模式内平滑改变渲染节拍。

Java 公共常量 `FRAME_RATE_COMPATIBILITY_AT_LEAST` 进入原生图层后，对应这里的 `Gte` 语义。应用层名称与选择器内部枚举不同，我们读取系统跟踪或状态转储时要按照这张表转换。

#### 3.2 游戏模式干预的优先级

游戏模式的两个值保存在 `LayerHistory::mGameFrameRateOverride`，每个 UID 对应一个系统干预帧率和一个游戏默认帧率。活动图层按以下优先级选择帧率意见：

1. 有效的游戏模式干预值；
2. 在该显示器上有效的应用帧率投票，或 `Default`、`NoPreference` 以外的有效类别；
3. 游戏默认帧率；
4. 其余仍有效的投票，例如 ARR 上的 `NoPreference`；
5. 没有可用意见时恢复普通内容检测。

这可以解释游戏请求 90 fps、系统却稳定给出 60 fps 的情况。若设备配置了 FPS 限速干预，平台侧意见会优先于应用投票。排障时我们应同时检查游戏模式、应用请求和当前渲染帧率。

### 4. 按投票类型分支评分

旧资料常把 `RefreshRateSelector` 简化为“计算目标值与候选值的距离，再累加所有图层的分数”。实际代码按照投票类型进入不同分支，距离分只适用于其中一部分。

比如同样请求 60 fps，`ExplicitGte` 关心候选是否达到下限，`ExplicitExact` 还要看设备能否按内容覆盖应用帧率。两者得分的差别可以从 [`calculateLayerScoreLocked()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp#526) 开始查。

#### 4.1 距离分的含义

`calculateDistanceScoreLocked(reference, refresh)` 会先用两个帧率中的较小值除以较大值，再对比值求平方：

`score = (min(reference, refresh) / max(reference, refresh))²`

结果位于 0 到 1 之间。两个帧率相等时结果为 1，偏离越大，分数越低。这个平方距离函数用于 `Max` 和 `ExplicitGte` 未达到下限时的评分。`ExplicitCategory` 在类别范围外调用 `calculateNonExactMatchingDefaultLayerScoreLocked()`，先按显示周期对齐再计算比例，和平方距离公式是两套算法。

`android-17.0.0_r1` 的 `getFrameRateCategoryRange()` 将 `Low`、`Normal`、`High` 分别映射到 48 Hz～120 Hz、60 Hz～120 Hz、90 Hz～120 Hz。它们是选择器的内部评分范围；源码仍保留 `TODO(b/293651105)`，计划把这套映射提取为 OEM 可配置项，这个计划在当前源码里还没有实现。评分范围与 `Display.getSuggestedFrameRate()` 返回的设备建议值，我们也要分开看。

#### 4.2 各类投票的评分规则

下表按投票类型列出评分分支的主要行为。

| 投票类型 | Android 17 的主要行为 |
|---|---|
| `ExplicitCategory` | 候选落入类别范围时得 1 分；落在范围外时按边界做非精确匹配；`HighHint` 用作触摸升频提示 |
| `Max` | 候选越接近应用请求集合的最高渲染帧率，距离分越高 |
| `ExplicitExact` | 支持内容帧率覆盖时，目标帧率的整数倍可以得分；不支持时只接受除数 1 |
| `ExplicitGte` | 达到或高于目标时基础匹配分为 1，低于目标时按距离降分；最终得分还受通用匹配惩罚影响 |
| `ExplicitDefault` | 可以接受非整数倍，但会按节拍匹配质量降分 |
| `ExplicitExactOrMultiple`、`Heuristic` | 优先匹配整数倍。非整数倍时，符合条件的分数帧率对及其倍数可得 0.8 基础分，其他情况按周期余数和拟合次数计算，迭代上限为 10 |
| `Min`、`NoVote` 或类别 `NoPreference` | 在常规逐图层评分循环中跳过，并由专门分支处理；`NoPreference` 是帧率类别，不是第十种投票类型 |

走通用整数倍或非精确匹配分支时，跨组的非无缝候选乘以 `0.95`，非精确匹配再乘以一个 `0.95`；前面已返回的类别、`Max` 和 `ExplicitExact` 分支不统一乘这两项。焦点图层、允许的切换类型、主范围以及当前模式组和默认模式组，都可能使某个候选不参与该图层的评分。

每个图层的贡献是 `layer.weight × layerScore`，也就是图层权重乘以该候选在此图层上的得分。

以 59.94 fps 内容和 60 Hz 候选为例，二者的比值偏离 1 超过 `getFrameRateDivisor()` 的容差 `0.0009`，所以不会直接拿整数倍的分数。非整数倍分支先检查低于 60 Hz 的特殊限制，再看候选与请求之比是否至少为 `0.75`，以及是否符合 `1000/1001` 分数帧率对或其倍数关系。这里的 0.8 是乘惩罚系数和图层权重之前的分数。

`frameRateMultipleThreshold` 有两处比较。先看图层：阈值非零时，只有 `ExplicitExactOrMultiple` 或 `Heuristic` 图层的请求值低于 `frameRateMultipleThreshold / 2`（整数除法），才暂存它的分数。按源码的 120 Hz 阈值示例，24 fps 进入暂存分支，60 fps 刚好等于一半，不进入。

再看物理模式峰值。选择器先不计暂存分数，找出得分最高的候选。如果它的峰值已经达到阈值，就把暂存分数全部加回；否则只给峰值低于阈值的候选加回暂存分数。

分数相同时的选择有规则可循：

- 没有 `Max` 投票时，平分候选倾向较低渲染帧率；
- 存在 `Max` 投票时，平分候选按高帧率优先；
- 没有图层得到有效分数时，选择器还会尝试保留当前配置，或回到主范围。

#### 4.3 评分前后的全局信号

`getRankedFrameRatesLocked()` 按下面的源码顺序检查提前返回条件；命中前面的分支后，就不会继续检查后面的条件：

- 旧的跟随屏分支在 `pacesetterFps` 有效时，尝试用跟随屏的模式峰值匹配基准屏选出的渲染帧率，匹配成功就返回；
- `powerOnImminent` 选择当前组的最高候选；
- 有触摸且没有显式投票时直接选择高候选；
- 没有触摸、处于空闲且不满足“单值主范围 + 显式投票”例外时选择低候选；
- 没有图层或全部为 `NoVote` 时，选择当前锚点组的高候选；
- 图层仅包含类别 `NoPreference` 和 `NoVote`，且至少有一个 `NoPreference` 时，保留活动的 `FrameRateMode`；
- 图层仅包含 `Min` 和 `NoVote`，且至少有一个 `Min` 时，选择低候选。

这里的低候选不一定是列表中的最低 fps。`rankFrameRates()` 做升序排名时，按物理模式优先保留不低于 60 fps 的最低候选；该模式没有这样的值时，保留它最高的可选帧率。`Min` 分支还会检查是否只允许在当前模式内平滑调整。

`HighHint` 不计入提前返回时的显式投票数。同一 UID 没有 `ExplicitDefault` 时，它才会触发应用侧的升频判断。评分后，全局触摸升频还要求没有 `ExplicitDefault`，并受精确值、类别等投票组合限制。非 VRR 显示器的主物理范围只有一个值时，代码会在这一步前返回；源码仍有 `TODO(b/364651864)`，要评估这个单值判断是否合适。

“触摸一律 120 Hz”“空闲一律最低 Hz”这样的概括与源码不符：两种信号还要经过策略、模式组、显式投票、显示器类型和候选集合的约束。

### 5. 多显示器与节奏基准显示器

Scheduler 会为多个物理显示器生成选择结果。节奏基准显示器（pacesetter）提供全局调度参照；跟随显示器能否独立选择，取决于 `follower_arbitrary_refresh_rate_selection_combined` 等平台配置。

`Scheduler::chooseDisplayModes()` 传给跟随屏的是基准屏排名第一的 `FrameRateMode::fps`，不是基准屏物理模式的峰值。旧路径先在跟随屏的活动组内按峰值匹配；组内没有结果时，`rankFrameRates()` 会去掉组限制重试，不再沿用原来的匹配谓词。只有返回列表仍为空，选择器才继续后面的分支。开启上述开关后，跟随屏使用自己的全局信号，跳过这次优先匹配。分析投屏、桌面模式或双屏设备时，应分别记录：

- 每个显示器的物理 ID、活动模式 ID 和组；
- 哪块显示器是节奏基准；
- 各显示器的 `ActiveModeFps` 和 `RenderRateFps`；
- 每个显示器自己的送显栅栏和 FrameTimeline。

解释外接屏时，我们要用它自己的 VSYNC 或送显栅栏，默认屏的那一条说明不了外接屏。

### 6. `DisplayModeController` 怎样执行选择结果

#### 6.1 `DesiredModeAction` 表示本次调用要执行的动作

`DisplayModeController::setDesiredMode()` 返回四种动作：

| 动作 | 触发条件概括 | SurfaceFlinger 的处理 |
|---|---|---|
| `None` | 模式 ID 与渲染帧率都不需要变化 | 不安排切换 |
| `InitiateRenderRateSwitch` | 模式 ID 不变，只改变 `FrameRateMode::fps` | 更新 Scheduler 的渲染帧率与相位配置，按需发送事件 |
| `MergeDisplayModeSwitch` | 已有目标请求，新的请求可合并 | 更新目标；启用模式设置状态机时重新同步到峰值渲染帧率 |
| `InitiateDisplayModeSwitch` | 未命中前三种分支，例如模式 ID 改变、强制执行，或 pending 状态阻止直接更新 | 安排合成、重同步硬件 VSYNC、调制 VSYNC，并标记模式切换待处理 |

这四个值是 `setDesiredMode()` 对本次调用返回的动作分类，调用方不必依次经过它们。表中的渲染帧率分支还要求 `force` 为 false；启用 `modeset_state_machine` 后，还要求 `pendingModeOpt` 为空且目标与当前分辨率匹配。已有 desired 请求会优先尝试合并，所以这次调用返回哪个动作，我们还要看有没有待合并的请求，单凭 mode ID 相同判断不了。

合并请求时，新目标会继承旧请求的 `emitEvent` 和 `force` 标志。启用 `modeset_state_machine` 后，还要求新目标与已有 `desiredModeOpt` 分辨率相同。真正发起物理切换前，控制器会暂时把当前模式的渲染帧率恢复到峰值，让下一帧尽早进入调度。此时看到 `RenderRateFps` 先升高，只是这一步准备留下的痕迹，目标模式是否已经生效，要另看完成阶段的记录。

#### 6.2 两条 Composer 与 HWC 路径

未启用批量提交时，`initiateModeChange()` 根据 Composer 能力选择以下路径：

- 不支持 DisplayCommand 模式设置时：调用 `setActiveModeWithConstraints()`，由 HAL 返回 `VsyncPeriodChangeTimeline`（VSYNC 周期变更时间线）；
- 支持 DisplayCommand 模式设置时：调用 `setDisplayMode()`；调用成功后，SurfaceFlinger 在该分支把 `refreshRequired` 设为 `false`，并把 `newVsyncAppliedTimeNanos` 设为当前 `systemTime()`。

源码中的“立即”只描述 SurfaceFlinger 在 DisplayCommand 成功分支中的状态处理，外推不到“面板像素会在固定帧数内完成响应”。另一条路径的时间线由厂商 HAL 提供，AOSP 同样没有统一规定 1～3 帧的切换延迟。

`initiateModeChange()` 把 `OK` 映射为 `Changed`，把 `FAILED_TRANSACTION` 映射为 `Rejected`，其他错误返回 `Aborted`。HAL 调用失败时，新状态机清除 `pendingModeOpt`，旧分支则把 `isModeSetPending` 设为 `false`。

目标一直没有变成 active 时，我们先查 [`SurfaceFlinger::initiateDisplayModeChanges()`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp#1791) 收到了哪个结果。只有 `Changed` 才会把时间线交给 Scheduler，按 `refreshRequired` 选择直接完成或等待刷新帧。`Rejected` 和 `Aborted` 都会清除 Scheduler 的待处理标记，前者还会通知 `onDisplayModeRejected()`。这两种情况继续等 present fence 找不到原因。

#### 6.3 完成模式切换时的状态更新

启用新状态机时，单参数重载 `finalizeModeChange(displayId)` 取出待处理请求，按以下条件更新状态并返回结果：

- 比较旧活动模式与待处理模式的分辨率；
- 更新选择器的活动模式 ID 与渲染帧率；
- 更新 `ActiveModeFps` 和 `RenderRateFps` 系统跟踪计数器；
- 分辨率相同返回 `RefreshRateChange`；
- 分辨率不同返回 `ResolutionChange`；
- 显示器、待处理请求或模式 ID 不合法时返回 `NoModeChange`。

分辨率切换还需要 DisplayManager 配合提交显示尺寸事务。`setDesiredMode()` 已经执行，分辨率事务、VSYNC 模型更新和应用事件通知未必都已完成。

### 7. UID 帧率覆盖与游戏模式使用不同的数据通路

`FrameRateOverrideMappings` 有两个映射表：

- `mFrameRateOverridesFromBackdoor`：由 `setPreferredRefreshRateForUid()` 写入。SurfaceFlinger 内部事务 1039 可以触发它，源码将这类直接写入路径称为 backdoor，值为 0 表示删除。
- `mFrameRateOverridesByContent`：由 `RefreshRateSelector::getFrameRateOverrides()` 根据当前内容需求计算，再通过 `updateFrameRateOverridesByContent()` 整表替换。

查询某个 UID 时，内部接口直接写入的值优先。设备不支持内容帧率覆盖时，根据内容计算的映射表不会对外生效。

Perfetto 的 `FrameRateOverride <uid>` 计数器由 `RefreshRateSelector::getFrameRateOverrides()` 在内容评分分支写入，记录的是算出的内容覆盖值。它没有经过 backdoor 优先合并，所以该 UID 的最终生效值要以合并后的结果为准；后续没有生成覆盖时，这条路径也不会自动写零。排查时应同时核对 `dumpsys SurfaceFlinger` 中 `FrameRateOverrides` 下的 `setFrameRate` 与 `Backdoor` 两组记录，再用应用回调或 VSync 间隔确认实际节奏。[源码：FrameRateOverrideMappings.cpp](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameRateOverrideMappings.cpp) 给出了查询优先级与转储分组。

内容帧率覆盖以 Scheduler 选中的 `FrameRateMode::fps` 作为 `displayRefreshRate`，按 UID 选择能整除这个节拍的应用回调帧率。例如，选中 120 fps 时可以按二分频得到 60 fps 回调。ARR 下这里的输入是选定的渲染节拍，面板 TE 基准频率并不直接适用。MRR 分支不会给出低于 30 fps 的覆盖值。ARR 分支会从应用请求候选中保留能整除该输入帧率的值。某个 UID 含有 `Max` 或 `Heuristic` 图层、满足触摸升频条件，或者没有可评分意见时，也可能不生成覆盖值。

游戏模式干预值和游戏默认帧率走的是另一条路：它们进入 `LayerHistory` 改变图层投票，再间接影响模式排名和后续的内容帧率覆盖计算，本身并不写入这两个映射表。把两者看成同一张 UID 表，就会混淆显示模式选择与应用回调限频。

<!-- gracker-diagram: ch02-02-uid-override-paths -->
![游戏干预投票与 UID 回调覆盖经过不同通路](../../assets/diagrams/ch02/ch02-02-uid-override-paths.png)

图：游戏干预先进入 LayerHistory 改变投票；内容计算结果才可更新按 UID 的内容覆盖表。内部接口直接写入的覆盖表是另一条路径，查询时优先。120 Hz 显示配合 60 fps 应用回调只是可能结果，还需满足覆盖能力与内容条件。

### 8. 内核空闲计时器

内核空闲计时器用于在显示长时间没有更新时触发更低的刷新节奏；具体能否降频以及降到哪里由设备实现。`DisplayModeController` 支持两种配置通道：

- `HwcApi`：调用 Composer `setIdleTimerEnabled(displayId, timeout)`；
- `Sysprop`：通过系统属性 `graphics.display.kernel_idle_timer.enabled` 开关该能力。

`RefreshRateSelector::getIdleTimerAction()` 里的 `deviceMinFps` 取自默认模式所在组的最低模式，比较的是物理模式峰值。它按以下条件决定是否开启计时器：

- 设备最低值低于策略最低值：关闭，避免内核把刷新率降到策略不允许的值；
- 策略最低值与最高值指向同一模式：只有主物理范围最低值低于设备最低值时开启，否则关闭；
- 其他情况开启。

`VSyncReactor::onDisplayModeChanged()` 还明确排除了带 VRR 配置的模式：内核空闲计时器只在 `mSupportKernelIdleTimer && !modePtr->getVrrConfig()` 时参与周期切换。

通用内核 `android17-6.18-2026-06_r6` 提供 DRM 原子提交、垂直消隐、dma-fence 等通用机制；上述系统属性对应的显示驱动行为则因设备而异。属性由谁监听、能够降到哪个面板模式、切换是否闪屏、可以节省多少功耗，都要检查厂商 Composer、显示 HAL 和内核驱动。AOSP 这段代码能说明的是控制入口与策略保护条件。

状态转储或系统跟踪中的内核空闲计时器状态变化，说明的是 SurfaceFlinger 已按照 `RefreshRateSelector::getIdleTimerAction()` 选择 HWC API 或系统属性通道；设备是否已经实际降频，我们仍需结合厂商 HAL、面板驱动或实测的送显与功耗数据判断。

### 9. 应用怎样表达需求

#### 9.1 Java `Surface.setFrameRate()`

下面的 API 31+ 游戏示例表示：“这个 `Surface` 偏好 60 fps，并且能够适应系统选择的其他帧率。”

```java
surface.setFrameRate(
        60f,
        Surface.FRAME_RATE_COMPATIBILITY_DEFAULT,
        Surface.CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS);
```

游戏通常用 `DEFAULT`，再通过 `Choreographer`、Swappy 或引擎自身的帧节奏机制控制提交频率。普通 UI 优先使用 View 的类别投票；API 36 起，独立 UI Surface 需要表达帧率下限时用 `AT_LEAST`。

下面示例用于 24 fps 固定帧率视频：

```java
surface.setFrameRate(
        24f,
        Surface.FRAME_RATE_COMPATIBILITY_FIXED_SOURCE,
        Surface.CHANGE_FRAME_RATE_ALWAYS);
```

`FIXED_SOURCE` 告诉系统，24、48、72、96、120 Hz 这类整数倍频率通常更有利于稳定播放。`ALWAYS` 允许发生可能黑屏或闪烁的非无缝切换，适合切换收益足以抵消干扰的长视频；列表页中的短视频预览通常更适合 `ONLY_IF_SEAMLESS`。

视频暂停或播放结束后，若 `Surface` 仍可见但已停止提交 buffer，应在 API 34 及以上调用 `surface.clearFrameRate()`，或传入帧率 0 清除旧请求；改作其他用途时按新内容更新请求。Surface 已销毁，或因切换应用而隐藏时，无需额外清除。

[`Surface.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java#1228) 里有受功能开关控制的 `Surface.FrameRateParams`，但 [API 37 公开 SDK](https://android.googlesource.com/platform/prebuilts/sdk/+/android-17.0.0_r1/37.0/public/api/android.txt) 不包含这个类和对应重载。`TODO(b/362798998)` 说明传递逻辑还没完成：固定源帧率非零时传这个值，否则只传期望最小值，最大值没有传给 `nativeSetFrameRate()`。普通应用应使用公开的两参数或三参数重载；要指定完整区间，目前靠这个类还做不到。

#### 9.2 NDK `ANativeWindow`

原生图形缓冲区生产者也可以提交帧率提示。下面的示例要求设备运行 API 31 或更高版本，并使用声明了该接口的 NDK 头文件 `<android/native_window.h>`：

```cpp
ANativeWindow_setFrameRateWithChangeStrategy(
        window,
        60.0f,
        ANATIVEWINDOW_FRAME_RATE_COMPATIBILITY_DEFAULT,
        ANATIVEWINDOW_CHANGE_FRAME_RATE_ONLY_IF_SEAMLESS);
```

API 30 只能用不带切换策略的 `ANativeWindow_setFrameRate()`。API 31 起可以用上面的 `ANativeWindow_setFrameRateWithChangeStrategy()`，把 `frameRate` 设为 0 可清除请求。调用返回 0 表示成功，窗口、帧率或兼容性参数无效时返回 `-EINVAL`。即使成功，系统也不一定采用目标值，更不会自动限制应用提交缓冲区的速率。若窗口交给媒体编码器而非系统合成器，这个提示不起作用。

### 10. 24 fps、游戏和混合场景怎么读

#### 10.1 24 fps 视频

24 fps 视频在固定 120 Hz 上可以让每帧保持 5 个刷新周期，无须切换到 24 Hz。选择器还要考虑字幕、触摸、功耗策略、模式组和其他可见图层。Java 的 `Surface.setFrameRate()` 不返回受理结果：参数非法会抛出异常，部分原生错误只写日志。方法正常返回只说明这次调用没有抛出异常，请求是否已经生效，要另看系统侧记录。

即使活动模式选择正确，下面几种问题仍会造成视频卡顿：

- 解码器输出晚；
- 缓冲区时间戳错误；
- 队列中堆了过多旧帧；
- acquire fence 发出信号太晚，导致缓冲区尚不可读；
- 图层在目标锁存时刻尚未就绪。

我们排查时要把请求帧率、活动模式、渲染帧率、缓冲区时间戳、SurfaceFlinger 锁存和送显时间放到同一条时间线上。

#### 10.2 游戏

游戏需要同时查看目标 FPS、游戏模式干预、引擎帧节奏、BufferQueue 深度、GPU 完成时间和温控状态。开始运行时能够达到 120 fps，长时间运行后未必守得住；CPU、GPU 降频、内存带宽限制和厂商功耗策略都会改变应用生成帧的能力。

只有游戏缓冲区已经在截止时间前就绪，但仍在锁存、合成或送显阶段变晚时，我们才应把排查重点放到显示侧。若 acquire fence 已经晚到，高刷新率模式只能提供更多显示机会，补不回生产端错过的截止时间。

#### 10.3 UI + 视频 + 叠加层

混合场景里没有哪个图层能独占刷新率：视频图层的固定源投票、宿主 UI 的类别、浮层动画和触摸都会进入同一轮排名。焦点、可见性、图层权重、无缝切换要求和模式组共同决定每个候选是否得分。所以排障时我们要先确认当时有哪些图层可见，再去看播放器的调用参数。

### 11. Perfetto 与状态转储取证

下面的命令用于建立设备能力、当前策略和 SurfaceFlinger 内部状态的快照：

```bash
adb shell dumpsys display
adb shell dumpsys SurfaceFlinger
adb shell dumpsys SurfaceFlinger --displays
```

不同构建的状态转储文本会随功能开关和厂商补丁变化。所以我们读转储时按关键字搜索：活动模式、支持模式、主范围、应用请求范围、渲染帧率、帧率覆盖、`LayerHistory` 投票、`GameFrameRateOverrides`、内核空闲计时器和节奏基准显示器，行号在每个构建上都可能不同。

Perfetto 中至少关联这些记录：

| 证据 | 回答的问题 |
|---|---|
| `ActiveModeFps <displayId>` | 当前物理模式的 VSYNC 频率是否变化 |
| `RenderRateFps <displayId>` | Scheduler 采用的渲染节拍是否变化 |
| `PendingModeFps <displayId>` | 成功设置模式的请求写入了哪个目标 VSYNC 频率，不能据此判断请求是否仍在等待完成 |
| `HasDesiredMode <displayId>` | 控制器是否仍保留目标请求，旧路径可能在消费后才清理，不能据此判断 HWC 是否已受理 |
| `FrameRateOverride <uid>` | 内容评分算出的 UID 覆盖值；未合并优先级更高的 backdoor 值，也不能仅凭旧采样确认覆盖仍生效 |
| 图层投票与帧率类别 | 哪个可见图层推动了这次选择 |
| FrameTimeline 预期值与实际值 | 帧是否赶上当前调度预测 |
| 缓冲区时间戳、获取栅栏、锁存 | 生产者是否按时交付且内容可读 |
| 显示送显栅栏 | 本轮显示在 Android 用户态可观察的送显边界何时完成 |

`PendingModeFps` 在完成切换时不清零。判断切换起止要结合 Composer 结果和 `finalizeDisplayModeChange` 区间，详见前文[模式计数器的读数限制](#61-先看-android-17-的四组显示计数器)。

`ActiveModeFps` 不变而 `RenderRateFps` 改变，通常表示系统在同一个物理模式内调整了渲染节拍。成功设置模式时的计数器写入时刻，和面板的光学响应时刻是两回事。送显栅栏是 Android 显示栈中较靠后的时间参照，它也不等同于像素已经完成扫描或人眼已经看到画面。

推荐按下面的顺序检查一段异常：

1. 记录目标 Surface、UID、请求值、兼容性参数与切换策略。
2. 记录 DisplayManager 策略、候选模式、活动模式、渲染帧率和节奏基准显示器。
3. 标出投票变化、目标模式、待处理模式与完成切换的时间。
4. 对齐生产者入队、缓冲区时间戳、获取栅栏、锁存、FrameTimeline 和送显栅栏。
5. 游戏场景再补充游戏模式、温控、CPU 与 GPU 频率以及队列深度；视频场景再补充解码输出和播放时间戳。

这套顺序可以区分五类问题：候选选择不符合预期、请求没有在评分中胜出、切换尚未完成、生产端交付过晚，以及显示链路后段耗时过长。

### 12. 与 FrameTimeline 的关系

刷新率选择会改变候选渲染节拍、VSYNC 预测、回调间隔和可能采用的物理模式；FrameTimeline 则依据当前预测时间判断应用帧与显示帧是否按期。

两者的分工如下：

- 选择器选中 120 fps，生产者仍未必能每隔 8.33 ms 交付新缓冲区；
- FrameTimeline 标记迟到时，刷新率选择对不对还要另查；
- 显示帧的实际送显时间使用 HWC 和送显栅栏反馈，其中仍包含厂商显示路径；
- 模式切换期间要同时查看 VSYNC 周期切换、请求待处理状态、完成状态和 FrameTimeline，切换完成时间没有固定的几十毫秒一说。

FrameTimeline 的令牌、预期与实际 `SurfaceFrame`、`DisplayFrame` 和栅栏触发时刻，见 [2.12 Android 17 FrameTimeline、FrameTracer 与合成边界](12-android17-frametimeline-composition-boundary.md)。

### 13. 版本演进

各版本可确认的公开节点如下表。

| Android 版本 | 可确认的公开节点 |
|---|---|
| Android 11（API 30） | `Surface.setFrameRate()` 与 `ANativeWindow_setFrameRate()` 提供内容帧率提示 |
| Android 12（API 31） | 公共 API 增加帧率切换策略；NDK 增加带 `WithChangeStrategy` 后缀的版本 |
| Android 15 QPR1 | ARR 平台能力在满足 Composer3 与设备配置的硬件上进入系统路径 |
| Android 16（API 36） | `Display.hasArrSupport()` 公开报告当前显示器是否支持 ARR |
| Android 17（API 37） | `DisplayModeController`、`RefreshRateSelector`、图层类别与 ARR 候选以 `android-17.0.0_r1` 为准；源码中的 `FrameRateParams` 不在公开 SDK 内 |

表中描述各版本可确认的 API 或平台节点；具体设备从该版本起支持多大的刷新率范围，还要看面板、Composer HAL、厂商策略、系统功能开关和功耗配置。

延伸阅读：

- [Adaptive Refresh Rate](#自适应刷新率的输入与约束)：ARR 的 Composer3、预期送显时间与能力范围。
- [刷新率切换机制](#模式切换应用适配与抖动)：从策略到 HWC 模式切换的基础路径。
- [VSYNC、Scheduler 与 DisplayFrameRate](03-vsync-choreographer-sf-scheduling.md)：物理刷新率、渲染帧率和应用回调的关系。

### 14. 源码核查清单

平台源码统一为 `android-17.0.0_r1`：

- `frameworks/native/services/surfaceflinger/Display/DisplayModeController.{h,cpp}`
- `frameworks/native/services/surfaceflinger/Display/DisplayModeRequest.h`
- `frameworks/native/services/surfaceflinger/DisplayHardware/DisplayMode.h`
- `frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.{h,cpp}`
- `frameworks/native/services/surfaceflinger/Scheduler/LayerHistory.cpp`
- `frameworks/native/services/surfaceflinger/Scheduler/FrameRateOverrideMappings.cpp`
- `frameworks/native/services/surfaceflinger/Scheduler/include/scheduler/FrameRateMode.h`
- `frameworks/native/services/surfaceflinger/Scheduler/VSyncReactor.cpp`
- `frameworks/native/services/surfaceflinger/Scheduler/Scheduler.cpp`
- `frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp`
- `frameworks/native/libs/nativewindow/include/android/native_window.h`
- `frameworks/base/core/java/android/view/Surface.java`
- `frameworks/base/core/java/android/view/SurfaceControl.java`
- `frameworks/base/core/java/android/view/Display.java`

内核侧核对 `android17-6.18-2026-06_r6` 中的 DRM 垂直消隐、原子提交辅助函数、dma-fence 与 sync_file；厂商面板和 Composer 实现不在通用内核的结论范围内。

请求值我们必须结合缓冲区就绪时间、锁存、FrameTimeline 与 HWC 送显信息共同判断，刷新率选择结果本身说明不了单帧的情况。

### 常见误区

显示问题中常见的误判，是把内容帧率、渲染帧率和面板刷新率都称为“FPS”。源码至少区分下面五个量，其中前四个是频率，最后一个是某一帧的时间点：

| 名称 | 源码中的代表 | 含义 |
|---|---|---|
| 内容帧率 | `LayerRequirement::desiredRefreshRate` | 视频、游戏或 UI 图层希望采用的节拍，例如 24 fps、60 fps |
| 渲染帧率 | `FrameRateMode::fps` | Scheduler 给应用回调与合成调度采用的渲染节拍 |
| VSYNC 频率 | `DisplayMode::getVsyncRate()` | 当前物理模式对外描述的 VSYNC 基准频率 |
| 峰值刷新率 | `DisplayMode::getPeakFps()` | 该模式可用于送显的最高频率；有 VRR（可变刷新率）配置时由 `minFrameIntervalNs` 换算 |
| 本轮送显时间 | FrameTimeline 与送显栅栏 | 某一显示帧到达 Android 用户态可观察的显示完成边界的时间 |

`FrameRateMode` 把渲染节拍和物理模式放在同一个对象中：

- `fps` 是渲染帧率；
- `modePtr` 指向描述分辨率、VSYNC 频率和模式组等属性的 `DisplayMode`；
- 两个 `FrameRateMode` 即使引用同一个 `modePtr`，也可能因 `fps` 不同表示不同的调度结果。

例如，一块带有 VRR 配置的显示器可以保持同一个物理模式，同时把渲染帧率从 120 fps 调整为 60 fps。此时无须更换模式 ID，但 Scheduler 的调度节拍、VSYNC 回调频率和应用收到的帧率覆盖值仍可能变化。

## 版本与实现差异

下表列出各版本与帧率相关的平台变化。

| 版本 | 相关变化 |
|---|---|
| Android 11/API 30 | 引入面向应用的 frame-rate API；平台 MRR 路径使用带约束的活动配置切换 |
| Android 12/API 31 | 三参数 `setFrameRate()` 与 `getAlternativeRefreshRates()` 可表达切换策略和无缝候选 |
| Android 14/API 34 | `clearFrameRate()`；`preferredRefreshRate` 可接受任意目标刷新率 |
| Android 15 | 游戏默认刷新率策略变化，需要高刷新率的游戏应主动请求 |
| Android 15 QPR1 | 平台 ARR 支持进入公开版本边界 |
| Android 16/API 36 | `FRAME_RATE_COMPATIBILITY_AT_LEAST` 与 View 帧率分类能力扩展 |
| Android 17/API 37 | 源码锚点更新到 Android 17；保留 MRR 状态机，并与 ARR、View 帧率分类共同工作 |

旧版本的 MRR 设计仍有参考价值，但源码类名、trace 字段和厂商实现可能不同。分析具体设备时，我们应以 `android-17.0.0_r1` 和设备上的 Composer 与内核实现为准。

## 结论

帧率协作分为四层：

- 应用通过 View、Compose 或 Surface 表达内容需求；
- DisplayModeDirector 汇总系统约束并给出允许范围；
- SurfaceFlinger Scheduler 根据可见 Layer 的更新节奏选择 render rate/mode；
- DisplayModeController 在 MRR 路径上执行物理模式切换，Composer3 则在 ARR 路径上把 `frameIntervalNs` 和必要的 `notifyExpectedPresent` 提示交给显示硬件。

回到开头那帧：如果应用在自己的截止时间前已经交帧，沿 flow 关联的 DisplayFrame 却晚了，就继续查合成和送显。怀疑 120 Hz 切到 60 Hz 引起卡顿时，先核对模式 ID 和渲染节拍，分清 MRR 切换与同一配置内的调整，再看迟到发生在切换的哪一步。`setFrameRate()` 只负责表达偏好，提交时机仍要靠 Swappy 或引擎自己控制。

## 参考资料

- [AOSP：Adaptive refresh rate](https://source.android.com/docs/core/graphics/arr)
- [Android Developers：Optimize frame rate with adaptive refresh rate](https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate)
- [Android 17 `DisplayModeDirector.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/display/mode/DisplayModeDirector.java)
- [Android 17 `DisplayManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/display/DisplayManagerService.java)
- [Android 17 `Display.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Display.java)
- [Android 17 `DisplayInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/DisplayInfo.java)
- [Android 17 `View.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/View.java)
- [Android 17 `Window.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Window.java)
- [Android 17 `Surface.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Surface.java)
- [Android 17 `Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java)
- [Android 17 `SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)
- [Android 17 `Scheduler.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/Scheduler.cpp)
- [Android 17 `RefreshRateSelector.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp)
- [Android 17 `VsyncModulator.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/VsyncModulator.cpp)
- [Android 17 Composer3 `DisplayConfiguration.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayConfiguration.aidl)
- [Android 17 Composer3 `VrrConfig.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/VrrConfig.aidl)
- [Android 17 Composer3 `IComposerClient.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/graphics/composer/aidl/android/hardware/graphics/composer3/IComposerClient.aidl)
- [Android common kernel 17 6.18 `dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)
- [Android common kernel 17 6.18 `sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)
- [Android common kernel 17 6.18 `drm_vblank.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/gpu/drm/drm_vblank.c)
- [Perfetto：FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Perfetto Android 17 metric：`frames.sql`](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/metrics/sql/android/jank/frames.sql)
- [Android Frame Pacing Library](https://developer.android.com/games/sdk/frame-pacing)
- [Khronos：`vkQueuePresentKHR`](https://docs.vulkan.org/refpages/latest/refpages/source/vkQueuePresentKHR.html)
- [Android 17 `RefreshRateSelector.h`：ARR 帧率锚点与候选数量](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/RefreshRateSelector.h)

- [AOSP `DisplayModeController`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Display/DisplayModeController.cpp)
- [AOSP `SurfaceFlinger`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp)
- [AOSP `RefreshRateSelector`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp)
- [AOSP `LayerHistory`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/LayerHistory.cpp)
- [AOSP `HWComposer`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/DisplayHardware/HWComposer.cpp)
- [Composer3 `DisplayConfiguration.aidl`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayConfiguration.aidl)
- [Composer3 `DisplayCommand.aidl`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/DisplayCommand.aidl)
- [Composer3 `ActiveConfigCommand.aidl`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/ActiveConfigCommand.aidl)
- [Composer3 `IComposerClient.aidl`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/IComposerClient.aidl)
- [Composer3 `VsyncPeriodChangeConstraints.aidl`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/VsyncPeriodChangeConstraints.aidl)
- [Composer3 `VsyncPeriodChangeTimeline.aidl`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/VsyncPeriodChangeTimeline.aidl)
- [AOSP：Multiple refresh rate](https://source.android.com/docs/core/graphics/multiple-refresh-rate)
- [Android Developers：Frame rate](https://developer.android.com/media/optimize/performance/frame-rate)
- [Android Developers：`Surface.setFrameRate()`](https://developer.android.com/reference/android/view/Surface#setFrameRate(float,int,int))
- [Android Developers：`Display.Mode.getAlternativeRefreshRates()`](https://developer.android.com/reference/android/view/Display.Mode#getAlternativeRefreshRates())
- [Android Developers：Optimize refresh rates for games](https://developer.android.com/games/optimize/display-refresh-rate-change)
- [Android Developers：Adaptive refresh rate](https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate)
- [`android17-6.18-2026-06_r6`：DRM VBlank](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/gpu/drm/drm_vblank.c)
- [`android17-6.18-2026-06_r6`：DRM atomic helper](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/gpu/drm/drm_atomic_helper.c)
- [`android17-6.18-2026-06_r6`：DMA fence](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)
