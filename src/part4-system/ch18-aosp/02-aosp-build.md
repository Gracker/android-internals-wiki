---
title: AOSP 源码编译与调试环境
chapter: '18.2'
status: finalized
applicable_versions: Android 11 (API 30) - Android 17 (API 37)
last_verified: '2026-12-23'
last_verified_against: AOSP android-17.0.0_r1 + Repo stable + official build/Cuttlefish docs + android17-6.18-2026-06_r6 (source and documentation review)
last_idle_audit_at: '2026-12-23T14:47:19+08:00'
confidence: high
sources:
- type: official
  path: https://source.android.com/docs/setup/start/requirements
- type: official
  path: https://source.android.com/docs/setup/download
- type: official
  path: https://source.android.com/docs/setup/about/faqs
- type: official
  path: https://source.android.com/docs/setup/build
- type: official
  path: https://source.android.com/docs/setup/build/building
- type: official
  path: https://source.android.com/docs/setup/test/running
- type: official
  path: https://source.android.com/docs/devices/cuttlefish/get-started
- type: official
  path: https://source.android.com/docs/devices/cuttlefish/webrtc
- type: official
  path: https://android.googlesource.com/platform/packages/modules/adb/+/android-17.0.0_r1/docs/user/adb.1.md
- type: official
  path: https://source.android.com/docs/core/architecture/configuration/add-system-properties
- type: official
  path: https://source.android.com/docs/core/architecture/configuration/sysprops-apis
- type: official
  path: https://source.android.com/docs/setup/build/building-kernels
- type: official
  path: https://source.android.com/docs/core/architecture/kernel/gki-android17-6_18-release-builds
- type: official
  path: https://developers.google.com/android/drivers
- type: official
  path: https://android.googlesource.com/platform/manifest/+/android-17.0.0_r1/default.xml
- type: official
  path: https://android.googlesource.com/platform/manifest/+/android-latest-release/default.xml
- type: official
  path: https://android.googlesource.com/tools/repo/+/refs/heads/stable/manifest_xml.py
- type: official
  path: https://source.android.com/docs/setup/build/feature-flagging/set-values
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/SystemProperties.java
- type: official
  path: https://android.googlesource.com/platform/system/fs/fs_mgr/+/android-17.0.0_r1/README.overlayfs.md
- type: official
  path: https://android.googlesource.com/platform/system/fs/fs_mgr/+/android-17.0.0_r1/fs_mgr_remount.cpp
- type: official
  path: https://source.android.com/docs/core/ota/apex
- type: official
  path: https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/fastboot/fastboot.cpp
section: '18.2'
tags:
- aosp
- build
- soong
- ninja
- emulator
- cuttlefish
- debug
related_chapters:
- '18.1'
- '16.7'
- '15.7'
---

# AOSP 源码编译与调试环境

读源码能推出一条路径“可能怎样运行”；要说清目标版本“当前怎样运行”，得靠构建、启动和测量这一整套过程。我们调试 Framework（Android 系统框架层） 时，走的正是这样一条链：固定源码版本，修改最小代码面，编译所属模块，把产物同步到匹配的设备镜像，再用测试、日志和 trace（性能轨迹） 验证。

> 源码基线：AOSP `android-17.0.0_r1`，Android 17 / API 37；内核 `android17-6.18-2026-06_r6`。

平台和内核分属两套独立的源码树与构建系统，两个 tag（固定源码快照的标签）也各自只在自己那套树里有效；平台仓库里的预编译 kernel 对应哪个 Android Common Kernel 提交，要在内核侧单独确认。


## 构建主机：先满足官方基线

我们先看官方对构建主机的要求：64 位 x86 Linux 主机、glibc 2.17 或以上、至少 400 GB 可用磁盘和至少 64 GB 内存。这里的 glibc 指 GNU C Library，是 Linux 的基础 C 运行库。

400 GB 里约 250 GB 是 checkout（检出的完整源码工作区），约 150 GB 是构建产物。做多 target、多工作树或内核构建时还要预留更多空间；这里的 target 指产品、发布配置与构建变体的组合。

官方给过两组构建时间样例：72 核、64 GB 内存的 Google 主机完成全量构建约 40 分钟，6 核、64 GB 主机约 6 小时。两组数字放在一起，用来说明硬件差距；任何一个具体 target 的耗时，还要看磁盘 I/O（输入输出）、内存带宽、远程文件系统、目标产品和当次依赖图。

软件方面还有几条约束：

- 官方文档在操作系统一节列出通用的 Linux 和 glibc 要求，在安装依赖一节又明确要求构建 Android 11 及以上版本使用 Ubuntu 18.04 或更新版本。所以换用其他发行版时，glibc 版本只是判断条件之一，构建环境是否可用还要看安装依赖一节的要求。
- AOSP 从 2021 年 6 月 22 日起不再支持 macOS 平台构建。
- 最新 release checkout 已携带 OpenJDK、Make 和 Python 3 预编译版本，直接使用即可。
- Cuttlefish 还依赖 KVM（Kernel-based Virtual Machine，Linux 内核虚拟机）。云主机和虚拟机要先确认嵌套虚拟化可用，并检查 `/dev/kvm` 权限。

下面的命令用于在 Ubuntu 18.04 及以上安装官方列出的基础依赖：

```bash
sudo apt-get update
sudo apt-get install git-core gnupg flex bison build-essential \
  zip curl zlib1g-dev libc6-dev-i386 x11proto-core-dev \
  libx11-dev lib32z1-dev libgl1-mesa-dev libxml2-utils \
  xsltproc unzip fontconfig repo
```

安装后运行 `repo version`，先看 `repo launcher version` 是否至少为 2.4。Repo launcher 是初始化工作区并下载完整 Repo 客户端的启动脚本。在新工作区执行 `repo init` 之前，看到 `<repo not installed>` 也可能只是完整客户端还没下载。初始化成功后，我们在该目录再运行一次 `repo version`，分别记录客户端、launcher 和 Python 的版本。


## 固定 Android 17 源码

拿源码有两条路：跟进最新代码，或者复现一个固定版本。日常构建和贡献代码时，官方推荐 Repo 使用清单分支 `android-latest-release`；看它的 `default.xml` 就能知道各项目默认跟踪哪个公开发布分支：2026-10-26 读到的默认 revision 是 `android17-release`，到 2026-12-23 已变为 `android17-qpr2-release`。所以要复现 Android 17 r1，我们直接指定平台 tag。

下面的命令创建固定在 `android-17.0.0_r1` 的平台 checkout：

```bash
repo init --partial-clone --no-use-superproject \
  -u https://android.googlesource.com/platform/manifest \
  -b android-17.0.0_r1
repo sync -c -j8
```

manifest 是一份 XML 清单，描述各个 Git 项目、存放位置和 revision（项目版本）。`--partial-clone` 请求按需获取对象，后续构建或 Git 操作仍可补下载。`repo sync -c` 按各项目的 revision 限制抓取范围；同步哪些项目，还取决于清单、项目组和命令行指定的项目。上面的命令没有指定单个项目，r1 清单的默认 revision 固定在 `refs/tags/android-17.0.0_r1`。如果初始化时选的是移动分支，`-c` 不会把它锁定在某次提交上。

`-j8` 来自官方示例，并发数可以按网络、文件系统和服务器响应调整，“CPU 核数的数倍”只是经验参考。

在工作区根目录导出各项目的当前提交，再拿 `platform/build` 对照一下：

```bash
repo manifest -r -o pinned-manifest.xml
git -C build/make rev-parse HEAD
git -C build/make describe --tags --always
```

r1 把 `platform/build` 检出到 `build/make`，再把其中的 `envsetup.sh` 链接到 `build/envsetup.sh`。`build/` 下还有 `build/soong` 等独立仓库。核对时，我们在 `pinned-manifest.xml` 里找到 `name="platform/build"`，把它的 `revision` 和 `rev-parse HEAD` 输出的完整提交号比较。`describe` 给出的标签描述或短提交号只方便人读。

`repo manifest -r` 记录各项目的 `HEAD`，不打包 Git 对象。比如我们在本地做了一次 cherry-pick，清单会记下新的提交号，另一台机器却可能从远端取不到这个提交。要按原提交号复现，得保留能取到该提交的仓库，或另存包含它和所需历史的 Git bundle。`repo status` 只列状态，未提交的修改要保存补丁，未跟踪的构建输入和外部二进制文件要另行归档，预编译依赖和工具还要记录摘要。


## Soong、Kati 与 Ninja 的职责

构建报错时，我们得先知道错误出在哪一层。AOSP 平台用 Soong 做构建：Soong 读取 `Android.bp`，Kati 处理仍留存的 `Android.mk`，两者生成构建图，Ninja 负责执行图里的具体命令。日常入口是构建环境提供的 `m`，直接调用 Ninja 的场合很少。

三层的故障表现各有位置：

- `Android.bp` 属性、模块名或可见性错误发生在 Soong 解析阶段。
- 遗留 `Android.mk` 的转换问题会出现在 Kati 阶段。
- 编译器、链接器和命令执行的失败由 Ninja 报出具体 action——失败的那一步构建命令。

改完构建描述，我们可以先跑一次结构校验：

```bash
m nothing
```

`m nothing` 只解析并验证构建结构。通过后仍要编译受影响的模块，才能发现执行代码生成、类型检查和链接时的错误。

平台构建还会限制 action 写源码树。生成代码、缓存和中间产物应写到构建输出目录；出现只读错误时，我们先修复生成路径和依赖声明，默认保持源码只读保护开启。

平台构建文档把 `Android.bp` 描述为语法接近 Bazel BUILD 文件。平台的常规构建入口仍是 Soong；Android Common Kernel 走的是 Kleaf（基于 Bazel 的 Android 内核构建规则）。在平台树里看到 Bazel 文件时，构建命令仍按平台这一套来用。

<!-- gracker-diagram: ch18-02-04-build-roles -->
![Soong 与 Kati 生成图，Ninja 执行](../../assets/diagrams/ch18/ch18-02-04-build-roles.png)

图：Soong 与 Kati 负责各自规则，平台入口组合依赖图，再由 Ninja 执行具体 action。 m nothing 只验证结构，不替代编译和链接；生成产物应写到构建输出目录。

## lunch 的产品、发布配置与构建变体

固定 r1 的 `lunch` 推荐显式传入三个空格分开的参数；旧的连字符格式仍作为兼容语法保留：

```text
lunch product_name release_config build_variant
# Legacy syntax is still accepted:
lunch product_name-release_config-build_variant
```

- `product_name` 选择产品，例如 `aosp_cf_x86_64_only_phone`。
- `release_config` 选择发布配置，例如 `aosp_current`。它指定 feature launch flag（功能开关）的值和读写权限。排查设备上的实际行为时，还要区分 `READ_ONLY` 和 `READ_WRITE`，后者的值可以在运行时调整。
- `build_variant` 选择 `user`、`userdebug` 或 `eng`。

我们先在当前 shell 里加载构建环境，再用官方文档给出的 Cuttlefish target 做一次完整构建：

```bash
source build/envsetup.sh
lunch aosp_cf_x86_64_only_phone aosp_current userdebug
m
```

`envsetup.sh` 会把 `lunch`、`m` 等命令加载到当前 shell，所以每个新 shell 都要重新执行一次。`m` 在未指定 `-j` 时会自行选择并发度；先采用默认值，等主机上有了实测数据再调 `-jN`。

固定 tag 中产品与 release config 以 checkout 定义为准。r1 的无参数 `lunch` 会报 `No target specified`，交互菜单已移除；用 `lunch --help` 查看语法，并按提示使用 `list_products`、`list_releases`、`list_variants` 查候选。

省略 release/variant 时，r1 默认 `trunk_staging`/`eng`；我们的实验显式指定 `aosp_current`/`userdebug`。帮助文本里的默认值只当参考，是否适合当前产品要看它所在的 checkout；固定 r1 的 release map 将 `aosp_current` 解析到 `cp2a`，移动分支上可能不同。

配好之后核对实际 `TARGET_PRODUCT`、`TARGET_RELEASE`、`TARGET_BUILD_VARIANT`、`BUILD_ID` 与 `OUT_DIR`。r1 的 lunch 在 `_lunch_meat` 之后还会执行保存 leftovers 的步骤，后者的状态可能覆盖前者的失败码，所以外层退出码为 0 只说明整条命令跑完，错误输出和最终变量要单独看。

### 三种 build variant 怎么选

| Variant | 主要用途 | 性能数据边界 |
| --- | --- | --- |
| `user` | 生产配置、发布基线 | 最接近量产安全和调试配置，但缺少 root 调试能力 |
| `userdebug` | 平台开发、功耗与性能调试 | 可使用 adb root 等能力，仍与 `user` 存在配置差异 |
| `eng` | 日常功能开发、快速实验 | 调试检查和工具更多，不适合作为发布性能基线 |

改 Framework 时，我们通常在 `userdebug` 上完成定位和功能验证；要报告绝对性能数字，再换到匹配的 `user` 或量产构建复测。报告里要写清 `userdebug` 和 `user` 之间的差异；“足够接近”是印象，差异本身要落成文字。


## 模块编译与产物归属

`m` 会构建当前 lunch target；改动只涉及某个模块时，我们可以直接编译模块名：

```bash
m services
m surfaceflinger
```

模块名来自 `Android.bp` 的 `name`，和文件路径是两回事。同一个 Java 文件可能进入开机时加载的 boot jar（开机时加载的 Framework Java 包）、可独立更新的 APEX（系统组件包），或同时进入多个变体。改之前我们沿父目录、filegroup、defaults 与生成输入追踪 `Android.bp` 及依赖，确认文件属于哪个模块、装进哪个分区。

常见源码位置包括：

- `frameworks/base/core/java/android/view/`：Choreographer、ViewRootImpl 等 Framework 类。
- `frameworks/base/services/core/java/com/android/server/`：承载主要 Framework 服务的 `system_server` 实现。
- `frameworks/native/services/surfaceflinger/`：系统显示合成服务 SurfaceFlinger。
- `frameworks/native/libs/renderengine/`：SurfaceFlinger 使用的渲染后端 RenderEngine。
- `packages/modules/`：Mainline（可独立更新的系统模块） 模块源码，产物可能位于 APEX（可独立更新的系统组件包） 或 APK。

增量构建的耗时取决于改动触发的依赖图：Java API 变化、`Android.bp` 变化、生成代码、APEX、bootclasspath（运行时启动类路径）都可能扩大构建范围，耗时随改动浮动。

<!-- gracker-diagram: ch18-02-06-module-ownership -->
![源码、构建模块、安装位置与激活分开追踪](../../assets/diagrams/ch18/ch18-02-06-module-ownership.png)

图：沿源码输入追到 module、安装分区和激活方式，再决定增量构建范围。 模块名跟着模块定义走，目录名只是线索；API、生成输入和 bootclasspath 变化可扩大依赖图，同步成功后还要按激活条件确认新代码已在运行。

## 用 Cuttlefish 验证 Framework

Cuttlefish 是 AOSP 的标准虚拟设备。验证纯 AOSP 的 Framework 行为、系统服务、CTS（Compatibility Test Suite，兼容性测试套件）和自定义测试，我们都可以先在它上面做。

它与真机的差异集中在 HAL 和依赖具体硬件的部分：GPU 合成、热控制、SoC（System on a Chip，片上系统）调度、相机和功耗，这些结论仍然要以真机为准。

### 主机包与设备镜像的配对

启动 Cuttlefish 之前，先确认 KVM 就绪：

```bash
test -c /dev/kvm && test -r /dev/kvm && test -w /dev/kvm
ls -l /dev/kvm
```

第一条命令检查 `/dev/kvm` 是否为当前用户可读写的字符设备。`ls -l` 能看到权限位、所有者和所属组；要查 ACL（访问控制列表）的具体条目，可以用 `getfacl /dev/kvm`。即使 x86_64 主机有 `vmx` 或 `svm` 标记，设备节点也能读写，仍要启动虚拟设备，验证 KVM ioctl、运行权限和所需的嵌套虚拟化是否可用。

ARM64 Linux 主机可以运行匹配架构的 Cuttlefish 预编译镜像；平台源码构建文档对编译主机的要求仍是 x86_64。在这类主机上，“运行预编译虚拟设备”和“本地编译完整 AOSP”要分开记录。

首次配置主机时，按官方指南安装 `cuttlefish-base`、`cuttlefish-user` 等 Debian 包，把用户加入 `kvm`、`cvdnetwork`、`render` 组，再重启主机，让组权限、内核模块和 udev 规则生效。只解压 host package 的话，这些步骤仍然要做，主机驱动、KVM、依赖和网络也要逐项确认。

从 Android CI 下载与架构匹配的设备镜像和 `cvd-host_package.tar.gz`，两者必须来自同一 build。把镜像 ZIP 和主机包解压到同一目录，在这个目录里启动 Cuttlefish，再用包内的 ADB（Android Debug Bridge，主机与设备通信工具）检查设备：

```bash
HOME=$PWD ./bin/launch_cvd --daemon
./bin/adb devices
```

`HOME=$PWD` 只给这条启动命令指定运行目录，不会改掉当前 shell 的 `HOME`。不同版本的启动参数以同一 build 的说明为准。

Cuttlefish 启动后会自动向 ADB 注册设备，手工连接 `0.0.0.0:6520` 通常可以省略；`0.0.0.0` 表示监听地址，作为客户端目标时要填实际地址。多实例环境下，TCP 端口会随实例号变化。

默认启动以 `--start_webrtc` 启用 WebRTC 服务（浏览器实时音视频与控制协议）；服务就绪后，我们自己用浏览器访问 `https://localhost:8443` 就能看到设备。跨主机访问时，还要配置防火墙、TLS 加密连接，以及 WebRTC 使用的 TCP/UDP 端口；本地开发端口只暴露给可信网络。


### 编译、同步、重启

以 `services` 为例，先确认 `userdebug` 或 `eng` 设备的镜像和当前 lunch 输出匹配。多台设备同时在线时，每条 ADB 命令都要选同一个序列号。先编译模块，检查设备能否重新挂载分区：

```bash
m services && \
  adb root && \
  adb wait-for-device && \
  adb remount
```

先看 `adb remount` 的输出。r1 的 `fs_mgr_remount.cpp` 在 `reboot_later` 分支提示重启后也会返回成功。看到 `Now reboot your device for settings to take effect`，先按提示重启，再执行 `adb root`、`adb wait-for-device` 和 `adb remount`。如果只用 `&&` 串起所有命令，分区还没准备好，脚本就可能已经停了服务。

确认分区可写后，用 `adb sync -l system` 预览待复制的文件。`-l` 只列文件，不复制。`adb sync system` 从 `$ANDROID_PRODUCT_OUT` 同步 `system` 分区的文件，范围不限于刚编译的 `services`。核对清单后再停服务、同步并启动：

```bash
adb shell stop && \
  adb sync system && \
  adb shell start
```

如果同步失败，`&&` 后面的 `adb shell start` 不会执行。我们先查清哪些文件已写入，恢复到一致的版本后再启动服务。`adb sync` 的参数位置要填分区名，`framework` 这样的主机模块名和分区名是两回事。产物装在 `vendor`、`system_ext` 还是 `product`，先查安装路径再选分区。

如果改的是可更新的 APEX，`/data/apex` 里的更新可能覆盖系统预装版本。核对签名和版本后，通常用 `adb install <apex>` 做 staged 安装，重启后检查 `/apex/<apex_name>` 对应的活动版本。只有 `apex_manifest.json` 中的 `supportsRebootlessUpdate` 为 `true`，且没有进程在使用当前版本时，才考虑用 `--force-non-staged` 免重启更新。旧设备上的 flattened APEX 只能随常规 OTA 更新，这种形式从 Android 15 起已弃用。

改动 boot image、内核或 early-boot 代码时，要匹配整套镜像并完整重启。

固定 r1 的无参数 `stop`/`start` 经 `ctl.stop`/`ctl.start` 控制默认服务组，包含 netd、SurfaceFlinger、audioserver、zygote，双架构时还可能包含 zygote_secondary；zygote 之外，这些 native 服务同样会被重启。它中断的是网络、显示、音频和应用状态；bootloader、kernel、init 与 early-boot 路径则在这轮重启里保持原样。所以系统启动时延必须用完整重启测；服务重新注册之后，采样前我们还要另等明确的 ready 条件，确认业务就绪。

Native 服务能否单独重启，要核对 init 配置、依赖和 onrestart 动作。r1 的 surfaceflinger.rc 含 `onrestart restart --only-if-running zygote`，因此重启 SurfaceFlinger 还可能连带重启原本运行中的 zygote。所以做自动化采样时，我们要等进程、服务、窗口与业务 ready 状态重新确认后再采样——显示服务恢复时，原测试状态可能已经被这轮重启改掉。

<!-- gracker-diagram: ch18-02-09-sync-activation -->
![编译、同步、激活与就绪各自的条件](../../assets/diagrams/ch18/ch18-02-09-sync-activation.png)

图：构建成功后选择正确分区或 APEX 安装路径，再按组件条件重启并等待就绪。 stop/start 还涉及 native 服务；SurfaceFlinger 的 onrestart 可联动 zygote，完整开机要单独安排。

### 把测试纳入调试循环

源码改完，我们至少要过三层验证：

1. 编译所属模块和相关测试。
2. 运行定向 `atest` 或模块测试。
3. 在干净 Cuttlefish 实例复现目标路径，并留存 trace、日志和 build 信息。

下面的命令用测试模块名执行定向验证：

```bash
atest FrameworksServicesTests
```

`atest` 是 AOSP 的定向测试入口，会按测试配置选择 host/device、构建和运行步骤；纯 host 测试不需要设备安装。模块名要从目标目录的 `Android.bp` 或 `TEST_MAPPING`（声明目录相关测试的文件）确认；跑通了大型聚合测试，改动附近的单元测试仍然要补上。


## 调试信息：优先低扰动手段

### 日志与 Trace

在高频路径上加 Log 会改变锁竞争、调度和 I/O；Choreographer、Binder（Android 进程间调用机制）、SurfaceFlinger 这些路径尤其敏感。我们通常用临时日志确认控制流，进入测量阶段就把它移除，或改成受控的 trace 点。

动态日志级别要求目标代码读取相应属性且策略允许。`log.tag.Choreographer` 影响的是遵循该 log-tag 机制的调用，编译期固定的 DEBUG 常量或其他诊断开关不因此启用；属性可能被缓存，修改后是否立即生效，要看消费者什么时候读取。日志、trace 与额外抓栈的开销分别记录，时间戳对齐到明确时钟域之后再做关联。


### System properties

系统属性是全系统共享的键值配置，调试时想拿它当开关，就要受命名、类型、稳定性、所属分区、`property_contexts` 和 SELinux 规则控制。`property_contexts` 负责把属性名映射到安全上下文与数据类型；SELinux 是 Android 的强制访问控制机制。

在 shell 里写 `persist.debug.*` 之前，先确认策略允许。官方对 `persist` 前缀有两个要求：值必须跨重启保留，并且没有其他合适的存储方式。

平台新增属性时，流程包括：

1. 明确 owner（属性所属分区）、读写进程与跨分区稳定性。
2. 在 sepolicy（SELinux 策略源码）定义属性类型和访问规则。
3. 在 `property_contexts` 绑定名称、上下文与数据类型。
4. 优先用 `.sysprop` 描述文件和 `sysprop_library` 构建模块生成 Java、C++、Rust 类型安全 API。
5. 补充 API 文件、单元测试和拒绝访问测试。

r1 的 `android.os.SystemProperties` 不在普通应用的公开 SDK 里。平台代码直接用这个类时，范围限于本地属性。比如 `system` 和 `vendor` 要共享一个属性，或两个可独立更新的 Mainline 模块都要访问它，就必须把它定义为稳定的 Sysprop API，通过生成的接口读写。

读一个现有属性之前，我们先找到它的定义和消费者；`getprop` 里有值，只说明属性当前存在，目标代码是否会在运行时重新读取，要看代码本身。


### dumpsys

下面这些命令取得系统服务的当前快照：

```bash
adb shell dumpsys -l
adb shell dumpsys activity processes
adb shell dumpsys meminfo com.android.systemui
adb shell dumpsys gfxinfo com.android.systemui framestats
adb shell dumpsys SurfaceFlinger
```

`dumpsys` 通过 Binder 调用服务的 dump 接口，执行本身有开销；输出通常是某一时刻的状态或有限历史，适合作为连续 trace 的补充。分析卡顿时，我们可以先用 Perfetto 定位时间段，再用 `dumpsys` 拿到进程、内存、显示 Layer 或服务配置的细节。


## adb root、remount 与 OverlayFS

`adb root` 和 `adb remount` 面向 `userdebug`、`eng` 或明确支持调试的构建，量产 `user` 构建通常不提供同等能力。即使 `adb root` 成功，r1 的 remount 工具还会检查 `ALLOW_ADBD_DISABLE_VERITY`、`ro.debuggable` 和 bootloader 解锁状态。遇到 `Device must be bootloader unlocked`，先用 `adb shell getprop ro.boot.verifiedbootstate` 核对，r1 在这里要求值为 `orange`。

关闭 dm-verity（块级文件系统完整性校验）会降低设备保护，只用于隔离的开发设备。首次 remount 可能需要先关闭 verity 并重启：

```bash
adb root
adb disable-verity
adb reboot
adb wait-for-device
adb root
adb remount
```

是否直接 remount 或使用 OverlayFS，取决于文件系统类型、剩余空间和设备支持。OverlayFS 保留只读 lower，把修改写到可写 upper。重启后 upper 可能继续遮住原文件，也可能因存储错误被忽略或丢弃。尤其是用 bootloader fastboot 单刷分区时，系统可能没检测到这次刷写。重启后我们再核对挂载状态和目标文件的哈希，别只看刷写结果。

覆盖层还可能占用 OTA 所需的资源，更新引擎因此跑不起来。动态分区扩容失败时，也要检查 `scratch` 分区是否占用了所需空间。`adb enable-verity` 会清理 OverlayFS 覆盖层，需要保留的调试修改先另行保存。至于第一阶段的 init（first stage init）和 ramdisk，这层覆盖管不到它们。

单文件 push 的风险高于分区同步：类路径里可能还留着 dexpreopt（构建期 DEX 预编译）产物、架构变体、映射表或关联 APEX。稳妥的做法是先确认 Soong 的安装路径，用对应分区的 `adb sync`，再按组件的激活条件执行重启。

<!-- gracker-diagram: ch18-02-14-overlay -->
![OverlayFS 合并视图与跨重启覆盖状态](../../assets/diagrams/ch18/ch18-02-14-overlay.png)

图：OverlayFS 将只读 lower 与可写 upper 合并，开发修改可能跨重启继续遮住原分区内容。 remount 是否走 overlay 由设备决定；换镜像后旧覆盖层的去留要单独确认，enable-verity 等恢复流程需核对结果。

## Pixel 真机：先核对四个条件

SoC 调度、热、GPU、相机和功耗的量产结论只能来自真机。把自编译 AOSP 刷入 Pixel 前，需要同时确认：

1. 当前平台 tag 中存在目标产品和 lunch 配置。
2. driver binaries（设备专用闭源支持文件）与设备、平台 build 匹配。
3. bootloader 和 radio 固件满足该系统镜像要求。
4. 已备份全部数据。若 bootloader 仍锁定，先在开发者选项里启用 OEM unlocking（允许解锁引导加载程序）。用 ADB 进入引导加载程序时，还要启用 USB 调试。

AOSP 可直接面向 Cuttlefish 构建；物理设备还需要与产品、系统 build 和固件匹配的专用支持文件。Pixel drivers 页面提供 vendor image 等文件，历史包也可能是自解压脚本。脚本向源码 `vendor/` 目录安装哪些内容，以包内说明为准。Google 限定这些文件仅供个人设备按随附许可使用，不得再分发。页面列过某型号，只说明提供过某些版本的二进制；固定 Android 17 tag 里有没有对应产品配置，要回到 checkout 的 lunch 配置确认。


**解锁会清除设备上的全部用户数据，包括应用私有数据和照片。`fastboot flashall -w` 也会请求清除用户数据。** 先备份并移除个人数据和生产凭据，记下匹配的 factory image（官方出厂镜像），准备好官方恢复路径。

我们在选好目标产品的构建 shell 中，先让设备进入 Fastboot 模式。等设备切换完成，再核对序列号：

```bash
adb reboot bootloader
fastboot devices
```

如果 bootloader 仍锁定，执行 `fastboot flashing unlock` 并在设备端确认。已解锁的设备跳过这一步。刷写前确认设备仍在 Fastboot 模式，必要时重新进入。我们再次用 `fastboot devices` 核对目标，确认 `$ANDROID_PRODUCT_OUT` 指向匹配的产品输出后，再执行 `fastboot flashall -w`。实际擦除或格式化哪些分区，取决于 fastboot 和设备实现。

## 修改 Android 17 内核时使用独立构建

AOSP 平台树里主要是预编译 kernel binary；完整的 kernel 源码、工具链和构建规则在独立的 kernel checkout 里。Android 17 的 GKI（Generic Kernel Image，通用内核镜像）新分支是 `android17-6.18`，本文选择的分析/复现实验快照为 `android17-6.18-2026-06_r6`，不是该分支唯一或最新 release。

`android17-6.18-2026-06` 分支有单独的维护期限。按官方发布表，从 2027-01-01 起，只有合作伙伴明确请求修复 Android 安全公告（ASB）列出的安全问题，才可申请重新出包（respin）；从 2027-10-01 起分支弃用，不再接受这类请求。这些日期针对整个 6 月分支，和选哪个 tag 复现实验是两回事。

Android 13 引入了 Bazel/Kleaf，具体支持情况要看内核分支。Android 14 起不再支持 `build.sh`。在独立的内核工作区根目录，典型的 GKI arm64 distribution target 是：

```bash
tools/bazel run //common:kernel_aarch64_dist
```

这条命令运行 Kleaf 的标准 distribution target，产出一组可分发的内核产物。我们要复现 r6，还要确认 common 仓库的精确 tag、manifest revision、Kleaf 配置和输出摘要。

单个 GKI Image 只是内核镜像：设备的 vendor modules（厂商内核模块）、DTBO 设备树覆盖镜像和 `vendor_boot` 分区都在它之外。签名与 KMI（Kernel Module Interface，内核模块接口）的兼容性处理同样要单独完成。

Cuttlefish 可以用 `cvd create` 指定 kernel 和 initramfs（启动早期的内存文件系统）产物，适合验证 Android Common Kernel 与平台的组合。物理设备还要加上厂商模块和设备启动链——GKI Image 只是完整方案的一部分。

<!-- gracker-diagram: ch18-02-16-kernel-build -->
![平台预编译内核与独立 Kleaf 构建](../../assets/diagrams/ch18/ch18-02-16-kernel-build.png)

图：平台可使用预编译 kernel；修改内核时进入独立源码、工具链和 Kleaf 构建，再配套启动资源验证。 本文 r6 是固定快照，取自该分支众多 release 之一；Image 之外还要补齐 vendor modules、DTBO、签名和完整启动链。

## 性能实验的构建记录

每次实验，我们至少保存这些字段：

| 类别 | 字段 |
| --- | --- |
| <span style="white-space:nowrap">平台源码</span> | manifest、tag、local diff、build ID |
| <span style="white-space:nowrap">构建配置</span> | product、release config、variant、关键 aconfig（平台功能开关配置）与 build flags |
| <span style="white-space:nowrap">运行设备</span> | serial、build fingerprint、页大小、SELinux/verity 状态 |
| <span style="white-space:nowrap">运行时</span> | ART/Mainline 模块版本、是否 remount、是否有额外日志 |
| <span style="white-space:nowrap">内核</span> | `uname -a`、GKI tag、vendor modules、启动参数 |
| <span style="white-space:nowrap">测试</span> | 用例 revision、数据集、轮次、温度与电源条件 |

`userdebug`、Cuttlefish、remount、附加 Log、关闭 verity 都会改变环境。我们把这些信息留在报告里，其他人才能判断结果适合功能验证、方向判断，还是量产性能结论。


## 常见故障判断

### `lunch` 找不到 target

先确认本 shell 已加载当前 checkout 的 envsetup，再用 `lunch --help` 与候选列表核对 product/release/variant。固定 r1 的空格参数和旧三段式都可用，无参数菜单已经移除；省略参数的默认值和其他分支配置只当参考，当前产品的有效组合以本 checkout 的定义为准。

### `m` 没有重编修改文件

检查文件是否属于预期的 Soong module，生成源码是否来自另一输入，当前 `OUT_DIR` 是否对应同一 target，以及设备上是否仍运行旧分区或旧 APEX——修改路径与安装模块没有一一对应关系。

### 同步后行为没有变化

用 `adb shell` 检查设备端文件哈希和 build fingerprint，确认同步分区正确。APEX、boot jar、native service 和 early-boot 代码需要不同的激活方式，`stop` / `start` 只覆盖其中一部分。

### Cuttlefish 结果和真机不同

先确认差异落在 HAL、kernel、GPU、thermal（热管理）、Power HAL 还是 vendor service。纯 Framework 状态机适合在 Cuttlefish 上复现；硬件相关的性能问题，我们要回到目标设备上看。


## 参考资料

- [r1 平台清单：项目路径与链接](https://android.googlesource.com/platform/manifest/+/android-17.0.0_r1/default.xml) · [移动分支的默认 revision](https://android.googlesource.com/platform/manifest/+/android-latest-release/default.xml)
- Repo：[项目组与 linkfile](https://android.googlesource.com/tools/repo/+/refs/heads/stable/docs/manifest-format.md) · [sync 的抓取范围](https://android.googlesource.com/tools/repo/+/refs/heads/stable/subcmds/sync.py) · [导出 HEAD](https://android.googlesource.com/tools/repo/+/refs/heads/stable/manifest_xml.py) · [Git bundle](https://git-scm.com/docs/git-bundle)
- [发布配置与功能开关权限](https://source.android.com/docs/setup/build/feature-flagging/set-values)
- [GNU ls 的长格式](https://www.gnu.org/software/coreutils/manual/html_node/What-information-is-listed.html) · [getfacl](https://man7.org/linux/man-pages/man1/getfacl.1.html)
- [r1 SystemProperties 的使用范围](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/SystemProperties.java)
- [r1 Fastboot：设备列表、产品输出与清除数据](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/fastboot/fastboot.cpp)
- [r1 envsetup：lunch 参数、默认值与菜单移除](https://android.googlesource.com/platform/build/+/android-17.0.0_r1/envsetup.sh)
- [r1 release 配置映射](https://android.googlesource.com/platform/build/release/+/android-17.0.0_r1/release_config_map.textproto)
- [r1 OverlayFS 与 remount](https://android.googlesource.com/platform/system/fs/fs_mgr/+/android-17.0.0_r1/README.overlayfs.md)
- [r1 remount 的解锁检查、重启提示与返回值](https://android.googlesource.com/platform/system/fs/fs_mgr/+/android-17.0.0_r1/fs_mgr_remount.cpp)
- [r1 stop/start 服务组](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/toolbox/start.cpp)
- [APEX 安装与激活](https://source.android.com/docs/core/ota/apex)
- [Atest](https://source.android.com/docs/core/tests/development/atest)
- [AOSP 构建主机要求](https://source.android.com/docs/setup/start/requirements)
- [下载 Android 源码](https://source.android.com/docs/setup/download)
- [AOSP FAQ：android-latest-release](https://source.android.com/docs/setup/about/faqs)
- [AOSP 构建系统概览](https://source.android.com/docs/setup/build)
- [构建 Android](https://source.android.com/docs/setup/build/building)
- [Fastboot 与刷写](https://source.android.com/docs/setup/test/running)
- [Cuttlefish 入门](https://source.android.com/docs/devices/cuttlefish/get-started)
- [Cuttlefish WebRTC](https://source.android.com/docs/devices/cuttlefish/webrtc)
- [`android-17.0.0_r1` adb man page](https://android.googlesource.com/platform/packages/modules/adb/+/android-17.0.0_r1/docs/user/adb.1.md)
- [添加系统属性](https://source.android.com/docs/core/architecture/configuration/add-system-properties)
- [Sysprop API](https://source.android.com/docs/core/architecture/configuration/sysprops-apis)
- [构建 Android kernel](https://source.android.com/docs/setup/build/building-kernels)
- [android17-6.18 GKI release builds](https://source.android.com/docs/core/architecture/kernel/gki-android17-6_18-release-builds)
- [Pixel driver binaries](https://developers.google.com/android/drivers)
