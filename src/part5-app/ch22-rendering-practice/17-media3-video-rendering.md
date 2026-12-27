---
title: Media3 视频播放：解码、帧时序与渲染
chapter: '22.17'
status: finalized
applicable_versions: Android 11 (API 30) - Android 17 (API 37)
tags:
  - media3
  - exoplayer
  - videoplayback
  - mediacodec
  - rendering
related_chapters:
- '22.14'
- '13.11'
- '25.10'
last_verified: '2026-12-27'
last_idle_audit_at: '2026-12-27T18:41:54+08:00'

last_verified_against: Media3 1.11.0（2bc207851df311340767e913931ca7b28cab1794）；AOSP android-17.0.0_r1；android17-6.18-2026-06_r6；Google Maven / Media3 发布页与 Media3 1.11.0、Android 17 源码抽查
confidence: high
sources:
- type: deepresearch
  path: DeepResearch/2026-07-17-android17-media3-video-rendering-pipeline-sourcecode.md
- type: deepresearch
  path: DeepResearch/2026-07-17-android17-angle-vulkan-game-engine-pipeline.md
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/media3
  note: Media3 1.11.0 至 1.11.2 的发布记录与修复范围
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/media3/media3-exoplayer/maven-metadata.xml
  note: Media3 ExoPlayer 稳定版本核对
- type: source
  path: https://github.com/androidx/media/tree/1.11.0
  note: Media3 1.11.0 源码标签
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/media3/media3-exoplayer/1.11.0/media3-exoplayer-1.11.0-sources.jar
  note: ExoPlayer 视频效果限制、帧释放和统计实现
- type: official
  path: https://developer.android.com/reference/android/media/MediaCodec
  note: Surface 时间戳、换面、异步模式和 tunnel 回调的 API 边界
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/media/java/android/media/MediaCodec.java
  note: Android 17 Surface 输出与回调契约
- type: source
  path: https://android.googlesource.com/platform/frameworks/av/+/android-17.0.0_r1/media/libstagefright/MediaCodec.cpp
  note: Android 17 MediaCodec、Surface 连接与帧丢弃配置
last_body_apply_at: '2026-08-27T07:16:40+08:00'
last_draft_polish_at: '2026-08-15T06:12:27+08:00'
last_review_finalize_at: '2026-08-27T08:53:35+08:00'
consolidated_from:
- src/part5-app/ch22-rendering-practice/30-media3-video-rendering.md
---

# Media3 视频播放：解码、帧时序与渲染

decoder（解码器）解出视频帧，离用户看见这一帧还有一整条链路：普通 Media3 播放要经过帧时序判断、`releaseOutputBuffer()`、输出 `Surface`、BufferQueue、SurfaceFlinger、HWC 和面板扫描。任一阶段延迟，都可能表现为首帧慢、画面卡住、声音继续或掉帧。

这些阶段分属不同组件，所以我们排查时要先说清手头的依据指向哪一层：播放器事件解释 Media3 做了什么；Android 平台 trace 解释帧怎样到达合成器；present fence 或设备显示侧的依据才接近“画面何时显示”。三类依据各管一段。


正文保留源码、日志和 Perfetto 中可检索的英文名，含义统一如下：

- **sample / PTS**：sample 是送入解码器的压缩媒体数据；PTS（Presentation Timestamp，呈现时间戳）说明这帧在媒体时间线上的目标时刻。
- **decoder / renderer / adapter**：decoder 负责解码；Media3 renderer（渲染器）推进播放状态并决定如何处理输出帧；adapter（适配器）封装同步或异步 `MediaCodec` 调用。
- **release timestamp / release action**：release timestamp 是 renderer 给输出 buffer 指定的时间戳，具体用途取决于目标 Surface；release action 是 renderer 对当前输出帧作出的立即释放、定时释放、丢弃、跳过或稍后重试等决定。
- **BufferQueue / fence**：BufferQueue 管理 Producer 与 Consumer 之间循环复用的 buffer；fence 是跨 codec、GPU 与显示硬件传递的完成信号。
- **latch / present**：latch 表示 SurfaceFlinger 为某个显示周期选中并采纳一块 buffer；特定 latch-unsignaled 路径可在 acquire fence 未 signal 时先 latch，像素消费仍有同步依赖；present 表示该周期已经交给显示路径，仍早于面板像素的光学响应完成。
- **HWC 与 DEVICE / CLIENT composition**：HWC（Hardware Composer，硬件合成器）按当前整屏图层集合选择合成方式。DEVICE 表示交给显示硬件处理；CLIENT 表示 RenderEngine 先用 GPU 合成中间目标。
- **drop / skip**：drop 表示本应显示但因迟到而丢弃；skip 表示 decode-only（只解码、不显示）、joining（新视频流接入正在进行的播放）追赶等有意跳过。两者可能都不显示画面，统计含义不同。

## 一、版本基线与证据范围

核查基线如下：

| 层级 | 基线 | 关注点 |
| --- | --- | --- |
| Media3 | 1.11.0 稳定版 / `2bc207851df311340767e913931ca7b28cab1794` | renderer、codec adapter、frame release、surface、effects、事件 |
| Android 平台 | Android 17 / API 37 / `android-17.0.0_r1` | MediaCodec、CCodec/ACodec、BufferQueue、SurfaceFlinger |
| Android 内核 | `android17-6.18-2026-06_r6` | dma-buf、dma-fence、sync_file 的共通语义 |

Media3 与 Android 平台独立发布。Android 17 设备可以运行较早的 Media3；升级 Media3 换不掉设备上的 vendor codec、Composer HAL、显示驱动或固件。涉及常量和默认策略时，要同时记录库版本与系统 build。

截至 2026-12-27，Google Maven 已列出 Media3 1.11.2 和 1.12.0-rc02，官方发布页把前者列为稳定版，后者列为候选版。本文的机制和阈值仍按 1.11.0 源码解释。排查转场或 seek 时，先核对两个补丁版本的[修复记录](https://developer.android.com/jetpack/androidx/releases/media3)：

- 1.11.1（2026-09-10）修复了预热不参与转场的 secondary renderer 时可能停播、seek 重置并禁用两个 renderer 后 Surface 未归还主 renderer，以及开启 `ScrubbingModeParameters.allowSkippingMediaCodecFlush` 后拖动进度条可能短暂显示旧帧的问题。
- 1.11.2（2026-12-21）修复了连续使用音频 offload 播放时，跨曲目切换后 `AudioTrack` 时间戳轮询间隔过长、上报的播放位置落后的问题。

系统路径同时沿用 SurfaceView、TextureView 与 video overlay 的通用结论。公开源码能给出 Android 17 侧的有力依据；vendor codec、HWC plane、secure video path 和驱动等待，则要在目标设备上补齐。

## 二、普通播放的分层模型

下图以直接输出到独立视频图层为例。TextureView 还要经过宿主采样，启用视频效果后还要经过效果处理图。

```mermaid
flowchart LR
    Source["Media source<br/>compressed samples + PTS"] --> Renderer["Media3 MediaCodecVideoRenderer"]
    Renderer --> Adapter["MediaCodecAdapter<br/>sync or async"]
    Adapter --> API["android.media.MediaCodec"]
    API --> Native["Stagefright MediaCodec"]
    Native --> C2["CCodec / Codec2"]
    Native --> OMX["ACodec / OMX"]
    C2 --> Surface["Output Surface / BufferQueue"]
    OMX --> Surface
    Surface --> Layer["SurfaceFlinger layer"]
    Layer --> HWC["HWC strategy<br/>DEVICE or CLIENT..."]
    HWC --> Display["Display present"]
    Clock["Media clock + playback position"] --> Renderer
    VSync["Display VSync estimate"] --> Renderer
```

图中的 CCodec 与 ACodec 是运行时二选一的 native codec 适配路径，看图时取其一即可。分工上，Media3 选择 codec、安排输入并决定输出帧何时交给 `Surface`；SurfaceFlinger 与 HWC 决定这一层怎样参与当前显示帧的合成。


### Media3 负责什么

与渲染直接相关的职责包括：

- 选择 `MediaCodecInfo` 与对应的 decoder；
- 创建同步或异步 `MediaCodecAdapter`；
- 把压缩 sample 和 PTS 送入 decoder；
- 依据播放位置、倍速和 VSync 估计安排输出帧；
- 主动 skip、drop 或追到关键帧；
- 管理 `SurfaceView`、`TextureView` 或效果管线的输出面；
- 上报 decoder 初始化、格式变化、首帧、掉帧和处理偏移。

Media3 的默认 ABR 不读取 HWC composition type，也不会根据 renderer 掉帧自动降低清晰度。网络选档、解码能力与显示能力之间的关联，要靠应用自己建立策略。

### Android 平台负责什么

Android 侧负责：

- `MediaCodec` Java API 与 native Stagefright 状态机；
- CCodec/Codec2 或 ACodec/OMX 组件接入；
- decoder 输出 graphic buffer 的所有权周转；
- `Surface` 与 BufferQueue 的 queue、acquire、release；
- SurfaceFlinger 的 latch、layer composition 与 HWC 提交；
- fence 在 codec、GPU、合成器、HWC 之间传递完成状态。

在 Surface 输出模式下，`releaseOutputBuffer(index, timestampNs)` 正常返回，只说明 client 已把 buffer 交还 codec，并指定了输出时间戳。至于 BufferQueue consumer 是否已 acquire、HWC 是否已提交、面板是否已经扫描，我们要另找平台侧的依据。

## 三、Media3 的异步 codec adapter

adapter 是播放器与 codec 之间的封装层，它的线程模型决定了 trace 里会看到哪些线程。

### API 31 及以上的默认行为

Media3 1.11.0 的 `DefaultMediaCodecAdapterFactory` 在 API 31 及以上默认创建 `AsynchronousMediaCodecAdapter`。较早的系统通常创建同步 adapter。带 Context 的默认 factory 对具有 `com.amazon.hardware.tv_screen` feature 的 API 28+ 设备也会启用异步。无参构造函数没有这项检查，已弃用，改用 `DefaultMediaCodecAdapterFactory(Context)`。应用可以从 API 23 起强制启用异步模式，也可以强制关闭。


异步 adapter 包含两组不同工作：

1. `MediaCodec.Callback` 在专用 callback thread 接收 input/output buffer 可用、format change 与 codec error；
2. 常规配置中 input buffer 由另一个 queueing thread 提交；下文 API 36+ 的 crypto-async 配置改用同步 enqueuer，所以独立的输入排队线程只属于常规配置。

异步 callback 把可用的 buffer index 放进内部队列。如果注册了 `OnBufferAvailableListener`，还会通知它有 buffer 可用。取出 index、推进 renderer 状态机的工作仍在 playback thread 上。

<!-- gracker-diagram: a248-04-adapter-thread-domains -->
![异步回调、输入排队与playback各司其职](../../assets/diagrams/ch22/a248-04-adapter-thread-domains.png)

图：普通配置有callback与queueing线程；API36 crypto分支改同步enqueuer。

Media3 1.11.0 还默认启用 dynamic scheduling（动态调度）：播放器工作循环尽量等到 renderer 可以继续推进时再唤醒，不再只按固定间隔运行。它控制的是 playback thread 的唤醒时机，与 `MediaCodec.Callback` 的异步 adapter 是两套机制；排查线程调度时要分别记录。

### 异步 adapter 的 crypto async 分支

Android 从 API 34 起提供 `CONFIGURE_FLAG_USE_CRYPTO_ASYNC`。按 `MediaCodec` 的接口约定，这个 flag 只应用于异步模式的 secure decoder，调用方要覆盖 `onCryptoError()` 处理解密异常。

Media3 1.11.0 的 `DefaultMediaCodecAdapterFactory(Context)` 默认启用这项实验配置，但为避开早期版本的超时问题，异步 adapter 到 API 36 才设置 flag，改用同步 enqueuer 提交 input buffer。`AsynchronousMediaCodecCallback` 会接收并保存解密异常。仅凭 trace 中少了一条 queueing thread，判断不了内容是否加密，也看不出输出 Surface 的队列模式。


### `MediaCodec.Callback` 的回调线程

framework 里的 buffer 回调并不会直接在 codec 组件线程上执行完整的播放器逻辑。native `MediaCodec` 初始化的是一条独立的 `mCodecLooper`，把 `CodecBase::BufferCallback` 接到 `kWhatCodecNotify`；`onInputBufferAvailable()` / `onOutputBufferAvailable()` 分别投递 `kWhatFillThisBuffer` / `kWhatDrainThisBuffer`，Java `MediaCodec.EventHandler` 再按 `CB_INPUT_AVAILABLE`、`CB_OUTPUT_AVAILABLE`、`CB_OUTPUT_FORMAT_CHANGE`、`CB_ERROR` 分发到应用注册的 `Callback`。[来源: DeepResearch/2026-07-17-android17-media3-video-rendering-pipeline-sourcecode.md §1.1、§2.1、§2.2；Android 17 `MediaCodec.java` / `MediaCodec.cpp`]

Media3 的异步 adapter 在应用侧拿到的，是 framework 整理后的 buffer index、format 与 error 事件。Perfetto 排查时我们同时标出 Media3 playback thread、adapter callback thread、adapter queueing thread，以及 framework/native codec looper，把每个等待归到所属线程；renderer 决策只是其中一类。[来源: DeepResearch/2026-07-17-android17-media3-video-rendering-pipeline-sourcecode.md §2.1、§2.2]

Android 17 的 `MediaCodec.EventHandler` 把 `CB_LARGE_FRAME_OUTPUT_AVAILABLE` 分发到 `onOutputBuffersAvailable()`（API 35 起）。一个 index 对应多个 access unit 的 `BufferInfo`，配置这种模式的客户端必须覆盖这个回调。`CB_REQUIRED_RESOURCES_CHANGE` 则分发到标有 `@hide` 和 `@TestApi` 的 `onRequiredResourcesChanged()`。排查普通异步视频输出时，要看单个 buffer 的 `onOutputBufferAvailable()`，注意方法名里没有复数的 `s`。

### 与 BufferQueue asyncMode 的区别

这四个机制名字相近，所在层和控制对象各不相同：

| 机制 | 所在层 | 控制什么 |
| --- | --- | --- |
| `AsynchronousMediaCodecAdapter` | Media3 / MediaCodec API | buffer callback 与 input queueing 的线程模型 |
| `MediaCodec` asynchronous mode | framework codec API | 通过 `MediaCodec.Callback` 提供 buffer 可用事件 |
| BufferQueue `asyncMode` | native 图形队列 | producer queue 时是否采用可替换的 droppable slot 语义 |
| EGL swap interval 0 | EGL producer | native GL producer 的交换节奏，可能触发其输出 Surface 的 asyncMode |

播放器使用哪种 codec adapter，取决于播放器配置和设备，与 `PlayerView` 无关。即使用了异步 adapter，也不能据此判断 decoder 输出 BufferQueue 的 `asyncMode`。`Surface::setSwapInterval(0)` 只与可控制该 native EGL producer 的链路相关；默认 decoder Surface 输出不提供同名 Java 调优开关。[来源: Android 17 `Surface.cpp`、`BufferQueueProducer.cpp`；Media3 1.11.0 `DefaultMediaCodecAdapterFactory.java`]


### 何时考虑强制配置

API 31—37 一般先保留默认值。强制切换适合受控实验：

- 某机型出现 callback 或 flush 竞态；
- 需要验证同步 dequeue 是否造成 playback thread 阻塞；
- 自定义 `RenderersFactory` 已经改变默认 factory；
- 旧系统需要评估 API 23+ 的异步 adapter。

下面是异步组的配置。`DefaultRenderersFactory` 标有 `@UnstableApi`，升级 Media3 时要核对接口。

```kotlin
val renderersFactory = DefaultRenderersFactory(context)
    .forceEnableMediaCodecAsynchronousQueueing()

val player = ExoPlayer.Builder(context, renderersFactory)
    .build()
```

实验的另一组应调用 `forceDisableMediaCodecAsynchronousQueueing()`，并保持内容、Surface 类型、codec、DRM、显示模式和温度区间一致。仅比较平均首帧容易掩盖 flush、seek 与 playlist transition 的尾部延迟。

## 四、从 PTS 到 release timestamp

一帧什么时候交给 Surface，由 renderer 按媒体时钟和 VSync 估计逐帧计算。

### renderer 计算的是“还早多少”

`VideoFrameReleaseControl` 先计算：

`earlyUs = (framePresentationTimeUs - playerPositionUs) / playbackSpeed - loopElapsedUs`

公式里的 `loopElapsedUs` 只在 renderer 已 started 时才扣除。实现先按 double 倍速计算再转成 long，然后按显示节奏调整 release time。首帧、无 Surface、decode-only、是否 started 和 joining 这些分支会先后参与决策，所以这个差值只是第一道输入，丢帧判断要沿完整决策链往下看。

正值表示该帧还早，负值表示已经晚。随后 `VideoFrameReleaseHelper` 根据已观测到的帧间隔、播放倍速与显示 VSync 估计调整 release time。

Media3 1.11.0 的普通输出路径包含几组重要阈值：


| 条件 | 1.11.0 默认处理 |
| --- | --- |
| 帧仍早于目标超过 early scheduling threshold（默认 50 ms） | `TRY_AGAIN_LATER`，暂不释放 |
| `earlyUs < -30_000` 且非末帧 | 可以 drop 当前输出帧 |
| `earlyUs < -500_000` 且非末帧 | 可以丢到关键帧并 flush/reinitialize codec |
| `earlyUs < -30_000`，且 `elapsedSinceLastReleaseUs > 100_000`，并通过 started/时间推进/joining 检查 | 可以强制释放一帧，避免画面长时间停住 |
| decoder input 的 `predictedEarlyUs < -15_000` | 排除可能的末帧和带 supplemental data 的输入后，再看 `notDependedOn()` 标记或 AV1 依赖解析结果；加密 buffer 不能只丢一部分 |

这些值属于 Media3 1.11.0 的 `MediaCodecVideoRenderer` 与 `VideoFrameReleaseControl`，与 Android 17 平台常量分属两个出处。1.11.0 新增 `MediaCodecVideoRenderer.Builder.setEarlySchedulingThresholdUs()`，也可通过 `DefaultRenderersFactory.setVideoRendererEarlySchedulingThresholdUs()` 调整默认 50 ms 的提前调度门槛；子类仍可覆盖部分决策，实验 API 也可以关闭 input drop 门槛。

输入端的判断发生在送入 decoder 之前。流的结束位置未知，或 sample 距结束位置不超过 100 ms 时，`isBufferProbablyLastSample()` 会把它当作可能的末帧保护起来。seek 后位于起播位置之前的输入另有跳过条件。

输出端先检查 decode-only 和 Surface。需要 Surface 却没有可用输出面时，renderer 可以追到关键帧、跳过当前帧或稍后重试。有输出面时，先用调整前的 `earlyUs` 判断是否强制释放；通过启动状态和播放位置检查后，再按 VSync 调整 `earlyUs`，依次判断追到关键帧、丢弃当前帧和暂缓释放。对照 trace 时要看各分支用的是哪个值。恰好等于 -30 ms、-500 ms 或 100 ms 时，对应的严格不等式都不成立。

<!-- gracker-diagram: a248-08-release-decision-order -->
![释放决策有顺序和前置条件](../../assets/diagrams/ch22/a248-08-release-decision-order.png)

图：同一帧可能符合多个候选阈值，最终action由判断顺序决定。

### 六种 frame release action

1. `FRAME_RELEASE_IMMEDIATELY`：首帧或恢复画面等场景立即释放；
2. `FRAME_RELEASE_SCHEDULED`：算出计划释放时间，交给 `releaseFrame()` 处理；
3. `FRAME_RELEASE_DROP`：该帧本应显示，但已经太晚；
4. `FRAME_RELEASE_SKIP`：decode-only、joining 追赶等有意跳过；
5. `FRAME_RELEASE_IGNORE`：普通 renderer 已成功跳到关键帧，flush 或重建 codec 时一并清掉当前 buffer，无需再单独释放；
6. `FRAME_RELEASE_TRY_AGAIN_LATER`：当前时机过早或条件未满足，下一轮再判断。

看到 `FRAME_RELEASE_SCHEDULED`，还要看 `releaseFrame()` 有没有把帧交给 Surface。1.11.0 默认会比较相邻的计划释放时间。两帧落在同一个 `releaseTimeNs` 时，renderer 跳过后一帧，尽早把 buffer 还给 codec。

drop 与 skip 都可能调用 `releaseOutputBuffer(index, false)`，统计却进入不同 counter。把二者合成“丢帧率”会掩盖 seek、period transition 与播放性能问题的差别。

对比 1.10.1 和 1.11.0 时，输入和输出要分开看。两个版本的 `VideoFrameReleaseControl` 都会在 joining 且未要求立即渲染下一帧时，把追赶中的迟到输出计为 skip。1.11.0 还改了输入端的统计：`updateDiscardedBufferCountersWithInputBuffers()` 结算已丢弃的输入时，仍在 joining 或时间戳早于上次重置位置的输入计入 `skippedInputBufferCount`。升级后如果 dropped 下降，先按版本对照 skipped，再判断播放性能有没有改善。

### timestamp 进入 BufferQueue 后会发生什么

Media3 对计划显示的帧调用：

`MediaCodec.releaseOutputBuffer(index, releaseTimeNs)`

CCodec 的 `CCodecBufferChannel::renderOutputBuffer()` 会把 graphic block 和 timestamp 交给输出 Surface。ACodec/OMX 通过自己的 port 与 native window 路径完成同类交付。

framework 的 `BufferQueueConsumer::acquireBuffer()` 根据 consumer 的 `expectedPresent` 处理队首：

- 队首目标时间仍在未来时，可以返回 `PRESENT_LATER`；
- 队列里有多帧且后一帧更适合当前 present 时，可以移除过期的前一帧；
- 时间戳偏离 expected present 超过合理范围时，不用该异常时间戳驱动常规丢帧；
- acquire 返回 buffer 与 acquire fence；对同步依赖的等待或 fence 传递由后续消费方处理，acquireBuffer 未必在 CPU 上阻塞到信号就绪。

排查定时显示时会遇到两个“1 秒”，比较的对象不同：

- [MediaCodec 的 SurfaceView 约定](https://developer.android.com/reference/android/media/MediaCodec#releaseOutputBuffer(int,%20long))：要让帧在时间戳对应或之后的第一个 VSync 显示，传入的时间戳要接近当前 `System.nanoTime()`，文档给出的范围是 1 秒以内。超出范围时，Surface 忽略时间戳，尽早显示，不按这个时间戳丢帧。若多个 buffer 都已送到 Surface 并指定同一 VSync，只显示最后一个。过早提交还可能挡住后续 buffer，拖慢 seek 响应。
- Android 17 的 `BufferQueueConsumer`：常规时间戳判断以 `expectedPresent` 为准。队首目标时间比它晚、但不超过 1 秒时可以暂缓获取；判断能否丢掉队首，则看下一帧的目标时间是否落在 `[expectedPresent - 1 s, expectedPresent]` 内。还要满足显式时间戳、帧号等条件。

<!-- gracker-diagram: a248-11-surface-timestamp-fence -->
![时间戳与fence是不同约束](../../assets/diagrams/ch22/a248-11-surface-timestamp-fence.png)

图：SurfaceView 对照当前系统时间，BufferQueue 对照预计显示时间。播放器另有晚帧门槛。

## 五、一次掉帧可能发生在哪一层

排查掉帧时，我们先把“没有显示新画面”按层拆开，至少有六类：

| 位置 | 事件 | Media3 counter 能否直接看见 |
| --- | --- | --- |
| source / renderer input | sample 没送入 decoder，或为追赶关键帧而丢弃 | 部分可见 |
| decoder output | renderer 判断帧太晚，`render=false` | 可见 |
| Surface queue | consumer 太慢，过量帧被 Surface 丢弃 | 通常不可完整看见 |
| SurfaceFlinger latch | acquire fence 未就绪，继续使用旧 buffer | 不可见 |
| HWC composition | 当前层组合导致 client composition 或提交延迟 | 不可见 |
| display present | present miss 或面板继续扫描旧内容 | 不可见 |

`onDroppedVideoFrames()` 统计的是 renderer 记录的 dropped input/output buffers；系统从解码到显示的总丢帧，还要结合表中“不可见”的那几层才能拼全。


### `KEY_ALLOW_FRAME_DROP` 的语义

Android 10 起，Surface 输出默认允许在消费不及时的时候丢弃过量帧。配置格式中没有 `MediaFormat.KEY_ALLOW_FRAME_DROP` 时，framework 的 `MediaCodec` 把 `mAllowFrameDroppingBySurface` 设为 `true`；字段存在时，变量读取字段的整数值。

当值为 `0` 时，`MediaCodec::connectToSurface()` 调用 `disableLegacyBufferDropPostQ(surface)`，选择退出该 legacy surface drop 行为。持续消费不及时会让 decoder 更容易受到背压。

使用时注意两点：

- 从 API 29 起，应用的 `targetSdkVersion` 也要至少为 29，才能按文档约定给非 View Surface（如独立的 `SurfaceTexture` 或 `ImageReader`）设置 `0`，退出过量帧丢弃；
- 这项约定不覆盖 `SurfaceView` 和 `TextureView`，也管不到 renderer 主动丢帧或显示端错过截止时间。

### Media3 1.11.0 何时写 `0`

普通直接输出路径不会无条件设置该 key。启用 Media3 视频效果后，renderer 有 `videoSink`；当 `Util.isFrameDropAllowedOnSurfaceInput(context)` 返回 `false`，也就是 API、target SDK 与机型未命中已知的不可约束条件时，Media3 才向 decoder format 写：

`MediaFormat.KEY_ALLOW_FRAME_DROP = 0`

原因是效果管线要在自己的输入端判断晚帧。decoder 输出 Surface 一旦提前丢帧，`VideoGraph` 就收不到这帧。为限制积压，`InputVideoSink` 还会检查处理图里待处理的输入帧数，达到上限就先不接收下一帧。此时背压仍可能传回 decoder。

`KEY_ALLOW_FRAME_DROP` 只控制上述 Surface 丢帧行为。即便设为 `0`，仍要分别看 renderer 和效果管线怎样处理晚帧。画质增强和 HWC overlay 也不受这个 key 控制。


## 六、SurfaceView、TextureView 与 raw Surface

### PlayerView 默认使用 SurfaceView

Media3 1.11.0 的 `PlayerView` 把 `surface_type` 默认设为 `surface_view`。普通视频为什么通常优先选它？原因包括：

- decoder 输出保持为独立 SurfaceFlinger layer；
- HWC 可以逐帧评估视频 layer 是否适合 DEVICE composition；
- 大面积视频有机会避免宿主 HWUI 再采样；
- HDR、secure output 与电视端全分辨率路径通常更合适；
- 视频与宿主 UI 可以按各自的出帧节奏工作。

不过独立 layer 只是拿到了 HWC overlay 的候选资格，缩放、旋转、alpha、HDR/SDR 混合、protected usage、plane 数量、带宽和其他 layer 都会改变最终的 composition type。

### TextureView 增加宿主采样阶段

TextureView 路径为：

`decoder → SurfaceTexture BufferQueue → app HWUI / RenderThread → App Window BufferQueue → SurfaceFlinger`

它适合普通 View 级的旋转、裁剪、alpha、圆角和复杂层叠这些变换。代价是受宿主帧截止点约束、增加 GPU 纹理采样与 App Window 提交，以及失去独立视频 layer——SurfaceFlinger 看到的是一个已经包含视频像素的宿主窗口。

SurfaceTexture/HWUI 可以取最近一次输入并丢弃中间帧，所以 renderer 释放的帧还要经过宿主采样，进窗口的帧数可能少于释放的帧数。

SurfaceView 也支持同步位移与裁剪。做淡入淡出时要看系统版本：API 34 之前，SurfaceView 忽略介于 0 和 1 之间的 alpha 值。从 API 34 起，合成顺序非负时，alpha 直接作用于 Surface；负值时，alpha 作用于宿主窗口为视频挖出的区域，多个 SurfaceView 重叠时可能混合不正确。选型时要在目标系统上验证实际变换、secure/HDR 和设备开销。

开启视频特效未必需要 TextureView：Media3 的 effects 管线可以用独立输入 Surface 和输出 Surface 完成 GPU 处理；是否选 TextureView，由最终 UI 变换需求决定。


### 优先交给 Player 跟踪生命周期

如果输出由 `SurfaceView` 或 `TextureView` 持有，使用：

- `player.setVideoSurfaceView(surfaceView)`；
- `player.setVideoTextureView(textureView)`；
- `PlayerView.setPlayer(player)`。

这些 API 会注册 `SurfaceHolder.Callback` 或 `SurfaceTextureListener`。直接调用 `setVideoSurface(surface)` 时，调用方必须在 Surface 销毁前清除输出，并管理 `Surface` 包装对象的释放。

这段代码用于在两个 `PlayerView` 之间转移同一个 player。

```kotlin
PlayerView.switchTargetView(
    player,
    oldPlayerView,
    newPlayerView
)
```

`switchTargetView()` 标有 `@UnstableApi`。它先把 player 绑定到新目标，再从旧目标解除，减少切换期间没有有效 Surface 的时间。列表复用、全屏切换和小窗转场仍要记录两侧 Surface callback 与 renderer first-frame 事件。

<!-- gracker-diagram: a248-15-surface-owner-transfer -->
![Player与输出Surface的生命周期](../../assets/diagrams/ch22/a248-15-surface-owner-transfer.png)

图：switchTargetView缩短无有效输出窗口；新画面何时可见，要另看显示侧。

### Android 14—17 的 Surface 生命周期

API 34 及以上，Media3 1.11.0 创建默认 `SurfaceView` 时把 Surface 生命周期设为 follows-attachment（跟随 View 附着状态）。暂时不可见但仍 attached 的 View 可以保留 Surface，减少销毁和重建；资源也会相应保留更久。

这项策略改善部分滚动与转场；player 生命周期仍要有明确的所有者——页面离开、列表回收、进程进入后台或业务停止播放时，按产品生命周期解绑、停止或释放 player。

### Compose 中使用 PlayerView

`PlayerView` 放入 `AndroidView` 时，SurfaceView 的同步要横跨 View/Compose 与 SurfaceFlinger 两侧。Media3 提供 `setEnableComposeSurfaceSyncWorkaround()` 处理 API 34 的特定兼容问题，但该兼容方案默认关闭，因为它会影响 XML View 的 shared element transition。

只需要视频承载面时，Media3 1.11.0 的 `media3-ui-compose` 已提供 `PlayerSurface`；需要宽高比、shutter（首帧前的遮挡层）等基础容器能力时可使用 `ContentFrame`。`PlayerSurface` 仍在内部通过 `AndroidView` 创建 SurfaceView 或 TextureView，并负责调用 Player 的 set/clear API；decoder buffer 的终点是 Surface，中间并没有“变成 Compose 纹理”这一步。它的 SurfaceView 分支会在 API 34 自动使用 `SurfaceSyncGroup` 规避尺寸同步问题，API 35 及以上则不走这条兼容分支。

Media3 1.11.0 还修复了 `ContentFrame` 在播放中途重组时首帧尺寸错误的问题。这个修复只覆盖对应库内缺陷；应用自己的布局变化、Surface 重建和新尺寸首帧仍要按事件时间线验证。

Compose 页面应把以下状态分开记录：


- composable 是否仍在 composition；
- `AndroidView` 是否 attached；
- SurfaceHolder 是否创建；
- player 是否绑定当前 View；
- decoder 是否仍连接原 Surface；
- 新 Surface 的首帧是否已被 renderer 释放。

Surface 与 Compose 生命周期的详细处理见 [Compose ↔ View 互操作性能实战](06-compose-view-interop.md)。

## 七、Surface 切换与 decoder 复用

播放中途更换显示面时，先看 decoder 的输出面有没有跟着变。直接输出时 Media3 会尝试复用 codec；走效果管线时，换的可能只是处理图的输出面。

### Media3 会先判断能否更新输出面

收到新的 video output 后，`MediaCodecVideoRenderer` 按以下条件处理：

1. display Surface 发生变化时，直接输出路径先更新 `VideoFrameReleaseControl` 的目标。renderer 清除当前输出的首帧报告标记。
2. 已有 codec 且没有 `videoSink` 时，检查能否使用显示面、脱离输出面或使用占位面。effects 路径由 `videoSink` 管理显示面，decoder 仍向它的输入面输出。
3. 可以原地切换且未命中兼容性例外时，目标非空就调用 `codec.setOutputSurface()`。移除显示面时，若选择了 detached 模式，走的是 `codec.detachOutputSurface()`。
4. 直接输出路径无法原地切换时，释放 codec，再尝试初始化。
5. 仅当 renderer 为 `STATE_STARTED` 时才 join。无缝换面时，renderer 会请求尽快渲染下一帧。

`setOutputSurface()` 从 API 23 起可用，要求 codec 配置为 Surface 输出，新旧面的用途也要兼容。例如从 GPU 可读的 `SurfaceTexture` 切到 CPU 可读的 `ImageReader` 就可能失败。`detachOutputSurface()` 从 API 35 起可用，返回后 decoder 暂停向 Surface 渲染。Media3 还会检查 `FEATURE_DetachedSurface` 和设备兼容性例外，不能只看 API 级别。

### generation number 解决旧 buffer 归属

framework 的 `MediaCodec::connectToSurface()` 为每次连接生成：

`generation = (pid << 10) | (++counter & ((1 << 10) - 1))`

低 10 bit 是进程内递增计数，高位来自 PID。连接时还会 disconnect/reconnect 并安装 `OnBufferReleasedListener`。generation number 用于防止旧连接留下的 free buffer 被错误附着到新连接。它管的是 buffer 身份归属；新 Surface 何时有内容，要看解码与渲染的进度。[来源: DeepResearch/2026-07-17-android17-media3-video-rendering-pipeline-sourcecode.md §2.3；Android 17 `MediaCodec.cpp`]

低 10 bit 计数到 1024 就会绕回，PID 也可能被复用，所以 generation 只负责连接期间的归属检查。要跨进程重启、跨无限次连接仍然永久唯一的业务 ID，我们得另行设计；日志里仍要结合进程生命期、Surface 身份与连接序号。


### 复用 codec 的格式条件

Media3 的 `MediaCodecInfo.canReuseCodec()` 会检查 MIME、rotation、resolution、color info、初始化数据和已知设备兼容规则。`MediaCodecVideoRenderer` 还检查：

- 新分辨率是否超过初次配置的 max width/height；
- max input size 是否超过配置范围；
- 某些 frame-rate 变化是否要求丢弃 codec；
- DRM session、secure decoder 与父类 renderer 状态是否允许复用。

`setOutputSurface()` 解决的是“一次 Surface 切换复用当前实例”；跨内容、跨 DRM session 或跨 profile 的长期共享要回到上面的格式条件判断，它当不了通用 codec 池。

### playlist transition 与 prewarming

Media3 1.11.0 提供实验性的 secondary `MediaCodecVideoRenderer` prewarming。secondary renderer 是与当前 renderer 并存的第二个视频渲染器；prewarming（预热）让它在转场前初始化 codec 并提前处理相邻 media item。该开关默认关闭，启用后会增加 decoder、buffer、内存和功耗占用。

启用前要确认：

- 目标设备能否同时创建两组所需 decoder；
- secure codec 的实例数量限制；
- 多 item 的 MIME、profile、resolution 与 DRM 组合；
- transition 失败后的清理与回退；
- 前台功耗和热稳定性。

常规场景先依赖 codec reuse 与准备下一段媒体；transition 尾部延迟仍达不到产品要求时，再评估 prewarming。1.11.0 新增的实验 API `ExoPlayer.Builder.enablePerStreamMediaProgression(true)` 允许音视频流分别向后推进，可减少部分短内容或列表转场等待；它不创建 secondary renderer，与 prewarming 要分开做 A/B 实验。secondary renderer prewarming 在 1.11.0 里的缺陷，要结合 1.11.1 的修复记录复测；转场停播先对照修复清单，再谈设备 decoder 容量问题。


## 八、Codec2/CCodec 与 OMX/ACodec

Java 层的 MediaCodec 背后有两条 native 实现路径；读 vendor codec 的 trace 前，我们先确认设备走的是哪条。

### Android 17 仍保留两条实现

Stagefright 根据 codec 名称和 owner 字段（组件归属类型）创建 native codec：

- owner 为 `default` 时创建 ACodec，以 `codec2` 开头时创建 CCodec；这个判断优先于名称；
- 没有已识别的 owner 时，名称以 `c2.` 开头创建 CCodec；
- 没有已识别的 owner 时，名称以 `omx.` 开头创建 ACodec。

所以公开源码里 CCodec/Codec2 与 ACodec/OMX 两条路径并存，设备实际走哪条，要按 codec owner/名称与日志确认。手头材料只有 ACodec 的 port 配置时，我们看到的只是两条路径之一，离完整的视频 decoder 路径还差另一半。


### CCodec 的输出 Surface 路径

`CCodecBufferChannel::renderOutputBuffer()` 从 `MediaCodecBuffer` 取得 `C2Buffer`，读取 rotation、dataspace、HDR metadata 等信息，构造 `QueueBufferInput`，再调用 component 的 `queueToOutputSurface()`。

这条路径还请求 frame timestamp 回传。输出 Surface 直连显示时，CCodec 可以跟踪 released frame；输出是效果管线的中间 Surface 时，frame-rendered callback 可能在 buffer queue 到该中间面时就触发。此时的 callback 离 panel present 还隔着显示链路的最后几段。


### 命中 OMX 时的 ACodec 分析

ACodec 使用 OMX port、buffer ownership 与 native window 协调输出。排查 OMX codec 时可以看：

- input/output port definition；
- port settings changed；
- `OMX_FillThisBuffer` 与 output ownership；
- native window buffer 数量；
- flush、disable/enable port 和状态转换。

命中 `c2.vendor.*` 时，应改看 C2Work、CCodecBufferChannel、component store 和 graphic block。两条路径的 Java `MediaCodec` API 相同，native trace 读法不同。

### Block Model 与默认 Media3 路径

Android 17 的 `MediaCodec` 支持 `BUFFER_MODE_BLOCK`、`QueueRequest` 与 block model flag；这是 framework Java API 自身的能力。Media3 1.11.0 的普通 `MediaCodecVideoRenderer` 默认 adapter 并未把视频输入改成这条通用 block model API。[来源: DeepResearch/2026-07-17-android17-media3-video-rendering-pipeline-sourcecode.md §1.2；已验证: Media3 1.11.0 `AsynchronousMediaCodecAdapter.java`]

异步 adapter 仍通过 `getInputBuffer(index)`、`queueInputBuffer()` 或 `queueSecureInputBuffer()` 工作。看到 AOSP 存在 block model 分支，还要核对 Media3 的 adapter 配置，才能谈“Block Model 零拷贝”。[来源: DeepResearch/2026-07-17-android17-media3-video-rendering-pipeline-sourcecode.md §1.2；已验证: Media3 1.11.0 `AsynchronousMediaCodecAdapter.java`]

## 九、视频效果管线

### 启用效果后多了一次应用侧处理

Media3 1.11.0 的 `ExoPlayer.setVideoEffects()` 标有 `@UnstableApi`。首次调用要在 `prepare()` 之前，之后可以在播放中更换效果。接入前先检查三项条件：

- 运行时要有与其他 Media3 模块同版本的 `media3-effect`。缺少所需依赖时，`setVideoEffects()` 会抛出 `IllegalStateException`。
- 只支持默认的 `MediaCodecVideoRenderer`，不支持自定义或扩展视频 renderer、修改帧时间戳的效果，也不支持 DRM 保护的内容。
- 用 `setVideoSurface()` 直接传入 Surface 时，设置效果后还要给视频 renderer 发送 `MSG_SET_VIDEO_OUTPUT_RESOLUTION`，告知输出尺寸。`SurfaceView`、`TextureView` 和 `SurfaceHolder` 路径会自动处理。

Media3 通过 `PlaybackVideoGraphWrapper`、`VideoSink` 与 `VideoFrameProcessor` 建立处理图。典型路径为：

`decoder → input Surface → VideoGraph / GL processing → display Surface → SurfaceFlinger`

与直接播放相比，它增加：

- decoder 输出到中间 Surface 的 queue/acquire；
- effect processor 的纹理导入；
- 一个或多个 shader pass；
- effect 输出 Surface 的 queue；
- 输入与输出两侧的 fence 等待；
- 额外 graphic buffer 与 GPU 带宽。

效果是否改变分辨率、颜色空间、HDR 信息和输出节奏，要按 effect 实现与目标 Surface 验证。

<!-- gracker-diagram: a248-22-effects-two-surfaces -->
![效果链路必须画出输入与输出两个Surface](../../assets/diagrams/ch22/a248-22-effects-two-surfaces.png)

图：增加处理图会改变buffer、带宽、颜色与节奏，必须逐段量成本。

### 晚帧在效果之前处理

`PlaybackVideoGraphWrapper` 内部的 `InputVideoSink.handleInputFrame()` 处理的是解码后、送入效果管线前的帧。1.11.0 默认在预测值有效且 `predictedEarlyUs < -15_000` 时丢帧，这个分支最多连续丢两帧。15 ms 可以配置，和解码前的输入丢帧、普通 renderer 输出晚 30 ms 的判断分属不同阶段。

这里容易读错计数器：效果管线调用的是 `VideoFrameHandler.skip()`，但 `MediaCodecVideoRenderer` 对这个方法的实现调用了 `dropOutputBuffer()`。这次丢帧记在 dropped 里，不能只看方法名就归到 skipped。

1.11.0 还修复了效果管线在 flush 时未清除 redraw 标记（待重绘状态），可能导致 seek 后播放器停住的问题。升级后仍出现同类现象时，用 input/output Surface 与 GPU 时间线确认是否是新的等待点；旧缺陷清单只能排除已知问题。

效果很重时，帧可能在以下任一点迟到：

1. decoder output 晚；
2. input Surface acquire fence 晚；
3. shader pass 超过预算；
4. output Surface queue 晚；
5. SurfaceFlinger/HWC 没赶上目标 present。

我们只看 renderer dropped counter 还不够，定位 shader 或输出 Surface 的等待，要沿上面这几个迟到点查。

### ANGLE 命中的确认

Media3 的效果组件常以 OpenGL ES 为接口。设备可能使用 vendor GLES driver，也可能通过 ANGLE 落到 Vulkan。是否命中 ANGLE，应从同一播放器进程的 `GL_RENDERER` 与已加载动态库确认。

命中 ANGLE 后，滤镜冷启动可以包含：

- GLSL 到 SPIR-V 的翻译；
- Vulkan 图形管线创建与缓存未命中；
- EGL native fence 导入 Vulkan semaphore；
- ANGLE GPU thread 上的 submit 与 wait。

未命中 ANGLE 时，TranslatorSPIRV、Vulkan semaphore、ANGLE shader 缓存这些 ANGLE 侧原因可以先从列表里划掉。驱动切换也要以进程冷启动为实验单位，已有 EGL 环境不会在播放中热切换后端。

### 效果预热要测总成本

预热常用 shader 可以降低第一次启用滤镜的峰值，但会把编译、图形管线创建、buffer 分配和 GPU 活动移到更早时刻。评估项应同时包含：


- 页面首次可交互时间；
- 播放首帧；
- 第一次开启效果的延迟；
- GPU memory 与 graphic buffer 峰值；
- 后台预热的功耗和温升；
- 缓存在进程重启、驱动更新后的命中率。

## 十、HDR、DRM 与 protected content

### HDR 是一组连续约束

我们先把 HDR 播放涉及的环节排一遍，至少有：

- 容器与 bitstream 的 color metadata；
- decoder 对 MIME、profile、bit depth 的支持；
- output graphic buffer 的 dataspace 与 HDR metadata；
- Surface 类型和 protected usage；
- SurfaceFlinger 的色彩管理；
- HWC、显示器与当前 display mode；
- UI 与视频混合时的 client/device composition 选择。

Media3 1.11.0 的 `MediaCodecInfo.isHdr10PlusOutOfBandMetadataSupported()` 检查 API 29 及以上、VP9 和 `VP9Profile2HDR10Plus`。满足条件时，renderer 可以通过 `PARAMETER_KEY_HDR10_PLUS_INFO` 传递 HDR10+ out-of-band metadata（带外元数据）。这个判断只针对带外传递；当前帧能否拿到 HWC overlay、外接显示链路能否保持动态元数据，要再看合成与显示侧。

### secure decoder 与 secure Surface 要成组验证

DRM 内容可能要求 secure decoder、protected graphic buffer、secure Surface 与受保护的 HWC 路径。普通应用通过 GPU 读取 protected 视频纹理会受限。使用 Media3 1.11.0 播放 DRM 内容时，先排除 `ExoPlayer.setVideoEffects()` 路径，再核对输出条件：

- 需要 secure output 时优先用 `SurfaceView`，不要假定 `TextureView` 能提供同样的保护；
- secure HDR + tunnel；
- secure playback + screenshot、casting 或外接显示。

遇到黑屏时要记录 DRM security level、codec 名、`secure` 后缀、Surface secure 状态、HDCP 与显示路由；decoder 初始化成功只是起点，这些字段补齐了，依据链才算完整。

### SurfaceView 与 HDR overlay

SurfaceView 让视频保持独立 layer，合成方式仍取决于整屏图层。圆角、alpha、旋转、颜色转换、其他 protected layer、plane 资源与显示带宽都可能影响结果。查 trace 时也别要求每帧都出现一次独立的 `validate`：Android 17 的 `HWComposer` 在没有 CLIENT 合成且满足提交时序条件时，可以经 `presentOrValidate()` 直接完成提交。


## 十一、tunneled playback

### tunnel 是另一种帧交付模型

普通直接输出时，renderer 对要显示的帧调用 `releaseOutputBuffer(index, releaseTimeNs)`。Media3 的音视频隧道播放（tunneled playback，简称 tunnel）把视频 decoder 与 AudioTrack 的硬件同步交给 codec/HAL，并通过 sideband handle（旁带句柄）连接视频 layer；这条旁带路径上，应用无需逐帧提交普通图像 buffer。

典型条件包括：

- `DefaultTrackSelector` 恰好找到一个音频 renderer 和一个视频 renderer，各自有选中轨道且支持这些轨道的 tunneling；
- 有效的 audio session id；
- codec 支持所选 MIME、secure、HDR、resolution 与 frame rate 组合；
- 输出 Surface 和设备 HWC 支持该路径。

Media3 的 `setTunnelingEnabled(true)` 只是 track selection 偏好。条件不满足时仍可能选择普通 renderer。

这段代码用于请求 tunnel，并保留不满足能力时的普通播放选择。

```kotlin
val trackSelector = DefaultTrackSelector(context).apply {
    parameters = buildUponParameters()
        .setTunnelingEnabled(true)
        .build()
}

val player = ExoPlayer.Builder(context)
    .setTrackSelector(trackSelector)
    .build()
```

上线前应按 codec、DRM、HDR、音频 route、倍速和显示设备建立允许列表。Media3 1.11.0 修复了一项 audio session id 竞态：应用调用 `setAudioSessionId()` 后，以应用设置的 ID 为准，初始自动生成的 ID 不再覆盖它。使用更早版本时要核对实际 ID 与对应发布说明。

### sideband 仍由 SurfaceFlinger 管理

tunnel 仍要经过 SurfaceFlinger。Surface 的 sideband stream（旁带流）仍对应一个 layer，SurfaceFlinger 管理其几何、层级和合成；HWC 按硬件 A/V sync（音视频硬件同步）获取视频内容。

<!-- gracker-diagram: a248-25-tunnel-sideband-topology -->
![tunnel经sideband连接系统图层](../../assets/diagrams/ch22/a248-25-tunnel-sideband-topology.png)

图：tunnel不依赖应用逐帧普通图像queue作为主证据，但仍受SF图层管理。

因此，Perfetto 中缺少普通逐帧 BufferQueue transaction，在 tunnel 下可能是正常表现。黑屏调查要改看：

- audio session 与 AudioTrack 状态；
- `feature-tunneled-playback` 配置；
- `audio-hw-sync`；
- sideband handle 是否绑定；
- tunnel peek 与 first-tunnel-frame-ready；
- vendor codec/HWC 日志。

### tunnel callback 的语义

`OnFirstTunnelFrameReadyListener`（API 31 起）只报告第一帧已解码、可以渲染。以 `KEY_AUDIO_SESSION_ID` 配置的 tunnel 为例，`AudioTrack` 暂停时，首帧是否显示还取决于 `PARAMETER_KEY_TUNNEL_PEEK`（API 31 起）。在 `start()` 或 `flush()` 后、送入首个 buffer 前关闭 peek，首帧就绪后仍会保留旧画面或黑屏，直到重新开启 peek 或音频开始播放。

`OnFrameRenderedListener`（API 23 起）报告的是帧已渲染到输出 Surface。通知可能延迟或成批到达，要看回调参数 `nanoTime`，别拿回调到达时间当作渲染时间。API 34 之前，已渲染的帧也可能没有回调；从 API 34 起，只有派发时 codec 仍处于 Executing 状态，才保证每个已渲染帧都有回调。

Media3 1.11.0 的 `maybeSetupTunnelingForFirstFrame()` 给 codec 注册自己的 frame-rendered listener，在 API 33 及以上还会显式把 peek 设为 `1`。排查暂停或 seek 后的首帧时，先确认设备版本、注册的是哪种 listener，再对照 `AudioTrack` 状态与显示侧记录。

产品首帧指标应把“播放器首帧事件”与“用户可见首帧”命名为两个指标，避免把 callback 时间当作显示完成。

更完整的 tunnel、Codec2 与 ABR 内容见 [多媒体播放管线：Codec2、Tunneled Playback 与 Media3 ABR](../../part2-performance/ch13-rendering-pipelines/11-video-overlay-media3-codec-pipeline.md)。

## 十二、帧率匹配与倍速

### Media3 会向 Surface 声明播放帧率

API 30 及以上，播放器使用格式中的帧率或根据帧间隔估算帧率。Surface 有效且帧率策略未关闭时，`VideoFrameReleaseHelper` 才会调用 `Surface.setFrameRate()`。已开始渲染且媒体帧率已知时，声明值为媒体帧率乘以当前倍速；否则用 `0` 表示没有帧率偏好。

Media3 1.11.0 的默认 `videoChangeFrameRateStrategy` 是 `VIDEO_CHANGE_FRAME_RATE_STRATEGY_ONLY_IF_SEAMLESS`。传入非零帧率时使用 `FRAME_RATE_COMPATIBILITY_FIXED_SOURCE`。停止渲染或更换 Surface 时，如果旧 Surface 仍有效、帧率策略未关闭且之前声明过非零帧率，helper 会把旧声明清零。

TextureView 路径上，这个声明作用在输入 Surface 时，独立的 SF 视频 layer 并不会因此自动出现；实际的显示投票，我们还要核查宿主窗口/TextureView 向系统传播的路径。倍速变化、估计器收敛和 Surface 变更之后，都要确认旧声明已清除或更新。

这只是给系统的 mode selection 提示。系统还会综合：

- 用户刷新率设置；
- 其他可见窗口与 layer 的 vote；
- mode 切换是否允许黑屏；
- 电源、热与亮度约束；
- 触控和动画的高刷新率需求；
- 外接显示支持的模式。

### 出帧节奏与刷新率的配合

24 fps 视频可以在 48、72、96 或 120 Hz 上以整数次数重复显示，也可能在 60 Hz 上采用不均匀的重复节奏。SurfaceView 的独立 layer 允许视频 buffer 低频更新，宿主控制条继续以更高刷新率绘制。

TextureView 的视频内容进入宿主应用窗口后，视频更新要赶上宿主帧。即使媒体帧率声明正确，宿主 RenderThread 迟到也会影响可见出帧节奏。


### 倍速同时改变多个预算

同一段视频从 1 倍速调到 2 倍速，单位时间内要处理的媒体帧数翻倍。在线播放同一码率的内容时，缓冲也消耗得更快。别据此推断 codec 一定收到了新的 `KEY_OPERATING_RATE`。

普通播放时，`MediaCodecVideoRenderer` 取候选流中已知的最高帧率乘以目标倍速。各路帧率都未知时，1.11.0 可以在 codec 初始化后改用帧间隔估计值；仍无法估计就不指定 operating rate。初次配置时，计算值不超过 `assumedMinimumCodecOperatingRate` 也会省略这个 key。排查时同时观察：

- `KEY_OPERATING_RATE` 与 codec 能力；
- AudioTrack 或音频处理路径；
- renderer processing offset；
- Surface frame-rate vote；
- decoder output 与 HWC present；
- thermal throttling。

decoder 在目标倍速下处理不足时，显示刷新率提高也补不上这块短板。

刷新率选择的系统细节见 [Android 17 DisplayMode 与刷新率选择](../../part1-fundamentals/ch02-rendering/02-framerate-refresh-display-mode.md)。

## 十三、首帧、seek 与转场

### 首帧至少拆成五个阶段

| 阶段 | 建议时间点 |
| --- | --- |
| 数据可用 | manifest/segment 请求完成、首个 sample 入队 |
| decoder ready | create/configure/start 完成 |
| output ready | 第一个目标 PTS 的 output buffer 可处理 |
| renderer release | 普通直接输出时，renderer 调用 `releaseOutputBuffer(index, releaseTimeNs)` |
| display present | 用 layer latch 关联目标帧，再查 HWC present 和 present fence；用户可见时间另需设备显示侧证据 |

Media3 的 `onRenderedFirstFrame()` 在普通直接输出下，是 renderer 释放首帧后上报；tunnel、effects 等路径由各自的事件推进。1.11.0 源码中的 event dispatcher 仍留有 TODO：回调时间用的是派发时的 `elapsedRealtime()`，对应的是派发时刻，display present time 要另取显示侧。

重新设置同一个非空输出时，`setOutput()` 还能重新通知已经报告过的 first-frame 事件。事件次数和新的物理首帧次数是两个量，指标要按会话、导航/内容、Surface 身份和状态去重。


### joining 的 5 秒窗口

`DefaultRenderersFactory.DEFAULT_ALLOWED_VIDEO_JOINING_TIME_MS` 为 5000 ms。joining 指新视频流接入正在进行的播放；在这段时间里，renderer 可以短暂报告 ready，避免新视频尚未出帧时播放器进入中间 buffering 状态。

这个窗口服务于状态连续性；首帧 SLA 另用独立计时与报警，5 秒内画面是否可见以显示侧为准。

### seek 后要识别 decode-only 与追帧

我们 seek 时，目标常落在关键帧之后。decoder 需要从前一个同步帧开始解码，目标前的 output 被标记为 decode-only 或 skip。若播放位置已经落后很多，renderer 还可能丢到后续关键帧并 flush codec。

seek 性能需要记录：

- 请求目标时间；
- 实际选中的同步 sample；
- flush 或 reinitialize；
- queued input 数；
- skipped input/output 数；
- dropped-to-keyframe 次数；
- seek 后 renderer first frame；
- seek 后 display present。

只统计 `seekTo()` 到 player ready，看不到用户盯着旧画面的时长；这段时长要用列表最后两项补齐：seek 后 renderer first frame 与 seek 后 display present。


### 黑屏与旧帧的策略取舍

`PlayerView` 的 shutter、`keep_content_on_player_reset`、旧 Surface 的 last buffer 和新 Surface 首帧共同决定转场画面。保留旧帧可以减少黑屏，也可能在内容已经切换后显示过期画面。

产品应明确：


- 内容切换时允许保留旧帧多久；
- DRM/用户切换时是否必须立即遮挡；
- 新 Surface 未出帧时显示 poster、黑色还是旧画面；
- first-frame callback 到来后何时移除遮罩。

## 十四、播放器侧观测

### AnalyticsListener 能采到什么

这段监听代码用于采集 renderer 级事件，并保留 processing offset（帧相对目标时刻的处理偏移）的微秒总和与帧数，供加权聚合；`videoLog` 是业务接口。

```kotlin
player.addAnalyticsListener(object : AnalyticsListener {
    override fun onVideoDecoderInitialized(
        eventTime: AnalyticsListener.EventTime,
        decoderName: String,
        initializedTimestampMs: Long,
        initializationDurationMs: Long
    ) {
        videoLog.decoderInitialized(
            decoderName,
            initializedTimestampMs,
            initializationDurationMs
        )
    }

    override fun onVideoInputFormatChanged(
        eventTime: AnalyticsListener.EventTime,
        format: Format,
        decoderReuseEvaluation: DecoderReuseEvaluation?
    ) {
        videoLog.formatChanged(format, decoderReuseEvaluation)
    }

    override fun onDroppedVideoFrames(
        eventTime: AnalyticsListener.EventTime,
        droppedFrames: Int,
        elapsedMs: Long
    ) {
        videoLog.rendererDropped(droppedFrames, elapsedMs)
    }

    override fun onVideoFrameProcessingOffset(
        eventTime: AnalyticsListener.EventTime,
        totalProcessingOffsetUs: Long,
        frameCount: Int
    ) {
        if (frameCount > 0) {
            videoLog.processingOffsetBatch(totalProcessingOffsetUs, frameCount)
        }
    }

    override fun onRenderedFirstFrame(
        eventTime: AnalyticsListener.EventTime,
        output: Any,
        renderTimeMs: Long
    ) {
        videoLog.rendererFirstFrame(renderTimeMs, output.javaClass.name)
    }

    override fun onVideoCodecError(
        eventTime: AnalyticsListener.EventTime,
        videoCodecError: Exception
    ) {
        videoLog.codecError(videoCodecError)
    }
})
```

这些回调应带同一个 playback session id，并与 `SystemClock.elapsedRealtimeNanos()` 或 Perfetto 可对齐的单调时间配对。日志里的 `onRenderedFirstFrame` 命名为 renderer first frame；display first frame 这个名字留给显示侧指标。

PTS 是媒体时间（微秒），计划释放时间用 `nanoTime()`（纳秒），`renderTimeMs` 用 `elapsedRealtime()`（毫秒）。后两种时钟对深度休眠的计时方式不同。和 Perfetto 对齐时要记录时基映射或同步点，只换算单位就相减会算错。

`onVideoFrameProcessingOffset()` 报告的是一批样本的偏移总和与样本数。正值表示提前，负值表示迟到。1.11.0 普通直接输出路径在 skip 和 drop 时也会累计偏移，`frameCount` 不能当作上屏帧数。跨批平均值用各批 `totalProcessingOffsetUs` 之和除以各批 `frameCount` 之和。

仅凭这两个汇总值算不出逐帧 P95。需要单帧样本时，可以在调试版里给 `MediaCodecVideoRenderer` 的 `protected` 方法 `updateVideoFrameProcessingOffsetCounters()` 加埋点，在累加前记录偏移。若关注迟到最严重的帧，要看有符号偏移的低分位，或先把迟到量转为正值再算高分位。采集要控制开销和缓存大小，监听对象的生命周期结束时移除 listener。


### DecoderCounters 怎么读

`DecoderCounters` 中常用字段包括：

- `decoderInitCount` / `decoderReleaseCount`：是否频繁重建；
- `queuedInputBufferCount`：输入推进量；
- `skippedInputBufferCount` / `skippedOutputBufferCount`：有意跳过；
- `renderedOutputBufferCount`：renderer 已释放为显示；
- `droppedBufferCount`：renderer 因迟到丢弃；
- `droppedInputBufferCount`：进入 decoder 前的晚帧；
- `maxConsecutiveDroppedBufferCount`：中间没有渲染输出时连续丢弃的最大 buffer 数，不能直接换算成卡顿时长；
- `droppedToKeyframeCount`：严重追帧次数；
- `totalVideoFrameProcessingOffsetUs` / `videoFrameProcessingOffsetCount`：处理偏移总和与样本数。

这些 counter 是给调试用的。更新线程写完、读取线程读之前，都按契约调用 `ensureUpdated()`，它的同步屏障负责可见性；不过各字段是各自更新的，我们读到的并不是一次统一的事务快照。线上指标更适合通过 AnalyticsListener 聚合，避免任意线程持续轮询可变对象。`droppedBufferCount` 已包含 `droppedInputBufferCount`，总掉帧直接读前者。


### 每个 session 至少记录什么

- app version、Media3 version、Android build fingerprint；
- 内容 ID、container、MIME、codec string、profile/level；
- 分辨率、bitrate、frame rate、HDR format、DRM；
- codec name、CCodec/ACodec、secure、tunnel；
- SurfaceView/TextureView/effects、Surface identity；
- display mode、requested frame rate、播放倍速；
- decoder init/release、format reuse evaluation；
- renderer first frame、业务可见首帧；
- dropped/skipped/processing offset；
- rebuffer、seek、track switch、route switch；
- 设备温度、CPU/GPU 频率与电源模式。

缺少这些字段时，多设备聚合很容易把网络、codec、Surface 生命周期和显示问题混在同一分布里。

## 十五、Perfetto 取证

### 采集目标

我们做一次可复现采样时，trace 建议覆盖：

- `sched`、CPU frequency、idle；
- app 主线程、playback thread、codec callback/queueing thread；
- atrace 的 `video` 类别：Android 17 的 `MediaCodec` 和 `CCodecBufferChannel` 都使用 `ATRACE_TAG_VIDEO`，可搜索 `MediaCodec::queueInputBuffer#native` 或 `CCodecBufferChannel::renderOutputBuffer`；
- BufferQueue、gfx、view；
- SurfaceFlinger、FrameTimeline；
- HWC 与 display 相关 vendor track；
- GPU frequency、memory 与 fence wait；
- AudioTrack/AAudio 或 tunnel 所需音频 track。

播放器自己的事件应写入 trace marker，至少标出 prepare、first input、codec initialized、output available、release、first-frame callback、seek 和 Surface callback。

### 普通 SurfaceView 的追帧顺序

我们按同一媒体 PTS 串起整条链路查：

PTS、codec output index、Surface frame number 与 SF frame token 是四套 ID，实际关联要靠应用标记、元数据或平台可用的映射，时间接近只算线索。fence signal 与 latch 可能因为 latch-unsignaled 策略而重叠，下面列的是取证项目，串行时序以设备实际表现为准。

1. input sample 何时进入 decoder；
2. output 何时可处理；
3. renderer 选择 drop、skip 或 release；
4. `releaseOutputBuffer` 何时执行；
5. 对应 Surface queue 是否出现；
6. acquire fence 何时 signal；
7. SurfaceFlinger 是否 latch 新 buffer；
8. 当前 display frame 采用哪种 composition；
9. present fence 何时 signal。

若 renderer 已按时 release，而 acquire fence 晚，原因偏向 decoder 输出完成或 buffer 同步。若 fence 已就绪而 SF 没 latch，要查 expected present、layer transaction 与 consumer 节奏。若 SF/HWC 已提交仍出现可见异常，再查 display、面板与采集证据。

### TextureView 要增加宿主阶段

还需检查：

1. `SurfaceTexture` frame available；
2. TextureView 是否触发宿主 frame；
3. RenderThread 何时 acquire 与采样；
4. App Window buffer 何时 queue；
5. 宿主 layer 是否赶上 SurfaceFlinger latch。

视频 input queue 很顺畅，宿主主线程或 RenderThread 迟到时，用户仍会看到卡顿。

### effects 要画两套 Surface

给 decoder 的输出 / VideoGraph 的输入 Surface，以及 VideoGraph 的输出 / 显示 Surface 分别命名。trace 中分开计算：

- decoder release → effect input acquire；
- effect GPU start/end；
- effect output queue；
- output acquire fence；
- SF latch → present。

要把 ANGLE 纳入 GPU backend 分析，前提是同进程的 GL_RENDERER / 后端库指纹证明命中。

### tunnel 要换证据

tunnel 不依赖普通逐帧 `queueBuffer()` 作为主要依据。采样重点转向：

- codec input PTS；
- AudioTrack timestamp 与 HW sync；
- sideband layer 状态；
- first-tunnel-frame-ready / frame-rendered；
- HWC/vendor tunnel track；
- seek、pause、peek、route change。

缺少 vendor trace 时，先从 codec 配置和 sideband layer 确认 tunnel 是否生效。单凭配置成功的记录，无法推算逐帧显示时间。


## 十六、常见症状的排查路线

### 首帧慢

依次检查：

1. 首个可解码 sample 是否晚到；
2. codec create/configure/start 哪段耗时；
3. secure session 是否等待；
4. 首个 output 是否晚；
5. renderer 是否等待 start、Surface 或 release time；
6. Surface 是否在中途销毁/重建；
7. acquire fence 与 SF latch 是否晚；
8. effects 是否发生 shader cold compile；
9. tunnel 是否停在 first-frame-ready 或 peek。

首帧问题仅凭 player `STATE_READY` 分类会漏掉瓶颈段。

### 声音继续、画面停住

我们先判断画面停住时 renderer 是否持续 release：


- renderer 不再拿到 output：查 decoder、input starvation、resource error；
- renderer 持续 drop：查播放位置、解码吞吐、倍速和追帧；
- renderer 持续 release，Surface queue 不动：查 output Surface 与 codec 连接；
- queue 正常，fence 晚：查 codec/GPU 同步；
- SF 持续复用旧 buffer：查 readiness、latch、HWC；
- tunnel 模式：查 audio HW sync、sideband 与 vendor 路径。

### seek 后黑屏

核对：

- seek 前后 Surface identity；
- codec flush 或 reinitialize；
- 目标前 decode-only frame 数；
- output Surface 是否仍 valid；
- renderer first-frame 状态；
- shutter 是否移除过早；
- secure/tunnel 状态是否重新配置。

频繁 seek 时，别把 `codec.start()` 当成旧 callback 已清完的标记。1.11.0 的 `AsynchronousMediaCodecAdapter.flush()` 先清输入排队器，再调用 `codec.flush()`，向 callback thread 投递清理任务，随后调用 `codec.start()`。清理任务异步执行；`pendingFlushCount` 仍大于 0 时，正常的输入和输出 dequeue 都会返回 `INFO_TRY_AGAIN_LATER`。查 trace 时把重启和最后一次 `onFlushCompleted()` 分开标记。

### 只有滤镜开启时掉帧

固定同一 decoder 与 Surface，对比：

- effects off；
- 单个轻量 shader；
- 完整效果组；
- vendor GLES；
- ANGLE（目标设备允许时）。

记录 GPU time、input/output Surface fence、分辨率、颜色格式和效果输入 drop。若 shader 时间正常而 input acquire 很晚，问题可能仍在 decoder；若 output queue 后才迟到，应转向宿主 Surface 或显示链路。

### HDR 或 DRM 设备分化

按组合建表，机型只是其中一个维度：

- codec + secure；
- HDR format + bit depth；
- Surface type；
- effects/tunnel；
- display route；
- composition type；
- Widevine/HDCP 状态。

相同机型在内屏、HDMI、投屏和不同 DRM session 下可能走不同路径。


### 列表滑动时黑帧

检查 View 是否 attached、Surface 是否保留、player 是否被复用到错误 cell，以及旧 codec 是否仍连接旧 generation。使用 `switchTargetView()` 或明确的 detach/attach 协议，避免多个 cell 同时争用同一个 player output。

## 十七、优化优先级

### 低风险项

- 使用稳定的 Media3 版本并记录准确版本；
- 普通长视频保留 PlayerView 默认 SurfaceView；
- 使用生命周期感知的 Surface API；
- 日志区分 dropped、skipped、Surface drop 与 display miss；
- 对 codec、DRM、HDR、Surface、display mode 分桶；
- 把 renderer 事件写进 Perfetto 单调时间轴；
- 在目标设备上证明 HWC composition，不根据控件名称猜测。

### 需要设备覆盖验证的项

- 强制同步或异步 codec adapter；
- decoder fallback；
- `setOutputSurface()` 跨 View/Surface 切换；
- tunnel allowlist；
- effects、ANGLE 与 shader 预热；
- experimental renderer prewarming；
- 自定义 late-frame threshold；
- HDR 的安全输出路径，以及非 DRM 内容启用 effects 后的 HDR 表现；
- 非无缝 display mode 切换。

### 不应作为通用建议的项

- 给 `PlayerView` 设置 native `swapInterval(0)`；
- 假设 SurfaceView 固定三缓冲；
- 假设 BufferQueue 初始 slot 数就是运行时 decoder 队列深度；
- 用 ACodec/OMX 解释所有 Android 17 codec；
- 宣称 Media3 默认使用 `BUFFER_MODE_BLOCK`；
- 把 `onRenderedFirstFrame()` 当作面板显示完成；
- 把 SurfaceView 等同于 HWC overlay；
- 为避免掉帧而无条件把 `KEY_ALLOW_FRAME_DROP` 设为 `0`；
- 在不同 DRM、profile 或 resolution 之间无条件池化 decoder。

## 十八、核查清单

### 版本与输入

- [ ] 记录 Media3 与 Android build；
- [ ] 记录 codec name、MIME、profile/level；
- [ ] 记录 resolution、frame rate、HDR、DRM、tunnel；
- [ ] 记录播放倍速、display mode 与 route。

### Surface

- [ ] 确认 SurfaceView、TextureView 或 effects；
- [ ] 确认 Surface 所有者与生命周期回调；
- [ ] 确认 Surface identity、validity 与 generation 切换；
- [ ] Compose 场景确认 attachment 与 Surface 状态。

### renderer

- [ ] 区分 sync/async adapter；
- [ ] 记录 decoder init/release 与 reuse evaluation；
- [ ] 分开 dropped、skipped、dropped-to-keyframe；
- [ ] 记录 processing offset 与 first-frame event。

### 系统显示

- [ ] 对齐 output PTS、release timestamp 与 Surface queue；
- [ ] 检查 acquire/release/present fence；
- [ ] 检查 SF latch 与 HWC composition；
- [ ] 将 renderer first frame 与 display evidence 分开。

### 特殊路径

- [ ] effects 记录 input/output 两套 Surface；
- [ ] ANGLE 由运行时 renderer 指纹确认；
- [ ] tunnel 记录 audio session、HW sync 与 sideband；
- [ ] protected content 记录 secure Surface 与 display route。

## 全文小结

Media3 1.11.0 在 API 31+ 默认采用异步 codec adapter，并由 `MediaCodecVideoRenderer` 根据媒体时钟和 VSync 安排输出。排查线程唤醒时看播放器的动态调度，排查 buffer 回调时看 adapter。至于图形队列能否替换旧帧，还得看 BufferQueue 的配置和 producer 的行为。

普通帧从 `releaseOutputBuffer(index, releaseTimeNs)` 到可见画面，还要经过 Surface queue、fence、SurfaceFlinger、HWC 与 display present。renderer first-frame 和 dropped-frame 事件只覆盖播放器侧这一段；端到端结论需要平台 trace 与显示侧的依据。

SurfaceView 给视频独立 layer 与 HWC 评估机会，TextureView 把视频采样进宿主窗口，effects 又增加一套输入/输出 Surface 和 GPU 处理。HDR、DRM、tunnel、ANGLE 与 vendor codec 都会改变路径。稳定的优化来自版本固定、责任分层、同一时间轴取证和目标设备组合测试。

## 相关章节

- [SurfaceView 与 TextureView 渲染性能选型实战](14-surfaceview-textureview.md)
- [Compose ↔ View 互操作性能实战](06-compose-view-interop.md)
- [多媒体播放管线：Codec2、Tunneled Playback 与 Media3 ABR](../../part2-performance/ch13-rendering-pipelines/11-video-overlay-media3-codec-pipeline.md)
- [Android 17 DisplayMode 与刷新率选择](../../part1-fundamentals/ch02-rendering/02-framerate-refresh-display-mode.md)

## 源码与官方资料

### Media3 1.11.0

- [Media3 1.11.0 `DefaultMediaCodecAdapterFactory.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/mediacodec/DefaultMediaCodecAdapterFactory.java)：API 31+ 异步 adapter 与 API 36+ crypto async 默认选择。
- [Media3 1.11.0 `AsynchronousMediaCodecAdapter.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/mediacodec/AsynchronousMediaCodecAdapter.java)：callback、queueing、flush 与 Surface 切换。
- [Media3 1.11.0 `AsynchronousMediaCodecCallback.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/mediacodec/AsynchronousMediaCodecCallback.java)：异步清理、可用 buffer 通知与解密异常。
- [Media3 1.11.0 `MediaCodecRenderer.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/mediacodec/MediaCodecRenderer.java)：operating rate 的初始配置与更新。
- [Media3 1.11.0 `MediaCodecInfo.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/mediacodec/MediaCodecInfo.java)：复用、detached Surface 与 HDR10+ 带外元数据条件。
- [Media3 1.11.0 `AnalyticsListener.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/analytics/AnalyticsListener.java)：处理偏移的正负方向与批次统计。
- [Media3 1.11.0 `DefaultRenderersFactory.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/DefaultRenderersFactory.java)：joining、decoder input 丢帧门槛与实验性 renderer 预热。
- [Media3 1.11.0 `ExoPlayer.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/ExoPlayer.java)：`setVideoEffects()` 使用限制、动态调度与 per-stream media progression 配置。
- [Media3 1.11.0 `MediaCodecVideoRenderer.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/video/MediaCodecVideoRenderer.java)：codec 配置、frame drop、release、reuse、HDR 与 tunnel。
- [Media3 1.11.0 `VideoFrameReleaseControl.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/video/VideoFrameReleaseControl.java)：帧 release action、joining 统计与 early scheduling 门槛。
- [Media3 1.11.0 `VideoFrameReleaseHelper.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/video/VideoFrameReleaseHelper.java)：VSync 调整与 `Surface.setFrameRate()`。
- [Media3 1.11.0 `PlaybackVideoGraphWrapper.java`](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/video/PlaybackVideoGraphWrapper.java)：effects 输入、输出与晚帧控制。
- [Media3 1.11.0 `PlayerView.java`](https://github.com/androidx/media/blob/1.11.0/libraries/ui/src/main/java/androidx/media3/ui/PlayerView.java)：默认 SurfaceView、Surface 生命周期与 Compose 兼容方案。
- [Media3 1.11.0 `PlayerSurface.kt`](https://github.com/androidx/media/blob/1.11.0/libraries/ui_compose/src/main/java/androidx/media3/ui/compose/PlayerSurface.kt)：Compose Surface 的绑定、复用与 API 34 同步处理。
- [Media3 ExoPlayer Maven metadata](https://dl.google.com/dl/android/maven2/androidx/media3/media3-exoplayer/maven-metadata.xml)：稳定版本核对。

### 历史参考：Media3 1.10.1

- [Media3 1.10.1 `DefaultMediaCodecAdapterFactory.java`](https://github.com/androidx/media/blob/1.10.1/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/mediacodec/DefaultMediaCodecAdapterFactory.java)：API 31+ 异步 adapter 默认选择。
- [Media3 1.10.1 `AsynchronousMediaCodecAdapter.java`](https://github.com/androidx/media/blob/1.10.1/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/mediacodec/AsynchronousMediaCodecAdapter.java)：callback、queueing、flush 与 Surface 切换。
- [Media3 1.10.1 `MediaCodecVideoRenderer.java`](https://github.com/androidx/media/blob/1.10.1/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/video/MediaCodecVideoRenderer.java)：codec 配置、frame drop、release、reuse、HDR 与 tunnel。
- [Media3 1.10.1 `VideoFrameReleaseControl.java`](https://github.com/androidx/media/blob/1.10.1/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/video/VideoFrameReleaseControl.java)：帧 release action 与 50 ms early 门槛。
- [Media3 1.10.1 `VideoFrameReleaseHelper.java`](https://github.com/androidx/media/blob/1.10.1/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/video/VideoFrameReleaseHelper.java)：VSync 调整与 `Surface.setFrameRate()`。
- [Media3 1.10.1 `PlaybackVideoGraphWrapper.java`](https://github.com/androidx/media/blob/1.10.1/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/video/PlaybackVideoGraphWrapper.java)：effects 输入、输出与晚帧控制。
- [Media3 1.10.1 `PlayerView.java`](https://github.com/androidx/media/blob/1.10.1/libraries/ui/src/main/java/androidx/media3/ui/PlayerView.java)：默认 SurfaceView、Surface 生命周期与 Compose 兼容方案。
- [Media3 1.10.1 `PlayerSurface.kt`](https://github.com/androidx/media/blob/1.10.1/libraries/ui_compose/src/main/java/androidx/media3/ui/compose/PlayerSurface.kt)：Compose Surface 的绑定、复用与 API 34 同步处理。
- [Media3 release notes](https://developer.android.com/jetpack/androidx/releases/media3)
- [Media3 surface types](https://developer.android.com/media/media3/ui/surface)
- [Media3 `PlayerSurface` reference](https://developer.android.com/reference/kotlin/androidx/media3/ui/compose/PlayerSurface.composable)
- [Media3 customization](https://developer.android.com/media/media3/exoplayer/customization)
- [VideoRendererEventListener reference](https://developer.android.com/reference/androidx/media3/exoplayer/video/VideoRendererEventListener)

### Android 17 / API 37

- [MediaCodec API 参考](https://developer.android.com/reference/android/media/MediaCodec)：定时释放、动态换面与 tunnel 回调的可用版本。
- [Android 17 `SurfaceView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/SurfaceView.java)：alpha 的版本与合成顺序限制。
- [Android 17 `HWComposer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/DisplayHardware/HWComposer.cpp)：`presentOrValidate()` 与跳过独立校验的条件。
- [Android 17 `atrace.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/cmds/atrace/atrace.cpp)：`video` 类别与 `ATRACE_TAG_VIDEO` 的对应关系。
- [Android 17 `MediaCodec.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/media/java/android/media/MediaCodec.java)：Surface 输出、callback 与 timestamp release。
- [Android 17 `MediaCodec.cpp`](https://android.googlesource.com/platform/frameworks/av/+/android-17.0.0_r1/media/libstagefright/MediaCodec.cpp)：CCodec/ACodec 选择、Surface generation 与 frame-drop 配置。
- [Android 17 `CCodecBufferChannel.cpp`](https://android.googlesource.com/platform/frameworks/av/+/android-17.0.0_r1/media/codec2/sfplugin/CCodecBufferChannel.cpp)：C2 graphic buffer 到输出 Surface。
- [Android 17 `ACodec.cpp`](https://android.googlesource.com/platform/frameworks/av/+/android-17.0.0_r1/media/libstagefright/ACodec.cpp)：OMX 兼容路径。
- [Android 17 `BufferQueueConsumer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueConsumer.cpp)：expected present、drop 与 `PRESENT_LATER`。
- [Android 17 `BufferQueueProducer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp)：queue、droppable 与 asyncMode。
- [Android 17 `Surface.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/gui/Surface.cpp)：native producer 的 swap interval 与 asyncMode。
- [Android frame-rate guide](https://developer.android.com/media/optimize/performance/frame-rate)
- [Android multimedia tunneling](https://source.android.com/docs/devices/tv/multimedia-tunneling)
- [Latch-unsignaled的实现边界](https://source.android.com/docs/core/graphics/unsignaled-buffer-latch)
- [SystemClock时基](https://developer.android.com/reference/android/os/SystemClock)
- [Media3 DecoderCounters源代码](https://github.com/androidx/media/blob/1.11.0/libraries/exoplayer/src/main/java/androidx/media3/exoplayer/DecoderCounters.java)：跨线程可见性、offset与掉帧子集。

### Kernel `android17-6.18-2026-06_r6`

- [dma-buf](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)
- [sync_file](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)
- [dma-fence](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/dma-fence.h)
