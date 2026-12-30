---
title: 应用体积分析与优化：DEX、Native SO 与资源
chapter: '25.10'
section: '25.10'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
tags:
  - dex
  - r8
  - d8
  - apk-size
  - code-shrinking
  - baseline-profile
  - multidex
  - native
related_chapters:
- '21.4'
- '1.4'
- '25.11'
- '1.7'
- '4.5'
confidence: high
last_verified: '2026-12-28'
last_source_verified_at: '2026-12-28'
last_verified_against: 'AOSP android-17.0.0_r1: ART DEX, libcore, bionic, NativeLibraryHelper, package ABI, libunwindstack, androidfw, AAPT2 and Soong; android17-6.18-2026-06_r6 mmap and filemap. Android Developers: AGP 9.3, R8, profiles, bundle delivery, native symbols, 16 KB pages, Android 17 DCL and resource compatibility. Local sample APK and ELF checks: Build Tools 35.0.0, Command-Line Tools 19.0, NDK 22.1.7171670.'
last_idle_audit_at: '2026-10-20T10:39:06+08:00'
sources:
- type: official
  path: Dalvik executable format (source.android.com/docs/core/runtime/dex-format)
- type: official
  path: Enable app optimization with R8 (developer.android.com/topic/performance/app-optimization/enable-app-optimization)
- type: official
  path: R8 Configuration Analyzer (developer.android.com/topic/performance/app-optimization/r8-configuration-analyzer)
- type: official
  path: https://github.com/android/skills/tree/3b770596f1a15865d5203713b4b1c936c0a8c318/performance/r8-analyzer
- type: official
  path: https://developer.android.com/reference/androidx/annotation/Keep
- type: official
  path: https://developer.android.com/tools/bundletool
- type: official
  path: https://developer.android.com/about/versions/11/behavior-changes-11#compressed-resource-file
- type: official
  path: https://developer.android.com/guide/topics/manifest/application-element#extractNativeLibs
- type: official
  path: https://developer.android.com/guide/playcore/feature-delivery/on-demand
- type: official
  path: https://developer.android.com/ndk/guides/middleware-vendors
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/com_android_internal_content_NativeLibraryHelper.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/tools/aapt2/cmd/Optimize.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/tools/aapt2/cmd/Diff.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/tools/aapt2/format/binary/TableFlattener.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/tools/aapt2/optimize/Obfuscator.cpp
- type: official
  path: Add keep rules / Troubleshoot R8 rules (developer.android.com/topic/performance/app-optimization)
- type: official
  path: D8 command reference (developer.android.com/tools/d8)
- type: official
  path: Multidex guide (developer.android.com/build/multidex)
- type: official
  path: Startup Profile DEX layout and Baseline Profile debug docs (developer.android.com/topic/performance)
- type: reference
  path: StandardDexFile / DexFile / DexPathList @ android-17.0.0_r1
- type: official
  path: https://developer.android.com/topic/performance/app-optimization/full-mode
- type: official
  path: https://developer.android.com/topic/performance/app-optimization/global-options
- type: official
  path: https://developer.android.com/build/releases/agp-9-3-0-release-notes
- type: official
  path: '[Android ABIs](https://developer.android.com/ndk/guides/abis)'
- type: official
  path: '[Android App Bundle format](https://developer.android.com/guide/app-bundle/app-bundle-format)'
- type: official
  path: '[Google Play 64-bit requirement](https://developer.android.com/google/play/requirements/64-bit)'
- type: official
  path: '[Control symbol visibility](https://developer.android.com/ndk/guides/symbol-visibility)'
- type: official
  path: '[JNI tips](https://developer.android.com/ndk/guides/jni-tips)'
- type: official
  path: '[C++ library support](https://developer.android.com/ndk/guides/cpp-support)'
- type: official
  path: '[JniLibsPackaging API](https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/dsl/JniLibsPackaging)'
- type: official
  path: '[Include native symbols](https://developer.android.com/build/include-native-symbols)'
- type: official
  path: '[Support 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)'
- type: official
  path: '[Android 17 behavior changes](https://developer.android.com/about/versions/17/behavior-changes-17)'
- type: official
  path: '[Android 14 behavior changes](https://developer.android.com/about/versions/14/behavior-changes-14)'
- type: official
  path: '[Dynamic Code Loading security](https://developer.android.com/privacy-and-security/risks/dynamic-code-loading)'
- type: reference
  path: '[Clang command guide](https://clang.llvm.org/docs/CommandGuide/clang.html)'
- type: aosp
  path: '[AOSP linker_phdr.cpp @ Android 17](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker_phdr.cpp)'
- type: aosp
  path: '[AOSP linker.cpp @ Android 17](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker.cpp)'
- type: kernel
  path: '[Android Common Kernel mm/mmap.c @ android17-6.18-2026-06_r6](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/mmap.c)'
- type: official
  path: https://developer.android.com/tools/aapt2
- type: official
  path: https://developer.android.com/tools/apkanalyzer
- type: official
  path: https://developer.android.com/topic/performance/app-optimization/enable-app-optimization
- type: official
  path: https://developer.android.com/topic/performance/app-optimization/customize-which-resources-to-keep
- type: official
  path: https://developer.android.com/build/releases/gradle-plugin-api-updates
- type: official
  path: https://developer.android.com/topic/performance/reduce-apk-size
- type: official
  path: https://developer.android.com/studio/write/tool-attributes
- type: official
  path: https://developer.android.com/develop/ui/views/graphics/reduce-image-sizes
- type: official
  path: https://developer.android.com/guide/app-bundle/app-bundle-format
- type: official
  path: https://developer.android.com/guide/app-bundle/configure-base
- type: official
  path: https://developer.android.com/guide/playcore/asset-delivery
- type: official
  path: https://developer.android.com/guide/topics/resources/font-resource
- type: official
  path: https://developer.android.com/develop/ui/compose/text/fonts#variable-fonts
- type: official
  path: https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/dsl/ApplicationAndroidResources
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/androidfw/include/androidfw/ResourceTypes.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/androidfw/AssetManager2.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/tools/aapt2/ResourceTable.cpp
- type: official
  path: https://developer.android.com/tools/apksigner
- type: official
  path: https://developer.android.com/tools/retrace
- type: official
  path: https://developer.android.com/guide/topics/media/media-formats#image-formats
- type: aosp
  path: https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/ElfInterfaceArm.cpp
- type: reference
  path: https://github.com/ARM-software/abi-aa/blob/main/ehabi32/ehabi32.rst
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/pm/PackageAbiHelperImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/content/NativeLibraryHelper.java
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/android-17.0.0_r1/java/aapt2.go
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/android-17.0.0_r1/java/dex.go
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/android-17.0.0_r1/java/app.go
- type: article
  path: 技术文章/source/juejin-android/2026-08-30-76760926-超好用R8ConfigurationAn.md
- type: article
  path: 技术文章/source/juejin-android/2026-09-04-76760926-R8 Configuration Analyzer，优化 App 大小和内存.md
last_body_apply_at: '2026-09-04T07:15:57+08:00'
last_draft_polish_at: 2026-08-15 17:19:02+08:00
last_deep_review_at: 2026-07-31
last_review_finalize_at: '2026-12-28T12:37:31+08:00'
last_rework_at: '2026-12-28T09:40:00+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch12-apk-network/01-apk-size.md
- src/part5-app/ch25-power-size/06-apk-analysis.md
- src/part5-app/ch25-power-size/07-r8-resource-optimization.md
- src/part5-app/ch25-power-size/17-dex-size-optimization.md
- src/part5-app/ch25-power-size/18-native-so-size-optimization.md
- src/part5-app/ch25-power-size/19-resource-file-size-optimization.md
- src/part5-app/ch25-power-size/12-dex-native-resource-size.md
---

# 应用体积分析与优化：DEX（Dalvik Executable，Dalvik 可执行格式）、Native（本地代码） SO 与资源

同一个应用可以只交付一个完整 APK，也可以把部分 DEX、Native SO 和资源放进 feature split（功能拆分包）。如果把某个功能改成按需下载，首装包可能变小了，用户用到这个功能时还得下载剩下的内容。我们算的是哪一次下载？

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。Android 版本决定设备能加载什么，AGP、NDK 和 R8 的版本决定构建时有哪些选项。下面分别标出适用条件。

## 先统一制品与体积口径

两版应用摆在一起，我们先固定设备配置，把每一版实际交付的 APK 列全。Google Play 会把原生库按 CPU 架构拆进配置 APK（configuration APK），这时只盯着基础 APK，这部分下载量就漏掉了。列全之后，再分别记录三组数字：下载了多少字节、安装后占了多少空间、运行时映射了哪些页。这几项可能朝不同方向变化，先弄清变的是哪一项，再决定删哪个目录。

### APK（包括 universal APK）的 ZIP 结构与平台约束

先看单 APK 渠道。Gradle 可以把多个 ABI 的原生库打进一个 universal APK，也可以按 ABI 分别构建 per-ABI APK，两者在兼容设备上都能单独安装。配置 APK 则是另一类：它随基础 APK 或功能 APK 一起安装。

这些 APK 都用 ZIP 组织文件。看目录时，我们除了看文件放在哪，还要看 Android 在安装和加载时怎么处理每一类条目：

- `classes*.dex` 保存字节码。单个 DEX 的 `method_ids`（方法引用 ID 表）最多有 65,536 个条目。使用 multidex（在一个 APK 中放置多个 DEX）后，整个应用的方法引用总数可以超过这个上限；
- `resources.arsc` 与 `res/` 组成编译资源，`assets/` 保存按原始文件接口读取的内容。asset 是否仍被使用，静态缩减器仅凭业务代码难以判断，要靠运行时引用验证；
- `lib/<abi>/` 保存各 ABI（应用二进制接口）的 ELF 库。条目是否压缩会同时影响下载字节、安装期提取和直接映射条件。

这里还有一条硬性约束：在 Android 11 及以上系统上，`targetSdk >= 30` 的应用要让 `resources.arsc` 保持不压缩，并且数据起点按 4 字节对齐；压缩了或没对齐，APK 都会被系统[拒绝安装](https://developer.android.com/about/versions/11/behavior-changes-11#compressed-resource-file)。这条约束和原生库的页对齐是两件事，要分开检查。

V1/JAR 签名会在 `META-INF/` 生成清单与签名文件，V2/V3 签名位于 APK Signing Block（APK 签名块），V4 还使用独立的 `.idsig` 文件。所以要判断制品采用了哪几种签名，`META-INF/` 之外还要看 APK Signing Block 和 `.idsig` 文件。

把条目改为不压缩，APK 文件可能变大，但安装时也可能省下一份提取副本。能否直接映射还要看对齐等条件。

### 四种体积数字的口径

| 口径 | 回答的问题 | 常见误读 |
|---|---|---|
| 上传制品 | APK 或 AAB（Android App Bundle）本身多大 | 把 AAB 大小当作任意设备的下载量 |
| 设备交付集合 | 固定 ABI、语言、密度、SDK 与模块后，设备会获得哪些 split APK（拆分包） | 用 universal APK 代表 Play 的设备专用交付 |
| 安装占用 | 已安装 APK、提取的原生库、ART 编译产物、应用数据与缓存共占多少 | 认为下载量和安装占用一定等量减少 |
| 运行时映射 | DEX、SO、资源的文件页、私有脏页和共享页如何进入进程 | 用磁盘文件大小直接推导 PSS（按共享比例分摊的物理内存） |

换到 Google Play 渠道，上传的 AAB 会被 Play 拆成基础 APK、按 ABI、语言或密度划分的配置 APK，以及承载动态功能的 Dynamic Feature APK（动态功能模块包）。所以比较两版的下载量时，除了固定设备规格（device spec），还要固定模块集合：两版都取首装包，或者都取装完按需功能后的全部 APK，数字才有可比性。

<!-- gracker-diagram: a283-01-four-size-boundaries -->
![同一应用的四种体积，要按上传、交付、安装、运行分别统计再比较](../../assets/diagrams/ch25/a283-01-four-size-boundaries.png)

图：如果原生库从基础 APK 移到配置 APK，基础 APK 会变小。设备下载量有没有减少，要把这两个包一起算进去。

### 先做整包归因，再进入专项

进入专项之前，我们先用 [APK Analyzer](https://developer.android.com/studio/debug/apk-analyzer) 做一次整包归因：它可以查看 APK/AAB 的文件构成、DEX 包结构、资源和编译后的 manifest（应用清单），也能比较两版制品。界面里有两个尺寸，它们回答的是不同的问题：

- **Raw File Size** 表示条目在当前 APK 中占多少字节。对压缩条目，看的是压缩后的大小；对未压缩条目，看的是原文件大小；
- **Download Size** 是工具对 Google Play 压缩传输大小的估算。比较两版时，用同一设备规格生成 APK 集，再对照 Play Console 的下载大小估算。设备实际传输了多少字节，以流量记录为准。

归因结果出来后，我们按增长的目录选接下来的路径：`classes*.dex` 看依赖、生成代码和 R8；`resources.arsc`、`res/` 与 `assets/` 看引用图、替代资源和素材；`lib/<abi>/` 看 ABI、符号、链接与页对齐。

还有一类变量容易漏掉：签名、压缩、加固和渠道重签也会改变产物。所以基线与候选要用同一发布变体（release variant）、构建工具、签名流程和设备规格；每次只改一类变量，再重新生成 release（发布）制品，收益才能归到具体机制。

后文依次进入 DEX、Native SO 与资源三类专项；App Bundle 与按需分发的完整机制见 [25.11 App Bundle 与按需分发](11-app-bundle-delivery.md)。

## 字节码、依赖与 Profile 交付

如果 `classes*.dex` 变大了，先看所有 DEX 的总字节数。只看 `classes.dex`，容易把启动类移入主 DEX 造成的变化算成新增代码。

### 先确定 DEX 的优化对象

DEX 保存类定义、字节码和相关数据。安装和运行时，ART（Android Runtime，Android 运行时）还可能在设备上生成其他文件：`.vdex` 保存验证及相关 DEX 数据，`.odex`/`.oat` 保存编译结果，`.art` 则是 App Image（把预初始化类和对象状态映射进内存的镜像）。这些文件占用的设备存储和从商店下载的 DEX 字节分开算。

做 DEX 优化时，“方法数”“DEX 个数”这类数字很容易把人带偏：用户感知到的是下载、安装、启动和运行时内存，我们手里操作的却是另一组产物指标。两边的对应关系如下：

| 指标 | 回答的问题 | 不能单独证明什么 |
|---|---|---|
| APK/AAB 中 DEX 的原始字节数 | Java/Kotlin 代码在发布产物中占多大空间 | 用户经 Play 下载的字节数 |
| APK 的 DEX 压缩后字节数 | 当前 APK 文件中 DEX 的 ZIP 贡献 | App Bundle 针对某台设备的交付大小 |
| 单个 DEX 的方法/字段引用数 | 是否逼近索引上限，增长来自哪些包 | 代码实际占用的字节数 |
| `classes.dex` 的启动代码覆盖 | 启动路径是否集中在首个 DEX | 整体 DEX 是否足够小 |
| 设备上的 `.vdex`、`.odex`、`.art` | 安装后验证、编译和 App Image 成本 | 商店下载大小 |

平台版本和 AGP 版本是两条独立的轴：升级 `targetSdk` 之后 DEX 是否变小，要另外测量；工具链升级之后，发布产物的回归测试也仍要照跑。

一个可执行的目标通常写成三组预算：

- 交付预算：指定设备配置下，基础 APK、安装时功能 APK 以及它们各自的配置 APK 的总下载量；
- 代码预算：各模块 DEX 原始字节数、压缩字节数、引用数和增量归属；
- 性能预算：启动路径是否落在主 DEX、首帧显示时间（TTID）、完全显示时间（TTFD）、类加载、缺页与安装后编译成本。缺页时，进程还没有可用的页表映射；如果文件页已经在页缓存里，就不一定需要从存储设备读取。

方法引用下降而 DEX 变大，或者 DEX 变小而启动变慢，这两种情况都可能发生。所以 CI 要同时保存体积与启动结果，避免拿一个间接指标去替代用户结果。

### DEX 文件里哪些内容占空间

优化对象定住之后，我们再往下看一层：标准 DEX 由 header 文件头、若干 ID 标识符表、类定义和 data section 数据区组成。平台的 [`StandardDexFile`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libdexfile/dex/standard_dex_file.h) 与官方 [DEX format](https://source.android.com/docs/core/runtime/dex-format) 给出了字段布局。

#### 固定宽度的索引区

DEX 040 及更早格式的文件头是 112 字节，DEX 041 文件头是 120 字节。主要索引项的单项大小如下：

| 区域 | 单项大小 | 保存的内容 |
|---|---:|---|
| `string_ids` | 4 字节 | 指向 `string_data_item` 的偏移 |
| `type_ids` | 4 字节 | 指向类型描述符字符串的索引 |
| `proto_ids` | 12 字节 | 方法原型的短描述、返回类型与参数列表 |
| `field_ids` | 8 字节 | 声明类、字段类型与字段名 |
| `method_ids` | 8 字节 | 声明类、方法原型与方法名 |
| `class_defs` | 32 字节 | 类、父类、接口、注解、类数据和静态值入口 |

索引区增长常由依赖、生成代码和宽泛的 keep 规则（R8 保留规则）推动：一个方法哪怕方法体很短，也可能在 method、type、proto 和 string 等多处增加数据。跨 DEX 拆分时，每个逻辑 DEX 拥有自己的索引表，常用类型（type）与字符串可能在不同文件重复出现。

#### 变长的数据区

数据区包含以下主要项目：

- `string_data_item`：MUTF-8（Modified UTF-8，以 UTF-16 代码单元为基础的变体编码）字符串与 UTF-16 长度；
- `type_list`：接口列表和方法参数类型；
- `annotation_*`、`encoded_array_item`：注解、静态值和其他编码值；
- `class_data_item`：字段、方法及其访问标志，以 ULEB128（无符号小端 Base-128 变长编码）保存索引差值；
- `code_item`：寄存器数量、传入参数占用的字数（`ins_size`）、调用其他方法所需的参数空间（`outs_size`）、异常处理区间与 16 位指令单元。方法的返回类型记在 `proto_ids` 里；
- `debug_info_item`：源码行号、参数名和局部变量事件。

大型业务的 DEX 体积通常由 `code_item`、字符串、注解和类数据共同决定，所以我们除了统计“定义方法数”，还要看方法体大小、长字符串、泛型/注解数据和重复索引这几项。

#### `method_ids` 的 64K 上限

单个 DEX 的 `method_ids` 最多有 65,536 个条目，计数范围包含应用代码、依赖和该 DEX 引用的 Android/Java 平台方法；它数的是引用，要和源代码里声明的方法数量分开看。`field_ids` 也使用 16 位索引，并有同级上限。

APK Analyzer 同时显示 Defined Methods（定义的方法）与 Referenced Methods（引用的方法），我们要把两者分开看：

- Defined Methods 只统计这个 DEX 定义的方法；
- Referenced Methods 统计该 DEX 的方法 ID 表，决定是否触发方法引用上限；
- 一个定义在其他 DEX 或平台中的方法，仍可能占当前 DEX 的引用条目。

启用 multidex 后，构建工具把代码分到多个 DEX，每个 DEX 仍要满足引用上限。旧版 Dalvik 还要处理次级 DEX 的安装和加载问题。

哪个 DEX 快到上限了？我们在 APK Analyzer 里逐个查看 Referenced Methods。要比较两版的体积，就分别统计每一版所有 DEX 解压后有多大、在 APK 里占多少字节。即使两版的引用数相同，方法体、字符串和调试信息占用的空间也可能相差很大。

### 从源码到发布 DEX 的构建路径

我们用这张图区分 D8、R8、打包和 ART 的职责：

构建路径分为启用 R8 的发布优化分支和 D8 分支，最终 DEX 进入发布打包；设备侧 ART 辅助产物另外生成。

<!-- gracker-diagram: a283-03-source-r8-d8-and-art-products -->
![R8 与 D8 是构建分支，ART 产物在设备侧生成](../../assets/diagrams/ch25/a283-03-source-r8-d8-and-art-products.png)

图：开启裁剪的 `release` 构建由 R8 直接生成 DEX。D8 负责其他转换或合并路径，设备上生成的 ART 编译产物不计入商店下载量。

启用代码裁剪的 `release` 构建由 R8 完成整程序分析、代码改写、重命名和 DEX 生成；未启用裁剪的构建、增量中间产物和部分 DEX 合并路径则使用 D8。R8 自己就能直接生成 DEX，“R8 输出 `.class`，再由 D8 固定转换一次”这条老路在当前发布流程里已经不走了。

至于 AGP，它负责编排 desugaring（把较新的 Java/Kotlin 字节码特性转换为目标 Android 版本可执行的形式）、依赖输入、默认规则、资源处理、性能配置文件（profile）改写和打包。应用项目通常交给 AGP 编排即可；独立调用 D8/R8 更适合复现实验和工具开发。

### R8 的三类体积优化

R8 能做三类与 DEX 大小直接相关的工作：

1. code shrinking（代码裁剪）：从入口与 keep 规则出发构建可达图，也就是沿引用关系得到存活代码集合，再删除不可达类、字段和方法；
2. optimization（代码优化）：内联、常量传播、类合并、枚举优化、去虚化和其他代码改写。去虚化是把目标可确定的虚调用改成更直接的调用；
3. obfuscation/minification（混淆与名称压缩）：缩短类、包、字段和方法名，减少字符串与描述符占用。

R8 Full Mode（全模式）会采用更积极的整程序分析假设，自 AGP 8.0 起已经是默认模式。旧项目里如果还留着 `android.enableR8.fullMode=false`，我们删掉这个兼容开关就恢复了 Full Mode；早期文档里的 `android.enableR8.fullMode=true` 现在也用不着再加。

#### 发布构建配置

这份 Kotlin DSL 适用于仍在使用 legacy（旧版） build type DSL（构建类型配置语法）的项目，用来启用发布代码与资源优化：

```kotlin
android {
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile(
                    "proguard-android-optimize.txt",
                ),
                "proguard-rules.pro",
            )
        }
    }
}
```

AGP 9.0 起，`getDefaultProguardFile()` 不再支持带有 `-dontoptimize` 的 `proguard-android.txt`。沿用上面的写法时，改用 `proguard-android-optimize.txt`。AGP 9.3 仍支持这套配置，也可以改用后面资源缩减一节的 `optimization` 配置块。

优化开关只决定 R8 是否有机会工作。如果应用规则或消费端规则保留了大部分代码——consumer rules 指库随 AAR（Android 库包）交给应用合并的规则——那么开关即使打开了，R8 能动的范围也有限，预期收益会大打折扣。

#### Keep 规则的四个维度

一条裸 `-keep` 会同时阻止 shrinking、obfuscation 和 optimization，`allowshrinking`、`allowobfuscation`、`allowoptimization` 则用于放开对应能力。设计规则时，我们先回答四个问题：

1. 反射、JNI（Java Native Interface，Java/Kotlin 与原生代码相互调用的接口）、序列化、WebView bridge（JavaScript 与应用代码之间的桥接对象）或框架回调会访问哪些类或成员？
2. 运行时依赖的是存在性、名称、签名、注解，还是可见性？
3. 类自身是否已有静态引用，只需保护动态访问的成员？
4. 这项约束应放在应用规则中，还是由库的消费端规则随 AAR 提供？

有个容易漏掉的迁移问题：AGP 9.0 起，在默认的 Full Mode 和 `android.r8.strictFullModeForKeepRules=true` 下，`-keep class com.example.Model` 只保留类本身。反射还要调用无参构造器时，要[显式列出成员](https://developer.android.com/topic/performance/app-optimization/add-keep-rules)，例如 `-keep class com.example.Model { void <init>(); }`。

拿 WebView bridge 做例子：它已由静态代码创建，下面这条规则只保留其中带注解的方法，同时允许 R8 优化方法体：

```proguard
-keepclassmembers,allowoptimization class com.example.web.AppBridge {
    @android.webkit.JavascriptInterface public <methods>;
}
```

这条规则的保留范围只到 AppBridge 里带注解的方法，业务包里其余代码的裁剪和改名仍由其他规则与可达关系决定。如果 JavaScript 还通过字符串查找 bridge 类名，类名本身也要单独保护；所以规则范围应由调用协议决定。

这类包级规则适合作为短期止崩手段，长期留在发布配置里就要付出体积代价：

```proguard
-keep class com.example.** { *; }
```

这条规则禁止 R8 裁剪、改名或优化匹配的类和成员。要缩小规则范围，我们先补齐反射、序列化、JNI、动态加载和关键业务路径的测试。

比如，原生代码通过 JNI 按名称和签名查找 Java/Kotlin 的回调方法时，R8 看不到这处引用。改完规则，要用发布包触发回调，确认原生代码还能找到并调用这个方法。只测启动，可能连这段代码都没跑到。

#### `@Keep` 的适用范围

应用自己的代码里，如果只有一个回调方法会被反射访问，可以把 `@Keep` 标在这个方法上，不必为了修一次崩溃就保留整个类。清理注解前，先找到动态调用点，确认哪些名字和签名必须保留。

对外发布的 SDK 要换个做法。[AndroidX `Keep` 文档](https://developer.android.com/reference/androidx/annotation/Keep) 明确要求不要在库代码中使用这个注解，否则宿主即使没用到库，也可能删不掉相应代码。库作者应随 AAR 提供精确的消费端规则，必要时用 `-if` 限定生效条件。

排查时我们看应用最终合并的配置。依赖带来的包级 `-keep` 仍可能匹配大量代码，但从 AGP 9.0 起，应用会过滤库消费端规则里的 `-dontobfuscate` 等全局选项。库作者不要把全局开关写进消费端规则。

#### 找出是谁保留了代码

这些临时诊断规则用于输出合并配置，并追踪一个意外存活类到入口或 keep 规则的路径：

```proguard
-printconfiguration build/reports/r8/configuration.txt

-whyareyoukeeping class com.example.large.UnexpectedRoot
```

`-whyareyoukeeping` 只给出一条最短保留路径。删掉这条路径后，类还在，就再查一次，看看还有哪个入口能到达它。这个选项会拖慢构建，只在本地诊断时使用，不要提交。再对照 AGP 产物和 APK Analyzer：

- `configuration.txt`：应用、默认规则、各模块和依赖消费端规则的合并结果；
- `seeds.txt`：被配置阻止删除的节点；
- `usage.txt`：R8 删除的类、字段和方法；
- `mapping.txt`：原始符号到发布符号的映射，以及行号、内联等 Retrace（混淆堆栈还原）元数据。

要查某个 SDK 在发布包里占了多少空间，先看 R8 处理后还有哪些类留在 DEX 里，再用 `-whyareyoukeeping` 查保留原因。源码目录大小、AAR/JAR 文件大小和发布 DEX 贡献要分开记。

#### R8 Configuration Analyzer

升级依赖后，哪些规则让更多代码没法裁剪？[R8 Configuration Analyzer](https://developer.android.com/topic/performance/app-optimization/r8-configuration-analyzer) 会分析发布变体合并后的配置。Shrinking、Optimization 和 Obfuscation 三项分数分别表示允许 R8 裁剪、优化和改名的类、字段与方法的比例。如果前两项下降，第三项基本没变，我们就先查哪些规则阻止了删除、内联或类合并。到底多了多少字节，还得比较发布包。

分析器文档要求 AGP 9.3.0 及以上或 R8 9.3.7-dev 及以上。[R8 优化指南](https://developer.android.com/topic/performance/app-optimization/enable-app-optimization) 还注明，AGP 9.3.0-alpha05 预览版已提供分析器。只升级 R8 不会给旧版 AGP 增加独立任务。

使用 AGP 9.3.0 及以上版本时，调规则可以跳过 APK/AAB 打包。以启用了 R8 的 `app` 模块和 `release` 变体为例：

```bash
./gradlew :app:analyzeReleaseR8Config
```

独立任务的报告在 `app/build/reports/r8/r8-config-analyzer-release.html`。完整 R8 发布构建默认写到模块的 `build/outputs/mapping/release/configanalyzer.html`。如果找不到后者，检查是否设置了 `android.experimental.r8.enableR8ConfigurationAnalyzer=false`。

AGP 9.2 及更早版本没有这个独立任务。可以按官方示例临时换用兼容的 R8，先创建输出目录，再给启用 R8 的完整发布构建传 `-Dcom.android.tools.r8.dumpkeepradiushtmltodirectory=<output_directory>`，生成 HTML。另一项属性 `-Dcom.android.tools.r8.dumpkeepradiustodirectory=<output_directory>` 导出的是 [protobuf 数据](https://github.com/android/skills/blob/3b770596f1a15865d5203713b4b1c936c0a8c318/performance/r8-analyzer/references/full-build-config-analyzer.md)。两种示例所用的 R8 版本不同，分析结束后恢复原工具链，再比较发布包。

看 HTML 时，打开 **Keep Rule Analysis**，按受限的类、字段和方法数量找影响范围大的规则，再看来源。优先改应用自己的规则。遇到第三方库的规则，带着命中明细找库作者确认；不要把 AGP 的平台默认规则当作冗余规则删掉。

要批量分析影响范围（Blast Radius），可以参照 [Google 的解析代码](https://github.com/android/skills/blob/3b770596f1a15865d5203713b4b1c936c0a8c318/performance/r8-analyzer/scripts/analyze.py#L442-L522)。`keep_rule_blast_radius_table` 中每条规则的 `blast_radius` 分别列出 `class_blast_radius`、`field_blast_radius` 和 `method_blast_radius`。反过来，从 `kept_class_info_table`、`kept_field_info_table` 或 `kept_method_info_table` 的 `kept_by` 可以查到规则 ID，再查约束、文件和 Maven 坐标。一个方法可能命中多条规则，各行数量之间就可能有重叠，直接相加会高估可删除的方法数。

比如 `-keep class com.example.model.** { *; }` 已经覆盖了单独保留 `com.example.model.User` 的窄规则。报告把后者列为 subsumed rule，删掉它也不会放开前者的限制。我们要查的是：除 `User` 外，谁还会被 `Class.forName()`、`getDeclaredField()`、JNI、序列化、注解扫描或 WebView bridge 访问？服务端下发的类名和动态加载路径也要算进去。

确认窄规则覆盖实际调用后，再收窄包级规则。重新生成报告，对照 `configuration.txt`、`seeds.txt`、`usage.txt` 和发布 APK，用发布包跑到对应的动态入口，分批发布并跟踪崩溃。如果工具链暂时不支持分析器，仍可用这些文件、APK Analyzer 和 `-whyareyoukeeping` 排查保留原因；三项分数则以分析器的输出为准。

### 依赖与生成代码：先看发布贡献

keep 规则收口之后，剩下的增长往往来自依赖本身和生成代码。DEX 增长的常见来源包括：

- 新增 SDK 带入大量传递依赖；
- 库通过反射、`ServiceLoader`、JNI 或消费端规则保留宽泛代码；
- 依赖注入（DI）、路由、序列化、数据库和 Compose 编译生成代码增加；
- 多个功能各自引入功能重叠的工具库；
- 仅使用大型库的一小部分 API，但内部入口把多数实现变成可达；
- core library desugaring（核心库兼容转换）为较低 `minSdk` 提供新版 Java API 的兼容实现。

R8 能删除不可达代码，但有几处例外：

- 反射字符串、原生代码回调和外部配置不在普通静态调用图中；
- 库的消费端规则可能保护实现细节；
- 资源、应用清单（manifest）、JNI 注册和序列化协议可能成为入口；
- 一个小入口可能静态引用完整实现树；
- 多模块重复声明依赖，最终是否重复进入发布 DEX，取决于构建变体的解析和打包——variant 指构建类型与产品配置组合出的具体产物版本；

所以依赖治理我们以相同发布构建变体的产物差异为依据，源码行数、Maven 包大小或调试 APK 只能作为线索。

### D8 选项的适用范围

#### `--release`

独立 D8 的 `--release` 会减少调试信息，并在存在主 DEX 类清单（main dex list）时尝试把更多类填入主 DEX；整程序代码裁剪、重命名和高级优化属于 R8 的职责范围。

AGP 已经按构建变体选好了 D8/R8 模式，我们在应用发布构建里用不着再额外执行一次 `d8 --release`；对 R8 输出再做一次第三方 DEX 重写，还可能破坏性能配置文件、布局和 Retrace 映射。

#### `--min-api`

`--min-api` 描述输出需要兼容的最低平台。较高 `minSdk` 可能减少部分字节码或核心库兼容代码，也可能让工具使用较新的指令或库 API，但 `minSdk` 本身是产品兼容决策，要和可以随手调高的压缩级别分开对待。

DEX 版本和体积之间同样没有固定的对应关系，每个版本带来的是新的格式能力：

- DEX 037 增加默认接口方法支持；
- DEX 038/039 增加新的字节码和 method handle/type（方法句柄/方法类型）能力，用来描述可动态调用的方法目标和签名；
- DEX 040 扩展 SimpleName（标识符简单名称）的允许字符范围；
- DEX 041 引入可容纳多个逻辑 DEX、共享后续数据的容器格式。

具体输出由 D8/R8、`minSdk`、启用特性和工具支持共同决定；修改文件魔数（magic）、强制私有试验开关或对 DEX 做二次拼接，这些手段应当排除在应用体积优化方案之外。

#### DexArchive 与逐类 DEX

DexArchive 是增量构建中保存中间 DEX 结果的形式：`--intermediate`、`--file-per-class` 和 AGP 的增量 DEX 编译服务于构建缓存与增量速度。中间目录里大量逐类小 DEX 会在完整构建中合并，它们的总大小或文件数属于构建中间态，所以我们看发布指标时，只看合并后的最终产物。

如果 CI 只想提高构建速度，就去分析 Gradle 任务、缓存命中和 D8 合并；如果目标是用户下载大小，就只检查签名、优化后的 APK/AAB 或设备专用 APK 集。

### 调试信息与可追溯性

#### `LineNumberTable` 与 `debug_info_item`

`LineNumberTable`、`LocalVariableTable` 是输入 `.class` 文件的 JVM（Java Virtual Machine，Java 虚拟机）属性；经过 D8/R8 转成 DEX 后，行号、参数名和局部变量事件改存放在 `debug_info_item` 里。所以把 APK 里的 DEX 描述成“包含大量 LineNumberTable”，是把两种格式混在一起了。

D8 `--release` 会移除调试所需的大部分信息，但保留生成异常堆栈所需的部分。R8 还能对行号和内联调用做编码，并把还原信息写进 `mapping.txt`。检查发布包时，拿一条混淆栈实际还原，看看能否定位到源文件和行号。

体积和可诊断性可以这样分工：

- 发布 DEX 不保留局部变量调试体验；
- 发布构建保留必要的行号映射能力；
- 每次发布归档完全匹配该二进制的 `mapping.txt`；
- Play、Crashlytics 或内部崩溃平台绑定 `versionCode`、构建变体、映射文件标识和符号文件；
- 本地使用同版本 Retrace 验证一条混淆栈。

这条命令使用发布构建的符号映射文件还原一份堆栈：

```bash
"$ANDROID_HOME/cmdline-tools/latest/bin/retrace" \
  app/build/outputs/mapping/release/mapping.txt \
  trace.txt
```

`mapping.txt` 会被后续构建覆盖，CI 要在发布时复制到只增不改的发布制品仓库。映射文件必须来自同一次 R8 编译；使用相邻提交或同一 `versionName` 的另一构建变体都可能得到错误结果。

### Kotlin 元数据与编译器版本

Kotlin 编译器会把可空性、扩展函数、协程签名等语言信息写进 `@kotlin.Metadata`。对普通的 Kotlin 调用来说，运行时并不需要它；读取它的是 `kotlin.reflect`、按 Kotlin 声明结构扫描的框架和部分序列化工具。

R8 Full Mode 会依据存活代码与 keep 约束处理注解和元数据。只有当产品在运行时走了 Kotlin 反射等元数据读取路径，我们才按当前官方指导保留所需的 `RuntimeVisibleAnnotations` 与 `kotlin.Metadata`，并为被反射的类或成员添加精确规则和测试。其余情况下，“项目使用 Kotlin”这个理由本身就撑不起一条覆盖所有类的 keep 规则。

Kotlin 元数据大小只是 Kotlin 代码体积的一部分。数据类生成成员、默认参数桥接、协程状态机、lambda（匿名函数）、Compose 和代码生成都可能贡献 DEX；R8 后的发布结果才是比较对象。

#### Inline 与编译器版本

Kotlin `inline` 会在调用点展开函数体，可能减少 lambda 对象和调用，也可能因调用点很多而增加输入字节码。R8 还会做自己的内联与去重，所以比较发布 DEX 时我们直接看 R8 后的结果，源代码里的 `inline` 数量只能当线索。

K2 是新版 Kotlin 编译器前端。K2 或其他 Kotlin 编译器版本可能改变生成字节码、元数据与 R8 可优化性，所以迁移评估时我们要固定 AGP、R8、Kotlin、JDK、依赖锁文件和构建变体。对发布 DEX、构建时间、启动与功能测试做成组比较，免得把“升级 K2 固定节省多少”写成长期结论。

### 字符串、资源 ID 与注解

看完依赖，我们再回到 DEX 内部，看三类容易占空间的内容：字符串、资源 ID 引用和注解。DEX 的 `string_ids` 会引用类/方法/字段名称、类型描述符、源码字符串、注解值及其他常量。同一逻辑 DEX 内的相同字符串可以复用，跨传统 DEX 文件仍可能重复。

R8 缩短和重打包符号后，类名、包名、字段名与方法名字符串会变短。AGP 9.1 起应用构建默认启用 class repackaging（类重打包，把类移动到更短的包路径）；旧工具链可由 R8 配置控制。反射、序列化和 JNI 若依赖原始名称，必须提供精确规则。

`R.string.title` 在 DEX 中主要表现为资源 ID 的字段/整数引用；字符串内容保存在 `resources.arsc` 或资源拆分 APK 中。把 UI 文案从代码字面量迁到资源，可改善本地化与复用，但 DEX 与资源表的总变化需要用 APK/AAB 测量。

决定保留的是 R8 规则、工具默认规则或运行时可达关系；`@StringRes`、`@DrawableRes` 这类类型提示注解服务于静态检查，要让它们影响 R8，得靠显式写出的规则。`@Keep` 有专门的消费端规则语义，所以两类注解我们要分开对待。

常量折叠能做的同样有限：

- `const val` 和可证明的常量表达式可能在编译/R8 阶段内联；
- 反射访问字段名会限制删除或改名；
- 公共 API、库使用方和独立编译会限制整程序优化；
- 资源 ID 在非 `final` 场景、动态特性模块（Dynamic Feature）或共享资源中不一定成为编译期常量。

### Multidex 的正确性、体积与启动

#### Android 5.0/API 21 以后已原生支持 multidex

Android 5.0 / API 21 起，ART 原生加载 APK 中的 `classes.dex`、`classes2.dex` 等文件；本文覆盖的 Android 10—17 设备因此省掉了 `androidx.multidex` 安装器，也省掉了为类可见性维护的旧版主 DEX 类清单（legacy main dex list）。

`minSdk <= 20` 的应用仍要处理旧版 multidex：

- `MultiDex.install()` 完成前只能可靠访问主 DEX 中的类；
- 应用清单组件、Application、启动依赖及其直接依赖需要进入主 DEX；
- 主 DEX 类清单过大可能再次碰到 64K；
- 自动依赖追踪可能漏掉反射和 JNI 调用。在旧版设备上，别通过它们调用 `MultiDex.install()`，也别在安装完成前用它们访问次级 DEX 中的类。

这套历史约束只属于 `minSdk <= 20` 的旧方案，`minSdk >= 21` 的应用无需套用。

#### DEX 个数与启动耗时的关系

多个 DEX 会增加文件头、索引、对齐和重复表项等结构成本，ART 也需要打开对应的 DEX/OAT 元数据。启动开销仍取决于：

- 启动路径触达多少类和方法；
- 这些代码在 DEX 中的布局与局部性；
- Baseline/Startup Profile 是否匹配当前二进制；
- 是否已有可用的 VDEX/OAT/App Image；
- 存储速度、缺页、类验证和类初始化工作；
- R8 是否把无用代码从启动路径和安装包中删除。

我们把 `classes3.dex` 合回 `classes2.dex` 之后，启动是否变快要看测量结果；为了减少文件数而添加 keep、禁用优化或打乱 Startup Profile 布局，结果可能更差。

平台源码支持多 DEX 和 DEX 容器读取，但没有向应用承诺“多 DEX 按某种并行度加载”。调优要落在可验证的目标上：启动关键类位置、Perfetto 跟踪和基准测试；内部线程模型只当实现细节看。

#### 主 DEX 与 Startup Profile

Baseline Profile（基准配置文件）列出启动和高频操作涉及的类与方法，供 ART 在设备上选择验证与编译内容。Startup Profile（启动配置文件）只关注启动路径。构建时，R8 据此调整 DEX 内和 DEX 间的布局，尽量把启动代码放到 `classes.dex`，减少跨页和跨 DEX 访问的机会。实际少访问了多少页，要看启动跟踪。

它与旧版主 DEX 类清单的目标不同：

- 旧版主 DEX 类清单保证 Dalvik 安装器加载次级 DEX 前的类可见性；
- Startup Profile 优化现代 ART 的启动代码局部性；
- Baseline Profile 供 ART 在安装或设备空闲期选择验证与 AOT 编译内容；
- Startup Profile 不在 APK 中形成一个独立 `startup.prof` 文件。

先确认发布构建启用了 R8。DEX 布局优化从 AGP 8.1 起可用，8.1 和 8.2 需在应用模块的 `baselineProfile {}` 中设置 `dexLayoutOptimization = true`，8.3 起默认开启。AGP 8.8 及以上可在 AAB 的 `r8.json` 里查 `dexFiles` 下的 `"startup": true`。这个标记说明布局规则已应用。具体哪些类进了 `classes.dex`，用 APK Analyzer 查；启动收益用 Macrobenchmark（宏基准测试）和 Perfetto 系统跟踪验证。

Startup Profile 可能改变各 DEX 的字节分布，只比较 `classes.dex` 大小容易看偏，所以我们要同时记录 DEX 总量、首个 DEX 大小、启动类覆盖和 TTID/TTFD。

### Baseline Profile、`.art` 与 `.oat` 的体积成本

Baseline Profile 会作为发布材料随应用分发，ART 或安装基础设施用它选择验证、AOT 编译和 App Image 内容。安装后可能产生 `.vdex`、`.odex`/`.oat` 与 `.art`，它们占设备存储，是 APK 内 DEX 字节之外的另一笔开销。

因此我们要准备两份报告：

- 分发报告：APK/AAB、设备专用 APK 集、配置文件元数据和 DEX 大小；
- 安装报告：`pm path` 对应 APK、`/data/app` 产物、ART 编译状态和应用数据占用。

扩大 Baseline Profile 可能增加配置文件与设备侧编译产物，也可能改善启动和高频路径，所以两者我们要用“下载字节 + 安装字节 + 性能”一起评估，再决定配置文件的去留。

对 R8 输出做字节级后处理，风险很高：类名、方法签名、DEX 校验和（checksum）、配置文件规则、符号映射和签名互相对应，修改 DEX 之后即使还能安装，配置文件覆盖与 Retrace 仍可能失效。

<!-- gracker-diagram: a283-08-startup-profile-versus-baseline-profile -->
![Startup Profile 改布局，Baseline Profile 指导编译](../../assets/diagrams/ch25/a283-08-startup-profile-versus-baseline-profile.png)

图：启动优化看 TTID、TTFD、类加载和缺页。DEX 布局调整和体积压缩要分开测。

### 动态特性模块的交付时机

Dynamic Feature Module（动态特性模块）可以把非安装时功能的代码与资源放入功能拆分 APK——feature split——从而减少基础模块的初次下载和主安装 DEX；用户获取全部功能后，总代码量只是分次到达。

拆分前需要确认：

- 基础模块对动态特性模块保持零依赖。共享接口和安装时必需实现应位于基础模块或合适的公共模块；
- 安装时模块（install-time feature）仍会进入首次安装集合；
- 按需模块（on-demand feature）首次使用会产生下载、安装、失败重试和版本一致性成本；
- 各动态特性模块的依赖与消费端规则仍需审计；
- 入口 Activity、Provider、序列化模型和导航协议要在动态特性模块未安装时安全处理。

所以我们判断要不要模块化，看的是交付时机和依赖方向；只为了减少基础模块 DEX 数字而拆模块，可能只是把复杂度转移到了下载状态处理与跨模块接口上。

### 建立可复现的测量流程

#### 固定同一份发布条件

我们每次对比至少固定：

1. AGP、R8、Kotlin、JDK 与 Gradle 版本；
2. 发布构建变体、`minSdk`、产品配置（flavor）和资源配置；
3. 依赖锁文件、消费端规则与生成代码输入；
4. 签名配置、Baseline/Startup Profile 与构建开关；
5. 对比产物来自执行 `clean` 后可重复的 CI 构建；
6. 设备配置，或 `device-spec.json`。这个 JSON 描述设备的 SDK 版本、ABI、屏幕密度和语言等交付条件。

调试 APK、未签名 universal APK（包含多种设备配置的通用 APK）与 Play 设备专用 APK，三者的大小定义不同，应分别画趋势线。

#### 用 APK Analyzer 检查 DEX

这些命令用于列出 DEX、统计每个 DEX 的方法引用、观察包级字节贡献，并对比两个 APK：

```bash
apkanalyzer dex list app-release.apk
apkanalyzer dex references app-release.apk
apkanalyzer dex packages \
  --defined-only \
  --proguard-mappings app/build/outputs/mapping/release/mapping.txt \
  app-release.apk
apkanalyzer apk compare \
  --different-only \
  --files-only \
  previous-release.apk \
  app-release.apk
```

`dex packages` 输出的是树。父包已经包含子包的贡献，把每行的字节数相加会重复计数。先比较同一层级的包，再沿增长最大的分支往下查；加载同一次构建的 `mapping.txt` 可还原原始符号。实际文件增量用 `apk compare` 核对。命令输出应连同工具版本保存。

这些命令分别读取 APK 文件大小和估算下载大小：

```bash
apkanalyzer -h apk file-size app-release.apk
apkanalyzer -h apk download-size app-release.apk
```

`--human-readable` 是全局选项，因此放在 `apk file-size` 之前。估算值适合本地回归，Play 实际交付仍要按设备 APK 集核对。

#### 用 bundletool 检查 App Bundle 交付

APK Set 是扩展名为 `.apks` 的归档，可以包含面向多种设备配置的 APK。下面只为 `pixel-android17.json` 描述的设备生成一组 APK，再估算首次安装下载量。示例省略签名参数，`bundletool` 会尝试用调试密钥签名。对比发布包时，记得固定签名配置。

```bash
bundletool build-apks \
  --bundle=app-release.aab \
  --output=app-release.apks \
  --device-spec=pixel-android17.json

bundletool get-size total \
  --apks=app-release.apks \
  --device-spec=pixel-android17.json
```

`get-size total` 默认估算首次下载时安装的模块及匹配配置 APK 的压缩传输大小。评估按需功能时，用 `--modules` 指定要比较的模块集合。工具还会计入它们依赖的模块，并忽略独立 APK（standalone APK）。别把结果当成某个按需模块单独的增量，也别拿 `.apks` 归档的文件大小代替下载量。

#### CI 门禁应该保存什么

我们建议对每个发布构建变体保存：

| 制品/指标 | 用途 |
|---|---|
| APK/AAB 与 SHA-256 | 让分析结果对应唯一二进制 |
| APK 文件/估算下载大小 | 整包趋势 |
| 固定设备和模块的 `get-size total` 估算值 | 主要设备族的交付趋势 |
| 每个 DEX 的原始/压缩字节 | 代码体积定位 |
| 每个 DEX 的方法引用数 | 索引风险 |
| `mapping`、`usage`、`seeds`、`configuration` | R8 归因与崩溃还原 |
| `r8.json` 与配置文件 | Startup Profile 是否生效 |
| 增长最大的包 | 把增量分配给模块/依赖负责人 |
| 宏基准测试结果 | 防止用启动性能换体积 |

门禁可以同时设置绝对预算和相对增量预算。阈值按产品的历史波动、发布节奏和下载目标来定。生成代码、配置文件或依赖升级也会改变包大小，超出预算时要先查清增量来源。

超过预算时，代码变更说明要写清增长来源、用户价值、可替代方案和后续削减项；DEX 字节为什么增长，要写明白，“方法数增加不多”这样的句子回答不了这个问题。

### 一次完整的回归排查

如果发布 APK 中的 DEX 变大了，我们按下面的顺序查：

1. 用 `apk compare` 确认增长位于 DEX，排除资源、原生库与签名差异；
2. 用 `dex packages --defined-only` 找出增长最大的包；
3. 对照依赖锁文件、生成代码目录与 R8 工具版本；
4. 检查 `configuration.txt` 是否出现新的全局选项或包级 keep 规则；
5. 对意外存活的根节点使用 `-whyareyoukeeping`；
6. 缩小 keep 规则、替换依赖或调整反射协议后重新生成完整发布产物；
7. 运行反射、JNI、序列化、WebView bridge、动态特性模块和冷启动测试；
8. 用同一设备规格比较下载量，并用同一设备集执行启动基准测试；
9. 归档二进制、报告与符号映射文件。

如果增量来自新功能必需的代码，就把这部分成本记到对应模块。要判断收窄 keep 规则能省多少，保持功能不变，只改这条规则，重新构建后比较全部 DEX 的字节数。

### DEX 相关的平台源码

ART 的 [`standard_dex_file.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libdexfile/dex/standard_dex_file.cc) 识别 DEX 035、037、038、039、040 与 041；官方 DEX 格式文档把 041 容器格式标为实验性支持，应用的生产代码仍应使用稳定格式。[`dex_file.h`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libdexfile/dex/dex_file.h) 定义了 v41 容器与文件头的划分以及传统 DEX 访问结构。

运行时能读取这些 DEX 版本，只说明兼容范围；应用默认输出哪个版本，仍由当前 D8/R8 与 AGP 选择，公开工具配置优先于 ART 读取器的能力上限。

Android Framework 的 [`DexPathList.java`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/dalvik/src/main/java/dalvik/system/DexPathList.java) 管理类加载器（class loader）的 DEX 元素和原生库元素。至于“DEX 越少越快”或“并行加载 N 个 DEX”，这份源码里没有任何对应的性能契约。

设备上的 dexopt（DEX 验证和编译优化）会生成自己的编译产物，这部分和下载的 DEX 字节分开算。要减少下载的 DEX 字节，仍要查依赖、R8 配置、D8/R8 输出和 App Bundle 交付集合。

DEX 这条线的结论都落在应用与工具链层面，与内核专有机制、特定 Linux 内核源码标签无关。`.dex`、`.vdex`、`.oat` 和 `.art` 的读取最终依赖文件映射与页面缓存；应用侧体积策略的前提全在上面的构建与交付环节，具体的内核调节器或文件系统实现不在前提之列。

### 常见错误

#### 把 64K 写成“应用最多 64K 个方法”

限制作用于单个 DEX 的方法引用表。multidex 允许应用总引用数超过 64K，每个文件仍要满足上限。

#### 用调试 APK 评估发布体积

调试产物的优化、调试信息、性能配置文件、签名和依赖配置可能与发布产物不同。体积决策只使用可发布的构建变体。

#### 为了体积删除所有行号

R8 可把行号和内联映射保存在 `mapping.txt`，发布 DEX 不需要保留完整局部变量调试信息。删除 CI 归档的 `mapping.txt` 不会缩小用户下载的 APK，却会让我们失去还原该版本混淆栈的依据。

#### 用包级 keep 修复一个反射崩溃

宽泛规则会保护大量无关代码。应识别运行时读取的是类、成员、名称、签名还是注解，再只保护协议所需部分。

#### 把 `@StringRes` 当作 keep

资源类型注解用于静态检查，不自动保护类或字段。排查时看清单入口、`@Keep`、合并后的规则和可达图。启用协同资源缩减后，代码和资源一起分析，别再等着从配置里找旧流程由 AAPT 生成的保留规则。

#### 手工调用 D8 再压一次 R8 输出

二次处理可能改变 DEX 校验和、布局、性能配置文件对应关系和堆栈符号映射。发布构建由 AGP 统一生成，定制工具只在完整验证流程支持时采用。

#### 只追求单 DEX

单 DEX 这个数字本身和包大小、启动快慢都挂不上钩。Android 5.0 / API 21 起已经原生支持 multidex，本文覆盖的 Android 10—17 设备更应测量启动代码布局、R8 删除的代码量和配置文件覆盖。

#### 把 Startup Profile 当成体积压缩

Startup Profile 调整布局，目标是启动局部性。它可能改变各 DEX 分布，DEX 总量是否变化要看构建结果。

#### 把动态特性模块当成总量删除

按需模块能减少首次交付，用户安装该功能后仍会获得对应代码。基础模块、安装时模块与按需模块三种数字要分开报告。

### DEX 部分的延伸阅读与源码位置

- [25.11 App Bundle 与按需分发](11-app-bundle-delivery.md)：基础模块、动态特性模块与设备专用 APK。
- [21.4 Baseline、Startup 与 Cloud Profile 编译优化](../ch21-startup/04-baseline-startup-cloud-profile.md)：主 DEX 布局、配置文件生成与启动验证。
- [1.4 Java 类加载与 ART Boot Image](../../part1-fundamentals/ch01-architecture/04-class-loading-art-boot-image.md)：`.art`、`.oat`、`.vdex` 以及它们和平台启动的关系。

一手资料：

- [Dalvik executable format](https://source.android.com/docs/core/runtime/dex-format)：DEX 文件头、ID 表、数据项与 v41 容器。
- [Enable app optimization with R8](https://developer.android.com/topic/performance/app-optimization/enable-app-optimization)：R8、Full Mode 与 AGP 版本行为。
- [Use R8 in full mode](https://developer.android.com/topic/performance/app-optimization/full-mode)：属性保留、Kotlin Metadata 与反射。
- [Add global options](https://developer.android.com/topic/performance/app-optimization/global-options)：`LineNumberTable`、`SourceFile` 和运行时注解属性。
- [AGP 9.3.0 release notes](https://developer.android.com/build/releases/agp-9-3-0-release-notes)：AGP 9.3 稳定版与新优化 DSL。
- [R8 Configuration Analyzer](https://developer.android.com/topic/performance/app-optimization/r8-configuration-analyzer)：最低 R8/AGP 版本、Gradle 任务与报告字段。
- [Add keep rules](https://developer.android.com/topic/performance/app-optimization/add-keep-rules)：keep 选项、修饰符与 Kotlin 名称。
- [Troubleshoot R8 rules](https://developer.android.com/topic/performance/app-optimization/troubleshooting-rules)：`-whyareyoukeeping` 与保留路径。
- [APK Analyzer](https://developer.android.com/studio/debug/apk-analyzer)：DEX 定义/引用、符号映射、删除清单与 APK 对比。
- [`apkanalyzer` command reference](https://developer.android.com/tools/apkanalyzer)：命令行语法与 DEX 子命令。
- [D8 command reference](https://developer.android.com/tools/d8)：release、min-api、main dex 与增量模式。
- [Multidex guide](https://developer.android.com/build/multidex)：64K 引用限制、旧版兼容与 ART 原生 multidex。
- [Startup Profile DEX layout](https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations)：启动代码布局和主 DEX。
- [Debug Baseline/Startup Profiles](https://developer.android.com/topic/performance/baselineprofiles/debug-baseline-profiles)：`r8.json` 与 DEX 检查。
- [`bundletool`](https://developer.android.com/tools/bundletool)：设备专用 APK Set 与下载大小估算。
- [`StandardDexFile` @ Android 17](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libdexfile/dex/standard_dex_file.cc)：ART 支持的 DEX 魔数与版本。
- [`DexFile` @ Android 17](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/libdexfile/dex/dex_file.h)：DEX 文件头、容器与数据访问方式。

### DEX 相关的平台与工具链版本

| 版本 | 与 DEX 体积和布局相关的边界 |
|---|---|
| Android 5.0（API 21） | ART 原生支持 APK 内多个 DEX；`minSdk >= 21` 不需要旧版 multidex 库 |
| Android 7（API 24） | DEX 037 支持默认接口方法相关能力 |
| Android 8（API 26） | DEX 038 增加 `invoke-polymorphic`、`invoke-custom` 指令和方法句柄数据 |
| Android 9（API 28） | DEX 039 增加 `const-method-handle` 和 `const-method-type` 指令 |
| Android 10（API 29） | DEX 040 读取器支持扩展标识符简单名称；应用输出仍由工具选择 |
| AGP 8.0 | R8 Full Mode 成为默认 |
| AGP 8.3 | DEX layout optimization（DEX 布局优化）默认启用，Startup Profile 可驱动主 DEX 布局 |
| AGP 8.6 | 默认平台规则开始保留 `LineNumberTable`；`SourceFile` 自 AGP 8.2 起已默认保留，发布仍需归档 `mapping.txt` |
| AGP 8.8 | AAB 内 `r8.json` 可用于检查 Startup Profile DEX 标记 |
| AGP 9.1 | 应用构建默认启用类重打包，进一步压缩 DEX 中的名称与描述符 |
| AGP 9.3 | 新 `optimization {}` DSL 同时启用代码与资源优化，并提供独立的 R8 Configuration Analyzer 任务 |
| Android 17（API 37） | `StandardDexFile` 识别 035、037、038、039、040、041，跳过 036；041 容器格式不用于生产代码 |

表里的 Android 和 AGP 版本没有一一对应关系。比较发布包时，记录项目实际使用的 AGP/R8 组合。

## ABI、符号、链接与 ELF 段

DEX 那条线处理的是 Java/Kotlin 代码和依赖；轮到 Native 库，我们还要按 ABI、调试符号、链接方式和页对齐来分析。

Native 库是应用随包交付、由 C/C++ 等语言编译出的 `.so` 共享库。它的优化常被简化成“做一次 `strip`，再删一个 ABI”两步：`strip` 从发布二进制中移除不再需要的普通符号和调试信息，ABI 则约定指令集、调用方式和数据布局。

只做这两步，我们会漏掉三类成本：ELF（Executable and Linkable Format，可执行与可链接格式）里仍存活的代码和数据、同一份库在不同交付配置中的副本，以及安装后由动态链接器（dynamic linker）映射的页面与重定位。同样，只看仓库里 `.so` 文件的大小，很容易把上传包、用户下载、安装占用和运行时内存混在一起，所以这一节我们先把这几个数字拆开。

### Native 库的四种体积数字

同一个 `libcodec.so` 至少有四个数字值得我们记录：

| 口径 | 回答的问题 | 常见误读 |
|---|---|---|
| 未经 `strip` 的 ELF 文件大小 | 编译、链接和 DWARF 调试格式的数据一共生成多少字节 | 直接当作用户下载量 |
| 经过 `strip` 的 ELF 文件大小 | 发布库自身保留多少代码、数据和动态链接元数据 | 忽略 ZIP 压缩与对齐 |
| APK/APKS 中的压缩或存储大小 | 指定交付产物中该 ABI 的贡献；APKS 是 `bundletool` 生成的 APK 集合归档 | 把包含多种 ABI 的 fat APK 或 AAB（Android App Bundle）总量当作单设备下载量 |
| 设备映射与安装占用 | 动态链接器映射、RELRO（重定位后只读保护）、匿名脏页和安装副本占多少 | 用磁盘字节推导 PSS（Proportional Set Size，按共享比例分摊后的物理内存） |

还要把 ABI 与模块维度带上。AAB 同时包含 `arm64-v8a`、`armeabi-v7a` 和 `x86_64` 时，上传制品里就有多份机器码；Google Play 生成按 ABI 划分的配置 APK 之后，一台设备通常只拿到匹配自己的那一种。universal APK 则可能把几份库一起发给用户。

体积目标可拆成三组预算：

- 交付预算：代表设备配置下，基础模块与安装时特性模块（install-time feature）的 Native 下载字节；
- 二进制预算：每个 ABI、模块和 `.so` 经过 `strip` 后的文件大小，以及主要节区（section）增量；
- 运行预算：加载耗时、重定位数、文件页、匿名脏页、PSS 和 Native 崩溃可还原率。

三组结果一起保存，团队才判断得出某次“缩小”有没有把代价转移到安装空间、启动时间或故障定位。

### ELF 中哪些字节会进入发布库

ELF 有两套描述同一文件的视图：

- program header（程序头）描述 `PT_LOAD`、`PT_DYNAMIC`、`PT_GNU_RELRO`（Relocation Read-Only，完成重定位后把相关内存改为只读）等运行时段（segment），Android 动态链接器按它们预留地址、映射文件和设置权限；
- section header（节区头）描述 `.text`、`.rodata`、`.data`、`.bss`、符号表、字符串表、重定位和调试信息，链接与分析工具主要使用它们。

节区与段没有一一对应关系：一个可执行 `PT_LOAD` 段往往同时装着 `.text` 和相邻只读内容，多个节区也可能进入同一个段。我们分析发布体积时，用节区做归因，用程序头解释加载、权限和页对齐。

#### 常见节区的体积含义

下表按节区列出它的主要内容，以及它在文件和内存里各自的表现。

| 节区 | 主要内容 | 文件与内存边界 |
|---|---|---|
| `.text` | AArch64/Thumb/x86 指令 | 占文件字节，通常映射为只读可执行 |
| `.rodata` | 常量表、字符串、查表数据、部分运行时类型信息（RTTI）与虚函数表（vtable） | 占文件字节，通常只读映射 |
| `.data` | 有非零初值的可写全局数据 | 同时占文件和进程私有可写页 |
| `.bss` | 零初始化全局数据，类型为 `SHT_NOBITS` | 占虚拟地址空间，实际驻留量取决于访问情况，不携带同等文件内容 |
| `.dynsym` / `.dynstr` | 动态链接所需的可见符号与名称 | 发布库仍可能需要，不能按普通调试表删除 |
| `.symtab` / `.strtab` | 完整静态符号与名称 | 动态链接器通常不依赖，发布版本可分离 |
| `.rela.*` / `.relr.dyn` | 动态重定位记录 | 影响文件大小和加载工作 |
| `.eh_frame*` | C++ 异常、栈展开（unwind）与回溯元数据 | 删除前要核对异常和回溯需求 |
| `.debug_*` | DWARF 调试信息格式保存的文件、行号、类型和变量信息 | 应进入独立符号制品，不应留在发布 APK |

`.bss` 是我们最容易读错的一项：`llvm-size` 报出的 BSS 数值可能很大，APK 文件里却没有多出同样多的字节，它提示的是零初始化内存的规模。反过来，`.rodata` 里的大模型常量、查表数据或内嵌证书会直接扩大 ELF 和交付产物。

#### 用 NDK 工具检查结构

我们用下面的命令同时查看节区、段、动态依赖、导出符号和 GNU build ID。build ID 是链接器写入 ELF 的内容标识，符号服务器用它把线上地址匹配到同一次构建的符号文件：

```bash
NDK_TOOLCHAIN="$ANDROID_NDK_HOME/toolchains/llvm/prebuilt/darwin-x86_64/bin"
SO_PATH="lib/arm64-v8a/libapp.so"  # 从实际交付的 APK 解出，按库名和 ABI 替换

"$NDK_TOOLCHAIN/llvm-readelf" -W -S "$SO_PATH"
"$NDK_TOOLCHAIN/llvm-readelf" -W -l "$SO_PATH"
"$NDK_TOOLCHAIN/llvm-readelf" -W -d "$SO_PATH"
"$NDK_TOOLCHAIN/llvm-nm" -D --defined-only --size-sort "$SO_PATH"
"$NDK_TOOLCHAIN/llvm-readelf" -n "$SO_PATH"
```

按主机选择 `darwin-x86_64`、`linux-x86_64` 或 `windows-x86_64`。`-S` 列节区，`-l` 看 LOAD 段和对齐，`-d` 查 `DT_NEEDED` 依赖。`llvm-nm -D` 查看动态符号表，加上 `--defined-only` 才排除未定义的导入符号。用 build ID 配对发布库和符号文件；要核对两个文件的字节是否相同，再比较文件摘要。

下面的命令用于按节区统计文件贡献：

```bash
"$NDK_TOOLCHAIN/llvm-size" -A -d "$SO_PATH"
```

`llvm-size` 适合做版本对比；至于模板实例、内联函数或某个静态归档库（archive，`.a` 文件）为什么进入最终库，要到 linker map——记录输入目标文件与最终地址、尺寸对应关系的链接映射文件——里找答案。需要源码级 DWARF 归因时，应分析 `strip` 前制品。

### Strip：发布库与符号制品分开管理

AGP 默认会对发布版 Native 库执行 `strip`，移除完整符号表与调试信息。我们的目标是生成两份互相对应的制品：

1. `strip` 后 `.so` 进入 APK/AAB；
2. `strip` 前 ELF 或 Native 调试符号包（`native-debug-symbols.zip`）进入受控符号库。

下面的图展示发布二进制与符号文件的分流：

同一次链接产物分为应用交付的 stripped ELF 与离线诊断的符号制品，按 ABI、版本和 Build ID 关联。

<!-- gracker-diagram: a283-11-same-link-release-and-symbol-artifact -->
![同一次链接产物，分开交付库与离线符号](../../assets/diagrams/ch25/a283-11-same-link-release-and-symbol-artifact.png)

图：对 ELF 执行 `llvm-strip --strip-all` 后，动态链接需要的符号仍在。离线还原崩溃时，用 build ID 配对，不要只看文件名。

符号制品和发布 `.so` 要来自同一次链接。即使源码提交、`versionName` 与 ABI 相同，重新链接也可能改变地址布局和 build ID，导致线上地址还原错误。

#### `SYMBOL_TABLE` 与 `FULL`

从 AGP 4.1 起，可以在应用的发布变体里配置 Native 调试符号级别：

```kotlin
android {
    buildTypes {
        release {
            ndk {
                debugSymbolLevel = "FULL"
            }
        }
    }
}
```

`SYMBOL_TABLE` 能还原函数名，`FULL` 还可还原源文件和行号。构建 AAB 时，符号文件可以随 AAB 上传到 Play，不会因此装进用户的 APK。构建 APK 时，AGP 单独生成 `app/build/outputs/native-debug-symbols/<variant>/native-debug-symbols.zip`，需要手动上传。Play 对这个文件的[大小限制为 1.6 GB](https://developer.android.com/build/include-native-symbols#agp-4-1)，超限可以改用 `SYMBOL_TABLE`，本地仍归档完整符号。

如果第三方库只有函数地址，打开 Gradle 的 `--info` 日志，查 `native debug metadata has already been stripped`。供应商交付前已经移除的信息，应用改成 `FULL` 也补不回来，要向供应商索取匹配的符号文件。

#### `--strip-debug` 与 `--strip-all`

这两个名字先按各自的实际语义摆清楚：

- `--strip-debug` 移除 DWARF 等调试节区，仍可能留下 `.symtab`；
- `--strip-all` 会进一步移除不需要的普通符号，但必须保留动态装载、重定位和 ABI 所需的数据；
- `.dynsym`、`.dynstr`、版本信息和必要重定位属于可运行 ELF 的一部分；
- `packaging.jniLibs.keepDebugSymbols` 会阻止匹配库被 `strip`，只适合有明确发布协议的特殊库，拿它当全局诊断开关长期留在发布构建里并不合适。

如果构建系统绕开 AGP，我们可以用 NDK 随附的 `llvm-objcopy --only-keep-debug` 和 `llvm-strip` 建立分离流程。这时要验证调试文件关联信息（debug link）、build ID、签名输入和崩溃平台格式；`.so` 的替换放在签名之前，已签名的 APK 保持原样。

#### 栈回溯还依赖 unwind 数据

完整 DWARF 不需要进入 APK，运行时 unwind（栈展开）元数据却可能影响：

- C++ 异常传播；
- tombstone（Android 系统生成的 Native 崩溃记录）、`libunwindstack` 与采样分析器（profiler）的回溯；
- 崩溃时从 PC（program counter，程序计数器）逐帧恢复调用链；
- 手写汇编和省略帧指针（frame pointer）的函数。

删除 `.eh_frame`、`.ARM.exidx`（32 位 ARM 的异常展开索引）或紧凑栈展开（compact unwind）相关节区之前，我们先用发布构建制造一次受控 Native 崩溃，确认 tombstone 帧、离线符号化和 profiler 都能工作，再评估体积收益。平台的 [`ElfInterfaceArm`](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/ElfInterfaceArm.cpp) 基于 `ElfInterface32` 读取 `PT_ARM_EXIDX`；`.ARM.exidx` 的节区命名由 [Arm EHABI](https://github.com/ARM-software/abi-aa/blob/main/ehabi32/ehabi32.rst) 定义。

### ABI：构建集合与单设备交付要分开

NDK 支持 `armeabi-v7a`、`arm64-v8a`、`x86` 和 `x86_64`。我们判断应用是否保留某个 ABI，依据是设备、渠道、模拟器/ChromeOS、三方 SDK 和产品支持政策；缺少来源的“arm64 覆盖率”撑不起删除兼容性的决定。

#### `abiFilters` 改变支持范围

下面的配置只构建并打包 `arm64-v8a`：

```kotlin
android {
    defaultConfig {
        ndk {
            abiFilters += listOf("arm64-v8a")
        }
    }
}
```

原先打包了多个 ABI 时，这样能缩小 universal APK 和 AAB，但只能运行其他 ABI 的设备就失去了对应实现。Google Play 的 64 位要求按发布版本检查：提供 32 位 ARM 或 x86 库时，还要提供对应的 `arm64-v8a` 或 `x86_64` 库。完全不向 Android 9 及以上设备分发的 APK 或 AAB 除外。它不要求应用支持所有 ABI。

#### AAB 按 ABI 拆分（split）

AAB 把模块内的 `lib/<abi>/` 交给 Play 生成配置 APK。交付时，设备只下载匹配其 ABI 的 Native 配置；AAB 本身仍保存所有声明支持的 ABI，CI 应分别报告：

- AAB 上传体积；
- universal APK 体积；
- arm64、ARMv7 与 x86_64 代表设备的 APK Set 下载体积；
- 每个 ABI 中同名库的 `strip` 后大小。

普通 APK 渠道拿不到 Play 的服务端 ABI 拆分，这时我们可以为每个 ABI 分别构建 APK。多个 APK 的 `versionCode`、签名、升级兼容和渠道选择要由发布系统管理；`abiFilters` 的职责止步于构建侧打包。

#### 安装期如何选择 ABI

`android-17.0.0_r1` 的 [`PackageAbiHelperImpl.derivePackageAbi()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/pm/PackageAbiHelperImpl.java) 会读取包的 `multiArch` 标志、设备支持的 ABI 顺序和覆盖参数，再决定走哪条路径。APK 同时带有两种位宽的库，光凭这一点还断定不了清单有没有设置 `android:multiArch="true"`，要以清单本身为准。

- 需要提取时，`NativeLibraryHelper.copyNativeBinariesForSupportedAbi()` 先用 `findSupportedAbi()` 找到候选列表里最靠前的匹配项。普通安装再创建目录并复制，增量安装另有处理分支；
- 不需要提取时，这里仍调用 `findSupportedAbi()` 选择 ABI；
- 设置了 `multiArch` 的包会分别匹配设备支持的 32 位和 64 位 ABI。

[`NativeLibraryHelper`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/content/NativeLibraryHelper.java) 选出了 ABI，安装后就一定没有副本吗？还要看 [`copyFileIfChanged()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/com_android_internal_content_NativeLibraryHelper.cpp#308)。`extractNativeLibs=false` 时，压缩的 `.so` 会被拒绝。未压缩的库若满足 ZIP 和 ELF 对齐要求，可以直接从 APK 映射。

有个例外会影响安装占用：在 16 KB 设备上，未压缩库的 ZIP 数据起点如果只按 4 KB 对齐，且系统允许兼容处理、应用也没有显式禁用它，安装时可以回退到提取副本。禁用兼容处理后，同样的 ZIP 偏移会导致 `INSTALL_FAILED_INVALID_APK`。所以要同时核对交付 APK 的条目偏移和设备上的安装结果。

这里的 `extractNativeLibs` 是安装器看到的清单属性。[从 AGP 4.2 起](https://developer.android.com/guide/topics/manifest/application-element#extractNativeLibs)，应用项目应在 Gradle 里用 `useLegacyPackaging` 控制打包方式，不要直接改清单。默认行为还取决于 AGP 版本和 `minSdk`。

#### 跨 ABI 对比的固定条件

AArch64 使用固定 32 位指令；ARMv7 常使用编码更紧凑的 Thumb-2。相同源码的 arm64 `.text` 可能更大，也可能通过寄存器、调用约定和编译优化抵消一部分差异。x86_64 又有变长指令与不同重定位模型。

跨 ABI 对比要同时固定：

- NDK/Clang、优化级别、宏与功能开关；
- 静态依赖版本、C++ 标准库（STL）方式和运行时检测器（sanitizer）；
- 处理器特性、NEON/SIMD（单指令多数据并行）与汇编路径；
- `strip` 级别和 16 KB 对齐；
- 功能测试与性能基准。

ARMv7 的 `.so` 大小预算约束不了 arm64；为了数字更小让 arm64 路径退回标量（scalar）实现，同样是我们要避免的做法。

### 编译和链接：让不可达代码有机会消失

Native 体积收益大多发生在链接前后：编译器把函数和数据放进可独立回收的单元，静态链接器（static linker）再根据可达关系丢弃未使用节区。`strip` 只移除符号与调试元数据，仍在 `PT_LOAD` 中的业务代码，要靠这一步来删。

#### `-Os`、`-Oz` 与热路径

Clang 的语义是：

- `-O2` 开启大部分常规优化；
- `-Os` 基于 `-O2`，额外偏向代码尺寸；
- `-Oz` 比 `-Os` 更积极压缩代码；
- `-O3` 可能为了运行速度生成更多代码。

优化级别我们按模块选择，并用性能剖析数据（profile）确认冷热路径。协议解析、冷门格式转换或错误处理适合评估 `-Oz`；音视频内核、图形、推理和高频循环则要同时跑性能、功耗与热测试。所以我们要按模块分别选级别、分别看结果，整个工程一次性切换优化级别、再只看文件大小的做法要避开。

#### 函数/数据独立节区与 GC

`-ffunction-sections` 和 `-fdata-sections` 让函数、数据各自成为更容易回收的输入节区（input section）；链接阶段的 `--gc-sections` 从入口和保留根出发，删除不可达节区。这里的 GC 指的是链接期垃圾回收，和运行时内存回收是两回事。Android NDK 构建系统可能已经启用了其中一部分，我们要从详细构建命令里确认，重复的参数本身证明不了收益。

下面的 CMake 片段展示尺寸优化、节区 GC 与 ThinLTO 的作用位置：

```cmake
target_compile_options(app_native PRIVATE
    $<$<CONFIG:Release>:-Oz>
    $<$<CONFIG:Release>:-ffunction-sections>
    $<$<CONFIG:Release>:-fdata-sections>
)

target_compile_options(app_native PRIVATE
    $<$<CONFIG:Release>:-flto=thin>
)

target_link_options(app_native PRIVATE
    $<$<CONFIG:Release>:-flto=thin>
    $<$<CONFIG:Release>:-Wl,--gc-sections>
)
```

LTO（Link Time Optimization，链接时优化）参数必须同时到达编译与链接阶段。ThinLTO 是更利于并行和增量构建的 LTO 模式，可跨编译单元（translation unit，即一个源文件经过预处理后的编译输入）做内联、去虚化和删除，也会增加链接时间、缓存和调试复杂度。不同代码库的结果方向不固定；启用前后要保存 linker map、`.text/.rodata`、构建时长、峰值内存和性能数据。

#### 导出符号与保留范围

默认可见符号可能被其他动态共享对象（DSO，本节可理解为另一份 `.so`）或 `dlsym()` 按名称查找，这本身就限制了静态链接器对它们的删除。`-fvisibility=hidden` 可以改变当前编译单元的默认符号可见性（visibility）；版本脚本（version script）在最终链接层控制整个 DSO 的公开接口，还能覆盖来自静态归档库的符号，因此更适合作为发布 ABI 清单。

对 JNI 库，推荐从 `JNI_OnLoad()` 调用 `RegisterNatives()`。这样 JNI 方法本身不必全部以 `Java_package_Class_method` 形式导出，常见公开入口只剩 `JNI_OnLoad`；`NativeActivity` 等模型还需保留对应平台入口。

下面的 version script 只公开 `JNI_OnLoad`：

```text
LIBAPP {
  global:
    JNI_OnLoad;
  local:
    *;
};
```

`local: *;` 会隐藏清单之外的符号。若其他 DSO、插件、`dlsym()` 或外部客户使用现有 C/C++ ABI，我们必须把真实公开面逐项写入 `global`，并用 ABI 测试防止误删。

下面的 CMake 配置把 version script 交给静态链接器，并让拼错的符号直接失败：

```cmake
target_link_options(app_native PRIVATE
    "-Wl,--version-script,${CMAKE_CURRENT_SOURCE_DIR}/libapp.map.txt"
    "-Wl,--no-undefined-version"
)

set_target_properties(app_native PROPERTIES
    LINK_DEPENDS "${CMAKE_CURRENT_SOURCE_DIR}/libapp.map.txt"
)
```

`LINK_DEPENDS` 保证清单变化会触发重新链接。version script 不作用于 `.a` 文件本身；它在静态库被链接进最终 `.so` 时统一裁定可见性。

#### ICF、模板和内联的影响

ICF（Identical Code Folding，相同代码折叠）可以合并等价的只读节区。以 lld 为例，除了比较机器码，还要比较节区标志和重定位关系。启用 `--icf=all` 后，两个函数可能有相同的地址；如果注册表用函数地址区分回调，要专门测试这条路径。

C++ 模板、仅由头文件提供实现的库（header-only）、虚函数、异常、RTTI 和大量内联常让 `.text`、`.rodata`、`.eh_frame` 增长。我们建议的处理顺序是：

1. 用 linker map 和符号尺寸找出大实例；
2. 减少不必要的模板参数组合与重复显式实例；
3. 把稳定、较大的实现移出头文件；
4. 审查虚表、typeinfo 与异常路径；
5. 再评估 LTO、ICF 或禁用特性。

`-fno-exceptions` 和 `-fno-rtti` 会改变 C++ 语言/ABI 能力，只有整个边界都不抛异常、不用 `dynamic_cast`/`typeid`，并且依赖采用兼容配置时才可启用。它们不适合在顶层 Gradle 配置里强压所有三方源码。

### 静态库、共享库与 `libc++` 的取舍

把多个 `.a` 链入一个 JNI `.so`，有利于 version script、LTO 和节区 GC 看见更完整的程序，也减少额外 DSO 的导出、重定位与加载工作。拆成多个 `.so` 可以复用稳定模块、按功能组织装载，并把独立 ABI 暴露给其他 Native 组件。

两种形态都有体积代价：

- 同一个静态库链接进多个 `.so`，可能复制代码、常量和 C++ 运行库状态；
- 多个共享库各自携带 ELF 头部、动态表、重定位、对齐空隙和初始化函数；
- `libc++_shared.so` 在一个应用的同一 ABI 下应只有一份兼容版本；
- 把 `libc++_static.a` 分别链进多个 `.so`，可能重复实现，还会带来异常、内存分配器（allocator）和跨 DSO 对象所有权风险；
- 仅看源 `.a` 文件大小，看不出归档库中哪些目标文件（object）被最终链接。

应用自己构建的多个 C++ 共享库通常应共用随包交付的 `libc++_shared.so`。只有一个共享库时可以考虑静态链接。向外发布 JNI AAR 则要避免和宿主争用共享运行库。[NDK 给库作者的建议](https://developer.android.com/ndk/guides/middleware-vendors) 是尽量只交付一个 JNI 库，把依赖和 STL 静态链进去，并用版本脚本限制导出。

我们调整 `.so` 拆分方式时，应导出最终 `DT_NEEDED` 依赖图，检查跨库对象生命周期、异常、内存分配器、线程局部存储（TLS）、全局构造和卸载，再比较交付与加载结果。

### 16 KB page size：兼容要求与体积代价

Android 15 开始支持采用 16 KB 内存页的设备。Google Play 要求面向 Android 15/API 35 及更高版本的应用在 64 位设备上支持 16 KB 页；自 2027 年 2 月 1 日起，只有满足这项要求的应用更新才能发布。除了自己编译的库，还要检查 SDK 带入的 `arm64-v8a`、`x86_64` 预编译库。前面说的 Play 64 位要求只涉及提供哪些 ABI，页对齐要另外检查。产品仍支持的 32 位 ABI 也要单独验证。

发布库有两层独立对齐：

1. ELF 内每个 `PT_LOAD` 的 `p_align` 要支持 16 KB；
2. 未压缩 `.so` 在 APK ZIP 中的起始偏移要按 16 KB 对齐，系统才能直接从 APK 映射。

NDK r28 起默认生成 16 KB 对齐的 ELF。r27 及更早版本按官方指南给链接器传 `-Wl,-z,max-page-size=16384` 和 `-Wl,-z,common-page-size=16384`。预编译库必须逐个检查，尤其是旧 NDK 自带的 `libc++_shared.so`。升级应用的 NDK 不会重新链接供应商交付的 `.so`。

未压缩库的 ZIP 对齐建议使用 AGP 8.5.1 及以上版本。AGP 8.3 到 8.5 有个容易漏掉的问题：本地 APK 对齐了，Play 从 AAB 生成的 APK 仍可能装不上。还停在旧版本上的项目，可以先用 `jniLibs.useLegacyPackaging = true` 改为压缩打包；AGP 8.0 及以下构建 AAB 还需设置 `android.bundle.enableUncompressedNativeLibs=false`。安装时提取库会多占磁盘，空间不足时可能安装失败。压缩打包也解决不了 ELF 本身的对齐问题。

#### 对齐为什么可能增大文件

较大的段对齐可能在两个 `PT_LOAD` 之间增加文件空隙，未压缩 ZIP 条目也可能需要更多起始填充（padding）。增量取决于段布局、原始起止位置、库数量和打包顺序，没有固定比例。

减少这部分开销，我们可以考虑这些做法：

- 用当前 NDK/lld 重新链接，避免直接修改成品 ELF 的头部字段；
- 合理合并过碎且总是一起加载的小库，但先验证初始化、符号与依赖关系；
- 删除不可达代码和过量导出，让 `PT_LOAD` 的有效内容先变小；
- 检查最终 AAB/APK，别停留在 CMake 输出目录；
- 同时记录 4 KB 与 16 KB 设备的启动、PSS 和崩溃结果。

把 NDK 的 LLVM 工具和 SDK Build Tools 35.0.0 及以上版本的 `zipalign` 放进 `PATH`。下面以一个库为例。实际排查时，逐一检查设备交付集合中包含 `.so` 的 APK，包括 ABI 配置包和功能包：

```bash
llvm-objdump -p libapp.so | grep -A3 LOAD
llvm-readelf -Wl libapp.so
zipalign -v -c -P 16 4 app-release.apk
bundletool dump config --bundle=app-release.aab | grep alignment
```

先查每个 `LOAD` 的 `align` 是否至少为 `2**14`。再看 `llvm-readelf` 的 `GNU_RELRO` 行。动态链接器完成重定位后，会按页把这段内存设为只读。如果同一个可写 `LOAD` 里，`GNU_RELRO` 后面还有 `.data` 或 `.bss` 等可写数据，检查 `(VirtAddr + MemSiz) % 0x4000` 是否为零。这里用的是 `GNU_RELRO` 的虚拟地址和内存大小。末尾没对齐，紧接着的数据也可能变成只读，写入时就会崩溃。

如果 `GNU_RELRO` 正好延伸到所在 `LOAD` 末尾，后面没有同段可写数据，就没有这个共页问题。没有 `GNU_RELRO` 也不涉及这项检查，但不要靠关闭 RELRO 来解决对齐问题。最后看 `zipalign` 是否通过。AAB 里的 `PAGE_ALIGNMENT_16K` 只是打包声明，对齐是否真的合格，以交付 APK 的检查结果为准。

<!-- gracker-diagram: a283-16-elf-and-zip-independent-16kb-alignment -->
![16KB 兼容要同时检查 ELF 布局与 APK ZIP 偏移](../../assets/diagrams/ch25/a283-16-elf-and-zip-independent-16kb-alignment.png)

图：`PAGE_ALIGNMENT_16K` 是 AAB 的 ZIP 对齐声明。即便 `zipalign` 通过了，库里的 `LOAD` 仍可能只有 `2**12` 对齐。

#### 兼容模式与失败路径

`android-17.0.0_r1` 的 bionic `ElfReader::LoadSegments()` 按运行时页面大小检查 `PT_LOAD`。平台仍包含 `linker_phdr_16kib_compat.cpp`，可以为部分 4 KB 对齐旧库走兼容映射。该路径用于迁移。Play 发布要求仍要单独满足，业务代码中的 `4096`、`>> 12` 或错误 `mmap()` 对齐也要单独修。

页大小用 `getpagesize()` 或 `sysconf(_SC_PAGESIZE)` 获取。在专用 Android 17 测试设备上，先用 `adb shell getconf PAGE_SIZE` 确认返回 `16384`。下面两项会在整台设备上关闭兼容处理；当链接器发现库的段对齐小于系统页大小时，`fatal` 会让加载它的进程立即中止。修改前先用 `getprop` 记录两个属性的原值。

```bash
adb shell setprop bionic.linker.16kb.app_compat.enabled fatal
adb shell setprop pm.16kb.app_compat.disabled true
```

重新安装并走到所有延迟加载和动态特性模块入口。无论测试成功、失败还是中断，都要恢复两个属性的原值。兼容模式、原生 16 KB ELF 和 4 KB 设备都要分别回归。

内核 [`android17-6.18-2026-06_r6/mm/mmap.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/mmap.c) 提供 VMA（Virtual Memory Area，进程中一段连续虚拟地址区域）与 `mmap()` 等基础机制；缺页和文件页缓存由内核内存子系统继续处理。应用 `.so` 的段权限、重定位与链接器命名空间（namespace，用于限制库和符号的可见范围）仍由 Android bionic 动态链接器管理。某个 AGP/NDK 的对齐是否合格，答案在构建产物里，内核源码标签给不出这个结论。

### 重复 SO 的识别与去重

Gradle 合并多个 AAR 时，若同一 ABI 下出现相同 APK 路径，例如两个 `lib/arm64-v8a/libc++_shared.so`，会产生打包冲突。`packaging.jniLibs.pickFirsts` 的语义只是选中构建系统遇到的第一份文件：

- 先比对两份文件的 SHA-256；
- 再核对 build ID、SONAME（共享库在 ELF 中声明的逻辑名称）、NDK 版本和导出 ABI；
- 两个库的实现不会因此合并，发布包里只有被选中的那一份；
- 用发布包回归测试原先依赖另一版本的 SDK。

因此，`pickFirsts` 只能在团队证明候选文件可互换后使用。更稳的处理是我们统一 SDK/NDK 版本、移除供应商重复副本，或让供应商给出明确的 Native ABI 兼容说明。

下面的命令用于展开一个 APK，并按 ABI、文件名、SHA-256 与 build ID 建立清单：

```bash
SCAN_DIR="$(mktemp -d)"
unzip -q app-release.apk 'lib/*/*.so' -d "$SCAN_DIR"

find "$SCAN_DIR/lib" -type f -name '*.so' -print0 \
  | sort -z \
  | xargs -0 shasum -a 256

find "$SCAN_DIR/lib" -type f -name '*.so' -print0 \
  | sort -z \
  | xargs -0 -n1 llvm-readelf -n
```

这份清单只能告诉我们发布包里选中了哪一份库。要比较被丢弃的副本，还得从原始 AAR 里取出同一 ABI 的候选文件。不同 ABI 的同名库本来就有不同的机器码，不要跨 ABI 判重。

`DT_NEEDED` 清单里有名字，APK 内未必真有一份私有副本。依赖可能来自 NDK 公共系统库，也可能来自应用随包库；Android 7 起，应用能依赖的是公开 NDK API 或随包实现，链接器命名空间仍会限制可见范围。

### 延迟加载与动态交付

把 `System.loadLibrary("codec")` 从 `Application` 移到功能入口，改变的只是加载时机，APK/AAB 里的字节保持原样。它可能缩短不使用该功能的进程启动路径，也可能把一次明显卡顿移到用户点击时；所以我们要测量加载、重定位、构造函数和首个 Native 调用。

若目标是减少初次交付，可以把低频 Native 功能放入按需动态特性模块。等模块安装完成再加载库，并处理下载失败、空间不足、版本升级和进程重建。[Play Feature Delivery 文档](https://developer.android.com/guide/playcore/feature-delivery/on-demand#load_native_lib_different_module) 建议用 ReLinker。若用 `System.loadLibrary()`，先加载同一模块内被依赖的库，再加载使用它的库。直接调用 `dlopen()` 时，先从 Java 侧取得该模块中库的绝对路径。

#### Android 17 的 Safer Native DCL

在 Android 17 上，面向 API 37 的应用通过 `System.load()` 按绝对路径加载原生库时，文件必须事先设为只读。按平台公开的动态代码加载（Dynamic Code Loading，DCL）规则，加载可写文件会抛出 `UnsatisfiedLinkError`。`Runtime.load0()` 的实际抛错分支还会检查调用方、文件可写性和兼容性开关。某台测试机上只看到警告，只是那台设备在当前开关下的表现；发布时的行为要按公开规则预期。

安全写入流程是：在应用私有目录排他创建临时文件并打开唯一的写入文件描述符（FD），随即撤销路径的写权限。再通过已打开的 FD 写入，调用 `fsync` 请求内核同步文件数据，然后校验、关闭并原子重命名，之后才加载。

加载之后，同一个 inode（文件系统中标识文件对象的索引节点）要保持原样。

远程下载可执行代码还涉及代码注入、完整性、回滚和 Google Play 政策。Android 官方建议尽量避免动态代码加载。若业务确有需要，我们至少要使用应用私有目录、可信传输、签名校验、ABI/版本绑定和失败回退；外部存储里未验证的文件不要直接交给 `dlopen()`。

Android 17 的只读要求只是缩小了“加载时仍可写”的攻击面；动态库是否可信，仍要看来源认证、版本选择和完整性验证，这三件事由应用负责。

<!-- gracker-diagram: a283-17-native-dcl-readonly-publication -->
![Native 动态加载先建立只读可信文件，再发布并加载](../../assets/diagrams/ch25/a283-17-native-dcl-readonly-publication.png)

图：应用自行写入的库要先撤销写权限，再用已经打开的文件描述符写入。加载前还要校验来源和内容。

### 汇编、SIMD 与后链接工具

ARM64 NEON 或手写汇编可以减少某些热点的指令数，也可能因为多套处理器特性路径、展开循环、常量表和对齐扩大 `.text/.rodata`。独立 `.S` 文件与内联汇编（inline assembly）的最终大小由生成机器码和链接结果决定，源码形态没有固定胜负。

我们优化这类代码时应保留：

- 标量与 SIMD 两条路径的符号尺寸；
- 处理器特性分派表和重复常量；
- 热路径基准测试、功耗与温升；
- unwind 指令、CFI（Call Frame Information，调用帧信息）标注和受控崩溃回溯；
- 4 KB/16 KB 设备与各 ABI 结果。

LLVM `opt` 处理 LLVM IR（中间表示），常规 NDK/Clang 已按优化级别和 LTO 执行受支持的优化阶段（pass），也就是一条 pass 流水线。手工对发布版 IR 再跑一套不受构建系统管理的 pass，会增加复现、调试和升级风险。

BOLT 是 post-link binary optimizer，在链接完成后重新布局二进制；它目前还不是 Android NDK 应用构建的稳定默认阶段。只有工具链版本、AArch64/ELF 特性、重定位、unwind、签名、16 KB 对齐、性能剖析数据（profile）和符号化都能在 CI 中复现时，才适合做专项实验；桌面 Linux 上测到的 BOLT 收益，要等 Android 发布构建自己测过，才能写进结论。

### 建立可复现的 SO 回归报告

一次有效对比，我们至少固定：

1. NDK、Clang/lld、CMake/ndk-build、AGP、JDK 和 Gradle；
2. 发布变体、ABI、`minSdk`、C/C++ 宏和处理器特性；
3. 静态归档库、Prefab（AAR 中分发 C/C++ 库与头文件的格式）、AAR、`libc++` 方式和依赖锁文件；
4. 优化、LTO、符号可见性、version script、异常/RTTI 和 sanitizer；
5. `strip` 级别、16 KB ELF/ZIP 对齐与签名；
6. AAB 设备规格、动态特性模块安装模式和渠道打包步骤。

#### CI 应保存的制品

我们建议 CI 保存下列制品或指标，右列是各自的用途：

| 制品或指标 | 用途 |
|---|---|
| `strip` 前/后 `.so` 与 SHA-256 | 分离代码增长和调试信息增长 |
| GNU build ID | 绑定线上地址与符号 |
| `llvm-size -A` | 节区级趋势 |
| linker map | 目标文件/归档库/符号级归因 |
| `DT_NEEDED` 与动态导出清单 | 依赖、ABI 和重定位边界 |
| `native-debug-symbols.zip` | Android vitals（Play Console 的质量指标）与离线还原 |
| APK/AAB/APKS | 还原最终交付 |
| 每个 device spec 下载量 | 避免把 AAB 总量当用户下载 |
| 16 KB ELF、ZIP 检查 | 防止兼容问题回归 |
| 启动、PSS、Native 崩溃测试 | 防止用性能和诊断能力换字节 |

单 SO 阈值适合发现突增，包级预算仍要单独维护。一次模块重组可能让 `liba.so` 变小、`libb.so` 变大而总量不变；按 ABI 拆分也可能让上传 AAB 变大但单设备下载变小。

#### 用 link map 找增长来源

这段 CMake 配置让 lld 为发布版输出 map 文件：

```cmake
target_link_options(app_native PRIVATE
    "-Wl,-Map,${CMAKE_CURRENT_BINARY_DIR}/app_native.map"
)
```

map 文件可追踪输入节区来自哪个目标文件或归档库。它可能包含源码路径和符号名，应作为内部构建制品管理；比较两个版本时我们还要固定 lld 版本，因为格式与布局可能变化。

#### 一次回归排查顺序

如果 arm64 的 `libapp.so` 变大了，我们按下面的顺序查：

1. 确认比较的是同一发布变体（release variant）的 `strip` 后 ELF，排除调试版或 sanitizer 配置差异；
2. 对比 `.text`、`.rodata`、`.data`、unwind、重定位和动态符号增量；
3. 从 linker map 找新增目标文件、归档库、模板实例或生成代码；
4. 检查 version script 和导出表是否扩大，确认 `--gc-sections`/LTO 是否仍生效；
5. 对照依赖锁、Prefab/AAR 和 `libc++` 变化；
6. 分别测量各 ABI 的 APK Set，不用 universal APK 推导全部用户；
7. 运行 ABI、JNI、异常、动态加载、16 KB、启动与 Native 崩溃符号化测试；
8. 归档二进制、build ID、map、符号包和报告。

如果新增代码属于合法功能，可以接受有依据的增长，再从过量导出、重复模板或不用的 SDK 中寻找更安全的削减项。对成品 ELF 做未知二进制重写，我们不把它当作常规补救。

### Native 相关的平台源码

bionic 的 [`linker_phdr.cpp`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker_phdr.cpp) 读取程序头、检查 LOAD 对齐、映射段并处理 RELRO，[`linker.cpp`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker.cpp) 解析 `DT_NEEDED`、动态符号、重定位和依赖图。这两份源码说明的是运行时消费哪些 ELF 元数据；编译器会不会删业务代码，答案在编译与链接配置里。

[`Runtime.java`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/Runtime.java) 区分按绝对路径加载与按库名加载，最终的 Native 加载仍进入平台动态链接器。目标 API 37 的 Safer Native DCL 是 Java `System.load()` 路径上的公开行为变化，管的是这一条加载路径；说成“所有 APK 内库都要由应用手工 `chmod`”，范围就扩大了。

内核 `android17-6.18-2026-06_r6` 负责 VMA、文件映射、基础页与缺页。`strip` 和同一 ABI 下的库去重都在构建时完成。应用还可以调整 ELF 布局、打包对齐、装载时机和代码路径。

### 常见错误

#### 把 `.bss` 当成 APK 文件字节

`.bss` 是 `SHT_NOBITS`，主要影响虚拟地址和运行时零页/私有页。文件体积要看 ELF 文件偏移与实际节区类型。

#### 只比较未 strip SO

未经 `strip` 的文件常被 DWARF 主导。发布决策要比较经过 `strip` 的 ELF，调试信息则单独做符号制品预算。

#### 以为 `llvm-strip --strip-all` 会删除全部动态符号

可运行的共享对象（shared object）仍需保留 ABI、动态装载和重定位所需的数据。体积优化应先缩小公开 ABI，再由链接器和 `strip` 工具按 ELF 规则处理。

#### 认为 `System.loadLibrary()` 晚调用就能减包

延迟调用只改变装载时机。减少初次下载需要按 ABI 拆分、动态特性模块或删除代码。

#### 用 `pickFirsts` 解决不同版本 `libc++_shared.so`

它只选第一份，兼容性检查留给团队自己做。应统一依赖来源并覆盖全部 Native SDK 路径。

#### 只检查一个 ABI

发布声明支持的每个 ABI 都要检查缺库、导出、依赖和符号；16 KB ELF/ZIP 对齐至少覆盖 Play 要求涉及的 `arm64-v8a` 与 `x86_64` 产物。每个 ABI 的结论只对它自己有效。

#### 把 16 KB 填充写成固定百分比

增长由 ELF 段和 ZIP 条目布局决定。对最终 APK/AAB 逐库测量，统一比例套不上。

#### 删除 unwind 信息换体积

这可能破坏 C++ 异常、tombstone 和 profiler。任何删减都要通过受控崩溃与线上符号化演练。

#### 把 AAB 大小当作单设备下载量

AAB 是上传制品。用户交付要用代表设备的 APK Set 与 `bundletool get-size total` 计算。

#### 认为更少的 SO 一定加载更快

合并能减少部分 ELF 头部、对齐和装载工作，也可能扩大启动时必载范围、增加重定位和构造函数。结果由 trace、PSS 与基准测试决定。

### Native SO 部分的延伸阅读与源码位置

- [25.11 App Bundle 与按需分发](11-app-bundle-delivery.md)：ABI 配置 APK 与动态特性模块。
- [4.5 16 KB Page Size 与 Android 性能](../../part1-fundamentals/ch04-memory/05-16kb-page-size.md)：ELF/ZIP 检查、兼容模式和故障归因。
- [1.7 Dynamic Linker、VNDK 与 Native 库隔离](../../part1-fundamentals/ch01-architecture/07-dynamic-linker-vndk-isolation.md)：平台 Native 可见性，以及 linker64 加载、重定位、RELRO 与 namespace。

一手资料：

- [Android ABIs](https://developer.android.com/ndk/guides/abis)：受支持 ABI、APK 目录与设备选择。
- [Android App Bundle format](https://developer.android.com/guide/app-bundle/app-bundle-format)：ABI 配置 APK 与模块交付。
- [Google Play 64-bit requirement](https://developer.android.com/google/play/requirements/64-bit)：32/64 位 ABI 配对要求。
- [Control symbol visibility](https://developer.android.com/ndk/guides/symbol-visibility)：version script、dead-code elimination 与 JNI 导出控制。
- [JNI tips](https://developer.android.com/ndk/guides/jni-tips)：`JNI_OnLoad()` 与 `RegisterNatives()`。
- [C++ library support](https://developer.android.com/ndk/guides/cpp-support)：静态/共享 `libc++` 与跨 `.so` 的运行库使用。
- [JniLibsPackaging API](https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/dsl/JniLibsPackaging)：`keepDebugSymbols` 与 `pickFirsts` 的打包语义。
- [Include native symbols](https://developer.android.com/build/include-native-symbols)：发布版 `strip`、`SYMBOL_TABLE`、`FULL` 与符号上传。
- [Support 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)：NDK/AGP 版本、ELF/ZIP 对齐与 Play 要求。
- [Android 17 target behavior changes](https://developer.android.com/about/versions/17/behavior-changes-17)：Safer Native DCL。
- [Android 14 behavior changes](https://developer.android.com/about/versions/14/behavior-changes-14)：动态加载文件“先设只读、再写入”的安全流程。
- [Dynamic Code Loading security](https://developer.android.com/privacy-and-security/risks/dynamic-code-loading)：远程代码的完整性与政策风险。
- [Clang command guide](https://clang.llvm.org/docs/CommandGuide/clang.html)：`-O2`、`-Os`、`-Oz` 与 LTO 选项语义。
- [AOSP `linker_phdr.cpp` @ Android 17](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker_phdr.cpp)：ELF 段映射、对齐与兼容入口。
- [AOSP `linker.cpp` @ Android 17](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker.cpp)：动态表、依赖图、符号与重定位。
- [Android Common Kernel `mm/mmap.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/mmap.c)：`android17-6.18-2026-06_r6` 的 VMA 与文件映射实现。

### Native SO 相关的平台与工具链版本

| 版本 | 与 Native 体积和交付相关的边界 |
|---|---|
| Android 5.0（API 21） | 平台支持 split APK；AAB 后来利用该机制按 ABI/密度/语言交付配置 APK |
| Android 7.0（API 24） | 应用对非 NDK 私有平台 Native 库的访问受到限制，依赖应使用公开 NDK API 或随包实现 |
| Android 15（API 35） | AOSP 支持 16 KB 基础页设备，应用 Native 产物需要兼容 16 KB |
| Google Play 2027-02-01 | 面向 Android 15/API 35 及更高版本的应用更新若不支持 64 位设备上的 16 KB 页面大小，将无法发布 |
| NDK r28 | 默认生成 16 KB 对齐 ELF |
| AGP 8.5.1 | 正确处理未压缩 Native 库的 16 KB ZIP 对齐 |
| Android 16（API 36） | 16 KB 设备可为部分旧 ELF 启用应用兼容模式并提示用户 |
| Android 17（API 37） | 增加 `fatal` 兼容测试路径；目标 API 37 的 `System.load()` Native 文件必须先设为只读 |

Android 平台、NDK、AGP 与 Play 发布政策四条线各自独立，谁也替不了谁。项目可以运行在 Android 17 上，却仍因旧预编译库或旧打包工具不满足 16 KB；也可以用新 NDK 构建，同时因业务代码硬编码 4096 而在 16 KB 设备失败。

## 图片、语言、表和压缩格式

删掉一套屏幕密度资源，AAB 变小了，用户就一定下载得更少吗？如果那套资源原本就不发给这台设备，它的下载量可能不变。把 PNG 换成 WebP，要确认最低支持版本能解码；打开 `shrinkResources`，还要检查运行时按名称查找的资源有没有被误删。

AAPT2（Android Asset Packaging Tool 2，Android 资源编译与链接工具）、AGP 与 R8 的版本独立于 Android 平台版本。图片压缩和无用资源删除发生在构建侧，设备按当前配置从已安装的资源中选择匹配项。

### 先把资源字节分成四类

发布 APK 中与资源有关的字节主要分布在：

| 位置 | 主要内容 | 分析重点 |
|---|---|---|
| `resources.arsc` | APK 内的二进制资源表，保存 `res/values` 编译结果、资源 ID、配置、字符串池和文件路径 | 资源条目（entry）数量、配置数量、名称/值字符串、表编码 |
| `res/` | 二进制 XML、图片、字体和其他编译资源 | 单文件大小、重复内容、屏幕密度（density）/版本等目录限定符 |
| `assets/` | 保留目录层级和文件名的原始素材 | 压缩方式、运行时读取协议、是否可按需交付 |
| APK/AAB 元数据 | 应用清单（manifest）、Protocol Buffer 编码的资源表、拆分配置和签名 | 上传包、设备 APK Set 与安装字节口径 |

资源 ID 本身是定长的 32 位整数，常用形式可写作 `0xpptteeee`：`pp`、`tt`、`eeee` 分别对应 package 资源包、type 类型和 entry 条目三个字段。ID 长度固定，资源命名再长也改变不了它；体积通常来自条目数量、每个条目的配置变体、字符串池（string pool）、文件内容和表中空洞或编码方式。

同一个图片还可能出现三种不同数字：

- 源文件大小：设计仓库或 `src/main/res` 中的字节；
- APK ZIP 条目的原始大小和压缩大小：AAPT2 与打包后的贡献；
- 某台设备的 APK Set 下载大小：APK Set 是按一份设备配置生成的一组 APK，这里记录经过屏幕密度和语言拆分后的交付贡献。

CI 应把这三种数字都保存下来；只看 Git 里的图片大小，AAPT2 转换、ZIP 压缩、重复打包与设备配置这几层就都看不见了。

### AAPT2 从源资源到运行时资源表

AAPT2 构建资源要经过 `compile` 和 `link`，还可以按需执行 `optimize`：

1. `compile`：逐文件解析资源。`res/values` 生成 `.arsc.flat`，其他 XML 生成二进制 XML 中间文件，图片等资源也生成 `.flat`；
2. `link`：合并应用、构建变体覆盖层（variant overlay）与依赖资源，分配资源 ID，解析引用，生成应用清单、资源表和 APK/AAB 模块输入；
3. `optimize`：根据构建配置执行表编码、资源路径缩短、配置拆分等优化。

下面的图用于区分 AAPT2、R8/资源缩减、App Bundle 和运行时各自的职责：

`res/` 经过 AAPT2 compile/link 与代码/资源可达性分析；`assets/` 以原始路径内容接入打包，不经过 `res/` 的逐文件编译和资源 ID 分配。模块随后按设备生成 APK 集，运行时再选择资源配置。

<!-- gracker-diagram: a283-19-aapt2-res-and-assets-separate-paths -->
![res 进入编译与资源图，assets 按原始路径接入打包](../../assets/diagrams/ch25/a283-19-aapt2-res-and-assets-separate-paths.png)

图：AAB 中的 protobuf 资源表用于生成设备 APK，APK 里的 `resources.arsc` 供运行时读取。`assets/` 不经过同样的资源编译过程。

`compile` 的逐文件中间产物有利于增量构建，`.flat` 目录总量属于中间产物，发布体积要看最终 APK/AAB。往下游走，`link` 负责资源覆盖（overlay）与 ID 分配，资源缩减负责可达性，App Bundle 负责决定某台设备拿到哪些配置；四个阶段各有各的输入输出，出了问题我们要分别定位。

#### AOSP Soong 与应用 AGP 的配置差异

AOSP 的 `android-17.0.0_r1` 平台模块使用 Soong 构建系统。源码中的关键调用形态能说明平台构建如何串联 AAPT2、R8 和诊断产物：

```text
aapt2 link ... --proguard <proguard-options> --output-text-symbols <R.txt>

r8 ... --no-data-resources \
  -printmapping <mapping> \
  -printconfiguration <configuration> \
  -printusage <usage>
```

第一条来自 Soong 的 [`java/aapt2.go`](https://android.googlesource.com/platform/build/soong/+/android-17.0.0_r1/java/aapt2.go)，第二条来自 [`java/dex.go`](https://android.googlesource.com/platform/build/soong/+/android-17.0.0_r1/java/dex.go)。启用协同资源缩减时，Soong 还会向 R8 传递 `--resource-input`、`--resource-output` 和 `--optimized-resource-shrinking`；[`java/app.go`](https://android.googlesource.com/platform/build/soong/+/android-17.0.0_r1/java/app.go) 则配合 non-final resource ID（非编译期常量的资源 ID）调整旧的 AAPT2 规则接入方式。

这些参数只约束 AOSP 平台模块。Soong 的 `Optimize.*` 属性、`RELEASE_*` 变量和 `R8_DUMP_*` 环境变量属于平台构建自己的配置，我们的应用工程里对应的是按所用 AGP/R8 版本配置的 `optimization` 或 legacy build type，最终以 release APK/APKS 验证结果。

#### 资源合并与内容去重

资源名、类型和目录限定符（qualifier）都相同时，先看文件属于哪个源码集。例如 `demoDebug` 变体的[覆盖顺序](https://developer.android.com/build/build-variants) 从高到低是 `demoDebug`、`debug`、`demo`、`main`、库依赖。如果同一个源码集的两个同优先级资源目录提供了相同的资源键，合并会报错。AAPT2 对兼容配置下相同资源值的去重可以用 `--no-resource-deduping` 关闭，这和源码集覆盖是两件事。

重复资源应分成两类：

- 定义冲突：先查同一资源键的来源和优先级，消除同级冲突，再核对覆盖结果；
- 内容重复：`banner_home.webp` 与 `banner_feed.webp` 字节相同但资源名不同，需要用哈希值检测，并在人工确认语义后统一引用。

内容相同，也要先确认两个名字确实可以互换：不同名称可能是未来独立替换的产品契约，或被服务端、测试、主题引擎按名称查找。所以我们去重前要检查动态引用与发布协议。

### `resources.arsc` 的体积从哪里来

我们先看资源表由哪些二进制块组成。`ResourceTypes.h` 定义了资源表常见二进制块（chunk）：

- `ResStringPool`：资源值、路径、类型名和 entry 名等字符串；
- `ResTable_package`：一个资源包的范围；
- `ResTable_typeSpec`：某类资源条目的配置标志；
- `ResTable_type`：特定配置下的条目偏移与值；
- `ResTable_entry` / `Res_value`：资源条目与简单值；
- map/bag：用于保存 `style`、数组、复数和属性等复合值的键值容器。

一个 `string` 资源在表里是一条字符串加上资源包、类型、条目索引、配置数据和字符串池引用。一个 `style` 包含很多子项，或者同一资源拥有大量语言、夜间模式和尺寸变体，都会增加表结构与值。

#### 配置变体是乘数

这些资源目录限定符会让同一资源 ID 拥有多个候选：

- 语言区域（locale）：`values-zh-rCN`、`values-en`；
- 屏幕密度（density）：`drawable-xhdpi`、`drawable-xxhdpi`；
- 夜间模式（night）：`values-night`、`drawable-night`；
- 最小宽度/方向：`values-sw600dp`、`layout-land`；
- API 级别：`values-v31`、`drawable-v31`。

删掉一个候选后，如果还有匹配项，`Resources` 可能会选中另一套图片、布局、颜色或语言。如果连默认资源都没有，读取时还可能抛出 `Resources.NotFoundException`。除了验证被裁剪的配置，也要在没有专用资源的配置上测一次回退。

#### 字符串池与资源名

长资源名、长文件路径和大量互不复用的字符串会扩大键名、路径和值的字符串池。AAPT2 `optimize` 提供 `--collapse-resource-names`、`--shorten-resource-paths` 和 `--enable-sparse-encoding` 等能力：

- 名称折叠（collapse）可以让允许处理的资源键共享更短表示；
- 路径缩短（path shortening）会改写 APK 内资源文件路径，映射文件要显式指定输出位置；
- 稀疏编码（sparse encoding）用更紧凑的方式保存稀疏条目偏移，代价是单次查找可能略慢；
- `resources.cfg` 可对特殊资源声明 `no_collapse` 等指令。

能直接写 `R.drawable.hero` 时，优先用资源 ID。Android 17 的 [`Resources.getIdentifier()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/content/res/Resources.java#2325) 标有 `@Discouraged`，按名称查找会妨碍构建优化和编译期检查。若插件、WebView 或服务端仍按名称指定资源，要分别验证资源有没有被删、名字有没有被折叠。先检查 `getIdentifier()` 的返回值：`0` 表示没有找到，后面的加载要据此跳过。

#### 用 AAPT2 查看发布资源

下面的命令用于打印资源表、某个二进制 XML 和 APK 文件列表：

```bash
AAPT2="$ANDROID_HOME/build-tools/35.0.0/aapt2"
APKANALYZER="$ANDROID_HOME/cmdline-tools/latest/bin/apkanalyzer"
APK_PATH="app/build/outputs/apk/release/app-release.apk"

"$APKANALYZER" files list "$APK_PATH"
"$AAPT2" dump resources "$APK_PATH"
"$AAPT2" dump xmltree "$APK_PATH" \
  --file res/layout/activity_main.xml
```

示例独立调用 SDK Build Tools 35.0.0 的 `aapt2` 和 SDK Command-Line Tools 的 `apkanalyzer`，路径按本机安装版本替换。AGP 9.3 构建要求的 Build Tools 最低和默认版本都是 36.0.0。执行 `xmltree` 前，先用前两条命令确认资源名对应的包内路径。如果路径已缩短，`--file` 要传缩短后的路径。

我们可以用 `dump resources` 核对资源包、类型、条目和配置，用 `xmltree` 确认 APK 中的 XML 已被编译，用文件列表找大文件与意外目录。大规模 CI 应保存结构化报告，面向人工阅读的完整 dump 文本留给排查时临时看。

下面的命令用于比较两个 APK 的资源与文件差异：

```bash
"$AAPT2" diff previous-release.apk app-release.apk
"$APKANALYZER" apk compare \
  --different-only \
  --files-only \
  previous-release.apk \
  app-release.apk
```

`aapt2 diff` 比较的是两个 APK 的资源表。没有输出只说明资源表没有差异，DEX、图片和签名要各自另外比较。它报告资源差异和读取 APK 失败时都可能返回 `1`，CI 要保留诊断输出。`apkanalyzer apk compare` 列出文件大小变化；若怀疑等长替换，继续比较对应文件的内容摘要。

### 资源缩减：先让代码引用图可靠

资源缩减依赖代码缩减。资源只被一段已删除代码引用时，工具需要先知道那段代码不可达，才能继续删除资源。AGP 9.3 之前使用的 legacy build type DSL 可按这份发布基线配置：

```kotlin
android {
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }
}
```

`isMinifyEnabled` 打开 R8 的代码缩减、优化和混淆，`isShrinkResources` 打开资源缩减。AGP 8.12/8.13 可以在 `gradle.properties` 中设置 `android.r8.optimizedResourceShrinking=true`，让 R8 一起分析代码和资源。AGP 9.0 起，开启资源缩减后默认就会这样做。

AGP 9.3+ 还提供统一的 `optimization` DSL：

```kotlin
android {
    buildTypes {
        release {
            optimization {
                enable = true
            }
        }
    }
}
```

这段配置同时启用代码与资源优化，默认包含与 `proguard-android-optimize.txt` 等效的平台规则。迁移到新 DSL 时，要把自定义规则放到 `src/<variant>/keepRules/` 下的 `.keep` 文件里，例如共用规则放在 `src/main/keepRules/custom-rules.keep`。AGP 9.3 的旧 DSL 也支持这个目录。迁移后核对合并配置，并用发布包验证反射和 JNI 入口。

如果构建插件读取 `ApplicationVariant.isMinifyEnabled`，还要注意 [AGP 9.3.0 的一个问题](https://developer.android.com/build/releases/agp-9-3-0-release-notes#fixed-issues-agp-9.3.3)：用上面的新 DSL 启用优化后，这个标志没有同步更新。AGP 9.3.3 已修复。

#### 协同资源缩减改变了什么

传统流程更容易把代码与资源当成分开的引用图，两张图的交界处需要保守的保留规则（keep rule）。协同资源缩减把代码和资源引用放进同一张图，可以识别“只被已删除代码引用”的资源，也能避免某些代码与资源互相保留。

动态协议风险仍然存在，以下入口仍要单独审计：

- `Resources.getIdentifier()`；
- 拼接 `drawable_`、`layout_` 等资源名；
- JNI、WebView、脚本、服务端配置或主题包传入名字；
- 通知、App Widget（桌面小组件）、应用快捷方式、清单元数据与 XML 间接引用；
- 通过反射读取构建生成的 `R` 类资源常量字段；
- 插件和热修系统持有稳定资源 ID/名称。

宽泛的 R8 保留规则还会间接保留代码中的资源引用。资源缩减率下降时，我们要同时检查代码保留规则、AAR 消费端规则和 `tools:keep`。

#### `tools:keep` 与 `tools:discard`

我们可把下面的文件保存为 `res/raw/com.example.app.resources.keep.xml`，用于声明静态图发现不了的动态资源和构建变体专用丢弃项：

```xml
<?xml version="1.0" encoding="utf-8"?>
<resources xmlns:tools="http://schemas.android.com/tools"
    tools:keep="@drawable/skin_*,@layout/server_page_*"
    tools:discard="@drawable/internal_preview_*" />
```

保留规则文件不会进入发布 APK，但规则具有全局作用域。文件名应包含资源包或模块前缀，降低库间冲突。`tools:discard` 适合“当前构建变体确定不用、但静态分析仍判为引用”的资源；如果运行时路径仍可能访问，强制丢弃会导致 `Resources.NotFoundException` 或空内容。

#### Safe mode 与 strict mode

资源缩减器默认使用安全模式（safe mode），会从字符串常量推测动态引用，并可能保留一组名称匹配资源。严格模式（strict mode）只相信显式引用与保留规则：

```xml
<?xml version="1.0" encoding="utf-8"?>
<resources xmlns:tools="http://schemas.android.com/tools"
    tools:shrinkMode="strict"
    tools:keep="@drawable/skin_*,@layout/server_page_*" />
```

严格模式适合已经登记所有动态调用点、并有发布路径测试的项目；“缩减率太低”时把它当快速开关，反而容易删掉仍在使用的资源。我们迁移时应先记录安全模式额外保留的原因，再逐个消除字符串协议或补充精确的保留规则。

### 图片：格式、像素和解码成本一起评估

图片优化需要固定视觉质量、目标分辨率、色彩/透明度、解码时间与峰值内存。单看编码文件字节，容易选出下载更小但首屏解码更慢的方案。

#### WebP

Android 8 / API 26 及以上平台均支持有损、无损与透明 WebP。常见迁移方式是：

- 照片、运营图评估有损 WebP；
- 透明插画比较无损 WebP 与 PNG；
- 对文字、二维码、细线和品牌色做像素/视觉验收；
- 保留 9-patch PNG 中定义拉伸区和内容区的元数据，不做普通格式替换；
- 动画资源单独评估帧数、解码器与播放需求。

“质量 80”的视觉含义会随编码器和图片而变。CI 可以保存编码器版本与参数，视觉验收我们使用代表图片集合、设备截图和必要的像素差阈值。

#### AVIF 的版本支持

Android 12 / API 31 起支持基线配置的 8 位 AVIF 解码；10 位解码是可选能力，API 级别只是判断依据之一，具体支持范围见 [Supported media formats](https://developer.android.com/guide/topics/media/media-formats#image-formats)。对 `minSdk 26` 的应用，把唯一一份首屏图片直接换成无限定 AVIF 是不安全的；低版本需要可解码的回退资源（fallback）。

下面的目录结构为 Android 12+ 提供 8 位 AVIF，Android 8—11 继续使用 WebP：

```text
src/main/res/drawable/hero.webp
src/main/res/drawable-v31/hero.avif
```

两份文件对应同一个 `R.drawable.hero`，`Resources` 按 API 级别限定符选择。这样会增加 AAB 上传总量，并让同一个 universal APK 同时携带两份；Google Play 的屏幕密度/语言拆分只按密度和语言切包，带版本限定符的回退资源不会被它按 API 级别清干净，所以值不值得，我们要用设备 APK Set 测量。

AVIF 的编码收益与解码代价依图片、编码器和设备实现变化。启动页、大图列表与动画要跑冷解码、滚动和内存测试；桌面编码器的单张文件比值，最终要以 Android 设备结果为准。

#### VectorDrawable

VectorDrawable 适合图标、简单线条和少量路径（path）的可缩放图形，可以用一个 `anydpi` 资源替代多套位图。它不适合照片，复杂路径、裁剪区域（clip）和渐变（gradient）也可能带来：

- XML/pathData 自身大于一张压缩位图；
- XML 解析并创建 Drawable（inflate）、曲线三角化（tessellation）和首次绘制成本；
- 多尺寸缓存与频繁着色（tint）的运行开销；
- 不同渲染器（renderer）和设备上的边缘与抗锯齿差异。

简单图形还可用 shape 形状、gradient 渐变、selector 状态选择器（selector）与内嵌 Drawable 表达。我们的选择标准是“发布字节 + 首次显示 + 滚动/动画 + 视觉结果”；见到 SVG 就统一转换，未必符合这个标准。

#### 屏幕密度资源

Android 的屏幕密度回退规则会缩放邻近资源。删除某套密度资源可能减少 APK，但也可能增加运行时缩放、内存和视觉模糊。我们需要区分：

- `drawable-<density>`：位图具有密度语义，系统按目标密度缩放；
- `drawable-nodpi`：保持原像素，不参与密度缩放；
- `drawable-anydpi`：常用于 VectorDrawable 等与密度无关的资源；
- `mipmap-*`：启动器（launcher）图标等系统可能在应用外使用的资源。

一张响应式背景如果只需要按像素缩放，可评估 `nodpi`；要求精确线宽、阴影和像素对齐的素材仍可能需要多套。启动器图标和自适应图标（adaptive icon）要遵守平台与商店要求，按普通页面图片裁剪会出问题。

### 语言与其他限定符

#### `localeFilters` 过滤语言

依赖库可能携带应用未支持的多国语言。我们用下面的配置只把应用声明支持的语言纳入构建：

```kotlin
android {
    androidResources {
        localeFilters += listOf(
            "en",
            "zh-rCN",
            "b+zh+Hant",
        )
    }
}
```

AGP 8.8 起，`defaultConfig.resourceConfigurations` 已弃用，后续会移除。应用的语言过滤改用 `androidResources.localeFilters`。它决定构建时保留哪些语言资源，范围包括应用和依赖。列表要和产品翻译、`localeConfig` 以及应用内语言选择器一致。构建时已经过滤掉的译文，Google Play 也没法再用语言拆分包补回来。

`layout-land`、`values-night`、`sw600dp` 和版本限定符通常表达设备运行配置，语言过滤的思路套不到它们身上。AAB 默认针对语言、屏幕密度和 ABI 生成配置 APK；屏幕方向、夜间模式或最小宽度等资源仍可能随目标模块交付。

#### 应用内语言选择与语言拆分

Google Play 根据设备语言交付语言配置 APK。用户切换系统语言时，设备可从 Play 补装对应的拆分 APK。若应用提供独立于系统的语言选择器，有两种策略：

- 保持语言拆分，通过 [Play Feature Delivery 库](https://developer.android.com/guide/playcore/feature-delivery/on-demand#lang_resources) 的 `SplitInstallRequest.Builder.addLanguage()` 请求语言资源，等安装成功再切换。该请求忽略国家或地区代码，请求的最小粒度是语言。旧版单体 Play Core 的[迁移指南](https://developer.android.com/guide/playcore#playcore-migration) 列出了依赖调整；
- 禁用语言拆分，让所有支持语言随基础模块（base）或特性模块（feature）安装。

这段 AAB 配置关闭语言拆分，但保留屏幕密度和 ABI 拆分：

```kotlin
android {
    bundle {
        language {
            enableSplit = false
        }
        density {
            enableSplit = true
        }
        abi {
            enableSplit = true
        }
    }
}
```

关闭语言拆分后，设备可能多下载一些译文，但离线切换语言更可靠。两种方案都生成设备 APK 集，对照首装下载量和断网切换的结果再选。

### `assets/`、`res/raw/` 与压缩策略

`assets/` 保留目录和文件名，通过 `AssetManager` 按路径读取；`res/raw/` 生成资源 ID，通过 `Resources` 打开。目录本身不改变内容字节，差异在寻址协议、限定符、资源缩减可见性和打包压缩。

#### 已压缩格式的打包策略

JPEG、WebP、AVIF、MP3/AAC、部分视频、ZIP 等格式内部已经压缩，再套 APK 的 Deflate 通用压缩通常收益有限。`noCompress` 可以让指定扩展以未压缩条目（stored entry）打包，便于随机访问或直接映射，但下载字节可能增加。

我们调整前要比较：

- APK 条目的原始大小与压缩大小；
- 解压或解码 CPU、内存与首用延迟；
- 安装后是否产生额外副本；
- 是否需要随机定位（seek）、内存映射（`mmap`）或流式访问；
- Google Play 或 Play Asset Delivery（PAD）是否会重新压缩或分包。

“7zip 重压签名 APK”不适合作为标准发布阶段。APK 是有签名、对齐和安装语义的 ZIP；改写条目后必须重新执行受支持的打包、`zipalign` 与签名流程。把资产改为 Zstandard（zstd）还会引入解码器代码、内存和解压协议，只有成组测量有收益时才采用。

#### JSON、词典与模型数据

大型 JSON 通常同时携带重复键名、空白、文本数字和解析成本。我们可评估：

- 构建时移除不需要字段和开发数据；
- 改成 Protocol Buffers、FlatBuffers 或自定义索引等带结构定义的二进制格式；
- 按业务区域或功能拆包；
- 首屏只保留索引，详情按需加载；
- 保存数据结构版本、内容哈希值和生成工具版本，支持升级与回滚。

二进制格式在小数据上可能被结构描述和索引开销抵消，体积收益要看具体数据。选择要覆盖体积、解析速度、随机访问、兼容和调试。

#### 音频与视频

媒体资源我们要从采样率、声道、码率、时长、循环点和硬件/系统解码支持入手。把提示音从立体声（stereo）改为单声道（mono）可能合理，把音乐或空间音频一律改单声道会破坏产品效果。

`res/raw` 内的媒体随安装包交付，低频长音频或教程视频更适合 CDN（内容分发网络）、动态特性模块或资产包（Asset Pack）。网络方案需要占位、缓存、校验、弱网和离线设计一起跟上，光删本地文件只是其中一步。

### 字体：字形集合和交付方式

完整的中日韩（CJK）字体可能成为资源目录最大文件。我们先统计每个字体的页面、语言、字重与斜体，再选择：

- 字符稳定的品牌数字、英文标题或图标字体可做字体子集（subset）；
- 多个静态字重可评估可变字体（variable font），Android 8/API 26 起支持；
- 低频字体可使用可信的字体提供方（Font Provider）或业务下载；
- 首屏和离线场景保留系统字体或随包回退字体；
- 字体许可证必须允许制作子集、重分发或远程提供。

字体子集需要保存字符清单、OpenType 排版特性、输入字体哈希值、工具版本和输出哈希值。只扫描现有文案会漏掉服务端文本、用户输入、日期数字、货币符号、emoji 回退字体与无障碍内容。

可变字体用一个文件承载字重、字宽和倾斜度等变化轴（axis），可能小于多份静态字体的总量，也可能因保留大量字形（glyph）和变化表而仍然较大。要比较产品实际使用的字形与变化轴；文件数量和大小是两回事。

Downloadable Fonts 把字体从 APK 转由字体提供方交付，成本只是换了地方：首次请求、提供方可用性、证书、缓存、离线与隐私或渠道限制都要测试。

### 资源路径缩短与第三方混淆

官方工具链之外，还有一类第三方混淆工具，代表是 AndResGuard。它通常改写资源路径、名称、`resources.arsc` 与 ZIP 压缩，和 R8 是两类工具，也不属于 Android 运行时的公开优化 API。引入前至少验证：

- 启动器、通知、App Widget、应用快捷方式与清单资源；
- `getIdentifier()`、反射 R 字段、JNI 与 WebView 协议；
- Dynamic Feature、语言/屏幕密度拆分与 `bundletool`；
- 资源热修、换肤、渠道重签和增量更新；
- APK 签名方案、`zipalign` 与 Native 库 ZIP 条目的 16 KB 对齐；
- 映射文件（mapping）保存，以及崩溃和监控事件中的资源名还原。

AAPT2 自身已有资源名折叠、路径缩短和稀疏编码能力。我们应优先让 AGP 管理官方构建流程；若手工调用 `aapt2 optimize`，必须在签名之前，并保留工具版本、配置和映射文件。

下面的命令展示 AAPT2 optimize 的三个独立开关：

```bash
"$AAPT2" optimize \
  --enable-sparse-encoding \
  --collapse-resource-names \
  --shorten-resource-paths \
  --save-obfuscation-map resource-map.pb \
  -o optimized-unsigned.apk \
  linked-unsigned.apk
```

这里沿用前面的 `AAPT2` 路径。先用 `"$AAPT2" optimize -h` 核对选项。旧的 `--resource-path-shortening-map` 已弃用，`--save-obfuscation-map` 写出的是包含资源名和路径映射的 protobuf 文件。原来读取路径文本的脚本也要换解析方式。

传了 `--enable-sparse-encoding`，表项也不一定会用稀疏编码。以 `android-17.0.0_r1` 的 [`TableFlattener.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/tools/aapt2/format/binary/TableFlattener.cpp#200) 为例，这个开关要求 `minSdk >= 32`，还要检查偏移能否编码、条目是否足够稀疏。独立安装的 Build Tools 可能有不同条件，开关是否生效，以构建所用工具版本为准。

输出仍是未签名中间 APK。归档映射，按 `zipalign`、`apksigner` 的顺序处理，再做安装和动态资源查找测试。不要拿已经签名的发布包再做一次资源改写。

### Dynamic Feature 与 Play Asset Delivery

动态特性模块可以包含代码、资源和 Native `.so` 库。把低频页面移过去时，基础模块保留入口和共享接口，等模块安装成功再访问实现。页面大图和文案可以一起移动，但模块标题若没有被基础模块代码引用，要用 `tools:keep` 显式保护，避免资源缩减误删。

Play Asset Delivery（PAD）用资产包交付游戏纹理、声音等素材，资产包只放数据，不放可执行代码。三种模式分别是：

| 模式 | 交付时机 | 应用假设 |
|---|---|---|
| install-time（安装时） | 安装应用时 | 启动即可访问，计入初装集合 |
| fast-follow（安装后自动下载） | 安装完成后自动开始 | 不阻塞进入应用，文件未必已到 |
| on-demand（按需） | 应用请求后 | 必须处理下载、失败、网络与空间 |

install-time 资产包随拆分 APK 交付。按 Play 的安装空间说明，安装或更新时至少要为这些包预留其合计大小两倍的可用空间。fast-follow 和 on-demand 资产包则以归档文件交付，在应用内部存储中展开。文件可能被移走或删除，使用前要重新查询位置和可用性，不要修改包内文件，以免影响增量更新。

PAD、Dynamic Feature 和 CDN 是交付策略，资源缩减处理的是可达性。把未使用素材放进按需资产包仍然浪费全量下载和存储；我们应先删除无用素材，再决定剩余内容何时交付。

### 建立资源体积回归报告

我们每次比较至少固定：

1. AGP、R8、AAPT2、Gradle、JDK 与 Build Tools；
2. 发布变体、产品风味（product flavor）、`minSdk`、目标设备和渠道；
3. 资源依赖、变体覆盖顺序（variant overlay）、生成资源与翻译输入；
4. 代码和资源缩减、保留/丢弃规则、AAPT2 `optimize` 与名称混淆；
5. AAB 拆分配置、Dynamic Feature、Asset Pack 与压缩配置；
6. 签名、`zipalign` 对齐、设备规格文件（device spec）和可重复构建条件。

#### CI 应保存什么

我们建议 CI 保存下列制品或指标，右列是各自的用途：

| 制品或指标 | 用途 |
|---|---|
| APK、AAB、APKS 归档与 SHA-256 摘要 | APKS 是 `bundletool` 输出的 APK Set 归档；摘要让报告对应唯一发布输入 |
| `resources.arsc` 大小 | 观察表结构趋势 |
| `res/` / `assets/` 增长最多的文件 | 定位文件增量 |
| 按类型和配置统计的资源项数量 | 发现语言、密度、样式配置膨胀 |
| 资源缩减报告与保留规则文件 | 解释删除和保留 |
| 资源路径/名称映射表（mapping） | 支持诊断与协议兼容 |
| 代表设备规格对应的下载量 | 区分上传包与用户交付集合 |
| 图片视觉/解码基准 | 防止用质量和首帧换字节 |
| 多语言、多密度、夜间模式和平板测试 | 防止资源限定符回退错误 |

门禁可同时设置绝对预算和相对增量预算。资源总量不变也可能出现风险：默认字符串被删、夜间模式图片错误回退、低版本只剩 AVIF、语言拆分包未补装。这些问题要在发布产物测试里发现。

#### 一次资源增长排查

如果同一台 `arm64-v8a`、`xxhdpi`、简体中文设备的首装下载估算值上升了，我们按下面的顺序查：

1. 用 `bundletool get-size total` 确认变化属于该设备交付集合；
2. 比较 APK 条目，区分增量来自 `resources.arsc`、`res/`、`assets/` 还是动态特性模块；
3. 若资源表增长，比较资源项、配置、字符串和样式。若文件增长，按路径和内容哈希排序；
4. 对照新增依赖、翻译、生成资源和资源覆盖关系；
5. 检查资源缩减是否关闭、保留规则是否扩大、R8 代码保留规则是否间接留下资源；
6. 对图片、字体和媒体做格式/内容归因；
7. 优化后运行低版本、语言、密度、夜间模式、平板、动态资源和离线测试；
8. 保存 APK Set、映射表、报告与视觉基准。

大图来自明确的产品功能时，可以接受有依据的增长，再从重复素材、未使用翻译或过宽的保留规则中削减。直接修改 `resources.arsc` 二进制字节，我们不把它当作常规补救措施。

### 资源相关的平台源码

[`ResourceTypes.h`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/androidfw/include/androidfw/ResourceTypes.h) 定义二进制 XML、字符串池与资源表数据块（resource table chunk）。[`AssetManager2.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/androidfw/AssetManager2.cpp) 组合 APK 资产、加载资源表，并按设备配置查找资源值。

AAPT2 的 [`ResourceTable.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/tools/aapt2/ResourceTable.cpp) 管理资源包、类型、资源项和按配置区分的值。它属于构建期工具源码，设备上的 `AssetManager2` 读取编译结果；AAPT2 的增量编译优化属于构建期，和设备上的运行时行为变化是两回事。

切换语言或夜间模式会改变资源选择。要确认哪些文件真正从交付包里消失了，仍要对比两版设备 APK 集。

这些结论都落在 Android 工具链和框架层，与 Linux 内核专有机制、文件系统压缩或某个 CPU 调频策略（governor）无关。资源文件读取会经过虚拟文件系统（VFS）和页缓存（page cache），而资源格式、限定符与缩减结果由工具链和框架层决定。

### 常见错误

#### 把 `resources.arsc` 当成图片压缩包

它主要保存资源表、`values` 资源和文件路径。图片字节通常位于 APK 的 `res/` 条目中，二者要分开统计。

#### 认为 AAPT2 会按图片内容自动去重

资源合并处理相同资源键和覆盖关系。不同名称但内容哈希相同的文件，仍需由工程侧确认语义后统一引用。

#### 给 `minSdk 26` 应用只留 AVIF

AVIF 平台支持从 Android 12（API 31）开始。低版本要提供 WebP/PNG 回退资源，或由应用自行解码。

#### 把 VectorDrawable 用于复杂照片

VectorDrawable 适合路径图形。复杂路径可能扩大 XML，并增加资源实例化（inflate）和绘制成本。

#### 打开严格资源缩减模式后只测启动

动态主题、通知、桌面小组件（widget）、服务端下发页面和低频特性可能数天后才访问资源。测试必须覆盖这些动态访问约定。

#### 删除一套密度资源就认定没有性能代价

系统会回退并缩放其他密度的资源。下载量、清晰度、解码内存和绘制成本要一起测量。

#### 关闭语言拆分却仍按 AAB 默认收益估算

所有语言进入基础模块或动态特性模块后，设备下载集合会变化。要重新生成 APK Set 再估算。

#### 把 `assets/` 改名成 `res/raw/` 当作压缩

目录改变的是寻址和编译语义，内容字节保持原样。

#### 对签名 APK 再跑 7zip 或 AAPT2

ZIP 条目发生变化会破坏签名和对齐。所有转换必须进入受支持的签名前构建阶段。

#### 只保留资源映射表，不保存发布包

资源映射表必须与同一次构建的二进制和资源表绑定。工具版本相同，也要回到原发布 APK/APKS 才能对应。

### 资源部分的延伸阅读与源码位置

- [25.11 App Bundle 与按需分发](11-app-bundle-delivery.md)：配置 APK、Dynamic Feature 与 PAD 的交付方式。

一手资料：

- [AGP 9.3 release notes](https://developer.android.com/build/releases/agp-9-3-0-release-notes)：9.3 的兼容范围与资源优化变更。
- [AGP API updates](https://developer.android.com/build/releases/gradle-plugin-api-updates)：AGP 8.8—9.3 资源 DSL 的迁移路径。
- [AAPT2 command reference](https://developer.android.com/tools/aapt2)：compile、link、dump、diff 与 optimize。
- [apkanalyzer command reference](https://developer.android.com/tools/apkanalyzer)：命令位置、APK 文件列表与体积比较。
- [Enable app optimization](https://developer.android.com/topic/performance/app-optimization/enable-app-optimization)：AGP 8.12—9.3 的协同资源缩减（optimized resource shrinking）。
- [Customize resources to keep](https://developer.android.com/topic/performance/app-optimization/customize-which-resources-to-keep)：`tools:keep`、`tools:discard` 与资源缩减 DSL。
- [Tools attributes](https://developer.android.com/studio/write/tool-attributes)：safe/strict resource shrink mode。
- [Reduce app size](https://developer.android.com/topic/performance/reduce-apk-size)：APK 资源结构、WebP、VectorDrawable 与屏幕密度。
- [Reduce image download sizes](https://developer.android.com/develop/ui/views/graphics/reduce-image-sizes)：AVIF 在 Android 12 的支持情况与图片编码。
- [App Bundle format](https://developer.android.com/guide/app-bundle/app-bundle-format)：语言和屏幕密度配置 APK。
- [Configure the base module](https://developer.android.com/guide/app-bundle/configure-base)：AAB split 控制与应用内语言。
- [Play Asset Delivery](https://developer.android.com/guide/playcore/asset-delivery)：install-time、fast-follow、on-demand 与非代码资产的范围。
- [Font resources](https://developer.android.com/guide/topics/resources/font-resource)：bundled 与 downloadable font。
- [Variable fonts in Compose](https://developer.android.com/develop/ui/compose/text/fonts#variable-fonts)：Android 8+ variable font。
- [ApplicationAndroidResources](https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/dsl/ApplicationAndroidResources)：`localeFilters` 与资源打包 DSL。
- [AOSP `ResourceTypes.h` @ Android 17](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/androidfw/include/androidfw/ResourceTypes.h)：二进制 XML 与资源表数据块。
- [AOSP `AssetManager2.cpp` @ Android 17](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/androidfw/AssetManager2.cpp)：运行时资源表加载与配置选择。
- [AOSP `ResourceTable.cpp` @ Android 17](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/tools/aapt2/ResourceTable.cpp)：AAPT2 构建期资源模型。

### 资源相关的平台与工具链版本

| 版本 | 与资源体积相关的边界 |
|---|---|
| Android 5.0（API 21） | 平台支持拆分 APK；AAB 后来以此为基础按设备配置交付资源 |
| Android 8.0（API 26） | 平台支持随应用打包或下载的字体，以及可变字体使用场景；早于本文 Android 10—17 的适用范围 |
| Android 12（API 31） | 平台支持 8 位基线 AVIF 解码，10 位解码为可选能力；低版本仍需回退资源 |
| Android 13（API 33） | 提供系统级应用语言设置；语言清单与拆分策略需要协同配置 |
| AGP 8.8 | `resourceConfigurations` 弃用；应用语言过滤迁移到 `androidResources.localeFilters` |
| AGP 8.12/8.13 | 可显式启用协同资源缩减流程 |
| AGP 9.0 | 使用旧版 DSL 启用资源缩减时，默认采用协同资源缩减流程 |
| AGP 9.3 | 新的 `optimization` DSL 同时启用代码与资源优化 |
| Android 17（API 37） | `android-17.0.0_r1` 的 `AssetManager2` 按当前配置在已安装资源表中查找候选项 |

## 全文小结

回到开头的按需功能。我们用同一套发布配置，给同一台代表设备分别估算首装和装完该功能后的下载量。如果只有首装变小，报告里就写清哪些内容推迟了下载。

要找出真正少了哪些字节，我们先比较两版设备 APK 集。DEX 看哪些类和方法还可达、哪些规则保留了它们；原生库按 ABI 比较发布 ELF，另查符号制品和页对齐；资源要对照资源表、文件内容、限定符和拆分策略。最后保留两版制品和差异报告，再核对安装占用、运行时映射和功能兼容性。
