---
title: DoKit 调试工具与 Measure APM 平台
chapter: '17.4'
section: '17.4'
status: finalized
last_body_apply_at: '2026-12-17T15:22:26+08:00'
applicable_versions: Android 17 / API 37；DoKit 3.7.11 原插件不支持 AGP 8+；Measure Android 0.22.0 / 插件 0.14.0；self-host v0.13.0 不接收该版历史 ANR，v0.14.0 对照格式；最终包须回归
last_verified: "2026-12-17"
last_source_verified_at: "2026-12-17T16:46:39+08:00"
last_verified_against: android-17.0.0_r1; DoKit 3.7.11 AAR/POM/sources and plugin; Measure 0.22.0 34d2b917 and plugin 0.14.0; ingest v0.13.0 59505fd7 vs v0.14.0 b57fddec; ELF PT_LOAD and isolated SQLite window checks
confidence: medium
tags:
- apm
- debug-tools
- testing
- mock
- weak-network
related_chapters:
- '17.0'
sources:
- type: official
  path: https://github.com/didi/DoKit/blob/master/README.md
- type: official
  path: https://github.com/didi/DoKit/blob/master/Android/README.md
- type: artifact
  path: https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx/3.7.11/dokitx-3.7.11-sources.jar
- type: official
  path: https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/SKILL.md
- type: official
  path: https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/workflows/system-trace-analysis/system-trace-analysis.md
- type: official
  path: https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/workflows/perfetto-trace-recording/perfetto-trace-recording.md
- type: artifact
  path: https://repo.maven.apache.org/maven2/sh/measure/measure-android/0.22.0/measure-android-0.22.0-sources.jar
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java
- type: historical-reference
  path: https://raw.githubusercontent.com/measure-sh/measure/main/docs/hosting/README.md
- type: reference
  path: https://github.com/measure-sh/measure/tree/8a189ea1e9728105773c1c81fb6cc8797e6b2d15
- type: reference
  path: https://github.com/measure-sh/measure/tree/7501820c8e6f8bfc8a512061e1d2504b465e0466
- type: reference
  path: https://github.com/measure-sh/measure/releases/tag/android-v0.22.0
- type: artifact-metadata
  path: https://repo.maven.apache.org/maven2/sh/measure/measure-android/maven-metadata.xml
- type: artifact
  path: https://repo.maven.apache.org/maven2/sh/measure/measure-android/0.22.0/measure-android-0.22.0.aar
- type: artifact-metadata
  path: https://plugins.gradle.org/m2/sh/measure/android/gradle/sh.measure.android.gradle.gradle.plugin/maven-metadata.xml
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/build.gradle.kts
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/config/DynamicConfig.kt
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/jni/anr_handler.c
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/CMakeLists.txt
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/performance/MemoryReader.kt
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/profiling/ProfileCollector.kt
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/Measure.kt
- type: reference
  path: https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/self-host/compose.prod.yml
- type: reference
  path: https://github.com/measure-sh/measure/blob/7501820c8e6f8bfc8a512061e1d2504b465e0466/self-host/compose.yml
- type: reference
  path: https://github.com/measure-sh/measure/blob/7501820c8e6f8bfc8a512061e1d2504b465e0466/android/measure-gradle-plugin/src/main/kotlin/sh/measure/asm/NavigationTransformer.kt
- type: reference
  path: https://measure.sh/docs/sdk-integration-guide
- type: reference
  path: https://measure.sh/docs/getting-started/android
- type: reference
  path: https://measure.sh/docs/getting-started/kotlin-multiplatform
- type: reference
  path: https://measure.sh/docs/features/feature-session-timelines
- type: historical-reference
  path: https://measure.sh/docs/features/feature-crash-reporting
- type: historical-reference
  path: https://measure.sh/docs/features/feature-anr-reporting
- type: reference
  path: https://measure.sh/docs/features/feature-network-monitoring
- type: historical-reference
  path: https://measure.sh/docs/features/feature-performance-tracing
- type: historical-reference
  path: https://measure.sh/docs/features/feature-profiling
- type: reference
  path: https://measure.sh/docs/error-monitoring
- type: reference
  path: https://measure.sh/docs/performance-tracing
- type: reference
  path: https://measure.sh/docs/performance-tracing/profiling
- type: reference
  path: https://measure.sh/docs/configuration-options
- type: reference
  path: https://measure.sh/docs/adaptive-capture
- type: reference
  path: https://measure.sh/docs/performance-impact
- type: reference
  path: https://measure.sh/docs/hosting
- type: official
  path: https://developer.android.com/sdk/api_diff/37/changes/android.os.ProfilingTrigger
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/about/versions/17/features
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1
- type: artifact
  path: https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx-plugin/3.7.11/dokitx-plugin-3.7.11-sources.jar
- type: artifact
  path: https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx/3.7.11/dokitx-3.7.11.aar
- type: official
  path: https://developer.android.com/build/releases/gradle-plugin-api-updates
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Looper.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: artifact
  path: https://plugins.gradle.org/m2/sh/measure/sh.measure.android.gradle.gradle.plugin/0.14.0/sh.measure.android.gradle.gradle.plugin-0.14.0-sources.jar
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/appexit/AppExitProvider.kt#L41-L128
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/appexit/AppExitCollector.kt#L23-L69
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/SignalStore.kt#L160-L205
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/DataCleanupService.kt#L202-L227
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/DbConstants.kt#L585-L591
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/Database.kt#L637-L670
- type: reference
  path: https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/libs/event/event.go#L813-L817
- type: reference
  path: https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/ingest/measure/event.go#L930-L944
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/exporter/Exporter.kt#L370-L397
- type: reference
  path: https://github.com/measure-sh/measure/blob/b57fddec14d8abfdb7942e87b9685b74eb8fe52b/backend/libs/event/event.go#L946-L961
- type: reference
  path: https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/libs/event/attachment.go#L74-L100
- type: reference
  path: https://github.com/measure-sh/measure/blob/b57fddec14d8abfdb7942e87b9685b74eb8fe52b/backend/libs/event/attachment.go#L74-L107
- type: official
  path: https://measure.sh/docs/hosting/migration-guides/v0.14.x
- type: reference
  path: https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/frontend/dashboard/content/docs/getting-started/android.mdx#L7-L24
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part3-tools/ch17-apm/06-dokit.md
- src/part3-tools/ch17-apm/07-measure.md
---

# DoKit 调试工具与 Measure APM 平台

同样是“打开详情页后卡住”，测试能在真机上复现时，我们可以用 DoKit 改变网络条件，观察请求和性能浮窗。问题只在线上出现时，我们更想知道用户点了哪里、哪个请求超时、主线程停在什么地方。Measure 能把这些线索放到会话时间线上，团队还得负责采样、数据保留和告警。前者留在 Debug / QA 包里，后者按生产 APM（Application Performance Monitoring，应用性能监控）平台来评估。


> 源码基线：Android 17 / API 37 / `android-17.0.0_r1`。

## 应用内调试面板与性能插件

### DoKit 的定位：研发现场工具

DoraemonKit（DoKit）把网络查看、弱网模拟、Mock（用预设数据替换响应）、文件与数据库浏览、日志、性能浮窗、UI 检查和业务自定义入口放进同一个 Android 调试包。测试人员可以直接在设备上改变条件，开发人员在同一场景里查看请求与进程状态。

调试工具也会改变被测环境：浮窗增加绘制工作，性能面板定时采样，网络模块插入 interceptor（请求拦截器），部分功能还依赖编译期字节码插桩（构建时改写 class）或 hidden API（应用 SDK 未公开的接口）。所以我们用 DoKit 回答“哪个页面、哪个操作或哪个网络条件值得继续调查”，把浮窗读数当作现场线索。要比较两个版本的性能，还得关掉无关工具，在相同条件下做专项测量。

DoKit 的接入说明没有承诺兼容 API 37。源码和发布物能告诉我们哪些功能依赖插桩或隐藏接口。它们能否在项目里正常工作，还得用宿主的 AGP（Android Gradle Plugin）、完整依赖、目标设备和最终安装包验证。

### 公开版本与源码的四条时间线

选 Android 依赖时，先分清 README 示例、Maven 发布物、跨平台 Release 和开发分支。

| 对象 | 可核对状态 | 工程判断 |
|---|---|---|
| 官方 README | 旧示例为 `3.5.0`、`3.5.0.1` 和 AGP 3.3.0+；从 JCenter 迁到 Maven Central 时更换了 groupId，旧 Support 分支停止更新 | 只能说明旧接入方式，不能证明 AGP 8/9 或 API 37 兼容 |
| Maven Central | `dokitx`、`dokitx-plugin`、`dokitx-no-op` 的 latest/release 字段均为 `3.7.11`，仓库元数据更新时间为 2023-02-06 | 引入公开版本时应按 3.7.11 的 AAR、POM 和 source JAR 审计 |
| GitHub Releases | `3.1.7` 发布于 2025-06-20，但标题明确是 `iOS: 3.1.7` | 不能把跨平台仓库的 iOS release 当成 Android Maven 新版 |
| GitHub <code>master</code> | 固定提交为 <code>626827cd<wbr>db2feb2f<wbr>3aee87a5<wbr>2a064b4e<wbr>5ca2bed4</code>；<code>Android/<wbr>config.<wbr>gradle</code> 写的是上述 Maven 坐标中没有的 <code>3.<wbr>7.<wbr>14.<wbr>9-kotlin-13</code> | <code>master</code> 可用于理解后续代码，不能替代 3.7.11 发布物的行为 |

3.7.11 的 POM（Maven 依赖描述文件）仍依赖 Kotlin 1.4.32、OkHttp 3.14.7 和较早的 AndroidX 组件。Gradle 能把依赖下载下来，只说明 Maven 坐标可解析。这些旧依赖能否与当前工程的 Kotlin、R8（代码压缩与优化工具）、AndroidX 或 targetSdk 37 正常配合，还要靠实际构建和运行来回答。


审阅第三方调试 SDK 时，我们固定收齐四样材料：

- Maven POM：确认传递依赖，也就是该库还会自动带进哪些库。
- AAR（Android 库归档）与合并后的 manifest（Android 清单）：确认权限、组件、资源和 native（C/C++ 原生）库。
- 同版本 source JAR（源码归档）：确认发布版本的运行语义。
- 最终 APK/AAB（安装包/应用商店包）：确认正式构建中实际留下了什么。

从旧工程迁移时，先核对 AndroidX 依赖和 Maven 坐标。若仍使用原插件，按 Android README 的要求让插件和运行时的 groupId、版本号一致。

### 能力地图：每项能力能回答什么

| 能力 | 使用者 | 适合现场 | 不适合下的结论 |
|---|---|---|---|
| FPS、CPU、内存浮窗 | 开发、性能专项 | 在手工路径中找到数值突变的位置 | 版本帧率、CPU 或内存达标 |
| 网络查看 | 测试、开发 | 核对 URL、Header（请求/响应头）、Body（请求/响应正文）、状态码和图片大小 | DNS 解析、连接、TLS 握手各阶段的精确耗时 |
| 弱网 | 测试、开发 | 在安全接口上观察慢请求、慢 Body 和页面等待 | 还原真实蜂窝网络、丢包、切网或系统超时 |
| Mock | 测试、开发 | 让 UI 消费指定响应，检查空态和容错页面 | 阻止原请求到达服务端，或验证网络异常类型 |
| 文件、数据库、日志 | 开发、测试 | 检查本地缓存、数据库迁移和业务状态 | 证明线上数据安全或并发写入正确 |
| 环境切换、业务入口 | 开发、测试 | 统一收纳测试域名、清缓存、诊断页 | 作为面向用户的运维入口 |
| UI 层级、取色、边界 | 客户端开发、UI QA | 检查控件信息和布局问题 | 替代可访问性、截图或渲染基准测试 |
| 卡顿、启动、函数耗时 | 开发、性能专项 | 找到值得录制 trace 的路径 | 给出可跨设备比较的性能结果 |

DoKit 负责提供线索和测试条件，可复核的结果由专项工具产出。

### 接入由运行时 AAR（Android Archive，Android 库归档）和编译插件两部分组成

`dokitx` 是运行时工具箱，`dokitx-plugin` 在构建时改写字节码。插件这边，3.7.11 的 `DoKitPlugin.kt` 从 `AppExtension` / `LibraryExtension` 调用 `registerTransform()`，而 Transform API 在 AGP 7.2 弃用、8.0 移除。所以 AGP 8+ 工程里，这套插件要先迁移才用得上。

迁移时要看改写范围。逐个 class 插桩用 `variant.instrumentation`，不要再用 AGP 7.2 已弃用的 `Component.transformClassesWith()`。库模块只能处理自己的类；要改写依赖里的 OkHttp 类，需在应用模块选择覆盖依赖的范围。需要一次处理全部类时，`Artifacts.forScope` 从 AGP 7.4 才提供。

插件有两层基于名称的 Release 判断：入口检查顶层 Gradle task 名是否包含 `release` / `Release`，`AbsClassTransformer.onCommInterceptor()` 等后续路径还检查变体/Transform context 名。`assemble` 聚合任务可能注册 Transform，标准 Release 变体是否真的被插桩，要看具体变体名。自定义正式变体一旦不含这两个子串，就游离在这层判断之外，需要显式隔离。名称判断只是启发式，完整的发布隔离策略要另外制定。

可以按能力拆开决策：

| 接入方式 | 可以保留 | 会失去或需要另做 |
|---|---|---|
| 只接 `dokitx` 运行时 AAR | 面板、自定义 kit（DoKit 工具入口）、部分本地工具 | 依赖 ASM（JVM 字节码读写库）改写的 OkHttp 注入、函数耗时、部分启动采集 |
| 接 3.7.11 原插件 | 旧 AGP 项目中的字节码能力 | 不适用于 AGP 8+；还要验证变体隔离和构建稳定性 |
| 维护内部 fork（从上游代码派生并自行维护的版本） | 可按项目需要迁移字节码能力 | 要改用 Android Components 的 Instrumentation API（改写 class）与 Artifacts API（读写构建产物），并持续测试 AGP 版本 |
| Release 接 `dokitx-no-op` | 共享源码可继续引用 DoKit API | no-op 是不执行实际工作的占位实现；它只能降低误引用成本，仍要检查最终产物 |

3.7.11 发布插件把 OkHttp 改写放在 `CommClassTransformer`，`master` 的固定提交 `626827c` 中已拆出 `Okhttp3ClassTransformer`。类名变化说明这是两条源码线，引用实现时要以各自版本的源码为准。

团队若不准备维护插件 fork，在 API 37 工程中更稳妥的选择是只评估运行时 AAR，把字节码类功能交给 Perfetto（Android 系统 trace 分析工具）、Macrobenchmark（Jetpack 场景基准测试）、Profiler，或由网络库显式安装调试 interceptor。


### 按构建变体接入依赖

依赖要按 build variant（构建变体）声明。下面的例子以 Maven Central 公开的 3.7.11 为准，并且不加载旧插件：

```kotlin
dependencies {
    debugImplementation("io.github.didi.dokit:dokitx:3.7.11")
    releaseImplementation("io.github.didi.dokit:dokitx-no-op:3.7.11")
}
```

这两行依赖只给 Release 引入 no-op 提供的 API。其他模块是否又带回了完整运行时，要看最终依赖图。若项目有 `internal`、`qa`、`benchmark` 等 product flavor（产品维度的构建配置），应逐个声明允许的组合。`debugImplementation` 只描述 build type（Debug/Release 这类构建类型），不会自动表达所有变体的发布意图。

业务代码里，我们也不宜四处直接打开 DoKit 页面。下面的接口把业务诊断入口集中到一个注册点，Release 使用空实现：

```kotlin
interface DevToolRegistry {
    fun register(name: String, action: () -> Unit)
}

class NoopDevToolRegistry : DevToolRegistry {
    override fun register(name: String, action: () -> Unit) = Unit
}
```

Debug 实现可以把“切换接口环境”“清理指定缓存”“打开当前页面状态”“导出诊断日志”注册为自定义 kit；Release 注入 `NoopDevToolRegistry`。这样可以保留共享业务代码，同时把 DoKit 类型限制在调试模块内。


我们建议在 `Application` 初始化时主动关掉默认统计上传。下面的调用只放进允许 DoKit 的 source set（例如仅参与 Debug 编译的 `src/debug`）中，`customKits` 接收项目自己的 `AbstractKit` 列表：

```kotlin
DoKit.Builder(this)
    .disableUpload()
    .customKits(internalKits)
    .alwaysShowMainIcon(false)
    .build()
```

`disableUpload()` 把 `DoKitManager.ENABLE_UPLOAD` 设为 `false`。`DoKitReal.install()` 据此跳过应用基本信息上传，`DataPickManager.postData()` 也会直接返回，不上传使用埋点。留空 `productId` 不会关掉这两条路径。“健康体检”、Mock 平台和业务自定义 kit 仍可能发请求，要另外抓包核对。

### 性能面板：数据从哪里来

#### FPS（frames per second）

3.7.11 的 `PerformanceDataManager` 每收到一次 `Choreographer.FrameCallback` 就把计数加一。主线程上的 `Handler` 任务按 1000 ms 的延迟排队，读取并清零计数。浮窗显示的是这段时间内的回调次数，最高显示到 `defaultDisplay.refreshRate`（屏幕刷新率）；屏幕实际呈现了多少帧，要另外确认。

这套计数有两个问题：

- 统计任务也在主线程。主线程阻塞时，“一秒窗口”可能延后执行，但代码没有按真实经过时间归一化。
- 内置“健康体检”的保存路径还会把帧率上限压到 60。90 Hz、120 Hz 设备上的高刷新率信息会丢失。

滑动列表时，浮窗上的 FPS 降了。怎么找到慢的那一帧？复现时我们可以用 JankStats 把慢帧和页面状态关联起来，在 Android 12 及以上录一份带 FrameTimeline（帧时间线）的 Perfetto 系统 trace。先确认目标图层有帧数据，FrameTimeline 暂不支持 `SurfaceView`。

我们先在 trace 里找到目标应用和这次滑动的时间段，用 `android_frames.actual_frame_timeline_id = actual_frame_timeline_slice.id` 关联帧记录，再看 `jank_type`。一帧可能带多个标签，要找应用错过截止时间的帧，可以用 `jank_type GLOB '*App Deadline Missed*'`，别把 16.7 ms 当成所有刷新率下的慢帧阈值。找到问题帧后，再对照主线程、RenderThread（渲染线程）和系统合成的时间线，看时间花在了哪里。[来源: android-profiler · system-trace-analysis](https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/workflows/system-trace-analysis/system-trace-analysis.md#L46-L60)

#### CPU

Android 8.0 及以上，DoKit 在前台执行 `top -n 1`，查找以当前 PID 字符串开头的行，把 CPU 列的值除以 `availableProcessors()`。这里用的是前缀匹配，读数异常时要核对原始输出的 PID 整列。更早的系统读取 `/proc/stat` 与 `/proc/<pid>/stat`。后台 Handler 完成采集后再延迟 500 ms 排队，所以两次采样之间还隔着命令执行和排队的时间。

`top` 的输出格式在 Android SDK 兼容契约之外，执行命令本身也有开销。除以核数后的百分比，与 Profiler、Perfetto 或其他监控库的算法可能各不相同。它适合发现“某一步骤 CPU 持续升高”。要做版本对比，几次浮窗读数远远不够。

#### 内存

内存面板显示的值来自 PSS：Android 10 及以上调用 `Debug.getMemoryInfo()`，较低版本调用 `ActivityManager.getProcessMemoryInfo()`，再以 `totalPss / 1024` 显示。PSS 原值以 KiB 计，除后实际是 MiB；同样是采集完成后延迟 500 ms，且只在前台执行。Android 10 起 `ActivityManager.getProcessMemoryInfo()` 的限频不适用于这里的 `Debug` 分支。

PSS（Proportional Set Size）是进程在采样时刻的驻留内存：私有页全部计入，共享页按比例分摊。要判断哪个对象仍被引用、一次上涨是不是泄漏，我们还得往下走一层：解释 Java/Kotlin 对象看 heap dump（堆转储）和引用链，解释进程整体内存要把 `dumpsys meminfo`、Perfetto 和 native 分配信息放在一起看。


#### 网络流量

网络浮窗读数为什么有时反而变小了？`NetworkManager` 每次遍历当前保留的 `mRecords`，分别加总请求和响应长度。列表超出容量后，再添加记录会先移走最旧的一条。移走的响应比新响应大，合计值就可能下降。

`PerformanceDataManager` 虽然从这两个合计值里减去了 `mUpBytes` 和 `mDownBytes`，但 3.7.11 没有更新这两个字段，减去的始终是 0。浮窗显示的是现存记录的合计，既不是每 500 ms 的增量，也不是从进程启动算起的总流量。

3.7.11 插件为 OkHttp / HttpURLConnection 路径安装代理或采集逻辑，看到的只是实际经过这些路径的请求；系统按 UID 统计的总流量是另一套数据，要分开取。不加载插件时，还要确认项目是否显式安装了拦截器。健康体检和 Mock 模板保存都存在 `peekBody(Long.MAX_VALUE)` 路径，大响应可能被完整缓冲或复制，干扰内存与网络测试。

网络面板适合确认“哪个请求、哪类 Body（请求或响应内容）值得查”。若要分别测量 DNS 解析、TCP connect、TLS 握手、请求发送和响应读取，应使用 OkHttp `EventListener`、服务端 trace（一次调用链）或系统 trace。


#### 启动、函数耗时与卡顿

启动和函数耗时的采集主要落在插件插桩上，不加载插件时，这些面板就没有完整的采集路径。即便插件能够运行，Debug 构建、字节码改写和浮窗本身也会改变启动与方法耗时，正式性能结论仍要用 Macrobenchmark 与 Perfetto 复测。

为什么主线程卡了 250 ms，DoKit 却没报？要分开看判定阈值和采样时间：

- 判定条件严格为墙上耗时 `> 200 ms`，不是 `>= 200 ms`。
- 堆栈采样在 300 ms 后开始，并继续以 300 ms 间隔采样。
- 超过 200 ms、不到 300 ms 的主线程消息可能已越过阈值，却因没有采到堆栈而被丢弃。
- `MonitorCore` 依赖 `Looper.setMessageLogging()` 在主线程消息执行前后发出的日志，并同时记录墙上时间与主线程 CPU 时间。
- 堆栈最多保留 100 份，连续相同的堆栈会被过滤。

`Looper` 只有一个 `mLogging` 字段。每次调用 `setMessageLogging()` 都会替换原来的 `Printer`。3.7.11 启动卡顿监控时，`BlockMonitorManager.start()` 会先停掉 TimeCounter（页面跳转耗时），再装上自己的 `Printer`。反过来，`TimeCounterManager.start()` 只负责打开浮窗，没有对称地停掉卡顿监控。

两个模块各自在运行状态下停止时，都会把主线程的 logger 置为 `null`，不会恢复原来的 `Printer`。如果开关显示正在监控，现场却没有记录，我们先查最后是谁调用了 `setMessageLogging()`，再查消息区间内有没有采到堆栈。

<!-- gracker-diagram: ch17-04-07-block-sampling -->
![卡顿阈值、延迟采样与单个Looper logger](../../assets/diagrams/ch17/ch17-04-07-block-sampling.png)

图：消息耗时超过 200 ms，还得在这条消息执行期间采到堆栈才会上报。首次采样延迟 300 ms，调度还可能更晚。主线程只有一个 logger，停止监控时清空它不会恢复原来的监控器。

### 运行时兼容性：隐藏 API、权限与 native 库

#### 隐藏 API 与主线程 Handler hook

3.7.11 的 `DoKitReal.install()` 在主进程调用 `HandlerHooker.doHook()`。Android 9 及以上先调用包内 `com.didichuxing.doraemonkit.reflection.Reflection.unseal(app)`；这份代码注明源于 FreeReflection，先尝试 `exemptAll()`，失败后再加载内嵌 dex。这和宿主解析一个外部 FreeReflection 2.1.0 依赖是两回事。随后反射：

- `ActivityThread.currentActivityThread`
- `ActivityThread.mH`
- `Handler.mCallback`

`android-17.0.0_r1` 源码中这些成员仍存在，但它们不在公开 SDK 兼容契约内。`HandlerHooker` 没有检查 `unseal()` 的整数返回值，后续反射仍可能失败。它捕获 `Exception` 并打印堆栈，依赖 hook 的功能可能失效。回退分支把 dex 写入 code cache，再用 `DexFile` 加载并删除文件，写入前没有设置只读。在 Android 14 及以上，targetSdk 34+ 的应用动态加载的文件必须只读。官方建议打开文件后、写入内容前就标成只读。API 37 测试要检查具体功能与日志，只看 App 是否崩溃会漏掉失效的 hook。

公开 3.7.11 还在 Android 12（API 31）及以上跳过 SandHook 全局 runtime hook；SandHook 是一种原生方法 hook 框架，源码注释直接写明 Android S 上会崩溃。API 37 设备至少要覆盖冷启动、Activity 跳转、横竖屏、分屏、前后台切换和加固后的安装包，只验证面板能打开的话，覆盖面太窄。

<!-- gracker-diagram: ch17-04-08-reflection-fallback -->
![主线程Handler代理与隐藏API回退](../../assets/diagrams/ch17/ch17-04-08-reflection-fallback.png)

图：DoKit 在主进程尝试豁免隐藏 API 限制，再代理 `ActivityThread` 主线程 `Handler` 的回调。`unseal()` 的返回值没有被检查，排查时要分别确认反射和动态加载是否成功。

#### Manifest、权限与前台服务

3.7.11 核心 AAR 的 manifest 仍写着 `targetSdkVersion 31`，并声明了网络、Wi-Fi、存储、电话状态、相机、悬浮窗、前台服务和唤醒锁等多项权限。构建时，库 manifest 会合并进宿主 App；库里的 targetSdk 不会把最终应用固定在 31。最终 App target 37 后，平台按宿主的目标版本执行新规则。

合并 manifest 时要特别审查：

- `READ_EXTERNAL_STORAGE`、`WRITE_EXTERNAL_STORAGE`：target 30 及以上，`requestLegacyExternalStorage` 恢复不了旧存储模型。文件工具应改用应用私有目录、SAF（Storage Access Framework，由用户选择文件）或受控的测试导出路径。
- `SYSTEM_ALERT_WINDOW`：这是允许界面显示在其他 App 上方的特殊权限。能用应用内悬浮层完成的调试包，优先避免请求系统级悬浮窗。
- `POST_NOTIFICATIONS`：核心库未声明。Android 13 起，非豁免通知受运行时权限控制；宿主 targetSdk 33+ 时可自行选择请求时机。用户拒绝后，前台服务仍需提供通知，用户可以在任务管理器中看到提示，通知栏里却看不到。
- `FOREGROUND_SERVICE_MEDIA_PROJECTION`：库的录屏服务声明了 `mediaProjection` 类型，却缺少对应权限。在 Android 14 及以上、宿主 targetSdk 34+ 时，除 `FOREGROUND_SERVICE` 外还要声明这项权限。每次录屏先通过 `createScreenCaptureIntent()` 请求用户授权，启动对应的前台服务后再调用 `getMediaProjection()`。先注册 `MediaProjection.Callback`，再创建虚拟显示。授权结果和同一个投屏实例都只用于当次录屏，收到 `onStop()` 时释放资源。这套流程维护不了，就禁用录屏。
- `READ_PHONE_STATE`、`CAMERA`、Wi-Fi 与存储权限：若团队不用对应 kit，应在 Debug manifest 中用 manifest merger（清单合并）规则移除，减少测试包权限范围。

AAR 还声明了未导出的 `FileProvider`，authority（ContentProvider 的唯一名称）为 `${applicationId}.debugfileprovider`，其 paths 配置是 `<root-path name="name" path="" />`。即使 provider 不导出，获得临时 URI grant（单个 URI 的临时访问授权）的接收方仍可读取被授予的文件。只在受控测试包启用文件能力，并检查分享目标、可生成的 URI 范围和日志。

库中附带 `dokit_network_config.xml`，内容允许明文 HTTP 流量，但核心 manifest 没有自动引用它。风险判断应看最终合并 manifest：只有宿主把它设为 `android:networkSecurityConfig` 时，这条明文策略才会生效。


#### Native 库与 16 KB 页

3.7.11 的核心 `dokitx` AAR 不含 `.so`，但这个结论只对核心包成立，可选模块要逐个看：

- `dokitx-gps-mock` 带多 ABI（CPU 架构）的 native 库。3.7.11 AAR 中 6 个 arm64 `.so` 的 ELF `LOAD` 段对齐均为 `0x10000`（64 KB），满足 16 KB 的 ELF 对齐要求；还要检查生成的 APK 和设备运行情况。
- `dokitx-pthread-hook` 会传递依赖 Matrix 2.0.2 的 hooks / fd 模块。`matrix-hooks` 与 `matrix-fd` AAR 中 6 个 arm64 `.so` 的 `LOAD` 对齐均为 `0x1000`（4 KB），不满足 16 KB ELF 对齐要求。

先展开依赖图，替换或重新编译 4 KB 对齐的库。再用 `bundletool dump config --bundle=<app.aab>` 看 AAB 请求的对齐方式。`PAGE_ALIGNMENT_16K` 只说明打包要求。对实际分发的 APK，另用 `zipalign -v -c -P 16 4 <app.apk>` 检查未压缩 `.so` 的 ZIP 对齐，最后在 16 KB 页设备上安装运行。官方建议用 AGP 8.5.1 及以上打包未压缩的共享库。改为压缩存储也修不了 ELF 段本身的对齐。面向 Android 15（API 35）及以上、经 Google Play 分发的应用要在 64 位设备上支持 16 KB 页。

`android17-6.18-2026-06_r6`、`r39` 是历史 common kernel 标签，只能提供版本线索。目标设备用的 vendor kernel、实际页大小、应用的 ELF 对齐和最终安装包的运行情况都要分别核验。


### 弱网模式的执行顺序与真实请求

打开弱网开关，为什么有的请求毫无变化，另一些接口却一起报错？先看 OkHttp 客户端的创建时机。3.7.11 插件注入的 `OkHttpHook.addDoKitIntercept()` 在 DoKit 尚未初始化时直接返回。只接运行时 AAR 也不会自动完成这次注入。我们可以在断点处检查目标客户端的 `networkInterceptors` 里有没有 `DokitWeakNetworkInterceptor`。直接命中缓存、没有走网络的请求不会经过它。

拦截器读取 `WeakNetworkManager` 的单例开关和模式，URL 和 HTTP 方法都不在它的判断条件里。同一进程中，其他装了这个拦截器的客户端也可能受影响。所以打开开关前，我们先把写入接口和后台同步隔离到测试环境；当前页面发的是不是 GET，只是要核对的内容之一。

| <span style="white-space:nowrap">模式</span> | 代码做了什么 | <span style="white-space:nowrap">能测试什么</span> | 不能测试什么 |
|---|---|---|---|
| <span style="white-space:nowrap">断网</span> | 先调用 <code>chain.<wbr>proceed(<wbr>chain.<wbr>request(<wbr>))</code>；拿到原响应后，换成空 Body 和 HTTP 400 | UI 收到 400 响应后的状态 | 请求未出网、<code>Unknown<wbr>Host<wbr>Exception</code>、无服务端副作用 |
| <span style="white-space:nowrap">超时</span> | 先 sleep 配置时长，再执行真实请求；拿到原响应后构造 HTTP 400 | 页面延迟一段时间后收到错误码 | <code>Socket<wbr>Timeout<wbr>Exception</code>、连接超时、读取超时 |
| <span style="white-space:nowrap">限速</span> | 包装请求/响应 Body，按 KB 窗口 sleep | 大 Body 慢速读写时的 UI 表现 | DNS、TCP、TLS、丢包、切网、无线电状态 |

只要 `chain.proceed()` 返回响应，哪怕原状态码不是 2xx，“断网”和“超时”模式也会把它改成 400。底层抛出异常时，异常向上传递，DoKit 没有机会改写响应。两个分支都没有主动关闭原响应 Body。所以看到 HTTP 400，服务端有没有处理过请求还得另行确认。这时重试支付、下单、创建、删除或上传操作，可能造成重复提交。

要验证 `IOException`、`UnknownHostException`、`SocketTimeoutException` 分支，可使用受控测试服务器、MockWebServer、网络代理或系统级网络条件，按目标异常构造真实失败。DoKit 弱网只适合安全、幂等的接口，幂等表示同一请求重复执行不会产生额外业务结果。它也可用于观察慢 Body 对页面状态的影响。


### Mock 的执行时机与服务端影响

`DokitMockInterceptor.intercept()` 先执行 `chain.proceed(oldRequest)`。默认 OkHttp 注入把它放在 application interceptor 链，因此这一步可能命中缓存、被后续拦截器短路，或实际访问后端。原响应不是图片、不是 Mock 主机且规则启用并选中场景时，才关闭旧响应，再向 Mock 平台发第二个 GET。平台返回 200 且 Body 非 null 才交付新响应。`newResponseHasData()` 只判断非 null，内容是否非空要另行确认。

这带来三个直接后果：

- Mock 规则在原请求之后才介入，真实网络路径可以到达业务后端。
- 满足场景规则才增加一次 Mock GET；失败或旧请求异常时，能否拿到替换数据没有保证。
- Mock 失败或无 Body 时，回退可能返回已经关闭的 `oldResponse`，透明回退在这份固定实现中没有保证。

因此，DoKit Mock 适合在无副作用的查询接口上检查空列表、字段缺失、超大列表和错误码页面。对下单、支付、发帖、删数据、上传等接口，应改用测试环境的服务端 Mock、通过依赖注入替换 repository（数据访问层），或使用能在发请求前直接返回的自建 interceptor。

<!-- gracker-diagram: ch17-04-12-mock-replacement -->
![原请求、规则、第二请求与回退](../../assets/diagrams/ch17/ch17-04-12-mock-replacement.png)

图：原请求可能命中缓存，也可能到达后端。匹配场景后，DoKit 关闭原响应，再请求 Mock 平台。第二次请求失败时，应用可能拿到已经关闭的原响应。

### 一个可复现的网络测试场景

以商品列表页为例，只测慢响应、缓存和降级逻辑。先确认测试包里所有可能经过弱网拦截器的请求都安全，暂停无关同步，只触发幂等的列表查询。做不到隔离，就改用只服务于该测试的 MockWebServer。

| 步骤 | 条件 | 观察点 | 合格标准 |
|---|---|---|---|
| <span style="white-space:nowrap">正常条件</span> | 测试环境、正常网络 | 首屏、分页、图片与缓存 | 记录请求顺序，作为后续场景的对照；不把浮窗值当性能基准 |
| <span style="white-space:nowrap">慢 Body</span> | 开启限速后发起列表 GET，确认未命中本地缓存 | loading、取消请求、页面退出 | 无主线程阻塞，退出后不更新旧页面 |
| <span style="white-space:nowrap">HTTP 400</span> | 在隔离环境开启“断网”，发起列表 GET 并核对服务端日志 | 错误页、重试入口 | 文案正确，不清掉可用缓存 |
| <span style="white-space:nowrap">空列表</span> | Mock 平台或本地 repository 返回空数组 | 无数据页面与统计事件 | 不应崩溃，不误显示网络错误 |
| <span style="white-space:nowrap">大列表</span> | Mock 返回上限数据 | 列表差量计算（diff）、布局、图片请求 | 用 Perfetto / Macrobenchmark 复核卡顿 |
| <span style="white-space:nowrap">真实超时</span> | MockWebServer 或代理制造 read timeout（读取超时） | 异常分类、逐步延长间隔的重试策略 | 命中 `SocketTimeoutException` 分支，重试次数受控 |

每轮记录应用版本、设备、账号、接口环境、DoKit 开关和操作路径。开发拿到这些条件后，才能复现场景并录制 Perfetto trace 或 Profiler 数据。

### DoKit 面板与专项工具如何分工

| 工具 | 适合回答 | 何时改用该工具 |
|---|---|---|
| Android Studio Profiler / Network Inspector | Profiler 查方法调用、对象分配、heap dump 与进程内存；在 App Inspection 里用 Network Inspector 查请求 | 已找到 CPU、内存或网络异常的操作；Network Inspector 只支持 `HttpsURLConnection` 和 OkHttp |
| Perfetto | 主线程、RenderThread、GPU、Binder（Android 进程间通信）、调度、I/O、FrameTimeline 的时间关系 | 已有稳定复现路径，需要判断事件的先后与因果关系 |
| JankStats | 带 App 状态的慢帧；API 24 起基于 FrameMetrics，更早版本用 OnPreDrawListener 估算 | 要把页面、交互状态与慢帧关联 |
| FrameMetrics | Window 帧耗时及 layout、draw、sync 等阶段 | 要检查单个窗口内帧耗时构成 |
| Macrobenchmark | 在独立测试进程中重复测量启动、滚动与交互 | 修复前后用同设备、同条件比较；目标包应可分析（`profileable`）、不可调试，尽量接近 Release |
| OkHttp `EventListener` | DNS、connect、TLS、请求与响应阶段 | DoKit 网络列表只显示总体请求信息 |

我们可以按下面的顺序处理：

1. 测试用 DoKit 记下异常页面、账号、手势、网络条件和请求。
2. 用安全的幂等接口或专用测试环境把问题稳定复现。
3. 开发按问题类型录制 Perfetto、Profiler、heap dump 或网络阶段数据。
4. 修复后用同一路径做专项测量，再回 DoKit 快速确认主要流程仍可用。

DoKit 缩短“发现到复现”的时间，专项工具负责定位原因和比较修复前后的结果。


### 出站数据与隐私

把 DoKit 当“纯本地面板”来审查，会漏掉出站数据。3.7.11 的运行时默认把 `DoKitManager.ENABLE_UPLOAD` 设为 true，初始化时会尝试上传包名、应用名、版本、DoKit 版本、系统类型和语言等接入信息；内置工具使用统计、“健康体检”和 Mock 还有各自的平台请求。

3.7.11 source JAR 中写死的目的地址包括：

- `https://doraemon.xiaojukeji.com/uploadAppData`
- `https://www.dokit.cn/pointData/addPointData`
- `https://www.dokit.cn/healthCheck/addCheckData`

留空 `productId` 仍会走默认统计路径。调用 `disableUpload()` 后，分别检查初始化、打开工具和启用“健康体检”时的请求。源码里的地址只说明客户端打算访问哪里。即使过去握手成功，接入时也要核对证书、服务状态、数据保留策略和实际出站流量。

网络面板还可能记录 URL、Header、token（访问凭据）、Cookie、请求 Body 和响应 Body。截图、日志导出与文件分享会让更多人或系统接触这些数据，测试账号也可能含真实用户信息；包名带 `debug` 只是命名约定，隐私审查要按数据内容来做。


### Release 隔离：依赖与最终包都要查

3.7.11 的 no-op AAR 只保留一组空实现 API，manifest 只有 minSdk/targetSdk 信息，适合作为 Release 编译占位。开发者仍可能误加完整运行时、可选模块或本地重打包 AAR，因此 CI（持续集成任务）要同时检查解析后的依赖和成品内容。

下面的例子用于没有 flavor、未启用 Gradle 配置缓存的应用模块，只放行 `releaseRuntimeClasspath` 中 DoKit 组的 `dokitx-no-op`。它在 `doLast` 里访问项目的 `configurations`，不适合直接用于启用了配置缓存的构建。这种情况下应改为给任务传入依赖解析结果，避免执行阶段访问 `Project`。CI 必须调用 `check` 或显式执行校验任务，单独调用 `assembleRelease` 不会触发它。

```kotlin
import org.gradle.api.artifacts.component.ModuleComponentIdentifier

tasks.register("verifyReleaseWithoutDoKitRuntime") {
    doLast {
        val components = configurations
            .getByName("releaseRuntimeClasspath")
            .incoming.resolutionResult.allComponents
            .mapNotNull { it.id as? ModuleComponentIdentifier }

        val forbidden = components.filter {
            it.group == "io.github.didi.dokit" &&
                it.module != "dokitx-no-op"
        }

        check(forbidden.isEmpty()) {
            "Release contains DoKit runtime modules: ${forbidden.joinToString()}"
        }
    }
}

tasks.named("check") {
    dependsOn("verifyReleaseWithoutDoKitRuntime")
}
```

多 flavor 工程要为每个正式变体生成对应检查，避免把 configuration（Gradle 依赖集合）名写死后只覆盖一个包。依赖图检查通过后，还要解开最终 APK/AAB 搜索 DoKit 类、组件、权限、资源与 native 库。本地 AAR、shade（把依赖类复制进另一个包）或重打包都可能绕过 Maven groupId 规则。

发布前至少完成这些检查：

- 依赖：正式变体只有 no-op，未包含完整 `dokitx`、插件产物和可选 native 模块。
- 代码与资源：没有 `DoKitReal`、`UniversalActivity`、面板资源、自定义 kit、测试账号菜单、隐藏调试手势和调试 deep link（用 URL/Intent 直接打开页面的入口）。
- Manifest：没有多余的悬浮窗、存储、电话、相机、Wi-Fi、录屏前台服务权限或宽路径 FileProvider。
- 网络：没有 DoKit 统计、健康检查、Mock 平台、网络代理和测试域名请求。
- 数据：没有内网地址、token、Cookie、用户数据、Mock 数据和诊断日志留在 assets、res 或包内数据库。
- 行为：在全新设备、升级安装、通知拒绝、无悬浮窗权限和后台启动限制下测试正式包。
- Native：启用过 GPS mock、pthread hook 等模块时，检查最终包 ABI、16 KB ELF / ZIP 对齐和目标设备运行。

Release 隔离最终要验收签名后的 APK/AAB，Gradle 文件里的依赖声明只是其中一项依据。

<!-- gracker-diagram: ch17-04-15-release-verification -->
![CI任务执行、依赖检查与成品验收](../../assets/diagrams/ch17/ch17-04-15-release-verification.png)

图：CI 要执行 `check` 或示例校验任务，单独执行 `assembleRelease` 不会触发这项检查。按 groupId 过滤会漏掉本地重打包的库，签名后还要检查代码、清单和实际行为。

### 团队如何使用 DoKit

| 角色 | 现场动作 | 应交付的信息 |
|---|---|---|
| 测试 | 切测试环境、查看请求、构造安全的弱网/Mock 条件 | 版本、设备、账号、环境、开关、复现步骤、请求标识 |
| 业务开发 | 检查网络、本地数据和业务状态，增加短期诊断 kit | 初步假设、相关代码路径、需抓取的专项数据 |
| 性能专项 | 固定路径，关闭无关 kit，录制 trace 或运行 benchmark（基准测试） | trace、指标算法、设备条件、修复前后对比 |
| 安全与发布 | 审查权限、组件、出站域名、日志和最终产物 | 依赖与成品扫描记录、风险处置结果 |

我们还应约定三条纪律：

- 新增自定义 kit 时写明负责人、适用环境、数据范围和移除条件。
- 测试报告记录启用的 DoKit 功能；浮窗、网络记录和 hook 都可能改变结果。
- 性能复核包只打开当前调查所需能力，避免多个采集器互相干扰。

### 小结

DoKit 的优势是把调试入口和测试条件带到设备现场。它可以帮助团队更快找到异常页面、稳定复现步骤，并把网络、本地状态和业务诊断入口集中管理。

接入前要确认几个限制。公开 3.7.11 插件仍依赖已从 AGP 8 移除的 Transform API，运行时使用 hidden API hook，旧 manifest 需要按 target 37 重审，可选 native 模块还可能引入不满足 16 KB 对齐的依赖。

弱网和 Mock 对原请求都没有拦截保证，尤其是 Mock：它先调用 `chain.proceed(oldRequest)`，拿到的响应可能来自缓存，也可能来自业务后端。所以看到页面显示了 Mock 数据，服务端有没有收到请求要另外核对。源码见 3.7.11 的 `DokitWeakNetworkInterceptor.java`、`WeakNetworkManager.java` 和 `DokitMockInterceptor.java`。

Debug / QA 包按需启用 DoKit，显式关闭统计上传，隔离写请求后再模拟弱网。找到复现路径后，用 Perfetto、Profiler、JankStats、FrameMetrics 或 Macrobenchmark 验证。Release 包可以保留 no-op，但要在签名产物中排除完整实现、入口、多余权限和调试数据，再运行安装包检查出站请求。

## Measure APM 的端侧采集与平台组成

DoKit 负责研发现场的调试入口。到了 Release 环境，持续采集崩溃、ANR（Application Not Responding，应用无响应）、启动、网络、资源和业务 span（一段有起止时间的操作）的工作交给 Measure，它把事件送入可查询的平台。生产侧的考量也随之变化：既要控制采样与测量扰动，还要承担数据治理、服务端运维、告警和恢复。

### 产品定位与版本现状

Measure 是一套面向移动端的 APM 与问题诊断平台。项目提供 Android、iOS、Flutter、React Native SDK，官网还提供 KMP（Kotlin Multiplatform）薄封装，让共享 Kotlin 代码调用 Android、iOS 原生 SDK。它把 Crash（未捕获崩溃）、ANR、启动、HTTP、CPU、内存、点击、页面导航、业务 span 和 bug report（用户主动提交的问题报告）放进同一套 session（一次连续使用会话）模型。

Matrix、KOOM 更偏向在设备内完成专项采集与诊断；Measure 还提供事件入库、检索、聚合、告警、附件保存和团队协作。它们解决的问题有交集，部署层次与运维范围不同，可以同时使用。

本文以 Android SDK `0.22.0`（`34d2b917`）和 Gradle 插件 `0.14.0` 的发布物为准。服务端用 self-host `v0.13.0`（`59505fd7`）看部署结构，用 `v0.14.0`（`b57fddec`）对照接收规则。**如果要收 API 30+ 的历史 ANR，不要把 SDK 0.22.0 和原版 self-host v0.13.0 配在一起。** 两端对 ANR 数据格式的要求不同，含有这类事件的上传批次可能整批丢失。

SDK、插件和自托管服务分别发版。`98a69b90` 的 `0.23.0-SNAPSHOT` 和 `0.15.0-SNAPSHOT` 是开发快照。截至 2026-12-17，Maven Central 和 Plugin Portal 的 release 字段分别是 `0.24.1` 和 `0.15.0`。对照官网时，先看文档示例用的哪一版，再决定哪些配置能用在自己的包里。


选版本时，有三处容易误判：

- SDK 0.22.0 的 `AppExitCollector` 只处理 ANR，不上报 C/C++ 崩溃。系统提供 `REASON_CRASH_NATIVE`，SDK 对它仍然没有上报路径。[官方接入条件](https://measure.sh/docs/error-monitoring#native-crashes-android)是 Android 12 及以上、SDK 至少 `0.23.0`、插件至少 `0.15.0`，且要在 `measure` 块显式打开默认关闭的 `enableNativeCrashReporting`。
- Measure 能给出线上问题发生前后的上下文，但 CPU 抖动、对象泄漏、掉帧或调度问题仍需 Perfetto、heap dump 和 Android Studio Profiler 等专项工具继续定位。
- SDK 0.22.0 虽用 `compileSdk 36` 构建，却把 API 37 新增触发器中三种类型的整数值写进了代码。满足运行条件时，它会尝试注册 OOM、过量 CPU 退出和冷启动触发器。能否拿到文件还取决于平台和采样策略。

开源产品 Measure 的入口是 `sh.measure.android.Measure`，SDK 把数据上传到配置的 Measure ingest 服务。排查丢报时，我们先查应用里的采集记录和这个接收端。Android 的 `android.os.DropBoxManager`、系统统计守护进程 `statsd` 和 Google Play 的质量指标服务 Play Vitals 各有各的记录，丢报这件事以上面两端的记录为准。[端侧上传实现](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/exporter/Exporter.kt#L190-L218)

### 平台数据怎样流动

从手机到看板，事件要经过端侧采集、批量上传、服务端处理和查询。下图只画事件的主要路径，附件与构建符号另行上传。

在 self-host `v0.13.0` 中，通过校验的事件经过 Ingest API、Apache Iggy 与 Ingest Worker，再写入供查询的 ClickHouse。团队、应用和构建配置等元数据在 PostgreSQL，附件与符号对象在 self-host 的 MinIO，Valkey 处理缓存。Gradle 插件先调用构建 API 获取上传描述，再按预签名地址上传 mapping。Ingest Worker 的符号化流程按构建身份选取 mapping 并调用 Symbolicator。`Symboloader` 同步的是 iOS 系统框架符号，不接收 Android mapping。

<!-- gracker-diagram: ch17-04-17-measure-data-flow -->
![本地持久化、流式缓冲与查询](../../assets/diagrams/ch17/ch17-04-17-measure-data-flow.png)

图：事件在端侧持久化，通过接收端校验后，经 Iggy 和 Ingest Worker 写入事件库，查询时再关联元数据。附件和构建符号另行上传。图中省略了副本、重试与安全组件。

在端上，`SignalStore` 用 SQLite 保存事件记录和 span。ANR、异常以及带请求或响应 Body 的 HTTP 事件把具体内容另存为文件，数据库记录文件路径。附件也有独立的上传流程。排查离线积压时，别只看数据库大小。反过来，文件写出来了，事件也未必已经入库。比如进程在会话写入前就崩溃，SDK 可能保存不了异常。[`SignalStore` 的插入失败处理](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/SignalStore.kt#L255-L274)仍未覆盖这种情况。

`maxDiskUsageInMb` 默认 50，超出 20～1500 的设置会被限制到离它最近的限值。`DataCleanupService` 按事件和 span 的总条数估算用量，每条按 2 KB 计。估算值超过阈值时，它查找最早还有数据的会话；如果不是当前会话，才清理那次会话的数据。这个阈值管不住文件的实际字节数，尤其要单独观察截图和 profile 的磁盘占用。

self-host `v0.13.0` 的 Compose 定义了 dashboard、API、语言模型应用服务、ingest、ingest-worker、cleanup、alerts、symboloader、migrator、Symbolicator、PostgreSQL、ClickHouse、MinIO、Apache Iggy 和 Valkey。基础文件把 ClickStack 和 Iggy Web 放在 `debug` profile 下。生产配置移除了 ClickStack，默认也不启用 `debug`。判断哪些服务在运行，还得看实际部署。[来源: self-host v0.13.0 `compose.yml`](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/self-host/compose.yml#L30-L845)

### 会话、事件、span 与附件

#### Session 的生命周期

SDK 初始化时创建 session。同一进程在后台停留超过 30 秒再回前台，SDK 会新建 session；不超过 30 秒则沿用原会话。每个 event 和 span 都带 `session_id`，页面、点击、资源曲线、错误与业务耗时由此按时间归入同一次使用过程。

0.22.0 默认在 fatal error、ANR 和 bug report 发生时，把截至该事件时间、往前 300 秒内已入库的事件标为需要上报。unhandled 和 handled error 的回放默认关闭。这里有个容易看错的地方：[`markTimelineForReporting` 的 SQL](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/DbConstants.kt#L585-L591)只按时间筛选事件。[下一条语句](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/Database.kt#L637-L670)才用 `session_id` 提高指定会话的优先级。如果刚切过会话，窗口内上一次会话的事件也可能被标记，归属的会话不会变。

我们排查回放里缺了哪些事件时，先查本地有没有对应记录，再查上传批次。回放窗口不会补回没采到的数据，也不决定服务端的保留期。


#### Event 与 span 是两种对象

Event 表示一个时间点发生的事情或一次状态采样。本地记录包含`id`、`session_id`、时间、类型、类型专属数据（上传时以事件类型为键，如 `anr`）、系统属性、用户自定义属性、附件引用和采样标记。事件枚举含 `exception`、`anr`、`app_exit`、`gesture_click`、`screen_view`、`http`、`cpu_usage`、`memory_usage`、`cold_launch`、`profile` 等。枚举里有名字是一回事，自动采集路径是另一回事，0.22.0 的历史退出 collector 就只生成 ANR。

Span 表示一段持续时间，单独保存。核心字段是 `trace_id`、`span_id`、`parent_id`、`session_id`、起止时间、耗时、状态、属性与 checkpoints，checkpoint 是 span 内某个阶段完成时的时间标记。一个 trace 可以由多个有父子关系的 span 组成。event 即使出现在同一条时间线上，也不会自动变成 span。

下面的 JSON 用来理解关联关系，不是 SDK 的原始上传报文。

```json
{
  "session": {
    "id": "s-7f2d",
    "app_version": "8.4.0",
    "os_version": "17",
    "device_model": "Pixel"
  },
  "events": [
    {
      "id": "e-101",
      "session_id": "s-7f2d",
      "timestamp": "2026-07-25T09:00:05.120Z",
      "type": "screen_view",
      "data": {"name": "ProductDetail"}
    },
    {
      "id": "e-102",
      "session_id": "s-7f2d",
      "timestamp": "2026-07-25T09:00:06.220Z",
      "type": "http",
      "data": {
        "method": "get",
        "url": "https://api.example.com/products/42",
        "status_code": 200,
        "client": "okhttp"
      }
    }
  ],
  "spans": [
    {
      "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
      "span_id": "00f067aa0ba902b7",
      "parent_id": null,
      "session_id": "s-7f2d",
      "name": "product.detail.load",
      "duration_ms": 1180,
      "status": "ok"
    }
  ]
}
```

示例里，`session_id` 把同一次使用过程中的事件和 span 串起来，`trace_id` 标识一次调用树。用户 ID 和这两个 ID 的生命周期、用途都不同。后文“与 OpenTelemetry 的关系”会说明怎么用 `session_id`、`trace_id` 和服务端的 `request_id` 排查同一次请求。


#### 一条 ANR 时间线能提供什么

假设用户反馈“打开详情页后卡住”。下面是一条合成时间线，为便于阅读，内存读数已换算成 MB。API 30 及以上，Measure 0.22.0 在后续启动时读取历史退出记录，给 ANR 事件填的是 `ApplicationExitInfo.getTimestamp()`，也就是进程退出时间。它既不是主线程开始阻塞的时刻，也不是 SDK 读到记录的时刻。[Android 17 的时间戳定义](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java#943)

```text
00:00  lifecycle_app: foreground
00:01  screen_view: Home
00:05  gesture_click: feed_item
00:05  screen_view: ProductDetail
00:06  http: GET /products/{id}, 200, 820 ms
00:07  http: GET /recommendations, timeout
00:07  memory_usage: PSS 420 MB -> 680 MB
00:08  gesture_click: back
00:10  process exit: REASON_ANR (read on a later launch)
```

推荐接口在 `00:07` 超时，进程在 `00:10` 因 ANR 退出。能说主线程等了三秒网络吗？光看这条时间线还不行。我们先对照服务端请求日志和 ANR 线程堆栈，查详情页加载、超时回调和返回操作有没有阻塞主线程。PSS 也在上涨，它和这次卡顿有没有关系，还得另查。

先找线程堆栈。API 30 及以上，`AppExitProvider` 最多读 3 条历史退出记录，按 PID 归并。`AppExitCollector` 只处理退出原因为 ANR 的记录，还要找到旧会话，并从 ART 线程转储中读到有效的主线程 Java 栈帧，才能把 `art_thread_dump` 写进事件。系统保存的转储可能已被覆盖，`getTraceInputStream()` 也可能返回 `null`。低于 API 30 才走 `SIGQUIT` 和现场 Java 栈这条路径。[系统的转储保留条件](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java#999)

再找系统 trace。API 36 及以上，SDK 开始采集且能加载 WorkManager 类时，才尝试注册 ANR 触发器。系统在判定 ANR 后、尝试杀进程前触发它，应用可能恢复并继续运行。这时即使拿到了 trace，也未必有一条因 ANR 退出的记录。反过来，历史 `anr` 事件也不保证有 `.perfetto-trace` 附件。两条路径要分开查。

**端上有 ANR，看板上却没有。** 以 SDK `0.22.0` 为例，先在测试环境按请求头 `msr-req-id` 对照上传批次和 ingest 日志。

1. 看事件载荷。[历史 ANR 的构造代码](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/appexit/AppExitCollector.kt#L54-L69)把线程转储放进 `anr.art_thread_dump`，`exceptions` 和 `threads` 都是空数组。原版 [self-host v0.13.0](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/libs/event/event.go#L813-L817) 要求这两个数组各至少有一项，转储再完整也过不了这项校验。
2. 看响应和批次。该版本 [ingest 逐条校验，失败时对整个请求返回 HTTP 400](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/ingest/measure/event.go#L930-L944)，可从响应的 `details` 或服务端日志定位原因。若 0.22.0 收到这个 400，[`Exporter` 会删除该批数据](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/exporter/Exporter.kt#L370-L397)，同批的其他事件和 span 也会受影响。不要等网络恢复后自动补发。
3. 核对服务端版本。[v0.14.0 的校验](https://github.com/measure-sh/measure/blob/b57fddec14d8abfdb7942e87b9685b74eb8fe52b/backend/libs/event/event.go#L946-L961)已允许用 ART 转储代替 `exceptions` 和 `threads`，但还会校验转储大小、主线程栈帧和 `subject` 长度。换版本后，用新的测试样本核对接收结果、看板堆栈和旧会话归属。源码能说明校验规则，部署后的端到端测试要另外做。

有了主线程堆栈，我们知道取样时线程停在哪里。要判断它之前在等什么，还得看这段时间的调度。用 `android/skills` 的 `android-profiler` 时，先确认有没有覆盖现场的系统 trace。

- 有，就用 `system-trace-analysis` 分析。先用 PerfettoSQL 查 `stats` 表中 `severity` 为 `data_loss` 或 `error` 且 `value > 0` 的记录，检查丢失的数据或错误是否影响判断。再看 `thread_state`：`Running` 表示正在执行，`R` / `R+` 表示可运行、等待调度。看到 `S` 或 `D` 时，再对照唤醒者、Binder 调用和锁竞争；单凭 `D`，是不是在等磁盘 I/O 还下不了结论。[来源: system-trace-analysis](https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/workflows/system-trace-analysis/system-trace-analysis.md#L10-L44)
- 只有线程堆栈，或现有 trace 缺了关键时段，就用 USB 连接已开启 USB 调试的 Android 测试机，用 `perfetto-trace-recording` 录制系统 trace。指定应用时还需要包名。录制时重走“打开详情页、请求超时、返回”这条路径。即使复现了卡顿，也要对照线上堆栈和日志，才能判断两次是不是同一个问题。[来源: android-profiler](https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/SKILL.md#L42-L52)


### Android 端能力与源码核对

下表描述 Android SDK `0.22.0` 和插件 `0.14.0` 的端侧行为。确认线上到底采到了什么，还要查实际变体、已生效的远端配置和服务端接收记录。

| 能力 | 端侧来源与主要字段 | 能回答的问题 | 不能据此得出的结论 |
|---|---|---|---|
| Java / Kotlin Crash | 包装 <code>Thread.<wbr>Uncaught<wbr>Exception<wbr>Handler</code>；<code>exception</code> 含异常链、线程、frames（栈帧）、severity（严重级别）、前后台状态 | 崩溃分组、版本回归、混淆栈还原 | 未覆盖 C/C++ native crash；截图也不能替代线程和状态分析 |
| ANR | API 30+ 后续启动读 <code>Application<wbr>Exit<wbr>Info</code>，匹配旧 session 并验证 ART thread dump；低于 30 才用 native SIGQUIT + Java 栈 | ANR 现场与之前的 session 上下文 | API 30+ 无 ANR 截图；找不到旧会话或有效主线程 Java 栈帧会丢弃；原版 self-host v0.13.0 不接受这条历史 ANR 的格式 |
| 历史退出记录 | API 30+ 读取最多 3 条，并按 PID 放入 map；0.22.0 的 collector 仅将其中 ANR 转成事件 | 为 ANR 匹配旧 session 与 ART trace | <code>APP_<wbr>EXIT</code> 枚举和模型仍在，但不是自动上报所有退出原因；native crash / LMK 不能当作已覆盖 |
| HTTP | Gradle 插件对 OkHttp 4.7.0～5.3.2 做自动 instrumentation（构建期插桩）；0.18.0 起支持包装 <code>Http<wbr>URL<wbr>Connection</code>；记录 URL、method、status、起止时间、失败、client，可按 URL 开启 body/header | 端侧耗时、失败率、请求与页面/错误的时序 | Retrofit 若只带 transitive dependency（传递依赖），自动插桩可能失效；请求 body 默认关闭；HTTP event 不等同于服务端 trace |
| 启动 | <code>Measure<wbr>Init<wbr>Provider.<wbr>attach<wbr>Info</code>、进程启动时间、Activity 生命周期与下一帧 draw；生成 cold/warm/hot launch | 以首次 draw 估算的 TTID（Time to Initial Display，首帧显示时间）趋势、启动 Activity、版本对比 | 初始化太晚会丢失早期崩溃并降低起点精度；当前 launch metric 不计算 TTFD（Time to Full Display，内容完整呈现时间），<code>report<wbr>Fully<wbr>Drawn(<wbr>)</code> 在 Measure 中用于触发 profile，TTFD 趋势需另建业务 span |
| App size | Gradle 插件在 <code>assemble&lt;Variant&gt;</code> / <code>bundle&lt;Variant&gt;</code> 后调用 <code>Gzip<wbr>Size<wbr>Calculator</code>，或 bundletool 的 <code>Build<wbr>Apks<wbr>Command</code> / <code>Get<wbr>Size<wbr>Command</code>；variant 指 build type 与 product flavor 组合出的构建变体 | APK（直接安装包）估算下载大小、AAB（应用包发布格式）生成的 APK 下载大小估算上界 | AAB 数值不代表所有设备的真实商店下载量；关闭该 variant 的插件后不会上传 |
| CPU | 前台周期采样 <code>/<wbr>proc/<wbr>self/<wbr>stat</code> 的 utime、stime、cutime、cstime，并按核数、<code>_<wbr>SC_<wbr>CLK_<wbr>TCK</code>（每秒时钟 tick 数）和间隔计算百分比 | 错误前后进程 CPU 趋势 | 该数据不是线程级火焰图，也不能说明某个函数耗时 |
| 内存 | Java/native heap、Debug PSS；<code>/<wbr>proc/<wbr>self/<wbr>status</code> 读取 <code>Vm<wbr>RSS</code> / <code>Rss<wbr>Anon</code> / <code>Vm<wbr>Swap</code>，Linux kB 按 1024 字节解释 | 前后台相关内存趋势，版本与错误现场压力 | API 28 起才取 RssAnon；它和 VmSwap 任一缺失时只返回这组字段中的 RSS。曲线上涨不能直接判泄漏 |
| 点击与滚动 | Curtains 拦截 Window touch；View hit test（按触摸坐标查找目标 View）；Compose 遍历 semantics（语义树）；事件含 target、id/label、坐标、尺寸和触摸时间 | 用户操作顺序、点击或滚动目标的估算 | 无可识别 target 的触摸会被丢弃，时间线无法覆盖所有 dead click（没有产生预期反馈的点击）；Compose 未设置 <code>test<wbr>Tag</code> 时，target id 信息有限 |
| 页面与生命周期 | Activity、Fragment、应用前后台；插件 0.14.0 的 Navigation Compose 范围 2.4.0～2.9.8；可手动 <code>track<wbr>Screen<wbr>View</code> | 页面路径、错误和耗时关联 | 按实际变体依赖与插桩结果核验；route 的动态 ID 会增加基数并泄露业务数据 |
| Trace / span | 手动 span、父子 span、自动 Activity/Fragment screen-load trace；span 含 trace/session/parent、duration、status、attributes、checkpoints | 登录、首屏、支付等业务路径耗时 | 当前 SDK 没有实现通用 OpenTelemetry SDK 的全部能力，也不会自动生成服务端 span |
| Trigger-based profile | 开始采集且能加载 WorkManager 类时，API 36+ 尝试注册 APP_<wbr>FULLY_<wbr>DRAWN / ANR；API 37 再尝试注册 OOM / KILL_<wbr>EXCESSIVE_<wbr>CPU_<wbr>USAGE / COLD_<wbr>START | 取得平台 trace、stack sample 或 Java heap dump 附件 | 依赖注册成功、系统策略与 SDK 采样；不是每次触发都产出，也未注册其余全部新类型 |

#### 从 0.19.0 到 0.22.0 的行为变化

对比两版源码，`0.19.0` 的 `AppExitCollector` 为匹配到会话的 ANR 生成 `app_exit`，`0.22.0` 改为生成带 ART 线程转储的 `anr`。内存读数也变了：`MemoryReader` 从读取 `statm` 页数改为读取 `/proc/self/status` 的 kB 字段。升级前后若曲线突变，先把采集方式的差异核对一遍。

`0.22.0` 的 `DynamicConfig` 默认前台 CPU / 内存间隔均为 5 秒，内存后台间隔为 10 秒；后台内存采集还受 session 采样与进程 importance 筛选。默认 `memoryUsageSessionSamplingRate=0.01f` 表示 0.01%，不是 1%。这些是缺省值，实际运行还要检查远端缓存配置和采集条件。


0.22.0 默认 fatal error 截图开启，遮罩为 `AllTextAndMedia`。低于 API 30 的 SIGQUIT ANR 分支可请求截图，API 30+ 的历史 ANR 分支不请求截图。遮罩和截取成功与否都要在目标环境验证。低版本路径中，`ExceptionFactory` 的常量是 16，但循环条件为 `count <= 16`，每遍历一项就递增计数。所以从常量 16 推不出“一定能拿到 16 条其他线程的栈”，全部线程就更谈不上了。

<!-- gracker-diagram: ch17-04-21-anr-api-branches -->
![ANR两条路径与被丢弃的历史现场](../../assets/diagrams/ch17/ch17-04-21-anr-api-branches.png)

图：API 30 起，SDK 从最多 3 条历史退出记录中按 PID 匹配会话。没有匹配的会话或有效的主线程 Java 栈帧，就丢弃这条 ANR。低版本在收到 `SIGQUIT` 时取 Java 栈，遍历线程数也有限制。

插件 0.14.0 已把 Navigation Compose 上限从旧 0.13.0 的 2.9.7 提升到 2.9.8。其版本 map 只遍历根组件的直接依赖，先解析声明版本，解析不到有效版本时才尝试读取解析结果。因此 Retrofit 只传递引入 OkHttp 的工程应直接固定 OkHttp，或显式安装采集器，并在发布变体验证。

<!-- gracker-diagram: ch17-04-22-http-instrumentation -->
![直接依赖识别、版本范围与网络插桩](../../assets/diagrams/ch17/ch17-04-22-http-instrumentation.png)

图：插件按变体检查直接依赖的版本，决定是否插入网络与导航采集代码。要确认插桩是否生效，还得在发布变体发起请求、切换页面，检查实际事件。

#### Android 17 / API 37 的新增机会

Measure 0.22.0 为 pre-30 SIGQUIT 分支仍带 `libmeasure-ndk.so`。CMake 使用 `-Wl,-z,max-page-size=16384`，0.22.0 AAR 中四个 ABI 的 `.so` 所有 `LOAD` 段对齐值均为 16384；这只证明这些 ELF 段的静态对齐。

应用这边仍要对最终 release APK/AAB 做 16 KB page-size 检查，因为宿主工程的 AGP、NDK（Native Development Kit）、其他 `.so` 和 ZIP 打包对齐都不由 Measure 控制。

与 API 36 相比，API 37 的 `ProfilingTrigger` 新增九种类型。与性能和内存最相关的例子包括 `TRIGGER_TYPE_COLD_START`、`TRIGGER_TYPE_OOM`、`TRIGGER_TYPE_ANOMALY`、`TRIGGER_TYPE_KILL_EXCESSIVE_CPU_USAGE`。冷启动触发器返回新启动的 system trace 与 stack sampling profile（按时间抽样的调用栈），OOM 返回 Java heap dump，anomaly 的附件随异常类型变化（同一 UID 下有多个包注册时，部分异常可能没有产物），过量 CPU 退出触发器返回正在录制的系统 trace 快照。

`ProfileCollector` 先注册全局结果回调，再添加 API 36 的 `APP_FULLY_DRAWN` 和 `ANR`。这一步抛出异常就退出。到 API 37，SDK 再批量添加 OOM（7）、过量 CPU 退出（9）和冷启动（10）；这批调用抛出异常时才逐项重试。这三个值来自 SDK 内复制的 API 37 常量。`ANOMALY` 不在列表中。


- `MeasureConfig.autoStart` 默认为 `true`。若设为 `false`，要等 `Measure.start()` 才进入注册路径。WorkManager 是 `compileOnly` 依赖，宿主运行时缺少这个类就跳过注册。`Measure.stop()` 会尝试移除已记录的触发器并注销回调。
- 同一类型重复注册会替换旧设置。SDK 为每种类型请求至少间隔 1 小时，平台还有限额和特性开关。`ProfilingManager` 在连接不上系统服务时可以直接返回，所以 SDK 日志里的注册数量，和系统实际接受的数量是两回事。
- OOM 要求自定义异常处理器继续调用系统默认处理器。冷启动采集在应用调用 `reportFullyDrawn()` 时结束，未调用时 AOSP 默认窗口为 5 秒。采集可能延迟开始，缓冲区满后还会丢弃较新的事件。`APP_FULLY_DRAWN` 则是在冷启动调用 `reportFullyDrawn()` 后截取已有系统 trace 的快照。
- SDK 只处理成功结果，还会核对文件是否存在、扩展名和触发类型，再按 `profileSamplingRate` 采样。默认 100% 说的是通过这些检查的结果，和每次故障都有文件是两回事。

0.22.0 识别 `.perfetto-trace`、`.perfetto-java-heap-dump`、`.perfetto-heap-profile` 和 `.perfetto-stack-sample`。SDK 优先用文件名里的时间，解析失败再看修改时间，最后才用当前时间。对 ANR，先找该时间点之前或当时、相距不超过 3 分钟的最近 ANR 会话。没有匹配时，和其他 profile 一样按文件时间查会话，再找不到才用当前会话。这是推断出来的关联。

文件存在但看板下载不了时，我们先查事件批次，再查 WorkManager。SDK 会把附件类型随事件一起提交。原版 [v0.13.0 的类型列表](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/libs/event/attachment.go#L74-L100)里有 `perfetto_trace`，却没有 `perfetto_java_heap_dump`、`perfetto_heap_profile` 和 `perfetto_stack_sample`，带这些类型的请求过不了校验。[v0.14.0](https://github.com/measure-sh/measure/blob/b57fddec14d8abfdb7942e87b9685b74eb8fe52b/backend/libs/event/attachment.go#L74-L107) 已列出这四种类型。事件获接收并拿到上传地址后，才检查有网络约束的上传任务、地址是否过期和本地文件是否还在。

<!-- gracker-diagram: ch17-04-25-profile-artifact-pipeline -->
![平台结果、采样、session关联与独立上传](../../assets/diagrams/ch17/ch17-04-25-profile-artifact-pipeline.png)

图：平台返回的文件通过 SDK 检查和采样后，按时间关联会话。服务端接收事件并签发上传地址后，WorkManager 才接手附件。SDK 请求的每类 1 小时间隔，不保证系统按时交付文件。

### 接入还包括平台侧工作

[SDK 0.22.0 随附的接入页](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/frontend/dashboard/content/docs/getting-started/android.mdx#L7-L24)列出的最低要求是 minSdk 21、compileSdk 34、AGP 8.1.0、JDK 17，没有指定 targetSdk 35。SDK 自身以 compileSdk 36 构建。宿主能用多低的编译版本，还要看 WorkManager、AndroidX 等完整依赖。

[官网接入页](https://measure.sh/docs/getting-started/android)的示例已换成 SDK `0.24.1` 和插件 `0.15.0`，最低要求表把 AGP 列为 8.1.1，并列出 Compose UI 1.6.0（BOM `2024.01.00`）。下面这组坐标对应前文分析的版本：

```kotlin
plugins {
    id("sh.measure.android.gradle") version "0.14.0"
}

dependencies {
    implementation("sh.measure:measure-android:0.22.0")
}
```

Gradle 插件负责 OkHttp、HttpURLConnection、AndroidX Navigation 等字节码插桩，还负责构建大小与 R8/ProGuard mapping 上传。R8/ProGuard 会压缩并混淆 Java/Kotlin 字节码，mapping 文件记录混淆前后的名称对应关系，服务端用它还原调用栈。禁用某个 variant 的插件会减少构建步骤，也可能让该 variant 缺少自动网络采集、包大小趋势或混淆栈还原。

采集授权允许时，我们在 `Application.onCreate()` 开头尽早调用 `Measure.init(this, MeasureConfig())`，并把 API key 与 ingest URL 放在不同 build type、product flavor 的 manifest placeholder 或其他受控配置中。build type 是 release/debug 等构建模式，product flavor 是产品或环境维度，manifest placeholder 会在构建时把指定值代入 Manifest。若延迟初始化，早期 Crash 与启动耗时会缺少数据，事后也补不回来。

SDK 接好后，平台侧仍有这些工作：

- 为线上 release、预发 staging、调试 debug 决定是否拆分应用或环境，防止测试数据混入线上参照值。
- 让 API key、API URL、mapping、版本名、version code（整型构建版本号）与构建产物一一对应。
- 配置采样率（目标采样比例）、URL 规则、截图、日志、retention、权限与告警。
- 建立告警负责人、去重规则、分批发布判断和处置时限。
- 监控 SDK 自身的启动耗时、主线程操作、磁盘占用、网络量与附件量。

官方在 Pixel 4a / Android 13 的简单样例上用 Macrobenchmark 重复测试 35 次，测得 SDK `0.16.0` 增加约 17.5～31.3 ms TTID，中位数 24.3 ms；识别点击目标并生成 layout snapshot（布局快照）约增加 0.6～1 ms。这组数字只适合作为回归参照，业务应用应使用自己的基准机、启动路径和 release 构建复测，尤其要关注低端机、首装、离线积压和大量 Compose 节点。


### 自定义 trace 的命名与跨端关联

#### 命名与属性

Span 名称上限为 64 个字符，checkpoint 名称上限也是 64 个字符，每个 span 最多 100 个 checkpoints。命名应表达稳定的业务步骤，动态值放到值域、类型和隐私范围都受约束的属性里。

| 场景 | 推荐 span 名 | 推荐属性 | 不应放进名称的内容 |
|---|---|---|---|
| 登录 | `auth.login` | `login_method`、`result` | 用户 ID、手机号、错误全文 |
| 首屏 | `home.first_content` | `source`、`item_count`、`cache_hit` | 实验参数拼接串、时间戳 |
| 支付 | `checkout.payment.submit` | `provider`、`result`、`retry_count` | 订单号、金额、token |
| 图片解码 | `media.thumbnail.decode` | `format`、`width_bucket`、`cache_hit` | 图片 URL、文件路径 |

单位要写进属性名，例如 `payload_bytes`、`image_width_px`、`queue_wait_ms`。枚举值应受控，布尔量用布尔类型，避免把任意异常文本、完整 URL 或用户输入当成聚合维度。

下面是同步业务片段，使用 0.22.0 的 `SpanBuilder` API。`tokenizeCard()` / `submitOrder()` 由项目提供。父子 span 各自负责成功/失败状态与 `finally` 收尾，父 span 结束了，子 span 的收尾仍要自己做。

```kotlin
val payment = Measure.startSpan("checkout.payment.submit")
    .setAttribute("provider", "example_pay")

try {
    val tokenize = Measure.createSpanBuilder("checkout.payment.tokenize")
        ?.setParent(payment)
        ?.startSpan()
    try {
        tokenizeCard()
        tokenize?.setStatus(SpanStatus.Ok)
    } catch (t: Throwable) {
        tokenize?.setStatus(SpanStatus.Error)
        throw t
    } finally {
        tokenize?.end()
    }

    submitOrder()
    payment.setCheckpoint("order_accepted")
        .setAttribute("retry_count", 0)
        .setStatus(SpanStatus.Ok)
} catch (t: Throwable) {
    payment.setAttribute("error_type", t.javaClass.simpleName)
        .setStatus(SpanStatus.Error)
    throw t
} finally {
    payment.end()
}
```

父 span 表示支付提交，子 span 只覆盖令牌化。异常原样抛回业务层，诊断代码不吞失败。属性仅记录受控错误类型，可能含账号或订单信息的 message 不写入。`createSpanBuilder()` 在 SDK 未初始化时可能为 null，“代码走完”也就说明不了 trace 已被采集。

<!-- gracker-diagram: ch17-04-27-span-exception-close -->
![父子span在成功与失败路径都收尾](../../assets/diagrams/ch17/ch17-04-27-span-exception-close.png)

图：令牌化子 span 与支付父 span 各自设置状态，在 `finally` 中结束。异常继续交给业务层处理。若拿不到 builder，或 span 未被采样，看板就可能缺少这段记录。

#### 与 OpenTelemetry 的关系

移动 session 和分布式 trace 解决不同问题。session 关注应用前后台、设备、页面、手势、Crash、ANR 和资源曲线；OpenTelemetry（OTel，一套跨语言可观测性标准）trace 关注跨进程调用树、服务与依赖耗时。二者可以通过 W3C Trace Context 关联：它规定如何在请求头中传递 trace 上下文，无需把 session ID 改造成服务端 trace ID。

Measure Android SDK 能从 span 生成 `traceparent`，值中包含版本、trace ID、发送方 span ID 与采样标记。先完成 SDK 初始化并启动采集。`startSpan()` 未初始化时会返回无效 span，而获取请求头的两个方法会直接访问内部实例。下面只构造请求，使用已开始且仍有效的 `activeSpan`。调用方执行请求并在成功、失败或取消后结束该 span。构造 Request 不会发送网络请求。

```kotlin
val request = Request.Builder()
    .url(paymentUrl)
    .header(
        Measure.getTraceParentHeaderKey(),
        Measure.getTraceParentHeaderValue(activeSpan),
    )
    .build()
```

服务端 OpenTelemetry instrumentation（自动提取并创建 trace 的中间件或 SDK）读取 `traceparent` 后，可继续同一个 `trace_id`；Measure 的自动 HTTP event 仍是 session 时间线事件，不会自动把每个 OkHttp 请求挂到自定义 span 下。

建议把三类 ID 分工固定下来：

- `session_id`：从移动错误或用户反馈回到 Measure 会话。
- `trace_id`：从移动 span 跳到服务端 APM，并追踪跨服务调用。
- `request_id`：保留服务端日志系统自己的单请求检索键，作为尚未全面接入 trace 的补充。

如果网关会丢弃未知 header，要把 `traceparent` 加入转发规则，并核对服务端采样策略。采样位表达上游决定，不强制后端保存 trace；远端接收失败、独立采样或导出失败仍可能造成两端缺一。若服务端另起 trace，至少在移动 span 和服务端日志同时记录一个不直接识别用户的 request ID，并通过真实请求验证两端可以互查。


### 自托管的成本与故障点

#### 官方自托管定位

当前官方文档把安装脚本定位为单台虚拟机部署，并说明 self-host 更适合云服务不可用、又有资深基础设施工程师持续维护的强监管环境。若需要分布式、安全且可横向扩展的部署，官方推荐其托管云。文档同时警告，配置错误可能造成数据丢失、安全漏洞和停机。最低机器规格是 x86-64 Ubuntu 24.04 / Debian 12、4 vCPU、16 GB RAM、100 GB 系统盘。

这组配置只是安装下限。我们估算容量时，先把日活用户数换成每天的会话数。按计划的采样率做试点，分别记录每千次会话写入 ClickHouse 的事件和写入 MinIO 的附件各占多少空间。用“每日会话数 ÷ 1000 × 每千次会话占用的空间 × 保留天数”分别估算两边的存储需求，再测试 ClickHouse 查询、MinIO 增长、Iggy 积压和清理吞吐。

#### 数据分别保存在哪里

| 数据 | 主要存储或服务 | 容量与恢复重点 |
|---|---|---|
| 事件、span、聚合查询数据 | ClickHouse | 分区、TTL（Time To Live，到期清理规则）、cleanup、磁盘水位、查询并发 |
| 团队、应用、权限、配置等元数据 | PostgreSQL | 一致性备份、迁移、凭据与恢复演练 |
| 截图、layout snapshot、profile、符号文件等对象 | MinIO | 对象生命周期、跨区备份、删除一致性 |
| ingest 缓冲 | Apache Iggy | 消费积压、磁盘保护、重放与重复处理 |
| 缓存/短期状态 | Valkey（Compose 服务名为 `redis`） | 丢失后的可恢复性、内存与淘汰策略 |
| 符号处理 | 构建 API / Ingest Worker / Symbolicator | mapping 与 App version/build 关联；Symboloader 另管系统符号同步 |

Android R8/ProGuard mapping 由插件在 assemble / bundle 之后的 build upload 路径上传，构建 API 与预签名对象上传分开。自托管环境要保证构建上传与事件 ingest 使用同一个 app/API 配置，并以 version name、version code、app identifier（应用包标识）关联。Compose 中存在 Symbolicator 只说明平台具备符号处理服务。本文采用的 Android SDK 0.22.0 仍不会上报原生崩溃。

<!-- gracker-diagram: ch17-04-29-mapping-symbolication -->
![Android mapping经构建API上传与处理](../../assets/diagrams/ch17/ch17-04-29-mapping-symbolication.png)

图：插件先通过构建 API 拿到地址，上传 mapping。后端按构建身份查找 mapping，还原混淆栈。Symboloader 负责 iOS 系统框架符号，不接收 Android mapping。

#### 保留期、附件与备份

self-host `v0.13.0` 关闭计费时，应用 retention 可设 30～365 天，默认取 30 天。开启计费的云环境按套餐权益决定，自托管的范围照搬过去会出错。线上清理之外，附件、数据库备份、对象快照仍需逐项确认期限。Dashboard 配置为 30 天，管不到 180 天备份里的数据。

至少进行以下恢复演练：

- PostgreSQL 与 ClickHouse 在同一恢复点附近恢复后，应用、session 和查询是否仍对应。
- MinIO 恢复后，截图、profile、mapping 引用是否还可读取。
- Iggy 有积压时升级或重启，是否会漏数据或造成重复入库。
- 从一个稳定 `vMAJOR.MINOR.PATCH` tag 升级前，是否完成官方 migration guide 要求，并验证回滚数据兼容性。

生产部署选官方自托管的稳定 `vMAJOR.MINOR.PATCH` 标签，避开 `main`。SDK 0.22.0 接入表把 Android SDK `>=0.16.0` 的服务端下限列为 `0.10.0`。这个下限只是起点，历史 ANR 和 profile 附件都要核对 ingest 支持的实际字段及类型。

从 `v0.13.0` 升到 `v0.14.x`，按[官方迁移指南](https://measure.sh/docs/hosting/migration-guides/v0.14.x)预留停机窗口。停机期间 SDK 可能收到 HTTP 503，0.22.0 会保留这批数据供后续重试。服务重启后还必须执行 `migrations/v0.14.x-data-backfills.sh` 回填数据，否则看板会运行异常。跨多个迁移版本时依次执行各版指南。恢复后分别验证积压批次和新样本，不要把停机期间的 503 和格式不兼容的 400 混为一谈。


#### 小团队也要算的账

| 阶段 | 推荐范围 | 主要成本 |
|---|---|---|
| 2～4 周试点 | 单应用、一个 release 版本、Crash/ANR/HTTP/会话 | 机器、接入、隐私审查、mapping 与告警验证 |
| 中型团队 | 多应用、多环境、按版本灰度、业务 trace | 容量规划、查询性能、权限、值班、备份与升级 |
| 强合规私有化 | 区域隔离、审计、删除流程、灾备 | 安全加固、身份系统、密钥轮换、证据留存与恢复演练 |

这张表没有给固定金额，因为附件比例、事件采样、日活和查询频率比团队人数更能决定成本。试点要记录每千 session 的 ClickHouse 增量、MinIO 增量和 ingest 峰值，再外推预算。


### 隐私策略与采集范围

Measure 用 Adaptive Capture 管理远端采集配置。Dashboard 可以调整采样、截图遮罩和日志，无需发布新 APK。0.22.0 启动时先读磁盘缓存，只有距上次获取的时间超过缓存期限才尝试刷新。新配置写入磁盘，留给后续启动使用。

迁移旧配置时，`crash_timeline_duration` 和 `crash_take_screenshot` 已弃用，只有缺少新字段 `error_replay_duration` 和 `error_fatal_take_screenshot` 时才分别回退读取。缓存未过期、离线或请求失败都会推迟生效。敏感页面别指望靠临时调低远端采样率来止损。有权扩大采集范围的账号和变更记录也要审计。

`autoStart=false` 只推迟 `start()` 路径。0.22.0 的 `MeasureInternal.init()` 仍会初始化会话、注册启动采集器，并在配置回调中尝试读取 API 30+ 的历史退出记录、调用导出器。若要求授权前不做这些操作，就把初始化本身放到授权之后，再核对本地文件和出站请求。`enableFullCollectionMode` 会覆盖多项采样设置，官方建议仅在调试时使用。

<!-- gracker-diagram: ch17-04-32-adaptive-capture-cache -->
![远端配置的下载与下次启动应用](../../assets/diagrams/ch17/ch17-04-32-adaptive-capture-cache.png)

图：SDK 启动时先用磁盘缓存，缓存过期才尝试更新。新配置留到后续启动使用。遇到离线或请求失败，重启两次也未必能看到变化。

| 采集内容 | 当前默认或控制点 | 建议 |
|---|---|---|
| 用户 ID | <code>set<wbr>User<wbr>Id(<wbr>)</code> 会跨启动持久化，<code>clear<wbr>User<wbr>Id(<wbr>)</code> 只影响后续标识 | 使用匿名内部 ID；登出清理；不要上传邮箱、手机号 |
| Intent data | <code>track<wbr>Activity<wbr>Intent<wbr>Data=<wbr>false</code> | 保持关闭，除非逐字段确认 deep link（打开应用内页面的链接）与 extras（Intent 附加参数）不含 token 或账号 |
| HTTP body/header | 自动采集默认关闭；请求和响应分别按完整 URL 匹配，忽略大小写，支持 <code>*</code>；OkHttp 的 Body 还要求 JSON 类型；Authorization、Cookie、Set-Cookie、Proxy-Authorization、WWW-Authenticate、X-Api-Key 在 0.22.0 的自动采集路径中始终过滤 | 只对白名单接口短期开启；业务层先脱敏；不要把 GraphQL 全量 body 当成普通诊断字段 |
| URL | OkHttp 在 <code>callStart</code> 读取完整 URL，关闭 Body 采集也不会隐藏它 | 敏感接口可用 <code>httpDisableEventForUrls</code> 排除自动事件。自行记录时去掉 query（<code>?</code> 后参数）、fragment（<code>#</code> 后片段）、签名参数和路径中的用户/订单 ID；统一成取值数量受控的 endpoint（接口路径） |
| 自动日志 | 默认关闭，最低采集 severity 与 ignore regex 可远端配置 | severity 是日志级别，regex 是正则过滤规则；日志正文仍要按敏感级别审查，异常对象不要直接拼完整请求 |
| Crash/ANR 截图 | 0.22.0 默认 fatal error 截图和 AllTextAndMedia；ANR 截图仅 pre-30 分支 | API 30+ 不期待 ANR 截图；敏感页面验证实际禁采与遮罩 |
| 点击 layout snapshot | click 默认可生成，连续 snapshot 有 750 ms 节流 | 检查文本、content description、Compose semantics 和 <code>test<wbr>Tag</code> 是否泄露业务数据 |
| Bug report 附件 | 最多 5 个，描述最多 4000 字符 | 让用户预览并删除附件；服务端校验类型、大小和访问权限 |
| 本地磁盘 | 默认 50 MB 是按记录条数估算的清理阈值，非磁盘硬上限 | 分开量数据库、事件文件和附件；明确登出、换账号和拒绝采集后的处置方式 |
| 服务端 retention | self-host 非计费 30～365 天，默认 30；云端按套餐 | 同时确认库、对象和备份期限 |

`clearUserId()` 会清除本地持久化标识，让后续 event 不再带该 ID，已经上传的历史 session 则不会自动删除。应用级保留期配置和按用户 ID 擦除是两回事，后者能否做到要靠演练确认。上线前要用自己的部署版本演练检索、导出、删除、缓存失效、对象删除和备份到期。在这些演练做到位之前，先不上传可直接识别个人的数据。


### Firebase、Sentry 与 Measure 怎样选

下表比较的是产品重心，不是功能数量排名。各产品都在快速变化，采购或迁移前要用目标版本复核。

| 维度 | Firebase Crashlytics + Performance | Sentry | Measure |
|---|---|---|---|
| 托管形态 | Google 托管，无官方 self-host | 官方 SaaS；自托管版的 Android 系统符号解析受限 | 官方云；Apache-2.0 仓库与单机 self-host |
| Android 错误 | JVM、NDK Crash；Crashlytics 在 Android 11+ 通过历史退出原因报告 ANR | JVM/NDK 错误、breadcrumbs（错误前的简短事件轨迹）；致命 ANR 在 Android 11 起读退出记录，低版本用 Watchdog | 0.22.0：JVM Crash、按 API 分支采 ANR；无 native crash |
| 性能视角 | 启动、屏幕渲染、自定义 trace；自动 HTTP/S 采集需 Performance 插件 | 跨端 error、transaction/span；按配置开启 profiling 和 replay | 启动、HTTP、screen-load/custom span、资源曲线与 session timeline |
| 会话上下文 | Crashlytics breadcrumbs 依赖 Analytics；Performance 数据在 Firebase 看板 | breadcrumbs、release health、移动 replay（Android 8.0 / API 26 起）等 | 点击、导航、HTTP、CPU、内存、错误、附件围绕移动 session 组织 |
| 数据控制 | 服从 Firebase 服务区域、条款与导出能力 | SaaS 或自运维 self-hosted | 适合需要查看完整源码并控制自托管数据面的团队 |
| 运维成本 | 客户端与控制台配置为主 | self-hosted 架构复杂；SaaS 可降低运维负担 | 官方脚本是单机定位；全套服务仍需容量、备份、升级和安全运营 |

可以按问题类型做决策：

- 已深度使用 Firebase，需求集中在 Crash/ANR、启动、HTTP 和屏幕渲染指标：优先验证 Firebase，接入和团队学习成本通常较低。
- 需要 Web、后端、移动统一错误与 trace，或已经使用 Sentry：优先评估 Sentry，避免再建一套跨端问题系统。
- 主要是移动应用，希望源码透明、自托管，并重视错误前的点击、页面、网络与资源上下文：Measure 值得试点。
- 核心需求是 native crash：本文的 Measure 0.22.0 没有这项采集，得搭配别的方案或评估新版。评估新版时，分别验证系统版本、插件开关、服务端接收和符号还原。
- 核心需求是精确掉帧归因：仍要以 FrameTimeline、Perfetto 与源码分析为准，三者的聚合指标都替代不了。


### 2～4 周试点怎么验收

试点不宜从“把开关全打开”开始。选择一个有稳定发布节奏、能制造测试 Crash/ANR、流量可控的应用，我们按周逐步扩大验证范围。

#### 第 1 周：接入与数据范围

- 固定 SDK `0.22.0` 与插件 `0.14.0`。自托管可从已支持上述 ANR 和附件格式的 `v0.14.0` 开始验证，或选择已核对接收规则的其他部署版本。记录实际版本和生效配置。
- 验证 release mapping 上传、混淆 Crash 还原、冷/温/热启动分类。
- 在隔离测试包中复现前后台 JVM Crash 和主线程死锁。API 30+ 先确认系统有 `REASON_ANR` 退出记录，再重启应用，逐项核对旧会话、转储、ingest 响应和看板。验证后移除故障注入代码。
- 抓包检查 URL、header、body、用户 ID、截图、layout snapshot。
- 记录 SDK 对 TTID、主线程、网络量和本地磁盘的影响。

#### 第 2 周：会话是否能缩短定位

- 用同一条业务路径制造慢接口、接口失败、内存增长和 ANR。
- 让未参与接入的工程师只根据看板还原复现步骤。
- 检查 session 搜索能否按版本、设备、页面、事件和匿名用户 ID 找到目标。
- 记录误导性 target、重复 screen、动态 route 和告警噪声。

#### 第 3～4 周：运营与恢复

- 为登录、首屏、支付、图片解码各接一个稳定 span，验证 P50（中位数）、P95（95% 样本不超过的耗时）与样本明细。
- 传播 `traceparent` 到一个服务端接口，从移动 session 跳到后端 trace。
- 调整采样后复核成本、查询速度和故障样本完整度。
- 自托管团队执行一次版本升级、数据备份与恢复演练。
- 演练用户数据检索与删除，确认对象存储和备份的处置时限。

验收表要包含可量化标准：

| 问题 | 建议通过标准 |
|---|---|
| Crash 定位 | release mapping 自动关联；测试混淆栈可还原；分组不被动态 message 打散 |
| ANR 上下文 | 能看到有效线程 dump 与问题前页面/点击/HTTP；API 30+ 历史 ANR 能回到匹配的旧 session |
| Session 检索 | 已知测试 session 在约定时限内可按至少两种维度找到 |
| 告警噪声 | 每类告警有负责人、抑制规则和可接受误报率 |
| Trace 规范 | 名称无动态 ID；属性有类型、单位、基数与隐私约束 |
| 平台成本 | 已测每千 session 数据量、附件占比、查询延迟和恢复时间 |
| Android 17 | 在 API 37 上分别回归既有采集和 OOM / cold-start / excessive-CPU profile，核对注册日志、事件批次响应、实际附件与 WorkManager 上传；未收到结果不直接判无故障 |

判断试点是否通过，要看“采到数据”能否转化为“更快找到根因”，以及团队是否愿意持续投入数据治理和平台维护。


## 参考资料

- [DoKit 官方仓库](https://github.com/didi/DoKit)
- [DoKit Android 接入说明](https://github.com/didi/DoKit/blob/master/Android/README.md)
- [DoKit `master` 审阅提交](https://github.com/didi/DoKit/tree/626827cddb2feb2f3aee87a52a064b4e5ca2bed4)
- [`master` 固定提交的 `Android/config.gradle`](https://github.com/didi/DoKit/blob/626827cddb2feb2f3aee87a52a064b4e5ca2bed4/Android/config.gradle)
- [GitHub `3.1.7`（iOS）release](https://github.com/didi/DoKit/releases/tag/3.1.7)
- [Maven Central：dokitx 元数据](https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx/maven-metadata.xml)
- [Maven Central：dokitx 3.7.11 POM](https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx/3.7.11/dokitx-3.7.11.pom)
- [Maven Central：dokitx 3.7.11 AAR](https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx/3.7.11/dokitx-3.7.11.aar)
- [Maven Central：dokitx 3.7.11 source JAR](https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx/3.7.11/dokitx-3.7.11-sources.jar)
- [Maven Central：dokitx-plugin 3.7.11 source JAR](https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx-plugin/3.7.11/dokitx-plugin-3.7.11-sources.jar)
- [Maven Central：dokitx-gps-mock 3.7.11 AAR](https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx-gps-mock/3.7.11/dokitx-gps-mock-3.7.11.aar)
- [Maven Central：dokitx-pthread-hook 3.7.11 POM](https://repo.maven.apache.org/maven2/io/github/didi/dokit/dokitx-pthread-hook/3.7.11/dokitx-pthread-hook-3.7.11.pom)
- [Maven Central：Matrix hooks 2.0.2 AAR](https://repo.maven.apache.org/maven2/com/tencent/matrix/matrix-hooks/2.0.2/matrix-hooks-2.0.2.aar)
- [Maven Central：Matrix fd 2.0.2 AAR](https://repo.maven.apache.org/maven2/com/tencent/matrix/matrix-fd/2.0.2/matrix-fd-2.0.2.aar)
- [Android Gradle Plugin API 更新：Transform API](https://developer.android.com/build/releases/gradle-plugin-api-updates)
- [Android 14 前台服务类型要求](https://developer.android.com/about/versions/14/changes/fgs-types-required)
- [Android 13 通知运行时权限](https://developer.android.com/develop/ui/views/notifications/notification-permission)
- [Android 11 分区存储变更](https://developer.android.com/about/versions/11/privacy/storage)
- [Android 16 KB 页支持指南](https://developer.android.com/guide/practices/page-sizes)
- [`android-17.0.0_r1`：`ActivityThread.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [`android-17.0.0_r1`：`Handler.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Handler.java)
- [`android-17.0.0_r1`：`Looper.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Looper.java)
- [`android17-6.18-2026-06_r39` 历史 common kernel tag](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r39/)
- [`android17-6.18-2026-06_r6` common kernel](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/)

- [Measure 仓库快照：`8a189ea1e9728105773c1c81fb6cc8797e6b2d15`](https://github.com/measure-sh/measure/tree/8a189ea1e9728105773c1c81fb6cc8797e6b2d15)
- [Measure 历史仓库快照：`7501820c8e6f8bfc8a512061e1d2504b465e0466`](https://github.com/measure-sh/measure/tree/7501820c8e6f8bfc8a512061e1d2504b465e0466)
- [Measure Android SDK `0.19.0` release](https://github.com/measure-sh/measure/releases/tag/android-v0.19.0)
- [Measure Android SDK Maven metadata](https://repo.maven.apache.org/maven2/sh/measure/measure-android/maven-metadata.xml)
- [Measure Android SDK `0.19.0` AAR](https://repo.maven.apache.org/maven2/sh/measure/measure-android/0.19.0/measure-android-0.19.0.aar)
- [Measure Gradle 插件 metadata](https://plugins.gradle.org/m2/sh/measure/android/gradle/sh.measure.android.gradle.gradle.plugin/maven-metadata.xml)
- [Android SDK 构建配置：minSdk 21、compileSdk 36](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/build.gradle.kts)
- [Android SDK 动态配置默认值](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/config/DynamicConfig.kt)
- [Android ANR `SIGQUIT` handler](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/jni/anr_handler.c)
- [Measure native library 16 KB linker alignment](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/CMakeLists.txt)
- [Measure 0.22.0 RSS：proc status kB 字段](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/performance/MemoryReader.kt)
- [android-profiler：录制新 trace 和分析现有 trace 分别需要什么](https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/SKILL.md#L37-L52)
- [Perfetto 系统 trace 录制条件](https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/workflows/perfetto-trace-recording/perfetto-trace-recording.md#L1-L15)
- [Perfetto 系统 trace 分析：数据缺失、线程状态和慢帧](https://github.com/android/skills/blob/196e1a6768014b45b7743cb8d47fb23468f5145f/profilers/android-profiler/workflows/system-trace-analysis/system-trace-analysis.md#L10-L60)
- [Android 17 `ProfilingTrigger`：ANR 触发的系统 trace 快照](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java#42)
- [Measure 0.22.0：读取历史退出记录和 ART 线程转储](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/appexit/AppExitProvider.kt#L41-L128)
- [Measure 0.22.0：ANR 事件中的 `art_thread_dump`](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/appexit/AppExitCollector.kt#L23-L69)
- [Measure 0.22.0：WorkManager 与 `ProfileCollector` 的注册条件](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/MeasureInternal.kt#L422-L426)
- [Android `ProfileCollector` 0.22.0 尝试注册的触发类型](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/profiling/ProfileCollector.kt)
- [Android span 与 W3C `traceparent` API](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/Measure.kt)
- [Measure self-host production Compose](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/self-host/compose.prod.yml)
- [Measure 历史 self-host Compose](https://github.com/measure-sh/measure/blob/7501820c8e6f8bfc8a512061e1d2504b465e0466/self-host/compose.yml)
- [历史快照的 Navigation Compose 插桩上限](https://github.com/measure-sh/measure/blob/7501820c8e6f8bfc8a512061e1d2504b465e0466/android/measure-gradle-plugin/src/main/kotlin/sh/measure/asm/NavigationTransformer.kt)
- [Measure Android SDK 接入指南](https://measure.sh/docs/sdk-integration-guide)
- [Measure 当前 Android 接入页](https://measure.sh/docs/getting-started/android)
- [Measure Kotlin Multiplatform 接入页](https://measure.sh/docs/getting-started/kotlin-multiplatform)
- [Measure Session Timeline](https://measure.sh/docs/features/feature-session-timelines)
- [Measure Crash Reporting](https://measure.sh/docs/features/feature-crash-reporting)
- [Measure ANR Reporting](https://measure.sh/docs/features/feature-anr-reporting)
- [Measure Network Monitoring](https://measure.sh/docs/features/feature-network-monitoring)
- [Measure Performance Tracing](https://measure.sh/docs/features/feature-performance-tracing)
- [Measure Android Profiling](https://measure.sh/docs/features/feature-profiling)
- [Measure 当前 Error Monitoring：Crash 与 ANR](https://measure.sh/docs/error-monitoring)
- [Measure 当前 Performance Tracing](https://measure.sh/docs/performance-tracing)
- [Measure 当前 Android Profiling](https://measure.sh/docs/performance-tracing/profiling)
- [Measure SDK Configuration](https://measure.sh/docs/configuration-options)
- [Measure Adaptive Capture](https://measure.sh/docs/adaptive-capture)
- [Measure SDK Performance Impact](https://measure.sh/docs/performance-impact)
- [Measure Self Hosting Guide](https://measure.sh/docs/hosting)
- [Android 17 / API 37 `ProfilingTrigger` API 差异](https://developer.android.com/sdk/api_diff/37/changes/android.os.ProfilingTrigger)
- [Android `ProfilingTrigger` API reference](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [Android 17 Features：新增 profiling triggers](https://developer.android.com/about/versions/17/features)
- [AOSP Profiling 模块：`android-17.0.0_r1`](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1)
- [AOSP frameworks/base `android.app` 目录：`android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/)
- [AOSP `android.os.DropBoxManager`：`android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/DropBoxManager.java)
- [Firebase Crashlytics for Android](https://firebase.google.com/docs/crashlytics/android/get-started)
- [Firebase Performance Monitoring for Android](https://firebase.google.com/docs/perf-mon/get-started-android)
- [Sentry Android 文档](https://docs.sentry.io/platforms/android/)
- [Sentry self-hosted](https://github.com/getsentry/self-hosted)
- [Measure Android SDK 0.22.0](https://github.com/measure-sh/measure/releases/tag/android-v0.22.0)
- [Measure 0.22.0 source JAR](https://repo.maven.apache.org/maven2/sh/measure/measure-android/0.22.0/measure-android-0.22.0-sources.jar)
- [Measure 插件 0.14.0 source JAR](https://plugins.gradle.org/m2/sh/measure/sh.measure.android.gradle.gradle.plugin/0.14.0/sh.measure.android.gradle.gradle.plugin-0.14.0-sources.jar)
- [self-host v0.13.0](https://github.com/measure-sh/measure/releases/tag/v0.13.0)
- [开发分支快照 98a69b90](https://github.com/measure-sh/measure/tree/98a69b904c9def27d54fe1d947ff8e2b71d9461a)
- [self-host 固定 Compose](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/self-host/compose.yml)
- [构建 API 与符号对象](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/libs/measure/build.go)
- [Symboloader 系统符号同步职责](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/symboloader/README.md)
- [保留期与计费权益](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/libs/measure/billing.go)
- [Android 14 动态代码加载要求](https://developer.android.com/about/versions/14/behavior-changes-14#safer-dynamic-code-loading)
- [W3C Trace Context](https://www.w3.org/TR/trace-context/)
- [Android 17：进程退出时间与转储](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java#943)
- [Android 17：重复注册、回调和服务不可用时的行为](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java#641)
- [Android 录屏授权与资源释放](https://developer.android.com/media/grow/media-projection)
- [Gradle 配置缓存：任务执行时不可访问的对象](https://docs.gradle.org/current/userguide/configuration_cache_requirements.html)
- [OkHttp 应用与网络拦截器的区别](https://square.github.io/okhttp/features/interceptors/)
- [Perfetto FrameTimeline 的适用范围](https://github.com/google/perfetto/blob/3b3471c8991255ef74421049555629cfc4082554/docs/data-sources/frametimeline.md)
- [Android Studio Network Inspector](https://developer.android.com/studio/debug/network-profiler)
- [Measure Android 0.23.0：从 tombstone 上报原生崩溃](https://github.com/measure-sh/measure/releases/tag/android-v0.23.0)
- [Measure 0.22.0：本地事件与文件](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/SignalStore.kt#L160-L205)
- [Measure 0.22.0：按估算用量清理](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/storage/DataCleanupService.kt#L202-L227)
- [Measure 0.22.0：上传报文和请求 ID](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/exporter/NetworkClient.kt#L100-L164)
- [Measure 0.22.0：响应分类](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/exporter/HttpUrlConnectionClient.kt#L262-L269)
- [self-host v0.13.0：逐事件和附件校验](https://github.com/measure-sh/measure/blob/59505fd70be0b728c3bb5682865e7145315daf32/backend/ingest/measure/event.go#L725-L759)
- [self-host v0.14.0：解析 ART 转储](https://github.com/measure-sh/measure/blob/b57fddec14d8abfdb7942e87b9685b74eb8fe52b/backend/ingest-worker/measure/event.go#L332-L360)
- [self-host 迁移版本顺序](https://measure.sh/docs/hosting/migration-guides)
- [Sentry 自托管与 SaaS 差异](https://develop.sentry.dev/self-hosted/)
- [OkHttp 3.14.7：RealCall、CacheInterceptor 与 EventListener](https://repo.maven.apache.org/maven2/com/squareup/okhttp3/okhttp/3.14.7/okhttp-3.14.7-sources.jar)
- [JankStats 的平台差异](https://developer.android.com/topic/performance/jankstats)
- [Macrobenchmark 的测试模块与目标包](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [Measure Android 0.18.0：HttpURLConnection 自动采集](https://github.com/measure-sh/measure/releases/tag/android-v0.18.0)
- [Measure Android 0.19.0 源码](https://repo.maven.apache.org/maven2/sh/measure/measure-android/0.19.0/measure-android-0.19.0-sources.jar)
- [Measure 插件 0.13.0 源码](https://plugins.gradle.org/m2/sh/measure/sh.measure.android.gradle.gradle.plugin/0.13.0/sh.measure.android.gradle.gradle.plugin-0.13.0-sources.jar)
- [Measure 0.22.0：初始化与导出](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/MeasureInternal.kt#L58-L128)
- [Measure 0.22.0：配置缓存与刷新](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/config/ConfigLoader.kt#L28-L86)
- [Measure 0.22.0：HTTP 采集过滤](https://github.com/measure-sh/measure/blob/34d2b917156abbd8d6b0f28d717b32f263d48398/android/measure-android/measure/src/main/java/sh/measure/android/config/ConfigProvider.kt#L176-L221)
- [Firebase Crashlytics：Android 退出记录](https://github.com/firebase/firebase-android-sdk/blob/0c383a4cebad3491d1a3b2ffeee3b5c2db233990/firebase-crashlytics/src/main/java/com/google/firebase/crashlytics/internal/common/CrashlyticsController.java#L1080-L1100)
- [Firebase Crashlytics：NDK](https://firebase.google.com/docs/crashlytics/ndk-reports)
- [Sentry：致命 ANR](https://docs.sentry.io/platforms/android/responsiveness/fatal-anrs/)
- [Sentry：NDK 接入](https://docs.sentry.io/platforms/android/configuration/using-ndk/)
