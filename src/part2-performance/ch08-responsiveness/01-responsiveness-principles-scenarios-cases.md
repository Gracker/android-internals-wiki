---
title: 响应速度原理、场景与案例
chapter: '8.1'
section: '8.1'
status: finalized
last_body_apply_at: '2026-12-16T07:20:55+08:00'
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
tags:
  - responsiveness
  - ttid
  - ttfd
  - rail
  - input-latency
  - perceived-performance
  - page-switch
  - click-response
confidence: medium
sources:
- type: reference
  path: https://web.dev/articles/rail
- type: official
  path: https://source.android.com/docs/core/tests/debug/eval_perf
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/inputflinger/InputManager.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/inputflinger/reader/InputReader.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/inputflinger/dispatcher/InputDispatcher.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/input/InputTransport.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_view_InputEventReceiver.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/RenderThread.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs#android-input
- type: aosp
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/input.sql@android-17.0.0_r1
- type: official
  path: https://developer.android.com/topic/performance/vitals/render
- type: official
  path: https://developer.android.com/google/play/vitals/render
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
  verified_at: '2026-12-16'
- type: official
  path: https://developer.android.com/google/play/vitals/launch-time
  verified_at: '2026-12-16'
- type: blog
  path: https://juejin.cn/post/7679972109053296650
  verified_at: '2026-12-16'
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
  verified_at: '2026-12-16'
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/WaitResult.java
  verified_at: '2026-12-16'
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java
  verified_at: '2026-12-16'
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
  verified_at: '2026-12-16'
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/ContentProvider.java
  verified_at: '2026-12-16'
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/Instrumentation.java
  verified_at: '2026-12-16'
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
  verified_at: '2026-12-16'
- type: official
  path: https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs
- type: blog
  path: 技术文章/source/juejin-android/2026-11-13-76741036-主线程明明是空闲的，为什么仍然 ANR？.md
- type: blog
  path: 技术文章/source/juejin-android/2026-11-17-76741036-主线程明明是空闲的，为什么仍然 ANR？.md
- type: blog
  path: 技术文章/source/juejin-android/2026-11-28-76741036-主线程明明是空闲的，为什么仍然.md
- type: blog
  path: 技术文章/source/juejin-android/2026-12-08-76741036-主线程明明是空闲的，为什么仍然 ANR？3 个真实 Trace.md
  verified_at: '2026-12-08'
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java
  verified_at: '2026-12-08'
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/loadavg.c
  verified_at: '2026-12-08'
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst
  verified_at: '2026-12-08'
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/lang/Object.java
- type: aosp
  path: https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/monitor.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/thread.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/gc/heap.cc
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/scheduler/sched-stats.rst
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_os_MessageQueue.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/libutils/Looper.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Looper.java
- type: official
  path: https://developer.android.com/about/versions/16/qpr2/release-notes
- type: official
  path: https://developer.android.com/reference/android/view/MotionPredictor
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/input/MotionPredictor.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/MotionPredictor.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_view_MotionPredictor.cpp
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/about/versions/17/changes/messagequeue
- type: official
  path: https://developer.android.com/reference/android/view/View#registerCalledFromWrongThreadListener(android.view.View.CalledFromWrongThreadListener)
- type: official
  path: https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate
- type: official
  path: https://developer.android.com/reference/android/view/Display
- type: aosp
  path: frameworks/base/core/java/android/app/Activity.java
- type: aosp
  path: androidx/fragment/fragment/src/main/java/androidx/fragment/app/FragmentTransaction.java
- type: aosp
  path: frameworks/base/core/java/android/view/View.java
- type: official
  path: https://developer.android.com/topic/performance/vitals
- type: official
  path: https://developer.android.com/guide/fragments/transactions
- type: official
  path: https://developer.android.com/guide/fragments/animate
- type: official
  path: https://developer.android.com/reference/androidx/viewpager2/widget/ViewPager2
- type: official
  path: https://developer.android.com/training/app-links/create-deeplinks
- type: official
  path: https://developer.android.com/develop/ui/views/appwidgets/enhance
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/overview
- type: official
  path: https://android-developers.googleblog.com/2024/12/reddit-improved-app-startup-speed-using-baseline-profiles-r8.html
- type: official
  path: https://developer.android.com/topic/performance/appstartup/case-study-gmail-wear
- type: official
  path: https://developer.android.com/blog/posts/use-r8-to-shrink-optimize-and-fast-track-your-app?hl=en
- type: blog
  path: https://blog.duolingo.com/android-app-performance/
- type: reference
  path: https://web.dev/articles/inp
last_verified: '2026-12-16'
last_source_verified_at: '2026-12-16T10:42:19+08:00'
last_review_finalize_at: '2026-12-16T10:42:19+08:00'
last_deep_review_at: '2026-11-13T08:42:16+08:00'
last_verified_against: AOSP android-17.0.0_r1 (InputDispatcher, ViewRootImpl, View, Choreographer, Activity, ActivityMetricsLogger, ActivityStarter, ActivityThread, MessageQueue, AppWidgetServiceImpl, ART, Perfetto android.input); kernel android17-6.18-2026-06_r6; AndroidX 35d8f1dda494fcd09f52177d9dd54bc65f9929de; Android Developers, Google Play vitals, Perfetto FrameTimeline, web.dev, kotlinx.coroutines; Reddit, Gmail Wear OS, Disney+, Duolingo
verification_scope_note: 已按 Android 17 r1 核对输入分发、遍历与呈现、启动日志、ANR、配置变更和 Widget 边界。用 Perfetto 历史测试 trace 复跑两套输入 SQL；在 JVM 上测试 Flow 取消与 CPU 计数器格式，在 API 35 桩上编译 Widget 片段。未在 Android 设备上复测应用、显示时延或安装渠道的编译状态，案例数据不代表 Android 17 实测收益。
last_idle_audit_at: '2026-10-12T10:35:33+08:00'
related_chapters:
- '2.3'
- '3.1'
- '7.1'
- '8.2'
- '9.1'
- '16.3'
- '16.1'
- '8.3'
- '3.2'
- '7.2'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch08-responsiveness/01-responsiveness-principles.md
- src/part2-performance/ch08-responsiveness/04-other-scenarios.md
- src/part2-performance/ch08-responsiveness/05-case-studies.md
---

# 响应速度原理、场景与案例

按钮点下去，按压态马上就亮了，详情页却迟迟没出来。要查这次点击慢在哪里，先把两段时间分开：用户等了多久才看到按钮响应，又等了多久才看到目标内容？再沿着输入分发、应用主线程、渲染和显示合成往下查，看看时间花在计算、异步依赖、IPC、I/O 还是等 CPU。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

## 交互起止点、等待类型与感知阈值

### 响应速度要量哪一段

起点和终点要成对选。按下、抬手、点击回调开始是三个不同的时刻；到了终点，也要说清楚用户看到的是操作确认，还是业务结果。

以同一个按钮为例，至少有两种合理的量法：

- 按压反馈：从 `ACTION_DOWN` 的事件时间开始，到包含按钮按下状态的帧实际呈现为止。
- 点击结果：从 `ACTION_UP` 的事件时间开始，到包含操作结果的帧实际呈现为止。Android 的普通 `View` 通常在抬手后才确认点击；这里选择 `ACTION_UP` 是本指标的约定。键盘、无障碍和其他业务入口应分别定义起点，各自的业务耗时按各自的交互约定起算。


拖动和滚动要换一种测法：在软件 trace 中，把各个输入样本对到采用它们的帧，量到帧呈现为止，并观察整段手势中的延迟分布是否稳定。只记录“手指开始移动到列表开始滚动”这一个数，手势中段偶发的延迟波动就看不见了。

启动场景有两个现成的端点。TTID（Time to Initial Display）量的是从启动请求到首帧显示，TTFD（Time to Full Display）量的是从启动请求到应用报告内容已经完整呈现。一个回答“画面出来没有”，一个回答“内容完整可用没有”，我们按要回答的问题选端点。

常用场景与测量端点如下：

| 场景 | 建议起点 | 建议终点 | 容易误读的信号 |
| --- | --- | --- | --- |
| 按压态 | `ACTION_DOWN.eventTime` | 按下态帧的呈现时间 | `onTouchEvent()` 返回只说明事件处理结束 |
| 点击导航 | `ACTION_UP.eventTime` | 目标界面第一帧或约定反馈帧 | Activity 创建完成不代表画面已经呈现 |
| 拖动、滚动 | 每个运动样本的事件时间 | 消费该样本的帧呈现时间 | 一个批处理事件可能包含多个 historical sample（历史采样点） |
| 应用启动 | 系统接收启动请求 | TTID 或 TTFD | TTID 只到首帧，与“内容可交互”含义不同 |
| 长任务 | 用户确认操作 | 进度反馈帧与业务完成点 | 只量业务耗时会漏掉反馈延迟 |

`MotionEvent.getEventTimeNanos()` 在 API 34 才成为公开 API；Android 12–13 可使用毫秒精度的 `getEventTime()`，历史样本也要保留对应时间。两者使用不含深度睡眠时间的 uptime 时钟，要和含 suspend 的 boottime 时间戳对上，得先做时钟快照换算。纳秒单位代表的只是单位粒度，和测量准确度是两回事。

事件时间和手指刚碰到玻璃的物理时刻是两个时刻，帧的 present 信号里也没有面板像素发光的时间。要测 touch-to-photon（触摸到画面发光）延迟，实验室用的是高速相机、光电传感器这类外部测量，厂商显示轨迹可以辅助对齐。普通应用采集的 Perfetto 更适合定位软件路径中的耗时。


### RAIL 在 Android 中怎样使用

[RAIL](https://web.dev/articles/rail) 是较早的 Web 性能模型，该文档现在建议用 Core Web Vitals 评估现代 Web 体验。RAIL 名称来自 Response、Animation、Idle、Load 四类工作预算。我们可以借它讨论用户对等待的感受，数值则产生于浏览器环境；落到 Android，判断依据仍然是帧期限、Android Vitals 和产品实测基线。

| RAIL 项 | Web 文档口径 | Android 中可借鉴的做法 | 不应照搬的部分 |
| --- | --- | --- | --- |
| Response | 点击等离散输入以 100 ms 内给出可见响应为目标，拖动和滚动另看帧节奏 | 为交互设定可见反馈的长尾延迟目标 | 100 ms 不是 Android API 或 ANR 的硬阈值 |
| Animation | 按 60 fps 估算，Web 每帧留给动画的时间不超过 10 ms | 以 FrameTimeline 的 expected deadline 判断是否按时 | 10 ms 预留了浏览器渲染时间，不能当作 Android 通用帧预算 |
| Idle | 空闲任务分块，每块不超过 50 ms | 将可延后的工作切片，并在片间返回事件循环，让交互获得执行机会 | 50 ms 的主线程任务仍可能跨过多个高刷新率帧期限 |
| Load | 慢 3G、中端手机首次加载到可交互不超过 5 s，后续加载少于 2 s | 区分首屏反馈与完整可用状态 | Web 网络条件下的 load 目标不等于 Android 启动告警 |

60 Hz、120 Hz 屏幕的刷新周期分别约为 16.67 ms、8.33 ms。应用主线程可用的 CPU 时间和刷新周期是两回事，RenderThread、GPU 和显示合成也有各自的工作和期限。Android 12（API 31）起，在支持的窗口上，可以直接对照 Perfetto FrameTimeline 的 expected 和 actual 轨道，看这一帧是否赶上了系统给它的截止时间。

使用前先确认目标 Surface 的覆盖范围。[FrameTimeline 官方文档](https://perfetto.dev/docs/data-sources/frametimeline) 注明暂不支持 SurfaceView。视频或游戏通过独立 Surface 输出内容时，宿主窗口的帧结束只说明宿主这一段走完了，该内容有没有呈现，要另查对应图层的 buffer、fence 和显示呈现记录。

支持 Adaptive Refresh Rate（ARR，自适应刷新率）的设备还会动态改变刷新节奏。ARR 从 Android 15 QPR1 开始面向满足 HAL 等条件并启用该能力的设备提供，是否生效仍取决于设备显示能力、系统策略以及应用或窗口的帧率请求。从 Android 16（API 36）起，可用 `Display.hasArrSupport()` 查支持情况。`Display.getSuggestedFrameRate(int)` 只接受 `FRAME_RATE_CATEGORY_NORMAL` 或 `FRAME_RATE_CATEGORY_HIGH`，返回对应类别的建议值，不是当前实测帧率。解释数据时仍需结合当前帧率、应用请求的帧率和 FrameTimeline——设备未必一直跑在最高刷新率上。


### 触摸到显示的完整路径

一次点击的延迟摊在 Perfetto 里，我们要先知道每一段归谁管。本节沿输入、应用、渲染和显示四个阶段追踪一次触摸；涉及内核调度、IRQ（硬件中断请求）和驱动的部分，内核行为以篇首的内核版本为准，分析普通应用层的阻塞，用平台源码就够了。

完整的路径如下图（ACK 与帧处理的先后并不固定）：

<!-- gracker-diagram: ch08-01-touch-to-display-path -->
![触摸到显示的组件与 ACK 回路](../../assets/diagrams/ch08/ch08-01-touch-to-display-path.png)

图：输入传输、窗口输入、应用帧与显示分属不同阶段。ACK 回到分发端，帧处理可能与输入交叠，图中连线表达依赖而非全程串行。

<details>
<summary>查看 Mermaid 源码</summary>

```mermaid
flowchart LR
    subgraph K["触摸与内核"]
        A["触摸控制器与 IRQ"] --> B["Linux input 子系统"]
        B --> C["/dev/input/event*"]
    end

    subgraph S["system_server 输入服务"]
        C --> D["EventHub"]
        D --> E["InputReader"]
        E --> F["InputDispatcher"]
    end

    subgraph P["应用进程"]
        F -->|InputChannel socket| G["NativeInputEventReceiver"]
        G --> H["ViewRootImpl 输入阶段"]
        H --> I["View.dispatchTouchEvent"]
        I --> J["状态更新或 invalidate"]
        J --> K1["scheduleTraversals"]
        K1 --> L["Choreographer 回调"]
        L --> M["UI Thread 记录绘制命令"]
        M --> N["RenderThread 与 GPU"]
    end

    subgraph D1["合成与显示"]
        N --> O["BufferQueue / Surface"]
        O --> Q["SurfaceFlinger"]
        Q --> R["HWC present"]
        R --> T["面板扫描显示"]
    end

    H -->|处理结束后经 InputEventReceiver 回 ACK| F
```

</details>

图中的 ACK（确认消息）由 `ViewRootImpl` 输入处理收尾经 `InputEventReceiver` 回传，表示该输入事件已完成处理。普通 View 的 `PerformClick` 通常另行 post，业务 `onClick()` 可能在 ACK 之后才执行。ACK 与反馈帧完成没有固定的先后关系，buffer 也可能尚未呈现。

#### 输入读取与目标窗口选择

我们从内核侧看起。触摸驱动通过 Linux input 子系统产生事件，Android 的 `EventHub` 从输入设备节点读取原始数据；`InputReader` 完成设备映射、坐标变换和手势状态整理等工作，再把格式统一后的事件交给 `InputDispatcher`。

`InputManager` 分别启动 `InputReader` 和 `InputDispatcher` 的 native 线程，二者都由 `system_server` 中的 `InputManagerService` 托管。这里描述常规 Android 设备中由 `system_server` 托管的路径；分析具体产品时仍要核对进程和线程，目录名 `inputflinger` 本身推不出进程名或线程名。

`InputDispatcher` 根据当前窗口、触摸目标、焦点和系统策略选择接收端。`publishMotionEvent()` 通过 `InputPublisher` 将事件写入目标 `InputChannel`。`InputTransport.cpp` 中的 `InputChannel::sendMessage()` 和 `receiveMessage()` 展示了这条逐事件传输通道，其底层使用 Unix domain socket（本机进程间套接字）。Binder 负责窗口与通道的建立、配置和控制调用，不传输每一条 `MotionEvent`。

<!-- gracker-diagram: ch08-01-input-owner-and-transport -->
![输入线程归属与传输通道](../../assets/diagrams/ch08/ch08-01-input-owner-and-transport.png)

图：上方表示托管关系，两线程通过输入处理链衔接；目标事件走 socket，从 inputflinger 目录名猜不出独立进程。

#### 应用接收、排队与 ACK

`NativeInputEventReceiver` 监听 `InputChannel` 的文件描述符。应用窗口的接收端通常绑定主线程 Looper。收到事件后，`ViewRootImpl` 会按事件类型选入口，触摸事件是否要先等输入法（IME），取决于它走哪个入口。

以 r1 的普通触摸为例，`QueuedInputEvent.shouldSkipIme()` 对来自 `SOURCE_CLASS_POINTER` 的 `MotionEvent` 返回 `true`。常规窗口接收路径没有额外设置 `FLAG_SKIP_IME`，`deliverInputEvent()` 可直接从 `mFirstPostImeInputStage` 开始。事件继续传到根 View 的 `dispatchPointerEvent()`，其中触摸事件走 `dispatchTouchEvent()`。按键等其他事件可能走不同路径。排查点击时，先看实际经过的输入阶段，再判断是否有输入法等待。

这一段至少包含三类等待：

- socket 消息到达前的系统分发时间；
- 消息已经可以读取，但应用 Looper 尚未执行接收回调的排队时间；
- `dispatchTouchEvent()`、监听器和业务代码的执行时间。

应用输入阶段处理完成后经 `finishInputEvent()` 回送 ACK。`android.input` 的 dispatch 区间从系统发送到应用接收，已包含通道与接收线程调度等待。handling 区间从接收到发 ACK，也可能包含批处理或延后处理的等待。这些列要结合线程状态和切片解读，逐列当成纯排队或纯业务 CPU 时间都会误判。


连续的 `MOVE` 事件可能被批量传递，一个 `MotionEvent` 可以携带多个 historical samples；`ViewRootImpl` 也可以等到下一次帧回调前再消费这批样本。分析滑动时要保留历史样本：只看最新坐标会漏掉中间轨迹，也容易把框架有意做的帧对齐误判成事件丢失。


#### 状态变更与帧调度

View 需要重绘或重新布局时，可以通过 `invalidate()` 或 `requestLayout()` 请求更新。Compose 则要看状态在哪个阶段被读取，状态变化未必触发布局或重绘。`ViewRootImpl.scheduleTraversals()` 会先在消息队列中设置同步屏障，再向 `Choreographer` 投递 traversal callback（遍历回调）。队列扫描到屏障时，可跳过其后的同步消息寻找异步消息。屏障前已到期的同步消息仍可执行，正在运行的消息也不会被抢占。这里的“异步”只是消息标志，与后台线程执行是两回事。

<!-- gracker-diagram: ch08-01-sync-barrier-scope -->
![同步屏障只影响队列扫描](../../assets/diagrams/ch08/ch08-01-sync-barrier-scope.png)

图：同步屏障不会抢占当前长消息，也不把主线程工作转交后台。阻塞出现在帧回调之前时，仍要回查当前消息和调度。

`Choreographer` 需要生成新帧时，会通过 `DisplayEventReceiver.scheduleVsync()` 请求 VSync（显示垂直同步信号）。主路径中的回调顺序如下：


1. input；
2. animation；
3. insets animation；
4. traversal；
5. commit。


输入事件到达时刻与 VSync 相位会影响等待时间：业务处理再短，只要刚好错过可用的帧槽，视觉反馈仍可能多等一个刷新周期。这部分等待记在帧调度阶段，`onClick()` 自身的执行时间另算。

#### UI Thread、RenderThread、GPU 与 SurfaceFlinger

View 体系的 traversal 按窗口和脏状态按需执行 measure、layout、draw，也就是测量、布局与绘制，整棵树完整的测量和布局只在脏状态需要时才发生。启用硬件加速时，UI Thread 记录或更新渲染节点和绘制命令，RenderThread 在 `DrawFrame` 等阶段执行同步、绘制命令处理和 buffer 提交。CPU 切片结束或 buffer 入队，各自都还说明不了 GPU 已经写完，要再看 acquire fence。GPU 工作可能与 CPU 工作部分重叠，也可能等待 fence（表示前序图形工作完成的同步对象）、内存或驱动。

生成的 buffer 经 Surface / BufferQueue 交给 SurfaceFlinger。SurfaceFlinger 按显示调度选择可用 buffer 并计算合成策略，client composition 由 SurfaceFlinger 的 RenderEngine 处理，device composition 由 HWC 承担，client target 也交给 HWC 参与最终 present。两种工作可能混合存在。应用帧即使按时结束，仍可能遇到 SurfaceFlinger、GPU 或 HWC 延迟。我们一路要追到呈现为止，单看 `Choreographer#doFrame` 只覆盖应用这一段。

<!-- gracker-diagram: ch08-01-cpu-gpu-composition-boundaries -->
![CPU 提交、GPU 就绪与合成呈现](../../assets/diagrams/ch08/ch08-01-cpu-gpu-composition-boundaries.png)

图：生产者 GPU 写入可与 SurfaceFlinger 的 CPU 准备交叠，实际使用仍须满足 fence 依赖。RenderEngine 承担 client composition，HWC 承担 device composition 与 present。

### 用一组时间点定位延迟

拿到 trace 后，我们把同一次交互的时间点标上去。下表列出的是观察位置，行与行之间的工作可能重叠：

| 里程碑 | 含义 | 主要证据 |
| --- | --- | --- |
| 样本时间 | 输入设备报告的事件时间 | `eventTime`，注意时钟域与精度 |
| read | 输入读取链路上的 trace 标记 | `read_time`，r1 从 notifyMotion 切片提取 |
| dispatch / receive | 系统发出、应用接收 | `dispatch_ts` / `receive_ts` |
| finish / ACK received | 应用发完成消息、系统收到 | handling / ack 两段，不是同一时刻 |
| doFrame | 候选反馈帧开始 | `Choreographer#doFrame`、帧标识 |
| CPU submit / buffer ready | CPU 提交、GPU 写入完成 | UI/RenderThread 切片、入队、acquire fence，分别记录 |
| present | 采用该 buffer 的显示帧呈现 | FrameTimeline 与 SF/HWC present fence，不能代替完整扫描到发光 |

按有依据的区间分解：

- `dispatch - read` 长：检查读取后处理、策略、分发和 `system_server` 调度。
- `receive - dispatch` 长：检查 socket、接收线程调度和冻结状态。
- `finish - receive` 长：检查输入阶段、批处理等待、同步 Binder、锁、GC、I/O 和执行时间。
- `ACK received - finish` 长：检查回传与系统接收线程。
- 帧请求到可执行帧槽、UI 工作、RenderThread、GPU 与合成各自单独计时，再按依赖连接；并行区间相加会重复计时。

回到 trace 上，批量 MOVE 可以在 `doFrame` 的 input 阶段才消费，所以帧开始可能早于消费和 ACK，`PerformClick` 又可能晚于 ACK。因此“doFrame 开始减 ACK”只在部分时序下才是帧调度等待。`DrawFrame` 返回到 present 之间还排着 GPU 与合成的工作，整段记成 SurfaceFlinger 耗时会高估它。present fence 对物理显示器通常表示该帧开始出现在屏幕，或开始传输到面板，仍有面板扫描与发光过程。虚拟显示的 fence 表示输出 buffer 已写完、可以读取。旧适配层若声明 present fence 不可靠，精确计时就得另找依据。

<!-- gracker-diagram: ch08-01-milestones-not-linear-timestamps -->
![输入与帧的里程碑允许交叠](../../assets/diagrams/ch08/ch08-01-milestones-not-linear-timestamps.png)

图：上、下两组是独立的常见时序示例：批量输入可在帧内处理，普通点击业务可在输入 ACK 之后执行。条宽示意时序关系，拼不成同一个真实样本。

每一段都按 trace 里实际看到的来判断；给输入系统、主线程或 GPU 预设固定毫秒阈值的做法，在刷新率、芯片、触摸采样率或系统负载一变时很容易失真。

### Perfetto：直接查询 input 到 present

Perfetto 的 `android.input` 模块可以为输入事件找出候选呈现帧。`INCLUDE` 加载的是当前 Trace Processor 自带的模块，本节对字段和关联逻辑的解释以 AOSP `android-17.0.0_r1` 的 `input.sql` 为准。

`android_input_events` 依赖 `sendMessage` / `receiveMessage`、输入处理等 atrace 切片及帧数据，只启用 input proto 与 FrameTimeline 数据源，未必满足这些条件。缺少发送、接收、回传完成消息、系统收到完成消息中的任一环节时，事件可能整行缺失。帧关联失败则相关列可能为 `NULL`。查不到记录，先检查进程名、数据源和切片是否匹配。空表只说明这次没查到记录，输入是否发生过、延迟是多少，都还要靠别的数据回答。

先把 `com.example.app` 换成 trace 中实际接收输入的进程名。下面的 SQL 按 dispatch 到系统收到 ACK 的往返时间选出指定进程中最慢的 50 行，并保留通道、序号、输入 ID、候选帧和推测标志，供后续复核：

```sql
INCLUDE PERFETTO MODULE android.input;

WITH candidates AS (
  SELECT *, COUNT(*) OVER (
    PARTITION BY upid, event_channel, event_seq, dispatch_ts, receive_ts
  ) AS attachment_row_count
  FROM android_input_events
)
SELECT upid, pid, process_name, thread_name AS finish_thread_name,
  event_channel, event_seq, dispatch_ts, receive_ts, receive_track_id,
  input_event_id AS candidate_input_event_id,
  event_action AS candidate_action,
  dispatch_latency_dur / 1e6 AS dispatch_to_receive_ms,
  handling_latency_dur / 1e6 AS receive_to_finish_ms,
  ack_latency_dur / 1e6 AS finish_to_ack_ms,
  total_latency_dur / 1e6 AS dispatch_to_ack_ms,
  end_to_end_latency_dur / 1e6 AS candidate_read_to_present_ms,
  frame_id AS candidate_surface_frame_token, is_speculative_frame,
  attachment_row_count,
  CASE WHEN attachment_row_count > 1 THEN 'ambiguous_attachment'
       WHEN frame_id IS NULL THEN 'missing_frame_candidate'
       ELSE 'unverified_stdlib_candidate' END AS association_status
FROM candidates
WHERE process_name = 'com.example.app'
ORDER BY total_latency_dur DESC, upid, dispatch_ts, event_channel
LIMIT 50;
```

`total_latency_dur = ACK_received - dispatch`，`end_to_end_latency_dur = candidate_present - read_time`，二者起点不同且可能重叠，直接相减得不出“ACK 之后的渲染时间”。r1 的帧关联先找同线程中与输入分发切片相交的 `doFrame`，否则选择随后一帧并标记 `is_speculative_frame = 1`。标志为 0 也只说明时间相交，画面是否包含业务结果，还要结合业务阶段和实际呈现确认。

<!-- gracker-diagram: ch08-01-sql-latency-origins -->
![Perfetto 两种延迟列的起止点](../../assets/diagrams/ch08/ch08-01-sql-latency-origins.png)

图：输入往返和读入到候选呈现的起点、终点都不同。一次传输可能关联到多行，统计往返耗时前先按进程实例、通道、序号和收发时间去重。

r1 还存在实现限制：最终帧连接只按 `event_seq`，未同时约束 channel。选择非丢弃显示帧的子查询缺少进程过滤与显式排序。多窗口、多个通道、丢帧或并发输入时，我们要回查完整身份与实际采用的 buffer。产品验收另定标准，这条查询作为排查线索更合适。此处说明固定版本的实现，其他 processor 版本应重新核对。

<!-- gracker-diagram: ch08-01-sql-frame-candidate-gates -->
![输入到帧关联的候选与缺失](../../assets/diagrams/ch08/ch08-01-sql-frame-candidate-gates.png)

图：r1 的两种候选路径都不证明业务反馈内容。多通道连接和显示帧选择还有实现限制，离验收真值还差一层校验。

复现时，下载 [Perfetto 的历史输入测试 trace](https://storage.googleapis.com/perfetto/test_data/android_input_tracing_e2e_latency.pb.gz-64dd6dbf77f707e755efc0d9a32feecb44a0bfe6c05432bb3932ea5126587e3c)，用文末的 SHA-256 校验和核对文件。在 Trace Processor v58.2 上先用下面两个进程名分别运行上面的查询，再把第一行 `INCLUDE` 换成文末 r1 `input.sql` 的完整内容，分别检查两个进程：

- `com.android.settings`：两种写法各返回两行，`is_speculative_frame` 都是 `1`。能查到候选帧。用户具体看到了哪项操作的结果，还要另行确认。
- `com.android.systemui`：各返回两行，候选帧均为 `NULL`。输入往返仍有记录，只是缺少帧关联。

保留占位包名 `com.example.app` 时，两次查询都是零行。这组样本用来检查查询和缺失值的含义，和 Android 17 设备的响应速度是两回事。

Perfetto UI 中可按以下顺序核对：

1. 用进程实例、通道、序号与原始消息时间定位 InputDispatcher 和应用接收事件。再核验关联到的 input event id，单凭这个 ID 还认定不了是同一次交互。
2. 沿 `receive_track_id → thread_track.utid → thread` 找到实际接收线程，再查看 thread state（线程状态）。表里的 `thread_name` 来自应用发送 FINISHED 的线程，未必就是接收线程。区分 Running、Runnable、Sleeping 和不可中断睡眠。后者是否在等 I/O 还要看阻塞位置和 I/O 记录。
3. 展开应用 FrameTimeline 的 expected / actual 轨道，确认关联的 frame id 和 jank type。
4. 查看 `Choreographer#doFrame`、`performTraversals`、RenderThread `DrawFrame`、GPU 工作与 fence。
5. 延伸到 SurfaceFlinger 和 HWC，确认应用 buffer 是否被该显示帧采用。

画面平滑但输入反馈仍慢时，还要检查 `Buffer Stuffing`。FrameTimeline 用它描述应用持续提交新帧、尚未呈现的 buffer 在队列中积压的状态。这些 buffer 依次呈现，会增加反馈延迟，可用 buffer 耗尽后还可能出现 dequeue 阻塞。所以应用 `on_time_finish = 1`、渲染 CPU 耗时很短，和这类延迟可以同时出现。我们先结合 `jank_type`、`present_type` 和 `on_time_finish` 找到候选，再按 `layer_name` 对齐 buffer 排队与呈现记录，确认积压是否落在本次交互路径上。[来源: Perfetto FrameTimeline 的 BufferStuffing、Color codes 和 SQL 小节]

没有 input-to-frame 关联时，可以根据事件时间、业务 `Trace.beginSection()` 标记和首个视觉变化帧进行人工对齐，同时在结论中注明这是“推测关联”。两个事件时间接近，只说明时序相邻。查询给出候选关系后，仍需用事件身份、业务阶段、窗口/图层和采用的 buffer 确认是否属于同一次交互。


### Capacity 与 Jitter

AOSP 的 [Evaluate performance](https://source.android.com/docs/core/tests/debug/eval_perf) 建议从两个角度看系统性能：capacity（资源容量）和 jitter（偶发抖动）。

我们按这个分类先看 capacity：它表示一段时间内可用的 CPU、GPU、I/O 和内存带宽等资源总量。如果布局、绘制或计算在稳定状态下持续超过 deadline，多半是资源容量不足，或者工作量本身就太大。

Jitter 则是偶发工作阻塞了用户能感知到的执行路径，常见来源包括调度延迟、IRQ 和 softirq（软件中断）、长时间禁止抢占的代码区间、锁竞争、Binder 等待、I/O、CPU idle 状态切换和 page cache（页缓存）波动。提高 CPU 或 GPU 频率或许能缩短计算时间。如果驱动只是在等固定时长的硬件操作，提高频率就缩短不了这段等待。遇到锁竞争，还要看持锁线程在计算还是在等别的资源。

平均值会掩盖 jitter。响应速度报告至少应保留 P50、P90、P99（第 50、90、99 百分位）、最大值、超过目标的样本占比和总样本量，并按设备档位、刷新率、温度、前后台状态及交互类型分组。平均耗时降低了，最慢的那批交互未必跟着变好，这正是要保留高分位的原因。


### Android Vitals 能回答什么

线上的响应数据从 Google Play 的 Android Vitals 看起。它只统计经认证设备上从 Google Play 安装、且用户同意分享数据的样本。样本不足以匿名汇总时，Play 不展示数据。它没有与 Web INP 等价的通用点击指标。我们先把 Play 指标和排查启动时要对照的应用上报放在一起看：

| 指标 | 回答的问题 | 边界 |
| --- | --- | --- |
| Slow rendering | UI Toolkit 帧是否超过 16 ms；冻结帧另列监控 | 仅适用于 View-based UI toolkit；固定 16 ms 是 Vitals 分类口径，诊断仍要结合设备 deadline |
| Frozen frames | UI Toolkit 帧是否超过 700 ms | 未采用 View-based UI toolkit 的 Vulkan、OpenGL、Unity 等应用，不提供这组 render time / frozen frame 统计 |
| [User-perceived ANR rate](https://developer.android.com/google/play/vitals/anr) | 当天至少遇到一次用户可感知 ANR 的日活用户占比 | 目前只计 `Input dispatching timed out`。同一用户同一天在同一设备上多次使用只算一次，跨设备分别计数 |
| TTID | 启动请求到首帧显示 | 首帧可为应用自己的占位 UI，未必可交互；系统 starting window 本身不是此应用首帧 |
| TTFD（应用上报） | 启动请求到应用报告内容完整可用 | 依赖有效的 fully drawn 信号，Play 判断启动过慢用的是 TTID |
| [Slow sessions](https://developer.android.com/google/play/vitals/slow-session) | 哪些游戏会话有超过 25% 的帧属于慢帧 | 仅限游戏，运行满 1 分钟后才开始监测。按相邻帧呈现间隔统计，分别看 50 ms 和 34 ms 两档 |

[Google Play 的统计说明](https://developer.android.com/google/play/vitals/render) 将 View-based UI toolkit 的 render time / frozen frame 与其他渲染路径分开。可先运行 `adb shell dumpsys gfxinfo com.example.app`，检查该设备是否在记录目标应用的帧耗时。统计不可用时，我们只能记下“没有数据”，慢帧情况仍是未知。游戏的 Slow sessions 使用 SurfaceFlinger 记录的应用 Surface 帧间隔，覆盖 OpenGL、Vulkan 和 Android UI 工具包，和上表那套 16 ms 分类是两套统计。

Android Vitals 用 TTID 判断启动是否过慢：冷启动达到 5 秒、温启动达到 2 秒、热启动达到 1.5 秒就算 excessive startup。查单次冷、温启动时，先取消 Logcat 的应用进程过滤，按组件名找 `system_server` 打印的 `Displayed`。r1 的 `ActivityMetricsLogger` 只为冷、温启动写 `Displayed` 和 `Fully drawn` 这两类日志。热启动没有这两行，启动是否失败、耗时多少，要另找依据。[来源: Google Play《App startup time》；Android Developers《App startup time》；r1 `TransitionInfoSnapshot.isInterestedToEventLog()`、`logAppTransitionFinished()`、`notifyFullyDrawn()`]

比如首页先画出骨架屏，列表加载完才能点开条目。骨架屏可以是应用首帧。若列表可操作才算首页可用，就等主要内容填好、界面绘制完成再报告。对应的 `Fully drawn` 从启动开始计时，包含首帧之前的时间。Compose 页面用 `ReportDrawn`、`ReportDrawnWhen` 或 `ReportDrawnAfter` 表达就绪条件，不要在组合过程中直接调用 `Activity.reportFullyDrawn()`。[来源: hunterandroid 冷启动复盘第四节；Android Developers《App startup time》《Capture Macrobenchmark metrics》]

没有有效上报，系统就没有 TTFD。r1 的 `Activity.reportFullyDrawn()` 只接受首次有效调用，`performPause()` 和 `performStop()` 也会关闭这个实例的上报机会。首帧还没画完就上报，系统会推迟处理，把 TTFD 记成 TTID。之后再报一次也补不回列表的真实等待时间。两项相等时，先对齐上报、内容就绪和绘制时间。过早或过晚报告还可能影响系统对启动阶段的优化。[来源: r1 `Activity.reportFullyDrawn()`、`ActivityMetricsLogger.notifyFullyDrawn()`]

对照 [Macrobenchmark 的 `StartupTimingMetric`](https://developer.android.com/reference/androidx/benchmark/macro/StartupTimingMetric) 时还要看它量到哪一帧。`timeToInitialDisplayMs` 量到目标 Activity 首帧渲染。`timeToFullDisplayMs` 量到包含上报信号的那一帧或其后第一帧渲染结束，API 29 之前可能取不到。比较多次启动时，按相同启动类型看中位数。后一个值不必和 Logcat 的上报耗时逐毫秒相等，面板发光时间也不在它的量程里。

ANR 同样要按类型分别看。AOSP / Pixel 的 input dispatch 默认超时为 5 秒。`Service`、`BroadcastReceiver`、`ContentProvider`、`JobService` 和前台服务还有各自的规则。Android 14 及更高版本会根据进程是否 CPU-starved（长时间得不到足够 CPU）在一定区间内调整广播超时，OEM 也可能修改默认值。分析响应问题时，应先确认 ANR 类型，再检查对应的计时起点、截止条件和责任线程。

### ANR 栈停在 `nativePollOnce` 时系统在等什么

ANR 的触发时间和线程栈的采样时间要分开记录。转储较晚时，主线程可能已经回到 poll。Java 栈里只有 `nativePollOnce`，采样时线程是否空闲还要看 native 栈。r1 的 `NativeMessageQueue::pollOnce()` 会进入 native Looper，`Looper::pollInner()` 既会等待 `epoll_wait()`，也会执行文件描述符回调。我们据此区分“正在等事件”和“正在处理回调”，再判断这个样本是否覆盖了超时形成的区间。[已验证: Android Developers《Diagnose and fix ANRs》的 nativePollOnce 小节；AOSP `android-17.0.0_r1`，`frameworks/base/core/jni/android_os_MessageQueue.cpp`、`system/core/libutils/Looper.cpp`]

官方对普通 input dispatch timeout 中的 `nativePollOnce` / main thread idle 聚类，通常建议转查其他包含有效现场的聚类。无焦点窗口、广播和服务类 ANR 仍有应用侧可查的路径。广播可能在其他线程执行，也可能用 `goAsync()` 把工作交给其他线程。先看实际负责完成广播的线程。无焦点窗口、广播和服务超时都要留意后台线程修改 View 的情况。

Android 16 及以下的相关实现中，并发安排 traversal 可能插入多个同步屏障，却只保存一个 token。遍历结束只移除保存的屏障，遗留屏障会挡住后续同步消息，主线程可能在 `nativePollOnce` 中等待。单份 poll 栈只是一个线索，这类泄漏要回查跨线程 View 调用和消息队列的屏障状态才能确认。[来源: Android Developers《Diagnose and fix ANRs》的 Input dispatch timeout / nativePollOnce / View Threading Violation / Sync Barrier Leak 小节]

针对这类泄漏，`android-17.0.0_r1` 的 `ViewRootImpl` 在 `atomicTraversalBarrier` flag 启用时，原子替换屏障 token 并移除旧屏障。是否走这条防泄漏路径，应核对具体系统构建的 flag 状态。跨线程修改 View 的其他风险仍然存在。[已验证: AOSP `android-17.0.0_r1`，`ViewRootImpl.postTraversalBarrier()` 与 `removeTraversalBarrier()`]

用可调试构建排查时，可以运行 `adb shell am compat enable ENFORCE_THREAD_CHECKS_ON_VIEW_ROOT_IMPL_APIS com.example.app`。命中这类跨线程检查会抛异常，应用可能崩溃。测试结束用 `adb shell am compat reset ENFORCE_THREAD_CHECKS_ON_VIEW_ROOT_IMPL_APIS com.example.app` 清除覆盖，`disable` 则是强制关闭。切换受系统构建和变更类型限制，默认会终止应用进程，重新启动后再复测。[兼容性测试工具说明](https://developer.android.com/guide/app-compatibility/test-debug)

API 37 的 `View.registerCalledFromWrongThreadListener()` 只覆盖部分 API。r1 的 `checkThreadCompat()` 在违规线程上同步通知 listener，随后才根据开关决定是否抛异常。其他直接抛出线程异常的 API 不通知这个 listener。回调中只采集必要的栈信息，别阻塞调用线程。用完调用 `View.unregisterCalledFromWrongThreadListener()`。没有收到回调时，跨线程访问仍然可能存在。

如果完整 Reason 含有 `does not have a focused window`，调查方向就落到了焦点窗口。r1 的 `findFocusedWindowTargetLocked()` 在需要分发依赖焦点的事件、对应 display 已有 focused application 却没有 focused window 时开始等待。超时后，`processNoFocusedWindowAnrLocked()` 还会复查应用焦点是否改变、窗口是否已经出现，再报告 ANR。这与事件已经发到窗口、等待应用 ACK 超时是两条路径。按键等事件需要焦点目标，普通触摸主要按命中测试选窗口。无焦点窗口 ANR 要查的是焦点目标为什么没出现，主线程点击回调是另一条线。[已验证: AOSP `android-17.0.0_r1`，`frameworks/native/services/inputflinger/dispatcher/InputDispatcher.cpp` 的 `findFocusedWindowTargetLocked()`、`processNoFocusedWindowAnrLocked()`、两种 `onAnrLocked()`；Android Developers《Diagnose and fix ANRs》的 No focused window 小节]

[《主线程明明是空闲的，为什么仍然 ANR？》](https://juejin.cn/post/7674103602086264875) 给出了三组日志片段。材料没有附完整原始 trace 或可核对的系统版本，所以我们只拿它比较各组记录能支持到哪一步，这些历史现场不算 Android 17 的复现实验。

| 日志片段 | 能支持的判断 | 还需要什么 |
| --- | --- | --- |
| Reason 明确为无焦点窗口，Java 栈停在 `nativePollOnce` | 直接触发是没有及时等到焦点窗口；同期高 Load 仍只是环境线索 | 同一时间窗的窗口建立、焦点切换和线程调度记录。[来源: 上述材料，案例一] |
| 主线程在 native poll，但 ANR Reason 丢失 | 只能描述采样时状态；无法据此确定 ANR 类型或断言主线程已经恢复 | 完整 Reason、触发与转储时间，以及该类 ANR 负责线程的活动记录。[来源: 上述材料，案例二] |
| 主线程栈顶出现 Matrix `LooperMonitor.dispatch()` | 只看到监控入口，不能据此把 Matrix 定为根因 | 监控回调自身的耗时、连续采样或具体锁依赖，再核对是否覆盖超时区间。[来源: 上述材料，案例三] |

案例一的 `Load: 27.91 / 26.13 / 25.27` 和 `41% TOTAL` 统计的对象与时间范围不同。r1 的 `ProcessCpuTracker` 读取 `/proc/loadavg` 的 1、5、15 分钟负载值。内核对可运行（含正在运行）任务与不可中断等待任务的数量作指数衰减平均。CPU 百分比则来自两次采样之间的计数差值。高 Load 可以和未满载的区间 CPU 统计同时出现。负载数本身说明不了焦点窗口迟到是否因为 CPU 争用。[来源: 上述文章，案例一；已验证: AOSP `android-17.0.0_r1`，`frameworks/base/core/java/com/android/internal/os/ProcessCpuTracker.java` 的 `updateLocked()`；内核 `android17-6.18-2026-06_r6`，`kernel/sched/loadavg.c`]

进程行和 `TOTAL` 的百分比分母也不同：r1 的 `ProcessCpuTracker.printCurrentState()` 对进程行使用该进程采样间隔的 uptime，对 `TOTAL` 使用全机 CPU 的 user、kernel、iowait、irq、softirq 和 idle 时间增量之和。因此，`63% system_server` 要按该进程的采样间隔来读，它离“占整机 63% 的 CPU”还差一步换算。`41% TOTAL` 按全机 CPU 时间来读。两个数直接相减没有意义。验证争用时，先保留 CPU 段的起止时间，再在 Perfetto 中对齐目标线程的 Runnable 等待、各 CPU 的运行任务和焦点切换，检查延迟是否落在窗口建立的依赖路径上。[来源: 上述材料，案例一的 CPU 日志与补采项；已验证: AOSP `android-17.0.0_r1`，`ProcessCpuTracker.collectStats()`、`printCurrentState()` 与 `printProcessCPU()`；Android Developers《Diagnose and fix ANRs》的线程调度排查建议]

读取 `TOTAL` 时还要核对分子：r1 使用 `user + kernel + iowait + irq + softirq`，把 `iowait` 也加了进去，整项百分比里有一部分是等 I/O 的时间。r1 只在 `iowait` 增量大于零时打印这一项，`printRatio()` 又会截断百分比。用合成计数器就能看出区别：分母同为 2000，增量为 0 时整项省略，增量为 1 时打印 `0% iowait`。历史日志的系统版本未知，单凭这些数字反推不出它的原始计数。

内核文档还提醒，`/proc/stat` 的 iowait 在多核环境下难以准确归属，特定条件下计数甚至会下降。因此，`0% iowait` 时目标线程仍可能在超时区间内等过 I/O，我们仍要对齐线程等待、I/O 事件与窗口建立的依赖关系。[已验证: AOSP `android-17.0.0_r1`，`ProcessCpuTracker.printCurrentState()`、`printProcessCPU()` 与 `printRatio()`；内核 `android17-6.18-2026-06_r6`，`Documentation/filesystems/proc.rst` 的 `/proc/stat` 说明]

案例二还展示了两个 worker 在同一对象上 `Object.wait()` 的片段。`wait()` 会释放该对象的 monitor（对象监视器），返回前再重新获得它。线程已持有的其他对象 monitor 仍保持锁定。因此，看到多个线程在同一个条件对象上等待，它们是否互相持锁、有没有其他锁依赖，这个片段本身回答不了。[来源: 上述文章，案例二；已验证: AOSP `android-17.0.0_r1`，`libcore/ojluni/src/main/java/java/lang/Object.java` 的 `wait(long, int)` 约定、`art/runtime/monitor.cc` 的 `Monitor::Wait()`]

排查这类等待时，用完整线程转储和同步代码核对等待对象、仍持有的锁及锁持有者，再查主线程是否依赖这些 worker。若要把 ANR 归因于环形锁等待，还要补出闭合的线程—锁依赖链，并确认等待覆盖了超时区间。这份材料里没有这样的记录。[来源: 上述材料，案例二的锁依赖与时间线分析]

线程头与 GC 摘要还要区分累计量和超时区间。`schedstat` 的三个值分别是线程累计 CPU 运行时间、runqueue 等待时间和运行的时间片数，前两项单位为纳秒。ART 的 `Total GC count`、`Total mutator paused time` 和 `Total blocking GC time` 也是累计统计。单份转储给的是累计值，其中有多少落在这次超时区间内，还要另外确认。[来源: 上述文章，案例一、二；已验证: AOSP `android-17.0.0_r1`，`art/runtime/thread.cc`、`art/runtime/gc/heap.cc`；内核 `android17-6.18-2026-06_r6`，`Documentation/scheduler/sched-stats.rst`]

补采时，在同一进程/线程实例、统计未重置的前提下比较区间两端的差值，再与该区间的调度和 GC 轨迹对齐。r1 的 `Heap::ResetGcPerformanceInfo()` 会重置 GC 性能统计。线程转储读取 `schedstat` 失败或内容为空时，会填入 `0 0 0`。因此，跨重置的差值不可直接比较。全零字段可能来自读取失败或为空，线程有没有等待要另找依据。[已验证: AOSP `android-17.0.0_r1`，`art/runtime/gc/heap.cc` 的 `ResetGcPerformanceInfo()`、`art/runtime/thread.cc` 的调度统计读取与回填；内核基线 `Documentation/scheduler/sched-stats.rst` 的计数器差值说明]

监控入口容易被误认成耗时位置。r1 的 `Looper.loopOnce()` 在 `Handler.dispatchMessage()` 前后调用配置的 Printer。入口帧本身没有持续时间信息。要判断监控是否拖慢消息，我们把监控回调自身耗时与业务消息耗时分开。Printer 是在消息分发前后被调用的，整条消息的执行时间要记在业务消息上，和监控框架分开。[已验证: AOSP `android-17.0.0_r1`，`frameworks/base/core/java/android/os/Looper.java` 的 `loopOnce()`；来源: 上述材料，案例三]

补采时先保存完整 Reason、事件对应的进程与组件、系统版本，以及触发、转储和上报各自的时间。时钟域按前文规则对齐，再沿 Reason 选择观察对象：无焦点窗口就追窗口 attach、可见状态、焦点和首帧。已分发事件等待 ACK 就追接收线程及其 Binder、锁或调度依赖。

可复现时用 bugreport 或 Perfetto 保留超时前后的窗口、输入和线程轨迹。Reason 缺失时先记下“信息不足”，主线程历史慢消息或后台线程死锁都还只是线索。[来源: 上述材料，案例一、二的补采项；已验证: Android Developers《Diagnose and fix ANRs》的 Input dispatch timeout、No focused window、nativePollOnce 小节]

### 从 Web INP 借鉴交互指标

给 Android 挑响应指标时，我们可以参照 Web 的 INP。Web INP（Interaction to Next Paint）关注点击、轻触和键盘交互，不统计单纯的滚动或悬停。它包含输入等待、事件处理和下一次绘制前的呈现延迟。页面访问内选最差交互，并按每 50 次交互可忽略一个最高值的规则处理长尾。站点层面按移动端和桌面端分组，看页面访问的第 75 百分位。拿单次 handler 耗时或所有交互的 P99 来类比它，都会走样。Android 没有与它同名、按同样方式统计的公开 Vitals 指标，不过有两点可以借鉴：


- 以完整交互为单位关联输入、处理与下一次可见更新；
- 关注高分位和最差交互，避免只看平均帧率。

落到 Android，依据应来自 input trace、应用标记、FrameTimeline 和显示呈现信息。团队可以把内部指标命名为 UIL（User Interaction Latency，用户交互延迟），文档里就要写清起点、终点、采样范围，以及关联不到帧时如何处理。例如“P99 ≤ 200 ms”应明确是团队自定的目标。Web INP 的良好阈值为 200 ms，配套的是上述页面访问与 P75 的统计方式，照搬到 Android P99 上就成了另一套数字。Android 官方标准里并没有对应指标。


### 感知速度的工程做法

视觉反馈能减少用户对等待结果的不确定感，输入分发、计算或画面呈现的耗时则要靠优化来缩短。所以界面既要及时反馈，也要准确表达当前状态。

#### 即时反馈

按钮收到有效操作后，我们可以让它立即进入 pressed、loading 或 disabled 状态，再执行异步工作。表示这些状态的帧仍要经过完整渲染路径；主线程阻塞时，光调用一次状态更新，画面不会立刻变。

下面的示例先将 UI 切换为提交中状态，再把耗时的提交工作放到 I/O 调度器执行：

```kotlin
binding.submitButton.setOnClickListener {
    if (uiState != UiState.Idle) return@setOnClickListener

    uiState = UiState.Submitting // 同步改变用于防重复提交的状态
    render(uiState)
    lifecycleScope.launch {
        val result = withContext(ioDispatcher) {
            repository.submit()
        }
        uiState = UiState.from(result)
        render(uiState)
    }
}
```

`render(Submitting)` 会请求一帧，但协程在第一次挂起前仍从主线程开始执行。示例假设 `repository.submit()` 用返回值表示成功和失败，阻塞式 I/O 由 `withContext(ioDispatcher)` 切走，提交前还要避开同步 I/O、长时间计算和阻塞锁，否则 loading 状态仍会延迟显示。

<!-- gracker-diagram: ch08-01-feedback-background-overlap -->
![可见反馈与后台执行允许并行](../../assets/diagrams/ch08/ch08-01-feedback-background-overlap.png)

图：先写状态为绘制创造条件，显示仍需帧路径。后台任务也要控制争用，suspend 或 launch 本身不保证阻塞工作离开主线程。

#### 骨架屏与占位图

骨架屏适合表示页面结构已经确定、具体内容尚未填充的状态，也可以通过预留固定尺寸减少内容到达后的布局跳变。骨架动画会占用帧预算，应在低端设备上验证 shimmer（扫光动画）是否造成额外掉帧。数据已有缓存或加载极快时，短暂闪过骨架屏反而增加视觉干扰。

图片占位图应提前保留目标尺寸，避免图片解码完成后触发大范围重新布局。模糊缩略图可以让内容切换更连续，但仍要控制解码、缩放和 GPU 上传开销。


#### 过渡动画与进度

过渡动画用来说明界面如何从一个状态变到另一个状态，拿无限延长动画来掩盖等待属于误用。耗时还估计不出来时改用不确定进度，进度可以估算时再显示有依据的确定进度。长时间操作还应允许用户取消、重试或转到后台继续，别让界面一直在动、用户却无从下手。

#### 触摸预测

Android 14（API 34）开始提供公开的 `MotionPredictor` API，用来根据已收到的运动样本预测后续位置。固定到 `android-17.0.0_r1`，`isPredictionAvailable()` 只接受 stylus（触控笔）输入源，`record()` 还要求单 pointer 和触控笔 tool。普通手指触摸与多 pointer 事件不在这条实现的预测范围内。应用应先用 `isPredictionAvailable(deviceId, source)` 检查支持情况，再把该设备的完整事件序列交给 `record(MotionEvent)`，包括结束手势的 `ACTION_UP` / `ACTION_CANCEL`。同一实例同一时刻只接收一台设备的手势。前一手势未结束就混入另一设备，会因事件流不一致抛出 `IllegalArgumentException`，多设备输入需要隔离事件流。[来源: MotionPredictor 官方 API；AOSP `android-17.0.0_r1`，`MotionPredictor.cpp` 的 `record()` / `isPredictionAvailable()` 及 JNI 异常转换]

处理 `predict(long)` 返回的事件时要保留 historical samples。预测目标参数使用 uptime 基准的纳秒时间，墙钟或未经换算的 boottime 都要先换算再传。预测用估算位置补偿采样到显示之间的空间滞后，不会改变原始事件的分发时间。预测可能返回 `null`，也可能达不到请求的时间点。手势结束、方向突然变化或设备不支持时，应用必须回退到真实样本。Android 不会自动为所有 View 或 Compose 手势启用这项能力。

<!-- gracker-diagram: ch08-01-motion-prediction-fallback -->
![触摸预测的输入、时钟与回退](../../assets/diagrams/ch08/ch08-01-motion-prediction-fallback.png)

图：预测基于已收到的样本；遇到不支持、手势结束或不可靠结果，应继续使用真实输入。

### 一套可复现的检查流程

1. 定义单一交互，例如“搜索页 `ACTION_UP` 到结果骨架首帧呈现”，不要把后续网络完成时间混入同一指标。
2. 记录设备、构建、刷新率、温度、电源模式、网络条件和缓存状态。
3. 在业务各阶段之间加入稳定的 trace 标记，并采集 input、sched、binder、freq、gfx、view、FrameTimeline、SurfaceFlinger 和厂商 GPU / display 事件。
4. 从 `android_input_events` 找候选帧，用进程、通道、序号、事件时间、业务标记及实际显示图层交叉确认。记录不足时标明推测或未关联。
5. 根据时间区间找出最慢阶段，再检查对应线程、Binder 对端、GPU 或 HWC 的 trace。
6. 修复后使用相同设备状态和操作脚本复测，比较分位数、超目标占比和回归样本。

自动化点击会改变输入来源和时间路径，Macrobenchmark、UI Automator、真实触摸和硬件注入的结果应分别记录，混合使用前先说明条件差异。验收端到端硬件延迟时还要加入外部测量，软件 trace 则用于解释系统内部各阶段的耗时。


### 常见判断错误

#### “主线程没有长任务，响应就一定快”

主线程只是整条路径中的一个阶段。InputDispatcher 排队、线程长时间没有获得 CPU、RenderThread 或 GPU 阻塞、SurfaceFlinger 合成方式变化，以及 HWC present 延迟，都可能推迟画面呈现。

#### “事件 ACK 很快，点击反馈已经完成”

ACK 表示这次输入事件已处理完成。另行 post 的点击业务和反馈帧仍可能未完成。帧处理可与输入处理相交，应继续复核候选关联、业务状态、FrameTimeline 和实际呈现。后续阶段从 ACK 之后才开始，只是可能性之一。

#### “所有主线程任务控制在 100 ms 就够了”

100 ms 来自 RAIL 的交互响应目标，远大于高刷新率设备的一帧期限。一个 40 ms 的主线程任务，在 120 Hz 设备上已经可能阻塞多个帧。交互反馈目标和单帧执行预算应分别设定。

#### “把工作放到后台线程即可”

后台线程可能争用 UI 所需的 CPU，持有主线程正在等待的锁，占满 Binder 线程池，或在完成后把大量回调一次性投回主线程。移动工作线程之后，仍要检查调度、同步关系和回调批量。

#### “骨架屏会让启动更快”

骨架屏只改变用户看到的中间状态，不会自动降低 TTID 或 TTFD。如果骨架布局复杂、动画持续运行，或真实内容到达后发生大范围重排，还可能增加渲染开销。

## 页面、输入、网络与后台唤醒场景

上一节定义了端点和路径，这一节我们把它们落到具体交互上：页面打开、搜索、输入、登录和后台唤醒的完成信号各不相同，等待出现的位置也不同。

### 把“响应快”定义成可测量的终点

应用完成启动后，用户仍会不断触发页面跳转、Tab 切换、点击和搜索。我们为每个场景同时记录起点和终点。只量回调执行时间，回答不了反馈画面何时出现、业务数据何时可用这两个问题。

各场景的起点、终点定义如下：

| 场景 | 起点 | 第一个终点 | 业务终点 |
| --- | --- | --- | --- |
| Activity / Fragment 跳转 | 触发导航的输入事件 | 目标页第一帧实际呈现 | 目标内容可交互 |
| Tab 切换 | 点击 Tab 或滑动手势 | 新页稳定呈现 | 新页主要数据可用 |
| 普通点击 | 输入事件进入应用 | pressed、Ripple 或状态变化呈现 | 点击动作完成或进入可恢复状态 |
| 实时搜索 | 归一化后的查询发生变化 | Loading / 空结果状态呈现 | 当前查询的结果呈现 |
| Deep Link / Widget | 外部宿主发起 Intent 或 PendingIntent | 目标页第一帧 | 链接内容可交互 |

起点同样需要明确。`ACTION_DOWN`、`ACTION_UP`、`onClick()` 和导航调用分别发生在不同时间点；搜索文字变化、debounce 等待结束和请求发出也属于不同阶段。Perfetto 适合关联 Input、主线程、Binder、FrameTimeline 和自定义 trace，Macrobenchmark 适合重复执行固定交互。


任何固定毫秒数的收益，都必须附带设备、刷新率和业务入口条件。

### 页面跳转：Activity 与 Fragment 两条路径

#### Activity 跳转路径

即使在同一个应用内调用 `startActivity()`，请求仍会经过 `system_server`。主要步骤如下：

1. `Activity.startActivityForResult()` 调用 `Instrumentation.execStartActivity()`。
2. 客户端通过 `IActivityTaskManager.startActivity()` 发起 Binder 请求。
3. ATMS / `ActivityStarter` 解析 Intent、权限、Task、launch mode（启动模式）和窗口状态。
4. 目标进程不存在时，系统先请求 Zygote 创建并绑定进程。
5. 目标进程已存在，或新进程启动、绑定就绪后，系统通过 `ClientTransaction` 发送相应启动/恢复事务项；新建 Activity 才需要 `LaunchActivityItem`，复用已有实例可能走新 Intent 和恢复路径。
6. 新建时，应用主线程创建 Activity、执行生命周期回调、构建窗口和 UI，随后提交目标页首帧。复用时，`onNewIntent()` 接收新请求，用的还是已有的 Activity 实例。[已验证: AOSP `android-17.0.0_r1`，`ActivityThread.performLaunchActivity()`、`handleNewIntent()`]

Android 9（API 28）引入了 `ClientTransaction` 体系；Android 8.x 的旧路径使用 `scheduleLaunchActivity()`。这项版本差异可以解释旧 trace 中的方法名，也提醒我们读旧 trace 时先对版本。

“打开 Activity”至少有三种成本形态：


| 状态 | 可能出现的工作 |
| --- | --- |
| 目标 Activity 尚未创建，应用进程存活 | ATMS 调度、Activity 实例与窗口、生命周期、UI 和首帧 |
| 目标 Activity 已在 Task 中 | Task / launchMode 决策、`onNewIntent()` 或生命周期恢复、必要重绘 |
| 目标进程不存在 | 冷启动还包括创建进程、初始化 `Application` 和安装本进程启动时需要的 Provider。[已验证: AOSP `android-17.0.0_r1`，`WaitResult.LAUNCH_STATE_COLD`、`ActivityThread.handleBindApplication()`] |

<!-- gracker-diagram: ch08-01-activity-cold-warm-routing -->
![Activity 请求与进程就绪分支](../../assets/diagrams/ch08/ch08-01-activity-cold-warm-routing.png)

图：新进程绑定后也要接收启动事务，复用实例则不必再次 Launch。各状态的实际工作与首帧成本应分别测量。

Binder、Activity 构造、inflate、首帧这几段都没有可套用的通用时间：进程是否存活、目标页资源、转场、系统负载和编译状态都会改变结果。

#### 冷启动：`Application.onCreate()` 很快，首帧为什么还慢？

hunterandroid 的[冷启动复盘](https://juejin.cn/post/7679972109053296650)给了两种计时方法：排查时从 `am_proc_start` 算起，线上监控建议从 `attachBaseContext()` 算起，都量到 `onWindowFocusChanged(true)`。起点不同，两组耗时要分开算 P90。[来源: 复盘第一、五节]

这两个区间都止于窗口获得焦点。弹窗关闭后，窗口也可能重新获得焦点。换成 `Choreographer.postFrameCallback()` 同样确认不了首帧已经显示：r1 在动画阶段执行这个回调，后面才轮到窗口遍历。查冷、温启动的 TTID，可以对照同一次启动的 `Displayed`。热启动或已有页面复用则追踪目标窗口和实际反馈帧。[已验证: AOSP `android-17.0.0_r1`，`Activity.onWindowFocusChanged()`、`Choreographer.postFrameCallbackDelayed()` 与 `doFrame()`；Android Developers《App startup time》]

在测试设备上，把下面的组件名换成实际入口。`-S` 会先强行停止目标包，`-W` 只负责等待启动结果。只加 `-W` 连续执行，每次是否都是冷启动就没有保证了。[来源: 复盘第二、五节；已验证: AOSP `android-17.0.0_r1`，`ActivityManagerShellCommand` 的 `-S`、`-W` 分支]

```bash
adb shell am start -S -W -n com.example.app/.MainActivity
```

先核对 `Status: ok`、`LaunchState: COLD` 和实际启动的 `Activity`，再把样本计入冷启动分布。r1 只在 `WaitResult.totalTime` 非负时输出 `TotalTime`，不输出 `ThisTime`。`WaitTime` 是命令端从准备启动选项到启动调用返回的耗时，拿它减去 `TotalTime` 推不出 `Application.onCreate()` 花了多久。[已验证: AOSP `android-17.0.0_r1`，`ActivityManagerShellCommand` 的计时与输出分支、`WaitResult.launchStateToString()`]

还要留意 `TotalTime: 0`。r1 的 `ActivityStarter.waitResultIfNeeded()` 在请求交给栈顶实例（`START_DELIVERED_TO_TOP`），或已有任务被带到前台（`START_TASK_TO_FRONT`）且目标 Activity 已可见、处于 `RESUMED` 时，会直接把 `totalTime` 设为 0。这表示该分支不用再等启动结果。若 `onNewIntent()` 还要加载另一条详情，仍要从路由处理量到新内容呈现。

如果冷启动的 `Displayed` 仍然很晚，把 Perfetto 里的应用主线程展开，往 `Application.onCreate()` 之前看。r1 在 `bindApplication` 里创建 `Application` 实例后，若不处于受限备份模式且本进程有待安装的 Provider，会先安装这些 Provider，再调用 `Application.onCreate()`。新建的本地 `ContentProvider` 会在 `attachInfo()` 中执行 `onCreate()`。只给 `Application.onCreate()` 掐表，就漏掉了 SDK 通过 Provider 同步做的初始化。[来源: 复盘第三节；已验证: AOSP `android-17.0.0_r1`，`ActivityThread.handleBindApplication()`、`installContentProviders()`、`installProvider()`、`ContentProvider.attachInfo()` 与 `Instrumentation.callApplicationOnCreate()`]

查到 `bindApplication` 很长，先核对哪些 Provider 在目标进程启动。能改代码时，分别给 Provider 和 `Application` 的 `onCreate()` 加 trace 标记。比如 Provider 一启动就打开数据库，而首页用不到它，可以试着推迟到首次访问，再对比 TTID 和第一次打开数据库的交互耗时。只看启动数据，会漏掉被挪到第一次点击里的等待。[来源: 复盘第三节；AOSP `android-17.0.0_r1`，`ContentProvider.onCreate()` 的初始化建议；Android Developers《Capture Macrobenchmark metrics》之 TraceSectionMetric]

#### 从输入到目标帧拆开测

页面跳转慢，我们可以沿着下面五处查。只切换 Fragment 时，跳过启动 Activity 才有的步骤：

- 输入已经到应用，但主线程迟迟没有进入点击回调；
- 若要启动 Activity，导航调用到 `system_server` 接收之间存在主线程或 Binder 等待；
- Activity 路径上的 ATMS 解析、Task 操作或进程启动耗时；
- 目标 Activity / Fragment 的创建、数据读取和 UI 构建耗时；
- 目标内容已准备，但 measure、layout、draw、RenderThread 或合成错过帧截止时间。

下面的 AndroidX trace 只标记 `navigate()` 调用本身，便于在 Perfetto 中定位业务发起导航的时间：

```kotlin
trace("Navigation.OpenDetail") {
    navController.navigate(
        DetailRoute(itemId = item.id)
    )
}
```

这个 slice 会在 `navigate()` 返回时结束，并不表示目标页已经显示。验收时还要结合目标窗口的 FrameTimeline、目标页的阶段标记和内容就绪事件。slice 命名同样要控制基数，做法见“用 Perfetto 和基准把场景关联起来”。

<!-- gracker-diagram: ch08-01-navigation-marker-scope -->
![导航调用标记只覆盖发起步骤](../../assets/diagrams/ch08/ch08-01-navigation-marker-scope.png)

图：导航 slice 定位调用入口；目标页面可能在其返回后继续准备，转场动画也可能与准备交叠。示意轨道无实测比例。

转场动画需要单独测量。动画播放期间可以同时创建页面。流畅动画能遮住部分准备时间，掉帧动画则会让延迟感更明显。动画时长代替不了页面准备耗时，两个数要分开记。有助于理解页面空间关系的过渡，也不必为了一个数字而删除。

#### Android 17 的配置变更默认策略

Android 17 默认不再因以下变化重建 Activity：

- keyboard、keyboardHidden、navigation、touchscreen、colorMode；
- `uiMode` 只在进入或离开 `UI_MODE_TYPE_DESK` 时变化的情况。

这里说的是默认策略，某次切换最终是否重建还要看后面的资源检查：r1 的 `ActivityRecord` 对 desk 切换还检查应用是否有 desk 资源。`AppCompatRecreateOnConfigChangePolicy` 会检查 keyboard 等专用资源并可要求重建，另有运行时 flag/compat 条件。未重建的 Activity 才走配置回调。若应用依赖重建，应按 Manifest 支持的标志配置 `android:recreateOnConfigChanges`。该属性在 r1 并没有可声明的 `uiMode` 标志。`android-17.0.0_r1` 的 Manifest 属性说明还规定：同一个标志同时写入 `configChanges` 和 `recreateOnConfigChanges` 时，Activity 不会重建。

<!-- gracker-diagram: ch08-01-configuration-recreation-gates -->
![配置变更的声明与资源判定](../../assets/diagrams/ch08/ch08-01-configuration-recreation-gates.png)

图：Android 17 默认策略之外还有资源检查，某次切换是否重建要看声明规则与源码资源策略，最终以实际生命周期和 UI 更新验证。

这项变化可以减少某些显示器、输入设备和桌面模式切换时的状态丢失，但资源刷新也因此由仍然存活的 Activity 负责。Compose 中读取 `LocalConfiguration.current` 的组件会随配置变化重组，嵌入的 `AndroidView`、`AndroidFragment` 仍要检查资源是否刷新。只读 `Locale.getDefault()` 不会订阅配置变化。

回测 Android 12 / 12L 的窗口尺寸变化时，还要注意这两个版本只对显著变化调用 `Activity.onConfigurationChanged()`。即使这次没有重建，Activity 仍可能因其他原因被销毁，页面状态还要保存。测试应覆盖主题、drawable、尺寸、导航状态和输入设备切换。只统计生命周期调用次数，会漏掉资源没有更新的问题。

#### FragmentTransaction 的主线程异步队列

`FragmentTransaction.commit()` 会把事务加入主线程队列，不会在调用点同步完成。`setReorderingAllowed(true)` 允许 FragmentManager 优化同批执行/回退操作中的冗余中间状态，例如略去随即被替换的 Fragment 的生命周期和转场。它不承诺任意事务都会合并为一笔，官方建议每个事务都启用。`replace()` 的效果接近在同一容器中先 remove 再 add。事务加入 back stack（返回栈）后，旧 Fragment 实例和它的 View 生命周期会分别转换状态，返回时可能重新创建 View。

Fragment 切换的常见成本包括：

- pending transaction（待处理事务）在主线程队列中等待执行；
- Fragment 实例与依赖创建；
- `onCreateView()` / ComposeView 首次组合；
- FragmentStateManager 状态推进；
- `SpecialEffectsController` 管理的动画或 transition（转场）；
- RecyclerView、图片和数据在同一帧集中更新；
- 返回栈恢复时重新创建 View。

AndroidX Fragment 没有保证为每个生命周期或事务自动生成稳定的 Perfetto slice。应用应在导航入口、目标页 UI 构建和数据提交处加入 trace 标记，再结合 `inflate`、RecyclerView、FrameTimeline 和线程状态分析。

`commitNow()` 会立即在当前主线程执行事务，而且与 `addToBackStack()` 互斥。它只适合调用方必须立刻读取事务结果的少数情况。为追求“更快”而使用它，会把事务执行、创建和生命周期等工作同步放进当前消息。View 创建完成只走完其中一步，后续窗口 layout、draw 和 present 还在其后。FragmentManager 已保存状态后，普通 commit 还会抛出异常。`commitAllowingStateLoss()` 也不是性能优化手段。

<!-- gracker-diagram: ch08-01-fragment-transaction-boundaries -->
![Fragment 提交时机、生命周期与帧的先后](../../assets/diagrams/ch08/ch08-01-fragment-transaction-boundaries.png)

图：commitNow 改变事务执行时机，也可能把创建工作集中进当前消息。它管的是执行时机，页面显示仍要走后面的帧路径。

#### Fragment 页面怎样减少等待

- 使用接收 Fragment class 的事务 API，让 `FragmentFactory` 参与正常创建和状态恢复；
- 将依赖注入放在 Factory 或 DI 容器中，把路由参数放在 arguments / Navigation route 中，构造过程不访问磁盘和网络；
- 目标页尽快提交稳定骨架或缓存内容，把次要区域放到首帧后；
- View 销毁后取消与 `viewLifecycleOwner` 绑定的图片、列表和动画工作；
- 需要等共享元素时，事务先启用 `setReorderingAllowed(true)`。进入页可在 `onViewCreated()` 里选用 `postponeEnterTransition(timeout, unit)`（AndroidX Fragment 1.1.0 起），无需再调无参版本；
- 内容准备好且目标 View 完成测量、布局后调用 `startPostponedEnterTransition()`。加载失败或取消时也要结束等待；超时由带时限的重载自动放行。返回 RecyclerView 时，列表页也要等共享元素布局就绪；
- 返回栈频繁重建 View 时，应区分数据复用和 View 复用；长期保留大型 View 树换速度的做法并不可取。

<!-- gracker-diagram: ch08-01-fragment-postpone-timeout -->
![Fragment 转场等待必须有结束路径](../../assets/diagrams/ch08/ch08-01-fragment-postpone-timeout.png)

图：延后转场是一段有退出条件的依赖等待。正常、失败、取消和超时都要能退出，并与 View 销毁后的工作取消配合。

同一次 Fragment 切换不要混用 Animation Framework 和 Transition Framework。没有 View 的 Fragment 推迟不了转场，影响同一容器的新事务还可能提前触发转场。

Activity 和 Fragment 的选择应由导航、模块划分、状态恢复和窗口需求决定。二者都会在应用主线程创建 UI，Fragment 也可能因为复杂布局和同步工作产生长帧。

### Tab 切换：ViewPager2 的保留范围与生命周期

#### `offscreenPageLimit` 的取值权衡

ViewPager2 内部使用 RecyclerView。默认值 `OFFSCREEN_PAGE_LIMIT_DEFAULT (-1)` 沿用 RecyclerView 的缓存策略，不保证固定保留多少个相邻页面。手动设置时，值必须大于等于 1；传入 0 会抛出 `IllegalArgumentException`。

设置为 `N` 后，当前页两侧各最多 N 个实际存在的页面会被创建并保留在 View 层级中。范围外的页面会从 View 层级移除，再按照 adapter / RecyclerView 规则在需要时重建或复用。增大这个值可能减少往返滑动时的 inflate 和 layout，也会增加 View、图片、Compose composition 和数据订阅所占用的内存与资源。

我们可以按下面的步骤对候选值做对照测试：

1. 用默认 `-1` 建立切换帧与内存基线；
2. 只测试业务能够长期承担内存开销的较小值；
3. 覆盖快速往返、跨多页、旋转、后台恢复和低内存；
4. 同时看 FrameTimeline、创建次数、PSS、GC 和数据请求；
5. 根据页面复杂度与设备层级决定，不按 Tab 总数套用固定值。

ViewPager2 的公开 API 不允许替换内部 `LayoutManager`。可调整的范围主要包括页面保留数量、页面构建开销、adapter 稳定 ID、数据预取和生命周期管理。

<!-- gracker-diagram: ch08-01-pager-retention-tradeoff -->
![ViewPager2 页面保留的成本交换](../../assets/diagrams/ch08/ch08-01-pager-retention-tradeoff.png)

图：offscreen limit 决定保留范围，收益与内存成本取决于页面复杂度。默认缓存保留几个相邻页并不固定。

#### FragmentStateAdapter 的可见生命周期

`FragmentStateAdapter` 通过 `setMaxLifecycle()` 限制各页面的最高生命周期状态：在 pager 空闲且宿主允许时，选中页的上限为 `RESUMED`，其他已添加页面的上限为 `STARTED`。这只是上限，实际状态还受宿主和 FragmentManager 限制。拖动、settling 时的选中位置不保证已立即完成生命周期更新。旧 ViewPager 方案里常用的 `Fragment.setUserVisibleHint()` 已废弃，旧 adapter 的 `BEHAVIOR_RESUME_ONLY_CURRENT_FRAGMENT` 也不属于 ViewPager2 API。

数据加载可以分为两件事：

- View 在 `STARTED` 时收集并渲染可见或即将可见的数据；
- Fragment 进入 `RESUMED` 时触发幂等的 `ensureLoaded()`，只启动尚未完成的业务加载。

加载状态交给 ViewModel，View 是否收集数据由生命周期决定。这里用 AndroidX Lifecycle 2.4.0 引入的 `repeatOnLifecycle`。在 `onViewCreated()` 里注册一次，View 的生命周期达到 `STARTED` 就收集状态，低于它就取消收集，回来后再启动。目标状态别用 `INITIALIZED`，否则会抛出 `IllegalArgumentException`。旧代码中的 `launchWhenStarted` 从 Lifecycle 2.6.0 起已废弃，它暂停协程时，上游仍可能消耗资源。

```kotlin
override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
    viewLifecycleOwner.lifecycleScope.launch {
        viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
            viewModel.uiState.collectLatest(::render)
        }
    }
}

override fun onResume() {
    super.onResume()
    viewModel.ensureLoaded()
}
```

`ensureLoaded()` 要能区分 Loading、Success、可重试 Error 和强制刷新，仅靠 Fragment 中的一个布尔成员表达不出这些状态。ViewModel 可以在同一 Fragment 重建 View 时保留状态；进程死亡后的恢复仍需要 SavedState 或持久化数据源。

<!-- gracker-diagram: ch08-01-pager-lifecycle-and-loading -->
![页面最大生命周期与加载状态](../../assets/diagrams/ch08/ch08-01-pager-lifecycle-and-loading.png)

图：最大生命周期不是当前状态保证；滑动期间要看 pager 状态。加载幂等与 UI 订阅分别管理，避免每次返回都重复请求。

页面可见性和数据加载要分别安排：相邻页面可能提前创建，把加载挂在 `onViewCreated()` 上，就可能让所有 Tab 的请求同时发生在当前交互期间。`onResume()` 里的刷新也要有条件，否则往返滑动会触发重复网络请求和列表更新。

#### 邻页预取的预算

`OnPageChangeCallback.onPageSelected()` 可以作为邻页数据预取的触发点，但它只提供当前选中位置；用户下一步会滑向哪一页，要结合前一个位置、页面顺序、网络类型、缓存新鲜度，以及用户是否已经停止滚动来推断。

预取结果需要：

- 与页面 key、账号和筛选条件绑定；
- 有容量和 TTL（存活时间）限制；
- 页面远离、查询变化或宿主销毁时可取消；
- 失败时不覆盖正常加载的错误处理；
- 避免和页面自己的首次请求重复；
- 在低内存或受限网络下可以关闭。

滑动动画期间应优先保证主线程和 RenderThread 获得资源。大量 JSON 解析、图片解码、DiffUtil 提交或 Compose 状态更新即使发生在 worker 中，也可能在提交结果时集中进入同一批帧。


#### adapter 数据变化带来的抖动

`FragmentStateAdapter` 默认将 item ID 与 position 绑定。动态增删或重排页面时，应按照文档实现稳定的 `getItemId()` 和 `containsItem()`，让同一业务页面在位置变化后仍保持身份。否则 Fragment 状态恢复和创建次数可能偏离业务预期。更新时应使用 `notifyItem*` 或可靠的差分通知，不要每次刷新都重建整个 ViewPager2 adapter。


### 点击响应：从输入到反馈帧

#### 从输入到 View 的路径

我们把触摸事件从设备到目标 View 的路径拆成以下步骤：

1. 内核 evdev（Linux 输入事件接口）上报触摸数据；
2. InputReader 读取数据、统一坐标和状态，并生成规范化的原生运动事件；
3. InputDispatcher 根据窗口、触摸焦点和策略选择目标；
4. InputChannel 将带序号的事件送到应用；
5. `ViewRootImpl.WindowInputEventReceiver` 将事件交给窗口输入阶段，普通触摸通常可直接进入 post-IME 路径；
6. DecorView / ViewGroup 执行 `dispatchTouchEvent()`、拦截和命中测试；
7. 目标 View 维护 pressed、长按和手势状态；
8. 合法点击在 `ACTION_UP` 后通过 `performClick()` 调用 listener（监听器）；
9. 输入处理收尾时回传 ACK；反馈帧经过遍历、渲染与合成才呈现。ACK、另行投递的点击回调和帧处理要分别定位。

上面这些平台步骤来自 `android-17.0.0_r1` 的 InputDispatcher、InputTransport、ViewRootImpl 和 View；驱动调度和 CPU 运行状态对应内核基线。每个阶段的时长都会受到触控采样、队列、刷新率和系统负载影响，判断时以 trace 实测为准。

`MotionEvent.getEventTime()` 和 `SystemClock.uptimeMillis()` 可以在应用内粗略比较事件采样时间和回调开始时间。`Choreographer.postFrameCallback()` 只表示帧回调发生；要定位软件路径上的 input-to-display（输入到显示）延迟时，应使用 Perfetto 的 Input 关联、FrameTimeline 和显示轨迹。

#### pressed 与 Ripple 的呈现条件

普通可点击 View 收到 `ACTION_DOWN` 后，是否立即进入 pressed 要看祖先容器。r1 的 `View.isInScrollingContainer()` 会沿父链检查 `shouldDelayChildPressedState()`。只要有一层返回 `true`，就先设为 prepressed，延后检查。否则可以立即设置 pressed。`ViewGroup` 默认返回 `true`，单凭容器实际上能否滚动是判断不了的。

如果还在 prepressed 阶段就抬手，合法轻触也可以在 `ACTION_UP` 补设 pressed。确认点击后通常会投递 `PerformClick`，投递失败时直接执行。即使 pressed 已经设置，`onClick()` 开始时也未必有一帧显示过按压态。

<!-- gracker-diagram: ch08-01-pressed-click-ack-boundaries -->
![按压态、PerformClick 与 ACK 分别追踪](../../assets/diagrams/ch08/ch08-01-pressed-click-ack-boundaries.png)

图：按压态、点击业务和输入 ACK 是不同信号。主线程或显示链路堵塞时，状态写入也可能尚未成为可见反馈。

Ripple 的初始状态更新依赖输入/UI 路径；支持硬件动画的实现可在 RenderThread 上继续动画，波纹推进落在哪个线程要分开看。主线程被长消息、同步 Binder、锁或停顿阻塞时，即使 pressed 状态已经写入，也可能错过下一帧。

一次点击可以有两个视觉终点：

- 输入确认：pressed、Ripple、选中态或按钮禁用已经呈现；
- 动作结果：导航页、保存成功、错误提示或可重试状态已经呈现。

页面应尽早显示操作已被接收，再让长任务在受控作用域中执行。在回调中同步查询数据库、调用 `SharedPreferences.commit()`、执行文件 I/O 或图片解码、等待锁或同步 Binder，都会推迟反馈帧。把函数标为 `suspend` 不会自动切换线程，仍应遵守数据源 API 的线程约定。

#### 自定义 View 的系统点击语义

无障碍服务发出的 `ACTION_CLICK` 是输入动作，标准可点击 View 会把它交给点击路径。有监听器时，`performClick()` 会请求播放点击音效，再调用 `OnClickListener`。音效能否播放还取决于 View 是否已挂到窗口、是否启用了音效。即使没有监听器，`performClick()` 也会发送 `TYPE_VIEW_CLICKED` 无障碍事件。自定义手势直接调用业务函数会绕过这些行为。

识别出合法单击后应调用 `performClick()`，覆盖 `performClick()` 时也要调用父实现。拖动、滑出 View 范围、长按、多指、pressed 清理和 `ACTION_CANCEL` 都需要由完整状态机或 `GestureDetector` 处理。若在每次 `ACTION_UP` 时都无条件调用业务函数，滚动和已取消的手势也可能被识别成点击。

能够使用标准 `Button`、可点击 View 或 Compose `clickable` 时，应保留组件自带的语义、触摸目标、键盘操作和无障碍支持。自定义 View 还要让触摸、键盘和无障碍动作进入同一个业务入口，避免三种输入方式维护各自不同的状态。

<!-- gracker-diagram: ch08-01-custom-view-click-semantics -->
![自定义点击保留统一语义入口](../../assets/diagrams/ch08/ch08-01-custom-view-click-semantics.png)

图：自定义手势状态机确认点击后进入 performClick；标准输入和辅助功能也应共享业务入口。已取消的手势要拦在提交之前。

#### 重复点击与业务状态

只设置固定点击间隔，可能误伤快速但合法的操作，也拦不住已经发往服务端的两个请求。更可靠的方案包括：


- 提交期间把按钮状态切为 Loading，并决定是否允许取消；
- 为创建、支付等操作使用业务幂等键，让服务端识别并拒绝同一次操作的重复提交；
- 导航前检查当前 destination 与生命周期状态；
- 列表操作按 item ID 隔离，避免全页面禁用；
- 失败后恢复按钮并给出明确重试入口；
- 仍需时间门限时使用单调时钟 `SystemClock.elapsedRealtime()`，并覆盖键盘与无障碍点击。


### 实时搜索：把等待、执行和过期结果分开

#### 搜索管线的四段延迟

我们先把一次“边输入边搜索”拆成四个阶段：

1. IME / TextField 把查询写入状态；
2. 归一化、debounce（等待输入短暂停顿）和重复值过滤；
3. 本地索引、数据库或网络执行；
4. 结果 Diff、列表布局和结果帧呈现。

去抖用一段等待换取更少的查询。计时时把这段等待单列出来，才看得出慢在等输入停下，还是慢在执行查询。等待期间可以显示 Loading，或先清空已经过期的旧结果。


#### Flow 管线的空查询与取消

下面的 ViewModel 片段假设页面正在订阅，数据源支持协作式取消。归一化后的新查询一到，`flatMapLatest` 就取消旧收集。空查询不等去抖时间，非空查询才等待。示例只展示等待与取消，结果归属校验要在提交 UI 时另做。

```kotlin
@OptIn(ExperimentalCoroutinesApi::class)
val searchState: StateFlow<SearchUiState> = query
    .map { it.trim() }
    .distinctUntilChanged()
    .flatMapLatest { value ->
        if (value.isEmpty()) {
            flowOf(SearchUiState.Empty)
        } else {
            flow<SearchUiState> {
                delay(searchDebounceMs)
                emitAll(repository.observeSearch(value))
            }
        }
    }
    .buffer(0)
    .stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(),
        initialValue = SearchUiState.Empty
    )
```

`distinctUntilChanged()` 只去掉相邻的相同值。以 `foo → bar → foo` 为例，如果收集到了三个值，最后的 `foo` 仍会进入等待。等满去抖时间才发起搜索，这通常符合用户重新选择查询的预期。如果需要缓存，应在 repository 中按照规范化 query、账号、筛选条件和数据版本建立 key。

把 `delay` 放在 `flatMapLatest` 内，新值一到就能取消旧的等待或收集。若改用 `debounce` 并把它放在 `flatMapLatest` 前面，新值要等去抖结束才能传下去，旧查询在这期间仍可能发出结果。示例用 `@OptIn` 启用 `flatMapLatest` 所需的 `ExperimentalCoroutinesApi`。如果还调用 `debounce`，也要处理 `FlowPreview` 标注。

`buffer(0)` 减少算子预先缓存的结果，但不会撤回已经交给 UI 的值。`SharingStarted.WhileSubscribed()` 默认也会保留上次状态，重新订阅时需校验状态所属查询。底层 Room、网络客户端或自定义数据源还需要支持协作式取消。服务器已经收到的请求仍可能继续执行。

若第一次和第三次都搜 `foo`，只比较查询文本仍可能接受第一次的旧结果。可以在输入变化时更新 generation（查询代次），让结果带回发起时的代次，提交 UI 前丢弃不匹配的结果。

<!-- gracker-diagram: ch08-01-search-cancellation-window -->
![取消作用域包住等待与查询](../../assets/diagrams/ch08/ch08-01-search-cancellation-window.png)

图：真实协程虚拟时间测试复现了旧查询在去抖期间发结果；把等待放入最新作用域后，新查询可立即取消旧收集。轨道无时间比例。

`searchDebounceMs` 没有适用于所有应用的固定值。内存索引可能完全不需要 debounce，远程补全则要结合打字节奏、请求成本和服务端限流选择。应根据输入到反馈的延迟、请求数、取消率、结果呈现分布和用户完成率调整参数。

#### 按键帧里的索引与缓存

- Room / SQLite 查询应使用索引，并限制返回列和首批结果数量；
- 拼音、首字母或全文索引在数据变化时增量更新，不在每次按键时全量转换；
- 大列表 Diff 可以在 worker 中计算，但提交阶段仍要观察主线程和布局开销；
- 内存缓存设置容量，持久缓存设置数据版本与过期规则；
- 热门查询预取受网络、账号、隐私和存储预算约束；
- 页面退出或查询变化时取消预取和图片工作；
- 错误、离线和空结果属于不同 UI 状态，旧列表要与新查询的结果区分开。

搜索结果呈现时，键盘、焦点和无障碍播报也会影响响应。大量结果一次性触发布局和 accessibility event，可能出现网络请求很快、界面更新却仍然迟缓的情况。

<!-- gracker-diagram: ch08-01-search-result-generation -->
![搜索结果防过期覆盖与缓存隔离](../../assets/diagrams/ch08/ch08-01-search-result-generation.png)

图：取消减少无用工作，generation 防止过期回调或已缓存状态误盖新页面。提交成本仍应纳入反馈帧。

### Deep Link（外部链接进入应用的路径）的路由与耗时

Android 12（API 31）起，普通 HTTP(S) Intent 只有在应用获准处理该域名时，才会默认路由到应用，否则通常交给默认浏览器。自有域名应配置并验证 App Links，同时检查用户的默认打开设置。同一过滤器里的多个 `<data>` 会合并属性。若多个 Activity 都能处理同一个已验证链接，系统也不保证选中哪一个。我们先把实际入口确认下来，再比较启动耗时。

Deep Link 入口可能命中存活进程，也可能触发完整冷启动。优化时要覆盖：

- URI 解析和安全校验应限制输入长度，并且只执行内存中的快速操作；
- 直接创建能展示目标内容的宿主，减少只负责转发的 Activity；
- 缺少登录认证时保存规范化后的 route，在登录后恢复，不要重复解析不可信 URI；
- 目标内容未到时先展示合法占位、缓存或错误状态；
- Intent 通过 `onCreate()` 与 `onNewIntent()` 进入时采用同一条幂等路由；
- App Link 验证失败、无网络、非法参数和不存在内容都有稳定退路；
- Back / Up 栈符合外部进入时的导航预期。

下面的命令发起一次 Deep Link 启动，并通过 `-W` 等待 Activity 启动结果：


```bash
adb shell am start \
  -W \
  -a android.intent.action.VIEW \
  -d 'https://www.example.com/items/42' \
  com.example.app
```

命令末尾指定了目标包，只能验证该包能否处理链接。去掉包名再执行，并从真实外部入口打开同一个 URI，才能检查默认路由。冷、温启动分组测。若链接只是在已有页面触发 `onNewIntent()`，就用 Perfetto 对齐路由、内容就绪和目标帧，别把 `-W` 返回当成内容已呈现。用 Macrobenchmark 重复测试时，启动指标与页面内的自定义区间也分开记。[来源: Android Developers《Create Deep Links》《Capture Macrobenchmark metrics》；AOSP `android-17.0.0_r1`，`ActivityThread.handleNewIntent()`、`ActivityManagerShellCommand` 的 `-W` 分支]

<!-- gracker-diagram: ch08-01-deep-link-route-and-ready -->
![Deep Link 路由、认证与目标内容](../../assets/diagrams/ch08/ch08-01-deep-link-route-and-ready.png)

图：Android 12+ HTTP(S) 默认路由受域名验证影响；路由正确性、冷暖启动与内容就绪应分段计时。

### Widget 点击：从宿主进程进入应用

App Widget 的 View 实际显示在 Launcher 等宿主进程中，界面由应用提供的 `RemoteViews` 跨进程描述。点击通常触发应用预先创建的 `PendingIntent`，因此会经过宿主、系统和目标组件；应用进程不存在时还会包含一次冷启动。

用于打开页面的 Widget 点击，应尽量使用直接指向目标 Activity 的 `PendingIntent.getActivity()`。从 Android 12 开始，Launcher 可以为这种直接启动提供专用转场；如果先进入 `BroadcastReceiver` 或 Service，再通过 trampoline 跳转到 Activity，这套动画就用不上了。

下面的代码为每个 Widget 实例创建身份不同且不可变的页面 `PendingIntent`：

```kotlin
val intent = Intent(context, DetailActivity::class.java)
    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    .setData("example://widget/$widgetId".toUri())
    .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)

val pendingIntent = PendingIntent.getActivity(
    context,
    widgetId,
    intent,
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
)

remoteViews.setOnClickPendingIntent(R.id.widget_root, pendingIntent)
```

`PendingIntent.getActivity()` 从现有 Activity 上下文之外启动目标，按 API 约定要给 Intent 加 `FLAG_ACTIVITY_NEW_TASK`。示例用 `requestCode` 和 data URI 区分实例。只改 extras 不会改变身份。面向 Android 12（targetSdk 31）及以上时必须显式指定可变性。这里不需要宿主补填内容，所以选 `FLAG_IMMUTABLE`，创建方仍能用 `FLAG_UPDATE_CURRENT` 更新 extras。Widget 以 `@android:id/background` 标识转场背景，Android 12 以前会忽略这个标识。

<!-- gracker-diagram: ch08-01-widget-host-pending-intent -->
![Widget 宿主与 PendingIntent 启动链](../../assets/diagrams/ch08/ch08-01-widget-host-pending-intent.png)

图：Widget 界面在宿主进程。多实例应有不同动作身份，直接 Activity PendingIntent 可使用支持的启动转场。

切换开关或执行轻量命令时，可以把 `PendingIntent` 指向 Receiver。`onReceive()` 应尽快返回：先提交 Widget 状态更新请求（宿主还需渲染才可见），再把可延迟工作交给受约束的后台机制。长时间网络请求要放到 Receiver 之外。还要分别测试应用进程存活、进程不存在、设备锁定、Widget 多实例，以及目标页面已经位于 Task 中的情况。

如果按钮点完只改文字或可见性，可以在首次完整更新后用 `partiallyUpdateAppWidget()`。替换图片时改用 `updateAppWidget()` 完整更新，避免旧图片分配留在合并后的 `RemoteViews` 里。r1 对普通应用（targetSdk ≤ 37）检查位图缓存用量：位图本身超限会抛 `IllegalArgumentException`，只有合并 Icon 后才超限则记警告。遇到点击后内容不变，先查更新是否被拒绝，再查宿主渲染。[来源: Android Developers《Create an advanced widget》；r1 `AppWidgetServiceImpl.ensureWidgetViewsMemoryLimitLocked()`]

### 用 Perfetto 和基准把场景关联起来

#### Trace 里的四类信息

1. **Input**：事件何时进入系统、何时送到应用，以及应用何时完成处理。
2. **Main thread / Binder**：回调前排队、同步调用、锁、I/O、类加载和生命周期。
3. **FrameTimeline**：在受支持的窗口路径中核对候选 intended frame（原计划承载反馈的帧）的 expected / actual timeline 和 jank type，判断迟交来自 App 还是 SurfaceFlinger；再结合业务状态、窗口/图层与采用的 buffer 确认是否包含这次更新。SurfaceView 内容另查独立 Surface 的呈现。
4. **Business state**：页面、Tab、点击动作或搜索结果何时达到定义的可用状态。

自定义 slice 应使用稳定名称，例如 `Navigation.Detail`、`Tab.Select`、`Search.Query`。使用 `androidx.tracing.trace` 或 try / finally，确保发生异常时也能结束 section。不要把 URI、query、用户 ID 或 item ID 直接拼进 slice 名，以免大量不同取值形成高基数数据，并把敏感信息写入 trace。

Macrobenchmark 可用 UI Automator 重复点击、滑动和输入。点击后只等 `waitForIdle()` 可能过早或过晚，应等待明确的页面节点或业务完成标记。API 31 起可查看 `FrameTimingMetric` 输出的 `frameOverrunMs`，正值表示错过帧期限。自定义区间可用实验性的 `TraceSectionMetric`，前提是应用实际写入了匹配的标记。要匹配 Compose 自动生成的切片，还需要开启 composition tracing。

用电量充足的真机，目标应用要可分析（`profileable`）、不可调试，尽量接近 release。按官方指南，目标应用应包含 1.3 或更高版本的 `ProfileInstaller`，供基准工具采集、重置 Profile 和清理着色器缓存。固定入口、数据、动画、编译状态和设备。

`StartupMode.COLD` 会在 `setupBlock` 和 `measureBlock` 之间杀掉应用进程，准备好的数据靠内存是留不住的。需要保留进程时可改用 `StartupMode.WARM`，这时记录的是温启动。Android 14（API 34）以前，基准库要完全重置编译状态就得重装 APK。若自行管理编译，可用 `CompilationMode.Ignore`，并记录实际编译条件。


#### 响应回归看分布与失败

页面切换和搜索都可能因为缓存是否命中而形成双峰分布，也就是快速和慢速样本各聚成一组。报告至少应按冷 / 温数据、入口、设备、Android 版本和网络条件分组，并同时记录：

- 输入到首个反馈帧；
- 输入到业务内容；
- 慢帧与冻结帧比例；
- 请求数、取消率、缓存命中率；
- 超时、空态、错误和降级比例；
- 样本量以及 P50、P90 / P95。

少量但很慢的长尾样本，平均值描述不了。阈值应来自产品场景和设备基线；RAIL 可以作为 Web 交互的参考，各 Android 设备的硬门槛要按自己的基线定。


### 平台改动与进入内核分析的时机

Android 17 会为 targetSdk 37 的应用默认启用 lock-free（无锁） `MessageQueue`。它可能减少消息生产者和 Looper 之间的锁竞争，也会让通过反射读取 `mMessages` 或调用私有方法的旧监控失效。新实现为二进制兼容保留了 `mMessages` 字段，但它恒为 `null`。反射读到空值时，队列里有没有待处理消息，要改用公开 trace、FrameTimeline 和测试 API 来看。页面切换和点击监控按这条路线迁移。队列实现发生变化后，仍需进行应用侧对照测量。

[官方迁移指南](https://developer.android.com/about/versions/17/changes/messagequeue) 还要求更新依赖旧队列实现的测试工具：Espresso 使用 3.7.0 或更新版本，Robolectric 使用 4.17 或更新版本，并将 `@LooperMode(LEGACY)` 迁到 `@LooperMode(PAUSED)`。在 debuggable 应用上，可用 `adb shell am compat enable USE_NEW_MESSAGEQUEUE com.example.app` 提前启用新实现，用 `disable` 做关闭该变更的对照，最后用 `adb shell am compat reset USE_NEW_MESSAGEQUEUE com.example.app` 恢复默认。每次切换后重新启动应用。r1 的 `CombinedMessageQueue` 和 `CombinedDeliMessageQueue` 源码还检查 `useConcurrentMessageQueueInApps()` 等条件。强制关闭一个兼容变更，单凭这一点还证明不了当前构建已切回旧队列。

[Android 16 QPR2 Beta 发布说明](https://developer.android.com/about/versions/16/qpr2/release-notes) 列出了 generational Concurrent Mark-Compact GC。该资料对应预发布版本，仍包含稳定性与兼容性提醒。具体设备使用的 collector 要核对 ART/Mainline 版本与开关，系统大版本只是其中一个条件。分析点击或切换附近的 GC slice 时，应检查对象分配速率、堆状态和 collector 事件，再测量停顿及 CPU 时间分布。平台版本本身说明不了固定收益。[来源: Android 16 QPR2 Beta 发布说明，More efficient garbage collection]

线程长时间处于 runnable（可运行但未获得 CPU）、频繁被抢占、CPU frequency 不足、input driver 延迟或 I/O wait 等现象，是继续进入 `android17-6.18-2026-06_r6` 分析调度和驱动的线索。Activity、View、InputDispatcher、MessageQueue 和配置变更的判断，仍以篇首的平台源码基线为准。


### 场景审计清单

#### 页面与 Tab

- 记录输入、导航调用、目标首帧和内容可用四个时间点。
- 区分目标进程、Activity 和 Fragment 是否已经存在。
- 检查目标 UI 创建、同步数据、转场和结果提交。
- Fragment 事务启用 reordering，并避免只为追求速度而使用 `commitNow()`。
- 对 ViewPager2 默认缓存和候选 offscreen limit 进行帧与内存对照。
- 数据加载幂等、可取消，并与 View 生命周期分离。
- 覆盖返回栈、配置变化、进程重建和动态 Tab。

#### 点击与搜索

- 检查事件到 callback 的主线程排队。
- 确认 pressed / Ripple 或业务状态能在回调快速返回后完成绘制。
- 自定义 View 通过 `performClick()` 保留无障碍语义。
- 用业务状态和幂等保护重复提交。
- 搜索把 debounce、执行、结果渲染分别计时。
- 空查询立即清理，取消旧查询，按 generation 拦截迟到的结果。
- 索引、Diff、图片和 accessibility 更新都纳入结果帧分析。

#### 外部入口

- Deep Link 同时测试冷启动、温启动、`onNewIntent()` 和非法参数。
- 自有域名检查 App Link 验证和 Android 12+ 路由。
- Widget 直达 Activity，避免 Broadcast / Service trampoline。
- 测试 PendingIntent 身份、可变性设置、多实例和返回栈。
- 外部入口分别记录目标页首帧和内容可用时间；触发应用启动时，另查 TTID 和应用上报的 TTFD。[来源: Android Developers《App startup time》]

## 案例：时间线、优化动作与收益边界

案例分析应保留原始时间线、关键依赖和对照结果，避免只记录修改动作。

下面我们用四个案例检验前文分析响应时间、启动流程和交互路径的方法。资料只采用 Android 官方内容或相关团队发布的一手复盘。二手转述、来源追溯不到的公司数据，以及根据零散信息拼出的毫秒数，都不进入结论。

公开资料经常只披露相对变化。遇到这种情况，表格会把优化前的数值归一化为 1.00，再按照报告中的比例换算优化后数值。例如，“耗时降低 20%”记为 1.00 → 0.80。归一化值没有秒或毫秒单位，也不表示原报告中存在未公开的绝对值。

阅读案例前，我们要分清几类数字各自怎么统计：

- 启动耗时、页面 Time to Interactive（TTI，可交互时间）和点击后的可见反馈使用不同的起止点；TTID 止于首帧显示，TTFD 止于应用声明主要内容已经就绪。
- P50、P90、P95 表示第 50、90、95 百分位，横向比较前先确认各自的统计条件。
- 实验室 Macrobenchmark、线上 Android Vitals 和产品转化率回答的问题不同。
- 一项发布同时带有 R8、Baseline Profiles 或 UI 重写时，只能报告组合结果，除非原团队做过单变量实验。

这些生产案例形成于不同年份，保留历史数据是为了分析优化方法；把结论迁移到当前平台时，仍以篇首的统一基线为准。

### 案例一：Reddit 用分页面 CUJ 改善冷启动与页面切换

#### 优化前数据

CUJ（Critical User Journey，关键用户旅程）指的是一条典型用户操作路径，可以重复执行和测量。Reddit 没有公开启动耗时的绝对毫秒数。团队在 2024 年发布的案例中说明，他们已经进行过多轮性能优化，容易处理的问题大多已经解决，仍需继续降低启动、页面加载和滚动开销。团队按页面维护性能指标，并结合地域和设备档位观察线上表现。

全局启动指标仍有价值，但单个页面的问题可能被总体分布掩盖。Reddit 为五条高频用户路径维护 Baseline Profile：

- 首页 Feed 滚动
- 登录
- 全屏视频播放器启动
- subreddit 之间的导航与 Feed 滚动
- 聊天

公开资料没有给出这些路径启用前的绝对值，因此本案例使用每项实验自己的基线 1.00 表示优化前状态。

#### 分析过程

团队将“启动后用户会做什么”定义成可执行的 CUJ，从而覆盖三个阶段：进程和首页的冷启动、社区之间的页面加载，以及页面显示后的滚动帧质量。

首页 Feed、社区 Feed 和登录路径执行的热点代码不同。按页面看指标，低频路径的变化才不容易被高频样本淹没。团队把 Profile 生成接入 CI，每次发布自动重新生成，减少规则与实际代码脱节的机会。

Reddit 同期还启用了 R8 full mode（完整优化模式），并升级、重写了部分 Compose UI。官方文章将若干全局指标归为整个性能计划的结果。哪些百分比算 Baseline Profile 的独立收益，要按下表的归因列分开看。

#### 优化手段

2024 年的报告记录了这些做法：

1. 结合页面指标、地域与设备档位选择关键路径。
2. 为五条 CUJ 构建 Baseline Profile，接入 CI 后随版本更新。
3. 启用 R8 full mode，尽量把 R8 与 Compose 升级分开发布、分别观察。

[后续基准](https://developer.android.com/blog/posts/how-reddit-used-the-r8-optimizer-for-high-impact-performance-improvements?hl=en) 才详细说明了 Macrobenchmark 的对照方法：用 UI Automator 打开应用、向下滚动三次再向上滚动，比较未优化版本和同时使用 R8、Baseline Profiles、Startup Profiles 的版本。这组组合实验倒推不出前一份报告里每项工具的独立收益。


Baseline Profile 可以让 ART 在安装或后台优化阶段优先编译已标记的热点方法，从而减少关键路径上的解释执行和 JIT（运行时即时编译）。I/O、锁等待或低效布局仍在原地，页面指标还要结合 Perfetto 和帧数据分析。

采集 Profile 的构建与最终 release 构建要分开。[官方概览](https://developer.android.com/topic/performance/baselineprofiles/overview) 要求采集变体关闭 R8 混淆和优化（`isMinifyEnabled = false`），Baseline Profile Gradle plugin 会处理这项配置。最终 release 则启用 R8（`isMinifyEnabled = true`），由 R8 重写规则，使其匹配优化后的代码。生成后应检查文本 Profile，确认类名和方法名仍为未混淆形式。后文 release 开启优化的要求不适用于采集变体。

安装渠道也会改变 Profile 的生效时间。非 Google Play 渠道可能不支持安装时使用 Baseline Profile。若渠道不支持，至少要等后台 dexopt 执行后才可能受益。Play 的 internal app sharing（内部应用分享）不支持 Baseline Profile，internal testing track（内部测试轨道）则支持。做前后对照时，应固定分发、安装和编译条件，确认 Profile 已参与编译。APK 里带着 Profile，离首启受益还隔着安装渠道和编译这一步。[来源: Baseline Profiles 官方概览的 Known issues 小节]

#### 优化后数据

以下数字均来自 Reddit 与 Android Developers 联合发布的 [2024 年案例](https://android-developers.googleblog.com/2024/12/reddit-improved-app-startup-speed-using-baseline-profiles-r8.html)。

| 范围 | 指标 | 优化前（归一化） | 优化后（归一化） | 原文披露的变化 | 归因边界 |
|---|---:|---:|---:|---:|---|
| 首个 Feed Profile 的早期基准 | 启动耗时中位数 | 1.00 | 0.49 | 降低 51% | 首个 Feed Profile 的早期基准，处在 Profile/R8 组合计划中；未公开单变量对照 |
| 首页 Feed | P95 frozen frames | 1.00 | 0.64 | 降低 36% | 原文归到首页 Feed Profile |
| 社区 Feed | P90 TTI | 1.00 | 0.88 | 改善 12% | 原文归到社区 Feed Profile |
| 社区 Feed | P90 time to first draw | 1.00 | 0.78 | 降低 22% | 原文归到社区 Feed Profile |
| 滚动 | P90 slow frames | 1.00 | 0.88 | 降低 12% | 原文按 Reddit 滚动报告，未单列页面 |
| App 全局 | 冷启动 | 1.00 | 0.80 | 改善 20% | Profile/R8 段落的整体结果，Compose 后续升级另报 |

51% 是首个 Feed Profile 早期基准中启动耗时中位数的改善，20% 是全局冷启动的改善，两者的统计方式不同。


#### 投入产出比

所引 2024 年一手文章披露了冷启动与页面切换分位数下降，以及 Profile 随版本重复生成的做法，还提到为单条路径接入 Profile 的周转时间，但没有给出整个项目的人天、服务器费用和每项工具的独立收益。本地评估时，应把 Profile 生成、基准设备维护、失败用例修复和发布观察都计入投入，实施周期按自己的工程量估算。[来源: Reddit 与 Android Developers 的 2024 年案例，见本节“优化后数据”链接]

#### 可迁移的做法

首页包含多个入口时，只录“启动到首页”并不够。列表到详情、Tab 切换、搜索结果和深链入口可以分别建立 CUJ。启动样本看 TTID 和有上报的 TTFD。应用内切换页面时，从导航动作量到目标页可交互，再看这段时间的帧表现。不要把一次 Tab 切换也算成应用启动。[来源: Android Developers《App startup time》及《Capture Macrobenchmark metrics》的 StartupTimingMetric、FrameTimingMetric 小节]

Profile 覆盖的操作应代表稳定、高频的真实用户路径；纳入大量低频分支会增加编译成本，也会降低热点集合的集中度。

### 案例二：Gmail Wear OS 用 Perfetto 找到 CPU 争用

#### 优化前数据

Gmail Wear OS 团队公开了诊断步骤和相对收益，但没有披露优化前的毫秒数、设备型号或投入人天。优化前的 Perfetto trace 显示，测试使用的 Wear OS 设备只有两个 CPU，启动期间主线程有较多 Runnable 时间。加载动画、系统工作和应用初始化会争用有限的 CPU 时间。

案例中的 `Android App Startups` 轨道止于首帧，对应 TTID。即使应用调用了 `reportFullyDrawn()`，这条轨道也不会自动延长到 TTFD。分析完整内容可用时间时，需要在 Perfetto 中另外找到 `reportFullyDrawn()` 标记。

#### 分析过程

官方 [Gmail Wear OS 启动案例](https://developer.android.com/topic/performance/appstartup/case-study-gmail-wear) 给出一条可复用的排查顺序：

1. 在 Perfetto 中固定显示 `Android App Startups`、应用主线程状态和主线程 tracepoint（代码埋入的跟踪点）。
2. 比较主线程 `Running` 与 `Runnable` 的时间。`Runnable` 表示线程已可运行却暂时没有获得 CPU；占比偏高时继续检查 CPU 争用。
3. 查看 `bindApplication` 附近的 `OpenDexFilesFromOat*`，判断读取 OAT / DEX 和代码体积是否占用了启动时间窗口。
4. 沿 `binder transaction` 找到 `system_server` 的 reply（回复）线程，再查看它是否处于 `Runnable (Preempted)`，也就是可运行但刚被其他线程抢占。
5. 检查首帧前后的 JIT 线程。案例中首帧前的 JIT 很少，但 `Application creation` 附近仍有后台 JIT 活动，说明 Profile 的录制范围可以延伸到页面达到可用状态。

我们按这套步骤进一步判断“主线程没有执行”的原因究竟是等待 Binder、等待调度、等待 I/O，还是 CPU 被应用自己的动画和工作线程占用。只看主线程方法栈，很难完整区分这几种情况。

<!-- gracker-diagram: ch08-01-gmail-runnable-contention -->
![Gmail Wear OS 的可运行等待与 CPU 争用](../../assets/diagrams/ch08/ch08-01-gmail-runnable-contention.png)

图：概念轨道区分主线程 Runnable 与阻塞等待 Binder：等待回复时，延迟可能来自对端线程未获 CPU。条宽不是案例原始数据，Runnable 之外还有别的“未执行”状态。

#### 优化手段

团队做了两组改动，原文分别报告收益：

- 将加载 spinner（旋转指示器）换成静态图片，并延长启动画面的显示时间，推迟第二阶段的 shimmer 动画，让启动阶段减少持续动画，把更多 CPU 时间留给应用主线程和系统服务。
- 启用 R8 对 Baseline Profile 的重写，使代码缩减、重命名后 Profile 仍能对应优化后的程序结构。官方案例注明这项能力要求 AGP 8.2 或更高版本。

延长启动画面不是通用优化手段。这个案例减少的是双核 Wear OS 设备启动期间的动画争用；手机、不同 UI 状态或没有 CPU 争用的应用都应重新测量。如果没有减少争用，单纯延长启动画面反而可能让用户等得更久。

#### 优化后数据

| 实验 | 指标 | 优化前（归一化） | 优化后（归一化） | 原文披露的变化 |
|---|---:|---:|---:|---:|
| 静态加载图 + 延长启动画面以推迟 shimmer | 启动延迟 | 1.00 | 0.50 | 改善 50% |
| R8 重写 Baseline Profile | 启动延迟 | 1.00 | 0.80 | 改善 20% |

两行来自不同改动，官方资料也没有说明它们是否基于同一版本、是否串行叠加。能引用的只有各自一行，“合计改善 70%”推不出来，把 0.50 与 0.80 相乘当成最终值，同样没有依据。


#### 投入产出比

团队没有披露工期。从公开信息看，UI 修改和构建配置涉及的代码范围较小；但采集可比较的 trace、维护 Wear OS 设备组合、执行 A/B 测试和验证视觉状态仍需要工程投入。

这个案例的诊断结论是：主线程方法执行时长不足以解释全部启动延迟，还要沿 DEX、Binder、调度和 JIT 继续核对。主线程本身可能仍有可优化的工作。资源有限的团队可以借此少做没有依据的重构。

### 案例三：Disney+ 清理旧 R8 默认规则

#### 优化前数据

Disney+ 的案例没有披露业务规模、DRM 初始化、播放器加载或启动绝对耗时。公开材料只有构建配置和上线后的相对结果，未发布的启动路径细节也就无从补充。

团队检查 R8 配置时发现，项目使用的默认规则文件带入了 `-dontoptimize`。旧文件 `proguard-android.txt` 包含这条指令，会让 R8 跳过代码优化步骤。因此 release 构建即使开启了重命名或代码缩减，方法内联、类合并这些优化是否生效，还要看实际使用的规则文件。

#### 分析过程

这个问题涉及五个配置面：


- `isMinifyEnabled` 控制 release 变体是否运行代码缩减和优化流程。
- `isShrinkResources` 控制资源缩减。
- `proguard-android.txt` 是旧默认规则集，其中的 `-dontoptimize` 会关闭代码优化。
- `proguard-android-optimize.txt` 是当前推荐的优化规则入口。
- 从 AGP 8.0 开始，R8 full mode 默认开启；历史项目仍可能在 `gradle.properties` 中保留 `android.enableR8.fullMode=false`。从 AGP 9.0 开始，不再支持 `getDefaultProguardFile("proguard-android.txt")`。


文件名、Gradle 属性和 keep rules（保留规则）需要分别检查。只替换规则文件却保留 `fullMode=false`，或者使用优化文件后又通过宽泛的 keep rules 保留大量代码，都可能削弱收益。

#### 优化手段

Disney+ 将 `proguard-android.txt` 替换为 `proguard-android-optimize.txt`。当前项目照做时还应完成这些验证：

1. 删除历史 compat mode 开关。
2. 在 release 变体开启代码缩减和资源缩减。
3. 重点检查反射、序列化、JNI、动态类加载和依赖注入相关的 keep rules。
4. 对优化前后构建运行同一套 Macrobenchmark 和端到端测试。
5. 分阶段发布，并同时观察启动分位、user-perceived ANR、崩溃和功能成功率。

R8 会删除、重命名、移动或合并程序元素。测试只覆盖应用能否启动还不够，低频反射入口、native 注册和按名称加载的类也要纳入回归测试。如果还要用其他工具改写 R8 输出的 DEX，需重新检查代码布局和 Baseline Profile 是否仍然有效。

#### 优化后数据

数据来自 Android Developers 发布的 [R8 与 Disney+ 案例](https://developer.android.com/blog/posts/use-r8-to-shrink-optimize-and-fast-track-your-app?hl=en)。

| 指标 | 优化前（归一化） | 优化后（归一化） | 原文披露的变化 |
|---|---:|---:|---:|
| App 启动 | 未披露绝对值 | 不作精确耗时比换算 | 原文：30% faster app startup |
| user-perceived ANR | 1.00 | 0.75 | 减少 25% |

第一行保留原文的 faster 表述。“速度提高 30%”与“耗时降低 30%”在数学上不同，原文不足以判定 0.70 或 1/1.30 的精确耗时比。第二行只换算原文的 “25% fewer user-perceived ANRs”，没有把它改写成日活用户占比下降 25% 或下降 25 个百分点。原文只说明新版本发布后观察到这两项变化，没有公开 ANR 类型分布，也没有给出各项 R8 优化分别贡献了多少。现有数据只能支持配置变更与生产指标同向变化这一层结论。


#### 投入产出比

官方没有披露 Disney+ 的工期和人力，数值化 ROI（投资回报率）算不出来。配置改动看起来很小，发布风险却取决于代码库中的反射、JNI 和历史 keep rules。大型应用可能需要投入较多时间清理规则并补齐测试。

评估这类工作时，成本应包括规则检查、自动化测试、灰度发布、崩溃反混淆和回滚准备。产出应同时记录启动耗时和 ANR。单看包体积，会漏掉这两项主要目标。完成配置迁移后，依赖升级时还要检查新增的 consumer rules（库随包提供的消费者规则）。

### 案例四：Duolingo 缩短点击后的可见等待

#### 优化前数据

Duolingo 围绕三条产品路径开展性能实验：打开应用、开始一次学习和结束一次学习。团队发布的 [Android 性能复盘](https://blog.duolingo.com/android-app-performance/) 说明，课程结束时需要提交本次学习数据，并获取广告、奖励等后续页面信息。旧流程在所有这些工作完成前一直显示全屏加载指示器。

这个案例关心的是点击后多久能看到课程完成反馈。团队没有给出按钮按压态出现的时刻或输入到首帧的绝对耗时，也没有证明后端请求本身变快。

#### 分析过程

团队使用 trace marker（自定义跟踪标记）、系统 trace 和 Perfetto 检查用户路径，重点观察两类区间：

- 主线程空闲，但 UI 必须等待后台 I/O 或网络结果才能继续。
- 主线程长时间执行，导致 frozen frame 或 ANR 风险。

课程结束属于第一类。旧流程的继续条件是“全部后续数据都已准备完成”，但下一步固定会展示 Session Complete 页面。因此我们可以把状态分成两步：课程在本地结束后立即显示完成反馈，数据提交和后续页面准备继续在后台进行。

这种处理要求产品语义允许提前反馈。如果操作涉及不可逆支付、必须等待服务器确认，或可能失败的安全动作，“已完成”就要留到成功条件成立之后再显示。即使允许 optimistic feedback（基于本地状态提前反馈），也要定义重试、离线持久化、失败提示和进程死亡后的恢复方式。

#### 优化手段

新流程在用户点击 `continue` 后立即显示烟花、动画和 `Session Complete` 文案，同时在后台提交数据并准备后续页面。它改变的是可见状态的先后顺序，并未声称整个网络事务变得更快。

<!-- gracker-diagram: ch08-01-duolingo-feedback-order -->
![Duolingo 调整可见反馈与后台工作的顺序](../../assets/diagrams/ch08/ch08-01-duolingo-feedback-order.png)

图：案例降低的是有意义反馈前的感知等待，不证明网络更快。轨道只对比依赖关系，后台条宽相同也不表示实测耗时相同。

[推断] 工程上可分别记录以下里程碑，这是一种本地测量设计，不是 Duolingo 公布的原始 marker：

- `input_received`：应用接收到该输入，另行记录业务点击回调起点。
- `feedback_submitted`：反馈状态对应的帧已提交，尚不证明可见。
- `feedback_presented`：对照窗口/图层和帧记录复核过，反馈帧已经呈现。
- `operation_durably_queued`：业务操作已写入可恢复的本地可靠队列，仍可能未到服务端。
- `operation_server_confirmed`：服务端确认成功。

可见点击响应量到 `feedback_presented`；本地持久化与服务端确认分别统计，各记各的，别并成同一个“已提交成功”。业务允许哪一阶段展示何种反馈，要由状态语义决定。

<!-- gracker-diagram: ch08-01-feedback-durability-confirmation -->
![反馈呈现、本地持久化与服务端确认](../../assets/diagrams/ch08/ch08-01-feedback-durability-confirmation.png)

图：按这个案例设计测量时，要把提交帧和画面呈现分开记。本地可靠入队后，还得等服务器确认，才能判断提交是否成功。

#### 优化后数据

| 指标 | 优化前（归一化） | 优化后（归一化） | 原文披露的变化 |
|---|---:|---:|---:|
| 感知到的 session end 延迟 | 1.00 | 不高于 0.40 | 原文 60%+ 降幅 |
| 服务端提交耗时 | 未披露 | 未披露 | 不能从案例推断 |
| DAU 与完成 session 数 | 未披露 | 上升 | 原文只给定性结果 |

2024 年，Duolingo 团队为 Android 性能计划做了至少 200 个 A/B 实验。只看入门设备，应用打开转化率从 91% 提高到 94.7%，启动等待至少 5 秒的用户占比从 39% 降到 8%。这两项是整个计划的结果，课程结束时的反馈改动只是其中一项。


#### 投入产出比

Duolingo 没有公开这项改动投入的人天。案例确认感知等待下降 60% 以上，并报告 DAU（日活跃用户数）和完成 session 数上升，但没有给出这项实验独立贡献的用户数。

评估 ROI 时要同时检查两方面：用户更早看到有意义反馈后，路径转化率如何变化。为后台任务失败、重试和状态恢复新增了多少实现成本。只移动动画而不保证业务状态可靠，会让延迟问题转变为数据一致性问题。

#### 可迁移的做法

点击后存在躲不开的耗时任务时，应先找出用户能够看到的最早可信反馈。常见选择包括按钮状态变化、操作已接收提示、本地结果预览或可取消的进行中状态。反馈必须符合当前业务事实，并且有机会在下一帧绘制。`onClick` 中的同步 I/O、锁等待或大量计算仍应移出主线程。

### 四个案例放在一起怎么看

| 案例 | 覆盖场景 | 主要证据 | 改动位置 | 结果边界 |
|---|---|---|---|---|
| Reddit | 冷启动、页面切换、滚动 | 页面级指标、后续组合基准 | Baseline Profile、R8、UI 演进 | 特定 CUJ 与全局指标分开 |
| Gmail Wear OS | 应用启动 | Perfetto、线程状态、Binder/JIT 轨道 | 加载 UI、Profile 重写 | 两项收益不可相加 |
| Disney+ | 应用启动、用户可感知 ANR | 新旧 release 生产对照 | R8 默认规则 | 无绝对耗时与工期 |
| Duolingo | 点击响应 | trace、A/B 测试、产品转化 | 反馈状态与后台任务顺序 | 感知延迟不等于事务耗时 |

这些案例没有给出适用于所有应用的固定优化顺序，但做法相似，我们可以直接复用：先定义用户路径和起止点，再用 trace 判断瓶颈位于 CPU、调度、I/O、Binder、编译还是绘制，尽量一次只改变一个因素，最后按相同的统计条件比较前后版本。

#### 实验记录模板

每次响应速度优化至少记录这些字段：

| 字段 | 要回答的问题 |
|---|---|
| CUJ | 用户从哪个动作开始，到哪个可见或可交互状态结束？ |
| 指标定义 | TTID、TTFD、页面 TTI、点击到反馈或事务完成中的哪一个？ |
| 样本 | 设备档位、系统版本、刷新率、温度、网络与登录状态是否一致？ |
| 基线 | 优化前的 P50、P90、P95、样本量和构建版本是什么？ |
| Trace 证据 | 时间花在 Running、Runnable、Sleep、Binder、I/O、JIT 还是帧处理路径？ |
| 变量 | 改了哪些内容，能否和其他变更隔离？ |
| 结果 | 实验室与线上指标是否同向，置信区间和异常样本如何？ |
| 成本 | 开发、测试、CI、设备、发布观察和维护分别花了多少？ |
| 风险 | 功能成功率、崩溃、ANR、功耗、内存和数据一致性是否回退？ |
| 守门 | 使用什么阈值阻止后续版本出现性能回退？ |

Macrobenchmark 适合建立可重复的启动和交互基准，[官方概览](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview) 说明了可测量的启动、帧和自定义 trace 指标。生产分布还应结合 Android Vitals 和应用自己的 CUJ 指标；实验室中的一台高性能设备，代表不了真实用户的设备分层。

#### 投入产出比的估算范围

没有金额和人天数据时，结论里先别写“高 ROI”，我们可以报告三组能够复核的信息：

- 一次性成本：实现、测试、基准设施、灰度发布和回滚。
- 持续成本：Profile 更新、设备实验室、告警维护和规则审计。
- 产出：耗时分位、慢帧、ANR、转化率、留存或支持工单的变化。

同一项收益只计一次。启动变快可能同时改善转化率，两者可以并列展示。没有经济模型时，相加只会得到一个虚构金额。案例只提供相对变化时，本地团队仍需根据自己的样本量和用户价值判断是否值得投入。


### 把案例方法迁移到当前基线

四个案例主要涉及应用代码和构建工具，并不依赖某个 Android 17 新 API。把方法迁移到当前平台时，我们仍用统一基线解释 trace：

- 平台源码对照 `android-17.0.0_r1`，API 上限为 37。
- 内核调度、唤醒、页缓存和 Binder 驱动对照 `android17-6.18-2026-06_r6`。
- 主线程处于 Running 时，优先检查应用或 framework 正在执行的代码。
- Perfetto 线程状态轨道上，主线程处于 Runnable 时，继续检查 CPU 争用、线程优先级和调度；Runnable 的含义是“可运行而未获得 CPU”，写成“CPU 不够”还缺一层调度侧的依据。
- Binder 调用耗时时，沿 transaction/reply 查看服务端线程和调度状态；同步调用切片长只能说明调用端迟迟没有返回，system_server 执行快慢要看服务端线程。
- I/O 或缺页占主要时间时，要区分冷缓存、设备存储和内核版本，避免把一台设备上的收益外推到全部用户。

Android 17 framework 或 6.18 内核可能改变某些 slice 的耗时，案例中的历史百分比只是当时的测量结果；迁移时可以复用诊断步骤，数据必须在当前基线上重新采集。


### 常见误读

#### 把归一化值当成毫秒

1.00 → 0.70 只表示相对耗时降低 30%。原报告没有提供绝对值，节省了多少毫秒、优化后是否达到产品目标，这两件事它都回答不了。

#### 把多个百分比相加

同一团队可能针对不同版本、设备和指标报告多项变化。没有实验设计说明时，51% 与 20%、50% 与 20% 都要分开引用，直接相加得不出有依据的结果。按顺序进行的多次实验还会受到基线变化和交互效应影响，后者表示一项改动可能改变另一项改动的收益。

#### 用启动首帧代替可交互

TTID 只能说明首帧已经显示，页面数据、控件可用性和必需状态仍可能没有准备完成。应为 TTFD 或页面 TTI 设置独立标记，并写清 `reportFullyDrawn()` 的调用条件。

#### 用点击回调结束代替用户反馈

`onClick` 返回只说明回调已经结束，不说明新状态已经显示。点击响应指标至少应延伸到包含有意义反馈的帧呈现；需要服务端确认的操作还要单独保留事务完成指标。

#### 根据配置名猜测 R8 已优化

minify 开关、默认规则文件、full mode 属性和 keep rules 会共同影响结果。要下结论，就检查 release 产物、测试行为和基准数据；一个布尔值或文件名撑不起这个结论。

#### 把生产相关性写成代码机制证明

新版本上线后，即便启动和 ANR 指标都变好了，单凭这组数据也证明不了某个方法内联或类合并直接减少了某类 ANR。要证明具体机制，还需要 trace、消融实验，或更细的错误分类。消融实验是指只移除或保留某一项改动，观察结果如何变化。

## 版本与实现边界

- Android 12（API 31）开始提供 FrameTimeline，受支持窗口的应用与 SurfaceFlinger expected / actual frame 关联可用于诊断。官方文档仍注明暂不支持 SurfaceView，独立 Surface 内容另查呈现记录。
- Android 14（API 34）加入公开的 `MotionPredictor`，r1 实现的预测范围限于单 pointer 的触控笔事件；同版本开始，广播 ANR 会对 CPU-starved 进程采用可调整的超时区间。
- Android 15 QPR1 在满足 HAL 条件的设备上支持 ARR。
- Android 16 增加 `Display.hasArrSupport()`、`getSuggestedFrameRate(int)` 等 ARR 查询接口。
- Android 17（API 37）是本文核对的平台上限。API 37 没有统一的 Android INP / UIL Vitals 指标，厂商私有的输入预测或显示 trace 也不算 AOSP 通用接口。

## 小结

分析响应速度时，我们要把输入、线程调度、业务执行和反馈帧分别计时。Activity、Fragment、ViewPager2、点击、搜索、Deep Link 和 Widget 的入口各不相同，对主线程的要求却一致：会超过交互/帧预算或不可控阻塞的工作应移出主线程。后台任务也要限制 CPU、I/O，并正确处理取消和结果提交。

固定毫秒经验、单一回调耗时，以及简单地“加一个异步”，都不足以证明性能已经改善；能作数的，是起止点一致的基准测试、Perfetto 关键路径和线上分布。

## 参考资料

### Android 17 输入链的核对入口

#### Android 17 源码

- [`InputManager.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/inputflinger/InputManager.cpp)：创建并启动 `InputReader`、`InputDispatcher`。
- [`InputReader.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/inputflinger/reader/InputReader.cpp)：从 EventHub 读取并处理原始输入。
- [`InputDispatcher.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/inputflinger/dispatcher/InputDispatcher.cpp)：目标选择与 `publishMotionEvent()`。
- [`InputTransport.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/input/InputTransport.cpp)：`InputChannel` 消息发送、接收和 ACK。
- [`android_view_InputEventReceiver.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_view_InputEventReceiver.cpp)：应用 native 接收与 `finishInputEvent()`。
- [`ViewRootImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)：窗口输入阶段、批处理输入与 traversal 调度。
- [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java)：VSync 请求和回调顺序。
- [`RenderThread.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/RenderThread.cpp)：HWUI RenderThread 主循环与帧工作。
- [`SurfaceFlinger.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)：显示帧调度、合成与提交。
- [`android_os_MessageQueue.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_os_MessageQueue.cpp)：`nativePollOnce()` 到 native Looper 的入口。
- [`Looper.cpp`](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/libutils/Looper.cpp)：epoll 等待与文件描述符回调。
- [`Looper.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Looper.java)：消息分发前后的 Printer 调用。
- [`Object.java`](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/lang/Object.java)：`wait()` 释放当前对象 monitor、保留其他对象 monitor 及返回前重新获取的约定。
- [`monitor.cc`](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/monitor.cc)：`Monitor::Wait()` 加入等待集合、释放及重新获取 monitor 的实现。
- [`thread.cc`](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/thread.cc)：线程转储中的 `schedstat` 读取与失败回填。
- [`heap.cc`](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/gc/heap.cc)：GC 累计统计与 `ResetGcPerformanceInfo()`。
- [`ProcessCpuTracker.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java)：Load 的读取、CPU 采样差值，以及进程行与 `TOTAL` 的百分比分母。
- [内核基线的 `loadavg.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/loadavg.c)：可运行与不可中断等待任务计数的指数衰减平均。
- [内核基线的 `/proc` 文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst)：`/proc/stat` 的 CPU 字段，以及 iowait 的多核计量与计数回退限制。
- [内核基线的 Scheduler Statistics](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/scheduler/sched-stats.rst)：调度计数器的字段与差值读取方法。

#### 官方文档

- [Evaluate performance](https://source.android.com/docs/core/tests/debug/eval_perf)
- [PerfettoSQL `android.input`](https://perfetto.dev/docs/analysis/stdlib-docs#android-input)
- [AOSP Android 17：Perfetto `android.input` stdlib](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/input.sql)
- [Slow rendering and frozen frames](https://developer.android.com/topic/performance/vitals/render)
- [Google Play Android vitals：Slow rendering](https://developer.android.com/google/play/vitals/render)
- [Google Play：用户可感知 ANR 的统计口径](https://developer.android.com/google/play/vitals/anr)
- [Google Play：游戏慢会话](https://developer.android.com/google/play/vitals/slow-session)
- [App startup time: TTID and TTFD](https://developer.android.com/topic/performance/vitals/launch-time)
- [Google Play Android vitals：App startup time](https://developer.android.com/google/play/vitals/launch-time)
- [Diagnose and fix ANRs](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)
- [主线程明明是空闲的，为什么仍然 ANR？](https://juejin.cn/post/7674103602086264875)：ANR 小节所比较的三组历史日志片段，未附完整原始 trace。
- [`MotionPredictor` API](https://developer.android.com/reference/android/view/MotionPredictor)
- [r1 `MotionPredictor.cpp`：触控笔、pointer 与单设备事件流条件](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/input/MotionPredictor.cpp)
- [r1 `MotionPredictor.java`：公开调用约定](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/MotionPredictor.java) 与 [JNI 异常转换](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_view_MotionPredictor.cpp)
- [API 37：View 跨线程调用 listener 的覆盖范围](https://developer.android.com/reference/android/view/View#registerCalledFromWrongThreadListener(android.view.View.CalledFromWrongThreadListener))
- [Adaptive refresh rate](https://developer.android.com/develop/ui/views/animations/adaptive-refresh-rate)
- [`Display` API](https://developer.android.com/reference/android/view/Display)
- [RAIL performance model](https://web.dev/articles/rail)

- [MotionEvent 时间 API 与版本](https://developer.android.com/reference/android/view/MotionEvent#getEventTimeNanos())
- [Web INP：输入、处理、呈现与页面访问聚合](https://web.dev/articles/inp)
- [Android 16 QPR2 Beta：Generational CMC](https://developer.android.com/about/versions/16/qpr2/release-notes)
- [r1 配置变更资源策略](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/AppCompatRecreateOnConfigChangePolicy.java)
- [r1 ActivityRecord：desk 资源与重建判定](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityRecord.java)
- [r1 InputEventReceiver：输入完成回传](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/InputEventReceiver.java)
- [r1 HWC present fence 语义](https://android.googlesource.com/platform/hardware/libhardware/+/android-17.0.0_r1/include_all/hardware/hwcomposer2.h)
- [Perfetto 官方输入测试 trace 的校验和](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/test/data/android_input_tracing_e2e_latency.pb.gz.sha256)

### 场景与平台资料

- [AOSP Android 17：Activity.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/Activity.java)
- [AOSP Android 17：Instrumentation.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/Instrumentation.java)
- [AOSP Android 17：ActivityThread.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP Android 17：ContentProvider.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/ContentProvider.java)
- [AOSP Android 17：ActivityManagerShellCommand.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java) 与 [WaitResult.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/WaitResult.java)
- [AOSP Android 17：ActivityMetricsLogger.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java)
- [Android Developers：Capture Macrobenchmark metrics](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
- [AOSP Android 17：ActivityStarter.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityStarter.java)
- [AOSP Android 17：ActivityInfo.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/ActivityInfo.java)
- [AOSP Android 17：Manifest attributes](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/attrs_manifest.xml)
- [AOSP Android 17：View.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java)
- [r1 ViewGroup：延迟子 View 按压反馈](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewGroup.java)
- [r1 ActivityTaskSupervisor：启动等待结果](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityTaskSupervisor.java)
- [Android Developers：Fragment transactions](https://developer.android.com/guide/fragments/transactions)
- [Android Developers：Fragment animations and postponed transitions](https://developer.android.com/guide/fragments/animate)
- [AndroidX Fragment：延迟转场的两种重载](https://developer.android.com/reference/androidx/fragment/app/Fragment)
- [FragmentStateAdapter 源码快照](https://android.googlesource.com/platform/frameworks/support/+/35d8f1dda494fcd09f52177d9dd54bc65f9929de/viewpager2/viewpager2/src/main/java/androidx/viewpager2/adapter/FragmentStateAdapter.java)：2026-10-23 核对的 AndroidX 提交。
- [Android Developers：ViewPager2 API](https://developer.android.com/reference/androidx/viewpager2/widget/ViewPager2)
- [Android Developers：Swipe views with ViewPager2](https://developer.android.com/develop/ui/views/animations/screen-slide-2)
- [Android Developers：Lifecycle-aware coroutine collection](https://developer.android.com/topic/libraries/architecture/coroutines)
- [Lifecycle 发布说明：2.4.0 引入 `repeatOnLifecycle`，2.6.0 废弃 `launchWhenX`](https://developer.android.com/jetpack/androidx/releases/lifecycle) 与 [`repeatOnLifecycle` 的状态限制](https://developer.android.com/reference/androidx/lifecycle/RepeatOnLifecycleKt)
- [Kotlin Coroutines API：debounce](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/debounce.html)
- [Kotlin Coroutines API：distinctUntilChanged](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/distinct-until-changed.html)
- [Kotlin Coroutines API：flatMapLatest](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/flat-map-latest.html)
- [Kotlin Coroutines API：WhileSubscribed](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-sharing-started/-companion/-while-subscribed.html)
- [Android Developers：Create Deep Links](https://developer.android.com/training/app-links/create-deeplinks)
- [Android Developers：Create an App Widget](https://developer.android.com/develop/ui/views/appwidgets)
- [Android Developers：Enhance App Widget transitions](https://developer.android.com/develop/ui/views/appwidgets/enhance)
- [PendingIntent：身份、可变性和启动标志](https://developer.android.com/reference/android/app/PendingIntent)
- [Widget 更新策略与图片限制](https://developer.android.com/develop/ui/views/appwidgets/advanced) 与 [r1 AppWidgetServiceImpl](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/appwidget/java/com/android/server/appwidget/AppWidgetServiceImpl.java)
- [Android Developers：Handle configuration changes](https://developer.android.com/guide/topics/resources/runtime-changes)
- [Android Developers：Android 17 MessageQueue behavior](https://developer.android.com/about/versions/17/changes/messagequeue)
- r1 的队列选择条件：[CombinedMessageQueue](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/CombinedMessageQueue/MessageQueue.java)、[CombinedDeliMessageQueue](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java)
- [Perfetto：FrameTimeline data source](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android Developers：Macrobenchmark overview](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [FrameTimingMetric](https://developer.android.com/reference/androidx/benchmark/macro/FrameTimingMetric) 与 [TraceSectionMetric](https://developer.android.com/reference/androidx/benchmark/macro/TraceSectionMetric)

### 案例资料

- [Reddit：Baseline Profiles、R8 与 Compose 的生产案例](https://android-developers.googleblog.com/2024/12/reddit-improved-app-startup-speed-using-baseline-profiles-r8.html)
- [Reddit：R8、Baseline Profiles 与 Startup Profiles 的后续基准](https://developer.android.com/blog/posts/how-reddit-used-the-r8-optimizer-for-high-impact-performance-improvements?hl=en)
- [Gmail Wear OS：用 Perfetto 分析启动并改善 50%](https://developer.android.com/topic/performance/appstartup/case-study-gmail-wear)
- [Disney+：清理旧 R8 默认规则后的生产结果](https://developer.android.com/blog/posts/use-r8-to-shrink-optimize-and-fast-track-your-app?hl=en)
- [Duolingo：Android 性能实验与点击后感知等待案例](https://blog.duolingo.com/android-app-performance/)
- [Baseline Profiles 官方概览](https://developer.android.com/topic/performance/baselineprofiles/overview)
- [R8 full mode 官方说明](https://developer.android.com/topic/performance/app-optimization/full-mode?hl=en)
- [启用 App 优化的官方指南](https://developer.android.com/topic/performance/app-optimization/enable-app-optimization)
- [Android App 性能度量概览](https://developer.android.com/topic/performance/measuring-performance)
