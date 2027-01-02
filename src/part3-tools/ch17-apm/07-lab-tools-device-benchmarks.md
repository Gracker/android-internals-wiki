---
title: 实验室测试工具与设备 Benchmark
chapter: '17.7'
section: '17.7'
status: finalized
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_body_apply_at: '2027-01-02T09:20:20+08:00'
last_verified: '2027-01-02'
last_verified_against: PerfDog client, Service, network, deep analysis and Android prerequisites; Android 17 android-17.0.0_r1 SurfaceFlinger, Layer, Scheduler/FrameTimeline, ThermalManagerService, IThermal, PowerStats, ActivityThread, BatteryManager, MediaProjection and Build; android17-6.18-2026-06_r6; Perfetto FrameTimeline; Android Studio and AndroidX Benchmark 1.2.0 and 1.5.0; SoloPi v1.0.3 (47d12f4904488b9c4bab5db3b0d164a83df36519), SoloPiHarness 2.0.1 (a1c49b43d7788bb5e418594d534d69192aaf1011), Emmagee V2.5.1; Geekbench 6 Internals and Primate Labs Geekbench 7 announcement; UL 3DMark 2.7.5130, PCMark 3.1.4119 and workload requirements; AnTuTu V12.0.5, V12.0.4 and V11; Speedometer 3.1, Vellamo, AndroBench preview and CPDT; Google ML Kit AICore Developer Preview, direct model access 1.0.0, GenerateContentRequest, Candidate, GenerativeModel and GenAI APIs
last_source_verified_at: '2027-01-02T10:31:19+08:00'
last_deep_review_at: '2026-12-20T08:46:11+08:00'
verification_scope_note: 2027-01-02 复核全文、表格、图注和示例。对照 Google ML Kit 文档、界面示例和直接模型访问库 1.0.0 的清单与公开签名，核对设备准入、预览启停、旧版 Beta 迁移、模型选择、首次推理、预热与无可见文本的结束条件。按 Android 17 固定源码、AndroidX Benchmark、SoloPi 和工具手册抽查帧统计、温控、启动预热、功率去重、录屏及跑分版本。安兔兔下载页核至 V12.0.5。Geekbench 7 复核厂商公告，下载门槛与多核子项沿用此前核验，未重新取得详情页。2026-12-20 对照 AndroidX Benchmark 1.2.0、1.5.0 和 android-17.0.0_r1 源码，核对被测包的 profileable 配置、启动状态、温控与能耗服务就绪条件、SQLite 事件归属。核对 SoloPi 视频差分和记录缺口、UL 测试版本及 ML Kit 模型可用性与配额限制。对照 Android 17、Android 官方文档和 SoloPi v1.0.3 源码，复核完整绘制上报时机、录屏前台服务、帧率估算、电流异常返回和平均功率算法。2026-12-18 全文、表格、图注及示例复核。按 Android 17 固定源码和工具官方资料核对图层选择、帧统计、温控与能耗范围、旧版采集失败路径、录屏授权、基准版本与设备要求。SoloPi 字段以 v1.0.3 为准，不能外推到 SoloPiHarness。Gemini Nano 的首次推理、首个 token 和应用首字上屏分别记录。仅核对文档、源码、库接口和示例语法，未安装 APK、实测设备性能或比较模型速度。
last_rework_at: '2026-12-19T13:38:01+08:00'
confidence: medium
tags:
  - apm
  - perfdog
  - testing
  - benchmark
  - tools
  - geekbench
  - 3dmark
  - device-tiering
related_chapters:
- '17.0'
consolidated_from:
- src/part3-tools/ch17-apm/20-solopi-emmagee.md
- src/part3-tools/ch17-apm/22-storage-benchmark.md
- src/part3-tools/ch17-apm/16-testing-tools.md
- src/part3-tools/ch17-apm/17-device-benchmarks.md
sources:
- type: official
  path: https://perfdog.qq.com/
- type: official
  path: https://perfdog.qq.com/help/faq
- type: official
  path: https://perfdog.qq.com/article_detail?id=10089&issue_id=0&plat_id=1
- type: official
  path: https://perfdog.qq.com/article_detail?id=10162&issue_id=0&plat_id=1
- type: official
  path: https://perfdog.qq.com/article_detail?id=10081&issue_id=0&plat_id=1
- type: official
  path: https://perfdog.qq.com/article_detail?id=10143&issue_id=0&plat_id=2
- type: official
  path: https://perfdog.qq.com/article_detail?id=10210&issue_id=0&plat_id=2
- type: official
  path: https://perfdog.qq.com/article_detail?id=10241&issue_id=0&plat_id=1
- type: official
  path: https://developer.android.com/topic/performance/vitals/render
- type: official
  path: https://developer.android.com/studio/profile/jank-detection
- type: official
  path: https://github.com/alipay/SoloPi/releases/tag/v1.0.3
- type: official
  path: https://github.com/alipay/SoloPi/tree/47d12f4904488b9c4bab5db3b0d164a83df36519
- type: official
  path: https://github.com/NetEase/Emmagee/releases/tag/V2.5.1
- type: official
  path: https://github.com/NetEase/Emmagee/tree/6a382dffe74b5be6d2de78cb0c640cc67e9ce650
- type: official
  path: https://source.android.com/docs/core/power/thermal-mitigation
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/PowerStatsService.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/PowerStatsHALWrapper.java (android-17.0.0_r1)
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/power/thermal/ThermalManagerService.java (android-17.0.0_r1)
- type: aosp
  path: hardware/interfaces/thermal/aidl/android/hardware/thermal/IThermal.aidl (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/services/surfaceflinger/SurfaceFlinger.cpp (android-17.0.0_r1)
- type: aosp
  path: frameworks/native/services/surfaceflinger/Layer.cpp (android-17.0.0_r1)
- type: official
  path: https://www.geekbench.com/
- type: official
  path: https://www.geekbench.com/download/
- type: official
  path: https://www.geekbench.com/doc/geekbench6-benchmark-internals.pdf
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/LayoutInflater.java
- type: official
  path: https://www.geekbench.com/blog/2026/07/geekbench-7/
- type: official
  path: https://benchmarks.ul.com/3dmark-android
- type: official
  path: https://support.benchmarks.ul.com/support/solutions/articles/44002142020-3dmark-android-application-release-notes
- type: official
  path: https://support.benchmarks.ul.com/support/solutions/articles/44002135597-3dmark-wild-life-system-requirements
- type: official
  path: https://support.benchmarks.ul.com/support/solutions/articles/44002528073-steel-nomad-light-requirements
- type: official
  path: https://support.benchmarks.ul.com/support/solutions/articles/44002466574-3dmark-solar-bay-system-requirements
- type: official
  path: https://benchmarks.ul.com/pcmark-android
- type: official
  path: https://support.benchmarks.ul.com/support/solutions/articles/44002199189-pcmark-for-android-application-release-notes
- type: official
  path: https://browserbench.org/announcements/speedometer3/
- type: official
  path: https://www.browserbench.org/Speedometer3.1/
- type: official
  path: https://www.antutu.com/doc/135125.htm
- type: official
  path: https://antutu.com/download.htm
- type: official
  path: https://developer.android.com/topic/performance/performance-class
- type: official
  path: https://doi.org/10.1007/978-3-642-27552-4_89
- type: official
  path: https://page-one.springer.com/pdf/preview/10.1007/978-3-642-27552-4_89
- type: official
  path: https://github.com/maxim-saplin/CrossPlatformDiskTest/tree/a507cda4f487afc9334e0f02673af34a366961d9
- type: official
  path: https://www.browserbench.org/Speedometer3.1/about.html
- type: official
  path: https://www.browserbench.org/Speedometer3.1/instructions.html
- type: official
  path: https://www.browserbench.org/announcements/speedometer3.1/
- type: official
  path: https://developer.android.com/media/grow/media-projection
- type: official
  path: https://www.qualcomm.com/news/onq/2012/09/vellamo-mobile-benchmark-suite
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Build.java
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/sync.c
- type: official
  path: https://developers.google.com/ml-kit/genai/aicore-dev-preview
- type: official
  path: https://developers.google.com/ml-kit/genai
- type: official
  path: https://perfdog.qq.com/article_detail?id=10240&issue_id=0&plat_id=1
- type: official
  path: https://perfdog.qq.com/article_detail?id=10206&issue_id=0&plat_id=1
- type: official
  path: https://perfdog.qq.com/article_detail?id=10214&issue_id=0&plat_id=1
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/studio/debug/network-profiler
- type: official
  path: https://developer.android.com/tools/adb
- type: official
  path: https://developer.android.com/tools/dumpsys
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/benchmark/macro/StartupTimingMetric
- type: official
  path: https://github.com/alipay/SoloPi/releases/tag/2.0.1
- type: official
  path: https://github.com/alipay/SoloPi/releases/tag/2.0.0
- type: official
  path: https://developer.android.com/guide/app-compatibility/restrictions-non-sdk-interfaces
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION#MEDIA_PERFORMANCE_CLASS
- type: official
  path: https://developers.google.com/ml-kit/genai/prompt/android/select-model
- type: official
  path: https://developers.google.com/ml-kit/genai/prompt/android/get-started
- type: official
  path: https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/GenerativeModel
- type: official
  path: https://support.benchmarks.ul.com/support/solutions/articles/44002134931-stress-test-result-screen
- type: official
  path: https://developer.android.com/topic/performance/sqlite-performance-best-practices
- type: official
  path: https://man7.org/linux/man-pages/man2/fsync.2.html
- type: official
  path: https://github.com/alipay/SoloPi/blob/a1c49b43d7788bb5e418594d534d69192aaf1011/README.md
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/SurfaceView.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/BatteryManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/media/java/android/media/projection/MediaProjection.java
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/sysctl/vm.rst
- type: article
  path: https://juejin.cn/post/7713572230265700379
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/Activity.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/media/java/android/media/projection/MediaProjectionManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/media/projection/MediaProjectionManagerService.java
- type: official
  path: https://developer.android.com/about/versions/14/behavior-changes-14
- type: official
  path: https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/app/src/main/AndroidManifest.xml
- type: official
  path: https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/display/items/util/FpsUtil.java
- type: official
  path: https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/display/items/BatteryInfo.java
- type: official
  path: https://developer.android.com/guide/topics/manifest/profileable-element
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/benchmark
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.2.0/benchmark-macro-1.2.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.2.0/benchmark-common-1.2.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.5.0/benchmark-common-1.5.0-sources.jar
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/pm/pkg/parsing/ParsingPackageUtils.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/pm/parsing/pkg/PackageImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/pm/parsing/PackageInfoUtils.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/ApplicationInfo.java
- type: official
  path: https://developer.android.com/studio/debug/apk-analyzer
- type: official
  path: https://developer.android.com/about/versions/15/behavior-changes-all
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/benchmark/macro/StartupMode
- type: official
  path: https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/README.md
- type: official
  path: https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/app/src/main/java/com/alipay/hulu/screenRecord/RecordService.java
- type: official
  path: https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/app/src/main/java/com/alipay/hulu/screenRecord/VideoAnalyzer.java
- type: official
  path: https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/display/items/FpsTools.java
- type: official
  path: https://developer.android.com/about/versions/15/behavior-changes-15
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/database/sqlite/SQLiteConnection.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/StrictMode.java
- type: official
  path: https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/README.md
- type: official
  path: https://developers.google.com/ml-kit/release-notes#december_8_2026
- type: official
  path: https://dl.google.com/dl/android/maven2/com/google/mlkit/genai-prompt/1.0.0/genai-prompt-1.0.0.aar
- type: official
  path: https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/GenerateContentRequest
- type: official
  path: https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/Candidate
- type: official
  path: https://www.primatelabs.com/blog/2026/07/geekbench-7/
last_review_finalize_at: '2027-01-02T10:31:19+08:00'
last_idle_audit_at: '2026-08-21T18:42:54+08:00'
last_consolidated_at: '2026-08-24'
---

# 实验室测试工具与设备 Benchmark（基准测试）

“这个版本变慢了吗？”我们在同一台设备上复现同一段操作，用 PerfDog 对比帧时间、CPU、内存和整机功耗。SoloPi 可以帮我们回放操作，前提是先在目标设备上验收。旧报告里的 Emmagee 数据只按当时的工具和系统版本解读。

“这台机器的能力到哪？”我们再用固定版本的 Benchmark 测 CPU、GPU、Web 和存储，给设备建一份基线。至于哪项能力拖慢了 App，还要回到刚才那段操作里查。

## 场景测试、指标采集与自动化

### PerfDog 的位置：实验室观测工具

PerfDog 是腾讯 WeTest 提供的跨平台性能测试与分析工具。Android 常规指标采集既不要求被测 App 接入 SDK（Software Development Kit，此处指需嵌入 App 的采集组件），也不要求设备 root（取得系统最高权限），接入成本很低，适合下面几类工作：

- QA（Quality Assurance，此处指测试或质量保障人员）在固定设备和固定脚本上做发版回归。
- 开发团队快速筛出帧率、CPU、内存、温度或整机功耗异常的时间段。
- 在拿不到源码时观察第三方 App 或游戏的外部表现。
- 通过 PerfDog Service（自动化接口服务）或 CLI（命令行工具）接入实验室自动化。

截至 2026 年 10 月 26 日，官网提供 MCP（Model Context Protocol，让 AI 客户端调用工具的标准接口）和 Skills（封装分析流程和判断规则的规则包）入口。入口改变的是调用与分析流程；底层用什么数据源、怎么计算、适用条件是什么，仍要按所选功能逐项核对，入口名称本身说明不了底层实现，也保证不了结果正确。

它的定位是受控环境里的单台或一组设备；汇总真实用户、真实网络和设备分布下的长期数据，是线上 APM（生产环境中的应用性能监控）的职责，两者各管一段。同样，一条外部曲线只够圈出可疑时间段；要证明某个函数、线程或缓存策略有问题，我们还要带着 Perfetto（Android 系统级时间线工具）、Android Studio、simpleperf（Android native CPU 分析器）、日志或业务埋点继续往下查。这两个分工决定了后面所有用法：先圈区间，再进源码和 trace。

#### Android 的两种设备模式

PerfDog 官方客户端手册把 Android 设备分为“非安装模式”和“安装模式”。这里的“安装”指手机端的 `PerfDog.apk`，不是被测 App 接入组件；PC 端 PerfDog 本身采用解压运行方式。

| <span style="white-space:nowrap">项目</span> | 非安装模式 | 安装模式 |
|---|---|---|
| <span style="white-space:nowrap">手机端组件</span> | 不安装 `PerfDog.apk` | PC 端向设备安装 `PerfDog.apk` |
| <span style="white-space:nowrap">实时显示</span> | 手机屏幕不显示 PerfDog 浮窗 | 手机端可显示实时指标 |
| <span style="white-space:nowrap">基础条件</span> | USB 调试、ADB（Android Debug Bridge，Android 调试桥）授权和稳定连接 | 在基础条件上增加 USB 安装与悬浮窗权限 |
| <span style="white-space:nowrap">适用场景</span> | 回归、竞品测试、希望减少手机端组件干扰 | 现场观察、演示或需要手机端实时读数 |
| <span style="white-space:nowrap">常见误解</span> | “没有浮窗”不代表没有采集 | 手机端显示进程被系统回收，不一定会中断 PC 端采集 |

辅助功能、通知读取或 `android.permission.DUMP` 这类权限，官方没有给出固定的授予清单：不同客户端、Service 版本和所选指标会提示的内容各不相同，以当前官方安装包和设备页面为准。某个侧载组件在 Android 13 至 Android 17 上请求辅助功能或通知读取时，系统可能显示 Restricted Settings（受限设置），这是针对侧载 App 敏感能力的确认页。我们只对来源可信、用途已确认的版本开放对应入口，测试结束后撤销不再需要的权限。


#### USB 与 Wi-Fi 的采集条件

PerfDog 的 Android `Battery Power` 只支持 Wi-Fi 模式。我们让电脑和手机连上同一 Wi-Fi，先用 USB 连接手机，在客户端选择带 Wi-Fi 图标的设备，等连接成功后拔线，再开始测试。USB 供电会改变电池的充放电状态。如果还用外置仪表测了接线时的功耗，另记测量位置和供电方式，别和拔线后的电池读数混在一起。

切到 Wi-Fi 后，客户端不支持 `ScreenShot` 和 `Log` 采集。需要靠截图或日志复查某个操作，就用同一脚本再跑一轮 USB 测试，按场景标签核对。

### 指标范围与可用条件

PerfDog 能显示哪些字段，取决于平台、设备、SoC（System on Chip，集成 CPU、GPU 等模块的系统级芯片）、驱动、测试模式、客户端版本和账号权限。我们开始测试前先查看当前设备的可用指标列表；字段为空就记“未采集”，并保持为空，不填 `0`。

<!-- gracker-diagram: ch17-07-03-field-capability -->
![字段支持、启用与缺失](../../assets/diagrams/ch17/ch17-07-03-field-capability.png)

图：设备支持、实际启用和有效样本是三个连续检查点。 缺失记录为未采集，统计时不补零。

下表沿用 PerfDog 的字段名，几个容易混淆的我们先说清楚。显示目标这一头，Surface 是 App 提交图形缓冲区的显示目标；GPU 那一头，GPU Counter 是 GPU 暴露的硬件计数器。内存这一组，PSS（Proportional Set Size）按共享比例分摊进程物理内存，Swap 是换出到交换区的内存，VSS 是进程占用的虚拟地址空间。启动这一组，TTID（Time to Initial Display）和 TTFD（Time to Full Display）分别衡量首次画面与完整画面的显示时间。

| <span style="white-space:nowrap">指标组</span> | Android 常见字段 | 解释时必须保留的条件 |
|---|---|---|
| <span style="white-space:nowrap">帧呈现</span> | FPS、FTime、Jank、BigJank、SmallJank、TinyJank、Stutter、Smooth、1% Low、InterFrame | 被测窗口或 Surface、刷新率、前后台状态、场景标签 |
| <span style="white-space:nowrap">CPU</span> | AppCPU、TotalCPU、规范化 CPU、各核占用、各核频率、频率上限 | PerfDog 的规范化口径、核心数、性能模式、温度 |
| <span style="white-space:nowrap">内存</span> | PSS、Swap、VSS、Available Memory、Memory Detail | 目标进程、是否包含子进程、采样时长 |
| <span style="white-space:nowrap">GPU</span> | GPU Usage、GPU Frequency、GPU Counter | SoC、GPU 型号、驱动和设备支持列表 |
| <span style="white-space:nowrap">温度</span> | CTemp、GTemp、BTemp、NTemp | 传感器是否存在、起止温度、环境温度 |
| <span style="white-space:nowrap">电池与功耗</span> | BatteryLevel、Current、Voltage、Power、Sum(Battery)、FPower | Wi-Fi 模式、是否拔线、亮度、电量区间 |
| <span style="white-space:nowrap">网络流量</span> | 目标进程 Recv、Send | 目标进程、接口、缓存和服务器区域 |
| <span style="white-space:nowrap">启动</span> | TTID、TTFD | 冷/温/热启动条件、是否允许工具重新拉起 App |

Android 常规测试的 `Recv/Send` 只告诉我们目标进程收发了多少数据，推不出延迟、抖动或丢包率。要模拟弱网，手机上还得安装 `PerfDog.apk`。按网络测试手册，体验时长和体验套餐不开放这项功能，需要正式套餐。报告里把设置的延迟、抖动、丢包参数和实测的服务端 IP 延迟分开写，前者是施加的条件。

GPU 是最容易出现“设备已连接但字段缺失”的一组数据。PerfDog 官方文档也把 Android GPU Usage 和 GPU Frequency 标为仅支持部分手机，并按 Adreno、Mali、PowerVR 提供不同 Counter 集。由此得到两条使用经验：

- 同一设备、同一驱动上的版本对比价值较高。
- 跨 SoC 的 GPU 利用率绝对值通常缺乏可比性——即使 Counter 名称相同，硬件含义也未必一致。

采集本身也可能改变结果。客户端手册注明，截图仅支持 USB 模式，部分机型的截图操作会影响性能；极高帧率测试中，少数低端机采集 `Memory Usage` 和 `Memory Detail` 也会增加开销。所以正式回归前，我们先比较启用和停用这些采集项的结果，同一比较组保持采集项一致；功耗测试需要拔线时，USB 截图就不作为必备项。


### PerfDog 的帧指标定义

同一段滑动，在 PerfDog、Android Vitals（Play Console 的质量指标）、JankStats（应用内帧性能库）和 Perfetto FrameTimeline（系统帧时间线）里，卡顿次数可能不同。PerfDog 判定下面三类卡顿时，既看前三帧，也用 24 FPS 的电影帧时长设固定门槛。换成 90 Hz 或 120 Hz 屏幕，第二个门槛也不变。表中的毫秒数按手册公式换算，手册把 `1000 ms / 24 × 2` 近似写成了 84 ms。

| 指标 | PerfDog 官方判定 |
|---|---|
| SmallJank | 当前 FTime 大于前三帧平均值的 2 倍，且大于约 41.67 ms |
| Jank | 当前 FTime 大于前三帧平均值的 2 倍，且大于约 83.33 ms |
| BigJank | 当前 FTime 大于前三帧平均值的 2 倍，且大于 125 ms |
| Stutter | 测试区间内卡顿时长占比 |
| FTime | 相邻两帧画面显示的时间间隔 |
| 1% Low | 对最慢 1% 帧的平均帧时间取倒数并换算成 FPS |
| Smooth | PerfDog 的稳帧指数，数值越低越稳定 |

这套定义来自当前手册；换了客户端版本，规则、窗口与导出定义都要重新核对，放到系统 jank 分类的语境里也对不上。拿 120 Hz 屏幕算一下：每帧预算约 8.33 ms，一帧 30 ms 已经错过多个刷新周期，却还没达到 PerfDog 的 SmallJank 固定门槛。所以高刷新率测试里，我们要同时保留 FTime 分布、P95/P99（第 95/99 百分位）、1% Low 和连续低帧区间。

<!-- gracker-diagram: ch17-07-05-jank-thresholds -->
![PerfDog 的双门槛帧判定](../../assets/diagrams/ch17/ch17-07-05-jank-thresholds.png)

图：SmallJank、Jank 与 BigJank 都要求先超过前三帧均值两倍，再超过固定时长。 这是 PerfDog 的判定规则；30 ms 在 120 Hz 下已错过刷新，却未到最小固定门槛。

官方对 Smooth 给出的经验值是游戏或视频小于 8、滑动类 App 小于 20。这一区间来自 PerfDog 的产品定义，与 Android 平台兼容性标准是两回事；我们先用自身机型和场景建立基线，再决定门禁值，也就是自动通过或阻断测试的阈值。

#### 目标窗口的确认

视频在播，PerfDog 的 FPS 却很低，先看看选的是哪一层。`SurfaceView` 有独立的绘制 Surface，视频画面一直在更新，Activity 主窗口里的播放控件却可能没动。`TextureView` 则像普通 View 一样参与所在窗口的绘制，不单独创建窗口。它要求窗口开启硬件加速，软件渲染时不会画出内容。一个包还可能有多个 Activity 和子进程，测试前我们至少确认：

- 包名、进程名和前台 Activity。
- PerfDog 当前选择的窗口或 Surface 名称。
- 游戏、视频、小程序是否使用独立 Surface。
- 旋转、画中画、弹窗或场景切换后，目标窗口是否发生变化。

登录并初始化设备后，调用 PerfDog Service 的 `getAppWindowsMap`，按 PID 核对 Activity 和 `SurfaceView`。手册的小标题少了一个 s，接入时以 RPC 定义和安装包里的 `perfdog.proto` 为准。也可以查看 SurfaceFlinger（Android 的系统显示合成服务）的 layer 列表。layer 是参与合成的显示层，名称相似只是线索，归属还要靠前面的 PID 核对来确认。

<!-- gracker-diagram: ch17-07-06-window-selection -->
![从包名追到当前被测窗口](../../assets/diagrams/ch17/ch17-07-06-window-selection.png)

图：包名、PID 与 Activity/SurfaceView 对应后，再确认正在测的输出目标。 旋转、画中画或 Surface 重建后重新核对，名称相似只值得怀疑，归属还要另找依据。

### 测试条件与可复现性

性能测试的首要产物是可复现的实验记录。每轮开始前，我们把下面这些条件固定下来并写进记录：

| <span style="white-space:nowrap">类别</span> | 必填项 |
|---|---|
| <span style="white-space:nowrap">硬件</span> | 品牌、完整型号、SoC、RAM；不要把 Pixel 8 写成 Snapdragon 设备，Pixel 8 使用 Google Tensor G3 |
| <span style="white-space:nowrap">系统</span> | Android 版本、API、构建号、安全补丁、厂商性能模式 |
| <span style="white-space:nowrap">显示</span> | 分辨率、刷新率、亮度、深色模式、自动亮度是否关闭 |
| <span style="white-space:nowrap">电源</span> | 起止电量、是否充电、电池健康状态、外接供电方式 |
| <span style="white-space:nowrap">热环境</span> | 室温、散热配件、起止温度、冷却等待规则 |
| <span style="white-space:nowrap">网络</span> | Wi-Fi/蜂窝、SSID（Wi-Fi 网络名称）或实验网络、服务器区域、弱网参数 |
| <span style="white-space:nowrap">App</span> | 包名、versionName、versionCode、渠道、ABI（native 二进制接口与 CPU 架构）、账号与配置 |
| <span style="white-space:nowrap">数据状态</span> | 冷启动/热启动、缓存、下载资源、首装或覆盖安装 |
| <span style="white-space:nowrap">操作</span> | 脚本版本、场景步骤、采集时长、场景标签 |
| <span style="white-space:nowrap">工具</span> | PerfDog 客户端/Service 版本、连接模式、已启用指标 |

自动刷新率、自动亮度、游戏加速器、厂商性能模式和后台同步都可能改变结果。测试前，“清理全部后台”这种做法代替不了条件说明：系统服务清不干净，过度清理还会制造不符合用户场景的冷缓存。更稳妥的做法是列出允许保留的后台进程，并在各轮之间执行同一套恢复步骤。

长时游戏或视频至少覆盖热稳定阶段，也就是运行足够久、温度和频率趋于相对稳定的阶段。只取开局一分钟，测到的往往是尚未受温控约束的峰值。每轮开始温度必须落入预设区间；达不到就延长冷却时间并记录，门槛保持原样。


### 平均 FPS 之外的保留指标

平均值会同时掩盖“长期偏低”和“偶发长帧”。P50 是中位数，P95/P99 表示 95%/99% 的样本不超过该值。下面我们用两种分布说明区别，两者都只是示意，都不是设备实测数据：

| 场景 | FTime 分布 | 平均 FPS 容易遗漏的信息 |
|---|---|---|
| A：稳定受限 | 帧间隔持续偏长，但波动小 | 持续不够顺滑，帧节奏却可能稳定 |
| B：多数时间流畅、偶发尖峰 | 多数帧较短，少数帧明显变长 | 平均 FPS 较高也可能伴随间歇停顿 |

判断场景 B 是否更容易被用户察觉，还要看长帧的位置和连续性。一次回归我们至少保留：

- FPS 的平均值、中位数、1% Low 和稳定区间。
- FTime 的 P50、P90、P95、P99 和最大值。
- SmallJank/Jank/BigJank 次数及 Stutter。
- 长帧发生时的场景标签、截图或操作步骤。
- 采集区间前半段与后半段的对比。

P95/P99 若由导出数据离线计算，应在报告中写明脚本版本和空值处理方式，并注明是离线计算，而不是写成 PerfDog 界面原生字段。


### 功耗、温度与频率的联合阅读

PerfDog 的 Android Battery Power 统计的是整机，屏幕、基带（蜂窝通信模块）、Wi-Fi、后台进程和系统服务都包含在内，目标 App 只占其中一部分。对比时我们固定亮度、音量、网络、账号数据和后台状态，并使用 Wi-Fi 连接后拔掉 USB。双电池设备还要核对官方兼容列表与当前客户端的换算方式；核对之前，它的电流和功率单独成组，既不并入单电池设备基线，也不自行套用统一倍数。

官方客户端把 `FPower` 列为帧能耗字段。报告应同时保存工具版本、原字段和导出单位；仅凭字段名称，我们还不足以把这个读数解释成目标 App 独占的单帧能量。需要跨工具比较每帧能量时，另行记录同一时间区间的整机能量与呈现帧数，并说明计算方法和采样对齐方式。FPS 接近 0、场景静止或两组帧率差距很大时，按帧比较功耗的解释力也会减弱。

<!-- gracker-diagram: ch17-07-09-power-scope -->
![整机功耗与每帧能量](../../assets/diagrams/ch17/ch17-07-09-power-scope.png)

图：Battery Power、工具 FPower 与另算的每帧能量必须分别保存定义。 目标 App 只占整机能耗的一部分；读数与单位未经核对前，各存各的，不跨工具换算。

判断热降频时，我们推荐在同一时间轴上找下面这几组曲线互相印证：

1. CPU、GPU、SoC、机身或电池温度持续上升。
2. CPU Frequency Limits、CPU Clock 或 GPU Frequency 出现台阶式下降。
3. FTime P95/P99、1% Low 或 Stutter 同步恶化。
4. 在相同操作标签处，CPU/GPU 负载没有出现能够单独解释退化的新峰值。

单个温度值说明不了限频，要这几条曲线一起看。不同厂商暴露的传感器名称、安装位置与校准方式不同，同为 `CTemp` 的绝对值也排不出跨设备的名次。报告写起止温度、曲线拐点和系统温控等级，峰值只是其中一项。


精确的能耗实验应使用外置功耗仪，并清楚区分电池端、USB 端和整机输入端的测量位置。PerfDog 更适合实验室回归中的相对变化监控。

### PerfDog、Perfetto、Profiler 与 Macrobenchmark（Jetpack 宏基准测试） 的分工

选工具先看它擅长回答什么问题，再看哪些结论要留给别的工具；下表把这两列并排放。

| 工具 | 擅长回答的问题 | 不宜单独负责的结论 |
|---|---|---|
| PerfDog 常规指标 | 哪个版本、设备或时间段的外部指标异常 | 单凭外部曲线定位具体函数的因果 |
| Perfetto / Android Studio System Trace | 主线程、RenderThread、SurfaceFlinger、调度、Binder（Android 跨进程通信）、I/O 如何重叠 | 大规模版本回归评分 |
| Android Studio Profiler | 在开发机上查看 CPU 和内存，继续定位到代码 | 低扰动的跨版本基准 |
| Android Studio 的 App Inspection → Network Inspector | 查看 `HttpsURLConnection` 和 `OkHttp` 的请求、响应和调用栈 | 看不到请求不代表其他网络库没有流量 |
| Macrobenchmark（Jetpack 宏基准测试框架） | 在受控启动和交互场景中重复测量启动与帧时序 | 第三方 App 的完整系统侧观测 |

PerfDog 的深度分析也能看调度、线程状态和调用栈。普通 Android App 用 Systrace 模式要准备 debug 包，通过 USB 连接。按手册要求，上传的 Systrace 数据最多覆盖 10 分钟。长测时先用常规指标找到异常区间，再重放这段操作，只上传异常前后的片段。引擎分析另有版本和构建要求：手册列出 UE 4.24～5.4 和 Unity 5.6～2023，分别要求 development/test 包和 development 包。这些构建的耗时别并进发版基线。

我们常用的流程是这样的：

1. 用 PerfDog 在固定脚本中定位异常区间，并打上场景标签。
2. 在同一设备、同一构建上重放操作，抓 Perfetto，对齐主线程、RenderThread、SurfaceFlinger 和能采到的 GPU 数据。Android 12（API 31）起再查 FrameTimeline，先确认能对应到目标图层。
3. 能修改源码时，增加低开销 trace，或使用 Profiler、simpleperf、heap dump（堆内存快照）定位代码。
4. 对可自动重放的启动或滑动场景，补 Macrobenchmark 用例。被测包尽量接近正式版，保持 `debuggable=false`。开启调试会影响执行速度，调试包的耗时不适合做发版基线。

同一个被测包，为什么在 Android 11 上跑 Macrobenchmark 可能遇到 `NOT-PROFILEABLE`，换到 Android 17 却不报这个错？以 AndroidX Benchmark 1.2.0 和 1.5.0 为例，Macrobenchmark 会单独检查 `debuggable`，是否检查 `profileable` 则取决于设备的 API 级别和系统构建类型：

- Android 8、9（API 26～28）还不支持 `<profileable>` 元素。
- Android 10、11（API 29、30）上，要采集 App 和库自己标记的 trace 区段，需要允许 shell 分析被测包。普通 `user` 系统上，`ApplicationInfo.isProfileableByShell()` 返回 `false` 时默认会报 `NOT-PROFILEABLE`。`eng` 和 `userdebug` 系统跳过这项检查。
- Android 12～17（API 31～37）上，采集这些区段不再依赖这个开关，Macrobenchmark 就不做这项检查了。`simpleperf` 等工具仍有自己的访问要求。

按官方指南，在被测 App 的 `<application>` 下声明 `<profileable android:shell="true"/>`。如果仍然报错，用 Android Studio 的 APK Analyzer 打开装到设备上的被测 APK，核对合并后的 `AndroidManifest.xml`，别只看测试模块的清单。API 30 起还要查 `<profileable>` 的 `android:enabled`：默认是 `true`，显式设成 `false` 会禁用分析，哪怕 `android:shell` 已经打开。

PerfDog 的 `StartupTiming` 会重新拉起 App。要保留当前运行状态，就别勾选它。系统自动记录首帧时间（TTID）。App 没有通过 `reportFullyDrawn()` 等机制上报界面已可用，系统就没有完整显示时间（TTFD）可报。

如果系统报出的 TTFD 和 TTID 一样，先查 `reportFullyDrawn()` 调早了没有。`ActivityMetricsLogger.notifyFullyDrawn()` 收到上报时，如果窗口还没画完，就等窗口画完再记，取的也是首帧耗时。首页先显示占位图、再异步加载内容时，我们要对照主要内容上屏和页面可交互的时间，单凭两个数相等，判断不了首帧是否已经可用。上报过早或过晚还可能影响系统对启动过程的优化。

用 Macrobenchmark 测启动，先确认要保留什么。冷启动（`COLD`）要新建进程和 Activity，温启动（`WARM`）在已有进程里新建 Activity，热启动（`HOT`）把已有 Activity 带回前台。以 1.5.0 为例，冷启动会在执行 `setupBlock` 后结束被测进程。准备阶段只放在内存里的数据，测量时已经没了。

选了 `WARM` 或 `HOT`，为什么日志里比报告多启动了一次？1.5.0 在第一次正式测量前会先执行一次 `setupBlock` 和 `measureBlock` 来预热，这次不计入结果，接着还会再执行 `setupBlock`。如果脚本每次都会改账号数据，先核对预热后留下的状态，再比较第一轮耗时。

编译状态也要单独记录。默认模式会在可用时安装基准配置文件（Baseline Profile），被测包需要带上这份文件和 `ProfileInstaller` 库。Android 14 以前，普通 `user` 系统上重置编译状态可能要重装 APK，别假定测试账号还在。用真机测，避开低电量；模拟器和低电量都可能触发框架报错。

`StartupTimingMetric` 的 `timeToFullDisplayMs` 计到包含上报信号的那一帧或其后第一帧渲染完成，API 29 以前可能拿不到。跨工具比较前，除了启动模式和上报位置，还要核对计时终点。


### 三类使用流程

#### 发版前回归

1. 我们从高端、中端和业务重点机型中选固定设备池。
2. 每个场景规定预热、冷却、账号、缓存和网络状态。
3. 当前版本与基线版本都至少运行多轮，保存每轮原始文件。
4. 使用各轮中位数比较，并同时检查最差有效轮次。
5. 超过门禁后回放曲线；需要根因时补抓 Perfetto。

#### 专项优化

1. 我们用场景标签缩小异常时间段。
2. 一次只改变一个可控变量，例如纹理规格、线程数或缓存策略。
3. 交替运行基线与实验版本，减少升温和测试顺序带来的偏差。
4. 同时观察目标指标和副作用，例如 FPS 改善时内存、功耗是否上升。
5. 将确认有效的场景加入持续回归。

#### 竞品分析

1. 我们使用同一台设备、同一系统、同一刷新率和同一网络。
2. 对齐账号等级、内容资源、画质、广告状态和下载完成度。
3. A/B 交替测试，并在每轮前恢复到相同温度区间。
4. 只报告外部可观察差异，不把现象直接写成对方的内部实现。
5. 使用测试账号和脱敏数据，遵守产品条款，不在共享报告里泄露账号、设备标识、聊天内容或内部服务器地址。

“竞品 A 在同机同场景下 FTime P95 较低”是可验证结论；“竞品 A 使用了更好的缓存算法”只是需继续验证的假设。

### 自动化的操作与判废规则

精细回归优先使用 UIAutomator（Android UI 自动化框架）或团队内部的确定性脚本。`monkey` 默认随机发送系统与触控事件，适合稳定性和探索测试；要拿到逐轮路径一致的性能对比，还得靠前面这两种。

PerfDog Service 的公开 gRPC（跨进程远程调用框架）接口覆盖设备初始化、可用指标查询、启停测试、实时数据流、场景标签、保存数据和 Android 窗口查询；当前官网也提供 CLI 与 Service 的 CI/CD（持续集成与交付）入口。接入脚本时，我们把下面这些内容一并纳入：

- 初始化设备后，用 `getAvailableDataType` 查询支持项，再用 `getPerfDataType` 核对已启用项；支持列表和已启用列表是两回事，缺少必填字段就终止该轮。
- 用 `setLabel` 或等价接口在运行中标记场景；等测试结束再凭曲线反推时间点就晚了。
- 记录脚本 commit（Git 提交号）、设备序列号映射、PerfDog 版本和报告 ID。
- 正常完成、脚本异常或超时，三种结束路径都要在清理分支对已开始的测试调用 `stopTest`。官方明确提示，漏调会继续计费；结束脚本或关闭数据流都替代不了这次调用。
- 停止后检查 `saveData` 的上传结果与本地导出结果，或用 `getDeviceCacheData` / `getDeviceCacheDataPacked` 取回缓存再落盘；缓存也可在测试中读取，新测试会清空旧缓存。按所选保存方式逐个确认成功后再开始下一轮；RPC 返回了，上传和本地导出这两个保存目标仍要分别确认。
- 给每轮保留原始数据、控制台日志、操作日志和判定结果。

“看起来异常就删掉”会带来选择偏差。所以我们在测试前写明判废条件，例如设备断连、必填指标缺失、脚本步骤失败、App 崩溃或网络环境越界。判废轮次仍保留原始文件和原因；性能差但流程完整的轮次属于结果，老老实实计入。

<!-- gracker-diagram: ch17-07-13-service-lifecycle -->
![Service 结束、保存与缓存](../../assets/diagrams/ch17/ch17-07-13-service-lifecycle.png)

图：所有结束路径都停止已开始的测试，确认数据落盘后才开启下一轮。 关闭流或脚本退出都替代不了 stopTest；新 start 会清空上一轮缓存。

场景文件可采用下面的命名方式：

`<app>-<version>-<device>-<android>-<scene>-<mode>-<iteration>-<timestamp>`

例如：`demo-6.2.0-pixel8-android17-feed-scroll-wifi-r03-20260725T143000+0800`。名称用于定位文件，完整条件仍写入报告，避免文件名过长。

### 可直接使用的报告模板

下面模板用于 QA 发版记录；尖括号字段必须替换，离线计算的指标要注明来源。

```markdown
# PerfDog 性能测试报告

- App：<package> / <versionName>(<versionCode>) / <channel>
- Commit：<git sha 或构建号>
- 设备：<品牌与完整型号> / <SoC> / <RAM>
- 系统：Android <version> / API <level> / <build> / <security patch>
- PerfDog：<client/service version> / <USB|Wi-Fi> / <enabled metrics>
- 场景：<scene name> / <script version> / <duration> / <轮次数>
- 显示：<resolution> / <refresh rate> / <brightness> / <performance mode>
- 网络：<type> / <server region> / <weak-network profile>
- 电源：<start-end battery> / <charging state> / <external meter>
- 热环境：<ambient> / <cooling> / <start-end temperature> / <thermal state>
- 账号与数据：<account profile> / <cache state> / <download state>
- 判废规则：<predefined invalidation rules>

| 指标 | 基线中位数 | 当前中位数 | 当前 P95 | 当前最差有效轮 | 变化 | 门禁 |
|---|---:|---:|---:|---:|---:|---:|
| FPS | | | | | | |
| 1% Low FPS | | | | | | |
| FTime (ms) | | | | | | |
| Stutter (%) | | | | | | |
| AppCPU (%) | | | | | | |
| PSS (MB) | | | | | | |
| Power (mW) | | | | | | |

## 异常区间

- <label / timestamp>：<外部现象与复现步骤>

## 结论

- <通过、阻断或继续调查；只写证据能够支持的范围>

## 附件

- <PerfDog 原始文件、导出表、脚本日志、Perfetto trace、截图>
```

我们要求表头的 P95 注明统计对象。比如比较长帧，可以先算每轮 FTime 的 P95，再比较各轮 P95 的中位数。把所有帧合并后只算一次 P95，帧数多的轮次就占了更大权重。只有每轮一个汇总值、有效轮次又很少时，保留各轮原值和最差有效轮，不硬填跨轮 P95。连接方式、起止温度、脚本版本和判废规则也要随报告保存。

### 用 AOSP（Android Open Source Project，Android 开源项目） 源码交叉核验

字段缺失或曲线可疑时，我们可以拿下面这些 AOSP（Android Open Source Project）接口做独立核验，它们能说明系统能够提供什么。PerfDog 没有公开 Android 客户端每个指标的完整采集实现，公开资料里也找不到“Power 一定调用 PowerStats HAL（Hardware Abstraction Layer，硬件抽象层）”或“FPS 一定通过 `SurfaceFlinger --latency` 获取”的依据，所以 PerfDog 闭源实现走哪条调用链，以工具厂商的公开说明为准。

下面的命令在电脑端的 Bash 中执行。把 `com.example.app` 换成被测包名，从 `--list` 输出里复制完整的 layer 名替换 `<layer-name>`。名称里常有空格或括号，外层双引号给本机 shell，内层单引号留给设备端 shell，避免把一个名称拆成几个参数。示例适用于不含引号、反引号、美元符号和反斜杠的名称。

```bash
adb shell dumpsys SurfaceFlinger --list
adb shell dumpsys SurfaceFlinger --latency "'<layer-name>'"
adb shell dumpsys gfxinfo com.example.app framestats
adb shell dumpsys thermalservice
adb shell dumpsys powerstats
adb shell dumpsys meminfo com.example.app
```

命令输出也有权限、缓存窗口和厂商实现限制，我们用它确认“系统侧是否有数据”和“变化时间是否一致”就够了；数值与 PerfDog 一一相等是额外的要求，不作为预期。

#### 帧时间：SurfaceFlinger 与 FrameTimeline

我们先看 `--latency` 在 `android-17.0.0_r1` 源码里走的路径：`SurfaceFlinger.cpp` 把 `--latency` 分派给 `SurfaceFlinger::dumpStats()`。该函数先输出当前 pacesetter VSYNC（SurfaceFlinger 用作节奏参考的垂直同步信号）周期，再按完整 layer 名查找目标并调用 `Layer::dumpFrameStats()`。`Layer.cpp` 随后经 `Layer::getFrameStats()` 从对应 timeline 生成 `desiredPresentTimesNano`、`actualPresentTimesNano` 和 `frameReadyTimesNano` 三列。

这条源码路径能解释几个常见现象：

- `--latency` 只返回一行时，这一行是周期，单位为纳秒，查找 layer 之前就已输出；它和 0 FPS 是两回事。先用 `--list` 核对全名；旋转或 Surface 重建后再查一次。
- 名称对了也可能没有帧记录。`FrameTimeline::generateFrameStats()` 只遍历有限的显示帧历史，跳过实际呈现时间不大于 0 的显示帧，再按 layer ID 选取记录。让目标画面动起来，随即重采，别拿静止一段时间后的输出推算整场 FPS。
- `gfxinfo framestats` 主要反映 Android UI 工具包的近期帧。游戏直接用 OpenGL ES 或 Vulkan 绘制时，即使窗口里有 UI 帧记录，也不能拿它们推算游戏画面的呈现节奏。
- Android 12（API 31）起，可在 Perfetto 的 FrameTimeline 里对照预期和实际时间线，查哪一帧错过了截止时间。Perfetto 文档明确提示暂不支持 `SurfaceView`。遇到独立视频层或游戏层，用目标 layer 的呈现记录和应用自己的帧标记交叉检查，别拿主窗口的轨道代替。

`FrameTracer` 是 SurfaceFlinger 内记录部分帧时间戳和 fence（协调 GPU 与显示完成时序的同步对象）事件的模块；`--latency` 走的是上面这条 dumpStats 路径，和“直接读取 FrameTracer”是两回事。

<!-- gracker-diagram: ch17-07-14-sf-independent-check -->
![SurfaceFlinger 的独立帧核验](../../assets/diagrams/ch17/ch17-07-14-sf-independent-check.png)

图：--latency 沿 dumpStats、Layer 与 timeline 导出帧列，作为独立系统核验。 PerfDog 内部是否使用该路径，这张图说明不了；gfxinfo 对独立图形 Producer 的覆盖也不完整。

#### 温度与限频：`thermalservice`

系统温控服务的实现在：

`frameworks/base/services/core/java/com/android/server/power/thermal/ThermalManagerService.java`

服务通过 `Context.THERMAL_SERVICE` 发布，服务名是 `thermalservice`，所以核验命令应写成 `adb shell dumpsys thermalservice`。连接 HAL 时依次尝试 AIDL（Android Interface Definition Language，Android 接口定义语言）、Thermal HAL（Hardware Abstraction Layer，硬件抽象层） 2.0、1.1 和 1.0 兼容实现。

AIDL 接口位于：

`hardware/interfaces/thermal/aidl/android/hardware/thermal/IThermal.aidl`

它提供温度、按类型过滤的温度、CoolingDevice（降频、限流或风扇等冷却执行项）、静态阈值和温度变化回调。节流等级位于返回的 `Temperature.throttlingStatus`，HAL 里并没有 `getThrottlingStatus()` 这个方法。设备温控策略可能包含迟滞（阈值上下留出回差，避免状态反复切换）。AIDL 注释提醒，静态阈值只能作参考，要判断当前是否节流，我们查 `getTemperatures()` 的返回值或监听温度变化回调。

Android 10 引入 framework thermal service 和 Thermal HAL 2.0；Android 14 将 `IThermal` 从 HIDL（旧一代 HAL 接口描述语言）迁移到 AIDL。保留旧 HAL 回退是设备兼容策略，具体某台设备会不会暴露 CPU、GPU、NPU 和机身传感器，还要逐台确认。


#### 能耗：PowerStats 与 Battery Power 的统计范围

系统服务位于：

`frameworks/base/services/core/java/com/android/server/powerstats/PowerStatsService.java`

`dumpsys powerstats` 没列出硬件信息，先查权限和启动阶段。`PowerStatsService.onStart()` 会发布 `powerstats` Binder 服务，但要等到 `onBootCompleted()`，并且 HAL 初始化成功，才会创建 `mPowerStatsLogger`。`dump()` 先检查 `DUMP` 权限，记录器为空时只写错误日志就返回。能查到服务却没有数据时，我们等设备启动完成再试，并查看 `PowerStatsService` 日志。

正常输出会列出设备提供的硬件实体（`PowerEntity`）、能耗消费者（`EnergyConsumer`）和能量计通道（`Channel`）。通过 HAL 可以查询硬件在某个状态停留了多久，也可以读取累计能量。具体能否区分显示、CPU、GPU 和 Wi-Fi，要看设备实现。

`PowerStatsHALWrapper.getPowerStatsHalImpl()` 优先连接 AIDL 服务 `android.hardware.power.stats.IPowerStats/default`。如果 HAL 2.0 初始化失败，框架会回退到通过 JNI 调用原生代码的 HAL 1.0 实现。这个实现还能查驻留时间、读能量计，但查询 `EnergyConsumer` 信息和结果都会返回空数组。看不到分项时，先排查接口支持情况；空数组本身既算不上零能耗，也给不出 PerfDog 整机读数失效的结论。

PerfDog 官方把 Android Battery Power 描述为 Wi-Fi 模式下的整机 Current、Voltage 和 Power。PowerStats HAL 则可能提供硬件能量表或子系统累计能量，两者的对象、单位、采样周期和计算过程都可能不同。两者之间有没有直接依赖，要等工具厂商公开采集细节才能下结论。


#### CPU、内存、GPU 与网络

我们用 `dumpsys meminfo <package>` 核对 PSS 分类，但多进程应用要逐个确认进程，汇总规则也要与 PerfDog 选择项一致。CPU 还要区分 AppCPU/TotalCPU、规范化/未规范化以及采样窗口。

Android 没有向普通工具保证一套跨厂商一致的 GPU 利用率、频率和 Counter API。PerfDog 能否显示这些字段取决于机型适配与驱动接口，`gfxinfo` 也推不出 GPU 使用率，它主要是用来看应用图形与帧统计的。

常规 Network 的 Recv/Send 是流量观察。要解释延迟或丢包，还需要 PerfDog 网络分析、抓包、服务端日志或受控弱网记录来补依据。

### SoloPi 的复现能力与指标边界

拿到一份 SoloPi 报告，先查 APK 包名。下面的字段表对应 2026 年 10 月 21 日发布的 SoloPi `v1.0.3`（`com.alipay.hulu`）。这一版开源了录制回放和性能测试，可以在设备上复现操作、用悬浮窗查看指标，也能分析画面响应。一机多控（让多台设备同步执行一套操作）没有随这一版开源。

[2026 年 12 月 7 日发布的 SoloPiHarness 2.0.1](https://github.com/alipay/SoloPi/releases/tag/2.0.1) 是另一个包（`com.alipay.pi`）。发布说明确认的是从官方 2.0.0 APK 覆盖升级。项目列出的设备条件是 Android 8.0 及以上、`arm64-v8a` 或 `x86_64`；副屏操控另需 Android 14 及以上、本机 ADB 和无障碍服务，悬浮预览还要悬浮窗权限。换成 Harness 后，先重新验收脚本和采集字段；下表的实现和旧基线都留在 `v1.0.3` 这一边。

`v1.0.3` 的源码固定在 `47d12f4904488b9c4bab5db3b0d164a83df36519`，构建配置为 `appVersionName=1.0.3`、`versionCode=38`、AGP 4.0.2、compile/targetSdk 29 和 NDK 21.1.6352462。这个版本将控制用的 HTTP 服务限制在本机，校验动态补丁签名，加载已安装补丁时还会再次校验。上游提到的 Pixel 8（API 36）回归针对补丁和本机 HTTP 服务的改动，正式 APK 当时因 ADB 未授权没有重新装机回归。这里没有实测 APK，性能有没有变化、API 37 兼容与否，都从这批安全修复里看不出来。

对 `v1.0.3`，我们还要区分两种验收：原来 targetSdk 29 的 APK 能否在某台 API 37 设备上运行，以及把源码迁到 targetSdk 37 后，构建、权限、前台服务和存储是否符合要求。前者即使通过，也只对这份 APK、系统镜像和厂商配置有效。

Android 15 起，设备可能使用 16 KB 内存页。验收这类设备时，先用 `adb shell getconf PAGE_SIZE` 确认返回 `16384`，再检查 APK 打包对齐和原生库的 ELF 段对齐，实际加载插件。系统的 16 KB 兼容模式也能让部分未对齐的 App 运行，所以光看 App 能否启动还不够。


#### 准入验收项

验收时我们按下面的关卡逐项过，每一项都对照通过条件和失败信号。

| 关卡 | 通过条件 | 失败信号 |
|---|---|---|
| ADB 通道 | 设备内连接持续执行 shell | 授权或密钥失效、厂商断连 |
| 无障碍 | 公开 selector（控件筛选条件）能稳定读、点、输 | 多个节点冲突、回放命中错误 |
| 悬浮窗 | 可显示、拖动和关闭 | AppOp（系统对 App 单项能力的开关）拒绝、触摸冲突 |
| MediaProjection（系统屏幕捕获 API） | 每次录制重新授权并正常结束 | 黑屏、复用授权、前台服务失败 |
| 后台存活 | 切到被测 App 后服务与控制通道持续 | 脚本中止、通知消失 |
| 存储与导出 | CSV（逗号分隔表格文件）、截图和视频位于合规路径 | 旧共享目录写入失败 |
| 指标语义 | 每个字段与独立来源对读 | 固定 0、旧值、单位或进程归属错误 |
| 16 KB | 最终 APK 与动态插件均兼容 | native 库装载或插件加载失败 |

`v1.0.3` 通过 `AccessibilityUtil.buildCurrentNode()` 构建节点，辅助方法仍会反射调用非 SDK 接口 `AccessibilityNodeInfo.getSourceNodeId()`，失败时返回 0。Android 9 起逐步限制非 SDK 接口。回放时别把 0 当成唯一标识，改用公开的资源 ID、类名、文本、描述、窗口和节点范围组合定位，再确认实际点中的是哪个控件。

录屏拿到了用户授权，调 `getMediaProjection()` 却抛出 `SecurityException`，先查前台服务。Android 10 起，targetSdk 29 及以上的普通 App 要在清单里声明 `mediaProjection` 服务类型，获取投影和整个录制期间都要有该类型的前台服务在运行。SoloPi `v1.0.3` 的 `RecordService` 和 `SimpleRecordService` 都声明了这个类型。系统会按 UID 检查服务是否在运行，光看清单还不够。

每次录屏都要重新取得用户授权。一个会话只调用一次 `createVirtualDisplay()`。如果只是旋转屏幕后尺寸变了，可以对原来的虚拟显示调用 `resize()`，再用 `setSurface()` 换上匹配新尺寸的 Surface。

在 Android 14 及以上系统上，targetSdk 34 及以上的普通 App 除了声明 `FOREGROUND_SERVICE`，还要声明 `FOREGROUND_SERVICE_MEDIA_PROJECTION` 权限。先取得用户授权，再启动 `mediaProjection` 类型的前台服务，随后调用 `getMediaProjection()`。创建虚拟显示前要注册 `MediaProjection.Callback`，漏掉这一步会抛出 `IllegalStateException`。复用授权结果或用同一个令牌再次创建虚拟显示，可能抛出 `SecurityException`。

在 Android 15 及以上系统上，targetSdk 35 及以上的 App 从 `BOOT_COMPLETED` 广播接收器启动 `mediaProjection` 前台服务，系统会抛出 `ForegroundServiceStartNotAllowedException`。设备重启后，自动化脚本要等用户重新授权再开始录屏。

Android 15 QPR1 起，锁屏会自动停止投影，用户也可以从状态栏停止。验收时不妨录到一半锁屏，检查 `MediaProjection.Callback.onStop()` 是否触发、虚拟显示和 Surface 是否释放。把提前结束的轮次单列，别把录屏中断误判为画面已经稳定。

<!-- gracker-diagram: ch17-07-19-projection-stop -->
![投影授权与结束路径](../../assets/diagrams/ch17/ch17-07-19-projection-stop.png)

图：每个录制会话重新授权，按 target 声明前台服务，并处理系统提前终止。 Android 15 QPR1 起锁屏会停止投影；视觉稳定要和 TTID、TTFD 分开记。

#### 字段含义的逐项标注

下表按 `v1.0.3` 源码列出各字段的采集路径，以及读数时要留意的条件。

| 字段 | 公开源码路径 | 使用边界 |
|---|---|---|
| CPU | 高权限 shell 读取 `/proc/stat` 与 <code>/<wbr>proc/<wbr>&lt;pid&gt;/<wbr>stat</code> | 依赖 ADB、PID（进程号）和 procfs（`/proc` 虚拟文件系统）；多进程要核对归属 |
| PSS | API 29 以下调用 <code>get<wbr>Process<wbr>Memory<wbr>Info<wbr>(pids)</code>；API 29 起通过高权限 shell 解析 `dumpsys meminfo` 的 `TOTAL` 行 | Android 10+ 普通 App 的跨 UID（Linux 用户标识，通常对应 App 身份）查询受限；该源码已切换到 shell 路径，需核对授权、PID 和文本列含义 |
| Private Dirty（进程独占且已修改的物理页） | 与 PSS 使用同一 SDK 分支；旧系统取 <code>get<wbr>Total<wbr>Private<wbr>Dirty<wbr>()</code>，API 29 起解析同一 `TOTAL` 行 | 依赖权限和文本格式；命令成功不代表固定列仍对应原指标 |
| 网络 | 高权限 shell 读取 <code>/<wbr>proc/<wbr>&lt;pid&gt;/<wbr>net/<wbr>dev</code> 中写死的 `wlan0`，或使用全局 TrafficStats | 前者是 network namespace（网络命名空间）的接口计数，后者含全机流量，均不是目标进程精确字节；蜂窝网络或接口名变化时，`wlan0` 路径不能代表当前流量 |
| FPS | 解析 <code>dumpsys gfxinfo ... framestats</code> 的 `IntendedVsync` 与 `FrameCompleted`，结合屏幕周期估算 | 属于 UI 帧统计估算，不能当作 Surface 的实际呈现帧率；Activity 匹配、文本格式和刷新率都需验收，不替代 FrameTimeline |
| 视觉响应 | MediaProjection 录屏，交给 `hulu_screenRecord` 插件做视频差分 | 从触摸结束计到插件判定的时间点。页面是否可交互、系统 TTID 和 TTFD 要另查 |
| 电流/功率 | `BatteryInfo` 读取 `BatteryManager` 的瞬时电流，结合电池电压估算功率 | 属性不支持时也可能读到一对 0。接口一旦被标为不可用，API 26 起后续调用返回 `{-1, -1}`，不会再走旧的 sysfs 路径 |

有录屏文件却没有响应耗时，先查 `hulu_screenRecord`。这个插件会在 App 进程里执行代码，只安装来源可信、经过授权的版本，装好后重启 SoloPi。冷启动和暖启动的 `startup-time` 不依赖它。

手动录屏时，`RecordService.notifyTouchEnd()` 取录屏开始后第一次有效抬手相对录屏起点的时间 `t1`。`VideoAnalyzer` 用插件返回的时间 `t2` 减去 `t1`。缺插件会报分析失败，差值小于等于 0 也不会加入结果列表。复查时保留原视频、插件版本和差分参数，对照画面确认插件选中了哪一帧，别把缺失结果补成 0 ms。

脚本跑通了，字段也可能不可信。以 `v1.0.3` 为例：

- **内存**：`MemoryTools` 在 API 29 起取 `TOTAL` 后的前两列。对照 Android 17 的 `ActivityThread.dumpMemInfoTable()`，普通表里是 PSS 和 Private Dirty，详细表的第二列却是 Pss Clean。保留同一 PID 的原始表头和总计行，别拿下面的 `TOTAL PSS:` 摘要去对列。换用普通 App 的 `getProcessMemoryInfo()` 也有局限：Android 10 起，跨 UID 查询会得到零值，采样太密还可能重复上次的结果。
- **刷新率**：`FpsUtil` 只在 `FPS_PERIOD` 为空时读 `SurfaceFlinger --latency` 的首行。输出为空或首行解析失败时，缓存的就是 60 Hz 的回退值。中途切换刷新率，事后再查首行，看到的周期未必和 SoloPi 用的一样。我们在采集前后各查一次，周期变了就固定刷新率，重启采集进程再测。
- **帧率**：画面没怎么动，SoloPi 的 FPS 怎么还接近刷新率？`FpsUtil` 从最后一帧的 `FrameCompleted` 往前取一秒，把每帧耗时除以刷新周期，向上取整后累加。如果占用的周期数少于一秒的总周期数，它会把剩余周期数加到帧数上。反过来，没解析到有效帧时也可能返回 0。遇到这两种读数，先看 `framestats` 里有几行有效记录，再查目标图层的实际呈现时间。
- **记录缺口**：`FpsUtil` 返回 0 时，`FpsTools.getCurrentInfo()` 显示 `-`。`record()` 只在 FPS 大于 0 时追加帧率和卡顿数据，所以记录里可能少一段样本。`BatteryInfo.record()` 却会把电流和功率的异常返回值也写进去。对齐时间轴时要分别检查缺口和异常值。
- **电流和功率都为 0**：设备不支持 `BATTERY_PROPERTY_CURRENT_NOW` 时，`getLongProperty()` 返回 `Long.MIN_VALUE`。这个值会触发 `BatteryInfo` 的越界判断，当次返回 `{0, 0}`，后续才返回 `{-1, -1}`。如果连 `BatteryManager` 都没拿到，当次就返回 `{-1, -1}`。先核对原始返回值和 `BatteryInfo` 日志，确认是采集失败再标为不可用。
- **电流单位**：系统返回的是微安，放电为负。`BatteryInfo` 先反转符号，直到有效电流的绝对值超过 100000 微安，才把 `needProcess` 设为 `true`，从这次起除以 1000 换算成毫安。点“清零”也不会重置这个开关。对比两轮数据前，先用原始电流和充放电状态核对方向与单位。
- **平均功率**：`BatteryInfo` 分别统计电流和功率，只在读数变化时才把新值计入各自的平均值。`startRecord()` 调用 `trigger()` 清零了累计值和计数，却保留了上次的读数。如果新一轮的首个功率值和上次相同，原始记录里能看到它，平均功率却可能一直显示 0，直到读数发生变化。要估算整段操作的平均功率，先核对瞬时功率的单位和异常值，再按时间戳给每段读数加权。

每个字段分别标注 `verified`（已核验）、`degraded`（降级）、`unavailable`（不可用）或 `unknown`（未知）。视觉响应可以补充说明用户等了多久，启动的 TTID、TTFD 和完整绘制上报时机另记。


录制回放的性能价值来自路径一致性。我们固定数据、账号、刷新率和动画，用状态等待替代无条件的固定 sleep（无条件暂停）；正式轮次前先跑正确性，通过后再启用 PerfDog、Macrobenchmark 或 Perfetto。回放失败率与性能结果分开统计，避免把等待控件超时当成 App 变慢。


### Emmagee 的历史定位

Emmagee `V2.5.1` 发布于 2017 年 8 月 25 日，上游 `master` 最后提交于 2018 年 3 月 16 日，README 已明确 Android 7.0 不受支持。它的目标 PID、前台 Activity、CPU、PSS、流量和电流依赖受限的进程枚举、`/proc`、跨 UID API、旧 sysfs 或 root shell。上游没有提供可核验的 Android 17 适配依据，采样失败时，仅凭“降低精度”解释不了；Android 17 回归也不直接用它。

旧 CSV 我们只在原工具、原版本、相近设备与系统条件下阅读。缺少版本和统计方式说明时，把数值当作背景材料，不重新接入、补跑，也不与 PerfDog/SoloPi 当前字段直接换算。


### 三种工具怎样协作

固定操作、观察外部指标和做自动化回归，分别用 SoloPi、PerfDog 和 Macrobenchmark。需要定位原因时，再对照 Perfetto 时间线。

| <span style="white-space:nowrap">工具</span> | 主要职责 | 不应负责 |
|---|---|---|
| <span style="white-space:nowrap">SoloPi</span> | 固定操作、回放、视觉响应和现场辅助 | 根因、线上分布或跨工具指标真值 |
| <span style="white-space:nowrap">PerfDog 常规指标</span> | 外部帧、CPU、内存、温度与功耗趋势 | 单凭曲线证明函数和线程级因果 |
| <span style="white-space:nowrap">Macrobenchmark</span> | 受控编译/启动状态下的可重复基准 | 第三方 App 和真实用户分布 |
| <span style="white-space:nowrap">Perfetto</span> | 调度、Binder、渲染、I/O 与系统时间线 | 业务正确性断言 |

我们也可以用确定性的 UI Automator 脚本替代 SoloPi。只在隔离设备上用测试账号操作，按需授权受限设置和无线 ADB。录屏、截图和 CSV 都要脱敏，限定访问范围和保留期限。

### 结论

PerfDog 仍适合作为低接入成本的实验室观测工具，SoloPi 适合经过逐项验收后的操作复现，Emmagee 只留作历史解释。可靠使用依赖四条纪律：

- 先确认窗口、可用指标与连接模式，再开始采集。
- 把设备、温度、刷新率、网络和脚本写进报告。
- 用帧时间分布、长帧和热稳定曲线补足平均 FPS。
- 把 PerfDog 的异常区间交给 Perfetto、Profiler、Macrobenchmark 或源码 trace 继续验证。

工具给出的数值，只有在计算方式和条件都可复现时才有工程意义。

## 设备能力基线与跨设备比较

场景工具发现应用回归后，我们还要回答“是这台设备不行，还是这个版本不行”，设备 Benchmark 补上的就是硬件能力这一半。读分数有一条前提：不同版本、温度和系统策略下的分数要分开看，直接放在一起比会得出错误结论。

### 设备基线与 App 数据的分工

Benchmark 用统一任务测量设备在特定条件下的表现；本文所说的设备基线，是在固定工具、版本和环境下保存的设备参照数据。Geekbench、3DMark、PCMark、安兔兔和 Speedometer 给设备施加固定负载，描述 CPU、GPU、存储或浏览器执行路径的能力；线上 APM、Macrobenchmark 和业务场景 trace 描述 App 在指定版本、账号、网络和数据规模下的体验。两类数据各回答一半问题，放在一起互相解释才有价值，单拿一类都会丢掉另一半。

下面三种说法都把结论下过了头：

- “Geekbench 单核高，所以 App 冷启动一定快。”
- “3DMark 稳定性高，所以列表滚动一定稳定。”
- “安兔兔总分高，所以 SQLite 事务一定快。”

更稳妥的表达是：某项设备分数提示了可能的资源上限；它有没有真的限制当前 App，我们要用启动、帧时间、I/O（Input/Output，输入输出，此处主要指存储读写）、内存和功耗数据逐项验证。

### 版本号与分数可比性

分数是否可比，先看版本号。测试报告至少要记录三个版本：Benchmark 应用版本、应用内测试项目版本、被测系统与驱动版本；只写“3DMark 最新版”或“Geekbench 6”，别人复现不了结果。

下表列出本章采用的版本与比较规则，下载版本的核对日期另行注明。表中的 workload 指工具内一组固定的测试任务：

| 工具 | 当前状态 | 可比性规则 | Android 17 项目的建议 |
|---|---|---|---|
| Geekbench 7 | 2026-07-23 发布；2026-10-22 核对官方下载页，要求 Android 12+、4 GB RAM | CPU、GPU 工作负载和多核规则相对 Geekbench 6 均有改动，不能把两个大版本的分数放进同一时间序列 | 新建 Geekbench 7 基线；已有 Geekbench 6 数据冻结在独立字段 |
| Geekbench 6 | 保留其公开 Benchmark Internals 作为可审计的工作负载样本 | 同一大版本也要保存精确应用版本；没有官方兼容声明时，按精确版本比较 | 用于维护既有 GB6 设备库，不再向 GB7 字段写入 |
| 3DMark Android | 2026-12-18 查发布说明：2.7.5130（2026-11-26）修复了 Android 12 以前系统上的界面崩溃；2.7.5086 已将目标 API 升至 36 | 应用版本和 Wild Life、Steel Nomad Light 等测试版本是两套编号 | 从设置页记录应用版本、测试名、测试版本和模式，按相同测试版本和模式比较 |
| PCMark Android | 2026-12-18 查发布说明：3.1.4119（2026-10-26），目标 SDK 36 | 3.1 与 3.0 总分大致可比，子项可能有差异；Work 3.0、Storage 2.0 不可与旧测试混比 | 新报告固定 Work 3.0 或 Storage 2.0，记录测试版本和系统 WebView 版本 |
| 安兔兔 | 2027-01-02 查下载页：Android 应用和标准、精简、x86 三种 3D 资源包均为 V12.0.5（2026-12-25） | V11 和 V10 因测试项变化不可比；V12 另建字段，没有官方兼容声明就不跨大版本合并；跨系统分数不用于工程回归 | 分别记录应用、资源包版本、模式和分项，标准包与精简包分开比较 |
| Speedometer | 本章固定使用 3.1 | 3.1 修正了测量框架；不要把 3.0 和 3.1 混在一组 | 固定 Speedometer、浏览器或 WebView、系统和电源状态 |
| Vellamo | 本章采用 Qualcomm 2012 年套件介绍解释历史字段，不据此声明当前版本可用 | 历史报告只能在原工具、原版本和相近环境内阅读 | 冻结旧数据，不再补录 Android 17 新设备 |

Geekbench 7 于 2026 年 7 月 23 日发布。当前设备库若已积累大量 Geekbench 6 数据，旧列保持原样，我们增加 `geekbench_major=7` 和新分数字段，等样本覆盖率足够后再迁移设备分档规则。

<!-- gracker-diagram: ch17-07-22-version-comparability -->
![分数身份与序列迁移](../../assets/diagrams/ch17/ch17-07-22-version-comparability.png)

图：分数先绑定应用、测试与运行环境，评分体系变化后另建序列。 没有官方换算依据时不跨大版本折算，也不覆盖旧设备字段。

团队设备实验室还要核对商业许可。3DMark Android 的免费下载仅限非商业用途，专业用户须取得商业许可或适用的媒体许可。PCMark Android 官网为企业、政府和商业用户提供 Professional Edition；Single-Seat License 同一时间只允许一台设备，同时测试多台需要 Site License。个人免费下载和实验室批量测试的使用条件应分别确认。

### 工具分工：先选问题，再选分数

我们先定要回答的问题，再从下表选首选信号；右边一列提醒这个信号之外还有哪些问题要另找依据。

| 要回答的问题 | 首选信号 | 它没有回答什么 |
|---|---|---|
| 单线程通用 CPU 容量怎样 | Geekbench CPU single-core（单核） | App 主线程具体花在 Java、Binder（Android 跨进程通信）、I/O 还是锁等待 |
| 受控工作负载的多线程吞吐怎样 | Geekbench CPU multi-core（多核） | App 是否具备可并行任务、线程池是否合理 |
| GPU Compute（通用计算）容量怎样 | Geekbench GPU（Vulkan / OpenCL） | 图形渲染帧率、合成、触控延迟 |
| 重图形短时性能怎样 | 3DMark 指定图形测试 | 普通 View 或 Compose 页面是否卡顿 |
| 重图形持续性能怎样 | 3DMark Stress Test 的循环曲线 | App 自身的帧生成、资产加载和网络抖动 |
| WebView、视频、文档、图片、数据处理的组合表现怎样 | PCMark Work 3.0 子项 | 单个业务页面的启动或交互时延 |
| 内部存储、外部存储和 SQLite 组合表现怎样 | PCMark Storage 2.0 子项 | 某个文件系统调用、Room 查询或数据库事务的根因 |
| 浏览器前端交互执行路径怎样 | Speedometer 3.1 | 网络速度、服务端耗时、App 内 WebView 的完整链路 |
| 面向大众的设备综合档位怎样 | 安兔兔固定大版本的总分与子项 | 单项资源瓶颈和 App 性能因果 |

分数命名也要带上工具语义。`gpu_score` 这样的字段会把 Geekbench Compute 和 3DMark Graphics 混在一起，建议写成 `gb7_vulkan_compute`、`3dmark_wild_life_v1_score` 和 `3dmark_wild_life_stability`。字段名中的工具、大版本、测试和 API 共同说明分数来自哪套规则。

### Geekbench 分数作为代理变量

代理变量是间接反映目标能力的信号，帮我们提出假设；验证假设还是要靠 App 自身的直接测量。

#### Geekbench 6 的单核分数由什么组成

Geekbench 6 的公开内部文档说明：各工作负载按参考系统归一化，同一整数或浮点分组内取几何均值，再把两组分数按 65% 与 35% 做加权算术平均，分别得到单核和多核综合分。分数翻倍只描述这套固定负载与评分规则下的相对表现，推广到任意 App 代码就超出了它的范围。

<!-- gracker-diagram: ch17-07-23-geekbench-score -->
![Geekbench 6 的两层评分](../../assets/diagrams/ch17/ch17-07-23-geekbench-score.png)

图：归一化后的工作负载先按组取几何均值，再按整数 65%、浮点 35% 算术加权。 单核与多核分别组合；综合分和 App 耗时之间没有直接换算关系。

我们在下表把公开工作负载映射到 Android 工程问题。表中的“可提出假设”只用于确定下一步测量方向：

| Geekbench 6 工作负载 | 主要资源或算法 | 可提出的 Android 假设 | App 内验证方式 |
|---|---|---|---|
| File Compression（LZ4、ZSTD、AES、SHA1） | 整数、内存访问、压缩与加密指令 | 安装包解压、离线资源解压或同步加密可能受 CPU 限制 | 对 App 使用的压缩库、数据规模和线程模式做 Microbenchmark（Jetpack 微基准测试） |
| Navigation（Dijkstra、OpenStreetMap 数据） | 图算法、分支和内存访问 | 离线路径规划或大型关系图计算可能受单线程容量影响 | 对业务图规模采样，并在目标机型上测端到端耗时 |
| HTML5 Browser | 无界面浏览器中的 HTML 解析、CSS 布局和二维绘制，使用 Gumbo、litehtml 等库 | 网页解析、布局或绘制可能受单线程容量影响；该子项不直接衡量 JavaScript 引擎性能 | 用目标 WebView 版本跑页面 trace；不能把该子项当作 Chrome 或 WebView 分数 |
| PDF Renderer（PDFium） | 文档解析与栅格化 | PDF 首屏或翻页可能受 CPU 和内存共同影响 | 固定 PDF 文件，在 App 使用的 PDF 组件中测首屏和逐页时间 |
| Photo Library / Image Editing | 相册工作负载包含图片编解码、SQLite 和部分 ML（Machine Learning，机器学习）；图像编辑类工作负载覆盖滤镜等处理 | 相册扫描、缩略图生成或编辑可能受 CPU、内存和指令集影响 | 复用业务图片格式、分辨率和模型做 Macrobenchmark 或业务基准 |
| Clang、Text Processing、Asset Compression | 编译、正则、SQLite、纹理及几何资产压缩 | 文本处理、开发工具或图形资源处理流程可能有相近计算特征 | 对业务库直接基准；不要把 Text Processing 等同于 JSON 解析 |

“单核分数影响 JSON 解析”这个判断过于确定。Geekbench 6 跑的是通用工作负载，并未搭载业务自己的 JSON 库、序列化模型和数据规模，只能给出通用单线程容量线索；JSON、protobuf（二进制序列化格式）、XML inflate（从布局 XML 创建 View）、Compose measure/layout（测量与布局）和 `RecyclerView` bind（把数据绑定到列表项）仍要分别测量。I/O 等待、锁竞争或 Binder 往返占比高时，单核分数的解释力会更弱。

ARM 设备还可能按运行时能力使用 AES、SHA、FP16、Dot Product、I8MM 等加密、半精度浮点、点积或整数矩阵指令。两个设备的分差有时来自特定指令路径，而业务实现未必走同一条路径。跨 SoC 解释子项时，我们要核对 App 使用的库、`arm64-v8a` 这类目标 ABI（Application Binary Interface，应用二进制接口，例如 `arm64-v8a`）、编译选项和硬件加速路径。


#### 多核分数的 shared-task（共享任务） 模型

Geekbench 6 相对 Geekbench 5 改用 shared-task 模型，让多个线程协作处理同一批任务，纳入线程协调和共享数据带来的成本。2026 年 7 月 23 日发布的 Geekbench 7 又调整了规则：只有在对应现实任务适合并行时才进入多线程套件，例如其 HTML5 Browser 不进入多线程测试。

所以“App 开八个线程会快多少”这个问题，GB6 和 GB7 的多核分数都直接回答不了。我们先检查任务依赖、可并行比例、调度优先级、线程池拥塞和内存带宽；多核总分再高，主线程上的串行关键路径也不会自动变短。

#### Compute 分数的适用范围

Geekbench 6 的 GPU Benchmark 测的是计算负载。按 2024 年 5 月的内部文档，选 Vulkan 或 OpenCL 时，相应的最低 API 版本都是 1.2。各子项分数取几何均值得到综合分。用它估计图像处理、机器学习或视频处理的计算能力时，先确认业务走的是哪条计算路径。

游戏和 Android UI 还涉及顶点与像素着色、光栅化、纹理、内存带宽、SurfaceFlinger 合成、显示刷新和帧调度。Compute 分数覆盖不到从 App 生成帧到屏幕显示的完整流程。我们分析渲染问题时，应改看 3DMark Graphics、Perfetto、FrameTimeline 和 App 自身帧数据。


### 3DMark 的峰值、持续性能与温控

#### 选择设备能稳定完成的测试

3DMark Android 会根据设备能力推荐测试，我们要做的是从中挑设备能稳定完成的负载。本项目常见的几种如下：

| 测试 | 适用对象 | 读取结果时的重点 |
|---|---|---|
| Wild Life | Android 10 及以上、Vulkan 1.1、至少 3 GB RAM | 短时 Graphics score、平均帧率以及同型号分布 |
| Wild Life Extreme | 在 Wild Life 基础要求上，还需支持 16 级各向异性过滤，并能稳定完成更重的 Vulkan 负载 | 重负载下的性能上限；低帧率本身不代表测试异常 |
| Steel Nomad Light | Android 10 及以上、Vulkan 1.1；支持 ASTC 硬件纹理压缩时至少 8 GB RAM，不支持时至少 16 GB | 先查 GPU 的 ASTC 支持情况，再按内存选测试；不满足条件时改用较轻的非光追负载 |
| Solar Bay | Android 12+、4 GB RAM、Vulkan 1.1 并支持 ray query；还要按 UL 的详细清单核对扩展、设备上限和着色器特性 | ray query 用于查询光线与场景的相交情况，光追成绩不代表传统栅格化帧率 |
| Sling Shot / Sling Shot Extreme | 旧设备与历史 OpenGL ES、Vulkan 数据 | 区分图形 API；Sling Shot Extreme 的 Vulkan v3.0 分数不可与此前的 Vulkan 结果比较，也不与 Wild Life 换算 |

标准测试、Extreme、Stress 和 Unlimited 模式的结果要分别存储，只留一个 `3dmark_score` 会丢掉模式信息。Wild Life 的 Unlimited 模式离屏运行，使用固定帧时间步，并排除垂直同步和显示分辨率缩放等因素的影响；它适合比较芯片在固定负载下的表现，游戏实际呈现帧率还是要另外测。

官方发布说明还规定，Wild Life 普通模式在任一区间超过 60 FPS 时显示 `Maxed out`；Sling Shot 和 Sling Shot Extreme 也有相应规则。遇到该状态，应保留原始状态和测试版本，改用工具推荐的更重测试，或另建 Unlimited 序列。它既不写成 `0`，也不当作有效的 60 FPS 成绩，更不自行补出分数。


#### Stability 需要和帧率共同解释

Wild Life 普通测试跑一分钟。Stress Test 用相同场景连续跑二十轮，观察帧率和温度怎么变。我们在 Android 端把应用显示的 stability、最好和最差轮次、每轮帧率曲线及热状态一起存下来。

常见的 97% 通过线来自 UL 的 PC 版说明。PC 版用最差一轮的平均帧率除以最好一轮的平均帧率，再乘以 100%，要求所有循环都跑完且结果至少为 97%。这条通过线属于 PC 版；Android 端的 stability 按应用显示的值记录，App 的验收门槛另定。

看曲线时注意两种情况：

- stability 高但每轮帧率都低，说明的只是表现稳定，性能是否足够要看帧率本身。
- 首轮帧率高、后续循环明显下降时，峰值性能和持续性能要分别评价。

要解释游戏体验，还要在游戏自己的固定场景里采集帧时间、CPU/GPU 频率、功耗和温控事件。

<!-- gracker-diagram: ch17-07-27-stress-results -->
![持续性能必须保留整条曲线](../../assets/diagrams/ch17/ch17-07-27-stress-results.png)

图：二十轮记录最好、最差和变化过程，区分性能水平与稳定程度。 PC 产品的 97% 通过条件属于 PC 版，Android App 门槛要另定。

#### 热数据的记录方式

Android 10（API 29）起，应用可以用 `PowerManager.getCurrentThermalStatus()` 读取整机温控等级，范围从 `NONE` 到 `SHUTDOWN`。Android 8 和 9 上没有这个接口，报告里记为不可用，别填 `NONE`。

在 `android-17.0.0_r1` 的默认设备路径上，`getCurrentThermalStatus()` 读的是服务缓存的 `mStatus`。初值是 `NONE`。若没有通过 shell 覆写，`ThermalManagerService.onTemperatureMapChangedLocked()` 从 `NONE` 开始，取 `TYPE_SKIN` 传感器上报的最大节流等级。如果系统启用了按设备区分温控状态的功能，虚拟设备又采用了自定义温控策略，`PowerManager` 会按设备 ID 另行查询。

读到 `THERMAL_STATUS_NONE`，先看 `dumpsys thermalservice` 里的 `HAL Ready` 和 `IsStatusOverride`。HAL 还没就绪或状态已被覆写，就别用这个值判定设备已经冷却。把 `Cached temperatures` 和 `Current temperatures from HAL` 分开看；厂商可以按节流等级映射温度读数。判断 CPU 或 GPU 有没有局部限频，还得对照同一台设备的温度和频率曲线。

内核侧以 `android17-6.18-2026-06_r6` 为源码基线。`/sys` 下的内核设备接口 thermal sysfs 文档说明，`thermal_zone` 暴露当前温度与 trip point（触发温控动作的阈值），cooling device（降频、限流或风扇等冷却执行项）参与温控。量产设备对传感器名称、可见性和温度标定的实现不同，两个厂商的 `thermal_zone0` 数值直接横向比较没有意义。

做温控测试时，我们更关心同一设备的相对变化：起始表面温度、每轮温度或 thermal status、首轮到稳定轮的性能衰减，以及冷却回基线所需时间。

<!-- gracker-diagram: ch17-07-28-thermal-status-scope -->
![框架温控等级与局部限频](../../assets/diagrams/ch17/ch17-07-28-thermal-status-scope.png)

图：Android 17 默认设备未被 shell 覆写状态时，框架按 SKIN 传感器的最大节流等级更新状态。读到 NONE 仍要查 HAL 是否就绪，并核对 CPU、GPU 的实际频率。

### PCMark 工作负载与总分

PCMark Android 3.1.4119 把目标 SDK 提升到 36，并更新 Firebase 库，修复应用可能无响应的问题。应用升级后，我们先到设置页确认测试版本。Work 3.0 包含 Web Browsing、Video Editing、Writing、Photo Editing 和 Data Manipulation；Storage 2.0 覆盖内部存储、外部存储和 SQLite 数据库操作。

读旧报告时要留意 3.1.4113（2026 年 6 月 15 日）这次更新。当时应用以 SDK 35 为目标，更新了支持 16 KB 页面大小的库，并修复 Storage 测试不返回最终分数的问题。部分旧调试输出曾把吞吐量 `KB/s` 误标为时延 `ms`；阅读旧日志时要核对输出项与工具版本，按标签直接当成单次 I/O 时延会读错。库支持 16 KB，和“所有 Android 17 设备与测试路径都已验收”是两回事。

这些子项比总分更接近 Android 业务，但仍需注意实现差异：

- Web Browsing 3.0 使用系统 Android WebView。系统更新后，即使 PCMark 应用版本不变，执行引擎也可能变化，因此要记录 `com.google.android.webview` 或设备实际 WebView provider（提供 WebView 实现的应用包）的版本。
- Video Editing 3.0 使用 `MediaCodec`、ExoPlayer 和 OpenGL ES 2.0，反映一套固定的媒体处理流程；App 的编解码参数、滤镜和文件格式要另行测量。
- Writing 3.0 使用 Android `EditText` 与 `PdfDocument`，适合作为文档工作负载背景；业务编辑器仍要单独测量。
- Storage 2.0 的 Database 子项使用 SQLite，但 App 的 schema（表、列和约束的结构）、index（索引）、transaction（事务）、WAL（Write-Ahead Logging，预写式日志）、文件系统和缓存状态都会改变结果。

PCMark 3.1 发布说明指出，3.1 与 3.0 总体分数大致可比，同时明确建议在相同 workload 版本间比较。工程回归按更严格的后一句来：版本或 workload 变化就切分时间序列。Work 3.0、Storage 2.0 与 Work 2.0、Storage 1.0 同样分开，各自成序列。自 3.0 起，Work 2.0、Work 1.0、Storage 1.0 和 Computer Vision 已停止支持并从应用移除；旧报告只能按原版本解释，为了延续旧序列去安装旧版补测新设备，没有必要。


### 存储专项 Benchmark 的协议

存储工具描述的是“这台设备在这套路径、参数和缓存状态下”的 I/O 背景；App 哪个文件、线程或 SQL 慢，一次 `write()` 有没有持久化到闪存，都要另外取证。从分数到业务结论，我们还要补上 App 路径、调用栈、事务、查询计划与用户场景。

#### AndroBench、A1 SD Bench 与现代替代

AndroBench 的 2012 年论文确认，测试覆盖顺序与随机 I/O，以及 SQLite 插入、更新和删除事务的吞吐。公开摘要和两页预览没有给出完整方法学，文件大小、随机块大小和重复次数从这些材料里确定不了。A1 SD Bench 的具体模式、测试路径和缓存处理，也应按留存的 APK 与对应版本文档核对，工具名称和旧截图都推断不出这些。

两者仅用于解释历史报告，新设备库的默认基线另选现代工具。历史结果应附 APK 版本、文件 hash（用于识别文件内容的指纹）、模式和完整参数；缺少文件大小、block size（每次读写的数据块大小）、同步方式或汇总规则时，就别和现代工具放在一组里直接比。小文件测试还可能主要反映 page cache（内核把近期文件内容保留在内存中的页缓存）、write buffer（暂存待写数据的缓冲区）和设备短时吞吐，所以小文件成绩先按“缓存与短时吞吐”来理解，闪存的持续性能另测。

现代设备实验室里，我们优先选择协议可审计的工具或业务自建基准：

- CPDT（Cross Platform Disk Test）的固定源码提供文件大小、write buffering（写入缓冲）与 in-memory caching（内存缓存）选项，保存 4 KiB random 读写摘要并导出 CSV。它采用单线程、无并行 I/O 队列的测试路径，高 QD 吞吐从这条路径上是推不出来的；使用前仍要验证该版本能否在 API 37 上正确运行。
- PCMark Storage 2.0 提供内部、外部与 SQLite 的组合 workload，但输出仍是工作负载分数；UFS（Universal Flash Storage，移动设备常用的闪存接口）设备本身的原始吞吐要另测。
- 要判断业务耗时，在目标 App 实际目录中复用相同文件格式、SQLite schema、事务、同步语义和线程模型，直接计时。

#### 四类指标与必要参数

IOPS（Input/Output Operations Per Second）表示每秒完成的 I/O 次数，latency 表示单次操作的等待时间。两者都要连同 block size 和 QD（queue depth，已提交但尚未完成的请求数）记录。`direct` 表示尽量绕过页缓存，`buffered` 表示经过页缓存；`sync` 语义则说明何时停止计时，例如数据只进入内核缓存，还是等待同步调用返回。

| 指标 | 必填参数 | 可提出的假设 | 不能直接解释 |
|---|---|---|---|
| 顺序读吞吐 | 文件、buffer size、cache 状态、并发 | 大资源连续读取上限 | 大量小文件冷启动 |
| 顺序写吞吐 | 文件、buffer size、direct/buffered、sync 语义 | 下载、导出、批量日志 | 单事务 commit 延迟 |
| 随机读 IOPS/latency | block、范围、QD、线程、分布 | 小块读取与索引背景 | 目录扫描和反序列化 CPU |
| 随机写 IOPS/latency | 上述参数 + 同步频率和预分配 | 数据库日志与元数据更新风险 | 业务事务设计是否合理 |

IOPS 脱离 block size 和 QD 就没有工程意义。吞吐越高越好，差的轮次表现为数值偏低，多轮报告看中位数与 P10（第 10 百分位）；latency 越低越好，单次操作看 p50、p95 和 p99。MAD（median absolute deviation，中位数绝对偏差）描述样本相对中位数的离散程度。只有五轮时分位数还不稳定，我们建议报告 median、min/max 与 MAD。


#### 路径、缓存与持久化语义

同一个分数换一条存储路径，含义就变了。我们在下表列出各路径的访问模型，以及读数时要留意的条件。

| 路径 | Android 17 访问模型 | 结果边界 |
|---|---|---|
| `filesDir` / `cacheDir` / database | App 私有内部存储 | 接近业务私有数据，但仍包含加密、文件系统和内核缓存 |
| `getExternalFilesDir()` | App-specific external（系统分配给该 App 的外部存储目录） | 可能位于共享或可移除卷，不能假设永远可用 |
| MediaStore | 媒体集合、权限与 ContentProvider | 包含 Binder、元数据和介质路径 |
| SAF（Storage Access Framework） | 用户授权的 URI（资源标识符）或 directory tree（目录子树） | 包含 DocumentsProvider（向系统暴露文档的内容提供程序）与底层介质 |
| SD / USB | 卷、文件系统、读卡器和授权 | 不只代表卡片本身 |
| RAM | 内存复制或内存文件 | 不进入闪存排名 |

普通 buffered write 返回时，数据可能还只停留在 page cache 里。`fsync` 同步文件数据及相关元数据；`fdatasync` 同步数据与后续读取所必需的元数据。测试把同步等待计入耗时并检查错误；新建、重命名等操作若要求目录项也持久化，还需按文件系统协议同步父目录。文件同步完成只说明到了这一步，整个创建或替换流程在断电后能否恢复，还要看目录项有没有一起持久化。

cold read（目标数据不在页缓存）、warm read（目标数据已缓存）和 reboot 后首次读取是三组不同实验；重启之后固件、服务或预加载仍可能改变缓存。`drop_caches` 改变整机缓存状态，需要适当权限或受支持的测试通道，可能影响其他工作；受控冷缓存实验须记录方法与恢复步骤，和真实用户场景基线分开。剩余空间、文件系统 GC、discard、加密、温度、后台扫描和系统更新也要记录。

<!-- gracker-diagram: ch17-07-31-storage-durability -->
![缓存返回、文件同步与目录项](../../assets/diagrams/ch17/ch17-07-31-storage-durability.png)

图：分别确定写入返回、文件同步完成和命名操作持久化的计时终点。 同步要检查错误并匹配文件系统协议；冷、热缓存与重启实验分别建基线。

SQLite 分数也使用工具自己的表、索引、journal（事务日志）和 transaction。业务验证要检查批量写是否放在同一 transaction，并记录 WAL、`synchronous`（写入持久化强度）、checkpoint（把 WAL 内容合并回主数据库）、N+1 查询（一次主查询后又逐行追加查询）、索引和 `EXPLAIN QUERY PLAN`（查看 SQLite 查询计划）。测试用真实数据记录 p50/p95 latency 与实际扫描的行数。

在 Perfetto 里看到几段 SQL 都落在 `SQLiteConnection-0` 上，能断定它们在抢同一个连接吗？在 `android-17.0.0_r1` 里，`SQLiteConnection` 先创建 `OperationLog`，再给 `mConnectionId` 赋值。日志对象构造时就用当时的默认值 0 拼好了轨道名。同一进程里的多个连接可能共用这个名字，并发操作还可能让异步切片显示不完整。

采集 Perfetto 时打开 `database` 类别，加上调度事件，回到执行线程找 `START-` 和 `END-` 标记。这个版本会给事务和事务外的操作分别打起止标记；已跟踪的事务内，单条操作沿用事务的异步标识，所以每条 SQL 未必都有一对独立的线程标记。要查哪段业务发起了写入，在可疑调用处加 trace 标记，再对照线程和时间。绑定参数在轨迹里保留为 `?`，直接拼进 SQL 的值却可能出现在轨迹里，分享前记得脱敏。

例如，设备随机写较慢，先查启动主线程有没有重复小写入。`StrictMode` 能帮忙发现主线程磁盘访问，但 JNI 里的读写可能漏报。Matrix 的 README 只把 IO Canary 的兼容范围写到 Android P（Android 9），用在 Android 17 前先验证它能否捕获已知的主线程写入。确认调用位置后，再用同一场景对比改成后台批量写前后的启动 P95。


### 安兔兔总分的沟通定位

既有安兔兔 V11 基线包含 CPU、GPU、MEM（内存）和 UX（用户交互体验）等组合测试。官方 V11 公测说明明确写出，V11 因测试项调整与 V10 不可比，并给出 27℃±1℃、电量 80% 以上、亮度 300 nit 的示例测试条件；nit 是屏幕亮度常用单位，1 nit 等于 1 cd/m²。这些条件说明跑分对环境敏感；各团队采用什么电量，按自己的测试规范定即可。

完整测试要装配套的 3D 资源包。V12.0.5 的应用和资源包同日发布，但两者并不总是同步更新。比如 2026 年 12 月 18 日下载页上的 V12.0.4，应用发布于 12 月 11 日，资源包却发布于 11 月 26 日。别只查应用版本就替资源包填上相同的版本号。

V12.0.5 标准包基于 UE5，要求 Android 10 及以上且内存至少 8 GB；精简包用 OpenGL ES，面向 Android 10 以下设备，另有 x86 包。

遇到 Android 10 及以上、内存不足 8 GB 的设备，标准包和精简包的官方条件都要对照一遍，仅凭内存大小定不了精简包是否适用。报告分别记下实际安装的两个版本，标准、精简和 x86 模式分开评分。保留旧 V11 字段，V12 另建字段，分档线也重新算。

若产品、测试和市场已经习惯用安兔兔总分描述设备档位，可以保留总分，但设备字典还要保存大版本和子项。工程排查时，我们从相关子项入手：

- 启动慢优先检查 CPU 单线程、存储和 App 启动 trace。
- 游戏掉帧优先检查 GPU 子项、持续性能和游戏帧时间。
- 数据库慢优先检查存储与业务 SQL，不从 UX 总分推断。
- 后台恢复或内存耗尽优先检查物理内存、进程状态和 App 内存峰值。

两个设备总分相近时，一个可能是 CPU 强、存储弱，另一个是 CPU 弱、GPU 强。总分把不同资源结构压成一个数，会隐藏 App 所依赖的那一维。


### Speedometer 与 WebView 实测的分工

Speedometer 3.1 通过模拟用户操作，测量 TodoMVC（一组用不同前端技术实现的待办事项示例应用），以及富文本编辑器、图表和新闻站点等 Web 应用负载的响应性。它的测量范围有限：网络吞吐和 Web Worker（在后台线程执行 JavaScript 的浏览器机制）中并发异步工作的完整成本都不在其中；官方同样明确说明，它评不出 JavaScript 框架的优劣。

Android 上用 Chrome 跑出的分数描述“这台设备 + 这个 Chrome 版本 + 当前配置”的浏览器路径。App 内 WebView 的 provider、版本、启动方式、缓存、JS bridge（JavaScript 与原生代码之间的调用接口）、页面资源和进程模型都可能不同。要判断 App 的 Web 页面，我们建议补一套受控 WebView 容器，固定 provider 与页面资源，并采集 WebView/Chromium trace。

Speedometer 官方建议使用最新稳定浏览器，配一个不带扩展、历史缓存和自定义设置的干净 profile（独立用户配置），关闭其他标签页和后台程序，保持页面前台，并在两次测试间按需冷却。官方还要求电池供电设备接入充电器。团队若因发热控制而选择拔线，应在报告中标明偏离官方条件，单独建立基线，不与接电结果混比。


### Vellamo 的历史数据冻结

Qualcomm 2012 年官方资料把 Vellamo 描述为包含 HTML5 与 Metal 等章节的移动 Benchmark 套件。这份资料能解释旧报告中的字段；它在 Android 17 上是否仍有维护、兼容性或稳定测试规则，从这份资料里得不到答案。

处理旧数据时，我们保留 APK hash、工具版本、Android 版本、设备和原始分数。新设备不再补跑，也不尝试把 Vellamo 分数换算成 Speedometer、Geekbench 或 PCMark 分数。

### Performance Class 的能力下限定位

Android 的 Media Performance Class（MPC，媒体性能等级）自 Android 12 引入，用 CDD（Compatibility Definition Document，Android 兼容性定义文档）规定能力要求，并由 CTS（Compatibility Test Suite，兼容性测试套件）验证。`Build.VERSION.MEDIA_PERFORMANCE_CLASS` 从 API 31 起可用。实现上，它从设备属性读取声明值，未声明时返回 0。旧系统上没读到这个字段，别直接填 0。Jetpack Core Performance 是读取设备性能等级的 Jetpack 库，可以从系统 build 信息或 Google Play services（Google Play 服务组件）查询兼容等级。

截至 2026 年 12 月 18 日，Android 官方 Performance Class 指南列出的等级为 30、31、33、34、35，没有单列 MPC 32；0 表示未定义。Performance Class 可向前兼容：设备升级到 Android 17 后，仍可能报告它原先满足的 33、34 或 35。指南中的等级列表和 API 37 实际的固定返回值集合是两码事；实际分档应读取设备声明并核对对应 CDD，“MPC 37”这种值不要从 Android 版本号自己推出来。

下面把 Performance Class 和跑分、线上数据放在一起，看它们各自能表达什么、适用到哪里。

| 信号 | 可以表达什么 | 不能表达什么 |
|---|---|---|
| Media Performance Class | CDD/CTS 约束下的媒体、相机、内存、I/O、显示等能力下限 | CPU 综合排名、App 启动 P95、列表慢帧率 |
| Geekbench / 3DMark / PCMark | 固定测试里的 CPU、GPU、工作流和存储代理信号 | 业务代码路径的直接结果 |
| 线上 APM 和 App 基准 | 指定 App 版本与真实用户/受控场景的体验 | 脱离样本分布后的通用硬件排名 |

因此，我们把 Performance Class 放进设备字典当官方标签；档位由它和 CPU、GPU、RAM、存储、热稳定性及线上表现一起决定，服务端按这个组合来用。


### 可复现测试规范

下面是一套适合团队设备实验室的起始规范。次数和温度窗口不是 Android 或 Benchmark 厂商规定，可在试运行后按实测方差调整。

#### 记录设备身份

- 设备品牌、市场型号、硬件 SKU（厂商用于区分配置的商品编号）、SoC、RAM、存储容量；同名机型的不同 SoC 或内存版本分开。
- Android 版本、build fingerprint（唯一标识系统构建的字符串）、安全补丁、基带、GPU driver（图形处理器驱动版本）、实际 kernel release（内核版本）。本文源码引用以 `android-17.0.0_r1` 与 `android17-6.18-2026-06_r6` 为准，测试报告仍应记录量产机的实际构建。
- Benchmark 应用版本、测试名、测试版本、API 或运行模式。Web 测试另记浏览器或 WebView provider 版本。

#### 固定运行条件

- 固定屏幕分辨率、刷新率和亮度；关闭自动亮度。
- 固定充电或放电状态、电量区间、性能/游戏模式、省电模式和散热配件。
- 固定室温与设备摆放；每组开始前等待表面温度回到约定窗口，并记录 thermal status。
- 完成系统更新和应用优化后再测试；关闭无关应用、下载、录屏、日志洪泛和同步任务。
- 需要联网的测试固定接入点与网络条件；不需要联网的负载避免让后台网络成为噪声。

我们用这些 shell 命令保存设备的基本身份与热状态快照：

```bash
adb shell getprop ro.build.fingerprint
adb shell getprop ro.build.version.release
adb shell getprop ro.build.version.sdk
adb shell getprop ro.build.version.security_patch
adb shell uname -r
adb shell dumpsys battery
adb shell dumpsys thermalservice
adb shell dumpsys webviewupdate
```

`dumpsys thermalservice` 能显示框架服务掌握的 thermal status 与温度信息，但不同厂商的字段和传感器可见性不同。报告应保存原始输出，而不是只提取一个“CPU 温度”拿去跨设备比较。

#### 重复、取值与作废规则

- 比较预热后的表现时，短测试建议先预热一轮，再保留至少 5 个有效轮次。报告中给出中位数、最小值、最大值和 MAD，说明典型结果与波动范围。
- 长时间 Stress Test 建议在完整冷却后做至少 3 个独立 session（从冷却、启动到完成测试的一次完整实验），每个 session 保留全部循环曲线。
- 轮次更多时可以报告 P10/P90，即第 10 和第 90 百分位；5 个样本不足以形成稳定的分位数分布。
- 来电、通知弹窗、失去前台、后台安装、系统更新、意外网络切换或测试崩溃都应作废并写明原因。
- 热状态或起始温度不在约定窗口时不并入同一比较组；确认温度复位还要看温度读数本身，`THERMAL_STATUS_NONE` 单独作证不够。

平均值容易被一次异常高分或低分拉动，中位数更适合小样本跑分。任何“回归 3%”的结论，我们都要先和同设备、同版本的自然波动比较。

#### Gemini Nano 第一次响应慢，预热那轮怎么算？

如果用第一条请求预热，就把这条请求单独留下来。AICore 的 `Test` 页选定模型后，第一次推理可能还要把模型加载到内存里。我们分开记下载和首次推理的耗时，只用后续条件相同的成功请求算预热后的中位数。`Test` 页每次都独立处理输入，不保留上一条请求的内容。要测 App 里的多轮对话，还得固定每次传入的对话历史。[AICore 首次推理与会话](https://developers.google.com/ml-kit/genai/aicore-dev-preview#download-test) · [ML Kit 多轮对话](https://developers.google.com/ml-kit/genai/prompt/android/get-started#multi-turn)

在 App 里，预热和第一次推理还可能是两次调用。以 ML Kit 的直接模型访问库 1.0.0 为例，App 可以先调 `GenerativeModel.warmup()` 加载模型、初始化运行环境。比如，打开对话页就开始预热，用户点发送前预热已经结束，从点击开始计时就看不到这段开销。记下预热的起止时间、结果和首个请求的发送时间。发送时已经预热成功、还在预热、预热失败和没调过 `warmup()` 的样本分开算。没调过这个方法，也不能据此断定模型不在内存里。[ML Kit 预热说明](https://developers.google.com/ml-kit/genai/prompt/android/get-started#latency-optimization) · [预热失败时的异常](https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/GenerativeModel#warmup())

**选测试机。** 能打开 Gemini App，不等于自己的 App 能调用 Gemini Nano。直接访问模型要求 API 26 及以上，还要查 [ML Kit 的设备支持列表](https://developers.google.com/ml-kit/genai#prompt-device)。即使 Android 版本相同，内存配置和 AICore 更新状态也可能影响模型和版本。这个接口不支持已解锁引导加载程序（bootloader）的设备。

遇到 `606-FEATURE_NOT_FOUND`，先查 bootloader 是否已解锁。如果没解锁，设备或 AICore 又刚重置过，可能是配置还没下载完。保持联网，等配置更新后再调 `checkStatus()`。准备失败的请求没有推理耗时，别给它填 0。[ML Kit 初始化问题](https://developers.google.com/ml-kit/genai/prompt/android/get-started#common-setup-issues)

**核对测试包。** ML Kit 直接模型访问库 1.0.0 要求 Kotlin 项目使用 Kotlin 2.0 及以上版本，搭配 `androidx.appfunctions` 时需要 2.1.20 及以上。从 1.0.0-beta5 升级时要留意，前缀缓存、会话缓存、结构化输出和函数调用仍是实验功能，使用时要显式加上 `@OptIn(ExperimentalGenAiApi::class)`。比较同一输入的重复请求时，也要记下是否用了缓存。[ML Kit 发布说明](https://developers.google.com/ml-kit/release-notes#december_8_2026)

**用 AICore 的 `Test` 页看模型耗时。** 先在支持的设备上更新 AICore，再到开发者选项的 `AICore Settings` 里打开 `Enable AICore Developer Preview`，阅读并接受条款。按官方示例，使用者须年满 18 岁，预览应用仅供内部开发和测试。预览模型可能更慢、准确率更低，还可能影响系统稳定性、存储占用和设备性能。这个流程不要求加入 Beta 测试计划或 Google 群组。测试账号已加入 `aicore-experimental` 群组的，可以跳过启用步骤。[AICore 前提条件与预览条款](https://developers.google.com/ml-kit/genai/aicore-dev-preview#prerequisites)

选好模型后，如果提示下载，等它通过 Wi-Fi 下载完成。固定输入和生成参数，每次回答后点 `Debug info`，记下所选模型、配置、`Time to first token`（首个 token 的等待时间）和 `Total inference time`（整次推理耗时）。如果首个 token 的等待时间差不多，总耗时却变长了，再对照两次的 `Output rate`（输出速率）和 `Output tokens`（输出的 token 数），看看这次回答是不是更长。[AICore 调试指标](https://developers.google.com/ml-kit/genai/aicore-dev-preview#download-test)

**回到 App 测首字上屏。** `Test` 页流式显示回答，App 用 ML Kit 的非流式接口却要等整段回答生成完才拿到结果。即使用了流式接口，收到第一段内容和把它画到屏幕上也有时间差。我们从点击发送开始计时，分别记下收到第一段可显示的回答文本、回答首字上屏和收到最终结果的时间，同时记录响应方式和实际模型。用户等了多久，看点击到首字上屏这一段。[ML Kit 流式与非流式响应](https://developers.google.com/ml-kit/genai#streaming-vs-non)

如果收到了最终结果，屏幕上却一个字都没有，先看对应 `Candidate` 的 `finishReason`。开启 `enableThinking` 后，模型内部推理和可见回答的 token 都算在 `maxOutputTokens` 里。上限设得太小，光是推理就可能用完。遇到 `MAX_TOKENS` 且没有可见回答的样本，记下结束原因，首字耗时留空。流式响应中途的 `finishReason` 为 `null`，别把第一段响应当成最终结果。[生成上限](https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/GenerateContentRequest#getMaxOutputTokens()) · [结束原因](https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/Candidate#getFinishReason())

调整上限前，先用 `countTokens(request)` 数一下输入 token，再用 `getTokenLimit()` 查当前模型的上下文窗口。输入和预留的输出合起来要放得下。把 `maxOutputTokens` 设为 0 表示使用模型默认上限，并非不限制输出。要查模型是否支持思考模式，看 `getAvailableFeatures()` 返回的列表里有没有 `Feature.THINKING_MODE`。旧接口 `isThinkingModeAvailable()` 已弃用。[输入和输出限制](https://developers.google.com/ml-kit/genai/prompt/android/get-started#supported-features) · [模型能力查询](https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/GenerativeModel#getAvailableFeatures())

**核对实际用的模型。** 别假定 App 用的就是 `Test` 页选中的模型。在 App 里按指定配置创建 `GenerativeModel`，调用 `checkStatus()` 查这个配置能不能用。返回 `FeatureStatus.DOWNLOADABLE` 时先下载模型，`DOWNLOADING` 表示正在下载，等到 `AVAILABLE` 再测推理。预览或 `FAST` 配置返回 `UNAVAILABLE` 时，把 `ModelConfig.DEFAULT` 设为新客户端的模型配置，再查一次状态。回退到默认稳定配置的结果另记。客户端不再使用时调用 `close()` 释放资源。[ML Kit 模型可用性与回退](https://developers.google.com/ml-kit/genai/prompt/android/select-model#check_model_availability)

如果只指定发布阶段，`ModelConfig.Builder` 在 `STABLE` 下默认选 `FULL`，在 `PREVIEW` 下默认选 `FAST`。显式指定了偏好，也要看设备提供什么。只有一种稳定模型的设备可能不支持 `STABLE` + `FAST`。只提供 Fast 预览模型的设备，即使选 `PREVIEW` + `FULL` 也会用 Fast。用 `GenerativeModel.getBaseModelName()` 核对实际模型名。两组都跑了 Fast，就没法拿它们比较 Full 和 Fast 的速度。版本切换期间，预览和稳定配置还可能指向同一版模型。ML Kit 建议开发和内部测试用预览模型，公开发布用稳定模型，别把预览读数当成线上基线。[ML Kit 模型选择规则](https://developers.google.com/ml-kit/genai/prompt/android/select-model#device_routing_behavior)

部分设备上的预览模型不支持一次生成多个候选答案。`generateContentStream(request)` 只接受 `candidateCount` 为 1 的请求，大于 1 会抛出 `IllegalArgumentException`。如果已经收到部分文本，随后又抛出 `GenAiException`，保留已观测到的首字时间，另记中断原因，别把中断时刻当成整次生成的终点。[ML Kit 已知限制](https://developers.google.com/ml-kit/genai/prompt/android/select-model#known_issues) · [GenerativeModel 接口](https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/GenerativeModel)

在 App 里测交互式生成时，让界面留在前台。即使开了前台服务，界面退到后台后，请求仍可能报 `BACKGROUND_USE_BLOCKED`。返回 `BUSY` 时，先查是否有多个请求争用 AICore，或短时间内请求过多。异常里的 `retryDelay` 大于零就按它指定的时长等待，否则逐次加倍等待时间，并限制重试次数。失败和重试等待单独记，别把等待算成推理耗时。[后台调用限制](https://developers.google.com/ml-kit/genai#background-usage)

`PER_APP_BATTERY_USE_QUOTA_EXCEEDED` 表示用完了较长周期的配额，别循环重试。暂停非必要请求，等 `retryDelay` 过去；如果它是零，按 ML Kit 的建议暂停一小时，期间改用备用方案。[应用配额与重试](https://developers.google.com/ml-kit/genai#quota-per)

**测完恢复设备。** 如果临时打开了 `Bypass quota limits`，先关掉它。这个开关影响设备上所有使用 AICore 的 App。按开发者选项启用的预览，关掉 `Enable AICore Developer Preview` 即可退出。设备上的 App 随之失去预览模型的访问权，正式版功能仍可用，无需卸载更新或重新下载正式版模型。

如果以前参加过 Google Play 测试计划，系统服务里还显示 `Android AICore (Beta)`，切回正式版要多做几步：先在 Android AICore 测试计划页选 `Leave the program`，再到系统服务里的 Android AICore 依次点 `Remove updates` 和 `Update`。[AICore 退出预览与旧版 Beta 迁移](https://developers.google.com/ml-kit/genai/aicore-dev-preview#opt-out)

### 用分项能力建立机型分层

设备分层指按相近能力把设备分组。我们分别保存 CPU、GPU、存储、内存和持续性能字段，形成能力向量；这些维度可能相关，并不具有统计独立性。只存一个综合档位，后面就无从拆解：

| 维度 | 建议来源 | 线上问题 |
|---|---|---|
| CPU single | GB6 或 GB7 的独立版本序列 | 主线程 CPU 计算、启动中的串行计算 |
| CPU multi | 同一 Geekbench 大版本 | 可并行图片、压缩、媒体或后台批处理 |
| GPU graphics | 3DMark 指定测试与模式 | 游戏、地图、相机特效和重图形页面 |
| GPU compute | Geekbench Vulkan/OpenCL 或业务计算基准 | 图像、部分 ML 与通用计算 |
| Storage | PCMark Storage 2.0 子项与业务 I/O 基准 | 冷启动文件、SQLite、缓存和资源加载 |
| RAM | 物理内存、低内存设备标志和线上采集 | OOM、后台恢复、缓存上限 |
| Thermal | 3DMark Stress 曲线、thermal status 和业务长测 | 游戏、视频、直播的持续性能 |
| MPC | Jetpack Core Performance | 官方能力下限与功能开关参考 |

#### 四档分界线的计算

入门、中端、高端、旗舰四档的分界线，我们从团队已冻结版本的设备样本分布中计算。例如，可在同一国家/渠道覆盖集内按关键维度的 P20、P50、P80（第 20、50、80 百分位）切四档，再由线上数据校正。换 Geekbench 大版本、3DMark 测试或设备覆盖集后，分界线要重新算。这里的性能预算，是每档设备对启动时延、慢帧率、内存等指标设定的上限。

| <span style="white-space:nowrap">档位</span> | 设备能力特征 | 性能预算与产品策略 |
|---|---|---|
| <span style="white-space:nowrap">入门</span> | 一个或多个关键维度位于低分位，常伴随小 RAM 或弱存储 | 核心路径采用最严格预算；默认降低预取、并发、图片规格和高成本效果 |
| <span style="white-space:nowrap">中端</span> | 关键维度覆盖主流下半区 | 维持完整核心功能；对非必要动画、媒体和缓存设置上限 |
| <span style="white-space:nowrap">高端</span> | 关键维度位于主流上半区且持续性能稳定 | 可开放更高质量资源，但仍受线上耗时和内存预算约束 |
| <span style="white-space:nowrap">旗舰</span> | 多个相关维度处于高分位 | 可试验高规格效果；不能因档位高而跳过启动、慢帧、功耗和温控验收 |

分档应围绕业务选择维度。资讯 App 可能重视 CPU single、Storage 和 RAM，游戏更重视 GPU graphics 与 Thermal，离线视频编辑还要加入媒体编解码业务基准。不存在一套对所有 App 都合理的总分权重。


### 把设备字典连接到线上数据

不建议让每个客户端在线跑 Benchmark，也不建议在每条 APM 事件里上传跑分。我们可以维护一份版本化设备字典，也就是一张从设备与系统标识映射到能力字段的表。客户端只上报已有标识，分析平台再关联对应字段。

下面的字段模板用于把启动事件与设备字典关联。设备身份来自实际采集，能力档位和 MPC 来自有来源记录的字典项；匹配不到的字段填写 `unknown`。

```text
event: app_start
app_version: <实际应用版本>
device_model: <实际设备型号>
soc: <实际 SoC>
ram_gb: <实际 RAM>
android_sdk: <实际 API level>

device_dictionary_join:
  capability_schema: <已发布的字典规则版本>
  cpu_single_bucket: <字典结果或 unknown>
  gpu_graphics_bucket: <字典结果或 unknown>
  storage_bucket: <字典结果或 unknown>
  thermal_bucket: <字典结果或 unknown>
  mpc: <实际声明或查询结果；无记录时为 unknown>
```

`capability_schema` 让历史事件始终能还原当时的分层规则。设备字典还应区分同型号的 SoC、RAM、存储和区域版本；匹配不上就写 `unknown`，凭市场名称猜会引入错误档位。

#### 关联表背后的混杂因素

我们按 CPU single 档位比较冷启动 P95 时，还要检查低档设备是否同时具有更慢存储、更小 RAM、旧系统或不同地区网络。分档与启动 P95 同时变化，单凭这一组对应关系还证明不了 CPU 容量限制了启动。

分析时固定 App 版本与启动计算规则，按存储、RAM、Android 版本、网络和地区分别比较，再用区间趋势或 Spearman 秩相关（比较两组数据排序的一致程度）判断关系是否稳定。要证明某段 CPU 代码受限，还要回到 Macrobenchmark、trace 或 Microbenchmark。

<!-- gracker-diagram: ch17-07-38-dictionary-causality -->
![设备字典关联与混杂检验](../../assets/diagrams/ch17/ch17-07-38-dictionary-causality.png)

图：设备身份关联有版本的能力字典，未知保留，再分层核对业务关系。 档位与启动一起变化，单凭这一点证明不了 CPU 限制；最终回到业务关键路径验证。

#### 灰度、预算和告警

- 灰度发布指先向一小部分用户开放版本。抽样时要覆盖各能力档位；新效果可以从小比例高档设备开始，但向所有符合条件的用户发布前必须覆盖入门档。面向低端优化的版本应优先保证低档样本量。
- 性能预算从真实用户分布和业务目标制定。例如按档位分别约束冷启动 P95、慢帧率、OOM（Out Of Memory，内存耗尽）率和峰值内存，不从 Geekbench 分数换算毫秒。
- 告警阈值我们取同 App 版本、同能力档位的历史波动。Benchmark 版本变化只触发设备字典重算，不直接触发线上性能告警。
- 功能降级由明确能力维度驱动。例如 GPU/thermal 弱时降低实时特效质量，RAM 小时降低缓存；不要用安兔兔总分作为单一开关。

### 相同综合分的两种取向

假设设备 A 的 CPU single 很强、存储随机读写较弱，设备 B 的 CPU single 较弱、存储较强，两者恰好拥有相同综合分。图片解码计算重的 App 可能在 A 上更快；冷启动读取许多小文件的 App 可能在 B 上更快——相同总分下，排序取决于业务吃哪一维资源。

我们写工程报告时，从业务关键路径反推资源维度，再选择子项。综合分可以留在摘要中，结论和行动项必须落到相关分项和 App 实测上。

### 历史数据与工具迁移

工具停更、测试项目升级或评分规则改变时，我们按下面的规则处理：

- 冻结旧序列，保留原始分数、单位、应用版本、测试版本、日期和运行条件。
- 新工具或大版本使用新字段，不覆盖历史分数。
- 厂商没有发布换算公式时，不做经验换算，也不把百分位强行对齐成“等价分数”。
- 分层迁移期并行维护两套设备覆盖率，通过线上指标验证新分档后再切换配置。
- 旧工具只用于解释原报告，新设备上也不补跑 Vellamo 等历史项目。

Geekbench 6 到 7、安兔兔 V10 到 V11、PCMark Work 2.0 到 3.0 都应按大版本迁移处理。3DMark 还要在应用版本之外维护测试版本，避免应用自动更新后误判数据已经跨代。

### 测试报告模板

下面的模板用于保存可复现信息和结论的适用范围。`report_id` 中的日期只是命名示例，实际报告要替换为测试日期：

```yaml
report_id: android-benchmark-2026-07-25-001
device:
  brand: ""
  model: ""
  sku: ""
  soc: ""
  ram_gb: null
  storage_gb: null
software:
  android_release: "17"
  api_level: 37
  build_fingerprint: ""
  security_patch: ""
  kernel_release: ""
  gpu_driver: ""
benchmark:
  app_name: ""
  app_version: ""
  test_name: ""
  test_version: ""
  api_or_mode: ""
conditions:
  room_temperature_c: null
  start_surface_temperature_c: null
  battery_percent: null
  charging: null
  brightness_nit: null
  refresh_rate_hz: null
  performance_mode: ""
  thermal_status_start: ""
results:
  warmup_runs: 1
  valid_runs: []
  median: null
  min: null
  max: null
  mad: null
  invalid_runs: []
app_validation:
  metric: ""
  app_version: ""
  scenario: ""
  result: ""
conclusion:
  supported_claim: ""
  unsupported_inference: ""
```

模板中的 `null` 表示尚未填写，提交正式报告前补全必需项；未知值保持为 `null`，不改成 0 或 false。亮度 `nit` 需要校准仪器或有依据的换算，PerfDog 的 Brightness 只是亮度级别，这一列要另外量。

模板把设备基线与 App 验证分开保存。`supported_claim` 只写当前数据能支持的判断，`unsupported_inference` 主动记录容易被误读的推论。


### 源码与官方资料

- [Primate Labs 发布公告](https://www.primatelabs.com/blog/2026/07/geekbench-7/)与 [Geekbench 7 发布说明](https://www.geekbench.com/blog/2026/07/geekbench-7/)
- [Geekbench 当前下载要求](https://www.geekbench.com/download/)
- [Geekbench 6 Benchmark Internals](https://www.geekbench.com/doc/geekbench6-benchmark-internals.pdf)
- [3DMark for Android](https://benchmarks.ul.com/3dmark-android)
- [3DMark Android 应用版本说明](https://support.benchmarks.ul.com/support/solutions/articles/44002142020-3dmark-android-application-release-notes)
- [3DMark Wild Life 概览](https://support.benchmarks.ul.com/support/solutions/articles/44002135593)
- [3DMark Wild Life 系统要求](https://support.benchmarks.ul.com/support/solutions/articles/44002135597-3dmark-wild-life-system-requirements)
- [3DMark Steel Nomad Light 系统要求](https://support.benchmarks.ul.com/support/solutions/articles/44002528073-steel-nomad-light-requirements)
- [3DMark Solar Bay 系统要求](https://support.benchmarks.ul.com/support/solutions/articles/44002466574-3dmark-solar-bay-system-requirements)
- [3DMark Stress Test 结果定义](https://support.benchmarks.ul.com/support/solutions/articles/44002134931-stress-test-result-screen)
- [PCMark for Android](https://benchmarks.ul.com/pcmark-android)
- [PCMark Android 应用版本说明](https://support.benchmarks.ul.com/support/solutions/articles/44002199189-pcmark-for-android-application-release-notes)
- [Speedometer 3.1](https://www.browserbench.org/Speedometer3.1/)
- [Speedometer 3.1 方法说明](https://www.browserbench.org/Speedometer3.1/about.html)
- [Speedometer 3.1 测试说明](https://www.browserbench.org/Speedometer3.1/instructions.html)
- [Speedometer 3.1 测量框架修复说明](https://www.browserbench.org/announcements/speedometer3.1/)
- [安兔兔 V11 公测说明](https://www.antutu.com/doc/135125.htm)
- [安兔兔官方下载](https://antutu.com/download.htm)
- [Qualcomm 2012 Vellamo 资料](https://www.qualcomm.com/news/onq/2012/09/vellamo-mobile-benchmark-suite)
- [Android Performance Class](https://developer.android.com/topic/performance/performance-class)
- [Android `PowerManager` Thermal API](https://developer.android.com/reference/android/os/PowerManager#getCurrentThermalStatus())
- [AOSP `Build.VERSION.MEDIA_PERFORMANCE_CLASS`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Build.java)
- [AOSP `ThermalManagerService`（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/power/thermal/ThermalManagerService.java)
- [Linux thermal sysfs（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/driver-api/thermal/sysfs-api.rst)
- [AndroBench 论文 DOI](https://doi.org/10.1007/978-3-642-27552-4_89)
- [AndroBench 公开预览（仅第 667–668 页）](https://page-one.springer.com/pdf/preview/10.1007/978-3-642-27552-4_89)
- [CPDT 固定源码](https://github.com/maxim-saplin/CrossPlatformDiskTest/tree/a507cda4f487afc9334e0f02673af34a366961d9)
- [Android SQLite 性能指南](https://developer.android.com/topic/performance/sqlite-performance-best-practices)
- [Linux 文件同步实现（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/sync.c)
- [Linux F2FS 文档（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/f2fs.rst)

## 参考资料

- [PerfDog 官网](https://perfdog.qq.com/)
- [PerfDog 客户端说明书](https://perfdog.qq.com/article_detail?id=10089&issue_id=0&plat_id=1)
- [PerfDog Jank、BigJank 与 Stutter 说明](https://perfdog.qq.com/article_detail?id=10162&issue_id=0&plat_id=1)
- [PerfDog Android 窗口与 FPS](https://perfdog.qq.com/article_detail?id=10081&issue_id=0&plat_id=1)
- [PerfDog Service 使用说明书](https://perfdog.qq.com/article_detail?id=10143&issue_id=0&plat_id=2)
- [PerfDog Service 指标参数映射表](https://perfdog.qq.com/article_detail?id=10210&issue_id=0&plat_id=2)
- [PerfDog 网络测试说明书](https://perfdog.qq.com/article_detail?id=10241&issue_id=0&plat_id=1)
- [AOSP Android 17 PowerStatsService](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsService.java)
- [AOSP Android 17 PowerStatsHALWrapper](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsHALWrapper.java)
- [AOSP Android 17 ThermalManagerService](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/power/thermal/ThermalManagerService.java)
- [AOSP Android 17 IThermal AIDL](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/thermal/aidl/android/hardware/thermal/IThermal.aidl)
- [AOSP Android 17 SurfaceFlinger](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/SurfaceFlinger.cpp)
- [AOSP Android 17 Layer](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Layer.cpp)
- [Android Thermal mitigation](https://source.android.com/docs/core/power/thermal-mitigation)
- [Android slow rendering 与 FrameTimeline](https://developer.android.com/topic/performance/vitals/render)
- [Android Studio UI jank detection](https://developer.android.com/studio/profile/jank-detection)
- [SoloPi `v1.0.3` release](https://github.com/alipay/SoloPi/releases/tag/v1.0.3)
- [SoloPi 固定源码](https://github.com/alipay/SoloPi/tree/47d12f4904488b9c4bab5db3b0d164a83df36519)
- [SoloPi 性能工具 Wiki](https://github.com/alipay/SoloPi/wiki/Performance)
- [Emmagee `V2.5.1` release](https://github.com/NetEase/Emmagee/releases/tag/V2.5.1)
- [Emmagee 固定源码](https://github.com/NetEase/Emmagee/tree/6a382dffe74b5be6d2de78cb0c640cc67e9ce650)
- [Android MediaProjection 指南](https://developer.android.com/media/grow/media-projection)
- [Linux man-pages fsync 与父目录同步](https://man7.org/linux/man-pages/man2/fsync.2.html)
- [SoloPi 1.0.3 节点构建辅助方法](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/node/tree/accessibility/util/AccessibilityUtil.java)
- [SoloPi 1.0.3 补丁签名约定](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/PATCH_SIGNING.md)
- [Android 16 KB 页面兼容指南](https://developer.android.com/guide/practices/page-sizes)
- [Google ML Kit：AICore Developer Preview 的启用条件、首次推理与调试指标](https://developers.google.com/ml-kit/genai/aicore-dev-preview)
- [Google ML Kit：直接访问 Gemini Nano 时的模型下载与预热](https://developers.google.com/ml-kit/genai/prompt/android/get-started)
- [Google ML Kit：GenAI API 的流式与非流式响应、设备支持和模型版本](https://developers.google.com/ml-kit/genai)
- [PerfDog 自定义弱网参数](https://perfdog.qq.com/article_detail?id=10240&issue_id=0&plat_id=1)
- [PerfDog 深度分析和 Systrace 的使用条件](https://perfdog.qq.com/article_detail?id=10206&issue_id=0&plat_id=1)
- [PerfDog Android 深度分析的构建要求](https://perfdog.qq.com/article_detail?id=10214&issue_id=0&plat_id=1)
- [Perfetto FrameTimeline：系统版本与 SurfaceView 限制](https://perfetto.dev/docs/data-sources/frametimeline)
- [Android Studio Network Inspector 支持的网络库](https://developer.android.com/studio/debug/network-profiler)
- [ADB 远程 shell 的参数引用](https://developer.android.com/tools/adb)
- [dumpsys 的 gfxinfo 和 meminfo 用法](https://developer.android.com/tools/dumpsys)
- [Android 启动时间与完整绘制上报](https://developer.android.com/topic/performance/vitals/launch-time)
- [Macrobenchmark 被测包要求](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [Android 清单：`<profileable>` 的引入版本及 `shell`、`enabled` 属性](https://developer.android.com/guide/topics/manifest/profileable-element)
- [AndroidX Benchmark 1.2.0-beta03：调整 `NOT-PROFILEABLE` 检查范围](https://developer.android.com/jetpack/androidx/releases/benchmark#1.2.0-beta03)
- AndroidX Benchmark 1.2.0 源码：[Macrobenchmark.kt](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.2.0/benchmark-macro-1.2.0-sources.jar)、[DeviceInfo.kt](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.2.0/benchmark-common-1.2.0-sources.jar)（源码包）
- AndroidX Benchmark 1.5.0 源码：[Macrobenchmark.kt](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar)、[DeviceInfo.kt](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.5.0/benchmark-common-1.5.0-sources.jar)（源码包）
- [Android 17 清单解析](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/pm/pkg/parsing/ParsingPackageUtils.java#2938)与 [shell 分析权限判定](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/pm/parsing/pkg/PackageImpl.java#1779)
- [用 APK Analyzer 查看最终合并的清单](https://developer.android.com/studio/debug/apk-analyzer#view_the_androidmanifestxml)
- [Android 17：从包信息写入分析标志](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/pm/parsing/PackageInfoUtils.java#1061)与 [ApplicationInfo.isProfileableByShell()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/ApplicationInfo.java#2874)
- [Macrobenchmark 三种启动模式的进程和 Activity 状态](https://developer.android.com/reference/kotlin/androidx/benchmark/macro/StartupMode)
- [Android 15 对开机广播启动前台服务的限制](https://developer.android.com/about/versions/15/behavior-changes-15#fgs-boot-completed)
- [SoloPi v1.0.3 视频差分插件的安装条件](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/README.md#L84-L87)、[抬手时间](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/app/src/main/java/com/alipay/hulu/screenRecord/RecordService.java#L767-L780)与[差分结果计算](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/app/src/main/java/com/alipay/hulu/screenRecord/VideoAnalyzer.java#L48-L82)
- [SoloPi v1.0.3 FpsTools：帧率显示与记录条件](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/display/items/FpsTools.java#L101-L166)
- [Android 17 PowerManager 查询温控等级的路径](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerManager.java#3048)
- [Android 17 SQLiteConnection 初始化顺序](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/database/sqlite/SQLiteConnection.java#195)与 [OperationLog 的轨道名和事件](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/database/sqlite/SQLiteConnection.java#1731)
- [Android 17 StrictMode 检测限制](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/StrictMode.java#171)、[Matrix IO Canary 兼容范围](https://github.com/Tencent/matrix/blob/3b8293bd65d47eeea7caf1f32a3a5d4d5eab60e7/README.md#L586-L590)
- [ML Kit 模型可用性与回退策略](https://developers.google.com/ml-kit/genai/prompt/android/select-model)、[GenerativeModel 接口](https://developers.google.com/android/reference/com/google/mlkit/genai/prompt/GenerativeModel)
- [Android 15 QPR1 起的录屏状态栏提示与锁屏停止行为](https://developer.android.com/about/versions/15/behavior-changes-all#media-projection-status-bar-chip)
- [StartupTimingMetric 的计时终点和版本限制](https://developer.android.com/reference/kotlin/androidx/benchmark/macro/StartupTimingMetric)
- [SoloPiHarness 2.0.0 的包名和适用设备](https://github.com/alipay/SoloPi/releases/tag/2.0.0)
- [Android 非 SDK 接口限制](https://developer.android.com/guide/app-compatibility/restrictions-non-sdk-interfaces)
- [Android MEDIA_PERFORMANCE_CLASS 字段](https://developer.android.com/reference/android/os/Build.VERSION#MEDIA_PERFORMANCE_CLASS)
- [SoloPiHarness 2.0.1 的系统与权限要求](https://github.com/alipay/SoloPi/blob/a1c49b43d7788bb5e418594d534d69192aaf1011/README.md)
- [AOSP Android 17 FrameTimeline.cpp](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp)
- [AOSP Android 17 TextureView.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/TextureView.java)
- [AOSP Android 17 SurfaceView.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/SurfaceView.java)
- [AOSP Android 17 ActivityThread.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP Android 17 ActivityManager.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityManager.java)
- [AOSP Android 17 BatteryManager.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/BatteryManager.java)
- [AOSP Android 17 MediaProjection.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/media/java/android/media/projection/MediaProjection.java)
- [AOSP Android 17 Activity.reportFullyDrawn() 的上报时机](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/Activity.java#3051)
- [AOSP Android 17 ActivityMetricsLogger：首帧前收到完整绘制信号时如何计时](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityMetricsLogger.java#1560)
- [AOSP Android 17 MediaProjectionManager：前台服务与授权顺序](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/media/java/android/media/projection/MediaProjectionManager.java#297)
- [AOSP Android 17 MediaProjectionManagerService：前台服务检查](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/media/projection/MediaProjectionManagerService.java#1276)
- [Android 14 录屏授权、旋转与回调要求](https://developer.android.com/about/versions/14/behavior-changes-14)
- [SoloPi v1.0.3 录屏服务声明](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/app/src/main/AndroidManifest.xml#L142-L145)
- [SoloPi v1.0.3 FpsUtil：帧统计窗口和刷新周期](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/display/items/util/FpsUtil.java#L540-L594)
- SoloPi v1.0.3 BatteryInfo：[开始记录与原始样本](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/display/items/BatteryInfo.java#L132-L149)、[电流换算、异常返回和平均值](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/display/items/BatteryInfo.java#L188-L307)、[清零范围](https://github.com/alipay/SoloPi/blob/47d12f4904488b9c4bab5db3b0d164a83df36519/solopi-app/shared/src/main/java/com/alipay/hulu/shared/display/items/BatteryInfo.java#L332-L337)
- [Android 公共内核 6.18 的 drop_caches 说明](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/sysctl/vm.rst)
- [Carson 带你学 Android《移动开发周报 ：一句话出 App、低端机跑 Gemini、手机写代码》](https://juejin.cn/post/7713572230265700379)：快讯 2 提出的模型加载与首字等待问题，测试方法见上面的 ML Kit 文档。
