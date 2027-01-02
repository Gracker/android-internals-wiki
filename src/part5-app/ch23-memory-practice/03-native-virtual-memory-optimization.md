---
title: Native 与虚拟内存管理优化
chapter: '23.3'
section: '23.3'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2027-01-02'
last_verified_against: Android 17 / API 37 / AOSP android-17.0.0_r1；内核 android17-6.18-2026-06_r6；meminfo、Perfetto、Scudo、ART、Bionic、libcore、WebView 源码；NDK 内存调试、16 KiB、mmd 与 JNI 规范
last_source_verified_at: '2027-01-02T22:23:57+08:00'
last_rework_at: '2027-01-02T21:40:26+08:00'
last_idle_audit_at: '2026-10-29T18:40:00+08:00'
last_review_finalize_at: '2027-01-02T22:24:14+08:00'
confidence: high
sources:
- type: official
  path: https://source.android.com/docs/core/tests/debug/native-memory
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: official
  path: https://developer.android.com/ndk/guides/memory-debug
- type: official
  path: https://developer.android.com/ndk/guides/arm-mte
- type: official
  path: https://source.android.com/docs/security/test/memory-safety/arm-mte
- type: official
  path: https://developer.android.com/ndk/guides/gwp-asan
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+show/android-17.0.0_r1/libc/memory/malloc_debug/README.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/androidprocheaps.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/procmeminfo.cpp
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_common.cpp
- type: aosp
  path: https://android.googlesource.com/platform/external/scudo/+/refs/tags/android-17.0.0_r1/standalone/combined.h
- type: aosp
  path: https://android.googlesource.com/platform/external/scudo/+/refs/tags/android-17.0.0_r1/standalone/flags.inc
- type: aosp
  path: https://android.googlesource.com/platform/system/memory/libmemunreachable/+/refs/tags/android-17.0.0_r1/README.md
- type: official
  path: https://source.android.com/docs/security/test/scudo
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: blog
  path: Clippings/Android 性能优化 - Native 内存优化（上）：so 库申请的内存优化.md
- type: aosp
  path: art/runtime/thread.cc @ android-17.0.0_r1 (FixStackSize, CreateNativeThread)
- type: aosp
  path: art/runtime/native/java_lang_Thread.cc @ android-17.0.0_r1
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_exit.cpp
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/ThreadLocal.java
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/VirtualThread.java
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/virtual_thread_common.cc
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/util/concurrent/ThreadPoolExecutor.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/HandlerThread.java
- type: aosp
  path: frameworks/base/core/java/android/webkit/WebViewLibraryLoader.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/native/webview/loader/loader.cpp @ android-17.0.0_r1
- type: aosp
  path: art/runtime/gc/heap.cc @ android-17.0.0_r1 (PerformHomogeneousSpaceCompact)
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/heapprofd_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_create.cpp
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/jni/jni_internal.cc
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/memory.c
- type: official
  path: https://developer.android.com/reference/java/lang/Thread
- type: official
  path: https://developer.android.com/ndk/guides/asan
- type: official
  path: https://developer.android.com/ndk/guides/hwasan
- type: official
  path: https://docs.oracle.com/en/java/javase/21/docs/specs/jni/functions.html#getprimitivearraycritical-releaseprimitivearraycritical
- type: official
  path: https://source.android.com/docs/core/perf/mmd
- type: official
  path: https://developer.android.com/training/articles/perf-jni
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/mm/multigen_lru.rst
- type: blog
  path: '[结构参考: Clippings/Android 性能优化 - 虚拟内存优化（上）：线程+多进程优化.md]'
- type: blog
  path: '[结构参考: Clippings/Android 性能优化 - 虚拟内存优化（下）：一些"黑科技"优化手段.md]'
- type: blog
  path: '[结构参考: Clippings/Android 性能优化 - 原理：掌握 App 运行时的内存模型.md]'
tags:
  - native-memory
  - malloc
  - asan
  - hwasan
  - so-memory
  - virtual-memory
  - vss
  - thread-stack
related_chapters:
- '23.4'
- '4.1'
- '10.1'
- '15.3'
- '20.5'
- '4.2'
- '4.3'
- '23.5'
- '5.8'
last_draft_polish_at: '2026-08-15T07:14:34+08:00'
consolidated_from:
- src/part5-app/ch23-memory-practice/08-memory-case-studies.md
- src/part5-app/ch23-memory-practice/11-scudo-native-heap-allocator.md
- src/part5-app/ch23-memory-practice/13-virtual-memory-optimization.md
- src/part5-app/ch23-memory-practice/03-native-memory-management.md
- src/part5-app/ch23-memory-practice/09-virtual-memory-optimization.md
last_consolidated_at: '2026-08-24'
---

# Native 与虚拟内存管理优化

调用 `free()` 后，分配器记录的已分配量降了，为什么进程的 RSS 还没降？对象已经交还给分配器，所在的页却可能还在内存里。排查时我们先看增长落在哪类映射上，再查谁分配、谁释放，最后看哪些页仍然驻留。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。旧版本只用于说明功能的引入时间和兼容限制。

## 分配器、所有权与资源生命周期

### 原生内存为什么需要单独排查

Java 堆没有持续增长，进程的内存占用也可能在涨。只要应用里有 JNI、音视频 SDK、地图 SDK、游戏引擎、图片库或加密库，原生堆（Native Heap）、匿名 `mmap`、共享库映射和图形缓冲都可能推高 PSS；涨上去的后果，轻则后台进程更早被系统回收，重则前台内存压力或原生崩溃。

所以我们先确认增长落在哪一种系统统计里，再按问题类型挑工具：heapprofd（Android 原生堆采样器）、`libmemunreachable`、`malloc_debug`、ASan、HWASan、GWP-ASan 或 MTE。容量问题和非法访问要看的东西不同：前者看分配栈和存活量，后者看越界、释放后访问这些错误现场。内存模型见 [4.1 Android 与 Linux 内存管理全景](../../part1-fundamentals/ch04-memory/01-android-linux-memory-overview.md)，工具使用见 [15.3 内存分析、HPROF 与 Heap Dump 工具](../../part3-tools/ch15-other-tools/03-memory-hprof-heapdump-tools.md)，应用进程统计见 [10.1 App 内存分析与案例](../../part2-performance/ch10-memory-perf/01-app-memory-analysis-cases.md)。

文中术语含义如下：

| 术语 | 本文含义 |
|---|---|
| JNI / `.so` / ELF | JNI 是 Java/Kotlin 与 C/C++ 代码之间的调用接口；ELF 是 Android 原生二进制文件采用的格式，`.so` 是其中的共享库文件。 |
| RSS / PSS / Private Dirty | 在 `smaps` 中，RSS 统计驻留页，PSS 按映射分摊共享页。`Private Dirty` 表示内核计为私有的脏页；`Shared Clean` 和 `Private Clean` 分别表示共享和私有的干净页。 |
| VMA / `mmap` | VMA（虚拟内存区域）描述一段连续地址范围及其权限和来源；`mmap` 用于建立匿名或文件映射。 |
| allocator / arena / chunk / quarantine | allocator（内存分配器）管理申请与释放；arena 是其成组管理的内存区域；chunk 是单个分配块；quarantine（隔离区）会延迟复用已释放块。 |
| memtrack / `dma-buf` | memtrack 是 Android 汇总图形等设备内存的接口；`dma-buf` 是内核中供设备和进程共享缓冲区的机制。 |
| Graphics / GL / Code / Unknown | 这些是 `dumpsys meminfo` 的分类标签：Graphics 和 GL 通常覆盖图形缓冲与 OpenGL 驱动分配，Code 统计映射的程序及安装包文件，Unknown 收纳未归入其他分类的页面；具体边界受平台和驱动实现影响。 |
| UID / SELinux / root | UID 是 Linux 用来区分进程身份的用户编号；SELinux 是 Android 的强制访问控制机制；root 表示系统管理员权限。 |
| user / userdebug / eng | user 是量产构建；userdebug 和 eng 提供更多调试权限。`debuggable`、`profileable` 是应用清单或构建配置声明的可调试、可分析属性。 |
| Bionic / Scudo / jemalloc | Bionic 是 Android 的 C 标准库；Scudo 和 jemalloc 是系统可采用的原生内存分配器。 |
| sanitizer / instrumentation | sanitizer 是检测内存错误的运行时；instrumentation（插桩）是在构建时加入检测代码。 |
| tombstone / fault address | tombstone 是 Android 原生崩溃转储；fault address 是触发异常访问的地址。Build ID 用于匹配二进制和符号，ABI 表示应用二进制接口。 |
| HPROF | Java 堆快照的数据格式和分析路径，用于查看 Java 对象，不等同于 heapprofd 记录的原生堆分配。 |
| producer / client | 在 heapprofd 中，producer 是写入 Perfetto 数据的组件，client 是目标进程内接收配置并记录分配的组件。 |

### 原生内存包含哪些部分

排查非 Java 堆的增长时，我们通常从下面四处找线索。它们有重叠：分配器也会用 `mmap` 取得内存，同一块内存不能按分配量和映射大小算两遍。

- **原生堆**：C/C++ 代码通过 `malloc`、`calloc`、`realloc`、`new` 申请的堆内存，常见来源是 JNI 层业务代码、第三方 `.so`、音视频编解码、图片库和加密库。
- **匿名 `mmap` 区域**：代码直接用 `mmap` 申请的私有匿名映射，或者分配器向内核申请的大块 arena。`/proc/<pid>/smaps` 中可能显示为 `[anon:libc_malloc]`、`[anon:scudo:*]` 或业务自定义名称。
- **`.so` / ELF 映射**：`.so` 文件被动态链接器映射到进程地址空间后，会产生代码段、只读数据、可写数据和重定位相关页面。共享只读页面通常按 PSS 分摊，可写脏页计入当前进程。
- **图形与硬件缓冲**：Bitmap 像素、OpenGL/Vulkan 纹理、Surface buffer（界面缓冲）、`dma-buf` 等资源可能出现在原生堆、Graphics、GL 或 memtrack 统计中。统计位置受分配方式、驱动和厂商实现影响；确认资源类型时要结合分配路径，VMA（virtual memory area，虚拟内存区域）名称只是线索。图片内存见 [23.4 Bitmap 与图片内存优化](04-bitmap-optimization.md)。

[`android_os_Debug_getDirtyPagesPid()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp#192) 调用 libmeminfo 的 `ExtractAndroidHeapStats()` 取得按 VMA 分类的统计，再把 memtrack 返回的图形数据计入相应字段。[`androidprocheaps.cpp`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/androidprocheaps.cpp#56) 按名称前缀把 `[heap]`、`[anon:libc_malloc]`、`[anon:scudo:` 和 `[anon:GWP-ASan` 等映射归入原生堆，按 `.so`、`.jar`、`.apk` 等后缀区分文件映射。图形驱动的上报可能有偏差，不能只凭 Graphics 数值判断某个 `dma-buf` 归谁。

另外，VMA 分类和总量统计走的是两条读取路径。`androidprocheaps.cpp` 必须扫描详细的 `/proc/<pid>/smaps`，因为分类依赖每个 VMA 的名字；[`ProcMemInfo::SmapsOrRollup()`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/procmeminfo.cpp#334) 则用于计算 PSS、RSS 等聚合值，内核提供 `smaps_rollup` 时读取汇总文件，否则改读 `smaps`。汇总文件里不带逐 VMA 名称，两条路径因此各有各的用途。

四类内存对应的诊断动作也各不相同。原生堆看分配栈，`.so` 映射看装载范围、重定位和脏页，图形缓冲看图像、渲染资源与 memtrack，匿名 `mmap` 则要追踪调用方或业务设置的 VMA 名称。把它们合成一个“原生内存”数字固然省事，定位要用的线索也就跟着丢了。


### 排查入口：先看趋势，再记录调用栈

拿到一条原生内存曲线后，我们先看它属于哪种形状：一次性峰值过高，还是存活内存随操作次数持续增长。前者多见于大图、模型、音视频缓冲和一次性解压；后者要继续检查泄漏、缓存失控或对象池未回收。

建立第一次快照用下面三组命令。`dumpsys meminfo` 适合先看系统分类；读取 `smaps` 适合检查 VMA，但在量产设备上可能受到 UID、SELinux 和 `/proc` 访问限制，需要 root、userdebug 或目标进程具备相应调试条件。

```bash
# 大写名称是符号占位符，使用前替换为目标包名、数字PID或进程名。
# 1. 看指定进程的内存分类
adb shell dumpsys meminfo PROCESS_NAME_OR_PID

# 2. 在权限允许时保存 VMA 级明细
adb shell cat /proc/PID/smaps > smaps.txt

# 3. 保留表头，区分明细中的 Native Heap 和 App Summary 中的 Native Heap:
adb shell dumpsys meminfo PID | grep -E 'Pss|Dirty|Alloc|Native Heap|App Summary|TOTAL'
```

同一份 `meminfo` 里可能有两行 `Native Heap`。在 Android 17 的[进程明细](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#3793)里，`Pss Total` 和 `Rss Total` 取自 `nativePss` 和 `nativeRss`，`Heap Alloc` 才是分配器记录的已分配量。[App Summary](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#3939) 里同名行的 `Pss(KB)` 取的却是 [`nativePrivateDirty`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java#747)，`Rss(KB)` 仍取 `nativeRss`。做趋势图时要固定表和列，别只按行名取数。

在同一台设备上，用相同构建重复同一组操作，对比进入场景前、场景稳定后、退出并等待回收后的数据。原生堆持续增长就采 heapprofd，Graphics、GL 或 memtrack 相关值增长就查图片和渲染资源，`.so` 的私有脏页异常再查动态库装载、初始化写入和重定位。

### heapprofd：原生堆分配的首选分析入口

heapprofd 从 Android 10 开始可用。我们主要用它回答两个问题：哪条调用栈的累计分配量高，哪条调用栈在快照时仍有较多存活分配。在 user 构建上，目标应用需要可调试，或通过 `<profileable android:shell="true"/>` 等方式允许分析。权限不够时结果可能为空。分析系统进程通常需要 userdebug 或 eng 环境。

排查旧设备还要看 [Perfetto 的已知问题](https://perfetto.dev/docs/data-sources/native-heap-profiler#known-issues)。Android 10 不支持 x86 与 x86_64；Android 10、11 在 64 位设备上不能采集 32 位进程，启动时可能缺少栈帧名称，小共享缓冲区与 `block_client` 组合还可能卡住目标进程。Android 12、13 的部分 ART 版本可能只把 Java 栈显示成一个 `unknown` 帧，这个问题在 Android 13 QPR1 已修复。

#### 中央服务默认禁用，由采集请求按需启动

[`heapprofd.rc`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/heapprofd.rc#43) 把 `heapprofd` 服务声明为 `disabled`：`persist.heapprofd.enable=1` 或 `traced.lazy.heapprofd=1` 时，init（Android 启动后负责管理系统服务的进程）才启动服务；两个属性都清空后，服务随之停止。

默认配置支持按需拉起。我们读这段配置时留意两点。第一，`persist.heapprofd.enable=1` 也能独立启动并保持服务，所以只凭 `disabled`，证明不了任意一台设备上的服务都没在运行。第二，服务在运行，和正在持续采集也是两回事。

服务启动后，[`heapprofd.cc` 中的 `StartCentralHeapprofd()`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/heapprofd.cc#61) 创建 `HeapprofdProducer`，再通过 init 传入的 socket（本地通信端点）监听目标进程中分析 client 的连接。应用进程里的 [`malloc_interceptor_bionic_hooks.cc`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/malloc_interceptor_bionic_hooks.cc#99) 通过 `AHeapProfile_registerHeap` 注册要分析的堆，借助 Bionic（Android 的 C 标准库与系统基础库）的 `MallocDispatch` 拦截 `malloc`、`free`、`calloc`、`realloc` 等入口。这条路径不依赖 `LD_PRELOAD`。

这套接口属于 heapprofd 与系统分配器的内部协作面，应用 SDK 在这里找不到公共的 malloc 拦截 API。源码里的 `heapprofd_get_malloc_leak_info` 和 `heapprofd_write_malloc_leak_info` 就是显式的空实现，做 LeakCanary 或其他原生泄漏 SDK 的基础接口，指望不上它们。

#### 采集配置与采样语义

下面是单进程采集配置。把 `process_cmdline` 换成目标进程名，按复现时长和设备负载调整缓冲区大小 `size_kb` 和快照间隔 `dump_interval_ms`。Perfetto 文档把 `4096` 字节列为默认采样间隔，但自己写 [TraceConfig](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/heapprofd_config.proto#47) 时，每个目标堆都要有明确的非零间隔。下面的配置不能省略 `sampling_interval_bytes`：[Android 17 的 producer](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/heapprofd_producer.cc#157) 会拒绝零间隔，Android 10、11 上填 `0` 还会导致目标进程崩溃。

```protobuf
buffers: {
  size_kb: 65536
}
data_sources: {
  config {
    name: "android.heapprofd"
    heapprofd_config {
      process_cmdline: "com.example.app"
      sampling_interval_bytes: 4096
      continuous_dump_config {
        dump_interval_ms: 10000
      }
    }
  }
}
```

间隔设为 N 字节后，[`Sampler::SampleSize()`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/sampler.h#56) 对小于 N 字节的分配按字节做概率采样，平均约每 N 字节命中一次。[`NextSampleInterval()`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/sampler.h#65) 用 [`sampler.cc` 中的随机数引擎](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/sampler.cc#22) 生成下一段间隔。一次小分配可能没命中，也可能跨过多个采样点，归到调用栈上的字节数是 N 乘以命中次数。单次分配大于或等于 N 时，直接按原始大小记录。

如果复现时明明有分配，图里却找不到，先检查录制窗口。按进程名提前采集，仍可能漏掉 Zygote 派生应用时最早的分配；对已运行的进程发起采集，从请求发出到采样生效也有延迟。可以先让采集生效，再重复触发业务操作。如果采集中途因缓冲区溢出而结束，检查进程和 heapprofd 之间的共享缓冲区 `shmem_size_bytes`，别把它和上面的 trace 缓冲区 `size_kb` 混淆。

采集完成后，我们到 Perfetto UI 的 Heap Profile（堆分配视图）中看结果，火焰图按调用栈层级汇总分配。分析泄漏时，比较多个时间点仍然存活的分配及其调用栈；分析频繁申请和释放造成的分配抖动时，看累计分配量与分配频率。采样间隔越小，小分配的细节越多，事件量与运行开销也越高，所以先在目标设备上把开销测出来，再定复现窗口和采样间隔。

<!-- gracker-diagram: a255-04-sampling-semantics -->
![按字节采样：小分配逐步推进字节间隔，可跨多个间隔](../../assets/diagrams/ch23/a255-04-sampling-semantics.png)

图：小分配按字节推进随机采样的间隔，一次分配可以跨过多个间隔；累计量的估计和“单个对象有没有被记录”是两个问题。降低间隔后需要重新测开销。

#### 原生堆与 Java HPROF 是两条独立路径

在 Perfetto 中，原生 heapprofd 使用信号 `__SIGRTMIN + 4`，Java HPROF 使用 `__SIGRTMIN + 6`。两边调用 `CanProfile()` 检查目标进程是否允许分析的时机也不同：[heapprofd 中央服务](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/heapprofd_producer.cc#948) 在处理客户端连接时检查，[Java HPROF producer](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/java_hprof_producer.cc#82) 在发送信号前检查。

这里的 Java HPROF 指 Perfetto 的 `android.java_hprof` / `JavaHprofProducer` 路径，其 ART 插件把 HeapGraph 直接输出在 trace 内，独立、完整的 `.hprof` 文件则由 `Debug.dumpHprofData()`、有权限的 `am dumpheap` 或 Studio 等入口生成，详见 [23.2 的产物区分](02-memory-leak-governance.md)。

原生 heapprofd 与 Java HeapGraph 使用不同的数据源、信号与权限路径，所以一条转储命令跑通了，另一条路径我们仍然单独验证。

### libmemunreachable 与 malloc_debug：本地复现时补充泄漏证据

`libmemunreachable` 在请求发生时扫描原生分配器，找出从可达根走不到的分配块。默认模式跳过逐次分配的回溯记录，运行期开销低，代价是报告只给出地址、大小上界和部分内容；启用 `malloc_debug` backtrace（分配回溯栈）后，报告可以附带分配栈，代价换成明显的运行时开销。

Android 17 的[应用操作示例](https://android.googlesource.com/platform/system/memory/libmemunreachable/+/refs/tags/android-17.0.0_r1/README.md#15) 位于独立仓库 `platform/system/memory/libmemunreachable`；`malloc_debug` 实现已从旧目录 `libc/malloc_debug` 移到 Bionic 的 `libc/memory/malloc_debug`。下面这组命令用于 userdebug 设备上的单个应用。先记下相关属性的原值，用目标进程名替换 `PROCESS_NAME`，设置属性后终止并重新启动进程。

```bash
# 大写名称是符号占位符，使用前替换为目标包名、数字PID或进程名。
adb root
adb shell setprop libc.debug.malloc.program app_process
adb shell setprop wrap.PROCESS_NAME "\$\@"
adb shell setprop libc.debug.malloc.options backtrace=4

# 重启目标进程并复现问题后执行
adb shell dumpsys -t 600 meminfo --unreachable PROCESS_NAME
```

`--unreachable` 报告的是扫描时从可达根走不到的分配块，离语言层意义上的确定泄漏还有一步：保守扫描可能把某些整数误认成指针，第三方分配器或自管理内存也可能不在它的观察范围内。所以我们下结论时，把它和可重复的增长趋势、分配栈和资源生命周期放在一起看。


Bionic README 还记录了 Android 12 起的一个 `wrap.<APP>` 问题。属性未生效时，可在受控测试设备上按 README 设置 `dalvik.vm.force-java-zygote-fork-loop=true`，再重启 Zygote（应用进程的模板进程）。这会影响设备进程启动方式，量产设备上保持原样。

完成诊断后恢复属性原值，重启目标进程，避免后续测试继续承受 backtrace 开销。如果下面三个属性原先都为空，可以这样清除：

```bash
# 大写名称是符号占位符，使用前替换为目标包名、数字PID或进程名。
adb shell setprop libc.debug.malloc.options "''"
adb shell setprop libc.debug.malloc.program "''"
adb shell setprop wrap.PROCESS_NAME "''"
```

这些命令不会清除应用数据，也不会恢复 Zygote 配置。如果改过 `dalvik.vm.force-java-zygote-fork-loop`，还要单独恢复原值并重启 Zygote。量产 user 设备通常不具备这套流程所需的 root、属性和 SELinux 权限。

### 怎样选择 ASan、HWASan、GWP-ASan 与 MTE

原生内存问题里，泄漏只是一类。越界写、use-after-free 和 double free（重复释放）可能先表现为偶发崩溃、数据损坏或 UI 异常，再在内存统计里留下噪声。我们按使用场景来选检测工具：

| 工具 | 适合场景 | 代价与边界 |
| --- | --- | --- |
| [ASan](https://developer.android.com/ndk/guides/asan) | 仅在旧设备无法用 HWASan 时考虑 | NDK 从 API 27 支持，已弃用，2023 年起不再受支持。需要重新编译插桩，开销高；使用 `libc++_static` 时与 C++ 异常处理不兼容 |
| [HWASan](https://developer.android.com/ndk/guides/hwasan) | 测试阶段首选，检测越界、释放后访问等错误 | 从 Android 10（API 29）、NDK r21 起支持，仅限 64 位 Arm。需要编译插桩，使用 C++ 时要动态链接标准库 |
| [GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan) | 在线上抽样捕获原生堆释放后访问和缓冲区越界 | 应用主动启用的目标版本要求为 API 30 或更高，无需重新编译原生库。只查堆，不查栈；32 位进程通常拿不到分配和释放栈 |
| [MTE](https://developer.android.com/ndk/guides/arm-mte) | 用 Arm 内存标记扩展检测标签不匹配的访问 | Android 13 起部分设备支持，仅限 64 位应用。堆检测无需重新编译；栈标记从 Android 14 QPR3 起可用，须重新插桩，产物仅供在支持 MTE 的设备上调试 |

测试包能不能直接跑 HWASan，先看系统镜像。Android 10 至 13 需要 HWASan 镜像；Android 14 起，用 NDK r26 或更高版本构建的 debuggable 应用可以通过 `wrap.sh` 启动。这条路径与 `android:useAppZygote` 不兼容，测试时要么移除该配置，要么改用专用镜像。

MTE 按进程启用。清单里的 `android:memtagMode` 可请求 `sync` 或 `async`，没有 `asymm`。SYNC 在出错的访问处报告地址，ASYNC 可能延迟到进入内核时才终止进程，不提供出错地址。Arm v8.7-A 的 ASYMM 读时同步、写时异步。平台可通过每个 CPU 的 `mte_tcf_preferred` 把 ASYNC 升为 ASYMM 或 SYNC；即使升为 SYNC，也不等于进程从启动时就记录了分配和释放栈。启用 MTE 的应用上架前要在支持它的设备上充分测试。

### `.so` 库内存优化从三个维度入手

`.so` 库相关内存，我们拆成装载成本、运行时分配和可写脏页三块来看，三者对应不同动作。

#### 装载成本：少装、晚装、按需装

.so 加载后，代码段、只读数据、重定位表和符号相关页面会进入进程地址空间。APK 体积和运行时内存是两回事，排查时我们要看的是进程 `maps` / `smaps` 中对应 `.so` 的 RSS、PSS 和 Private Dirty。

可执行动作：

- 测量表明 `dlopen` 数量或重复元数据造成显著成本时，再去评估合并小型原生模块；合并后若低频代码被一并加载，也可能增加常驻映射；
- 把低频功能的 `.so` 延后到功能入口加载；
- 清理未使用 ABI（应用二进制接口，决定指令集和数据布局）、未使用架构和重复打包的 `.so`，这主要减少安装包与安装占用，只有在相关文件原本会被映射时，才会影响运行时 RSS/PSS；
- 把发布构建的符号文件作为独立产物保存，供 tombstone、Perfetto 和地址回溯使用；从 App 内移除调试段主要减少文件体积，运行时内存收益要另行评估。

#### 运行时分配：把大块分配变成可解释事件

第三方 `.so` 分配异常时，单靠 `dumpsys meminfo` 只能看到原生堆变大，要把分配归到调用栈，还得靠 heapprofd 或 malloc 拦截；符号文件保留完整的话，还能还原到函数名和源码行。

模型缓冲、音视频帧缓冲、解码输出池和压缩临时缓冲可以共用一个分配入口，记录大小、用途、生命周期与调用位置。生产环境只上报有界的聚合数据，本地再用 heapprofd 看采样栈，或用 `malloc_debug` 按配置记录分配回溯。能还原多少帧还取决于栈展开和符号文件，库名只能当线索。

#### 可写脏页：少改共享映射，少做启动期全量初始化

`.so` 的只读文件页可以在多个进程间共享。具有写权限的 `MAP_PRIVATE` 文件映射被写入时，会通过 COW 形成当前进程的私有脏页；只读映射则要先变更权限，才写得进去。常见来源有全局可变数据、启动期大表初始化、懒加载缓存写入和重定位后的可写段。

排查时对比同一 `.so` 的 `Shared Clean`、`Private Dirty`、`Private Clean`：某个库的 `Private Dirty` 远高于同类模块时，我们就要检查它是否在启动期写入大块全局状态，或者把可延迟的数据提前初始化了。


### 原生内存监控方案

设计生产监控时，我们先记住目标差异：用户设备上要的是发现趋势、定位版本和场景，完整调用栈在那里做不了长期记录。

本节只定义 Native Heap、映射和内存安全错误的原生侧信号；跨 Java、Native、图形与系统回收的统一监控见 [23.7 内存监控与线上治理](07-memory-monitoring.md)。

一套可控方案可以分三层：

- **基础指标层**：定时采集 PSS、RSS、Native Heap Alloc（原生堆已分配量）、Graphics、GL、线程数、FD（file descriptor，文件描述符）数量，并按页面、业务场景、前后台状态和设备可用内存分组。采集频率按场景设定，避免常驻高频轮询。
- **异常判定层**：在同一会话内观察增长斜率，例如进入页面前后、按确定脚本重复操作后、播放或上传结束后。之所以看斜率，是因为单点阈值容易把合理的高占用当成异常。
- **诊断触发层**：命中抽样诊断规则后，对少量 debuggable 或 profileable 包触发 heapprofd、系统 meminfo 快照或业务侧原生分配摘要。普通发布包只上报聚合指标和场景标签。

缓存填充会短时推高原生堆占用。退出场景或完成任务后占用仍不回落，再结合分配栈和对象生命周期查原因。分配器可能保留空闲页，PSS 没有立刻下降，说明不了对象仍然存活。

不要等 `onTrimMemory()` 才释放业务资源。Android 14（API 34）起，应用不再收到 `TRIM_MEMORY_RUNNING_*`、`TRIM_MEMORY_MODERATE` 和 `TRIM_MEMORY_COMPLETE`，[这些常量在 API 35 弃用](https://developer.android.com/reference/android/content/ComponentCallbacks2)。可以把 [`TRIM_MEMORY_UI_HIDDEN` 和 `TRIM_MEMORY_BACKGROUND`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/ComponentCallbacks2.java#111) 当作清理可重建缓存的时机。

### Scudo 与原生堆的统计边界

Android 应用的系统分配器通常由平台决定，应用自己很少去选，但分配器会影响碎片、页归还、错误检测和 `smaps` 命名。Android 11 起常规设备使用 Scudo，低内存设备仍可能使用 jemalloc；设备上到底是哪一个，我们以构建、VMA 名称和 tombstone 为准。

#### 四种数值的用途分工

这几项数值各有自己的数据来源和适用范围，我们对照着看：

| 口径 | 数据来源 | 适合回答的问题 | 覆盖不到的部分 |
| --- | --- | --- | --- |
| `Debug.getNativeHeapAllocatedSize()` | `mallinfo().uordblks` | 分配器当前记为已分配的字节 | 任意 `mmap()`、线程栈、共享库、Graphics |
| `dumpsys meminfo` 明细表的 Native Heap 行 | 原生堆 VMA 的 `Pss Total`、`Rss Total` | 原生堆映射的分摊量和驻留量 | 具体分配调用栈 |
| `/proc/$pid/smaps` / `showmap` | 内核 VMA 与页统计 | 匿名映射、文件映射、栈和 `.so` 分别占多少 | 每次 `malloc()` 的调用者 |
| heapprofd / `Native Allocations` | 录制窗口内的分配、释放与栈 | 哪些路径分配、哪些样本仍存活 | 录制前分配和绕过分配器的映射 |

[`android_os_Debug.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp#118) 直接把 `mallinfo().uordblks` 返回为 `getNativeHeapAllocatedSize()`；[`libmeminfo`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/androidprocheaps.cpp#191) 则把 `[heap]`、`[anon:libc_malloc]`、`[anon:scudo:*]` 和 `[anon:GWP-ASan*]` 等 VMA 归到 Native Heap，并按页面计算 PSS/RSS。两条统计路径不同，所以分配器记录的已分配量降下来之后，原生堆 PSS 未必要同步下降。

#### `free()` 后的 RSS 回落时机

业务调用 Bionic 的 [`free()`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_common.cpp#79) 后，这块 chunk 就交还给分配器了。分配器可以先把它放进线程缓存或空闲结构，留待复用或批量归还空闲页。以 Scudo 为例，[`quarantineOrDeallocateChunk()`](https://android.googlesource.com/platform/external/scudo/+/refs/tags/android-17.0.0_r1/standalone/combined.h#1380) 还会根据配置和块的大小等条件，决定是否先把它放进 quarantine，延迟复用。小块隔离和 secondary 映射缓存各有一套配置。

本源码基线的 standalone [`flags.inc`](https://android.googlesource.com/platform/external/scudo/+/refs/tags/android-17.0.0_r1/standalone/flags.inc#13) 把小块隔离相关默认值设为 0，是否生效仍须结合构建选项与目标进程配置。release interval 用于限制或调节向系统归还空闲页的尝试，它管的是尝试的节奏；到点之后归还是否完成、RSS 是否下降，并没有保证。

两者会影响安全检查、锁竞争、复用速度与 RSS 回落，所以这类系统配置交由平台管理就好，应用侧不要通过 `SCUDO_OPTIONS` 或 `__scudo_default_options` 把它当常规省内存开关。

所以判断泄漏时，我们要同时看到可重复增长和对象归因：固定场景中已分配量持续上升，heapprofd 的未释放样本集中在稳定调用栈，业务缓存过期后仍不回落，并且 Graphics、线程栈、文件映射等其他分区解释不了增量。

<!-- gracker-diagram: a255-06-free-vs-rss -->
![free 归还对象后，RSS 回落取决于页级归还](../../assets/diagrams/ch23/a255-06-free-vs-rss.png)

图：allocator 已分配字节下降后，Native Heap 的 RSS/PSS 仍可暂时不变；这和对象仍被业务持有是两回事。

#### Scudo ERROR 与破坏现场

Scudo 发现 `corrupted chunk header`、`invalid chunk state`、`misaligned pointer`、`allocation type mismatch` 或 `invalid sized delete` 等异常时会终止进程。这些是日志里的原始错误标签，其中 chunk header 是分配器保存大小、状态等信息的元数据。

比如线程 B 在 `free()` 时发现 header 已损坏，越界写可能早已发生在线程 A。所以排查时我们要保留完整 tombstone、错误文本、fault address、Build ID、ABI、相关线程和匹配的未剥离符号，再借助 GWP-ASan、MTE 或 HWASan 补上分配、释放与访问位置的信息。

未指定 `android:gwpAsanMode` 时，普通应用在 Android 13 及以前默认关闭 GWP-ASan，Android 14（API 34）起默认采用 Recoverable 模式。它只在部分启动中启用，再抽样检查堆分配。命中后写出 tombstone，随后关闭检测，每次启动最多报告一次；应用自己的信号处理器收不到这次 `SIGSEGV`。进程虽然继续运行，内存损坏并没有恢复，后续行为未定义。显式选择 `always` 仍只抽样检查分配，但命中时会终止进程。

#### 16 KiB 页与三方 so

Android 15 起支持 16 KiB 页。页大小影响 `mmap()` 等接口的对齐要求和分配器管理页的粒度，但小对象仍可共用一页。用 `adb shell getconf PAGE_SIZE` 确认设备页大小，再检查自研代码和三方库是否把页大小写死为 4096 字节。

按 [Google Play 的要求](https://developer.android.com/guide/practices/page-sizes)，面向 Android 15（API 35）及以上的应用须在 64 位设备上支持 16 KiB 页；从 2027-02-01 起，不兼容的更新将无法发布。验收时分开查两处：

- 用 APK Analyzer 逐个检查各 ABI 下 `.so` 的 ELF `LOAD` 段对齐。NDK r28 起默认按 16 KiB 对齐，但升级本地 NDK 不会改变预编译的 SDK，仍要更新或重编不兼容的库。
- 检查实际分发的 APK 中未压缩 `.so` 的 ZIP 对齐，例如 `zipalign -c -P 16 -v 4 APK_NAME.apk`。建议用 AGP 8.5.1 或更高版本；AGP 8.3 至 8.5 生成的本地 APK 即使能装，从 App Bundle 生成的 APK 也可能无法安装。改用压缩库会增加解压后的安装占用。

最后在 16 KiB 设备上关闭页大小兼容模式，重跑加载和使用这些库的场景。兼容模式能让部分未对齐的应用启动，清单设置 `android:pageSizeCompat` 还可能让启动警告消失。只看应用能否打开，容易漏掉问题。

我们给第三方 `.so` 提报告时，至少保存 SDK 版本、`.so` Build ID、ABI、输入与并发、设备页大小、heapprofd 样本和相同场景的 `meminfo`。Build ID 缺失时，同名 `.so` 可能来自不同二进制，聚合出来的调用栈没有可比性。

### 排查清单

- `dumpsys meminfo` 中增长的是 Native Heap、Graphics/GL、Code，还是 Unknown？
- 使用确定的操作脚本重复场景后，内存曲线是趋于稳定、随次数增长，还是只出现一次峰值？
- heapprofd 的存活分配火焰图中，最大路径是否来自业务 JNI、第三方 SDK、图片库或音视频库？
- 原生崩溃是否带有 ASan、HWASan、GWP-ASan、MTE 相关标记？
- 相关 `.so` 是否有符号文件可用于地址还原？
- `smaps` 里同一 `.so` 的 `Private Dirty` 是否异常偏高？
- 生产环境是否只采集聚合指标，避免在用户设备上长期开启高开销调试能力？

### 分配器与原生堆小结

回到开头的问题：如果 `Heap Alloc` 降了，原生堆映射的 RSS 却没动，先查空闲块能否复用、所在的页还有没有其他存活对象。反复进出同一场景后，若已分配量和同一调用栈的存活样本一起涨，再沿着对象的释放路径查。遇到非法访问，则要从崩溃现场查起，不能等内存曲线给出答案。


## mmap、页驻留、缺页与回收

对象释放之后，逻辑所有权就算交接完了；虚拟内存这一侧还有另一条线——地址空间、文件映射、匿名页和 page fault（页故障，例如按需分配、文件读入、写时复制或权限异常）。调用 `free()` 后的内存也可能暂时留在进程 RSS，原因我们要到这一部分的几节里找。

虚拟内存问题经常和 Java heap OOM（ART 托管对象堆耗尽）、native heap（C/C++ 分配使用的堆）耗尽、线程资源耗尽混在一起。所以我们排查的第一步，是确认失败到底来自地址空间、物理内存、VMA 数量还是线程资源。

VMA 是内核记录的一段连续地址范围，同一 VMA 具有一致的权限和映射来源。所以看到一个很大的 VSS 数字，先区分它是正常的地址空间预留（reservation）还是真实增长，直接当成泄漏很容易误判。对象持有关系可参阅 [23.2 内存泄漏检测与治理](02-memory-leak-governance.md)，Native Heap 的分配与所有权则见本文前一部分。

Android 10—16 的历史行为只用于解释存量设备，实际诊断仍以目标设备为准。

### 1. VSS 先看语义，再看数值

#### 1.1 四个指标回答不同问题

下面先按 Linux `/proc` 的口径读数：

| 指标 | 常见来源 | 回答的问题 | 不能单独证明什么 |
|---|---|---|---|
| VSS（Virtual Set Size）/ `VmSize` | `/proc/<pid>/status` | 所有 VMA 长度之和，也就是进程映射了多少虚拟地址 | 已消耗多少 RAM、是否正在泄漏 |
| RSS（Resident Set Size）/ `VmRSS` | `status`、`smaps_rollup` | 当前驻留在 RAM 的页有多少，`status` 计数可能有偏差 | 共享页应全部归属于该进程 |
| PSS（Proportional Set Size） | `smaps`、`smaps_rollup` | 按映射分摊共享页后的驻留量 | 地址空间是否碎片化 |
| Private Dirty / Private Clean | `smaps` | 计为私有的页中，脏页和干净页各有多少 | 页面能否直接从文件恢复、为什么增长 |

同一进程也可能把同一页映射多次。常规页按映射次数分摊，`Private`、`Shared` 不能直接从 `maps` 里的 `p`、`s` 推出；大页的映射次数在某些内核配置下还可能是估算值，见 [内核 `smaps` 说明](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst#495)。

拿 `smaps_rollup` 的 `Pss` 对比 `dumpsys meminfo` 的 `TOTAL PSS` 时，别把差额当成漏算。Android 17 的 [`Debug.MemoryInfo.getTotalPss()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java#425) 还会加上 `getTotalSwappedOutPss()`，其他分类中也可能含有 memtrack 上报的内存。看换出量时可以对照 `TOTAL SWAP PSS`，但不要再把它加到 `TOTAL PSS` 上。

地址空间预留会先占用一段虚拟地址，常用 `PROT_NONE` 禁止访问，等后续加载或提交时再改变映射。它与文件映射、尚未访问的匿名页都会计入 VSS，其中一部分还没有对应的物理页。所以 64 位进程出现数 GiB VSS 很常见，这个数字要结合 ABI、地址空间空洞、线程数、VMA 数量和失败现场才参与判断。

#### 1.2 32 位与 64 位的风险差异

32 位地址能表示 4 GiB 的范围，进程实际可用于新映射的空间还受内核、ABI、ASLR（地址空间布局随机化）、链接器和已有映射影响。即使未映射的地址加起来够用，大块 `mmap()` 仍可能因找不到连续区间而返回 `ENOMEM`。

64 位进程的用户态地址范围由架构和内核配置决定。`maps` 只列已有映射，首尾两行不是可用地址空间的上下界。即使地址很充裕，VMA 数量、物理内存压力、内核的内存提交限制、进程资源上限和超大预留仍可能让映射失败。

常见故障信号如下：

| 信号 | 优先检查 |
|---|---|
| `pthread_create (... stack) failed` | 线程数、每线程栈、native 内存、进程资源限制、VMA 数量 |
| `mmap failed: ENOMEM` | ABI、请求长度、最大连续空洞、VMA 数量、`RLIMIT_AS`（进程虚拟地址空间资源上限）、系统内存压力 |
| `std::bad_alloc` / native OOM | native allocator（C/C++ 内存分配器）、RSS/PSS、碎片、申请尺寸；VSS 只作辅助 |
| Java `OutOfMemoryError` | ART 托管堆上限、对象存活关系与 GC；同时确认错误消息是否指向线程创建 |
| LMKD 杀进程 | PSS/RSS、进程状态和系统压力；VSS 不是 LMKD（low memory killer daemon，低内存终止守护进程）的直接排序指标 |

错误类型决定排查入口：线程创建失败我们先看线程和栈，映射失败先看连续地址与资源限制，进程被终止则先看物理内存压力。VSS 在这里是辅助，现场信号才是入口。

<!-- gracker-diagram: a255-09-contiguous-hole -->
![总空闲地址够用仍可能没有连续空洞](../../assets/diagrams/ch23/a255-09-contiguous-hole.png)

图：虚拟地址必须为同一次映射找到足够连续的区间；总可用地址长度再大，也要单独看最大连续空洞够不够。ENOMEM 还要结合 VMA 数量、RLIMIT_AS 和系统压力。

#### 1.3 `VmSwap` 的记账语义

`VmSwap` 统计私有匿名数据使用的换出空间，不含共享内存（shmem）的换出量。只要映射还在，换出页对应的地址范围就已经算进 `VmSize`，不要再把 `VmSwap` 加到 VSS 上。

Android 17 支持用内存管理守护进程 [`mmd`](https://source.android.com/docs/core/perf/mmd) 管理 ZRAM（在 RAM 中保存压缩换出页的块设备）。官方推荐从 `swapon_all` 迁移，但旧方式仍可用。启用 `mmd.zram.enabled` 后，`mmd_setup` 在开机完成时尝试配置 ZRAM，`swapon_all` 不再配置 ZRAM，旧的 `config_zramWriteback` 和 `ro.zram.*` 回写配置也会被忽略。是否重压缩、是否回写到后备存储还要分别看 `mmd.zram.recompression.enabled` 和 `mmd.zram.writeback.enabled`。这三个开关的文档默认值都是 `false`，实际以设备配置为准。

`VmSwap` 看不出压缩后占了多少 RAM，也看不出页在 ZRAM 还是后备存储。主缺页（major fault）增加同样不能证明读了磁盘：[这个内核](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/memory.c#6427) 把带 `VM_FAULT_MAJOR` 的成功缺页和经过重试才完成的缺页都计为主缺页。排查卡顿时，把缺页增量、`VmSwap`、实际 I/O、PSI（资源压力导致的任务停顿统计）和 `lmkd` 事件对齐到业务时间线上。


这套内核还包含 Multi-Gen LRU（按访问时间把可回收页划分为多代的 LRU 实现），它参与页回收选择，VSS、RSS、PSS 的定义保持原样。目标设备是否启用仍取决于内核与产品配置。应用侧要做的是减少实际工作集、改善访问局部性；某个 VMA 能否手动解除仍取决于它自身的来源，Multi-Gen LRU 改变不了这一点。


### 2. 建立可复现的地址空间快照

#### 2.1 设备侧基础采集

下面的 Bash 脚本在电脑上运行，传入目标进程名和一个新的输出目录。主进程通常用包名，子进程要带上 `:web` 等实际后缀。先确认 `adb shell` 能读取目标进程的 `status`、`task` 和 `maps`；权限不足时不要把缺失数据记成零。

```bash
#!/usr/bin/env bash
set -euo pipefail

if (( $# != 2 )); then
  echo "usage: $0 <process-name> <output-directory>" >&2
  exit 2
fi

process_name="$1"
output_directory="$2"
if ! pid="$(adb shell pidof "$process_name" | tr -d '\r')" || [[ ! "$pid" =~ ^[0-9]+$ ]]; then
  echo "expected one PID for $process_name, got: $pid" >&2
  exit 1
fi

mkdir "$output_directory"
printf '%s\n' "$pid" > "$output_directory/pid.txt"
adb shell getconf PAGE_SIZE | tr -d '\r' > "$output_directory/page-size.txt"
adb shell cat "/proc/$pid/status" > "$output_directory/status.txt"
adb shell ls -1 "/proc/$pid/task" | wc -l > "$output_directory/task-count.txt"
adb shell cat "/proc/$pid/maps" > "$output_directory/maps.txt"
wc -l < "$output_directory/maps.txt" > "$output_directory/vma-count.txt"
adb shell dumpsys meminfo "$pid" > "$output_directory/meminfo.txt"

grep -E '^(Name|VmPeak|VmSize|VmRSS|RssAnon|RssFile|VmSwap|Threads):' \
  "$output_directory/status.txt"
```

拿到输出后先做两个校验：`VmSize` 应与 `maps` 中各 VMA 长度之和接近，它算的是各段长度之和，两段 VMA 之间的空洞不计入；`Threads` 应与 `/proc/<pid>/task` 数量一致。

脚本要求进程名只匹配一个 PID，`meminfo` 和 `/proc` 都用它，VMA 数量直接从保存的 `maps.txt` 统计。几条命令不是同时执行的，线程增减就可能让两次计数不一致。进程重启、采集报错或 `meminfo` 中的进程身份不符时，丢弃这组数据，换个目录重采。

我们同时用 `dumpsys meminfo` 补充 PSS、RSS 和堆分类。部分量产设备会限制 `showmap` 或 `smaps`，权限失败要记录下来，作为这次观测的缺口。

采集点至少覆盖以下时刻。只采一张峰值快照时，一次性预留、可复用缓存和持续泄漏会混在一起：

- 冷启动完成（基线）；
- 进入目标业务前（场景起点）；
- 业务稳定运行（稳态）；
- 业务退出并等待缓存回收（确认是否回落）；
- 异常前后（保留失败现场）。

#### 2.2 `/proc/<pid>/maps` 怎样读

下面用一行示例说明 `maps` 的字段布局，地址仅作示意：

```text
70000000-78200000 ---p 00000000 00:00 0  [anon:libwebview reservation]
```

一行 `maps` 从左到右依次是：地址范围给出 VMA 起止位置，`rwx` 是读、写、执行权限，第四个字符 `p` 或 `s` 表示私有映射或共享映射，再往后是文件偏移、设备号、inode（文件系统中的对象编号）与可选名称。`---p` 只是说明当前没有读、写、执行权限；这块区域是否归应用释放，是另一个问题。

系统侧 [`android_os_Debug.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp) 通过 `meminfo` 解析器读取进程映射并按堆类型汇总。我们要自建分类器时，标签在所有厂商版本上是否完全一致，要先验证。

这段离线脚本按 pathname（`maps` 末列的映射名称或文件路径）汇总 VSS，并统计没有 pathname 的匿名 VMA。参数是设备侧脚本生成的 `maps.txt`：

```python
from collections import defaultdict
from pathlib import Path
import sys

if len(sys.argv) != 2:
    raise SystemExit(f"usage: {sys.argv[0]} <maps-file>")

groups = defaultdict(lambda: {"bytes": 0, "vmas": 0})
maps_path = Path(sys.argv[1])

for line in maps_path.read_text(encoding="utf-8").splitlines():
    fields = line.split(maxsplit=5)
    if len(fields) < 5:
        continue
    start, end = (int(value, 16) for value in fields[0].split("-", 1))
    name = fields[5] if len(fields) == 6 else "[anonymous]"
    key = name if name.startswith("[") else Path(name).name
    groups[key]["bytes"] += end - start
    groups[key]["vmas"] += 1

for name, stat in sorted(
        groups.items(), key=lambda item: item[1]["bytes"], reverse=True):
    mib = stat["bytes"] / 1024 / 1024
    print(f"{mib:10.1f} MiB  {stat['vmas']:6d} VMAs  {name}")
```

汇总结果适合查找大块地址空间预留、线程栈、重复 `.so` 库和 VMA 数量异常。读的时候留意两点：脚本按文件名聚合，完整路径没有参与，同名但不同路径的库会被合并；同一路径的多个 segment（映射分段）也可能分别承载代码、只读数据和可写数据。汇总值表示的是虚拟地址长度，离私有物理内存还有距离。

#### 2.3 16 KiB 页设备

`getconf PAGE_SIZE` 返回 `16384` 时，普通 VMA 边界和线程栈的保护页按 16 KiB 页对齐。这个粒度不适用于每个 ART 对象。`maps` 只展示映射，看不到分配器在页内怎样切分小对象。

自研 native 组件需要遵守运行时页大小，[Android 的 16 KiB 页适配指南](https://developer.android.com/guide/practices/page-sizes) 要求清理写死的 `4096`、`0x1000` 或 4 KiB 对齐。解析 `start/end` 的十六进制差值不受页大小影响；调用 `mmap()`、`mprotect()`、`munmap()` 时，则要分别遵守接口对地址、offset（偏移量）和 length（长度）的约束。

每个系统调用的对齐要求不同，我们按参数逐个看：文件映射的 `mmap()` offset 必须按页对齐，内核会把实际映射范围向上取整到包含 length 的完整页；`MAP_FIXED` 地址、`mprotect()` 起始地址和 `munmap()` 起始地址也有页对齐要求。“所有参数都必须页对齐”并不是统一规则，具体要看调用使用的 flags（控制映射行为的标志）和接口文档。

### 3. 线程栈：先控制线程数量

每个原生线程都需要栈空间。下面先看 ART 为 Java 平台线程创建 pthread 时怎么计算栈大小，再看哪些工作线程会一直占着这段地址。

#### 3.1 Java 线程栈的预留大小计算

[`thread.cc` 内的静态辅助函数 `FixStackSize()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc) 按以下顺序计算栈预留大小：

1. 传入 `0` 时改用 ART 的默认栈大小；
2. 增加 1 MiB，以兼容依赖 Dalvik 较大 native stack 的应用；
3. 启用内存检测工具的构建保证至少 2 MiB；
4. 保证不小于 `PTHREAD_STACK_MIN`；
5. 根据隐式栈溢出检查配置，增加不可访问保护区和运行时保留区，或只增加保留区；
6. 向运行时页大小取整；
7. 把结果交给 `pthread_attr_setstacksize()` 和 `pthread_create()`。

所以“每个 Java 线程固定占 1 MiB”的说法需要修正：最终地址空间预留还受 ART 默认值、保护区、保留区、页对齐和构建配置影响。`maps` 中的 `[anon:stack_and_tls:<tid>]` 是 Bionic 为线程栈与 TLS（thread-local storage，线程局部存储）合并映射使用的标签；线程 dump 可以把线程名与 TID（线程 ID）对应起来，映射大小我们仍应从 `maps` 读取。

线程栈通常按需分配物理页，VSS 增长因此早于 RSS 增长。32 位进程中，大量线程还会带来 VMA 数量、调度开销、TLS 和运行时线程元数据的额外负担。


#### 3.2 有界线程池

这个 Java 工厂方法展示有界队列、固定工作线程数和线程命名。调用方必须传入经过压测的工作线程数与队列容量，示例不内置设备无关的固定阈值：

```java
static ThreadPoolExecutor newBoundedExecutor(
        String threadNamePrefix,
        int workerCount,
        int queueCapacity,
        RejectedExecutionHandler rejectedExecutionHandler) {
    if (workerCount <= 0 || queueCapacity <= 0) {
        throw new IllegalArgumentException("workerCount and queueCapacity must be positive");
    }
    Objects.requireNonNull(threadNamePrefix);
    Objects.requireNonNull(rejectedExecutionHandler);

    AtomicInteger sequence = new AtomicInteger();
    ThreadFactory factory = runnable -> {
        Thread thread = new Thread(runnable);
        thread.setName(threadNamePrefix + "-" + sequence.incrementAndGet());
        return thread;
    };

    return new ThreadPoolExecutor(
            workerCount,
            workerCount,
            0L,
            TimeUnit.MILLISECONDS,
            new ArrayBlockingQueue<>(queueCapacity),
            factory,
            rejectedExecutionHandler);
}
```

`workerCount` 限制池内工作线程数，要结合 CPU/I/O 比例和任务驻留内存确定。`queueCapacity` 则取决于能接受多长的排队时间。线程都忙、队列也满时，`CallerRunsPolicy` 会让提交线程执行任务；线程池已关闭时，它直接丢弃任务。如果主线程也会提交任务，就要按业务选择合并、拒绝或异步重试。


线程数量常从这些位置失控：

- `Executors.newCachedThreadPool()` 的最大线程数设为 `Integer.MAX_VALUE`，空闲线程不够时可以继续创建线程；
- 每个 SDK 各建一套线程池；
- 定时任务每次创建新线程；
- 协程调度器或 RxJava Scheduler 配置不当；
- native SDK 内部的 `pthread_create()`；
- 业务结束后仍在 `Looper.loop()` 中等待消息的 HandlerThread，或未关闭且保留工作线程的线程池。

任务执行完后，线程池中的工作线程仍可能存活，长寿命工作线程中的 `ThreadLocal` 值也可能继续持有业务对象。业务退出时，我们要分别确认工作线程是否结束、排队任务是否取消；任务作用域内设置的 `ThreadLocal` 值应在使用结束后调用 `remove()` 清理。

ART 为 Java 平台线程创建的是 detached（分离状态、退出后自动回收底层资源）pthread；Bionic 在线程退出时拆除其自管栈映射。已经终止的 `Thread` 对象即使仍有 Java 引用，也不会因此继续占用对应的 TID 和原生栈，这类对象持有应从 Java 堆排查。直接创建的 native joinable（可等待回收）线程则要通过 `pthread_join()` 或 `pthread_detach()` 处理退出后保留的资源。

底层回收路径见 [`Thread::CreateNativeThread()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc) 和 [`pthread_exit()`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_exit.cpp)；工作线程与线程局部值的生命周期见 [`ThreadPoolExecutor`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/util/concurrent/ThreadPoolExecutor.java) 和 [`ThreadLocal`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/ThreadLocal.java)。

CPU 密集任务的并发度可以从 CPU 核数起步；I/O 任务要看服务端并发限制、文件描述符、尾延迟和内存预算再定。

#### 3.3 栈大小的建议值与函数拦截的范围

`Thread(ThreadGroup, Runnable, String, long)` 把 stack size（期望栈大小）定义为平台相关的建议值。[`Thread.java`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java) 会原样保存该构造器传入的负数，JNI 桥接再把 `jlong` 交给接收 `size_t` 的 `Thread::CreateNativeThread()`。

于是就有了那条回绕路径：特定负数可能在无符号转换和增加 1 MiB 时回绕成较小值，例如 `-512 KiB` 会在增加 1 MiB 后得到 512 KiB，再叠加 ART 保留区并按页取整；`Thread.Builder.OfPlatform.stackSize()` 则明确拒绝负数。这条路径属于实现细节，构建变化后可能得到超大栈、`pthread_attr_setstacksize()` 失败或进程异常，生产方案应避开它。

对 `pthread_create()` 做 PLT hook（通过 Procedure Linkage Table 拦截动态库函数调用）只能覆盖其中一部分线程来源，还会改变系统库与三方库的栈假设。诊断时我们可以在可调试构建中记录调用栈和 `pthread_attr_t` 属性；真要改栈大小，必须按 ABI、4/16 KiB 页、递归深度、JNI 栈帧大小和极端调用链做压力测试。生产环境里，减少线程数量仍然是第一优先级。

#### 3.4 虚拟线程的可用条件

应用能否直接用 `Thread.ofVirtual()`？[Android 的 `Thread` 公开文档](https://developer.android.com/reference/java/lang/Thread) 没有列出 `ofVirtual()` 和 `startVirtualThread()`，还注明 API 36 引入的 `isVirtual()` 在 Android 上始终返回 `false`，供跨平台库使用。不能把这两个创建入口当成 API 37 的通用能力。

在 `android-17.0.0_r1` 的 libcore 中能看到这两个入口，但 [`api/current.txt`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/api/current.txt#4604) 给它们标了 `@FlaggedApi("com.android.libcore.virtual_thread_api_v1")`。运行时能否暂停和恢复执行状态（continuation），还取决于[另一个标志 `virtualThreadImplV1()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/jdk/internal/vm/ContinuationSupport.java#33)。[`ThreadBuilders.newVirtualThread()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/ThreadBuilders.java#403) 在支持 continuation 时创建 `VirtualThread`；不支持时，默认路径创建一对一绑定平台线程的 `BoundVirtualThread`，传入自定义调度器则抛出 `UnsupportedOperationException`。

运行时支持 continuation，虚拟线程等待时就一定能让出承载线程吗？以 [`VirtualThread.park()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/VirtualThread.java#629) 为例，发生 pinning（虚拟线程暂时被固定在承载线程上）时，`yieldContinuation()` 返回 `false`，代码转到 [`parkOnCarrierThread()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/VirtualThread.java#704)。如果此时还需要等待，承载线程也会阻塞。

所以，“虚拟线程一定不创建 pthread、每个任务都省下 1 MiB”当不了通用结论。采用前，我们要确认目标镜像是否开放该 API、运行时是否支持 continuation，再检查业务里的阻塞和同步操作是否会触发 pinning，以及调试工具和关键库是否兼容。面向 Android 10—17 的通用实现，仍应以协程、有界线程池和结构化取消为主。

<!-- gracker-diagram: a255-13-virtual-thread-fallback -->
![虚拟线程创建入口按镜像与 continuation 支持情况分流](../../assets/diagrams/ch23/a255-13-virtual-thread-fallback.png)

图：源码支持、公开 API 开关和 continuation 能力分别验收。每个虚拟任务都省下一个固定大小的平台栈，这一点没有通用结论。

线程泄漏的完整治理方法参阅 [20.8 线程与协程泄漏治理](../ch20-stability/08-thread-coroutine-leak-governance.md)。

### 4. WebView 地址空间预留

即使应用还没打开过 WebView，`maps` 里也可能已经有一大段 `[anon:libwebview reservation]`。这段地址可以从 Zygote 继承下来。

#### 4.1 按 ABI 选择的预留大小

[`WebViewLibraryLoader.reserveAddressSpaceInZygote()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebViewLibraryLoader.java#187) 按进程 ABI 选择以下地址空间预留大小：

| 进程 ABI | 地址空间预留 |
|---|---:|
| 64 位 | 1 GiB |
| 32 位 ARM | 130 MiB |
| 其他 32 位 ABI | 190 MiB |

[`DoReserveAddressSpace()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/native/webview/loader/loader.cpp#52) 调用 `mmap(NULL, vsize, PROT_NONE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0)` 预留地址空间，成功后用 `gReservedAddress`、`gReservedSize` 记录地址和大小。`maps` 中的名称是 `[anon:libwebview reservation]`。

上面 `maps` 示例的结束地址减去起始地址是 130 MiB，对应表中的 32 位 ARM。预留会增加 VSS，但尚未使用的 `PROT_NONE` 区域不会按预留大小消耗 RSS。反过来，64 位进程的 VSS 恰好涨了 1 GiB，也得核对映射名称、地址和权限才能归因。表中的大小只对应这个 Android 17 标签。

#### 4.2 这块预留为什么归加载器管

WebView 加载器随后把 `gReservedAddress` 和 `gReservedSize` 交给 `android_dlopen_ext()`，在这段固定预留中加载 provider（提供 WebView 实现的系统组件）原生库和共享 RELRO（重定位完成后设为只读、可供进程共享的数据）。应用私自调用 `munmap()` 之后，加载器的全局状态没有同步清零，该地址还可能被其他映射占用，稍后任何 WebView 初始化都可能加载失败或破坏进程地址空间——这是 4.1 节那两个全局变量真正的用途。

有人会想绕开加载器：用函数拦截取得 `android_dlopen_ext()` 的地址、反射隐藏的 `nativeLoadWithRelroFile()`，或按 `maps` 标签解除映射。这些做法都依赖隐藏实现，而且即使当前进程暂时不用 WebView，广告、登录、支付、帮助页、SDK 和系统组件也可能在后续触发 provider。

<!-- gracker-diagram: a255-14-webview-reservation -->
![WebView 预留由加载器持有状态并随后复用](../../assets/diagrams/ch23/a255-14-webview-reservation.png)

图：未提交的预留不按完整大小消耗 RSS；私自 munmap 会使加载器全局状态与真实映射不一致，后续 provider 初始化可能失败或破坏地址空间。

应用侧可以从两个方向评估：

- 业务不需要 WebView 时，避免初始化 provider 和相关 SDK，接受从 Zygote（用于孵化应用进程的模板进程）继承的预留仍计入 VSS；
- 需要隔离 WebView 时，按产品架构放入受控进程，管理该进程生命周期，并测量总 PSS、启动时延和 Binder（Android 进程间通信机制）代价。

把 WebView Activity 放到子进程不会移除主进程继承的预留。尽量让依赖 WebView 的组件留在同一进程。如果多个进程确实都要用 WebView，只有一个能用默认数据目录。其他进程要在创建 WebView 或调用其他 `android.webkit` 方法之前，用 [`WebView.setDataDirectorySuffix()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebView.java#2036)（API 28 起）分别指定不含路径分隔符的唯一后缀。各目录的数据不会自动共享。

### 5. ART 托管堆：运行时内存区域归谁管

应用进程里还有一大块内存归 ART 自己管——托管堆的各个 Space。这一节我们先看 HSC 的适用条件，再看 JNI 临界区这类应用侧要守的约束。

#### 5.1 Homogeneous Space Compact 的适用条件

HSC（Homogeneous Space Compact，同构空间压缩）把主分配空间中的存活对象复制到备用空间，以整理碎片。[`Heap::SupportHomogeneousSpaceCompactAndCollectorTransitions()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap.cc) 要求同时存在 `main_space_backup_`、`main_space_`，且前台垃圾回收器为 CMS（Concurrent Mark Sweep，并发标记清扫）；`PerformHomogeneousSpaceCompact()` 还会在 moving GC（会移动存活对象的垃圾回收）已被禁用、当前回收器本身会移动对象，或主空间不允许移动对象时拒绝执行。

同一文件的 Heap 构造路径会对 CC（Concurrent Copying，并发复制）和 CMC（Concurrent Mark Compact，并发标记压缩）关闭 `use_homogeneous_space_compaction_for_oom_`。是否存在备用空间、预留多大，取决于回收器、堆增长上限、设备配置和进程类型。

这些 Space 各管一摊：RegionSpace 用分区支持移动回收，zygote space 保存进程孵化前已有的对象，large object space 管理大对象，image space 映射启动镜像，JIT 代码映射保存即时编译生成的机器码，用途和生命周期互不相同。

<!-- gracker-diagram: a255-15-hsc-eligibility -->
![HSC 是受 Space 和收集器约束的兼容路径](../../assets/diagrams/ch23/a255-15-hsc-eligibility.png)

图：只有匹配配置才可能执行 HSC，CC/CMC 构造路径会关闭相应 OOM 压缩选项。即使存在备用空间，也由 ART 管理。

#### 5.2 JNI 临界区的进入与释放

`GetPrimitiveArrayCritical()` 返回 `NULL` 时不能访问数组。成功后要尽快用 `ReleasePrimitiveArrayCritical()` 成对释放。按 [JNI 规范](https://docs.oracle.com/en/java/javase/21/docs/specs/jni/functions.html#getprimitivearraycritical-releaseprimitivearraycritical)，临界区可以嵌套获取和释放数组，但不能调用其他 JNI 函数，也不能执行可能阻塞当前线程、等待另一条 Java 线程的系统调用。比如读一个要等 Java 线程写入的流，就应放在临界区外。

[JNI 接口允许返回副本](https://developer.android.com/training/articles/perf-jni)。在 Android 17 的 [ART 常规入口](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/jni/jni_internal.cc#2501)，成功时返回数组数据的直接指针，提供了 `isCopy` 时会写入 `JNI_FALSE`。[CheckJNI](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/jni/check_jni.cc#2736) 开启强制复制时则可以返回带保护的副本。

对可移动数组，ART 会限制移动回收，或限制 CC、CMC 在回收时切换线程所用的对象引用（thread flip）。长期持有指针会拖住相应步骤。[释放路径](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/jni/jni_internal.cc#3172) 在 `mode` 为 `JNI_COMMIT` 时不会解除这些限制，不能把它当作最后一次释放。无论哪条路径，应用都没有取得 ART 堆空间的所有权，不能根据 `dalvik-*` 名称自行 `munmap()`。

应用侧我们能控制的是对象生命周期和分配形态：

- 取消不再需要的任务与回调；
- 对缓存设置容量和生命周期；
- 按各自资源协议释放 Bitmap、媒体缓冲区与 native peer（Java 对象对应的原生侧实例）。DirectByteBuffer 没有通用公开 `close()`，应缩短引用生命周期。JNI 自管的底层 buffer 由其原生所有者配对释放，并确保不存在仍访问它的 ByteBuffer 视图；
- 用 heap dump（堆转储）、Perfetto、heapprofd 和对象分配记录找到长期持有者；
- 避免在内存压力回调中同步制造大量临时对象。

### 6. 多进程：改变故障边界，也增加固定成本

从 Zygote 派生的应用进程各有自己的虚拟地址空间、ART 运行时状态、Binder 状态和原生内存分配器，部分物理页仍可共享。把模块移入子进程后，主进程可能少持有一批对象，也可能因重复初始化而省不下多少内存。整个应用的总 PSS 还可能上升。进程隔离的完整取舍可参阅 [23.5 大内存与多进程策略](05-large-heap-multiprocess.md)。

这段 `AndroidManifest.xml` 配置展示私有进程声明：

```xml
<activity
    android:name=".WebContainerActivity"
    android:process=":web" />

<service
    android:name=".CodecService"
    android:process=":codec"
    android:exported="false" />
```

冒号前缀创建应用私有进程。是否值得拆分，我们要同时测主进程 PSS、子进程 PSS、启动时延、Binder 流量、冷启动次数和低内存下的恢复体验，再下结论。

适合评估隔离的模块通常具备这些特征：

- 生命周期清晰，结束后允许整个进程退出；
- 原生代码崩溃风险较高，需要限制影响范围；
- 已提交内存大，主进程长期不需要保留；
- IPC（inter-process communication，进程间通信）接口较少，避免高频传输大对象；
- 被 LMKD 回收后可以恢复。

较大的数据载荷（payload）可考虑通过 `SharedMemory`、文件描述符或流式接口传输；传输之外仍要定义所有权、校验长度并及时关闭 FD。拿多进程规避应用整体内存预算，这条路走不通。


### 7. 建立面向原因的监控

快照采回来还要能回答“为什么涨”。我们先把采样字段定下来，再定阈值。

#### 7.1 采样字段

一条可解释的虚拟内存快照至少包含：

- 时间、业务场景、进程名、PID、ABI 和页大小；
- `VmSize`、`VmPeak`、`VmRSS`、`RssAnon`、`RssFile`、`VmSwap`；
- 线程数、VMA 数量和 FD 数量；
- `dumpsys meminfo` 明细表的 `Native Heap` 数据，以及 `App Summary` 的 `Java Heap`、`Native Heap`、`Graphics`、`Code` 与 `Stack` 等分类值，分别记录表名和列名；
- 占用较大的 VSS 分类及其 VMA 数量，按报告容量保留排名靠前的若干类别；
- 最近一次 `mmap`、`pthread_create` 或内存分配器失败信息。

切换场景时可以先读 `/proc/self/status`。出现异常再按权限解析 `maps`、读取 `smaps` 的逐 VMA 汇总或抓取堆转储，避免在主线程上频繁遍历映射、统计页面和解析文本。普通发布包拿不到的调试字段应标为缺失。

#### 7.2 阈值按设备分组

同一个 VSS 阈值用在不同 ABI 和业务场景上，很容易误报。我们按以下维度分别统计分位数：

- 32/64 位 ABI；
- Android 版本与页大小；
- 设备内存档位；
- 进程角色；
- 冷启动、稳定态、退出后；
- 线程数与 VMA 数量。

告警要把 `VmSize` 增量、RSS/PSS 增量、线程/VMA 增量和错误信号组合起来看：VSS 上升后 RSS 不变、业务退出后保持稳定，通常来自地址空间预留或可复用映射；VSS、RSS、线程数一起持续上升时，调查优先级更高。

### 8. 常见现场如何定位

#### 8.1 `pthread_create` 失败

1. 保存 [ART](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc#1049) 报错 `pthread_create (... stack) failed: ...` 里的栈大小和错误描述。这里是 `FixStackSize()` 调整后的大小。原生代码直接调用 [`pthread_create()`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_create.cpp#431) 时，记录非零返回值并用 `strerror()` 解读，不要读 `errno`；
2. 记录 `/proc/<pid>/status` 的 `Threads`、`VmSize` 和 `VmRSS`；
3. 按线程名、创建调用栈和持有者聚合；
4. 检查缓存线程池、HandlerThread、SDK 与 native 线程；
5. 先减少线程，再评估受控线程的栈大小。

#### 8.2 32 位进程 `mmap` 失败

1. 记录申请长度、`flags`（映射标志）、`errno` 和调用栈；
2. 保存完整 maps；
3. 把申请长度按页向上取整，按地址顺序用下一段的起点减上一段的终点，找出映射之间最大的空洞；首段之前、末段之后能否使用，还要核对用户态地址边界和映射标志；
4. 检查大块地址空间预留、重复库、线程栈和 VMA 数量；
5. 优先提供 64 位 ABI，并减少不必要映射的创建来源。

#### 8.3 VSS 很大但设备没有内存压力

检查大区域是否为 `PROT_NONE`、文件映射、ART 预留或 WebView 地址空间预留，再看 RSS/PSS 与 page fault。没有失败信号时，这些系统映射我们就保留着，面板数字大一些也无妨。

#### 8.4 多进程后主进程变小、整机更卡

把所有进程的 PSS 相加，并检查进程反复冷启动、Binder 数据载荷、共享页分摊和 LMKD 回收。只凭主进程单项下降，我们还判断不了方案是否节省了整机内存。

### 9. 优化顺序

表中的 P0、P1、P2 表示实施优先级：P0 是先完成的基础治理，P1 需要按设备或架构验证，P2 只用于受控诊断；“禁止”项会破坏运行时所有权。

| 顺序 | 动作 | 风险 |
|---|---|---|
| P0 | 记录 ABI、页大小、VSS/RSS/PSS、线程和 VMA 的同轮快照 | 低 |
| P0 | 明确线程持有者，使用有界线程池，清理失控的 HandlerThread/SDK 线程 | 低 |
| P0 | 修复对象、原生缓冲区、Bitmap、DirectByteBuffer 和映射生命周期 | 低 |
| P1 | 评估 64 位 ABI 覆盖，针对 32 位碎片做专项测试 | 中 |
| P1 | 按总 PSS 和生命周期评估进程隔离 | 中 |
| P2 | 在可调试构建中拦截 `mmap`/`pthread_create` 做取证 | 中 |
| 禁止 | 对 WebView 地址空间预留或 ART 托管堆 Space 调用 `munmap` | 高 |
| 禁止 | 永久持有 JNI 临界区指针来阻止 moving GC | 高 |
| 禁止 | 用负数栈大小依赖无符号回绕 | 高 |

32 位进程分配失败时，优先检查连续空洞、线程栈和 VMA 数量。64 位进程的 VSS 偏大时，先分清地址预留和物理页，再对照 PSS、RSS、线程数与失败现场。

### 10. 虚拟内存相关源码

- [`art/runtime/thread.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/thread.cc)
- [`art/runtime/native/java_lang_Thread.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/native/java_lang_Thread.cc)
- [`libcore Thread.java`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Thread.java)
- [`libcore ThreadBuilders.java`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/ThreadBuilders.java)
- [`libcore VirtualThread.java`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/VirtualThread.java)
- [`WebViewLibraryLoader.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/webkit/WebViewLibraryLoader.java)
- [`WebView loader.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/native/webview/loader/loader.cpp)
- [`art/runtime/gc/heap.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/heap.cc)
- [`android_os_Debug.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp)
- [Android JNI tips](https://developer.android.com/training/articles/perf-jni)
- [Android 17 Memory management daemon](https://source.android.com/docs/core/perf/mmd)
- [Linux 6.18 `/proc` 文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst)
- [Linux 6.18 Multi-Gen LRU](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/mm/multigen_lru.rst)
- [Android 17 common kernel tag `android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6)

## 全文小结

改完再跑同一组操作。修泄漏，看对象到期后有没有释放、同一分配栈的存活量还涨不涨；修地址空间不足，看原来失败的映射或线程创建能否成功；拆进程，把所有相关进程的 PSS 和业务时延放在一起比较。只看主进程的 VSS 降了多少，回答不了这些问题。


## 参考资料

- [Debug native memory use](https://source.android.com/docs/core/tests/debug/native-memory)
- [Perfetto Native Heap Profiler](https://perfetto.dev/docs/data-sources/native-heap-profiler)
- [Memory error debugging and mitigation](https://developer.android.com/ndk/guides/memory-debug)
- [GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan)
- [Arm MTE](https://developer.android.com/ndk/guides/arm-mte)
- [AOSP Arm MTE 与 ASYMM 模式](https://source.android.com/docs/security/test/memory-safety/arm-mte)
- [Scudo](https://source.android.com/docs/security/test/scudo)
- [Android 16 KiB 页面兼容要求](https://developer.android.com/guide/practices/page-sizes)
- [AOSP `android-17.0.0_r1`, malloc_debug README](https://android.googlesource.com/platform/bionic/+show/android-17.0.0_r1/libc/memory/malloc_debug/README.md)
- [AOSP `android-17.0.0_r1`, libmemunreachable README](https://android.googlesource.com/platform/system/memory/libmemunreachable/+/refs/tags/android-17.0.0_r1/README.md)
- [AOSP `android-17.0.0_r1`, android_os_Debug.cpp](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_os_Debug.cpp)
- [AOSP `android-17.0.0_r1`, androidprocheaps.cpp](https://android.googlesource.com/platform/system/memory/libmeminfo/+/android-17.0.0_r1/androidprocheaps.cpp)
- [AOSP `android-17.0.0_r1`, procmeminfo.cpp](https://android.googlesource.com/platform/system/memory/libmeminfo/+/android-17.0.0_r1/procmeminfo.cpp)
- [AOSP `android-17.0.0_r1`, Bionic README](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/README.md)
- [Perfetto `android-17.0.0_r1`, heapprofd.rc](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/heapprofd.rc)
- [Perfetto `android-17.0.0_r1`, heapprofd.cc](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/profiling/memory/heapprofd.cc)
- [Perfetto `android-17.0.0_r1`, malloc_interceptor_bionic_hooks.cc](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/profiling/memory/malloc_interceptor_bionic_hooks.cc)
- [Perfetto `android-17.0.0_r1`, heapprofd_producer.cc](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/profiling/memory/heapprofd_producer.cc)
- [Perfetto `android-17.0.0_r1`, java_hprof_producer.cc](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/profiling/memory/java_hprof_producer.cc)
- [Perfetto `android-17.0.0_r1`, sampler.h](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/profiling/memory/sampler.h)
- [Perfetto `android-17.0.0_r1`, sampler.cc](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/profiling/memory/sampler.cc)
