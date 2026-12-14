---
title: Android Studio Profiler
chapter: '15.1'
section: '15.1'
status: finalized
applicable_versions: Android 8.0 (API 26) - Android 17 (API 37)
last_verified: '2026-12-14'
last_verified_against: Android Studio Profiler, Network Inspector and Power Profiler docs, Quail 2 release notes, studio-2026.2.2 profiler sources, android-17.0.0_r1 and Android API references
last_idle_audit_at: '2026-12-14T22:43:31+08:00'
confidence: high
sources:
- type: reference
  path: androidperformance.com (高爷博客)
- type: official
  path: https://ui.perfetto.dev/
- type: official
  path: https://developer.android.com/studio/profile
- type: official
  path: https://developer.android.com/topic/performance/tracing
- type: official
  path: https://developer.android.com/studio/profile/inspect-traces
- type: official
  path: https://developer.android.com/studio/profile/cpu-profiler
- type: official
  path: https://developer.android.com/studio/profile/sample-callstack
- type: official
  path: https://developer.android.com/studio/profile/record-java-kotlin-methods
- type: official
  path: https://developer.android.com/studio/profile/record-java-kotlin-allocations
- type: official
  path: https://developer.android.com/studio/profile/capture-heap-dump
- type: official
  path: https://developer.android.com/studio/profile/record-native-allocations
- type: official
  path: https://developer.android.com/studio/profile/power-profiler
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/studio/releases/past-releases/as-quail-2-release-notes#leakcanary
- type: official
  path: https://developer.android.com/reference/java/lang/ref/WeakReference
- type: official
  path: https://developer.android.com/studio/profile/jank-detection
- type: official
  path: https://developer.android.com/studio/debug/network-profiler
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/retrieve-and-analyze
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://android.googlesource.com/platform/tools/adt/idea/+/refs/tags/studio-2026.2.2/profilers/src/com/android/tools/profilers/
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/sampler.h
tags:
- android-studio
- profiler
- cpu
- memory
- performance-tools
related_chapters:
- '5.2'
- '14.2'
- '14.3'
- '14.5'
- '15.2'
- '15.5'
---

# Android Studio Profiler（性能分析器）

排查滑动卡顿时，我们先用 Android Studio Profiler 看主线程在执行代码，还是在等 CPU、锁或 I/O。查内存增长和耗电异常，Profiler 也有对应的任务。要核对网络请求，就得另开 App Inspection 里的 Network Inspector。不同采集模式的开销和时间精度差别很大，选任务之前要想清楚缺哪条信息，什么时候需要转到 Perfetto。

## Profiler 解决什么问题

滑动卡顿、启动慢、内存增长、耗电异常，这些都只是现象。诊断要回答的是更具体的问题：线程当时在执行还是在等待，CPU 时间集中在哪条调用路径，对象为什么仍被引用，功耗峰值与哪段设备活动同时发生。Android Studio Profiler 把这些采集任务放进 IDE，并在同一界面提供时间轴、调用栈和源码跳转。本文说的 trace，指按时间顺序记录的一组性能事件。

> 平台基线：Android 17 / API 37，AOSP `android-17.0.0_r1`。IDE 任务以 Android Studio `studio-2026.2.2` 源码和截至 2026 年 12 月 14 日的官方指南为准。

IDE 与系统平台各自演进：升级 Android Studio 后，旧 trace 里已经采到的数据不变；升级设备系统后，IDE 未必立即支持新增的数据源。文中保留 Tasks 面板里的英文任务名，方便直接在 IDE 中搜索。

Profiler 的采集任务由几套不同的机制支撑，各自回答的问题不同，读数也要分开解读：

- System Trace 读取平台 tracing 数据；
- Callstack Sample 记录 Java/Kotlin、JNI（Java Native Interface）、虚拟机和内核栈帧，原生代码采样由 Simpleperf 支持；
- Record Java/Kotlin Methods 依赖运行时插桩，在方法进入和退出位置写入时间戳；
- 内存任务使用堆转储、分配事件或原生内存分配采样。

Profiler 的 IDE 视图围绕所选 App 展开，System Trace 本身仍可包含系统调度、CPU 核心、部分系统进程、渲染和 power rail 数据。power rail 指给某类硬件供电的电源轨，设备可按轨报告功耗。

需要跨进程浏览、用 Trace Processor 执行 SQL 查询、关联多条时间线或检查自定义数据源时，我们就把支持导出的 system trace 交给 Perfetto UI。Trace Processor 是把 trace 数据映射成表并提供 SQL 查询的分析引擎。两套界面可以读取同一份记录，展示范围和查询能力有所差异。

## 当前界面与任务入口

我们从 `View > Tool Windows > Profiler` 打开面板，在 Home 页选择进程，再到 Tasks 区域选任务。要查启动慢，先看 `Start profiler task from` 能否选进程启动。在 `studio-2026.2.2` 中，System Trace、Callstack Sample 和 Java/Kotlin 方法记录从 API 26 起支持这一入口，Native Allocations 从 API 29 起支持。Heap Dump 和 Java/Kotlin Allocations 要等进程运行后再采集。

任务结束后，记录会保留在当前 Android Studio 会话的 Past Recordings 中；需要跨会话保存时就显式导出，部分记录类型没有导出能力。

各入口适合回答的问题和主要限制，我们列在下表：

| 入口 | 适合回答的问题 | 主要限制 |
|---|---|---|
| System Trace | 调度、线程状态、帧渲染、系统竞争、设备功耗活动 | 方法内部只呈现已有 tracepoint（显式写入的事件点），不能自动展开每次方法调用 |
| Find CPU Hotspots（Callstack Sample） | 哪些调用路径持续消耗 CPU | 统计采样可能遗漏短调用，百分比不等同于单次调用耗时 |
| Java/Kotlin Method Recording（Record Java/Kotlin Methods） | 某次执行经过了哪些 Java/Kotlin 方法，调用层级如何 | 插桩会增加开销；要看原生栈帧，用 Callstack Sample |
| Track Memory Consumption | 哪些调用栈产生 Java/Kotlin 或 Native 分配 | Full（全量）记录和较短的 Native 采样间隔会提高采集开销 |
| Analyze Memory Usage（Heap Dump） | 哪些 Java 对象仍由 GC Root（垃圾回收根）经强引用链持有 | 需要 debuggable App，抓取过程会扰动被测进程 |
| Power Profiler / System Trace Power Rails | 某段设备活动与哪些 power rail 同时升高 | ODPM（设备端电源轨监控器）是设备级数据，不能直接归因给当前 App |

网络请求在 `App Inspection > Network Inspector` 里看，不再与 CPU、Memory 共用 Profiler 的旧式总时间轴。当前支持 `HttpsURLConnection` 和 `OkHttp`，使用 Retrofit 且底层为 OkHttp 时也能看到相应请求。可以在这里查请求、响应和调用位置，但用 `HttpsURLConnection` 时，Request 页只显示代码通过 `setRequestProperty()` 设置的请求头。通用 TLS（Transport Layer Security，传输层安全协议）流量解密、任意协议解析和系统范围抓包，仍需专门的网络工具。

## CPU Profiler：三种分析模式的深度对比

排查 CPU 问题时，我们至少要区分三类信息：线程何时拿到 CPU、哪些调用路径反复出现在样本里、一次调用依次经过了哪些子方法。System Trace、Callstack Sample 和 Record Java/Kotlin Methods 分别覆盖这三类问题，它们的时间含义不同。

### System Trace（系统追踪）

先看 trace 是从哪儿录的。设备自带的「系统跟踪」工具从 Android 10（API 29）起保存 Perfetto 格式，之前保存 Systrace 格式。Android Studio 的 System Trace 则优先选设备支持的 Perfetto 配置，不支持时再尝试 atrace。要导入旧记录，先确认文件格式，单看 Android 版本不够。

Perfetto 可接收多种数据源：内核调度等事件来自 ftrace（Linux 内核跟踪机制）；Framework 和 App 的标记可经 atrace（Android trace 标记通道）或 Perfetto SDK TrackEvent 写入。

TrackEvent 这一路要额外准备：目标进程接入 SDK、选择合适后端，并在采集配置中启用对应数据源。只在 IDE 中启动 System Trace 时，这些条件未必已经满足，事件有没有采到，要按接入条件确认。设备支持时，记录还可包含 FrameTimeline、进程内存和 power rail 数据。有这几路数据源，把 System Trace 概括成“只通过 atrace 抓点”就会漏掉大量调度方面的信息。

Android 12（API 31）起，FrameTimeline 用 token 等标识关联 App 与 SurfaceFlinger 的帧，可以对照预计和实际区间，查看卡顿分类。Perfetto 文档将 `SurfaceView` 列为不支持的场景，排查这类画面时，轨道上没看到超时帧，卡顿仍然可能存在。GPU 内部的每个阶段，以及从输入到面板发光的完整时延，则要在 FrameTimeline 之外另行测量。

<!-- gracker-diagram: ch15-01-02-system-source-coverage -->
![System Trace 的数据源与覆盖范围](../../assets/diagrams/ch15/ch15-01-02-system-source-coverage.png)

图：内核、应用标记与平台数据源共同形成 system trace。 TrackEvent 需要 SDK/后端和数据源配置；从输入到光学测量的完整链路，要在 FrameTimeline 之外另行测量。

System Trace 通常比全量方法插桩轻，开销却随配置浮动：启用的数据源、事件频率、缓冲区大小、自定义标记密度和设备实现共同决定成本，跨设备和配置通用的“每个事件固定耗时”并不存在。在高频循环里写入成千上万个 tracepoint，同样可能扰动调度和缓存。我们可以在相同设备、相同构建和相同操作脚本下分别运行未录制基线与录制版本，检查指标是否出现一致偏移。

System Trace 擅长回答线程状态和系统上下文，我们先看线程状态。Running 表示线程正在 CPU 上执行。Runnable 表示已经具备运行条件，只是还在排队等 CPU。Sleeping（S）表示可中断睡眠，常见于等待条件、锁或事件；Uninterruptible Sleep（D）表示不可中断睡眠。状态描述的是线程当下的处境，线程是否“主动”让出 CPU、D 状态具体在等什么，要靠阻塞调用栈、唤醒与依赖事件确认，判断是不是磁盘 I/O，同样要靠这些记录。

我们还可以看线程跑在哪个 CPU 核上，是否被更高优先级的线程抢占。排查掉帧时，Android 12 及以上可以在 `Display > Janky frames` 选中一帧，对照主线程、RenderThread 和 GPU completion 的相关事件。Android 11 的 `Frame Lifecycle > Wait for GPU` 记录从缓冲区送交 GPU 到处理完成的时长，期间 GPU 还可能处理其他工作，所以这段时长和这一帧独占的 GPU 执行时间是两回事。

要在 System Trace 里看到普通 Java/Kotlin 方法的执行区间，需要对应的 tracepoint。没有埋点时，可以结合调用栈采样，或只为待查代码添加少量自定义标记。

System Trace 导出的 Perfetto 格式记录可在 [Perfetto UI](https://ui.perfetto.dev/) 打开，Android Studio 也能导入它支持的既有记录。导出和导入改变的只是分析入口：采集时未启用的数据源，事后补不回来，缺事件时要修改配置后重新录制。

平台 tracing 的实现在 `android-17.0.0_r1` 的 `external/perfetto`，App 侧同步 trace 标记的入口见 `frameworks/base/core/java/android/os/Trace.java`。前者提供采集基础设施与数据源，后者是 App 和 Framework 写入同步区间标记的一条入口。

### Java Method Trace（方法追踪）

想回答“这次调用依次进入了哪些方法”“递归或重复调用发生了多少次”，就轮到 Record Java/Kotlin Methods。它靠运行时插桩，在每次方法进入和退出时写入时间戳，所以能呈现录制窗口内的调用事件及其层级。

插桩逻辑会增加每次方法调用的工作量，并可能改变线程调度、缓存行为和运行时优化状态。方法越短、调用越密集，扰动占原始工作量的比例越高。Android 官方文档提示，插桩可能让时间读数偏离生产环境，建议把录制控制在 5 秒以内。


因此，方法记录显示的绝对耗时——某次调用在时间轴上的具体毫秒数——只适合在同一录制条件下辅助排序。要判断优化有没有缩短用户可见时延，应回到无插桩的基准测试或低扰动 System Trace。社区案例给出的固定放大倍数依赖设备、代码形态和录制配置，它只对各自的案例成立，我们把它当参考就好。

录制前先把操作缩成一个可复现片段，并限制录制窗口。Android 7.1 及以下设备的采集量受配置中的 File size limit 约束；Android 8.0（API 26）及以上会忽略该上限，录制时长就更要克制：短采样间隔或密集方法调用会快速生成大文件，随后显著增加传输和解析时间。

### Callstack Sample（调用栈采样）

调用栈采样回答的是第二类问题，设备要求至少为 Android 8.0（API 26）。它周期性截取线程当时的调用栈，再按调用路径聚合：一个调用路径在样本中占比高，表示它在所选线程、时间窗与过滤范围内经常被命中。

在 Top Down 里，Self 只算方法自身，Total 还包括子调用。把父子节点的 Total 相加，会把子调用算两遍。这里的样本占比描述的是命中分布，和方法调用次数、单次墙上耗时或整个 App 的 CPU 使用率是两回事。要还原某次 Java/Kotlin 调用经过了哪些方法，可以短录 Record Java/Kotlin Methods；它不记录完整的原生调用链。


采样省去了每个方法入口和出口的插桩，开销通常低于方法记录。短于采样间隔的调用可能完全缺席；大量短调用若累计占用 CPU，仍可能通过调用方或偶尔命中的栈表现出来，这类结果受采样时机影响，称为 sampling bias（采样偏差）。采样间隔越短，样本越密，文件增长和采集开销也越高。

Callstack Sample 适合找 CPU 热点。若主线程大部分时间在等 Binder（Android 进程间通信机制）、锁或 I/O（输入输出），CPU 样本较少说明不了路径快慢，等待时间的解释，我们要到 System Trace 的线程状态和唤醒链里找。分析 Java/Kotlin 程序时，栈中还会出现 JNI、ART（Android Runtime）、`/apex/`、`/system/` 和 `[kernel.kallsyms]` 帧，隐藏这些帧只改变展示，采集结果不变。

在 `studio-2026.2.2` 中，Callstack Sample 使用 Simpleperf 采样。同一个样本里可能既有 Java/Kotlin 方法，也有运行时和原生代码的栈帧。要看一次 JNI 调用往下走到了哪些原生函数，可以先展开这些帧；短调用仍可能没采到。

### 三种模式怎么选

一个稳妥的选择顺序如下：

<!-- gracker-diagram: ch15-01-05-cpu-decision -->
![按线程状态选择下一项信息](../../assets/diagrams/ch15/ch15-01-05-cpu-decision.png)

图：先用 System Trace 固定线程和时间窗，再按执行、排队或等待补下一项信息。 S/D 状态只说明线程在等待，等待对象要靠另外的记录确认；只有调用顺序仍不清时，再短录方法插桩并复核时长。

1. 用 System Trace 判断问题属于执行、等待、调度、渲染还是系统竞争，并圈定线程和时间窗。
2. 时间主要消耗在 Running 状态且缺少方法级标记时，用 Callstack Sample 找高占比调用路径。
3. 只有调用顺序仍不清楚时，缩短场景后录制 Java/Kotlin Methods；耗时结论再由低扰动 trace 或基准测试复核。

| 模式 | 采集机制 | 结果含义 | 主要风险 |
|---|---|---|---|
| System Trace | Perfetto/Systrace 格式及平台数据源 | 带时间戳的系统事件、线程状态和 trace slice（带起止时间的区间事件） | 未启用或未埋点的数据不会出现；高频数据源也会有成本 |
| Callstack Sample | 周期性栈采样；Native 代码由 Simpleperf 支持 | 样本分布和调用路径 | 短调用遗漏、采样偏差、等待时间解释不足 |
| Java/Kotlin Methods | ART 运行时插桩 | 方法进入/退出事件与调用层级 | 时序扰动、文件快速增长 |

## Memory Profiler：从实时曲线到堆快照

排查内存增长时，我们可以先在 `View Live Telemetry` 里看 Memory 曲线，再按问题选择 Java/Kotlin Allocations、Heap Dump 或 Native Allocations。Java/Kotlin Allocations 顶部的 Java、Native、Graphics、Stack、Code 和 Others 统计的是系统报告的 App 私有已提交内存页，不含与系统或其他 App 共享的页面。它和 RSS、PSS 的统计口径不同：RSS（Resident Set Size）统计进程当前驻留的物理页，PSS（Proportional Set Size）按比例分摊共享页。

Android 8.0（API 26）及以上录制 Java/Kotlin 分配时，Profiler 自己占用的部分原生内存也会计入 App 的 Native 读数。看到 Native 跟着 Java 对象数一起涨，先在相同设备和构建上对比开关分配记录时的变化，再查原生分配栈。

Graphics 一类装的是图形缓冲区队列、GL surface、GL texture 等 CPU/GPU 共享内存，并不是独立的 GPU 显存。来源弄清之后，曲线用来发现异常时段，引用链和分配调用栈用来解释原因。

<!-- gracker-diagram: ch15-01-06-memory-evidence-types -->
![曲线、堆快照与分配栈回答不同问题](../../assets/diagrams/ch15/ch15-01-06-memory-evidence-types.png)

图：先区分分类内存曲线、托管堆快照与分配事件，再选择解释路径。 顶部分类的统计方式与 RSS/PSS 不同；Graphics 包括共享图形内存，理解为 CPU/GPU 共享内存更准确。

### 实时内存曲线

我们先看曲线。一次跳升表示该时间段内进程持有的内存增加，下降常与 GC（Garbage Collection，垃圾回收）、对象释放或分配器行为有关。曲线持续抬高值得追，但形状本身定不了性：缓存扩容、延迟 GC、原生分配器保留空闲页、Bitmap 或图形缓冲区的生命周期，以及测试路径未回到同一状态，都可能产生相似曲线。

排查时我们固定设备和构建，重复同一段用户路径，并在每轮回到等价界面状态，关注对象数、分类内存、GC 事件和多轮操作后的稳定区间。若 Java 对象数或某类实例在多轮 GC 后仍单调增长，再抓 heap dump 检查引用链。进程 RSS 没有立即下降时，先想想堆内的空闲空间：它可能被保留给后续分配，RSS 读数和 Java 对象的存活性是两回事。


Java/Kotlin allocation 任务默认使用 Full，记录全部分配；也可以切换为 Sampled，按固定间隔抽样。Android 7.1 及以下最多保存最近 65,535 条分配记录；Android 8.0 及以上取消了这项上限，这是平台侧的行为。

### Heap Dump（堆快照）

`Analyze Memory Usage (Heap Dump)` 抓取的是当时 Java 托管堆的对象快照。抓取发生在 App 进程内，可能暂时增加 Java 内存占用并扰动执行，测时要避开这段时间。

类表里的 Shallow Size 是该类全部实例自身占用的 Java 内存总量，Retained Size 是这些实例保留的 Java 内存总量。点进 Instance List，前者才是单个对象自身的大小，后者是该实例在 dominator tree（支配树）中支配的 Java 内存大小。从 GC Root 到另一个对象的每条路径都要经过这个实例，它就支配了那个对象。父子对象保留的内存可能重叠，直接把多行 Retained Size 相加会重复计算。

查 `Bitmap` 时，别只看 Java 内存。像素数据可能占用原生内存，要对照 Native Size 和 Retained Native Size。按 Package 分组时看不到保留量；搜索或筛选后，汇总栏也不提供整个堆的保留总量。

<!-- gracker-diagram: ch15-01-08-retained-dominance -->
![引用可达性与 Retained Size 的支配关系](../../assets/diagrams/ch15/ch15-01-08-retained-dominance.png)

图：示例中，GC Root 经静态字段指向 Manager，Manager 持有已退出的 Activity。Activity 支配其独占子图，共享对象 R 还能沿独立的 Cache 路径到达，所以不计入这个 Activity 的 Retained Size。图中画的是普通强引用的示意，不是实测堆图。

检查时我们从本应结束生命周期的对象入手，例如退出页面后仍保留的 Activity、Fragment、View 树、`CoroutineScope`（协程作用域）、监听器或大型业务对象。用 `Filter by > Activity/Fragment leaks` 可以先筛出可疑实例。配置变化、返回栈或多窗口也可能让多个 Activity 同时存在，要结合复现步骤判断。

选中实例，我们在 `Instance Details > References` 里沿引用反查，找出从 GC Root 到这个实例的强引用链。GC Root 是垃圾回收器追踪对象的起点，例如 Java 栈帧中的引用或 JNI 全局引用。只要这条强引用链还在，这个对象就一直可达，也就会留在堆里。如果某条路径只靠 `WeakReference` 指向它，这条路径本身不会阻止回收。回到图中的例子，退出页面后，Manager 还有理由持有这个 Activity 吗？

从 Android Studio Quail 2 起，Profiler 提供独立的 LeakCanary 任务。它在设备上抓取堆快照，把分析移到开发机上。以 `studio-2026.2.2` 为例，先按 IDE 提示为 debuggable 构建添加 LeakCanary 依赖。附加到已有进程时，任务会检查集成库是否可用；如果调试器还连着，先断开调试器。

Android Studio 中的 Heap Dump 和 Java/Kotlin allocation 任务要求 debuggable App，也就是允许调试器和完整开发期采集能力接入的构建。若问题只在接近发布的构建中出现，可先用 profileable 构建采 System Trace、Callstack Sample 或 Native allocations——profileable 只开放受控的性能采集能力，更接近 release 的运行条件；随后再制作范围尽量小的 debuggable 构建变体复现 Java 堆问题。Android 15（API 35）起的 `ProfilingManager` 可以在真实用户设备上申请 Java heap dump，那是另一套受系统限流和隐私处理约束的生产采集接口。

### Allocation Tracking（分配追踪）

曲线呈锯齿状、GC 很密集，常提示短生命周期对象很多，这时要问的是：哪些调用栈在创建对象。分配追踪回答的正是这个问题；读数时还要检查分配速率、对象类型和用户可见时延是否同窗出现。

`Track Memory Consumption (Java/Kotlin Allocations)` 可显示对象类型、分配大小、线程、调用栈和释放时间。Full 模式记录全部分配，分配密集时可能让 App 明显变慢；Sampled 按间隔收集，开销较低，结果是估计值。

可先用 Sampled 观察高频模式，再对缩短后的场景使用 Full 确认对象与调用位置。采样仍可能漏掉某一类分配，高频分配也在可能漏的范围里。修复后应比较同一操作次数下的分配量、GC 次数和帧时延。

`Track Memory Consumption (Native Allocations)` 从 Android 10（API 29）起可用，借助 heapprofd 跟踪 `malloc()`、`new` 等原生分配及其对应的释放。Studio 默认把采样间隔设为 2,048 字节。这个值决定采样密度；要确定抓了多少次堆快照，还得看别的信息。

以 `Sampler::SampleSize()` 为例，小于采样间隔的分配按字节随机抽样，可能一次也没被采到。单次分配达到或超过间隔时，直接按实际大小记账。调小间隔能采到更多小额分配，开销也会增加。在 `studio-2026.2.2` 的配置下，heapprofd 处理不过来时，分配线程还可能阻塞在 `malloc()` 里。

看 Remaining Size 时先框选时间窗。它是窗口内的 Allocations Size 减去 Deallocations Size，反映这段时间内采样估算的净变化。要判断是否泄漏，还得看后续该释放的内存有没有释放。

<!-- gracker-diagram: ch15-01-09-allocation-coverage -->
![全量分配记录与两种采样方式](../../assets/diagrams/ch15/ch15-01-09-allocation-coverage.png)

图：Java/Kotlin 的 Full 记录全部分配，Sampled 按间隔抽样。Native 一栏的「阈值」指按分配字节数设置的平均采样间隔，相邻两次采样之间的字节数可以不同。

## 各 Profiler 模式的性能开销与适用场景

任何采集都会改变被测系统，只是程度不同。设备型号、系统版本、Android Studio 版本、构建类型、采集配置和复现脚本，我们都应记录下来。判断性能回归要保留未录制基线；评价启动、滚动这类用户路径的时延，最终数字交给 AndroidX Macrobenchmark（在独立测试进程中测量完整用户场景）或其他受控基准测试。

Android 10（API 29）加入 manifest `<profileable>`。当前 Android Studio 推荐从 release variant 构建 profileable App，以减少 debug 构建自身带来的性能成本；官方 Profiler 总览给出的推荐环境是 API 29 及以上、带 Google Play 的测试设备，并使用 Android Gradle Plugin（AGP） 7.3 及以上——这个插件把 Android 构建流程接入 Gradle。更旧的设备与旧 Studio 的能力，仍按相应版本文档判断。

我们把两种构建类型的能力放在一起对比：

| 能力 | `profileable` release | `debuggable` |
|---|:---:|:---:|
| System Trace | 支持 | 支持 |
| Callstack Sample | 支持 | 支持 |
| Java/Kotlin methods | 支持，任务可用性仍受设备与 Studio 版本约束 | 支持 |
| Java/Kotlin allocations | 不支持 | 支持 |
| Heap dump | 不支持 | 支持 |
| LeakCanary 专用任务 | 不支持 | Quail 2 起提供，需接入集成库 |
| Native Allocations | API 29+，受设备支持情况限制 | API 29+，受设备支持情况限制 |
| Interaction timeline | 不支持 | API 26+，仅限提供该轨道的任务 |

使用 Native Allocations 前还要看设备架构。Android 10 的 heapprofd 不支持 x86 或 x86_64；Android 10 和 11 在 64 位设备上都采不了 32 位进程。Power Rails 能看到哪些轨道取决于真机提供的数据源。Android Studio 菜单中的 `Profile 'app' with low overhead` 对应 profileable 路径，`Profile 'app' with complete data` 对应 debuggable 路径。


## Profiler 与 Perfetto 的互补关系

同一份 system trace，Android Studio 和 Perfetto UI 各有分工。Android Studio 的优势是任务入口、App 筛选、源码跳转和较低的操作成本；Perfetto UI 更适合系统范围浏览、Track（同类事件的时间轨）分组、自定义 SQL、Trace Processor 指标和跨数据源关联。Profiler 的 System Trace 同样能展示系统活动，两者的差异主要在展示范围和查询能力。

我们可以按问题逐步升级：


1. 在 Android Studio 录制 System Trace，先从 Threads、CPU Cores 和 Display 圈定时间窗。Android 9 及以上可对照 `Process Memory (RSS)`；在真机上，再看设备提供了哪些 Power Rails。
2. 目标线程长时间处于 Running 状态时，补 Callstack Sample；Java 堆对象异常时，切换 Memory 任务。
3. 需要跨进程解释 Binder、SurfaceFlinger、调度或 GPU 完成事件，或需要 SQL 计算分位数和关键路径时，把 trace 导入 Perfetto UI。此处的 GPU 完成事件通常表示提交的图形工作已经执行到某个同步点。
4. 若现有 trace 缺少所需数据源，修改 Perfetto 配置并重新录制；界面切换恢复不了未采集的事件。

版本演进可作为理解旧 trace 的背景：Android 9 开始带入 Perfetto 服务基础设施，Android 10 把 Perfetto 作为平台级 tracing 工具并提供 heapprofd（Perfetto 的原生堆分析守护进程），Android 12 加入 FrameTimeline。

## Power Profiler（Android Studio Hedgehog+）

排查耗电异常、想知道功耗峰值落在哪条硬件供电轨上时，我们会用 Power Profiler 浏览 On-Device Power Rails Monitor（ODPM，设备端电源轨监控器）的结果。这个工具从 Android Studio Hedgehog 开始提供，记录和显示功耗数据的则是 System Trace。Power Profiler 和旧 Energy Profiler 的数据来源与含义不同：历史估算曲线和 power rail 测量值来自两套体系，对比时要分开解读。

ODPM 把设备级功耗分成若干 rail，可能包括 CPU Big/Mid/Little、GPU、Display、Camera、Cellular、WLAN、GPS、UFS（闪存存储） 和 Memory，具体 rail 由设备实现决定。数据表示整个设备子系统的功耗，前台 App、后台进程、系统服务和硬件自身活动都可能贡献读数。

例如，App 启动窗口内 Cellular rail 升高只建立了时间相关性。我们再对照 Network Inspector、线程活动、系统网络事件和无操作基线，排除后台同步与信号环境后，才能把请求策略列为候选原因。


官方当前说明中，Power Profiler 的 ODPM 数据要求 Pixel 6 或更新的 Pixel 设备，并运行 Android 10（API 29）及以上。没有 ODPM 的设备仍可能靠电池侧的计量硬件提供容量、剩余电荷与瞬时电流：Coulomb counter（库仑计）累计电荷变化，battery gauge（电池计量器）负责电池侧的计量；可用字段以连接设备实际返回的结果为准。

## 生产设备中的受限采集入口

Android Studio Profiler 主要用于连接设备后的交互式分析。我们遇到只在用户设备上复现的问题时，从 Android 15（API 35）起可以让 App 通过 `ProfilingManager` 申请采集。多数场景下，官方建议优先用 AndroidX 封装。直接调用 `requestProfiling()` 时，要在请求中或通过 `registerForAllProfilingResults()` 成对提供监听器和执行器。两处都没配好，系统会丢弃请求，也不会回调。

Android 16（API 36）起还可以注册系统事件触发器。触发器产生的结果只能通过全局监听器接收。两种采集都有限流，系统不保证执行，开始采集的时间也可能晚于请求时间。

拿到文件后，先看它保留了哪些信息。脱敏后的 system trace 保留申请进程的详细信息，把其他进程的 CPU 活动合并到 `OtherProcesses` 轨道。Java 堆转储采用 Perfetto ART 堆图格式，保留对象引用关系和大小等信息，省略字符串正文、原始数组内容等数据。我们可以沿引用链查谁持有对象；想看原始内容，还是得回到 IDE 的 `.hprof` 文件。

完整的 API 35—37 演进、`requestProfiling()`、后台 system trace、触发器矩阵、结果文件管理，以及系统不支持或拒绝请求时的处理方式，统一见 [15.7 ProfilingManager](07-profiling-manager.md)。

## 常见问题与误区

读 Profiler 结果时，下面几种误判我们逐条过一遍。

**把 Java/Kotlin Methods 的时长当成生产时长。** 插桩已经改变执行过程。它适合看调用事件；发布性能数字要由低扰动 trace 或基准测试支撑。

**把样本百分比当成某次调用耗时。** Callstack Sample 结果描述选定窗口内的命中分布。一次短调用可能缺席，同一个方法的多次调用也已经聚合。

**看到内存曲线上升就宣布泄漏。** 曲线只提供候选时段。怀疑 Java 对象泄漏，就重复操作，等对象按设计该释放并且经历 GC 后，检查还有哪条强引用链把它留在堆里。查原生分配则要对照分配栈和后续释放记录，一个时间窗的 Remaining Size 只作参考。

**把 power rail 峰值归到前台 App。** ODPM 是设备级测量。需要用对照实验和同窗 trace 逐步排除其他进程与硬件状态。

**以为 profileable 采不了什么。** 它覆盖多数低扰动任务；Java/Kotlin allocations、heap dump 和 Interaction timeline 要切换到 debuggable。

**认为 Android Studio System Trace 没有系统视角。** 它能展示调度、系统进程和渲染轨道，但 IDE 分析围绕所选 App，SQL 与跨进程深入分析更适合 Perfetto UI。

## 参考资料

- [Android Studio Profiler 总览](https://developer.android.com/studio/profile)
- [Android 系统追踪总览](https://developer.android.com/topic/performance/tracing)
- [Inspect traces](https://developer.android.com/studio/profile/inspect-traces)
- [Record a system trace](https://developer.android.com/studio/profile/cpu-profiler)
- [Sample the callstack](https://developer.android.com/studio/profile/sample-callstack)
- [Record Java/Kotlin methods](https://developer.android.com/studio/profile/record-java-kotlin-methods)
- [Record Java/Kotlin allocations](https://developer.android.com/studio/profile/record-java-kotlin-allocations)
- [Capture a heap dump](https://developer.android.com/studio/profile/capture-heap-dump)
- [Android Studio Quail 2 官方发布说明（2026-07-16）](https://developer.android.com/blog/posts/android-studio-quail-2-is-stable-multi-task-with-the-android-studio-ai-agent)
- [Record Native allocations](https://developer.android.com/studio/profile/record-native-allocations)
- [Power Profiler](https://developer.android.com/studio/profile/power-profiler)
- [Network Inspector](https://developer.android.com/studio/debug/network-profiler)
- [profileable manifest 元素](https://developer.android.com/guide/topics/manifest/profileable-element)
- [Perfetto CPU scheduling events](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [ProfilingManager 结果获取与脱敏范围](https://developer.android.com/topic/performance/tracing/profiling-manager/retrieve-and-analyze)
- [ProfilingManager API reference](https://developer.android.com/reference/android/os/ProfilingManager)
- [Android 17 `Trace.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Trace.java)
- [Android 17 Perfetto source tree](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/)
- [Inspect your app live](https://developer.android.com/studio/profile/inspect-app-live)
- [UI jank detection](https://developer.android.com/studio/profile/jank-detection) 与 [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android Studio Quail 2：LeakCanary 专用任务](https://developer.android.com/studio/releases/past-releases/as-quail-2-release-notes#leakcanary)
- [Java 引用的可达性](https://developer.android.com/reference/java/lang/ref/package-summary#reachability) 与 [WeakReference](https://developer.android.com/reference/java/lang/ref/WeakReference)
- [Studio 2026.2.2：从进程启动时采集的条件](https://android.googlesource.com/platform/tools/adt/idea/+/refs/tags/studio-2026.2.2/profilers/src/com/android/tools/profilers/tasks/TaskSupportUtils.kt) 与 [进程支持的功能](https://android.googlesource.com/platform/tools/adt/idea/+/refs/tags/studio-2026.2.2/profilers/src/com/android/tools/profilers/SupportLevel.kt)
- [Studio 2026.2.2：采样间隔默认值](https://android.googlesource.com/platform/tools/adt/idea/+/refs/tags/studio-2026.2.2/profilers/src/com/android/tools/profilers/cpu/config/ProfilingConfiguration.java#37) 与 [heapprofd 配置](https://android.googlesource.com/platform/tools/adt/idea/+/refs/tags/studio-2026.2.2/profilers/src/com/android/tools/profilers/perfetto/config/PerfettoTraceConfigBuilders.kt#244)
- [Android 17：heapprofd 采样实现](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/sampler.h#34) 与 [版本限制](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md#known-issues)
