---
title: ContentProvider 超时与 ANR 四路径
chapter: '9.6'
section: '9.6'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
tags:
- anr
- content-provider
- publish-timeout
- call-hang
- ams
related_chapters:
- '1.15'
- '9.1'
- '9.3'
- '9.2'
last_verified: '2026-12-17'
last_verified_against: AOSP android-17.0.0_r1 ContentResolver / ContentProviderClient / ActivityThread / ContextImpl / ContentProviderHelper / ContentProviderRecord / ActivityManagerService / AnrHelper / AnrTimer / ProcessErrorStateRecord / TimeoutRecord / Build / PerfettoCategories / Log / RuntimeInit；Android Developers ANR 诊断文档；Perfetto android-17.0.0_r1 binder.sql；AndroidX Startup 35d8f1dda494
confidence: medium-high
sources:
- type: aosp
  path: frameworks/base/core/java/android/content/ContentResolver.java
- type: aosp
  path: frameworks/base/core/java/android/content/ContentProviderClient.java
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java
- type: aosp
  path: frameworks/base/core/java/android/app/ContextImpl.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ContentProviderHelper.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ContentProviderRecord.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ProcessErrorStateRecord.java
- type: aosp
  path: frameworks/base/core/java/com/android/internal/os/TimeoutRecord.java
- type: aosp
  path: frameworks/base/core/java/android/os/Build.java
- type: aosp
  path: frameworks/base/core/java/android/os/PerfettoCategories.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/AnrHelper.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/utils/AnrTimer.java
- type: aosp
  path: frameworks/base/core/java/android/util/Log.java
- type: aosp
  path: frameworks/base/core/java/com/android/internal/os/RuntimeInit.java
- type: aosp
  path: frameworks/base/core/java/android/app/IActivityManager.aidl
- type: aosp
  path: frameworks/base/core/java/android/os/Handler.java
- type: aosp
  path: frameworks/base/core/java/android/content/ContentProvider.java
- type: aosp
  path: frameworks/base/core/java/android/app/ApplicationExitInfo.java
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityManager.java
- type: aosp
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/binder.sql
- type: official
  path: developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs
- type: official
  path: developer.android.com/reference/android/content/ContentProviderClient
- type: official
  path: developer.android.com/reference/android/app/ActivityManager
- type: official
  path: developer.android.com/reference/android/app/ApplicationExitInfo
last_rework_at: '2026-09-11T09:35:29+08:00'
last_review_finalize_at: '2026-09-11T10:05:34+08:00'
---

# ContentProvider 超时与 ANR 四路径

ContentProvider 相关卡死至少涉及四条超时路径，其中只有一条会直接对 Provider 宿主进程发起 ANR 处理：

1. 宿主进程已 attach（连接到 `system_server`），发布保护消息执行时仍未发布 Provider：系统以初始化失败为由移除宿主进程。
2. 获取方等待 Provider ready（完成发布）到期：系统结束本次获取或唤醒等待者。
3. `ContentResolver` 等待异步回调到期：调用返回空结果或进入错误处理。
4. 特权调用方启用 `ContentProviderClient` 的卡死检测：调用耗时超过配置值后，检测任务到期执行并上报，AMS 再校验权限，找到连接对应的 Provider 宿主，才会把它交给 `AnrHelper`。

我们排查时，先分清手里的是哪一种记录。退出记录里的 `timeout publishing content providers` 和 ANR 报告里的 `ContentProvider not responding` 都指向 Provider 宿主，要查的环节却不同：前者看从 attach 到批量发布之间卡在哪一步，包括各个 Provider 的 `onCreate()`；后者看调用方什么时候发出报告、宿主的 Binder 线程在忙什么。

> 源码基线：AOSP `android-17.0.0_r1`。下文的常量、消息编号和 trace 名称按这个版本列出。Android Developers 给出的默认超时范围适用于 AOSP 和 Pixel，其他厂商可能调整。

ContentProvider 的发布、引用计数和 Binder Transport 结构见 [§1.15 ContentProvider 性能与优化](../../part1-fundamentals/ch01-architecture/15-content-provider.md)；通用 ANR 分析流程见 [§9.2 ANR 分析方法](02-anr-kernel-trace-diagnosis.md)。

## 1. 四个常量，四种语义

这一节我们先把四个常量认清楚。`ContentResolver` 定义了四个超时常量，分别用在 AMS Handler（ActivityManagerService 的消息处理器）的延迟消息或单次等待上，管的是各阶段的等待参数。向 `AnrHelper` 报告宿主 ANR 的是表里另列的 call detector，它用的是调用方设置的期限。

```java
public static final int CONTENT_PROVIDER_PUBLISH_TIMEOUT_MILLIS =
        10 * 1000 * Build.HW_TIMEOUT_MULTIPLIER;

public static final int CONTENT_PROVIDER_READY_TIMEOUT_MILLIS =
        CONTENT_PROVIDER_PUBLISH_TIMEOUT_MILLIS
        + 10 * 1000 * Build.HW_TIMEOUT_MULTIPLIER;

private static final int CONTENT_PROVIDER_TIMEOUT_MILLIS =
        3 * 1000 * Build.HW_TIMEOUT_MULTIPLIER;

private static final int REMOTE_CONTENT_PROVIDER_TIMEOUT_MILLIS =
        CONTENT_PROVIDER_READY_TIMEOUT_MILLIS
        + CONTENT_PROVIDER_TIMEOUT_MILLIS;
```

默认倍率为 1 时，它们依次是 10 秒、20 秒、3 秒和 23 秒。这里的“预算”指延迟消息或单次等待使用的参数，`HW` 是 `HW_TIMEOUT_MULTIPLIER` 的缩写。

这些值只覆盖等待本身。Handler 到期后的实际执行还受队列、调度和 uptime 时钟影响，`wait()` 也可能被回调、打断或虚假唤醒提前结束。所以我们估一次调用的总墙钟耗时时，要把队列和调度另外算进去。

| 预算 | 起点与等待对象 | 到期动作 | 会直接进入 `AnrHelper` |
|---|---|---|---|
| publish，`10s × HW` | Provider 宿主 attach 后，等待该进程发布 launching providers（正在启动的 Provider） | 以 `REASON_INITIALIZATION_FAILURE` 移除宿主进程 | 否 |
| ready，`20s × HW` | 获取方等待正在启动的 Provider 发布 | AMS 可回报失败；获取方没拿到 Provider 则返回 `null` | 否 |
| connected callback，`3s × HW` | 已连接 Provider 的 `getTypeAsync()`、`canonicalizeAsync()` 等回调 | 结束等待并按调用点返回或抛错 | 否 |
| remote callback，`23s × HW` | `getType()` 经 `system_server` 获取 MIME type | 未收到结果时通常返回 `null` | 否 |
| call detector（调用卡死检测器），调用方配置 | `ContentProviderClient` 的一次远程操作 | 检测任务执行后上报 `ContentProvider not responding` | 权限校验通过且找到宿主时，是 |

还有一种情况容易看混：调用方在主线程等 Provider 发布时，自己的输入事件可能先超时，这时 ANR 报告里的进程是调用方。要确定 Provider 宿主有没有发生 ANR，我们回到上面的四条路径分别核对。

## 2. `HW_TIMEOUT_MULTIPLIER` 的边界

上一节的四个固定预算都乘这个倍率。它的定义是：

```java
public static final int HW_TIMEOUT_MULTIPLIER =
        SystemProperties.getInt("ro.hw_timeout_multiplier", 1);
```

它是整数，默认值为 1。源码注释写明，它是给速度远低于真机的软件模拟器准备的，真机和硬件加速虚拟设备保持默认即可。在 r1 这段实现里，它没有按 Android Performance Class（设备性能等级）自动换算，也没有定义统一的 1.5 倍档位。

我们可以在测试设备上直接读这个属性：

```bash
adb shell getprop ro.hw_timeout_multiplier
```

空值按 `Build` 中的默认值 1 解释；若输出 2，publish、ready、connected callback 和 remote callback 就分别变成 20、40、6、46 秒。

## 3. Publish guard：初始化失败清进程

### 3.1 计时从 attach 开始

以请求 Provider 触发宿主进程冷启动为例，AMS 启动进程后，把对应的 `ContentProviderRecord` 放入 `mLaunchingProviders`。`ActivityManagerService.attachApplicationLocked()` 处理 attach 时，系统为该进程生成 Provider 列表。只有列表非空、该进程仍在 launching-provider 集合中，AMS 才会在 `bindApplication()` 之前发送一条延迟消息：

- message：`CONTENT_PROVIDER_PUBLISH_TIMEOUT_MSG`；
- `what`：57；
- delay：`CONTENT_PROVIDER_PUBLISH_TIMEOUT_MILLIS`；
- `obj`：宿主 `ProcessRecord`。

这个 10 秒参数从 attach 处理内实际发送该消息的位置开始计时，Zygote fork（由 Zygote 创建应用进程）到 attach 之前的时间都算在参数之外。所以 attach 的入口日志只能证明流程开始了，精确的 timer 安装时刻，我们要以消息发送位置为准。这段参数覆盖的是 attach 之后的 `bindApplication` 准备、Application 实例创建、Provider 安装及各 Provider 的 `onCreate()`。

普通、非 restricted-backup 启动且有 Provider 列表时，`ActivityThread.handleBindApplication()` 的顺序如下：

1. 创建 Application 对象；
2. `installContentProviders()` 顺序安装 Provider，并调用每个 Provider 的 `onCreate()`；
3. `publishContentProviders()` 把 holder 列表交给 AMS；
4. 随后才调用 `Application.onCreate()`。

所以一次普通启动里，Provider 全部发布成功之后，AMS 已移除该进程的 publish guard（发布保护计时器），随后执行的 `Application.onCreate()` 都在这段预算之外。更早的 Application 类加载、构造、attach 和 bind 初始化仍可能消耗这段预算。

另外，Provider 已发布后，远程 query 可能与尚未结束的 `Application.onCreate()` 并发，这部分时间会计入远程调用等待。

<!-- gracker-diagram: ed09-06-publish-guard-lifecycle -->
![批量发布成功与发布保护到期是两条后继](../../assets/diagrams/ch09/ed09-06-publish-guard-lifecycle.png)

图：普通非restricted-backup且有Provider列表的启动中，AMS在attach处理内确认非空列表且仍有launching provider后，在bindApplication前发送message57。10s×HW从发送处计时，fork到attach不在参数内，Handler实际执行还受uptime/队列/调度影响。成功路径先创建Application对象、逐个安装/onCreate、收齐holder后一次publish，成功发布并移除guard后才执行Application.onCreate。实际安装顺序不承诺清单文本顺序。App.onCreate虽在publish预算外，仍可与已发布Provider的远程query并发。另一后继只在guard尚未撤销且消息实际执行时清理launching/连接并移除宿主，reason为INITIALIZATION_FAILURE、subreason为UNKNOWN，不走AnrHelper。符合条件的stable依赖客户端可能另以DEPENDENCY_DIED退出。

### 3.2 多个 Provider 共用一次 publish

`installContentProviders()` 逐个安装清单中的 Provider，把成功安装的 holder（包含 Provider 及连接信息的容器）收进列表，最后调用一次 `IActivityManager.publishContentProviders()`。于是整批 Provider 共用一次发布机会：排在前面任何一个 `onCreate()` 卡住，后面的 Provider 就装不下去，整批 holder 也发布不出去。

常见阻塞点包括：

- Provider `onCreate()` 中同步打开或迁移数据库；
- 文件锁、进程锁或跨进程 Binder 循环等待；
- 主线程文件 I/O、资源解压和 page fault（缺页异常）；
- SDK 自动初始化器之间的依赖或递归获取 Provider；
- 等待一个尚未启动的业务 executor（执行器）、Future（异步结果）或 CountDownLatch（计数等待器）。

网络请求也放在 `onCreate()` 之外。`onCreate()` 在宿主主线程上执行，网络延迟和失败重试都可能耗尽整批 Provider 的发布时间。

### 3.3 到期动作

message 57 到期后，AMS 调用 `ContentProviderHelper.processContentProviderPublishTimedOutLocked()`，它要做的事情是：

1. 清理该进程仍占用的 launching-provider（正在启动）状态；
2. 调用 `removeProcessLocked()`；
3. exit reason（退出主原因）记为 `ApplicationExitInfo.REASON_INITIALIZATION_FAILURE`；
4. subreason（细分原因）使用 `SUBREASON_UNKNOWN`；
5. 描述为 `timeout publishing content providers`。

这条发布超时路径只做清理，`mAnrHelper.appNotResponding()` 留在 call detector 那条路径上，`ContentProvider not responding` ANR 和它的对话框流程也都属于那一条。清理 Provider 连接时，符合条件的 stable 依赖客户端还可能以 `REASON_DEPENDENCY_DIED` 被终止，这是依赖进程终止，记录上与客户端 ANR 是两类结果。进程退出后是否有用户可见界面，取决于前台状态和上层启动场景。

### 3.4 如何取证

从 API 30 起，应用下次启动时可以用 `getHistoricalProcessExitReasons()` 查退出记录，系统用环形缓冲区保存近期记录。下面的 Kotlin 代码查本包最近最多 32 条记录，再筛出初始化失败的候选项。这些候选项只是线索：`REASON_INITIALIZATION_FAILURE` 也可能来自 attach 等其他环节，要认定是 publish timeout 还得结合后面的交叉信息；反过来，记录里查不到，更早的故障仍然可能发生过。

```kotlin
val activityManager =
    context.getSystemService(ActivityManager::class.java)

val initializationFailures =
    activityManager.getHistoricalProcessExitReasons(
        context.packageName,
        0,
        32
    ).filter {
        it.reason == ApplicationExitInfo.REASON_INITIALIZATION_FAILURE
    }

initializationFailures.forEach { exit ->
    Log.i(
        "ProviderExit",
        "process=${exit.processName}, time=${exit.timestamp}, " +
            "description=${exit.description}"
    )
}
```

`description` 可能为空，格式也不保证跨设备、跨版本稳定。若应用用 `BIND_EXTERNAL_SERVICE` 绑定过外部服务，结果还可能包括该服务的进程。查其他 UID 的包需要 `DUMP` 权限。我们先按进程名和时间筛选，再把 `ActivityManager` 日志、Provider authority（标识 Provider 的名称）、进程 attach 和 `bindApplication` trace 对起来，判断是否发生了 publish timeout。

## 4. Ready timeout：获取失败，不是 Provider ANR

获取方这一侧的结果是拿不到 Provider。应用请求一个正在启动的远程 Provider 时，AMS 可以先返回一个非空的 `ContentProviderHolder`，其中 `provider == null`。返回前，`system_server` 给这个 `ContentProviderRecord` 安排一条 `WAIT_FOR_CONTENT_PROVIDER_TIMEOUT_MSG`（message 73），延迟 `20s × HW_TIMEOUT_MULTIPLIER`。消息执行时，`onProviderPublishStatusLocked(false)` 向仍在等待的客户端回报失败；宿主的 publish guard 是另一条消息，这里不动它。

`ActivityThread.acquireProvider()` 拿到这种远程 holder 后，在 `ProviderKey.mLock` 下检查 `key.mHolder`。发布回报已经到了，就直接取结果；还没到，才用 `CONTENT_PROVIDER_READY_TIMEOUT_MILLIS` 做一次 `wait()`。已有 Provider 和本地路径都跳过这次等待。

排查时我们先区分「收到了回报」和「拿到了 Provider」。成功和失败回报都会更新 `key.mHolder` 并调用 `notifyAll()`；如果回报里的 `holder.provider` 仍为空，`acquireProvider()` 会把 holder 置为 `null`。AMS 直接返回 `null`、等待被中断或醒来时还没收到回报，也都走到同一个出口：记录 `Failed to find provider info` 并返回 `null`。所以看到这条日志，应用有没有执行过 `wait()` 还要靠调用栈和 Binder 时序来定。

shell 等 external client（外部调用方）走另一条路径：`caller == null`，`ContentProviderHelper` 在 `system_server` 内按同一 ready 预算等待。进入等待前若 `mLaunchingApp` 已为空，会记录 `launching app became null` 并返回 `null`；等待返回后若 `mProvider` 仍为空，则记录 `Timeout waiting for provider` 并返回 `null`。清理宿主时的 `notifyAll()` 也能提前唤醒它。

`Timeout waiting for provider` 还有一个出处。给应用回报失败时，如果 `mLaunchingApp` 仍在，`ContentProviderRecord` 也会打印这句话。我们可以看后半行：r1 中 external 分支带 `providerRunning=`，应用连接的失败回报则打印 `caller=` 和客户端进程记录。要确定某个调用方是否等满了 `20s × HW`，单凭这两处日志不够，还得对照时间线。

<!-- gracker-diagram: ed09-06-ready-client-handshake -->
![应用本地握手与 external client 的等待位置分开](../../assets/diagrams/ch09/ed09-06-ready-client-handshake.png)

图：向上的虚线表示发布回报，它可能比应用的 `wait()` 先到。应用拿到回报后还得检查 `holder.provider`，有 Provider 才继续安装。external client 在 `system_server` 内等，不经过应用侧的握手。两条路径都可能在 `20s × HW` 之前结束，获取失败本身不会触发宿主 ANR。

Ready 参数比 publish 参数多 `10s × HW`，源码只要求前者更长。两条消息与应用的本地 wait 各自安装、各自计时，进程启动、消息队列和调度都会推迟实际处理，所以发布超时清理未必先于 ready wait 发生，我们按时间线核对两条到期动作的先后即可。Ready 失败回报本身也只做回报，等待方和 Provider 宿主都留在 `AnrHelper` 之外。

<!-- gracker-diagram: ch09-06-11-independent-deadlines -->
![Ready 与 Publish 的时钟独立](../../assets/diagrams/ch09/ch09-06-11-independent-deadlines.png)

图：条长不表示固定比例；较晚attach、队列或调度延迟均可能改变实际到期处理先后。

调用方在 UI 线程同步执行 `ContentResolver.query()` 时，输入事件、Service 或 Broadcast 的期限可能先到。这时发生的是调用方 ANR。主线程停在 `acquireProvider()` 里，可能还在调 AMS 的 `getContentProvider()`，也可能已经返回、正在 `key.mLock` 上等发布回报。我们先用完整调用栈和 Binder 时序分清这两段，再判断有没有等到 ready 超时。单看 `Object.wait()` 或一个 AMS Binder 栈帧，定不了卡点。

<!-- gracker-diagram: ch09-06-13-caller-anr -->
![调用方自己的 deadline 是另一条路径](../../assets/diagrams/ch09/ch09-06-13-caller-anr.png)

图：两个等待同时存在不证明哪一个必先触发；按输入连接、组件回执、PID与时间核对detector。

## 5. Async callback timeout：结果降级

Provider 已经拿到手之后，还有一类短异步回调也在计时。`CONTENT_PROVIDER_TIMEOUT_MILLIS` 对应表里的 connected callback，管的就是这一段，我们先把它和前面的等待分开看，例如：

- `getTypeAsync()`；
- `canonicalizeAsync()`；
- `uncanonicalizeAsync()`。

`getType()` 能拿到 Provider 时，用上面的 `3s × HW` 等 `getTypeAsync()` 回调。没拿到 Provider 且 URI 的 scheme 为 `content` 时，才可能改走 AMS 的 `getMimeTypeFilterAsync()`，用 `REMOTE_CONTENT_PROVIDER_TIMEOUT_MILLIS` 等结果。这里的 `23s × HW` 是一次等待的参数。`system_server` 在处理请求时可能还要走 external 路径获取 Provider，这段时间可能和调用方等回调的时间重叠。

`ResultListener.waitForResult()` 在结果尚未就绪时只等一次。超时还没收到回调，通常读到 `null`。如果回调带回了异常，`getType()` 会捕获多类异常并返回 `null`；`canonicalize()` 和 `uncanonicalize()` 在这段调用中只捕获 `RemoteException`，回调带回的运行时异常会继续抛给调用方。结束等待不会主动取消远端操作，`appNotRespondingViaProvider()` 也不在这条路径上。

看 trace 时，我们先把获取 Provider、发送请求和调度的耗时跟 `wait()` 分开，默认倍率下的 3 秒和 23 秒只管这一次等待，正常回调、中断或虚假唤醒都可能让它提前结束。等待栈和返回的 `null` 背后可能是回调没到、回调结果为空，也可能是调用出了错；要分清是哪一种，还得对照回调状态和异常日志。

<!-- gracker-diagram: ch09-06-15-callback-result -->
![ResultListener 等待返回与取消远端是两回事](../../assets/diagrams/ch09/ch09-06-15-callback-result.png)

图：默认倍率下，3 秒和 23 秒分别是两个分支的等待参数，估一次 `getType()` 的总耗时时两者分开看，不相加。

## 6. Call hang detector：由特权调用方开启

### 6.1 API 权限与计时方式

这个接口面向特权调用方。`ContentProviderClient.setDetectNotResponding(long)` 标有 `@SystemApi`、`@hide` 和 `@RequiresPermission(android.Manifest.permission.REMOVE_TASKS)`，对普通应用来说，它算不上公开的 CRUD（增、删、改、查）超时 API。调用方传入正值启用固定期限，传 `0` 关闭检测，期限直接使用，不乘 `HW_TIMEOUT_MULTIPLIER`。权限注解和运行时检查在两个地方：setter 上有注解，向 AMS 报告时，`ContentProviderHelper.appNotRespondingViaProvider()` 才校验 `REMOVE_TASKS`。

以启用固定期限的 `ContentProviderClient.query()` 为例，`execute()` 的调用顺序如下：

1. `beforeRemote()` 把 `NotRespondingRunnable` 延迟投递到调用方进程的 main looper（主线程消息循环），固定期限从投递处算起。
2. 当前线程执行 Binder 调用。传入 `CancellationSignal` 时，还要先准备远端的取消信号，这段时间也算在内。
3. 如果调用先返回或抛错，`finally` 中的 `afterRemote()` 会移除尚未执行的检测任务。如果检测任务先跑起来，它会调用 `ContentResolver.appNotRespondingViaProvider()`，已经发出的报告撤不回来。

`NotRespondingRunnable` 通过 main looper 的异步 `Handler` 投递。async 允许越过同步屏障，任务仍在主线程上执行。这就带来一个约束：主线程自己阻塞在远程调用里时，detector 同样跑不起来，此时调用方是否 ANR，取决于它的输入或组件期限。所以系统组件要让 main looper 保持可调度，并把被监控调用放到 worker（工作线程）执行。

同一个 `ContentProviderClient` 上的调用共用检测任务。并发时，一个调用的 `afterRemote()` 可能把另一个调用还在排队的同一任务也移除。类注释建议每个工作线程单独获取 client，`query()`、`openFile()` 等方法不保证线程安全。要等返回的数据用完再关闭 client。自 API 24 起，`release()` 已弃用，改用 `close()`。

> ⚠️ 矛盾：官方诊断页把 Provider 查询的冷启动概括为 ANR 预算的一部分，并将配置者表述为 Provider；本版本 setter 与 timer 位于调用方 client。`acquireContentProviderClient()` 先获取 Provider、再创建 client，因此获取 client 前的 ready wait 不会自动纳入随后 `beforeRemote()` 的固定期限。冷启动仍可能通过发布后尚未结束的初始化或共享依赖影响远程调用，诊断应分段计时。

<!-- gracker-diagram: ed09-06-fixed-detector-lifecycle -->
![获取 client 之前的等待与 fixed 检测分开计时](../../assets/diagrams/ch09/ed09-06-fixed-detector-lifecycle.png)

图：只示一次启用fixed且main可调度的调用，取消感知分支另见后图。acquireContentProviderClient先获取Provider再构造client，所以此前cold/ready等待不追溯计入随后beforeRemote固定参数。发布后尚未结束的初始化或共享依赖仍可影响远程操作。beforeRemote先把共享检测runnable延迟投递到main异步Handler，可取消操作随后还可能准备transport再实际调用。worker远程操作返回或抛错都经finally afterRemote移除pending检测。虚线表示与检测执行竞态，已经发出的报告撤不回。async只越过同步屏障，main自己阻塞在远程调用时检测也跑不起来。调用方ANR仍由自己的deadline判断。参数由调用方配置、不乘HW且不保证硬墙钟执行，同client并发、重新配置和关闭需另审。宿主报告不主动结束原Binder。

### 6.2 AMS 如何找到被归责进程

`ActivityThread.appNotRespondingViaProvider()` 沿着 Provider binder 找到本进程持有的 `ProviderRefCount`（引用计数记录），再把 holder 中的 connection（跨进程连接）传给 AMS。我们跟着报告走到 AMS 这一侧，`ContentProviderHelper.appNotRespondingViaProvider()` 随后执行：

1. 校验调用方具有 `REMOVE_TASKS`；
2. 从 `ContentProviderConnection` 取出 `conn.provider.mProc`；
3. 创建 reason（超时原因）为 `ContentProvider not responding` 的 `TimeoutRecord`；
4. 调用 `mAnrHelper.appNotResponding(host, timeoutRecord)`。

这条报告路径归责的目标是 Provider 宿主。发起报告并不会主动结束调用方的原 Binder 操作，报告与调用返回仍可能竞态。Provider 引用已消失、connection 为空或宿主记录不存在时，前面的路径可能就此不再报告。`AnrHelper` 还会过滤零 PID、重复或已换进程实例的记录。

报告之后的处置，要看前台、后台和系统设置：后台 silent ANR（不显示前台 ANR 对话框的处理）可以直接终止进程，前台记录则可能进入 ANR UI。所以分析记录里写不写弹框，要按当时的场景来定。

<!-- gracker-diagram: ed09-06-privileged-host-report -->
![从调用方引用到宿主 ANR 的权限、身份与后续处置](../../assets/diagrams/ch09/ed09-06-privileged-host-report.png)

图：API标注SystemApi/hide及REMOVE_TASKS要求，实际权限enforce在ContentProviderHelper的报告入口，注解说明不了setter入口已经校验过。runnable实际运行发报告后，调用方从Provider binder找到ProviderRefCount及holder.connection，AMS经conn.provider.mProc定位宿主并创建ContentProvider not responding TimeoutRecord交AnrHelper。引用/connection/宿主可能已消失，AnrHelper还过滤零PID、重复与进程实例变化。有效报告归责宿主，后台silent ANR可以直接终止而无前台对话框，其他记录可能进入UI，具体按状态/系统策略/调试/生命周期核对。报告不主动完成原Binder操作，报告时原调用也可能已经返回。调用方和稳定依赖进程结果分别记录。

### 6.3 Android 17 的 cancellation-aware（取消感知）变体

Android 17 源码还包含受 feature flag（功能开关）控制的 `setDetectNotRespondingOnCancel(fixed, onCancel)`：

- 未传入 `CancellationSignal`，或 on-cancel timeout 未启用时，使用已启用的 fixed timeout；仅有可取消方法签名并不够。
- 传入非空 signal 且 on-cancel timeout 启用时，不再投递该次调用的 fixed 检测。
- 包装 signal 的 listener 先调用 `innerSignal.cancel()`，返回后才把 on-cancel 检测投递到 main handler；它不保证从外部 `cancel()` 入口就开始精确倒计时。
- 检测 runnable 实际运行后，走同一宿主 ANR 报告路径；报告一旦执行，`afterRemote()` 也撤不回它。

<!-- gracker-diagram: ch09-06-22-cancel-choice -->
![是否传入 signal 决定检测分支](../../assets/diagrams/ch09/ch09-06-22-cancel-choice.png)

图：fixed参数也必须大于0才有对应检测；示意不把没有取消信号的操作画成自动无限等待。

<!-- gracker-diagram: ch09-06-23-cancel-order -->
![取消后检测的实际投递顺序](../../assets/diagrams/ch09/ch09-06-23-cancel-order.png)

图：`ICancellationSignal.cancel()` 是 `oneway` 调用。`innerSignal.cancel()` 返回后才投递检测任务。远端何时停止，还得看它如何处理取消请求。

旧的 `setDetectNotResponding(fixed)` 在对应 flag 启用时委托给新方法，并把 on-cancel timeout 设为 0，从而保留固定期限语义。系统应用要核对目标 build 的 flag、实际传入的 signal 和配置，只看 API 37 还不够。

还有一条容易误读的日志：`Provider call is not cancelled`。启用 on-cancel 检测后，`beforeRemote()` 就会投递 `CallNotCancelledRunnable`，默认延迟 6 小时，连没传 signal 的调用也会投递。这个延迟从调用前算起，跟收到取消信号的时间无关。`afterRemote()` 会移除尚未执行的任务。

任务执行时，调用方会调用 `Log.wtf()`，不会向 AMS 报告宿主 ANR。按 r1 的默认处理逻辑，如果系统开启了 `WTF_IS_FATAL`，且 AMS 找到的调用方是非持久进程，调用方自身可能因这条报告退出。`system_server` 内部发出的报告走非致命分支。

## 7. 诊断决策表

排查时看到下面这些现象之一，我们先对上路径，再看被处理的是谁、下一步查什么。

| 证据 | 对应路径 | 被处理对象 | 下一步 |
|---|---|---|---|
| exit reason 为 `INITIALIZATION_FAILURE`，描述含 `timeout publishing content providers` | publish guard | Provider 宿主 | 看 attach→publish、各 `onCreate()` |
| `Failed to find provider info` | 获取失败，可能没进 ready wait | 本次获取 | 查 AMS 返回的 holder、发布回报与等待线程是否被中断 |
| `Timeout waiting for provider` | 应用连接的失败回报或 external 等待失败 | 等待中的连接或本次获取 | 看有无 `providerRunning=`，再对照 `caller=`、宿主清理和发布时间 |
| 等待回调后返回 `null` | async callback 候选 | 本次 API 调用 | 区分直连和 AMS 转发，核对回调是否到达、结果是否为空及异常日志 |
| 宿主 ANR 的 reason 为 `ContentProvider not responding` | call detector | Provider 宿主 | 看调用方的检测配置、报告时间、Binder 调用与宿主线程 |
| 调用方 ANR，栈在 `acquireProvider()` | 调用方其他 deadline | 调用方 | 查主线程同步获取与对应 ANR 类型 |
| 同期 Binder 线程全忙，目标 query 尚无开始证据 | 线程池饱和候选；仍需确认是否启用 detector | Provider 宿主及等待调用方 | 先确认 trace 覆盖，再追事务队列、嵌套同步调用与各线程占用 |

这张表里的日志字符串来自 Android 17 AOSP，厂商可能修改文案。退出原因、ANR reason、PID 和源码路径比单条日志更稳定，我们交叉核对时以后者为准。

## 8. Perfetto 怎么看

到 trace 这一步，我们先用退出记录或 ANR 报告确定进程和时间。publish 路径看宿主的启动段，call hang 路径看报告入口和宿主的 Binder 线程。

### 8.1 Publish 路径

采集至少包含：

- `am`、`binder_driver`、`sched`、`freq`；
- 目标进程的 atrace app category（应用自定义 trace 标记）；
- `linux.process_stats`（进程与线程信息）；
- 按需加入 disk、reclaim（内存页回收）和 CPU sampling（定期采样调用栈）。

我们先在宿主主线程上找 `bindApplication`。启动时，`handleBindApplication()` 直接调用 `installContentProviders()` 批量安装，每个 Provider 未必都有独立的 `installProvider` 或 `onCreate()` 片段；`providerInstall:` 则是 `ActivityThread` 处理另一条 `INSTALL_PROVIDER` 消息时打的标记。下面的 SQL 用于列出目标进程中与启动和 Provider 相关的 thread slice（带起止时间的线程事件片段）：

```sql
SELECT
  process.upid,
  process.pid,
  process.name AS process_name,
  thread.utid,
  thread.tid,
  thread.name AS thread_name,
  slice.id AS slice_id,
  slice.ts,
  slice.dur / 1e6 AS dur_ms,
  slice.name
FROM slice
JOIN thread_track ON slice.track_id = thread_track.id
JOIN thread USING (utid)
JOIN process USING (upid)
WHERE process.name = 'com.example.provider'
  AND slice.dur >= 0
  AND (
    slice.name GLOB '*bindApplication*'
    OR slice.name GLOB '*Provider*'
    OR slice.name GLOB '*provider*'
  )
ORDER BY slice.ts;
```

本查询保留已结束及零时长区间，排除 `dur=-1` 未结束项。要分析仍在挂起的区间，按 §9.2 的观测窗口裁剪。查出来的行还要再过一遍身份：包名和 section 名只是检索入口，实例要靠 upid/utid、PID/TID 与时段确认，名称过滤也可能命中无关代码。

如果应用没有给每个 Provider 打标，结果里可能只有 framework（系统框架）阶段。这时我们就用调度、CPU sampling、文件事件与启动日志来补足，空白区间要靠这些来源解释；空白本身说明不了耗时。

### 8.2 Call hang 路径

call hang 路径在 trace 里有个差别要先知道：即使采了 `debug.anr`，这条路径也写不出 `ANR Detected` 这个 instant（瞬时事件），定位 Provider ANR 要靠后面的入口。调用方用 `Handler` 计时，AMS 收到报告后用 `TimeoutRecord.forContentProvider()` 创建记录，直接交给 `AnrHelper`，这一路没有给记录附上 `AnrTimer.ExpiredTimer`。`ProcessErrorStateRecord.createAnrInfo()` 取不到这个对象就返回 `null`，所以就算打开了 `includeAnrInfo`，结果也一样。其他 ANR 事件里的 `pid`、`anrId`、`errorId` 和 `anrTimeoutMs` 属于各自那次 ANR，这次调用的检测期限则要到调用方的检测配置里去找。

我们先从 ANR 报告或 EventLog 的 `am_anr` 里找 `ContentProvider not responding`，记下宿主进程名、PID 和时间，再回到同一时段的 trace：采到 `am` 类别时，可以在 `system_server` 里搜 `appNotRespondingViaProvider:`，后面通常跟着 authority。这个片段从 AMS 查宿主之前就开始记录，没找到宿主也可能留下它，所以我们用它定位报告入口；宿主是否真的发生了 ANR，以 ANR 报告为准。

接着我们在宿主的 Binder 线程上找 `query:` 加目标 authority。`ContentProvider.Transport.query()` 通过权限检查后，会在调用具体的查询实现前打这个标记，所以它能帮我们区分请求还在排队，还是已经进入查询。没找到时先确认采集范围和权限检查结果，再看线程：

- main 线程是否仍在 `Application.onCreate()`；
- Binder 线程是否进入 `ContentProvider$Transport.query/insert/call`；
- 目标 Binder 线程在 Running（正在执行）、R（等待 CPU）、S（可中断睡眠）、D（不可中断睡眠）中各持续多久；
- 是否等待数据库锁、文件 I/O、另一个 Binder 服务或主线程；
- 全部 Binder 线程是否被同步事务占满。

主机侧 Perfetto 工具支持 Binder 标准查询库时，下面的查询按调用方墙钟耗时排列目标宿主已结束的同步调用，保留与半开窗口相交的事务。把示例时间戳替换成同一 trace 主时钟下的纳秒值，从录制开始算起的偏移量在这里并不适用。查询没有设置统一的“慢”阈值，要按接口约定和具体场景判断：

```sql
INCLUDE PERFETTO MODULE android.binder;

WITH params AS (
  SELECT
    123000000000 AS window_start,
    143000000000 AS window_end
)
SELECT
  binder_txn_id,
  binder_reply_id,
  client_upid,
  client_pid,
  client_utid,
  client_tid,
  client_process,
  client_thread,
  server_upid,
  server_pid,
  server_utid,
  server_tid,
  server_process,
  server_thread,
  client_ts,
  server_ts,
  client_dur / 1e6 AS client_wall_ms,
  server_dur / 1e6 AS server_wall_ms,
  aidl_name
FROM android_binder_txns
CROSS JOIN params
WHERE server_process = 'com.example.provider'
  AND is_sync = 1
  AND client_dur > 0
  AND server_dur >= 0
  AND client_ts < params.window_end
  AND client_ts + client_dur > params.window_start
ORDER BY client_dur DESC;
```

<!-- gracker-diagram: ed09-06-binder-window-and-whole-duration -->
![窗口相交只决定入选，查询仍返回整笔 Binder 墙钟时长](../../assets/diagrams/ch09/ed09-06-binder-window-and-whole-duration.png)

图：示意图中，一笔已结束的同步事务跨过窗口两端，服务端的处理落在窗口内。只按起点用 `BETWEEN` 会漏掉它。SQL 用 `client_ts < window_end` 和 `client_ts + client_dur > window_start` 判断相交，允许 `server_dur` 为零。原始时长是纳秒，除以 `1e6` 后得到 `client_wall_ms` 和 `server_wall_ms`。图中第四条轨道表示窗口内的交集，需要另算。

查询返回的是整笔已结束事务的 client/server（调用方/服务端）墙钟时长，窗口内的裁剪时长和 CPU 时间都要另行计算。同名宿主可能有多个进程实例，还要继续按 server_upid/PID 筛定。oneway 与未完成事务被排除在外，它们的积压情况要换别的查询确认。

拿到结果之后，还有一步是确认事务对应的方法。`aidl_name` 能否解析出 `IContentProvider` 方法，取决于 trace 与解析器。方法名缺失时，我们仍可用事务 ID、双方 PID/TID、调度和栈追踪关联事务。但要认定它就是目标 query，还需要对应方法栈、请求标记或其他方法级信息——事务身份和宿主进程名本身，说明不了调用了哪个方法。

### 8.3 `am_anr` 字符串 SQL 的局限

`am_proc_died`、`am_anr` 会不会以 slice 名出现，受 atrace、EventLog 导入、Perfetto parser（解析器）和厂商实现影响。只用 `slice.name LIKE '%am_anr%'` 同时完成事件发现和原因判断，很容易漏报或误报。

我们改用更稳定的入口：

1. 进程退出时，用 `ApplicationExitInfo` 或系统 EventLog 核对退出原因；
2. 怀疑 call detector 时，查宿主 ANR 报告或 `am_anr` 的 reason，再用 `appNotRespondingViaProvider:` 片段核对报告时间；
3. 按 PID 和进程启动、attach、publish 的时序确认是哪一次启动；
4. 用 Binder flow（跨线程事务关联）和线程状态解释耗时。

## 9. 修复策略

修复也分两条走：publish 侧让发布按时完成，call 侧让远程调用尽快返回、线程池保持可用。

### 9.1 Publish 超时

- 记录每个 Provider `onCreate()` 的开始、结束和 authority，定位这一批 Provider 中最早卡住的位置。
- 把数据库 migration（结构迁移）、全量索引、网络和大文件扫描移出 publish 路径。
- 必须延迟初始化的资源要定义线程安全的就绪状态；若只把初始化挪到后台，首个 query 仍同步等它完成，延迟只会转移到远程调用阶段。
- 检查 Provider 之间的相互查询、文件锁和 SDK 初始化依赖，避免启动阶段形成循环等待。
- 为独立进程 Provider 单独测量 attach→publish。把 Provider 放到独立进程可隔离主进程的这部分初始化成本，但远程 Provider 自己的 publish guard 仍会计时。其他跨进程依赖成本需另外测量。

Jetpack App Startup 通过一个 `InitializationProvider` 发现多个 initializer（初始化器）。在 applicationContext 可用的常见路径，它的 `onCreate()` 调用 `discoverAndInitialize()`，依赖先递归初始化，再同步执行各 initializer 的 `create()`。applicationContext 为空的特定情况会延后初始化。

该常见路径中的依赖发现和 create 仍在 publish 路径上同步执行，合并组件数量并不会自动把它们移到后台。耗时过长的 initializer、错误依赖图和同步 I/O 仍会阻塞整批 publish。“每合并一个 Provider 固定节省若干毫秒”这类跨设备承诺，我们不给。

### 9.2 Provider call hang（远程调用卡死）

- query 先缩小 projection（返回列）、selection（筛选条件）和返回行数，避免在 Binder 线程扫描数量不受限制的数据。
- 把数据库 migration 与 query 分开，明确数据库锁的持有范围。
- 不在 Provider Binder 线程中同步等待主线程；主线程也不要反向等待同一 Binder 线程。
- 限制嵌套同步 Binder，保留线程池处理新请求的能力。
- 支持 `CancellationSignal` 的操作应及时传播到数据库、文件或下游服务。
- 系统调用方配置 detector 时，要保证 main looper 能运行检测 runnable，并把阈值与接口约定、取消语义和误杀成本一起评估。

普通应用要把远程 Provider 调用移出 UI 完成期限，并为 cancellation 与业务结果定义过期协议。业务 timeout 可以让界面停止等结果，已经进入的同步 Binder 却仍在执行——取消是协作请求，还需 Provider、数据库和下游操作响应。

反射调用 hidden API（隐藏接口）这条路既不稳定，也会卡在权限校验上。`setDetectNotResponding()` 的作用是让系统对远端宿主发起 ANR，与普通 Future timeout（只结束本地等待的超时）是两种工具，我们选型时要分清。

## 10. 版本结论

以 Android 17 / API 37 的 AOSP `android-17.0.0_r1` 为准：

- 触发 publish guard 时，AMS 在 attach 处理里发送 message 57，延迟 `10s × HW_TIMEOUT_MULTIPLIER`；
- ready 预算为 `20s × HW_TIMEOUT_MULTIPLIER`。应用侧的单次等待与 AMS message 73 分开计时，external client 在 `system_server` 内等；
- connected/remote callback 预算为 `3s × HW` 和 `23s × HW`，到期不自动触发 ANR；
- `setDetectNotResponding()` 属于受权限保护的 System API，期限由调用方设置；
- cancellation-aware detector 受 Android 17 feature flag 控制；
- Provider ANR 的宿主处置沿 `ContentProviderHelper → AnrHelper → ProcessErrorStateRecord` 执行，后台记录可能没有对话框。

遇到 ContentProvider 相关故障时，我们先把“发布、等待 ready、异步 callback、call detector”四条路径分开，再讨论优化。10 秒常量或一行 `ContentProvider` 日志能给出的判断依据很有限——被处理的是调用方还是 Provider 宿主，要靠上面的路径核对才能确定。

## 参考资料

- [Android Developers：Content provider not responding](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs#content-provider-anr)
- [Android Developers：ContentProviderClient 的线程与关闭约束](https://developer.android.com/reference/android/content/ContentProviderClient)
- [Android Developers：ActivityManager 进程退出历史](https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,%20int,%20int))
- [Android Developers：ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [AOSP android-17.0.0_r1：AnrTimer.expiredTimer()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/utils/AnrTimer.java#977)
- [AOSP android-17.0.0_r1：Log.wtf()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/util/Log.java#291)
- [AOSP android-17.0.0_r1：RuntimeInit.wtf()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/RuntimeInit.java#425)
- [AOSP android-17.0.0_r1：IActivityManager.getMimeTypeFilterAsync()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/IActivityManager.aidl#407)
- [AOSP android-17.0.0_r1：ContentResolver](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/ContentResolver.java)
- [AOSP android-17.0.0_r1：ContentProviderClient](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/ContentProviderClient.java)
- [AOSP android-17.0.0_r1：ActivityThread](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP android-17.0.0_r1：ContextImpl.ApplicationContentResolver](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ContextImpl.java)
- [AOSP android-17.0.0_r1：ContentProviderHelper](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ContentProviderHelper.java)
- [AOSP android-17.0.0_r1：ActivityManagerService](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java)
- [AOSP android-17.0.0_r1：ProcessErrorStateRecord](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessErrorStateRecord.java)
- [AOSP android-17.0.0_r1：TimeoutRecord.forContentProvider](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/os/TimeoutRecord.java)
- [AOSP android-17.0.0_r1：Build.HW_TIMEOUT_MULTIPLIER](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Build.java)
- [AOSP android-17.0.0_r1：PerfettoCategories.ANR_CATEGORY](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PerfettoCategories.java)
- [§9.1 ANR 类型与触发条件](01-anr-mechanism-types-triggers.md)
- [§9.2 ANR 分析方法](02-anr-kernel-trace-diagnosis.md)
- [§9.2 ANR 与 Kernel Trace 联合诊断](02-anr-kernel-trace-diagnosis.md)

- [ContentProvider.java：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/content/ContentProvider.java)
- [ContentProviderNative.java：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/content/ContentProviderNative.java)
- [ContentProviderRecord.java：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/ContentProviderRecord.java)
- [AnrHelper.java：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/AnrHelper.java)
- [Handler.java：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Handler.java)
- [CancellationSignal.java：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/CancellationSignal.java)
- [ICancellationSignal.aidl：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/ICancellationSignal.aidl)
- [InitializationProvider.java：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/support/+/35d8f1dda494fcd09f52177d9dd54bc65f9929de/startup/startup-runtime/src/main/java/androidx/startup/InitializationProvider.java)
- [AppInitializer.java：本次核对的实现边界](https://android.googlesource.com/platform/frameworks/support/+/35d8f1dda494fcd09f52177d9dd54bc65f9929de/startup/startup-runtime/src/main/java/androidx/startup/AppInitializer.java)
- [binder.sql：本次核对的实现边界](https://android.googlesource.com/platform/external/perfetto/+/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql)
- [Perfetto SQL 身份、线程与 slice 表](https://perfetto.dev/docs/analysis/sql-tables)
