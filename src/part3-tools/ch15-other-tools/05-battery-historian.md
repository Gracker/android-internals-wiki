---
title: Battery Historian 与功耗分析工具
chapter: '15.5'
section: '15.5'
status: finalized
applicable_versions: Android 5.0 (API 21) – Android 17 (API 37)
last_verified: '2026-12-29'
last_source_verified_at: '2026-12-29'
last_idle_audit_at: '2026-12-13T22:41:00+08:00'
last_body_apply_at: '2026-12-29T21:20:52+08:00'
last_verified_against: AOSP android-17.0.0_r1 BatteryStatsService.java / BatteryStatsImpl.java / PowerMonitorReadings.java / PowerStatsService.java / IntervalRandomNoiseGenerator.java / BatteryUsageStatsQuery.java / BatteryConsumer.java / IPowerStats.aidl / android_power_data_source.cc / power_rails.sql; AndroidX Benchmark 1.3.0 and d153d87ed76372ece0c99dac837ff07ab845d495; Android Developers power documentation
confidence: medium
sources:
- path: https://developer.android.com/topic/performance/power/battery-historian
  type: official
- path: https://developer.android.com/topic/performance/power/setup-battery-historian
  type: official
- path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/BatteryStatsService.java
  type: source
- path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/BatteryConsumer.java
  type: source
- path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/BatteryUsageStatsQuery.java
  type: source
- path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerMonitorReadings.java
  type: source
- path: https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/perfetto/PowerQuery.kt
  type: source
- path: https://source.android.com/docs/core/power/power-stats-hal
  type: official
- path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/power/android_power_config.proto
  type: source
- path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/power_rails.sql
  type: source
- path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/counters/intervals.sql
  type: source
- path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsService.java
  type: source
- path: https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Metric.kt
  type: source
- path: https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro-junit4/src/main/java/androidx/benchmark/macro/junit4/MacrobenchmarkRule.kt
  type: source
- path: https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/CompilationMode.kt
  type: source
- path: https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/ProfileInstallBroadcast.kt
  type: source
- path: https://developer.android.com/reference/androidx/benchmark/macro/PowerMetric
  type: official
- path: https://developer.android.com/studio/profile/power-profiler
  type: official
tags:
  - battery-historian
  - bugreport
  - 功耗分析
  - wakelock
  - 电池
  - power-profiler
  - odpm
  - energy-profiler
related_chapters:
- '11.1'
- '11.2'
- '11.3'
- '15.1'
- '16.3'
---

# Battery Historian 与功耗分析工具

做功耗分析时，我们手上的数据来自几个不同的地方：系统事件有没有发生、某个 UID 被归因了多少电量、某条硬件电源轨累计了多少能量，以及整机从电源端取走了多少能量。UID 是 Android 为应用沙箱分配的 Linux 用户标识，电源轨（power rail）则是给某类硬件供电的电气通路。这几类数据的单位、时间范围，以及分配系统消耗的归因规则各不相同，混进同一列直接比较就会出错。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`。

Battery Historian 仍能读取 bugreport（`adb bugreport` 打包的系统诊断报告），不过 Google 已说明这个工具不再积极维护。所以排查新问题时，我们优先考虑 System Trace、Perfetto `android.power`、Android Studio Power Profiler 或 Macrobenchmark `PowerMetric`；要回看较长时间里的 WakeLock（用来阻止设备进入休眠的锁）、JobScheduler 任务、同步、定位、网络和电池历史，Historian 仍然合适。

## 按问题选择证据

选工具之前，我们先弄清每类数据从哪儿来。ODPM（On-Device Power Rails Monitor，设备端电源轨监控器）测量硬件消耗的能量，读数通常由 Power Stats HAL（功耗统计硬件抽象层）提供给 Android framework，单位 `uWs` 表示微瓦秒，数值上等于微焦耳。`statsd` 则是 Android 在后台收集结构化统计事件的系统服务。

| 要回答的问题 | 优先工具 | 数据含义 | 不能直接证明什么 |
|---|---|---|---|
| 灭屏后有哪些任务、锁和无线活动 | Battery Historian、`dumpsys batterystats` | BatteryStats 历史事件与 UID 统计 | 某一行变色消耗了多少焦耳 |
| 某次操作期间哪条 rail 的能量增加 | Perfetto `android.power`、Power Profiler | ODPM/Power Stats HAL 的系统级累计能量 | 增量全部属于目标应用 |
| 同一场景改动前后是否有功耗回归 | Macrobenchmark `PowerMetric` | 测量窗口内的系统级 power/energy/battery 指标 | 一次运行就能代表总体分布 |
| 应用代码读取设备支持的 power monitor | API 35+ `SystemHealthManager` | 设备本次开机以来的累计 `uWs`，具体指标由设备决定 | 瞬时功率或逐应用能耗 |
| 平台按 UID、组件和进程状态归因 | `BatteryUsageStats`、statsd、bugreport | BatteryStats 与功耗模型的归因结果 | 未实现硬件计量时的绝对精度 |
| 整机供电端的高精度功耗 | 外部电源分析仪 | 测量边界处的电压、电流和能量 | 没有额外业务标记时的线程归因 |

写报告时，我们先说清楚读数从哪儿来：测试窗口内 WLAN rail 的能量增加了多少焦耳，看的是硬件计量；BatteryStats 把多少 mAh 归给了目标 UID，看的是平台归因。两者的单位和分摊规则都不同。


## Battery Historian 还适合做什么

手上有现成的 bugreport、想往回看这段时间发生了什么时，Battery Historian 很合适：它把 bugreport 中的 BatteryStats 历史渲染成时间线，并提供系统和应用统计表。BatteryStats 是 Android 记录电池状态、系统活动和 UID 耗电归因的框架组件。时间线上的色块只说明事件或状态正在活动，某个组件耗了多少电，要回到统计表和归因数据里找。

它适合帮我们回答这些问题：

- 屏幕关闭后，CPU running、userspace wakelock、JobScheduler 或 sync 是否仍然活跃；
- 一个 WakeLock tag（调用方为锁设置的识别名）的累计次数和持有时间是否符合业务预期；
- 后台定位、wakeup alarm（可唤醒设备的定时器）或网络活动是否集中在合理窗口；
- 两份 bugreport 的统计差异落在哪些 UID 和事件类型。

短时操作的功耗比较，我们可以把业务 trace 标记和 Perfetto rail、Power Profiler 的系统级读数放到同一时间轴上，再用受控窗口做对照。这些读数仍包含其他进程和硬件活动，对某个函数的独占功耗来说只能当参考。

### 采集一份可比较的 bugreport

先打开 USB 调试，确认 `adb devices` 能看到测试机。要排查已经发生的异常，先抓 bugreport，别执行 `--reset`。下面的命令用于从头复测：清空当前 BatteryStats 和历史，打开完整的 userspace wakelock 记录，测试结束后再生成报告。

```bash
adb shell dumpsys batterystats --reset
adb shell dumpsys batterystats --enable full-wake-history

# 断开 USB，在电池供电状态下执行固定测试场景。
# 完成后重新连接设备，再抓取报告。
adb bugreport bugreport.zip

# 不再需要完整 wakelock 历史时关闭它。
adb shell dumpsys batterystats --disable full-wake-history
```

上例的 zip 格式适用于 Android 7.0 及以上。Android 5.x、6.x 改用 `adb bugreport > bugreport.txt`。完整 WakeLock 历史会更快占满历史缓冲区，只在短时复测时开启。示例假设开始前开关已关闭，若它原本就开着，跳过最后的关闭命令。

断开 USB 后，确认设备只靠电池供电，让 BatteryStats 按 on-battery 状态统计。重连后我们尽快抓取报告，分别核对统计起点、RESET 标记和历史覆盖范围。系统因充电后拔线或长时间插电而自动重置统计时，会保留已有历史，手动 `--reset` 则会清掉历史。遇到重启或历史裁剪，也要确认记录是否覆盖了整个测试窗口。

报告可能含账号、网络、应用、日志和设备状态等敏感信息，上传解析前先确认服务可信，避免使用不受信任的在线 Historian 服务。

### 部署归档版本

Google 的 `battery-historian` 仓库已于 2022 年 12 月 29 日归档并转为只读。官方 Android 文档仍给出 `stable:3.1` 容器命令，但旧镜像和旧前端依赖可能在新主机上遇到拉取失败或 CPU 架构不兼容。

本机分析时，按官方安装说明启动容器，把端口映射改为绑定回环地址。直接写 `-p 9999:9999` 默认还会向外部发布端口。[Docker 文档](https://docs.docker.com/engine/network/port-publishing/) 还提醒，早于 28.0.0 的版本即使绑定了回环地址，同一二层网络里的其他主机也可能访问这个端口。

```bash
docker run -p 127.0.0.1:9999:9999 \
  gcr.io/android-battery-historian/stable:3.1 \
  --port 9999
```

容器启动后访问 `http://127.0.0.1:9999`，上传刚生成的 bugreport。旧镜像拉不下来时，已有报告可以直接看 BatteryStats 文本；能复现场景的话，再用 Perfetto 或 Power Profiler 采集。为了复活旧依赖而把生产 bugreport 交给第三方站点，代价太大。

## 怎样读 Historian 时间线

打开 Historian 页面，我们先要知道每一行代表什么、看到异常后往哪里查。下表列出各行或区域的含义和合理的下一步。

| 行或区域 | 表示什么 | 合理的下一步 |
|---|---|---|
| Battery level | 电池计量芯片报告的剩余百分比变化 | 长窗口观察趋势；短窗口不要依赖百分比差值 |
| CPU running | BatteryStats 历史记录的 CPU 未处于 suspend 状态；不等于某个线程持续忙碌 | 与 WakeLock、alarm、job 和 Perfetto `sched` 调度数据交叉检查 |
| Userspace wakelock | 记录到历史中的应用 WakeLock 活动 | 按 UID 与 tag 查累计次数、时长和调用代码 |
| Top app | 当时处于前台的应用 | 只用来提供场景上下文，不能当成功耗排名 |
| JobScheduler / SyncManager | job 或同步活动窗口 | 核对周期、约束、停止原因和业务触发条件 |
| Mobile radio / Wi-Fi | 无线网络相关状态与活动 | 联合请求日志、信号强度和网络类型判断 |
| GPS / sensor | 定位或传感器活动 | 核对请求方、精度、批处理与停止时机 |
| App Stats | 目标 UID 的累计统计 | 检查 CPU、网络、Wakelock、job、sensor 等分项 |

比如时间线上 WLAN 活动和一次图片下载重叠，我们先对照请求日志，再固定网络条件和数据集，比较下载和不下载这张图片时 WLAN rail 的能量变化。要注意其他进程也可能在用 WLAN；BatteryStats 即使给出了目标 UID 的估算电量，这次下载独占了多少焦耳，单凭它也算不出来。

### 判断 Wakelock 持有是否合理

bugreport 生成时仍被持有的锁要检查，但先别急着定性为泄漏：录音、导航、媒体播放等任务都可能合法持锁，判断依据是持锁原因、生命周期和时长是否与用户可见任务一致。

Partial WakeLock 在屏幕关闭时仍可阻止 CPU suspend。至于 CPU 醒着的时间里在执行什么，锁本身管不着，要看调度数据。Android vitals 把 24 小时内合计达到 2 小时的后台或前台服务 Partial WakeLock 视为过度使用，并排除音频、定位和 JobScheduler user-initiated API（由用户明确操作发起的任务 API）等部分场景。

过去 28 天内，若所有设备上受这类过度使用影响的应用会话占比超过 5%，应用在 Google Play 上的展示可能受影响。这些阈值服务于线上质量统计；一个锁在本地场景里是否合理，我们仍要按业务需求判断。


### `top_app` 与电池下降曲线

`top_app` 回答的是“谁在前台”，把它读成“耗电最多的应用”就错了。电池百分比由 fuel gauge（电量计量芯片及其估算算法）计算后取整，短测试里可能长时间不变，也可能一次跳变。所以短时优化我们比较 rail 能量、外部仪表或可重复的系统级指标，长时待机测试再把百分比斜率当作辅助参考。

## 直接使用 `dumpsys batterystats`

Historian 页面起不来时，BatteryStats 文本仍然可用，我们直接读文本。`BatteryStatsService.dumpHelp()` 把输出分成几类，按用途选：human-readable 是给人直接读的统计，history 是历史事件，proto 用 Protocol Buffers 二进制编码，checkin 则是供程序批量解析的紧凑记录。

我们用下面的命令保留不同粒度的原始数据。

```bash
# 人类可读的当前统计
adb shell dumpsys batterystats > batterystats.txt

# 当前历史
adb shell dumpsys batterystats --history > battery-history.txt

# 当前统计的 checkin 格式；-c 不采用 --checkin 的旧记录清理语义
adb shell dumpsys batterystats -c > batterystats-current-checkin.csv

# 仅查看目标包相关统计
adb shell dumpsys batterystats com.example.app > app-batterystats.txt
```

要按 checkin 格式读取当前统计，用 `-c`。`--checkin` 的行为不一样：它会优先读取上一次已完成的 checkin 文件，成功输出后删除该文件，没有可用的旧文件时才输出当前统计。按包名查询时，服务先把包名解析为 UID，所以多个包共用一个 UID 时，这份结果说明不了单个包独占多少消耗。

文本字段会随平台演进，所以解析脚本要记录 build fingerprint（唯一标识该系统构建的字符串）和 Android 版本，并对未知行保留原始内容。按固定列号切分文本，平台升级后可能悄悄读错数据。

## 从异常时间线走到代码

时间线上圈出异常色块之后，我们按锁、任务、CPU 和无线活动往下查，先找出能在同一场景下复测的触发条件。

### Wakelock 持有过长

1. 从 App Stats 记录 UID、tag、次数和累计时长。
2. 确认锁是在前台、后台还是前台服务期间持有。
3. 在代码和依赖库里搜索 tag，检查超时、取消、异常和进程退出路径。
4. 用 Perfetto 加应用 trace section（通过 Trace API 写入的自定义时间片），把 `acquire`/`release` 的业务上下文与线程调度放到同一时间轴。
5. 修复后用同一场景重新采集，用重复测试的结果说话。

`WakeLock.acquire(timeout)` 能给异常路径设置超时，正常结束或取消时仍要配对释放。WorkManager、媒体、定位等组件也可能代应用持锁，tag 还会随平台或库版本变化。代码里搜不到时，先查这些组件。

### Job、alarm 或同步过密

先分清是重复提交、失败重试，还是系统把任务放到了一起。Android 6.0（API 23）起，设备进入 Doze（低功耗待机）后，系统会把普通 job 推迟到维护窗口，所以时间线上多个 job 挤在一起，说明不了应用在那一刻连续提交了任务。我们对照提交日志，再查调度约束、flex（允许执行的弹性窗口）、backoff（失败后的重试间隔）以及能否改用服务端推送。

用 `adb shell dumpsys jobscheduler` 核对调度状态。API 31 及以上还可以查停止原因，两个接口看的时间点不同：

- JobScheduler：在 `JobService.onStopJob()` 里读 [`JobParameters.getStopReason()`](https://developer.android.com/reference/android/app/job/JobParameters#getStopReason())。尚未收到停止回调时，返回 `STOP_REASON_UNDEFINED`。
- WorkManager 2.9.0 及以上：[`WorkInfo.getStopReason()`](https://developer.android.com/reference/androidx/work/WorkInfo#getStopReason()) 记录上一次尝试的停止原因。Worker 主动返回 `Result.retry()` 也会重新入队，此时读到的是 `STOP_REASON_NOT_STOPPED`。

### CPU 活动持续

CPU running 这一行持续变色时，我们先弄清设备中间有没有睡过。`BatteryStatsHistory` 对比两次记录之间的 elapsed realtime 和 uptime，利用前者包含深度休眠、后者不包含的差别，推断设备何时睡过；CPU running 表示设备醒着，哪个线程占满了 CPU，单凭它判断不了。要定位 CPU 时间花在何处，我们用 System Trace 或 simpleperf（Android 的 CPU 采样性能工具）：

- Perfetto 的 `sched` 是 Linux 调度器事件，可查哪些线程在运行、被谁唤醒、是否被抢占；
- CPU frequency 和 idle 数据分别记录频率与空闲状态。设备不一定提供变频事件，起始阶段没变频也可能留白；
- simpleperf 的采样结果可定位消耗 CPU 的函数；
- 结合 ADPF（Android Dynamic Performance Framework）的温控数据、线程运行时间和频率变化，排查工作量增加或过热降频。部分设备会一直报告 `THERMAL_STATUS_NONE`，单凭它排除不了温控影响。

### 网络、定位和传感器

无线功耗受信号、网络制式、批处理和其他进程影响，所以要三份数据各管一段：Historian 圈定活动窗口，请求日志解释业务行为，Perfetto 或 power rail 观察系统级能量变化。定位和传感器还要核对精度、批处理延迟、前后台状态与停止时机。


## Perfetto：把 rail 与线程放进同一时间轴

单开 `android.power` 能采集电池读数和设备支持的 rail，采不到线程调度。所以要看图片下载期间哪些线程在跑，我们再开 `linux.ftrace` 记录切换、唤醒和应用标记，并用 `linux.process_stats` 补上进程名和线程归属。配置里把 `com.example.app` 换成目标包名，在应用里用 `Trace` 标记业务窗口；`beginSection()` 和 `endSection()` 要在同一线程配对，别只标记异步下载的提交过程。

```protobuf
buffers {
  size_kb: 32768
  fill_policy: RING_BUFFER
}
data_sources {
  config {
    name: "android.power"
    android_power_config {
      battery_poll_ms: 1000
      battery_counters: BATTERY_COUNTER_CAPACITY_PERCENT
      battery_counters: BATTERY_COUNTER_CHARGE
      battery_counters: BATTERY_COUNTER_CURRENT
      collect_power_rails: true
    }
  }
}
data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "sched/sched_switch"
      ftrace_events: "sched/sched_waking"
      ftrace_events: "sched/sched_wakeup_new"
      atrace_apps: "com.example.app"
    }
  }
}
data_sources {
  config {
    name: "linux.process_stats"
    process_stats_config { scan_all_processes_on_start: true }
  }
}
duration_ms: 30000
```

把配置保存为 `power.pbtxt`。在主机终端执行下面的命令，在这 30 秒里复现场景。`--txt` 适合手动调试，[Perfetto 命令行文档](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/reference/perfetto-cli.md#212) 明确说明它不是稳定的生产接口。

```bash
adb shell perfetto --txt -c - -o - < power.pbtxt > power.pftrace
```

打开 trace，我们先找业务标记和 CPU 调度轨道，再看有没有 rail。没有 ODPM 时，功耗数据可能只有电池剩余百分比、剩余电荷量和电流。连着 USB 采集时电池可能正在充电，这时的电流和电荷量变化先别当成整机负载。`RING_BUFFER` 写满会覆盖旧数据；若业务开头或 rail 描述符丢失，缩短采集时间或增大缓冲区后再试。

示例每秒请求一次。Perfetto 采集端把 `battery_poll_ms` 为 0 的配置按默认 1,000 ms 处理，把小于 100 ms 的正值上调到 100 ms；缩短间隔会增加采集负担，硬件未必更新得更快。所以算平均功率时，我们要用两次实际读数的时间差。

<!-- gracker-diagram: ch15-05-06-perfetto-power-path -->
![Perfetto android.power 的轮询与时间戳](../../assets/diagrams/ch15/ch15-05-06-perfetto-power-path.png)

图：采集端把累计能量和读数时间写入 trace。解析时优先用 `timestamp_ms`，缺少这个字段才用数据包的时间戳。

对应的 Perfetto SQL 标准库提供了 `android.power_rails` 模块，源码注明这张表依赖专用硬件，支持范围是 Pixel。下面的查询保留 `track_id`，排除没有下一读数、时长非正或计数器回退的区间；模块已弃用 `value` 列，读取累计能量我们用 `energy_since_boot`。

<!-- gracker-diagram: ch15-05-07-backward-versus-forward -->
![power_rails 的向后差值与前向平均功率](../../assets/diagrams/ch15/ch15-05-07-backward-versus-forward.png)

图：`energy_delta` 用当前值减去上一个值，`average_power` 则用下一个值减去当前值，再按区间时长换算。用 Trace Processor 57.2 和 58.2 导入合成 trace，都能复现这个区别。

```sql
INCLUDE PERFETTO MODULE android.power_rails;

SELECT
  track_id,
  power_rail_name,
  raw_power_rail_name,
  ts,
  dur,
  energy_since_boot_at_end - energy_since_boot AS interval_energy_uws,
  average_power
FROM android_power_rails_counters
WHERE dur > 0
  AND energy_since_boot_at_end IS NOT NULL
  AND energy_since_boot_at_end >= energy_since_boot
ORDER BY track_id, ts;
```

`ts` 是区间起点时间戳，`dur` 是纳秒时长。这里计算的 `interval_energy_uws` 是本行 `[ts, ts + dur)` 的前向能量差，单位为 `uWs`，数值上等于微焦耳。`average_power = interval_energy_uws × 10^6 / dur`，单位为 mW。库原有 `energy_delta` 列是相对前一个保留样本的差，拿它与本行前向平均功率配对会错位。模块可能保留到 trace 末尾的尾部区间，让 next value 和功率变成 NULL，查询为此显式过滤。重复值也可能经过区间宏合并，所以 `dur` 未必等于轮询配置。

把调度轨道和业务标记对齐，我们可以发现同一时间还有哪些进程在跑，只是这些进程的能量没法从共享 rail 上精确扣掉。采样区间跨过业务窗口的起止时，只按区间起点筛选会漏掉开头、算进结尾以外的能量。我们可以只统计完整落在窗口内的区间，同时报告实际覆盖时长；若按重叠时长分摊，要注明假设区间内功率恒定。计数器回退、缺样和未覆盖的部分都记为测量缺口。


## Android Studio Power Profiler

从 Android Studio Hedgehog 起，Power Profiler 在 System Trace 中展示 ODPM 数据。要用它，先确认设备落在官方支持范围内：运行 Android 10（API 29）及以上系统的 Pixel 6 及后续 Pixel 设备。其他厂商可以实现 Power Stats HAL，但 Studio 是否也在这些设备上展示 ODPM，要另行确认。

ODPM 测量的是电池下游某个硬件子系统或若干硬件单元的累计能量。“电池下游”指能量离开电池后流向负载的一侧，所以设备插电时仍可计量负载消耗。这些读数仍是系统级数据。CPU、GPU、Display、WLAN、Camera 等 rail 是否存在，由设备决定。

使用前我们先检查：

- 目标设备是否出现 Power Rails，而非只有 battery capacity/current；
- rail 名称和子系统映射是否有设备文档支持；
- 测试窗口内是否有系统更新、同步、温控或其他应用干扰；
- 改动前后是否使用同一设备、系统版本、亮度、网络和温度条件。

例如，比较逐张下载与合并下载时，我们可以看两组 WLAN rail 的能量差，再用 BatteryStats 和线程活动排查干扰。即使两组有差异，这个差值也先别直接记到应用账上。

<!-- gracker-diagram: ch15-05-09-system-rail-attribution -->
![设备 rail 读数如何与 App 场景关联](../../assets/diagrams/ch15/ch15-05-09-system-rail-attribution.png)

图：同一 rail 可汇合目标 App、其他进程与系统硬件活动，应用影响需要 trace 和对照实验检验。Power Profiler 的官方 ODPM 条件是 API 29+、Pixel 6 及后续设备；具体 rail 依设备实现。

## Macrobenchmark `PowerMetric`

想比较同一场景改动前后的功耗时，我们用 Macrobenchmark。它是 AndroidX 在真实设备上反复运行整个应用场景的基准测试框架。`PowerMetric` 在 AndroidX Benchmark 1.2.0 加入，最低测量平台是 API 29，并且仍标记为实验 API，后续版本可能调整接口。

高精度 Power/Energy 指标的官方支持范围是 Pixel 6、Pixel 6 Pro 及后续 Pixel 真机。Power 看平均功率，Energy 看能量，Battery 看电池电荷量的变化。三者都是系统级指标，能覆盖哪些硬件、覆盖了多长时间，要回到 trace 看样本。

下面是 Macrobenchmark 测试类节选，省略了 import。把包名换成被测应用，使用 AndroidX Benchmark 1.3.0 或更新版本。1.3.0 新增的 `deviceSupportsHighPrecisionTracking()` 用来预检设备能力。以 AndroidX [`d153d87e` 的实现](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/PowerRail.kt#45) 为例，它只检查 `dumpsys powerstats` 输出里有没有 `ChannelId:`，至于本次冷启动能否读到 CPU、Display 和 Network 三类数据，它保证不了。

<!-- material_id:16-编译模式实现 -->
运行示例前，先确认被测应用的本地数据可以清掉。在这个提交里，启用编译后，Macrobenchmark 默认会在测量前重置编译状态。API 29–33 上，如果 shell 会话没有 root 权限，它会卸载再重装被测应用，原有数据不会保留。API 34–37 上，重置改用 `verify` 编译过滤器和 `pm art clear-app-profiles`。要测已登录用户的冷启动，建议在 `setupBlock` 里检查登录状态，必要时重新登录。[来源: `CompilationMode.kt` 第 68–109、132–153 行](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/CompilationMode.kt#74)

```kotlin
@OptIn(ExperimentalMetricApi::class)
@RunWith(AndroidJUnit4::class)
class PowerBenchmark {
    @get:Rule
    val rule = MacrobenchmarkRule()

    @Test
    fun startupEnergy() {
        assumeTrue(PowerMetric.deviceSupportsHighPrecisionTracking())

        rule.measureRepeated(
            packageName = "com.example.app",
            metrics = listOf(
                PowerMetric(
                    PowerMetric.Type.Energy(
                        mapOf(
                            PowerCategory.CPU to PowerCategoryDisplayLevel.TOTAL,
                            PowerCategory.DISPLAY to PowerCategoryDisplayLevel.TOTAL,
                            PowerCategory.NETWORK to PowerCategoryDisplayLevel.TOTAL,
                        )
                    )
                )
            ),
            iterations = 10,
            startupMode = StartupMode.COLD,
        ) {
            startActivityAndWait()
        }
    }
}
```

<!-- material_id:14-帧指标实现 -->
上例只选了 CPU、Display 和 Network。为什么同一次测量里，`energyTotalUws` 可能比这三项加起来还大？按 AndroidX `d153d87e` 的实现，`PowerCategoryDisplayLevel.TOTAL` 只汇总一个类别下的组件，换成 `BREAKDOWN` 就能逐个看组件。`energyTotalUws` 汇总的是这次查询返回的所有类别，已经包含了未选类别的合计 `energyUnselectedUws`。[来源: AndroidX `Metric.kt` 第 1006–1054 行](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Metric.kt#1006)

上例没选 `PowerCategory.UNCATEGORIZED`，所以没能归类的读数也算进了 `Unselected`。想单看这部分的合计，可以在 `mapOf` 里加上 `PowerCategory.UNCATEGORIZED to PowerCategoryDisplayLevel.TOTAL`。读结果时还要留意，Power 和 Energy 模式都会省略值为零的 `Total` 或 `Unselected` 汇总项。[来源: `getTotalAndUnselectedMetrics()` 与 `getSpecifiedMetrics()`](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Metric.kt#1014)

如果一项功耗指标都没拿到，先用 Perfetto 打开这次迭代的 trace，搜 `measureBlock`。`PowerMetric` 用查询返回的第一个同名时间片划定测量窗口，找不到就返回空列表。测 Power 或 Energy 时，再看窗口内的 rail 数据能否匹配所选类别。如果选中的类别都没生成指标，`PowerMetric` 也会直接返回空列表，连汇总都不算。做回归比较时，把这种情况记为缺测，别填零。[来源: `Metric.kt` 第 858、967–1003 行](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Metric.kt#967)

拿到数字也要看样本。这个提交的 [`PowerQuery.kt`](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/perfetto/PowerQuery.kt#29) 在 `measureBlock` 起止时间内筛选 `power.*`，按轨道名分组，用最大值减最小值算能量，窗口两端它不做插值。每组我们都要检查首末样本时间、计数器是否回退，以及有没有同名轨道混在一起。只有一个样本时，极差为零，功率表达式返回 `NULL`，这个 `NULL` 别当成零功耗。

这里还有个单位问题。AndroidX Benchmark 1.3.0 和上面的固定提交都把功率指标名写成 `…Uw`，查询却用 `uWs` 除以样本跨度的整毫秒数，数值对应 **mW**。用一组示例数据验算：2 秒内累计能量增加 600,000 `uWs`，查询得到 300，表示 300 mW。和仪表对比前，先核对所用版本的查询和单位，别只看后缀。

没有高精度 rail 时，可以另测精度较低的 `Type.Battery`。从 1.3.0 起可用 `deviceBatteryHasMinimumCharge()` 预检电量。这个提交的 [电量检查](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/BatteryCharge.kt#25) 要求初始电量至少为 50%。测试开始时框架尝试通过 `power.battery_input.suspended` 暂停充电，结束时重新允许充电。预检不验证充电控制是否生效。

再看 [`BatteryDischargeQuery.kt`](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/perfetto/BatteryDischargeQuery.kt#23)：`Start`、`End` 取的是窗口内 `batt.charge_uah` 的最大值和最小值，换算成 mAh 后相减得到 `Diff`。如果电荷量中途回升，极差就未必等于首末差。先核对充电状态，再单独比较 Battery 的回归结果。

<!-- gracker-diagram: ch15-05-10-macrobenchmark-mode -->
![PowerMetric 的能力检查与模式选择](../../assets/diagrams/ch15/ch15-05-10-macrobenchmark-mode.png)

图：先按设备能力和目的选择 Power/Energy 或 Battery，再固定场景重复测量。示例预检要求 Benchmark 1.3.0+，TOTAL 汇总类别，BREAKDOWN 展开组件，不同模式各建各的回归序列。

CI（持续集成）设备还需要我们固定系统镜像、充电控制、热状态和后台账号。遇到单次异常，我们先复核环境，再决定是否阻断发布。

## API 35+ `PowerMonitor`

从 API 35 起，应用可通过 `SystemHealthManager.getSupportedPowerMonitors()` 异步枚举设备公开的逻辑能量计 `PowerMonitor`。拿到回调我们先检查列表：设备不支持、功耗服务不可用或功能被关闭时，列表可能是空的。列表有内容，再看 monitor 的类型：

- `POWER_MONITOR_TYPE_MEASUREMENT`：直接测量的 rail，名称与含义由设备定义；
- `POWER_MONITOR_TYPE_CONSUMER`：某个子系统的能量消费者，可能直接来自 rail，也可能组合、拆分或建模。

两类 monitor 可能覆盖同一条 rail，所以这份枚举结果不适合直接相加。同名 monitor 在不同机型上也可能对应不同硬件。应用要用这次枚举返回的对象，内部 index 别持久化，它重启后可能变化。

下面是 API 35 及以上的函数体节选，假设已有 `context` 和负责接收回调的 `executor`。拿不到服务、列表为空或某项读数不可用时，分别处理。

```kotlin
val health = context.getSystemService(SystemHealthManager::class.java) ?: return

health.getSupportedPowerMonitors(executor) { monitors ->
    if (monitors.isEmpty()) {
        Log.i("PowerSample", "No power monitors on this device")
        return@getSupportedPowerMonitors
    }

    health.getPowerMonitorReadings(
        monitors,
        executor,
        object : OutcomeReceiver<PowerMonitorReadings, RuntimeException> {
            override fun onResult(result: PowerMonitorReadings) {
                monitors.forEach { monitor ->
                    val energyUws = result.getConsumedEnergy(monitor)
                    if (energyUws == PowerMonitorReadings.ENERGY_UNAVAILABLE.toLong()) {
                        Log.i("PowerSample", "${monitor.name}: energy unavailable")
                        return@forEach
                    }
                    val timestampMs = result.getTimestampMillis(monitor)
                    Log.i(
                        "PowerSample",
                        "${monitor.name}: $energyUws uWs at $timestampMs ms"
                    )
                }
            }

            override fun onError(error: RuntimeException) {
                Log.e("PowerSample", "Power monitor read failed", error)
            }
        }
    )
}
```

`OutcomeReceiver` 通过 `onResult` 或 `onError` 异步交付结果。`getConsumedEnergy()` 返回设备本次开机以来的累计能量（`uWs`），包含插电与电池供电期间的消耗，不跨重启保留。`ENERGY_UNAVAILABLE` 表示该 monitor 没有可用读数，差分时要把它排除在外。

时间戳使用 elapsed realtime，即包含深度休眠时间的开机单调时钟，单位为毫秒。

两次读数的窗口平均功率按下面的单位关系计算：

```text
averagePower_mW =
    (energy2_uWs - energy1_uWs) /
    (timestamp2_ms - timestamp1_ms)
```

因为 `1 uWs / 1 ms = 1 mW`，公式里省掉了 1000 倍换算。差分之前我们先核对身份：两次读数必须来自同一设备、同一次开机和同一枚举结果中的 monitor。两端能量都必须有效，读数时间戳必须晚于上一次，能量回退则要先诊断。分母要用读数时间戳的差，两次调用之间的墙钟间隔只能作参考。窗口要选得足够长并受控，再核对读数在这段时间里更新过，以降低缓存、随机化与硬件采样的影响。


### 读数的新鲜度与随机化

`PowerStatsService` 在 API 37 按调用方权限选择刷新尝试阈值：

- 普通调用方使用 20,000 ms；
- 持有 `ACCESS_FINE_POWER_MONITORS` 的调用方使用 250 ms。

`ACCESS_FINE_POWER_MONITORS` 是 `signature|privileged|development` 权限，并受 feature flag（平台功能开关）控制，所以普通线上应用走运行时权限弹窗是拿不到它的。

服务取这次请求中最早的读数时间戳。时间戳为 0，或这条读数的年龄**超过**对应阈值时，才会尝试更新本批请求的 monitor；正好达到阈值不会触发这条超时分支。HAL 可能只返回部分结果，没有匹配到的 monitor 仍保留原来的值和时间戳，所以即使在同一次回调里，我们也要逐项检查读数时间。

为什么普通应用有时不到 20 秒就能读到新样本？在 `android-17.0.0_r1` 中，`ensurePowerMonitors()` 从同一个 `states` 列表生成普通与 fine 两个数组。对同一个 monitor，两个数组引用同一个 `PowerMonitorState`，共享能量、前值和时间戳。fine 调用触发更新后，普通调用也可能读到更新后的样本。

只有当前和上一次缓存能量都不为 `ENERGY_UNAVAILABLE` 时，服务才调用 `IntervalRandomNoiseGenerator.addNoise()`。某个 monitor 的缓存首次得到有效值时，服务直接返回当前值。缓存由调用方共享，所以应用第一次调用也可能拿到随机化后的值。计数器没有回退时，随机化区间的上下界是：

```text
low  = max(previousEnergyUws, currentEnergyUws - 10_000_000)
high = currentEnergyUws
```

`10_000_000 uWs` 等于 10 J。生成器从 Beta 分布中抽取一个介于 0 和 1 之间的因子，决定返回值落在区间的什么位置。这里的参数 `alpha=50`、`beta=1` 让样本更靠近 `high`。生成器用 `UID % 17` 选择缓存槽，同槽的调用方复用同一个因子。服务尝试刷新一批读数后会调用 `refresh()`，清空所有槽，哪怕有些 monitor 没拿到新样本。

上下界由前值和当前值决定，偏差既不是固定值，也没法按固定百分比估算。fine 权限改变的只是刷新阈值，普通与 fine 调用走的是同一套随机化判断。

<!-- gracker-diagram: ch15-05-13-conditional-randomization -->
![PowerMonitor 随机化的条件与共享抽样槽](../../assets/diagrams/ch15/ch15-05-13-conditional-randomization.png)

图：缓存中前后两个值都有效才会随机化。17 个槽里复用的是抽样因子，`refresh()` 会清空这些槽。

所以 PowerMonitor 的定位是对比受控窗口内的累计能量，毫秒级实时控制信号要另找来源。频繁轮询、过短的相邻样本差分和跨设备固定阈值，都会放大缓存、随机化和硬件差异的影响。

## `BatteryUsageStats` 是平台归因接口

`BatteryStatsManager.getBatteryUsageStats()` 返回按子系统和 UID 归因的结果。`BatteryStatsManager` 是 `@SystemApi` / `@hide`，调用还需要 `signature|privileged|development` 级别的 `BATTERY_STATS`。这套接口面向系统和受控开发授权，普通线上应用的自助功耗分析，走前文的公开路径更稳妥。

我们调用时，服务端的流程是：

```text
BatteryStatsManager
    -> IBatteryStats.getBatteryUsageStats()
    -> BatteryStatsService
    -> 必要时同步外部统计并 collectPowerStatsSamples()
    -> BatteryUsageStatsProvider
    -> BatteryUsageStats
```

这条流程中的 `BatteryStatsService` 会等待正在进行的统计更新完成，并检查数据是否过旧。必要时它会同步来自调制解调器、Wi-Fi 控制器等组件的外部状态、采集 PowerStats 样本，再由 `BatteryUsageStatsProvider` 生成结果。


Binder 是 Android 的跨进程调用机制。Historian 和这条 Binder API 共用 BatteryStats 数据源，但 Historian 解析的是 bugreport 离线文件，取数路径从 bugreport 那里就分开了。

### API 37 查询项的变化

读 `BatteryUsageStatsQuery` 时，我们要分清 builder 设置了哪些 flag（查询标志位），以及结果里还能拿到什么。两个旧的模型查询方法都只用于测试和调试，源码已明确标注不再支持 PowerModel：

- `includePowerModels()` 标记为 deprecated，方法体直接返回 builder，不再设置 flag；
- `powerProfileModeledOnly()` 也已 deprecated，但 Android 17 实现仍会设置 `FLAG_BATTERY_USAGE_STATS_POWER_PROFILE_MODEL`；
- builder 仍支持 battery history、process state、virtual UID（例如 SDK Sandbox 的虚拟 UID）、screen state、power state、累计统计和组件过滤；
- `accumulated()` 请求跨重启和大多数 BatteryStats reset 的连续累计统计，并组合 process、screen 和 power state 维度；
- `PowerStatsAggregator` 位于 `services/core/java/com/android/server/power/stats/processor/`，通过回放 BatteryStats history 聚合样本。

结果侧的 `BatteryConsumer.POWER_MODEL_POWER_PROFILE` 和 `POWER_MODEL_ENERGY_CONSUMPTION` 也已弃用。[`getPowerModel()` 的两个重载](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/BatteryConsumer.java#582) 都直接返回 `POWER_MODEL_UNDEFINED`。`getConsumedPower()` 可以读到归因电量（mAh），但某项电量来自硬件计量还是 Power Profile 估算，这个模型标识区分不了。


## 归因模型的边界

Android 估算各组件和 UID 的耗电量时，通常会用到两类输入：

- Power Profile：设备的 `power_profile.xml` 为各组件配置平均电流，通常以 mA 表示。framework 将电流与活动时长相乘，估算消耗的电量（mAh）；
- Energy consumer / rail：由 Power Stats HAL 报告的累计能量，再按 UID 活动或硬件 attribution（归因数据）分配。

`IPowerStats` AIDL（Android Interface Definition Language，Android 跨进程接口定义语言）对 EnergyConsumer、EnergyMeter Channel 和 PowerEntity 做了区分：

| HAL 数据 | 语义 | 典型用途 |
|---|---|---|
| EnergyConsumer | 子系统在设备本次开机以来的累计能量，可带 UID attribution | framework 组件与 UID 归因 |
| EnergyMeter Channel | bus（供电总线）、sense resistor（电流采样电阻）或 rail 的累计能量 | ODPM、Perfetto、PowerMonitor measurement |
| PowerEntity state residency | 子系统各状态驻留时间、次数和最近进入时间 | 功耗模型与状态诊断 |

HAL 的能量单位是 `uWs`，读数时间戳采用 `CLOCK_BOOTTIME`，单位为毫秒。Channel 名称和 subsystem 字符串由厂商定义，framework 不解释其硬件含义。跨设备比较前，要先查清各自的硬件映射。HAL 不保证每次都返回所有请求项，EnergyConsumer 的 UID 明细也是可选的，归因总和可以小于该组件的累计能量。


没有硬件数据时，估算模型仍可用于同设备、同版本的趋势比较。它的误差来自 `power_profile.xml`、活动时间统计和归因规则，我们在报告里要明确写上“estimated”。有 rail 数据时，系统级能量同样要先经过归因，才能落到前台应用头上。

## A/B 功耗实验怎么做

### 固定测量窗口

我们先定义起止事件，例如“首页首帧完成后开始，连续滚动 60 秒后停止”。两组实验都用相同的 trace section 或测试脚本标记起止。沿用前面的 Perfetto 配置时，要把 `duration_ms` 调到足以覆盖准备阶段、完整滚动过程和结束后的读数，原来的 30 秒不够。别用电池百分比的跳变来划窗口。

### 控制环境

- 固定设备、系统镜像和应用的构建类型（例如两组都用 `release` 包）；
- 固定亮度、刷新率、音量、网络类型和信号条件；
- 记录电池温度、SoC（System on Chip，主芯片）温度、充电状态与 Thermal throttling（过热降频）；
- 关闭自动更新、云同步和不相关账号，或在报告里保留它们的活动记录；
- 让两组测试使用相同的预热、缓存、登录和数据集状态。

拿前面的冷启动能量测试来说，两个包都是 `release`，预编译状态也可能不同。`StartupMode.COLD` 会在每次测量前结束被测进程，预编译方式则由 `compilationMode` 控制。示例没传这个参数，`measureRepeated()` 用的是 `CompilationMode.DEFAULT`。[来源: `MacrobenchmarkRule.kt` 第 63–85 行](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro-junit4/src/main/java/androidx/benchmark/macro/junit4/MacrobenchmarkRule.kt#63)

在 AndroidX `d153d87e` 中，`DEFAULT` 用的是 `BaselineProfileMode.UseIfAvailable`。启用编译时，框架会尝试安装 APK 里的 Baseline Profile（指定哪些类和方法要提前编译），成功后按 `speed-profile` 编译。假如 A 包带了这份配置，B 包没带，两组测试也可能都跑完。比较能量读数前，先在 Logcat 里搜 `No baseline profile was found in the target apk.`，看看哪一组报过这条提示。[来源: `CompilationMode.kt` 第 333–351、428–429 行](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/CompilationMode.kt#428) · [来源: `ProfileInstallBroadcast.kt` 第 86–94 行](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/ProfileInstallBroadcast.kt#86)

如果两组都必须用 Baseline Profile，先确认没有跳过编译，再给 `measureRepeated()` 加上 `compilationMode = CompilationMode.Partial()`。`Partial()` 默认用 `BaselineProfileMode.Require`，找不到这份配置时，框架会在编译阶段抛出异常。[来源: `CompilationMode.kt` 第 126–129、293–309、333–351 行](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/CompilationMode.kt#303)

### 处理顺序效应

连续运行十次 A 再运行十次 B，后半段更可能受到热状态和电量变化影响。更稳妥的方式是交错 A/B 顺序，运行间恢复到相近温度，并保留每次原始 trace 与结果。


### 同时保留三层记录

1. 重复采集 Macrobenchmark `Type.Energy` 或外部仪表读数，比较窗口能量分布；
2. Perfetto 解释 CPU、GPU、WLAN 等 rail 和线程活动；
3. Batterystats/Historian 检查较长窗口里的 Wakelock、job、alarm 和后台归因。

若三层记录对不上，我们先查时间窗口、系统噪声、缓存与单位，把矛盾解决掉再下结论。挑最符合预期的一组数字放进报告，只会把问题藏起来。


## 版本演进

| 版本或时间点 | 变化 | 使用方式 |
|---|---|---|
| Android 5.0 / API 21 | Battery Historian 的原始支持范围从 Lollipop 开始 | 用于历史事件与统计回看，归档版本不保证能解析新系统的所有字段 |
| Android 10 / API 29 | Perfetto 引入 `android.power`；累积功耗统计从 `IPower.hal` 迁到 `IPowerStats.hal` | 旧 HAL 客户端在缺少 `IPowerStats.hal` 时需回退到 `IPower.hal`，不能据此假设有 rail 数据 |
| 2022 年 12 月 29 日 | Google Battery Historian 仓库归档 | 不再把它作为新项目的默认入口 |
| Android Studio Hedgehog | Power Profiler 展示 ODPM Power Rails | 官方高精度支持以 Pixel 6+ 为准 |
| AndroidX Benchmark 1.2.0 / 1.3.0 | `PowerMetric` 加入；随后增加设备能力检查 | API 29+，高精度结果仍是系统级 |
| Android 15 / API 35 | 公开 `PowerMonitor` 枚举与读取 API | 读取设备本次开机以来的累计能量 |
| Android 17 / API 37 | PowerMonitor 按权限选择刷新阈值；`getPowerModel()` 只返回 `POWER_MODEL_UNDEFINED` | 逐项检查读数时间戳，不靠废弃的模型标识区分估算与计量 |

## 常见误读

### “Historian 某一行持续变色，所以它就是耗电来源”

色块表示活动或状态。能量结论还要结合归因统计、rail、线程或外部测量。

### “ODPM 是硬件计量，所以数值属于目标应用”

ODPM 量的是设备 rail。应用归因要借助受控场景、线程活动和 BatteryStats。

### “PowerMonitor 返回的是瞬时功率”

返回值是设备本次开机以来的累计 `uWs`。平均功率来自两个样本的能量差和时间差。

### “250 ms 表示 Android 17 每 250 ms 采一次硬件”

250 ms 是 fine 调用触发缓存刷新尝试的年龄阈值；硬件是否每 250 ms 更新、读数是否够新，由 HAL 与设备实现决定。

### “fine 权限会返回完全原始、无随机化的数值”

Android 17 对两种调用都检查当前和前值是否有效，满足条件时调用有界随机化；首次有效读数等分支可直接返回当前值。fine 权限改变的是刷新阈值，两条路径共享读数状态，长期原始读数依旧没有保证。

### “Power Profiler 在不支持 ODPM 的设备上会自动给出等价估算”

设备可能只提供 battery capacity、charge 或 current；缺少 rail 时没有等价的高精度子系统能量。界面是否展示旧估算项还取决于 Studio 与设备版本，测试程序应显式检查设备能力。

## 源码与官方文档

- [Battery Historian 使用说明与维护状态](https://developer.android.com/topic/performance/power/battery-historian)
- [Batterystats 与 Battery Historian 采集步骤](https://developer.android.com/topic/performance/power/setup-battery-historian)
- [Google Battery Historian 归档仓库](https://github.com/google/battery-historian)
- [Android Studio Power Profiler](https://developer.android.com/studio/profile/power-profiler)
- [Macrobenchmark PowerMetric API](https://developer.android.com/reference/androidx/benchmark/macro/PowerMetric)
- [固定提交的 AndroidX PowerMetric 实现](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/benchmark/benchmark-macro/src/main/java/androidx/benchmark/macro/Metric.kt)
- [Macrobenchmark 指标说明](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
- [Android vitals 过度 Partial Wakelock 判定标准](https://developer.android.com/topic/performance/vitals/excessive-wakelock)
- [Perfetto power 数据源](https://perfetto.dev/docs/data-sources/battery-counters)
- [Android 17 Perfetto 调度事件与进程信息](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/cpu-scheduling.md#56) · [应用 trace 标记](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/getting-started/atrace.md#458)
- [Android 17 Perfetto 功耗采集端](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/power/android_power_data_source.cc#197) · [读数时间戳](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/android_probes_module.cc#127)
- [Android 17 Perfetto PowerConfig](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/power/android_power_config.proto)
- [Android 17 Perfetto power rails SQL 模块](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/power_rails.sql)
- [Android 17 SystemHealthManager PowerMonitor 入口](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/health/SystemHealthManager.java)
- [Android 17 PowerMonitor 类型与设备支持](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerMonitor.java)
- [Android 17 PowerMonitorReadings 单位与时间戳](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerMonitorReadings.java)
- [Android 17 PowerStatsService 缓存与随机化](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsService.java)
- [Android 17 IntervalRandomNoiseGenerator](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/powerstats/IntervalRandomNoiseGenerator.java)
- [Android 17 BatteryStatsService](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/BatteryStatsService.java)
- [Android 17 BatteryStats 重置条件](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/power/stats/BatteryStatsImpl.java#11215) · [CPU running 的历史记录](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/BatteryStatsHistory.java#1612)
- [Android 17 BatteryUsageStatsQuery](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/BatteryUsageStatsQuery.java)
- [Android 17 PowerStatsAggregator](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/power/stats/processor/PowerStatsAggregator.java)
- [Android 17 Power Stats HAL AIDL](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/IPowerStats.aidl)
- [Power Stats HAL 官方说明](https://source.android.com/docs/core/power/power-stats-hal)

**延伸阅读**：[11.1 Android 功耗模型与系统级优化](../../part2-performance/ch11-power/01-android-power-model-system-optimization.md) · [11.2 App 耗电优化与案例](../../part2-performance/ch11-power/02-app-power-optimization-cases.md) · [11.3 WakeLock 机制与功耗分析](../../part2-performance/ch11-power/03-wakelock.md) · [15.1 Android Studio Profiler](01-as-profiler.md) · [16.3 线上性能监控](../ch16-methodology/03-performance-metrics-online-monitoring.md)
