---
title: Perfetto CPU 频率与 DVFS 关联分析
chapter: '14.9'
section: '14.9'
status: finalized
applicable_versions: Android 9 (API 28) - Android 17 (API 37)
last_verified: '2026-12-27'
last_verified_against: Android 17 android-17.0.0_r1 Perfetto collectors, importers, public prelude, counters, android.frames.timeline and Profiling; android17-6.18-2026-06_r6 CPUFreq, CPUIdle and schedutil; native Trace Processor 57.2/58.2 synthetic traces and SQL; arXiv 2507.02135v1 sections 3, 4 and 6 (Android 13, Pixel 7/7 Pro, Tensor G2)
last_idle_audit_at: '2026-12-27T22:44:07+08:00'
last_rework_at: '2026-08-07T21:35:15+08:00'
confidence: medium-high
tags:
- perfetto
- cpu-frequency
- dvfs
- power
- scheduling
related_chapters:
- '5.1'
- '5.2'
- '11.1'
- '14.3'
sources:
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/cpu-freq.md
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/common/cpu_freq_info.cc
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/linux/cpu/frequency.sql
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/linux/cpu/idle.sql
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/tables/metadata_tables.py
- type: source
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/cpufreq_schedutil.c
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/pm/cpufreq.rst
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/pm/cpuidle.rst
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/cpufreq.c
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpuidle/cpuidle.c
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/concepts/config.md
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/concepts/buffers.md
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/sys_stats/sys_stats_config.proto
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/sys_stats/sys_stats_data_source.cc
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/ftrace_parser.cc
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/system_probes_parser.cc
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql
- type: source
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: paper
  path: https://arxiv.org/abs/2507.02135
- type: obsidian
  path: Cubox/Perfetto查看CPU 频率部分指导-2026-05-03.md
- type: obsidian
  path: 论文/Android-2026-05-15-DVFS-LLM-Performance/03-精读.md
last_review_finalize_at: '2026-08-08T14:05:39+08:00'
---

# Perfetto CPU 频率与 DVFS 关联分析

排查卡顿或启动耗时时，我们常想知道：线程处于 Running 状态时，所在 CPU 报告了什么频率？在 Perfetto 里，把线程的调度轨道和对应 CPU 的 Frequency 轨道按时间对齐，就能查到有频率样本覆盖的那部分 Running 时间。线程迁了核，频率轨也得跟着换。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。


分析 DVFS（Dynamic Voltage and Frequency Scaling，动态电压与频率调节）时，要分清三个值：governor 提出的目标、CPUFreq 或驱动报告的频率、硬件执行时的有效频率。Perfetto 的频率轨可以来自内核事件，也可以来自 `linux.sys_stats` 对 sysfs（Linux 向用户空间暴露内核状态的虚拟文件接口）的轮询。只看这条轨道，既还原不出 governor 最初的请求，也算不出某段代码获得了多少有效执行周期。


要核对轨道里有哪些数据，查平台侧的 Perfetto 采集实现、Trace Processor 表和 ProfilingManager 配置；解释频率和空闲事件，再看内核的 CPUFreq、CPUIdle 与 schedutil。端侧 LLM（Large Language Model，大语言模型）实验用来观察多个硬件域的 governor 如何协同，数据只适用于论文中的 Pixel 7 / Pixel 7 Pro、Android 13、Tensor G2 和特定推理栈。


## 频率轨记录的是什么

Linux CPUFreq 允许驱动自行选择性能状态，绕过通用 governor。分析使用 `schedutil` 的设备时，我们要分清 policy、governor 和 scaling driver：

- policy 表示一组共享硬件性能控制接口的 CPU，并维护允许的最小、最大频率与当前频率；
- governor 根据利用率、时序约束等信息提出目标频率；
- scaling driver 把目标提交给硬件，硬件仍可能受固件、温控或内部控制影响。


`schedutil` 走 `get_next_freq()` 时，用利用率、CPU capacity（相对算力）和参考频率计算候选值。Android vendor hook（供厂商插入定制逻辑的钩子）给出非零值时采用厂商映射，否则走 `map_util_freq()`。不能复用缓存目标时，`cpufreq_driver_resolve_freq()` 再按 policy 上下限和驱动能力解析频点。单 CPU 的 policy 在支持快速切换、驱动提供 `adjust_perf` 且利用率具备频率不变性时，还可以直接调整性能水平，跳过这条频点映射路径。[Android 17 schedutil 源码](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/cpufreq_schedutil.c)

排查升频晚，先看设备上 `rate_limit_us` 放在哪。以 `/sys/devices/system/cpu/cpufreq/` 为起点，驱动要求各 policy 独立配置时，读 `policy*/schedutil/rate_limit_us`；共用配置时，读 `schedutil/rate_limit_us`。`sugov_init()` 只在新建参数时用 `cpufreq_policy_transition_delay_us(policy)` 初始化这个值，复用全局参数的 policy 沿用已有设置。它限制常规更新的频率，policy 限制变化等情况可以跳过时间检查。两次变频事件的间隔不能直接当作这个参数的值。

<!-- gracker-diagram: ed14-09-cpufreq-policy-governor-hook-and-driver -->
![policy 约束下的 schedutil 映射与驱动解析](../../assets/diagrams/ch14/ed14-09-cpufreq-policy-governor-hook-and-driver.png)

图：以各 policy 独立初始化参数、按频点调节的路径为例。图中的更新间隔指初始限速参数，硬件或固件如何响应还要看设备反馈。

内核把什么值写进 `power/cpu_frequency`？普通切换在 `CPUFREQ_POSTCHANGE` 通知中记录 `freqs->new`。即使驱动报告切换失败，`cpufreq_notify_post_transition()` 也会先发这次通知，再交换新旧值，补发回到原值的通知。看到一次短促的升频紧接着降频，不能据此认定硬件在高频驻留过。快速切换则记录驱动返回的非零 `freq`，返回 0 时直接退出。两条路径都可以为同一 policy 的各个在线 CPU 分别记录事件。[Android 17 CPUFreq 切换实现](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/cpufreq.c#345)

频率数据能回答到哪一步，可以按下面的强弱理解：

| 数据 | 能证明什么 | 不能单独证明什么 |
|---|---|---|
| `power/cpu_frequency` | CPUFreq 切换路径上报的频率值 | governor 原始目标、切换是否成功或硬件在该频点的驻留时间 |
| `linux.sys_stats` | 读取成功时的 sysfs 频率快照 | 两次轮询之间的瞬时切换 |
| `power/cpu_frequency_limits` | policy 设置路径报告的最小、最大频率约束 | 约束由 thermal、Power HAL 还是厂商逻辑触发 |
| `cpuinfo_cur_freq` /<br>`cpuinfo_avg_freq` | 驱动具备相应反馈能力时，更接近硬件观测 | 所有设备都实现并允许读取 |
| PMU（Performance Monitoring Unit，性能监控单元）/ AMU（Activity Monitor Unit，活动监控单元）与硬件功耗计 | 实际执行、周期或能耗的补充证据 | 单靠 Perfetto cpufreq 轨无法替代这些数据 |

Android 17 的 Perfetto 文档和 proto（Protocol Buffers 配置定义）注释写的是 `cpuinfo_cur_freq`，同版本的 `CpuFreqInfo::ReadCpuCurrFreq()` 读的却是 `scaling_cur_freq`。后者多数情况下表示 scaling driver 最近请求的 P-state（处理器性能状态）。启用 `CONFIG_CPUFREQ_ARCH_CUR_FREQ` 且架构接口返回正值时，内核优先报告该值。即便如此，也不能把快照当作整个区间的硬件频率。另读 `cpuinfo_avg_freq` 时要确认平台支持硬件反馈，ARM 上 CPU 空闲时读取还可能返回 `EAGAIN`。[Android 17 Perfetto 采集实现](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/common/cpu_freq_info.cc) [Android 17 CPUFreq 文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/pm/cpufreq.rst)

<!-- gracker-diagram: ed14-09-software-frequency-sources-and-hardware-boundary -->
![三种频率来源都先按软件报告解释](../../assets/diagrams/ch14/ed14-09-software-frequency-sources-and-hardware-boundary.png)

图：普通切换通知、快速切换的驱动返回值和 sysfs 快照都可能出现在频率轨上。轮询读不到内容或解析失败时会填 0，先查数据是否有效，不能据此判断 CPU 已经停钟。

## 采集入口：事件、轮询和系统信息

以系统设置包为例，这份 TraceConfig 请求采集频率、上下限、空闲、调度、轮询快照和可用频点，同时记录进程身份、应用绘制标记与 FrameTimeline。缓冲区和 10 秒窗口要按复现过程及丢数情况调整。`500 ms` 沿用 Perfetto 官方示例，只适合补充初始快照、观察慢变化。要看一帧内的调频时序，还得保留事件采集。

CPU 频率与 idle 数据源从 Android 9 起可用，配置格式和帧数据另有限制：

- Android 9 只接受二进制 TraceConfig。Android 10 起可用 `--txt` 传下面的文本，自动化采集仍建议用二进制，避免字段改名等变化破坏脚本。Android 12 之前的非 root 设备通过 `adb shell perfetto -c -` 从标准输入传配置。[Perfetto 配置格式与 Android 限制](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/concepts/config.md)
- FrameTimeline 要求 Android 12 或更高版本。旧设备要移除这个数据源，改用对应版本的帧模型。Android 17 这版 [FrameTimeline 文档](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/frametimeline.md) 仍将 `SurfaceView` 列为不支持，分析这类内容时不要假定帧轨完整。

```protobuf
duration_ms: 10000
buffers { size_kb: 40960 fill_policy: RING_BUFFER }

data_sources: {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "power/cpu_frequency"
      ftrace_events: "power/cpu_frequency_limits"
      ftrace_events: "power/cpu_idle"
      ftrace_events: "power/suspend_resume"
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      ftrace_events: "sched/sched_wakeup_new"
      atrace_categories: "gfx"
      atrace_categories: "view"
      atrace_apps: "com.android.settings"
    }
  }
}

data_sources: {
  config {
    name: "linux.sys_stats"
    sys_stats_config {
      cpufreq_period_ms: 500
    }
  }
}

data_sources: {
  config {
    name: "linux.system_info"
  }
}

data_sources {
  config {
    name: "linux.process_stats"
    process_stats_config { scan_all_processes_on_start: true }
  }
}

data_sources {
  config { name: "android.surfaceflinger.frametimeline" }
}
```

`linux.ftrace` 通过内核 tracepoint（预先定义的静态事件点）记录 `power/cpu_frequency` 的上报时刻，`linux.sys_stats` 补充快照，`linux.system_info` 在采集开始时提供一次可用频点列表。按 [Android 17 Perfetto CPU frequency 文档](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/cpu-freq.md)，许多由硬件自行调频的现代 Intel 平台没有这类切换事件，也不提供上述频点列表。其他平台也要核对版本、驱动、内核配置、权限和 sysfs 导出情况。


只抓切换事件时，如果 CPU 一直保持原频点，短 trace 里可能连一个样本都没有。轨道左侧空白只能说明缺少初值，CPU 当时是否在运行要看调度和 idle 轨。轮询能补快照，但会漏掉采样点之间的切换。调整 `cpufreq_period_ms` 时，[proto 注释](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/sys_stats/sys_stats_config.proto#67) 要求大于 10 ms，以免占用过多 CPU；[采集实现](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/sys_stats/sys_stats_data_source.cc#57) 用 0 关闭轮询，把小于 10 ms 的正值提高到 10 ms。同一份 sys_stats 配置中，各启用项调整后的周期还须是最短周期的整数倍。

这份配置用 Android 17 的 protobuf 定义编译，SQL 示例用原生 Trace Processor 57.2 和 58.2 导入合成 trace 验证。验证范围是配置解析、数据导入和查询结果，不涉及 Android 设备录制、内核或 ART 构建、硬件频率反馈或功耗实测。


`power/cpu_frequency_limits` 值得与频率事件一起抓：内核在 policy 限制更新时记录 `min_freq`、`max_freq` 和 policy 的代表 CPU。它回答的是“当时的上限允许到多少”，governor 曾请求过什么要靠别的数据回答；看到上限偏低时，“governor 只请求了低频”和“被限频”两种解释都还成立，区分它们还得继续查。同一次 policy 设置也可能报告与前次相同的上下限，我们先比较前后数值，再讨论变化；限制来自 thermal、Power HAL、节电模式还是厂商代码，也要分别确认。[Android 17 CPU frequency tracepoint](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/power.h) [Android 17 cpufreq core](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/cpufreq.c)

<!-- gracker-diagram: ch14-09-09-limits-not-request -->
![policy 上下限没有记录 governor 目标请求](../../assets/diagrams/ch14/ch14-09-09-limits-not-request.png)

图：比较连续上下限值，判断当时是否允许更高频率。 相同限制可重复上报；只见上限时低请求与限频都有可能，来源需另查。

## Running、Runnable、idle 与频率

把频率轨和线程轨道叠在一起看，同一个频率值要结合线程状态来解读：

| 观察组合 | 当前证据支持的判断 | 应补的证据 |
|---|---|---|
| Running 长，报告频率高 | 线程获得 CPU，执行时间较长 | 调用栈、函数采样、缓存与内存停顿、PMU |
| Running 长，报告频率低 | 低频、限频或低容量 CPU 值得检查 | policy limit、thermal、uclamp、CPU capacity、硬件频率反馈 |
| Runnable 长 | 线程可运行却在等待 CPU | 同 CPU 的运行者、优先级、调度类、CPU 压力 |
| S 状态长 | 线程处于可中断睡眠，等待事件或资源 | 锁、条件变量、Binder 进程间通信、futex（用户态同步所用的内核等待机制）、定时器 |
| D 状态长 | 不可中断等待 | I/O、驱动、内核阻塞原因 |
| CPU idle，频率轨保留高值 | 频率值可能是进入 idle 前的残留 | `cpuidle`、唤醒源、设备功耗 |

Running 时间也换算不成“CPU 算力已用满”：相同 wall time（墙上时钟经过的时间）下，指令级并行度、缓存未命中、内存带宽、分支预测、SMT（Simultaneous Multithreading，同时多线程）/共享资源和迁核都会改变有效吞吐。所以我们把频率分析当作定位相关性的工具，根因判断再交给调用栈、硬件计数器和对照实验。

<!-- gracker-diagram: ch14-09-10-state-evidence -->
![线程状态决定频率关联的含义](../../assets/diagrams/ch14/ch14-09-10-state-evidence.png)

图：Running 是获得 CPU 的区间，Runnable 是等待 CPU；S/D 还需等待原因。 高频 Running 仍可受缓存、内存、分支或共享资源限制。

我们分析 App 卡顿时，沿着下面的顺序读：

1. 在 UI 线程或 RenderThread 找到对应帧和慢 slice（Perfetto 中有起止时间的事件区间）。
2. 统计 slice 内 Running、Runnable、Sleeping 与 D 状态。
3. 只对 Running 子区间关联 `ucpu`、逻辑 CPU、capacity、频率和 idle 状态。
4. 向前覆盖足够的负载建立阶段，观察唤醒、迁核、policy 限制与升频次序。观察窗应由 workload 周期决定，不套固定毫秒数。
5. 用调用栈、thermal（温控状态）、uclamp（utilization clamp，调度器利用率约束）、Power HAL（电源硬件抽象层）或 PMU 证据验证假设。


`cpu_idle_counters`（CPUIdle 状态区间表）把原始退出值 `4294967295` 转成 `-1`，表示回到 active。别把 `0` 也算成 active：在 [CPUIdle 入口](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpuidle/cpuidle.c#258)，内核先记录准备进入的状态索引，再调用驱动的 `enter()`。索引可以从 0 开始，数值越大通常表示越深的空闲状态。比较前先核对目标 CPU 的状态定义，入口事件本身不能证明硬件在该状态驻留了多久。

<!-- gracker-diagram: ch14-09-12-idle-normalization -->
![CPUIdle 原始退出值被规范为 active](../../assets/diagrams/ch14/ch14-09-12-idle-normalization.png)

图：退出值规范为 `-1`，非负值按目标 CPU 的 idle state 定义解读。即使在同一台设备上，也要核对不同 CPU 的状态编号能否直接比较。

CPUIdle 的两个参数经常被一起引用。target residency 回答“在这个状态停留多久才划算”：进入某个状态后至少停留多久才比浅层状态更节能，其中包含进入成本。exit latency 回答“醒来要等多久”：它是唤醒后恢复到可执行第一条指令的最坏延迟；若唤醒发生在进入状态的过程中、硬件必须先完成进入再退出，该上界还须覆盖相应进入阶段。短任务的首段延迟可能同时来自 idle 退出与升频，所以我们观察任务时，要看唤醒前后的完整区间。[Android 17 CPUIdle 文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/pm/cpuidle.rst)

<!-- gracker-diagram: ch14-09-13-idle-exit-boundary -->
![target residency 与 exit latency 是不同约束](../../assets/diagrams/ch14/ch14-09-13-idle-exit-boundary.png)

图：residency 判断进入状态是否划算，exit latency 约束唤醒到首条指令的最坏延迟。 若进入中唤醒且必须完成进入，exit latency 上界也应覆盖相关进入阶段。

## policy、cluster 与 CPU 标识

CPUFreq policy 是调频控制域，cluster 是处理器拓扑或容量分组。很多 Android SoC 按 cluster 调频，多个逻辑 CPU 共享一个 policy。但一个 cluster 也可能有多个 policy。看到几条轨道同步变化，先核对共享控制接口的 CPU 有哪些，再判断它们是否属于同一个 cluster。

<!-- gracker-diagram: ch14-09-14-policy-topology -->
![CPUFreq 控制域与 cluster 拓扑分别确认](../../assets/diagrams/ch14/ch14-09-14-policy-topology.png)

图：同步频率可以提示共享控制域，cluster 的定义另用 sysfs 和目标设备源码确认，capacity 与频点集合仅作交叉校验。

本地设备上，`policy*/related_cpus` 和 `policy*/affected_cpus` 是判断共享控制接口的直接依据。下面的命令读取 policy 成员、频率限制、governor 和可用频点。

```bash
adb shell 'for p in /sys/devices/system/cpu/cpufreq/policy*; do
  echo "[$p]"
  for f in related_cpus affected_cpus scaling_min_freq scaling_max_freq \
           scaling_governor scaling_available_frequencies; do
    if [ -r "$p/$f" ]; then
      printf "%s: " "$f"
      cat "$p/$f"
    fi
  done
done'
```

输出中的 `related_cpus` 包含 policy 关联的在线和离线 CPU，`affected_cpus` 表示当前在线且受该 policy 影响的 CPU。部分厂商设备只导出其中一部分文件，缺了哪个字段就如实记录哪个，避免补写推测值。


Trace Processor 里有三种容易混淆的标识：

- `cpu.cpu` 是设备内逻辑 CPU 编号；其他表里同名的 `cpu` 列要按各自语义解读；
- `ucpu` 是 Trace Processor 的可连接 CPU 标识，多机或虚拟化 trace 也能保持唯一；
- `cluster_id` 与 `capacity` 用于描述拓扑和相对容量，但要核对采集、解析和推断来源；`cluster_id` 只是默认值时先放下拓扑结论，`capacity` 也可能缺失。

我们做 `sched` 与 CPU counter 的时间交集时，先把 CPU 统一成 `ucpu`：公开 prelude 的 `sched.cpu` 与 `cpu_available_frequencies.cpu` 是 `ucpu` 的兼容别名，未必是设备逻辑编号；`cpu_counter_track.cpu` 则来自轨道的逻辑 CPU 维度。Counter 要用 `(machine_id, cpu)` 连接 `cpu` 表取得 `ucpu`；最终展示逻辑编号时读 `cpu.cpu`，同名列的标识域可能不同，连接前逐个确认。[Android17 公开CPU与调度schema](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/prelude/after_eof/cpu_scheduling.sql)

<!-- gracker-diagram: ch14-09-16-cpu-identity-domains -->
![按字段语义统一成 ucpu 再关联](../../assets/diagrams/ch14/ch14-09-16-cpu-identity-domains.png)

图：sched.cpu 是 ucpu 兼容别名，counter轨cpu是设备逻辑编号。 多机连接 counter 需 machine_id + 逻辑cpu；展示逻辑编号从cpu表读取。

下面使用 Android17 公开 prelude 和主机57.2/58.2 均可核对的 `cpu_available_frequencies`，通过 `ucpu` 关联真实逻辑编号和机器身份。

```sql
SELECT
  c.machine_id, c.ucpu, c.cpu,
  c.cluster_id, c.capacity, cf.freq
FROM cpu_available_frequencies AS cf
JOIN cpu AS c ON cf.ucpu = c.ucpu
ORDER BY c.machine_id, c.cpu, cf.freq;
```

Perfetto 文档提到 `cpu_freq`，Android 17 的 [metadata_tables.py](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/tables/metadata_tables.py) 也保留了 `wrapping_sql_view=cpu_freq` 声明。但同版本的公开 SQL 定义的是 `cpu_available_frequencies`。在原生 Trace Processor 57.2、58.2 的 `sqlite_master` 里也只能查到后者。换版本时先核对可用表名。

也别把 `cluster_id` 和 `capacity` 当成两份独立证据。Android 17 的 [CPU 信息导入逻辑](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/system_probes_parser.cc#1079) 在所有 CPU 都有 capacity 时按它分组；否则，如果每个 CPU 都有频点列表，就按最大频率分组。两项条件都不满足时，分组值可能全是 0。policy 成员仍以设备 sysfs 或内核源码为准。


## 三类 workload 的判断方法

### 启动短突发

冷启动由类加载、资源解析、Binder 往返、View 构建、编译与首次绘制等阶段组成。当我们看到关键线程在低频 Running、频率到关键 slice 结束附近才抬升，可以先提出“调频响应晚于该段工作”的假设，再逐一排除下面几种情况：

- 当前 CPU 属于低容量 policy，线程随后发生迁核；
- policy 的 `scaling_max_freq` 已被 thermal、节电模式或系统策略限制；
- `power/cpu_frequency` 记录的是切换路径的报告值，硬件有效频率可能与它有偏差；
- 代码受缓存或内存停顿限制，提高频率对 wall time 的收益有限；
- UI 线程 Running 之外仍有较长 Runnable、Binder 或 I/O 等待。

优化的第一步是减少工作量：删减首帧前任务，合并可延后的工作，降低同步 I/O 与跨进程往返。系统侧调优还要结合 PerformanceHint / ADPF（Android Dynamic Performance Framework，应用向系统提交性能提示的框架）、uclamp、Power HAL 和目标设备的能效曲线验证。应用侧的 [PerformanceHintManager](https://developer.android.com/reference/android/os/PerformanceHintManager) 从 API 31 起提供，设备不支持提示会话时，`createHintSession()` 可能返回 `null`。“锁最高频”这种结论，一条低频轨撑不起来。


### 连续渲染负载

滑动、动画和游戏帧循环带有重复节奏，我们按帧切窗，分别观察 UI 线程、RenderThread（应用渲染线程）、GPU 提交线程与 SurfaceFlinger（系统合成服务）。频率升降总是落后于负载相位时，可能出现周期性 wall time 波动；线程迁往不同 capacity CPU、Runnable 排队或 GPU fence（生产者与消费者之间的同步对象）等待也会产生相似现象，读 trace 时要把这几种来源放在一起分辨。


读这一类 trace，单看频率高低还下不了结论：帧内工作量较少时，低频可能正是能效目标，高频之下帧也可能照样超期。我们看的是相同设备、相同温度和相同 workload 下的帧时序与频率变化，并结合第13章渲染管线中的应用、RenderThread、GPU、合成与显示链路。

### 后台批处理

压缩、数据库迁移、索引和日志整理通常对单帧时序不敏感。低频可能延长 active 时间（CPU 非空闲时间），高频可能缩短完成时间并提高瞬时功耗。哪种方案能耗更低，取决于电压频率曲线、内存行为、policy 能效、idle state、唤醒次数和 thermal 状态。

频率轨里既没有电压，也算不出整机功耗，后台任务的评估至少要同时比较完成时间、CPU active/idle 分布、唤醒次数、温度和硬件功耗数据；“高频更快”和“低频更省电”都先当作待验证假设看待。


## 用 SQL 重建频率时间线

Trace Processor 把频率和 idle 样本放在 `counter`，轨道属性放在 `cpu_counter_track`。先查原始样本，再把频率还原成区间，与同一 CPU 上目标线程的 Running 区间求交。idle 区间单独用来核对 CPU 状态。

```sql
SELECT
  c.id AS counter_id, c.track_id, c.ts,
  t.name, t.machine_id, cpu.ucpu, cpu.cpu,
  c.value
FROM counter AS c
JOIN cpu_counter_track AS t ON t.id = c.track_id
JOIN cpu ON cpu.machine_id IS t.machine_id AND cpu.cpu = t.cpu
WHERE t.name IN ('cpufreq', 'cpuidle')
ORDER BY t.machine_id, cpu.cpu, c.ts, c.id
LIMIT 200;
```

`cpufreq` 的单位是 kHz，`cpuidle` 原始值 `4294967295` 代表退出 idle。`CpuFreqInfo::ReadCpuCurrFreq()` 读取失败时可能填 0。查询按 CPU 排序，只显示前 200 行；没看到目标 CPU 或某类样本时，先按机器、CPU 和轨道名过滤再查。UI 没显示频率轨也要查 SQL，Android 17 文档记录过缺少 idle 事件时 UI 不渲染频率轨的问题。

同一台机器、同一个 CPU 上，[ftrace 导入器](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/ftrace_parser.cc#1868) 和 [sys_stats 导入器](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/system_probes_parser.cc#384) 都用 `kCpuFrequencyBlueprint` 和 CPU 编号查找轨道。两路样本可以落在同一个 `track_id` 上。只看到一条 `cpufreq` 轨，不能把每个点都当成切换事件。要确认某次升频的上报时间，回查原始 `power/cpu_frequency` 事件。

统计前再查 `SELECT * FROM stats WHERE severity = 'data_loss' AND value != 0;`，并在 `metadata` 中查 `ftrace_setup_errors`，确认请求的事件有没有启用失败。若目标 CPU 报告 `ftrace_cpu_has_data_loss`，先排查丢数，必要时减少事件或增大 ftrace 缓冲区后重采。这个标志不告诉我们丢的是哪条事件，不能据此推算丢失时长。[Perfetto 缓冲区与丢数诊断](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/concepts/buffers.md)


确认有原始数据之后，我们可以直接用 Perfetto 标准库：它已经把 counter 转成带 `dur` 的区间。下面的两个查询分别读取频率区间和规范化后的 idle 区间。

```sql
INCLUDE PERFETTO MODULE linux.cpu.frequency;
INCLUDE PERFETTO MODULE linux.cpu.idle;

SELECT f.id, f.track_id, f.ts, f.dur,
       c.machine_id, f.ucpu, c.cpu, f.freq
FROM cpu_frequency_counters AS f
JOIN cpu AS c USING (ucpu)
ORDER BY c.machine_id, c.cpu, f.ts, f.id
LIMIT 100;

SELECT i.id, i.track_id, i.ts, i.dur,
       c.machine_id, c.ucpu, c.cpu, i.idle
FROM cpu_idle_counters AS i
JOIN cpu_counter_track AS t ON t.id = i.track_id
JOIN cpu AS c ON c.machine_id IS t.machine_id AND c.cpu = t.cpu
ORDER BY c.machine_id, c.cpu, i.ts, i.id
LIMIT 100;
```

用 `trace_processor_shell query` 时，57.2 要把两个 `SELECT` 拆开，每次带上对应的 `INCLUDE`；58.2 可以一次输出两组结果。`cpu_frequency_counters` 提供 `ucpu`，`cpu_idle_counters` 只保留轨道与逻辑 `cpu`，多机时需补上机器映射。`idle=-1` 表示 active。[Android 17 frequency 标准库](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/linux/cpu/frequency.sql) [Android 17 idle 标准库](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/linux/cpu/idle.sql)

[`counter_leading_intervals!`](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/counters/intervals.sql) 按轨道向后延续样本值，最后一个值延续到 `trace_end()`，首样本之前仍然未知。求交时用半开区间 `[ts, ts + dur)`。原始 `sched` 里 `dur=-1` 的记录没有确定的结束时间，单独计数，不计入已闭合的 Running 时间。

<!-- gracker-diagram: ed14-09-collection-and-frequency-hold-model -->
![事件、轮询与系统信息先分源，再建立保持区间](../../assets/diagrams/ch14/ed14-09-collection-and-frequency-hold-model.png)

图：ftrace 和 sys_stats 分别提供事件与快照，system_info 提供可用频点和 CPU 信息。保持区间按导入后的轨道生成，不能据此判定两个样本之间没有漏掉切换。图中时间线是示意，未使用设备实测值。

数据确认可用之后，下面的模板用 `ucpu` 对调度区间与频率区间做 `SPAN_JOIN`（按时间求区间交集），也是后面频率分布、迁核和帧窗口查询共用的准备步骤。

```sql
INCLUDE PERFETTO MODULE linux.cpu.frequency;

CREATE PERFETTO VIEW _running_spans AS
SELECT s.id AS sched_id, s.ts, s.dur, s.ucpu,
       c.cpu, c.machine_id, s.utid
FROM sched AS s
JOIN cpu AS c USING (ucpu)
WHERE s.dur > 0;

CREATE PERFETTO VIEW _frequency_track_quality AS
SELECT ucpu, COUNT(DISTINCT track_id) AS candidate_tracks,
       SUM(freq IS NULL OR freq <= 0) AS invalid_intervals
FROM cpu_frequency_counters
GROUP BY ucpu;

CREATE PERFETTO VIEW _frequency_spans AS
SELECT f.id AS frequency_counter_id,
       f.track_id AS frequency_track_id, f.ts, f.dur, f.ucpu, f.freq
FROM cpu_frequency_counters AS f
JOIN _frequency_track_quality AS q USING (ucpu)
WHERE f.dur > 0 AND f.freq > 0 AND q.candidate_tracks = 1;

-- Each side must be non-overlapping within each ucpu.
CREATE PERFETTO VIEW _span_input_overlaps AS
WITH intervals AS (
  SELECT 'running' AS kind, ucpu, ts, dur, sched_id AS id
  FROM _running_spans
  UNION ALL
  SELECT 'frequency', ucpu, ts, dur, frequency_counter_id
  FROM _frequency_spans
), checked AS (
  SELECT *, MAX(ts + dur) OVER (
    PARTITION BY kind, ucpu ORDER BY ts, id
    ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
  ) AS previous_max_end
  FROM intervals
)
SELECT kind, ucpu, id, ts, dur
FROM checked WHERE ts < previous_max_end;

CREATE PERFETTO VIEW _span_running AS
SELECT * FROM _running_spans
WHERE NOT EXISTS (SELECT 1 FROM _span_input_overlaps);

CREATE PERFETTO VIEW _span_frequency AS
SELECT * FROM _frequency_spans
WHERE NOT EXISTS (SELECT 1 FROM _span_input_overlaps);

CREATE VIRTUAL TABLE _running_with_frequency
USING SPAN_JOIN(
  _span_running PARTITIONED ucpu,
  _span_frequency PARTITIONED ucpu
);

SELECT * FROM _span_input_overlaps;
```

在同一 Trace Processor 会话中执行准备块和后续查询。每次重新启动 CLI 都要重建视图和虚拟表。用 57.2 分次执行时，先单独运行完整准备块检查重叠；检查通过后，每条依赖这些视图的查询前都要带上准备块的 `INCLUDE` 和建表、建视图语句，去掉末尾的诊断 `SELECT`。

`_span_input_overlaps` 必须为空。[SPAN_JOIN 要求](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/analysis/perfetto-sql-getting-started.md) 分区键为整数，同一侧、同一分区内的区间不能重叠，否则可能静默算错。诊断返回任何一行，模板都会清空两侧输入，先回查录制、合并或输入模型。再看 `_frequency_track_quality`：同一 `ucpu` 出现多条 cpufreq 轨时，模板排除该 CPU 的频率输入。NULL 和非正频率区间也排除。

交集保留调度 ID、counter ID、track ID 和机器身份。首值前、无效值和多轨歧义造成的缺口不计入已知频率时间。采集中途漏掉一个事件却未必留下空白：上一个正值会继续覆盖这段时间。`frequency_coverage_pct` 衡量的是正频率保持区间覆盖了多少已闭合的 Running 时间，不能用来判断事件是否录全。


准备块通过之后，先枚举目标包的进程和主线程候选，再按问题窗口选定实际 `upid`，同名重启实例分开处理；后续 SQL 里的 `123` 是待替换的 Trace 内部 `upid`，与 PID 是两回事，主线程候选数必须恰好为1。


```sql
SELECT p.upid, p.pid, p.name, p.start_ts, p.end_ts,
       t.utid, t.tid, t.name AS thread_name
FROM process AS p
JOIN thread AS t USING (upid)
WHERE p.name = 'com.android.settings'
  AND (t.is_main_thread = 1 OR t.tid = p.pid)
ORDER BY p.start_ts, p.upid, t.utid;
```

接下来我们统计选定实例在整份 Trace 中、已闭合主线程 Running 的频率分布。若只研究某段问题窗口，先把 Running 和频率区间按同一半开窗口裁剪，再做准备与汇总。

<!-- gracker-diagram: ed14-09-span-validation-and-running-intersections -->
![先验证 SPAN 输入，再对 Running 和已知正频率求交](../../assets/diagrams/ch14/ed14-09-span-validation-and-running-intersections.png)

图：两侧按ucpu分区：sched只取dur>0并保留sched_id/utid，频率仅取单轨CPU、dur>0和freq>0；多轨歧义及无效值保留缺口。各侧用runningMAX前序end查重叠，任一输入重叠时整体SPAN输入清空并停止统计；诊断为空才求交。指定窗口须同一半开范围裁剪两侧。SPAN结果为闭合Running与已知正频率交集，保留原始counter/track/sched身份；全部闭合Running另作为覆盖分母，无频率段按缺口保留，补0会制造“有数据”的假象。

```sql
WITH target_thread AS (
  SELECT CASE WHEN COUNT(*) = 1 THEN MIN(t.utid) END AS utid,
         COUNT(*) AS main_candidates
  FROM thread AS t JOIN process AS p USING (upid)
  WHERE p.upid = 123 AND (t.is_main_thread = 1 OR t.tid = p.pid)
), running_freq AS (
  SELECT swf.freq, SUM(swf.dur) AS dur
  FROM _running_with_frequency AS swf
  JOIN target_thread USING (utid)
  GROUP BY swf.freq
), coverage AS (
  SELECT t.*,
    (SELECT SUM(r.dur) FROM _running_spans AS r
     WHERE r.utid = t.utid) AS closed_running_dur,
    (SELECT SUM(dur) FROM running_freq) AS known_frequency_dur,
    (SELECT COUNT(*) FROM sched AS s
     WHERE s.utid = t.utid AND s.dur = -1) AS open_sched_records,
    (SELECT COUNT(*) FROM _span_input_overlaps) AS overlap_errors
  FROM target_thread AS t
)
SELECT c.utid, c.main_candidates, c.overlap_errors, c.open_sched_records,
       c.closed_running_dur / 1e6 AS closed_running_ms,
       c.known_frequency_dur / 1e6 AS known_frequency_ms,
       ROUND(100.0 * c.known_frequency_dur /
             NULLIF(c.closed_running_dur, 0), 2) AS frequency_coverage_pct,
       f.freq, f.dur / 1e6 AS running_ms,
       ROUND(100.0 * f.dur / NULLIF(c.known_frequency_dur, 0), 2) AS pct
FROM coverage AS c LEFT JOIN running_freq AS f ON TRUE
ORDER BY running_ms DESC;
```

复用时替换成实际 `upid` 并核对唯一主线程；`main_candidates!=1` 或 `overlap_errors>0` 时，先把输入修好再谈数量。两个比例各有各的分母：`frequency_coverage_pct` 以该实例已闭合的 Running 时间为分母，`pct` 以其中有已知正频率的交集时间为分母。开放记录另列，尾频率延续仍属保持值假设；这些比例描述的都是时间分布，指令、周期或能耗占比要靠相应的计数数据。

<!-- gracker-diagram: ch14-09-26-two-denominators -->
![覆盖率和频率分布使用两个分母](../../assets/diagrams/ch14/ch14-09-26-two-denominators.png)

图：合成 trace 中，已闭合的 Running 共 55 ms，正频率覆盖 40 ms，覆盖率为 72.73%。各频点的 `pct` 用 40 ms 作分母。开放记录另列。

这 55 ms 里有 5 ms 在所在 CPU 的首个频率样本之前，另外 10 ms 从一次值为 0 的轮询开始，到下一条正频率事件为止。去掉这次轮询，前一个正值就多延续了 10 ms，覆盖率反而升到 90.91%。在这份去掉轮询的合成数据里再给 CPU 0 的 ftrace 事件包加上 `lost_events` 标志，`stats` 会报丢数，覆盖率仍是 90.91%。所以我们把丢数诊断和覆盖率分开报告。

按帧分析时，把 UI 线程的 Running 裁到 `android_frames` 给出的窗口。这个模型按 `frame_id` 和 `upid` 聚合多个 Layer、多个 DrawFrame，保留代表性 ID 和计数，不能代替逐层的原始帧列表。

如果按 `upid` 查不到帧，先别急着判断 UI 线程没跑。Android 17 的 [帧模型](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql#201) 在 `actual_frame_timeline_slice` 非空时选用 `frames_sdk_after_28` 分支。这个分支要求 doFrame 和 DrawFrame 配对，输出的 `upid` 却取自左连接的 expected 帧。没有匹配的 expected 记录时，`upid` 可能为 NULL，`WHERE upid = 123` 会滤掉这一行，而 `expected_frame_timeline_count` 仍固定为 1。先按帧号和时间回查 `actual_frame_timeline_slice`、`expected_frame_timeline_slice` 以及应用的绘制标记，再解释覆盖率。

<!-- gracker-diagram: ch14-09-27-frame-model-coverage -->
![帧模型保留代表ID、计数与覆盖缺口](../../assets/diagrams/ch14/ch14-09-27-frame-model-coverage.png)

图：按upid固定模型帧，分别聚合闭合Running和频率交集后再关联。 android_frames聚合多Layer/DrawFrame且会排除缺记录，expected计数常量1不证明完整。

```sql
INCLUDE PERFETTO MODULE android.frames.timeline;

WITH target_frames AS (
  SELECT * FROM android_frames WHERE upid = 123 AND dur > 0
), frame_running AS (
  SELECT f.*,
    (SELECT SUM(MIN(r.ts + r.dur, f.ts + f.dur) - MAX(r.ts, f.ts))
     FROM _running_spans AS r
     WHERE r.utid = f.ui_thread_utid
       AND r.ts < f.ts + f.dur AND f.ts < r.ts + r.dur
    ) AS closed_running_dur
  FROM target_frames AS f
), frequency_groups AS (
  SELECT f.upid, f.frame_id, swf.ucpu, swf.cpu, swf.machine_id, swf.freq,
    SUM(MIN(swf.ts + swf.dur, f.ts + f.dur) - MAX(swf.ts, f.ts)) AS dur
  FROM target_frames AS f
  JOIN _running_with_frequency AS swf
    ON swf.utid = f.ui_thread_utid
   AND swf.ts < f.ts + f.dur AND f.ts < swf.ts + swf.dur
  GROUP BY f.upid, f.frame_id, swf.ucpu, swf.cpu, swf.machine_id, swf.freq
), known_coverage AS (
  SELECT upid, frame_id, SUM(dur) AS known_frequency_dur
  FROM frequency_groups GROUP BY upid, frame_id
)
SELECT f.upid, f.frame_id, f.ts, f.dur,
       f.do_frame_id, f.actual_frame_timeline_id,
       f.actual_frame_timeline_count, f.draw_frame_count,
       g.machine_id, g.ucpu, g.cpu, g.freq,
       g.dur / 1e6 AS ui_running_ms,
       f.closed_running_dur / 1e6 AS closed_running_ms,
       k.known_frequency_dur / 1e6 AS known_frequency_ms,
       ROUND(100.0 * k.known_frequency_dur /
             NULLIF(f.closed_running_dur, 0), 2) AS frequency_coverage_pct
FROM frame_running AS f
LEFT JOIN known_coverage AS k USING (upid, frame_id)
LEFT JOIN frequency_groups AS g USING (upid, frame_id)
ORDER BY f.ts, ui_running_ms DESC;
```

这个结果只针对模型选定的 UI 线程。改查RenderThread时，把两个CTE里的UI utid条件一并换成 `render_thread_utid`；GPU、SurfaceFlinger与显示侧仍沿各自链路核对。看到NULL频率或覆盖率，先按无匹配/缺口候选解释，补成0Hz会把缺口藏起来；输入重叠诊断必须为空。相互重叠的模型窗口可能重复覆盖同一Running片段，逐帧行直接相加就可能算重，全Trace总量要单独统计。

<!-- gracker-diagram: ch14-09-28-frame-overlap-boundary -->
![逐帧覆盖直接相加得不到全局总量](../../assets/diagrams/ch14/ch14-09-28-frame-overlap-boundary.png)

图：UI与RenderThread分别选utid；重叠模型窗口可能覆盖同一Running。 改RenderThread要同时改两个CTE；GPU、SF与显示仍走各自证据链。

看完帧窗口，线程迁核同样直接从公共结果里就能观察。我们先在原始闭合 Running 区间上按 `utid` 分区、以 `(ts,sched_id)` 排序找出相邻记录的 `ucpu` 变化，再关联目标段的频率；这样识别出的变化都来自原始调度记录，频率切分点只参与关联，未知频率的迁核候选也通过查询里的 LEFT JOIN 保留下来。


```sql
WITH target_thread AS (
  SELECT CASE WHEN COUNT(*) = 1 THEN MIN(t.utid) END AS utid,
         COUNT(*) AS main_candidates
  FROM thread AS t JOIN process AS p USING (upid)
  WHERE p.upid = 123 AND (t.is_main_thread = 1 OR t.tid = p.pid)
), ordered AS (
  SELECT r.*,
    LAG(r.ucpu) OVER (
      PARTITION BY r.utid ORDER BY r.ts, r.sched_id
    ) AS previous_ucpu,
    LAG(r.ts + r.dur) OVER (
      PARTITION BY r.utid ORDER BY r.ts, r.sched_id
    ) AS previous_running_end
  FROM _running_spans AS r JOIN target_thread USING (utid)
), candidates AS (
  SELECT * FROM ordered
  WHERE previous_ucpu IS NOT NULL AND ucpu != previous_ucpu
)
SELECT m.sched_id, m.utid, m.ts, m.dur,
       m.machine_id, m.ucpu, m.cpu,
       c.cluster_id, c.capacity,
       m.previous_ucpu, previous.cpu AS previous_cpu,
       previous.cluster_id AS previous_cluster_id,
       m.previous_running_end,
       m.ts - m.previous_running_end AS between_running_gap_ns,
       f.frequency_track_id, f.freq,
       SUM(MIN(m.ts + m.dur, f.ts + f.dur) - MAX(m.ts, f.ts)) / 1e6
         AS known_frequency_ms
FROM candidates AS m
JOIN cpu AS c ON c.ucpu = m.ucpu
LEFT JOIN cpu AS previous ON previous.ucpu = m.previous_ucpu
LEFT JOIN _frequency_spans AS f
  ON f.ucpu = m.ucpu
 AND f.ts < m.ts + m.dur AND m.ts < f.ts + f.dur
GROUP BY m.sched_id, m.utid, m.ts, m.dur, m.machine_id, m.ucpu, m.cpu,
         c.cluster_id, c.capacity, m.previous_ucpu, previous.cpu,
         previous.cluster_id, m.previous_running_end,
         f.frequency_track_id, f.freq
ORDER BY m.ts, m.sched_id, f.freq;
```

这里的 `ts` 是线程首次在另一 CPU 上被观测到的闭合Running段起点，迁核决定的精确时刻仅凭它还定不下来。两段之间可以有Runnable、Sleeping、开放段或数据缺口，`between_running_gap_ns` 只度量两段闭合 Running 的间隔，Runnable 时长要另行统计；同一目标段可因频率变化产生多行，认段要靠 `sched_id`。迁核原因还要结合线程状态、唤醒、uclamp、优先级及负载来判断；`cluster_id` 缺失或取默认值时，先放下拓扑结论。

<!-- gracker-diagram: ed14-09-migration-from-original-sched-and-frequency -->
![迁核先认原始调度段，再关联目标段频率](../../assets/diagrams/ch14/ed14-09-migration-from-original-sched-and-frequency.png)

图：先在原始闭合Running按utid分区、(ts,sched_id)排序LAG前一ucpu，ucpu变化成为候选；其ts仅是首次观测到新CPU闭合Running的起点，精确迁核决策时刻仅凭它定不出来。两段间隙可含Runnable/Sleeping/开放段/缺口，不直接等Runnable。之后LEFT JOIN目标段频率保留未知频率候选，同sched_id可多频点行仍是同调度段。迁核原因需状态、唤醒、约束与负载另证，默认cluster_id不下拓扑结论。

## 端侧 AI 推理中的 governor 协同

单个 CPU 之外，端侧推理还牵动 GPU 和内存。论文 *Dissecting the Impact of Mobile DVFS Governors on LLM Inference Performance and Energy Efficiency* 研究了 CPU、GPU 和内存调频各自决策时的能效错配：实验设备是 Pixel 7 与 Pixel 7 Pro，SoC 为 Tensor G2，系统为 Android 13；测试采用 llama.cpp、OpenCL/CLBlast、TinyLlama 1.1B、StableLM-Zephyr 3B 和 Llama-2 7B，并在 root、battery bypass（拆机旁路电池并由功耗仪供电）、屏幕关闭和外部功耗采样条件下运行。


论文第 4 节图 2 把 prefill（处理输入提示）和 decode（逐 token 生成）长度都设为 32 个 token，以默认 governor 的延迟为基准，比较相同能耗下的频率组合。TinyLlama 的 TTFT（Time to First Token，首 token 延迟）最多降低 40.4%，TPOT（Time per Output Token，平均每个输出 token 的时间）最多降低 31.8%；StableLM 的两项降幅分别为 23.0% 和 37.1%。所以 40.4% 对应 TinyLlama 的首 token 延迟。摘要里的“较长延迟”容易让人把比较方向读反，反过来算就得换分母。[论文第 4 节](https://arxiv.org/pdf/2507.02135v1)

<!-- gracker-diagram: ch14-09-32-paper-percent-base -->
![延迟下降与反向增加的百分比分母不同](../../assets/diagrams/ch14/ch14-09-32-paper-percent-base.png)

图：把默认 governor 下 TinyLlama 的 TTFT 归一化为 100，下降 40.4% 后是 59.6。反过来以 59.6 为分母，回到 100 要增加约 67.8%。这里用的是相对值，单位不是毫秒。

作者基于 llama.cpp b2202 实现了实验策略 FUSE：离线先搜索 GPU 候选频率，再为至多两个 GPU 候选搜索 CPU 频率，内存 governor 保持默认。prefill 按输入长度分为五档，decode 只选一个代表长度做搜索。运行时，推理框架通知阶段切换，FUSE 据此应用对应的 CPU/GPU 组合。

FUSE 评估覆盖论文表 2 的六个 4-bit 模型。第 6.2 节另列了 ShareGPT 真实请求实验：随机抽取 200 条请求，prefill 不超过 512 个 token，decode 不超过 256 个 token。在近似等总能耗目标下，相对默认 governor，TinyLlama、DeepSeek-R1-Distill-Qwen 和 StableLM 三个模型的平均 TTFT 降低 7.0%—16.9%，平均 TPOT 降低 25.4%—36.8%。这些是延迟的平均降幅，逐次推理、逐 token 的能耗要另做计量。[论文页面](https://arxiv.org/abs/2507.02135)

<!-- gracker-diagram: ch14-09-33-fuse-two-step -->
![FUSE 先GPU后CPU，内存保持默认](../../assets/diagrams/ch14/ch14-09-33-fuse-two-step.png)

图：离线搜索GPU候选，再为至多两组候选搜索CPU，运行时按阶段应用。 内存governor保持默认；200条请求的真实请求指标按近似等总能耗目标，属于平均效果。

这些数字的适用范围就是论文那组设备和推理栈；换到 Android 17、其他 SoC、NPU（Neural Processing Unit，神经网络加速器）后端或不同推理运行时，都要重新测。对我们更有用的是它带来的诊断视角：GPU 执行仍依赖 CPU 提交，KV cache（注意力计算复用的 key/value 缓存）与权重访问受内存系统影响，单看 CPU 利用率可能低估整条推理流水线的时序需求。


照这个视角采集端侧推理 trace，至少要把 CPU sched/cpufreq、GPU job 与频率、内存带宽或 DDR（Double Data Rate，双倍数据率内存）频率、thermal、TTFT、TPOT 和单 token 能耗放在相同实验中；设备不暴露 GPU 或 DDR 数据时，结论就明确限定在 CPU 侧观察。


## 与 EAS、uclamp、thermal 交叉验证

CPU Frequency 是结果信号，我们解释它的来源时，要结合下面几组数据：

- **EAS（Energy Aware Scheduling，能耗感知调度）与 task placement（任务放置）**：确认线程所在 CPU 的 `capacity`、迁核方向和同核竞争。[基线内核文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/scheduler/sched-energy.rst#378) 建议 EAS 配合 `schedutil`，设备使用的 governor 要另查。详见 5.1 节；
- **uclamp 与 PerformanceHint**：确认任务的利用率下限、上限及会话提示是否改变 schedutil 输入，详见 5.2 节；
- **CPUFreq policy**：对照 `scaling_min_freq`、`scaling_max_freq`、governor、`cpu_frequency_limits` 和可用频点；
- **thermal 与电源策略**：检查温度、冷却设备、节电模式、Power HAL 和 sustained workload，详见 11.1 节；
- **执行效率**：用 Simpleperf / perf 采样工具、PMU、AMU 或厂商计数器排除缓存、内存和 CPU 前端停顿。


通用内核能讲清 CPUFreq、schedutil、uclamp、EAS 与 CPUIdle 的框架；设备上的 energy model（调度器估算性能与能耗的数据表）、频点表、thermal policy、Power HAL 和 vendor hook 可能来自厂商内核或闭源组件。所以通用内核这条线到这里为止，具体设备的结论要回到它的源码、sysfs 和 trace 上。


## 线上与工具预设的采集边界

本地通过 `adb shell perfetto` 提交完整 TraceConfig，在设备允许的范围内可以显式启用分析所需的数据源。Android Studio Profiler 用的是工具自己的采集配置，版本与入口不同会得到不同字段；我们分析前先检查 `cpu_counter_track` 和 trace metadata，界面名称只当入口线索。


[ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager) 从 API 35 起提供。应用通过 `requestProfiling()` 请求 system trace，不能直接提交任意 TraceConfig。官方建议优先用 AndroidX 封装构造请求。请求时要有配对的 executor 和 listener，未识别的参数会导致请求失败。采集可能延迟启动，还受系统限流、参数范围和设备配置约束，不保证每次都能拿到结果。交付给应用的 system trace 会经过 redaction（敏感信息裁剪）。[Android 17 ProfilingService](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java)

Android 17 的 [Configs](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java) 为 system trace 启用了 compact sched（压缩编码的调度事件）、进程信息、应用 atrace 分类和 SurfaceFlinger FrameTimeline，未启用 `power/cpu_frequency`、`power/cpu_frequency_limits`、`power/cpu_idle`、`linux.sys_stats` 或 `linux.system_info`。平台代码可以按 `KEY_COLLECT_STACK_SAMPLING` 附加 `linux.perf` 栈采样，前提是 `systemTraceAddStackSampling` 开关开启，且系统跟踪和栈采样均未被禁用。这个键在 [ProfilingManager 源码](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java#217) 中标为 `@hide`，不属于公开 SDK。加上栈采样也补不回未录制的调频事件。

<!-- gracker-diagram: ed14-09-local-tools-and-online-preset-capabilities -->
![采集入口决定可请求范围，实际产出仍要核对](../../assets/diagrams/ch14/ed14-09-local-tools-and-online-preset-capabilities.png)

图：本地可通过 adb 调用设备上的 perfetto，Studio 和 ProfilingManager 各有预设。图中的 KEY 和 flag 指平台内部条件。分析前先枚举交付文件里有数据的轨道。

拿到线上 trace，如果只有调度和帧数据，就只报告线程状态和帧时序。要讨论调频，至少得找到目标线程 Running 与所在 CPU 频率区间的交集。缺少 idle、policy limit、GPU 或 thermal 时，结论先停在 CPU 频率与调度状态的相关性；需要更多证据时，用完整 TraceConfig 在本地复现。


## 误判清单

- **USB 改变 idle 条件**：Android 17 Perfetto 文档指出，许多 Android 设备接入 USB 时，USB driver stack 持有 wakelock（阻止系统进入休眠的锁），部分 idle state 不会出现。USB trace 的 idle 分布未必代表脱线使用。
- **轨道开头空白**：切换事件不保证提供初值。用轮询补快照，分别报告频率覆盖率和丢数情况。
- **idle 区间的频率残留**：CPU clock-gated（关闭时钟以降低动态功耗）后，轨道可能保留进入 idle 前的频率；判断 idle 与功耗，要看各自的轨道和数据。
- **请求频率等同硬件频率**：`cpu_frequency` 与 `scaling_cur_freq` 多数情况下更接近软件请求或驱动报告值；需要硬件反馈才能讨论有效频率。
- **高频等同高吞吐**：缓存未命中、内存带宽、分支和共享资源会让高频 Running 仍然很慢。
- **低频等同 governor 反应慢**：policy 上限、thermal、uclamp、节电模式、迁核和 vendor hook 都可能限制结果。
- **同步变频等同 cluster**：同步轨迹只能提示共享 policy。`related_cpus` 用来查控制域，拓扑要对照设备 sysfs 和源码，`cluster_id` 可能由 capacity 或最大频率推算。
- **频率等同功耗**：轨道没有电压、漏电、内存、GPU 和屏幕功耗。整机能耗需要硬件功耗计或可靠的设备级计量。
- **UI 没轨等同没数据**：Android 17 文档记录过 cpuidle 缺失导致 UI 不渲染 cpufreq 的问题，SQL 查询才是数据存在性的判据。
- **厂商策略可以互推**：高通、联发科、三星、Google Tensor 的 policy、Power HAL、thermal 与 GPU/内存调频实现不同，结论必须绑定设备、版本和 workload。


## 查询结果应怎样写进报告

一份可复核的 DVFS 结论至少包含：

1. 设备、构建版本、内核版本、Trace Processor 版本与采集配置；
2. workload、温度、充电/USB、屏幕、节电模式和重复次数；
3. 目标线程的 wall time、Running、Runnable、阻塞、频率覆盖率及独立的丢数诊断；
4. CPU 的逻辑编号、`ucpu`、capacity、cluster 与 cpufreq policy；
5. 频率切换、policy limit、idle、迁核和 thermal 的时间关系；
6. 代码或调用栈热点，以及必要的 PMU、AMU、GPU、内存与功耗数据；
7. 明确区分观测、推断和已验证根因。


写报告时我们把这两层分开：“目标线程在已知频率覆盖的 Running 时间中，有多少比例落在某频点”是可复核的观测；“governor 导致掉帧”属于因果结论，需要对照实验——固定 workload，控制温度与系统状态，改变一个调频相关变量，并确认帧时序随之稳定变化。这样写，频率轨才会从截图线索变成可验证的性能依据。


## 小结

把频率样本还原为保持区间，再按 `ucpu` 与目标线程的 Running 区间求交，我们能回答“线程运行时，所在 CPU 报告了什么频率”。报告里要写清覆盖了多少 Running 时间、有没有丢数。要追到 governor 的决策，还得对照 CPU 拓扑、policy limit、idle、迁核、uclamp 和 thermal，做控制变量实验。指令执行量、硬件有效频率和功耗需要各自的计量数据；缺少 GPU、DDR 或功耗数据时，结论就写到 CPU 侧观测为止。
