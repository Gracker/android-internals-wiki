---
title: Perfetto 指标自动化与分析平台
chapter: '14.4'
section: '14.4'
applicable_versions: Android 8.0 (API 26) - Android 17 (API 37)
last_verified: '2026-12-18'
last_verified_against: Android 17 / API 37 / android-17.0.0_r1 (Perfetto ece66975738007dd0978b911d8a2077e49b8f31e); Perfetto Trace Processor v57.2-da1d152cf; android17-6.18-2026-06_r6; perfetto==0.57.2; SmartPerfetto v1.3.0 (24eba544cebf231524294aa50def33ee0e267c9e); perfetto.dev / developer.android.com (2026-12-18)
last_source_verified_at: '2026-12-18'
last_idle_audit_at: '2026-10-22'
confidence: medium
sources:
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/
- type: official
  path: https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/libcutils/include/cutils/trace.h
- type: official
  path: https://perfetto.dev/docs/analysis/trace-summary
- type: official
  path: https://perfetto.dev/docs/analysis/metrics
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/trace_summary/file.proto
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/src/trace_processor/tables/metadata_tables.py
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Trace.java
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/generator/structured_query_generator.cc
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/perfetto_sql/structured_query.proto
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/metrics/metrics.proto
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/protos/perfetto/metrics/metrics.proto
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/python/perfetto/trace_uri_resolver/path.py
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/python/perfetto/trace_processor/http.py
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/src/trace_processor/rpc/httpd.cc
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/ui/src/trace_processor/http_rpc_engine.ts
- type: official
  path: https://android.googlesource.com/platform/prebuilts/sdk/+/android-17.0.0_r1/28/public/api/android.txt
- type: official
  path: https://android.googlesource.com/platform/prebuilts/sdk/+/android-17.0.0_r1/29/public/api/android.txt
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/learning-more/android.md
- type: official
  path: https://perfetto.dev/docs/analysis/trace-processor-python
- type: official
  path: https://perfetto.dev/docs/analysis/batch-trace-processor
- type: official
  path: https://perfetto.dev/docs/visualization/ui-automation
- type: official
  path: https://perfetto.dev/docs/visualization/commands-automation-reference
- type: official
  path: https://perfetto.dev/docs/visualization/extension-servers
- type: official
  path: https://perfetto.dev/docs/instrumentation/tracing-sdk
- type: official
  path: https://perfetto.dev/docs/getting-started/atrace
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/benchmarking-in-ci
- type: official
  path: https://developer.android.com/topic/performance/measuring-performance
- type: blog
  path: rss-tech/2026-05-18_RSS_886623bf54.md
- type: github
  path: https://github.com/Gracker/SmartPerfetto/tree/24eba544cebf231524294aa50def33ee0e267c9e
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_os_Trace.cpp
- type: official
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/include/android/trace.h
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/proto/proto_trace_reader.cc
- type: official
  path: https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/design-docs/extensions.md
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/docs/instrumentation/extensions.md
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/docs/visualization/ui-automation.md
- type: official
  path: https://github.com/google/perfetto/blob/v57.2/ui/src/core/command_manager.ts
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: official
  path: https://android.googlesource.com/platform/frameworks/support/+/186a547242af3a9298ad5af40f988293edf2d8ce/benchmark/benchmark-common/src/main/java/androidx/benchmark/json/BenchmarkData.kt
- type: official
  path: https://developer.android.com/topic/performance/app-optimization/additional-rule-types
- type: official
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: github
  path: https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/routes/comparisonRoutes.ts
- type: github
  path: https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/analysisResultSnapshotStore.ts
- type: github
  path: https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/queryReview/sqlReviewIntrospector.ts
- type: github
  path: https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/agentRuntime/runtimeHealth.ts
- type: github
  path: https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/index.ts
- type: github
  path: https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/enterpriseRepository.ts
- type: github
  path: https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/rbac.ts
- type: github
  path: https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/routes/simpleTraceRoutes.ts
- type: internal
  path: src/part3-tools/ch14-perfetto/07-perfetto-sql-span-join-jank-cuj.md
- type: internal
  path: src/part3-tools/ch14-perfetto/11-agent-perfetto-analysis-protocol.md
- type: internal
  path: src/part3-tools/ch14-perfetto/12-perfetto-sdk-in-app-tracing.md
- type: internal
  path: src/part5-app/ch26-observability/01-app-observability-performance-collection.md
- type: internal
  path: src/part5-app/ch26-observability/04-ab-testing-regression.md
tags:
  - perfetto
  - smartperfetto
  - trace-analysis
  - ai-assistant
  - sql-guardrail
  - observability
status: finalized
last_rework_at: '2026-12-17T17:41:26+08:00'
last_deep_review_at: '2026-12-17T20:47:27+08:00'
related_chapters:
- '14.2'
- '14.7'
- '14.11'
- '14.12'
- '26.1'
- '26.4'
- '26.6'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch14-perfetto/06-advanced-usage.md
- src/part3-tools/ch14-perfetto/17-smartperfetto-trace-analysis-platform.md
---

# Perfetto 指标自动化与分析平台

一份 Trace 能支撑一次诊断。要把分析扩展成可复用查询、结构化指标、批量分析和持续集成，我们先要解决跨人员、跨构建、跨日期的一致性：同一条分析规则应始终产出语义一致的结果，异常发生时还留得下足够的原始依据。

> 源码基线：Android 17 / API 37 / `android-17.0.0_r1`；`external/perfetto` 指向提交 `ece66975738007dd0978b911d8a2077e49b8f31e`。核对 ftrace（Linux 内核跟踪机制）时，以 `android17-6.18-2026-06_r6` 为准。设备可能使用其他内核分支。

主机侧的 Perfetto UI、Python 包和 Trace Processor 可以独立于设备系统升级。做回归比较时，我们要同时固定主机工具和查询版本，检查输入质量，保留基线和原始 Trace。否则分数变了，很难分清变的是应用性能、采集条件还是计算方法。

## SQL Metric、批处理与回归比较

### 四种可复用能力

同一段 SQL 可以用来生成指标，也可以只给 Perfetto UI 增加一条调试轨道。选哪种机制，我们先看结果要交给谁。

| 机制 | 输入 | 输出 | 适用位置 |
|---|---|---|---|
| PerfettoSQL 标准库 | `INCLUDE PERFETTO MODULE` | 模块提供的表、视图和函数 | 单份 Trace 查询的公共语义层 |
| Trace Summarization | 指标规格 + 标准库或 SQL | 统一的 `TraceSummary` protobuf | 新建自动化指标和跨 Trace 分析 |
| 旧版 v1 指标 | SQL + 自定义 protobuf | `TraceMetrics` protobuf | 维护已有指标，或兼容现有读取服务 |
| UI 命令宏 | JSON 命令序列 | 工作区、查询页、调试轨道等界面状态 | 重复执行人工诊断步骤 |

表格里的 protobuf（Protocol Buffers）是一种带字段类型的结构化消息格式。说一份输出有契约，指的是字段名、类型、单位和含义都能被读取端稳定依赖；文件本身是否二进制编码，倒在其次。

PerfettoSQL 还定义了 `CREATE PERFETTO MACRO`，在查询执行前展开表达式或子查询。它和 UI 设置里的命令宏是两套东西，配置不共享，执行方式也不同。

### 自定义指标：新项目从 Trace Summarization 开始

#### v1 指标的现状与选择顺序

本文源码基线和 v57.2 的命令帮助都把 v1 指标标为 soft deprecated：已有指标与命令行兼容接口继续工作，官方不再为这套体系增加新功能或新指标，新项目应使用 Trace Summarization。两者的 SQL 能力接近，输出契约差异很大，我们选型时主要看这一部分。

自定义 v1 指标时，团队要在 `.proto` 文件里定义并维护输出所用的 protobuf 消息类型。比如，进程名字段叫什么、用什么类型，由这个文件规定。textproto 则用文本表示一条具体的消息，写出字段名和对应的值。

Trace Summarization 统一输出 `TraceSummary`。写指标规格时，除了指定维度和数值列，还可以注明单位和极性。这里的维度是进程名、场景这类分组字段，极性说明数值升高或降低哪一侧更好。有了统一的结构，批量处理、仪表板和长期性能回归追踪才好接上。

一个可维护的选择顺序如下：

1. 在标准库中查找已有模块，确认表的语义和适用版本。
2. 用 Trace Summarization 描述新指标。
3. 标准库存在缺口时，在仓库内增加自定义 PerfettoSQL 包。
4. 只有现有读取端依赖 `TraceMetrics` 时，才增加或修改 v1 指标。

#### Trace Summarization 的完整示例

这份 textproto 规格按进程计算 `RSS + Swap` 的持续时间加权均值，单位是字节。RSS（Resident Set Size，驻留内存）是进程当前驻留在物理内存中的页面量，Swap 是换出到交换区的页面量。数据来自标准库模块 `linux.memory.process`，只统计 `rss_and_swap` 非 NULL 且 `dur` 大于零的区间。

```textproto
metric_spec {
  id: "memory_per_process"
  dimensions: "upid"
  dimensions: "process_name"
  value: "avg_rss_and_swap"
  unit: BYTES
  query {
    table {
      table_name: "memory_rss_and_swap_per_process"
    }
    referenced_modules: "linux.memory.process"
    filters { column_name: "rss_and_swap" op: IS_NOT_NULL }
    filters { column_name: "dur" op: GREATER_THAN int64_rhs: 0 }
    group_by {
      column_names: "upid"
      column_names: "process_name"
      aggregates {
        column_name: "rss_and_swap"
        op: DURATION_WEIGHTED_MEAN
        result_column_name: "avg_rss_and_swap"
      }
    }
  }
}
```

`DURATION_WEIGHTED_MEAN` 按每个样本覆盖的时间长度加权，适合由计数器样本还原出的区间数据。例如一个值保持 9 秒、另一个值只保持 1 秒时，前者应获得九倍权重；普通算术平均会忽略这项差异。

<!-- gracker-diagram: ch14-04-02-weighted-intervals -->
![持续时间加权与普通样本平均的区别](../../assets/diagrams/ch14/ch14-04-02-weighted-intervals.png)

图：在通过过滤的区间上计算 Σ(value × dur) / Σ(dur)。两个值都有效时，持续时间之比 9∶1 就是权重之比。

为什么要在分组前过滤？`linux.memory.process` 在计算 `rss_and_swap` 时把缺失的 shmem 和 swap 按零处理，anon 或 file RSS 缺失则得到 NULL。Android 17 和主机 v57.2 生成的 SQL 用 `SUM(dur)` 作分母。数值为 NULL 时，分子跳过了这一项，分母却仍会加上它的时长。

举个合成 Trace 的例子：前 9 秒缺 file RSS，后 1 秒的 `rss_and_swap` 为 100 KiB。不加过滤时，算出来只有 10 KiB。过滤后得到 100 KiB，但它只代表最后 1 秒。所以我们核对覆盖时间时，按 `upid` 和 `process_name` 对照过滤前后的 `SUM(dur)`，再与目标场景的时间窗比较。整组都被过滤掉时，该进程没有结果行，这个空值应原样保留。

按 `upid` 和名称分组能区分同名进程、重启后的新进程和复用同一 PID 的进程。`upid` 只在当前 Trace 内有效，跨 Trace 比较要另行对齐业务身份。这份规格没有限定业务窗口，未采集的数据它也补不回来。

这份规格可以用子命令接口执行：

```bash
trace_processor summarize \
  --metrics-v2 memory_per_process \
  trace.perfetto-trace \
  spec.textproto
```

输出是 `TraceSummary`，结果位于 `metric_bundles`（结果包列表）；每个 bundle 可以保存一组共享维度结构的指标。`--format binary` 可生成二进制 protobuf，默认 textproto 更适合人工检查。v57.2 仍完整支持旧式 `--summary` 参数，新脚本应采用子命令接口并固定二进制版本。

同一份规格也能从 Python 调用：

```python
from pathlib import Path
from perfetto.trace_processor import TraceProcessor, TraceProcessorConfig

config = TraceProcessorConfig(bin_path="tools/perfetto/trace_processor")
spec_text = Path("spec.textproto").read_text(encoding="utf-8")

with TraceProcessor(trace="trace.perfetto-trace", config=config) as tp:
    summary = tp.trace_summary(
        specs=[spec_text],
        metric_ids=["memory_per_process"],
    )
    print(summary)
```

`metric_ids` 只选择本次需要的指标 ID。省略该参数时，API 可以执行规格中的全部指标；大型规格库更适合显式选择，避免一次运行引入无关查询。

旧版 Python 接口 `metric()` 已弃用，v57.2 文档说明暂无移除计划。迁移到 `trace_summary()` 时，还要把读取端从 `TraceMetrics` 改为解析 `TraceSummary`。

#### 存量 v1 指标：SQL 与 protobuf 的约定

团队如果已有读取 `TraceMetrics` 的服务，v1 指标仍可维护。我们用 CPU 运行时间做例子，展示完整的目录和命名约定，避开不稳定的 `activityStart`、`FirstFrame` 这类时间片名称。

存量指标可以把两个同名文件放进同一目录：

```text
legacy_metric/
├── top_five_processes.proto
└── top_five_processes.sql
```

Trace Processor 根据传入的 SQL 路径，查找同目录、同基本名的 protobuf 文件，再把自定义消息注册为 `TraceMetrics` 的扩展字段。扩展字段是 protobuf 在既有根消息上追加团队自定义结果的机制，走这条路时内置指标原样保留。

输出 protobuf 定义如下：

```protobuf
syntax = "proto2";

package perfetto.protos;

import "protos/perfetto/metrics/metrics.proto";

message ProcessCpuInfo {
  optional string process_name = 1;
  optional int64 cpu_time_ms = 2;
  optional uint32 scheduled_thread_count = 3;
  optional int64 upid = 4;
}

message TopFiveProcesses {
  repeated ProcessCpuInfo process = 1;
}

extend TraceMetrics {
  optional TopFiveProcesses top_five_processes = 450;
}
```

Android 17 和 Perfetto v57.2 的 `metrics.proto` 都把 `450–499` 留给演示扩展（Demo），`500–1000` 分给厂商扩展（Vendor）。示例选用 `450`。protobuf 在线路格式中靠字段号识别字段，团队内部要登记已用的号码，避免冲突。扩展字段名 `top_five_processes` 还决定 SQL 文件名和输出视图名。

<!-- gracker-diagram: ch14-04-04-legacy-contract -->
![v1 的文件、扩展字段与输出视图约定](../../assets/diagrams/ch14/ch14-04-04-legacy-contract.png)

图：SQL 与同名 proto 配合，由规定名称的输出视图生成根结果。演示扩展的最后一个字段号是 499，500 已属于厂商扩展。

对应 SQL 统计 `sched` 中已经运行完的调度时间片：

```sql
CREATE PERFETTO VIEW top_five_processes_by_cpu AS
SELECT
  p.upid,
  p.name AS process_name,
  CAST(SUM(s.dur) / 1e6 AS INT64) AS cpu_time_ms,
  COUNT(DISTINCT t.utid) AS scheduled_thread_count
FROM sched AS s
JOIN thread AS t USING (utid)
JOIN process AS p USING (upid)
WHERE s.dur > 0
  AND t.is_idle = 0
GROUP BY p.upid, p.name
ORDER BY SUM(s.dur) DESC, p.upid
LIMIT 5;

CREATE PERFETTO VIEW top_five_processes_output AS
SELECT TopFiveProcesses(
  'process',
  (
    SELECT RepeatedField(
      ProcessCpuInfo(
        'upid', upid,
        'process_name', process_name,
        'cpu_time_ms', cpu_time_ms,
        'scheduled_thread_count', scheduled_thread_count
      )
    )
    FROM top_five_processes_by_cpu
  )
);
```

`upid` 是 Perfetto 在当前 Trace 内分配的进程唯一标识。按 `upid` 分组，可以避开系统进程号 PID 复用和同名进程合并的问题。`thread.is_idle` 标识内核空闲任务（Linux 上 PID 为 0），示例用 `t.is_idle = 0` 将它排除，避免把 CPU 空闲时间列入进程 CPU 消耗榜。

榜单按原始纳秒总量排序，`cpu_time_ms` 只在展示时截为整数毫秒。多核上并行运行的 CPU 时间会相加，所以它可能大于 Trace 的墙钟时长。`scheduled_thread_count` 统计的是 Trace 中出现过正时长、已闭合 `sched` 时间片的非空闲线程，进程创建过的全部线程要另行统计。最后是视图名：`top_five_processes_output` 必须采用 `{TraceMetrics 扩展字段名}_output` 的形式，Trace Processor 靠这个命名约定找到根消息。

<!-- gracker-diagram: ch14-04-05-cpu-ranking -->
![CPU 榜单保留实例与排序精度](../../assets/diagrams/ch14/ch14-04-05-cpu-ranking.png)

图：闭合调度时间按实例求和，用原始精度排序，再输出展示值。 多核 CPU 时间可以相加超过墙钟；调度线程数不是进程全部线程数。

工具提供两套等价命令，新子命令的参数更容易发现：

```bash
trace_processor metrics \
  --run legacy_metric/top_five_processes.sql \
  --output json \
  trace.perfetto-trace
```

旧脚本使用的 `--run-metrics legacy_metric/top_five_processes.sql` 与 `--metrics-output=json` 仍受兼容接口支持。`--metric-extension DISK_PATH@VIRTUAL_PATH` 把磁盘目录映射到 Trace Processor 内部的指标路径；把扩展挂到虚拟根路径 `/` 并覆盖内置指标的 SQL 时，工具要求同时传入 `--dev`。

`--dev` 开启的功能可能随时变化，只适合本地开发，生产流水线默认关闭。重新加载 SQL 不会更新 protobuf 定义；改动内置 proto 后，要重新编译并启动 Trace Processor。从扩展目录删除的 SQL 也可能仍在当前进程中可用，验证删除效果前先重启。升级主机工具时，先在固定测试 Trace 上对比新旧输出，再更新锁定版本。

#### 指标空结果与采集条件

查询成功但返回空表，表示没有匹配记录；可能是场景没发生，也可能是采集不完整或查询条件不匹配。我们处理时要区分测得零、SQL NULL、空表和执行失败这四种情况。常见检查项包括：

- 采集配置没有启用指标所依赖的数据源；
- 轨迹在目标事件发生前结束；
- 目标进程未被 `atrace_apps` 允许；
- 工具版本缺少规格引用的标准库模块，这通常导致执行失败，应保留错误；
- `stats` 表里有丢包、截断或时钟异常的记录。可以先查 `SELECT name, value, severity, source FROM stats WHERE value != 0;`，按名称和严重程度判断哪些记录会影响当前指标，非零的统计项也可能只是耗时信息；
- 进程名、包名或启动模式与查询条件不一致。

每个指标规格应同时记录依赖的数据源、支持的系统版本、单位、方向、空值含义和已知失效场景。CI（Continuous Integration，持续集成）里的处理遵循同一条原则：区分实测零值、按约定补出的零和缺失值。

<!-- gracker-diagram: ch14-04-06-result-states -->
![零、NULL、空表与执行失败分开处理](../../assets/diagrams/ch14/ch14-04-06-result-states.png)

图：保留查询状态和数值缺失含义，再决定是否进入比较。 成功空表只表示无匹配，距离“系统没有问题”的结论还很远。

### 两类宏：SQL 复用与 UI 自动化

#### PerfettoSQL 宏

SQL 宏适合生成表、子查询或表达式片段：普通函数能完成的标量计算继续用函数就好，宏的价值在于把表名或列名当作参数。

`long_slices` 从兼容表中选出时长非负且不小于指定阈值的时间片：

```sql
CREATE PERFETTO MACRO long_slices(
  input TableOrSubquery,
  min_dur Expr
)
RETURNS TableOrSubquery AS
(
  SELECT ts, dur, name, track_id
  FROM $input
  WHERE dur >= 0 AND dur >= $min_dur
);

SELECT ts, dur, name
FROM long_slices!(slice, 8 * 1000 * 1000)
ORDER BY dur DESC
LIMIT 20;
```

`TableOrSubquery` 和 `Expr` 是宏参数类型，分别表示表或子查询、普通 SQL 表达式；调用时把 `!` 写在宏名与左括号之间，参数在执行查询前展开。查询里的 8 ms 只是筛选条件的示例值，判断一帧是否超期，要比较该帧自己的显示期限。

多人共用一段 SQL 时，我们会把它从查询页移到自定义 SQL 包里，再用 `TraceProcessorConfig.add_sql_packages` 或命令行 `--add-sql-package` 注册。包名相当于模块命名空间，用来避免团队模块与标准库或其他团队重名；包名、查询接口和测试 Trace 都应纳入版本控制。

#### UI 命令宏

Perfetto UI 的宏把一串命令存成一个可调用的命令。v57.2 在 `Settings > Macros` 中用 JSON 数组配置宏，可以从命令面板执行，也可以在启动命令里引用。旧版按名称保存的字典会自动迁移为数组，迁移后的 ID 是 `dev.perfetto.UserMacro.<旧名称>`。升级后如果启动命令找不到宏，先核对引用的 ID。

这个宏先折叠现有轨道，固定 CPU 轨道，再按进程分组显示主线程上持续至少 8 ms 的时间片。恰好 8 ms 的时间片也会出现在调试轨道上：

```json
[
  {
    "id": "user.myteam.LongMainThreadSlices",
    "name": "Long Main-thread Slices",
    "run": [
      {
        "id": "dev.perfetto.CollapseTracksByRegex",
        "args": [".*"]
      },
      {
        "id": "dev.perfetto.PinTracksByRegex",
        "args": [".*CPU \\d+$"]
      },
      {
        "id": "dev.perfetto.AddDebugSliceTrackWithPivot",
        "args": [
          "SELECT s.ts, s.dur, s.name, printf('%s [upid=%d]', COALESCE(p.name, '[unnamed]'), p.upid) AS process_key FROM slice AS s JOIN thread_track AS tt ON s.track_id = tt.id JOIN thread AS t USING (utid) JOIN process AS p USING (upid) WHERE t.tid = p.pid AND s.dur >= 8000000",
          "process_key",
          "Long main-thread slices"
        ]
      }
    ]
  }
]
```

`AddDebugSliceTrackWithPivot` 要求查询返回 `ts`、`dur`、`name` 和分组列。UI 按分组列的不同取值拆出调试轨道；这一列里只要有 NULL，命令就会失败。这里先用 `COALESCE` 处理缺失的进程名，再拼上 `upid`，让同名进程也能各占一条轨道。

v57.2 的 `registerMacro()` 在循环中逐条 `await runCommand()`。命令抛出异常或返回的 Promise 被拒绝时，宏会中断；如果命令内部处理了错误并正常返回，宏就会继续。共享前，我们要用代表性 Trace 检查每一步和失败路径。命令 ID 应选自稳定自动化参考，插件私有命令没有同样的兼容保证。

<!-- gracker-diagram: ed14-04-sql-and-ui-macro-execution -->
![SQL 宏在查询前展开，UI 宏逐条执行命令](../../assets/diagrams/ch14/ed14-04-sql-and-ui-macro-execution.png)

图：SQL 宏在查询前展开。UI 宏按顺序等待每条命令执行完，未处理的异常会中断后续命令。两者不共享配置。示例中的 8 ms 只是筛选阈值，帧是否超期仍以它自己的显示期限为准。

宏可以保存在本地设置中。个人使用时，把 JSON 存入仓库并提供安装说明即可；固定录制流程还可以用 `record_android_trace --ui-startup-commands`、带参数的深链接或浏览器窗口消息接口 `postMessage` 注入允许的启动命令。

多人共享更适合使用 Perfetto 扩展服务器。当前接口能分发宏、SQL 模块和 protobuf descriptor（描述字段结构的类型信息），既支持 GitHub 仓库，也支持带认证的 HTTPS 端点。服务器要声明反向域名命名空间，例如 `com.example.perfetto`；宏 ID 和 SQL 模块名必须以该命名空间开头，避免不同服务器重名。扩展加载失败时 UI 照样能打开 Trace，所以团队仍要把服务端清单、源码和已发布版本纳入版本控制，分析结果要能对应到固定的提交。

#### 单轨迹仪表板与跨轨迹仪表板

Perfetto UI 擅长对一份轨迹做交互诊断。工作区、查询页和调试轨道可以组成单轨迹仪表板，跨构建趋势则要交给后面的指标文件和时序存储来保存。

跨 Trace 仪表板应读取 Trace Summarization 或 Benchmark JSON。后者是 AndroidX Benchmark 输出的结构化测量报告：

| 层次 | 保存内容 | 回答的问题 |
|---|---|---|
| Perfetto UI | 宏、工作区、调试轨道、查询页 | 这次慢在哪里 |
| 指标文件 | `TraceSummary`、Benchmark JSON、工具版本 | 这次测到了什么 |
| 时序存储 | 按时间保存构建、设备、场景、样本与指标 | 何时开始变化 |
| 可视化与告警 | 分位数、基线区间、Trace 链接 | 是否需要人工复核 |

这张表只画了骨架，信息量在回溯路径上：趋势图上的每个异常点，我们都应能跳回原始 Trace、构建信息和指标规格版本。分位数表示样本排序后所处的位置，P50 就是中位数。聚合值要保存，同时保留回溯路径，根因线索才不会丢。

<!-- gracker-diagram: ch14-04-09-trend-backtrace -->
![趋势异常点回查原始测量与 Trace](../../assets/diagrams/ch14/ch14-04-09-trend-backtrace.png)

图：从趋势点沿样本、规格和原始轨迹回查，才能解释变化。 P50 / P95 等聚合值不保留每次迭代的完整因果线索。

### Trace Processor Python API

#### 固定二进制与工具版本记录

在 Python 3 环境中，`pip install perfetto` 安装客户端。默认下载哪个 Trace Processor 由包内的 prebuilt manifest 决定。例如 `perfetto==0.57.2` 的清单固定的是原生 v56.1。想固定到特定版本，可以用 `bin_path` 指定二进制。

所以本文示例里的 `tools/perfetto/trace_processor` 要由我们放置并验证为所选的 v57.2 二进制。Pandas 示例还需安装 `pandas`。在 CI 里，建议同时固定 Python 依赖版本和 Trace Processor 二进制文件的摘要。摘要就是用来确认文件内容未变的哈希值，应与版本一起写入报告。

下面的示例使用指定二进制查询 `slice` 表中最长的正时长事件：

```python
from perfetto.trace_processor import TraceProcessor, TraceProcessorConfig

config = TraceProcessorConfig(
    bin_path="tools/perfetto/trace_processor",
)

with TraceProcessor(
    trace="trace.perfetto-trace",
    config=config,
) as tp:
    rows = tp.query("""
        SELECT ts, dur, name
        FROM slice
        WHERE dur > 0
        ORDER BY dur DESC
        LIMIT 20
    """)
    frame = rows.as_pandas_dataframe()
    print(frame.to_string(index=False))
```

示例中的 `with` 代码块结束时会关闭它启动的 Trace Processor 子进程。`as_pandas_dataframe()` 把结果复制成 Pandas DataFrame（带列名的内存表格）。逐行遍历可以省掉这份表格，但 Python 客户端已经读完了查询响应。结果太大时，我们先在 SQL 里限制时间窗、列和行数。

#### 批量查询

`BatchTraceProcessor` 为每份 Trace 启动独立实例，并行执行同一查询。`query()` 分别返回各份 Trace 的结果表。`query_and_flatten()` 先把 resolver（将路径或 URI 解析为数据来源的组件）提供的元数据写进各表，再把这些表纵向合并。

下面的代码统计每份轨迹中 `slice` 行数及正时长切片的累计时长。`slice` 可包含线程、设备、IRQ、GPU 等轨道，嵌套和并行区间会重复覆盖同一墙钟时间；这里的累加值只用来检查数据规模，CPU 消耗、互斥业务耗时或 Trace 时长要按各自的定义另行统计：

```python
from glob import glob
from perfetto.trace_processor import TraceProcessorConfig
from perfetto.batch_trace_processor.api import (
    BatchTraceProcessor, BatchTraceProcessorConfig,
)

trace_paths = sorted(glob("traces/*.perfetto-trace"))

config = BatchTraceProcessorConfig(
    tp_config=TraceProcessorConfig(bin_path="tools/perfetto/trace_processor"),
)

with BatchTraceProcessor(trace_paths, config=config) as batch:
    summary = batch.query_and_flatten("""
        SELECT
          COUNT(*) AS slice_count,
          SUM(CASE WHEN dur > 0 THEN dur ELSE 0 END) AS total_slice_dur_ns
        FROM slice
    """)
    print(summary)
```

<!-- gracker-diagram: ch14-04-11-slice-sum-overlap -->
![Slice 累计时长与墙钟、CPU 时间是不同的量](../../assets/diagrams/ch14/ch14-04-11-slice-sum-overlap.png)

图：slice 是通用事件视图，嵌套与并行会重复覆盖相同墙钟。 图中条长只示意包含关系；SUM(dur) 不自动得到业务独占耗时。

示例使用 `perfetto==0.57.2` 的默认本地路径解析器，`summary["_path"]` 就是每行对应的文件路径。SQL 结果里要避开 `_path` 这个列名，否则写入元数据时会覆盖原值。目录里一个匹配文件都没有时，先检查 `trace_paths`；输入为空和查询结果为空是两回事。换用自定义 resolver 后，先检查 `summary.columns`，再按它提供的字段回查来源。

再看内存：`BatchTraceProcessor` 会加载并保留本批所有 Trace 实例；worker 数量限制的只是加载与查询的并发，驻留实例数并不受它控制。内存不足时，我们应先拆分输入批次，完成一批并关闭实例后再处理下一批。单批规模与并发数要按 Trace 内容和机器内存实测，压缩文件大小只能作为参考。官方文档给出的 `2 × 平均文件大小 × Trace 数量` 适合粗略起步，数据类型和压缩率会让实际占用明显偏离。

<!-- gracker-diagram: ch14-04-12-batch-memory -->
![批处理实例与结果合并的生命周期](../../assets/diagrams/ch14/ch14-04-12-batch-memory.png)

图：每份 Trace 各有一个驻留实例，结果表再纵向合并。 worker 限额不限制驻留实例总数；内存不足需拆分输入批次。

批量规模超过单机资源后，可评估 Bigtrace。它是分布式 Trace Processor 服务，用 Kubernetes（容器集群编排系统）调度多个工作进程，适合已经具备对象存储和集群运维能力的团队。单纯为了几十份 Trace 引入 Bigtrace，运维成本通常高于收益。

#### 远程 Trace Processor 服务

v57.2 和本文源码标签都已提供服务子命令。下面的命令在本机 9001 端口启动原生 Trace Processor，开放 RPC（Remote Procedure Call，远程过程调用）接口供 Perfetto UI 探测：

```bash
trace_processor server http --ip-address 127.0.0.1 --port 9001 trace.perfetto-trace
```

旧写法 `trace_processor --httpd trace.perfetto-trace` 在 v57.2 中仍完整支持。原生进程绕开浏览器 WebAssembly（浏览器内的沙箱二进制执行环境）的内存限制，但 Trace 解析后的内存仍可能显著大于文件大小。

`external/perfetto/src/trace_processor/rpc/` 中的 `Rpc` 负责处理 protobuf 消息。排查连接问题时，先分清客户端。v57.2 的 Perfetto UI 用 `/status` 探测服务，再通过 `/websocket` 传输 RPC。能读到状态却打不开 Trace 时，还要检查 WebSocket 连接和客户端版本。若握手返回 403，核对 UI 的来源是否在服务端允许的范围内。

`perfetto==0.57.2` 的 Python 客户端把 `query()` 发到 `/query`，把 `trace_summary()` 发到 `/trace_summary`。服务端可以分块返回查询结果，客户端读完整个响应后才解析。服务端还保留旧的 `/rpc` 入口，上面两个 Python 调用都不走它。业务代码用 Python API 或命令行即可，升级前要验证客户端和二进制能否配合工作。

<!-- gracker-diagram: ch14-04-13-native-rpc -->
![UI 经回环 RPC 访问原生 Trace Processor](../../assets/diagrams/ch14/ch14-04-13-native-rpc.png)

图：UI 或封装客户端把查询交给本机原生进程，Trace 数据驻留在主机。 原生进程仍受主机内存限制；版本与 RPC 协议需成套验证。

服务应只监听回环地址，即仅本机可访问的 `127.0.0.1` 或 `::1`。Trace 可能包含进程名、文件路径、埋点文本和业务标识，所以 9001 端口要留在本机，避免直接暴露到共享网络。UI 和服务器版本相差过大时还可能出现 RPC 版本不匹配，我们升级时要成套验证。

### 把 Perfetto 放进持续集成

#### 测量值与诊断证据的分工

AndroidX Macrobenchmark 是在 Android 设备上重复执行启动、滚动等场景的基准测试库。它会输出 Benchmark JSON，并为每次测量保存一份 Perfetto Trace。持续集成中的门禁，是根据测量结果自动决定构建是否允许继续；我们把它分两层处理：

- Benchmark JSON 作为门禁的主要数值来源；
- Perfetto SQL 或 Trace Summarization 生成诊断指标，并保留异常样本的原始轨迹。

从某个可能变化的 Slice 名称重新计算启动时间，再与 Macrobenchmark 的 `StartupTimingMetric` 混为同一个指标，这里藏着隐患：系统升级或埋点名称变化后，两套定义可能出现不易察觉的偏差。

#### 可复现的流水线

一条可靠的流水线，我们至少要记录这些信息：

1. 目标 APK（被测应用安装包）、测试 APK、提交和构建参数；
2. 真机序列号、机型、系统指纹（build fingerprint）、API 级别和电量；
3. 启动模式、编译模式（例如无预编译、部分预编译或完整预编译）、场景参数和迭代次数；
4. Benchmark JSON、每次迭代的轨迹和测试日志；
5. Perfetto Python 包、Trace Processor 二进制版本与摘要；
6. 指标规格、SQL 包和门禁策略的版本。

模拟器的结果受主机硬件和操作系统影响，官方建议在真机上测量。我们可以用固定真机做合并前的门禁，用共享设备池观察趋势、做夜间复测。Macrobenchmark 会检查模拟器、低电量、可调试 APK 和未按要求配置 `profileable`（允许性能分析）等问题。`androidx.benchmark.suppressErrors` 可以抑制报错；要让结果可比，还得先让测量条件一致。

按官方示例模块名，本地连接真机时可以这样运行整组基准：

```bash
./gradlew :macrobenchmark:connectedCheck
```

Gradle（Android 项目常用的构建系统）会把 Benchmark JSON 和每次迭代的 `.perfetto-trace` 复制到 `build/outputs/connected_android_test_additional_output/` 下；当前插件还会按测试变体、连接方式和设备继续分子目录，例如 `debugAndroidTest/connected/<device>/`，收集脚本应递归发现报告，把父目录当作唯一位置会漏掉文件。

设备农场通常把构建、安装、运行和拉取测试文件拆成独立阶段；无论我们跑在哪类平台，指标含义都要保持一致。

#### 门禁阈值与设备噪声

“变慢 10%”或“p 值小于 0.05”这类通用数字，我们要先问它在自己的设备上是否成立。p 值来自假设检验，只有结合实验设计、样本数和预先选择的检验方法才有意义。做法是在固定设备和固定构建条件下反复运行未改代码，测出设备与场景自身的自然波动，再为每个场景制定阈值和复测策略。

下面的脚本只读取 Macrobenchmark JSON 中 `metrics.<指标>.runs` 的每次迭代标量，例如非负、越低越好的启动耗时；帧采样等 `sampledMetrics.<指标>.runs` 是嵌套数组，需要单独的聚合与实验单位设计。

脚本先检查当前报告和基线的机型与系统指纹，再比较指定标量指标的中位数。这里的基线指已批准、用于比较的历史结果，中位数是样本排序后的中间值。阈值由调用者从版本库中的场景策略传入。

两份报告的 `fingerprint` 都是 `null`，直接比较也会相等，但这个相等说明不了系统版本一致。所以脚本先要求 `model` 和 `fingerprint` 在两份报告里都是非空白字符串，然后才逐项比较。

阈值是允许的最大回归比例，恰好达到阈值时通过。例如基线为 100、当前为 110、阈值为 `0.10`，Python 直接算 `110 / 100 - 1` 会因浮点舍入得到略大于 `0.10` 的值。脚本用 `Decimal` 读取十进制小数，再用 `Fraction`（有理数）计算中位数和比例。JSON 中的 `regression_ratio` 是供展示的浮点近似值。CI 应读取退出码，不要拿展示值重新判一次。

```python
#!/usr/bin/env python3
import argparse
import json
import math
import statistics
import sys
from decimal import Decimal, InvalidOperation
from fractions import Fraction
from pathlib import Path


def load_report(path, benchmark_name, metric_name):
    report = json.loads(
        Path(path).read_text(encoding="utf-8"), parse_float=Decimal
    )
    matches = [
        item for item in report["benchmarks"]
        if item["name"] == benchmark_name
    ]
    if len(matches) != 1:
        raise ValueError(
            f"{path}: expected one benchmark named {benchmark_name!r}, "
            f"found {len(matches)}"
        )

    metric = matches[0]["metrics"][metric_name]
    values = metric["runs"]
    if not isinstance(values, list) or not values:
        raise ValueError(f"{path}: expected nonempty scalar runs")
    if any(
        isinstance(value, bool) or not isinstance(value, (int, Decimal))
        or not math.isfinite(value) or value < 0
        for value in values
    ):
        raise ValueError(f"{path}: samples must be finite nonnegative numbers")
    runs = [Fraction(value) for value in values]
    return report["context"], runs


class GateParser(argparse.ArgumentParser):
    def error(self, message):
        self.exit(1, f"{self.prog}: {message}\n")


def main():
    parser = GateParser()
    parser.add_argument("--current", required=True)
    parser.add_argument("--baseline", required=True)
    parser.add_argument("--benchmark", required=True)
    parser.add_argument("--metric", required=True)
    parser.add_argument("--max-regression-ratio", required=True)
    args = parser.parse_args()
    try:
        limit = Decimal(args.max_regression_ratio)
    except InvalidOperation:
        parser.error("invalid regression threshold")
    if not limit.is_finite() or limit < 0:
        raise ValueError("threshold must be finite and nonnegative")

    current_context, current_runs = load_report(
        args.current, args.benchmark, args.metric
    )
    baseline_context, baseline_runs = load_report(
        args.baseline, args.benchmark, args.metric
    )

    current_build = current_context["build"]
    baseline_build = baseline_context["build"]
    for key in ("model", "fingerprint"):
        for build in (current_build, baseline_build):
            value = build.get(key)
            if not isinstance(value, str) or not value.strip():
                raise ValueError(f"expected nonblank string: build.{key}")
        if current_build[key] != baseline_build[key]:
            raise ValueError(f"environment mismatch: build.{key}")

    current_median = statistics.median(current_runs)
    baseline_median = statistics.median(baseline_runs)
    if baseline_median <= 0:
        raise ValueError("baseline median must be positive")
    ratio = current_median / baseline_median - 1
    if not math.isfinite(ratio):
        raise ValueError("regression ratio is not finite")

    print(
        json.dumps(
            {
                "benchmark": args.benchmark,
                "metric": args.metric,
                "current_median": float(current_median),
                "baseline_median": float(baseline_median),
                "regression_ratio": float(ratio),
                "current_sample_count": len(current_runs),
                "baseline_sample_count": len(baseline_runs),
            },
            ensure_ascii=False,
            allow_nan=False,
            indent=2,
        )
    )
    return 2 if ratio > Fraction(limit) else 0


if __name__ == "__main__":
    sys.exit(main())
```

脚本不内置阈值。比较通过返回 `0`，严格超过阈值返回 `2`。参数错误、机型或系统指纹缺失或无效、环境不匹配、空样本、非数值或非有限样本、负样本、非法阈值和零基线中位数都按输入错误处理，返回 `1`。CI 应把输入错误和性能回归分开报告，最小样本数另行校验。

比值计算适用于“数值越低越好”且基线中位数大于零的指标。基线为零、可能为负或方向相反的指标要改用对应规则。首次超过阈值后，我们应在同一设备复测，并把两轮报告与 Trace 一起交给评审。场景参数、编译模式和样本数的校验，同样放在正式流水线里。

<!-- gracker-diagram: ch14-04-15-finite-gate -->
![标量门禁先验证输入，再比较中位数](../../assets/diagrams/ch14/ch14-04-15-finite-gate.png)

图：只对有限非负标量与正基线中位数执行越低越好的回归比较。 机型和指纹一致仍不足以证明条件一致；样本数、场景和编译模式另行校验。

#### 门禁采集与深度诊断的分离

增加 ftrace 事件、堆采样或密集应用埋点，本身就会改变被测程序和系统的采集开销。为了不让诊断开销污染测量结果，门禁配置和深度诊断配置可以分开：

- 常规门禁只采 Macrobenchmark 所需数据；
- 超过阈值后用同一提交复测并启用更详细的数据源；
- 诊断结果用于定位，不拿来替换原门禁样本；
- 每次采集配置变更都建立新基线，避免把工具开销变化记成产品性能变化。

这样我们既能控制日常测量开销，异常发生后也能拿到调度、Binder、内存或渲染方面的线索。

<!-- gracker-diagram: ed14-04-gate-evidence-and-diagnostic-capture -->
![门禁用测量样本判定，详细复测补原因线索](../../assets/diagrams/ch14/ed14-04-gate-evidence-and-diagnostic-capture.png)

图：门禁读取 Macrobenchmark JSON，保留各次迭代的 Trace。首次超限时，用同一提交在同一设备上复测。增加数据源会改变采集开销，诊断样本只用于定位，门禁判定仍用原样本。标量脚本只处理 `metrics.<id>.runs`，`sampledMetrics` 的嵌套样本要另行聚合。

### 自定义 Trace Point（埋点）

#### 选择平台 API 还是 Perfetto SDK

这里的 Trace Point 指应用或平台代码主动写入 Trace 的埋点，与 Linux 内核预定义的 Tracepoint 分属不同机制。同步时间片记录同一线程上有明确起止的工作，异步时间片可跨线程或跨回调配对，计数器记录随时间变化的数值。我们选接口时先看最低支持版本：API 26～28 可以用平台 `Trace` 或 NDK（Native Development Kit，C/C++ 开发工具包）的 `ATrace_*` 记录同步时间片，从 API 29 起两套公开接口都能记录这三类事件。C++ 引擎、跨平台程序，或需要分类过滤、流事件、强类型扩展的项目，可以考虑 Perfetto SDK。

| 接口 | 可用边界 | 适合场景 |
|---|---|---|
| `Trace.beginSection/endSection` | API 18+ | Java/Kotlin 同线程嵌套阶段 |
| `ATrace_beginSection/endSection` | NDK API 23+ | C/C++ 同线程嵌套阶段 |
| `Trace.beginAsyncSection/endAsyncSection` | API 29+ | Java/Kotlin 跨线程阶段 |
| `ATrace_beginAsyncSection/endAsyncSection` | NDK API 29+ | C/C++ 跨线程阶段 |
| `Trace.setCounter` / `ATrace_setCounter` | API 29+ | 随时间变化的数值 |
| Perfetto SDK `TRACE_EVENT` | C++17 SDK | 分类、流、计数器和扩展字段 |

#### Java/Kotlin 同步时间片

同步时间片必须在同一线程成对结束。下面的包装能在异常路径上保持平衡：

```kotlin
inline fun <T> tracedSection(name: String, block: () -> T): T {
    android.os.Trace.beginSection(name)
    return try {
        block()
    } finally {
        android.os.Trace.endSection()
    }
}

val bitmap = tracedSection("ImageDecode") {
    decodeImage(bytes)
}
```

`Trace.beginSection()` 的名称上限是 127 个 UTF-16 代码单元。普通汉字通常占一个，部分 emoji 占两个。Android 17 的 `Trace.java` 只在应用追踪启用时检查长度，超长会抛出 `IllegalArgumentException`。接口文档把 `|`、换行和空字符列为保留字符，说明它们会被替换为空格；这一版 JNI 的 `sanitizeString()` 只显式替换 `|` 和换行。取名时我们避开这三种字符，保持名称简短、稳定，也不要写入用户数据。

从 API 29 起，跨线程任务可以用下面的平台异步接口，开始和结束时传入相同名称和 cookie。示例里的 `setCounter()` 也要求 API 29 或更高版本。

```kotlin
fun startCapture(requestId: Int) {
    android.os.Trace.beginAsyncSection("CameraCapture", requestId)
}

fun finishCapture(requestId: Int) {
    android.os.Trace.endAsyncSection("CameraCapture", requestId)
}

fun updateQueueDepth(depth: Int) {
    android.os.Trace.setCounter("DecodeQueueDepth", depth.toLong())
}
```

cookie 是异步区间的整数关联 ID。时间上重叠的同名异步事件必须使用不同 cookie，结束事件再用同一名称与 cookie 找回对应起点。cookie 只负责配对，放账号、文件名这类敏感信息只会增加暴露面。

<!-- gracker-diagram: ch14-04-19-async-cookie -->
![异步区间用名称与 cookie 找回起点](../../assets/diagrams/ch14/ch14-04-19-async-cookie.png)

图：在开始和完成回调中使用同一名称与 cookie，允许跨线程配对。 重叠的同名任务需不同 cookie；配对标识只用于配对，不放敏感业务内容。

#### NDK `ATrace_*`

C/C++ 同步阶段的写法与 Java 层语义一致：

```cpp
#include <android/trace.h>

void DecodeFrame(const EncodedFrame& frame) {
  ATrace_beginSection("ImageDecode");
  Decode(frame);
  ATrace_endSection();
}
```

C++ 代码如果可能抛异常或提前返回，我们应再封装 RAII（Resource Acquisition Is Initialization，利用对象析构自动清理）守卫，确保 `ATrace_endSection()` 总能执行。异步 NDK API 从 API 29 起使用相同名称和 cookie 配对。

Android 平台、系统服务和 HAL（Hardware Abstraction Layer，硬件抽象层）还会使用 `libcutils` 的小写 `atrace_begin()`，它允许显式选择 `ATRACE_TAG_*`。下面的代码把显示配置阶段放到 graphics 分类中：

```cpp
#include <cutils/trace.h>

void ConfigureDisplay(Display& display) {
  atrace_begin(ATRACE_TAG_GRAPHICS, "ConfigureDisplay");
  display.ApplyPendingConfiguration();
  atrace_end(ATRACE_TAG_GRAPHICS);
}
```

`libcutils/include/cutils/trace.h` 还提供 `ATRACE_BEGIN` / `ATRACE_END` 宏，使用编译单元里定义的 `ATRACE_TAG`。这套接口属于平台私有 API；普通应用应使用 SDK `Trace` 或 NDK `ATrace_*`，`libcutils` 头文件则不在稳定的 NDK 接口之列。

应用 Trace Point 只有被采集配置允许时才会出现在系统 Trace 中。下面的 Android Perfetto 配置通过 `atrace_apps` 包名允许列表，启用目标应用的 `TRACE_TAG_APP` 分类事件：

```textproto
buffers {
  size_kb: 32768
  fill_policy: RING_BUFFER
}

data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      atrace_apps: "com.example.app"
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
    }
  }
}
```

`RING_BUFFER` 表示缓冲区满后覆盖最早的数据。`atrace_apps` 可以填写具体包名；`*` 会扩大到所有应用的 ATrace 事件，数据量和隐私暴露一起变大，团队默认配置应填具体包名。

直接用设备端 `perfetto` 读取这段配置时，Android 9 要先把 textproto 转成二进制 protobuf，Android 10 起才支持 `--txt`。Android 12 之前的非 root 设备还可能因 SELinux 限制读不到 `/data/local/tmp` 中的配置，可以用 `-c -` 从标准输入传入。Android 9 上直接 `adb pull` 取回 `/data/misc/perfetto-traces/` 下的文件失败时，可用 `adb shell cat` 读取文件，把输出重定向到主机。

#### Native（C/C++） Perfetto SDK

如果系统 Trace 要把应用事件与调度、ftrace 等数据放在同一时间轴，我们就应使用 system backend（系统后端）。下面是 TrackEvent 的最小初始化与同步时间片：

```cpp
#include <perfetto.h>

PERFETTO_DEFINE_CATEGORIES(
    perfetto::Category("rendering"),
    perfetto::Category("camera"));
PERFETTO_TRACK_EVENT_STATIC_STORAGE();

void InitTracing() {
  perfetto::TracingInitArgs args;
  args.backends |= perfetto::kSystemBackend;
  perfetto::Tracing::Initialize(args);
  perfetto::TrackEvent::Register();
}

void RenderFrame() {
  TRACE_EVENT("rendering", "RenderFrame");
  SubmitRenderWork();
}
```

`kSystemBackend` 需要能连接到正在运行的系统追踪服务 `traced`。Android 9 起系统内置该服务，Android 11 起默认启用。Android 9、10 的非 Pixel 设备可能要先执行 `adb shell setprop persist.traced.enable 1`。Android 8.x 没有内置这套服务。采集系统轨迹可用主机脚本 `record_android_trace`；要试验 SDK 的系统后端，仍需另行部署可连接的 `traced`。

`Initialize()` 与 `Register()` 只注册能力。外部 Perfetto 客户端还要启动会话，启用 `track_event` 数据源并允许相应 category。前面的 `linux.ftrace/atrace_apps` 配置只管平台 ATrace。写入事件的应用单凭这套机制还回读不了整机 Trace，这种方式适合能控制设备与部署的本地调试或实验室。

`kInProcessBackend`（进程内后端）则要在本进程创建、配置并启动 tracing session，所得 Trace 只包含本进程数据，系统调度要另外采。两种后端可以同时注册，输出仍然按各自会话分开。

<!-- gracker-diagram: ed14-04-event-source-and-session-matching -->
![埋点接口、数据源与会话控制者按三条路径匹配](../../assets/diagrams/ch14/ed14-04-event-source-and-session-matching.png)

图：平台 `Trace` 和 `ATrace_*` 的应用事件要核对 `linux.ftrace` 与 `atrace_apps`，环形缓冲区满后会覆盖旧数据。SDK 的系统后端由外部会话启用 `track_event` 并选择分类，进程内后端则由应用自己启动会话。即使同时注册两种后端，输出也不会自动合并。配置只说明打算采什么，实际采到了什么还要看设备权限和 Trace 内容。

TrackEvent 可以记录时间片、计数器、Flow（事件之间的因果连线）和调试注解（附加的键值信息）。需要强类型字段时，先看写入的是哪种消息。

以 v57.2 的 `TrackEvent` 扩展为例，先在 `.proto` 中把业务字段声明为 `TrackEvent` 的扩展，再把字段描述集放进事件前面的 `ExtensionDescriptor` 数据包。用 C++ SDK 的 Protozero 生成代码时，`extend` 声明要放在外层消息里。Trace Processor 识别这些字段后，可在 `args` 表里按 `key` 查值。字段没出现时，先核对 Trace 中有没有对应的描述符、字段号和实际事件。

Android 17 的 `ProtoTraceReader` 已能读取这类描述符，但同一标签的扩展设计文档仍标注为开发中。单凭这一点，我们还判断不了任意设备是否会自动附带描述符；至于 `TrackEvent` 的解码方式，它针对的是 `TrackEvent` 数据包，换到其他类型的数据包上就不一定成立。自定义 `perfetto::DataSource<T>` 如果写入新类型的数据包，还得让 Trace Processor 知道如何导入。单独编译一个 `.proto`，生成的 setter（字段写入方法）不会自动成为上游 `TracePacket` 的成员。

<!-- gracker-diagram: ch14-04-22-typed-import -->
![结构化业务字段需要可识别的导入路径](../../assets/diagrams/ch14/ch14-04-22-typed-import.png)

图：字段描述与导入能力共同决定 Trace Processor 能否查询结构化内容。 独立 proto 生成 setter 不会自动扩展上游 TracePacket。

#### 生产包治理

Trace 点的设计质量会直接影响轨迹可读性和线上信息暴露：

- 用稳定阶段名，动态标识放在 cookie、计数器或受控字段中；
- 同步区间严格嵌套，异步区间严格配对；
- 账号、URL 参数、文件路径、令牌和用户输入都留在 Trace 之外；
- 埋点密度留在阶段一级，避开每个元素、每个像素或极短循环；
- 需要拼接名称时，在 API 29 及以上先用 `Trace.isEnabled()` 检查应用追踪是否开启，避免无谓的临时对象。API 26～28 的平台 `Trace` 没有这个公开方法，可以给同步时间片用固定名称；
- 对埋点开销做目标设备实测，其他设备的纳秒级估算只能作参考。

Android 性能文档给出的经验值约为每个区间 5 微秒，并建议优先标记大于 0.1 ms 的工作。这是选择粒度的参考值，具体开销仍受设备、系统和采集配置影响。

发布时，`-assumenosideeffects` 规则要避免把 `android.os.Trace` 的方法一概标成没有副作用。R8（Android 字节码优化与压缩工具）可以移除匹配规则且没有返回值或返回固定值的方法调用，连依赖库中的埋点也可能受影响。只想关闭团队自己的可选埋点，可以把开关放在自己的包装函数里：

```kotlin
object AppTrace {
    inline fun <T> section(name: String, block: () -> T): T {
        if (!BuildConfig.ENABLE_APP_TRACE) {
            return block()
        }
        android.os.Trace.beginSection(name)
        return try {
            block()
        } finally {
            android.os.Trace.endSection()
        }
    }
}
```

把 `ENABLE_APP_TRACE` 设为构建期常量后，R8 可以移除不可达的 Trace 调用分支。发布前我们仍要检查 APK、混淆映射文件和实际 Trace，确认敏感字符串已移除、需要的诊断点仍存在。

### 团队级 Perfetto 分析知识库

只收集零散 SQL 的共享目录算不上知识库。一个可审查的最小目录可以这样组织：

```text
perfetto-analysis/
├── toolchain.lock
├── trace-configs/
│   ├── startup.textproto
│   └── rendering.textproto
├── sql-packages/
│   └── team.android/
├── summaries/
│   ├── startup.textproto
│   └── memory.textproto
├── ui-macros/
│   └── macros.json
├── gates/
│   └── policy.json
├── golden-traces/
│   └── manifest.json
└── tests/
```

`toolchain.lock` 记录 Python 包、Trace Processor 版本和二进制摘要。

我们把预期结果已确认、能反复用于回归测试的代表性 Trace 称为黄金轨迹（golden trace）。清单里要写清来源、系统版本、许可范围和预期结果，含敏感数据的文件应放在受控存储中。

每次变更我们至少做四类检查：

1. SQL 能在空轨迹和代表性轨迹上执行；
2. 指标单位、维度、空值和极性符合事先声明的输出契约；
3. UI 宏中的命令 ID 属于稳定自动化接口；
4. 旧工具与新工具的差异经过固定轨迹对比。

我们评审知识库时，重点应放在语义变化。格式调整可以自动化；指标定义、时间窗口、连接键（JOIN 的匹配字段）、阈值和采集依赖的变化，必须由熟悉该领域的工程师确认。

## 分析平台的任务、证据与版本治理

单个指标回答的是固定的问题；分析平台要接着管理 Trace 输入、查询版本、任务编排和结果依据，让每个结果都能回到原始时间线。

这个要求来自很现实的处境：一条 Perfetto trace 可以回答很多问题，但换一位分析者、隔一周再查，或者升级一次工具，同一个问题的过滤条件、单位和计算方法都可能变了。SmartPerfetto 用一条统一流程连接 Perfetto UI、`trace_processor_shell`、YAML Skill、场景策略、模型运行时、依据字段和报告存储：SQL 可以重跑，结论可以回查，多次分析可以按同一组指标比较。

下文涉及字段、阈值、runtime（调用模型和工具的执行适配层）选择和企业迁移的实现细节，固定在 SmartPerfetto v1.3.0、提交 `24eba544cebf231524294aa50def33ee0e267c9e`，该版本固定使用 Perfetto v57.2 的 host 侧 `trace_processor_shell`。2026-10-25 查询公开发行记录时，最新版本为 v1.16.2（2026-10-14 发布）。下面的实现细节只适用于 v1.3.0，判断新版本行为要查对应提交。

Android 版本与 host 工具版本是两条独立的版本线，我们要分开对待：Android 版本决定设备能采到哪些数据源，host 侧 Perfetto 版本决定 trace 解析器、SQL schema 和 stdlib（PerfettoSQL 标准库）能力。用 v57.2 分析 Android 10～17 的 trace，设备端未必也在运行 v57.2。

<!-- gracker-diagram: ed14-04-independent-version-axes-and-toolchain -->
![设备、主机工具和平台代码分别固定版本](../../assets/diagrams/ch14/ed14-04-independent-version-axes-and-toolchain.png)

图：设备系统和内核决定能采到什么，主机工具决定如何解析，SmartPerfetto 的提交决定如何组织分析。记录实际使用的版本和二进制摘要，升级任一项后都用固定 Trace 核对输出。

### 从单次 Trace 问答到可复用分析结果

我们都有过这样的手工分析：打开 Perfetto UI，跑几段 SQL，把截图贴到 issue 里。会话结束后，截图还在，但“查询条件是什么”“数值来自哪一行”“换一条 trace 怎么用相同条件和算法复测”这些问题就很难回答了。SmartPerfetto 把一次分析产生的内容分成四类：

| 产物 | 主要用途 | 复核能力 |
| --- | --- | --- |
| 聊天答案 | 当前会话内解释现象、安排下一步查询 | 依赖会话中的工具结果 |
| SQL / Skill 表格 | 保存确定性取数结果 | 可检查查询、参数、列与行 |
| HTML 报告 | 分享一次完整调查 | 保留结论、限制和证据入口 |
| analysis result snapshot（分析结果快照） | 跨窗口、跨人员、跨版本比较 | 保存标准化指标、证据引用和报告身份 |

四类产物的保存周期不同。聊天答案可以随会话结束。snapshot 和报告则要携带指标来源、引用的依据、运行模式、provider（模型服务提供方）、runtime 和部分失败原因。团队做回归分析时，我们应优先保存 snapshot 或报告，因为后来的人如果只有一句模型结论，就分不清它来自 trace 数据、外部知识，还是模型推断。

SmartPerfetto 处理的是单条和少量 trace，线上性能平台另有分工。线上 P90 / P99（第 90 / 99 百分位值）、慢帧率和启动耗时用于判断影响范围与趋势。少量代表性 trace 用于解释阶段耗时、线程状态和资源竞争怎样变化。两类材料的采样方式不同，复盘时我们应把它们并列呈现。拿一条 trace 去推导全量用户分布，结论是站不住的。

### Perfetto AI Assistant 的最小工作流

一次最小分析包含五个动作：加载 `.pftrace` 或 `.perfetto-trace`，说明包名与问题，限定场景或时间窗，选择分析模式，检查报告中的依据。如果已经在 Perfetto UI 选中 area（时间区间）或 track event（时间线事件），前端可以只把该选区作为上下文提交给后端。选区只缩小查询范围，根因是否就在其中，还要靠进一步的查证。

`fast`、`full`、`auto` 控制分析助手可用的工具范围、运行时间和模型调用量：

| 模式 | v1.3.0 行为 | 适合场景 |
| --- | --- | --- |
| `fast` | 轻量提示词、核心证据工具子集、较少的运行时间与模型调用量 | 已知问题的快速检查 |
| `full` | 完整工具、必须完成的计划与质量检查、notes 和 artifact | 因果链较长或需要逐层排除的问题 |
| `auto` | 由硬规则和轻量分类器决定；无法可靠分类时走 `full` | 日常入口 |

普通分析请求指定了对照轨迹（reference trace）或私有知识源，后端就会使用 `full`。指定已注册源码时，还要看 `codeAwareMode`：只有它不为 `off`，源码选择才会触发这个切换。

Smart Profile 负责选择分析场景：preview 阶段先识别可分析的时间段，我们选中启动、滑动、点击、导航、设备状态或 ANR 后，系统再启动对应的深度分析任务。Smart Profile 决定“分析哪段场景”，`fast` / `full` 决定“投入多少工具和运行时间”，两者是不同设置。v1.3.0 的 Smart Profile 不接受 `referenceTraceId`，也不接在已有会话后面当后续提问。

整份 trace 字节并不直接交给模型。后端先通过 `trace_processor_shell`、SQL 和 Skill 取数，再把结构化结果、经过行列截断的表格片段、选区上下文及允许使用的报告片段交给 runtime；这样既限制了模型上下文大小，也让诊断先经过查询接口。数据外发的风险仍然存在：工具结果可能包含进程名、线程名、slice 文本或业务标识，使用外部 provider 前我们要先评估脱敏与合规要求。

我们复核时要记录 Result ID（一次分析结果的标识）、`evidenceRefId`（依据引用标识）、表格行列、查询限制和 runtime 身份。只反馈“回答不对”还不足以定位缺陷；这些字段能帮维护者区分 SQL 条件或单位错误、Skill 兼容问题、trace 数据源缺失、模型推断过度，以及报告展示错误。

### YAML Skill 与场景策略的分层设计

我们把可复用分析写成一段提示词，还是写成可执行的定义，直接决定它能否被测试。SmartPerfetto 把可复用分析分成 Skill、strategy 和 template 三层；v1.3.0 仓库中的 Skill 是可执行的 YAML 分析定义，和一段提示词是两回事。

Skill 可以声明参数、SQL、其他 Skill 引用、迭代、并行、条件分支、诊断输出和展示结构。在 `backend/skills/` 下，单项查询看 `atomic/`，组合查询看 `composite/`，对比和深度分析分别看 `comparison/`、`deep/`。渲染管线检测、共用模块和厂商扩展分别放在 `pipelines/`、`modules/` 和 `vendors/`。

| 层级 | 主要职责 | 失败时的症状 | 复核方式 |
| --- | --- | --- | --- |
| Skill | 查询、参数、输出列、执行状态与证据来源 | 空表、错列、错时间窗、单位不一致 | 独立执行并检查 DataEnvelope |
| strategy | 场景路由、执行顺序、质量要求与误诊规则 | 选错调查路径、缺关键分支、过早收敛 | 对照场景和中间证据 |
| template | 报告结构与证据呈现 | 数字可见却无来源，限制项被遗漏 | 检查报告合约与证据引用 |

重复使用的查询放进 Skill，场景决策由 strategy 约束，报告格式交给 template。模型仍可解释数据、提出下一步查询和排列假设，但查询条件、单位换算与空结果含义应留在可测试的执行层。

Skill 输出经兼容适配器转换为 `DataEnvelope`，即 SmartPerfetto 的标准结果对象。

`meta` 保存 schema 版本、来源、时间、Skill/step、执行状态和依据身份。`data` 保存表格、图表、文本或诊断内容。`display` 保存展示层级、列定义与格式。`observed` 表示得到数据，`empty` 表示查询成功但没有匹配行，`optional_error` 表示可选查询失败。这三种状态要分开解读：把查询失败写成“没有发现问题”，就把故障藏进结论里了。

### SQL guardrail（规则式风险检查）、stdlib 文档与证据来源索引

我们写 Perfetto SQL 时有几类高频错误：

- 工具升级后表或字段发生变化；
- 漏写 stdlib module（PerfettoSQL 标准库模块）；
- 忽略 `dur = -1` 表示事件尚未闭合；
- 混用 Trace Processor 内部的 `utid/upid`（Trace Processor 内部唯一 ID）和操作系统的 `tid/pid`（操作系统线程/进程 ID）；
- 没有限制时间窗；
- 在大表上执行没有范围限制的 JOIN。

SmartPerfetto 给用户直接提交的 SQL（raw SQL）和 Skill SQL 补模块依赖时，走的是两条路径：raw SQL 根据生成的 stdlib symbol index（标准库符号索引）分析依赖，按固定顺序补入 `INCLUDE PERFETTO MODULE ...;`；Skill 执行器则按 Skill 声明构造 include。自动补全只覆盖索引中已知的符号，symbol index 为空或语句识别不出来时，查询仍要显式写出 include。

查看 `QueryReviewV1` 时，要分清从 SQL 文本推断的信息和执行时观察到的信息。源表和过滤条件来自静态解析；输出列、耗时、行数和截断状态则可以对照执行结果。这里还记录了规则告警和自动补入的标准库模块。

v1.3.0 的解析器识别到 `WITH` 或嵌套 `SELECT` 时，会把解析出的表和过滤条件标为 `partial`。遇到 JOIN，它不把输出列归到某一张源表；遇到窗口函数，它不推演窗口内包含哪些行。这些限制记录在 `limitations` 中。`QueryReviewV1` 的用途固定为 `review_metadata_only`，只供辅助复核，诊断结论要另找依据。

完整的 Query Review 随 DataEnvelope 或 Artifact（保存下来的分析产物）进入报告。给模型的 compact projection（精简视图）不含可执行 SQL。要复查过滤条件就看完整的 Query Review；要核对某个数值，还得通过 `evidenceRefId` 找到原始结果。

诊断依据由独立的 Evidence Contract 表达。这里的 contract 是一组必填字段，用来规定结论怎样指回原始查询结果。

一个数值依据可以记录 `traceId`、轨迹角色（`current` 为当前轨迹，`reference` 为对照轨迹）、producer kind（数据生产方类型）、Skill 与 step、`queryHash`、`queryReviewId`、artifact、计划阶段，以及具体的 row selector（行定位条件）、column、actual value、单位和时间范围。claim（结论陈述）的支持等级分为 `verified`（依据完整）、`partial`、`inference`（推断）和 `unsupported`（无支持）。

例如报告写“主线程 Runnable 120 ms”，至少要能定位到相应的依据行和列。若再写“CPU 争用导致这 120 ms”，还需调度关系或其他依据支持因果判断。

<!-- gracker-diagram: ed14-04-query-metadata-evidence-and-claims -->
![查询结果、查询复核元数据与结论依据分别保存](../../assets/diagrams/ch14/ed14-04-query-metadata-evidence-and-claims.png)

图：`DataEnvelope` 区分有数据、无匹配和可选查询失败。`QueryReviewV1` 记录过滤条件和截断情况，解析不完整时标为 `partial`，只供复核。数值要通过 Evidence Contract 回查到具体 Trace、查询、行列和时间窗。即使能查到主线程处于 Runnable 状态达 120 ms，也还要核对调度关系，才能判断是否有 CPU 争用。

guardrail 覆盖的是规则里已经列出的风险，规则之外的正确性仍要靠人工判断。缺少 FrameTimeline、Binder、sched、GPU counter 或关键应用标记时，报告应列出缺失数据、降低支持等级，并给出补采配置；`empty` 同样要如实呈现，写成“系统没有问题”就失真了。

### 多 Trace 对比与性能回归判断

如果还要围绕同一问题改 SQL、换时间窗，我们就用原始轨迹对比（raw reference trace）。当前会话必须能访问两份原始 Trace。做版本回归、A/B、多候选比较或跨窗口复盘时，也可以选已保存的分析结果快照（analysis result snapshot），先对照标准化指标和依据。

<!-- gracker-diagram: ch14-04-32-two-comparisons -->
![原始对照与快照对照的两条路径](../../assets/diagrams/ch14/ch14-04-32-two-comparisons.png)

图：原始轨迹对比允许继续查询两份 Trace。快照对比默认读取已保存的指标和依据，能否回到原始 Trace 补算缺项，取决于创建对比时的请求参数。

在 v1.3.0 中，`POST /api/workspaces/:workspaceId/comparisons` 只有收到布尔值 `allowTraceBackfill: true` 才会尝试回填。省略该字段、传 `false` 或字符串 `"true"` 都不会触发回填。服务会跳过快照中已有的指标键，只为这次比较需要、快照里缺少且支持回填的键执行相应 SQL。

回填成功后，服务会把指标和依据引用写回快照。以后即使关闭回填，也可能读到上次补算的值。复核时看指标的 `source.type`：值为 `backfill` 时，再查 `source.sql` 和 `source.backfillRunId`。如果仍有缺项，先看比较结果里的 `matrix.missingMatrix`，不要把缺项当成零。

标准指标键覆盖这些类别：

- 启动：总耗时、首帧、`bindApplication`、Activity start、主线程 blocked；
- 滑动：平均 FPS（每秒帧数）、帧数、Jank（卡顿帧）数量与比例、帧时长 P50/P95/P99；
- CPU：主线程 Running/Runnable、大核占比、平均频率；
- 环境：trace 时长、设备型号、Android 版本和抓取配置摘要。

标准回填的范围更窄，只包含 `startup.total_ms`、`scrolling.avg_fps`、`scrolling.frame_count`、`scrolling.jank_count` 和 `scrolling.jank_rate_pct`。

回填的 `startup.total_ms` 是谁的启动耗时？v1.3.0 的取法是在整份 Trace 的 `android_startups` 里取最大的非 NULL `dur`，这是一个全局最大值，包名和场景窗口在这一步都还混在一起。滑动指标同样取全量：`actual_frame_timeline_slice` 中所有正时长记录都会计入，跨进程、跨 Layer、重复 token 和滑动窗口之外的时间也一并计入。所以这些回填值我们只能先当作全局候选，“目标应用启动耗时”或“某次滑动 FPS”这样的命名，要等校验之后才能用。正式回归要改用已校验身份、窗口和帧统计方式的 Skill/SQL，并在黄金轨迹上验证。

单独把启动回填 SQL 复制到新开的 Trace Processor 里，如果报 `no such table: android_startups`，先执行 `INCLUDE PERFETTO MODULE android.startup.startups;`。SmartPerfetto 把它列为优先加载的模块，独立查询时别指望它已经加载。缺表是执行失败，和表中没有启动记录要分开处理。

TTFD（Time to Full Display，完全显示耗时）、PSS（按共享比例分摊的内存）、Java/Native Heap、DMA-BUF（Linux 设备驱动间共享的缓冲区）、bitmap、RSS 和 swap 等指标可以由 Skill、SQL 或报告模板提供，不在 v1.3.0 的内置回填集合里。缺失字段要显示为 missing metric；按零值参与比较会制造假象。

<!-- gracker-diagram: ch14-04-33-global-backfill -->
![v1.3.0 默认回填是全局候选](../../assets/diagrams/ch14/ch14-04-33-global-backfill.png)

图：默认 SQL 未限制应用、Layer 和业务窗口，需验证后才可用于场景回归。 启动取全局最大 dur，帧统计可混入多进程、多 Layer 与 SF 行。

v1.3.0 的变化高亮同时使用相对阈值和按单位设置的绝对阈值。通用相对阈值为 5%；`ms` 为 5 ms，`fps` 为 1 fps，百分比为 1 个百分点，计数为 1，字节为 1 MiB，纳秒为 5,000,000 ns。规则比较绝对变化幅度和相对变化幅度，增加与减少都可能高亮。

具体到分支：当数值有效且 assessment 不是 `same/unknown` 时，时间、FPS、字节与纳秒指标需达到绝对阈值，并在相对变化有限时同时达到 5%；相对变化为 NULL 或非有限数时仅检查绝对阈值。百分比和计数满足绝对或相对幅度阈值之一即可。未匹配绝对单位时，有有限相对变化用 5%，否则用绝对变化幅度大于 `1e-9` 的兜底。

<!-- gracker-diagram: ch14-04-34-highlight-threshold -->
![变化高亮按单位选择判断分支](../../assets/diagrams/ch14/ch14-04-34-highlight-threshold.png)

图：有效变化先按单位检查绝对与相对阈值，再决定界面高亮。 这是 UI 变化规则，不是统计显著性检验；NULL 和 unknown 分支需保留。

这些规则只决定界面是否高亮；统计显著性检验和 26.4 节中的置信区间、样本量、实验设计是另一回事，需要时仍以后者为准。

例如，发现启动 P90 上升后，我们可以分别抽取改动前的 baseline（改动前基线）与改动后的 candidate（改动后候选版本）两份 trace，生成 snapshot，再比较启动阶段、主线程状态、Binder、I/O 和首帧提交记录。若设备、温控、编译状态或抓取配置不一致，先标注环境差异再比较；把不可比样本的变化直接解释为代码回归，容易得出错误结论。

### Provider Manager：模型服务与执行适配层

模型配置分三层，各管一段。Connection 保存前端要访问的 SmartPerfetto 后端地址与可选的后端 token。Provider profile 保存模型 endpoint（服务地址）、模型凭证、模型 ID、通信协议及 runtime 选择。runtime 决定由哪套智能体 SDK 或服务端适配器调用 SmartPerfetto 工具。

<!-- gracker-diagram: ch14-04-35-connection-provider-runtime -->
![后端连接、模型配置和执行适配层](../../assets/diagrams/ch14/ch14-04-35-connection-provider-runtime.png)

图：Connection、Provider profile 与 runtime 分别管理服务入口、模型与执行机制。 后端 token 与 provider key 授权对象不同，健康检查也需看实际 runtime。

| 配置项 | 作用 | 常见误解 |
| --- | --- | --- |
| Connection | 前端连接 SmartPerfetto 后端 | 把后端 token 当成模型 key |
| Provider profile | 配模型服务、模型 ID、协议类型 | 保存 profile 后忘记设为 active |
| active provider | 当前会话优先使用的 provider | 以为改 `.env` 会覆盖 active profile |
| env fallback | 脚本和服务端部署的默认凭证 | 只查 `.env`，不看 Provider Manager |
| runtime | 选择智能体 SDK / 服务端适配器 | provider 能对话就认定工具调用也一定可用 |

v1.3.0 注册了五种可用于正式运行的 runtime：

| runtime | 适配层 | 配置边界 |
| --- | --- | --- |
| `claude-agent-sdk` | Claude Agent SDK | 默认 runtime；支持 Anthropic、Bedrock、Vertex、DeepSeek 与兼容网关 |
| `openai-agents-sdk` | OpenAI Agents SDK | OpenAI、Ollama 与 OpenAI-compatible endpoint |
| `pi-agent-core` | Pi Agent Core | 仅 custom provider；禁用项目发现和 shell/file tools |
| `opencode` | 隔离的 OpenCode server / SDK | 仅 custom provider；不读取用户本机 OpenCode 项目状态 |
| `qoder-agent-sdk` | Qoder Agent SDK / `qodercli` | custom provider 或显式 env；SDK 为可选依赖 |

Qoder SDK 不随默认 Docker、portable 或 npm 安装提供，启用前我们要审阅它的独立条款，并显式安装 optional peer（可选的同级依赖）依赖。Pi、OpenCode、Qoder 在 SmartPerfetto 里拿到的只是按请求生成的分析工具，和通用编程助手的文件、shell 或网络权限是两回事。

新建 session 时，系统依次检查请求指定的 `providerId`、Provider Manager 当前 active provider、`SMARTPERFETTO_AGENT_RUNTIME`，最后回到默认的 `claude-agent-sdk`。请求明确指定的 provider 不存在时会 fail-fast，即立即返回明确错误。这段顺序针对未传 `runtimeOverride`、未显式传 `providerId: null`、未启用 experimental runtime 的常规新请求；选择器对这些显式选项另有分支。

恢复历史 session 时，系统使用会话中保存的 provider/runtime：已保存的 provider 仍优先，env/default session 的 `runtimeOverride` 优先于当前环境变量，后来切换的 active provider 影响不到旧会话。已绑定的 provider 被删除时会立即报错并明确提示，避免静默改用另一个 provider。

v1.3.0 的会话快照还有一个缺口。常规 runtime 选择器已经接受 `qoder-agent-sdk`，但 `providerSnapshot.ts` 解析纯环境变量配置时只列出 Claude、OpenAI、Pi 和 OpenCode。只设置 `SMARTPERFETTO_AGENT_RUNTIME=qoder-agent-sdk` 时，新会话可以进入 Qoder，env/default 会话快照却证明不了 Qoder 身份已被正确保存。这个限制不影响显式 provider 的存在性检查；我们恢复这类 Qoder session 前，应先在已修复版本上做回归，或重新创建 session。

<!-- gracker-diagram: ed14-04-new-versus-resumed-session-identity -->
![新建会话按当前优先级选择，恢复会话按保存身份](../../assets/diagrams/ch14/ed14-04-new-versus-resumed-session-identity.png)

图：新会话按请求和当前配置选择运行环境，恢复会话先查它自己的快照。v1.3.0 仅用环境变量选择 Qoder 时，快照可能没有保存正确的身份。

公开的 `GET /health` 只返回存活状态和版本。要查服务当前的默认配置，用有 `runtime:manage` 权限的身份请求 `GET /api/runtime-health`，查看 `aiEngine` 下的 `runtime`、`model` 和 `credentialSource`。这个接口调用选择器时没有传入会话的 `providerId` 或 `runtimeOverride`，所以它反映的只是服务当前的默认配置，证明不了某个历史会话实际用了哪个模型。

### 运行分发、权限与隐私

我们应按维护责任选择运行方式。服务端部署适合用 Docker。三平台 portable（免安装便携版）自带 Node.js 24、后端、预构建前端和固定的 trace processor。维护 Skill、strategy 与后端则适合从源码运行。npm CLI 提供 `smp` / `smartperfetto`，复用同一套 runtime、MCP（Model Context Protocol）工具、报告和 session snapshot，但不启动 Web UI。批处理、CI 或内部服务可以使用 CLI / API / MCP。

部署者设置 `SMARTPERFETTO_API_KEY` 后，受保护 API 要携带相应凭证；企业用户还可以使用带角色与 scope（权限范围）的持久 API key。后端 API key 保护的是 SmartPerfetto 服务入口，provider key 授权的是模型服务，各管各的。我们把服务暴露到非可信网络时，还要限制上传大小、代理超时、报告下载与管理接口。

trace 可能含有进程名、线程名、业务路径、URL 片段、用户操作节奏、设备信息与 slice 参数。上传给 provider 的内容片段、Result ID、HTML 报告、日志、workspace（隔离的工作空间）分享和过期清理都应按敏感数据管理。

私有源码与外部知识源只有在本次请求明确选择、scope 与授权校验通过后才进入 runtime，不会自动提供给普通 trace 会话。使用 `provider_send` 时还要同时具备“该来源允许发送给 provider”和“本次运行允许发送”两项许可。

<!-- gracker-diagram: ch14-04-38-private-context-permission -->
![私有上下文按本次请求与许可进入 runtime](../../assets/diagrams/ch14/ch14-04-38-private-context-permission.png)

图：显式选择、scope 与许可共同限制私有材料的检索和外发。 背景知识与当前 Trace 的依据要分开。授权变化应使旧私有会话失效。

SmartPerfetto 只能分析调用方有权提供的 trace。Perfetto SDK 或 AndroidX Tracing 可以增加应用内事件，但不会赋予应用读取整机 ftrace、其他进程或系统服务内部数据的权限。系统级采集仍受 Manifest 中的 `profileable` / `debuggable` 属性、adb、ProfilingManager、系统签名权限和设备策略约束，参见 14.12 与 26.6 节。

### SmartPerfetto 与其他工具的分工

我们把前面这些工具放在一起，各自的位置就清楚了。Perfetto UI 提供时间轴观察和人工验证，`trace_processor_shell` 执行结果可重复的查询，Perfetto SDK 把应用事件写入 trace，ProfilingManager 提供受平台控制的 profiling 请求，APM（Application Performance Monitoring，应用性能监控）平台统计长期趋势。SmartPerfetto 位于解析器和团队调查流程之间，负责调用查询、汇集依据、生成报告与比较结果。

| 工具 | 更适合的问题 | 产物 |
| --- | --- | --- |
| Perfetto UI | 手工观察时间轴、验证某段事件关系 | 截图、选区、手动 SQL |
| `trace_processor_shell` | 批量查询、可重复 SQL、CI 检查 | CSV / SQL 输出 |
| SmartPerfetto | 开放式 trace 调查、证据报告、多 trace 对比 | Result ID、报告、Skill 表格 |
| Perfetto SDK / AndroidX Tracing | 把应用内部阶段写进 trace | 自定义 slice、counter、data source |
| ProfilingManager | Android 15（API 35）起可请求性能分析，受频率限制，不保证每次都有结果 | 返回给应用的结果经过脱敏，只包含请求进程的具体信息 |
| APM 平台 | 长期线上趋势、分位值、告警 | 指标、事件、抽样现场 |

开发期可以分析单条 trace，专项排障可以积累 Skill 与模板，灰度回归可以把异常样本与 baseline snapshot 比较。分析助手给出的因果判断，我们最终仍要回到 Perfetto UI 或 SQL 结果复核。涉及渲染链时，还要按 App、BufferQueue、SurfaceFlinger、HWC（Hardware Composer，硬件合成器）和显示设备五段组织材料、逐段判断。一个长 slice 代替不了整条链。

### Skill 质量评估与回归测试

Skill 进入团队流程后，我们就要按可执行代码来维护它。最小测试集包含固定 trace、固定参数、输出列校验、空结果与可选错误分支、引用依据的校验，再加上 SQL smoke test（确认基本路径可运行的快速测试）和 golden report（用于逐次比较的基准报告）。Perfetto schema、stdlib、设备数据源与厂商实现都会变化，只检查 YAML 能否解析是不够的。

测试可以分为四层：

1. SQL 在固定 trace 上能够执行；
2. DataEnvelope 的列、单位、layer（展示层）与 level（详细程度）及执行状态符合 contract；
3. 关键指标与 golden 基准处于允许误差内；
4. 报告中的 evidence anchor 能返回表格行列，claim support 没有把 `partial` 升级成 `verified`。

启动、滑动、ANR、Binder、I/O、内存和功耗场景，我们都要准备成功样本与缺字段样本。缺字段样本用于验证降级路径，例如缺少 FrameTimeline 时，帧级结论必须标为不完整。SmartPerfetto 固定 trace processor 版本后，仍要在 canonical trace（团队指定的标准测试 trace）上做回归；升级 v57.2 之后的版本时，还要重新核对 schema、stdlib symbol index、标准指标和 golden 输出。

14.7 的 SQL 查询条件、单位与 Jank/CUJ 查询，14.11 的调查协议，以及 26.4 的回归判定可以转为 Skill contract。contract 应声明输入、输出、单位、依据的解释、适用版本、缺失数据分支和人工复核入口。

### 企业内部 Trace 分析平台接入清单

企业接入前，我们先要确定 trace 存储、留存周期、报告可见范围、provider 凭证归属、模型请求出网策略、脱敏规则和审计范围。tenant 表示租户，workspace 表示租户内隔离的工作空间。表中的项目应落实到部署配置、权限测试和删除演练，写进文档只是第一步。

| 维度 | 建议检查项 |
| --- | --- |
| 多租户 | tenant / workspace 隔离、跨组报告分享审批 |
| Provider 隔离 | 每个租户单独 profile、独立 token、独立用量审计 |
| Trace 留存 | 上传大小限制、过期清理、敏感样本删除流程 |
| 报告权限 | Result ID 可见性、HTML report 分享范围、导出水印 |
| 审计 | 上传、分析、查看、分享、删除和 provider 修改记录 |
| 脱敏 | 包名、URL、账号、地理位置、业务参数、截图附件 |
| 回归 | 固定 trace 集合、Skill golden 基准、发布前 smoke test |

我们的权限测试要覆盖同租户不同 workspace、不同 tenant、资源 owner（所有者）、过期数据和被删除 provider。能查看报告，未必同时有权查看原始 trace；两类资源应各自执行授权检查并保留审计记录。

### SmartPerfetto 与技术知识库联动

技术知识库保存机制解释、对应的源码版本和调查顺序，SmartPerfetto 在具体 trace 上执行查询并留下依据。输入参数、SQL、输出列、单位和失败分支等稳定规则适合转换为 Skill；依赖机型、版本或上下文判断的内容更适合放在 strategy 或机制说明中。

一种可执行的维护方法是：我们从章节选定一个可观察问题，编写 Skill，在固定 trace 上运行，检查报告里的依据是否成立，再把缺字段、厂商差异和误诊条件补回章节。章节修订后还要判断 Skill contract 是否需要同步修改，从而保持“机制说明—可执行查询—真实样本”三者一致。

<!-- gracker-diagram: ed14-04-versioned-semantic-regression-loop -->
![机制章节、可执行规则与固定样本组成回归循环](../../assets/diagrams/ch14/ed14-04-versioned-semantic-regression-loop.png)

图：把工具版本、采集配置、查询、指标规格、宏和门禁策略一起保存。固定 Trace 的清单还要记下来源、系统版本、使用许可和预期结果。改动查询或升级工具后，用相同参数重跑代表性样本、空轨迹和缺字段样本，核对时间窗、连接键、单位、结果状态和依据行列。数值落在允许误差内，也要检查报告有没有把 `partial` 写成 `verified`。遇到失效条件，把它补回章节和 Skill。

### 企业版迁移与 404 排查

SmartPerfetto 的企业迁移阶段决定 trace metadata（文件路径、归属和访问范围等元数据）从文件系统还是数据库读取。v1.3.0 的状态如下：

| 阶段 | metadata 读取来源 | 写文件系统 | 写数据库 | 回退方式 |
| --- | --- | --- | --- | --- |
| `legacy` | filesystem | 是 | 否 | 关闭企业模式 |
| `dual-write` | filesystem | 是 | 是 | 停止企业模式，文件系统仍是读取来源；清理数据库副本前先核对备份 |
| `cutover` | DB | 否 | 是 | 恢复切换前已验证的文件系统与 DB 快照 |
| `retired` | DB | 否 | 是 | 恢复退役前快照；不承诺反向转换 |

企业功能关闭时走 `legacy`。开启后，如果 `SMARTPERFETTO_ENTERPRISE_MIGRATION_PHASE` 未设置或为空白，默认走 `dual-write`。选择 `cutover` 时，还要设置 `SMARTPERFETTO_ENTERPRISE_CUTOVER_CONFIRMED=true`。v1.3.0 也接受 `1`、`yes` 和 `on`，解析时会去掉首尾空白并转成小写。缺少确认或值不合法时，`resolveEnterpriseMigrationPlan()` 会抛出异常。

确认开关只表示运维人员同意切换，数据一致性要靠切换前的准备来保证。运维人员应在设置确认开关前完成 filesystem 与 DB 的 reconciliation（逐项比对并处理不一致记录），并验证可用于恢复的快照。

排查时，在服务实际使用的环境里查看这两个开关。工单里只贴这两项，不要导出包含数据库口令和模型凭证的整份环境变量。

```bash
printf 'phase=%s\n' "${SMARTPERFETTO_ENTERPRISE_MIGRATION_PHASE:-<unset>}"
printf 'cutover_confirmed=%s\n' "${SMARTPERFETTO_ENTERPRISE_CUTOVER_CONFIRMED:-<unset>}"
```

这两行看不出企业功能是否已开启。第一行是 `<unset>` 时，要先核对企业功能开关，才能区分 `legacy` 和 `dual-write`。

进入 `cutover` 或 `retired` 后，`readTraceMetadataForContext()` 从请求上下文（`RequestContext`）取出租户和工作空间，按 `tenant_id`、`workspace_id` 和 Trace ID 查询 `trace_assets`。记录不存在、已经过期或当前身份没有 `trace:read` 权限时，这个函数返回 `null`，不会回旧文件系统查找。

这里有个容易误读的函数名：`isTraceMetadataOwnedByContext()` 调用的是 `canReadTraceResource()`。读取要求租户、工作空间匹配并有读权限，不要求当前用户就是上传者。删除权限则分为 `trace:delete_any` 和 `trace:delete_own`，只有后者需要核对所有者。遇到缺失记录，不要绕过数据库改读旧文件，这样既可能跳过访问控制，也会掩盖迁移遗漏。

遇到切换后的 404，我们可以按以下顺序排查：

1. 确认生效阶段、enterprise feature flag（企业功能开关）与 cutover confirmation；
2. 用请求里的租户、工作空间和 Trace ID 核对 `trace_assets`，检查 `expires_at` 是否已过期；
3. 检查记录中的 `local_path`、文件搬运结果和服务进程访问权限；
4. 检查 SSO（Single Sign-On，单点登录）映射、API key scope 与基于角色的访问控制（RBAC），区分“记录缺失”和“当前用户不可见”；
5. 对照切换前 dry-run fingerprint（试运行结果摘要）、snapshot manifest（快照内容清单）与数据库表计数；
6. 若切换数据不完整，停止写入，按项目提供的 snapshot restore 流程恢复文件系统和 SQLite 快照，再重新处理 reconciliation 中发现的不一致记录。

把环境变量改回 `dual-write`，并不会让 DB 数据自动写回文件系统：源码明确说明 dual-write 没有实现 reverse importer（从数据库反向导回文件系统的工具）。快照恢复会覆盖目标文件或目录，必须在维护窗口内由部署负责人执行，并在恢复前保留现场副本。

以打开 Trace 的 `/:id/viewer` 路由为例，服务先检查 `trace:read`，再查元数据。前置权限检查不通过会返回 403；通过后如果元数据查询返回 `null`，才会走到这里的 `404 Trace not found`。只看 404 就去改文件权限，可能漏掉工作空间不匹配或记录已过期。

404 率、trace 访问成功率和数据库延迟的阈值应由团队按 SLO（Service Level Objective，服务等级目标）与流量设定，不要把其他部署的阈值直接当成通用目标。迁移监控还应包含 reconciliation 失败数、snapshot 完整性、按 scope 查询时未命中的原因分类，以及恢复演练结果。

### 复核准则

我们使用 SmartPerfetto 时，可以用四个问题约束分析质量：

1. 报告中的关键数值能否回到依据的行列和 trace 身份？
2. 因果结论的支持等级是否与调度、时间关系或跨层依据相符？
3. 多 trace 指标是否使用相同查询条件、单位和采集环境，并明确缺失字段？
4. provider、runtime、私有上下文与企业存储是否都在当前部署的权限范围内？

有一项答不上来，就先补依据，暂不下结论。SmartPerfetto 可以减少重复查询和报告整理，但 Android 机制判断、Perfetto UI 人工核验和可重复的实验设计，最终仍要由人来完成。

## 小结

Perfetto 自动化要从一条可复用 SQL 开始，再逐步扩展到 Trace Summary、批处理、CI 回归和团队分析平台。扩展过程中，每个数值都要保留 trace 身份、查询、单位、样本数和工具版本。结论能有多少依据，由 trace 本身决定；分析助手、provider 或企业存储只是执行与治理层，trace 缺字段、缺因果链时，它们也补不出新的依据。

## 参考资料

- [Android 17 `external/perfetto` 源码](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/)
- [Android 17 `Trace.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Trace.java)
- [Android 17 `libcutils` ATrace 接口](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/libcutils/include/cutils/trace.h)
- [Trace Summarization](https://perfetto.dev/docs/analysis/trace-summary)
- [旧版 Trace-based Metrics](https://perfetto.dev/docs/analysis/metrics)
- [Android 17 `TraceSummary` 输出消息定义](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/trace_summary/file.proto)
- [Perfetto v57.2 线程表与 `is_idle` 定义](https://github.com/google/perfetto/blob/v57.2/src/trace_processor/tables/metadata_tables.py)
- [PerfettoSQL 语法](https://perfetto.dev/docs/analysis/perfetto-sql-syntax)
- [Trace Processor Python API](https://perfetto.dev/docs/analysis/trace-processor-python)
- [Batch Trace Processor](https://perfetto.dev/docs/analysis/batch-trace-processor)
- [Perfetto UI 命令与宏](https://perfetto.dev/docs/visualization/ui-automation)
- [稳定 UI 自动化命令参考](https://perfetto.dev/docs/visualization/commands-automation-reference)
- [Perfetto 扩展服务器](https://perfetto.dev/docs/visualization/extension-servers)
- [Perfetto Tracing SDK](https://perfetto.dev/docs/instrumentation/tracing-sdk)
- [Android ATrace 埋点](https://perfetto.dev/docs/getting-started/atrace)
- [Android NDK Tracing API](https://developer.android.com/ndk/reference/group/tracing)
- [Macrobenchmark 持续集成](https://developer.android.com/topic/performance/benchmarking/benchmarking-in-ci)
- [Android 性能测量与 Trace Point 开销建议](https://developer.android.com/topic/performance/measuring-performance)

- [SmartPerfetto v1.3.0 核对提交](https://github.com/Gracker/SmartPerfetto/tree/24eba544cebf231524294aa50def33ee0e267c9e)
- [Perfetto v57.2 host 工具固定配置](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/scripts/trace-processor-pin.env)
- [模型运行时架构](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/docs/architecture/agent-runtime.md)
- [runtime 选择与 snapshot override 顺序](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/agentRuntime/runtimeSelection.ts)
- [v1.3.0 provider/runtime 快照解析](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/providerManager/providerSnapshot.ts)
- [私有分析上下文](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/docs/architecture/private-analysis-context.md)
- [DataEnvelope、Query Review 与 Analysis Receipt](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/docs/DATA_CONTRACT_DESIGN.md)
- [raw SQL stdlib include 注入](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/agentv3/sqlIncludeInjector.ts)
- [Evidence Contract 类型定义](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/types/evidenceContract.ts)
- [标准对比指标](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/types/multiTraceComparison.ts)
- [标准指标回填范围](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/standardMetricBackfillService.ts)
- [显著变化阈值](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/comparisonSignificance.ts)
- [企业迁移状态机与快照恢复](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/enterpriseMigration.ts)
- [企业 trace metadata 的 scoped 读取](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/traceMetadataStore.ts)

- [内存区间与 NULL 约定](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/linux/memory/process.sql)
- [UI 宏顺序执行与异常传播](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/ui/src/core/command_manager.ts)
- [Python v57.2 包内原生工具清单](https://github.com/google/perfetto/blob/v57.2/python/perfetto/prebuilts/manifests/trace_processor_shell.py)
- [Python 批处理实例生命周期](https://github.com/google/perfetto/blob/v57.2/python/perfetto/batch_trace_processor/api.py)
- [Android 17 加权聚合的 SQL 生成逻辑](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/generator/structured_query_generator.cc)
- [Structured Query 的过滤条件](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/perfetto_sql/structured_query.proto)
- [Android 17 `TraceMetrics` 扩展号段](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/metrics/metrics.proto)
- [Perfetto v57.2 `TraceMetrics` 扩展号段](https://github.com/google/perfetto/blob/v57.2/protos/perfetto/metrics/metrics.proto)
- [本地 Trace 的 `_path` 来源列](https://github.com/google/perfetto/blob/v57.2/python/perfetto/trace_uri_resolver/path.py)
- [Python 0.57.2 的 HTTP 请求与响应读取](https://github.com/google/perfetto/blob/v57.2/python/perfetto/trace_processor/http.py)
- [v57.2 服务端 HTTP 路由](https://github.com/google/perfetto/blob/v57.2/src/trace_processor/rpc/httpd.cc)
- [v57.2 UI 的状态探测与 WebSocket 连接](https://github.com/google/perfetto/blob/v57.2/ui/src/trace_processor/http_rpc_engine.ts)
- [API 28 公开接口](https://android.googlesource.com/platform/prebuilts/sdk/+/android-17.0.0_r1/28/public/api/android.txt)
- [API 29 公开接口](https://android.googlesource.com/platform/prebuilts/sdk/+/android-17.0.0_r1/29/public/api/android.txt)
- [Android 采集服务与设备端配置格式](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/learning-more/android.md)
- [SmartPerfetto v1.16.2 发布记录](https://github.com/Gracker/SmartPerfetto/releases/tag/v1.16.2)
- [Android 17 `Trace` 名称处理](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_os_Trace.cpp)
- [Android 17 NDK 追踪接口](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/include/android/trace.h)
- [Android 17 `ExtensionDescriptor` 解析](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/importers/proto/proto_trace_reader.cc)
- [Android 17 扩展设计与限制](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/docs/design-docs/extensions.md)
- [Perfetto v57.2 的 TrackEvent 强类型扩展](https://github.com/google/perfetto/blob/v57.2/docs/instrumentation/extensions.md)
- [Perfetto v57.2 的宏迁移说明](https://github.com/google/perfetto/blob/v57.2/docs/visualization/ui-automation.md)
- [Perfetto v57.2 的 UI 命令执行顺序](https://github.com/google/perfetto/blob/v57.2/ui/src/core/command_manager.ts)
- [Macrobenchmark 配置与错误处理](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [AndroidX Benchmark 标量和采样结果结构](https://android.googlesource.com/platform/frameworks/support/+/186a547242af3a9298ad5af40f988293edf2d8ce/benchmark/benchmark-common/src/main/java/androidx/benchmark/json/BenchmarkData.kt)
- [R8 对无副作用方法的处理](https://developer.android.com/topic/performance/app-optimization/additional-rule-types)
- [Android 17 `ProfilingManager` 请求限制](https://android.googlesource.com/platform/packages/modules/Profiling/+/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java)
- [SmartPerfetto 创建对比与回填开关](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/routes/comparisonRoutes.ts)
- [快照指标与依据写回](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/analysisResultSnapshotStore.ts)
- [查询静态解析的范围](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/queryReview/sqlReviewIntrospector.ts)
- [服务端默认运行配置诊断](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/agentRuntime/runtimeHealth.ts)
- [路由及诊断权限](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/index.ts)
- [企业存储按工作空间查询](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/enterpriseRepository.ts)
- [Trace 读取和删除的权限判断](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/services/rbac.ts)
- [Trace 查看接口的权限与 404](https://github.com/Gracker/SmartPerfetto/blob/24eba544cebf231524294aa50def33ee0e267c9e/backend/src/routes/simpleTraceRoutes.ts)
