---
title: heapprofd、procfs CPU 与 Page Fault 分析
chapter: '26.13'
section: '26.13'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37); ProfilingManager 路径要求 Android 15 (API 35) 或更新版本
tags:
  - heapprofd
  - heap-profiling
  - memory
  - production
  - perfetto
  - permissions
  - native-leak
  - proc
related_chapters:
- '4.4'
- '10.1'
- '14.8'
- '14.1'
- '15.3'
- '15.7'
- '20.11'
- '20.3'
- '20.6'
- '23.2'
- '23.3'
- '23.7'
- '26.6'
- '5.1'
- '5.2'
- '9.2'
- '14.3'
- '14.9'
- '15.16'
- '26.1'
- '26.14'
- '4.1'
- '4.8'
- '4.9'
- '15.2'
- '4.5'
last_verified: '2027-01-02'
last_source_verified_at: '2027-01-02'
last_idle_audit_at: '2027-01-02T18:41:58+08:00'

last_verified_against: AOSP android-17.0.0_r1 Bionic, Perfetto producer and trace processor, Profiling, framework CPU accounting, SELinux, init, ART and adb; Android Common Kernel android17-6.18-2026-06_r39 procfs and arm64 fault accounting; AndroidX Core 1.15.0 sources, Android Developers, Perfetto and MMD documentation. Source and host checks only; no device measurements.
confidence: high
sources:
- type: legacy-reference-preserved
  path: external/perfetto/src/profiling/memory/heapprofd.cc
- type: legacy-reference-preserved
  path: external/perfetto/src/profiling/common/producer_support.cc
- type: legacy-reference-preserved
  path: external/perfetto/src/profiling/common/profiler_guardrails.cc
- type: legacy-reference-preserved
  path: external/perfetto/heapprofd.rc
- type: legacy-reference-preserved
  path: external/perfetto/src/profiling/memory/java_hprof_producer.cc
- type: legacy-reference-preserved
  path: external/perfetto/src/traced/probes/packages_list/packages_list_parser.cc
- type: legacy-reference-preserved
  path: system/memory/libmemunreachable/MemUnreachable.cpp
- type: legacy-reference-preserved
  path: developer.android.com/topic/performance/memory
- type: legacy-reference-preserved
  path: Clippings/Android 应用稳定性剖析与优化 - Native 内存泄漏监控：寻找 Native 中不可达内存.md
- type: legacy-reference-preserved
  path: Clippings/Android 性能优化 - Native 内存优化（上）：so 库申请的内存优化.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/heapprofd_producer.cc
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_heapprofd.cpp
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/common/producer_support.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/packages_list/packages_list_parser.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/heapprofd_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/heapprofd.rc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/common/profiler_guardrails.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/tools/heap_profile
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: official
  path: https://perfetto.dev/docs/getting-started/memory-profiling
- type: official
  path: https://perfetto.dev/docs/analysis/sql-tables#heap_profile_allocation
- type: official
  path: https://developer.android.com/guide/topics/manifest/profileable-element
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingResult
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture
- type: official
  path: https://developer.android.com/reference/androidx/core/os/HeapProfileRequestBuilder
- type: legacy-reference-preserved
  path: frameworks/base/core/java/com/android/internal/os/ProcessCpuTracker.java
- type: legacy-reference-preserved
  path: frameworks/base/core/java/com/android/internal/os/CpuTracker.java
- type: legacy-reference-preserved
  path: developer.android.com/reference/android/os/Debug.MemoryInfo
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题 45.md
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/cputime.c
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/stat.c
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/array.c
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/loadavg.c
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/loadavg.c
- type: aosp
  path: https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/app_neverallows.te
- type: aosp
  path: https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/untrusted_app_all.te
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/init/first_stage_init.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Process.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppProfiler.java
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/Documentation/filesystems/proc.rst
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/kernel/sched/cputime.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/fs/proc/stat.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/fs/proc/array.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/fs/proc/loadavg.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/kernel/sched/loadavg.c
- type: official
  path: https://developer.android.com/about/versions/10/privacy/changes#proc-net-filesystem
- type: official
  path: https://perfetto.dev/docs/data-sources/cpu-scheduling
- type: official
  path: https://perfetto.dev/docs/data-sources/memory-counters
- type: official
  path: https://source.android.com/docs/core/architecture/kernel/bpf
- type: official
  path: https://developer.android.com/reference/android/os/Process#getElapsedCpuTime()
- type: official
  path: https://developer.android.com/reference/android/os/SystemClock
- type: legacy-reference-preserved
  path: frameworks/base/core/jni/android_os_Debug.cpp
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/arch/arm64/mm/fault.c
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/memory.c
- type: legacy-reference-preserved
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/mm_types.h
- type: aosp
  path: https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/event_table_generator.py
- type: aosp
  path: https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/doc/android_application_profiling.md
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/collector/mark_compact.cc
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/arch/arm64/mm/fault.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/mm/memory.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/include/linux/mm_types.h
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/Documentation/admin-guide/mm/userfaultfd.rst
- type: official
  path: https://source.android.com/docs/core/perf/mmd
- type: official
  path: https://source.android.com/docs/core/architecture/16kb-page-size/getting-page-size
- type: official
  path: https://source.android.com/docs/core/tests/debug/native-crash
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/profiling/profile_packet.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/bookkeeping.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/shared_ring_buffer.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/profile_module.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/profile_packet_sequence_state.cc
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/RateLimiter.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/util/src/com/android/profiling/utils/RateLimiterBase.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_util_Process.cpp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/adb/+/refs/tags/android-17.0.0_r1/client/commandline.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/pm/parsing/pkg/PackageImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/process_stats/process_stats_config.proto
last_draft_polish_at: '2026-08-15T22:54:40+08:00'
last_review_finalize_at: '2026-08-15T22:54:40+08:00'
last_rework_at: '2026-08-15T22:54:40+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch26-observability/19-heapprofd-production-deployment-permissions.md
- src/part5-app/ch26-observability/20-proc-filesystem-cpu-monitoring.md
- src/part5-app/ch26-observability/21-page-fault-analysis-android.md
---

# heapprofd、procfs CPU 与 Page Fault 分析

排查线上内存上涨或卡顿时，我们手里有三类底层数据可用。heapprofd 用采样调用栈回答 native 分配来自哪里，procfs 累计计数回答进程或线程在窗口内用了多少 CPU，Page Fault 计数与时间线则解释页面何时需要建立映射、读入或重试。三类数据观察的对象、要过的权限关、换算的分母都不一样；但放在同一条排障链上，它们可以一起解释“内存上升、CPU 异常或关键路径等待”这类线上症状。

> 源码基线：AOSP `android-17.0.0_r1`；内核 Android Common Kernel `android17-6.18-2026-06_r39`（procfs、CPU 记账与 Page Fault 实现）。设备可能使用其他内核分支。

native heap 是 App 通过 `malloc`、C++ `new` 等接口，在 ART（Android Runtime）管理的 Java/Kotlin 对象堆之外维护的内存。Page Fault 则发生在 CPU 访问虚拟地址、而页表或权限尚未就绪时。用哪一类数据之前，先要过权限这一关：user build 面向量产设备，许多只供调试使用的权限在它上面是关闭的，普通应用能稳定读取的只有自身 CPU 与 fault 计数。系统级 native heap profile、全机 CPU 和内核事件则还受 `ProfilingManager`、profileable、SELinux、Perfetto 会话身份或平台权限约束。

这几个工具的版本线也各不相同。heapprofd 随 Android 10 引入。Android 12 增加 named heap（由分配器注册名称、可单独选择的一类堆）、`all_heaps` 和 installer 过滤等配置。Android 15 又通过 `ProfilingManager` 向普通应用开放受系统约束的 heap profile 请求，这条入口在 Android 17 仍然保留。`<profileable>` 元素从 API 29 可用，`android:enabled` 属性从 API 30 可用。

## Native 分配采样、权限与开销

线上内存上涨，先看涨的是哪类内存。怀疑是 native heap 时，我们用 heapprofd 查两件事：哪些调用栈分配了内存，到采集窗口结束时还有多少没释放。

### heapprofd 记录什么

heapprofd 是 Perfetto 的 native heap 采样器：allocator（内存分配器）向进程发放和回收内存，heapprofd 观察目标进程在采集窗口内经过它的分配与释放，把采样大小、调用栈和内存映射写进 trace。

默认 heap 是 `libc.malloc`，覆盖 Bionic 的 malloc/free/calloc/realloc，以及最终经过这些入口的 C++ new/delete。自定义 allocator 或重载的 new 如果绕过这层 dispatch，就落在默认 heap 之外。

一次 allocation 就是一次内存分配。heapprofd 对分配采样，释放时按地址找到原分配，把已释放的字节数记回**分配时的调用栈**。例如，工作线程分配的内存由主线程释放，火焰图里减少的仍是工作线程那条分配栈上的未释放量。常规 dump 查不到谁调用了 `free()`，也不包含完整的堆快照或对象内容。

| 对象 | heapprofd 可见性 | 补充数据源 |
|---|---|---|
| 会话期间的 `malloc` / `free` | 按分配栈汇总采样分配和匹配到的释放 | Perfetto heap flamegraph（按调用栈聚合大小的火焰图） |
| 会话开始前已有的分配 | 缺少历史分配事件，无法还原来源 | 更早启动采集或做基线对照 |
| 直接用 `mmap` / `munmap` 建立或解除虚拟内存映射 | 默认不经过 `libc.malloc` heap | Perfetto ftrace 系统调用事件、`/proc/<pid>/maps` |
| DMA-BUF（供驱动或进程共享的内核缓冲区）、图形 buffer | 缺少分配器调用栈语义 | 图形内存统计工具 memtrack、`dmabuf_dump`、GpuMem |
| Java 对象引用关系 | native heap profile 不提供 | Java heap dump、Android Studio profiler |
| 分配器内部缓存 | 能看到应用层 free，无法直接说明 RSS 是否已归还 | `dumpsys meminfo`、smaps、分配器指标 |

所以，heapprofd 最适合回答的问题是“采集窗口内，哪些调用栈产生了仍未释放的 native 分配”。想知道 PSS 为什么增长，或想找出保住 native 对象的某个 Java 引用，还要配其他数据：PSS（Proportional Set Size）按比例计入共享页，估算的是可归属到进程的物理内存。

### heapprofd 的一次采集流程

我们先交代 Perfetto 里的几个角色：`traced` 管理跟踪会话，producer 向会话提供数据包，data source 是可启用的一类数据；`heapprofd` producer 为 `android.heapprofd` data source 供数。对一个已经在运行的进程，一次采集依次经过这些步骤：

1. `traced` 把 `android.heapprofd` data source 配置交给 heapprofd；
2. heapprofd 规范化进程名，扫描 `/proc` 找出目标 PID；
3. producer 向目标发送实时信号 `__SIGRTMIN + 4`，整数载荷 `si_value` 为 0，用来触发 Bionic 安装 heapprofd client；
4. Bionic 的 heapprofd 入口在专用线程中加载 `heapprofd_client.so`，安装 malloc dispatch。dispatch 是把分配调用转交给具体实现的一组函数入口；
5. 目标进程把采样事件写入共享 ring buffer。ring buffer 会循环复用一块固定内存，写满时等待空间或报错停止取决于 `block_client`；
6. heapprofd 的 unwinder（栈回溯器）读取事件，根据采样现场还原调用层级，并维护仍未释放的分配账目；
7. 会话停止或到达 continuous dump 时间点时，producer 写出 `ProfilePacket` 数据包；continuous dump 会在同一会话中周期性输出当前分配账目。

收到信号时，Bionic 先用临时 hook 拦截 `malloc()`。下一次调用进入 `MallocInitHeapprofdHook()`，才会创建专用线程，加载客户端并连接 daemon（常驻后台的系统进程）。触发初始化的这次分配仍由原来的分配器处理。进程一直空闲，随后突然分配一批内存，采样器就可能错过这批分配的开头。

装到这一步，Bionic 还要处理 heapprofd 与 GWP-ASan、malloc debug 等分配器 dispatch 的兼容关系：已有 malloc hook 与之冲突时，heapprofd 可能拒绝安装。GWP-ASan 抽样保护少量分配，用来发现越界或释放后使用；malloc debug 则是 Bionic 自带的分配检查机制。

启动期目标走的是另一条入口：heapprofd 在会话开始时设置按进程名匹配的系统属性，Bionic 在新进程初始化期间接入客户端。由 Zygote 派生的应用仍可能漏掉进程特化早期的分配。Android 11 起，我们可以用 `no_startup` 关闭启动期接入，用 `no_running` 跳过已经运行的进程；两项互斥。

<!-- gracker-diagram: a298-03-running-process-attach-and-buffer -->
![运行期 attach：信号触发安装，分配事件进入共享缓冲](../../assets/diagrams/ch26/a298-03-running-process-attach-and-buffer.png)

图：启动期采集另走进程名属性这条入口；no_startup 与 no_running 各控制一类匹配，两条入口是分开的。

### user build 的权限判定

到了 user build，判定就落在 `CanProfileAndroid()` 上：输入是 UID、session initiator（会话发起方）和 `/data/system/packages.list` 中的包属性；`userdebug` 和 `eng` build 直接通过这一层。我们接着看它对各类 UID 分别给出什么结论。

下表的规则适用于直接提交给 `android.heapprofd` data source 的配置。`ProfilingManager` 请求是另一回事：`session_initiator` 由系统服务决定——它先核对 Binder 调用 UID 与包名，再生成只指向调用方包名的配置；两种入口的权限流程各自独立，结论要分开用。

#### 普通应用与两类发起者

普通 App UID 和 SDK sandbox UID 的判定如下：

| 会话发起者 | user build 所需属性 |
|---|---|
| shell / `SESSION_INITIATOR_UNSPECIFIED` | `profileable_from_shell` 或 `debuggable` |
| `SESSION_INITIATOR_TRUSTED_SYSTEM` | `profileable` 或 `debuggable` |

`profileable_from_shell` 对应 Manifest 中生效的 `android:shell="true"`，允许 shell 调试工具分析该应用。`profileable` 表示允许系统服务分析，默认开启。普通 release 应用即使没有显式声明 `<profileable>`，也可能通过 trusted-system 的检查；shell 能否采集则是另一回事。

`SESSION_INITIATOR_TRUSTED_SYSTEM` 是 `traced` 赋予受信系统会话的身份；普通 App 在自己的 textproto 里写上这个字段，也换不来这项身份。

#### 其他 UID

`CanProfileAndroid()` 先对 UID 取模（`uid % AID_USER_OFFSET`），去掉 Android 多用户偏移，再按下面的范围判断。`AID_APP_START` 是普通应用 UID 的起点：

- 平台 UID 小于 `AID_APP_START` 时，user build 只允许 trusted-system 发起者；
- SDK sandbox 是替 SDK 隔离运行代码的进程，其 UID 会映射回所属 App UID，再读取该包的 profileable 属性；
- isolated process 使用临时隔离 UID，没有直接的来源包映射，只在 trusted-system 会话且 `packages.list` 中所有包都允许 trusted initiator 采集时放行；
- 其余 UID 范围在 user build 上拒绝。

即使主进程能采，isolated service 也可能采不到。排查时要分清两个信号：集中式 heapprofd 的权限检查失败会在日志里写 `not profileable`；trace 里的 `rejected_concurrent` 表示另一个会话正在采这个进程，改 Manifest 解决不了会话冲突。

#### installer 过滤

installer 是把目标 APK 安装到设备上的包或系统来源。`target_installed_by` 是 `HeapprofdConfig` 的可选过滤项，支持普通 installer 包名以及 `@system`、`@product`、`@null`，其中 `@null` 表示没有 installer 包记录的侧载安装；配置未填写该字段时，`CanProfileAndroid()` 不检查 installer。

在 user build 上，普通应用和映射回应用 UID 的 SDK sandbox 会走 installer 检查；平台 UID 和 isolated UID 在各自的分支里直接返回，我们别指望靠这个字段限制它们的来源。下面的配置把参与检查的应用限定在 system 或 product 分区，应用仍要通过相应的 profileable 判定：

```textproto
target_installed_by: "@system"
target_installed_by: "@product"
```

这两行适合平台采集策略限制目标来源；写进 shell 配置时，没向 shell 开放 profiling 的应用仍然采不到。

### Manifest 应怎样声明

如果要让本地 shell 工具能采 release 构建，Manifest 里的最小声明如下：

```xml
<application
    ...>
    <profileable android:shell="true" />
</application>
```

对非调试版应用，`android:enabled` 默认是 `true`，通常不用重复写。从 API 30 起把它设为 `false`，系统服务和 shell 的 profileable 许可都会关闭。`android:shell="true"` 允许 shell 工具读取 profiling 所需的调用栈信息，不会把任意堆字节开放给第三方 App。

发布策略则要看产品的威胁模型——需要保护哪些数据、可能的攻击者是谁、允许哪些访问方式。调用栈、模块路径、Build ID（二进制文件的唯一构建标识）、线程名和进程名仍可能暴露实现信息。应用若不接受终端用户通过本地调试工具采集 release 版本，应保留 `android:shell="false"`，由受信系统组件执行线上采集。

Android 15–17 的普通应用要采自己的生产 profile，优先使用 `ProfilingManager`，不必把 release APK 向设备 shell 开放。非调试版应用可以通过 `<profileable android:enabled="false" />` 退出。验证退出效果时别拿调试包代替发布包，`CanProfileAndroid()` 还会单独判断 `debuggable`。

我们可以通过包管理器输出核对最终 APK 的合并结果。这组命令查看设备侧 package 信息：

```bash
adb shell dumpsys package com.example.app |
  rg -i 'profileable|debuggable'
```

输出字段会随系统版本和 OEM 改动而变化，所以是否可采，最终要用一次短会话来验证；单个 `dumpsys` 字段只是完整权限判定中的一环。

### daemon、SELinux 与能力范围

`heapprofd.rc` 把服务定义为 disabled，由 `traced.lazy.heapprofd=1` 或持久属性按需启动。服务以 `nobody` 用户运行，加入 `nobody` 和 `readproc` 组，并声明 `KILL`、`DAC_READ_SEARCH` capability——capability 是 Linux 把 root 权限拆成较小能力单元的机制。

不过 capability 只是声明，实际能否使用取决于 SELinux——它按安全策略限制进程可执行的操作。同一份 rc 文件写得很清楚：SELinux 在 user build 上拒绝 `DAC_READ_SEARCH` 对应权限，userdebug/eng 才允许这部分访问。所以 rc 里写了 capability，生产设备上能否读取 `/proc/<pid>/mem`，最终还是 SELinux 说了算。

`/dev/socket/heapprofd` 的 socket mode 只控制文件系统层面的连接条件。连接建立后，集中式 heapprofd 把 peer UID（连接对端的 UID）、会话配置和 installer 条件交给 `CanProfile()`，再按 UID 类型决定是否查 `packages.list`。所以连上 socket 只说明过了文件系统这一关，是否有权采集目标进程，要看后面 `CanProfile()` 的判定结果。

### native 目标的进程名匹配

`process_cmdline` 是 `HeapprofdConfig` 用来指定目标进程命令行名称的字段。native producer 会先规范化名称，再做精确匹配：

- 路径只保留末尾 `/` 后面的程序名；
- 第一个 `@` 后的版本后缀被去掉；
- 比较对象是 `/proc/<pid>/cmdline` 的第一个参数。

glob 是用 `*` 等符号描述一组名称的模式，`com.example.app*` 不会匹配 `com.example.app:remote`；Java HPROF producer 使用支持 glob 的 matcher，但该规则只属于 `android.java_hprof`，native heapprofd 要按精确匹配写进程名。

多进程 App 要逐个填写完整进程名。这个片段同时选择主进程和 remote 进程：

```textproto
process_cmdline: "com.example.app"
process_cmdline: "com.example.app:remote"
```

heapprofd 会分别为匹配到的 PID 建立记录。`upid` 是 trace processor 为一次进程生命周期分配的唯一进程 ID，系统 PID 被复用后也不会混淆。分析时我们按 `upid` 区分进程；两个进程的分配要分开看，直接相加再归到主进程会得出错误的总量。

### 三种采集入口

#### Android 15–17 使用 `ProfilingManager`

API 35 起，普通应用可以请求自己的 native heap profile——按调用栈抽样记录 native 分配与释放。Android 官方建议通过 AndroidX `HeapProfileRequestBuilder` 构造参数。系统会限制时长、buffer、采样间隔和请求频率；请求被接受只表示系统开始尝试采集，不保证一定生成结果文件。

AndroidX Core 1.15.0 已提供 `setTrackJavaAllocations(false)`，在 API 35 上就能用它请求 native allocation profile。示例把 `executor` 和 `listener` 一起传入。请求时要提供这对参数，或预先注册全局回调和执行器。`android-17.0.0_r1` 的 `requestProfiling()` 在没有收到完整参数对且回调列表为空时，会直接抛出 `IllegalArgumentException`，调用方等不到失败回调。

```kotlin
import android.content.Context
import android.os.CancellationSignal
import android.os.ProfilingResult
import androidx.annotation.RequiresApi
import androidx.core.os.HeapProfileRequestBuilder
import androidx.core.os.requestProfiling
import java.util.concurrent.Executor
import java.util.function.Consumer

@RequiresApi(35)
fun requestNativeHeapProfile(
    context: Context,
    executor: Executor,
    listener: Consumer<ProfilingResult>,
): CancellationSignal {
    val stopSignal = CancellationSignal()
    val request = HeapProfileRequestBuilder()
        .setTrackJavaAllocations(false)
        .setTag("native-heap")
        .setCancellationSignal(stopSignal)
        .build()

    requestProfiling(context, request, executor, listener)
    return stopSignal
}
```

在场景开始前发起请求，场景结束后调用 `stopSignal.cancel()` 请求提前结束并保留已采到的数据。函数返回时，采样器可能还没接入。系统生成的 heap profile 配置没有开启周期 dump，`heap_profile_allocation.ts` 记录的又是 dump 所代表的进程状态时间，所以就算查到了首尾两行，第一笔和最后一笔分配发生在什么时候、采集是否覆盖了整个场景，都还要另行确认。

收到回调先看 `getErrorCode()`。成功时，`ProfilingResult.getResultFilePath()` 指向应用 files 目录下的结果文件；失败时同时记录 `getErrorMessage()`，区分参数错误、并发冲突和限流。

服务端可从 Binder 请求中取得真实调用 UID；Profiling 模块校验该 UID 与包名后，把包名写入 `HeapprofdConfig.process_cmdline`。

借这条入口，我们的应用采到的只有自己的包；`:remote` 等次要进程不会自动加入。

`setTrackJavaAllocations(true)` 会把采样对象从 native 分配换成 `com.android.art` 的 Java 分配，记录 Java 分配的调用栈和大小。`android-17.0.0_r1` 的 trace processor 对 `com.android.art` 只导入 allocation、不导入 free，所以这里算出的累计分配量只是分配侧的累计，当前存活的 Java 堆要另看。对象引用关系它也不提供，存活与引用应另用合适的 heap dump 或对象工具。

trace redactor 会按策略删除或改写跟踪文件中的敏感字段。系统 trace 会经过通用 redactor；`android-17.0.0_r1` 的 `ProfilingService.needsRedaction()` 没有把 heap profile 列入该流程。heap profile 依靠目标包限制来隔离其他应用数据，但返回文件中的本应用调用栈、映射与地址仍属于敏感诊断数据。

#### 使用官方 `tools/heap_profile`

本地开发、QA 和问题复现，我们应优先使用与目标平台版本接近的 Perfetto 工具。这个命令采集 120 秒，每 30 秒形成一个 dump，采样间隔为 4 KiB：

```bash
python3 tools/heap_profile android \
  -n com.example.app \
  -i 4096 \
  -d 120000 \
  -c 30000
```

对应 `android-17.0.0_r1` 的脚本，默认采样间隔是 4096 bytes，共享内存默认是 8 MiB。

命令结束后会生成 raw trace，并可进一步导出 pprof 产物。pprof 是按调用栈聚合 profile 的通用格式；raw trace 保留 Perfetto 会话数据，可直接在 Perfetto UI 中打开。

对交互延迟敏感的量产场景，应考虑加 `--no-block-client`。官方脚本默认在共享 buffer 满时让目标进程等待可用空间，这能保留更多数据，也可能拉长分配操作。禁用阻塞后，buffer overrun（写入速度超过缓冲区消费速度）会提前结束该进程的 profile，因此分析前必须检查错误标志。

#### 手写 Perfetto textproto

textproto 是 Protocol Buffers 的可读文本格式。我们要把 heap profile 与调度、进程内存或业务 marker（标记操作起止位置的 trace 事件）放进同一会话时，直接配置 `android.heapprofd` 即可。

这个两分钟示例沿用上条命令的采样间隔、dump 周期和默认共享 buffer 大小，并附带 process stats。两处差异会影响对照：脚本传入 `-c 30000` 后把 `dump_phase_ms` 设为 0，下面的配置把首次 dump 推迟到 30 秒后；脚本默认开启 `block_client`，这里省略该字段，缓冲区满时不阻塞目标进程。

```textproto
buffers {
  size_kb: 63488
  fill_policy: RING_BUFFER
}

data_sources {
  config {
    name: "android.heapprofd"
    target_buffer: 0
    heapprofd_config {
      process_cmdline: "com.example.app"
      sampling_interval_bytes: 4096
      shmem_size_bytes: 8388608
      continuous_dump_config {
        dump_phase_ms: 30000
        dump_interval_ms: 30000
      }
    }
  }
}

data_sources {
  config {
    name: "linux.process_stats"
    target_buffer: 0
    process_stats_config {
      scan_all_processes_on_start: true
      proc_stats_poll_ms: 5000
    }
  }
}

duration_ms: 120000
write_into_file: true
flush_timeout_ms: 30000
```

这份配置用周期 dump 观察仍未释放分配的变化，并用 process stats 提供 RSS（Resident Set Size）侧背景——RSS 表示进程当前驻留在物理内存中的页面总量。

guardrail 是超过资源阈值就停止采集的保护条件。这两个 guardrail 没有跨设备通用值，所以示例留空了 `max_heapprofd_memory_kb` 和 `max_heapprofd_cpu_secs`；量产配置应先测量 daemon 基线，再设置并验证阈值。

这组命令把配置送入设备侧 Perfetto，并拉回 trace：

```bash
adb push heapprofd.pbtxt /data/local/tmp/heapprofd.pbtxt
adb shell perfetto --txt \
  -c /data/local/tmp/heapprofd.pbtxt \
  -o /data/misc/perfetto-traces/heapprofd.pftrace
adb pull /data/misc/perfetto-traces/heapprofd.pftrace
```

`perfetto` 会运行到 `duration_ms` 结束。若目标不满足 profileable 条件，trace 仍可能生成，却不包含该进程的 heap profile；这时要同时检查 heapprofd 日志与 trace 中的 profile 错误。

### 参数怎样影响开销和数据质量

`HeapprofdConfig` 已经把资源控制项写进 proto。我们配置阈值前，先要确认每一项限制的是目标进程、heapprofd daemon 还是 trace 输出：

| 参数 | Android 17 语义 | 调整方向 |
|---|---|---|
| `sampling_interval_bytes` | 平均每分配 N bytes 记录一个样本；1 表示逐次记录 | 数值增大可降低开销，也更容易漏掉小分配 |
| `shmem_size_bytes` | 目标进程与 daemon 之间的共享 buffer，默认 8 MiB | 突发分配多时可增大，大小须符合下述约束 |
| `block_client` | buffer 满时是否让目标进程等待 | 线上测量通常关闭，复现实验可按数据完整性决定 |
| `max_heapprofd_memory_kb` | heapprofd 的 `RssAnon + VmSwap` 上限 | 防止 daemon 自身占用失控 |
| `max_heapprofd_cpu_secs` | 当前 data source 启动后 daemon 累计 CPU 秒上限 | 限制 unwinding 消耗 |
| `continuous_dump_config` | 第一次 dump 延迟与后续 dump 周期 | 用于比较仍未释放分配的趋势 |
| `min_anonymous_memory_kb` | 过滤匿名 RSS 与 swap 低于阈值的进程 | 全局或多目标采集时减少噪声 |
| `no_running` / `no_startup` | 只采新进程或只采已运行进程 | 按启动问题或运行期问题选择 |

采样间隔要显式设为正值。Android 10、11 上把 `sampling_interval_bytes` 设为 0 会导致目标进程崩溃；Android 17 的 producer 会拒绝采样间隔为 0 的默认 heap 配置。Android 12 起可以用 `heap_sampling_intervals` 为 `heaps` 逐项指定正值，两组长度必须一致。`all_heaps` 选择目标进程注册的所有堆，别把它写成选择所有进程的 `all`：按 proto 的警告，后者在未修改的 userdebug 系统上会导致 Zygote 启动新进程时崩溃。

调整共享 buffer 时，`tools/heap_profile` 要求字节数至少为 8192、是 4096 的倍数且为 2 的幂。设备端还要按系统页大小对齐。producer 会把超过 500 MiB 的值截到 500 MiB，但 500 MiB 本身过不了环形缓冲区的 2 的幂检查，可用的取值还得落在 2 的幂上。Android 10、11 上，小 buffer 配合 `block_client` 还可能卡住目标进程。

`min_anonymous_memory_kb` 和两项 daemon 资源上限从 Android 11 开始可用。`RssAnon` 是匿名内存中驻留在 RAM 的部分，`VmSwap` 是被换出的内存；两者相加用于约束 heapprofd 自身内存。

memory 和 CPU guardrail 每 30 秒检查一次。阈值触发后，producer 会关闭对应 data source，不会自动增大 sampling interval；需要自适应采样时，应显式使用 `adaptive_sampling_shmem_threshold` 和 `adaptive_sampling_max_sampling_interval_bytes`。

“CPU 增加 1%”“daemon RSS 80 MB”这类固定数字，换一台设备就未必对得上。开销受分配速率、采样间隔、调用栈深度、ABI、符号信息、目标进程数和 CPU 性能影响；ABI 规定二进制代码的调用约定和数据布局，例如 `arm64-v8a`。所以可靠的做法是在相同操作序列下分别测量无采集、目标采样间隔和更大间隔三组数据。

### 采集主体与部署位置

#### Android 15–17 普通 App 请求自己的 profile

`ProfilingManager` 是应用在公开用户设备上请求自身 heap profile 的标准入口：全程无需 adb，trusted-system 身份也始终留在系统侧。系统服务施加这些约束：

- Binder 调用 UID 必须与请求包名对应；
- 配置目标固定为调用方包名；
- 请求同时受单应用与全系统限流；
- DeviceConfig（系统服务可动态读取的一组配置项）可以限制参数范围或关闭 profile 类型；
- 结果复制到应用目录，由应用负责上传和删除。

这条路径适合少量、按场景触发的线上取证，但可配置范围比手写 Perfetto config 小：其他进程名、installer 过滤、连续 dump 和自定义 heapprofd guardrail 都不在可选项里。

#### QA 在 user build 上采 release APK

第三方应用最容易复现的方式是让 QA 在 user build 上通过 shell 采集：

1. release APK 声明 `android:shell="true"`；
2. 测试设备保持 user build；
3. QA 通过 adb、Perfetto UI 或 `tools/heap_profile` 发起会话；
4. trace 离开设备前按内部数据策略处理。

这条路径同时覆盖 release 优化和 user-build 权限，适合灰度前问题复现。它仍依赖本地调试通道；让 App 在用户手机上自行启动系统采集，要走的是 `ProfilingManager` 那条路。

#### 平台拥有受信采集组件

OEM 或系统产品可以让受信系统服务按设备健康信号发起 Perfetto 会话。目标 App 只需 enabled profileable，是否向 shell 开放由产品策略决定。采集服务还应负责：

- 目标包和 installer 允许名单；
- 采样窗口、次数与资源预算；
- 充电、温度、前后台和低内存条件；
- trace 存储、上传、访问审计与过期删除；
- Build ID、版本号和符号文件映射。

受信发起者身份来自系统集成，普通 APK 模拟不出来；设备管理权限或远程配置本身也带不来这个身份。

#### Android 12–14 普通 App 的替代路径

Android 12–14 的普通 App 没有 `ProfilingManager`，也没有公开 API 可以把自己声明为 trusted-system 会话。若产品必须在这些版本的终端用户设备上由 App 自主触发，只能退到应用内手段：应用内 allocator instrumentation（在分配器入口自行记录）、SDK 自带 native hook、GWP-ASan 或轻量内存指标，并单独评估兼容性、性能和隐私。

我们若想用 `onTrimMemory()`、PSS 阈值或 `ApplicationExitInfo` 触发 heapprofd，必须先确认设备上存在有权执行采集的系统主体。Android 15–17 可以请求 `ProfilingManager`，但仍受限流和并发会话约束。更低版本上，这些事件信号只能决定何时记录应用内数据，Perfetto 系统权限仍要由系统主体提供。

### 如何判断 native heap 是否持续增长

常规 native dump 按分配栈给出累计分配量和释放量，两者相减才能估计该时刻仍未释放的量。要在同一会话里看它是否持续增长，需要开启周期 dump，重复同一组操作，并在场景结束后留出观察回落的时间。单次 `ProfilingManager` 请求没有周期 dump，这种趋势对照要靠开启了周期 dump 的会话来完成。

推荐记录这些关联信息：

- 包名、PID、`upid`、进程启动时间与版本号；
- 采样间隔、dump 周期、是否命中 guardrail；
- 业务动作的起止 marker 和重复次数；
- 完整会话前缀截至各 dump 的分配/释放累计净字节估计（不含ART仅分配模式）；
- 同期 RSS、PSS、anon RSS、swap（交换页）和 mmap 变化；
- trace 是否出现 buffer overrun、unwinding error，或目标进程因权限判定被拒。

anon RSS 是匿名映射当前驻留在 RAM 的大小，swap（交换）则是已换出到交换空间的大小。再看 `heap_profile_allocation` 表：正、负行分别是该 dump 相对上一 dump 新增的分配和释放 delta，按单个 ts 求和，得到的只是这一段的净变化。所以要估计截至某个 dump 仍未释放的本次会话分配，得从完整的会话前缀开始累计。

下面的查询把每个已出现的 dump 时间与截至该时刻的行关联起来，没有新事件的旧 callsite 也保留。结果按 `upid`、heap、callsite 分组，排除只有 allocation 的 `com.android.art`。查询只适用于已确认带 alloc/free 语义的单一连续会话。

`HeapprofdConfig` 把 `dump_at_max` 标为 Android 11 引入的选项。它输出采样堆达到峰值时的 `self_max`，不提供常规的 `self_allocated` 和 `self_freed`，下面的查询套不到它身上，`dump_at_max` 的 trace 要按它自己的语义单独分析。分析旧 trace 时还要注意，Perfetto 在 Android 10、11 的已知问题中都列出了峰值对象计数可能不准的情况。

```sql
-- Analyze one continuous, complete heap-profiling session.
-- Limit the selected trace/process/heap before running this range join.
WITH samples AS (
  SELECT * FROM heap_profile_allocation
  WHERE heap_name IS NOT 'com.android.art'
), dump_times AS (
  SELECT DISTINCT ts, upid, heap_name FROM samples
)
SELECT
  d.ts AS dump_ts,
  d.upid,
  d.heap_name,
  a.callsite_id,
  SUM(a.size) AS net_live_bytes,
  SUM(a.count) AS net_reported_count
FROM dump_times AS d
JOIN samples AS a
  ON a.upid = d.upid
 AND a.heap_name IS d.heap_name
 AND a.ts <= d.ts
GROUP BY d.ts, d.upid, d.heap_name, a.callsite_id
HAVING SUM(a.size) > 0
ORDER BY dump_ts, net_live_bytes DESC;
```

这个范围 JOIN 的开销可能随 dump 数增大，所以先把范围限制在选定的进程、heap 和单一会话上，并保留它们的完整前缀，再去看目标窗口。表只为非零 delta 写行。完全无变化的 dump 可能没有时间戳，这时要从完整的 `ProfilePacket` 或支持版本的 heap_profile 元数据里补时间；直接按“零存活”处理是错的。

前缀丢失、buffer 出错或会话起止不明时，累计结果只能作参考；count 也只是采样报告的计数，和全堆精确对象数是两回事。相同调用栈跨 dump 的累计估计持续增长、场景退出后不回落，并且多轮复现一致，才构成较强的泄漏线索。

<!-- gracker-diagram: a298-08-delta-table-to-cumulative-live-estimate -->
![分配表是 dump 间 delta，当前净存活估计需要完整前缀](../../assets/diagrams/ch26/a298-08-delta-table-to-cumulative-live-estimate.png)

图：范围 JOIN 有成本；原 trace 缺前缀或 buffer 出错时，累计数字只能覆盖已记录的部分。

查询结果出来后，我们切到 flamegraph（火焰图）视图：矩形宽度表示聚合量，沿父子调用关系可以走到完整栈。调用栈展开与符号化交给 Perfetto UI flamegraph 或命令行转换工具 `traceconv`；只连接 leaf frame（栈最末端函数）的 SQL 拿到的只是栈顶，完整调用栈要靠这两条路径还原。

#### 三类常见误判

1. **attach 之前的存量缺失**：attach 指采集器接入已经运行的进程。旧分配没有对应事件，运行期采集的第一次 dump 因此缺了 attach 前的存量；
2. **分配器缓存仍保留页面**：应用已经 free，分配器仍可能保留 arena 或 page。arena 是分配器管理的一组内存区域，page 是操作系统映射和回收内存的基本页单位。此时仍存活分配的估算字节数已回落，RSS 仍可能不变；
3. **增长来自 `mmap` 或图形内存**：PSS 上升而 heapprofd 平稳时，应转查 anonymous mapping（匿名内存映射）、文件 mapping、DMA-BUF 与 GPU 内存。

heapprofd 与 PSS，我们要并排解释。两者趋势一致时，可以把调用栈当作主要线索；趋势分离时，先确定增长落在哪个内存类别。

### 失败场景排查

#### `ProfilingManager` 请求被拒绝

从 API 35 起，收到失败回调先看 `ProfilingResult` 的错误码。以 `android-17.0.0_r1` 的应用主动请求为例：

- `ERROR_FAILED_RATE_LIMIT_PROCESS`：加上这次请求的成本后，调用 UID 会超出小时、天或周窗口中至少一项预算。同一 UID 下的进程共用这份预算；
- `ERROR_FAILED_RATE_LIMIT_SYSTEM`：本次请求会超出全机预算，或系统还没加载完限流记录、加载失败。单看错误码，还断定不了全机预算已经耗尽；
- `ERROR_FAILED_PROFILING_IN_PROGRESS` 表示已有不兼容的 profiling 会话；
- `ERROR_FAILED_INVALID_REQUEST`：检查请求类型是否有效、heap profile 是否被关闭，以及是否传入了不支持的参数。已识别的采样间隔、时长和缓冲区大小超出范围时，`Configs` 会取范围内离它最近的值，缓冲区大小还会向上对齐到 4 KiB 的倍数。

命中限流后立即重试通常仍会失败，应用应记录错误分类，等待下一次有诊断价值的场景。若进程在采集期间退出，服务会尝试停止采集。已有结果未能送达时，应用下次通过 `registerForAllProfilingResults()` 注册全局回调，才有机会收到补发的结果。

#### 手写 Perfetto 会话没有生成 profile

我们按以下顺序检查：

1. 设备是否为 Android 10 或更新版本；
2. 最终 APK 是否 debuggable，或 `<profileable android:shell="true">` 是否生效；
3. 用 `adb shell ps -A` 找到 PID，再核对 `/proc/<pid>/cmdline` 的第一个参数与 `process_cmdline` 规范化后是否一致；
4. 目标是普通 App、SDK sandbox、isolated process 还是平台 UID；
5. 配置是否误用了 `no_running` 或 `no_startup`；
6. `sampling_interval_bytes` 是否为非零值；
7. heapprofd 和 traced 日志是否报告 `not profileable`（目标不可采）、signal 失败或 client 连接失败。

#### profile 提前结束

共享 buffer 跟不上分配速率时，目标进程内的 heapprofd client 会出现 buffer overrun。可以增大 sampling interval 或 `shmem_size_bytes`，也可以在可控实验中启用 `block_client`。线上场景则应避免为了保住 trace 而无条件阻塞高频分配线程。

memory 或 CPU guardrail 命中也会关闭 data source。检查阈值时要区分 daemon 总开销和目标进程开销；`max_heapprofd_memory_kb` 不限制目标 App 的 native heap。

#### 栈缺帧或符号缺失

先查 [Perfetto 已知问题](https://perfetto.dev/docs/data-sources/native-heap-profiler#known-issues)。Android 10、11 的 64 位设备上，heapprofd 采不到 32 位进程，启动期采样也可能缺少部分帧名。Android 10 上的 heapprofd 还不支持 x86 和 x86_64。Android 12、13 上如果 Java 栈顶只剩一个 `unknown`，要核对 ART 模块版本；Android 13 QPR1 已修复这个问题。

其他常见原因包括缺少 Build ID 对应符号、栈展开信息被裁剪、JIT/AOT frame 缺少可用元数据、相同代码折叠，以及 trace 与符号包版本不一致。其中相同代码折叠指编译器或链接器把内容相同的函数实现合并到同一地址，会让一个地址对应多个候选符号。

查符号要用对索引。符号化是把程序地址还原成函数名和源码位置；build fingerprint 是标识一套系统构建的字符串。符号服务应以 APK version、ABI、Build ID 和系统 build fingerprint 定位文件，只按 so 文件名匹配容易拿错版本。

### 与其他工具的职责分工

先解释表里的几个名词。UAF（use-after-free（释放后使用））是释放内存后继续访问，double free 是同一块内存被重复释放。reachability 检查会从已知根指针出发寻找仍能访问的内存，找不到路径的分配会被标为不可达。

| 工具 | 主要证据 | 适用问题 | 主要限制 |
|---|---|---|---|
| heapprofd | 分配调用栈及各栈对应的分配量和释放量 | native heap 增长来源 | 不提供 `free()` 调用栈，不覆盖全部 mmap、图形内存和会话前存量 |
| Perfetto process stats / meminfo | RSS、PSS、内存类别 | 进程总量和类别变化 | 没有 malloc callsite |
| GWP-ASan | 被采样分配的 UAF、double free、越界 | native 内存安全错误 | 不负责统计泄漏增长 |
| `libmemunreachable` | 某时刻的不可达 native 分配 | 平台调试中的 reachability 快照 | 平台内部接口、暂停与权限成本 |
| malloc debug | allocator 检查、回溯与泄漏信息 | 可控 debug 环境 | 开销高，发布环境受限 |
| 应用内 native hook | App 自己定义的事件和调用栈 | 无系统采集权限的长期监控 | 兼容 allocator、递归、信号安全和版本维护成本高 |

`libmemunreachable` 不属于稳定 NDK API。应用若想用 dlopen 加载这个私有系统库并硬编码 C++ 符号，还要受 linker namespace 约束——namespace 规定了一个进程能加载哪些 native 库；再加上符号变化和 SELinux 限制，这类调用很难成为通用的量产方案。

Scudo 是强调内存安全检查的 native 分配器，error callback 只报告分配器自己发现的错误，通用 allocation 事件回调要另找机制。

需要记录自定义 named heap 时，Perfetto 提供 `AHeapProfile_registerHeap` 一类注册接口；接入前我们仍要确认目标平台提供的头文件、ABI 和集成方式。

### 数据安全与归档

heapprofd 不会把 heap payload（堆中对象或缓冲区的原始内容）复制进 trace，但一份 trace 仍可能包含：

- 进程名、线程名与 UID 关联；
- 映射路径、模块名、Build ID 和地址；
- native 与可展开的 Java 调用栈；
- trace 中同时开启的其他 data source 数据。

线上采集策略应把完整 trace 当作诊断数据管理：

- 只启用必要的 data source，限制目标包和时长；
- 在设备侧加密存储，为上传通道做身份校验；
- 服务端按角色授权，并设置明确的删除期限。

我们宜在受控环境中按 Build ID 完成符号化。只上传 `heap_profile_allocation` 表会丢失完整调用栈、错误标志和会话关联信息，把它当默认的“脱敏等价物”并不合适；若要裁剪，应定义可复现的 trace-to-report（从 trace 转换为摘要报告）格式，并保留采样参数、版本和错误元数据。

### 发布前检查表

- [ ] 源码与配置以 `android-17.0.0_r1` 为基准；
- [ ] release APK 的 profileable 合并结果已在 user build 验证；
- [ ] shell 会话和 trusted-system 会话的权限主体没有混写；
- [ ] Android 15–17 的普通 App 优先使用 `ProfilingManager`，并处理限流与结果文件；
- [ ] 所有 native 进程名均为精确值，没有使用 `*`；
- [ ] sampling interval、shmem、dump 周期和 guardrail 有设备基线；
- [ ] 线上配置不会因 `block_client` 放大业务延迟；
- [ ] trace 中检查了 rejected、buffer overrun、unwinding 和 guardrail 状态；
- [ ] 泄漏判断使用连续 dump、稳定窗口和重复操作序列；
- [ ] heapprofd 与 PSS、mmap、DMA-BUF 等指标分开解释；
- [ ] 原始 trace、符号文件和分析结果有访问与删除策略。

## procfs CPU 计数器与采样窗口

内存分配采样回答谁在申请内存；接下来这一节我们看 CPU：procfs 统计回答进程和线程在窗口内消耗多少 CPU。它给的是累计值，必须通过相邻样本求差才能得到窗口数据，这一点贯穿整节。

### CPU 使用率的三种算法

同一个“CPU 使用率”，在 Android 上至少有三种算法，分别对应三类问题：

- 系统在采样窗口内有多少 CPU 容量处于忙碌状态；
- 某个进程在采样窗口内消耗了多少个“核等价”的 CPU 时间；
- 某个线程何时被调度、在哪个 CPU 上运行，以及等待运行队列多久。

这里的关键词是核等价：一个逻辑 CPU 在整个采样窗口内满负荷运行算 100%，多线程进程因此可以超过 100%。运行队列保存已经可以运行、正在等待 CPU 的线程；调度事件则记录线程何时进入或离开 CPU。

这三类问题各有对口的数据源：`/proc/stat`、进程 CPU 时间和调度事件。load average 衡量一段时间内活跃任务的平均数量，与 CPU 利用率是两回事。把这些算法混成一个百分比，单核占满可能被误报成整机占满，load average 也可能被错当成利用率——后面我们会反复回到这一点。

读代码之前先分清应用侧与平台侧。`ProcessCpuTracker` 是系统框架内部的全进程 CPU 采样类，运行在 `system_server` 里，它的方案建立在平台权限上，普通应用照搬不了。普通应用这边能用的是 `Process.getElapsedCpuTime()`：在 `android-17.0.0_r1` 中，它的 JNI 实现使用 CLOCK_PROCESS_CPUTIME_ID，失败时返回 0。这个 0 和极早读到的真实零耗时，从接口上区分不开，所以下面采样器保守地把它当作无效读数并重建基线，不把它当成明确的错误码。

本节内核链接指向 `android17-6.18-2026-06_r6` 标签，其中 6 条对应文件与 `android17-6.18-2026-06_r39` 字节一致，结论都按 r39 复核过。

### procfs 提供动态内核接口

`procfs` 是内核提供的虚拟文件系统。procfs 的内容不来自磁盘快照；读取 `/proc/stat`、`/proc/<pid>/stat` 等节点时，内核会按节点实现即时生成文本。有些节点也允许写入，用来调整内核参数。

使用它时，我们先把四件事说清楚：

- `st_size` 是文件元数据中声明的长度；procfs 节点的该值可能为零，也可能是别的值，拿“所有文件大小都为零”当判断依据行不通。
- 一次读取看到的是生成过程中的内核状态。多个节点之间没有事务；原子采样要求相关值在同一不可分割操作中取得，procfs 不提供这种保证。
- 进程可能在 `open()`、`read()` 之间退出，PID 还可能被复用。跨时刻跟踪进程时，应同时校验 `/proc/<pid>/stat` 的 `starttime`。
- `seq_file` 是内核逐段生成较长文本节点的辅助接口；节点是否支持 `lseek()` 定位由具体实现决定，业务代码逐个确认就好。

采样时给每个样本附上单调时钟时间戳。单个节点读取失败、计数回退、进程实例变化或字段不足时，丢弃该节点在这个区间的差值。

内核接口与挂载选项可在 [`Documentation/filesystems/proc.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst) 中核对。

### 普通应用的访问范围

#### 全局 CPU 节点的访问限制

普通应用读不到全局节点，是策略写死的结果。`app_neverallows.te` 使用 neverallow 规则，明确禁止所有普通应用域读取 `proc_stat` 和 `proc_loadavg`。neverallow 是 SELinux 在策略编译阶段强制检查的禁止项。该规则覆盖不同 `targetSdk` 对应的 `untrusted_app_*` 域，降低 `targetSdk` 也换不回 `/proc/stat`。

`untrusted_app_all.te` 还保留了从 Android O 开始对 `proc_stat` 读取拒绝的 `dontaudit` 处理。`dontaudit` 只抑制审计日志，不会授予权限；应用读取失败时，设备日志中未必出现醒目的 SELinux denial（拒绝审计记录）。

进程目录层面还有一道隔离。Android 的 `/proc` 使用 `hidepid=2` 隐藏其他 UID 的进程目录；系统启动最早的 first-stage init 阶段就以 `gid=AID_READPROC` 挂载 procfs。获得 `AID_READPROC` 组的受信进程可按策略读取更多目录。

普通应用能否看到其他 UID 的进程目录，要看 procfs 挂载选项和平台策略。Android 10 对 `/proc/net` 的限制适用于设备上的所有应用，与 `targetSdk` 无关；`/proc/<pid>` 为什么不可见，要用上一段的挂载选项和平台策略来解释，和这条限制是两回事。需要网络状态或统计数据时，按用途选用 `ConnectivityManager` 或 `NetworkStatsManager`。

按调用方分开看，各自适合依赖和不该依赖的数据如下：

| 调用方 | Android 17 上适合依赖的数据 | 不应依赖的数据 |
|---|---|---|
| 普通应用或 APM（Application Performance Monitoring，应用性能监控）SDK | `Process.getElapsedCpuTime()`、`/proc/self/stat`、自身可见的 `task` 节点 | `/proc/stat`、`/proc/loadavg`、全系统 PID 遍历 |
| 具有专用 SELinux 规则的平台服务 | 策略允许的全局节点与进程节点 | 仅凭“预装”或“平台签名”推定访问权 |
| `shell`、root、系统 tracing 服务 | Perfetto、受控的 procfs/ftrace/BPF 采集 | 把调试权限当作线上应用权限 |

厂商策略还可以比 AOSP 更严格。写采集器时，我们应把节点访问视为可能失败的能力——品牌和系统版本都替代不了运行时验证。

对应的源码与文档如下：

- [`app_neverallows.te` 的 procfs 禁止规则](https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/app_neverallows.te)
- [`untrusted_app_all.te` 的历史兼容说明](https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/untrusted_app_all.te)
- [`first_stage_init.cpp` 的 procfs 挂载参数](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/init/first_stage_init.cpp)
- [Android 10 对 `/proc/net` 的公开说明](https://developer.android.com/about/versions/10/privacy/changes#proc-net-filesystem)

### `/proc/stat`：全机 CPU 容量的统计方式

possible CPU 是内核可能管理的逻辑 CPU 集合，其中可以包含当前离线成员；online CPU 则是此刻参与调度的子集。平台进程读取 `/proc/stat` 时，首行汇总所有 possible CPU 的累计值，后续 `cpu0`、`cpu1` 等行只列出 online CPU。首行字段顺序为：

```text
cpu  user nice system idle iowait irq softirq steal guest guest_nice
```

这些数值自启动以来累计，单位是 `USER_HZ`——用户空间读取内核 CPU 计数时使用的每秒 tick 数；这个系数要按设备查询，写死成 100 会出错。`ProcessCpuTracker` 通过 `Os.sysconf(OsConstants._SC_CLK_TCK)` 获取换算系数。

各字段的含义如下：

| 字段 | 含义 |
|---|---|
| `user` | 普通优先级任务在用户态运行的时间 |
| `nice` | `nice > 0` 的低优先级任务在用户态运行的时间 |
| `system` | 任务在内核态运行的时间 |
| `idle` | CPU 空闲时间 |
| `iowait` | 内核归入等待 I/O 的空闲时间 |
| `irq` | 处理硬中断的时间 |
| `softirq` | 处理软中断的时间 |
| `steal` | 虚拟化环境中被宿主占用的时间 |
| `guest` | 运行普通优先级虚拟 CPU 的时间，已经计入 `user` |
| `guest_nice` | 运行低优先级虚拟 CPU 的时间，已经计入 `nice` |

`guest` 和 `guest_nice` 是细分项，已经在 `user`/`nice` 里算过一遍，再加进总时间就重复了。内核的 `account_guest_time()` 同时更新 `user`/`nice` 与对应的 guest 计数，这一包含关系可在 [`kernel/sched/cputime.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/cputime.c) 中看到。

若产品要计算本机任务消耗的 CPU 时间，我们可以采用下列定义：

- `total = user + nice + system + idle + iowait + irq + softirq + steal`
- `localBusy = user + nice + system + irq + softirq`
- `localBusyPercent = ΔlocalBusy / Δtotal × 100%`

`steal` 表示虚拟机等待宿主提供 CPU 的时间，不计入本机任务执行时间；若指标要表达“对虚拟机不可用的 CPU 容量”，可以把 `steal` 加入分子，但应使用不同名称。`guest` 和 `guest_nice` 同样只算一次。

`cpu` 首行汇总多个 CPU，这里最容易踩重复归一化的坑。假设八个 CPU 在一个窗口内都保持在线，一个进程只占满其中一个 CPU，`Δprocess / Δtotal` 会接近整机容量的八分之一；若先把该结果称为“单核百分比”，随后再除一次 CPU 数，就等于归一化了两次。

还要注意：

- 内核文档明确指出 `iowait` 在多核和 NO_HZ 场景下并不可靠，某些条件下甚至会回退；NO_HZ 是空闲时减少或停止周期时钟 tick 的内核模式。计数回退时丢弃样本，用零替代负差值会把误差抹进指标。
- CPU hotplug（热插拔）会改变在线 CPU 集合，按固定核数补偿 `/proc/stat` 的聚合差值并不可靠。
- CPU 时间没有表达核心微架构、频率和调度容量；调度容量是内核对不同 CPU 相对处理能力的归一化表示，同样一毫秒换算到的工作量和能耗，在小核与大核上未必相同。

对应实现位于 [`fs/proc/stat.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/stat.c)。该文件还输出：

- `ctxt`：全机累计 `context switch`（任务切换）次数，即 CPU 从一个线程切换到另一个线程的累计次数；
- `btime`：启动时间的 Unix 时间戳；
- `processes`：创建过的进程和线程数量；
- `procs_running`：正在运行或可运行的线程数量；
- `procs_blocked`：等待 I/O 的阻塞任务数量。

这些值适合补充描述系统压力；要把压力放到时间线上，还得回到调度 trace。

### 两种进程 CPU 百分比

`/proc/<pid>/stat` 的第 14、15 个字段分别是 `utime` 和 `stime`，两者相加得到进程累计 CPU 时间。对两次样本做差后，我们可以定义两种常见算法。

#### 核等价利用率

`ΔprocessCpu / Δwall × 100%` 表示进程用了多少个核：100% 是窗口内约占用一个 CPU，150% 是平均约占用 1.5 个，多线程进程可以超过 100%。这是应用性能监控中更直观的算法，而且它不需要 `/proc/stat`——普通应用可以用公开 API [`Process.getElapsedCpuTime()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Process.java) 获取当前进程累计 CPU 毫秒数。

这段 Kotlin 示例同时保留“设备唤醒期间”和“完整观察窗口”两个分母，避免睡眠时间是否计入指标变成隐含条件：

```kotlin
import android.os.Process
import android.os.SystemClock

data class CpuPoint(
    val processCpuMs: Long,
    val uptimeMs: Long,
    val realtimeMs: Long,
)

data class CpuUsage(
    val awakeCorePercent: Double,
    val windowCorePercent: Double,
)

// Confine this mutable sampler to one sampling thread.
class SelfCpuSampler {
    private var previous: CpuPoint? = null

    fun sample(): CpuUsage? {
        val current = CpuPoint(
            processCpuMs = Process.getElapsedCpuTime(),
            uptimeMs = SystemClock.uptimeMillis(),
            realtimeMs = SystemClock.elapsedRealtime(),
        )
        // The pinned native implementation returns zero on clock failure;
        // zero may also be a valid early reading, so do not rebaseline to it.
        if (current.processCpuMs <= 0) {
            previous = null
            return null
        }
        val old = previous
        previous = current
        if (old == null) return null

        val cpuDelta = current.processCpuMs - old.processCpuMs
        val uptimeDelta = current.uptimeMs - old.uptimeMs
        val realtimeDelta = current.realtimeMs - old.realtimeMs
        if (cpuDelta < 0 || uptimeDelta <= 0 || realtimeDelta <= 0) return null

        return CpuUsage(
            awakeCorePercent = cpuDelta * 100.0 / uptimeDelta,
            windowCorePercent = cpuDelta * 100.0 / realtimeDelta,
        )
    }
}
```

示例里的采样器是可变对象，由单个线程持有；如果多个线程要同时调用 sample()，我们得在外面自己做串行化。三次时钟读取同样不是原子的，窗口很短时要评估读取时差，并把采样本身的耗时记下来。两个分母各有含义：uptimeMillis() 在深度睡眠期间停止，适合描述设备醒着时的 CPU 密度；`elapsedRealtime()` 包含深度睡眠，适合描述完整观察窗口内的平均负担。另外，这个示例只统计当前进程，应用的 `:remote` 等其他进程不在它的统计范围内。

#### 整机容量占比

另一种算法是 `ΔprocessCpu / ΔallCpu × 100%`，即进程占全机累计 CPU 容量的比例，通常位于 0% 到 100% 之间。它需要全局 CPU 计数，而普通应用在 AOSP 上读不到全局节点，这个比例也就无从算起。

若产品为了跨设备比较而把核等价利用率除以 CPU 数量，我们必须先定义分母：物理核心、当前在线 CPU、进程 cpuset 允许的 CPU，或者按调度容量加权的 CPU。cpuset 是限制一组进程可以在哪些 CPU 上运行的内核机制。移动设备会热插拔，大小核性能也不同，简单除以 `Runtime.availableProcessors()` 只能得到近似值。

### `/proc/<pid>/stat` 的解析规则

CPU 采集常用字段如下，索引从 1 开始：

| 索引 | 字段 | 说明 |
|---:|---|---|
| 1 | `pid` | 进程或线程 ID |
| 2 | `comm` | 括号包围的任务名，可包含空格和右括号 |
| 3 | `state` | `R` 为运行或可运行，`S` 为可中断睡眠，`D` 为不可中断睡眠，`Z` 为僵尸，`T` 为停止，`t` 为跟踪停止（tracing stop） |
| 14 | `utime` | 用户态累计 CPU 时间，单位为 `USER_HZ` |
| 15 | `stime` | 内核态累计 CPU 时间，单位为 `USER_HZ` |
| 16 | `cutime` | 已等待子进程累计的用户态 CPU 时间 |
| 17 | `cstime` | 已等待子进程累计的内核态 CPU 时间 |
| 20 | `num_threads` | 线程数量 |
| 22 | `starttime` | 任务从系统启动起算的创建时刻，单位为 clock tick；一个 tick 是 `1 / USER_HZ` 秒 |
| 23 | `vsize` | 虚拟地址空间大小，单位为字节 |
| 24 | `rss` | 驻留页数量，需要乘页大小得到字节 |
| 39 | `processor` | 任务上次运行所在的 CPU 编号 |

整行解析要先处理 `comm`：进程名可以包含空格和 `)`，直接按空格切整行会错位。正确做法是找到整行中最末一个 `)`，其后的第一个由空白分隔的字段才是字段 3。这段代码只解析 CPU 采集需要的稳定前缀，并保留 `starttime` 用于识别进程实例：

```kotlin
import android.system.Os
import android.system.OsConstants
import java.io.File

data class ProcCpuTicks(val cpuTicks: Long, val startTicks: Long)
private val whitespace = Regex("\\s+")

fun parseProcCpuTicks(line: String): ProcCpuTicks? = runCatching {
    val openingParen = line.indexOf('(')
    val closingParen = line.lastIndexOf(')')
    require(openingParen > 0 && closingParen > openingParen)
    require(line.substring(0, openingParen).trim().toInt() > 0)
    val tail = line.substring(closingParen + 1).trim().split(whitespace)
    require(tail.size > 19 && tail[0].length == 1)
    // tail[0] is field 3; 11/12/19 are utime/stime/starttime.
    val user = tail[11].toLong()
    val system = tail[12].toLong()
    val start = tail[19].toLong()
    require(user >= 0 && system >= 0 && start >= 0)
    ProcCpuTicks(Math.addExact(user, system), start)
}.getOrNull()

fun readSelfCpuTicks(): ProcCpuTicks? = runCatching {
    parseProcCpuTicks(File("/proc/self/stat").readText())
}.getOrNull()

fun clockTicksPerSecond(): Long? = runCatching {
    Os.sysconf(OsConstants._SC_CLK_TCK).takeIf { it > 0 }
}.getOrNull()
```

`readSelfCpuTicks()` 读取或解析失败都会返回 `null`，调用方应丢弃该区间。要区分两种失败，得在读取和解析处分别记录原因。拿到正的 `CLK_TCK` 后再把 tick 换算成时间。这里别返回 `-1` 后接着算差值——一次权限拒绝或进程退出，就会算出很大的伪 CPU 峰值。跟踪任意 PID 时，还要在两次样本之间比较 `startTicks`；数值一变，就得重建基线。

内核可能在末尾追加字段，所以我们别把 `/proc/<pid>/stat` 写死成 44 个字段；按需要解析稳定前缀，比校验总字段数更兼容。生成这些字段的代码位于 [`fs/proc/array.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/array.c)。

### 线程级采集

TID 是系统为线程分配的数字 ID，`/proc/<pid>/task/<tid>/stat` 与进程 stat 使用相同字段格式，但 `utime`、`stime` 对应单个线程。对普通应用，`/proc/self/task/` 可以用来：

- 区分主线程与后台工作线程的 CPU 消耗；
- 查看 Binder 线程是否持续占用 CPU；
- 观察线程数量和线程 CPU 时间是否持续增长；
- 在卡顿前后保留轻量的线程 CPU 快照。

逐线程轮询的成本随线程数增长，目录枚举还会遇到线程创建、退出的竞争。它适合短时诊断或低频摘要；要看线程何时上下 CPU，还得靠调度事件。

反过来，主线程 CPU 低也说明不了主线程健康：锁等待、Binder 等待和 I/O 阻塞都可能让线程几乎不消耗 CPU，却仍造成卡顿或 ANR（应用无响应）。

### `ProcessCpuTracker` 的准确模型

`ProcessCpuTracker` 位于 `com.android.internal.os`，是系统框架内部类，不属于 SDK API。源码里直接声明 `public class ProcessCpuTracker`；该目录没有它继承的 `CpuTracker` 基类。

我们把它的主要入口与数据结构概括如下：

```text
ProcessCpuTracker(boolean includeThreads)
  init(): void
  update(): void
  countStats(): int
  getStats(index): Stats
  countWorkingStats(): int
  getWorkingStats(index): Stats
  getCpuTimeForPid(pid): long
  getCpuDelayTimeForPid(pid): long

Stats
  pid, uid, name, baseName
  base_utime, base_stime, base_uptime
  rel_utime, rel_stime, rel_uptime
  rel_minfaults, rel_majfaults
  active, working, added, removed
```

`base_*` 保存累计基线，`rel_*` 保存相对基线的变化。读系统 CPU dump 时要注意，`rel_minfaults` 和 `rel_majfaults` 的统计窗口可能跨过几次 `update()`；也别把 major 次数直接当成存储 I/O 次数。

`update()` 的返回类型为 `void`。r1 的类也没有声明 `addCpuTime()`、`getProcessStats()` 或 `getIdleCpuTime()`；完整定义见 [`ProcessCpuTracker.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java)。

一次 `update()` 的流程是：

1. 用 `Process.readProcFile()` 读取 `/proc/stat` 的 `user` 到 `softirq` 七个字段，并按 `_SC_CLK_TCK` 换算为毫秒。
2. 用 `Process.getPids("/proc", ...)` 枚举全部可见进程；它不会只更新预先注册的 PID。
3. 对已有 PID 读取 `/proc/<pid>/stat`。若 `utime` 和 `stime` 都没变，CPU 和缺页增量都置零，保留原基线；否则计算增量并更新基线。
4. 新 PID 还会读取任务名与 `vsize`；退出的 PID 标记为 `removed` 后从活动列表移除。
5. `includeThreads` 为 `true` 时，为新进程建立线程基线；对已有进程，只在 CPU 计数变化后继续扫描 `task` 目录。
6. 读取 `/proc/loadavg`，在数值变化时调用 `onLoadChanged()`。

对成功读到计数的已有进程，`Stats.active` 表示 CPU 累计值发生了变化。`Stats.working` 决定进程是否进入工作集合，新发现的进程也可能被标为 working。退出项会短暂设置 `removed` 后从活动列表移除。

一个容易误传的细节：源码里保留了对累计计数回退的检查条件，但 r1 把它写成 `if (true || ...)`，该分支实际总会接受读数。自建采样器遇到负差值时应丢弃样本，这与 `ProcessCpuTracker` 当前行为不同。

#### 同一个类中也存在不同百分比定义

实现先把 `/proc/stat` 的 `user + nice` 合入 `mRelUserTime`。`getTotalCpuPercent()` 再用 `mRelUserTime + system + irq` 作为忙时间，并以该值加 `idle` 作分母；`iowait` 和 `softirq` 都未进入这个方法。

`printCurrentState()` 与 proto 输出在计算总时间时则包含 `iowait` 和 `softirq`。

这是现有内部实现里的语义差异，所以别把 `getTotalCpuPercent()` 当成通用 CPU 公式照抄；使用内部数据时，我们直接选取需要的增量字段，并在指标协议里写明公式。

#### Framework 为什么能用，应用为什么不能照搬

`AppProfiler` 在 `system_server` 内持有一个 `ProcessCpuTracker`。源码注释明确说明它会遍历 `/proc`，并要求调用方避免在关键锁路径上持有其锁。

采样结果用于 ANR 等诊断输出、进程 CPU 统计和 BatteryStats 归因。BatteryStats 是系统累计应用耗电归因数据的服务端账本。

同一份采样还用于 phantom process 的 CPU 状态更新。phantom process 是 App 派生、但没有作为常规应用进程由 ActivityManager 完整管理的子进程。

对应调用链可在 [`AppProfiler.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppProfiler.java) 中核对。

普通应用同时受两层约束：

- 类本身是隐藏 API，反射调用没有兼容性保证；
- 即使设法调用成功，SELinux 与 procfs 挂载权限也不会随反射绕过。

所以第三方 APM 应使用公开 API 采集自身进程 CPU，把系统级诊断交给 Perfetto、bugreport（系统诊断包）或受控的平台服务。

### `/proc/loadavg` 记录任务负载

内核把 load average 定义为 `nr_running + nr_uninterruptible` 的指数衰减平均值。指数衰减会让新样本权重更高，三个结果通常称为 1、5、15 分钟负载。

`nr_running` 包含正在运行或已可运行的任务，`nr_uninterruptible` 包含处于不可中断睡眠的任务，后者通常显示为 D 状态。所以高负载既可能来自 CPU 竞争，也可能来自等待内核 I/O 的 D 状态任务。

这个示例只用于说明文件布局：

```text
1.23 1.45 1.67 3/1024 12345
```

前三个值分别是 1、5、15 分钟的负载平均值；`3/1024` 是读取时刻的 runnable（正在运行或等待 CPU）线程数与系统线程总数。末尾值是当前 PID namespace（PID 隔离空间）最近分配的 PID。第四列按线程或任务计数：读成“运行进程数/总进程数”会错位，只统计进程主线程同样会漏。

不要为所有设备设定固定的 load average 告警线：Android 设备存在 CPU 热插拔、大小核、cpuset 和功耗策略，同一个数值在不同设备和温控状态下含义不同。更稳妥的做法，我们可以按这几条来：

- 与同机型、同场景的历史基线比较；
- 同时查看系统 CPU 忙碌率、`procs_running`、`procs_blocked` 与 PSI。PSI（Pressure Stall Information）记录 CPU、内存或 I/O 资源不足造成的停顿时间；
- 用调度 trace 区分运行队列等待、锁等待和不可中断 I/O；
- 把温控、频率和在线 CPU 集合纳入解释条件。

生成第四列的代码位于 [`fs/proc/loadavg.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/loadavg.c)，负载平均算法位于 [`kernel/sched/loadavg.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/loadavg.c)。普通应用在 AOSP 上读不到该节点。

### 采样器的工程约束

采样间隔没有脱离产品场景的固定答案：短间隔能看见更短的尖峰，也会增加唤醒、文件解析、线程枚举和上报成本。设计时我们应明确：

- 常态只采当前进程的累计 CPU 时间，异常窗口再临时增加线程维度；
- 不在主线程读取 procfs。Android `StrictMode` 会把这类文件 API 调用归入 disk read 检查，即使内容由内核动态生成，也可能触发策略告警；
- 使用单调时钟，不用 `currentTimeMillis()` 计算采样间隔；
- 记录原始累计值、差值、时间分母和指标定义，服务端不要凭字段名猜公式；
- 对读取失败、差值为负、时间不前进、`starttime` 变化分别计数；
- 通过设备实验测量采集线程 CPU、唤醒次数、分配量与包体影响，再决定频率；
- 后台和温控状态下允许降频或停止，异常触发的高频模式应有持续时间限制。

`ProcessCpuTracker` 自身也说明了全 PID 扫描属于长操作。它缓存已有 `Stats` 和进程名，按 PID 合并新增、存续、退出记录，每轮仍需枚举 `/proc`。

### Perfetto 与 eBPF：何时换成事件数据

#### CPU 调度分析用 `linux.ftrace`

要回答“线程何时被调度”这类问题，procfs 轮询就不够了，我们换成事件数据。事件数据里，ftrace 是 Linux 内核事件跟踪框架；Perfetto 的 `linux.process_stats` 则主要提供进程和线程的身份关系，以及按周期采集的内存、`oom_score_adj`（进程被低内存回收的优先级调整值）等数据。`android-17.0.0_r1` 的 process_stats_config.proto 支持 record_process_runtime（Perfetto v44引入），与 proc_stats_poll_ms 同时启用时，可以输出进程 utime/stime 的累计快照。

所以 `linux.process_stats` 能给出 CPU 计数样本，sched 级的执行和等待片段还是要从 ftrace 事件里拿；下面这份只开了 scan_all 的配置，同样没有启用这项采样。CPU 时间轴来自 `linux.ftrace`：`sched_switch` 记录 CPU 从一个线程切换到另一个线程，可还原线程何时运行以及运行多久；`sched_waking` 记录线程被唤醒，可补充唤醒到实际运行之间的调度延迟。

这份配置同时启用两类 data source，使调度事件带有完整的进程和线程名称：

```textproto
data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
    }
  }
}

data_sources {
  config {
    name: "linux.process_stats"
    process_stats_config {
      scan_all_processes_on_start: true
    }
  }
}
```

两者这样分工：`linux.ftrace` 给出 CPU 时间轴，`linux.process_stats` 补充名称和线程归属。周期的内存统计要配 proc_stats_poll_ms；如果想同时采进程 CPU 累计值，再加 record_process_runtime=true。注意 poll 只是状态计数的轮询周期，和 sched 事件的采样率是两回事；调用栈采样又由 linux.perf 等数据源单独配置。可以继续阅读 Perfetto 的 [CPU Scheduling events](https://perfetto.dev/docs/data-sources/cpu-scheduling) 与 [Memory counters and events](https://perfetto.dev/docs/data-sources/memory-counters)。

<!-- gracker-diagram: a298-16-cpu-running-runnable-and-wait-tracks -->
![累计 CPU 计数还原不出线程在何时运行或等待](../../assets/diagrams/ch26/a298-16-cpu-running-runnable-and-wait-tracks.png)

图：sched_switch 给出运行片段，sched_waking 补上唤醒延迟；process_stats 提供身份和内存，也可以按 runtime 配置轮询 CPU 计数。它们都受系统采集权限约束。

#### eBPF 适用于受信平台组件

eBPF（extended Berkeley Packet Filter）允许经过校验的小程序在内核事件点执行。BPF map 是内核程序与用户空间共享的键值存储。平台团队可以在 `sched_switch` 等事件上运行 BPF 程序，把时间归因到 UID、PID 或 TID，再通过 map 输出聚合结果。

Android BPF loader 会在开机时加载由 Android 构建系统生成并放入系统镜像的 BPF 二进制对象，访问权再由 SELinux 策略约束。

这条路线有三个前提，我们先过一遍：

- Android 需要由受信任的 loader、固定对象和 SELinux 规则管理 BPF 能力，普通应用只靠声明权限拿不到访问；
- BPF 程序在每次调度切换时执行，事件驱动仍会产生随事件频率增长的成本；
- 读取并清空同一张 map 会与内核侧更新竞争。按 CPU 聚合可减少共享写竞争，双缓冲会轮换两张 map，世代号则标识记录属于哪一轮；这些协议用于避免把读取期间的新数据误删。

`BPF_MAP_LOOKUP_AND_DELETE_ELEM` 是 `bpf()` 系统调用中“读取一个元素并将其删除”的操作命令，map 类型需要另外定义。Android 的 loader、对象编译与固定规则可参考 AOSP 的 [Extend the kernel with eBPF](https://source.android.com/docs/core/architecture/kernel/bpf)。

对普通应用来说，性能诊断用平台管理的 Perfetto 调度数据即可；设备厂商或系统组件需要长期、定制化聚合时，才有理由维护专用 BPF 方案。

### 排查顺序

到这里可以整理出一条排查路径。遇到 CPU 告警时，我们按问题粒度选择数据：

1. 用 `Process.getElapsedCpuTime()` 判断当前进程是否持续消耗核等价 CPU。
2. 对短时异常读取自身线程 stat，确认 CPU 时间集中在哪些线程。
3. 若线程 CPU 不高但用户仍感到卡顿，转向 Perfetto 检查 runnable 等待、锁、Binder、I/O 与调度抢占。
4. 只有具备平台权限并且问题涉及全机竞争时，才读取 `/proc/stat`、load average 或使用 `ProcessCpuTracker`。
5. 需要长期系统级归因时，再评估平台服务或 BPF 聚合，并单独验证开销与权限模型。

这套顺序让每种数据回答它擅长的问题，也让普通应用避开在当前平台已经关闭的全局 procfs 接口。

## Minor、Major Fault 与页面来源

最后一类数据是缺页。CPU 或启动异常伴随缺页时，我们要继续区分匿名页、文件页、首次映射和存储读取；fault 次数本身换算不出阻塞时间。

### 先分清计数与失败结果

Page Fault（缺页异常）是 CPU 访问虚拟地址时，因页表缺项或权限不符而交给内核处理的同步异常：“同步”表示异常由当前指令直接触发，在内核补齐映射或向线程发送信号之前，这条指令就停在那里。Page Fault Handler（缺页处理程序）泛指接收异常并尝试修复映射的内核代码。

Linux 的统计结果分为两类成功计数和一类失败结果：

| 指标或结果 | Android 17 / Linux 6.18 中的含义 | 常见原因 |
|---|---|---|
| Minor Fault | 处理成功，返回值不含 `VM_FAULT_MAJOR`，本次调用的 flags 也不含 `FAULT_FLAG_TRIED` | 匿名页按需分配、写时复制（COW）、页缓存已有数据但进程页表项（PTE）尚未建立 |
| Major Fault | 处理成功，返回值含 `VM_FAULT_MAJOR`，或本次调用的 flags 含 `FAULT_FLAG_TRIED` | 文件页需要读入、交换页需要从 zRAM（内存压缩块设备）或后备存储取回，也可能是带标志的重试 |
| 失败访问 | 内核不能为该访问建立合法映射，通常向线程发送 SIGSEGV 或 SIGBUS | 地址未映射、权限不符、文件映射越过 EOF、硬件内存错误 |

“Invalid Page Fault”可以用于口头描述失败访问；不过 `/proc/<pid>/stat` 里与 minor、major 并列的第三个同名计数器并不存在，`min_flt + maj_flt` 只覆盖成功完成的 fault，native crash 要另行统计。

还有一类情况容易和 Page Fault 混淆：TLB miss。页表项（Page Table Entry，PTE）记录虚拟页到物理页的映射与访问权限；转译后备缓冲区（Translation Lookaside Buffer，TLB）则是 CPU 保存近期地址转换结果的硬件高速缓冲。PTE 有效而转换结果未命中 TLB 时，硬件执行 `page-table walk`（逐级查页表）后即可继续——这类 TLB miss 通常停留在硬件层面，我们要把它和进入内核 Page Fault Handler 的访问分开分析。

### arm64 的处理路径

沿 `android17-6.18-2026-06_r39` 的源码看，arm64 在 [`arch/arm64/mm/fault.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/arch/arm64/mm/fault.c#647) 里分派异常、决定是否重试，通用内存管理代码在 [`mm/memory.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/mm/memory.c#6402) 里记账。图中的 ESR（Exception Syndrome Register，异常综合寄存器）记录异常原因，VMA（Virtual Memory Area，虚拟内存区域）记录一段连续地址的权限和后备对象。每次 fault 会按原因选择其中一条分支。

```text
do_mem_abort()
  └─ fault_info[] 按 ESR 分发
      ├─ do_translation_fault() ── 用户地址 ─┐
      └─ do_page_fault()                     │
                                             ▼
             校验访问类型、VMA 与权限
                       │
                       ▼
               handle_mm_fault()
                       │
                       ▼
              __handle_mm_fault()
                 ├─ do_anonymous_page()
                 ├─ do_wp_page()
                 ├─ do_fault()
                 └─ do_swap_page()
```

我们接着往下看。`do_page_fault()` 根据 ESR 判断读、写或执行访问。内核先尝试用只保护目标 VMA 的 per-VMA lock 查找它，条件不满足时再退回覆盖整个地址空间的 `mmap_lock`；VMA 存在且权限匹配后，`handle_mm_fault()` 才进入匿名页、COW、文件页或 swap 等通用处理，错误结果返回 arm64 入口后再转换成对应信号。

<!-- gracker-diagram: a298-17-arm64-fault-branches-and-failure -->
![arm64 fault 先校验映射，再按页面来源修复或返回信号](../../assets/diagrams/ch26/a298-17-arm64-fault-branches-and-failure.png)

图：PTE 有效但 TLB miss 时，通常由硬件页表遍历完成，不会自动进入同一条内核 fault 处理路径。

三处计数时机决定了各指标的统计范围：

- arm64 在校验 VMA 之前调用 `perf_sw_event(PERF_COUNT_SW_PAGE_FAULTS, ...)`。perf software event 是由内核代码递增、供性能工具读取的软件计数器；Simpleperf 的 `page-faults` 会包含这条主处理路径中后来失败的访问。
- `handle_mm_fault()` 返回前调用 `mm_account_fault()`。返回值带 `VM_FAULT_RETRY` 时，缺页处理还没完成，先不记账。其余到达这里的结果，无论成功还是失败，都计入虚拟内存事件 `PGFAULT`，可在 `/proc/vmstat` 的 `pgfault` 字段查看。arm64 在查找 VMA 或检查权限时就拒绝的访问走不到这里。
- `mm_account_fault()` 遇到 `VM_FAULT_ERROR` 时，不更新 `current->min_flt`、`current->maj_flt` 及对应的 perf minor/major 事件。成功结果最终带 `VM_FAULT_MAJOR`，或之前设置过 `FAULT_FLAG_TRIED`，都会记作 major；其余记作 minor。

所以 `page-faults` 与 `minor-faults + major-faults` 出现差值是有源码依据的，解释差值时需要同时检查失败访问、统计区间和工具权限。

### Minor Fault：能在内存中完成的映射修复

成功完成的 fault 如果两个 major 判定标志都没置位，就计为 minor。这类缺页通常能用内存中已有的数据完成映射，常见的来源包括：

- **匿名页按需分配**：`MAP_ANONYMOUS` 表示映射没有文件作为后备对象。`mmap(MAP_ANONYMOUS)` 或堆扩展先建立 VMA，线程首次访问时再建立物理页和 PTE；读取可能先映射共享零页，写入时再获得私有页。
- **写时复制（Copy-on-Write，COW）**：Zygote 是预加载框架代码并 `fork` 出应用进程的系统进程。父子进程先共享只读页，某一方写入时，`do_wp_page()` 才为它准备私有副本。
- **文件页已在页缓存（`page cache`）中**：内核的 `page cache` 保存近期读过的文件数据。数据已在内存而当前进程缺少对应 PTE 时，内核可以直接建立映射，无需再次读取存储。

Minor 只表示“成功处理且未归为 major”，至于页面此前是否已经映射、是否发生了对象分配，都还要另找依据。一次 fault 仍可能分配页表页、处理 folio、执行 memcg 计费、维护反向映射并等待锁。folio 是把一个或多个连续基础页作为整体管理的内核对象，memcg 按控制组统计和限制内存，反向映射则用于从物理页找到映射它的进程地址。所以耗时会随内存压力、页大小、folio 大小和并发状态变化，跨设备通用的固定微秒阈值并不存在。

`malloc()` 何时改用 `mmap()` 由分配器实现、进程状态和版本共同决定；固定字节阈值解释不了 COW，也当不成通用的 Page Fault 判断规则。

### Major Fault：处理过程需要读取或等待

Linux 6.18 在 [`include/linux/mm_types.h`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/mm_types.h) 中把 `VM_FAULT_MAJOR` 注释为 “Page read from storage”。`do_swap_page()` 需要从交换区读页时会设置该标志，文件映射的 fault handler 需要读页时也会返回 major。

看到 `VM_FAULT_RETRY`，怎么判断这次缺页最终算哪一类？得看 arm64 的 `do_page_fault()` 从哪条路径重试。走 `mmap_lock` 路径时，重试前会设置 `FAULT_FLAG_TRIED`。只锁住单个 VMA 的快速路径则有个区别：返回 `VM_FAULT_RETRY` 时，只有同时带 `VM_FAULT_MAJOR` 才会设置 `FAULT_FLAG_TRIED`。

例如，快速路径只返回 `VM_FAULT_RETRY`，退回 `mmap_lock` 路径后一次成功，返回值也不带 `VM_FAULT_MAJOR`，这次就计为 minor。反过来，带着 `FAULT_FLAG_TRIED` 成功返回就会计为 major，即使最后一步没有读页。单看 major 次数，还证明不了闪存 I/O 已经发生。

Android 上常见的来源有：

- 冷启动访问尚未进入页缓存的 APK、DEX、OAT/VDEX、共享库或资源文件页面；
- 后台进程的匿名页进入交换区，进程恢复后从 zRAM 读取并解压；
- 设备启用 zRAM writeback 后，交换页已写入后备存储，恢复访问需要从闪存取回；
- fault handler 带着 `FAULT_FLAG_TRIED` 重试成功，等待原因还要结合时间线判断。

把 major 和存储画上等号之前，还要先理清数量关系。一次 fault 可能触发 readahead（内核预读后续文件页）；一次 I/O 也可能满足多个后续 fault。folio 大小、页缓存命中和 I/O 合并都会改变“fault 次数”与“读取字节数”的关系。UFS（Universal Flash Storage，移动设备常用闪存接口）、I/O 调度器、文件系统和当前负载还会影响时延。只有 major 增长与关键线程等待存储在同一时间段出现，才能支持“存储影响用户体验”的判断。

#### Android 17 的 zRAM 与 MMD

swap 是把匿名页内容写入交换设备、释放原物理页，并在再次访问时读回的机制。zRAM 是位于内存中的压缩块设备，Android 通常把它用作交换设备。一次 swap-in 如果实际需要从 zRAM 读回并解压、并且成功完成，就按相应的 major/retry 规则记账；如果页已经在 swap cache 里、也没有发生重试，那它可能是 minor。所以看到 major 时，别直接把它等同于“闪存读了一页”。

Android 17 支持用 [Memory Management Daemon（MMD）](https://source.android.com/docs/core/perf/mmd) 管理 zRAM。排查设备配置时先看 `mmd.zram.enabled`，官方文档列出的默认值是 `false`。Android 17 仍支持 `swapon_all`，但启用 MMD 的 zRAM 配置后，`swapon_all` 会跳过 zRAM 设置，旧的 `config_zramWriteback` 和 `ro.zram.*` 回写配置也不再生效。

再看 `mmd.zram.recompression.enabled` 和 `mmd.zram.writeback.enabled`，这两项默认也关闭。recompression 用压缩率更高的算法重新压缩冷页，writeback 把符合条件的 zRAM 页移到 `/data` 上的后备存储。应用从缓存冻结状态恢复时，`system_server` 可以请求 MMD 异步预取该进程的交换页，减少主界面初始化期间等待后备存储的机会。

MMD 由系统策略调用，普通应用没有可移植的直接控制接口；zRAM 大小、压缩算法、writeback 开关、后备设备和预取策略都由产品配置决定。设备分析时我们应读取实际配置和内核统计，而不是假定某套默认值。

### 失败访问与 native crash

`si_code` 记录信号的具体原因。arm64 找不到目标 VMA 时通常发送 `SIGSEGV`，并把 `si_code` 设为 `SEGV_MAPERR`；VMA 存在但访问权限不符时通常得到 `SIGSEGV/SEGV_ACCERR`。文件映射越过有效文件内容等 `VM_FAULT_SIGBUS` 路径会产生 `SIGBUS/BUS_ADRERR`，硬件内存错误还可能产生 `BUS_MCEERR_*`。

MTE（Memory Tagging Extension，内存标签扩展）会比较指针标签与内存标签，标签检查失败时也可能发送带专用 `si_code` 的 `SIGSEGV`。所以同样是 signal 11，根因仍可能不同。

我们排查失败访问时还要考虑三种容易漏掉的情况：

- use-after-free 未必立即 crash：被释放地址可能仍在 VMA 内，甚至已被分配器复用，此时页表层面仍允许访问。
- 栈访问落入允许增长的区域时，内核可能扩展映射；越过 guard 区或资源限制后才会失败。guard 区是留在栈的边缘附近、用于捕获越界访问的保护区域。
- tombstone 是 Android native crash 的诊断文件。判断根因时应一起读取 signal、`si_code`、fault address、寄存器和内存映射表，单看 `signal 11` 信息不足。

这类失败归 native 稳定性调查，分析性能侧的 `min_flt`/`maj_flt` 趋势时可以把它们排除在外。完整方法见 [20.3 Native Crash、堆栈回溯与符号化](../ch20-stability/03-native-crash-unwinding-symbolication.md)。

### `/proc/<pid>/stat` 计数的精确语义

字段顺序由内核 [`fs/proc/array.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/array.c) 输出。Linux 源码中的 task 是可被调度的执行单元，在这个接口里可对应单个线程，也可按线程组汇总。字段布局如下，我们可以直接拿它来检查解析器索引。

```text
字段 10  minflt   当前任务或线程组的 minor fault
字段 11  cminflt  已回收子进程的 minor fault
字段 12  majflt   当前任务或线程组的 major fault
字段 13  cmajflt  已回收子进程的 major fault
字段 22  starttime  任务自系统启动后的创建时刻，单位为 clock tick
```

clock tick 是内核用于表示时间的离散单位，频率由系统的 `CLK_TCK` 决定，与 CPU 时钟周期含义不同。`starttime` 可用于判断两次读取是否仍属于同一个进程实例。

读取 `/proc/<pid>/stat` 时，`minflt` 和 `majflt` 是整个线程组的聚合值；读取 `/proc/<pid>/task/<tid>/stat` 时，得到指定线程的值。`cminflt`、`cmajflt` 累计已经由父进程等待回收的子进程 fault，不包含当前进程的其他线程。

[`ProcessCpuTracker.collectStats()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/ProcessCpuTracker.java#477) 读取字段 10 和 12，保存 `base_minfaults`、`base_majfaults`。假设两次采样之间 `minflt` 增加了，但 `utime` 和 `stime` 都没跳到下一个 tick，系统 CPU dump 里就看不到这段增量。等 CPU 计数变化后，`rel_minfaults` 会把这段也算进去。要对齐一次短操作，直接在操作前后读取同一进程的 `stat` 做差。

#### 应用内安全解析自身计数

`comm` 字段被圆括号包围，进程名本身可以包含空格和右括号。直接按空格切整行会错位。下面的示例里，我们从末尾的 `)` 后解析字段，并用 `starttime` 防止 PID 复用或进程重启造成负增量。

```kotlin
import android.os.SystemClock
import java.io.File

data class FaultSnapshot(
    val startTimeTicks: Long,
    val minor: Long,
    val major: Long,
    val elapsedRealtimeNanos: Long,
)

data class FaultDelta(val minor: Long, val major: Long, val durationNanos: Long)

fun parseSelfFaults(line: String, sampleTimeNanos: Long): FaultSnapshot? = runCatching {
    val commStart = line.indexOf('(')
    val commEnd = line.lastIndexOf(')')
    require(commStart > 0 && commEnd > commStart)
    require(line.substring(0, commStart).trim().toInt() > 0)
    val fields = line.substring(commEnd + 1).trim().split(Regex("\\s+"))
    require(fields.size > 19 && fields[0].length == 1)
    val start = fields[19].toLong() // field 22
    val minor = fields[7].toLong() // field 10
    val major = fields[9].toLong() // field 12
    require(start >= 0 && minor >= 0 && major >= 0 && sampleTimeNanos >= 0)
    FaultSnapshot(start, minor, major, sampleTimeNanos)
}.getOrNull()

fun readSelfFaults(): FaultSnapshot? = runCatching {
    val line = File("/proc/self/stat").readText()
    parseSelfFaults(line, SystemClock.elapsedRealtimeNanos())
}.getOrNull()

fun delta(previous: FaultSnapshot, current: FaultSnapshot): FaultDelta? {
    if (previous.startTimeTicks < 0 || current.startTimeTicks != previous.startTimeTicks) return null
    if (previous.minor < 0 || previous.major < 0) return null
    if (current.minor < previous.minor || current.major < previous.major) return null
    if (previous.elapsedRealtimeNanos < 0 ||
        current.elapsedRealtimeNanos <= previous.elapsedRealtimeNanos) return null
    return FaultDelta(
        current.minor - previous.minor,
        current.major - previous.major,
        current.elapsedRealtimeNanos - previous.elapsedRealtimeNanos,
    )
}
```

示例只读取当前应用自己的 proc 节点，并用 `starttime` 识别 PID 复用或进程重启。采样放在低频诊断窗口里做，免得文件读取干扰短场景。读取或格式失败时返回 null。差值计算另外检查 `starttime`、非负计数与正的时间窗。这个示例只在当前开机、当前进程生命周期内使用；要跨进程或持久化保存，还得把 boot 身份一并纳入。失败的样本就按失败处理，调用方别用 0 去替代它。

#### fault 数与分配字节的换算

`Δfaults × 4 KB` 换算不出这段时间的内存分配量，原因包括：

- Android 15 及更高版本支持 16 KB page-size 设备。Android 17 设备可能使用 4 KB 或 16 KB 页，页大小要在运行时查询；
- minor fault 还包含 COW 和文件页缓存映射，同一虚拟区域在回收后也可能再次 fault；
- 分配器可以复用已经驻留的堆页，发生分配却没有新增 fault；
- readahead 和大 folio 会让一次 major fault 与一个基础页的 I/O 失去一一对应关系。

Java/Kotlin 可按 [AOSP 页大小指南](https://source.android.com/docs/core/architecture/16kb-page-size/getting-page-size) 调用 `Os.sysconf(OsConstants._SC_PAGE_SIZE)`，原生代码使用 `getpagesize()`。页大小只适合换算明确以 page 为单位的内核字段；对象或原生分配应使用 Heap Profile、heapprofd，或通过 JVMTI（Java Virtual Machine Tool Interface）对分配事件采样。

### 从计数追查原因

我们做 Page Fault 调查时要回答三个问题：计数在哪个阶段增长、增长的是 minor 还是 major、当时访问的是文件映射还是匿名映射。计数只能提示现象，要把现象与用户可感知时延联系起来，还得靠时间线和映射对象。

#### 用 Simpleperf 区分事件

Simpleperf 的生成器在 [`event_table_generator.py`](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/event_table_generator.py) 中注册 `page-faults`、`minor-faults` 和 `major-faults` 三个软件事件。我们应先列出目标设备可用事件，再对指定应用计数。

```shell
adb shell simpleperf list
adb shell simpleperf stat \
  --app com.example.app \
  -e page-faults,minor-faults,major-faults \
  --duration 10
```

`simpleperf list` 列出了设备支持的事件，能否采到目标应用还要看 [Android application profiling](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/doc/android_application_profiling.md) 的权限条件。Android 10 起，预装工具可采允许 `profileableFromShell` 的 release 包，调试包可依赖 `debuggable`，root 设备另有更宽权限。预装工具版本和厂商策略仍可能缩小 user build 上的可用范围。

对比 `page-faults`、proc 的 min/maj 与 perf 的 minor/major 时，除了统计区间和失败路径，还要看 `regs`。在 Android Common Kernel `android17-6.18-2026-06_r39` 的 `mm_account_fault()` 中，GUP（内核获取用户页）触发的缺页若成功完成且 `regs` 为空，内核会更新任务计数，但跳过 perf 的 minor/major 事件。

#### 用 Perfetto 定位等待发生在哪一段

Perfetto 可以把 fault 增长与启动阶段、线程调度、文件 I/O、内存回收和块设备 I/O 放在同一时间线上。tracepoint 是内核预先定义并命名的静态事件点；tracefs 是列出、启用和读取这类事件的内核虚拟文件系统。arm64 设备不保证暴露 `exceptions/page_fault_user`，把它固定写进配置可能得到没有该事件的数据。

系统侧调试应先查询 tracefs，再从目标设备已经暴露的 `sched`、`vmscan`、`filemap`、`kmem` 和 `block` 事件中选择配置。

```shell
adb shell 'su 0 grep -E "sched:|page_fault|vmscan|filemap|kmem|block" /sys/kernel/tracing/available_events'
```

这条命令适用于提供 AOSP `su` 的调试设备。外层单引号让设备端 shell 收到完整命令，内层双引号把含 `|` 的正则作为一个参数交给 `grep`。结果为空时，先分清是权限不足、文件不可读，还是没有匹配的事件。缺少目标 tracepoint 时，可改用 Simpleperf 计数和设备支持的 Perfetto 调度或 I/O 数据。

eBPF 程序也只能挂到设备已有且安全策略允许的位置。`kprobe` 会在内核函数或指令位置安装动态探针，BTF 描述内核类型信息，ABI 规定函数调用约定；内核升级可能改变三者依赖的符号、类型或参数布局。这些方案适合受控的系统调试环境，不适合作为普通应用的通用监控接口。

#### 把计数放回关键路径时间线

我们建议按以下顺序收集数据：

1. 给冷启动、页面切换、滚动或后台恢复添加时间标记，按阶段计算 fault 增量和持续时间。
2. 有缺页地址时，用同期 `/proc/<pid>/maps` 定位所属 VMA，再结合文件系统事件和调用栈区分 DEX/OAT、共享库、资源或匿名堆。仅凭映射名称看不出页面是否换出，怀疑 swap-in 时还得查交换活动。
3. 同时观察线程状态、内存回收和块设备 I/O。major 增长并且关键线程同期等待存储，才支持 I/O 影响关键路径的判断。
4. 在同一设备、同一安装状态和相近内存压力下做基线对照，分别记录冷页缓存与热页缓存场景。

`/proc/stat` 中的 `iowait` 表示 CPU 被记为空闲且系统有待完成 I/O 的时间；这个值归因不到具体进程，内核文档也提醒它很难精确计算。较高的 kernel CPU 表示 CPU 正在执行内核代码，同样说明不了“正在等待 I/O”。两项数据都要靠进程级时间线补齐。

### 按原因选择改进手段

#### 冷启动文件页

我们先确认 major fault 出现在启动关键路径，并定位到 DEX/OAT、原生库或资源。DEX 保存应用字节码，OAT/VDEX 是 ART 编译或校验这些字节码时生成和使用的产物。Baseline Profile 记录常用代码，帮助 ART 提前编译；Startup Profile 描述启动期间常用类和方法，还可参与 DEX 布局优化。检查两类 profile 是否覆盖实际启动调用，再比较编译产物与布局变化。

原生库、资源和 APK 条目的压缩、对齐会影响能否直接 `mmap` 及读取范围，需要结合构建产物和安装形态验证。文件体积变小与 fault 等待缩短没有必然关系。

#### 匿名页与 COW

minor fault 集中在首次访问大块匿名内存时，应检查分配时机、初始化范围和执行线程。Zygote 继承页的大量写入还会增加 COW。PSS、堆剖析和调用栈可以帮助定位写入来源。

评价改动时，我们要同时比较关键路径时延、总内存和后台压力——单独降低 fault 数证明不了优化有效。

#### swap-in 与后台恢复

后台恢复出现 major fault 时，我们要同时查看内存压力、进程冻结、zRAM、writeback 和 LMKD 事件。LMKD（Low Memory Killer Daemon，低内存终止守护进程）会在内存压力下选择进程终止，它的事件可帮助区分“从交换区恢复”和“进程已被杀后重启”。

MMD prefetch 是系统策略能力，普通应用复制不了它的内核机制；系统开发者调整策略时，要同时比较恢复时延、后台 I/O、内存占用和闪存写入量。

#### 预取建议的使用条件

`madvise(MADV_WILLNEED)` 是向内核提示“近期可能访问这段映射”，不保证立即读入，也不保证保留页面。它、readahead 或主动访问页面都可能把等待移到更早时刻，也可能产生无效 I/O、挤占页缓存并增加内存压力。采用前我们要在冷态场景验证访问集合和收益，并确认预取不与前台关键任务竞争。

<!-- gracker-diagram: a298-21-fault-count-to-critical-path-causality -->
![从计数到关键路径因果，需要时间线、对象和对照](../../assets/diagrams/ch26/a298-21-fault-count-to-critical-path-causality.png)

图：MADV_WILLNEED 只是提示；fault 变少、文件变小或预取变多之后，体验是否改善仍要另行验证。

### `userfaultfd` 与 ART 的生产用例

`userfaultfd` 允许进程注册一段虚拟地址，通过文件描述符接收该区域的 fault 通知，再用 `UFFDIO_*` ioctl 完成映射，把部分缺页处理交给用户态线程；它适合需要自行控制页面到达时机的内存管理器。

Android 17 已有生产用例。ART 的 Concurrent Mark-Compact GC 在 [`mark_compact.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/collector/mark_compact.cc) 中调用 `userfaultfd(..., UFFD_USER_MODE_ONLY)`。Concurrent Mark-Compact 会标记存活对象并移动它们以压缩堆；moving space 是这次移动涉及的 ART 堆区域。

`KernelSupportsUffd()` 通过 `UFFDIO_API` 探测内核能力，检查 `UFFD_FEATURE_SIGBUS`。启用这条路径后，ART 请求由 `SIGBUS` 通知缺页，交给信号处理函数处理。排查崩溃时，要区分 ART 已处理的通知和导致进程退出的信号。

初始化时，如果配置强制使用 stop-the-world compaction（暂停应用线程再压缩）、缺少 `MREMAP_DONTUNMAP` 支持或创建 `userfaultfd` 失败，ART 会把 `uffd_` 设为 `kFallbackMode`，在暂停期间完成压缩。创建成功后，ART 用 `CHECK_EQ` 检查所需的 SIGBUS 能力和 `UFFDIO_API` 调用结果，检查失败不会走同一条回退路径。

这个实现也提示了两条使用约束：

- `userfaultfd` 的可用性由内核能力、Android 安全限制和系统配置共同决定；
- 接管 fault 会改变线程阻塞与内存访问行为，适合受控的运行时或系统组件；把它当低干扰的应用性能计数器并不合适。

普通应用只需 Page Fault 指标时，读取 `/proc/self/stat` 或使用设备支持的 perf 工具即可；系统组件确需 `userfaultfd` 时，应像 ART 一样完成能力协商、失败降级和逐版本验证。

### 判读清单

1. `min_flt`、`maj_flt` 与 Simpleperf minor/major 只统计成功完成的 fault；`page-faults` 则在更靠近架构入口的位置计数。
2. SIGSEGV、SIGBUS 等失败访问交给 tombstone、signal 和 `si_code` 分析，不把它们虚构成第三个 proc fault 计数。
3. major 是页面读入或 retry 的线索。只有它与关键线程存储等待同时出现，才支持 I/O 影响关键路径的判断。
4. 设备页大小在运行时可能是 4 KB 或 16 KB；fault 数换算不出对象分配字节。
5. 文件冷页、匿名页/COW 与 swap-in 需要分别验证，预取、布局或初始化改动都要用同场景对照评估。

## 全文小结

heapprofd、procfs CPU 与 Page Fault 分别提供分配调用栈、累计运行时间和虚拟内存映射修复计数。排障时，我们先用低成本的自身计数确认异常窗口，再按问题选择 heapprofd、Simpleperf 或 Perfetto；任何百分比、增长量和 fault 次数，都要连同采样分母、进程实例、权限与缺失状态一起保存。

三类数据放在一起，价值是把原因范围收窄；单个数字直接推不出根因。native 存活分配要与 RSS/PSS 和映射类别对照，CPU 时间要与调度等待分开，major fault 也只有在关键线程同期等待存储时才支持 I/O 归因。量产接入还要把 profileable、系统限流、采集器开销、符号文件与原始 trace 的访问控制纳入同一协议。

## 参考资料

- [AOSP android-17.0.0_r1：heapprofd producer](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/heapprofd_producer.cc)
- [AOSP android-17.0.0_r1：bionic heapprofd hook 安装](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_heapprofd.cpp)
- [AOSP android-17.0.0_r1：user build profile 权限判定](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/common/producer_support.cc)
- [AOSP android-17.0.0_r1：packages.list parser](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/packages_list/packages_list_parser.cc)
- [AOSP android-17.0.0_r1：HeapprofdConfig proto](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/heapprofd_config.proto)
- [AOSP android-17.0.0_r1：heapprofd init service](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/heapprofd.rc)
- [AOSP android-17.0.0_r1：profiler guardrails](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/common/profiler_guardrails.cc)
- [AOSP android-17.0.0_r1：官方 heap_profile 脚本](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/tools/heap_profile)
- [Perfetto：Native heap profiler](https://perfetto.dev/docs/data-sources/native-heap-profiler)
- [Perfetto：Memory profiling guide](https://perfetto.dev/docs/getting-started/memory-profiling)
- [PerfettoSQL：heap_profile_allocation](https://perfetto.dev/docs/analysis/sql-tables#heap_profile_allocation)
- [Android Developers：`<profileable>` element](https://developer.android.com/guide/topics/manifest/profileable-element)
- [Android Developers：`ProfilingManager`](https://developer.android.com/reference/android/os/ProfilingManager)
- [Android Developers：`ProfilingResult`](https://developer.android.com/reference/android/os/ProfilingResult)
- [Android Developers：App-driven profiling](https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture)
- [AndroidX：`HeapProfileRequestBuilder`](https://developer.android.com/reference/androidx/core/os/HeapProfileRequestBuilder)
- [AOSP android-17.0.0_r1：Profiling heap profile 配置](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java)
- [AOSP android-17.0.0_r1：ProfilingService 权限、限流与结果处理](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java)
- [Perfetto：分配栈与 dump 时间戳](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/profiling/profile_packet.proto#92)、[释放记账](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/bookkeeping.cc#117)、[共享缓冲区校验](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/shared_ring_buffer.cc#145)
- [Trace processor：导入 dump 时间戳](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/profile_module.cc#376)、[计算增量与排除 ART free](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/profile_packet_sequence_state.cc#243)
- [AOSP：profileable 默认值](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/pm/parsing/pkg/PackageImpl.java#1774)、[回调检查](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java#348)、[限流窗口](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/RateLimiter.java#108)、[系统及 UID 预算](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/util/src/com/android/profiling/utils/RateLimiterBase.java#625)

- [Android Common Kernel r39：procfs 文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/Documentation/filesystems/proc.rst)
- [Android Common Kernel r39：`/proc/stat` 实现](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/fs/proc/stat.c)
- [Android Common Kernel r39：CPU 时间记账](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/kernel/sched/cputime.c)
- [Android Common Kernel r39：进程 stat 输出](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/fs/proc/array.c)
- [Android Common Kernel r39：`/proc/loadavg` 输出](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/fs/proc/loadavg.c)
- [Android Common Kernel r39：load average 算法](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/kernel/sched/loadavg.c)
- [Android Developers：`Process.getElapsedCpuTime()`](https://developer.android.com/reference/android/os/Process#getElapsedCpuTime())
- [Android Developers：`SystemClock`](https://developer.android.com/reference/android/os/SystemClock)
- [AOSP：进程 CPU 时钟的 JNI 实现](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_util_Process.cpp#1162)、[Perfetto 进程运行时间配置](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/process_stats/process_stats_config.proto#76)、[adb shell 的参数拼接](https://android.googlesource.com/platform/packages/modules/adb/+/refs/tags/android-17.0.0_r1/client/commandline.cpp#791)

- [Android Common Kernel r39：arm64 fault 入口](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/arch/arm64/mm/fault.c)
- [Android Common Kernel r39：通用 fault 处理与计数](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/mm/memory.c)
- [Android Common Kernel r39：`VM_FAULT_*` 定义](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/include/linux/mm_types.h)
- [Android Common Kernel r39：`userfaultfd` 文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/Documentation/admin-guide/mm/userfaultfd.rst)
- [AOSP：Android 17 Simpleperf 软件事件表](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/event_table_generator.py)
- [AOSP：Android 应用 Simpleperf 权限与用法](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/doc/android_application_profiling.md)
- [Android 官方文档：Memory Management Daemon](https://source.android.com/docs/core/perf/mmd)
- [Android 官方文档：运行时获取页大小](https://source.android.com/docs/core/architecture/16kb-page-size/getting-page-size)
- [Android 官方文档：native crash 与 tombstone](https://source.android.com/docs/core/tests/debug/native-crash)
- [Perfetto：CPU scheduling events](https://perfetto.dev/docs/data-sources/cpu-scheduling)
