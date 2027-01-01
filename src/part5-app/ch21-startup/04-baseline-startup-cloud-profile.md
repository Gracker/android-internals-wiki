---
title: Baseline、Startup 与 Cloud Profile 编译优化
chapter: '21.4'
section: '21.4'
status: finalized
applicable_versions: Android 7 (API 24) - Android 17 (API 37)
last_verified: '2027-01-01'
last_source_verified_at: '2027-01-01'
last_idle_audit_at: '2026-11-09'
last_rework_at: '2027-01-01'
last_verified_against: Android Developers Baseline and Startup Profiles, ProfileVerifier and ART Service docs (2027-01-01); AOSP android-17.0.0_r1 Package Manager, ART Service, artd, profman and dex2oat; AndroidX Macrobenchmark 1.5.0 and ProfileInstaller 1.4.1 sources
confidence: medium-high
sources:
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/overview
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/create-baselineprofile
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles
- type: official
  path: https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/confirm-startup-profiles
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/configure-baselineprofiles
- type: official
  path: https://developer.android.com/reference/androidx/profileinstaller/ProfileVerifier
- type: official
  path: https://developer.android.com/reference/androidx/profileinstaller/ProfileVerifier.CompilationStatus
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/manually-create-measure
- type: official
  path: https://developer.android.com/reference/android/content/res/AssetManager
- type: androidx
  path: https://dl.google.com/dl/android/maven2/androidx/profileinstaller/profileinstaller/1.4.1/profileinstaller-1.4.1-sources.jar
- type: androidx
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar
- type: androidx
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro-junit4/1.5.0/benchmark-macro-junit4-1.5.0-sources.jar
- type: aosp
  path: art/artd/artd.cc
- type: aosp
  path: art/dex2oat/driver/compiler_driver.cc
- type: aosp
  path: art/libprofile/profile/profile_compilation_info.cc
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/utils/Utils.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/ArtManagedInstallFileHelper.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/Dexopter.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/ArtManagerLocal.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/pm/PackageInstallerSession.java
- type: aosp
  path: art/profman/profman.cc
- type: aosp
  path: art/dex2oat/dex2oat.cc
- type: clippings-structure
  path: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md
- type: clippings-structure
  path: Clippings/Android 性能优化 - 缓存优化：冷热端分离+重排序，提升缓存命中率.md
- type: official
  path: https://source.android.com/docs/core/runtime/configure
- type: official
  path: https://source.android.com/docs/core/runtime/configure/art-service
- type: aosp
  path: frameworks/base/core/java/android/content/pm/dex/DexMetadataHelper.java
- type: aosp
  path: frameworks/native/cmds/installd/dexopt.cpp
- type: aosp
  path: frameworks/base/core/java/android/content/pm/PackageManager.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/PrimaryDexopter.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/DexMetadataHelper.java
- type: clippings-structure
  path: Clippings/Android 性能优化 - 原理：重新认识 APK 安装包.md
tags:
- baseline-profile
- aot
- dex-layout
- macrobenchmark
- startup
- art
- dexopt
- cloud-profile
related_chapters:
- '21.1'
- '1.5'
- '22.10'
- '8.2'
consolidated_from:
- src/part5-app/ch21-startup/12-startup-profile-dex-layout.md
- src/part5-app/ch21-startup/09-startup-case-studies.md#案例三
- src/part5-app/ch21-startup/04-baseline-profile-practice.md
- src/part5-app/ch21-startup/10-cloud-profile-dm-install-compile.md
- src/part2-performance/ch08-responsiveness/05-baseline-profiles.md
- src/part3-tools/ch17-apm/07-jetpack-benchmark-baseline-profiles.md#profile-generation
last_consolidated_at: '2026-08-24'
---

# Baseline、Startup 与 Cloud Profile 编译优化

APK 里有 `baseline.prof`，为什么装好后还是 `verify`？先看我们查的是哪份文件、谁来读它，再看设备实际做了什么。应用和库提供的 Baseline Profile、Google Play 根据真实使用情况聚合的 Cloud Profile 都可以指导 ART 编译。随 APK 交付的 DM（Dex Metadata）文件可以携带 profile，也可以不带。Startup Profile 则在构建时改变 DEX 布局，查设备编译状态看不出它是否生效。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`。

## 应用构建侧：生成、打包与基准验证

构建侧先查两个问题：热路径规则从哪里来，最终发布包里还能不能找到它们？

### 范围

没有预编译时，ART 可以先解释执行 DEX 字节码，再由 JIT（Just-In-Time）在运行中编译热点。Baseline Profile 提前告诉 ART 哪些路径常用，让这些方法有机会在首次执行前就完成 AOT（Ahead-Of-Time）编译。

如果启动慢在磁盘、网络、Binder 或锁等待上，提前编译并不能消除这些等待。业务初始化和首屏布局也得单独分析。

截至 2027-01-01，[Baseline Profiles 概览](https://developer.android.com/topic/performance/baselineprofiles/overview)列出的最低推荐稳定版本是 Android Gradle Plugin（AGP）8.0.0、Macrobenchmark 1.5.0 和 ProfileInstaller 1.4.1。AGP 8.0 起可以用插件自动生成规则，官方建议从 8.1 起使用。要用 Baseline Profile Generator 模板，至少需要 Android Studio Iguana 和 AGP 8.2。下文用未混淆的采集变体生成规则，再按优化后的发布代码重写，对应 AGP 8.2 起的 D8/R8 能力。实验记录里要写明实际版本。

Baseline/Startup Profile 只处理由 ART 管理的 DEX 代码。Android 12 起，系统构建支持用 [AutoFDO](../../part4-system/ch18-aosp/04-autofdo-feedback-directed-optimization.md) 的采样数据指导 LLVM 优化 native 模块。OEM dexpreopt 则发生在系统镜像构建阶段，处理 boot classpath、`system_server`、系统组件和预装 APK。预装应用可能同时受三者影响。系统模块更新若改变了 boot classpath，原有 dexpreopt 产物可能失效，排查时还要核对系统版本。

### 1. Baseline Profile 作为编译提示


#### 1.1 Profile 规则包含什么

我们先看规则文件本身。Profile 规则以 Human Readable Format（HRF，可读文本格式）记录，内容是类名和方法签名。方法规则前可带：

- `H`：Hot，运行中频繁使用的方法；
- `S`：Startup，启动阶段使用的方法；
- `P`：Post-startup，启动后使用的方法。

构建工具会把应用与依赖库的规则合并，按 release 产物的混淆和优化结果重写，再生成 ART 可消费的紧凑二进制 profile。二进制规则关联的是具体 DEX 的标识与校验信息，应用版本号本身不参与匹配。所以重新构建、混淆或优化改变了 DEX，旧规则就可能失配，我们要重新生成、重写，并对最终发布的 DEX 验证；至于未改变的 DEX，单凭应用版本号变化这一点，还判定不了失配。

#### 1.2 ART 侧的分工

ART 这一侧的分工是：[`profman`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/profman/profman.cc) 负责 profile 处理与合并，`dex2oat` 根据 compiler filter 和 profile 选择编译工作，源码入口见 [`dex2oat.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/dex2oat/dex2oat.cc)。compiler filter 是 ART 的编译策略名称，决定编译范围和优化程度，后面的排查我们要反复和它打交道。

`speed-profile` 会验证 DEX，按 profile 选择方法做 AOT，并优化相关类的加载。具体选哪些方法？Android 17 r1 的 [`ShouldCompileBasedOnProfile()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/dex2oat/driver/compiler_driver.cc#393) 先看方法有没有 `H`；不处于低内存模式时，还会选中带 `S` 的方法。只有 `P` 不足以通过这一步。这里的 `S` 是方法标记，和构建工具是否收到 `startup-prof.txt` 是两回事。

所以，看到 `speed-profile` 不能推断所有方法都已编译，也不能推断每条规则都匹配。类加载、验证和静态初始化仍可能出现在启动路径上；页面要照常创建，方法里的 I/O、锁和网络等待也还在。

#### 1.3 构建到设备的链路


AGP 组织构建任务，D8 把 Java/Kotlin 编译结果转换成 DEX，R8 负责代码缩减、混淆和优化。跟着一份规则看，它从可读文本变成二进制文件，再由设备上的 ART 使用：

```text
BaselineProfileRule / 库规则
        ↓
HRF baseline-prof.txt（H/S/P + 类/方法）
        ↓  AGP + D8/R8 重写、合并、编码
APK/AAB 中的 binary baseline.prof
        ↓  Play / package installer / ProfileInstaller
设备 profile
        ↓  安装期或后台 dexopt
ART profile-guided 编译产物
```

`dexopt` 是系统验证、编译和优化 DEX 的过程。Google Play 或支持 DM 的安装器可以交付外部 profile，供 ART 初始化 reference profile（编译时使用的基准）。ProfileInstaller 则在应用进程里把包内规则写入 current profile（设备持续记录的运行信息），等待后续 dexopt。两条路径的编译时机不同。

图中的每一层我们都要单独验证：源码里有 `baseline-prof.txt`，release 包未必带着它；包里有 `baseline.prof`，设备也未必已完成由 profile 指导的编译。

### 2. 四种 profile 的分工

| 类型 | 生产者 | 主要用途 | 可用边界 |
| --- | --- | --- | --- |
| Baseline Profile | 应用/库作者与 CI | 引导 ART 编译常用路径 | Android 7 / API 24+ |
| Startup Profile | 应用的启动生成场景 | 构建期优化 DEX 布局 | 依赖 AGP/R8 工具链 |
| Cloud Profile | Google Play 聚合真实使用数据 | 补充安装/更新时的 PGO | Android 9 / API 28+、Play 渠道 |
| 本地运行时 profile | 单台设备的 ART/JIT | 随用户行为更新热点 | 使用后逐步积累 |

先看 Baseline Profile 和 Cloud Profile。CI 是持续集成系统，用来在每次代码变化后自动构建和测试；Baseline Profile 由团队选定 CUJ（Critical User Journey，关键用户路径）生成，能随新版本交付。Cloud Profile 则要等待真实数据聚合，官方文档给出的传播时间是数小时到数天，还要求应用有足够用户规模。两者都属于 PGO（Profile-Guided Optimization），也就是用运行行为 profile 指导编译优化，会共同影响 Play 用户的编译状态。

Startup Profile 是 Baseline Profile 的启动子集，消费方却不同：Baseline Profile 给 ART，Startup Profile 给构建工具做 DEX 布局。两者可以来自同一生成脚本，验证方法各有各的一套。

再看版本。Android 7 / API 24 已经具备混合执行、JIT、本地 profile 与后台 profile-guided dexopt 的协作；Google Play Cloud Profile 则要到 Android 9 / API 28 才出现。所以 Android 7～8.1 的包内 Baseline Profile 通常要由 ProfileInstaller 写入 current profile 后等待后台编译。Play 用户也一样，仅凭安装完成，我们还断定不了 Cloud/Baseline Profile 已变成 `speed-profile` 产物，要另查编译状态。


### 3. 可能受益的场景


TTID 是首帧首次显示所需的时间，TTFD 是应用达到完整可用状态所需的时间。拿到一个启动问题，我们先判断该不该往 profile 方向查，对照的是这些现象：

- 新装/升级后的启动明显慢于稳定使用后的启动；
- Trace 中启动阶段有解释执行、JIT 编译、类加载和大量首次执行；
- Compose、反射路由或大依赖链带来较多关键方法首次执行；
- 首次进入高频页面时出现代码执行相关抖动；
- 库升级后 profile 覆盖率明显变化。

反过来，下面这些现象通常出在 profile 之外：

- 主线程同步文件或数据库升级；
- Binder 跨进程调用或锁等待；
- 网络结果成为 TTID/TTFD 硬依赖；
- 图片解码、复杂布局或过多 Compose 组合（根据状态构建界面树的过程）；
- SDK 在 Provider/Application 中执行重活；
- Main（UI 主线程）/RenderThread（负责部分渲染工作的线程）被大量后台任务抢占。

所以先用 [启动完整路径分析](01-app-startup-path-monitoring.md)确认瓶颈，再决定是不是 profile 的问题。Baseline Profile 应与初始化、I/O 和渲染修复一同评估；“后几次会变快”掩盖不了首次运行的问题。

### 4. 生成：场景覆盖与 profile 质量

#### 4.1 Baseline Profile Gradle Plugin 的接入

生成规则推荐用 Android Studio 的 Baseline Profile Generator 模板或 Baseline Profile Gradle Plugin。generator module 是一个独立的设备测试模块，负责启动目标应用并采集规则；应用模块通过下面的依赖声明消费它：

```kotlin
plugins {
    id("com.android.application")
    id("androidx.baselineprofile")
}

dependencies {
    baselineProfile(project(":baseline-profile"))
}
```

插件负责把构建变体（variant）与生成任务关联起来，合并规则，并按 release 产物的混淆结果重写类名和方法名。插件的具体版本应与项目 AGP、Macrobenchmark 和 ProfileInstaller 组成一组经过验证的工具链；其中任何一项升级后，我们都要重新生成并测量。

同一条生成链路上有三个角色。把模块分工分清楚，比把规则文件直接复制进应用更重要：

| 角色 | 典型模块 | 负责什么 | 不负责什么 |
|---|---|---|---|
| producer | 独立 `com.android.test` 的 `:baseline-profile` | 在受控设备上驱动 CUJ，输出 HRF 规则 | 不承载生产业务代码 |
| consumer | 最终 `:app` | 合并应用与依赖库规则，由 R8 按 release 符号重写并打包 | 不用生成 variant 的未混淆 DEX 代替发布 DEX |
| library | AAR 与 sample app | 通过真实公开 API 生成并过滤本库规则 | 不知道宿主启动入口，不能贡献最终 Startup Profile |

这里容易配错的是被测应用。以 `release` 为例，测试模块驱动应用的 `nonMinifiedRelease` 采集规则，用 `benchmarkRelease` 测性能。采集时应用不可调试、可采样，关闭混淆和优化；插件 1.2.4 起会覆盖 `nonMinifiedRelease` 的 `isDebuggable`、`isProfileable` 和 `isMinifyEnabled` 等设置。最终 release 要开启 R8 优化和混淆。旧版 AGP 的聚合生成任务还有两个已知问题：只生成 release 的问题在 8.1 修复，连带执行基准测试的问题在 8.2 修复。

用 `BaselineProfileRule` 采集时，API 28～32 需要 root；Macrobenchmark 1.2.0-alpha06 起在 API 33+ 可免 root。部分设备的权限设置仍可能导致采集失败。模拟器可以用来生成规则，性能结论要在目标真机上用接近 release 的产物验证。

#### 4.2 显式加入 Startup Profile 的启动场景

下面的测试片段从应用的默认启动入口进入首页，并把这条路径同时加入两种 profile。将 `TARGET_PACKAGE` 换成被测应用的包名，`home_list` 换成能标识页面就绪的控件资源名。`5_000` 是示例等待超时（毫秒），不是启动耗时目标。

```kotlin
@LargeTest
@RunWith(AndroidJUnit4::class)
class BaselineProfileGenerator {
    @get:Rule
    val rule = BaselineProfileRule()

    @Test
    fun launcherToHome() = rule.collect(
        packageName = TARGET_PACKAGE,
        includeInStartupProfile = true,
        strictStability = true,
    ) {
        pressHome()
        startActivityAndWait()

        check(
            device.wait(
                Until.hasObject(By.res(TARGET_PACKAGE, "home_list")),
                5_000,
            )
        )
    }
}
```

`strictStability = true` 检查连续采集的规则集合是否稳定。正常采集到达迭代上限仍不稳定，测试就会失败；Macrobenchmark 1.5.0 的试运行模式跳过这项检查。即使每次都走错页面，规则也可能很稳定，所以还要断言页面和业务数据。

`includeInStartupProfile = true` 只给初始显示必经的启动场景用。滚动、详情、搜索这类 CUJ 常用归常用，放进 Baseline Profile 就够了；全塞进 Startup Profile，启动 DEX 布局的范围也会跟着扩大。

#### 4.3 主要启动入口的覆盖

<!-- gracker-diagram: a225-04-generator-path -->
![采集场景同时校验页面与启动范围](../../assets/diagrams/ch21/a225-04-generator-path.png)

图：生成稳定性与页面正确性分别检查；非启动 CUJ 仍可贡献 Baseline Profile。

如果我们只覆盖从桌面图标（launcher）启动的场景，还应补充下面这些独立且确定的场景：

- 已登录与未登录；
- deep link（从网页或其他应用直达指定页面）到高频页面；
- 通知点击；
- 恢复保存状态；
- Compose 首次进入；
- 动态特性模块已安装/未安装的允许路径；
- 主要 product flavor，例如 free/paid 或不同渠道配置。

换入口时要留意 `startActivityAndWait()` 的限制。Macrobenchmark 1.5.0 把 Intent 转成 URI，交给 `am start`，支持基本类型的 extra，但会忽略 `Parcelable`。它的 API 说明还要求 API 33 起启动 Intent 带有 `android.intent.category.LAUNCHER`。用自定义 Intent 时，要确认实际打开的是预期页面。

每个场景都要固定账号、隐私弹窗、远程配置、语言、数据和网络响应。优先等目标控件出现，再检查业务状态；走错页面就让测试失败。[`UiDevice.waitForIdle()`](https://developer.android.com/reference/androidx/test/uiautomator/UiDevice#waitForIdle()) 等应用空闲，不能证明内容已就绪。官方提醒这种等待会让测试结果不稳定，只在没有其他办法时使用。

#### 4.4 启动之外的 CUJ

启动之外，高频滚动、导航和交互我们可以用另一条 `collect` 场景生成 Baseline Profile 规则，并保持 `includeInStartupProfile = false`。这样 ART 仍可编译相关方法，R8 那边则不会把它们当成启动布局依据。

库可以随 AAR（Android Library Archive，Android 库包）提供 Baseline Profile，应用构建时合并这些规则。官方列出的库发布要求是至少用 Baseline Profile Gradle plugin 1.2.3 或 AGP 8.3。库模块从 AGP 8.3 起支持按变体放置 `baseline-prof.txt`，到 9.1 才支持在目录下放多个任意文件名的规则文件。Startup Profile 只能由宿主应用贡献。

### 5. 生成产物的可复现性

找不到生成文件时，先看应用或库模块的两个选项。`saveInSrc = false` 时，规则只保留在 `build` 的中间产物中。设为 `true` 时，再看 `mergeIntoMain`：合并的规则进 `src/main/generated/baselineProfiles`，分变体生成的规则进 `src/<variant>/generated/baselineProfiles`。团队可以选一种维护方式：

- 将生成规则纳入版本控制并审查每次差异；
- 或由固定设备镜像与工具链在 CI 重建，保存产物和差异报告。

两种方式都要记录：

- generator 代码与测试数据版本；
- 设备/API 和 Macrobenchmark 版本；
- AGP/R8/ProfileInstaller 版本；
- 目标构建变体与应用源码版本；
- 生成规则增删数量和异常大范围变化。

手工复制规则容易漏掉 release 符号重写。即使用了插件，也要检查它对变体被禁用、规则为空或 AGP 超出支持范围的警告。开启 `automaticGenerationDuringBuild` 会在组装 release 时额外构建采集变体并跑设备测试，安排 CI 时要算上这部分时间。

所以一次 generator 跑成功，离 profile 正确还有距离：规则异常变大、入口漏掉、测试误入错误页，这些都要在构建阶段拦下，阻止发布。

### 6. APK/AAB 中的 profile 条目


[官方调试指南](https://developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles) 给出的关键位置是：

- APK：`/assets/dexopt/baseline.prof`
- AAB：`/BUNDLE-METADATA/com.android.tools.build.profiles/baseline.prof`

APK 是可安装包，AAB（Android App Bundle）是交给应用商店生成设备专用 APK 的发布包。下面的命令用于确认二者是否包含二进制 profile：

```bash
unzip -l app-release.apk \
  | rg 'assets/dexopt/baseline\.prof$'

unzip -l app-release.aab \
  | rg 'BUNDLE-METADATA/com\.android\.tools\.build\.profiles/baseline\.prof$'
```

没有输出时，依次检查构建变体、source set、generator 依赖和 AGP 任务。有输出还要看大小：编译后的 `baseline.prof` 必须小于 1.5 MB；这个限制不适用于 HRF 文本。

同名的 `baseline.prof` 要连目录一起看。用 `unzip -v app-release.apk` 查最终 APK 的路径、大小和压缩方式：

| APK 条目 | 谁来读 | 检查什么 |
| --- | --- | --- |
| `assets/dexopt/baseline.prof` | ProfileInstaller 1.4.1 和 ProfileVerifier | 应为非空、未压缩的条目。两者都用 `AssetManager.openFd()`，压缩后即使 `unzip -l` 能列出，AndroidX 也无法按这条路径打开 |
| `assets/dexopt/baseline.profm` | ProfileInstaller 1.4.1 | 手工给 AndroidX 打包时，`baseline.prof` 用 `v0_1_0_p`；转成 API 24～25 或 API 31+ 的设备格式还需要这份元数据 |
| `assets/art-profile/baseline.prof` | Android 17 r1 的 `artd` | 这是 [`ExtractEmbeddedProfileToFd()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/artd/artd.cc#443) 查找的条目。只有 `assets/dexopt/` 下的文件，不能靠这个入口直接读取 |

第三行是平台的读取位置，不要求给每个 APK 再复制一份文件。若要查某个方法有没有打进去，用 [Profgen 的 `dumpProfile`](https://developer.android.com/topic/performance/baselineprofiles/manually-create-measure) 读取二进制 profile，传入对应 APK，保留默认的严格兼容性检查；需要还原混淆前的名字时再传入同一构建的 mapping 文件。能还原规则仍不代表设备已编译该方法。

库 profile 也要在最终应用产物中验证：AAR 自身有规则只完成了一半，宿主所用 AGP 有没有正确消费这些规则，要看最终包。

### 7. 安装与编译状态

#### 7.1 渠道与编译时机

Android 7～8.1 主要依靠 `ProfileInstaller`。默认初始化器在首帧回调后延迟写入 current profile，再等后台 dexopt。仅靠这次写入，赶不上已经显示的首帧。Android 9+ 上，Google Play 或支持 DM 的安装器可以在安装时交付 profile。[概览](https://developer.android.com/topic/performance/baselineprofiles/overview)描述了 Play 的安装期优化，[调试指南](https://developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles)也提到后台设备更新时的编译。要判断首次启动能否受益，最好在安装完成后、首次打开前先记录设备状态。

本地验收用带规则的 release 构建，不用 debug 包。AGP 8.4 起，通过 Android Studio 或 Gradle Wrapper 本地安装不可调试构建时会自动触发设备端编译；更早版本不能依赖这个行为。侧载和第三方商店如果没有安装期支持，通常还要等 ProfileInstaller 写入规则、设备空闲后再编译。本地结果不能替代目标渠道验收。

Play 测试渠道还要区分 internal app sharing（内部应用分享）与 internal testing track（内部测试轨道）：[官方已知限制](https://developer.android.com/topic/performance/baselineprofiles/overview)明确说明，前者不支持 Baseline Profile，后者支持。所以验证 Play 的 profile 交付要用内部测试轨道；内部应用分享跑出来的结果，不算这项验收。

#### 7.2 `ProfileVerifier` 的报告范围

<!-- gracker-diagram: a225-06-delivery-branches -->
![安装渠道决定 Profile 到达哪个阶段](../../assets/diagrams/ch21/a225-06-delivery-branches.png)

图：三条路径的输入不同。ProfileInstaller 读 `assets/dexopt/`，支持 DM 的安装器可交付外部文件，Android 17 r1 的 ART 在条件允许时直接读 `assets/art-profile/`。

[`ProfileVerifier`](https://developer.android.com/reference/androidx/profileinstaller/ProfileVerifier)可以报告：

- 未读到 AndroidX 约定位置的非空 profile；
- 包内有 profile，但设备尚未安装可用 profile；
- profile 已入队等待编译；
- 已按 profile 编译；
- 已使用不完全匹配的 profile 编译；
- 不支持的 API 或缓存/包错误。

看到 `RESULT_CODE_ERROR_NO_PROFILE_EMBEDDED`，先查 `assets/dexopt/baseline.prof` 是否缺失、为空或被压缩。它不排除设备另有 DM 或 `artd` 可读的嵌入规则。看到 `RESULT_CODE_NO_PROFILE_INSTALLED`，则是检查器读到了包内规则，但没看到已安装的 profile，可以从初始化器是否运行查起。这个常量在 1.4.1 加入，旧名 `RESULT_CODE_NO_PROFILE` 同时废弃。

[`ProfileVerifier.java`（1.4.1）](https://dl.google.com/dl/android/maven2/androidx/profileinstaller/profileinstaller/1.4.1/profileinstaller-1.4.1-sources.jar) 看的是 current/reference 目录下的 `primary.prof` 和缓存。`RESULT_CODE_COMPILED_WITH_PROFILE` 是据此推断的状态，不能区分 Baseline 和 Cloud，也不能逐方法或逐 split 确认 AOT。上次还在排队、这次发现 reference 文件比缓存记录的 current 文件小时，检查器可能报 `RESULT_CODE_COMPILED_WITH_PROFILE_NON_MATCHING`。这个比较会误判，不能当成 DEX 校验失败的证据。

ProfileInstaller 1.4.1 的 `ProfileVerifier` 可检查 API 28、29 和 API 31+；API 28 以下和 Android 11 / API 30 都返回 `RESULT_CODE_ERROR_UNSUPPORTED_API_VERSION`。

如果关闭了 `ProfileInstallerInitializer`，又需要安装规则，`ProfileInstaller` 建议每次启动都等首屏显示后再从后台线程调用 `ProfileInstaller.writeProfile(context)`，时间尽量控制在应用启动后的 5～10 秒内。它也会触发检查。只想检查就调用 `ProfileVerifier.writeProfileVerification(context)`，同样要避开主线程。若没有触发检查，等待 `getCompilationStatusAsync()` 返回的 Future（异步结果）时可能一直拿不到结果，或等到超时。


#### 7.3 `dumpsys package dexopt`


下面的命令用于线下查看目标包的 compiler filter（当前编译策略）与 reason（触发原因）。它在旧版本 Android 上更适合辅助排查；新版本的首选入口则是后文的 `pm art dump`：

```bash
adb shell dumpsys package dexopt \
  | rg -A 4 'com\.example\.app'
```

`status=speed-profile` 表示当前产物采用了 profile 指导的编译策略。`reason` 记录触发原因，例如 `bg-dexopt` 是后台优化，`cmdline` 是命令行触发。尤其别把 `install-dm` 当作 Cloud Profile 命中的证据：Android 17 r1 只要在安装期把 DM 传给 `dex2oat`，就会给相应的 reason 加上 `-dm`，即使 DM 是空的或内容全没用上。

**先保存安装现场。** 下面的命令会强制编译，改变刚才查到的状态。只有在专用测试设备上，想验证 ART 能否使用已有 profile 时才执行：

```bash
adb shell cmd package compile \
  -f -m speed-profile com.example.app
```

这条命令请求编译，不会替你调用 ProfileInstaller。Android 17 r1 对普通非共享代码优先复用有效的 reference profile。需要从外部初始化时，[`Utils.initReferenceProfile()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/utils/Utils.java#508) 依次尝试相邻的 `base.apk.prof`、`base.dm` 里的 profile，最后才是 `assets/art-profile/baseline.prof`。最后一步要求 API 35+ 且 DM 配置允许。初始化遇到第一个成功的输入就返回，后续还可能合并本地 current profile。

如果 APK 只有 `assets/dexopt/baseline.prof`，也没有别的可用输入，先让 ProfileInstaller 写入，再查编译结果。下文用 `pm compile -v` 区分命令执行成功和实际使用的 filter。

### 8. Macrobenchmark 下的 profile 差值

#### 8.1 固定的编译模式

下面两个测试使用同一应用、入口和场景，只改变编译模式。Macrobenchmark 1.5.0 要求测试设备至少为 API 24。默认开启编译准备时，框架在 API 34+ 为这两组先请求 `verify` 再清本地 profile；更早版本在 root shell 下执行 `--reset`，否则会卸载重装，应用数据可能丢失。请用专门的测试设备，两组都要恢复相同的账号和数据条件。

```kotlin
@LargeTest
@RunWith(AndroidJUnit4::class)
class BaselineProfileStartupBenchmark {
    @get:Rule
    val rule = MacrobenchmarkRule()

    @Test
    fun noPreCompilation() = measure(
        CompilationMode.None(),
    )

    @Test
    fun baselineProfile() = measure(
        CompilationMode.Partial(
            baselineProfileMode = BaselineProfileMode.Require,
        ),
    )

    private fun measure(mode: CompilationMode) = rule.measureRepeated(
        packageName = TARGET_PACKAGE,
        metrics = listOf(StartupTimingMetric()),
        compilationMode = mode,
        startupMode = StartupMode.COLD,
        iterations = 10,
        setupBlock = {
            pressHome()
        },
    ) {
        startActivityAndWait()
    }
}
```

Macrobenchmark 1.5.0 有两个容易混淆的默认值。显式写 `Partial()`，默认是 `Require`，预热次数为零。省略 `measureRepeated()` 的 `compilationMode`，用的却是 `CompilationMode.DEFAULT`，即 `Partial(UseIfAvailable)`。缺少规则或安装广播无人接收时，前者会让测试失败，后者允许继续；解析错误等异常仍会让测试失败。

`Require` 要求被测应用 APK 包含 ProfileInstaller，且用 AGP 7.0+ 打包 Baseline Profile。上面的十次迭代只是示例，样本量取决于设备噪声和希望识别的最小回归幅度，不能用这十次估计稳定的长尾分布。

#### 8.2 `None` 与 `Partial` 的含义

`CompilationMode.None()` 构造的是无预编译的受控状态，适合我们测量 profile 能提供的本地差值；运行期间它仍然允许 JIT，和“禁用 JIT 的纯解释执行”是两回事。线上“未配置 Baseline Profile”的用户可能还有 Cloud Profile、本地 JIT profile 或后台 dexopt，这种受控状态只能覆盖他们的一部分情况。

`Partial` 在安装规则成功后杀掉目标进程，请求 `speed-profile`。框架检查命令输出是否为 `Success` 或含有 `PERFORMED`，不逐个核对 APK 的实际 filter。要把差值归给 profile，先用 `pm art dump` 核对产物；别在测量途中用强制编译命令查状态，那会改变实验条件。`CompilationMode.Full()` 请求 `speed`，可用作全面方法 AOT 的对照，但不预先执行类的静态初始化，也不保证耗时最短。

这组对照包含依赖库贡献的规则。要单独测应用自有规则的增量，按[调试指南](https://developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles)另做一组只保留库规则的变体，对比「仅库规则」和「库加应用规则」，两组保持相同的 DEX 布局条件和编译模式。


#### 8.3 同步观察的指标

示例只注册了 `StartupTimingMetric()`。`startActivityAndWait()` 等到启动帧，不保证异步内容已经就绪。测 TTFD 时，让应用在主要内容可用后调用 `reportFullyDrawn()`，并让测试等到相应帧绘制完成。`timeToFullDisplayMs` 计到包含该调用或紧随其后的首个渲染帧结束。没发信号就没有这项数据，API 29 以前也可能取不到；报得过早，系统记录的 TTFD 可能和 TTID 相同。

除 TTID 和可用的 TTFD 外，还应单独采集：

- 首屏和高频 CUJ 的帧耗时与卡顿；使用 `FrameTimingMetric` 时，`frameOverrunMs` 需要 API 31+；
- 主线程 Running（正在 CPU 上执行）/Runnable（可以执行但在等 CPU）、类加载、JIT 和垃圾回收；
- 安装/编译状态与产物；
- APK/AAB 大小和编译产物带来的设备磁盘成本；
- 崩溃、ANR（应用无响应）与功能正确性。

如果 `None` 与 `Partial` 的结果几乎相同，我们就打开 Trace，按下面几项判断：

- 测试产物是否带 profile；
- Profile 是否覆盖当前入口；
- R8 重写后规则是否匹配；
- 关键路径是否已经转移到 I/O、锁、Binder 或渲染；
- 测试是否被缓存、弹窗或错误页面污染。

### 9. Startup Profile 与 DEX Layout

#### 9.1 构建期职责

[Startup Profile](https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations) 让 R8/D8 调整类和方法在 DEX 文件中的顺序与分布，把初始显示所需代码优先放进启动 DEX 或相邻区域。这样可以提高加载局部性，让读入的文件页更可能包含接下来要用的代码。布局变化还可能影响 APK 大小，设备端的 ART 编译状态则要另查。

使用上我们要注意几点：

- 启动 generator 设置 `includeInStartupProfile = true`；
- release 设置 `isMinifyEnabled = true`，开启 R8 混淆和优化；
- DEX 布局优化从 AGP 8.1 可用，8.1～8.2 要在应用模块的 `baselineProfile {}` 中设置 `dexLayoutOptimization = true`，8.3 起默认开启；
- 创建 Startup Profile 时，官方推荐 Macrobenchmark 1.2.0+、AGP 8.2+ 和 Android Studio Iguana 或更高版本；
- 不把非启动 CUJ 全塞进 Startup Profile；
- 所有主要启动入口都由应用 generator 覆盖。

启用 `saveInSrc` 时，生成后的规则通常位于 `src/<variant>/generated/baselineProfiles/startup-prof.txt`，由 AGP 自动消费。官方文档同样明确：库不知道宿主的入口、主 DEX 容量和完整调用路径，Startup Profile 必须由宿主应用自己贡献。

AGP 8.2 不支持为各 variant 使用独立的 Startup Profile；留在该版本时，应使用 Baseline Profile Gradle plugin 1.2.3+ 自动合并各 variant 的规则。需要 free/paid 等变体各自独立的 Startup Profile 时，应升级到 AGP 8.3+。这个限制针对 Startup Profile；Baseline Profile 有分变体的输出目录，但两者能否各自独立消费，要分开判断。

#### 9.2 验证方式

<!-- gracker-diagram: a225-09-dex-layout -->
![Startup Profile 把启动代码集中到合适布局](../../assets/diagrams/ch21/a225-09-dex-layout.png)

图：这是文件布局示意；启动类未必只占一个 DEX，CPU cache 是否命中也不在其保证之列。

Startup Profile 在构建时应用，APK/AAB 里没有供 ART 使用的独立 `startup.prof`，所以我们的验证要从构建产物入手：

- AGP 8.8+ 检查 AAB 中 `r8.json` 的 startup DEX 标记；
- 用 APK Analyzer 检查 `classes.dex` 是否包含主要启动类；
- 比较 DEX 数量、布局和 page fault。文件映射的 page fault 表示当前访问需要建立或补齐页映射，其中 minor fault 可能直接使用已有页缓存，并不一定触发存储 I/O；
- 用同编译模式 Macrobenchmark 比较 TTID/TTFD。

所以“类靠近就一定命中 CPU cache”这样的收益表述并不成立：这里优化的是 DEX 文件布局和读取局部性，运行时结果仍受设备、文件映射、编译状态与代码路径影响。

#### 9.3 release 产物中的布局核对

只看到仓库里存在 `startup-prof.txt` 还不够，我们要逐层回答生成、消费和发布产物是否一致。每一层能证明什么、证明不了什么，见下表：

| 证据 | 能证明什么 | 不能证明什么 |
| --- | --- | --- |
| `startup-prof.txt` 及其差异 | generator 采到了哪些启动规则 | R8 已消费规则 |
| release 的 R8 配置与构建日志 | 构建具备 DEX layout 条件 | 最终 DEX 未被后处理改写 |
| APK Analyzer 中的 `classes.dex` | 关键启动类实际位于哪个 DEX | 设备端已经按 profile 编译 |
| AAB 的 `BUNDLE-METADATA/com.android.tools/r8.json` | 哪些 DEX 被标记为 startup DEX | metadata 一定对应最终文件 |
| metadata checksum 与 DEX SHA-256 一致 | 所查 AAB 中的 DEX 与元数据记录相符 | 后续分发的 APK 未再改写 DEX，或布局一定带来可测收益 |

用 AGP 8.8+ 构建时，先看 AAB 的 `r8.json` 里是否至少有一个 DEX 标了 `"startup": true`，再把其中的 checksum（文件摘要）与包内对应 DEX 的 SHA-256 逐一比较。两者不一致时，先查 R8 之后有没有做过加固（给应用包追加保护）或插桩（向 DEX 插入监控或统计代码）。此时旧元数据已不足以说明发布包保留了启动布局。

这套流程还有运行环境的前提。[官方确认指南](https://developer.android.com/topic/performance/baselineprofiles/confirm-startup-profiles)注明，其中解压、读取 JSON 和计算摘要的命令流程只在 Linux 上测试过；在其他宿主系统执行时，要另行核对工具与命令兼容性。

还有一个例外：应用或依赖库引用 desugared API（由工具链提供兼容实现的 API）时，这些兼容实现位于最后一个 DEX。这个 DEX 不参与布局优化，没标为 startup 也正常。判断规则是否生效，要看其余 DEX 的启动类分布。

主 DEX 容量也是约束。规则过宽时，初始显示以外的 CUJ 可能挤占 `classes.dex`，让必要的启动代码溢出。单 DEX 应用变为两个 DEX 未必是回归，可能只是把非启动代码移到了后面。先看启动类分布和测量结果。需要查看启动类中有多少非启动方法时，官方指南要求 R8 至少为 8.3.21，构建时用 `assembleRelease --info` 查看诊断。


#### 9.4 隔离布局收益的单变量 A/B


DEX layout A/B 要固定源码、资源、R8 规则、签名配置、Baseline Profile 的文本规则、安装步骤和设备端 `CompilationMode`，只改变是否向 D8/R8 提供 Startup Profile。布局变化后，分别为两组最终 DEX 生成匹配的二进制 profile，不能直接共用同一份 `baseline.prof`。若一组同时移除 Baseline Profile，就分不清 ART 编译和 DEX 布局各自的贡献。

P50 是中位数，P90/P95 分别表示 90%/95% 的样本不超过该值。实验至少记录 TTID、TTFD、P50/P90/P95、数据波动范围和失败样本，再用 Perfetto 核对下面几项：

- DEX 映射、文件读取和缺页次数是否减少且趋于稳定；
- 类加载区间是否缩短；
- 两组 JIT/AOT 状态是否一致；
- Binder、SQLite、锁、网络、资源解码是否掩盖布局收益；
- 反射、动态 DEX 或条件分支是否让关键代码没有进入规则。

缓存这一步要单独说。手动杀进程只重建进程状态，设备 page cache 未必跟着变冷——page cache 是内核缓存的文件页，应用进程退出后仍可能保留。

Macrobenchmark 1.5.0 的 `StartupMode.COLD` 在每次 `setupBlock` 后依次调用 `dropShaderCache()`、`killProcess()` 和 `dropKernelPageCache()`，再检查进程确已退出。清 shader cache 可以通过配置关闭；启用时依赖目标应用的 ProfileInstaller 1.3.0-alpha02+ 或 root 能力。清内核页缓存从 API 31 起走免 root 的平台入口，旧设备权限不足时可能记录警告或抛出异常。记录版本、配置和各步结果，不能据此推断存储控制器的缓存也清空了。

<!-- gracker-diagram: a225-12-cold-protocol -->
![Macrobenchmark 1.5.0 的 COLD 准备顺序](../../assets/diagrams/ch21/a225-12-cold-protocol.png)

图：固定版本实现依次执行这些步骤；API 31+ 清页缓存不要求 root，旧设备按能力处理。


#### 9.5 常见失效模式


- **规则过宽**：主 DEX 接近容量上限，非首屏 CUJ 挤占布局预算；缩小到初始显示路径。
- **生成环境漂移**：弹窗、实验、账号和网络分支让同一源码版本产生不同规则；固定测试环境并审查差异。
- **构建后改写 DEX**：`r8.json` checksum 与最终 DEX 不一致；修复加固、插桩或重打包链路。
- **编译状态不一致**：实验组的 compiler filter 不同；固定编译模式后再比较布局。
- **瓶颈不在 DEX**：Trace 显示主要时间落在 Binder、数据库、锁或网络；保留 Profile，同时治理当前关键路径。

### 10. 维护与回归

下面这些变化出现时，我们要重新验证 profile：

- 启动 Activity、deep link、导航或登录流程改变；
- Compose、路由、DI（依赖注入）、数据库或大 SDK 升级；
- 包名、模块、动态特性、product flavor 或 ABI（应用二进制接口）改变；
- R8/AGP/Kotlin/Compose 编译器升级；
- `reportFullyDrawn()` 完成条件改变；
- 新增高频 CUJ 或删除旧功能；
- profile 规则数量、大小或覆盖率异常变化。

CI 至少执行：

1. generator 场景断言；
2. profile 规则差异与大小检查；
3. release APK/AAB profile 路径检查；
4. `CompilationMode.Partial(BaselineProfileMode.Require)` 基准；
5. `None` 对照与回归阈值；
6. 选定设备档位的 TTID/TTFD 和帧结果归档。

如果回归来自 I/O、锁、网络或任务编排，就回到 [启动任务编排](02-startup-task-lazy-concurrency.md)和 [ContentProvider 启动治理](03-contentprovider-multiprocess-startup.md)去处理。Profile 是编译侧工具，业务关键路径的取舍还得回到业务本身。

### 检查清单

- [ ] 生成工具链、设备/API、构建变体和源码版本可追溯。
- [ ] launcher、deep link、登录态等主要入口有确定脚本。
- [ ] 只有初始显示场景进入 Startup Profile。
- [ ] 应用和库 Baseline Profile 已在最终 release 合并。
- [ ] APK/AAB 中存在目标构建变体的 `baseline.prof`。
- [ ] 安装渠道、ProfileInstaller 和编译状态已分别验证。
- [ ] Macrobenchmark 显式使用 `BaselineProfileMode.Require`。
- [ ] `None`/`Partial` 结果在相同设备与数据条件下比较。
- [ ] TTID、TTFD、帧、稳定性与功能同时通过。
- [ ] Startup Profile 的 DEX 布局用构建产物和 Trace 验证。

## 分发与设备侧：Cloud Profile、DM 与 dexopt

本地测出差值后，还得看用户的安装渠道交付了哪些文件，ART 接受了哪份 profile，以及编译产物是在首次启动前还是之后生成的。

### Profile 在发布后如何生效

比如，安装后看到了 `reason=install-dm`，同时又看到 `status=verify`。这两个字段并不矛盾：安装时传了 DM，产物却没有 AOT 代码。先保留这份现场，再检查 DM 带了什么、是否对应当前 DEX。直接强制编译，反而会把要查的安装状态改掉。

Profile 能减少的是解释器逐条执行、JIT 预热和部分 DEX 读取的开销；数据库迁移、网络等待、锁竞争、SDK 同步初始化该等多久还是等多久。一次冷启动混着这些成本，只看总耗时很容易误判。

### 云端 Profile 在启动优化里的位置

从 Android 7 起，ART 会在解释执行、JIT 和 AOT 产物之间选择。设备运行 App 时，本地 profile 逐渐记录常用代码；后台 dexopt 再按 profile 编译高频路径。Baseline Profile 和 Cloud Profile 都能在本机运行数据尚未积累充分时提供编译依据，但两者的生产者、可用时机和可控程度不同。

| Profile 类型 | 生产者 | 何时生效 | 主要作用 | App 团队能否直接控制 |
|---|---|---|---|---|
| Baseline Profile | App 或库的开发团队 | 随发布产物交付，安装期或后续 dexopt 使用 | 覆盖新安装、新升级后的核心路径 | 可以；规则、版本和回归测试都由发布方维护 |
| Cloud Profile | Google Play 根据已发布版本的真实用户样本聚合 | 样本达到条件并由 Play 交付之后 | 补充 Baseline Profile 未覆盖的高频路径 | 不能直接编辑；依赖 Play、版本规模和聚合周期 |
| 本地运行时 profile | 单台设备上的 ART/JIT | 用户运行 App 后逐步积累 | 指导该设备后续的 `speed-profile` 编译 | 只能通过稳定的代码路径间接影响 |
| Startup Profile | App 团队与构建工具 | 构建期由 D8/R8 消费 | 调整启动相关类和方法在 DEX 中的排列 | 可以；它不作为设备端 AOT profile 使用 |

Google 的 Baseline Profiles 文档给出了两条重要事实：

- Cloud Profile 属于 PGO，需要 Android 9（API 28）或更高版本和足够的用户样本。新版本发布后，Google Play 聚合并分发 Cloud Profile 需要数小时到数天。安排这段时间的验证时，先假定它还不可用。
- Baseline Profile 可以随版本发布，不必等待真实样本。要让发布初期（Day-0）的用户在首次启动就受益，还得在启动前完成相应编译。较晚安装同一版本的用户，首次打开时也可能已经用上 Cloud Profile。

因此我们要把 Baseline/Cloud Profile 与 Startup Profile 分开评估。前两者主要影响哪些方法被 AOT 编译；Startup Profile 由 D8/R8 在构建期使用，主要改变 DEX 布局，目标是减少启动阶段分散读取文件和触发内存缺页的成本。一次构建可以同时使用两类规则，但 A/B 实验（把条件相同的用户随机分组对比）需要明确改变的是编译状态、DEX 布局，还是两者一起改变。

### DM 文件与 ART 编译模式

`.dm` 是 Dex Metadata 容器，与某个 APK 一一对应。framework 的 `android.content.pm.dex.DexMetadataHelper` 把 `base.apk` 映射为同目录下的 `base.dm`；split APK（App Bundle 拆出的功能或配置 APK）也按各自文件名匹配，base 的 `.dm` 顶替不了 split 的 metadata。

关于 `.dm`，我们先澄清三件事：

1. `.dm` 和 Cloud Profile 是两回事。它是 ZIP 容器，可以带 profile，也可以带 VDEX（ART 使用的 DEX 校验相关数据）和配置；是否来自 Play、包含什么内容，要结合安装来源和文件内容判断。
2. `.dm` 未必每次安装都在。以 `base.apk` 为例，ART Service 还可能读取相邻的 `base.apk.prof`，或按前述条件读取 APK 内的 `assets/art-profile/baseline.prof`。
3. 文件名不对，可能根本找不到输入；找到了，仍要验证二进制格式和 DEX 是否匹配。某个输入被拒绝后，另一个输入仍可能生效。

这些判断在源码里都有直接依据：

- `PrimaryDexUtils.getExternalProfiles()` 同时返回 prebuilt profile（与 APK 相邻的 `<apk-name>.prof`）路径和 `.dm` profile 路径。
- ART Service 的 `com.android.server.art.DexMetadataHelper.getDexMetadataInfo()` 打开 `.dm`，读取可选的 `config.pb`，并按只含 profile、只含 VDEX、两者都有或都没有这几种情况分类。
- `PrimaryDexopter.buildDmPath()` 按当前 base/split APK 构造 `.dm` 路径。
- `Dexopter` 只有在存在有效 profile 时才保留 profile-guided filter；profile 为空时，会把请求的 `speed-profile` 调整为 `verify`。

Android 17 r1 的安装校验有两条路径，取决于 `artManagedInstallFilesValidationApi()`：

- 开启时，[`PackageInstallerSession`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/pm/PackageInstallerSession.java#5303) 调用 [`ArtManagedInstallFileHelper.validateFiles()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/ArtManagedInstallFileHelper.java#264)。对 `.dm`，它检查同目录是否存在对应 APK。找不到时，安装会话会尝试删除多余的 DM，删除成功后记录警告并继续。
- 关闭时，`InstallPackageHelper` 走 framework 的 `validatePackageDexMetadata()`。其中 `DexMetadataHelper.validateDexMetadataFile()` 尝试把配对的 DM 作为 ZIP 打开。注释提到 `manifest.json` 的包名和版本号，这个版本的方法体并没有检查这两项。

两条路径都不能证明 profile 匹配。外部 profile 初始化时，`artd` 调用 `profman` 重写 DEX 标识。[`UpdateProfileKeys()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libprofile/profile/profile_compilation_info.cc#2595) 会核对 DEX 校验值、类型和方法 ID 的数量；对 DEX 容器还要核对位置后缀。这里的校验与前面用 SHA-256 核对 AAB 中的 DEX 是两项检查。

另一个容易漏掉的条件是安装参数。Android 17 的 `--ignore-dexopt-profile` 对应系统内部标志 `PackageManager.INSTALL_IGNORE_DEXOPT_PROFILE`。它让安装期 dexopt 忽略所有 profile，包括 DM 中和 APK 内嵌的规则，`adb install` 也不报告无效 profile 的警告。它不会禁用 DM 的其他内容，也不影响后续后台 dexopt 或 `pm compile` 使用 profile。


#### 从安装到编译的执行链路


下面的路径图用于区分输入、调度者和编译执行者：Package Manager 负责安装流程，ART Service 负责制定这次 dexopt 参数，`artd` 是执行 ART 文件与编译操作的系统守护进程，`dex2oat` 则把 DEX 编译为设备可执行的 ART 产物。

```text
APK / split APK
  ├─ assets/art-profile/baseline.prof（条件允许时）
  ├─ 相邻的 <apk-name>.prof
  └─ 相邻的 <apk-stem>.dm
             │
Package Manager ──发起安装期 dexopt──► ART Service
                                           │ 选择 profile、reason、filter
                                           ▼
                                         artd
                                           │
                                           ▼
                                        dex2oat

运行时 JIT profile ──后台维护窗口──────────► ART Service
```

从 Android 14（API 34）起，App 的设备端 AOT 编译由 ART Service 管理。`installd/dexopt.cpp` 对理解 Android 13 及更早版本有历史价值，但已不是 Android 17 的主调度链路；所以核对 Android 17 行为时，我们要看的是 `ArtManagerLocal`、`Dexopter`、`PrimaryDexopter`、`artd` 和 `dex2oat`。


#### compiler filter 与 compilation reason


compiler filter 决定编译器做哪些工作，compilation reason 记录触发这次 dexopt 的事件。下面是 Android 17 的三种常用策略；旧资料里的 `quicken` 只适用于 Android 11 及以下版本。

| filter | Android 17 中的含义 | 代价与边界 |
|---|---|---|
| `verify` | 验证 DEX，不生成 AOT 机器码 | CPU、存储成本较低；启动路径更多依赖解释器与 JIT |
| `speed-profile` | 只 AOT 编译有效 profile 选中的方法 | 成本取决于 profile；没有有效 profile 时，实际 filter 会变成 `verify` |
| `speed` | 以全部可编译方法为 AOT 目标，不按 profile 优化类加载 | 通常需要更多编译时间和存储空间，不保证启动最快 |

排查时同时记下请求的 filter 和实际 filter。普通 dexopt 的请求可以被系统回调调整。Android 17 r1 中，`pm compile -m` 指定的 filter 跳过这一步，但仍受后续限制。找不到有效 profile 会退到 `verify`，反过来却不能据此断定规则失配。比如类加载器上下文无效、应用要求使用嵌入式 DEX，或请求带了忽略 profile 的标志，`Dexopter` 都可能在读取规则前就改用 `verify`。


### dex2oat、bg-dexopt-job 与空闲编译


`dex2oat` 是 ART 的 DEX 编译器，`bg-dexopt-job` 是系统安排的后台 DEX 优化任务。安装返回成功之后，编译未必就此结束：安装期若没有用上有效 profile，App 运行后仍可由 JIT 采集本地 profile，后台任务再把这些信息用于 `speed-profile` 编译。所以同一 APK 的“安装后第一次打开”和“使用数日后的打开”，完全可能处于不同编译状态。

Android 17 r1 的 [`runtime_libart.mk`](https://android.googlesource.com/platform/build/+/refs/tags/android-17.0.0_r1/target/product/runtime_libart.mk#118) 给出了可由产品配置覆盖的默认值。普通安装和快速安装就不一样：

- `pm.dexopt.install=speed-profile`
- `pm.dexopt.install-fast=skip`
- `pm.dexopt.first-boot=verify`
- `pm.dexopt.boot-after-ota=verify`
- `pm.dexopt.boot-after-mainline-update=verify`
- `pm.dexopt.bg-dexopt=speed-profile`
- `pm.dexopt.inactive=verify`
- `pm.dexopt.cmdline=verify`

共享代码的规则需要按版本核对。某个包的代码被其他 App 使用时，本地用户 profile 不会进入对其他应用公开的优化产物。

固定到 Android 17 r1 的 [`Dexopter`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/Dexopter.java)，profile-guided 编译先尝试外部 profile，以便生成可共享产物；没有可用外部输入时，仍可使用本地 profile，但优化产物只供本 App 使用，公开的 VDEX 可让其他 App 走 `verify`。最终连本地 profile 也没有，才退为 `verify`。

[ART Service 配置文档](https://source.android.com/docs/core/runtime/configure/art-service)描述了缺少云端输入时回退到 `pm.dexopt.shared` 的策略，构建配置也仍有 `pm.dexopt.shared=speed`。但上面这段 Android 17 r1 的代码没有用这个属性做回退。只查 `getprop`，就会把私有编译或 `verify` 误判为 `speed`。

Android 17 r1 的常规后台 dexopt 默认按天调度，要求设备空闲、充电且电量不低，并不保证每天完成一次编译。设备退出空闲状态或达到温控阈值，任务会取消。官方文档给出的默认阈值为 `THERMAL_STATUS_MODERATE`，系统配置可以调整。ART Service 没有旧 Package Manager 的 post-boot（开机后）dexopt 任务。Android 14 起 JIT profile 始终启用，不能再靠旧的 `dalvik.vm.usejitprofiles` 开关关闭。

<!-- gracker-diagram: a225-17-shared-private -->
![Android 17 共享代码的 Profile 与产物权限](../../assets/diagrams/ch21/a225-17-shared-private.png)

图：外部输入优先；使用本地用户 profile 时优化产物保持私有，公开 VDEX 可供其他 App 走 verify。

普通应用不能要求用户设备立即完成后台 dexopt。做系统测试时，`pm.dexopt.disable_bg_dexopt` 阻止新调度，不会取消已排好的任务。`pm bg-dexopt-job --disable` 还会取消调度器已经启动、正在运行的任务，但不影响其他方式启动的任务，且禁用状态随 `system_server` 退出而丢失。测试后恢复原配置，必要时用 `--enable` 恢复调度。不要反复取消再重新排队来模拟开关，这会推迟任务执行。


#### 查看包的 dexopt 状态


在 Android 17 测试设备上，先用下面的只读命令保留安装现场。后面的清理、强制编译和重置会改变现场，只在专用测试设备上操作。ART Service 从 Android 14 开始提供，其他版本先用 `adb shell pm help` 核对设备支持的命令。

```bash
adb shell pm art dump com.example.app
```

按 APK 路径和指令集看 `[status=…]`、`[reason=…]` 和产物位置。这里 `status` 是当前 filter。比如 ABI（应用二进制接口）是 `arm64-v8a` 时，`dump` 用指令集名 `arm64` 显示。系统所说的 primary dex 包括 base 和已安装 split 中的代码，纯资源 split 不要求有编译记录。Android 13 及更早版本可用 `dumpsys package dexopt` 辅助排查。

下面的属性采集用于记录 ROM（设备厂商定制的系统软件）对标准策略的修改，仅适合测试环境。

```bash
adb shell getprop | rg 'pm\.dexopt|dex2oat'
```

这些值由系统镜像和 ART 模块决定。不同设备出现差异时，把它们作为实验条件保存下来即可；据此要求线上 App 去改系统属性，是找错了方向。

### Profile 命中率与冷启动收益评估

#### 第一道检查：发布产物里有什么

先按第 6 节检查 APK 和 AAB，再对照安装器实际交付的文件。API 28 起，如果有可独立安装的 `base.apk` 和与其 DEX、设备 profile 格式匹配的 `base.dm`，可以这样复现二者一起交付的路径。依赖 split 的应用还要一并提供所需 APK 及对应的 DM（如有）。

```bash
adb install-multiple base.apk base.dm
```

保留安装警告，首次启动前先查编译状态。Android 17 用 `pm art dump`，Android 13 及更早版本可查 `dumpsys package dexopt`。仅凭文件名和 `install-dm` 看不出 DM 是否携带了 Play 聚合的 Cloud Profile。官方手工指南里另有一套限 API 28～30 的性能测量流程，不要把它套到 Android 17 上。以下两组命令按 Android 17 r1 说明。

#### 第二道检查：外部 profile 能否被 ART 使用

先停止目标应用，避免它在实验中重新写入本地 profile。保存安装状态后，按 ART Service 文档清本地 profile，再强制编译：

```bash
adb shell am force-stop com.example.app
adb shell pm art clear-app-profiles com.example.app
adb shell pm compile -m speed-profile -f -v com.example.app
adb shell pm art dump com.example.app
```

`clear-app-profiles` 同时清除 current 和 reference profile，因为前者的记录可能已经合并到后者。已有编译产物和外部 profile 都会保留。旧的 `pm compile -c` 已废弃，`--check-prof` 也会被忽略。

`pm compile` 默认处理 primary dex 及依赖包，不含运行时加载的 secondary dex。先在 `-v` 输出里找到目标包、APK 和 ABI，别把依赖包的结果算进来。这里的 `status` 表示执行结果，和 `dump` 的同名字段含义不同：

- `status=PERFORMED` 且 `actualCompilerFilter=speed-profile`：这次按有效 profile 执行了编译。用最后一条命令核对留下的产物。要区分具体来源，需逐组控制相邻 `.prof`、DM 和平台可读的嵌入条目。
- `status=PERFORMED` 且 `actualCompilerFilter=verify`：这次没有按 profile 编译。查文件名、格式、DEX 校验值和前述策略限制。若只有 AndroidX 规则，清掉 current 和 reference 后直接强制编译，得到 `verify` 并不奇怪。
- `status=SKIPPED`：这个目标没有重新编译。即使不带 `-v` 时显示 `Success`，也不能当成新产物的证据。失败或取消的样本同样不能算进成功组。

还要看 `extendedStatusFlags`。`EXTENDED_BAD_EXTERNAL_PROFILE` 表示处理外部 profile 时遇到了错误；跳过错误输入后，另一份有效 profile 仍可能让编译成功。

#### 第三道检查：构造无 AOT 编译基线

在 Android 17 r1 上，下面的命令可建立接近「新安装但未做 AOT」的对照组。不要把这个语义外推到所有提供 `--reset` 的旧版本。

```bash
adb shell pm compile --reset com.example.app
```

[`ArtManagerLocal.resetDexoptStatus()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/ArtManagerLocal.java#447) 先删除 dexopt 产物并清除 current/reference profile。外部 profile 留给后续 dexopt，这次不用。对 primary dex，系统请求 `verify`，按需重建产物；secondary dex 的产物删除后不重建。已有的云端编译产物（SDM 等）也可能被删掉。不要用重置后的结果反推商店安装现场，也要核对实际 filter。重置不会重建安装来源和应用数据。

若只想生成不含 AOT 代码的产物而不清 profile，可以使用下面的命令。

```bash
adb shell pm compile -m verify -f -v com.example.app
```

它与 `--reset` 的差别在于不负责清除 profile。所以实验记录里要写清使用了哪条命令，否则后续 `speed-profile` 可能读取到上一轮留下的本地 profile。


#### `ProfileVerifier` 与 Macrobenchmark 的适用范围


`ProfileVerifier` 是 AndroidX 提供的 profile 状态检查器，报告范围限于单个 App 的 profile 安装与编译状态。ART 用的是 Baseline Profile 还是 Cloud Profile，它判断不了；方法覆盖率与启动耗时也另有专门的测量要做。

Macrobenchmark 的 `CompilationMode.None` 与 `Partial` 用来评估 Baseline Profile 的可控收益，更适合在本地复现。官方文档把这类本地结果视为 profile 可用时的理想场景，并明确指出它不包含生产设备上的 Cloud Profile 影响。验证 Cloud Profile 时，我们需要 Play 安装来源、同版本样本分组和足够的观察周期；一次本地 `pm compile`，撑不起 Cloud Profile A/B 实验的结论。

#### 三组实验与观测字段

每组实验的起始状态和它要回答的问题见下表。

| 组别 | 建议状态 | 回答的问题 |
|---|---|---|
| 无 AOT 编译组 | Android 17 r1 上 `pm compile --reset` 后核对产物再测量 | 缺少 AOT 时的受控对照，不一定是最慢的一组 |
| 目标 profile 组 | 隔离输入，确认目标 `status=PERFORMED`、`actualCompilerFilter=speed-profile`，再查产物 | 该组编译条件相对无 AOT 组的差值 |
| 设备稳态组 | 固定版本运行代表性路径，在后台维护前后核对产物再测量 | 使用一段时间后的表现；仅凭维护窗口过去，不能断言本地规则已参与重编译 |

每组至少固定 APK/AAB、设备与系统 build（构建版本）、ART 模块版本、安装来源、账号与数据、网络条件、温度、启动脚本和启动类型。测量指标至少包含 TTID（首次显示时间）、TTFD（主要内容完整可用时间）、慢帧以及 P50/P90/P99（分别有 50%、90%、99% 样本不超过的耗时）。每条样本还要附上：

- 首次安装还是版本升级；
- base 与各 split 的 compiler filter/reason；
- 是否执行过 clear/reset/force compile；
- 是否处于后台 dexopt 之后；
- 是否清进程、清数据，以及是否清过文件页缓存。

“冷进程”与“冷文件页缓存”是两个条件。手动杀进程后，APK、DEX 和资源仍可能留在内核页缓存中；采用 Macrobenchmark 时应按前述固定版本的 COLD 协议记录清缓存结果。API 31+ 的平台页缓存清理入口不要求 root，所以记录 cache drop 时我们按实际走的入口区分，统一归为 root 操作会记错；线上启动分布还应覆盖真实缓存状态。


### 灰度发布中的 Profile 风险


遗漏常用路径可能损失启动收益，规则过宽又可能增加编译时间和产物体积。分批放量（灰度）阶段需要同时看启动、安装/升级与稳定性。

同一版本的运行时开关拿不掉已经打包的规则或生成的编译产物。Google Play 的正式发布通常不支持直接用不同 APK 做这种 A/B。可以用只改 profile 的小流量专项版本，在发布早期按安装来源、安装时间和可观测的编译状态分组。尽量固定代码、资源、服务端配置和用户入口。不同批次的用户和 Cloud Profile 可用性都可能不同，灰度差值不能直接当成随机对照的结果。

| 风险 | 触发条件 | 可能表现 | 核查方法 |
|---|---|---|---|
| profile 与当前 DEX 不匹配 | 复用旧版本产物、错误的 split、交付过程混入其他版本文件 | actual filter 退为 `verify`，Day-0 收益消失 | 检查版本、DEX checksum、文件名与 `-v` 结果 |
| 规则覆盖过窄 | 只录首页，遗漏登录态、deep link（直达特定页面的链接）、实验分支 | P50 改善，P90/P99 变化很小 | 按入口、账号状态和配置分组 |
| 规则覆盖过宽 | 把低频代码也纳入高频启动路径 | dex2oat 时间与产物体积增加 | 监控安装耗时、dex2oat CPU 时间和 artifact size（编译产物大小） |
| R8/代码变化 | 生成 profile 的产物与发布产物不一致 | profile 不匹配或有效规则减少 | 由匹配当前源码与工具链的受控生成变体采集，再对最终 release 重写、打包并检查规则 |
| 热修复或自定义 ClassLoader | 启动代码转移到动态 DEX | secondary DEX 上出现类加载、解释执行和 JIT | 在 Perfetto 系统时间线中定位 DEX 来源与 JIT slice（时间片段） |
| 动态特性模块 | on-demand（按需下载）split 尚未安装或没有对应 profile | 模块首次进入慢，base 启动正常 | 单独检查每个 split 的安装与 dexopt 状态 |

profile 不匹配通常表现为编译优化缺失，本身不会直接改变 App 代码语义。不过，若同一次发布还修改了 split、热修复、R8 混淆或安装器流程，类加载失败和初始化异常也可能一起出现，所以分批放量看板至少要并排展示：

- TTID、TTFD 与启动慢帧；
- 安装/升级完成到首次可交互的耗时；
- 崩溃率与 ANR 率；
- 有设备侧数据时，按 App 版本、渠道和 Android 版本统计 compiler filter；只有 `ProfileVerifier` 数据时单列其结果码，不换算成 filter；
- 安装失败与 profile mismatch 相关日志。

### 与 Baseline Profile 生成流程衔接

从采集到灰度，保留同一版本的构建和设备记录，出问题时才能对得上：

1. 用匹配当前源码的受控变体采集规则，由工具链按最终 release 重写打包，再用 Macrobenchmark 在接近 release 的构建上验证代表性场景。
2. 检查 APK/AAB 条目、安装来源和每个 APK 各自对应的 `.dm`。
3. 用 `pm art dump` 先记录当前 filter 和 reason；另做受控编译时，才用 `pm compile -v` 查执行结果和实际 filter。
4. 用 Perfetto 区分 JIT/类加载成本与业务初始化成本。
5. 沿用 [21.1 App 启动路径、监控与度量](01-app-startup-path-monitoring.md)的度量方式，分版本、渠道和设备监控 TTID/TTFD。

ART 编译原理可回看 1.5，冷/温/热启动路径可回看 8.2。若问题已经定位到数据库、网络、锁或 SDK 同步任务，我们就去治理对应任务，profile 规则到此为止，不再继续扩大。

### 厂商 ROM 编译策略差异

同一 APK 在不同设备上可能得到不同的编译结果。可变因素分三类：安装器是否交付 external metadata；系统 build、ART Mainline（可独立更新的 ART 系统模块）版本与 `pm.dexopt.<reason>`；dex2oat 并发数、允许使用的 CPU 核心集合、省电状态、温控和存储压力。

一轮跨 ROM 对比，我们应保存以下材料：

1. 设备 build fingerprint（唯一标识系统构建的字符串）、ART 模块版本、ABI 与安装来源；
2. 安装后立即读取的 per-APK filter/reason；
3. 同一自动化脚本采集的启动 trace。固定“启动三次”保证不了样本条件一致；
4. idle/charging 维护窗口前后的 filter/reason；
5. 设备温度、低电量与低存储状态；
6. ROM 的 `pm.dexopt` 与 `dex2oat` 系统属性快照。

厂商对维护窗口和资源策略的修改没有统一公开清单。缺少源码或厂商文档时，我们应把差异标成设备观测；单台设备的行为，写不成 Android 17 规范。

### 动态特性模块与 Play 分发

App Bundle 的每个安装单元都要单独检查。Base APK 已按 `speed-profile` 编译，说明不了 on-demand feature（按需下载的功能模块）的 split 已安装、具有匹配 metadata 或完成 dexopt——这几件事要逐一确认。

| 场景 | 需要检查的对象 | 典型信号 |
|---|---|---|
| 安装后打开首页 | base APK、主 ABI | 主进程启动阶段的 filter、JIT 与类加载 |
| 首次进入按需模块 | 新安装的 feature split | split 的 compiler filter、模块入口附近的 JIT 编译 |
| 升级后进入模块 | 新版本 base 与 split | 旧 metadata 是否失效、升级首进是否回退 |
| 热修复后进入模块 | secondary/dynamic DEX | 自定义 ClassLoader、secondary DEX 与 profile 偏离 |

`.dm` 按 APK 文件名匹配，所以验证日志也要按 base/split 和 ABI 拆分。Play 对 Cloud Profile 及 metadata 的交付策略可能变化；若没有当前 Play 文档或实际取得的安装产物，我们能确认的只有设备侧怎样消费文件，服务端到底交付了什么要另找依据。

### 排查手册


我们把一次完整排查整理成七步：

1. 固定 release 产物、设备 build、ART 模块和安装来源。
2. 检查 APK/AAB 中的 Baseline Profile；有外部 `.prof`/`.dm` 时，按 base/split 核对文件名与版本。
3. 安装后立即执行 `pm art dump`，记录每个 APK/ABI 的 filter 与 reason。
4. 在测试设备上停止应用、清本地 profile，按前述命令请求 `speed-profile`，逐项对照 `-v` 输出和编译后的 `dump`。
5. Android 17 r1 上用 `pm compile --reset` 建立无 AOT 编译组，与目标 profile 组、设备稳态组比较。
6. 在采集了 ART 跟踪事件的 Perfetto 记录中搜索 `JIT compiling`，按方法名和 DEX 路径对照类加载、文件缺页和主线程任务。
7. 分批放量数据按版本、渠道、Android 版本和设备分层，联合观察启动、安装/升级、崩溃与 ANR。

如果 Trace 显示业务初始化主要在等网络、锁或磁盘，就先处理这些等待。继续扩大规则未必能缩短启动时间，还可能增加编译和存储成本。

## 小结


回到开头的问题：如果只有 `assets/dexopt/baseline.prof`，首次启动前又没有其他可用输入，看到 `verify` 不足以说明打包失败。先确认谁能读到规则，再用设备上的实际产物判断 Baseline 或 Cloud Profile 是否有机会生效。Startup Profile 则查发布包里的 DEX 布局。最后固定其他条件，比对 TTID、可用的 TTFD、帧表现和功能结果。

## 参考资料

- [Baseline Profiles 概览](https://developer.android.com/topic/performance/baselineprofiles/overview)
- [创建 Baseline Profiles](https://developer.android.com/topic/performance/baselineprofiles/create-baselineprofile)
- [配置 Baseline Profile 生成](https://developer.android.com/topic/performance/baselineprofiles/configure-baselineprofiles)
- [调试 Baseline Profiles](https://developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles)
- [`ProfileVerifier` API](https://developer.android.com/reference/androidx/profileinstaller/ProfileVerifier)
- [`CompilationMode.Partial` API](https://developer.android.com/reference/kotlin/androidx/benchmark/macro/CompilationMode.Partial)
- [Startup Profile 与 DEX layout](https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations)
- [确认 Startup Profile 优化](https://developer.android.com/topic/performance/baselineprofiles/confirm-startup-profiles)
- [AOSP Android 17 `profman`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/profman/profman.cc)
- [AOSP Android 17 `dex2oat`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/dex2oat/dex2oat.cc)

- [Macrobenchmark 测量 Baseline Profile](https://developer.android.com/topic/performance/baselineprofiles/measure-baselineprofile) · [1.5.0 核心源码](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar) · [1.5.0 测试规则源码](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro-junit4/1.5.0/benchmark-macro-junit4-1.5.0-sources.jar)
- [ProfileVerifier.CompilationStatus](https://developer.android.com/reference/androidx/profileinstaller/ProfileVerifier.CompilationStatus) · [App startup time](https://developer.android.com/topic/performance/vitals/launch-time)
- [Manually create and measure Baseline Profiles](https://developer.android.com/topic/performance/baselineprofiles/manually-create-measure)
- [Configure ART](https://source.android.com/docs/core/runtime/configure)
- [ART Service configuration](https://source.android.com/docs/core/runtime/configure/art-service)
- [`DexMetadataHelper.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/dex/DexMetadataHelper.java)
- [ART Service `DexMetadataHelper.java`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/DexMetadataHelper.java)
- [`PackageManager.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/pm/PackageManager.java)
- [`Dexopter.java`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/Dexopter.java)
- [`PrimaryDexopter.java`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/PrimaryDexopter.java)
- [`PrimaryDexUtils.java`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/PrimaryDexUtils.java)
- [`ArtShellCommand.java`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/ArtShellCommand.java)
- [`DumpHelper.java`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/DumpHelper.java#203) · [`DexoptResult.java`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libartservice/service/java/com/android/server/art/model/DexoptResult.java#371)
- [`JitCompiler::CompileMethod()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/compiler/jit/jit_compiler.cc#255)
- [历史参考: Android 13 及更早链路] `frameworks/native/cmds/installd/dexopt.cpp`
