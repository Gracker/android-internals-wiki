---
title: ApplicationStartInfo 与启动归因上报
chapter: '26.7'
section: '26.7'
status: finalized
applicable_versions: Android 15 (API 35) - Android 17 (API 37)
last_verified: '2026-12-31'
last_source_verified_at: '2026-12-31'
last_verified_against: Android Developers startup, exit, SystemClock, profiling and Macrobenchmark references; android-17.0.0_r1 tracker, AMS, ActivityManager, ActivityThread, ProcessList, ActiveServices, ActivityMetricsLogger and ProfilingTrigger; 37.2 source event excluded from 37.0; Kotlin compiled against API 36 stubs, no device test
last_idle_audit_at: '2026-12-31T10:43:10+08:00'
confidence: high
sources:
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 9.md
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 10.md
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 33.md
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 34.md
- type: legacy-reference-preserved
  path: Clippings/线上疑难问题该如何排查和跟踪？-Android开发高手课-极客时间 35.md
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationStartInfo
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessStartReasons(int)
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/os/SystemClock
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingResult
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/about/versions/17/features
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected
- type: legacy-reference-preserved
  path: frameworks/base/core/java/android/app/ApplicationStartInfo.java
- type: legacy-reference-preserved
  path: frameworks/base/core/java/android/app/ActivityManager.java
- type: legacy-reference-preserved
  path: packages/modules/Profiling/framework/java/android/os/ProfilingTrigger.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationStartInfo.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessList.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActiveServices.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: official
  path: https://developer.android.com/reference/androidx/benchmark/macro/StartupMode
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
tags:
- observability
- startup
- application-start-info
- profilingmanager
related_chapters:
- '8.2'
- '15.7'
- '26.6'
last_draft_polish_at: '2026-08-15T20:39:58+08:00'
last_review_finalize_at: '2026-08-15T20:39:58+08:00'
last_rework_at: '2026-08-15T20:39:58+08:00'
---

# ApplicationStartInfo 与启动归因上报

启动耗时要结合启动类型、启动原因和前一次进程状态解释。桌面图标触发的冷启动、最近任务恢复、广播拉起和低内存后的状态恢复，即使首帧耗时相同，优化方向也可能完全不同。

Android 15 / API 35 引入 `ApplicationStartInfo`，为应用提供系统侧的启动记录：进程身份、启动原因、冷/温/热类型、启动状态和单调时钟时间戳。冷启动需要创建进程，温启动的常见场景是在已有进程中重建 Activity，热启动则把已有 Activity 带回前台。

业务侧仍需记录首页何时可用、页面路由、异步数据完成和产品场景；Perfetto 与 `ProfilingManager` 继续用于还原线程、调度、输入输出（I/O）和 Binder 进程间通信等运行时现场。

> 源码基线：AOSP `android-17.0.0_r1` 的 `ApplicationStartInfo.java`、`ActivityManager.java` 和 `ProfilingTrigger.java`。

## ApplicationStartInfo 位于哪一层

一份可用的启动证据分三层，接入时我们先弄清每一层各自回答什么：

| 层次 | 回答的问题 | 主要数据 |
|---|---|---|
| 系统启动记录 | 进程为何启动，处于哪种启动状态，系统记录到哪些阶段 | `ApplicationStartInfo` |
| 业务体验记录 | 用户从哪个入口进入，何时看到主内容并可交互 | route（页面路由）、scene（入口场景）、home ready（首页可用）、业务阶段 |
| 重型诊断附件 | 慢在主线程、I/O、锁、Binder、渲染还是类加载 | Perfetto system trace、stack sampling（定期抽取调用栈） |

慢代码的定位交给第三层的 Perfetto，TTID / TTFD 的平台指标另有一套算法，`ApplicationStartInfo` 负责的是第一层的系统归因。TTID（time to initial display）表示从系统收到启动 Intent 到首帧显示的时间。TTFD（time to full display）从同一起点算到应用可用，需要应用通过 `reportFullyDrawn()` 通知系统。没有这个信号，系统就不会报告 TTFD。

把系统记录和业务样本关联起来时，我们先核对进程身份和启动时间。即使是同一进程，前后两次打开页面也可能对应不同的启动记录。

<!-- gracker-diagram: a292-01-three-start-evidence-layers -->
![启动归因由系统、业务和重型附件共同建立](../../assets/diagrams/ch26/a292-01-three-start-evidence-layers.png)

图：系统启动记录提供归因字段，慢代码定位和用户总体分布仍需其他证据与明确测量口径。

## Android 15 的两种读取入口

读取入口有两个：历史查询负责拉取最近的启动记录，首帧完成回调负责在首帧后投递记录。我们先看历史查询。

### 历史记录

`ActivityManager#getHistoricalProcessStartReasons(maxNum)` 返回调用应用最近的启动记录，按时间从近到远排序。系统使用环形缓冲区保存记录：空间有限，新记录会逐步替换较早记录。`maxNum = 0` 表示不额外限制返回条数，但结果仍受系统缓冲区容量限制。

在 `android-17.0.0_r1` 中，公开查询按调用方 UID 汇总记录，不按当前 PID 筛选。多进程应用只查一条，拿到的可能是另一个进程的启动记录。所以定位本次启动时，用 `processName`、PID 和 `START_TIMESTAMP_LAUNCH` 三项核对，列表第一项只是最近的一条记录。

历史查询可能包含尚未完成的启动记录。startup state 表示系统收集这条记录的进度，start type 才表示冷、温或热启动。读取后先看 `getStartupState()`，再决定哪些字段可用：

| startup state | API 文档列出的可用字段 | 处理方式 |
|---|---|---|
| `STARTUP_STATE_STARTED` | `START_TIMESTAMP_LAUNCH` 和始终可用的身份/原因字段 | 可用于提前判断启动原因；不要强行读取启动类型 |
| `STARTUP_STATE_ERROR` | 不保证新增阶段时间戳 | 记录错误状态和已有字段，不计算完整启动耗时 |
| `STARTUP_STATE_FIRST_FRAME_DRAWN` | 另列出 `APPLICATION_ONCREATE`、`BIND_APPLICATION`、`FIRST_FRAME` | 可以分析首帧；计算每段耗时前仍要检查起止字段 |

到了首帧状态仍然要逐项查字段，因为 `android-17.0.0_r1` 的 `AppStartInfoTracker` 收到并写入 `FIRST_FRAME` 就更新状态，不会顺带检查 `BIND_APPLICATION` 和 `APPLICATION_ONCREATE`。例如，在已有进程里重建 Activity，应用不需要再执行一次 `Application.onCreate()`。遇到这种缺少进程初始化时间戳的记录，我们保留缺失值，不去借上一次冷启动的数。

`getStartType()` 只在 `STARTUP_STATE_FIRST_FRAME_DRAWN` 时有保证。尚未完成的记录可能返回 `START_TYPE_UNSET`，也可能已经带有部分值，所以线上协议用 nullable 或 `unavailable` 承接未设置值，把它和热启动区分开。

<!-- gracker-diagram: a292-02-startup-state-controls-available-fields -->
![先看 startupState，再解释类型与阶段字段](../../assets/diagrams/ch26/a292-02-startup-state-controls-available-fields.png)

图：`STARTED` 只表示读到记录时尚未完成。后续读到同一次启动的首帧或错误状态时，更新原样本，避免把一次启动算成两次。

### 首帧完成回调

`addApplicationStartInfoCompletionListener(executor, listener)` 监听首帧绘制完成，不等 `Activity.reportFullyDrawn()`。每次注册至多回调一次，触发后自动移除。按 API 文档的建议，在后台线程注册，用后台 `Executor` 处理记录。

如果注册时首帧已经画完，还能收到这次启动的记录吗？`ActivityManager` 文档写的是立即投递已完成的记录。但在 `android-17.0.0_r1` 中，`ActivityManagerService` 把注册请求交给 `AppStartInfoTracker.addStartInfoCompleteListener()`，这里只按 UID 保存回调，不查历史。写入 `FIRST_FRAME` 时才会按 UID 分发并移除回调。注册晚了的启动，重新注册是补不回来的；收到回调时，我们也要核对它属于哪次启动。

首帧回调拿到的副本不会自动更新。需要 `START_TIMESTAMP_FULLY_DRAWN` 时，在 `reportFullyDrawn()` 后调用 `getHistoricalProcessStartReasons(maxNum)`，按进程身份和启动时间匹配原记录。第一次重读可能还没有这个字段，可以限制重试次数，读到后更新原样本；仍然缺失就留空，既不忙等也不用 0 补。

文档还写到新 listener 会替换旧 listener。这个版本的 `ActivityManager` 会保留不同的 listener，忽略按 `equals()` 判断为重复的注册，通过同一个 Binder 回调分发后清空列表。应用宜统一管理注册，停止监听时显式调用 `removeApplicationStartInfoCompletionListener(listener)`。

## 字段边界

字段本身不多，容易出错的是每个字段的适用条件。我们先看身份和原因，再看冷、温、热的判定。

### 身份和原因

| 字段 | 含义 | 注意事项 |
|---|---|---|
| `getPid()`、`getProcessName()` | 本次启动的进程身份 | PID 是进程编号，进程退出后会被复用，不能单独做主键 |
| `getPackageUid()`、`getRealUid()`、`getDefiningUid()` | 安装 UID、运行 UID 和外部服务定义 UID | UID 是系统用于身份与权限检查的编号；隔离进程、external service 场景下三者可能不同 |
| `getReason()` | 触发进程启动的细粒度原因 | API 35 起始终有值；不能代替组件分类 |
| `getIntent()` | 系统保留的启动 Intent | extras（Intent 携带的附加键值）已移除，返回值仍可能为空；不要上传完整 Intent |
| `getLaunchMode()` | 启动 Activity 的 launch mode（实例复用模式） | 非 Activity 启动不要过度解释 |
| `wasForceStopped()` | 是否为应用被 force-stop（强行停止）后的首次进程启动 | 可用于重新注册此前被清理的 alarm（定时任务）、job（调度任务）等 |

external service 的代码由另一个包提供。以 `BIND_EXTERNAL_SERVICE` 绑定且服务启用 `android:useAppZygote` 时，`getDefiningUid()` 指向服务提供方。区分 UID 字段之后，还要看这份记录查不查得到：`android-17.0.0_r1` 的 `AppStartInfoTracker.addStartInfoLocked()` 不保存隔离 UID 的启动记录，隔离进程本身也在历史查询的调用范围之外。

公开的 start reason 包括 alarm、backup、boot complete、broadcast、content provider、job、launcher、launcher recents、push、service、start activity 和 other。reason 描述启动诱因，同一个原因可能覆盖多种组件，组件类型从 reason 里读不出来，要靠 Android 16 起才有的 start component 字段。

Android 16 / API 36 增加的 `getStartComponent()` 用于区分 Activity、Service、Broadcast、ContentProvider 和 Other。API 36 起应先按 start component 分流，再结合 reason 细分来源；Android 15 没有该字段，只能保留 reason，并接受较低的分类精度。

### 冷、温、热启动

`getStartType()` 的公开语义如下：

- `START_TYPE_COLD`：进程从头启动。
- `START_TYPE_WARM`：按 API 文档的描述，至少保留了 `SavedInstanceState`（Activity 状态保存数据）。
- `START_TYPE_HOT`：已有应用状态被带回前台。
- `START_TYPE_UNSET`：启动类型尚未设置。

拿到 `savedInstanceState` 能断定这次是温启动吗？启动性能指南把进程重启后复用保存状态也列作温启动的例子，但 `android-17.0.0_r1` 的 `ActivityMetricsLogger.TransitionInfo.create()` 先看进程是否在运行。进程不在时，即使任务还在，也按冷启动处理。进程在运行时，只有未新建 Activity 且原 Activity 仍关联进程，才按热启动处理，否则按温启动处理。线上统计我们保留系统返回的类型，另记业务是否恢复了状态。

首页冷启动耗时只统计符合首页入口定义、已完成首帧且类型为 `START_TYPE_COLD` 的样本，warm 和 hot 分开统计。后台 Service、Broadcast、ContentProvider 启动可能没有界面，没有首帧是预期内的情况；它们单独统计为后台拉起情况或组件初始化成本。

看首页启动失败率和完成率时，分母要来自能独立计数的首页启动尝试。我们把 `ERROR`、观察窗口结束时仍未完成、未上报这几类样本都保留下来，分别看失败和采集缺口。系统历史是有界的，从未留下记录的启动从这里数不出来；缺报我们先记为采集缺口，和失败分开看。

用户入口还要结合 reason 和业务 route：

| 系统字段 | 建议指标分组 |
|---|---|
| component 为 Activity，reason 为 `LAUNCHER` 或 `LAUNCHER_RECENTS` | 用户显式启动候选；结合业务入口确认，cold/warm/hot 分开 |
| component 为 Activity，reason 为 `START_ACTIVITY` | 外部跳转、通知或 deep link（深层链接）候选；由业务 entry scene 细分 |
| component 为 Service/Broadcast/ContentProvider | 后台或组件启动，不进入首页 SLA |
| reason 为 `PUSH` | 推送拉起与推送点击路径分开，依赖业务事件确认 |
| reason 为 `OTHER` | 保留原始字段，进入待分类样本 |

Android 15 缺少 start component，这时样本的分类保持候选状态：服务端可以标记 `component_source = unavailable`，并让业务入口补充候选分类。即使有组件字段，公开常量也未必会在每条具体路径上出现。例如 `android-17.0.0_r1` 的 `onActivityIntentStarted()` 按 Intent 是否含 `CATEGORY_LAUNCHER` 设置 `LAUNCHER` 或 `START_ACTIVITY`，这条路径就不单独标记 `LAUNCHER_RECENTS`。

<!-- gracker-diagram: a292-04-component-reason-and-start-type -->
![组件、原因、冷温热是三个独立维度](../../assets/diagrams/ch26/a292-04-component-reason-and-start-type.png)

图：后台Service/Broadcast/Provider不进首页冷启动耗时分布；通知、深链和推送点击由业务场景进一步区分。

## 时间戳协议

前面几节看的是字段怎么读，这一节看时间戳怎么算：哪些 key 会缺失、用哪种时基、相减要满足什么条件。

`getStartupTimestamps()` 返回的 `Map<Integer, Long>` 本身不为 null，但具体的 key 可能缺失。时间戳按 `CLOCK_MONOTONIC` 时基记录，单位是纳秒，起点不是 Unix epoch。`android-17.0.0_r1` 的 [ActivityMetricsLogger](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java) 和 `ActivityThread` 分别用 `SystemClock.uptimeNanos()` 记录首帧和 `Application.onCreate()` 的调用时间。这个时钟不计深睡；`elapsedRealtimeNanos()` 则计入深睡。两种读数相减之前，我们先确认它们来自同一个时钟，详见 [SystemClock 契约](https://developer.android.com/reference/android/os/SystemClock)。

系统公开的主要 key 包括：

| key | 事件 |
|---|---|
| `START_TIMESTAMP_LAUNCH` | 系统开始启动 |
| `START_TIMESTAMP_FORK` | 系统准备通过 fork（复制进程模板）创建应用进程；`android-17.0.0_r1` 的 `ProcessList` 在发起创建前取时，不能当成进程创建完成时间 |
| `START_TIMESTAMP_BIND_APPLICATION` | 系统调用 `bindApplication`，把应用信息交给新进程 |
| `START_TIMESTAMP_APPLICATION_ONCREATE` | `Application.onCreate()` 调用 |
| `START_TIMESTAMP_FIRST_FRAME` | 首帧绘制 |
| `START_TIMESTAMP_FULLY_DRAWN` | 系统处理应用的 `reportFullyDrawn()` 信号时记录的时间 |
| `START_TIMESTAMP_INITIAL_RENDERTHREAD_FRAME` | RenderThread（渲染线程）开始处理初始帧 |
| `START_TIMESTAMP_SURFACEFLINGER_COMPOSITION_COMPLETE` | SurfaceFlinger（系统合成服务）完成画面合成 |

可用性由启动状态、启动组件和系统采集情况共同决定：`FULLY_DRAWN` 要等应用调用 `reportFullyDrawn()` 才可能出现。Android 官方文档还标明：Service 启动的 `START_TIMESTAMP_LAUNCH` 在 Android 16 及更早版本可能不正确，所以 API 35 / 36 上 Service 启动的耗时门禁把这个值排除在外。在 `android-17.0.0_r1` 中，`ActiveServices` 通过 `SystemClock.uptimeNanos()` 取时，再把这个值传给 `handleProcessServiceStart()`。跨版本比较时要保留系统版本和原始值。

`START_TIMESTAMP_SOURCE_EVENT` 记录触发启动的源事件时间。API 文档标注它从 Android 17 的次要版本 37.2 起提供，只用于 Activity，时基为 `SystemClock.uptimeNanos()`。`android-17.0.0_r1`（API 37.0）没有这个常量。接入时我们核对完整 SDK 版本和记录里实际存在的 key；`SDK_INT >= 37` 这一条区分不开 37.0 和 37.2。

阶段耗时只在同一记录、两个 key 均存在时相减。例如：

- `FIRST_FRAME - LAUNCH` 可保存为系统首帧原始区间，前提是 Activity 启动且 launch 时间可信。
- `APPLICATION_ONCREATE - BIND_APPLICATION` 表示从 bindApplication 记录点到 `Application.onCreate()` 被调用的区间，框架在两点之间执行的工作也算在里面，所以它给不出 `Application.onCreate()` 自身的耗时。
- `FULLY_DRAWN - LAUNCH` 保留为系统原始区间，只在字段齐全、差值非负且业务上报时机一致时比较。如果应用在首帧之前就调用 `reportFullyDrawn()`，系统会推迟处理，平台报告的 TTFD 与 TTID 相同。Macrobenchmark 的 `timeToFullDisplayMs` 则算到包含该信号或紧随其后的第一帧渲染完成。这几种结果的终点各不相同，分开存放，各自成分布。

系统时间戳和 `System.currentTimeMillis()` 分属两种时基，相减之前要先按下面的方法换算到同一时基。若要给记录增加可读的 wall-clock（日历时钟）时间，我们在采集瞬间同时保存 wall-clock 与同一 uptime 时基的校准点；已有 elapsedRealtime 数据需另记录 uptime/elapsed 对应关系并保留换算误差，再在同一 boot session（一次开机周期）内近似换算。设备重启或系统时间变化后，关联置信度要相应降低。

<!-- gracker-diagram: a292-05-uptime-versus-elapsed-realtime -->
![都是纳秒单调时钟，也不能混用深睡规则](../../assets/diagrams/ch26/a292-05-uptime-versus-elapsed-realtime.png)

图：阶段差只在同一记录、同一时基且key齐全时计算；纳秒单位相同不能证明时基相同。

### 把业务 ready 写入同一 Map

API 35 的 `ActivityManager#addStartInfoTimestamp(key, timestampNs)` 向应用最近一条启动记录写入时间戳。开发者 key 从 `START_TIMESTAMP_RESERVED_RANGE_DEVELOPER_START` 到 `START_TIMESTAMP_RESERVED_RANGE_DEVELOPER`，即 21 到 30，越界会抛出 `IllegalArgumentException`。接口返回 `void`，写入是否生效要靠事后查询来确认。

API 文档说同一个 key 可以覆盖旧值，`reportFullyDrawn()` 后添加的时间戳会被丢弃。在 `android-17.0.0_r1` 中，写入还要经过 `AppStartInfoTracker` 的检查。它选中包名和 UID 对应的最新记录后，先调用 `AppStartInfoContainer.isAddTimestampAllowed()`。只要记录处于 `ERROR`、已经写入首帧，或该 key 已有值，检查就会拒绝这次写入，不会执行 Map 的 `put()`。

例如，首页先画出骨架屏，等数据返回才可用。这时即使还没调用 `reportFullyDrawn()`，系统记录也可能已进入 `FIRST_FRAME_DRAWN`。应用在首页可用时自己记下 `home_ready_ns`，再尝试写入系统记录；ready 的上报时机以业务定义为准，占位值也不提前写。

示例使用 API 36 的 `getStartComponent()` 和 `BAKLAVA`，编译需要 `compileSdk` 至少为 36，并依赖 AndroidX Annotation。调用方在 API 35 及以上使用这两个函数，API 35 上的 `startComponent` 留空。

```kotlin
import android.app.ActivityManager
import android.app.ApplicationStartInfo
import android.content.Context
import android.os.Build
import android.os.SystemClock
import androidx.annotation.RequiresApi

data class StartEvidence(
    val pid: Int, val processName: String,
    val packageUid: Int, val realUid: Int, val definingUid: Int,
    val reason: Int, val startupState: Int,
    val startType: Int?, val startComponent: Int?,
    val wasForceStopped: Boolean,
    val timestampsNs: Map<Int, Long>,
)

@RequiresApi(Build.VERSION_CODES.VANILLA_ICE_CREAM)
fun readRecentStarts(context: Context, maxRecords: Int = 0): List<StartEvidence> {
    require(maxRecords >= 0) // 0 仍只读取平台当前保留的有界历史。
    val am = requireNotNull(context.getSystemService(ActivityManager::class.java))
    return am.getHistoricalProcessStartReasons(maxRecords).map { info ->
        val completed =
            info.startupState == ApplicationStartInfo.STARTUP_STATE_FIRST_FRAME_DRAWN
        StartEvidence(
            pid = info.pid, processName = info.processName,
            packageUid = info.packageUid, realUid = info.realUid,
            definingUid = info.definingUid,
            reason = info.reason, startupState = info.startupState,
            startType = if (completed) {
                info.startType.takeUnless { it == ApplicationStartInfo.START_TYPE_UNSET }
            } else null,
            startComponent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.BAKLAVA) {
                info.startComponent
            } else null,
            wasForceStopped = info.wasForceStopped(),
            timestampsNs = info.startupTimestamps.toMap(),
        )
    }
}

@RequiresApi(Build.VERSION_CODES.VANILLA_ICE_CREAM)
fun markHomeReadyBeforeFullyDrawn(context: Context, rememberLocally: (Long) -> Unit) {
    val homeReadyNs = SystemClock.uptimeNanos()
    rememberLocally(homeReadyNs)
    val am = requireNotNull(context.getSystemService(ActivityManager::class.java))
    am.addStartInfoTimestamp(
        ApplicationStartInfo.START_TIMESTAMP_RESERVED_RANGE_DEVELOPER_START,
        homeReadyNs,
    )
}
```

示例把 key 21 固定分配给 `HOME_READY`，各模块共用一份分配表。在业务定义的 ready 点、`reportFullyDrawn()` 之前调用标记函数，`rememberLocally` 只把原值记入本次启动的业务样本。若 ready 晚于上报，只记业务时间。

后台查询时，先匹配同一次启动，再核对 key 21 和本地保存的值。服务不可用、写入或查询抛出异常、查询成功但缺少 key，这三种情况分开记录：查询失败记为失败，和空列表区分开；缺少 key 的字段留空，0 和业务值都不往系统字段里填。

## 启动证据记录（envelope）

系统记录和业务体验记录可以放在同一个 envelope，也就是一条汇集启动证据的结构化记录，但每个字段都要标明来源。

| 字段组 | 建议字段 | 约束 |
|---|---|---|
| 记录身份 | `start_record_key`、开机区间、launch_ns、pid、processName、packageUid、realUid | 版本化无歧义编码尽力识别；startup_state、后补fully_drawn等可变字段不进入稳定身份，缺launch时保留本地接收ID与候选关联 |
| 系统归因 | `startup_state`、`start_type`、`start_reason`、`start_component`、`was_force_stopped` | 保留 API 可用版本和字段来源 |
| 系统时间 | `launch_ns`、`fork_ns`、`bind_application_ns`、`app_on_create_ns`、`first_frame_ns`、`fully_drawn_ns` | 缺失为 null；保留原始值 |
| 业务时间 | `home_ready_ns`、`first_interactive_ns`、`report_fully_drawn_policy` | 使用同一uptime/CLOCK_MONOTONIC时基；记录协议版本与开机区间 |
| 业务入口 | `route_name`、`entry_scene`、`install_or_upgrade_state` | 使用有限枚举，避免上传原始 URI（统一资源标识符） |
| 口径调整 | `raw_duration_ms`、`adjusted_duration_ms`、`adjustment_reason` | raw 是系统原始时长，adjusted 是按产品协议调整后的时长；调整值不能覆盖原始值 |
| 诊断关联 | `session_id`、`trace_id`、`case_id`、`app_version`、`os_build`、`api_level` | 关联文件时保留 source |
| 策略信息 | `sample_policy_version`、`consent_state`、`upload_policy` | 支持审计和远程停用 |

广告、引导页或登录流程是否纳入产品体验指标的口径调整，应由版本化协议定义。研发回归始终保留原始时长，否则一次产品流程变化可能被误判为系统启动性能改善。

业务 `home_ready` 可以早于或晚于其他页面条件，它是业务时间，和 TTFD 各算各的。主内容可见且可用时再报告 fully drawn，跨版本保持同一定义。以 Compose 为主的页面按 Macrobenchmark 指南使用 `ReportDrawn`、`ReportDrawnWhen` 或 `ReportDrawnAfter`，避免在组合过程中手动调用 `Activity.reportFullyDrawn()`。

## Android 17 冷启动 trigger

前面读的都是系统已经记好的字段，这一节看 Android 17 新加的冷启动采集：它什么时候触发、结果怎么拿回来。trigger 是系统事件满足条件后启动或保存 profiling 结果的触发器。Android 17 / API 37 的 `TRIGGER_TYPE_COLD_START` 用于尽早采集冷启动。在 `android-17.0.0_r1` 中，`ActivityManagerService` 的启动观察器在 `onActivityLaunched()` 里判断启动类型。相关开关开启、包名非空且类型为 `START_TYPE_COLD` 时，系统会尝试异步通知 profiling 服务。后台 Service 启动也可能标为 cold，要判断是不是它触发了这次采集，还得看 start component。

采集获准后，系统新建 system trace 和 stack sampling profile，持续到应用调用 `reportFullyDrawn()`；未调用时，公开 API 给出的默认停止时间为 5 秒。

该 trigger 使用 discard buffer（满后丢弃新事件的缓冲区），以保留启动早期内容。采集本身可能延迟开始，也可能因服务尚未就绪或[进程、系统两级限流](https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected)而拿不到结果。启动趋势仍要靠轻量记录统计。

| 数据 | 采集频率 | 主要用途 |
|---|---|---|
| `ApplicationStartInfo` 结构化字段 | 按线上轻量采样策略 | 分桶、趋势、版本回归 |
| 业务 ready 与 route | 按业务指标策略 | 用户体验和页面归因 |
| cold-start system trace + stack sampling | 低频、问题版本或指定 case（诊断案例） | 定位线程、I/O、Binder、调度与调用栈 |

触发器和结果监听器的生命周期不同。API 36 起，通过 `addProfilingTriggers(triggers)` 注册的触发器在应用重启和设备重启后仍然有效。已注册的同类型配置会被替换，但一次提交的列表里有重复或无效的类型，整个请求就会被忽略。停采时用 `removeProfilingTriggersByType(types)` 移除指定类型，或用 `clearProfilingTriggers()` 清空全部触发器。下次启动时跳过注册，之前的配置仍会生效。

系统触发的结果只交给全局监听器。进程重启后，我们用 `ProfilingManager#registerForAllProfilingResults(executor, listener)` 重新注册，指定后台 `Executor`。如果应用在采集结束前退出，结果可能在下次启动才送达。检查 `ProfilingResult` 的 `getTriggerType()` 和 `getErrorCode()`，成功后再读 `getResultFilePath()`。错误码非 `ERROR_NONE` 时路径为空。回调到达时间说明不了附件属于哪次启动，归属要另行核对；没收到文件属于预期的降级情况，启动失败的判定要另找依据。

API 36 的 `TRIGGER_TYPE_APP_FULLY_DRAWN` 在 Activity 冷启动调用 `reportFullyDrawn()` 后尝试保存后台 system trace 快照，要求当时有正在运行的后台 trace 且限流配额可用。API 37 的 `TRIGGER_TYPE_COLD_START` 不依赖这条后台 trace。

<!-- gracker-diagram: a292-07-cold-start-new-profile-versus-fully-drawn-snapshot -->
![Cold-start 新建采集与 fully-drawn 保存快照不同](../../assets/diagrams/ch26/a292-07-cold-start-new-profile-versus-fully-drawn-snapshot.png)

图：高成本附件只做抽样诊断，不能替代每次启动的轻量记录；回调缺失和无文件保留预期降级状态。

## 与 ApplicationExitInfo 联合归因

`ApplicationExitInfo` 记录进程退出，`ApplicationStartInfo` 记录启动。把已有 Activity 带回前台并不需要进程先退出再重启。排查进程重启时，也要先核对两份记录的时间和进程身份：

- exit timestamp 是 Unix epoch 毫秒。
- start timestamp 是单调时钟纳秒。
- 前一次退出 PID 与本次启动 PID 通常不同，匹配条件里没有 PID 相等这一项。
- 用户改时间、设备重启和包更新都会影响关联。

我们保留两份原始记录，再生成带置信度的关联边；关联边表示“这次启动可能接在那次退出之后”，两份原记录各自保留。候选匹配可以使用包 UID、processName、前后顺序、应用版本、boot session、采集时的 wall / monotonic 快照和业务 session。时间窗口由线上数据校准，平台这边没有给出保证。

| 上次退出证据 | 本次启动证据 | 排障方向 |
|---|---|---|
| `REASON_CRASH` / `REASON_CRASH_NATIVE` | 短时间后 cold start | 崩溃后重启或崩溃循环；关联 Crash SDK 样本 |
| `REASON_ANR` | cold start 且回到相同 route | ANR 后用户重进；关联 ANR trace 和 profiling |
| `REASON_LOW_MEMORY`（设备支持上报 LMK，即低内存终止） | cold start，业务请求恢复状态 | 状态重建、缓存回填和恢复耗时 |
| `REASON_PACKAGE_UPDATED` | 新版本首次启动 | 升级首启分桶；旧进程和新进程版本不同 |
| 用户请求终止 | `wasForceStopped()` 或用户再次显式启动 | 不计为 crash 恢复；检查 alarm/job 是否需重新注册 |

先用 `ActivityManager.isLowMemoryKillReportSupported()` 检查设备能否上报 LMK。不支持时，内存压力导致的退出会记作 `REASON_SIGNALED`，`getStatus()` 为 `SIGKILL`。反过来，看到 `SIGKILL` 还证明不了是 LMK，要结合设备是否支持上报一起看。

`REASON_USER_REQUESTED` 既可能来自强行停止，也可能来自用户移除最近任务。判断是否为强行停止后的首次进程启动，优先看本次记录的 `wasForceStopped()`。匹配失败时保留“无可确认前序退出”，我们不把最近的一条退出记录硬关联给当前启动。

<!-- gracker-diagram: a292-08-previous-exit-current-start-confidence-edge -->
![前序退出和本次启动保留两份记录，再建立关联边](../../assets/diagrams/ch26/a292-08-previous-exit-current-start-confidence-edge.png)

图：崩溃、ANR、LMK恢复、升级首启和用户再开分桶不同；PID不要求相等，包更新也会改变产物版本。

## 数据保留、采样和隐私

启动记录字段较轻，profiling 文件较重，两者要分配不同预算。

- 历史查询的 `maxNum` 由客户端策略配置，读取后用稳定 record key 去重。
- completion listener 在首帧阶段只做内存复制或轻量落盘，避免同步网络和重型序列化影响启动。
- 端侧队列要设置容量、过期时间和失败退避；达到磁盘预算时优先删除过期诊断文件。
- 结构化字段和 profiling 文件使用不同的采样、上传条件、保留期限和访问权限。
- 记录采样策略版本、丢弃原因、上传状态和 `ProfilingResult` 错误码，便于判断“没有数据”的原因。

`getIntent()` 已移除 extras，但上传时我们仍然只传映射后的字段。Intent 的 action（动作）、data URI（目标数据）、component（目标组件）、flags（行为标志）或 referrer（来源页面）可能暴露业务路径与用户关联信息。服务端只接收经过白名单映射的 `entry_scene` 和 `route_name`；未知值归到 other，原始字符串留在端侧。

system trace 和 stack sampling 可能包含方法名、线程名、调度关系、路径和业务调用栈。上传需要适用的用户同意或合规依据、远程开关、传输与静态加密、最小权限、访问审计、保留期限和删除机制。

## CI 与灰度门禁

指标接进 CI 和灰度之后，同一套名字会在三种环境里出现，这一节说明它们的数值为什么各算各的。Macrobenchmark 是 AndroidX 在设备上重复执行完整应用场景的基准测试工具。CI（持续集成）中的 Macrobenchmark、灰度发布和线上全量监控可以使用同一套指标名称，数值分布则各归各的环境。

| 环境 | 数据 | 比较方式 |
|---|---|---|
| CI / 实验室 | `StartupTimingMetric` 的 TTID / TTFD、Macrobenchmark trace、固定 `StartupMode` 和 compilation mode | compilation mode 表示预编译条件；只在设备类别、系统版本、构建类型和编译条件相同时比较 |
| 灰度 | cold Activity 启动的 P50 / P90 / P99、超限比例、入口和设备分桶 | P50 / P90 / P99 表示有 50% / 90% / 99% 样本不超过该值；与稳定版本使用相同分桶，达到配置门槛后阻止放量或回滚 |
| 线上诊断 | `ApplicationStartInfo`、业务 envelope、抽样 profiling 文件 | 用结构化异常定位候选样本，再分析原始附件 |

Macrobenchmark 的 `StartupMode.COLD/WARM/HOT` 控制测试前置状态；`ApplicationStartInfo.START_TYPE_*` 是系统对一次线上启动的记录。两组枚举我们按名字各自理解，既不按整数值互相关联，也不假定语义细节完全对应。CI 负责可重复回归，线上分位数负责用户分布，trace 负责解释异常样本。

门禁配置应带样本量条件、统计窗口、设备和入口分桶、基线版本及回滚规则。平均值容易隐藏长尾，启动评审我们至少同时观察中位数、尾部分位和异常占比；具体阈值由产品目标、设备实验和稳定版本分布确定。

<!-- gracker-diagram: a292-09-ci-field-distribution-and-coverage -->
![CI、灰度与线上复用名称，保留各自测量口径](../../assets/diagrams/ch26/a292-09-ci-field-distribution-and-coverage.png)

图：API35/36的Service launch timestamp存在已知边界，不拿它设Service门禁；API37也保留实际版本和原始字段。

## Android 15 / 16 / 17 能力表

把前面各节的版本差异汇成一张表，接入时我们按行对照。

| 版本 | 启动记录 | profiling | 接入重点 |
|---|---|---|---|
| Android 15 / API 35 | `ApplicationStartInfo`、历史查询、首帧 completion listener、developer timestamps、`wasForceStopped()` | App-driven `ProfilingManager` | 处理未完成记录；reason 与业务入口联合分桶 |
| Android 16 / API 36 | 增加 `getStartComponent()` | 增加 `APP_FULLY_DRAWN`、`ANR` trigger | 组件分类改用 start component；Service launch timestamp 避免用于门禁 |
| Android 17 / API 37 | 37.0 不含 `START_TIMESTAMP_SOURCE_EVENT` | 增加 `COLD_START` 等 trigger | 不依赖首帧后补写业务时间戳；冷启动 trace 与 stack sampling 只做抽样诊断 |

Android 15 以下继续使用 Application/Activity 生命周期、首帧、`reportFullyDrawn()` 和业务 ready 埋点。系统字段不可用时填 `unavailable`，业务推断值留在业务字段里，不标成 `ApplicationStartInfo`。

## 与 26.6 的边界

26.6 解释 Android 10–17 的退出追溯、App-driven profiling 和系统 trigger 总体能力。启动记录侧主要讨论 SDK 协议、分桶、时间戳、前后进程关联和监控接入。

ProfilingManager 的四类主动采集、结果字段、限流和 trigger 全表放在 26.6；启动流程与 TTID/TTFD 机制放在 8.2；退出原因细节也放在 26.6。这里引用这些能力，只为说明一次启动样本如何进入线上证据体系。

## 全文小结

`ApplicationStartInfo` 的价值是为启动样本补上系统归因，业务 ready、TTID/TTFD 和 trace 仍然各管一段。接入时我们先检查启动记录是否完成，再按 component、reason 与 cold/warm/hot 分桶；时间戳只在同一条记录、字段都存在且时钟基准一致时相减。

线上我们长期保存轻量的启动 envelope，把 Android 17 cold-start profiling 作为低频附件，并用带置信度的关联边连接前一次 `ApplicationExitInfo`。CI、灰度和线上可以共享指标名称，各自保留实验条件、分布与原始记录，避免系统字段缺失或产品流程变化被误判为性能改善。

## 源码与官方文档锚点

- [ApplicationStartInfo.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationStartInfo.java)
- [ActivityManager.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java)
- [AppStartInfoTracker.java：历史、回调与写入条件](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/AppStartInfoTracker.java)
- [ActivityManagerService.java：启动观察器、查询与回调注册](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java)
- [ProcessList.java：fork 取时](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessList.java)、[ActiveServices.java：Service 启动取时](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActiveServices.java)
- [ActivityThread.java：Application.onCreate 取时](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)、[ActivityMetricsLogger.java：首帧与 fully drawn](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java)
- [ProfilingTrigger.java（android-17.0.0_r1）](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java)
- [ApplicationStartInfo API reference](https://developer.android.com/reference/android/app/ApplicationStartInfo)
- [ActivityManager API reference](https://developer.android.com/reference/android/app/ActivityManager)
- [ApplicationExitInfo API reference](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [App startup time：TTID 与 TTFD](https://developer.android.com/topic/performance/vitals/launch-time)
- [ProfilingTrigger API reference](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [ProfilingManager API reference](https://developer.android.com/reference/android/os/ProfilingManager)、[ProfilingResult API reference](https://developer.android.com/reference/android/os/ProfilingResult)
- [Trigger-based profiling](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [Macrobenchmark StartupMode](https://developer.android.com/reference/androidx/benchmark/macro/StartupMode)
- [Macrobenchmark startup metrics](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
