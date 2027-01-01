---
title: 内存泄漏检测与治理
chapter: '23.2'
status: finalized
applicable_versions: Android 8.0 (API 26) - Android 17 (API 37); ProfilingManager requests API 35, triggers API 36, OOM/anomaly API 37; Android 17 QPR exit-reason differences noted separately
tags:
  - memory-leak
  - optimization
  - governance
related_chapters:
- '4.1'
- '10.1'
- '23.3'
- '23.7'
last_verified: '2027-01-01'
last_source_verified_at: '2027-01-01T14:27:30+08:00'
last_verified_against: Android 17 / API 37 / AOSP android-17.0.0_r1；Profiling 模块、MemoryLimiter、ApplicationExitInfo、ART HPROF 与 Perfetto 源码；Android 17 行为变更与 API 文档；AndroidX 生命周期、传感器与 JNI 文档；LeakCanary v2.14 源码；KOOM v2.2.3 发布说明与 tag README
last_review_finalize_at: '2027-01-01T14:30:54+08:00'
last_idle_audit_at: '2026-11-08T22:40:43+08:00'
last_rework_at: '2027-01-01T13:37:26+08:00'
verification_scope_note: 源码基线为 Android 17.0，17 QPR 的退出原因差异依据官方文档。部分 Kotlin 片段做了静态编译检查，未在目标设备实测；货拉拉案例数字来自原始复盘，未重新测量。
confidence: high
last_draft_polish_at: '2026-08-15T06:44:28+08:00'
sources:
- type: aosp
  path: https://android.googlesource.com/platform/manifest/+/refs/tags/android-17.0.0_r1/
- type: aosp
  path: https://android.googlesource.com/platform/external/kotlinx.coroutines/+/refs/tags/android-17.0.0_r1/kotlinx-coroutines-core/common/src/flow/Builders.kt#253
- type: aosp
  path: https://android.googlesource.com/platform/external/kotlinx.coroutines/+/refs/tags/android-17.0.0_r1/kotlinx-coroutines-core/common/src/channels/Produce.kt#22
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingServiceHelper.java#150
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java#772
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java#810
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java#999
- type: official
  path: https://developer.android.com/about/versions/17/features
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/retrieve-and-analyze
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/upload-worker
- type: official
  path: https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview
- type: official
  path: https://developer.android.com/reference/android/hardware/SensorManager
- type: official
  path: https://developer.android.com/guide/fragments/lifecycle
- type: official
  path: https://developer.android.com/develop/ui/compose/side-effects
- type: official
  path: https://developer.android.com/reference/androidx/lifecycle/RepeatOnLifecycleKt
- type: official
  path: https://developer.android.com/training/articles/perf-jni
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/studio/profile/capture-heap-dump
- type: reference
  path: https://square.github.io/leakcanary/fundamentals-how-leakcanary-works/
- type: reference
  path: https://square.github.io/leakcanary/fundamentals-fixing-a-memory-leak/
- type: reference
  path: https://square.github.io/leakcanary/shark/
- type: reference
  path: https://github.com/square/leakcanary/blob/v2.14/leakcanary-object-watcher/src/main/java/leakcanary/ObjectWatcher.kt#L115-L191
- type: reference
  path: https://github.com/square/leakcanary/blob/v2.14/leakcanary-android-core/src/main/java/leakcanary/internal/HeapDumpTrigger.kt#L134-L159
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM
- type: reference
  path: https://api.github.com/repos/KwaiAppTeam/KOOM/releases/latest
- type: reference
  path: https://github.com/KwaiAppTeam/KOOM/releases/tag/v2.2.3
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: official
  path: https://perfetto.dev/docs/data-sources/java-heap-profiler
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/heapprofd_producer.cc#71
- type: aosp
  path: 'android-17.0.0_r1: art/runtime/hprof/hprof.cc; art/runtime/signal_catcher.cc; art/perfetto_hprof/perfetto_hprof.cc; external/perfetto/src/profiling/memory/java_hprof_producer.{h,cc}'
- type: clipping
  path: 货拉拉司机 Android 端内存治理实践（本地归档 Cubox）
consolidated_from:
- src/part5-app/ch23-memory-practice/08-memory-case-studies.md
- src/part5-app/ch23-memory-practice/23.25-android-17-memory-leak-monitoring-framework.md
- src/part2-performance/ch10-memory-perf/02-memory-leak-growth.md
- src/part2-performance/ch10-memory-perf/02-memory-leak.md
---

# 内存泄漏检测与治理

反复在首页打开、关闭弹窗，内存一直涨。我们在 heap dump 里看到首页 Activity，能说它泄漏了吗？首页还在用。更值得查的是，弹窗已经 `dismiss` 了，谁还在引用它？

遇到 OOM（内存耗尽）也一样，分配失败的位置未必是内存增长的源头。先看增长落在哪儿：ART（Android 运行时）托管堆（managed heap）、原生堆（native heap）、线程栈、代码与文件映射，还是图形缓冲区？

> 源码基线：Android 17 / API 37 / `android-17.0.0_r1`。

排查时我们要依次回答三个问题：

1. 怎样证明对象已经失去业务用途，却仍被强引用链保留？
2. 怎样区分托管堆泄漏、原生分配增长和正常缓存？
3. 怎样让本地复现、生产信号、采集产物与回归验证对得上？

文中保留与 API、工具界面和 Perfetto 数据源一致的英文标识：

| 术语 | 本文含义 |
|---|---|
| GC Root / 强引用路径 | GC Root 是垃圾回收遍历对象图的起点；对象存在从 Root 出发的强引用路径时，GC 不能回收它。 |
| retained object / memory leak | retained object（已保留对象）表示观察窗口结束后对象仍存在；memory leak（内存泄漏）还要求对象已经失去业务用途。 |
| shallow size / retained size | shallow size 是对象自身占用；retained size 是该对象一旦回收后可随之释放的对象集合大小。 |
| dominator | 若到达某组对象的所有路径都必须经过某个对象，该对象支配这些对象；工具用它计算 retained size。 |
| heap dump / HPROF | heap dump 是某一时刻的 Java 对象图快照；HPROF 是 Android 常见的完整堆转储文件格式。 |
| HeapGraph / allocation profile | HeapGraph 是 Perfetto trace 中的 Java 堆图数据；allocation profile 记录一段时间内的分配采样及创建调用栈：native heapprofd 可根据 free 更新存活信息，ART allocation profiling 不追踪对象删除或 GC。两者都不是完整 HPROF 的别名。 |
| RSS / PSS | RSS 是进程驻留页总量；PSS 会按共享者数量分摊共享页。它们是进程内存统计，不是某一个堆的大小。 |
| fork / COW | fork 创建子进程；COW（Copy-on-Write，写时复制）让父子进程先共享物理页，任一方写入时才复制对应页。 |

带着这三个问题往下走，工具各有分工。查 Java 对象被谁持有，可以用 LeakCanary 看引用路径；查 C/C++ 在哪里分配内存，要看原生分配调用栈。`ApplicationExitInfo` 记录进程如何退出。线上除了 KOOM 这类工具，Android 17 还为 `ProfilingManager` 增加了 OOM 和 anomaly 两种与内存排查有关的系统触发器（trigger）。

## 1. 先定义“泄漏”

判断托管堆里的对象是否泄漏，我们要同时确认两件事：业务已经用完这个对象，仍有一条不必要的强引用让 GC 一直留着它。原生分配和需要显式关闭的资源，则要改查谁负责释放、释放动作有没有执行，这里未必有一条现成的 Java 引用链可读。

### 1.1 GC 可达性

我们从一个基本事实开始：ART 的垃圾回收从 GC Root 出发遍历引用图，只要对象仍能通过强引用路径到达，GC 就会一直留着它。分析器报告的 Root 类型本身就是线索，排查时按类型读完整路径：

| Root 类别 | 常见来源 | 排查重点 |
| --- | --- | --- |
| 活跃线程栈与 JNI local reference（JNI 局部引用） | 正在执行的方法、原生调用帧 | 长任务、阻塞调用或未结束协程捕获了什么 |
| 活跃线程与线程局部变量 | `Thread`、`ThreadLocal` | 线程是否应退出，线程局部状态是否清理 |
| System class / boot class（系统类或启动类） | 已加载类及其静态字段 | 静态集合、单例与 SDK 注册表 |
| JNI global reference（JNI 全局引用） | `NewGlobalRef()` | 是否存在配对的 `DeleteGlobalRef()` 与明确持有者 |
| VM internal / monitor（运行时内部结构或监视器） | 虚拟机内部对象、锁相关结构 | 结合 Root 类型、引用边与对象生命周期判断 |

静态字段通常位于“类对象 → static field → 业务对象”的路径上。把每个 static 字段都当成独立 GC Root，会漏掉类对象这一层，也容易把合法的进程级状态误判成泄漏。

单例、进程级缓存、当前显示的 Activity 都有从 GC Root 出发的强引用路径。读到这条路径时，接着问一句：业务上应该在哪个时刻断开它？

### 1.2 retained object 的核查

Activity 执行 `onDestroy()` 后看旧 Activity，Fragment 执行 `onDestroyView()` 后看旧 View，ViewModel 执行 `onCleared()` 后看对应的 ViewModel。观察窗口结束时仍未回收的对象，先记作 retained object。要把问题定位到应用代码，还得逐一核对：

- GC 可能尚未发生；
- 测试框架、调试器或系统组件可能暂时持有对象；
- 异步任务可能仍在合法完成阶段；
- 设备厂商修改过的系统框架（framework）可能存在已知泄漏。

排除这些解释时，我们把生命周期事件、引用路径、持有者语义和重复复现放在一起看，结论才算可靠。

<!-- gracker-diagram: a254-01-leak-conditions -->
![可达性和业务生命周期必须同时核验](../../assets/diagrams/ch23/a254-01-leak-conditions.png)

图：观察延迟、GC 尚未发生、调试器和合法异步任务都可能解释 retained；单次内存上涨和 OOM 栈只是线索，泄漏结论要等引用路径和重复复现都到位。

### 1.3 OOM 的来源

托管堆上限随设备配置和应用属性变化，没有跨设备通用的固定阈值。原生分配、线程创建、地址空间、图形缓冲区和 `mmap` 文件或匿名映射也可能出现内存不足。排查时，我们先区分下面几类现象：

| 现象 | 优先证据 | 常见方向 |
| --- | --- | --- |
| Java/Kotlin 对象数量持续增长 | heap dump、retained size、GC Root 路径 | 生命周期引用、无界集合、缓存 |
| native heap 持续增长 | Perfetto heapprofd（原生堆分析器）、原生分配调用栈 | C/C++ 分配未释放、第三方库 |
| 线程数持续增长 | `/proc/<pid>/task`、线程 dump（线程快照） | Executor/Thread 未停止、线程泄漏 |
| Graphics 图形内存持续增长 | `dumpsys meminfo`、图形工具、业务资源计数 | Bitmap、Surface、Image、GPU buffer（图形缓冲区） |
| RSS/PSS 上升但 Java heap 稳定 | `dumpsys meminfo`、maps/smaps（进程虚拟内存映射）、Perfetto | `mmap`、共享页、native/graphics |
| 分配速率过高但回落正常 | allocation recording（分配记录）、GC 事件 | 内存抖动，不一定是泄漏 |

`ActivityManager.getMemoryClass()` 可以读取当前设备为普通应用配置的 Java Heap 上限等级（近似值）。我们拿它当 Java 堆的预算参考，范围也就到 Java 堆为止：原生和图形内存要另行统计，按“安全缓存容量”来读会把这两部分漏掉。

## 2. Android 常见泄漏路径

定义清楚了，我们来看最常见的泄漏路径。它们分布在 Context、监听器、异步任务、Fragment、Compose、协程和 JNI 各处，结构却是同一个：引用的存活范围，比被引用对象应有的生命周期长。排查时我们拿这份清单对照引用链逐条排除。

### 2.1 长生命周期对象持有短生命周期 Context

我们从 `Context` 看起：它是 Android 组件访问资源和系统服务的上下文对象，可由 Application、Activity 或 Service 等组件提供；不同来源的 `Context` 生命周期不同。

进程级对象若只需要资源、文件或系统服务，通常保存 `applicationContext`。若功能必须依赖 Activity，例如弹出与页面绑定的窗口，就应让引用跟随页面生命周期释放。

下面的例子展示一个只需要进程级 Context 的仓库对象：

```kotlin
class ImageRepository(context: Context) {
    private val appContext = context.applicationContext

    fun cacheDir(): File = appContext.cacheDir
}
```

这里用 `applicationContext`，是因为仓库与进程同寿命。我们也要留意另一面：主题、窗口、权限交互和 Activity Result 等能力仍可能要求 Activity Context，把所有 Context 都改成 Application Context，就可能弄坏这些能力。

### 2.2 监听器注册与注销不对称

监听器泄漏常见的引用链是 `进程级单例 -> 监听器集合 -> Activity/Fragment/View`。注册和注销要落在同一个生命周期上，泄漏就出在只做了前一半。

以页面可见时才需要的连续型传感器为例。先确认设备有这个传感器，再用 `owner.lifecycle.addObserver(binding)` 把下面的 `SensorBinding` 实例注册到页面的 `LifecycleOwner`。如果只为 Fragment 的 View 服务，`owner` 就用 `viewLifecycleOwner`。

```kotlin
class SensorBinding(
    private val sensorManager: SensorManager,
    private val sensor: Sensor,
    private val listener: SensorEventListener,
) : DefaultLifecycleObserver {

    override fun onStart(owner: LifecycleOwner) {
        sensorManager.registerListener(
            listener,
            sensor,
            SensorManager.SENSOR_DELAY_NORMAL,
        )
    }

    override fun onStop(owner: LifecycleOwner) {
        sensorManager.unregisterListener(listener, sensor)
    }
}
```

`onStart()` 注册，`onStop()` 用同一对 `listener` 和 `sensor` 注销。只传 `listener` 会连它订阅的其他传感器一起注销。如果页面暂停后就不需要数据，把这对操作放在 `onResume()` / `onPause()`。一次性触发传感器要用 `requestTriggerSensor()`，提前取消用 `cancelTriggerSensor()`。

Android 9（API 28）起，后台应用收不到连续型、变化时上报和一次性触发传感器的事件，把监听器挪到普通 Service 或进程单例里，结果一样。确需持续采集时，要核对[前台服务的启动限制](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)：在相应系统上，目标版本达到 API 31 的应用，系统通常只允许在特定情形下从后台启动前台服务；目标版本达到 API 34 时，系统还会在创建服务时检查对应类型的权限。采集结束仍要注销监听器。

<!-- gracker-diagram: a254-02-listener-ownership -->
![注销要切断外部长生命周期持有](../../assets/diagrams/ch23/a254-02-listener-ownership.png)

图：注册与注销绑定同一个所有者生命周期。合法后台采集可以更换所有者，但仍需要明确的注销终点。

### 2.3 延迟消息和异步任务越过页面生命周期

匿名 `Runnable`、回调 lambda 或协程都可能捕获 Fragment、View 或 Activity。要盯住的是任务队列是否比被捕获对象活得更久，“匿名类”这个语法形式本身无关紧要。

下面的 Fragment 在 view 销毁时移除只服务于该 view 的延迟任务：

```kotlin
class ResultFragment : Fragment(R.layout.result) {
    private val mainHandler = Handler(Looper.getMainLooper())
    private val hideLoading = Runnable {
        view?.findViewById<View>(R.id.loading)?.isVisible = false
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        val timeoutMs = resources
            .getInteger(R.integer.loading_timeout_ms)
            .toLong()
        mainHandler.postDelayed(hideLoading, timeoutMs)
    }

    override fun onDestroyView() {
        mainHandler.removeCallbacks(hideLoading)
        super.onDestroyView()
    }
}
```

这里的 `view` 在任务执行时才从 Fragment 取。旧任务如果留在队列里，等 View 重建后再执行，反而可能把新页面的加载提示隐藏。`removeCallbacks()` 只能移除尚未执行的任务，最坏要扫描整个队列，不适合拿来做高频轮询。用协程时，可以通过 `viewLifecycleOwner.lifecycleScope` 和 `repeatOnLifecycle()` 表达取消时机。

### 2.4 Fragment 的两个生命周期

Fragment 有两个生命周期：本体可以留在 back stack（返回栈）中，view 却已被销毁。把 binding、Adapter callback、Animator 或 ComposeView 相关对象存为 Fragment 字段时，应在 `onDestroyView()` 释放 view 级引用。

`mFragmentManager == null`、`mCalled == true` 之类系统框架内部字段可以放一边：它们不在应用契约里，判断 view 是否销毁，以 view lifecycle（View 生命周期）的回调为准。

<!-- gracker-diagram: a254-03-fragment-view-tracks -->
![Fragment 本体可以跨越多代 View](../../assets/diagrams/ch23/a254-03-fragment-view-tracks.png)

图：Fragment 留在返回栈期间，旧 View 的 binding、Adapter 回调和 viewLifecycleOwner 收集任务仍应在相应生命周期结束时释放。

### 2.5 Compose effect 与外部订阅

`DisposableEffect` 适合管理必须显式注册和注销的非 Compose 资源。

下面的 composable（可组合函数）会在 key（依赖键）变化或离开 composition（Compose 组合树）时移除监听器。`NetworkStateSource` 和 `NetworkStateListener` 是示例中的业务接口，假设注册监听时会回调当前状态，否则从 `isConnected()` 到注册完成之间的变化可能漏掉。

```kotlin
@Composable
fun NetworkState(source: NetworkStateSource) {
    var connected by remember(source) { mutableStateOf(source.isConnected()) }

    DisposableEffect(source) {
        val listener = NetworkStateListener { connected = it }
        source.addListener(listener)
        onDispose { source.removeListener(listener) }
    }

    Text(if (connected) "Connected" else "Disconnected")
}
```

我们把分工记清楚：`remember` 只管对象在当前 composition 里的存续，外部系统中的 listener（监听器）要由 `DisposableEffect` 的 `onDispose` 定义释放点。

<!-- gracker-diagram: a254-04-compose-subscription -->
![DisposableEffect 的 key 与注销时机](../../assets/diagrams/ch23/a254-04-compose-subscription.png)

图：Compose 按 `equals()` 判断 `source` 这个键是否变化。键变了，`remember(source)` 重新读取初始状态，`DisposableEffect(source)` 注销旧监听器、注册新监听器。

### 2.6 `observeForever()`、静态集合与无界缓存

`observeForever()` 的 observer（观察者）不受 Lifecycle 自动管理，调用方必须保存同一个 observer 并执行 `removeObserver()`。RxJava subscription（订阅）、Flow 转换后自建的 scope（协程作用域）、广播接收器和 SDK callback（回调）遵循同一原则：谁注册，谁在对应的生命周期注销。

监听器之外，静态集合和缓存是另一类长期持有者，判断它们会不会泄漏，我们问四个问题：

- key 是否会无限增长？
- value 是否间接持有页面对象？
- 淘汰策略依据数量、字节数还是业务代次？
- 账号切换、退出登录和低内存事件是否会清理？

四个答案都落在缓存策略上。`SoftReference` 把回收时机交给运行时，命中率和容量随之失去控制；弱引用同样顶替不了缓存策略。

### 2.7 Kotlin Coroutine 与 Flow 的生命周期

排查协程泄漏时，先看页面任务挂在哪个作用域下。`GlobalScope` 标有 `@DelicateCoroutinesApi`，没有随页面销毁而取消的父任务。把页面任务交给其他进程级作用域也有同样的问题。收集结果只供 Fragment 的 View 使用时，把任务绑定到 `viewLifecycleOwner`。

下面按 [AndroidX Lifecycle 的 Views 用法](https://developer.android.com/topic/libraries/architecture/views/coroutines-views) 展示收集逻辑，依赖 `androidx.lifecycle:lifecycle-runtime-ktx:2.4.0` 或更高版本，省略项目里的 `viewModel` 声明和 `render()` 实现。

```kotlin
class FeedFragment : Fragment(R.layout.feed) {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.items.collect { items ->
                    render(items)
                }
            }
        }
    }
}
```

在 `onViewCreated()` 里为每代 View 启动一次外层协程。View 的生命周期低于 `STARTED` 时，`repeatOnLifecycle()` 取消收集；再次达到 `STARTED` 时重新收集。不要传 `INITIALIZED`，这个状态会触发 `IllegalArgumentException`。View 销毁时，外层的 `lifecycleScope` 也会取消，即使 Fragment 还留在返回栈里。

在 Compose 里，`LaunchedEffect` 和 `DisposableEffect` 跟随组合和键的变化。收集界面状态用 `collectAsStateWithLifecycle()` 时，还要看 `LifecycleOwner` 的状态，默认至少达到 `STARTED` 才收集。

用 `callbackFlow` 封装会多次回调的 API 时，在 `awaitClose` 里注销先前注册的结果监听器。取消收集或关闭通道时，协程会执行这段清理代码。注销和回调可能同时发生，外部 API 的注册和注销方法都要保证线程安全。

### 2.8 JNI 引用与显式关闭资源

前面几类泄漏都出在 Java 层的引用链上，原生侧还有自己的持有方式，先看 JNI 引用。原生代码通过 `NewGlobalRef()` 创建的引用会让 Java 对象跨调用持续可达。每条成功创建的 global reference 都要有明确持有者，并在会话结束、模块卸载或原生对象析构时调用 `DeleteGlobalRef()`。

local reference 则是另一套规则。从 Java 进入的一次 JNI 方法调用中，local reference 通常在返回时自动释放，有效范围就是这一次调用。自行 `AttachCurrentThread()` 的原生线程没有同样的逐次方法返回清理点，local reference 需用 `DeleteLocalRef()` 或 `PushLocalFrame()` / `PopLocalFrame()` 控制，并在退出前 `DetachCurrentThread()`。跨线程或跨调用持有对象时，应按业务所有权选择 global 或 weak global reference。

Java wrapper（包装对象）本身可能很小，背后连着的却是原生分配、图形缓冲区或内核对象。用完自己负责的资源时，`Cursor`、`ParcelFileDescriptor`、`Image` 调用 `close()`，支持 `Closeable` / `AutoCloseable` 的对象可配合 `use` 或 try-with-resources。`Image` 关闭后不要再读写之前从 `Plane` 取得的缓冲区。`MediaCodec` 和 `Surface` 分别调用 [`MediaCodec.release()`](https://developer.android.com/reference/android/media/MediaCodec#release()) 和 [`Surface.release()`](https://developer.android.com/reference/android/view/Surface#release())。不要等 finalizer 或 Cleaner 来归还资源。

<!-- gracker-diagram: a254-05-jni-resource-ownership -->
![JNI 引用和底层资源有各自的释放协议](../../assets/diagrams/ch23/a254-05-jni-resource-ownership.png)

图：从 Java 进入 JNI 的局部引用通常随返回释放；自行 AttachCurrentThread 的线程需 DeleteLocalRef/局部引用帧，并在结束时 detach。MediaCodec、Surface 使用 release。

### 2.9 案例：常驻 Activity 如何保留已关闭弹窗

开头提到的弹窗就出在货拉拉司机端。团队抽查了几例首页 OOM 前的离线日志，发现这些用户都看过大量新单推送弹窗。

[原始复盘](https://mp.weixin.qq.com/s?__biz=MzI0MjIxNjE0OQ==&mid=2247490141&idx=1&sn=645139e24e5424bc0acdb6209d329360)中，测试人员每两秒触发一次弹窗，约八分钟、约 240 次展示后，观察到内存上涨约 50 MB；线上 OOM 样本中的弹窗展示次数超过 2000 次。这些数字描述的是当时版本和当时的测试条件，要坐实泄漏，还得往下看引用链。

对比测试前后的 heap dump，团队发现 `SolverVariable[]`、`SolverVariable`、`ArrayRow` 等布局对象明显增多。从 `SolverVariable[]` 沿 References 面板往回查，经过弹窗的 `mView`，一路找到 `LifecycleRegistry.mObserverMap` 和常驻的 `MainActivity`。按强引用方向读，顺序正好反过来：`MainActivity → LifecycleRegistry → mObserverMap → Dialog（观察者）→ mView → 布局对象`。

> 原图中更靠近 Root 的路径另含系统单例，本文链路为简化表示。

对照代码就能看到该改哪儿：Dialog 初始化时把自己注册成 Activity 的生命周期观察者，`dismiss` 时却没有移除。首页还要继续使用，应该在弹窗关闭时从首页的观察者表里移除这个 Dialog。

修复后应使用同一事件序列复测，确认观察者、旧 Dialog/View 和布局对象不再随展示次数累积。

<!-- gracker-diagram: a254-06-dialog-observer-case -->
![常驻 Activity 的观察者表如何留住弹窗](../../assets/diagrams/ch23/a254-06-dialog-observer-case.png)

图：Dialog 初始化 addObserver(this)，dismiss 时未 removeObserver(this)，使旧弹窗随展示次数累积。原复盘的数字只对应当时的测试条件和设备。

缺陷的根源在这里看得很清楚：注册方、注销方和资源生命周期终点没有对上。同一套排查方法也适用于监听器、回调、Flow collector（收集器）和外部 SDK observer。

## 3. 从“内存上涨”到引用路径

看到内存上涨时，这一节我们把现象变成一条能指向修复点的引用路径：先固定复现条件，再按内存分区选工具，最后读对象图或分配调用栈。

### 3.1 固定复现场景

只启动一次首页拿到的快照，和连续进出页面多次拿到的快照，操作历史不同，放在一起比说明不了问题。要复现同一个问题，我们先固定条件：

- 相同设备、系统 build（构建版本）、CPU ABI（应用二进制接口）与应用版本；
- 相同账号和数据规模；
- 相同操作序列与等待点；
- 相同前后台状态；
- 采集前是否执行 GC、是否连接调试器。

轮次取决于页面正常应有的对象数、噪声和增长速度。对比修复前后的两个应用版本时，记录各自的构建标识，其余条件和采样时机保持一致。

### 3.2 按内存分区选工具

分区定位的第一步是 `dumpsys meminfo <package>`：它适合做低成本分区观察。分析时比较 Java Heap、Native Heap、Graphics、Code、Stack 等分区在相同操作序列下的变化，单次总 PSS 只算一个采样点。

下面的命令用于记录进程内存概况和线程数量：

```bash
adb shell dumpsys meminfo com.example.app
adb shell pidof com.example.app
adb shell ls /proc/<pid>/task | wc -l
```

把 `<pid>` 替换为目标进程的一个 PID。多进程应用要对准发生增长的进程，可以直接用 `adb shell dumpsys meminfo <pid>`。如果 shell 没有权限读取 `/proc/<pid>/task`，管道末尾那个 `0` 就说明不了线程数，得换一条有权限的途径再数。比较时还要对齐业务并发阶段，PSS 则会受共享页和系统环境影响。

### 3.3 用 heap dump 看对象图

用 Android Studio 的 **Analyze Memory Usage (Heap Dump)** 采集可调试应用的堆快照。选中实例后，`Depth` 是它距最近 GC Root 的跳数，`Shallow Size` 是自身大小，`Retained Size` 按支配关系计算。接下来我们这样查：

1. 找到按业务应已销毁的对象实例；
2. 在 `References` 中逆着引用方向回溯到 GC Root；
3. 再从 Root 往下读，找到第一条本应断开的强引用；
4. 判断这条引用属于应用代码、第三方库还是系统框架；
5. 修改所有权或注销时机后重复同一场景。

retained size 很大，只说明这个节点支配的对象集合大；我们找修复点时，往往要沿引用路径走向更靠近 Root 的字段或容器，当前节点本身未必就是要改的地方。

还要记得 heap dump 会暂停或扰动被测进程，也会暂时增加内存占用；性能结论要用正常运行数据，dump 期间的数据只反映 dump 状态本身。

命令行排查 debuggable 进程时，也可以让 ActivityManager 生成完整 HPROF：

```bash
adb shell am dumpheap com.example.app /data/local/tmp/example.hprof
adb pull /data/local/tmp/example.hprof
```

heap dump 文件还可能包含账号、页面文本与业务对象，采集、保存、上传和删除都要遵守调试数据的访问控制；生产设备的常规定时监控用轻量信号就好，全量 HPROF 留给按需触发。

### 3.4 原生增长与分配调用栈

Java Heap 稳定而 Native Heap 上升时，用 Perfetto `heapprofd` 采样原生分配调用栈。对照同一操作前后的 `Unreleased malloc size`，看哪些调用栈分配的内存在操作结束后仍未释放。累计分配量很大、未释放量却能回落，优先查分配频率；分配器也可能保留已经释放的页，所以进程 RSS 不一定同步回落。

`heapprofd` 要求 Android 10（API 29）及以上；在量产 `user` 构建中，目标应用还需设置 `debuggable` 或 `profileable` 标志。Perfetto 的 ART allocation profiling 则要求 Android 12（API 31）及以上。

采样频率、目标进程、持续时间和符号化条件都会影响开销与可读性。生产环境启用前先在目标机型做开销验证，并保留 build ID（构建标识）、native symbols（原生符号文件）和混淆映射。

## 4. LeakCanary：开发期 retained-object 检测

以 LeakCanary 2.14 的自动检测为例：

1. `ObjectWatcher` 用弱引用观察已越过生命周期的对象；
2. 延迟检查时，`ObjectWatcher` 清理已入队的弱引用，把仍在观察表里的对象标记为 retained；
3. `HeapDumpTrigger` 检查到有 retained 对象时，会请求 GC，再数一次。复查后仍满足当前采集条件，才生成 HPROF；
4. Shark 分析对象图并计算 leak trace（泄漏引用路径）；
5. 相同可疑引用路径按 signature（路径特征签名）归组。

我们读一条 LeakCanary 报告时，先确认 `╰→` 指向的对象是否已经越过业务生命周期，再从 GC Root 沿 `↓` 阅读强引用路径；`~~~` 标出的是分析器认为可疑的引用边，修复点仍要回到注册、缓存、任务或 JNI 代码中的实际持有者。

retained size 要和 dominator 关系一起看：它估算的是某对象不可达后可随之释放的内存，泄漏定性要交给整条引用路径和业务语义。

leak signature（泄漏签名）按可疑路径归组，适合统计同类缺陷；Shark 展示的只是便于诊断的一条路径，对象仍可能存在其他到 Root 的路径，修复后必须重新抓取验证。

<!-- gracker-diagram: a254-07-leakcanary-pipeline -->
![LeakCanary 从观察到泄漏签名的流程](../../assets/diagrams/ch23/a254-07-leakcanary-pipeline.png)

图：这里的 retained 指请求 GC 后复查仍在的候选对象。读 leak trace 时先确认对象的业务生命周期，再从 Root 沿引用路径查可疑字段。

`Library Leak` 表示路径匹配已知库或 Framework 模式，这类泄漏我们照样要处理：核对依赖版本和上游修复，评估发生频率与 retained bytes；应用侧消除不掉的，记录受影响版本、规避方案和验收条件。

Activity、Fragment、Fragment 的 View 和 ViewModel 可以自动观察。对业务自定义对象，在确认业务已用完它时调用 `AppWatcher.objectWatcher.expectWeaklyReachable(obj, description)`，用 `description` 写清为什么现在应该回收。旧示例里的 `watch()` 在 [2.14 的 `ObjectWatcher`](https://github.com/square/leakcanary/blob/v2.14/leakcanary-object-watcher/src/main/java/leakcanary/ObjectWatcher.kt#L115-L142) 中已标为弃用。

依赖通常只加进 debug variant（调试构建变体），避免把本地分析界面和自动 heap dump 带进生产包：

```kotlin
dependencies {
    debugImplementation(libs.leakcanary.android)
}
```

这里用 version catalog（Gradle 版本目录）隐去了具体版本，项目应锁定经过验证的依赖版本；LeakCanary 的默认策略会随版本变化，阈值和延迟以当前依赖的配置与文档为准。

LeakCanary 给出的 leak trace 是定位入口，我们修复前还要确认：

- 被标记对象在业务上是否已经无用；
- 可疑引用是否由测试环境或调试器引入；
- library leak（库或系统已知泄漏）是否有可升级版本或可行规避；
- 同一 signature 是否能稳定复现。

## 5. KOOM 与生产环境方案

LeakCanary 服务的是开发期，线上要换一套工具。KOOM 用三个模块分别采集不同类型的产物：Java Heap 模块利用 fork 和 COW 在子进程中转储堆，Native Heap 模块拦截 `malloc`、`free` 等调用并记录分配信息，Thread 模块则跟踪线程生命周期函数。

截至 2027-01-01，KOOM 仓库未归档，最新正式版为 2026-11-03 发布的 [v2.2.3](https://github.com/KwaiAppTeam/KOOM/releases/tag/v2.2.3)。发布说明列出 Android 15、16、17 的 ForkDump 支持，以及原生库的 16 KB 页大小支持。接入时应固定版本或提交，多个模块不要混用 `c++_shared` 和 `c++_static`。兼容性仍要在目标系统、ABI、页大小和厂商设备上实测。

把 KOOM 和 LeakCanary 按“精度高低”排个名，回答不了线上能否接入的问题。我们还要逐项核对：

- 目标 Android 版本、ABI 与厂商设备兼容性；
- native hook、fork/dump 策略对稳定性和时延的影响；
- 产物体积、上传成本与隐私要求；
- 符号、混淆映射和服务端分析能力；
- 项目维护状态以及本地验证结果。

自建方案可以用弱引用筛选疑似保留的对象，但不要把周期性调用 `System.gc()` 当作低成本采样。它不保证回收目标对象，还可能干扰性能。查托管堆要回到对象图，查原生分配要对照分配栈和释放情况。

## 6. Android 17：用 `ProfilingManager` 做线上采集

线上进程因 OOM 退出，下一次启动才收到堆图。我们先弄清这张图是什么时候拍的：系统在收到崩溃报告时就尝试采集，可能等到应用重启才交付。所以文件到达的时间，要和拍快照的时间分开看。

### 6.1 ProfilingManager 的能力与版本

先看 `ProfilingManager` 能做什么、各版本又加了什么。Android 15（API 35）加入 `ProfilingManager`，应用可以主动请求 system trace（系统轨迹）、Java heap dump、heap profile（堆分配采样）和 stack sampling（调用栈采样）。Android 16（API 36）起可以用 `addProfilingTriggers()` 注册系统事件触发器。

Android 17 / API 37 新增了与内存诊断直接相关的 trigger：

- `ProfilingTrigger.TRIGGER_TYPE_OOM`：系统收到 `OutOfMemoryError` 崩溃报告时，尝试采集 Java 堆图。应用自己捕获并处理了异常，就不会走这条崩溃上报路径。自定义 `Thread.UncaughtExceptionHandler` 要把异常继续交给原来的系统默认处理器，触发器才会生效。
- `ProfilingTrigger.TRIGGER_TYPE_ANOMALY`：产物取决于异常类型。进程触及 MemoryLimiter 限额时，系统可在终止进程前尝试采集 Java 堆图；Binder 调用过于频繁时，拿到的可能是调用栈采样。同一 UID 下多个包都注册这个触发器时，部分异常可能没有产物。

注册成功之后，每次事件也未必都有文件。以 `android-17.0.0_r1` 的 `ProfilingService.performTriggerRegistrationCheckAndRateLimiting()` 为例，单独注册的 OOM 触发器会检查应用设置的冷却时间和系统配额。单独注册的 anomaly 触发器提前走了另一个分支：内存超限由专用限频器判断，别指望 `setRateLimitingPeriodHours()` 也能限制这类样本。

### 6.2 区分完整 HPROF 与 Perfetto HeapGraph

收到 Java heap dump 时，我们先看采集入口，再选解析器。`SignalCatcher::HandleSigUsr1()` 收到 SIGUSR1（`kill -10 <pid>`）会强制 GC 并保存运行时 profile，日志明确写着 `no HPROF`。要拿堆快照，常用的是下面两条路径：

- **完整 HPROF 文件**：应用显式调用 `Debug.dumpHprofData(path)`，或由具备权限的 `am dumpheap` / Android Studio 进入 ART `Hprof::Dump()`；适合交给成熟解析器做离线 dominator 和引用链分析。
- **Perfetto ART HeapGraph**：配置 `android.java_hprof` 数据源，由 Perfetto producer（数据生产组件）使用 `__SIGRTMIN + 6` 通知目标进程，ART 插件 fork 后把 `HeapGraph` packet（轨迹数据包）写入 trace；适合和时间线关联，但产物不是先落盘的完整 `.hprof`。

Perfetto 的 ART 堆图从 Android 11（API 30）起可用。在 `user` 构建上通过 Perfetto UI 或命令行直接采集时，目标应用需要声明 `profileable` 或 `debuggable`。线上的路径也一样：通过 `ProfilingManager` 请求 Java heap dump 时，`Configs.generateJavaHeapDumpConfig()` 选择的也是 `android.java_hprof`。

用 Perfetto UI 的 **Heapdump Explorer** 打开 `.perfetto-java-heap-dump`，可以查类、实例大小、GC Root、引用和支配关系，但看不到字符串正文或原始数组内容。内存超限的结果还可能和异常元数据一起打成 ZIP，接收端应按回调给出的实际文件处理，把它改名成 `.hprof` 再交给 Shark 是行不通的。

Native heapprofd 用的是 `android.heapprofd` 数据源，向已运行的目标进程发送的信号是 `__SIGRTMIN + 4`。Java HeapGraph 能采集，原生分配采样的权限和运行条件还要另外确认。

完整 HPROF 的写出分两遍：先遍历堆计算输出长度，第二遍才写出。segment（输出分段）的切分由 `CheckHeapSegmentConstraints()` 检查决定：当前对象数达到 128 或当前输出长度达到 4096 字节时开启新段。这个阈值只在对象记录之间检查，大数组这类单条记录照样整条写出，所以 4 KiB 只是开新段的触发点，并不是每段的上限。

估算峰值内存时要看输出去向。`DumpToFile()` 通过 `FileEndianOutput` 分批写文件；`DumpToDdmsDirect()` 虽然名字里有 Direct，却先把各段追加到同一个 `vector`，再一次性交给 `DdmPublishChunk()`。这两条 HPROF 路径都要暂停线程、遍历堆。Perfetto HeapGraph 则要考虑 fork、页表、COW、trace buffer（轨迹缓冲区）和子进程序列化的成本。

两类产物的采集限定在调试、灰度或系统受控触发下；常规高频监控交给轻量信号。

<!-- gracker-diagram: a254-08-capture-artifacts -->
![完整 HPROF、HeapGraph 和分配画像的三条管线](../../assets/diagrams/ch23/a254-08-capture-artifacts.png)

图：HPROF 是独立堆转储格式，HeapGraph 是 Perfetto trace 数据；分配画像回答创建来源，与堆引用保留关系不同。三条路径的权限、开销和产物都要单独验收。

### 6.3 注册 trigger 和结果监听

全局监听器还可能收到同一 UID 的其他采集结果。下面的 Kotlin 示例先检查错误码，再按 `triggerType` 分流，把类型、`tag` 和文件一起交给业务回调。示例使用 `compileSdk = 37`。调用方要在 `Build.VERSION.SDK_INT >= 37` 时才创建和使用这个类，`@RequiresApi` 本身不做运行时检查。

```kotlin
@RequiresApi(37)
class MemoryProfileRegistrar(
    context: Context,
    private val executor: Executor,
    private val onProfileReady: (Int, String?, File) -> Unit,
) {
    private val manager =
        context.applicationContext.getSystemService(ProfilingManager::class.java)

    private val callback = Consumer<ProfilingResult> { result ->
        if (result.errorCode != ProfilingResult.ERROR_NONE) {
            Log.w(TAG, "Profiling failed: ${result.errorCode}")
            return@Consumer
        }
        val type = result.triggerType
        if (type != ProfilingTrigger.TRIGGER_TYPE_OOM &&
            type != ProfilingTrigger.TRIGGER_TYPE_ANOMALY
        ) {
            return@Consumer
        }
        val path = result.resultFilePath ?: return@Consumer
        onProfileReady(type, result.tag, File(path))
    }

    fun listen() {
        manager?.registerForAllProfilingResults(executor, callback)
    }

    fun enableTriggers() {
        manager?.addProfilingTriggers(
            listOf(
                ProfilingTrigger.Builder(
                    ProfilingTrigger.TRIGGER_TYPE_OOM,
                ).build(),
                ProfilingTrigger.Builder(
                    ProfilingTrigger.TRIGGER_TYPE_ANOMALY,
                ).build(),
            ),
        )
    }

    fun disableTriggers() {
        manager?.removeProfilingTriggersByType(
            intArrayOf(
                ProfilingTrigger.TRIGGER_TYPE_OOM,
                ProfilingTrigger.TRIGGER_TYPE_ANOMALY,
            ),
        )
    }

    fun stopListening() {
        manager?.unregisterForAllProfilingResults(callback)
    }

    private companion object {
        const val TAG = "MemoryProfiling"
    }
}
```

这里有两个独立的生命周期：

- **结果监听器跟着进程走。** 为回调提供后台 `Executor`，在负责接收结果的进程启动完成后调用一次 `listen()`。进程重建后要重新监听。原进程退出时，已采集但未交付的结果可以排队等下次注册，最多保留 7 天。`stopListening()` 只移除这个回调。
- **触发配置跨应用和设备重启保留。** 设备进入采样范围时调用 `enableTriggers()`，同类型新配置会覆盖旧配置。退出采样范围或关闭开关时调用 `disableTriggers()`。只停监听或下次启动时跳过注册，都不会删除旧配置。

处理 `onProfileReady` 回调时，我们先把 anomaly 按类型分开，内存问题只是其中一类。这个源码版本的 `ProfilingService` 给内存超限事件打上 `memory_limit` 标签；这个字符串是实现细节，算不上跨版本契约。对不上已知类型的样本单独归类。

待交付队列的 7 天期限不适用于已经交到应用目录的文件。上传任务要检查文件是否还在、用户是否同意、网络和电量是否合适。大文件交给独立任务上传，服务端去重，确认上传成功后及时删除本地文件，这一步要由应用自己完成。

<!-- gracker-diagram: a254-09-trigger-delivery -->
![系统 trigger 的采集与延后结果交付](../../assets/diagrams/ch23/a254-09-trigger-delivery.png)

图：自定义 OOM uncaught handler 需继续调用默认处理器。结果回调只做有界处理，上传等重工作交给独立调度并遵守用户与产品的数据规则。

## 7. `ApplicationExitInfo` 能证明什么

采集之外，我们手里还有退出记录这条线索：`ApplicationExitInfo` 从 API 30 起记录历史进程退出信息。它回答的是“进程为何退出、退出前系统最近采样到多少 PSS/RSS”；“哪条引用造成泄漏”要靠前文的 heap dump 与引用路径分析来回答。

先分清两种退出：系统整体内存紧张时，低内存回收机制可能终止进程；启用 MemoryLimiter 的设备还可能因为单个进程超限而终止它。后者可以用 `adb shell am memory-limiter status` 查看设备的限制与监控状态。识别退出记录时，注意 [Android 17 行为变更文档](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits) 中的小版本差异：

- Android 17.0（API 37.0）和 Android 17 QPR1（37.1）：确认 `reason` 是 `REASON_OTHER`，并且 `description` 包含 `MemoryLimiter:AnonSwap`。只看 `REASON_OTHER` 会把其他原因也算进去。
- Android 17 QPR2（37.2）起：直接匹配 `REASON_MEMORY_LIMITER`，不再要求描述里出现这段字符串。这个常量不在 `android-17.0.0_r1` 的公开 API 里。

`getDescription()` 可能为空，格式也没有跨设备、跨版本的稳定性保证。只在核对过的系统构建上使用上面的文本规则，保留 `reason`、`status` 和原始 `description` 供复查。

下面读取本包最近的退出记录。`pid` 和 `maxNum` 都传 `0`，表示不按 PID 过滤，也不另设条数上限。系统只保留环形缓冲区里的近期记录；通过 `BIND_EXTERNAL_SERVICE` 绑定的外部服务进程也可能在其中，分析前先核对进程名和退出时间。

```kotlin
data class ExitSnapshot(
    val reason: Int,
    val status: Int,
    val timestampMs: Long,
    val pssKb: Long,
    val rssKb: Long,
    val processName: String,
    val description: String?,
)

fun readRecentExits(context: Context): List<ExitSnapshot> {
    if (Build.VERSION.SDK_INT < 30) return emptyList()

    val activityManager =
        context.getSystemService(ActivityManager::class.java) ?: return emptyList()

    return activityManager
        .getHistoricalProcessExitReasons(context.packageName, 0, 0)
        .map { info ->
            ExitSnapshot(
                reason = info.reason,
                status = info.status,
                timestampMs = info.timestamp,
                pssKb = info.pss,
                rssKb = info.rss,
                processName = info.processName,
                description = info.description,
            )
        }
}
```

`getPss()` 和 `getRss()` 返回系统最近一次采样值，单位是 KB。系统还没来得及采样，读到的就是 `0`。这两个值和退出瞬间的内存占用要分开看。

`REASON_LOW_MEMORY` 说明进程被系统的低内存回收机制终止。排查时还要看设备压力、进程重要性和内存分区。用 `ActivityManager.isLowMemoryKillReportSupported()` 查询设备能否报告这个原因。不支持时，低内存回收会记为 `REASON_SIGNALED`，`status` 为 `OsConstants.SIGKILL`。反过来，单凭 `SIGKILL` 也判断不了是不是低内存回收。

`getTraceInputStream()` 读的是轨迹，和堆图是两回事。它通常给出 ANR（应用无响应）轨迹；进程从 ANR 恢复、后来因别的原因退出，记录里仍可能带着先前的轨迹。API 31 起，`REASON_CRASH_NATIVE` 还可能返回 protobuf 格式的原生崩溃转储（tombstone）。轨迹可能已被覆盖，调用方要处理空结果和 `IOException`。要查内存超限时的对象图，走第 6 节的 `TRIGGER_TYPE_ANOMALY` 和全局结果回调。

<!-- gracker-diagram: a254-10-exitinfo-boundaries -->
![退出原因、内存采样与泄漏结论的区分](../../assets/diagrams/ch23/a254-10-exitinfo-boundaries.png)

图：退出记录说明进程如何结束，最近一次 PSS/RSS 采样说明当时的内存规模。要定位谁还在持有对象，得另查堆图里的强引用路径。

## 8. 生产治理：信号、采集与验证分层

泄漏问题进入生产环境后，我们要回答三件事：日常盯哪些信号，什么时候该触发高成本采集，修复后怎样确认。本节只讲泄漏问题这一条线；跨 Java、Native、Graphics、退出原因和采集产物的统一监控架构由 [内存监控与线上治理](07-memory-monitoring.md) 展开。

### 8.1 低成本信号

生产环境可以长期保留：

- Java/native/graphics 等内存分区的轻量采样；
- 进程 RSS 与线程数；PSS 要分摊共享页，计算成本更高，可降低采样频率；
- OOM、LMK（系统低内存回收进程）、native allocation failure（原生分配失败）和历史退出原因；
- 当前页面或关键用户流程、设备档位、系统版本、应用 build；
- 采集器自身耗时、内存和失败率。

我们很难用单个绝对阈值覆盖所有设备：阈值应来自设备分层基线、业务场景和历史分布，再与持续增长、退出原因或异常率组合判断。

### 8.2 高成本采集按需触发

heap dump、native allocation profile（原生分配分析产物）和长时间 trace 都带资源开销与敏感数据风险，采集策略要设限制：

- 设备与用户抽样；
- 单设备和单版本配额；
- 电量、温度、磁盘和网络条件；
- 文件生命周期与加密；
- 符号化、反混淆和访问权限；
- 失败重试和重复事件合并。

系统允许采集，只是技术前提；上传这一步我们还要满足隐私声明、用户选择和所在地区的数据要求。

### 8.3 用回归实验确认修复

引用路径修正后，我们重复原场景并验证：

1. 目标对象数量回到预期；
2. 同一 leak signature 不再出现；
3. 相同轮次下 retained size 或分区增长斜率下降；
4. 页面行为、异步任务和缓存命中没有被错误破坏；
5. 按版本和设备分层，对比 OOM/LMK 等线上指标是否改善。指标没有变化时，单独核对这条泄漏路径对线上样本的影响。

修复后一次 heap dump 里看不到目标对象，只说明这一次快照恰好没抓到它；要压住偶然 GC、采样时机与数据规模带来的误判，靠的是稳定的复现协议和版本对照。

## 9. 容易制造新问题的“修复”

这些做法看起来都在“修复”，我们逐条看它们各自制造的新问题。

- **把所有引用换成 WeakReference**：弱引用会让对象在仍被业务需要时消失，也掩盖所有权设计问题。
- **用 SoftReference 做核心缓存**：回收时机不可预测，保证不了容量、命中或业务可用性。
- **频繁调用 `System.gc()`**：GC 请求不构成释放保证，还可能增加暂停和 CPU 开销。
- **只清空页面字段，不注销外部 listener**：外部持有者（owner）仍可通过 listener 捕获页面。
- **把 `observeForever()` 当 lifecycle observer（生命周期观察者）**：它必须显式 `removeObserver()`。
- **盲目使用对象池**：对象池会延长对象寿命、引入同步和重置成本；只应在基准证明确有收益时使用。
- **只上传 OOM stack trace（调用栈）**：内存耗尽后异常可能出现在任意后续分配点，stack trace 常常不是增长源。

## 10. 排查清单

把前面的内容收成一份清单，排查时按顺序过一遍。

### 现象确认

- 内存增长位于 Java 堆、原生堆、图形内存、线程还是 `mmap`？
- 增长是持续保留，还是高分配率后能够回落？
- 只发生在特定设备、ABI、系统版本或业务数据规模吗？

### 对象与引用路径

- 对象的业务生命周期结束事件是什么？
- heap dump 中是否存在稳定的 GC Root 路径？
- 路径上第一个不合理持有者或容器是谁？
- 问题来自应用、SDK、厂商系统框架还是测试环境？

### 修复验证

- 注销、取消和字段清理是否位于正确生命周期？
- 是否误伤合法后台任务、缓存或配置变更恢复？
- 修复前后是否使用同一复现协议？
- 线上指标是否按版本、设备和场景分层验证？

## 11. 全文小结

回到首页弹窗的例子。我们按原来的操作顺序复测，看 `MainActivity` 的观察者表里还有没有已关闭的 Dialog，布局对象是否继续累积。首页 Activity 仍然可达很正常。只看 PSS 有没有下降，回答不了这两个问题。

本地用 LeakCanary 和 Android Studio 堆快照找强引用路径。原生堆增长则用 heapprofd 对照分配栈和释放情况。线上先用趋势和退出记录筛选样本，再按系统版本和事件类型选择 `ProfilingManager` 或经过验证的生产工具。OOM、retained object 和 `REASON_LOW_MEMORY` 都值得追查，不过单凭其中任何一项都认定不了泄漏。

## 参考资料

- [AOSP `android-17.0.0_r1` manifest tag](https://android.googlesource.com/platform/manifest/+/refs/tags/android-17.0.0_r1/)
- [AOSP `ProfilingManager.java` at `android-17.0.0_r1`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java)
- [AOSP `ProfilingTrigger.java` at `android-17.0.0_r1`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java)
- [AOSP `ProfilingService`：触发器与限频分支](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java#2727)
- [AOSP `MemoryLimiter.onLimitExceeded()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java#810)
- [Android 17 features and APIs: new ProfilingManager triggers](https://developer.android.com/about/versions/17/features)
- [Android 17 应用内存限制与 MemoryLimiter](https://developer.android.com/about/versions/17/behavior-changes-all)
- [ProfilingManager API reference](https://developer.android.com/reference/android/os/ProfilingManager)
- [ProfilingTrigger API reference](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [Trigger-based profiling](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [用 Perfetto 查看 ProfilingManager 采集的堆图](https://developer.android.com/topic/performance/tracing/profiling-manager/retrieve-and-analyze#visualize-java-heap-dumps)
- [ProfilingManager 文件交付与清理](https://developer.android.com/topic/performance/tracing/profiling-manager/upload-worker#storage-and-cleanup)
- [ApplicationExitInfo API reference](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [Sensors Overview：后台限制与注销](https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview)
- [Fragment lifecycle](https://developer.android.com/guide/fragments/lifecycle)
- [Side-effects in Compose](https://developer.android.com/develop/ui/compose/side-effects)
- [JNI tips：局部与全局引用](https://developer.android.com/training/articles/perf-jni)
- [Capture a heap dump with Android Studio](https://developer.android.com/studio/profile/capture-heap-dump)
- [LeakCanary: How LeakCanary works](https://square.github.io/leakcanary/fundamentals-how-leakcanary-works/)
- [LeakCanary 2.14：`HeapDumpTrigger` 请求 GC 后复查](https://github.com/square/leakcanary/blob/v2.14/leakcanary-android-core/src/main/java/leakcanary/internal/HeapDumpTrigger.kt#L134-L159)
- [KOOM official repository](https://github.com/KwaiAppTeam/KOOM)
- [KOOM v2.2.3 release](https://github.com/KwaiAppTeam/KOOM/releases/tag/v2.2.3)
- [Perfetto heapprofd documentation](https://perfetto.dev/docs/data-sources/native-heap-profiler)
- [Perfetto ART Heap Dumps](https://perfetto.dev/docs/data-sources/java-heap-profiler)
- [ART `SignalCatcher::HandleSigUsr1()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/signal_catcher.cc)
- [ART HPROF 实现](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/hprof/hprof.cc)
- [Perfetto ART HeapGraph 实现](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc)
