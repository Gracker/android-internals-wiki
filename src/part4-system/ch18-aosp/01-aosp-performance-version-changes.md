---
title: AOSP 性能优化与 Android 版本变更
section: '18.1'
chapter: '18.1'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37，含文中注明的 37.1、37.2 差异)
last_verified: '2026-12-30'
last_source_verified_at: '2026-12-30'
last_rework_at: '2026-12-29T17:42:11+08:00'
last_idle_audit_at: '2026-12-12'
last_verified_against: AOSP android-17.0.0_r1 + android17-6.18-2026-06_r6; Android 12–17 behavior changes, API 37 and 37.2 references, Play 16 KB guidance and PerfettoSQL
verification_scope_note: 2026-12-12 全文检查版本与结论一致性，重点复核 Android 17 内存限制、MessageQueue、ProfilingTrigger、JobScheduler、ART 分代门槛及 16 KB 兼容要求。2026-12-29 对照 Android 12 行为文档、Android 17 源码、内核及 API 文档，复核通知跳板、滚动回弹、kernel panic、原生库对齐及跨版本术语的适用条件。2026-12-30 复核队列选型与等待、配置重建、分代回收、触发采集、作业诊断、内存限制和网络适配，区分 r1 与小版本契约。未执行设备性能测试。
confidence: high
tags:
  - aosp
  - methodology
  - version-changes
  - behavior-changes
  - api-evolution
  - migration
  - performance-api
  - api37
related_chapters:
- '16.2'
- '16.3'
- '16.5'
- '16.7'
- '18.2'
- '18.3'
- '1.2'
- '2.1'
- '4.5'
- '5.3'
- '6.3'
- '9.1'
- '14.1'
- '15.7'
- '1.8'
- '4.6'
- '8.2'
- '17.1'
consolidated_from:
- 16.1 Google 官方的性能优化思路中的平台方法、工具选择与设备验证边界
- src/part4-system/ch18-aosp/01-google-optimization.md
- src/part4-system/ch18-aosp/02-version-changes.md
- src/part4-system/ch18-aosp/05-android17-api37-performance-changes.md
sources:
- type: official
  path: https://developer.android.com/topic/performance/overview
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17
- type: official
  path: https://source.android.com/docs/core/ota/modular-system
- type: official
  path: https://source.android.com/docs/core/architecture/kernel/android-common
- type: official
  path: https://source.android.com/docs/core/runtime/configure
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/java/com/android/server/SystemServer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/ProcessState.cpp
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/collector/mark_compact.cc
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/
- type: official
  path: https://developer.android.com/about/versions/12/behavior-changes-12
- type: official
  path: https://developer.android.com/about/versions/12/behavior-changes-all
- type: official
  path: https://developer.android.com/about/versions/13/features
- type: official
  path: https://developer.android.com/about/versions/14/behavior-changes-all
- type: official
  path: https://developer.android.com/about/versions/14/behavior-changes-14
- type: official
  path: https://developer.android.com/about/versions/15/behavior-changes-15
- type: official
  path: https://developer.android.com/about/versions/16/features
- type: official
  path: https://developer.android.com/about/versions/16/behavior-changes-16
- type: official
  path: https://developer.android.com/about/versions/17/release-notes
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/about/versions/17/changes/messagequeue
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/reference/android/os/PerformanceHintManager.Session
- type: official
  path: https://source.android.com/docs/core/architecture/16kb-page-size/16kb
- type: official
  path: https://source.android.com/docs/core/interaction/neural-networks
- type: source
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: official
  path: https://android-developers.googleblog.com/2026/02/under-hood-android-17s-lock-free.html
- type: official
  path: https://developer.android.com/about/versions/17/features
- type: official
  path: https://developer.android.com/reference/android/app/job/JobScheduler
- type: official
  path: https://developer.android.com/guide/topics/resources/runtime-changes
- type: official
  path: https://developer.android.com/about/versions/17/changes/ff-restrictions-ignored
- type: official
  path: https://developer.android.com/privacy-and-security/security-config
- type: official
  path: https://developer.android.com/privacy-and-security/local-network-permission
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: official
  path: https://developer.android.com/about/versions/17/changes/bg-audio
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/CombinedMessageQueue/MessageQueue.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/attrs_manifest.xml
- type: source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/runtime.cc
- type: source
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/framework/java/android/app/job/JobScheduler.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/panic.c
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/notification/NotificationManagerService.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/PendingIntent.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/widget/EdgeEffect.java
- type: source
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker_phdr.cpp
- type: official
  path: https://source.android.com/docs/core/runtime/gc-debug
- type: official
  path: https://developer.android.com/reference/android/app/AlarmManager
- type: official
  path: https://developer.android.com/develop/ui/views/notifications/notification-permission
- type: official
  path: https://developer.android.com/reference/android/app/Service
- type: official
  path: https://developer.android.com/about/versions/13/behavior-changes-13
- type: official
  path: https://developer.android.com/reference/android/os/WorkDuration
- type: official
  path: https://developer.android.com/reference/android/content/pm/PackageManager
- type: official
  path: https://developer.android.com/ndk/guides/neuralnetworks
- type: official
  path: https://developer.android.com/guide/topics/manifest/uses-feature-element
- type: official
  path: https://developer.android.com/reference/android/os/PowerManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger.Builder
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION
- type: official
  path: https://developer.android.com/guide/app-compatibility/test-debug
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/Android.bp
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Looper.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Message.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/pm/pkg/component/ParsedActivityUtils.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityRecord.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/DisplayContent.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/WindowManager.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/AppCompatRecreateOnConfigChangePolicy.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/NetworkSecurityConfig/platform/src/android/security/net/config/NetworkSecurityConfig.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/NetworkSecurityConfig/platform/src/android/security/NetworkSecurityPolicy.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
- type: source
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingResult
- type: official
  path: https://developer.android.com/games/optimize/adpf/gamemode/gamemode-api
- type: official
  path: https://developer.android.com/reference/android/app/PendingIntent
- type: official
  path: https://developer.android.com/blog/posts/android-17-is-here
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/timeout
- type: official
  path: https://developer.android.com/reference/android/os/PerformanceHintManager
- type: official
  path: https://source.android.com/docs/core/perf/cached-apps-freezer
- type: official
  path: https://source.android.com/docs/core/perf/lmkd
- type: official
  path: https://source.android.com/docs/core/architecture/partitions/vendor-boot-partitions
last_consolidated_at: '2026-08-24'
---

# AOSP（Android Open Source Project，Android 开源平台） 性能优化与 Android 版本变更

多个 App 同时掉帧，该改应用还是改平台？如果它们都在等同一个系统服务，优化公共路径可能让整台设备受益。改错了，原本正常的应用也可能遇到兼容性、稳定性、功耗或安全问题。

我们先看怎样定位、验证和交付一项 AOSP 性能改动，再按 Android 12—17 的版本变化检查应用适配。ART（Android Runtime，Android 运行时）、Binder（Android 的进程间通信机制）、图形和内核的具体机制见各专题。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

动手前先固定源码标签和设备构建。即使两台设备都跑 Android 17，系统模块、内核和功能开关也可能不同。先把这些差异记下来，才好判断成本落在应用、Framework、运行时、原生服务还是内核。

## 从现象到源码层级和责任模块

### 先判断问题是否属于平台

先找对照。其他 App 做同样的事也慢吗？慢的时候，它们在等同一个依赖吗？线索指向公共路径，或者 App 按公开接口和文档约定确实避不开这个问题时，才值得优先考虑改平台。

| 现象 | 更像应用问题的证据 | 更像平台问题的证据 |
| --- | --- | --- |
| <span style="white-space:nowrap">冷启动慢</span> | 主线程业务初始化、同步 I/O、依赖注入占主导 | 多个应用共同等待 system service、ART 或存储公共路径 |
| <span style="white-space:nowrap">掉帧</span> | View 遍历、图片解码、每帧分配集中在单个应用 | 同机多应用出现相同合成、调度或驱动等待 |
| <span style="white-space:nowrap">Binder 延迟</span> | 调用次数过多、事务过大、服务端业务锁 | 多个调用方同时遇到线程池、driver 或公共服务拥塞 |
| <span style="white-space:nowrap">内存压力</span> | 单个进程缓存、泄漏或对象峰值异常 | reclaim、LMKD、freezer 或产品参数使整机工作集反复失效 |
| <span style="white-space:nowrap">后台任务延迟</span> | 约束、配额或生命周期使用错误 | 平台 controller、时钟或状态传播出现回归 |

表里的几个术语先交代一下：system service 指运行在系统进程、向 App 或其他系统组件提供能力的服务，reclaim 是内核回收内存页，freezer（系统冻结进程的机制）会暂时冻结适合的后台进程，LMKD（Low Memory Killer Daemon）则在内存压力下选择要终止的进程。platform controller 是判断后台任务何时满足运行条件（依赖何时算就绪）的控制模块。

一次 trace（按时间记录线程、进程和系统事件的运行轨迹）只能解释这次采样。我们先在同一台设备、同一系统版本上换一个 App 做对照，再分别换系统版本和设备。对于允许切换的兼容性变更，还可以在可调试构建上逐项开关，观察同一处等待是否随之出现或消失。

<!-- gracker-diagram: ch18-01-01-platform-triage -->
![从公共路径线索决定排查层级](../../assets/diagrams/ch18/ch18-01-01-platform-triage.png)

图：同一时间变慢只能说明值得查。对齐用户动作和起止点，再看同机对照与变量实验能否复现相同的等待。

### 用五层模型定位改动面

判断归到平台之后，我们要按一个稳定的顺序往下读。平台性能路径可以分成五层，每一层帮我们确认成本和对外行为落在哪里；这五层是纯技术分层，团队的组织架构是另一回事。

1. **应用与公开 API**：调用频率、参数规模、`targetSdkVersion`（App 声明适配到的 API 级别）和公开行为约定。
2. **Framework 与 system service**：Java/Kotlin 状态机、Binder 服务、锁和生命周期。
3. **Native service 与运行时**：ART、SurfaceFlinger（显示合成服务）、media、netd（网络管理服务）、libbinder 等原生进程或库。
4. **Kernel 与驱动**：调度、内存、Binder driver（Binder 的内核驱动）、文件系统、block I/O（面向存储块设备的读写）和设备驱动。
5. **硬件与产品策略**：SoC（System on Chip，片上系统）、固件、Power/Thermal HAL（电源与温控的硬件抽象层）、显示和厂商配置。

一次等待还可能跨越多层。比如同步 Binder 的调用方等回复时，线程状态可能显示为 `Sleeping`，但线程状态本身只说明它在等；等的是不是 Binder，要结合事务关联和调用栈才能确认。事务关联能告诉我们在等谁，至于为什么慢，还得往下查。确定是同步等待之后，我们再往下追目标线程的 runnable delay（已可运行但仍等 CPU）、服务端锁、TEE（可信执行环境）、块设备或驱动。调用方、目标进程、内核等待和硬件状态都保留下来，把成本落实到具体依赖，最后才决定修改哪一层。


### 公开约定、源码与设备数据

往下查时，我们手上会同时积累三类材料：公开接口与行为约定、固定版本源码，以及设备上跑出来的数据。它们各回答一类问题：约定划出外部可以依赖的范围，源码用来核查实现、默认值和失败路径，设备数据说明这次受测的工作负载实际走到了哪条路径。平台结论要同时经得起这三方面的对照。

#### 公开接口与行为约定

第一类材料是公开约定。release notes（版本说明）、behavior changes（行为变更文档）、SDK 文档和 source.android.com 说明外部可以依赖什么，这些约定同时划出兼容性和迁移的范围；目标设备上的实际启用状态，则要靠后面两类材料来补齐。

#### 固定版本源码

第二类材料是固定版本源码，用来核查实现、gate（路径启用条件）、默认值和失败路径。我们按导语里那个固定 tag 读源码：tag 是可复查快照，main 是持续变化分支。设备结论还须对应其实际 build、内核 revision、最终配置与运行状态；tag 固定的是分析快照，各台设备仍要以自己的实际构建为准。

#### 设备运行数据

第三类材料来自设备本身。最终产品还会受到 aconfig、DeviceConfig、Mainline（可独立更新的系统模块）模块、vendor（设备或芯片厂商）配置、kernel config、boot 参数和硬件能力的影响；aconfig 与 DeviceConfig 都能承载平台功能开关，只是生效阶段和更新方式不同。所以做设备结论时，我们至少要拿到 build fingerprint（唯一标识系统构建的一组属性）、target SDK、ART/APEX（系统模块容器）版本、kernel release 和相关功能状态，再用 trace、dump（状态或内存转储）与实验结果说明这次受测的工作负载实际走到了哪条路径。

反过来也一样：源码里有某个函数、内核配置项默认 `y`，或系统版本号满足要求，都只是平台侧的条件。目标设备是否真的启用了该功能，还要看产品配置、模块版本或运行时开关，它们都可能改变最终状态。


### 把版本与交付路径拆开

层级和依据都定下来之后，还剩一个容易漏掉的维度：交付路径。Android 大版本之外还有好几条版本轴，同一项优化走哪条路径交付，决定它能覆盖哪些设备、以及怎么回滚。我们按交付对象把这条轴拆开：

| 交付对象 | 常见载体 | 需要额外记录 |
| --- | --- | --- |
| Framework / system image | 整机 OTA | build ID、产品 overlay、target SDK 行为 |
| Mainline 模块 | APEX/APK 系统更新 | 模块版本、激活状态、回滚记录 |
| GKI / vendor kernel | 内核镜像与模块随相应分区更新或 OTA 交付 | 实际 revision、最终 `.config`、模块与启动参数；核对设备分区布局 |
| Vendor service / HAL | vendor 分区或厂商 OTA | 接口版本、SoC/固件、产品配置 |
| 应用编译输入 | APK/AAB、DM、Profile | 安装来源、compiler filter、产物位置 |

表里的载体也有几个术语要交代，先看系统侧。OTA（Over-the-Air）指设备通过网络接收的系统更新，product overlay 是产品对平台资源或配置的覆盖。`boot` 通常承载内核，`vendor_boot` 承载 vendor ramdisk、DTB 等启动数据，模块还可能位于 `system_dlkm`/`vendor_dlkm`。具体依设备布局，最终 `.config` 记录实际构建进内核的选项。

再看应用侧的编译输入。APK 是 App 安装包，AAB 是供应用商店生成设备适配 APK 的 Android App Bundle；DM（Dex Metadata）和 Profile 为 ART 提供安装或编译输入，compiler filter 决定只做验证，还是采用不同强度的 AOT（Ahead-of-Time，运行前编译）。

再看版本轴本身。Android 17 的官方兼容矩阵里有多条受支持的 GKI 分支，光看大版本推不出设备内核版本；ART 又能作为 Mainline 模块独立更新，版本要单独读取。target SDK 37 只开启文档明确绑定 target 的行为，影响所有 Android 17 App 的变化要查另一份行为变更清单。所以做跨版本实验时，我们把 OS、target、Mainline、kernel 和产品配置当作独立变量分别记录。


### 一轮平台优化怎样完成验证与交付

下面我们按一轮平台优化的推进顺序，把验证与交付拆成六步，从定义用户动作一直走到回滚路径。

#### 1. 定义用户动作和起止点

我们用可重复的动作描述问题，例如“点击图标到首个可交互页面”“触摸事件到对应帧的 present feedback（显示栈呈现反馈）”“提交安装会话到包可启动”，并把起点和终点写进指标定义。present feedback 只是显示栈层面的信号；要测“触摸到发光”，还得加上外部光学测量，由它确认面板像素是否完成响应。至于 CPU 利用率、函数耗时或 trace slice（轨迹中的时间区间），我们只用它们解释中间阶段，端到端的起止仍以指标定义为准。

#### 2. 保存可复现实验环境

实验环境要能复现。源码位置用 revision（commit 或 tag）固定下来，本地改动写进 local diff（尚未进入该版本的本地改动）清单，再加上产品 target（AOSP 编译所选的设备目标）、build variant（`user`、`userdebug` 或 `eng`）、设备与内核、页大小、刷新率、编译状态、温度、电源条件、测试脚本和数据集。还要留意：`userdebug` 保留更多调试能力，root 取得超级用户权限，关闭 verity 会停用系统分区完整性校验；这些操作以及额外日志、trace 配置都可能改变结果，必须显式标注。

#### 3. 用统计确认问题，用 trace 解释问题

统计先看多轮样本的 P50、P90/P95 和离散程度——P50、P90、P95 分别表示 50%、90%、95% 的样本不高于该数值。解释慢样本时，我们再上工具：Perfetto（系统级 trace 工具）、simpleperf（CPU 性能分析工具）、`dumpsys`（导出系统服务状态的命令）或模块专用统计。单次 trace 能帮我们判断慢样本由哪条路径造成，总体收益还是要靠统计说话。

#### 4. 一次只改变一个主要变量

平台、kernel、vendor、配置和 App 同时变化时，结果归因就乱了。能用 compat change、feature flag（功能开关，是否可在运行时修改取决于实现）、build flag（构建时开关）或小补丁在同一设备上做 A/B 对照时，优先做改动前后成对比较的实验；实在隔离不了变量，报告就要相应降低结论强度。

#### 5. 同时检查副作用

平台改动除目标指标外，还要检查：

- 稳定性：crash、ANR（Application Not Responding，应用无响应）、watchdog（系统看门狗无响应判定）、kernel panic（内核因致命错误停止正常运行）；
- 资源：CPU、内存、I/O、功耗和热状态；
- 正确性：时序、状态机、数据一致性和错误回退；
- 兼容性：旧 target、旧模块、vendor 实现和测试工具；
- 安全：权限、SELinux（Android 的强制访问控制机制）、签名、隔离和缓解机制没有被削弱。

#### 6. 把回滚路径作为实现的一部分

可配置优化要定义默认值、分批发布的设备分组、状态观测方式和回滚后的清理动作。涉及持久产物、profile、缓存或文件格式时，还要验证新旧版本交替后不会误用旧状态。


### 常见的平台优化模式

落到具体改法，平台侧的优化大多可以归进四个模式：删除不必要的工作、把工作移出关键路径、增加并发但保留依赖、用反馈信号代替固定策略。我们逐个看它们的前提和代价。

#### 删除不必要的工作

先消除重复扫描、重复序列化、无用唤醒、过早初始化和失效产物。删除工作通常比把同一工作换线程更容易拿到稳定收益；删之前，要确认这些步骤没有承担正确性或安全职责。

#### 把工作移出关键路径

预加载、异步初始化、后台 dexopt（对 DEX 做验证或编译优化）和延迟服务启动，都是把 CPU、I/O 或内存成本挪到别的时间点。验收时要同时看原关键路径和接住成本的那个阶段，别让启动时间变短、首个交互或后台功耗却变差。

#### 增加并发但保留依赖

把 driver probe（驱动探测）、SystemServer 服务初始化或批量处理并行化，可以缩短串行阶段；代价是依赖关系必须表达得非常准确。表达错了，成本就会变成锁等待、I/O 竞争、偶发状态错误，或者 defer storm（依赖未就绪导致大量驱动反复推迟探测）。所以并发方案要有明确的 ready 条件、超时、降级和取消语义。

#### 用反馈信号代替固定策略

ADPF（Android Dynamic Performance Framework）让应用向系统提示性能需求，PSI（Pressure Stall Information）记录 CPU、内存或 I/O 压力造成的停顿。编译器也可以根据执行热点选择要优化的代码。

用余量读数调负载时，先看数值的方向。`PowerManager.getThermalHeadroom()` 表示已经或预计用掉的热预算，1.0 对应严重热节流门槛，读数还可能更高。后文的 CPU/GPU headroom 则是剩余处理能力，0 表示没有更多资源可分配。信号可能延迟或缺失，控制逻辑要限制调整频率，保留静态回退，并为进入和退出同一档位设置不同阈值，避免反复切换。


### 设备样本按瓶颈维度选择

“高端、中端、低端”这类标签描述性能并不稳定，选样本时我们直接按瓶颈维度覆盖：

| 维度 | 记录项 | 容易暴露的问题 |
| --- | --- | --- |
| CPU | 拓扑、频率、调度、thermal | runnable delay、锁竞争、编译 |
| 内存 | RAM、zRAM/swap、压力策略 | reclaim、GC、LMK、后台重启 |
| 存储 | 文件系统、介质、cache 状态 | major fault、数据库和资源加载 |
| 图形 | GPU、驱动、分辨率、刷新率 | RenderThread、fence、合成 deadline |
| 系统 | build、模块、kernel、target | feature gate、兼容行为和厂商差异 |

表里的记录项展开说：zRAM 是用内存中的压缩块充当交换空间，swap 是把暂时不用的内存页换出；reclaim 是回收可释放内存页，GC（Garbage Collection，对象垃圾回收）是运行时回收不再使用的对象，LMK 是内存不足时终止进程。major fault 表示缺页时还需要从存储读取数据。图形一侧，RenderThread 是 App 侧执行部分硬件加速渲染工作的线程，fence 用于表示图形任务何时完成，合成 deadline 是一帧必须赶上的显示提交时限。至于某条系统路径是否启用，由 feature gate（决定代码路径是否启用的条件或开关）控制。

Android Go 能代表一类低资源配置，覆盖不了所有低性能或特殊瓶颈设备；高刷新率或高分辨率设备也可能更容易暴露图形预算问题。


### 审查清单

- [ ] 问题能跨应用或随平台变量稳定复现。
- [ ] 公开接口与行为约定、固定 tag 源码和设备运行数据没有互相替代。
- [ ] 平台、target、Mainline、kernel 和 vendor 版本分别记录。
- [ ] 指标包含用户动作、起点和终点、样本数和分位数。
- [ ] trace 解释等待对象，统计证明总体变化。
- [ ] 实验只改变一个主要变量，或明确说明隔离不了的混杂项。
- [ ] 稳定性、资源、正确性、兼容性与安全回归已覆盖。
- [ ] feature 状态可观察，分批发布和回滚不会遗留不兼容产物。

### 后续专题的分工

- 后文继续展开 Android 12～17 的版本、target SDK 变化与 Android 17 / API 37 应用适配。
- 18.2：固定源码、编译模块、Cuttlefish（AOSP 虚拟设备）/真机验证和实验记录。
- 18.3：Android 17 GKI 6.18 的调度、存储、AutoFDO（利用采样 profile 指导编译优化）与 MGLRU（Multi-Gen LRU，多代内存页回收算法）。
- 16.2、16.3、16.5：因果分析、指标、测试和源码阅读的通用方法。


## 版本演进与行为迁移

层级定位好之后，我们按模块和用户可见行为来记录版本差异；发布说明只当线索，不当设备结论。

### 性能结论里的版本号

同一个 APK 在两个系统版本上可能进入不同的调度、进程管理和运行时路径；`targetSdkVersion` 表示 App 声明适配到的 API 级别，又会单独开启一部分兼容性变更。所以光写“Android 17 上发生”并不够，性能记录至少要包含设备系统版本、`targetSdkVersion`、Mainline 版本和内核版本。

平台上限为 Android 17 / API 37 / `android-17.0.0_r1`。Android 17 对应的新 GKI 分支是 6.18，内核核对版本为 `android17-6.18-2026-06_r6`。官方兼容矩阵还列出多条较早的内核分支，其中 `android13-5.10` 与 `android12-5.10` 从 Android 17 QPR1（Quarterly Platform Release 1，季度平台更新）起不再受支持。看到 Android 17，我们还是要读一下设备实际运行的内核版本，别默认它就是 6.18。

看版本表时，先分清系统规则、目标版本行为和新增能力：

- **所有 App**：规则不以 `targetSdkVersion` 为门槛，仍要核对设备、进程状态和具体操作是否满足触发条件。
- **目标版本变更**：系统和 `targetSdkVersion` 都要达到文档规定的版本。下文的「target 31」等简写表示相应门槛，另有说明的除外。
- **新增能力**：API 级别决定公开接口何时加入。能否使用还取决于设备、系统服务、权限和配额。

<!-- gracker-diagram: ch18-01-08-version-axes -->
![平台版本、目标版本与能力分别判断](../../assets/diagrams/ch18/ch18-01-08-version-axes.png)

图：升级 target 不会改变设备的系统版本。`compileSdk` 决定编译时能看到哪些符号，运行时还要检查设备能力。

| 版本 | 性能排查时优先关注 | 适用范围 |
| --- | --- | --- |
| Android 12 / API 31 | 从后台启动前台服务、精确闹钟、通知跳板 | 多数为 target 31 |
| Android 13 / API 33 | 通知权限、文本断字、FrameTimeline | 权限受 target 影响，渲染 API 为能力项 |
| Android 14 / API 34 | 缓存进程资源、前台服务类型、JobScheduler ANR | 同时包含所有 App 与 target 34 |
| Android 15 / API 35 | ProfilingManager、启动信息、ADPF 会话扩展、16 KB 页 | API 能力与 target 35 行为并存 |
| Android 16 / API 36 | 触发式 Profiling、作业诊断、CPU/GPU headroom、大屏适配 | API 能力与 target 36 行为并存 |
| Android 17 / API 37 | 无锁 MessageQueue、分代 CMC、新增的 ProfilingTrigger 类型、App 内存限制 | 同时包含所有 App 与 target 37 |

### Android 12（API 31）：后台执行限制

Android 12 的性能相关变化集中在后台执行的可达性上，我们先看前台服务的启动限制。

#### 后台启动前台服务

运行在 Android 12 及以上且 target 31 的 App，从后台启动前台服务时会受到限制，未命中官方豁免条件时 `startForegroundService()` 会抛出 `ForegroundServiceStartNotAllowedException`。它改变的是后台采集、上传和周期维护任务的可达性，仅用“变慢”来描述会漏掉这层变化。

迁移方案要按任务语义选择：

- 可延迟、受约束的持久工作交给 WorkManager。
- 必须尽快执行且符合配额条件的短任务可以评估 expedited work。
- 用户明确发起的大文件传输应评估相应系统版本提供的用户发起数据传输机制。
- 需要持续感知的设备类场景还要评估 Companion Device Manager 等专用 API。

expedited work 是 WorkManager 中希望尽快执行、但会消耗系统配额的加急任务。持续导航、媒体播放、通话这些场景各有前台服务类型和运行条件，前台服务运行时要以持续通知表明正在执行用户可感知的工作，WorkManager 替代不了所有 foreground service（前台服务）。

#### 精确闹钟

精确闹钟要先看用的是哪个重载。Android 12 上，target 31 及以上应用使用 `setExact()` 时，除非符合豁免条件，否则要声明 `SCHEDULE_EXACT_ALARM` 并取得特殊访问授权。Android 13 起，target 33 及以上且符合政策的闹钟、日历类应用也可按用途选择 `USE_EXACT_ALARM`。周期遥测优先考虑非精确闹钟或 WorkManager。

在 Android 12、13 上，`setExact()` 的 `OnAlarmListener` 重载同样受权限限制。Android 14 起，这个重载不再要求 `SCHEDULE_EXACT_ALARM`，但调用方离开有效生命周期时系统会取消闹钟。Android 17 新增的 `setExactAndAllowWhileIdle()` 监听器重载也依赖活跃组件。组件结束后仍需交付的任务要用 `PendingIntent`，并检查精确闹钟授权。

Android 14 上，大多数新安装、target 33 及以上且不符合豁免条件的应用不再预获 `SCHEDULE_EXACT_ALARM`。原设备升级到 Android 14 时已有授权可以保留，通过备份还原到 Android 14 设备则不会沿用授权。排查时记下系统版本、target、调用的重载、安装或恢复路径，并用 `canScheduleExactAlarms()` 核对当前资格。

#### 通知跳板

用户点击通知后，如果系统先把事件交给 BroadcastReceiver（广播接收器）或 Service，再由它启动 Activity（界面组件），中间这个组件就是通知跳板。从 Android 12 起，系统默认会拦截 target 31 及以上 App 通过通知跳板启动 Activity 的请求。

在 Android 17 上排查时，可以在 Logcat 里搜索「Indirect notification activity start (trampoline)」。在 r1 的实现里，警告和拦截日志都有这段前缀，行尾带「blocked」的才是拦截记录。

构建通知时，用显式 Intent 指定目标 Activity，把打开它的操作封装成 `PendingIntent`，交给系统在用户点击时代表 App 执行。target 31 及以上的 App 创建它时要明确指定是否可变，通常选不可变。直接启动 Activity 后，冷启动链路少了一个中间组件，能省多少时间取决于原来的实现。

#### Stretch Overscroll 与性能提示

从 Android 12 起，系统的 `EdgeEffect` 默认使用 stretch overscroll，与 target SDK 无关。比如列表已经滚到尽头，手指继续拖动，内容就会拉伸，松手后再回弹。r1 在动画关闭时会停用边缘效果。自定义滚动容器如果也处理了边缘效果，要检查有没有重复拉伸或额外绘制，触摸反馈是否一致。

API 31 开放了 ADPF 的 CPU 性能提示接口 `PerformanceHintManager`。`createHintSession()` 可能返回 `null`，例如设备不支持会话，或线程不属于当前应用。拿到会话后，App 可以为本进程的一组线程设定目标工作时长，再逐轮上报实际耗时，让系统了解持续负载。Game Mode 是另一套 API，部分 Android 12 设备和 Android 13 及以上设备支持它。它反映用户选择的游戏模式，例如性能优先或省电优先，替代不了每帧的工作时长反馈。


### Android 13（API 33）：权限与帧标识能力扩展

在 Android 13 上排查前台服务，通知栏里看不到通知，能说明服务没启动吗？

#### 运行时通知权限

Android 13 为非豁免通知引入 `POST_NOTIFICATIONS` 运行时权限。新安装的 App 如果 target 至少为 33，可以自己选请求时机；target 不高于 32 时，系统会根据首次创建通知渠道和启动 Activity 的时机弹窗。

拒绝通知权限不会免除前台服务提供通知的义务。非豁免的前台服务通知此时不出现在通知栏，用户仍能在任务管理器里看到相关提示。测启动和后台任务耗时时，把首次授权、拒绝、升级安装和重新授权分开记录。

#### ART Mainline（可独立更新的 ART 系统模块） 更新

从 Android 12 起，ART 就可以作为 Mainline 模块通过 Google Play 系统更新独立升级，所以设备的 Android 大版本相同，ART 构建也未必相同。我们比较启动、编译或 GC 时要记录 ART 模块版本；一次设备观测只说明那一台设备的情况，要写全平台结论，还得看更多设备的 ART 版本。

#### 文本断字与 FrameTimeline（描述一帧预期与实际显示时序）

Android 13 优化了断字实现，官方文档给出的上限描述是“最多约 200%”。开发者可按排版质量与成本选择 `fullFast` 或 `normalFast` 两种快速断字频率。这个百分比来自平台说明，换一段文本、字体或语言就未必复现；正文排版性能还是要在目标语料上量。

Android 13 为 Choreographer（UI 帧回调协调类）和 NDK `ASurfaceControl` 扩展了公开的帧时间线接口。应用可以读取多个候选呈现时间和各自的 deadline，再把选择告诉 SurfaceFlinger。

Perfetto 的系统 FrameTimeline 从 Android 12 就能用。排查时，先按进程、图层和应用帧的 `surface_frame_token` 找到目标帧，再看它关联的 `display_frame_token`。一个进程可能同时更新多个 Surface，同一 token 也可能出现在多条记录上。时间戳接近或 Vsync ID 相同，都不足以单独认定两条记录属于同一图层的同一帧。


### Android 14（API 34）：缓存进程和前台服务约束

后台任务迟迟没执行，先看进程是否进入缓存状态，再检查前台服务的类型和权限。

#### 缓存进程的资源限制

Android 14 对所有 App 加强缓存进程管理。进程进入 cached 状态后，系统会在较短时间内限制其后台工作，通过 Context 注册的广播也可能等进程离开 cached 状态后再投递，同类广播还可能合并。清单声明的广播不走这条排队路径。因此缓存进程里的线程、网络循环或定时器，都算不上可靠的执行机制。

cached、frozen、killed 描述的是不同情况。cached 进程也可能同时处于 frozen 状态。cached 表示进程当前没有活跃组件、可在内存压力下被终止，frozen 表示系统暂停其线程执行，killed 表示进程已经结束。线程暂时拿不到 CPU 时间时，我们还判定不了进程已经 frozen，要结合 ActivityManager 状态、freezer 信息和进程存活与否一起判断。

#### 前台服务类型

target 34 的 App 必须为前台服务声明符合用途的类型及对应权限。漏掉类型会在 `startForeground()` 时触发 `MissingForegroundServiceTypeException`，不满足运行时前置条件则可能触发 `SecurityException`。

Android 14 新增的 `shortService` 仍需 `FOREGROUND_SERVICE`，但没有额外的类型权限。单独以此类型运行时，窗口约为 3 分钟；与其他前台服务类型一起指定时，系统会忽略 `shortService`，按其他类型检查。

API 34 的超时回调是 `Service.onTimeout(int)`，API 35 起也可以用 `onTimeout(int, int)` 处理。收到回调要尽快停止服务，超过宽限期仍未停止会触发 ANR。Android 13 及以下没有这个超时回调，任务完成就要主动停止。

#### JobScheduler 回调超时

在 Android 14 上，target 34 及以上应用的 `JobService.onStartJob()` 或 `onStopJob()` 没能在规定时间内返回，才会触发这类 ANR。先看主线程是迟迟进不了回调，还是进了回调却在里面做耗时工作。前者要追前一个阻塞点，后者要把工作移到合适的执行器，快速返回并处理停止信号。使用 `setRequiredNetworkType()` 或 `setRequiredNetwork()` 时还要声明 `ACCESS_NETWORK_STATE`，否则调度可能抛出 `SecurityException`。

Android 14 对所有应用还会把多次作业回调超时引起的 ANR 纳入受限待机分组（restricted standby bucket）的判断。排查后续任务延迟时，也查一下 `UsageStatsManager.getAppStandbyBucket()`。

#### 非线性字体缩放

Android 14 支持最高 200% 的字体缩放，并采用非线性曲线：较小文字获得较大相对放大，原本较大的字号增长较缓，以免标题过大。sp 到 px 的转换要交给平台转换 API，统一 `fontScale` 乘数拟合不了这条非线性曲线；再在最大字体下检查布局、测量次数、截断和滚动范围，先定位排版与布局再归因绘制。


### Android 15（API 35）：进程内 Profiling 与 16 KB 页支持

在 Android 15 上，应用可以主动请求系统采集性能数据。比较两台设备的采集结果前，还要确认进程的编译状态和设备实际使用的内存页大小。

#### ProfilingManager

API 35 新增 `ProfilingManager.requestProfiling()`，可请求 Java 堆转储、原生堆分配采样、调用栈采样或系统 trace。多进程应用里，前三种针对发起请求的进程。官方建议多数场景优先使用 AndroidX 封装。直接调用平台接口时，执行器和监听器要在同一次调用中成对提供，可以随请求传入，也可以预先全局注册。注册监听器本身不会发起采集，结果也不会自动并入另一场 Perfetto 会话。

它适合在用户同意、产品采样策略也允许的场景里取现场数据。采集可能延迟开始，系统还会限频，也可能拒绝请求，所以调用方要把“请求成功提交”“收到结果”“超时或失败”记成三种不同的状态。

#### ApplicationStartInfo

`ApplicationStartInfo` 在 API 35 提供进程启动原因、启动类型、时间点和启动状态等结构化信息，能减少只靠日志拼接启动阶段的歧义。时间点是否存在与启动路径有关，读取方要检查返回数据，别假设每个阶段都有值。

#### ADPF（Android Dynamic Performance Framework，应用与系统协同调整性能） 会话扩展

API 35 在 `PerformanceHintManager.Session` 中新增 `setPreferPowerEfficiency()`，用于表达节能偏好。`reportActualWorkDuration(WorkDuration)` 则上报一轮工作的开始时间戳、总时长以及 CPU、GPU 各自的耗时。时间单位是纳秒，开始时间戳和总时长必须大于零，CPU、GPU 耗时都要是非负值，两项也不可同时为零，否则会抛出 `IllegalArgumentException`。两项接口都不提供频点设置，实际调度还受设备实现和热状态影响。


#### 前台服务时间配额

target 35 的 App 在后台运行 `dataSync` 和 `mediaProcessing` 前台服务时，每种类型共享 24 小时内 6 小时的总配额，用户把 App 带到前台会重置计时器。配额耗尽后，系统调用 `Service.onTimeout(int, int)`，服务应在几秒内调用 `stopSelf()`，否则系统会抛出异常。配额尚未恢复时再启动同类型服务，会抛出 `ForegroundServiceStartNotAllowedException`。

这 6 小时按同一类型的全部服务累计；逐个 Service 实例分别计算，会得到错误的结果。迁移时我们要盘点并发服务、重启路径和用户回到前台的状态转换。


#### 16 KB 页面大小

Android 15 开始支持 16 KB 页大小的 arm64（64 位 ARM 架构）设备，但它在 Android 15 还没有成为所有设备的默认配置。含原生代码的 APK 要检查 ELF（Executable and Linkable Format，原生可执行文件与共享库格式）段对齐、打包对齐、预编译依赖和运行期页大小假设。

页大小变化会影响页表、缺页、映射粒度和小对象驻留开销，方向取决于工作负载。系统版本说明不了设备页大小，我们要通过运行期 API 或系统信息识别，再在 4 KB 与 16 KB 环境分别测量。

### Android 16（API 36）：触发式 Profiling 与诊断 API

Android 16 的主题是补全诊断信息：触发式 Profiling、启动组件、帧标识和作业约束都变得可查。

#### 触发式 Profiling

API 36 新增 `ProfilingManager.addProfilingTriggers()`，支持 ANR 和 `APP_FULLY_DRAWN`。后者在冷启动调用 `reportFullyDrawn()` 后截取正在运行的系统 trace，和 API 37 从冷启动早期开始新采集的 `COLD_START` 不同。API 36.1 又增加了请求运行中 trace、用户强制停止、从最近任务划掉和任务管理器停止等触发类型。检查小版本要用 API 36 新增的 `Build.VERSION.SDK_INT_FULL`，只看 `SDK_INT` 分不出 36.0 和 36.1。

触发式采集适合补充低复现率的现场问题，不过它仍受系统速率限制和设备条件约束，事件发生时未必每次都有产物。

#### 启动、帧与作业诊断

`ApplicationStartInfo.getStartComponent()` 在 API 36 加入，用于标识触发进程启动的组件类型。启动性能数据我们按 Activity、Service、BroadcastReceiver、ContentProvider（数据提供组件）等入口分组，避免把不同启动原因混进同一组分位数。

从 API 36 起，我们可以用 `FrameMetrics.FRAME_TIMELINE_VSYNC_ID` 查询当前帧所选时间线的 Vsync ID。在 Perfetto 里，结合这个 ID、进程和图层信息，就能把 HWUI（Android 的硬件加速 UI 渲染管线）产出的应用帧与 SurfaceFlinger 的合成记录关联起来。`FrameMetrics.getMetric()` 返回 `-1` 表示指标不可用，别把多帧的 `-1` 当成同一个 ID 做关联。

后台任务这边，`JobScheduler.getPendingJobReasons()` 返回一个作业当前可能存在的多个等待原因，`getPendingJobReasonsHistory()` 返回近期的约束变化。约束包括 App 显式要求的网络、电量条件，也包括系统隐式施加的配额或待机限制。后台任务“没运行”时，我们把当前原因和约束历史对照起来，再查配额、网络、电量和待机状态，比只看一次当前状态更可靠。

#### SystemHealthManager headroom

Android 16 在 `SystemHealthManager` 提供 CPU 和 GPU headroom API，headroom 是指定时间窗口内还能使用多少处理能力的估计值。返回值适合让画质、工作量或并发度逐步调整，但既当不了固定频率预算，也顶替不了 Thermal API（系统温度与热节流接口）。

用这个 API 之前，调用方先读取 CPU/GPU 各自的最小查询间隔。有两种情况要和真实的零余量分开处理：API 不支持时可抛 `UnsupportedOperationException`，暂时无有效样本可返回 `NaN`；合法 headroom 在 0～100，0 表示没有更多资源可授予。拿到连续读数后，我们再做平滑并设滞回和静态回退，避免根据一个读数反复切换重负载档位。


#### 大屏自适应

对 target 36 的 App，系统按显示配置中的 smallest width（最小可用宽度）判断是否应用大屏规则。达到 600dp 时，系统默认会忽略一部分方向、宽高比和可调整性限制，游戏和用户在设备设置中明确选择保留原行为的应用除外。dp 是按屏幕密度换算的布局单位。

迁移重点是窗口 resize（尺寸变化）、配置变化、状态恢复和多窗口布局。窗口尺寸变化后，结合实际配置差异、清单和应用资源检查 Activity 是否重建。

target 36 还可以用 `PROPERTY_COMPAT_ALLOW_RESTRICTED_RESIZABILITY` 暂时退出该行为，但在 Android 17 上，系统会忽略 target 37 及以上应用的这项配置，所以 Android 16 的迁移别停留在兼容模式上。

#### 预测性返回、定期任务与 edge-to-edge

target 36 的 App 运行在 Android 16 及以上时，系统默认启用 back-to-home（返回桌面）、cross-task（跨任务）、cross-activity（跨 Activity）的预测性返回动画，旧的 `onBackPressed()` 不再收到调用，`KEYCODE_BACK` 也不再分发。AndroidX 返回分发器、平台返回回调和页面状态恢复都要一并测试；清单里的 `android:enableOnBackInvokedCallback="false"` 只适合作为临时退出手段。

`ScheduledThreadPoolExecutor.scheduleAtFixedRate()` 也有 target 36 行为变化。进程离开有效生命周期而错过多个周期后，恢复时最多立即执行一个遗漏任务。依赖“恢复后补跑全部周期”的统计或维护逻辑需要改成显式计算缺口。

对运行在 Android 16 且 target 36 的 App，系统不再接受 `windowOptOutEdgeToEdgeEnforcement` 退出配置。edge-to-edge 表示内容可以绘制到状态栏和导航栏所在区域，页面要正确处理 system bar（系统栏）、display cutout（刘海或挖孔区域）和 IME 提供的 insets（需要避让的边缘距离）。布局区域变化会影响测量、绘制和滚动范围，基准测试必须用迁移后的最终布局。


### Android 17（API 37）：消息队列、GC 与现场诊断

Android 17 的变化深入平台内部：消息队列换了实现，ART 的 CMC 回收器支持了分代回收，现场诊断的触发类型也扩了一圈。

#### target 37 的无锁 MessageQueue

在 Android 17 上，target 37 及以上的 App 默认使用新的 lock-free（无锁）`MessageQueue` 实现。lock-free 指消息入队不再依赖一把全局锁：并发竞争时系统整体仍有线程能前进，每次操作的耗时并不因此固定。官方目标是减少锁竞争和漏帧；公开 API 语义保持兼容，依赖反射访问私有字段或方法的代码可能失效。

兼容层仍保留 `mMessages` 字段，但新实现下该字段始终为 `null`，已经反映不了队列是否为空。Espresso、Robolectric 和自研空闲判断等测试依赖需要升级，具体版本基线在后文「兼容性风险与测试方式」给出。我们可以在 debuggable（允许调试器附加的）构建上用兼容性开关 `USE_NEW_MESSAGEQUEUE` 提前测试。测试范围要覆盖 Handler 密集场景、测试框架空闲判断和依赖反射的 SDK，也别漏掉 IdleHandler（消息队列空闲时的回调）和同步屏障（暂时只放行异步消息的队列标记）这两处细节。

#### ART 分代 Concurrent Mark-Compact

Android 17 为 ART 的 Concurrent Mark-Compact（并发标记压缩，简称 CMC）增加了分代能力。在 r1 里，young GC 同时标记 young 和 mid 区域的对象，还要追踪从 old 区域指向它们的引用。这样可以更频繁地回收短命对象，减少扫描整个堆的次数；需要时仍会做 full GC。

这项变化与 `userfaultfd`（Linux 用户态缺页处理机制）是两回事：CMC 使用 userfaultfd 的演进早于 Android 17，Android 17 新增的是按对象代际选择回收范围的策略。

我们分析分代 CMC 时，要区分 young/full collection、暂停阶段、并发标记时间、年轻对象进入老年代的晋升量，以及回收后仍驻留内存的集合。

这项 ART 改进还可以通过 Google Play system update 下发到 Android 12 及以上设备，所以系统版本低于 Android 17 的设备也可能带上它。我们做实验时要同时记录 OS 版本、ART Mainline 模块版本和实际功能状态。

分代回收带来的暂停时间收益，每个 App 都要单独看：对象存活率高、跨代引用多或堆压力大时，收益会变化。结论要来自目标设备、目标 ART 构建和稳定负载。

#### API 37 的 ProfilingTrigger

Android 17 为 `ProfilingTrigger` 增加了多种触发类型，覆盖冷启动、OOM（Out of Memory，内存耗尽）、异常 CPU 占用、平台识别的异常行为和未来版本兼容问题，各触发类型对应的产物在后文「ProfilingManager」一节列出。

冷启动 trigger 会尽早开始采集，但开始前仍可能有延迟，进程创建和最早的启动事件可能已经错过。采集持续到 `reportFullyDrawn()`，未调用时默认 5 秒停止；discard buffer 满后丢新事件，保留的是采集开始后已捕获的较早事件。`reportFullyDrawn()` 的调用时机要和业务就绪点对齐，否则采集终点可能早于用户真正能操作的时刻。

OOM 触发要求自定义 `Thread.UncaughtExceptionHandler` 调用默认异常处理器。若异常链被截断，系统触发就走不完，App 只能另行调用 `requestProfiling()` 请求 heap dump。

#### App 内存限制

Android 17 对所有 App 引入按设备总 RAM 设定的保守内存限制，具体是否实施因设备而异。命中限制后，我们从 `ApplicationExitInfo` 识别退出，识别方式随系统小版本变化：Android 17.0（含 r1）与 QPR1 使用 `REASON_OTHER` 加 description 中的 `MemoryLimiter:AnonSwap`（AnonSwap 是该限制器的匿名内存与 swap 计量方式），QPR2（API 37.2）起使用独立的 `REASON_MEMORY_LIMITER`。所以我们排查时先记录系统小版本，再选择对应识别分支；复现限制和请求堆转储的条件见后文「运行在 Android 17 时还要检查的项目」。

#### NPU 访问声明与 NNAPI 状态

在 Android 17 上，target 37 及以上应用直接访问 NPU（神经网络处理器）时要在清单的 `<uses-feature>` 中声明 `android.hardware.npu`。它对应 API 37 的 `PackageManager.FEATURE_NEURAL_PROCESSING_UNIT`。使用 LiteRT 的 NPU delegate、厂商 SDK 或旧 NNAPI 时，也要查清底层是否直接访问 NPU。

如果没有 NPU 也能运行，声明时应设置 `android:required="false"`，避免 Google Play 按必需硬件过滤设备。运行时用 `hasSystemFeature()` 检查设备声明，再验证后端能否执行这个模型，失败时走备用路径。

NNAPI（Neural Networks API）的 NDK App 接口从 Android 15 起已废弃，NN HAL（神经网络硬件抽象层）仍供系统和设备实现使用，NN HAL 1.3 在 Android 11 就已引入。`android-17.0.0_r1` 里继续存在相关代码，说明的只是兼容实现还在源码树内，它和 Android 17 新增能力是两回事。

对端侧推理做版本比较时，我们至少固定模型、delegate（把算子交给特定加速后端的适配层）、runtime、驱动、量化方案、热状态和功耗窗口。编译缓存是否命中、burst execution（复用执行上下文以减少重复准备开销）是否可用，都要从目标实现和 trace 判断。脱离这些条件，单次测到的耗时差就只属于那一台设备和那一次测量。


### 新增性能 API 的演进脉络

下表按加入版本整理这些 API 的用途和使用限制。

| API | <span style="white-space:nowrap">加入版本</span> | 用途 | 使用边界 |
| --- | --- | --- | --- |
| <code>Performance<wbr>Hint<wbr>Manager</code> | <span style="white-space:nowrap">API 31</span> | 线程组工作时长提示 | 提示不等于频点命令 |
| FrameTimeline / Vsync ID 能力 | <span style="white-space:nowrap">API 33 起扩展</span> | 跨渲染阶段关联帧 | 以设备和具体 API 可用性为准 |
| <code>Profiling<wbr>Manager.<wbr>request<wbr>Profiling()</code> | <span style="white-space:nowrap">API 35</span> | App 主动请求 profile | 有速率限制，注册监听器不会发起采集 |
| <code>Application<wbr>Start<wbr>Info</code> | <span style="white-space:nowrap">API 35</span> | 结构化启动信息 | 时间点和字段可能缺失 |
| <code>Session.<wbr>set<wbr>Prefer<wbr>Power<wbr>Efficiency()</code> | <span style="white-space:nowrap">API 35</span> | 表达功耗优先偏好 | 由系统决定响应 |
| <code>Profiling<wbr>Manager.<wbr>add<wbr>Profiling<wbr>Triggers()</code> | <span style="white-space:nowrap">API 36</span> | 注册系统事件采集 | 触发类型跨 36、36.1、37 扩展 |
| <code>FRAME_<wbr>TIMELINE_<wbr>VSYNC_<wbr>ID</code> | <span style="white-space:nowrap">API 36</span> | 关联窗口帧与系统帧 | 缺失时保留 unknown（未知）值 |
| CPU/GPU headroom | <span style="white-space:nowrap">API 36</span> | 估计资源余量 | 设备可选，限制查询频率 |
| ProfilingTrigger 新增类型 | <span style="white-space:nowrap">API 37</span> | 冷启动、OOM、异常 CPU 等现场数据 | 受事件条件和速率限制 |

API 级别检查只解决符号可用性；设备能力、服务是否存在、权限、配额和厂商实现，我们要单独探测。


### Deprecated API 与替代路径

#### 返回手势

`Activity.onBackPressed()` 从 API 33 起废弃，时间点早于 Android 16。应用层优先用 AndroidX `OnBackPressedDispatcher` 管理回调和生命周期，平台侧可按需求接入 `OnBackInvokedDispatcher`。预测性返回还要求界面状态在手势进行过程中可预览，只替换方法名完不成迁移。

#### WebView 强制深色

`WebSettings.setForceDark()` 在 API 33 废弃。对 target 33 及以上应用，调用它不再生效；较低 target 仍沿用旧行为。WebView 根据应用主题的 `isLightTheme` 设置 `prefers-color-scheme`，网页可以据此选择样式。还需要算法深色时，改用 `setAlgorithmicDarkeningAllowed()`；兼容旧版本可评估 AndroidX 的对应接口。切换主题时检查重排和重绘，避免在滚动中反复改设置。

#### NNAPI NDK

NNAPI NDK 从 Android 15 起废弃。新推理方案应评估目标运行时及其 delegate，并把模型兼容性、驱动覆盖和回退路径纳入测试；HAL 继续存在，App 也不该再新增对废弃 NDK API 的依赖。

#### edge-to-edge 与 elegant text

同一个 target 36 的 APK，`windowOptOutEdgeToEdgeEnforcement` 在 Android 15 上仍有效，在 Android 16 上已废弃且失效。两边都要按实际窗口处理 insets。Android 16 也废弃了 `elegantTextHeight`，对 target 36 及以上应用忽略该属性。受影响的文字系统要重新验证字形高度、基线、行距和裁切。

废弃标记表示该接口不再推荐继续依赖；是否仍有效、已成 no-op 或抛错，要逐项查目标版本契约。迁移顺序由 target 行为、调用频率、故障风险和替代方案成熟度决定；“尚能编译”只说明符号还在，实际行为仍要按契约核对。

### targetSdkVersion 升级检查表

以下按升级时机列出回归项。清单也包含同一系统版本新增的能力和面向所有应用的规则，是否受 target 控制要看各节的触发条件。

#### target 31

- 枚举所有后台启动前台服务的入口及豁免条件。
- 检查精确闹钟授权和非精确调度的容忍窗口。
- 删除通知跳板。

#### target 33

- 覆盖通知授权的完整状态转换。
- 清理对 `onBackPressed()` 和旧深色策略的新增依赖。
- 记录 ART 主线模块版本，避免只按 OS 大版本聚合。

#### target 34

- 为每个前台服务声明精确类型、权限和运行时前置条件。
- 保证 JobService 回调快速返回。
- 在 cached 状态验证后台工作不会依赖进程持续获得 CPU。

#### target 35

- 统计 `dataSync`、`mediaProcessing` 的 24 小时累计用量。
- 实现并测试超时停止路径。
- 在 4 KB 与 16 KB 页设备验证所有原生依赖。

#### target 36

- 在显示配置最小宽度至少 600dp 的设备上覆盖 resize、旋转、多窗口和状态恢复；当前窗口宽度不单独决定该平台门槛。
- 迁移预测性返回，覆盖 back-to-home、跨任务和跨 Activity。
- 删除对 edge-to-edge 退出属性和 `elegantTextHeight` 的依赖。
- 检查 fixed-rate 定期任务是否依赖恢复后连续补跑。
- 使用新的作业等待原因历史定位后台任务。
- 把 headroom 作为可选信号，保留 Thermal API 和静态档位回退。

#### target 37

- 提前启用 `USE_NEW_MESSAGEQUEUE` 兼容性变更，升级测试依赖。
- 搜索对 `MessageQueue` 私有成员和 `static final` 修改的反射/JNI 代码。
- 测试冷启动、OOM、异常 CPU 与内存限制的采集和退出信息解析。
- 直接访问 NPU 的 App 声明对应硬件 feature（能力声明），并处理设备不支持。

每次升级都应分开比较“系统版本变化”和“target 变化”。我们可以在同一 Android 17 设备上用兼容性框架逐项测试允许切换的行为，确认实际路径变化后再用两个 target 构建复测，减少变量混杂。


### Perfetto 与平台数据如何配合

版本变化在 Perfetto 中的可见程度不同：

- 无锁 MessageQueue 的效果要从主线程调度、Handler 消息处理和帧 deadline（必须完成本帧工作的时限）观察，trace 里没有一个字段能直接证明“无锁已启用”，要结合目标进程的队列输出核对实现。
- FrameTimeline Vsync ID 可以关联应用帧、HWUI 和 SurfaceFlinger。
- GC 要区分 young/full collection 及暂停、并发阶段，只有总 GC 次数很难解释分代策略。
- CPU/GPU headroom 是 App 可查询的信号，频率、调度和热事件仍需系统 trace 辅助。
- ProfilingManager 生成独立的 profile 产物，别假设它会自动出现在当前 Perfetto 会话里。
- 前台服务配额、权限拒绝和 JobScheduler 等待原因要结合 `dumpsys`、API 返回和系统日志，trace 只覆盖其中一部分。

做一次跨版本实验时，我们先固定 APK、数据集、操作、温度与电源条件，记录实际 OS build fingerprint、target、ART/Mainline、页大小和内核构建。设备若运行另一内核 revision，要记录并比对差异，各台 6.18 设备以实际 revision 为准。



## Android 17 行为、开关与适配验证

核对 Android 17 的行为时，我们要分别确认 API 级别、AOSP tag、平台 feature flag 和 OEM 实现；前面按模块梳理的变化，落到验证都要逐项过一遍。

### 四组变化按触发条件区分

`target SDK` 是应用通过 `targetSdkVersion` 声明的目标行为级别，它决定一部分兼容开关；设备运行的系统版本则决定平台实现与可用 API。两者是独立维度，迁移时可以按下面四类条件分别验证。

| 类别 | 触发条件 | 涉及项目 |
|:---|:---|:---|
| <span style="white-space:nowrap">target SDK</span><br><span style="white-space:nowrap">行为</span> | Android 17 上运行且 <code>target<wbr>Sdk<wbr>Version >= 37</code> | 新 <code>Message<wbr>Queue</code>、<code>static final</code> 写保护、ECH、CT、原生动态加载、局域网权限、大屏约束 |
| <span style="white-space:nowrap">Android 17</span><br><span style="white-space:nowrap">平台行为</span> | 运行在 Android 17；文档未声明 target SDK 门槛 | 部分设备的 app memory limits、后台音频基础限制、特定配置变化默认减少 Activity 重建 |
| <span style="white-space:nowrap">API 与</span><br><span style="white-space:nowrap">运行时能力</span> | API 37 或 Android 17 的系统组件提供能力 | <code>Profiling<wbr>Trigger</code>、<code>Job<wbr>Scheduler.<wbr>get<wbr>Pending<wbr>Job<wbr>Reason<wbr>Stats()</code>、ART 分代 CMC |
| <span style="white-space:nowrap">延续性</span><br><span style="white-space:nowrap">兼容要求</span> | 早于 Android 17 已出现，升级时仍需满足 | 16KB 页面大小 |

这四类变化的验证方法也不同。对允许切换的行为，我们在同一应用上做 A/B，先确认两组确实走了不同路径。公开 API 要检查返回值范围，ART 与图形实现要读 trace。适配 16 KB 页时，要分开检查每个原生库的 ELF 装载段对齐和 APK 中未压缩库的 ZIP 对齐。

### DeliQueue：重写的是消息入队争用

#### 旧队列为何会阻塞主线程

旧 `MessageQueue` 用同一个对象 monitor（Java 对象监视器锁）保护按 `when` 排序的单链表：后台线程通过 `Handler.post()` 或 `sendMessage()` 入队，Looper 线程通过 `next()` 取消息，两边竞争同一把锁。业务回调执行期间并不持有这个 monitor，把整段 `doFrame()` 或布局时间算成队列持锁时间，会误判卡顿来源。

后台线程在维护链表时持锁，主线程取消息却要等它释放锁，这就可能出现优先级反转。在 Perfetto 中，`android.monitor_contention` 是 PerfettoSQL 模块，`android_monitor_contention` 才是它提供的表。可以先筛出主线程等待且方法名涉及 `MessageQueue` 的记录：

```sql
INCLUDE PERFETTO MODULE android.monitor_contention;
SELECT ts, dur, process_name, blocked_method, blocking_method
FROM android_monitor_contention
WHERE is_blocked_thread_main = 1
  AND (blocked_method GLOB '*MessageQueue*' OR blocking_method GLOB '*MessageQueue*')
ORDER BY dur DESC;
```

回到目标进程和卡顿时间窗，核对等待方和持锁方的线程、方法及调用栈。r1 的旧路径要看 `nextLegacy()` 和 `enqueueMessageLegacy()`。方法名命中只是候选；仅凭主线程处于 `Sleeping`，或查询没有结果，都还说明不了是哪把锁。

#### DeliQueue 的启用条件

Android 17 默认给 target 37 及以上应用启用无锁队列。读 `android-17.0.0_r1` 源码时，先看 `frameworks/base/core/java/Android.bp` 里的 `messagequeue-gen`。构建只选一份 `MessageQueue.java`，默认分支取自：

`frameworks/base/core/java/android/os/CombinedMessageQueue/MessageQueue.java`

同一目录树还有 `CombinedDeliMessageQueue/` 和 `LegacyMessageQueue/`。下面的实现细节只对应 `CombinedMessageQueue/`，排查产品构建时先核对 `release_package_messagequeue_implementation`。

在这份实现中，`getUseConcurrent()` 会在进程内缓存选择结果。`computeUseConcurrent()` 先检查兼容性变更 `USE_NEW_MESSAGEQUEUE`（`421623328L`）和 `Flags.useConcurrentMessageQueueInApps()`，任一开启就选并发路径。两者都关闭时，进程名为空返回旧路径；否则还会为 core UID 选择并发路径。所以关闭一个兼容性开关，未必就切回旧队列。

官方把这套设计称为 DeliQueue。投递消息的线程是 producer，取消息的 Looper 线程是 consumer。

后台 producer 通过 CAS（compare-and-set，比较并交换）把消息压入 Treiber stack——一种用 CAS 更新栈顶的无锁链栈。Looper 端把栈中的一批节点 drain 到有序集合，再按预定执行时间 `when` 和序号选择消息；Looper 线程给自己的队列投递时，另有直接写入有序集合的快速路径。同步屏障是队列中的特殊标记，可让异步消息越过暂时被拦住的普通消息，因此仍会影响两类消息的选择。

#### 博客概念模型与 r1 源码组织的差异

Android Developers Blog 用 “Treiber stack + single-threaded min-heap” 解释算法，并讨论 tombstone（逻辑删除标记）、把退出状态编码进原生层引用计数的方案，以及无分支比较器。这个概念模型有助于理解并发写入和有序读取的分工。

`android-17.0.0_r1` 的 Java 源码组织与早期说明不同：

- `StackNode`、`MessageNode`、`StateNode`、`QuittingNode` 是 `MessageQueue.java` 的嵌套类。
- `VarHandle` 是 Java 提供的底层变量访问句柄，源码用 `sState` 对 `mStateValue` 做原子读写。跨线程入队的成功 CAS 将节点发布到并发栈；失败者重读后重试。同一 `when` 的顺序另由预先分配的 `insertSeq` 决定；要看交付顺序就查 `insertSeq`，别拿 CAS 完成先后当 FIFO。
- Looper 线程自身入队时直接调用 `insertIntoPriorityQueue()`；其他线程走并发栈。
- drain 后的普通消息与异步消息分别存入两个 `ConcurrentSkipListSet<Message>`：`mPriorityQueue` 和 `mAsyncPriorityQueue`。该类型是基于 skip list（跳表）的并发有序集合。
- 同一 `when` 下用 `insertSeq` 保持顺序；`sendMessageAtFrontOfQueue()` 使用递减序号维持队首投递语义。
- 取消消息时，`stackHasMessages()` 通过 `removeFromStack()` 原子标记栈节点，`drainStack()` 跳过已移除的节点。消息已经进入有序集合时，`priorityQueueHasMessage()` 直接调用 `queue.remove(msg)`。

排查取消与取消息的竞争时，先分清消息还在栈上、正在转移，还是已经进入有序集合。`waitForDrainCompleted()` 就在这条查找和移除路径上。

“lock-free MessageQueue”说的只是消息入队的共享关键路径，并不涵盖整个文件：IdleHandler、文件描述符监听、drain 完成通知等辅助状态仍可用 `synchronized` 或 `ReentrantLock`。这套设计保证的是系统在竞争下能持续推进，保证不了每个线程都在固定次数内完成操作。

#### drain 发生在什么位置

`Looper` 调用 `MessageQueue.next()`。并发路径经 `nextConcurrent()` 进入 `MessageQueue.nextMessage()`，通常先用 `swapAndSetStackStateActive()` 取得旧栈顶并切到 active，退出中的栈则保留退出标记。`drainStack(oldTop)` 把未取消的消息转入有序集合。随后比较两个集合的队首，结合同步屏障和当前时间决定交付、等待或再次循环。

drain 是批量转移点，也是我们看 trace 时的分界线：producer 的 CAS 完成只代表消息已发布到并发栈，消息要按 `when` 进入可交付顺序，还得等 Looper 完成 drain。高频 producer 仍可能增加 Looper 的整理工作，所以 lock contention 下降了，队列积压未必跟着消失。

#### 兼容性风险与测试方式

公共 `Handler`、`Looper`、`Message` 用法无需迁移。风险集中在私有实现依赖：

- 反射读取 `MessageQueue.mMessages` 或遍历旧链表。
- 自制 idle 检测、测试框架或监控 SDK 假定队头保存在 `mMessages`。
- 通过 JNI 或 hidden API（未公开的平台接口）操作队列内部状态。

为维持二进制兼容，Android 17 仍保留 `mMessages` 字段，并发实现启用时该字段恒为 `null`。字段存在归存在，旧链表此时已经不在工作了。

官方给出的测试库基线是 Espresso 3.7.0 及以上、Robolectric 4.17 及以上。Robolectric 测试还要从 `@LooperMode(LEGACY)` 迁到 `@LooperMode(PAUSED)`；自研空闲判断改用公开同步机制，或在 instrumentation 测试中通过 `Instrumentation.acquireLooperManager()` 使用 `TestLooperManager`。该类始于 API 26；API 36 新增 `poll()`、`peekWhen()` 和 `isBlockedOnSyncBarrier()` 等能力，不是 Android 16 才出现整类。

在 Android 17 的可调试应用上，分别执行下面两组命令。每组结束后都要重新启动应用，核对实现并跑完同一场景，再切到另一组。

```bash
adb shell am compat enable USE_NEW_MESSAGEQUEUE com.example.app
adb shell am force-stop com.example.app

adb shell am compat disable USE_NEW_MESSAGEQUEUE com.example.app
adb shell am force-stop com.example.app
```

在调试代码里调用 `Looper.getMainLooper().dump(printer, "")`，用 `Printer` 接收输出。r1 的 `CombinedMessageQueue` 会标出 `Concurrent implementation` 或 `Legacy implementation`。这行文字只用于核对当前构建，别把它当成稳定的 SDK 契约。两组都显示并发实现时，这次对照就没有测到新旧队列的差异。

两组保持机型、构建、场景、trace 配置和热状态一致。测完用 `adb shell am compat reset USE_NEW_MESSAGEQUEUE com.example.app` 清除覆盖。这类调试开关只用于测试，发布版本别依赖它。

#### 公开性能数据该怎样使用

官方博客公开了三组数据：

| 证据 | 官方结果 | 解释边界 |
|:---|:---|:---|
| `busy queue synthetic benchmark`（繁忙队列合成压测） | 多线程插入最高快 5,000 倍 | 压力测试上限，不代表端到端页面性能 |
| internal beta Perfetto traces | App 主线程 lock contention 时间下降 15% | 只衡量锁等待 |
| 同批测试设备体验指标 | App missed frames 下降 4%；System UI / Launcher 下降 7.7%；启动到首帧 P95 下降 9.1% | 官方未公开完整设备、脚本和原始 trace |

业务验收时，我们把主线程等队列锁的时间、消息排队时间和启动或帧耗时放到同一时间线上。锁等待下降、排队反而变长时，先排除消息本来就安排在稍后执行的情况，再查投递频率、Looper 前一个回调的耗时、线程调度和 drain 的工作量。仅凭两个指标反向变化，还认定不了瓶颈已经转移。

分析 `system_server` 的消息流时，官方博客给出了 `mq` track-event category，也就是名为 `mq` 的 trace 采集类别。下面是可嵌入 Perfetto 配置的最小片段。

```textproto
data_sources {
  config {
    name: "track_event"
    track_event_config {
      enabled_categories: "mq"
    }
  }
}
```

该 category 用于观察消息投递与交付流。r1 还要看 `perfettoSdkTracingV3()` 和 `MQ_CATEGORY.isEnabled()`，普通应用能看到多少细节也取决于进程、构建与采集权限；没有 `mq` slice，未必说明 DeliQueue 未启用。

### ART 分代 CMC：Android 17 新增的是 CMC 分代路径

ART 在 Android 10 已有分代 Concurrent Copying（CC，并发复制）回收器，Android 17 的变化是 Concurrent Mark-Compact（CMC，并发标记-压缩）加入分代能力。判断设备上跑的是哪一种，要看目标进程实际选用的回收器。

官方对收益的表述是：更频繁、成本更低的年轻代回收可减轻 GC 对应用的干扰，并改善最大 RSS（resident set size，进程驻留内存）；适用于所有应用的暂停时间或内存百分比，官方没有给出。列表、图片和解析场景，我们都应在自己的分配速率与对象存活分布下测量。

#### r1 的 young、mid、old 模型

`art/runtime/gc/collector/mark_compact.cc` 把上次 GC 后的新分配视为 young：

1. 对象存活一次 GC 后进入 mid。
2. 下一次 young GC 同时标记 young 与 mid，并通过 card table 处理 old 到年轻区域的引用。card table 是按固定内存片记录跨代引用的表，可避免每次都扫描整个 old 区域。
3. 存活的 mid 对象压缩后晋升 old，存活的 young 对象压缩后进入 mid。
4. full GC 处理全堆，并重置或更新分代的划分。

“young GC 完全忽略 old”这个说法在这里不成立：old 区域通常不做整区追踪和压缩，但 old-to-young 引用仍要靠 aged/dirty cards 与根处理保证可达性。

`YoungMarkCompact` 的构造函数和 `RunPhases()` 都在 `mark_compact.cc`。它复用主回收器 `MarkCompact`，调用前把 `young_gen_` 设为 `true`，返回后再设回 `false`。

<!-- gracker-diagram: ch18-01-23-gc-generations -->
![分代 CMC 的 young、mid、old 与跨代引用](../../assets/diagrams/ch18/ch18-01-23-gc-generations.png)

图：r1 中新对象先进入 young，连续两轮存活后经 mid 晋升 old，young GC 同时处理 young 与 mid。图为分代关系；full GC 覆盖更大范围，young GC 仍需根和 old-to-young 引用，不是完全忽略 old。

#### Generational CMC 的启用门槛

下面是合并 `runtime.cc` 与 `mark_compact.cc` 判断关系的可编译示意；参数使用简化名称，不是逐行源码摘录。

```cpp
// Schematic: combines runtime.cc and mark_compact.cc, not a source excerpt.
bool shouldUseGenerationalGC(bool useUffd, bool generationalCmcFlag,
                             bool propertyEnabled) {
    if (useUffd && !generationalCmcFlag) return false;
    return propertyEnabled; // Android property default: true
}

bool useGenerationalGC(bool bakerReadBarrier, bool useUffd,
                       bool gcOptionEnabled, bool generationalCmcFlag,
                       bool propertyEnabled) {
    return (bakerReadBarrier || useUffd)
        && gcOptionEnabled
        && shouldUseGenerationalGC(useUffd, generationalCmcFlag,
                                   propertyEnabled);
}
```

顶层是三项 AND：Baker read barrier 或 userfaultfd 路径、GC 选项、`ShouldUseGenerationalGC()` 的结果。userfaultfd 为真时还要求 `use_generational_cmc` flag；`persist.device_config.runtime_native_boot.use_generational_gc` 默认 true。属性未设置不表示关闭；返回 true 也只代表取得资格，最终是否选择 CMC，仍须核对 collector 与设备事件。

<!-- gracker-diagram: ch18-01-24-gc-gates -->
![分代回收的三项顶层门槛与 CMC 附加条件](../../assets/diagrams/ch18/ch18-01-24-gc-gates.png)

图：Baker 或 userfaultfd、GC 选项和 ShouldUseGenerationalGC 三项共同决定分代资格。userfaultfd 路径还需 CMC flag 与默认 true 的属性；资格为真只是前提，进程是否选中 CMC 仍要看 collector 与设备事件。

应用这边别去修改 ART 的 device-config，也别假定所有 Android 17 设备用同一个 collector：OEM 配置、ART Mainline 和运行时选项都可能改变选择，而且 Android 17 的 ART 改进还能通过 Google Play 系统更新覆盖到 Android 12 及以上版本。

验证时我们以目标进程的 GC 事件、暂停分布、分配速率和 RSS 为依据。对同一测试负载，对比 young/full collection 次数、GC CPU 时间、mutator stall（应用线程因 GC 停顿的时间）与峰值 RSS，比只查一个属性更可靠。需要展开回收器与暂停分析时，参阅 [4.2 ART Heap、GC 与后台维护调度](../../part1-fundamentals/ch04-memory/02-art-heap-gc-maintenance.md)。

### ProfilingManager：系统事件提供采集时机

应用按进程登记希望采集的事件。只有全局结果监听器能收到触发式采集结果；`addProfilingTriggers()` 返回了，规则也未必已经生效，比如 r1 取不到 Profiling 服务时它会直接返回。每次提交前按类型去重并剔除无效项：公开 API 文档说明，列表含重复或无效类型时请求会被忽略；重新登记已注册的类型则会替换原规则。

#### API 37 主要 trigger 与产物

下表按触发条件列出 API 37 的主要 trigger，以及每种 trigger 定义的产物和附带条件。

| trigger | 触发条件 | API 37 定义的产物或边界 |
|:---|:---|:---|
| <code>TRIGGER_<wbr>TYPE_<wbr>COLD_<wbr>START</code> | <code>Application<wbr>Start<wbr>Info.<wbr>START_<wbr>TYPE_<wbr>COLD</code> | 新启动 system trace + stack sampling；采集可能延迟开始，至 <code>report<wbr>Fully<wbr>Drawn()</code> 或默认 5 秒超时 |
| <code>TRIGGER_<wbr>TYPE_<wbr>OOM</code> | 未捕获 <code>Out<wbr>Of<wbr>Memory<wbr>Error</code> | Java heap dump（堆转储）；自定义 uncaught handler（未捕获异常处理器）必须继续调用默认 handler |
| <code>TRIGGER_<wbr>TYPE_<wbr>KILL_<wbr>EXCESSIVE_<wbr>CPU_<wbr>USAGE</code> | 进程因过量 CPU 被杀，exit reason 为 <code>REASON_<wbr>EXCESSIVE_<wbr>RESOURCE_<wbr>USAGE</code> | 正在运行的 system trace 快照 |
| <code>TRIGGER_<wbr>TYPE_<wbr>ANOMALY</code> | 系统识别到资源或性能异常 | 产物随 anomaly 类型变化，<code>Profiling<wbr>Result.<wbr>get<wbr>Tag()</code> 提供类型信息 |
| <code>TRIGGER_<wbr>TYPE_<wbr>APP_<wbr>COMPAT</code> | 系统识别到未来版本将不支持的行为 | 产物随问题变化，tag 提供兼容问题信息 |

同一 UID 下有多个包都注册了 `TRIGGER_TYPE_ANOMALY` 时，部分异常可能没有产物。OOM 的另一条失败路径是自定义异常处理器没有转交默认处理器。排查缺失数据时，要把这些条件和系统限频分开查。

下面是独立的采集初始化方法中的片段（返回类型为 `void`），按 API 37 编译。`profilingExecutor` 由进程持有，`handleProfilingResult()`、`handleProfilingFailure()` 由应用实现，重型解析与上传交给有界后台任务。r1 的 `ProfilingTrigger.Builder` 还会检查对应功能开关，类型不可用时抛 `IllegalArgumentException`。示例只在构造规则时处理这个异常，让不支持的设备跳过采集。本次启动已经错过的事件，注册之后也补不回来。

```java
if (Build.VERSION.SDK_INT >= 37) {
    ProfilingManager profiling = getSystemService(ProfilingManager.class);
    if (profiling != null) {
        ProfilingTrigger coldStart;
        try {
            coldStart = new ProfilingTrigger.Builder(ProfilingTrigger.TRIGGER_TYPE_COLD_START)
                    .setRateLimitingPeriodHours(24)
                    .build();
        } catch (IllegalArgumentException unavailable) {
            return; // 退出这个独立的采集初始化方法
        }
        profiling.registerForAllProfilingResults(
                profilingExecutor,
                result -> {
                    if (result.getErrorCode() == ProfilingResult.ERROR_NONE
                            && result.getResultFilePath() != null) {
                        handleProfilingResult(result);
                    } else {
                        handleProfilingFailure(result);
                    }
                });
        profiling.addProfilingTriggers(List.of(coldStart));
    }
}
```

示例显式设置 24 小时，表示应用希望两次收到同类结果至少间隔这么久，系统还可进一步限频。按当前 `ProfilingTrigger.Builder` 文档，省略这个参数时默认间隔为 12 小时。r1 源码的初始值却是 0，表示不另加应用侧限制。需要固定策略就显式设置，别依赖默认值。

我们只在错误码为 `ERROR_NONE` 且结果路径有效时读取文件，再根据 `getTriggerType()` 和可能为空的 `getTag()` 分类。请求失败、等待超时和没有可用文件要分别记录。

trigger 适合在指定事件发生时收集现场数据，但保证不了连续采样。产物可能包含堆对象、调用栈和业务标识，上传与保留策略要遵守隐私、权限和数据最小化要求。完整使用方式参阅 [15.7 ProfilingManager](../../part3-tools/ch15-other-tools/07-profiling-manager.md)。

<!-- gracker-diagram: ch18-01-25-profiling-trigger -->
![系统 trigger 从注册到产物的条件链](../../assets/diagrams/ch18/ch18-01-25-profiling-trigger.png)

图：先注册结果 listener，再添加进程 trigger；系统事件经过限频和条件判断后才可能采集交付。冷启动采集可能晚于进程启动；discard 只保留已捕获早段，OOM 自定义处理链还须转交默认 handler。

### JobScheduler pending reason 统计

API 36 已能查到当前 pending reasons（任务暂时执行不了的原因）与有限历史。API 37 新增：

`Map<Integer, Duration> JobScheduler.getPendingJobReasonStats(int jobId)`

返回值把 `PENDING_JOB_REASON_*` 映射到该 job 在当前记录生命周期内，因该原因 pending 的累计时长。多个原因可能同时成立，各项 `Duration` 之和常会超过总等待时间。

这些统计不跨重启持久化；job 成功完成或取消时也会清空。传入的 ID 若不是当前 pending job，API 会抛出 `IllegalArgumentException`。诊断顺序我们按“当前 reasons → history → stats”推进：

- current reasons 回答此刻卡在哪里。
- history 记录近期约束变化，条目会截断，时间戳不等间隔，重启后不保留。要排查长时间等待，在作业仍处于 pending 时定期留样。
- stats 比较各原因累计阻塞时长。空映射可能表示作业无需等待就能执行；若要算占比，另取同一统计范围内的 wall time（实际流逝的等待时间）。原因可重叠，各项占比不必合计 100%，把 Duration 相加也算不出 wall time。

WorkManager 场景还要建立 `WorkSpec` 与系统 job ID 的映射；`WorkSpec` 是 WorkManager 保存的一条内部任务记录。否则，拿错 job ID 会把调度问题变成数据对齐问题。后台调度机制参阅 [5.3 后台执行、任务调度与 App Hibernation](../../part1-fundamentals/ch05-cpu-power/03-background-jobs-hibernation.md)。


### target SDK 37 适配项

#### `static final` 字段的反射与 JNI 写入

Android 17 上，target 37 及以上应用用反射或 JNI 改写 `static final` 字段时会失败，两条路径的失败结果不同：

- Java reflection 写入会抛出 `IllegalAccessException`。
- JNI（Java Native Interface，Java/Kotlin 与原生代码的调用接口）`SetStatic<Type>Field()` 写入会导致应用崩溃。

影响面常在测试注入、旧序列化框架、热修复和 native 测试工具，`setAccessible(true)` 绕不过该限制。将可变测试值放进构造参数、接口、配置对象或专用的测试替换点，常量继续保持常量。发布前我们同时扫描 Java/Kotlin 反射与 JNI，因为两条失败路径不同。

这项约束允许 ART 更积极地依赖常量语义做优化，但某段业务代码是否因此获得可测加速，还要单独测量。迁移目标是移除未受规范保证的写入行为。

<!-- gracker-diagram: ch18-01-27-static-final -->
![static final 的两条失败路径](../../assets/diagrams/ch18/ch18-01-27-static-final.png)

图：Android 17 上 target 37 及以上对 static final 的反射与 JNI 写入有不同失败结果。setAccessible 绕不过这条限制；移除未受保证写入是迁移目标，业务提速还要单独测量。

#### 大屏方向、尺寸与 Activity 配置变化

Android 17 上，显示配置的最小宽度达到 600dp 时，系统默认会忽略 target 37 及以上应用通过清单或 `setRequestedOrientation()` 设置的方向、窗口大小和宽高比限制。r1 的 `DisplayContent.isLargeScreen()` 比较的是 `smallestScreenWidthDp >= 600`，不要拿分屏后的窗口宽度代替。

游戏（按 `android:appCategory` 识别）、较小屏幕和用户在宽高比设置中明确保留应用原行为的情况属于文档列出的例外。核对产品行为还要看 `ActivityRecord.isUniversalResizeable()` 里的显示设置、兼容开关与设备配置。

适配重点是窗口尺寸变化后的正确性与帧稳定性：

- 用 `WindowMetrics`（当前窗口可用范围）和自适应布局决定内容结构，避免用物理屏幕尺寸或启动方向固化布局。
- 保存编辑、滚动、播放等 UI 状态，覆盖旋转、折叠、多窗口和桌面自由窗口。
- 检查相机预览、Surface、地图和 `AndroidView` 等嵌入组件在尺寸连续变化时的重建成本。
- 用 Perfetto 观察配置变化附近的 lifecycle、`performTraversals`（View 的一轮测量、布局与绘制遍历）、buffer queue（图形生产者与消费者之间的缓冲队列）和 missed frame。

窗口能否调整大小，和调整后 Activity 是否重建，是两个问题。Android 17 的配置变更指南没有为减少重建设置 target 37 门槛。键盘类型、键盘可用性、导航设备、触屏和颜色模式改变时，系统默认尽量保留实例，通过 `onConfigurationChanged()` 通知应用。

以插入外接键盘为例，r1 要看两步：

1. `ParsedActivityUtils.getActivityConfigChanges()` 合并清单属性。新策略的功能开关和兼容性变更 `SKIP_ACTIVITY_RECREATION_ON_CONFIG_CHANGE` 生效时，五类变化默认由应用处理。想让系统重建，就在 `android:recreateOnConfigChanges` 中列出对应项，不要同时在 `android:configChanges` 里声明。两边都写了 `keyboard`，合并时仍按应用自行处理。
2. `ActivityRecord.shouldRelaunchLocked()` 还要检查资源。新策略生效时，`AppCompatRecreateOnConfigChangePolicy` 会查包内有没有按这五类配置区分的资源。比如有按键盘类型区分的资源，系统会从跳过重建的集合中移除对应项。即使清单声明了 `keyboard`，也可能重建。

`recreateOnConfigChanges` 还接受 Android 8 已支持的 `mcc`、`mnc`（移动国家码和移动网络码），但不接受 `uiMode`。进出桌面停靠模式（desk）走另一条判断：跳过停靠重建的策略已启用、`uiMode` 中只有 desk 类型切换、包内没有 desk 专用资源时，系统才会据此跳过 `uiMode` 重建。若同时发生其他未处理的变化，仍可能重建。

下面是依赖重建来重新加载资源的 Activity 清单片段：

```xml
<activity
    android:name=".ReaderActivity"
    android:recreateOnConfigChanges="keyboard|keyboardHidden|navigation|colorMode|touchscreen" />
```

验证时我们记录变更前后的配置和 Activity 实例，区分 `onConfigurationChanged()` 与 `onDestroy()` 后重新 `onCreate()`。实例保留时要更新非 Compose 状态和嵌入组件；读取 `LocalConfiguration.current` 的 Compose 内容会重组，`AndroidView`、`AndroidFragment` 等嵌入对象仍需应用自行刷新。

#### Network Security Configuration、ECH 与 CT

Android 17 仍支持清单属性 `usesCleartextTraffic`，官方已公布废弃计划。Android 7.0（API 24）起，只要应用指定了 Network Security Configuration，系统就会忽略这个属性。把确实需要的明文例外按域名写进 XML；兼容更早系统时还要单独设置清单属性。测试时我们确认实际网络库遵循了哪份策略。

ECH 用来加密 TLS ClientHello 中的敏感信息，包括真实的服务器名称（SNI）。Android 17 的公开文档把 target 37 及以上应用的默认行为描述为启用 ECH，前提是网络库已经接入。要判断没有 ECH 配置时会不会发送 GREASE 占位扩展，还得看具体实现和模式。

在 r1 中，`NetworkSecurityConfig.defaultDomainEncryptionMode()` 要同时满足兼容开关和功能开关，才选择 `OPPORTUNISTIC`，否则为 `DISABLED`。按 `NetworkSecurityPolicy` 的定义，前者只在服务端支持时用 ECH，不发 GREASE。显式配置的 `enabled` 则不同：有 ECH 配置时使用 ECH，没有时发送 GREASE。`disabled` 两者都不用。

可以在 `<base-config>` 或 `<domain-config>` 内用 `<domainEncryption>` 配置全局或单个域名。下面为 `example.com` 及其子域名显式指定 `enabled`：

```xml
<network-security-config>
    <domain-config>
        <domain includeSubdomains="true">example.com</domain>
        <domainEncryption mode="enabled" />
    </domain-config>
</network-security-config>
```

`enabled` 不保证每次都能隐藏真实 SNI。Android 17 QPR2（API 37.2）才支持 `required`，在 r1 上强制 ECH 还没有这个选项。执行 `required` 策略时，缺少可用配置或服务端不支持会导致连接失败。用平台 TLS 的库如果没传入 ECH 配置，连接会失败。自带 TLS 的库只有在支持 `required` 时才会执行这项策略，否则仍可能明文暴露服务器名称。启用前要逐个确认客户端库、DNS HTTPS 记录和服务端支持；协商失败时查 TLS 日志，别把每次失败都解释成回退到 GREASE。

证书透明度（Certificate Transparency，CT）在 Android 16 需要应用主动开启。Android 17 对 target 37 及以上应用默认开启，允许按全局或域名退出。网络栈按 Network Security Configuration 执行 CT 时，证书链或 SCT（Signed Certificate Timestamp，日志承诺收录证书的签名时间戳）不满足策略会使 TLS 连接失败。

若某个 `domain-config` 使用用户证书库或内嵌证书作为 trust anchor（验证证书链的信任根），CT 默认会关闭；需要时可用 `<certificateTransparency enabled="true"/>` 再显式开启。

CT 校验通常用证书或握手携带的 SCT 完成，“每次连接都会访问 CT log”这个概括过头了。升级前应覆盖生产域名、备用域名、CDN 切换、证书轮换以及自定义 trust anchor。


#### 局域网访问权限

Android 17 上，target 37 及以上应用默认没有直接访问局域网的权限。需要广泛、持续访问时，声明并在运行时申请 `ACCESS_LOCAL_NETWORK`。它属于 `NEARBY_DEVICES` 权限组，用户已授予组内其他权限时不会再次弹窗。target 低于 37 且持有 `INTERNET` 的应用暂时获得隐式授权，升级 target 后这项授权就不再可用。Android 16 的试用方案已废弃。

Google Cast Output Switcher 和带 `DiscoveryRequest.FLAG_SHOW_PICKER` 的 `NsdManager` 可由系统完成发现与选择；这里的 picker 是只把用户选中的设备交给应用的系统选择器，对应场景无需直接获得整个局域网访问权。迁移时我们按产品能力在 picker 和运行时权限之间选；权限状态要单独判断，别拿连接超时来推。

在 Android 17 上，单凭 TCP 超时还证明不了权限被拒绝。原生代码可用 `android_getnetworkblockedreason(sockFd)` 检查是否返回 `ANDROID_NETWORK_BLOCKED_REASON_LNP`；UDP 被拦截时可能返回 `EPERM`。设备发现、投屏、智能家居、调试桥接和本地 HTTP 服务都要覆盖未授权、拒绝、授权及撤销，记录授权状态后再分析网络耗时。

<!-- gracker-diagram: ch18-01-30-local-network -->
![局域网访问按系统 picker 或运行时权限接入](../../assets/diagrams/ch18/ch18-01-30-local-network.png)

图：先选择系统代办发现与连接或直接局域网访问，再验证授权和实际错误。picker 只放行其规则允许的选中目标；TCP 超时或 UDP EPERM 要先结合拦截原因排除权限拦截，再谈网络性能。

#### 16KB 页面是延续性发布要求

Android 15 开始支持 16 KB 页。Google Play 的要求看的是应用的目标版本：target 35 及以上的应用必须在 64 位设备上支持 16 KB 页。按当前发布规则，自 2027 年 2 月 1 日起，不符合要求的应用更新将不再被 Google Play 接受。

纯 Java/Kotlin 应用通常已兼容。只要 APK/AAB 直接或经 SDK 带有 `.so`，就要同时检查：

- AAB 请求的 ZIP 对齐方式，以及最终 APK 中未压缩 `.so` 的实际 ZIP 对齐。
- 每个 `.so` 的 ELF 程序头中各个 `LOAD` segment（装载段）的对齐值。
- `GNU_RELRO`（重定位完成后设为只读的内存区域）尾页是否覆盖同一 `LOAD` 段内的后续可写数据。
- 所有预编译 SDK 的 native 库版本。
- `mmap()`（内存映射）、共享内存与自制 allocator（内存分配器）是否假定页大小固定为 4096 字节。
- 运行时页大小是否用 `getpagesize()` 或 `sysconf(_SC_PAGESIZE)` 获取。

AGP 8.5.1 及以上默认处理未压缩共享库的 ZIP 对齐，NDK r28 及以上默认按 16 KB 对齐新编译的 ELF。旧版 AGP 可改用压缩共享库，但这只解决打包问题，解压后的 ELF 仍需满足对齐要求。NDK r27 及以下可按官方指南为自有库显式加入 `-Wl,-z,max-page-size=16384` 与 `-Wl,-z,common-page-size=16384`；旧版 `libc++_shared.so` 和第三方预编译库仍需逐个核验。

以下命令用于检查 bundle 配置、APK 对齐和 ELF program headers。

```bash
bundletool dump config --bundle=app-release.aab
zipalign -c -P 16 -v 4 app-release.apk
llvm-readelf -lW lib/arm64-v8a/libexample.so
adb shell getconf PAGE_SIZE
```

未压缩库的 AAB 配置应显示 `PAGE_ALIGNMENT_16K`，最终 APK 还要通过 `zipalign`。无论打包时是否压缩，`readelf` 中每个 `LOAD` 段的 Align 都不得低于 `2**14`。在 16 KB 测试环境中，设备命令应返回 `16384`。

对存在 `GNU_RELRO` 的库，我们还要比较其 `VirtAddr + MemSiz` 与所属 `LOAD` 段的末端：若同一段内后面仍有可写数据，RELRO 末端必须按 16KB 对齐；若 RELRO 已占满该段剩余部分，则没有这类尾页重叠。若 RELRO 末端未对齐且后面仍有同段可写数据，即使 `LOAD` 对齐已通过，链接器仍可能把同页可写数据一起设为只读，写入时触发 `SIGSEGV`。修复应按官方 16KB 指南重编译并保留 RELRO 保护，别通过移除保护绕过问题。

这些静态检查通过后，还要在 16KB emulator 或设备上覆盖启动、动态加载、数据库、媒体与 mmap 场景。

Android 17 测试设备可以同时把 `bionic.linker.16kb.app_compat.enabled` 设为 `fatal`、`pm.16kb.app_compat.disabled` 设为 `true`，关闭兼容模式并让不兼容二进制立即终止。这是整机测试设置，测完要恢复。能在兼容模式下启动，和符合发布要求是两回事。原理和排查步骤参阅 [4.5 16 KB Page Size 与 Android 性能](../../part1-fundamentals/ch04-memory/05-16kb-page-size.md)。

<!-- gracker-diagram: ch18-01-31-page16 -->
![16 KB 兼容同时检查二进制、打包与运行](../../assets/diagrams/ch18/ch18-01-31-page16.png)

图：ZIP 对齐针对未压缩库。全部直接和间接 native 依赖都要查 ELF LOAD 对齐和运行期页大小假设，另核对 RELRO 尾页是否覆盖可写数据。AGP/NDK 默认支持不修复旧预编译库；通过工具检查后仍需真实 16 KB 环境回归。

### 运行在 Android 17 时还要检查的项目

#### App memory limits

Android 17 在部分设备上按总 RAM 对应用施加保守的内存上限，面向所有应用。退出信息需要按系统小版本解析：

- 从 Android 17.0（含本文基线 `android-17.0.0_r1`）到 API 37.1（Android 17 QPR1）：`ApplicationExitInfo.getReason()` 为 `REASON_OTHER`，还须检查 description 中的 `MemoryLimiter:AnonSwap`，避免混入其他 `REASON_OTHER`。
- Android 17 QPR2 起：`getReason()` 直接返回 `REASON_MEMORY_LIMITER`（值为 `17`），无需再依赖 description 中的旧标记。该常量在 API 37.2 加入，编译时要有相应 SDK，运行时用 `Build.VERSION.SDK_INT_FULL` 判断小版本；单凭 `SDK_INT >= 37` 推不出所有 Android 17 构建都提供它。

`TRIGGER_TYPE_ANOMALY` 可在触发限制时请求 heap dump，但交付仍受 trigger 规则约束。上面 QPR2 起的识别方式来自[官方行为变更说明](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits)和 [ApplicationExitInfo API](https://developer.android.com/reference/android/app/ApplicationExitInfo#REASON_MEMORY_LIMITER)，不改变我们其余源码分析的 r1 基线。

复现前先执行 `adb shell am memory-limiter status`。r1 分别列出限制、监测和终止进程是否启用，以及可见和不可见进程的内存与 swap 上限。设备未实施限制时，测试命令不会让它生效。统计退出原因时，把进程触及内存上限和 LMKD 因整机内存紧张而终止进程分开。

`ignore` 按 UID（应用的系统用户标识）操作，`manual` 针对 PID（进程号）。在 r1 上做受控测试，要注意命令帮助、当前文档和实现的差异：

- `ActivityManagerShellCommand.runMemoryLimiter()` 的帮助写着 `PERCENT`，实际接收整数或 `none`，不接受当前文档列出的 `max`。`MemoryLimiter.setManualLimit()` 把整数按 MiB 换算，给内存和 swap 各传一份。在两项监测均启用且设置生效时，原生层取两项之和作为 `anon + swap` 阈值，输入值本身并不是进程总上限。
- 当前文档把 `manual <pid> none` 描述为恢复默认值。r1 把 `none` 解析为 `-1` 后仍做单位换算，原生层会跳过这样的负值；对已忽略的 UID，配置消息也可能直接跳过。不要用命令返回成功判断限制已经恢复。清除测试用的忽略设置后，重新启动受测进程，复核设备状态和实际限额。

<!-- gracker-diagram: ch18-01-32-memory-limiter -->
![App 内存限制的现场识别与复现](../../assets/diagrams/ch18/ch18-01-32-memory-limiter.png)

图：这里画的是 Android 17.0 和 QPR1 的识别路径。QPR2 起改查专用 reason，description 包含旧标记不再是必要条件。

#### 后台音频

所有运行在 Android 17 的应用，后台播放、audio focus 和音量修改需要可见 Activity，或运行非 `SHORT_SERVICE` 类型的前台服务。无效状态下，播放与音量 API 会静默失效，audio focus 返回 `AUDIOFOCUS_REQUEST_FAILED`。

对 target SDK 37 的应用，后台音频操作还要求前台服务具备 while-in-use（WIU）能力。系统根据应用可见状态、明确的用户交互或受信任的系统委托，判断前台服务能否继续使用“仅在使用期间”开放的能力。应用持有 exact alarm 权限且操作 `USAGE_ALARM` 音频流时，只豁免这项 WIU 要求。

排查静默失败时，我们在 `adb shell dumpsys audio` 或 Logcat 里查包名和 `AudioHardening`：`level: partial` 表示缺前台服务，`level: full` 表示前台服务没有 WIU 能力。媒体应用应覆盖通知、蓝牙控制、车机、定时闹钟、进程冻结恢复和用户主动续播。

<!-- gracker-diagram: ch18-01-33-background-audio -->
![后台音频资格的基础与 target37 附加条件](../../assets/diagrams/ch18/ch18-01-33-background-audio.png)

图：Android 17 的音频基础资格先看可见 Activity 或非 shortService FGS，target 37 后台再看 WIU。精确闹钟加 USAGE_ALARM 只豁免附加 WIU 要求；播放静默失败和 focus 返回失败码分别观测。

#### 原生动态代码加载

在 Android 17 上，针对 target 37 及以上应用，系统把 Android 14 对 DEX、JAR 等动态代码的只读要求扩展到了原生库。通过 `System.load()` 加载的原生文件必须为只读，否则会抛出 `UnsatisfiedLinkError`。

优先避免下载并执行原生代码。确实需要动态加载时，我们区分两种文件：

- 新文件：在应用私有目录创建独立版本文件，打开写入句柄后、写入任何内容前就将文件设为只读。通过已打开的句柄写入，检查设置权限、写入和关闭是否成功，再对照可信签名或经认证的预期哈希校验内容。任一步失败都不要加载。
- 已有文件：优先删除并按上面的顺序重建。若要沿用旧文件，先验证完整性，再设为只读。文件和哈希都来自同一不可信来源，这样的校验证明不了文件可信。

加载前确认没有并发写入或路径替换，更新时切换到已验证的独立版本，不覆盖正在执行的文件。只读能满足加载检查，同一 UID 的代码之后仍可能改写这个文件。

### Choreographer Buffer Stuffing Recovery

这项机制早于 API 37 的迁移范围，但它仍存在于 `android-17.0.0_r1`，分析图形 trace 时容易和 DeliQueue 的效果混淆。buffer stuffing 指图形 buffer 的生产速度持续高于消费速度，把 buffer queue 塞满。

`frameworks/base/core/java/android/view/Choreographer.java` 中：

- `onWaitForBufferRelease(durationNanos)` 在等待超过上一帧间隔一半时设置 stuffed 状态。
- `updateBufferStuffingState()` 可能选择 `DELAY_FRAME`，主动等下一次 vsync（垂直同步信号）给 buffer queue 回落机会。
- recovery 中可选择 `OFFSET`，把动画计算时间戳减去一个 frame interval，即按前一个垂直同步周期的时刻计算。
- 多次 recovery 与累计阈值由不同 feature flag 控制；r1 的 `MAX_BUFFER_STUFFING_DELAY_NS` 为 100ms，按追加前的累计值决定是否再延迟一帧，最后一次追加可能跨过阈值，这个值只是名义上的总延迟上限。
- trace 中可出现 `Buffer stuffing recovery`、`buffer stuffed` 和记录负偏移量的事件。

`onWaitForBufferRelease()` 是隐藏接口，应用别把它当自定义调度 API。我们看到 recovery slice（trace 中带持续时间的事件片段）时，应继续查看 `dequeueBuffer` 等待、SurfaceFlinger、GPU completion、buffer 数量与主线程产出速率。recovery 是缓解 buffer stuffing 的时序策略，也可能主动延迟一帧；根因是否消失，要从这些数据另行确认。

DeliQueue 处理 Java 消息投递争用，Buffer Stuffing Recovery 处理图形 buffer queue 堵塞后的帧时序；两者都可能改善 missed frames，但要看的数据和要修的对象各不相同。

<!-- gracker-diagram: ch18-01-35-stuffing -->
![Buffer Stuffing Recovery 的等待、延迟与偏移](../../assets/diagrams/ch18/ch18-01-35-stuffing.png)

图：超过半个最近帧间隔的释放等待可触发恢复，随后可能延迟当前帧并减一帧动画时间。100ms 是追加前的累计阈值，最后一次可跨过；恢复缓解积压，不证明 GPU/合成根因已消失。

### 迁移检查清单

#### 提升 target SDK 前

- [ ] 搜索 `MessageQueue` 私有字段、hidden API、JNI 与自制 idle 检测。
- [ ] 升级到 Espresso 3.7.0+、Robolectric 4.17+，移除 `@LooperMode(LEGACY)`。
- [ ] 搜索反射和 JNI 对 `static final` 的写入。
- [ ] 盘点 HTTP 域名、ECH/CT 兼容、证书、CDN 切换与自定义 trust anchor。
- [ ] 盘点局域网发现和连接入口，覆盖 `ACCESS_LOCAL_NETWORK` 的授权状态。
- [ ] 检查动态 native library 的来源、写权限与加载流程。
- [ ] 在 sw600dp、折叠、多窗口、桌面窗口和方向变化中验证 UI 状态。
- [ ] 核对未压缩库的 16 KB ZIP 对齐；检查所有原生依赖的 ELF LOAD 对齐及 RELRO 尾页是否覆盖可写数据。

#### Android 17 运行验证

- [ ] 切换兼容性变更后先确认队列实现不同，再做同包 A/B，记录 monitor contention、排队时间和端到端指标。
- [ ] 以进程 GC 事件确认 collector 和 young/full 分布，不用单一 device-config 值替代 trace。
- [ ] 验证 Profiling trigger 的成功、限频、无产物、shared UID 和自定义 OOM handler 分支。
- [ ] 用 JobScheduler current reasons、history、stats 定位长期 pending 约束。
- [ ] 检查 `ApplicationExitInfo` 的系统小版本分支：Android 17.0/QPR1 的 `REASON_OTHER` 加 `MemoryLimiter:AnonSwap`，以及 QPR2 起的 `REASON_MEMORY_LIMITER`。
- [ ] 覆盖后台音频在可见、FGS、闹钟、冻结恢复和用户续播状态下的结果。
- [ ] 在 16KB 系统上运行包含 mmap、数据库、媒体和动态加载的回归。

#### 性能验收

- [ ] 固定设备、系统 build、应用 build、场景、热状态与 Perfetto 配置。
- [ ] 报告 P50/P95/P99、样本数和波动，不把官方内部百分比当成业务目标。
- [ ] 将 Java 消息争用、GC、Activity 重建、buffer stuffing 和网络握手放到各自的数据轨道。
- [ ] 回归正确性、功耗、峰值 RSS 与崩溃，避免只看平均帧时间。

系统与内核的分工参阅 [18.3 Android 17 Kernel 6.18 与 ARM64 安全开销](03-android17-kernel-arm64-security.md)，其中内核版本固定为 `android17-6.18-2026-06_r6`。这是 18.3 为复现实验固定的快照标签，后续发布序列已有更新；API 行为由 kernel tag 单独推导不出来。



## 常见误区

### “只升级 compileSdk，不改 target，不会影响性能”

`compileSdk` 决定编译时平台 API/资源可见范围；只有在最终 APK、依赖和其他输入可比时，才讨论它是否单独改变运行结果。即使 target 不变，新系统的所有 App 变更仍可能生效，例如 Android 14 cached 进程管理和 Android 17 部分设备内存限制。

### “升 target 后的回归都是平台优化失败”

target 会启用一组兼容性行为。任务不再执行、服务启动异常或测试框架判断不出主线程空闲，可能都来自这组兼容性行为带来的变化，对可切换的行为应逐项验证，并核对实际生效路径。

### “新性能 API 在低版本不能调用，所以没有集成价值”

可以用 API 级别、能力探测和回退实现渐进接入。价值取决于新数据是否改善诊断或控制决策，不取决于覆盖全部历史设备。

### “NN HAL 代码仍在 AOSP，说明 NNAPI 是 Android 17 新加速点”

源码存在表示平台仍维护兼容路径。NNAPI NDK 已在 Android 15 废弃，NN HAL 版本也有独立历史。性能收益必须回到当前 runtime、delegate、驱动和模型测量。

### “Android 17 的分代 GC 等于打开 userfaultfd”

userfaultfd 是 Concurrent Mark-Compact 的一条实现路径，分代是对象代际和回收范围策略。两者处在不同维度。

## 小结

回到整条链路：我们做 AOSP 性能改动，要从公共路径的线索出发，把平台、Mainline、kernel、vendor 与 target SDK 分成独立变量，用统计确认收益，用 trace 和源码解释原因。Android 12—17 的行为变化既包含面向所有应用的系统规则，也包含 target 触发的兼容变化和设备可选能力；迁移与性能回归只有把这些触发条件分别记录、分别验证，才能归因到正确的责任层。


## 参考资料

- [TestLooperManager：类和新增方法版本](https://developer.android.com/reference/android/os/TestLooperManager)
- [Android 14 非线性字体缩放](https://developer.android.com/about/versions/14/features)
- [精确闹钟权限与重载](https://developer.android.com/develop/background-work/services/alarms/schedule)
- [SystemHealthManager headroom 契约](https://developer.android.com/reference/android/os/health/SystemHealthManager)
- [应用清单 usesCleartextTraffic](https://developer.android.com/guide/topics/manifest/application-element)
- [Boot partitions](https://source.android.com/docs/core/architecture/bootloader/partitions)
- [Android app performance overview](https://developer.android.com/topic/performance/overview)
- [Android 17 behavior changes](https://developer.android.com/about/versions/17/behavior-changes-17)
- [Mainline modules](https://source.android.com/docs/core/ota/modular-system)
- [Android 17 发布：分代 CMC 与 ART 回迁范围](https://developer.android.com/blog/posts/android-17-is-here)
- [Configure ART](https://source.android.com/docs/core/runtime/configure)
- [Android common kernels](https://source.android.com/docs/core/architecture/kernel/android-common)
- [`android-17.0.0_r1` SystemServer](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/java/com/android/server/SystemServer.java)
- [`android-17.0.0_r1` ProcessState](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/ProcessState.cpp)
- [`android-17.0.0_r1` ART Mark-Compact](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/collector/mark_compact.cc)
- [`android17-6.18-2026-06_r6` kernel](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/)

### Android Developers

- [Android 12：目标版本行为变化](https://developer.android.com/about/versions/12/behavior-changes-12)
- [Android 12：所有 App 行为变化](https://developer.android.com/about/versions/12/behavior-changes-all)
- [Android 13：功能与 API](https://developer.android.com/about/versions/13/features)
- [Android 14：所有 App 行为变化](https://developer.android.com/about/versions/14/behavior-changes-all)
- [Android 14：目标版本行为变化](https://developer.android.com/about/versions/14/behavior-changes-14)
- [Android 14：前台服务类型](https://developer.android.com/about/versions/14/changes/fgs-types-required)
- [Android 15：目标版本行为变化](https://developer.android.com/about/versions/15/behavior-changes-15)
- [Android 16：功能与 API](https://developer.android.com/about/versions/16/features)
- [Android 16：目标版本行为变化](https://developer.android.com/about/versions/16/behavior-changes-16)
- [Android 17 Release Notes](https://developer.android.com/about/versions/17/release-notes)
- [Android 17：所有 App 行为变化](https://developer.android.com/about/versions/17/behavior-changes-all)
- [Android 17 MessageQueue 迁移指南](https://developer.android.com/about/versions/17/changes/messagequeue)
- [ProfilingManager API](https://developer.android.com/reference/android/os/ProfilingManager)
- [ProfilingTrigger API](https://developer.android.com/reference/android/os/ProfilingTrigger)
- [ApplicationExitInfo：内存限制退出原因与 API 37.2 前后的识别差异](https://developer.android.com/reference/android/app/ApplicationExitInfo#REASON_MEMORY_LIMITER)
- [16 KB 原生库的 RELRO 检查](https://developer.android.com/guide/practices/page-sizes#relro-flag)
- [ApplicationStartInfo API](https://developer.android.com/reference/android/app/ApplicationStartInfo)
- [FrameMetrics API](https://developer.android.com/reference/android/view/FrameMetrics)
- [PerformanceHintManager.Session API](https://developer.android.com/reference/android/os/PerformanceHintManager.Session)

#### AOSP 与平台文档

- [`android-17.0.0_r1` ProfilingManager.java](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java)
- [16 KB page size](https://source.android.com/docs/core/architecture/16kb-page-size/16kb)
- [NN HAL 驱动及版本演进](https://source.android.com/docs/core/interaction/neural-networks)
- [android17-6.18 release builds](https://source.android.com/docs/core/architecture/kernel/gki-android17-6_18-release-builds)

- [Android 10 分代 CC 与 GC 诊断](https://source.android.com/docs/core/runtime/gc-debug)
- [AlarmManager：各重载的授权与生命周期](https://developer.android.com/reference/android/app/AlarmManager)
- [通知权限及前台服务可见性](https://developer.android.com/develop/ui/views/notifications/notification-permission)
- [Service：两个 onTimeout 重载](https://developer.android.com/reference/android/app/Service)
- [Android 13：WebView 深色模式迁移](https://developer.android.com/about/versions/13/behavior-changes-13)
- [WorkDuration 的时间字段](https://developer.android.com/reference/android/os/WorkDuration)
- [PackageManager：NPU 能力声明](https://developer.android.com/reference/android/content/pm/PackageManager)
- [NNAPI NDK 的适用范围与废弃状态](https://developer.android.com/ndk/guides/neuralnetworks)
- [uses-feature 与应用分发过滤](https://developer.android.com/guide/topics/manifest/uses-feature-element)
- [PowerManager：热节流门槛](https://developer.android.com/reference/android/os/PowerManager)
- [ProfilingTrigger.Builder：限频契约](https://developer.android.com/reference/android/os/ProfilingTrigger.Builder)
- [Build.VERSION：主次版本判断](https://developer.android.com/reference/android/os/Build.VERSION)
- [兼容性变更的启停限制及重置](https://developer.android.com/guide/app-compatibility/test-debug)
- [PerfettoSQL 标准库：android.monitor_contention](https://perfetto.dev/docs/analysis/stdlib-docs)
- [Perfetto：FrameTimeline 的帧与图层关联](https://perfetto.dev/docs/data-sources/frametimeline)
- [MessageQueue 的构建选择](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/Android.bp)
- [Looper：取消息与 dump](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Looper.java)
- [Message：排序规则](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Message.java)
- [Activity 清单属性合并](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/com/android/internal/pm/pkg/component/ParsedActivityUtils.java)
- [ActivityRecord：重建和大屏规则](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityRecord.java)
- [DisplayContent：大屏阈值](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/DisplayContent.java)
- [WindowManager：大屏退出属性](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/WindowManager.java)
- [按包内资源决定重建](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/AppCompatRecreateOnConfigChangePolicy.java)
- [CT 与 ECH 默认策略](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/NetworkSecurityConfig/platform/src/android/security/net/config/NetworkSecurityConfig.java)
- [ECH 模式语义](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/NetworkSecurityConfig/platform/src/android/security/NetworkSecurityPolicy.java)
- [进程内存限制与触发采集](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java)
- [内存限制测试命令](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java)
- [内存限制原生层计量](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp)
- [ProfilingResult：结果路径与触发类型](https://developer.android.com/reference/android/os/ProfilingResult)
- [Game Mode 的设备范围](https://developer.android.com/games/optimize/adpf/gamemode/gamemode-api)
- [PendingIntent 的可变性](https://developer.android.com/reference/android/app/PendingIntent)
- [前台服务的时间配额](https://developer.android.com/develop/background-work/services/fgs/timeout)
- [PerformanceHintManager 与会话条件](https://developer.android.com/reference/android/os/PerformanceHintManager)
- [缓存应用冻结](https://source.android.com/docs/core/perf/cached-apps-freezer)
- [lmkd 与内存压力](https://source.android.com/docs/core/perf/lmkd)
- [vendor_boot 的布局](https://source.android.com/docs/core/architecture/partitions/vendor-boot-partitions)
- [Under the hood: Android 17's lock-free MessageQueue](https://android-developers.googleblog.com/2026/02/under-hood-android-17s-lock-free.html)
- [Android 17 Features and APIs](https://developer.android.com/about/versions/17/features)
- [JobScheduler API reference](https://developer.android.com/reference/android/app/job/JobScheduler)
- [Handle configuration changes](https://developer.android.com/guide/topics/resources/runtime-changes)
- [Restrictions on orientation and resizability are ignored](https://developer.android.com/about/versions/17/changes/ff-restrictions-ignored)
- [Network Security Configuration](https://developer.android.com/privacy-and-security/security-config)
- [Local network permission](https://developer.android.com/privacy-and-security/local-network-permission)
- [Background audio hardening](https://developer.android.com/about/versions/17/changes/bg-audio)
- [Support 16KB page sizes](https://developer.android.com/guide/practices/page-sizes)
- [AOSP r1：CombinedMessageQueue/MessageQueue.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/CombinedMessageQueue/MessageQueue.java)
- [AOSP r1：attrs_manifest.xml](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/attrs_manifest.xml)
- [AOSP r1：ART runtime.cc](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/runtime.cc)
- [AOSP r1：ProfilingTrigger.java](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java)
- [AOSP r1：JobScheduler.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/framework/java/android/app/job/JobScheduler.java)
- [AOSP r1：Choreographer.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)
