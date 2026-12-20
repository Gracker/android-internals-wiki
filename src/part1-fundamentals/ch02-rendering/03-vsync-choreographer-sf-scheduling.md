---
title: VSync、Choreographer 与 SurfaceFlinger 调度
chapter: '2.3'
applicable_versions: Android 4.1 (API 16) - Android 17 (API 37)
last_verified: '2026-12-16'
last_source_verified_at: '2026-12-16T20:24:25+08:00'
last_idle_audit_at: '2026-11-03T10:40:31+08:00'
verification_scope_note: '静态核对 Android 17 的预测与分发、窗口首帧、帧时间与标识、积压恢复、合成与呈现反馈、选帧和 API 边界。内核只核对通用 DRM vblank 和调度入口；SQL 只检查表和列，不含厂商驱动、面板测量或实机 trace 验证。'
last_verified_against: AOSP android-17.0.0_r1 Scheduler/Choreographer/ViewRootImpl/HWUI/FrameTimeline/Composer3；kernel android17-6.18-2026-06_r6 DRM vblank 与 sched
confidence: high
sources:
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VSyncPredictor.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VSyncReactor.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VsyncSchedule.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/EventThread.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/MessageQueue.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VSyncDispatchTimerQueue.cpp
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java
- type: aosp
  path: frameworks/base/core/java/android/os/Looper.java
- type: aosp
  path: frameworks/base/core/java/android/os/CombinedMessageQueue/MessageQueue.java
- type: aosp
  path: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java
- type: aosp
  path: frameworks/base/core/java/android/os/LegacyMessageQueue/MessageQueue.java
- type: official
  path: https://source.android.com/docs/core/graphics/implement-vsync
- type: official
  path: https://developer.android.com/about/versions/16/features
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VsyncSchedule.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VSyncTracker.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VsyncConfiguration.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VsyncConfiguration.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VsyncModulator.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VsyncModulator.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/include/scheduler/VsyncConfig.h
- type: aosp
  path: frameworks/native/libs/gui/DisplayEventReceiver.cpp
- type: aosp
  path: frameworks/native/libs/gui/BitTube.cpp
- type: aosp
  path: frameworks/base/core/java/android/view/DisplayEventReceiver.java
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/aidl_api/android.hardware.graphics.composer3/3/android/hardware/graphics/composer3/DisplayConfiguration.aidl
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/aidl_api/android.hardware.graphics.composer3/3/android/hardware/graphics/composer3/VrrConfig.aidl
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/aidl_api/android.hardware.graphics.composer3/3/android/hardware/graphics/composer3/DisplayCommand.aidl
- type: kernel
  path: kernel/android17-6.18-2026-06_r6/drivers/gpu/drm/drm_vblank.c
- type: kernel
  path: kernel/android17-6.18-2026-06_r6/include/drm/drm_vblank.h
- type: official
  path: https://source.android.com/docs/core/graphics/arr
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: material
  path: Writer/rendering_pipelines/S01_rendering_types_overview.md
- type: material
  path: Writer/rendering_pipelines/S02_aosp_standard_type.md
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer
- type: aosp
  path: platform/frameworks/base/core/java/android/view/Choreographer.java
- type: aosp
  path: platform/frameworks/base/core/java/android/view/DisplayEventReceiver.java
- type: aosp
  path: platform/frameworks/base/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: platform/frameworks/base/graphics/java/android/graphics/HardwareRenderer.java
- type: aosp
  path: platform/frameworks/base/libs/hwui/renderthread/CanvasContext.cpp
- type: aosp
  path: platform/frameworks/base/core/java/android/view/FrameMetrics.java
- type: aosp
  path: platform/frameworks/base/core/java/android/view/Window.java
- type: aosp
  path: platform/frameworks/native/services/surfaceflinger/Scheduler/EventThread.cpp
- type: aosp
  path: platform/frameworks/native/libs/gui/DisplayEventReceiver.cpp
- type: aosp
  path: platform/frameworks/native/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  path: platform/frameworks/base/core/java/android/app/ActivityThread.java
- type: aosp
  path: platform/frameworks/base/core/java/android/view/WindowManagerGlobal.java
- type: aosp
  path: platform/frameworks/base/services/core/java/com/android/server/wm/WindowManagerService.java
- type: aosp
  path: platform/frameworks/base/services/core/java/com/android/server/wm/WindowState.java
- type: article
  path: 技术文章/source/juejin-android/2026-08-31-76788792-Android显示流程从onResume到像素上屏.md
- type: kernel
  path: kernel/common/kernel/sched/core.c
  ref: android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/kernel/sched/fair.c
  ref: android17-6.18-2026-06_r6
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer.FrameData
- type: official
  path: https://developer.android.com/reference/android/view/Choreographer.FrameTimeline
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: official
  path: https://developer.android.com/develop/ui/compose/phases
- type: research
  path: Writer/rendering_pipelines/S01_rendering_types_overview.md
- type: research
  path: Writer/rendering_pipelines/S02_aosp_standard_type.md
- type: research
  path: DeepResearch/2026-05-17-surfaceflinger-vsync-scheduler-frame-rate.md
- type: official
  path: https://source.android.com/docs/core/graphics/frame-pacing
- type: official
  path: https://developer.android.com/media/optimize/performance/frame-rate
- type: official
  path: https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/Scheduler.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: frameworks/base/core/java/android/view/Display.java
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.h
- type: aosp
  path: frameworks/native/libs/gui/include/gui/JankInfo.h
- type: official
  path: https://developer.android.com/reference/android/view/Display
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VSyncPredictor.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VSyncDispatch.h
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/FrameInfo.java
- type: aosp
  path: frameworks/base/libs/hwui/renderthread/DrawFrameTask.cpp
- type: aosp
  path: frameworks/base/core/java/android/view/Surface.java
- type: aosp
  path: frameworks/base/core/java/android/view/View.java
- type: aosp
  path: frameworks/base/core/java/android/view/SurfaceControl.java
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/LayerHistory.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/DisplayHardware/HWComposer.cpp
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueCore.cpp
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueProducer.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/FrontEnd/TransactionHandler.cpp
- type: aosp
  path: frameworks/native/libs/gui/DisplayEventDispatcher.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/SurfaceFlingerDefaultFactory.cpp
- type: aosp
  path: hardware/libhardware/include_all/hardware/hwcomposer2.h
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/aidl_api/android.hardware.graphics.composer3/3/android/hardware/graphics/composer3/IComposerClient.aidl
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/IComposerClient.aidl
- type: aosp
  path: hardware/interfaces/graphics/composer/aidl/android/hardware/graphics/composer3/VrrConfig.aidl
- type: aosp
  path: external/perfetto/src/trace_processor/importers/proto/frame_timeline_event_parser.cc
tags:
  - vsync
  - dispsync
  - choreographer
  - surfaceflinger
  - phase-offset
  - arr
  - rendering
  - vsyncschedule
related_chapters:
- '2.1'
- '2.4'
- '2.9'
- '3.1'
- '8.1'
- '8.2'
- '2.2'
- '13.12'
- '14.10'
status: finalized
last_rework_at: '2026-12-16T17:40:43+08:00'
last_body_apply_at: '2026-08-31T09:53:10+08:00'
last_review_finalize_at: '2026-12-16T20:27:09+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part1-fundamentals/ch02-rendering/25-choreographer-buffer-stuffing-recovery.md
- src/part1-fundamentals/ch02-rendering/03-vsync.md
- src/part1-fundamentals/ch02-rendering/04-choreographer.md
- src/part1-fundamentals/ch02-rendering/23-vsync-scheduler-displayframerate.md
---

# VSync、Choreographer 与 SurfaceFlinger 调度

`doFrame()` 按时跑完了，这一帧就能按时上屏吗？还得看 buffer 什么时候就绪，SurfaceFlinger 有没有选中它，显示侧什么时候呈现。VSync 提供显示时间基准，Choreographer 安排应用侧的帧回调，SurfaceFlinger Scheduler 决定合成节奏和显示帧率。我们把这几段时间线对齐，才能看出一帧晚在哪里。

> 源码基线：AOSP `android-17.0.0_r1`（API 37）；内核 `android17-6.18-2026-06_r6`。

## VSync 来源、时间线与分发

### VSync 分析模型

VSync 在 Android 里担了两件事：一是提供或校准显示设备的时间节奏，二是围绕预计呈现时刻，为 App 和 SurfaceFlinger 安排唤醒时间。我们平时分析帧问题，重点在后者，本章的排查方法也主要围绕这条线展开。

读 trace 时，我们从目标呈现时刻往前算。系统用硬件 VSync 样本和可用的 present fence 校准预测模型，再扣除工作和就绪预算，分别安排 App 和 SurfaceFlinger（SF）唤醒。App 收到回调时，屏幕未必正好开始扫描。主线程什么时候进入 `doFrame()`、这一帧什么时候呈现，要分别查。

把这几个时刻标到同一条时间轴上：

| 时刻 | 回答的问题 | 常见证据 |
|------|------------|----------|
| 显示时序样本 | 显示设备当前按什么节奏运行 | HWC VSync callback、TE、DRM vblank、present fence |
| App wakeup | App 应在何时开始生产目标帧 | App Expected 起点；用 `Choreographer#doFrame` 对照实际执行 |
| SF wakeup | SF 应在何时开始处理目标显示帧 | SF Expected 起点；用 `VSYNC-sf` 和 SF 主线程对照 |
| present | 本轮合成何时到达显示栈的呈现边界 | 有效的 present fence（呈现同步信号）、SF DisplayFrame 的呈现记录 |

这几个时刻可能挨得很近，也可能相隔一个或多个显示周期。比如 `VSYNC-app` 已经跳变，主线程却迟迟没进 `doFrame()`，我们先查事件有没有发给这个进程，再查它的 Looper 和 CPU 调度。

---

### 一、VSync 为什么能避免画面撕裂

#### 1.1 撕裂发生在哪里

显示控制器按固定扫描顺序逐行读取一幅图像。扫描途中如果数据源换成了下一幅，同一次扫描就会混进两帧的画面：一部分来自旧帧，一部分来自新帧，这就是画面撕裂。

怎么才能避免扫描中途换图？显示系统留了一段专门的窗口：垂直消隐区（Vertical Blanking Interval，VBlank）。它来自栅格扫描时序，表示上一帧有效扫描结束到下一帧有效扫描开始之间的区间。传统显示系统就在消隐区间里更新扫描输出配置，把换图动作挡在有效扫描之外。

#### 1.2 VSync、VBlank 与 TE 的分层

这几个术语经常被混写，我们先按所在层把它们分开：

| 术语 | 所在层 | 准确含义 |
|------|--------|----------|
| VBlank | 显示控制器/扫描时序 | 一次垂直消隐区间；DRM/KMS 可围绕它维护计数与事件 |
| TE | Panel 接口 | Panel 用来提示安全更新窗口或扫描节奏的撕裂效应（Tearing Effect）信号 |
| HWC VSync callback | Composer HAL | HWC 向 SurfaceFlinger 报告的时间戳事件 |
| App/SF VSync | Android 调度 | Scheduler 依据预测模型安排的客户端或 SF 唤醒 |

设备拿到底层时间基准的路径有好几条：panel TE、显示控制器中断，或厂商自己的实现，都可以先拿到时间点，再由 HWC（Hardware Composer，硬件合成器）上报给 framework。“屏幕引脚产生 GPIO（通用输入输出）中断”只是其中一种，其余实现各有各的来源。DRM/KMS 是 Linux 内核的显示设备与模式设置框架，DRM VBlank 只对走这套驱动路径的设备成立，其余设备的时间基准怎么来，由厂商实现决定。

#### 1.3 现代 Android 的多 buffer 体系

双缓冲是理解撕裂的入门模型：一块缓冲供显示读取，另一块供生产者写入，到了安全窗口就交换角色。现代 Android 里的对象要多得多：

- 每个可独立提交内容的 Surface 通常有自己的 BufferQueue（连接生产者与消费者的缓冲区队列）或等价队列；
- App、视频解码器、Camera、游戏引擎等生产各自的 buffer（图像缓冲区）；
- SurfaceFlinger 从多个 layer 选择可用内容并组织合成；
- SF 和 HWC 协商合成方式。采用 device composition 的图层交给设备合成。需要 client composition 的图层通常由 SF 用 GPU 合成到 client target；
- 显示控制器可以通过多个硬件 plane 叠加输出，输入也可以包含 client target。

在这个体系里，VSync 给 buffer 生产、latch（接收 buffer）、合成和 present 提供时间约束；交换发生在各自的队列里，没有一个全局统一的缓冲交换时刻。某个 App 的 buffer 未就绪时，SurfaceFlinger 可能继续使用旧内容，其他 layer 仍可正常更新。

---

### 二、理解“HW-VSync → SF-VSync → App-VSync”

#### 2.1 三级信号是一张教学图

早期资料常用三条周期信号解释相位：

- `HW_VSYNC`：硬件显示节奏；
- `VSYNC` 或 App VSync：应用开始处理输入、动画和绘制；
- `SF_VSYNC`：SurfaceFlinger 开始 latch 与合成。

这张图把“App 和 SF 要在呈现前预留时间”讲对了，但箭头 `HW-VSync → SF-VSync → App-VSync` 容易让人以为：App/SF 每次都由刚刚到达的硬件中断逐级转发，三条信号也一直保持同一周期和固定相位。

在 Android 17，Scheduler 维护预测模型。SF 进程里负责向 App 分发事件的 EventThread 和驱动 SF 主线程的 MessageQueue 分别向 Dispatch 注册回调，按各自的预算唤醒。ARR（Adaptive Refresh Rate，自适应刷新率）还允许 TE/VSync 频率与内容呈现频率不同。

#### 2.2 组件关系

下面这张图按数据和调度方向组织组件：

<!-- gracker-diagram: ch02-03-predict-dispatch-feedback -->
![显示反馈校准模型，App 与 SF 分别定时唤醒](../../assets/diagrams/ch02/ch02-03-predict-dispatch-feedback.png)

图：VSyncReactor 接收适用的硬件样本和 present fence，VSyncPredictor 维护预测；Dispatch 用各注册项的预算安排 App 与 SF 回调。present fence 可以反馈校准，两条调度路径都不必逐次转发硬件脉冲。图中 SF 一侧画的是需要合成的情况。

BitTube 用一对本地 socket 传递事件。申请下一次 VSync 可以走 Binder，事件返回时由 `DisplayEventReceiver` 从 BitTube 读取。

`VsyncSchedule` 是这组对象的容器。`VsyncSchedule.h` 明确把它定义为与某个物理显示的硬件 VSync 同步的 `IVsyncSource`，内部持有：

- `VSyncTracker`：当前实现是 `VSyncPredictor`，负责预测；
- `VsyncController`：当前实现是 `VSyncReactor`，负责接收硬件样本和 present fence；
- `VSyncDispatch`：当前实现是 `VSyncDispatchTimerQueue`，负责定时分发。

每个物理显示都有自己的时序状态，所以多显示场景下，我们按屏分别建立时间线。

---

### 三、下一次 VSync 的预测

#### 3.1 默认模型：有限历史样本加线性回归

`VsyncSchedule::createTracker()` 在普通模式下创建 `VSyncPredictor`，参数是：

- 环形缓冲的容量：20 个样本；
- 拟合所需样本数的初始配置：6；
- 相位校验、近重复样本判断与拟合周期校验的容差：20%。

这里最容易读错的是 6。`getMinSamplesRequiredForPrediction()` 没有拿到渲染帧率时沿用配置值；拿到后，先算 200 ms 里能放下几个完整渲染周期，再把结果限制在 3 到 6 之间。这条规则针对普通模式。举个例子，假设渲染帧率是 20 fps，一个周期 50 ms，门槛就是 4 个样本。

`validate()` 检查时间戳相位并排除近重复样本。进入拟合时，预测器只统计距新样本不超过 200 ms 的历史样本。数量不足，仍可用理想周期预测；数量够了，才对 VSync 序号和时间戳做线性回归。斜率给出估计周期，截距相对于最老的有效样本计算。

所以，排查时要分清三个数：环形缓冲里存了几个样本、这次回归能用几个、当前帧率下需要几个。`needsMoreSamples()` 比较的是缓冲中的样本总数与动态门槛，`addVsyncTimestamp()` 决定是否拟合时看的是时间窗口内的样本数。

这套模型要回答的只有一个问题：

> 从给定时刻往后，哪个时刻最适合作为下一次目标 VSync？

预测模型只负责算时间点；生成图像、补帧这些事都在它之外。

#### 3.2 ARR 的单样本预测分支

`createTracker()` 创建预测器时会检查三个条件：

- 当前 mode（显示模式）带有 VRR/ARR 配置。VRR 是可变刷新率硬件能力，ARR 是 Android 的自适应刷新率机制；
- SF 认为 present fence 可靠，且没有配置为忽略它，即启用了 `kPresentFences`；
- `use_last_vsync_predict` 特性开启。

三项同时满足，历史容量和门槛都设为 1。预测器以最近一次有效脉冲为基准，按理想周期外推。普通模式刚开始采样时也可能只有一个样本。要区分这两种情况，可以按 display ID 查创建时的日志：`Using one sample prediction mode` 或 `Using default prediction mode`。

#### 3.3 为什么硬件 VSync 会开关

持续接收硬件回调会增加唤醒和功耗。模型稳定后，`VSyncReactor` 可以告诉 `VsyncSchedule` 当前不再需要更多硬件样本，系统随后关闭 HWC VSync；发生 mode 切换、模型漂移（预测逐渐偏离真实时序），或需要重新校准时，再开启采样。

进入周期过渡时，`VSyncReactor` 暂时忽略 present fence，用硬件 VSync 确认周期。看到硬件回调变密，先从 `dumpsys SurfaceFlinger` 查 `mPeriodConfirmationInProgress` 和 `mMoreSamplesNeeded`。具体比较条件见后文「VSyncReactor 如何决定重新采样」。

硬件 VSync 状态有三种：`Enabled`、`Disabled`，以及 `Disallowed`（当前条件下禁止启用）。present fence 是否参与模型、kernel idle timer（内核空闲状态定时器）、外部显示和设备配置都会影响采样策略。硬件 VSync 持续开启，说明的只是当前实现仍在请求样本；要判断是不是驱动问题，还要结合控制器状态和设备配置一起看。

#### 3.4 present fence 的语义

SF 从 HWC 取回各显示器的 present fence，只把有效的 fence 交给调度器。FrameTimeline 用基准屏的 fence 记录呈现时间；取不到有效值时，代码还有 `FenceTime::NO_FENCE` 分支。所以每帧未必都有可用的呈现时间戳。

present fence 与整屏像素响应完成是两回事。以 `hwcomposer2.h` 的 `presentDisplay` 契约为例：物理屏在视频模式下标记合成结果开始显示，在命令模式下标记开始向面板内存传输；虚拟显示则标记输出缓冲写完、可以读取。要量用户眼前的变化，还得看具体面板和测量条件。

---

### 四、从目标呈现时刻反推 App 与 SF 的唤醒

#### 4.1 调度公式

`VSyncDispatchTimerQueueEntry::schedule()` 先算一个候选目标和唤醒时刻。下面是简化写法，省略了 `timing.` 等限定符：

```cpp
auto nextVsyncTime =
        tracker.nextAnticipatedVSyncTimeFrom(
                max(lastVsync, now + workDuration + readyDuration),
                committedVsyncOpt.value_or(lastVsync));

auto nextWakeupTime =
        nextVsyncTime - workDuration - readyDuration;
```

队列先找能容纳工作与就绪预算的预测 VSync，再减去两段预算。如果重新调度会跳过已排定的目标或唤醒点，队列保留原目标；其他情况还要检查目标是否离上次分发太近。选定目标后再算一次唤醒时刻，最早取 `now`。

在 Android 17 这份实现里，timer slack（合并相近唤醒的时间窗口）是 500 µs，多个回调可以共用一次定时器唤醒。minimum VSync distance（区分两次目标 VSync 的间隔阈值）是 3 ms，队列用它避免给同一回调重复分发同一个目标。这两个值都用于定时分发，GPU 图形流水线的安全余量要另看。

用时间轴表示：

```text
wakeup                    ready/deadline              target VSync
  |<---- workDuration ----->|<---- readyDuration ----->|
```

`workDuration` 是消费者完成自身工作的预算，`readyDuration` 是留给后续阶段的时间。App EventThread 通常把 SF 的工作预算作为 `readyDuration`。SF MessageQueue 自己的 `readyDuration` 为 0，调度时用 SF 工作预算减去 `workDurationSlack` 作为 `workDuration`。

<!-- gracker-diagram: ch02-03-wakeup-budget -->
![从目标 VSync 往前扣除工作与就绪预算](../../assets/diagrams/ch02/ch02-03-wakeup-budget.png)

图：按目标时间减去 workDuration 和 readyDuration 计算计划唤醒点，未画出重排时对 `now` 的限制。轨道只表达预算关系，长度是示意值；App 与 SF 各有注册项和唤醒时间，画在一起只是为了比较预算。

#### 4.2 配置层的 Phase Offset

phase（相位）表示唤醒点在显示周期中的位置，offset 是它相对显示时间基准的偏移量。要从旧配置里的 offset 算出 App 或 SF 在目标 VSync 前有多少工作时间，还得知道周期。

运行时是按工作预算调度的，但相位偏移在配置层照样存在。`VsyncConfig` 同时保留：

```cpp
struct VsyncConfig {
    nsecs_t sfOffset;
    nsecs_t appOffset;
    std::chrono::nanoseconds sfWorkDuration;
    std::chrono::nanoseconds appWorkDuration;
};
```

这段结构说明配置层仍能用 offset 表达相对相位，也能用工作时长表达 deadline（截止时间）预算。`VsyncConfiguration` 支持 `PhaseOffsets`（相位偏移）和 `WorkDuration`（工作时长）两套构造方式，最终提供统一的 `VsyncConfigSet`。

所以我们解释运行时调度时，优先用 `workDuration`、`readyDuration`、expected presentation time（期望呈现时间）和 actual（实际） present 这组量；要查设备配置，再回头看 offset 与 duration 的换算关系。“App 永远提前 N ms、SF 永远提前 M ms”这种写法会把刷新率、状态切换和厂商配置的影响漏掉。

#### 4.3 Late、Early、EarlyGpu

`VsyncConfigSet` 包含三组配置：

| 配置 | 典型使用时机 | 目的 |
|------|--------------|------|
| `late` | 默认稳定路径 | 在满足预算的前提下尽量晚唤醒，减少输入到呈现的等待 |
| `early` | early transaction、刷新率切换等 | 给 transaction 和合成预留更多时间 |
| `earlyGpu` | 检测到 GPU composition 后的若干帧 | 给 GPU 合成路径增加预算 |

`VsyncModulator` 根据 early wakeup 请求、transaction（Layer 状态或 buffer 的一组更新）状态、刷新率切换和近期是否使用 GPU composition，选择下一组配置。所以这三组值随状态切换而变：设备 overlay（厂商覆盖的资源配置）、刷新率和工作负载一变，具体 duration 都可能跟着变。

#### 4.4 调 phase 的代价

把 App 或 SF 的唤醒点向目标呈现靠近，可以缩短输入到呈现的等待（帧开始生产到目标呈现之间的时间也随之缩短），但可用预算会变紧。向前移动则增加容错，代价是输入到显示的排队时间和功耗可能上升。唤醒后线程能否及时获得 CPU，还要单独检查 runnable 等待。

真到调优时，我们至少要同时观察：

- App、SF、DisplayHAL 错过截止时间的类型；
- `workDuration` 配置是否覆盖 P95/P99（第 95/99 百分位）的耗时；
- runnable 等待，也就是线程已经可运行却尚未获得 CPU 的时间，是否占掉可用预算；
- GPU composition 是否触发 `earlyGpu`；
- 刷新率切换或 ARR cadence（帧呈现节奏）是否改变了目标；
- actual present 是否稳定对齐 expected present。

调 offset 之前，把这些量和慢帧逐一对齐。只看平均耗时，看不出有多少帧已经用完了预算。

---

### 五、App VSync 如何进入 Choreographer

#### 5.1 VSync 的按需申请

应用侧的 VSync 是按需申请的，谁要帧谁去申请，系统侧没有一份需要逐个消费的全局广播。`Choreographer.scheduleFrameLocked()` 先用 `mFrameScheduled` 合并重复请求；需要新帧时才调用 `scheduleVsyncLocked()`，最终进入 `DisplayEventReceiver.scheduleVsync()`。

下面只摘出默认启用 VSync 时的调度逻辑。关闭 `debug.choreographer.vsync` 时，源码会改用定时的 `MSG_DO_FRAME` 消息。

```java
if (!mFrameScheduled) {
    mFrameScheduled = true;
    if (isRunningOnLooperThreadLocked()) {
        scheduleVsyncLocked();
    } else {
        Message msg = mHandler.obtainMessage(MSG_DO_SCHEDULE_VSYNC);
        msg.setAsynchronous(true);
        mHandler.sendMessageAtFrontOfQueue(msg);
    }
}
```

我们先交代一个术语：pending frame（已经申请、尚未处理的帧）。这段代码对应两件事。一是同一 pending frame 内的多次 `invalidate()` 会合并成一次 VSync 申请；二是从其他线程发起调度时，会先把异步消息放到 Choreographer 所在线程的队首，再由该线程申请 VSync。

#### 5.2 系统进程到 App 进程的路径

应用侧事件路径是：

1. `EventThread("app")` 在 `VSyncDispatchTimerQueue` 注册回调；
2. 某个 `DisplayEventReceiver` connection（客户端事件连接）调用 `requestNextVsync()`；
3. 原来没有请求的连接进入 `Single` 状态。未消费的单次请求不会累加。若这次被节流，请求仍保留；
4. 到了 dispatch（定时分发点），`EventThread::onVsync()` 把带有预计呈现时刻和截止时间的 VSync 事件放进队列；
5. `EventThread` 选出要接收事件的连接，按各自的帧间隔生成候选 FrameTimeline，再通过各连接的 `BitTube` 发送事件；
6. native `DisplayEventReceiver` 从 fd 读取事件；
7. Java 层 `DisplayEventReceiver` 回调到 `FrameDisplayEventReceiver.onVsync()`；
8. `FrameDisplayEventReceiver` 投递异步 Handler 消息；
9. Looper 分发这条消息时，`FrameDisplayEventReceiver` 调用 `Choreographer.doFrame()`。

创建连接和发出请求用 Binder，VSync 事件本身走 BitTube。主线程严重迟到、需要补查候选时间线时，还可能多一次 Binder 调用。

<!-- gracker-diagram: ch02-03-app-vsync-event -->
![单次请求与每帧事件使用不同通道](../../assets/diagrams/ch02/ch02-03-app-vsync-event.png)

图：App 按需请求下一次 VSync，EventThread 保存该连接的单次请求状态。到点后事件经 BitTube 送达，客户端再投递异步 Looper 消息进入 doFrame；事件已发出与应用已开始执行之间，仍可能有排队和 CPU 调度延迟。

#### 5.3 VSync 到达之后、doFrame 开始之前

`FrameDisplayEventReceiver.onVsync()` 会记录 pending VSync 并投递异步消息。源码注释明确允许时间戳更早的消息先执行。主线程若正忙于长任务、锁等待或同步 Binder 调用，`doFrame()` 仍可能晚于预计唤醒点。

这给我们几条读 trace 的规则：

- `VSYNC-app` counter（Perfetto 中的数值轨道）在 `EventThread::onVsync()` 里跳变，此时系统还没选出接收事件的连接，光看这条轨道判断不了目标 App 有没有开始绘制；
- 一次系统侧 VSync event 之后，App 也可能没有提交 buffer；
- 判断 App 起帧，我们看目标进程的 `Choreographer#doFrame` 及其 FrameTimeline token（跨轨道关联帧的标识）；
- 判断迟到原因，还要看线程从 wakeup 到 running 的调度延迟。

#### 5.4 FrameData 提供多个候选 timeline（帧时间线）

`EventThread` 会为 VSync event 生成 `VsyncEventData`，其中包含候选 frame timelines。每项带有：

- `vsyncId`：候选 VSync 的标识；
- `deadlineTimestamp`：完成本帧工作的截止时间；
- `expectedPresentationTime`：期望呈现时间。

`Choreographer.FrameData` 把候选项交给回调。主线程迟到时，原先的首选项可能已经来不及用。能否改选后面的目标，要看 `EventThread` 按帧间隔生成了哪些候选，以及各自的 deadline 能否留够工作时间。

---

### 六、SurfaceFlinger 的 VSync 路径

SurfaceFlinger 走的是另一条路：`Scheduler::initVsync()` 把 SF 的 `MessageQueue` 直接注册到 pacesetter display（为多个显示器提供调度基准的显示器）的 `VSyncDispatch`，注册名为 `"sf"`，和 App 侧的 EventThread 分开。

`MessageQueue::scheduleFrame()` 用 SF 的工作预算安排回调。到点后，回调投递帧消息，SF 主线程处理 transaction、更新 layer snapshot（图层状态快照）并尝试 latch。`commit()` 返回 `false` 时，本轮就不再合成。需要合成时，SF 与 HWC 协商哪些图层交给设备、哪些需要客户端合成；若 `presentOrValidate` 已完成 present，就无须再单独 validate。

App 与 SF 共享同一物理显示的预测基础，但它们有不同的注册项、预算和回调路径：

| 对象 | 调度入口 | 工作内容 |
|------|----------|----------|
| App | `EventThread("app")` → DisplayEventReceiver → Choreographer | 输入、动画、Traversal、RenderThread/GPU、提交 buffer |
| SF | `MessageQueue` 的 `"sf"` registration | transaction、latch、composition、HWC present |

`VSYNC-app` 在 `EventThread::onVsync()` 里翻转，`VSYNC-sf` 在 `MessageQueue::vsyncCallback()` 里翻转。两者都标记系统侧回调已经执行。想知道晚在哪里，还得把计划唤醒时刻、回调时刻和主线程实际开工的时刻分开看。

---

### 七、ARR/VRR 下的 VSync 周期与呈现周期

#### 7.1 Android 15 引入 ARR

Android 15 引入自适应刷新率（Adaptive Refresh Rate，ARR）。平台需要内核、显示驱动和 Composer HAL 配合。Views 指南把设备适用范围限定为实现相应 HAL 接口、运行 Android 15 QPR1 或更高版本的设备。仅凭 API 35，我们还断定不了设备支持 ARR；API 36 起可用当前屏的 `Display.hasArrSupport()` 查询。

Composer3 AIDL v3 提供了 `getDisplayConfigurations()`、`vrrConfig` 和 `notifyExpectedPresent()`。旧的 `getDisplayConfigs()`、`getDisplayAttribute()` 已标为弃用，读取新配置用 `getDisplayConfigurations()`。为了兼容旧客户端，旧接口仍须返回有效配置及属性。Android 17 保留了 v3、v4、v5 的冻结接口。读某个 `DisplayConfiguration` 时，先看 `vrrConfig` 是否为空：为空时该配置不启用 ARR，非空时再看以下字段和接口：

- `vsyncPeriod` 表示显示 VSync/TE 节奏；
- `VrrConfig.minFrameIntervalNs` 约束最快呈现间隔；
- `DisplayCommand.frameIntervalNs`（本次提示的后续帧间隔）提示后续内容 cadence；
- `notifyExpectedPresent()` 提前提示下一次预计呈现时刻和后续间隔。按 HAL 契约，`VrrConfig.notifyExpectedPresentConfig` 为空时不调用；配置后还要看下一帧是否偏离原有节奏，或距上次 present 是否达到超时条件。`headsUpNs` 给出最短提前量；按 `VrrConfig` 的定义，`timeoutNs` 为 0 时每帧都要提示。

在非 ARR mode 中，`vsyncPeriod` 通常对应当前显示刷新周期。ARR mode 中，两者可以解耦。

#### 7.2 一个具体例子

假设 panel 的 TE/VSync 为 240 Hz，周期约 4.17 ms；`minFrameIntervalNs` 对应 120 Hz，最快每 8.33 ms 呈现一帧。系统还可以按内容 cadence，把后续呈现间隔取为离散 VSync 步长的整数倍，例如约 16.67 ms 一帧。

所以看到 240 Hz 的 VSync，我们先把它拆成几层，再判断屏幕是不是在以 240 fps 更新内容：

- VSync/TE rate；
- mode 的 peak refresh rate（该模式允许的最高刷新率）；
- 当前 render rate；
- 帧的 expected/actual presentation cadence。

#### 7.3 `minFramePeriod()` 的含义

`VSyncPredictor` 根据 mode 的 peak refresh period（最高刷新率对应的周期）与 VSync rate 计算每个显示帧跨越多少个 VSync tick（时序步进），`minFramePeriod()` 返回最小显示帧间隔。这里的倍数描述的是显示 mode 的 cadence 约束；预测器要回答的问题仍然只是“下一次目标 VSync 在哪”。

---

### 八、VSync 与 BufferQueue 的动态缓冲深度

#### 8.1 Buffer 数量是动态约束的结果

“双缓冲切三缓冲”可以解释为什么多一块可周转的缓冲有时能减少生产者阻塞。查 BufferQueue 时，我们要把队列能容纳多少块缓冲、眼下能否拿到一块、拿到后能否马上写分开看。

`BufferQueueCore::getMaxBufferCountLocked()` 先把下面两项相加：

- 生产者最多能同时持有多少块已 dequeue 的缓冲；
- 消费者最多能同时持有多少块已 acquire 的缓冲。

异步模式下，或 `dequeueBuffer()` 不允许阻塞时，再加一。最后把这个数和配置的 `maxBufferCount` 比较，取较小值。要知道生产者现在能否写，接着查：

- 当前 `DEQUEUED`、`QUEUED`、`ACQUIRED`、`FREE` slot 分布；
- release fence 是否已经 signal；
- BLAST 待释放缓冲和当前刷新率策略。

`dequeueBuffer()` 可以把 slot 和上一次使用留下的 fence 一起交给生产者。拿到 slot 时，生产者未必能马上覆写原来的内容。排查时要把等空闲 slot 的时间和等 release fence 的时间分开。

#### 8.2 队列加深会改变什么

更多可周转缓冲可能减少 producer 阻塞，但也可能让旧内容排在队列中，增加从输入到呈现的等待。是否丢弃旧 buffer、SF 本轮是否 latch 新内容、producer 是否受到背压限制，还取决于队列模式和 transaction 状态。

所以下面四种说法，单凭缓冲数量都推不出来：

- 一次超时必然造成固定数量的连续掉帧；
- 三缓冲一定比双缓冲多一帧延迟；
- 增加 slot 一定改善流畅度；
- `queueBuffer()` 返回就说明目标 VSync 能显示该帧。

另一端也有类似的区别。通常 SF 会检查 acquire fence，但 Android 17 的 `shouldLatchUnsignaled()` 允许例外。启用 `AutoSingleLayer` 时，首个 transaction 只更新一个图层、属于简单 buffer 更新且没有用 early 配置，才有机会在 fence 尚未发信号时 latch。能否安全读取这块 buffer，仍受 acquire fence 约束。

所以我们沿同一块 buffer 分别查提交、acquire fence、latch 和 present，latch 的时间与 GPU 完成时间要分开看。

---

### 九、VSync 如何影响输入延迟

以标准 View 窗口为例，从触摸到显示可以沿下面的路径查。箭头表示工作交给谁，GPU 执行和下游调度可以重叠：

```text
InputReader/InputDispatcher
  → App 线程收到或批量消费输入
  → Choreographer callback
  → UI/RenderThread/GPU
  → queueBuffer + acquire fence
  → SurfaceFlinger latch/composition
  → HWC present
  → panel scanout/response
```

VSync phase 影响其中 App 与 SF 的起跑点，但总延迟还取决于：

- 输入在本次 App wakeup 前还是后到达；
- 主线程是否及时运行；
- batched input（合并后批量分发的输入事件）是否在本帧消费；
- App/GPU 是否赶上目标 deadline；
- SF 是否在本轮 latch 该 buffer；
- HWC 和显示后段是否按时 present；
- panel 扫描方向和像素响应。

我们用 FrameTimeline token 关联 App 和 SF 的帧记录，再对照输入、buffer 提交和 present 的时间戳，逐段量出等待时间。直接把 App 日志和 Perfetto 对齐之前，先核对时钟：`System.nanoTime()` 和 Android 17 FrameTimeline 写入 trace 的 `BOOTTIME` 之间可能有偏移。

---

### 十、在 Perfetto 中观察 VSync

#### 10.1 先找对观察对象

不同 Android 版本、trace 配置和设备实现显示的轨迹名称可能不同。常见对象包括：

- SurfaceFlinger 中的 `VSYNC-app` 和 `VSYNC-sf` 两条 counter，开启预测跟踪时还可以看 `VSYNC-predicted`；
- App 进程主线程的 `Choreographer#doFrame`；
- RenderThread 的 `DrawFrames <vsyncId>`（Android 17 的 `DrawFrameTask.cpp` 里用的是复数）；
- App 与 SurfaceFlinger 的 FrameTimeline Expected/Actual；
- SurfaceFlinger main thread、RenderEngine/GPU、HWC/DisplayHAL；
- `BufferTX - <layerName>`、acquire/release/present fence；
- `sched_wakeup`、`sched_switch` 和线程状态。

轨迹名因设备和版本而异，所以我们对照的是上面这些对象，不拘泥于某一组固定的轨迹名。轨迹缺失时，先检查 trace config 和设备是否暴露对应数据源。

#### 10.2 逐帧分析顺序

拿到一帧 UI 更新，我们按下面的顺序核对：

1. App Expected 从什么时候开始，何时要求 App 就绪？若记录了候选的 `expectedPresentationTime`，再核对目标呈现时刻。这两个终点要分开看。
2. `Choreographer#doFrame` 何时开始，之前积累了多少 runnable 等待，也就是线程已可运行但尚未获得 CPU 的时间？
3. UI 线程、RenderThread 和 GPU 何时结束，buffer 何时提交？
4. SF 是否在目标显示帧接收并 latch 该 buffer？
5. SF 合成、GPU 执行和 DisplayHAL 提交各花了多久？呈现反馈是否有效？
6. 沿 flow 找到对应的 SF DisplayFrame，核对预计与实际呈现时刻。帧若被丢弃，先查丢弃原因。
7. 同期是否发生刷新率切换、ARR cadence 变化或 early 配置切换？

Perfetto 的 FrameTimeline 从 Android 12 开始提供 Expected 和 Actual 轨迹。Expected 描述系统给这一帧安排的预算，Actual 描述帧的执行与呈现结果。二者按 token 对齐，比统计 `VSYNC-app` counter 更能说明问题。

#### 10.3 常见现象如何解释

下表的每一行从一种现象出发，给出先检查的对象，以及需要更多依据才能下的结论。

| 现象 | 先检查 | 不应直接得出的结论 |
|------|--------|--------------------|
| `VSYNC-app` 在跳，App 没有 `doFrame` | App 是否请求帧、目标进程是否有回调、主线程状态 | VSync 丢失 |
| `doFrame` 晚于预计起点 | runnable 等待、长消息、锁、Binder、GC | UI 逻辑一定很重 |
| App 已提交，实际呈现仍晚 | acquire fence、App Actual 终点、latch、SF CPU/GPU、HWC、DisplayHAL | App 已按时完成或瓶颈一定在 SF |
| SF 持续使用 early 配置 | transaction、刷新率切换、GPU composition | phase 参数配置错误 |
| HW VSync 一直开启 | Reactor 是否需要样本、present fence、mode 状态 | HWC 驱动有故障 |
| VSync rate 高于呈现 rate | ARR 的 TE rate、min frame interval、render cadence | 系统重复显示了每个新帧 |

#### 10.4 `dumpsys SurfaceFlinger` 的定位价值

在 Android 17 的 `dumpsys SurfaceFlinger` 输出里，按显示器找到 `VsyncController` 和 `VsyncDispatch`。前者列出采样控制器和预测器的状态，后者列出分发器的定时参数和回调。再对照硬件 VSync 状态、显示模式和调度配置。字段名随版本和设备而异，以目标设备的输出为准。

我们可以把 dumpsys 当成“当前配置快照”，把 Perfetto 当成“运行过程记录”：

- dumpsys 能说明当时选择了哪种 mode、预算和控制状态；
- Perfetto 可用来对照调度、执行和提交过程。呈现时间还要核对记录是否有效；
- vendor trace 或 DRM/HWC tracepoint（驱动记录的事件点）才能继续观察显示后段。

---

### 十一、Framework、HAL 与 kernel 的分工

VSync 问题最容易在层级之间互相甩锅。我们划分责任时可以按下表来：

| 层级 | 负责内容 | 常见源码入口 |
|------|----------|--------------|
| App framework | 请求帧、分发 callback、组织 `doFrame()` | `Choreographer.java`、`DisplayEventReceiver.java` |
| SurfaceFlinger Scheduler | 预测、反馈控制、分发 App/SF wakeup | `VsyncSchedule`、`VSyncPredictor`、`VSyncReactor`、`VSyncDispatchTimerQueue` |
| Composer HAL/HWC | 上报 VSync、接收 expected present 提示、返回 present fence | Composer3 AIDL、vendor composer 实现 |
| kernel/显示驱动 | 显示控制器中断、vblank/TE、commit 与 fence 的底层实现 | vendor display driver；DRM/KMS 设备可看 `drm_vblank.c` |
| panel | 扫描、TE、自刷新、像素响应 | panel/controller 规格与 vendor 实现 |

kernel 行为以 `android17-6.18-2026-06_r6` 为准。通用内核的 `drivers/gpu/drm/drm_vblank.c` 和 `include/drm/drm_vblank.h` 说明 DRM vblank 计数、事件与时间戳框架；Android 设备是否走该路径，要看 SoC 显示驱动和 HWC 实现。至于某款设备用哪根 panel 信号、哪种中断接线，就超出了通用 AOSP framework 能回答的范围。

---

### 十二、排查清单

遇到“VSync 异常”时，先把宽泛描述拆成可验证问题：

- App 是否申请了下一帧？
- EventThread 是否为该 connection 安排了 single VSync？
- App 主线程是否按预计时间运行？
- App 的 buffer 是否在目标 deadline 前提交并可读？
- SF 是否在目标显示帧 latch 了这块 buffer？
- 当前使用 `late`、`early` 还是 `earlyGpu` 配置？
- VSync 预测是否正在重新采样或切换显示 mode？
- 当前是固定刷新 mode、MRR（Multiple Refresh Rate，多刷新率）还是 ARR mode？
- trace 中的 VSync rate、render rate、actual present rate 是否被混为一谈？
- present fence 晚，是 SF/HWC 提交晚，还是显示后段反馈晚？
- 设备使用 DRM vblank、panel TE 还是 vendor 私有时间源？

把每个问题都绑定到具体时间戳、线程、buffer、fence 和 FrameTimeline token，我们才能把笼统的“VSync 异常”还原为一套可逐帧验证的调度机制。

---

### VSync 调度小结

1. VBlank、TE、HWC VSync callback 和 App/SF 调度回调在不同层，各自的时间戳要分开看。
2. 现代 Android 使用 per-Surface buffer 队列、layer 合成和 HWC present，缓冲交换发生在各自的队列里。
3. “HW-VSync、SF-VSync、App-VSync”适合解释历史相位关系；当前实现要按“显示反馈 → 预测目标 → 预算反推唤醒”理解。
4. `VsyncSchedule` 持有预测器、反馈控制器和分发器；App 与 SF 使用不同注册项和工作预算。
5. Phase offset 仍存在于配置层，运行时诊断应同时看 `workDuration`、`readyDuration`、expected presentation 和 actual present。
6. Choreographer 按需请求下一次 VSync。`VSYNC-app` counter 标记的是系统侧回调，App 何时执行 `doFrame()` 要看目标进程。
7. ARR 允许 TE/VSync rate 与呈现 rate 解耦，单一刷新周期解释不了所有帧。
8. BufferQueue 深度是动态约束结果，没有通用的双缓冲/三缓冲固定延迟公式。
9. 用进程、图层和 `surface_frame_token` 找到应用帧，再沿 flow 或 `display_frame_token` 对照 SF、调度、buffer 和 fence。

---

### 版本与实现范围

下表按版本列出与 VSync 调度有关的变化，以及阅读时的提示。

| 版本 | 变化 | 阅读提示 |
|------|------|----------|
| Android 4.1 | Project Butter 把 App、合成和显示节奏纳入统一帧调度 | 适合理解 App/SF VSync 的起点 |
| Android 10 | `DispSync` 用软件 PLL（锁相环）校正周期和相位 | 阅读旧版 VSync 文档时用这一模型理解固定相位偏移，不把它套到 Android 17 |
| Android 12 | Perfetto 开始提供 FrameTimeline | 可以逐帧比较计划与实际执行时间 |
| Android 13 | 应用可通过 `Choreographer.FrameData` 读取候选时间线 | 区分应用截止时刻和预计呈现时刻 |
| Android 15 | Composer3 v3 支持 ARR，TE/VSync 与呈现节奏可分离 | Views 指南要求 Android 15 QPR1 起且设备实现相应 HAL；核对 `vsyncPeriod` 和 `minFrameIntervalNs` |
| Android 16 | API 36 增加 ARR 能力查询与建议帧率接口 | App 更容易识别和利用 ARR |
| Android 17 | `VsyncSchedule` 组织预测、反馈和定时分发 | 具体算法以 `android-17.0.0_r1` 为准 |

`DispSync` 对理解 Android 图形历史仍有价值，但 Android 17 的实现入口应从 `VsyncSchedule`、`VSyncPredictor`、`VSyncReactor` 和 `VSyncDispatchTimerQueue` 开始。

---

## 应用侧帧回调与绘制调度

VSync 到达应用后，Choreographer 依次分发输入、动画、Insets 动画、遍历和收尾回调。判断一帧有没有迟到，先把 `doFrame()` 的实际起点和计划起点对齐，再看 buffer 何时提交、何时可以读取。即便回调准时开始，App 也可能错过 deadline。

### Choreographer 管理“何时开始一帧”

Choreographer 是绑定到某个 `Looper` 的帧回调调度器。它把需要和显示节奏配合的工作分组，在一次 App VSync 到来后按固定阶段执行。

下文把已经申请、但尚未进入 `doFrame()` 分发的帧称为 pending frame；FrameTimeline 则为一帧提供候选呈现目标，每个候选项包含 VSync ID、完成工作的 deadline 与 expected presentation time。buffer stuffing recovery 指缓冲区积压后，Choreographer 主动调整应用帧节奏的恢复机制。

它负责：

- 合并同一 pending frame 的重复调度请求；
- 按需向 `DisplayEventReceiver` 申请下一次 VSync；
- 保存五类回调队列；
- 提供稳定的帧时间、候选 FrameTimeline、deadline 和 VSync ID；
- 在 `doFrame()` 中按阶段执行已经到期的回调；
- 检测迟到、帧时间倒退和 buffer stuffing recovery 条件。

下面这些工作归其他组件：

- 直接读取触摸设备；
- 独自完成 View 的 measure、layout、draw；
- 在 RenderThread 上执行 GPU 绘制；
- 决定 SurfaceFlinger 采用哪块 buffer；
- 判断 panel 像素何时完成光学响应。

标准 View 窗口的一帧可以概括为：

```text
状态变化 / 输入 / 动画
  → ViewRootImpl 或其他组件注册帧回调
  → Choreographer 申请一次 App VSync
  → FrameDisplayEventReceiver 投递异步消息
  → Choreographer.doFrame()
  → INPUT → ANIMATION → INSETS_ANIMATION
  → TRAVERSAL（ViewRootImpl 可在这里把绘制交给 HWUI）
  → COMMIT（应用侧收尾）

从 TRAVERSAL 交出的绘制工作可以与 COMMIT 重叠：
  RenderThread / GPU → buffer 与 fence → SF latch / 合成 → HWC present
```

这条路径说明 Choreographer 位于 App 生产阶段的起点。`doFrame()` 结束时，完成的只是这次 Looper 回调；GPU、buffer、SurfaceFlinger 和显示后段此时走到哪一步，我们要沿着同一条路径往后接着看。

buffer 保存图形内容。SF 在 latch 时选取本轮的图层内容，在 present 时把合成结果交给显示侧。队列中还有旧帧，仅凭时间接近，我们还没有依据把一次 latch 归到刚结束的 `doFrame()` 上。

### 冷启动首帧：从 `onResume()` 到第一块 buffer 被 latch

从 Activity 生命周期到达 `onResume()`，到第一块 buffer 被 SurfaceFlinger latch，中间还有一整段路要走：标准 Activity 窗口在 `onResume()` 之后，仍可能没有可供 HWUI 绘制的有效 `Surface`。

AOSP `android-17.0.0_r1` 的 `ActivityThread.handleResumeActivity()` 会在恢复 Activity 后、窗口需要可见且尚未添加时调用 `WindowManager.addView()`；`WindowManagerGlobal.addView()` 再创建 `ViewRootImpl` 并调用 `root.setView()`。也就是说，addView 发生在 resume 之后，是分开的两步。

古法安卓的 Android 14 车机冷启动日志里，`FF01/FF02` 记录 resume，`FF03/FF04` 记录 addView 和 ViewRootImpl 创建。把它们分开看，就能知道 Activity 已经恢复时，窗口走到了哪一步。

`ViewRootImpl.setView()` 先请求首次布局，再通过 `mWindowSession.addToDisplayAsUser()` 向 WMS 登记窗口。`scheduleTraversals()` 设置 `mTraversalScheduled`、在主线程消息队列中放入同步屏障，并向 Choreographer 注册 `CALLBACK_TRAVERSAL` 回调。车机日志里 `FF08` 早于 `FF06/FF30`，说明 traversal 已经排上了。真正执行 measure、layout、draw 要等到回调分发。

谁创建承载窗口内容的 `SurfaceControl`？在 Android 17，先看 `ViewRootImpl.relayoutWindow()` 的分支。启用 `WindowManager.useClientSurface()` 且窗口布局不由本地管理时，`ViewRootImpl` 会调用 `updateSurfaceControl()`。可见窗口缺少有效的 `SurfaceControl` 时，客户端可以复用缓存或新建。`useClientSurface()` 为 `false` 时，WMS 在满足可见性等条件并收到输出参数后，才会调用 `createSurfaceControl()` 创建或返回窗口表面。

车机日志里，窗口容器和提交 buffer 的内容层有不同的 layer ID。排查时先认准内容层。只看见容器创建，App 的 `Surface` 能否画，还要往后看。

`android-17.0.0_r1` 的标准 View 路径中，`ViewRootImpl.updateBlastSurfaceIfNeeded()` 会围绕当前 `SurfaceControl` 建立或更新 BLASTBufferQueue，并把可绘制的 `Surface` 交给 HWUI。

硬件加速时，UI 线程在 `ThreadedRenderer.draw()` 里更新显示列表，再通过 `syncAndDrawFrame()` 和 RenderThread 同步。车机日志的 `FF13/FF14` 标记绘制入口和硬件分支，`FF18/FF19` 标记进入 `ThreadedRenderer.draw()` 和显示列表就绪，`FF20` 只标记同步调用返回。Android 17 的 `DrawFrameTask` 在条件允许时会先唤醒 UI 线程，再继续绘制。要判断后半段耗时，接着看 RenderThread 和 GPU。

沿 BLAST transaction 追到 SF，日志里的 `FF42`、`FF43`、`FF44` 分别对应 commit、目标 layer 的 latch 和进入 composite。`FF44` 是入口日志，present fence 的信号时刻要另查。

遮挡是另一个变量：若启动画面、过渡动画或其他更高 Z 序 layer 仍覆盖目标窗口，即使 SF 已经 latch 了目标 layer 的 buffer，用户也可能还没完整看到 App 内容。所以排查首帧时，我们要把 layer 可见区域、窗口动画状态、FrameTimeline token 和 present 结果一起核对。

我们观察这类冷启动首帧时，建议把日志或 trace 至少分成五段：

1. `ActivityThread.handleResumeActivity` 到 `WindowManagerGlobal.addView()`；
2. `ViewRootImpl.setView()` 到 `scheduleTraversals()`；
3. `relayoutWindow()` 到 `SurfaceControl` 与 BLAST-backed `Surface` 就绪；
4. `ThreadedRenderer.draw()` 到 buffer/fence 提交；
5. SF commit、latch、composite 与 HWC present。

这些 FF 编号来自该文的埋点，不是系统自带的日志标签。车机的 pid、layer ID、分屏状态和耗时只对应那次采集。

<!-- gracker-diagram: ch02-03-cold-first-buffer -->
![onResume 之后仍需建立窗口与首块 buffer](../../assets/diagrams/ch02/ch02-03-cold-first-buffer.png)

图：标准 Activity 首次显示窗口的简化路径。安排 traversal 可以早于窗口向 WMS 登记完成；首轮 traversal 再取得或更新 Surface 并进入生产。容器 Layer 已创建、App buffer 已 latch、用户完整看到内容，是三个不同的观察点。

---

### 一、Choreographer 与线程、Looper 的关系

#### 1.1 每个实例绑定一个 Looper

我们调用 `Choreographer.getInstance()` 时，它用 `ThreadLocal` 保存实例，也就是每个线程各自保存一个 Choreographer 引用。当前线程必须已经有 `Looper`，否则会抛出 `IllegalStateException`。`FrameHandler` 绑定到这个 Looper。启用 VSync 时，`FrameDisplayEventReceiver` 也绑定到同一个 Looper。

主线程是最常见的使用位置，带 Looper 的其他线程也能取得自己的实例；普通 App UI 的 `ViewRootImpl`、动画和窗口绘制仍主要由主线程实例驱动。

#### 1.2 VSync 到达与回调执行之间还有 MessageQueue

系统侧 `EventThread("app")` 把 VSync event 发送到 App 的 `DisplayEventReceiver`。`FrameDisplayEventReceiver.onVsync()` 收到事件后先创建一条异步 `Message`，按 VSync 时间戳投到绑定 Looper 的 MessageQueue，帧回调要等 Handler 分发到这条消息时才执行。

源码注释给出了消息顺序：

- 时间戳早于本次 VSync 的消息可以先执行；
- 没有更早消息时，VSync 消息可以立即处理；
- 已有 pending VSync 时仍会更新待处理数据，`DEBUG_JANK` 开启时才打印相应警告；
- VSync 时间戳若落在 `System.nanoTime()` 未来，会被修正为当前时间。

所以系统侧出现 `VSYNC-app` 和目标线程进入 `doFrame()` 之间，可能还隔着 Looper 排队、同步代码执行和 CPU 调度等待；读 trace 时我们要把这两件事分别确认。

---

### 二、一帧是怎样被安排出来的

#### 2.1 状态变化先注册工作

一帧通常由这些事件触发：

- View 调用 `invalidate()` 或 `requestLayout()`；
- 输入需要在显示节奏上批量消费；
- 属性动画、滚动或其他帧动画仍在运行；
- Window、Insets（系统栏、输入法等占用的窗口区域）、可见性或几何状态变化；
- 应用主动注册 `FrameCallback` 或 `VsyncCallback`。

这些调用先把工作放进 Choreographer 的某个 `CallbackQueue`。队列按 `dueTime`（回调最早可执行的时间）排序：回调已经到期时，Choreographer 安排一帧；延迟回调尚未到期时，先投递 `MSG_DO_SCHEDULE_CALLBACK`，到期后再判断是否需要安排一帧。

#### 2.2 `mFrameScheduled` 合并重复请求

`scheduleFrameLocked()` 的核心判断可以简化为：`mFrameScheduled == false` 时才设置标志并申请 VSync，已经调度过则直接返回。多个组件在同一 pending frame 内注册工作，只会共享一次 VSync 申请。从其他线程安排帧时，Choreographer 先把异步消息放到所属 Looper 的队首，再由正确线程调用 `DisplayEventReceiver.scheduleVsync()`。这段逻辑与本章前文“App VSync 如何进入 Choreographer”给出的代码片段对应；我们这里只讲标志合并的语义，代码见前文。

`mFrameScheduled` 合并的只是 frame dispatch（五类回调的本轮分发）这一次；不同 callback queue 里的业务内容各自保留，每个到期 callback 仍会在对应阶段执行。

#### 2.3 `scheduleVsync()` 请求单次脉冲

`DisplayEventReceiver.scheduleVsync()` 调用 native `nativeScheduleVsync()`。native connection（客户端与系统侧 EventThread 的连接）最终向 SurfaceFlinger EventThread 发出 `requestNextVsync()`，请求类型是单次 VSync。

这条路径每次请求一个事件。连续动画要再次注册回调，多项工作可以共用一次请求。事件到达后，如果 `doFrame()` 因积压恢复等原因提前返回，同一批工作还可能等到下一次 VSync 才执行。

---

### 三、ViewRootImpl、同步屏障与 Traversal

#### 3.1 `scheduleTraversals()` 做了三件关键事情

`ViewRootImpl.scheduleTraversals()` 在尚未安排 traversal 时执行下面几步（节选）：

```java
mTraversalScheduled = true;
postTraversalBarrier();
mChoreographer.postVsyncCallback(
        Choreographer.CALLBACK_TRAVERSAL, mTraversalCallback);
notifyRendererOfFramePending();
```

这段代码承担三项不同的责任：

1. `mTraversalScheduled` 合并重复的布局/绘制请求；
2. `ViewRootImpl` 向主线程 MessageQueue 放置同步屏障；
3. traversal 以 `CALLBACK_TRAVERSAL` 类型的 `VsyncCallback` 注册到 Choreographer。

`TraversalCallback.onVsync(FrameData)` 读取 `frameData.getFrameTimeNanos()`，然后进入 `doTraversal()` 和 `performTraversals()`。

#### 3.2 同步屏障属于 ViewRootImpl 的调度策略

同步屏障是 MessageQueue 中一个没有执行目标的特殊标记：它会暂时阻止屏障之后的普通同步消息继续执行，异步消息仍可穿过。Choreographer 的 VSync 调度消息和 `FrameDisplayEventReceiver` 消息会标记为异步，因此 traversal 能在屏障存在时获得执行机会。

“Choreographer 放置同步屏障”是常见误写：放置和移除 traversal barrier 的都是 `ViewRootImpl`，Choreographer 提供的是异步帧消息和 callback dispatch。

执行 `doTraversal()` 时，`ViewRootImpl` 先清除 `mTraversalScheduled`、移除屏障，再进入 `performTraversals()`。如果遍历被取消，`unscheduleTraversals()` 也会移除屏障，避免后面的同步消息一直等下去。

---

### 四、五类回调的顺序与分工

`doFrame()` 的固定顺序是：

```text
CALLBACK_INPUT
  → CALLBACK_ANIMATION
  → CALLBACK_INSETS_ANIMATION
  → CALLBACK_TRAVERSAL
  → CALLBACK_COMMIT
```

五类回调各自解决不同问题：

| 阶段 | Android 17 trace 子切片 | 主要工作 | 容易误解的地方 |
|------|--------------------------|----------|----------------|
| INPUT | `input` | 帧同步的 batched input（批量输入）消费、重采样等 | 普通输入事件也可以在其他时机处理 |
| ANIMATION | `animation` | 属性动画、`FrameCallback`、公开 `VsyncCallback` 等 | 回调只推进状态，不保证一定产生新 buffer |
| INSETS_ANIMATION | `insets_animation` | 汇总系统栏、IME（输入法）等 Insets 动画更新 | 它位于 Animation 之后、Traversal 之前 |
| TRAVERSAL | `traversal` | ViewRoot traversal、measure/layout/draw、HWUI 交接 | 三项工作是否都执行取决于本帧状态 |
| COMMIT | `commit` | traversal 之后的应用侧收尾 | 沿用分发前选定的 `FrameData`；不能据此判断 buffer 已经提交或显示 |

#### 4.1 INPUT 阶段处理的输入

普通输入经 `InputChannel` 到达应用后，可以由主线程异步处理。`ViewRootImpl.scheduleConsumeBatchedInput()` 注册 `CALLBACK_INPUT`，用于把一批 motion event 按本帧时间消费，或根据连续采样做重采样，估算更接近当前帧时刻的位置。

我们以列表拖动为例：手指仍在移动时，INPUT 阶段常有批量 MotionEvent 处理；松手进入 fling（按松手速度继续滚动）后，新输入减少，位移主要由 ANIMATION 阶段的滚动物理模型推进。所以 INPUT 变短是场景切换的正常现象；帧调度有没有失效，要另找依据。

#### 4.2 ANIMATION 包含两个公开入口

`postFrameCallback()` 把 `FrameCallback` 放进 `CALLBACK_ANIMATION`。公开的 `postVsyncCallback(VsyncCallback)` 也默认放进 ANIMATION；Android 17 另有隐藏重载，可指定 callback type。

这两个公开回调都是一次性的，执行后自动移除。我们写连续动画或采样器时，需要在回调内再次注册。

#### 4.3 INSETS_ANIMATION 为什么单独存在

Input 和普通 animation 都可能修改 Insets，也就是系统栏、输入法等占用的窗口区域。Choreographer 在二者之后集中分发 `INSETS_ANIMATION`，把多个仍在进行的 Insets 动画更新汇总后再交给 View 系统。这样 Traversal 读取到的是本帧已经合并的 Insets 状态。

#### 4.4 TRAVERSAL 的按需执行

`performTraversals()` 根据 layout request、窗口变化、绘制状态，以及 dirty state（哪些显示区域或节点已经失效），决定本帧是否执行 measure、layout、draw。硬件加速路径的 draw 主要更新 RenderNode/DisplayList 并进入 `syncAndDrawFrame()`；像素绘制和 GPU 提交由后续 HWUI/RenderThread 完成。

看到 `traversal` 较长，我们要继续展开内部 slice，区分：

- 大范围 measure/layout；
- DisplayList 重录；
- UI 线程业务回调；
- `syncAndDrawFrame()` 等待 RenderThread；
- 锁、Binder 或 buffer 相关等待。

#### 4.5 COMMIT 与帧时间

在 `android-17.0.0_r1` 中，`doCallbacks()` 取出到期回调后直接传入 `mFrameData`，五个阶段用的都是分发前选定的帧时间；迟到重同步和 buffer stuffing offset 在 `doFrame()` 分发前处理。`CALLBACK_COMMIT` 的注释仍保留“frame time 可能更新”的描述，而该 tag 的执行路径里，`doCallbacks()` 并未针对 COMMIT 重新计算帧时间。所以核对跨版本监控结果时，我们要查看对应版本的 `doFrame()` 和 `doCallbacks()` 实现。

---

### 五、`doFrame()` 的完整执行流程

#### 5.1 从 VSync event 到五阶段回调

下面的流程图把 `doFrame()` 的关键分支放在一条线上：

<!-- gracker-diagram: ch02-03-doframe-early-exits -->
![收到 VSync 后，doFrame 仍可提前返回](../../assets/diagrams/ch02/ch02-03-doframe-early-exits.png)

图：这里只画影响本轮回调是否执行的关键检查。buffer recovery 的主动延迟发生在 FrameData 更新之前；无待处理工作直接返回，时间倒退或 divisor 条件则请求下一次 VSync。正常路径写入 FrameInfo 后才分发五阶段。

收到 VSync event 后，`doFrame()` 仍可能因为四种情况提前返回：没有待处理工作、正在恢复 buffer backlog（缓冲区积压）、frame time 异常，或 FPS divisor（按固定倍数降低应用回调频率）正在生效。流程图里的几个提前返回出口就是为这些情况准备的。

#### 5.2 FrameData 先选择 preferred timeline

若未因 `DELAY_FRAME` 提前返回，`doFrame()` 会把传入的 `VsyncEventData` 复制到 `mFrameData`。一次事件可以携带多条候选时间线，每条包含：

- `vsyncId`；
- `expectedPresentationTime`；
- 截止时间 `deadline`。

`preferredFrameTimelineIndex` 标记原先推荐的候选项。主线程迟到、进入重同步分支后，`FrameData.update()` 会从头找第一条满足 `deadline >= 原首选 deadline + jitterNanos` 的候选。即使某条候选的 deadline 还没到，剩下的时间也可能不够用。

全部候选都达不到这个下界且启用了 VSync 时，才通过 `DisplayEventReceiver.getLatestVsyncEventData()` 向 SF 补查。这个 Binder 查询可能较慢。若返回空值，代码记录警告，并没有换到新目标。

#### 5.3 jitter 如何影响 frame time

`jitterNanos = startNanos - frameTimeNanos`，其中 `startNanos` 取自 `System.nanoTime()`，减去的是未做积压补偿的原始帧时间。帧间隔大于零且迟到量达到一个间隔时，Choreographer 会：

1. 用 `jitterNanos` 对帧间隔取余，从 `startNanos` 减去余数，算出对齐后的帧时间；
2. 用整除算出跨过的间隔数。达到日志阈值时打印 `Skipped N frames`；
3. 如果正在恢复缓冲积压，再减去一个帧间隔；
4. 更新 `FrameData`，按上一节的条件重选时间线。

帧间隔为零时，源码用 `startNanos` 作为帧时间，跳过取余和间隔计数。

`debug.choreographer.skipwarning` 默认是 30，控制的是日志阈值。没有 `Skipped N frames`，应用也可能已经错过 deadline；即使有，跨过的间隔数也别直接当成屏幕丢帧数。

#### 5.4 写入 FrameInfo 后才分发回调

通过迟到和时间单调性检查后，Choreographer 将下列数据写进 `FrameInfo`，供 HWUI 记录和统计本帧各阶段时序：

- intended VSync time（原计划的 VSync 时间）；
- `doFrame()` 用于记账的 `frameTimeNanos`（迟到时可能已经重算）；
- 入参 `vsyncEventData.preferredFrameTimeline()` 的 `vsyncId` 和 deadline；
- `doFrame()` 实际开始时间；
- 当前 `frameInterval`。

注意这里有两份数据。迟到时，`mFrameData` 可以换到新候选，供回调读取；`mFrameInfo.setVsync()` 取 ID 和 deadline 时仍读原事件。只走积压恢复的 `OFFSET` 分支、没有发生迟到重同步时，回调读到的帧时间也比写入 `FrameInfo` 的值少一个间隔。

写完 `FrameInfo` 后，Choreographer 清除 `mFrameScheduled`，依次分发五类回调。每到一个阶段才取出该队列里已经到期的任务，所以 INPUT 中新注册的动画有机会在同一帧执行。

#### 5.5 `doFrame()` 结束仍处在 App 生产阶段

Traversal 可能把本帧状态交给 RenderThread，但以下工作可以继续发生：

- RenderThread 准备 RenderNode 树；
- GPU command submission 和执行；
- `dequeueBuffer()`/`queueBuffer()`；
- acquire fence signal，也就是 Producer 写完 buffer、Consumer 可以安全读取；
- SurfaceFlinger transaction、latch 和 composition；
- HWC present 与显示后段。

所以“`doFrame()` 用时小于刷新周期”离“这一帧按时显示”还差一步：我们还要用 FrameMetrics、FrameTimeline、RenderThread 和显示侧记录继续判断。

---

### 六、帧时间：`frameTimeNanos`、deadline 与 expected present

#### 6.1 `frameTimeNanos` 是稳定时间基准

`FrameCallback.doFrame(long frameTimeNanos)` 接收的是系统为本帧选定的帧时间，时间基准与 `System.nanoTime()` 一致。它可能早于回调开始执行的时刻。同一 frame dispatch 中的所有回调共享这个稳定时间，动画可据此计算同一时刻的状态。

我们写动画时应根据帧时间计算进度。“每次回调固定增加 16.6 ms”这种写法靠不住，因为刷新率可变，App render rate 可低于 display VSync rate，主线程也可能迟到或跳过候选 timeline。

#### 6.2 deadline 回答“何时必须准备好”

`FrameTimeline.getDeadlineNanos()` 表示该候选帧必须就绪的时刻。我们判断 App 是否命中预算时，它比“当前屏幕刷新周期是多少”更合适，因为 App 唤醒点相对目标 VSync 的 offset、SF 预算、刷新率和候选 timeline 都会影响 deadline。

#### 6.3 expected present 回答“系统预计何时呈现”

`FrameTimeline.getExpectedPresentationTimeNanos()` 表示平台预计该 timeline 何时呈现。这个值是预测时间，present fence 和实际显示结果要另查；expected 与 actual presentation 放在一起比较，我们才能判断这一帧是否按计划显示。

#### 6.4 VSync ID 是跨层关联键

先在 App 主线程找到 `Choreographer#doFrame <vsyncId>`。外层切片在重同步之前就已命名。如果里面还有 `Choreographer#doFrame - resynced to …`，内层显示的是回调这时看到的首选 ID。在这条 View 绘制路径上，HWUI 沿 `FrameInfo` 把原事件 ID 带到 RenderThread 的 `DrawFrames`，再由 `CanvasContext` 填入提交信息。不要直接拿内层 ID 替换外层 ID。

到 Perfetto 的 App Actual 轨道，用进程、`surface_frame_token` 和 `layer_name` 找到目标 SurfaceFrame，再沿 flow 或这条记录的 `display_frame_token` 找 SF DisplayFrame。一次显示可以合成多个图层，两侧的 token 不要求相等。若帧已丢弃，附近的 present 别算给它。

---

### 七、用 FrameCallback 观察 cadence

#### 7.1 连续采样必须主动续订

下面的 Kotlin 示例面向 API 16 及以上版本，计算相邻回调收到的 `frameTimeNanos` 之差。它支持显式启停，重复调用 `start()` 不会重复注册。普通 View 的绘制已经由系统安排，不必为了刷新界面常驻一个采样回调。

```kotlin
class CallbackCadenceSampler(
    private val choreographer: Choreographer = Choreographer.getInstance(),
    private val onInterval: (Long) -> Unit,
) : Choreographer.FrameCallback {
    private var running = false
    private var lastFrameTimeNanos = 0L

    fun start() {
        if (running) return
        running = true
        lastFrameTimeNanos = 0L
        choreographer.postFrameCallback(this)
    }

    fun stop() {
        running = false
        choreographer.removeFrameCallback(this)
    }

    override fun doFrame(frameTimeNanos: Long) {
        if (!running) return
        if (lastFrameTimeNanos != 0L) {
            onInterval(frameTimeNanos - lastFrameTimeNanos)
        }
        lastFrameTimeNanos = frameTimeNanos
        if (running) {
            choreographer.postFrameCallback(this)
        }
    }
}
```

在 Choreographer 所属的 Looper 线程启停采样。想知道两次回调实际隔了多久，可以在每次进入回调时另记 `System.nanoTime()`，比较相邻两次读数。把两组差值放在一起看，能分清帧时间的步进和线程实际执行的节奏。采样本身也占用线程，回调里只做轻量记录。

#### 7.2 固定阈值掉帧统计的适用范围

常见实现把间隔除以 `16_666_667`，再把商减一当作掉帧数。这个算法在 90/120 Hz、动态刷新率、ARR、App 帧率 override 和主动降帧场景都会误判。

看帧时间间隔时，同时记录当时的渲染帧率和显示模式。查窗口生产耗时，可以用 FrameMetrics 或 JankStats；查一帧有没有按时呈现，要看关联的 SF DisplayFrame 和有效的呈现反馈。

---

### 八、VsyncCallback 与多候选 FrameTimeline

#### 8.1 API 33+ 的公开入口

`postVsyncCallback()` 从 API 33 提供 `FrameData`。下面是 Kotlin 片段，`record` 代表应用自己的记录函数。只在回调有效期内读取并复制基础值：

```kotlin
Choreographer.getInstance().postVsyncCallback { data ->
    val preferred = data.preferredFrameTimeline
    val vsyncId = preferred.vsyncId
    val deadlineNanos = preferred.deadlineNanos
    val expectedPresentNanos = preferred.expectedPresentationTimeNanos
    record(vsyncId, deadlineNanos, expectedPresentNanos)
}
```

`FrameData` 和其中的 `FrameTimeline` 只在 `onVsync()` 回调期间有效。Android 17 用 `mInCallback` 检查访问时机，越界读取会抛出 `IllegalStateException`。异步处理只需保存上面的几个 `long`，不要缓存对象引用。

#### 8.2 多条 timeline 用来表达可选目标

`getFrameTimelines()` 返回按时间排序的候选项，`getPreferredFrameTimeline()` 返回平台当前推荐项。多候选设计允许系统在高刷新率、不同 render cadence 或主线程迟到时表达后续合法呈现目标。

普通应用通常遵循首选时间线。渲染器若要选其他目标，还要在提交时传递相应的 token。要向 SF 指定另一条时间线，光改变动画进度的计算方式是做不到的。

---

### 九、FrameMetrics：观察 Window 帧的阶段耗时

#### 9.1 FrameCallback、VsyncCallback、FrameMetrics 与 FrameTimeline 的分工

下表按工具列出各自的观察起点、能回答的问题，以及需要结合其他记录才能回答的问题。

| 工具 | 观察起点 | 能回答 | 不能单独回答 |
|------|----------|--------|--------------|
| `FrameCallback` | Choreographer callback | 帧时间步进；另记入口时间可看执行间隔 | GPU/present、具体阶段耗时 |
| `VsyncCallback` | App VSync dispatch | deadline、expected present、VSync ID | actual present、Window 各阶段耗时 |
| `FrameMetrics` | 硬件加速 Window 已渲染帧 | input/animation/layout/draw/sync/GPU/total/deadline | 独立 Surface 内容、panel 光学完成 |
| Perfetto FrameTimeline | App SurfaceFrame 与 SF DisplayFrame | expected/actual、jank type（异常原因）、present type（呈现结果）、跨层 token | 未采集的 vendor/面板细节 |

#### 9.2 关键指标怎么读

`FrameMetrics` 从 API 24 开始提供 Window 帧指标。我们常用的字段包括：

- `INPUT_HANDLING_DURATION`；
- `ANIMATION_DURATION`；
- `LAYOUT_MEASURE_DURATION`；
- `DRAW_DURATION`；
- `SYNC_DURATION`；
- `COMMAND_ISSUE_DURATION`；
- `SWAP_BUFFERS_DURATION`；
- `TOTAL_DURATION`；
- API 26 起的 `INTENDED_VSYNC_TIMESTAMP` 与 `VSYNC_TIMESTAMP`；
- API 31 的 `GPU_DURATION` 和 `DEADLINE`；
- API 36 的 `FRAME_TIMELINE_VSYNC_ID`。

`FrameMetrics.DEADLINE` 是时长，`FrameTimeline.getDeadlineNanos()` 是 `System.nanoTime()` 时间基准下的截止时刻。两者都用纳秒，但一个是时长、一个是时刻，要分开用。Android 17 从 `FRAME_DEADLINE` 减去 `INTENDED_VSYNC` 得到前者。`TOTAL_DURATION` 也从 `INTENDED_VSYNC` 算起，部分阶段并行，逐项相加未必等于总时长。

`getMetric()` 返回 `-1` 表示指标不可用，比较前要先排除。两个时长都有效时，`TOTAL_DURATION < DEADLINE` 表示 App 在窗口帧预算内完成，SF 和显示侧是否按时呈现要另查。

`FIRST_DRAW_FRAME` 为 1 表示这是窗口新布局的首次绘制。按官方建议，统计动画卡顿时通常要排除这类帧。分析冷启动时，再把它们单独拿出来看。

用 API 36 的 `FRAME_TIMELINE_VSYNC_ID` 关联 trace 时也要检查返回值：这个 tag 的 `getMetric()` 还检查 `Flags.jankApi()`，不可用时 `-1` 要先排除，别拿它去匹配。

#### 9.3 Listener 中先复制再异步处理

下面是硬件加速 Window 的监听片段。窗口要有可用的 DecorView，`metricsHandler`、`metricsWorker` 和 `consume` 由应用提供：

```kotlin
window.addOnFrameMetricsAvailableListener(
    { _, metrics, droppedReports ->
        val snapshot = FrameMetrics(metrics)
        metricsWorker.execute {
            consume(snapshot, droppedReports)
        }
    },
    metricsHandler,
)
```

回调传入的 `FrameMetrics` 对象会被框架复用，离开回调后原引用就不可再用。监听器执行太慢还会丢报告，`droppedReports` 记录的是上次回调以来丢失的报告数，和屏幕掉帧数是两回事。分工上，我们让回调线程只负责复制与入队，聚合、日志和上报放到其他线程。

#### 9.4 适用范围

FrameMetrics 面向某个硬件加速 Window。`SurfaceView`、视频、Camera、游戏引擎等可能有独立 Surface 和生产节奏；宿主 Window 的 FrameMetrics 看到的只是宿主自己的帧，这些内容 layer 的每一帧要结合对应 Producer、layer 和设备可提供的帧记录。Perfetto 的 FrameTimeline 文档仍注明不支持 SurfaceView，所以独立 Surface 上有没有 App Expected/Actual 轨迹，要先检查实际采集结果；缺失时继续使用 buffer、fence、Producer 和显示侧 trace 定位。

---

### 十、在 Perfetto 中定位 Choreographer 问题

#### 10.1 先看哪些轨迹

常见的观察对象包括：

- App 主线程：`Choreographer#doFrame <vsyncId>`；
- doFrame 子阶段：`input`、`animation`、`insets_animation`、`traversal`、`commit`；
- RenderThread：`DrawFrames <vsyncId>`，先与外层 `doFrame` 的 ID 核对；
- App FrameTimeline：Expected 与 Actual；
- SurfaceFlinger FrameTimeline：DisplayFrame（最终显示帧） Expected 与 Actual；
- `BufferTX - <layerName>`、buffer/fence 相关轨迹；
- `sched_wakeup`、`sched_switch`、Running/Runnable/Sleeping 状态。

trace 配置、平台版本和设备实现会影响轨迹是否出现。没有某条 counter 时，我们先检查数据源；机制有没有失效，要拿别的轨迹来确认。

#### 10.2 Expected 与 Actual 怎么读

Perfetto FrameTimeline 从 Android 12 开始可用：

- App Expected slice 表示系统给 App 生产目标帧的预算窗口，起点是 Choreographer callback 计划运行的时刻；
- App Actual 通常从 `Choreographer#doFrame` 或 NDK VSync 回调实际开始。普通 buffer 帧的时间戳有效时，终点取排队时刻与 acquire fence 信号时刻中较晚的一个；
- SF Actual 覆盖 SF、Composer 和 DisplayHAL。呈现反馈有效时，沿这条轨道核对显示栈的呈现结果；
- App SurfaceFrame 与 SF DisplayFrame 可通过 token 和 flow（Perfetto 中连接相关事件的因果线）关联。

有几种情况会影响读数。App 没有实际起点时，`SurfaceFrame` 可以借用预计起点；预测已过期时，源码从终点向前推一个起点。acquire fence 仍为 `SIGNAL_TIME_PENDING` 时，终点先取排队时间；丢弃帧则记丢弃时刻。

SF 的 present 时间无效或 fence 陈旧时，`DisplayFrame` 也有回退值。`commit()` 后没有合成时，`SurfaceFrame::onCommitNotComposited()` 甚至会用预计呈现时间做分类。遇到 `Expired Prediction`、`Dropped` 或异常 fence，先查线程和提交记录，别把切片长度直接当成实测耗时。

#### 10.3 一条可复用的 SQL

下面的查询用于列出目标进程的 App Actual FrameTimeline：

```sql
SELECT
  p.name AS process_name,
  a.ts,
  a.dur,
  a.surface_frame_token,
  a.display_frame_token,
  a.jank_type,
  a.on_time_finish,
  a.present_type,
  a.layer_name
FROM actual_frame_timeline_slice AS a
JOIN process AS p USING (upid)
WHERE p.name = 'com.example.app'
ORDER BY a.ts;
```

把 `com.example.app` 换成实际进程名。同名进程有多次启动时，先用 `upid` 区分进程实例。同一 token 有多行时，先按 `layer_name` 区分，再沿对应的 flow 或 `display_frame_token` 找显示帧。切片完整时，把查询结果中的 `ts` 和 `dur` 相加，得到的是 App Actual 的终点，别拿它当上屏时间。

#### 10.4 常见现象与可能原因

下表的每一行从一种现象出发，给出先检查的对象和可能原因。

| 现象 | 先检查 | 可能原因 |
|------|--------|----------|
| `VSYNC-app` 已出现，`doFrame` 晚 | 目标进程的 `Choreographer#onVsync`、Looper 里更早的消息、Runnable 等待、长任务、锁、Binder、GC | 事件还没送到该连接，或回调尚未得到执行机会 |
| `doFrame` 很长 | 五个子阶段和内部 slice | input/animation/traversal/RenderThread 同步成本 |
| `doFrame` 不长，App Actual 很长 | RenderThread、GPU、`queueBuffer` | App 后半段仍未完成 |
| App on-time，SF Actual 晚 | SF CPU/GPU、HWC、DisplayHAL | 系统显示侧错过目标 |
| callback cadence 平稳，FrameTimeline 高延迟 | Expected/Actual 整体偏移、buffer backlog | 帧率平稳但输入到显示延迟增加 |
| 一次 token 对应多个 App Actual slice | `layer_name` 和切片详情中的 `Is Buffer?` | 同一进程更新多个 Surface/layer |

#### 10.5 `doFrame` 长度与刷新周期的比较前提

“60 Hz 超过 16.6 ms 就算 jank”只适合做粗筛。现代设备可能运行 90/120 Hz、动态刷新率、ARR 或 App 帧率覆盖策略，App deadline 要按当帧的配置算，和裸显示周期是两个量；逐帧判断要另找依据。

我们逐帧判断时优先使用：

1. Expected timeline 的 deadline；
2. App Actual 的 `on_time_finish`、`jank_type`；
3. SF Actual 的 present 结果；
4. 沿 SurfaceFrame 与 DisplayFrame 的关联，核对这一帧的线程、GPU、buffer 和显示记录。

---

### 十一、缓冲积压恢复

#### 11.1 它处理的是队列积压后的延迟

标准 HWUI/BLAST 路径会把等待 buffer release 的时长回传给 Choreographer：

```text
BBQBufferQueueProducer::waitForBufferRelease() 统计等待时长
  → BLASTBufferQueue → CanvasContext/HardwareRenderer callback
  → ViewRootImpl 绑定 Choreographer.onWaitForBufferRelease()
  → 等待时长超过上一帧 interval 的一半
  → 标记 buffer stuffed
```

在这条 BLAST 路径上，没有可用 slot 或排队的 buffer 太多时，`BufferQueueProducer` 可能进入 `waitForBufferRelease()`。`BBQBufferQueueProducer` 等到释放通知、处理完释放并取得回调后，才上报这段耗时。超时或中断返回时不走这次上报。`onWaitForBufferRelease()` 只做标记，下一次 `doFrame()` 才由 `updateBufferStuffingState()` 决定恢复动作。

#### 11.2 恢复动作有 DELAY_FRAME 和 OFFSET

系统判定需要恢复后，动作用以下几种表示：

- `DELAY_FRAME`：主动申请下一次 VSync 并结束本次 `doFrame()`，给 Consumer 留出处理队列的时间；
- `OFFSET`：恢复期间把交给动画的帧时间向前偏移一个 frame interval；
- `NONE`：无需动作或恢复已经结束。

看到 `DELAY_FRAME` 时别只搜 `Choreographer#doFrame`。这条分支在外层 trace 开始前就返回了，可以从 `Choreographer#onVsync` 往后看 `Buffer stuffing recovery` 和下一次 VSync 申请。

状态机需要分清四个量：

- `isStuffed` 只表示 RenderThread 一侧刚报告过一次较长的 release wait；
- `isRecovering` 表示 App 帧时间线仍在恢复；
- `numberWaitsForNextVsync` 统计主动延迟，以及恢复期间因帧时间倒退或 FPS divisor 而再次请求 VSync 的次数；
- `accumulatedDelayNanos` 只累计 `DELAY_FRAME` 带来的动画延迟。

这些字段记录的是 Choreographer 如何恢复，单凭它们推不出 BufferQueue 中有多少块 buffer 在排队，或一共有多少块被占用。

`DELAY_FRAME` 跳过本轮全部五类回调。`OFFSET` 把传给回调的帧时间减去一个间隔，硬件时钟不会倒退。恢复期间若又发生迟到重同步，源码会在重新对齐后再扣掉这个间隔。检查空闲时，若从上次记录的未偏移帧时间算起，经过的完整间隔数超过 `numberWaitsForNextVsync + 1`，就重置恢复状态。

`buffer_stuffing_multi_recovery` 允许同一段动画多次主动延迟。只有在这条分支中同时开启 `buffer_stuffing_recovery_threshold`，才会在下一次主动延迟前检查累计值是否已达到 100 ms。每次增加的是一整个帧间隔，所以累计值可能越过 100 ms。设备是否启用这两个开关要另查。

Choreographer 的恢复动作和 FrameTimeline 的 `BufferStuffing` 标志来自不同的判断。前者看 BLAST 上报的等待时长；SF 的传统分类会对照上一帧的 latch 和预计呈现时间，实验分类还有按呈现偏差判断积压的分支。独立 SurfaceView、Camera、Codec 或自建渲染器有积压时，主线程的 Choreographer 未必会进入恢复。

<!-- gracker-diagram: ch02-03-stuffing-recovery -->
![release wait 标记积压，下一轮 doFrame 决定动作](../../assets/diagrams/ch02/ch02-03-stuffing-recovery.png)

图：标准 HWUI/BLAST 的较长 release wait 只先报告 stuffed 状态，恢复动作由后续 doFrame 决定。DELAY_FRAME 跳过本轮并再申请 VSync；OFFSET 改变动画帧时间。这两者描述的是 App 帧时间线的调整；队列深度和 FrameTimeline 的 BufferStuffing 分类各有各的读法。

Perfetto 可搜索：

- `Buffer stuffing recovery`；
- `buffer stuffed`；
- `Negative offset`；
- `dequeueBuffer` 等待；
- FrameTimeline 的 `Buffer Stuffing` jank type。

看到主动 delay 时，我们先检查缓冲区积压是否在下降、后续输入延迟有没有恢复，再决定是不是主线程计算慢的问题。

---

### 十二、Compose 与 Choreographer 的关系

#### 12.1 Compose 有自己的阶段，但仍使用 Android 帧时钟

Compose 官方把 UI 更新分为：

1. 组合（Composition）：决定显示哪些 UI；
2. 布局（Layout）：测量与放置；
3. 绘制（Drawing）：绘制内容。

Compose runtime 使用帧时钟推进动画和需要按帧运行的状态，承载 Compose 的 Android Window 最终仍参与 ViewRoot/HWUI 的窗口生产路径。纯 Compose 窗口通常与 View 页面共享 App Window、RenderThread、BLAST、SurfaceFlinger 和 HWC 后半段。

#### 12.2 Compose 三阶段与 Choreographer 五阶段的对应

Choreographer 的五类 callback 是 Android Looper 上的调度分类；Compose 的 Composition/Layout/Drawing 是 UI runtime 的工作阶段。二者粒度不同。

一次 Compose 状态变化可能：

- 触发 recomposition（重新执行受状态影响的组合逻辑）；
- 只触发 relayout，重新测量或放置；
- 只触发 redraw（重新绘制）；
- 因状态读取位置不同而跳过前面的阶段。

“Compose 的三阶段始终全部位于一个固定 Traversal 子切片”，这个说法过于绝对：我们在 trace 中要同时看 `Choreographer#doFrame`、Compose tracing、宿主 traversal 和 RenderThread。

#### 12.3 Platform 与 Jetpack 版本要分别记录

Android 17 / API 37 的 platform tag 只能说明系统这一侧；App 使用的 Compose runtime、compiler plugin、Kotlin 或 BOM（统一管理一组 Compose 库版本的物料清单）版本由 App 自己决定，同一系统镜像可以运行多种 Compose 版本。

我们做性能对比时至少记录：

- Android build/tag 与 vendor build；
- Compose Runtime/UI 与 BOM 版本；
- Kotlin 与 Compose compiler plugin；
- debug、profileable（允许采集部分性能数据）或 release 构建；
- 是否开启 composition tracing（记录 Compose 组合过程的 trace）；
- 刷新率、热状态和测试输入。

把这些条件记全，Compose slice 的跨版本差异才有归因的基础。

---

### 十三、Framework 与 kernel 的排查分工

Choreographer 位于用户态 framework，线程何时获得 CPU 由 kernel 决定。`FrameDisplayEventReceiver` 投递异步消息之后，目标线程仍可能处于：

- Running：正在执行其他代码；
- Runnable：已经可运行，但仍在 CPU 的 runqueue（可运行任务队列）中等待；
- Sleeping/Blocked：等待锁、futex（Linux 用户态同步原语的内核等待机制）、Binder、buffer 或其他资源。

两边的问题要分开看：framework 源码回答“回调何时被安排、按什么顺序执行”，kernel 调度轨迹回答“线程何时被唤醒、何时被调度上 CPU”。通用入口是 `kernel/sched/core.c` 和 `kernel/sched/fair.c`。

Perfetto 中看到 wakeup 到运行的长间隔时，我们再检查这几项：

- 线程优先级；
- CFS/fair 调度路径，也就是 Linux 普通任务的公平调度类；
- CPU contention（多个任务竞争 CPU），看有几个任务在竞争 CPU；
- cpuset（线程可运行在哪些 CPU 上）限定的可运行 CPU 集合和 uclamp（调度器利用率上下限）设定的利用率上下限；
- 热状态。

厂商调度策略要从这些项对应的 trace 或设备配置里看；仅凭 `doFrame()` 起点晚，还判断不了。

---

### 十四、排查清单

遇到 Choreographer 相关卡顿时，我们按下面顺序核对：

- 本帧由什么状态变化或 callback 触发？
- `mFrameScheduled` 前是否已有 pending frame？
- `FrameDisplayEventReceiver.onVsync()` 到 `doFrame()` 之间等了多久？
- 目标线程在等待 Looper、CPU、锁、Binder 还是 buffer？
- preferred timeline 的 deadline 与 expected present 是多少？
- `doFrame()` 是否发生 jitter 重同步、frame time 倒退或主动 delay？
- INPUT、ANIMATION、INSETS_ANIMATION、TRAVERSAL、COMMIT 哪一段变长？
- Traversal 内是 measure/layout/draw，还是 `syncAndDrawFrame()` 等待？
- App Actual 是否按时结束？GPU 与 buffer post 谁更晚？
- SF DisplayFrame 是否按时 present？
- 是否出现 `Buffer Stuffing`，恢复动作后 backlog（尚未处理完的缓冲区积压）是否下降？
- 当前刷新率、render rate、Compose 版本和 trace 配置是否与对照组一致？

---

### Choreographer 调度小结

1. Choreographer 是绑定 Looper 的帧回调调度器，负责安排 App 帧起点；后续的显示完成由 RenderThread、SurfaceFlinger 和显示侧接手。
2. callback 先进入五个队列，`mFrameScheduled` 合并同一 pending frame 的 VSync 申请。
3. 标准 View traversal 的同步屏障由 `ViewRootImpl` 管理，异步 VSync 消息可以穿过屏障。
4. 五阶段顺序固定为 INPUT、ANIMATION、INSETS_ANIMATION、TRAVERSAL、COMMIT；各阶段是否有工作取决于到期 callback。
5. `doFrame()` 还会处理 timeline 选择、jitter、frame time 单调性、FPS divisor 和 buffer stuffing recovery。
6. `frameTimeNanos` 是回调共享的帧时间，deadline 与 expected present 分别描述 ready 约束和呈现目标。
7. `FrameCallback` 适合观察帧时间步进；要看更完整的 Window 阶段和呈现结果，用 FrameMetrics 和 Perfetto FrameTimeline。
8. Compose 的 UI 阶段与 Choreographer callback 分类粒度不同，Platform 和 Jetpack 版本需要分别记录。

---

### 版本与实现范围

下表按版本列出与 Choreographer 相关的变化，以及分析时的影响。

| 版本 | 与 Choreographer 相关的变化 | 分析影响 |
|------|------------------|----------|
| Android 4.1 / API 16 | Project Butter（Android 针对界面流畅度的一组平台改进）引入 Choreographer | App 输入、动画和 traversal 开始围绕 VSync 调度 |
| Android 7.0 / API 24 | FrameMetrics 公开 | 可按 Window 帧观察阶段耗时 |
| Android 8.0 / API 26 | FrameMetrics 增加 `INTENDED_VSYNC_TIMESTAMP` 和 `VSYNC_TIMESTAMP` | 对照原计划和绘制使用的帧时间，不能拿它们替代回调入口的实测时间 |
| Android 10 / API 29 | Choreographer 已包含独立的 Insets animation callback 类别 | 五阶段顺序包含 `INSETS_ANIMATION` |
| Android 12 / API 31 | SurfaceFlinger/Perfetto FrameTimeline 可用；FrameMetrics 增加 GPU duration/deadline | App 与 SF 可以按 token 分析 expected/actual；此时还没有 API 33 的公开 `Choreographer.FrameData` |
| Android 13 / API 33 | 公开 `VsyncCallback`、`FrameData`、`FrameTimeline` | App 可读取候选 timeline、deadline 和 VSync ID |
| Android 16 / API 36 | FrameMetrics 公开 `FRAME_TIMELINE_VSYNC_ID` | 线上 Window 指标更容易与 trace token 关联 |
| Android 17 / API 37 | `android-17.0.0_r1` 的五类回调、多条候选时间线和缓冲积压恢复 | 分析其他版本时，先核对 `doFrame()` 的分支与功能开关 |

表中的 API 级别说明应用从何时可以调用公开接口。某个内部方法出现在 Android 17 的源码里，并不说明它在这一版才引入。

---

### 常见误区

#### 误区 1：一次 `invalidate()` 对应一次 VSync

`ViewRootImpl.mTraversalScheduled` 和 `Choreographer.mFrameScheduled` 都会合并重复请求，多次失效可以共享一次 traversal 和一次 VSync 申请。

#### 误区 2：每个 VSync 都会执行 `doFrame()`

App 按需申请单次 VSync：有 pending frame 才申请，收到 event 后也可能因无工作、buffer recovery、frame time 检查或 FPS divisor 提前返回。

#### 误区 3：INPUT 阶段处理所有触摸事件

普通输入可以异步处理。Choreographer INPUT 重点包含 batched motion event 的帧同步消费和重采样。

#### 误区 4：`FrameCallback` 就是帧率监控的完整答案

回调参数可以用来观察帧时间的步进。即便步进均匀，RenderThread、GPU、buffer 排队、SF 合成或 present 仍可能迟到。

#### 误区 5：`doFrame()` 超过显示周期就一定掉帧

结果由 deadline、候选 timeline 和后半段执行共同决定，判断具体帧要用 FrameTimeline 的 expected/actual 和 jank type。

#### 误区 6：同步屏障由 Choreographer 插入

标准窗口 traversal barrier 由 `ViewRootImpl` 插入和移除；Choreographer 的异步消息能够穿过屏障。

#### 误区 7：COMMIT 表示 buffer 已显示

COMMIT 是 App 在 traversal 之后执行的回调。仅凭这个阶段结束，判断不了 RenderThread 已执行到哪里，也判断不了 SF 是否选中了这块 buffer。

---

## 系统合成节奏与显示帧率策略

应用提交 buffer 之后，事情还没完：SurfaceFlinger 还要选合成时刻、latch 内容、协调显示模式。我们核对一帧时，App deadline 与 SF deadline 要分开看。

分析显示调度时，我们先分开问两个问题：下一帧该在什么时间唤醒 App 和 SurfaceFlinger？当前内容适合哪个渲染帧率和显示模式？后一个问题的答案会影响前一个问题的预算。

第一类由 `VsyncSchedule`、`VSyncPredictor`、`VSyncReactor`、`VSyncDispatch`、`EventThread` 等组件协作完成；第二类由 layer frame-rate vote（图层帧率投票）、`LayerHistory`、`RefreshRateSelector` 和设备策略共同决定，图层把自己的帧率诉求作为 vote 投给系统。`Surface.setFrameRate()` 影响的是第二类决策。第一类里的单次 VSync 请求由 `EventThread::requestNextVsync()` 处理。排查卡顿或刷新率异常时，我们先把问题归到其中一类，再找对应的组件。

HWC 与面板 TE、DRM/KMS、厂商 VRR 驱动仍取决于具体设备，这一部分只能在设备侧核对。

### 一、三种频率与两个时间点

分析显示问题时，我们至少要区分三种频率：

- **内容帧率**：内容自身产生新画面的速度，例如视频的 24 fps。
- **渲染帧率**：App 或某个 layer 希望提交新 buffer 的速度，例如游戏限制为 60 fps。
- **显示刷新率**：显示设备当前模式的输出速率，例如 120 Hz。

在 VRR 模型里还要区分两个速率：

- **VSync rate**：面板时间事件或 TE 所在的节拍。
- **Peak refresh rate**：当前模式允许的最高刷新速率。

二者在固定刷新率模式中通常一致；到了 ARR 或 VRR 模式就可能分离，`DisplayMode::getVsyncRate()`、`getPeakFps()` 和 `VSyncPredictor::minFramePeriod()` 表达的就是这种差异。所以看到 120 Hz 模式时，每个 TE 是否都对应一帧，还要再看 VSync rate 与 render rate 的关系。

调度时间线上还要区分：

- **wakeup time**：调度器应当唤醒回调的时间；
- **expected present time**：这次工作的目标显示时间。

读 FrameTimeline 时，我们拿预计开始时间和实际开始时间比，判断线程有没有晚开工；拿截止时间和实际完成时间比，判断有没有超出预算。至于这帧什么时候显示，还要沿着图层的 token 找到对应的 SF 显示帧，核对预计呈现时刻和有效的呈现反馈。

### 二、VSync 调度骨架

每个物理显示都有自己的 `VsyncSchedule`。它组合三部分：

- `VSyncPredictor`：根据有效时间戳预测后续 VSync；
- `VSyncReactor`：管理硬件 VSync、present fence、模式切换与重新采样；
- `VSyncDispatchTimerQueue`：把多个消费者的目标 VSync 换算成定时回调。

每块物理屏都有自己的时序状态，SF 主循环和 EventThread 跟着哪块屏走？`Scheduler` 选出基准屏（pacesetter display）。切换时，`promotePacesetterDisplay()` 通过 `applyNewVsyncSchedule()` 更新 SF `MessageQueue` 和已有 `EventThread` 使用的调度源。

硬件样本、预测和回调的总体关系见前文“组件关系”图。

HWC 回调的入口是 `SurfaceFlinger::onComposerHalVsync()`，随后进入 `Scheduler::addResyncSample(displayId, timestamp, period, source)`。回调可能同时携带 HWC 估算的 period，也可能只有时间戳；`VSyncReactor` 再根据当前模式和采样状态决定是否继续启用硬件 VSync。

源码入口：

- [`VsyncSchedule.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/VsyncSchedule.cpp)
- [`VSyncReactor.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/VSyncReactor.cpp)
- [`Scheduler.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/Scheduler.cpp)

#### 2.1 Predictor、Reactor、Dispatch 各自的常量

这几个常量分属三个组件，我们排障时容易把它们混成一套“误差阈值”：

| 常量 | Android 17 值 | 负责的机制 |
|---|---:|---|
| Predictor history 与 minimum samples | 默认配置 20、6 | 20 是容量，普通模式的拟合门槛可随渲染帧率降至 3 |
| Predictor discard outlier percent | 20% | 时间戳相位校验、近重复样本判断与拟合周期偏差校验 |
| `VSyncTracker::kPredictorThreshold` | 200 ms | 限定拟合样本的时间窗口，参与动态门槛计算，也用作部分重新采样请求的默认节流间隔 |
| Reactor period allowance | 10% | 模式切换时确认观测周期是否接近目标周期 |
| Dispatch timer slack | 500 µs | 合并时间相近的 callback 唤醒 |
| Dispatch minimum VSync distance | 3 ms | 避免把同一或过近的目标当成两次独立 VSync |

看预测是否稳定，我们先查有效样本数和估计周期。查两次定时回调为什么合并或改期，再看分发器的两个时间阈值。

### 三、VSyncPredictor 如何建立时间模型

普通模式下，未设置渲染帧率时拟合门槛为 6。设置后，按 `min(6, max(3, floor(200 ms / 渲染周期)))` 计算。样本不足时预测器先用理想周期。另有一条单样本路径：创建预测器时若 `use_last_vsync_predict`、VRR 配置与 `kPresentFences` 同时满足，历史容量和配置门槛都为 1。

我们查具体设备时，先用创建日志确认模式，再看 `dumpsys SurfaceFlinger` 中的预测器状态。开启相应跟踪后，`VSP-numSamples` 可以用来对照这次计算的有效样本数。

#### 3.1 `validate()` 检查的是什么

没有可用的近期样本时，`validate()` 把新时间戳当作首个样本。已有近期样本时，再做三步检查：

1. 以理想 VSync period 为模，检查新时间戳的相位是否落在已有模型的容差内；
2. 从历史里寻找与新样本最接近的时间戳，并优先考虑 200 ms 内的近期样本；
3. 如果两者距离小于一个周期的 20%，把新时间戳视作重复样本。

以递增的时间戳为例，源码先算它与上一个有效样本的时间差，再对理想周期取余并折成整数百分比。结果从 20 到 80（含两端）会被拒绝。落在周期两端附近的样本还要过近重复检查。

#### 3.2 多样本模式做线性拟合

样本足够后，`VSyncPredictor` 通过最小二乘法拟合时间戳序列：

```text
timestamp(n) ≈ intercept + slope × sequence(n)
```

`slope` 是估计周期，`intercept` 是相对于最老有效样本的截距。实现先从各时间戳中减去这个样本的时间戳，再放大序号做定点运算。拟合周期与理想周期的偏差达到 20% 时，预测器恢复理想周期并清空样本。这里的 20% 既不是逐个样本的残差上限，也不是要丢弃的样本比例。

只有一个有效样本时，预测器以该脉冲为基准，按理想周期外推。仅凭样本少，我们既断定不了开启了单样本模式，也断定不了预测器出了故障。

#### 3.3 ARR 下的最小帧间隔

`idealPeriod()` 来自当前模式的 `vsyncRate`。`minFramePeriod()` 把模型中的周期乘以 `mNumVsyncsForFrame`。这个倍数怎么算？用峰值刷新率对应的周期除以 VSync 周期，再四舍五入。前面 240 Hz 的 TE、120 Hz 的峰值刷新率，算出来就是两个 tick。这个值约束预测器安排连续呈现的最小间隔，实际呈现时间仍要查 fence。

`setRenderRate()` 对相位的处理分三种情况：

- `applyImmediately = true` 时，当前 timeline 直接更新 render rate；
- 延迟应用且切到更高 render rate 的特定路径会重置 timeline；
- 其他延迟切换会冻结旧 timeline，并加入承载新 render rate 的 timeline。

模式切换附近出现不均匀的预测间隔时，我们要结合 timeline 过渡、真实 present fence 和显示模式事件一起判断；单看一两个 interval，很容易把它误判成掉帧。

源码依据见 [`VSyncPredictor.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/VSyncPredictor.cpp) 与 [`VSyncTracker.h`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/VSyncTracker.h)。

### 四、VSyncReactor 如何决定重新采样

软件预测仍要由真实显示结果校正。`VSyncReactor` 接收两类输入：

- HWC VSync 时间戳及可选 period；
- present fence 表示的实际 present 时间。

`periodConfirmed()` 在周期确认期间通常优先比较 HWC 上报的周期，缺少该值时改看相邻硬件时间戳之差。误差要严格小于目标周期的 10%。有两个例外：支持 kernel idle timer 且周期未变时，即便 HWC 给了周期也会舍弃该值；处于 `DOZE` 或 `DOZE_SUSPEND` 时直接确认。

present fence 可靠且允许使用时，Reactor 会把已发信号的时间戳交给预测器。尚未发信号的 fence 可以暂存，样本被拒绝则重新请求硬件采样并进入周期确认。如果外部配置要求忽略 present fence，Reactor 会继续请求硬件样本。

在 trace 里，我们能把这套控制逻辑对到两类现象：

- 一段时间内 HW VSync 重新密集出现，可能是模型正在重新采样，先别归因到 App 头上；
- 模式切换时 present fence 没进入 Predictor，可能是 Reactor 主动忽略；fence 有没有丢，要另行确认。

### 五、VSyncDispatch 如何反推唤醒时间

消费者注册回调后，`VSyncDispatchTimerQueueEntry::schedule()` 根据工作预算寻找目标 VSync。下面我们只列出初次调度、无需调整目标时的时间关系：

```text
earliest = max(lastVsync, now + workDuration + readyDuration)
nextVsync = tracker.nextAnticipatedVSyncTimeFrom(
    earliest,
    committedVsyncOpt.value_or(lastVsync)
)
nextWakeup = max(now, nextVsync - workDuration - readyDuration)
nextReady = nextVsync - readyDuration
```

这组计算先找到满足工作预算的目标 VSync，再减去工作与准备时长得到唤醒时间。`workDuration` 是消费者完成自身工作的预算；`readyDuration` 表示消费者必须提前多久准备好，两个 duration 各有分工：

- 对 App 这类 SF 外部消费者，`readyDuration` 通常使用 SF 的工作时长，为后续 latch、compose（合成）和 present 留出预算；
- 对 SF 内部消费者，`readyDuration` 通常为 0。

重新调度处于 armed 状态的回调时，`schedule()` 会比较新旧目标时刻和唤醒时刻。只要其中一项推迟超过 3 ms，就保留原目标，按新预算重算唤醒时间。这个阈值就是 minimum VSync distance。`adjustVsyncIfNeeded()` 也用它避开已分发或过近的目标。至于哪些回调能共用一次定时器唤醒，要看 500 µs 的 timer slack 和定时器本身迟到了多久。

源码依据见 [`VSyncDispatch.h`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/VSyncDispatch.h) 与 [`VSyncDispatchTimerQueue.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/VSyncDispatchTimerQueue.cpp)。

### 六、App 与 SurfaceFlinger 是两条调度路径

#### 6.1 App 请求下一次 VSync

App UI 路径从 `DisplayEventReceiver::requestNextVsync()` 开始，经 Binder 请求到 `EventThreadConnection`，再由 `EventThread` 标记该连接需要一次 VSync。EventThread 的 VSync callback 由 pacesetter schedule 的 Dispatch 驱动，事件最终回到 `DisplayEventReceiver`，由 Choreographer 组织 input、animation、traversal 等工作。

连续 VSync 与 one-shot request（单次请求）在 EventThread 内有不同状态；`requestNextVsync()` 对已经待处理的请求只记一次。App 侧发生阻塞时，我们可以沿 `Choreographer`、`DisplayEventReceiver`、EventThread connection（连接）和 Dispatch registration（注册项）逐级确认。

#### 6.2 SurfaceFlinger 请求合成帧

SurfaceFlinger 在 transaction、buffer latch、mode change（显示模式变化）等事件到来时调用 `scheduleCommit()` 或 `scheduleFrame()`。SF `MessageQueue::scheduleFrame()` 使用以下时长：

```text
workDuration = sfWorkDuration - workDurationSlack
readyDuration = 0
```

Dispatch 回调通过 MessageQueue 投递帧消息。`Scheduler::onFrameSignal()` 先调用 `commit()`，返回 `false` 就结束本轮，返回 `true` 才继续合成。App 与 SF 即便瞄准同一个预计呈现时刻，也会按各自的预算安排唤醒。

下面的流程图只展示 SF 侧从状态变化到显示提交的调度路径：

```mermaid
flowchart LR
    CHANGE["transaction / buffer / mode change"] --> SC["SurfaceFlinger::scheduleCommit()"]
    SC --> SFQ["MessageQueue::scheduleFrame()"]
    SFQ --> DIS["VSyncDispatch"]
    DIS --> MSG["SF frame message"]
    MSG --> COMMIT["commit"]
    COMMIT -->|false| ENDNOW["本轮不合成"]
    COMMIT -->|true| COMP["composite / present"]
```

所以，我们看到 `VSYNC-sf` 或 commit 时，下一步先查这一轮需不需要合成。只有进入合成路径，才继续追目标图层、HWC 提交和 present fence。

#### 6.3 WorkDuration 与旧 phase offset 的关系

`Scheduler::setVsyncConfig()` 最终向 EventThread 写入 `appWorkDuration` 与 `sfWorkDuration`，向 SF MessageQueue 写入 `sfWorkDuration`。Dispatch 当前用的就是持续时间语义。

不过，`VsyncConfiguration` 同时保留 `PhaseOffsets` 和 `WorkDuration` 两套配置实现；默认工厂还会依据 `debug.sf.use_phase_offsets_as_durations` 属性选择实现。旧 offset 会先转换成 `VsyncConfig` 中的 duration。所以写排障结论时，我们写“当前分发以 work duration 和 ready duration 计算”；“Android 17 已删除 phase offset 配置”这个说法和源码对不上。

### 七、frame-rate 请求如何进入刷新率选择

frame-rate 请求的主路径与 `requestNextVsync()` 分离：

```mermaid
flowchart LR
    API["View / Surface / SurfaceControl frame-rate request"] --> TX["layer transaction state"]
    TX --> SNAP["LayerSnapshot frameRate"]
    SNAP --> HIST["SurfaceFlinger::updateLayerHistory()"]
    HIST --> CHOOSE["Scheduler::chooseRefreshRateForContent()"]
    CHOOSE -->|可切换| SUM["LayerHistory::summarize()"]
    SUM --> POLICY["Scheduler::applyPolicy()"]
    POLICY -->|策略输入有变化| MODES["Scheduler::chooseDisplayModes()"]
    MODES --> RRS["RefreshRateSelector::getRankedFrameRates()"]
    RRS --> DECISION["mode / render-rate decision"]
```

`SurfaceFlinger::updateLayerHistory()` 遍历 FrontEnd 生成的图层快照，按帧率、buffer、动画、几何和可见性等变化更新历史。图中箭头表示数据流。SF 在更新图层并尝试 latch 后调用 `chooseRefreshRateForContent()`；不允许切换时直接返回。允许切换时，它才调用 `summarize()`，把结果交给 `applyPolicy()`。策略输入没有变化就不必重新评分。

`LayerHistory::summarize()` 把历史与当前属性整理成 `LayerRequirement`（图层刷新率需求）。`RefreshRateSelector` 处理的 vote 类型包括：

- `NoVote`：没有主动投票；
- `Min`、`Max`：选择允许范围的最低或最高帧率；
- `Heuristic`：根据 buffer 历史推断；
- `ExplicitDefault`：显式帧率请求，使用默认兼容策略；
- `ExplicitExactOrMultiple`：请求精确帧率或其整数倍；
- `ExplicitExact`：请求精确帧率；
- `ExplicitGte`：请求不低于指定值；
- `ExplicitCategory`：按高、低、普通等类别请求。

每个 requirement 还带 owner UID（所属进程身份）、desired refresh rate（期望刷新率）、seamlessness（是否要求无缝切换）、category（请求类别）、weight（权重）、focused（是否聚焦）、smooth-switch-only（仅允许平滑切换）与 layer filter（图层筛选条件）等信息。

选择器在 display policy（显示策略）、primary 与 app request（系统主范围与应用请求范围）、mode group（模式组）和设备能力允许的候选中评分，并结合 touch、idle、power-on-imminent（即将点亮屏幕）等全局信号。

应用提交的 frame rate 只是投票输入，最终可能被这些条件压低或覆盖：

- 当前 display policy 不允许该候选；
- 多个可见 layer 的请求冲突；
- 不同图层占用的面积和焦点状态不同。`LayerHistory::summarize()` 用变换后的边界矩形面积除以显示面积得到 `weight`，另存 `focused`。焦点不是权重加成：例如允许非无缝切换的图层未聚焦时，选择器会跳过它的跨组候选；
- 切换要求 seamless，而目标模式需要非无缝切换；
- 省电、idle、触摸或热管理策略介入；
- 多显示的 pacesetter 与 follower 约束不允许各自任意选择。

源码依据见 [`SurfaceFlinger.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp)、[`LayerHistory.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/LayerHistory.cpp) 与 [`RefreshRateSelector.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/RefreshRateSelector.cpp)。

### 八、MRR、ARR 与应用 API

#### 8.1 MRR：在离散显示模式之间切换

MRR 设备通常暴露 60 Hz、90 Hz、120 Hz 等离散 mode。SurfaceFlinger 选出候选后，还要由 mode switch（模式切换）、HWC 和显示驱动执行。跨 mode group 或需要重新训练显示链路的切换可能黑屏或抖动，compatibility（兼容模式）与 change strategy（切换策略）的取值会影响是否允许切换。

#### 8.2 ARR：同一模式内调整帧间隔

Android 15 在平台层引入 ARR。满足前文所列的 Android 15 QPR1 及以上系统和设备条件时，面板可以在同一个 VRR mode 内按呈现节奏调整刷新间隔，不必为每次变化切换显示模式。

ARR 能支持的帧率范围由设备决定：设备通常受离散 VSync step（步进间隔）、最小帧间隔、面板范围和 HWC 实现约束，应用把 57 fps 传入 API，显示器未必会稳定输出 57 Hz。

#### 8.3 公开 API 与引入版本

下表按 Android 版本整理公开的帧率相关 API。

| Android 版本 | 公开能力 |
|---|---|
| Android 11（API 30） | `Surface.setFrameRate(float, int)` 声明内容帧率和兼容策略。媒体指南面向以 API 30 或更高版本为目标的应用 |
| Android 12（API 31） | 新增 `Surface.setFrameRate(float, int, int)`。两参数版本只允许无缝切换，三参数版本可用 `CHANGE_FRAME_RATE_ALWAYS` 表达接受非无缝切换 |
| Android 15（API 35） | `View.setRequestedFrameRate()`、`View.setFrameContentVelocity()`；Window 增加触摸 boost 与省电平衡控制 |
| Android 16（API 36） | 新增 `Display.hasArrSupport()` 和 `Display.getSuggestedFrameRate(int)`，恢复使用 `Display.getSupportedRefreshRates()` |
| Android 17（API 37） | `Display.getFrameRateVelocityMapping()`，为 View fling（快速滑动）的速度到帧率映射提供设备建议 |

`getSupportedRefreshRates()` 从 API 21 提供，API 23 至 35 标为弃用。到 API 35 为止，它只返回默认模式的刷新率。API 36 起，它返回显示设备支持的渲染帧率。要枚举模式，从 API 23 起可以查 `getSupportedModes()`，但返回值也可能包含系统生成的模式（synthetic modes），单凭列表项数推不出物理模式数。

`getSuggestedFrameRate(int)` 返回建议值，一般先用普通档，确有需要再选高档。它只接受 `Display.FRAME_RATE_CATEGORY_NORMAL` 或 `Display.FRAME_RATE_CATEGORY_HIGH`，传入其他值会抛出 `IllegalArgumentException`。

`getFrameRateVelocityMapping()` 的结果只适用于当前屏。窗口换屏后，从窗口所在的 `Display` 重新查询；收到 `DisplayListener.onDisplayChanged()` 时也要重查。这个 tag 里该方法带有 `FLAG_FRAME_RATE_MAPPING_API` 标记，我们要核对目标 SDK 和设备实现。

View 需要重绘时，`setRequestedFrameRate()` 的偏好会影响下一帧。对 `ViewGroup` 设置的值不会自动传给子 View。`setFrameContentVelocity()` 只对可滚动组件有效，只看速度大小，单位是像素/秒，重绘时会重置。自定义滚动组件在 fling 期间要逐帧更新速度。手指还没离开屏幕时，触摸提频也会影响结果。官方不建议关闭触摸提频，以免影响交互体验。关闭 ARR 还可能增加功耗，只有它严重影响使用体验时才考虑关闭。

直接管理图层的组件可用 `SurfaceControl.Transaction.setFrameRate()`（API 30 起可指定帧率和兼容策略，API 31 起可另指定切换策略）。`Surface.setFrameRate()` 只对交给系统合成器显示的 Surface 有效；如果消费者是编码器，它不会改变显示刷新率，也起不到给生产者限速的作用。

`Surface.setFrameRate(FrameRateParams)` 受 `FLAG_ARR_SETFRAMERATE_API` 控制。`Surface.java` 的 `TODO(b/362798998)` 指出区间传递尚未完成：固定源帧率非零时优先传该值，否则传期望下限。这个版本没有把上下限一起传给 `nativeSetFrameRate()`，据此也就推不出系统会按区间选帧的结论。

参考：

- [Frame rate（Android media）](https://developer.android.com/media/optimize/performance/frame-rate)
- [Android Developers：Adaptive refresh rate 与 View 帧率投票](https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate)
- [AOSP：Adaptive refresh rate 的设备支持条件与 Composer HAL 接口](https://source.android.com/docs/core/graphics/arr)
- [`Surface.setFrameRate()`](https://developer.android.com/reference/android/view/Surface#setFrameRate(float,%20int))
- [`Display` API](https://developer.android.com/reference/android/view/Display)

### 九、24 fps、30 fps 内容该选什么刷新率

判断候选时，我们先看整数倍关系，再看切换成本：

- 24 fps 在 120 Hz 上每帧可显示 5 个刷新周期，节奏均匀；
- 30 fps 在 60 Hz、90 Hz、120 Hz 上分别对应 2、3、4 个周期；
- 24 fps 在 90 Hz 上不是整数倍，若固定在 90 Hz，系统可能采用不均匀 cadence；
- 从 120 Hz 切到 60 Hz 可能降低功耗，但 mode switch 成本、其他 layer 请求和交互状态可能让系统暂时保留 120 Hz。

播放视频时，向对应的 Surface 声明源帧率，保留小数，兼容策略用 `FRAME_RATE_COMPATIBILITY_FIXED_SOURCE`。暂停或播完后，若 Surface 仍然可见但不再提交新帧，把请求帧率设为 0，清除旧偏好。Surface 已隐藏或销毁时不必特意清除。

非无缝切换可能短暂黑屏，需要用户设置和应用都允许。Android 媒体指南建议电影等长视频用 `CHANGE_FRAME_RATE_ALWAYS`，预计只播几分钟或更短时则不建议用。即便双方都允许，系统也不保证切换。

非视频内容用 `FRAME_RATE_COMPATIBILITY_DEFAULT`。游戏还要结合目标 FPS、交换间隔、Frame Pacing 和热预算控制生产节奏。普通 UI 即使降低了渲染频率，也要按帧时间推进动画。

### 十、多显示：确认节拍基准设备

Scheduler 为每个已注册的物理 display 保存独立的 selector（刷新率选择器）与 `VsyncSchedule`。SurfaceFlinger 主循环需要一个时间基准，因此会选择 pacesetter display，并让 EventThread 与 SF MessageQueue 使用它的 schedule。

多屏场景下，我们需要确认两点：

1. 外接显示器存在时，主合成节拍未必来自内屏；
2. follower display（跟随显示设备）的 mode 与 render-rate 选择可能受 pacesetter 限制，除非相应 feature flag（功能开关）允许更独立的选择。

某个 display 的 HWC VSync 出现了，它是不是在驱动 App 的 `Choreographer`，我们还要同时查看 display ID、pacesetter 变化、active mode（当前显示模式）与 EventThread 使用的 schedule。

### 十一、用 FrameTimeline 和 Perfetto 定位问题

我们推荐同时开启：

- FrameTimeline；
- SurfaceFlinger 的 `gfx`（SurfaceFlinger）事件；
- Choreographer 的 `view` 事件；
- `sched` 调度数据与 CPU frequency（频率）；
- HWC、VSync、fence 与 GPU 相关数据源；
- 存在模式切换时的 display mode 与 power 事件。

#### 11.1 先对齐同一帧

我们优先用 VSync ID 或 token 把 App frame、SurfaceFrame 与 DisplayFrame 关联到同一帧，再比较：

- predicted start、deadline、present；
- actual start、end、present；
- App buffer 是否按时进入 BufferQueue；
- SF 是否及时 latch、compose 并提交 HWC；
- present fence 是否晚于 expected present。

`impl::TokenManager` 使用最多 `kMaxTokens = 500` 个槽位保存预测：未满时追加，满后按 `assignedToken % kMaxTokens` 覆盖最旧记录。查询从最近的槽位向前查找，对有效的 VSync ID，找不到记录时 `SurfaceFrame` 标为 `Expired`；传入无效 ID 则是 `None`。头文件里有“120 ms”的注释和 `flushTokens()` 声明，但 `FrameTimeline.cpp` 的生成和查询路径并没有按这个时间清理记录。预测丢失时，先查从创建到消费隔了多久，这期间又生成了多少个 token。[源码：TokenManager](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)

#### 11.2 Jank 类型要按责任域解释

`JankType` 中，除 `None` 外有 15 个 bit flag（位标志）：

- `DisplayHAL`
- `SurfaceFlingerCpuDeadlineMissed`
- `SurfaceFlingerGpuDeadlineMissed`
- `AppDeadlineMissed`
- `AppResyncedJitter`
- `PredictionError`
- `SurfaceFlingerScheduling`
- `BufferStuffing`
- `Unknown`
- `SurfaceFlingerStuffing`
- `Dropped`
- `NonAnimating`
- `DisplayNotOn`
- `DisplayModeChangeInProgress`
- `DisplayPowerModeChangeInProgress`

`SurfaceFrame::isSelfJanky()` 检查的掩码只含 `AppDeadlineMissed`、`Unknown` 和 `AppResyncedJitter`。这是统计分类，单凭 `Unknown` 还证明不了问题出在应用。`FrameTimeline.cpp` 同时维护两套分类结果，例如 `AppResyncedJitter` 在实验分类分支中根据 `mVsyncResyncedJitter > 0` 置位。要核对 trace 实际输出的字段，这 15 个标志未必都能在同一条记录里看到。完整定义见 [`JankInfo.h`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/libs/gui/include/gui/JankInfo.h) 与 [`FrameTimeline.cpp`](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp)。

#### 11.3 排查顺序

**第一步：确认显示上下文。**

记录 display ID、pacesetter、当前模式、峰值刷新率、VSync rate、ARR 支持情况、模式切换和电源状态。再读当帧 Expected 的起止时间，别把 8.33 ms 或 16.67 ms 的刷新周期直接当作 App 预算。

**第二步：判断 App 是否按时提交 buffer。**

查看 `Choreographer#doFrame`、主线程 traversal、RenderThread 与 GPU、`queueBuffer` 和 App FrameTimeline。若出现 `AppDeadlineMissed`，继续追踪 CPU 调度、锁、GC、Binder 或 GPU 工作负载。

**第三步：判断 SF 与 HWC 是否按时 present。**

先核对提交和 acquire fence，确认 App 何时就绪。若 FrameTimeline 标出了 `SurfaceFlingerCpuDeadlineMissed`、`SurfaceFlingerGpuDeadlineMissed` 或 `DisplayHAL`，再看 SF 何时 latch、采用了哪种合成方式。涉及 GPU 合成时，核对 GPU 完成时间，再对照 HWC 的 validate、present 记录和 fence 信号时间。

**第四步：检查预测与模式过渡。**

看到 `AppResyncedJitter`，先查 App 主线程何时进入 `doFrame()`，再对照 `resynced to` 和原始帧时间。看到 `PredictionError` 或周期突变，再核对实际呈现、模式切换、Reactor 重新采样、预测器的有效样本数和渲染帧率变化。

**第五步：审查 frame-rate vote。**

显示模式“不按应用请求切换”时，查看可见 layer vote、focused 与 weight、seamlessness、全局 touch 与 idle 信号、policy 范围和多显示约束。只检查应用传入的 FPS，解释不了 selector 的结果，要把上面这些输入一起看。

### 十二、源码阅读路线

我们可以按以下顺序阅读源码：

1. `SurfaceFlinger::initScheduler()`：查看 EventThread 与 SF MessageQueue 分别获得的持续时间；
2. `VsyncSchedule.cpp`：看 tracker（预测跟踪器）、controller、dispatch 的创建参数；
3. `VSyncPredictor.cpp`：看样本校验、拟合、timeline 与 render rate；
4. `VSyncReactor.cpp`：看 HW VSync、present fence 和 period transition（周期过渡）；
5. `VSyncDispatchTimerQueue.cpp`：看 target、wakeup、ready 的换算；
6. `EventThread.cpp` 与 `MessageQueue.cpp`：区分 App 和 SF callback；
7. `SurfaceFlinger::updateLayerHistory()`：看 snapshot 如何进入 layer history；
8. `RefreshRateSelector.cpp`：看 vote、policy、scoring（评分）与最终候选；
9. `FrameTimeline.cpp`：用预测、实际 present 和 jank 分类校验结论。

内核基线主要用于确认通用时间、fence、DRM/KMS 基础设施的适用版本。某款设备能否执行 ARR、最小间隔是多少、模式切换是否无缝，还要补充对应 kernel module（内核模块）、Composer HAL、panel timing（面板时序）和实机 trace 才能回答。

### 常见误区

#### 收到 VSync 就代表马上显示

App 收到的是面向 predicted present 的调度事件，之后还有 App 工作、buffer queue、SF latch 与 compose、HWC present 和面板扫描输出这一整段路。

#### 向 Surface 声明 60 fps 就会固定屏幕为 60 Hz

这只是 layer vote；SurfaceFlinger 还要综合其他 layer、策略、设备能力和切换成本做决定。

#### “120 Hz 的每一帧都只有 8.33 ms App CPU 时间”

8.33 ms 只是刷新周期。App 的工作预算由 wakeup VSync config（唤醒配置）和调度目标共同决定，线程实际何时获得 CPU 还取决于内核调度；流水线可以跨周期，ARR 也可能让实际 frame interval 与 TE 周期不同。

#### “present fence 可以完全替代 HW VSync”

两者都能提供时间参考，但 Reactor 会根据可靠性和模式切换状态选择是否采纳：过渡期可能忽略 present fence，并重新启用硬件 VSync。

#### 看到 `PredictionError` 就说明 Predictor 算法有 bug

先核对预测和实际呈现的偏差、fence 是否有效，再看模式切换与采样记录。仅凭这个标志，定位不到预测、合成或显示后段的某一行代码。

## 结论

显示调度可以按两条主线理解：

- 时间线：真实 VSync 与 present 样本进入 Reactor 和 Predictor，Dispatch 再按 work duration 与 ready duration 唤醒 App 和 SF；
- 策略线：layer 的 frame-rate 请求进入 snapshot 与 LayerHistory，RefreshRateSelector 综合 policy、候选模式和全局信号做选择。

排查时先认准显示器和基准屏。若 `doFrame()` 晚，沿事件分发、Looper 和 CPU 调度往前查；若 App 已按时完成，沿同一图层的 token 查 SF 是否 latch、是否合成，再核对呈现反馈。如果帧率或显示模式不符合预期，就回头核对各图层的投票和显示策略。

## 参考资料

- AOSP Android 17：`frameworks/native/services/surfaceflinger/Scheduler/`
- AOSP Android 17：`frameworks/base/core/java/android/view/Choreographer.java`
- AOSP Android 17：`frameworks/base/core/java/android/view/DisplayEventReceiver.java`
- AOSP Android 17：`frameworks/native/libs/gui/DisplayEventReceiver.cpp`
- AOSP Composer3 v3：`DisplayConfiguration.aidl`、`VrrConfig.aidl`、`DisplayCommand.aidl`、`IComposerClient.aidl`
- HWC2 `presentDisplay`：`hardware/libhardware/include_all/hardware/hwcomposer2.h`
- Android common kernel `android17-6.18-2026-06_r6`：`drivers/gpu/drm/drm_vblank.c`
- [AOSP VSync](https://source.android.com/docs/core/graphics/implement-vsync)
- [AOSP Adaptive refresh rate](https://source.android.com/docs/core/graphics/arr)
- [Android 16 features: Adaptive refresh rate](https://developer.android.com/about/versions/16/features#adaptive-refresh-rate)
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)

- AOSP `android-17.0.0_r1`：`frameworks/base/graphics/java/android/graphics/FrameInfo.java`、`frameworks/base/libs/hwui/renderthread/DrawFrameTask.cpp`
- AOSP `android-17.0.0_r1`：`frameworks/base/core/java/android/view/Surface.java`、`View.java`、`Display.java`
- AOSP `android-17.0.0_r1`：`frameworks/base/core/java/android/view/ViewRootImpl.java`
- AOSP `android-17.0.0_r1`：`frameworks/base/graphics/java/android/graphics/HardwareRenderer.java`
- AOSP `android-17.0.0_r1`：`frameworks/base/libs/hwui/renderthread/CanvasContext.cpp`
- AOSP `android-17.0.0_r1`：`frameworks/base/core/java/android/view/FrameMetrics.java`
- AOSP `android-17.0.0_r1`：`frameworks/base/core/java/android/view/Window.java`
- AOSP `android-17.0.0_r1`：`frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp`、`FrontEnd/TransactionHandler.cpp`
- AOSP `android-17.0.0_r1`：`frameworks/native/libs/gui/BufferQueueCore.cpp`、`BufferQueueProducer.cpp`、`DisplayEventDispatcher.cpp`
- AOSP `android-17.0.0_r1`：`frameworks/native/libs/gui/BLASTBufferQueue.cpp`
- Android common kernel `android17-6.18-2026-06_r6`：`kernel/sched/core.c`、`kernel/sched/fair.c`
- [Choreographer API](https://developer.android.com/reference/android/view/Choreographer)
- [Choreographer.FrameData API](https://developer.android.com/reference/android/view/Choreographer.FrameData)
- [Choreographer.FrameTimeline API](https://developer.android.com/reference/android/view/Choreographer.FrameTimeline)
- [FrameMetrics API](https://developer.android.com/reference/android/view/FrameMetrics)
- [Jetpack Compose phases](https://developer.android.com/develop/ui/compose/phases)
- 技术文章日志材料：`技术文章/source/juejin-android/2026-08-31-76788792-Android显示流程从onResume到像素上屏.md`
