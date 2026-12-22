---
title: BufferQueue 阻塞的 Perfetto 识别
chapter: '14.10'
section: '14.10'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2026-12-22'
last_verified_against: android-17.0.0_r1 BufferQueue, BLAST release and recovery, SurfaceFrame trace bounds, classification and Perfetto parser; Android 15/16 r1 wait paths; android17-6.18-2026-06_r6 sched and dma-fence; synthetic SQL on Trace Processor 57.2/58.2
confidence: medium
sources:
- type: material
  path: OpenClaw定时任务/AutoResearchClaw调研报告/2026-05-03-bufferqueue-dequeueblocking-mechanism-detail.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/frametimeline.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.h
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/frame_timeline_event.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/frame_timeline_event_parser.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/prelude/after_eof/events.sql
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferProducer.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferConsumer.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueCore.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/BufferReleaseChannel.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferReleaseChannel.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferStuffing.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-16.0.0_r1/libs/gui/BufferQueueProducer.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-16.0.0_r1/libs/gui/BLASTBufferQueue.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-15.0.0_r1/libs/gui/BufferQueueProducer.cpp
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c
tags:
- perfetto
- bufferqueue
- frametimeline
- jank
- surfaceflinger
- rendering
related_chapters:
- '2.8'
- '7.2'
- '13.1'
---

# BufferQueue 阻塞的 Perfetto 识别

在 Perfetto 里追一帧为什么慢，常常会追到 Producer 在 `dequeueBuffer()` 上等待。要判断这种等待是不是 BufferQueue backpressure（背压）、责任落在哪一层，我们得先把队列机制看清楚。图形 Producer（生产者）与 Consumer（消费者）之间的 `BufferQueue` 是有界缓冲队列：Producer 通过 `dequeueBuffer()` 取得 slot（带编号的 buffer 位置），用 `queueBuffer()` 提交 buffer 和 acquire fence；Consumer 通过 `acquireBuffer()` 取走 buffer，结束本次持有时归还 slot，并传回 release fence。归还时硬件可能还在访问 buffer。fence 是表示 GPU、合成器或显示硬件何时完成访问的同步对象。一旦下游迟迟不 release，Producer 就可能因没有可用 slot 而在 `dequeueBuffer()` 里等下去——这就是本文要识别的 backpressure。

> 源码基线：AOSP `android-17.0.0_r1`（Android 17 / API 37）；内核 `android17-6.18-2026-06_r6`。Android 12—16 只用于解释版本演进。

<!-- gracker-diagram: ed14-10-slot-ownership-and-fence-access-cycle -->
![slot 流转与 fence 读写依赖属于两层条件](../../assets/diagrams/ch14/ed14-10-slot-ownership-and-fence-access-cycle.png)

图：常规非 shared 路径中，Producer 取得 slot 时，上次的 release fence 可能还没 signal，复写前要按图形 API 和驱动的要求，在 CPU 或 GPU 侧满足这个依赖；若返回 `Fence::NO_FENCE`，则无需等这道 fence。Consumer 取得 buffer 后，读取前也要满足 acquire fence 的依赖。release 通知只是让 Producer 重新检查 slot，当前线程未必就能拿到。显示帧的 present fence 和各 layer 的 release fence 要分开追，回收时刻从各 layer 自己的 release 路径上去读，和当前帧的 present 时刻分开算。

Perfetto 文档把 `Buffer Stuffing` 定义为一种队列状态：App 在前一帧尚未 present（显示到屏幕）时继续提交新帧，未显示的 buffer 增加，后续帧即使按时完成也会带着额外延迟。可复用 slot 用尽后，Producer 还可能进入 `dequeueBuffer()` 等待。这个分类是很好的切入点；App 是否绘制超时、阻塞落在哪条 BufferQueue 上，我们还得靠后面几节在 trace 里逐项核对。

<!-- gracker-diagram: ch14-10-02-stuffing-latency -->
![按时完成的帧也可能累积排队延迟](../../assets/diagrams/ch14/ch14-10-02-stuffing-latency.png)

图：App 继续生产、前帧仍待 present 时，可出现排队与 dequeue 等待。分类本身只给出提示，目标队列长度、App CPU 超时或输入延迟实测要另找依据。

可靠的诊断要把 FrameTimeline、目标 layer（合成图层）、Producer 线程、BLAST 计数器、SurfaceFlinger（系统合成服务，后文简写为 SF）帧和 release 时刻放进同一时间窗。动手查询前，我们先确认画面经过哪些队列和 layer：

- 标准 HWUI（Android 硬件加速 UI 渲染器）窗口的 RenderThread 把宿主 App Window buffer 交给窗口 BLAST（App 进程内的窗口 BufferQueue 实现）队列；
- SurfaceView 内容拥有独立 Surface、BufferQueue 和 SurfaceFlinger child layer，宿主窗口与内容队列要分开归因；
- TextureView 需要硬件加速窗口，软件渲染时不会绘出内容。外部 Producer 写入 SurfaceTexture，宿主 HWUI 再把它采样进 App Window，要分开看输入队列和宿主窗口队列；
- Camera、视频和游戏的 Producer 可能跨进程，并且可以有不同的排队策略。

<!-- gracker-diagram: ch14-10-03-surface-topology -->
![先确认标准窗口、SurfaceView与TextureView拓扑](../../assets/diagrams/ch14/ch14-10-03-surface-topology.png)

图：标准窗口走宿主 BLAST；SurfaceView 有独立 child 队列；TextureView 另有输入队列。同进程、同 RenderThread 也可能是不同队列，Camera/视频还要确认实际载体和 Producer。

BufferQueue 的 slot 与 fence 细节见 2.8；标准窗口、SurfaceView、TextureView、混合渲染和 Camera 的路径选择见 13.1。

## 从 FrameTimeline 找到目标 Surface

排查从 App 侧的 FrameTimeline 开始，我们先用它找到出问题的那一帧，再由这一帧锁定它所在的 Surface。Android 12 起，FrameTimeline 在 App 和 SurfaceFlinger 两侧提供 Expected / Actual Timeline，Expected 是预测时序；App 侧的对象叫 SurfaceFrame，SF 侧的叫 DisplayFrame，一帧 DisplayFrame 可以合成多个 SurfaceFrame。

用 App Actual 圈定等待窗口前，先看 `prediction_type`，它决定这段 slice 的起点是怎么来的。Perfetto 文档把起点描述为 `Choreographer#doFrame` 或原生 vsync callback 开始的时刻。`SurfaceFrame::traceActuals()` 还有两种回退：预测未过期但实际起点为 0 时，借用预测起点；预测过期（`Expired Prediction`）时，从结束时刻倒推 2 ms 画出这段 slice，也不输出该帧的 Expected。后一种情况里的 2 ms 只为让帧在 trace 里可见，量 App 耗时、裁切实际等待都要另找依据。

结束点则取决于帧的去向：丢弃的帧用 `mDropTime`；正常提交的 buffer 帧，`SurfaceFrame::setAcquireFenceTime()` 取 acquire fence signal 和 queue time 中较晚的一个，遇到 `SIGNAL_TIME_PENDING` 则用 queue time。所以，GPU 何时完成、屏幕何时发光，单凭 Actual 结束点都判断不了。

<!-- gracker-diagram: ch14-10-04-frame-end-identity -->
![App Actual结束点与帧身份分别核对](../../assets/diagrams/ch14/ch14-10-04-frame-end-identity.png)

图：未丢弃的 buffer 帧通常取 queue 与 acquire signal 中较晚的时刻，fence 仍 pending 时取 queue time。关联帧时保留 `upid`、Layer 和 Actual 行 ID。

选中 App Actual 后，在详情里看 Prediction Type。用 SQL 查询时，对应字段是 `actual_frame_timeline_slice.prediction_type`。定位目标 Surface 还要看以下字段：

| 字段 | 含义 | 用途 |
|---|---|---|
| `surface_frame_token` | App SurfaceFrame token | 关联 App `doFrame`、RenderThread slice |
| `display_frame_token` | SurfaceFlinger display frame token | 关联 SF `Actual Timeline` 和 flow |
| `jank_type` | 帧分类字符串 | 筛选 `Buffer Stuffing` |
| `layer_name` | 该帧对应的 Layer / Surface | 区分同一 token 下已记录的多个 Surface，不能据此列出全部内容队列 |

`upid` 是 Trace 内部进程实例ID，token 用于关联帧。我们的做法是先发现候选，再把实际 `upid`、精确 `layer_name` 与 Actual slice ID 固定下来；同一 token 可能涉及多个 Layer/Surface，按 token 归并时要连 Layer 一起看。随后用 App/SF token、track、Layer ID、BufferQueue 名称及 frame number 把这几条记录串起来。同名 Layer 还可能跨生命周期，所以一个队列的唯一身份，除了名称和同进程之外，还得靠这些 ID 补齐。

这里有个限制要先知道：Android 17 标签下的 Perfetto 文档明确标注 FrameTimeline 暂不支持 SurfaceView，设备上能采到哪些轨道还要看系统版本和厂商实现。所以即使 trace 里有宿主窗口的 App Actual，SurfaceView 的内容是否在更新，单凭它也判断不了。我们要沿它独立的 child layer，核对实际 Producer、BufferQueue frame number、fence 和 SF present。

TextureView 的 App FrameTimeline 主要描述宿主窗口，外部 SurfaceTexture 输入帧仍要另行关联。UI 颜色会随版本与主题调整，我们在报告中保存 `jank_type` 原始字符串。


## `dequeueBuffer` 为什么会等

锁定目标 Surface 之后，我们回到 Producer 这一侧，看 `BufferQueueProducer::dequeueBuffer()` 会在什么条件下等下去。它可能还没开始找 slot 就已经在等了：如果没有空闲 buffer，且队列正在分配 buffer，Producer 会先在 `waitWhileAllocatingLocked()` 等这次分配结束。到了 `waitForFreeSlotThenRelock()`，常规非 shared 路径有两种情况需要重试：

1. 找不到可用的 buffer。Producer 优先取已有 buffer 的空闲 slot，只有 `mAllowAllocation` 为真时才会选空 slot 来分配新 buffer。禁止分配时，即使还有空 slot，也可能要等。已有 buffer 若需要重新分配，Producer 会清掉它再找；
2. 快速断开重连等场景造成 `mQueue.size() > getMaxBufferCountLocked()`。

阻塞模式下，Producer 调用虚函数 `waitForBufferRelease()`，它有两种实现：

- 通用 `BufferQueueProducer` 在条件变量 `mDequeueCondition` 上执行 `wait()` 或带超时的 `wait_for()`。Consumer 取走或丢弃 buffer、队列上限变化等也可能触发通知，唤醒后要重新检查条件；
- App Window 使用的 `BBQBufferQueueProducer` 覆盖了该函数，通过 `BufferReleaseReader::readBlocking()` 在 `BufferReleaseChannel` 上等待。这个通道是 SurfaceFlinger 到 App 的 Unix domain socket（同一设备上进程间通信所用的本地套接字），消息携带 `ReleaseCallbackId`、release fence 和当前 `maxAcquiredBufferCount`；`eventfd` 是内核提供的事件通知文件描述符，出现其他释放原因时用它中断阻塞读取，让等待方重新检查 slot。

<!-- gracker-diagram: ch14-10-07-wait-transports -->
![条件变量与release通道最终都回到谓词检查](../../assets/diagrams/ch14/ch14-10-07-wait-transports.png)

图：通用队列等条件变量，BLAST 专用队列等 socket。`eventfd` 唤醒后，`readBlocking()` 返回的 `WOULD_BLOCK` 由 BLAST 内部处理，Producer 重新检查 slot。等待超时则直接返回 `TIMED_OUT`，这次调用不再重试。收到 release 消息也要另查 fence 是否已 signal。

回到外层：`dequeueBuffer()` 向调用方返回的 `WOULD_BLOCK`，要看另一处判断。需要重试时，只有 `(mDequeueBufferCannotBlock || mAsyncMode)` 且 `acquiredCount <= mMaxAcquiredBufferCount` 才走这个分支；Consumer 临时超额 acquire 时，Producer 仍可能等待。还有一项检查在找 slot 之前：如果 `mBufferHasBeenQueued` 为真且 Producer 已 dequeue 到上限，直接返回 `INVALID_OPERATION`。这几个返回值只能作参考，判定 GPU 超时要另找依据。

BLAST 的 `waitForBufferRelease()` 带 `ATRACE_CALL()`。采到了对应的跟踪事件，就能在外层 dequeue slice 里找到这段调用。通用实现未必有这个内层 slice。

<!-- gracker-diagram: ch14-10-06-slot-predicate -->
![等待、非阻塞与超额dequeue是不同分支](../../assets/diagrams/ch14/ch14-10-06-slot-predicate.png)

图：缺可用 buffer 或队列超限时重试，非阻塞返回还受 acquired 数量条件约束。简化主要非 shared 分支；已有 queued 且 dequeue 到上限先报 INVALID_OPERATION，唤醒后只是重新检查 slot。

回到 trace 上，先约定这几个词：acquire 是 Consumer 取走 buffer，latch 是 SurfaceFlinger 为目标显示帧选中该 buffer，composition 是合成多个 layer，present 是把最终帧送到显示设备。release 要拆开看：SF 发出回收消息、BLAST 归还本地 slot、release fence 允许复写，各是不同的时刻。我们把下面的信号组合起来检查：

- `RenderThread` 或原生渲染线程出现 `dequeueBuffer`、`waitForBufferRelease`、EGL swap（OpenGL ES 交换前后缓冲）或 HWUI 提交 slice；
- 同一线程的 `thread_state` 与等待窗口重叠；条件变量和 `epoll_wait` 常表现为 `S`，`D` 往往指向另一类内核或驱动等待；
- App Actual Timeline 出现 `Buffer Stuffing`，目标 layer 的 BLAST 计数器同期变化；
- SurfaceFlinger 侧的 acquire、latch、composition、present 或 release 能解释 buffer 何时返回；
- 对照 App 和 SF 的 `on_time_finish`、`present_type`，分清哪一侧完成晚、哪一帧显示晚。判断 App 是否把时间花在 CPU 执行上，还要看主线程和渲染线程的 `Running` 区间。

外层 `dequeueBuffer` 的墙钟时长里可能混着多种成分：执行、mutex 竞争、等待正在进行的分配、slot 重试、调度排队以及新 buffer 分配都可能计入，拆开之后才谈得上“等 slot”占多少。BLAST 内层等待还包含 release 读取后的回调处理；外层与嵌套内层时间重叠，直接相加会把同一段时间算两次。CPU 周期采样主要覆盖 Running，睡眠中的等待点要靠明确的 slice、thread_state、内核原因或可符号化的调试 trace 来补证。


`App Deadline Missed` 和背压可以同时出现：一帧经过的时间里可能有 CPU 执行、GPU 工作、Runnable 排队和 BufferQueue 等待。还有一种容易误判的情况：预测已过期、帧已显示且 present 时间有效时，legacy 路径会直接标记 `App Deadline Missed`，并没有拿这帧的实测时长和 Expected 比较。

即使预测有效，`on_time_finish` 和“把 Actual 结束点与原始 Expected 结束点比一次”也是两回事。legacy 路径判定 `Buffer Stuffing` 时会参考上一帧的 latch 和预测显示时间，再以上次 latch 加一个渲染周期作为新的截止时间。另一套算法在初判时会从超出预算的时间里扣除 `mDequeueBufferDuration`。源码里由 `use_experimental_jank_classification()` 选择把哪套算法的结果写进主字段。分析时我们读主字段 `jank_type` 和 `present_type`；协议明确要求不使用 `jank_type_experimental` 和 `present_type_experimental` 做卡顿归因。

标准 HWUI 窗口通过 `ViewRootImpl` 注册 Choreographer 的内部回调。BLAST 从进入 `waitForBufferRelease()` 开始计时，成功读到 release 并处理完 `releaseBufferCallback()` 后，才把这段耗时传给已注册的回调。超时、`eventfd` 中断或读取出错时会提前返回，不上报这段耗时。

`durationNanos > mLastFrameIntervalNanos / 2` 时，Choreographer 标记 stuffed。随后 `doFrame()` 调用 `updateBufferStuffingState()`。如果后者返回 `DELAY_FRAME`，`doFrame()` 就安排下一次 Vsync 并提前返回；收到 `OFFSET` 时才调整动画时间。能否多次恢复、是否检查累计延迟阈值，还取决于 `bufferStuffingMultiRecovery()` 和 `bufferStuffingRecoveryThreshold()`。

在 trace 里看到的 `Buffer stuffing recovery`、`buffer stuffed`、`Negative offset` 都指向恢复路径。它们描述的是恢复行为，FrameTimeline 分类与 CPU 执行快慢要另外判断。设计说明中的“一次动画仅一次”也只针对未启用 multi-recovery 的路径。

<!-- gracker-diagram: ch14-10-09-stuffing-recovery -->
![Choreographer恢复由回调、时长与flag共同决定](../../assets/diagrams/ch14/ch14-10-09-stuffing-recovery.png)

图：成功 release 回调后可上报调用时长，超过上一帧间隔一半时标记 stuffed。multi-recovery 与累计阈值由 flag 控制；恢复事件描述的是恢复动作，FrameTimeline 分类和 CPU 变慢要分开看。

## 三种“积压”信号不能当成同一个队列长度

排查背压时，我们手上往往有几条“积压”曲线，先分清各自描述什么。`BLASTBufferQueue.cpp` 为每个实例建立 `QueuedBuffer - <name>BLAST#<id>` 计数器，源码写入的值是：

`mNumFrameAvailable + mNumAcquired - mPendingRelease.size()`

这个计数器描述的是 App 进程内 BLAST 的内部状态，和 `BufferQueueCore::mQueue.size()` 是两回事。`mNumFrameAvailable` 是等待 BLAST 消费的可用帧数，`mNumAcquired` 是 BLAST 已取得的 buffer 数，`mPendingRelease` 保存尚待归还本地队列的记录（ID 和 fence）。除了正常的 release 回调，BLAST 在处理 transaction 完成回调时也可能为旧帧补做释放。所以看到 `FakeReleaseCallback` 时，它和从 socket 收到对应 release 消息是两回事。

另一个常见计数器在 SurfaceFlinger 侧，叫 `BufferTX - <layerName>`。这里的 buffer transaction 是 App 向 SurfaceFlinger 提交、携带新 buffer 的 layer 状态更新：SF 收到带有效 buffer 的更新后，通过 `BufferCountTracker` 增加对应 Layer 的计数；`Layer` 在 latch 新 buffer 或丢弃待处理的 buffer 时减少计数。它和前面的 `Buffer Stuffing`、`QueuedBuffer` 一样，与队列长度都是两回事。要看本地队列里有几个待取的 `BufferItem`，对照表中最后一行。

| 信号 | 所在层 | 能回答什么 |
|---|---|---|
| FrameTimeline `Buffer Stuffing` | App SurfaceFrame分类 | 提示排队/延迟状态，不能直接当作目标队列长度或输入延迟实测 |
| `QueuedBuffer - <name>BLAST#<id>` | App 进程 BLAST | BLAST 内部 available、acquired 与 pending-release 的组合变化 |
| `BufferTX - <layerName>` | SurfaceFlinger `Layer` | buffer transaction 到达服务端后是否及时 latch 或 drop |
| `BufferQueueCore::mQueue.size()` | 某条BufferQueue内部 | queued BufferItem数；固定源码在queueBuffer、acquireBuffer等路径以consumer名称记录ATRACE_INT，是否采到及能否唯一识别需现场确认 |

有了源码公式，我们这样判读 `QueuedBuffer`：

- 计数器上升：先按 `Δavailable + Δacquired - ΔpendingRelease` 解释组合变化，并回查具体方法。单条曲线只给出组合结果，哪个成员或 queued slot 在涨，要回查后才清楚；
- 计数器长时间高位：BLAST 处理、SurfaceFlinger 消费或 release 回调可能落后，也要检查等待一组更新同时提交的同步 transaction 是否暂时阻止 BLAST 消费；
- 计数器上升后 dequeue 变长：这是传导候选，仍需同队列身份、实际 slot 等待和 release 时序来确认；分配、锁竞争或 Runnable 也会放大外层时长；
- 计数器已回落而渲染仍停顿：检查 release fence、GPU/driver 等待、线程调度和应用锁。

多个 Surface 同时更新时，应把计数器名、`layer_name`、layer id、BufferQueue 名和 frame token 配对；把主窗口的 `Buffer Stuffing` 归因到同进程的视频 layer 之前，先确认两者的队列身份。

<!-- gracker-diagram: ch14-10-10-counter-domains -->
![四类信号属于不同对象与计数口径](../../assets/diagrams/ch14/ch14-10-10-counter-domains.png)

图：FrameTimeline 是分类，BLAST 是组合状态，BufferTX 是 SF 待处理 buffer 事务，mQueue 是本地 queued 数。先确认计数器实例 / track 与 Layer、buffer 身份；四类信号各答各的问题，互换会得出错误结论。

## Producer 到 display 的证据时间线

我们把前面的信号串成一条链，就是这张时序骨架，它描述 Android 17 App Window 的 BLAST 路径，读图时先分清两个角色：App 进程内的 BufferQueue Consumer，以及 SurfaceFlinger 的 layer transaction。RenderEngine 是 SurfaceFlinger 的 GPU 合成引擎，HWC（Hardware Composer）是对显示硬件合成能力的抽象层。

<!-- gracker-diagram: ch14-10-11-forward-release-branches -->
![BLAST提交、显示与buffer回收是分支链路](../../assets/diagrams/ch14/ch14-10-11-forward-release-branches.png)

图：本地 BLAST 把 buffer 送到 SF；回收按 ID 和 fence 返回，是一条独立分支：当前帧 present 之后可以回收，drop/替换时也可以回收，BLAST 还可能暂存已回调的 buffer。释放通知与 fence signal 分别检查。

```text
App Producer → 本地BufferQueue → App内BLAST Consumer
  dequeue / 遵守上次release fence / 绘制 → queue(buffer, acquire fence)
  BLAST acquire → 向SF提交带buffer的Transaction

SF目标Layer处理buffer：
  接收 → readiness / latch → composition → display present反馈
  分支：可能在未显示前drop或被替换，并返回相应release依赖

buffer回收分支（以ReleaseCallbackId对应的buffer/帧为准）：
  SF发送release fence句柄，消息本身不保证fence已signal
    → BufferReleaseChannel → BLAST releaseBufferCallback
    → 可能暂存mPendingRelease，按持有策略释放
    → BufferQueueConsumer::releaseBuffer → 通知Producer重查slot
    → Producer取得slot后，复写前继续遵守返回的release fence

display present fence 与 per-layer release fence 分开关联；
回收不是“当前buffer present以后立即返回”的固定串行步骤。
```

`BufferQueueConsumer::releaseBuffer()` 在有效非 shared 状态下把 slot 从 active 移到 free buffer 列表并通知；acquire 时 drop 旧 buffer、队列计数变化或其他条件也可通知。通用 Core 唤醒条件变量，BBQ 专用 Core 中断 release reader，等待者拿回锁后重新检查谓词，通知之后本线程未必就能立刻取得 slot。BLAST releaseBufferCallback 还可按 EGL/当前 max acquired 策略把已回调 buffer 暂存 mPendingRelease，消息到达之后，底层 releaseBuffer 未必会立即执行。

release fence 还要单独理解：slot 回到 Producer 后可能携带尚未 signal 的 fence，图形栈在复写 buffer 前必须遵守它。我们在 trace 里要把两种等待分开——slot 等待回答“有没有可复用 buffer”，fence 等待回答“这个 buffer 何时安全可写”。


present fence 是 display present 这一步的同步对象，per-layer release fence 是某个 buffer 在复写前必须满足的读取完成依赖；二者可经不同路径返回，先后与时长都要分别确认。release 消息可携带尚未 signal 的 fence。SF 及时 present、或消息很快到达，都只能削弱相应阶段的假设；旧 buffer 持有、fence、调度、分配或应用同步仍在候选里，要按 buffer/frame 身份把等待和回收的记录连起来之后，范围才能收窄。

## 多 Surface 场景

视频列表、Camera 预览和混合渲染页面往往有多条内容生产路径同时工作。我们分析前先把清单列全：每个 Producer、Consumer、BufferQueue、SurfaceControl layer、宿主关系和最终 DisplayFrame。

| 场景 | 队列拓扑 | 检查重点 |
|---|---|---|
| 标准列表或纯 Compose 页面 | 宿主 HWUI → App Window BLAST | 从主线程、RenderThread、宿主 `QueuedBuffer` / `BufferTX` 和 App SurfaceFrame 建立单窗口证据 |
| SurfaceView 视频 | 宿主 App Window 与视频 child layer 各有队列 | 分开归因宿主交互与视频内容；FrameTimeline 不能完整代表 SurfaceView 主体 |
| TextureView 视频 | 视频 Producer → SurfaceTexture；宿主 HWUI → App Window BLAST | 分开检查外部输入队列与宿主窗口队列；SF 通常只看到最终宿主 layer |
| CameraX 预览 | Camera/HAL（Hardware Abstraction Layer，硬件抽象层）Producer 写 Preview Surface；载体可能是 SurfaceView 或 TextureView | 先确认实际载体，再沿 request/result、buffer fence、预览队列和最终 layer 关联 |
| 多窗口或 Popup/Dialog | 每个 ViewRoot/窗口拥有自己的 App Window BLAST | 同进程、同 RenderThread 不代表共用 BufferQueue；按窗口 layer 与 BLAST id 分组 |

所以先把每个队列和 layer 的身份确认下来，token、计数器和 `dequeueBuffer` 才能放进同一条时间线。跨 layer、跨窗口或跨 TextureView 两套队列拼接事件，会把同时发生误写成因果关系。


## 容易混淆的四类等待

定位到等待后，我们下一步是分辨它属于哪一类，不同类的对策各不相同。常见候选有四类：

1. **App 工作主导**：doFrame、traversal、bind 或回调窗口长且缺少明确 slot 等待时，继续拆 Running、Runnable、应用锁与同步；长 slice 本身仍不是纯 CPU 执行时间。
2. **GPU 或 fence 等待**：GPU 写入、SF/HWC 读取或 release fence 尚未完成，记录落在 fence、GPU timeline 和 driver wait 上。
3. **SF 合成或显示延迟**：在 SF 的 `jank_type` 里查 `SurfaceFlinger CPU Deadline Missed`、`SurfaceFlinger GPU Deadline Missed` 或 `Display HAL`。同一行可能有多个分类，用逗号分隔。看到 `Display HAL` 时先核对 present 时间是否有效。即使 SF 按时完成，帧也可能晚显示；要判断 Producer 是否因此等待，还得对上同一队列的回收时刻。
4. **应用同步或 Binder 等待**：渲染相关线程卡在应用锁、Binder 进程间调用或资源加载，时间窗与 BufferQueue release 对不上。


判断背压，要在同一队列上看到成组出现的记录：Producer 缺少可用 buffer/slot 的等待，和下游持有、acquire/drop、release 或相关计数变化相互吻合。FrameTimeline Buffer Stuffing、BLAST QueuedBuffer、SF BufferTX 都是有用的补充，三条轨道缺一两条也照样能查，比如缺少 FrameTimeline 的 SurfaceView 可沿真实的 slot/fence/回收路径验证。队列身份定不下来时，我们就报告同进程候选重叠，并列出还缺哪些记录。

## Android 15、16、17 的源码边界

我们把三个标签放在一起看：通用算法都在 `waitForFreeSlotThenRelock()` 中重新检查 slot，变化主要发生在等待传输机制上：

| 平台标签 | 通用 BufferQueue | App Window BLAST 队列 |
|---|---|---|
| `android-15.0.0_r1` | 直接等待 `mDequeueCondition`，释放点调用 `notify_all()` | 沿用条件变量路径 |
| `android-16.0.0_r1` | `BUFFER_RELEASE_CHANNEL` 分支启用时经虚函数进入通用条件变量实现；关闭时仍在调用点直接等待条件变量 | 同一开关启用时，`BBQBufferQueueProducer` 覆盖 `waitForBufferRelease()` 并读取 release 通道；关闭时回到条件变量 |
| `android-17.0.0_r1` | 需要阻塞等待时不再受上述开关控制，虚函数的默认实现仍等待 `mDequeueCondition` | BLAST 专用路径用 `epoll_wait` 等待事件，socket 就绪后由 `readReleaseFence()` 读取消息；`BBQBufferQueueCore` 用 `eventfd` 中断等待 |

Android 17 的通道消息带有明确的 `ReleaseCallbackId` 与 release fence，SurfaceFlinger 可经该通道把 release 结果直接送到对应 BLAST 客户端。BLAST 的阻塞读取使用 `epoll_wait`（等待文件描述符事件的系统调用），并可由 `eventfd` 唤醒。这个变化只覆盖使用 BLAST 专用 Producer 的队列；SurfaceTexture、ImageReader 或其他通用 BufferQueue 仍可能走条件变量。源码结构的变化最终要落到具体设备上验证：等待时长、目标队列、release fence 和下游帧时序，仍要在 Perfetto 里逐项核对。


## PerfettoSQL：先找候选帧

我们先从 App 侧把候选帧找出来。这条查询从 App Actual Timeline 中筛出 Buffer Stuffing，并保留进程、layer 与两个 token：

```sql
SELECT afts.id AS actual_slice_id, afts.track_id, afts.arg_set_id,
       afts.ts, afts.dur, afts.upid,
       afts.surface_frame_token AS app_token,
       afts.display_frame_token AS sf_token,
       afts.jank_type, afts.on_time_finish, afts.present_type,
       afts.layer_name, p.name AS process_name,
       EXTRACT_ARG(afts.arg_set_id, 'Is Buffer?') AS is_buffer,
       CASE WHEN afts.dur = -1 THEN 'open'
            WHEN afts.dur = 0 THEN 'zero'
            WHEN afts.dur > 0 THEN 'closed-positive'
            ELSE 'invalid' END AS duration_status
FROM actual_frame_timeline_slice AS afts
LEFT JOIN process AS p USING (upid)
WHERE afts.surface_frame_token != 0
  AND LOWER(afts.jank_type) GLOB '*buffer*stuff*'
ORDER BY afts.ts, afts.id;
```

这条发现查询保留全部候选和原始 jank 字符串，并标出开放 / 零时长。`Is Buffer?` 来自 args，固定公开表没有同名列，值为 Yes / No / Unspecified；NULL 或 Unspecified 按未证实处理，No 则排除在下面的 buffer 候选之外。on_time_finish 与 Buffer Stuffing 可同时出现，还要按固定的分类算法与工具版本核对。正时长求交只用 dur > 0 的已闭合记录；dur 为 -1 的开放尾段先排除，别折算成负时间或 0。


## PerfettoSQL：关联同进程的 dequeue slice

我们从上一条查询选定 `upid` 和精确的 `layer_name`，替换下面两处 `123` 和 `REPLACE_WITH_LAYER_NAME`。结果保留 Actual 和等待 slice 各自的 ID、track，以及等待 slice 的 `parent_id`、`depth`。用后两个字段检查调用是否嵌套，再对照完整调用时长与帧内重叠时长。

这里按名称找 Android 17 的外层 `dequeueBuffer`、内层 `waitForBufferRelease`，以及 Android 16 通道路径的 `waiting for free buffer`。Layer 名只筛选帧，等待 slice 则按进程和时间相交来匹配；所以匹配到的 slice 属于哪个窗口，到这里还只是候选，要靠后面说的 BLAST ID、原始 track、buffer/frame 和回收记录来确认。

```sql
WITH target_frames AS (
  SELECT *, EXTRACT_ARG(arg_set_id, 'Is Buffer?') AS is_buffer
  FROM actual_frame_timeline_slice
  WHERE upid = 123 AND layer_name = 'REPLACE_WITH_LAYER_NAME'
    AND surface_frame_token != 0 AND dur > 0
    AND LOWER(jank_type) GLOB '*buffer*stuff*'
    AND EXTRACT_ARG(arg_set_id, 'Is Buffer?') IS NOT 'No'
), producer_wait AS (
  SELECT s.id AS wait_slice_id, s.track_id AS wait_track_id,
         s.parent_id, s.depth, s.ts, s.dur, s.name,
         t.utid, t.upid, t.name AS thread_name, p.name AS process_name
  FROM slice AS s JOIN thread_track AS tt ON s.track_id = tt.id
  JOIN thread AS t USING (utid)
  LEFT JOIN process AS p ON p.upid = t.upid
  WHERE t.upid = 123 AND s.dur > 0
    AND (LOWER(s.name) GLOB '*dequeuebuffer*'
      OR LOWER(s.name) GLOB '*waitforbufferrelease*'
      OR LOWER(s.name) GLOB '*waiting for free buffer*')
)
SELECT f.id AS actual_slice_id, f.track_id AS actual_track_id,
       f.upid, f.layer_name, f.surface_frame_token AS app_token,
       f.display_frame_token AS sf_token, f.is_buffer,
       f.ts AS frame_ts, f.dur / 1e6 AS frame_ms,
       w.wait_slice_id, w.wait_track_id, w.parent_id, w.depth,
       w.utid, w.process_name, w.thread_name, w.name AS wait_slice,
       w.ts AS wait_ts, w.dur / 1e6 AS full_slice_ms,
       MAX(f.ts, w.ts) AS overlap_ts,
       (MIN(f.ts + f.dur, w.ts + w.dur) - MAX(f.ts, w.ts)) / 1e6
         AS overlap_ms
FROM target_frames AS f JOIN producer_wait AS w
  ON w.upid = f.upid AND w.ts < f.ts + f.dur AND f.ts < w.ts + w.dur
ORDER BY f.ts, f.id, overlap_ms DESC, w.wait_slice_id;
```

交集按半开区间计算，能找到从帧窗口之前就开始的等待；相邻端点不算正时长重叠。`full_slice_ms` 是完整调用墙钟，`overlap_ms` 才是落在该帧窗口内的部分。两者到这里都还是候选：slot 睡眠时长要等下一节核对线程状态后再下结论。外层 dequeue 与内层等待可能同时返回，同一等待也可能命中多帧，跨行求和会把重叠时间算多次。同进程 / 同 Layer 名称此时仍只是队列候选，要靠 BLAST ID、原始 track、buffer/frame 和回收记录确认；未知 is_buffer 保留并标明，No 被排除。

<!-- gracker-diagram: ch14-10-17-sql-overlap-window -->
![完整调用时长与帧内重叠分别计量](../../assets/diagrams/ch14/ch14-10-17-sql-overlap-window.png)

图：合成校验：帧[1000,1020)ms，外层dequeue45ms但帧内20ms，内层wait20ms但帧内15ms。 同进程/同Layer名称仍只是队列候选；嵌套slice或重叠模型帧跨行相加会把重叠时间算多次。

## PerfettoSQL：核对线程状态

最后一步核对线程状态。我们从上一步选一个明确的 wait_slice_id，替换下面 12345；该值是 slice 内部 ID，和线程 ID 或 PID 是两回事。查询只裁切这一个已闭合 slice，按同 utid 的闭合 thread_state 求交，保留无匹配行并报告状态覆盖与被排除的开放状态；trace 尾部的未知状态保持原样，不补成睡眠。

```sql
WITH target_wait AS (
  SELECT s.id AS wait_slice_id, s.track_id, s.parent_id, s.depth,
         s.ts, s.dur, s.name AS wait_slice, tt.utid
  FROM slice AS s JOIN thread_track AS tt ON s.track_id = tt.id
  WHERE s.id = 12345 AND s.dur > 0
), clipped_states AS (
  SELECT st.id AS state_id, w.wait_slice_id,
         st.state, st.io_wait, st.blocked_function,
         MAX(w.ts, st.ts) AS ts,
         MIN(w.ts + w.dur, st.ts + st.dur) AS end_ts
  FROM target_wait AS w JOIN thread_state AS st
    ON st.utid = w.utid AND st.dur > 0
   AND st.ts < w.ts + w.dur AND w.ts < st.ts + st.dur
), checked_states AS (
  SELECT *, MAX(end_ts) OVER (
    PARTITION BY wait_slice_id ORDER BY ts, state_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
  ) AS previous_max_end
  FROM clipped_states
), coverage AS (
  SELECT w.*,
    (SELECT SUM(end_ts - ts) FROM clipped_states) AS covered_dur,
    (SELECT COUNT(*) FROM checked_states WHERE ts < previous_max_end)
      AS overlap_errors,
    (SELECT COUNT(*) FROM thread_state AS st
     WHERE st.utid = w.utid AND st.dur = -1
       AND st.ts < w.ts + w.dur AND w.ts < trace_end()) AS open_state_records
  FROM target_wait AS w
), state_groups AS (
  SELECT wait_slice_id, state, io_wait, blocked_function,
         SUM(end_ts - ts) AS dur
  FROM clipped_states
  GROUP BY wait_slice_id, state, io_wait, blocked_function
)
SELECT c.wait_slice_id, c.track_id, c.parent_id, c.depth,
       c.utid, t.upid, t.name AS thread_name, p.name AS process_name,
       c.wait_slice, c.ts, c.dur / 1e6 AS full_slice_ms,
       c.open_state_records, c.overlap_errors,
       CASE WHEN c.overlap_errors = 0 THEN c.covered_dur / 1e6 END
         AS closed_state_ms,
       CASE WHEN c.overlap_errors = 0
            THEN ROUND(100.0 * c.covered_dur / c.dur, 2) END AS state_coverage_pct,
       g.state, g.io_wait, g.blocked_function,
       CASE WHEN c.overlap_errors = 0 THEN g.dur / 1e6 END AS overlap_ms
FROM coverage AS c
LEFT JOIN state_groups AS g USING (wait_slice_id)
LEFT JOIN thread AS t ON t.utid = c.utid
LEFT JOIN process AS p ON p.upid = t.upid
ORDER BY overlap_ms DESC, g.state;
```

`Running`、R、R+、S、D 分别表示运行、可运行、被抢占后可运行、可中断睡眠、不可中断睡眠。epoll/条件变量常见 S，但 fence 等待也可因调用方式不同表现为 S 或 D，所以机制要靠等待点本身确认，单看状态字母下不了结论。`state_coverage_pct` 的分母是所选完整 slice 时长；开放状态被排除，NULL 表示没有闭合匹配，和 0 ms 睡眠是两回事。`overlap_errors>0` 时统计列置 NULL，先检查合并 / 解析或模型；各层候选 slice 的结果也要逐层看，相加同样会重复计数。

<!-- gracker-diagram: ch14-10-18-sql-state-coverage -->
![线程状态裁切要报告闭合覆盖与开放缺口](../../assets/diagrams/ch14/ch14-10-18-sql-state-coverage.png)

图：合成外层slice45ms中，闭合状态30ms：Running10、S17、R3，覆盖率66.67%。 首段5ms无状态、末段10ms开放状态被排除；缺匹配保留NULL，输入重叠时数值置NULL先排错。

`blocked_function` 主要来自内核 `sched_blocked_reason` 事件，对 `D` 状态更有帮助。字段为 `NULL` 可能是线程处于可中断睡眠、事件未采集或内核符号不可见，看到它先别急着排除等待。线程状态只说明调度层发生了什么，仍需和等待 slice、release 消息与目标队列相互印证。

图中的时长来自合成 trace。用原生 Trace Processor 57.2 和 58.2 可以复现 SQL 的区间交集和状态覆盖率；这些数值和设备上的 release 通道、GPU 或显示耗时是两回事。

## 小结

回到整条方法线上：BufferQueue 背压的结论，要靠同一队列上 Producer 的等待与下游持有 / 回收记录相互吻合。标准窗口可以联合 FrameTimeline、BLAST ID、QueuedBuffer、BufferTX 与 display 时序；其他队列按实际 Producer/Consumer 和 slot/fence 链路验证。身份或时序还对不上等待与回收时，我们就报告疑似背压和待补数据；某条特有轨道缺失时，背压仍然可能成立，判断仍按同一条记录链来。


## 源码与官方资料

- [Android 17 Perfetto FrameTimeline 文档](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/frametimeline.md)
- Android 17 SurfaceFrame 的时序与分类：[FrameTimeline.cpp](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)、[FrameTimeline.h](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.h)
- Android 17 Perfetto 的 [FrameTimeline 事件协议](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/frame_timeline_event.proto)、[分类字符串解析](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/frame_timeline_event_parser.cc)和 [Actual 表定义](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/prelude/after_eof/events.sql)
- Android 17 归还 slot 与复写 buffer 的条件：[IGraphicBufferConsumer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferConsumer.h)、[IGraphicBufferProducer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/IGraphicBufferProducer.h)
- [Android 17 BufferQueueProducer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp)
- [Android 17 BufferQueueConsumer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp)
- [Android 17 BufferQueueCore](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueCore.cpp)
- [Android 17 BLASTBufferQueue](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BLASTBufferQueue.cpp)
- [Android 17 BufferReleaseChannel](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/include/gui/BufferReleaseChannel.h)
- [Android 17 BufferReleaseChannel 的 socket 读写](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferReleaseChannel.cpp)
- [Android 17 SurfaceFlinger Layer release](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.cpp)
- Android 17 `BufferTX` 的[计数定义](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.h)和[服务端接收路径](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)
- Android 17 [ViewRootImpl 的窗口队列与恢复回调](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)、[TextureView 的硬件加速要求](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java)
- [Android 17 Buffer stuffing 设计说明](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferStuffing.md)
- [Android 17 Choreographer recovery](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)
- [Android 16 BufferQueueProducer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-16.0.0_r1/libs/gui/BufferQueueProducer.cpp)
- [Android 16 BLASTBufferQueue](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-16.0.0_r1/libs/gui/BLASTBufferQueue.cpp)
- [Android 15 BufferQueueProducer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-15.0.0_r1/libs/gui/BufferQueueProducer.cpp)
- [Kernel 6.18 `sched_blocked_reason`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h)
- [Kernel 6.18 dma-fence](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)
