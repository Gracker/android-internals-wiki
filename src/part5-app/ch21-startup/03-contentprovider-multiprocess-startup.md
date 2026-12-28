---
title: ContentProvider 与多进程启动治理
chapter: '21.3'
section: '21.3'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-28'
last_body_apply_at: '2026-12-28'
last_source_verified_at: '2026-12-28'
last_idle_audit_at: '2026-12-27'
last_verified_against: AOSP android-17.0.0_r1 (Provider binding, StrictMode, Zygote, WebView, Binder, process start records), Android Developers API and startup guides, Perfetto FrameTimeline, AndroidX Startup 1.2.0 sources
confidence: medium-high
sources:
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/app/ActivityThread.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/content/ContentProvider.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/services/core/java/com/android/server/am/ContentProviderRecord.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/view/ViewTreeObserver.java
- type: official
  path: https://developer.android.com/topic/libraries/app-startup
- type: official
  path: https://developer.android.com/guide/topics/manifest/provider-element
- type: official
  path: https://developer.android.com/guide/topics/providers/content-provider-basics
- type: official
  path: https://developer.android.com/privacy-and-security/direct-boot
- type: aosp
  path: androidx.startup:startup-runtime:1.2.0 AppInitializer.java / InitializationProvider.java
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - CPU 优化（下）：减少 CPU 闲置时刻和等待，提升利用率.md
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/os/StrictMode.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/os/ZygoteProcess.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/services/core/java/com/android/server/am/ContentProviderHelper.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/services/core/java/com/android/server/am/ProcessList.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/services/core/java/com/android/server/am/AppStartInfoTracker.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/app/ApplicationStartInfo.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/app/ActivityManager.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/content/Context.java
- type: aosp
  path: AOSP android-17.0.0_r1 frameworks/base/core/java/android/os/IBinder.java
- type: official
  path: https://developer.android.com/reference/android/content/ContentProvider
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/startup
- type: official
  path: https://developer.android.com/guide/topics/manifest/service-element
- type: official
  path: https://developer.android.com/develop/background-work/services/bound-services
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/service-types
- type: official
  path: https://developer.android.com/build/manage-manifests
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/benchmark/macro/StartupTimingMetric
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationStartInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/reference/android/webkit/WebView
- type: official
  path: https://developer.android.com/reference/android/content/Context
- type: official
  path: https://developer.android.com/reference/android/content/ServiceConnection
- type: official
  path: https://developer.android.com/topic/performance/memory-management
- type: official
  path: https://developer.android.com/guide/components/processes-and-threads
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 虚拟内存优化(上):线程+多进程优化.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 原理:重新认识应用的速度优化.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - CPU 优化(上):合理使用线程池,提升 CPU 利用率.md
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 任务调度优化:线程+CPU,提升任务调度优先级.md
tags:
- contentprovider
- startup
- sdk-init
- app-startup
- multiprocess
- process-priority
- ipc
related_chapters:
- '21.1'
- '21.2'
- '1.15'
- '1.1'
- '5.3'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch21-startup/03-contentprovider-optimization.md
- src/part5-app/ch21-startup/07-multiprocess-startup.md
---

# ContentProvider 与多进程启动治理

从 `Application.onCreate()` 第一行开始计时，会漏掉进程绑定时已经执行的 `ContentProvider.onCreate()`。如果几个进程都要初始化同一个 SDK，这笔开销还可能重复出现。我们分两条线治理：Provider 一侧核对安装顺序、权限、依赖和最终 Manifest；多进程一侧为每个进程建立独立初始化清单，并把跨进程能力设计成可超时、可重连的异步接口。

> 源码基线：AOSP `android-17.0.0_r1`，Android 17 / API 37；App Startup 固定到 1.2.0，即 2026-12-27 查证时的最新稳定版。

## Provider 安装顺序、依赖与延迟方案

### 范围

在本文关心的场景里，ContentProvider 常见于两类用途：通过 `content://` URI 提供结构化数据，或借系统自动创建组件的时机完成“零代码接入”初始化。我们聚焦后一类及其启动成本；数据增删改查、承载部分游标结果的 `CursorWindow`，以及 Provider 响应超时引发的 ANR（应用无响应），都放到本文之外。

### 1. Provider 为什么早于 `Application.onCreate()`

#### 1.1 进程绑定时的调用顺序

我们先看应用进程主线程在 [`ActivityThread.handleBindApplication()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java) 中的关键顺序：

```text
创建并 attach Application
        ↓
installContentProviders(app, data.providers)
        ↓
Instrumentation.onCreate(...)
        ↓
Instrumentation.callApplicationOnCreate(app)
```

图中的 attach 是把新建的 `Application` 关联到它的基础 `Context`。在运行核心系统服务的 `system_server` 进程里，`ContentProviderHelper` 按进程名和 UID 查询 Provider，`ActivityManagerService` 再通过 `bindApplication()` 把列表交给应用进程。图中的 `data.providers` 就是这份列表。要找某个 Provider 的声明进程，先看最终 Manifest 中它自己的 `android:process`，没写就看 `<application>` 的默认进程。

上面这条顺序对应的是普通绑定、且列表里有 Provider 的情况：`restrictedBackupMode` 下会跳过安装，空列表同样跳过安装。另外，这个时点装好的只是列表里的那一批，后续动态获取 Provider 时还可能发生额外安装。

`installContentProviders()` 对列表逐个调用 `installProvider()`。本地 Provider 的关键路径是：


1. 通过应用的 `AppComponentFactory` 实例化 Provider 类，这个工厂负责替系统创建应用组件；
2. 调用 `ContentProvider.attachInfo(...)`；
3. `attachInfo(...)` 内设置权限、authority 等信息——authority 是 `content://` URI 中定位 Provider 的唯一名称；
4. 在承载该 Provider 的进程主线程调用 `ContentProvider.onCreate()`；
5. 把已安装的 `ContentProviderHolder` 汇总起来，一次调用 `publishContentProviders(...)` 发布给 `system_server`；holder 是框架传递 Provider 信息和 Binder 接口的记录对象。

逐个累加的是类加载、实例化和 `attachInfo()` 的耗时，`onCreate()` 已经算在 `attachInfo()` 里了。发布则只需一次 Binder 调用。假设客户端等的是列表里第一个 Provider，即便它的 `onCreate()` 已经返回，后面几个 Provider 没装完，这一批也还没发布。

<!-- gracker-diagram: a224-02-batch-publish -->
![逐个实例化与初始化，当前批次 holder 一次发布](../../assets/diagrams/ch21/a224-02-batch-publish.png)

图：Provider 类加载和同步入口逐个累积；publishContentProviders 一次发布当前批次全部 holder。

#### 1.2 初始化顺序

同一进程中、未启用 `android:multiprocess` 的 Provider 可以用 `android:initOrder` 声明相对实例化顺序，数值高的先初始化。这个属性能声明的只有静态先后关系，再多的它管不了：

- `onCreate()` 依旧同步执行；
- 初始化的完成、失败与降级，无从表达；
- 跨进程依赖不在它的管辖范围内；
- 各 Provider 自身的工作量也压不短；
- Manifest 中元素的书写顺序同样当不成依赖契约。

所以完整的任务依赖要到别处表达：用 App Startup 的同步依赖图，或 [启动框架设计与任务编排](02-startup-task-lazy-concurrency.md)中的显式任务框架。

#### 1.3 App 埋点为什么容易漏掉

比如把一段同步初始化从 `Application.onCreate()` 搬到 Provider，前者的埋点就少算了这段时间，用户却可能还得等它执行完才能看到首帧。

我们用 Macrobenchmark 的 `StartupTimingMetric` 对比两次构建，从系统收到启动 Intent 开始计时。TTID 看目标 Activity 的首帧，系统会自动记录。TTFD 要看主要内容何时可用，这个时点得由应用告诉系统。View 页面可在内容绘制完成且能交互时调用 `reportFullyDrawn()`；Compose 页面按加载条件用 `ReportDrawnWhen` 或 `ReportDrawnAfter`。如果在系统检测到首帧前就上报，系统记录的 TTFD 会和 TTID 相同。两组构建要用同一个可用条件，否则没法比较。

Macrobenchmark 的 `timeToFullDisplayMs` 计到包含上报信号的那一帧或其后第一帧渲染完成。API 29 之前可能拿不到这项指标。要找出哪段初始化影响了这个时间，再看 Perfetto 系统 Trace 的 Android App Startups 区间，用自定义 slice 拆分自有 Provider。slice 是 Trace 上带开始、结束时间的命名区间。

### 2. 启动成本从哪里来

Provider 框架本身只占成本的一部分。我们把一次自动初始化拆成四层来看：

| 层次 | 常见工作 | 需要的证据 |
| --- | --- | --- |
| 组件固定成本 | 类加载、构造、`attachInfo()` 中的权限与 authority 设置、注册 | 框架/应用主线程 Trace，单独看其中的 `onCreate()` |
| `onCreate()` 负载 | 文件、数据库、反射、SDK 初始化、原生 `.so` 库加载 | 自定义 slice、方法栈、I/O |
| 资源竞争 | 后台工作线程争用 CPU/I/O、锁、Binder 等待、垃圾回收 | 调度事件、线程状态、Binder、GC |
| 进程成本 | 远端 Provider 触发承载进程启动与发布 | `system_server` 和两个应用进程的 Trace |

对照这四层时，有几个容易误判的地方：

- `onCreate()` 本身很快，它创建的后台工作线程仍可能与首帧争用资源。
- trace 里看到某个 Provider 类，只是找到了入口；成本还要进到供应商或业务实现里看。
- 删除一个 Provider 后 TTID 下降，这个差值可能来自组件固定成本，也可能来自一起被删掉的业务初始化，单看它分不出固定组件成本高不高。
- 远端 Provider 不会随主进程启动自动出现在主进程；主进程同步访问其 authority 时，才可能触发承载进程创建，并等待 Provider 发布。

到这里，Provider 数量只是我们排查的起点；要换算成毫秒，还得靠后面的测量。


### 3. 从 release Manifest 建立清单

#### 3.1 检查最终合并结果

建立 Provider 清单时，我们要看的是构建产物里的 Manifest。源码里的 Manifest 只是原料，安装包里的才是最终结果：build type（如 debug/release）与 product flavor（如 free/paid 产品配置）组合成 build variant（构建变体）；依赖库、渠道配置和构建时替换的 Manifest placeholder，都可能让最终组件与源码声明不同。

Android Gradle Plugin（AGP）的合并决策报告位于模块的 `build/outputs/logs/manifest-merger-<variant>-report.txt`，Android Studio 的 Merged Manifest 视图也能定位某个 Provider 来自哪个依赖。准备发布的每个构建变体都要检查，只看 debug 是不够的。

下面的脚本读取一个文本形式的 merged Manifest，列出 Provider 的主要属性：

```python
from pathlib import Path
from sys import argv
from xml.etree import ElementTree as ET

ANDROID = "{http://schemas.android.com/apk/res/android}"
manifest = Path(argv[1])
root = ET.parse(manifest).getroot()
application = root.find("application")

for provider in application.findall("provider"):
    value = lambda name: provider.get(f"{ANDROID}{name}")
    print(
        value("name"),
        f"authorities={value('authorities')}",
        f"process={value('process') or '<application-default>'}",
        f"initOrder={value('initOrder') or '0'}",
        f"enabled={value('enabled')}",
        f"exported={value('exported')}",
        f"directBootAware={value('directBootAware')}",
        sep="\t",
    )
```

脚本的输入应是构建工具生成的可读 XML，APK 里编译后的二进制 XML 它解析不了。中间产物路径会随 AGP 变化，所以我们从当前构建输出或 Android Studio 获取，别把某个 AGP 版本的 `intermediates` 路径写死在工具中。


#### 3.2 每个 Provider 要记录什么

| 字段 | 核对内容 |
| --- | --- |
| 身份 | 类名、authority、来源依赖坐标（如 `group:name:version`）、精确版本 |
| 构建 | 出现在哪些构建变体、由哪条 Manifest 合并规则引入 |
| 进程 | `android:process` 与 `<application android:process>` 的合并结果 |
| 顺序 | `initOrder` 及是否存在静态依赖 |
| 生命周期 | enabled、directBootAware、是否会在用户解锁前运行 |
| 安全 | 是否对外暴露、整体读写权限、临时 URI 授权、分路径权限 |
| 工作 | `onCreate()` 同步工作、后台任务、注册项、磁盘和网络 |
| 必要性 | TTID 前、TTFD 前、功能首用或未使用 |
| 运维 | 显式初始化 API、停止/禁用、回退和供应商联系人 |

如果同一 SDK 带来多个 Provider，我们要按业务能力归组，避免只删表面入口却留下另一个自动入口。

### 4. 如何测量 Provider 成本

#### 4.1 自有 Provider

自有 Provider 可以用 `androidx.tracing.trace` 给 `onCreate()` 里的同步代码标个固定的名字。下面的 `installMinimalState()` 代表应用自己的初始化逻辑。按 `ContentProvider` 的要求，打开、升级或扫描数据库这类工作应推迟到首次使用，别在这里调用 `SQLiteOpenHelper.getReadableDatabase()` 或 `getWritableDatabase()`。

```kotlin
class AppInitProvider : ContentProvider() {
    override fun onCreate(): Boolean {
        return trace("startup/AppInitProvider") {
            installMinimalState(requireNotNull(context))
            true
        }
    }

    // 本例仅作初始化入口，不对外提供数据接口。
    override fun query(
        uri: Uri, projection: Array<out String>?,
        selection: String?, selectionArgs: Array<out String>?,
        sortOrder: String?,
    ): Cursor? = throw UnsupportedOperationException()

    override fun getType(uri: Uri): String? = null
    override fun insert(uri: Uri, values: ContentValues?): Uri? =
        throw UnsupportedOperationException()
    override fun delete(
        uri: Uri, selection: String?, selectionArgs: Array<out String>?,
    ): Int = throw UnsupportedOperationException()
    override fun update(
        uri: Uri, values: ContentValues?, selection: String?,
        selectionArgs: Array<out String>?,
    ): Int = throw UnsupportedOperationException()
}
```

这个 slice 只覆盖 `onCreate()` 里包在 `trace` 内的同步代码，不含前面的类加载、构造和 `attachInfo()` 里设置权限的时间。若 `installMinimalState()` 只提交后台任务，必须继续记录该任务的排队、运行和逻辑完成时间——Provider slice 走完，初始化未必就绪。

用 StrictMode 查主线程 I/O，先看检测策略是在哪儿打开的。`handleBindApplication()` 在创建 `Application` 前调用 `StrictMode.allowThreadDiskWrites()`，同时放宽了磁盘读写限制。等到 `Application.onCreate()` 才开检测，这批 Provider 就漏掉了。调试自有 Provider 时，我们可以在待查代码执行前给当前线程开启磁盘读写和网络检测，退出时在 `finally` 里恢复原策略。StrictMode 只能帮我们找违规操作，JNI 或供应商内部的访问可能漏报，线上耗时还得另测。

#### 4.2 第三方 Provider

闭源 Provider 加不了切片时，我们改用几项观测组合起来定位：

1. 从合并后的 Manifest 和合并报告锁定类与来源版本。
2. 在 Perfetto 的 `bindApplication` 窗口看主线程栈、I/O、Binder 和类加载。
3. 固定设备、启动入口和 SDK 版本。一个 release 构建保留自动入口，另一个按供应商说明移除入口，改为显式初始化同一 SDK。
4. 在显式调用前后埋点。若 SDK 异步准备，再记下业务真正可用的时刻。两组都要走到同一个功能可用的状态。
5. 重复冷启动，对照 TTID、TTFD 和首次使用时的等待。如果初始化时机也变了，两组差值反映的是整套改动的效果。没有构造、`attachInfo()` 和 `onCreate()` 各自的耗时证据，就别把差值当作组件固定成本。

如果供应商不允许关闭自动初始化，应要求其提供诊断构建、Trace 或源码说明。通过反射跳过私有方法，依赖的是未公开实现，SDK 升级后很容易失效——这种风险要挡在启动关键路径之外。


#### 4.3 观察跨进程等待

主进程通过 `ContentResolver` 访问远端 Provider，Trace 上的 `getContentProvider()` 已经返回，调用线程为什么还在等？

Android 17 的 [`ActivityThread.acquireProvider()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#8685) 先查本进程能否复用已有的 Provider，没找到才向 `system_server` 请求。如果返回的 holder 指向远端，里面却还没有 Provider 接口，调用线程就会检查发布通知是否已到。还没收到，就调用带超时的 `key.mLock.wait(...)`。[通知到达时](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#2442)，框架按 authority 和用户 ID 找到等待者。线程醒来后仍要检查有没有拿到接口。

所以只量这次 Binder 调用可能少算一段。我们把下面几个位置对到同一条时间轴上：

- 调用进程的 Binder/等待状态；
- `system_server` 的 Provider 获取和进程启动；
- 承载进程的进程绑定、Provider `onCreate()` 和发布；
- 超时、死亡与重试。

调用方线程若是 Main 线程，这段等待会直接进入 UI 关键路径——把 Provider 挪进远端进程，并不会让这次同步访问自动变快。

<!-- gracker-diagram: a224-06-remote-provider-wait -->
![同步获取远端 Provider 可能把进程冷启动串回调用方](../../assets/diagrams/ch21/a224-06-remote-provider-wait.png)

图：已有可用接口时不必等发布。若主线程同步等待远端冷启动，这段时间就会影响 UI。

### 5. 按用户可见时机分类

每个 Provider 能用多少时间，得看这类设备、这个启动入口的 TTID 和 TTFD 离团队的服务目标（SLO）还有多少余量。比如团队考核冷启动 P95，就看 95% 的样本能在多长时间内完成启动，别给所有 Provider 规定同一个耗时上限。

| 类别 | 判断 | 处理 |
| --- | --- | --- |
| 未使用 | 业务没有调用且组件仅由依赖默认注入 | 移除，并做功能/构建回归 |
| TTID 前必要 | 首个应用帧缺少它就无法正确生成 | 只保留最小同步状态，设置明确失败路径 |
| TTFD 前必要 | 第一帧可先出现，主要操作仍需等待 | 移出 Provider，进入任务图 |
| 功能首用 | 分享、地图、支付、广告等特定入口才需要 | 单次按需初始化 |
| 延后维护 | 日志整理、上传、预取等 | 在页面可用后按资源预算调度 |

“崩溃监控 SDK 必须最早”“远程配置必须首帧前”这类结论也要拆开看：崩溃捕获、历史日志整理、符号上传可以处于不同阶段；远程配置通常可以先读取上一次保存且校验通过的本地快照。

分类完成后，每个任务都要有维护负责人（owner）、完成条件、失败结果和验证场景。这些契约缺了任何一项，挪出 Provider 就只是把隐式时序问题挪了个地方。


### 6. 从 Manifest 删除自动入口

#### 6.1 优先使用供应商开关

供应商若提供官方的 Manifest placeholder 或 Gradle 开关，我们优先用它。placeholder 是构建时才替换成具体值的占位符。开关作用到哪一步，要对照 SDK 文档和合并结果，分别查 Provider、metadata 和 SDK 自己的初始化入口。

没有开关时，可以在高优先级应用 Manifest 中使用合并标记，也就是 `tools:` 命名空间下控制 Manifest Merger 行为的指令。下面的规则按 Provider 类名移除下游库声明：

```xml
<manifest
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <application>
        <provider
            android:name="com.vendor.sdk.AutoInitProvider"
            tools:node="remove" />
    </application>
</manifest>
```

Manifest Merger 对 `<provider>` 的匹配键是 `android:name`。如果只想影响某个库，可在确认合并来源后使用 `tools:selector`，把标记限定到指定库包名；无论使用哪种方式，都要检查最终结果。

#### 6.2 删除后的验证

至少验证：

- release、debug、渠道和动态特性模块等相关构建变体；
- 确认合并后的 Manifest 已无目标节点，并在合并报告里核对移除规则和来源，报告里仍可能有该节点的处理记录；
- SDK 显式初始化只执行一次；
- deep link（从网页或其他应用直达指定页面）、推送、后台任务、登录、分享、支付等入口；
- 用户同意、拒绝、撤回与无网路径；
- Direct Boot（用户首次解锁前运行）、备份恢复、升级安装和进程重建；
- Java 混淆映射文件、原生崩溃符号文件和监控仍可用。

若 Provider 对外提供 `content://` URI，删除它改变的就是对外 API 和数据共享方式，这已经超出普通性能优化的范畴：还要检查调用方、权限、临时 URI 访问授权和历史数据迁移。

`tools:node="remove"` 只改变合并结果，不会阻止供应商以后换类名或新增另一个 Provider。SDK 升级必须重新做 Manifest 差异。


### 7. 显式初始化的状态机

按需初始化至少包含这些状态：

```text
NotStarted → Initializing → Ready
                   ├──────→ Degraded
                   └──────→ Failed
```

五个状态按字面理解即可：`NotStarted` 尚未启动，`Initializing` 正在初始化，`Ready` 能力可用，`Degraded` 只剩约定的备用能力，`Failed` 是本次初始化失败。

并发调用要共享同一个 `Initializing` 结果，避免重复启动。协程调用者可以挂起等待而不占住线程，其他调用者注册回调即可。Main 线程上则要避开锁和 `Future.get()` 这类阻塞等待。

<!-- gracker-diagram: a224-09-explicit-init-results -->
![移除 Provider 的隐式时序后，用结果状态机表达完成](../../assets/diagrams/ch21/a224-09-explicit-init-results.png)

图：Main不阻塞等待锁或Future；线程、SDK异步完成、超时、晚到结果与同意撤回均有独立协议。

状态机还要定义：

- SDK 是否要求在 Main 线程调用；
- 异步回调何时代表逻辑可用；
- 超时是否能协作取消，即任务是否会响应中断、取消标记或底层取消 API；
- 晚到结果是否允许写状态；
- 失败是否缓存、何时重试；
- 用户撤回同意后如何停止与清理；
- 进程重建后如何恢复。

至于执行线程，要按 SDK 的线程契约来定：有些 SDK 明确要求在 Main 线程调用，有些初始化同时包含 Main 注册和后台准备，遇到后一种情况，应拆成有依赖的两个任务再分别调度。

### 8. “首帧后”的观测点

我们先明确两个常见时机的语义。`OnPreDrawListener` 在视图树即将绘制时执行，`View.post()` 只是把一段 `Runnable` 工作放进 Main 消息队列——两者都证明不了该帧已经提交给渲染系统。

从 API 29 起，硬件渲染页面可以用 `registerFrameCommitCallback()` 等下一帧提交到 swap chain 后再触发延后任务。swap chain 是渲染系统轮换使用、等待显示的一组图像缓冲区。下面是 Activity 里的代码片段，`doOnPreDraw` 来自 AndroidX Core，`startupScheduler` 和 `StartupPhase` 是应用自己的调度器和阶段定义：

```kotlin
val root = window.decorView

root.doOnPreDraw {
    if (root.isHardwareAccelerated) {
        root.viewTreeObserver.registerFrameCommitCallback {
            root.post {
                startupScheduler.start(StartupPhase.DEFERRED)
            }
        }
    } else {
        root.post {
            startupScheduler.start(StartupPhase.DEFERRED)
        }
    }
}
```

硬件渲染时，`doOnPreDraw` 在绘制前注册回调。收到回调时，帧已经提交到 swap chain，像素是否上屏还不知道。软件渲染时，`root.post()` 在 `onPreDraw` 返回前就把任务放进了队列。即使另一个监听器随后取消了这次绘制，任务仍可能在当前 traversal（测量、布局和绘制组成的界面遍历）返回后执行。生产代码还要处理 Activity 销毁、重复注册和取消。

<!-- gracker-diagram: a224-10-commit-and-fallback -->
![硬件提交信号与软件 post 兜底的可靠程度不同](../../assets/diagrams/ch21/a224-10-commit-and-fallback.png)

图：软件渲染时，`post()` 入队后绘制仍可能取消；硬件渲染时，帧已提交，像素可能还没上屏。

延后任务仍可能和接下来的交互争用 CPU/I/O。除了对比 TTID/TTFD，还要重放用户进页面后的第一次操作。Android 12（API 31）起可以在 Perfetto 的 FrameTimeline 上对照预期和实际帧时间；按 Perfetto 文档，这个数据源不覆盖 `SurfaceView`。Android 10、11 没有 FrameTimeline，可以对照主线程、RenderThread 和延后任务的 Trace，查它们有没有同时争用资源。

若任务是“主要内容可用”的必要条件，它属于 TTFD 图，别放进 `DEFERRED`。

### 9. App Startup 1.2.0 的作用与限制

#### 9.1 减少的入口与留下的成本

[Jetpack App Startup](https://developer.android.com/topic/libraries/app-startup) 让多个组件共享一个 `InitializationProvider`，并用 `Initializer.dependencies()` 声明顺序。相比每个 SDK 各带一个 Provider，它减少了 Provider 类、实例和 `onCreate()` 入口，也让依赖关系集中。[1.2.0 发布说明](https://developer.android.com/jetpack/androidx/releases/startup) 还列出一处和多进程有关的修复：在其他进程声明 `InitializationProvider` 时，修正了 metadata 的查找方式。

App Startup 仍基于 ContentProvider。自动初始化时，`InitializationProvider.onCreate()` 同步读取 Manifest 配置，执行入口及其依赖中尚未初始化的 `Initializer.create()`。这些调用不会自动切到后台线程，SDK 内部的磁盘、锁或网络成本也还在。1.2.0 有个例外：如果 Provider 拿到了 `Context`，但 `getApplicationContext()` 返回 `null`，它会跳过自动发现，留待按需初始化。

1.2.0 `AppInitializer` 的核心行为是：

- 从 `InitializationProvider` 的 Manifest metadata 键值配置中发现入口 initializer（组件初始化器）；
- 通过反射按运行期类名构造 initializer；
- 深度优先执行依赖；
- 用 `initializing` 集合检测环；
- 缓存已经初始化的结果；
- 给发现过程和 initializer 增加 Trace 时间区间。

#### 9.2 自动初始化

下面的 initializer 声明 CrashClient 依赖 Logger：

```kotlin
class CrashInitializer : Initializer<CrashClient> {
    override fun create(context: Context): CrashClient {
        return CrashClient.install(context.applicationContext)
    }

    override fun dependencies(): List<Class<out Initializer<*>>> {
        return listOf(LoggerInitializer::class.java)
    }
}
```

`LoggerInitializer.create()` 完成后，App Startup 才调用 `CrashInitializer.create()`。两个方法都要同步返回可用结果；内部若只提交异步任务，依赖图就无从知道何时就绪。


Manifest 只需要声明初始化图的入口节点：

```xml
<provider
    android:name="androidx.startup.InitializationProvider"
    android:authorities="${applicationId}.androidx-startup"
    android:exported="false"
    tools:node="merge">
    <meta-data
        android:name="com.example.CrashInitializer"
        android:value="androidx.startup" />
</provider>
```

依赖节点由 `dependencies()` 发现，不必重复写 metadata。添加前要确认原 SDK Provider 已按官方方式删除，避免两条入口重复初始化。

#### 9.3 手动初始化

不需要在 Provider 阶段自动执行的 initializer，应从最终 Manifest 删除对应 metadata：

```xml
<provider
    android:name="androidx.startup.InitializationProvider"
    android:authorities="${applicationId}.androidx-startup"
    android:exported="false"
    tools:node="merge">
    <meta-data
        android:name="com.example.ShareInitializer"
        tools:node="remove" />
</provider>
```

需要时显式触发该组件：

```kotlin
val shareClient = AppInitializer.getInstance(context)
    .initializeComponent(ShareInitializer::class.java)
```

`initializeComponent()` 会在调用线程同步初始化该组件及尚未完成的依赖。调用方必须满足所有 initializer 的线程契约——改成手动调用，这条要求一点没有放松。

官方文档还指出，关闭某个组件的自动初始化，也会关闭只由它带入的依赖。若另一个自动入口仍依赖其中某个节点，该节点仍会在启动时执行。迁移时我们要画出完整依赖图，核对每个入口。

### 10. 多进程与 Direct Boot

#### 10.1 Provider 属于承载进程

最终 Manifest 决定 Provider 在哪个承载进程创建。每个进程都有自己的一份 Java heap（对象内存区）、类静态字段和 App Startup 单例：

- 默认 Provider 只随应用默认进程安装；
- `android:process=":push"` 的 Provider 在私有 `:push` 进程运行；
- 两个进程分别运行 App Startup，初始化结果也各自缓存；
- 一个进程也读不到另一个进程的静态 `initialized` 布尔值。

如果默认进程和 `:push` 都要自动初始化，可以保留默认的 `InitializationProvider`，再给 `:push` 声明一个继承它的 Provider，配上独立的 authority 和 `<meta-data>`。合并器按 `android:name` 匹配 Provider，跨库重复声明同一个类名时，只改 `android:process` 拆不开两个入口。App Startup 1.2.0 用 `getClass()` 取得当前 Provider 的类，按这个组件名查配置。

进程选择应尽量在 Manifest 或构图阶段完成；拖到 initializer 内部才按进程名提前返回就晚了，此前类加载和静态字段初始化已经可能发生。

#### 10.2 Direct Boot

[`android:directBootAware="true"`](https://developer.android.com/privacy-and-security/direct-boot) 允许 Provider 在设备重启后、用户首次解锁前运行。此时只能访问 device-protected storage（设备保护存储）和其他支持 Direct Boot 的能力；默认的 credential-encrypted storage（凭据加密存储）要等用户解锁后才可用。

闹钟、短信这类确实要在解锁前工作的组件，用 `createDeviceProtectedStorageContext()` 访问设备保护存储。这个属性不会替你迁移数据。不要把口令、认证令牌搬过去；依赖凭据加密存储的初始化应先用 `UserManager.isUserUnlocked()` 检查解锁状态，必要时等到 `ACTION_USER_UNLOCKED` 再做。


#### 10.3 `multiprocess` 与同 UID（Linux 用户 ID，Android 用它隔离应用身份） 多实例

`android:multiprocess` 默认为 `false`。设为 `true` 后，同 UID 的其他进程获取 Provider 时，也可能在本地创建实例。这不表示系统会在每个进程启动时预装一份。[`ContentProviderRecord.canRunHere()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ContentProviderRecord.java#136) 先看 `multiprocess` 是否为真，或声明的进程名是否与调用进程相同。两者满足其一，还得满足 UID 相同。不同 UID 的外部应用获得访问权限后，仍通过 Binder 访问承载进程中的实例。

本地实例可以省去应用自身进程间的部分 Binder 调用，代价是复制对象、缓存和连接，还要各实例自己解决状态一致性。它的适用面很窄，不该当作通用启动优化。迁移前要核对旧应用是否依赖这项少见行为，并在目标 API 37 设备上验证。

<!-- gracker-diagram: a224-13-local-provider-eligibility -->
![canRunHere 同时检查进程条件与 UID 身份](../../assets/diagrams/ch21/a224-13-local-provider-eligibility.png)

图：本地复制会增加缓存、连接和一致性成本；multiprocess=true 的本地实例仍以 Provider UID 与当前进程 UID 相同为前提。

### 11. 性能改动下的 Provider 安全

性能改动收尾前，我们还要从安全角度把保留或迁移的 Provider 逐项过一遍：

- authority 是否唯一且使用 applicationId 前缀；
- `android:exported` 是否显式符合共享需求。即使设为 `false`，同 UID 的应用仍可访问，其他应用也可能拿到特定 URI 的临时授权；
- 整个 Provider 的读写权限，以及只约束部分 URI 路径的 path permission；
- 哪些 URI 允许临时授权，删除对应数据时有没有调用 `Context.revokeUriPermission()` 撤回授权；
- 组件是否只在必要用户/进程启用；
- `openFile()` 和批处理接口是否允许调用方读写超出授权范围的数据。

还有两个入口容易漏查。按 [`ContentProvider` 的 API 说明](https://developer.android.com/reference/android/content/ContentProvider#call(java.lang.String,%20java.lang.String,%20java.lang.String,%20android.os.Bundle))，框架只检查调用方能否访问 Provider，无法从 `call()` 的自定义方法名判断它要读还是写。实现 `call()` 时，每个操作都要自行校验调用权限。回归时可以用只有读权限的客户端，确认它不能通过 `call()` 执行写操作。

即使设了 `exported="false"`，也别把 `getType()` 返回的 MIME 类型当成私密信息。API 34 起，若类型会透露受保护的数据，可以重写 [`getTypeAnonymous()`](https://developer.android.com/reference/android/content/ContentProvider#getTypeAnonymous(android.net.Uri))，只返回可公开的类型。它的默认实现仍会调用 `getType()`。在 API 29～33 上，没有这个回调，`getType()` 本身就要避免泄露信息。

将外部 Provider 改成应用进程内单例，或把远端 Provider 改到主进程，都可能同时牵动安全、故障隔离和内存成本。这类迁移需要单独设计，TTID 只是其中一个视角。


### 12. 验收标准

| 验收项 | 需要的证据 |
| --- | --- |
| 组件清单 | 每个 release Provider 有来源、版本、进程、用途和维护负责人 |
| Manifest | 所有目标构建变体的合并结果和差异 |
| 启动 | 冷启动 TTID/TTFD 分布与回归样本 Trace |
| Provider 阶段 | 进程绑定阶段的同步成本、后台任务竞争和跨进程等待 |
| 功能 | 各入口、同意状态、无网、升级、进程重建 |
| 多进程 | 每个进程只执行必要图，跨进程失败可降级 |
| 安全 | `exported`、权限、authority 和临时 URI 授权复核 |
| 运维 | 显式初始化、禁用、回退和 SDK 升级检查 |

完成治理后，报告应能回答：

1. 哪些 Provider 仍会在 TTID 之前自动执行？
2. 每个 `onCreate()` 同步做了什么？
3. 哪些初始化被移到 TTFD 或功能首用？
4. 失败、超时和进程死亡如何降级？
5. SDK 升级新增 Provider 时如何被发现？

Provider 数量减少只是实现层面的变化；用户可见启动、功能正确性和安全性都要能重复验证，验收才算过关。

## 进程拓扑、重复初始化与共享状态

主进程的 Provider 优化完成后，我们还要检查远程 Service、WebView 或独立业务进程有没有重复加载 SDK、线程池和缓存。

多进程能隔离崩溃、内存峰值和重型 native（C/C++ 等本地代码）模块，代价是多出一整套进程运行时、初始化链路和 IPC（Inter-Process Communication，进程间通信）成本。所以它是一项架构取舍，主进程自身的启动治理仍然要做。

App 可以控制的部分包括：是否拆进程、何时启动、每个进程初始化什么、调用方怎样等待远程能力，以及如何验证收益。进程优先级与回收规则见 [进程模型](../../part1-fundamentals/ch01-architecture/01-android-architecture-process-threading.md)，冷启动分段与 TTID、TTFD 见 [启动分析](01-app-startup-path-monitoring.md)，后台任务约束见 [后台执行限制](../../part1-fundamentals/ch05-cpu-power/03-background-jobs-hibernation.md)。

### 1. 先确认拆进程的目的

在 Manifest 中给组件设置 `android:process=":worker"`，会让它运行在一个私有远程进程中，进程名由应用包名和 `:worker` 拼接而成。这个进程通常仍使用应用的 UID 和权限，但拥有独立的 ART（Android Runtime）实例、Java/Kotlin 堆、native 堆、静态字段、线程、ClassLoader 类加载状态和 Binder 线程池。主进程里的单例不会自动出现在远程进程，远程进程修改的内存对象也不会同步回来。

拆进程要有明确目标。常见的合理目标包括：

- 隔离 WebView 宿主、地图、音视频、图片处理或插件运行时的 native 崩溃与内存峰值；
- 让需要独立生命周期的组件脱离主进程，但仍遵守后台启动和前台服务限制；
- 在 32 位设备上减轻单个进程的虚拟地址空间压力；
- 把需要处理不可信输入、且权限需求很少的 Service 放进 isolated process。

普通私有进程与 isolated process 的语义不同：

| 形式 | manifest 示例 | 身份与权限 | 适用场景 |
| --- | --- | --- | --- |
| 应用私有远程进程 | `android:process=":worker"` | 通常沿用应用 UID、权限和数据目录访问能力 | WebView 宿主、播放、上传、插件容器等应用内能力 |
| isolated service | `android:isolatedProcess="true"` | 使用隔离 UID，没有自身应用权限；只能通过 Service API 与外界通信 | 处理不可信输入、需要更小权限面的计算服务 |

反过来，多进程自身也有固定成本：


- 系统要创建进程并绑定应用；
- 每个进程都要建立自己的运行时和堆；
- 该进程中的 Provider、`Application` 和目标组件需要初始化；
- 数据交换改走 Binder、Provider、文件或数据库；
- 系统可能随时回收远程进程，客户端必须恢复连接和请求状态。

WebView 在多进程模式下会把网页内容放进 renderer process（Chromium 渲染进程），多个 WebView 还可能共享同一个 renderer。把 WebView 宿主 Activity 或 Service 放进应用远程进程，新增的是宿主侧 WebView、业务代码和部分 native 状态的隔离，并没有再增加一层 renderer 隔离。

如果主进程和 `:web` 都用 WebView，先查各自第一次调用 `android.webkit` 的位置。只有一个进程能用默认数据目录，其他使用 WebView 的进程要在创建 WebView 或调用 `android.webkit` 的其他方法前，用 `WebView.setDataDirectorySuffix()`（API 28 起）设置各自唯一、不含路径分隔符的后缀。如果某个 Provider 已经初始化了 WebView，等到 `Application.onCreate()` 再设就会抛出 `IllegalStateException`。目录分开后，登录 Cookie 也不会自动共享。

宿主进程还在、renderer 却退出时，系统会为每个受影响的 WebView 调用 `WebViewClient.onRenderProcessGone()`（API 26 起）。要让宿主继续运行，每次只移除并销毁传入的那个实例，清掉引用，处理后返回 `true`。还要显示网页就新建实例，重新配置桥接等功能。

评估拆分时，我们应同时测量主进程峰值、远程进程峰值和全应用 PSS（Proportional Set Size），只看主进程数字变小是不够的。

### 2. 应用进程的启动链路

目标进程没在运行，Trace 里却找不到这次请求对应的 fork，怎么回事？Zygote 预加载了通用框架代码，通过 fork 派生子进程（写时复制，修改内存页时才生成私有副本），这个动作可以提前完成。

`system_server` 通过 `ZygoteProcess.startViaZygote()` 整理启动参数。系统支持并启用了 USAP（Unspecialized App Process，尚未分配给具体应用的进程）池，且启动策略和命令都允许时，会先尝试通过 socket 把参数交给池里预先 fork 好的进程。条件不满足，或与进程池通信时发生 `IOException`，才走普通的 Zygote socket 请求路径。

那启动记录里的 `ApplicationStartInfo.START_TIMESTAMP_FORK`（API 35 起）记的是什么？Android 17 的 `ProcessList.startProcess()` 在选择启动路径前就读了时钟，等启动调用返回，才尝试把这个读数写入记录。即使拿到了这个时间戳，也不能据此认定内核恰好在那一刻执行了 fork。[来源: START_TIMESTAMP_FORK](https://developer.android.com/reference/android/app/ApplicationStartInfo#START_TIMESTAMP_FORK) [来源: Android 17 ProcessList.startProcess()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessList.java#2633)

两条路径都要进入 `ActivityThread` 的应用绑定流程。以普通绑定为例：

```text
组件请求
  -> system_server 判断目标进程尚未运行
  -> ZygoteProcess.startViaZygote()
  -> Zygote 按需 fork，或由预先 fork 的 USAP 接收应用参数
  -> ActivityThread.handleBindApplication()
       -> 创建 Application
       -> 如有本批 Provider，逐个安装、批量发布，等待发布的客户端可获通知
       -> 调用 Application.onCreate()
  -> 按请求创建目标 Activity / Service / Receiver
```

这段链路里有两处容易混淆的地方，我们分开说清。


第一，系统不会把应用里的所有 Provider 安装到每一个进程。未指定进程的 Provider 默认归应用的默认进程，声明了 `android:process=":worker"` 的 Provider 归 `:worker`。在 `Application.onCreate()` 之前安装的是普通绑定时分给该进程的这一批，后续按需安装的 Provider 不在其中。

第二，在 `Application.onCreate()` 中按进程名分支，只能约束分支之后的工作。已经执行的 Provider 初始化，事后撤销不回来。第三方 SDK 通过 Provider 或 AndroidX App Startup 自动初始化时，需要同时检查 Manifest 进程归属、initializer 依赖和自动初始化开关。

这也解释了同步等待对首屏的影响：访问远程 Provider，或调用异步 `bindService()` 后再同步等连接，都可能触发远程进程冷启动。等待成本要分开看，先看等的是哪一步：Provider 获取可能要等进程创建、安装与发布，而这批 Provider 的发布发生在 `Application.onCreate()` 之前，所以 Provider 获取并不一定每次都要等到 `Application.onCreate()` 完成。Service 连接则还可能包含 Application 与目标 Service 的创建和绑定准备。

### 3. 给每个进程定义最小初始化集

给进程划分角色，我们直接用一个现成 API：`Application.getProcessName()` 从 Android 9（API 28）开始提供，本文覆盖的 Android 10～17 均可直接使用。它比读取 `/proc` 伪文件或枚举运行进程更简单，也避开了系统实现与权限条件差异带来的误判。

下面的代码假设 `<application>` 的默认进程名就是包名；若自定义了 application 级 `android:process`，主角色映射也要使用解析后的默认进程名。它把当前进程映射成稳定角色，让每个进程只初始化自己的能力：

```kotlin
enum class ProcessRole {
    MAIN,
    WEB,
    UPLOAD,
    OTHER,
}

private fun Application.processRole(): ProcessRole {
    val current = Application.getProcessName()
    return when (current) {
        packageName -> ProcessRole.MAIN
        "$packageName:web" -> ProcessRole.WEB
        "$packageName:upload" -> ProcessRole.UPLOAD
        else -> ProcessRole.OTHER
    }
}

class App : Application() {
    override fun onCreate() {
        super.onCreate()

        when (processRole()) {
            ProcessRole.MAIN -> initMainProcess()
            ProcessRole.WEB -> initWebProcess()
            ProcessRole.UPLOAD -> initUploadProcess()
            ProcessRole.OTHER -> initMinimalProcess()
        }
    }
}
```

这段分支管得住日志、线程池、业务 SDK、native 库和缓存这些 `Application` 阶段的工作，Provider 阶段却管不住：每个自动初始化 Provider 仍要单独检查 `android:process`，AndroidX App Startup initializer 还要检查依赖关系，并判断是否改为手动初始化。

初始化清单我们按以下原则收缩：


- 主进程只保留首屏展示、路由、安全校验和首屏必需数据；
- Web 进程只准备 Web 宿主所需的桥接、Cookie 或安全策略，不复制整套主进程 SDK；
- 上传进程只准备任务数据库、网络栈和通知能力，不创建图片 UI、页面路由或主进程业务线程池；
- 所有进程共用的日志与崩溃采集也要有进程预算，别以“公共基础设施”为由，让每个进程都跑完整线程和周期任务。

静态状态同样受进程隔离影响。Kotlin `object`、Java 静态字段和 JNI 全局状态都是每进程独立。类加载与类初始化是两个阶段，通常是首次主动使用触发静态初始化（例如 `<clinit>`），所以已经加载的类未必执行过初始化。JNI 全局状态还与相应 native 库的装载/初始化路径有关。进程分支前若已主动使用这些类，重工作就可能提前发生，应通过懒加载或显式入口控制。

### 4. 控制远程进程的拉起时机

要控制拉起时机，先看系统提供了哪些入口。Android 没有面向普通应用的通用“只创建进程、暂不运行组件”接口。启动 Activity、`startService()`、`bindService()`、访问远程 Provider、接收广播或运行调度任务，都可能创建进程。每种入口同时受对应组件和后台执行规则约束。

我们可以按用户路径把拉起时机分成四档：

| 时机 | 判断标准 | 建议 |
| --- | --- | --- |
| 首屏前 | 缺少远程结果就无法展示可交互首屏 | 缩小协议和初始化集；优先采用异步协议、deadline（最晚完成时点）和降级路径，并把等待计入 TTID/TTFD |
| 首帧后 | 首屏不依赖，但用户很快可能进入相关功能 | 等首帧完成后再绑定或发送轻量探测，观察是否与主线程争抢 CPU、I/O |
| 临近入口 | 已出现页面曝光、Tab 切换或点击前置动作 | 用明确的产品信号拉起，过期后取消，不做长期无条件预热 |
| 系统调度 | 上传、同步、清理等不依赖当前页面 | 交给 WorkManager、JobScheduler 或符合规则的前台服务 |

“首帧后执行”仍可能影响启动：低端设备上，新进程会与主进程竞争 CPU、存储 I/O、页缓存（内存中暂存的文件数据）和内存。我们的预热实验至少要比较以下三组：

1. 不预热，用户进入功能时冷启动；
2. 首帧后立即预热；
3. 临近功能入口再预热。

比较指标应包括主进程 TTID/TTFD、远程能力 ready（协议已经可以接受请求的时点）、用户进入功能后的等待、全应用 PSS (Proportional Set Size，按比例分摊共享页后的内存)、低内存回收次数和失败率。只有用户等待时间的下降盖得住资源与稳定性代价，这份预热才值得保留。


### 5. 把 Binder ready 建模为异步能力

设计跨进程调用时，我们把“远程能力 ready”建模成一个异步对象。同步 Binder 调用会阻塞客户端调用线程，直到服务端返回或调用失败。跨进程事务通常由服务端 Binder 线程池执行，多个客户端可能并发进入同一实现，所以服务端状态要满足线程安全。

跨进程 `oneway` 不等待服务端业务完成。同一 Binder 节点的异步事务串行分发，但多个发送线程仍须由协议定义业务顺序，不同节点也可并行。本地 AIDL 调用仍可能直接在调用线程同步执行，`oneway` 不会自动把它排到后台。“已返回”也不表示业务已经完成，结果、超时和取消仍需由协议定义。

远程服务随时可能消失，连接状态至少要区分连接中、可用、断开和失败，并处理 Binder 所在进程死亡。

下面的 `Ready` 只表示客户端拿到了 `IWorkerService` 接口并注册了死亡监听。假如服务还在打开数据库，业务能否接单就得另看服务端的就绪信号。`IWorkerService` 是示例应用的 AIDL 接口。业务协程可以挂起等连接，别在主线程上用 `CountDownLatch` 阻塞等待或循环检查状态，否则连默认发到主线程的连接回调都没机会执行。

```kotlin
sealed interface RemoteState {
    data object Disconnected : RemoteState
    data object Connecting : RemoteState
    data class Ready(
        val service: IWorkerService,
        val binder: IBinder,
    ) : RemoteState
    data class Failed(val cause: Throwable?) : RemoteState
}

// 每次 bind 生命周期创建一个实例；使用默认 Main ServiceConnection 回调。
class WorkerConnection : ServiceConnection {
    private data class Registration(
        val generation: Long,
        val binder: IBinder,
        val recipient: IBinder.DeathRecipient,
    )

    private val lock = Any()
    private var generation = 0L
    private var registration: Registration? = null
    private var closed = false
    private val _state =
        MutableStateFlow<RemoteState>(RemoteState.Disconnected)
    val state: StateFlow<RemoteState> = _state.asStateFlow()

    private fun requireMain() = check(
        Looper.myLooper() === Looper.getMainLooper(),
    )

    fun markConnecting() {
        requireMain()
        synchronized(lock) {
            check(!closed)
            _state.value = RemoteState.Connecting
        }
    }

    private fun unlinkCurrentLocked() {
        val old = registration ?: return
        registration = null
        old.binder.unlinkToDeath(old.recipient, 0)
    }

    override fun onServiceConnected(name: ComponentName, binder: IBinder) {
        requireMain()
        synchronized(lock) {
            if (closed) return
            unlinkCurrentLocked()
            val nextGeneration = ++generation
            val recipient = IBinder.DeathRecipient {
                synchronized(lock) {
                    val current = registration
                    if (!closed && current?.generation == nextGeneration &&
                        current.binder === binder
                    ) {
                        registration = null // 已死亡，不需再 unlink。
                        _state.value = RemoteState.Disconnected
                    }
                }
            }
            val next = Registration(nextGeneration, binder, recipient)
            registration = next
            try {
                binder.linkToDeath(recipient, 0)
                if (registration === next) {
                    _state.value = RemoteState.Ready(
                        IWorkerService.Stub.asInterface(binder), binder,
                    )
                }
            } catch (error: RemoteException) {
                if (registration === next) {
                    registration = null
                    _state.value = RemoteState.Disconnected
                }
            }
        }
    }

    private fun updateFromMain(next: RemoteState, retire: Boolean = false) {
        requireMain()
        synchronized(lock) {
            if (closed) return
            if (retire) closed = true
            unlinkCurrentLocked()
            _state.value = next
        }
    }

    override fun onServiceDisconnected(name: ComponentName) =
        updateFromMain(RemoteState.Disconnected)

    override fun onBindingDied(name: ComponentName) = updateFromMain(
        RemoteState.Failed(IllegalStateException("Binding died; rebind required")),
        retire = true,
    )

    override fun onNullBinding(name: ComponentName) =
        updateFromMain(RemoteState.Failed(null), retire = true)

    fun markBindFailed(cause: Throwable) =
        updateFromMain(RemoteState.Failed(cause), retire = true)

    // 调用方在 Main 上先 release，再按绑定契约 unbind；新绑定用新实例。
    fun release() = updateFromMain(
        RemoteState.Failed(CancellationException("Connection released")),
        retire = true,
    )

    suspend fun awaitReady(timeoutMillis: Long): IWorkerService {
        require(timeoutMillis > 0)
        return withTimeout(timeoutMillis) {
            when (val next = state.first {
                it is RemoteState.Ready || it is RemoteState.Failed
            }) {
                is RemoteState.Ready -> next.service
                is RemoteState.Failed -> throw (next.cause
                    ?: IllegalStateException("Service returned a null binding"))
                else -> error("Unexpected state")
            }
        }
    }
}
```

调用方在主线程调用 `markConnecting()`，再用显式 Intent 调用 `Context.bindService(Intent, ServiceConnection, int)`。要让系统在服务尚未运行时创建它，就传 `Context.BIND_AUTO_CREATE`。单靠绑定不会触发 `Service.onStartCommand()`。在 Manifest 声明的 `BroadcastReceiver` 里，不能用 `onReceive()` 收到的 `Context` 绑定服务。

`bindService()` 返回 `true` 只表示系统正在尝试绑定。如果服务在创建时崩溃，`onServiceConnected()` 可能一直不来。`awaitReady()` 超时只结束这次等待。还有其他调用方在用，就保留共享连接。没人再用时，由发起绑定的一方负责解绑，`release()` 不会代劳。

如果这个重载返回 `false` 或抛出 `SecurityException`，调用方要用 `markBindFailed()` 通知等待者，按 `Context` 文档的要求仍要调用 `unbindService()`。把清理放在一处：先 `release()`，再用原来的 `ServiceConnection` 解绑一次。下次绑定创建新实例。示例使用默认的主线程回调。若选择自定义 Executor，应先把回调串行化并相应调整线程契约。

三个框架回调的处理各不相同：`onServiceDisconnected()` 后原绑定仍有效，系统可再次连接；`onBindingDied()` 不会自动恢复，必须解绑后按需重绑；`onNullBinding()` 也要解绑。更换或结束一个仍存活 Binder 时解除旧死亡监听。Binder 已死亡时无需再 unlink。

死亡回调可能在 Binder 线程到达。示例同时比较捕获的 generation 和 Binder 身份，发布 Ready 与死亡检查共用同一把短锁，旧 Binder 的晚到通知不会清掉新连接。锁内不执行业务 AIDL。即使 `awaitReady()` 返回，远端仍可能下一刻死亡，实际请求也要处理 RemoteException、取消和幂等重试。

<!-- gracker-diagram: a224-19-binder-generation-race -->
![旧 Binder 晚到的死亡通知按代次核对后被忽略，新一代 Ready 保留](../../assets/diagrams/ch21/a224-19-binder-generation-race.png)

图：每次绑定实例有独立关闭状态；更换存活Binder先unlink旧监听，注册/Ready发布/死亡检查共用短锁。

状态更新之外，重工作要切到受控协程或执行器上，因为远程事务可能包含磁盘、网络或重计算。AIDL（Android Interface Definition Language）用于声明跨进程接口；客户端应把同步 AIDL 调用放到允许阻塞的调度器，并给业务请求单独设置超时：

```kotlin
suspend fun transcode(
    connection: WorkerConnection,
    request: TranscodeRequest,
): TranscodeResult = withTimeout(3_000) {
    withContext(Dispatchers.IO) {
        connection.awaitReady(timeoutMillis = 1_000)
            .transcode(request)
    }
}
```

示例给连接等待留了 1 秒，整个请求的协程超时设为 3 秒，前者算在后者之内。这两个数都是示例策略，不是平台预算或测量结果。协程取消需要代码配合，`withTimeout` 终止不了已经阻塞的同步 Binder 事务，调用方实际等的时间可能超过 3 秒。要让调用方到期就能放弃等待，可以改用异步请求和回调。服务端还要按请求 ID 处理 `cancel(requestId)`、执行期限和重试，不能把客户端超时当成任务已停止。

<!-- gracker-diagram: a224-20-blocking-binder-timeout -->
![协程 deadline 不会强行终止已经阻塞的同步 Binder](../../assets/diagrams/ch21/a224-20-blocking-binder-timeout.png)

图：需要严格可控耗时的协议改为异步请求/回调、请求ID、服务端deadline和cancel；还需幂等重试。

如果首屏允许降级，超时后应返回本地占位、稍后重试或跳过非核心能力。不要在主线程用同步 Binder、文件锁或数据库锁把远程冷启动串到首帧之前。

### 6. 跨进程状态要有唯一所有者

跨进程共享状态，先看一个已经废弃的接口：`Context.MODE_MULTI_PROCESS` 从 API 23 起已废弃。`Context` 文档明确说明，它协调跨进程 `SharedPreferences` 并不可靠：不同进程各自缓存数据，并发修改也没有可依赖的冲突合并规则。

跨进程状态应明确唯一写入者和一致性协议：

- 小型查询或受控写入可以由一个 Provider 统一管理，让其他进程通过 IPC 访问唯一的数据实现；
- 高频、强类型调用可以使用 AIDL，并在服务端串行化关键状态；
- 大对象使用文件、数据库、共享内存或文件描述符传递，Binder 只传请求 ID、状态等控制信息，避免占满事务缓冲区；
- 配置变更携带 `version` 或 `generation`（状态代次），客户端重连时重新拉取快照；
- 一次性事件携带请求 ID，避免进程死亡后的重复提交产生副作用。

数据库能被多个进程打开，和业务事务已经具备一致性保证是两回事。我们需要核对所用数据库类库的多进程能力、WAL（Write-Ahead Logging）与锁行为、数据失效通知和迁移时序。数据库升级只能有一个受控入口。schema（数据库结构）准备完成前，其他进程应停在带超时的等待状态，由这个入口完成迁移。

<!-- gracker-diagram: a224-21-single-state-owner -->
![跨进程静态变量不共享，状态需要唯一写入者与版本协议](../../assets/diagrams/ch21/a224-21-single-state-owner.png)

图：SharedPreferences MODE_MULTI_PROCESS不可靠；数据库迁移入口、WAL锁和失效通知仍要独立核对。

### 7. 面向进程死亡的恢复设计

这一节我们按最坏情况设计：远程进程可能因内存压力、组件生命周期结束、崩溃或系统策略而消失。生产环境的清理逻辑别指望 `Application.onTerminate()`：官方 API 文档明确说明，量产设备结束进程时不会调用这个方法，也不会执行其他应用清理代码。

绑定关系、正在运行的前台服务和用户可感知组件会影响系统对进程重要性的判断；进程寿命的最终裁决权仍在系统手里。

前台服务只适合用户能感知的持续任务，需要提供通知。Android 12 起，目标 API 31 及以上的应用从后台启动自己的前台服务，必须满足[后台启动豁免条件](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)，否则会抛出 `ForegroundServiceStartNotAllowedException`。

Android 14 起，目标 API 34 及以上的应用还要在 Manifest 里声明[服务类型](https://developer.android.com/develop/background-work/services/fgs/service-types)和所需权限。比如要用麦克风，即使满足后台启动豁免，系统在创建服务时仍会检查应用当时能否使用录音权限。只有「使用期间」的授权、又不符合相应例外条件时，后台创建服务可能抛出 `SecurityException`。

别靠空 Service、循环广播、主辅进程互相拉起或没有业务意义的前台服务保活。这些做法会增加功耗与内存开销，也可能触发系统限制。

更可靠的恢复路径包含：

- 客户端监听 Binder 死亡，清掉旧代理并按当前页面需求决定是否重连；
- 服务端把必要状态持久化，让请求具备幂等键或可恢复检查点（中断后可继续的位置）；
- 客户端保存可序列化、可重建的请求描述，不保存只能由旧进程内存解释的对象引用；
- 连接失败、初始化失败和业务失败使用不同错误码，分别制定逐步延长重试间隔的退避、降级和用户提示；
- 不再有页面或任务需要服务时及时解绑，让系统回收空闲进程。

如果一次冷启动很贵，应优先减少远程进程初始化量、缩短协议握手和缓存可复用产物。是否在首帧后预热，应由命中率和资源数据决定。


### 8. 多进程的观测方法

TTID、TTFD 跟着这次启动的 Activity 看。比如首页在主进程，就看主进程的首帧和首帧前的同步等待；目标 Activity 在 `:web`，就到 `:web` 看。只为 Service 或 Provider 拉起进程、没有启动 Activity 时，改记 `binder_ready`、`provider_ready` 或首个业务结果时间，并写清每个时点代表的可用能力。

<!-- material_id:2026-07-18-android17-boot-timing-startup-performance-monitoring -->
[`ActivityManager.addApplicationStartInfoCompletionListener()`](https://developer.android.com/reference/android/app/ActivityManager#addApplicationStartInfoCompletionListener(java.util.concurrent.Executor,%20java.util.function.Consumer%3Candroid.app.ApplicationStartInfo%3E))（API 35 起）以首帧绘制为启动完成的条件，不等 `reportFullyDrawn()`。建议用后台 Executor 接收异步回调。监听器最多触发一次，触发后自动移除。API 文档还写明，如果注册时启动已经完成，系统会立即把已有记录交给指定的 Executor。

但在 Android 17 的 [`AppStartInfoTracker`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java#723) 里，注册时只把监听器加到 UID 对应的列表，并不查询已有记录。等到[分发首帧通知](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java#622)时，系统也是按 UID 找监听器。主进程和 `:worker` 共用 UID，即便在 `:worker` 注册，收到的也可能是主进程的记录。要查已经结束的启动，直接查历史；要知道无界面的 `:worker` 何时能接单，就在调用方记录连接和业务就绪的时刻。

在 Trace 里看到 `ContentProvider.onCreate()`，怎么判断是访问 Provider 拉起了进程，还是启动 Activity 时顺带安装了它？Android 15（API 35）起，可以查 `ApplicationStartInfo` 里的进程名、启动原因和时间戳。`getReason()` 能告诉我们启动原因，比如桌面启动、Job、Push。返回 `START_REASON_CONTENT_PROVIDER` 时，说明是访问 Provider 触发了这次启动。不过，同一种原因可能涉及不同组件。要区分 Activity、Service、Broadcast 和 ContentProvider，Android 16（API 36）起可以直接查 `getStartComponent()`。[来源: getReason()](https://developer.android.com/reference/android/app/ApplicationStartInfo#getReason()) [来源: Android 17 的 Provider 启动记录](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java#479)

`ActivityManager.getHistoricalProcessStartReasons()` 从 API 35 起可用。系统用环形缓冲区保留近期记录，按时间倒序返回，里面可能有尚未完成的启动。旧记录也可能已经淘汰，或超出了这次查询的数量上限。别直接取第一条，先拿 PID（进程 ID）、进程名和本地记录的启动代次交叉核对。

如果 Service 声明了 `android:isolatedProcess="true"`，这两个观测入口都用不上。Android 17 的 [`ActivityManagerService`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#10866) 会拒绝隔离进程查历史或注册启动完成监听，抛出 `SecurityException`。[`AppStartInfoTracker.addStartInfoLocked()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java#588) 也不保存隔离 UID 的启动记录，换到主进程查历史同样找不到。可以在客户端给请求编号，分别记录发起绑定、收到 `onServiceConnected()` 和拿到首个业务结果的时间，再对照服务端 Trace。

在 Android 15、16 上排查普通 Service 冷启动，也建议用客户端的同一个时钟记录这几个时点，别直接拿 `binder_ready` 减 `START_TIMESTAMP_LAUNCH`。[`getStartupTimestamps()` 的文档](https://developer.android.com/reference/android/app/ApplicationStartInfo#getStartupTimestamps()) 提醒，Android 16 及以下由 Service 触发的启动，`START_TIMESTAMP_LAUNCH` 可能不准。

`getStartupTimestamps()` 返回的是单调时钟的读数，单位是纳秒。哪些时间戳能拿到，要看 `getStartupState()`。在 `STARTUP_STATE_STARTED` 阶段，文档只保证能读到 `START_TIMESTAMP_LAUNCH`，启动出错时也不保证有更多时间戳。到了 `STARTUP_STATE_FIRST_FRAME_DRAWN`，按文档还应能读到应用绑定、`Application.onCreate()` 和首帧的时间戳。`START_TIMESTAMP_FULLY_DRAWN` 取决于应用上报，用之前要先确认它存在。Android 10～14 没有这组启动记录，靠应用埋点和系统 Trace 关联请求。[来源: getStartupTimestamps()](https://developer.android.com/reference/android/app/ApplicationStartInfo#getStartupTimestamps())

从应用绑定到 `Application.onCreate()` 这段时间里，Provider 占了多少？先看 Android 17 普通绑定时的两个计时点：

- `START_TIMESTAMP_BIND_APPLICATION`：`system_server` 在调用 `thread.bindApplication()` 之前取值。这时应用主线程还没开始处理这条绑定消息。[来源: ActivityManagerService.attachApplicationLocked()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#5423)
- `START_TIMESTAMP_APPLICATION_ONCREATE`：应用主线程在调用 `Instrumentation.callApplicationOnCreate()` 之前取值。此时本批 Provider 已经发布，`Application.onCreate()` 还没执行。[来源: ActivityThread.handleBindApplication()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#8291)

先检查两个键是否都在，缺一个就别算。比如 Android 17 上，`ActivityThread` 在 `Application.onCreate()` 返回后才通过 `finishAttachApplication()` 上报先前的读数。如果系统关闭了等待应用完成绑定的开关，`ActivityManagerService` 会直接忽略这次上报。[来源: finishAttachApplication()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#5739)

两个值都在，也要确认它们来自同一次冷启动。Android 17 的 `AppStartInfoTracker` 补记这两个时间戳时，按包名和 UID 找到列表，只尝试写入最新一条记录，不按 PID 选记录。如果主进程和 `:worker` 同时启动，单看记录上的 PID 还不够。对不上各自的 Trace，就跳过这个样本。[来源: AppStartInfoTracker 查找列表](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java#568) [来源: 选取记录](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java#1213)

两个时间戳的差值不能全算在 Provider 头上。除了安装和发布 Provider，这段时间还包括传递绑定消息、等待主线程处理消息、创建 `Application` 和执行 `Instrumentation.onCreate()`。如果差值变大，我们可以在 Perfetto 里找到目标进程的 `bindApplication` 区间，看看前面埋的 `startup/AppInitProvider` 切片有没有跟着变长。切片没变长，就继续查构造、其他 Provider 和主线程调度。[来源: ActivityThread 处理绑定消息](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#2754)

每次远程进程启动我们建议至少记录：

| 维度 | 字段 | 诊断目的 |
| --- | --- | --- |
| 身份 | processName、pid（进程 ID）、versionName、启动代次 | 区分多次重启与版本差异 |
| 原因 | 业务入口、`getReason()`（API 35 起）、`getStartComponent()`（API 36 起） | 找出意外 Provider、广播或后台任务拉起 |
| 阶段 | Application 入口/出口、Provider、自定义 SDK、binder ready | 找出远程冷启动的长任务 |
| 主进程影响 | 首帧前 IPC 次数、同步等待、超时与降级 | 判断是否把远程成本传回主线程 |
| 资源 | PSS、RSS、Java/native heap、线程、FD（文件描述符） | 衡量拆分和预热的常驻代价 |
| 稳定性 | `binderDied`、重绑、崩溃、请求重放、失败率 | 验证进程死亡后的恢复质量 |

PSS 会按共享进程数分摊共享内存页，适合估算多个进程合计对系统内存的压力。RSS（Resident Set Size，常驻内存大小）统计当前驻留在物理内存中的私有页和共享页，已映射但未驻留的页不算。它适合观察单进程驻留趋势，和对象分配量是两回事。直接相加多个进程的 RSS 会重复计算共享页。

所以报告“多进程节省内存”时，我们要说明数字是按哪种方式统计出来的。


本地排查我们可以先用下面的命令确认进程、内存和长期存活情况：

```bash
adb shell dumpsys activity processes
adb shell dumpsys meminfo com.example.app
adb shell dumpsys procstats --hours 3
```

第一条查看当前进程与组件状态，第二条分项显示应用内存，第三条读取 `procstats`（系统长期记录的进程状态与内存统计）。不同 Android 版本与设备厂商的 `dumpsys` 文本格式可能变化，自动化采集更适合使用稳定 API、Perfetto 数据源，或只解析明确支持的系统版本。

Perfetto 是系统级时间线分析工具。分析时我们把主进程和远程进程放在同一时间轴上，关注进程创建、`bindApplication`、Provider 初始化、自定义 trace、Binder 阻塞、I/O 和 CPU 竞争。一次优化至少要回答三个问题：主进程首帧有没有改善，远程能力可用时间有没有变慢，合计资源与失败率是否可以接受。

### 检查清单

- [ ] 每个远程组件的 `android:process` 都有明确理由。
- [ ] 普通远程进程与 isolated process（隔离 UID、无自身权限）的权限假设已分别验证。
- [ ] Provider 的进程归属和自动初始化项已检查。
- [ ] `Application.getProcessName()` 分支覆盖所有已声明进程。
- [ ] 每个进程只创建本进程需要的 SDK、线程池和 native 状态。
- [ ] 首帧前没有无上限的同步 Binder、Provider 或锁等待。
- [ ] Binder 客户端处理超时、死亡、重绑、取消和请求幂等。
- [ ] 跨进程状态有唯一所有者，没有依赖 `MODE_MULTI_PROCESS`。
- [ ] 远程进程可被回收，恢复路径不依赖 `onTerminate()`。
- [ ] 预热实验同时比较命中率、TTID/TTFD、remote ready（远程能力可用时点）、PSS 和失败率。
- [ ] PSS/RSS 的统计方式和聚合方法已在报告中说明。
- [ ] 应用 Trace 与线上埋点能解释进程启动原因和阶段。API 35 起，普通应用进程可结合 `ApplicationStartInfo` 核对，注意 Service 启动时间戳的版本限制；隔离服务看客户端计时和服务端 Trace。

## 小结

Provider 治理我们先从最终 Manifest 建立清单，再按 TTID、TTFD 与功能首用划分必要性；删除自动入口后，必须用显式状态机补齐依赖、失败、安全和回归验证。单看 Provider 数量下降，说明不了治理是否有效。

多进程优化再按“确认隔离目标 → 明确组件归属 → 压缩每个进程的初始化集 → 设计可超时、可取消、可重连的异步协议”推进。普通绑定时随进程安装的那批 Provider 先于 `Application.onCreate()` 执行，只在后者按进程名分支，拦不住这批初始化。验收时我们同时观察目标页面首帧、远程能力 ready、全应用内存与进程死亡恢复，才能判断这次拆分是否值得。

## 参考资料

- [AOSP Android 17 `ActivityThread`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP Android 17 `ContentProvider`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/ContentProvider.java)
- [AOSP Android 17 `ContentProviderRecord`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ContentProviderRecord.java)
- [Android `<provider>` manifest 元素](https://developer.android.com/guide/topics/manifest/provider-element)
- [Manifest 合并规则](https://developer.android.com/build/manage-manifests)
- [Direct Boot 指南](https://developer.android.com/privacy-and-security/direct-boot)
- [Jetpack App Startup](https://developer.android.com/topic/libraries/app-startup)
- [Jetpack App Startup 发布说明](https://developer.android.com/jetpack/androidx/releases/startup)
- [Jetpack Startup 1.2.0 源码包](https://dl.google.com/dl/android/maven2/androidx/startup/startup-runtime/1.2.0/startup-runtime-1.2.0-sources.jar)
- [`ViewTreeObserver.registerFrameCommitCallback`](https://developer.android.com/reference/android/view/ViewTreeObserver)

- [Android 17 `StrictMode.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/StrictMode.java)：`allowThreadDiskWrites()` 对读写检测的影响。
- [Android 17 `ContentProviderHelper.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ContentProviderHelper.java)：获取 Provider、启动承载进程与通知发布结果。
- [Android 17 `ZygoteProcess.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/ZygoteProcess.java)：`startViaZygote()` 与 Zygote 请求路径。
- [Android 17 `Context.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/Context.java)：`MODE_MULTI_PROCESS` 的废弃说明与 `bindService()` 失败后的解绑要求。
- [Processes and threads overview](https://developer.android.com/guide/components/processes-and-threads)：组件进程、Binder 线程与 Provider 调用规则。
- [`Application` API reference](https://developer.android.com/reference/android/app/Application)：`getProcessName()` 与 `onCreate()` 生命周期边界。
- [Bound services overview](https://developer.android.com/develop/background-work/services/bound-services)：绑定生命周期与跨进程服务调用。
- [`ServiceConnection` API reference](https://developer.android.com/reference/android/content/ServiceConnection)：断连、binding 失效和重新绑定要求。
- [`IBinder` API reference](https://developer.android.com/reference/android/os/IBinder)：同步事务、`linkToDeath()` 与死亡通知。
- [`ApplicationStartInfo` API reference](https://developer.android.com/reference/android/app/ApplicationStartInfo)：启动原因、进程名、组件和时间戳。
- [`ActivityManager.getHistoricalProcessStartReasons()`](https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessStartReasons(int))：历史记录的顺序、容量与未完成状态。
- [Memory management overview](https://developer.android.com/topic/performance/memory-management)：PSS、RSS 与 Android 内存统计口径。
- [Handle WebView termination](https://developer.android.com/develop/ui/views/layout/webapps/handle-termination)：renderer process 退出与宿主恢复边界。
- [`WebView.setDataDirectorySuffix()`](https://developer.android.com/reference/android/webkit/WebView#setDataDirectorySuffix(java.lang.String))：多进程数据目录与调用时机。
- [`StartupTimingMetric`](https://developer.android.com/reference/kotlin/androidx/benchmark/macro/StartupTimingMetric) 与 [Macrobenchmark 指标](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)：首帧、完整显示与上报时机。
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)：系统版本、支持范围与帧时间对照。
- [App startup time](https://developer.android.com/topic/performance/vitals/launch-time)：TTID、TTFD 与启动测量边界。
- [Binder threading](https://source.android.com/docs/core/architecture/ipc/binder-threading)：异步节点串行、并发与本地调用边界。
- [Android Interface Definition Language](https://developer.android.com/develop/background-work/services/aidl)：远端线程池与本地 `oneway` 调用的区别。
- [`withTimeout`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-timeout.html)：协程取消与阻塞调用。
- [`dumpsys`](https://developer.android.com/tools/dumpsys)：`meminfo` 与 `procstats` 的参数和统计范围。
- [Java 类初始化边界](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4)：加载与首次主动使用是两个步骤。
