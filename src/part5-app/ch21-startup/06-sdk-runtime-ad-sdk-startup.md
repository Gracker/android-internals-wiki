---
title: Privacy Sandbox 退场与广告 SDK 启动治理
chapter: '21.6'
section: '21.6'
status: finalized
applicable_versions: Android 13 (API 33) - Android 17 (API 37)
last_verified: '2026-12-18'
last_verified_against: AOSP android-17.0.0_r1 AdServices and provider startup; API 37 reference, Privacy Sandbox Android status, AndroidX sdkruntime-client 1.0.0-alpha19, App Startup and launch metrics; android-14.0.0_r1 sandbox death handling
last_idle_audit_at: '2026-12-18T14:47:39+08:00'
confidence: high
sources:
- type: official
  path: https://developers.google.com/privacy-sandbox/relevance/sdk-runtime/developer-guide
- type: official
  path: https://privacysandbox.google.com/private-advertising/sdk-runtime/architecture
- type: official
  path: https://developer.android.com/reference/android/app/sdksandbox/SdkSandboxManager
- type: official
  path: https://developer.android.com/reference/android/app/sdksandbox/SandboxedSdk
- type: official
  path: https://developer.android.com/reference/android/app/sdksandbox/SandboxedSdkProvider
- type: official
  path: https://developer.android.com/sdkExtensions
- type: official
  path: https://privacysandbox.google.com/private-advertising/sdk-runtime/backward-compatibility
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/privacysandbox/sdkruntime/sdkruntime-client/1.0.0-alpha19/sdkruntime-client-1.0.0-alpha19-sources.jar
- type: official
  path: https://developer.android.com/identity/app-set-id
- type: official
  path: https://developer.android.com/identity/user-data-ids
- type: official
  path: https://developer.android.com/guide/topics/manifest/provider-element
- type: official
  path: https://developer.android.com/topic/libraries/app-startup
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: official
  path: https://developer.android.com/topic/performance/memory-management
- type: official
  path: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-timeout-or-null.html
- type: aosp
  path: packages/modules/AdServices/sdksandbox/framework/java/android/app/sdksandbox/SdkSandboxManager.java
- type: aosp
  path: packages/modules/AdServices/sdksandbox/service/java/com/android/server/sdksandbox/SdkSandboxManagerService.java
- type: aosp
  path: packages/modules/AdServices/adservices/framework/java/android/adservices/customaudience/CustomAudienceManager.java
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ContentProviderRecord.java
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/privacysandbox-sdkruntime
- type: official
  path: https://privacysandbox.google.com/overview/status
- type: official
  path: https://privacysandbox.google.com/blog/update-on-plans-for-privacy-sandbox-technologies
- type: aosp
  path: platform/prebuilts/fullsdk/sources/android-34/android/app/sdksandbox/SdkSandboxManager.java
- type: aosp
  path: platform/prebuilts/fullsdk/sources/android-34/android/app/sdksandbox/SandboxedSdkProvider.java
- type: aosp
  path: platform/prebuilts/fullsdk/sources/android-34/android/app/sdksandbox/SandboxedSdk.java
- type: aosp
  path: packages/modules/AdServices/adservices/framework/java/android/adservices/topics/TopicsManager.java
- type: aosp
  path: packages/modules/AdServices/adservices/framework/java/android/adservices/adselection/AdSelectionManager.java
- type: aosp
  path: packages/modules/AdServices/adservices/framework/java/android/adservices/measurement/MeasurementManager.java
- type: clippings-structure
  path: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md
- type: clippings-structure
  path: Clippings/Android 性能优化 - CPU 优化（下）：减少 CPU 闲置时刻和等待，提升利用率.md
- type: clippings-structure
  path: Clippings/Android 性能优化 - 虚拟内存优化（上）：线程+多进程优化.md
- type: clippings-structure
  path: Clippings/Android 性能优化 - 原理：掌握 App 运行时的内存模型.md
tags:
- sdk-runtime
- privacy-sandbox
- startup
- ads-sdk
- ipc
related_chapters:
- '8.2'
- '21.1'
- '21.2'
- '25.8'
- '26.1'
last_consolidated_at: '2026-08-11'
consolidated_from:
- src/part2-performance/ch12-apk-network/07-privacy-sandbox-performance.md
---

# Privacy Sandbox 退场与广告 SDK 启动治理

Android 上的 Privacy Sandbox 曾是一组用于隐私广告与第三方 SDK 隔离的平台技术：Topics 提供粗粒度兴趣主题，Protected Audience 负责设备端广告受众与选取，Attribution Reporting 负责广告归因，SDK Runtime 用独立进程承载适配后的 SDK。Google 已决定让这四项技术退出。我们翻旧文章和设计页时，仍会看到 `getTopics()`、`selectAds()`、`registerSource()`、`SdkSandboxManager.loadSdk()` 与独立 sandbox（隔离运行环境）进程的写法；写新代码时，这些已经是历史方案，不再是可采用的平台路径。

维护 Android 14–16 的旧产品时，我们还要处理 sandbox 加载失败和进程死亡。到了 Android 17，平台已不再支持 SDK sandbox。换用普通嵌入式广告 SDK 后，先查它有没有通过 Provider 提前启动，再决定页面要不要等它。

这些环节的做法见同章其他小节。启动任务编排见 [启动任务编排框架](02-startup-task-lazy-concurrency.md)，懒初始化见 [延迟与懒初始化](02-startup-task-lazy-concurrency.md)。Provider 自动初始化见 [ContentProvider 启动优化](03-contentprovider-multiprocess-startup.md)，多进程成本见 [多进程启动优化](03-contentprovider-multiprocess-startup.md)。指标设计见 [启动监控与度量](01-app-startup-path-monitoring.md)。

## 1. Android 17 版本结论

### 1.1 平台 API 已明确退场

我们先看平台自己的说法：Android 17 / API 37 的公开 API 文档把 `SdkSandboxManager`、`SandboxedSdkProvider` 和 `SandboxedSdk` 都标为 deprecated（已废弃），并明确写着 SDK sandbox 不再受支持。

在 `android-17.0.0_r1` 的 `packages/modules/AdServices` 里，`sandbox_app_flags.aconfig` 定义了两个用途不同的功能开关：

- `sdk_sandbox_api_deprecation` 对应 API 废弃标记。`SdkSandboxManager` 类上能看到 `@Deprecated` 和对应的 `@FlaggedApi`。
- `sdk_sandbox_no_op_impl` 控制是否跳过实际操作。进入这个分支时，`getSdkSandboxState()` 返回 `SDK_SANDBOX_STATE_DISABLED`。`loadSdk()` 通过调用方传入的 `Executor` 执行 `receiver.onError()`，传回 `LoadSdkException`，错误码为 `LOAD_SDK_SDK_SANDBOX_DISABLED`。`Executor` 决定回调在哪个线程执行，也可以直接在调用线程上执行。

API 符号仍然存在，只说明代码可以编译。设备上的能力是否可用，要以 API 37 的废弃说明和运行期行为为准；`SDK_INT >= 34` 只是系统版本，和这项能力是两回事。所以我们给新项目做广告架构时，要避开 `SdkSandboxManager`、runtime-enabled SDK（为 SDK Runtime 改造的 SDK）交付包和旧 sandbox 生命周期。


### 1.2 其他 AdServices API 的退场状态

Google 在 2025 年 10 月 17 日宣布逐步退出这些技术。官方状态页的 Android 栏把 Topics、Protected Audience、Attribution Reporting 和 SDK Runtime 列为“Deprecated; scheduled for removal”（已废弃，计划移除），没有给出统一的移除版本。旧接入文档已归档。即使还能拿到 manager 对象，调用是否成功也要另行确认。

Android 17 源码中，Topics、广告选取、受众管理和归因测量的类注释都要求停止集成，并注明没有直接替代 API。我们排查旧请求时，要看客户端怎样处理服务端的回调：

| 能力 | Android 17 行为 | 迁移判断 |
| --- | --- | --- |
| Topics | `TopicsManager` 已废弃；Android 17 客户端无论服务返回成功或失败，都会向调用方返回废弃异常 | 停止新查询，不再为它提前启动服务进程 |
| Ad Selection / Custom Audience | 两个 manager 均已废弃；广告选取、加入/离开受众等入口会把结果改写为废弃异常 | 移除设备端竞价与受众维护依赖 |
| Attribution Measurement | `MeasurementManager` 已废弃，但注释明确处于 soft removal（先废弃、随后分阶段拒绝调用） | 停止新集成；把当前仍能成功的调用视作迁移窗口，不视作长期保证 |
| SDK Runtime | API 37 deprecated，官方说明 sandbox 不再受支持 | Android 17 明确关闭平台路径 |

`getTopics()` 的服务回调和 Binder 通信失败要分开记。服务端回调 `onResult()` 或 `onFailure()` 时，客户端都用 `IllegalStateException` 报告 API 已废弃；调用服务时若捕获 `RemoteException`，客户端会把它原样交给 `onError()`。只按异常类型统计，容易把其他 `IllegalStateException` 也算成废弃错误。

旧的 Topics epoch（主题更新周期）、竞价 JavaScript、注册端点 URI 的网络请求和延迟报告可用来解释遗留流量，不必再为它们优化启动路径。

Privacy Sandbox 退场不会改变 GAID（Google Advertising ID，广告标识符）、App Set ID 或第一方标识的用途限制。App Set ID 可用于分析、防欺诈等非广告场景，作用范围可能是同一 Google Play 开发者账号下的应用，也可能只有当前应用。它和广告标识符是两回事。替代方案仍要重新通过隐私、政策、安全和性能评审。

### 1.3 版本表

| 系统 / 工具 | 状态 | 工程决策 |
| --- | --- | --- |
| Android 13 / API 33 | 基础 API 提供 manager 与状态查询；`loadSdk()` 文档另列 Ad Services Extensions 4，不能只看基础 API 级别推断完整可用性 | 本文维护策略限定 API 34–36；扩展设备另行核对接口、状态与供应方支持 |
| Android 14–16 / API 34–36 | 平台 `loadSdk()` 的历史支持区间；设备状态与可独立更新的 Ad Services 扩展版本仍会影响可用性 | 只维护已发布产品，必须检查能力并准备失败降级 |
| Android 17 / API 37 | 平台 API deprecated，官方说明 SDK sandbox 不再受支持 | 停止新接入；遗留代码在 API 37 明确关闭 |
| AndroidX `privacysandbox-sdkruntime` | 预发布版 `1.0.0-alpha19` 已 deprecated，release note 说明不会再更新 | 不作为 Android 17 替代方案；现有使用方制定移除计划 |
| 普通嵌入式广告 SDK | 通常随 AAR（Android 库归档）放入宿主 App 进程，除非 SDK 自己提供其他受支持的进程模型 | 按 Provider、Application、线程、I/O、内存和隐私约定治理 |

SDK Runtime 的架构提案和开发指南都已标为历史资料，提案中的生命周期设计也可能变动。我们判断 Android 17 的支持情况时，要看 API 37 的废弃说明、AndroidX 版本说明和 `android-17.0.0_r1` 源码。

## 2. Android 14–16 的历史行为

我们只有维护 Android 14–16 旧设备、迁移遗留代码时才会用到这一节；Android 17 上的新路径从第 3 节讲起。

### 2.1 `loadSdk()` 做了什么

App 侧的调用链在历史实现里是这样的：

```text
App process
  -> SdkSandboxManager.loadSdk(name, params, executor, receiver)
  -> system_server / SDK sandbox service
  -> 为该 App 创建或复用 SDK sandbox process
  -> SandboxedSdkProvider.onLoadSdk(params)
  -> 返回 SandboxedSdk(IBinder)
  -> App 通过 Binder 调用 SDK 接口
```

对照上面的调用链：`system_server` 承载 Android 核心系统服务。App 加载第一个 SDK 时，系统为它创建独立的 sandbox 进程，后续 SDK 可以复用这个进程。`loadSdk()` 异步返回结果。我们关心的是成本：如果页面要等 receiver（结果接收回调）才能显示，创建进程、加载 SDK 代码、准备 Provider 和 Binder 回调这几步都可能拖慢首帧。

- App 只能加载已在 Manifest 中用 `<uses-sdk-library>` 声明的依赖。`loadSdk()` 要在前台调用，后台调用会通过 receiver 返回 `LoadSdkException`。
- `SandboxedSdkProvider.onLoadSdk()` 只做处理后续请求所需的准备。不要在这里做耗时 I/O、发网络请求，或依赖其他 SDK 已加载。需要 `Context` 的操作，要等进入这个回调之后才能做。
- `SandboxedSdk.getInterface()` 返回的 `IBinder` 是跨进程接口句柄。SDK 卸载后，如果句柄已不可用，这个方法可能返回 `null`。即使取到了句柄，调用时仍要处理线程安全、远程进程死亡、超时和大 payload（一次调用携带的大量数据）。

我们排查 Android 14 上的进程退出时，先看 App 有没有通过 `addSdkSandboxProcessDeathCallback()` 注册死亡回调。`android-14.0.0_r1` 的 `SdkSandboxManagerService` 在 sandbox 死亡时会检查客户端状态：客户端仍存活、已有 SDK 加载且没有注册回调时，系统会终止加载第一个 SDK 的客户端进程。客户端若仍在运行，旧接口和远程 UI 已经用不上，要继续使用就得重新加载 SDK、取得接口并重建界面。

### 2.2 SharedPreferences 同步的用途

隔离在 sandbox 进程里的 SDK 要读宿主配置时，靠的是这条同步通道：`addSyncedSharedPreferencesKeys()` 只同步 App 默认 `SharedPreferences`（持久化少量键值配置的 API）中显式登记的 key。官方 API 文档注明：

- App 重启后需要重新登记同步 key；
- 同一应用只能在单个进程里使用这套同步管理；
- 移除 key 后，已经同步到 sandbox 的对应值会被删除。

同步适合少量稳定标量，也就是字符串、数字、布尔值这类单个值，不适合复制整份业务配置。每个 key 都应有数据所有者、默认值、版本与隐私用途。


至于高频状态，走一次调用，接口本身携带完整的业务含义；大对象则用文件描述符或受支持的数据通道传递，避免在 Binder 与 `Bundle` 中反复复制。

### 2.3 遗留能力探测

这段迁移代码只维护 API 34–36 的设备，并检查 sandbox 状态。若还要维护靠 SDK Extensions 提供接口的旧设备，我们可以用 `SdkExtensions.getExtensionVersion(SdkExtensions.AD_SERVICES)` 查看扩展版本，再逐个核对用到的方法：`getSdkSandboxState()`、`loadSdk()` 和 `addSyncedSharedPreferencesKeys()` 在 API 文档里分别列为 Ad Services Extensions 3、4 和 5。所以能调用 `loadSdk()` 只是其中一步，能否同步配置，还要核对设备状态和供应方支持。

面向 API 37 编译时，旧接口会触发废弃警告。这里把 `@Suppress("DEPRECATION")` 限定在待移除的兼容函数上，不屏蔽其他调用点的警告。

```kotlin
@Suppress("DEPRECATION")
fun canUseLegacyPlatformSdkSandbox(): Boolean {
    if (Build.VERSION.SDK_INT !in 34..36) {
        return false
    }

    return SdkSandboxManager.getSdkSandboxState() ==
        SdkSandboxManager.SDK_SANDBOX_STATE_ENABLED_PROCESS_ISOLATION
}
```

`false` 只表示这段代码不走平台路径。API 33 和 API 37 都会在查询状态前返回：前者不在维护范围内，后者已不受支持。API 34–36 上即使返回 `true`，也要处理 `loadSdk()` 失败。由广告网关（业务页面和各家广告 SDK 之间的统一接口）决定改用受支持的嵌入式版本、延后加载或关闭广告，不要在主线程同步加载旧 SDK 兜底。

### 2.4 AndroidX compat 的历史语义

旧版向后兼容方案用 `SdkSandboxManagerCompat` 统一调用接口。针对没有平台 Runtime 的设备，Android Gradle Plugin 和 Bundletool 会生成包含 SDK 的 APK 变体。每个 SDK 单独打成一个 split APK，DEX（Android 字节码文件）放在其中的 assets（随包资源）里。

我们排查启动耗时时，先确认 SDK 有没有随 App 打包。`SdkSandboxManagerCompat.loadSdk()` 对随包 SDK 走本地加载，未随包的才交给平台。以 `1.0.0-alpha19` 为例，客户端先查 `code_cache`，通常只提取缺失的 DEX。如果缺少 DEX 且存储空间低于提取阈值，客户端会在支持的设备上尝试从 assets 读入内存，用 `InMemoryDexClassLoader` 加载。这条路径可能占用更多内存。只看有没有写入 `code_cache`，会漏掉这部分加载成本。

随包 SDK 有几项容易和平台隔离混淆的地方：

- 代码仍在应用进程内执行；
- 独立 ClassLoader（类加载器）能减少类名冲突，SDK 用的仍是应用进程自己的 Linux 进程、UID 和内存空间；
- 走文件加载路径时，提取 DEX 会占用存储空间。两条本地路径都要计入类加载和资源处理的启动成本；
- Binder 形式的接口可以保持同一套调用方式，而 bundled SDK（随 App 打包的 SDK）位于本进程时，调用可能就在进程内完成；
- AndroidX 该库已经 deprecated，撑不起面向 Android 17 的长期抽象。

alpha19 本来就是尚未稳定的预发布版本，而这个库已经停止更新。现有产品若仍依赖它，应固定版本、保留兼容测试，并与 SDK/广告供应方确认替代交付；只给 `SdkSandboxManagerCompat` 换一层名字再继续扩展新功能，算不上迁移。


## 3. Android 17 上的广告 SDK 启动模型

SDK Runtime 退场后，广告 SDK 的常见形态回到宿主进程：AAR、dynamic feature（按需交付的动态功能模块），或 SDK 自己声明且受支持的 Android 组件。要看它花了多少启动成本，我们从 merged manifest（App 与全部依赖合并后的清单）和实际构建产物看起，`Application` 里那几行初始化代码只是其中一角。

### 3.1 建立 SDK 清单

每次 SDK 升级，我们都要查它间接带入了哪些库（传递依赖），再对照最终 Manifest 核对组件。一个 ContentProvider 可以声明多个 authority（内容 URI 中标识 Provider 的部分），要逐个排查冲突。`exported` 表示组件是否对外开放，判断其他 App 能否访问 Provider 时还要看权限、UID 和临时 URI 授权。

| 维度 | 检查项 |
| --- | --- |
| 依赖 | 直接/传递 AAR、版本、构建变体、native（C/C++）库与新增方法数 |
| Manifest | Provider、Service、Receiver、Activity、metadata（清单键值配置）、进程名与 `exported` |
| 自动初始化 | Provider、AndroidX App Startup initializer（初始化器）、ContentProvider authority |
| 线程 | 启动线程、线程池大小、HandlerThread（自带消息循环的工作线程）、定时任务 |
| I/O | SharedPreferences、数据库、缓存目录、文件扫描与 native 库加载 |
| 网络 | 首个请求触发点、DNS 域名解析、TLS 加密连接、配置与素材预取 |
| 内存 | Java/native heap（托管对象与 C/C++ 分配的堆内存）、Bitmap、WebView、线程栈与主/远程进程 PSS |
| 生命周期 | 初始化是否幂等（重复调用结果不变）、Activity Context 引用、前后台切换、进程重建 |
| 数据 | 读取字段、同意状态、上传时机、保留与删除策略 |
| 控制 | 负责人、分批放量开关、关闭广告位和回滚 SDK 的路径 |

即使 SDK 文档声称“异步初始化”，我们也要在 trace（系统时间线）里验证：异步 API 可能在返回前就同步执行类加载、Manifest 查询、Preferences 读取和线程创建，完成回调也可能回到主线程。

### 3.2 把广告能力拆成阶段

如果广告位允许跳过或占位，首帧前只需要决定是否给它留位置。我们按这个前提安排启动任务：

| 阶段 | 允许的工作 | 禁止依赖 |
| --- | --- | --- |
| 进程绑定 / Provider | 仅保留 SDK 强制且无法关闭的最小工作，并测量成本 | 网络、缓存扫描、大对象、广告素材 |
| `Application.onCreate()` | 注册轻量网关、读取已验证的本地功能开关 | 等待广告 SDK ready、首次广告请求 |
| 首帧前 | 页面是否保留广告容器的本地决策 | SDK 冷初始化、远程配置、广告返回 |
| 首帧后 | 设备和产品允许时触发初始化 | 无上限并发、立即与主线程或渲染线程争用 CPU |
| 临近广告入口 | 初始化、请求、素材准备 | 阻塞页面主线程 |
| 广告位可见 | 展示已 ready 内容，或按产品规则占位/跳过 | 同步执行备用初始化路径 |

表里的“首帧后”仍可能影响 TTFD（Time to Full Display，主要内容完整可用时间）和第一段交互。遇到低端设备、首屏动画或 Jetpack Compose 首次生成并稳定 UI 的阶段，我们就把初始化推迟到明确的空闲窗口或临近广告入口，并用实验确认首个广告可用率与启动体验之间的取舍。


### 3.3 用状态机管理一次会话的初始化

页面并发发起初始化时，我们让同一进程里的页面共用一个 App 级广告网关：它把并发的初始化请求合并成一个任务，缓存结果供页面读取。如果主进程和 `:ads` 进程各建一个网关，它们不会共享内存里的任务。

示例中的 `AdClient` 代表业务侧的广告客户端。`AdSdkState` 有四种状态：`Idle`（未开始）、`Initializing`（进行中）、`Ready`（可用）、`Failed`（会话失败）。网关内部共享同一个 `Deferred`，也就是可以被多个协程等待的结果；页面只调用 `prewarm()` 或 `awaitReady()`，可被任意调用方 `cancel()` 的共享任务只留在网关内部。`initializer` 要按供应方要求切到正确线程，SDK 是否支持在后台线程初始化，也以供应方的要求为准：

```kotlin
sealed interface AdSdkState {
    data object Idle : AdSdkState
    data object Initializing : AdSdkState
    data class Ready(val client: AdClient) : AdSdkState
    data class Failed(val cause: Throwable) : AdSdkState
}

class AdSdkGateway(
    private val appScope: CoroutineScope,
    private val initializer: suspend () -> AdClient,
) {
    init {
        require(appScope.coroutineContext[Job] != null) {
            "appScope must have an owned Job"
        }
    }

    private val mutex = Mutex()
    private var inFlight: Deferred<Result<AdClient>>? = null

    private val _state =
        MutableStateFlow<AdSdkState>(AdSdkState.Idle)
    val state: StateFlow<AdSdkState> = _state.asStateFlow()

    private suspend fun start(): Deferred<Result<AdClient>> {
        val task = mutex.withLock {
            appScope.coroutineContext.ensureActive()
            inFlight?.let { return@withLock it }

            _state.value = AdSdkState.Initializing
            val created = appScope.async(start = CoroutineStart.LAZY) {
                try {
                    val client = initializer()
                    currentCoroutineContext().ensureActive()
                    _state.value = AdSdkState.Ready(client)
                    Result.success(client)
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (failure: Exception) {
                    _state.value = AdSdkState.Failed(failure)
                    Result.failure(failure)
                }
            }
            inFlight = created
            created.invokeOnCompletion { cause ->
                if (cause != null) {
                    // Also runs when cancelled before the body ever starts.
                    _state.value = AdSdkState.Failed(cause)
                }
            }
            created
        }
        // Publish the shared task before executing supplier code; no Mutex held.
        task.start()
        return task
    }

    suspend fun prewarm() {
        start()
    }

    suspend fun awaitReady(timeoutMillis: Long): Result<AdClient>? {
        require(timeoutMillis > 0)
        return withTimeoutOrNull(timeoutMillis) {
            start().await()
        }
    }
}
```

读完代码，我们把几个设计点说清楚。`appScope` 由 App 管理并包含受控的 `Job`，通常使用 `SupervisorJob`。普通初始化异常作为 `Result.failure` 缓存，`CancellationException` 继续传播，致命 `Error` 保持原样。即使任务体还没开始就被取消，完成钩子也会把状态从 `Initializing` 改为 `Failed`。这个钩子可能在不同线程上执行，里面只更新线程安全的 `StateFlow`，SDK 调用和 UI 操作都留在外面。

再看等待这一侧。`awaitReady()` 的时限覆盖 `start()` 和 `await()`。页面等到超时会拿到 `null`；如果共享任务已经创建，它仍由 `appScope` 持有，其他页面可以继续等。调用方或共享任务被取消时，`await()` 会抛出取消异常，记录时要和页面超时、普通初始化错误分开。协程取消需要代码配合，供应方若阻塞主线程，页面能否按时放行就在这个时限的保证范围之外。要停止 SDK 内部的工作，还得确认供应方提供了可用的取消接口。

<!-- gracker-diagram: a227-10-shared-waiters -->
![页面等待有自己的时限，共享初始化由 App 持有](../../assets/diagrams/ch21/a227-10-shared-waiters.png)

图：页面只得到等待结果，不得到可任意取消的共享任务；某个页面超时不会自动终止 SDK 初始化。

失败和已取消的任务，示例都保留在本会话内，不自动重试；`Failed.cause` 仍要区分普通错误与取消。代码没有公开 reset 接口，业务若允许重试，就由网关在旧任务完全终止后按错误类型和退避策略开启新会话。拿到 `Ready` 也只说明初始化成功，后续请求仍要处理 SDK 生命周期和远端死亡；写 `initializer` 时要避免递归等待同一网关的 `awaitReady()`。

<!-- gracker-diagram: a227-09-gateway-states -->
![网关只创建一次初始化任务并缓存会话结果](../../assets/diagrams/ch21/a227-09-gateway-states.png)

图：只有普通 Exception 包装为 Result.failure；取消与致命 Error 从 await 传播，Failed.cause 保留分类。

若供应方要求主线程调用 init，`initializer` 可以只在主线程提交轻量入口，后续重工作是否异步，仍由 trace 验证。`Dispatchers.IO` 是 Kotlin 协程面向阻塞 I/O 的共享线程池；把整个 gateway 切到这里，SDK 自己的线程行为仍藏在内部实现里，我们从外面改不了它。


## 4. 首屏广告怎样取舍

首屏广告、App Open 广告（打开 App 时展示）或首页首个广告位，都会把广告等待直接压在启动体验上。默认行为要先由产品定下来，我们再谈技术方案：

- SDK 未 ready 时跳过本次广告；
- 展示固定尺寸占位，内容 ready 后再填充；
- 给页面设置很短的等待时限，到期就跳过广告。要让页面能按时显示，等待期间主线程得照常处理其他工作；
- 广告是业务入口本身时，使用独立且可取消的加载页，并把等待计入 TTFD/业务 ready（业务就绪时间）。

无限加载页等广告、新路径失败后立刻回主线程跑旧 SDK 的同步初始化，这两条路我们都要避开。若备用路径比正常路径更重，少量错误样本就可能集中到 P99（99% 分位耗时）、ANR（Application Not Responding，应用无响应）和用户差评上。

广告容器还要处理素材出现后正文突然移位的问题。预留尺寸时使用产品确定的广告规格，跳过广告时及时移除占位。远程素材到达后触发的布局和图片解码，应纳入首屏帧耗时与内存 guardrail（实验不可越过的保护指标）。


## 5. Provider 与多进程边界

### 5.1 启动时安装的 Provider 先于 `Application.onCreate()` 初始化

应用进程正常启动时，`ActivityThread.handleBindApplication()` 先创建 `Application` 实例并绑定 Context，再安装本次启动需要的 Provider，最后调用 `Application.onCreate()`。所以广告 SDK 如果在 `ContentProvider.onCreate()` 里初始化，等到 `Application.onCreate()` 再判断进程、读取延迟开关就晚了。

我们先在 Android Studio 的 Merged Manifest 里查清这些组件从哪个依赖引入：

- SDK 是否支持移除 Provider 的 `<meta-data>` 或切换手动初始化；
- Provider 属于主进程还是指定远程进程，有没有设置 `android:multiprocess="true"`；
- 各个 authority 是否稳定且不冲突；
- `InitializationProvider` 下有没有合并进广告 SDK 的初始化器。即使删了它的 `<meta-data>`，还要查其他已被发现的初始化器是否通过 `dependencies()` 引用了它，App Startup 也会沿这条路径初始化依赖；
- 升级 SDK 后的 Manifest diff（前后差异）是否新增组件。

移除自动初始化必须走供应方支持的方式，直接删掉 Provider 再假设 SDK 仍可用，是行不通的。修改后要覆盖冷启动、通知/deep link、配置变更、进程重建和所有广告入口。

### 5.2 自有远程进程与 SDK Runtime 的差异

我们如果把广告 Service 或宿主组件声明到 `android:process=":ads"`，得到的是 App 私有远程进程：

- 通常仍使用 App 的 UID（Linux 用户身份）与权限；
- SDK 能否在该进程工作取决于 SDK 自身实现与许可；
- UI、Activity Context（绑定 Activity 生命周期的上下文）与 WebView 可能要求主进程交互；
- Binder 调用、远程进程冷启动、独立堆内存和进程死亡恢复都由 App 负责；
- `:ads` 进程会创建自己的 `Application`。Provider 默认在指定进程运行；如果声明了 `android:multiprocess="true"`，同一 UID 的其他进程访问它时也可能创建本地实例。排查重复初始化时，要按进程核对 `onCreate()` 的调用。

这与历史 SDK sandbox 的独立 UID、受控 API 和独立 SDK package（安装包）模型不同。没有供应方明确支持和完整测试时，不要强行把内部实现不可见的广告 SDK 移到远程进程。


## 6. 失败与回退策略

页面等待超时后，SDK 仍可能初始化成功。我们把“这个广告位还等不等”和“这次初始化有没有失败”分开处理。

| 失败 | 会话策略 | 启动约束 |
| --- | --- | --- |
| Android 17 平台 sandbox 不受支持 | 不调用 deprecated load；使用受支持的嵌入式 SDK 或关闭能力 | 不尝试循环探测 |
| Android 14–16 sandbox disabled | 标记遗留平台路径不可用 | 不在首帧前重试 |
| 页面等待初始化超时 | 页面占位、跳过或使用产品允许的其他广告源 | 停止等待，不把共享任务改成 `Failed`，也不重复启动初始化 |
| SDK 初始化抛出普通异常 | 缓存本次会话的 `Failed`；若允许重试，等旧任务结束后按错误类型和退避策略开启新会话 | 禁止主线程同步执行备用路径 |
| SDK 进程/Binder 死亡 | 清理已失效的远程接口，遗留路径按可见页面需求恢复 | 重连与业务请求分开计时 |
| 配置或 SDK 缺失 | 关闭对应广告源并上报构建/配置错误 | 用户路径不负责下载修复 |
| 同意状态未满足 | 不发起受限制的初始化或请求，按产品合规策略展示 | 不用旧缓存绕过状态 |

`Disabled` 表示业务策略不允许使用这个广告源，页面应在调用网关前检查。第 3.3 节的 `AdSdkState` 只描述初始化进度，只有 `Idle`、`Initializing`、`Ready` 和 `Failed` 四种状态。网关保留供应方的错误码供诊断，再映射成业务错误，页面不用逐家判断。

## 7. 观测与验收

### 7.1 时间线

我们至少记录下面这些单调时间戳。单调时钟只向前推进，用户修改系统时间、网络校时都影响不到它，适合计算同一次启动内的耗时：

| 事件 | 解释 |
| --- | --- |
| `ad_gateway_trigger` | 哪个页面/策略决定开始初始化 |
| `ad_sdk_init_call` | 进入供应方 API 前 |
| `ad_sdk_init_callback` | 成功或失败回调 |
| `ad_first_request_call` | 第一个广告请求 |
| `ad_first_response` | 填充、无填充或错误 |
| `ad_first_render_ready` | 素材达到可提交 UI 的状态 |
| `ad_first_impression` | 按供应方定义产生一次广告曝光 |

把这些事件与 TTID（首次显示时间）、TTFD、首屏帧和首次操作放在同一次启动的时间线上。系统根据首帧确定 TTID；TTFD 需要 App 在主要内容已绘制、用户能操作时调用 `reportFullyDrawn()`。如果广告位可以跳过、正文已经可用，就按正文可用的时刻上报。

我们分别看 `ad_sdk_init_call` 到 `ad_sdk_init_callback`、`ad_first_request_call` 到 `ad_first_response` 的耗时。拿到素材后，再看从响应到 `ad_first_render_ready` 花了多久。只记一个 `ad_ready`，就说不清慢在初始化、请求还是渲染准备上。

<!-- gracker-diagram: a227-14-ad-timeline -->
![把初始化、请求、素材与曝光拆成不同时间线](../../assets/diagrams/ch21/a227-14-ad-timeline.png)

图：用同一单调时间基准关联会话，分别记录触发、调用、回调、响应、渲染 Ready 与曝光。

### 7.2 资源与稳定性

| 维度 | 指标 |
| --- | --- |
| 主线程 | init 调用同步耗时、首帧前 Binder/I/O、长时间占用线程的任务 |
| CPU | App/远程进程 CPU 时间、处于 Runnable（可运行、等待 CPU）状态的线程竞争、初始化线程数 |
| 内存 | 主进程与远程进程 PSS、Java/native heap、WebView/Bitmap 峰值 |
| 帧 | TTID 后首屏 slow/frozen frame（明显延迟或长时间停住的帧）、广告填充时布局和解码 |
| 稳定性 | init 错误、超时、ANR、Crash（崩溃）、Binder death（远程接口因进程退出而失效）、重试次数 |
| 业务 | 广告 ready、填充、展示、跳过、占位时长与首个广告可用率 |
| 数据质量 | 采样率、回调缺失、会话终止、SDK/配置版本 |

PSS（Proportional Set Size）按比例分摊进程间共享的内存页，RSS（Resident Set Size）则把每个进程驻留的共享页都计入。所以单看主进程 PSS 下降，还证明不了整体内存改善；若采用供应方支持的远程进程，要看各进程合计 PSS，RSS 直接相加会把共享页重复计算。

### 7.3 A/B 条件

A/B 实验把条件相同的用户随机分到基准组与改动组，再对比两组结果。分组时还要统一启动类型的判定标准。按 Android 启动文档的例子，冷启动（cold）从创建进程开始，热启动（hot）把仍在内存中的 Activity 带回前台。温启动（warm）可能只需重建 Activity，也可能连进程都要重建，但能利用已保存的实例状态恢复页面。只看进程是不是新建的，容易把后一种情况也算进冷启动。

我们做广告初始化实验时，至少固定：

- 相同 App 与 SDK 版本；
- 相同同意状态、广告位和服务端配置；
- cold/warm/hot、安装状态与入口；
- 设备档位、Android 版本和渠道；
- 相同超时、占位和跳过策略。

实验要同时观察启动、稳定性和广告业务保护指标。首帧变快但广告填充骤降，或收入改善但 ANR/P99（99% 的样本不超过的耗时）上升，都要产品与技术一起决定，单个指标说了不算。


## 8. 迁移清单

清单保留代码和交付系统里的原名：

- runtime-enabled SDK：为旧 SDK Runtime 改造的 SDK；
- ASB：Android SDK Bundle 交付包；
- `<uses-sdk-library>`：App 声明所需 SDK 包的 Manifest 元素；
- Binder DTO：跨进程传递的数据对象；
- endpoint：服务端地址；
- rate limit：调用频率上限。

### 从旧 Privacy Sandbox 业务 API 退出

- [ ] 搜索 `TopicsManager`、`AdSelectionManager`、`CustomAudienceManager` 与 `MeasurementManager` 的调用点、权限、配置和依赖。
- [ ] 用远程开关停止新请求，页面布局和广告填充不再等待这些结果。
- [ ] 区分已废弃（deprecated）、不支持（unsupported）、已关闭（disabled）、权限/安全拒绝（security）、频率受限（rate limit）、网络错误、调用方本地超时与取消；永久废弃错误不进入重试队列。
- [ ] 盘点 registration、bidding（竞价）、trusted-data（竞价所需可信数据）与 reporting endpoint（报告地址）的剩余流量，确认旧后台任务和数据库记录的删除范围。
- [ ] 只记录受控的功能名、调用位置、平台/Ad Services extension 版本、结果分类、端到端时间和备用路径；不上传 topic、audience、竞价信号或完整 registration URI。
- [ ] 替代广告、归因和标识方案分别完成合规评审，不把 GAID 当作默认回退。

### 从 Android 14–16 SDK Runtime 迁移到 Android 17

- [ ] 搜索 `SdkSandboxManager`、`SandboxedSdkProvider`、`SandboxedSdk` 和 `*Compat` 使用点。
- [ ] 记录 runtime-enabled SDK、ASB、Manifest `<uses-sdk-library>` 与商店交付依赖。
- [ ] 确认 API 37 已关闭平台 sandbox 路径，类是否存在只作参考。
- [ ] 删除 `loadSdk()` 的首帧前等待和同步备用路径。
- [ ] 与 SDK 供应方确认 Android 17 支持的嵌入式/替代版本。
- [ ] 移除或冻结 deprecated AndroidX alpha19，验证构建产物不再携带无用 DEX/assets。
- [ ] 把 Binder DTO 转换为当前 SDK 接口时，保留数据版本和错误映射。
- [ ] 对比 merged manifest，确认替代 SDK 新增的 Provider 和组件。
- [ ] 分批放量时观察 TTID、TTFD、帧耗时、ANR/Crash、PSS 和广告保护指标。
- [ ] 为旧 Android 14–16 用户保留受控迁移窗口和可回滚版本。

### 广告 SDK 启动检查清单

- [ ] merged manifest 与传递依赖已经纳入检查。
- [ ] 自动初始化可以关闭时，使用供应方支持的手动路径。
- [ ] `Application` 只注册轻量网关，不等待 SDK ready。
- [ ] 页面并发 init 被合并成一个会话任务。
- [ ] SDK 要求的调用线程已按对应版本的官方文档验证。
- [ ] 首帧后初始化经过低端设备 CPU/帧竞争验证。
- [ ] 超时、取消、重试和会话级失败的含义清楚。
- [ ] 失败不会触发主线程同步执行旧 SDK 备用路径。
- [ ] UI 占位、跳过和布局变化有产品规则。
- [ ] 数据、同意状态和上传时机有显式契约。
- [ ] 主进程与任何远程进程资源合并统计。
- [ ] SDK 升级有版本、负责人、分批放量开关和可供回滚的构建产物。

## 小结

Android 17 已终止 SDK sandbox 的平台支持。API 37 新代码应停止探测和调用 `loadSdk()`，已停止更新的 AndroidX 兼容库也不适合作为替代方案。我们把旧路径的维护范围限定在 Android 14–16；其他依赖扩展接口的旧设备要单独核对。


广告 SDK 的启动问题随之回到常规工程：检查最终 Manifest，控制 Provider 和 Application 的工作，合并并发初始化，明确首帧、TTFD 与广告可用时间的关系，处理失败与重试，并把主线程、帧、内存、稳定性和广告指标放进同一次实验。隔离能力退场不影响这些原则，我们要做的是重新选择受支持的 SDK 交付和运行方式。

## 参考资料

- [Android 17 `SdkSandboxManager.java`](https://android.googlesource.com/platform/packages/modules/AdServices/+/refs/tags/android-17.0.0_r1/sdksandbox/framework/java/android/app/sdksandbox/SdkSandboxManager.java)：API 37 deprecation 与 no-op `loadSdk()` 路径。
- [Android 17 `SandboxedSdkProvider.java`](https://android.googlesource.com/platform/packages/modules/AdServices/+/refs/tags/android-17.0.0_r1/sdksandbox/framework/java/android/app/sdksandbox/SandboxedSdkProvider.java)：Provider deprecation 与历史 `onLoadSdk()` 的调用约束。
- [Android 17 SDK sandbox flags](https://android.googlesource.com/platform/packages/modules/AdServices/+/refs/tags/android-17.0.0_r1/sdksandbox/flags/sandbox_app_flags.aconfig)：no-op 与 API deprecation flag。
- [Privacy Sandbox technology retirement announcement](https://privacysandbox.google.com/blog/update-on-plans-for-privacy-sandbox-technologies)：2025 年 10 月 17 日的退场决定与后续分阶段移除说明。
- [Privacy Sandbox feature status](https://privacysandbox.google.com/overview/status)：Android 各项技术当前的 phaseout 状态。
- [Android 17 `TopicsManager.java`](https://android.googlesource.com/platform/packages/modules/AdServices/+/refs/tags/android-17.0.0_r1/adservices/framework/java/android/adservices/topics/TopicsManager.java)：无论服务结果如何均返回废弃异常的客户端路径。
- [Android 17 `AdSelectionManager.java`](https://android.googlesource.com/platform/packages/modules/AdServices/+/refs/tags/android-17.0.0_r1/adservices/framework/java/android/adservices/adselection/AdSelectionManager.java)：广告选取入口的废弃标记与回调转换。
- [Android 17 `CustomAudienceManager.java`](https://android.googlesource.com/platform/packages/modules/AdServices/+/refs/tags/android-17.0.0_r1/adservices/framework/java/android/adservices/customaudience/CustomAudienceManager.java)：受众加入、离开等入口的废弃回调。
- [Android 17 `MeasurementManager.java`](https://android.googlesource.com/platform/packages/modules/AdServices/+/refs/tags/android-17.0.0_r1/adservices/framework/java/android/adservices/measurement/MeasurementManager.java)：Attribution Measurement 的 soft removal 注释与过渡调用路径。
- [`SdkSandboxManager` API reference](https://developer.android.com/reference/android/app/sdksandbox/SdkSandboxManager)：API 37 deprecated 和“不再受支持”的公开说明。
- [`SandboxedSdkProvider` API reference](https://developer.android.com/reference/android/app/sdksandbox/SandboxedSdkProvider)：历史加载约束与 API 37 deprecation。
- [SDK Runtime overview](https://privacysandbox.google.com/private-advertising/sdk-runtime/architecture)：Android 14–16 设计目标、进程与通信模型。
- [SDK Runtime backward compatibility](https://privacysandbox.google.com/private-advertising/sdk-runtime/backward-compatibility)：旧版 in-app ClassLoader 兼容模型。
- [AndroidX Privacy Sandbox SDK Runtime releases](https://developer.android.com/jetpack/androidx/releases/privacysandbox-sdkruntime)：alpha19 deprecation 与停止更新说明。
- [Android 14 `SdkSandboxManagerService.java`](https://android.googlesource.com/platform/packages/modules/AdServices/+/refs/tags/android-14.0.0_r1/sdksandbox/service/java/com/android/server/sdksandbox/SdkSandboxManagerService.java#1404) 与 [`SandboxedSdk.getInterface()`](https://developer.android.com/reference/android/app/sdksandbox/SandboxedSdk)：旧版客户端进程退出条件和接口可空性。
- [SDK Extensions](https://developer.android.com/sdkExtensions) 与 [AndroidX alpha19 客户端源码](https://dl.google.com/dl/android/maven2/androidx/privacysandbox/sdkruntime/sdkruntime-client/1.0.0-alpha19/sdkruntime-client-1.0.0-alpha19-sources.jar)：扩展版本查询、随包 SDK 的文件缓存和内存加载。
- [Android 标识符使用建议](https://developer.android.com/identity/user-data-ids) 与 [App Set ID](https://developer.android.com/identity/app-set-id)：标识符的用途和作用范围。
- [Android 17 `ActivityThread.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#8260)、[`<provider>`](https://developer.android.com/guide/topics/manifest/provider-element) 与 [App Startup](https://developer.android.com/topic/libraries/app-startup)：Provider 安装顺序、多进程实例及初始化器的依赖关系。
- [`Deferred.await()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/await.html) 与 [`withTimeoutOrNull()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-timeout-or-null.html)：等待、超时与取消。
- [App startup time](https://developer.android.com/topic/performance/vitals/launch-time) 与 [Memory allocation among processes](https://developer.android.com/topic/performance/memory-management)：启动类型、TTID、TTFD 和进程内存统计口径。
