---
title: 三方性能库、Hook 与可观测性基础设施
chapter: '15.10'
section: '15.10'
status: finalized
last_rework_at: '2026-12-15T09:40:14+08:00'
applicable_versions: Android 5.0 (API 21) - Android 17 (API 37)
last_verified: '2026-12-15'
last_source_verified_at: '2026-12-15'
last_verified_against: AOSP android-17.0.0_r1; Android Developers, AndroidX, Perfetto, Firebase; Matrix 3b8293bd; KOOM 2.2.2 / 2.2.3 sources and AARs; Booster 5.1.0 JAR and 49875b66; ByteHook 1.1.2 / ShadowHook 2.0.1 manuals, sources and AAR headers; btrace 3.1.0; Measure Android 0.22.0 / platform 0.13.0
confidence: medium
last_idle_audit_at: '2026-10-06T14:35:34+08:00'
sources:
- type: blog
  path: https://mp.weixin.qq.com/s/vkBeZ6hmVn_RaXS5Xv_L2g (抖音 Rhea)
- type: blog
  path: https://github.com/Tencent/matrix (微信 Matrix)
- type: blog
  path: https://github.com/KwaiAppTeam/KOOM (快手 KOOM)
- type: blog
  path: https://github.com/didi/Booster (滴滴 Booster)
- type: blog
  path: https://github.com/iqiyi/xHook (爱奇艺 xHook)
- type: blog
  path: https://github.com/square/leakcanary (Square LeakCanary)
- type: blog
  path: https://github.com/bytedance/btrace (字节 btrace / RheaTrace)
- type: official
  path: https://firebase.google.com/docs/perf-mon (Firebase Performance Monitoring)
- type: blog
  path: https://github.com/measure-sh/measure (Measure)
- type: blog
  path: https://github.com/didi/DoKit (滴滴 DoKit)
- type: blog
  path: https://github.com/markzhai/AndroidPerformanceMonitor (BlockCanary)
- type: blog
  path: https://github.com/SusionSuc/rabbit-client (Rabbit)
- type: official
  path: https://developer.android.com/reference/androidx/metrics/performance/JankStats
- type: official
  path: https://developer.android.com/topic/performance/vitals
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: aosp
  path: frameworks/base/core/java/android/view/FrameMetrics.java
- type: official
  path: https://opentelemetry.io/docs/platforms/client-apps/android/
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker_phdr.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker_relocate.cpp
- type: aosp
  path: https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/art_method.h
- type: aosp
  path: https://android.googlesource.com/platform/system/sepolicy/+/e066568e98d86db31a9346d30977f3632fa7073c/private/app.te
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: official
  path: https://developer.android.com/reference/android/os/Debug#attachJvmtiAgent(java.lang.String,%20java.lang.String,%20java.lang.ClassLoader)
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: reference
  path: https://github.com/bytedance/bhook
- type: reference
  path: https://github.com/bytedance/bhook/releases/tag/v1.1.2
- type: reference
  path: https://github.com/bytedance/android-inline-hook
- type: reference
  path: https://github.com/bytedance/android-inline-hook/releases/tag/v2.0.1
- type: reference
  path: https://github.com/iqiyi/xHook
- type: reference
  path: https://github.com/Tencent/matrix
- type: reference
  path: https://github.com/Tencent/matrix/releases/tag/v2.1.0
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM/releases/tag/v2.2.2
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM/releases/tag/v2.2.3
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-monitor-base/src/main/java/com/kwai/koom/base/DefaultInitTask.kt
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-thread-leak/src/main/java/com/kwai/performance/overhead/thread/monitor/ThreadMonitor.kt
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-native-leak/src/main/java/com/kwai/koom/nativeoom/leakmonitor/LeakMonitor.kt
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-java-leak/src/main/java/com/kwai/koom/javaoom/monitor/OOMMonitor.kt
- type: reference
  path: https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-analyzer-cli/src/main/java/com/tencent/matrix/resource/analyzer/CLIMain.java
- type: reference
  path: https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/cpp/io_canary_jni.cc
- type: reference
  path: https://github.com/didi/booster/blob/v5.1.0/booster-gradle-plugin/src/main/kotlin/com/didiglobal/booster/gradle/BoosterPlugin.kt
- type: reference
  path: https://github.com/didi/booster/blob/49875b6691018c081f7962aab021198e250b677b/booster-gradle-plugin/src/main/kotlin/com/didiglobal/booster/gradle/BoosterPlugin.kt
- type: official
  path: https://developer.android.com/build/releases/gradle-plugin-api-updates
- type: official
  path: https://source.android.com/docs/core/runtime/art-ti
- type: official
  path: https://developer.android.com/ndk/reference/group/tracing
- type: official
  path: https://developer.android.com/ndk/guides/asan
- type: official
  path: https://developer.android.com/ndk/guides/hwasan
- type: official
  path: https://perfetto.dev/docs/data-sources/java-heap-profiler
- type: aosp
  path: bionic/linker/linker.cpp
- type: aosp
  path: system/sepolicy/private/app.te
- type: aosp
  path: art/runtime/art_method.h
tags:
  - apm
  - observability
  - tracing
  - hook
  - plt-hook
  - inline-hook
  - perfetto
  - atrace
related_chapters:
- '16.3'
- '16.1'
- '15.7'
- '20.7'
- '20.12'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch15-other-tools/10-third-party-libs-observability.md
- src/part3-tools/ch15-other-tools/26-hook-infrastructure.md
---

# 三方性能库、Hook 与可观测性基础设施

三方性能库通常通过公开回调、字节码插桩、PLT/GOT、inline hook 或系统 Trace 获取信号。我们在选型时要同时检查覆盖范围、版本兼容、运行开销、隐私和失败降级。

> 源码基线：AOSP [`android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/)，涉及 ART（Android Runtime，Android 运行时）内部结构时对照同标签 [platform/art](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/)；内核参考 [`android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/)，设备可能使用其他内核分支。

## 信号覆盖、运行开销与选型边界

### 三方性能库补足的场景

在可控设备上复现问题时，我们可以用 Perfetto 把系统和应用的 Trace 放在同一条时间线上，用 Simpleperf 采样 CPU 热点，或用 Android Studio Profiler 分析 CPU 和内存。要看网络请求，在 Android Studio 的 App Inspection 里打开 [Network Inspector](https://developer.android.com/studio/debug/network-profiler)。它支持 `HttpsURLConnection` 和 `OkHttp`；应用用了其他网络库时，面板里可能是空的，请求发没发出去，要另找依据。

到了线上，问题对工具的要求多出几项：我们要能只对部分运行采集，并按版本和设备分组。异常发生前就要保留线索、控制采集开销，并把同一次会话中的崩溃、卡顿、内存和网络事件关联起来——这里的会话指 App 一段连续的使用期。这些工程能力主要靠三方库补齐。

接入监控 SDK（Software Development Kit，供应用集成的软件包）之后，官方工具我们仍然要留着：客户端监控负责发现异常、保存线索，Perfetto、系统 dump（进程或系统状态快照）、基准测试与源码负责复现和判断原因。两者是分工，所以选型时要同时核对采集位置、适用系统、构建工具兼容性、运行开销、隐私范围和维护状态。


三方项目的 README 写着“支持 Android 17”，只能给我们一条选型线索。我们还得用项目的构建链，在目标 ROM（设备系统构建）上按 ABI（Application Binary Interface，应用二进制接口）和内存页大小（4 KB / 16 KB）分别做回归。换了 ABI，Native 代码能用的 CPU 指令集、函数调用时的传参约定都可能不同。

### 按采集位置理解工具

库名会变，采集位置决定了它能看到什么、风险落在哪里，所以我们先按采集位置把工具分个类。

| 位置 | 代表方案 | 能解决的问题 | 不能替代的能力 |
|---|---|---|---|
| 系统与实验室工具 | Perfetto、Simpleperf、Profiler、系统 dump | 高保真时间线、采样、堆与系统状态 | 大规模线上采样与会话聚合 |
| App 进程内探针（嵌入进程的采集代码） | Matrix、KOOM、LeakCanary、btrace | 方法、Looper、堆、线程、I/O 或 Trace 线索 | 系统全局因果关系 |
| 构建期改写 | Booster、Matrix Gradle 插件 | 字节码检查、替换和构建产物检查 | 运行时耗时与设备差异 |
| 研发侧工具箱 | DoKit、Rabbit、BlockCanary | 开发和测试设备上的快速反馈 | 生产采样、后端聚合和告警 |
| 可观测性平台 | Firebase Performance、Measure | 上传、聚合、筛选、会话关联 | 本地源码级定位 |

下面列的是各节讨论的版本。AGP 是 Android Gradle Plugin，R8 负责代码压缩、优化与混淆。拿到发布包，还得用项目实际的 AGP、R8、ROM 和安全策略验证。比如在 Android 17 的 arm64 设备上，KOOM 的 Native Leak 能通过系统版本检查，Thread Leak 却会在加载库之前返回。

| 项目 | 可核对的上游版本 | 接入前应关注的状态 |
|---|---|---|
| Matrix | <code>v2.<wbr>1.<wbr>0</code> | README 仍声明 Gradle 插件支持 AGP 3.5/4.0/4.1 |
| KOOM | <code>v2.<wbr>2.<wbr>2</code> / <code>v2.<wbr>2.<wbr>3</code> | Java 模块默认允许的 API 范围从 21–34 扩到 21–37；Native Leak 要求 API 24+，Thread Leak 的入口只放行 API 27–34。后两个模块的 AAR 都只带 arm64-v8a 库 |
| Booster | <code>v5.<wbr>1.<wbr>0</code> | 兼容表对 AGP 8.0–8.2 列出了最低版本，对 8.3–8.5 标为 N/A |
| btrace | <code>v3.<wbr>1.<wbr>0</code> | Android 8.0+、64 位；对象分配监控暂不支持 Android 15+ |
| LeakCanary | 稳定线 <code>2.<wbr>14</code>；最新预览版 <code>3.<wbr>0-alpha-9</code> | 官方稳定接入示例使用 <code>debug<wbr>Implementation</code>；不能把 3.x Alpha 当成稳定升级 |
| Measure | Android SDK <code>0.<wbr>22.<wbr>0</code>；自托管平台 <code>0.<wbr>13.<wbr>0</code> | SDK、Gradle 插件与服务端各自发版；升级前要按兼容说明配套验证 |
| ByteHook / ShadowHook | <code>v1.<wbr>1.<wbr>2</code> / <code>v2.<wbr>0.<wbr>1</code> | 两者都声明覆盖 API 16–37；Hook 框架兼容不等于上层工具已经适配 |

### Matrix：接近客户端 APM 的插件框架

Matrix 是腾讯微信团队开源的插件式性能监控框架，APM（Application Performance Monitoring）在这里指应用性能监控。Android 端把多个采集器挂在统一的插件生命周期和 `PluginListener` 回调下；仓库给出的是采集这一段，数据存储、脱敏、上传、聚合和告警要由接入方补齐，我们若把它叫作“完整 APM 平台”，会高估它的范围。

#### 整体架构

Hook 指在运行时拦截函数调用或系统行为。Matrix 各模块对 Hook 的依赖程度不同：Trace Canary 在编译期改写字节码，在运行时观测主线程。Resource Canary 请求 GC（Garbage Collection，垃圾回收）后检查弱引用，还可以按配置导出 HPROF 格式的 Java 堆快照（heap dump）。IO Canary 拦截 Native I/O 调用并改写 `CloseGuard` 的报告回调。上游 README 列出的主要 Android 能力包括：

- **APK Checker**：检查包体、资源、Native 库和构建产物
- **Trace Canary**：卡顿、ANR（Application Not Responding，应用无响应）、启动耗时、帧率监控
- **Resource Canary**：Activity 泄漏与重复 Bitmap 检测（上游命令行分析器仅对 API 26 以下的快照执行后者）
- **IO Canary**：文件 I/O 性能问题检测、Closeable 泄漏监控
- **SQLiteLint**：SQLite 使用规范检测
- **Battery Canary**：耗电行为监控
- **Memory Hook / Pthread Hook / MemGuard**：Native 分配、线程资源和堆内存安全问题

模块清单和公开能力可在 [Matrix README](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/README.md) 核对。各模块支持的系统版本、ABI 和构建链可能不同，我们接入哪个模块，就验证哪个模块。

<!-- gracker-diagram: ch15-10-02-matrix-plugins -->
![Matrix 模块与接入方平台的分工](../../assets/diagrams/ch15/ch15-10-02-matrix-plugins.png)

图：Matrix 统一插件生命周期和问题回调，各模块按不同机制采集。存储、脱敏、上传、聚合和告警由接入方补齐；模块兼容范围分别验证。

#### Trace Canary 的三类观测手段

Trace Canary 关注卡顿、慢方法、启动、帧率和 ANR 线索。我们把它拆成“方法记录”“主线程消息观测”和“ANR 检测”三块来看——三块的触发条件不同，可信程度也不同。

**方法记录**靠 Gradle 插件在方法入口和出口插入 `AppMethodBeat` 调用。看 [AppMethodBeat.i/o](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/core/AppMethodBeat.java#L223-L282) 会发现，入口监听器能收到线程 ID，但写入方法缓冲区前还要判断是不是主线程。因此我们能按方法编号、时间和顺序还原主线程的调用片段；其他线程的调用，这份记录里没有。慢方法默认阈值是 700 ms，可以调整；它不决定系统是否判定 ANR。包过滤、排除名单、插桩规模和缓冲区策略都会改变开销与可见范围。

**主线程观测**要分开看消息和帧。Looper 的一条消息不一定对应一帧。以 [FrameTracer](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/tracer/FrameTracer.java#L234-L255) 为例，API 24 起通过 Activity 生命周期回调给 Window 注册 `OnFrameMetricsAvailableListener`，更早的系统走 `UIThreadMonitor`。“单帧超过 16.6 ms”要放在刷新率背景下读：设备可能运行在 60、90、120 Hz 或动态刷新率下，帧预算取决于该帧所在的 VSync（显示垂直同步）时间线。应用侧采到的慢消息或掉帧，仍要拿到 Perfetto 里和 `Choreographer#doFrame`、RenderThread、SurfaceFlinger 与调度事件对齐。

**ANR 线索**有两条路径。一次主线程 dispatch（消息分发）开始时，`LooperAnrTracer` 会安排一个延迟 5 秒执行的检查任务，分发正常结束时就移除还在排队的任务。这 5 秒是 Matrix 等待消息分发结束的时间。单凭超时日志，还判断不了系统是否认定这次阻塞为 ANR。

另一条路径由 `SignalAnrTracer` 处理 SIGQUIT（系统请求进程输出线程栈的信号）和线程栈 dump 回调。它先检查主线程是否阻塞，若未检测到阻塞，再轮询本进程的错误状态。这条路径依赖 ART、信号处理和系统 ANR 的实现细节，权限、符号、回调时序和误报率都要在目标 ROM 上验证。

构建兼容性是 Matrix 当前最醒目的门槛。官方 README 仍写明 Gradle 插件支持 AGP 3.5/4.0/4.1，源码也保留 `MatrixTraceLegacyTransform` 对 `com.android.build.api.transform` 的依赖；而 [AGP API 更新记录](https://developer.android.com/build/releases/gradle-plugin-api-updates)写得很清楚：旧 Transform API 从 AGP 8.0 起移除。两条信息放在一起看，差距就是接入前要处理的问题。

使用 AGP 8/9 的项目可以选已经完成迁移、通过内部验证的 Matrix 仓库 fork（从上游仓库派生的副本），也可以自己迁移插件。逐个改写 class 用 Instrumentation API；需要一起读写某个构建变体的全部 class 时，用 Scoped Artifacts API。全量处理的构建开销更高，官方建议按构建类型选择是否启用。

无论走哪条路，验证范围至少包含 Debug/Release、R8、增量构建、configuration cache（配置缓存）、多模块、动态特性模块和混淆 mapping（符号映射文件）。

这里对照的是 Matrix 主分支的 `3b8293bd`，不是对发布包的兼容承诺。采集和构建入口见 [`Constants`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/constants/Constants.java)、[`LooperAnrTracer`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/tracer/LooperAnrTracer.java)、[`SignalAnrTracer`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/tracer/SignalAnrTracer.java) 和 [`MatrixTraceLegacyTransform`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-gradle-plugin/src/main/kotlin/com/tencent/matrix/plugin/transform/MatrixTraceLegacyTransform.kt)。


#### Resource Canary：内存泄漏与冗余 Bitmap

Resource Canary 在 `Application.ActivityLifecycleCallbacks.onActivityDestroyed()` 回调里为已销毁的 Activity 建立 `WeakReference`（不阻止对象被回收的弱引用），把检查记录放入队列。后台线程按配置请求 GC，反复检查能否通过弱引用取到这个 Activity。

检查时还能取到对象，只能说明它尚未被回收。内存压力低、调试器已连接、GC 尚未执行或生命周期回调的时序都可能影响结果。模块会按配置重试、去重。达到设定的检查次数后，如果仍能取到对象，就把这条疑似泄漏记录交给 `DumpMode` 对应的处理器。

收到泄漏报告却没找到 HPROF 文件，先看选了哪个处理器。有的只报告对象信息，有的自动导出堆快照，有的通知用户手动导出。部分模式还会调用 `fork()` 创建子进程，由子进程导出或分析快照。再看系统版本。例如，上游的 `ForkDumpProcessor` 先报告疑似泄漏，再检查 API 级别。高于 31 时它就返回，跳过导出。

拿到 HPROF 后，客户端既可以用 `HprofBufferShrinker` 裁剪文件，也可以在设备上分析。接入前我们要按所选路径明确：原始或裁剪后的 HPROF 保存多久、是否允许上传、如何加密，以及分析进程允许用多少 CPU、磁盘和 PSS（按共享页比例计算的物理内存占用）。

重复 Bitmap 检测还有一道版本限制。上游命令行工具 [`CLIMain`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-analyzer-cli/src/main/java/com/tencent/matrix/resource/analyzer/CLIMain.java#L286-L301) 只在快照对应的 `sdkVersion < 26` 时调用 [`DuplicatedBitmapAnalyzer`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-analyzer-cli/src/main/java/com/tencent/matrix/resource/analyzer/DuplicatedBitmapAnalyzer.java#L87-L109)，后者要从可达的 Bitmap 里读取 `mBuffer`。所以分析 Android 17 的快照时，重复 Bitmap 这一项是跳过的；缓存有没有问题，要靠别的检查回答。低版本查到相同像素，也要先核对密度、色彩空间、可变性和生命周期，再决定能否合并。

对应实现可查看 [`ActivityRefWatcher`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-android/src/main/java/com/tencent/matrix/resource/watcher/ActivityRefWatcher.java) 与 [`processor` 目录](https://github.com/Tencent/matrix/tree/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-android/src/main/java/com/tencent/matrix/resource/processor)。当前上游默认观察入口面向 Activity；如果项目声明支持 Fragment 检测，应给出所用 fork 的 `FragmentLifecycleCallbacks` 和 watcher 代码，便于核对。


#### IO Canary：文件 I/O 的问题扫描

IO Canary 在 Native 层拦截 `open`、`read`、`write`、`close` 等调用，把文件路径、Java 调用上下文、线程、次数、字节数和耗时汇总给 detector（判定规则）做判定。它依赖上游 Matrix 公共组件内置的 xHook 风格 PLT Hook：PLT 是动态链接函数的跳转表，ELF（Executable and Linkable Format，可执行与链接文件格式）是 Android Native 库使用的二进制格式。

查一条漏报，先看 [Native 代理](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/cpp/io_canary_jni.cc#L343-L382) 装在哪里。上游只选了 `libopenjdkjvm.so`、`libjavacore.so` 和 `libopenjdk.so`，其中读写代理只装在 `libjavacore.so`。静态链接、内部直调、内联和其他符号路径都可能绕过这些重定位槽。

即使经过了槽，非主线程的代理也会直接调用原函数。比如后台线程打开文件，主线程再读，后台的 `open` 没有登记文件描述符（fd），[`OnRead`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/cpp/core/io_info_collector.cc#L45-L72) 就可能找不到对应记录。另一个容易看错的地方是字节数：这里累计的是成功调用传入的 `size`，短读时它可能大于实际返回的字节数。

三个公开 detector 的判定条件，我们按源码逐个过一遍：

- **主线程 I/O**：[检测器](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/cpp/detector/main_thread_detector.cc#L35-L47) 分开检查单次读写是否超过 13 ms、连续读写累计耗时是否超过配置阈值（默认 500 ms）。满足其中一项就会记录相应类型。在 Perfetto 里我们要看当时线程处于 Running、Runnable、Sleeping 还是 Uninterruptible Sleep，D 状态只是其中一种。
- **小缓冲区**：默认阈值为 4096 B，但源码还要求操作次数大于 20、平均每次请求的字节数小于阈值，并且连续读写耗时达到 13 ms——它找的是“频繁小 I/O 已形成可观测成本”，单次 2 KB `read()` 不会触发报警。
- **短时重复读取**：新路径的连续读写耗时至少达到 13 ms 才进入观察。[检测器](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/cpp/detector/repeat_read_detector.cc#L57-L105) 用当前时间减去列表末项的创建时间，超过 17 ms 就清空列表。路径、Java 线程、调用栈、文件大小和请求字节数都相同才累加，默认累计到 5 次就报告。匹配时只加次数，不刷新创建时间。标为写的记录也会清空该路径的列表；[采集器](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/cpp/core/io_info_collector.cc#L97-L125) 按首次计入的操作定类型。排查时还要区分缓存缺失、格式探测和有意分段读取。

Java 侧 `CloseGuardHooker` 通过反射替换 `dalvik.system.CloseGuard.Reporter`，用于发现未关闭资源。它依赖非 SDK 实现细节，所以要覆盖 user（量产）与 userdebug（可调试系统）构建、代码混淆、隐藏 API 策略和 OEM（设备厂商）ROM 各组合。反射失败时就降级并记录能力缺失，让业务启动照常进行——这是监控组件要守住的底线。

默认条件可在 [`io_canary_env.h`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/cpp/core/io_canary_env.h)、[`small_buffer_detector.cc`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/cpp/detector/small_buffer_detector.cc) 和 [`CloseGuardHooker`](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-io-canary/src/main/java/com/tencent/matrix/iocanary/detect/CloseGuardHooker.java) 中核对。


### KOOM：聚焦内存问题

KOOM（Kwai OOM）是快手团队开源的内存监控方案，名字里的 OOM 指 Out of Memory——进程再也要不到所需内存。它适合解决已经明确落在内存侧的问题；和 Matrix 的 Resource Canary 相比，KOOM 更像一个专项工具。

#### Java 堆泄漏检测

为什么堆占用已经很高，KOOM 却没留下 HPROF？先确认监控跑在主进程，再看 [`OOMMonitor.call()`](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-java-leak/src/main/java/com/kwai/koom/javaoom/monitor/OOMMonitor.kt#L112-L122) 有没有进入轮询。`sdkVersionMatch()` 返回 false 时，它会直接停止。上游 `DefaultInitTask` 在 [2.2.2](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.2/koom-monitor-base/src/main/java/com/kwai/koom/base/DefaultInitTask.kt#L24-L35) 只放行 API 21–34，[2.2.3](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-monitor-base/src/main/java/com/kwai/koom/base/DefaultInitTask.kt#L24-L35) 才扩到 API 21–37。如果自己用 `CommonConfig.Builder` 初始化，要按实际验证过的版本设置 `setSdkVersionMatch()`，这个开关默认是 false。

进入轮询后，Java 堆占用、线程数和打开的文件描述符数都有连续超阈值的计数逻辑。另有一条[快速触发路径](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-java-leak/src/main/java/com/kwai/koom/javaoom/monitor/tracker/FastHugeMemoryOOMTracker.kt#L36-L56)：堆占比超过高水位，或两次采样间已用堆内存的增量超过配置值，就可以直接触发。VSS（进程虚拟地址空间大小）也会采集，但这两个版本的 `OOMMonitor` 都没把它注册成独立触发器。

有了触发原因，还要检查 `enableHprofDumpAnalysis`、分析次数和期限、磁盘空间，以及进程是否已经触发过 dump。README 中的 `setHeapThreshold(0.9f)`、`setThreadThreshold(50)` 是测试配置，生产阈值要按设备分层和线上分布来定。

为缩短主进程冻结时间，KOOM 先暂停 ART VM（运行 Java/Kotlin 代码的虚拟机），再调用 `fork()` 创建子进程。子进程导出堆快照，父进程恢复虚拟机。发起 dump 的线程还要等子进程退出，它等了多久只是这条线程自己的数字，整个应用的暂停时间要分开量。`fork()` 后父子进程先共享内存页，任一方写入时才复制，这就是 Copy-on-write（写时复制）。KOOM README 提到的暂停时间“20 ms 内”是项目自测结果；堆规模、内存压力、ROM 修改和调度波动都会影响这个数字，落到我们自己的设备上要重新量。

[`OOMMonitor.dumpAndAnalysis()`](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-java-leak/src/main/java/com/kwai/koom/javaoom/monitor/OOMMonitor.kt#L285-L317) 调用 `ForkJvmHeapDumper` 写出 HPROF，随后请求启动 `HeapAnalysisService`。上游把这个服务放在 `:heap_analysis` 进程，用基于 Shark 的分析器查找泄漏候选和引用链。负责写文件的子进程和分析进程要分开看。

如果另外选择 `ForkStripHeapDumper`，子进程可以裁剪 HPROF。要把裁剪后的文件交给 Android Studio 或 MAT（Memory Analyzer Tool），先用上游的 refill 工具恢复所需记录。

代价也要摆出来：Dump、裁剪和分析可能运行数分钟，占用一个 CPU 核和较多内存，README 因此建议配合远程开关和采样。系统剩余内存偏低、内存压力已经较高时启动分析，反而可能放大 OOM 风险；所以触发器要同时检查前后台、剩余磁盘、充电状态、温度和进程重要性。

模块声明的四种 ABI、采样建议和文件恢复方法见 [KOOM Java 2.2.3 README](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-java-leak/README.md)。即使通过版本检查，仍要在目标 ROM 上验证暂停、fork、恢复、快照写出和解析。

<!-- gracker-diagram: ch15-10-06-koom-java-fork -->
![KOOM Java 的触发、fork 与分析](../../assets/diagrams/ch15/ch15-10-06-koom-java-fork.png)

图：VSS 是观察项。触发后，父进程恢复运行与子进程写文件可以重叠。测暂停时间、等待文件的时间和分析耗时，要分别取点。

#### Native 堆泄漏检测

`koom-native-leak` 采用“分配元数据 + 保守可达性扫描”的方案，其中保守扫描会把任何形似指针的值都暂时当作引用。我们把工作过程分成三步：

1. 通过 PLT Hook 记录 `malloc` / `free` 等分配路径的地址、大小和分配栈。

2. 周期性扫描寄存器、线程栈、全局区和 heap 中形似指针的值，把能到达的分配块标记为可达。

3. 将未标记块与分配元数据关联，输出地址、大小和分配栈。

这套方案有已知的漏报源：一个恰好长得像地址的整数或 allocator（内存分配器）残留值，可能把泄漏块继续标成可达；扫描时的线程与 allocator 状态也会影响结果。上游 README 给出的范围是 Android 7.0 / API 24 及以上、仅 `arm64-v8a`，并建议只在性能较好的设备上采样启用。

放到真机上，还要覆盖 16 KB page size（内存页大小）、目标 libc/allocator、PAC/BTI（ARM 的指针认证与分支保护）、unwind（栈展开，即逐帧回溯调用栈）和符号化配置。
在 2.2.3 中，周期检测用 [`LeakMonitor.start()`](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-native-leak/src/main/java/com/kwai/koom/nativeoom/leakmonitor/LeakMonitor.kt#L71-L116)，需要主动检查时用 `checkLeaks()`。上游已弃用直接调用 `startLoop()`、`stopLoop()` 和 `call()` 的方式，停止监控用 `stop()`。检测耗时，别放在主线程。这个版本还可以对小分配采样。读报告时我们先看 `samplingInfo`，再看记录的 `sampleWeight`；加权结果是估算值，样本数和实际分配次数是两个量，要分开读。

实现说明见 [`koom-native-leak/README.md`](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-native-leak/README.md)。

<!-- gracker-diagram: ch15-10-07-koom-native-reachability -->
![KOOM Native 的两类数据交叉匹配](../../assets/diagrams/ch15/ch15-10-07-koom-native-reachability.png)

图：PLT 记录仍未释放分配，私有 libmemunreachable 给出不可达区间，再关联分配栈。保守扫描会把形似指针值视作引用而漏报；API 24+、arm64 与 ptrace / dumpable 条件分别检查。

#### 线程泄漏检测

KOOM 的 `ThreadMonitor` 跟踪的是线程退出后的资源回收。pthread 是 POSIX 标准的 Native 线程接口。模块记录 `pthread_create` 的创建栈，跟踪 `pthread_exit`、`pthread_join` 和 `pthread_detach`。一个 joinable 线程退出后，如果过了配置的等待时间仍未 join 或 detach，它才是这类泄漏的候选。一直在运行的 Binder 线程或线程池 worker 不属于这种情况。

**在 Android 17 上，2.2.2 和 2.2.3 的线程监控都不会启动。** [模块 README](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-thread-leak/README.md) 写着 API 24+，但 [`ThreadMonitor.handleNativeInit()`](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-thread-leak/src/main/java/com/kwai/performance/overhead/thread/monitor/ThreadMonitor.kt#L68-L82) 在 `SDK_INT <= O` 或 `SDK_INT > UPSIDE_DOWN_CAKE` 时就返回 false。对应的版本窗口是 API 27–34，两个版本的 AAR 也只带 `arm64-v8a` 的 `libkoom-thread.so`。

如果线上没有线程告警，我们先看 `ThreadLeakListener.onError` 和库加载结果，确认监控启动了，再查创建栈、线程名、退出时间及 join/detach 状态。只有确认监控启动了的设备，才能算进「零泄漏」样本。

<!-- gracker-diagram: ch15-10-08-koom-thread-lifecycle -->
![joinable 线程退出后的回收状态](../../assets/diagrams/ch15/ch15-10-08-koom-thread-lifecycle.png)

图：ThreadMonitor 聚焦 joinable 线程退出后仍未 join / detach 的资源。判定标准是线程退出后有没有被回收；长期运行的业务线程属于另一类问题。

### Booster：把问题尽量拦在编译期

Booster 把工作放在构建期：检查或改写编译后的 class 与安装产物，既能统一处理应用及依赖中的特定调用点，也能产出检查报告。我们要清楚它看到的是构建期这一侧——结果描述的是静态代码和最终产物；某段代码在线上执行了多少次、耗时多少、在哪类设备上触发，要靠运行时数据回答。

#### 两种 Transform 的区别

这里有两个容易混淆的“Transform”，我们先把它们分开。早期 Booster 建立在 AGP 的 `com.android.build.api.transform.Transform` 接口上，该接口从 AGP 8.0 起已经删除；而 Booster 文档里的 “Transform based modules” 是它自己对字节码转换模块的分类，名称延续到了 5.x。据此推断 5.x 仍调用旧 AGP Transform API，是把分类名读成了接口名。

具体看发布包。[Booster 5.1.0 的 `registerTransform()`](https://github.com/didi/booster/blob/v5.1.0/booster-gradle-plugin/src/main/kotlin/com/didiglobal/booster/gradle/BoosterPlugin.kt#L70-L93) 在 `androidComponents.onVariants` 中注册任务，通过 `variant.artifacts.forScope(ScopedArtifacts.Scope.ALL)` 选择范围，再用 `use(...).toTransform(ScopedArtifact.CLASSES, ...)` 读写该构建变体的一组 class 产物。

[主分支 `49875b66`](https://github.com/didi/booster/blob/49875b6691018c081f7962aab021198e250b677b/booster-gradle-plugin/src/main/kotlin/com/didiglobal/booster/gradle/BoosterPlugin.kt#L169-L218) 多了一种选择。`booster.transform.mode` 默认为 `auto`：所有转换器都只处理单个 class 时，走 `variant.instrumentation.transformClassesWith()`；只要有一个需要分析整个程序，就走 Scoped Artifacts。构建日志会列出是哪几个转换器要求全量处理。强制改成逐类处理，依赖全局信息的转换器可能得不到正确结果。

还要记住一件事：编译期改写本身没有采集线程或定时器，但改写后的代码可能增加运行成本，线程重定向也会改变调度、公平性与故障表现。改写发生在构建期，成本可能落在运行时。

#### Booster 的主要优化能力

Booster 以独立模块提供检查、替换和产物处理能力；生产项目应逐个启用需要的模块、保存各自的报告，避免把整套插件当一个总开关用。

- **API 与字节码检查**：识别可能阻塞 UI 线程的 API、产物异常或不符合团队约束的调用。静态检查给出候选位置，是否在主线程执行仍需运行时确认。
- **线程改写**：`booster-transform-thread` 将 `Thread`、`Executors`、`ThreadPoolExecutor` 等创建路径替换为 Booster 的 instrument 包装类，以统一命名和线程池策略。它会改变第三方库的执行语义，必须覆盖队列饱和、拒绝策略、优先级、线程本地变量、关闭与取消行为。
- **资源索引内联**：`booster-transform-r-inline` 从 symbol list（资源符号表）解析资源 id，把字节码中的 `GETSTATIC R$*.field` 换成常量，并清理部分 R class 字段。AGP 的 non-final / non-transitive R、动态特性、资源 shrink、资源稳定 ID 和 library R 都会影响正确性；应比较改写报告、APK/AAB（应用包/应用发布包）、安装后资源访问和 R8 结果。
- **系统缺陷兼容模块**：Toast 模块把 `Toast.show()` 调用改写为 `ShadowToast.show(toast)`。在 API 25 上，wrapper 尝试替换 Toast 内部 Handler callback / runnable 来捕获 `BadTokenException`；它不是简单地给每个调用点包一层 `try-catch`，其他 API 上这个版本的 [`ShadowToast.show()`](https://github.com/didi/booster/blob/49875b6691018c081f7962aab021198e250b677b/booster-android-instrument-toast/src/main/java/com/didiglobal/booster/instrument/ShadowToast.java#L20-L49) 直接调用原来的 `toast.show()`。

这三个名字各管一件事。non-final R 说的是资源 ID 在编译期不是常量。non-transitive R 说的是每个模块生成的 R 类只包含自身资源，访问依赖资源得用依赖的 R 类。resource shrink 负责删除未使用资源。

这些模块和 Trace Canary 恰好构成静态与动态两类依据：Booster 报告“代码中存在某种调用或改写”，运行时 Trace 回答“调用是否发生、位于哪条路径、成本多大”。读结果时我们把两类分开下结论。

<!-- gracker-diagram: ch15-10-09-booster-artifact-transform -->
![Booster 构建改写与运行结果](../../assets/diagrams/ch15/ch15-10-09-booster-artifact-transform.png)

图：Booster 5.1.0 通过 Android Components 注册产物转换，模块改写 class，运行期再验证实际行为。Scoped Artifacts 不是旧 AGP Transform；改写可增加运行成本，发布产物版本需与 AGP 精确匹配。

源码依据包括 [`BoosterPlugin.kt`](https://github.com/didi/booster/blob/49875b6691018c081f7962aab021198e250b677b/booster-gradle-plugin/src/main/kotlin/com/didiglobal/booster/gradle/BoosterPlugin.kt)、[`RInlineTransformer.kt`](https://github.com/didi/booster/blob/49875b6691018c081f7962aab021198e250b677b/booster-transform-r-inline/src/main/kotlin/com/didiglobal/booster/transform/r/inline/RInlineTransformer.kt) 和 [`ToastTransformer.kt`](https://github.com/didi/booster/blob/49875b6691018c081f7962aab021198e250b677b/booster-transform-toast/src/main/kotlin/com/didiglobal/booster/transform/toast/ToastTransformer.kt)。

#### 版本兼容性怎么读

[Booster `v5.1.0` 的兼容表](https://github.com/didi/booster/blob/v5.1.0/README.md#L54-L73) 给出的是最低版本：

| AGP | Booster 发布线 | 判断 |
|---|---|---|
| 3.3–4.2 表中列出的版本 | 0.1.0+ 至 3.2.0+，按行选择 | 例如 AGP 4.2.0+ 对应 Booster 3.2.0+ |
| 7.0–7.4 | 4.x | 7.0 对应 4.0.0+，7.4 对应 4.16.3+；升级到 5.x 前先升级 AGP |
| 8.0 / 8.1 / 8.2 | 5.0.0+ | 5.x 支持字节码转换模块；多数旧 Task 模块已移除 |
| 8.3—8.5 | 表中为 N/A | <code>v5.<wbr>1.<wbr>0</code> 不能按发布表宣称支持 |
| 8.6 及以上 | 发布表没有对应行 | 不能从主分支 adapter 推断 5.1.0 artifact 已支持 |

主分支后来增加了 AGP 8.3–8.12 的适配代码。AGP 9.0 也一样：上游先删除了替代模块，随后又加入适配和[集成测试](https://github.com/didi/booster/blob/49875b6691018c081f7962aab021198e250b677b/booster-android-gradle-v9_0/src/integrationTest/kotlin/com/didiglobal/booster/android/gradle/v9_0/V90IntegrationTest.kt)。这些改动留在主分支上；Maven Central 上的 5.1.0 兼容到哪一步，要拿它自己的产物来验证。核对项目时，先从依赖解析结果确定实际产物，再对照同版本源码和 CI 构建结果。

所以升级前我们的验证至少覆盖 clean/incremental build（全量/增量构建）、configuration cache、并行构建、R8、Baseline Profile、test/benchmark variant（测试/基准构建变体）、动态特性、AAB（Android App Bundle）和 mapping/资源产物。官方兼容表与迁移说明见 [Booster README](https://github.com/didi/booster/blob/49875b6691018c081f7962aab021198e250b677b/README.md)，AGP 旧 Transform API 的删除与替代接口见 [Android Gradle plugin API updates](https://developer.android.com/build/releases/gradle-plugin-api-updates)。

### 启动优化框架：组织启动阶段的任务依赖

启动框架负责表达任务、依赖和等待点：SDK 自身的初始化工作量不会因它减少，Android 启动的生命周期约束也照样生效。所以做任何异步化之前，我们都要回答三个问题：首帧前是否必须完成、哪个线程允许调用、失败后谁负责降级或重试。

#### 核心思路：有向无环图（DAG）调度

大型 App 的 `Application.onCreate()` 和首个 Activity 生命周期里挤着各种工作：SDK 初始化、数据预加载、组件注册、路由表构建。它们可以表示为 DAG——任务是节点，依赖是有向边，入度表示一个任务尚未满足的前置依赖数量；入度为零的后台任务可以调度执行，依赖完成后再释放后继节点。

但并行数量越多，CPU 竞争、锁冲突、I/O 队列和 class loading 抖动也越大。调度器因此要限制并发、显式区分主线程任务与后台任务，并把首帧必需节点的最长依赖链当作关键路径——任务总耗时下降而关键路径变长时，启动指标照样退化。

我们还要区分“组件发现”和“并行调度”这两件事。[Jetpack App Startup](https://developer.android.com/topic/libraries/app-startup) 通过一个共享 `InitializationProvider` 发现 `Initializer`，由 `dependencies()` 声明顺序，也支持手动延迟初始化；但 `create()` 不会自动切到后台线程。迁移时要移除旧的初始化 Provider；改成手动初始化，要先关闭对应组件的自动初始化，并检查受影响的依赖。需要并行 DAG、线程选择或阻塞等待指定节点时，这部分由业务调度层负责。

<!-- gracker-diagram: ch15-10-10-startup-dag -->
![启动 DAG、并发约束与锚点等待](../../assets/diagrams/ch15/ch15-10-10-startup-dag.png)

图：依赖完成才释放后继，主线程锚点等待会进入启动关键路径。图中任务是假设示例，不表示实测时长；App Startup 本身不提供通用后台并行调度器。

#### 典型框架对比

**Alpha** 是阿里开源的早期 DAG 调度样本，支持任务依赖、优先级和线程池。仓库已归档、代码提交停在 2018 年；我们读它学设计就好，直接当新项目依赖并不合适。

**Anchors** 在图调度上增加“锚点”：`AnchorsManager.start()` 可以阻塞等待指定节点完成，异步节点由线程池驱动，同步节点投递到主线程，也支持显式 block/unlock。锚点放在 `Application.onCreate()` 会直接占用主线程启动窗口，所以应只等待首个可交互页面不可缺少的节点。上游最新版本记录为 2022 年的 `v1.1.8`，接入现代 Kotlin 和 AGP 项目前要自行回归。

**hacket/AppInit** 用 `@AppInitTask` 标注任务 id、进程、优先级、依赖和是否后台执行，通过 KAPT/KSP（Kotlin 注解处理与代码生成工具）收集任务，也提供 AndroidX Startup 入口。仓库与 Maven `1.0.1` 线停在 2022 年。项目里的 `@AppInit` 若来自另一个同名库，先确认 group id（依赖坐标中的组织标识）与仓库再下结论，免得把不同实现的能力写到一起。

选型时可用四项验收：

1. 循环依赖在构建期或启动早期失败，并给出完整环路。
2. 每个任务有线程约束、进程范围、超时、失败策略和幂等说明；幂等表示重复执行不会产生额外副作用。
3. Trace 中能看到任务排队、执行、等待和关键路径，线上指标能关联调度版本。
4. 用 Macrobenchmark 比较冷启动分位数，同时检查首帧、完全绘制、CPU time、主线程 I/O 和后台抢占。

上游状态可从 [alibaba/alpha](https://github.com/alibaba/alpha)、[DSAppTeam/Anchors](https://github.com/DSAppTeam/Anchors) 与 [hacket/AppInit](https://github.com/hacket/AppInit) 核对。

### 再补几类经常被漏掉的工具

#### LeakCanary：本地泄漏排查工具

LeakCanary 在 debug / 测试构建中观察应被回收的对象，dump heap 后用 Shark 分析引用图，并给出到 GC root（垃圾回收器始终视为可达的根引用）的保留路径。官方 `2.14` 接入示例明确使用 `debugImplementation`，这与 KOOM 面向采样式线上取证的部署目标不同。

- LeakCanary 适合研发复现、自动化测试和本地引用链解释。
- KOOM 提供阈值触发、fork dump、Native heap 与 pthread 资源监控，更偏受控线上采样。

两者都会遇到 heap dump 成本、对象暂时存活和框架已知引用这些问题。报告里的 reference path（引用路径）只回答“对象为何仍可达”；“在哪一行置 null”要我们自己结合 owner（持有者）生命周期、泄漏对象的 retained size（连带保留的内存大小）和重复频率去定位。

当前稳定接入说明见 [LeakCanary Getting Started](https://square.github.io/leakcanary/getting_started/)。`3.0-alpha-9` 可用于跟踪演进；替换稳定线之前，先准备好回归计划。

#### Firebase Performance：接入成本较低的平台型方案

Firebase Performance Monitoring 的 Android SDK 会自动采集 app start、前后台时长和 screen rendering；加入 Gradle 插件后还会插桩 HTTP/S 请求与 `@AddTrace`。自定义 Trace 可以补充 duration（持续时间）、metric（数值指标）和 attribute（筛选属性）。想要快速拿到按设备、版本、国家等维度聚合的趋势，它比较合适。

官方文档写明，多进程 Android App 只支持主进程。HTTP payload size（请求或响应正文大小）依赖 `content-length`，可能不准。Android 上的[启动 Trace](https://firebase.google.com/docs/perf-mon/app-start-foreground-background-traces?platform=android) 从 `FirebasePerfProvider.onCreate()` 完成计到首个 Activity 的 `onResume()` 被调用；它和页面可交互时间是两回事，要分开取。接入前我们还要审查数据收集开关、URL 聚合、属性基数（不同属性值的数量）、地区合规和 BigQuery 成本。

能力和限制见 [Firebase Android 接入文档](https://firebase.google.com/docs/perf-mon/get-started-android) 与 [Performance Monitoring 概览](https://firebase.google.com/docs/perf-mon/)。

#### Measure：更完整的平台视角

Measure 同时提供客户端 SDK、后端与 Web UI，可托管也可自托管。按 2026 年 10 月 25 日的版本基线，Android SDK 为 `0.22.0`，自托管平台为 `0.13.0`，接入时要核对两者是否兼容。它以 session timeline（按时间排列的会话事件）组织点击、导航、HTTP、log、crash、ANR、Trace 和 bug report，并提供 app health 与 adaptive capture（服务端动态调整采集量）。

平台化的代价在运维和数据模型复杂度。评估时我们逐项验证：采样决策能否远程下发、会话数据如何脱敏、离线缓存上限、用于还原混淆栈的符号表和 mapping 保留期、服务端升级，以及一次事故要关联的字段能否稳定落在同一个 session。

项目范围与自托管入口见 [measure-sh/measure](https://github.com/measure-sh/measure)。

#### DoKit：更像研发工具箱

DoKit 把 App 信息、沙盒浏览、网络、UI 检查、启动耗时、FPS 等能力放进设备端入口，适合开发和测试现场，还包含 AOP（面向切面编程）/字节码与平台服务相关功能。接入前我们要区分三类东西：仅 debug 生效的 kit、会修改构建产物的插件、依赖远端服务的功能；上游 README 也明确建议只用于 Debug 环境。

GitHub release 页面、README badge 与 AGP 8.6 相关 feature 分支显示的 Android 版本线并不一致。新项目应从所需 kit 反推最小依赖，按选定 artifact 逐项验证 AGP/Kotlin/R8 兼容性，避免因为一个调试入口引入整套运行时代码。至于大规模生产采样、后端聚合和告警，要交给平台型方案去做。

项目能力与数据收集说明见 [didi/DoKit](https://github.com/didi/DoKit)。

#### BlockCanary：理解 Looper 监控的历史样本

BlockCanary 的仓库没有正式 release，代码更新长期停滞，不适合当新项目的生产依赖；但它仍是理解 Looper `Printer` 卡顿监控的历史样本。`Printer` 接收主线程 Message 分发前后的日志回调，BlockCanary 在超时期间采集主线程栈。这套方法覆盖的是主线程消息分发这一段，RenderThread、GPU、SurfaceFlinger 和系统调度我们要交给其他工具去看；它还会和其他 `setMessageLogging()` 使用者争用同一个回调入口。

源码见 [markzhai/AndroidPerformanceMonitor](https://github.com/markzhai/AndroidPerformanceMonitor)。

#### Rabbit：设备端调试入口

Rabbit（`SusionSuc/rabbit-client`）把页面信息、性能观察和调试入口放在设备 UI 中，定位接近 DoKit 一类研发工具箱。其 `v1.0-beta` 发布于 2020 年，仓库代码更新停在 2023 年。现在的项目若保留它，我们应限制到 internal/debug variant（内部或调试构建变体），并检查 exported component（可被其他 App 调用的组件）、网络代理、文件访问和隐私权限。

源码与发布记录见 [SusionSuc/rabbit-client](https://github.com/SusionSuc/rabbit-client)。


### Rhea / btrace：字节跳动的 Trace 工具

Rhea 后续以 `btrace` 开源。旧文章常把 Rhea 1.0、2.0 和“Rhea 3.0”连成一套方法插桩方案，但当前 `btrace 3.x` 已经换了技术路线——我们读历史资料时要按版本拆开，避免把旧架构写成 3.1.0 的现状。

#### 2.0 与 3.x 的技术路线

我们先看 2.0。`btrace 2.0` 依赖编译期方法插桩，即在方法入口和出口加入记录代码：被插桩方法能拿到较精确的进入/退出时序，代价是构建和维护成本，而且只覆盖打进 APK 的方法，系统 framework 方法不在范围内。早期 Rhea 对 `trace_marker`（向内核 Trace 写入用户事件的接口）竞争、用户态缓存和异步转储的探索仍有历史价值；原团队公布的开销数字来自特定版本与测试环境，换到当前设备要重新测。

到了 `btrace 3.x`，Android 路径改为“同步回溯 + 动态插桩”：

- 在目标线程经过高频叶子节点（调用栈底部、当前未再调用其他方法的位置）或阻塞点时，同步遍历 ART stack（运行时调用栈），先保存 method pointer（指向 ART 方法元数据的地址），再批量符号化为类名和方法名。
- 使用 ShadowHook 动态代理 allocation（对象分配）、`MonitorEnter`（进入 `synchronized` 锁）、`Object.wait`、`Unsafe.park`（线程挂起等待）、GC 等点，在进入或退出时触发回溯。记录同时区分 wall time（真实经过时间）与 thread CPU time（线程实际占用 CPU 的时间）。
- Android 8.1 及以上默认使用 Perfetto 模式，合并 App Trace 与设备可提供的 atrace/ftrace；atrace 提供 Android 用户态与 Native 类别事件，ftrace（Linux 内核跟踪机制）提供内核事件。旧系统可退回 simple 模式，只保留 App Trace。

这样做的收益是省掉周期性 suspend/resume（暂停并恢复目标线程）的部分成本，还能观察系统方法；代价是它仍依赖触发点——线程长时间停在没有插桩点的计算或阻塞路径中，采样就会出现空洞。生成的函数时长来自相邻 stack sample（调用栈样本）的重建结果，与逐方法入口/出口的精确计时是两回事。

<!-- gracker-diagram: ch15-10-12-btrace-stack-reconstruction -->
![btrace 3.x 的同步回溯与时间重建](../../assets/diagrams/ch15/ch15-10-12-btrace-stack-reconstruction.png)

图：动态触发点同步取栈，先保存方法地址，再符号化和重建 Trace。缺少触发点的执行会形成空洞；相邻栈样本重建不是逐方法进入/退出精确计时，分配监控排除 Android 15+。

#### 当前开源版本的使用条件

`v3.1.0` 的 README 和原理说明列出了这些使用条件与限制：

- Android 8.0 及以上；
- 设备与 App 都是 64 位；
- Java 对象分配监控尚未适配 Android 15 及以上；
- PC 端需要 adb、Java、Python 3，设备要安装集成 btrace 的 APK；
- online support（线上用户采集）仍列在 roadmap（后续计划）中。

所以 btrace 适合连接设备的深度 Trace 和内部构建诊断。我们要把它用到线上用户身上，还得补上受控触发、权限、缓冲区上限、加密上传、超时、符号管理与远程紧急关闭。它会接触 ART 内部符号和 ShadowHook，回归范围要包括 `android-17.0.0_r1` 对应的 Pixel/AOSP 镜像及目标 OEM ROM；Perfetto 中出现的内核事件，以设备实际导出的字段为准，只有内核版本相符时才对照 [`android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/)。

当前原理与限制见 [btrace README](https://github.com/bytedance/btrace/blob/v3.1.0/README.MD) 和 [btrace 3.0 Introduction](https://github.com/bytedance/btrace/blob/v3.1.0/INTRODUCTION.MD)；早期方法插桩路线可对照[抖音 Rhea 文章](https://mp.weixin.qq.com/s/vkBeZ6hmVn_RaXS5Xv_L2g)阅读。

### 工具选型指南

我们选型时从“要保留什么线索”开始，再看采集方式和维护成本。

#### 按场景选择

我们按目标找候选能力，再核对选型前的硬条件。

| 目标 | 候选能力 | 选型前的硬条件 |
|---|---|---|
| debug Java 泄漏 | LeakCanary | debug/test variant；可接受 heap dump 与本地分析 |
| 受控线上 OOM 取证 | KOOM Java | 远程开关、采样、磁盘/内存保护、HPROF 合规 |
| Native 分配或 pthread 资源 | KOOM Native、KOOM Thread、Matrix 对应模块 | 分开核对 API 和 ABI；Android 17 排除 KOOM 2.2.2 / 2.2.3 的 Thread 模块。其余模块回归 ROM、栈展开和页大小 |
| 卡顿、启动、I/O 线索 | Matrix 对应模块 | 使用方法插桩时确认插件兼容 AGP；自建数据上传与聚合 |
| 构建期扫描与替换 | Booster 或自研 AGP 插件 | AGP/Booster artifact 精确匹配；改写报告可审计 |
| 会话聚合与告警 | Firebase Performance、Measure | 数据地区、脱敏、成本、主进程/多进程范围满足要求 |
| 连接设备的函数级 Trace | btrace + Perfetto | Android 8+、64 位、PC/adb；Android 17 真机验证 |
| 启动依赖管理 | AndroidX Startup、自研 DAG、Anchors/AppInit | 先定义关键路径、线程约束、超时与失败策略 |

#### 组合使用的注意事项

**开销会叠加。** 方法探针、Looper 监听、Native Hook、调用栈回溯、heap dump、裁剪与上传都在消耗资源。上游给的固定百分比只是他们的数据；我们自己的数字要用目标低端机、Android 版本、采样率与典型业务跑 Macrobenchmark 和长时间稳定性测试，并用 Perfetto 检查监控线程本身。

**Hook 链会冲突。** 两个库同时改写 `open`、`malloc` 或 ART 符号时，链顺序、原函数指针、unhook（撤销 Hook）和递归保护可能互相破坏——递归保护就是用来防止 Hook 回调再次调用同一被拦截函数的。ByteHook 支持同一函数挂多个 Hook，这一点 xHook fork 或另一套 Inline Hook 未必具备，混用前要单独验证。接入清单里应画出每个符号由哪个模块负责、链顺序如何，再通过故障注入（主动模拟初始化失败等异常）验证任一模块关闭时其余模块仍工作。

**数据需要共同主键。** 卡顿、OOM、网络和启动数据若各自使用不同 session、时间源、版本号与用户匿名标识，事后就关联不起来。时间源方面，monotonic clock（单调时钟）不倒退、不受手动校时影响，不同单调时钟对休眠的计入方式仍可能不同；wall clock 则是日历时间。所以平台应记录具体 clock ID、单位和时钟关联信息，并统一 process start id、session id、build id、mapping id（混淆映射版本）、ABI、page size 和采样配置——这件事比统一 UI 更优先。

**监控必须可关闭。** 远程开关要支持按模块、版本、设备层级和采样组关闭，并设置本地最大磁盘、内存、CPU 时间、上传次数与超时上限。监控代码自己发生崩溃、ANR 或 OOM 时，我们要能判断它有没有参与事故。

### 从信号到平台：统一可观测性数据定义

同一个「没数据」，可能是 API 还不可用，也可能是回调丢了、采集请求被限流，或者记录已经被覆盖。设计上传字段前，先看平台到底能提供什么。

| 信号 | 适合回答的问题 | 主要边界 |
|---|---|---|
| <code>Jank<wbr>Stats</code> | 在活动 Window 上关联每帧的卡顿判断和 UI 状态 | 需要非空 DecorView；API 24 以前依赖估算。回调里的 FrameData 会复用，异步处理前先复制所需字段 |
| <code>Frame<wbr>Metrics</code> | API 24+ 可读布局、绘制、同步和交换缓冲区等阶段耗时；GPU_DURATION 和 DEADLINE 从 API 31 起提供 | <code>getMetric()</code> 返回 -1 表示指标不可用。回调过慢会丢报告，丢报告数不等于掉帧数 |
| <code>Application<wbr>Exit<wbr>Info</code> | API 30+ 可查进程退出原因、重要性和最近一次采样的 PSS/RSS（按比例分摊的物理内存/常驻内存） | 内存值并非退出瞬间的读数，没采到可为 0。历史记录有限，Trace 可能为空；隐藏的 subreason 不是公开契约 |
| <code>Profiling<wbr>Manager</code> | API 35+ 可请求系统 Trace、堆分配采样、Java 堆对象图和调用栈采样 | 请求可能延迟或被限流，不能保证有结果。交付数据经过脱敏；堆转储、堆采样和栈采样针对发起请求的进程 |
| Android Vitals | 用户允许采集后，Google Play 聚合的线上稳定性、性能与功耗基线 | 聚合定义不替代单次故障的本地证据 |

比如线上报了一次主线程长时间无响应，应用下次启动时，可以在 API 30 及以上调用 `activityManager.getHistoricalProcessExitReasons(packageName, 0, 0)`，按进程名和时间匹配最近的退出记录。先核对 `getReason()`，再看 `getTraceInputStream()`。进程可能从 ANR 恢复，后来因别的原因退出，记录里却仍带着早先的 ANR Trace。API 31 起，Native 崩溃还可能附有 protobuf 格式的 tombstone。它保存在另一个环形缓冲区里，即使退出记录还在，文件也可能已经被覆盖。

设计采样策略之前，我们先把平台内的数据分一下层：metric 是低成本数值，event 是一次离散事实，span 表示有起止的操作，profile 是较大的深度诊断产物，snapshot 则是 HPROF、tombstone（Native 崩溃记录）、ANR Trace 或截图。这几种数据要分开命名、分开设计采样策略，都叫“Trace”会把处理方式也混在一起。

自建 schema（字段与类型约定）至少保留 event time、monotonic time、session/process start、app/build/mapping ID、设备与系统版本、metric 单位、sampling rule/probability（采样规则/概率），以及大型 artifact 的 hash（内容摘要）、大小、类型、加密和过期时间。数据模型还要能区分“没有发生”“没有采集”“被采样丢弃”“上传失败”和“解析失败”这几种状态；把它们都存成 `null`，发生率与覆盖率就会失真。


Session ID 表示一段使用期，Trace ID 表示一次操作或请求树，两者都不要从账号、手机号或设备标识直接生成。跨端传播优先用 W3C `traceparent` 请求头传递 Trace 上下文，并只向允许的自有域名发送。URL、SQL、页面标题和堆对象这类高基数字段可能产生大量不同取值，先按允许清单去掉敏感内容，再归一化；只做哈希，匿名没有保证，高基数问题也原样保留。HPROF、截图与 Trace 则用独立的权限和保留期。

采样预算也按数据类型分开：crash/ANR 事件可保持高覆盖，frame 与网络 span 用稳定规则采样，大型 profile/snapshot 只在异常、系统触发或远程诊断窗口内获取。接入前后我们都在低端设备上比较启动、帧、内存、功耗、磁盘和网络开销；远程开关必须能按模块紧急关闭。

### Hook 能力的选型前提

Matrix、KOOM、btrace 这些工具会用到 PLT Hook、Inline Hook、ART/JVMTI 或构建期字节码改写：Inline Hook 直接改写目标函数开头的机器指令，JVMTI 是 Java 虚拟机的调试与监控接口。看到“使用了 Hook”只是个起点，兼容性要看它具体用的是哪一种介入方式。

选型时，我们要记下目标符号、拦截位置、装载时机、链式调用规则和失败时的降级方案。按目标 ROM、ABI 和 4 KB / 16 KB 页大小列出测试组合后，分开验证两件事：启用 BTI/PAC 或 CFI（Control-Flow Integrity，控制流完整性）时，代理调用能否正常执行？做 unwind 时，能否从代理函数回溯到调用方？

## 插桩与 Native Hook 的实现约束

当我们确定要补哪些信号之后，Hook 才成为候选实现手段。这一节讨论链接器、指令重定位、线程安全和平台防护如何决定一个 Hook 方案能否长期运行。

Hook 适合补上现有观测手段看不到的调用处。例如 Perfetto 已经指出主线程在一次 JNI（Java Native Interface，Java 与 C/C++ 的调用边界）调用内停留了 40 ms，但 trace 里没有这段 native 代码的阶段信息；这时我们可以在自有进程内拦截少量目标函数，记录耗时、参数分类或调用栈。

先把能力范围说清楚：普通应用进不了另一个应用的进程，用于线上 SDK 的 Hook 代码仍要随 APK 或 AAB 打包、由目标进程加载；Frida、Xposed 一类外部注入方案则依赖调试、root、定制系统或专用运行环境。两类方案的权限模型、风险和发布方式不同，结论要分开下。

这一节的讨论范围是自有应用进程中的性能观测；ELF 重定位、ART 和应用域 SELinux 规则对应的源码版本，以本章开头的基线为准。需要更深入的三类 native 方案对比时，可继续阅读 [20.12 Native Hook 技术选型与实现](../../part5-app/ch20-stability/12-native-hook-technology-selection-implementation.md)。

### 先判断是否需要 Hook

我们先清点已有稳定入口的信号：

- Java/Kotlin 业务阶段可用 `android.os.Trace`、AndroidX Tracing 或 Perfetto SDK Track Event（轨道事件）；
- Native 自有代码可用 [NDK ATrace](https://developer.android.com/ndk/reference/group/tracing) 或 Perfetto SDK。NDK 是 Android Native Development Kit。同步区间从 API 23 起可用，开始和结束要在同一线程配对。异步区间和计数器从 API 29 起可用；
- CPU 热点可用 `simpleperf`、Android Studio Profiler 或 Perfetto callstack sampling（调用栈采样）；
- Native 分配从 Android 10 起可用 heapprofd（Perfetto 的堆分配采样器）。Java 对象的保留关系看堆快照，分配热点从 Android 12 起可用 ART allocation profiling；
- API 35 起可用 [`ProfilingManager`](07-profiling-manager.md)。官方建议大多数场景优先用 AndroidX 封装。直接调用 `requestProfiling()` 时，要在请求中或事先全局注册成对的 executor 和 listener。Java 堆结果是 Perfetto 对象引用图，不是可交给 HPROF 工具的文件；
- 自有字节码可在构建期使用 AGP instrumentation API 和 ASM 插桩，ASM 是 Java 字节码读写库。

这些入口都有文档化契约，升级成本通常低于运行时修改 ELF 或 ART 内部状态。Hook 适合的场景因此比较具体：目标范围有限、现有工具缺少所需字段、团队能维护兼容组合，三者齐备再考虑。

看 heapprofd 的空报告，先查构建类型。在量产 `user` 系统上，用 Perfetto 从设备外部采集时，目标应用要允许 `profileable` 或 `debuggable`。还要看启动时机和缓冲区：应用早期的部分分配可能没被记录，缓冲区溢出也会让采集提前结束。

heapprofd 默认采样 `malloc/free` 等 Native 分配与释放。改采 ART 分配后，能看到对象创建时的栈，看不到对象何时被回收，也看不到谁还持有它。比如滑动列表时反复分配大对象，可以先看分配栈；页面退出后对象还在，就该看堆快照里的引用链。ATrace 记录的是代码主动写入的事件，`simpleperf` 主要采样 Linux perf 事件，三者回答的问题不同。

### 四种介入方式

我们先看每种方式改的是哪里、能覆盖什么、主要代价在哪。

| 方式 | 修改位置 | 能覆盖什么 | 主要代价 |
|---|---|---|---|
| 构建期字节码插桩 | 自有 class 的字节码 | 已参与构建的 Java/Kotlin 方法 | 增加构建复杂度，不能覆盖系统和 native 代码 |
| PLT/GOT Hook | 调用方 ELF 的动态重定位槽 | 经该槽调用的外部 native 符号 | 逐调用方生效，绕过 PLT 的调用不会命中 |
| Inline Hook | 目标函数入口或指定指令 | 到达被改写地址的 native 调用 | 要重定位指令并管理可执行内存，架构适配复杂 |
| ART 内部方法 Hook | <code>Art<wbr>Method</code>、入口点或运行时调度状态 | Java/Kotlin 运行时方法 | 依赖私有实现，还受解释器、JIT、AOT、内联和 deoptimization（去优化）影响 |

表里的 PLT（Procedure Linkage Table，过程链接表）与 GOT（Global Offset Table，全局偏移表）用于动态链接调用，JIT 和 AOT 则分别指运行时即时编译与安装期或构建期预编译。Xposed、Dexposed、SandHook 和 Epic 属于运行时方法 Hook，与构建期 ASM 工具是两类东西。一个工具还可以组合多种介入方式——Matrix TraceCanary 的方法耗时用构建期插桩，Looper 和帧监控用运行时公开或反射入口。


#### 构建期插桩

对我们自己维护的 App，构建期插桩通常是方法级监控的低风险方案：插桩器在方法进入、正常返回和异常退出处写入轻量调用，运行期无需推测 `ArtMethod` 布局。

它仍有三类盲区：

- 没有经过当前插桩任务处理的第三方预编译 class、JAR 或 AAR（Android Archive 库包）；
- framework、boot class path（启动类路径）和 native 调用；
- R8 处理后被删除、合并或内联的方法。

映射文件必须与产物版本绑定：方法 ID 表、R8 mapping（混淆前后名称映射）和 APK 版本一旦错配，采集结果就会被还原成错误的方法名。

#### 外部注入和进程内 SDK

外部注入框架拥有额外的进程控制能力，适合实验室调试、安全研究或受控设备；线上性能 SDK 运行在应用自己的 SELinux domain（安全域）里，只能访问进程已映射且策略允许操作的对象。因此后文我们提到的 ByteHook、ShadowHook、Matrix 和 KOOM，都按“库已被应用加载”来理解。

### PLT/GOT Hook：改的是调用方

我们先明确主角：DSO（Dynamic Shared Object）就是进程加载的 ELF 共享对象，Android 中通常是 `.so`。一个 DSO 调用另一个 DSO 导出的函数时，编译器通常生成经 PLT 跳转的调用；动态链接器处理 `R_*_JUMP_SLOT` 等 relocation（重定位）记录后，把解析出的函数地址写进调用方的 GOT 槽，PLT 代码再从该槽读取目标地址。

下面的图用于区分“函数实现”和“调用方重定位槽”。

```mermaid
flowchart LR
    A["libfeature.so<br/>call malloc@plt"] --> B["libfeature.so<br/>GOT relocation slot"]
    B --> C["libc.so<br/>malloc"]
    B -. "替换槽内容" .-> D["proxy_malloc"]
    D --> C
```

从图上看，Hook 修改的是 `libfeature.so` 自己的 GOT 槽，`libc.so` 中的 `malloc` 实现原样未动；另一个 `libcodec.so` 有独立的重定位槽，要单独处理。目标 DSO 内部的局部调用、编译器直接分支、保存过的函数指针以及 `dlsym()` 返回值直接调用，都可能绕过这个槽。


#### Android linker 的立即绑定

我们先看 `bionic/linker/linker.cpp`，它在处理 `DT_PLTGOT` 时明确写着 `RTLD_LAZY is not supported`：`link_image()` 调用 `relocate()` 填充跳转槽，随后调用 `protect_relro()` 把 GNU RELRO（Relocation Read-Only，重定位后只读）区域设为只读。也就是说，Android 上没有 glibc 风格的“第一次调用时再解析”窗口。

这带来两个直接推论。若只要求拦截安装后的调用，Hook 可以在 `dlopen()` 返回后执行；若要覆盖构造函数或 `.init_array` 内的调用，就必须赶在这些调用之前完成。

改槽时仍必须先取得 GOT 所在内存页的写权限：ByteHook `v1.1.2` 的 `bh_elf_get_protect()` 识别 `PT_GNU_RELRO`，`bh_util_set_addr_protect()` 按运行时页大小对齐后调用 `mprotect()`（修改内存页权限）加上写权限。同版本里“写完恢复原权限”的调用仍被注释，改写后未必恢复只读——评估时应单独记录这一实现选择；反过来，把 GOT 描述成始终可写，又会漏掉 full RELRO（所有可保护重定位区都转只读）的常见情况。

IFUNC（indirect function，间接函数）用 resolver（解析函数）在装载时选择具体实现：Android linker 执行 resolver 后，把结果写入相应重定位位置。PLT Hook 能否命中，仍取决于调用路径是否经过被改写的槽，只看符号类型还不够。

<!-- gracker-diagram: ch15-10-16-eager-binding-relro -->
![立即绑定、RELRO 与改槽权限](../../assets/diagrams/ch15/ch15-10-16-eager-binding-relro.png)

图：Android 链接时解析重定位，再保护 RELRO；Hook 改槽需取得所在页写权限。构造函数里的调用，只有装在它执行之前的 Hook 才采得到；ByteHook 1.1.2 写后恢复原保护的调用仍被注释。

#### ByteHook 的调用方模型

ByteHook 提供 single、partial 和 all 三种任务，分别选择单个调用方、由 `caller_allow_filter` 回调筛选部分调用方，或选择全部调用方 DSO。上游还会在新 ELF 加载后继续执行尚未完成的任务：partial / all 会持续匹配后续调用方，single 在目标调用方找到并执行后结束。这比只扫描一次 `/proc/self/maps`（当前进程的虚拟内存映射清单）更适合存在动态特性模块或晚加载 SDK 的进程。版本方面，`v1.1.2` 的 release 说明新增 Android 17 兼容性，但其测试只写到 Android 17 QPR1 Beta 4；QPR 是 Quarterly Platform Release（季度平台更新）。上游的测试到此为止，量产设备上的验证要我们自己做。

下面代码展示 `pthread_create` 代理的 API 形状。计数函数必须无分配、无锁或能证明不会再次触发目标调用。

```c
#include <errno.h>
#include <pthread.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdatomic.h>
#include "bytehook.h"

typedef int (*pthread_create_t)(
    pthread_t *, const pthread_attr_t *, void *(*)(void *), void *);

static _Atomic uint64_t g_thread_create_count;
static bytehook_stub_t g_stub;

static int proxy_pthread_create(
    pthread_t *thread,
    const pthread_attr_t *attr,
    void *(*start_routine)(void *),
    void *arg) {
  int incoming_errno = errno;
  atomic_fetch_add_explicit(
      &g_thread_create_count, 1, memory_order_relaxed);
  errno = incoming_errno;
  int result = BYTEHOOK_CALL_PREV(
      proxy_pthread_create, pthread_create_t,
      thread, attr, start_routine, arg);
  int result_errno = errno;
  BYTEHOOK_POP_STACK();
  errno = result_errno;
  return result;
}

static bool register_hook_task(void) {
  if (g_stub != NULL) return true;
  g_stub = bytehook_hook_all(
      "libc.so", "pthread_create",
      (void *)proxy_pthread_create, NULL, NULL);
  return g_stub != NULL;  // 任务句柄，不是命中证明
}
```

这段代码只展示代理 API 的形状：假定 ByteHook 已以 automatic 模式完成初始化，控制线程串行调用登记函数，也省略了计数读取和 unhook。启用前应确认该 ABI 上 `atomic_is_lock_free(&g_thread_create_count)` 为真；否则就更换计数方式或停用该探针，C11 原子是否无锁以这条确认为准。返回非空 stub 只表示拿到任务句柄，生产实现还需传入 `hooked` 回调、按调用方记录 `status_code`，并用已知调用验证代理命中；计数只统计尝试次数，线程创建成功数要单独统计。`BYTEHOOK_CALL_PREV()` 获取当前代理链中的前一个实现，`BYTEHOOK_POP_STACK()` 维护代理栈状态；C++ 代码可在函数开头使用 `BYTEHOOK_STACK_SCOPE()`，让作用域退出时自动清理，多个 return 分支就不会漏掉 `POP_STACK`。

示例只做计数——在线上回调里打印日志或抓完整栈，会明显改变线程创建路径。


#### xHook 的位置

[xHook 上游](https://github.com/iqiyi/xHook) 声明的范围只到 Android 10（API 29）。KOOM 的部分模块仍通过 xHook 改写 ELF 重定位槽；这是 KOOM 一侧的用法，xHook 上游的支持范围仍然到 Android 10 为止。维护已有项目时，我们先确认打进包的是哪个分支，再测 16 KB 页、RELRO、CFI、晚加载 DSO 和目标 ABI。新项目还可以对照 ByteHook 的代理链与晚加载处理。

### Inline Hook：改写函数入口

Inline Hook 换了一个改法：在目标函数入口写入跳转，让所有到达该地址的调用转向代理函数。为了还能调用原实现，框架保存被覆盖的指令、重定位到 trampoline（跳板代码区），执行后再跳回原函数剩余部分。

这个过程包含三项难点，我们逐条看：

1. 入口处被覆盖的指令要放得下跳转，覆盖范围以整条指令为单位，避免截断半条指令；
2. 被搬走的 PC-relative（相对当前指令地址寻址）指令要按 trampoline 的新地址重新编码；
3. 写入完成后要刷新指令缓存，并处理并发线程可能正在执行入口指令的情况。

落到指令集上：ARM64 指令固定为 4 字节，`B`/`BL` 的直接跳转范围约为 ±128 MiB，远距离代理常借助目标附近的 branch island（分支跳板岛）再从 island 做绝对跳转。AArch32 是 32 位 ARM 执行状态，同时存在 ARM 和 Thumb 编码；函数地址最低位的 Thumb 标记只适用于 AArch32，64 位 AArch64 没有 Thumb 模式。

<!-- gracker-diagram: ch15-10-18-inline-trampoline -->
![Inline Hook 的入口与原指令恢复路径](../../assets/diagrams/ch15/ch15-10-18-inline-trampoline.png)

图：入口跳转到代理；调用原实现时，先执行重定位的被覆盖指令，再回到剩余函数。图是简化机制，ARM64 release 常借近址 island；地址范围、重定位、页权限和缓存同步都可能导致安装失败。

#### ShadowHook 的公开 API

ShadowHook `v2.0.1` 可以按函数地址或“库名 + 符号名”安装 Hook。下面用 `getpid()` 展示安装、失败检查和卸载 API 的基本形状。

```c
#include <stdbool.h>
#include <stddef.h>
#include <sys/types.h>
#include "shadowhook.h"

typedef pid_t (*getpid_t)(void);

static getpid_t g_orig_getpid;
static void *g_getpid_stub;

static pid_t proxy_getpid(void) {
  return g_orig_getpid();
}

static bool register_getpid_hook(void) {
  if (g_getpid_stub != NULL) return true;
  g_getpid_stub = shadowhook_hook_sym_name_2(
      "libc.so", "getpid",
      (void *)proxy_getpid,
      (void **)&g_orig_getpid,
      SHADOWHOOK_HOOK_WITH_UNIQUE_MODE);
  return g_getpid_stub != NULL;  // 还需区分 OK 与 pending
}

static int uninstall_getpid_hook(void) {
  if (g_getpid_stub == NULL) return SHADOWHOOK_ERRNO_OK;
  void *stub = g_getpid_stub;
  g_getpid_stub = NULL;  // 本例只提交一次卸载，不复用旧句柄
  if (shadowhook_unhook(stub) == 0) return SHADOWHOOK_ERRNO_OK;
  return shadowhook_get_errno();
}
```

示例假定 ShadowHook 已完成库级初始化，并串行执行登记和卸载；这里按 Hook 指定 unique 模式，才直接调用 `orig_addr`。unique 模式下同一地址只挂一个 Hook，自动循环递归保护是 shared 模式才有的；若改用 shared，必须改为 `SHADOWHOOK_CALL_PREV` 加 `SHADOWHOOK_POP_STACK` / `SHADOWHOOK_STACK_SCOPE`，直接调用 orig 会绕过后续代理。不要在卸载后清空原函数指针：并发中的代理仍可能需要它。

<!-- gracker-diagram: ch15-10-19-shadowhook-mode-contract -->
![ShadowHook 三种代理调用契约](../../assets/diagrams/ch15/ch15-10-19-shadowhook-mode-contract.png)

图：unique、multi 和 shared 的原函数调用与代理链契约不同，切换模式要连调用契约一起改。本例显式 unique；改 shared 必须用 CALL_PREV 和栈清理，multi 的 orig 存储还要长期保持可读写。

按符号名登记得到非空 stub 后，还要立即读取 `shadowhook_get_errno()`：0 才表示完成，1 表示目标 ELF 尚未加载、任务 pending；生产实现可使用 `shadowhook_hook_sym_name_callback_2` 接收后续结果。示例中的 libc 已加载，通常同步完成；换一个 DSO 就要重新确认这一行为。

卸载要区分「任务已移除」和「入口已恢复」。在 2.0.1 的 [`sh_task_undo_and_destroy()`](https://github.com/bytedance/android-inline-hook/blob/v2.0.1/shadowhook/src/main/cpp/sh_task.c#L498-L537) 里，任务先从列表移除，最后安排销毁，即使实际撤销出错也走这条清理路径。错误码 32 表示等待中的任务后来执行失败，33 表示任务尚未执行完，两者都没有实际撤销入口。示例只提交一次卸载，返回框架错误码。遇到其他错误要保存状态，之后的处理按“旧句柄已失效、原入口状态未知”来进行。

跳转写入成功之后，目标路径是否真经过该地址，还要用命中计数和对照调用验证。符号被内联、目标调用经过别名，或调用点持有另一个地址时，计数可能为零。

<!-- gracker-diagram: ch15-10-20-shadowhook-pending -->
![非空任务句柄与实际改写状态](../../assets/diagrams/ch15/ch15-10-20-shadowhook-pending.png)

图：按库名和符号名登记时，还需区分同步完成、等待装载和失败。pending 的后续结果由 callback 确认；安装完成后仍需已知调用验证命中，卸载返回 32 或 33 时也会释放任务。

我们再看实现细节。ShadowHook `v2.0.1` 的 release 配置仍优先使用 branch island，目标地址只需改写一条相对跳转，减少了多指令分步写入的窗口。分配器先尝试在分支范围内用 `mmap()` 创建匿名内存页，再尝试目标 ELF 的空隙，地址范围、页权限或可用空隙不足都可能让安装失败。`v2.0.1` 还修复了 `v2.0.0` 引入的并发 `dlclose()` ANR 和 arm64 可执行段尾部越界等问题，所以 2.0.0 的稳定性测试外推不到当前版本。业务代码仍要处理失败并继续运行——Hook 安装失败时，进程照常启动。

#### 可执行内存、W^X 与 SELinux

W^X（Write xor Execute）是内存页避免同时可写、可执行的安全原则，RWX 则表示读、写、执行三种权限同时存在。我们先澄清一个流传的说法：Android 17 没有一条“targetSdk 34 起普通应用禁止所有 RWX”的统一规则——AOSP `system/sepolicy/private/app.te` 仍允许 `appdomain self:process execmem`，源码注释给出的用途是 WebView 和应用自带的 JIT 编译器。ShadowHook `v2.0.1` 在改写目标页和分配匿名 trampoline 页时都会请求 `PROT_READ | PROT_WRITE | PROT_EXEC`；SELinux 的 `execmem` 许可只是其中一个前提，任意映射操作也未必成功。

反过来，任意地址都能改同样不成立：

- `mprotect()` 只能改变当前进程有权操作的虚拟内存映射；
- 文件类型、SELinux domain、厂商策略和内核加固会影响结果；
- `execmod` 管理修改文件映射后继续执行，匿名可执行内存则使用 `execmem`，两者是不同权限；
- APEX 只读文件系统阻止磁盘文件改写，但进程内映射能否临时修改还要看 VMA（Virtual Memory Area，虚拟内存区域）属性与策略；
- 生产环境还可能启用 CFI、BTI（Branch Target Identification，分支目标识别）、PAC（Pointer Authentication Code，指针认证）或 MTE（Memory Tagging Extension，内存标记扩展）。

所以框架返回的 `mmap`、`mprotect` 和指令重定位错误都要记录，失败时就关闭该项观测；SELinux denial（拒绝日志）只是可能的失败来源之一。


#### 指令缓存

ARM 上用数据写入修改代码后，我们还要让新指令对 CPU 取指可见。框架一般调用 `__builtin___clear_cache(begin, end)`，由编译器运行库执行适配当前架构的 cache maintenance（缓存维护）与 memory barrier（内存屏障）；业务 SDK 自己复制一段固定汇编时，要留意 CPU、内核和编译器之间的差异。

### ART 方法 Hook 的版本风险

我们先看 `art/runtime/art_method.h`：里面仍有 `entry_point_from_quick_compiled_code_`，它是从 ART quick compiled code 进入方法时使用的入口指针。JNI 入口通过 `PtrSizedFields::data_` 表达，由 `GetEntryPointFromJni()` / `SetEntryPointFromJni()` 访问；源码中没有所谓“Android 13 才新增的独立 JNI 字段”。直接写固定偏移，就要同时面对字段布局、指针大小和方法类型语义的变化。

即便找对入口，Java 方法调用也可能走多条路径：

- 解释器执行；
- AOT 编译代码；
- JIT 编译代码；
- 调用者已把目标方法内联；
- JNI trampoline、runtime stub（运行时辅助代码）或去优化路径；
- interface/virtual dispatch（接口或虚方法分派）的缓存与解析。

只修改一个 quick entry point，还说明不了所有调用都会经过代理；可靠实现还要处理 deoptimization、编译状态变化、GC 可见性和线程同步。ART 自 Android 12 起由 `com.android.art` APEX 更新，系统小版本或 Google Play system update 也可能改变私有实现——偏移的选择因此要对照 `com.android.art` 的版本，`SDK_INT` 只是其中一个输入。


#### JVMTI 的适用范围

Android 8.0（API 26）起，[ART TI](https://source.android.com/docs/core/runtime/art-ti) 提供基于 JVMTI（Java Virtual Machine Tool Interface）的调试与运行时检查能力。应用自己调用 `Debug.attachJvmtiAgent()` 则要到 API 28。两条版本线别混在一起。

要附加到运行中的应用，应用必须是 `debuggable`，只有 `profileable` 不够。调用上述 Java API 时，应用不可调试会抛出 `SecurityException`，加载失败还可能抛出 `IOException`。调试时我们要核对启动方式和运行时可用的能力；普通发布包要观察方法耗时，优先用构建期插桩或采样。

### ELF 与进程边界

#### Linker namespace 和 APEX

linker namespace（动态链接器命名空间）限制了普通 `dlopen()` / `dlsym()` 能看到哪些共享库和符号。APEX 是可独立更新的系统模块封装，系统库移入 APEX 后，路径和可见集合都会变。Hook 工具宣称能扫描进程内 ELF 或绕过 namespace 查询符号，那属于工具自有实现，NDK 稳定契约里并没有这一条。

工程上，我们应把下面这些信息随问题一起保存：

- 目标符号所在 DSO 的 basename（不含目录的文件名）、Build ID（二进制构建标识）和运行时路径；
- 目标是公开 NDK 符号、应用自有符号，还是平台私有符号；
- 失败设备的 `/proc/self/maps` 摘要和 Hook 状态码；
- 系统 build fingerprint（构建指纹）、ABI、page size 和 ART module version。

私有符号在同一 API 级别的厂商构建中也可能被隐藏、裁剪或替换。按地址 Hook 时，地址必须由当前进程的当前 DSO 解析出来；另一台设备上的基址或偏移，直接拿来用会错。

#### 16 KB page size

Android 15 起，AOSP 支持基础 page size（内存页大小）为 16 KB 的设备。要在这类设备上原生兼容，APK 中每个 native 依赖都要具备 16 KB ELF `LOAD` segment 对齐，未压缩 `.so` 还要满足 16 KB ZIP 对齐；16 KB backcompat mode（向后兼容模式）可让部分未对齐应用运行，但官方仍要求应用完成对齐以获得可靠性。

对于通过 Google Play 发布、目标为 Android 15（API 35）及以上的应用，官方要求支持 64 位设备上的 16 KB 页。从 2027 年 2 月 1 日起，更新包要先满足这项要求才能发布。随 SDK 打包的 `.so` 也在检查范围内。

测试时我们先用 `adb shell getconf PAGE_SIZE` 确认设备返回 `16384`。Android 17 的[全机严格测试配置](https://developer.android.com/guide/practices/page-sizes#16kb-backcompat) 要同时设置 `bionic.linker.16kb.app_compat.enabled=fatal` 和 `pm.16kb.app_compat.disabled=true`。这会关闭兼容兜底，遇到不兼容的二进制会立即中止进程。只在专用测试设备上使用，先记下原值，测完恢复。

Hook 框架要处理两类问题：

- 自身 `.so` 的 ELF 与 APK 打包对齐；
- `mprotect()`、trampoline 分配和地址取整使用运行时 page size。

所以进程应通过 `getpagesize()` 或 `sysconf(_SC_PAGESIZE)` 读取页大小；`4096`、`0xFFF` 这类写死的常数，只在页大小恰好为 4 KB 时正确。基础页大小由运行中的内核配置决定，“同一设备上 64 位进程用 16 KB、32 位进程用 4 KB”这类通用规则在这里套不上。

还有一个常见误解：ELF section（链接视角的节）的文件偏移，并不会因为页大小从 4 KB 变成 16 KB 就自动从 `+0x1000` 改成 `+0x4000`。内存加载由 program header（装载视角的段表）、`p_vaddr`、`p_offset`、`p_align` 与 load bias（装载基址修正量）共同决定。Hook 工具应读取 program header 和动态重定位表；section 偏移要我们实测，靠猜会读错。

ShadowHook `v2.0.1` 的构建脚本为 arm64 设置 `-Wl,-z,max-page-size=16384`，地址取整和 `mprotect()` 区间都用运行时 page size。检查预编译 AAR 时，先用 `readelf -lW` 看每个 `.so` 的 `LOAD` 段对齐，再对实际分发的 APK 执行 `zipalign -c -P 16 -v 4 app.apk`（把 `app.apk` 换成待检查的文件）。前者看 ELF，后者看打包，两项都要跑。

例如，从 Maven Central 下载 `koom-thread-leak` 的两个 AAR，解包后检查 `jni/arm64-v8a/libkoom-thread.so`。2.2.2 的 `LOAD` 段对齐是 `0x1000`，2.2.3 是 `0x4000`。后者解决了这个库的段对齐问题，`ThreadMonitor` 的 API 上限却仍是 34。仅凭库能装载，判断不了探针有没有启动。

未压缩的 `.so` 建议用 AGP 8.5.1 及以上打包。AGP 8.3–8.5 要特别检查从 AAB 生成的 APK：本地 APK 对齐了，分发包的对齐仍要单独确认。临时改用压缩库只会增加安装占用，ELF 段对齐要另想办法。升级到 NDK r28 或更高版本后，预编译依赖仍要逐个检查。


#### 32 位与 64 位

我们先按下表逐项对照 AArch64 与 AArch32。

| 项目 | AArch64 | AArch32 |
|---|---|---|
| 指令宽度 | 固定 4 字节 | ARM 4 字节，Thumb 可含 2/4 字节 |
| 整数/指针参数通用寄存器 | <code>x0</code>–<code>x7</code> | <code>r0</code>–<code>r3</code> |
| 返回地址 | <code>x30</code> | <code>r14</code> |
| 直接分支范围 | <code>B</code>/<code>BL</code> 约 ±128 MiB | 随 ARM/Thumb 编码变化 |
| 函数地址最低位 | 正常为 0 | 1 可表示 Thumb 状态 |

这张表只列常见整数/指针调用的通用寄存器；浮点/向量寄存器、结构体返回、栈传参与变参还需分别核对 AAPCS。一个 ABI 上通过的 trampoline，换到另一个 ABI 仍要单独确认；发布包保留 32 位 ABI 时，测试组合必须覆盖 ARM/Thumb 切换、栈展开和混合 Java/native 调用。

#### 多进程

Hook 状态属于当前进程的地址空间：主进程安装成功，并不会自动作用到 `android:process=":remote"` 进程、isolated process（隔离进程）、WebView renderer（渲染进程）或独立 native 进程。每个目标进程我们都要单独决定是否加载 SDK、何时安装、如何上报。

在 zygote（应用进程的孵化进程）里预装应用 Hook 这条路，普通应用走不到：拿不到这个控制点，把系统库修改状态跨 fork 传播还会扩大影响范围。进程级初始化放在目标进程自己的早期组件里就好，Hook 安装也要避开首帧路径。


### 回调代码的运行约束

高频函数的代理处在被观测路径内部，所以下面的约束我们应直接写进 SDK 设计：

- 用 TLS（Thread-Local Storage，线程局部存储）或框架提供的代理栈机制防止递归。Hook `malloc` 时，容器扩容、日志、符号化都可能再次分配；
- 保留并恢复 `errno`，除非代理有意改变被调用函数的错误语义；
- 不在 loader lock（动态装载器锁）、allocator lock（分配器锁）或 signal handler（信号处理函数）上下文做阻塞 I/O、Binder 调用或 Java 回调；
- 固定大小缓冲区满时丢弃样本，并记录丢弃计数；
- 调用栈采集要抽样，每次分配、锁或系统调用上都执行完整 unwind 是承受不起的；
- 安装、卸载与目标函数并发执行时，要按框架文档处理生命周期；
- 远程开关应能停止采集，安装失败时业务功能照常运行。

`malloc`/`free` 代理还要避开自身的元数据分配，常见做法是预分配、无锁 ring buffer（固定容量环形缓冲区）、TLS 递归标记和后台批处理。只记录 size 与时间戳也有成本，要用目标设备实测。

### Matrix 和 KOOM 的实现方式

#### Matrix TraceCanary

我们先看 Matrix TraceCanary 在当前上游代码里的入口。它没有通过 PLT Hook 拦截 `MessageQueue.next()`，靠的是：

- Gradle 插桩把方法进入/退出写入 `AppMethodBeat` 缓冲区；
- `LooperMonitor` 通过 `Looper.setMessageLogging()` 的 `Printer` 文本输出得到一次消息 dispatch 的 begin/end；
- `FrameTracer` 在 API 24 起从 Window 取帧数据。低版本才走 `UIThreadMonitor`，结合 Choreographer 回调拆分 input、animation 和 traversal；
- `LooperAnrTracer`、`EvilMethodTracer` 和 `FrameTracer` 消费这些时间与方法记录。

这条路径没有用 `Method.invoke()` 包装 `MessageQueue.next()`。排查同一次消息分发时，要分清两个阈值：`LooperAnrTracer` 在分发开始时就安排 5 秒后的检查，`EvilMethodTracer` 则在分发结束后才把耗时与慢方法阈值比较。后者默认是 700 ms，可以调整。

Matrix `v2.1.0` 发布于 2023 年 3 月 21 日，早于 Android 17。使用这个版本时，别把主分支的实现当成发布包的行为。AGP/R8 插桩、Compose、多模块和 Release 构建的 mapping 都要在项目里验证。

#### KOOM

排查 KOOM 的漏报时，我们先按模块查入口：

- Java：`OOMMonitor` 先检查版本配置，再轮询堆、线程和 fd。触发后，负责导出 HPROF 的子进程与 `:heap_analysis` 分析进程各有自己的失败路径；
- Native LeakMonitor 使用 xHook 介入 `malloc`、`calloc`、`realloc`、`free` 等分配器函数，记录地址、大小与栈。检测时调用平台私有 `libmemunreachable` 取得不可达内存区间，再与仍未释放的记录交叉匹配；
- Thread：`ThreadMonitor` 先检查系统版本和 ABI，通过后才加载库并启动 pthread 监控。在 Android 17 上，2.2.3 会在版本检查时返回，根本不会加载线程监控库。

`libmemunreachable` 属于平台私有接口；KOOM 源码还注明这条路径在 release APK 中会受 `ptrace`（进程检查系统调用）和 dumpable（进程是否允许被转储或跟踪的属性）限制，Native LeakMonitor 还要通过版本、ABI 和加载检查。仓库里的实验路径，离“可向所有线上用户开启”还隔着发布与合规验证。Java HPROF 裁剪路径 Hook `open`/`write` 来缩减 dump 文件，属于 dump 实现细节，和用 native 分配 Hook 判断 Java 对象泄漏是两回事。FD 触发条件可结合 [20.7 FD 耗尽监控与故障排查](../../part5-app/ch20-stability/07-fd-resource-monitoring.md) 理解。

[KOOM 2.2.3 的发布说明](https://github.com/KwaiAppTeam/KOOM/releases/tag/v2.2.3) 把 Android 15、16、17 的新增支持列在 ForkDump 下，另列了 Native 库的 16 KB 页适配。它没有把线程监控的上限一起上调。验收时，各模块分别测暂停时间、峰值内存、CPU、磁盘和误报率，再按目标 ROM、页大小和 MTE 配置分组。

### 把 Hook 数据放进 Perfetto

Hook 回调不要直接写 `/sys/kernel/tracing/trace_marker`：普通应用通常没有稳定的 tracefs 写权限，手写格式也容易与平台演进脱节。我们改用 `android.os.Trace`、ATrace NDK API 或 Perfetto SDK，让受支持的入口处理权限、编码和 data source（数据源）注册。

低频阶段事件可以在实际执行线程上写 slice（带开始和结束的时间区间）。高频函数更适合在进程内聚合成 counter（随时间变化的数值）、直方图或少量异常样本，再与 Perfetto 时间轴对齐——否则 trace 体积和写入开销会反过来改变被测路径。在后台线程调用 [Trace.beginSection](https://developer.android.com/reference/android/os/Trace) 记录的是后台线程与发出时刻；要重建原样本轨道，应使用支持显式 timestamp / track 的 [Perfetto Track Event 接口](https://perfetto.dev/docs/instrumentation/track-events)，保留原时钟域并遵守同一轨道的事件顺序。

我们要求一条有诊断价值的 Hook 记录至少带上：
- 时间戳、具体 clock ID、单位、时钟关联信息与线程 ID；
- 目标 DSO build ID、符号或稳定事件 ID；
- 采集配置版本与采样率；
- 是否递归跳过、buffer 丢弃和安装失败；
- 参数按允许清单保留必要分类或经审查的脱敏值；普通哈希不保证匿名，低熵路径、账号等仍可能被字典还原。

只看“函数耗时 40 ms”，我们分不出线程在 CPU 上执行了多久，期间有没有被抢占、发生 page fault（缺页异常）或等待锁。把代理记录放到 Perfetto 的同一条时间轴上，再和 sched（调度事件）、Binder、VSync、I/O 和 CPU frequency 交叉验证。


### 验证一项 Hook 是否可信

我们对每个目标做四层验证。

#### 命中正确性

我们准备已知调用次数的测试路径，同时记录原函数与代理计数。覆盖 DSO 已加载、晚加载、`dlsym()` 直接调用、同符号多调用方和多进程。PLT Hook 未命中内部直调属于已知的能力限制，报告时如实标注即可。

#### 语义一致性

我们对比启用前后的返回值、`errno`、异常、线程行为和文件内容。含可变参数、C++ 成员函数、结构体返回值或 vendor 私有 ABI 的函数，需要单独核对调用约定。

#### 性能开销

我们在目标设备上分别测：

1. 未加载 Hook SDK；
2. SDK 已加载但未安装目标；
3. 已安装但不记录；
4. 已安装并按生产采样率记录。

报告 P50/P95/P99（第 50/95/99 百分位）、CPU time、allocations、RSS（Resident Set Size，驻留内存）、trace 丢弃率和安装耗时——上游宣称的纳秒级数字，代替不了当前 SoC、编译参数和代理逻辑下的实测。

#### 故障恢复

我们注入符号不存在、`mprotect()` 失败、island 耗尽、buffer 满、重复安装和卸载并发。这些场景下应用应继续运行，诊断平台收到明确状态码；Hook 失败后还继续解引用空的原函数指针，就是把观测故障升级成业务崩溃。


### 选型建议

我们按目标找优先方案，再看什么时候才考虑 Hook。

| 目标 | 优先方案 | 何时考虑 Hook |
|---|---|---|
| 自有 Java/Kotlin 方法耗时 | 构建期 ASM 或采样 profiler | 构建无法介入且环境受控 |
| 自有 native 阶段 | ATrace / Perfetto Track Event | 缺少源码或要观察第三方 DSO 边界 |
| 某个外部 native 符号的调用方 | ByteHook/xHook 类 PLT Hook | 调用确认经过动态重定位槽 |
| 到达已改写入口地址的 native 调用 | ShadowHook 类 Inline Hook | 团队能验证指令重定位与设备兼容性 |
| Java 对象留存与引用链 | Java heap dump、<code>Profiling<wbr>Manager</code>、KOOM Java 模块 | Hook 仅用于 dump 的专项实现细节 |
| Java 分配热点与 churn | Android 12+ 的 Perfetto ART allocation profiling | 需要额外参数但公开采样仍缺字段 |
| native 泄漏 | Android 10+ 的 heapprofd、采样分配器、KOOM Native 模块 | 需要线上专项且有采样与关闭机制 |
| 方法运行时实验 | JVMTI、调试器、受控注入环境 | 不进入普通线上发布路径 |

churn 指对象在短时间内大量创建又回收。我们选方案时先写清五个问题：目标调用经过哪里、谁负责把库加载进进程、失败是否影响业务、回调允许做多少工作、每个 Android/ABI/page size 组合如何验证。问题回答不完整时，多加一个 Hook 只是多引入一个新的不确定来源。

### 源码与上游资料

- [AOSP Android 17 bionic linker.cpp](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker.cpp)
- [AOSP Android 17 linker_phdr.cpp：GNU RELRO 保护](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker_phdr.cpp)
- [AOSP Android 17 linker_relocate.cpp](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker_relocate.cpp)
- [AOSP Android 17 ArtMethod](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/art_method.h)
- [AOSP Android 17 appdomain SELinux policy](https://android.googlesource.com/platform/system/sepolicy/+/e066568e98d86db31a9346d30977f3632fa7073c/private/app.te)
- [Android Developers：支持 16 KB page size](https://developer.android.com/guide/practices/page-sizes)
- [Android Debug.attachJvmtiAgent API](https://developer.android.com/reference/android/os/Debug#attachJvmtiAgent(java.lang.String,%20java.lang.String,%20java.lang.ClassLoader))
- [Android ProfilingManager API](https://developer.android.com/reference/android/os/ProfilingManager)
- [Perfetto：heapprofd 与 ART allocation profiling](https://perfetto.dev/docs/data-sources/native-heap-profiler)
- [ByteHook upstream](https://github.com/bytedance/bhook)
- [ByteHook v1.1.2 release](https://github.com/bytedance/bhook/releases/tag/v1.1.2)
- [ByteHook v1.1.2 RELRO 页权限改写源码](https://github.com/bytedance/bhook/blob/v1.1.2/bytehook/src/main/cpp/bh_elf_relocator.c)
- [ShadowHook upstream](https://github.com/bytedance/android-inline-hook)
- [ShadowHook v2.0.1 release](https://github.com/bytedance/android-inline-hook/releases/tag/v2.0.1)
- [ShadowHook v2.0.1 branch island 配置](https://github.com/bytedance/android-inline-hook/blob/v2.0.1/shadowhook/src/main/cpp/common/sh_config.h)
- [xHook upstream](https://github.com/iqiyi/xHook)
- [Tencent Matrix upstream](https://github.com/Tencent/matrix)
- [Tencent Matrix v2.1.0 release](https://github.com/Tencent/matrix/releases/tag/v2.1.0)
- [KOOM upstream](https://github.com/KwaiAppTeam/KOOM)
- [KOOM v2.2.2 release](https://github.com/KwaiAppTeam/KOOM/releases/tag/v2.2.2)
- [KOOM 2.2.3 Native Leak 的 `libmemunreachable` 调用](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-native-leak/src/main/jni/src/memory_analyzer.cpp)
- [KOOM 2.2.2 与 2.2.3 线程监控发布包](https://repo.maven.apache.org/maven2/com/kuaishou/koom/koom-thread-leak/)
- [KOOM 2.2.3 线程回收与延迟报告](https://github.com/KwaiAppTeam/KOOM/blob/v2.2.3/koom-thread-leak/src/main/cpp/src/thread/thread_holder.cpp)

**延伸阅读**：[15.7 ProfilingManager](07-profiling-manager.md) · [20.7 FD 资源监控与治理](../../part5-app/ch20-stability/07-fd-resource-monitoring.md) · [20.12 Native Hook 技术选型与实现](../../part5-app/ch20-stability/12-native-hook-technology-selection-implementation.md)


## 常见误区

**“Matrix 接入后可以替代 Perfetto。”** 这两件事各管一段：Matrix 记录 App 侧选定探针，Perfetto 负责跨进程时间线与系统数据源。一个慢方法栈回答的是 App 侧哪段代码慢；CPU 是否被抢占、Binder 对端、RenderThread、GPU fence（GPU 工作之间的同步屏障）或 SurfaceFlinger 合成，我们要回到 Perfetto 里看。所以线上报告应能引导到可复现的 Perfetto 场景。

**“KOOM Native 可以替代 ASan/HWASan。”** KOOM 找的是保守扫描下不可达、仍未释放的分配块，形似指针的值可能造成漏报。地址消毒器则用专门的构建检测越界、释放后使用和重复释放等错误。查泄漏还要区分 LeakSanitizer、`libmemunreachable` 和分配采样。

选工具时留意 [NDK 的弃用说明](https://developer.android.com/ndk/guides/asan)：Android 应用的 ASan 自 2023 年起不再受支持，官方建议改用 [HWASan](https://developer.android.com/ndk/guides/hwasan)。HWASan 限 64 位 Arm，NDK r21 和 Android 10 起提供支持。Android 13 及以下需要相应的系统镜像；Android 14 起可在可调试应用中使用 `wrap.sh`，这条路径和 `android:useAppZygote` 互斥。

**“AGP Transform API 删除，所以 Booster 的字节码模块都失效。”** 推理跳了一步：旧 AGP Transform 接口确实已删除，但 Booster 5.1.0 把 class 产物接到了 Android Components / Scoped Artifacts。应检查具体 Booster 与 AGP 组合，旧接口的名称推导不出整个项目状态。

**“启动框架会自动缩短启动。”** 调度器能做的是调整依赖、线程和时机；错误的并行会增加争用，错误的锚点会直接阻塞主线程。优化结果要用首帧与完全绘制分位数、关键路径和任务总 CPU time 验收，“异步任务数量”说明不了问题。

**“README 写支持 API 37，所有能力就都支持 Android 17。”** Hook 框架的系统范围、被 Hook 符号的稳定性、上层工具的逻辑和目标 OEM ROM 是四个层次。ByteHook/ShadowHook 支持 API 37，只能证明框架维护者覆盖了其公开测试范围；btrace 的对象分配监控仍明确排除 Android 15+，这两条信息并不矛盾。


## 结论

回到三种 Hook 本身。PLT Hook 按调用方重定位槽生效，覆盖范围有限但修改面较小。Inline Hook 改写函数入口，覆盖更广，代价是指令重定位、并发写入和可执行内存风险。ART 方法 Hook 还要面对 JIT/AOT/内联和 Mainline（可独立更新的系统模块机制）更新。三者没有统一的“稳定性排名”，结论取决于目标、调用路径和设备组合。

落到测试组合上，GNU RELRO、linker namespace、APEX、CFI/BTI/PAC/MTE、16 KB 页与多进程都要覆盖。SELinux 同样概括不成一句“普通应用没有 execmem”：AOSP Android 17 的 appdomain 仍有 `execmem` 许可，具体映射操作仍可能受文件类型、VMA、厂商策略和加固机制限制。

性能工具的目标是减少未知量。现有 Trace、Perfetto、Profiler 或构建期插桩能给答案时，我们直接使用它们；缺口落在明确的函数上时，再安装最小范围的 Hook，并用命中、语义、开销和故障四组测试证明采集本身可信。


## 参考资料

- [ByteHook 1.1.2 Native 手册](https://github.com/bytedance/bhook/blob/a8bd254f6e53022b65136f40d10ae3763b6ef8ad/doc/native_manual.zh-CN.md)
- [ShadowHook 2.0.1 模式、pending 与卸载契约](https://github.com/bytedance/android-inline-hook/blob/854c775c2c3676e57a0f383597ebf420b5204161/doc/manual.md)
- [Measure Android SDK 0.22.0 发布](https://github.com/measure-sh/measure/releases/tag/android-v0.22.0)
- [Measure 自托管平台 0.13.0 发布](https://github.com/measure-sh/measure/releases/tag/v0.13.0)
- [FrameMetrics API 与字段版本](https://developer.android.com/reference/android/view/FrameMetrics)
- [JankStats 回调线程与 FrameData 复用](https://developer.android.com/topic/performance/jankstats)
- [帧报告丢弃计数](https://developer.android.com/reference/android/view/Window.OnFrameMetricsAvailableListener)
- [Perfetto ART 堆快照与 HPROF 的区别](https://perfetto.dev/docs/data-sources/java-heap-profiler)
- [Android 17：ApplicationExitInfo](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java)

- [Matrix](https://github.com/Tencent/matrix)
- [KOOM](https://github.com/KwaiAppTeam/KOOM)
- [Booster](https://github.com/didi/booster)
- [Android Gradle plugin API updates](https://developer.android.com/build/releases/gradle-plugin-api-updates)
- [LeakCanary](https://square.github.io/leakcanary/)
- [Firebase Performance Monitoring](https://firebase.google.com/docs/perf-mon/)
- [Measure](https://github.com/measure-sh/measure)
- [DoKit](https://github.com/didi/DoKit)
- [btrace](https://github.com/bytedance/btrace)
- [ByteHook](https://github.com/bytedance/bhook)
- [ShadowHook](https://github.com/bytedance/android-inline-hook)
- [xHook 与 Android PLT Hook 概述](https://github.com/iqiyi/xHook/blob/master/docs/overview/android_plt_hook_overview.zh-CN.md)
- [AndroidX App Startup](https://developer.android.com/topic/libraries/app-startup)
- [Alpha](https://github.com/alibaba/alpha)
- [Anchors](https://github.com/DSAppTeam/Anchors)
- [AppInit](https://github.com/hacket/AppInit)
- [JankStats API](https://developer.android.com/reference/androidx/metrics/performance/JankStats)
- [Android Vitals](https://developer.android.com/topic/performance/vitals)
- [ApplicationExitInfo API](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [Android 17 FrameMetrics](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/FrameMetrics.java)
- [OpenTelemetry Android](https://opentelemetry.io/docs/platforms/client-apps/android/)
