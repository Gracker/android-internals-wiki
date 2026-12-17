---
title: 线程 CPU 状态分析
section: '14.3'
chapter: '14.3'
status: finalized
applicable_versions: Android 8.0 (API 26) - Android 17 (API 37)
last_verified: '2026-12-17'
last_idle_audit_at: '2026-12-17T10:52:22+08:00'
last_verified_against: AOSP android-17.0.0_r1 external/perfetto and Choreographer, android17-6.18-2026-06_r6, perfetto.dev (2026-12-17); host Trace Processor v54.0/v57.2/v58.2 synthetic traces
confidence: high
sources:
- type: blog
  path: https://www.androidperformance.com/2025/11/12/Android-Perfetto-09-CPU/
- type: blog
  path: https://www.androidperformance.com/2022/01/21/android-systrace-cpu-state-runnable/
- type: blog
  path: https://www.androidperformance.com/2022/03/13/android-systrace-cpu-state-running/
- type: blog
  path: https://www.androidperformance.com/2022/03/13/android-systrace-cpu-state-sleep/
- type: official
  path: https://perfetto.dev/docs/data-sources/cpu-scheduling
- type: official
  path: https://perfetto.dev/docs/case-studies/scheduling-blockages
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/common/thread_state_tracker.cc
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/ftrace_parser.cc
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/tables/sched_tables.py
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/sched/latency.sql
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/sched/time_in_state.sql
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/ftrace/ftrace_config.proto
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/sched.h
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c
- type: source
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/fork.c
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/ftrace_sched_event_tracker.cc
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/sched/runnable.sql
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/system_probes_parser.cc
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/per_frame_metrics.sql
- type: source
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql
tags:
- perfetto
- thread-state
- sched-switch
- running
- runnable
- sleep
- uninterruptible-sleep
- cpu-scheduling
related_chapters:
- '5.1'
- '14.1'
- '14.7'
- '14.9'
---

# 线程 CPU 状态分析

线程状态只回答一个问题：在一段墙钟时间（wall-clock time，即现实经过的时间）里，线程是否具备运行条件、是否正占着 CPU。至于线程在执行哪个函数、等待哪把锁或哪次 I/O，我们要把状态区间与 Slice（Trace 时间轴上的事件区间）、调用栈、唤醒者、Binder（Android 的进程间通信机制）、文件系统和设备事件放到同一时间范围内核对，才能回答。


> 源码基线：AOSP `android-17.0.0_r1`（Android 17 / API 37）的 Perfetto 导入逻辑；内核 `android17-6.18-2026-06_r6`。
>
> 状态转换、四段 SQL 与数据缺失时的行为，另在主机上以 Trace Processor v54.0、v57.2、v58.2 解析合成 Trace 复核；这只覆盖解析逻辑，目标设备上的采集与性能表现要另行实测，且各发布版代码与该 tag 各有差异。旧平台同样有调度事件，字段、内核符号和标准库模块可能有出入。

## 14.3.1 状态从哪里来

### 从任务位到 UI 状态的三个层次

UI 里这些字符串从哪里来？我们从内核的任务状态位说起。Linux 6.18 的 `include/linux/sched.h` 把 `TASK_RUNNING` 定义为 0，这个值同时覆盖正在 CPU 上执行的任务和具备运行条件、还没上 CPU 的任务；所以只看 `task_struct->__state`，分不出 Running 与 Runnable，这一步区分要靠调度事件来完成。


Perfetto 依靠事件补出时间线：

- `sched_switch` 说明前一个线程何时离开 CPU、下一个线程何时进入 CPU。Perfetto 把下一个线程记为 `Running`，并用 `prev_state` 为离开的线程打开后续状态区间。
- `sched_waking` 记录唤醒动作。正常的阻塞到可运行转换中，Perfetto 关闭旧阻塞区间并打开 `R`；首次观察到线程时也可直接打开 `R`。重复唤醒与 `R+` 的导入行为见 14.3.5；每条 waking 未必对应一次新的睡眠结束。
- 新建任务还有一个起点。该版本的 Perfetto 收到 `task_newtask` 时就为新任务打开 `R`，把创建线程记为 `waker_utid`。在内核的 `kernel_clone()` 路径上，`copy_process()` 先发出 `task_newtask`，随后 `wake_up_new_task()` 才让新任务入队并发出 `sched_wakeup_new`。所以首段 `R` 可能包含入队前的时间。
- 下一次 `sched_switch` 选中该线程时，Perfetto 关闭已有的状态区间，打开 `Running`。如果中间漏了 `sched_waking`，时间线上可能直接从 `S` 或 `D` 跳到 `Running`。


`utid` 是 Perfetto 在一份 Trace 内分配的线程唯一标识，`upid` 则是进程唯一标识。当操作系统进程号（PID）或线程号（TID）被复用时，我们靠它们区分前后不同的实例。

读 `R` 行时，先分清两个 ID。`waker_utid` 指向唤醒时的当前任务，或新任务的创建线程。只有导入器能找到这个线程当时的 `Running` 行，才会把行 ID 填进 `waker_id`。这些标识只在当前 Trace 内有效。`irq_context` 表示导入器拿到的中断上下文信息，解释它时要看 `R` 从哪条事件来。


同一份调度事实有两个视角：`sched_slice` 从 CPU 视角记录“哪个 `utid` 在哪个 CPU 上运行多久，切出时是什么状态”；`thread_state` 从线程视角重建状态区间，并附带 CPU、I/O 等待、阻塞函数和唤醒者等可选字段，事件缺失时覆盖未必连续完整。两张表中的 `dur = -1` 表示没有可靠的结束时间，常见于 Trace 尾部或数据丢失，聚合时要把它留在统计之外。本文区间函数只统计 `dur > 0` 的已闭合状态，同时报告未覆盖时间；未知区间只是没被计入，它耗时多少仍属未知。

<!-- gracker-diagram: ch14-03-05-cpu-vs-thread -->
![同一调度事实的 CPU 与线程视角](../../assets/diagrams/ch14/ch14-03-05-cpu-vs-thread.png)

图：sched_slice 回答 CPU 由谁运行，thread_state 回答线程的状态与可用线索。 状态重建可能有缺口；dur = −1 要留在聚合之外。

### 常见状态与跨版本字符

下表把 Perfetto 里的状态名、含义和能直接得出的事实放在一起，读轨道之前先对上号。

| Perfetto 状态 | 含义 | 能直接得出的事实 |
| --- | --- | --- |
| `Running` | 线程被调度在某个 CPU 上 | 该调度区间占用 CPU 时间线 |
| `R` | Runnable | Perfetto 将线程记为可运行、尚未执行；起点未必是入队时刻 |
| `R+` | Runnable (Preempted) | 前一次切出被内核标为抢占式切换 |
| `S` | Sleeping | 线程处于可中断睡眠 |
| `D` | Uninterruptible Sleep | 内核按不可中断睡眠报告，原始状态位未必相同 |
| `T` | Stopped | 线程被停止 |
| `t` | Traced | 线程受跟踪控制 |
| `X` / `Z` | 退出 / 僵尸状态 | 线程处于退出流程 |
| `I` / `P` | `TASK_IDLE` 的报告态 / Parked（停驻） | 特殊任务状态；`I` 不等于 CPU idle 轨道，也不能据此认定为 swapper 线程 |
| `W` / `K` / `N` / `x` 等兼容字符 | Waking / Wake Kill / No Load / Task Dead | 来自旧内核位布局或文本输入等兼容路径，不保证出现在当前 6.18 二进制调度事件中 |

表里的状态名以详情面板或 SQL 字段为准，因为从内核到 UI 中间隔着三个层次：内核 `__state` 位、`sched_switch.prev_state` 的报告编码、Perfetto 解析后的字符串。当前内核会掩码并重编码部分状态，直接把 `TASK_*` 数值塞进 `prev_state` 未必对得上；Perfetto 的二进制解码还依赖 Trace 中记录的内核版本，缺失时该 tag 回退到旧布局。UI 的颜色同样会随版本、主题和选中状态变化，我们分析时写字段名，颜色只拿来在轨道上定位。

<!-- gracker-diagram: ed14-03-versioned-state-reconstruction -->
![从内核位图到报告编码，再到可见线程状态](../../assets/diagrams/ch14/ed14-03-versioned-state-reconstruction.png)

图：内核 task.__state 位图、sched_switch prev_state 报告编码和 Trace Processor 重建出的字符串是三个层次。TASK_RUNNING=0 同时覆盖实际运行与可运行，区分要靠调度事件；解码时要先固定内核版本与二进制/文本输入，旧版 Trace 缺内核版本时可能走兼容解码。在 6.18 内核上，R+ 来自抢占报告位，同 CPU 的后继区间能告诉我们谁接着运行；前一个线程被打断时的执行模式，单凭它判断不了。T/t/Z 及兼容字母保留原始 state/end_state 并结合生命周期解读，旧字符表里的状态，还要核对它们在当前编码里是否可达。

### `R+` 的抢占编码

Tracepoint 是内核预先定义的静态事件记录点。在 `sched_switch` Tracepoint 里，6.18 内核按下面的逻辑编码抢占：

```c
if (preempt)
    return TASK_REPORT_MAX;

/* TP_printk() 在 TASK_REPORT_MAX 置位时追加 "+"。 */
```

`R+` 只记下这次切出带有抢占标志。谁接着运行，看同一 CPU 的下一条 `sched_slice`；为什么此时切换，还要对照两边的优先级、调度类、时间片和唤醒事件。至于被打断的代码在用户态还是内核态，后继线程的记录回答不了，我们得另查切出前原线程的采样栈和 `cpu_mode`，样本也只代表采样时刻。

<!-- gracker-diagram: ch14-03-07-rplus-meaning -->
![R+ 记录抢占标志，不保存抢占者身份](../../assets/diagrams/ch14/ch14-03-07-rplus-meaning.png)

图：抢占式切出报告 R+。沿同一 CPU 找到下一条运行记录，可以确认谁接着运行；抢占原因和原线程当时的执行模式还得靠别的记录来确认。

看到 `R`，先对照区间起点，分清它是睡眠后的 `sched_waking`、保持可运行状态的切出，还是新任务的 `task_newtask`。光凭 `R` 或一个非空的 `waker_utid`，我们还判断不了线程是不是刚从睡眠中醒来。


## 14.3.2 采集与 UI 读取

下面的配置通过 ftrace（Linux 内核跟踪机制）采集调度、唤醒、D 状态原因、频率和中断，适合十几秒的定点复现。换到旧设备，我们要先确认采集工具和事件支持情况，例如该版本的 `record_android_trace` 在 Android 10（API 29）以前会推送 `tracebox`，非 root 环境下部分事件可能不可用。

```protobuf
buffers {
  size_kb: 65536
  fill_policy: RING_BUFFER
}
duration_ms: 15000

data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      compact_sched {
        enabled: true
      }

      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      ftrace_events: "sched/sched_wakeup_new"
      ftrace_events: "sched/sched_blocked_reason"
      ftrace_events: "sched/sched_process_exit"
      ftrace_events: "sched/sched_process_free"
      ftrace_events: "task/task_newtask"
      ftrace_events: "task/task_rename"

      ftrace_events: "power/cpu_frequency"
      ftrace_events: "power/cpu_idle"

      ftrace_events: "irq/irq_handler_entry"
      ftrace_events: "irq/irq_handler_exit"
      ftrace_events: "irq/softirq_entry"
      ftrace_events: "irq/softirq_exit"

      symbolize_ksyms: true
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

这份配置没有开启业务 Slice、FrameTimeline 或调用栈采样。要跑 14.3.9 的 `doFrame` 查询，在 `ftrace_config` 里加上 `atrace_categories: "view"`，录完先确认主线程上有对应 Slice。要对照 FrameTimeline，Android 12（API 31）起还需单独启用 `android.surfaceflinger.frametimeline` 数据源。

这里有两层缓冲要分清。`buffers.size_kb` 配置的是 Perfetto 服务端 Trace buffer，`RING_BUFFER` 写满会覆盖最早的数据，事件突增时可能丢掉 Trace 开头。内核每 CPU 的 ftrace ring buffer 由 `ftrace_config.buffer_size_kb` 等控制，并发采集时未必能调整大小。只调大服务端 buffer，解决不了内核 overrun。


回到配置里的事件：`sched_switch` 用来重建 Running 和切出状态，`sched_waking` 提供唤醒线索，`sched_blocked_reason` 可为部分 D 区间补上 `io_wait` 和睡眠函数。

`compact_sched` 只压缩 `sched_switch` 和 `sched_waking`；该版本在未采集 `sched_switch` 或事件格式不兼容时回退到逐事件编码。紧凑格式省去了部分字段，所以导入器要靠同一 CPU 的上一次切换推断当前任务。还没有这条记录时，首条紧凑 switch 只用来记住切入者，不生成调度区间，更早的紧凑 waking 也会跳过。这两类跳过可以查 `stats` 里的 `compact_sched_switch_skipped` 和 `compact_sched_waking_skipped`；两项有计数，未必是内核丢包。

紧凑 waking 会把 `common_flags` 传给导入器，用来计算 `irq_context`；逐事件的 `ParseSchedWaking()` 不传这个参数。NULL 表示缺少信息。新任务走的是另一条路径：`PushNewTaskEvent()` 直接传入 0，所以首段 `R` 的 `irq_context = 0` 也可能来自创建事件。


`symbolize_ksyms` 尝试把内核地址解析成函数名。Android 平台构建可使用 init 预先打开并继承的 `/proc/kallsyms` 文件描述符；Linux / 独立构建还可依赖 capabilities（进程能力）、root 或允许读取地址的 sysctl 配置——“traced_probes 必须是 root”只描述其中一部分路径。无论采用哪条路径，都应检查符号实际可读、Tracepoint 是否采到和导入结果；解析失败时 `blocked_function` 可能为空。


设备可能缺少某些 Tracepoint，量产构建也可能限制内核符号。录完我们先查 `stats` 中 `name = 'ftrace_setup_errors'` 的计数。`unknown_ftrace_events` 和 `failed_ftrace_events` 是 `FtraceStats` 消息的字段，导入器会把其中的错误计入这个总数，`stats` 里没有以这两个字段命名的行。

错误详情放在哪里取决于 Trace Processor 版本。该 tag 和主机 v54.0、v57.2 可以查 `metadata` 中同名条目的 `str_value`。主机 v58.2 的合成 Trace 测试里，详情在 `_trace_import_logs`：筛出 `name = 'ftrace_setup_errors'`，用 `arg_set_id` 关联 `args`，读 `key = 'message'` 的 `string_value`。带下划线的内部表要按所用版本核对。

数据丢失要另查 `ftrace_cpu_has_data_loss`、`ftrace_cpu_overrun_delta` 等统计。若启用 `linux.perf`，还要看 `perf_cpu_lost_records` 等统计。体检时碰到的空字段，我们读作“没查到”；要得出“没有发生”的结论，还得另找依据。


采集过关后，UI 里有两个互补入口：

- CPU Scheduling 轨道按 CPU 展示调度区间。该版本详情面板里线程名旁边是 TID，还能看到优先级和切出状态。要查 `utid`，用面板的 SQL ID 回查 `sched`。只有拿到唤醒时间和唤醒线程标识，面板才显示 Scheduling Latency。
- 进程下的 `Thread State` 轨道按线程展示状态和持续时间。Running 可关联到 CPU；阻塞时看状态旁的 IO / non-IO 标记和可用的睡眠函数，唤醒时看 Woken by。要区分 `io_wait`、`irq_context` 的 0、1 和 NULL，直接查 `thread_state`。

分析关键路径时，我们先固定业务 Slice 或 FrameTimeline 帧，再看该时间范围内的线程状态。FrameTimeline 是 Android 12 起记录预期帧与实际帧时间线的机制；Looper 是 Android 线程处理消息队列的循环。把整条线程生命周期的状态占比拉出来，主导它的通常是 Looper 的正常睡眠，对解释一次掉帧或启动帮不上忙。


## 14.3.3 Running：已被调度，不等于应用代码独占 CPU

先看 Running。`Running` 表示调度器让该线程占据某个 CPU 的任务时间线，这段执行可能在用户态，也可能在系统调用或异常处理的内核态。硬中断（HardIRQ）会立即暂停当前任务去处理设备事件，但不一定发生 `sched_switch`，这段 IRQ 时间仍落在外层 Running 调度区间里。SoftIRQ 是随后处理延迟中断工作的机制，既可能在当前 CPU 的中断返回路径执行，也可能交给 `ksoftirqd` 内核线程。

<!-- gracker-diagram: ch14-03-15-running-interrupt-layers -->
![Running 外层可以包含中断处理](../../assets/diagrams/ch14/ch14-03-15-running-interrupt-layers.png)

图：没有 sched_switch 时，中断处理仍可落在当前任务外层 Running 内。 轨道只表达嵌套关系，条长与实测或 CPU 比例无关。

因此，长 Running 区间我们要分层验证：

- 应用或框架 Slice 能否解释这段工作。
- `linux.perf`（Perfetto 的 Linux perf 采样数据源）或 simpleperf（Android 原生性能采样器）样本中的 `cpu_mode` 和调用栈指向用户态还是内核态；`cpu_mode` 表示样本落在用户态、内核态或其他执行模式。
- 同一 CPU 的 IRQ / SoftIRQ 轨道是否覆盖其中一部分。
- 线程运行在哪个 CPU，该 CPU 的 `capacity`、频率和空闲状态如何；`capacity` 是调度器描述 CPU 相对计算能力的指标，不是实时利用率。
- 该区间是否位于启动、帧、输入或 Binder 的关键路径。

Running 的长短本身定不了性：一次必须完成的后台计算可以合法地占满 CPU；一段很短的 Running 也可能因为频繁唤醒、缓存失效或跨线程串行化而拖慢关键路径。


### 单帧 Running 与名义刷新周期

60 Hz 的名义周期约为 16.67 毫秒，120 Hz 约为 8.33 毫秒，这两个数字描述的是刷新周期。单个 `doFrame` 的 Running 时间，我们要放回整帧里看：帧还包含 Runnable、同步等待、`RenderThread`、GPU 和 SurfaceFlinger（Android 显示合成服务），调度偏移、刷新率切换与预测都会改变 deadline（截止时刻）。

Android 12 及以上，有 FrameTimeline 数据时，我们先对齐同一帧的 Expected / Actual Timeline（预期 / 实际帧时间线）。`android_frames_overrun` 里的 `overrun` 是实际结束时刻减去预期结束时刻，正值才表示超时，负值表示提前完成。该版本的 Perfetto 文档把 SurfaceView 列为不支持的场景，分析这类画面时要另查对应图层的记录。


### CPU 类型、容量与频率

CPU 编号与大小核布局由 SoC（System on Chip，系统级芯片）决定，“0—3 是小核、4—7 是大核”只对部分设备成立。要看核型，我们可以加采 `linux.system_info`，对照 `cpu` 表里的 `processor`、`capacity` 和 `cluster_id`。该版本的导入器优先按容量分组，容量不全时可改用各核的最高频率估算。只看 `cluster_id`，硬件拓扑还确认不了。

Perfetto 的频率与空闲状态文档把 Android 支持起点列为 Android 9（P）。`power/cpu_frequency` 依赖平台支持，只在频率变化时上报。Trace 开头可能没有初值，CPU 空闲时看到的也可能是上次运行的频率。没看到频率轨道，我们先确认有没有一起采 `power/cpu_idle`，再查 SQL 里的 `cpufreq` 计数器。

设备能读到频率时，可用 `linux.sys_stats` 的 `cpufreq_period_ms` 轮询来补初值。该版本的配置说明要求周期大于 10 毫秒；同时轮询多项指标时，各周期都要是最短非零周期的整数倍。

读到相同的频率（kHz），不同微架构和容量的 CPU 吞吐量也可能不同。高频说明不了线程负载高，因为 Governor（动态调频策略）、Boost（临时提高性能目标）与热策略都会影响频点。


手工绑核会缩小调度器可选 CPU 集合，还会受 cpuset、在线 CPU 和权限限制。这几个机制容易混：亲和性（affinity）限定线程可以在哪些 CPU 上运行，cpuset 用控制组给一组任务划定可用 CPU。uclamp 限定的是调度器使用的有效利用率提示上下界，在支持它的放置策略和调频策略下才会影响选核与调频。它不改变允许使用的 CPU 集合，也不保证固定核心或频率。


对普通应用来说，CPU 编号和固定亲和性都靠不住；平台侧若要调整这些参数，应使用同场景 Trace 验证延迟、能耗和热稳定性。

## 14.3.4 Runnable：测量唤醒到运行的等待

看 Runnable，我们先找等待的起点。`sched_waking` 在发起唤醒的一侧触发，此时内核可能还没选好目标 CPU。由它打开的 `R` 一直延续到 `Running` 时，这段时间包含唤醒路径上的开销，读的时候要把开销和排队分开。要细分跨核唤醒的开销，还得加采 `sched_wakeup`，它可能在另一颗 CPU 上触发。

抢占式切出后，我们从 `R+` 的起点量到下次运行。如果中途又来了一条 waking，Perfetto 可能把这段等待拆成 `R+` 和 `R`。新任务的首段 `R` 则要先对照 `task_newtask` 和 `sched_wakeup_new`。

Runnable 变长常见于：

- 所有合适的 CPU 都在运行其他任务，或高调度优先级、实时任务和 IRQ 持续占用。
- 调度类（如普通公平调度或实时调度）、nice（普通调度任务的相对优先级）和厂商策略影响竞争，cpuset / 亲和性约束可用 CPU，uclamp 等利用率提示可能影响容量与调频决策。这些机制里只有一部分直接限制 CPU 集合。
- CPU 离线、热限制、频率降低或设备容量不足，使队列消化速度下降。
- 唤醒放置（线程被唤醒时选择目标 CPU）与负载均衡暂时保留线程所在 CPU，避免跨核迁移成本。
- cgroup（Linux 控制组）的 CPU 带宽配额、实时节流（限制实时任务持续占用 CPU）或其他资源控制延后执行。

Trace 里明明有空闲 CPU、目标线程却一直在排队，这种画面先别急着判定调度器出错。Perfetto 官方文档指出，普通 Linux 调度配置并不保证严格 work-conserving——这个术语指“只要存在可运行任务和可用 CPU，就尽量不让 CPU 空闲”。调度器可能暂缓迁移，让线程留在原 CPU 复用缓存并降低迁移功耗；遇到这种情况，我们还要确认目标线程是否允许在那颗 CPU 运行。

<!-- gracker-diagram: ed14-03-runnable-eligibility-and-placement -->
![看到 Runnable 排队，先确认哪些 CPU 真有资格运行它](../../assets/diagrams/ch14/ed14-03-runnable-eligibility-and-placement.png)

图：R/R+ 是 Perfetto 重建的可运行区间，起点未必是入队时刻。排查延迟时看四组线索：affinity/cpuset/online 的交集、优先级与实时任务的竞争、quotas/throttling 配额、负载与放置偏好。uclamp 只是给调度器的有效 util 约束提示，allowed mask 不因它改变，核心和频率它也不承诺。先查 CPU capacity/cluster/频率/thermal 的实际环境，核型以拓扑为准；空闲 CPU 可能不在允许集合里，也可能只是迁移代价或能耗策略让线程留在原处。本节的 SQL 要求 R/R+ 和 Running 都已闭合，前一行的结束时刻等于后一行的开始时刻。空结果和毫秒列显示 0 都证明不了延迟为零，要看原始纳秒数。

### 查询每次运行前的 Runnable 延迟

`sched.latency` 为 Running 查找同一线程之前最近的 Runnable 行。下面的查询只保留首尾相接的区间，按这最后一段 `R` 或 `R+` 的时长排序，列出 SystemUI 主线程最长的 20 条记录：

```sql
INCLUDE PERFETTO MODULE sched.latency;

SELECT
  p.upid,
  t.utid,
  running.id AS running_state_id,
  runnable.id AS runnable_state_id,
  running.ts AS running_ts,
  runnable.state AS runnable_state,
  l.latency_dur AS latency_ns,
  ROUND(l.latency_dur / 1e6, 3) AS latency_ms,
  ss.cpu,
  ss.priority,
  runnable.waker_utid,
  wp.name AS waker_process,
  wt.name AS waker_thread,
  runnable.irq_context
FROM sched_latency_for_running_interval AS l
JOIN thread_state AS running
  ON running.id = l.thread_state_id
JOIN thread_state AS runnable
  ON runnable.id = l.runnable_latency_id
JOIN sched_slice AS ss
  ON ss.id = l.sched_id
JOIN thread AS t
  ON t.utid = running.utid
JOIN process AS p
  USING (upid)
LEFT JOIN thread AS wt
  ON wt.utid = runnable.waker_utid
LEFT JOIN process AS wp
  ON wp.upid = wt.upid
WHERE p.name = 'com.android.systemui'
  AND t.is_main_thread
  AND runnable.dur >= 0
  AND running.dur >= 0
  AND runnable.ts + runnable.dur = running.ts
ORDER BY l.latency_dur DESC, running.ts, running.id
LIMIT 20;
```

这条查询会把同名进程的多个实例一起排序，用 `upid` / `utid` 和状态行 ID 区分。分析某次复现时，我们再限定实例和时间窗。标准库按状态行 ID 找最近的 Runnable，缺少 waking 时可能找到更早的 `R`。邻接条件能排除中间隔着一段睡眠的旧记录，未闭合的 Running 也进不了结果。

空结果表示没有匹配的记录。`latency_ms` 保留三位小数，显示 0 时要查 `latency_ns`。如果看到 `R+ → R → Running`，这条查询只返回最后一段 `R` 的时长。要量从抢占到恢复执行的整段等待，沿同一 `utid` 往前查，确认两段连续后再相加。

`waker_process` 为空时，先看 `waker_utid`。有线程 ID 但缺少进程关联或进程名，结果也会为空。没有线程 ID 时，再查是否保持可运行状态切出、是否靠近 Trace 的开头或结尾、是否丢了事件。`irq_context = 1` 只表示 HardIRQ / SoftIRQ 标志置位，当前任务可能恰好被中断；NULL 表示未保留该信息。

<!-- gracker-diagram: ch14-03-21-latency-sql-adjacency -->
![Runnable 延迟查询必须复核邻接关系](../../assets/diagrams/ch14/ch14-03-21-latency-sql-adjacency.png)

图：结果保留实例与状态行，并要求 Runnable 的结束等于 Running 的开始。 缺 wake 或未闭合 Running 会使结果不完整；空结果与零延迟是两回事。

### 解读 `R` 与 `R+`

`R+` 多说明线程遭遇抢占式切换。次数或占比高时，先别急着归因到优先级设置，我们接着查四件事：切出后哪条任务在相同 CPU 上运行、它属于哪个调度类、目标线程允许在哪些 CPU 执行、这段等待是否越过业务 deadline。优先级的结论要建立在这些事实之上。


想追查一次唤醒，先看 `R` 的起点。保持可运行状态切出也能留下 `R`，新任务的 `waker_utid` 还可能指向创建者。确认起点是 `sched_waking` 后，再用 `waker_utid` 找当时的任务。该版本 UI 的 Woken by（由谁唤醒）跳转还依赖 `waker_id`。中断标志为真时，UI 可只显示 Interrupt；标志未知时，可能提示 maybe interrupt。

找到唤醒者之后还要再往前走一步：锁持有者、Binder 服务端或设备中断的源头，要靠 Binder Flow（Binder 事务的跨线程因果连线）、锁事件或代码路径另行确认。

## 14.3.5 Sleeping：找到等待条件和唤醒者

大多数线程长期 Sleeping，这是健康的空闲状态；这一节我们关心的是关键 Slice 里那段长 `S`，看它在等什么条件、由谁来唤醒。`S` 是可中断睡眠，以下等待都可能表现为 `S`：

- Looper 调用 `epoll_wait()`，等待文件描述符（进程访问文件、socket 等内核对象所用的编号）上的消息事件。
- 线程等待条件变量或 futex（用户态锁常用的内核等待机制）。
- 同步 Binder 客户端等待回复。
- 定时器等待到期。

关键 Slice 内出现长 `S` 时，我们按以下线索追查：

- Slice 名称或事件触发采样栈说明线程在哪个等待 API 进入睡眠。
- 在 `S` 之后紧接的 `R` 行上查 `waker_utid`，再看 `waker_id` 能否指向唤醒者当时的 `Running` 行。
- Binder 事务、Monitor Contention（Java / Kotlin 监视器锁竞争）、futex、Flow（Trace 事件之间的因果连线）或定时器事件能否解释唤醒关系。
- 从唤醒到 Running 的 `R` 是否又贡献了明显调度延迟。

一次同步等待可以同时包含 `S + R + Running`：线程睡眠等待条件，条件满足后进入 Runnable，获得 CPU 后继续执行。只量 `S` 会漏掉唤醒后的排队。

<!-- gracker-diagram: ch14-03-23-sleeping-wait-chain -->
![同步等待的完整墙钟路径](../../assets/diagrams/ch14/ch14-03-23-sleeping-wait-chain.png)

图：一次等待可同时包含睡眠、唤醒后排队与恢复执行。 只计 S 会漏掉 R；图为顺序示意，时长比例以实际 Trace 为准。

### Woken by 的来源与实现

Woken by 是 Perfetto UI 对唤醒来源的展示。在所核对的 tag 里，`PushWakingEvent()` 对 waking 分三种情况：

- 线程没有历史行时，直接打开 `R`。
- 已有历史行且状态为 `Running` 或恰好为 `R` 时，把重复唤醒写入 `spurious_sched_wakeup`，保留当前状态。
- 正常阻塞状态则被关闭并新开 `R`。


这里有一个容易踩的实现细节：该 tag 的 `IsRunnable()` 只比较字符串 `R`，不包含 `R+`。若 `R+` 区间内又收到 waking，原区间会被截断，转成带新唤醒线索的 `R`。所以“所有 Runnable 重复唤醒都不改状态”这句话，在这个 tag 上有例外：重复唤醒落在 `R+` 区间内会截断原区间，新 `R` 的时长也只覆盖完整抢占等待的一部分。主机 v54.0 / v57.2 / v58.2 的合成输入复现了这一分段结果。这是所核对导入器的行为，内核并没有规定线程必须如此转换。

<!-- gracker-diagram: ed14-03-waking-state-branches -->
![同一次 waking 在不同当前状态下走不同重建分支](../../assets/diagrams/ch14/ed14-03-waking-state-branches.png)

图：sched_switch 切出时按报告状态打开后继区间，切入时打开 Running；正常阻塞之后由 waking 打开 R，而保持可运行的切出也可能留下 R。该 tag 的 PushWakingEvent 分三路：没有历史行就打开 R，当前已是 Running 或恰好为 R 时忽略这次冗余唤醒，其他当前状态则关闭旧行、新开 R。IsRunnable 只识别 R，所以 waking 落在 R+ 区间内会截断 R+ 并另开一个带 waker 线索的 R，完整等待要把两段加起来看。这是在该 tag 与合成 trace 上观察到的导入行为，内核并没有承诺一定重新唤醒。

从睡眠后的 `R` 回查 Woken by，我们要结合当时的执行环境：

- 解锁路径中，它可能是释放锁的线程。
- Binder 回复中，它可能落在驱动或服务端执行路径。
- 中断唤醒中，只有导入器拿到相应标志时，`irq_context` 才能标出 HardIRQ / SoftIRQ。当前任务可能只是被中断的线程，设备事件的业务来源要另找。
- 缺少事件、Trace 起点或 ftrace 丢包都会造成关系中断。

<!-- gracker-diagram: ed14-03-waker-identity-and-causal-evidence -->
![先识别观测到的 waker，再验证业务依赖](../../assets/diagrams/ch14/ed14-03-waker-identity-and-causal-evidence.png)

图：utid/upid 是 Trace 内的身份，tid/pid 被复用时靠它们区分线程。对 sched_waking 打开的 R，waker_utid 指向当时的任务，waker_id 把它关联到已有的 Running 状态行，后者缺失时前者可能仍在；UI 的 Woken by 跳转要有有效的 waker_id 才可用。compact waking 会把 common_flags 保留到 irq_context，逐事件的 ParseSchedWaking 则没有传，所以 NULL 只说明这次没有记录，读成“非中断”就过度了。irq_context=1 只说明 Hard/SoftIRQ 标志置位，当前任务可能只是被中断的那一个；锁的 owner、Binder 业务的发起者、设备完成的来源都要另行核实，waker 也未必是唯一根因。

复杂等待我们可以借助 UI 的 Critical Path（关键路径）视图查看跨线程依赖。该视图根据唤醒关系推导路径，结果受 Trace 完整性影响，最终仍要回到原始状态、Slice 与代码确认。

Perfetto 官方的调度阻塞案例还展示了事件触发调用栈：用 `linux.perf` 在 `sched_switch` 和 `sched_waking` 发生时采样。`comm` 是内核记录的任务名。切换事件按 `prev_comm`、`next_comm` 筛切出和切入的线程，唤醒事件的 `comm` 则是被唤醒的线程名。按它过滤，拿到的是发起唤醒那一侧的栈。不要对全系统每次切换都取栈，官方案例里采样器跟不上事件速度；限制过滤范围后也要检查丢样统计。

用 Perfetto 采应用调用栈，我们先核对设备和权限。该版本 CPU 采样指南的 Android 命令行示例要求 Android 15 及以上，电脑上的 ADB 已获设备授权。在 `user` 构建上，目标应用还得在清单里声明为 `profileable` 或 `debuggable`。

<!-- gracker-diagram: ch14-03-27-event-sampling -->
![事件触发调用栈需要限制目标与检查丢样](../../assets/diagrams/ch14/ch14-03-27-event-sampling.png)

图：对目标调度事件取栈，补充线程进入等待或执行唤醒时的代码位置。 全系统每次切换都采栈可能跟不上；采样过滤和丢失统计是解释前提。

## 14.3.6 Uninterruptible Sleep：D 只说明不可中断等待

Linux 6.18 的 `TASK_UNINTERRUPTIBLE` 表示不可中断睡眠，普通信号不会让这种等待提前返回。`TASK_KILLABLE = TASK_WAKEKILL | TASK_UNINTERRUPTIBLE` 允许致命信号唤醒。两者都可能显示为 `D`。

还有两种情况容易漏掉。非抢占式切出时，内核的 `__task_state_index()` 会把 `TASK_RTLOCK_WAIT` 和 `TASK_FROZEN` 也按不可中断睡眠报告。所以从 `D` 我们看不出原始状态位，致命信号能否唤醒线程，单凭它也判断不了。

D 状态可出现在块 I/O、Swap（交换区页面换入换出）、内存回收、页迁移、驱动等待和内核同步路径，磁盘只是其中一种。两类缺页也要分开：Minor Page Fault（次缺页）通常表示所需页面已在内存中，既不需要存储 I/O，也未必让线程睡眠；Major Page Fault（主缺页）可能等待文件页或 Swap 读入，判断时仍要页故障和块设备两边的记录。把所有 Page Fault 或所有 D 一律归为磁盘，方向就偏了。


### `io_wait` 与 `blocked_function` 的源码含义

在这个内核的 `try_to_wake_up()` 路径里，`sched_blocked_reason` 出现在唤醒侧。内核先发出 `sched_waking`，走到阻塞原因检查时，只有任务的原始 `__state` 含 `TASK_UNINTERRUPTIBLE` 位才会发出 `sched_blocked_reason`。所以，即使切出时报告了 `D`，也未必有这条事件。查原始记录时要看等待结束附近。事件里这两个字段的赋值是：

```c
__entry->caller = (void *)__get_wchan(tsk);
__entry->io_wait = tsk->in_iowait;
```

两个字段各有来源。`io_wait` 来自任务的 `in_iowait` 记账标志，值为 1 时，我们能确定的只有这一点：内核把该任务标为 I/O 等待记账。文件名、设备、请求类型和调用方都要从别处找，业务原因也一样；值为 0 时同样定性不了“内核锁”。

`caller` 来自 `__get_wchan()`，其中 wchan（wait channel）表示内核观察到的睡眠位置。它只是线索，最初发起等待的应用函数或锁持有者是谁，还得另找记录确认。


导入侧，`ParseSchedBlockedReason()` 把事件交给 `ThreadStateTracker`，在仍能找到对应最近阻塞行时补写 `io_wait` 与可解析的睡眠函数。这条 ftrace 路径每一步都要成立：采到该 Tracepoint、成功关联阻塞行、函数名解析需要有效地址及符号映射。缺事件、时序错位、0 地址或符号不足都可能留下 NULL；从“配置过该事件”到“字段必有值”，中间就是这几步。

还要区分采集前后的 `caller`：内核原始事件记录睡眠地址，Perfetto 采集端会把内核地址改写为索引，并把可解析名称放入 `InternedData.kernel_symbols`。导入器用该索引查名字，不是拿 Trace 中的数值直接当原始内核地址；缺索引映射时也会没有 `blocked_function`。

<!-- gracker-diagram: ed14-03-blocked-reason-field-chain -->
![blocked reason 先匹配阻塞行，再解释字段和符号](../../assets/diagrams/ch14/ed14-03-blocked-reason-field-chain.png)

图：sched_blocked_reason 事件携带 pid、caller、io_wait 三个字段，Trace Processor 要先按线程找到最近的阻塞状态行，才把这些字段补上去。io_wait 来自 in_iowait，只是 I/O 等待记账：为 1 时说明不了设备、文件或 API，为 0 时同样说明不了是内核锁。caller 来自 __get_wchan，是内核观测到的睡眠位置，最初发起等待的应用调用和锁的 owner 都要从别的线索找。采集端可能把地址改写成 interned kernel symbol 索引，名字保存在 InternedData.kernel_symbols，导入时要靠有效的索引映射才能取回名字，索引数值与原始内核地址是两回事。符号来自继承的 kallsyms FD 或平台允许的路径，root 只是其中一条；字段为 NULL 可能是缺事件、缺状态历史或缺符号映射，要逐段查完整性。

### 查询 D 状态

下面的查询列出 SystemUI 主线程最长的 D 区间及其可用线索：

```sql
SELECT
  p.upid,
  t.utid,
  ts.id AS thread_state_id,
  ts.ts,
  ROUND(ts.dur / 1e6, 3) AS duration_ms,
  ts.io_wait,
  ts.blocked_function
FROM thread_state AS ts
JOIN thread AS t
  USING (utid)
JOIN process AS p
  USING (upid)
WHERE p.name = 'com.android.systemui'
  AND t.is_main_thread
  AND ts.state = 'D'
  AND ts.dur > 0
ORDER BY ts.dur DESC, ts.ts, ts.id
LIMIT 20;
```

此查询严格匹配 `state = 'D'`；若输入是旧版或文本 Trace，我们另行核对是否存在 `D|K` 等复合字符串，并保留原值。读结果时记住一点：非 Running 状态没有“正在执行的 CPU”，相邻 CPU 和 waking 的目标 CPU 只能补充放置线索，做不了阻塞期间的执行归属。`blocked_function` 为空时，依次检查 Tracepoint、符号权限、数据丢失和工具版本；还要看这次等待是否满足内核上报条件。空值排除不了内核阻塞。

归因 D 区间时，我们可按线索选择方向：

- `io_wait = 1` 且与块设备或文件系统事件重叠：继续查设备、inode（文件系统对象编号）、页故障、Swap 和发起调用栈。
- 内存回收、压缩或页迁移事件重叠：查看 PSI（Pressure Stall Information，资源压力停顿统计）、reclaim（内存回收）、compaction（内存页整理）和进程内存压力。
- `blocked_function` 指向驱动或同步路径：查对应子系统源码、等待条件与负责唤醒的执行路径。
- 多个线程等待同一资源：查持有者是否 Sleeping、Runnable 或被其他任务抢占，识别优先级反转（高优先级任务被持锁的低优先级任务间接拖延）和锁队列串行化。

<!-- gracker-diagram: ed14-03-d-state-candidate-validation -->
![D 只给等待候选，三类资源方向分别验证](../../assets/diagrams/ch14/ed14-03-d-state-candidate-validation.png)

图：D 是报告状态，可能对应允许致命信号唤醒的 TASK_KILLABLE，也可能来自锁等待或冻结。仅凭 D 确认不了磁盘 I/O：文件或块 I/O、Swap、reclaim、内存页压缩与迁移、驱动和内核同步都可能落到 D。minor fault 通常不必睡眠，major fault 是否涉及实际 I/O 要看独立的资源事件记录。io_wait 与 wchan 只是候选线索，单凭 0 定性不了内核锁，单凭 1 也定性不了文件。非 Running 的状态行没有正在执行的 CPU，相邻 CPU 和 waking 的 target CPU 只提供放置线索。要把一段 D 和 ANR 联系起来，得证明它阻断了受框架监控的工作并越过对应期限；通用的 D 秒数阈值并不存在。

D 状态与 ANR（Application Not Responding，应用无响应）的关系，也常说得太直接。ANR 由输入分发、服务、广播等框架监控条件触发；D 只有在阻止受监控工作按时完成时，才会参与这条因果路径。适用于 D 的通用 ANR 秒数并不存在。


## 14.3.7 Stopped 与其他状态

`T` 常见于 `SIGSTOP`（强制暂停进程的信号）、Shell 作业控制或调试操作，`t` 表示被调试器等工具跟踪——我们在调试会话中看到它们，可能完全符合预期。`Z` 表示退出后等待父进程回收的僵尸状态，短暂出现也未必指向性能故障；持续堆积才需要检查父进程的回收逻辑。

`X`、`I`、`P` 以及兼容路径中的 `x`、`W`、`K`、`N` 要按输入格式与内核版本解释，Perfetto 官方文档也提醒，其中一些字符组合本来就没有意义。遇到复合状态时，我们同时保留 `thread_state.state` / `sched_slice.end_state`，先核对 `sched_switch` 的报告编码，再查对应版本的 `TASK_*`；旧字符表与 6.18 的完整可达状态集合是两回事。


## 14.3.8 IRQ / SoftIRQ：调度区间里的隐含执行

Running 里还藏着一层中断执行。HardIRQ 在中断环境执行，会暂停当前 CPU 上的任务；SoftIRQ 可在中断返回路径执行，也可由 `ksoftirqd` 线程处理。HardIRQ 和在中断返回路径执行的 SoftIRQ 都不要求发生任务切换，外层线程在 `thread_state` 中仍可能连续显示 Running——把这整段 Running 都算成应用函数时间，会高估应用函数的执行时间。

下面的查询汇总已采集的 IRQ 与 SoftIRQ Slice：

```sql
SELECT
  tr.type AS interrupt_type,
  s.name,
  COUNT(*) AS event_count,
  ROUND(SUM(s.dur) / 1e6, 3) AS total_ms,
  ROUND(MAX(s.dur) / 1e6, 3) AS max_ms
FROM slice AS s
JOIN track AS tr
  ON tr.id = s.track_id
WHERE tr.type IN ('cpu_irq', 'cpu_softirq')
  AND s.dur > 0
GROUP BY tr.type, s.name
ORDER BY SUM(s.dur) DESC
LIMIT 30;
```

Ftrace 导入器把这两类区间分别放进 `cpu_irq` 和 `cpu_softirq` 轨道。上面的查询按类型和名称跨 CPU 汇总，`SUM(dur)` 是已记录区间的包含式时长之和；不同 CPU 的并行区间、嵌套 HardIRQ 与 SoftIRQ 都可能重叠，所以它不是业务墙钟时间，整表相加后直接从某线程 Running 中扣除会算错。归因时我们先限定业务窗口、目标线程实际运行的同一 CPU 和交集，再对重叠中断区间取并集，结合对应设备驱动与业务动作验证。

<!-- gracker-diagram: ch14-03-34-irq-window-union -->
![IRQ 汇总候选需要同 CPU 裁剪和并集](../../assets/diagrams/ch14/ch14-03-34-irq-window-union.png)

图：整表 SUM 只能找候选，业务归因需与目标 Running 在同 CPU 上求交。 跨 CPU 并行和嵌套 IRQ 可重叠，整表 SUM 直接从 Running 中扣掉会算错。

`ksoftirqd/<cpu>` 是对应 CPU 的可调度内核线程，其 Running 会出现在 CPU Scheduling 轨道，内部也可能有 SoftIRQ Slice。我们用 CPU 调度时间和 SoftIRQ 事件统计同一份工作时，先核对重叠：`ksoftirqd` 的全部 Running 与其中 SoftIRQ 时长相加，会把同一份执行算两次。实际部署中的 CPU 在线状态、线程化中断和内核配置也要一并核对。

<!-- gracker-diagram: ch14-03-35-ksoftirqd-overlap -->
![ksoftirqd 的调度时间可包住 SoftIRQ Slice](../../assets/diagrams/ch14/ch14-03-35-ksoftirqd-overlap.png)

图：ksoftirqd 是可调度内核线程，其内部 SoftIRQ 事件可能已包含在外层 Running 中。 同一份执行按 Running 与内部 SoftIRQ 两次累加会翻倍；条长仅作机制示意。

## 14.3.9 在业务区间内量化状态

线程整段生命周期的状态占比很少能定位一次卡顿，量化要从业务区间切入。排查一次掉帧或启动时，我们要的是某个业务区间里的状态分解，`sched.time_in_state` 提供区间函数，可把线程状态裁剪到指定起止时间。下面的查询选取 SystemUI 主线程中最长的 `Choreographer#doFrame`，汇总该 Slice 内的状态：

```sql
INCLUDE PERFETTO MODULE sched.time_in_state;

WITH process_choice AS MATERIALIZED (
  SELECT upid
  FROM process
  WHERE name = 'com.android.systemui'
    AND (SELECT COUNT(*) FROM process
         WHERE name = 'com.android.systemui') = 1
), target AS MATERIALIZED (
  SELECT s.id AS slice_id, s.name AS slice_name, s.ts, s.dur, t.utid, p.upid
  FROM slice AS s
  JOIN thread_track AS tt ON s.track_id = tt.id
  JOIN thread AS t USING (utid)
  JOIN process_choice AS p USING (upid)
  WHERE t.is_main_thread
    AND s.name GLOB 'Choreographer#doFrame*'
    AND s.name NOT GLOB 'Choreographer#doFrame - resynced to *'
    AND s.dur > 0
  ORDER BY s.dur DESC, s.ts, s.id
  LIMIT 1
), states AS MATERIALIZED (
  SELECT x.state, x.io_wait, x.blocked_function, x.dur
  FROM target
  JOIN sched_time_in_state_for_thread_in_interval(
    target.ts, target.dur, target.utid
  ) AS x
), coverage AS (
  SELECT target.*,
    COALESCE((SELECT SUM(dur) FROM states), 0) AS observed_ns
  FROM target
)
SELECT
  c.upid, c.utid, c.slice_id, c.slice_name,
  c.dur - c.observed_ns AS unobserved_ns,
  ROUND(c.dur / 1e6, 3) AS window_ms,
  ROUND(c.observed_ns / 1e6, 3) AS observed_ms,
  ROUND((c.dur - c.observed_ns) / 1e6, 3) AS unobserved_ms,
  x.state, x.io_wait, x.blocked_function,
  ROUND(x.dur / 1e6, 3) AS state_ms
FROM coverage AS c
LEFT JOIN states AS x ON TRUE
ORDER BY x.dur DESC, x.state, x.io_wait, x.blocked_function;

```

`MATERIALIZED` 让 Trace Processor 求值并复用公共表表达式，`GLOB` 按通配符匹配名称。`Choreographer` 在重新同步时还会写一条 `Choreographer#doFrame - resynced to …`，所以查询排除了这个辅助区间。用 `slice_name` 和 `slice_id` 回查原轨道，确认选中的是要分析的 `doFrame`。

同名进程恰好对应一个 `upid` 时，查询才会选出正时长且已闭合的最长候选。返回空结果时，我们先确认是否采到了 `view` 类别和相应的 Slice；若有多个同名实例，把 `process_choice` 改为现场的 `upid` 条件。最长的 `doFrame` 未必就是用户看到的最卡那一帧。


函数按半开区间 `[ts, ts + dur)` 裁剪，只累计正时长且已闭合的状态。`observed_ms` 是这些区间的时长之和，窗口减去这个和就是未覆盖时间。`unobserved_ms` 经过四舍五入，核对缺口要看 `unobserved_ns`。有目标 Slice 却没有已知状态时，查询保留一行，`state_ms` 为 NULL。未闭合的尾段不计入覆盖；若未覆盖时间为负，我们先查输入和区间重叠，别用这组数字算占比。

`unobserved_ns = 0` 也排除不了丢事件。比如漏掉睡眠结束时的 `sched_waking`，导入器可能一直到线程重新上 CPU 才关闭 `S`。这时 `S` 和 `Running` 仍然首尾相接，原本属于 `R` 的时间却算进了 `S`。看到这种跳转，我们得先核对唤醒事件和丢失统计，再决定这段 `S` 里有多少能归给锁或 Binder。


Android 12 及以上，我们可以先在 FrameTimeline 中确定目标进程、Layer、Actual / Expected 的 token 与完整区间，再按其截止超时和 jank 分类选择帧。注意表内 row id、应用 token、display token 是三个不同的标识，统称 `frame_id` 会把不同对象混在一起。把选定窗口及明确的目标 `utid` 交给状态函数，得到的是该线程在此窗口的状态分解；GPU / SurfaceFlinger 侧的整帧归因要各自去做。该 tag 的这些区间函数面向少量窗口，批量分析大量 Slice 时应查看 `slices.time_in_state` 等相应标准库。

<!-- gracker-diagram: ed14-03-window-identity-and-state-coverage -->
![先选唯一业务对象，再裁状态覆盖并报告未知](../../assets/diagrams/ch14/ed14-03-window-identity-and-state-coverage.png)

图：上面的 SQL 只在同名候选进程恰好对应一个 upid 时才继续，选出正时长且已闭合的最长 doFrame，按 dur/ts/id 稳定排序并保留 slice id 与 utid；最长的 doFrame 只是候选，未必就是最差的那一帧。FrameTimeline 那边则按 Actual/Expected、进程与 layer、完整区间和 token 身份来选帧，row id、应用 token、display token 各是不同的标识，GPU 与 SurfaceFlinger 另线关联。状态函数固定同一线程的半开窗口，只裁 dur>0 的闭合状态：known 是 observed 正区间之和，unknown 等于窗口减覆盖，反映的是区间覆盖，证明不了事件齐全。目标存在而没有已知状态时，LEFT JOIN 仍保留一行，state_ms 为 NULL 而非 0；覆盖超过窗口或 unknown 为负，要先查区间重叠和输入错误。标准库与批量函数以当前版本的 schema 为准。

### 从状态走到修改点

把上面的分解结果按区间特征对照下表，我们就能定下下一步要查什么、能形成什么结论。

| 区间特征 | 下一组证据 | 可以形成的结论 |
| --- | --- | --- |
| Running 为主 | Slice、用户态/内核态调用栈、CPU capacity/freq（相对容量 / 频率）、IRQ | 哪段执行或中断贡献 CPU 时间 |
| `R` 为主 | 起点事件、waker、同 CPU 运行者、调度类、cpuset/affinity（CPU 集合 / 亲和性）、CPU 在线状态 | 区分任务创建、唤醒和保持可运行的切出，再查为何未及时运行 |
| `R+` 为主 | 切出后的任务、优先级、实时与 IRQ 活动 | 哪类抢占与 deadline 重叠 |
| `S` 为主 | 阻塞栈、waker、Binder、锁、Flow、定时器 | 等待条件由谁满足 |
| `D` 为主 | `io_wait`、`blocked_function`、页故障、回收、块设备、驱动 | 不可中断等待发生在哪个内核路径 |
| IRQ / SoftIRQ 高 | 中断名称、CPU、设备驱动、业务时间范围 | 中断处理占用了多少关键区间 |

做完分解，回到产出。状态只是分析入口；结论至少应包含业务区间、`upid` / `utid`、状态持续时间、至少一种能够解释原因的独立旁证，以及修改前后的同条件对照。


## 14.3.10 常见误读

### “线程 Running 占比高，所以它有性能故障”

Running 只表示线程被调度。我们还要确认它是否位于关键路径、执行内容是否可以减少，以及 IRQ 是否占用其中一部分。后台吞吐任务的高 CPU 使用率可能符合设计。

### “Runnable 长就是调度器选错”

先分清 Runnable 从任务创建、唤醒还是切出开始，区间内可能包含入队前的时间。系统负载、调度类、优先级、亲和性、cpuset、CPU 容量、热限制、带宽控制和唤醒放置都可能贡献延迟。只看到空闲 CPU 还说明不了问题，因为目标线程未必允许迁移过去。

### “`R+` 就是某条高优先级线程抢占”

`R+` 只保存这次切出带有抢占标志。具体抢占者和原因，我们要看相同 CPU 上后续运行的任务、调度类和优先级。

### “Sleeping 不消耗 CPU，所以不影响性能”

空闲线程 Sleeping 很正常。关键路径中的 Sleeping 会增加墙钟时间，我们要查等待条件、唤醒者和唤醒后的 Runnable 延迟。

### “D 或 `io_wait = 1` 就是应用磁盘 I/O”

D 覆盖多种不可中断等待，`in_iowait` 也是内核记账标志。应用归因还要依赖调用栈、页故障、文件系统、块设备或驱动事件。

### “把各进程 CPU 利用率相加后应小于 100%”

CPU 时间以窗口墙钟时长为分母时，多线程进程并行运行可以超过 100%；单条线程在有效且不重叠的调度记录中，至多贡献一份该窗口 CPU 时间。在线 CPU 数恒定时，全系统按这个分母算，理论上限是 CPU 数乘以 100%；在线数变化时，上限改为该窗口平均在线 CPU 数乘以 100%。要报告占设备可用 CPU 时间的比例，就另以窗口内在线 CPU 时间的积分作为分母。按核秒归一化与按异构 CPU capacity 加权是两种口径，报告必须写清窗口、对象、是否含 IRQ、分母和是否做容量加权，或直接报告原始 CPU 时间。

<!-- gracker-diagram: ch14-03-40-cpu-percent-denominator -->
![CPU 百分比先说明对象与分母](../../assets/diagrams/ch14/ch14-03-40-cpu-percent-denominator.png)

图：按墙钟归一化时，多线程进程可超过 100%；按在线核秒或容量加权是不同口径。 单线程没有并行的放大通道；在线数变化要积分，异构 capacity 加权须另行声明。

## 参考资料

- [Perfetto：CPU Scheduling events](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [Perfetto：用调度事件和调用栈分析阻塞](https://perfetto.dev/docs/case-studies/scheduling-blockages)
- [Android 17 `ThreadStateTracker` 源码](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/common/thread_state_tracker.cc)
- [Android 17 Ftrace Parser 源码](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/ftrace_parser.cc)
- [Android 17 `thread_state` 表定义](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/tables/sched_tables.py)
- [Android 17 `sched.latency` 标准库](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/sched/latency.sql)
- [Android 17 `sched.time_in_state` 标准库](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/sched/time_in_state.sql)
- [Android 17 `FtraceConfig` 源码](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/ftrace/ftrace_config.proto)
- [Android 17 / Linux 6.18 `TASK_*` 定义](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/sched.h)
- [Android 17 / Linux 6.18 调度 Tracepoint 定义](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/sched.h)
- [Android 17 / Linux 6.18 调度器主流程](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c)
- [Android 17 任务状态编码](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/types/task_state.cc)
- [Android 17 采集错误统计](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/storage/stats.h)
- [Android 17 内核符号读取](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/kallsyms/lazy_kernel_symbolizer.cc)
- [Android 17 紧凑调度事件导入](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/ftrace_sched_event_tracker.cc)
- [Android 17 Runnable 标准库](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/sched/runnable.sql)
- [Android 17 CPU 采样指南与权限要求](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/getting-started/cpu-profiling.md)
- [Linux 6.18 任务创建与首次唤醒](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/fork.c)
- Android 17 采集与展示：[旧设备录制脚本](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/tools/record_android_trace)、[紧凑编码条件](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/ftrace/compact_sched.cc)、[CPU 详情](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/ui/src/plugins/dev.perfetto.Sched/sched_details_tab.ts)、[线程状态详情](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/ui/src/plugins/dev.perfetto.Sched/thread_state_details_panel.ts)
- Android 17 CPU 信息：[分组依据](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/system_probes_parser.cc)、[频率与空闲状态](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/cpu-freq.md)、[轮询配置](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/sys_stats/sys_stats_config.proto)
- Android 17 帧分析：[Choreographer](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)、[atrace 类别](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/cmds/atrace/atrace.cpp)、[FrameTimeline](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/frametimeline.md)、[帧区间筛选](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql)、[overrun 定义](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/per_frame_metrics.sql)
- [高爷：Android Perfetto 系列 9，CPU 信息解读](https://www.androidperformance.com/2025/11/12/Android-Perfetto-09-CPU/)
- [高爷：Systrace Runnable 分析](https://www.androidperformance.com/2022/01/21/android-systrace-cpu-state-runnable/)
- [高爷：Systrace Running 分析](https://www.androidperformance.com/2022/03/13/android-systrace-cpu-state-running/)
- [高爷：Systrace Sleep 与 Uninterruptible Sleep 分析](https://www.androidperformance.com/2022/03/13/android-systrace-cpu-state-sleep/)
