---
title: 卡顿定义、分类与原因体系
section: '7.1'
chapter: '7.1'
status: finalized
last_rework_at: '2026-12-21T09:39:05+08:00'
applicable_versions: Android 4.1 (API 16) - Android 17 (API 37)
last_verified: '2026-12-21'
last_verified_against: AOSP android-17.0.0_r1 FrameTimeline, JankInfo, Perfetto proto, HWComposer, DeliQueue and HWUI; android17-6.18-2026-06_r6; metrics-performance 1.0.0 sources/AAR; Perfetto and Android Developers vitals, ANR, FrameMetrics and ADPF docs
confidence: high
last_idle_audit_at: '2026-08-27T22:35:18+08:00'
sources:
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: frameworks/native/libs/gui/include/gui/JankInfo.h
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/topic/performance/vitals/render
- type: official
  path: https://developer.android.com/topic/performance/vitals/anr
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/metrics/performance/JankStats
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: blog
  path: Personal-Knowlodge/source/2026-03-07_wechat_Android深入卡顿分析与实践.md
- type: blog
  path: Personal-Knowlodge/source/Android-Perfetto-06-Why-120Hz.md
- type: blog
  path: Personal-Knowlodge/source/Android-Perfetto-05-Chorergrapher.md
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/VsyncConfiguration.cpp
- type: aosp
  path: frameworks/native/services/surfaceflinger/sysprop/SurfaceFlingerProperties.sysprop
- type: blog
  path: Personal-Knowlodge/source/2026-03-07_wechat_Android卡顿监测的方方面面.md
- type: blog
  path: Personal-Knowlodge/source/2026-03-08_wechat_干货_从47_到80_携程酒店APP流畅度提升实践.md
- type: aosp
  path: frameworks/base/core/java/android/view/Choreographer.java
- type: aosp
  path: frameworks/base/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp
- type: official
  path: https://developer.android.com/google/play/vitals/render
- type: official
  path: https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.h
- type: aosp
  path: frameworks/native/services/surfaceflinger/Layer.cpp
- type: aosp
  path: external/perfetto/protos/perfetto/trace/android/frame_timeline_event.proto
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/metrics/metrics-performance/1.0.0/metrics-performance-1.0.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/metrics/metrics-performance/1.0.0/metrics-performance-1.0.0.aar
- type: official
  path: https://developer.android.com/about/versions/17/changes/messagequeue
- type: aosp
  path: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java
- type: aosp
  path: frameworks/base/core/java/android/os/MessageStack.java
- type: official
  path: https://developer.android.com/reference/android/os/PowerManager
- type: official
  path: https://developer.android.com/reference/android/os/PerformanceHintManager
- type: aosp
  path: frameworks/native/services/surfaceflinger/DisplayHardware/HWComposer.cpp
tags:
  - jank
  - smoothness
  - frametimeline
  - choreographer
  - 掉帧
  - 渲染性能
  - rendering
  - perfetto
related_chapters:
- '2.1'
- '2.3'
- '2.4'
- '7.2'
- '8.1'
- '9.1'
- '1.9'
- '1.1'
- '1.8'
- '3.1'
- '4.2'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch07-smoothness/01-jank-definition.md
- src/part2-performance/ch07-smoothness/02-jank-causes.md
---

# 卡顿定义、分类与原因体系

滑动列表时，画面一顿一顿的，和画面滑得很匀、却总跟不上手指，是两种不同的现象。前者要看相邻帧的呈现间隔，后者要从一次输入追到画面第一次跟着变化。要是某一帧确实晚了，我们再沿主线程、RenderThread（渲染线程）、GPU、SurfaceFlinger（系统合成服务）和显示链路查它晚在哪一段。

## 帧截止时间、卡顿类型与统计口径

### 从用户描述到可验证问题

用户说“页面有点卡”时，背后可能是三类问题：画面节奏异常、输入到可见反馈过慢、应用没有在系统规定的时间内响应。它们都会破坏流畅体验，定位时要找的依据却不同：

| 现象 | 工程口径 | 主要证据 |
|------|----------|----------|
| 滑动或动画出现停顿、跳变 | 渲染 jank（画面节奏异常） | FrameTimeline、Choreographer、RenderThread、SurfaceFlinger、HWC |
| 点击后很久才出现反馈，画面仍可能稳定 | 响应延迟 | Input（输入分发）、主线程消息、Binder、启动与业务处理路径 |
| 系统判定应用没有及时响应 | ANR（Application Not Responding，应用无响应） | ANR reason（系统记录的触发原因）、超时类型、主线程与相关进程栈、系统事件 |

三类问题可以在广义流畅性范围内一起治理，诊断时我们仍要分开对待：渲染慢帧未必引发 ANR，平均 FPS（Frames Per Second，每秒帧数）正常，输入延迟也可能存在。


### FrameTimeline 如何判定一帧异常

拿到一段 trace（跟踪记录），我们先分开看两个时间：应用何时准备好这一帧，显示设备何时呈现它。应用即使按时交帧，画面也可能晚一个刷新周期才出现。如果后面几帧都晚了同样长的时间，滑动看起来仍然很匀，手指和画面之间却始终差了一截。

FrameTimeline（逐帧时间线）把实际时间和 Scheduler（调度器）的预测放在一起。单看两个时间戳不相等还判定不了 jank，我们还要看预测是否有效、偏差是否超过阈值，以及相邻帧的节奏。

刷新周期给出最直观的时间尺度：

| 刷新率 | 相邻刷新周期 |
|--------|--------------|
| 60 Hz | 16.67 ms |
| 90 Hz | 11.11 ms |
| 120 Hz | 8.33 ms |

120 Hz 下相邻两次刷新相隔约 8.33 ms。应用准备下一帧时，SurfaceFlinger 还可以在合成上一帧。把主线程、RenderThread 和 SurfaceFlinger 的耗时加起来，再跟 8.33 ms 比，判断不出哪一帧晚了。

以标准 HWUI（Android 硬件加速 UI 渲染器）窗口为例，`Choreographer#doFrame` 按显示节奏分发帧回调，RenderThread 提交绘制工作，BLASTBufferQueue 把缓冲区交给 SurfaceFlinger，最终由 HWC（Hardware Composer，硬件合成器）提交显示。`presentDisplay` 返回时，像素还未必已经上屏，还要查 present fence（显示完成栅栏）的信号时间。读 trace 时，我们把各阶段的 slice（时间区间）跟各自的调度窗口比，分别看 finish（工作完成）和 present（画面呈现）。

<!-- gracker-diagram: ch07-01-pipeline-overlap -->
![刷新周期与流水线重叠](../../assets/diagrams/ch07/ch07-01-pipeline-overlap.png)

图：示意轨道只表示可能的阶段重叠，不按实测时长比例。相邻帧可流水执行，120 Hz 的 8.33 ms 是相邻刷新周期，单个 slice 与整条端到端链要按各自的调度窗口衡量。

同一个应用还可能有多条出图路径。标准 App Window 的像素生产者通常在应用进程；SurfaceView、Camera、Video、Native Graphics、Flutter 或游戏则可能使用独立 Surface、独立 layer（图层）或另外的生产线程。所以动手分析之前，我们先确认四件事：谁生产 buffer（图形缓冲区）、buffer 进入哪个 Surface、对应哪个 layer，以及相关合成由 HWC 还是 RenderEngine（GPU 合成引擎）完成。出图类型一旦判断错，只盯着主线程或 RenderThread 分析，就会漏掉画面里由其他路径生产的部分。


### FrameTimeline 如何描述一帧

Android 12（API 31）起，可以在 Perfetto 里看 SurfaceFlinger 的 FrameTimeline。应用通过 Surface 提交图形缓冲区。一个 layer 的一次更新记作 `SurfaceFrame`，它既可以带新 buffer，也可以只更新图层属性。SurfaceFlinger 把多个 layer 的更新合成到同一个 `DisplayFrame`。下面的实现细节以 `android-17.0.0_r1`（简称 r1）的 `FrameTimeline.cpp` 和 `Layer.cpp` 为准。

#### Expected Timeline 与 Actual Timeline

应用侧 `Expected Timeline` 是调度器给这一帧的渲染窗口，起点是 Choreographer 计划运行回调的时间。正常提交 buffer 时，`Actual Timeline` 通常从 `Choreographer#doFrame` 或原生 VSync 回调开始，到提交和 GPU 完成两者中较晚的时刻结束。SurfaceFlinger 有自己的两条轨道，实际区间还覆盖合成和显示末端的 present。

读应用侧的时间戳前，先看这帧有没有完整记录。r1 的 `SurfaceFrame::trace()` 在任一侧 token（帧标识）无效时不写这对记录。预测过期时只写 actual，起点是从结束时间往前推出来的，算应用耗时要避开这个区间。预测有效但缺少实际起点时，`traceActuals()` 会用预测起点。

结束时间也有例外。带 buffer 的帧通常取提交时间和 acquire fence 信号时间中的较晚值；`setAcquireFenceTime()` 收到的信号时间仍为 pending 时只取提交时间。无 buffer 的事务可以用提交时间作为终点，丢弃帧则写丢弃时刻。

选中 actual slice 后，结合这些字段判断：

- `Prediction Type`：预测有效、过期还是未知；
- `Present Type`：提前、按时、延后、丢弃或未知；
- `On time finish`：当前分类是否明确判为按时完成。完成状态未知时这个布尔值也是 false；
- `Jank Type`：SurfaceFlinger 给出的原因和状态位；
- `GPU Composition`：在 SurfaceFrame 上看该图层是否需要客户端合成，在 DisplayFrame 上看是否有合成用的 GPU fence。两者都不表示应用自己的 GPU 工作有多长；
- `Layer Name` 与 `Is Buffer`：这条记录对应哪个 layer，是否携带图形 buffer。

actual slice 很长，说明这个记录区间跨度大，里面除了本线程的 CPU 执行，还可能包含 GPU 完成与依赖等待。至于责任在谁，单看这个区间给不出答案：应用可能按时交了帧，晚的是显示末端；也可能应用晚交了帧，但这次 present 是被前一帧或 buffer 队列拖住的。所以 `On time finish`、`Present Type` 和 `Jank Type` 要放回同一个 SurfaceFrame / DisplayFrame 关系里解释。

<!-- gracker-diagram: ch07-01-expected-actual -->
![Expected 与 Actual 各自的时间范围](../../assets/diagrams/ch07/ch07-01-expected-actual.png)

图：无数值轨道示意。App actual 的结束由提交与 GPU 完成等信息决定；实际 present 在 DisplayFrame 侧判断，长 actual 区间与同长的 CPU 执行是两回事。

#### SurfaceFrame token（帧标识）与 DisplayFrame token

Perfetto SQL 同时提供 `surface_frame_token` 和 `display_frame_token`。token 用来关联同一帧的记录：前者标识应用或 layer 的 SurfaceFrame，后者标识 SurfaceFlinger 组织的 DisplayFrame。一个 DisplayFrame 可以合成多个 layer frame，所以两类 token 各管各的帧，查询时分别按各自的列取值。

应用 token 会出现在应用 timeline，并作为调试信息写入 `doFrame` 与 RenderThread slice；SurfaceFlinger 的显示工作也有对应 token。Perfetto 的 flow（跨轨道关联线）用跨轨道的箭头把应用 SurfaceFrame 指向参与合成的 DisplayFrame，我们沿 flow 或匹配 DisplayFrame 关联字段建立关系。surface_frame_token 与 display_frame_token 是两个独立的标识，数值上没有必须相等的关系。相同应用 token 还可能出现在多个 layer 的 slice 上，所以要连同 layer、PID 与 slice 身份一起保留，再定归属；只凭时间接近或只凭 token 去猜，会把帧挂错。

<!-- gracker-diagram: ch07-01-tokens-layers -->
![SurfaceFrame 与 DisplayFrame 的关联](../../assets/diagrams/ch07/ch07-01-tokens-layers.png)

图：一个 DisplayFrame 可包含多个 layer 的 SurfaceFrame。保留各侧 token 与 layer/PID/slice 身份，再沿 flow 或显示帧关联字段连接；两类 token 不要求数值相等。

#### FrameTimeline 的覆盖边界

Perfetto 的 FrameTimeline 文档明确标注，当前不支持 `SurfaceView`。比如视频画面卡住，播放控件却很流畅，宿主窗口的 App timeline 正常只能说明控件所在的窗口没暴露同样的问题。独立 Surface、视频 overlay（硬件叠加层）、Camera 或 Native Graphics 的内容也未必能关联到应用的 `doFrame`。

这时先确认 trace 开了对应的数据源，再从真正更新画面的 layer 入手：有没有新 buffer，acquire fence（生产完成栅栏）何时就绪，SurfaceFlinger 何时 latch（选取本帧 buffer），采用哪种合成方式，present fence 何时发出信号。要是生产者在等可复用的 buffer，再往前查 release fence（释放栅栏）。没有 App slice，只说明 App timeline 上没有记录，应用是否在出图，还要从目标 layer 的 buffer 和 fence 上看。


### JankType 位标志

r1 保留了 legacy 和 experimental 两套分类。`FrameTimeline.h` 中的 `value()` 按 `use_experimental_jank_classification()` 开关选择主结果，`altValue()` 取另一套。开关打开时，`jank_type` 写的是 experimental 结果，`jank_type_experimental` 反而写 legacy 结果。跨设备对照时，要记下分类开关、系统构建和解析器版本。

两套算法对同一次等待的处理也不同。以应用申请 buffer 为例，legacy 先比较实际完成时间与预计完成时间的差值和阈值，experimental 会先从差值中扣掉记录的 `dequeueBuffer` 耗时。队列积压时两边还可能调整截止时间。排查 `On time finish` 时，记得把等待区间和相邻帧一起展开。

<!-- gracker-diagram: ch07-01-classification-switch -->
![运行时选择主分类与另一套分类](../../assets/diagrams/ch07/ch07-01-classification-switch.png)

图：r1 用 `value()` 选主结果，用 `altValue()` 取另一套。Perfetto 的 `frame_timeline_event.proto` 明确要求，分析卡顿时不要用 `jank_type_experimental` 和 `present_type_experimental`。对照实现时可以看两套结果的差异，统计时只用主字段。

下表是 r1 的 `JankInfo.h` 内部位值，SF 指 SurfaceFlinger，deadline 是该阶段的截止时间。同一帧可以有多个标志。自己解析原始 trace 时要换一张表：`jankTypeBitmaskToProto()` 会把内部枚举转换成 [FrameTimelineEvent 的编码](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/frame_timeline_event.proto#34)。比如 `0x8` 在头文件里是 `AppDeadlineMissed`，在 trace 的 `jank_type` 里却是 `JANK_DISPLAY_HAL`。Perfetto SQL 已经解码的 `jank_type` 可以直接读名称。

| JankType | SF 内部位值 | 表达的边界 | 诊断入口 |
|----------|----|------------|----------|
| `DisplayHAL` | `0x1` | 常见情况是 SF 按时完成、呈现却晚了；呈现时间无效时也可能与 `Unknown` 同时出现 | HWC、Composer HAL、present fence、显示驱动 |
| `SurfaceFlingerCpuDeadlineMissed` | `0x2` | SF 在 CPU / HWC 工作阶段错过 deadline | SF 主线程、HWC validate/present（验证合成方案/提交显示）、调度延迟 |
| `SurfaceFlingerGpuDeadlineMissed` | `0x4` | SF 使用 GPU composition（GPU 合成）时错过 deadline | RenderEngine、GPU queue（GPU 任务队列）、client target fence（GPU 合成目标的完成栅栏） |
| `AppDeadlineMissed` | `0x8` | 应用侧未按时就绪；预测过期的已呈现帧也可能得到此分类 | 先查预测，再查主线程、RenderThread、GPU、`queueBuffer` 与 acquire fence |
| `PredictionError` | `0x10` | VSync 预测与硬件节奏的偏差超出分类阈值 | Scheduler 预测、HW VSync（硬件垂直同步信号）、刷新率变化 |
| `SurfaceFlingerScheduling` | `0x20` | SF 的工作调度时机造成异常呈现 | SF 的 runnable/running（可运行/运行中）状态、wakeup（唤醒）与 latch 时序 |
| `BufferStuffing` | `0x40` | 典型情况是上一帧占了本帧的呈现周期；experimental 也会标记节奏平稳但呈现偏差超阈值的帧 | BufferQueue（缓冲区队列）深度，以及入队、latch、present 的顺序 |
| `Unknown` | `0x80` | 现有证据不足以归入已知原因 | 检查 trace 配置、fence 与上下文 |
| `SurfaceFlingerStuffing` | `0x100` | 显示帧积压，典型情况是前一 DisplayFrame 占用了当前帧的预期呈现周期 | 连续 DisplayFrame 与 SF 工作时长 |
| `Dropped` | `0x200` | 这次更新没呈现，可能被新帧替代；SF 也会为跳过的显示帧补记一条记录 | 先分清 App 与 SF 轨道，再查更新和替换关系 |
| `NonAnimating` | `0x400` | 按非动画处理；experimental 在无法判断呈现节奏时也可能这样标记 | 检查前帧记录、内容优先级和交互状态 |
| `AppResyncedJitter` | `0x800` | 应用重新对齐了 VSync 时间；r1 experimental 走到末尾检查且 `mVsyncResyncedJitter > 0` 时追加此位 | 对照主线程延迟和 VSync 调整记录 |
| `DisplayNotOn` | `0x1000` | 屏幕关闭或处于 doze（低功耗待机） | display power state（显示电源状态） |
| `DisplayModeChangeInProgress` | `0x2000` | 显示模式切换进行中 | 刷新率、分辨率与 mode switch（模式切换）区间 |
| `DisplayPowerModeChangeInProgress` | `0x4000` | 显示电源模式切换进行中 | 亮灭屏与 power mode（电源模式）时序 |

看到 `BufferStuffing`，别急着把这一帧算进慢帧数。队列里积着还没呈现的 buffer，画面仍可能等间隔更新，只是每次都比手指晚一步。`BufferStuffing`、`SurfaceFlingerStuffing`、`NonAnimating` 和三类显示状态位都不直接参与严重度计算。

r1 的 `JankSeverityType` 有 Unknown、None、Partial 和 Full 四种取值。legacy 在呈现偏差超出阈值后，用偏差的绝对值和渲染周期比较，小于一个周期是 Partial，否则是 Full。常规 trace 里的 `jank_severity_type` 则由 `calculateJankSeverity()` 按以下顺序计算：

1. `expectedPresentDelta <= 0`，返回 Unknown。
2. 没有命中任何参与计算的位，返回 None。
3. 整个掩码恰好等于 `Dropped`，返回 Unknown。多带了其他位就不满足这个条件。
4. 其余情况，取传入的帧周期 T、120 Hz 对应的周期 T120Hz 和 `Δ = abs(expectedPresentDelta − actualPresentDelta)`，计算 `score = log2(1 + Δ/T) × sqrt(T / T120Hz)`。分数为 0 是 None，大于 0 且小于 0.9 是 Partial，达到 0.9 就是 Full。

这里比较的是预期与实际的呈现间隔，某帧的 CPU 耗时是另一个量。还有一条例外：`DisplayFrame::addSkippedFrame()` 为跳过的显示帧补写 `Dropped` 记录时，直接把严重度写成 None。

<!-- gracker-diagram: ch07-01-weighted-severity -->
![trace 加权严重度的判断顺序](../../assets/diagrams/ch07/ch07-01-weighted-severity.png)

图：按 r1 calculateJankSeverity 顺序读图；每格命中返回条件即结束，只有“否则”继续。T 是传入帧周期，T120Hz 是 120 Hz 对应周期。addSkippedFrame 生成的合成记录另有直接赋值路径。

对照源码和 trace 时，还要看取值入口。r1 的 `SurfaceFrame::getJankSeverityType()` 在 `presentTime` 为 0 时返回 `std::nullopt`，有值时给出 legacy 类型。`traceActuals()` 写入的则是加权结果 `mJankSeverity` 和分数 `mJankScore`。

<!-- gracker-diagram: ch07-01-severity-output-contracts -->
![先确认严重度来自哪个接口](../../assets/diagrams/ch07/ch07-01-severity-output-contracts.png)

图：同一源码里存在两套严重度定级：SurfaceFrame getter 返回 legacy 类型，traceActuals 输出加权类型与 score。对照 API/dump/trace 前先确认数据来源。

#### App、SurfaceFlinger 与 Display 三层归因

工程排查时，我们可以把位标志按责任方归成三层，当作导航来用；源码枚举本身仍然是权威：

- App 层关注 `AppDeadlineMissed`、`AppResyncedJitter`，并检查 UI 线程、RenderThread、应用 GPU 与 buffer 提交；
- SurfaceFlinger 层关注 CPU/GPU deadline、SF scheduling 与 SF stuffing，检查合成线程、RenderEngine、HWC 调用和调度；
- Display 层关注 `DisplayHAL`（Hardware Abstraction Layer）及显示状态变化，检查 Composer HAL（显示合成硬件抽象层）调用、present fence 发出信号的时刻，以及显示模式与电源模式切换。

`PredictionError`、`Dropped`、`Unknown` 和 `BufferStuffing` 这几位要结合 SurfaceFrame、DisplayFrame 及相邻帧才能解释。直接把结果归到单一进程，会漏掉它依赖的前后帧条件。


#### Perfetto 中的帧颜色

Perfetto 当前 UI 用绿色、浅绿色、红色、黄色和蓝色区分正常帧、高延迟状态、当前进程负责的 jank、应用无责的 jank 与 dropped frame（未呈现帧）。颜色只是 UI 的展示约定，换个工具版本或主题就可能变。所以分析记录里我们写 `Jank Type` 字段和 token，而不是“红色帧”。

### 聚合指标的适用范围

#### Janky Frame Rate

单帧归因做完了，版本回归和线上监控还要看聚合数字，最先碰到的就是 `janky frames / observed frames`：异常帧数占观测帧数的比例，分子、分母和场景定义一致时才可比。我们至少要记录刷新率、交互路径、统计窗口、是否包含启动过渡、帧来源与工具版本；把 60 Hz 与 120 Hz、持续滑动与页面首帧、标准 HWUI 与视频 overlay 混在一起，得到的数字就失去解释力。

两个会话在同样长的时间里呈现了相同数量的帧，平均 FPS 就一样。可一个会话的更新间隔很均匀，另一个却停了很久才接连更新。所以版本回归要同时保留帧间隔分布、jank 类型、最长连续异常区间和具体场景。

<!-- gracker-diagram: ch07-01-fps-interval-distribution -->
![平均帧数相近仍可能有不同节奏](../../assets/diagrams/ch07/ch07-01-fps-interval-distribution.png)

图：下方是示意窗口中的四次更新，不是实测数据。总帧数相近时，均匀分布与长停顿后密集更新的体验仍可能不同，需保留间隔与连续异常段。

#### Slow frame 与 Frozen frame

[Android vitals 的指标定义](https://developer.android.com/google/play/vitals/render)分别给了两个阈值：UI 帧渲染超过 16 ms 是慢帧，超过 700 ms 是冻结帧。启动或切换页面时，首帧要创建界面、布局和绘制，超过 16 ms 并不罕见。比较滑动性能时，我们把首帧单列。

这组统计覆盖 Android UI 工具包绘制的可见内容，包括 Jetpack Compose、Canvas 和 View。完全绕开这套工具包的 Vulkan、Unity、Unreal 或 OpenGL 画面没有这组统计。面板上没数据时，先用 `adb shell dumpsys gfxinfo PACKAGE_NAME` 检查设备有没有记录目标应用的渲染时间，再核对出问题的是哪个 Surface。

[Slow rendering 的对照表](https://developer.android.com/topic/performance/issues/render#jank-relationship)把慢帧、冻结帧和 ANR 分别列在 16–700 ms、700 ms–5 s 和超过 5 s 三栏，方便对照用户看到的现象。给每一帧划互斥区间、再按时长推断系统是否触发了 ANR，都超出了这张表的用途。16 ms 是面向 60 FPS 的传统参考值；在 90 Hz、120 Hz 或动态刷新率下，要判断某一帧是否按时完成，还得看它自己的 deadline。

#### ANR 判定与渲染统计

遇到 ANR，先读系统记录的触发原因。以输入分发超时为例，AOSP 和 Pixel 的默认超时时间是 5 秒，厂商可以调整。广播、服务执行、前台服务启动和远程 ContentProvider 调用各有触发条件，时限也按类型分别查。

一帧超过 700 ms，系统可能仍未触发 ANR；ANR 发生时，应用也未必正在绘制某一帧。两者可以由同一次主线程阻塞共同引发，但我们要把结论分开引用：渲染一侧看 FrameTimeline 或渲染统计，ANR 一侧看 ANR reason 与系统栈。


### 用户感知与毫秒阈值

指标定完，还要回到用户这端。人对延迟和画面不连续的感知，首先取决于任务本身：跟手滑动、手写、拖拽和游戏控制对时延更敏感；无交互的渐入动画、静态页面或视频播放，对节奏的要求和补偿机制都不同。显示刷新率、触控采样、运动速度、运动模糊、连续异常帧数量也会改变感受。

所以“漏一帧通常无感”“连续三帧必然可感知”都给不出跨设备结论。工程指标要从真实场景建立：我们先记录输入事件到目标 layer 首次出现可见变化的延迟，再结合帧间隔、连续异常段和用户任务来解释。电影的 24 FPS 同样不适合当 UI 流畅度下限——曝光带来的运动模糊、内容节奏和交互要求都不一样。

### FrameTimeline 的读取顺序

1. 复现单一场景，记录设备刷新率、显示模式、交互步骤和 trace 配置。
2. 确认出图类型：Producer（图形内容生产者）、Surface、layer、buffer 路径和合成方式。
3. 有应用 `Actual Timeline` 时，选择目标 layer 的 SurfaceFrame，先看预测是否有效，再记下两类 token、finish、present 和 jank 字段。没有对应记录时，沿该 layer 的 buffer 和 fence 追踪。
4. 有 flow 就沿线找到 DisplayFrame；否则用可核实的显示帧关联信息定位。核对 SF actual/expected、GPU composition 和 present 结果。关联不起来时保留疑点，别拿时间最近的帧补上。
5. 根据位标志选择线程与子系统：App、SF CPU、SF GPU、HWC、display、buffer 或预测。
6. 在已经锁定的帧窗口内检查 Binder、调度、锁、I/O、GC（垃圾回收）、GPU queue 和 fence，避免从全局慢事件反推帧责任。
7. 观察相邻帧。Stuffing、Dropped、模式切换和预测偏差都依赖前后关系。

这份列表反复出现同一个原则：Binder transaction（Binder 调用）、GC 或某个长 slice 与帧窗口重叠，只说明时间上撞在一起；要认定为根因，我们还得证明它位于责任线程或依赖路径，并能解释 finish/present 的偏差。详细的 SQL 与因果分析见 [7.2 卡顿分析方法、典型场景与案例](02-jank-methodology-scenarios-cases.md)。


### JankStats 的角色

应用内监测时，我们可以用 `JankStats` 把页面和交互状态随 `FrameData` 一起记录。接入前先核对版本：API 文档从 API 16 讲起，但 `androidx.metrics:metrics-performance:1.0.0` 发布的 AAR 把 `minSdkVersion` 设为 23。`JankStatsApi16Impl` 这个类名只是个名字，发布包支持哪些设备要看 AAR 的 `minSdkVersion`。

在 UI 线程调用 `createAndTrack()` 时，窗口要处于活动状态，`peekDecorView()` 要返回非 null 值。回调里的 `FrameData` 会复用，要留到回调外分析，先复制需要的字段。

1.0.0 的 `isJank` 判断 UI 耗时是否严格大于预期时长乘以 `jankHeuristicMultiplier`，默认倍数是 2。把倍数设为 0 适合测试，不建议用于生产。两个时长怎么取，要看设备版本：

- API 23：`onPreDraw()` 往队首发一条异步消息，消息执行时用当前时间减去帧起点，估算 UI 耗时。
- API 24–30：通过硬件渲染窗口的 `FrameMetrics` 累加未知延迟、输入、动画、测量布局、绘制和同步六项。API 26 起用 `INTENDED_VSYNC_TIMESTAMP` 取得帧起点。API 23–30 的预期时长按刷新率估算并缓存，读到的是估算值，和每帧重新测得的预算要分开看。
- API 31 起：仍用这六项算 UI 耗时，预期时长改取 `FrameMetrics.DEADLINE`。另一个字段 `frameOverrunNanos` 用 `TOTAL_DURATION − DEADLINE`，跟倍数无关。自己读 `FrameMetrics` 时，`getMetric()` 返回 `-1` 表示该指标不可用。

所以，同一帧完全可能出现 `frameOverrunNanos > 0`，而 `isJank` 为 false。前者看整帧有没有超预算，后者看 UI 耗时有没有超过启发式阈值。至于这帧何时呈现，还得看 FrameTimeline。

<!-- gracker-diagram: ch07-01-jankstats-duration-contract -->
![JankStats 的 isJank 与 overrun](../../assets/diagrams/ch07/ch07-01-jankstats-duration-contract.png)

图：图中的六项合计适用于 API 24 起的 `FrameMetrics` 后端。API 31 起，`isJank` 的阈值取 `DEADLINE` 乘以倍数，`frameOverrunNanos` 则不乘倍数。

如果直接监听窗口的 `FrameMetrics`，回调也要尽快返回，耗时分析留到复制数据之后做。回调太慢会丢报告。`dropCountSinceLastInvocation` 统计的是漏掉的报告，和 `Dropped` 帧数分开记。

线上数据适合回答“哪个 UI 状态经常出现异常帧”，Perfetto 适合回答“这一帧在 App、SurfaceFlinger、HWC 或显示末端发生了什么”。常见的流程是我们先用 JankStats 或回归平台圈出高风险场景，再采集 trace 做单帧归因。

## 从应用工作到系统显示的原因树

到这里，我们已能回答“哪一帧异常、属于哪一类”；原因分析要再往下走一层，落实到帧生产、调度、缓冲区和合成。同样的帧时长，可能来自完全不同的责任阶段。

### 原因分析的三个问题

打开一段异常帧的 trace，常会看到长方法、Runnable 状态的调度等待、Binder transaction、GC、GPU busy（GPU 忙碌）和 late present（延迟呈现）挤在同一个时间窗口里。Runnable 表示线程已经可以运行、还没获得 CPU。这些事件同时出现，未必个个都是根因；要得到可复核的结论，我们至少要回答三个问题：

1. 哪个 SurfaceFrame 或 DisplayFrame 偏离了 expected timeline；
2. 偏差产生在 App、SurfaceFlinger、HWC/display，还是跨帧的 buffer 节奏；
3. 哪个事件位于该责任方的依赖路径，并能解释 finish 或 present 为什么变晚。

标准 HWUI 窗口沿 `Choreographer#doFrame → ViewRootImpl traversal → RenderThread → BLASTBufferQueue → SurfaceFlinger → HWC → present` 这条链观察。SurfaceView、WebView、Camera、Video、Flutter、游戏和 Native Graphics 可能改变 Producer、Surface 或 layer 的组织方式；这类场景缺少 App FrameTimeline（应用逐帧时间线）时，我们要转向目标 layer、buffer、fence 与 DisplayFrame，主线程不再是唯一入口。

### App 主线程原因

遇到 `AppDeadlineMissed`，先点开 `Prediction Type`。即使没有可用的预期窗口，r1 也可能给预测过期的已呈现帧标上 `AppDeadlineMissed`。先找对应的 `doFrame`、RenderThread 和提交记录还原时序。预测有效时，再对照截止时间，查主线程、RenderThread、应用 GPU 或 buffer 提交晚在哪一步。

#### 消息排队与回调执行

主线程变慢时，我们要把两种耗时分开看。一种是消息已经到期却迟迟没开始分发，这就是 delivery delay（投递延迟），常见原因是前一条消息执行过久、同步屏障与异步消息的关系、主线程阻塞或调度不足。另一种是 callback（回调）开始后执行过久，对应的是 dispatch duration（分发耗时），常见原因是 callback 自身的计算、I/O、锁或同步 IPC（进程间通信）。

看到 `Choreographer#doFrame` 开始得晚，我们向前查 Looper（消息循环）队列和主线程状态；看到 `doFrame` 内部耗时长，再分别检查 Input（输入）、Animation（动画）、Insets Animation（系统栏等区域的动画）、Traversal 与 Commit（提交）各阶段。两种情况都写成“绘制慢”，会漏掉队列拥塞和业务消息延迟。

<!-- gracker-diagram: ch07-01-delivery-dispatch -->
![投递延迟与回调执行分开量](../../assets/diagrams/ch07/ch07-01-delivery-dispatch.png)

图：示意轨道不按实测时长比例。消息到期到开始分发是一段等待；回调开始后的持续时间是另一段。分别查前序工作、队列条件、调度与回调内部依赖。

#### Measure、Layout 与 Draw

Traversal（测量、布局和绘制遍历）变长时，先看常见触发条件：大范围 `requestLayout()`、复杂的 ViewGroup 测量策略、同一帧多次请求布局、过大的 View 树、自定义 `onMeasure()` / `onLayout()`，以及软件 Canvas 上的 CPU 绘制。View 层级没有跨项目通用的“超过多少层必卡”阈值；节点数量、测量次数、可见区域和自定义代码更能解释实际成本。

`invalidate()` 请求重绘，`requestLayout()` 请求重新确定尺寸和位置，两者在硬件加速窗口里都受 ViewRootImpl 与 HWUI 记录过程影响。诊断时我们要记下哪段代码触发请求、该帧执行了几次 traversal、每次覆盖哪些节点，只凭 API 名称判断成本往往不准。

<!-- gracker-diagram: ch07-01-traversal-invalidation -->
![重绘与布局请求进入遍历](../../assets/diagrams/ch07/ch07-01-traversal-invalidation.png)

图：ViewRootImpl 会合并安排 traversal；随后按布局需求、脏区域和窗口状态决定实际工作。从单次 invalidate 到整棵树重新 measure/layout，中间隔着这层合并与决策。

#### RecyclerView

列表滑动期间，我们把 `RV onBindViewHolder`（绑定列表项）、`RV CreateView` / inflate（创建视图）、prefetch（预取）、layout 和图片管线分开观察。常见原因：bind 内同步格式化或 IPC、缓存未命中后创建 ViewHolder、图片尺寸不合适、更新范围过大，以及 item animator（列表项动画）与 layout 在同一帧叠加。

`DiffUtil` 或 `AsyncListDiffer` 的 diff（列表差异）计算通常可以放到后台 executor（任务执行器），但结果分发、ViewHolder 绑定和布局仍会回到主线程。`areItemsTheSame()` / `areContentsTheSame()` 是否阻塞当前帧，以所用组件、executor 和 trace 里的执行线程为准。

<!-- gracker-diagram: ch07-01-recyclerview-diff-boundary -->
![后台 diff 没有移走全部列表工作](../../assets/diagrams/ch07/ch07-01-recyclerview-diff-boundary.png)

图：默认 AsyncListDiffer 可在后台计算差异，主线程应用结果后仍要完成绑定与布局。是否执行 diff、回调运行在哪个 executor，要按所用组件与配置确认。

#### I/O、锁与同步 Binder

文件、数据库、网络与同步 `fsync()` 一旦进入帧路径，线程可能处于 Running（运行中）、Sleeping（睡眠）或 Uninterruptible Sleep（不可中断睡眠）状态。`SharedPreferences.Editor.commit()` 会等写盘结果；`apply()` 先更新内存，再异步写盘，也不会把写入失败通知调用者。要是同一份偏好还有写入没完成，后续的 `commit()` 会等它；组件切换生命周期时，主线程也可能等这些写入，严重时会触发 ANR。所以只看调用 `apply()` 的那段 slice，容易漏算后面的等待。

分析 Java monitor（对象监视器）竞争时，先找到 waiter（等待者）与 owner（持有者）——谁在等这把锁、谁正持有它；Perfetto 的 monitor contention（监视器竞争）数据、线程状态和调用栈可以建立这层关系。native mutex（本地互斥锁）、condition variable（条件变量）和其他 futex（快速用户态互斥锁）等待，还要结合 `blocked_function`（阻塞函数）与唤醒源看。另外，线程处于 Runnable，并不表示它正在等锁。

同步 Binder 会阻塞调用线程，直到服务端完成并返回。要把它归为某帧的根因，客户端 transaction 必须与责任线程的帧窗口重叠，并且能沿 flow 找到服务端的执行、排队、锁等待或嵌套调用。只统计某个进程的 Binder 次数，说明不了它引发了 jank。

<!-- gracker-diagram: ch07-01-blocking-dependency -->
![用等待者和责任依赖证明阻塞](../../assets/diagrams/ch07/ch07-01-blocking-dependency.png)

图：候选事件要能从责任线程沿 Binder flow 或锁 owner 追到实际依赖，并解释目标帧晚完成的时序。单纯重叠、调用次数或线程多都不足以归因。

#### Android 17 DeliQueue

Android 17（API 37）上，`targetSdkVersion` 为 37 及以上的应用默认使用无锁的 `MessageQueue`。r1 把兼容性变更 `USE_NEW_MESSAGEQUEUE` 定义为 `421623328L`，用 `@EnabledAfter(targetSdkVersion = android.os.Build.VERSION_CODES.BAKLAVA)` 标明默认启用条件。普通应用启动时，`ProcessList` 从 `PlatformCompat` 取得选择结果，`ActivityThread` 再交给 `MessageQueue.setUseDeliQueue()`。查实机时，除了系统版本，还要核对兼容性覆盖和平台开关。

消息生产者通过 CAS（比较并交换）把消息压进 `MessageStack`，Looper 线程再用 `heapSweep()` 把消息分到同步和异步两个 `MessageHeap`。这条路径避开了旧队列的单锁竞争，业务锁、同步 Binder、I/O、调度等待和长回调仍然会拖慢主线程。

如果监控工具靠反射读 `MessageQueue.mMessages`，换到新实现后，即使队列里有消息，读到的也是 null。先排除工具误判，再查消息是否真的没入队。按[官方迁移说明](https://developer.android.com/about/versions/17/changes/messagequeue)，不要再反射私有队列；使用 Espresso 的测试升级到 3.7.0 或更高版本，Robolectric 升级到 4.17 或更高版本，并把 `@LooperMode(LEGACY)` 迁到 `@LooperMode(PAUSED)`。

在可调试应用上，可以用 `adb shell am compat enable USE_NEW_MESSAGEQUEUE <package>` 开启，用 `disable` 替换 `enable` 做对照。命令默认会结束目标进程，每次都要重新启动应用、复现同一操作。测完用 `adb shell am compat reset USE_NEW_MESSAGEQUEUE <package>` 清除这项覆盖。

<!-- gracker-diagram: ch07-01-deliqueue-boundary -->
![DeliQueue 改动消息入队与整理](../../assets/diagrams/ch07/ch07-01-deliqueue-boundary.png)

图：r1 消息生产者用 CAS 入 MessageStack，Looper 在 heapSweep 整理到同步/异步堆，再按队列规则取消息执行。它省下的是队列 monitor 上的竞争，业务锁、Binder 或长回调仍留在原来的地方。

### RenderThread 与应用 GPU 原因

看完主线程，我们转到应用侧的第二条线程。MainThread 记录并同步显示状态之后，RenderThread 接手 HWUI 渲染提交和部分 buffer 生命周期工作。`DrawFrame` 变长，可能是 RenderThread 自己的 CPU 工作，也可能是在等 GPU、buffer slot（缓冲区槽位）或 fence。GPU 命令是异步提交的，所以 RenderThread 的 slice 短，说明不了 GPU 已经按时完成。

<!-- gracker-diagram: ch07-01-renderthread-gpu -->
![RenderThread 提交与 GPU 完成分开](../../assets/diagrams/ch07/ch07-01-renderthread-gpu.png)

图：示意时间不按实测比例。RenderThread 提交后 GPU 可以继续工作，consumer 仍需依赖完成 fence；要把目标帧 submission、buffer 与 fence 关联起来。

#### RenderThread CPU 工作

我们先看 RenderThread 自己的 CPU 工作。复杂 Path 的细分、阴影与模糊、文字 glyph（字形）准备、DisplayList（绘制指令列表）处理、纹理上传准备和离屏 layer，都可能推高 RenderThread 的 CPU 时间。`Canvas.saveLayer()` 会把绘制重定向到离屏目标，恢复画布时再合成回来。先查离屏范围、像素格式和效果，再判断有没有必要用它，别把所有裁剪和圆角都算作一次离屏绘制。API 21 起可用 `saveLayer(RectF, Paint)`；带 `saveFlags` 的旧重载从 API 26 起已弃用，迁移时改用不带标志的重载。

首次显示大 Bitmap 时，我们要区分后台 decode（解码）、MainThread 状态更新、RenderThread texture upload（纹理上传）和 GPU 采样四段；等 trace 或 GPU 工具指出具体哪段变长，再决定调整解码尺寸、缓存、预热还是绘制方式。


#### GPU 执行与 fence

RenderThread 提交之后，还要看 GPU 的执行和 fence。GPU 压力常来自高分辨率 fill（像素填充）、overdraw（重复绘制）、复杂 fragment shader（片元着色器）、多 pass 效果、频繁切换 render target（渲染目标）、纹理带宽，以及多个工作负载争用。排查时我们看应用 GPU queue、GPU completion（GPU 完成时间）、acquire fence 发出信号的时刻、GPU 频率与利用率，以及 FrameTimeline 的 App finish 状态。

GPU busy 只说明设备整体在忙。要归因到目标帧，我们还要把 GPU submission（任务提交）、buffer 或 fence 与该 SurfaceFrame 关联起来。SurfaceFlinger 用 RenderEngine 做 CLIENT composition（客户端合成）时同样占 GPU，应用与系统合成的工作负载可能相互推迟。

### BufferQueue 与背压

帧生产出来之后，还要经过队列才能到达合成端，我们接着看这一段。BufferQueue 负责 Producer 与 Consumer（消费者）之间的图形 buffer 传递；所谓 backpressure（背压），就是下游没有及时释放 buffer 或消费数据，上游拿不到可用槽位。

buffer 路径会把上游慢帧传播到后续帧，几类等待的含义并不相同：

| 观察点 | 可能含义 | 需要补的证据 |
|--------|----------|--------------|
| `dequeueBuffer` 或 swap（交换前后缓冲区）等待 | 可能在等空闲 slot，也可能拿到 slot 后还要等 release fence 才能重写 buffer | 区分取槽位和等 fence 的时间，核对前几帧的释放与呈现 |
| `queueBuffer` / transaction 变晚 | Producer 交付晚、跨进程调用或 transaction 排队 | producer 线程、buffer id、transaction 与 SF 接收时间 |
| acquire fence 未就绪 | Consumer 还不能读取该 buffer | fence 来源、GPU / 硬件 producer 完成时间 |
| SF latch 使用旧 buffer | 新 buffer 不满足本轮选择条件 | layer snapshot（图层快照）、desired present（期望呈现时间）、fence 与 latch |
| `BufferStuffing` | 前一 buffer 占用了当前期望呈现周期，延迟向后传播 | 相邻 SurfaceFrame、DisplayFrame 与队列深度 |

在标准 BLAST App Window 中，BLASTBufferQueue 位于应用进程，buffer update 再通过 SurfaceControl transaction 送到 SurfaceFlinger。所以 `dequeueBuffer` / `queueBuffer` 变长，可能来自等待 slot、fence、producer/consumer IPC 或 transaction 条件，它并不直接意味着“SurfaceFlinger 主线程正在合成”。详见 [BufferQueue 阻塞的 Perfetto 分析](../../part3-tools/ch14-perfetto/10-bufferqueue-blocking-perfetto.md)。

<!-- gracker-diagram: ch07-01-buffer-fence-cycle -->
![BufferQueue 槽位与 fence 的依赖环](../../assets/diagrams/ch07/ch07-01-buffer-fence-cycle.png)

图：槽位生命周期示意。acquire fence 约束消费方何时可读，release fence 约束生产方何时可复用；present fence 是显示侧的依据。三者各有约束对象，读 trace 时对号入座。

### SurfaceFlinger、HWC 与显示末端

应用按时交了帧，异常仍可能出在 SF 或 Display 一侧。这时我们从 DisplayFrame 开始，检查 SurfaceFlinger 的 transaction 消费、layer snapshot、latch、composition strategy（合成策略）、RenderEngine、Composer HAL 与 present fence。

#### SurfaceFlinger CPU 与 GPU deadline

r1 的 `DisplayFrame::classifyJank()` 先看 SF 侧何时完成。没有合成用的 GPU fence，就看 SF 的 CPU 结束时间；有 fence 时，取 CPU 结束和 fence 信号两者中较晚的时刻，再与截止时间比较。

进入超时归因分支后，源码按有没有 GPU fence 选择标志。没有时记 `SurfaceFlingerCpuDeadlineMissed`，先看调度、锁、transaction 和图层处理，再查 HWC 的 validate/present 调用。这里的 CPU 阶段也包括阻塞等待，整段时长里执行和等待是混在一起的。

有 fence 时记 `SurfaceFlingerGpuDeadlineMissed`。先看 SF 主线程提交时是否已经晚了，再查 RenderEngine 的合成工作、client target fence 和 GPU 队列。仅凭这个标志，还断定不了 CPU 按时完成、GPU 单独拖慢了这一帧。

#### DEVICE 与 CLIENT composition

SurfaceFlinger 与 HWC 按帧处理 layer 的 DEVICE、CLIENT 等 composition type；实现可以复用已有决策，r1 的 presentOrValidate 成功 present 时会记录 validateWasSkipped，完整重新 validate 并不是每帧都需要的。DEVICE 由显示硬件处理；CLIENT layer 先由 SurfaceFlinger 的 RenderEngine 合成出 client target，再交给 HWC 与其余 layer 一起 present。CLIENT 在需要重画时会增加 GPU 合成工作，但缓存或复用已有合成结果时可能省去重画；它的成本并不总等于一次“显存到显示控制器的额外拷贝”。

<!-- gracker-diagram: ch07-01-device-client-composition -->
![DEVICE 与 CLIENT 的合成路径](../../assets/diagrams/ch07/ch07-01-device-client-composition.png)

图：每个 layer 的合成类型按策略与硬件能力确定。CLIENT 需要重画时先生成 client target，再与 DEVICE layer 一起提交显示；可以复用结果或跳过完整 validate。

plane（硬件叠加平面）的数量、图层位置、缩放、旋转、混合和重叠情况都可能影响 HWC 的选择。遇到 HDR（高动态范围）、色彩转换或受保护内容，再核对设备对这些组合的支持和带宽约束。硬件规格里列出的 plane 数量是规格上的数，这一帧到底用了几个，我们还要看 HWC 在前面这些条件下的实际选择。

FrameTimeline 的 `jank_type`、`present_type`、`layer_name` 和 `on_time_finish` 用来锁定异常帧，字段里看不到每个 layer 的 composition type；我们还要结合 SurfaceFlinger trace、Winscope layer snapshot（图层快照）、RenderEngine slice 或设备上的 `dumpsys SurfaceFlinger`。输出格式和可见字段会随版本与厂商实现变化。

#### DisplayHAL、模式切换与 present

看到 `DisplayHAL`，先看同一条记录有没有 `Unknown`。r1 中，如果 present 时间早于 SF 开始时间，`DisplayFrame::classifyJank()` 会把这个时间判为无效，用 SF 结束时间代替，legacy 同时标记 `Unknown` 和 `DisplayHAL`。写 trace 时，如果终点仍不晚于起点，`traceActuals()` 会用起点加 4 ms 作为终点。这个 4 ms 是源码的回退值，和实测显示耗时是两回事。

如果时间有效、SF 按时完成、画面却晚了，再对照 VSync 节奏检查 Composer HAL、present fence、驱动和显示模式。还要留意切换时的标志：experimental 分支在已有异常时会追加 `DisplayModeChangeInProgress`，遇到电源模式切换则可能用 `DisplayPowerModeChangeInProgress` 替换原来的分类。


### 系统级放大因素

#### CPU 调度延迟

先统一线程状态的读法。Running 是正在 CPU 上执行；Runnable 是已经可以运行、还没被调度器选中。Sleeping 和 Uninterruptible Sleep 分别是可中断等待与内核不可中断等待。诊断调度延迟时，我们计算从 wakeup 到首次 running 的间隔，再看目标 CPU 上的竞争线程、优先级、调度组、核心容量和迁移情况。

<!-- gracker-diagram: ch07-01-wakeup-scheduling -->
![线程从唤醒到获得 CPU](../../assets/diagrams/ch07/ch07-01-wakeup-scheduling.png)

图：示意一次从睡眠被唤醒的路径；wakeup 到首次 running 的间隔用于定位调度等待。Runnable 只代表就绪，等锁与正在执行各有自己的状态和等待原因。

后台线程数量本身说明不了什么。只有当这些线程消耗了目标核心的 CPU、内存带宽、锁或其他共享资源，并且时间上与责任线程的 wakeup latency（唤醒延迟）吻合，才能用来解释 jank。优化方向可能是减少工作量、调整任务时机或修正线程优先级；看到 Runnable 就直接提升优先级，常常是改错了方向。

#### ART（Android Runtime，Android 运行时） GC、分配与内存压力

现代 ART 垃圾收集器的大量工作与应用并发执行，只在特定阶段暂停 mutator（修改堆对象的线程）。分析时我们读取 GC 类型、pause slice（暂停区间）、并发阶段，以及目标线程是否在帧窗口内被暂停。把整个 GC duration（持续时间）都算进主线程停顿，是常见的高估。

<!-- gracker-diagram: ch07-01-gc-pause-duration -->
![GC 总时长与应用暂停分开](../../assets/diagrams/ch07/ch07-01-gc-pause-duration.png)

图：先看暂停区间是否与目标线程停下来的时间重合，再查线程当时是否在等 GC。线程也可能正好在等 Binder 或锁，这段重合时间里有多少属于 GC，要看线程当时在等什么。

高频分配会增加分配器和 GC 的工作，但只看到几个临时对象，还不足以解释卡顿。ART 的 Concurrent Copying 收集器从 Android 10 起支持分代回收。读这些记录时，先确认实际使用的收集器，分开看年轻代回收与全堆回收，再对照每帧分配量、暂停分布、大对象、堆增长和分配失败重试。

系统内存紧张还会带来 file fault（文件页缺页）、direct reclaim（当前线程直接回收内存）、compaction（内存规整）、swap/zram（交换空间/内存压缩交换设备）、I/O 与进程回收。`lmkd`（低内存终止守护进程）杀后台进程和应用自身 GC 是两套机制；把两者概括成“低内存触发前台 GC”，中间缺了必要的因果环节，应分别验证 ART heap 状态和 kernel（内核）内存压力。涉及 PSI（Pressure Stall Information，资源压力停顿信息）、reclaim（内存回收）与调度时，kernel 源码以 `android17-6.18-2026-06_r6` 为准。

#### 温控、DVFS 与持续负载

看到 CPU 或 GPU 降频，先看负载是不是也降了。调频策略、电源策略和温控都可能改变频率。要判断是不是热限频，得把同一负载下的帧耗时、频率、利用率和冷却设备状态按时间对齐。传感器位置、机身设计和厂商策略不同，温度线只能按具体设备来划。

应用侧可以从 API 29 起读 `PowerManager.getCurrentThermalStatus()`，从 API 30 起读 `getThermalHeadroom(0)`。后者的数值越接近 1.0，表示越接近严重限频阈值，不是还剩多少余量；数值也可以超过 1.0。设备不支持或采样过密时可能返回 `NaN`。有些设备始终报告 `THERMAL_STATUS_NONE`，单看这个状态也排除不了温控影响。

API 31 起，ADPF（Android 动态性能框架）的 `PerformanceHintManager` 可以为本进程的一组线程创建会话，报告目标时长和实际工作时长。`createHintSession()` 要求线程列表非空、初始目标时长为正；设备不支持或线程不属于应用时可能返回 null。即使会话创建成功，性能提示也不保证固定频率或核心，温控限制照常生效。持续负载下仍要按设备表现调整画质、分辨率、更新率或每帧工作量。


### WebView、多窗口与交互场景

应用、SF 和系统级的因素都查过之后，还有几类场景要单独看。先看 WebView：它横跨宿主 App 与 Chromium 渲染路径，browser 与 GPU service 位于宿主进程，现代多进程 WebView 的 renderer 可在隔离进程负责 HTML、JavaScript 与布局。它的进程结构要按 WebView 自己的架构认，独立 GPU 进程模型在这里对不上号。页面脚本、布局、栅格化、绘制提交或宿主 View traversal 都可能造成延迟。分析时我们先识别 WebView 对应的 layer 和进程，再沿 buffer 与 fence 判断像素由谁生产；只看宿主 `onDraw()`，会漏掉 Chromium 侧的工作。

多窗口和分屏会增加可见 layer、transaction、分辨率变化和多个应用的 CPU/GPU 工作负载，却未必触发 CLIENT composition。我们比较进入多窗口前后的 HWC 决策、DisplayFrame、GPU queue，以及每个可见应用的 SurfaceFrame；独立路径详见 [Android View 多窗口渲染](../../part1-fundamentals/ch02-rendering/14-multiwindow-desktop-rendering.md)。


比如排查跟手滑动，我们可以从 `InputDispatcher` 分发事件开始，跟到应用消费事件、更新滚动位置、提交目标 buffer，再找到首次呈现这次变化的 DisplayFrame。先写清测量的起点和终点：这段时间从系统分发算起，手指接触到系统分发之前的延迟在它之外，屏幕像素变化的实测也要另外做。r1 的 `SurfaceFrame::trace()` 还没有把 `inputEventId` 写进这条记录。找不到事件与画面变化的对应关系，或 present 时间只是替代值时，单靠最近的 `doFrame` 凑不出一次输入延迟。

<!-- gracker-diagram: ch07-01-input-visible-feedback -->
![输入到可见反馈的端到端链](../../assets/diagrams/ch07/ch07-01-input-visible-feedback.png)

图：将一次交互的输入、消费、状态变化、目标 buffer/layer 与实际 present 连起来。单次 doFrame 的波动只覆盖 App slice，整条反馈链的延迟要单独量。

### 从异常帧到根因的分析树

下面这棵决策树帮我们选择从哪里入手，避免从一个长 slice 直接跳到根因结论。

<!-- gracker-diagram: ch07-01-cause-tree-navigation -->
![从异常帧按责任侧选择排查入口](../../assets/diagrams/ch07/ch07-01-cause-tree-navigation.png)

图：主导航按出图类型选择可用关联，再查责任依赖或相邻帧；下方折叠区保留完整 Mermaid 决策树。每条分支最终都要在目标帧窗口内验证因果。

<details>
<summary>完整决策树 Mermaid 源码</summary>

```mermaid
flowchart TD
    A["FrameTimeline 异常帧"] --> B{"确认出图类型"}
    B --> C["标准 HWUI App Window"]
    B --> D["独立 Surface、引擎、Camera 或 Video"]
    C --> E{"读取 JankType 与 finish / present"}
    D --> F["定位 layer、buffer、fence 与 DisplayFrame"]
    E --> G["AppDeadlineMissed"]
    E --> H["SF CPU / SF GPU / DisplayHAL"]
    E --> I["BufferStuffing / Dropped / Prediction"]
    G --> J{"责任线程或依赖"}
    J --> J1["MainThread：队列、Traversal、Binder、锁、I/O"]
    J --> J2["RenderThread / App GPU：提交、buffer、fence"]
    H --> K["SF、RenderEngine、HWC、present"]
    I --> L["相邻帧、BufferQueue、Scheduler"]
    F --> M["检查 producer 与系统显示链"]
    J1 --> N["在帧窗口内验证因果"]
    J2 --> N
    K --> N
    L --> N
    M --> N
    N --> O["复现、修复、同场景 A/B"]
```

</details>

这棵树约束的是排查顺序。每条分支最后都要回到同一个 frame window（帧时间窗口），用 token、flow、thread state（线程状态）、buffer id 或 fence 建立关系；建立不起来关系的，只能先当作候选原因。

#### 证据强度

排查收尾时，我们先判断手里的记录能支撑到哪一步结论。下表按强度列出常见例子和各自能下的结论。

| 强度 | 例子 | 能下的结论 |
|------|------|------------|
| 直接证据 | 责任线程在帧窗口内被同步 Binder 阻塞，服务端 flow 与延迟吻合 | Binder 位于该帧关键路径 |
| 组合证据 | SF GPU deadline miss（错过截止时间）、RenderEngine 耗时变长、client target fence 晚 | CLIENT composition / 系统 GPU 是高可信原因 |
| 相关现象 | 温度高、CPU 频率低、某后台线程很忙 | 需要 workload 与时序对照 |
| 无效捷径 | FPS 低、颜色变红、线程数多 | 无法单独定位根因 |


修复之后，我们用相同的设备状态、刷新率、场景脚本和 trace 配置复测，比较异常类型、帧间隔分布和责任 slice；只比较平均 FPS，看不出这些差别。

### 源码与内核版本

- Framework：`android-17.0.0_r1` 的 `Choreographer.java`、`ViewRootImpl.java`、HWUI RenderThread、DeliQueue、SurfaceFlinger FrameTimeline 与 HWComposer。
- HWC3：`android-17.0.0_r1` 的 Composer3 `Composition.aidl` 与 SurfaceFlinger composition strategy；DEVICE / CLIENT 由每帧的协商结果决定。
- Kernel（内核）：`android17-6.18-2026-06_r6` 的 scheduler（调度器）、Binder、dma-fence（设备缓冲同步栅栏）、PSI、reclaim 与 thermal 驱动。正文不把厂商阈值写成内核的通用行为。

### 与其他章节的关系

- [7.2 卡顿分析方法、典型场景与案例](02-jank-methodology-scenarios-cases.md)：trace 配置、窗口约束与 SQL 分析。
- [2.1 Android 渲染架构与版本演进](../../part1-fundamentals/ch02-rendering/01-rendering-architecture-evolution.md)：应用生产、SurfaceFlinger 合成与显示提交。
- [Android 17 FrameTimeline、FrameTracer 与合成边界](../../part1-fundamentals/ch02-rendering/12-android17-frametimeline-composition-boundary.md)：FrameTimeline、FrameTracer、TimeStats 与 JankTracker 的职责划分。
- [2.4 MainThread、RenderThread 与 Hardware Layer](../../part1-fundamentals/ch02-rendering/04-main-render-thread-hardware-layer.md)：HWUI 两条线程的同步关系。
- [1.9 Android IPC 全景与 Binder 性能](../../part1-fundamentals/ch01-architecture/09-ipc-binder-performance.md)：同步事务、线程池与优先级传播。
- [1.8 MessageQueue 与锁竞争：从 DeliQueue 到系统等待链](../../part1-fundamentals/ch01-architecture/08-messagequeue-lock-contention.md)：数据结构、启用条件与 A/B 方法。
- [4.2 ART Heap、GC 与后台维护调度](../../part1-fundamentals/ch04-memory/02-art-heap-gc-maintenance.md)：GC 类型、pause 与堆行为。
- [5.2 DVFS、Thermal 与 Android 功耗管理](../../part1-fundamentals/ch05-cpu-power/02-dvfs-thermal-android-power.md) 与 [5.4 ADPF 自适应性能框架](../../part1-fundamentals/ch05-cpu-power/04-adpf.md)：thermal 与 performance hint 的适用范围。
- [3.1 Input 分发、拦截与安全边界](../../part1-fundamentals/ch03-input/01-input-dispatch-interception-security.md)：输入到应用消费的依据。
- [渲染管线总览](../ch13-rendering-pipelines/01-android-view-pipeline-analysis.md)：按 Producer、Surface、layer 与合成路径识别出图类型。
- [FrameTimeline Perfetto 分析](../../part3-tools/ch14-perfetto/13-frametracer-frame-timeline.md)：trace 配置与 SQL 查询。


## 版本与实现边界

- Android 4.1（API 16）起有 `Choreographer`。在没有 FrameTimeline 的设备上，从帧回调、VSync 和 SurfaceFlinger 时序入手，有 RenderThread 轨道时再对照它的提交记录。
- Android 12（API 31）起才有 FrameTimeline。采集时启用 `android.surfaceflinger.frametimeline`，确认目标窗口确实有对应记录。
- Android 17 / API 37：源码结论以 `android-17.0.0_r1` 的 Scheduler/FrameTimeline 与 `JankInfo.h` 为准；`NonAnimating`、`AppResyncedJitter` 和显示状态相关位均按该版本标签解释。
- Kernel：相关结论位于 framework、SurfaceFlinger、Composer HAL 与 trace 数据层。追踪 dma-buf（设备间共享的 DMA 缓冲区）、dma-fence、sync_file（承载栅栏的文件对象）或显示驱动时，内核结论以 `android17-6.18-2026-06_r6` 为准。


## 常见误区

| 误判 | 修正方式 |
|------|----------|
| FPS 高，所以没有卡顿 | 检查帧间隔分布、连续异常段和 FrameTimeline 类型 |
| `AppDeadlineMissed` 只说明主线程慢 | 同时检查 RenderThread、应用 GPU、queueBuffer 与 acquire fence |
| App timeline 正常，应用一定无关 | 确认是否存在独立 Surface、额外 layer 或非 HWUI Producer |
| 红色对应一种固定 JankType | 读取 details（详情）面板中的位标志；颜色仅用于界面导航 |
| `BufferStuffing` 等于单帧渲染过长 | 对齐前一帧、队列深度、latch 与 present，确认延迟如何传播 |
| Frozen frame 会按同一阈值变成 ANR | 分别核对渲染统计和 ANR 触发原因 |
| 目标必须是全局 0% jank | 按场景、刷新率、统计窗口和设备档位设预算，并追踪可复现峰值 |


## 参考资料

### 定义与指标

- [Perfetto：Android Jank detection with FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android Developers：Slow rendering](https://developer.android.com/topic/performance/vitals/render)
- [Android Developers：ANRs](https://developer.android.com/topic/performance/vitals/anr)
- [Android Developers：Diagnose and fix ANRs（各类超时的适用条件）](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)
- [AndroidX JankStats API reference](https://developer.android.com/reference/kotlin/androidx/metrics/performance/JankStats)
- [Android FrameMetrics：指标和可用版本](https://developer.android.com/reference/android/view/FrameMetrics)
- [AOSP Android 17 Layer.cpp：带 buffer 与不带 buffer 的帧](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.cpp#471)
- [Android vitals：Slow rendering 指标](https://developer.android.com/google/play/vitals/render)
- [AndroidX Metrics 发布说明](https://developer.android.com/jetpack/androidx/releases/metrics)
- [Metrics 1.0.0 sources.jar](https://dl.google.com/dl/android/maven2/androidx/metrics/metrics-performance/1.0.0/metrics-performance-1.0.0-sources.jar)
- [Metrics 1.0.0 AAR（minSdk 清单）](https://dl.google.com/dl/android/maven2/androidx/metrics/metrics-performance/1.0.0/metrics-performance-1.0.0.aar)
- [AOSP Android 17 FrameTimeline.h](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.h)
- [AOSP Android 17 JankInfo.h](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/include/gui/JankInfo.h)
- [AOSP Android 17 FrameTimeline.cpp](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)

### 原因与诊断

- [Perfetto CPU scheduling events](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [PerfettoSQL android.binder 与 binder_breakdown](https://perfetto.dev/docs/analysis/stdlib-docs)
- [Android 17 MessageQueue behavior change](https://developer.android.com/about/versions/17/changes/messagequeue)
- [Chromium WebView Architecture](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/docs/architecture.md)
- [Android WebView 与内存：进程架构](https://developer.android.com/topic/performance/memory/guide/webview-memory)
- [AOSP：Hardware Composer HAL](https://source.android.com/docs/core/graphics/hwc)
- [AOSP：SurfaceFlinger and WindowManager](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)
- [AOSP：ART GC debug](https://source.android.com/docs/core/runtime/gc-debug)
- [AOSP：Binder threading model](https://source.android.com/docs/core/architecture/ipc/binder-threading)
- [Android Developers：ADPF](https://developer.android.com/games/optimize/adpf)
- [PowerManager：温控状态与 headroom](https://developer.android.com/reference/android/os/PowerManager#getThermalHeadroom(int))
- [Thermal API：设备限制与采样](https://developer.android.com/games/optimize/adpf/thermal)
- [PerformanceHintManager：创建会话的条件](https://developer.android.com/reference/android/os/PerformanceHintManager)
- [AOSP Android 17 HWComposer.cpp：跳过 validate 的条件](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp#579)
- [AOSP Android 17 DeliQueue MessageQueue.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java)
- [AOSP Android 17 MessageStack.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/MessageStack.java)
- [Android 17 kernel EEVDF](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/scheduler/sched-eevdf.rst)
