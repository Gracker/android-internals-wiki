---
title: 竞品分析方法
chapter: '16.6'
section: '16.6'
status: finalized
applicable_versions: Android 8.0 (API 26) - Android 17 (API 37)
last_verified: '2026-12-20'
last_idle_audit_at: '2026-12-20T22:43:07+08:00'
last_verified_against: AOSP android-17.0.0_r1 启动等待与绘制回报、Window / View / FrameMetrics、FrameTimeline、PowerStatsService 与 BatteryStatsService；AndroidX Benchmark 1.4.1 Maven 源码；2026-12-20 Android Developers、ART 和 Perfetto 官方文档。定点核对与宿主检查，非设备实测。
confidence: high
sources:
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
- type: aosp
  path: frameworks/base/core/java/android/app/WaitResult.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/ActivityMetricsLogger.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/ActivityRecord.java
- type: official
  path: https://developer.android.com/studio/debug/apk-analyzer
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/benchmarking-overview
- type: official
  path: https://developer.android.com/reference/android/view/FrameMetrics
- type: aosp
  path: frameworks/base/core/java/android/view/FrameMetrics.java
- type: aosp
  path: frameworks/native/services/surfaceflinger/Scheduler/FrameTimeline.cpp
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/ActivityStarter.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/ActivityTaskSupervisor.java
- type: aosp
  path: frameworks/base/core/java/android/view/Window.java
- type: aosp
  path: frameworks/base/core/java/android/view/View.java
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/guide/app-bundle/app-bundle-format
- type: official
  path: https://developer.android.com/tools/bundletool
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar
tags:
- competitive-analysis
- benchmark
- startup
- fps
- apk-size
- methodology
related_chapters:
- '7.2'
- '8.3'
- '25.10'
- '14.1'
- '15.1'
- '16.3'
---

# 竞品分析方法

竞品对比要先把两边的场景、设备状态、版本和指标定义调成一致，数字才有解释力。我们做它的目的，是用可重复的实验判断差异落在哪个用户阶段、竞品的哪些设计可以迁移到自己的产品上；一份笼统的排名反倒是次要产出。

> 源码基线：AOSP `android-17.0.0_r1`（Android 17 / API 37）。本文没有逐个核对某个内核分支；涉及调度、频率或功耗归因时，要另外保存实际设备的内核、事件和厂商实现记录。

## 为什么要认真做竞品性能分析

竞品测试回答的是一个范围明确的问题：

> 在指定设备、系统版本、应用版本、账号状态和操作路径下，两个应用的观测结果有多大差异？

这个问题的答案有明确的范围。一轮竞品测试量出来的是差异有多大、出现在哪个阶段；差异由哪段代码造成、放到全部用户身上是否成立，要回到源码、Trace（系统时间线记录）和更多设备上补充依据。所以实验条件必须随结果一起写进报告：缺了条件，一个启动耗时或卡顿率连复现都困难，更撑不起版本决策。

本文的源码结论只用来解释 Android 平台这一侧的计时和帧数据；竞品内部的业务实现我们看不见，写原因时只能写成假设，并列出还缺哪些依据。

## 竞品性能对比的方法论

要把这些条件管住，一轮可复现的竞品测试至少包含四份记录：

1. **问题定义**：比较哪个用户场景、哪个指标、哪个时间窗口；
2. **实验清单**：设备、构建、应用版本、账号、数据集、网络、温度与编译状态；
3. **原始结果**：每次执行的顺序、成功或失败、指标值及对应 Trace；
4. **结论范围**：观察到了什么、尚未证明什么、下一步需要哪种依据。

### 控制变量的四项基本原则

**同设备**：A/B（成对交替测试两个应用）在同一台物理设备、同一 Android 用户空间和同一实际显示模式下执行。就算型号相同，芯片个体差异、存储老化和厂商配置也可能有差别。要覆盖多个档位时，让每台设备独立形成一组结果，跨设备的样本分开统计。

**同场景**：使用用户可感知的起点、终点和成功条件。例如“从 Launcher 点击图标，到首个可操作 Feed 出现”，还要补上账号是否登录、缓存是否存在、广告是否展示、列表有多少项。两个产品的信息架构不同，页面名称对不上没关系，工作量和用户目标要相近。

**同网络**：记录 Wi-Fi 或蜂窝网络、带宽、往返延迟、丢包、DNS（域名解析）、代理和服务端数据集。可控环境可以使用网络整形和固定响应；在真实网络下，我们交替测试 A 和 B，单独记录网络耗时。TLS 会话是否复用、内容是否命中 CDN 边缘缓存、服务端负载如何，这三样靠“连同一个 Wi-Fi”消不掉，要单独记录。

**同热状态**：记录环境条件、可用传感器、Thermal Service 状态和测试前的静置协议。执行顺序上我们用 ABBA（A1、B1、B2、A2）或预先随机化，可以减少一部分时间漂移。缓存、携带和非线性热效应能压到多低，则要靠静置协议和初态门控来约束，顺序本身管不到这一层。短路径违反预定义初态门控时，保留原因后重跑。

热状态还有另一面要考虑：持续负载中的自然升温和降频往往就是被测结果本身，热等级一变就删样本，等于把被测结果一起丢掉。再加上热状态只是粗粒度信号，等级相同的两轮，温度和频率也未必一致。所以用户体验测试通常保留动态调频，锁频另标实验条件。

### 测试前的设备准备

先确认两边用的都是非调试构建，别拿 debug 包去比商店版。我们把准备项写进机器可读的配置清单，随每轮测试结果一起保存：

- 设备序列号、型号、build fingerprint（系统构建标识）、API level、安全补丁和刷新率；
- App 的包名、versionName、完整 long versionCode、安装来源、签名摘要，以及 APK 和 split APK（按设备配置或功能模块拆分的安装包）的文件摘要；
- 账号、地区、语言、主题、权限、实验开关和本地数据状态；
- 电量、充电状态、节电/性能模式、亮度、音量、屏幕方向和网络参数；
- ART（Android Runtime）编译策略，以及 Baseline Profile（随 App 发布的热点代码清单）是否保留。Cloud Profile（Google Play 根据线上数据生成的热点代码清单）是否保留同样要记录；
- 测试脚本版本、数据版本、执行时间和测试顺序。

`adb shell am kill-all` 只结束系统认为可以安全清理的后台进程，离“设备恢复到一致状态”还差得远；划掉最近任务同样未必让进程退出。所以每个测试维度要有自己的复位动作：启动测试控制目标进程与任务，滑动测试恢复列表位置，网络测试恢复响应数据，功耗测试恢复电量和热状态。

系统动画是否关闭要写进场景合同。完整用户转场保留生产动画并固定缩放；要关闭动画做受控窗口诊断也可以，实验条件里另报一笔，结果按诊断场景解读——而且动画开关影响到的未必只有计时终点。

### 采样、顺序与停止条件

样本量由数据决定：场景波动、想检测的差异大小和设备数量都会改变样本需求，流程里写死的“20 次”“30 次”并没有统计上的保证。我们先做小规模预采样，再在测试计划中固定：

- 每台设备的最少有效轮数；
- 单轮超时和失败判定；
- 实验装置失效、目标失败和有效慢样本各自怎样分类。来电、更新或网络异常按预定义规则处理。目标失败与自然热响应属于结果的一部分，要排除它们同样得靠预定义规则；
- 最大轮数、查看批次与停止规则。如果依据区间宽度自适应停止，统计方法也要与该设计匹配。停止只认预先定好的规则，边看结果边加样到有利为止算流程违规；
- 查看结果前已经确定的主指标。

执行时，A/B 在同一设备、相近时间内成对进行，设备和独立 block 这两个层级都保留下来。报告时我们先分别给出 A、B 的原始分布与尾部分位，再给出预定义的配对效应量及区间。这里要分清两个统计对象：“配对差值的中位数”和“两组中位数之差”是两个不同的量，各自的 P90/P99 也各算各的；小样本下的尾部分位本就晃，报告里同时给样本量与算法。频率学派的置信区间同样如此：它描述的是同一方法反复抽样时的长期覆盖率，所以单个已经算出来的区间，要按这个含义去引用。

平均值与标准差可以照报，旁边要跟上效应量和不确定性。“均值相差两倍标准差”只是一句描述，要替代检验还差一步。配对 bootstrap 要按独立设备/block 这类实际抽样单元保留 A/B 配对，重算事先选定的统计量。相关帧来自同一次交互，我们把它当重复测量看，独立样本则按设备/block 这类单元计。长尾、小样本、依赖结构与非参数检验各有前提，bootstrap 或非参数方法给出的区间是否有效，就看这些前提满不满足。

<!-- gracker-diagram: ch16-06-04-paired-sampling -->
![配对、相关层级与停止规则](../../assets/diagrams/ch16/ch16-06-04-paired-sampling.png)

图：按设备和独立 block 保留配对，预先确定统计量、查看批次和停止规则。差值中位数与中位数之差是两个不同的量；相关帧不当作独立重复，尾部估计需样本量。

## 竞品启动速度对比

做启动对比，我们第一步先选定计时起点和终点，也就是从哪一刻算到哪一刻。用户可感知的计时点至少有两种：

- **TTID（Time to Initial Display，首次画面显示时间）**：系统记录的、从启动到应用初始画面的时间。画面出来时，业务内容可能还没完成，画面也未必已经光学呈现、可以交互；
- **TTFD（Time to Full Display，应用报告完整显示的时间）**：依赖 `reportFullyDrawn()` 声明，具体工具还可能取匹配帧完成的时间点；应用声明的那一刻，交互未必已经就绪。

TTID 和 TTFD 一样长，先别当成“首帧出来就能操作”：应用要是在系统检测到首帧之前就调用了 `reportFullyDrawn()`，`ActivityMetricsLogger` 会推迟报告，沿用窗口绘制耗时，两个数相同也可能是应用报早了。工具怎么取终点也要看：Macrobenchmark 1.4.1 的 `timeToFullDisplayMs` 取包含这次调用或在它之后的第一帧渲染完成的时间作为终点，API 29 之前可能拿不到这个指标。

我们会核对启动入口、实际启动的 Activity 和计入 TTID 的首帧。竞品有没有调用 `reportFullyDrawn()`、调用时页面处于什么状态，从外部未必看得出来。两边埋点不等价或确认不了时，TTFD 不参与排名，缺失值也不补。除了 TTID，再用两边相同的视觉或 UI 条件判断业务何时就绪，分别写明工具和计时起止点。

### adb am start -W 的原理与正确使用

`ActivityManagerShellCommand` 在 `-W` 路径调用 `startActivityAndWait()`。在正常受跟踪的窗口绘制路径中，`ActivityRecord#onWindowsDrawn()` 会调用 `ActivityMetricsLogger#notifyWindowsDrawn()`，后者用当前 uptime 减去启动跟踪起点，生成 `windowsDrawnDelayMs`（毫秒）；`ActivityTaskSupervisor#reportActivityLaunched()` 再写入 `WaitResult.totalTime`、组件和状态，并唤醒等待者。我们拿到的这个时间点，是窗口绘制报告在系统侧的终点，GPU 全部工作、屏幕光学呈现和业务可操作未必在这同一刻完成。已有顶部 Activity、跟踪失效或超时，还可能走其他返回路径。

<!-- gracker-diagram: ch16-06-06-am-start-wait-path -->
![正常绘制路径怎样回填TotalTime](../../assets/diagrams/ch16/ch16-06-06-am-start-wait-path.png)

图：正常启动跟踪从 shell 等待进入窗口绘制报告，再将毫秒延迟写回 WaitResult 并唤醒等待者。图中是正常跟踪路径；已有顶部 Activity、超时或无有效跟踪需另分类，窗口报告与光学完成是两回事。

下面的命令用于确认一个**进程冷启动**样本。Intent 描述待执行的操作和目标组件；`-S` 在启动前 force-stop（强制停止）Intent 匹配到的包，`-W` 等待启动结果：

```bash
adb shell am start -S -W \
  -a android.intent.action.MAIN \
  -c android.intent.category.LAUNCHER \
  com.example.app/.MainActivity
```

`-S` 在指定 Android 用户下对解析出的包执行 force-stop，再发起启动。停止和启动都成功，实际组件符合预期，`LaunchState` 也返回 `COLD`，才算一个进程冷启动样本。`-S` 只负责 force-stop 这一步，清空文件页缓存、业务数据和服务端缓存不归它管。要测首次安装、首次登录或冷数据，得另设场景。遇到后台重启、重定向或启动失败，就用原始输出和 Trace 排查。

在 `android-17.0.0_r1` 上，先看 `Stopping:` 和 `Starting:` 指向哪个包、哪个 Intent，再核对 `Status: ok`、`LaunchState: COLD` 和 `Activity:` 后面的实际组件。保存 `TotalTime` 和 `WaitTime` 的原始毫秒值。末尾的 `Complete` 只表示 shell 已经输出完这组结果，判定冷启动成功还得靠上面这些字段。

三个字段怎么读，以源码为准：

- **LaunchState**：Android 17 的 shell 会打印 `COLD`、`WARM`、`HOT` 或 `RELAUNCH`。其他值按 `UNKNOWN (数值)` 输出，例如 `UNKNOWN (0)`。保存原始状态和实际组件，同时检查 `Status`、警告和错误；预期 `COLD` 却对不上，就按预定义的失败规则处理。
- **TotalTime**：在正常绘制跟踪路径中，就是跟踪起点到窗口绘制报告的毫秒延迟。它接近系统侧的 TTID，但各家工具给出的同名值未必都能互换。Android 17 的 shell 只在 `totalTime >= 0` 时打印这个字段。数据是否齐备、页面是否可操作，另看等价的业务断言。
- **WaitTime**：shell 在调用附近用 `uptimeMillis()` 取差，覆盖选项准备、启动调用、等待与返回这一整段时间。计时从 `-S` 的 force-stop 和该路径 250 ms 等待之后才开始，也不含完整的 adb 传输。它适合诊断这段命令自身等了多久；WaitTime 减去 `TotalTime` 得到的差值里混着选项准备、调用与返回，归到某项业务开销上就归因错位了。

遇到 `Status: ok`、`LaunchState: UNKNOWN (0)`、`TotalTime: 0`，先看有没有 “Activity not started” 警告。[`ActivityStarter#waitResultIfNeeded()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityStarter.java) 在 Intent 交给栈顶实例时，或任务切到前台且目标 Activity 已可见并处于 `RESUMED` 状态时，直接把 `totalTime` 置零返回。这里没有等一次新的窗口绘制，这个零和一次极快的热启动是两回事。

旧版本曾输出 `ThisTime`，Android 17 的 [`WaitResult.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/WaitResult.java) 已无该字段，[`ActivityManagerShellCommand.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java) 也不再打印它。所以解析脚本要按目标系统版本识别字段，遇到 `TotalTime` 缺失、负值或未知状态就不填零；原始输出保存下来，并把未启动、无有效跟踪与超时分开标注。

### 冷启动 vs 温启动 vs 热启动

下面五项对应 `am start -W` 返回的 `LaunchState`。它按进程是否在运行、Activity 是否新建来分类，比用户层面通用的启动定义要窄，报告里要注明用的是哪套定义。

- **Cold**：目标应用进程需要创建。文件缓存和应用数据可以仍在。
- **Warm**：进程可复用，但 Activity 需要创建。
- **Hot**：进程和 Activity 可复用，任务被带回前台。
- **Relaunch**：进程复用但 Activity 销毁重建，例如未自行处理的配置变化。
- **Unknown**：没有形成有效启动或分不出类别的返回，例如 Activity 已在顶部；这类样本单独归档，并入 Hot 需要另行论证。

我们的测试脚本要让平台返回的 `LaunchState` 参与校验，少用“按了返回键所以一定是 warm”这类间接判断。一个竞品可能通过透明 Activity、deep link（直达指定页面的链接）、多进程或不同 task（Activity 任务栈）策略进入首页，`TotalTime` 覆盖到哪个 Activity，取决于本次实际启动链。要看清这段启动链，我们再借助 Perfetto 中的 Android App Startups 派生指标（由原始 Trace 计算出的启动区间）和 Activity transition（页面切换过程）补足时间线。

### 启动对比的注意事项

**SplashScreen**：从 Android 12 起，冷启动和温启动会有系统启动画面。自有应用如果还用单独的 Activity 展示旧启动页，用户可能接连看到两次启动画面，按[迁移指南](https://developer.android.com/guide/topics/ui/splash-screen/migrate)改用 `SplashScreen` API。对比时把“启动画面出现”“应用首帧”“业务可操作”分开记。正常跟踪下，`TotalTime` 计到目标 Activity 的窗口绘制报告。首页数据是否可用，还得结合 Trace、视频或等价的 UI 状态检测来判断。

**编译状态**：Play 安装的包可能带 Baseline Profile，用一段时间后还可能积累 JIT（Just-In-Time，运行时即时编译）产物或 Cloud Profile。竞品对比先选一种协议并写进报告：

- **商店现实状态**：保留各自经商店分发和正常使用形成的编译状态，回答用户现实体验问题；
- **统一实验状态**：对所有包执行同一安装、交互和编译流程，回答固定 ART 条件下的差异。

下面的命令请求按 `speed` filter 编译包；命令返回的结果和 ART 实际的编译状态，两件事都要检查。`speed` 管的只是编译这一层，类初始化有没有提前、每条路径是不是最快，还要另外确认：

```bash
adb shell cmd package compile -m speed -f com.example.app
```

按 [ART 的编译过滤器定义](https://source.android.com/docs/core/runtime/configure#compiler_filters)，`speed` 对所有方法做预编译，不优化类加载。这和用户从 Play 安装后的自然状态有差别，报告里要把两种结果分开。`speed-profile` 则按 profile 预编译其中列出的方法，并优化所列类的加载。我们没有核验各个 App 有没有可用的 profile、质量是否相近。就算两边都指定了 `speed-profile`，也得分别检查它们覆盖了哪些启动路径，否则可能多引入一个变量。

**窗口与显示状态**：锁屏、分屏、画中画、外接显示器、刷新率切换和系统转场都会改变启动路径，这些状态在轮与轮之间可能漂移，所以每轮开始前我们都校验一遍。

## 竞品流畅性对比

平均 FPS（Frames Per Second，每秒帧数）会把停顿的位置和长度抹平，所以我们看流畅性时，除了这个平均值，还要看有多少帧赶上了 deadline（平台为每帧分配的完成时限），长尾帧和连续卡顿段出现在什么阶段、涉及哪个图层。加载中的临时界面、页面转场和稳定滑动，分开统计。

### 抓 Trace 对比帧耗时分布

Android 12 起，SurfaceFlinger（负责图层合成与呈现的系统服务）的 FrameTimeline 能把 App 产生的帧和显示端呈现的帧关联起来；对应的固定源码版本可查 [`FrameTimeline.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp) 与 [`frame_timeline_event.proto`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/android/frame_timeline_event.proto)。

我们先查询实际设备支持的数据源、atrace 分类和权限，再选择 Trace 配置；常用的采集项包括：

- `android.surfaceflinger.frametimeline` 数据源；
- `linux.ftrace` 中实际可用的 atrace 分类，例如 `view`、`input`、`wm`、`gfx`。需要追到调度层面的因果时，再启用相应的 `sched_*` 等内核事件，二者不是同一种事件；
- 目标包的 atrace events，也就是 App 通过 Android Trace 标记写入的事件；
- 场景开始、结束和阶段切换标记。

采集项选定之后，我们先找到目标 Layer，按 `cookie` 配对同一帧的开始和结束事件，再用 `SurfaceFrame.display_frame_token` 关联 `DisplayFrame.token`。同一帧画面可能合成了多个图层，把它们的记录首尾相接，会把不同图层的帧误当成应用连续绘制的帧。

[Perfetto 的 FrameTimeline 文档](https://perfetto.dev/docs/data-sources/frametimeline)明确标注不支持 `SurfaceView`。比如视频用 `SurfaceView` 播放，Trace 里能看到播放器控件的帧，视频本身卡不卡顿，这些帧说明不了。游戏和自定义 Surface 同样要在目标设备和系统版本上核对采集范围。找不到目标帧时，我们先查数据源、结束事件和丢包；空集合只说明这一段没采到帧，离“零卡顿”的结论还远。

<!-- gracker-diagram: ch16-06-10-frametimeline-object-join -->
![从目标Layer关联Surface与Display](../../assets/diagrams/ch16/ch16-06-10-frametimeline-object-join.png)

图：按目标 Layer 与 token 联系应用 Surface 帧、合成 Display 帧和显示反馈，再判断覆盖。一个 DisplayFrame 可合成多个 SurfaceFrame；空集合、缺失结束事件与不支持 Surface 都说明不了“无卡顿”。

Trace 时长要覆盖完整的操作路径：短动画可能几秒就够，长列表或视频场景可能要一分钟，所以“至少 10 秒”这类通用门槛站不住。持续时间跟着场景定义走，帧数和有效区间一起报告。

滑动可以由 UI Automator（可跨 App 操作界面的自动化测试框架）或坐标事件驱动。坐标相同只说明输入相同；两个应用各自滚了多远、内容工作量多大，还要用可见 item、页面标识或录屏确认终点。`sendevent` 是向 Linux 输入设备节点写事件的低层命令，依赖设备节点和权限，不适合作为可移植方案。

### 帧耗时分析的关键指标

**deadline miss 率**：没有按时完成的帧占有效帧的比例。先说清楚看的是 App 有没有按时画完、画面有没有按时呈现，还是工具算出的超时时长。例如 Macrobenchmark 的 `frameOverrunMs` 只在 API 31 及以上可用，正值表示超时，它和平台标记的卡顿类型是两回事。可变刷新率、App 对期望帧率的投票和 SurfaceFlinger 调度都可能改变相邻帧的预算。判断一帧有没有超时，用这帧对应的 deadline，别给所有帧套用 60 Hz 的 16.6 ms 或 120 Hz 的 8.3 ms。

**P50/P90/P99**：分位数描述的是主体与长尾。统计对象必须写明是应用帧实际时长、预期时长、超出 deadline 的时长，还是帧间隔；对象一致，两组 P99 才有可比性。

**连续卡顿段**：在同一目标 Layer、交互阶段和预定义有效序列中，记录连续 miss 的帧数与持续时间。时间单位、各段的起止、丢失帧和截断段另外单独报；单个长帧与多个超时帧即使百分位相近，视觉现象也可能不同。

**归属**：FrameTimeline 的 App Jank、SurfaceFlinger Jank 和 jank type（平台标记的卡顿来源类型）是定位线索。要把责任落到业务代码、GPU 驱动或系统服务，还得回到 UI thread（处理界面事件与布局绘制的主线程）、RenderThread（承担部分渲染工作的线程）、GPU 和 SurfaceFlinger 时间线里找直接阻塞关系。

**有效帧集合**：标出首帧、窗口转场、无内容变化帧和测试脚本空等帧。排除规则我们在看数据之前就定好，并对 A/B 使用同一规则。

### FrameMetrics 能做什么

从 API 24 起，`FrameMetrics` 可以记录 `Window` 每帧各阶段的耗时。[窗口帧监听接口](https://developer.android.com/reference/android/view/Window#addOnFrameMetricsAvailableListener(android.view.Window.OnFrameMetricsAvailableListener,%20android.os.Handler))要求窗口使用硬件渲染。监听器得注册在目标窗口上，所以拿到竞品包名也没法直接订阅它的帧数据。

即使双方都接入了同类 APM（Application Performance Monitoring，应用性能监控）系统，也要确认采样率、过滤规则、窗口范围和用户分群一致。

下面是自有应用里的注册片段。`metricsHandler` 绑定到已启动的专用 `HandlerThread`，这是我们为了减少回调阻塞选的做法。`recordFrame` 只把数值放进有界队列。`DEADLINE` 从 API 31 才可用，旧系统保留缺失值：

```java
Window.OnFrameMetricsAvailableListener listener =
    (window, frameMetrics, dropCountSinceLastInvocation) -> {
        long totalDuration = frameMetrics.getMetric(FrameMetrics.TOTAL_DURATION);
        long deadline = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                ? frameMetrics.getMetric(FrameMetrics.DEADLINE)
                : -1L;
        boolean firstDraw =
                frameMetrics.getMetric(FrameMetrics.FIRST_DRAW_FRAME) == 1L;
        recordFrame(totalDuration, deadline, firstDraw, dropCountSinceLastInvocation);
    };
activity.getWindow().addOnFrameMetricsAvailableListener(listener, metricsHandler);
```

保存 `listener`，停止采集时在原窗口上调用 `removeOnFrameMetricsAvailableListener(listener)`，再回收专用线程。[`View` 按实例查找监听器](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/View.java)，重新写一个相同的 lambda 替代不了原来的实例。

回调里的 `FrameMetrics` 对象会复用，异步处理只用当场取出的值。`totalDuration` 和 `deadline` 的单位是 ns，`FIRST_DRAW_FRAME` 是 0/1 标记。回调太慢可能丢报告，`dropCountSinceLastInvocation` 记的是上次回调以来丢失的报告数，它和显示掉帧数是两回事。把它和收到的报告一起保存。

耗时为负时保留为不可用。只有 `totalDuration` 非负且 `deadline` 为正时才判断是否按时完成。API 26–30 没有 `DEADLINE`，这个字段就按缺失保留，固定刷新周期替不了它。

平台的 [`FrameMetrics.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/FrameMetrics.java) 定义 `TOTAL_DURATION = INTENDED_VSYNC → FRAME_COMPLETED` 和 `DEADLINE = INTENDED_VSYNC → FRAME_DEADLINE`，源码注释用 `TOTAL_DURATION < DEADLINE` 表示按时完成。我们按这个严格小于的条件统计，恰好相等的帧也算未命中。这条规则只用来判断 Window 帧是否赶上了应用的生产时限。显示栈其他阶段有没有 jank、FrameTimeline 里的全部 jank 类型，要回到各自的数据里看。各阶段耗时可能互相重叠，逐项相加当总时长靠不住。`FIRST_DRAW_FRAME` 在动画卡顿统计中按预定义规则单列，并单独上报首绘。不同 Surface 的覆盖另外核对。

`dumpsys gfxinfo <package> framestats` 可以作为无侵入备选，但它主要反映 HWUI（Android 硬件加速界面渲染管线）窗口帧，输出字段随平台演进，覆盖面也不等同 FrameTimeline。解析器必须按 API 版本测试，并保留原始 dump 输出。

## 竞品包体积对比

“包有多大”至少有四种答法：AAB（Android App Bundle，上传到应用商店的发布包）有多大、单个 APK 有多大、目标设备收到的 base 和所有 split APK 加起来有多大、压缩后预计下载多少字节。只拿竞品的 `base.apk` 对自家的 universal APK（包含多种设备资源的通用安装包），两边比的东西就不同。

按 [App Bundle 的交付方式](https://developer.android.com/guide/app-bundle/app-bundle-format)，除了匹配设备的配置包，还要核对装了哪些功能模块。反过来，[`bundletool`](https://developer.android.com/tools/bundletool) 生成 universal APK 时，也只会合入声明了 `<dist:fusing dist:include="true"/>` 的功能模块。

### APK Analyzer 的使用

Android Studio 的 APK Analyzer 可以查看 APK 或 App Bundle 的压缩大小、下载大小估算、DEX（Android 字节码文件）、资源、assets（原样打包的资源文件）和 native libraries（C/C++ 等原生库）。使用竞品安装包前，先确认获取与分析符合渠道条款，并保存下载来源、版本、签名和文件哈希。

图形界面的基本流程如下：

1. 在 Android Studio 中选择 `Build → Analyze APK`，或者直接将 APK 文件拖入编辑器窗口。
2. 对每个文件同时记录 Raw File Size（该项对 ZIP/APK 文件大小的贡献，不是解压后逻辑大小）与 Download Size（交付压缩大小估算），两种数字各记各的，汇总时分开引用。
3. 展开 DEX、`resources.arsc`、`res/`、`assets/` 和 `lib/<abi>/`。
4. 使用 Compare with previous APK 比较同一个产品的相邻版本。

横向对比时，我们先为目标设备收集已交付 base/split 集合，并分别记录按需模块与后续下载，再按相同 ABI（CPU 指令集）、density（屏幕密度）、language（语言资源）和动态功能模块计算；取不到完整集合时，报告写明缺哪些 split。

### 命令行工具 apkanalyzer

Android SDK Command-Line Tools 自带 `apkanalyzer`。下面的命令分别读取文件大小、下载大小估算、包内文件和两个 APK 的逐项差异：

```bash
apkanalyzer -h apk file-size app.apk
apkanalyzer -h apk download-size app.apk
apkanalyzer -h files list app.apk
apkanalyzer -h apk compare --different-only app-a.apk app-b.apk
```

`files list` 的当前官方语法没有 `--size` 选项，需要明细大小时我们用 `apk compare` 或 APK Analyzer 界面。`unzip -l ... | tail -1` 也不适合分类统计：glob、目录层级和压缩方式都会使汇总失真。

### 包体积对比的关键维度

**DEX**：大小受功能量、依赖、编译器、R8（Android 代码压缩与优化工具）配置、字符串、调试信息和压缩率共同影响。看到 DEX 大就断言代码质量差、或归因到 Kotlin/Java 的语言选择，都跳步了；它只说明上面某几项大。

**Native libraries**：按 ABI 和压缩状态拆分。Google Play 从 AAB 生成配置包时，通常只向设备发送匹配的 ABI；universal APK 则可能包含多套 `.so`。还要看调试符号是否剥离、库是否按内存页对齐，以及相同库是否在多个动态模块重复出现。

**Resources 与 `resources.arsc`**：分别检查图片、字体、音视频、密度/语言变体和资源表。位图改成矢量图可能减小文件，也可能增加运行时栅格化（把矢量图转换成像素）成本，要结合场景判断。

**Assets**：离线数据、Web bundle（Web 页面文件的打包集合）、模型和预置媒体常放在这里。Play Asset Delivery（Google Play 的大资源交付机制）或运行时下载的内容不在当前 APK 时，要在“首装下载”和“首次使用追加下载”中另行记录。

**交付大小**：用户关心某台设备实际要下载的压缩字节。`apkanalyzer apk download-size` 给的是估算值；Play Console 的真实交付统计以那边报表为准，报告里标明各自的数据来源。

## 注意事项：避免误导性结论

实验条件固定住之后，剩下的风险集中在结论的写法上。下面六种常见的过度解读，我们放在一起列出，写报告时可以对照检查。

### 误区一：只看单次数据就下结论

单次结果只是观察记录，重复采样之后看的是差值分布和区间。样本再多，也救不回测试顺序、网络或热状态已经失控的轮次。比如事先选了配对差值的中位数，就在每对样本里用 A 的耗时减去 B 的耗时，再报告这些差值的中位数和区间。这样读者知道负值表示 A 用时更短，也不会把它看成两组中位数之差。

### 误区二：不同量级的场景放在一起比

Cold 与 Warm、首屏骨架与首屏数据、信息流滑动与静态设置页，量级相差太远，放进同一组只会互相稀释。产品形态没有等价场景时，我们保留两个各自有意义的用户任务；为了凑排名制造虚假的一一对应，得不偿失。

### 误区三：忽略版本差异和编译状态

“最新版”仍可能因地区、灰度渠道和签名不同而对应多个构建。记录 versionCode 和安装包哈希，并确认测试期间没有自动更新。刚安装与长期使用的包，ART profile、磁盘数据、登录态和服务端分群都可能不同，把差异直接归因到 JIT 就太早了。

### 误区四：把设备差异当性能差异

同型号的两台设备，仍然是两台设备。我们让每台设备分别做 A/B，再汇总“多少台设备上方向一致”。系统 OTA（整机系统在线更新）、Google Play system update（经 Google Play 分发的系统组件更新）和系统关键服务更新后，设备进入新的实验批次，旧结果只作历史参考。

### 误区五：忽略 SoC 平台差异的影响

SoC（System on Chip，系统级芯片）、GPU 驱动、内存、存储、厂商调度配置和散热结构共同影响结果。跨设备数据适合回答覆盖面问题；“设备甲上的 A”对“设备乙上的 B”这种交叉比较回答不了问题，要比较就回到同一台设备上。性能模式、游戏模式和自适应刷新率也要作为设备配置保存。

### 误区六：把相关性写成实现原因

没有竞品源码时，Trace 能证明某线程、Binder（Android 跨进程调用机制）调用、GPU 或系统阶段占用了时间；再往产品设计动机上推，依据就撑不住了。包体积分类显示的是字节分布，DEX 大小同样说明不了混淆质量。结论我们分成“观测”“候选原因”“验证办法”三列来写。

## 扩展：自动化竞品对比测试流水线

### 基本架构

把前面的手工步骤串成自动流水线，我们按下面的顺序拆：

1. **合规获取与归档**：保存来源、渠道、版本、签名、哈希和完整 split 清单；不绕过访问控制。
2. **设备调度**：校验 fingerprint、显示模式、电量、thermal status、网络和磁盘空间，异常设备退出本轮。
3. **状态准备**：按场景创建账号与数据，执行可验证的复位动作。
4. **随机执行**：按设备生成 A/B 顺序，设置超时、重试上限和失败分类。
5. **数据采集**：保存 `am start -W` 原始输出、Perfetto Trace、录屏、安装包分析和设备快照。
6. **统一计算**：从原始文件生成帧集合、分位数、配对差值和区间，分析代码与原始数据一起版本化。
7. **报告门禁**：缺版本、样本不足、状态不匹配、目标失败与必需数据缺失分别分类；排名只写到数据支持的范围。Trace 不是所有指标的共同有效性条件，应在合同里说明它用于计量、归因还是补充诊断。

自有应用用 Macrobenchmark，可以拿到 JSON 结果和每次测量的 Perfetto Trace。换成竞品，我们先检查目标配置、启动入口、权限、依赖和测试负载。[官方指南](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)要求目标应用可供分析（`profileable`）。在 1.4.1 源码里，只有 API 29–30、`DeviceInfo.profileableEnforced` 为真且目标不允许 shell 分析时，才会触发 `NOT-PROFILEABLE`。从 API 31 起，app trace tag 不再要求这个标记。没报错也要检查 Trace 里有没有所需的事件，`suppressErrors` 不会补齐缺失的数据。

有两个地方容易把准备好的状态弄丢：

- **编译重置**：1.4.1 在 API 34 之前的非 root shell 下，如果需要重置编译状态，会卸载再安装目标包。API 34 起改用 `verify` 编译并清理 profile。要保留登录态，重置后先检查账号和本地数据；也可以自行控制编译，使用 `CompilationMode.Ignore` 跳过库的编译重置。
- **冷启动**：`StartupMode.COLD` 会在 `setupBlock` 之后、`measureBlock` 之前结束目标进程，还会尝试清理内核页缓存。准备阶段只存在内存里的数据留不下来。需要保留进程、重建 Activity 时，用 `StartupMode.WARM`，结果和冷启动分开报。

竞品满足不了测试条件时，我们改用外部 UI Automator/adb 与 shell Perfetto，并记录覆盖限制。`FrameMetrics` 监听仍需在目标进程内接入。

`dumpsys gfxinfo` 若作为兼容路径，流水线应按 Android API 版本选择解析器，并用固定样本验证字段。遇到未知格式直接失败——静默填 0 会把错误带进结论。

<!-- gracker-diagram: ch16-06-17-automated-evidence-pipeline -->
![自动比较按证据和失败分类验收](../../assets/diagrams/ch16/ch16-06-17-automated-evidence-pipeline.png)

图：流水线归档版本、调度设备、准备状态、交错执行，最后按指标所需证据计算与报告。固定 1.4.1 的 profileable 硬检查有 API 29–30 条件；其他版本/API 需验收，未知格式与缺失不填零。

## 扩展：竞品功耗对比方法

功耗是系统级结果：屏幕、蜂窝信号、Wi-Fi、音频、传感器、温控和后台服务，任何一项的波动都可能盖过两个应用之间的差值。所以我们要把持续时间、亮度、音量、网络响应、屏幕内容和用户输入都固定下来，并交替执行 A/B。

### 软件测量方案

软件侧先看 Battery Historian。它已不再积极维护，官方建议优先考虑系统 Trace、Macrobenchmark 功耗指标或 Power Profiler；已有的 batterystats（Android 系统累计的电池使用统计）仍可以用 Historian 分析。把 wake lock（唤醒锁）、job（系统调度任务）、alarm（定时事件）、网络和进程状态放到时间线上，能看到耗电时哪些组件在活动；每个组件消耗了多少能量，色条给不出这个数。

在开启 USB 调试的专用测试机上，先重置当前统计。执行完测试场景，再用第二条命令导出 bugreport（包含系统诊断信息的压缩包）：

```bash
adb shell dumpsys batterystats --reset
adb bugreport bugreport.zip
```

重置会清除全设备当前的统计数据。要看应用逐个唤醒锁的获取和释放，还得在场景开始前启用详细历史记录。[`BatteryStatsService`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/BatteryStatsService.java) 支持 `adb shell dumpsys batterystats --enable full-wake-history`。详细事件容易写满历史缓冲区，只在短测时开启，测完恢复原设置。bugreport 可能包含账号、网络与系统日志，归档前按团队安全规范处理。

AndroidX Benchmark 1.4.1 的 `PowerMetric` 是实验性 API，要求 API 29 及以上。它测的是整机，竞品进程独占的那部分能耗要靠归因另算。选哪种测法，我们要看设备能提供什么数据：

- **功率和能量**：官方指南列出的高精度采集范围是 Pixel 6、Pixel 6 Pro 及后续实体设备。1.4.1 的 `deviceSupportsHighPrecisionTracking()` 检查 `dumpsys powerstats` 输出里有没有 `ChannelId`。有通道还得核对目标通道有没有样本，再分别报告平均功率和能量。
- **电荷变化**：`Type.Battery` 检查初始电量是否至少为 50%，测量时尝试暂停充电，记录起止电荷量和差值（mAh）。这组数和硬件通道测到的能量是两回事，各算各的。

平台的 Power Stats 入口可从 [`PowerStatsService.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsService.java) 继续追到设备 HAL（Hardware Abstraction Layer，硬件抽象层）；具体可用的 channel（能量测量通道）和 consumer（逻辑耗能单元）由硬件实现决定。

<!-- gracker-diagram: ch16-06-18-power-software-observations -->
![行为时间线、系统rails与电荷变化](../../assets/diagrams/ch16/ch16-06-18-power-software-observations.png)

图：行为时间线帮助解释活动，高精度 rails 与电荷变化分别提供不同范围的能耗观测。PowerMetric 是系统级测量；型号名不证明 rail 支持，Type.Battery 也不是同精度能量值。

### 硬件测量方案

外部电源分析仪需要设备支持的供电夹具或厂商测试接口，断开电池之前先拿到硬件规范。测量流程包括：

1. 校准采样率、电压与时间同步，确认设备不会同时从 USB 和仪器取电；
2. 在同一电压、屏幕和无线条件下记录空闲基线；
3. 用场景标记对齐每轮操作，保存原始电压与电流序列；
4. 以同步电压与电流计算功率 `P(t)=V(t)×I(t)`，再对时间积分得到能量 `E=∫P(t)dt`。统一为 J、mJ、Wh 或 mWh，保留测量点，以及 USB 与夹具供电的分界；
5. 按随机顺序重复 A/B，给出配对差值与区间。

`mAh`（毫安时）只表示电荷量，电压一变，同样的电荷对应的能量就不同。空闲基线相减也可能掩盖后台活动，原始总能量与基线修正值我们要同时保留。

<!-- gracker-diagram: ch16-06-19-external-power-integration -->
![从同步电压电流积分到能量](../../assets/diagrams/ch16/ch16-06-19-external-power-integration.png)

图：在明确测量点校准并同步电压电流，按场景积分总能量，再保留配对差值与区间。mAh 是电荷；测量点、USB 供电和空闲基线修正会影响结果，原始总能量同时保留。

## 参考资料

### 官方文档
- [App startup time](https://developer.android.com/topic/performance/vitals/launch-time) — 官方启动时间测量指南
- [Overview of measuring app performance](https://developer.android.com/topic/performance/measuring-performance) — 设备校准、编译状态与测量边界
- [APK Analyzer](https://developer.android.com/studio/debug/apk-analyzer) — APK 分析工具文档
- [apkanalyzer](https://developer.android.com/tools/apkanalyzer) — 命令行语法与大小口径
- [Benchmarking overview](https://developer.android.com/topic/performance/benchmarking/benchmarking-overview) — 性能基准测试框架
- [Macrobenchmark metrics](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics) — Startup、Frame 与 Power 指标
- [FrameMetrics API](https://developer.android.com/reference/android/view/FrameMetrics) — 帧性能测量 API
- [Reduce APK size](https://developer.android.com/topic/performance/reduce-apk-size) — APK 体积优化指南
- [Battery Historian](https://developer.android.com/topic/performance/power/battery-historian) — 电量分析工具

### AOSP 源码
- [`ActivityManagerShellCommand.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java) — Android 17 `am start -W` 调用与输出
- [`WaitResult.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/WaitResult.java) — Android 17 启动等待结果字段
- [`ActivityTaskSupervisor.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityTaskSupervisor.java) — 等待与 `totalTime` 回填
- `frameworks/base/services/core/java/com/android/server/wm/ActivityMetricsLogger.java` — 启动 transition、`windowsDrawn` 与 `Displayed` 计时记录
- `frameworks/base/services/core/java/com/android/server/wm/ActivityRecord.java` — Activity 窗口绘制完成状态与启动等待结果
- `frameworks/base/core/java/android/view/FrameMetrics.java` — FrameMetrics API 定义
- [`FrameTimeline.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/surfaceflinger/Scheduler/FrameTimeline.cpp) — Android 17 SurfaceFlinger FrameTimeline

- [AndroidX Benchmark 1.4.1 固定源码](https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.4.1/benchmark-macro-1.4.1-sources.jar) — Macrobenchmark profileable 检查与 PowerMetric/PowerRail 实现

### 工具与平台
- [Perfetto](https://perfetto.dev/) — 系统级 Trace 分析平台（§14.1-§14.3 详细介绍）
- [Android Studio Profiler](https://developer.android.com/studio/profile) — 集成性能分析工具（§15.1 详细介绍）
