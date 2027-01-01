---
title: App 启动路径、监控与度量
chapter: '21.1'
section: '21.1'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2027-01-01'
last_source_verified_at: '2027-01-01T10:23:16+08:00'
last_verified_against: AOSP android-17.0.0_r1 / Android 17 (API 37) startup, window and start-info sources; Android Developers and Play vitals documentation; AndroidX Benchmark 1.4.1, Activity and Activity Compose 1.11.0 sources; Perfetto v57.2 startup SQL and TraceConfig schema; API 35 collector compilation only, no device measurements
confidence: medium-high
sources:
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java#1560
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#5423
- type: official
  path: https://developer.android.com/google/play/vitals/launch-time
- type: official
  path: https://developer.android.com/reference/android/os/SystemClock
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/activity/activity/1.11.0/activity-1.11.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/activity/activity-compose/1.11.0/activity-compose-1.11.0-sources.jar
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://raw.githubusercontent.com/google/perfetto/v57.2/src/trace_processor/perfetto_sql/stdlib/android/startup/startups.sql
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/java/com/android/server/SystemServer.java#1292
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessList.java#2510
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: official
  path: https://developer.android.com/topic/performance/appstartup/analysis-optimization
- type: official
  path: https://developer.android.com/reference/androidx/benchmark/macro/StartupTimingMetric
- type: official
  path: https://developer.android.com/reference/android/view/ViewTreeObserver
- type: official
  path: https://perfetto.dev/docs/data-sources/atrace
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs
- type: official
  path: https://developer.android.com/reference/android/app/Activity#reportFullyDrawn()
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture
- type: aosp
  path: frameworks/base/core/java/android/app/ApplicationStartInfo.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityManager.java (android-17.0.0_r1)
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationStartInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/reference/androidx/activity/FullyDrawnReporter
- type: aosp
  path: frameworks/base/core/java/android/app/Activity.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/AppStartInfoTracker.java (android-17.0.0_r1)
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs#android-startup-startups
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 如何通过 GC 抑制来提升启动速度？.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - CPU 优化（下）：减少 CPU 闲置时刻和等待，提升利用率.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 任务调度优化：线程+CPU，提升任务调度优先级.md
tags:
  - cold-start
  - warm-start
  - hot-start
  - ttid
  - ttfd
  - startup-trace
  - perfetto
  - startup-monitoring
related_chapters:
- '8.2'
- '8.3'
- '1.5'
- '1.3'
- '21.2'
- '26.1'
- '16.3'
last_idle_audit_at: '2026-09-01T14:41:39+08:00'
last_rework_at: '2027-01-01T09:39:14+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch21-startup/17-startup-insights-api-observability.md
- src/part5-app/ch21-startup/09-startup-case-studies.md#一份可直接使用的复盘模板
- src/part5-app/ch21-startup/01-startup-analysis.md
- src/part5-app/ch21-startup/08-startup-monitoring.md
---

# App 启动路径、监控与度量

用户点开应用，等到第一帧显示，时间都花在哪儿了？如果是冷启动，系统还要创建进程、调用 `bindApplication`，应用才会走到组件初始化和首帧绘制。我们先从应用进程一侧把这条路径拆成可测阶段，说清 Trace（带时间轴的执行跟踪）中一段区间究竟代表什么；再看线上监控怎样记录启动类型、起止点、关键阶段和设备状态，避免只上报一个总时长。

分析部分要确认系统什么时候把执行权交给应用、关键路径包含哪些阶段。系统侧的进程创建、任务与窗口管理另见 8.2 节；初始化依赖治理、Baseline Profile 和首帧渲染分别在后续章节展开。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；AndroidX 与 Perfetto（Android 系统级时间线分析工具）独立发布，涉及之处会单独注明版本要求。

## 进程创建、初始化与首帧阶段

分析一次启动，我们手里通常是一条 Perfetto Trace 或一组 Macrobenchmark 结果。要读懂它们，先得把启动拆开：进程从哪一步开始、`Application` 和 Activity 在哪里介入、首帧到哪一刻算画完。这一节按冷启动的时间顺序走一遍这条路径，再说明 TTID、TTFD、基准测试和 Perfetto 里各自对应的读法。

### 1. 冷、温、热描述的是启动前状态

[Android 应用启动文档](https://developer.android.com/topic/performance/vitals/launch-time)把启动分为 cold、warm、hot。我们先从这套分类看起：它概括的是启动前进程、Activity 和 UI 对象是否仍然存在，生命周期回调也会随任务状态变化。

| 类型 | 启动前状态 | 应用侧通常需要完成的工作 |
| --- | --- | --- |
| 冷启动 | 目标应用进程不存在 | 创建进程和 Application，安装 Provider，创建 Activity，生成第一帧 |
| 温启动 | 能复用一部分状态，但需要重建 Activity 等对象 | 常见情况是进程仍在、Activity 重建；启动文档也把进程被回收后利用已保存的实例状态恢复任务列为温启动示例 |
| 热启动 | 进程与目标 Activity 仍在内存中 | 将已有 Activity 带回前台，处理生命周期与必要的重绘 |

同一个入口在不同时间可能落入不同类型：用户从桌面点击、通知跳转、深链、最近任务恢复，也可能命中不同的 Activity 和任务栈。所以要判断平台记录的启动类型，只看 `onCreate()` 是否调用还不够，要回到表里的启动前状态。


工程上要区分两件事：

- **实验分类**：Macrobenchmark（AndroidX 宏基准测试库）的 [`StartupMode`](https://developer.android.com/reference/androidx/benchmark/macro/StartupMode) 固定了前置条件：`COLD` 要新建进程，`WARM` 在已有进程里新建 Activity，`HOT` 把已有 Activity 带回前台。`WARM` 只覆盖上表中的一种情形。
- **线上分类**：使用平台或 Play 的启动指标，并按入口、进程、版本和设备分组；Android 15+ 的 `ApplicationStartInfo` 可提供系统记录的启动类型，应用自有“进程首次启动”标记只能辅助解释。采集方法见后文「启动类型、时间点与线上指标」一节。

别按冷启动时长的固定比例估算温启动，也别假设热启动总能在一帧内完成。后台回收、配置变化、首屏数据、CPU 调频和页面重绘都会改变成本。

### 2. 冷启动的 App 侧路径

#### 2.1 从启动请求到应用主线程

冷启动开始时，系统解析启动请求、准备任务与 starting window（应用首帧完成前由系统显示的启动窗口），并向 Zygote 请求 fork 应用进程。Zygote 是预加载常用框架类的进程模板，fork 会从它派生新的 Linux 应用进程。这个阶段已经计入用户看到的启动等待，而应用自己的 `Application` 埋点还没有运行。

子进程进入 `ActivityThread.main()` 后，先准备主线程 Looper（按顺序取出并分发消息的事件循环）、创建 `ActivityThread`，再通过 Binder（Android 跨进程调用机制）向 system_server（承载主要系统服务的进程）登记，后续的绑定信息和生命周期事务再送回应用主线程。对写应用的我们来说，这段路径有两个含义：

<!-- gracker-diagram: a222-02-request-to-main -->
![系统请求与进程创建已经计入等待，早于应用内埋点](../../assets/diagrams/ch21/a222-02-request-to-main.png)

图：要看 `Application.attachBaseContext()` 之前的系统工作和调度等待，得查平台记录或系统 Trace。

1. `Application.attachBaseContext()` 不是整个冷启动的起点，早于它的系统与进程初始化同样消耗 TTID（Time To Initial Display）。
2. 只汇总应用内埋点会漏掉进程创建、调度等待、系统服务和跨进程通信时间。

#### 2.2 `ContentProvider`（内容提供者） 早于 `Application.onCreate()`

[`ActivityThread.handleBindApplication()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)按以下关键顺序执行：

```text
创建并 attach Application
        ↓
installContentProviders(app, data.providers)
        ↓
Instrumentation.onCreate(...)
        ↓
Instrumentation.callApplicationOnCreate(app)
```

这段顺序针对普通应用绑定。`restrictedBackupMode` 下或 Provider 列表为空时，框架跳过安装。设备重启后、用户首次解锁前，也只有支持 Direct Boot 的组件能运行，其他 Provider 可能稍后才初始化。只给 `Application.onCreate()` 计时，会漏掉此前由 Provider 触发的 App Startup、第三方 SDK（Software Development Kit，软件开发工具包）和业务初始化。`Instrumentation` 是框架创建和驱动应用组件的入口。


`Application.attachBaseContext()` 到 `Application.onCreate()` 之间可能包含：

- Provider 类加载、静态初始化与 `onCreate()`；
- 配置和资源初始化；
- instrumentation 初始化；
- 主线程上的 Binder、文件、数据库和锁等待。

多进程应用要核对合并后的 Manifest。默认 `android:multiprocess="false"`，各进程共享一个 Provider 实例，实例在哪个进程运行要看 `android:process`；显式开启 `android:multiprocess` 时，多个进程可以各有实例。排查方法见 [ContentProvider 启动优化](03-contentprovider-multiprocess-startup.md)。

#### 2.3 Application 阶段

`Application.onCreate()` 在主线程同步执行。我们只把同时满足以下条件的工作留在这里：

- 当前进程需要；
- 当前入口需要；
- 在 Activity 或首帧之前必须完成；
- 能在给定主线程预算内结束；
- 不依赖不受控的网络或长时间锁等待。

常见长任务包括 SDK 初始化、同步打开数据库、反序列化大配置、加载原生库和批量构造对象。把它们提交到后台线程，主线程如果马上等结果，等待仍在关键路径上。如果中间能并行做别的事，就要看主线程需要结果时还得等多久。即使主线程不等，后台 CPU、I/O（存储读写）和类加载也可能与首帧争用资源。

<!-- gracker-diagram: a222-04-background-critical-path -->
![任务移到后台后，主线程等待仍可能留在关键路径](../../assets/diagrams/ch21/a222-04-background-critical-path.png)

图：沿时间线找到主线程取结果的位置，检查后台任务是否已经完成。

对于 `minSdkVersion >= 21` 的应用，平台原生支持从多个 DEX 加载类，不需要在 `Application` 中调用旧版 `MultiDex.install()`。只有仍支持 API 20 及以下的应用才需要单独审视这条兼容路径。

#### 2.4 Activity 创建与 UI 构建

应用收到启动 Activity 的 lifecycle transaction（系统发给应用主线程的一组生命周期操作）后，框架创建 Activity，并按目标状态执行 `onCreate()`、`onStart()`、`onResume()` 等回调。这串回调只是常见组合之一：已有 Activity 回前台、配置变化和任务恢复会走不同的组合。

给 `setContentView()` 传入布局资源 ID 时，框架要解析布局 XML、创建 View 并解析属性。Compose UI 则在 `setContent` 后经历初始 composition（执行 Composable 并建立 UI 结构）、layout 和 draw。两种 UI 技术都要关注：

- 是否在主线程读取磁盘或等待 Binder；
- 图片解码、字体和资源是否进入首帧关键路径；
- 首屏不可见区域是否提前创建；
- 自定义 View 构造、`onMeasure()`、`onLayout()`、`onDraw()` 是否执行重活；
- Compose 的首轮 composition 是否创建过多对象或读取未准备好的状态。

View 数量、布局深度或 Composable 数量都没有通用的危险阈值，我们优化的依据是 Trace 中的耗时和调用路径。`ViewStub`（需要时才展开布局的占位 View）、条件 composition、懒加载、异步 inflate（在允许范围内把 View 创建移出主线程）各有语义限制，采用前要验证线程安全、状态恢复和首屏交互。

#### 2.5 第一帧从 traversal 到系统确认绘制

主线程在 VSync（显示刷新节奏信号）驱动下进入 `Choreographer#doFrame`，执行 traversal，也就是对 View 树完成 measure、layout 和 draw。硬件加速路径中，UI 线程记录绘制命令，RenderThread 与 GPU 继续处理渲染，图形 buffer 再交给系统合成路径。

[`ViewRootImpl`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)在首次绘制请求完成后走 `reportDrawFinished(...)` 路径，窗口系统据此结束对应的启动绘制等待。我们在这里要区分几个相邻观测点：

| 观测点 | 可以说明什么 | 不能说明什么 |
| --- | --- | --- |
| `performTraversals` 结束 | 这次主线程 traversal 返回 | GPU、buffer 提交和系统确认均已结束 |
| RenderThread `DrawFrame` | 渲染线程处理这一帧 | 像素已经被面板扫描显示 |
| `ViewTreeObserver.registerFrameCommitCallback()` 的回调（API 29 起，仅硬件渲染） | 渲染内容已提交到 swap chain（等待显示的图形缓冲队列） | 用户已经看到该帧 |
| TTID | 系统记录的首帧启动指标 | 页面主要内容已经可用 |

一次 traversal 跨过 VSync，就一定丢帧了吗？60 Hz 和 120 Hz 的刷新节奏不同，渲染各阶段的时间预算也不同，不能一律按 16 ms 判断。Android 12（API 31）起，采到 [FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline) 时，把同一帧的 Expected Timeline 和 Actual Timeline 对起来，看它是否错过 deadline（截止时间）。Perfetto 文档注明这套分析不支持 SurfaceView；Android 10–11 也没有这两条轨道。这时可以沿主线程和 RenderThread 查耗时，但不能据此断言像素何时上屏。


### 3. TTID 与 TTFD（Time To Full Display）回答不同问题

#### 3.1 TTID：首个 UI 帧

TTID 从系统收到启动请求开始，到目标 Activity 的第一帧被记录为已显示为止，全称 Time To Initial Display。冷启动时它包含进程创建，冷/温启动时还包含 Activity 创建和首帧工作。

TTID 很短，应用第一帧也可能只是骨架、空列表或占位内容。系统 SplashScreen 的持续时间、应用第一帧、主要内容可用时间要分开度量。Android 12 起系统会为冷、温启动显示启动画面。旧版应用如果还用独立的 Activity 显示开屏页，用户可能连看两次开屏，应该按[迁移指南](https://developer.android.com/guide/topics/ui/splash-screen/migrate)改用 `SplashScreen` API。

我们本地诊断时可以用 Logcat 中的 `Displayed ... +...`、`adb shell am start -W` 和 Perfetto。命令行结果会受到任务栈、是否 force-stop、编译状态和设备状态影响，单次 `am start -W` 更适合当线索，而不是发布门禁。

Android vitals（Google Play 汇总的真实设备质量指标）当前把冷启动 5 秒、温启动 2 秒、热启动 1.5 秒及以上列为 excessive。这三条是 Play 的告警门槛，离优秀体验的目标值还有距离；内部预算怎么设，见后文「Android Vitals 怎样对标」。

#### 3.2 TTFD：由应用声明“主要内容可用”

首页先画出空列表，数据回来后才显示正文。如果在空列表出现时就调用 `reportFullyDrawn()`，后面的等待不会计入平台报告的 TTFD。系统还可能据此调整启动优化，报得太早或太晚都可能影响性能。

同一次启动里，有三个容易混淆的终点：

- **平台报告的 TTFD**：从系统收到启动请求算到应用有效报告。如果报告早于系统确认首帧，平台把 TTFD 记为 TTID。
- **系统记录中的时间戳**：API 35 起可查 `ApplicationStartInfo.START_TIMESTAMP_FULLY_DRAWN`。Android 17 的 [`ActivityMetricsLogger.notifyFullyDrawn()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java#1560) 会推迟处理过早的报告。此时计算耗时用的是首帧延迟，传给启动记录的却是处理报告时的时间戳。即使平台报告的 TTFD 等于 TTID，两个时间戳也未必相等。
- **Macrobenchmark 的 `timeToFullDisplayMs`**：算到包含这次调用的帧或调用后的第一帧渲染完成。`StartupTimingMetric` 文档注明，API 29 以前可能拿不到这个指标。


“可用”由每个产品自己定义，平台无从判断，所以团队必须先写下完成条件。例如：

- 首页主列表已经展示本地缓存或网络数据；
- 关键按钮可点击，必要依赖已经准备好；
- 错误态或离线态也已形成可操作界面；
- 不影响首要任务的推荐、广告或二级卡片不进入条件。

下面是 View 页面的判断片段，省略了数据和绘制回调的注册。只在关键数据提交给 UI 后，才开始观察这份内容的绘制：

```kotlin
class MainActivity : ComponentActivity() {
    private var criticalDataReady = false
    private var mainContentDrawn = false
    private var fullyDrawnReported = false

    private fun maybeReportFullyDrawn() {
        if (criticalDataReady &&
            mainContentDrawn &&
            !fullyDrawnReported
        ) {
            fullyDrawnReported = true
            reportFullyDrawn()
        }
    }
}
```

在主线程更新这两个标记，每次更新后调用 `maybeReportFullyDrawn()`。占位页完成布局不能把 `mainContentDrawn` 置为 `true`。例如，在硬件渲染的 View 页面上，可以在提交目标内容后、绘制前注册 frame commit callback，回调时确认仍是这份内容，再标记为已绘制。不要把这个回调用在软件渲染路径上。离线和可恢复错误也要有可操作的界面，避免网络失败后永远等不到报告。

AndroidX `ComponentActivity` 的 Fully Drawn 支持可协调多个组件或异步条件。无论使用平台方法还是 AndroidX 封装，我们都要把“fully drawn”定义写进测试，避免不同页面各自解释。

#### 3.3 自定义里程碑：解释 TTID/TTFD 内部时间

TTID 和 TTFD 都是端到端指标，只能告诉我们总共花了多久；要知道时间耗在哪一段，应用可以补充少量稳定里程碑：

- Application attach；
- 每个必要初始化器的开始和结束；
- Activity 创建、UI 状态提交；
- 关键数据可用；
- 主要内容完成布局；
- `reportFullyDrawn()` 请求。

区间计时使用单调时钟。`SystemClock.uptimeNanos()` 从 API 35 起公开，不计深度休眠，但包含线程等待和未获 CPU 的时间，所以它量到的是经过的时间；API 29–34 的应用局部区间可使用 `uptimeMillis()` 或选定的 `System.nanoTime()` 差值。`elapsedRealtimeNanos()` 计入深度休眠，提供本次开机的时基。相减时起止点要取自同一时基。CPU 实际运行时间要看线程 CPU 计数或调度记录。

埋点名称要稳定，可能出现的名称数量也要受控；监控系统把这种取值数量称为基数。Trace 名称只从固定的集合里取，用户 ID、URL 和动态参数一律留在名称之外。线上事件还需采样，并记录启动入口、应用版本、设备档位、编译状态和进程名。

### 4. 用 Macrobenchmark（固定条件的基准测试） 建立启动基线

里程碑解释了端到端内部的时间；要判断“这次改动有没有把启动变慢”，还需要固定条件下的端到端基准。[Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)从目标应用进程外驱动启动，并为每轮采集 Perfetto Trace。它比在 `Application` 内自行计时更适合端到端回归。目标使用非 debuggable 的可 profile 发布变体，在 `<application>` 内声明 `<profileable android:shell="true" />`，并核对合并 Manifest。`profileable` 是元素，不是 `android:profileable` 属性。

下面用 Macrobenchmark 1.4.1 测带有 Baseline Profile 的冷启动。把 `TARGET_PACKAGE` 设为目标包名。示例使用 `CompilationMode.Partial`（API 24 起）和 `BaselineProfileMode.Require`，目标 APK 必须包含 ProfileInstaller，并用 AGP 7.0 或更高版本打包 Baseline Profile。`<profileable>` 从 API 29 起可用，API 30 起还要检查 `android:enabled` 没有被设为 `false`。

```kotlin
@LargeTest
@RunWith(AndroidJUnit4::class)
class StartupBenchmark {
    @get:Rule
    val rule = MacrobenchmarkRule()

    @Test
    fun coldStart() = rule.measureRepeated(
        packageName = TARGET_PACKAGE,
        metrics = listOf(StartupTimingMetric()),
        compilationMode = CompilationMode.Partial(
            baselineProfileMode = BaselineProfileMode.Require,
        ),
        startupMode = StartupMode.COLD,
        iterations = 10,
        setupBlock = {
            pressHome()
        },
    ) {
        startActivityAndWait()
    }
}
```

`StartupTimingMetric` 从 Trace 提取 `timeToInitialDisplayMs`。`startActivityAndWait()` 不会等到业务数据就绪。首屏异步加载时，在测量块内继续等待目标内容出现，设好超时，再确认 Trace 覆盖了 `reportFullyDrawn()` 和对应的渲染帧。没采到报告切片时，1.4.1 会省略 `timeToFullDisplayMs`，不能把它补成 TTID。

十次迭代只是一组起始配置，应根据噪声、设备数量和需要检测的回归幅度调整。

每次对比必须固定：

- 同一 release 配置和构建工具链；
- 相同 `CompilationMode`（ART 预编译状态）与 Baseline Profile 条件；
- 相同入口 Intent、账号、数据和网络桩（返回固定结果的测试替身）；
- 相同设备型号、系统版本、电量与温度范围；
- 相同冷/温/热模式。

Debug 包、模拟器、低电量或温度降频样本都不适合用来建立发布阈值。遇到 profileable、Baseline Profile 或编译模式配置错误时，让测试直接失败，修正配置后再跑。

冷、温、热三组结果要分别保存。页面结构或首屏数据变化时，我们还要同时检查 TTFD 和帧指标，防止用更早展示空壳换取较短 TTID。

### 5. 自定义 Trace 与业务切片

应用控制的初始化入口，我们可以用 `androidx.tracing` 补充切片，切片是时间轴上带开始、结束和名称的一段区间。下面的示例用于区分配置解析与崩溃监控初始化：

```kotlin
fun initializeRequiredComponents() {
    trace("startup/config") {
        configStore.loadLocalSnapshot()
    }
    trace("startup/crash-reporter") {
        crashReporter.start()
    }
}
```

Perfetto 中会显示两个命名切片。切片要包住同步工作本身；代码若只提交异步任务，切片结束只代表任务“已提交”，初始化要到异步那一端跑完才算结束。等待异步结果时，应在生产者和消费者两端记录可关联的 async trace，或用 flow（连接两段切片的因果箭头）标出任务从提交到执行的关系，并控制关联 ID 的数量。

<!-- gracker-diagram: a222-09-async-trace-boundary -->
![提交切片结束只证明已提交，异步工作要关联执行方](../../assets/diagrams/ch21/a222-09-async-trace-boundary.png)

图：同步切片在同一线程成对嵌套。用 API 29 起的 `Trace.beginAsyncSection()` 和 `endAsyncSection()` 跨线程计时时，起止两端要用相同的名称和 cookie（关联编号），同时进行的同名任务要用不同的 cookie。

Trace 本身有开销，切片要克制：别给每个小方法都加，单个总切片也定位不了责任。我们建议的层级是：

1. 启动端到端指标；
2. Application、Provider、Activity、首帧等阶段；
3. 少量可行动的业务或 SDK 分界；
4. 出现回归后再采集方法栈、Binder 或 I/O 细节。

### 6. Perfetto 启动分析实战

#### 6.1 获取一条可复现的 Trace

我们推荐先运行 Macrobenchmark，再打开某次迭代生成的 `.perfetto-trace`，这样启动模式、编译模式和操作脚本与指标结果属于同一个样本。

需要手工捕获时，可以在 Perfetto UI 或设备“系统跟踪”中启用 `sched`、`freq`、`am`、`wm`、`gfx`、`view`、`binder_driver`、`dalvik` 等设备支持的类别，并指定目标应用。这些类别分别提供调度、CPU 频率、Activity/Window、图形、View、Binder 和 ART 等事件；应用自定义 `Trace` 切片还要通过 `atrace_apps` 指定允许采集的包名。

下面的 pbtxt（Protocol Buffer 文本配置）是一份诊断起点，目标包名应替换为被测应用：

```textproto
duration_ms: 15000
buffers {
  size_kb: 65536
  fill_policy: RING_BUFFER
}
data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      ftrace_events: "sched/sched_wakeup_new"
      ftrace_events: "power/cpu_frequency"
      ftrace_events: "binder/binder_transaction"
      ftrace_events: "binder/binder_transaction_received"
      atrace_categories: "am"
      atrace_categories: "wm"
      atrace_categories: "gfx"
      atrace_categories: "view"
      atrace_categories: "dalvik"
      atrace_apps: "com.example.app"
    }
  }
}
```

这份配置只启用了 `linux.ftrace`，`gfx` 和 `view` 不会自动打开 FrameTimeline。Android 12 起，如果要核对帧的 deadline，再在配置末尾追加一个顶层数据源：

```textproto
data_sources {
  config { name: "android.surfaceflinger.frametimeline" }
}
```

把配置保存为本机的 `startup.pbtxt`。在一个终端执行 `adb shell perfetto --txt -c - -o /data/misc/perfetto-traces/startup.perfetto-trace < startup.pbtxt`，开始采集后，在另一终端按约定条件启动应用。采集结束后执行 `adb pull /data/misc/perfetto-traces/startup.perfetto-trace`。`-c -` 从标准输入读取配置，适用于 Android 12 之前非 root 设备的路径限制。`--txt` 从 Android 10 起可用，Perfetto 明确提示它不是稳定的生产接口，自动化基准优先使用 Macrobenchmark。

类别和 tracepoint（内核或系统组件预先定义的跟踪事件）受设备内核及版本影响。采集前用 Perfetto UI 或设备支持列表确认；trace 里缺少某个事件时，它只说明“没采到”，对应的工作可能照常发生。

#### 6.2 先选中 Android App Startups

打开 Trace 后，先找到 **Android App Startups** 派生轨道（Trace Processor 从原始事件算出的轨道），选中目标包的启动 slice，固定时间窗口。没找到这条轨道时，先检查采集是否覆盖了启动请求和首帧，必要时用设备的“系统跟踪”重采。别把搜到的第一个 `performTraversals` 直接当成目标窗口的首帧。

随后按这条顺序阅读：

1. **system_server**：核对启动请求、任务和窗口事件。分析 Android 17 的冷启动时，可以搜索 `Start proc:`，再按进程名找到对应的进程创建切片。
2. **应用主线程**：`bindApplication`、Provider/Application、自定义切片、Activity lifecycle。
3. **线程状态**：Running、Runnable、Sleeping、Blocked 以及对应唤醒者。
4. **RenderThread 与 FrameTimeline**：先看首帧渲染工作，采到 FrameTimeline 再核对 deadline。
5. **相关线程/进程**：Binder 对端、I/O、编译、GC（垃圾回收）或 SDK 工作线程。

平台 slice 名称是诊断实现，不是公开 API。名字在不同 Android/Perfetto 版本间可能变化，所以我们做自动化查询时，应优先使用 Trace Processor 标准库和自有稳定切片。

#### 6.3 分解主线程的“运行”和“等待”

看到一段长主线程 slice 后，先展开 thread state：

- **Running**：线程正在 CPU 上运行，继续查看调用栈、类加载或计算。
- **Runnable**：线程可运行但未获 CPU，检查 CPU 竞争、优先级、频率与其他活跃线程。
- **Sleeping**：可能在等待 Binder、futex（内核提供的用户态同步等待机制）、I/O 或条件变量，要沿唤醒关系找生产者。
- **Uninterruptible Sleep**：常与内核 I/O 等待有关，需要结合块设备和文件事件。

Runnable 占比没有通用的异常阈值。主线程同步等结果，即使等待不长，也可能错过首帧的截止时间；后台线程占用大量 CPU，又可能让主线程长时间处于 Runnable。要判断哪段时间能省下来，得看主线程在等谁、对方何时完成，以及唤醒后主线程何时才拿到 CPU。


#### 6.4 阅读 bind、Activity 和首帧

`bindApplication` 这一段较长时，我们依次检查：

- Provider 自动初始化；
- Application attach/onCreate 自定义切片；
- 类加载、验证、静态初始化；
- GC、锁等待和 Binder；
- 主线程文件 I/O；
- 同期后台线程的 CPU/I/O 竞争。

Activity 阶段较长时，检查 View inflate 或 Compose 初始 composition、图片/字体、同步状态恢复和首屏数据绑定。除了 `Activity.onCreate()` 的总时间，我们更要把可以动手改的业务环节标出来。

首帧阶段先核对窗口和时间，再对照主线程 `Choreographer#doFrame`/traversal、RenderThread 和可用的 FrameTimeline。`performTraversals` 结束只代表主线程 traversal 告一段落，TTID 终点要看系统记录。

#### 6.5 用标准库批量列出启动

PerfettoSQL 标准库随 Trace Processor 发布，版本与 Android 系统版本无关。下面两条查询使用 v57.2 的 `android.startup.startups` 模块。先把 `com.example.app` 换成目标包名，列出 Trace 里识别到的 Activity 启动：

```sql
INCLUDE PERFETTO MODULE android.startup.startups;

SELECT
  startup_id,
  package,
  startup_type,
  dur / 1e6 AS duration_ms
FROM android_startups
WHERE package = 'com.example.app'
ORDER BY ts;
```

查询不用自己匹配 `bindApplication`，但派生结果仍受原始事件影响。v57.2 优先用平台事件里的启动类型；没有这个字段时，标准库用主线程上的 `bindApplication`、`activityStart` 和 `activityResume` 推断。缺少切片可能让分类不准，甚至留下空的 `startup_type`。先核对实验前置条件和 Trace 中的目标进程，别把空值归入热启动。这里的 `dur` 是派生启动窗口的长度，不能直接当作 Macrobenchmark 的 TTID 或 TTFD。

下面的查询用于查看目标启动窗口内耗时较长的主线程 slice：

```sql
INCLUDE PERFETTO MODULE android.startup.startups;

SELECT
  s.startup_id,
  s.slice_name,
  s.slice_dur / 1e6 AS duration_ms
FROM android_thread_slices_for_all_startups AS s
JOIN android_startups AS a USING (startup_id)
WHERE a.package = 'com.example.app'
  AND s.is_main_thread
  AND s.slice_dur >= 5e6
ORDER BY s.startup_id, s.slice_dur DESC;
```

5 ms 只是查询里的过滤条件，和性能是否合格无关。v57.2 该视图按 slice 的起点是否落在启动窗内选择，`slice_dur` 保留原始整段时长，不会裁到启动结束点，也会保留嵌套 slice。我们用它来找出可疑的长 slice，窗口 CPU 时间和去重后的关键路径要另算。

标准库文档建议避免直接使用 `android_thread_slices_for_all_startups`。上面的查询适合固定 `trace_processor_shell` 版本后临时排查。长期 CI 要按名称查切片，可用 `android_slices_for_startup_and_slice_name(...)`；要看主线程耗时分解，另行加载 `android.startup.startup_breakdowns` 模块，查 `android_startup_opinionated_breakdown`。升级前要测试查询依赖的列名和类型。

<!-- gracker-diagram: a222-11-sql-window-meaning -->
![启动视图按 slice 起点选取，原始时长未裁剪且可嵌套](../../assets/diagrams/ch21/a222-11-sql-window-meaning.png)

图：v57.2 用 `BETWEEN` 判断切片起点是否在启动窗口内，返回整段 `slice.dur`。跨过窗口终点的部分也算在内。

### 7. ClassLoader（按名称查找并装入类定义的加载器）、编译状态与 DEX 布局

#### 7.1 类首次使用仍可能进入启动关键路径

应用类通常由 ClassLoader 按需加载：首次主动使用一个类时，运行时可能要查找定义、加载、验证、解析，并在需要时执行 `<clinit>`（类的静态初始化方法）。安装期 AOT（提前编译）、运行时缓存或已有编译产物能减少其中一部分工作，但静态初始化中的应用代码仍会执行。

回到启动上，我们要关注：

- 反射或 ServiceLoader 扫描大量类；
- 一个入口触发长依赖链的类初始化；
- `<clinit>` 读取文件、创建线程或加载 native library；
- 多个 SDK 同时加载重复的框架与序列化类型；
- 编译条件不同导致解释执行、JIT（运行时即时编译）或 AOT 路径不同。

旧应用进程退出后，它自己放进 `ApplicationLoaders` 的类加载器缓存不会带到新进程。Zygote 预先缓存的部分系统库加载器则是另一回事。多次冷启动越来越快，还要检查 Linux page cache（内核保留的文件页缓存）、ART 编译产物、应用磁盘缓存、设备频率和数据状态，所以基准必须控制编译与缓存条件。

#### 7.2 Baseline Profile 与 Startup Profile 分工

两类 profile 解决的问题不同：

- **Baseline Profile**向 ART 提供关键类和方法，帮助安装/后台优化时进行 AOT 编译，减少关键路径上的解释与 JIT。
- **Startup Profile** 在构建时指导 R8 优化 DEX 布局，优先把启动代码放入主 DEX，改善读取局部性。发布构建要启用 R8 优化和混淆，并开启 DEX 布局优化。后者从 AGP 8.1 开始支持，8.1–8.2 需显式启用，8.3 起默认开启。

两者的分工我们要分清：Baseline Profile 处理的是编译这一步，业务初始化、磁盘、Binder、锁或网络等待都还在；Startup Profile 影响的也只是 DEX 文件组织和读取局部性，类放到文件前面，并不会因此自动进入 CPU cache。收益要用固定编译模式的启动基准验证。


两者的实践统一见 [Baseline Profile 与 Startup Profile 实战](04-baseline-startup-cloud-profile.md)。启动期 ART/GC 行为见 [ART GC 启动期开销与分配治理](07-art-gc-startup-allocation-governance.md)。

### 8. 从 Trace 到修复的判断顺序

面对一条慢启动样本，我们可以按以下顺序推进：

1. 确认启动类型、入口、编译模式、设备状态和 TTID/TTFD。
2. 选中 Android App Startups 时间窗，判断延迟位于系统、bind、Activity 还是首帧。
3. 查看主线程是 Running、Runnable 还是等待，并追到依赖线程或 Binder 对端。
4. 用自定义切片、调用栈、I/O 或 GC 数据缩小到可修改代码。
5. 判断工作是否属于首屏必要条件；能移除就移除，能按需就按需，必须保留才考虑并发和局部优化。
6. 运行同配置 A/B Macrobenchmark，并检查 TTID、TTFD、帧和功能正确性。
7. 在小流量发布的线上数据中，按入口、设备、版本和启动类型确认回归消失。

启动优化的目标不止于更早撤掉 SplashScreen：用户要的是更快看到可理解、可操作且状态正确的内容，所以 TTID、TTFD 和关键页面帧要一起看。

## 启动类型、时间点与线上指标

上一节把启动拆成了可测阶段；这一节我们换到监控系统一侧。线上的数据是大量样本，要让它们可比，冷、温、热启动和版本要分层，TTID 与 TTFD 也要分开。

### 为什么启动监控需要独立设计

我们做启动监控，要回答两个问题：改动发布后，用户启动体验是否变差；出现变化后，怎样定位到版本、入口、设备和初始化任务。

如果只给 `Application.onCreate()` 计时，前面的系统请求、进程创建、应用绑定和自动安装 Provider，以及后面的首帧和核心内容展示，都落在计时区间之外。要把时间线接起来，需要三类数据互相校准：

| 数据 | 回答的问题 | 典型来源 |
| --- | --- | --- |
| 平台启动记录 | 系统何时收到请求、进程属于冷启动/温启动/热启动、由什么原因与组件触发 | Android 15+ `ApplicationStartInfo`、Logcat（系统日志）、Perfetto |
| 应用阶段事件 | 哪个 Provider、初始化任务、页面或数据依赖消耗时间 | 单调时钟事件、自定义 trace（时间线标记） |
| 用户体验指标 | 第一帧何时显示，核心内容何时可交互 | TTID、`reportFullyDrawn()` 对应的 TTFD、业务 ready（业务就绪点） |

三种启动状态走过的代码不同，线上必须分开统计。

三类工具各管一段，配合着用：线上监控发现耗时分布的变化，Macrobenchmark 在固定设备和条件下重复对比，Perfetto 解释一次启动里线程、Binder、I/O 和调度层面发生了什么。线上 P90（90% 的样本不超过的耗时）曲线要还原单次启动，还得回到时间线；反过来，一次时间线也撑不起全量用户的耗时分布。

### 1. 先固定测量契约

我们先把测量契约固定下来。这里的“测量契约”指一项指标固定不变的定义：起点、终点、适用启动类型、缺失条件和失败样本处理方式都要写清；名称相同而起止不同的数据，放进同一条曲线只会污染结论。

#### 1.1 TTID、TTFD 与业务 ready

我们先把这几个名字对上。TTID 和 TTFD 都是 Android 平台定义的指标：TTID 是 Time to Initial Display，从启动请求算到首次显示；TTFD 是 Time to Full Display，从启动请求算到 App 声明主要内容已完整可用。“业务 ready”则是团队为某个页面定义的可用条件。

| 指标 | 起点 | 终点 | 平台语义 | 使用方式 |
| --- | --- | --- | --- | --- |
| TTID | 系统收到启动请求 | Activity 窗口第一帧绘制并显示 | Android framework（平台框架）自动测量 | 判断用户何时看到应用 UI |
| TTFD | 系统收到启动请求 | 应用有效报告 `reportFullyDrawn()`；过早报告时按 TTID 计 | 由应用声明“核心 UI 已完整绘制并可用” | 判断首屏何时达到约定的可用状态 |
| `content_ready` | 与 TTID/TTFD 相同的启动记录，或明确的应用起点 | 首屏关键数据和交互状态满足产品约定 | 应用自定义 | 解释 TTFD，支持无法直接读取系统 TTFD 的版本 |
| `app_on_create_cost` | `Application.onCreate()` 方法入口 | 方法返回前 | 应用局部阶段 | 只解释 App 初始化，不能称为总启动耗时 |

TTID 只说明第一帧出现，骨架屏、空列表或不可点击的占位页也可能已经有 TTID。TTFD 则要我们给每个首屏入口定义“可用”：例如首页主导航可操作且首批必要数据已展示，支付页已完成本地安全状态检查，拍摄页预览已可用。广告、推荐流后续分页和不影响首个操作的后台刷新，通常都要留在 TTFD 之外。

`Activity.reportFullyDrawn()` 从 API 19 起可用。Android 17 的 `Activity` 在第一次有效调用时先清除 `mDoReportFullyDrawn` 标记，再经 `ActivityClient` 报给系统。`performPause()` 和 `performStop()` 也会清除标记。如果 Activity 暂停后数据才回来，在同一个实例上补调也不能补回这次 TTFD。应用侧记录的调用时间不能证明系统收到了报告。

#### 1.2 使用同一种时钟

耗时计算使用单调时钟，即只向前推进、不受用户改时间或时区变化影响的计时源。平台的 `ApplicationStartInfo` 系统时间戳，在 Activity launch、fork、bindApplication、首帧和 fully drawn 路径中都取自 `SystemClock.uptimeNanos()`；我们通过 `ActivityManager.addStartInfoTimestamp()` 写入同一启动记录的自定义点时，也要用同一时基。App 自有遥测里计算同设备会话耗时，可以另用 `SystemClock.elapsedRealtimeNanos()`，只是它和平台启动记录里的 `uptimeNanos()` 节点属于不同时基，直接相减得到的数没有意义。`System.nanoTime()` 只保证用于计算同一运行环境中的时间差，绝对起点没有稳定含义。

`System.currentTimeMillis()` 是 UTC epoch 墙钟时间，可因用户改时或校时跳变，所以启动区间交给单调时钟来量；单独改变显示时区并不会改变这个 epoch 值。墙钟的用处是标记事件日期、对齐发布，真实经过的时长以单调时钟为准。一个事件可以同时保存：


- `event_wall_ms`：用于版本发布、灰度放量和配置变更对齐；
- `event_elapsed_ns`：用于同一台设备本次启动内的阶段耗时；
- `duration_ms`：端侧完成起止点检查后生成，服务端不跨设备相减单调时钟。

#### 1.3 启动样本的身份

同一设备可能由桌面图标、deep link（直接打开特定页面的链接）、通知、桌面小组件 Widget、Service、Broadcast 或 Provider 启动；多进程 App 还会产生多个进程启动记录。每条样本至少携带：

| 维度 | 建议字段 |
| --- | --- |
| 构建 | versionName、versionCode、渠道、构建 ID、监控 schema（字段结构与解释规则）版本 |
| 启动 | cold/warm/hot、入口枚举、首屏路由、是否新任务 |
| 进程 | processName、pid、主/远程进程角色 |
| 安装状态 | 首次安装后启动、升级后启动、普通启动、数据库迁移版本 |
| 设备 | Android 版本、ABI（应用二进制使用的 CPU 指令集）、RAM 内存档位、SoC（片上系统）/机型分组、低电量与过热状态 |
| 编译与配置 | Baseline Profile（预先告知 ART 启动热路径的配置）状态、实验组、远程配置版本 |
| 结果 | TTID、TTFD、content ready、超时、退出或上报缺失 |

入口 URL、Intent extras（附加参数）、用户 ID 和页面原始参数，我们要留在端上。路由、设备和任务名应转换成有限的受控枚举；确需用哈希关联事件时，应使用服务端可轮换密钥生成的伪匿名标识，并评估它是否仍属于个人数据——普通哈希当不成匿名化。更完整的采集规则见 [性能指标采集与上报](../ch26-observability/01-app-observability-performance-collection.md)。


### 2. 端侧埋点怎样放

#### 2.1 最早的埋点点位

如果为了“尽早监控”新增自动初始化 Provider，安装它的进程在调用 `Application.onCreate()` 之前，就要付出监控 SDK 类加载和初始化的成本。已有 Provider 即使负责记录最早入口，也只应保存一个时间戳和必要身份；序列化、压缩、网络发送与扩展设备信息都应延后。

推荐点位如下：

| 点位 | 位置 | 能说明什么 | 不能说明什么 |
| --- | --- | --- | --- |
| `process_observed` | 已有的最早轻量入口或 `Application.attachBaseContext()` | App 代码能看到进程的时间 | 系统启动请求与 fork（从 Zygote 派生进程）的精确时间 |
| `application_on_create_enter/exit` | `Application.onCreate()` | Application 阶段代码耗时 | Provider 和系统进程创建耗时 |
| `activity_create/start/resume` | 入口 Activity 生命周期 | 页面创建路径和生命周期等待 | 第一帧已显示 |
| 初始化 task 事件 | 启动任务执行器 | 任务从开始到结束的耗时、线程和依赖 | CPU 消耗或锁等待原因，除非再配 trace |
| `content_ready` | 首屏状态机（页面从加载、成功、失败等状态间转换的规则） | 核心数据和交互就绪 | SurfaceFlinger（负责屏幕图层合成的系统服务）已完成显示 |
| `fully_drawn_reported` | `reportFullyDrawn()` 调用处 | 应用发出报告的时间 | 平台已接受报告或每次页面恢复的完成时间 |

`onResume()` 只表示生命周期走到前台，`ViewTreeObserver.OnPreDrawListener` 发生在即将绘制之前，`Choreographer.FrameCallback` 是 UI 帧调度回调：这三个时点都证明不了 SurfaceFlinger 已经把像素显示到屏幕。App 可以把它们当作自定义近似点，事件名相应写成 `pre_draw` 或 `frame_callback`，与平台 TTID 区分开。


#### 2.2 准确上报 fully drawn

在多处直接调用 `reportFullyDrawn()`，很容易由最早完成的模块提前上报。AndroidX Activity 1.7.0 起，`ComponentActivity` 的 `FullyDrawnReporter` 可以登记多个 reporter（“尚未就绪”的占位计数）。至少使用一次 `addReporter()` 或 `reportWhenComplete()`，它才会代为上报；所有 reporter 都释放后，它会安排在下一动画帧调用 `reportFullyDrawn()`。

这个片段只演示等待首屏数据的部分，省略了 ViewModel（跨配置变化保存页面状态的 Jetpack 组件）的获取和界面绑定：

```kotlin
class HomeActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_home)

        lifecycleScope.launch {
            fullyDrawnReporter.reportWhenComplete {
                viewModel.uiState
                    .filterIsInstance<HomeUiState.Ready>()
                    .first()
            }
        }
    }
}
```

`reportWhenComplete()` 在等待期间持有一个 reporter。正常情况下，收到 `Ready` 就释放它。但 Activity 1.11.0 在 `finally` 中调用 `removeReporter()`，异常或取消也会释放计数。计数归零只说明没人继续等待，不代表内容已画好。实际接入时，还要让界面层持有一个 reporter，等成功、合法空态、离线或可恢复错误对应的界面可用后再释放。一直加载、中途退出和上报缺失要单独统计。

Compose 页面用 `activity-compose` 1.7.0 起提供的 `ReportDrawnWhen` 表达同一条规则，不要在组合函数里直接调用 `Activity.reportFullyDrawn()`。把它放在加载态和结果态共用的页面层级：在 1.11.0 中，这个组件离开组合时也会释放 reporter。

```kotlin
@Composable
fun HomeRoute(state: HomeUiState) {
    ReportDrawnWhen {
        state is HomeUiState.Ready
    }

    HomeScreen(state)
}
```

这个条件应表示用户已能完成首个核心操作。示例约定 `Ready` 包含已提交的合法空态与可操作降级态；不要额外使用 `isNotEmpty()` 排除合法空列表。若业务模型单独定义 Empty/Error/Offline，也应把可操作终态纳入同一条规则。


#### 2.3 慢任务的时间线记录

归因时我们要比较各个初始化 task 的出现率和耗时，所以每个启动任务都应记录受控的任务名、调度线程、依赖、开始/结束、结果和是否位于首帧前。对高频短任务，记录动作本身可能比任务还耗时，可以只保留汇总计数，或只在被抽中的慢启动诊断样本里记录细节。

自定义 trace 与统计事件分工如下：

- 统计事件保留每次启动的稳定字段与耗时，用于计算全体样本的分布；
- `Trace.beginSection()` / `Trace.endSection()` 或 AndroidX Tracing 在系统时间线上标记阶段，用于在 Perfetto 中对齐主线程、Binder、I/O 和调度。

标记阶段时，section 必须严格配对，名称集合要有上限；任意类名、SQL、URL 或用户内容都留在 trace 名之外。若把用户输入或 URL 拼进名称，会产生近乎无限的不同值，使存储和聚合失控。

采集器自身要轻量：首帧前不创建大线程池、不扫描完整设备信息、不同步写日志文件。启动事件先写入内存队列或受控的小型本地记录，首帧后批量编码；网络发送交给既有后台上报机制。

### 3. `ApplicationStartInfo` 与系统启动记录

应用侧埋点补齐了阶段细节，起点和分类仍要靠系统记录。`ApplicationStartInfo` 由 Android 15 引入，是一份系统逐步补全的进程启动记录，App 可通过 `ActivityManager` 查询。到 Android 17 / API 37，这组 API 能给出 App 自己难以准确记录的系统侧信息：

- `getProcessName()`、PID（进程编号）与 UID（Linux 用户身份）；
- `getReason()`：启动 Activity、Service、Provider、Broadcast、Job、Push、闹钟、备份等触发原因；
- `getStartType()`：冷、温、热或 `START_TYPE_UNSET`。只有在 `STARTUP_STATE_FIRST_FRAME_DRAWN` 状态下，文档才保证启动类型已设置。未设置的样本单列，别猜成冷启动；
- `getStartupState()`：记录仍在启动、发生错误或已经画出首帧；
- `getStartupTimestamps()`：launch、fork、bindApplication、Application.onCreate、first frame、fully drawn 等单调时间戳；
- `getStartComponent()`：Android 16（API 36）加入，能区分 Activity、Service、Broadcast 和 Provider，还要处理 `START_COMPONENT_OTHER`；
- `getLaunchMode()`、`wasForceStopped()` 与去除 extras 的启动 Intent：用于补充 Activity 任务和进程状态；原始 Intent、URI 与 referrer（来源页面）默认不进入遥测。

`reason` 与 `start component` 各说各的事：前者是触发原因，后者说明哪类组件引发进程创建。原因枚举对不上 Activity、Service、Broadcast、Provider 四大组件分类，Android 16 起判断组件类型要用 `getStartComponent()`。

#### 3.1 Android 15、16、17 的能力范围

这组 API 的主体在 Android 15 已经提供；本文用 Android 17 的源码核对的是实现行为，各项能力归哪个版本，仍按引入版本算，Android 15 已有的功能不算 17 的新增。

| 能力 | API 35 / Android 15 | API 36 / Android 16 | API 37 / Android 17 |
| --- | --- | --- | --- |
| `ApplicationStartInfo`、历史查询、首帧完成监听 | 加入 | 保留 | 保留 |
| 8 个系统时间戳、21–30 开发者时间戳 | 加入 | 保留 | 保留 |
| `getLaunchMode()`、`wasForceStopped()`、去除 extras 的启动 Intent | 加入 | 保留 | 保留 |
| `getStartComponent()` 与组件常量 | 无 | 加入 | 保留 |

API 35 没有 `getStartComponent()`，我们调用前必须检查系统版本。官方文档还注明，Service 启动的 `LAUNCH` 时间戳在 Android 16（Baklava / API 36）及更早版本可能不准确；Android 17 不在这个已知限制范围内。


#### 3.2 记录形成与状态

system_server 中的 `AppStartInfoTracker` 先建立启动记录，随后由进程创建、应用绑定、首帧和 fully drawn 等路径逐步补入字段。所以我们通过 `ActivityManager` 读到的，是某一时刻的记录副本，也就是快照：它不会自动更新，也不包含线程调度、Binder 和 I/O 的完整时间线。

| `getStartupState()` | 含义 | `getStartupTimestamps()` 文档约定 |
| --- | --- | --- |
| `STARTUP_STATE_STARTED` | 启动仍在进行 | `LAUNCH` |
| `STARTUP_STATE_ERROR` | 启动失败，记录不会继续完整化 | 只使用已经存在的节点 |
| `STARTUP_STATE_FIRST_FRAME_DRAWN` | Activity 已走到首帧 | `LAUNCH`、`BIND_APPLICATION`、`APPLICATION_ONCREATE`、`FIRST_FRAME` |

完成监听里的“complete”指首帧画完。Android 17 的 `AppStartInfoTracker` 在写入 `FIRST_FRAME` 时触发监听。纯 Service、Broadcast 或 Provider 启动如果没有 Activity 首帧，就不能指望这条回调，也别把它们计入界面启动的 TTFD 缺失率。平台没有 `FULLY_DRAWN` 状态，只有依赖应用报告的可选时间戳。

下表省略了时间戳常量的公共前缀 `ApplicationStartInfo.START_TIMESTAMP_`。八个常量的编号不代表发生顺序，计算区间要看实际时间值。

<!-- gracker-diagram: a222-17-record-lifecycle -->
![首帧完成与 fully drawn 是两个节点，后者只是可选时间戳](../../assets/diagrams/ch21/a222-17-record-lifecycle.png)

图：读取首帧完成时的快照，可能还拿不到 `FULLY_DRAWN`。

| 时间戳 | 语义与限制 |
| --- | --- |
| `LAUNCH` | 系统组件启动起点，不一定是桌面图标点击 |
| `FORK` | 可选。Android 17 的 `ProcessList` 在发起进程创建请求前取时，不是内核完成 fork 的时刻 |
| `BIND_APPLICATION` | Android 17 的 `ActivityManagerService` 在 `preBindApplication()` 前取时，早于应用主线程执行 `handleBindApplication()` |
| `APPLICATION_ONCREATE` | 调用 `Application.onCreate()` 前的节点 |
| `FIRST_FRAME` | 首帧绘制，不单独证明 SurfaceFlinger 已呈现或页面可交互 |
| `FULLY_DRAWN` | 系统处理应用完成报告时记录的时间，可能缺失，不等同于应用调用时刻 |
| `INITIAL_RENDERTHREAD_FRAME` | 可选的初始 RenderThread（负责部分渲染工作的线程）帧 |
| `SURFACEFLINGER_COMPOSITION_COMPLETE` | 可选的合成完成节点，仍不等于业务 ready |

#### 3.3 时间戳的缺失与逐项判断

实际计算要逐项检查 key。例如，复用进程时不必重新执行 `Application.onCreate()`，即使拿到首帧记录，也不能据此推断这次启动经过了应用绑定和初始化。`addApplicationStartInfoCompletionListener()` 不等待 fully drawn；需要 `FULLY_DRAWN` 时，在应用报告后重新查同一次启动，缺失就保留缺失。

分析 Android 15–16 存量设备时，要标记 Service 启动样本。文档警告这类记录的 `START_TIMESTAMP_LAUNCH` 可能不准，需要精确比较时，改用同条件下的系统 Trace。

#### 3.4 读取当前进程的正确记录

`getHistoricalProcessStartReasons(maxNum)` 返回保存在有限容量历史队列中的启动记录，也可能包含尚未完成的记录。读取前要检查 `getStartupState()`，读取时间戳 Map 时也要检查 key 是否存在；“字段尚未写入”是缺失，跟数值 0 是两回事，混用会算出错误的区间。

历史列表按新到旧排列，但第一个元素可能属于同一应用的另一个进程。先保留系统给出的顺序，再取 PID 和进程名都匹配的第一条。为什么不按 `LAUNCH` 取最大值？Android 17 的 `AppStartInfoTracker` 可以跨重启保存历史，排序用的是跨重启的记录创建时间，Activity 的 `LAUNCH` 却从每次开机重新计时。重启后如果 PID 恰好复用，旧记录的 `LAUNCH` 反而可能更大。

```kotlin
@RequiresApi(35)
fun latestCurrentProcessStart(
    activityManager: ActivityManager,
    maxRecords: Int = 16,
): ApplicationStartInfo? {
    require(maxRecords > 0)
    return activityManager
        .getHistoricalProcessStartReasons(maxRecords)
        .firstOrNull { info ->
            info.pid == Process.myPid() &&
                info.processName == Application.getProcessName()
        }
}
```

这里的 `16` 是示例给查询设的上限。API 允许传 `0` 取全部可返回的匹配记录，示例只接受正数。即使 PID 和进程名都一致，连续两次 Activity 启动也可能返回不同记录。回读 `FULLY_DRAWN` 时，除了核对本地会话和入口，还要比对原来的 `LAUNCH`。若最新候选已经变了，就在返回列表里找原记录；找不到或无法确认时，不要把另一条记录的终点拼过来。

#### 3.5 把业务点写进平台启动记录

API 35 起，应用可以调用 `ActivityManager.addStartInfoTimestamp()` 记录 `route_resolved`（路由决定完成）等业务点。开发者 key 的范围是 21～30，越界会抛出 `IllegalArgumentException`。即使调用正常返回，也要回读确认：Android 17 的 `ActivityManagerService` 按包名与 UID 找到记录容器，`AppStartInfoTracker` 再取最新的 `mInfos.get(0)`，没有按调用者 PID 选记录。多个进程同时启动时，记得保留应用自己的原始事件。

`ActivityManager` 文档说同一个 key 会覆盖旧值，调用 `reportFullyDrawn()` 后添加的时间戳会被丢弃。它没有保证此前提交一定成功。`android-17.0.0_r1` 的 `AppStartInfoTracker` 会拒绝重复 key，记录一旦进入 `FIRST_FRAME_DRAWN` 就不再接受开发者 key。


内部 tracker 在某个版本的行为，我们很难把它当成长期 API 保证；兼容两种行为的写法是：每个开发者 key 在首帧前只写一次，回读时若该 key 缺失就按缺失处理。通常发生在首帧后的 `content_ready` 继续走应用遥测（App 自己采集并上报的事件），约定的完成时点交给 `reportFullyDrawn()` 表达。

下面的采集器使用上节的查询函数。按 API 文档的建议，在后台线程注册监听，使用后台 Executor 接收回调。每个会话只注册一次，注册和注销在同一后台线程串行执行。路由决策完成时调用 `markRouteResolved()`，用保留区的第一个 key 提交时间戳：

```kotlin
@RequiresApi(35)
class PlatformStartInfoCollector(
    private val activityManager: ActivityManager,
    private val callbackExecutor: Executor,
) {
    companion object {
        const val TIMESTAMP_ROUTE_RESOLVED =
            ApplicationStartInfo
                .START_TIMESTAMP_RESERVED_RANGE_DEVELOPER_START
    }

    // 每个本地启动会话使用一个实例；这些状态不跨会话复用。
    private var registered = false
    private var listener: java.util.function.Consumer<ApplicationStartInfo>? = null
    private val routeSubmitted = java.util.concurrent.atomic.AtomicBoolean()
    private val deliveredLaunches =
        java.util.concurrent.ConcurrentHashMap.newKeySet<Long>()

    fun register(
        onFirstFrameCandidate: (ApplicationStartInfo) -> Unit,
    ) {
        if (registered) return

        fun deliver(info: ApplicationStartInfo) {
            if (info.pid != Process.myPid() ||
                info.processName != Application.getProcessName() ||
                info.startupState !=
                    ApplicationStartInfo.STARTUP_STATE_FIRST_FRAME_DRAWN
            ) return
            val launchNs = info.startupTimestamps[
                ApplicationStartInfo.START_TIMESTAMP_LAUNCH
            ] ?: return
            if (deliveredLaunches.add(launchNs)) {
                onFirstFrameCandidate(info) // 外层仍核对本地会话与入口。
            }
        }

        val callback = java.util.function.Consumer<ApplicationStartInfo> { deliver(it) }
        activityManager.addApplicationStartInfoCompletionListener(callbackExecutor, callback)
        listener = callback
        registered = true

        // 注册后查询，补充已完成记录；与异步回调按 launch 去重。
        latestCurrentProcessRecord()?.let { info ->
            callbackExecutor.execute { deliver(info) }
        }
    }

    fun unregister() {
        val callback = listener ?: return
        activityManager.removeApplicationStartInfoCompletionListener(callback)
        listener = null
    }

    fun markRouteResolved() {
        if (!routeSubmitted.compareAndSet(false, true)) return
        activityManager.addStartInfoTimestamp(
            TIMESTAMP_ROUTE_RESOLVED,
            SystemClock.uptimeNanos(),
        ) // 正常返回仍可能被 tracker 忽略；需要回读确认。
    }

    fun latestCurrentProcessRecord(): ApplicationStartInfo? =
        latestCurrentProcessStart(activityManager, maxRecords = 16)
}
```

按文档，监听最多触发一次，触发后自动移除；记录已完成时应立即投递到指定 Executor。但 Android 17 r1 的 `AppStartInfoTracker` 注册时只按 UID 保存回调，没有补发已完成记录的分支。分发时按 real UID 取出并移除回调，同 UID 的另一个进程可能先触发它。所以示例在注册后还读一次历史，按 PID、进程名、状态筛选，再按 `LAUNCH` 去重。

一次回读可能太早。可以在首屏可用等业务节点有限次回读，仍拿不到就保留缺失。会话结束或超时时调用 `unregister()`，别让没有触发的监听留到下一次启动。已经排进 Executor 的任务仍要由接收方核对会话。

落到采集上，监听与回读结果均只复制必要字段交采集队列，采集异常由上层处理，不进入首帧关键路径。历史列表覆盖 App 近期多个进程启动，取记录要像示例那样按当前 PID 和进程名过滤，生产代码还应核对最新 launch 时间与当前启动会话。业务 key 的编号和含义要随监控 schema 固定，避免不同版本把同一个 key 解释成不同事件。

<!-- gracker-diagram: a222-18-callback-history-race -->
![监听与历史回读并用，按身份去重仍要保留缺失](../../assets/diagrams/ch21/a222-18-callback-history-race.png)

图：首帧回调和历史查询可能先后送来同一条记录，也可能都没拿到目标记录。

`ApplicationStartInfo` 适合校准系统起点和启动分类，Android 10–14 仍需兼容自建埋点。完整 API 设计见[ApplicationStartInfo](../ch26-observability/07-application-start-info.md)。

#### 3.6 阶段耗时的缺失与乱序处理

拿到一份记录，我们按这样的规则算区间：缺失的 key 就按缺失处理，不补成 0；先后顺序以实际时间值为准，常量编号只当编号。只有起止节点都存在且终点不早于起点时，区间才有效：

```kotlin
@RequiresApi(35)
fun startupDurationMs(
    info: ApplicationStartInfo,
    fromKey: Int,
    toKey: Int,
): Double? {
    val startNs = info.startupTimestamps[fromKey] ?: return null
    val endNs = info.startupTimestamps[toKey] ?: return null
    if (startNs < 0L || endNs < startNs) return null
    return (endNs - startNs) / 1_000_000.0
}
```

采集端应保留原始节点、字段是否存在以及 `startupState`。这样即使 schema 调整或后续发现平台差异，服务端仍能重新计算区间，无须依赖端侧已经算好的单一耗时。


### 4. 线上聚合与分位数解读

我们先看分布形态。启动耗时通常呈右偏长尾分布：多数样本集中在较短区间，少数慢样本向更长耗时方向拖出一条“尾巴”。低端设备、升级迁移、磁盘繁忙、首次读取配置和编译状态都会制造这类慢样本。均值容易被少数极慢值拉高，也可能被大量热启动样本稀释。

常用分位数回答不同问题：

| 分位数 | 解释 | 使用提醒 |
| --- | --- | --- |
| P50 | 一半样本不超过该耗时 | 观察主路径和整体平移 |
| P75 | 较慢但仍常见的样本 | 观察普通长尾是否扩大 |
| P90/P95 | 慢启动群体 | 适合作为版本门禁候选指标 |
| P99 | 极端尾部 | 需要较大样本量，易受异常设备与数据质量影响 |

分位数必须从同一 cohort（版本、启动类型等条件一致的一组样本）的原始数据或可合并分布摘要计算：每台设备先算 P90 再把各设备 P90 求平均，或把每日 P90 平均成周 P90，都会失真。数据量大时可用直方图，或 t-digest、KLL 这类近似分位数摘要；无论选哪种，都要固定直方图的区间划分或算法版本，并保留样本数、最小值、最大值和缺失率。

<!-- gracker-diagram: a222-21-quantile-merge -->
![总体分位数由同一 cohort 的分布合并后计算](../../assets/diagrams/ch21/a222-21-quantile-merge.png)

图：先固定直方图区间或摘要算法版本，再合并同 cohort 分布，才能算出总体 P90；由设备或每日 P90 求平均得不到它。

#### 4.1 先分组，再看分位数

同样一条分位数曲线，混进不同条件的样本就会失真；看分位数之前，我们最低限度要按以下维度拆分：

- cold、warm、hot；
- 首屏路由与入口来源；
- 普通启动、首次安装启动、升级后启动；
- App 版本、实验组与远程配置版本；
- Android 版本、ABI、设备性能档位；
- 主进程与远程进程；
- Profile 安装/编译状态能够可靠获得时，单独分组。

分组过细会让每组样本太少。看板应支持从“版本 × 启动类型”逐级查看页面和设备，告警只选择样本量足够、含义长期稳定的 cohort。

#### 4.2 把缺失和退出当成结果

如果慢到中途退出的用户变多，TTFD 的 P90 反而可能下降。原因是分位数只统计有耗时的会话，没等到上报就退出、崩溃或被杀的会话都不在里面。一直加载或发生 ANR（Application Not Responding，应用无响应）的会话也可能缺少 TTFD。即使 ANR 后恢复并完成上报，也要保留 ANR 事件。

每个窗口我们都应同时展示：


- 启动请求或可观测会话数；
- TTID 有效样本数；
- TTFD 有效样本数与完成率；
- fully drawn 超时数；
- 首屏前崩溃、ANR、主动退出和进程死亡；
- 采样率、上传成功率、去重率与 schema 版本。

告警用稳定随机采样，排查问题时可以多采慢启动和失败样本。两份数据最好分开保存，直接混算会高估慢样本的占比。如果必须合并，先按会话去重。只有知道每条会话进入合并样本的概率 `p`，且目标群体都有机会入样时，才能用 `1/p` 加权重建分布，再从中取分位数。这个权重不能补出没有上报的 TTFD，完成率仍要单独看。


### 5. 回归检测与归因

P90 上升了，要不要暂停发布？基线很低、样本很少或日常波动明显时，只看相对增幅容易误报。我们还要看增加了多少毫秒、样本量和统计不确定性。

一条可执行的规则可以写成：

```text
同 cohort、同统计窗口：
  样本量达到该指标的最低要求
  AND P90 绝对增量超过产品预算
  AND P90 相对增量超过历史噪声带
  AND 差异的置信区间不跨过“无影响”边界
  AND 连续两个窗口成立
=> 暂停灰度并进入归因
```

这里的“预算”是产品允许增加的毫秒数，“历史噪声带”是指标在没有代码变化时通常波动的范围。高流量版本可以用 bootstrap（从现有样本反复有放回抽样）估计差异的置信区间。低流量灰度可先看中位数、MAD、样本明细和线下 benchmark，避免拿样本不足的 P99 做发布决定。算 MAD 时，先求每个样本与中位数之差的绝对值，再取这些绝对值的中位数。实验统计细节见 [性能实验统计](../ch26-observability/04-ab-testing-regression.md)。


#### 5.1 归因顺序

发现回归后，我们按以下顺序缩小范围：

1. 核对 schema、采样率、TTFD 完成率与启动类型占比，排除测量变化。
2. 对齐灰度开始、构建发布时间、远程配置、服务端接口和实验开关。
3. 按入口、页面、设备档位、Android 版本、ABI、安装状态分组。
4. 比较初始化 task 出现率和耗时，检查是否新增 Provider、SDK 或主线程 I/O。
5. 在可复现设备上运行同编译模式的 Macrobenchmark，并打开 Perfetto。
6. 把长耗时区间映射到具体提交和模块所有者，修复后按同一 cohort 回看。

常见信号可以这样解释：

| 现象 | 优先检查 |
| --- | --- |
| `LAUNCH -> FORK` 变长 | 用 `Start proc:` 区分进入进程创建流程前的等待和请求 Zygote 前的准备，检查系统负载、竞争及机型和系统版本分布。这段没有量到 fork 本身 |
| `BIND_APPLICATION -> APPLICATION_ONCREATE` 变长 | 对照应用主线程 `bindApplication` 切片的开始时间，先区分系统侧准备、消息投递和主线程等待，再查 Provider、类加载和 Instrumentation 初始化 |
| Application 阶段变长 | 新 SDK、同步 I/O、锁、线程池和任务依赖 |
| TTID 变长但 Application 稳定 | Activity 创建、布局/Compose 首次 composition（根据状态生成 UI 树）、资源加载与首帧调度 |
| TTID 稳定但 TTFD 变长 | 首屏数据、数据库、网络、缓存和 ready 条件 |
| TTFD 数值变好但完成率下降 | 超时、退出、崩溃或上报丢失造成幸存者偏差 |
| 只在升级后启动变慢 | 数据库迁移、缓存重建、Profile/编译状态和版本迁移任务 |

`ApplicationStartInfo` 的系统节点用来确定区间，应用 task 事件说明责任模块，Perfetto 用来确认线程当时在运行、睡眠、I/O 还是锁等待。后两层凑不齐时，一个长区间只说明慢在哪一段，根因还定不下来。

### 6. Android Vitals 怎样对标

自建监控之外还有一个现成的外部基准：Google Play Android Vitals 使用 TTID 判断 excessive startup，即启动耗时达到平台定义的“过慢”范围。当前 [Android vitals 专页](https://developer.android.com/google/play/vitals/launch-time)公开阈值为：

| 启动类型 | excessive 阈值 |
| --- | --- |
| cold | 5 秒及以上 |
| warm | 2 秒及以上 |
| hot | 1.5 秒及以上 |

这些数值是 Play 用来识别明显过慢启动的风险线，距理想体验还有距离；团队内部预算通常要更严格，并按核心入口、设备档位和用户任务设置。Google 的性能测量总览还提供更积极的目标参考，但统一的毫秒数承诺要建立在对页面复杂度、设备和编译条件的具体分析上。

Vitals 与自建监控应同时保留：

| 维度 | Android Vitals | 自建监控 |
| --- | --- | --- |
| 分发覆盖 | 满足 Play 采集条件的发布用户 | 可覆盖灰度、内测和非 Play 渠道 |
| 核心口径 | 平台 TTID 与 excessive 比例 | TTID 近似/平台校准、TTFD、业务 ready、任务阶段 |
| 维度 | Play 提供的版本与设备等维度 | 页面、入口、实验、任务和业务状态 |
| 时效 | 适合版本趋势与外部质量观察 | 可接入团队的发布流程，提供更快告警 |
| 主要用途 | 外部质量基线 | 发布门禁与内部归因 |

两边数据不一致时，我们先检查版本覆盖、启动类型、统计窗口、渠道、设备分布、采样条件和 TTFD 完成率。别靠乘一个固定系数把自建 TTID“换算”成 Vitals。

Android Vitals 的专项限制和 Play Console 使用方式见[Android Vitals 与 Play Console](../ch26-observability/08-android-vitals-play-console-quality.md)。

### 7. 线下与线上怎样互证

一条启动问题从发现到验收，我们建议保留四层材料：


| 层级 | 工具 | 产物 |
| --- | --- | --- |
| 发布前回归 | Macrobenchmark `StartupTimingMetric`（启动时间测量项） | 固定设备、启动模式、编译模式和重复次数下的 TTID/TTFD 分布 |
| 单次诊断 | Perfetto / Android Studio Profiler | Android App Startups、主线程、RenderThread、Binder、I/O 与调度时间线 |
| 平台校准 | `ApplicationStartInfo` | 系统起点、启动类型、原因、组件与阶段时间戳 |
| 线上验证 | 自建监控 + Android Vitals | 同版本、同启动类型样本组的分位数、完成率、失败率和长期趋势 |

Macrobenchmark 要记录 `StartupMode`、`CompilationMode`、设备、温度、电量和重复次数。1.4.1 的 `StartupMode.COLD` 每次先执行用户的 setup，再依次调用 `dropShaderCache()`、`killProcess()` 和 `dropKernelPageCache()`。调用不等于清理成功：着色器缓存清理受测试参数和设备能力影响；清内核页缓存时，API 31 起走平台路径，失败会抛异常，旧版非 root 设备可能只记警告。比较结果前，先核对库版本、测试参数和清理日志。

单纯手动杀进程，页缓存并不随之清掉，这与基准库的完整 COLD 协议应分开。Baseline Profile 实验还要区分 Profile 是否安装，编译差异和业务代码的影响要分开算。

<!-- gracker-diagram: a222-08-cold-cache-protocol -->
![Benchmark 1.4.1 的 COLD 协议同时处理进程和缓存](../../assets/diagrams/ch21/a222-08-cold-cache-protocol.png)

图：先处理着色器缓存，再杀进程，最后尝试清理内核页缓存。

在 Perfetto 里把 Android App Startups 轨道和应用切片对齐。一个任务从开始到结束，可能有一大段时间在等 Binder、锁、I/O 或 CPU 调度，不能把整段都算成 CPU 耗时。要对比同一条 Trace 里的多次启动，可用下面的查询列出所有启动窗口，`dur / 1e6` 把纳秒换算成毫秒。选定 `startup_id` 后，再查对应的线程、Binder、I/O、GC 和帧事件：

```sql
INCLUDE PERFETTO MODULE android.startup.startups;

SELECT startup_id, package, startup_type, dur / 1e6 AS duration_ms
FROM android_startups
ORDER BY ts;
```

Android 15（API 35）起，可以用 `ProfilingManager` 请求系统跟踪或调用栈采样。官方建议优先用 AndroidX Core 1.15.0 起提供的封装。请求时须提供成对的 Executor 和监听器，或预先注册全局回调。系统会限流，可能延迟开始，也可能不执行；应用启动后才发起请求，不能指望它补录此前的进程创建。成功时，回调会给出应用数据目录下的脱敏结果文件路径。多进程应用还要注意，调用栈采样针对发起请求的进程。

如果要在一次采集中同时拿到系统跟踪和采样栈，按[官方采集指南](https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture)，需要 Android 17，或已更新 Profiling 主线模块的 Android 16 设备。相比读取 `ApplicationStartInfo`，详细采集更重，建议只用于问题版本或受控样本，并限制频率、设备开销和上传范围。

### 8. 用同一份模板记录复盘

复盘时，我们把现象、数据、假设、改动和结果分开，避免把一次“同时发生”写成因果关系。下面的最小模板可直接用于 PR（Pull Request，代码合并请求）或性能专项。模板里的 commit 是代码提交标识，release variant 是用于发布的构建变体，R8 是 Android 代码优化与压缩工具，owner 是后续事项负责人；这些工程字段保留原名，便于和构建系统、代码仓库对照。

```markdown
# <入口 / 问题> 启动优化复盘

## 1. 范围
- App commit / versionCode、release variant、R8、编译模式：
- 设备 / Android / RAM / ABI / 温度与电量：
- 入口 / 账号 / 数据 / 网络、cold / warm / hot 定义：
- 统计窗口、样本量、采样率：

## 2. 用户症状
- TTID / TTFD 的 P50、P90 与完成率：
- 首屏前 ANR / Crash / 退出、受影响 cohort：

## 3. 证据
- ApplicationStartInfo 区间、Macrobenchmark、Perfetto：
- task / Provider / manifest、首次出现的版本或配置：

## 4. 根因假设
- 假设、支持证据、反证、仍未知：

## 5. 单变量改动
- 改动、目标区间、风险、灰度与回滚开关：

## 6. 验证
- 线下 before / after 分布：
- 线上同 cohort 的 TTID / TTFD / frame / ANR / Crash / 业务护栏：
- 结果是否超过历史噪声与产品预算：

## 7. 后续
- 门禁、owner、截止时间、回滚条件：
```

若写不出一条能推翻当前假设的数据，结论多半还停留在猜测。“单变量改动”指一次验证尽量只改变一个待检验因素；当代码、Profile、服务端配置和样本结构同时改变时，结果只说明整个版本组合变了，收益归不到其中单项头上。

### 检查清单

- [ ] TTID、TTFD、content ready 和 Application 局部耗时各有独立名称与起止定义。
- [ ] 耗时使用单调时钟，墙钟只用于事件对齐。
- [ ] 没有为监控新增自动初始化 Provider 或首帧前重型 SDK。
- [ ] `onResume`、pre-draw 与 frame callback 没有被命名成平台 TTID。
- [ ] 每个首屏入口都定义了可测试的 fully drawn 条件和超时/降级。
- [ ] TTFD 缺失、启动中退出、崩溃与 ANR 进入分母和数据质量看板。
- [ ] cold/warm/hot、安装状态、入口和设备 cohort 分开统计。
- [ ] 分位数从可合并分布计算，没有平均客户端或每日分位数。
- [ ] 告警同时检查绝对差、相对差、样本量、不确定性和连续窗口。
- [ ] Android 15–16 Service 启动的 `LAUNCH` 时间戳限制已标记。
- [ ] `ApplicationStartInfo` completion callback 没有被当成 fully drawn callback。
- [ ] Vitals 阈值只作外部风险线，内部预算由产品基线确定。
- [ ] Macrobenchmark、Perfetto、平台时间戳和线上样本可以按同一启动入口互相对齐。

## 小结

收到慢启动告警，先确认哪个版本、哪种启动、哪个入口、哪类设备变慢了。把 TTID、TTFD 的分位数和完成率、失败率放在一起看，再对照预算和历史波动判断是否回归。TTID 没变，TTFD 却变长了，就从首帧往后查：数据什么时候回来，主内容什么时候画好，应用又是什么时候调用 `reportFullyDrawn()` 的？

Android 15 起，`ApplicationStartInfo` 可以帮助核对系统起点、启动分类和触发原因。找出可疑阶段后，再把系统请求、进程创建、Provider/Application、Activity 和首帧放到同一条 Trace 里，对照业务切片和线程状态，分清代码在执行，还是在等别的工作完成。

## 参考资料

- [profileable 元素](https://developer.android.com/guide/topics/manifest/profileable-element)、[SystemClock](https://developer.android.com/reference/android/os/SystemClock)、[System](https://developer.android.com/reference/java/lang/System)。
- [Benchmark 1.4.1 源码包](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar)、[Activity 1.11.0 源码包](https://dl.google.com/dl/android/maven2/androidx/activity/activity/1.11.0/activity-1.11.0-sources.jar)、[Perfetto v57.2 startup 模块](https://raw.githubusercontent.com/google/perfetto/v57.2/src/trace_processor/perfetto_sql/stdlib/android/startup/startups.sql)。
- [Android 17 AMS 启动时间戳入口](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java)、[Android vitals 启动风险线](https://developer.android.com/google/play/vitals/launch-time)。
- [`Application.onCreate()` 与 Direct Boot](https://developer.android.com/reference/android/app/Application#onCreate())、[Provider 的进程配置](https://developer.android.com/guide/topics/manifest/provider-element)、[App Startup 初始化](https://developer.android.com/topic/libraries/app-startup)。
- [Multidex](https://developer.android.com/build/multidex)、[Baseline Profile 和 Startup Profile](https://developer.android.com/topic/performance/baselineprofiles/overview)、[DEX 布局优化要求](https://developer.android.com/topic/performance/baselineprofiles/dex-layout-optimizations)。
- [`CompilationMode.Partial`](https://developer.android.com/reference/androidx/benchmark/macro/CompilationMode.Partial)、[Macrobenchmark 指标](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)、[Activity Compose 1.11.0 源码包](https://dl.google.com/dl/android/maven2/androidx/activity/activity-compose/1.11.0/activity-compose-1.11.0-sources.jar)。
- [`StartupTimingMetric` API](https://developer.android.com/reference/androidx/benchmark/macro/StartupTimingMetric)
- [`ViewTreeObserver.registerFrameCommitCallback`](https://developer.android.com/reference/android/view/ViewTreeObserver)
- [Perfetto ATrace 数据源](https://perfetto.dev/docs/data-sources/atrace)
- [PerfettoSQL 标准库](https://perfetto.dev/docs/analysis/stdlib-docs)
- [AOSP Android 17 `ActivityThread`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP Android 17 `ViewRootImpl`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/ViewRootImpl.java)

- [Android 17 `ApplicationStartInfo.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationStartInfo.java)：启动原因、类型、组件、状态和系统/开发者时间戳。
- [Android 17 `ActivityManager.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java)：历史启动记录、首帧完成监听与 `addStartInfoTimestamp()`。
- [Android 17 `Activity.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/Activity.java)：`reportFullyDrawn()` 的一次性上报与首帧时点。
- [Android 17 `AppStartInfoTracker.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java)：启动记录补全、完成回调和时间戳接受条件。
- [App startup time](https://developer.android.com/topic/performance/vitals/launch-time)：启动状态、TTID、TTFD 与 fully drawn。
- [App startup analysis and optimization](https://developer.android.com/topic/performance/appstartup/analysis-optimization)：Macrobenchmark、Perfetto 与启动区间分析。
- [`ApplicationStartInfo` API reference](https://developer.android.com/reference/android/app/ApplicationStartInfo)：字段可用性、时间戳和跨版本限制。
- [`ActivityManager` API reference](https://developer.android.com/reference/android/app/ActivityManager)：启动记录查询、completion listener 与自定义时间戳。
- [`Activity.reportFullyDrawn()` API reference](https://developer.android.com/reference/android/app/Activity#reportFullyDrawn())：调用语义及过早、过晚上报的影响。
- [`FullyDrawnReporter` API reference](https://developer.android.com/reference/androidx/activity/FullyDrawnReporter)：多条件 fully drawn 协调。
- [Macrobenchmark overview](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)：启动基准测试和 `StartupTimingMetric`。
- [`ProfilingManager` API reference](https://developer.android.com/reference/android/os/ProfilingManager)：采集类型、回调、限流和结果交付规则。
- [PerfettoSQL `android.startup.startups`](https://perfetto.dev/docs/analysis/stdlib-docs#android-startup-startups)：`android_startups` 表的字段和启动分析函数。
- [Perfetto 配置](https://perfetto.dev/docs/concepts/config)、[调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)、[Trace 同步和异步区间](https://developer.android.com/reference/android/os/Trace)。
- [NIST：绝对中位差的定义](https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm)、[NHANES：入样概率与样本权重](https://wwwn.cdc.gov/nchs/nhanes/tutorials/weighting.aspx)。
