---
title: Matrix、btrace 与 Tracing SDK
chapter: '17.2'
section: '17.2'
status: finalized
last_rework_at: '2026-12-23T17:41:31+08:00'
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-23'
last_verified_against: android-17.0.0_r1 Trace, ActivityThread and ART; AndroidX Tracing 1.3.0/2.0.0, Benchmark 1.4.1/1.5.0; btrace 2ae621f2 and processor 3.0.0; Matrix v2.1.0; published AARs, release notes, AGP and 16 KB guidance; Perfetto SQL on a synthetic trace
confidence: medium
tags:
- apm
- tracing
- perfetto
- androidx
- performance-tools
related_chapters:
- '17.0'
sources:
- type: github
  path: https://github.com/Tencent/matrix
- type: source
  path: https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-android-lib/src/main/java/com/tencent/matrix/Matrix.java
- type: source
  path: https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-android-lib/src/main/java/com/tencent/matrix/plugin/Plugin.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Trace.java
- type: official
  path: https://developer.android.com/guide/topics/manifest/profileable-element
- type: source
  path: https://repo.maven.apache.org/maven2/com/tencent/matrix/matrix-android-lib/maven-metadata.xml
- type: official
  path: https://developer.android.com/build/releases/gradle-plugin-api-updates
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: github
  path: https://github.com/bytedance/btrace
- type: source
  path: https://github.com/bytedance/btrace/tree/2ae621f2d84ad54b2811d675d86ba2815006adb3
- type: source
  path: https://repo.maven.apache.org/maven2/com/bytedance/btrace/rhea-inhouse/maven-metadata.xml
- type: source
  path: https://repo.maven.apache.org/maven2/com/bytedance/btrace/rhea-trace-processor/3.0.0/rhea-trace-processor-3.0.0.jar
- type: official
  path: https://ui.perfetto.dev/
- type: official
  path: https://developer.android.com/topic/performance/tracing
- type: official
  path: https://developer.android.com/reference/androidx/tracing/package-summary
- type: official
  path: https://developer.android.com/topic/performance/jankstats
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: official
  path: https://developer.android.com/ndk/reference/group/tracing
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/tracing
- type: official
  path: https://dl.google.com/android/maven2/androidx/tracing/tracing/maven-metadata.xml
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-android/2.0.0/tracing-android-2.0.0.aar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-android/2.0.0/tracing-android-2.0.0-sources.jar
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/benchmark
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch17-apm/02-tencent-matrix.md
- src/part3-tools/ch17-apm/04-btrace.md
- src/part3-tools/ch17-apm/10-tracing-sdk.md
---

# Matrix、btrace 与 Tracing SDK

首页加载慢，我们先用 `androidx.tracing` 标出请求、数据处理和列表提交各花了多久。如果还不知道该查哪个方法，可以在兼容的测试设备上用 btrace/RheaTrace 3.x，看线程经过运行时 Hook 点时的调用栈。要在线上收集卡顿、资源泄漏或稳定性报告，可以单独评估 Matrix 的客户端插件。三者各自独立，接入条件也不同，本文按这个顺序分别讲。

## 应用 Trace API 与埋点位置

线上指标能告诉我们哪个页面慢；要分清慢在请求、计算还是提交，我们先给这些阶段起好名字。

### 系统 trace 里的业务语义

系统 trace 能显示线程调度、Binder 进程间通信、I/O、渲染和锁等待的线索，具体能看到哪些取决于采集配置和权限。我们光看这些事件，很难分清应用是在解析首页数据，还是在提交支付结果。`androidx.tracing` 2.0.0 保留的经典 `Trace.*` / `trace {}` API，作用就是给这段代码起个稳定的名字。只要采集包含目标应用，我们在 Perfetto、Android Studio System Trace 和 Macrobenchmark（从应用进程外驱动启动、滚动等场景的基准测试）的 trace 里就能按名字查找 slice（时间线上有起止时间的区间）。

这里我们要把三件事分开：

- **trace slice** 是有开始和结束的命名时间片，记录区间何时发生、落在哪条 track（时间线轨道）上。
- **性能指标**负责统计分位数、失败率、慢帧率等聚合结果。
- **根因分析**要把 slice 与线程状态、CPU 调度、Binder、I/O、帧时间线放在一起读。

经典 `androidx.tracing` 事件帮我们定位慢在哪个阶段，数据上传要应用自己安排。slice 的时长是墙上时间（wall time），从开始到结束，既包括线程占用 CPU 的时间（CPU time），也可能包括等锁、等 I/O 和等调度的时间。

#### 核验基线

截至 2026-12-23，发布版本和下文分析源码所用的版本如下：

| 对象 | 核验锚点 | 已核实的边界 |
|---|---|---|
| Android 平台 | Android 17 / API 37 / `android-17.0.0_r1` | `android.os.Trace` 的同步 section、异步 section、counter 与 Java Native Interface（JNI）路径 |
| AndroidX Tracing | 稳定版 `2.0.5`；预发布版 `2.1.0-alpha02`；下文分析 `2.0.0` | 2.0.5 发布于 2026-10-21；2.0.0 发布于 2026-08-12，包含经典 API 与进程内 tracing API。两版 Android 制品最低均为 API 23 |
| AndroidX 兼容线 | `androidx.tracing:tracing:1.3.0` | 发布于 2025-04-23；Android 变体最低 API 21，供仍需覆盖 API 21-22 的应用使用 |
| Tracing Wire | `androidx.tracing:tracing-wire:2.0.0` | 给 2.0 进程内 API 提供 Perfetto 格式的 `TraceSink` 实现 |
| Tracing Perfetto | `androidx.tracing:tracing-perfetto:1.0.1` | 独立的 Perfetto SDK 接入组件，不等同于经典 `Trace.beginSection()`，也不等同于 `tracing-wire` |
| AndroidX Benchmark | 稳定版 `1.5.0`；预发布版 `1.6.0-alpha04`；下文分析 `1.4.1` 的指标实现 | 1.5.0 发布于 2026-09-09，可采集并合并目标包的进程内 trace。`benchmark-macro` 的最低 API 从 1.4.1 的 23 提高到 1.5.0 的 24 |
| Kernel | `android17-6.18-2026-06_r39` | 仅用于对照 CPU 调度、唤醒等内核事件 |

最低支持 API 23 或更高版本的项目可以用稳定版 `androidx.tracing:tracing:2.0.5`。下文我们用 2.0.0 解释实现，后续修复不算在这个版本里。应用仍需运行在 API 21–22 时，可以用 1.3.0：

```kotlin
dependencies {
    implementation("androidx.tracing:tracing:1.3.0")
}
```

调用 `tracing-android:2.0.0` 的 Kotlin 内联函数时，消费模块的 `jvmTarget` 至少要设为 11，并与 Java 编译目标一致。这里的 11 是 JVM 字节码目标，不是 Android API 下限。

Gradle 会为 Android 目标选择对应版本的 `tracing-android` variant（针对 Android 的发布变体），这里的 artifact 指 Maven 仓库中的发布组件。自 1.3.0 起，原 `tracing-ktx` 实现已并入主 artifact；用 1.3.0 或 2.0.0 都不必再单独添加 `tracing-ktx`。

### 哪些位置值得手动标记

我们判断一个位置值不值得打点，标准是这一段区间是否有助于缩小排查范围，函数本身重不重要倒是其次。通常值得长期保留的点包括：

- 启动：配置读取、依赖初始化、首屏数据准备、首个可交互状态。
- 列表：diff（新旧列表的差量）计算、分页合并、批量 bind（把数据绑定到列表项）、预取和图片解码。
- 存储：关键数据库查询、事务提交、缓存反序列化。
- 交互：页面转场准备、支付提交、播放器 prepare、相机初始化。
- 跨线程任务：从业务请求开始，到后台工作完成或 UI 提交结束的逻辑跨度。
- Native 重任务：编解码、图像处理、渲染资源准备和大块数据转换。

下面这些位置通常不该逐次打点：

- `onDraw()`、像素循环、序列化字段循环等高频内层。
- 已被一个清晰父 slice 覆盖、且拆开后没有诊断价值的小函数。
- 只为临时观察而加入、问题结束后不再使用的细碎标记。
- 名称必须携带用户 ID、URL、搜索词或订单号才看得懂的事件。

一条长期 slice 应当对应一个稳定业务阶段。需要知道循环处理了多少项时，用 counter 或离线统计，slice 名称保持固定。

### 三种事件：同步 slice、异步 slice、counter

#### 同步 slice：同一线程上的嵌套区间

同步 section 遵循线程内的栈语义：`beginSection()` 与 `endSection()` 必须在同一线程配对，嵌套顺序后进先出。写 Kotlin 时我们优先用 `trace {}`，它借 `finally` 关闭区间。

假设我们在主线程上同步计算列表差异。下面是业务代码节选，`calculateDiff()` 和 `adapter.dispatchUpdates()` 由应用实现。

```kotlin
import androidx.tracing.trace

fun submitFeed(items: List<FeedItem>) {
    trace("Home#submitFeed") {
        val result = trace("Home#calculateDiff") {
            calculateDiff(items)
        }
        adapter.dispatchUpdates(result)
    }
}
```

在 Perfetto 中，到调用 `submitFeed()` 的线程轨道上找 `Home#submitFeed`；`Home#calculateDiff` 是它的子 slice。父 slice 很长而子 slice 很短时，剩下的时间花在 diff 之外，归因时把这两部分分开算。

Java 代码可以直接调用 `Trace.beginSection()` / `endSection()`，但必须用 `try-finally` 保证异常路径也闭合。

```java
import androidx.tracing.Trace;

void decodeThumbnail(byte[] encoded) {
    Trace.beginSection("Image#decodeThumbnail");
    try {
        decoder.decode(encoded);
    } finally {
        Trace.endSection();
    }
}
```

如果这段方法在解码线程执行，slice 就出现在该解码线程，而不会自动出现在主线程。异常时若没执行 `endSection()`，就会破坏当前线程后续 section 的嵌套关系。

#### 异步 slice：跨线程、跨挂起点的逻辑跨度

异步 section 靠“名称 + `Int` cookie”配对：cookie 是区分同名并发任务的整数标识，开始和结束可以落在不同线程，也不要求按栈嵌套，只要同名且时间重叠的任务使用不同 cookie。一次跨线程加载、一次远端请求、一段会挂起的协程任务，都适合用它表达。

AndroidX Tracing 2.0.0 保留了 suspend `traceAsync()`；suspend 表示这个 Kotlin 函数可以挂起后再恢复。下面的例子让一个异步 span（跨线程表达同一逻辑工作的区间）覆盖请求、取得数据和调用列表提交接口的过程，线程内部的工作仍由 I/O 线程和主线程各自的同步 slice 记录。

```kotlin
import androidx.tracing.trace
import androidx.tracing.traceAsync
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

private val nextTraceCookie = AtomicInteger(1)

suspend fun loadFirstFeed(): List<FeedItem> {
    val cookie = nextTraceCookie.getAndIncrement()
    return traceAsync("Home#loadFirstFeed", cookie) {
        val items = withContext(Dispatchers.IO) {
            trace("Home#requestFirstFeed") {
                repository.loadFirstFeedBlocking()
            }
        }

        withContext(Dispatchers.Main.immediate) {
            trace("Home#submitFirstFeed") {
                adapter.submitList(items)
            }
        }
        items
    }
}
```

`traceAsync()` 的 2.0.0 源码仍在 `try-finally` 中结束异步 section，所以正常返回、异常和协程取消都会走关闭路径。Perfetto 里，`Home#loadFirstFeed` 给出的是整个墙上时间跨度；`Home#requestFirstFeed` 要到 I/O 线程的轨道上查看，`Home#submitFirstFeed` 要到主线程的轨道上查看。

`Home#submitFirstFeed` 在 `adapter.submitList()` 返回时结束。外层 `Home#loadFirstFeed` 还包括从 `withContext` 返回、恢复原协程的时间。`ListAdapter` 可能在后台计算 diff，稍后才应用结果。这两个 slice 的终点只到代码返回为止，列表是否已更新、首屏是否已显示，要另定完成信号才测得到。后一次提交还可能取代前一次，前一次的 commit callback 就不一定执行；我们如果只在这个回调里关闭异步区间，就会漏掉这条路径。

<!-- gracker-diagram: ch17-02-04-async-terminals -->
![异步跨度与实际提交终点](../../assets/diagrams/ch17/ch17-02-04-async-terminals.png)

图：主线程的同步标记到 `submitList()` 返回为止，外层异步标记还包含线程切换。用回调管理异步区间时，成功、失败、取消和提交被拒绝都要有对应的关闭路径。

同步 `trace {}` 只适合包住不含挂起点的代码；一旦代码里有 `delay()`、`withContext()` 或其他挂起点，协程恢复后可能换线程，而同步 section 要求 begin/end 位于同一线程。即使总恢复到同一线程，挂起期间其他协程也可能插入 section，破坏栈嵌套。

线程池、回调、消息队列也是同样的规则：

1. 提交任务前生成 cookie 并开始异步 section。
2. 在任务的唯一终态关闭同名、同 cookie 的 section。
3. 提交被拒绝、任务取消、回调不再投递时也要关闭。
4. 每条实际执行线程再用同步 section 标记执行区间；其中的 CPU 工作仍要联读调度数据。

如果现有抽象保证不了“每个 begin 恰好对应一次 end”，我们先修正任务生命周期，再加 async trace；用多个 `catch` 和回调分别关闭，很容易漏关或重复关闭。

#### Counter：观察随时间变化的值

counter 记录某个时刻的数值，一段耗时要看 slice。队列深度、缓存条目数、在途请求数这类低频状态适合用它观察。

我们用下面的例子，在解码队列变化时写入固定名称的 counter。

```kotlin
import androidx.tracing.Trace

fun onDecodeQueueChanged(pendingCount: Int) {
    Trace.setCounter("Image#decodeQueueDepth", pendingCount)
}
```

在 Perfetto 中搜索 `Image#decodeQueueDepth`，应当看到一条随时间变化的 counter 轨道。AndroidX 1.3.0 只有 `Int` 参数；2.0.0 保留这个重载，并增加 API 29+ 可用的 `Long` 重载。平台 `android.os.Trace.setCounter()` 接受 `long`。公共库如需传 `Long`，要同时检查 AndroidX 依赖版本和设备 API。

### trace 事件的命名规则

我们建议统一使用 `Module#Action`，必要时再加一个固定层级，如 `Module#Stage.Step`。名称描述业务阶段，不绑定类名、方法名或当前架构。

| <span style="white-space:nowrap">场景</span> | 推荐名称 | 不推荐 | 原因 |
|---|---|---|---|
| <span style="white-space:nowrap">应用启动</span> | <code>Startup#<wbr>loadConfig</code> | <code>ConfigRepositoryImpl<wbr>.<wbr>loadV3</code> | 实现重构后仍可比较 |
| <span style="white-space:nowrap">首页首屏</span> | <code>Home#<wbr>loadFirstFeed</code> | <code>feed_<wbr>4938102</code> | 避免高基数，即避免名称数量随请求或内容数量增长 |
| <span style="white-space:nowrap">详情页</span> | <code>Detail#<wbr>renderContent</code> | <code>Detail#<wbr>render/<wbr>sku-<wbr>123</code> | 不写业务 ID |
| <span style="white-space:nowrap">支付提交</span> | <code>Checkout#<wbr>submit</code> | <code>pay/<wbr>alice@example.<wbr>com</code> | 不写用户数据 |
| <span style="white-space:nowrap">图片解码</span> | <code>Image#<wbr>decodeThumbnail</code> | 完整图片 URL | 避免隐私与超长名称 |
| <span style="white-space:nowrap">数据库查询</span> | <code>Database#<wbr>loadTimeline</code> | 完整 SQL | 防止敏感参数进入 trace |

团队可以按下面四条规则评审名称：

- **稳定**：相同阶段跨版本保留同名，指标才能纵向比较。
- **有界**：动态变化只能来自少量固定枚举，如 `thumbnail`、`preview`、`full`。
- **可定位**：名称能指向业务阶段，但无需暴露类和方法实现。
- **无敏感数据**：trace 文件可能被分享、上传或附在缺陷单中。

平台 `Trace.beginSection()` 限制名称最多 127 个 Unicode code unit。这里的 code unit 是 Java `String.length` 使用的 UTF-16 计数单位，一个可见字符不一定只占一个单位。采集已启用时，直接向平台 API 传入超长名称会抛 `IllegalArgumentException`。AndroidX 1.3.0 与 2.0.0 都会先截断到 127。截断仍可能让不同名称变得相同，所以设计名称时，我们就要让它短而稳定。`|`、换行和空字符是底层保留字符，命名时避开。

### Android 17 的同步调用链

我们以 `android-17.0.0_r1` 为准，把 AndroidX 2.0.0 经典 `trace {}` API 的同步调用链概括为：

```text
androidx.tracing.trace("Home#submitFeed")
  -> androidx.tracing.Trace.beginSection()
  -> android.os.Trace.beginSection()
  -> nativeTraceBegin(TRACE_TAG_APP, name)
  -> tracing_perfetto::traceBegin(tag, name)
```

这条链交代了两件事：

- AndroidX 负责兼容封装、异常安全辅助和名称截断，平台仍会检查 `TRACE_TAG_APP` 是否启用。
- Android 17 的 `android_os_Trace.cpp` 已把 JNI（Java Native Interface）调用交给 `tracing_perfetto`，旧版“每次直接向 `trace_marker` 执行一次 `write()`”的概括到这里就对不上了。

<!-- gracker-diagram: ch17-02-06-a17-call-path -->
![Android17经典Trace调用链](../../assets/diagrams/ch17/ch17-02-06-a17-call-path.png)

图：在 Android 17 上，若 `Trace.beginSection()` 没有调用 `nativeTraceBegin()`，先检查 `TRACE_TAG_APP` 是否启用。

同理，旧版实现测出的固定纳秒开销、锁竞争方式或系统调用次数，推不到 Android 17 上。要判断打点是否影响热路径（高频或对延迟敏感的执行路径），我们就在目标构建、目标设备和实际采集配置上运行 Microbenchmark（针对一小段代码的重复性能测试），同时比较 trace 开启与关闭两种状态。

### 版本与采集可见性

`Trace.isEnabled()` 查的是此刻 `TRACE_TAG_APP` 是否启用。排查埋点缺失，要分开查两件事：进程能否写应用事件，采集会话有没有选中它。Android 12 起默认允许应用写入，系统是否在录则是另一回事。

下表只讨论非调试进程（non-debuggable）。应用能否接受性能分析（profileable）和 shell 工具能否发起分析，取决于不同的配置。

| <span style="white-space:nowrap">平台范围</span> | 非 debuggable 进程的允许条件 | AndroidX 经典 async/counter 路径 |
|---|---|---|
| <span style="white-space:nowrap">API 21-22</span> | 本文比较的两个版本中选 1.3.0；应用启动早期调用 <code>Trace.<wbr>forceEnableAppTracing()</code> | 反射平台隐藏的 <code>asyncTraceBegin</code>、<code>asyncTraceEnd</code>、<code>traceCounter</code> |
| <span style="white-space:nowrap">API 23-28</span> | 1.3.0 或 2.0.0；应用启动早期调用 <code>Trace.<wbr>forceEnableAppTracing()</code> | 反射同一组平台隐藏方法 |
| <span style="white-space:nowrap">API 29-30</span> | 保持允许性能分析，在 manifest 设置 <code>&lt;profileable android:shell<wbr>=<wbr>&quot;true&quot;/<wbr>&gt;</code>，或调用 <code>forceEnableAppTracing()</code> | 调用 API 29 新增的公开平台方法 |
| <span style="white-space:nowrap">API 31-37</span> | 默认允许经典应用标记；在 Android 17 上，<code>&lt;profileable android:enabled=&quot;false&quot;/&gt;</code> 会关闭非调试进程的这项权限 | 调用公开平台方法；<code>forceEnableAppTracing()</code> 在这一范围无操作 |

这里 `android:shell` 和 `android:enabled` 容易混在一起，我们分开看。[`<profileable>` 文档](https://developer.android.com/guide/topics/manifest/profileable-element)把 `shell` 对 `android.os.Trace` 的要求限定在 Android 11 及以下；`enabled` 从 API 30 引入，默认值为 `true`。AndroidX 2.0.0 的类注释把 `shell=false` 也列为 Android 12 起的例外，但 Android 17 的 [`ActivityThread.handleBindApplication()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#8135) 传给 `Trace.setAppTracingAllowed()` 的是 `isAppDebuggable || data.appInfo.isProfileable()`。它不检查 `isProfileableByShell()`。只关掉 `shell`，受影响的是依赖这项授权的工具；经典 section 写不写得进去，要看上面这个条件。

采集侧也要包含目标应用：

- Macrobenchmark 会自动采集目标应用的自定义 trace point。
- 旧 systrace 命令需要用 `-a <package>` 指定应用。
- 自定义 Perfetto 配置用 `linux.ftrace` 采集 ATrace 事件时，在 `ftrace_config.atrace_apps` 中指定目标包。系统类别和应用包名分开配置；只选 `sched` 的话，业务标记未必看得到。

两条反射路径的分界不同。`forceEnableAppTracing()` 到 API 30 仍会尝试反射 `setAppTracingAllowed`；async 和 `Int` counter 从 API 29 起就走公开接口。反射可能受隐藏 API 策略或厂商实现影响。先在目标包里标一个已知会执行的同步区间，采集时检查 `isEnabled()` 和线程轨道，再查异步事件的名称与 cookie。

测性能时，用接近发布配置的 non-debuggable 构建。使用 simpleperf 等依赖 shell 授权的工具时，另行开启 `android:shell`。debuggable 包的调试设施、编译选项和运行时行为都可能改变时间分布。

### 开销控制：少而稳定，动态内容延迟计算

打点开销没有适用于所有设备的固定数字，它随是否采集、平台实现、事件类型、名称处理、缓冲区压力和调用频率变化。工程上我们用下面几条约束它：

- 把 section 提到循环外，观察一次批处理，不给每个元素打点。
- 优先使用静态名称；只有诊断需要且取值空间很小时才构造动态名称。
- 用 `Trace.isEnabled()` 避免只为 trace 做昂贵计算。
- 用同一套 Macrobenchmark 或 Microbenchmark 对比打点前后，关注 p50/p95 与 trace 丢失情况；p95 表示 95% 的观测值不超过该数值。
- 父 slice 已足够定位时，删除重复的子 slice。

AndroidX 2.0.0 保留 lazy label（延迟计算名称）重载，下面的例子只在 tracing 启用时才构造带固定枚举的名称。

```kotlin
import androidx.tracing.trace

fun bindCard(card: Card, viewType: CardViewType) {
    trace(lazyLabel = { "Feed#bind/${viewType.traceName}" }) {
        renderer.bind(card)
    }
}
```

`traceName` 应是受控枚举，如 `text`、`image`、`video`，item ID 要排除在外。该 slice 位于执行 `bindCard()` 的线程；如果它每帧出现很多次，应改为在批量 bind 外只保留一个父 section。

### Native 标注：NDK 接口与线程轨道

NDK（Native Development Kit）的 `<android/trace.h>` 从 API 23 起提供同步 section 和 `ATrace_isEnabled()`，从 API 29 起提供异步 section 和 `ATrace_setCounter()`。同步标记必须在同一线程按栈顺序闭合，名称中的竖线和换行符会被替换为空格。异步标记按相同名称和 `int32_t` cookie 一一配对。

下面的 RAII（Resource Acquisition Is Initialization，以对象生命周期管理资源）封装保证 early return（函数提前返回）或 C++ 异常触发栈展开时不会漏掉 `ATrace_endSection()`。

```cpp
#include <android/trace.h>

class ScopedTrace final {
public:
    explicit ScopedTrace(const char* name) {
        ATrace_beginSection(name);
    }

    ~ScopedTrace() {
        ATrace_endSection();
    }

    ScopedTrace(const ScopedTrace&) = delete;
    ScopedTrace& operator=(const ScopedTrace&) = delete;
};

void DecodeFrame(const EncodedFrame& frame) {
    ScopedTrace trace("Video#decodeFrame");
    DecodeOneFrame(frame);
}
```

Perfetto 会把 `Video#decodeFrame` 放在执行 `DecodeFrame()` 的 native 线程轨道上。Java 外层若有 `Video#processFrame`，两者只有在同一线程同步调用时才形成自然嵌套；JNI 前后换了线程时，要用 async span 或 Perfetto flow（连接两个 slice 的箭头）表达逻辑联系。

`ATrace_isEnabled()` 可以帮我们跳过只服务于 tracing 的昂贵名称计算。调用它时保持业务逻辑原样：无论 tracing 状态如何，业务逻辑都必须执行。

### 与 Perfetto SDK、btrace、Macrobenchmark 的分工

要让一次列表提交出现在系统 trace 里，我们用经典 API 就够了。如果需要把事件写到应用自己的文件中，采集方式也得跟着换。

| 工具 | 适合的任务 | 关键边界 |
|---|---|---|
| 经典 `Trace.*` / `trace {}`（2.0.0；API 21-22 用 1.3.0） | 长期保留少量业务 section、async span、counter | 写入系统 trace；不上传、不聚合；官方仍推荐用于低频事件 |
| `Tracer` + `tracing-wire:2.0.0` | 进程内 Perfetto 格式的 trace，支持分类、键值附注、flow 与协程上下文传播 | 最低 API 23；区分自动初始化和实际开始记录，检查文件输出与丢事件情况 |
| `tracing-perfetto:1.0.1` | 通过独立的 Perfetto SDK 组件记录应用事件 | 有自己的 native 库和启用握手；内部的 `PerfettoSdkTrace.enable()` 要求 API 30+，不能沿用 `tracing-wire` 的下限 |
| btrace / RheaTrace | 查看线程经过 Hook 点时的方法栈和上下文 | 依赖运行时 Hook 和 ART 私有符号，适合定向诊断 |
| Macrobenchmark | 在测试侧驱动启动、交互并采集 trace | 1.5.0 支持合并进程内 trace；下文的指标实现取自 1.4.1 |
| Perfetto UI / Trace Processor | 人工或 SQL 联读系统与应用证据 | 工具负责展示和查询，不替应用补业务语义 |

AndroidX Tracing 2.0.0 增加了 `Tracer`，没有弃用经典 `Trace.beginSection()`。

`tracing:2.0.0` 定义了 `AbstractTraceDriver`、`AbstractTraceSink` 和 `Tracer`。`tracing-wire:2.0.0` 在 `androidx.tracing.wire` 包中提供具体的 `TraceDriver` 和 `TraceSink`，前者管理 `Tracer`，后者把事件写成 Perfetto 格式。除了按类别筛选，还可以给事件加键值附注、记录瞬时事件和 counter，用 flow 连接不同轨道上的工作，或用 `traceCoroutine()` 跟踪协程。手动传播上下文的 `tokenForManualPropagation()` 仍标有 `@ExperimentalContextPropagation`。

在 Android 上，保留 `tracing-wire` 默认清单时，AndroidX Startup 会初始化 driver 并注册全局 `Tracer`。没有自定义工厂时，`ConnectedProfilerTracingInitializer` 用 `ConnectedProfilerTracing.readAfterInitialize()` 判断是否记录，文件写到应用的 `noBackupFilesDir/perfetto_traces/`。初始化成功却没看到事件，先查采集开关和类别过滤，再查文件是否已刷出、有没有丢事件。自定义 driver 时，还要控制文件大小，安排清理和关闭时机，确认分析工具能读取输出。

Tracing 2.0.0 的发布说明指出，Android Studio System Trace 不会直接采集这块进程内缓冲区。Benchmark 1.5.0 的 `PerfettoCapture` / `PerfettoTraceRule` 支持事后合并。Macrobenchmark 采用 `UseIfAvailable`，目标包启用不了进程内采集时，有系统 trace 也说明不了两份数据已经合并，这一点我们要单独确认。选版本时还要留意，Tracing 2.0.4 修复了刷出数据包时的竞态，2.0.5 修复了数据包池管理中的竞态和潜在死锁。

Benchmark 1.4.1 的 `TraceSectionMetric(sectionName)` 仍是实验 API，默认只查目标包，按 `Mode.Sum` 逐条累加匹配的 `dur` 并报告次数，不会合并重叠区间。同名 section 如果嵌套或并发，累加值可能超过整段操作的墙上时间。`Mode.First` 只取第一条，没有匹配就不报告该指标。选 mode 前先在 trace 里看一遍各段的起止时间。

### 与线上指标建立同名索引

线上发现慢帧，线下复现时该搜哪个 slice？经典 `androidx.tracing` 不会把事件送到线上，2.0 进程内 API 也只负责本地记录，上传仍需应用自行设计。我们可以用一张纳入版本控制的映射表，按业务阶段把 Perfetto slice、JankStats 状态和 APM（Application Performance Monitoring，应用性能监控）里的 span 对应起来。

| <span style="white-space:nowrap">业务阶段</span> | Perfetto slice | JankStats state | APM 事件 |
|---|---|---|---|
| <span style="white-space:nowrap">应用初始化</span> | <code>Startup#<wbr>appOnCreate</code> | 无窗口时不适用 | <code>startup.<wbr>app_<wbr>on_<wbr>create</code> |
| <span style="white-space:nowrap">首屏数据</span> | <code>Home#<wbr>loadFirstFeed</code> | <code>phase=<wbr>first_<wbr>feed_<wbr>load</code> | <code>home.<wbr>first_<wbr>feed_<wbr>load</code> |
| <span style="white-space:nowrap">首页提交</span> | <code>Home#<wbr>submitFirstFeed</code> | <code>phase=<wbr>first_<wbr>feed_<wbr>submit</code> | <code>home.<wbr>first_<wbr>feed_<wbr>submit</code> |
| <span style="white-space:nowrap">详情内容可见</span> | <code>Detail#<wbr>renderContent</code> | <code>phase=<wbr>content_<wbr>render</code> | <code>detail.<wbr>content_<wbr>render</code> |
| <span style="white-space:nowrap">支付提交</span> | <code>Checkout#<wbr>submit</code> | <code>phase=<wbr>checkout_<wbr>submit</code> | <code>checkout.<wbr>submit</code> |

映射表只记录稳定的业务阶段。请求 ID、trace ID 等关联信息可以写入受控日志或 APM 字段，Perfetto slice 名称里只写阶段名。

JankStats 按 `Window` 统计帧。`Application.onCreate()` 执行时如果还没有受监控的窗口，这段时间 JankStats 还没开始记，我们就用应用 slice 和启动指标。窗口开始跟踪后，用 `PerformanceMetricsState.putState()` 写入当前阶段，离开时移除或替换；若忘记清理，后续帧会继续携带过期上下文。线上看到 `phase=first_feed_submit` 的慢帧后，我们可以在线下复现并搜索 `Home#submitFirstFeed`，再用主线程与帧时间线确认慢因。

<!-- gracker-diagram: ch17-02-11-shared-stage-index -->
![业务阶段映射与JankStats状态清理](../../assets/diagrams/ch17/ch17-02-11-shared-stage-index.png)

图：阶段名告诉我们复现时该搜哪个 slice。线上慢帧和线下 trace 即使同名，也是两次独立的记录。

### 在 Perfetto 里的阅读顺序

拿到一份 trace 后，我们按固定顺序过一遍：

1. **搜索精确名称**：确认目标 slice 是否出现，以及出现了几次。
2. **确认轨道**：同步 slice 看所在的 thread track（每条线程的时间线轨道）；异步 span 看它连接的逻辑轨道和两端事件。
3. **展开嵌套**：父 slice 的墙上时间只能说明范围，子 slice 才能继续分段归因。
4. **对齐帧或启动窗口**：查慢帧时，在 FrameTimeline（系统帧时间线）上找到与业务 slice 重叠的帧，对照每帧的预期区间和实际区间。Perfetto 文档注明，FrameTimeline 从 Android 12 起可用，暂不支持 SurfaceView。查启动时，把 slice 与进程创建、activity launch 和首帧对齐。
5. **查看线程状态**：Running 表示正在占用 CPU，Runnable 表示可运行但未获 CPU，Sleeping 常见于等待；再结合锁、Binder、I/O 和 wakeup（线程被唤醒）事件往下查。
6. **检查 gap**：gap 是两个业务 slice 之间的空白，可能来自等待，也可能来自没打标记的代码，要先查清来源再下结论。

需要批量核对同名 slice 时，可以在 Perfetto Trace Processor（SQL 查询引擎）中执行下面的查询。

```sql
SELECT
  s.ts / 1e6 AS start_ms,
  CASE WHEN s.dur >= 0 THEN s.dur / 1e6 END AS duration_ms,
  s.dur AS raw_duration_ns,
  p.upid, p.pid, p.name AS process_name,
  t.tid, t.name AS thread_name
FROM slice AS s
JOIN thread_track AS tt ON s.track_id = tt.id
JOIN thread AS t ON tt.utid = t.utid
LEFT JOIN process AS p ON t.upid = p.upid
WHERE s.name = 'Home#submitFirstFeed'
ORDER BY s.ts;
```

这条查询按 `track_id` 连接 `thread_track`，只返回线程轨道上匹配的行。`ts` 是 trace 时钟域中的时间戳，不是 Unix 日期，也不是距采集开始的时长。`ts` 和有效 `dur` 的单位是纳秒，除以 `1e6` 得到毫秒。`CASE` 不会过滤行：未闭合的区间仍在结果里，`raw_duration_ns` 为 `-1`，`duration_ms` 为 `NULL`。多进程或多应用 trace 可按已经确认的 `upid` 筛选。`utid` 是 Trace Processor 内部的线程关联键，和 Linux `tid` 是两套编号。

查异步 slice 时，可以先去掉线程轨道的限制，按名称找到它的 `track_id`。遇到 `dur = -1`，先确认采集是否提前结束，再查是否有漏掉 `end` 的路径。

判断线程何时获得 CPU，要看 `sched_switch`；追查谁唤醒了它，再看 `sched_waking`。内核事件定义见 [`android17-6.18-2026-06_r39` 的 `sched.h`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/include/trace/events/sched.h)，应用标记的 Java/JNI 调用链以 `android-17.0.0_r1` 为准。

### 常见错误与修正

下表把几类常见错误、它们在 trace 里的表现和对应的修正放在一起，排查时可以先对一遍。

| 错误 | trace 中的表现 | 修正 |
|---|---|---|
| 名称带 ID、URL、SQL 或用户数据 | 名称爆炸，无法聚合，并有泄露风险 | 固定名称；动态字段进入受控日志或 APM |
| Java begin/end 没放进 `try-finally` | 后续 slice 嵌套到错误父区间，或出现未闭合区间 | Kotlin 用 `trace {}`；Java 强制 `try-finally` |
| 同步 section 跨协程挂起点 | begin/end 可能跨线程，线程栈语义失效 | 用 suspend `traceAsync()` 表示逻辑跨度，线程内工作另加同步 slice |
| async span 复用并发 cookie | 同名任务互相错配 | cookie 在同名重叠任务间保持唯一 |
| 只标任务提交 | 只看到 `execute()`、`post()` 的提交耗时 | 在执行线程标记工作，并用 async span 串起生命周期 |
| 每个循环元素都打点 | 视图充满碎片，缓冲区压力上升 | 把 section 移到循环外；数量用 counter |
| 把 slice 时长当 CPU time | 把等待和调度延迟误算为执行耗时 | 联读 thread state、sched（调度事件）、Binder、I/O |
| 认为 API 31+ 一直在采集 | 没抓 trace 时仍构造昂贵名称 | 用 lazy label 或 `Trace.isEnabled()` |
| 把 2.0 `Tracer` 当成经典 `Trace.*` 的直接替换 | 采集和文件生命周期设计缺失 | 将进程内 tracing 作为独立路径评估；低频系统事件可继续用经典 API |
| 把 trace 当线上统计系统 | 没有分位数、采样和上传策略 | 指标交给 JankStats/APM/Benchmark，trace 用于解释现场 |

### 源码核验记录

- AndroidX Tracing 发布说明与 Google Maven metadata：当前稳定 2.0.5，固定研究 2.0.0、1.3.0 兼容线，以及 Tracing Perfetto 1.0.1。
- `android-17.0.0_r1` 的 `android.os.Trace`：127 code unit 限制、同步同线程约束、异步 name/cookie 配对和公开 API。
- `android-17.0.0_r1` 的 `android_os_Trace.cpp`：JNI 进入 `tracing_perfetto::traceBegin()`、`traceEnd()`、`traceAsyncBegin()` 等实现。
- `tracing-android:2.0.0` sources：AndroidX 名称截断、API 29 前的 async/counter 反射、API 31 前的 `forceEnableAppTracing()` 反射、`Long` counter 重载与 suspend `traceAsync()` 的 `finally` 配对。
- AndroidX Tracing 2.0 发布说明与 `tracing-wire` 源码：进程内 `Tracer`、Perfetto 格式 `TraceSink`、Studio System Trace 的采集范围，以及 Benchmark 1.5 的事后合并能力。
- AndroidX Benchmark 发布说明和 `benchmark-macro`：1.5.0 的进程内采集配置，1.4.1 的 `TraceSectionMetric` 实验标记、默认 mode 与累加方式。
- Android NDK tracing reference：同步 API 从 23 可用，异步与 counter 从 29 可用。

为便于复核，我们把下载件的 SHA-256 列在这里：

| 文件 | SHA-256 |
|---|---|
| `tracing-android-2.0.0.aar` | <code>b21800b83ed0e3e2<wbr>14742c8a94edee90<wbr>130e0a9970c85e59<wbr>161d161546f5fe9a</code> |
| `tracing-android-2.0.0-sources.jar` | <code>3e8834bc14486803<wbr>90709e1379de6fca<wbr>e6170920ebc9b8a5<wbr>69d00c5e735df51d</code> |
| `tracing-android-1.3.0.aar` | <code>f59782bbe3470a6b<wbr>0c531cef262dd1fc<wbr>9d9a0233490bb5e6<wbr>d553e1fe6a1816b2</code> |
| `tracing-android-1.3.0-sources.jar` | <code>a3a9c1b46707208a<wbr>024ab3939fc93dd5<wbr>6978f5c0e5928ec8<wbr>08e21df9e139cc5d</code> |
| `tracing-android-2.0.0-beta01.aar` | <code>a5596bdc3870afce<wbr>de0c8a4b99685eea<wbr>692bfed9b583679b<wbr>3a07e9598750feb8</code> |
| `tracing-android-2.0.0-beta01-sources.jar` | <code>3e8834bc14486803<wbr>90709e1379de6fca<wbr>e6170920ebc9b8a5<wbr>69d00c5e735df51d</code> |

2.0.0 与 beta01 的 sources JAR 内容哈希相同，已发布 AAR（Android 库归档）的哈希不同；表中同时保留两组值，避免复核历史文章时把两个产物混为一谈。

## btrace 运行时 Hook 与方法采样

`Home#submitFirstFeed` 很长，里面究竟调用了哪些方法？如果事先没给子调用打点，我们可以在兼容设备上用 btrace 3.x 采集方法栈。能看到哪些调用，取决于线程经过哪些 Hook 点、采样间隔和 ART 私有接口的兼容性。

### 官方产物在 Android 17 上的兼容现状

btrace 是字节跳动开源的跨平台 tracing 项目，Android 侧代码仍沿用 `RheaTrace3`、`rhea-inhouse` 等历史命名。它把应用线程的 Java 方法栈样本转换成 Perfetto protobuf（Protocol Buffers 编码的 trace 数据），并在 `perfetto` 模式下与系统 trace 合并，便于对照同一时间段内采到的调度、Binder、I/O 和渲染事件。

截至 2026-12-23，仓库最新 tag 和 GitHub release 仍是 [`v3.1.0`](https://github.com/bytedance/btrace/tree/v3.1.0)，对应 2026-06-09 的 commit `2ae621f2d84ad54b2811d675d86ba2815006adb3`。这个 tag 加入了 HarmonyOS，Android 子工程的 `POM_VERSION_NAME`、README 依赖和脚本表仍停在 `3.0.0`。[Maven Central 元数据](https://repo.maven.apache.org/maven2/com/bytedance/btrace/rhea-inhouse/maven-metadata.xml)显示 Android 产物最新是 `3.0.1-alpha01`，稳定版仍是 `3.0.0`。所以依赖坐标以 Maven 元数据为准，仓库的 `3.1.0` 只用来对照源码。

在 Android 17 上，即使 AAR 能打进 APK，也可能抓不到方法栈：

- btrace 查找 `WalkStack` 时写死了 mangled symbol（编译器编码后的 C++ 符号名）`_ZN3art12StackVisitor9WalkStackILNS0_16CountTransitionsE0EEEvb`。这个名字只编码了一个模板实参，枚举值为 0。按 Android 17 `stack.h` 中 [`StackVisitor`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/stack.h) 的声明，0 对应 `CountTransitions::kYes`，不是 `kNo`。`android-17.0.0_r1` 显式实例化时还指定了第二个布尔模板实参，生成的符号名也就不同。若目标 ART 二进制没有兼容的旧符号，`StackVisitor::init()` 会返回 false，后续方法采样失败。源码能看出这处 ABI 风险，厂商 ART 是否保留旧符号还要逐台查符号表。
- 上游 README 注明，采集需要 Android 8.0 及以上版本（尽管 `rhea-inhouse:3.0.0` 的 manifest 只要求 API 21），32 位设备或应用采不到 trace，建议在 64 位设备上使用 64 位应用。Java 对象创建监控尚未适配 Android 15 及以上版本。尤其要注意，`SamplingConfigCreator.create()` 默认调用 `setDisableObjectAllocation(false)`，仍会尝试启用这条路径。同步抓栈、JNI、锁、等待 GC（garbage collection，垃圾回收）和 park/wait 等路径也要逐项验证。它们都会 Hook 或解析 ART 私有实现，没有公开 SDK/NDK ABI（应用二进制接口）的稳定保证。
- 等待 GC 的 Hook 也有独立风险。`TraceGC.cpp` 查找的函数只有 `GcCause` 和 `Thread*` 两个显式参数，而 Android 17 的 [`Heap::WaitForGcToCompleteLocked`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap.h#1178) 还带 `bool only_one`。默认参数不会从 C++ 符号中消失。即使抓栈成功，也要单独验证这个 Hook 是否生效。
- 上游 Android 子工程使用的 AGP（Android Gradle Plugin，Android 构建插件）版本是 4.1.0，compileSdk 和 targetSdk 都是 30，NDK 版本是 `21.1.6352462`。这组版本只描述上游构建环境，API 37 上的行为要另行确认。
- 静态检查实际 `3.0.1-alpha01` 和 `3.0.0` AAR 中 arm64-v8a、armeabi-v7a 的 `librheatrace.so`（ELF 共享库）及随包 `libc++_shared.so`，ELF `LOAD` segment（加载段）都是 `2**12`，即 4096 字节对齐。`npth_dl.c` 还用 `0xfff` / `0x1000` 计算 ELF section 的 `mmap`（内存映射）偏移。这些是 16 KB 兼容性整改项。静态检查只覆盖 ELF 文件本身，运行和最终 APK 的 ZIP 对齐都在它的范围之外。能否加载要在目标设备上验证。

我们先分清工作目录里的系统 trace 和 `-o` 指定的最终文件。`perfetto` 模式单独生成 `rheatrace.workspace/systemTrace.trace`。如果解码后没有有效样本，`SamplingTraceDecoder` 会打印 `sampling record empty` 并返回 `null`，`PerfettoCapture.process()` 随即报 `decode app sample trace failed`，还没打开最终输出文件。复用文件名时，旧的 `.pb` 可能还在。`Workspace` 初始化时还会清空同级的 `rheatrace.workspace`。每次采集用独立的输出目录，确认新文件里有目标进程、已知调用栈和可读的方法名。

要在 Android 17 上维护这套采样，我们要逐项解决 ART 符号、ELF 对齐和页大小假设。团队没有维护私有 ART Hook 的能力时，可以按问题选择 Perfetto、`androidx.tracing`、Perfetto SDK、simpleperf 或 Android Studio Profiler。

接入 btrace 3.0 时，现代 AGP 工程可以把它当普通 AAR 解析，无需引入 btrace 的 Gradle 插件或 Transform API 字节码任务。这只排除了旧版编译期插桩 API 与构建链不兼容这一项风险。重建 fork 仍要升级上游 AGP/Gradle/NDK。最终 App 还要验证 manifest 合并、`libc++_shared.so` 冲突、ABI 筛选和 16 KB 打包结果。

### 3.0 的运行时 Hook 与同步抓栈

btrace 2.0 依靠 Gradle 插件和编译期字节码插桩记录方法进入与退出。3.0 删除了应用方法的编译期全量插桩，改为“运行时动态 Hook + 当前线程同步抓栈”。我们说的同步抓栈，指目标线程在经过 Hook 点时读取自己的调用栈：

1. ShadowHook（用于替换 native 函数入口的 Hook 库）和 JNI Hook 一起拦截高频或可能阻塞的 ART 路径，例如 JNI 调用、Monitor 对象锁、等待 GC、`Object.wait()`、`Unsafe.park()`。启用对象分配监控后，btrace 还会尝试拦截对象分配。
2. Hook 点在目标线程上调用 ART 私有 `StackVisitor`，只保存 `ArtMethod*` 和时间、线程、rusage（线程资源使用计数）等轻量信息。
3. 停止采集后，再对去重的方法指针批量符号化（还原为可读的方法名），转换成 Perfetto 的 stack/slice 数据。
4. PC 端按线程重建调用栈。`perfetto` 模式先复制系统 trace，再追加应用样本；`simple` 模式只写应用样本。

同步抓栈省掉了“采样线程暂停目标线程、抓栈、恢复线程”这套固定成本，还能在锁、wait、park 等 Hook 点同时记下 wall time（现实经过时间）和 thread CPU time（线程实际占用 CPU 的时间）。代价是它依赖 Hook 点：线程在两次 Hook 之间执行的短方法记不全。线程长期阻塞在未覆盖的入口，样本也可能稀疏。而且这里的 slice 由样本和 Hook 上下文重建，和每个方法精确的 enter/exit 计时是两回事。

<!-- gracker-diagram: ch17-02-14-hook-sampling -->
![Hook点、间隔门槛与手动采样](../../assets/diagrams/ch17/ch17-02-14-hook-sampling.png)

图：Hook 点决定哪里有机会抓栈。普通请求受间隔限制，强制请求可以跳过间隔检查；两者都要能成功遍历调用栈，才能留下可解码的记录。

我们从 2.0 迁过来时，有两个参数容易用错：

- btrace 3.0 没有 2.0 那种方法 include/exclude 插桩表。`-m` 接收的是 ProGuard/R8 mapping，处理器用它从混淆名找回原始类名和方法名；它不是 btrace 2.0 的 method mapping。
- `-sampleInterval` 控制同一线程普通抓栈请求的间隔，默认 `1,000,000 ns`，即 1 ms。它不会定时唤醒采样器。只有时间差严格大于这个值，普通请求才会尝试抓栈。传入 0 也不会关闭节流，端侧只接受正的间隔值。`SamplingCollector::request()` 在尝试遍历栈之前就更新 `lastJavaNano`，所以一次失败也可能让紧随其后的普通请求被跳过。

手动调用 `RheaTrace3.captureStackTrace(true)` 可以绕过间隔检查。自动 Hook 中也有例外，比如 `TraceGC.cpp` 在等待 GC 的调用返回后就传入 `force=true`。所以同线程两条记录相隔不到 1 ms 并不一定是参数失效。反过来，即使强制请求，采集已暂停、没有抓到栈或栈深不完整时，仍然不会写入这条样本。

### 从构建到 Perfetto 的采集链

启动和停止采集靠 PC 端发命令，应用样本和系统 trace 则分别保存。少了哪一路，排查入口也不同。

<!-- gracker-diagram: ch17-02-15-capture-control-data -->
![PC控制、App样本与系统trace合并](../../assets/diagrams/ch17/ch17-02-15-capture-control-data.png)

图：沿 PC 控制路径检查端口和 HTTP 服务，再沿数据路径分别检查采样文件、方法映射与系统事件。完成回调返回 0 也可能有单项 dump 失败。

冷启动时，PC 先写 `debug.rhea3.startWhenAppLaunch=1` 系统属性，再用 `force-stop` 终止现有 App 进程并启动 Launcher Activity（点击桌面图标时进入的 Activity）；App 在 `attachBaseContext()` 读取属性并开始采样。

非重启采集通过 `adb forward` 把 PC 端口转发到设备端，再访问 App 内嵌的 NanoHTTPD 轻量 HTTP server，发送 start 命令。重启和非重启两种采集都要通过转发的端口停止采样、下载文件。设备端口记录、HTTP server、采样文件、mapping 文件或系统 trace 任一缺失，PC 都可能超时或只留下部分数据。`TraceManager.stopTracing()` 对单个 ability 的 dump 失败只记日志，循环结束后仍可通知 `onTraceDumpFinished(0, ...)`。所以拿到成功回调、看到文件存在，都只说明流程走完，内容完整性要单独检查。

#### 接入包的开关

上游建议在真实实现与 no-op AAR 之间切换。我们在下面的模板里保留这种做法，并把版本固定在稳定版：

```groovy
dependencies {
    if (providers.gradleProperty("enableBtrace").orNull == "true") {
        implementation("com.bytedance.btrace:rhea-inhouse:3.0.0")
    } else {
        implementation("com.bytedance.btrace:rhea-inhouse-noop:3.0.0")
    }
}
```

no-op 版本保留同名入口，不执行采集。维护 Android 17 适配分支时，应使用自己的 Maven group/version，并记录上游 commit、ART tag、NDK、ShadowHook 和 16 KB 测试结果。

App 需要尽早初始化，下面的调用我们放在主进程 `Application.attachBaseContext()`：

```java
@Override
protected void attachBaseContext(Context base) {
    super.attachBaseContext(base);
    RheaTrace3.init(base);
}
```

`RheaTrace3.init()` 会直接跳过非主进程，所以此官方入口不覆盖 remote Service（运行在独立进程中的 Android Service）。初始化还会启动 App 内的 HTTP server，入口没有重复初始化保护，应用应保证只调用一次。真实依赖只放进内部测试包或专项诊断包，生产构建默认不带它，这样更容易限制可访问范围和性能变量。

#### 一条可复现的冷启动命令

下面用 [Maven Central 的 `rhea-trace-processor-3.0.0.jar`](https://repo.maven.apache.org/maven2/com/bytedance/btrace/rhea-trace-processor/3.0.0/rhea-trace-processor-3.0.0.jar) 演示冷启动采集。先在已确认支持抓栈的 64 位设备和应用上测试。换成目标包名和同一构建的 R8 mapping，在独立目录中执行。PC 端等待 10 秒，系统侧显式请求调度事件：

```bash
java -jar rhea-trace-processor-3.0.0.jar \
  -a com.example.app \
  -t 10 \
  -o startup-api34.pb \
  -m app-release-mapping.txt \
  -r \
  sched
```

`-r` 会重启 App。`-t 10` 只是 PC 的等待参数，首帧耗时和两路数据的精确覆盖时长要另找依据。在 `perfetto` 模式下，给处理器传入 `-a` 和目标包名后，可用 `--list` 查看设备支持的 atrace 类别。命令里的 `sched` 会传给系统采集脚本；省略类别时，解析器会尝试补上 `sched`。要分析 Binder、磁盘或 CPU 频率，先确认相应事件也采到了。设备不支持 Perfetto 时，可用 `simple` 模式单独采应用样本。

### perfetto 与 simple 模式

两种模式在 PC 侧实现、自动选择、系统信息和输出上各有不同，我们逐项对比。

| 项目 | `perfetto` | `simple` |
|---|---|---|
| PC 侧实现 | `PerfettoCapture` 启动 `record_android_trace` 系统采集脚本，随后追加应用样本 | `LiteCapture` 只等待采集结束并写应用样本 |
| 自动选择 | API 28 及以上默认选择 | API 27 及以下默认选择 |
| 系统信息 | 可包含 atrace（Android framework/应用事件）、ftrace（Linux 内核事件）、调度和频率等，取决于 category 与设备权限 | 当前源码没有采系统 trace |
| 输出 | 系统 trace + btrace 样本的 `.pb` | 仅 btrace 样本转换的 `.pb` |
| 诊断能力 | 采到调度事件时可对照 Running、Runnable、阻塞与业务栈样本 | 只能看到 App 方法样本，等待原因容易误判 |

README 把 Android 8.1 写成 `perfetto` 模式的默认分界，但 `Main.getSystemLevelCapture()` 的实现用的是 `SDK_INT >= 28`，也就是 Android 9。API 27 若要显式尝试 `-mode perfetto`，必须在目标设备上验证脚本与 tracing service（系统 trace 服务）。

README 还说 `simple` 模式能带系统 atrace，但 `2ae621f2` 和发布版 3.0.0 的 `LiteCapture` 都只解码应用样本，没有启动 atrace。

### 采集参数一览

采集参数的精确含义和容易踩的坑，我们放在一起看。

| 参数 | 精确含义 | 容易踩的坑 |
|---|---|---|
| `-a` | 包名；App 内只采主进程 | 不能靠包名覆盖同包多进程 |
| `-t` | PC 等待的采集时长，单位秒 | 过长更容易覆盖 ring buffer（容量固定、写满后覆盖旧记录的环形缓冲区）；过短可能漏掉首帧后任务 |
| `-o` | 最终 `.pb` 路径 | 同时保留设备、API、App 版本和场景信息 |
| `-r` | 设置启动采集属性，停止应用进程后启动 Launcher Activity | 多入口时先核对实际启动的 Activity；发布版 3.0.0 不能用 `-launcher` 指定入口 |
| `-m` | ProGuard/R8 混淆映射文件 | 必须与 APK 构建完全匹配；3.0 不再使用 2.0 method mapping |
| `-mode` | 强制 `perfetto` 或 `simple` | perfetto 启动失败时会缺系统文件；simple 没有调度证据 |
| `-sampleInterval` | 同线程普通抓栈请求的间隔门槛，单位为纳秒 | 调小可能增加 CPU 和缓冲区压力；强制请求不受此间隔限制 |
| <code>-maxAppTrace<wbr>BufferSize</code> | ring buffer 可保存的抓栈条数，默认 200000 | 满后旧记录被覆盖；停止时要检查脚本打印的 usage |
| `-waitTraceTimeout` | 等待端侧 dump 完成的秒数，默认 20 | 加大只改变等待时间，不能修复端侧 dump 失败 |
| `-s` | 指定 adb serial（设备序列号） | 由 `Adb.init()` 单独读取并附加到后续 adb 命令；多设备环境应显式指定 |

在 PC 端先认准手里的 JAR。`2ae621f2` 的 `Arguments.Parser` 能解析 `-launcher`，Maven Central 的 3.0.0 JAR 里没有这个分支。可用 `javap -p -c -classpath rhea-trace-processor-3.0.0.jar 'com.bytedance.rheatrace.core.Arguments$Parser'` 对照参数分支。README 中的 `-mainThreadOnly` 在这两处都没有相应的解析逻辑。只看主线程时，可以在解码后筛选；要限制采样本身，需在自有分支实现并验证。

### 在 Perfetto UI 里读 btrace 样本

打开一份合并好的 trace，btrace 样本给出某个 Hook 点附近的 Java 栈，系统轨道则回答线程有没有运行、在哪个 CPU 上运行、为何被唤醒。我们按下面的顺序读：

1. 用用户操作、启动点或手工 trace marker（取值数量有限、名称稳定的时间线标记）圈定问题窗口。
2. 查看 Main thread 与 RenderThread 的 thread state（线程状态）。`Running` 表示正在 CPU 上执行；`Runnable` 表示已经可以运行，却还在等待调度。只有 `Running` 时间才累计 on-CPU 工作。
3. 对照 CPU 轨道和 CPU frequency（运行频率）。多条后台线程同时 `Runnable` 时，主线程慢段可能来自 CPU 竞争。
4. 再展开 btrace 重建的方法栈，看样本是否连续、是否出现 `[unknown]`，以及 buffer 是否覆盖。
5. 若线程进入 `Sleeping` 或 `Uninterruptible Sleep`，继续找 Binder、futex（用户态锁的内核等待机制）、I/O、GC 或唤醒者；缺对应 category 时重新采集。
6. 查渲染问题时，在支持 FrameTimeline 且采到帧数据时，先看这一帧有没有按时完成，再对照 Choreographer、RenderThread 和 SurfaceFlinger/GPU 轨道。btrace 的 Java 栈只到方法层，GPU 何时完成要看系统轨道。

例如，一个重建的方法区间即使很长，也可能只有一小段时间真的在用 CPU。把这个区间与同一线程的 Running 区间取交集，才能估算其 on-CPU 时间。剩下的部分再按线程状态区分等调度和阻塞，别把一次 Binder 等待和它覆盖的 Sleeping 区间加两遍。记录结论时，分别列出墙上时间、on-CPU 时间、线程状态和阻塞依据。

`sched` 事件来自设备的 ftrace，btrace 不自带内核探针。对照 Android 17 的 GKI（Generic Kernel Image，通用内核镜像）时，本文使用 [`android17-6.18-2026-06_r39`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39)。

量产设备仍可能使用厂商分支和不同内核配置。轨道缺失时，应先检查目标设备支持的 category 与 trace 配置。

### 冷启动案例

假设升级后热启动没变，冷启动 P95 却增加了 300 ms。这里的数字只用来演示排查方法。我们用同一台设备、同一种冷启动定义复现问题，在 `perfetto` 模式下预留 10～15 秒作为示例采集窗口，实际以能覆盖启动前后为准，保留 `sched`、CPU 频率和所需的 atrace 类别。

Zygote fork 出应用进程后，`ActivityThread` 从 `bindApplication` 开始把新进程绑定到应用。此时 btrace SDK 还没全部初始化，冷启动前半段必须依赖系统 trace：

| 阶段 | btrace 能提供的证据 | 系统 trace 要补的证据 |
|---|---|---|
| Zygote fork / 进程创建 | SDK 尚未加载，基本没有方法样本 | 进程创建、调度与 CPU frequency |
| `bindApplication` 到 `attachBaseContext()` | 只能覆盖初始化后的部分 | ActivityThread/framework slice 与线程状态 |
| Provider 安装 | 初始化足够早时可见业务/SDK 栈样本 | Binder、I/O、锁等待 |
| `Application.onCreate()` | 方法栈和锁等 Hook 上下文；对象分配监控限已适配的系统 | on-CPU 时间、GC、调度竞争 |
| Activity 创建 | inflate、Fragment、首屏业务栈候选 | 主线程状态与资源读取 |
| 首帧 | Java 提交前的方法候选 | FrameTimeline、RenderThread、SurfaceFlinger |
| 首帧后 | 延迟任务与后台并发 | 主线程是否被后台工作抢占 |

我们先从新旧版本各选几次接近相应 P95 的启动，对照各阶段的时间线。两个分位数相差 300 ms，到了某一次具体启动里，未必找得到一段 300 ms 的慢方法。若 `Application.onCreate()` 的墙上时间增长，主线程却长期处于 Runnable 状态，就先检查后台任务是否在争抢 CPU。只改变后台任务是否开启，重新采集作对照，再决定是否减少启动并发或调整优先级。

若该窗口的 on-CPU 时间也明显增加，多个样本稳定落在同一路径，再检查实际 CPU 工作与相关调用。若样本在同步 I/O 路径，还须分别核对运行和阻塞区间。StrictMode 可以帮我们确认主线程是否触发磁盘或网络访问；判断是否在等存储，还要把线程状态与文件事件、局部计时对齐。

<!-- gracker-diagram: ch17-02-20-cold-start-coverage -->
![SDK初始化前后的冷启动覆盖](../../assets/diagrams/ch17/ch17-02-20-cold-start-coverage.png)

图：SDK 初始化前的进程创建和应用绑定要看系统 trace。初始化后的方法栈可以帮我们选出要验证的调用路径，再用相同条件下的对照实验判断它是否拖慢了启动。

### 列表滑动案例

再看一个例子：列表滑动时连续掉帧。固定 120 Hz 下，显示周期约为 8.33 ms，但主线程未必能用满这段时间。先在 FrameTimeline 上对照预期和实际完成时刻，再看超时帧里做了哪些工作。为了把 btrace 样本对应到列表提交和绑定阶段，专项采集时可以临时加两个标记：

```kotlin
trace("Feed#submitList") {
    adapter.submitList(items)
}

trace("Feed#bindViewHolder") {
    bind(item)
}
```

这些 marker 只标记代码块的实际调用区间：`Feed#submitList` 覆盖提交调用返回前的时间，异步 diff、结果应用和呈现可能在之后。`Feed#bindViewHolder` 覆盖的也只是 bind 这一步，完整显示另计。btrace 在可覆盖的区间补方法栈候选。marker 名里要避开用户 ID、URL 和 item 内容：一旦带上，名称会大量增殖、变成高基数，还可能把隐私数据写入 trace。

读图时按帧逐段处理：

- Main thread 的 `doFrame`/FrameTimeline 是否越过 deadline（这一帧应完成的期限）；`bindViewHolder`、diff、图片解码回调和曝光逻辑是否反复出现在超时窗口。
- RenderThread 是否及时拿到 CPU，还是在同步、提交或等待 buffer。RenderThread 慢和 Java bind 慢是两回事。
- 后台解码、JSON、数据库任务是否同时占满大核；主线程若 Runnable 却不上 CPU，先核实是否有并发竞争。
- 同一操作可以先采 5～10 次作探索，比较卡顿帧与正常帧。单个样本里最长的栈只是线索；要估计尾部分位数或覆盖低频问题，还得评估样本量。

修复后我们用同样的数据集、手势脚本、刷新率和设备复测，并比较 missed frame（未按期限完成的帧）、Main/RenderThread on-CPU 时间和对应方法样本占比。

### 工具怎么搭配

我们把 btrace 和身边几件工具放在一起，按更擅长回答的问题和各自的限制来比。

| 工具 | 更擅长回答的问题 | 主要边界 |
|---|---|---|
| btrace 3.0 | 系统时间线中的 Java 栈候选、锁/wait/park 等 Hook 上下文 | 私有 ART 符号、事件驱动采样、官方初始化只采主进程；固定源码存在 API 37 符号/ABI 风险 |
| `androidx.tracing` / `Trace` | 已知业务区间何时开始、结束 | 需要手工标注，未标注的方法没有语义 |
| Perfetto SDK | 自定义结构化 track event（时间线事件）与应用数据源 | 需要设计 schema（字段结构）和采集策略，不自动生成完整方法栈 |
| Perfetto 系统 trace | 调度、频率、Binder、I/O、FrameTimeline 等全局现场 | 方法语义取决于已有 atrace/SDK marker |
| simpleperf | CPU 热点、采样调用栈、硬件计数器 | 采样结果不等于方法 wall time，Java/JIT（运行时即时编译）符号能力要按设备验证 |
| Android Studio Profiler | 本地交互式 CPU/内存分析 | 工具开销和配置会改变时序，适合可控复现 |
| Matrix Trace Canary 2.x | 对选中方法做编译期 enter/exit 插桩 | 构建插件依赖旧 AGP 接口，插桩开销需在目标构建上测量 |

我们常见的顺序是：先用线上指标或 Macrobenchmark 固定异常场景，再用 Perfetto 系统 trace 判断 CPU、调度、I/O 或渲染方向。需要业务语义时补 `androidx.tracing` / Perfetto SDK，需要方法候选时在受支持的测试系统上用 btrace、Profiler 或 simpleperf。

### Android 17 移植与验收

如果团队决定维护 btrace source fork（从官方源码派生的自有分支），至少要完成下面这些工作：

1. 固定 `btrace@2ae621f2` 与 `platform/art@android-17.0.0_r1`，列出每个 `npth_dlsym`（btrace 自带的动态符号查找）、ShadowHook 和 JNI Hook 在 API 37 上要解析或代理的函数。
2. 按目标 ART 的声明核对 `StackVisitor::WalkStack` 的函数类型，修正不匹配的地方，再更新 btrace 查找时用的 mangled symbol。只在调试用的 AOSP 构建里找到符号还不够。量产设备的 user 系统构建限制了调试权限，要在这样的设备上用关闭调试的 App release 包验证。
3. 对 `StackVisitor` 构造、vptr（指向虚函数表的指针）替换和 2048-byte holder（为私有对象预留的内存）做 ABI、对齐、析构与 inlined frame（被编译器内联的方法帧）测试；私有类布局本身没有稳定承诺。
4. 单独适配或关闭 Java object allocation listener（对象分配监听器）；“API 30+ 使用同一 listener vtable（虚函数表）”这条经验，到 API 37 要重新验证后再用。
5. 用 NDK r28+ 重编 `librheatrace.so` 和 C++ runtime，移除 `npth_dl.c` 的 4 KB 常量，所有映射偏移都按 `getpagesize()` 或 `sysconf(_SC_PAGESIZE)` 返回的运行时 page size 计算。
6. 对最终 APK 中的 `librheatrace.so`、`libc++_shared.so`、ShadowHook 和其他 native 库检查 ELF 加载段对齐，并检查未压缩库的 ZIP 对齐，并在 Android 17 的 `fatal` 模式下关闭 16 KB 兼容后运行。该模式针对 16 KB 不兼容二进制触发立即中止。ART Hook 行为测试要另外安排。
7. 启动后主动采一条已知 Java 栈，断言记录数、栈深、方法名、线程名和时间戳。解析失败必须明确报错。只拿到系统 trace 时，这项验收按失败处理。
8. 覆盖冷启动、前台采集、停止、再次采集、buffer 覆盖、mapping 错配、设备端 dump 超时、adb 中断和多 Launcher 场景。
9. 量化关闭/开启采集时的启动耗时、帧时间、CPU、内存、包体和 crash/ANR（Application Not Responding，应用无响应）。普通请求默认按 1 ms 节流，强制请求仍可能更密集，开销要按场景测量。
10. 只在内部测试包或受控诊断包中使用真实 SDK。当前开源流程依赖 PC、adb 和 App 内 HTTP server；`INTRODUCTION` 中的 online support（线上支持）仍是后续规划。

用 NDK 的 `llvm-objdump` 和 Android SDK Build-Tools 35.0.0 或更高版本的 `zipalign`，分别检查 ELF 加载段和最终 APK 中未压缩的共享库：

```bash
llvm-objdump -p path/to/librheatrace.so | grep LOAD
zipalign -c -P 16 -v 4 app-internal.apk
```

目标 16 KB 对齐的 `LOAD` segment alignment 应至少为 `2**14`，也就是 16384 字节。ZIP 检查要针对最终安装的 APK。这两项检查验证的只是相应 ELF/ZIP 静态对齐，装载和运行条件要另行覆盖。ART 私有符号和 Hook 行为仍要在 API 37 真机或模拟器单独验收。

## Matrix 的插件架构与诊断能力

如果线上用户遇到了卡顿，我们通常拿不到当时的完整 trace。Matrix 让应用按配置收集卡顿、I/O 和资源泄漏等报告。读报告前，先要知道插件在哪个线程、哪个时间窗口里记录了什么。

### 2026 年接入结论

Matrix 是微信团队开源的客户端 APM 框架，提供可选的 plugin（插件）、数据采集器和部分离线分析工具。上传协议、服务端存储、查询、聚合、告警和工单系统，我们接入时要自己建设。

截至 2026-12-23，Maven Central 中 `matrix-android-lib` 的最新正式版仍是 `2.1.0`，元数据更新时间为 2023-03-21。GitHub `master` 顶部提交仍是 2023-07-31 的 README 更新。仓库元数据记录的最后 push 时间是 2024-07-23。提交时间指代码历史中的具体变更，push 时间还可能来自其他分支或标签，两者要分开读。放在一起看，公开维护已经明显放缓。官方 README 只声明 Matrix Gradle 插件可配合 AGP 3.5.0、4.0.0、4.1.0 使用。因此，采用时应更保守：

- 已有 Matrix 项目可以继续维护，但要把自有分支、工具链升级和设备验证视为产品代码的一部分。
- 新项目若采用 AGP 8+，官方 2.1.0 插件要先经过改造才能进构建；运行时模块与构建插件要分开评估。
- 只引入某个运行时模块，也要核对它是否依赖旧系统实现、native hook（在本地代码层改写函数调用入口）或旧版预编译 `.so`。

Matrix 位于应用进程，AOSP 和 `android17-6.18-2026-06_r39` 内核里都没有它的实现。我们查平台侧接口时以 Android 17 / API 37 / `android-17.0.0_r1` 为准；内核基线只在 Perfetto 的调度、锁等待和 I/O 分析里充当系统侧参照。

### 模块与数据来源

我们先看每个模块从哪里取数据、适合回答什么；最右一列是它单独看时还缺的那部分信息。

| 模块 | 观测来源 | 适合回答 | 不能单独证明 |
|---|---|---|---|
| Trace Canary | 编译期方法插桩（修改字节码并加入探针）、`AppMethodBeat`、主线程 Looper（消息循环）与帧回调 | 哪段主线程调用路径耗时、启动阶段分布、FPS（每秒帧数）分桶、部分 ANR（Application Not Responding，应用无响应）现场 | 线程为何没获得 CPU、Binder（Android 跨进程调用机制）对端为何慢、锁由谁长期持有 |
| IO Canary | 对指定 Java 运行库的 `open/read/write/close` 做 PLT hook；替换 `CloseGuard` reporter | 主线程文件 I/O 的路径、Java 栈、次数、大小、耗时；未关闭的 `Closeable` | 任意 native 库或后台线程的全部 I/O；SQL 语句质量 |
| Resource Canary | Activity 销毁后用弱引用重检；可选 Hprof dump/分析 | 哪类 Activity 销毁后长期存活、小比例样本中的引用链 | 所有 Fragment/View 泄漏；一次存活必然是永久泄漏 |
| 重复 Bitmap 分析 | 2.1.0 的 Hprof 命令行工具只在 API 26 以下运行此分析 | 旧版堆中内容重复的像素数组及引用链 | API 26–37 上是否存在重复 Bitmap，或同一张图解码了几次 |
| SQLite Lint | 本章覆盖的系统版本优先评估业务回调 `CUSTOM_NOTIFY` | SQL 规则问题、索引与查询质量风险 | 某次页面卡顿一定由该 SQL 引起 |
| Battery Canary | 线程活动、系统 API 使用和 `HealthStats`（系统累计的进程健康计数）等采样 | WakeLock、Alarm、定位、网络、线程等可疑行为 | 单个行为对应的精确耗电量、系统归因的因果关系 |
| Memory Hook | `alloc/free`（申请/释放 native 内存）的 PLT hook 与 native backtrace（本地调用栈回溯） | native 分配未释放的候选与聚合 | 每个候选一定是泄漏 |
| MemGuard | Matrix 自己实现的 GWP-ASan 风格抽样保护与 PLT hook | 越界访问、use-after-free（释放后使用）、double free（重复释放） | 全量内存安全覆盖；平台 GWP-ASan 已经启用 |
| Pthread Hook | `pthread` 生命周期的 PLT hook | Java/native 线程泄漏候选、32 位进程线程栈裁剪 | 线程业务逻辑是否正确 |
| APK Checker | 构建产物离线扫描 | 包体构成、资源与 native 库问题 | 运行时性能 |

PLT（过程链接表）保存共享库调用外部函数时使用的跳转入口，这里的 hook 就是把入口改到 Matrix 的代理函数。Hprof 是 Java/ART 堆快照，记录某一时刻的对象和引用关系，完整的分配事件时间线不在其中。GWP-ASan 是抽样式 native 内存错误检测思路，常用 guard page（故意设为不可访问的保护页）让越界或释放后访问尽快崩溃并留下现场。

排查数据库问题时，我们先确认 SQLite Lint 有没有收到 SQL。2.1.0 的 [`SqlExecutionCallbackMode`](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-sqlite-lint/matrix-sqlite-lint-android-sdk/src/full/java/com/tencent/sqlitelint/SQLiteLint.java#L187-L203) 注释明确警告，`HOOK` 方式在 Android N 之后会失败。用 `CUSTOM_NOTIFY` 时，先安装目标数据库并启动插件，再由业务代码调用 `notifySqlExecution()`。传入的数据库路径如果和安装时不一致，找不到对应实例，通知会直接返回。IO Canary 能看到数据库文件读写，这条 SQL 本身还是要靠 `CUSTOM_NOTIFY` 由业务代码送进来。

Battery Canary、Memory Hook、MemGuard 和 Pthread Hook 都会增加采样、回调、栈回溯或 Hook 开销，不宜面向全部用户长期启用。要同时使用 MemGuard 和 Memory Hook，先安装 MemGuard。`MemoryHook` 的状态一旦是 `COMMIT_SUCCESS`，再首次安装 MemGuard 就会返回 `false`。为各模块分别设置开关、进程范围和采样比例；对支持按库筛选的 Hook，再限制目标 `.so`，并检查停止后哪些状态已恢复。

### 接入门槛：AGP 兼容性与 16 KB page size

#### 构建插件的 AGP 兼容性

AGP 8.0 删除了整个 `com.android.build.api.transform` 包。Matrix 2.1.0 的构建插件仍依赖以下旧接口：

- `MatrixPlugin` 把 Gradle 中名为 `android` 的 extension（扩展配置对象）强制转换为旧的 `AppExtension`。
- `MatrixTraceCompat` 在 AGP 4.0 及以上的默认分支调用 `MatrixTraceInjection.inject()`。它先通过 `injectTransparentTransform()` 注册旧的 `MatrixTraceTransform`，之后才在 `afterEvaluate` 中判断开关、选择 task 或 transform 注入。切换到 task 模式跳不过这次注册。
- AGP 低于 3.6，或在 4.0 及以上显式选择 legacy 时，插件在 `afterEvaluate` 检查开关，再按变体注入，仍然依赖 `Transform` 和 `TransformTask`。对于 3.6 系列，`MatrixTraceCompat` 会记录不支持该版本的错误。
- `MatrixTraceTransform` 继承的 `Transform` 在 AGP 7.2 就已弃用。它还依赖 AGP 的内部类型 `TransformManager`，这个类没有跨版本兼容保证。
- 插件按应用的构建变体选择注入方式。以没有配置 product flavor 的默认工程为例，`debug` 和 `release` 是两个不同的 variant。走 task injection 时，插件从 `BaseVariant` 取得变体名，用它查找对应的构建任务，再接入自定义任务。这条路径仍依赖 `DexArchiveBuilderTask` 等旧 API，没有改用 Android Components Instrumentation API。

所以，切换到 task injection 仍不足以支持 AGP 8。已有项目可以按维护成本选择：

1. 继续使用官方明确覆盖的旧构建环境，并接受旧工具链的维护代价。
2. 采用持续维护的 fork（基于官方源码继续演进的派生分支），逐项检查它是否已迁到 Android Components API，并在目标 AGP、R8、Kotlin 和动态特性模块上做回归测试。
3. 自己移植插桩器。逐类 ASM（Java 字节码读写库）插桩用 `androidComponents` 下的 Instrumentation API。旧的 `Component.transformClassesWith` 自 AGP 7.2 起也已弃用。确实需要同时分析全部类时，再评估 AGP 7.4 引入的 `Artifacts.forScope()`，这条路径的构建成本更高。

移植必须保留类过滤、忽略方法规则、方法 ID 分配、`methodMapping.txt`、R8 mapping 读取、增量构建，以及 `debug`、`release` 等 variant 的产物隔离。`methodMapping.txt` 保存“整数方法 ID → 方法签名”的映射，R8 mapping 保存混淆前后的名称映射，两份文件承担不同职责。方法 ID 不会天然跨构建保持稳定：若没有正确使用并保存 `baseMethodMapFile`，同一个方法在下一次构建中可能换 ID。

<!-- gracker-diagram: ch17-02-24-matrix-agp -->
![Matrix旧Transform与task模式的依赖](../../assets/diagrams/ch17/ch17-02-24-matrix-agp.png)

图：沿默认分支看注册顺序。等到选择 task 模式时，插件已经调用了 `registerTransform()`。迁移后要用同一构建的插桩字节码和方法映射验证解码结果。

#### 预编译 native 库与 16 KB page size

内存页是内核管理虚拟内存映射的基本单位。Android 15 起，AOSP 支持内存页大小为 16 KB 的设备。Matrix 2.1.0 发布的 Trace Canary AAR 含 2 个 `.so`，IO Canary AAR 含 4 个。我们逐个读取 ELF 程序头，这 6 个文件的 `PT_LOAD` 对齐值都是 4096 字节，低于 16 KB 要求。SQLite Lint、Memory Hook、MemGuard、Pthread Hook、Backtrace 等模块的预编译库要分别检查，这 6 个文件的结果推不到它们身上。

未压缩的 `.so` 还要检查它在最终 APK 里的起始位置。官方建议用 AGP 8.5.1 或更高版本打包；暂时升不了级时，改用压缩库可以避开未压缩库的 ZIP 对齐问题，但不会改变 ELF。AGP 8.0 及以下构建 App Bundle 时，还需在 `gradle.properties` 设置 `android.bundle.enableUncompressedNativeLibs=false`。NDK r28 起默认生成 16 KB 对齐的 ELF，也不会重编项目里已有的 `.so`。所以升级打包工具、迁移 Matrix 插桩器和重编旧库要分别验收。

我们先用 `adb shell getconf PAGE_SIZE` 确认测试设备返回 `16384`。兼容模式可能让部分旧库仍能加载。按[官方 16 KB 测试说明](https://developer.android.com/guide/practices/page-sizes)，Android 17 可在专用测试设备上同时将 `bionic.linker.16kb.app_compat.enabled` 设为 `fatal`、`pm.16kb.app_compat.disabled` 设为 `true`。这是全设备设置，不兼容的二进制会立即中止。再覆盖安装、启动、Hook、停止和异常回调，测试结束后恢复设备配置。

### 接入结构：注册、build 初始化、安装单例、启动

我们先把这几个入口各自的副作用分清。`Matrix.Builder.plugin()` 检查插件 tag，重复就抛出异常，否则把实例加入 `HashSet`；`pluginListener()` 设置接收 `Issue` 的监听器。到了 `builder.build()`，Matrix 被构造出来，lifecycle 和 `ProcessSupervisor` 随之初始化，每个插件的 `plugin.init()` 也在这一步逐个调用。`Matrix.init()` 只负责安装进程内单例，插件要另外启动。`HashSet` 不保证遍历顺序，插件之间有依赖时，我们得显式安排启动顺序。

<!-- gracker-diagram: ch17-02-26-matrix-lifecycle -->
![Matrix build与安装单例的不同副作用](../../assets/diagrams/ch17/ch17-02-26-matrix-lifecycle.png)

图：把防重复检查放在 `build()` 前面。等到 `Matrix.init()` 发现单例已经存在，各插件的初始化可能已经执行过了。

下面的骨架只演示 Matrix 2.1.0 中存在的运行时 API。我们假设调用方已经完成进程筛选，并且构建期 Trace 插桩器已在当前工具链上通过验证：

```java
public final class MatrixInstaller {
    public static synchronized void install(
            Application app,
            IDynamicConfig dynamicConfig) {
        if (Matrix.isInstalled()) {
            return;
        }
        TraceConfig traceConfig = new TraceConfig.Builder()
                .dynamicConfig(dynamicConfig)
                .enableFPS(true)
                .enableEvilMethodTrace(true)
                .enableAnrTrace(true)
                .enableStartup(true)
                .isDebug(false)
                .isDevEnv(false)
                .build();

        TracePlugin tracePlugin = new TracePlugin(traceConfig);
        IOCanaryPlugin ioPlugin = new IOCanaryPlugin(
                new IOConfig.Builder()
                        .dynamicConfig(dynamicConfig)
                        .build());

        Matrix.Builder builder = new Matrix.Builder(app)
                .pluginListener(new DefaultPluginListener(app) {
                    @Override
                    public void onReportIssue(Issue issue) {
                        // 应用自建队列：按允许的字段提取并脱敏后再入队。
                        MatrixReportQueue.enqueue(issue);
                    }
                })
                .plugin(tracePlugin)
                .plugin(ioPlugin);

        Matrix.init(builder.build());
        Matrix.with().startAllPlugins();
    }
}
```

`MatrixReportQueue` 是应用自建的队列。我们在这里不调用 `super.onReportIssue(issue)`，因为 `DefaultPluginListener` 会把整个 `Issue` 交给 `MatrixLog`，其中可能有原始文件路径和调用栈。队列入口应只复制允许上报的字段，脱敏后再保存。

我们把安装器作为主线程上的唯一入口。示例中的锁只保护这个入口。重复调用 `Matrix.init()` 会忽略新实例，却不会撤销 `build()` 的副作用。没通过 `builder.plugin(...)` 注册的实例，`getPluginByClass()` 也找不到。实际接入还要在构造插件前完成进程筛选、采样和实验分组，让 `IDynamicConfig` 返回生效的采集策略。

多进程应用里，每个 `Application` 的配置要按进程分别来写。主进程可开启 Trace。WebView、推送、下载或短命进程只选择能回答该进程问题的模块。还要分别记录“未安装”“安装失败”“已停止”三种状态，这样没有报告时，我们才能分清是没发现问题，还是监控压根没在工作。

### Trace Canary：插桩记录与 Looper 窗口如何配合

构建期的 `MethodCollector` 为选中的方法分配整数 ID，并写出 `methodMapping.txt`。修改后的字节码在方法进入和退出处分别调用 `AppMethodBeat.i(id)` 与 `AppMethodBeat.o(id)`。

运行时的 `AppMethodBeat` 主要向主线程 ring buffer 记录 ID、进出标志和相对时间。这条缓冲区不记录后台线程的方法进出。打包格式使用第 63 位记录进入标志、从第 43 位起编码方法 ID，低 43 位保存相对时间。时间来自缓存的 `uptimeMillis() - sDiffTime`，由更新时间线程与 dispatch 边界更新，不是逐方法读取纳秒时钟。主线程 Looper 每次 dispatch 的开始与结束，则界定了一条消息的分析窗口。

<!-- gracker-diagram: ch17-02-27-method-map-window -->
![方法映射、缓存时钟与消息窗口](../../assets/diagrams/ch17/ch17-02-27-method-map-window.png)

图：先按 Looper 消息窗口取出主线程记录，再用同一构建的映射还原调用树。记录使用缓存的毫秒时间，短方法即使有进出记录，也可能读到相同的时间值。

这条依赖链暴露了两个常见故障。第一，没保存与该 App 构建一一对应的 `methodMapping.txt`，服务端就还原不出可靠的方法名。第二，插桩器失效后，Looper/FPS 信号可能仍然存在，方法树却会缺失。这时先检查目标类的字节码里有没有 `AppMethodBeat.i/o`，再查记录开关和缓冲区覆盖情况。

2.1.0 的报告按 tag 区分。在本章覆盖的 API 26–37 上，`FrameTracer` 走 `FrameMetrics` 路径，`Trace_FPS` 包含帧率和掉帧分桶，`Trace_EvilMethod` 可带 `scene`、`cost`、`stack`、`stackKey` 和 `detail`，`Trace_StartUp` 另有自己的阶段字段。服务端可以按 `tag + type + payload schema version` 选择解析规则，字段结构版本由接入方维护。

看 `Trace_StartUp` 时，我们先确认计时的两端。冷启动起点取自 `ActivityThreadHacker.hackSysHandlerCallback()` 记录的 `uptimeMillis()`，此时进程已经创建。由 Activity 拉起时，`StartupTracer` 在窗口获得焦点时计算耗时，配置了闪屏页还可能等到后续窗口获焦。若没识别为 Activity 拉起，部分分支会把 `firstScreenCost` 清零，改用 `getApplicationCost()`。暖启动分支从符合条件的 `onActivityCreated()` 记到获焦。上报前，`AnalyseTask` 取这段耗时和整理后方法栈中最大 `durTime` 的较大值，写入 `startup_duration`。它和系统从创建进程到首帧呈现的耗时是两回事。

如果 Android 17 上缺启动报告，除了查插桩，还要看 `ActivityThreadHacker.isLaunchActivity()` 有没有识别出启动消息。它反射调用的 [`ClientTransaction.getCallbacks()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/servertransaction/ClientTransaction.java#156) 已弃用，可返回 `null`，且标有 `@UnsupportedAppUsage(maxTargetSdk = Build.VERSION_CODES.UPSIDE_DOWN_CAKE, …)`。平台源码指向 `getTransactionItems()`，这个方法对应用同样算不上公开 SDK。

阈值应按场景配置，别把一个固定毫秒数写成通用标准。卡顿窗口、冷启动、暖启动和 FPS 分桶使用不同信号。逐帧指标和方法插桩各管一段：JankStats/FrameMetrics 适合确认 jank（未按显示节奏完成的慢帧）及当时的界面状态，Trace Canary 的方法树适合解释较长的主线程工作。需要判断调度、锁、Binder 或 I/O 等系统原因时，再转到 Perfetto。

### IO Canary 的覆盖范围

我们先看 2.1.0 的 `io_canary_jni.cc` 代理了哪些入口：它通过 xHook（改写 ELF 函数导入入口的库）尝试代理 `libopenjdkjvm.so`、`libjavacore.so`、`libopenjdk.so` 的 `open`、`open64`、`close` 和 `android_fdsan_close_with_tag`。只有 `libjavacore.so` 分支代理 `read`、`write`，对应符号失败时才分别尝试 `__read_chk`、`__write_chk`。非主线程直接走原函数。因此，主线程打开文件、后台线程读写或关闭时，报告可能缺少读写记录，甚至等不到汇总。

启动和停止都要验证实际效果。`IOCanaryJniBridge.install()` 没有检查 `doHook()` 的布尔返回值。`doUnHook()` 的恢复列表也没有 `android_fdsan_close_with_tag`。我们可以在启用前、启用中和停止后重复同一组受控文件操作，分别检查代理回调和报告；插件状态本身说明不了这些。

跟踪到成功的 `open` 后，收集器按文件描述符保存路径、线程名和当时的 Java 栈。成功的 `read/write` 会更新计数，`opSize` 累加请求字节数，`buffer` 取单次请求的最大值，`opType` 只记首次读写类型。短读时请求字节数会大于实际返回值。`close` 时补上文件大小和打开到关闭的跨度，再把记录送入队列。独立检测线程按配置执行以下检测：

- Main-thread detector（主线程检测器）关注单次很慢或连续读写超过阈值的 I/O。
- Small-buffer detector（小缓冲检测器）按操作次数、平均请求大小和连续读写耗时判断。
- Repeat-read detector（重复读取检测器）在短时间内比较路径、线程、打开文件时的 Java 栈、文件大小和累计请求大小，查找重复读取。

<!-- gracker-diagram: ch17-02-28-io-aggregation -->
![限定IO入口与聚合字段的含义](../../assets/diagrams/ch17/ch17-02-28-io-aggregation.png)

图：一次文件打开到关闭对应一份汇总记录。`cost` 取自 JNI 中的 `rw_cost_us_ / 1000`，是读写调用累计耗时取整后的毫秒值。它不包含两次调用之间的空档，和线程等待存储的时间是两个不同的量。

`Closeable` 泄漏走另一条路径，我们分开看。`CloseGuardHooker` 依赖隐藏接口，反射替换 `dalvik.system.CloseGuard` 的 reporter。`IOCloseLeakDetector` 只接受两个参数且第二个是 `Throwable` 的 `report` 调用，从中提取栈并生成 type 4 的 `Issue`。Android 17 的 [`warnIfOpen()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/dalvik/src/main/java/dalvik/system/CloseGuard.java#346) 也可能只传一条字符串，这条路径不会产生上述报告。2.1.0 的 `IOCanaryCore` 没有为预留的网络 I/O 和 cursor 泄漏常量安装对应检测器。

<!-- gracker-diagram: ch17-02-29-closeguard-state -->
![CloseGuard安装尝试与停止状态](../../assets/diagrams/ch17/ch17-02-29-closeguard-state.png)

图：即使反射失败，`hook()` 也会设置已尝试标记。`unHook()` 尝试恢复原 reporter，却把 enabled 设为 `false`，不会恢复原值。与其他使用者共存时，要分别验证失败重试和停止后的状态。

Perfetto 与 IO Canary 给我们的信息不同。数据源和权限允许时，Perfetto 能显示调度、I/O、文件描述符或系统调用线索；Matrix 报告保留的是应用层路径、Java 栈以及一次文件生命周期内的聚合字段。一次主线程 I/O 报告我们按以下顺序读：

1. 先看 `thread` 和接入层补充的 `scene`。这类 IO 报告经过异步检测，报告时间和主线程执行 `read` 的时刻是两回事。与 Perfetto 对齐时，另找同一操作的区间标记。
2. 先看 `type`，再读 `repeat`。type 1 用它记录触发条件：`1` 表示单次读写超阈值，`2` 表示连续读写超阈值，`3` 表示两者都命中。type 2 要结合 `op`、`opSize` 和 `buffer` 判断小块读写；只有 type 3 的 `repeat` 才是重复读取计数。
3. 从 Java 栈找到调用入口，同时记住这份栈取自 `open` 时刻，和每次 `read/write` 的精确栈是两回事。
4. 在 Perfetto 中检查相同窗口内主线程是在运行、等待 I/O、等待锁、等待 Binder，还是因调度压力未及时运行。
5. 若路径属于 SQLite，转去检查 SQL、索引、事务和 SQLite Lint 结果；文件路径本身指不出哪条 SQL 有问题。

上报的内容里，我们剔除原始私有目录、数据库名、账号、URL query（问号后的查询参数）和缓存 key。受控的路径类型与稳定哈希通常已经足够聚合同类问题。原始路径只留在用户授权的本地调试或受限的小比例测试环境。

### Resource Canary：Activity 观察与 Hprof 分析

`ActivityRefWatcher` 在 Activity 销毁后保存弱引用，后台任务按间隔请求 GC 并检查对象。默认配置下，连续 10 次检查仍存活才交给泄漏处理器。这个阈值可动态配置。处理器返回 `true`，观察器就移除这个候选；返回 `false`，仍可能继续检查。请求 GC 不保证对象立即回收；达到阈值也只是把它交给处理器，是否永久泄漏还要另行判断。

如果第一次检查就触发了处理器，先查 `getDetectDebugger()`。它为 `true` 时会跳过次数门槛。2.1.0 的 `ResourceConfig.Builder.setDetectDebuger(boolean)` 忽略传入值，即使传 `false` 也会把开关设为 `true`。需要默认行为时，不要调用这个 setter。

2.1.0 默认用 `MANUAL_DUMP`，我们别按名字推断它只发通知。`ManualDumpProcessor` 再次确认对象仍存活且没有静音时，会尝试生成并分析堆快照，再按结果决定是否通知。`NO_DUMP`、`AUTO_DUMP`、`SILENCE_ANALYSE` 分别用于只报告、自动生成堆快照、熄屏后生成并分析快照。fork 模式借助子进程生成或分析快照，仍有暂停和磁盘开销。判断它能否工作，要从 `ActivityRefWatcher` 的默认工厂往下看：

- `FORK_DUMP` 和 `LAZY_FORK_ANALYZE` 先报告疑似泄漏。设备 API 高于 `FORK_DUMP_SUPPORTED_API_GUARD`（31）时，两者都在生成快照前返回 `false`，后者还报告 `ERR_UNSUPPORTED_API`。因此在 Android 17 上看到 `LEAK_FOUND`，也可能根本没有 Hprof 文件。
- `FORK_ANALYSE` 实际选中 `NativeForkAnalyzeProcessor`。它调用 `MemoryUtil.dumpAndAnalyze()`，另一个类 `ForkAnalyseProcessor` 里的 API 31 判断是那个类自己的，套不到这里。底层仍依赖 ART 私有符号。2.1.0 发布说明只提到 ResourcePlugin 兼容 API 31；在 API 37 上要分别确认初始化、生成快照、分析结果和失败回调。

生产环境里，我们可以把发现和分析分开：

- 面向全部样本的统计只上报 Activity 类名、进程、版本、次数、ref key、dump mode 和分析状态。
- Hprof 只在受控设备、充电/空闲条件或内部测试中生成；设置目录配额、超时和 LRU（Least Recently Used，优先清理最久未使用文件）清理策略。
- 上传前评估对象数据的隐私风险。Hprof 可能含用户输入、登录 token、URL 和业务对象。
- Fragment、View、listener 等引用问题，可在本地用 LeakCanary 或 heap analyzer 补足引用链；Resource Canary 的 watcher 入口以 Activity 为中心。

<!-- gracker-diagram: ch17-02-30-activity-to-hprof -->
![Activity弱引用复检与堆分析分离](../../assets/diagrams/ch17/ch17-02-30-activity-to-hprof.png)

图：默认的 10 次是交给处理器的门槛。排查没有 Hprof 的情况，先看处理器和系统版本，再查目录配额、超时与清理记录。

重复 Bitmap 分析还有一个容易漏掉的限制。`matrix-resource-canary-analyzer-cli` 的 [`CLIMain.analyzeAndStoreResult()`](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-analyzer-cli/src/main/java/com/tencent/matrix/resource/analyzer/CLIMain.java#L286-L300) 先分析 Activity 引用链，只有 `sdkVersion < 26` 才调用 `DuplicatedBitmapAnalyzer` 比较 `mBuffer`。本章覆盖的 Android 8–17 都会跳过这一步，所以结果里没有重复项，图片缓存是否有问题还得另查。要查同一张图是否重复解码，我们回到解码入口，结合缓存命中、尺寸、变换参数和生命周期做对照。

### Battery、Memory Hook、MemGuard 与 Pthread Hook

这些模块靠近系统 API 或 native 分配/线程路径，我们启用前应先写出假设和退出条件。

| 模块 | 建议的启用范围 | 关键风险与校验 |
|---|---|---|
| Battery Canary | 低比例样本、后台行为异常的版本、专项实验 | 观察行为不等于精确能耗归因；优先对照 Perfetto、`dumpsys batterystats` 与复现实验。旧的 Batterystats 报告也可用 Battery Historian 查看 |
| Memory Hook | 指定进程与指定 `.so`，短时采集 | alloc/free hook 和回溯有成本；检查未释放聚合能否稳定复现 |
| MemGuard | 内部设备或小比例用户，限定目标 `.so` 与分配尺寸 | 抽样覆盖、guard page 的额外内存、潜在对齐影响；Memory Hook 提交成功后不能再首次安装 MemGuard |
| Pthread Hook | 线程数量异常增长或 32 位虚拟地址空间专项 | pthread hook 兼容性、缩小线程栈对深层调用的影响、停止 hook 后状态 |

Matrix MemGuard 借用了 GWP-ASan 的抽样保护思路。它可以用正则表达式选择目标库，还能限制最大分配尺寸、最大受保护分配数和最大跳过分配数。没有报告时，先确认模块已安装、目标库匹配、分配落在采样范围内。Android 平台自带的 GWP-ASan 是否启用，要另查平台配置。

### 报告入库的稳定协议

我们沿 `Plugin.onDetectIssue()` 到监听器这条路径看 `Issue`：它有 `type`、`tag`、`key`、`content` 和 `plugin` 五个实例字段，基类会给 `content` 加上 `process` 和 `time`，也会写入非空的 tag 和非零的 type。`time` 取自报告时的 `System.currentTimeMillis()`，既不是事件起点，和 Perfetto 的 `ts` 直接相减也得不出有意义的结果。需要精确对齐时，接入方还要记录事件窗口和时钟来源。

我们建议用带版本号的协议封装各插件的报告，关联应用版本、构建、采样策略、隐私级别和上传状态。下面是可选的字段设计：

| 字段 | 用途 |
|---|---|
| `schema_version` | 标识字段结构与解析规则版本，避免用新代码误读旧 payload |
| `matrix_version` / `matrix_fork_revision` | 定位官方版本，以及派生分支所用的准确提交 |
| `issue_tag` / `issue_type` | 保留 Matrix 原始路由信息 |
| `process_name` / `thread_name` / `tid` | 区分进程、线程名和系统线程 ID |
| `scene` / `page` | 业务入口 |
| `duration_ms` | 接入层统一时间单位，并保留原字段 |
| `stack_signature` | 去除地址和动态 ID 后，用于聚合同类栈的稳定摘要 |
| `app_build_id` | 关联 APK、R8 mapping 和 native symbols（native 调试符号文件） |
| `method_map_id` | 关联 Trace `methodMapping.txt` |
| `sample_policy_id` | 解释样本如何被选中 |
| `payload_object_id` | 大栈、Hprof 或 dump 文件在独立对象存储中的索引 |
| `privacy_class` | 路径、URL、对象数据的处理规则 |

下面是一条自建平台的合成示例，数值只作示意。这里从 `Issue` 读取 `type`，即使它为 0、`content` 中没有对应键，也保留这个值：

```json
{
  "schema_version": 3,
  "matrix_version": "2.1.0+company.12",
  "issue_tag": "Trace_EvilMethod",
  "issue_type": 0,
  "process_name": "com.example.app",
  "thread_name": "main",
  "scene": "HomeActivity",
  "duration_ms": 1280,
  "stack_signature": "sha256:77c0...",
  "app_build_id": "8.3.0-370412-release",
  "method_map_id": "sha256:aa91...",
  "sample_policy_id": "trace-prod-2026-07",
  "payload_object_id": "matrix/trace/2026/07/25/0001",
  "privacy_class": "internal-pseudonymized"
}
```

服务端收到它后，要按 `app_build_id + method_map_id` 找到同一构建的映射文件，再解码 Matrix 的整数方法栈。`stack_signature` 只用于聚合同类样本，要还原细节还得回到原始栈。`sample_policy_id` 记录样本选择规则。总体发生率还需要相同窗口的合格人群或机会数分母，并解释未采样、采集失败和上传丢失。

下面是 type 3 的合成示例，只展示 IO 相关字段。路径先分类、脱敏，`op_count` 对应 `op`，`max_buffer_bytes` 对应 `buffer`，`repeat_count` 对应 `repeat`。2.1.0 已在 JNI 中把 `cost` 换算成毫秒，写入 `cost_ms` 时不要再除以 1000。

```json
{
  "issue_tag": "io",
  "issue_type": 3,
  "process_name": "com.example.app",
  "thread_name": "main",
  "scene": "ColdStart",
  "path_type": "shared_prefs",
  "path_hash": "sha256:8d31...",
  "op_type": "read",
  "op_count": 42,
  "op_size_bytes": 5376,
  "max_buffer_bytes": 128,
  "cost_ms": 86,
  "repeat_count": 6
}
```

这组示例字段提示我们去查冷启动时对同类文件的反复小块读取。`86 ms` 是这份汇总记录中的读写累计耗时：磁盘等待要另算，乘上 `repeat_count` 也推不出整段启动耗时。是否应该增大缓冲区，要结合调用栈、缓存策略和系统时间线判断。

### 从 Matrix 样本到系统时间线

Matrix 给出应用侧的方法、场景和文件路径。只有同一次复现、能对齐时间窗口时，我们才能直接拿 Perfetto 的系统事件解释这份报告。即使两个区间重叠，也要分清线程当时在做什么：

- 慢方法的 wall time 很长，但 CPU time 很短：检查锁、Binder、I/O 和调度等待。
- wall time 与 CPU time 都长：查看 CPU 频点、核心分配、同机并发负载和方法内部工作量。
- Matrix 报主线程 I/O：核对系统调用或 I/O 事件是否与该窗口重合，同时检查 page fault（缺页处理）、锁和 Binder。
- 启动慢：先把 `Trace_StartUp` 的计时窗口与系统的进程创建、`bindApplication`、ContentProvider、`Application`、Activity launch 和首帧对齐。重点看 Matrix 开始计时前花了多久，以及窗口获焦和首帧呈现相差多久。
- ANR：Matrix 的主线程栈只是一个观察点；还要查看 Binder 对端、锁持有线程、CPU 饥饿（线程长时间拿不到 CPU）、系统服务与平台保存的 ANR trace。

Perfetto 复现不到线上样本时，我们保留 Matrix 的 scene、构建 ID、设备、进程、发生时间和实验分组，再从相同入口制造可比较样本。即使两份调用栈相似，也要控制输入和环境，做单变量对照后再判断慢因。

### 上线前检查表

- [ ] 注明使用的是官方 2.1.0 还是派生版本。使用派生版本时，记录提交和每个补丁的维护人。
- [ ] 当前 AGP、Gradle、Kotlin、R8、Java、动态特性模块和增量构建均有 CI（持续集成）回归覆盖。
- [ ] Trace 插桩失败会让构建失败或产生显式诊断，不会静默发布空方法栈。
- [ ] 每个 release 的 APK/AAB、R8 mapping、`methodMapping.txt`、native symbols 可由同一 `app_build_id` 找回。
- [ ] 检查所有 Matrix `.so` 的 ELF 加载段对齐和最终 APK 中未压缩库的 ZIP 对齐，在 Android 17 的 16 KB 设备上关闭兼容模式复测。
- [ ] hook 模块覆盖安装、启用、禁用、重复初始化、异常回调、进程退出和版本回滚。
- [ ] 各进程的模块允许列表明确；WebView、推送、下载和短命进程没有继承主进程配置。
- [ ] 插桩方法数、APK 体积、冷/热启动、帧耗时、CPU、内存、线程数和耗电有对照实验。
- [ ] 本地队列有条数、字节数、文件数和保留时长上限；上传失败不会制造新的主线程 I/O。
- [ ] 路径、SQL、URL、Hprof、native dump 与日志按隐私等级裁剪、哈希、加密和授权。
- [ ] 每个模块有远程停止方式，并验证停止后 hook、listener、线程和文件状态。
- [ ] 后端区分“无问题”“未采样”“安装失败”“采集被关闭”“上传失败”。

### 源码与版本依据

- [Matrix v2.1.0 release](https://github.com/Tencent/matrix/releases/tag/v2.1.0)
- [Matrix `master` 顶部提交（2023-07-31）](https://github.com/Tencent/matrix/commit/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7)
- [Matrix 仓库元数据](https://api.github.com/repos/Tencent/matrix)
- [Maven Central: matrix-android-lib metadata](https://repo1.maven.org/maven2/com/tencent/matrix/matrix-android-lib/maven-metadata.xml)
- [Maven Central 主镜像：matrix-android-lib metadata](https://repo.maven.apache.org/maven2/com/tencent/matrix/matrix-android-lib/maven-metadata.xml)
- [Matrix README（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/README.md)
- [Matrix.java（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-android-lib/src/main/java/com/tencent/matrix/Matrix.java)
- [Issue.java（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-android-lib/src/main/java/com/tencent/matrix/report/Issue.java)
- [Plugin.java：报告字段](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-android-lib/src/main/java/com/tencent/matrix/plugin/Plugin.java#L64-L88)
- [DefaultPluginListener.java：默认日志](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-android-lib/src/main/java/com/tencent/matrix/plugin/DefaultPluginListener.java#L58-L60)
- [MatrixPlugin.kt（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-gradle-plugin/src/main/kotlin/com/tencent/matrix/plugin/MatrixPlugin.kt)
- [MatrixTraceInjection.kt（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-gradle-plugin/src/main/kotlin/com/tencent/matrix/plugin/trace/MatrixTraceInjection.kt)
- [MatrixTraceCompat.kt：分支选择](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-gradle-plugin/src/main/kotlin/com/tencent/matrix/plugin/compat/MatrixTraceCompat.kt#L47-L62)
- [legacy 注入路径](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-gradle-plugin/src/main/kotlin/com/tencent/matrix/plugin/transform/MatrixTraceLegacyTransform.kt)
- [AppMethodBeat.java（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/core/AppMethodBeat.java)
- [ActivityThreadHacker.java：启动计时起点](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/hacker/ActivityThreadHacker.java#L64-L75)
- [StartupTracer.java：焦点与上报](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/tracer/StartupTracer.java#L122-L186)
- [启动耗时写入报告](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/tracer/StartupTracer.java#L266-L302)
- [方法栈耗时取值](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-trace-canary/src/main/java/com/tencent/matrix/trace/util/TraceDataUtils.java#L220-L235)
- [IO Canary native hook（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-io-canary/src/main/cpp/io_canary_jni.cc)
- [IOInfoCollector：读写累计](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-io-canary/src/main/cpp/core/io_info_collector.cc#L90-L125)
- [主线程 I/O 条件位](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-io-canary/src/main/cpp/detector/main_thread_detector.cc#L35-L48)
- [重复读取计数](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-io-canary/src/main/cpp/detector/repeat_read_detector.cc#L83-L106)
- [CloseGuard 的回调参数](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-io-canary/src/main/java/com/tencent/matrix/iocanary/detect/IOCloseLeakDetector.java#L46-L76)
- [ActivityRefWatcher.java（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-android/src/main/java/com/tencent/matrix/resource/watcher/ActivityRefWatcher.java)
- [ResourceConfig.java（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-android/src/main/java/com/tencent/matrix/resource/config/ResourceConfig.java)
- [默认模式的堆分析入口](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-android/src/main/java/com/tencent/matrix/resource/processor/ManualDumpProcessor.java#L53-L80)
- [ForkDumpProcessor 的版本判断](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-android/src/main/java/com/tencent/matrix/resource/processor/ForkDumpProcessor.java#L32-L38)
- [LazyForkAnalyzeProcessor 的版本判断](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-android/src/main/java/com/tencent/matrix/resource/processor/LazyForkAnalyzeProcessor.java#L115-L126)
- [NativeForkAnalyzeProcessor 的实际调用](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-resource-canary/matrix-resource-canary-android/src/main/java/com/tencent/matrix/resource/processor/NativeForkAnalyzeProcessor.kt#L198-L221)
- [MemGuard.java（v2.1.0）](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-memguard/src/main/java/com/tencent/matrix/memguard/MemGuard.java)
- [Android Gradle plugin API updates](https://developer.android.com/build/releases/gradle-plugin-api-updates)
- [Android 16 KB page size compatibility](https://developer.android.com/guide/practices/page-sizes)
- [AOSP Android 17 平台标签](https://android.googlesource.com/platform/build/+/refs/tags/android-17.0.0_r1)
- [Android 17 common kernel `r39` 标签](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39)

## 参考资料

- [AndroidX Tracing release notes](https://developer.android.com/jetpack/androidx/releases/tracing)
- [Google Maven：AndroidX Tracing metadata](https://dl.google.com/android/maven2/androidx/tracing/tracing/maven-metadata.xml)
- [Android custom trace events](https://developer.android.com/topic/performance/tracing/custom-events)
- [AndroidX 进程内 tracing 与自动初始化](https://developer.android.com/topic/performance/tracing/in-process-tracing)
- [ListAdapter.submitList 与提交回调](https://developer.android.com/reference/androidx/recyclerview/widget/ListAdapter)
- [Perfetto：ATrace 采集配置](https://perfetto.dev/docs/data-sources/atrace)
- [Perfetto：调度与唤醒](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [PerfettoSQL 表与字段](https://perfetto.dev/docs/analysis/sql-tables)
- [AndroidX Tracing API reference](https://developer.android.com/reference/androidx/tracing/package-summary)
- [Android 17 `android.os.Trace`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Trace.java)
- [Android 17 `android_os_Trace.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Trace.cpp)
- [`tracing-android:2.0.0` AAR](https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-android/2.0.0/tracing-android-2.0.0.aar)
- [`tracing-android:2.0.0` sources](https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-android/2.0.0/tracing-android-2.0.0-sources.jar)
- [`tracing-android:1.3.0` AAR](https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-android/1.3.0/tracing-android-1.3.0.aar)
- [`tracing-android:1.3.0` sources](https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-android/1.3.0/tracing-android-1.3.0-sources.jar)
- [`tracing-android:2.0.0-beta01` AAR](https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-android/2.0.0-beta01/tracing-android-2.0.0-beta01.aar)
- [`tracing-android:2.0.0-beta01` sources](https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-android/2.0.0-beta01/tracing-android-2.0.0-beta01-sources.jar)
- [AndroidX Benchmark release notes](https://developer.android.com/jetpack/androidx/releases/benchmark)
- [`tracing-wire-android:2.0.0` 初始化与输出实现](https://dl.google.com/dl/android/maven2/androidx/tracing/tracing-wire-android/2.0.0/tracing-wire-android-2.0.0-sources.jar)
- [`benchmark-macro:1.5.0` 的 `Macrobenchmark.kt`](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar)
- [`benchmark-macro:1.4.1` 的 `Metric.kt`](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar)
- [`TraceSectionMetric` API reference](https://developer.android.com/reference/androidx/benchmark/macro/TraceSectionMetric)
- [NDK tracing API](https://developer.android.com/ndk/reference/group/tracing)
- [Macrobenchmark metrics](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
- [JankStats](https://developer.android.com/topic/performance/jankstats)
- [Batterystats 与 Battery Historian](https://developer.android.com/topic/performance/power/setup-battery-historian)
- [`tracing-perfetto:1.0.1` 的 `PerfettoSdkTrace.kt`](https://dl.google.com/android/maven2/androidx/tracing/tracing-perfetto/1.0.1/tracing-perfetto-1.0.1-sources.jar)

- [btrace `v3.1.0` 固定源码](https://github.com/bytedance/btrace/tree/2ae621f2d84ad54b2811d675d86ba2815006adb3)
- [btrace v3.1.0 release](https://github.com/bytedance/btrace/releases/tag/v3.1.0)
- [Maven Central：`rhea-inhouse` 元数据](https://repo.maven.apache.org/maven2/com/bytedance/btrace/rhea-inhouse/maven-metadata.xml)
- [`rhea-inhouse:3.0.1-alpha01` AAR](https://repo.maven.apache.org/maven2/com/bytedance/btrace/rhea-inhouse/3.0.1-alpha01/rhea-inhouse-3.0.1-alpha01.aar)
- [btrace 3.0 Android README 与已知问题](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/README.zh-CN.md)
- [btrace 3.0 同步抓栈与动态 Hook 设计](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/INTRODUCTION.zh-CN.MD)
- [Android 子工程版本与 Maven 坐标](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/gradle.properties)
- [Android 子工程 SDK/NDK 配置](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/build.gradle)
- [App 侧采样默认值](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-library/rhea-inhouse/src/main/java/com/bytedance/rheatrace/trace/sampling/SamplingConfig.java)
- [采样配置与对象分配开关](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-library/rhea-inhouse/src/main/java/com/bytedance/rheatrace/trace/sampling/SamplingConfigCreator.java#L24-L37)
- [停止与导出回调](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-library/rhea-inhouse/src/main/java/com/bytedance/rheatrace/TraceManager.java#L100-L126)
- [btrace `StackVisitor.cpp` 私有 ART 符号](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-library/rhea-inhouse/src/main/cpp/sampling/StackVisitor.cpp)
- [btrace `npth_dl.c` 的 4 KB ELF 映射假设](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-library/rhea-inhouse/src/main/cpp/utils/npth_dl.c)
- [PC 侧 `perfetto` / `simple` 默认选择](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-tool/rhea-trace-processor/src/main/java/com/bytedance/rheatrace/Main.java)
- [PC 参数解析实现](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-tool/rhea-trace-processor/src/main/java/com/bytedance/rheatrace/core/Arguments.java)
- [`LiteCapture` 的 simple 模式实现](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-tool/rhea-trace-processor/src/main/java/com/bytedance/rheatrace/lite/LiteCapture.java)
- [Android 17 ART `stack.h`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/stack.h)
- [Android 17 ART `stack.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/stack.cc)
- [抓栈请求、节流与写入条件](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-library/rhea-inhouse/src/main/cpp/sampling/SamplingCollector.cpp#L64-L111)
- [等待 GC 后的强制请求](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-library/rhea-inhouse/src/main/cpp/trace/TraceGC.cpp#L25-L31)
- [样本解码与空记录](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-tool/rhea-trace-processor/src/main/java/com/bytedance/rheatrace/trace/SamplingTraceDecoder.java#L43-L63)
- [系统 trace 与应用样本合并](https://github.com/bytedance/btrace/blob/2ae621f2d84ad54b2811d675d86ba2815006adb3/btrace-android/rhea-tool/rhea-trace-processor/src/main/java/com/bytedance/rheatrace/perfetto/PerfettoCapture.java#L111-L125)
- [Perfetto Android tracing quickstart](https://perfetto.dev/docs/quickstart/android-tracing)
- [Perfetto：用 FrameTimeline 对照帧的预期与实际时间](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android 16 KB page-size 兼容指南](https://developer.android.com/guide/practices/page-sizes)
