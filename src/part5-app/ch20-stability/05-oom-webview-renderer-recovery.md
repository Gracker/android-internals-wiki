---
title: OOM、进程资源治理与 WebView Renderer 恢复
chapter: '20.5'
section: '20.5'
status: finalized
last_rework_at: '2026-12-15T13:39:19+08:00'
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-15'
last_verified_against: 'AOSP android-17.0.0_r1: ART allocation and OOME, HWUI Bitmap and WebView functors, Bionic, framework exit reasons, MemoryLimiter, Profiling, WebView, Perfetto, SDK 37.0 API history; android17-6.18-2026-06_r6: FD, tasks, mmap and proc; Android Developers: Android 17.0 memory limits, trim and profiling lifecycle, WebView termination. Chromium architecture is provider-specific.'
confidence: medium-high
sources:
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap.h
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap-inl.h
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/native/jdk_internal_misc_Unsafe.cc
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/hwui/Bitmap.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/jni/Bitmap.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_create.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/include/malloc.h
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/file.c
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/fork.c
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/mmap.c
- type: official
  path: https://developer.android.com/blog/posts/prioritizing-memory-efficiency-essential-steps-for-android-17
- type: official
  path: https://developer.android.com/reference/android/content/ComponentCallbacks2
- type: official
  path: https://developer.android.com/reference/java/lang/ref/Cleaner
- type: official
  path: https://developer.android.com/reference/android/content/pm/PackageInfo#getLongVersionCode()
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger#TRIGGER_TYPE_OOM
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/studio/profile/record-native-allocations
- type: official
  path: https://developer.android.com/topic/performance/graphics/manage-memory
- type: official
  path: https://developer.android.com/topic/performance/memory-management
- type: official
  path: https://developer.android.com/guide/topics/manifest/application-element
- type: blog
  path: Clippings/Android 应用稳定性剖析与优化 - OOM 发生路径：了解 OOM 是如何产生的.md
- type: blog
  path: Clippings/Android 应用稳定性剖析与优化 - 初识内存：内存是什么？.md
- type: blog
  path: Clippings/Android 应用稳定性剖析与优化 - 实现 FD 监控：文件描述符（FD）超限怎么办？.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebViewClient.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/RenderProcessGoneDetail.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebView.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebViewRenderProcessClient.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebViewRenderProcess.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/private/hwui/WebViewFunctor.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/WebViewFunctorManager.cpp
- type: chromium-source
  path: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/docs/architecture.md
- type: aosp-kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/vmscan.c
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/handle-termination
- type: official
  path: https://developer.android.com/develop/ui/views/layout/webapps/managing-webview
- type: official
  path: https://developer.android.com/reference/android/webkit/WebViewClient
- type: official
  path: https://developer.android.com/reference/android/webkit/WebView
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int)
- type: official
  path: https://developer.android.com/reference/androidx/webkit/WebViewCompat
- type: aosp
  path: https://android.googlesource.com/platform/system/memory/lmkd/+/refs/tags/android-17.0.0_r1/README.md
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/private/bionic_fortify.h
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/include/sys/mman.h
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/jni/jni_internal.cc
- type: aosp
  path: https://android.googlesource.com/platform/system/libbase/+/refs/tags/android-17.0.0_r1/include/android-base/unique_fd.h
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/README.md
- type: official
  path: https://developer.android.com/ndk/guides/abis?hl=en
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Process.java
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: aosp
  path: https://android.googlesource.com/platform/prebuilts/sdk/+/refs/tags/android-17.0.0_r1/37.0/public/data/api-versions.xml
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/space/region_space.cc
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/fortify.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp
- type: aosp-kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/frametimeline.md
- type: official
  path: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-i-o.html
tags:
  - oom
  - memory
  - thread-limit
  - fd-leak
  - virtual-memory
  - webview
  - stability
  - renderer-process
related_chapters:
- '20.1'
- '23.2'
- '23.3'
- '23.1'
- '23.5'
- '4.2'
- '4.3'
- '13.8'
- '22.16'
- '26.2'
last_idle_audit_at: '2026-08-21T22:35:02+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch20-stability/05-oom-governance.md
- src/part5-app/ch20-stability/09-webview-renderer-oom-recovery.md
---

# OOM（Out of Memory）、进程资源治理与 WebView Renderer 恢复

线上看到 OOM 告警，先看是哪个进程、哪一步失败了。Java 的 `OutOfMemoryError`（下文简称 OOME）只是其中一种表现。线程、文件描述符和虚拟地址空间耗尽也会让应用崩溃，我们把这些资源问题放在一起排查，分开统计。

> 源码基线：framework（Android 系统框架）按 AOSP `android-17.0.0_r1`、Android 17 / API 37 核对；Linux 资源限制按 `android17-6.18-2026-06_r6` 内核源码核对。

同样是“资源不够”，Java heap 达到 ART 的 growth limit、由 native 层提供存储的 Java API 分配失败、线程创建失败，都可能抛出 OOME。普通的 `malloc()` / `mmap()` 调用失败时，native 层往往只返回错误。

FD（file descriptor，文件描述符）耗尽通常报 `EMFILE`。即使 FD 还没用完，给 `select()` 准备描述符集合时放入编号过大的 FD，也可能触发 FORTIFY（Bionic 运行时边界检查），进程因 `SIGABRT` 退出。

如果 LMKD（Low Memory Killer Daemon，低内存终止守护进程）在内存压力下直接结束进程，应用连抛 Java 异常的机会都没有。

我们先保留原始错误、退出原因和进程资源快照。比如 WebView 页面突然白屏，原生按钮却还能点，先查有没有收到 `onRenderProcessGone()`，再决定它是宿主 OOM 还是 Renderer 退出。多进程模式下，宿主仍在运行时，应用才有机会通过回调处理 Renderer 退出并重建页面。

## OOM 类型、现场证据与恢复边界

### OOM 与 OOME 如何出现

先按错误文本和退出记录选排查入口。没有 Java 异常栈时，排查范围就要扩到 Java heap 以外。

| 事件 | 常见表现 | 主要证据 | 是否经过 Java `OutOfMemoryError` |
|---|---|---|---|
| ART Java heap（托管对象堆）分配失败 | `Failed to allocate ... growth limit ...` | OOME 错误文本、Java 栈、heap dump、GC（garbage collection，垃圾回收）/heap 指标 | 是 |
| 由 native 层提供存储的 Java API 分配失败 | `native alloc`、Bitmap OOM，或来自 JNI（Java Native Interface，Java/Kotlin 与 C/C++ 代码交互的接口）的特定错误 | Java 栈、native allocation 栈、PSS/RSS | 由 API 决定 |
| Java platform thread（传统 Java 线程）创建失败 | `Could not allocate JNI Env` 或 `pthread_create (...) failed` | OOME 错误文本、线程数、线程栈、VmSize、进程限制 | ART 会抛出 OOME |
| 普通 native（C/C++ 层）分配失败 | `malloc/calloc/mmap` 失败时，前两者返回空指针，`mmap` 返回 `MAP_FAILED`；调用方可能抛出异常或调用 `abort()` | native 栈、heapprofd、maps/smaps、errno（系统错误编号，如 `ENOMEM`） | 不一定 |
| 低内存结束进程 | 进程被系统终止；Android 11 / API 30+ 的支持设备可记录 `ApplicationExitInfo.REASON_LOW_MEMORY` | `ApplicationExitInfo`（API 30+）、LMKD/系统日志、内存压力 | 否 |
| Android 17.0 应用内存限额 | 启用限额的设备上，进程超限可能被终止 | `REASON_OTHER` 与描述中的 `MemoryLimiter:AnonSwap`，结合系统日志 | 不要求先抛出 OOME |
| FD 耗尽或高编号 FD 误用 | `EMFILE`、创建 socket/pipe/Looper 失败，或 FORTIFY abort | `/proc/self/fd`、rlimit、FD 创建与关闭记录 | 通常否 |
| 虚拟地址空间或 VMA（virtual memory area，虚拟内存区域）耗尽 | `mmap` 返回 `MAP_FAILED`，`errno` 为 `ENOMEM`，后续表现取决于调用方 | `/proc/self/maps`、VmSize、映射数、失败栈 | 不一定 |

Heap dump 记录 Java 对象与引用关系，但看不全 native 映射；heapprofd 采样 native 分配调用栈，同样看不到 Java 对象的引用关系。遇到 LMKD 直接终止进程的情况，崩溃捕获 SDK 来不及执行收尾代码，这时我们得查系统侧的退出记录和日志。


#### ART 如何抛出 OOME

ART 的堆分配、线程创建等多条失败路径都会调用 `Thread::ThrowOutOfMemoryError()`。它先尝试构造带错误文本的 `java.lang.OutOfMemoryError`；如果构造时又触发 OOME，线程就改用 Runtime 启动时预先准备的对象。

下面是 `art/runtime/thread.cc` 的关键分支，我们省略了日志和无关代码。

```cpp
void Thread::ThrowOutOfMemoryError(const char* msg) {
  if (!tls32_.throwing_OutOfMemoryError) {
    tls32_.throwing_OutOfMemoryError = true;
    ThrowNewException("Ljava/lang/OutOfMemoryError;", msg);
    tls32_.throwing_OutOfMemoryError = false;
  } else {
    Dump(LOG_STREAM(WARNING));
    SetException(
        Runtime::Current()->GetPreAllocatedOutOfMemoryErrorWhenThrowingOOME());
  }
}
```

预分配对象保证线程至少还能设置异常状态，代价是错误文本和 Java 栈可能残缺；递归分支还会输出当前线程信息，帮助我们诊断。`Heap::ThrowOutOfMemoryError()` 另有 native stack overflow（C/C++ 调用栈耗尽）分支，使用 `GetPreAllocatedOutOfMemoryErrorWhenHandlingStackOverflow()`。

<!-- gracker-diagram: a211-02-oome-fallback -->
![异常对象也可能分配失败，ART 预留兜底对象](../../assets/diagrams/ch20/a211-02-oome-fallback.png)

图：正常分支构造带文本的 OOME；递归分支记录线程信息并使用预分配对象，栈与消息可能不完整。

当 OOME 传播到 Java/Kotlin 代码，业务又没有捕获它时，线程会把异常交给 `Thread.UncaughtExceptionHandler`。Android 的默认处理器随后结束进程。自定义处理器要保留通往默认处理器的调用链，API 37 的 OOM 自动取证也依赖它。

OOME 错误文本是给诊断用的，格式会随分配器和平台版本变化。监控平台可以提取 allocation size、growth limit 等已知字段做辅助分组；原始文本和栈要完整保留，长期分析仍以原始文本为准。

### Java Heap OOM 分类与治理

排查 Java heap OOM，光看 free bytes（空闲字节数）容易误判。我们还要看这次请求有多大、GC 后还活着多少对象，以及离 growth limit 还有多远。

#### 从错误信息定位

下面按 `Heap::ThrowOutOfMemoryError()` 的格式展示错误文本。字段值用尖括号标出，分号后的诊断只在特定分支出现：

```text
java.lang.OutOfMemoryError: Failed to allocate a <size> byte allocation with
<free> free bytes and <headroom> until OOM, target footprint <target>,
growth limit <limit>; giving up on allocation because <1% of heap free after GC.
```

检索日志时，我们先区分 `free bytes` 和 `until OOM`：

- **allocation size**：本次请求大小。请求很小仍失败，通常说明堆已接近限制；一次超大请求则要检查输入尺寸和乘法溢出。
- **free bytes**：`GetFreeMemory()` 计算当前 `GetTotalMemory()` 与已分配字节数之差。这个版本的 ART 取目标堆大小和已分配量中的较大值作为总量。这里的余量只描述 heap 自身的统计，设备可用 RAM 是另一回事，目标分配区也未必有这么大的连续块。
- **until OOM（到 OOME 还可增长的空间）**：`GetFreeMemoryUntilOOME()` 用 growth limit 减去已分配的字节数，估算离 OOME 还有多少空间。
- **target footprint（目标堆占用）**：GC 用来调节 heap 增长的目标值，和硬上限是两回事。
- **growth limit（增长上限）**：应用 Java heap 的增长限制。设备通过 `dalvik.vm.heapgrowthlimit`、`dalvik.vm.heapsize` 等属性配置 Runtime；`android:largeHeap="true"` 会让 `ActivityThread` 调用 `VMRuntime.clearGrowthLimit()`，普通应用走 `clampGrowthLimit()`。
- **fragmentation（碎片）文本**：空闲总量足够、目标 allocator（内存分配器）支持碎片诊断时，看 `LogFragmentationAllocFailure()` 的输出。例如，`RegionSpace` 会扣除为对象搬迁预留的空间；如果请求仍然太大，日志会给出它估算的最大连续可分配量。分配目标是 ART 的 LOS（Large Object Space，大对象空间）时，日志里没有这段详情。
- **`<1% of heap free after GC`**：ART 在没有报告碎片的这条分支上追加的诊断。单凭它证明不了引用泄漏，它也不表示每次分配后都要留出 1% 的堆。

#### ART 分配失败路径

`Heap::AllocateInternalWithGc()` 会尝试分配、按需执行 GC 并决定是否重试。以 `have_reclaimed_enough()` 为例，分母都是 `growth_limit_`：GC 后距增长上限的余量达到 1%，或者这段时间新回收的字节数达到 5%，就满足这一步的重试条件。重试仍可能拿不到对象。这里的两个比例是 `android-17.0.0_r1` 的实现细节，不适合作为应用的告警线。

下面节选 `Heap::ThrowOutOfMemoryError()` 拼接日志的部分，我们省略分配区选择代码。

```cpp
  std::ostringstream oss;
  size_t total_bytes_free = GetFreeMemory();
  oss << "Failed to allocate a " << byte_count << " byte allocation with " << total_bytes_free
      << " free bytes and " << PrettySize(GetFreeMemoryUntilOOME()) << " until OOM,"
      << " target footprint " << target_footprint_.load(std::memory_order_relaxed)
      << ", growth limit "
      << growth_limit_;
  // If the allocation failed due to fragmentation, print out the largest continuous allocation.
  if (total_bytes_free >= byte_count) {
    space::AllocSpace* space = nullptr;
    // ... 按 allocator_type 选择 space ...
    if (allocator_type != kAllocatorTypeLOS) {
      CHECK(space != nullptr) << "allocator_type:" << allocator_type
                              << " byte_count:" << byte_count
                              << " total_bytes_free:" << total_bytes_free;
      if (!space->LogFragmentationAllocFailure(oss, byte_count)) {
        oss << "; giving up on allocation because <"
            << kMinFreeHeapAfterGcForAlloc * 100
            << "% of heap free after GC.";
      }
    }
  }
  self->ThrowOutOfMemoryError(oss.str().c_str());
```

所以，日志里 `free bytes` 比请求大，为什么还会失败？先核对目标分配区：空闲总量够且目标不在 LOS 时，ART 才会尝试诊断碎片。如果日志末尾是空闲比例提示，再对照 GC 前后的占用和回收量。要知道哪些对象还被谁引用，得看 heap dump。


#### 四类 Java heap 问题

下面四类现象可以同时出现。分配抖动能解释 GC 频繁；要确认它是否与这次 OOME 有关，还要对照失败时的峰值和存活集。

| 类型 | 证据特征 | 治理方向 |
|---|---|---|
| 引用泄漏 | 同一类对象和 GC Root（GC 认为始终存活的引用起点）路径跨场景持续增长 | 修复生命周期、监听器、线程本地变量、静态集合或错误缓存所有权 |
| 设计性常驻过大 | 对象都有合法持有者，但场景完成并短暂稳定后的存活集已接近预算 | 缩小模型、分页、按需加载、限制缓存和减少多份表示 |
| 分配抖动 | 存活集不高，短时间内频繁创建临时对象，分配速率与 GC 频率很高 | 复用缓冲区、减少中间对象、流式解析、避免热路径装箱 |
| 单次大对象或尺寸错误 | OOME 栈集中在数组、解压或反序列化入口 | 校验输入上限、分块处理、目标尺寸解码、检查宽高与字节数乘法 |

抓 heap dump 的时机同样有讲究：它更适合在资源接近内部告警线、进程还健康时采集。等到 OOME 发生后再做完整 dump，要额外申请内存和 I/O，成功率低，还可能延长用户可见的停顿。线上我们可以先用趋势采样找到内存上升的场景，再在可控设备、受控小流量版本或实验室里复现并抓取 HPROF（Java heap dump 文件格式）。

`Runtime.totalMemory() - Runtime.freeMemory()` 近似反映采样时 ART 统计的已分配量，其中可能还有等待回收的对象。判断泄漏，要在相同场景和 GC 状态下比较对象数量、retained size（回收时可一并释放的内存）和引用路径。

#### `largeHeap` 的适用条件

[`largeHeap`](https://developer.android.com/guide/topics/manifest/application-element) 请求更大的 Java heap，不保证多出固定容量。这个配置作用于应用创建的各进程；同一进程加载多个应用时，以第一个加载的应用为准，共享进程的应用应保持配置一致。设备的物理内存总量不变，native、图形缓冲和线程栈仍在占用内存。更大的存活集还可能加剧系统内存竞争。

所以 `largeHeap` 只适合少数有大内存工作集的产品去评估，前提是低内存设备、后台切换、进程重建和系统压力测试都拿到了数据；泄漏、无界缓存和错误尺寸分配属于另一类问题，要另想办法。至于修改 ART 私有字段、反射调用隐藏接口或动态“扩堆”，这类做法依赖内部实现，还可能破坏 GC 假设，生产方案里直接排除。

### Native 内存 OOM

到了 native 这边，我们查不到统一的“native heap 上限”：`malloc()` 可能因为地址空间用尽、系统拿不出更多内存、allocator 元数据不足或系统策略而失败；`mmap()`、图形缓冲和线程栈又各自走不同的分配路径。有时进程还会在分配函数返回失败之前，就被 LMKD 结束。

Bionic 的 `malloc.h` 还提醒，Android 允许内存过量承诺（overcommit）。拿到非空指针时，请求的物理页可能还没有全部到位。用 `adb shell` 启动的测试进程与普通应用的内存回收待遇也可能不同，复现时要记录启动方式。

#### 哪些路径会转换为 OOME

平台里有明确的转换点：

- `jdk_internal_misc_Unsafe.cc` 的 `Unsafe_allocateMemory()` 调用 `malloc()`；空指针时通过 `Thread::ThrowOutOfMemoryError("native alloc")` 抛出 OOME。
- `libs/hwui/hwui/Bitmap.cpp` 的 `allocateHeapBitmap()` 使用 `calloc()` 分配普通 Bitmap 像素。以 `libs/hwui/jni/Bitmap.cpp` 中创建 Bitmap 的路径为例，拿不到 `nativeBitmap` 时，JNI 入口调用 `doThrowOOME()`。
- 输入超出可表示范围或分配失败时，是否抛出 OOME 要看具体的 JNI 入口。例如，`NewStringUTF` 算出的字符串长度超出可表示范围时，ART 会直接抛出 OOME。
- 应用或第三方 native 库直接调用 `malloc/calloc/realloc/mmap` 时，失败结果属于调用方契约。其中 `malloc/calloc/realloc` 通常用空指针表示失败，`mmap` 则返回 `MAP_FAILED`（不是空指针）并设置 `errno`；误用这些失败结果可能转成 SIGSEGV（非法内存访问）信号，主动 `abort()` 会产生 SIGABRT（主动终止）信号，是否转成 Java OOME 取决于上层如何处理失败结果。

根据 [Android Bitmap 内存说明](https://developer.android.com/topic/performance/graphics/manage-memory)，普通 Bitmap 自 Android 8.0 起由 native heap 持有像素；`Bitmap.Config.HARDWARE` 使用 GraphicBuffer / AHardwareBuffer（供图形栈使用的硬件缓冲区）。两者都可能增加进程或系统内存压力，只是采集方式和归属不同。所以评估 Bitmap 成本时，我们要看像素和图形缓冲本身；Java heap dump 里那个体积很小的 Bitmap 包装对象，与真实成本相去甚远。

<!-- gracker-diagram: a211-05-bitmap-domains -->
![小型 Java 包装对象只是 Bitmap 总成本的一角](../../assets/diagrams/ch20/a211-05-bitmap-domains.png)

图：普通像素与硬件图形缓冲属于不同资源域；Java 引用分析能帮助找到所有者，大小要结合 native 与图形侧的测量数据判断。

#### 先区分虚拟地址、驻留页和比例分摊

在选指标之前，我们先弄清每个量各自回答的问题和它的适用范围：

| 指标 | 回答的问题 | 不能回答的问题 |
|---|---|---|
| VmSize（Virtual Memory Size）/ `/proc/self/maps` | 进程保留和映射了多少虚拟地址区间 | 这些页是否常驻、是否独占 |
| VmRSS / `smaps_rollup` RSS（Resident Set Size，驻留集大小） | 当前有多少页位于物理内存 | 共享页应由哪个进程负责 |
| PSS（Proportional Set Size，比例分摊集大小） | 独占页全额计入、共享页按映射进程数分摊后的进程成本 | 单个 native allocation 的调用栈 |
| `Debug.getNativeHeapAllocatedSize()` | bionic（Android C 标准库）malloc 管理的已分配字节趋势 | `mmap()`、线程栈、GraphicBuffer 等全部 native 成本 |
| heapprofd | 采样到的分配栈、分配量，以及匹配释放记录后尚未释放的量 | 每次 `free()` 的调用栈、绕过目标分配器的映射和图形缓冲 |

所以单看一个总量容易误判：native heap 指标平稳，mmap、线程栈或图形缓冲仍可能在增长；VmSize 很大，也只是虚拟地址保留得多，物理内存泄漏的结论还要靠驻留页指标。


#### 诊断顺序

我们按下面的顺序推进：

1. Android 11 / API 30 起，用 [`ActivityManager.getHistoricalProcessExitReasons()`](https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int)) 查近期退出记录，按进程名、PID（进程号）和时间核对。系统只保留最近一批记录。Android 10 / API 29 没有这组 API，要靠系统日志、崩溃记录和重启前留下的轻量标记。

   - [`REASON_CRASH`](https://developer.android.com/reference/android/app/ApplicationExitInfo) 表示未捕获的 Java 异常。要确认 OOME，得查异常类型和栈。`REASON_CRASH_NATIVE` 则要对照 native 崩溃现场。
   - 先用 `ActivityManager.isLowMemoryKillReportSupported()` 确认设备能否上报 `REASON_LOW_MEMORY`。不支持时，低内存终止会记成 `REASON_SIGNALED`，`getStatus()` 为 `SIGKILL`。反过来，单凭 `SIGKILL` 还认定不了是低内存终止。
   - [Android 17 的应用内存限额](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits)取决于设备 RAM 和设备是否启用限制，与应用的 `targetSdkVersion` 无关。按本文的 **Android 17.0 / API 37.0** 基线，进程触及限额被终止时，查 `REASON_OTHER` 和 `getDescription()` 中的 `MemoryLimiter:AnonSwap`。描述可能为空，格式也不保证跨设备或版本稳定，这段文本只适合当线索。复现时可用 `adb shell am memory-limiter status` 核对设备策略，和整机内存紧张时的 LMKD 回收分开统计。
2. 对比同场景的 PSS/RSS、Java heap、native malloc、图形内存、线程和映射数，先确定哪一类内存在增长。
3. 查 `malloc` 时，可用 [Android Studio 的 native 分配分析器](https://developer.android.com/studio/profile/record-native-allocations)或 [heapprofd](https://perfetto.dev/docs/data-sources/native-heap-profiler)。后者从 Android 10 起可用，在 `user` 构建上，目标应用通常要声明 `profileable` 或 `debuggable`。在 Android 10 上，heapprofd 选取不到 64 位设备上的 32 位进程，也不支持 x86 / x86_64；启动采样可能缺少部分栈帧名称，遇到符号不准时可尝试离线符号化。拿到空结果时先核对这些条件。看聚合栈时，把累计分配量和未释放量分开；释放记录归在分配点下，`free()` 自己的调用栈从这里还原不出来。
4. `mmap()` 映射解析 `/proc/self/maps` 与 `smaps`（逐映射的内存统计），按文件路径、匿名映射名称和权限汇总。
5. 排查图形与媒体对象时，用 Perfetto（可在时间线上查看系统跟踪数据的工具）、`dumpsys meminfo` 和 dma-buf（内核共享缓冲区）/GraphicBuffer 工具，对照对象的生命周期检查资源占用。
6. 对 JNI 资源，先明确谁持有、谁释放。无论用 `close()`、RAII（对象离开作用域时由析构函数释放所持资源）还是引用计数，都要检查失败路径。Android 13 / API 33 起可用 [`java.lang.ref.Cleaner`](https://developer.android.com/reference/java/lang/ref/Cleaner) 兜底。自动清理的时机不确定，清理动作要避免反过来持有待回收的对象。

采样本身就会带来内存与 CPU 开销，线上要限制时长、采样率和目标进程。资源接近内部告警线时，我们优先保存轻量计数与场景，详细分析放到受控小流量版本或可复现设备上做。

### 线程数 OOM（pthread_create 失败）

线程数 OOM 的错误文本我们在前面的表格里已经见过：`Could not allocate JNI Env` 或 `pthread_create (...) failed`。线程数本身只是一个线索。`pthread_create()` 是 POSIX 线程创建接口，每个已经启动的 Java platform thread 都对应一个 native thread，占用线程栈、guard 区（栈边缘的越界检测保护页）、ART `Thread`、JNI 环境和内核 task（可调度执行单元）等资源。线程数一涨，虚拟地址空间、native 内存和调度能力就同时被消耗；协程或排队任务的数量，与操作系统线程数之间也没有直接的换算关系。

#### 线程创建的失败分支

`Thread::CreateNativeThread()` 创建 ART `Thread`，用 `FixStackSize()` 调整请求的栈大小，再创建扩展 JNI 环境 `JNIEnvExt`。只有这一步成功，才会设置 pthread 属性并调用 `pthread_create()`。下面节选失败分支：

```cpp
std::string msg(
    child_jni_env_ext.get() == nullptr
        ? StringPrintf("Could not allocate JNI Env: %s",
                       error_msg.c_str())
        : StringPrintf("pthread_create (%s stack) failed: %s",
                       PrettySize(stack_size).c_str(),
                       strerror(pthread_create_result)));
ScopedObjectAccess soa(env);
soa.Self()->ThrowOutOfMemoryError(msg.c_str());
```

`Could not allocate JNI Env` 说明失败发生在 pthread 启动之前；`pthread_create ... failed` 则要继续看 `strerror()` 给出的原因。Bionic 在 stack/TLS（线程局部存储）映射失败时返回 `EAGAIN`，含义是当前资源不足、稍后重试可能成功。内核 `clone` 还可能因为 task 数、`RLIMIT_NPROC`（每用户可创建的线程数上限）或其他资源不足而失败。`android17-6.18-2026-06_r6/kernel/fork.c` 的 `copy_process()` 会在相关限制失败时返回 `-EAGAIN`。

这里要记录的是 `pthread_create()` 的**返回码**。Bionic 会恢复调用前的 `errno`，直接读它可能拿到上一次操作的错误。ART 把返回码传给 `strerror()`，所以线上只有 OOME 时要保留原文，再对照 Bionic 日志、线程数和地址空间。单凭 `EAGAIN` 区分不了栈映射失败和内核限额。

`FixStackSize()` 会调整请求值或默认值，按“每线程固定 1 MB”去估就会偏。诊断时我们从 OOME 错误文本里的栈大小、`/proc/self/task` 数量和 maps 中的 stack/guard 映射出发。

<!-- gracker-diagram: a211-07-thread-creation -->
![线程创建失败沿阶段保留原始错误](../../assets/diagrams/ch20/a211-07-thread-creation.png)

图：线程请求消耗地址区间、native 资源与内核 task；相同的 EAGAIN 文本不足以区分栈映射和内核限额等原因。

#### 线程治理与监控

- 对自有任务使用队列长度受限的 executor、结构化协程和统一调度入口，记录线程池大小、正在执行的任务数、排队任务数、拒绝次数和取消次数。
- 审计 SDK、WebView、媒体、数据库和网络库的线程池。多个库各自“合理”的池相加后仍可能过量。
- `Dispatchers.IO` 适合阻塞 I/O。多个 [`limitedParallelism` 视图](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-i-o.html)虽然共享线程，但它们的并行度加起来可以超过 `Dispatchers.IO` 的默认上限。要控制全应用并发量，得在共享调度入口另设预算。
- 在线程创建点记录责任模块、名称和创建场景。优先使用自有 `ThreadFactory` / executor 观察；拦截 native 线程创建入口的 Hook 只用于受控诊断，需处理递归调用、性能和兼容性。
- 周期读取 `/proc/self/status` 的 `Threads`，并统计 `/proc/self/task`。两者是采样值，线程快速创建与退出时可能不同。
- 根据同类设备在场景结束、短暂稳定后的线程数分布、增长速度和剩余地址空间设置告警线。不同进程不宜共用一个固定线程数上限。
- `Thread.getAllStackTraces()` 会创建大量对象，线程数刚超过内部告警线时先不调用它抓取所有栈。平时保留线程名、责任模块和采样栈，超过告警线后只补充少量线程现场。

反过来，线程数下降时，我们也要看任务是否仍能完成：把线程改成一个无界队列，可能把资源 OOM 改成排队延迟或 ANR（Application Not Responding，应用无响应）。

### FD 泄漏导致的资源型崩溃

创建 socket、pipe 或 Looper 失败、日志里报 `EMFILE`，或者进程被 FORTIFY abort 直接结束，都是 FD 这一类资源问题的常见现场。我们先从 FD 的分配规则看起。FD 是内核分配给文件、socket、pipe 等已打开资源的整数句柄。新分配 FD 的编号上界由 `RLIMIT_NOFILE` 的软限制规定：正常分配要找到小于该值的空闲编号，所以要判断还剩多少余量，得把 FD 总数和这条软限制放在一起看。

找不到可用编号时，`open()`、`socket()`、`pipe()`、`eventfd()` 或 `epoll_create1()` 可能返回 `EMFILE`；系统级打开文件表耗尽还可能表现为 `ENFILE`。`android17-6.18-2026-06_r6/fs/file.c` 的 FD 分配路径，就是按当前进程的 files table 和限制返回 `-EMFILE` 的。

FD 耗尽一般不走 ART OOME 这条路，但治理上我们仍应把内存、线程、FD 和地址空间放进同一套进程资源看板，事件类型各自分开统计。

#### FORTIFY（Bionic 的运行时边界检查）与真实上限

以 Bionic 的 `__FD_SET_chk()` 为例，写入 `fd_set` 之前，`__check_fd_set()` 会检查 FD 编号和集合大小。编号过大时，源码使用下面的格式串，两个 `%d` 分别对应实际 FD 和 `FD_SETSIZE`：

```text
%s: file descriptor %d >= FD_SETSIZE %d
```

这里的 `%s` 是 `FD_SET`。即使还没调用 `select()`，构造集合时也可能已经触发了检查。`fd_set` 能表示的编号范围是 `[0, FD_SETSIZE)`，进程可分配的编号则受 `RLIMIT_NOFILE` 限制。把负数或过大的编号交给受检查的宏，可能触发 `__fortify_fatal()`。在这个版本的 Android 上，它先发出 `SIGABRT`，必要时再调用 `abort()`。这时 FD 总数未必接近软限制。排查时既要找 FD 增长源，也要检查库是否用 `select()` 处理了高编号 FD。


#### 采集一份可解释的 FD 快照

一份有效快照至少包含：

- `getrlimit(RLIMIT_NOFILE)` 的软限制（当前生效值）、硬限制（进程可把软限制提高到的最大值）和当前 FD 数。
- `/proc/self/fd/<n>` 的 `readlink()` 结果，也就是每个 FD 指向的资源；按 socket、pipe、`anon_inode`（没有普通文件路径的内核对象）、文件、设备和未知类型分组。
- 持续增长类别的创建方、创建栈、创建时间和可用的业务 ID。
- `close()` 结果、重复关闭、`dup*` 产生的多个 FD 指向同一底层资源的关系，以及对象生命周期。
- 快照时的线程数、网络连接、页面或任务场景。

遍历 `/proc/self/fd` 本身会短暂打开目录 FD，其他线程也可能同时关闭或复制 FD，因此结果只代表采集过程附近的状态。`readlink()` 失败时，我们先考虑资源恰好被其他线程关闭的可能，再排查泄漏。

常见泄漏点包括未关闭的 `ParcelFileDescriptor`、`Cursor`、`AssetFileDescriptor`、`InputStream`、socket、`Image`、`MediaExtractor` 和重复注册的 pipe/eventfd。无论用 Kotlin `use {}`、Java try-with-resources 还是 C++ RAII，都要检查成功、异常、取消和超时这几条路径上，FD 是否都能关闭。

#### 何时记录 native FD 创建点

数量统计给不出创建方，这时可以在受控版本里记录 `open/openat`、`socket/accept`、`pipe/pipe2`、`dup*`、`eventfd`、`epoll_create*` 与 `close`，从中拿到创建方。实现要处理可变参数、同一函数的不同符号名、递归调用、采样和 FD 编号复用；`dup` 或 `accept` 漏记一个，创建与关闭的记录就对不上。

完整调用栈和全局映射表我们留给目标模块采样时用，不要在每次 `open/close` 时都采集。先找持续增长的类别，再对目标模块采样；FD 数接近内部告警线时只输出已有轻量记录，避免监控组件自己申请更多 FD 或大块内存。

### 虚拟内存空间耗尽（32 位进程）

32 位进程的地址空间较窄，`.so` 动态库、Java heap、native heap、线程栈和 `mmap()` 映射更容易互相挤压。如今 64 位设备和应用已是主流，但兼容 32 位 ABI（Application Binary Interface，应用二进制接口）的设备仍可能运行 32 位进程。

按 ABI 分组时，我们关心的是指令集和位数。要确认当前进程是 32 位还是 64 位，直接看 `Process.is64Bit()` 的返回值，光看设备 CPU 容易误判。

32 位进程可用的地址范围取决于内核配置、架构、ASLR（地址空间布局随机化）、保留区和已有映射。即使剩余地址总量够，最大的连续空洞也可能放不下这次请求。

#### 地址空间由哪些映射构成

地址空间里的区域，我们按下表逐个看：它是什么、怎么观察、要留意什么。

| 区域 | 观察方式 | 边界 |
|---|---|---|
| ART heap spaces | maps/smaps 中的 dalvik/ART 匿名区 | Java heap footprint 与 growth limit 相关，但保留量和已提交量要区分 |
| native allocator arenas（分配器管理的内存池） | libc malloc 匿名映射 | `Debug.getNativeHeapAllocatedSize()` 只覆盖 allocator 统计，不等于全部映射 |
| `.so`、dex、oat、vdex 等 native 库和应用/运行时代码文件 | 带文件路径的映射 | 同一文件可有多个权限区段，共享页不能按 VmSize 当作独占物理成本 |
| 线程栈与 guard | stack/匿名映射、线程创建记录 | 大量线程会消耗地址区间，即使栈页尚未全部驻留 |
| Bitmap、媒体和共享内存 | 匿名映射、memfd（以内存为后端的匿名文件）、dma-buf 或设备映射 | 是否计入进程 RSS/PSS 取决于映射与统计方式 |
| 保留地址区间 | `PROT_NONE`（禁止读写执行的页保护）或 allocator/Runtime 保留区 | VmSize 会增长，但页可能尚未常驻 |

64 位进程也可能因无界映射、VMA 数量、异常地址保留或超大连续映射而收到 `ENOMEM`。`android17-6.18-2026-06_r6/mm/mmap.c` 的 `do_mmap()` 会在长度、地址或 `map_count`（当前进程的 VMA 数量）超过系统约束等条件下返回 `-ENOMEM`；64 位进程仍要管理映射生命周期。

<!-- gracker-diagram: a211-09-address-holes -->
![总剩余地址空间不保证存在足够大的连续空洞](../../assets/diagrams/ch20/a211-09-address-holes.png)

图：32 位地址范围较窄，更容易因连续区间不足失败；64 位仍受映射数、保留区和请求长度约束。

#### 排查顺序

地址空间问题，我们按下面的顺序排查：

1. 保存进程位数、失败 errno、请求长度、调用栈和连续性要求。
2. 读取 `/proc/self/status` 的 VmSize/VmPeak（当前/历史峰值虚拟地址空间）和 `/proc/self/maps` 区间数量，和同设备同场景健康样本比较。
3. 按映射名称、权限和责任模块聚合 maps/smaps（进程的虚拟内存区间及逐区间统计），区分持续增长与单次巨型请求。
4. 同时检查线程、Java growth limit、native allocator、文件映射和图形/媒体资源，避免只盯一个总量。
5. 对 32 位进程检查最大空洞（尚未映射的最大连续地址区间）和碎片；总剩余地址空间够，未必存在满足本次请求的连续区间。
6. 对 64 位异常 VmSize 先识别 Runtime 保留区。较大的保留区可以是正常实现，判断时还是要回到失败栈和映射增长上。

`Debug.MemoryInfo.getTotalPrivateDirty()` 汇总 Dalvik、native 和其他区域的 Private Dirty，单位是 kB，反映私有脏页的内存占用；要看虚拟地址空间是否接近限制，还是得回到 VmSize 和映射区间数量上。

#### 治理方向

- 能迁移时，为 64 位 ABI 提供完整支持。迁移后要验证第三方 `.so` 的兼容性，并测量指针变大带来的 native heap 增量。
- 限制线程、映射和内存映射文件的数量与生命周期，及时 `munmap()` 或关闭资源所有者。
- 大对象采用分块、流式或尺寸上限，避免要求巨型连续区域。
- Bionic 从 API 28 起支持 `M_PURGE`。`mallopt(M_PURGE, 0)` 请求 allocator 归还可清理的空闲物理页；它的作用范围就到这里，保留地址区间和映射泄漏仍要靠映射生命周期管理来处理。
- 拆进程能获得独立地址空间，也会引入额外的 Runtime、线程、缓存和 IPC（进程间通信）成本。共享库的只读页仍可能共享，应按场景测量整机增量。

### OOM 前降级、自动取证与资源预算

#### OOM 前的降级与失败处理

OOME 发生后，当前线程连创建异常对象都可能失败，观测和降级因此要提前到资源接近预算时完成；异常一旦交给 `UncaughtExceptionHandler`，就只保留最小记录，沿默认处理路径结束进程。


#### 在 OOM 前释放可重建资源

降级动作我们按风险排序：

1. 对图片、页面模型、预取、媒体缓冲和离线队列设置硬上限与缓存淘汰规则，控制时机由应用自己掌握，等系统回调就晚了。
2. 当页面退出、UI 隐藏或任务取消时释放资源所有者；`close()` 和协程取消路径都要测试。
3. 内存占用持续上升时停止非必要预取、降低目标图片尺寸、缩小并发，并保留用户当前操作所需数据。
4. 后台阶段释放可快速重建的 UI 缓存，避免同步序列化或磁盘写入阻塞主线程。
5. 重任务保存阶段性进度，重试时允许同一步骤安全执行多次，让进程被系统结束后能够恢复，不依赖 OOM 处理器抢救。

[Android 14 / API 34 起](https://developer.android.com/reference/android/content/ComponentCallbacks2)，应用不再收到 `TRIM_MEMORY_RUNNING_*`、`TRIM_MEMORY_MODERATE` 和 `TRIM_MEMORY_COMPLETE`；这些常量在 Android 15 / API 35 正式弃用。新代码重点处理 `TRIM_MEMORY_UI_HIDDEN`（界面已不可见）和 `TRIM_MEMORY_BACKGROUND`（进程已在后台，可能被终止以释放内存）。兼容旧系统时可保留旧分支，但别等回调到了才开始控制峰值。

下面是 `ComponentCallbacks2` 的实现片段。`memoryCaches` 和 `CacheProfile` 都由项目定义。回调在主线程执行，`trimTo()` 只做释放引用等有界操作。按级别从高到低用 `>=` 判断，避免漏掉以后可能增加的中间值。

```kotlin
override fun onTrimMemory(level: Int) {
    when {
        level >= ComponentCallbacks2.TRIM_MEMORY_BACKGROUND -> {
            memoryCaches.trimTo(CacheProfile.BACKGROUND)
        }
        level >= ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN -> {
            memoryCaches.trimTo(CacheProfile.UI_HIDDEN)
        }
    }
}
```

释放引用后由 Runtime 决定 GC 时机，生产路径上的 `System.gc()` 调用要去掉。需要关闭文件或 native 资源时，关闭动作必须快速；耗时清理由后台任务处理，后台任务里不要再引用本应释放的大对象。

#### `UncaughtExceptionHandler` 与 API 37 OOM 触发器

全局 `UncaughtExceptionHandler` 里只放轻量动作，`Debug.getMemoryInfo()`、heap dump、JSON 序列化或网络上报都会继续申请内存，要排除在外。若产品需要 OOM 标记，应预先准备固定大小的记录和写入量受限的路径，失败时立即放弃。

安装自定义处理器前，先保存原处理器。即使写标记失败，也要把未捕获的 `Throwable` 继续交给它，确保最终调用平台默认处理器。平台默认处理器是 [`ProfilingTrigger.TRIGGER_TYPE_OOM`](https://developer.android.com/reference/android/os/ProfilingTrigger#TRIGGER_TYPE_OOM) 自动触发的前提。官方给出的替代方式是应用主动调用 `ProfilingManager.requestProfiling()`，不要把这项工作塞进崩溃回调。

接入时，我们区分注册触发器和接收结果这两件事：

1. `ProfilingManager` 从 API 35 起提供 `registerForAllProfilingResults()` 全局监听，API 36 增加 `addProfilingTriggers()`。**OOM 触发器到 API 37 才提供**，先检查系统版本，拿不到服务就跳过。应用正常运行时先注册监听，再用 `ProfilingTrigger.Builder(ProfilingTrigger.TRIGGER_TYPE_OOM).build()` 构造触发器，把它放进列表传给 `addProfilingTriggers()`。
2. OOME 导致崩溃时，系统可能采集 Java heap dump。应用下次启动并重新注册全局监听后，才能接收上次的结果。检查 `ProfilingResult` 的错误码和文件路径；系统会限流，不保证每次都有文件。
3. [触发器会跨应用重启和系统重启保留](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)。停止采集时，按类型调用 `removeProfilingTriggersByType()`，或用 `clearProfilingTriggers()` 清除全部触发器。如果只删掉注册代码，已经注册的触发器仍然生效。

如果要排查 Android 17.0 进程内存超限被终止，可另行注册 API 37 的 `TRIGGER_TYPE_ANOMALY`。内存超限时，系统可能在终止进程前采集堆转储；其他异常返回的资料类型和限流规则各不相同。同一 UID 下多个包注册这类触发器时，某些异常可能没有结果。

在可控的可选分配点捕获 OOME，要同时满足三个条件：输入尺寸已知、共享状态完整、可以返回低分辨率或失败结果。全局吞掉 OOME 后继续运行，进程的资源使用可能仍接近上限，其他线程也可能已失败。

`sigsetjmp` / `siglongjmp` 可以从 SIGSEGV、SIGABRT 信号处理位置跳回预先保存的 native 执行点，只适合受控的 crash 隔离实验。Java heap OOME 和 native allocator 失败，它都解决不了。这种跳转可能绕过被跨越栈帧的正常返回、锁释放和 JNI 清理；若跨过本应执行非平凡 C++ 析构的自动对象，还会落入 [C++ 非局部跳转的未定义行为限制](https://eel.is/c++draft/csetjmp.syn)。所以它只能留在实验里，OOM 降级要另找方案。

#### 大型 App 的内存预算管理

制定预算时，我们要同时覆盖 Java、native、图形/媒体缓冲、线程、FD 和地址空间；只看 Java `maxMemory()` 会漏掉大量进程成本。

#### 预算维度与测量方式

预算的每个维度，我们都列出两样东西：实验室或 CI 里拿到的详细数据，以及线上可以轻量上报的指标。

| 维度 | 实验室/CI 证据 | 线上轻量指标 |
|---|---|---|
| Java live heap | HPROF、对象数、retained size、场景前后差值 | Runtime heap 已用量、GC 次数/时间、接近预算事件 |
| native malloc | heapprofd、Android Studio native allocations | `getNativeHeapAllocatedSize()` 趋势 |
| 进程物理成本 | `dumpsys meminfo`、PSS/RSS、`smaps_rollup` 汇总 | 低频 PSS/RSS 或平台允许的 MemoryInfo |
| 图形/媒体 | Perfetto、dma-buf/GraphicBuffer 与媒体工具 | 自有缓冲区数量、尺寸、格式和生命周期 |
| 线程与调度 | `/proc/self/task`、线程栈、executor 指标 | 线程数、线程池正在执行/排队/拒绝任务数 |
| FD | rlimit、`/proc/self/fd` 分类、创建方 | FD 总数、主要类别和增长率 |
| 虚拟地址 | maps/smaps、映射数、最大空洞 | VmSize、映射数、进程位数 |

所有指标都要绑定场景和时间点。冷启动后固定等待一段时间，拿到的只是那一刻的快照，和首页完成加载后的内存状态是两回事：网络、图片、延迟初始化和 GC 时机都可能不同。更可靠的采样点是“场景完成条件满足 + 短暂稳定窗口”，并记录测试数据、账户、网络、设备温度和进程冷热状态。

#### 从产品预算到模块责任

我们按下面的步骤制定预算：

1. 选择低内存、主流和高配置设备组，记录 `ActivityManager.getMemoryClass()`、`getLargeMemoryClass()`、`isLowRamDevice()` 与进程位数。
2. 为冷启动、首页完成加载后的短暂稳定窗口、重页面峰值、后台驻留和多次往返分别建立基线，至少重复多轮并报告分布。
3. 把内存增量对应到可以修改的责任模块：缓存、图片、模型、线程池、native 句柄、图形缓冲或映射文件。依据不足时保留“进程共享”项，模块归属等有数据再定。
4. 模块预算同时规定场景完成后的常驻量、峰值、回落时间和失败策略。只规定一个容量上限，容易把内存使用推迟到另一个阶段。
5. CI（持续集成）比较同设备同数据的分布与基线，门槛要考虑测量噪声、反复测量得到的波动范围和产品余量，不宜给所有场景设相同的增量上限。
6. 发布后按设备、系统、ABI、版本和场景观察受 OOME 影响的活跃用户占比、低内存终止和应用超限终止的记录、PSS 高百分位、线程数与 FD 数。
7. 发生回归时同时检查计算比例所用的用户总数和场景覆盖，避免测试样本减少后误判为优化。

模块预算直接加总，得到的只是模块那部分：Runtime、共享库、allocator、系统组件和模块共享对象都需要单独余量，补齐之后才是进程预算。进程预算也要给整机留出余地，前后台切换、相机、WebView、媒体与系统更新都会改变整机竞争。

#### 验证降级是否有效

每个降级动作，我们都要验证三类结果：

- **资源结果**：目标指标是否下降，下降发生在多长时间内，是否只是从 Java 转移到 native 或磁盘。
- **功能结果**：当前操作是否有明确失败提示、低规格结果或可重试状态，进程重建后数据是否一致。
- **性能结果**：缓存缩小后是否引入启动、网络、解码、功耗或 ANR 回归。

发布前，我们要检查资源告警能否定位到责任模块，系统终止与 OOME 是否分开统计，慢设备和兼容 32 位的进程是否测过，以及自定义异常处理器有没有保留平台默认处理路径。

## Renderer 退出、回调与页面重建

应用进程的 OOM 之外，还有一类退出要单独讨论：WebView Renderer。它与应用自身的 OOM 分属两类问题，归因要分开；页面能否安全恢复，则取决于 WebView 状态、业务导航和资源释放怎么处理。

我们常见的现场是：WebView 页面突然变白，宿主 Activity 还能响应，导航栏和原生按钮也都正常。如果这时收到 `onRenderProcessGone()`，就可以确认关联的 Renderer（负责网页解析、脚本执行与绘制的渲染进程）已经退出。旧 `WebView` 随之失效，`reload()`、`goBack()`、`evaluateJavascript()` 和 JS Bridge（JavaScript 与原生代码的通信接口）都救不回它。

这一节我们主要讨论系统在内存压力下结束 Renderer 的情况；单次白屏或单个 `didCrash=false` 只能算线索，归因到 OOM 还需要后面几节的其他现场。

下文把一次 `onRenderProcessGone()` 回调简称为 gone 事件。WebView provider（向 framework 提供 WebView 实现的可更新系统包）可以独立于系统版本更新，可能来自 Chromium，也可能由厂商定制；排查时要记录设备上的 provider 包名与版本。

文中涉及内核内存压力的源码名词时，以 Android common kernel（公共内核仓库）为参照，标签见文首基线；这个参照只用来固定源码版本，设备实际运行的内核可能不同。

### 平台、Provider 与进程

标准 `android.webkit.WebView` 同时跨越两条版本线：

- Android 平台提供 `WebView`、`WebViewClient`、Renderer 优先级和终止处理 API；
- WebView provider 包提供 Chromium/Blink、页面合成、沙箱 Renderer 和大部分实现，并可独立于系统版本更新。

平台侧固定的是公开 API 与 framework 注释；设备实际使用的 Chromium 源码版本（revision）要靠 provider 信息确定。复盘时至少记录 Android build（系统构建号）、provider 包名、`versionName`、完整版本号、ABI、设备型号，以及应用用的是系统 WebView、定制 Chromium 还是第三方内核。

以采用 Chromium 的多进程 WebView、开启硬件加速的常见绘制路径为例，我们分三处看：

1. 宿主进程保存 `WebView` Java 对象、Activity/Fragment 状态、业务 Bridge，以及 provider 的 browser-side 代码。browser-side 指导航、网络、权限这类浏览器控制逻辑，都运行在宿主进程里，与设备上的浏览器应用无关；
2. 沙箱 Renderer 运行 Blink 排版引擎、JavaScript，以及样式计算、布局、绘制和部分页面合成工作；
3. 宿主的 HWUI RenderThread（Android UI 硬件加速渲染线程）通过 WebView functor 接收 provider 的绘制回调。functor 是 provider 与 HWUI 之间的原生绘制桥，结果通常先合入应用窗口，再交给 SurfaceFlinger（Android 的系统画面合成服务）和 HWC（Hardware Composer，硬件合成器）完成合成上屏。

视频、受保护内容或 provider overlay（由 provider 单独提交的叠加画面）可能增加独立的 `SurfaceControl` 图层。Renderer 退出后，已提交的旧帧可能短暂保留，也可能变成空白或静止画面。仅凭屏幕上还有旧画面，判断不了宿主是否存活或网页是否可交互。

<!-- gracker-diagram: a211-12-webview-domains -->
![WebView 同时跨平台版本、provider 与三个执行域](../../assets/diagrams/ch20/a211-12-webview-domains.png)

图：平台固定 API 契约，provider 独立更新 Chromium 实现；宿主对象、沙箱页面和系统显示资源需分别取证。

### `onRenderProcessGone()` 回调契约

Android 8 / API 26 起，`WebViewClient.onRenderProcessGone(view, detail)` 是 Renderer 退出后的公开入口。`WebViewClient.java` 给出四条硬约束：

- 多个 WebView 可能关联同一个 Renderer；
- 每个受影响的 WebView 都会收到回调；
- 当前回调只清理参数中的 `view`，其余实例是否退出，要看它们各自的回调；
- 传入的 WebView 已经失效，必须从 View 层级移除并清理引用。

默认实现返回 `false`。共享同一个 Renderer 时，每个受影响的 WebView 都必须处理退出；只要有一个没处理，宿主仍会随之退出。

| 返回值 | Android 17 契约 | 工程含义 |
| --- | --- | --- |
| `true` | 应用声明已处理退出 | 当前旧实例已被移除、销毁，业务开始恢复或展示原生错误页 |
| `false` | Renderer 崩溃时宿主随之崩溃；Renderer 被系统结束时宿主也被结束 | 应用没有能力安全处理，保留默认终止语义 |

只有清理完当前实例、后续代码不会再访问它，才应返回 `true`。这时页面可能还停在原生错误页。按[官方终止处理指南](https://developer.android.com/develop/ui/views/layout/webapps/handle-termination)，漏接回调导致的宿主退出未必能在 Play Console 崩溃报告中看到，应用要单独记录退出和恢复结果。


#### `didCrash()` 的二分类含义

我们直接读取回调给出的 `RenderProcessGoneDetail`，不要自行构造。API 29 弃用的是它的构造器，`didCrash()` 和 `rendererPriorityAtExit()` 仍可使用。`didCrash()` 的含义是：

- `true`：Renderer 被观察到发生崩溃；
- `false`：Renderer 被系统结束，AOSP 注释说明最常见背景是低内存。

单凭 `false` 还证明不了页面 OOM。API 29 起，应用也能调用 `WebViewRenderProcess.terminate()` 请求终止 Renderer。还有一种完全不同的情况：当前 WebView provider 包变更时，系统会结束已经加载 WebView 的应用进程。下次启动要重新记录 provider；原宿主已经结束，gone 回调在这条路径上派不上用场。

如果应用提供主动终止功能，调用前记录会话、调用时间、有效期和关联实例，作为短时的预期终止标记（termination token）。请求失败就撤销标记。请求成功且随后收到匹配的回调时，可以在业务统计中标为「预期终止」，但仍应保留 `didCrash()` 原值。时间吻合只是关联线索，退出原因还得靠其他现场。


`rendererPriorityAtExit()` 返回退出时的最终 Renderer 优先级。一个 Renderer 可被多个 WebView 共享；`WebView.java` 规定，最终优先级取所有关联实例请求值中的最高值，实例销毁后不再参与计算。`RenderProcessGoneDetail.java` 也提醒，退出值可能高于某个单独实例请求的值。这个字段适合描述现场；我们要反推是哪个 WebView 提高了优先级、解释它为何被回收，还得靠其他现场信息。

`RenderProcessGoneDetail` 里没有 Renderer PID、页面内存、JavaScript 堆、native 调用栈或最近的网络请求。宿主的 PSS 也只描述宿主自己，独立 Renderer 的内存读数要另找来源。

### 恢复是一段状态迁移

下面是一种应用侧的恢复流程，展示的是成功重建的路径。大写名称由容器自己定义，平台没有规定业务握手和视觉回调的先后顺序。

```text
ACTIVE
  -> GONE_CALLBACK
  -> DETACHED_AND_DESTROYED
  -> RECOVERY_UI
  -> NEW_WEBVIEW_LOADING
  -> VISUAL_COMMITTED + BUSINESS_READY
  -> RECOVERED
```

`VISUAL_COMMITTED` 对应 API 23 起的 `onPageCommitVisible()`。它只针对主框架导航，说明响应正文已经开始进入 DOM，旧导航的内容不会再被绘制。下一帧可能只有背景色，CSS、图片也可能还没加载完。示例让新 WebView 保持可见并挂在视图树上，用原生提示层遮挡；如果让 WebView 本身不可见，还要遵守 `postVisualStateCallback()` 对挂载、尺寸和切回可见状态的要求。

`BUSINESS_READY` 由 H5（WebView 里的前端页面）发出，表示关键接口和交互可用。支付、编辑、登录等页面要校验信号来源。容器只合并同一实例、同一次导航的两个信号，任何一个超时或恢复失败都进入原生错误页。

恢复前我们先回答三个问题：

1. 当前页面能否安全重放？
2. 是否已有一次自动恢复尝试？
3. Activity 是否仍处于可展示状态？

<!-- gracker-diagram: a211-15-recovery-gates -->
![自动重建由可重放性、生命周期和次数共同决定](../../assets/diagrams/ch20/a211-15-recovery-gates.png)

图：新实例沿统一安全配置加载去敏业务检查点；不可重放页查询服务端状态或进入原生错误页。

资讯详情、帮助页这类幂等页面（重复加载不改变业务结果）可以自动恢复。支付提交、表单编辑、身份验证和一次性 URL 则跳转到服务端状态查询或原生错误页，恢复检查点里保存的是去敏后的地址。原始 URL 可能含登录凭证、订单号和查询参数，上报时同样要按业务规则去掉敏感信息。

### 一个可控的 Activity 恢复骨架

我们先看一个单 WebView 示例，它只处理宿主存活、没有主动终止请求的情况。`WebCheckpoint` 是项目定义的检查点，保存去敏后的安全重载地址、页面类型和重放许可。`checkpointFor()` 只能为业务确认可重复加载的只读路由放行。`onPageStarted()` 只说明主框架开始加载，单凭它的 URL 推断不了请求方法、交易状态或页内路由。`canReplayNow()` 要再查当前业务状态，确认不了就拒绝。进入编辑或提交状态时，业务层还要主动撤销重放许可。

下面是 Kotlin 片段，省略布局、业务检查、上报和握手实现。`showFallbackPage()` 只显示原生界面，不会自动加载传入的地址。

```kotlin
class H5Activity : AppCompatActivity() {
    private lateinit var container: ViewGroup
    private var webView: WebView? = null
    private var checkpoint: WebCheckpoint? = null
    private var autoRecoveryUsed = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.h5_activity)
        container = findViewById(R.id.webview_container)

        if (savedInstanceState == null) {
            installWebView(null)
        } else {
            checkpoint = restoreCheckpoint(savedInstanceState)
            autoRecoveryUsed = savedInstanceState.getBoolean("auto_recovery_used")
            showFallbackPage(checkpoint)
        }
    }

    private fun installWebView(target: WebCheckpoint?) {
        check(webView == null)

        val next = WebView(this)
        configureWebView(next)
        next.webViewClient = object : WebViewClient() {
            override fun onPageStarted(
                view: WebView,
                url: String,
                favicon: Bitmap?,
            ) {
                if (view === webView) {
                    checkpoint = checkpointFor(url)
                }
            }

            override fun onPageCommitVisible(view: WebView, url: String) {
                if (view === webView) {
                    reportVisualCommit(url)
                }
            }

            override fun onRenderProcessGone(
                view: WebView,
                detail: RenderProcessGoneDetail,
            ): Boolean {
                val wasCurrent = view === webView
                val targetAtExit = if (wasCurrent) checkpoint else null
                val didCrash = detail.didCrash()
                val priorityAtExit = detail.rendererPriorityAtExit()

                detachAndDestroy(view)
                reportRendererGoneSafely(
                    didCrash = didCrash,
                    priorityAtExit = priorityAtExit,
                    target = targetAtExit,
                )
                if (!wasCurrent || isFinishing || isDestroyed) return true
                showRecoveringUi()
                container.post {
                    if (isFinishing || isDestroyed || webView != null) return@post
                    recoverAfterRendererExit(targetAtExit, didCrash)
                }
                return true
            }
        }

        webView = next
        container.addView(
            next,
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT,
        )

        if (target == null) {
            next.loadUrl(homeUrl())
        } else {
            next.loadUrl(target.safeReloadUrl)
        }
    }

    private fun detachAndDestroy(target: WebView) {
        (target.parent as? ViewGroup)?.removeView(target)
        if (webView === target) {
            webView = null
        }
        target.destroy()
    }

    private fun recoverAfterRendererExit(
        target: WebCheckpoint?,
        didCrash: Boolean,
    ) {
        if (didCrash || autoRecoveryUsed || target == null ||
            !target.autoReloadAllowed || !container.isAttachedToWindow ||
            !lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED) ||
            !canReplayNow(target)
        ) {
            showFallbackPage(target)
            return
        }
        autoRecoveryUsed = true
        installWebView(target)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        saveCheckpoint(outState, checkpoint)
        outState.putBoolean("auto_recovery_used", autoRecoveryUsed)
        super.onSaveInstanceState(outState)
    }

    override fun onDestroy() {
        webView?.let(::detachAndDestroy)
        super.onDestroy()
    }
}
```

先从视图树移除旧实例，清除引用，再调用 `destroy()`。之后连 `stopLoading()` 也跟着失效。上报函数要自行处理失败，清理流程要一路走完。示例中的 `reportVisualCommit()` 只接收导航 URL 作本地匹配，必须去敏后才能上报，它和重放许可是两回事。

`container.post` 把重建推迟到回调返回后。排队期间 Activity 可能已经退出，容器也可能装入了新实例，所以任务执行时要再检查。仅仅没被销毁还不够：示例只在容器已挂载且 Activity 处于 `RESUMED` 时自动重建。退到后台就保留原生提示，等用户回来再决定是否重试。

如果 Renderer 崩溃，立即加载同一页面可能再次触发崩溃。示例只给非崩溃退出一次自动重建机会。Activity 重建则走另一条路径：即使 `savedInstanceState` 里有地址，也先展示原生界面，等用户确认并重新检查业务状态。Bundle 只是保存时刻的快照，跨进程的会话次数上限靠它保证不了；需要严格限次时，另存可恢复的业务状态。检查点不保存完整历史、POST 数据和 JavaScript 运行时状态。


示例会给 `next.webViewClient` 赋值。如果项目原本通过 `WebViewClient` 检查导航，就要把检查和退出回调放在同一个 client 中，避免覆盖已有策略。`configureWebView()` 要统一配置允许访问的 origin（协议、主机与端口）、Safe Browsing、Cookie、文件访问、混合内容、`WebChromeClient` 和 JS Bridge。注意 `addJavascriptInterface()` 会把对象暴露给页面内所有 frame，宿主据此识别不了调用方的 origin。只校验顶层 URL 不够；只有 iframe 等内容也可信，才注入这个对象。Bridge 方法在 WebView 的私有后台线程执行，更新界面前要切回 UI 线程。

#### 多 WebView 容器

共享 Renderer 时，同一次退出会触发多个回调。每个回调只清理参数中的 `view`，处理完成后返回 `true`。其他实例是否受影响，以各自的回调为准；回调总数事先未知，也不必去等它。后台、缓存池和 `ViewHolder` 里的实例同样要安装处理器。容器管理器再按页面栈决定展示错误页还是重建。

我们清理引用时至少覆盖：

- Activity、Fragment 与自定义 View 字段；
- Adapter、ViewHolder 和页面栈；
- WebView 缓存池；
- JS Bridge、ValueCallback、下载与文件选择回调；
- 延迟 Runnable、协程和业务观察者。

回调完成后仍持有旧 WebView 的任务要被取消。另一种做法是给每次新建的实例分配递增代号，任务执行前比对代号，不匹配就放弃，避免旧任务操作新实例。

### Renderer 优先级与低内存策略

API 26 起，`WebView.setRendererPriorityPolicy(priority, waivedWhenNotVisible)` 只影响多进程模式下 Renderer 在系统内存不足时被选为回收对象的可能性，管不到 Renderer 最多能用多少内存。优先级共三个级别：

| 级别 | 含义 |
| --- | --- |
| `RENDERER_PRIORITY_IMPORTANT` | 默认值，Renderer 绑定优先级与宿主主进程相近 |
| `RENDERER_PRIORITY_BOUND` | 中等，内存紧张时更容易成为回收目标 |
| `RENDERER_PRIORITY_WAIVED` | 最低，系统低内存时会更积极回收 |

下面的设置请求可见时使用 `BOUND`，不可见时按 `WAIVED` 处理：

```kotlin
webView.setRendererPriorityPolicy(
    WebView.RENDERER_PRIORITY_BOUND,
    true,
)
```

降低优先级只是让系统在内存紧张时更容易选中 Renderer，页面内存并不会因此立即释放。所以我们要等容器同时具备三个条件，再打开这项策略：能处理全部关联 WebView 的 `onRenderProcessGone()`、能识别不可重放页面、允许后台页面重建；可见交易页通常保持原优先级，单纯为了省内存去降并不合适。

默认策略不分可见性，始终请求 `IMPORTANT`；共享 Renderer 取关联实例请求的最高优先级，所以只改一个后台实例，最终优先级未必变化。销毁的实例不再参与计算，最后一个实例销毁后，优先级就降为 `WAIVED`。


### 怎样判断内存诱因

判断内存诱因之前，我们先看 WebView 页面的资源分布在哪几个域：

- Renderer：DOM（页面的文档对象树）、JavaScript 堆、Blink 对象、已解码图片和部分光栅化资源；
- 宿主/provider：导航与网络等 browser-side 状态、Bridge、缓存与 WebView 对象；
- GPU/图形：纹理、分块渲染数据、图形缓冲区与驱动分配；
- 系统：其他进程的竞争、zram 压缩交换空间、内存回收活动和设备内存档位。

宿主 Java 堆正常，Renderer 或图形内存仍可能有压力；反过来，Renderer 被系统结束，也定不到某个 JavaScript 对象泄漏上。


一次有效的 gone 事件至少记录：

| 维度 | 字段 |
| --- | --- |
| 页面 | 去敏后的业务路由、H5 构建版本、页面类型、停留时长、是否允许重复加载 |
| 容器 | WebView 数量、是否来自缓存池、可见性、自动恢复次数 |
| 退出 | `didCrash`、`rendererPriorityAtExit`、预期 termination token 是否命中 |
| Provider | 包名、`versionName`、`getLongVersionCode()`、系统 WebView / 定制 Chromium / 第三方内核 |
| 宿主 | 进程前后台、PSS/RSS、最近 `onTrimMemory()`、进程存活时长 |
| 设备 | Android build、API、ABI、内存档位、设备型号 |
| 恢复 | 销毁完成、新实例创建、视觉提交、H5 就绪、进入原生错误页的原因 |

PSS 把共享内存按比例计入进程，适合估算进程对物理内存的贡献；RSS 会把当前驻留的共享页全部计入，跨进程相加可能重复。这里记录二者只是为了补充宿主现场，它们描述的是宿主进程。

在 Android 8 及以上，`WebView.getCurrentWebViewPackage()` 可在 WebView 加载前后调用。已经加载时，它返回当前进程实际使用的 provider；尚未加载时，它返回“此刻加载将会使用”的 provider，这个结果随后可能过期。没有可用的 provider 时，返回值可能为 `null`。读版本号用 [`PackageInfo.getLongVersionCode()`](https://developer.android.com/reference/android/content/pm/PackageInfo#getLongVersionCode())，旧字段 `versionCode` 已在 API 28 弃用。

使用 AndroidX WebKit 时，除了 Android 版本，还要按具体接口要求用 `WebViewFeature.isFeatureSupported()` 检查依赖的特性。

provider `versionName` 常能帮助定位 Chromium 版本，但厂商格式不统一；从版本号解析 milestone（Chromium 主版本号）只对特定 provider 成立。

实验室里我们可以用 Perfetto、bugreport（系统诊断包）、Chrome DevTools（网页调试工具）和 provider 对应的 Chromium 符号文件调查 Renderer、GPU 与系统内存压力；符号文件负责把原生地址还原成函数名和调用栈。

查看内核侧记录时，reclaim 对应内存回收活动，PSI（内存压力停顿指标）memory 对应任务因内存压力停顿的时间比例，page fault 对应缺页事件，dma-buf 常用来追踪跨进程共享的图形缓冲区；zram 的含义见上文。

线上公开 API 通常拿不到 Renderer 的精确 PSS，反射、读取其他进程 `/proc` 和私有 Chromium 接口也都要避开。

API 30 起，`ApplicationExitInfo` 可以补充宿主退出原因。如果应用用 `BIND_EXTERNAL_SERVICE` 绑定外部服务，该服务进程的退出记录也会包含在应用的查询结果里。查询结果里的最新一条未必属于宿主或 Renderer；以 `onRenderProcessGone()` 确认受影响实例，只有进程身份和时间都对得上，才关联退出记录。

### WebViewRenderProcessClient 的卡死检测与终止决策

Android 10 / API 29 起，调用 `WebView.setWebViewRenderProcessClient()` 注册监听器。不传 `Executor` 时，回调在初始化 WebView 的线程执行；指定 `Executor` 时，更新 UI 前要确认已回到 UI 线程。`WebViewRenderProcessClient` 提供两个回调：

- `onRenderProcessUnresponsive()`：Renderer 因长阻塞任务等原因，迟迟未能处理输入或导航；
- `onRenderProcessResponsive()`：同一 Renderer 恢复响应后回调一次。

Renderer 持续无响应时，WebView 会重复通知应用，同一个 WebView 相邻两次无响应回调至少间隔 5 秒。是否终止 Renderer 由应用决定。收到一次 unresponsive 回调，只能判断 Renderer 没有及时处理输入或导航。要判断应用是否已经 ANR、要不要结束 Renderer，我们还得看无响应持续了多久、页面处在哪个阶段、用户能否退出，以及 H5 是否正在执行预期的耗时任务。

只有产品允许用户放弃当前页面，且所有共享实例都能处理退出时，才考虑 `terminate()`。`WebViewRenderProcess` 是不暴露 PID 的句柄。单进程模式下回调中的句柄可能为 `null`；Renderer 还没启动或已经终止时，调用也不会生效。

1. 先检查会话终止次数和句柄。没有可用句柄，就提供原生退出入口，不等 gone 回调。
2. 停止新的 JS 注入和导航，展示原生提示，给受影响的实例写入短时标记，再调用 `terminate()`。
3. 返回 `false` 时撤销标记，保留用户退路。返回 `true` 只说明可以终止，旧实例仍要等各自的 `onRenderProcessGone()` 回调清理。若等待超时，保留原生界面，不把超时当作已退出或恢复成功。

<!-- gracker-diagram: a211-19-unresponsive-terminate -->
![Renderer 无响应先判断用户退路，再请求终止](../../assets/diagrams/ch20/a211-19-unresponsive-terminate.png)

图：API 29 起，无响应回调描述 Renderer 输入或导航处理迟缓；`terminate()` 返回 `true` 不表示 gone 回调已经到达或页面已经恢复。

### 恢复过程的状态指标

应用崩溃率看不见那些已返回 `true` 的 Renderer gone，所以我们要按状态记录一次恢复过程：

| 状态 | 判定 |
| --- | --- |
| `gone_received` | 回调到达，保留 `didCrash` 原值，另记是否关联到预期终止请求 |
| `old_view_destroyed` | 参数 View 已移除、引用已释放并调用 `destroy()` |
| `new_view_created` | 新实例已加入容器，另记由自动恢复还是用户重试触发 |
| `visual_committed` | 新实例收到 `onPageCommitVisible()` |
| `business_ready` | H5 业务握手完成，关键接口可用 |
| `fallback_shown` | 进入原生错误页，并记录原因 |
| `repeat_gone` | 同一会话或短窗口内再次退出 |

核心指标必须有分母：

- Renderer gone 用户率、会话率和页面访问率；
- 崩溃与非崩溃退出各占全部 gone 回调的比例，另统计匹配到主动终止请求的比例；
- 从 gone 到视觉提交、业务就绪的成功率和耗时分布；
- 自动恢复后的 repeat gone 率；
- 不可重放页面进入原生错误页的比例与业务完成率；
- 按 provider 版本、业务路由、设备内存档位和前后台状态分组后的差异。

`onPageFinished()` 不保证下一帧已经反映当前 DOM。统计恢复成功时，视觉提交和业务握手都要设超时，并核对实例代号和导航标识，避免迟到的回调被算到新页面。共享 Renderer 退出可能产生多条 gone 回调，按回调数计算页面受影响次数时，别把它当成进程退出次数。

这两个信号仍不足以证明某帧已经上屏。Android 12 / API 31 起可在 Perfetto 的 FrameTimeline 中关联宿主窗口和 SurfaceFlinger 的帧。应用侧切片结束只表示这一侧完成了相应工作，还要看合成和实际显示时间。本文基线下该工具不支持 `SurfaceView`，独立视频图层有没有恢复，从这里看不出来。


### 分批启用、紧急停用和自动恢复次数

远程配置应位于容器层，常用控制项包括：

- 是否允许 killed 场景自动恢复；
- 哪些业务路由只展示原生错误页；
- 每个会话的自动恢复次数；
- 是否启用 WebView 缓存池；
- 后台 WebView 是否请求较低 Renderer 优先级；
- 哪些 provider 版本暂停自动重载。

远程开关要赶在 WebView 退出前拿到：配置在进入 H5 容器前缓存，并为离线状态准备保守默认值。

我们建议自动重载或后台降优先级先对少量设备和用户启用，观察 gone 率、重复退出率和业务完成率后再扩大范围。异常上升时，远程配置应能立即停用对应策略。

若某个 provider 版本集中发生 Renderer 崩溃，应立即停用同一页面的自动重载，并保留 provider、H5 构建版本和去敏后的业务路由。provider 是独立更新组件，同一 Android 版本可能出现不同结果；统计时必须单独按 provider 版本分组。

### 故障演练

设计演练用例时，我们要覆盖不同退出方式，以及回调与 Activity 生命周期同时变化时可能出现的先后顺序问题：

| 用例 | 需要确认 |
| --- | --- |
| `chrome://crash` | 崩溃被识别，所有共享实例清理，宿主不退出 |
| `WebViewRenderProcess.terminate()` | 请求失败时撤销标记；成功时逐实例处理 gone，限制终止次数 |
| 内存压力下 Renderer 被回收 | 后台不自动加载，前台只恢复可安全重放的页面 |
| 两个 WebView 共享 Renderer | 每个受影响实例都返回 `true`，没有漏清理 |
| 回调后 Activity 立即销毁 | `container.post` 排队的恢复任务不会创建泄漏实例 |
| 敏感页面退出后旋转屏幕或重建 Activity | 即使 Bundle 有旧地址，也不重放 POST、一次性 URL 或未确认交易 |
| 新页面再次 gone | 自动恢复次数上限生效并进入原生错误页 |
| provider 更新或切换 | 进程重启后记录的新版本正确 |

`chrome://crash` 只能放在调试或测试工具中，并且可能影响共享 Renderer 的多个 WebView。它验证的是崩溃处理，低内存回收要靠内存压力测试来验证：在可控设备上结合 Perfetto 或 bugreport 确认系统背景。一次手工白屏只能算线索，够不上 OOM 结论。

API 26 以下没有 `onRenderProcessGone()`。若产品仍支持更低版本，需要单独定义进程级隔离、原生错误页和 provider 升级策略；本文的恢复契约只适用于 API 26 及以上。

### 常见误判

我们把常见误判和更严谨的结论并排列在下表，左列是误判，右列是结论。

| 误判 | 更严谨的结论 |
| --- | --- |
| 白屏就是 Renderer OOM | 收到 gone 回调可以确认 Renderer 已退出；网络、HTTP、SSL、页面脚本和绘制停滞也会白屏 |
| `didCrash=false` 就是页面 OOM | 它表示 Renderer 并非因崩溃退出；还要排除应用主动终止，并补系统内存压力证据 |
| 返回 `true` 就完成恢复 | 旧实例清理、新实例重建、视觉提交和业务就绪都要验证 |
| 在旧实例上 `reload()` 能救回页面 | gone 后旧 WebView 不可复用，只能移除、销毁和新建 |
| 恢复时原样加载完整 URL | URL 可能敏感或不可重放，应使用去敏后的业务恢复检查点 |
| 一个 WebView 收到回调就能批量销毁 | 当前回调只处理参数实例，共享 Renderer 会逐个通知 |
| 宿主 PSS 就是 Renderer 内存 | 多进程模式下两者分开统计，gone 回调不提供 Renderer PSS |
| Android 17 决定 Chromium 行为 | 还要记录设备 provider 包版本与对应的 Chromium 源码版本 |
| Renderer 准备好一帧就代表恢复可用 | 还需确认宿主能够绘制、收到视觉提交回调并完成业务握手 |

### Renderer 恢复小结

Renderer gone 的恢复原则可以压缩成五句话：

1. Android 17 固定 framework 契约，设备 provider 版本用于定位具体 Chromium 实现；
2. 回调中的旧 WebView 只能移除、销毁和清引用；
3. 每个受影响实例都要处理到，共享 Renderer 的实例要逐个确认；
4. 自动恢复必须受页面可否重复加载、Activity 状态和次数上限约束；
5. 同一导航的视觉提交与业务握手都成功，才按应用侧的统计方式计为恢复。

把 gone 事件、旧实例清理、新实例状态和 provider 版本串起来，就能看出恢复停在哪一步。归因到低内存，还要补系统侧的记录。

### 源码与官方资料

- [Android 17 `WebViewClient.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebViewClient.java)
- [Android 17 `RenderProcessGoneDetail.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/RenderProcessGoneDetail.java)
- [Android 17 `WebView.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebView.java)
- [Android 17 `WebViewRenderProcessClient.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebViewRenderProcessClient.java)
- [Android 17 `WebViewRenderProcess.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/webkit/WebViewRenderProcess.java)
- [Android 17 HWUI `WebViewFunctor.h`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/private/hwui/WebViewFunctor.h)
- [Android 17 `WebViewFunctorManager.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/WebViewFunctorManager.cpp)
- [Android Developers：处理 WebView Renderer 终止](https://developer.android.com/develop/ui/views/layout/webapps/handle-termination)
- [Android Developers：管理 WebView 对象](https://developer.android.com/develop/ui/views/layout/webapps/managing-webview)
- [Android Developers：`WebViewClient` API](https://developer.android.com/reference/android/webkit/WebViewClient)
- [Android Developers：`WebView` API](https://developer.android.com/reference/android/webkit/WebView)
- [Chromium WebView architecture](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/android_webview/docs/architecture.md)
- [AndroidX WebKit `WebViewCompat`](https://developer.android.com/reference/androidx/webkit/WebViewCompat)
- [`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [`ActivityManager.getHistoricalProcessExitReasons()`](https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int))
- [Android 17 kernel `mm/vmscan.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/vmscan.c)

## 小结

排查资源问题，先分清 Java 堆、native 分配、线程、FD 和虚拟地址空间各自的失败现场。整机低内存回收与应用超限终止要分开查。资源接近预算时就让对应模块降级，别把高开销采集留到抛出 OOME 之后。独立 Renderer 退出而宿主仍在时，先逐个清理失效的 WebView，再判断页面能否重放，最后用同一次导航的视觉提交和业务握手核对恢复结果。

## 参考资料

- [Android Developers：Prioritizing memory efficiency for Android 17](https://developer.android.com/blog/posts/prioritizing-memory-efficiency-essential-steps-for-android-17)
- [Android Developers：ComponentCallbacks2](https://developer.android.com/reference/android/content/ComponentCallbacks2)
- [Android Developers：ProfilingTrigger.TRIGGER_TYPE_OOM](https://developer.android.com/reference/android/os/ProfilingTrigger#TRIGGER_TYPE_OOM)
- [Android Developers：ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [Android Developers：ActivityManager](https://developer.android.com/reference/android/app/ActivityManager)
- [Android Developers：Record native allocations](https://developer.android.com/studio/profile/record-native-allocations)
- [Android Developers：Managing Bitmap Memory](https://developer.android.com/topic/performance/graphics/manage-memory)
- [Android Developers：Memory allocation among processes](https://developer.android.com/topic/performance/memory-management)
- [Android Developers：`<application>` / `android:largeHeap`](https://developer.android.com/guide/topics/manifest/application-element)
- [AOSP Android 17：ART Heap](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap.cc)
- [AOSP Android 17：ART Heap declarations](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap.h)
- [AOSP Android 17：ART Heap inline allocation](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap-inl.h)
- [AOSP Android 17：ART Thread](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc)
- [AOSP Android 17：Unsafe native allocation](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/native/jdk_internal_misc_Unsafe.cc)
- [AOSP Android 17：HWUI Bitmap allocation](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/hwui/Bitmap.cpp)
- [AOSP Android 17：Bitmap JNI](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/jni/Bitmap.cpp)
- [AOSP Android 17：ActivityThread largeHeap handling](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP Android 17：Bionic pthread creation](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_create.cpp)
- [AOSP Android 17：Bionic malloc controls](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/include/malloc.h)
- [AOSP Kernel `android17-6.18-2026-06_r6`：FD allocation](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/file.c)
- [AOSP Kernel `android17-6.18-2026-06_r6`：Process/thread creation](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/fork.c)
- [AOSP Kernel `android17-6.18-2026-06_r6`：Memory mapping](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/mmap.c)
- [Android 17：应用内存限制](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits)
- [Android 17：`MemoryLimiter`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java)
- [Android Developers：触发式性能分析](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [Android 17：`ProfilingTrigger`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java)
- [Android 17：`ProfilingManager`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java)
- [Android 17 SDK：公开 API 引入与弃用版本](https://android.googlesource.com/platform/prebuilts/sdk/+/refs/tags/android-17.0.0_r1/37.0/public/data/api-versions.xml)
- [Android 17：`RegionSpace` 碎片诊断](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/space/region_space.cc)
- [Android 17：`RuntimeInit` 默认异常处理器](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java)
- [Android 17：Bionic `FD_SET` 检查](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/fortify.cpp)
- [Android 17：`Debug` 的 native heap 统计](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp)
- [Android 17 内核：`/proc` 内存统计](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst)
- [Android 17 Perfetto：heapprofd](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md)
- [Android 17 Perfetto：FrameTimeline](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/frametimeline.md)
- [Kotlin 协程：`Dispatchers.IO` 的弹性](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-i-o.html)
