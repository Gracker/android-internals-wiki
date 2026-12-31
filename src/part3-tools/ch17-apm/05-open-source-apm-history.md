---
title: 历史开源 APM：BlockCanary、ArgusAPM、AndroidGodEye、Collie 与 Rabbit
chapter: '17.5'
section: '17.5'
status: finalized
consolidated_from:
- src/part3-tools/ch17-apm/06-blockcanary.md
- src/part3-tools/ch17-apm/08-argusapm.md
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
tags:
- apm
- monitoring
confidence: medium
sources:
- type: reference
  path: https://github.com/markzhai/AndroidPerformanceMonitor/tree/ed688391cdf95742892ce61494736667cf5baf08
- type: reference
  path: https://github.com/Qihoo360/ArgusAPM/tree/75ead19ca98a8a1f776688e9df5b572f20c80b12
- type: reference
  path: https://github.com/Tencent/matrix
- type: reference
  path: https://github.com/Kyson/AndroidGodEye/tree/459f5cb5a2a4d176ff63f27322644a8191df2af9
- type: reference
  path: https://github.com/happylishang/Collie/tree/bfdc6782d568bfcefef01e846e81ccfd5a7e3470
- type: reference
  path: https://github.com/SusionSuc/rabbit-client/tree/d29f293a373167b03fc946e763d57e72157ab0e5
- type: reference
  path: https://github.com/Tencent/matrix/tree/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7
- type: reference
  path: https://github.com/Kyson/AndroidGodEye/blob/459f5cb5a2a4d176ff63f27322644a8191df2af9/README.md
- type: reference
  path: https://github.com/Kyson/AndroidGodEye/blob/459f5cb5a2a4d176ff63f27322644a8191df2af9/build.gradle
- type: reference
  path: https://github.com/Kyson/AndroidGodEye/blob/459f5cb5a2a4d176ff63f27322644a8191df2af9/gradle.properties
- type: release
  path: https://github.com/Kyson/AndroidGodEye/releases/tag/3.4.3
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/README.md
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/build.gradle
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/AndroidManifest.xml
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/core/LooperMonitor.kt
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/fps/FpsTracker.java
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/startup/LauncherTracker.kt
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/trafficstats/TrafficStatsTracker.kt
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/mem/MemoryLeakTrack.kt
- type: release
  path: https://github.com/happylishang/Collie/releases/tag/1.1.8
- type: reference
  path: https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/README.md
- type: reference
  path: https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/buildSrc/src/main/java/Dependencies.kt
- type: reference
  path: https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/rabbit-gradle-transform/src/main/java/com/susion/rabbit/gradle/RabbitPlugin.kt
- type: reference
  path: https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/rabbit-gradle-transform/src/main/java/com/susion/rabbit/gradle/core/context/VariantScope.kt
- type: reference
  path: https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/README.md
- type: reference
  path: https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-gradle-plugin/build.gradle
- type: reference
  path: https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-gradle-plugin/src/main/kotlin/com/tencent/matrix/plugin/trace/MatrixTraceInjection.kt
- type: release
  path: https://github.com/Tencent/matrix/releases/tag/v2.1.0
- type: official
  path: https://developer.android.com/build/releases/gradle-plugin-api-updates
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/Collie.kt
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/fps/FpsThread.kt
- type: reference
  path: https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/trafficstats/TrafficStatsItem.kt
- type: reference
  path: https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/rabbit-monitor/src/main/java/com/susion/rabbit/monitor/instance/RabbitExceptionMonitor.kt
- type: reference
  path: https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-main/src/main/java/com/argusapm/android/core/storage/DbCache.java
- type: reference
  path: https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-main/src/main/java/com/argusapm/android/core/storage/StorageUtils.java
- type: reference
  path: https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-sample/src/main/AndroidManifest.xml
- type: reference
  path: https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-okhttp/src/main/java/com/argusapm/android/okhttp3/NetWorkInterceptor.java
- type: reference
  path: https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-main/src/main/java/com/argusapm/android/core/storage/DataHelper.java
- type: reference
  path: https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-main/src/main/java/com/argusapm/android/core/storage/ApmProvider.java
- type: reference
  path: https://github.com/markzhai/AndroidPerformanceMonitor/blob/ed688391cdf95742892ce61494736667cf5baf08/blockcanary-analyzer/src/main/java/com/github/moduth/blockcanary/AbstractSampler.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Looper.java
- type: official
  path: https://developer.android.com/reference/android/app/AnrWarningResult
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationStartInfo
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/reference/android/view/Window.OnFrameMetricsAvailableListener
last_verified: '2026-12-31'
last_verified_against: 六个项目的固定提交与默认分支 HEAD；AndroidGodEye 3.4.3、Collie 1.1.8、Matrix v2.1.0 的 tag 和 Release；AOSP android-17.0.0_r1、Android Developers API 37 及 AGP 迁移文档；JDK 21 隔离验证 ArgusAPM 的读批与清理逻辑
last_idle_audit_at: '2026-10-07T22:35:34+08:00'
last_rework_at: '2026-12-31T13:40:39+08:00'
verification_scope_note: Android 8 至 17 是迁移评估范围。旧工具的实现结论限于所列提交，不等同于已发布的 AAR。读批实验使用内存存储替身，未运行 Android SQLite、真实上传服务或旧项目的 Android 17 App，未逐版本验证兼容性。
---

# 历史开源 APM：BlockCanary、ArgusAPM、AndroidGodEye、Collie 与 Rabbit

同样是主线程忙了很久，BlockCanary 可能一份报告都没生成，Collie 却可能报出一次「ANR」。前者要在消息执行期间采到栈，后者看的是延时任务执行时的标志。接手旧 APM 时，我们先沿着源码看清楚事件是怎么产生的，再决定哪些采集逻辑和调试界面可以移植、哪些依赖得换。

## 这些项目适合看设计取舍

APM（Application Performance Monitoring，应用性能监控）做的是持续采集、查询和分析应用的性能与稳定性信号；文中的 Crash 指未捕获崩溃。AndroidGodEye、Collie、Rabbit 当年都想用较低的接入成本覆盖多种 Android 信号，其中不少设计今天仍值得借鉴：按模块启停采集、把主线程事件转交给后台线程、用 Activity 生命周期补齐页面上下文，以及把本地调试 UI 和数据采集分开。

不过，“仓库里有这个功能”只说明作者实现过一条采集路径；放到 Android 17、可变刷新率设备、现代 AGP 和生产流量下是否仍然可靠，要逐项检查。我们评估一个旧 APM 项目，可以从四个维度入手：

- **信号语义**：采到的是系统定义的指标，还是由 SDK 自己推断的近似值。
- **运行开销**：是否在主线程做反射、抓栈、序列化、文件 I/O 或主动 GC（garbage collection，垃圾回收）。
- **构建兼容性**：Gradle 插件是否使用已经删除的 Transform API，或 AGP（Android Gradle Plugin，Android 构建插件）的内部类。
- **维护状态**：最近发布、固定 commit、`compileSdk`、`targetSdk` 与依赖仓库能否支撑当前工程。`compileSdk` 决定编译时可见的最高 Android API，`targetSdk` 声明应用按哪个 Android 版本的行为规则适配，`minSdk` 则规定最低安装版本。


截至 2026-12-31，本文分析的六个 commit 仍是各自默认分支的 HEAD。下表把发布版本和构建配置列在一起，复现时还要核对 tag 指向的源码：

| 项目 | 源码基线 | 发布与构建基线 | 可以得出的结论 |
|---|---|---|---|
| AndroidGodEye | [`459f5cb5`](https://github.com/Kyson/AndroidGodEye/tree/459f5cb5a2a4d176ff63f27322644a8191df2af9) | GitHub Release 3.4.3；AGP 3.2.1；`compileSdk` / `targetSdk` 29；`minSdk` 16 | 上游没有给出 Android 17 与现代 AGP 的验证证据 |
| Collie | [`bfdc6782`](https://github.com/happylishang/Collie/tree/bfdc6782d568bfcefef01e846e81ccfd5a7e3470) | 1.1.8 tag 在 `a079c99d`；表中源码用 AGP 7.2.1；`compileSdk` / `targetSdk` 30；`minSdk` 21 | 可阅读运行时实现，但指标口径和依赖要逐项替换或复测 |
| Rabbit | [`d29f293a`](https://github.com/SusionSuc/rabbit-client/tree/d29f293a373167b03fc946e763d57e72157ab0e5) | README 标注 1.0.3；AGP 3.5.3；`compileSdk` / `targetSdk` 28；`minSdk` 19 | Gradle 插件不能直接进入 AGP 8.0+ 工程 |
| Matrix | [`3b8293bd`](https://github.com/Tencent/matrix/tree/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7) | v2.1.0 tag 在 `1ef57301`；表中源码的插件编译依赖 AGP 4.0.0；README 声明支持 AGP 3.5/4.0/4.1 | 两处源码的 Trace Gradle 插件都调用了 `registerTransform()` |

表外还有两个更早的项目。我们先用 BlockCanary（`ed688391`）看 Looper 长消息采样，再用 ArgusAPM（`75ead19c`）追一条事件从生成到上传、删除的过程。

读这些基线时，先要核对版本号与源码是否对应。AndroidGodEye 的 `3.4.3` tag 指向表中的固定 commit，CI（Continuous Integration，持续集成）发布时会用 `TRAVIS_TAG` 覆盖版本；同一 commit 的根 `gradle.properties` 仍写着 `VERSION_NAME=3.1.11`。3.4.3 Release 本身仍然成立，但复现旧项目构建时，我们要同时记录 tag、CI 环境和源码默认属性，版本号只是其中一项。

Collie 的 1.1.8 tag 指向 `a079c99d`，与本文分析的 master `bfdc6782` 不同；后文的结论都固定在 master 源码上，同版 AAR 是另一个验证对象。Rabbit 也要区分 README 的 1.0.3、根工程 AGP 3.5.3，以及插件编译依赖中的 AGP 3.5.0。


## BlockCanary：保留 Looper 长消息原理

我们从 BlockCanary 1.5.0 看起。它用公开的 `Looper.setMessageLogging()` 注册 `Printer` 回调，在主线程每次 `Message` dispatch（从开始执行到执行结束）前后记录时间，后台线程则在这期间采样主线程的 Java 栈。消息日志默认关闭，开启后会增加开销。

BlockCanary 把两次回调之间的 wall time（实际经过时间）记作一次 dispatch 的耗时。消息出队后才有第一次回调，所以排队时间不算在内，delivery delay（从预定投递时刻到开始分发的延迟）也测不到。只看这两个时间点，还原不了从输入处理、RenderThread、GPU 执行到画面 present（提交显示）的完整帧流水线。

固定源码的库版本是 1.5.0，使用 AGP 2.2.2、`compileSdk 23` 和 `targetSdk 22`。旧库能编过，不代表宿主升级 `targetSdk` 后还能照常工作。准备在 Android 17 上保留调试 UI 时，我们先看合并后的 manifest 和实际发通知的代码：

- UI 模块的 Activity 带有 intent-filter，却没有显式声明 `android:exported`。`PendingIntent` 也只传了 `FLAG_UPDATE_CURRENT`。宿主以 API 31 及以上为目标时，要明确组件是否对外开放，并指定 `PendingIntent` 是否可变。
- 通知代码没建 channel。以 API 26 及以上为目标时要创建并使用通知渠道；在 API 33 及以上设备上发送这类非豁免通知，还要检查 `POST_NOTIFICATIONS` 授权。
- analyzer 声明了 `WRITE_EXTERNAL_STORAGE` 和 `READ_PHONE_STATE`。前者在 `targetSdk` 达到 30 后不再增加写入权限。`BlockInfo` 用的 `getDeviceId()` 从 API 26 起已弃用，API 29 起持久标识符另有限制，普通应用仅有电话权限也不够。迁移时把日志写到应用专属目录，去掉设备 ID 采集。

### 真实采样窗口与盲区

第一次抓栈要等多久，取决于判定长消息的阈值 `threshold`。后续每次抓完栈要等多久，才看 `dump interval`。

1. 原 Printer 不解析日志前缀，只在“开始/结束”布尔值之间交替；首次回调记录 `System.currentTimeMillis()` 和线程 CPU time，并启动 sampler。
2. 首次任务入队时指定 `threshold × 0.8` 的延时。`provideDumpInterval()` 默认返回阈值；显式传入 0 时，`AbstractSampler` 才回退到 300 ms。后续每次抓完栈再等一个 interval，排队和抓栈本身都要花时间。
3. dispatch 结束时只有 wall time 严格大于 threshold 才投递报告任务，然后停止 sampler。
4. 报告任务只读取时间戳严格落在 dispatch 起止之间的栈；若没有样本就不生成 `BlockInfo`，栈缓存默认最多 100 条。

例如，阈值为 1000 ms、间隔自定义为 300 ms，一次持续 1200 ms 的 dispatch，理想调度下会在约 800 ms 和 1100 ms 取样；默认间隔若仍为 1000 ms，则通常只能赶上 800 ms 那次。前 800 ms 的热点可能全部错过；线程饥饿时样本还会更少。这些时刻当参考就好，精确定时是保证不了的。

<!-- gracker-diagram: ch17-05-03-block-sampling-window -->
![dispatch窗口内的延迟采样](../../assets/diagrams/ch17/ch17-05-03-block-sampling-window.png)

图：阈值为 1000 ms，采样间隔从默认的 1000 ms 改为 300 ms。约 800 ms 和 1100 ms 是推算的采样时刻，未经实测，任务排队和抓栈会推迟采样。要生成报告，还得在这次 dispatch 期间采到栈。

采样栈只说明取样瞬间主线程停在什么位置。wall time 很长、thread CPU time（该线程占用 CPU 的时间）却很短时，我们要再借 Perfetto（Android 系统 trace 分析工具） 区分 Runnable 饥饿（可运行却长期抢不到 CPU）、Binder 跨进程调用、锁等待或 I/O；两者都长，才更接近持续占用 CPU。


`Looper` 只有一个 message logger 槽位，后安装的 SDK 会覆盖先安装者，BlockCanary 停止时还会把它设为 `null`。Android 17 的 `loopOnce()` 在分发前把 `mLogging` 存到局部变量。中途换了 Printer，当前消息正常返回时仍由原 Printer 收尾；如果 `dispatchMessage()` 抛出异常并向外传播，结束日志就不会执行。排查回调缺失时，要分清是下一条消息换了接收者，还是上一条根本没有结束日志。

应用能控制所有观察者时，可以统一安装一个分发器，再把回调转给各模块。其他 SDK 随后覆盖这个槽位，分发器也会失效。`Looper.Observer` 和 slow-log 阈值是隐藏接口；Android 9（API 28）起系统限制非 SDK 接口访问，不能靠反射保证跨版本可用。


要写一个现代的最小实现，我们至少要满足：

- 用单调时钟计算耗时。`SystemClock.uptimeMillis()` 不计深度睡眠，`elapsedRealtimeNanos()` 包含深度睡眠。起止点用同一时钟，另记 `currentThreadTimeMillis()` 的差值。
- Printer 回调只做耗时不随数据量增长的状态更新；抓栈、签名、序列化、磁盘和上传进入有容量上限的后台队列。
- 把日志前缀当作具体版本的实现细节。遇到孤立的结束日志或连续两次开始日志，丢弃残缺样本，别让后续消息错配。还要处理调试器、重复初始化、Printer 冲突和停止恢复。
- 阈值、采样间隔、最大样本数、页面/交互与配置版本随事件上报。
- 帧体验用 Jetpack `JankStats` 和系统 `FrameMetrics`；系统 ANR 则结合平台诊断和 system trace。`ApplicationExitInfo` 补充的是已经退出的进程，仍存活的 ANR 要另找信号。

## ArgusAPM：完整架构样本与迁移对象

ArgusAPM 是 360 在 2018 年开源的客户端 APM。它把编译期织入、运行时 task（采集任务）、负责多进程汇总的 `ContentProvider`（可在应用启动早期创建、也能承接多进程访问的 Android 组件）、SQLite 批量缓存、云控接口（服务端远程下发采集规则）和上传接口放进一个仓库。模块划分得清楚，适合我们拿来看架构取舍。

公开代码末次提交停在 2019 年，旧发布链使用 Bintray；README 公告明确停止新增免费服务端接入，并称已接入产品可以继续使用。这份公告反映的只是当年的服务状态，旧服务今天是否仍在线、新项目能否拿它当生产依赖，都要另行验证。

Gradle 插件用 AspectJ 或 ASM 插入采集逻辑。运行时 task 生成事件，经 `ContentProvider` 汇总到 `DbCache`，再批量写入 SQLite。宿主通过 `IRuleRequest` 请求规则，通过 `IUpload` 上传数据。

如果换了宿主后一直收不到数据，先核对合并后的 manifest。库的 main manifest 没注册 `ApmProvider`，sample 自己声明了 `exported=false`。它的 manifest 写着 `package="com.argusapm.sample"`，但 Gradle 配置的 `applicationId` 是 `com.apm.application`。`StorageUtils` 用运行时包名拼上 `.apm.storage`，所以示例的 authority 是 `com.apm.application.apm.storage`。换包名或切构建变体后，要拿最终的 `applicationId` 来核对。

<!-- gracker-diagram: ch17-05-06-argus-data-flow -->
![编译织入、Provider汇总与宿主上传](../../assets/diagrams/ch17/ch17-05-06-argus-data-flow.png)

图：宿主声明 Provider，采集任务经缓存写入 SQLite，再由宿主上传。排查事件丢失时，分开检查消息入队、事务提交和服务端确认。

| 旧能力 | 实际来源与口径 | Android 17 处理 |
|---|---|---|
| 启动/页面 | 在 `onCreate` 路径向 decor view（窗口根 View）调用 `post()`、生命周期 AOP 或 Instrumentation hook（替换系统组件创建入口） | 不等于 TTID（Time to Initial Display，初始内容显示时间）或 TTFD（Time to Full Display，完整内容显示时间）；移除隐藏的 Instrumentation hook |
| FPS（Frames Per Second，每秒帧数） | `Choreographer` 回调计数与 frameTime 差值换算；常规存储只留 ≤30 的窗口，Debug 解析另走一路 | 只作线索，改用 JankStats/FrameMetrics |
| 卡顿/Watchdog | 前者用 Printer 安排延迟抓栈，后者向主线程投递 tick，后台等待后检查计数。两者默认阈值都是 4500 ms，调度延迟会改变观测窗口 | 记为 stall（主线程停顿）预警，不能据此认定系统 ANR |
| ANR | 周期扫描 `/data/anr/` | 普通 API 37 App 不可依赖；迁到 ApplicationExitInfo/平台能力 |
| 网络 | OkHttp interceptor 和旧 URLConnection/HttpClient 改写 | 缺 DNS 解析、connect 建连与 TLS 握手耗时；`chain.proceed()` 抛出 `IOException` 时直接重抛，不走末尾记录 |
| 内存/文件/进程 | PSS（Proportional Set Size，按共享页比例分摊的进程内存）快照、目录遍历和 SDK 看到的进程 | 不能据此判定泄漏、存储介质状态或进程存活率 |
| 函数/WebView | 固定签名 ASM；末次代码中 task 未完整注册 | 不能因 class 存在就宣称功能可用 |

构建期的问题集中在插件一侧：旧 Gradle 插件依赖 `AppExtension`、`registerTransform()` 与旧 AGP 内部类型，consumer rules（随 AAR 传给宿主的 R8 规则）还包含无参数 `-dontwarn`、`-dontoptimize` 和宽泛 keep；R8 负责压缩、优化和混淆 Java/Kotlin 字节码。迁移时我们改用按 variant（构建变体） 工作的 Android Components Instrumentation/Artifacts API，并重新验证 Kotlin、协程、lambda、R8、增量构建与插桩失败行为。替换一个类名，离完成迁移还差得远。

运行时应移除对 `ActivityThread.mInstrumentation` 反射、`/data/anr/`、不可重置设备标识、外部存储根目录和全局 WebView JS bridge（JavaScript 与 Java 的调用入口）的依赖。`NetworkInfo` 在 API 29 已弃用，监听网络变化可改用 `ConnectivityManager.NetworkCallback`。动态广播要看具体的 IntentFilter：`targetSdk` 达到 34 后，通常要指定接收器是否导出；`ReceiverManager` 只订阅系统的亮屏和息屏广播，属于例外。

核心 Java 源码里没看到 native 采集实现，但检查 16 KB 内存页兼容性时要看最终安装包。Android 15 起，AOSP 支持 16 KB 页设备。宿主上传库或其他 SDK 只要带入 `.so`（原生共享库），就要检查打包和 ELF 对齐，并在相应环境回归。应用连同所有依赖都只有 Java/Kotlin 代码时，无需为对齐重编原生库。

`ApmProvider.insert()` 返回了 URI，数据就写好了吗？顺着 `DbCache.saveDataToDB()` 往下看，它调用 `Handler.sendMessage()` 后没检查返回值就返回了 `true`。即使 Looper 正在退出、消息没能入队，调用方也可能拿到 URI。要确认数据落盘，还得查 SQLite 事务是否提交。

`DbCache` 每处理一条数据就取消上一次超时消息。距初始化或上次开始处理写库消息已满 15 秒，或列表达到 100 条，就投递写库消息；否则从这次收数起再等 15 秒。队列积压会推迟写入，100 条也不是容量上限。进程在事务提交前退出可能丢数据；如果事务回滚，已从内存列表移除的项也没有自动恢复路径。


上传端也可能丢数据。`DataHelper.readAll(DataHandler)` 按表读取，每次最多取 1000 条。读满时先检查 `onRead()` 的返回值，失败就不把当前表的这批计入删除数。不足 1000 条时却先计数，数据留在各表共用的 `dataMap` 里，可能跟下一张表的满批一起上传。遍历结束后，如果还有数据，最后一次 `onRead()` 的返回值会被忽略，随后仍按各表累计的条数清理。

<!-- gracker-diagram: ch17-05-08-argus-final-batch-ack -->
![满批与末批上传失败的不同删除行为](../../assets/diagrams/ch17/ch17-05-08-argus-final-batch-ack.png)

图：以单表为例。满批先检查回调结果，末批却在收到确认前就计入删除数。

我们把固定源码里的读批和清理方法放进 JDK 21 的 JShell，用内存计数器模拟各表的剩余行数，让 `onRead()` 固定返回 `false`。单表放 1000 条，没调用 `cleanByCount()`；改放 999 条，清理了全部 999 条。再给两张表分别放 999 条和 1000 条，同一次回调收到了两张表的数据，失败后第一张表被清空，第二张表的 1000 条都还在。这个实验验证的是清理分支，没跑 Android SQLite 和真实上传服务。

迁移时先明确哪个进程管理模块表、规则、清理和上传。事件先持久化，只有收到服务端确认（ACK）才推进对应的删除游标。未确认的事件允许重试，服务端按 `event_id` 去重。重试次数或本地保留时间有上限时，还要统计最终丢弃量，不能承诺每条事件都至少送达一次。

网络采集把每次请求的 `OkHttpData` 存在 interceptor 实例字段里，同一实例并发处理请求时可能串写。成功响应有 Body，但 `contentLength()` 返回 0 或负值（例如长度未知）时，旧实现用 `source.request(Long.MAX_VALUE)` 尝试读到结束，可能增加内存占用和等待时间。此时 `costTime` 早已算完，不能拿它当作下载耗时。

迁移时为每个调用单独保存状态。以 OkHttp 4.12.0 的 `EventListener` 为例，可分别记录收到响应头、响应体读取结束、失败和取消的时刻。提前关闭响应体也会触发 `responseBodyEnd()`，这时的字节数可能小于完整资源大小。连接复用时可能没有 DNS 和建连事件，重试时同一阶段又可能出现多次。回调里只记必要字段，别修改事件参数、加外部锁、做同步 I/O 或再次调用客户端，也不要让异常抛出回调。


存量项目按下面顺序退出：

1. 冻结旧事件、开关、表、看板和 R8 规则。
2. 移除构建插件。
3. 在上传适配层补齐 schema 版本、`event_id`、`session_id`、`trace_id`、进程实例与时钟域，记录每个字段的语义和单位。
4. 按模块做旧、新 collector 对照；同一 Looper 的 Printer 等独占入口先统一分发，或按设备/时段互斥比较，避免两个 SDK 同时抢槽位。
5. 我们建议给 ArgusAPM 留两个发布周期。停用旧采集后，确认新指标连续两个周期稳定、旧库积压数据已处理，再删除旧 AAR、Provider、权限、数据库和服务端 schema。

旧版 README 没有提供 `targetSdk 37`、API 37 与当前 AGP 组合下的完整验证。插件不能直接用，不等于所有运行时模块在 Android 17 上都会崩溃。要保留哪个模块，就用宿主的构建配置单独测它。

## AndroidGodEye：浏览器看板式调试平台

AndroidGodEye 分成 Core、Debug Monitor 和 Toolbox 三层：Core 生成性能数据，Debug Monitor 在浏览器展示，Toolbox 提供 LeakCanary、xCrash、OkHttp 等组合入口。其 README 列出的范围很广，包括 CPU、Battery、FPS、PSS、Heap（堆内存）、RAM（物理内存）、流量、卡顿、启动、线程 dump、页面耗时、Java/native Crash、ANR、方法耗时、APK（应用安装包） 体积、图片与 View 检查。

这套设计里值得借鉴的，是“采集能力与查看方式分离”：

- Debug 调试包可以保留高密度实时曲线、线程列表与网络正文。
- Release 生产包只保留经过预算和脱敏的事件，不携带浏览器面板或调试入口。
- 每个 monitor 单独声明采样周期、线程、权限、缓存上限和停用动作。

固定版本仍使用 AGP 3.2.1，`compileSdk` 与 `targetSdk` 都是 29，发布脚本还指向 JCenter。JFrog 已将 JCenter 的依赖下载请求重定向到 Maven Central。复现时先检查旧坐标能否解析，再做构建迁移、依赖升级、manifest 审核和模块级回归。

如果团队喜欢 AndroidGodEye 的浏览器看板，我们可以复用它的信息架构：保留“模块列表—实时曲线—单次事件详情”的交互，再用自己的事件协议和采集器供数，这样就不会把旧运行时依赖一起带进 Release 包。固定 `GodEyeMonitorServer` 用 HTTP 和 `/refresh` WebSocket 向浏览器发送数据；“在浏览器查看”只描述查看方式，本机限定与生产认证都要另行确认。复用 UI 时还要限制调试服务的开启范围、网络可达性与字段内容。

<!-- gracker-diagram: ch17-05-10-godeye-data-ui -->
![采集模块、观察者与浏览器看板](../../assets/diagrams/ch17/ch17-05-10-godeye-data-ui.png)

图：Core 产生数据，调试 Monitor 通过观察者接收事件。浏览器通过 HTTP 加载页面，通过 WebSocket 接收更新。

## Collie：轻量实现里的指标陷阱

Collie 的代码量不大，很适合我们学习“一个轻量监控库如何拼出第一批信号”；也正因为实现写得直接，几种常见误差在源码里一目了然。

### Looper 卡顿与 ANR 判定的来源

`LooperMonitor` 调用 `Looper.setMessageLogging()` 安装 `Printer`，用日志开头的 `>` 和 `<` 区分分发的开始和结束。它尝试反射读取 `Looper.mLogging`，把日志转给原 Printer。队列空闲且距上次检查至少 60 秒时，它才检查自己的 Printer 是否还在；如果还在，就直接返回。主线程一直忙，检查就可能一直等不到机会。这里有两个工程约束：

- 一个 Looper 只有一个 message logging Printer。多个监控 SDK 都想接管它时，安装顺序和恢复逻辑会影响数据，甚至导致某一方失去回调。
- 一次主线程 message 很慢，只能解释一部分卡顿；一帧完整的 CPU/GPU 时长、系统对 ANR 的正式判定，都在这个信号之外。

dispatch 开始时，Collie 把 `invalid` 设为 `false`，往 `FpsThread` 的无界队列放一个任务。等 `FpsThread` 取到任务，才清掉 `mANRHandler` 上还没执行的回调和消息，再调用 `postDelayed()`，让共用后台线程在 5000 ms 后执行检查。dispatch 结束时，Collie 又把 `invalid` 设为 `true`。

下一次分发还会复用同一个延时任务，改写标志和 Activity 弱引用。如果 `FpsThread` 积压，旧回调可能赶在取消前运行，看到的却是下一条消息的状态。回调只检查弱引用和标志，既不核对消息，也不重算耗时。排队延迟和跨线程状态可见性都可能影响结果，不能把回调数当作单条消息超过 5 秒的次数。

<!-- gracker-diagram: ch17-05-11-collie-stall-two-queues -->
![5000ms从何时开始计时](../../assets/diagrams/ch17/ch17-05-11-collie-stall-two-queues.png)

图：要查预警为什么来晚了，分别记下 dispatch 开始、`FpsThread` 调用 `postDelayed()` 和延时回调执行的时刻。5000 ms 从第二个时刻算起。

系统 ANR 有输入分发、无焦点窗口、广播接收器、Service、ContentProvider 等多种类型。超时阈值随类型而异，厂商也可能调整。Collie 的 `onANRAppear` 本身没有抓栈，需要现场时得另加限频采样。我们把这个事件记为 `main_dispatch_stall`，把 `system_anr` 留给系统判定。

### FPS 计算的 60 Hz 假设

`FpsTracker` 统计的是 Looper 消息。`dispatchEnd()` 把耗时交给 `FpsThread`，快慢消息都经过这个队列。耗时不超过 16 ms 时，它直接累加一次计数和 16 ms；超过 16 ms 时，它再把任务交给 Handler。后一条路径只有在 Activity 非空时才累加，累计超过 3 条才通知已注册的监听器，超过 60 条才在这条路径上重置。暂停跟踪也会清空计数。

回调里的掉帧数按 `max(1, cost / 16 - 1)` 估算，平均 FPS 用累计消息数和累计耗时换算，上限为 60。即使是与绘制无关的 17 ms 消息，只要触发回调，也会被算成至少掉了一帧。调试面板要等估算掉帧数大于 1 才更新，标成「1s平均fps」的值也没有固定的一秒窗口。换到 90/120 Hz 或动态刷新率设备上，16 ms 这个假设更不成立。

`resumeTrack()` 在 API 28 及以下尝试反射访问 `Choreographer.mLock`、`mCallbackQueues` 和 `addCallbackLocked()`，实际只往 input 队列加回调设置 `mInDoFrame`，没有输出三个阶段各自的耗时。方法没取到，标志可能一直为 `false`；如果连 `mCallbackQueues` 都没取到，随后直接按下标访问还可能抛出空指针异常。API 29 起跳过这段反射，Looper 监听仍然注册。

要看页面慢帧，我们优先用 `JankStats`，再补上页面和交互状态。它在 API 24 起使用 `FrameMetrics`，更低版本用 `OnPreDrawListener`。`FrameData` 会复用，回调返回前就要复制需要的字段。API 31 起，`FrameDataApi31.frameOverrunNanos` 为正表示超出预算，为负表示还有余量。

直接接 `Window.OnFrameMetricsAvailableListener` 时，也要在回调内复制 `FrameMetrics`，把聚合移到后台。`dropCountSinceLastInvocation` 统计的是两次回调之间丢掉的**报告数**，不能加到掉帧数里。`getMetric()` 返回 `-1` 表示该指标不可用，别把它当耗时参与计算。


### 启动、流量与泄漏的指标命名

Collie README 原文写的是 `ContentProvier+onwindforcus`，指的是 Provider 和窗口获得焦点。但在 `bfdc6782` 的库清单和源码里都找不到对应的采集 Provider。宿主要调用 `Collie.instance.init()`，启用启动跟踪后，`LauncherTracker` 结合进程启动时间、透明 View 的 `onDraw()` 和 window focus 估算启动或页面可见耗时。

这三个时间点都能辅助调试，离系统定义的 TTID 或 TTFD 还差一层：

- View 的 `onDraw()` 只说明该 View 进入绘制，未证明这一帧已经提交并显示。
- window focus 可能受启动窗口、权限弹窗、多窗口和焦点切换影响。
- TTFD 需要应用在主要内容绘制完成、页面可交互时调用 `reportFullyDrawn()`。不调用就没有 TTFD；早于系统认定的首帧调用，TTFD 会与 TTID 相同。排查两者为何相同时，先对照 Logcat 的 `Displayed`、`Fully drawn` 和应用的调用位置。

在 Android 17 的常规进程启动路径中，`ActivityThread` 先安装分配给本进程的 Provider，再调用 `Application.onCreate()`。不要依赖多个 Provider 的默认初始化顺序。Jetpack App Startup 让多个初始化任务共用 `InitializationProvider`，用 `dependencies()` 声明依赖；不必随进程启动的采集器可以延后初始化，减少冷启动开销。


流量模块只读 `TrafficStats.getUidRxBytes(Process.myUid())`。这个值是设备开机以来该 UID 跨网络接口收到的网络层字节数，不含发送量，也不区分 URL 和网络阶段。API 24 起只能查调用方自己的 UID，查其他 UID 会返回 `UNSUPPORTED`（`-1`）。Collie 没检查这个返回值，但即使每次读数都有效，页面流量也会算错。

<!-- gracker-diagram: ch17-05-14-collie-rx-counter -->
![共享基线与重复累计](../../assets/diagrams/ch17/ch17-05-14-collie-rx-counter.png)

图：创建 Activity 时才重置全局基线。每次 pause 都把当前读数减去基线后累加，resume 却不更新基线。让同一页面连续暂停两次，第一次的增量就会再算一遍；创建另一个页面还会覆盖这个基线。

更严重的是，`statsMap` 用 Activity 作强引用键，`TrafficStatsItem` 也保存 Activity；destroy 时只通知 listener，没有移除 map 项。启用这条路径会保留已销毁页面，进而污染它自己的泄漏提示。现代实现应及时释放生命周期引用，并以独立网络事件的 route、字节数、时间与页面上下文做关联。

泄漏模块把已销毁的 Activity 作为弱键放入 `WeakHashMap`。退到后台后，它分别安排延时 1 秒和 10 秒的任务。每个任务都分配一个 4 MiB 的字节数组，每隔 1024 字节写一次，再请求 GC。第二个任务会先确认应用仍在后台，请求 GC 后等 100 ms，调用 `System.runFinalization()`，再统计仍能访问的弱键。第一个任务不复查后台状态，两个任务的执行时刻也都会受排队影响。

弱键未被清除只是候选线索，既说明不了 GC 已完成，也给不出泄漏引用链；流量模块留下的强引用还会让候选持续存在。生产诊断应按环境选受控 heap dump 或 LeakCanary 的可达性分析，并把主动分配/GC 造成的扰动计入成本。


最后我们看线程与停止逻辑。Collie 还用没有容量上限的 `LinkedBlockingQueue` 转交部分事件：消费速度跟不上生产速度时队列持续积压，流量高峰就这样被转成内存增长——backpressure（消费跟不上生产的背压）没有处理。这个实现适合拿来教学，原样复制到生产 SDK 就危险了。

`FpsThread` 在 `while(true)` 中消费任务，捕获 `Exception` 后继续，连 interrupt 也不会让它退出。`FpsTracker.destroy()` 清空单例引用并释放 Looper 监听。`Collie.stop()` 只注销中心生命周期回调并请求共享 HandlerThread 安全退出，没有逐个调用 tracker 的 `destroy()`，也没有终止 `FpsThread`。停用后要查线程列表，还要检查 `TrafficStatsTracker` 这类直接向 Application 注册的回调是否仍在收事件。


## Rabbit：运行时工具与构建期检查的分工

Rabbit 的 README 一口气列出启动测速、FPS、敏感函数扫描、慢函数插桩、网络查看、内存、Java Crash、APK 分析、自定义 UI 和上报。对内部测试包来说，一套入口集中展示这些信息很方便；但站在 Release 包的角度，它们分属三类不同的生命周期：

| 类别 | 典型能力 | 合适的运行位置 |
|---|---|---|
| 运行时低成本信号 | 页面、内存概览、经过脱敏的网络耗时 | Release 可采样开启 |
| 现场诊断 | 网络正文、浮窗、调用栈、详细方法耗时 | Debug、dogfood（员工内部使用）或定向灰度（只向小范围设备开启） |
| 构建产物检查 | 大图、重复文件、APK 组成、SO 体积 | CI 或离线任务 |


Rabbit 的 Gradle 插件调用 `registerTransform()`，依赖 `com.android.build.api.transform.*`，还引用了 AGP 内部的 `VariantScope`。Transform API 在 AGP 7.2 弃用，8.0 移除，旧插件不能原样用于 AGP 8.0 及以上的工程。

能逐类修改字节码时，优先用 `variant.instrumentation` 和 `AsmClassVisitorFactory`。AGP 7.2 起，直接挂在 `Component` 上的 `transformClassesWith` 和 `setAsmFramesComputationMode` 也已弃用。库模块只能插桩本项目的类，应用和测试可以把依赖也包括进来。确实需要一次分析全部类时，再用 AGP 7.4 引入的 `Artifacts.forScope()` 选择 `ScopedArtifacts` 的范围。全量处理的构建成本更高，建议让各构建类型按需开启。迁完还要验证：

- 插桩范围是当前 module、整个 project，还是包含外部依赖。
- 增量构建、configuration cache（复用 Gradle 配置阶段结果的缓存）和并行构建是否稳定。
- R8 前后类名、方法签名与 mapping（混淆前后名称对照表）的关联是否正确。
- Kotlin、协程、Compose 生成代码及 desugaring（改写为低版本可运行字节码）后的结构是否符合假设。


Rabbit 公共 README 对 Crash 的承诺是 Java 异常捕获。仓库里虽然出现了 native 和 JVMTI（Java Virtual Machine Tool Interface，虚拟机调试与分析接口）module，这离“已具备生产级 native crash 与线上 JVMTI 能力”还很远；每个 module 都要单独检查 ABI（Application Binary Interface，原生二进制接口）、API 下限、崩溃信号处理链、符号化（把崩溃地址还原为函数名）和 Android 17 行为。

Java 路径本身也要先修：`RabbitExceptionMonitor` 安装全局 handler 后，处理时先 sleep 1 秒并同步保存，只在主线程异常时再 sleep 1.5 秒、调用原 handler；后台线程异常没有继续交还。`close()` 只把 `isOpen` 设为 false，没有恢复 handler，此后 handler 会提前 return。迁移时要把原有崩溃处理链完整交还，异常路径的 Toast 等待可以去掉。

<!-- gracker-diagram: ch17-05-19-rabbit-crash-delegation -->
![异常捕获与默认处理链](../../assets/diagrams/ch17/ch17-05-19-rabbit-crash-delegation.png)

图：分别在主线程、后台线程和关闭监控后检查原 handler 是否收到异常。这个差异还会影响 Android 17 的 OOM 采集：自定义 handler 如果截断默认处理链，系统的 OOM 触发器就无法工作。

## 横向对比

| 工具 | 值得学习的部分 | 不应直接沿用的部分 | 适合的处理方式 |
|---|---|---|---|
| AndroidGodEye | Core / Monitor / Toolbox 分层，浏览器实时看板 | 旧构建链和未经 API 37 复测的全量模块 | 借鉴模块边界与调试 UI |
| Collie | 少量代码组合 Looper、生命周期、内存与流量信号 | 60 Hz 假设、私有反射、主动 GC、无界队列、近似指标命名 | 阅读源码并重写采集器 |
| Rabbit | 研发工具的统一入口，运行时与 APK 检查的组合方式 | Transform 插件、AGP 内部 API、Release 中的高风险诊断能力 | 把运行时、调试和 CI 模块分拆 |
| Matrix | 多个 Canary 共享插件框架与上报接口 | Trace Gradle 插件对旧 Transform API 的依赖 | 模块级评估，现代 AGP 下先解决插件兼容性 |

这张表表达的是复用层级。我们把复用由浅到深排一下：复制概念的风险较低，复制源码需要测试，直接接旧二进制则必须有与当前构建链、目标系统和业务流量匹配的验证报告。


## Matrix、轻量方案、官方 SDK、商业平台的分工

Matrix 上游 README 把自己描述为微信使用的 **plugin style、non-invasive APM system**——以插件组织、尽量少改业务代码的 APM。放到 Android 工程里看，它更接近一个客户端专项采集框架：Trace Canary、Resource Canary、IO Canary、SQLiteLint、Battery Canary 这些模块共享一套插件组织方式；Canary 是 Matrix 给单项检测模块起的名字。

这里的 “non-invasive” 指接入时少改业务代码。每个 Canary 是否用到 Hook（拦截并转接原调用）或字节码插桩，运行时增加多少开销，仍要分开查。

看 `MatrixTraceInjection.inject()` 的调用顺序：先注册 `MatrixTraceTransform`，再在 `afterEvaluate` 中检查 `extension.isEnable`。因此只关 Trace 开关，绕不开前面的 `registerTransform()`。v2.1.0 和 `3b8293bd` 这两份源码都有这一步。README 声明支持 AGP 3.5.0、4.0.0 和 4.1.0；示例工程用 AGP 7.2.2，我们还没成功运行过它。示例的构建配置不能证明插件兼容 AGP 8.0。

不启用 Trace 插件时，Resource Canary、IO Canary 这些运行时模块可以分别评估；但“绕开 Gradle 插件”离“整个 Matrix 组合已兼容 Android 17”还差得远。我们要按 artifact（可单独依赖或发布的构建制品）、初始化路径和设备组合出具测试结果。


四类方案的分工如下：

| 方案 | 主要价值 | 团队需要自建的部分 | 适用条件 |
|---|---|---|---|
| 轻量自研或参考 Collie | 代码少，能快速验证少数信号 | schema、采样、缓存、重试、归因、隐私、后台服务 | 指标少且有人长期维护 SDK |
| Matrix、KOOM 等专项框架 | 内存、I/O、Trace 等专项经验较多 | 现代构建适配、服务端、发布验证 | 已明确要解决某类专项问题 |
| 官方系统 API 与 Jetpack | 系统语义清晰，版本边界可查 | 聚合、看板、告警、低版本回退 | 希望先建立可持续的基础指标 |
| Measure、Firebase、Sentry 等平台 | 按产品和部署方式核对会话、存储、查询、告警和协作能力 | 成本、数据控制、供应商迁移方案 | 团队已经需要平台服务 |

选型时我们要先明确：谁负责采集、谁负责事件协议、谁负责本地存储、谁负责上传、谁负责数据删除。功能列表长得相似，各项职责的成熟度未必相同。

## Android 版本与 APM 能力演进

平台实现固定到 AOSP（Android Open Source Project，Android 开源项目） `android-17.0.0_r1`，公开契约以官方 API 37 reference（官方 API 参考） 为准。版本表只记录与 APM 直接相关、能从公开 API 验证的变化。`ProcessLifecycleOwner`、`JankStats` 这些 Jetpack 库随依赖版本发布，写成某个 Android 系统版本“新增”的平台 API 是一种误写，我们要把它们和平台 API 分开。

| Android 版本 | API Level | 公开能力 | 使用边界 |
|---|---:|---|---|
| Android 4.1 | 16 | `Choreographer` 与 `FrameCallback` | 跟随 vsync（屏幕垂直同步节拍）接收回调；这里只用 `frameTimeNanos` 观察帧起始时间，不能据此判断何时完成显示 |
| Android 7 | 24 | `FrameMetrics`、`Window.OnFrameMetricsAvailableListener` | 按 Window 提供帧时长；回调对象会复用，处理慢会丢报告 |
| Android 11 | 30 | `ApplicationExitInfo`、`getHistoricalProcessExitReasons()` | 能补进程退出原因；ANR trace 是尽力提供，可能为 `null` |
| Android 12 | 31 | `FrameMetrics.DEADLINE` 给出系统分配给应用的帧预算 | `JankStats` 可给出带正负号的 `frameOverrunNanos`，仍需业务状态辅助归因 |
| Android 15 | 35 | `ProfilingManager.requestProfiling()`；`ApplicationStartInfo` | profiling 有频率限制且不保证执行；启动信息提供冷/温/热类型和系统时间点 |
| Android 16 | 36 | `addProfilingTriggers()`；`APP_FULLY_DRAWN`、`ANR` | 两者都请求正在运行的 system trace 快照。前者在冷启动调用 `reportFullyDrawn()` 后触发，后者在系统确认 ANR 后触发，不代表进程已被杀 |
| Android 16 minor SDK 36.1 | 36.1 | running trace 请求及 force-stop、recents、Task Manager kill 触发器 | 用 `SDK_INT_FULL` 判断次版本，普通 `SDK_INT` 仍是 36 |
| Android 17 | 37 | `COLD_START`、`OOM`、`ANOMALY`、`APP_COMPAT`、excessive CPU kill；ANR warning 与 `ApplicationExitInfo.AnrInfo` | 产物按触发器变化，ANR warning 也是尽力回调，不能代替退出记录 |


先说启动。API 35 起，`ActivityManager.getHistoricalProcessStartReasons()` 可能返回仍在启动中的记录。先看 `getStartupState()`，到 `STARTUP_STATE_FIRST_FRAME_DRAWN` 才能指望 `getStartType()` 已填好。`getStartupTimestamps()` 里的时间戳按纳秒记录，缺少 `START_TIMESTAMP_FULLY_DRAWN` 时不要把 TTFD 填成 0。官方还提醒，Android 16（API 36）及以下的 Service 启动记录中，`START_TIMESTAMP_LAUNCH` 可能不准。

下面的触发器名称省略了 `ProfilingTrigger.TRIGGER_TYPE_` 前缀。Android 17 上，触发时机决定了能拿到什么：

- `COLD_START` 在系统确认 `ApplicationStartInfo.START_TYPE_COLD` 后尽早开始，但实际采集仍可能延迟；返回新启动的 system trace 与 stack sampling。持续到 `reportFullyDrawn()`，未调用时默认持续 5 秒，这个时长受系统配置控制；缓冲区满后丢弃后来的事件。
- `OOM` 对应 `OutOfMemoryError`，产物是 Java heap dump。自定义 `UncaughtExceptionHandler` 必须继续调用默认 handler，否则不能使用这个触发器。应用仍可主动请求堆转储，但请求同样可能被限频。
- `KILL_EXCESSIVE_CPU_USAGE` 返回正在运行的 system trace 快照。
- `ANOMALY` 与 `APP_COMPAT` 的产物随异常类型变化，可从 `ProfilingResult.getTag()` 取补充信息，别一律当作 Perfetto 文件解析。同一 UID 下有多个包注册 `ANOMALY` 时，部分异常可能没有产物。


收到 ANR 预警后，怎么查进程后来是否因为这次 ANR 退出？

1. API 37 起，用 `ActivityManager.registerAnrWarningListener()` 注册监听器，执行器避开主线程。系统只在接近超时时尽力通知，回调可能来不及执行。收到时保留进程上下文，以及 `AnrWarningResult` 的 `getAnrType()` 和 `getAnrId()`。停用时用原监听器调用 `unregisterAnrWarningListener()`。
2. 进程退出后，用 `getHistoricalProcessExitReasons()` 查最近的退出记录。先检查 `getReason() == ApplicationExitInfo.REASON_ANR`，再取 `getAnrInfo()` 并判空。其他退出原因不会填这个对象。
3. 在对应的进程记录里，同时比对 `AnrInfo` 的 `getAnrType()` 和 `getAnrId()`。系统只保证 ID 在同一 ANR 类型内唯一。只按 ID 关联，可能把两种 ANR 的现场拼在一起。

<!-- gracker-diagram: ch17-05-24-anr-warning-correlation -->
![预警、系统ANR与退出记录关联](../../assets/diagrams/ch17/ch17-05-24-anr-warning-correlation.png)

图：只在同一 ANR 类型下比较 ID。预警之后进程可能恢复，也可能还没退出；退出历史只保留最近的记录。没匹配上时，保留预警，不能据此判定「没有发生 ANR」。

`SDK_INT` 只记录大版本，36 和 36.1 读到的都是 36。用 API 37 SDK 编译时，判断设备是否至少为 36.1，可写成 `Build.VERSION.SDK_INT >= 36 && Build.VERSION.SDK_INT_FULL >= Build.VERSION_CODES_FULL.BAKLAVA_1`。前半句不能省，`SDK_INT_FULL` 到 API 36 才引入。

这些新 API 给轻量 APM 增加了更可靠的系统信号，低版本方案仍然要留：`minSdk 26` 的应用仍要同时维护 API 26-29、30-34、35、36、36.1 和 37 的分层路径。


## 轻量方案和商业平台的切换点

| 当前需求 | 更合适的方向 | 判断依据 |
|---|---|---|
| 少量研发人员查看本地现场 | 内部 debug 面板，参考 AndroidGodEye / Rabbit 的 UI | 不需要建设组织级存储与告警 |
| 只缺启动、慢帧、主线程 stall、Crash 基础指标 | 官方 API + 小型自研采集层 | 信号范围有限，团队能维护协议和服务端 |
| 已经需要 session、跨信号关联、告警、权限和版本对比 | 平台型方案 | 工作重点从采集转向检索与协作 |
| 需要深挖内存、I/O 或启动 trace | 专项框架或按需 profiling | 重样本需要独立预算和分析工具 |
| 私有化、删除请求和迁移成本是硬条件 | 先定义内部事件协议，再评估平台 | 数据所有权比客户端功能数量更重要 |

只看 DAU（Daily Active Users，日活跃用户数）和团队人数，估不出要存多少数据。假设一天有一万名用户，每次会话产生数百个网络 span（有起止时间的请求记录），数据量就可能超过百万 DAU、只按低比例采集 Crash 的系统。

先用 `会话数 × 每会话事件数 × 保留比例 × 平均事件字节数` 估算同一时间段内的事件数据量，再另算附件、索引、副本和保留期。按 session 抽样与按 event 抽样的统计单位要分别记录。是否换平台，还要看事件率、查询延迟、告警责任和合规要求。


## 使用建议

存量项目接入旧库前，我们至少完成以下检查：

- 用目标版本的 AGP、Gradle、JDK、Kotlin 和 R8 构建，configuration cache 的开关设置与目标工程保持一致。
- 在 Android 8、11、15、16、17 以及主要厂商 ROM（厂商定制系统） 上运行核心用例。
- 检查 library manifest 合并结果，包括权限、Provider、Receiver、Service 和 `exported` 属性。
- 测量空闲、正常交互、异常高峰三种场景的 CPU、内存、线程、I/O、网络与包体增量。
- 验证多进程去重、session 划分、离线缓存上限、失败重试和卸载后数据处理。
- 对 URL、header、query、网络正文、文件路径、用户名、账号和设备标识做采集前脱敏。
- 演练远程停用、配置回滚和 SDK 移除，确认关闭后不会留下线程、回调或磁盘任务。

旧项目拿不出现代验证报告时，我们的默认动作是阅读和移植需要的设计，而不是把所有 artifact 一次接入。

## 从这些项目提炼最小 APM SDK

一个能进入生产环境的最小 APM SDK，可以只覆盖少量信号，但每个信号都要有稳定语义：

| 信号 | 推荐采集入口 | 最小输出 | 容易写错的地方 |
|---|---|---|---|
| 启动 | API 35+ <code>Application<wbr>Start<wbr>Info</code>；低版本自定义节点；应用调用 <code>report<wbr>Fully<wbr>Drawn(<wbr>)</code> | start type、TTID/TTFD、自定义阶段 | 把 window focus 当成 TTFD |
| 慢帧 | <code>Jank<wbr>Stats</code>；必要时直接用 <code>Frame<wbr>Metrics</code> | 帧时长、overrun、Window、UI state | 固定按 16 ms 和 60 Hz 计算 |
| <span style="white-space:nowrap">主线程</span><br>stall | Looper dispatch 计时 + 限频抓栈 | dispatch 耗时、栈签名、页面 | 把 SDK 阈值事件命名为系统 ANR |
| 内存 | <code>Debug.<wbr>Memory<wbr>Info</code>、Runtime / native heap、RSS（Resident Set Size，当前驻留物理内存） | 单位明确的 PSS/RSS/heap 与进程名 | 混用 kB、KiB、MB，或主动 GC 扰动样本 |
| 网络 | OkHttp <code>Event<wbr>Listener</code> + interceptor，或统一网络层 | route pattern（归一化接口路径）、方法、阶段耗时、状态与错误类 | 上传完整 URL、token、请求或响应正文 |
| Crash<br><span style="white-space:nowrap">退出</span> | Java handler、native crash 组件、API 30+ <code>Application<wbr>Exit<wbr>Info</code> | 栈、native signal / 退出 reason、进程、版本 | 只依赖 handler，遗漏 LMK（Low Memory Killer，系统因内存压力结束进程）、force-stop 和 native crash |
| <span style="white-space:nowrap">重样本</span> | API 35+ <code>Profiling<wbr>Manager</code> 或受控 Perfetto | artifact 类型、触发原因、tag、符号信息 | 假设请求必定执行，或在低版本调用新 API |

`ApplicationExitInfo` 常在下次启动读取；同一应用的主进程仍活着时，也可查询已退出的其他进程。判断死因要看 `getReason()`。进程发生 ANR 后恢复，后来因别的原因退出，`getTraceInputStream()` 仍可能带有先前的 ANR trace。反过来，trace 也可能被覆盖而返回 `null`。API 31 起，原生崩溃还可能返回 protobuf 格式的 tombstone，不能一律按 Java 栈文本读取。采集端要允许只有事件、没有附件。

图中的 TTL（Time To Live，有效期）指本地记录的保留时长，存储层据此清理过期记录。

<!-- gracker-diagram: ch17-05-27-minimal-sdk-data-flow -->
![最小SDK的线程与持久化职责](../../assets/diagrams/ch17/ch17-05-27-minimal-sdk-data-flow.png)

图：建议主线程只创建小对象，尝试写入有界队列，队列满时按模块策略丢弃或聚合，不等空位。后台负责标准化和持久化。Crash 时不能指望队列排空，走单独的紧急路径，直接写一份尺寸受控、可校验的最小记录。

### 统一事件协议

把 AndroidGodEye、Collie 和 Rabbit 的数据接到同一个看板前，我们先约定上报协议。下面节选一条示意事件，假设按会话抽样，字段值不代表实测结果：

```json
{
  "schema_version": 3,
  "event_id": "018f7d7e-6a39-7f42-a3d1-78d39f0e9c31",
  "session_id": "s_7c2f",
  "process": {
    "name": "com.example.app",
    "instance_id": "p_b641"
  },
  "app": {
    "version_name": "8.4.0",
    "version_code": 840012,
    "build_id": "release-840012"
  },
  "device": {
    "api_level": 37,
    "abi": "arm64-v8a"
  },
  "signal": {
    "type": "frame",
    "duration_ns": 27800000,
    "overrun_ns": 11100000,
    "window": "HomeActivity",
    "ui_state": "feed_scroll"
  },
  "time": {
    "wall_ms": 1784973600123,
    "elapsed_realtime_ns": 983402100000
  },
  "config_version": 42,
  "sample_rate": 0.01
}
```

计算时长用单调时钟，跨设备检索用可能被校时的墙上时钟。`elapsed_realtime_ns` 只能在同一设备的同一次开机期间比较，关联时要能区分设备、开机周期和进程实例。完整事件还应标明采样单位，单看 `sample_rate` 区分不了按会话抽样和按事件抽样。

通用 attributes（可扩展属性集合）也要执行字段级白名单。不要把原始 URL、用户输入或账号直接塞进去。比如统计接口耗时，可以只留归一化的路由，不收集查询参数的值。


## 轻量 APM 的线程模型

轻量方案同样需要一个线程模型：我们要把生产速度、消费速度和进程退出时的行为规定清楚，只开一个后台线程只能解决其中一部分：

- 帧、Looper 和生命周期回调只写小型事件；回调里不做 JSON、压缩、DNS、文件写入或复杂栈处理。
- 队列必须有上限，ANR 预警和普通性能样本分优先级处理；Crash 的紧急写入不排在普通样本后面。
- CPU 和内存采样使用固定节奏，但应用退到后台、进入省电状态或出现热限制时要降频。
- 本地文件采用可恢复的分段或事务写入，单文件、总目录和保留时间都有上限。
- 上传任务使用 exponential backoff（重试间隔指数拉长的退避）和 jitter（随机抖动），避免大量设备在配置更新后同时请求。
- 各进程分别生成实例 ID（示例中的 `process.instance_id`），由服务端按 session 和时间关联；PID（重启后可能复用的进程号）本身只能作辅助。

Collie 的无界队列提醒我们：把工作移出主线程只解决了调用延迟，背压要另外处理。队列上限、丢弃计数和配置版本也要作为 SDK 自身健康指标上报。


## 线上开关设计

设计线上开关时，我们至少要留出四层控制：

- **总开关**：紧急停止所有非必要采集和上传。
- **模块开关**：启动、帧、网络、内存、Crash、ANR 与 profiling 分开控制。
- **采样规则**：按 stable hash（同输入同输出的哈希）选择用户或设备，再叠加版本、页面、异常类型和时间窗口。
- **预算限制**：约束单位时间事件数、附件字节数、CPU 时间、磁盘占用和单次上传大小。

远程配置也要设 TTL，并准备好本地默认值。配置发布版本号要递增（回滚旧内容也发布新版本），下发时要有签名或采用可信传输。客户端事件必须携带生效的 `config_version`、采样单位与 `sample_rate`，否则服务端解释不了版本之间的数量变化。

对 Crash 和 Android 17 的 ANR warning 来说，等回调到来再去读复杂远程配置就晚了：关键阈值和脱敏规则要提前解析成内存快照（只读配置），异常路径只读这份快照。


## AndroidGodEye、Collie、Rabbit 各自更适合借什么

- **AndroidGodEye**：借 Core、调试 Monitor 与 Toolbox 的分层，以及浏览器看板的信息组织。
- **Collie**：借“用少量公开入口快速验证信号”的思路，同时把 60 Hz 假设、私有反射、主动 GC 和无界队列列为反例。
- **Rabbit**：借研发工具统一入口，但把构建检查、Debug 诊断和 Release 采集拆成不同 artifact 与构建变体。
- **Matrix**：借多个专项 Canary 的组织方式；对每个 module 单独做版本、开销与构建审计。

大图、重复资源、APK 组成、SO 体积和敏感 API 扫描属于构建产物分析。把这些任务继续塞进运行时 SDK 会增加包体和维护成本，我们把它们放到 CI 或独立离线工具中。

## 从旧开源工具迁移到官方 SDK / 平台的 checklist（检查清单）

迁移时我们优先保持事件语义连续。只有彼此兼容的入口才在有限窗口内同时运行；独占入口用统一分发或互斥样本对照：

1. 导出现有事件、枚举、单位、采样规则与看板查询。
2. 定义内部 schema，并记录每个旧字段的来源和误差。
3. 按启动、帧、stall、网络、Crash、内存、重样本拆分采集模块。
4. 为每个模块选择官方 API、重写采集器或平台 SDK，并写明版本下限。
5. 对兼容入口在小流量设备双写，用统一 session、时钟和采样单位比较分布；互斥采集则固定设备与场景、按分组比较，避免覆盖 logger 或重复触发重样本。
6. 迁移告警阈值、符号表、权限、删除流程和数据保留策略。
7. 停用旧采集后至少观察一个完整发布周期，再移除依赖与 manifest 项。前面提到的 ArgusAPM 还涉及多表清理和积压数据，我们建议留两个周期。


迁移映射可以从这张表开始：

| 旧能力 | 优先目标 | 验证重点 |
|---|---|---|
| 固定 16 ms 的 FPS / 掉帧 | `JankStats`、`FrameMetrics` | 可变刷新率、Window 切换、回调丢失 |
| window focus 启动耗时 | `ApplicationStartInfo`、TTID、`reportFullyDrawn()` | 冷/温/热分类，TTID 与 TTFD 分离 |
| 5 秒 Looper “ANR” | `main_dispatch_stall` + `ApplicationExitInfo`；API 37 补 ANR warning | 区分预警、SDK stall 与系统 ANR |
| UID RX 流量 | 网络层 interceptor；必要时保留独立 UID 总量 | 修复旧基线与生命周期引用；区分 payload 字节、UID 计数、缓存与重试 |
| WeakHashMap 泄漏提示 | LeakCanary 或受控 heap dump | 只在合适环境抓重样本，避免主动 GC 常驻 |
| 旧 Transform 插桩 | Instrumentation API / `ScopedArtifacts` | 插桩范围、增量构建、R8 与 mapping |
| 手工 Perfetto 抓取 | API 35+ 可用 `ProfilingManager`，低版本按设备选择系统跟踪工具 | 请求可能被限频或拒绝，附件类型需显式记录 |

如果一直没收到 profiling 文件，我们先按采集方式排查：

- **主动请求（API 35 起）**：官方建议大多数场景优先用 AndroidX 封装。直接调用 `requestProfiling()` 时，监听器和执行器要成对提供，可以随请求传入，也可以提前全局注册。两处都没提供会抛出 `IllegalArgumentException`。单进程采样针对发起请求的进程。采集可能延迟启动，连续采样可提前请求，在目标区间结束时用 `CancellationSignal` 停止。
- **系统触发（API 36 起）**：先用 `registerForAllProfilingResults()` 注册全局监听器，再用 `addProfilingTriggers()` 订阅。单次请求的监听器收不到系统触发的结果。再次注册同一种类型会替换旧配置。公开文档要求同一批列表中不能有重复或无效类型，否则请求会被忽略。提交前先去重，别依赖具体实现替你挑一项。API 37 新增的类型还受设备功能开关影响，构造 `ProfilingTrigger.Builder` 时要处理无效类型引起的 `IllegalArgumentException`。
- **请求正在运行的 trace（36.1 起）**：先订阅 `TRIGGER_TYPE_APP_REQUEST_RUNNING_TRACE`，再调用 `requestRunningSystemTrace()`。它请求现有后台 trace 的快照，不会为请求专门启动一条 trace。

这几条路径都不保证拿到文件。应用设的限频周期不能取消系统限频。收到结果后先看 `ProfilingResult.getErrorCode()`；不是 `ERROR_NONE` 时，`getResultFilePath()` 返回 `null`。API 36 起还可以用 `getTriggerType()` 区分来源。进程中途退出后，系统可能通过全局监听器重投结果，但不能依赖重投。

需要在旧设备上复现时，Android 10（API 29）起可用 Perfetto 命令行工具；更早的设备可用旧版 Systrace 或内部诊断工具。`<profileable>` 是 API 29 引入的清单配置，用来控制分析权限，本身不会采集数据。用 shell 工具分析非调试版本时要设置 `android:shell="true"`，API 30 起还要检查是否通过 `android:enabled="false"` 禁用了分析。不要为了采集方便改用调试包测耗时，调试开销会影响结果。

回到开头那次主线程停顿：BlockCanary 没有报告，先查 dispatch 期间有没有采到栈；Collie 报了「ANR」，先看延时任务检查的是哪条消息的状态。要判断进程是否因 ANR 退出，再看系统退出记录。迁移时可以保留旧项目的模块划分、限频和调试界面，换掉私有反射、固定帧率估算、主动 GC 和旧 Transform 插件。新旧指标含义不同，就分开画曲线。

## 参考资料

- [BlockCanary 固定源码 `ed688391`](https://github.com/markzhai/AndroidPerformanceMonitor/tree/ed688391cdf95742892ce61494736667cf5baf08)
- [BlockCanary 首次采样与后续间隔](https://github.com/markzhai/AndroidPerformanceMonitor/blob/ed688391cdf95742892ce61494736667cf5baf08/blockcanary-analyzer/src/main/java/com/github/moduth/blockcanary/AbstractSampler.java#L25-L65)
- [BlockCanary 报告条件与首次延时](https://github.com/markzhai/AndroidPerformanceMonitor/blob/ed688391cdf95742892ce61494736667cf5baf08/blockcanary-analyzer/src/main/java/com/github/moduth/blockcanary/BlockCanaryInternals.java#L48-L116)
- [Android 17 `Looper`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Looper.java)
- [ArgusAPM 固定源码 `75ead19`](https://github.com/Qihoo360/ArgusAPM/tree/75ead19ca98a8a1f776688e9df5b572f20c80b12)
- [ArgusAPM 任务注册](https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-main/src/main/java/com/argusapm/android/core/tasks/TaskManager.java)
- [ArgusAPM 批量读取与删除](https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-main/src/main/java/com/argusapm/android/core/storage/DataHelper.java)
- [ArgusAPM 的 Provider 返回值](https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-main/src/main/java/com/argusapm/android/core/storage/ApmProvider.java#L84-L95) 与 [DbCache 消息投递](https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-main/src/main/java/com/argusapm/android/core/storage/DbCache.java#L49-L61)
- [ArgusAPM 示例的 applicationId](https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-sample/build.gradle#L12) 与 [Provider 声明](https://github.com/Qihoo360/ArgusAPM/blob/75ead19ca98a8a1f776688e9df5b572f20c80b12/argus-apm/argus-apm-sample/src/main/AndroidManifest.xml#L37-L40)
- [OkHttp 4.12.0 EventListener](https://github.com/square/okhttp/blob/parent-4.12.0/okhttp/src/main/kotlin/okhttp3/EventListener.kt#L33-L60)
- [AndroidGodEye README（固定 commit）](https://github.com/Kyson/AndroidGodEye/blob/459f5cb5a2a4d176ff63f27322644a8191df2af9/README.md)
- [AndroidGodEye 构建基线](https://github.com/Kyson/AndroidGodEye/blob/459f5cb5a2a4d176ff63f27322644a8191df2af9/build.gradle)
- [AndroidGodEye SDK 版本配置](https://github.com/Kyson/AndroidGodEye/blob/459f5cb5a2a4d176ff63f27322644a8191df2af9/gradle.properties)
- [AndroidGodEye 发布版本覆盖规则](https://github.com/Kyson/AndroidGodEye/blob/459f5cb5a2a4d176ff63f27322644a8191df2af9/gradle/gradle-version-support.gradle) 与 [浏览器服务](https://github.com/Kyson/AndroidGodEye/blob/459f5cb5a2a4d176ff63f27322644a8191df2af9/android-godeye-monitor/src/main/java/cn/hikyson/godeye/monitor/server/GodEyeMonitorServer.java#L39-L69)
- [AndroidGodEye 3.4.3 Release](https://github.com/Kyson/AndroidGodEye/releases/tag/3.4.3)
- [JFrog：JCenter 下载重定向](https://jfrog.com/blog/jcenter-sunset/)
- [Collie README](https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/README.md)
- [Collie 构建基线](https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/build.gradle)
- [Collie library manifest](https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/AndroidManifest.xml)
- [Collie LooperMonitor](https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/core/LooperMonitor.kt)
- [Collie FpsTracker](https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/fps/FpsTracker.java)
- [Collie LauncherTracker](https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/startup/LauncherTracker.kt)
- [Collie TrafficStatsTracker](https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/trafficstats/TrafficStatsTracker.kt)
- [Collie MemoryLeakTrack](https://github.com/happylishang/Collie/blob/bfdc6782d568bfcefef01e846e81ccfd5a7e3470/collie/src/main/java/com/snail/collie/mem/MemoryLeakTrack.kt)
- [Collie 1.1.8 Release](https://github.com/happylishang/Collie/releases/tag/1.1.8)
- [Rabbit README（固定 commit）](https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/README.md)
- [Rabbit BuildInfo](https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/buildSrc/src/main/java/Dependencies.kt)
- [Rabbit Gradle plugin](https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/rabbit-gradle-transform/src/main/java/com/susion/rabbit/gradle/RabbitPlugin.kt)
- [Rabbit VariantScope 适配层](https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/rabbit-gradle-transform/src/main/java/com/susion/rabbit/gradle/core/context/VariantScope.kt)
- [Rabbit 异常处理与停用逻辑](https://github.com/SusionSuc/rabbit-client/blob/d29f293a373167b03fc946e763d57e72157ab0e5/rabbit-monitor/src/main/java/com/susion/rabbit/monitor/instance/RabbitExceptionMonitor.kt#L21-L50)
- [Matrix README（固定 commit）](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/README.md)
- [Matrix Gradle plugin 构建依赖](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-gradle-plugin/build.gradle)
- [Matrix Trace plugin 注册路径](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/matrix/matrix-android/matrix-gradle-plugin/src/main/kotlin/com/tencent/matrix/plugin/trace/MatrixTraceInjection.kt)
- [Matrix v2.1.0 Release](https://github.com/Tencent/matrix/releases/tag/v2.1.0)
- [Matrix v2.1.0 Trace 插件注册顺序](https://github.com/Tencent/matrix/blob/1ef57301201f9f65a755573afaee4ebada5a53a1/matrix/matrix-android/matrix-gradle-plugin/src/main/kotlin/com/tencent/matrix/plugin/trace/MatrixTraceInjection.kt#L47-L65)
- [AGP API updates](https://developer.android.com/build/releases/gradle-plugin-api-updates)
- [JankStats](https://developer.android.com/topic/performance/jankstats)
- [FrameMetrics listener](https://developer.android.com/reference/android/view/Window.OnFrameMetricsAvailableListener)
- [FrameMetrics](https://developer.android.com/reference/android/view/FrameMetrics) 与 [FrameDataApi31](https://developer.android.com/reference/androidx/metrics/performance/FrameDataApi31)
- [TrafficStats](https://developer.android.com/reference/android/net/TrafficStats) 与 [SystemClock](https://developer.android.com/reference/android/os/SystemClock)
- [启动耗时：TTID 和 TTFD](https://developer.android.com/topic/performance/vitals/launch-time)
- [App Startup](https://developer.android.com/topic/libraries/app-startup)
- [ApplicationStartInfo](https://developer.android.com/reference/android/app/ApplicationStartInfo)
- [ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [ApplicationExitInfo.AnrInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo.AnrInfo)
- [ActivityManager ANR warning API](https://developer.android.com/reference/android/app/ActivityManager)
- [AnrWarningResult](https://developer.android.com/reference/android/app/AnrWarningResult) 与 [ANR 类型及诊断](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)
- [`Build.VERSION` 与 `SDK_INT_FULL`](https://developer.android.com/reference/android/os/Build.VERSION)
- [ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager)
- [ProfilingTrigger](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [ProfilingTrigger.Builder](https://developer.android.com/reference/android/os/ProfilingTrigger.Builder)、[ProfilingResult](https://developer.android.com/reference/android/os/ProfilingResult) 与 [完整 SDK 版本常量](https://developer.android.com/reference/android/os/Build.VERSION_CODES_FULL)
- [系统跟踪工具的版本范围](https://developer.android.com/topic/performance/tracing) 与 [profileable 清单配置](https://developer.android.com/guide/topics/manifest/profileable-element)
- [非 SDK 接口限制](https://developer.android.com/guide/app-compatibility/restrictions-non-sdk-interfaces)、[以 Android 12 为目标的变更](https://developer.android.com/about/versions/12/behavior-changes-12)、[动态广播规则](https://developer.android.com/about/versions/14/behavior-changes-14) 与 [16 KB 页支持](https://developer.android.com/guide/practices/page-sizes)
- [AOSP `android-17.0.0_r1` ActivityManager](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java)
- [AOSP `android-17.0.0_r1` ApplicationExitInfo](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java)
- [AOSP `android-17.0.0_r1` ProfilingTrigger](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java)
- [Android 17 API diff](https://developer.android.com/sdk/api_diff/37/changes)
