---
title: Perfetto Profile 导入与 Flamegraph 分析
chapter: '14.8'
section: '14.8'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)（Simpleperf 导入）；Android 15 (API 35) - Android 17 (API 37)（Perfetto linux.perf 采集；user 构建需 profileable/debuggable，userdebug/eng 权限不同）
tags:
- perfetto
- simpleperf
- pprof
- flamegraph
- profiling
- trace
confidence: high
sources:
- type: reference
  path: intake/research-feeds/2026-04-14-07-perfetto-v54-data-explorer-jank-cuj-heap-graph-stats.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/pprof/pprof_trace_reader.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/simpleperf_proto/simpleperf_proto_parser.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/CHANGELOG
- type: aosp
  path: https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/cmd_report_sample.cpp
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/profiling/perf/event_config.cc
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/include/uapi/linux/perf_event.h
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/getting-started/cpu-profiling.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/traceconv/main.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/traceconv/trace_to_bundle.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/
- type: reference
  path: https://github.com/google/perfetto/releases/tag/v53.0
- type: reference
  path: https://github.com/google/perfetto/releases/tag/v54.0
- type: reference
  path: https://raw.githubusercontent.com/google/perfetto/v54.0/docs/getting-started/other-formats.md
- type: reference
  path: https://raw.githubusercontent.com/google/perfetto/v54.0/docs/getting-started/cpu-profiling.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/linux/perf/samples.sql
- type: aosp
  path: system/extras/simpleperf/scripts/app_profiler.py
- type: aosp
  path: https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/cmd_report_sample.proto
- type: aosp
  path: https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/cmd_record.cpp
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/config/profiling/perf_event_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/tables/profiler_tables.py
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/proto/profile_module.cc
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/frametimeline.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/atrace.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/Android.bp
last_verified: '2026-12-29'
last_verified_against: AOSP android-17.0.0_r1, android17-6.18-2026-06_r6; Perfetto v53/v54 CHANGELOG; UI v57.2/v58.2 source; Trace Processor v57.2/v58.2 synthetic imports and SQL (2026-10-25), partial stacks and FrameTimeline controls (2026-12-29)
last_idle_audit_at: '2026-12-29T18:42:44+08:00'
related_chapters:
- '14.1'
- '14.2'
- '14.7'
- '15.2'
- '15.11'
---

# Perfetto Profile 导入与 Flamegraph 分析

想找整段录制的 CPU 热点，可以从 pprof 或 Collapsed Stack 的火焰图看起。想知道某一帧里主线程在跑什么，我们就得有能和 system trace 对上时间的调用栈。Simpleperf protobuf 保留了样本时间；用 `linux.perf` 则可以把采样和系统事件录在一起，再用 SQL 核对那一帧里的样本。

主机能打开哪些文件，取决于 Perfetto 版本。v53 增加了 pprof 和 Simpleperf protobuf 导入，v54 增加了 Firefox Profiler 预处理 JSON 和 Collapsed Stack 导入。设备上能否用 `linux.perf` 录到调用栈，还得看 Android 版本、系统构建类型和应用的分析权限。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`。


## Profile 与 system trace 的数据边界

拿到一份 profile，我们先分清它和 system trace 记的东西差在哪里。系统跟踪记录带时间位置的事件：调度、线程状态、Binder（Android 进程间通信）、FrameTimeline（系统记录的帧期望与实际时间线）、GC（垃圾回收）和计数器都属于这一类。CPU 采样走的是另一条路：周期性采样中断到来时记下当时的调用栈，用来看一段 CPU 执行集中在哪些路径。两类数据可以联合录制，也可以各自独立成文件。

所以想要可关联的时间轴，最直接的做法是把 `linux.perf` 和其他数据源放进同一次录制，录完再确认时钟快照、进程身份和事件覆盖。两份分开录制、各自带时间戳的文件要谈时间点关联，就得先走完明确的时钟校准、身份核对和受支持的合并处理；把它们一起拖进 UI，时间轴还是各自独立的。


| 输入 | 数据形态与保留信息（按下文注明的版本） | 不能单独证明的内容 |
|---|---|---|
| 原生 Perfetto system trace | 按已启用的数据源生成 `slice`（时间轴区间事件）、`sched`、`thread_state`、FrameTimeline、计数器等<br>事件时间、持续时间、线程状态和跨进程关系 | 未启用调用栈采样时，无法给出完整函数热点 |
| pprof（基于 protobuf 的聚合 profile 格式） | `__intrinsic_aggregate_profile`、`__intrinsic_aggregate_sample`，UI 有专用页面<br>调用树、指标类型、单位和每条栈的聚合值 | 不生成逐次采样时间轴，不能定位某一帧 |
| Simpleperf protobuf | `cpu_profile_stack_sample`<br>样本时间、线程、调用栈、映射和已解析的符号 | 导入器忽略上下文切换记录，不会生成 `sched` 或 `thread_state` |
| Perfetto `linux.perf` | `perf_sample`，并可与 ftrace、FrameTimeline 联合录制<br>同一 trace 时钟下的样本、线程、CPU、调用栈和展开错误 | 采样命中数不能直接换算成单次函数耗时 |
| 带调用栈的 TrackEvent（Perfetto 原生结构化事件） | 事件自身及其调用栈<br>业务事件与栈的明确关联，区域选择可聚合火焰图 | 它记录事件附带的栈，不等同于周期性 CPU 采样 |
| Firefox Profiler 预处理 JSON | `cpu_profile_stack_sample`；v57.2 另有受支持的 marker Slice，固定 Android 17 导入器仅处理样本<br>采样调用栈，以及部分即时 / 区间 marker | 不重建 Android 调度或 FrameTimeline，部分 marker UI 元数据不导入 |
| Collapsed Stack | 聚合调用树，指标为 `samples/count`<br>根到叶的栈字符串和正整数计数 | 没有进程时间轴、线程状态和 Android 系统事件 |

pprof 和 Simpleperf 两条入口的文件都是 protobuf，也就是 Protocol Buffers 的二进制消息格式。几条入口进 Perfetto 之后各写各的表，写 SQL 时表名要按入口来选：pprof 导入器按文件里的指标类型和单位建立聚合表，Simpleperf（Android 的 CPU 分析工具）导入器把样本写入 `cpu_profile_stack_sample`，`linux.perf` 样本则进入 `perf_sample`。`__intrinsic_` 开头的是 Perfetto 内部表名，拿它核对当前实现正合适，跨版本复用前要再确认。[Android 17 pprof 导入器](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/pprof/pprof_trace_reader.cc)、[Android 17 Simpleperf protobuf 导入器](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/simpleperf_proto/simpleperf_proto_parser.cc)

<!-- gracker-diagram: ch14-08-03-import-table-routing -->
![按真实导入入口选择 SQL 表](../../assets/diagrams/ch14/ch14-08-03-import-table-routing.png)

图：pprof、Simpleperf 和 linux.perf 进入不同的数据表。 内部 __intrinsic 表用于核对当前实现，跨版本复用前要再确认。

Flamegraph 是一种调用栈聚合图：纵向表示调用深度，横向宽度表示当前所选指标的累计值。宽度讲的是聚合量；想知道一次调用持续了多久，要回到带时间的区间数据去看。英文名与 Perfetto UI 及多数分析工具一致，本文沿用。

<!-- gracker-diagram: ch14-08-04-flamegraph-width-depth -->
![火焰图宽度表达聚合量，纵向表达调用深度](../../assets/diagrams/ch14/ch14-08-04-flamegraph-width-depth.png)

图：合成示例中两条叶路径的计数为 37 与 63，上层累计为 100。 子块宽度按计数 37:63 绘制；横轴上没有时间信息，具体单位另行确认。

诊断交互卡顿时，我们先用 FrameTimeline、`slice` 和 `thread_state` 圈定异常区间，再看区间内的 `perf_sample`，判断这段时间的 CPU 消耗落在哪些调用路径上。追持续高 CPU 则是另一种手法：聚合 profile 能快速指出热点，但目标线程分到多少 CPU、有没有被别的线程抢占，还得靠调度数据确认。全局火焰图回答的是“哪里最热”；帧级的因果链，要走前一条路径去找。


本文的核对在主机 Trace Processor 57.2、58.2 上完成。我们用固定 Android 17 protobuf 描述生成最小 pprof 与 Simpleperf 文件，导入本文的 Collapsed Stack 示例，另用合成 PerfSample / TrackEvent / Firefox marker 验证表与选区语义；SQL 语法检查与模型表检验在下文分别注明。Android 设备采集、Simpleperf 录制、ART 构建和开销测量都在核对范围之外，UI 行为按对应版本的源码核对。

## pprof：只有聚合值，没有逐样本时间轴

手上的 profile 是 pprof 文件时，Perfetto v53 起可以直接导入，并有专用 UI 页面。解析代码同时支持原始 protobuf 和 gzip 压缩输入，并保留每种 `sample_type`（指标类型）的名称与单位。一个 pprof 文件里可能同时存在 CPU 时间、分配字节数和对象数，所以读火焰图前我们先确认当前选中的指标，宽度跟着指标走，CPU 时间只是其中一种。

pprof 里 `location_id` 的顺序以叶节点开头，导入器会把它翻转成 Perfetto 使用的根到叶调用树。文件里写了采集周期，也只是说明了采样节奏，聚合后的栈和具体某次 `Choreographer#doFrame` 对应不起来。要查某一帧里采到了哪些栈，我们通常把帧事件和带时间戳的 `perf_sample` 录在一起。

<!-- gracker-diagram: ch14-08-06-pprof-unit-and-order -->
![pprof 按指标建立聚合树](../../assets/diagrams/ch14/ch14-08-06-pprof-unit-and-order.png)

图：导入器把叶到根的 location_id 反转为根到叶，并按指标保留聚合值。 time_nanos、duration 或 period 元数据里没有逐样本的发生时刻。

导入之后，我们按这个顺序检查：


- 在 pprof 专用页面确认当前指标及单位，例如 `cpu/nanoseconds` 或 `alloc_space/bytes`。
- 对比 self 与 cumulative。self 是直接落在当前叶节点的聚合量，cumulative 是当前节点及其整个子树的聚合量。
- 检查映射名、函数名和源码位置。映射名指出代码来自哪个二进制文件或共享库；只看得到地址或宽泛库名时，符号信息还不算完整。
- 需要解释卡顿时，我们另行抓取包含 FrameTimeline 和调度数据的原生 trace。两次独立录制能对照场景；pprof 本身没有逐样本时间戳，逐时间点的对应要留给带时间戳的 `perf_sample`。

Perfetto v54 的 `traceconv profile` 增加了输出类型自动检测。它负责的是从 Perfetto trace 导出 profile，方向和打开 pprof 文件正好相反：后者是导入，直接导入即可，不用先跑这条命令。[Perfetto v53/v54 变更记录](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/CHANGELOG)

<!-- gracker-diagram: ch14-08-08-profile-import-export -->
![pprof 导入与 traceconv 导出方向不同](../../assets/diagrams/ch14/ch14-08-08-profile-import-export.png)

图：打开 pprof 是导入聚合 profile；traceconv profile 是从 trace 导出。 输出类型自动检测只决定导出格式，聚合文件里没有的逐样本时间戳，这一步也给不了。

## Simpleperf protobuf：保留样本时间，不导入调度记录

走 Simpleperf 这条路，我们先看设备侧条件。Android 10—17 上具备分析权限的应用都可以用；上量产设备前，核对应用的 profileable / debuggable 条件，系统应用或不可分析应用可能要额外权限或调试构建。下面的系统设置包只是示例目标，具体设备上能否直接录成，按这两个条件试过再定。数据流分两步：主机脚本先录制二进制采样文件 `perf.data`，再由 `report-sample` 输出 Perfetto 可识别的 protobuf，格式头为 `SIMPLEPERF`，版本号为 1。

这条命令用系统设置应用走一遍完整数据流。`100 Hz` 表示目标采样频率约为每秒 100 次，这是为控制分析开销做的录制选择，换一台设备可以另定。


```bash
python system/extras/simpleperf/scripts/app_profiler.py \
  --app com.android.settings \
  -r "-e task-clock:u -f 100 -g --duration 10" \
  -o perf.data

simpleperf report-sample \
  --protobuf \
  --show-callchain \
  --symdir "$ANDROID_PRODUCT_OUT/symbols" \
  -i perf.data \
  -o simpleperf.trace
```

`-g` 和 `--show-callchain` 要成对用：前者请求录制调用链，后者让 `report-sample` 把录到的调用链导出来。少了后一个，导出时地址数组会被裁成一个元素，单个地址上的符号或内联信息补不回祖先地址。两个开关都用了，展开仍可能中途失败；导出器遇到认不出的上层映射，还会把调用链截断。`--symdir` 会递归查找带符号文件；应用经过 R8 代码压缩与混淆后，我们还可向 `report-sample` 传入与该 APK 同构建的 `--proguard-mapping-file`。[Android 17 `report-sample` 参数与实现](https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/cmd_report_sample.cpp)

<!-- gracker-diagram: ed14-08-simpleperf-record-export-and-preservation -->
![Simpleperf 调用链要在录制和导出两处保留](../../assets/diagrams/ch14/ed14-08-simpleperf-record-export-and-preservation.png)

图：这条路径先用 app_profiler 录 perf.data，-g 获取调用链；report-sample --protobuf 须显式 --show-callchain，否则 IP 数组裁为 1，已有内联信息补不回祖先地址。--symdir 递归查找匹配符号，R8 映射须同 APK 构建；100 Hz 只是示例，合格线随场景定。导入 cpu_profile_stack_sample 保留时间和线程，采集时缺失或导入器丢弃的信息不会在这一步补回；保存 perf.data 及导出端展开 / 丢样报告。

Simpleperf protobuf 中的样本带时间戳和线程标识。导入器会把 Simpleperf 的叶到根调用链反转成 Perfetto 的根到叶顺序，再写入 `cpu_profile_stack_sample`。同一格式中的上下文切换记录，也就是 CPU 从一个线程切换到另一个线程的记录，当前会被忽略。所以打开 `simpleperf.trace`，我们看得到样本的时间位置；线程当时在 Running、Runnable 还是休眠，要回到带调度数据的 trace 里查。

这条查询枚举 Simpleperf 导入后的进程实例、线程和采样覆盖范围，先把 `upid` / `utid` 拿到手再选目标。这么写是因为固定导入器只由 Thread 记录建立进程归属，进程名不从 `MetaInfo.app_package_name` 生成，可能为 NULL；按包名过滤可能把样本全漏掉，所以我们直接按内部身份选。

<!-- gracker-diagram: ch14-08-11-simpleperf-identity-enumeration -->
![Simpleperf 进程名可为空，先枚举内部身份](../../assets/diagrams/ch14/ch14-08-11-simpleperf-identity-enumeration.png)

图：先列出 upid、utid、PID/TID 与样本范围，再核对原始采集目标。 MetaInfo 中的包名不会自动变成 process.name；按包名过滤可能漏掉全部样本。

```sql
SELECT
  thread.upid,
  process.pid,
  process.name AS process_name,
  thread.utid,
  thread.tid,
  thread.name AS thread_name,
  COUNT(*) AS sample_count,
  MIN(sample.ts) AS first_sample_ts,
  MAX(sample.ts) AS last_sample_ts
FROM cpu_profile_stack_sample AS sample
JOIN thread USING (utid)
LEFT JOIN process ON process.upid = thread.upid
GROUP BY thread.upid, process.pid, process.name,
         thread.utid, thread.tid, thread.name
ORDER BY thread.upid, sample_count DESC;
```

查询结果每个线程实例一行，我们用 PID / TID、线程名和首末样本时间核对采集目标，名称为空时回看原始采集记录。`sample_count` 是该线程导入的样本数，函数执行的毫秒数要另外去测。还有两种样本进不了这张表：调用链为空的，导入器不写入；找不到 `file_id` 对应的映射的，它会丢弃整条样本，并在 `stats` 中累加 `simpleperf_missing_file_mapping`。样本比预期少时，先看这个统计项。[Android 17 Simpleperf 解析器](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/simpleperf_proto/simpleperf_proto_parser.cc)

导入器还省掉了几类信息：`event_count`、`event_type_id` 和 `unwinding_result` 没有写进样本表，`LostSituation` 丢样记录也不处理，这些都要回导出端的报告去看。我们只录一种事件，免得不同事件混在同一棵调用树里。要查展开失败的原因，录制时可以在 `-r` 参数里加上 `--keep-failed-unwinding-result`；导出后用 `simpleperf report-sample --dump-protobuf-report simpleperf.trace` 查丢样统计和已保留的展开错误。录制时没保留的错误详情，事后重新导出也找不回来。[录制选项](https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/cmd_record.cpp)、[报告字段](https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/cmd_report_sample.proto)、[Android 17 Simpleperf tokenizer](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/simpleperf_proto/simpleperf_proto_tokenizer.cc)

<!-- gracker-diagram: ch14-08-12-simpleperf-information-loss -->
![Simpleperf protobuf 有些字段不会进入当前模型](../../assets/diagrams/ch14/ch14-08-12-simpleperf-information-loss.png)

图：固定导入器保留栈样本，却忽略上下文切换、事件权重类型与丢样详情。 调度表为空是导入器忽略记录的结果；线程是否运行、录制有没有丢样，分别回带调度数据的 trace 和导出端报告确认。

## `linux.perf`：把 CPU 样本录进同一条时间轴

走 `linux.perf` 这条路，我们先把设备侧条件问清楚。Perfetto 官方命令行采集文档把 Android 设备下限标为 Android 15：量产 `user` 构建要求目标应用在清单中声明 `profileable`（允许性能分析）或 `debuggable`，用于调试的 `userdebug`、`eng` 构建权限条件不同。这一段的版本约束都属于设备侧采集能力，和主机 Trace Processor 能导入哪些文件格式，是两条各自独立的版本线。

<!-- gracker-diagram: ch14-08-13-linux-perf-prerequisites -->
![linux.perf 设备权限独立于文件格式支持](../../assets/diagrams/ch14/ch14-08-13-linux-perf-prerequisites.png)

图：按设备版本、系统构建和应用分析权限决定能否采到调用栈。 官方此路径标明 Android 15+；userdebug/eng 条件不同，设备版本、构建类型和应用权限要一起看。

`linux.perf` 走 Linux 的 `perf_event_open` ABI（应用二进制接口，用户空间与内核约定的数据布局和调用规则）。Perfetto 采集端用 `PERF_SAMPLE_TID`、`PERF_SAMPLE_TIME` 和 `PERF_SAMPLE_READ` 分别请求线程 ID、时间和计数值。启用用户态展开后，再用 `PERF_SAMPLE_REGS_USER` 和 `PERF_SAMPLE_STACK_USER` 请求用户寄存器与栈内存，从机器状态还原调用栈。启用内核帧时，还会用 `PERF_SAMPLE_CALLCHAIN` 请求内核调用链。[Android 17 Perfetto perf 事件配置](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/profiling/perf/event_config.cc)、[android17-6.18-2026-06_r6 perf 事件 ABI](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/include/uapi/linux/perf_event.h)

<!-- gracker-diagram: ch14-08-14-perf-event-open-abi -->
![perf_event_open 分别请求样本状态](../../assets/diagrams/ch14/ch14-08-14-perf-event-open-abi.png)

图：采集端请求 TID、时间、计数，再按配置请求用户态展开材料与内核链。 采样状态是还原调用栈的输入，展开可能失败；它给的是调用栈，单次函数耗时要另找区间数据。

这段配置在每个 CPU 上以 `100 Hz` 采样，只对匹配系统设置进程的样本展开调用栈。我们同时录制调度、进程快照、FrameTimeline 和 `view` 类别的 ATrace 事件，后面按帧查询时要靠这些事件找到 UI 线程。Perfetto 文档建议非原生调用栈的采样频率低于每 CPU 200 Hz；具体用多少还要看设备核数、展开错误和被测负载。

`kernel_frames: true` 还有自己的前提：`traced_perf` 要以 root 身份运行，或者设备的 `kptr_restrict` 放开内核符号访问。所以应用可分析之后，内核帧还要单独确认；只查用户态时，这个开关可以省略。新配置把它写在 `callstack_sampling` 里，`perf_event_config` 顶层的同名字段已弃用。[Android 17 `PerfEventConfig`](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/config/profiling/perf_event_config.proto)

<!-- gracker-diagram: ch14-08-15-per-cpu-rate-and-scope -->
![100 Hz 是每 CPU 的采样时间基](../../assets/diagrams/ch14/ch14-08-15-per-cpu-rate-and-scope.png)

图：SW_CPU_CLOCK 按每 CPU 触发采样，scope 只对匹配进程展开调用栈。 非原生栈建议低于每 CPU 200 Hz；换到每个进程，每秒成功样本数未必到 100，要看它占了多少 CPU 时间。

```protobuf
duration_ms: 10000
buffers: {
  size_kb: 40960
  fill_policy: DISCARD
}

data_sources {
  config {
    name: "linux.perf"
    perf_event_config {
      timebase {
        counter: SW_CPU_CLOCK
        frequency: 100
        timestamp_clock: PERF_CLOCK_MONOTONIC
      }
      callstack_sampling {
        scope {
          target_cmdline: "com.android.settings"
        }
        kernel_frames: true
      }
    }
  }
}

data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      atrace_categories: "view"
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

data_sources {
  config {
    name: "android.surfaceflinger.frametimeline"
  }
}
```

这些数据源在同次录制成功产出、所需时钟信息可用且没有相关采集缺口时，导入后的 `perf_sample`、`sched`、进程信息和 FrameTimeline 就落在同一条 Trace 时间轴上。所以录完要先检查目标进程、帧表、`callsite_id` 和采集诊断。

只看见 FrameTimeline 轨道还不够，后面按帧查询时，我们要靠 UI 线程和 RenderThread 上的帧切片把同一帧配出来。[Choreographer](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/view/Choreographer.java) 在 UI 线程上记录 `Choreographer#doFrame`，[HWUI](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp) 在 RenderThread 上记录 `DrawFrames`，名称后面都带着帧 ID。前者用 `TRACE_TAG_VIEW`，[后者编译时指定了 `ATRACE_TAG_VIEW`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/hwui/Android.bp)，所以这里在 `linux.ftrace` 中启用 [`view` 类别](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/atrace.md)，让这两个切片进 trace。

这个例子分析的是普通 HWUI 帧。按 [FrameTimeline 文档](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/frametimeline.md)，FrameTimeline 从 Android 12 起可用，文档列出的限制包括不支持 `SurfaceView`。


复现时要把录制开销的上下文一起带上：高频采样、多核设备、Java / JIT（Just-In-Time，运行时即时编译）代码展开和内核帧都会增加采集端工作量，所以采样频率、构建类型、设备型号和是否启用内核帧都要记录。[Android 17 CPU profiling 文档](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/getting-started/cpu-profiling.md)


下面两条查询，一条枚举每个进程实例及线程的覆盖范围，一条看 perf 导入诊断。我们从结果里选定实际的 `upid` / `utid`，后续都按这个内部身份走；进程同名、PID / TID 可复用，光凭这些去合并，容易把不同实例混在一起。`stats` 是 Trace Processor 汇总采集与解析自诊断项的表。

```sql
SELECT
  thread.upid,
  process.pid,
  process.name AS process_name,
  thread.utid,
  thread.tid,
  thread.name AS thread_name,
  COUNT(*) AS sample_record_count,
  COUNT(sample.callsite_id) AS callstack_sample_count,
  SUM(sample.callsite_id IS NULL) AS samples_without_callstack,
  MIN(sample.ts) AS first_sample_ts,
  MAX(sample.ts) AS last_sample_ts,
  SUM(sample.unwind_error IS NOT NULL) AS unwind_error_count,
  SUM(sample.callsite_id IS NOT NULL AND sample.unwind_error IS NOT NULL)
    AS stacks_with_unwind_error
FROM perf_sample AS sample
JOIN thread USING (utid)
LEFT JOIN process ON process.upid = thread.upid
GROUP BY thread.upid, process.pid, process.name,
         thread.utid, thread.tid, thread.name
ORDER BY thread.upid, sample_record_count DESC;

SELECT
  name,
  idx,
  value,
  severity,
  source
FROM stats
WHERE name GLOB 'perf_*'
  AND value != 0
ORDER BY name, idx;
```

第一条查询把样本记录按 `callsite_id` 分成有栈和无栈两组。有栈也可能只展开了一部分：展开中途出错时，`perf_sample` 可以同时保留栈引用和 `unwind_error`，栈里还会用合成的错误帧标出中断位置。`stacks_with_unwind_error` 统计的就是有栈样本中带展开错误的那部分。所以读火焰图时，我们把错误帧当作展开中断的标记，不当成调用者；`callstack_sample_count` 里若含着这种只展开了一部分的栈，完整展开的次数就比它少。[Android 17 `perf_sample` 字段说明](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/tables/profiler_tables.py)

第二条查询列出 perf 数据源或导入阶段的非零统计项，先看 `severity` 是 `info`、`error` 还是 `data_loss`，再定性。这条查询结果为空时，展开是否成功仍要看第一条查询里的 `unwind_error_count`。样本少时，分别检查线程运行时间、过滤条件、丢样和展开错误。

<!-- gracker-diagram: ch14-08-18-record-count-versus-stack-count -->
![perf 样本记录数与有栈样本数分开统计](../../assets/diagrams/ch14/ch14-08-18-record-count-versus-stack-count.png)

图：合成示例的 4 条记录中，3 条有栈，1 条无栈。再查这 3 条有栈记录，其中 1 条还带有展开错误。

## 选区 Flamegraph 与 TrackEvent 调用栈

读火焰图之前，先把宽度讲的是什么弄清楚。CPU 火焰图的横向宽度表示当前指标的聚合值：对周期性 `linux.perf` 样本，常见指标是样本数。对 pprof，可能是 CPU 纳秒、分配字节或对象数。对 Collapsed Stack，是行尾给出的计数。宽度讲的是聚合量，某次调用从开始到结束的墙上时间，要靠 `slice.dur`、方法跟踪或其他区间数据。

火焰图上有两个值要分开看：

- **self**：该函数位于采样调用栈叶节点的数量或指标值。
- **cumulative**：该函数出现在调用路径任意层级时累计的数量或指标值。

按周期性 CPU 采样次数看，一个调度函数可能 cumulative 很宽而 self 很窄：样本多落在它调用的子路径上。某个函数的 self 很宽，表示它经常出现在样本的叶节点。切换到分配字节数时，self 宽只能说归到这个节点的分配量大。采样频率、采样时刻是否偶然与周期性工作对齐、线程运行份额和展开质量都会影响 CPU 样本排名，精确计时得另找来源。


Perfetto v53 还支持把调用栈附到 TrackEvent 的 Slice 或 instant event（瞬时事件）上，点选单个事件就能看到它附带的栈。选区火焰图按所选轨道与记录点筛选：Slice 的开始栈和结束栈分别判断，看对应端点有没有落进选区；instant 只看自身记录点。所以一个开始、结束栈都入选的 Slice 可贡献两次，而区间与选区相交、两个记录点都落在选区外的 Slice，一次也不贡献。

这个视图的度量随 UI 版本变化：固定 Android 17 与 UI v57.2 仅提供 Samples 计数；UI v58.2 另提供 `callstack_weight` 的 Weight 度量和可添加的数值参数度量。Weight 只统计非 NULL 权重，数值参数度量只统计带该数值键的记录点，缺值的记录点留在统计之外。我们按所用 UI 版本和实际选中的 measure（度量项）写结论。[UI v57.2 实现](https://raw.githubusercontent.com/google/perfetto/v57.2/ui/src/plugins/dev.perfetto.TrackEvent/index.ts)、[UI v58.2 实现](https://raw.githubusercontent.com/google/perfetto/v58.2/ui/src/plugins/dev.perfetto.TrackEvent/track_event_callstack_flamegraph.ts)


这里要和 CPU 采样区分开：TrackEvent 调用栈表达的是“事件记录时附带的调用关系”，`perf_sample` 表达的是“采样中断时 CPU 上的调用关系”。两者可以互相印证，只是采样来源不同。

<!-- gracker-diagram: ed14-08-trackevent-endpoints-and-versioned-measures -->
![TrackEvent 先选栈记录点，再按 UI 版本解释度量](../../assets/diagrams/ch14/ed14-08-trackevent-endpoints-and-versioned-measures.png)

图：只对所选轨道和时间选区内真实带栈的记录点统计。Slice 开始、结束独立判断，结束栈要求 dur>0 及对应引用；两端都入选可贡献两次，两端均在外时，即使区间覆盖选区也不贡献，instant 只看自身记录点。固定 Android 17 / UI 57.2 仅 Samples；UI 58.2 另有 callstack_weight 的 Weight 与选定数值参数度量，缺权重或缺键的点不入对应度量，也不以 1 补齐。属于事件附带栈，和周期 CPU 采样是两种来源。

做选区分析时，我们把四个维度同时限定住：


- 时间：异常帧、启动阶段、Binder 往返或明确的用户操作标记。
- 线程：主线程、RenderThread、Binder 工作线程或已确认的后台工作线程。
- 场景：冷启动与热启动、首帧与滚动、缓存命中与未命中，分别单独聚合，混在一起会失去问题指向。
- 指标：样本数、CPU 时间、分配字节等指标需要在结论里写明。

## 符号、内联函数与 R8 还原

函数名读不读得出来，取决于采集产物与构建产物是否对得上。Native 栈需要正确的 ELF（二进制文件格式）、Build ID（标识具体二进制构建的标识值，生成方式取决于工具链）和展开信息；Java / Kotlin 的混淆栈需要同一 APK 构建生成的 `mapping.txt`。路径里能找到同名 `.so` 只是第一步，Build ID 对得上，这份符号才能用来证明线上地址对应某个函数。

<!-- gracker-diagram: ch14-08-23-symbols-build-identity -->
![符号必须对应实际构建](../../assets/diagrams/ch14/ch14-08-23-symbols-build-identity.png)

图：Native 栈核对 ELF 与 Build ID，混淆栈核对同 APK 的映射文件。 文件同名只说明名字一样，构建是否相同看 Build ID；Build ID 的生成方式取决于工具链。

编译器内联会把函数体展开到调用点，让一个机器码地址对应多层源码调用关系。Perfetto v53 的 UI 能标出 inline frame（内联调用帧），分析时我们保留这些层级：外层调用者解释业务入口，内联函数解释执行的源码位置。缺少 DWARF 调试信息中的内联记录时，火焰图上没有某个函数名只能说明符号信息不全；该函数有没有执行，要另找依据。

<!-- gracker-diagram: ch14-08-24-inline-source-layers -->
![一个机器地址可以展开多层源码关系](../../assets/diagrams/ch14/ch14-08-24-inline-source-layers.png)

图：内联记录把一个机器位置映射到内层函数与外层调用者。 缺少内联调试信息时，图中没有某个函数名只说明符号信息不全，该函数是否执行要另找依据。

trace 里带着可富化的原生调用栈时，交付可以用 `traceconv bundle`：它把 trace、符号和去混淆信息打包成 TAR 归档，Perfetto UI 与 `trace_processor_shell` 都能直接打开，省掉手工解包和拼接。固定 Android 17 源码里的 bundle 命令只有 `--symbol-paths`、`--no-auto-symbol-paths` 和 `--verbose` 等选项，还没有 `--proguard-map`，Java / Kotlin 映射通过 `PERFETTO_PROGUARD_MAP` 环境变量传入。构建流水线要保证 `R8_MAPPING_FILE` 指向被测 APK 的同一次构建，变量格式固定为 `包名=映射文件`，多个包用冒号分隔。下面的命令我们沿用 Android 构建输出目录，把系统设置包与它的 R8 映射绑定后打包。


```bash
PERFETTO_PROGUARD_MAP="com.android.settings=$R8_MAPPING_FILE" \
traceconv bundle \
  --symbol-paths "$ANDROID_PRODUCT_OUT/symbols" \
  raw-trace.perfetto-trace \
  settings-profile.tar
```

输出是 TAR，其中包含 `trace.perfetto`，收集成功时还会带上 `symbols.pb`、`deobfuscation.pb`；这种 Trace archive（追踪归档）无需手工解包。主机 v57.2 的 `traceconv bundle` 已支持可重复传入的 `--proguard-map [pkg=]PATH`，用之前先核对手上的二进制版本，主机选项和固定 Android 17 设备命令要分开记。[v57.2 CLI 源码](https://raw.githubusercontent.com/google/perfetto/v57.2/src/traceconv/traceconv.cc)、[Android 17 `traceconv bundle` CLI](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/traceconv/main.cc)、[Android 17 bundle 内容生成](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/traceconv/trace_to_bundle.cc)

<!-- gracker-diagram: ed14-08-bundle-input-build-and-cli-branches -->
![按实际 CLI 配置映射，再交付 trace archive](../../assets/diagrams/ch14/ed14-08-bundle-input-build-and-cli-branches.png)

图：针对可富化原生调用栈的 Perfetto trace，符号与映射需对应实际被测构建。固定 Android 17 CLI 没有 --proguard-map，通过 PERFETTO_PROGUARD_MAP 提供包名=映射文件，多包冒号分隔；主机 v57.2 另支持可重复 --proguard-map [pkg=]PATH，按实际二进制选配置方式。traceconv bundle 输出 TAR 含 trace.perfetto，symbols.pb/deobfuscation.pb 取决于收集结果；UI 与 TP 可直接打开，不必手工解包。打包成功只说明归档生成了，符号是否全部还原要另外核对。

另一条路径是手工生成符号包和 R8 去混淆包，再利用 protobuf trace 可拼接的特性拼出 UI 可直接打开的文件。它主要用于兼容旧脚本，或必须输出原生 protobuf trace 的流水线：

```bash
PERFETTO_BINARY_PATH="$ANDROID_PRODUCT_OUT/symbols" \
traceconv symbolize raw-trace.perfetto-trace > symbols.pb

PERFETTO_PROGUARD_MAP="com.android.settings=$R8_MAPPING_FILE" \
traceconv deobfuscate raw-trace.perfetto-trace > deobfuscation.pb

cat raw-trace.perfetto-trace symbols.pb deobfuscation.pb \
  > enriched-trace.perfetto-trace
```

拼出来的文件里，`symbols.pb` 和 `deobfuscation.pb` 是额外的 TracePacket（Perfetto Trace 的数据包）流，要和原始 trace 拼在一起才是可直接打开的 enriched trace。[Android 17 符号化与去混淆文档](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md)

<!-- gracker-diagram: ch14-08-27-protobuf-concatenation -->
![手工富化是拼接 TracePacket 流](../../assets/diagrams/ch14/ch14-08-27-protobuf-concatenation.png)

图：原始 protobuf trace 后附符号与去混淆 TracePacket 流，得到富化文件。 这里只适用于相容的原生 protobuf 流；pprof、TAR 或 JSON 是另外的字节流格式，不走这条拼接路径。

## SQL 与 DataGrid：从探索走向可复现查询

写 SQL 之前，我们先在 DataGrid 里把数据摸个大概：Perfetto v54 的 DataGrid 增加了 pivot（按维度分组汇总）、glob（通配匹配）、contains（包含）、not-contains（不包含）等筛选方式和 distinct value picker（去重值选择器），适合快速发现线程、映射或函数分布。探索出的结论要给别人复查、要批量重跑、要进代码评审时，就固化成 SQL，并记录 Trace Processor 版本。


写 SQL 的常用起点是 `linux.perf.samples` 标准库，它把 `perf_sample` 的调用栈整理成树；下面这条查询按累计样本数查看整份 Trace 的热点。v57.2 另有 `stacks.cpu_profiling` 模块，能统一查询 Linux perf、Simpleperf、Firefox / Gecko 等带时间戳的 CPU profile；pprof 没有逐样本时间维度，仍走独立的聚合表与页面。

```sql
INCLUDE PERFETTO MODULE linux.perf.samples;

SELECT
  id,
  parent_id,
  name,
  mapping_name,
  source_file,
  line_number,
  self_count,
  cumulative_count
FROM linux_perf_samples_summary_tree
ORDER BY cumulative_count DESC
LIMIT 50;
```

`self_count` 是以该调用帧为叶节点的样本数，`cumulative_count` 是该帧出现在调用树任意层级的样本数。这里的调用帧指调用栈中的一层函数记录，跟 UI 渲染帧是两个概念。该表汇总全部有可用调用栈的 `perf_sample`，同名函数可能挂在不同的调用路径或映射下，所以认节点要看 `id` / `parent_id` 保留的树结构，光看 `name` 会把不同节点混成一个。无 `callsite_id` 的样本不会进入树中已解析的调用路径；要做进程或时间过滤，我们先筛选原始样本、用 UI 选区圈定窗口，再读排名。整份 Trace 的排名要归因到某个短暂渲染帧，这一步是前提。

<!-- gracker-diagram: ch14-08-29-summary-tree-path-identity -->
![同名函数可位于不同调用树节点](../../assets/diagrams/ch14/ch14-08-29-summary-tree-path-identity.png)

图：调用树使用 id/parent_id 保留路径，整份 trace 汇总只计有可用栈的样本。 全局排名要归因到短暂帧，先按进程和时间筛选；不同路径、映射或实例下的同名节点，要按树结构区分。

逐帧统计前，我们先用覆盖查询选定进程实例，把下例的 `123` 换成实际的 `upid`；如果目标进程一条 `perf_sample` 都没有，就去 `process` 表核对它的 `upid`。模型这边，当 `actual_frame_timeline_slice` 非空时，[`android.frames.timeline`](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/frames/timeline.sql) 从线程切片名解析帧 ID，按 `(upid, frame_id)` 内连接 `Choreographer#doFrame*` 和 `DrawFrame*`，再左连接实际帧与预期帧。`DrawFrame*` 能匹配前面提到的 `DrawFrames`。

查询一行都没返回时，我们先查 `android_frames_choreographer_do_frame` 和 `android_frames_draw_frame`，看目标进程里能否配出同一帧；两边都在，再查 `expected_frame_timeline_slice`。在这里核对的版本中，模型取预期帧的 `upid`，没匹配到预期帧时它会是 NULL，过不了 `WHERE upid = 123`。这和查到一帧、但该帧的样本数为零是两种情况。

`android_frames` 按 `(upid, frame_id)` 汇总多层和多个 DrawFrame，保留代表性 ID 和计数。`expected_frame_timeline_count` 固定为 1，只是模型常量；预期帧是否齐全、是否唯一，逐层排查时我们回到原始 FrameTimeline 记录核对。

<!-- gracker-diagram: ch14-08-30-frame-model-identity -->
![android_frames 是兼容聚合模型](../../assets/diagrams/ch14/ch14-08-30-frame-model-identity.png)

图：按实际 upid 固定进程，保留代表性事件 ID、多层和 DrawFrame 计数。 INNER JOIN 可排除缺失记录；expected_count=1 是常量，数据是否完整要另找依据。

```sql
INCLUDE PERFETTO MODULE android.frames.timeline;

WITH target_frames AS (
  SELECT
    upid, frame_id, ts, dur, ui_thread_utid,
    do_frame_id, actual_frame_timeline_id,
    expected_frame_timeline_id, actual_frame_timeline_count,
    draw_frame_count
  FROM android_frames
  WHERE upid = 123
    AND dur > 0
)
SELECT
  frame.upid, frame.frame_id, frame.ui_thread_utid,
  frame.do_frame_id, frame.actual_frame_timeline_id,
  frame.expected_frame_timeline_id,
  frame.actual_frame_timeline_count, frame.draw_frame_count,
  frame.ts, frame.dur,
  COUNT(sample.id) AS ui_thread_sample_record_count,
  COUNT(sample.callsite_id) AS ui_thread_callstack_sample_count
FROM target_frames AS frame
LEFT JOIN perf_sample AS sample
  ON sample.utid = frame.ui_thread_utid
 AND sample.ts >= frame.ts
 AND sample.ts < frame.ts + frame.dur
GROUP BY frame.upid, frame.frame_id, frame.ui_thread_utid,
         frame.do_frame_id, frame.actual_frame_timeline_id,
         frame.expected_frame_timeline_id,
         frame.actual_frame_timeline_count, frame.draw_frame_count,
         frame.ts, frame.dur
ORDER BY frame.ts;
```

这里分别统计模型窗口内 UI 线程的 perf 记录数和其中有栈的样本数，时间采用半开区间 `[ts, ts + dur)`。重叠的模型窗口可能重复命中同一个样本，逐帧计数直接相加就可能重复计数，全 Trace 总数要单独算。

本文 `SW_CPU_CLOCK` 周期采样只会在该线程运行时命中；换成 tracepoint 等其他 timebase 后，采样语义要重新解释。所以零样本有两种读法：线程在这个窗口里没运行，或者线程在运行，但受采样频率、区间过短、过滤或丢样本影响。判断时我们结合 `thread_state`、FrameTimeline 的 jank（帧未按期呈现）标记和展开统计。

<!-- gracker-diagram: ch14-08-31-frame-sample-halfopen -->
![帧模型窗口按同线程与半开时间匹配样本](../../assets/diagrams/ch14/ch14-08-31-frame-sample-halfopen.png)

图：只把同 UI utid 且位于 [ts,ts+dur) 的样本计入该模型窗口。 分别统计记录与有栈样本；重叠模型窗口会重复命中同一个样本，全 Trace 总数要单独算。


## FrameTimeline、Binder 与 GC 的证据拼接


Profile 与系统跟踪联合分析时，每类数据各管一段证明责任：

<!-- gracker-diagram: ch14-08-33-causal-evidence-responsibilities -->
![帧、Binder、GC 与采样各管一段](../../assets/diagrams/ch14/ch14-08-33-causal-evidence-responsibilities.png)

图：FrameTimeline 给出帧分类与窗口，Binder 连接两端，GC 还要另找暂停的记录。 等待中的客户端线程没有活跃的用户态 CPU 样本；服务端热点要到服务端 utid 上找。

- **FrameTimeline** 给出帧的实际区间、预期区间和 jank 分类。`perf_sample` 只能说明该区间内某线程被采中时的调用路径。
- **Binder** 的 Slice 与 flow（连接相关 Slice 的事件关系）用于连接客户端等待和服务端执行。客户端线程 blocked（阻塞等待）时不产生用户态 CPU 样本；服务端线程的热点，要到服务端 `utid` 上找。
- **GC** Slice 说明一次回收活动的范围；应用线程是否全程 Stop-The-World（暂停受管线程执行），要结合具体 GC pause Slice、线程状态和帧重叠关系判断。CPU 样本命中分配路径，只能说明采样时线程在执行这段代码。要看分配量，还得查分配字节数或对象数。

一个经得起复查的卡顿结论可以写成：某个 FrameTimeline 异常帧与主线程 Running 区间重叠，区间内主线程样本集中在某条已完成符号化的调用路径，复现实验中该分布稳定出现。若主线程大部分时间 blocked，我们就顺着 Binder、锁或 I/O 这些等待链往下查；全局火焰图里某函数排名靠前，单靠它定不了该帧的根因。


## Firefox Profiler 与 Collapsed Stack 迁移

手头已有的 profile 文件要搬进 Perfetto，这一节我们看两个入口。Perfetto v54 支持 Firefox Profiler 预处理 JSON 和 Collapsed Stack，主要是为接入已有的 profile 文件和工具链。

Collapsed Stack 是一种已经按调用路径聚合的纯文本格式：每行是根到叶的分号分隔栈，末尾是正整数计数。下面这份最小示例用来说明解析方向和计数含义。

```text
main;render;layout 37
main;render;draw 63
```

导入后 `render` 的 cumulative count 为两行计数之和，`layout` 与 `draw` 的 self count 分别来自各自行尾。该格式只有调用路径和计数，线程身份、样本时间、Binder、FrameTimeline 和 CPU 频率都不在其中，所以它适合比较聚合热点，帧级诊断要换带时间轴的输入。


Firefox Profiler 预处理 JSON 可保留 CPU 样本、线程和进程信息。Android 17 的 parser 只有样本与线程元数据分支；主机 v57.2 的已核对实现能把受支持的 instant、完整 interval 以及同轨道按 LIFO 匹配的 start/end marker 导入为 Slice，并把 marker 的 `data` 展开成参数。同名同类别的 marker 如果出现非嵌套重叠，可能被丢弃，导入后我们用 `slice_drop_overlapping_complete_event` 等诊断项核对。自定义颜色、tooltip（悬浮信息）模板、profile counters（计数器）和 profiler overhead（分析器自身开销）等 UI 或 profile 级元数据仍不导入。


原始资料已有 Simpleperf protobuf 时，我们可以直接导入并保留样本和线程归属；同时保存导出端原始文件与丢样、展开报告，导入器省略的事件类型或权重，在 Perfetto 里就视为没有。Firefox marker、Android FrameTimeline 和调度事件各自来源不同，解释时要分开看。[v57.2 Firefox 格式与限制](https://raw.githubusercontent.com/google/perfetto/v57.2/docs/getting-started/other-formats.md)

<!-- gracker-diagram: ed14-08-firefox-samples-markers-and-exclusions -->
![Firefox 样本与 marker 分路导入，版本和遗漏单列](../../assets/diagrams/ch14/ed14-08-firefox-samples-markers-and-exclusions.png)

图：固定 Android 17 parser 仅样本与线程元数据；已核对主机 v57.2 另支持 instant、完整 interval 和同轨道 LIFO 的 start/end marker。CPU 样本进入 cpu_profile_stack_sample，受支持 marker 变 Slice，data 展开 args。非嵌套同名同类别重叠可能被丢，检查 slice_drop_overlapping_complete_event 等；颜色/tooltip 模板、counters/profilerOverhead 等未导入，Android sched/FrameTimeline/Binder 要从原生 trace 里拿。

## 大 trace 的分析顺序

拿到一份大 trace，我们按各步之间的依赖关系推进：


1. 确认输入类型、设备版本、Perfetto/Trace Processor 版本和采集方式。
2. 检查目标进程、线程、时间覆盖、非零 `stats` 和调用栈展开错误。
3. 从 FrameTimeline、启动阶段、Binder flow、ANR（Application Not Responding，应用无响应）前窗口或用户标记选定异常区间。
4. 在区间内限定线程，阅读 self 与 cumulative 分布，并确认指标单位。
5. 用 `thread_state`、`sched`、slice 和 flow 解释 CPU 执行、等待与跨进程关系。
6. 把稳定查询保存为 SQL，记录采样频率、构建类型、符号目录、Build ID 和 R8 映射版本。

收尾时我们用这份清单复查结论：


- 当前文件是聚合 profile，还是包含统一时间轴的原生 trace？
- SQL 使用的是 `cpu_profile_stack_sample` 还是 `perf_sample`？
- 火焰图宽度对应样本数、CPU 时间、分配字节，还是其他指标？
- Native Build ID、展开信息和 R8 `mapping.txt` 是否与被测构建一致？
- 展开错误、丢样本或目标过滤是否影响调用树？
- 帧、Binder、GC 与采样结论是否来自同一次录制？
- 结论是否区分 CPU 热点、墙钟耗时、等待时间和系统调度？

## 参考资料

- [Android 17 / API 37 Perfetto 源码锚点](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/)
- [android17-6.18-2026-06_r6 内核源码锚点](https://android.googlesource.com/kernel/common/+/android17-6.18-2026-06_r6/)
- [Perfetto v53.0 Release Notes](https://github.com/google/perfetto/releases/tag/v53.0)
- [Perfetto v54.0 Release Notes](https://github.com/google/perfetto/releases/tag/v54.0)
- [Perfetto v54 external trace formats](https://raw.githubusercontent.com/google/perfetto/v54.0/docs/getting-started/other-formats.md)
- [Perfetto v54 CPU profiling](https://raw.githubusercontent.com/google/perfetto/v54.0/docs/getting-started/cpu-profiling.md)
- [Android 17 pprof 导入源码](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/pprof/pprof_trace_reader.cc)
- [Android 17 Simpleperf protobuf 导入源码](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/simpleperf_proto/simpleperf_proto_parser.cc)
- [Android 17 `linux.perf.samples` 标准库](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/linux/perf/samples.sql)
- [Android 17 Simpleperf `report-sample` 源码](https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/cmd_report_sample.cpp)
