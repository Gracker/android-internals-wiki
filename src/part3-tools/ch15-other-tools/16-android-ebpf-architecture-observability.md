---
title: Android eBPF 架构与性能观测
chapter: '15.16'
section: '15.16'
status: finalized
applicable_versions: Android 9 (API 28) - Android 17 (API 37)
last_verified: '2026-12-19'
last_rework_at: '2026-12-18T21:40:44+08:00'
last_idle_audit_at: '2026-11-24T18:39:24+08:00'
last_source_verified_at: '2026-12-19'
verification_scope_note: 2026-10-23 按固定 tag 复核加载链、descriptor 与错误策略、timeInState 和 GPU 消费端、UprobeStats、四组扩展程序、Perfetto 配置、heapprofd 及内核事件定义；历史迁移仅对照 Android 15/16 tag。sched_ext ABI、bpffs 读取和锁竞争配对边界已与同一内核 tag 核对。2026-11-24 重新获取固定 tag 的 bpfloader、timeInState、GpuMemTracer、kernelWakelockDuration、bpfLockContention、heapprofd 文档、sched_ext 文档和 bpffs 实现，复核 descriptor 权限、附加与消费、初始化和聚合限制、工具可用条件及 ABI 警告，修正 timeInState 的 DAC mode 分组；未进行设备侧加载、权限或开销实测。 2026-12-19 对照固定 tag 复核启动分支、加载与附加、UprobeStats 打包、Perfetto 系统调用字段、UID 与 GPU 数据源、四组扩展程序及内核接口。历史版本仅用于说明迁移。用同一平台 tag 的 TraceConfig 校验配置，未做设备侧加载、权限、采样或功耗实测。
last_verified_against: AOSP android-17.0.0_r1 (system/core, packages/modules/Connectivity, system/sepolicy, frameworks/base, system/bpf, system/bpfprogs, system/memory/libmeminfo, packages/modules/UprobeStats, frameworks/native, external/perfetto); Android common kernel android17-6.18-2026-06_r6 (include/linux/vmalloc.h, mm/vmalloc.c, include/trace/events, kernel/bpf, kernel/locking/mutex.c, kernel/sched/ext.c, drivers/base/power/wakeup.c, Documentation/bpf/ringbuf.rst, Documentation/scheduler/sched-ext.rst, Documentation/filesystems/proc.rst); historical comparison only android-12.0.0_r1 / android-15.0.0_r1 / android-16.0.0_r1 / android-16.0.0_r4
confidence: high
sources:
- type: aosp
  path: system/sepolicy/private/bpfdomain.te (android-17.0.0_r1)
- type: aosp
  path: system/sepolicy/private/bpfloader.te (android-17.0.0_r1)
- type: aosp
  path: packages/modules/Connectivity/bpf/progs/netd.c (android-17.0.0_r1)
- type: aosp
  path: packages/modules/UprobeStats/daemon/core/config_resolver/guardrail.rs (android-17.0.0_r1)
- type: aosp
  path: packages/modules/UprobeStats/apex/Android.bp (android-17.0.0_r1)
- type: aosp
  path: packages/modules/UprobeStats/apex/UprobeStats-mainline.rc (android-17.0.0_r1)
- type: aosp
  path: packages/modules/UprobeStats/bpfloader/UprobeStatsBpfLoad.cpp (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/docs/data-sources/syscalls.md (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/protos/perfetto/config/ftrace/ftrace_config.proto (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/protos/perfetto/config/trace_config.proto (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/protos/perfetto/trace/ftrace/raw_syscalls.proto (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/src/traced/probes/ftrace/cpu_reader.cc (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/src/traced/probes/android_cpu_per_uid/android_cpu_per_uid_data_source.cc (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/src/traced/probes/common/android_cpu_per_uid_poller.cc (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/src/android_internal/cpu_time_in_state.cc (android-17.0.0_r1)
- type: aosp
  path: external/perfetto/protos/perfetto/trace/android/cpu_per_uid_data.proto (android-17.0.0_r1)
- type: aosp
  path: system/bpf/progs/include/bpf_timeinstate.h (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/core/java/com/android/internal/os/KernelCpuBpfTracking.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/services/gpuservice/GpuService.cpp (android-17.0.0_r1)
- type: aosp
  path: system/bpf/progs/include/bpf_cycleperuid.h (android-17.0.0_r1)
- type: aosp
  path: system/bpfprogs/locks/Android.bp (android-17.0.0_r1)
- type: aosp
  path: system/bpfprogs/locks/include/locks/bpf_lock_macros.h (android-17.0.0_r1)
- type: aosp
  path: system/bpf/loader/Android.bp (android-16.0.0_r1)
- type: aosp
  path: system/bpfprogs/Android.bp (android-16.0.0_r4)
- type: aosp
  path: system/bpf/loader/bpfloader.rs (android-16.0.0_r4)
- type: aosp
  path: system/bpfprogs/time_in_state.c (android-12.0.0_r1)
- type: aosp
  path: frameworks/native/services/gpuservice/bpfprogs/gpu_mem.c (android-12.0.0_r1)
- type: kernel
  path: include/linux/vmalloc.h (android17-6.18-2026-06_r6)
- type: kernel
  path: mm/vmalloc.c (android17-6.18-2026-06_r6)
- type: kernel
  path: fs/proc/stat.c (android17-6.18-2026-06_r6)
- type: kernel
  path: kernel/bpf/bpf_iter.c (android17-6.18-2026-06_r6)
- type: kernel
  path: Documentation/bpf/ringbuf.rst (android17-6.18-2026-06_r6)
- type: kernel
  path: tools/bpf/bpftool/Documentation/bpftool-link.rst (android17-6.18-2026-06_r6)
- type: official
  path: https://source.android.com/docs/core/data/ebpf-traffic-monitor
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: aosp
  path: external/perfetto/docs/data-sources/native-heap-profiler.md (android-17.0.0_r1)
- type: kernel
  path: Documentation/filesystems/proc.rst (android17-6.18-2026-06_r6)
- type: kernel
  path: kernel/bpf/inode.c (android17-6.18-2026-06_r6)
- type: kernel
  path: Documentation/scheduler/sched-ext.rst (android17-6.18-2026-06_r6)
- type: kernel
  path: kernel/locking/mutex.c (android17-6.18-2026-06_r6)
- type: aosp
  path: packages/modules/UprobeStats/src/Android.bp (android-15.0.0_r1)
- type: aosp
  path: packages/modules/UprobeStats/apex/Android.bp (android-16.0.0_r1)
- type: aosp
  path: packages/modules/adb/client/commandline.cpp (android-17.0.0_r1)
- type: aosp
  path: system/bpf/loader/bpfloader.rs
- type: aosp
  path: system/bpfprogs/timeInState.c
- type: aosp
  path: packages/modules/Connectivity/bpf/progs/
- type: aosp
  path: frameworks/native/services/gpuservice/bpfprogs/gpuMem.c
- type: aosp
  path: frameworks/native/services/gpuservice/gpuwork/bpfprogs/gpuWork.c
- type: aosp
  path: system/memory/libmeminfo/libmemevents/bpfprogs/bpfMemEvents.c
- type: aosp
  path: packages/modules/UprobeStats/README.md
- type: aosp
  path: packages/modules/UprobeStats/daemon/uprobestats.rs
- type: aosp
  path: packages/modules/UprobeStats/daemon/android/task.rs
- type: aosp
  path: packages/modules/UprobeStats/apex/UprobeStats-service-mainline.rc
- type: aosp
  path: external/perfetto/protos/perfetto/config/data_source_config.proto
- type: kernel
  path: kernel/common/include/trace/events/syscalls.h (android17-6.18-2026-06_r6)
- type: kernel
  path: kernel/common/kernel/sched/ext.c (android17-6.18-2026-06_r6)
- type: official
  path: https://docs.kernel.org/scheduler/sched-ext.html
- type: official
  path: https://source.android.com/docs/core/architecture/kernel/bpf
- type: research
  path: intake/research-feeds/2026-04-02-15-ch05-sched-ext-bpf-android.md
- type: research
  path: intake/research-feeds/2026-04-03-07-sched-ext-bpf-scheduler.md
- type: aosp
  path: system/core/rootdir/init.rc
- type: aosp
  path: packages/modules/Connectivity/bpf/loader/netbpfload.rc
- type: aosp
  path: packages/modules/Connectivity/bpf/loader/netbpfload.35rc
- type: aosp
  path: packages/modules/Connectivity/bpf/loader/NetBpfLoad.cpp
- type: aosp
  path: system/bpf/loader/Loader.cpp
- type: aosp
  path: system/bpf/loader/Android.bp
- type: aosp
  path: system/bpfprogs/Android.bp
- type: aosp
  path: system/bpf/loader/BpfLoader.cpp (android-15.0.0_r1)
- type: aosp
  path: system/bpfprogs/Android.bp (android-15.0.0_r1)
- type: aosp
  path: system/bpf/loader/bpfloader.rs (android-16.0.0_r1)
- type: aosp
  path: system/bpfprogs/Android.bp (android-16.0.0_r1)
- type: aosp
  path: frameworks/native/libs/cputimeinstate/cputimeinstate.cpp
- type: aosp
  path: frameworks/base/core/jni/com_android_internal_os_KernelCpuBpfTracking.cpp
- type: aosp
  path: frameworks/native/services/gpuservice/gpumem/GpuMem.cpp
- type: aosp
  path: frameworks/native/services/gpuservice/gpumem/include/gpumem/GpuMem.h
- type: aosp
  path: frameworks/native/services/gpuservice/tracing/GpuMemTracer.cpp
- type: aosp
  path: frameworks/native/services/gpuservice/tracing/include/tracing/GpuMemTracer.h
- type: kernel
  path: common/include/trace/events/{sched,power,gpu_mem}.h
- type: aosp
  path: system/bpfprogs/cyclePerUid.c
- type: aosp
  path: system/bpfprogs/dmabufIter.c
- type: aosp
  path: system/bpfprogs/kernelwakelockduration/kernelWakelockDuration.c
- type: aosp
  path: system/bpfprogs/locks/bpfLockContention.c
- type: aosp
  path: system/bpfprogs/locks/include/locks/bpf_lock_list.h
- type: aosp
  path: system/bpfprogs/kernelwakelockduration/Android.bp
- type: aosp
  path: system/bpfprogs/kernelwakelockduration/kernelWakelockDuration_test.cpp
- type: aosp
  path: system/bpfprogs/progs.aconfig
- type: aosp
  path: system/bpf/progs/include/bpf_kernelwakelockduration.h
- type: aosp
  path: frameworks/native/libs/cpucycleperuid/lib.rs
- type: aosp
  path: frameworks/native/libs/cpucycleperuid/Android.bp
- type: kernel
  path: kernel/bpf/dmabuf_iter.c
- type: kernel
  path: drivers/base/power/wakeup.c
- type: kernel
  path: include/trace/events/lock.h
- type: blog
  path: 'intake/daily-info/2026-07-01.md #27-30, #34'
tags:
  - ebpf
  - bpf
  - observability
  - tracing
  - sched-ext
  - kernel
  - bpfloader
  - uprobestats
related_chapters:
- '15.2'
- '14.1'
- '5.1'
- '1.8'
- '14.6'
- '19.3'
- '26.14'
- '5.2'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch15-other-tools/23-ebpf-performance-analysis.md
- src/part3-tools/ch15-other-tools/24-ebpf-bpfloader-architecture.md
- src/part3-tools/ch15-other-tools/25-android17-ebpf-observability-matrix.md
---

# Android eBPF 架构与性能观测

Android 已经把 BPF 用在系统记账和诊断上，这些程序就是本文要看清的对象。eBPF（extended Berkeley Packet Filter，内核源码通常仍简称 BPF）让一段程序在内核事件发生时执行，在调度、系统调用、网络、内存和用户态函数等位置采集上下文，再通过 map、ring buffer 或 perf buffer 把结果交给用户态。前提是这段程序先通过 verifier（验证器）的检查——加载阶段，verifier 会拒绝越界访问、终止性得不到证明的控制流这类不安全代码。

map 是内核提供、可由获授权用户态访问的数据对象：HASH、ARRAY 等常见类型提供键值访问；RINGBUF 等类型则有专用接口，lookup/update/delete 这三个操作只在部分 map 类型上可用。BPF ring buffer 通常让多个 CPU 写入同一个环形队列，perf buffer 一般按 CPU 分流；两者在空间不足时都可能丢事件，顺序与合并方式也不同。

> 源码基线：平台 Android 17 / API 37 / AOSP `android-17.0.0_r1`；内核 Android common tag `android17-6.18-2026-06_r6`。Android common 是 Android 使用的公共内核代码线，与某台设备最终交付的 vendor kernel 是两回事。

通用加载能力没有向普通应用开放。本文讨论平台开发、系统调试和工具选择，读者定位是平台与系统工程师。

我们读源码时先分清平台版本、设备内核和产品配置：平台仓库里有某个程序，只说明源码里有它，每台设备是否加载要看产品配置。内核仓库里有某项能力，量产设备也未必打开了对应的 Kconfig 编译开关。

比如，`/sys/fs/bpf` 里已经有了 `gpuMem` 的 map，为什么 `dumpsys gpu --gpumem` 还是看不到数据？bpfloader 负责加载和固定对象，GpuService 还得把程序附加到对应的 hook（触发点），GPU 驱动也得发出事件。排查时，我们可以沿着这条路径逐步确认。

## Hook 点、Map 与性能观测场景

### 先确认自己处在哪个权限层

同一段 BPF C 代码放在 AOSP 系统组件、root 调试环境和普通应用里，能加载、附加和读取到哪一步完全不同，所以我们在 Android 上讨论 eBPF 时先把权限前提说清楚。这一节从一个具体问题出发：面对一个性能问题，eBPF 用不用得上、该挂在哪个 hook 点、数据以什么形态从 map 取出来。这里的 platform 指 Android 平台代码，vendor 指设备厂商随系统镜像交付的代码。

| 使用层级 | 能做什么 | 常见入口 | 约束 |
|---|---|---|---|
| AOSP 平台或 vendor 组件 | 随系统构建 BPF 对象，由相应 loader 加载和 pin；程序可由 loader 自动附加，也可由消费端稍后附加 | <code>system/<wbr>bpf</code>、<code>system/<wbr>bpfprogs</code>、Connectivity、GPU Service | 需要产品构建、SELinux、UID/GID、内核版本和程序元数据配合 |
| userdebug / eng / root 设备 | 检查已 pin 的对象，使用内核工具做受控实验 | <code>bpftool</code>、tracefs、内核自带示例 | 量产 user build 往往缺少权限或工具，结果不能直接代表应用可部署能力 |
| 普通应用 | 读取公开 API 暴露的数据，或使用获准的系统分析工具 | Perfetto、simpleperf、Android Studio Profiler、ProfilingManager（API 35 起，请求受限流约束，不保证返回采样数据） | 不能自行执行 <code>BPF_<wbr>PROG_<wbr>LOAD</code>、附加任意 kprobe/uprobe，也不能遍历系统 BPF map |

这张表里有几个词会一路用到：loader 是把 BPF 对象送进内核的用户态加载器；pin（固定）是把程序、map 或 link 固定在 BPF 文件系统 bpffs 中，让其他进程能通过 `/sys/fs/bpf` 路径找到它。SELinux 再按安全域限制谁能操作这些对象，UID/GID 则用于传统的所有者和组权限。

表里的 `userdebug`、`eng` 和量产 `user` 是三种构建类型；root 表示取得超级用户权限，和构建类型是两个维度。tracefs（内核跟踪事件文件系统）暴露 tracepoint、ftrace（Linux 内核跟踪框架）的控制项和事件格式，`bpftool` 则是查看与管理 BPF 对象的内核配套工具。

我们做应用性能排查通常从 Perfetto 或 simpleperf 开始：前者记录系统时间线，后者采样 CPU 函数与硬件性能事件。只有现有数据源回答不了问题，并且手里有系统镜像、模块接入点或受控 root 环境时，才需要编写新的 BPF 程序。`BPF_PROG_LOAD` 是向内核加载 BPF 程序的 syscall（系统调用）命令，普通应用被权限与 SELinux 策略挡在这条路径之外。

### 加载与取数链路

一项 BPF 观测能力要经过构建、加载、附加和消费四段，数据才走得到我们手里。下面的图先标出各段各自的职责：attach（附加）是把程序绑定到 tracepoint、函数或网络 hook；consumer（消费者）是读取 map 或事件缓冲区的用户态组件。

<!-- gracker-diagram: ch15-16-02-load-pin-attach-consume -->
![从对象到观测结果的四个阶段](../../assets/diagrams/ch15/ch15-16-02-load-pin-attach-consume.png)

图：pin 保留对象引用。验证通过后，还要分别确认程序是否已附加、事件是否触发、用户态是否读到了数据。探针开销需要实测，写入 Perfetto 也需要消费者。

图中的 `.o` 或 `.bpf` 是包含 BPF 字节码、map 定义和附加元数据的 ELF 对象。Perfetto producer 是向 Perfetto 注册 data source、往 trace 里写 trace packet（序列化 trace 记录）的数据生产进程或库。

验证器还会检查指针访问、栈使用和 helper（内核向 BPF 程序开放的受限函数）调用。验证通过说明程序满足内核约束；接下来还要我们另行确认两件事：采样方案是否足够低开销，用户态是否有权限读取结果。

#### bpfloader 做了什么

我们先看平台侧的入口：`platform/system/bpf` 以 Rust 入口加载平台 libbpf 对象，libbpf 是 Linux 的 BPF 用户态加载库，Android 这里通过 Rust 绑定 `libbpf_rs` 使用它。`load_libbpf_progs()` 遍历内置文件描述，逐个打开对象、创建 map、加载程序，并按元数据设置 pin 路径、所有者和权限。descriptor 还可以声明内核版本范围、构建类型限制以及是否自动附加，这些条件以 Android loader 的注册清单为准，判断某个对象会不会被加载，查的是清单。

Rust 路径执行完成后，入口会创建 vendor pin 目录并调用 `vendorBpfLoader()`。这个函数来自旧 C++ loader，负责的是为兼容旧接入方式而保留的 vendor BPF 对象。

两条路径都属于启动期的特权加载流程，`/sys/fs/bpf` 下的名称由对象前缀和元数据决定，各版本的命名格式未必一致。进程划分、对象清单和权限规则的完整展开放在后文《bpfloader、对象组织与权限》。把一个 `.o` 文件 push 到设备后通常还加载不起来，系统侧还要准备构建规则、SELinux 规则、loader 清单、map 权限和兼容性声明。

#### 已内置的几类程序

下表列出 `android-17.0.0_r1` 源码中有代表性的程序。设备能否看到相应 map 或事件，还取决于 loader 条件、内核 tracepoint 和厂商实现。

| 组件 | 附加位置或数据来源 | 输出 | 消费者或用途 |
|---|---|---|---|
| <code>time<wbr>In<wbr>State.<wbr>bpf</code> | <code>sched_<wbr>switch</code>、<code>cpu_<wbr>frequency</code>、<code>sched_<wbr>process_<wbr>free</code> | UID 的频点累计时间，以及受跟踪 TGID 按任务聚合键统计的时间等 map | 电量与 CPU 时间记账 |
| <code>gpu<wbr>Mem.<wbr>bpf</code> | <code>gpu_<wbr>mem/<wbr>gpu_<wbr>mem_<wbr>total</code> | 以 GPU ID 和 PID 组合键记录的 GPU 内存 | GPU Service |
| <code>gpu<wbr>Work.<wbr>bpf</code> | <code>power/<wbr>gpu_<wbr>work_<wbr>period</code> | 按 GPU ID 与 UID 聚合的 active/inactive 时间 map | GPU 能耗与工作量统计 |
| <code>bpf<wbr>Mem<wbr>Events.<wbr>bpf</code> | OOM、直接回收、kswapd、vendor LMK 等事件（vendor LMK 程序要求内核 6.1 及以上） | 分别面向 AMS、lmkd 的 ring buffer | 内存压力诊断和策略 |
| Connectivity BPF | cgroup、socket、traffic-control（tc）等网络 hook | 按 UID、tag、接口等维度的流量和策略 map | netd、NetworkStats、Connectivity |
| UprobeStats | 用户态 ELF 文件偏移对应的 uprobe | ring buffer、StatsD atom、bridge event | 受 statsd 配置控制的系统诊断 |

表里的术语我们顺着数据流向串一遍。timeInState 统计的 UID 是 Android/Linux 用来标识用户或应用身份的整数，进程级的 TGID 是 Linux 线程组 ID，通常对应用户看到的进程 ID。Connectivity 挂钩的 cgroup 是把进程分组并施加资源策略的内核机制，socket 是网络端点，tc 是 Linux 流量控制层。bpfMemEvents 面向的 AMS 指 ActivityManagerService，lmkd 是 Android 的低内存终止守护进程，kswapd 是内核后台页面回收线程，OOM/LMK 分别指内核内存耗尽与 Android 低内存终止流程。

输出侧，StatsD atom 是 statsd 接收的结构化指标记录。bridge event 则经 UprobeStats 的 Binder 桥接服务送往有权限的 framework 消费者，这里的 framework 是承载系统 Java API 与系统服务的 Android 框架层。

`timeInState.bpf` 在任务切换时更新 map，按 UID 和频点累计 CPU 运行时间。要看某个线程从唤醒到上 CPU 等了多久，我们通常用 Perfetto 采集 ftrace 的 `sched_waking`、`sched_switch` 等事件，按时间顺序还原线程状态。

### Attach 点决定了 `ctx` 的结构

选好 attach 点之后就要读 `ctx`：它是内核传给探针的上下文指针，布局随 attach 点变化——参数怎么取，由 ELF section（对象文件分区）名称、程序类型和目标事件共同决定。我们要特别注意，代码能通过 C 编译，运行时布局仍可能对不上。

| 附加方式 | section 示例 | <code>ctx</code> 的含义 | 适用场景 |
|---|---|---|---|
| 常规 tracepoint | <code>tracepoint/<wbr>raw_<wbr>syscalls/<wbr>sys_<wbr>enter</code> | 目标 tracepoint 的生成结构；该事件常见为 <code>trace_<wbr>event_<wbr>raw_<wbr>sys_<wbr>enter</code>，包含 <code>id</code> 和 <code>args[6]</code> | 需要稳定事件字段，接受 tracepoint 数据准备开销 |
| raw tracepoint | <code>raw_<wbr>tracepoint/<wbr>sys_<wbr>enter</code> | <code>bpf_<wbr>raw_<wbr>tracepoint_<wbr>args</code>；元素对应内核 tracepoint 原始原型 | 需要更低层的原始参数，代码必须理解该 tracepoint 的内核原型 |
| kprobe / kretprobe | <code>kprobe/<wbr>vmalloc_<wbr>noprof</code>、<code>kretprobe/<wbr>vmalloc_<wbr>noprof</code> | <code>pt_<wbr>regs</code>，入口参数和返回值按目标架构 ABI 读取 | 内核函数级实验；符号、内联和版本变化都会影响稳定性 |
| uprobe / uretprobe | 由用户态二进制、偏移和 perf event 建立 | <code>pt_<wbr>regs</code>，参数按用户态 ABI 读取 | native 函数入口/返回；需正确换算 ELF 文件偏移并跟踪二进制版本 |
| cgroup / socket / tc | 由具体 BPF program type 定义 | socket buffer、socket、cgroup 等专用上下文 | Android 网络统计和策略 |

表中反复出现的 `pt_regs` 是内核保存寄存器现场的结构，参数和返回值放在哪些寄存器或栈位置，由 ABI（application binary interface）规定。这几种附加方式里，tracepoint 是内核显式定义的事件接口，kprobe/uprobe 则分别在内核函数和用户态二进制位置放置动态探针；perf event（性能计数事件）是 Linux 性能事件接口，uprobe 可借它完成附加。

#### `raw_syscalls/sys_enter` 的两种读法

内核在 `include/trace/events/syscalls.h` 中把 `sys_enter` tracepoint 定义为两个原始参数：`struct pt_regs *regs` 和 syscall ID。常规 tracepoint 路径会进一步生成带 `id` 与 `args[6]` 的事件记录。

因此：

- `tracepoint/raw_syscalls/sys_enter` 可按生成的 tracepoint 结构读取 `id` 与 `args`；
- `raw_tracepoint/sys_enter` 的 `ctx->args[0]` 是 `pt_regs` 指针，`ctx->args[1]` 才是 syscall ID；
- 把 `SEC("tp/raw_syscalls/sys_enter")` 与 `bpf_raw_tracepoint_args` 拼在一起，会把两种 ABI 混成一段代码；
- raw tracepoint（原始跟踪点）中的 syscall 参数藏在寄存器上下文里，读取方式与 CPU 架构有关。

`vmlinux.h` 是从内核的 BTF（BPF Type Format，内核类型信息格式）生成的 C 头文件。CO-RE 的目标是一次编译，在多个兼容内核上运行。加载时，libbpf 对照目标内核的 BTF 调整字段偏移。下面的片段只展示常规 tracepoint 的字段关系，完整的头文件、CO-RE 处理和 Android 构建规则仍要由所在模块补齐。

```c
struct syscall_key {
    __u32 tgid;
    __u32 syscall_id;
};

struct {
    __uint(type, BPF_MAP_TYPE_HASH);
    __uint(max_entries, 1024);
    __type(key, struct syscall_key);
    __type(value, __u64);
} syscall_counts SEC(".maps");

const volatile __u32 target_tgid = 0;

SEC("tracepoint/raw_syscalls/sys_enter")
int count_syscalls(struct trace_event_raw_sys_enter *ctx)
{
    __u64 pid_tgid = bpf_get_current_pid_tgid();
    __u32 tgid = pid_tgid >> 32;
    __u64 initial = 1;
    __u64 *count;
    struct syscall_key key = {
        .tgid = tgid,
        .syscall_id = (__u32)ctx->id,
    };

    if (target_tgid && target_tgid != tgid)
        return 0;

    count = bpf_map_lookup_elem(&syscall_counts, &key);
    if (count)
        __sync_fetch_and_add(count, 1);
    else
        bpf_map_update_elem(&syscall_counts, &key, &initial, BPF_NOEXIST);

    return 0;
}
```

这里把上 32 位命名为 `tgid`。需要当前线程时，我们应把返回值截断到低 32 位并命名为 `tid`。Linux 用户态常把 TGID 叫作进程 ID，把 TID 叫作线程 ID。若把 `bpf_get_current_pid_tgid() >> 32` 笼统命名为 `pid`，后续做线程级关联时容易用错。

这段计数器只适合教学。HASH map（哈希表）最多容纳 1024 个 key，容量耗尽后新组合不会被记录。`BPF_NOEXIST` 表示仅当 key 尚不存在时才插入。两个 CPU 第一次同时遇到同一个 key 时，可能都先查到空值，随后只有一个插入成功，另一次事件没有补加。生产实现应检查更新返回值，并设计可接受的容量、并发与淘汰策略。

#### kprobe 与 kretprobe 的上下文保存

在本文的 6.18 内核里，`vmalloc()` 是宏，展开后调用 `vmalloc_noprof(unsigned long size)`。我们要把分配大小和返回的指针配对，先核对设备内核是否保留了这个函数符号、是否允许附加。kprobe 在入口按目标架构的 ABI 读取 `size`，连同时间戳一起按 TID 存进临时 map；kretprobe 在返回点读取返回值时，再取出并删除对应的入口记录。参数要放在入口存，是因为返回时的寄存器不保证还保留着入口参数。

这类程序还要处理几种特殊情况：

- 同一线程可能发生嵌套调用，单值 map 会覆盖上一层；
- 函数可能被内联、换名或改成只做转发的包装函数，kprobe 名称不属于稳定 Android API；
- `pt_regs` 的取参宏依赖目标架构；
- 入口有记录、返回点丢事件时，临时 map 会残留；
- 量产设备可能禁止这类 attach 操作。

对内存问题，我们先检查平台已有的 OOM、vmscan（内核页面回收事件）、LMK、dma-buf、GPU memory 和 allocator 数据源。只有问题落在一个没有稳定 tracepoint 的内核函数里，才考虑 kprobe。

#### uprobe 的 ELF 偏移与运行时

uprobe 附加的是 ELF 文件偏移，不直接识别源码函数名。ELF 是 Linux/Android 原生可执行文件和共享库使用的格式。调试脚本通常先用 ELF 符号把函数名换算成文件偏移，再通过 `perf_event_open` 建立探针。ASLR（address space layout randomization，地址空间布局随机化）会随机化运行时虚拟地址，但同一文件版本的 uprobe 文件偏移保持不变；我们只有从运行时地址反推文件偏移时，才需要扣除映射基址并处理 ELF segment（文件内可加载区段）的映射。

Android 系统进程还会遇到更多变量：stripped symbol（发布产物移除了部分符号），APEX（可独立更新的系统模块封装）的模块更新会替换路径与版本，native bridge（跨指令集运行 native 代码的兼容层）让 native 代码跨指令集运行。ART（Android Runtime）的 AOT（ahead-of-time）/JIT（just-in-time）代码地址也会变化——AOT 在运行前编译，JIT 在运行时编译，后者生成的代码不一定对应稳定 ELF 偏移。

Android 17 的 UprobeStats 把这套受控 instrumentation（插桩，即在不修改目标二进制的情况下增加观测点）流程封装好了：statsd 通过 Subscription（订阅配置）下发任务，任务描述目标进程、探针和运行时长。守护进程解析目标方法对应的 ELF 偏移，建立 perf event，附加模块自带的 BPF 程序并轮询 ring buffer。

UprobeStats 还会检查允许插桩的方法、配置限制和同时使用同一 map 的任务冲突。结果可以写成 StatsD atom；需要 Android framework 上下文的复杂事件，则经 `UprobeStatsBridgeService` 转交给有权限的应用。

Android 17 的守护进程先判断平台 SDK 版本。API 37 上，`handle_tasks()` 注册按需启动的 Binder 服务 `uprobestats_service`，任务活动期间由 `LazyServiceGuard` 保持进程存活。兼容低于 API 37 的平台时，才从 `/data/misc/uprobestats-configs/config` 读取配置。

判断设备能否按需拉起服务，我们还要看 APEX 打包了哪份 init 配置。`RELEASE_UPROBESTATS_SERVICE` 开启时，`UprobeStats-service-mainline.rc` 声明了 `interface aidl uprobestats_service`，并配置 `SYS_ADMIN` 和 `PERFMON` 两项 Linux capability（可单独授予的特权）；默认的 `UprobeStats-mainline.rc` 则没有这条接口声明，只配置 `SYS_ADMIN`。两份配置都有 `disabled` 和 `oneshot`，表示服务不随 class 自动启动、退出后不自动重启。桥接服务所需的类路径组件，另由 `RELEASE_UPROBESTATS_BRIDGE_SERVICE` 控制。

UprobeStats 面向平台控制的系统诊断，第三方应用拿不到任意插桩能力。量产 user build 的 guardrail 默认按完整方法名的允许前缀检查，但指定的 `prog_Accessibility_uprobe_dispatch_gesture` 程序会走一条提前返回允许的分支，所以方法白名单并不逐一覆盖所有探针。该 tag 的函数注释把 user 条件写反，判断应以 `if !is_user_build { return Ok(true) }` 等实际控制流为准。即使方法检查放行，具体探针仍受功能开关、守护进程的 UID/GID、SELinux 和 capability 限制。

<!-- gracker-diagram: ch15-16-06-uprobestats-task-lifecycle -->
![UprobeStats 从订阅到回收](../../assets/diagrams/ch15/ch15-16-06-uprobestats-task-lifecycle.png)

图：从订阅、冲突检查到附加、轮询和清理。API 37 上要分别核对守护进程的 Binder 入口和 APEX 配置；任务运行期间，活动任务持有的 guard 阻止服务因空闲退出。

### 五类常见问题该怎样选观测点

选观测点时，我们按问题类型来定：每类先看平台已有的数据源能回答什么，再判断要不要写新的 BPF 程序。

#### CPU 时间与调度延迟

`timeInState.bpf` 适合系统做累计记账，问题通常是“某 UID 在各频率上累计运行了多久”。它监听 `sched_switch`，根据当前 CPU 和频率更新 map；CPU 频率变化时，`cpu_frequency` 事件会更新频率索引。

我们要回答的若是线程为何晚被调度、runnable（已经可以运行、正在等待 CPU）状态持续了多久，则应采集 Perfetto 的 `sched_switch`、`sched_waking`、`sched_wakeup` 等 ftrace 事件。时间线保留事件顺序和线程状态，更适合定位抢占、CPU 饱和、优先级与 affinity 问题。affinity 是限制线程可在哪些 CPU 上运行的亲和性掩码。

`/proc/stat` 的 `cpu` 行给出整机累计时间，`cpuN` 行按 CPU 分列，时间单位是 `USER_HZ` 的一个节拍，轮询间隔由采集方决定。两次读数之差告诉我们的是这段时间各类 CPU 时间增加了多少，读得再频繁也是这个粒度；某个线程何时被唤醒、何时上 CPU，要回到上面那组调度事件的时间线里看。

#### 系统调用频率与耗时

在允许采集的 `userdebug` 设备上，我们可以用 Perfetto 的 `raw_syscalls/sys_enter` 和 `raw_syscalls/sys_exit` 查看某段操作发起了哪些系统调用；换到量产 `user` 构建，这两个事件就未必可用了。需要长期按进程和 syscall ID 聚合、而完整事件流的数据量又大到不可接受时，再考虑用特权 BPF 程序在内核里过滤和计数。

系统调用延迟必须关联 enter 与 exit，关联键至少要包含 TID。线程退出、信号打断、嵌套与重入、map 容量和丢事件都要纳入设计。对所有进程采集六个参数再送入 ring buffer，通常会制造大量无用数据；应尽量在内核侧按 TGID、UID、cgroup 或 syscall ID 过滤。

#### GPU 内存

`gpuMem.bpf` 挂在 `gpu_mem/gpu_mem_total` tracepoint。map 的 64 位键由 GPU ID 放在高 32 位、PID 放在低 32 位，值是该组合的总字节数；事件报告 size 为 0 时删除对应键。

我们使用这项数据前要确认两个前提：

1. GPU 驱动必须发出 `gpu_mem_total` tracepoint；
2. 该数值代表驱动报告的 GPU 内存总量，与 SurfaceFlinger layer 大小、进程 PSS（Proportional Set Size）、某次渲染的瞬时分配是不同的量。PSS 按共享进程数折算共享内存，是进程内存统计中的常用指标。

如果要分析帧问题，应把 GPU memory、BufferQueue、FrameTimeline、GPU work period 和进程生命周期放在同一时间范围里看。BufferQueue 是生产者与显示消费者传递图形缓冲的队列；FrameTimeline 记录帧从应用到合成显示的时序。单独一条 memory counter（随时间变化的数值轨道）曲线证明不了卡顿因果。

#### 网络流量与策略

Android 的网络 BPF 由 Connectivity 与 netd 体系管理。netd 是系统网络守护进程；NetworkStats 是 framework 使用的按 UID、网络类型等维度统计流量的数据接口。BPF 程序可以在 cgroup、socket 和 traffic-control 等位置统计 UID/tag 流量或执行策略，用户态服务读取 pinned map 后形成上层数据。

这套设施面向系统侧的计费与策略，留给应用的是另一条路：看请求时序用网络库事件、Perfetto 已开放的数据源或受控代理。轮到我们做系统侧的计费与策略排查时，再核对 Connectivity BPF 对象、map 和对应服务。

#### 内存压力与分配异常

平台已内置面向 OOM、回收、LMK、dma-buf、GPU memory 和锁竞争等方向的 BPF 程序或 tracepoint。dma-buf 是内核在驱动和进程之间共享缓冲区的机制，图形与相机链路经常使用。排查路径可以按问题层级选择：

| 现象 | 优先数据 |
|---|---|
| 应用 Java/Kotlin 堆增长 | Java heap dump、Android Studio allocation tracking/sampling |
| native heap 增长 | heapprofd、malloc debug；可重编译目标时评估 LeakSanitizer |
| 系统内存压力、回收和 LMK | Perfetto memory/ftrace、lmkd/AMS 事件、<code>bpf<wbr>Mem<wbr>Events</code> 平台数据 |
| dma-buf 或图形缓冲增长 | dma-buf 统计、GPU memory、SurfaceFlinger/BufferQueue |
| 某个内核函数疑似泄漏 | 受控设备上的 tracepoint；没有稳定事件时再评估 kprobe |

heap dump 是堆对象与引用关系的快照，allocation tracking/sampling 记录对象分配。排查 native 堆时，heapprofd 要求 Android 10 及以上；量产 `user` 构建只允许分析声明了 `debuggable` 或 `profileable` 的应用，目标不符合条件时可能得到空结果，`userdebug` 默认也排除部分关键服务。排查旧设备时我们还要看对应版本的已知问题，例如 Android 10 不支持 x86/x86_64，Android 10 和 11 在 64 位设备上不支持 32 位目标。malloc debug 与 LeakSanitizer（LSan）各有调试或插桩要求。

eBPF 擅长在事件发生时按条件计数；对象所有权要我们另外从分配与释放配对、进程生命周期和上层资源语义里推导，泄漏结论也就靠这几项来证明。

### 与 Perfetto 的关系

要看这个 tag 的 Perfetto 有哪些数据源能用，我们先看 `DataSourceConfig` 里的配置字段，再看设备上的 producer 注册了哪些数据源：

- `linux.ftrace` 对应 `ftrace_config`；
- `linux.perf` 对应 `perf_event_config`；
- 这个 tag 的 `DataSourceConfig` 没有 `ebpf_config` 字段，`traced_probes` 的内置清单里也没有通用的 `linux.ebpf` 数据源。

下面的配置适用于允许采集系统调用的 `userdebug` 设备。它使用 `linux.ftrace`，不需要另写 BPF 程序。若只排查线程调度，删掉两行 `raw_syscalls` 即可。

```protobuf
buffers {
  size_kb: 32768
  fill_policy: RING_BUFFER
}
data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      ftrace_events: "raw_syscalls/sys_enter"
      ftrace_events: "raw_syscalls/sys_exit"
      atrace_apps: "com.example.app"
    }
  }
}
duration_ms: 10000
```

这份配置请求采集 10 秒。`atrace_apps` 只请求启用 `com.example.app` 的应用侧标记，`sched` 和 `raw_syscalls` 事件仍来自全系统，所以要看目标进程，采集后再按进程和线程筛选。`RING_BUFFER` 写满时新数据会覆盖旧数据；若时间线缺了一段，先缩短采集窗口、减少事件，再检查采集权限和数据丢失情况。

分享 trace 前我们要检查系统调用参数和返回值。[系统调用文档](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/syscalls.md#3)限定 Android 端使用 `userdebug`，但其中“只记录调用号”的说明与同一 tag 的 [`CpuReader` 实现](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/ftrace/cpu_reader.cc#1023) 不符：事件格式匹配时，`ParseSysEnter()` 会写入 6 个参数槽的数值，`ParseSysExit()` 会写入返回值。UI 只显示调用名，所以只凭界面，还判断不了 trace 里有没有这些字段。

BPF map 或 ring buffer 不会自动出现在 Perfetto UI。若自研平台 BPF 程序需要进入 trace，用户态消费者还要完成一段桥接：

1. 读取 map 或轮询 ring buffer；
2. 保存内核时间戳、CPU、TGID/TID 和事件字段；
3. 通过自定义 Perfetto data source（负责产出某类 trace 数据的组件）或 TrackEvent SDK 写入 trace packet；
4. 定义稳定的 track、counter 或 slice 语义；
5. 统计读取失败、ring buffer 满和用户态处理不及时造成的丢失。

track 是 Perfetto 中承载一组相关事件的轨道；counter 表示随时间变化的数值，slice 表示有开始与结束的时间区间。trace schema 则约定 packet 字段、单位和关联方式，保证生产者与分析查询理解一致。

写入 StatsD 与写入 Perfetto 是两条不同的路：StatsD 适合聚合 atom 和设备侧指标，Perfetto 适合保留时间线。UprobeStats 可以上报 StatsD，那是该模块自己实现的消费链路；其他 BPF 程序未必有同样的现成集成。

### BPF 探针的开销评估

把探针挂在 `sched_switch` 上，每次切换都要执行它。我们评估开销时，除了事件频率，还要看执行了多少条指令、调用了哪些 helper、用了哪种 map，以及锁竞争、跨 CPU 通信、栈回溯和输出量；换设备或换观测点后，原先测得的开销就未必还能直接沿用。

评估一项探针时，应记录以下数据：

- 每秒触发次数，以及峰值而非只有平均值；
- 每次执行的 map lookup/update 次数；
- ring buffer 预留失败或 perf buffer 丢失计数；
- map 的最大条目数、淘汰策略和实际占用；
- 用户态消费者的 CPU 时间、唤醒频率和积压；
- 在同一负载下开启与关闭探针，比较目标指标和整机功耗的 A/B 差异；
- verifier 日志、程序 JIT 状态和 attach 失败原因。

JIT 会把 BPF 字节码编译为目标 CPU 的机器码；设备是否启用、程序是否成功 JIT，都应以运行时状态为准。

BPF ring buffer 空间不足时，`bpf_ringbuf_reserve()` 会直接失败，不会阻塞等消费者。在不可屏蔽中断（NMI）上下文中，即使还有空间，也可能因拿不到锁而失败。程序要检查返回值、记录失败次数；否则用户态只能看到部分事件，enter/exit 配对、延迟分布和对象生命周期分析都会受影响。

还有三类常见放大器：

- 在 `sched_switch`、syscall 或网络包等高频事件上输出每条记录；
- 对每个事件抓用户栈或内核栈；
- 使用全局热点 key，让多个 CPU 竞争同一个 map 条目。

减负手段包括尽早按 UID/TGID/cgroup 过滤、内核侧聚合、按 CPU map、有限采样和短采集窗口。优化以后仍需重新做 A/B 测量。

### sched_ext（也简称 SCX）的启用条件

看 sched_ext 时，我们要把内核能力和设备上的实际启用分开：`android17-6.18-2026-06_r6` 包含 `kernel/sched/ext.c` 和 `tools/sched_ext` 示例，sched_ext 允许 BPF 程序实现 `sched_ext_ops`，在运行时提供一套调度策略。`sched_ext_ops` 通过 BPF struct_ops 机制把一组调度回调注册给内核。它属于调度器扩展框架，与前文只做观测和记账的 BPF 程序用途不同。

启用 sched_ext 至少要满足：

- 内核编译时打开 `CONFIG_SCHED_CLASS_EXT` 及相关 BPF 配置；
- 用户态 loader 成功加载并附加一套 scheduler ops；
- verifier、struct_ops 注册和运行时检查都通过；
- 产品策略允许该调度器运行。

当没有 BPF scheduler 加载时，系统仍由常规调度类工作。sched_ext 调度器发生错误或 runnable 任务长期停滞时，内核会中止它，并把相关任务交回 fair-class scheduler（Linux 的普通分时调度类）。是否接管所有普通任务还取决于 `SCX_OPS_SWITCH_PARTIAL`：开启 partial 时只接管 `SCHED_EXT` 任务；未开启时还接管 `SCHED_NORMAL`、`SCHED_BATCH` 和 `SCHED_IDLE`，RT/DL 等其他调度类另有规则。支持该接口的调试环境可从这些节点检查状态：

```text
/sys/kernel/sched_ext/state
/sys/kernel/sched_ext/root/ops
/sys/kernel/sched_ext/enable_seq
```

`enable_seq` 记录本次开机以来调度器成功启用的次数，它大于零，只说明曾经启用过。我们要判断采样当时谁在调度，先读 `state`，处于 `enabled` 时再看 `root/ops` 给出的调度器名称；平台 bpfloader 的完成属性和这件事是两回事。

sched_ext 的接口也有版本限制。该内核 tag 的官方文档明确说明，`sched_ext_ops` 回调、常量和 `scx_bpf_*` kfunc（供 BPF 调用的内核函数）均无跨内核版本的稳定性保证，可能不经预告改变。所以迁移调度器时，我们要按目标内核重新核对这些接口，`CONFIG_SCHED_CLASS_EXT` 已开启只是第一步。

### 版本演进的三条时间线

版本历史能帮我们找到对应版本的源码，但平台、Mainline 和内核是三条时间线，要分开看。

| Android 版本 | 可确认的方向 | 阅读时的边界 |
|---|---|---|
| Android 9 | 首发搭载 Android 9 且内核为 4.9 及以上的设备，网络流量记账要求使用 eBPF | 对具备内核支持、从旧版升级到 Android 9 的设备，官方建议迁移。旧的 <code>xt_<wbr>qtaguid</code> 仍处于过渡期，面向 API 28 及以上的应用已不能直接读它的 proc 文件 |
| Android 12 | 该版本源码已有 CPU time-in-state 和 GPU memory 记账程序 | 是否加载仍取决于设备内核和产品配置 |
| Android 15–16 | Android 15 tag 中可见 UprobeStats 系统二进制；Android 16 tag 中可见独立的 UprobeStats APEX，以及 Rust 平台 loader；平台 BPF 程序继续扩展 | Android 16 首版的 UprobeStats APEX 由 <code>RELEASE_<wbr>UPROBESTATS_<wbr>MODULE</code> 构建开关控制；模块版本与平台发布分开核对，不能据源码存在推断产品已启用 |
| Android 17 / API 37 | 正式 tag 中可见 Rust 平台 loader、legacy vendor loader、UprobeStats 的 lazy Binder 分支，以及 CPU time-in-state、GPU memory/work、memory events 等对象 | 结论锚定 <code>android-17.<wbr>0.<wbr>0_<wbr>r1</code>，不拿 main 分支代替 release tag |
| Android common 6.18 | sched_ext、ring buffer、BTF/CO-RE 等内核能力继续演进 | 内核 tag 不能代替设备 Kconfig 和 vendor kernel 验证 |

Mainline 是 Android 可通过模块更新独立发布部分系统组件的机制，OTA 则通常指整机系统更新。GKI（Generic Kernel Image）是 Android 的通用内核镜像方案，但设备仍可能带不同内核分支、模块和 vendor 改动。

若一台设备运行的 GKI 基线不同，或厂商移除了某个 tracepoint，平台源码里的 attach 方案就可能行不通。所以我们记录问题时应同时写下 build fingerprint（唯一标识系统构建的字符串）、API level、`uname -r` 输出、内核 config 来源和目标 tracepoint 是否存在。

### 一套可执行的选择顺序

遇到性能问题时，我们可以按下面的顺序缩小工具范围：

1. 写清要测的是累计量、时间线、采样热点，还是一次事件的参数。
2. 检查 Perfetto、simpleperf、heapprofd、系统 `dumpsys` 和平台现有 BPF map 是否已经提供答案。
3. 核对权限：普通应用、系统应用、root 调试还是自有系统镜像。
4. 核对目标设备的内核版本和 Kconfig，检查所需的 tracefs 事件和 BTF 是否可用。单看 Android API level 不足以判断内核支持哪些功能。
5. 优先选稳定 tracepoint；没有合适事件时，再评估 kprobe 或 uprobe 的版本成本。
6. 在内核侧设置最窄过滤条件和有界 map，显式记录丢事件。
7. 用已知负载验证字段语义，再做探针开关 A/B。
8. 若数据需要进入 Perfetto，单独设计用户态消费者和 trace schema。

`dumpsys` 用来导出 Android 系统服务的当前状态。BTF 可供 verifier、调试工具和 CO-RE 重定位使用；目标设备没有 BTF 时，我们要改用与目标内核匹配的头文件或其他兼容方案，CO-RE 是否生效要按目标设备确认。

工具之间的分工可以概括为：

| 问题 | 优先工具 | eBPF 介入条件 |
|---|---|---|
| UI 卡顿和跨进程时序 | Perfetto | 已有 ftrace/atrace 缺少某个内核上下文 |
| CPU 函数热点、PMU 事件 | simpleperf | 需要在特定内核事件上按条件聚合 |
| Java/Kotlin heap | heap dump、allocation tracking/sampling | 需要关联内核回收、OOM 或系统级缓冲 |
| native heap | heapprofd、malloc debug、LSan | 需要关联内核回收、OOM 或系统级缓冲 |
| 网络请求时序 | 应用网络埋点、Perfetto | 系统网络统计或策略本身有问题 |
| 平台长期轻量记账 | 已有系统 BPF map | 自有系统组件有明确且稳定的新指标 |

CPU 的 PMU（Performance Monitoring Unit，性能监控单元）用硬件计数器记录 cycles、cache miss 等事件。具体支持哪些事件，取决于设备的硬件和内核。simpleperf 是 Android 的 perf 命令行工具。用它分析非 root 设备上的应用时，先确认应用可调试，或在 Android 10 及以上通过 [`<profileable android:shell="true" />`](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/doc/android_application_profiling.md#32) 允许系统预装工具采样。要在时间线上标出 framework 或应用的操作区间和瞬时事件，可以用 atrace 写入用户态标记。

### 常见误读

#### “Android 17 有 eBPF，所以应用可以直接加载”

这是误读。平台 loader 和模块 loader 运行在特权域，我们写普通应用时没有等价入口。

#### “pin 目录里有 map，说明对应程序正在正常采集”

pin 目录里有 map，可能只是启动期创建后留在那里的：程序可能附加失败、事件可能从未触发，消费者也可能没有权限。要确认采集是否真的发生，我们要同时检查 program/link、attach 状态、map 更新和 loader 日志。这里的 link 是内核表示“程序已绑定到附加点”的 BPF 对象。

#### “BPF 与 ftrace 挂同一个 tracepoint，Perfetto 就会显示 BPF 结果”

同样是误读。Perfetto 采到的是 ftrace 事件；BPF 对事件做的聚合或额外输出，需要我们另接独立消费者。

#### “tracepoint 字段在所有内核版本都一样”

tracepoint 通常比函数符号稳定，但不属于 Android SDK API。我们自研程序仍应基于目标内核头文件或 BTF 构建，并验证字段和事件是否存在。

#### “sched_ext 出现在 6.18 源码里，Android 17 就在使用 BPF 调度器”

同样是误读。源码、Kconfig、产品启用和采集时活动状态是四回事，我们要分别确认。

### 观测点部分的源码与官方文档

- [Android 17 bpfloader Rust 入口与平台对象清单](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-17.0.0_r1/loader/bpfloader.rs)
- [Android 17 timeInState BPF 程序](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/timeInState.c)
- [Android 17 GPU memory BPF 程序](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/bpfprogs/gpuMem.c)
- [Android 17 GPU work BPF 程序](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/gpuwork/bpfprogs/gpuWork.c)
- [Android 17 memory events BPF 程序](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/libmemevents/bpfprogs/bpfMemEvents.c)
- [Android 17 UprobeStats 设计与配置说明](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-17.0.0_r1/README.md)
- [Android 17 UprobeStats 守护进程入口](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-17.0.0_r1/daemon/uprobestats.rs)
- [Android 17 UprobeStats lazy service 配置](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-17.0.0_r1/apex/UprobeStats-service-mainline.rc)
- [Android 17 UprobeStats 任务执行与 ring buffer 读取](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-17.0.0_r1/daemon/android/task.rs)
- [Android 17 UprobeStats user guardrail：方法允许前缀与指定程序提前返回](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-17.0.0_r1/daemon/core/config_resolver/guardrail.rs)
- [Android 17 Perfetto DataSourceConfig](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/data_source_config.proto)
- [Android common 6.18 syscall tracepoint 定义](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/syscalls.h)
- [Android common 6.18 sched_ext 实现](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/ext.c)
- [Android common 6.18 sched_ext 示例](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/tools/sched_ext/)
- [Linux BPF ring buffer 文档](https://www.kernel.org/doc/html/latest/bpf/ringbuf.html)
- [Linux sched_ext 文档](https://docs.kernel.org/scheduler/sched-ext.html)
- [Android BPF loader 与平台使用说明](https://source.android.com/docs/core/architecture/kernel/bpf)
- [Android eBPF traffic monitor](https://source.android.com/docs/core/data/ebpf-traffic-monitor)

## bpfloader、对象组织与权限

拿到一条 bpffs 路径，我们通常想弄清三件事：对象由谁加载，程序由谁附加，数据最终由谁读走。下面以这个 tag 的启动过程和两个平台消费者为例，分别沿源码查下去。

理解下面的启动链时，先把三个动作分开：

- **load**：通过 `bpf(2)` 系统调用在内核中创建 program 和 map，期间会经过 verifier。`(2)` 表示 Linux 手册的系统调用章节。
- **pin**：把内核对象固定到 bpffs 路径。bpffs 是 BPF 虚拟文件系统；pin 会保留对象引用，使加载进程退出后，其他进程仍能按路径取得 fd。
- **attach**：把 program 连接到 tracepoint、raw tracepoint、iterator 等触发点。tracepoint 是内核预先定义的事件，raw tracepoint 暴露更原始的参数，iterator 则让 BPF 程序遍历特定内核对象。program 已出现在 `/sys/fs/bpf`，也未必正在接收事件。

### 完整启动链

`bpfloader` 这个名字容易让人误判入口：init service 实际由 Connectivity APEX 覆盖。init 是 Android/Linux 的第一个用户空间进程，负责按 `.rc` 文件启动服务。

启动期间，`netbpfload` 通过 `execve()` 把控制权交给下一个可执行文件，成功时进程映像被替换，PID 不变；而平台 Rust 入口调用 C++ 的 `vendorBpfLoader()`，则是同一映像内的函数调用。

下面的流程图用于标出每一段进程负责的对象范围：

```text
init
  ├─ mount bpffs at /sys/fs/bpf
  └─ trigger load-bpf-programs
       │
       ▼
/apex/com.android.tethering/bin/netbpfload
  ├─ load Connectivity BPF objects
  ├─ optional: exec uprobestatsbpfload
  └─ exec /system/bin/bpfloader
       │
       ▼
/system/bin/bpfloader                  (Rust)
  ├─ libbpf-rs: load registered /system/etc/bpf/*.bpf
  ├─ C++ vendorBpfLoader(): load /vendor/etc/bpf/*.o
  └─ exec netbpfload done
       │
       ▼
netbpfload done
  ├─ set bpf.progs_loaded=1
  └─ return to init; init can start netd
```

`NetBpfLoad.cpp` 先检查 `uprobestatsbpfload` 是否存在：存在时尝试执行它，由它加载模块对象后再转到平台 loader；文件不存在或这次 `execve()` 失败时，`netbpfload` 直接尝试执行 `/system/bin/bpfloader`。所以我们看到平台加载链走到 `done` 时，UprobeStats 对象是否已加载还要单独确认。

<!-- gracker-diagram: ch15-16-13-boot-exec-chain -->
![启动加载链沿 execve 传递控制](../../assets/diagrams/ch15/ch15-16-13-boot-exec-chain.png)

图：init 同步等待加载进程退出。成功的 `execve()` 保留 PID；UprobeStats 是条件分支，vendor 阶段由平台入口直接调用。

我们查启动日志时，按 PID 和时间对照 `NetBpfLoad`、`UprobeStatsBpfLoad`、`BpfLoader-rs` 和 `BpfLoader`，就能分清同一次启动里的不同阶段。

#### init 为什么在这个时机运行加载器

`init.rc` 在 `on init` 阶段把 bpffs 挂到 `/sys/fs/bpf`。主启动序列完成 `post-fs-data` 后触发 `load-bpf-programs`，位置早于 `zygote-start`。Connectivity 的 `netbpfload.rc` 还要求此时 APEX 与日志系统已经可用，并要求 BPF 程序在 netd 启动前加载完成。

这段里的几个名词：`post-fs-data` 是 `/data` 挂载后的初始化阶段。Zygote 是 Android 应用与多数 Java 系统进程的孵化进程。netd 是系统网络守护进程。

`exec_start bpfloader` 是同步动作，init 会等它结束。加载链末端的 `netbpfload done` 设置 `bpf.progs_loaded=1`。init 等到这个属性后，先同步执行 `netd1shot`，再启动 `netd`。

Connectivity APEX 覆盖的服务带有 `reboot_on_failure reboot,bpfloader-failed`。若加载进程在设置属性前异常退出，等待条件不成立，还会触发重启。APEX 缺失时，平台保留的占位服务执行 `/system/bin/false`，重启原因是 `netbpfload-missing`。

单个对象报错，为什么还能看到 `bpf.progs_loaded=1`？因为 `libbpf_worker()` 返回错误时，`load_libbpf_progs()` 只对 `critical=true` 的对象触发 panic；若 `critical=false`，加载器会记录错误，继续处理下一个对象。worker 又是逐项 pin 的，中途出错时，此前已 pin 的对象可能仍在。所以我们判断某个程序是否可用，还得核对该对象的日志、pin 类型和 attach 状态。

#### 三类对象由谁装载

我们按对象来源，把装载方、典型安装目录和说明列在下表。

| 对象来源 | Android 17 装载方 | 典型安装目录 | 说明 |
| --- | --- | --- | --- |
| Connectivity Mainline | Connectivity APEX 的 <code>netbpfload</code> | <code>/<wbr>apex/<wbr>com.<wbr>android.<wbr>tethering/<wbr>etc/<wbr>bpf/<wbr>mainline/<wbr></code> | 包含 netd、clatd、offload 等网络 BPF 对象 |
| 平台 system image | Rust <code>bpfloader.<wbr>rs</code> + <code>libbpf-rs</code> | <code>/<wbr>system/<wbr>etc/<wbr>bpf/<wbr></code> 及其子目录 | 文件必须登记在 Rust descriptor 中 |
| 厂商分区 | <code>Loader.<wbr>cpp::vendor<wbr>Bpf<wbr>Loader()</code> | <code>/<wbr>vendor/<wbr>etc/<wbr>bpf/<wbr>*.<wbr>o</code> | 保留 Android 旧式对象格式和加载规则 |

表里的几个词也交代一下：clatd 负责 IPv4/IPv6 地址转换，offload 指把部分网络处理交给内核或硬件；system image（系统镜像）是平台系统分区，vendor partition 是厂商分区。

`libbpf-rs` 是 libbpf 的 Rust binding（语言绑定）。平台 Rust 加载器按 `BpfFileDesc` descriptor（描述文件路径、权限和对象清单的数据结构）打开指定对象，逐个核对 map、program 名称；`/system/etc/bpf` 目录里哪些文件会被加载，以 descriptor 的登记为准。

[Android BPF 文档](https://source.android.com/docs/core/architecture/kernel/bpf#loader) 用 `/system/etc/bpf/bpf_test.o` 说明构建和安装位置；这个例子讲的是文件放在哪，Android 17 的平台 loader 实际处理哪些文件，以 `load_libbpf_progs()` 从 `get_file_vec()` 选中的为准。

### 从 Android 15 到 Android 17 的加载器迁移

看 `timeInState` 和 `fuseMedia` 的迁移，Android 16 要分两个 tag 读。下表列的是源码里定义的构建目标；设备实际加载了几份对象，要结合后面的构建开关判断。

| 平台版本 | 平台入口 | <code>time<wbr>In<wbr>State</code> 构建方式 | <code>fuse<wbr>Media</code> 构建方式 |
| --- | --- | --- | --- |
| Android 15 r1 | <code>Bpf<wbr>Loader.<wbr>cpp</code> | <code>bpf { name: &quot;time<wbr>In<wbr>State.<wbr>o&quot; }</code> | <code>fuse<wbr>Media.<wbr>o</code> |
| Android 16 r1 | <code>bpfloader.<wbr>rs</code> | 定义 <code>timeInState.o</code> 和 <code>timeInState.bpf</code> 两个目标 | <code>fuseMedia.o</code> |
| Android 16 r4 | <code>bpfloader.<wbr>rs</code> | 只定义 <code>timeInState.bpf</code> | 只定义 <code>fuseMedia.bpf</code> |
| Android 17 r1 | <code>bpfloader.<wbr>rs</code> | 只构建 <code>time<wbr>In<wbr>State.<wbr>bpf</code> | 只构建 <code>fuse<wbr>Media.<wbr>bpf</code> |

`android-16.0.0_r1` 的 [loader 构建规则](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-16.0.0_r1/loader/Android.bp#105)用 `RELEASE_BPF_ENABLE_LIBBPF` 选择依赖。开启时启用 Rust 的 `enable_libbpf` 配置并依赖 `timeInState.bpf`，默认依赖 `timeInState.o`。到 [`android-16.0.0_r4`](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-16.0.0_r4/Android.bp#30)，`system/bpfprogs/Android.bp` 已只给这两个程序定义 `.bpf` 目标，Rust 清单里也能找到它们。

`android-17.0.0_r1` 延续了这两个 `.bpf` 目标。在 `/system/bin/bpfloader` 内，平台对象走 Rust 路径，C++ `Loader.cpp` 保留了 `/vendor/etc/bpf/*.o` 的兼容路径。

对象格式变化后，消费端仍需取得 pinned program 并附加。`libtimeinstate` 通过 `mapRetrieveRO()`、`mapRetrieveWO()` 等平台内部接口取得 map 的文件描述符，`GpuMem` 则使用只读的 `BpfMapRO`。

### Rust 加载器怎样处理一个 `.bpf` 对象

`bpfloader.rs` 的 descriptor 同时声明文件路径、bpffs 前缀、map、program、权限和版本条件。`libbpf_worker()` 对每个对象执行以下工作：

1. 根据 `skip_on_user` 和构建类型决定是否跳过测试对象；
2. 检查文件是否存在，只有 `allow_missing` 对象可以缺失；
3. 用 `ObjectBuilder::open_file()` 打开 ELF 对象，再按运行内核版本关闭不适用的 map 或 program；
4. 调用 `load()` 让内核 verifier 校验并创建对象；
5. 按 descriptor 逐一 pin map 和 program，设置 Unix mode、owner、group；
6. ELF 中的普通 map 或 program 缺少对应 descriptor 时返回错误，避免静默留下无权限定义的对象；名称包含 `.data`、`.kconfig` 或 `.rodata` 的内部 map 属于例外，可以不声明 pin descriptor。

map 的 pin 路径遵循：

`/sys/fs/bpf/<prefix>/map_<ELF 文件名>_<map 名>`

program 或持久化 link 的路径遵循：

`/sys/fs/bpf/<prefix>/prog_<ELF 文件名>_<program 名>`

loader 用 `file_stem()` 去掉最后一个扩展名，再把拼出的 pin 路径中的点换成下划线。例如 `timeInState.bpf` 的文件名部分是 `timeInState`，UID 频率驻留 map 的路径为：

`/sys/fs/bpf/cputimeinstate/map_timeInState_uid_time_in_state_map`

<!-- gracker-diagram: ch15-16-14-descriptor-worker -->
![一个注册对象怎样加载与固定](../../assets/diagrams/ch15/ch15-16-14-descriptor-worker.png)

图：Rust 加载器先筛选并加载对象，再按名称逐项 pin 和设置权限。中途失败时，前面已固定的对象可能仍在。

#### load 与 auto-attach 的分工

`ProgDesc::new()` 默认把 `auto_attach` 设为 `false`。此时 loader 只 pin program，消费者稍后取得 program fd 并完成 attach。

descriptor 明确写入 `auto_attach: true` 时，loader 才会调用 libbpf 的 `attach()`，pin 返回的 BPF link，再用 `disconnect()` 阻止 Rust link 对象析构时解除附加。BPF link 是内核中表示“program 已连接到 attach 点”的对象。

平台对象里的例子：

| 对象 | loader 是否自动附着 | 后续责任 |
| --- | --- | --- |
| <code>time<wbr>In<wbr>State.<wbr>bpf</code> | 否 | <code>libtimeinstate</code> 附着三个程序 |
| <code>gpu<wbr>Mem.<wbr>bpf</code> | 否 | GpuService 附着 <code>gpu_<wbr>mem/<wbr>gpu_<wbr>mem_<wbr>total</code> |
| <code>kernel<wbr>Wakelock<wbr>Duration.<wbr>bpf</code> | 是 | loader pin link |
| <code>dmabuf<wbr>Iter.<wbr>bpf</code> | 是 | loader pin iterator link |
| <code>bpf<wbr>Lock<wbr>Contention.<wbr>bpf</code> | 是 | loader 在内核 6.1+ pin 两个 tracepoint link |

同样以 `prog_` 开头的路径可能指向 program，也可能指向 link。前者只说明 program 已加载并 pin，attach 要另外确认；后者要核对 link 指向的程序和附加点。至于事件有没有触发，要从 map 更新和日志里另外确认。

#### 基础清单与条件清单

我们先看静态 `FILE_ARR`，它包含：

- `timeInState.bpf`
- `fuseMedia.bpf`
- `gpuMem.bpf`
- `gpuWork.bpf`
- `memevents/bpfMemEvents.bpf`
- 仅非 user 构建加载的 `bpfMemEventsTest.bpf`
- 仅非 user 构建加载的 `bpfRingbufProg.bpf`

`get_file_vec()` 再根据 aconfig flag（开关）加入 `kernelWakelockDuration.bpf` 及其测试对象（`user` 构建跳过测试对象）、`dmabufIter.bpf`、`bpfLockContention.bpf`；x86_64 还可加入 `cyclePerUid.bpf`。aconfig 是 Android 平台的类型化 feature flag 系统。

`set_skip_loading()` 对每个 map 和 program 分别比较运行内核版本：低于 `min_kver` 或达到 `max_kver` 就关闭对应的自动创建或加载。因此，同一个 ELF 里的程序不一定全部加载。

`bpfloader` 的 `Android.bp` 把 `timeInState.bpf`、`kernelWakelockDuration.bpf`、`dmabufIter.bpf` 和 `bpfLockContention.bpf` 列为 required 模块，也就是随 loader 一起打包的构建依赖。此处只为 debuggable 产品声明 `bpftool` 依赖；量产 user build 通常不含这个调试命令。

#### owner、group 与 mode

Rust `MapDesc::new()` 把 owner 固定为 `AID_ROOT`，descriptor 传入的是 group。`timeInState` 的 map 因而都是 `root:system`。该 tag 的状态与配置 map 使用 `PERM_OWO`（`0622`，owner 可读写，group/other 只可写）。`pid_time_in_state_map` 使用 `PERM_ORO`（`0644`，owner 可读写，group/other 只可读）。`total_time_in_state_map` 和三个 `uid_*` map 使用 `PERM_ORW`（`0666`，owner/group/other 均可读写）。

原 BPF C 宏中的 `AID_SYSTEM` 也表达访问组，但我们核对最终的 mode 与属主时，以 Rust descriptor 为准。

这些 mode 只描述 DAC（基于 owner/group/mode 的传统自主访问控制）这一层权限。普通 App 要读写平台 BPF 统计，除了 mode 还得通过 SELinux 安全域检查；调用进程即使知道 pin 路径、有 shell 权限，也要先过这一关。

### timeInState：三个程序、十五个 map

`timeInState.c` 统计 UID 与受跟踪进程在 CPU 频点上的运行时间，也维护同时处于 active 状态的 CPU 数。对象里一共有 15 个 map，我们按用途把它们分成四组：

| 用途 | map |
| --- | --- |
| CPU 与时间状态 | <code>cpu_<wbr>last_<wbr>pid_<wbr>map</code>、<code>cpu_<wbr>last_<wbr>update_<wbr>map</code>、<code>nr_<wbr>active_<wbr>map</code>、<code>policy_<wbr>nr_<wbr>active_<wbr>map</code> |
| CPU policy 与频率索引 | <code>cpu_<wbr>policy_<wbr>map</code>、<code>freq_<wbr>to_<wbr>idx_<wbr>map</code>、<code>policy_<wbr>freq_<wbr>idx_<wbr>map</code> |
| UID 与整机累计 | <code>uid_<wbr>time_<wbr>in_<wbr>state_<wbr>map</code>、<code>uid_<wbr>concurrent_<wbr>times_<wbr>map</code>、<code>uid_<wbr>last_<wbr>update_<wbr>map</code>、<code>total_<wbr>time_<wbr>in_<wbr>state_<wbr>map</code> |
| 进程跟踪 | <code>pid_<wbr>tracked_<wbr>hash_<wbr>map</code>、<code>pid_<wbr>tracked_<wbr>map</code>、<code>pid_<wbr>task_<wbr>aggregation_<wbr>map</code>、<code>pid_<wbr>time_<wbr>in_<wbr>state_<wbr>map</code> |

map 的 PERCPU、HASH、ARRAY 类型以 `timeInState.c` 中的 `DEFINE_BPF_MAP_*` 声明为准。PERCPU 为每个逻辑 CPU 保存独立 value，HASH 用稀疏 key 查找，ARRAY 使用固定整数索引。

`pid_tracked_hash_map` 与 `pid_tracked_map` 分工不同。用户空间先用 `BPF_NOEXIST`（仅当 key 不存在时插入）向 HASH map 原子占用一个空闲 slot（固定数组槽位），再把 PID 与状态写入同一 index 的 ARRAY map。`timeInState.c` 用 `#pragma unroll` 要求编译器展开这段定长遍历。

#### 三个触发点各做什么

我们把每个 program 的内核触发点和要做的工作列在下表。

| program | 内核触发点 | 工作 |
| --- | --- | --- |
| <code>tracepoint_<wbr>sched_<wbr>sched_<wbr>switch</code> | <code>sched/<wbr>sched_<wbr>switch</code> | 结算刚被切出的任务在当前频率上的时间，更新 UID、总量、并发度和可选进程统计 |
| <code>tracepoint_<wbr>power_<wbr>cpu_<wbr>frequency</code> | <code>power/<wbr>cpu_<wbr>frequency</code> | 把 CPU policy 的当前频率更新为内部索引 |
| <code>tracepoint_<wbr>sched_<wbr>sched_<wbr>process_<wbr>free</code> | raw tracepoint <code>sched_<wbr>process_<wbr>free</code> | 清理退出 PID 的跟踪 slot 与聚合映射 |

三个触发点都能在 `android17-6.18-2026-06_r6` 的 common kernel 源码中找到：`sched_switch`、`sched_process_free` 位于 `include/trace/events/sched.h`，CPU frequency 事件位于 `include/trace/events/power.h`。

#### `sched_switch` 的计账顺序

处理函数用 `cpu_last_update_map` 保存每 CPU 上一次切换时间，用 `cpu_last_pid_map` 检查本次 `prev_pid` 是否等于上次记录的 `next_pid`。这项检查处理 suspend-to-RAM（内存保留、其余硬件进入低功耗）恢复后可能连续出现的 idle（空闲任务）切换，避免重复修改 active CPU 数。

程序先更新每个 CPU 的时间戳和下一任务 PID，再做一致性检查。首次切换没有上次时间戳，切出 idle 也没有要记账的 UID；这两种情况会更新必要的状态，但不结算 UID 时间。对可以结算的区间，处理顺序如下：

1. 根据 `prev_pid` 与 `next_pid` 更新整机和 policy 的 active CPU 计数；
2. 从 `cpu_policy_map` 与 `policy_freq_idx_map` 取得当前频率索引，索引尚未初始化时跳过结算；
3. 读取当前被切出任务的 UID，计算 `ktime_now - old_last`；
4. 把 delta 写入 UID 驻留时间、UID 并发时间与整机总量；
5. 若 TGID 在跟踪列表中，再写入进程级频率驻留 map。

CPU policy 是共享同一调频策略的一组 CPU。`ktime` 是内核单调时钟时间，delta 是相邻两次切换的时间差。频点索引和 map 的 bucket 不是同一个数：UID 的 key 是 `{uid, bucket}`，每个 bucket 存放 `FREQS_PER_ENTRY`（32）个频点的时间，所以我们读数时还要按 CPU 所属的 policy 还原频率表。

举个例子，线程在低频时上 CPU，中途升频，直到切出才停止运行。`cpu_frequency` 只更新 policy 的频点索引，不结算已经过去的时间。如果切出时仍是高频，这段运行时间就全部记在高频上。要区分升频前后各跑了多久，需要把调频事件和调度时间线对齐。

<!-- gracker-diagram: ch15-16-19-switch-accounting -->
![sched_switch 的记账顺序与精度](../../assets/diagrams/ch15/ch15-16-19-switch-accounting.png)

图：有效切换时，程序按当前频率索引和并发度记账。调频不会把运行区间拆开。汇总各 UID 时还要处理 SDK sandbox 的双重归因。

SDK sandbox 是 Android 为第三方 SDK 提供的隔离进程环境。它的 UID 有一段专门逻辑：运行时间会记到对应 App UID，也会记到保留的 `AID_SDK_SANDBOX` 聚合 UID；framework 侧计算系统总量时要处理这份重复记录。

函数返回的 `ALLOW=1` 是该 Android tracepoint BPF wrapper 与 simpleperf 共存所需的返回值，和 Linux 调度器的任务准入结果是两回事。

#### 初始化、附着与读取都在 `libtimeinstate`

`frameworks/native/libs/cputimeinstate/cputimeinstate.cpp` 补齐了 loader 之后的初始化、attach 与读取工作：

- 扫描 `/sys/devices/system/cpu/cpufreq/policy*`，建立 policy、CPU 与频率表；
- 写入 `cpu_policy_map`、`freq_to_idx_map` 和 policy 当前频率；
- 取得三个 pinned program，分别调用 `bpf_attach_tracepoint()` 与 `bpf_attach_raw_tracepoint()`；
- 通过 pinned map 读取 UID 频率时间、UID 并发时间、整机时间和进程聚合时间。

framework 的 `KernelCpuBpfTracking.isSupported()` 通过 JNI 调用 `isTrackingUidTimesSupported()`。它会检查频率表和程序是否可取，不负责附加。`startTracking()` 经 `startTrackingInternal()` 调用 `startTrackingUidTimes()`，三个附加调用都成功，跟踪才算启动。`getFreqs()` 则经 JNI 从 `getCpuFreqs()` 取得频率表。

`startTrackingUidTimes()` 的注释还明确要求调用进程存活：调用者死亡后，需要活进程再次启动跟踪。program 的 pin 不会自动保住这条由消费者建立的 attach 生命周期；重复初始化也可能造成记账错误。

<!-- gracker-diagram: ch15-16-20-timeinstate-consumer -->
![libtimeinstate 的初始化和附着](../../assets/diagrams/ch15/ch15-16-20-timeinstate-consumer.png)

图：`libtimeinstate` 初始化 policy 和频率表，附加三个程序，再读取累计值。支持跟踪与已经启动是两回事；调用进程退出后需要重新启动跟踪。

Perfetto 里有一条现成的消费路径。设备提供 `android.cpu_per_uid` 数据源且跟踪正常时，[`GetCpuTimes()`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/android_internal/cpu_time_in_state.cc#31) 会读取更新过的 UID，把同一 CPU 簇内各频点的时间加起来，换算成毫秒。[轮询器](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/common/android_cpu_per_uid_poller.cc#110) 按 UID 和 CPU 簇保存上次读数：首次见到这个组合时取累计值，之后取差值。各簇增量全为零的 UID 会被省略。我们用它可以看出 UID 在各簇上用了多少 CPU 时间，但还原不了逐频点明细，也不是后文 `cyclePerUid` 的耗电估算。至于 `dumpsys batterystats` 中的某个字段，还得单独追踪它的读取路径。

### gpuMem：loader、GpuService 与 Perfetto 的分工

`gpuMem.c` 挂在 `gpu_mem/gpu_mem_total` tracepoint。这个内核 tag 的 `include/trace/events/gpu_mem.h` 定义了 `gpu_id`、`pid` 和 `size` 三个字段，其中 `pid=0` 表示全局总量，正数 PID 表示进程总量。

BPF 程序使用 64 位 key：

`key = ((uint64_t)args->gpu_id << 32) | args->pid;`

value 是字节数。事件的 `size` 为 0 时删除条目，其余情况更新该 GPU、PID 的当前总量。map 保留当前快照，不保存每次分配与释放的历史。

我们把责任划分列在下面：

1. Rust loader 从 `/system/etc/bpf/gpuMem.bpf` 加载对象，并 pin program 与 `gpu_mem_total_map`；
2. GpuService 等待 `bpf.progs_loaded`，取得 pinned program；
3. GpuService 调用 `bpf_attach_tracepoint()`。GPU 驱动尚未注册 tracepoint 时每秒重试，超时常量为 30 秒；
4. GpuService 以只读 wrapper `BpfMapRO<uint64_t, uint64_t>` 遍历 map；
5. `dumpsys gpu --gpumem` 输出按 GPU 和 PID 组织的当前快照。

`gpuMem.bpf` 已列入 Rust `FILE_ARR`，不再走厂商 `.o` 扫描路径。

#### Perfetto 看到的是什么

GpuService 注册的 Perfetto producer data source 名为 `android.gpu.memory`：producer 是向 Perfetto 写 trace packet 的数据生产者，data source 是采集时选择的数据源名称。一次采集开始时，`GpuMemTracer` 遍历 `gpu_mem_total_map`，为已有条目写入 `gpu_mem_total_event` 初始 packet。

`GpuMemTracer` 本身没有循环轮询这个 map。若同一份 trace 还要记录后续变化，采集配置需另外启用 `gpu_mem/gpu_mem_total` ftrace 事件；ftrace 是 Linux 内核的跟踪框架。

同时启用两个数据源时，可以用 map 中已有的记录补上起点，再用 ftrace 事件看变化。初始记录是逐项读取的，遍历过程中 map 仍可能更新。若驱动没有发出 `gpu_mem_total`，即使程序成功附加，map 也可能一直为空。

<!-- gracker-diagram: ch15-16-21-gpu-snapshot-event-stream -->
![GPU memory 的起始快照与后续事件](../../assets/diagrams/ch15/ch15-16-21-gpu-snapshot-event-stream.png)

图：GpuService 附加 BPF 程序来维护 map。`GpuMemTracer` 只在采集开始时读取已有条目；后续变化来自另行启用的 ftrace 事件。字节数曲线只给出按 GPU 和 PID 汇总的总量，每次分配归谁所有要另外推导。

### 调试：按加载、附着、数据三层检查

#### 1. 确认启动链完成

以下命令用于确认完成属性、相关进程日志和 pin 目录：

```bash
adb shell getprop bpf.progs_loaded
adb shell logcat -d -s \
  'bpfloader:*' 'BpfLoader:*' 'UprobeStatsBpfLoad:*' 'LibBpfLoader:*' 'BpfLoader-rs:*' \
  'NetBpfLoad:*' 'NetBpfLoader:*'
adb shell find /sys/fs/bpf -maxdepth 3 -print
```

属性为 `1` 说明加载链已到达完成阶段。上面的过滤器在 `netbpfload.35rc` 示例基础上补了模块、Rust 入口和 vendor 的日志标签。Rust logger 将 Info 及以上级别写入 Android main log buffer，只有 Error 同时写入 `/dev/kmsg`。启动日志看 logcat，有权限时再用 `dmesg` 补查内核日志。

`getprop` 读取 Android property，`logcat` 读取用户空间日志缓冲区，`find` 列出 bpffs 中的 pin 路径。`/dev/kmsg` 写入内核日志环形缓冲区，`dmesg` 读取该缓冲区；两者看到的内容范围与 logcat 不同。

#### 2. 在 debuggable 构建查看内核对象

`bpftool` 是内核配套的 BPF 对象检查工具，也是 `bpfloader` 在 debuggable 产品中的 required 模块。userdebug/eng 设备取得 root 后，我们可用以下命令核对 program 与 map 元数据；脚本在重连或实际 uid 检查失败时停止：

```bash
#!/usr/bin/env bash
set -euo pipefail
adb root
adb wait-for-device
bpf_uid=$(adb shell id -u)
bpf_uid=${bpf_uid//$'\r'/}
[[ "$bpf_uid" == 0 ]] || { printf '%s\n' 'adbd未取得root，停止检查' >&2; exit 1; }
adb shell bpftool prog show
adb shell bpftool map show
adb shell bpftool prog show pinned \
  /sys/fs/bpf/cputimeinstate/prog_timeInState_tracepoint_sched_sched_switch
adb shell bpftool map show pinned \
  /sys/fs/bpf/cputimeinstate/map_timeInState_uid_time_in_state_map
```

`bpftool map dump pinned <path>` 能按内核中的 raw key/value 布局导出内容，但 `timeInState` 的 key、PERCPU value 和 frequency bucket 要结合 `bpf_timeinstate.h` 解码。pin 文件保留的是内核对象引用，不是普通数据文件。支持 `seq_show` 的 map 也可能通过 `cat` 返回调试文本，但内核明确警告这种输出格式会变化，只适合临时查看；结构化读取应使用 BPF map API 或 `bpftool`，再按对应版本的字段布局解析。

#### 3. 确认消费者已经附着

program 存在而 map 无数据时，我们接着检查消费进程：

```bash
adb shell dumpsys gpu --gpumem
adb shell logcat -d -s 'GpuMem:*' 'GpuMemTracer:*' 'libtimeinstate:*'
adb shell ls /sys/kernel/tracing/events/gpu_mem/gpu_mem_total
adb shell ls /sys/kernel/tracing/events/sched/sched_switch
adb shell ls /sys/kernel/tracing/events/power/cpu_frequency
```

`dumpsys gpu --gpumem` 输出 `Failed to initialize GPU memory eBPF` 时，我们先查初始化和 map 句柄。若输出 `GPU memory total usage map is empty`，说明 `GpuMem::dump()` 只确认了 `getFirstKey()` 没有成功，并未区分空表和其他读取错误；我们先核对 map 访问权限和附加结果，再触发 GPU 工作并比较前后读数。tracefs 目录存在只能证明事件已导出。

#### 4. 解释常见故障形态

我们把常见现象和对应的优先检查位置列在下表。

| 现象 | 优先检查 |
| --- | --- |
| <code>bpf.<wbr>progs_<wbr>loaded</code> 不是 <code>1</code> | <code>Net<wbr>Bpf<wbr>Load</code>、<code>Bpf<wbr>Loader-rs</code>、verifier 日志，文件缺失与启动重启原因 |
| 对象文件存在但没有 pin | descriptor 的 map/program 名称是否与 ELF 对象中的对应名称一致、内核版本门槛、verifier 拒绝原因 |
| program 已 pin，map 一直为空 | 消费者是否执行 attach、tracepoint 是否存在、驱动是否发出事件 |
| root 可读，shell 不可读 | pin 的 mode、group 与 SELinux；不要把它误判为加载失败 |
| 测试对象在 user build 缺失 | 检查 <code>skip_<wbr>on_<wbr>user</code>，这是预期行为 |
| <code>bpftool</code> 命令不存在 | 核对产品打包和命令搜索路径；量产 user 构建通常不带此工具 |

我们排查 verifier 失败时，从日志末尾向前找到第一个被拒绝的 program，再核对它依赖的 helper、context 字段、BTF 与内核版本；只看到上层“load failed”定位不到原因。

### 加载架构部分的源码阅读路线

我们读这条加载链时，沿调用方向依次查看：

1. `system/core/rootdir/init.rc`：bpffs mount 与 `load-bpf-programs` 触发位置；
2. `packages/modules/Connectivity/bpf/loader/netbpfload.rc`、`netbpfload.35rc`：service override、同步等待与失败策略；
3. `packages/modules/Connectivity/bpf/loader/NetBpfLoad.cpp`：Mainline 对象加载、`exec /system/bin/bpfloader` 与 `done` 属性；
4. `system/bpf/loader/bpfloader.rs`：平台 `.bpf` descriptor、pin、权限、版本过滤和 auto-attach；
5. `system/bpf/loader/Loader.cpp`：厂商 `.o` 扫描与回到 `netbpfload done`；
6. 具体 BPF C 源码与消费者：例如 `timeInState.c` 对 `cputimeinstate.cpp`，`gpuMem.c` 对 `GpuMem.cpp`。

这条路线帮助我们持续区分“谁把对象装进内核”“谁把 program 连到事件”“谁读取 map”。只读 BPF C 文件会漏掉初始化数据、权限和 attach 生命周期。

## Android 17 程序、事件与消费端

我们对比 `android-16.0.0_r4` 和 `android-17.0.0_r1` 的 `system/bpfprogs` 目录与平台加载清单，可以看到后者多了下面四组程序。它们的构建、加载和附加条件各不相同：

- `cyclePerUid.bpf`：x86_64 平台按 Linux UID 汇总的 CPU cycle（处理器周期）统计。
- `dmabufIter.bpf`：遍历全局 DMA-BUF 集合，查看共享缓冲区的大小和导出方。
- `kernelWakelockDuration.bpf`：至少一个 kernel wakelock（内核唤醒锁）处于 active 状态时的累计时长。
- `bpfLockContention.bpf`：聚合指定内核锁的竞争等待时间。

四个对象都由 Soong（Android 构建系统）的 `libbpf_prog` 模块构建为 `.bpf` 文件，但源码层面的内核依赖并不相同：`cyclePerUid`、`dmabufIter` 和 `bpfLockContention` 使用 BTF；`kernelWakelockDuration` 直接读取 raw tracepoint 参数，不依赖 `vmlinux` 类型。

对象进入系统镜像后，能否加载取决于架构、运行内核和产品开关。由消费者附加的程序，还得单独检查消费者的启动和附加结果。

### 程序矩阵（matrix）

我们把每组程序的构建与加载条件、attach 点、输出和明确不提供的维度列在下表。

| 程序 | 构建与加载条件 | attach 点 | 输出 | 明确不提供 |
|---|---|---|---|---|
| <code>cycle<wbr>Per<wbr>Uid</code> | 仅 x86_64；还需 <code>x86_<wbr>cpu_<wbr>energy_<wbr>attribution</code> flag | <code>tp_<wbr>btf/<wbr>sched_<wbr>switch</code>，由用户态库按需 attach | 每个 UID、每个 CPU 的累计 cycles；desync（归因序列不同步）次数 | 进程维度、调用栈、ARM 统计 |
| <code>dmabuf<wbr>Iter</code> | riscv64 之外构建；需 <code>load_<wbr>dmabuf_<wbr>iterator</code> flag | <code>iter/<wbr>dmabuf</code>，启动时自动 attach | inode、size、name、exporter 四个字段的全局快照 | attachment 数量、引用进程、UID、持续事件 |
| <code>kernel<wbr>Wakelock<wbr>Duration</code> | 需 <code>kernel_<wbr>wakelock_<wbr>duration</code> flag | <code>raw_<wbr>tp/<wbr>wakeup_<wbr>source_<wbr>activate</code> / <code>deactivate</code>，自动 attach | 系统至少有一个 active kernel wakelock 时的时间并集 | wakelock 名称、单个 wakeup source、UID |
| <code>bpf<wbr>Lock<wbr>Contention</code> | riscv64 之外构建；内核至少 6.1；需 <code>load_<wbr>bpf_<wbr>lock_<wbr>contention</code> flag | <code>tp/<wbr>lock/<wbr>contention_<wbr>begin</code> / <code>end</code>，自动 attach | TGID × 白名单锁的 sum/count/min/max | 任意锁、持有时长、owner、调用栈、用户态锁 |

`aconfig` 是 Android 的功能开关配置机制。`android.bpfprogs.flags` 中的三个声明分别控制 wakelock、DMA-BUF 和 lock contention 程序。`cyclePerUid` 的构建限制写在 `Android.bp`，加载还由 `backstage_power_flags::x86_cpu_energy_attribution()` 控制。`progs.aconfig` 只声明开关，某款产品最终采用什么值要看各自的配置。

### 加载和固定路径

这四组程序都由 Rust `bpfloader` 的 `load_libbpf_progs()` 处理，之后才轮到 C++ 的 vendor 加载器：

1. 根据 flag 和架构组装待加载文件列表。
2. 打开 `.bpf` 对象，并按内核版本关闭不适用的 map 或 program。
3. 把 map 固定到 `/sys/fs/bpf/<prefix>/map_<object>_<map>`。
4. 对 `auto_attach` program 建立 BPF link——记录“程序已附加到哪个触发点”的内核对象，并把 link 固定到 `/sys/fs/bpf/<prefix>/prog_<object>_<program>`。
5. 对不自动 attach 的 program，只固定 program，交给用户态消费者决定 attach 生命周期。

在 userdebug、eng 或 root 调试设备上，下面的命令用于检查加载结果；它只读取 bpffs，不会改写 map：

```bash
adb shell -T su root sh -s <<'ANDROID_SH'
for name in cpucycleperuid dmabuf kernelwakelockduration lock_contention; do
  dir=/sys/fs/bpf/$name
  if [ -d "$dir" ]; then
    echo "[$name]"
    ls -l "$dir"
  else
    echo "[$name] directory missing or inaccessible" >&2
  fi
done
ANDROID_SH
```

这里用带引号的 here-document（标准输入脚本块）把脚本原样交给设备上的 `sh -s`，`-T` 禁用伪终端，避免多层 `sh -c` 引号在宿主与设备之间丢失。设备需要提供可用的 `su root`；若已用 `adb root` 启动 adbd，可去掉 `su root`。

目录检查失败时，我们先看当前身份、路径权限和 SELinux 拒绝日志；确认目录确实不存在后，再查架构、产品开关、对象是否安装和 loader 报错。即使目录存在，我们也要对照清单核对其中的 map、program 和 link。

### `cyclePerUid`：x86 CPU cycle 与 RAPL 归因

#### BPF 侧如何归因

`cyclePerUid.c` 定义五张 map。这里的 `PERCPU` 表示每个 CPU 各有一份值，`LRU` 表示容量满时按近期使用情况淘汰旧键，`PERF_EVENT_ARRAY` 则保存 perf event 的文件描述符：

| map | 类型 | 作用 |
|---|---|---|
| <code>last_<wbr>recorded_<wbr>cycle_<wbr>map</code> | <code>PERCPU_<wbr>ARRAY</code> | 保存每个 CPU 上一次读取的 cycle 值 |
| <code>last_<wbr>running_<wbr>pid_<wbr>map</code> | <code>PERCPU_<wbr>ARRAY</code> | 保存每个 CPU 上一次切入的 PID |
| <code>uid_<wbr>cpu_<wbr>cycle_<wbr>map</code> | <code>LRU_<wbr>PERCPU_<wbr>HASH</code> | 按 UID 保存各 CPU 的累计 cycle，最多 1024 个 UID |
| <code>tsc_<wbr>events</code> | <code>PERF_<wbr>EVENT_<wbr>ARRAY</code> | 保存每个 CPU 的 perf event fd |
| <code>desync_<wbr>counter</code> | <code>PERCPU_<wbr>ARRAY</code> | 记录上下文切换序列不连续的次数 |

程序附加到 `tp_btf/sched_switch`。正常情况下，两次切换之间的 cycle 差值记到被切出任务的 UID。若 perf event 读取失败，程序直接返回；上次计数为零、切出的是 idle 或本次 `prev->pid` 与上次记录的 `next->pid` 不一致时，也不分摊这段 cycles。这几条分支里，只有 PID 对不上的那条才增加 `desync_counter`，例如挂起恢复附近的切换序列不连续时。所以这个计数为零，也只说明没有碰到 PID 对不上的情况；前面几种分支有没有漏记，要单独判断。

归因键来自 `bpf_get_current_uid_gid()` 返回值的低 32 位，即 UID；map 中没有 PID 或线程维度。所以同一 UID 下的多个进程会合并统计，我们要继续定位到进程、线程和函数时，还得配合 `simpleperf` 等采样工具。

#### x86_64 的架构限制

`system/bpfprogs/Android.bp` 默认关闭 `cyclePerUid.bpf`，只在 x86_64 架构启用。`frameworks/native/libs/cpucycleperuid` 中的 Rust bindgen（从 C 声明生成 Rust 绑定）、FFI shared library（供其他语言调用的共享库）和测试也采用同样的架构限制。FFI 是 Foreign Function Interface，即跨语言调用接口。

Rust 库为每个 CPU 打开 `PERF_COUNT_HW_CPU_CYCLES` perf event，把 fd 填入 `tsc_events`，再把已固定到 bpffs 的 `tp_btf` program 附加到 `sched_switch`。虽然 map 名叫 `tsc_events`，这里存放的计数源是上述 perf hardware event，我们不要仅凭名字把结果解释成直接读取 TSC（Time Stamp Counter，时间戳计数器）。该库还依赖两个 Intel RAPL（Running Average Power Limit，处理器封装能量计数接口）节点：

- `/sys/class/powercap/intel-rapl:0/energy_uj`
- `/sys/class/powercap/intel-rapl:0/max_energy_range_uj`

因此，这条链路只面向 x86_64 平台，ARM 手机上的通用 per-UID（按 Linux UID 汇总）cycle 方案用不上它。解读 CPU cycle 计数时还要考虑频率、IPC（instructions per cycle，每周期指令数）、微架构和 PMU 实现，不宜直接按计数的绝对值给不同 SoC（System on Chip，片上系统）排名。

#### 能量分摊的估算模型

`libcycleperuid` 的 `read_uid_power_delta()` 返回的是能量增量。新建跟踪器后第一次成功读取只建立基线，返回空的分摊结果。后续按以下规则计算：

1. 上次 RAPL 读数大于零时计算封装能量增量。计数回绕时按 `max_energy_range_uj` 折算；上次读数为零时，本次能量增量按零处理。
2. 对本次读到的 UID，取当前和上次 cycle 计数之差。上次没有记录的 UID 以零为基线，计数不变或下降时跳过。
3. 只把正的 cycle 增量相加，作为分摊的分母。
4. 封装能量增量和分母都大于零时，按 `UID 的 cycle 增量 / 所有 UID 的正增量之和` 分摊能量。成功读取后更新两组基线。

这个结果是“按 cycle 占比分摊的 package energy”：硬件直接给出的是 RAPL 封装能量计数，某个 UID 的能量是从 cycle 占比推出来的。内存、GPU、I/O、idle、不同核心的能效和频率差异都没有在公式中单独建模。所以我们在报告中应明确标为“估算”，并同时监控 `desync_counter`。

<!-- gracker-diagram: ch15-16-24-cycle-energy-model -->
![UID cycles 与 RAPL 能量估算](../../assets/diagrams/ch15/ch15-16-24-cycle-energy-model.png)

图：有效切换提供按 UID 统计的 cycles，用户态据此估算各 UID 分摊的封装能量。首次读数、idle、切换序列不连续和 LRU 淘汰都会影响结果。

Rust FFI 通过 C ABI（Application Binary Interface，二进制接口）导出 start/stop、RAPL 可用性、program 是否存在、累计 cycles、desync count 和 per-UID energy delta 等能力。应用层不要直接依赖 bpffs map 的二进制布局；平台消费者应复用该库，或提供带版本约束的适配层。

### `dmabufIter`：四字段全局快照

`dmabufIter.c` 附加到 `iter/dmabuf`。BPF iterator（迭代器）会在一次读取过程中遍历某类内核对象，这里逐个提供表示 DMA-BUF 的 `struct dma_buf`。程序通过 CO-RE 读取四项数据，CO-RE 借助 BTF 调整不同内核版本中的结构体成员偏移：

1. `file->f_inode->i_ino`
2. `dma_buf::size`
3. `dma_buf::name`
4. `dma_buf::exp_name`

`inode` 是 DMA-BUF 所对应文件对象的 inode 编号，`size` 是字节数，`name` 是可选名称，`exp_name` 则标识导出这个缓冲区的驱动或子系统。每条成功输出的记录有四行。`name` 可以为空，也可能来自用户态；该程序用 32 字节本地数组读取名字，最多保留 31 字节和终止符，并把换行替换为空格。

打开下面的 pinned link 只会准备迭代器，`read()` 才驱动内核逐个遍历 DMA-BUF。字段或名称读取失败时，程序返回 `1`，内核的 [`bpf_iter_run_prog()`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/bpf/bpf_iter.c#715) 将它转换成 `-EAGAIN`，表示要重试当前对象。若本次读取已有数据，内核可能先返回已经生成的记录。抓取命令报错时，不要把留下的部分输出当作完整快照。

```text
/sys/fs/bpf/dmabuf/prog_dmabufIter_iter_dmabuf
```

在支持读取 pinned iterator link 的 root 调试环境中，可以用下面的命令抓取快照，并在主机端把每四行合成一行：

```bash
#!/usr/bin/env bash
set -euo pipefail
adb shell -T su root cat \
  /sys/fs/bpf/dmabuf/prog_dmabufIter_iter_dmabuf \
  > dmabuf.snapshot

awk 'END { exit (NR % 4 != 0) }' dmabuf.snapshot
paste - - - - < dmabuf.snapshot
```

第一条命令中的重定向由主机 shell 执行，因此 `dmabuf.snapshot` 保存在主机上；`paste - - - -` 再把连续四行拼成一行。合并后的列顺序是 inode、bytes、name、exporter（导出方）。

我们诊断时至少采集两个时间点，按 inode 对比新增、消失和大小变化。单次结果来自一段遍历期间仍可取得引用的 DMA-BUF，内核按对象推进遍历，没有冻结整个集合，所有字段也就不保证属于同一时刻的原子快照。四行检查只确认总行数能被四整除，空输出、缺失记录和遍历期间变化仍需分别确认。名字中的 tab 等字符也可能影响拼接后列对齐，所以保留原始四行数据。

#### dmabufIter 的适用范围

该 iterator 适合：

- 按 exporter 汇总 DMA-BUF 数量和字节数。
- 找出持续存在的大 buffer。
- 比较场景前后的全局 DMA-BUF 集合。
- 用 inode 作为同一快照内和相邻快照间的关联线索；对象销毁后 inode 可能被复用，别把它当作长期全局 ID。

它没有读取 attachment list、文件引用计数、进程、UID 或分配调用栈，四字段输出里也就没有进程维度：要定位是哪个进程泄漏，我们得把快照与进程 fd（file descriptor，文件描述符）、`/proc/<pid>/fdinfo`、DMA-BUF sysfs 统计和图形或相机服务状态联合分析。`exp_name` 指的是 exporter 导出方，当前引用者要从这些来源里找。`fdinfo` 是内核为某个文件描述符暴露的附加信息，sysfs 则是 `/sys` 下的内核对象属性接口。

### `kernelWakelockDuration`：全局 active 时间并集

Linux 电源管理用 wakeup source（唤醒源）阻止或记录系统挂起期间的唤醒活动；Android 代码常把处于 active 状态的 wakeup source 称为 kernel wakelock。程序自动附加到两个 raw tracepoint：

- `raw_tp/wakeup_source_activate`
- `raw_tp/wakeup_source_deactivate`

内核 tracepoint 参数是 `(name, state)`。这里的 BPF 程序只从原始参数数组读取第二项 `state`，不读取 `name`，也不通过 BTF 访问内核结构体。`state` 对应内核的 `combined_event_count`（把进行中数量和已完成计数压进一个整数）：

- 低 16 位：当前 active wakeup source 的数量。
- 高 16 位：已经完成的 wakeup event 计数；该字段会回绕。

位数来自共享宏 `IN_PROGRESS_BITS = sizeof(int) * 4`；在这里的 32 位 `int` 布局中，一半是 16 位。

程序只有一张 `ARRAY` map，键固定为 0，值包含：

- `program_init`：处理动态加载期间事件竞态的初始化状态，类型是 `uint64_t`。
- `timer_state_ns`：系统至少有一个 kernel wakelock active 时的累计时间状态，类型是有符号的 `int64_t`。

active 数量从 0 变为 1 时，程序从 `timer_state_ns` 中减去 `bpf_ktime_get_boot_ns()`；从 1 变为 0 时再加回当前时间。这个 BPF helper（内核提供给 BPF program 的辅助函数）返回以纳秒计的 boot time，即包含系统 suspend 时间的启动后时钟。读取 map 时如果值为负，说明当前仍有 active wakelock；用户态应使用同一时钟域计算 `timer_state_ns + 当前 CLOCK_BOOTTIME 纳秒值`，得到截至读取时刻的累计值。

累计值从首次被处理的有效初始化事件起算；attach 前或首次事件之前已经 active 的那一段不会被追补。`program_state` map 重建和重新初始化也会影响基线；设备重启或 map 重建会归零。计算某个采集窗口的增量时，应先把窗口两端的负值状态分别换算成累计时长，再用结束值减去开始值。

动态附加时，不同 CPU 上较早触发的事件可能晚到。首个事件会保存 `combined_event_count`，若此时仍有 active 唤醒源，就从当前时刻开始计时。初始化期间，程序按高低位和源码计算的回绕距离跳过判定为更早的事件；通过检查且 `distance > 64` 时才把 `program_init` 置为 `UINT64_MAX`。这个阈值决定何时结束初始化检查，不影响首个事件的计时起点。

该程序输出的是全局时间并集：多个 wakelock 同时 active 时，重叠区间只计算一次。它不提供 wakeup source 名称、单个 source 的 active 时长、UID 或调用者。按名称查异常 wakeup source 仍要读取对应统计，或用 Perfetto、ftrace 记录带 `name` 的 activate/deactivate 事件。

<!-- gracker-diagram: ch15-16-26-wakelock-union -->
![全局 wakelock 并集与状态换算](../../assets/diagrams/ch15/ch15-16-26-wakelock-union.png)

图：唤醒源从无到有时减去当前 BOOTTIME，全部失活时加回，重叠区间只计一次。计算窗口增量前先换算两端的负值。图中时序是示例，程序不输出各唤醒源的名称。

在具备相应权限、且 `bpftool` 支持 `link show pinned` 的调试设备上，可以分别核对两个 link，再读状态 map：

```bash
adb shell -T su root sh -s <<'ANDROID_SH'
set -e
dir=/sys/fs/bpf/kernelwakelockduration
bpftool link show pinned "$dir/prog_kernelWakelockDuration_tracepoint_power_wakeup_source_activate"
bpftool link show pinned "$dir/prog_kernelWakelockDuration_tracepoint_power_wakeup_source_deactivate"
bpftool map dump pinned \
  /sys/fs/bpf/kernelwakelockduration/map_kernelWakelockDuration_program_state
ANDROID_SH
```

`ls` 只能列出路径，`link show pinned` 才查询对应的 link；`map dump pinned` 读取 map 的键和值。共享 ABI 头 `system/bpf/progs/include/bpf_kernelwakelockduration.h` 定义了上述 `uint64_t` 与 `int64_t` 字段及固定路径；用户态解析时必须采用相同字段顺序、大小和符号类型。这个头只提供二进制布局约定，负值到累计时长的换算仍要我们自己在用户态完成。

### `bpfLockContention`：白名单内核锁的等待聚合

程序附加到 `lock/contention_begin` 与 `lock/contention_end`。这两个 tracepoint 位于多类锁进入等待的慢路径，覆盖 mutex（可睡眠互斥锁）、rwsem（读写信号量）、queued spinlock（排队自旋锁）和 RT mutex（支持优先级继承的实时互斥锁）等锁类型。它们与 `lock_acquire` / `lock_release` 属于不同事件；后两者依赖 `CONFIG_LOCKDEP`，即内核锁依赖检查器的编译开关。目标设备上这些事件是否存在，我们仍应从 tracefs 核对：

```bash
adb shell -T su root sh -s <<'ANDROID_SH'
test -e /sys/kernel/tracing/events/lock/contention_begin/id &&
test -e /sys/kernel/tracing/events/lock/contention_end/id &&
echo "lock contention tracepoints available"
ANDROID_SH
```

命令只在两个事件目录都存在时打印成功提示。只要有一个目录缺失，装进 system image 的 BPF 对象也完成不了对应 attach。`bpfloader` 对这组 program 和 map 还设置了 Linux 6.1 的最低版本。

#### 锁白名单的范围

program 收到发生竞争的锁地址后，`get_lock_id()` 只匹配 `bpf_lock_list.h` 中的全局锁，以及嵌在当前任务相关结构体里的动态锁。这个 tag 的列表包括：

- 全局锁：`tasklist_lock`、`cgroup_mutex`、`rtnl_mutex`、`rcu_state`、`pcpu_drain_mutex`、`vmap_purge_lock`、`freezer_mutex`、`buslock_sem`、`console_sem`、`dm_bufio_clients_lock`、`list_lrus_mutex`。
- 动态锁：当前任务相关的 `mmap_lock`、`page_table_lock`、`pi_lock`、`alloc_lock`、`futex_exit_mutex`、`perf_event_mutex`。

全局符号以 weak ksym（弱内核符号引用）声明；某个内核未提供对应符号时，该引用可以为空并被跳过。锁地址没有命中列表时，program 直接返回，不写入 map。因此，我们在这里得到的是“指定锁集合的竞争统计”，覆盖不到任意驱动锁，也覆盖不到 Java、ART 或 Binder 用户态代码中的 mutex。

#### 两张 map 的数据语义

`contention_start_map` 用 `{tgid, tid, lock_name}` 保存等待开始时间，容量为 4096 条，用于配对同一线程的 begin/end。TGID 是线程组 ID，通常就是用户看到的进程 ID；TID 是具体线程 ID。`contention_latency_map` 再用 `{tgid, lock_name}` 聚合：

- `sum`：已记录的配对区间时长之和，单位 ns。
- `count`：已记录的配对事件数。
- `max` / `min`：观察到的最大、最小时长。
- `comm`：该聚合项首次创建时读取的任务名，长度和含义受内核 task comm 字段限制。

已有聚合项的 `sum` 与 `count` 分别使用原子累加，`min` / `max` 则采用允许竞态的简化更新。原子累加不保证样本完整：开始时间 map 或聚合 map 满时会漏记，同一聚合键首次并发插入也可能因 `BPF_NOEXIST` 冲突丢掉一次样本，源码没有为这些失败提供计数。`sum / count` 只能表示已记录样本的平均时长，`min` 和 `max` 在高并发下也只能看作近似值。

配对区间也有语义限制。程序既不读取 `contention_begin` 的 `flags`，也不区分 `contention_end` 的 `ret`，所以自旋、睡眠和获锁失败在这张 map 里是混在一起的。该内核的 mutex 慢路径可能在一次等待中多次发出 begin；程序会覆盖同一键的开始时间，最终只保留最后一次 begin 到 end 的区间，所以这里的数值对应的是这一段，和每次获锁的完整等待时长是两个量。map 里也没有 owner、持有时间、调用栈或等待者列表，重建锁依赖关系还得靠别的数据。

<!-- gracker-diagram: ch15-16-27-contention-pair-aggregate -->
![锁等待配对与聚合的漏样情况](../../assets/diagrams/ch15/ch15-16-27-contention-pair-aggregate.png)

图：同一线程对同名锁重复触发 begin 时，只保留最后一次的开始时间。end 取出并删除记录，再按进程和锁名聚合。程序不区分 flags 和 ret，首次插入冲突或容量不足会漏样，min/max 也存在竞态。

下面的命令用于读取聚合 map。读取后是否清空，应由采集规则预先确定，包括开始时间、结束时间以及是否在每个窗口前后删除条目；没有基线时先别清空累计数据：

```bash
adb shell su root bpftool map dump pinned \
  /sys/fs/bpf/lock_contention/map_bpfLockContention_contention_latency_map
```

`bpftool` 输出的是聚合 map 当前保存的键和值。我们做版本回归时固定采集时长和工作负载，按 TGID、锁名比较 count、sum 与平均等待时长，并同时记录 map 条目数是否接近 4096 上限以及 program 加载日志。

### 与既有 Android BPF 观测的关系

我们按问题把对应的程序和仍需补充的观测列在下表。

| 问题 | 程序 | 仍需补充的观测 |
|---|---|---|
| 哪个 UID 消耗 x86 CPU cycles | <code>cycle<wbr>Per<wbr>Uid</code> | <code>simpleperf</code> 细化到进程、线程、函数；调度 trace 解释等待 |
| 哪些 DMA-BUF 仍然存活 | <code>dmabuf<wbr>Iter</code> | fdinfo/sysfs/服务状态用于进程和子系统归因 |
| 系统被 kernel wakelock 阻止休眠多久 | <code>kernel<wbr>Wakelock<wbr>Duration</code> | wakeup source 统计或 ftrace 用于名称归因 |
| 指定内核锁等待多久 | <code>bpf<wbr>Lock<wbr>Contention</code> | <code>perf</code> 采样、调度 trace、源码路径用于解释调用者和影响 |

四组程序都没有在自身源码中写入 Perfetto packet（trace 中的协议消息），也没有定义 Perfetto data source。平台上的其他消费者可以读取 map 或 iterator，再转写到 Perfetto trace；所以只看到 BPF 程序已加载，推不出 Perfetto UI 中会出现对应 track。

### 调试顺序

1. 查看 `/system/etc/bpf/`，确认 `.bpf` 对象是否安装进设备镜像。
2. 查看 bpffs，确认 `bpfloader` 是否加载并 pin 了 program、map 或 link。
3. 核对产品 flag、CPU 架构和内核版本是否满足加载条件。
4. 从 tracefs、BTF 和内核配置确认 attach 点及所需类型信息存在。
5. 读取 map 或 iterator，并严格按照对应版本的源码结构解析字段。
6. 记录 desync 次数、map 条目是否接近容量上限，以及明确的采集起止时间；这四组聚合程序没有统一的“丢事件”计数。
7. 用 `simpleperf`、Perfetto、sysfs、fdinfo 或服务状态补充 program 没有提供的维度。

我们用这套顺序区分“对象未安装”“启动时未选择”“内核拒绝加载或 attach”“没有匹配事件”“用户态解析错误”等情况，看到空数据时先查链路，再归因到工作负载。

### 程序部分的源码索引

- [system/bpfprogs/Android.bp：四组 `.bpf` 对象的构建和架构限制](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/Android.bp)
- [cyclePerUid.c：sched_switch cycle 归因与五张 map](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/cyclePerUid.c)
- [dmabufIter.c：DMA-BUF iterator 的四字段输出](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/dmabufIter.c)
- [kernelWakelockDuration.c：全局 active 时间并集与初始化算法](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/kernelwakelockduration/kernelWakelockDuration.c)
- [kernelWakelockDuration_test.cpp：负值计时状态与初始化竞态测试](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/kernelwakelockduration/kernelWakelockDuration_test.cpp)
- [bpf_kernelwakelockduration.h：共享状态结构和固定路径](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-17.0.0_r1/progs/include/bpf_kernelwakelockduration.h)
- [bpfLockContention.c：begin/end 配对与聚合](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/locks/bpfLockContention.c)
- [bpf_lock_list.h：Android 17 的锁白名单](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/locks/include/locks/bpf_lock_list.h)
- [progs.aconfig：三组启动加载 flag](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/progs.aconfig)
- [bpfloader.rs：选择、加载、auto-attach 与 bpffs 固定规则](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-17.0.0_r1/loader/bpfloader.rs)
- [frameworks/native cpucycleperuid/lib.rs：x86 cycle、RAPL 与 C FFI](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/cpucycleperuid/lib.rs)
- [frameworks/native cpucycleperuid/Android.bp：x86_64 构建限制](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/cpucycleperuid/Android.bp)
- [Android 17 kernel dmabuf_iter.c：`iter/dmabuf` 内核实现](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/bpf/dmabuf_iter.c)
- [Android 17 kernel dma-buf.c：逐对象取引用与列表锁的持有范围](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)
- [Android 17 kernel wakeup.c：`combined_event_count` 语义](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/base/power/wakeup.c)
- [Android 17 kernel lock.h：contention begin/end tracepoint](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/lock.h)
- [Android BPF 官方文档：加载、权限与调试基础](https://source.android.com/docs/core/architecture/kernel/bpf)

## 小结

分析 Android eBPF 时，我们始终把四层事实分开核对：源码或对象是否存在、loader 是否选中并加载、program 是否成功 attach、消费端是否正确读取 map 或事件。hook 点决定 context 语义，map 决定聚合方式和丢数范围，SELinux、Kconfig、BTF、架构和产品 flag 共同决定设备能力。只看 `.bpf` 文件、bpffs 路径或空 map 都不足以得出性能结论，还要与 Perfetto、simpleperf、sysfs 或服务状态做交叉验证。

## 参考资料

- [ProfilingManager：API 级别与采集请求限制](https://developer.android.com/reference/android/os/ProfilingManager)
- [vmalloc 宏](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/vmalloc.h#148)
- [vmalloc_noprof 函数](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/vmalloc.c#4022)
- [UprobeStats APEX 的服务入口和桥接开关](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-17.0.0_r1/apex/Android.bp#30)
- [UprobeStats 模块加载器](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-17.0.0_r1/bpfloader/UprobeStatsBpfLoad.cpp#1063)
- [BPF 对象与 bpffs 的 SELinux 限制](https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/bpfdomain.te#12)
- [Android 16 r1 的平台对象定义](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-16.0.0_r1/Android.bp#30)
- [Android 16 r4 的 Rust 清单](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-16.0.0_r4/loader/bpfloader.rs#242)
- [timeInState 的 bucket 和键值布局](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-17.0.0_r1/progs/include/bpf_timeinstate.h#20)
- [Perfetto 的 android.cpu_per_uid 数据源](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/android_cpu_per_uid/android_cpu_per_uid_data_source.cc#45)
- [UID 与 CPU 簇的计数语义](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/cpu_per_uid_data.proto#21)
- [系统调用的参数和返回值字段](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/ftrace/raw_syscalls.proto#8)
- [bpftool link 查询语法](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/tools/bpf/bpftool/Documentation/bpftool-link.rst#23)
- [Android 17 Perfetto heapprofd：用途、Android 10 起可用与目标应用限制](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md#3)
- [Android common 6.18 proc 文档：进程文件描述符与 fdinfo](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst#2005)
- [Android common 6.18 bpffs：map 调试读取、格式警告与 iterator link](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/bpf/inode.c#250)
- [Android common 6.18 sched_ext 文档：ABI 不稳定性](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/scheduler/sched-ext.rst#357)
- [Android common 6.18 mutex：重复 contention begin 与带返回值的 end](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/locking/mutex.c#622)
- [Android 15 UprobeStats 系统二进制构建](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-15.0.0_r1/src/Android.bp#45)
- [Android 16 UprobeStats APEX 及构建开关](https://android.googlesource.com/platform/packages/modules/UprobeStats/+/refs/tags/android-16.0.0_r1/apex/Android.bp#37)
- [Android 17 adb shell：参数拼接、标准输入与伪终端选项](https://android.googlesource.com/platform/packages/modules/adb/+/refs/tags/android-17.0.0_r1/client/commandline.cpp#698)
- [Android 17 platform manifest](https://android.googlesource.com/platform/manifest/+/refs/tags/android-17.0.0_r1/default.xml)
- [Android 17 init.rc](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/rootdir/init.rc)
- [Android 17 netbpfload.rc](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/bpf/loader/netbpfload.rc)
- [Android 17 netbpfload.35rc](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/bpf/loader/netbpfload.35rc)
- [Android 17 NetBpfLoad.cpp](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/bpf/loader/NetBpfLoad.cpp)
- [Android 17 Rust bpfloader](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-17.0.0_r1/loader/bpfloader.rs)
- [Android 17 vendor Loader.cpp](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-17.0.0_r1/loader/Loader.cpp)
- [Android 17 bpfloader build definition](https://android.googlesource.com/platform/system/bpf/+/refs/tags/android-17.0.0_r1/loader/Android.bp)
- [Android 17 system BPF program build definition](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/Android.bp)
- [Android 17 timeInState.c](https://android.googlesource.com/platform/system/bpfprogs/+/refs/tags/android-17.0.0_r1/timeInState.c)
- [Android 17 libtimeinstate consumer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/cputimeinstate/cputimeinstate.cpp)
- [Android 17 KernelCpuBpfTracking JNI](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/com_android_internal_os_KernelCpuBpfTracking.cpp)
- [Android 17 gpuMem.c](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/bpfprogs/gpuMem.c)
- [Android 17 GpuMem consumer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/gpumem/GpuMem.cpp)
- [Android 17 GpuMem interface](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/gpumem/include/gpumem/GpuMem.h)
- [Android 17 GpuMem Perfetto producer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/tracing/GpuMemTracer.cpp)
- [Android 17 GpuMem Perfetto data source declaration](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/tracing/include/tracing/GpuMemTracer.h)
- [Android common kernel 6.18 sched tracepoints](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h)
- [Android common kernel 6.18 power tracepoints](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/power.h)
- [Android common kernel 6.18 GPU memory tracepoint](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/gpu_mem.h)
- [AOSP eBPF architecture documentation](https://source.android.com/docs/core/architecture/kernel/bpf)

**延伸阅读**：[5.2 DVFS、Thermal 与 Android 功耗管理](../../part1-fundamentals/ch05-cpu-power/02-dvfs-thermal-android-power.md) · [14.6 Android Tracing 基础设施与自定义 Trace](../ch14-perfetto/06-android-tracing-infrastructure-custom-trace.md) · [16.7 AOSP 源码阅读方法](../ch16-methodology/07-aosp-reading.md) · [26.14 eBPF 在线追踪与 Binder 语义重建](../../part5-app/ch26-observability/14-ebpf-atrace-online-tracing.md)
