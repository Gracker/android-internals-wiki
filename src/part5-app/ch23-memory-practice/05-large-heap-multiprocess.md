---
title: 大内存与多进程策略
chapter: '23.5'
section: '23.5'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-22'
last_source_verified_at: '2026-12-22'
last_rework_at: '2026-12-22T09:39:54+08:00'
verification_scope_note: 2026-12-22 对照 Android 17 r1、配套内核与官方文档。Play 门槛按 18852573 预览页；匿名内存指标页与预览 FAQ 对起始版本的表述不同，不推断 Android 13 至 15 样本是否纳入发布评估。未进行设备实测。
last_verified_against: Android 17 / API 37，android-17.0.0_r1 的 ActivityThread、ActivityManager、ART、Bionic、libbinder、WebView、ComponentCallbacks2、Application、Debug、MemoryLimiter、ActivityManagerShellCommand、ActivityManagerService、ApplicationExitInfo；android17-6.18-2026-06_r6 的 proc.rst 和 cgroup-v2.rst；Android Developers 清单、进程、内存、Binder、WebView、64 位与 Android vitals 两项内存指标文档；Google Play 17492799 迁移提示、18852573 要求预览和 2026-08-26 公告
last_review_finalize_at: '2026-12-22T12:21:52+08:00'
confidence: high
sources:
- type: official
  path: https://developer.android.com/guide/topics/manifest/application-element#largeHeap
- type: official
  path: https://developer.android.com/guide/topics/manifest/manifest-element#uid
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager#getMemoryClass()
- type: official
  path: https://developer.android.com/guide/components/processes-and-threads
- type: official
  path: https://developer.android.com/topic/performance/memory-management
- type: official
  path: https://developer.android.com/topic/performance/memory
- type: official
  path: https://developer.android.com/reference/android/content/ComponentCallbacks2
- type: official
  path: https://developer.android.com/google/play/requirements/64-bit
- type: official
  path: https://developer.android.com/reference/android/os/TransactionTooLargeException
- type: official
  path: https://developer.android.com/reference/android/webkit/WebView#getWebViewRenderProcess()
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail)
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewRenderProcess#terminate()
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/managing-webview
- type: official
  path: https://developer.android.com/guide/components/activities/process-lifecycle
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/content/ComponentCallbacks2.java
- type: aosp
  path: https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/thread.cc
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits
- type: official
  path: https://source.android.com/docs/core/perf/memory-limiter
- type: official
  path: https://android-developers.googleblog.com/2026/08/app-quality-memory-optimization-secure-onboarding.html
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/17492799
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/18852573
- type: official
  path: https://developer.android.com/topic/performance/vitals/memory-usage
- type: official
  path: https://developer.android.com/topic/performance/vitals/bitmap-memory-usage
- type: official
  path: https://developer.android.com/topic/performance/memory/manage-app-memory
- type: official
  path: https://developer.android.com/topic/performance/memory/metrics
- type: official
  path: https://developer.android.com/tools/dumpsys
- type: official
  path: https://developer.android.com/reference/android/content/ComponentCallbacks#onLowMemory()
- type: official
  path: https://developer.android.com/reference/android/app/Application#onTrimMemory(int)
- type: official
  path: https://developer.android.com/reference/android/os/SharedMemory
- type: official
  path: https://developer.android.com/reference/android/webkit/WebView#setDataDirectorySuffix(java.lang.String)
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger#TRIGGER_TYPE_ANOMALY
- type: aosp
  path: https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/gc/heap.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/gc/heap.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/binder/ProcessState.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/pthread_create.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Debug.java
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/TransactionTooLargeException.java
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/cgroup-v2.rst
- type: blog
  path: '[结构参考: Clippings/Android 性能优化 - 虚拟内存优化（上）：线程+多进程优化.md]'
- type: blog
  path: '[结构参考: Clippings/Android 性能优化 - 物理内存优化实战：Java Heap 内存优化.md]'
- type: blog
  path: '[结构参考: Clippings/Android 性能优化 - 原理：掌握 App 运行时的内存模型.md]'
- type: blog
  path: '[结构参考: Clippings/Android 性能优化 - 原理：重新认识内存.md]'
tags:
- large-heap
- multiprocess
- memory-budget
- 64bit
related_chapters:
- '23.1'
- '23.3'
- '4.3'
- '1.1'
- '4.2'
last_draft_polish_at: '2026-08-15T08:05:42+08:00'
last_idle_audit_at: '2026-08-17T18:40:06+08:00'
last_body_apply_at: '2026-08-29T07:15:20+08:00'
consolidated_from:
- src/part5-app/ch23-memory-practice/09-android17-app-memory-limits.md
---

# 大内存与多进程策略

批量导入时报 `OutOfMemoryError`，我们先看异常消息。分配 Java 大数组失败，要看 GC 后堆里还留着哪些对象。如果消息里写着 `pthread_create` 失败，[ART 创建 Java 线程时也会抛出这个异常](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/thread.cc#1047)，这时要查的就是线程数，以及进程里是否还映射得出一段连续地址。给应用开了 `largeHeap`，线程栈也不会因此多出地址空间。把导入任务拆到独立进程，又得算上新进程的内存、启动和通信开销。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`，设备可能使用其他内核分支。

## 为什么要了解大内存与多进程策略

内存问题出现时，我们先判断它卡在哪一类上限上。大内存问题通常落在两处：Java 堆的增长上限，以及进程可用的虚拟地址范围。Java 堆放的是 ART 管理的 Java / Kotlin 对象；虚拟地址范围则决定一个 32 位进程还能否继续用 `mmap`（内存映射系统调用）为线程栈、`.so`、`.dex`、Bitmap、图形缓冲或匿名内存保留地址区间。

`android:largeHeap` 可能提高应用进程的 ART 堆增长上限。拆进程让组件用上独立的地址空间和运行时，每个进程也要各自维护线程和缓存。迁移到 64 位能扩大可用虚拟地址范围，指针和部分原生数据结构却可能变大。这三种手段都不会自动降低 PSS（私有驻留页全额计入，共享驻留页按比例分摊），泄漏也不会因此消失。

<!-- gracker-diagram: a257-01-limit-types -->
![先区分限制，再选择架构手段](../../assets/diagrams/ch23/a257-01-limit-types.png)

图：largeHeap、拆进程和 64 位改变不同的约束；它们都不会自动消除泄漏或降低应用总物理占用。

落到具体现象上，定位路径是这样的。Java 堆 OOM（内存不足异常）可参阅 [23.1 Java Heap、GC 与 Compose 内存分配](01-java-heap-gc-compose-allocation.md)；进程被低内存终止，可参阅 [4.3 系统内存压力与 lmkd](../../part1-fundamentals/ch04-memory/03-lmkd-freezer-memory-pressure.md)，lmkd 是 Android 根据系统内存压力终止低优先级进程的守护进程。`pthread_create`、`mmap` 或动态链接器报错时，要检查线程数、映射布局、ABI 及资源限制——ABI 规定指令集、调用约定和二进制布局。WebView、图形内存或原生内存在增长，则要定位实际分配者。

还有一类限制容易被忽略。Android 17 在部分设备上启用了按设备总 RAM 制定的应用内存限制，用来约束极端泄漏和异常占用；这项行为变更与 `targetSdkVersion` 无关，某台设备有没有启用、当前限制是多少，都要现场查询。`largeHeap` 抬高不了这项限制，拆出来的进程也各自受设备策略约束。怎么识别和归因这类退出，见“Android 17 应用内存限制”一节。

## `largeHeap` 的使用场景与代价

`android:largeHeap="true"` 写在 `<application>` 元素上。官方文档为它划了三条规则：

- 设置作用于该应用创建的所有进程；
- 同一进程以第一个载入应用的设置为准；
- 共享 UID 且共用进程的多个应用必须保持设置一致。

另外，设备给出的大堆内存等级（`large memory class`，大堆模式下建议的 Java 堆容量，单位 MB）可能与普通内存等级相同，开了这个属性未必多出固定容量。

共享 UID 这条规则用于理解既有应用。[`android:sharedUserId`](https://developer.android.com/guide/topics/manifest/manifest-element#uid) 自 API 29 起废弃，新设计应通过 Service 或 ContentProvider 通信。对已有应用，直接移除该属性来完成迁移是走不通的，官方建议设置 `android:sharedUserMaxSdkVersion="32"`。后者从 API 33 起支持，让 Android 13 及以上设备上的新安装不再使用共享 UID，不会迁移已有安装。

在源码这一侧，`ActivityThread.handleBindApplication()` 检查 `ApplicationInfo.FLAG_LARGE_HEAP`：设了标志就调用 `VMRuntime.getRuntime().clearGrowthLimit()`，否则调用 `clampGrowthLimit()`。读数接口是 `ActivityManager.getMemoryClass()`，它优先读取 `dalvik.vm.heapgrowthlimit`，该属性为空时回退到大堆等级；`getLargeMemoryClass()` 读取 `dalvik.vm.heapsize`。这组代码动的只有 ART Java 堆限制；原生堆、图形内存、线程栈和文件映射的预算要另算。

<!-- gracker-diagram: a257-02-largeheap-bind -->
![largeHeap 在进程绑定阶段的分支](../../assets/diagrams/ch23/a257-02-largeheap-bind.png)

图：largeHeap 改变 ART Java 堆增长策略；原生堆、图形缓冲和线程栈仍需独立预算。

对应源码见 [`ActivityThread.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityThread.java) 与 [`ActivityManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityManager.java)。

适合打开 `largeHeap` 的场景不多，通常要同时满足三个条件：

- 峰值来自短时存在的 Java 对象或大数组，而且对象生命周期、缓存、Bitmap 和流式处理已经优化过。若主要增长来自原生内存、图形内存或线程栈，`largeHeap` 帮不上忙。
- 高内存操作有明确的起止范围，例如大图编辑、离线地图切片、批量导入或复杂文档解析；长期驻留的缓存不该依靠 `largeHeap` 扩容。
- 应用能按设备状态降低资源规格：在低内存设备、32 位进程、后台或设备过热时，降低分辨率、单批数据量、并发数或缓存上限。

下面的 Kotlin 片段用本应用的 `Context` 读取两种内存等级和低内存设备标志。`largeHeapEnabled` 只表示清单请求了大堆，即使它是 `true`，两个内存等级也可能相同。要看当前进程的堆上限，读 `Runtime.getRuntime().maxMemory()`，单位是字节。

```kotlin
data class HeapPolicyInputs(
    val normalClassMb: Int,
    val largeClassMb: Int,
    val runtimeMaxBytes: Long,
    val largeHeapEnabled: Boolean,
    val lowRamDevice: Boolean
)

fun readHeapPolicyInputs(context: Context): HeapPolicyInputs? {
    val am = context.getSystemService(ActivityManager::class.java) ?: return null
    val largeHeapEnabled =
        (context.applicationInfo.flags and ApplicationInfo.FLAG_LARGE_HEAP) != 0

    return HeapPolicyInputs(
        normalClassMb = am.memoryClass,
        largeClassMb = am.largeMemoryClass,
        runtimeMaxBytes = Runtime.getRuntime().maxMemory(),
        largeHeapEnabled = largeHeapEnabled,
        lowRamDevice = am.isLowRamDevice
    )
}
```

取不到 `ActivityManager` 时，示例返回 `null`，调用方可沿用保守配置。即使拿到了堆上限，也不知道此刻还能成功分配多少字节。缓存预算要结合对象实测大小、并发峰值、重建成本和前后台状态来定，原生内存与图形内存仍需单独测量。

`largeHeap` 的代价主要有四类：

- GC 成本可能增加：`largeHeap` 本身不会创建对象；应用若用新增空间保留更多对象，垃圾收集器需要处理的存活对象集合随之增大，标记、复制或压缩的工作量也会增加。相关机制见 [23.1 Java Heap、GC 与 Compose 内存分配](01-java-heap-gc-compose-allocation.md) 和 [4.2 ART Heap、GC 与后台维护调度](../../part1-fundamentals/ch04-memory/02-art-heap-gc-maintenance.md)。
- 系统回收压力增加：PSS 上升后，lmkd 在系统内存紧张时更容易终止缓存进程或其他低优先级进程。进程优先级与终止条件见 [4.3 lmkd、Cached App Freezer 与内存压力治理](../../part1-fundamentals/ch04-memory/03-lmkd-freezer-memory-pressure.md)。
- 问题被延后暴露：泄漏、无界缓存和错误的批处理大小可能从“快速 OOM”变成“运行更久后卡顿或被杀”。
- 多进程统计更复杂：该属性作用于应用创建的所有进程；多个应用共享 UID 且共用进程时，还要满足前述一致性要求，只看单个组件会看漏。

评估 `largeHeap` 时，我们在同一设备、场景和输入下比较 Java 堆存活量、分配速率、GC、PSS、RSS（进程当前映射到物理内存的全部页面），以及 Android 17 记录的退出原因。OOM 不再出现，只说明这轮测试没有在原来的 Java 堆上限处失败，系统内存压力可能还在上升。

## 多进程内存隔离与共享

拆进程的收益是隔离，代价是每个进程各有一套运行时，进程之间常靠 Binder 通信。决定拆之前，我们先把进程模型和通信方式对一遍。Android 默认让同一应用的组件共用一个 Linux 进程和一个主线程；要让某个组件搬到别的进程，在清单里用 `android:process` 指定即可。搬过去以后，跨进程通信（IPC）常通过 Binder 完成，参数和返回值用 `Parcel` 传递。以绑定服务为例，`Service.onBind()` 在服务进程的主线程执行；客户端直接调用同进程的本地 Binder 方法时，方法在调用线程执行，而跨进程调用通常由服务端 Binder 线程池处理，同一个方法可能被并发调用。进程模型和线程协作的细节见 [1.1 Android 分层架构、进程模型与线程协作](../../part1-fundamentals/ch01-architecture/01-android-architecture-process-threading.md)。

隔离落到具体模块上，就是把图片编辑、插件运行时或批处理服务放进独立进程，这样可以隔离地址空间，缩小崩溃的影响范围。进程退出时，它的 Java 堆、原生堆、线程栈、JIT 缓存和文件映射随之释放；其他进程还在用的共享页仍可能驻留。这里要分清：组件停止和进程退出是两回事，Android 还会根据组件状态、进程间依赖和系统资源决定何时回收进程。

任务结束后，组件这一侧要主动收尾：先保存结果、关闭句柄。通过启动方式运行的 `Service` 在没有待处理任务后应调用 `stopSelf()`，或由调用方用 `stopService()` 停止；绑定的客户端用完要解除绑定。两种方式同时使用时，两项都要做。从 Android 13 起，[缓存进程可能只得到很少的执行时间，甚至一点也得不到](https://developer.android.com/guide/components/activities/process-lifecycle)，所以结果要在进程进入缓存状态之前写完，清理资源也别靠主动杀进程。

拆开之后，应用总内存并不会自动变少。每个应用进程都有自己的 ART 运行时、类加载器（`ClassLoader`）、线程、Binder 线程池和原生内存分配器状态；两个进程如果都初始化了同一套业务缓存，也要付两份内存成本。能共享的是 `.so`、`.dex` 与 Android 框架的只读代码页；写时复制产生的私有脏页、应用新建的普通 Java 对象、线程栈和多数原生分配则归各进程所有。

估算多个进程的驻留成本时，我们按 PSS 把共享页分摊，私有页全额计入当前进程。RSS 计算较快，但直接相加会重复计算共享页。

<!-- gracker-diagram: a257-03-multiprocess-pages -->
![多进程的私有成本与共享页](../../assets/diagrams/ch23/a257-03-multiprocess-pages.png)

图：私有内存分别付费，共享页按 PSS 分摊。多个进程 RSS 直接相加会重复计算共享页。

照这样算完成本，适合拆出去的模块通常有下面这些特征：

- 峰值高且生命周期清楚：任务完成后没有继续活跃的组件或绑定关系，系统可以将该进程转为缓存进程（`cached process`，没有用户可感知工作、可按需回收）。
- 需要隔离崩溃：原生代码崩溃、WebView 渲染进程异常或插件崩溃，不该连带终止主进程。
- 跨进程输入输出可以表示为文件路径、URI、文件描述符等资源句柄、任务 ID 或小型结果对象。句柄只引用资源，不携带资源的全部内容。
- 启动开销可测量：子进程冷启动、`ClassLoader` 初始化，以及该进程中的 `ContentProvider` 初始化都已纳入目标操作的耗时测量。

反过来，这几类模块拆出去容易吃亏：高频小调用、强共享内存状态、需要大量 Java 对象跨进程传输、每次都要同步 UI 状态。硬拆的结果，往往是把内存问题换成 Binder 成本、序列化成本和一致性问题。

拿批量导入举例，我们让主进程只负责调度并保留少量状态，服务按任务 ID 读取输入，把产物写入文件或数据库，Binder 只返回状态和结果引用。Binder 这条通道的容量有限：官方文档把每个进程的 Binder 事务缓冲区描述为 1 MB，r1 的 [libbinder](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/binder/ProcessState.cpp#48) 实际映射大小为 1 MiB 减去两个系统页，所有进行中的事务还要共享这块空间。所以即使单次参数不大，并发时也可能触发 `TransactionTooLargeException`；单次 `Parcel` 的配额要在 1 MB 以下给并发的事务留出余量。

请求参数和返回值都可能超出事务缓冲区。抛出 [`TransactionTooLargeException`](https://developer.android.com/reference/android/os/TransactionTooLargeException) 时，请求可能没有送达，也可能服务已经执行、只是响应回传失败，客户端分不清这两种情况，必须按部分失败处理。所以前面的任务 ID 要同时用于查询执行结果和去重，让重试保持幂等，避免重复导入或写入。

大数组和 Bitmap 则可以放在文件或共享内存中，通过 `ContentProvider` 提供的 URI、`ParcelFileDescriptor` 或 `SharedMemory` 传递引用。双方要约定访问权限、并发读写和关闭时机。以 [SharedMemory](https://developer.android.com/reference/android/os/SharedMemory)（API 27 起）为例，`close()` 只关闭文件描述符，已有映射仍有效；确认没有线程再用缓冲区或它的副本后，才能调用 `SharedMemory.unmap()`，映射一旦解除，这块缓冲区就不可访问了。传句柄省了 `Parcel` 里的数据量，数据本身仍有内存和 I/O 成本。

<!-- gracker-diagram: a257-04-ipc-task-boundary -->
![任务进程以小消息和资源句柄协作](../../assets/diagrams/ch23/a257-04-ipc-task-boundary.png)

图：大数据通过文件或共享内存通道传递，Binder 保留小消息；组件停止后，进程回收时机仍由系统决定。

WebView 的进程关系要单独说，测量时也要单独统计。从 Android 8.0（API 26）起，WebView 可在多进程模式下使用与应用进程隔离的沙箱渲染进程。同一应用进程中的多个 WebView 可能共享渲染进程，该渲染进程不会与其他应用进程共享。把承载 WebView 的 `Activity` 放入应用自定义进程，只会再增加一个应用进程，合并或替代不了 WebView 渲染进程。

如果主进程和自定义进程都要创建 WebView，先检查数据目录。官方建议尽量让同一个应用进程承载所有 WebView。确实要用多个宿主进程时，只有一个能用默认目录，其余进程必须在创建首个 WebView 或调用任何其他 `android.webkit` 方法之前，调用 [`WebView.setDataDirectorySuffix()`](https://developer.android.com/reference/android/webkit/WebView#setDataDirectorySuffix(java.lang.String))（API 28 起）。各进程的后缀要唯一，并避开路径分隔符。WebView 初始化后再设置会抛出 `IllegalStateException`。不同目录也不会自动共享登录 Cookie。

API 29 起，`WebView.getWebViewRenderProcess()` 可以获取渲染进程句柄。必须在创建该 WebView 的线程调用，非多进程模式下返回 `null`。测量时分开记主进程、WebView 宿主进程、渲染进程和 GPU 使用量。主进程本身就是宿主时，别重复计数。

渲染进程退出时，API 26 起的 [`WebViewClient.onRenderProcessGone()`](https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail)) 会逐个通知受影响的 WebView。每次只清理回调传入的实例：在创建它的线程上将它从视图树移除，调用 `destroy()`，清除引用；需要继续显示网页时再新建 WebView，原实例就丢弃。

每个受影响的实例都要处理退出并返回 `true`，否则渲染进程崩溃会导致宿主崩溃，渲染进程被系统终止也会连带终止宿主。即使是主动调用 `WebViewRenderProcess.terminate()`（API 29 起），也要处理所有共用该渲染进程的实例；渲染进程尚未启动或已经终止时，调用不起作用。

<!-- gracker-diagram: a257-05-webview-processes -->
![WebView 宿主与沙箱渲染进程](../../assets/diagrams/ch23/a257-05-webview-processes.png)

图：自定义宿主进程不会替代 WebView 沙箱渲染进程；测量须分别覆盖宿主、渲染与图形成本。

## 64 位迁移与内存空间扩展

拆进程让不同任务各用一套地址空间，迁移到 64 位则扩大了单个进程可用的虚拟地址范围。

在本文覆盖的 Android 版本上，Google Play 要求包含原生代码的应用支持 64 位。每个继续分发的 32 位 ABI 都要有可工作的 64 位版本，例如 `armeabi-v7a` 对应 `arm64-v8a`、`x86` 对应 `x86_64`。设备兼容性与分发策略允许时，也可以只提供 64 位 ABI。多 APK 按整个发布版本检查，未向 Android 9 及以上设备分发的 APK 或 App Bundle 不在此要求内。完全由 Java / Kotlin 编写、依赖中也没有原生库的应用，无需为此添加原生库。

回到开头说的虚拟地址范围：线程栈、`.so`、`.dex` / `.oat`、WebView、图形资源和原生缓冲区都会占用虚拟地址。32 位进程即使还有可用物理内存，也可能因为虚拟地址耗尽或找不到足够大的连续区间，导致 `mmap`、动态链接器或 `pthread_create` 失败。64 位进程拿到的是大得多的地址范围，但设备的物理 RAM 和系统施加的应用内存限制都原样不动。

<!-- gracker-diagram: a257-06-abi-address-space -->
![64 位扩展地址空间，不扩充 RAM](../../assets/diagrams/ch23/a257-06-abi-address-space.png)

图：64 位可以缓解地址范围和碎片问题；迁移后仍需验证指针宽度、ABI 依赖和实际物理内存成本。

64 位指针会增加部分原生对象、表结构和容器节点的体积。二进制大小、冷启动 I/O、指令缓存命中率和内存访问局部性也可能变化。C/C++ 里用整数保存指针时，选 `uintptr_t` 或 `intptr_t`。如果通过 JNI 把指针存在 Java 字段里，Java 侧用 `long`，JNI 侧用 `jlong`，两边只要还留着一处 `int` 或 `jint` 就可能截断指针。ABI 迁移还要覆盖第三方 SDK、插件、热修复、动态加载路径、符号文件和原生崩溃调用栈解析。

迁移检查我们按这条顺序做：

- 安装包检查：用 APK Analyzer 或解包结果核对 ABI；每个受支持的 64 位环境都不该依赖只有 32 位版本的 `.so`。
- 运行时检查：用 `android.os.Process.is64Bit()`（API 23 起）确认当前进程位数；`Build.SUPPORTED_ABIS`（API 21 起）只表示设备支持 ABI 的优先顺序，证明不了当前进程已经以 64 位运行。
- 代码检查：排查指针截断、结构体布局、序列化格式、汇编、编译参数和按 ABI 选择资源的逻辑。
- 性能检查：在同一设备上对比启动耗时、PSS、原生堆、图形内存、线程数、缺页异常和崩溃率。
- 设备检查：至少覆盖 64 位进程、仍受支持的 32 位设备和仅支持 64 位的环境；仅支持 64 位的环境能直接暴露遗漏的 32 位专用依赖。

## 进程内存预算管理

做预算时，我们按“进程 × 内存类型 × 场景”分别记录，整个应用共用一个总数是看不出问题的。具体来说，主进程盯常驻 PSS 和缓存，WebView 宿主进程要连同沙箱渲染进程一起测。图片编辑进程要区分 Bitmap、原生内存和图形内存，播放器进程还要统计解码缓冲与图形表面（`surface`）。

开发测试时，我们可以先用 `dumpsys meminfo` 建立基线，再采集 Java 堆转储、原生堆分配、Perfetto 内存计数器或生产环境抽样。`dumpsys meminfo` 能显示 PSS、private dirty（只被当前进程修改、不与其他进程共享的驻留页）、Java 堆和原生堆等分类。排查泄漏还要结合对象引用、分配调用栈、`maps` / `smaps` 映射明细和业务对象的生命周期。

下面按进程名查看默认主进程和 `:editor` 进程，再按 PID 读取内核的映射汇总。最后一步假定测试设备提供 `su 0` 并允许读取目标进程的 `/proc` 文件，`userdebug` 镜像本身不保证有权限。量产设备上返回 `Permission denied`，只说明当前调用者没有读取权限。

```bash
adb shell dumpsys meminfo com.example.app
adb shell dumpsys meminfo com.example.app:editor
editor_pid="$(adb shell pidof com.example.app:editor | tr -d '\r')"
if [[ "$editor_pid" =~ ^[1-9][0-9]*$ ]]; then
    adb shell su 0 cat "/proc/${editor_pid}/smaps_rollup"
else
    printf '请先确认编辑进程的唯一 PID\n' >&2
fi
```

同一进程的两份输出，我们先对字段。r1 的 `dumpsys meminfo` 在 `App Summary` 里用 [`Debug.MemoryInfo.getTotalPss()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Debug.java#425) 汇总 `TOTAL PSS`，其中已经加上了可用的 `SwapPss`，所以 `TOTAL SWAP PSS` 那一行不必再加一次。内核的 [`smaps_rollup`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst#617) 则把驻留页的 `Pss` 和换出页的 `SwapPss` 分列。不同系统版本的输出也可能不同。前后对比要固定设备、版本、场景和采样工具，两边的数字各自记成一条时间序列。

### Play 技术质量线与发布预算

在 Play Console 里看到最近 28 天的内存摘要时，发布风险要按 Play 评估门槛的方式来看。Android vitals 详情页默认展示 28 天的滚动摘要，也能切到 7 天；Play 评估门槛时看的是滚动 7 天内**每天的第 90 百分位数（P90）**。P90 描述的是内存样本的分布，「90% 的用户或会话达标」是对它的误读。

Google Play 在 [2026 年 8 月 26 日的公告](https://android-developers.googleblog.com/2026/08/app-quality-memory-optimization-secure-onboarding.html)中提出了内存要求。[原帮助页](https://support.google.com/googleplay/android-developer/answer/17492799)已提示即将停用，具体要求移到了 [Memory Usage Optimization 预览页](https://support.google.com/googleplay/android-developer/answer/18852573)。截至 2026 年 12 月 22 日，预览页列出的生效日期是 2027 年 2 月 15 日，适用范围是手机和平板上的应用和游戏，覆盖有数据的全部应用版本。超限可能影响应用在 Google Play 上的曝光和发布。

两个指标的采集范围要分开看。[Anonymous RSS + Swap](https://developer.android.com/topic/performance/vitals/memory-usage) 统计驻留在 RAM 中的匿名页和已换出的部分（包括 zRAM），例如 Java/Kotlin 堆、原生分配和匿名映射，指标页注明从 Android 13 起采集。[Bitmap memory usage](https://developer.android.com/topic/performance/vitals/bitmap-memory-usage) 单独统计位图占用，指标页注明从 Android 16 起采集。Play 预览页的 FAQ 却把两项都列为 Android 16 起上报。排查匿名内存时，Android 13 至 15 上有数据的版本也值得看；这些样本是否计入发布评估，要看 Play Console 的实际判定。

下表是预览页中 **Apps** 的 Anonymous RSS + Swap 门槛，游戏要查单独的 Games 表。Play 按进程状态和 RAM 档逐组评估。选档看 Total Memory，它可能低于设备标称的物理 RAM；每档包含下限。表中「-」表示该组合没有这项门槛。

| Total Memory 档 | Foreground | User-perceived services | Background | Cached |
| --- | --- | --- | --- | --- |
| 0–3200 MB | - | - | - | - |
| 3200–4800 MB | 2 GB | 1 GB | 1 GB | - |
| 4800–6800 MB | 2.25 GB | 1.25 GB | 1.25 GB | - |
| 6800–9216 MB | 2.25 GB | 1.5 GB | 1.5 GB | - |
| 9216–14336 MB | 3.25 GB | 1.75 GB | 1.75 GB | - |
| 14336–18432 MB | 4.25 GB | 2 GB | 2 GB | - |
| Above 18432 MB | - | - | - | - |

Bitmap 门槛按进程状态分别评估，应用和游戏通用，不分 RAM 档。Foreground 只供诊断；User-perceived services 和 Background 的每日 P90 门槛都是 200 MB，Cached 是 400 MB。比如上表的 Cached 列全是「-」，但缓存进程仍有 Bitmap 门槛。发现大图长期驻留，先查 UI 隐藏后图片缓存是否缩减、页面销毁后还有谁持有 Bitmap。

排查时，我们先在 Play Console 或 Google Play Developer Reporting API 里按应用版本、系统版本、进程状态和 RAM 档缩小范围。Android vitals 按单个进程的 `oom_score_adj` 分组，所以筛选要落到单个进程这一级。范围缩小之后，再用 `dumpsys meminfo`、Perfetto、堆转储与 `/proc` 在本机复现。Play 的门槛、ART 的 `memoryClass` 和 Android 17 `am memory-limiter manual` 的参数各是各的数字，要分开看；单凭本机 PSS 低于表中数值，也判断不了是否达标。

<!-- gracker-diagram: a257-07-metric-boundaries -->
![三种内存观察入口](../../assets/diagrams/ch23/a257-07-metric-boundaries.png)

图：Play、场景采样和设备策略回答的是不同问题，三组数字互相替代不了。

预算值应来自目标设备上的实测峰值，并提前规定超限时允许降低哪些资源规格。表中列出了各进程需要记录的输入、资源释放时机和超限处理，不提供跨设备通用比例。

| 对象 | 需要单独测量 | 生命周期控制 | 超出预算后的动作 |
| --- | --- | --- | --- |
| 主进程 | Java 缓存内容的实测字节数；原生内存、图形内存与线程栈分别计数 | UI 隐藏或进入后台时释放可重建资源 | 缩小缓存、停止预取、降低后台并发 |
| 图片任务进程 | 输入尺寸、图层数、解码副本、Bitmap / `HardwareBuffer` | 任务完成后停止 `Service`、解除绑定并关闭句柄 | 降低分辨率、分块处理、限制并发任务 |
| WebView 宿主与渲染进程 | 页面数量、通过 `addJavascriptInterface()` 暴露给 JavaScript 的对象、渲染进程 PSS、GPU 使用量 | 页面销毁时移除引用；用渲染进程回调识别退出 | 取消非必要预热、减少并发页面、简化页面资源 |
| 批处理进程 | 单批对象、文件映射、原生缓冲区和序列化副本 | 每批关闭流与描述符；无任务时停止组件 | 缩小批大小、暂停后台任务；同一任务 ID 重试时不得重复写入结果 |

这张表的重点，是给每个进程指定可观测的输入和明确的释放时机。缺了这两项，单个“内存上限”既说不清是哪类分配在增长，也判断不了任务完成后有没有回收可重建资源。

### 进程状态信号与可重建资源

释放资源时，`onTrimMemory()` 的实现应关注 `TRIM_MEMORY_UI_HIDDEN` 与 `TRIM_MEMORY_BACKGROUND`。前者表示进程原先显示的 UI 已不可见，后者表示进程进入按最近使用顺序维护的后台 LRU 列表；两者描述的都是状态变化，而不是连续的系统内存压力等级。其余等级已经不在投递范围内：从 Android 14（API 34）开始，系统不再投递 `TRIM_MEMORY_RUNNING_*`、`TRIM_MEMORY_MODERATE` 和 `TRIM_MEMORY_COMPLETE`，这些常量在 Android 15（API 35）废弃。低内存设备还要通过 `ActivityManager.isLowRamDevice()` 选择更小的资源规格。

`ComponentCallbacks.onLowMemory()` 自 API 14 起由 `onTrimMemory()` 取代，从 API 34 起不再调用，API 35 废弃。最低支持版本高于 API 14 且已经实现 `onTrimMemory()` 时，直接实现接口的类可以把 `onLowMemory()` 留空。

下面是 `Application` 子类里的 Kotlin 片段。要调用 `super.onTrimMemory(level)`，父类会把通知转给已注册的回调。两个 `release…` 函数由应用实现：一个清理可重建缓存，另一个释放仅供 UI 使用的资源。播放、导航、前台服务或其他活跃任务仍在用的数据要保留。

```kotlin
override fun onTrimMemory(level: Int) {
    super.onTrimMemory(level)
    if (level >= ComponentCallbacks2.TRIM_MEMORY_BACKGROUND) {
        releaseRebuildableCaches()
    }
    if (level >= ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN) {
        releaseUiOnlyResources()
    }
}
```

用 `>=` 是为了兼容系统以后插入的中间等级。`BACKGROUND` 的数值高于 `UI_HIDDEN`，收到前者时两个分支都会执行，因此两个函数应释放不同资源，并保证重复调用不会重复关闭同一资源或产生错误。兼容 Android 13 及更早版本的实现可以保留旧等级处理，但 Android 17 不会发送这些旧等级。

<!-- gracker-diagram: a257-08-trim-state-resources -->
![状态变化驱动资源释放](../../assets/diagrams/ch23/a257-08-trim-state-resources.png)

图：示例使用两个 >= 分支；收到 40 时两者都会执行，因此释放职责应明确且可重复调用。

### 线程数与虚拟地址预算

线程栈会占用虚拟地址，实际驻留的页才计入 RSS/PSS。以 ART 创建的 Java 线程为例，`Thread::CreateNativeThread()` 调用 `FixStackSize()`，先把零值请求换成运行时默认值，加上兼容空间，再按构建条件和 `PTHREAD_STACK_MIN` 检查最小值。随后才加上栈溢出检查所需的预留空间，向上按页对齐。ART 通过 `pthread_attr_setstacksize()` 把这个值交给 `pthread_create()`。[Bionic 分配线程映射](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/pthread_create.cpp#226)时还要考虑保护页等开销。直接用线程数乘以代码里请求的栈大小，既算不准地址占用，也算不出 RSS。

治理线程这笔内存时，我们应限制线程来源和最大并发：复用有界线程池，关闭不再使用的 executor，并核对每个 SDK 创建的常驻线程。只有在调用深度可控，且递归、JNI、复杂解析与第三方库调用路径都经过压力测试时，才可以自行缩小栈。否则线程创建失败可能转化为 `StackOverflowError` 或原生代码崩溃。

具体修正规则见 [`art/runtime/thread.cc`](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/thread.cc) 里的 `FixStackSize()` 与 `Thread::CreateNativeThread()`。

### Android 17 应用内存限制

应用内存限制属于 Android 17 对所有应用生效的行为变更，不按 `targetSdkVersion` 区分，但只在部分设备启用。AOSP r1 的实现要求功能标志开启，设备提供 `/vendor/etc/memory-limiter-config.xml`，并且配置中至少有一组限制与 `/proc/meminfo` 的设备总内存 `MemTotal` 匹配。

配置分为 `visible` 和 `not-visible` 两组，由进程状态映射选择：例如 `TOP` 使用 `visible`，`FOREGROUND_SERVICE` 和 `BOUND_FOREGROUND_SERVICE` 都使用 `not-visible`，和进程重要性文档中“用户可感知”的分类对不上，别直接套那套分类。同一进程可能在前台低于限制，进入后台后因限制降低而超限。这里的 `/vendor` 路径只描述固定的 r1 源码；[现行 AOSP 文档](https://source.android.com/docs/core/perf/memory-limiter)已使用 `/system/etc/memory-limiter-config.xml`，并列出 cached 状态的处理方式。所以部署和排障时要核对目标构建，现行文档里的路径别回填成 r1 实现。

cached 状态在 r1 中有单独的分支：`initializeMemoryLimits()` 将四个 `PROCESS_STATE_CACHED_*` 状态映射为 `Limits(LIMIT_IS_IGNORED, LIMIT_IS_DISABLED)`。原生监控开启时，前一个值表示跳过 `memory.high` 的更新；后一个值只有在交换空间监控也开启时，才会将 `memory.swap.max` 写成 `max`。所以进入 cached 时，别想当然地认为两个值都会重新套用 `not-visible` 配置。我们复现状态切换问题时，要在有权限的测试设备上记录切换前后的 cgroup 值。对应代码见 [`MemoryLimiter.java` 第 574–607 行](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java#574)、[原生层第 461–492 行](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp#461)与[监控开关分支](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp#841)。

这套限制独立于 ART `memoryClass`、`largeHeap` 和 lmkd。r1 的 `memoryLimiterEnable` 控制 Java 控制器能否启用，`memoryLimiterTrigger` 控制原生监控和限制写入，`memoryLimiterSwap` 控制交换空间上限的写入。查询 `status` 时要一起看 `enabled`、`limits`、`monitoring`、`killing` 和 `ignored`。默认策略还会检查 PID、UID 和包名豁免名单，所以看到 `enabled` 之后，某个进程是否已经受限还要单独核对。

看到进程的 `memory.events` 里 `high` 计数增加，能断定它会被终止吗？r1 的原生层收到这个事件后，会给 `memory.high` 留出额外余量，转而轮询这个进程的 `AnonSwap`：

> `memory.stat` 中的 `anon + shmem`，再加 `memory.swap.current`

`anon` 统计匿名映射，`shmem` 包括 tmpfs、共享内存段和共享匿名映射等，`memory.swap.current` 是该 cgroup 当前使用的交换空间。超过 `memory.high` 会促使内核回收页面并限制分配速度，本身不会触发内核 OOM killer。`memory.swap.max` 才是交换空间的硬上限。

当内存和交换空间监控都开启、两项配置都是正数时，[`setLimits()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp#489) 把 `memHigh + swapMax` 存为组合阈值。只有轮询时上面的用量**大于**这个阈值，[`testAnonSwap()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp#535) 才判定超限。反推阈值时，临时加过余量的 `memory.high` 读数派不上用场，直接看 `memHigh + swapMax` 的配置值；这项用量以 `AnonSwap` 的分项为准，PSS、RSS 或 Java 堆大小和它是不同的量。

确认 `AnonSwap` 超限后，r1 请求把当前进程的 `memory.high` 和 `memory.swap.max` 恢复为 `max`，实际写入仍受监控开关控制。相关剖析功能标志都开启、系统能取得包名时，控制器会发送 [`TRIGGER_TYPE_ANOMALY`](https://developer.android.com/reference/android/os/ProfilingTrigger#TRIGGER_TYPE_ANOMALY)（API 37）。产物因异常类型而异；同一 UID 下多个包都注册该触发器时，部分异常可能没有产物。

控制器不等剖析结果就把终止消息放入队列，延迟 30 秒处理。处理消息时，若 `memory_limiter_disable_kill` 未开启，控制器会请求 [`ActivityManagerService.killPids()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#9328) 终止进程。届时还要检查进程是否存在、优先级和终止状态。这段延迟是留给系统剖析器的，既不保证进程恰好在 30 秒后退出，也不保证应用还有 30 秒保存数据。

<!-- gracker-diagram: a257-09-limiter-enforcement -->
![Android 17 r1 MemoryLimiter 超限路径](../../assets/diagrams/ch23/a257-09-limiter-enforcement.png)

图：AnonSwap 确认后释放当前限制，再按条件剖析并排队终止；实际终止还受运行时开关控制。

进程重新启动后，在 `ActivityManager` 实例 `am` 上调用 `am.getHistoricalProcessExitReasons(context.packageName, 0, 0)` 查询本包的退出记录（API 30 起）。两个 `0` 分别表示不限 PID 和返回条数。系统只保留最近的一部分记录，按时间从新到旧返回。用 `BIND_EXTERNAL_SERVICE` 绑定过的外部服务进程也可能在其中。先按进程名、PID 和退出时间找到对应的 `ApplicationExitInfo`，别直接拿第一条。

对 `android-17.0.0_r1`，检查 `getReason() == ApplicationExitInfo.REASON_OTHER`，再看 [`getDescription()`](https://developer.android.com/reference/android/app/ApplicationExitInfo#getDescription()) 是否包含 `MemoryLimiter:AnonSwap`。只看 `REASON_OTHER` 不足以归因。描述可能为 `null`，格式也不保证跨设备、跨版本稳定；其他构建要先核对对应版本的退出原因定义。

把退出时间和进程状态、操作步骤、内存采样对齐，有剖析文件时再一起看。`getPss()` 和 `getRss()` 是最后一次采样值，单位 kB，没采到时为零。`getTraceInputStream()` 可能返回 `null`，也可能指向先前的 ANR，取异常剖析文件时别指望它。

即使确认是 `MemoryLimiter` 终止了进程，也只能说明组合用量超限。大图处理、端侧模型推理、WebView 或音视频处理的短时峰值都可能触发限制，判断泄漏还要查任务结束后哪些对象仍被持有。

> **版本警告**：Android 17 r1 的 `am memory-limiter manual` 按 MiB 解释整数。命令帮助写的是 `manual <PID> <PERCENT|none>`，把数字解释为总 RAM 的 1–99%。但 `ActivityManagerShellCommand` 只把数字解析为 `int`，`MemoryLimiter.setManualLimit(..., limitInMB)` 再乘以 `1024²` 换算成字节。控制器用同一个值请求设置 `memory.high` 和 `memory.swap.max`，实际写入仍受监控开关控制。
>
> 两项监控都开启且设置成功时，传入正整数 `N`，`memHigh` 和 `swapMax` 各取 `N` MiB，组合阈值是 `2 × N` MiB。传入 `max` 或带单位后缀的值会在解析整数时报错。`none` 能通过解析，但得到的 `-1` 也会乘以 `1024²`，原生 `setLimit()` 会跳过这个换算后的负值。不能凭命令返回成功就认定默认限制已恢复。
>
> 现行 [Android 开发者文档](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits)把整数单位写作 MB，并列出 `max` 和 `none`；[AOSP 文档](https://source.android.com/docs/core/perf/memory-limiter)还给出了字节值和带单位后缀的写法。测试命令只在启用了应用内存限制的设备上生效，参数怎么填要看目标构建如何解析和执行命令。

<!-- gracker-diagram: a257-10-manual-source-trace -->
![r1 manual 帮助与实际参数链](../../assets/diagrams/ch23/a257-10-manual-source-trace.png)

图：r1 实际按 MiB 转换数字；none 的负值进入 native 忽略范围，默认策略是否恢复并未得到验证。

只在专用测试设备上做故障注入。先执行 `adb shell am memory-limiter status`，核对默认配置、监控及终止开关。r1 会跳过被 `ignored` 命中的 UID 的配置消息，手动设限也走这条路径。若目标 UID 被忽略、监控未启用，或者拿不准命令单位，先停止测试。`ignore all` 影响整台设备，不要拿它处理单个应用的回归问题。

启动当前用户的 `com.example.app:editor`，确认设备上没有其他用户运行同名进程。把测试所需的正整数 MiB 值设为环境变量 `TEST_LIMIT_MIB`，再用 Bash 执行：

```bash
target_pid="$(adb shell pidof com.example.app:editor | tr -d '\r')"
if [[ "$target_pid" =~ ^[1-9][0-9]*$ && "${TEST_LIMIT_MIB:-}" =~ ^[1-9][0-9]*$ ]]; then
    adb shell am memory-limiter manual "$target_pid" "$TEST_LIMIT_MIB" &&
        adb shell am memory-limiter status
else
    printf '需要唯一的目标 PID 和正整数 TEST_LIMIT_MIB，未设置限制\n' >&2
fi
```

`status` 展示全局开关、默认配置与统计，手工值是否已经写入目标 PID，要核对该 PID 的 `memory.high` 和 `memory.swap.max` 才知道。配置消息异步处理，进程状态切换到另一组限制时还可能覆盖手工值。所以在有权限的测试设备上先核对这两个文件，再复现操作，记录状态变化、`memory.events`、`memory.stat`、`memory.swap.current` 和系统日志。若进程重启，采样要换成新 PID。

保存诊断数据后再单独执行 `adb shell am force-stop --user current com.example.app`。这会停止当前用户下整个测试包，不只停止 `:editor`。重新启动应用和编辑任务，按新 PID 核对默认策略。这样既不依赖 r1 的 `none`，也不会把主动停止误当成超限退出。

r1 的 Java 控制逻辑与命令解析见 [`MemoryLimiter.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java) 和 [`ActivityManagerShellCommand.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java)，cgroup 文件访问与 `AnonSwap` 公式见原生层 [`com_android_server_am_MemoryLimiter.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp)。

## 实战决策表

| 现象 | 优先判断 | 推荐动作 | 不建议动作 |
| --- | --- | --- | --- |
| Java 堆 OOM，GC 后仍无法分配对象 | `java.lang.OutOfMemoryError`、堆转储、`getMemoryClass()` | 按 [23.1 Java Heap、GC 与 Compose 内存分配](01-java-heap-gc-compose-allocation.md) 检查对象和缓存；短时峰值可评估 `largeHeap` | 直接拆进程却不修改对象生命周期 |
| `pthread_create` 失败或 `maps` 显示虚拟地址碎片严重 | 错误消息、线程数、资源限制、`/proc/<pid>/maps`、进程位数 | 限制线程池和常驻线程；确认 32 位地址空间不足后评估迁移到 64 位 | 未经压力测试便统一缩小线程栈 |
| WebView / 图片编辑使主进程峰值过高 | 宿主进程、渲染进程、原生/图形内存、任务生命周期 | 任务生命周期和 IPC 数据范围都清楚时再拆进程；任务完成后停止组件并关闭资源 | 把 `largeHeap` 当作 WebView 或图形内存方案 |
| 后台发生低内存终止 | Android Vitals、进程重要性、PSS、后台任务和缓存 | 响应状态回调，减少可重建缓存与后台并发，缩短组件活跃时间 | 提高 Java 堆上限或用常驻组件延长进程寿命 |
| Android 17 r1 `MemoryLimiter` 命中 | `ApplicationExitInfo` 的退出原因与描述、`MemoryLimiter` 状态 | 定位匿名页、共享内存页或交换空间的异常增长，在目标设备复现并修复 | 用 `ignore all` 掩盖问题，或把 `high` 事件直接当作终止证据 |
| 低内存设备运行不稳 | `isLowRamDevice()`、ABI、RAM、zRAM、lmkd 日志 | 降低分辨率、批大小、缓存和并发数 | 沿用高内存设备的预算 |

同一个现象背后可能是多种限制，所以我们用决策表的“优先判断”列来挑第一组该看的数据。确认是 Java 堆、虚拟地址、系统内存压力或 `MemoryLimiter` 中的哪一类之后，再执行对应动作，别只因为进程退出了就统一增加堆上限。

## 全文小结

`largeHeap` 改变 ART 的堆增长策略，不保证堆上限一定提高。拆进程改变地址空间归属，64 位迁移扩大虚拟地址范围。诊断时要把 Java 堆 OOM、原生或图形内存增长、线程或映射失败、系统低内存终止，以及 Android 17 `MemoryLimiter` 命中分开处理。

预算应细化到每个进程、每类内存和具体场景。生命周期及 IPC 数据范围都清楚的高峰任务才适合拆进程；任务完成后停止组件并关闭资源，进程何时回收仍由系统决定。64 位可以缓解地址空间不足，却不会增加物理内存。方案变更后，我们应在同一设备和输入下复测 Java 堆、原生/图形内存、PSS、线程数、GC、退出原因和用户可见性能。

## 参考资料

- [Android 17：App memory limits](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits)
- [Source.android：Memory Limiter](https://source.android.com/docs/core/perf/memory-limiter)
- [Android 开发者博客：Android 17 内存效率建议](https://developer.android.com/blog/posts/prioritizing-memory-efficiency-essential-steps-for-android-17)
- [Android Developers Blog：Elevating app quality](https://android-developers.googleblog.com/2026/08/app-quality-memory-optimization-secure-onboarding.html)
- [Google Play：内存要求预览与阈值表](https://support.google.com/googleplay/android-developer/answer/18852573)（[原帮助页迁移说明](https://support.google.com/googleplay/android-developer/answer/17492799)）
- Android vitals：[Anonymous RSS + Swap](https://developer.android.com/topic/performance/vitals/memory-usage)、[Bitmap memory usage](https://developer.android.com/topic/performance/vitals/bitmap-memory-usage)
- [`<application android:largeHeap>`](https://developer.android.com/guide/topics/manifest/application-element#largeHeap)
- [`<manifest android:sharedUserId>`：废弃与迁移限制](https://developer.android.com/guide/topics/manifest/manifest-element#uid)
- [`ActivityManager`：memory class API](https://developer.android.com/reference/android/app/ActivityManager)
- [Processes and threads overview](https://developer.android.com/guide/components/processes-and-threads)
- [Processes and app lifecycle](https://developer.android.com/guide/components/activities/process-lifecycle)
- [`TransactionTooLargeException`](https://developer.android.com/reference/android/os/TransactionTooLargeException)
- [`WebView` renderer process API](https://developer.android.com/reference/android/webkit/WebView)
- [`WebViewClient.onRenderProcessGone()`](https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail))
- [`WebViewRenderProcess`](https://developer.android.com/reference/android/webkit/WebViewRenderProcess)
- [管理 WebView 对象](https://developer.android.com/develop/ui/views/layout/webapps/managing-webview)
- [Android memory](https://developer.android.com/topic/performance/memory)、[Manage your app's memory](https://developer.android.com/topic/performance/memory/manage-app-memory)、[Memory metrics overview](https://developer.android.com/topic/performance/memory/metrics)
- [dumpsys 内存诊断](https://developer.android.com/tools/dumpsys)、[ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [Application.onTrimMemory()](https://developer.android.com/reference/android/app/Application#onTrimMemory(int))、[ComponentCallbacks.onLowMemory()](https://developer.android.com/reference/android/content/ComponentCallbacks#onLowMemory())
- [`ComponentCallbacks2`](https://developer.android.com/reference/android/content/ComponentCallbacks2)
- [Support 64-bit architectures](https://developer.android.com/google/play/requirements/64-bit)
- [AOSP `ActivityThread.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP `ActivityManager.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityManager.java)
- [AOSP `ComponentCallbacks2.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/content/ComponentCallbacks2.java)
- [AOSP ART `thread.cc` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/thread.cc)
- ART 堆增长限制：[`heap.cc`](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/gc/heap.cc#4041)、[`heap.h`](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/gc/heap.h#613)
- [AOSP `MemoryLimiter.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java)
- [AOSP `ActivityManagerShellCommand.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java)
- [AOSP `com_android_server_am_MemoryLimiter.cpp` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp)
- [AOSP `TransactionTooLargeException.java` @ `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/TransactionTooLargeException.java)
- [cgroup v2 文档 @ `android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/cgroup-v2.rst)
