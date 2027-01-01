---
title: ProfilingManager
chapter: '15.7'
section: '15.7'
section_title: ProfilingManager
status: finalized
applicable_versions: Android 15 (API 35) - Android 17 (API 37); system-triggered 触发器覆盖 Android 16 / version 36.1 / Android 17
sources:
- type: official
  path: https://developer.android.com/reference/androidx/core/os/Profiling
- type: official
  path: https://developer.android.com/reference/androidx/core/os/ProfilingRequest
- type: official
  path: https://developer.android.com/reference/androidx/core/os/BufferFillPolicy
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger.Builder
- type: official
  path: https://source.android.com/docs/core/ota/modular-system/profiling
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION#SDK_INT_FULL
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION_CODES_FULL#BAKLAVA_1
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingResult
- type: official
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/
- type: official
  path: https://perfetto.dev/
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/overview
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/retrieve-and-analyze
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/debug-mode
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/querying-profiles
- type: official
  path: https://developer.android.com/identity/data/autobackup
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/tracing
- type: official
  path: https://dl.google.com/android/maven2/androidx/core/core/maven-metadata.xml
- type: official
  path: https://dl.google.com/android/maven2/androidx/tracing/tracing/maven-metadata.xml
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1
- type: aosp
  path: packages/modules/Profiling/service/java/com/android/os/profiling/ProfilingService.java (android-17.0.0_r1)
- type: aosp
  path: packages/modules/Profiling/framework/java/android/os/ProfilingManager.java (android-17.0.0_r1)
- type: aosp
  path: packages/modules/Profiling/framework/java/android/os/ProfilingTrigger.java (android-17.0.0_r1)
- type: aosp
  path: packages/modules/Profiling/framework/java/android/os/ProfilingResult.java (android-17.0.0_r1)
- type: aosp
  path: packages/modules/Profiling/service/java/com/android/os/profiling/Configs.java (android-17.0.0_r1)
- type: aosp
  path: packages/modules/Profiling/service/java/com/android/os/profiling/RateLimiter.java (android-17.0.0_r1)
- type: aosp
  path: packages/modules/Profiling/util/src/com/android/profiling/utils/RateLimiterBase.java (android-17.0.0_r1)
tags:
  - paper
  - profiling
  - apm
  - perfetto
related_chapters:
- '21.4'
- '14.1'
- '16.3'
- '9.1'
- '8.2'
- '22.10'
- '17.2'
last_verified: '2027-01-01'
last_source_verified_at: '2027-01-01'
last_verified_against: AOSP android-17.0.0_r1 Profiling framework and service, ART HeapGraph writer, Perfetto schema and SDK 35/36/36.1/37.0 public Profiling jars; Android Developers API and lifecycle guides; AndroidX d153d87, Core 1.15.0/1.19.1 and Tracing 2.0.5; javac snippet checks only, no device measurements
last_idle_audit_at: '2026-11-22T22:40:41+08:00'
confidence: medium
consolidated_from:
- src/part2-performance/ch08-responsiveness/08-system-triggered-profiling.md
- src/part3-tools/ch17-apm/08-profiling-manager.md
last_deep_review_at: '2026-07-30T20:35:18+08:00'
last_review_finalize_at: '2027-01-01T22:19:51+08:00'
last_rework_at: '2027-01-01T21:37:41+08:00'
---

# ProfilingManager

做性能排查的人大概都遇到过这个空档：线上反馈里只有一句“卡了”，出问题时没开分析工具。现在才发起采集，还能看到刚才那段卡顿吗？

Android 15 起，应用可以用 `ProfilingManager` 主动请求 system trace（系统时间线）、Java heap dump（堆快照）、heap profile（堆分配采样）和 stack sampling（周期性调用栈采样）。新开的采集追不回之前的时间线。Android 16 加入了 system-triggered profiling（由系统事件触发采集）。以 ANR（应用无响应）为例，如果应用事先注册了对应的触发器（trigger），当时系统恰好在录后台 trace，配额也允许，就有机会拿到 ANR 之前的那段记录。

> 源码基线：AOSP `android-17.0.0_r1`（Android 17 / API 37）。Android 16 起，提供这套 API 和系统服务的 Profiling 是可独立更新的 Mainline 模块。设备经 Google Play 系统更新后，模块行为可能与这个源码版本不同。

## 从待回答的问题选择采集类型

AndroidX 为四种显式请求各提供了一个 builder，用 `set*()` 方法组装参数。四种结果都能用 Perfetto 分析，但能回答的问题不同：

| AndroidX builder | 适合回答的问题 | 产物 | 可配置参数 | 读数边界 |
|---|---|---|---|---|
| <code>System<wbr>Trace<wbr>Request<wbr>Builder</code> | 卡顿发生在哪条线程，启动阶段被谁阻塞，Binder（跨进程调用）、调度和渲染如何交叠 | Perfetto system trace | <code>set<wbr>Duration<wbr>Ms()</code>、<code>set<wbr>Buffer<wbr>Size<wbr>Kb()</code>、<code>set<wbr>Buffer<wbr>Fill<wbr>Policy()</code> | 只记录配置允许的 Perfetto 数据源，不能直接给出 Java 对象引用链 |
| <code>Java<wbr>Heap<wbr>Dump<wbr>Request<wbr>Builder</code> | Java 对象、类型和大小如何分布，哪些对象可由 GC Root（垃圾回收根对象）到达 | Perfetto HeapGraph；固定 r1 后缀 <code>.<wbr>perfetto-java-heap-dump</code> | <code>set<wbr>Buffer<wbr>Size<wbr>Kb()</code> | 单次对象图快照，可能含不可达对象；不是普通 HPROF，也不是 native 分配时间线 |
| <code>Heap<wbr>Profile<wbr>Request<wbr>Builder</code> | 哪些调用栈持续产生内存分配，分配量如何分布 | Perfetto heap profile；固定 r1 后缀 <code>.<wbr>perfetto-heap-profile</code> | <code>set<wbr>Duration<wbr>Ms()</code>、<code>set<wbr>Buffer<wbr>Size<wbr>Kb()</code>、<code>set<wbr>Sampling<wbr>Interval<wbr>Bytes()</code>、<code>set<wbr>Track<wbr>Java<wbr>Allocations()</code> | 采样只记录部分分配，不能代替 heap dump 的完整对象关系 |
| <code>Stack<wbr>Sampling<wbr>Request<wbr>Builder</code> | 哪些调用栈频繁被采样命中，热点大致集中在哪里 | Perfetto stack sample；固定 r1 后缀 <code>.<wbr>perfetto-stack-sample</code> | <code>set<wbr>Duration<wbr>Ms()</code>、<code>set<wbr>Buffer<wbr>Size<wbr>Kb()</code>、<code>set<wbr>Sampling<wbr>Frequency<wbr>Hz()</code> | 按频率抽取的样本是统计近似值，不能当作逐方法精确 CPU 时间 |

采样能帮我们缩小范围。比如一个调用栈分配了大量对象，光看分配量，分不清这些对象是用完就回收了，还是一直有人持有。要查后者，就得看堆快照里的引用关系。

在 r1 的默认配置下，heap profile 采的是 native allocation（C/C++ 等原生堆分配）。想看 Java/Kotlin 对象分配，要开 `setTrackJavaAllocations(true)`；要明确采原生堆，就传 `false`。一次请求只选一类。

多进程应用还要核对采到了哪个进程。`requestProfiling()` 的 API 文档把 Java heap dump、heap profile 和 stack sampling 的目标写作调用进程。r1 的 `Configs.java` 则用包名配置 Perfetto 的进程命令行匹配条件。尤其是从 `:remote` 这样的子进程发请求时，记下调用方的进程名和 PID，再对照产物里的进程信息，别把主进程的堆当成子进程的堆。

四个 builder 都继承了 `setTag()` 和 `setCancellationSignal()`。`tag` 适合放短场景码。持续采集可以等到超时，也可以调用 `cancel()` 请求提前停止。取消不会主动丢弃已采数据，能否拿到文件要看结果回调。Java heap dump 是快照，builder 没有 `durationMs` 参数，取快照的时机要在本地验证。

## API 层与版本判断

平台类 `android.os.ProfilingManager` 从 Android 15（API 35）可用。官方建议常规请求优先用 AndroidX，避免手写 `Bundle` 时传错参数。AndroidX Core 1.15.0 开始提供 `androidx.core.os.Profiling` 和四个 request builder，下面的示例用 Core 1.19.1。回调里的结果类型仍是 `android.os.ProfilingResult`。

四种基础显式请求从 API 35 起可用。系统触发能力分成 API 36、Android 16 minor release 1（36.1）、API 37 三档。36.1 是次要 SDK 版本，不是 `SdkExtensions` 的 B Extension。要判断能否调用 36.1 新增的接口，可以这样写：

```java
boolean hasProfiling36_1 =
        Build.VERSION.SDK_INT >= 37
        || (Build.VERSION.SDK_INT >= 36
            && Build.VERSION.SDK_INT_FULL >= Build.VERSION_CODES_FULL.BAKLAVA_1);
```

API 37 已包含这组接口。Android 16 的 `SDK_INT` 在 36 和 36.1 上都是 36，要用 `SDK_INT_FULL` 区分。这个字段从 API 36 才有，所以要先判断 `SDK_INT`，在 API 35 上也别直接读取它来打日志。编译用的 SDK 要包含 `BAKLAVA_1` 和要调用的接口。各 trigger 的最低版本见下文“System-triggered profiling 的运行方式”。

## 发起一次显式请求

下面的 Java 片段在 API 35 及以上请求一段 5 秒的 system trace，场景结束时可以提前停止。`context` 和后台 `executor` 由调用方提供。这里仅用本次请求的回调，`enqueueProfileForUpload()` 和 `recordProfilingFailure()` 是应用自己的入队和日志函数。

```java
CancellationSignal stopSignal = new CancellationSignal();

ProfilingRequest request = new SystemTraceRequestBuilder()
        .setBufferSizeKb(10_240)
        .setDurationMs(5_000)
        .setBufferFillPolicy(BufferFillPolicy.RING_BUFFER)
        .setCancellationSignal(stopSignal)
        .setTag("scroll-jank")
        .build();

Profiling.requestProfiling(context, request, executor, result -> {
    if (result.getErrorCode() == ProfilingResult.ERROR_NONE) {
        String path = result.getResultFilePath();
        if (path != null) {
            enqueueProfileForUpload(path, result.getTag());
        }
    } else {
        recordProfilingFailure(
                result.getErrorCode(),
                result.getErrorMessage(),
                result.getTag());
    }
});
```

`Profiling`、`ProfilingRequest`、`SystemTraceRequestBuilder` 和 `BufferFillPolicy` 来自 `androidx.core.os`，`CancellationSignal` 与 `ProfilingResult` 来自 `android.os`。

`requestProfiling()` 返回时，录制可能还没开始。API 没有“开始录制”的通知，结果回调也不提供实际起止时间。比如要看这次滑动，就提前发请求，用 `androidx.tracing.Trace.beginSection()` 和 `endSection()` 标记目标代码段，操作结束后调 `stopSignal.cancel()`。拿到文件后，在 Perfetto 搜索这段 slice（带起止时间的时间线区段），检查它是否完整落在采集窗口内。`ERROR_NONE` 只能说明采集成功，不能证明录到了这次滑动。

显式请求可以只提供 request-specific listener，也可以只用已注册的全局 listener，或者两者同时用。走专用回调时，`executor`（回调执行器）和 listener 必须成对提供；只靠全局回调时，要在发请求前完成注册。固定 r1 遇到“专用回调组合不完整、且该 manager 的回调列表为空”的情况，会在调用点同步抛出 `IllegalArgumentException`，这类错误走同步异常，失败回调里见不到。所以显式请求推荐传入完整组合，并在调用点处理同步异常。回调线程里只做轻量处理，文件压缩、网络上传这类活交给受约束的后台任务。

## `BufferFillPolicy` 的取值与选择

`BufferFillPolicy` 只在 `SystemTraceRequestBuilder` 上有，两个值我们对着场景选：

| 策略 | 缓冲区写满后的动作 | 适用窗口 |
|---|---|---|
| `RING_BUFFER` | 环形缓冲区写满后，新事件覆盖最旧事件 | 关注停止点前的滑动卡顿、输入延迟或手动结束场景 |
| `DISCARD` | 新事件被丢弃，已有事件继续保留 | 关注采集开始处的冷启动早期事件 |

具体到 r1，进程和包列表写进 buffer 0，固定用 `DISCARD`。我们选的策略作用在 buffer 1，调度事件和 Frame Timeline 都写在这里。换策略只影响保留哪段时间线，不会多出数据源。系统服务还会按 `DeviceConfig`（系统可动态调整的配置项）给出的范围裁剪缓冲区大小、时长和采样频率，不能把 r1 的默认值与上限当作所有设备的固定值。

<!-- gracker-diagram: ch15-07-04-buffer-retention -->
![缓冲区满时保留开头还是近期活动](../../assets/diagrams/ch15/ch15-07-04-buffer-retention.png)

图：RING 保存靠近停止点的近期活动，DISCARD 优先保留采集开头。条长为示意；允许的数据源集合保持原样，请求的 buffer / 时长以服务端按范围裁剪后的结果为准。

## 两类 listener 与结果再次投递

专用 listener 只接收本次请求的结果。用 AndroidX 的 `Profiling.registerForAllProfilingResults()` 注册的全局 listener 则按 UID（Android 标识应用沙箱的 Linux 用户 ID）接收结果：

| 请求来源 | request-specific listener | global listener | `getTriggerType()` |
|---|---|---|---|
| 显式 `requestProfiling()` | 可接收本次结果 | 注册后也可收到同一结果 | API 36+ 为 `TRIGGER_TYPE_NONE`；API 35 不调用该 getter |
| system-triggered profiling | 没有此通道 | 有结果时只走全局回调 | 对应的 trigger 常量 |

两条通道一起用时，我们让专用 listener 更新交互状态，全局 listener 负责文件入库，避免同一份文件上传两遍。对同一次交付，可以用完整的 `resultFilePath` 合并重复通知。r1 的文件名用到精确到秒的时间戳，路径没有全局唯一性保证。跨批次重试要保留应用自己的样本 ID，并校验文件摘要。

失败结果则先按 `errorCode` 分流，路径放到一边。API 合同规定失败路径为 `null`，而固定 r1 的部分服务结果回调直接拼接 `getAppFileDir() + resultFile`，可能拼出以 `null` 结尾的字符串，所以判断成败只认 `errorCode`。`ProfilingResult` 还有一个限制：它没有唯一结果 ID，直接拿 `triggerType + tag + errorCode` 当唯一键，会把两次独立失败合并成一条；失败也要入库的话，就固定一个写入通道，并把显式请求的内部 request ID 记在应用自己的请求记录里。

进程在交付前退出，系统可能把结果排队。下次应用运行并注册全局 listener 时，系统可以再次尝试投递。官方指南给出的未交付结果保留上限是 7 天，r1 还会检查重试次数，不能指望第 7 天一定能取回。这个期限跟应用目录里已交付文件的清理周期是两回事。

全局 listener 随进程退出而失效。按官方建议，每次应用启动完成后，使用后台 `Executor` 注册，避免把这项工作放进冷启动关键路径。如果启动期间就要发显式请求，而全局 listener 还没注册，给这次请求单独传一对 executor 和 listener。

## 结果文件、字段与隐私

结果拿到手了，我们先看文件本身。成功时，文件位置只认 `ProfilingResult.getResultFilePath()` 返回的这一条路径，读取、上传完成后删除、重试和留存超时都围绕它实现；外部存储权限也一并省掉，`files/profiling` 之类的目录无需写进代码。

API 35 的 `ProfilingResult` 提供 `errorCode`、`errorMessage`、`resultFilePath` 和 `tag`，API 36 增加了 `getTriggerType()`。到 API 37 仍没有 `getProfilingType()`。显式请求要在提交时记下采集类型；系统触发的结果先看 trigger，遇到产物不固定的 `ANOMALY` 或 `APP_COMPAT`，再结合 `tag` 和文件内容判断。只看扩展名分不清一份 trace 里有哪些数据源。

打开脱敏后的 system trace，Perfetto 里仍可能有一条 `OtherProcesses` 轨道。它合并了其他进程的 CPU 活动。我们能看出掉帧时 CPU 是否忙，却不能据此点名是哪个应用占了 CPU。依赖其他进程明细的 PerfettoSQL（Perfetto 的 SQL 查询接口）查询也会受限。自己的线程名、slice 和 Surface 名仍可能出现在文件里。

heap profile 与 stack sampling 同样可能带出类名、方法名及调用路径。上传前，要按数据类型检查授权、加密、访问控制、保留期限和删除策略。

`tag` 里只放不含用户信息的场景码或随机诊断任务 ID，由服务端受控映射到内部工单。别把手机号、订单号、账号、Token、URL 查询参数、地理位置或明文会话标识写进去。

### 结果文件生命周期

r1 的 `ProfilingManager` 在应用进程的 `files/profiling/` 下创建目标文件，把文件描述符交给系统服务。服务复制完结果，再通知应用。收到成功回调后，我们在一次数据库事务里登记路径和业务 metadata（描述文件来源和状态的附加字段）。后台任务真正读取时还要检查文件是否存在、可读，大小和摘要是否符合记录，避免上传已经被清理或替换的文件。

整条处理链我们建议按下面的时序走：

```mermaid
sequenceDiagram
    participant App
    participant PM as ProfilingManager
    participant Store as App 私有存储
    participant Upload as 上传任务
    participant Server as 诊断平台

    App->>PM: requestProfiling(...) / trigger registration
    PM-->>App: ProfilingResult
    App->>Store: 落 metadata 与文件引用
    Upload->>Store: 校验 Wi-Fi / 充电 / 文件大小 / 预算
    Upload->>Server: 上传产物 + metadata
    Server-->>Upload: 返回 sample id
    Upload->>Store: 删除文件或标记已归档
```

同一份样本遇到重复回调、进程重启或上传重试，都更新同一条记录。正常上传等后端确认收全再删本地文件。失败样本也要受授权、过期时间和容量上限约束。

以下是建议保存的 metadata。重投时拿不到的现场信息就留空，别用重新启动后的页面和进程状态补填：

- `case_id` / `session_id`
- `request_type` / `trigger_type`
- `app_version` / `build_id`（构建标识）/ `device` / `sdk_int`，API 36 起再记 `sdk_int_full`
- 页面、前后台状态、实验分组、触发原因
- `result_file_path`、文件大小、内容摘要（用于校验完整性）、上传状态和清理时间

系统侧也会做一点清理。固定 `android-17.0.0_r1` 里，`oldFilesCleanup` 功能开关启用时，`ProfilingManager` 会借用应用提供的 executor，尝试删除文件系统最后修改时间早于 5 天阈值的旧文件。这项清理的频率由该 manager 实例内的 `mLastCleanupMs` 控制，通常每天至多一次；新实例会重置这项状态，触发点又依赖相关 API 调用，服务侧另有结果重投与过期处理。

所以这层清理我们只当后备：调用时机、系统配置、Profiling Mainline 模块或 OEM（设备厂商）配置都可能变，空间预算、容量上限和保留期要握在应用自己手里——上传成功后立即删除，磁盘不足时按年龄淘汰。

显式请求的 `tag` 在 r1 里有两种表示。文件名里那一段先转小写，只保留 `a` 到 `z`、数字和连字符，再截取前 20 个有效字符。回调传的是原始 `tag`，文件名过滤不能用来脱敏。

### Java Heap Dump 的敏感数据风险

r1 为 `JavaHeapDumpRequestBuilder` 配置的数据源叫 `android.java_hprof`，但 ART 写出的是 Perfetto HeapGraph，不能按 `Debug.dumpHprofData()` 生成的传统 HPROF 处理。HeapGraph 记录对象标识、类型、大小、引用和 GC Root，常规对象不转储基本类型字段值、字符串正文或原始数组内容。写出器对少数类型单独处理，例如记录 `NativeAllocationRegistry` 登记的分配大小；相应开关开启时还可记录 Bitmap 的宽高等信息。

对象图仍能暴露内部类名、引用字段名、代码位置及结构关系，与同文件中的其他数据一起可能揭示业务实现。若另行接入原始 HPROF，字段、数组和字符串内容的风险要另外评估——两种格式各配一套脱敏规则与分析器，使用时分开。

不能把 system trace 的脱敏规则套到 HeapGraph 和其他堆数据上。上传前，我们按字段和用途分别检查：

1. **优先在设备上提取**：若问题能由对象计数、Retained Size（对象及其支配对象占用的内存）、类分布或少量调用栈回答，可在设备上提取诊断摘要，只上传摘要。
2. **受控后端分析**：必须上传原始 heap dump 时，使用 TLS 加密传输、服务端加密存储、独立 KMS（密钥管理系统）、最小权限、访问审计和短保留期。后端要分析文件，就必然存在受控的解密路径；“端到端加密、服务端读不到原文”和服务端直接分析，两者只能取其一。
3. **明确授权与采样范围**：隐私告知应说明性能诊断可能包含内存快照，远程开关要能关闭 heap dump，并把采样限定到必要版本和必要用户范围。
4. **备份排除**：`files/` 默认可能进入 Auto Backup。Android 12 及以上、目标 API 31 及以上的应用，在 `data-extraction-rules` 的云备份和设备迁移两处分别加上 `<exclude domain="file" path="profiling/"/>`。36.1 起若配置了跨平台迁移，也要单独排除。旧版规则则检查 `fullBackupContent`。
5. **删除可验证**：上传成功、超过保留期、用户撤回同意或诊断任务关闭时，都要有可观测的删除记录。

最后，heap dump 与通用 trace 上传接口要分开：两者的数据敏感度、访问人群、保留期和审计要求各不相同。

## System-triggered profiling 的运行方式

后台 trace 并非一直在录。系统按随机间隔启动录制，用环形缓冲区保留近期事件。ANR、`APP_FULLY_DRAWN`、下表中的进程被杀事件和 `requestRunningSystemTrace()` 都从这份记录取快照。r1 先检查有没有正在录制的后台 trace，再检查注册和限流。错过窗口，事后调用 `requestRunningSystemTrace()` 也找不回那段记录。

<!-- gracker-diagram: ch15-07-09-trigger-dispatch -->
![历史快照、新冷启动与 OOM 的触发分流](../../assets/diagrams/ch15/ch15-07-09-trigger-dispatch.png)

图：多数时序触发器复用后台 trace，COLD_START 新开采集，OOM 使用 Java HeapGraph。每条路径都需有效注册及相应条件；anomaly / app-compat 按子类型处理，后台 trace 在跑只是其中一类前提。

trigger 按版本分层，下表同时列出逐项的产物与触发语义：

| 版本 | trigger | 产物与触发语义 |
|---|---|---|
| API 36 | <code>TRIGGER_<wbr>TYPE_<wbr>APP_<wbr>FULLY_<wbr>DRAWN</code> | 冷启动调用 <code>report<wbr>Fully<wbr>Drawn()</code> 后的 running system trace snapshot；不泛指每次 Activity 完整绘制 |
| API 36 | <code>TRIGGER_<wbr>TYPE_<wbr>ANR</code> | ANR（Application Not Responding，应用无响应）时的 running system trace snapshot |
| version 36.1 | <code>TRIGGER_<wbr>TYPE_<wbr>APP_<wbr>REQUEST_<wbr>RUNNING_<wbr>TRACE</code> | 应用调用 <code>request<wbr>Running<wbr>System<wbr>Trace(tag)</code> 时保存当前 running trace；此前需注册此 trigger 或全部 trigger |
| version 36.1 | <code>TRIGGER_<wbr>TYPE_<wbr>KILL_<wbr>FORCE_<wbr>STOP</code> | 用户在设置页强行停止应用时的 running trace snapshot |
| version 36.1 | <code>TRIGGER_<wbr>TYPE_<wbr>KILL_<wbr>RECENTS</code> | 用户从最近任务移除应用并因此导致进程被杀时，尝试保存后台 trace 快照 |
| version 36.1 | <code>TRIGGER_<wbr>TYPE_<wbr>KILL_<wbr>TASK_<wbr>MANAGER</code> | 用户通过任务管理界面停止应用时的 running trace snapshot |
| API 37 | <code>TRIGGER_<wbr>TYPE_<wbr>OOM</code> | Java OOM（out of memory，内存不足）对应的 Java heap dump |
| API 37 | <code>TRIGGER_<wbr>TYPE_<wbr>ANOMALY</code> | 产物随 anomaly（系统识别的异常）子类型变化，<code>tag</code> 携带子类型信息 |
| API 37 | <code>TRIGGER_<wbr>TYPE_<wbr>KILL_<wbr>EXCESSIVE_<wbr>CPU_<wbr>USAGE</code> | 因 CPU 使用过度被杀且退出原因是 <code>Application<wbr>Exit<wbr>Info.<wbr>REASON_<wbr>EXCESSIVE_<wbr>RESOURCE_<wbr>USAGE</code> 时的后台 trace 快照 |
| API 37 | <code>TRIGGER_<wbr>TYPE_<wbr>COLD_<wbr>START</code> | 为本次冷启动新开的 system trace 与 stack sampling |
| API 37 | <code>TRIGGER_<wbr>TYPE_<wbr>APP_<wbr>COMPAT</code> | 系统发现应用使用了未来将不再支持的行为；产物随兼容性问题变化，<code>tag</code> 携带问题信息 |

`ANR` trigger 在系统识别 ANR 后、尝试因此杀进程前触发，所以收到这类结果时，进程可能还没被杀。`ANOMALY` 还有一层前提：同一 UID 下多个包都注册该 trigger 时，部分异常可能没有产物；排查这类“无文件”时，要同时核对共享 UID 下各包的注册情况。

从 API 36 起，用 `addProfilingTriggers()` 注册指定类型。再次注册同一类型会替换原配置。按 API 文档，同一批注册或移除的类型要先去重，出现重复或无效类型可能导致整批请求被忽略。`TRIGGER_TYPE_NONE` 只用于标识非触发结果，不能拿去注册。`addAllProfilingTriggers()` 和 `requestRunningSystemTrace()` 从 36.1 才有。

触发器能跨应用重启和系统重启保留，直到显式移除或应用卸载。比如关掉远程 ANR 采样开关，只跳过下一次注册，设备上原有的 ANR 触发器仍在。只注册了指定类型时，用 `removeProfilingTriggersByType()` 移除对应项。如果还调用过 `addAllProfilingTriggers()`，r1 找不到单项配置就会回退到全量注册。要改成只采白名单里的事件，先用 `clearProfilingTriggers()` 清空，再按需注册。注销全局 listener 只影响接收结果。

普通触发器可以用 `ProfilingTrigger.Builder.setRateLimitingPeriodHours()` 额外限制采样间隔。[Builder 文档](https://developer.android.com/reference/android/os/ProfilingTrigger.Builder) 写的默认值是 12 小时，`android-17.0.0_r1` 的 `mBuilderRateLimitingPeriodHours` 初值却是 0。业务要求有冷却期，就显式传入正整数小时数。传 0 只取消应用自定间隔，整机和 UID 配额仍然有效；传负数会抛出 `IllegalArgumentException`。

## 两个启动 trigger 的时间窗口

启动排障最常用的是两个 trigger，我们先分清它们各自的时间窗口。`APP_FULLY_DRAWN` 在冷启动完整绘制后请求保存当时已运行的 system trace：它依赖后台 trace 恰好在跑，主要保留触发前的近期 ring-buffer 活动，适合看启动尾段；快照请求异步执行，结束点以实际 trace 时间为准，可能偏离事件时刻。

`COLD_START` 从 API 37 起为本次冷启动新开一份 system trace，同时做 stack sampling。r1 把两类数据写进同一份 trace，使用 `DISCARD` 保留开头。应用调用 `reportFullyDrawn()` 会请求停止采集；没调用则默认约 5 秒后停止，时长可配置。这里容易看反的是延迟：录制可能晚于冷启动开始，最早执行的代码未必在文件里。

两个 trigger 的采集来源、起点、停止点和产物都不同，所以分析启动问题时，样本记录里要保留 trigger type，两类时间窗口各算各的分位数（如 P50、P95）。

<!-- gracker-diagram: ch15-07-10-startup-trigger-windows -->
![两个启动 trigger 的不同时间窗口](../../assets/diagrams/ch15/ch15-07-10-startup-trigger-windows.png)

图：APP_FULLY_DRAWN 取已有记录的近期窗口，COLD_START 尝试为本次启动新开采集并保留早期事件。条长不是实测。约 5 秒是 COLD_START 采集的默认超时时长，不是应用冷启动耗时。

## 三类排障场景

### 交互卡顿

滑动掉帧、输入延迟和动画停顿，可以先试着请求 3～5 秒的 system trace。操作结束时提前停止，选 `RING_BUFFER` 保留近期活动。在 Perfetto 的 Frame Timeline（逐帧生命周期与卡顿标记）里选中慢帧，对齐主线程、`RenderThread`（渲染线程）和业务 slice。线程是在执行、等 CPU，还是在等一次 Binder 调用？先看线程状态与调度，再沿时间线找相应的等待区间。

前面的 `SystemTraceRequestBuilder` 示例没请求调用栈。要把采样栈和慢帧放在同一条时间线上，官方指南给出了平台 `requestProfiling()` 的 `Bundle` 写法：对 system trace 设置布尔键 `"KEY_COLLECT_STACK_SAMPLING"` 为 `true`。这要求 Android 17，或已更新到支持这项能力的 Profiling 模块的 Android 16 设备。Core 1.19.1 的这个 builder 没有对应的 setter，平台也没有公开同名 SDK 常量。设备不支持时改用普通 trace，另采的栈样本只能辅助定位热点。

### 冷启动与 ANR

冷启动回归则把 `COLD_START`、`APP_FULLY_DRAWN` 与手动 system trace 结合起来，样本要按 trigger type 分组。ANR trigger 用于补充现场：完整的事件记录仍要靠 Play Console、`ApplicationExitInfo`、ANR trace 与业务日志，它自己则受后台 trace 和限流约束。延迟到达和进程重启后再次投递的文件，由全局 listener 接住。

### 内存持续增长

怀疑 Java 堆持续增长时，先开 `setTrackJavaAllocations(true)` 找分配热点，再用 Java heap dump 沿引用链查到 GC Root。原生堆增长则看 native 分配栈，Java 对象图解释不了所有原生分配。

API 37 的 `TRIGGER_TYPE_OOM` 针对 `java.lang.OutOfMemoryError` 崩溃。被 `LMKD`（低内存杀进程守护进程）杀掉或原生堆耗尽本身不会触发它。自定义 `UncaughtExceptionHandler` 必须继续调用默认处理器；如果做不到，就不能依赖这个 trigger，可以在进程还能响应时主动请求 Java heap dump。

## 失败结果的错误码与处理

失败结果我们也要全部接住。`android-17.0.0_r1` 的 `ProfilingResult` 定义了八种失败码，成功码是 `ERROR_NONE`：

| 错误码 | 表示的阶段 | 应用侧处理 |
|---|---|---|
| `ERROR_FAILED_RATE_LIMIT_SYSTEM` | 系统配额拒绝本次采集 | 记录为未采样，退避（逐步拉长重试间隔）；不要在前台循环请求 |
| `ERROR_FAILED_RATE_LIMIT_PROCESS` | 应用 UID 预算耗尽（名称仍叫 PROCESS） | 降低主动请求频率，并复核 trigger 的间隔配置 |
| `ERROR_FAILED_PROFILING_IN_PROGRESS` | 已有 profiling 任务运行 | 对主动请求做串行调度，稍后重试一次 |
| `ERROR_FAILED_EXECUTING` | 底层 profiler 启动或执行失败 | 保存系统版本、类型、tag 和消息，按版本聚合 |
| `ERROR_FAILED_POST_PROCESSING` | 采集后的处理或文件准备失败 | 文件不可用，按版本与 profile 类型聚合 |
| `ERROR_FAILED_NO_DISK_SPACE` | 没有足够空间写出结果 | 清理已处理文件，设置磁盘剩余空间阈值后再请求 |
| `ERROR_FAILED_INVALID_REQUEST` | 参数组合或请求内容无效 | 停止重试，修正 builder 参数或版本分支 |
| `ERROR_UNKNOWN` | 未归入以上类别的失败 | 保存 `errorMessage` 与运行环境，限制重试次数 |

失败日志记录 `tag`、`errorCode`、`errorMessage` 和平台版本，API 36 起再记 `triggerType`。显式请求还要关联应用自己的请求 ID 和采集类型。只有 `errorCode == ERROR_NONE` 才检查路径和文件可读性。表里列的是有回调的失败；没注册、快照触发时没有后台 trace、触发请求被限流，都可能没有应用回调。

普通应用没有稳定的公开接口来查询剩余配额。别在客户端推算“每小时还能采几次”，给高频场景设本地冷却期，串行发起请求，收到限流错误就退避。

实验设备上，`adb shell device_config list profiling` 可以看已设置的配置。`adb shell device_config put profiling_testing rate_limiter.disabled true` 在通用 `RateLimiter` 中只对显式请求生效。测试系统触发时，用 `profiling_testing` 下的 `system_triggered_profiling.testing_package_name` 指定实际包名，系统会维持后台 trace，并让该包跳过通用系统限流。普通触发器的应用自定间隔仍会检查。

测试前记下每个 key 是否存在以及原值。结束后，原本存在的写回原值，不存在的删除。测试包名是字符串，不能靠写入 `false` 退出测试模式。

r1 的通用限流对显式请求按采集类型计成本，对系统触发请求使用触发式成本。小时、天、周都是滚动窗口，分别检查 UID 和整机预算。新请求会让其中任何一项超限，就可能被拒绝。等旧记录滑出窗口，额度才会逐步恢复，整点重试没什么用。

还要看系统匹配到了哪条注册记录。r1 匹配到单独注册的 `ANOMALY` 或 `APP_COMPAT` 时，通常跳过应用间隔和通用配额，`memory_limit` 异常另查专用限流器。测试包或关闭限流的测试开关也能跳过这项专用检查。若只匹配到全量注册，r1 判断的是全量记录的类型，仍走普通触发器分支。

<!-- gracker-diagram: ch15-07-13-quota-paths -->
![普通请求、trigger 与 anomaly 的限流差异](../../assets/diagrams/ch15/ch15-07-13-quota-paths.png)

图：通用配额按小时、天、周检查 UID 与整机成本，普通 trigger 还要满足应用自定间隔。图中的异常分支对应 r1 匹配到单项异常注册的情况。

## 与其他工具的分工

| 工具 | 使用位置 | 能力边界 |
|---|---|---|
| ProfilingManager | 量产设备、线上回归、系统事件采样 | 受 SDK 和模块版本、限流等约束，取历史快照还要有正在录制的后台 trace |
| Android Studio Profiler | 开发机交互分析与即时验证 | 很难覆盖用户现场和系统事件发生前的窗口 |
| adb / Perfetto CLI | 实验室压测、定制数据源、自动采集 | 普通应用无法在量产用户设备上任意执行 |
| APM（Application Performance Monitoring，应用性能监控）SDK | 业务指标、崩溃信息、长期统计 | 是否包含 system trace、heap 数据取决于 SDK，数据责任由接入方评估 |

`ProfilingManager` 生成诊断材料，触发策略、样本元数据、传输、访问权限、留存和删除仍由监控系统负责；线上指标异常用来定位样本，profile 用来解释某次现场——两种数据各答各的问题。

## 设备验证与旧版本降级

同样是没拿到文件，ANR 要查事件发生时有没有后台 trace，`COLD_START` 和 OOM 则不用等这个窗口。先核对设备支持的版本、触发器注册和冷却期，再看采集是否启动、结果是否还在队列里。Android 16 或 17 的测试机如果装有支持诊断命令的较新 Profiling 模块，可以用 `adb shell dumpsys profiling_service` 查看注册项、限流状态、活动会话和待投递结果。输出是当下的快照，格式可能变化，不能凭事后看到的运行状态断定事件发生时也在录制。

要对照脱敏前后的结果，只在隔离测试机上开启临时文件保留。Android 15 的 `delete_unredacted_trace.disabled` 只保留适用的未脱敏临时文件，读取需要 root 权限。Android 16 和 17 的 `delete_temporary_results.disabled` 可同时保留脱敏前后的文件，所有构建类型都可通过 adb 读取。两项都在 `profiling_testing` 下，用完恢复原值。线上 trace 查不到跨进程数据时，先分辨是采集窗口没覆盖，还是脱敏时去掉了明细。

比较不同设备的成功率，记录 build fingerprint（系统构建标识）、SDK 版本、可取得的 Profiling 模块版本、请求或触发类型、错误码、文件大小和可查询的表与字段。还要考虑系统负载、剩余存储和厂商提供的 Perfetto 数据源，别只按品牌归因。

低版本怎么办？Android 8—14 没有等价的线上 profile API，降级的目标是保住可比较指标和复现线索：启动/帧耗时用应用计时、FrameMetrics/JankStats 与 Android vitals，业务慢操作用名称稳定、低基数的 Trace slice，API 30+ 的崩溃/ANR 可用 `ApplicationExitInfo` 配合诊断平台。Android 8—10 需保留应用自有记录与其他可用诊断线索，本地重现再上 Perfetto、Profiler、heap dump 或 Macrobenchmark。

还有一处要留意：`Trace.beginSection()` 只写事件，本身既不启动也不保存 system trace。

### 源码调用链核对

`android-17.0.0_r1` 中可以沿以下路径核对关键行为：

| 源码位置 | 可验证的行为 |
|---|---|
| <code>framework/<wbr>java/<wbr>android/<wbr>os/<wbr>Profiling<wbr>Manager.<wbr>java</code> | 双层 listener、未传入完整专用回调且回调列表为空时同步抛出 <code>IllegalArgumentException</code>、<code>files/<wbr>profiling/<wbr></code>、重投提示、旧文件清理 |
| <code>framework/<wbr>java/<wbr>android/<wbr>os/<wbr>Profiling<wbr>Trigger.<wbr>java</code> | API 37 trigger 语义、冷启动 5 秒边界、OOM 默认 handler 要求、应用侧限流 |
| <code>framework/<wbr>java/<wbr>android/<wbr>os/<wbr>Profiling<wbr>Result.<wbr>java</code> | 错误码、路径字段、<code>tag</code> 与 <code>trigger<wbr>Type</code>；失败路径为 null 是 API 合同，实际回调还需核对 Manager 的拼接实现 |
| <code>service/<wbr>java/<wbr>com/<wbr>android/<wbr>os/<wbr>profiling/<wbr>Configs.<wbr>java</code> | 参数裁剪、默认范围、Perfetto 数据源和缓冲区策略 |
| <code>service/<wbr>java/<wbr>com/<wbr>android/<wbr>os/<wbr>profiling/<wbr>Profiling<wbr>Service.<wbr>java</code> | 限流、执行与后处理、脱敏、文件后缀、结果复制和回调 |

显式请求经 Binder 进入 `ProfilingService`。服务先核对调用方和包名、采集类型、并发状态和配额，再生成配置并启动 Perfetto。未识别的参数可能导致 `ERROR_FAILED_INVALID_REQUEST`，有上下限的数值参数则按范围裁剪。

采集完成后，system trace 与受开关控制的 stack sampling 按路径经过 redaction（删除或合并其他进程的信息）；服务请求应用进程创建目标文件，并取得可写文件描述符，复制临时结果后发送 `ProfilingResult`。可回传的失败映射为错误码；同步异常、未命中的 trigger 或部分拒绝则可能没有结果回调，调用返回和采集成功要分开看。

<!-- gracker-diagram: ch15-07-17-service-pipeline -->
![请求检查、采集、脱敏与 FD 交付](../../assets/diagrams/ch15/ch15-07-17-service-pipeline.png)

图：应用请求进入服务后先检查身份、类型、并发与配额，再按配置采集和处理产物，最后复制到应用文件。图示为主要显式请求路径；system trace 和受开关控制的 stack sampling 按路径脱敏，部分异常或 trigger 拒绝不保证应用回调。

## 上线前检查清单

- API 35、API 36、version 36.1、API 37 的代码路径分别受运行时能力保护。
- 显式请求成对提供 executor 与 listener，或确保全局 listener 已注册。
- 每次应用启动完成后用后台 executor 注册全局 listener，能处理重投和重复回调。
- 退出采样范围时显式撤销触发器，检查全量注册是否仍然生效。
- 同一份文件的重复通知按 `resultFilePath` 合并，重试时核对样本 ID 和文件摘要；失败只由一个通道持久化。
- profile 类型在提交请求时记录，不从 `ProfilingResult` 或扩展名猜测。
- `tag` 使用短场景码，不含用户标识和业务明文。
- 上传、删除、磁盘水位、退避和保留期限都有可测试策略。
- system trace 的脱敏范围、heap 数据风险和用户授权已经过隐私评审。
- trigger 命中率按采样能力解释，不把“无文件”直接当作“事件未发生”。

## 参考资料

1. [App-driven profiling：显式请求、回调与取消](https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture)
2. [Trigger-based capture：后台 trace、触发与调试](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
3. [Visualize profiles：脱敏后的 CPU 轨道与 HeapGraph 字段](https://developer.android.com/topic/performance/tracing/profiling-manager/retrieve-and-analyze)
4. [Querying profiles：脱敏 trace 的查询范围](https://developer.android.com/topic/performance/tracing/profiling-manager/querying-profiles)
5. [`androidx.core.os.Profiling` API](https://developer.android.com/reference/androidx/core/os/Profiling)
6. [`android.os.ProfilingManager` API](https://developer.android.com/reference/android/os/ProfilingManager)
7. [`android.os.ProfilingTrigger` API](https://developer.android.com/reference/android/os/ProfilingTrigger)
8. [`android.os.ProfilingResult` API](https://developer.android.com/reference/android/os/ProfilingResult)
9. [AndroidX `Profiling.kt` 源码（固定提交 `d153d87`）](https://android.googlesource.com/platform/frameworks/support/+/d153d87ed76372ece0c99dac837ff07ab845d495/core/core/src/main/java/androidx/core/os/Profiling.kt)
10. [AOSP Profiling 模块：`android-17.0.0_r1`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/)
11. [AOSP `ProfilingManager.java`：结果回调与旧文件清理](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java)
12. [AOSP `ProfilingResult.java`：字段与错误码](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingResult.java)
13. [AOSP `ProfilingTrigger.java`：trigger 版本与产物](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java)
14. [AOSP `ProfilingService.java`：trigger 与结果持久化](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java)
15. [Perfetto 文档](https://perfetto.dev/docs/)
16. [`Build.VERSION.SDK_INT_FULL`：minor release 版本判断](https://developer.android.com/reference/android/os/Build.VERSION#SDK_INT_FULL)
17. [A17 HeapGraph protobuf：对象、引用与专门元数据](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/protos/perfetto/trace/profiling/heap_graph.proto)
18. [A17 ART Perfetto HeapGraph 写出器](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc)
19. [Profiling Mainline 模块边界](https://source.android.com/docs/core/ota/modular-system/profiling)
20. [限流与待投递结果的保留期限](https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected)
21. [本地调试命令与版本限制](https://developer.android.com/topic/performance/tracing/profiling-manager/debug-mode)
22. [AOSP `Configs.java`：进程匹配、缓冲区和联合采栈](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java)
23. [AOSP `RateLimiter.java`：采集成本和时间窗口](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/RateLimiter.java)
24. [Auto Backup：按备份和迁移方式排除目录](https://developer.android.com/identity/data/autobackup)

## 相关章节

- [14.1 Perfetto 入门、Trace 抓取与可靠性](../ch14-perfetto/01-perfetto-intro-capture-reliability.md)：trace 容器、UI 与基础分析概念
- [16.3 性能指标体系与线上监控](../ch16-methodology/03-performance-metrics-online-monitoring.md)：采样预算、上传和告警
- [9.1 ANR 机制、类型与触发条件](../../part2-performance/ch09-anr/01-anr-mechanism-types-triggers.md)：ANR 信号、trace 与归因范围
- [18.6 Android 系统启动耗时优化与 bootanalyze](../../part4-system/ch18-aosp/06-system-boot-time-optimization.md)：系统启动 trace 与应用冷启动 trace 的区分
