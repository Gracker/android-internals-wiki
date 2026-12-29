---
title: 性能测试最佳实践
chapter: '16.5'
section: '16.5'
status: finalized
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-29'
last_verified_against: AOSP android-17.0.0_r1 温控、显示、进程管理与 ART Service；AndroidX Benchmark 1.4.1 Maven 源码及制品、Compose UI Test 1.12.0-alpha03、UI Automator 2.3.0 和 Firebase Performance 23.0.2 源码；Android、Google Play、Perfetto 和 Firebase 官方文档。宿主验证包括 Kotlin 片段编译和 Benchmark 合成样本合并测试，不代表真机基准或截图实测。
confidence: medium-high
sources:
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/benchmarking-overview
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/benchmarking-in-ci
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
- type: official
  path: https://developer.android.com/develop/ui/compose/animation/testing
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-instrumentation-args
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/microbenchmark-overview
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/benchmark/macro/CompilationMode
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/benchmark
- type: official
  path: https://firebase.google.com/docs/perf-mon/custom-code-traces?platform=android
- type: official
  path: https://firebase.google.com/docs/perf-mon/troubleshooting?platform=android
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/power/thermal/ThermalManagerService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/display/mode/DisplayModeDirector.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/pm/PackageManagerShellCommand.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/ArtShellCommand.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/BackgroundDexoptJob.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/BackgroundDexoptJobService.java
- type: aosp
  path: art/libartservice/service/java/com/android/server/art/ArtManagerLocal.java
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-junit4/1.4.1/benchmark-junit4-1.4.1-sources.jar
- type: official
  path: https://developer.android.com/guide/topics/manifest/profileable-element
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/androidx/test/uiautomator/UiDevice
- type: official
  path: https://developer.android.com/reference/androidx/test/uiautomator/Until
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro-junit4/1.4.1/benchmark-macro-junit4-1.4.1-sources.jar
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.4.1/benchmark-common-1.4.1-sources.jar
- type: source
  path: https://dl.google.com/dl/android/maven2/com/google/firebase/firebase-perf/23.0.2/firebase-perf-23.0.2-sources.jar
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/compose/ui/test/MainTestClock
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/compose-ui#1.12.0-alpha03
- type: official
  path: https://developer.android.com/develop/ui/compose/testing/interoperability#uiautomator-interop
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/9844486?hl=en
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui-test-android/1.12.0-alpha03/ui-test-android-1.12.0-alpha03-sources.jar
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui-test-junit4-android/1.12.0-alpha03/ui-test-junit4-android-1.12.0-alpha03-sources.jar
- type: source
  path: https://dl.google.com/dl/android/maven2/androidx/test/uiautomator/uiautomator/2.3.0/uiautomator-2.3.0-sources.jar
tags:
  - benchmark
related_chapters:
- '15.6'
- '16.3'
- '8.3'
- '14.1'
- '5.2'
last_rework_at: '2026-12-18T09:41:36+08:00'
last_review_finalize_at: '2026-12-29T10:22:24+08:00'
last_body_apply_at: '2026-12-29T09:18:04+08:00'
last_idle_audit_at: '2026-08-06T18:35:19+08:00'
---
# 性能测试最佳实践

候选版本启动得更快了，先看看它打开的是首页，还是一张空白页。即使两次都进了首页，如果基线要从磁盘读数据，候选版本却命中了缓存，这两个数字也没法直接比较。我们得先约定测什么、在什么状态下测，再判断差异有没有超出测量噪声。

## 性能测试测量的是分布

功能测试通常一个断言就能判定一次执行，性能测试要麻烦一些：调频、缓存、GC（Garbage Collection，垃圾回收）、调度、I/O（输入输出）、温度和网络都在制造随机波动，任何单次结果都只说明那一次执行。所以要得到可比较的性能结论，我们需要同时固定三件事：

- 工作负载：入口、数据、手势、终止条件和正确性断言；
- 设备状态：硬件、系统镜像、电量、温度、显示、网络和后台活动；
- 统计协议：预热、编译状态、迭代、排除规则、聚合与回归判定。

工具能降低测量成本，测试合同仍要我们自己写。以 Macrobenchmark（跨进程测量完整用户流程的 Jetpack 基准测试库）为例，用例里缺少设备状态和工作负载断言时，它照样能跑完并给出数字，只是这些数字可能来自错误页面、空列表，甚至一次已经失败的启动。

## 先写测试合同

我们把“测试合同”定义为团队预先固定、可复核的测量约定。每个 benchmark（基准测试用例）在代码和报告中都要能回答下面这些问题：

| <span style="white-space:nowrap">项目</span> | 要写清的内容 |
|---|---|
| <span style="white-space:nowrap">目标</span> | 要保护的用户路径或代码单元 |
| <span style="white-space:nowrap">指标</span> | TTID（首次画面显示时间）、TTFD（应用报告完整显示后，相关帧渲染完成的时间）、<code>frame<wbr>Overrun<wbr>Ms</code>、CPU time、内存分配量等 |
| <span style="white-space:nowrap">方向</span> | 越小越好、越大越好或比率 |
| <span style="white-space:nowrap">范围</span> | 测量从哪里开始，到哪个可验证状态结束 |
| <span style="white-space:nowrap">状态</span> | app data（应用数据）、登录、缓存、编译、进程和 Activity 状态 |
| <span style="white-space:nowrap">环境</span> | 设备、系统 fingerprint（构建指纹）、显示、温度、电量、网络 |
| <span style="white-space:nowrap">重复</span> | 预热方式、测量迭代、独立测试运行次数 |
| <span style="white-space:nowrap">判定</span> | 产品 SLO（Service Level Objective，服务质量目标）、允许回归、噪声下限和排除规则 |
| <span style="white-space:nowrap">证据</span> | 原始 JSON、每轮 trace（系统时间线记录）、日志和构建产物摘要 |

合同写好后，测试块结束前我们要断言目标状态已经出现，比如列表加载完成、目标控件可见、视频开始播放。错误页也能很快画出首帧，只看 TTID，就可能把一次失败的启动当成性能改善。


## 测试环境标准化

环境标准化要解决的问题是：让每一轮测量发生在可复现的设备状态上。我们从设备、存储、温度、供电、显示到网络逐项过一遍，说清每一项要固定什么。

### 设备：固定参考机与用户分层

CI（Continuous Integration，持续集成）回归闸门要跑在专用物理设备上。模拟器的结果受宿主机、虚拟化、GPU 和存储的影响，性能判定要用真机，这也是 Android 官方的建议；模拟器和 Gradle Managed Devices（Gradle 托管的虚拟设备）适合检查 benchmark 能否安装、启动和产出文件。

参考设备应固定：

- 设备序列号和硬件 revision（修订版）；
- Android 版本、build fingerprint（系统构建指纹）和安全补丁；
- bootloader、vendor image 与可独立更新的 ART Mainline 模块版本；
- 电池健康、存储介质状态和实验室散热方式；
- 测试账号、区域、语言、字体缩放和无障碍设置。

用户设备分层按线上机型、SoC（System on Chip，系统级芯片）、RAM 和 Android 版本的分布取样，用于周期性兼容验证。PR（Pull Request，代码合并请求）级的细微回归，我们尽量在同一台参考设备上比较基线与候选版本；跨设备的结果服务于分层覆盖，百分比差值留给同机比较。

系统镜像选量产配置的 user 构建，或经过验证、保留了调试能力的 userdebug 构建。面向平台开发的 eng 构建、debuggable 目标包、代码覆盖率和 method tracing（逐方法记录调用轨迹）都会改变执行路径，被测目标要避开这些配置。

Macrobenchmark 的目标应用要尽量接近 release：

- `debuggable=false`；
- 在 `<application>` 下声明 `<profileable android:shell="true" />`（API 29 起支持），让 shell 工具在不开调试模式时也能采集性能数据。API 30 起若设了 `android:enabled="false"`，单开 `android:shell` 也没用；
- R8 代码优化和资源压缩配置与发布保持一致；
- 按 Macrobenchmark 指南，在目标应用中集成 ProfileInstaller 1.3.0 或更高版本，用于处理 profile 和清理着色器缓存。要测 Baseline Profile（随安装包提供的热点方法和类规则清单），还得确认规则已打进目标 APK。若在 API 34 及以上遇到 `RESULT_UNSUPPORTED_ART_VERSION`，Benchmark 1.4.1 的报错提示是把目标应用的 ProfileInstaller 升到 1.4.0 或更高版本。

### 存储与数据状态

存储剩余空间会影响文件系统回收、数据库、安装和 dexopt（ART 对 DEX 字节码的验证与编译优化）。“至少空闲百分比”没有全平台统一的数字，测试池要通过试运行确定自己的拒测线；报告里我们同时保存可用字节、总容量，以及当时有没有明显的后台 I/O。


下面这些状态要逐项定义，一句“清缓存”把它们的差别全抹平了：

- app data 是否清除；
- HTTP、图片、数据库和业务缓存是冷还是热；
- APK 是否重装；
- ART 编译与 profile 状态；
- 进程、Activity 与 task 是否存在；
- 测试数据是否固定并完成准备。

`StartupMode.COLD` 要求正式启动前目标进程不在运行。AndroidX Benchmark 1.4.1 默认还会尝试清理 shader cache（着色器缓存）和内核页缓存，但这两项管不到业务缓存、账号状态和安装状态：两项都成功，业务缓存照样可能是热的，账号可能还登着，应用也可能是刚装的。

清理页缓存失败后用例还能否跑完，取决于平台版本。API 31 起，库把系统属性 `perf.drop_caches` 设为 `3`，等它回到 `0`，设置失败或等到超时就抛出异常。更早的量产设备上，写 `/proc/sys/vm/drop_caches` 可能只留下 `Failed to drop kernel page cache` 警告，用例仍会继续。所以页缓存有没有清空，我们以逐项记录的清理结果为准，“用例通过”本身说明不了这一点。

编译重置发生在一次 `measureRepeated` 的测量循环之前，测多次冷启动也只在循环前重置一次。1.4.1 在 API 34 及以上使用 `verify` 和 `pm art clear-app-profiles`；API 24～33 的 root 会话用 `compile --reset`，非 root 会话则卸载重装，应用数据一并丢掉。所以要测登录后的冷启动，我们先确认重置走了哪条路径，再准备并检查登录状态。

<!-- gracker-diagram: ch16-05-03-reset-data-boundary -->
![编译重置何时会清掉应用数据](../../assets/diagrams/ch16/ch16-05-03-reset-data-boundary.png)

图：`None()` 也走编译重置路径，旧平台上的非 root 会话仍可能丢失应用数据。`Ignore()` 跳过重置和编译；显式设置 `androidx.benchmark.compilation.enabled=false` 也会跳过这两步。

### 温度状态门控

不同设备暴露的 thermal zone（内核温度传感器区域）各有差异：传感器位置、厂商策略各不相同，`/sys/class/thermal/thermal_zone*/temp` 在量产设备上甚至可能读不到。所以固定的摄氏度阈值跨不了机型。

我们给每台参考机建立自己的冷机基线：

1. 记录室温、设备位置和散热配置；
2. 从 `dumpsys thermalservice`、厂商可读传感器和 Perfetto（Android 系统时间线分析工具）记录热状态；
3. 运行试验确定进入降频前的状态范围；
4. 超出门控条件时暂停并冷却，样本标记为环境无效；
5. 保存每次运行的起止热状态与冷却时间。

设备 shell 里的 `cmd thermalservice override-status STATUS` 让 `ThermalManagerService` 覆盖对外报告的热状态，`STATUS` 要换成 `android.os.Temperature` 定义的有效状态码。状态变化时，监听者会收到通知，上层策略可能随之调整；传感器读数照旧，Thermal HAL、内核和厂商的温控也都还在工作。所以报告的状态正常时，设备仍可能在降频。

测试回调后我们执行 `cmd thermalservice reset`，再看 `dumpsys thermalservice` 的 `IsStatusOverride` 是否为 `false`，这一步只确认覆盖已经解除。设备能否继续测，要回到温度、频率和冷机基线上对照；热余量（headroom）预测有独立的采样和计算路径。

### 峰值路径与热稳定态

启动、短滑动这类短路径，通常关心冷机或受控的初始状态；游戏、直播、相机和长时间列表交互还必须测热稳定态。两者的前置条件和报告字段不同：

| <span style="white-space:nowrap">类型</span> | 前置条件 | 测量开始 | 报告重点 |
|---|---|---|---|
| <span style="white-space:nowrap">短路径回归</span> | 冷却到参考状态，缓存与编译状态固定 | 环境门控通过后 | 每轮时长、分布、起止热状态 |
| <span style="white-space:nowrap">持续负载</span> | 运行目标工作负载，直到温度与性能进入稳定区间 | 预热区间结束后 | 稳态时长、帧/功耗分布、频率与热状态曲线 |

我们把持续负载的“稳定”交给预先定义的滑动窗口条件去判定：在连续的固定窗口里检查温度与性能波动是否收敛。等曲线跑完再临时挑一段看起来平的区间，这样的“稳态”说服力就弱了。预热数据要保留，单独存放，与稳态统计分开。


### 电量与供电

AndroidX Benchmark 可将低电量标成 `LOW-BATTERY`，正式 CI 应按固定版本的错误策略处理。低电量与充电状态都可能影响性能，充电又可能增加发热。接电后是否限制大核因设备而异，具体行为以参考机日志和校准数据为准。

我们要在测试池内固定供电协议，比如在规定电量范围内断电跑一组测试，或使用带充电控制的设备架。协议本身可以各选各的，但基线与候选版本必须遵循同一套，并保存：

- 测试前后电量；
- 是否充电、充电功率状态；
- Battery Saver（系统省电模式）与厂商省电模式；
- 运行中是否发生充电状态切换。

“充满后一直插电”也未必就是恒定供电：厂商充电策略、电池温度和旁路供电能力各不相同。

### 显示模式、亮度与主题

60 Hz、90 Hz、120 Hz 和动态刷新率对应不同的 deadline（帧完成时限），所以比较性能回归时，我们要固定同一显示策略，至少也要记录每帧的实际 deadline。`DisplayModeDirector` 汇总设置、功耗和热状态等 mode votes（模式约束投票），应用帧率请求还会参与显示栈后续策略；写入了 `peak_refresh_rate` 和 `min_refresh_rate` 之后，最终模式仍取决于厂商实现，未必是我们指定的那个。

改设置前先保存原值，改完用 `dumpsys display` 核对实际显示模式。Android 12（API 31）起，还可以在 Perfetto 的 expected FrameTimeline（系统期望帧时间线）上查看应用各帧的时限。帧预算只给出时限，面板模式仍以读数为准。报告里我们同时记下请求模式和实测模式，确认符合约定后再比较。

亮度、自动亮度、主题和显示内容同样要保持一致。OLED 上切换深浅主题既改变显示功耗，也改变被测 UI，所以为了散热把生产场景换成另一套主题，测的就不再是用户看到的页面。测动画或转场时保留发布配置的 animation scale（动画时长缩放），系统动画一关，被测路径就变了。

比如，[Compose 动画测试](https://developer.android.com/develop/ui/compose/animation/testing)里有个方块从绿色变成红色。要核对中途的颜色，我们把 `ComposeTestRule` 的 `mainClock.autoAdvance` 设为 `false`，改变目标颜色，再调用 `mainClock.advanceTimeBy(50L)`。不过在 Android 上，绘制由 `Choreographer` 驱动，推进测试时钟之后画面可能还没更新，所以我们先调 `waitForIdle()` 等这次绘制完成，再用 `onRoot().captureToImage()` 截图和预期图比对。关闭自动推进后，`waitForIdle()` 等待期间不再拨动测试时钟。

这就是动画播放到第 50 ms 时的颜色吗？未必。[MainTestClock](https://developer.android.com/reference/kotlin/androidx/compose/ui/test/MainTestClock) 默认把请求的时长向上取整到整帧，假设测试帧长为 16 ms，`advanceTimeBy(50L)` 就会让时钟前进 64 ms。动画也没播满这 64 ms：改变状态后的第一帧先重组，下一帧动画才拿到起始时间，播放进度从零算起，用例甚至可能比动画本身跑得还快。所以截图对得上，真机在第 50 ms 显示了什么还得另找办法确认。

手动逐帧检查动画时，查几个节点就可能反复等待同一帧稳定。Compose 的 `ui-test` 和 `ui-test-junit4` 从 [1.12.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.12.0-alpha03) 起提供 `runWithoutImplicitWait`，可以省掉节点查询时的重复等待。保持 `mainClock.autoAdvance = false`，每次用 `mainClock.advanceTimeByFrame()` 推进一帧，调 `waitForIdle()` 等当前帧稳定，再用 `runOnUiThread` 在 UI 线程上执行 `runWithoutImplicitWait`。块内仅限只读断言，改变状态的操作放在块外；放到其他线程上读多个节点，可能读到不同时刻的状态。这套做法只用于逐帧检查动画，普通 UI 测试保持默认写法。

要看真机能否按时画完，我们另用 Macrobenchmark 的 [FrameTimingMetric](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics) 测同一段动画。API 31 起，`frameOverrunMs` 为正表示应用帧超时。至于这一帧最后有没有晚显示，我们打开对应迭代的 [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)，对照目标图层的 expected 和 actual，点开 actual 看 `On time finish`（应用是否按时完成）和 `Present Type`（画面是否按时呈现）。

### 本地路径与网络路径的测试方案

本地 UI、布局和滚动 benchmark，我们用预置数据或受控的 fake backend（返回固定响应的测试后端）把公共网络波动挡在结果之外。网络性能测试则要固定：

- 服务端版本、region（部署区域）和测试账号；
- 网络类型、延迟、带宽、抖动、丢包和代理配置；
- DNS（域名解析）、TLS session（加密会话）、HTTP cache（响应缓存）与连接复用状态；
- 每轮请求数据大小及服务端处理时间。

飞行模式、关 Wi-Fi、代理限速都会改变系统与应用的路径，要写进测试合同。至于真实生产接口，客户端改动与服务端、CDN（内容分发网络）或公网的变化会搅在一起，拿它当回归闸门很难分清责任。


## 消除测试干扰

环境固定之后，剩下的干扰来自设备上的无关活动：后台任务、全局设置、系统自己的维护工作。我们把它们逐个隔离。

### 专用设备与全局设置

用一揽子脚本关闭定位、同步、动画和所有后台应用，问题在于这些设置可能改变待测路径，也容易污染后续测试，所以我们改用下面这些更稳妥的隔离方式：

- 使用无个人账号、无消息推送的专用用户或专用设备；
- 固定安装清单和系统更新窗口；
- 按目标启动/交互模式准备状态。冷启动可由库终止进程，WARM/HOT 要避免在每轮正式启动前额外 `force-stop`，它会破坏要保留的进程或 Activity；
- 串行运行性能任务，禁止同设备并行测试；
- 记录 `top`、I/O、thermal 和异常系统任务作为数据质量的依据；
- 所有变更都有 tear-down（测试后的恢复动作），设备重启后重新验收状态。

`adb shell am kill-all` 以 `CACHED_APP_MIN_ADJ` 为进程筛选门槛，设备上的系统服务、前台服务和维护工作则可能照常运行。想知道还有哪些任务在抢 CPU 或做 I/O，我们看测试时段的任务记录和系统 trace。

### AndroidX SideEffectRunListener

启用 `SideEffectRunListener` 前，我们先看测试 APK 里打进了哪个类。官方参数页示例用的是 `androidx.benchmark.junit4.SideEffectRunListener`，这个类在 1.4.1 的 `benchmark-junit4` 制品里；只引入 `benchmark-macro-junit4:1.4.1` 时，就用该制品自带的 `androidx.benchmark.macro.junit4.SideEffectRunListener`。这两个类都供插桩参数按名称加载，升级时要重新核对。

两个实现都把工作交给 `DisablePackages` 和 `DisableDexOpt`。前者按名单执行 `force-stop` 和 `disable-user`，结束时对名单执行 `enable`。名单里包括 Play services 和 Google 输入法，所以登录或输入一旦依赖它们，这个监听器就先放一放。

后者 `DisableDexOpt` 从 API 24 起尝试依次取消后台 dexopt、暂停调度，结束时再启用调度；库发出了命令，各系统版本对这两个选项的支持程度也不同。

例如，使用 `benchmark-macro-junit4:1.4.1` 的模块可以这样注册监听器：

```bash
./gradlew :macrobenchmark:connectedBenchmarkAndroidTest \
  -Pandroid.testInstrumentationRunnerArguments.listener=androidx.benchmark.macro.junit4.SideEffectRunListener
```

Gradle 任务名随模块和构建变体变化。CI 要保存命令、版本和日志，在 logcat 中查 `SideEffectRunListener#onTestRunStarted` 和 `SideEffectRunListener#onTestRunFinished`，再核对包和任务的实际状态。结束回调只管重新启用，原值的恢复留给外层脚本，因为测试进程被杀时，回调可能没来得及执行。所以我们让外层脚本按测试前记录或设备池协议恢复并复验，原本禁用的包要回到禁用状态。

### 后台 dexopt 的手动控制

以下命令按 Android 17 的 ART Service 说明；旧系统先查设备上的 `adb shell pm help`，以设备上的说明为准。

| 操作 | 命令 | 语义 |
|---|---|---|
| 取消当前任务 | <code>adb shell pm bg-dexopt-job --cancel</code> | 发出取消请求后立即返回，不等待任务结束 |
| 暂停 JobScheduler 启动 | <code>adb shell pm bg-dexopt-job --disable</code> | 取消已由 JobScheduler（系统任务调度器）启动的任务，并停止后续调度 |
| 恢复调度 | <code>adb shell pm bg-dexopt-job --enable</code> | 请求重新调度后台 dexopt，不等于立即执行 |

`cancel-bg-dexopt-job` 是 `bg-dexopt-job --cancel` 的废弃别名。即便没有任务在运行，`--cancel` 也可能打印 `Background dexopt job cancelled`，所以看到这行回执后，我们先复查任务记录和 trace，再判断后台负载是否已经消失。

查状态要换一个命令：`pm bg-dexopt-job` 即使已经有任务在跑，也会等现有任务结束，再启动一个新任务并等待完成。给它传包名的旧用法也已废弃；要单独编译指定的包，Android 17 的命令提示建议改用 `pm compile -r bg-dexopt PACKAGE_NAME`。

`--disable` 的作用范围只有 JobScheduler 调度的任务，shell 或系统从其他路径启动的任务照常运行；`system_server` 退出后，禁用状态也会丢失。所以脚本要记录初态，在外层 `finally` 或 `trap` 中按初态恢复，原本应当启用才执行 `--enable`。

我们在源码里从 `PackageManagerShellCommand` 的 `ART_SERVICE_COMMANDS` 跟到 `ArtShellCommand` 看参数分发，再查 `ArtManagerLocal`、`BackgroundDexoptJob` 和 `BackgroundDexoptJobService` 的调度与取消逻辑。解释这条路径，依据就是这几个类，旧版 `BackgroundDexOptService` 不在这几个类之列。


### 锁频的适用范围

Microbenchmark（在进程内测量小段代码的 Jetpack 基准测试库）可以锁定 CPU 频率，减少调频带来的波动。在 Benchmark 1.4.1 中，锁频需要设备有 root 权限。找不到 `lockClocks` 和 `unlockClocks` 时，我们先查应用了插件的模块：从 1.4.0 起，这两个 Gradle 任务就移到了基准测试子项目。预览版 1.6.0-alpha01 的 `lockClocks` 在设备支持时优先使用固定性能模式，1.6.0-alpha03 又修复了非 root 设备上的任务失败问题。升级后要重新检查温控和测量噪声。

Macrobenchmark 这边情况不同：它测的是完整应用路径，DVFS（动态电压频率调节）、调度和 thermal 响应本来就是用户设备行为的一部分。直接写死 CPU0 的 sysfs governor（内核频率策略）或频率，这套配置一换 SoC 就失效，还可能改变线程迁移、GPU、内存和功耗行为。真要分析硬件上限时，我们就用设备专用、可恢复的实验配置，并把结果标成实验室上限，与用户代表性基线分开存放。

### Microbenchmark 与 Macrobenchmark 的稳定化差异

Microbenchmark 的 `AndroidBenchmarkRunner` 在常规测量时启动全屏的 `IsolationActivity`，让测试留在前台。未锁频且设备支持时，它还会启用持续性能模式。Macrobenchmark 则由独立测试进程驱动目标应用，按官方 CI 指南使用常规的 `AndroidJUnitRunner`。

1.4.1 的 `MacrobenchmarkRule` 在编译准备前还会请求取消正在执行的后台 dexopt：API 33 用 `pm cancel-bg-dexopt-job`，API 34 起用 `pm bg-dexopt-job --cancel`。这一步只管取消，后续调度照常；暂停调度是可选监听器的事，两者分工不同。


## 数据采样策略

采样要回答两个问题：一轮测试跑多少次，以及结果怎么聚合、怎么解释。我们先看次数从哪来。

### 迭代次数的确定

官方 API 要求设置 `iterations`，示例里也给了具体次数；具体下限要按工作负载自己找，短启动、长滚动、数据库迁移和持续视频的单轮成本与方差差异很大。

确定次数时，我们可以按这个流程来：

1. 在参考设备上重复运行候选工作负载；
2. 分离一次 instrumentation 内的迭代波动与多次 CI job（独立 CI 任务）之间的波动；
3. 确定团队需要发现的最小回归幅度；
4. 在预设显著性水平、检出能力和实际噪声下估计所需迭代与独立 job 数。置信区间宽度只是其中一个依据，一次试运行得到的窄区间，还撑不起一份样本量设计；
5. 版本化这份采样协议。

样本少的时候，P90/P95（第 90/95 百分位）会紧贴极值，估计很不稳定；十次启动算出的 P90，说的是这十次启动，线上 90% 用户的体验要靠线上数据回答。线上分位数来自不同设备和会话，实验室分位数来自同一台设备的重复运行，两者的分母本来就不同。

<!-- gracker-diagram: ch16-05-08-sampling-hierarchy -->
![独立运行、迭代与帧不是同一层](../../assets/diagrams/ch16/ch16-05-08-sampling-hierarchy.png)

图：十次启动的 P90 只描述这十次启动。一次 CI 任务里可以有多次迭代，一次滑动又会产生多帧。独立样本靠多跑几个独立任务来增加，多采几帧只是多了迭代内的帧。

### Macrobenchmark 两类指标的聚合方式

当前 Macrobenchmark 官方文档给出两种常见输出语义：

| Metric | 数据层次 | 官方输出 |
|---|---|---|
| <code>Startup<wbr>Timing<wbr>Metric</code> | 每次启动中，每个可用指标各有一个值 | min、median、max；JSON 的 `runs` 只含合并时保留的值 |
| <code>Frame<wbr>Timing<wbr>Metric</code> | 帧耗时和超时量按帧取样，`frameCount` 按轮计数 | 帧样本合并后算 P50、P90、P95、P99；`frameCount` 按单值汇总 |

`StartupTimingMetric` 的 JSON 里没有现成的 P90 字段，需要启动尾部分位时，我们从 `runs` 按版本化算法自己算，并保证足够的独立启动样本。`FrameTimingMetric` 的 P90/P95/P99 则来自帧样本池，所以我们写成“10 次滑动的 P90”时，要同时说明这 10 轮的帧是怎么合并的。

在 API 31 及以上，`frameOverrunMs` 为正表示超时，为负表示还有余量，零表示恰好到达时限。

1.4.1 对匹配成功的帧这样计时，先按纳秒相减，再换算成毫秒：

- `frameDurationCpuMs`：从 UI 线程帧开始到 RenderThread 帧结束的经过时间，包含等待；它和“两个线程在 CPU 上实际运行的时间之和”是两个量。
- `frameOverrunMs`：取 actual 帧和 RenderThread 帧两个结束时刻中较晚的一个，减去 expected 帧的结束时刻。它能告诉我们超了多久；超时落在应用、GPU 还是 SurfaceFlinger，要另找依据。

<!-- gracker-diagram: ch16-05-09-metric-aggregation -->
![启动迭代与帧样本池的区别](../../assets/diagrams/ch16/ch16-05-09-metric-aggregation.png)

图：启动按迭代取值，帧指标把各轮样本合在一起算分位数。一次滑动留下的帧越多，它在帧样本池中的权重就越大。

### 中位数、尾部与指标方向

中位数适合描述典型运行，只是对偶发长尾不敏感；慢启动或长帧我们看尾部分位，同时必须带上样本量和估计方法。

指标方向也要保持一致：

- latency、duration、overrun、慢帧占比：数值越小越好，关注高分位；
- FPS、throughput：数值越大越好，关注低分位；
- rate：同时说明分子、分母和统计单元。

帧体验优先用 `frameOverrunMs`、慢帧率或每轮帧时长分布来描述；平均 FPS 会掩盖少量冻结帧，也容易受静止画面和帧率上限影响。

### Warm-up（预热）有三种不同含义

Warm-up 在不同工具里改变的状态并不相同。要分清这三种 warm-up，我们先看编译这一侧的几个词：JIT（Just-In-Time）是运行时即时编译，AOT（Ahead-Of-Time）是运行前预编译；ART profile 记录运行中出现的热点代码，`speed-profile` 再按这些热点做预编译。

| 类型 | 目的 | 是否进入测量 |
|---|---|---|
| Microbenchmark warmup | 反复执行代码，减小 JIT 和缓存预热对计时的影响。1.4.1 默认按耗时的移动平均值和时长等条件决定何时结束 | 不进入正式统计 |
| <code>Compilation<wbr>Mode.<wbr>Partial.<wbr>warmup<wbr>Iterations</code> | 运行工作负载、收集 ART profile，再以 `speed-profile` 编译 | 发生在测量前 |
| 持续负载预热 | 让温度、频率和工作负载进入定义好的稳态 | 单独保存，不并入稳态统计 |

这三种 warm-up 各管各的状态，要分开对待。尤其 `warmupIterations` 改变的是目标应用的编译状态，本身就是测试条件的一部分。


### AndroidX Benchmark 1.4.1 的 CompilationMode

截至 2026-12-18，官方发布页列出的稳定版是 1.5.0，预览版是 1.6.0-alpha04。这里按 AndroidX Benchmark 1.4.1 的 Maven 源码解释，默认开启编译准备。升级后要重新核对实现和测量噪声。


| 模式 | 语义 | 使用建议 |
|---|---|---|
| `DEFAULT` | API 24+ 等价于 <code>Partial(Use<wbr>If<wbr>Available)</code> | 接近安装器可使用 Baseline Profile 的默认状态，但 profile 缺失不会失败 |
| <code>Partial(Require, 0)</code> | 要求 APK 中的 Baseline Profile 成功安装并做 `speed-profile` 编译 | Baseline Profile 回归闸门 |
| <code>Partial(Disable, N)</code> | N 必须大于 0。运行 N 次收集 profile，再做 `speed-profile` 编译 | 模拟由工作负载形成的 profile-guided 状态 |
| `None()` | 按该版重置路径清理编译/profile 后不主动预编译，运行中仍允许 JIT | 对照无预编译路径；不是关闭 JIT，也不保证全局最慢；旧平台非 root 重置会清数据 |
| `Full()` | `speed` 模式做完整方法 AOT，未承诺预先完成所有类初始化 | 用于控制编译状态；不代表性能上限，代码体积增大时可能比 `Partial` 更慢 |
| `Ignore()` | 不重置也不编译 | 实验性 API（`ExperimentalMacrobenchmarkApi`），适用于外部已控制 ART 状态的测试 |

`CompilationMode.DEFAULT` 和直接构造 `Partial()` 有个容易漏掉的差别：前者在 API 24 起有 Baseline Profile 就用，后者默认是 `Require`，安装失败会让测试失败。下面的 JUnit 4 测试片段要求目标应用包含 ProfileInstaller，并用 AGP 7.0 或更高版本把 Baseline Profile 打进 APK，它检查安装是否成功，并测量这种编译条件下的冷启动。每条规则覆盖了什么、性能有没有改善，要另做对照；迭代次数和等待超时都只是示例。

```kotlin
@get:Rule
val benchmarkRule = MacrobenchmarkRule()

@Test
fun coldStartupWithRequiredBaselineProfile() {
    benchmarkRule.measureRepeated(
        packageName = "com.example.app",
        metrics = listOf(StartupTimingMetric()),
        compilationMode = CompilationMode.Partial(
            baselineProfileMode = BaselineProfileMode.Require,
            warmupIterations = 0,
        ),
        iterations = 10,
        startupMode = StartupMode.COLD,
        setupBlock = { pressHome() },
    ) {
        startActivityAndWait()
        val ready = By.res("com.example.app", "home_ready")
        check(device.wait(Until.hasObject(ready), 5_000) == true) {
            "Timed out waiting for home_ready"
        }
    }
}
```

`home_ready` 要换成能区分成功内容、空页和错误页的稳定控件标识。示例按 View 资源 ID 查找，两个参数拼出来的是 `com.example.app:id/home_ready`。如果首页用的是 `Modifier.testTag("home_ready")`，从 Compose 1.2.0-alpha08 起，可以在这棵子树的上层用 `Modifier.semantics { testTagsAsResourceId = true }` 暴露标签。此时把选择器换成 `By.res("home_ready")`。带上包名反而匹配不到这个标签，页面明明已经显示，用例却会等到超时。详见 [Compose 与 UI Automator 互操作](https://developer.android.com/develop/ui/compose/testing/interoperability#uiautomator-interop)。

直接检查 `wait` 的返回值，条件未满足就让用例失败。如果忽略返回值再查一次，控件恰巧在两次调用之间出现，超时也会被判成成功。这里等的是业务状态；TTID 和 TTFD 的终点由启动 trace 决定，不取 `wait` 返回的时刻。

把 `baselineProfileMode` 设为 `BaselineProfileMode.Require`，同时让 `warmupIterations` 大于 0，库就会先安装 Baseline Profile 并编译，再运行预热用例，收集运行时 profile 后再编译一次。要分清两种 profile 的作用，可以在同一测试条件下分别测 `Require` 且不预热、`Disable` 且预热，以及 `None()`。

<!-- gracker-diagram: ch16-05-12-partial-profile-flow -->
![Baseline安装与运行热点分别控制](../../assets/diagrams/ch16/ch16-05-12-partial-profile-flow.png)

图：`Require` 要求安装成功。若还指定了预热次数，库会在安装并编译后执行工作负载、收集运行时 profile，再编译一次。

### 启动模式控制的状态范围

`StartupMode` 描述的是正式启动前希望保留的状态：

- `COLD`：目标进程不存在，启动时要创建进程和 Activity；
- `WARM`：进程还在，重新创建 Activity；
- `HOT`：进程和 Activity 都还在，只把已有的 Activity 带回前台。

1.4.1 的冷启动顺序是 `setupBlock` → 尝试清理着色器缓存 → 终止进程 → 尝试清理内核页缓存 → 检查进程已退出 → 正式测量。账号、业务数据和入口 Intent 仍由用例控制。需要跨轮保留的数据，要写入持久存储、放在外部测试环境里，或在新进程启动后重新准备。

`WARM` 和 `HOT` 会在首轮正式测量前额外执行一次 `setupBlock` 和测量块，用来预热进程，这一轮不计入统计，和 `Partial` 收集编译用 profile 的预热是两回事。使用 `startActivityAndWait()` 时，库会为 `WARM` 加上 `FLAG_ACTIVITY_CLEAR_TASK`，`HOT` 这边库不做清空。进程和 Activity 是否真的按预期复用，我们还要在 trace 里核对。

<!-- gracker-diagram: ch16-05-14-cold-setup-order -->
![COLD的setup到正式测量顺序](../../assets/diagrams/ch16/ch16-05-14-cold-setup-order.png)

图：冷启动在 `setupBlock` 之后才杀进程，所以只写进目标进程内存的数据留不到正式测量。

## 排除规则与异常值

样本里出现慢值、崩溃或错误页时，该剔除还是该判失败，要在运行前就定好规则。我们先分开三类情况：实验装置失效、被测目标失败、有效慢样本。应用崩溃、错误页或动作未完成属于目标失败；把它们按“环境无效”删掉再判通过，失败就被记成了环境问题。可预定义的无效条件或失败类别包括：

- 热状态门控失败；
- 目标页面断言失败；
- 设备发生系统更新、重启或充电状态变化；
- trace 缺失、metric 无样本或脚本未完成目标动作；
- 已识别的设备池故障。

看到慢值后再以“可能遇到 GC”删掉，等于系统性美化结果，所以有效慢样本要保留并用 trace 调查。每次排除或失败，我们都保存原因、原始记录与前后样本量；样本不足或选择性缺失时先不下结论——幸存样本只代表幸存的轮次，总体是否通过要等补齐样本再判。

<!-- gracker-diagram: ch16-05-15-invalid-failed-slow-samples -->
![无效环境、目标失败与有效慢样本](../../assets/diagrams/ch16/ch16-05-15-invalid-failed-slow-samples.png)

图：先按预定义规则区分环境无效、目标失败和有效慢值，再决定统计、阻断与补证。崩溃或错误页记为目标失败，判通过时要把它们算在内；缺失的样本保持缺失，排除数量和原始记录都需保留。

## 性能基线与回归检测

有了单次运行的规范，我们下一步要把结果变成可比较的基线，并定义什么样的变化才算回归。

### 版本化的基线

一份能用来比较的基线，至少要绑定下面这些内容：

- 目标 Git SHA（提交标识）、APK 与 AAB（Android App Bundle）摘要和构建工具版本；
- Benchmark、AGP（Android Gradle Plugin）、Kotlin、R8 与 ProfileInstaller 版本；
- 设备序列、build fingerprint 和 ART Mainline 版本；
- workload、测试数据、编译模式、启动模式和迭代协议；
- 环境状态与排除规则；
- 原始 JSON、trace 和统计脚本版本。

如果我们只存一个 median 数字，应用、设备、Benchmark 升级和统计脚本的变化就都挤在一个数里，分不出彼此。

### 同机配对与交错运行

候选版本和基线版本放在同一台设备上跑，先减少设备间的差异。温度或后台活动还会随时间漂移，所以我们按 A/B/B/A（基线、候选、候选、基线）或随机顺序交错运行，免得先跑完全部基线再跑全部候选，把时间偏差引进来。

配对比较时，我们保留每个 block（成组执行批次）的顺序、环境状态和两侧结果；多台设备各自算变化，再按设备层次汇总，不同机型的原始毫秒留在各自的设备层里。

<!-- gracker-diagram: ch16-05-16-paired-versioned-baseline -->
![版本化基线与同机交错对照](../../assets/diagrams/ch16/ch16-05-16-paired-versioned-baseline.png)

图：基线绑定构建、状态、工具和协议，在同机 block 中交错或随机运行基线与候选。A/B/B/A 是控制漂移的示例；它不自动消除所有热、缓存、网络和顺序效应。

### 回归阈值的来源

候选版本和基线一样慢，能放行吗？如果两者都违反了产品 SLO，候选版本照样要按违约处理。反过来，即使候选版本还在 SLO 以内，相对基线的劣化也可能已经大到需要阻断。

“P50 回归 10%、P90 回归 20%”这样的阈值要按工作负载分别标定，换个场景直接套用就会失真。我们把绝对 SLO 违约和相对回归分开判，任一项都可以独立阻断：

1. 先检查数据质量和覆盖范围，确认目标动作已完成。无效样本和目标失败分别记录，数字再好看也不算通过。
2. 按预定规则检查候选版本是否违反绝对 SLO。
3. 在同一台设备上按同一份测试合同对照两个版本，报告变化方向和绝对差。基线为正且远离零、比值有意义时，再算相对变化。比如 `frameOverrunMs` 从负变正，说明从有余量变成了超时。用负的基线作分母，算出的百分比反倒是负数，这时直接报相差多少毫秒。
4. 用预定的区间或重复 job 评估不确定性。相对基线的劣化要达到预定的工程幅度，且超出测量噪声，才足以阻断。涉及多个指标时，事先约定如何判定和控制错误率。
5. 分别记下两项结果，再按预定规则合并。哪一项样本不足，就把那一项留待补样后再判。

| 合并结果 | 判定条件 | 报告里写什么 |
|---|---|---|
| 通过 | 候选版本符合 SLO，且同机对照足以判定相对劣化未达到阻断条件 | 列出 SLO、两个版本的差值和区间 |
| 阻断 | 绝对 SLO 违约，或相对回归触发阻断条件 | 写清触发阻断的项目。另一项若缺样本，仍记为未知 |
| inconclusive（证据不足） | 暂无一项满足阻断条件，但至少一项因样本不足仍无结论 | 指明哪一项缺样本，以及补样或停止的条件 |

若要自动增加独立运行，追加批次、最大样本数、停止规则与最终判定都要预先固定，反复查看结果、一直加到显著会改变错误率。p 值指的是在零假设和模型假定成立时，得到与观测结果一样极端或更极端的统计量的概率；要回答“有没有回归”，我们看效应量和区间，再判断差异是否大到需要阻断。

<!-- gracker-diagram: ch16-05-17-absolute-relative-gates -->
![SLO违约与相对回归独立判定](../../assets/diagrams/ch16/ch16-05-17-absolute-relative-gates.png)

图：质量检查通过后，假设同机对照还缺样本。若候选版本已违反 SLO，单凭这一项就可以阻断；若候选版本达标，还得等对照结果，才能决定是否放行。

### 趋势面板与 PR 闸门

假如每次改动都让启动慢一点，单看每个 PR，差值可能都没到阻断阈值。我们用 PR 闸门拦截明确的回归，用长期趋势找出这些逐次累积的变化。

| 趋势面板上保留什么 | 看到指标变差，先查什么 |
|---|---|
| 每台参考设备的逐轮原始值与 median | 只有个别样本慢，还是同一台设备的中位数也在持续变差？ |
| 控制限（历史波动边界）或历史噪声带 | 变化超出了这台设备以往的波动范围吗？是否违反产品 SLO 要另行判断。 |
| Benchmark、系统镜像和设备维护事件 | 变化从哪次运行开始？当时是否升级了工具、更换了镜像或维护了设备？ |
| 基线切换点及原因 | 前后两次比较用的是同一条基线吗？为什么切换？ |
| 数据缺失、排除和设备健康 | 哪些样本缺失或被排除？当时设备状态如何？ |

基线更新要走审批并留迁移记录。新功能改变了工作量，可以建新场景或新 SLO；已经发生的退化要留在面板上，移动基线藏不住它。

## 测试报告的撰写规范

我们写的性能报告要同时支持两件事：复现实验和做出决策。

### 支持复现与决策的报告结构

我们建议按下面的结构来写：

1. 决策摘要：通过、阻断或证据不足，指出受影响场景；
2. 测试合同：工作负载、状态、设备、版本和统计协议；
3. 数据质量：样本量、排除、thermal、显示、供电和脚本断言；
4. 结果：基线、候选、绝对差、相对差、区间和 SLO；
5. 证据：JSON、每轮 trace、日志、构建摘要和关联变更；
6. 归因状态：已验证原因、待证实假设与下一项实验；
7. 处理人和复测条件。

结果表可使用以下列：

| 指标 | 基线 | 候选 | 绝对变化 | 相对变化 | 不确定性 | SLO | 决策 |
|---|---:|---:|---:|---:|---:|---:|---|

表中每一行都链接到原始测试产物。`StartupTimingMetric` 要标明最小值、中位数、最大值和实际纳入的启动次数。`FrameTimingMetric` 要标明分位数、帧数、API 版本，以及是否使用 `frameOverrunMs`。

### 相关性与根因的区分

“候选版本更慢”是测量结果，“某次慢样本同时出现了 GC”只是相关现象；要把它写成已验证原因，中间还差 trace、源码改动、对照实验或回滚验证这一步。

根因段落应区分：

- observation（观测）：稳定复现的现象；
- evidence（证据）：trace、日志、源码或对照结果；
- hypothesis（假设）：尚需实验验证的解释；
- decision（决策）：下一项实验或修复。

截图只作辅助；报告里我们还要保存可查询的 trace、时间范围、process/thread 和 SQL/metric 定义，让另一位工程师能复核。


## Macrobenchmark 在 CI 中的集成

把 Macrobenchmark 放进 CI，我们主要处理三件事：runner 选择、产物归档和错误策略。

### runner 与构建产物

runner 的选择两边不同：Microbenchmark 用 `androidx.benchmark.junit4.AndroidBenchmarkRunner`；Macrobenchmark 用常规 `AndroidJUnitRunner`，目标 APK 与 test APK 分开构建。目标构建变体要尽量接近 release，拿 debuggable 构建来替代，测出来的数字就偏了。

CI 至少归档：

- `*-benchmarkData.json`；
- 每个 Macrobenchmark measured iteration（正式测量迭代）的 `.perfetto-trace`；
- instrumentation stdout/stderr 与 logcat；
- 目标 APK、test APK 和摘要；
- 设备与环境 manifest（清单）；
- 统计与报告程序版本。

Gradle 会把额外测试输出复制到 `build/outputs/connected_android_test_additional_output/...`。目录层次随 module、构建变体和工具版本变化，我们从任务输出或 artifact glob（产物路径通配模式）定位当前目录。

### 真机与模拟器的分工

不同环境各自适合的任务，我们先并排对照：

| 环境 | 适用任务 |
|---|---|
| 专用本地真机 | PR 闸门和高灵敏度趋势 |
| Firebase Test Lab 真机 | 设备覆盖、周期性趋势；先量化共享环境噪声 |
| 模拟器 / GMD | 安装、导航和断言的冒烟测试；验证产物时另跑开启输出的用例 |

只想确认用例能否进首页，可以设 `androidx.benchmark.dryRunMode.enable=true`。在 1.4.1 中，Macrobenchmark 只做一次正式测量，默认跳过编译准备，且不写 `*-benchmarkData.json`。因此快速模式按默认参数跑通，只说明流程通了；即使用例里写了 `Require`，Baseline Profile 装没装上也要到验收那一轮才看得出：我们关闭快速模式、开启输出，另跑一次。模拟器和快速模式的结果都留在性能基线之外。

### suppressErrors 的使用限制

`androidx.benchmark.suppressErrors` 可以把 `DEBUGGABLE`、`LOW-BATTERY`、`EMULATOR`、`NOT-PROFILEABLE` 等错误降为警告。1.4.1 在启用 profileable 检查的 API 29、30 设备上才会报 `NOT-PROFILEABLE`。其他版本没报错时，所需的 trace 数据是否齐全，我们仍要单独核对。

1.4.1 已把 `METHOD-TRACING-ENABLED` 当作警告处理，`DEVICE-TRACING-MISCONFIGURED` 则在这个参数的作用范围之外。开启方法跟踪会影响执行速度，跟踪阶段的数据要和未开启时的数据分开看。正式回归测试要修复环境，只有特意研究低电量表现时才考虑放宽电量检查。

同一设备上的并发测试要在 CI 里排开，并定期用固定工作负载检查设备漂移。更换设备、电池老化、系统更新或升级 Benchmark 后，我们重新估计噪声。

### JSON 的解析与使用

解析 1.4.1 的 JSON 时，我们先分清 `metrics` 和 `sampledMetrics`：

- `metrics` 保存单值指标的 `minimum`、`maximum`、`median` 和一维 `runs`。合并时，库先取所有迭代中出现过的单值指标名的并集，再跳过指标名不全的迭代。比如只有部分启动报出了 TTFD，缺 TTFD 的那次启动即使有 TTID，它的 TTID 也不会进入 `runs`。如果所有迭代都没有 TTFD，结果里就没有这个字段。
- `sampledMetrics` 用二维 `runs` 保留每轮的样本数组，按所有帧合并后的分布计算 `P50`、`P90`、`P95`、`P99`。某个采样指标只在部分迭代出现时，合并会报错。

我们先把 `repeatIterations` 和各指标的 `runs` 长度对照。启动次数对不上时，在 logcat 里搜 `Skipping results from iter`；合并每个单值指标时，同一轮都可能再打印一次，所以按用例和迭代编号去重，日志行数本身靠不住。

举个例子：同一用例测了三轮启动，只有中间一轮缺 TTFD。迭代编号从零开始，日志里跳过的是编号 `1`，回查这次启动要找文件名带 `iter001` 的 trace；TTID 的 `runs[1]` 已经对应 `iter002`。如果三轮还都采集了帧耗时，帧耗时的 `runs[1]` 仍对应 `iter001`。日志或其他记录还原不了编号时，哪一轮缺了数据就先记为未知。

估计不确定性时，我们要区分独立任务、任务内的迭代和迭代内的帧：独立运行以任务为单位，同一次运行里的相邻帧都算在同一个任务里。解析器还应：

- 校验 schema（字段结构及版本约定）和 Benchmark 版本；
- 保留 `runs`，不只保存 median；
- 区分 single metric 与 sampled metric；
- 将必需指标缺失、非有限值、零有效样本和目标失败分开报错/判无效，保留缺失原因。缺失就保持缺失，填零会把失败伪装成改善；
- 保存 `repeatIterations`、`warmupIterations` 与 context；
- 关联同一次测试生成的 trace 文件。

CI 自己计算 P90 或置信区间时，我们要把插值方法和 bootstrap（有放回重采样）参数都固定下来，并给统计脚本单独做回归测试。

<!-- gracker-diagram: ch16-05-19-ci-artifact-pipeline -->
![CI将流程检查和数值门禁分开](../../assets/diagrams/ch16/ch16-05-19-ci-artifact-pipeline.png)

图：流程检查通过后，另在真机上跑正式测量。先验收产物、核对缺失和失败，再判定 SLO 与相对回归。

## 扩展：Firebase Performance Monitoring 的适用范围

Firebase Performance Monitoring（FPM）提供线上启动、网络和 custom code trace（自定义代码区间）数据。我们用它观察真实用户的版本趋势，它与受控设备上的合入前 benchmark 各管一段。

### 当前 custom code trace 限制

启用 Performance Monitoring Gradle 插件的插桩后，可以用 `@AddTrace` 测一个方法从进入到返回用了多久，里面调用其他方法的耗时也算在内。自定义指标和属性要另外加：按业务状态分组，或记录这段时间处理了多少条数据时，我们就用 `FirebasePerformance.getInstance().newTrace(name)` 手动创建 trace，自己调用 `start()` 和 `stop()`。

Firebase 的 Android 自定义代码跟踪指南给出了以下约束：

- trace name 最长 100 个字符，无首尾空白，且不以下划线开头；
- metric name 最长 100 个字符，无首尾空白，且不以下划线开头；
- 每条 custom code trace 最多 32 个 metrics，包含默认 Duration；
- attribute name 最长 32 个字符，只允许 `A-Z`、`a-z`、`_`，不含空格或首尾空白，首字符要避开下划线；
- 每条 trace 最多 5 个 custom attributes（自定义属性），不得包含可识别个人的信息。

排查名称问题时，我们先注意两份官方文档的差异。故障排查页把 trace 和 metric 名称上限都写成了 32 个字符；Android 的 `firebase-perf:23.0.2` 对这两类名称都按 100 校验，与自定义代码跟踪指南一致。属性名则不同：这个版本的客户端允许最长 40 个字符，首位必须是英文字母，后续还允许数字和下划线，开头则要避开 `firebase_`、`google_` 或 `ga_`。我们按指南把属性名限制在 32 个字符内，只用英文字母和下划线，并避开这些保留前缀，因为客户端接受的名称，服务端未必收录。

一条 trace 在控制台里找不到，我们先查有没有按顺序开始和结束，再查名称和采集配置；设备端限流、动态采样和服务端限流都会影响样本量。所以 trace 按业务区间创建，逐帧埋点会增加开销，每帧也未必都有记录。

FPM 可以按版本、设备、国家等维度筛选。它的 session 时间线展示同一次应用会话里采集到的事件，要查线程调度还得看 Perfetto 系统时间线。

### 延迟与报警

Android Performance Monitoring SDK 19.0.10 起（对应 Firebase Android BoM 26.1.0 起）支持近实时处理。数据通常在采集后几分钟内显示在控制台，这里说的是控制台上的可见延迟，上传和告警的时限另算。首次检测、离线、批量上传和服务故障都可能带来额外延迟。

不兼容近实时处理的旧 SDK，数据可能晚约 36 小时才显示。如果刚发布的版本升级了 SDK，我们先看新旧版本各有多少数据已经到达，再比较同一时间窗内的趋势。报告里要写明数据新鲜度、覆盖范围和 SDK 组成。


### 与其他数据源的分工

我们按数据源列出各自适合回答的问题：

| 数据源 | 适合回答的问题 |
|---|---|
| Macrobenchmark / Microbenchmark | 候选改动在固定实验条件下是否回归 |
| Android vitals | Play 用户的启动、渲染、ANR 等版本趋势。数据只来自同意共享使用情况和诊断数据的用户，覆盖部分设备和系统版本 |
| FPM | 启动、网络与自定义 trace 的线上分群 |
| 自建遥测 | 自定义业务终点、采样与低延迟诊断 |
| Perfetto / ProfilingManager | 按权限和配置分析单次系统或进程现场。平台 `ProfilingManager` 从 API 35 引入，请求受限流约束，不保证每次都有结果 |

实验室与线上数据对不上时，我们先比较设备分布、入口、缓存、编译和指标定义——两个系统可能都是对的，只是观测对象不同。

## 在 Perfetto 中复核 benchmark

Macrobenchmark 为每个 measured iteration 生成独立 Perfetto trace，我们拿它来检查：

- 启动：launch intent（启动请求）、进程创建、`bindApplication`（系统把应用绑定到新进程）、首帧与 `reportFullyDrawn()`；
- 帧：expected/actual FrameTimeline（期望帧与实际帧时间线）、主线程、RenderThread、GPU 与 SurfaceFlinger；
- 调度：线程运行、睡眠、抢占、CPU 迁移和频率；
- I/O 与 ART：`dex2oat`（ART 的 DEX 编译工具）、JIT、GC、文件系统和 Binder（Android 跨进程调用机制）；
- 测试动作：用测试日志和业务断言核对控件是否出现，再对照 trace 检查滚动区间。

复核 TTID 和 TTFD，我们先找起点。1.4.1 在 API 29 起取目标 `launching` 之前最后一个 `MetricsLogger:launchObserverNotifyIntentStarted` 的起点。在更早的系统上，冷启动和温启动从 `launching` 算起，热启动用 `activityResume` 的起点估算。跨版本比较时要标明这个差别。

TTID 看首个匹配帧的 RenderThread 结束时刻。TTFD 还要找到 `reportFullyDrawn()` 对应的信号，取包含该信号或在其后出现的首个匹配帧的 RenderThread 结束时刻。以 Compose 为主的页面，我们按内容状态用 `ReportDrawnWhen` 等接口报告，`Activity.reportFullyDrawn()` 的手动调用放到组合之外。API 29 以前可能取不到 TTFD；即使在较新的系统上，缺少关键 slice 也可能导致指标缺失或匹配失败。缺失的指标保持缺失，页面是否可交互仍要单独断言。

在 API 31 及以上，我们先看目标图层的 expected 和 actual FrameTimeline，用帧标识对照 `doFrame` 和 RenderThread，再查 GPU、同步栅栏和 SurfaceFlinger。1.4.1 会过滤未结束的 slice 和重同步记录，匹配不全的帧也可能不进样本池。Perfetto 文档还注明 FrameTimeline 不支持 `SurfaceView`，所以看视频或游戏画面时，宿主窗口的帧未必是全部。

动态刷新下，每帧的时限可能不同，卡顿要对照每帧自己的时限来判，统一的 `DrawFrame > 16 ms` 阈值套不上所有帧；一个分类也只能当线索，认定根因还需要别的依据。

trace 和结果对不上时，我们按顺序检查 metric 语义、测量范围、应用断言、编译/启动模式和环境。后台 I/O 只是可能原因之一，把它写进结论之前，先在 trace 里找到依据。


## 常见误区

- 只测一次，把偶然结果写成基线。
- 用模拟器数值阻断真机性能回归。
- 将 `StartupMode.COLD` 解释为清数据或全新安装。
- 将 `CompilationMode.None()` 解释为冷缓存用户状态。
- 把 `Partial.warmupIterations` 当成普通测量预热。
- 用十次启动的 P90 代表线上用户 P90。
- 把所有帧合并后的 P90 当成多次启动的 P90。
- 关闭动画、网络或定位后，却声称测量生产 workload。
- 用 thermal status override 隐藏真实降频。
- 对 Macrobenchmark 写死 CPU0 sysfs 频率。
- 启用 `--disable` 后忘记恢复后台 dexopt。
- 观察慢样本后删除“异常值”。
- 用固定百分比阈值覆盖所有指标。
- 只保存 median，不保存 runs 与 trace。
- 用相关事件直接下根因结论。

## 与其他章节的关系

- §5.2 解释 Thermal HAL（Framework 与厂商温控实现的接口）、framework 状态与设备降频。
- §8.3 定义冷、温、热启动及优化路径。
- §14.1 介绍 Perfetto 抓取与实验配置。
- §15.6 介绍 Android 自动化性能工具与 Macrobenchmark 回归门禁。
- §16.3 定义指标合同、SLO、线上采样、聚合与报警。

## 参考资料

### Android 官方

- [Benchmark your app](https://developer.android.com/topic/performance/benchmarking/benchmarking-overview)
- [Benchmark in Continuous Integration](https://developer.android.com/topic/performance/benchmarking/benchmarking-in-ci)
- [Write a Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)
- [Capture Macrobenchmark metrics](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)
- [Compose 动画测试](https://developer.android.com/develop/ui/compose/animation/testing) <!-- material_id:24-动画测试时钟 -->
- [MainTestClock：测试帧、重组与绘制](https://developer.android.com/reference/kotlin/androidx/compose/ui/test/MainTestClock)
- [Compose UI 1.12.0-alpha03 发布说明](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.12.0-alpha03)
- [Compose 与 UI Automator 互操作](https://developer.android.com/develop/ui/compose/testing/interoperability#uiautomator-interop)
- [Android vitals 的数据来源和指标](https://support.google.com/googleplay/android-developer/answer/9844486?hl=en)
- [Macrobenchmark instrumentation arguments](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-instrumentation-args)
- [Microbenchmark](https://developer.android.com/topic/performance/benchmarking/microbenchmark-overview)
- [CompilationMode](https://developer.android.com/reference/kotlin/androidx/benchmark/macro/CompilationMode)
- [AndroidX Benchmark releases](https://developer.android.com/jetpack/androidx/releases/benchmark)
- [profileable](https://developer.android.com/guide/topics/manifest/profileable-element)
- [ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager)
- [UiDevice.wait](https://developer.android.com/reference/androidx/test/uiautomator/UiDevice)
- [Until.hasObject](https://developer.android.com/reference/androidx/test/uiautomator/Until)
- [Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)

### Firebase 官方

- [Custom code traces](https://firebase.google.com/docs/perf-mon/custom-code-traces?platform=android)
- [Performance Monitoring troubleshooting](https://firebase.google.com/docs/perf-mon/troubleshooting?platform=android)
- `https://dl.google.com/dl/android/maven2/com/google/firebase/firebase-perf/23.0.2/firebase-perf-23.0.2-sources.jar`

### AOSP android-17.0.0_r1

- `frameworks/base/services/core/java/com/android/server/power/thermal/ThermalManagerService.java`
- `frameworks/base/services/core/java/com/android/server/display/mode/DisplayModeDirector.java`
- `frameworks/base/services/core/java/com/android/server/pm/PackageManagerShellCommand.java`
- `frameworks/base/services/core/java/com/android/server/am/ActivityManagerShellCommand.java`
- `frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java`
- `art/libartservice/service/java/com/android/server/art/ArtShellCommand.java`
- `art/libartservice/service/java/com/android/server/art/BackgroundDexoptJob.java`
- `art/libartservice/service/java/com/android/server/art/BackgroundDexoptJobService.java`
- `art/libartservice/service/java/com/android/server/art/ArtManagerLocal.java`

### AndroidX 源码

- `https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar`
- `https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-junit4/1.4.1/benchmark-junit4-1.4.1-sources.jar`
- `https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro-junit4/1.4.1/benchmark-macro-junit4-1.4.1-sources.jar`
- `https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.4.1/benchmark-common-1.4.1-sources.jar`
- `https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui-test-android/1.12.0-alpha03/ui-test-android-1.12.0-alpha03-sources.jar`
- `https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui-test-junit4-android/1.12.0-alpha03/ui-test-junit4-android-1.12.0-alpha03-sources.jar`
- `https://dl.google.com/dl/android/maven2/androidx/test/uiautomator/uiautomator/2.3.0/uiautomator-2.3.0-sources.jar`
