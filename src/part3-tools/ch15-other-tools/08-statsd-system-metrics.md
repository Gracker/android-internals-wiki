---
title: statsd 与系统级指标采集
chapter: '15.8'
section: '15.8'
status: finalized
applicable_versions: Android 11 (API 30) - Android 17 (API 37)
last_verified: 2026-12-30
last_source_verified_at: 2026-12-30
last_idle_audit_at: 2026-12-22
last_rework_at: 2026-12-30
last_verified_against: AOSP android-17.0.0_r1 StatsD, framework writers and pullers, atom and report schemas; android17-6.18-2026-06_r6 io_uring tree; official Statsd, Tradefed ConfigUtil, adb, ANR and Battery Historian docs; host protoc round trips for StatsdConfig and a synthetic ConfigMetricsReportList, no device test
confidence: medium
sources:
- type: official
  path: https://source.android.com/docs/core/ota/modular-system/statsd
- type: aosp
  path: packages/modules/StatsD/statsd/src/StatsService.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/main.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/statsd_config.proto
- type: aosp
  path: packages/modules/StatsD/statsd/src/packages/LogSourceHandler.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/matchers/matcher_util.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/metrics/MetricsManager.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/StatsLogProcessor.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/metrics/EventMetricProducer.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/metrics/GaugeMetricProducer.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/stats_log.proto
- type: aosp
  path: packages/modules/StatsD/statsd/src/storage/StorageManager.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/guardrail/stats_log_enums.proto
- type: aosp
  path: packages/modules/StatsD/statsd/src/guardrail/StatsdStats.cpp
- type: aosp
  path: packages/modules/StatsD/statsd/src/stats_log_util.cpp
- type: aosp
  path: packages/modules/StatsD/lib/libstatssocket/statsd_writer.cpp
- type: aosp
  path: packages/modules/StatsD/lib/libstatssocket/stats_buffer_writer.cpp
- type: aosp
  path: packages/modules/StatsD/lib/libstatssocket/stats_buffer_writer_queue.cpp
- type: aosp
  path: packages/modules/StatsD/framework/java/android/app/StatsManager.java
- type: aosp
  path: packages/modules/StatsD/service/java/com/android/server/stats/StatsManagerService.java
- type: aosp
  path: packages/modules/StatsD/service/java/com/android/server/stats/StatsCompanionService.java
- type: aosp
  path: frameworks/proto_logging/stats/atoms.proto
- type: aosp
  path: frameworks/proto_logging/stats/atoms/uprobestats/uprobestats_extension_atoms.proto
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ProcessErrorStateRecord.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/StackTracesDumpHelper.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/LmkdStatsReporter.java
- type: aosp
  path: system/memory/lmkd/lmkd.cpp
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/stats/pull/StatsPullAtomService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/ActivityMetricsLogger.java
- type: kernel
  path: android17-6.18-2026-06_r6/io_uring/
- type: official
  path: https://source.android.com/reference/tradefed/com/android/tradefed/util/statsd/ConfigUtil
- type: official
  path: https://developer.android.com/tools/adb
- type: official
  path: https://developer.android.com/topic/performance/vitals/anr
- type: official
  path: https://developer.android.com/topic/performance/power/battery-historian
tags:
- statsd
- observability
- perfetto
- tools
related_chapters:
- '14.6'
- '14.7'
- '15.16'
- '16.3'
- '26.1'
---

# statsd 与系统级指标采集

Android 平台的系统级指标，除了 Perfetto Trace 还有一条独立通道：平台会把 ANR（Application Not Responding，应用无响应）、LMK（low memory kill，低内存杀进程）、JobScheduler 状态、启动、功耗和网络统计等信号写成 atom；atom 是由 Protocol Buffers（protobuf）schema（数据结构定义）描述的结构化事件或状态记录。statsd 再按配置把 atom 聚合成 metric（指标）报告。

线上排查 ANR，手里的 Trace 没覆盖出问题的那段时间，怎么办？如果当时的配置收集了 ANR 明细，我们可以先查 statsd 报告里的进程和原因，再对照 logcat 和 dumpsys（输出系统服务当前状态的命令）。没查到，先别排除 ANR。即使 statsd 记下了这条事件，上一次读取报告时也可能已经把它清掉了。

## statsd 适合回答什么问题

statsd 是 Android 平台的指标守护进程。AOSP 模块文档介绍了两个服务：后台运行的 native（C++）服务 statsd，以及运行在 `system_server`（Android 核心 Java 进程）中的 Java 服务 `StatsCompanionService`。

该模块以 APEX（可独立更新的系统组件容器）形式发布，模块名为 `com.android.os.statsd`，Android 11 及以上设备可用；Android 12 起，StatsD 相关源码从 `frameworks/base/cmds/StatsD`、`frameworks/base/apex/StatsD` 和 `system/core/libstats` 迁移到 `packages/modules/StatsD`。

要看主线程什么时候被调度、前后发生了哪些内核事件，我们查覆盖这段时间的 Perfetto Trace。要看报告里记了多少次 ANR，按 UID、包名或状态切分后分布如何，我们查 statsd 的配置和报告。UID 是 Android 用来标识应用身份的数字，同一应用的多个进程通常共享 UID。

Statsd 模块可以独立于系统版本更新。下面的源码路径、命令行为和报告格式以 Android 17（`android-17.0.0_r1`）为准，排查其他构建时还要核对设备上的模块版本。

几个组件的分工如下：

| 组件 | 位置 | 职责 | 排障时提供的信息 |
| --- | --- | --- | --- |
| <code>statsd</code> | <code>packages/<wbr>modules/<wbr>Stats<wbr>D/<wbr>statsd/<wbr>src/<wbr></code> | 接收 atom、维护配置、聚合 metric、生成报告 | 事件计数、状态持续时间、拉取样本、异常触发 |
| <code>Stats<wbr>Manager</code> / <code>Stats<wbr>Manager<wbr>Service</code> | <code>packages/<wbr>modules/<wbr>Stats<wbr>D/<wbr>framework/<wbr>java/<wbr>android/<wbr>app/<wbr>Stats<wbr>Manager.<wbr>java</code>、<code>packages/<wbr>modules/<wbr>Stats<wbr>D/<wbr>service/<wbr>java/<wbr>com/<wbr>android/<wbr>server/<wbr>stats/<wbr>Stats<wbr>Manager<wbr>Service.<wbr>java</code> | 管理特权客户端的配置、报告、query、pull atom callback 注册和权限检查 | 配置是否注册、报告/query 是否允许读取、statsd 重启后是否重新注册客户端回调 |
| <code>Stats<wbr>Companion<wbr>Service</code> | <code>packages/<wbr>modules/<wbr>Stats<wbr>D/<wbr>service/<wbr>java/<wbr>com/<wbr>android/<wbr>server/<wbr>stats/<wbr></code>，历史路径在 <code>frameworks/<wbr>base/<wbr>services/<wbr>core/<wbr>java/<wbr>com/<wbr>android/<wbr>server/<wbr>stats/<wbr></code> | 作为 <code>system_<wbr>server</code> 内的辅助服务，处理 alarm（包括 pull 定时通知）、UID 映射和 statsd ready 通知；实际 pull 数据由注册的 callback 提供 | 定时通知、UID 映射、ready / death 与系统服务侧状态 |
| <code>Stats<wbr>Log</code> / <code>Framework<wbr>Stats<wbr>Log</code> | 通用写入封装 / 由 proto 生成的框架日志 API | 平台代码写入 pushed atom（由事件记录方主动发送的 atom） | 某个系统事件发生的事实和字段 |
| <code>atoms.<wbr>proto</code> | <code>frameworks/<wbr>proto_<wbr>logging/<wbr>stats/<wbr>atoms.<wbr>proto</code> | 用 Protocol Buffers schema 定义 atom ID、字段和 pushed / pulled 分类 | 字段含义、版本差异、模块归属 |
| <code>statsd_<wbr>config.<wbr>proto</code> | <code>packages/<wbr>modules/<wbr>Stats<wbr>D/<wbr>statsd/<wbr>src/<wbr>statsd_<wbr>config.<wbr>proto</code> | 定义 metric、matcher（匹配规则）、predicate（条件区间）、alert 等配置 | 采集什么、按什么条件聚合、何时上报 |

表格列的是静态职责，我们把它串成数据流来看：配置和查询经 `system_server`，事件写入走专用 socket。先看 statsd 重启这条路径：`StatsCompanionService` 发出就绪通知，`StatsManagerService` 负责把已保存的客户端回调等重新注册到 statsd。

具体到 pulled atom，数据由已注册的 pull callback 提供。例如 `system_server` 中的 `StatsPullAtomService` 会在系统服务就绪等阶段调用 `StatsManager.setPullAtomCallback()` 注册 CPU、内存等数据源；`StatsCompanionService` 的 pulling alarm 到点后只负责提醒 native statsd 该拉取了，真正读数据的还是各个已注册的 callback。

Java 客户端这边，通过 `StatsManager` 调用 `system_server` 中的 `StatsManagerService`，后者按入口检查权限，再通过 `IStatsd` 的 Binder（Android 跨进程调用机制）接口与 native statsd 通信。版本要求上，普通报告和受限指标要分开看：Statsd 模块从 Android 11 起可用，受限指标的 `query()` 和变更通知接口则要求 Android 14（API 34）及以上。

<!-- gracker-diagram: ch15-08-01-three-paths -->
![配置、pushed atom 与 pulled atom 的三条路径](../../assets/diagrams/ch15/ch15-08-01-three-paths.png)

图：配置和查询经权限检查与 Binder，pushed atom 经专用 socket，pulled atom 由已注册 callback 返回。StatsCompanionService 提供 alarm、UID 和 ready 桥接；事件和 pull 数据走的是各自的路径。

就绪通知具体是这样传递的：`StatsCompanionService.statsdReady()` 通过内部的 `sayHiToStatsd()` 调用 `StatsManagerService.statsdReady(IStatsd)`，后者再用自己的 `sayHiToStatsd(IStatsd)` 向新进程重新注册五类客户端入口：pull callback、data-fetch operation、active-config-changed operation、broadcast subscriber、restricted-metrics-changed operation。这些 operation 和 subscriber 通过 `PendingIntent` 通知客户端。

我们以 `registerAllPullers()` 为例：它先在锁内复制 puller（提供 pulled atom 的数据源回调）列表，再释放锁，逐个通过 Binder 注册，最后调用 `allPullersFromBootRegistered()`。这样就不用在跨进程调用期间一直持锁。

这条路径恢复的只是客户端注册。配置走的是另一条路：`StatsdConfig` 由 native `ConfigManager` 保存，`Startup()` 时从磁盘读回，`StatsManagerService` 这边并没有可供重放的配置副本。即使注册和配置都恢复了，metric 数据也要看崩溃前持久化了多少，尚未持久化的部分仍可能不完整。

pushed atom 的写入走的是第三条路，同样绕开 `StatsCompanionService`。生成的 `FrameworkStatsLog` 构造 `StatsEvent`，通过 `StatsLog.write()`、JNI 和 socket 写入库 `libstatssocket` 发送；到了 `statsd_writer.cpp` 这一层，它创建 non-blocking Unix datagram socket（不会等待缓冲区腾空的 Unix 数据报套接字），连接 `/dev/socket/statsdw`，再用 `writev()` 一次写入多个内存片段。socket 上跑的 payload 是 stats event 编码，顶层 `Atom` protobuf 则留在 schema 与报告生成的环节，两种格式各管各的层。

statsd 过载时，发送端的 `writev()` 可能报 `EAGAIN`（暂时写不进去），不会阻塞等待。这条记录就丢了吗？

Android 17 的 `libstatssocket` 用 `should_write_via_queue()` 选择发送路径。直接写 socket 时，遇到 `EAGAIN` 就记一次丢失。如果事件已进入发送队列，工作线程会重试，只有最后一次尝试也失败才记一次丢失。后续写入时，发送端会尝试把 drop 计数报给 statsd。

接收端这边，Android 17 的 native `main.cpp` 新增了一个带 API 37 门槛的分支：io_uring listener。`io_uring` 是 Linux 的异步 I/O 接口。feature flag（运行时功能开关）开启且 `IOUringSocketHandler::IsIouringSupported()` 检测通过时，statsd 使用 `StatsSocketListenerIoUring` 监听 socket，其余情况仍使用 `StatsSocketListener`；即使入口选了 io_uring，后续初始化或 buffer 注册等失败时也会回退到原 listener。

两条接收路径在解析层汇合，共用同一套消息解析与 `LogEventQueue`。这个队列上限为 50000 条，空间按需分配，满时拒绝新事件并记录 overflow，是一个有界缓冲。读取和消费在时间上也是错开的：socket 会尽早开始读取，消费线程则要等 `StatsService::Startup()` 初始化配置后才启动。所以一个事件被接收、入队，在我们看来只是走完采集这段路，能否进入 metric 报告还要看后面的筛选与聚合。

io_uring 对应的 Android 17 common kernel tag `android17-6.18-2026-06_r6` 包含 `io_uring/` 实现。设备实际走哪条 listener，仍由平台 flag、运行时检测和产品配置共同决定。

<!-- gracker-diagram: ch15-08-03-socket-queue-pressure -->
![io_uring 的条件、回退与有界队列](../../assets/diagrams/ch15/ch15-08-03-socket-queue-pressure.png)

图：接收端在 API、flag 与支持检测后选择 listener，io_uring 初始化失败仍可回退；两条路径共用有界队列。发送端 EAGAIN 和接收队列满都可能丢事件。入队只是走完采集这段路，报告还要看后面的筛选与聚合；内核目录存在，设备是否启用仍由平台 flag、运行时检测和产品配置共同决定。

回到 atom 本身。AOSP 的 `atoms.proto` 说明 `Atom` 定义 raw stats log events，也就是尚未聚合的原始统计事件，`stats-log-api-gen` 在构建期生成日志常量和方法。顶层 `Atom` 消息承担的是 schema 容器角色，随系统编入的是这些构建期产物；statsd 按 `atoms.proto` 与 `stats_log.proto` 的格式生成 protobuf 数据。

因此，报告中的 ANR 或 LMK 条目表明对应 atom 被 statsd 接收，并按该 metric 的条件与抽样规则进入报告。我们把它当线索用：现场还原要靠 ANR trace、tombstone、Perfetto trace 或 dumpsys。反过来，报告里没有条目时，事件是否发生过，同样要靠这些现场来确认。

## Atom 模型：事件、拉取样本和 metric 配置

读 statsd 的配置和报告时，我们按两层来对应：输入是 atom，负责描述平台事件或状态样本；metric 配置负责描述如何筛选、切分和聚合，最后输出 metric 报告。

`atoms.proto` 把 atom 分成两类：

- pushed atom：由系统服务或 native 组件主动写入，写入时间可能晚于事件发生时间。例如 `ScheduledJobStateChanged`、`WakelockStateChanged`、`AppCrashOccurred`、`ANROccurred`、`LmkKillOccurred`、`AppStartOccurred` 都属于 pushed atom。事件通过 stats log API 和专用 socket 送到 statsd，再由 matcher、predicate 与 metric 配置决定是否保留和如何聚合。
- pulled atom：statsd 按配置或命令向系统数据源请求当前状态。例如 `KernelWakelock`、`CpuTimePerUid`、`CpuTimePerUidFreq`、`ProcessMemorySnapshot`、`SystemElapsedRealtime` 等位于 pulled 区间。AOSP 中 pulled atom 的 field number（同时也是 atom ID）从 10000 开始。

再看 metric 配置这一层，它定义在 `statsd_config.proto`，只回答“哪些 atom 算命中、怎么聚合、报告里保留哪些字段”；系统怎么产生事件，是 atom 那一层的事。常用对象包括：

| 配置对象 | 作用 | 典型用途 |
| --- | --- | --- |
| <code>Atom<wbr>Matcher</code> | 按 atom ID 和字段条件匹配事件 | 只收集某类 ANR、某个 UID 的 JobScheduler 状态 |
| <code>Predicate</code> | 用 start / stop atom 表示条件区间 | 统计前台期间 wakelock 持续时间 |
| <code>Event<wbr>Metric</code> | 记录命中的事件 | 保留 ANR、LMK、启动事件明细 |
| <code>Count<wbr>Metric</code> | 按 bucket（聚合时间窗口）计数 | 统计某类事件每小时次数 |
| <code>Duration<wbr>Metric</code> | 统计状态持续时间；<code>SUM</code> 累计条件满足的活动时间，同一 tracker 的并发重叠只计一次；<code>MAX_<wbr>SPARSE</code> 在结束所在 bucket 记录完整区间的最大累计活动时长，可跨 bucket 起点 | 统计 wakelock、前台服务、Job 运行时长 |
| <code>Gauge<wbr>Metric</code> | 对 <code>what</code> 匹配的 atom 采样。用 <code>trigger_event</code> 触发拉取时，触发事件决定何时拉取，样本来自拉取结果 | 周期性采集 CPU 时间、内存状态、电量相关样本 |
| <code>Value<wbr>Metric</code> / <code>Kll<wbr>Metric</code> | 对数值字段做聚合；<code>Kll<wbr>Metric</code> 用 KLL quantile sketch（紧凑的分位数摘要）估计分布 | 统计耗时、大小、数量等数值指标 |

`StatsdConfig` 把这些对象组合在同一个 protobuf 配置里：`event_metric`、`count_metric`、`value_metric`、`gauge_metric`、`duration_metric`、`kll_metric`、`atom_matcher`、`predicate`、`alert`、`subscription` 等字段都在这个 proto 中定义。

<!-- gracker-diagram: ch15-08-05-duration-aggregation -->
![SUM 的重叠合并与 MAX_SPARSE 的结束归属](../../assets/diagrams/ch15/ch15-08-05-duration-aggregation.png)

图：同一 SUM tracker 的重叠活动只累计一次，MAX_SPARSE 选结束在该 bucket 的完整累计活动时长最大值。示例假设条件恒真且无丢事件，时间单位相同，MAX_SPARSE 本例为 4；未结束区间可跨 bucket 保留，裁剪时只取本 bucket 重叠长度会丢掉这部分时长。

回到排障，我们把 atom 和 metric 分开看：atom 描述原始事件或状态样本，metric 描述筛选、切分和聚合规则。同一个 atom 可以被多个 metric 以不同维度聚合，下面这张图画的就是这个过程。

<!-- gracker-diagram: ch15-08-04-atom-config-report -->
![从平台 atom 到配置选中的报告](../../assets/diagrams/ch15/ch15-08-04-atom-config-report.png)

图：atom 定义事件或状态字段，matcher 筛选，predicate / activation 控制条件，metric 再按维度与规则输出。同一 atom 可服务多个 metric；pushed 传输 payload 与 protobuf 配置 / 报告是两种格式，各有各的编码方式。

报告缺少条目时，我们按顺序检查：

- pushed atom 的写入者是否通过来源检查；pulled atom 是否配置了对应的拉取来源
- matcher / predicate 是否命中
- metric activation（控制 metric 何时启用）是否生效
- 对按 bucket 聚合的指标，报告是否包含当前未结束的 bucket
- 是否把受限指标当成普通报告读取，或已在上一次读取时清除了数据
- pull 是否超时
- socket 或队列是否发生丢失

## 性能排障中的常见 atom 入口

在性能排障里，我们把 statsd 当“线索表”用：它提供跨版本相对稳定的系统事件索引，线索的验证再交给 Perfetto、logcat、dumpsys 或问题专项工具。

| 场景 | 常见 atom / 字段入口 | 能回答的问题 | 不能替代的证据 |
| --- | --- | --- | --- |
| ANR | <code>ANROccurred</code>、<code>ANRLatency<wbr>Reported</code> | 哪个 UID / 进程发生 ANR，reason 字段如何，ANR 处理各阶段耗时是否异常 | ANR 线程栈、Perfetto 主线程和 Binder 时序、ActivityManager 日志 |
| 崩溃 | <code>App<wbr>Crash<wbr>Occurred</code>、<code>App<wbr>Died</code> | 查崩溃进程和错误来源看前者。后者只有进程死亡记录的时间戳，不能单凭它认定崩溃 | Java / native crash 堆栈、tombstone（系统生成的 native 崩溃转储）、崩溃平台聚合 |
| LMK / 低内存 | <code>Lmk<wbr>Kill<wbr>Occurred</code>、<code>Low<wbr>Mem<wbr>Reported</code>、<code>Process<wbr>Memory<wbr>Snapshot</code> | 哪个进程被杀、系统是否报告低内存、拉取时进程的内存占用 | lmkd 日志、<code>Application<wbr>Exit<wbr>Info</code>、Perfetto memory counter，详见 10.x 与 23.x 相关章节 |
| JobScheduler | <code>Scheduled<wbr>Job<wbr>State<wbr>Changed</code>、<code>Deferred<wbr>Job<wbr>Stats<wbr>Reported</code>、<code>Device<wbr>Wide<wbr>Job<wbr>Constraint<wbr>Changed</code> | Job 状态变化、约束变化、是否存在延迟执行迹象 | <code>dumpsys jobscheduler</code>、WorkManager 日志，详见 5.3 节 |
| 启动 | <code>App<wbr>Start<wbr>Occurred</code>、<code>App<wbr>Start<wbr>Canceled</code>、<code>App<wbr>Start<wbr>Fully<wbr>Drawn</code>、<code>App<wbr>Start<wbr>Memory<wbr>State<wbr>Captured</code> | 启动事件、fully drawn（界面已完整绘制）、启动期间内存快照 | Macrobenchmark、Perfetto app startup 切片，详见 21.x |
| 功耗 | <code>Wakelock<wbr>State<wbr>Changed</code>、<code>Kernel<wbr>Wakelock</code>、<code>Battery<wbr>Saver<wbr>Mode<wbr>State<wbr>Changed</code>、<code>Cpu<wbr>Time<wbr>Per<wbr>Uid<wbr>Freq</code> | wakelock（阻止设备休眠的锁）、CPU 时间、节电状态变化 | Batterystats、Perfetto power rail（电源轨采样），详见 25.x |
| 游戏与帧相关 | <code>Game<wbr>Mode<wbr>Changed</code>、<code>Game<wbr>Mode<wbr>Configuration<wbr>Changed</code>、<code>Input<wbr>Event<wbr>Latency<wbr>Reported</code> | 游戏模式和输入延迟相关事件是否出现 | FrameTimeline、SurfaceFlinger、GPU counter，详见 22.x |
| UprobeStats / eBPF | <code>Uprobe<wbr>Stats<wbr>Internal<wbr>Error</code>、<code>Uprobe<wbr>Stats<wbr>Invocation</code>、<code>Uprobe<wbr>Stats<wbr>Bpf<wbr>Attached</code>、<code>Uprobe<wbr>Stats<wbr>Bpf<wbr>Map<wbr>Polled</code> | 服务是否启动、是否收到任务或报告内部错误、eBPF 程序是否挂载成功。挂载成功不代表用户态探针已命中。轮询 map（内核与用户态共享的数据结构）期间上报的事件数看 <code>events_count</code> | eBPF 程序、Perfetto trace、UprobeStats 模块日志，详见 15.16 节 |

查进程内存时，我们在 `atoms.proto` 里找到 ID 之后，还要再看一步：服务有没有为它注册 puller。`StatsPullAtomService` 注册了 `ProcessMemorySnapshot`（10064），可按 PID 查看拉取时的 RSS（驻留内存）和 swap。`ProcessMemoryState`（10013）仍有定义，但这个服务没有为它注册 puller，它的字段 9、10、11 已弃用，值固定为 `-1`。

查 RSS 峰值，我们用 `ProcessMemoryHighWaterMark`（10042）的 `rss_high_water_mark_in_kilobytes`，旧的 `rss_high_water_mark_in_bytes` 已弃用。这个 puller 采样后会请求重置所有进程的 RSS 峰值计数。命中缓存时则不同：statsd 直接返回已有样本，不会再调用 puller 触发重置。

`atoms.proto` 会随平台版本演进，同名 atom 的字段语义、可见范围、模块归属都有变动风险。所以把表里的字段搬进长期看板时，我们要同时记录 Android 版本、构建指纹、atom ID、字段版本，并保留配置文件的版本号。

## adb / cmd stats 本地调试流程

本地验证 statsd 采集，我们通常走四步：准备二进制 StatsdConfig、下发配置、触发场景、拉取报告。下发和拉取用的 `cmd stats`，shell 命令入口在 `StatsService::handleShellCommand()` 中实现，只允许 root 或 shell UID 调用。

把下面这份只收集 `AppStartOccurred`（atom ID 48）的配置保存为 `config.textproto`。textproto 是便于阅读和编辑的 protobuf 文本格式。matcher ID 和 metric ID 只需在该配置内唯一。为了方便核对，示例把配置里的 `id` 和命令行配置 ID 都设为 `123456`。

```protobuf
id: 123456
allowed_log_source: "AID_SYSTEM"

atom_matcher {
  id: 1001
  simple_atom_matcher {
    atom_id: 48
  }
}

event_metric {
  id: 2001
  what: 1001
}
```

在 AOSP 根目录可用与该 tag 匹配的 `statsd_config.proto` 编码；下面假设 `protoc` 已在 `PATH` 中。

```bash
protoc -I packages/modules/StatsD/statsd/src \
  --encode=android.os.statsd.StatsdConfig \
  statsd_config.proto < config.textproto > config.pb
```

这份配置里有三个容易混淆的身份。第一个是配置的拥有者：省略 UID 时，statsd 用 `(调用方 UID, 命令行配置 ID)` 找配置。第二个是写入者：写入 `AppStartOccurred` 的是 `system_server`（`AID_SYSTEM`）。第三个是目标：被启动的 App 由 atom 里的 `uid` 和 `pkg_name` 标识。

上面的 matcher 只看 atom ID，其他 App 的启动也可能匹配。只想看 `com.example`，可以在 `simple_atom_matcher` 的 `atom_id: 48` 下面加一行 `field_value_matcher { field: 2 eq_string: "com.example" }`，再重新编码。这里的 `2` 是 `AppStartOccurred.pkg_name` 的字段编号。顺带一提，把 `allowed_log_source` 里的 `AID_SYSTEM` 换成测试包名，筛选的仍是写入者。

来源检查的规则在 `LogSourceHandler::checkLogCredentials()` 里：root 和 UID 在 `[AID_SYSTEM, AID_SHELL)` 范围内的写入者直接放行，atom ID 列在 `whitelisted_atom_ids` 中时也能通过，其余情况才比对写入者的 UID 和 `allowed_log_source` 里各个 AID 或包名对应的 UID。所以配置里只写 `AID_SYSTEM`，通过来源检查的写入者仍可能不止这一个 UID。换 atom 时，我们要一起核对 ID、实际写入者和字段含义。

<!-- gracker-diagram: ch15-08-07-three-uid-identities -->
![配置拥有者、写入来源和目标 App 身份](../../assets/diagrams/ch15/ch15-08-07-three-uid-identities.png)

图：例中 shell 拥有配置，`system_server` 写出 atom 48。要区分被启动的 App，看事件字段中的 UID 和包名。

先确认 adb 已连接到获授权的测试设备。用 USB 连接时，打开 USB 调试并在设备上确认授权；连接了多台设备时，用 `adb -s <序列号>` 选定目标。下发前用 `adb shell cmd stats print-stats` 查看配置列表。如果当前 UID 已经在用 `123456`，就换个 ID，避免覆盖已有配置。

`config update` 从 stdin（标准输入）读取 wire-encoded `StatsdConfig`（按 protobuf wire format 编码的二进制数据），并把 `NAME` 解析成 int64 配置 ID。

```shell
# 下发或更新配置；省略 UID 时使用调用方 UID
adb shell cmd stats config update 123456 < config.pb

# 把示例组件换成测试 App 可启动的 Activity，-W 等待启动完成
adb shell am start -W -n com.example/.MainActivity

# 导出报告并保留数据；对分桶指标也包含当前 bucket
adb shell cmd stats dump-report 123456 --keep_data --include_current_bucket --proto > report.pb
```

回到主机上的 AOSP 根目录，解码刚导出的 `report.pb`。这次要用 `stats_log.proto`，它还会导入 `atoms.proto` 和 `guardrail/stats_log_enums.proto`，所以把 `-I` 指向源码根目录，并保留同一 tag 下的依赖文件。

```bash
protoc -I . --decode=android.os.statsd.ConfigMetricsReportList \
  packages/modules/StatsD/statsd/src/stats_log.proto < report.pb
```

先核对 `config_key.uid` 和 `config_key.id`。一次导出可能同时包含磁盘上的旧报告和当前报告。逐份看 `reports` 里的 `last_report_elapsed_nanos` 和 `current_report_elapsed_nanos`，确认哪份覆盖了测试时段。在这份报告的 `metrics` 里找 `metric_id: 2001`，再展开 `event_metrics.data`。

这个示例没有按状态切分，`EventMetricProducer` 会把字段相同的事件合并到一条 `aggregated_atom_info` 里。我们按其中 `atom.app_start_occurred` 的包名和 UID 筛选，再累加 `elapsed_timestamp_nanos` 的元素个数。直接数 `data` 条目可能少算；反过来，带 `--keep_data` 连续导出的两份报告可能包含同一批事件，把两份结果相加又会多算。

`am start -W` 都返回了，怎么还没看到 atom 48？`-W` 等的是启动完成，`ActivityMetricsLogger` 在启动转场结束后异步记日志，可以保留配置再导出一次。还要看 `mProcessSwitch`：目标进程尚未运行，或 `hasStartedActivity(launchedActivity)` 返回 `false` 时，才走这条写入路径。所以反复打开已经在前台的 Activity，未必每次都有记录。核对启动时间用 `activity_start_timestamp_millis`（`elapsedRealtime` 毫秒）；已弃用的 `activity_start_millis` 在这条路径上写入的是 `0`。

怀疑丢了事件时，我们先看 `data_corrupted_reason` 落在哪一层。`reports` 下的标记来自 statsd 自身的统计，单凭它断定不了 atom 48 丢了。再看 `metric_id: 2001` 这一项：`DATA_CORRUPTED_SOCKET_LOSS` 表示 statsd 收到了与这个指标相关的丢失报告，`DATA_CORRUPTED_EVENT_QUEUE_OVERFLOW` 表示接收队列溢出。前者还可以用 `print-stats` 查发送端上报的 UID、atom ID 和错误码。至于丢的是哪个 App 的哪次启动，凭这些信息还认定不了。

确认报告并保存需要的样本后，再删除测试配置。务必带上配置 ID，省略 UID 和 ID 会删除内存和磁盘中的全部配置。

```shell
adb shell cmd stats config remove 123456
```

如果换了调用方，或者第二次读不到数据，先检查下面几个参数：

- 省略 UID 时使用当前调用方 UID，也可以显式指定自己的 UID。如果用 shell 下发配置，切到 root 后省略 UID，查的就是 root 名下的配置了。Android 17 r1 允许 root 显式指定 shell 的 UID，任意跨 UID 读写则限于 eng / userdebug（工程或调试构建）。
- `dump-report` 默认请求清除已导出的数据。Android 17 r1 先执行导出，再判断输出格式。即使屏幕上只看到不支持文本输出的提示，也可能已经清掉了样本。要重复读取，保留 `--keep_data`；要拿到二进制报告，保留 `--proto`。
- `--include_current_bucket` 影响 `CountMetric` 等分桶指标是否导出当前未结束的 bucket。示例里的 `EventMetric` 不依赖这个参数。命令从尾部依次检查 `--proto`、`--include_current_bucket`、`--keep_data`，按示例顺序写，别随意调换。

<!-- gracker-diagram: ch15-08-09-dump-flags-clear -->
![报告清理发生在输出格式判断之前](../../assets/diagrams/ch15/ch15-08-09-dump-flags-clear.png)

图：固定 r1 先按参数导出报告，之后才输出二进制或不支持文本的提示。默认 eraseData 为 true；无 --proto 的提示不回滚导出。调试保留样本时按正文顺序显式传 --keep_data --include_current_bucket --proto。

`cmd stats` 还提供一些辅助命令：

```shell
# 查看 UID 到包名、版本的映射
adb shell cmd stats print-uid-map

# 请求 CpuTimePerUid，返回值可能来自缓存
adb shell cmd stats pull-source 10009

# 打印 statsd 自身统计，必要时输出 proto
adb shell cmd stats print-stats
adb shell cmd stats print-stats --proto

# 打开或关闭 stats log 打印；源码帮助注明需要 root 权限
adb shell cmd stats print-logs
adb shell cmd stats print-logs 0
```

`10009` 在 `atoms.proto` 中对应 `CpuTimePerUid`，`pull-source` 省略来源时默认向 `AID_SYSTEM` 请求数据。结果可能来自 cooldown 缓存，单凭它认定不了本次调用重新采了样，周期性 metric 报告的检查也要另外做。`print-logs` 这边要注意开销：它需要 root 权限，开启后还会关闭 pushed event 的解析过滤和 socket logging control，以便打印完整事件，采集开销也会随之改变。开着它采到的数据，我们解读时要把这份影响算进去。

这些命令适合做本地验证，放进量产自动化之前要先过一道确认。原因在权限：量产环境的 statsd 配置、隐私约束、上报路径通常由系统镜像、GMS（Google Mobile Services）、厂商平台或内部分发机制控制，普通 App 也拿不到平台级配置的下发权。

## 与 Perfetto、logcat、dumpsys 的交叉验证

statsd 和 Perfetto 经常出现在同一次排障里，两者产出的记录不同：statsd 给聚合后的指标和事件报告，Perfetto 给时间轴。我们可以按下面的顺序把它们和 logcat、dumpsys 串起来：

1. 先核对 statsd 报告覆盖的时间段，再查 atom、UID、包名、reason、bucket、次数和状态持续时间。没有目标条目时，回头查配置和读取记录。
2. 用 Perfetto 还原事件附近的时序：查主线程、`RenderThread`（渲染线程）、Binder、调度、memory counter（内存数值轨道）、FrameTimeline（逐帧生命周期轨道）。Perfetto 采集基础设施详见 14.6 节，SQL 分析详见 14.7 节。
3. 用 logcat 和 dumpsys 补系统状态：ActivityManager、JobScheduler、PowerManager、lmkd、SurfaceFlinger 等日志或 dump 能解释 statsd 字段背后的状态。
4. 用专项工具复核指标定义：功耗看 Batterystats，内存看 heapprofd / meminfo，渲染看 FrameTimeline / SurfaceFlinger，APM（Application Performance Monitoring，应用性能监控）上报看 26.1 节。

已有的 Batterystats 报告可以用 Battery Historian 看图表。不过 Android Developers 提醒，Battery Historian 已不再积极维护。条件允许时，我们可以按官方建议改用系统跟踪、Macrobenchmark 的功耗指标或 Power Profiler。

以 ANR 为例，我们先从 `ANROccurred` 查进程、组件、`reason` 和前后台状态，再对照 logcat 中 ActivityManager 的判定日志。和 Perfetto 时间轴对上的时候，要留意这条 atom 的时间戳：`ProcessErrorStateRecord` 先写 `ANROccurredProcessingStarted`，调用 `dumpStackTraces()` 后才写 `ANROccurred`，所以它和 ANR 触发时刻是两回事。只看后一条记录附近的 Trace，可能错过主线程开始阻塞的那段时间。

要查线程当时卡在哪里，有 root 权限时，我们可以在 Android 17 设备上按时间找 `/data/anr/anr_*`，旧版系统则使用单个 `/data/anr/traces.txt`。直接读目录受限时，可以用 `adb bugreport` 收集现场。拿到线程栈后，把它和 Perfetto 时间轴对上，再看主线程是 runnable（可运行）、blocked（阻塞），还是在等 Binder 调用返回。

查 LMK 时，我们先看 `LmkKillOccurred` 的 `process_name` 和 `oom_adj_score`，找出被杀的进程和它当时的 adj（进程被回收的优先级分值）。`reason` 记录这次 LMK 的触发条件，也可能是 `UNKNOWN`。

要查内存压力为什么升高，我们还得对照同一时段的 `lmkd`（low memory killer daemon，低内存杀进程守护进程）日志、PSI（Pressure Stall Information，资源压力造成的停顿时间）和 zRAM（以内存压缩设备承载的交换空间）使用情况。再结合各进程的前后台状态看 PSS（按共享比例分摊后的内存占用），必要时参考 10.x 和 23.x 的内存章节。

## 权限、版本与 OEM 边界

先看权限。`cmd stats` 只接受 root / shell UID；`StatsService` 允许 root 代 shell 指定 UID，任意跨 UID 操作则限于 eng / userdebug 构建。

`StatsManager` 是 `@SystemApi`（供系统组件和获授权应用使用的 API），各个接口要求的权限也不一样，所以排查空报告时，我们先分清 Java 客户端调用的是哪个接口：

- `addConfig()`、`removeConfig()`、`getReports()` 都可能阻塞调用线程。跨进程调用时要求 `DUMP` 和 `PACKAGE_USAGE_STATS`，传入 `packageName` 时，服务端还检查 usage-stats AppOp（权限之外的运行时操作授权）。`getReports()` 会从 statsd 内存中清除已读取的指标。对按时间分桶的指标，它不请求当前未结束的 bucket。需要重复比对时，先保存返回的报告。
- `setPullAtomCallback()` 用于注册数据源，要求 `REGISTER_STATS_PULL_ATOM`。
- `query()` 和 `setRestrictedMetricsChangedOperation()` 从 Android 14（API 34）起可用，都要求 `READ_RESTRICTED_STATS`。Android 17 查询时还会核对调用方 UID 是否属于配置中 `restricted_metrics_delegate_package_name` 指定的包。配置指定了受限指标的委托包后，普通 `dump-report` 路径会直接返回，带上 `--include_current_bucket` 也读不到这份数据。

版本差异也要写进排障手册：

- Android 11 及以上设备通过 `com.android.os.statsd` APEX 分发 StatsD 模块；Android 12 起源码结构迁移到 `packages/modules/StatsD`。
- `atoms.proto` 的 pushed atom 从 field 2 开始，pulled atom 从 field 10000 开始，但具体 atom 是否存在、字段是否相同，要按目标版本源码确认。
- 官方模块文档注明 Statsd APEX 不支持产品侧定制。Android 17 的 `atoms.proto` 另有扩展约定：field 100000–199999 留给 non-AOSP/OEM（设备厂商），300000–349999 用于 pushed generic vendor atom，350000–399999 用于 pulled generic vendor atom。200000–299999 和 400000 及以上保留给未来使用，不可分配。
- 隐私相关字段可能被 hash（转换为摘要值）、截断或过滤。`uid_fields` 位于各 metric 子消息。配置中的 `hash_strings_in_metric_report` 默认开启，但上面 `EventMetric` 示例里的 `pkg_name` 仍按字符串写入。分享 `report.pb` 之前，我们先检查实际导出的字段。

写进团队手册时，我们可以把 statsd 定位成“系统事件索引”，每个指标旁边写清三件事：atom ID 和字段来自哪个 Android 版本，metric 配置如何聚合，遇到异常后用哪类 trace、日志或 dump 复核。

## Tradefed / CTS 中的 statsd collector

自动化测试里，AOSP Trade Federation（Android 测试执行框架）提供了 `com.android.tradefed.util.statsd.ConfigUtil`：`pushBinaryStatsConfig()` 推送二进制配置，`pushStatsConfig()` 按 event atom ID 生成并推送事件型配置，两者都返回新配置的 ID。测试结束后，我们把这个 ID 传给 `removeConfig()` 删除配置，该方法没有返回值。

这类能力适合做回归测试的发布判定：我们在测试开始前下发配置，测试过程中执行固定场景，测试结束后拉取报告，再用脚本判断事件次数、耗时分布或状态持续时间是否超阈值。在相同 Android 版本和配置内，statsd 的字段含义明确，便于跨设备聚合。代价是报告里只包含配置选中的 atom，遗漏的现场在测试结束后补录不回来。

CTS（Compatibility Test Suite，兼容性测试套件）也依赖 statsd：AOSP Statsd 官方文档写明，CTS 会验证 statsd 功能以及发布管理依赖的 atom。所以 ROM 或系统模块团队需要把这些 atom 的兼容性纳入发布验证。

## statsd 报告与线上 APM 的边界

把 statsd 接进 App 性能平台时，我们先把分工说清楚。线上 APM 负责 App 内部事件：页面、用户操作、业务 trace、网络请求、缓存命中、实验分组。statsd 负责系统侧事件和状态样本：进程生命周期、ANR、LMK、Job、wakelock、CPU 时间、电量状态。两者粒度和权限不同，各守各的维度。

落到具体维度上，APM 负责用户会话和业务维度，statsd 或系统指标负责平台事件维度。有合法系统侧数据来源时，后端按时间窗口、版本、设备及事件发生时的 UID / 包名映射关联，并保留原始来源字段。粒度上则要留意：bucket 聚合或时间截断的数据只支持对应粒度的关联，逐请求的因果链要靠逐请求粒度的数据来回答。这样既能知道“用户这次页面卡了”，也能知道“同一窗口系统侧有没有 LMK、CPU 限频、输入延迟或 Job 约束变化”。

26.1 节已经讲过性能指标定义和上报规则，这里补一条工程约束：APM 能稳定采到的数据，我们继续交给 APM；只有系统侧才知道、App 无权限拿到、或者需要跨进程统一定义的事件，才值得引入 statsd。

## 自定义 Atom 与厂商扩展风险

厂商 atom 的长期兼容取决于 atom ID、字段编号、字段含义、隐私处理和模块归属。某个 OEM 在 Android 15 上增加的 vendor atom（厂商扩展 atom），到 Android 17 可能改变字段，也可能由新的平台 atom 取代。

做长期看板时，我们遵守四条规则：

- 固定配置版本：每次变更 `StatsdConfig` 都记录版本号、变更说明和逐步放量范围。
- 固定字段约定：看板字段绑定 atom ID + field number + Android 版本，不只绑定字段名。
- 固定验证样本：每个版本保留一份触发脚本和预期报告，发版前跑一轮 userdebug 设备验证。
- 固定降级策略：目标设备没有对应 atom、权限不足或报告为空时，明确回退到 Perfetto、dumpsys、logcat 或 App 侧指标。

做到这四点，statsd 才适合作为长期排障索引。跨版本比较报告之前，我们先核对字段约定与版本记录。

## 参考资料

- [AOSP Statsd 模块说明](https://source.android.com/docs/core/ota/modular-system/statsd)
- [Android 17 `statsd/src/main.cpp`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/main.cpp)
- [Android 17 `StatsService.cpp`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/StatsService.cpp)
- [Android 17 `statsd_config.proto`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/statsd_config.proto)
- [Android 17 `statsd_writer.cpp`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/lib/libstatssocket/statsd_writer.cpp)
- [A17 发送路径与丢失计数](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/lib/libstatssocket/stats_buffer_writer.cpp#109)
- [A17 发送队列的重试与退出条件](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/lib/libstatssocket/stats_buffer_writer_queue.cpp#132)
- [Android 17 `StatsManager.java`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/framework/java/android/app/StatsManager.java)
- [Android 17 `StatsManagerService.java`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/stats/StatsManagerService.java)
- [Android 17 `StatsCompanionService.java`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/service/java/com/android/server/stats/StatsCompanionService.java)
- [Android 17 `atoms.proto`](https://android.googlesource.com/platform/frameworks/proto_logging/+/refs/tags/android-17.0.0_r1/stats/atoms.proto)
- [Android 17 common kernel `io_uring/`, `android17-6.18-2026-06_r6`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/io_uring/)
- [Tradefed `ConfigUtil`](https://source.android.com/reference/tradefed/com/android/tradefed/util/statsd/ConfigUtil)
- [A17 平台 pull callback 注册](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/stats/pull/StatsPullAtomService.java)
- [A17 配置落盘与启动恢复](https://android.googlesource.com/platform/packages/modules/StatsD/+/android-17.0.0_r1/statsd/src/config/ConfigManager.cpp)
- [A17 有界事件队列](https://android.googlesource.com/platform/packages/modules/StatsD/+/android-17.0.0_r1/statsd/src/logd/LogEventQueue.cpp)
- [A17 io_uring 初始化回退](https://android.googlesource.com/platform/packages/modules/StatsD/+/android-17.0.0_r1/statsd/src/socket/StatsSocketListenerIoUring.cpp)
- [A17 SUM 活动区间合并](https://android.googlesource.com/platform/packages/modules/StatsD/+/android-17.0.0_r1/statsd/src/metrics/duration_helper/OringDurationTracker.cpp)
- [A17 MAX_SPARSE 区间结束与跨 bucket](https://android.googlesource.com/platform/packages/modules/StatsD/+/android-17.0.0_r1/statsd/src/metrics/duration_helper/MaxDurationTracker.cpp)
- [A17 pull cooldown 缓存](https://android.googlesource.com/platform/packages/modules/StatsD/+/android-17.0.0_r1/statsd/src/external/StatsPuller.cpp)
- [A17 启动 atom 的写入者](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java)
- [A17 写入来源检查](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/packages/LogSourceHandler.cpp)
- [A17 字段匹配与字符串比较](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/matchers/matcher_util.cpp#558)
- [A17 来源配置与受限指标委托校验](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/metrics/MetricsManager.cpp)
- [A17 报告导出和受限指标查询](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/StatsLogProcessor.cpp)
- [A17 Gauge 触发拉取](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/metrics/GaugeMetricProducer.cpp)
- [A17 事件聚合与时间戳](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/metrics/EventMetricProducer.cpp)
- [A17 报告结构 `stats_log.proto`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/stats_log.proto)
- [A17 追加磁盘报告的条件](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/storage/StorageManager.cpp#556)
- [A17 数据完整性标记 `DataCorruptedReason`](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/guardrail/stats_log_enums.proto#40)
- [A17 statsd 自身的队列溢出与丢失统计](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/guardrail/StatsdStats.cpp#1417)
- [A17 事件字段与完整性标记的写入](https://android.googlesource.com/platform/packages/modules/StatsD/+/refs/tags/android-17.0.0_r1/statsd/src/stats_log_util.cpp#398)
- [A17 UprobeStats 扩展 atom](https://android.googlesource.com/platform/frameworks/proto_logging/+/refs/tags/android-17.0.0_r1/stats/atoms/uprobestats/uprobestats_extension_atoms.proto)
- [A17 ANR 处理与 atom 写入顺序](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java)
- [A17 ANR 转储文件的创建与权限](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/StackTracesDumpHelper.java)
- [A17 LMK 事件字段与触发原因映射](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/LmkdStatsReporter.java#67)
- [A17 lmkd 的进程回收日志](https://android.googlesource.com/platform/system/memory/lmkd/+/refs/tags/android-17.0.0_r1/lmkd.cpp#2556)
- [Android Developers：ANR 排查与线程栈](https://developer.android.com/topic/performance/vitals/anr)
- [Android Developers：adb 连接与命令](https://developer.android.com/tools/adb)
- [Android Developers：Battery Historian 维护状态与替代工具](https://developer.android.com/topic/performance/power/battery-historian)
