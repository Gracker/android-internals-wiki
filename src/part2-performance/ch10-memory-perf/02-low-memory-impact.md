---
title: 低内存对系统性能的影响
chapter: '10.2'
section: '10.2'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-16'
last_idle_audit_at: "2026-12-16T14:46:34+08:00"
last_verified_against: AOSP android-17.0.0_r1; Android common kernel android17-6.18-2026-06_r6
confidence: high
sources:
- type: blog
  path: Cubox/kswapd介绍-2022-04-08.md
- type: blog
  path: Cubox/Linux内存变低会发生什么问题-2024-09-09.md
- type: blog
  path: Cubox/Android帝国之进程杀手--lmkd-2024-09-07.md
- type: research
  path: intake/research-feeds/2026-04-02-11-ch04-zram-multialgo-mglru-2025.md
- type: aosp
  path: platform/system/memory/lmkd/lmkd.cpp@android-17.0.0_r1
- type: aosp
  path: platform/system/memory/libmeminfo/libmemevents@android-17.0.0_r1
- type: aosp
  path: platform/frameworks/base/services/core/java/com/android/server/am/LowMemDetector.java@android-17.0.0_r1
- type: aosp
  path: platform/frameworks/base/services/core/java/com/android/server/am/CachedAppOptimizer.java@android-17.0.0_r1
- type: aosp
  path: platform/frameworks/base/services/core/java/com/android/server/am/MemoryLimiter.java@android-17.0.0_r1
- type: kernel
  path: kernel/common/mm/page_alloc.c@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/mm/vmscan.c@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/include/trace/events/vmscan.h@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/include/trace/events/compaction.h@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/mm/compaction.c@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/mm/workingset.c@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/mm/swap_state.c@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/mm/memory.c@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/mm/swapfile.c@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/drivers/block/zram/zram_drv.c@android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/kernel/sched/psi.c@android17-6.18-2026-06_r6
- type: aosp
  path: platform/external/perfetto/protos/perfetto/trace/ftrace/compaction.proto@android-17.0.0_r1
- type: aosp
  path: platform/external/perfetto/src/traced/probes/sys_stats/sys_stats_data_source.cc@android-17.0.0_r1
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://source.android.com/docs/core/perf/lmkd
- type: official
  path: https://docs.kernel.org/accounting/psi.html
- type: official
  path: https://perfetto.dev/docs/data-sources/memory-counters
tags:
  - low-memory
  - kswapd
  - direct-reclaim
  - lmkd
  - gc
  - memory-pressure
  - psi
  - zram
related_chapters:
- '4.1'
- '4.3'
- '4.4'
- '4.6'
- '10.1'
- '10.3'
---

# 低内存对系统性能的影响

低内存带来的性能损失没有固定顺序。系统可能回收 clean file page（未修改的文件页）、把匿名页换出到 ZRAM（内存中的压缩交换设备）、让分配线程进入 direct reclaim（同步直接回收），也可能终止 cached process（缓存进程）；Android 17 的 Memory Limiter 还会约束异常进程。这些路径各自消耗 CPU、I/O、内存带宽或启动时间。我们要确认的，就是同一段 Trace 里究竟是哪一条在起作用，办法是核对事件先后和因果关系。

> 源码基线：AOSP `android-17.0.0_r1`，适用 Android 10（API 29）至 Android 17（API 37）；回收、水位线、PSI、ZRAM 与页规整的内核源码按 `android17-6.18-2026-06_r6` 核对。


## 1. 从分配失败到回收

### 1.1 Zone 水位线与 kswapd

内存回收的起点在分配侧。Linux 把物理内存划分为多个 zone（内存区域），每个 zone 各自维护 `min`、`low`、`high` 等 watermark（水位阈值）。分配路径发现水位或碎片条件不满足、且允许 `__GFP_KSWAPD_RECLAIM` 等条件成立时，可尝试唤醒对应 NUMA node（内存节点）的 `kswapd` 后台回收线程；`mm/vmscan.c` 里的 `balance_pgdat()` 负责扫描和回收，回收完再尝试休眠。水位还参与分配快速路径、保留页和高阶分配的判断，空闲页有多少只是其中一项。

这条唤醒规则受多个条件影响：


- 分配请求的 order（连续页块阶数）、GFP flags（内核分配约束）、允许使用的 zone 与保留页各不相同。
- per-CPU page list（每 CPU 页缓存）、watermark boost（水位临时增量）、碎片和 compaction（内存规整）会改变分配慢路径。
- `kswapd0` 短暂运行属于正常回收；持续扫描、扫描收益低或频繁 wake/sleep 才值得追查。

对应的 6.18 内核源码位置：

- `mm/page_alloc.c`：watermark 检查、分配慢路径，以及 `wake_all_kswapds()` 调用 `wakeup_kswapd()` 的位置。
- `mm/vmscan.c`：`wakeup_kswapd()` 的唤醒条件、`balance_pgdat()`、`shrink_node()` 与 direct reclaim。
- `include/trace/events/vmscan.h`：kswapd、direct reclaim 和 LRU 扫描 tracepoint。

### 1.2 Direct reclaim

分配请求在快速路径上失败，同时又允许 `__GFP_DIRECT_RECLAIM` 时，发起分配的线程可能同步进入回收。空闲页低于 `min` 只是这个判断里的一项，分配 order、zone、reserve（保留页）、memcg（内存控制组）与 GFP 语义都要一起看。


Direct reclaim 占用的是当前线程自己的执行时间。线程可能在 CPU 上扫描页面，也可能因 throttle（限速）、swap 或 I/O 等待进入不可中断睡眠。我们在 trace 里看到主线程处于 `D` 状态时，先把它当作一条线索：用 `sched_switch` 划出等待区间，再查 blocked reason（阻塞原因）或内核调用栈。单看线程状态，分不出它在等什么。

### 1.3 回收成本来自哪里

不同页面的代价不同：

| 被处理的内存 | 回收动作 | 后续成本 |
| --- | --- | --- |
| clean file page | 丢弃页 | 再访问时可能发生 refault（页被回收后再次缺页），需要重新读取文件 |
| dirty file page（已修改的文件页） | 需要完成回写才可丢弃；回收时也可能跳过或等待 | 写回、等待与存储竞争 |
| anonymous page（匿名页） | 换出到 ZRAM 或其他 swap | 换入（swap-in）延迟；使用 ZRAM 时还要考虑压缩、解压的 CPU 开销 |
| slab / 内核缓存 | shrinker（内核缓存回收器）回收 | 由具体子系统决定 |
| 高阶物理页需求 | compaction / retry（规整后重试） | 页迁移、扫描与分配延迟 |


高阶分配还可能先尝试 compaction 再进 direct reclaim；失败之后是重试、规整、OOM 还是返回失败，由 GFP / order 条件决定，不同请求走的路径可以不同。

<!-- gracker-diagram: ed10-02-allocation-and-reclaim-conditions -->
![按分配请求分别判断后台回收、同步回收与物理页规整](../../assets/diagrams/ch10/ed10-02-allocation-and-reclaim-conditions.png)

图：固定 6.18 内核里分配条件与线程的关系示意，不是完整的 page_alloc 控制流。先按 node/zone、order、GFP、reserve 与碎片核对这次请求；各 zone 的 min/low/high 参与不同判断，不构成全机 free 的三级流水线。后台回收要等允许条件成立，才会唤醒对应 node 的 kswapd；快速尝试失败、GFP 与上下文都允许之后，当前分配线程才可能同步 direct reclaim。高阶需求还要连续块，基础页足够仍可能受碎片限制，部分路径先 compaction，后续 reclaim/retry/失败没有统一顺序。三种机制可以交叠，我们用同 TID 的事件、sched 与调用栈追当前关键路径；kswapd Running 与 main D 共现只是线索，D 也可能来自 Binder、文件系统、fence 等等待，回收也不保证产生磁盘 I/O。

Direct reclaim 会不会产生存储 I/O，取决于被处理的是什么页：clean file page 可以直接丢弃，匿名页在常见 Android 配置中可进入 ZRAM；设备若启用 ZRAM writeback（回写），部分数据也可能进入 backing device（后备存储设备）。所以我们分析时要把 vmscan、block I/O、ZRAM、refault 和线程状态放在一起看。

## 2. PSI 怎样描述系统停顿

Pressure Stall Information（PSI，资源压力停顿信息）统计的是任务因 CPU、memory 或 I/O 资源不足而停顿的时间。要判断一段停顿是不是内存造成的，我们先看 memory PSI 的这几个字段：


- `some`：至少有一个任务因内存压力停顿的时间占比或累计时间。
- `full`：所有非 idle（非空闲）任务同时因内存压力停顿的时间占比或累计时间。
- `avg10`、`avg60`、`avg300`：以 10、60、300 秒为尺度的指数移动平均百分比，不是对应窗口的精确算术平均。
- `total`：累计停顿时间，单位为微秒。

`full` 为零时，`some` 仍可能很高，个别线程也可能等了很久。反过来，多核设备上的 `full` 有增量，也说明不了当时整机所有线程都停了。这里的汇总方式是：6.18 内核先在每个 CPU 上判断停顿状态，再按各 CPU 的非空闲时间加权汇总。要定位到具体进程、页面或分配路径，我们还得查同一时间窗的回收事件和线程记录。

落到设备上，我们先跑这几条命令。前三条分别查看系统级 memory PSI、虚拟内存统计和已启用的交换区。`/proc/swaps` 列出交换区的名称、类型、容量、用量和优先级；要看 ZRAM 压缩后占了多少 RAM，还得读 §8.1 的 `mm_stat`。最后一条命令从 Android 11（API 30）起可用，把 `com.example.app` 换成目标包名。

```bash
adb shell cat /proc/pressure/memory
adb shell cat /proc/vmstat
adb shell cat /proc/swaps
adb shell dumpsys activity exit-info com.example.app
```

想知道这段时间换出了多少页，我们在窗口两端各读一次 `/proc/vmstat`，用后一次的 `pswpout` 减去前一次的读数。`pswpin`、`pgscan_direct` 等累计计数也这样看。`nr_free_pages` 则是采样时的空闲页数，两次读数之差只表示净变化。要回溯某次进程退出，得找当时的退出记录和日志，只凭当前的 PSI 读数定不了原因。

<!-- gracker-diagram: ed10-02-psi-task-sets-and-time-views -->
![PSI some / full 是不同任务集合，avg 与 total 的时间尺度也不同](../../assets/diagrams/ch10/ed10-02-psi-task-sets-and-time-views.png)

图：假设同一统计范围内只有 A、B 两个非空闲任务。在这个简化模型里，`some` 对应两者因内存压力停顿的时间并集，`full` 对应交集。图中时长仅作示意。从两条线程轨道重叠的时长，推不出整机 `full`。

要算一段时间内的停顿量，就记下两次采样的实际时刻，分别对 `some` 和 `full` 的 `total` 做差。两次采样的统计范围要一致，并确认计数器在两次采样之间没有重置过；做差的两端要来自同一层级，系统级读数只和系统级读数相减，cgroup 读数只和 cgroup 读数相减。

## 3. Android 17 的两个 PSI 消费者

### 3.1 lmkd

PSI 是内核统计出来的信号，Android 里有两条路径在消费它，我们先看 lmkd（low memory killer daemon，低内存终止守护进程）。它在 `init_psi_monitors()` 中选择策略：`use_new_strategy` 的默认值取决于产品配置，low-RAM 设备或未启用 `use_minfree_levels` 时使用新策略。旧策略也监听 PSI，但只支持 v1 memcg；`android-17.0.0_r1` 已将旧处理函数 `mp_event_common()` 标为 deprecated，注明 2026 年 12 月后不再支持 memcg v1。至于 `use_minfree_levels`，它影响的是进程终止策略；这版源码已不再用 `ro.lmk.use_psi=false` 切换压力信号。

新策略下 LOW 档关闭，MEDIUM 监听 partial stall（部分任务停顿），CRITICAL 监听 complete stall（所有非空闲任务停顿），后两档的阈值都可配置。PSI 事件到了只是第一步，lmkd 还要看 zone 水位、swap 余量和工作集抖动（thrashing），再结合进程的 `oom_score_adj`（进程受保护级别）和 footprint（内存占用）判断是否要终止进程、选哪个进程。

这里很容易把文件页反复读入和匿名页换入混在一起。在 6.18 内核上，新策略用 `workingset_refault_file` 的增量和文件页 LRU 的基准大小估算抖动，还会考虑上一窗口的抖动。要看从 swap 换入了多少页，查 `pswpin` 的增量。

排查 lmkd 选择目标时，我们以事件记录为准：

- 被杀 PID、UID 与进程名。
- 目标进程的 `oom_score_adj` 与 `min_oom_score`（这次选择允许的最低 OOM 分值）。
- kill reason（终止原因）、thrashing 数据。
- RSS、anon RSS、swap、DMA-BUF PSS/RSS。

杀进程的 adj 界限在不同设备、不同时刻都可能不同：进程状态、设备属性、OEM 策略和当时压力都会改变候选范围。

`kill_one_process()` 在 `reaper.kill()` 返回成功后调用 `ATRACE_INSTANT_FOR_TRACK()`，写入 `lmk,pid,reason,oomadj,min_oom_score,max_thrashing`。缺少 `kill_info` 时，`reason` 和 `max_thrashing` 都填 `-1`。正常压力选择路径还会写 `lowmemorykiller` 日志和统计。这个 instant（瞬时事件）只标记终止请求已提交，进程何时退出、收回了多少物理页要另查。

我们先对照这个用户空间事件和 logcat/statsd，再查设备上可用的退出记录。旧式 `lowmemorykiller/lowmemory_kill` 内核事件在现代设备上可能不存在。


### 3.2 system_server 的 LowMemDetector

`LowMemDetector` 是 system_server 内部的另一条 PSI 路径。Native 实现注册了三个 monitor：

| 内部等级 | PSI 类型 | AOSP Android 17 窗口与 stall |
| --- | --- | --- |
| LOW | `PSI_SOME` | 1 s 窗口内 15 ms |
| MEDIUM | `PSI_FULL` | 1 s 窗口内 30 ms |
| HIGH | `PSI_FULL` | 1 s 窗口内 50 ms |

这些窗口和 stall 数值是 `android-17.0.0_r1` 的 Framework 常量，拿到 OEM 分支上只当参考值，各分支可能设自己的性能阈值。

Java 的 LowMemThread 调用 JNI，通过 epoll 等待事件；同批事件取最高等级。已有压力时以 1 秒超时继续等待，无新事件则返回 NORMAL；无压力时无限等待。`criticalLowMemory` slice 标记的是这套检测器处于 CRITICAL 的区间，和原始 PSI full 停顿时长要分开看。ActivityManager 读取该状态后还可能使用覆盖值和进程数量等门限，再更新 memory factor 与进程统计。


LowMemDetector 与 lmkd 读取的是同一个 PSI 子系统，只是监听配置和动作不同：前者属于 system_server 状态管理，后者负责内存压力下的进程选择与终止。所以看到两个监听 fd（文件描述符），只说明两份监听配置各自注册了触发器，PSI 的停顿时间还是同一份。

<!-- gracker-diagram: ed10-02-psi-consumers-and-detector-state -->
![同一个 PSI 子系统供两个消费者各自注册触发器](../../assets/diagrams/ch10/ed10-02-psi-consumers-and-detector-state.png)

图：两个消费者各自向 PSI 注册 trigger，监听数不表示 PSI 停顿时间被重复记账。固定 r1 的 lmkd 按 use_new_strategy 和 low-RAM/minfree 等产品组合选策略：新策略 LOW 关闭、MEDIUM 对应 partial stall / CRITICAL 对应 complete stall，旧策略仍用 PSI 且仅支持 v1 memcg；minfree 也不是那个已经不存在的旧 use_psi 开关。收到事件后，还要看 watermark/swap/refault/thrashing/adj/footprint 等上下文，才决定是否选进程。LowMemDetector 则用三个 1 s 的固定 framework 窗口：some 15 ms、full 30 ms、full 50 ms；同批取最高，无压力时无限等待，已有压力至多等 1 s，无新事件回 NORMAL。Java 状态和 criticalLowMemory 区间还经 AppProfiler 的覆盖值/进程数门限更新 memory factor；critical slice 不是 raw full 停顿时长，这些阈值也不是全部 OEM 性能阈值。

## 4. lmkd kill 怎样转化为用户性能损失

评估一次 kill 的代价时，我们先看它到底释放了多少内存。cached process 退出后会释放它的地址空间与资源引用；实际能收回多少物理内存，取决于共享页、其他资源持有者与回收时机，跟被杀前 RSS 是两回事。用户再次访问且对应进程已不存在时，系统需要重新创建进程，加载代码与资源，初始化 Application / ContentProvider，并按入口恢复 Activity 和业务状态。这笔代价随包体、I/O、初始化工作、编译状态和系统压力浮动，一个固定毫秒数概括不了它。

评估低内存的产品影响时，我们至少要关联这几项：

<!-- gracker-diagram: ed10-02-kill-submission-to-return-evidence -->
![从终止请求标记到实际退出、用户返回与冷启动分别取证](../../assets/diagrams/ch10/ed10-02-kill-submission-to-return-evidence.png)

图：r1 的 `kill_one_process()` 中，如果 hook 已在别处释放了内存，或 `reaper.kill()` 失败，就不会写出这个 instant。箭头只表示记录之间的关联，单凭它断定不了死亡一定晚于标记。按 PID 和进程代次核对退出记录，另查共享页和同包其他进程持有的资源。用户回到同一入口时，先确认目标进程是否还在，再比较同一设备、同一入口下的返回间隔、冷热启动比例和恢复耗时。

1. lmkd kill 时间与原因。
2. 用户返回该 App 的时间间隔。
3. warm/hot resume（温启动或热恢复）变成 cold start（冷启动）的比例。
4. 冷启动 CPU、I/O、首帧与状态恢复。
5. 同一进程是否在短时间内反复启动和退出。

从 Android 11（API 30）起，App 可以用 `ActivityManager.getHistoricalProcessExitReasons()` 查询自身近期的 `ApplicationExitInfo`。系统只保留有限的历史记录，某次退出查不到，低内存终止仍然可能是原因。

统计前先查 `ActivityManager.isLowMemoryKillReportSupported()`。支持上报的设备可以用 `REASON_LOW_MEMORY` 识别低内存终止。如果设备不支持，进程因内存压力被终止时，`getReason()` 返回 `REASON_SIGNALED`，`getStatus()` 返回 `SIGKILL`。其他原因也能发出这个信号，所以要按进程和时间对照 lmkd 日志，`SIGKILL` 总数里哪些算低内存终止，以对照结果为准。

在 `android-17.0.0_r1` 上，Memory Limiter 触发的退出记录使用 `REASON_OTHER`，`getDescription()` 中包含 `MemoryLimiter:AnonSwap`。这类退出要单独统计。描述字符串供人阅读，格式不保证跨设备、跨版本稳定。

## 5. 全局低内存与 ART GC

ART GC 的频率主要由 App 的 allocation rate（分配速率）、live set（仍存活对象集合）、heap target（堆目标大小）、collector（垃圾收集器）和进程状态决定。全局 PSI 升高时，我们还说明不了前台 App 已切换到某种更重 GC；要下这个判断，得分别核对 GC 原因、收集器与执行片段。下面这些现象可能同时出现，我们要分别证明：

- App 自身分配率高、live heap 接近目标，GC slice（GC 轨迹片段）变密。
- kswapd、ZRAM 或 compaction 消耗 CPU，GC 并发线程获得的 CPU 时间减少。
- 分配线程进入 direct reclaim，allocation stall 与 GC pause 出现在相邻时间窗。
- cached process 被 Framework compact（压减进程驻留内存）或 freeze（冻结调度），属于进程驻留优化，和 ART 的 Java heap GC 分属两套机制。

60 Hz 一帧约 16.67 ms，120 Hz 一帧约 8.33 ms，刷新率越高，可供 GC pause、调度延迟和回收干扰使用的余量越小，能容忍的停顿也越短。是否掉帧仍要按实际 FrameTimeline（帧时间线）、GC slice 和调度时间判断，通用的 GC 毫秒阈值在这里立不住。

如果 GC 密度上升而 PSI、vmscan 和 kswapd 平稳，问题更可能来自 App allocation churn。若 PSI 和 direct reclaim 上升而 GC 不变，瓶颈可能位于系统回收或 I/O。两组信号重叠时，我们再检查 CPU 竞争和分配线程调用栈。


## 6. Android 17 中 `memevents` 与旧 `mm_events`

这两个名字容易混淆，我们先把它们指向的东西分开：

- `libmemevents`：Android 17 的 BPF（内核可编程观测机制）memory event 库。lmkd 的 `MemEventListener` 要求 direct reclaim begin/end 与 kswapd wake/sleep 注册成功；vendor kill 和 zone info 更新是可选事件。listener 不可用、必需事件或 epoll 注册失败时，回退到 vmstat（内核虚拟内存统计）；可选事件缺失时整个 listener 还能继续用。
- Perfetto `mm_events` service：旧版本中用于常驻启用 `kmem_activity` trigger 的脚本和 probe（探针）。

<!-- gracker-diagram: ch10-02-14-memevents-gates -->
![memevents 必需事件与可选事件分开](../../assets/diagrams/ch10/ch10-02-14-memevents-gates.png)

图：固定 r1 要求四个回收事件及 ring buffer/epoll 可用；vendor kill 与 zone info 事件缺失不会单独迫使 listener 整体回退。

在 `android-17.0.0_r1` 的 Perfetto `tools/`、`src/traced/probes/` 与 `test/configs/` 目录中，已经找不到旧 `mm_events` 工具、`kmem_activity_trigger` probe 及相应配置入口。所以在 Android 17 上排查时，`persist.mm_events.enabled`、`/vendor/etc/mm_events.cfg` 或 `mem.mm_events` SQL view（查询视图）都要先核验再用。OEM 或旧系统可能保留自己的版本，同样要从设备镜像和 trace schema（轨迹数据结构）核验。

我们排查时通用的数据来源，仍是 vmscan / compaction ftrace（内核函数跟踪事件）、PSI、vmstat、lmkd userspace event、进程统计和 App trace。


## 7. 用 Perfetto 还原压力时间窗

### 7.1 需要观察的事件

我们先把要观察的信号，以及每个信号能回答的问题列出来：

| 信号 | 能回答的问题 |
| --- | --- |
| `mm_vmscan_kswapd_wake/sleep` | 后台回收何时开始和结束 |
| `mm_vmscan_direct_reclaim_begin/end` | 哪个线程同步回收、持续多久 |
| `mm_vmscan_lru_shrink_inactive` | 对照 `nr_scanned` 和 `nr_reclaimed`，看扫描了多少页、收回了多少页 |
| `mm_compaction_begin/end` | 每段规整的起止、同步模式和结束状态；这两个事件都不带 `order` |
| `mm_compaction_try_to_compact_pages` | 直接规整请求的 `order`、GFP 标志和规整优先级 |
| memory PSI `some` / `full` | 采样间隔内两类内存停顿各增加了多久 |
| sched state / blocked reason | 目标线程正在运行、等待 CPU 或处于 D 状态 |
| ART GC slice | App GC 类型与时序 |
| lmkd instant / log | 谁被 kill、原因和候选边界 |
| `linux.process_stats` | 采样时可见的进程及其 RSS 变化，无法据此精确定位创建和退出时刻 |

复现低内存问题，可以从下面这份配置起步；buffer（轨迹缓冲区）和时长属于采集参数，按复现窗口调整。

```protobuf
buffers {
  size_kb: 65536
  fill_policy: RING_BUFFER
}
duration_ms: 30000

data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_wakeup"
      ftrace_events: "vmscan/mm_vmscan_kswapd_wake"
      ftrace_events: "vmscan/mm_vmscan_kswapd_sleep"
      ftrace_events: "vmscan/mm_vmscan_direct_reclaim_begin"
      ftrace_events: "vmscan/mm_vmscan_direct_reclaim_end"
      ftrace_events: "vmscan/mm_vmscan_lru_shrink_inactive"
      ftrace_events: "compaction/mm_compaction_try_to_compact_pages"
      ftrace_events: "compaction/mm_compaction_begin"
      ftrace_events: "compaction/mm_compaction_end"
      atrace_categories: "am"
      atrace_categories: "dalvik"
      atrace_categories: "memreclaim"
    }
  }
}

data_sources {
  config {
    name: "linux.process_stats"
    process_stats_config {
      scan_all_processes_on_start: true
      proc_stats_poll_ms: 1000
    }
  }
}

data_sources {
  config {
    name: "linux.sys_stats"
    sys_stats_config {
      meminfo_period_ms: 1000
      vmstat_period_ms: 1000
      stat_period_ms: 1000
      psi_period_ms: 1000
    }
  }
}

data_sources {
  config {
    name: "android.surfaceflinger.frametimeline"
  }
}
```

排查一次高阶分配时，我们先在分配线程上找 `mm_compaction_try_to_compact_pages`，读出 `order`，再沿同一 TID 找后续的 `begin/end`。内核在遍历 zone 之前记录请求，有的 zone 会跳过，一次请求也可能对应多段规整。只采到起止事件时，从规整时长或扫描范围都反推不出 `order`。

这份配置每秒轮询一次进程和 PSI，可能漏掉短暂的 RSS 峰值或整个短命进程。r1 的 `linux.sys_stats` 跳过 `avg10/60/300`，把 `/proc/pressure/memory` 中以微秒计的 `total` 转成纳秒写入 `total_ns`。比较相邻样本的差值时要对齐单位和时间窗；仅凭两个采样点，定位不到其中哪一帧发生了停顿。

Android 17 的 `atrace.cpp` 定义了 `memreclaim` 类别，启用 direct reclaim、kswapd 及可选的 lowmemorykiller 事件组。配置里也显式列出了 vmscan 事件，方便核对设备是否裁剪了类别。录制前先在 tracefs（内核跟踪文件系统）确认事件和字段，按设备能力删减。例如，`mm_vmscan_lru_shrink_inactive` 在 r1 里依赖通用 ftrace 事件解析。tracefs 中的事件格式不可读，或配置里把 `disable_generic_events` 设为 `true`，都会影响采集。这个开关从 Android 13 起可用，通常保留默认值即可。要查块 I/O、ZRAM 内部活动、阻塞原因或调用栈，还得另采相应数据。

FrameTimeline 要求 Android 12（API 31）及以上，录制前还要确认设备提供该数据源。Perfetto 文档注明不支持 SurfaceView，诊断这类画面时别只看应用窗口的帧轨道。


### 7.2 阅读顺序

1. 在卡顿、启动或 kill 附近划定时间窗。
2. 对照 memory PSI 的 `some`、`full` 增量和 vmstat 累计计数的差值，区分停顿时间与回收工作量。
3. 看 kswapd 与 direct reclaim，区分后台回收和分配线程同步回收。
4. 看 sched state、block I/O（块设备 I/O）与 ZRAM，识别 CPU 扫描、压缩、swap 或存储等待。
5. 对齐 GC slice、分配速率和可用的帧时间线，判断 App 分配与 GC 是否影响了这几帧。
6. 看 lmkd instant、日志和进程生命周期，确认回收后的启动代价。

“kswapd Running + 主线程 D 状态”共现，仍证明不了主线程因内存回收而阻塞。我们把主线程和回收关联起来，靠的是 direct reclaim event 或调用栈，同时还要排除 Binder、文件系统、GPU fence（GPU 同步栅栏）和其他不可中断等待。


## 8. 系统侧调优的手段与评估

定位到压力来源之后，我们再看系统侧能调什么、调完怎么评估。先从 ZRAM 开始。

### 8.1 ZRAM

ZRAM 用 RAM 保存压缩后的 swap page（交换页），提高匿名页的存储密度，同时占用物理内存和压缩/解压 CPU；部分设备还启用 writeback 或 recompression（重新压缩）。ZRAM 大小、压缩比、算法和 swappiness（交换倾向参数）的取值都因设备而异，要按具体设备分别确定。


下列节点保存交换与 ZRAM 的配置和运行统计：

```bash
adb shell cat /proc/swaps
adb shell cat /sys/block/zram0/mm_stat
adb shell cat /sys/block/zram0/comp_algorithm
adb shell cat /sys/block/zram0/recomp_algorithm
adb shell cat /proc/sys/vm/swappiness
adb shell cat /proc/sys/vm/page-cluster
```

节点是否存在取决于内核配置。`mm_stat` 可查看原始数据量、压缩后数据量、实际内存占用和页面状态；算法列表用方括号标出当前选择。

调 `page-cluster` 前，先看这次换入有没有走预读。6.18 内核的 `do_swap_page()` 在 swap cache 未命中、交换区带 `SWP_SYNCHRONOUS_IO` 标志且交换项引用计数为 1 时，直接走同步读取分支，跳过 `swapin_readahead()`。ZRAM 也可能走这条路径。

进入 `swapin_readahead()` 后，`page-cluster = n` 限制的是包含缺页本身在内的预读窗口，`0` 关闭额外预读。两条路径对「相邻」的定义不同：

- `swap_cluster_readahead()` 按 swap 空间的连续偏移选页，按 `2^n` 页计算窗口上限。
- 启用 VMA 预读且 `nr_rotate_swap` 为 0 时，`swap_vma_readahead()` 在同一 VMA（虚拟内存区域）内按缺页地址附近的虚拟地址选页。这里按 `2^min(n, 5)` 页计算窗口上限，还要受 VMA 和页表范围的约束。

窗口会参考上一次的大小，所以调小非零参数后，下一次预读不一定马上缩到新上限。窗口页数相同时，16 KiB 设备对应的字节数是 4 KiB 设备的四倍。实际读多少页还取决于访问模式和页面状态。是否调整参数，要看预读命中、解压 CPU、PSI 和 App 切换时延。

<!-- gracker-diagram: ch10-02-19-swap-readahead-scale -->
![page-cluster 是页数上限的对数尺度](../../assets/diagrams/ch10/ch10-02-19-swap-readahead-scale.png)

图：以稳定配置 `n = 3` 为例，窗口上限按 8 页计算，4 KiB 与 16 KiB 基础页分别是 32 KiB 和 128 KiB。实际预读量可能更少。

我们评估 ZRAM 改动时，要同时比较：


- `pswpin` / `pswpout`（累计换入/换出页数）、ZRAM 占用和压缩效率。
- memory PSI、direct reclaim 和 kswapd 时间。
- swap-in 后的启动、页面恢复和交互延迟。
- 压缩线程 CPU 与功耗。
- lmkd kill、refault 和 cached App 存活。

只提高压缩比可能增加 CPU 开销。`disksize` 是逻辑设备容量，设大时不会立即预分配等量 RAM。初始化设备就需要元数据，写入数据后还要算上压缩池和不可压缩页的占用。参数应按 SoC、RAM 档位和负载测试。

### 8.2 MGLRU

Multi-Gen LRU（MGLRU，多代最近最少使用）用 generation（代）记录页面访问热度，回收时优先选择较老的一代。Android 17 的 6.18 内核包含该路径，但设备是否启用要读取 `/sys/kernel/mm/lru_gen/enabled` 并核对配置。

评估 MGLRU 时，我们比较 refault、scan/steal（扫描页数/成功回收页数）、direct reclaim、PSI、swap 与冷启动回访。`enabled` 返回的是位掩码，它和 generation 编号是两回事。6.18 的接口定义固定：`0x0001` 是主开关，`0x0002` 和 `0x0004` 分别控制叶级和非叶级页表项访问位的批量清理。主开关关闭时也能写入有效值；硬件不支持的组件，即使写入也不会生效。


### 8.3 Cached App Optimizer

`CachedAppOptimizer` 同时包含 cached app compaction（缓存进程内存压减）与 freezer（进程冻结）逻辑。compaction profile 有 `SOME`（file）、`ANON` 和 `FULL`（file + anon），系统会根据 RSS、时间、swap 余量和配置决定是否执行或降级。

<!-- gracker-diagram: ch10-02-22-cached-compaction-resolution -->
![Cached App profile 还要经过降级和能力检查](../../assets/diagrams/ch10/ch10-02-22-cached-compaction-resolution.png)

图：固定 r1 里请求的 profile 不保证原样执行。我们先核对策略筛选、降级、能力与页面状态，再比较实际 RSS 和回访成本。

cached app compaction 经 `process_madvise` 或受支持的 memcg/task profile 请求压减驻留成本。`MADV_COLD` 主要把页降温，并不保证立刻降低 RSS；`MADV_PAGEOUT` 则尝试回收/换出，实际效果受页面和权限条件限制。它们保留业务对象的语义，对仍被持有的对象泄漏无能为力。Freezer 暂停 cached process 的调度，解冻时还要处理 Binder、文件锁和任务积压；它和物理页规整、ART GC 属于不同机制。


### 8.4 cgroup、Task Profiles 与 Android 17 Memory Limiter

Android 的 cgroup（控制组）抽象和 Task Profiles（任务资源配置）负责进程分组与资源策略，PSI 度量 stall（资源停顿），lmkd 在压力下选择进程。这三项职责各自独立，我们排查时要当成三件事分别核对。

Android 17 还在部分设备启用 App Memory Limiter。Framework 按进程状态选择配置，JNI 实际写入的是 cgroup `memory.high` 与 `memory.swap.max`；Swap 项还受开关控制。Java 侧 `swapHigh` 的命名和部分 `memory.swap.high` 注释，都跟实际写入的节点对不上。

r1 监控的组合指标是 `memory.stat` 中的 anon + shmem，再加 `memory.swap.current`，和 PSS、RSS 或 Java heap 的统计范围互不相同。组合指标超过配置后会撤销该进程的限制，并在 flag、包名和系统策略允许时请求 anomaly profiling；随后排队等待 30 秒再请求终止，实际执行还受禁杀配置、AMS 状态与消息调度影响。这条 Injector 路径只把 PID 传给 `killPids()`，没有用入参 UID 再核对一遍进程身份。退出归因按 §4 的 r1 规则核对。

<!-- gracker-diagram: ch10-02-24-memory-limiter-real-path -->
![Memory Limiter 要沿 JNI 和异步动作看](../../assets/diagrams/ch10/ch10-02-24-memory-limiter-real-path.png)

图：组合指标不是 PSS、RSS 或 Java heap。profiling 与终止都有条件；30 秒是固定 r1 的消息延迟，不是实际退出时刻保证。

我们用下列命令检查设备是否支持该机制，也可以在测试设备上验证受限场景：

```bash
adb shell am memory-limiter status
app_pid=12345  # 换成可重启测试进程的真实 PID
adb shell am memory-limiter manual "$app_pid" 30
```

命令在未启用 Memory Limiter 的设备上没有效果。这里的 `30` 在固定 r1 中经 Java 乘以 `1024 * 1024`，作为内存与 Swap 两项的 MiB 输入；帮助文字仍写 PERCENT，但执行代码没有做百分比换算。`manual … none` 先解析成 `-1`，再乘成 `-1048576`，JNI 对该值跳过节点写入，靠它撤销现有限制并不可靠；`max` 也不被这份 shell 解析器接受。

测试后应重启目标进程，再读新进程的 cgroup 节点，确认限制是否恢复。Android 17 行为变更文档列出了 `max` 和 `none` 的撤销用法，这套用法在 `android-17.0.0_r1` 上的实际效果，要按上面的解析结果核对。手动值只用来验证恢复流程，别拿它推导产品阈值。

<!-- gracker-diagram: ch10-02-25-manual-limit-version-trap -->
![手动测试要核对单位与撤销路径](../../assets/diagrams/ch10/ch10-02-25-manual-limit-version-trap.png)

图：固定 r1 的 max 也不被 shell 解析器接受。手动值只能用来验证恢复流程，靠它推不出产品阈值。

## 9. App 与低 RAM 产品适配

系统侧之外，App 自己也要按设备档位做适配。判断档位时，`ActivityManager.isLowRamDevice()` 返回设备的 low-RAM（低内存设备）配置结果。r1 的可调试版本还可以强制开启这一模式，物理 RAM 大小在这里只能当参考。`getMemoryClass()` 给出的是应用堆的近似预算，单凭它推不出进程 PSS 上限。


我们可以按产品档位调整 App 的这几处：

- 图片解码尺寸、内存缓存与预取窗口。
- 列表、地图瓦片、消息和模型的内存页数。
- WebView、Codec、Camera、Surface 与后台进程的并发数量。
- 非必要 SDK 与进程的初始化时机。
- 冷启动状态恢复和 cached process 被 kill 后的数据加载。

Android Go Edition 是一组面向低内存设备的产品配置与系统应用策略，同样要按产品配置来判断，物理 RAM 大小说明不了问题。我们的测试范围要覆盖真实 Go / low-RAM 设备、普通 4 KB 与 16 KB page size 设备，以及启用和未启用 Android 17 Memory Limiter 的产品。

### 9.1 `onTrimMemory()`

Android 17 App 侧稳定可用的状态提示包括 `TRIM_MEMORY_UI_HIDDEN` 与 `TRIM_MEMORY_BACKGROUND`。`TRIM_MEMORY_RUNNING_*`、`MODERATE`、`COMPLETE` 自 API 34 起不再投递，并在 API 35 标为 deprecated。

我们在这个回调里要做的，是 UI 隐藏和进入后台状态时缩减可重新生成的缓存、停止预取并关闭界面资源。这个回调既不带 PSI 数值，也顶替不了 hard memory budget（内存硬上限）；主动 `System.gc()` 释放不了仍被引用的对象，还会干扰正常调度。


## 10. 诊断表

| 现象 | 需要验证 | 常见方向 |
| --- | --- | --- |
| kswapd 活跃，direct reclaim 少 | 后台 scan/steal、refault、ZRAM CPU | 工作集、文件页、MGLRU、ZRAM |
| App 线程出现 direct reclaim | GFP 调用栈、持续时间、回收结果 | 减少峰值分配、预分配、系统余量 |
| memory PSI full 升高 | sched、I/O、vmscan、并发任务 | 系统级停顿来源 |
| lmkd kill 后冷启动增加 | kill reason、`oom_score_adj`、返回间隔 | 降低后台内存占用、状态恢复 |
| GC slice 变密，PSI 平稳 | allocation rate、live heap | App churn、对象生命周期 |
| PSI 与 GC 同时升高 | CPU 竞争、分配线程、FrameTimeline | App 分配与系统压力分别处理 |
| ZRAM 使用高且切回慢 | pswpin/out、解压 CPU、page-cluster | 容量、算法、预读与工作集 |
| Android 17 r1 `MemoryLimiter:AnonSwap` | exit-info、anomaly profile（异常诊断数据）、进程状态 | 单进程预算、泄漏、恢复 |


## 版本边界

- Android 10 起，userspace lmkd 支持 PSI 检测，内核需启用 `CONFIG_PSI`。
- Android 11（API 30）起可查询 `ApplicationExitInfo`，低内存原因的上报能力因设备而异。
- Android 12（API 31）起可在支持的设备上使用 FrameTimeline。
- Android 14（API 34）起，App 不再收到旧的运行时压力 trim levels。
- Android 15（API 35）起，AOSP 支持 16 KB page size 设备；内存基线要按 page size 分组。
- Android 17（API 37）的 lmkd 直接初始化 PSI monitors，并优先使用 BPF `libmemevents` 观察回收事件，失败时回退到 vmstat。
- Android 17 在部分设备启用 App Memory Limiter。§4 的退出原因和 §8.4 的命令解析以 `android-17.0.0_r1` 为准。
- 内核机制以 `android17-6.18-2026-06_r6` 的 vmscan、PSI、ZRAM、MGLRU 与 compaction 为准。

## 检查清单


- 是否把 kswapd、direct reclaim、PSI 与 lmkd 当作不同来源的记录分别核对？
- D 状态（不可中断睡眠）是否有 blocked reason、调用栈或 direct reclaim event 支撑？
- clean file reclaim、ZRAM、dirty writeback 与 refault 是否分开？
- lmkd kill 是否记录 PID、adj、reason、RSS、swap 与 DMA-BUF？
- GC 变密是否有 App allocation rate 与 live heap 的记录支撑？
- 是否误用 Android 17 已删除的 Perfetto `mm_events` service？
- ZRAM 与 MGLRU 参数是否经过同设备 A/B 对照测试，而非套用固定值？
- cached app compaction、freezer、ART GC 与物理页 compaction 是否分开？
- 是否先核对低内存退出原因的上报能力，再按设备版本区分 lmkd 和 Memory Limiter？
- 低 RAM 档位是否来自产品配置和实机，而非固定 GB 线？

## 与其他章节的关系

- [4.1 Android 与 Linux 内存管理全景](../../part1-fundamentals/ch04-memory/01-android-linux-memory-overview.md)：进程内存口径，以及 watermark、reclaim、swap 与 compaction 等系统物理页机制。
- [§4.3 Low Memory Killer](../../part1-fundamentals/ch04-memory/03-lmkd-freezer-memory-pressure.md)：lmkd 选择策略与进程优先级。
- [§4.4 App 内存优化](../../part1-fundamentals/ch04-memory/04-app-memory-optimization.md)：App hard budget、trim 与资源生命周期。
- [10.1 App 内存分析与案例](01-app-memory-analysis-cases.md)：PSS、RSS、Graphics、heap 与退出信息。
- [§10.3 内存抖动与频繁 GC](03-memory-churn.md)：allocation rate、GC 与帧时间。

## 参考资料

- [AOSP `lmkd.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/memory/lmkd/+/refs/tags/android-17.0.0_r1/lmkd.cpp)
- [AOSP `libmemevents`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/libmemevents/)
- [AOSP `LowMemDetector.java`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/LowMemDetector.java)
- [AOSP `LowMemDetector.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_LowMemDetector.cpp)
- [AOSP `CachedAppOptimizer.java`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/CachedAppOptimizer.java)
- [AOSP `MemoryLimiter.java`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java)
- [AOSP `atrace.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/cmds/atrace/atrace.cpp)
- [Kernel `mm/page_alloc.c`（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/page_alloc.c)
- [Kernel `mm/vmscan.c`（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/vmscan.c)
- [Kernel vmscan tracepoints（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/vmscan.h)
- [Kernel PSI documentation](https://docs.kernel.org/accounting/psi.html)
- [Kernel ZRAM documentation](https://docs.kernel.org/admin-guide/blockdev/zram.html)
- [Kernel Multi-Gen LRU documentation](https://docs.kernel.org/admin-guide/mm/multigen_lru.html)
- [Android lmkd documentation](https://source.android.com/docs/core/perf/lmkd)
- [Android cgroups and Task Profiles](https://source.android.com/docs/core/perf/cgroups)
- [Perfetto memory counters](https://perfetto.dev/docs/data-sources/memory-counters)
- [Android 17 App memory limits](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits)
- [Android `ComponentCallbacks2`](https://developer.android.com/reference/android/content/ComponentCallbacks2)
- [AOSP MemoryLimiter JNI（固定 r1，实际节点与组合指标）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp)
- [AOSP MemoryLimiter shell 解析（固定 r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java)
- [Kernel VM sysctl（固定 6.18，page-cluster 与 swappiness）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/sysctl/vm.rst)
- [Perfetto ProcessStatsConfig（固定 r1）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/process_stats/process_stats_config.proto)
- [Android `ApplicationExitInfo`：低内存原因的上报条件](https://developer.android.com/reference/android/app/ApplicationExitInfo#REASON_LOW_MEMORY)
- [Android `ActivityManager`：退出历史与低内存上报能力](https://developer.android.com/reference/android/app/ActivityManager)
- [Perfetto FrameTimeline：系统版本与 SurfaceView 限制](https://perfetto.dev/docs/data-sources/frametimeline)
- [Perfetto 规整事件字段（r1）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/ftrace/compaction.proto)、[PSI 采样实现](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/sys_stats/sys_stats_data_source.cc#499)
- [Kernel 规整事件字段](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/compaction.h#101)、[直接规整入口](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/compaction.c#2850)
- [Kernel PSI 多核汇总](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/psi.c#375)、[工作集 refault](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/workingset.c#535)
- [Kernel 换入分支](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/memory.c#4673)、[swap 预读选页](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/swap_state.c#820)、[交换区标志](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/swapfile.c#3605)、[ZRAM 设备能力](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/block/zram/zram_drv.c#3372)
