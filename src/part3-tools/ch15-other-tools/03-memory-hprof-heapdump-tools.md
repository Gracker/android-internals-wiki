---
title: 内存分析、HPROF 与 Heap Dump 工具
chapter: '15.3'
section: '15.3'
status: finalized
applicable_versions: Android 8 (API 26) – Android 17 (API 37)
last_verified: '2026-12-22'
last_source_verified_at: '2026-12-22'
last_body_apply_at: '2026-12-22'
verification_scope_note: '按 Android 17 源码核对转储目标、权限、采样与内存记账，按官方文档核对 MTE 设备条件、Android CLI 本地采集与 Crashlytics 事件选择。用合成样本检查 HPROF 转换和 Perfetto SQL，另用 protoc 检查采集配置。未连接设备、运行仪器化测试或下载生产数据。'
last_idle_audit_at: '2026-10-22'
last_verified_against: Android Studio Quail 2 release announcement (2026-07-16) + LeakCanary 2.14 UI-tests docs and tagged rule source + AOSP android-17.0.0_r1 (ART HPROF/Perfetto plugin, frameworks/base dumpheap, bionic malloc_debug/malloc_hooks, Perfetto producer/config/SQL) + Android NDK/AOSP MTE docs + Android Studio Heap Dump and Quail 2 release notes + Firebase Crashlytics heap dump preview + Android CLI 1.1.17205650 + Perfetto v59.1 (synthetic traces)
confidence: high
sources:
- type: aosp
  path: bionic/libc/memory/malloc_debug
- type: official
  path: https://developer.android.com/blog/posts/android-studio-quail-2-is-stable-multi-task-with-the-android-studio-ai-agent
- type: official
  path: https://developer.android.com/blog/posts/android-cli-skills-compose-previews-crashlytics-profiling
- type: official
  path: https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors
- type: official
  path: https://developer.android.com/tools/agents/android-cli/release-notes
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/signals_heaps
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/signals_heaps_list
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/signals_heaps_download
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/profiler_systemtrace
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/profiler_systemtrace_start
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/profiler_heapdump_capture
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/signals_crashes_list
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/signals_crashes_samples
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/signals_crashes_describe
- type: blog
  path: https://juejin.cn/post/7721150596523425802
- type: official
  path: https://developer.android.com/ndk/guides/arm-mte
- type: official
  path: https://source.android.com/docs/security/test/memory-safety/arm-mte
- type: official
  path: https://square.github.io/leakcanary/ui-tests/
- type: official
  path: https://square.github.io/leakcanary/leakcanary-for-releases/
- type: aosp
  path: art/runtime/hprof/hprof.cc
- type: aosp
  path: art/perfetto_hprof/perfetto_hprof.cc
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java
- type: aosp
  path: external/perfetto/src/profiling/memory/java_hprof_producer.cc
- type: aosp
  path: external/perfetto/src/profiling/memory/sampler.h
- type: aosp
  path: external/perfetto/src/profiling/common/producer_support.cc
- type: aosp
  path: external/perfetto/src/trace_processor/tables/profiler_tables.py
- type: official
  path: https://developer.android.com/studio/releases/past-releases/as-quail-2-release-notes
- type: official
  path: https://developer.android.com/studio/profile/capture-heap-dump
- type: official
  path: https://developer.android.com/tools/variables
- type: official
  path: https://developer.android.com/tools/agents/android-cli/commands/signals_heaps_describe
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: official
  path: https://perfetto.dev/docs/data-sources/java-heap-profiler
- type: official
  path: https://developer.android.com/ndk/guides/hwasan
- type: official
  path: https://developer.android.com/ndk/guides/wrap-script
- type: aosp
  path: dalvik/tools/hprof-conv/HprofConv.c
- type: aosp
  path: frameworks/base/core/java/android/os/Debug.java
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/Bitmap.java
- type: aosp
  path: system/memory/libmeminfo/libdmabufinfo/dmabuf_per_buffer_stats.cpp
- type: aosp
  path: system/memory/libmeminfo/androidprocheaps.cpp
- type: aosp
  path: external/perfetto/protos/perfetto/config/profiling/java_hprof_config.proto
- type: aosp
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/memory/heap_graph/heap_graph_class_aggregation.sql
- type: aosp
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/memory/heap_graph/helpers.sql
- type: aosp
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/memory/heap_graph/class_summary_tree.sql
- type: aosp
  path: external/perfetto/src/trace_processor/storage/stats.h
- type: aosp
  path: external/perfetto/src/trace_processor/importers/art_hprof/art_hprof_parser.cc
- type: blog
  path: Obsidian/Cubox/从 Hprof 源码初探虚拟机内存管理-2022-03-07.md
- type: blog
  path: Obsidian/DeepResearch/2026-05-03-app_exit_info_tracker_and_koom_fork_hprof.md
- type: obsidian
  path: OpenClaw定时任务/AutoResearchClaw调研报告/2026-05-03-app_exit_info_tracker_and_koom_fork_hprof.md
tags:
  - hprof
  - heap-dump
  - art
  - perfetto
  - java-hprof
  - memory-analysis
related_chapters:
- '10.1'
- '23.2'
- '17.3'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch15-other-tools/05-memory-tools.md
- src/part3-tools/ch15-other-tools/06-hprof-heapdump-javahprof-datasource.md
---

# 内存分析、HPROF（Java 堆快照文件） 与 Heap Dump 工具

退出页面后，应用的内存占用没降下来，先用 `dumpsys meminfo` 和 `smaps` 看哪个进程、哪类映射在涨。要查哪段 native 代码还在分配内存，用 heapprofd 采样。要查谁还持有已销毁的 `Activity`，看 Java 堆快照。想读对象的字段值，就抓完整 HPROF；想把引用图和卡顿发生的时刻放在同一条时间轴上，就用 Perfetto 的 `android.java_hprof`。

> 源码基线：AOSP（Android Open Source Project） `android-17.0.0_r1`；内核 `/proc`、dma-buf 与 MTE 相关说明以 `android17-6.18-2026-06_r6` 为准；较早版本只说明最低版本或行为差异。

## 按 Java、Native、图形与映射选择工具

### 先确定要测哪一种内存

拿到“应用内存上涨”这个现象，我们要先把内存分个类：Java 对象、C/C++ 分配器、匿名 `mmap`、文件映射、线程栈、Graphic Buffer、zRAM 中的换出页。每一类的采集接口和归因方式都不同；工具选错了，报告可能很完整，结论却指向另一类内存。

本文保留工具和系统接口中的英文名，方便与命令输出互相查找。`native` 指 C/C++ 代码和本地分配器一侧，ART（Android Runtime）管理 Java/Kotlin 对象。匿名 `mmap` 是没有文件作为后备存储的虚拟内存映射，Graphic Buffer 是图形管线跨组件共享的像素缓冲区，zRAM 则把换出页压缩后保存在内存中。

在这套词汇下再看记账：GC Root 是垃圾回收器遍历对象图时认定的根引用，VMA（Virtual Memory Area）是进程地址空间中属性连续的一段映射。PSS、RSS 和 USS 是三种进程页记账方式，后文会分别定义。

我们把工具按要回答的问题分成四类：

| 数据 | 能回答的问题 | 主要工具 |
| --- | --- | --- |
| Java 对象保留图 | 哪个 GC Root 仍能到达应销毁对象 | LeakCanary、Android Studio Heap Dump、MAT |
| 分配调用栈 | 哪条代码路径分配最多、当前仍保留多少采样分配 | heapprofd、ART 分配分析 |
| 进程与 VMA 记账 | PSS/RSS/USS 如何变化，内存落在哪类映射 | `dumpsys meminfo`、`showmap`、`procrank`、libmeminfo |
| 非法内存访问 | 哪里发生越界、释放后使用（use-after-free）或错误释放 | malloc debug、HWASan、MTE |

这里有几个词先说清楚。OOM（Out of Memory）是内存不足错误，native crash 指 C/C++ 代码或本地运行库中的崩溃。dma-buf 是内核中跨设备、跨进程共享缓冲区的机制，memtrack 是 Android 图形内存记账接口。LMKD（Low Memory Killer Daemon，低内存终止守护进程）根据系统内存压力选择终止进程，PSI（Pressure Stall Information）记录任务因 CPU、内存或 I/O 资源紧张而停顿的时间。

如果现场是 native crash，先保留崩溃记录，再查非法访问；如果进程被 LMKD 终止，就要对照系统当时的内存压力。单次内存快照通常只能帮我们提出假设。

### LeakCanary：发现应被回收的 Java 对象

#### 它观察的对象

LeakCanary 适合开发与测试阶段，本文固定使用 2.14 API，其他版本的 API、默认值与接入方式按各自源码核对。2.14 的默认观察器跟踪已经销毁的 `Activity`、`Fragment`、Fragment View 和 `Service`，以及已经执行 `onCleared()` 的 `ViewModel`。同一份源码还安装了 `RootViewWatcher`，按窗口类型与资源配置观察部分移除的根 View，例如 Dialog、Toast 等，Activity 根 View 与 PopupWindow 的处理各有分支。业务对象不在默认清单里时，我们可以在生命周期结束处把它交给 `ObjectWatcher`。

等待期结束时，如果弱引用还在观察表里，LeakCanary 就把对应的对象标为 retained。即使请求 GC 后它还在，也可能只是异步任务、动画、消息队列或测试操作尚未结束。我们还要沿引用链核对它的生命周期。

LeakCanary 2.14 的基础依赖应只进入 debug 构建变体。下面的配置用于避免把堆转储与分析代码带进 release APK。

```kotlin
dependencies {
    debugImplementation("com.squareup.leakcanary:leakcanary-android:2.14")
}
```

依赖合入后，自动安装组件会在主进程装好默认观察器，`Application` 里无需手工初始化。AndroidX Startup 是另一种可选的安装依赖，项目是否在用它，要以依赖分析为准。release 变体里有没有 LeakCanary，同样通过分析构建产物来确认。

#### 从弱引用到泄漏引用链

LeakCanary 的处理过程分为五段：

1. 生命周期观察器把应结束生命周期的对象交给 `ObjectWatcher`，后者登记 `KeyedWeakReference`。
2. 默认五秒等待期后，`moveToRetained()` 清理引用队列，并把仍在观察表中的对象标为 retained；这一步本身不先执行 GC。
3. `HeapDumpTrigger` 先问 `HeapDumpControl` 是否允许自动转储。允许转储或需要通知用户时，若保留对象计数大于零，就请求 GC 并重新计数。静默禁用时直接返回。
4. 复核后的计数满足可见态阈值或不可见态条件，且自动转储开关、测试/调试器限制与转储间隔等条件允许时，才调用堆转储接口。
5. Shark（LeakCanary 的堆分析器）解析 HPROF，从 GC Root 搜索到保留对象的引用路径，并按泄漏签名聚类。

修复时我们要看 GC Root 到目标对象的整条路径。报告中标红的引用是 Shark 筛出的可疑位置。路径里出现一个熟悉的类名，只说明它在引用链上，创建泄漏的是写入并保留那条引用的代码。

<!-- gracker-diagram: ch15-03-02-leakcanary-order -->
![LeakCanary 从弱引用到堆分析的实际顺序](../../assets/diagrams/ch15/ch15-03-02-leakcanary-order.png)

图：弱引用观察先产生 retained 候选，策略检查再 GC 复核，并在条件满足后转储分析。 固定 LeakCanary 2.14；默认等待五秒是检查延迟，五秒到了未必就有泄漏报告。

业务对象可在确定不再使用的位置显式观察。下面的函数要求调用方同时给出对象和生命周期结束原因，避免报告里只剩一个来历不明的类名。

```kotlin
fun watchAfterLifecycleEnd(instance: Any, reason: String) {
    require(reason.isNotBlank())
    AppWatcher.objectWatcher.expectWeaklyReachable(instance, reason)
}
```

这段代码只登记弱引用观察目标，不会延长对象生命周期。调用位置应紧邻真实的释放时点，`reason` 应写清哪个生命周期事件已经发生。

#### 配置等待时间与触发阈值

多数项目保留默认自动安装即可。需要自定义观察器或 `retainedDelayMillis` 时，应先覆盖自动安装资源。下面的资源关闭默认安装。

```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <bool name="leak_canary_watcher_auto_install">false</bool>
</resources>
```

关闭之后，我们就要在主进程安装观察器。下面的函数把等待时间作为测试配置输入。先测得业务有更长的正常清理窗口，才有理由偏离 2.14 的五秒默认值。

```kotlin
fun installLeakWatchers(
    application: Application,
    retainedDelayMillis: Long
) {
    require(retainedDelayMillis > 0)
    AppWatcher.manualInstall(
        application = application,
        retainedDelayMillis = retainedDelayMillis
    )
}
```

应用应从主进程的 `Application.onCreate()` 调用该函数一次。等待时间越长，暂时保留造成的误报越少，反馈也越慢。稳定复现的异常引用，修法在引用本身，延长等待时间只是把报告推迟。

堆转储策略属于 `LeakCanary.config`。2.14 默认可见态阈值为五个保留对象。不可见超过一个 `retainedDelayMillis` 后，仍有保留对象即可进入转储候选。上述计数在 GC 后复核，实际转储还受开关、调试器、测试环境和距上次转储的时间约束。下面的函数允许测试基础设施传入经过验证的可见态阈值。

```kotlin
fun setVisibleHeapDumpThreshold(retainedObjectCount: Int) {
    require(retainedObjectCount > 0)
    LeakCanary.config = LeakCanary.config.copy(
        retainedVisibleThreshold = retainedObjectCount
    )
}
```

该阈值只决定何时生成堆转储，保留对象的判定走的是另一条标准。自动化测试若只收集保留对象计数而不希望暂停进程，可在测试专用配置中关闭 `dumpHeap`。

<!-- gracker-diagram: ch15-03-03-watch-versus-dump-policy -->
![等待期、计数阈值与转储资格互相独立](../../assets/diagrams/ch15/ch15-03-03-watch-versus-dump-policy.png)

图：对象保留判定、GC 后计数和堆转储资格是三组不同条件。 提高阈值或延长等待只会改变反馈时机；异常强引用仍需在生命周期结束处修复。

#### 如何读一条报告

按以下顺序读泄漏引用链（leak trace）：

1. 确认目标对象的生命周期已经结束，复现步骤也已经完成。
2. 从 GC Root 往下看，区分静态字段、线程、JNI（Java Native Interface）全局引用和框架缓存。
3. 找到第一条生命周期不合理的强引用，核对它的写入和清理位置。
4. 修复后重复相同操作，等待保留对象消失，并确认没有换成另一条签名。

LeakCanary 的默认观察范围有限，单例、缓存和业务容器需要我们显式交给它观察。内存膨胀若表现为“大量仍然合法存活的对象”，就转到堆转储的 Histogram（按类汇总的对象直方图）和 Dominator Tree（支配树）上去找。两种视图分别侧重类分布与支配关系。

#### Android Studio LeakCanary task 与 CI 接入

CI（Continuous Integration，持续集成）里的泄漏检查要靠可重复的操作和明确的断言，一次人工截图只能当线索。

从 [Android Studio Quail 2（2026-07-16）](https://developer.android.com/studio/releases/past-releases/as-quail-2-release-notes#leakcanary) 起，Profiler 里有了单独的 LeakCanary 任务。应用仍在设备上运行并生成堆快照，开发机负责分析。我们可以在泄漏引用链中选中可疑对象，用 `Go to declaration` 跳回工程源码。找不到这个入口时，先核对 Android Studio 版本，单看设备的 Android API 级别判断不了。

几种入口的职责不同：

| 入口 | 适合的阶段 | 主要数据 | 限制 |
|---|---|---|---|
| LeakCanary 2.14 | 日常开发和手工走查 | 生命周期对象的泄漏引用链 | 默认观察范围有限，堆转储会暂停应用 |
| Android Studio LeakCanary task | 本地稳定复现后的源码定位 | 从泄漏引用链跳到工程源码 | 依赖 IDE、构建和被测 APK 版本匹配 |
| Memory Profiler Heap Dump | 对象数量、支配关系和通用 HPROF 检查 | 实例、retained size、引用关系 | 需要开发者判断生命周期是否合法 |
| 系统或线上触发 | 难以本地复现的内存限制现场 | 退出信息、受控 HPROF 或 profile | 受配额、隐私、磁盘和上传成本限制 |

LeakCanary 2.14 还提供 instrumentation 集成，即在设备上运行的 Android 仪器化测试中检查泄漏。主 APK 仍需保留基础 LeakCanary 的 debug 依赖，instrumentation 依赖只加入测试 APK。先在应用模块的 `build.gradle.kts` 里声明依赖：

```kotlin
dependencies {
    debugImplementation("com.squareup.leakcanary:leakcanary-android:2.14")
    androidTestImplementation(
        "com.squareup.leakcanary:leakcanary-android-instrumentation:2.14"
    )
}
```

再把下面的规则放进测试类，测试成功后才执行泄漏断言：

```kotlin
@get:Rule
val detectLeaksAfterTestSuccess = DetectLeaksAfterTestSuccess()
```

默认测试类检测或 `LeakAssertions` 类命中时，`HeapDumpControl` 会关闭常规自动堆转储。生命周期观察器与弱引用登记仍可工作。测试通过该规则或 `LeakAssertions.assertNoLeaks()` 显式触发检查。

使用 `ActivityScenarioRule` 时，规则顺序决定断言时点：把 `DetectLeaksAfterTestSuccess` 放在其外层，才能在 Activity 销毁后检查 Activity 泄漏。放在内层则在销毁前检查，可能发现随 Activity 销毁而消失的 Fragment 泄漏。需要覆盖两个时点时，应分别设置断言。

<!-- gracker-diagram: ch15-03-04-test-rule-order -->
![测试规则顺序决定泄漏断言发生在哪个生命周期点](../../assets/diagrams/ch15/ch15-03-04-test-rule-order.png)

图：外层规则在 Activity 销毁后断言，内层规则可在销毁前检查保留关系。 固定 2.14 的规则只在测试成功后分析，并在 finally 里清理观察表；要覆盖两个时点，就显式设置双断言。

对混淆 release 构建运行 instrumentation 测试，还要注意官方文档记录的 AGP 跨主 APK 与测试 APK 重写不一致问题；遇到相关运行时崩溃时，可按文档评估 Keeper 插件。

这类断言适合生命周期明确、操作可重复的端到端场景。测试应固定页面操作、空闲等待和后台任务清理。异步任务尚未结束时看到的保留对象，先按待观察处理，等清理结束再下结论。团队还可以维护少量确定性样例，例如单例保存 Activity、Fragment View binding 未清理、延迟消息、全局协程、Listener 未注销和 WebView/播放器未释放，用同一脚本同时验证“能发现”和“修复后消失”。

LeakCanary 2.14 为 release 构建另提供了实验性的 `leakcanary-android-release`，依赖名和 API 都可能变化。线上启用时，至少要有远程开关、低采样率、磁盘配额、充电/空闲条件、失败恢复、访问控制与过期策略。原始 HPROF 可能包含业务对象，默认留在本地。要上传，也优先上传 leak signature（按引用路径归并泄漏的签名）、裁剪后的引用路径和不含业务值的统计字段。

### MAT：离线分析 Java 堆对象图

#### HPROF 包含什么

MAT（Eclipse Memory Analyzer）用来离线分析 HPROF。我们要回答“对象为何仍可达”“谁支配了大量 Java 对象”，靠的就是 HPROF 这份某一时刻的托管堆快照：类、对象、字段、数组、线程与 GC Root 等信息都在里面。它的范围也要先看清楚：历史分配时序、malloc 分配区、未映射的 dma-buf 和 GPU（Graphics Processing Unit，图形处理器）驱动私有内存，都在这份快照之外。

在 Android Studio 里采集 HPROF，先按[官方说明](https://developer.android.com/studio/profile/capture-heap-dump)以 `debuggable` 模式分析应用，再选 `Analyze Memory Usage (Heap Dump)`。转储在应用进程内进行，采集时 Java 内存可能暂时上涨。要离线分析大堆、查看 Dominator Tree 和 Path to GC Roots，或用 OQL（Object Query Language，对象查询语言）查对象，可以把文件交给 MAT。

#### 采集与转换

`am dumpheap` 可以按进程名或 PID（Process ID，进程号）指定目标。加上 `-g` 后，[`ActivityThread.handleDumpHeap()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#7698) 会在转储前调用两次 `System.gc()`，中间调用 `System.runFinalization()`。下面用目标进程当前的 PID 组成设备端和主机端的文件名。

```bash
: "${APP_PID:?Set APP_PID to the target process id}"
remote_hprof="/data/local/tmp/app-${APP_PID}.hprof"
local_hprof="./app-${APP_PID}-android.hprof"

adb shell am dumpheap -g "${APP_PID}" "${remote_hprof}" &&
adb pull "${remote_hprof}" "${local_hprof}"
```

`-g` 能减少已经不可达却尚未回收的对象，GC 时机与堆状态仍然受运行时影响。转储权限由 [`ActivityManagerService.enforceDebuggable()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#6922) 把关：面向量产设备的 user 构建上，只有 debuggable 应用有转储资格，`profileable` 声明换不到这项资格。要转储其他目标，得用 userdebug/eng 这类可调试系统构建。

文件名里的 PID 有助于区分目标，不过 PID 会复用，所以我们要把采集时间、构建与进程身份一起保存，返回码、文件大小和文件哈希同样要检查。采集过程会暂停应用并增加临时内存，是一次有扰动的观测。

MAT 打不开 Android HPROF 时，可用 Android SDK（Software Development Kit） Platform-Tools 的 `hprof-conv` 转为标准 Java SE HPROF。下面用 [`ANDROID_HOME`](https://developer.android.com/tools/variables) 指定 SDK 根目录。旧变量 `ANDROID_SDK_ROOT` 已弃用。

```bash
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK directory}"
: "${APP_PID:?Set APP_PID to the process id used for capture}"
input_hprof="./app-${APP_PID}-android.hprof"
output_hprof="./app-${APP_PID}-mat.hprof"

"${ANDROID_HOME}/platform-tools/hprof-conv" \
    "${input_hprof}" \
    "${output_hprof}"
```

先留一份 Android 原件，再把转换后的文件交给 MAT。[`hprof-conv`](https://android.googlesource.com/platform/dalvik/+/refs/tags/android-17.0.0_r1/tools/hprof-conv/HprofConv.c#516) 把 1.0.3 转成 1.0.2 时会去掉区分 app、zygote 和 image 的 `HPROF_HEAP_DUMP_INFO`，还会把 `HPROF_ROOT_DEBUGGER` 等 Android 扩展类型改成 `HPROF_ROOT_UNKNOWN`。如果要追查某个对象属于哪个堆、为什么成了 GC Root，就回到原件核对。native 分配、dma-buf 或 GPU 数据，转换这一步也补不上。Android Studio 从 Past Recordings 导出的文件是否需要转换，以 MAT 的解析结果为准。

#### 四个概念

- **Shallow size**：对象本身在 Java 堆中占用的字节，不包含它引用的对象。
- **Retained size**：支配关系下，移除该对象后可一并变为不可达的对象大小估计。
- **Dominator**：从任意 GC Root 到目标对象的所有路径都经过的对象。
- **Path to GC Roots**：目标对象到 GC Root 的引用路径；分析泄漏时通常排除 weak、soft 和 phantom references，这三类引用不会像普通强引用那样无条件阻止对象回收。

Retained size 很大，说明该对象控制着大块对象图。这些字节最初是谁分配的，我们要去查相应的分配记录或已采集的分配调用栈。对象引用链本身只描述持有关系，创建它的调用路径要从分配栈里找。Histogram 中数量最多的类也只是嫌疑对象：缓存、预加载和池化对象都可能有着合法的生命周期。

<!-- gracker-diagram: ch15-03-05-reference-and-dominator -->
![对象引用、支配关系与分配来源是不同坐标](../../assets/diagrams/ch15/ch15-03-05-reference-and-dominator.png)

图：示例中 Owner 支配自身和 Data，共享对象仍能沿 Cache 路径到达。 字节为示意，非实测。Owner retained = 10 + 20，Shared 那一份不计入。引用链只给出持有关系，分配调用栈要另找。

#### 一套可复现的 MAT 流程

1. 固定应用版本、设备、测试账号和操作脚本，预热到稳定状态。
2. 执行基线操作并采集 HPROF A。
3. 重复进入和退出目标场景，等待异步清理完成，再采集 HPROF B。
4. 比较 Histogram，找出实例数与 shallow size（浅大小）持续增加的类。
5. 在 B 中按 retained size（保留大小）查看 Dominator Tree。
6. 对目标实例执行 Path to GC Roots，排除弱引用，找到第一条异常强引用。
7. 回到源码验证写入、移除和生命周期，修复后以同一脚本复测。

单个 HPROF 适合判断持有关系，两份或多份同条件 HPROF 才适合判断增长。对象数量上涨一次也可能来自懒加载，我们要用重复轮次确认它是否停止增长并趋于稳定。


#### Bitmap 像素数据的版本差异

Android 8.0 起，普通软件 Bitmap 的像素数据由 native 堆管理，Java `Bitmap` 对象主要保存 native 指针和元数据。MAT 里我们看到的是 Java 封装对象与引用关系，完整像素内存则要从标准 HPROF 之外去找。

Android Studio Heap Dump 会为部分框架类型提供 Native Size 和 Bitmap 预览，这属于 Android Studio 的增强信息。`dumpsys meminfo` 的 `Graphics`、`Native Heap` 与 Bitmap 预览，我们要一起看。图像数据位于 Graphic Buffer 时，还要转到 dma-buf 工具。

### heapprofd：按调用栈采样堆分配

#### Native 模式的模型

确认增长落在 native 一侧后，我们要的就是分配调用栈。heapprofd 从 Android 10 起作为 Perfetto 数据源提供：native 模式拦截 `malloc/free`、`new/delete` 等分配器调用，对分配按字节概率采样，把寄存器、栈和分配/释放记录送给独立的 heapprofd 进程去展开和聚合。

采样间隔设为 `n` 字节，单次分配不到 `n` 字节也可能被采到，可以理解为每个字节约有 `1/n` 的机会命中。[`Sampler::SampleSize()`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/sampler.h#56) 用命中次数乘以 `n` 估算这类分配的字节数。单次请求达到或超过 `n` 时，则直接按请求字节数记账。所以读结果时，某条调用栈没出现在样本里，单凭这一点排除不了小块分配。

`HeapprofdConfig` 要求为每个采集的堆显式指定非零间隔，Android 12 以前设为 0 还可能导致目标进程崩溃。`tools/heap_profile` 默认写入 4096 字节；设为 1 会记录每次分配，记录量和对目标进程的扰动也随之增加。

我们先把三个数分开：heapprofd 的存活视图估算采集期间分配且尚未释放的字节数，`malloc_info()` 反映分配器内部状态，Native Heap RSS 统计这类映射当前驻留的页。调用 `free()` 后，分配器可能把空闲块留在 arena（批量管理内存的预留区）里复用。即使 heapprofd 已记下释放，RSS 也未必同步下降。

<!-- gracker-diagram: ch15-03-07-allocator-versus-pages -->
![分配器存活字节与进程驻留页为什么不同](../../assets/diagrams/ch15/ch15-03-07-allocator-versus-pages.png)

图：分配记录、分配器保留空间和内核页记账分别回答不同的问题。页粒度、碎片、独立 `mmap` 和换出到 zRAM 的页都会影响读数。

#### 权限与目标

普通 Shell 会话在 user 构建上分析应用时，需满足目标 `debuggable` 或允许 shell profiling 等权限条件。受信任系统会话对平台 UID、SDK sandbox 与 isolated UID 另有分支，详见后文 `CanProfile()`。`debuggable` 开放完整调试能力，`profileable` 则只允许 shell 使用受支持的性能分析接口。release 性能构建，我们可以用下面这份完整的清单结构开放本地 shell 分析。

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <profileable android:shell="true" />
    </application>
</manifest>
```

[`<profileable>`](https://developer.android.com/guide/topics/manifest/profileable-element) 从 API 29 起可用。API 30 新增的 `android:enabled` 默认为 `true`；关掉它之后，`android:shell="true"` 还留着也开放不了分析。shell 分析放行之后，应用的 `debuggable` 属性照旧，shell 也没有因此获得任意读取进程内存的权限。具体能拿到什么取决于数据源：heapprofd 给出采样分配栈，`android.java_hprof` 在通过权限检查后可以提供对象引用图。userdebug/eng 上可分析的进程更多，但 SELinux 仍会限制少数关键服务。

#### 推荐命令

Perfetto 的 `tools/heap_profile` 会构造配置、启动会话、拉取原始 trace 并生成 pprof 兼容的聚合分析文件。下面的命令要求调用方提供真实进程名与连续转储间隔。会话一直运行到按下 `Ctrl-C`。

```bash
: "${PERFETTO_ROOT:?Set PERFETTO_ROOT to a Perfetto source checkout}"
: "${TARGET_PROCESS:?Set TARGET_PROCESS to the exact process cmdline}"
: "${DUMP_INTERVAL_MS:?Set DUMP_INTERVAL_MS from the test sampling plan}"

"${PERFETTO_ROOT}/tools/heap_profile" android \
    -n "${TARGET_PROCESS}" \
    -c "${DUMP_INTERVAL_MS}"
```

省略 `-i` 时，[`tools/heap_profile`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/tools/heap_profile#780) 使用 4096 字节间隔。省略 `-d` 时持续到中断。结果目录中的 `raw-trace` 可直接交给 Perfetto UI。按进程名采集会匹配已经运行的进程，也会覆盖会话开始后新启动的同名进程。按 PID 只跟踪当前实例。

需要把堆数据与调度、Binder（Android 进程间调用）或自定义 trace 放入同一会话时，可手写 TraceConfig，也就是 Perfetto 的采集配置。下面的配置使用 `tools/heap_profile` 的默认 trace 缓冲区、共享内存、采样间隔和阻塞策略，目标是 userdebug 构建上的真实平台进程 `system_server`，会话由操作者中断。

```protobuf
buffers {
  size_kb: 63488
}

data_sources {
  config {
    name: "android.heapprofd"
    heapprofd_config {
      shmem_size_bytes: 8388608
      sampling_interval_bytes: 4096
      block_client: true
      process_cmdline: "system_server"
    }
  }
}

duration_ms: 0
write_into_file: true
```

`process_cmdline` 可覆盖已运行及后续启动的匹配进程。`block_client` 在共享内存写满时会暂停目标分配线程，因此高分配率测试还要检查 trace 统计和业务时延。

我们不要把示例改成 `all: true`。配置文件的注释特别提醒，在未经修改的 userdebug 系统上，这可能导致 Zygote 启动新进程时崩溃。若要改成应用进程，应替换为设备上 `/proc/<pid>/cmdline` 的精确值，并满足前述 AndroidManifest 条件。配置字段以 [`heapprofd_config.proto`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/heapprofd_config.proto) 为准。文本配置交给 Perfetto CLI（命令行工具）时要使用 `--txt`。

<!-- gracker-diagram: ch15-03-08-heapprofd-data-path -->
![heapprofd 的采样、传输与聚合路径](../../assets/diagrams/ch15/ch15-03-08-heapprofd-data-path.png)

图：配置选中目标后，分配器按字节采样，将栈与分配/释放信息交给独立进程聚合。 间隔与缓冲策略会改变精度和扰动；block_client 可能在共享内存写满时阻塞目标分配线程。

#### ART（Android Runtime，Android 运行时） 分配分析

Java 对象分配得太频繁时，我们也可以用 heapprofd 来看：Android 12 起，它还能选择 ART 注册的 `com.android.art` heap，记录 Java 对象的分配调用栈、类型、累计字节和次数。

下面的命令要求调用方提供真实进程名，并一直采集到操作者中断。

```bash
: "${PERFETTO_ROOT:?Set PERFETTO_ROOT to a Perfetto source checkout}"
: "${TARGET_PROCESS:?Set TARGET_PROCESS to the exact app process cmdline}"

"${PERFETTO_ROOT}/tools/heap_profile" android \
    -n "${TARGET_PROCESS}" \
    --heaps com.android.art
```

`com.android.art` 是 ART 注册的 heap 名称。采样能告诉我们哪些调用栈频繁创建哪类对象，对象何时被 GC 回收则不在记录里。要查快照里谁还持有某个对象，可以用 LeakCanary 或 MAT 分析 HPROF。单份快照也给不出回收时刻。[来源: Perfetto ART 分配采样](https://perfetto.dev/docs/data-sources/native-heap-profiler#art-allocation-profiling)

#### 读火焰图

我们看火焰图，方框按调用栈逐层堆叠，宽度表示该视角下估算的分配字节或次数。它展示的是聚合调用路径，真实时间线不在其中。

Native 快照常见的两个视角是：

- 累计分配：时间窗内该调用栈分配过多少估算字节或次数，包含已经释放的分配。
- 快照时仍存活：到该快照尚未收到 free 记录的采样分配，适合寻找持续增长的 native 路径。

快照里还有存活分配，可能是缓存仍在使用这块内存，也可能是采集结束时程序还没执行到 `free()`。如果业务生命周期已经结束，同一调用栈的存活分配在连续快照中还在增长，我们就要回到代码里核对释放路径。

#### 空报告与异常栈

结果为空、缺样本或栈看着异常时，我们先对照这几种情况：

- 结果为空：检查包是否 `debuggable/profileable`、目标进程名是否匹配、是否存在并发 heapprofd 会话。
- 启动阶段缺样本：运行时挂接会有延迟；按进程名启动会话通常比进程启动后按 PID 连接覆盖更早。
- 缓冲区溢出（buffer overrun）：短暂峰值可增大 `--shmem-size`；持续过载应增大 `--interval`，接受较低精度。
- native 符号缺失：提供与二进制 Build ID（构建产物的唯一标识）匹配的未剥离符号，再执行 Perfetto 符号化。
- Java 帧出现 `[DEDUPED]`：ART 的 identical code folding（ICF，相同机器码折叠）让多个方法共享代码，显示名不一定是执行的那个方法。

旧设备还要核对 [heapprofd 的已知限制](https://perfetto.dev/docs/data-sources/native-heap-profiler#known-issues-android11)。Android 10、11 的 64 位设备采不到 32 位进程，Android 10 还缺 x86/x86_64 支持。这两个版本上，共享内存过小又启用 `block_client`，可能卡住目标进程。启动阶段可能缺少部分栈帧的名称，`dump_at_max` 报告里的对象数也可能不准。Android 12、13 上若 Java 栈顶只有一帧 `unknown`，先核对 ART 模块版本；Android 13 QPR1 已修复这个展开问题。

“heapprofd 开销低于某个百分比”没有普适数字可写：分配率、采样间隔、栈深、线程数和缓冲策略都会改变扰动，扰动有多大，要在目标设备上对比开启前后的业务指标。

### `dumpsys meminfo`：进程内存记账快照

#### 采集方式

我们用下面的命令采集，它要求调用方提供真实包名，分别输出默认分类、ART 细项、摘要，以及加载过该包的全部进程。

```bash
: "${APP_PACKAGE:?Set APP_PACKAGE to the installed application id}"

adb shell dumpsys meminfo "${APP_PACKAGE}"
adb shell dumpsys meminfo -d "${APP_PACKAGE}"
adb shell dumpsys meminfo -s "${APP_PACKAGE}"
adb shell dumpsys meminfo --package "${APP_PACKAGE}"
```

`-d` 增加 Dalvik/ART 子项。`-s` 跳过内存分类明细表，保留 App Summary；应用进程的输出还可能有 Objects 等统计。`--package` 把参数解释为包名，并输出所有已经加载该包的进程，适合核对 `:remote` 或其他辅助进程。WebView 渲染进程只有加载了该包，才会出现在这份列表里。选项解析可在 [`ActivityManagerService`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#13030) 中核对。

#### PSS、RSS、USS 与 swap

| 指标 | 含义 | 适合回答的问题 |
| --- | --- | --- |
| RSS（Resident Set Size） | 当前驻留的共享页与私有页总和，共享页在每个进程重复计算 | 单进程驻留集如何变化 |
| PSS（Proportional Set Size） | 私有页加共享页按内核映射计数等规则分摊后的份额 | 进程对系统内存压力的近似贡献 |
| USS（Unique Set Size） | Private Clean 与 Private Dirty 之和 | 该进程独占的驻留页有多少 |
| Swap / SwapPss | 已换出页，SwapPss 对共享换出页按比例分摊 | 是否已有工作集换出到 zRAM/swap |

PSS 可以避免共享页在进程间重复记账，但我们要是把所有进程 PSS 相加，也凑不出整机全部物理内存：内核自身、未映射页、设备内存和统计时刻变化，都落在这套进程统计之外。

内核提供 SwapPss 时，`Debug.MemoryInfo.getTotalPss()` 会把按比例分摊的换出页加入总值。解析脚本应保存原始列名和系统版本，避免把 `TOTAL PSS` 与单独显示的 swap 列重复相加。


Private Dirty 表示页面由该进程独占且内容已经改变，这类页面没法像干净文件页那样直接丢弃。匿名页和私有 COW（Copy-on-Write，写时复制）页仍可换出到 zRAM/swap。可回写文件的共享脏页属于另一种记账，与 Private Dirty 分开看。Private Clean 多为可从文件重新加载的私有页，内存压力下更容易回收。

#### 分类行与 App Summary

App Summary 把 PSS 和 RSS 并排列出。下面我们解释 `Pss(KB)` 这一列，`Rss(KB)` 按驻留页另算。

- `Java Heap`：ART 托管堆的私有部分以及归入 Java 堆的 ART 映射。
- `Native Heap`：默认 native 分配器对应的 Private Dirty malloc 空间。
- `Code`：`.so`、`.jar`、`.apk`、`.dex`、`.oat` 等代码与静态资源的私有部分。
- `Stack`：Java 与 native 线程栈的 Private Dirty。
- `Graphics`：Gfx、EGL（图形上下文与窗口系统接口）、GL（OpenGL 图形 API）的 private 统计，部分数据来自 memtrack。
- `Private Other`：尚未归入前述类别的 Private Clean/Dirty。
- `System`：`TOTAL PSS` 减去 Private Clean 和 Private Dirty。除了共享页的分摊值，内核提供 SwapPss 时，这一项也包含 SwapPss。

我们读 App Summary 时要注意，它的算法与逐行求和不同：[`Debug.MemoryInfo`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java#720) 会把 private 与 shared 部分重新归组。`Graphics` 还受图形驱动的 memtrack 报告质量影响，源码也明确保留了误报警告。

#### 如何判断“持续增长”

我们要做一轮可靠的趋势测试，先固定进程状态和业务动作：

1. 冷启动或预热到约定状态，记录 PID、构建号和第一次快照。
2. 重复同一操作若干轮，每轮等待异步任务与动画结束。
3. 同时保存 `TOTAL PSS`、RSS、SwapPss、Java Heap、Native Heap、Graphics 和进程列表。
4. 观察数值是否停止继续增长并趋于稳定，必要时再抓 HPROF、heapprofd 或 dma-buf 明细。

PSS 一次没回落，我们先别急着往泄漏上想。Java 堆可能保留已提交空间，native 分配器也可能保留 arena 供后续分配使用。图片和代码缓存、尚未销毁的线程池都会影响读数。我们先看哪一项连续增长，再对照对象生命周期和分配调用栈。

### `showmap`、`procrank` 与 libmeminfo

#### `showmap`：逐个 VMA 查看

我们用 `showmap` 读取 `/proc/<pid>/smaps`，它按 VMA 输出 VSS（Virtual Set Size，虚拟地址范围总量）、RSS、PSS、private/shared clean/dirty、swap 等字段。下面的命令要求调用方提供真实 PID，同时显示地址并禁止合并同名 VMA。

```bash
: "${APP_PID:?Set APP_PID to the target process id}"
adb shell showmap -a -v "${APP_PID}"
```

`-a` 显示虚拟地址，`-v` 保留每个 VMA。读输出时，除了 `[anon:libc_malloc]`，还要找以 `[anon:scudo:` 开头的映射，[libmeminfo](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/androidprocheaps.cpp#56) 会把它们都归入 Native Heap。`.so/.dex/.apk` 是文件映射，大型匿名 `mmap` 未必属于 malloc。这条命令的数据来自 procfs，也就是内核导出进程和系统状态的伪文件系统。SELinux 执行强制访问控制，所以实际能读到哪些 `/proc/<pid>/smaps`，由 user 构建、SELinux 和 procfs 权限决定，商用设备上 shell 的可见范围以实际权限为准。

我们读 `showmap` 时，看到的是已经映射进该进程地址空间的页。只持有 dma-buf fd（file descriptor，文件描述符）、仅由 GPU/内核引用或映射在其他进程的缓冲区，可能就不会出现在目标 VMA 里。

#### `procrank`：跨进程排序

下面的命令分别按 PSS、USS、RSS 和 swap 排序全系统进程。

```bash
adb shell procrank -p
adb shell procrank -u
adb shell procrank -r
adb shell procrank -s
```

默认排序已经是 PSS，显式参数便于保存实验脚本。`procrank` 是否被产品镜像打包、shell 能读取多少进程，都由设备构建决定。缺少命令时，我们可以在 AOSP 构建中生成对应可执行文件。

`procrank` 适合找出大进程。下一个被 LMKD 终止的对象，判断权在 LMKD 手里——它还会结合 PSI、thrashing（页面反复回收后又被访问的抖动）、swap、`oom_score_adj`（内核选择低内存终止对象时使用的优先级）和产品策略。`procrank -o` 展示 oom score 维度时，也只是一张当前快照。

#### libmeminfo 的源码分工

libmeminfo 是平台内部的 C++ 库，应用 SDK 里没有这个 API，实现位于独立仓库 `platform/system/memory/libmeminfo`。我们把它的源码分工列在下表：

| 模块 | 职责 |
| --- | --- |
| [`procmeminfo.cpp`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/procmeminfo.cpp) | 解析 `smaps`/`smaps_rollup`、`pagemap`，管理 working set（近期被访问的工作集） |
| [`androidprocheaps.cpp`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/androidprocheaps.cpp) | 把 VMA 归入 Android 堆类别 |
| [`libsmapinfo/smapinfo.cpp`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/libsmapinfo/smapinfo.cpp) | 为 `showmap`、`procrank`、`librank` 提供统计与输出 |
| [`libdmabufinfo`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/libdmabufinfo/) | 读取 dma-buf 引用、映射和逐缓冲区统计 |

`ProcMemInfo::ResetWorkingSet()` 会向 `/proc/<pid>/clear_refs` 写入 `1`。这类接口需要特权，还会改变 working-set 统计状态，我们做常规应用采集时别直接照搬。

内核 PSS/smaps 生成逻辑可从 [`fs/proc/task_mmu.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/task_mmu.c) 核对。libmeminfo 是读者与分类器，页表和映射状态仍由内核提供。

### Graphics 与 dma-buf：从 memtrack 转向缓冲区归因

Graphics 这一项上涨时，我们要先弄清它和 `showmap` 的关系：`dumpsys meminfo` 的 `Graphics` 与 `showmap` 中所有 `/dev` 映射是两回事，[`android_os_Debug.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp#130) 会通过图形内存记账接口 libmemtrack 获取 smaps 未覆盖的 graphics、GL 和 other PSS，再合入 `Debug.MemoryInfo`。

图形内存上涨时，我们可以按以下顺序收集：

1. 用 `dumpsys meminfo` 区分 Java Heap、Native Heap、Graphics 与 System。
2. 用 `showmap` 查找目标进程已映射的匿名区、图像映射和分配器 heap。
3. 设备包含工具且权限允许时，用 `dmabuf_dump` 查看 fd/map 引用、inode、exporter 和跨进程共享。
4. 用 `dumpsys SurfaceFlinger` 核对 layer、BufferQueue 与 surface 生命周期。
5. 用 Perfetto 把上涨时刻与应用、RenderThread、SurfaceFlinger、Camera/Codec 活动放在同一时间轴。

这里的 map 是进程建立的内存映射，inode 是用于识别同一个 dma-buf 内核对象的编号，exporter 是创建并导出缓冲区的驱动或组件。SurfaceFlinger 以 layer 为合成单元，BufferQueue 则连接图形缓冲区的生产者与消费者。

下面的第一条命令要求调用方提供真实 PID，用于查看该进程引用或映射的 dma-buf。第二条命令请求全系统逐缓冲区、exporter 与 device 统计。

```bash
: "${APP_PID:?Set APP_PID to the target process id}"
adb shell dmabuf_dump "${APP_PID}"
adb shell dmabuf_dump -b
```

带 PID 的输出只覆盖该进程持有 fd 或建立映射的缓冲区。`-b` 面向全系统，参数里不带 PID。能否使用这条命令，还要看产品镜像是否包含它。

[`GetDmabufPerBufferStats()`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/libdmabufinfo/dmabuf_per_buffer_stats.cpp#23) 先读 BPF 迭代器，失败后再读 sysfs。进程的 fd 和映射则从 `/proc/<pid>/fdinfo` 和 `/proc/<pid>/maps` 查。看到 `Unable to read DMA-BUF per-buffer stats from device` 时，我们先检查设备提供的统计接口和 SELinux 权限；空表说明的是统计没读到，别当成零占用。每进程总量会在共享缓冲区上重复显示，系统唯一总量要按 inode 去重。实现依据见 [`dmabuf_dump.cpp`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/libdmabufinfo/tools/dmabuf_dump.cpp)。

<!-- gracker-diagram: ch15-03-10-graphics-shared-identity -->
![dma-buf 的 fd、映射与跨进程去重](../../assets/diagrams/ch15/ch15-03-10-graphics-shared-identity.png)

图：进程可以通过 fd 或映射持有同一个 dma-buf，VMA 只覆盖已映射的地址空间。 同一时点的系统唯一总量按 inode 去重；各进程统计可能重复显示同一共享缓冲区。

dma-buf 的内核对象、文件描述符与 attachment（设备附加到共享缓冲区后建立的关系）生命周期见 [`drivers/dma-buf/dma-buf.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)。图形缓冲区的分配与跨进程共享原理参见 §2.8 [DMA-BUF 与 Gralloc](../../part1-fundamentals/ch02-rendering/08-bufferqueue-gralloc-sync-fence.md)。

### malloc debug：给分配器增加检查与记录

malloc debug 从 API 24 起提供。它在正常分配器前加入 shim（位于调用方与原分配器之间的转发层），可为 `malloc/free/calloc/realloc` 等调用增加 guard、填充值、指针校验、释放隔离区和分配调用栈。guard 是放在分配块前后的哨兵字节，用于发现越界改写。释放隔离区则暂缓复用已释放内存，以提高 use-after-free 的检出机会。

它适合可控测试，性能基准或生产常开都不合适：`backtrace`（分配调用栈记录）会让分配显著变慢，`free_track` 会延迟释放，`guard` 会增加每次分配大小。这些选项都在改变被测进程。

#### debuggable 应用的 `wrap.sh`

没有 root 权限的应用可在 API 27 及以上按 NDK（Native Development Kit） `wrap.sh` 方式为 debuggable APK 设置环境。下面的脚本用于 API 29 及以上，启动时先关闭 backtrace，收到信号再开启。`verbose` 用来恢复默认关闭的提示日志。API 27、28 默认就有这些日志，去掉 `verbose`。

```sh
#!/system/bin/sh
export LIBC_DEBUG_MALLOC_OPTIONS="backtrace_enable_on_signal verbose"
exec "$@"
```

脚本应按 ABI（Application Binary Interface，应用二进制接口）放入 Android Studio 工程的 `src/main/resources/lib/<abi>/wrap.sh`，同时把 JNI 库的 `useLegacyPackaging` 设为 `true`，并保证 APK 是 debuggable。`wrap.sh` 是 API 27 加入的应用入口。malloc debug 自身从 API 24 提供。直接写 `wrap.<package>` 属性更适合具有 root 权限的平台调试。

Android 12 的 bionic README 还记录了 `wrap.<APP>` 属性可能失效的兼容问题：在有 root 权限的测试设备上，规避方式是把 `dalvik.vm.force-java-zygote-fork-loop` 设为 `true`，再停止并启动 Android framework。Zygote（应用进程孵化器）负责派生应用进程，该属性让它使用 Java fork loop。重启会中断正在运行的应用，执行前应保存采集现场。

#### 选择选项

| 目标 | 选项 |
| --- | --- |
| 记录分配栈 | `backtrace` 或 `backtrace_enable_on_signal` |
| 检测前后越界写 | `guard`、`front_guard`、`rear_guard` |
| 增加 use-after-free 命中机会 | `free_track` |
| 验证传给 `free/realloc/malloc_usable_size` 的指针 | `verify_pointers` |
| 只记录指定大小的分配栈（API 34 起，配合 `backtrace`） | 用 `backtrace_min_size`、`backtrace_max_size` 指定范围；精确匹配用 `backtrace_size`，它会覆盖前两项 |
| 扫描不可达的 native 分配（API 34 起） | `check_unreachable_on_signal` |

我们先从 malloc debug 日志核对 PID 和信号编号，确认当前 shell 有权给目标进程发信号。再按进程实际启用的选项选择[对应的信号](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/memory/malloc_debug/README.md#116)。上面的 `wrap.sh` 没有配置不可达内存扫描，不要给这个进程发 `-48`。

```bash
: "${APP_PID:?Set APP_PID to the target process id}"
adb shell kill -45 "${APP_PID}"  # SIGRTMAX-19：切换 backtrace
# 确认记录已开启，复现目标操作后再请求转储（API 28 起）
adb shell kill -47 "${APP_PID}"  # SIGRTMAX-17：请求 backtrace heap dump
```

从 API 34 起，只有配置了 [`check_unreachable_on_signal`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/memory/malloc_debug/README.md#217)，且日志提示用 `kill -48` 触发扫描时，才对该进程执行下面的命令。

```bash
: "${APP_PID:?Set APP_PID to the process configured for unreachable scans}"
adb shell kill -48 "${APP_PID}"  # SIGRTMAX-16：请求 unreachable scan
```

转储和扫描都要等到下一次 `malloc`、`free` 等调用才执行。受保护进程还可能因权限不足而扫描失败。没有输出时，我们先确认触发条件；这只说明本次扫描没有产出，有没有泄漏还下不了结论。

另一条入口是 `dumpsys meminfo --unreachable <process>`。libmemunreachable 会在 native 地址空间中做保守的可达性扫描，报告没有从已知根扫描到的分配。下面的命令要求调用方提供 PID，再请求目标进程执行扫描。

```bash
: "${APP_PID:?Set APP_PID to the target process id}"
adb shell dumpsys meminfo --unreachable "${APP_PID}"
```

没有分配调用栈时，结果可能只能指出存在不可达 native 分配，到不了分配点这一层。完整选项和信号语义以 [`malloc_debug/README.md`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/memory/malloc_debug/README.md) 为准。

### malloc hooks：自定义分配器回调

hook 是可替换的函数指针，用来截获调用后记录或转发。API 28 起，Android C 库 bionic 在显式启用 hooks 时公开 `__malloc_hook`、`__realloc_hook`、`__free_hook` 和 `__memalign_hook`。这组接口属于 Android bionic 自己，不构成对 GNU/Linux 常用 C 库 glibc 接口的兼容承诺。

下面的 C++ 片段只演示在进程启动早期替换 `malloc` hook，并保存、转调 bionic 提供的原分配器。

```cpp
#include <malloc.h>

using MallocHook = void* (*)(size_t, const void*);
static MallocHook g_original_malloc = nullptr;

static void* tracking_malloc(size_t bytes, const void* caller) {
    // 此处只能写入不会分配内存、不会递归进入 malloc 的记录结构。
    return g_original_malloc(bytes, caller);
}

__attribute__((constructor))
static void install_malloc_hook() {
    if (__malloc_hook != nullptr) {
        g_original_malloc = __malloc_hook;
        __malloc_hook = tracking_malloc;
    }
}
```

只有在 `LIBC_HOOKS_ENABLE=1` 或平台属性启用 hook shim 后，初始 hook 才指向默认分配器。没有启用时，构造函数不会安装替换。回调内使用 `std::string`、日志格式化、锁的懒初始化等操作都可能再次分配并造成递归。

在支持 malloc hooks 的 API 28 及以上系统中，debuggable 应用可通过 `wrap.sh` 设置环境变量。`wrap.sh` 入口本身从 API 27 提供。下面的脚本开启 bionic malloc hooks。

```sh
#!/system/bin/sh
export LIBC_HOOKS_ENABLE=1
exec "$@"
```

hook 指针更新没有线程安全保证，应在线程并发分配前完成。没有替换的 hook 会继续指向 bionic 原实现。如果继续替换 `realloc`、`free` 或 `memalign`，每一个回调都必须保存并转调对应原函数。`malloc_usable_size` 没有独立 hook，它依赖分配器元数据仍然有效。接口细节见 [`malloc_hooks/README.md`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/memory/malloc_hooks/README.md)。

多数项目应优先使用 heapprofd。malloc hooks 更适合我们编写专用测试器，维护成本和测量扰动都更高。


### HWASan 与 MTE：定位 native 内存安全错误

#### 两套标记机制

我们先看两套标记机制各在哪里生效。HWASan（Hardware-assisted AddressSanitizer）由编译器插入检查，并在影子内存中保存地址标记；影子内存是与被测内存分开的元数据区域。MTE（Memory Tagging Extension）则由 Arm CPU 比较指针标记和内存标记。两者都利用标记不匹配发现越界或 use-after-free，但实现位置和运行条件不同。

| 工具 | 标记与检查位置 | 设备/构建要求 | 更适合的场景 |
| --- | --- | --- | --- |
| HWASan | 编译器插桩、指针标记与影子内存 | ARM64；NDK r21+；Android 10+；目标 native 代码重编译 | 测试阶段获取错误、分配与释放栈 |
| MTE | CPU 检查指针标记与每 16 字节内存标记 | Android 12+ 平台；MTE SoC、内核与系统支持；进程显式启用 | ASYNC/ASYMM 持续检测，或 SYNC 精确复现 |

HWASan 名字中含 Hardware-assisted，但 Android 应用模式仍依赖编译器插桩与 HWASan 运行时库。它利用 AArch64（64 位 Arm 指令集状态）的地址标记能力，不要求 CPU 实现 MTE。

#### HWASan

我们用下面的 CMake 函数接收工程里的真实构建目标名称，为该目标同时添加 HWASan 编译与链接参数。

```cmake
function(enable_hwasan target_name)
    target_compile_options(${target_name} PUBLIC
        -fsanitize=hwaddress
        -fno-omit-frame-pointer)
    target_link_options(${target_name} PUBLIC
        -fsanitize=hwaddress)
endfunction()
```

调用方应只在内存安全测试变体中，把工程已有的构建目标名称传给 `enable_hwasan`，并使用当前 NDK。使用 libc++ 时必须选择 `c++_shared`。不使用 libc++ 或选择 system STL（C++ 标准库）也可以。`c++_static` 会阻止 HWASan 接管其中缺少帧指针的 `new/delete` 实现。Android 14 至 Android 17 的 debuggable 应用可在 APK 中加入下面的 ARM64 `wrap.sh`。

```sh
#!/system/bin/sh
LD_HWASAN=1 exec "$@"
```

该路径与 `android:useAppZygote` 不兼容。Android 10 至 Android 13 虽然已有 NDK HWASan 支持，但应用运行依赖 HWASan 系统镜像或对应的平台配置。Android 14 起才可在普通系统上用这份 `wrap.sh` 启动 debuggable 应用。命中错误时进程会中止，并在 logcat 与 tombstone 中给出标记不匹配、访问栈，以及可用的分配栈和释放栈。tombstone 是 Android 保存的 native 崩溃诊断记录。

#### MTE

[`android:memtagMode`](https://developer.android.com/reference/android/R.attr#memtagMode) 从 API 31 起可用，但只看 Android 版本，判断不了设备有没有开启 MTE。[NDK 文档](https://developer.android.com/ndk/guides/arm-mte#check)指出，从 Android 13 起，部分设备支持 MTE。执行 `adb shell grep mte /proc/cpuinfo`，看 `Features` 一行里有没有 `mte`。这一步只能确认设备当前是否启用了 MTE，目标进程用哪种模式还要另查。有些设备允许在开发者选项里打开 MTE 后重启。这是实验性设置，可能影响性能或稳定性，不建议日常使用。

应用通过 `android:memtagMode` 请求堆 MTE。下面的 `app/src/debug/AndroidManifest.xml` 为调试构建请求同步模式。

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
          xmlns:tools="http://schemas.android.com/tools">
    <application
        android:memtagMode="sync"
        tools:replace="android:memtagMode" />
</manifest>
```

SYNC 在出错指令处触发 `SIGSEGV/SEGV_MTESERR`，诊断精度高。ASYNC 在标记不匹配后继续执行，到最近的系统调用或定时器中断等内核入口才触发 `SIGSEGV/SEGV_MTEAERR`。异步报告不记录触发错误的地址和内存访问信息。我们要定位出错指令时，就切换到 SYNC 后复现。

启用 MTE 的应用在发布前应在支持 MTE 的设备上充分测试。原有内存安全错误可能只在这些设备上触发崩溃，所以我们的发布判断，要以支持 MTE 的设备上的测试为准。

Armv8.7-A 的 ASYMM 对读使用同步检查、对写使用异步检查。应用清单没有 `asymm` 值。应用请求 `async` 后，设备可通过 CPU 粒度的 `mte_tcf_preferred` 把执行模式升级为 ASYMM 或 SYNC。这个选择由设备配置决定，应用侧对升级与否都应有预期。异步请求被设备升级为 SYNC 时，故障位置会更精确，但分配器的分配栈和释放栈只在进程明确配置为 SYNC 时采集。

MTE 默认不对所有第三方应用开启。`android:memtagMode` 设置在 `<application>` 时作用于全部应用进程，也可由单个 `<process>` 覆盖。堆 MTE 只覆盖参与标记分配的 native 堆。Android 14 QPR3（第三次季度平台更新）起，native 栈还可通过编译器插桩参与检查。使用最新的 NDK，把测试目标传给下面的 CMake 函数，同时设置编译和链接参数。

```cmake
function(enable_mte_stack target_name)
    target_compile_options(${target_name} PUBLIC
        -fsanitize=memtag
        -fno-omit-frame-pointer
        -march=armv8-a+memtag)
    target_link_options(${target_name} PUBLIC
        -fsanitize=memtag
        -fsanitize-memtag-mode=sync
        -march=armv8-a+memtag)
endfunction()
```

这组产物只能在支持 MTE 的设备上运行，应限制在 native 内存安全测试变体。清单中的 `sync` 决定堆检查模式，`-fsanitize=memtag` 则给栈增加标记与检查，两者覆盖范围不同。


内核接口与标记故障处理可从 [`memory-tagging-extension.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/arch/arm64/memory-tagging-extension.rst) 和 [`arch/arm64/include/asm/mte.h`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/arch/arm64/include/asm/mte.h) 核对。

### 工具组合示例

#### Java 堆持续增长

1. 用 `dumpsys meminfo --package` 确认增长位于哪个进程和类别。
2. 用 LeakCanary 检查销毁组件与显式观察的业务对象。
3. 采集两份同条件 HPROF，用 MAT 比较 Histogram、Dominator Tree 与 Path to GC Roots。
4. 若对象数量主要体现短命分配，改用 Android Studio 分配记录或 heapprofd ART 模式观察频繁分配。

#### Native 堆持续增长

1. 用 `dumpsys meminfo` 看 Native Heap PSS/RSS 与 SwapPss。
2. 用 `showmap` 判断增长来自 `[anon:libc_malloc]`，还是独立匿名映射或文件映射。
3. 用 heapprofd 的连续快照查找持续增加的存活分配调用栈。
4. heapprofd 的存活字节数与 RSS 差距很大时，检查分配器内存区、碎片和独立 `mmap`。

#### Graphics 持续增长

1. 同时记录 Graphics、Native Heap、System 和进程列表。
2. 用 `dmabuf_dump`、SurfaceFlinger 与图形跟踪核对缓冲区数量、尺寸和跨进程引用。
3. 回到 Bitmap、Surface、Camera、Codec 或 WebView 的创建/释放生命周期。

#### Native 崩溃

1. 先保存 tombstone、构建 ID、ABI 和复现输入。
2. 可稳定复现时使用 HWASan 或 MTE SYNC 测试变体。
3. 错误在 `malloc/free` 等分配器检查点才显现时，选择 malloc debug 的 guard、free_track 或指针校验。
4. 通过原始错误地址和匹配符号确认修复，不用单个采样热点代替崩溃记录。

### 结果复核清单

- 采集的是 Java 堆、native 分配器、VMA、图形内存还是整机压力？
- 数据来自同一进程吗？包是否含多个进程？
- PSS、RSS、USS、SwapPss 和分配器存活字节数，是否被不加区分地混在了一起？
- 快照前后的业务状态、预热、GC、温度和后台负载是否一致？
- HPROF 是否只覆盖托管堆？Native Size 是否来自工具增强信息？
- heapprofd 使用 native 堆还是 `com.android.art`？采样间隔是多少？
- 报告是否有缓冲区溢出、缺少符号、`[DEDUPED]` 或驱动误报？
- `showmap` 是否只看到了已映射 VMA，而遗漏 fd/内核持有的 dma-buf？
- 内存安全检查器、malloc debug 或 hooks 是否改变了时序和内存行为？
- 修复后能否用相同脚本重复验证，并用另一类工具交叉印证？


## HPROF 生成、传输与引用图

工具选型定下来、确定要看 Java 对象之后，我们再来关心四件事：dump 怎么触发、停顿有多长、文件怎么传回主机、怎么解析。这里要分开讲两条管线：完整 HPROF 落成文件再离线分析，Perfetto java_hprof 则适合与时间线协同。

先交代三个词。ART 负责执行应用的 Java/Kotlin 代码并管理对象内存，由 ART 分配、垃圾回收器自动回收的对象区域，就是这里的托管堆（managed heap）。HPROF 是记录类、对象及其引用关系的二进制堆快照格式，我们读它时从 GC Root 出发，GC Root 是垃圾回收器开始可达性扫描的一组根：对象只要还能沿 GC 保活语义下的强引用路径从 GC Root 到达，就算存活对象。weak、soft、phantom 等特殊引用要按各自语义分析。

Android 上的“Java 堆转储”至少包含两类产物：

| 产物 | 采集入口 | 主要数据 | 适合回答的问题 |
| --- | --- | --- | --- |
| 完整 ART HPROF | `am dumpheap`、`Debug.dumpHprofData()`、Android Studio | 对象、类、GC Root、引用、实例字段、基本类型数组等 | 某个字段保存了什么、对象沿哪条引用链存活、离线工具能否读取完整对象数据 |
| Perfetto ART Heap Graph | `android.java_hprof` | 类、对象大小、GC Root、引用图、可达性、部分 native size | 哪类对象增长、谁支配了大块内存、堆变化与 GC、内存压力或卡顿是否同一时段出现 |

表中的 native size 是 `NativeAllocationRegistry` 为部分 Java 对象登记的关联原生内存估算值，Android 13 起可由这条数据源采集。它覆盖的只是被登记的内存，离进程 native heap 的全貌还有距离。

这两条管线都从 ART 的托管堆取快照，产物和暂停行为却不相同。`android.java_hprof` 这个名字容易造成误会：Perfetto 在目标进程中 fork（派生子进程）后，直接写入采用 Protocol Buffers（protobuf）编码的 `HeapGraph` 数据包，中间没有“先生成 HPROF 再解析”这一步。

§23.2 讨论泄漏模型，Android Studio Memory Profiler 与 LeakCanary 本文前面已经介绍过。这一节我们只看采集管线、各自的数据范围，以及可以对着源码核对的行为。

### 完整 HPROF：从 Shell 到 ART

#### `am dumpheap` 的参数

`ActivityManagerShellCommand.runDumpHeap()` 识别这些参数：

| 参数 | Android 17 行为 |
| --- | --- |
| `--user <ID>` 或 `--user current` | 按进程名查找时优先选择指定用户，默认是当前用户；不接受 `all` |
| `-g` | 转储前在目标进程执行两次 `System.gc()`，中间运行对象终结器（finalization） |
| `-b <format>` | 请求把压缩成功的 Bitmap 图像写入托管堆快照。格式不可省略，帮助列出 `png`、`jpg`、`webp`，Android 17 的 `CompressFormat.from()` 也接受 `jpeg` |
| `-n` | 调用 `Debug.dumpNativeHeap()`，输出 native heap dump；native heap 指由 C/C++ 分配器管理的内存，这份产物不是 HPROF |
| `-m` | 调用 `Debug.dumpNativeMallocInfo()`，输出 `malloc` 分配信息，不是 HPROF；Android 17 的帮助文本没有列出这个解析器仍接受的选项 |

个人资料和工作资料里可能有同名进程。[`findProcessLOSP()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#16884) 调用 `handleIncomingUser()` 处理用户参数后，先尝试按 PID 查找，命中后不再按用户筛选。按名称查找时，如果同名进程里没有一个属于指定用户，函数仍会返回列表中的第一项。采集前我们先核对用户、进程名和当前 PID，别把 `--user` 当成防止抓错进程的保证。

不带 `-g` 时，`handleDumpHeap()` 跳过这组显式 GC 请求。输出文件参数可省略，默认路径是 `/data/local/tmp/heapdump-<时间>.prof`。我们写脚本时最好直接指定设备端路径，方便随后拉取文件。[参数解析与默认路径](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java#1578)

下面的命令在转储前请求 GC，并要求把 Bitmap 内容按 PNG 编码写入 HPROF：

```bash
adb shell am dumpheap -g -b png \
  com.example.app /data/local/tmp/com.example.app.hprof &&
adb pull /data/local/tmp/com.example.app.hprof
```

[`Bitmap.dumpAll()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/Bitmap.java#1805) 遇到未知格式会记录 `No bitmaps dumped`，即使 HPROF 生成了，里面也可能没有图像。指定有效格式后，可从日志核对成功压缩的数量。图像可能包含用户数据。文件应按敏感数据处理，分析结束后从设备和共享目录清理。

#### 调用链中每一层做什么

一次托管堆转储要经过下面这几层，我们按调用顺序读：

| 层 | 入口 | 职责 |
| --- | --- | --- |
| Shell | `ActivityManagerShellCommand.runDumpHeap()` | 解析参数、创建输出文件描述符（file descriptor，内核用一个整数表示已打开的文件）、等待异步回调 |
| system_server | `ActivityManagerService.dumpHeap()` | 检查权限与目标进程、临时关闭 Cached App Freezer、派发 Binder 调用 |
| 应用进程 | `ApplicationThread.dumpHeap()` | 复制文件描述符，把 `H.DUMP_HEAP` 消息送给 `ActivityThread` |
| 应用进程 | `ActivityThread.handleDumpHeap()` | 按选项运行 GC，并选择 managed、native heap 或 malloc-info 路径 |
| ART | `Debug.dumpHprofData()` → `art::hprof::DumpHeap()` | 停止托管线程，遍历堆并写 HPROF |

表里的 `system_server` 是承载 Android 核心系统服务的进程，Binder 是 Android 的跨进程调用机制。按这张表读，两个常见现象就有了出处：Shell 命令会等待目标进程异步完成；遍历堆和写文件的工作发生在目标应用进程，`system_server` 不经手这部分。

Shell 返回成功，HPROF 也未必可解析。[`handleDumpHeap()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#7712) 捕获写文件的 `IOException` 后仍可能发出完成回调。如果 `adb pull` 成功但文件打不开，我们先查目标进程的 logcat 有没有 `Managed heap dump failed`，再检查原文件是否完整。哈希一致只能确认传输前后内容相同。

<!-- gracker-diagram: ch15-03-13-dumpheap-control-data -->
![am dumpheap 的控制调用与文件数据路径](../../assets/diagrams/ch15/ch15-03-13-dumpheap-control-data.png)

图：Shell 经 AMS 检查并传递文件描述符，真正的堆遍历和输出发生在目标进程。 图为正常成功路径；AMS 的 Freezer 开关与 ART 的托管线程暂停分别发生，采集成功后再拉取文件。

#### 权限检查和 Freezer 的含义

`ActivityManagerService.dumpHeap()` 要求调用方持有 `android.permission.SET_ACTIVITY_WATCHER`。这个权限的保护级别是 `signature`，[系统 Shell 包](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/Shell/AndroidManifest.xml#187)声明了它。即使调用方通过了权限检查，AMS 还会用 `enforceDebuggable()` 检查目标进程。在 `user` 构建上，只声明了 `profileable` 的应用拿不到 `am dumpheap` 的转储资格。

应用在自己的进程内调用公开的 `Debug.dumpHprofData()` 时，绕开了 AMS 这组跨进程检查，ART 转储的停顿、I/O 和敏感数据风险照样都在。

Cached App Freezer（缓存应用冻结器）会暂停暂时不用的后台缓存进程，以减少其 CPU 活动。AMS 在请求前调用 `mCachedAppOptimizer.enableFreezer(false)`，完成回调中再调用 `enableFreezer(true)`。这段代码临时关闭的是系统范围的 Freezer，目的是防止目标进程已被冻结、接不了 Binder 请求。

目标进程的托管线程则仍由更下层的 ART 在转储时暂停，我们把它和 Freezer 的开关当成两件事来看。

#### `-g` 在哪里生效

`ActivityThread.handleDumpHeap()` 只在 `runGc` 为 `true` 时执行以下序列：

```java
System.gc();
System.runFinalization();
System.gc();
```

该序列发生在调用 `Debug.dumpHprofData()` 之前：它能减少等待回收对象对快照的干扰，也会增加采集前的停顿。至于业务层有没有泄漏，我们要等转储分析出来才有结论。

随后，`handleDumpHeap()` 根据模式选择一个入口：

- managed：系统内部的 [`Debug.dumpHprofData(path, fd, bitmapFormat)`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java#2211)，应用使用的公开 SDK 入口是 `Debug.dumpHprofData(String)`；
- native heap：`Debug.dumpNativeHeap(fd)`；
- malloc info：`Debug.dumpNativeMallocInfo(fd)`。

因此，`-n` 和 `-m` 的产物我们要另找工具分析，HPROF 分析器读不了这两类文件。

### ART 如何生成 HPROF

#### 停顿覆盖完整的两遍遍历

`art/runtime/hprof/hprof.cc` 的 `DumpHeap()` 先进入 `gc::ScopedGCCriticalSection`，也就是与垃圾回收互斥的临界区，再创建 `ScopedSuspendAll(..., true /* long suspend */)`。后一个作用域会停止其他托管线程，使对象和引用在遍历期间保持一致。

HPROF record 是带类型标记和长度的记录单元。`Hprof::Dump()` 在这个暂停范围内执行两遍：

1. 用计数输出器运行 `ProcessHeap(false)`，计算整体大小和最大 record 大小；
2. 清空访问状态，再由 `DumpToFile()` 或 DDMS（Dalvik Debug Monitor Service，Android 调试监控协议）路径写正式数据。

暂停覆盖计数遍历、正式遍历和文件输出，代价不止一次“扫对象”。耗时受对象数、字段与数组数据量、存储速度、Bitmap 内容和设备状态影响，“每 100 MB 几秒”这类固定数字换台设备就对不上，所以我们评估采集方案时，要在目标机型和目标堆规模上实测。

<!-- gracker-diagram: ch15-03-14-two-pass-pause -->
![传统 HPROF 的暂停覆盖计数与正式输出](../../assets/diagrams/ch15/ch15-03-14-two-pass-pause.png)

图：ART 在 GC 互斥与托管线程暂停范围内，先计数，再正式遍历并写文件。 暂停成本受对象、字段、数组、Bitmap 与 I/O 影响；固定毫秒数或每百 MB 的经验值只能当参考，停顿要在目标机型上实测。

#### HPROF 的文件结构

我们先看文件头：ART 写出的头部 magic（用于识别文件格式的固定字节序列）是 `JAVA PROFILE 1.0.3`，对象 ID 宽度为 4 字节。文件主体则由字符串与类定义、GC Root、类转储、实例转储、对象数组和基本类型数组等 record 组成。

下面的结构图用来建立整体印象。真要写解析器，仍要按 record 的长度和 tag 读取：

```text
Header
├── magic / identifier size / timestamp
├── STRING 与 LOAD_CLASS records
├── HEAP_DUMP_SEGMENT
│   ├── GC Root records
│   ├── CLASS_DUMP
│   ├── INSTANCE_DUMP
│   ├── OBJECT_ARRAY_DUMP
│   └── PRIMITIVE_ARRAY_DUMP
└── HEAP_DUMP_END
```

ART 的实现会在生成堆数据时收集字符串和类信息，再按分析工具需要的顺序组织输出。自行编写裁剪器时，还要处理 Android 扩展 tag（记录类型编号）、分段起止、对象 ID 和交叉引用。


#### app、zygote 与 image 三类空间

Android 用 `HPROF_HEAP_DUMP_INFO` record 标识对象所在的堆空间，我们要认得的是三类：app image 是 ART 为应用预先生成的对象镜像，Zygote space 保存从 Zygote 继承的对象，boot image space 保存核心类库预加载的镜像对象。

| 标识 | Android 17 归类规则 |
| --- | --- |
| `HPROF_HEAP_APP` | 常规应用对象，以及 app image 中的对象 |
| `HPROF_HEAP_ZYGOTE` | Zygote space 与 Zygote large-object space 中的对象 |
| `HPROF_HEAP_IMAGE` | boot image space 中的对象 |

zygote 或 boot image 对象很少是应用泄漏的分配主体，但它们可能出现在 GC Root 路径中，相关类和字符串 record 也可能被其他对象引用。所以我们裁剪 HPROF 时要留神：KOOM 一类工具会用配套的裁剪器和补全器维护文件引用关系，跳过这层维护直接删除二进制区段，很容易得到解析不了、引用断裂的文件。

#### GC Root 和对象遍历

`Hprof::VisitRoot()` 把 ART 的 root 类型映射为标准或 Android 扩展 HPROF tag，例如 JNI global/local、Java frame、native stack、sticky class、thread object、interned string、debugger、VM internal 和 JNI monitor。它们是分析器保留的 root 分类名，用来标明引用来自原生句柄、线程栈、类表或虚拟机内部结构。

JNI 让 Java/Kotlin 代码与 C/C++ 代码互相调用。JNI global/local 是原生代码持有的全局或局部 Java 引用。

`ProcessBody()` 访问运行时 root、image root，再通过 `Heap::VisitObjectsPaused()` 访问对象。对象按类型写成 class、instance、object array 或 primitive array record。泄漏分析器会据此计算从 GC Root 到对象的路径、可达性和 dominator tree（支配树）。若从任一 GC Root 到对象 B 的路径都经过对象 A，我们就说 A 支配 B。单个字段引用只表示图中的一条边，推不出这种支配关系。

### Perfetto `android.java_hprof`：直接采集引用图

#### 从 Android 11 起的采集链路

完整 HPROF 看完，我们再看 Perfetto 这条管线。`android.java_hprof` 支持 Android 11 及以上版本，管线由 heapprofd（Perfetto 的堆分析守护进程）中的 `JavaHprofProducer` 和目标进程中的 ART Perfetto 插件协作完成：

1. traced（Perfetto 的跟踪服务）把 `JavaHprofConfig` 交给 `JavaHprofProducer`；
2. producer 根据 `pid` 或 `process_cmdline` 找到目标，读取有效 UID（Linux 用来标识用户身份的数字）并调用 `CanProfile()`；
3. producer 用 `sigqueue()` 发送 `__SIGRTMIN + 6` 这个 Linux 实时信号，信号值携带用于匹配本次会话的标识，固定实现为 tracing session ID 对 `INT32_MAX` 取模后的值；
4. ART 插件的信号处理器保存会话标识，再向 pipe（进程内管道）写一个通知，专用的 listener thread（监听线程）收到后再调用 `DumpPerfetto()`；
5. ART 进入与 GC 互斥的临界区，暂停托管线程、锁定运行时结构并执行第一次 fork。父进程随后尽快恢复托管线程；
6. 第一次 fork 出来的子进程调用 `daemon()`，再次派生并脱离原会话。最终由孙进程遍历 fork 时刻的堆副本，用 trace writer（向 Perfetto trace 缓冲区写数据的接口）把 `HeapGraph` 数据包写进 Perfetto trace 缓冲区；
7. Trace Processor（Perfetto 的导入与 SQL 分析引擎）读取 protobuf 数据包，生成 `heap_graph_*` SQL 表。

Java producer 只负责找进程、做授权和发信号：HPROF 文件描述符不经它转手，流程里也没有把临时 HPROF 转成 protobuf 的 `ArtHprofParser` 这一步。

fork 把父进程的暂停范围缩到准备快照和创建子进程的阶段，图遍历由派生进程继续完成。父子进程起初共享物理内存页，某一方修改页面时才复制该页（Copy-on-Write），所以采集仍有 fork、页表、页面复制、子进程内存和序列化开销，谈不上零成本。这里描述的是普通 `DumpPerfetto()` 信号路径。

`android.java_hprof.oom` 处理 `OutOfMemoryError`（OOME）时，[`DumpPerfettoOutOfMemory()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc#1252) 先检查有没有等待 OOME 的跟踪会话。会话数为零就直接返回。首次进入转储路径后，父进程按 `ResumeParentPolicy::DEFERRED` 策略等待子进程退出或超时，再恢复托管线程。否则父进程可能过早退出，系统清理进程组时连转储子进程也一起杀掉。估算 OOME 现场的停顿时，要算上这段等待时间。

有会话在等，为什么还拿不到图？ART 插件还要[检查该会话的权限](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc#176)，并在 [`IsOomeDumpEnabled()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc#288) 里用 `process_cmdline` 匹配 `/proc/self/cmdline` 的第一段。只填 `pid` 可以选中普通采集的目标，却通过不了这一步。排查 OOME 缺图时，我们先确认配置能匹配实际出错的进程名，尤其是带 `:remote` 这类后缀的进程。

<!-- gracker-diagram: ch15-03-16-direct-heap-graph-fork -->
![普通 android.java_hprof 的信号与父子进程链路](../../assets/diagrams/ch15/ch15-03-16-direct-heap-graph-fork.png)

图：普通信号路径由 producer 授权与通知，ART 派生进程后直接写 HeapGraph。 图只表示普通 DumpPerfetto()；OOME 另用 DEFERRED 等待子进程，fork/COW 同样有开销。

#### TraceConfig 示例

textproto 是 Protocol Buffers 的可读文本写法。我们在下面的配置里让数据源启动时立即发起一次采集请求，30 秒后计划第一次追加请求，此后每 60 秒追加一次。请求时点只是计划，每次能否生成完整快照，还要看权限、进程、沙箱和写入质量：

```protobuf
buffers {
  size_kb: 65536
  fill_policy: RING_BUFFER
}

data_sources {
  config {
    name: "android.java_hprof"
    java_hprof_config {
      process_cmdline: "com.example.app"
      min_anonymous_memory_kb: 10240
      dump_smaps: true
      continuous_dump_config {
        dump_phase_ms: 30000
        dump_interval_ms: 60000
        scan_pids_only_on_start: false
      }
    }
  }
}

duration_ms: 180000
```

有效数据源实例的 `StartDataSource()` 会立即调用一次 `SendSignal()`，实例无效时则直接返回。`dump_interval_ms` 非零时，`dump_phase_ms` 是第一次追加采集前的延迟。所以示例计划在第 0、30、90、150 秒发出请求。若目标未通过筛选，发起请求也拿不到图。

<!-- gracker-diagram: ch15-03-17-continuous-request-times -->
![启动请求、phase 延迟与追加采集间隔](../../assets/diagrams/ch15/ch15-03-17-continuous-request-times.png)

图：时间从数据源启动算起，表示计划发出请求的时刻。实际拿到了几份完整的图，要对照 trace 和采集日志确认。

#### 配置字段的含义

| 字段 | Android 17 语义 |
| --- | --- |
| `process_cmdline` | repeated（字段可写多次）；按 `/proc/<pid>/cmdline` 这个进程命令行伪文件匹配。Android 13 起允许一个 `*` 通配符 |
| `pid` | repeated；直接指定 PID（操作系统进程号），适合局部调试或外部触发场景 |
| `target_installed_by` | repeated；可限制为一个或多个 installer（安装来源），特殊值有 `@system`、`@product`、`@null` |
| `continuous_dump_config` | 设置追加采集的 phase（首次追加延迟）、interval（后续间隔），以及是否每轮重新扫描 PID |
| `min_anonymous_memory_kb` | 从 `/proc/<pid>/status` 读取 `RssAnon`（驻留匿名页）和 `VmSwap`（换出量）。读到两项且总和低于阈值才跳过该进程 |
| `dump_smaps` | 附带转储进程自身经过路径过滤的 `/proc/self/smaps` 统计，不能当作应用进程的完整映射表 |
| `ignored_types` | repeated；跳过指定类型的实例及指向它们的引用，不会因此跳过 `Class` 对象。引用图和 retained size 都可能改变 |

Android 11、12 默认只在启动时扫描 PID，Android 13 起默认每次追加请求前重扫。示例里我们显式设置 `scan_pids_only_on_start: false`，进程重启后，producer 会按进程名重新找 PID，并复查内存阈值。若配置里只写了旧 PID，重扫也不会自动换成新 PID。

对照 `smaps` 时我们还要看 PID。[`WriteHeapPackets()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc#1169) 用原进程的 PID 写引用图，[`DumpSmaps()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc#548) 却在 fork 后读 `/proc/self/smaps`，写入的是转储进程自己的 PID。它[只保留](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc#137) `/system/`、`/vendor/`、`/data/app/` 下的映射，以及标明从这些路径提取到内存的映射。想查应用的匿名映射，权限允许时我们对原进程执行 `showmap -a -v`，这份附带统计就别再和引用图按 PID 直接关联了。

#### `CanProfile()` 如何决定能否采集

[`CanProfileAndroid()`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/common/producer_support.cc#96) 先看系统构建类型。已知的非 `user` 构建（如 `userdebug`、`eng`）在这里直接放行。在 `user` 构建上，函数先从目标进程的有效 UID 中去掉 Android 用户偏移，再按 UID 类型和会话发起者判断：

- 系统服务和部分应用使用平台 UID。只有受信任的系统会话（trusted-system）能通过这个分支，代码不会再查包属性或安装来源。即使这类应用声明允许 shell 分析，普通 shell 会话也会被拒绝。
- 普通应用按去掉用户偏移的 UID 查系统维护的包信息清单 `/data/system/packages.list`。SDK 沙箱进程先映射回所属应用的 UID。查不到包就拒绝；配置了 `target_installed_by` 时，还要核对包的安装来源。
- 包和安装来源检查通过后，普通 shell 会话要求 `profileable_from_shell` 或 `debuggable`，受信任的系统会话要求 `profileable` 或 `debuggable`。
- isolated UID 没法直接对应到所属应用。只有受信任的系统会话，且 `packages.list` 中每个包都具备 `profileable` 或 `debuggable` 属性时才放行。其他未识别的 UID 一律拒绝。

`profileable_from_shell` 表示应用允许 Shell 发起性能分析，`profileable` 表示允许受信任的系统会话分析，`debuggable` 表示应用允许调试。这组检查和 `am dumpheap` 的 `SET_ACTIVITY_WATCHER`、`enforceDebuggable()` 是两套权限模型，所以排查“抓不到图”时，我们要同时确认 trace 发起者、应用 Manifest 中的 profileable/debuggable 属性、目标进程 UID 和 installer 条件。


ART 插件还会在 `DumpPerfetto()` 中检测 Chromium/WebView 的严格 seccomp（限制进程可执行系统调用的沙箱机制）沙箱。命中时会记录 `Chromium seccomp detected, skipping Perfetto heap dump` 并跳过采集，哪怕 `CanProfile()` 已经放行，引用图也不会生成。所以我们排查空报告时，要同时看目标进程日志及沙箱类型。

### Perfetto 引用图和完整 HPROF 差在哪

两条管线各自能给出什么，我们放在一起对照。Perfetto 文档把 `android.java_hprof` 的结果称为 ART Heap Dump。它记录类型、对象、大小、root 和对象间引用。通用实例基本类型字段、字符串内容与基本类型数组原始字节，普通 HeapGraph 里都没有。固定 ART 实现会专项写入 `NativeAllocationRegistry.size`。启用 `bitmap_metadata_values` flag 时，还可写入 Bitmap 的 ID、来源、宽高等元数据，不过固定 r1 的 HeapGraph 导入模块尚未消费这些新增 Bitmap 字段。元数据描述的是 Bitmap 本身，像素并不在其中：完整 HPROF 也要显式使用 `-b` 等 Bitmap 转储入口，才会把编码图像带进文件。

Trace Processor 也能导入完整 ART HPROF，导入后填充 HPROF 专用的数据表。这是分析器多支持的一种输入格式。实时 `android.java_hprof` 采集产出的仍是 `HeapGraph` 数据包。


| 能力 | 实时 `android.java_hprof` | 导入完整 ART HPROF |
| --- | --- | --- |
| 类、对象、root、引用关系 | 有 | 有 |
| `self_size`、`native_size`、可达性 | 有 | 有 |
| 通用实例基本类型字段 | 无；专项提取见正文 | 有 |
| 解码后的 `String`、基本类型数组数据 | 无 | 有 |
| 与 trace 时间轴直接对齐 | 有 | 取决于导入方式 |
| 采集时父进程是否全程暂停 | 普通信号路径在 fork 后恢复托管线程；OOME 路径还要等待子进程退出或超时 | 传统 HPROF 在父进程内暂停并完成两遍 |

### Trace Processor 表与正确的 SQL 用法

#### 表结构

这些公开查询对象对应的底层表结构由 `profiler_tables.py` 定义，我们按表看关键列：

| 表 | 关键列 | 说明 |
| --- | --- | --- |
| `heap_graph_class` | `id`、`name`、`deobfuscated_name`、`location`、`superclass_id`、`classloader_id`、`kind` | 类定义 |
| `heap_graph_object` | `id`、`upid`、`graph_sample_ts`、`self_size`、`native_size`、`reference_set_id`、`reachable`、`heap_type`、`type_id`、`root_type`、`object_data_id` | 对象；UPID 是 Trace Processor 分配的唯一进程 ID，可区分系统 PID 被重复使用的情况 |
| `heap_graph_reference` | `reference_set_id`、`owner_id`、`owned_id`、字段名与字段类型 | 对象引用 |
| `heap_graph_object_data` | `field_set_id`、字符串值、基本类型数组元数据 | 仅完整 HPROF 会填充 |
| `heap_graph_primitive` | `field_set_id`、字段名、类型和值列 | HPROF 实例的基本类型字段 |

`deobfuscated_name` 是应用反混淆映射后恢复的类名。`classloader_id` 指向加载该类的 `ClassLoader` 对象。同名类若由不同类加载器载入，仍可能是不同类型。我们查引用时用 `reference_set_id`；查完整 HPROF 的基本类型字段时，先用 `heap_graph_object.object_data_id` 关联 `heap_graph_object_data.id`，再用 `field_set_id` 关联 `heap_graph_primitive`。

生成表都带隐式 `id` 主键，所以 `heap_graph_object.id` 可以与 `owner_id`、`owned_id` 关联。`profiler_tables.py` 的 `columns` 列表没有手写 `id`，SQL 表里的 `id` 一直都在。

<!-- gracker-diagram: ch15-03-20-heap-graph-join-keys -->
![从目标快照的对象行关联类型与引用](../../assets/diagrams/ch15/ch15-03-20-heap-graph-join-keys.png)

图：先选定对象的进程与快照，再用类型、对象和字段集合 ID 关联其他查询对象。 源对象地址、TP 对象行 id、type_id 与类名各有作用域；同名不同加载器的类型要分开统计，仅凭名称会把它们混在一起。

我们选快照时直接查 `heap_graph_object`，表里没有单独的 `heap_graph` 这一层。同一 `(upid, graph_sample_ts)` 的对象行属于同一份图，两个键分别标识进程和采样时刻。取最大的时间戳只能找到已导入的最新一份图。要比较前后两份图，我们先查[导入异常](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/storage/stats.h#335)：

```sql
SELECT name, idx, value
FROM stats
WHERE name IN ('heap_graph_missing_packet', 'heap_graph_malformed_packet',
               'heap_graph_non_finalized_graph')
  AND value > 0;
```

`heap_graph_missing_packet` 表示缺包，`heap_graph_malformed_packet` 表示包格式异常。[`heap_graph_non_finalized_graph`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/storage/stats.h#830) 是整份 trace 共用的异常计数。它大于零时，[导入器仍可能保留截断的图](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/heap_graph_tracker.cc#1220)，丢了几份快照，单凭这个数推算不出来。即使查询没返回记录，也可能有请求连数据包都没产生；我们把实际导入的采样时刻和设备日志对上，再判断对象有没有持续增长。


#### 统计最新快照中各类的 shallow size

shallow size 只计算对象自身占用的 Java 堆空间。下面的查询，我们先为每个进程选取已导入对象中最新的一份图，再按 `type_id` 统计可达对象数与 `self_size`。分组键是 `type_id`，不同类加载器中的同名类因此保持分开：

```sql
WITH latest_dump AS (
  SELECT
    upid,
    MAX(graph_sample_ts) AS graph_sample_ts
  FROM heap_graph_object
  GROUP BY upid
)
SELECT
  o.upid,
  o.graph_sample_ts,
  o.type_id,
  COALESCE(c.deobfuscated_name, c.name) AS class_name,
  COUNT(*) AS object_count,
  SUM(o.self_size) AS shallow_size_bytes
FROM heap_graph_object AS o
JOIN latest_dump AS d
  USING (upid, graph_sample_ts)
JOIN heap_graph_class AS c
  ON o.type_id = c.id
WHERE o.reachable = 1
GROUP BY o.upid, o.graph_sample_ts, o.type_id, class_name
ORDER BY shallow_size_bytes DESC;
```

这个结果回答的是“类实例自身占了多少 Java 堆”。retained size 则把仅能通过该对象到达的被支配对象也算在内，这一层留给后面的支配树查询。

#### 用标准库计算 class-level dominated size

retained size 要基于 dominator tree，Perfetto 已经提供了实现。下面的查询列出 trace 内各进程、各快照的标准库类聚合结果，`LIMIT 50` 是全局排名。只调查某一份图时，我们要再限定 `upid` 与 `graph_sample_ts`：

```sql
INCLUDE PERFETTO MODULE android.memory.heap_graph.heap_graph_class_aggregation;

SELECT
  upid,
  graph_sample_ts,
  type_id,
  type_name,
  obj_count,
  size_bytes,
  reachable_obj_count,
  reachable_size_bytes,
  dominated_obj_count,
  dominated_size_bytes
FROM android_heap_graph_class_aggregation
WHERE reachable_obj_count > 0
ORDER BY dominated_size_bytes DESC
LIMIT 50;
```

`WHERE reachable_obj_count > 0` 只筛选至少有一个可达实例的类。[标准库](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/memory/heap_graph/heap_graph_class_aggregation.sql#119) 的 `obj_count` 和 `size_bytes` 仍包含不可达实例；对照上一条查询时，要看 `reachable_obj_count` 和 `reachable_size_bytes`。`dominated_size_bytes` 统计可达实例支配的 Java 堆字节，包含自身，关联的 native 字节另计。不同类可能支配同一批对象，我们别把各行相加当成堆总量。

入边指其他对象指向当前对象的引用。若用“只有一个入边”来推算 retained size，碰到共享引用、root、引用环和不可达对象就会得出错误结果。

#### 查看按 root 路径聚合的类树

要定位某类对象经哪类 root 路径存活，我们可以用 class summary tree 模块。下例返回各图的路径树节点并作全局 Top 100 排序。比较某份图时仍须固定 `upid` 和 `graph_sample_ts`：

```sql
INCLUDE PERFETTO MODULE android.memory.heap_graph.class_summary_tree;

SELECT
  upid,
  graph_sample_ts,
  id,
  parent_id,
  name,
  root_type,
  self_count,
  self_size,
  cumulative_count,
  cumulative_size
FROM android_heap_graph_class_summary_tree
ORDER BY cumulative_size DESC
LIMIT 100;
```

顺着 `parent_id` 往上查，可以看到火焰图里按最短 root 路径聚合的类。`cumulative_size` 把节点自身和所有后代的大小加在一起。某个对象出现在这条路径上，只说明这条最短路径经过它；从其他 root 出发是否也必须经过它，要回到支配树里判断。

为什么路径上只有两个 Java 对象，`cumulative_count` 却是 3？从 Android 13 起，部分 Java 对象带有 `native_size`。同一路径下这部分字节的合计大于零时，[Perfetto 标准库](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/memory/heap_graph/helpers.sql#78) 会单列一个以 `[native]` 开头的子节点，它的字节和计数也会累加到父节点。

举个合成样本的例子：根对象 `Owner` 占 16 字节，只引用一个 32 字节的 `Data`，`Data` 还关联了 64 字节的 native 内存。Perfetto v59.1 查出的 `Owner` 路径累计大小是 112 字节，计数是 3；支配树里 `Owner` 支配的 Java 对象只有两个，共 48 字节。要按类统计最新快照里的可达 Java 实例，用前面按 `type_id` 分组的 `object_count`。


### 工具选择与采集流程

#### 需要完整对象值

需要完整的对象值时，我们在可控的调试环境里使用 Android Studio Memory Profiler、`am dumpheap` 或进程内 `Debug.dumpHprofData()`。采集前先确认：

- 目标进程是否属于预期 Android 用户或工作资料（user/profile）；
- 是否需要 `-g`，以及能否接受额外 GC；
- 是否需要 Bitmap 数据；
- 设备剩余空间和文件保存位置；
- HPROF 中是否可能出现 token、账号、文本、图片或其他用户数据；
- 分析器是否支持 Android 扩展 HPROF。

要看字段值、字符串或数组内容，用 Android CLI 抓快照时最好写明 `--type=hprof`。HPROF 目前是默认格式，后续版本可能会改。这条命令要求设备或模拟器运行 Android 10（API 29）及以上版本，`user` 构建上的目标应用还必须是 `debuggable`。我们可以用 `--process` 指定进程名，也可以用 `--pid` 指定进程号，二选一。需要在转储前请求 GC 时再加 `--gc`，它只适用于 HPROF。[来源: Android CLI 的堆快照格式与采集条件](https://developer.android.com/tools/agents/android-cli/commands/profiler_heapdump_capture)

```bash
: "${TARGET_PROCESS:?Set TARGET_PROCESS to the running app process name}"
android profiler heapdump capture --process="${TARGET_PROCESS}" \
    --type=hprof --output=app.hprof
```

采集完成后先保留原文件的只读副本，再让转换、裁剪或脱敏工具处理副本。这样能区分“采集不完整”和“后处理破坏格式”。

#### 需要时间关联或较短的父进程停顿

这时我们就改用 `android.java_hprof`，并把采集点与这些事件放在同一条 Perfetto trace 中：

- `art`/GC 事件；
- `process_stats`、内存计数器与 LMK 相关事件；
- 主线程调度、Binder 和帧时间；
- native heap 问题需要另行启用的 `android.heapprofd`。

Java heap graph 和 native allocation profile（原生内存分配采样）是两个数据源：Java 对象的 `native_size` 只反映 `NativeAllocationRegistry` 登记给该对象的近似原生内存值，替代不了 native heap 分配采样。

本地复现时，用 `android profiler systemtrace start --output=trace.perfetto-trace` 可以录制整机轨迹。如果内存在应用启动时就开始涨，等看到首页再录就晚了。新建录制会话时，指定包名并加上 `--launch`，Android CLI 会先开始录制，再启动应用。[来源: Carson 的 Android CLI 启动跟踪示例](https://juejin.cn/post/7721150596523425802) [来源: 启动顺序与参数](https://developer.android.com/tools/agents/android-cli/commands/profiler_systemtrace_start)

```bash
: "${APP_PACKAGE:?Set APP_PACKAGE to the installed application id}"
android profiler systemtrace start --package="${APP_PACKAGE}" \
    --launch --output=trace.perfetto-trace
```

复现后执行 `android profiler systemtrace stop`，停止录制并从连接的设备或模拟器拉回轨迹。Android CLI 1.1.17205650 默认记录进程和系统内存指标。从曲线上我们能看出哪段时间内存上涨；谁还持有已经销毁的 `Activity`，曲线本身给不出答案。[来源: 系统轨迹采集](https://developer.android.com/tools/agents/android-cli/commands/profiler_systemtrace) [来源: Android CLI 1.1.17205650](https://developer.android.com/tools/agents/android-cli/release-notes#version-1-1-17205650)

要查这个 `Activity` 的引用链，可以在它销毁后单独抓一份对象图。Android CLI 从 1.1.16919734 起支持 `--type=perfetto`，要求设备运行 Android 12（API 31）及以上版本。`user` 构建上的普通应用须允许 shell 做性能分析，或是 `debuggable`。[来源: CLI 新增 Perfetto 格式的版本](https://developer.android.com/tools/agents/android-cli/release-notes#version-1-1-16919734) [来源: 进程选择与权限](https://developer.android.com/tools/agents/android-cli/commands/profiler_heapdump_capture)

```bash
: "${TARGET_PROCESS:?Set TARGET_PROCESS to the running app process name}"
android profiler heapdump capture --process="${TARGET_PROCESS}" \
    --type=perfetto --output=app.perfetto-java-heap-dump
```

用 Perfetto UI 打开这份文件，在目标进程的 `ART heap dump` 轨道上点击菱形标记，查看对象的引用路径。要把对象图和调度事件放在同一份轨迹里，就在前面的 `TraceConfig` 中同时配置两类数据源。Android 11 已经可以直接配置 `android.java_hprof` 采集对象图。要求 Android 12 起步的是上面这条 CLI 命令。[来源: Perfetto 数据源、最低版本与查看方法](https://perfetto.dev/docs/data-sources/java-heap-profiler) [来源: CLI 采集条件](https://developer.android.com/tools/agents/android-cli/commands/profiler_heapdump_capture)

#### 线上 OOM：从 Crashlytics 下载堆快照

<!-- material_id: 00-research-frame.md; sha256_utf8_16: 3cdca2e383f8df5a -->

Crashlytics 里能看到 OOM，为什么找不到对应的堆快照？在 Android 17（API 37）上，Crashlytics 会自动对 OOM 和 Memory Limiter Kill 事件分组，堆快照却要另外开启。我们先查目标应用的 `Heap dump collection settings`。这项功能还在[预览阶段](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors#android-heap-dumps)，可按文档申请访问，不适用服务级别协议（SLA）和弃用政策，后续可能有不兼容的变化。

应用需要 Crashlytics Android SDK 21.1.1 或更高版本（使用 Firebase BoM 时为 35.3.0 或更高版本），项目需要采用 Blaze 方案。按[接入指南](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors#prerequisites)，配置采集需要 Firebase Crashlytics Admin 和 Storage Admin 角色。快照存入项目的专用 Cloud Storage 存储桶，按存储服务标准计费，默认保留 90 天，可自行调整。开启前要向用户说明采集内容和保留时间。关闭采集后，服务端立即丢弃新上传的快照，但设备可能沿用缓存配置，最长还会发送 24 小时。

开启采集后，`ProfilingManager` 仍会限制设备上的采集频率。即使快照已经写到设备上，Crashlytics SDK 也要等应用再次正常启动且网络不按流量计费时才会上传。如果之前能收到快照、后来中断了，我们再检查项目是否仍在用 Blaze、存储桶是否存在，以及 Crashlytics 服务账号是否还有写入权限。`android signals heaps download` 只能下载已经上传的快照，没采到的现场，事后补不回来。[来源: Firebase 缺少快照的原因](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors#attached-heap-dumps) [来源: Android CLI 下载命令](https://developer.android.com/tools/agents/android-cli/commands/signals_heaps_download)

Android CLI 从 [1.1.16717390](https://developer.android.com/tools/agents/android-cli/release-notes#version-1-1-16717390) 起提供 `android signals heaps`。下载已有快照时，用 `android auth login` 登录。账号需要能查看 Crashlytics 事件、列出并读取存储桶里的对象。用 `android signals context` 查出 Firebase App ID，填入 `FIREBASE_APP_ID`。下面只列出 OOM 对应的快照，默认返回最近 7 天的前 100 条，可用 `--limit` 调整条数；查更早的事件时，可加 `--timeframe=30d`。[来源: 读取权限](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors#needed-permissions) [来源: 登录与应用选择](https://developer.android.com/tools/agents/android-cli/commands/signals) [来源: 快照筛选条件](https://developer.android.com/tools/agents/android-cli/commands/signals_heaps_list)

```bash
: "${FIREBASE_APP_ID:?Set FIREBASE_APP_ID from android signals context}"
android signals heaps list --firebase-app="${FIREBASE_APP_ID}" --kind=oom
```

按采集时间、应用版本和设备选中一行，把完整的 `Heap ID`（含 `firebase/` 前缀）填入 `HEAP_ID`，不要填崩溃分组的 `Issue ID`。先用 [`describe`](https://developer.android.com/tools/agents/android-cli/commands/signals_heaps_describe) 核对关联事件和日志。它不返回崩溃调用栈。[来源: Android CLI 堆快照命令](https://developer.android.com/tools/agents/android-cli/commands/signals_heaps)

```bash
: "${FIREBASE_APP_ID:?Set FIREBASE_APP_ID from android signals context}"
: "${HEAP_ID:?Copy the full Heap ID from android signals heaps list}"
android signals heaps describe "${HEAP_ID}" --firebase-app="${FIREBASE_APP_ID}"
```

要对照这次 OOM 的调用栈，只给 `android signals crashes describe` 传 `Issue ID` 还不够。它默认取分组里的一条样本，可能是另一次崩溃。先从 [`android signals crashes list`](https://developer.android.com/tools/agents/android-cli/commands/signals_crashes_list) 复制带 `firebase/` 前缀的 `Issue ID`，再用 [`android signals crashes samples`](https://developer.android.com/tools/agents/android-cli/commands/signals_crashes_samples) 列出该分组的事件。这两条命令各自默认查最近 7 天，最多返回 100 条。如果前面用 `--timeframe=30d` 找到了更早的快照，这两处也要查同一时间段，必要时调大 `--limit`。

核对快照所属会话的事件 ID，把匹配的 `Sample ID` 传给 `--sample-id`。在 [`crashes describe`](https://developer.android.com/tools/agents/android-cli/commands/signals_crashes_describe) 里，`--timeframe` 管的是设备和 API 级别分布的统计范围，选事件要靠 `--sample-id`。找不到匹配的样本时，别把默认返回的调用栈当作这次 OOM 的现场。

```bash
: "${FIREBASE_APP_ID:?Set FIREBASE_APP_ID from android signals context}"
: "${ISSUE_ID:?Copy the full Issue ID from android signals crashes list}"
: "${SAMPLE_ID:?Set SAMPLE_ID to the crash event matching this heap dump}"
android signals crashes describe "${ISSUE_ID}" --firebase-app="${FIREBASE_APP_ID}" \
    --sample-id="${SAMPLE_ID}" --include=stack
```

即使事件对上了，调用栈也只告诉我们内存耗尽时应用在做什么。要查哪些对象还占着堆，在同一终端里用刚才核对过的 `Heap ID` 下载快照。[来源: Firebase 对 OOM 调用栈的说明](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors#android-heap-dumps) [来源: 按 Heap ID 下载](https://developer.android.com/tools/agents/android-cli/commands/signals_heaps_download)

```bash
android signals heaps download "${HEAP_ID}" --firebase-app="${FIREBASE_APP_ID}" --output=./heaps
```

上面的 `android signals heaps download` 命令把堆快照保存到 `./heaps`。文件名是 `<session_id>.perfetto`，内容是[包含 Perfetto trace 的 `.tar.gz` 压缩归档](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors#analyze-with-android-cli)。用 `trace_processor` 58.3 或更高版本可以直接打开，不用解压，也不用 `hprof-conv`。我们先查有哪些进程、哪些时刻的堆快照，再选定一组 [`(upid, graph_sample_ts)`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/tables/profiler_tables.py#884)，用前面的支配树查询按类比较 `dominated_size_bytes`。

```sql
SELECT upid, graph_sample_ts, COUNT(*) AS object_rows
FROM heap_graph_object
GROUP BY upid, graph_sample_ts;
```

如果上面的查询没有返回记录，只说明没读到对象图；有没有泄漏，单凭这一点排除不了。

如果要查系统因应用总内存超限而终止进程的事件（Memory Limiter Kill），把 `--kind=oom` 换成 `--kind=mlk`。两类快照里的对象图都只覆盖 ART 托管堆，进程的总内存还要把其他部分算进去。看到 Java 堆不大，我们还要对照事件的内存记录，回到本地用 heapprofd 查 native 分配，用 `showmap` 查独立映射，用 `dmabuf_dump` 查图形缓冲区。[来源: 终止时 Java 堆占用不高的原因](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors#low-java-kotlin-memory-usage)

类名或字段名仍然混淆时，先确认使用了 Crashlytics Gradle 插件 3.0.8 或更高版本，并上传了对应构建的映射文件。即使有映射文件，R8 合并过的类也可能共用一个还原后的类名。字段看起来挂错了类时，别只凭类名认定是哪段代码持有对象。[来源: R8 类合并的限制](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors#references-to-wrong-class)

#### KOOM fork-dump 的适用条件

KOOM 2.2.1 的 `ForkJvmHeapDumper` 源码执行 `suspendAndFork()`：子进程调用 `Debug.dumpHprofData(path)`，父进程走 `resumeAndWait(pid)`。`ForkStripHeapDumper` 在这条路径上安装 HPROF 裁剪逻辑，仓库同时提供用于处理裁剪产物的 `koom-fill-crop.jar`。

这些代码依赖 ART 内部实现和版本适配：入口会调用 `sdkVersionMatch()` 读取 KOOM 公共配置中的版本检查结果，不支持时拒绝转储。源码里是有 fork 设计的，但凭这一点既认定不了 KOOM 已适配 Android 17，也推不出一个固定的毫秒级停顿。

接入 Android 17 时，我们要逐项核对 KOOM 版本、ART 私有符号与实现、目标厂商 ROM（厂商定制的系统镜像）、子进程资源占用、文件可解析性和失败回退。

<!-- gracker-diagram: ch15-03-23-koom-adaptation-gates -->
![KOOM fork dump 的适配门槛与父子路径](../../assets/diagrams/ch15/ch15-03-23-koom-adaptation-gates.png)

图：KOOM 固定版本先检查适配，再分别执行父进程恢复/等待与子进程堆转储。 图依据 2.2.1 源码，是否已适配 Android 17 仍要核对；托管线程恢复后，调用线程未必立即返回，停顿时长也不保证固定。

Perfetto ART Heap Graph 自身也使用 fork。只需要引用图和时间轴时，可以先评估系统数据源；需要完整 HPROF、第三方告警策略或定制裁剪时，再评估 KOOM 一类方案。

### 源码核对清单

我们阅读或排障时，可以从这些断点逐层核对：

1. `ActivityManagerShellCommand.runDumpHeap()`：参数、默认文件名和等待回调；
2. `ActivityManagerService.dumpHeap()`：`SET_ACTIVITY_WATCHER`、`enforceDebuggable()` 与 Freezer；
3. `ActivityThread.handleDumpHeap()`：`-g` 的 GC 序列和三种 dump 分支；
4. `art::hprof::DumpHeap()`、`Hprof::Dump()`：GC critical section、long suspend 与两遍遍历；
5. `JavaHprofProducer::DataSource::SendSignal()`：PID、UID、`CanProfile()` 与[信号常量 `__SIGRTMIN + 6`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/java_hprof_producer.cc#32)；
6. `art/perfetto_hprof/perfetto_hprof.cc`：pipe listener、fork、父进程恢复和派生进程写 packet；
7. `profiler_tables.py` 与 `android.memory.heap_graph.*` SQL 模块：表列、采样键和 dominator 聚合。

这条清单把“命令是否发出”“目标为何拒绝”“进程在哪里停”“产物含哪些数据”“SQL 为何算错”分到对应源码层，排查时我们先问失败落在哪一层，也就不会把所有失败都归到 HPROF 解析器。


## 版本与实现差异

| Android 版本 | 相关变化 |
| --- | --- |
| Android 11 | `android.java_hprof` 可用于 ART heap graph 采集 |
| Android 12 | `target_installed_by` 可用；`scan_pids_only_on_start` 默认 `true` |
| Android 13 | `process_cmdline` 支持一个通配符；连续采集默认每轮重扫进程 |
| Android 14—17 | 保持 fork 后写 HeapGraph 的主线；配置与权限仍应按目标 tag 核对 |
| Android 17 / API 37 | 平台源码锚点为 `android-17.0.0_r1` |

版本表用于说明行为演进。命令参数、私有 ART 入口、Perfetto proto 字段和 SQL 模块名都可能随 tag 变化，跨版本脚本应带版本检查。


## 参考资料

### 内存工具与 Native、图形内存

- [LeakCanary 工作原理](https://square.github.io/leakcanary/fundamentals-how-leakcanary-works/)
- [LeakCanary 2.14 安装](https://square.github.io/leakcanary/getting_started/)
- [LeakCanary 手动安装 API](https://github.com/square/leakcanary/blob/8d29638ccf25e15d84b0119b6617f0069bc0b2d8/leakcanary-object-watcher-android-core/src/main/java/leakcanary/AppWatcher.kt)
- [LeakCanary UI tests](https://square.github.io/leakcanary/ui-tests/)
- [LeakCanary for release builds](https://square.github.io/leakcanary/leakcanary-for-releases/)
- [Android Studio Quail 2：LeakCanary Profiler task 发布说明](https://developer.android.com/blog/posts/android-studio-quail-2-is-stable-multi-task-with-the-android-studio-ai-agent)
- [Eclipse Memory Analyzer](https://eclipse.dev/mat/)
- [MAT：Shallow 与 Retained Heap](https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/concepts/shallowretainedheap.html)
- [MAT：Dominator Tree](https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/concepts/dominatortree.html)
- [Android Studio Heap Dump](https://developer.android.com/studio/profile/capture-heap-dump)
- [Android Bitmap 内存的版本差异](https://developer.android.com/topic/performance/graphics/manage-memory)
- [Perfetto heapprofd](https://perfetto.dev/docs/data-sources/native-heap-profiler)
- [Perfetto `heap_profile` 命令](https://perfetto.dev/docs/reference/heap_profile-cli)
- [`tools/heap_profile`（AOSP `android-17.0.0_r1`）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/tools/heap_profile)
- [Android `<profileable>`](https://developer.android.com/guide/topics/manifest/profileable-element)
- [Android 进程内存指标](https://developer.android.com/topic/performance/memory-management)
- [Android `dumpsys meminfo`](https://developer.android.com/studio/command-line/dumpsys#meminfo)
- [libmeminfo（AOSP `android-17.0.0_r1`）](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/)
- [bionic malloc debug（AOSP `android-17.0.0_r1`）](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/memory/malloc_debug/README.md)
- [bionic malloc hooks（AOSP `android-17.0.0_r1`）](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/memory/malloc_hooks/README.md)
- [Android NDK `wrap.sh`](https://developer.android.com/ndk/guides/wrap-script)
- [Android NDK HWASan](https://developer.android.com/ndk/guides/hwasan)
- [Android NDK MTE](https://developer.android.com/ndk/guides/arm-mte)
- [AOSP MTE 工作模式](https://source.android.com/docs/security/test/memory-safety/arm-mte)
- [内核 smaps/PSS（`android17-6.18-2026-06_r6`）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/task_mmu.c)
- [内核 dma-buf（`android17-6.18-2026-06_r6`）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/driver-api/dma-buf.rst)

### HPROF 与 ART Heap Graph

- [ActivityManagerShellCommand.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java)
- [ActivityManagerService.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java)
- [ActivityThread.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [ART hprof.cc（android-17.0.0_r1）](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/hprof/hprof.cc)
- [ART perfetto_hprof.cc（android-17.0.0_r1）](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc)
- [Perfetto java_hprof_producer.cc（android-17.0.0_r1）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/java_hprof_producer.cc)
- [Perfetto JavaHprofConfig proto（android-17.0.0_r1）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/java_hprof_config.proto)
- [Perfetto Java heap profiler 文档](https://perfetto.dev/docs/data-sources/java-heap-profiler)
- [Perfetto Heap Dump Explorer 文档](https://perfetto.dev/docs/visualization/heap-dump-explorer)
- [Firebase：Android OOM 堆快照的采集条件、权限与分析方法](https://firebase.google.com/docs/crashlytics/debug-oom-and-memory-limiter-errors)
- [Android CLI：Crashlytics 堆快照与本地性能分析](https://developer.android.com/blog/posts/android-cli-skills-compose-previews-crashlytics-profiling)
- [Android CLI 版本说明：堆快照命令与系统轨迹默认配置](https://developer.android.com/tools/agents/android-cli/release-notes)
- [KOOM 2.2.1](https://github.com/KwaiAppTeam/KOOM/tree/v2.2.1)
