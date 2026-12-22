---
title: Power HAL、schedutil 与 Power Stats
chapter: '19.4'
section: '19.4'
status: finalized
applicable_versions: Android 17 (API 37)
last_verified: '2026-12-22'
last_verified_against: AOSP android-17.0.0_r1 Power AIDL v7, PowerStats AIDL v2, framework services, public SDK signatures and API references, Perfetto AndroidPowerConfig; android17-6.18-2026-06_r6 schedutil, sched_ext, CPUFreq documentation and vendor drivers (2026-12-22)
confidence: medium
last_source_verified_at: '2026-12-22'
last_rework_at: '2026-12-22T17:41:25+08:00'
last_idle_audit_at: '2026-11-07T22:40:09+08:00'
verification_scope_note: Source-level verification of Power AIDL, schedutil/SCX, headroom API boundaries, PowerStats logging and public Power Monitor visibility; no target-device or closed vendor HAL validation.
sources:
- type: research
  path: DeepResearch/2026-07-06-android17-soc-vendor-power-hal-schedutil-loop.md
- type: aosp
  path: hardware/interfaces/power/aidl/android/hardware/power/IPower.aidl (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/aidl/android/hardware/power/IPower.aidl
- type: aosp
  path: hardware/interfaces/power/aidl/android/hardware/power/Mode.aidl (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/aidl/android/hardware/power/Mode.aidl
- type: aosp
  path: hardware/interfaces/power/aidl/android/hardware/power/Boost.aidl (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/aidl/android/hardware/power/Boost.aidl
- type: aosp
  path: hardware/interfaces/power/stats/aidl/ (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/
- type: aosp
  path: hardware/interfaces/power/aidl/Android.bp (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/aidl/Android.bp
- type: aosp
  path: frameworks/base/native/android/performance_hint.cpp (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/native/android/performance_hint.cpp
- type: kernel
  path: Documentation/admin-guide/pm/cpufreq.rst (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/pm/cpufreq.rst
- type: kernel
  path: Documentation/scheduler/sched-ext.rst (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/scheduler/sched-ext.rst
- type: blog
  path: obsidian/Cubox/高通Perflock - yooooooo - 博客园-2024-11-18.md
- type: note
  path: §19.2 SoC 平台差异 (finalized) — CPU/GPU 硬件架构对比
- type: research
  path: DeepResearch/2026-07-10-android17-soc-vendor-power-hal-stats-schedutil-closedloop.md
- type: research
  path: DeepResearch/2026-07-15-android17-sched-ext-6.18-vendor-hook-cpufreq-loop.md
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/power/PowerManagerService.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/power/PowerManagerService.java
- type: aosp
  path: frameworks/native/services/powermanager/PowerHalController.cpp (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/powermanager/PowerHalController.cpp
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/power/hint/HintManagerService.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/power/hint/HintManagerService.java
- type: kernel
  path: kernel/sched/cpufreq_schedutil.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/cpufreq_schedutil.c
- type: kernel
  path: kernel/sched/ext.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/ext.c
- type: kernel
  path: include/trace/hooks/sched.h (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/hooks/sched.h
- type: kernel
  path: drivers/soc/qcom/rpmh.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/soc/qcom/rpmh.c
- type: kernel
  path: drivers/soc/qcom/rpmh-rsc.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/soc/qcom/rpmh-rsc.c
- type: kernel
  path: drivers/cpufreq/qcom-cpufreq-hw.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/qcom-cpufreq-hw.c
- type: kernel
  path: drivers/cpufreq/mediatek-cpufreq.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/mediatek-cpufreq.c
- type: kernel
  path: drivers/cpufreq/mediatek-cpufreq-hw.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/mediatek-cpufreq-hw.c
- type: kernel
  path: drivers/soc/samsung/exynos-asv.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/soc/samsung/exynos-asv.c
- type: kernel
  path: drivers/thermal/samsung/exynos_tmu.c (android17-6.18-2026-06_r6)
  url: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/thermal/samsung/exynos_tmu.c
- type: official-doc
  path: PerformanceHintManager API
  url: https://developer.android.com/reference/android/os/PerformanceHintManager
- type: official-doc
  path: PerformanceHintManager.Session API
  url: https://developer.android.com/reference/android/os/PerformanceHintManager.Session
- type: official-doc
  path: SystemClock.uptimeNanos() API
  url: https://developer.android.com/reference/android/os/SystemClock#uptimeNanos()
- type: official-doc
  path: Fast Message Queue with AIDL
  url: https://source.android.com/docs/core/architecture/aidl/fmq
- type: official-doc
  path: HIDL
  url: https://source.android.com/docs/core/architecture/hidl
- type: official-doc
  path: AIDL for HALs
  url: https://source.android.com/docs/core/architecture/aidl/aidl-hals
- type: official-doc
  path: PowerManager API
  url: https://developer.android.com/reference/android/os/PowerManager
- type: official-doc
  path: SystemHealthManager API
  url: https://developer.android.com/reference/android/os/health/SystemHealthManager
- type: official-doc
  path: Perfetto battery counters and power rails
  url: https://perfetto.dev/docs/data-sources/battery-counters
- type: official-doc
  path: AOSP Power statistics HAL
  url: https://source.android.com/docs/core/power/power-stats-hal
- type: aosp
  path: hardware/interfaces/power/stats/aidl/android/hardware/power/stats/IPowerStats.aidl
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/IPowerStats.aidl
- type: aosp
  path: hardware/interfaces/power/stats/aidl/default/
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/default/main.cpp
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/
- type: research-note
  path: DeepResearch/2026-07-08-android17-powerstats-hal-oem-implementation.md
- type: aosp
  path: hardware/interfaces/power/stats/aidl/Android.bp (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/Android.bp
- type: aosp
  path: hardware/interfaces/power/stats/aidl/android/hardware/power/stats/EnergyConsumerResult.aidl (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/EnergyConsumerResult.aidl
- type: aosp
  path: hardware/interfaces/power/stats/aidl/android/hardware/power/stats/EnergyMeasurement.aidl (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/EnergyMeasurement.aidl
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/PowerStatsHALWrapper.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsHALWrapper.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/PowerStatsService.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/PowerStatsLogger.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsLogger.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/TimerTrigger.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/TimerTrigger.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/BatteryTrigger.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/BatteryTrigger.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/StatsPullAtomCallbackImpl.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/StatsPullAtomCallbackImpl.java
- type: aosp
  path: frameworks/base/core/res/AndroidManifest.xml ACCESS_FINE_POWER_MONITORS (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/AndroidManifest.xml
- type: aosp
  path: libcore/ojluni/src/main/java/java/util/ArrayList.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/util/ArrayList.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/PowerStatsDataStorage.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsDataStorage.java
- type: aosp
  path: frameworks/base/core/java/com/android/internal/util/FileRotator.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/util/FileRotator.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/powerstats/IntervalRandomNoiseGenerator.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/IntervalRandomNoiseGenerator.java
- type: official-doc
  path: PowerMonitorReadings API
  url: https://developer.android.com/reference/android/os/PowerMonitorReadings
- type: aosp
  path: frameworks/base/core/java/android/os/PowerManager.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/PowerManager.java
- type: aosp
  path: frameworks/base/core/java/android/os/health/SystemHealthManager.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/health/SystemHealthManager.java
- type: aosp
  path: frameworks/base/core/java/android/os/PowerMonitorReadings.java (android-17.0.0_r1)
  url: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/PowerMonitorReadings.java
tags:
  - soc
  - power
  - qualcomm
  - mediatek
  - samsung
  - dcvs
  - schedutil
  - powerhal
related_chapters:
- '19.2'
- '19.3'
- '5.2'
- '5.4'
- '11.1'
- '15.5'
consolidated_from:
- 17.21-android17-soc-vendor-power-hal-schedutil-loop.md
- src/part4-system/ch19-oem/08-power-hal-schedutil-soc-power.md
- src/part4-system/ch19-oem/09-power-stats-hal-oem-implementation.md
last_consolidated_at: '2026-08-24'
---

# Power HAL（Hardware Abstraction Layer，硬件抽象层）、schedutil 与 Power Stats

同一款应用在三台旗舰机上可能出现不同的耗电、温升和持续性能，原因通常不止 CPU 核心数量。系统软件会把每帧可用的处理时间、交互、相机、音频等工作负载信息交给厂商实现，内核再结合调度负载、频率约束、温控上限和固件决策控制硬件。SoC 型号、整机散热、屏幕、基带、厂商参数及应用行为都会改变结果。我们把本文涉及的两条路径分开讲：Power HAL 把场景提示传给厂商电源策略，schedutil 根据利用率调节 CPU 频率，Power Stats HAL 汇报设备能量实体和状态驻留。控制与统计是两条相关但独立的路径。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`；内核标签 `android17-6.18-2026-06_r6`；设备可能使用其他内核分支。厂商差异只讨论公开源码能证明的范围。

## Power Hint、schedutil 与 SoC 控制环


### 先分清四层职责


在 trace 里看到一次启动提示，紧接着几个 CPU 一起升频，我们很自然地会把它归因于这次提示。要确认这一点，先得弄清各层各自能给出什么依据。这里的 governor 指 CPU 调频策略，HAL 连接系统与厂商实现。

| 层次 | 典型接口或组件 | 谁能直接使用 | 可确认的职责 |
|---|---|---|---|
| 应用层 | `PerformanceHintManager`、`PowerManager`、`SystemHealthManager` | 普通应用，受 API 版本和设备能力约束 | 报告周期工作、读取省电与热状态、读取可选的资源余量和能耗监视器 |
| Framework / HAL 层 | `PowerManagerService`、HintManager、`android.hardware.power.IPower` | 系统进程与厂商服务 | 把系统状态、短时 `Boost` 和 Hint Session 交给厂商实现 |
| 内核层 | 调度器、`schedutil`、cpufreq/devfreq、cpuidle、thermal | 内核及特权调试工具 | 根据负载和约束选择任务位置、CPU/GPU 性能级别与空闲状态 |
| 固件 / 硬件层 | 电源控制器、DVFS 控制器、PMIC、片上热传感器 | 厂商固件与驱动 | 执行电压、时钟、电源域和过热保护动作 |

表里几个组件先交代一下：cpufreq、devfreq 和 cpuidle 分别管理 CPU 频率、其他设备频率与 CPU 空闲状态，thermal 是内核温控子系统，DVFS（Dynamic Voltage and Frequency Scaling）配合负载调整电压和频率，PMIC（Power Management Integrated Circuit）是电源管理芯片。这四层相互牵连：每层都会改变下一层收到的输入或约束，再根据温度、性能和能耗结果继续调整。

`IPower.aidl` 允许平台忽略某个 `Mode` 或 `Boost`。系统侧可用 `isModeSupported()`、`isBoostSupported()` 查询支持情况。看 `setBoost(type, durationMs)` 的调用记录时，注意区分两个值：`0` 表示预计时长未知，平台可自行选择超时；负值才表示取消之前的 Boost。传入正值，也只是给出了预计时长；硬件是否真会维持高频这么久，还要在目标设备上确认。

### 冻结的 Power AIDL 契约

系统和厂商实现用 AIDL（Android Interface Definition Language，Android 接口定义语言）描述跨进程接口。`android-17.0.0_r1` 冻结的 `android.hardware.power` AIDL 是 v7：`Mode.aidl` 定义 19 个可启停的模式，包括 `LOW_POWER`、`SUSTAINED_PERFORMANCE`、`LAUNCH`、`GAME` 与多档相机流模式；`Boost.aidl` 定义 6 个短时提示，包括 `INTERACTION`、`DISPLAY_UPDATE_IMMINENT`、`ML_ACC`、音频和相机提示。

Hint Session 让一组线程持续报告目标时长和实际用时。设备支持时，`IPower` 可按进程提供 Session Channel。通道建立后，FMQ（Fast Message Queue，快速消息队列）通过共享内存传递会话更新，可减少高频报告时的 Binder 调用。`IPower` 还定义了 CPU/GPU headroom 和显示合成反馈等接口；headroom 是当前还能分配多少 CPU 或 GPU 资源的估计值。

从版本沿革看，CPU/GPU headroom、`SupportInfo`、`sendCompositionData()` 和 `sendCompositionUpdate()` 在冻结的 v6 接口里就已经有了，v7 契约继续保留这些能力。

`IPower.setMode()` 与 `setBoost()` 是 Framework 到厂商 HAL 的接口，普通应用 SDK 里没有这两个入口。应用侧能用的是 `PowerManager.isPowerSaveMode()` 读取省电模式，或动态注册 `ACTION_POWER_SAVE_MODE_CHANGED` 后调整自己的同步、动画和预取策略。`setPowerSaveModeEnabled()` 则是隐藏的 `@SystemApi`，还要求 `DEVICE_POWER` 或 `POWER_SAVER` 权限，留给系统组件使用。

厂商 Power HAL 收到提示后可以调整 CPU、GPU、内存总线或空闲策略，也可以按本机策略忽略它。要判断某次提示落在哪条硬件路径上，我们需要目标设备的 HAL 源码、厂商 trace marker 或寄存器级的记录；“`LAUNCH` 一定调用 Qualcomm 的 RPMh 硬件资源请求通道”“`GAME` 一定锁定某档 GPU 频率”这类固定映射，要拿到其中一种依据才写得出来。

#### Mode/Boost 与 Hint Session 两条入口


`Mode` 和 `Boost` 由系统场景或特权调用触发，Hint Session 则由应用主动创建。我们先看系统侧这条：`PowerManagerService` 中的交互、亮灭屏、Device Idle 等事件进入 `setPowerModeInternal()` 或 `setPowerBoostInternal()`，Binder 对外暴露的相应方法要求 `DEVICE_POWER` 权限。省电策略禁用启动加速时，Framework 会过滤 `LAUNCH`：

```java
private boolean setPowerModeInternal(int mode, boolean enabled) {
    if (mode == Mode.LAUNCH && enabled && mBatterySaverStateMachine != null
            && mBatterySaverStateMachine.getBatterySaverController()
                    .isLaunchBoostDisabled()) {
        return false;
    }
    return mNativeWrapper.nativeSetPowerMode(mode, enabled);
}
```

`PowerManagerService` 通过 JNI 调用 C++ 层的 `PowerHalController`。建立连接时，控制器先通过 `PowerHalLoader` 加载 AIDL 服务。连接成功后，`AidlHalWrapper` 会缓存各个 Mode 和 Boost 的支持情况。连接失效后，控制器会在后续调用时尝试重连。

如果 AIDL 服务不可用，控制器还会尝试连接 HIDL（HAL Interface Definition Language，HAL 接口定义语言）服务。HIDL 从 Android 10 起弃用，Android 11 起支持用 AIDL 实现 HAL。Android 17 保留 HIDL 兼容路径。新开发的 Power HAL 应使用 AIDL，跨 `system` 和 `vendor` 分区通信时必须使用稳定版 AIDL。排查量产机时，要看设备实际连上了哪种服务，光看 Android 版本推不出来。

普通应用通过 `PerformanceHintManager` 创建会话，`HintManagerService` 校验调用方的 UID（用户 ID）、TGID（进程 ID）和 TID（线程 ID），并跟踪进程状态和会话生命周期。至于报告走哪条通道，Android 12 起，AIDL 的 NDK 后端支持 FMQ；具体到 Power HAL，`createHintSessionWithConfig()` 和 `getSessionChannel()` 从冻结的 v5 起提供。应用每周期报告一次，Binder 调用却未必每周期都有一次：原生客户端可以合并多次报告，发送时先尝试 FMQ，未能通过 FMQ 发送时再调用 Binder 会话的 `reportActualWorkDuration2()`。

<details>
<summary>Mermaid 源码（保留供复查）</summary>

```mermaid
flowchart TD
    scene["系统场景或特权调用"] --> pms["PowerManagerService"]
    pms --> mode["IPower setMode / setBoost"]
    app["应用周期工作"] --> hint["PerformanceHintManager / HintManagerService"]
    hint --> session["IPower hint session / 可选 FMQ"]
    mode -.->|OEM 可选映射| control["uclamp / QoS / 固件资源请求"]
    session -.->|OEM 可选映射| control
    wake["调度、唤醒与约束"] --> cfs["fair-class utilization"]
    scx["SCX BPF scheduler"] --> target["SCX CPU performance target"]
    cfs --> sugov["schedutil"]
    target --> sugov
    control -.->|product-specific| sugov
    sugov --> driver["cpufreq driver / OPP"]
```

</details>

图中实线是可验证的标准接口，虚线是厂商可选映射；AOSP 没有定义 Power HAL 直接调用内核调度器辅助函数的通用路径。

### schedutil 的频率决策


`schedutil` 是基于调度器负载的 CPU 调频策略。在 `android17-6.18-2026-06_r6` 中，读 `sugov_get_util()` 时我们要区分两个量：公平调度类（CFS/fair class）提供的利用率，以及 `sched_ext`（简称 SCX）提供的 CPU 性能目标。SCX 允许用运行在内核受限环境中的 BPF 程序定义调度策略。分析调频时，要先确认 BPF 调度器有没有接管普通任务。

下面的节选展示 CFS 与 SCX 同时参与时的计算入口。

```c
unsigned long min, max, util = scx_cpuperf_target(sg_cpu->cpu);

if (!scx_switched_all())
    util += cpu_util_cfs_boost(sg_cpu->cpu);
```

SCX BPF 调度器通过 `scx_bpf_cpuperf_set(cpu, perf)` 写入相对于该 CPU 最大性能的线性目标，范围为 `[0, SCX_CPUPERF_ONE]`，并触发 `cpufreq_update_util()`。SCX 启用时先把每个 CPU 的 target 初始化为 `SCX_CPUPERF_ONE`，运行后再由 BPF 策略更新。这个目标是归一化性能值，和 kHz、OPP（Operating Performance Point，运行性能点）序号不在一个尺度上；OPP 指一组可用的频率与电压配置。再往下一层，CPU 怎么分组、每个 cpufreq policy（共用一次调频决策的 CPU 组）覆盖哪些核、驱动、频率上下限和温控约束，都会改变最终结果。

三种运行状态下，`schedutil` 拿到的输入各不相同，我们分开看：

| SCX 状态 | SCX target | fair-class 利用率 | `schedutil` 输入 |
| --- | ---: | ---: | --- |
| 未启用 | 0 | 加入 | 普通调度类利用率及后续约束 |
| partial switch（部分接管） | BPF 目标 | 加入 | SCX target 与普通调度类利用率之和，再应用约束 |
| full switch（全部接管） | BPF 目标 | 不加入 | SCX target，再应用 iowait、uclamp 等约束 |

iowait boost 可以在任务等待 I/O 后唤醒时临时抬高利用率，uclamp（utilization clamp）则给任务或任务组设置利用率上下限。设置 `SCX_OPS_SWITCH_PARTIAL` 时，SCX 只接管 `SCHED_EXT` 任务，`SCHED_NORMAL`、`SCHED_BATCH` 和 `SCHED_IDLE` 任务仍由 fair class 调度。full switch 时，后面这三类任务也交给 SCX，不再叠加 fair-class 利用率。

`sugov_should_update_freq()` 检查当前 CPU 能否更新这个 policy、频率上下限有没有变化。普通更新还受 `freq_update_delay_ns` 限制，默认的 `rate_limit_us` 来自 `cpufreq_policy_transition_delay_us(policy)`。通过检查后，要看 `sugov_start()` 给这个 policy 选了哪条路径。

共享 policy 取组内各 CPU 处理后的最大利用率。走频率路径时，`get_next_freq()` 用厂商钩子给出的非零频率，或调用 `map_util_freq()` 计算原始频率。原始值没变且无需强制更新时可以复用上次的结果，否则由 `cpufreq_driver_resolve_freq()` 解析成驱动支持的频率。需要切换时，启用了 fast switch（快速切换）就直接请求驱动，否则交给工作线程。这样一来，给一个 CPU 写入 target，变频的可能是整组 CPU。

单 CPU policy 还有另一条路径。启用了 fast switch 且驱动支持 `adjust_perf` 时，内核选用 `sugov_update_single_perf()`。如果利用率不受当前频率影响（`arch_scale_freq_invariant()` 为真），它直接调用 `cpufreq_driver_adjust_perf()` 提交性能请求，跳过 `get_next_freq()`；否则退回频率路径。只跟踪 `get_next_freq()`，就可能漏掉前一种请求。

<!-- gracker-diagram: a202-05-frequency-request -->
![从性能目标到频率执行](../../assets/diagrams/ch19/a202-05-frequency-request.png)

图：schedutil 的频率路径。共享 policy、温控与硬件限制会影响最终执行。

以下几项都要在目标机上单独确认，SoC 品牌标签回答不了：

- `schedutil` 是否为量产配置中的调频策略；
- cpufreq policy 如何划分，是否支持每核独立 DVFS；
- cpuidle 使用 `menu`、`teo` 还是厂商策略；
- OPP 表、热限频和总功耗预算的取值；
- SCX 调度器是否启用，以及接管了哪些调度类。

有读取权限时，在 `/sys/devices/system/cpu/cpufreq/policyX/` 下看 `related_cpus`、`scaling_driver`、`scaling_governor` 和 `scaling_min_freq` / `scaling_max_freq`。`scaling_cur_freq` 常常是驱动上次请求的频率。要看硬件反馈，可对照 `cpuinfo_cur_freq`；这个节点依赖驱动读取实际频率，驱动读不到时它可能不存在。再把频率表、空闲状态和温区读数与 trace 对齐，结合内核配置和设备树解释差异。[CPUFreq 的 sysfs 字段说明](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/pm/cpufreq.rst#220)

#### Android 厂商扩展钩子与异常恢复

<!-- gracker-diagram: a202-06-recovery-lifecycles -->
![SCX 回退与厂商状态清理](../../assets/diagrams/ch19/a202-06-recovery-lifecycles.png)

图：SCX 的内核回退、厂商额外资源状态清理、Power HAL 死亡后的重连，是三个分别设计的生命周期。

我们先看 `android17-6.18-2026-06_r6/include/trace/hooks/sched.h`：其中名称含 `android_vh_scx_` 的钩子声明共 11 个，覆盖启用状态、异常退出、CPU 可运行性、迁移、入队、时间片和调度类切换修正。它们供 GKI（Generic Kernel Image，通用内核镜像）的厂商模块扩展调度行为，不是 Power HAL 到 SCX 的标准协议；数量和函数签名也只对应这个内核标签。

SCX 遇到 BPF 错误、可运行任务长时间得不到执行（runnable task stall）或 `SysRq-S` 时，会终止调度器并把任务交回 fair class；`SysRq-D` 只输出诊断 dump。退出后 `scx_cpuperf_target()` 返回 0，`scx_switched_all()` 为 false，下次 `schedutil` 更新会重新加入 fair-class 利用率。

内核负责让 SCX 退出。设备厂商在 SCX 之外保留的 Boost、uclamp 或固件状态，仍需自行设计超时和清理。Power HAL 的重连又是另一回事：`PowerHalController::processHalResult()` 检测到调用失败后丢弃旧连接，后续调用才会尝试重连。SCX 回退不会替它做这件事。

### 三类厂商公开驱动能证明什么


这一节我们看三类公开驱动。公开内核树提供了部分厂商硬件的基础驱动，这些代码能说明某类控制器怎样接入 Linux，也能限定本文可以确认的范围；量产手机的厂商模块、Power HAL 和固件往往还有额外实现。

#### Qualcomm：RPMh 与硬件 cpufreq

内核树中的 `drivers/soc/qcom/rpmh.c` 和 `drivers/soc/qcom/rpmh-rsc.c` 实现 RPMh/RSC 的内核消息通道。RPMh（Resource Power Manager hardware）负责接收资源状态请求，RSC（Resource State Coordinator）是向 RPMh 发送这些请求的控制器；`rpmh_write()`、`rpmh_write_async()` 与批量 API 把资源命令送入控制器。这些源码能证明的是“Linux 驱动可通过 RPMh 请求资源状态”；要断言“用户空间 Power HAL 直接调用某个内核函数”，还差目标机上的依据。

我们再来看 `drivers/cpufreq/qcom-cpufreq-hw.c`，它展示的是一条硬件 cpufreq 路径：

- 驱动从最多 40 项的硬件 LUT（Lookup Table，查找表）构建频率表；
- 初始化时读取 `reg_dcvs_ctrl` 指定寄存器的 bit 0，据此设置 `per_core_dcvs`（每核动态时钟与电压调节）标记。设备匹配数据提供寄存器布局，能力是否启用还要看硬件读数；
- OPP 与 interconnect（片上互连）带宽路径可以协同更新；
- 驱动是否具备这些能力取决于设备匹配信息、设备树和硬件版本。

读厂商代码时，`RPMh`、`DCVS` 和 `Perflock` 三个词各有所指：DCVS（Dynamic Clock and Voltage Scaling）指动态调整时钟与电压，RPMh 是资源请求基础设施，Perflock 通常指厂商的性能锁服务及私有资源表；前面读的 cpufreq-hw 则是 CPU 频率驱动路径。某次频率上升可能来自调度负载、温控或 QoS（服务质量）约束变化、HAL 提示或厂商服务；trace 里没有对应标记时，把“多个核心同时升频”标成 Perflock 只是猜测。

#### MediaTek：软件调压与硬件 LUT 两条路径

公开内核树同时保留 `mediatek-cpufreq.c` 和 `mediatek-cpufreq-hw.c`，对应不同硬件代际或平台的实现方式，我们先看软件调压这条。

`mediatek-cpufreq.c` 会协调 CPU 核心电压 Vproc、可选的 SRAM 电压 Vsram、CPU 时钟与 PLL（Phase-Locked Loop，锁相环）。regulator 是内核中的稳压器接口；升频和降频阶段要按电压约束安排顺序，切换 PLL 时还会使用稳定的中间时钟。另一条路径 `mediatek-cpufreq-hw.c` 从最多 32 项的硬件 LUT 建表，并包含 Energy Model（内核能耗模型）注册和软硬件混合 DVFS 变体支持。

所有 Dimensity 产品是否都用同一个硬件预测器、Power HAL 又经过哪些用户空间服务或固件，单凭这两份驱动还确认不了。要判断设备有没有把可运行任务集中到较少的 CPU 上（task packing）、怎样选核和加速，还得看目标内核和跟踪记录，单凭 CorePilot 这个品牌名推不出来。

#### Samsung：ASV 与 TMU 的公开实现

公开内核中的 `drivers/soc/samsung/exynos-asv.c` 会读取 ASV（Adaptive Supply Voltage，自适应供电电压）信息，根据芯片体质分档（chip binning）调整 CPU OPP 电压，并在 OPP 更新后刷新 Energy Model。它当前的公开实现明确落在 Exynos 5422 的支持范围内：读它我们能理解 ASV 的一类 Linux 实现；要量化新款 Exynos 或 Xclipse GPU 设备之间的功耗差异，就得靠相应设备的资料。

`drivers/thermal/samsung/exynos_tmu.c` 是 Exynos TMU（Thermal Management Unit，热管理单元）驱动，负责温度读取、阈值、中断和校准等基础工作。量产设备采用哪套温控策略、ASV 是否会随温度持续修改 OPP 电压，还是要以目标机为准。

Xclipse GPU 的 DVFS、固件和产品策略要以相应设备的公开驱动、厂商源码或测量数据为准。`exynos_tmu.c` 加上旧款 ASV 支持，还推不出 SurfaceFlinger、Power HAL 与 GPU 驱动之间的完整产品调用关系。

#### 品牌标签与实验变量

同一厂商的两个 SoC 可能使用不同 CPU 微架构、GPU、制程、DVFS 控制器和调度配置；同一 SoC 放入两种机身后，也会受散热结构、屏幕与固件参数影响。所以跨设备实验里，用“Qualcomm 对 MediaTek”这样的品牌标签分组，信息量太少。我们记录实验时至少应包含：

- 手机型号、SoC、RAM 和软件构建指纹（build fingerprint）；
- Android 版本、内核版本及调频策略；
- 分辨率、刷新率和校准后的屏幕亮度；
- 环境温度、起始电池温度、起始电量与充电状态；
- 无线网络制式、信号条件、SIM 与后台账号状态；
- 工作负载版本、输入数据、持续时间和重复次数。

### 应用侧可用的标准能力

应用很少需要知道某个 Hint 在芯片内部怎样执行。可移植的做法是报告周期任务的目标用时与实际用时，读取系统压力，并在本进程内调整工作量。这三个入口分别是 Hint Session、温控状态与资源余量。

#### 用 `PerformanceHintManager` 描述周期工作

<!-- gracker-diagram: a202-08-hint-session-lifetime -->
![Hint Session 的生命周期与周期反馈](../../assets/diagrams/ch19/a202-08-hint-session-lifetime.png)

图：会话把目标预算与实际用时交给系统；实际频率、核心和功耗由设备结合温控预算决定，应用仍需减少无效工作。

`PerformanceHintManager` 从 API 31 提供公开接口，适合渲染、音视频等具有周期预算的长寿命线程。我们用下面的 Kotlin 片段看一遍最小会话生命周期。

```kotlin
val manager = getSystemService(PerformanceHintManager::class.java)
val targetNs = 6_000_000L
val session = manager?.createHintSession(
    intArrayOf(Process.myTid()),
    targetNs
)

try {
    repeat(frameCount) {
        val startNs = System.nanoTime()
        renderOneFrame()
        val actualNs = System.nanoTime() - startNs
        if (actualNs > 0L) session?.reportActualWorkDuration(actualNs)
    }
} finally {
    session?.close()
}
```

这段代码要在执行 `renderOneFrame()` 的线程上创建会话，因为 `android.os.Process.myTid()` 取的是当前线程的 ID。示例假设可以访问 `Context`，`frameCount` 和渲染函数由业务提供。6 ms 只是这组线程的工作预算，不是整帧的周期。`createHintSession()` 要求传入本进程的线程 ID，参与线程应长期存活。数组为空或目标时长非正会抛出 `IllegalArgumentException`。设备不支持会话，或线程不属于应用时，可能返回 `null`，此时照常渲染。

每个周期都应报告实际用时。`reportActualWorkDuration(long)` 只接受正数，所以示例跳过无效时差。预算变化时调用 `updateTargetWorkDuration()`。同一会话的调用要自行同步，会话以 `close()` 收尾，之后这个会话对象就不再可用。

> ⚠️ API 级别说明：`createHintSession()` 从 API 31 起可用，`SystemClock.uptimeNanos()` 到 API 35 才公开。为了兼容 API 31～34，示例在 `renderOneFrame()` 前后各调用一次 `System.nanoTime()`，用两次读数之差计算耗时。两种计时方法都以 uptime 为单调时间基准，不计入深度休眠时间。[来源：SystemClock API](https://developer.android.com/reference/android/os/SystemClock#uptimeNanos())

ADPF（Android Dynamic Performance Framework，Android 动态性能框架）提供反馈信号，频率、核心或功耗结果仍由厂商实现结合温控和整机预算决定。所以应用侧该做的优化一件不少：减少无效工作、控制并发和缩短持锁区间。

#### thermal headroom 的读数与阈值

<!-- gracker-diagram: a202-09-headroom-direction -->
![两类 headroom 的读数方向](../../assets/diagrams/ch19/a202-09-headroom-direction.png)

图：thermal headroom 和 CPU/GPU headroom 的读数方向不同；设备阈值、查询间隔和计算窗口均需单独读取。

`PowerManager.getThermalHeadroom(forecastSeconds)` 从 API 30 起可用，预测时间为 0 到 60 秒。名字里虽然有 headroom（热余量），它返回的却是归一化的热压力。有效读数非负，越高表示热压力越大。`1.0` 对应 `THERMAL_STATUS_SEVERE` 阈值，超过 `1.0` 后，读数升高只表示热压力更大，更高的温控等级按数值推算不出来。`0.0` 也不对应某个固定温度或温控状态。

接口可能返回 `NaN`（Not a Number，表示当前没有有效数值），例如设备不支持或调用过快。首次调用后的几秒内，如果温度样本还不足以预测，系统会返回当前 headroom，暂不使用 `forecastSeconds` 指定的预测时间。AOSP 文档建议调用频率不超过约每秒一次；更频繁地读取慢变化传感器没有收益。我们把 headroom 与 `getCurrentThermalStatus()` 放在一起用，可以决定何时降低画质、减小批量任务或延后预取。

API 35 起，`getThermalHeadroomThresholds()` 返回厂商为高于 `THERMAL_STATUS_NONE` 的各档定义的阈值，未定义的档位不会出现在结果里。功能未启用时，查询会抛出 `UnsupportedOperationException`；温控服务尚未就绪时会抛出 `IllegalStateException`。老设备有多个传感器时，同一档取最低阈值，所以读数越过阈值时，实际温控状态可能还没升档。跨设备比较时要考虑这种差异。

API 36 起，阈值可能在两次查询之间变化。可用 `addThermalHeadroomListener()` 监听显著的热压力或阈值变化，但预测值单独变化不会触发回调。要提前判断是否需要降画质，仍要按需轮询 `getThermalHeadroom(forecastSeconds)`。[PowerManager API](https://developer.android.com/reference/android/os/PowerManager#getThermalHeadroomThresholds())

#### CPU/GPU headroom 的含义

API 36 起，应用可调用 `SystemHealthManager` 的 `getCpuHeadroom(null)` 或 `getGpuHeadroom(null)`，用默认参数估计 CPU 或 GPU 还剩多少可用能力。要指定计算条件，分别传入 `CpuHeadroomParams` 或 `GpuHeadroomParams`。有效结果范围为 `[0, 100]`，`0` 表示没有更多对应资源可分配。暂不可用时返回 `Float.NaN`，设备不支持时抛出 `UnsupportedOperationException`。

这两个调用至少包含一次同步 Binder 事务，可能超过 1 ms，初次或自定义参数调用还可能更慢。所以渲染、音频这类时限敏感线程应把查询放到关键路径之外。轮询间隔和计算窗口由设备报告，应用应查询：

- `getCpuHeadroomMinIntervalMillis()` / `getGpuHeadroomMinIntervalMillis()`；
- `getCpuHeadroomCalculationWindowRange()` / `getGpuHeadroomCalculationWindowRange()`。

这几项查询在设备不支持时也会抛出 `UnsupportedOperationException`。轮询间隔过短可能拿到缓存值，计算窗口超出范围会抛出 `IllegalArgumentException`。指定 CPU 线程时，TID 必须属于本进程，且各线程的 CPU affinity（允许运行的 CPU 集合）必须相同，否则分别可能遇到 `SecurityException` 和 `IllegalStateException`。

CPU/GPU headroom 主要反映近期负载。查询后可用容量还会变化，这个读数只能作参考，下一周期的性能要另找依据预测。负载稀疏或不稳定时，读数可能不足以指导调整。我们要避免每次轮询都激进地增减工作量，以免产生振荡。[SystemHealthManager 源码说明（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/health/SystemHealthManager.java#76)

#### 应用与调度策略的分工

sysfs 是 Linux 通过虚拟文件暴露内核设备和状态的接口。应用侧可移植的做法只有一条：走公开 SDK。手工绑核、限制 GPU 最高频率、写旧式 `schedtune` 调度参数节点，或依赖写 sysfs、厂商私有性能服务和隐藏 Power API，这些做法都绑死在特定设备上，还可能破坏调度器和温控系统的联合决策。

如果我们开发的是系统镜像、设备策略或游戏性能服务，绑核和 QoS 调整也应完成目标设备实验，明确撤销条件，并在 OTA（系统无线更新）后重新验证。另外，`sched_ext` 与 `schedtune` 面向的对象、接口和部署方式各不相同，是两套独立的机制。

### 功耗测量：先明确物理量


“功耗”经常混用三类量：

- **功率**，单位 W，描述某个时刻或时间窗的能量消耗速率；
- **能量**，单位 J、Wh 或 µW·s，适合比较一次任务完成所需成本；
- **电池电流**，单位 A 或 mA，必须结合电压、方向约定、采样位置和充电状态解释。

只比较任务期间的平均电流，容易把电压变化、充电路径和任务完成时间漏掉。要回答“完成同一任务谁更省电”，我们优先比较任务总能量，同时给出耗时、温度和帧性能，用置信区间说明估计的不确定性。

#### Perfetto 的 Android power 数据源

Perfetto 从 Android 10 起支持采集电池计数器和电源轨，两者都依赖设备的测量硬件。下面是 `android.power` 数据源配置片段，`battery_poll_ms` 指定轮询间隔，硬件多久更新一次读数则要另行确认。

```textproto
data_sources {
  config {
    name: "android.power"
    android_power_config {
      battery_poll_ms: 250
      battery_counters: BATTERY_COUNTER_CAPACITY_PERCENT
      battery_counters: BATTERY_COUNTER_CHARGE
      battery_counters: BATTERY_COUNTER_CURRENT
      battery_counters: BATTERY_COUNTER_VOLTAGE
      collect_power_rails: true
    }
  }
}
```

`android.power` 的电池计数器受充电状态影响；USB 数据连接还可能让设备保持额外的唤醒状态，所以精密实验要记录供电和调试连接方式。`collect_power_rails` 依赖设备实现：ODPM（片上功耗测量）rail 是硬件能够单独计量的一条供电支路，没有相应硬件的设备不会凭配置生成数据。

Perfetto 文档中通过 sysfs 读取功耗的 `linux.sysfs_power` 用于 Linux/ChromeOS，和这里的 Android 数据源不同。

#### PowerStats HAL 与公开功耗监视器

PowerStats AIDL 仍是冻结的 v2。它可以报告电源轨能量，以及 power entity（可独立统计电源状态的子系统或电源域）的状态驻留时间——residency 指组件在某个电源状态中累计停留的时间。组件支持是可选的，rail 名称、覆盖范围和采样属性也由设备决定。系统统计服务 Statsd、Perfetto 与 Batterystats 可以使用这些数据。

API 35 起，普通应用可通过 `SystemHealthManager.getSupportedPowerMonitors()` 查询设备公开的功耗监视器，再异步调用 `getPowerMonitorReadings()`；支持列表为空是合法结果。监视器可能来自原始 ODPM rail，也可能来自 energy consumer（按硬件读数或模型归集的耗能组件），分析时我们要保留监视器类型与名称。

ODPM rail 在电池输出的下游测量子系统能量，充电状态对它的读数没有直接影响；覆盖范围由硬件决定，屏幕、射频或 PMIC 转换损耗可能都不在内。rail 名同样随设备各自定义，互比前要先核对覆盖说明。跨设备总功耗比较仍以校准过的外部功耗仪更稳妥，片上 rail 更适合分析同一台设备内各子系统的贡献。

### 按控制链路做运行态排查

排查前要固定产品配置：软件构建指纹、内核版本（kernel release）、`CONFIG_SCHED_CLASS_EXT`、调频策略、cpufreq policy 分组和当前温控状态。这里最容易想当然的是 SCX 的启用层级：内核包含 SCX 支持，只说明内核有这项能力；设备上是否已经加载 BPF 调度器，加载后是否进入 full switch，要靠下面的 sysfs 节点分别确认。

sched_ext 的运行状态从两组 sysfs 节点读取：顶层节点描述全局启用情况，`root/` 描述当前活动的 BPF 调度器。

| 节点 | 含义 |
| --- | --- |
| `/sys/kernel/sched_ext/state` | `disabled`、`enabling`、`enabled` 或 `disabling` |
| `/sys/kernel/sched_ext/switch_all` | 全量切换标志。等 `state` 稳定为 `enabled` 后，`1` 表示全量接管，`0` 表示部分接管 |
| `/sys/kernel/sched_ext/nr_rejected` | 启用时清零。加载期间，已有的 `SCHED_EXT` 任务因 `disallow` 退回 `SCHED_NORMAL` 时递增；运行中被拒绝的切换请求不计入这里 |
| `/sys/kernel/sched_ext/enable_seq` | 本次开机中，调度器每次成功启用后递增的序号 |
| `/sys/kernel/sched_ext/root/ops` | 当前活动 BPF 调度器名称 |
| `/sys/kernel/sched_ext/root/events` | 当前内核标签定义的选核回退、任务派发和绕过调度器等计数 |

`root/` 只在调度器对象存在时创建，采集脚本要允许缺失。切换期间，`switch_all` 读的是 `scx_switching_all`，它和 `schedutil` 检查的 `scx_switched_all()` 先后更新，两个值可能对不上。跨内核版本还要核对 `events` 的字段；[内核文档](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/scheduler/sched-ext.rst#357)明确说明，SCX 提供给 BPF 调度器的回调、常量和 `scx_bpf_` 函数没有稳定性保证。

配置固定后，我们按以下顺序缩小问题：

1. 确认 Mode、Boost 或 Hint Session 的发起方、权限、支持结果、持续时间与取消点。
2. 对齐普通调度类中的可运行任务、SCX 策略、`switch_all`、产品公开的 `cpuperf_target`、iowait 和 uclamp。
3. 检查调频更新是否受其他 CPU 发起的更新、速率限制或未变化的目标影响，再检查 policy 的最低/最高频率、温控约束与驱动频率表。
4. 把驱动请求、实际频率、任务完成时间、帧性能、温度和能量放到同一时间轴。

一次可复查的跟踪记录至少要覆盖 Framework 场景与业务标记、`sched_switch` / `sched_wakeup`、任务调度策略与所在 CPU、SCX 和产品自定义事件、cpufreq 频率上下限与当前频率、温控事件及 uclamp。`setMode()` 是 `oneway` AIDL 调用，调用方发送后不会同步等待 HAL 处理结果，所以没有 HAL 标记时，我们应做启用/取消对照并观察约束变化，只靠时间相邻是建立不起因果的。PowerStats 的 rail 或 residency 用来观察结果，不参与 `schedutil` 选频，具体能力差异见本篇后半部分。

### 一套可复现的实验流程

#### 1. 定义问题和指标

我们先写清要回答的问题，例如“固定 60 Hz 时一次列表冷启动消耗多少能量”，或“20 分钟游戏后的稳态帧率和每帧能量怎样变化”；指标至少包括任务能量、任务耗时、帧性能和热状态。

#### 2. 固定可控变量

屏幕亮度应按实测 nit 对齐；nit 是亮度单位，1 nit 等于 1 cd/m²。系统百分比刻度在不同设备上对应的亮度可能不同，跨设备比较要以实测值为准。分辨率、刷新率、色彩模式、网络、账号同步、定位、音量、工作负载数据、起始电量和起始温度都要记录。运行前我们先等待温度回到预设范围。

主动风冷会改变真实用户场景的热稳态。若目标是分离芯片计算成本，可以增设恒温或主动冷却组；若目标是评估手持设备持续性能，应保留原机散热条件。两组数据要分开报告。

#### 3. 预热并随机化顺序

JIT（Just-In-Time，即时编译）、着色器缓存（shader cache）、文件缓存和网络缓存都会改变结果，冷启动与热启动应拆成不同实验。多设备轮测时我们随机化顺序，减少环境温度、服务器负载和电池状态随时间漂移带来的偏差。

#### 4. 重复采样并报告分布

单次基准测试（benchmark）撑不起厂商级结论。我们对每个条件重复多轮，保留原始数据，报告中位数、离散程度和置信区间。发生充电、温控状态跨档、后台更新或网络异常的样本应按预先约定的规则处理。

#### 5. 用 trace 解释差异

Perfetto 至少同时观察：

- `sched_switch` / `sched_wakeup` 与线程运行位置；
- CPU 频率、空闲状态和 cpufreq policy；
- 温度计数器或温控状态；
- 应用自定义时间片（slice）、FrameTimeline 或业务阶段；
- 设备支持时的电池计数器与 power rail。

频率升高和功率尖峰同时出现，只能说明两者相关；要证明因果还需要更多东西。我们可以对齐唤醒、等待运行的任务队列（runnable backlog）、Hint 标记、频率、rail 能量和任务阶段，再用对照实验逐步缩小原因。没有厂商标记时，结论写成“观察到的系统响应”即可，不要给闭源模块强行命名。

### 面向不同角色的检查表

#### 应用工程师

- 使用公开 SDK 报告周期工作和读取系统压力；
- 对 `null`、`NaN`、不支持异常及设备差异做好兼容；
- 在应用内部减少工作量，避免依赖私有 Boost、绑核和频率节点；
- 以任务总能量、用户体验和温度一起评估改动。

#### 系统与设备厂商工程师

- 在调用 `setMode()` / `setBoost()` 前检查厂商实现是否支持；
- 为每个 Hint 定义启用、取消、超时和进程死亡后的清理行为；
- 验证 Hint Session 更新频率、FMQ 失败回退和温控限制；
- 用跟踪标记暴露可审计的策略阶段，避免闭源行为缺少可用的调试线索；
- 在 `android17-6.18-2026-06_r6` 内核上重新验证调频策略、SCX 和 cpufreq 驱动交互。

#### 性能分析工程师

- 记录完整设备和实验环境，而非只记录 SoC 品牌；
- 区分电池计数器、片上 rail 和外部功耗仪的测量范围；
- 对比功耗时同时对齐工作量和完成时间；
- 把源码可证事实、目标机观测和推断分栏记录。

### 结语

这一部分我们看到，平台为各厂商提供同一套 Power AIDL 契约，厂商仍可按硬件、固件和整机目标选择实现方式。公开源码能够确认接口、通用调度逻辑和部分硬件驱动；目标设备上的实际表现，还要在目标设备上验证。

应用侧较稳妥的路径是使用 `PerformanceHintManager`、温控状态、资源余量和功耗监视器等公开能力，并通过减少工作量改善能效。系统侧排查要分层观察 Framework 提示、内核调度与频率、温控约束和固件响应。控制变量、记录测量范围并保留跟踪记录，才能让跨 SoC 功耗结论经得起复查。

## Power Stats 能量实体、驻留与归因

控制环决定硬件状态，Power Stats 用来观察能量和驻留结果。AIDL 规定了字段和单位，OEM（设备厂商）决定统计覆盖和更新频率。拿到一台设备，我们先看它能提供哪些对象，再检查计数器有没有按约定的单位和时钟上报。

PowerStats 链路用三类对象描述设备数据。`PowerEntity` 是子系统、外设或电源域，报告各状态的累计驻留时间。`EnergyConsumer` 报告组件累计能量，并可选择附带按 UID 分摊的结果。`Channel` 是能量计量通道，常对应一条电源 rail（供电支路）。我们沿着这三个对象往下看。

AOSP 定义稳定的 HAL 接口、Framework 系统服务和数据使用路径；设备能提供多少 rail、是否包含 UID 分摊、计数器是否可靠，仍取决于厂商实现。Pixel、高通、MediaTek、三星等闭源或受限仓库的细节，本文不作源码级断言。

### 标准架构与厂商差异

#### PowerStats HAL 标准架构


冻结的 `android.hardware.power.stats` AIDL 是 v2，`IPowerStats.aidl` 定义以下 6 个方法：

```aidl
PowerEntity[]              getPowerEntityInfo();
StateResidencyResult[]     getStateResidency(in int[] powerEntityIds);
EnergyConsumer[]           getEnergyConsumerInfo();
EnergyConsumerResult[]     getEnergyConsumed(in int[] energyConsumerIds);
Channel[]                  getEnergyMeterInfo();
EnergyMeasurement[]        readEnergyMeter(in int[] channelIds);
```

这 6 个方法组成三组数据，我们逐组看：

1. **状态驻留**：`PowerEntity` / `StateResidencyResult` 记录每种状态自开机以来的累计时长、进入次数和最近一次进入时间。实体名与状态名由设备定义，Framework 不解释其硬件含义。
2. **组件能量**：`EnergyConsumer` / `EnergyConsumerResult` 记录自开机以来的累计能量与采集时间，也可附带 `EnergyConsumerAttribution[]` 做 UID 分摊。分摊数组是可选项，其总和不得超过该组件的累计能量。
3. **计量通道**：`Channel` / `EnergyMeasurement` 记录采集时间 `timestampMs`、累计时长 `durationMs` 和累计能量。通道可能对应总线、采样电阻或电源 rail，名称与子系统字段由设备定义。

能量字段的单位是微瓦秒（µW·s，数值上等于微焦耳）。两类能量结果的 `timestampMs` 使用从开机起计时且包含休眠时间的 `CLOCK_BOOTTIME`。`durationMs` 则表示通道累计能量覆盖了多长时间。查询时，空 ID 数组表示请求全部可用对象；某个对象暂时没有结果时，HAL 可以不返回该项。所以两次结果要按 ID 配对后再相减，别依赖数组下标。

#### AOSP 默认实现与真实设备

我们先看 AOSP 默认实现，它位于 `hardware/interfaces/power/stats/aidl/default/`。`main.cpp` 注册 3 条虚构 rail、2 个虚构状态提供者和 2 个虚构 EnergyConsumer，供接口联调与 VINTF（Vendor Interface，系统和厂商组件之间的兼容契约）验证。这些 fake 数据只服务于测试，真实设备的数据基线要另行确认。

OEM 差异也从这里开始：

- 厂商只接入少量 rail 时，系统服务诊断命令 `dumpsys powerstats` 仍会列出对象，但覆盖范围有限。
- 厂商没有提供 `EnergyConsumerAttribution[]` 时，PowerStats 数据给不出该组件的 UID 分摊。
- 计数器复位、时间戳错误或单位换算错误，会让上层工具读到格式正确、却已经失去可比性的数据。

#### Framework 的三条数据使用路径

<!-- gracker-diagram: a202-12-stats-service-branches -->
![PowerStatsService 的三条使用路径](../../assets/diagrams/ch19/a202-12-stats-service-branches.png)

图：日志、公开 Power Monitor 和 StatsD 是从服务分开的使用路径；公开 Monitor 不经过 Logger 文件，HIDL 回退也不提供 EnergyConsumer。

`PowerStatsHALWrapper` 初始化时优先连接 AIDL 服务，连接不上才尝试 HIDL 1.0。走 HIDL 1.0 时，Framework 可以读取设备支持的 rail 能量和状态驻留。至于 EnergyConsumer，兼容封装对组件列表和能量结果这两项查询都返回空数组。即使连上了 PowerStats 服务，也要分别检查这三类数据是否可用。

下面我们列出主要类名，便于在源码中定位。其中公开 Power Monitor 这一路使用服务自己的缓存，不经过 Logger 或日志文件。

```text
vendor PowerStats HAL
  → PowerStatsHALWrapper
  → PowerStatsService
      ├─ PowerStatsLogger → PowerStatsDataStorage → dumpsys --proto
      ├─ Power Monitor API → 服务内存缓存 → SystemHealthManager
      └─ LocalService → StatsPullAtomCallbackImpl → StatsD
```

`PowerStatsService` 封装 HAL 后，数据分三路使用：

1. **持久化日志**：`PowerStatsLogger` 按收到的消息类型，把计量通道（meter）、组件能量（model）或状态驻留（residency）写入滚动存储；触发器与数据类型的对应关系见下文。
2. **公开 Power Monitor**：`SystemHealthManager` 通过 `PowerStatsService` 获取 Channel 或 EnergyConsumer 的读数。服务在内存中缓存读数，不读取 `PowerStatsLogger` 的文件。
3. **StatsD 拉取**：`StatsPullAtomCallbackImpl` 从本地服务读取数据。通道列表非空时，向系统统计守护进程 StatsD 注册 `ON_DEVICE_POWER_MEASUREMENT`；电源实体列表非空时，注册 `SUBSYSTEM_SLEEP_STATE`。前者只上报 `durationMs == timestampMs` 的读数。因此，HAL 列出了某条 rail，StatsD 里也可能没有它的能量记录。

持久化日志这一路靠触发器安排记录时机。`BatteryTrigger` 在系统报告的电池电量等级下降时记录状态驻留。`TimerTrigger` 启动时就会触发高频和低频记录，并安排下一次触发；默认周期分别是 2 分钟和 1 小时，启用相应开关后可由产品资源配置覆盖。定时器使用不唤醒设备的 `ELAPSED_REALTIME`，休眠期间到期的记录可能推迟到唤醒后。

两种定时记录都会写入 `model` 日志。高频记录还写入 `meter`，但保存组件能量时明确传入 `getProtoBytes(ecrNoAttribution, false)`，即使 HAL 返回了 UID 分摊，也不会写进去。低频记录传入 `true`，保留 HAL 实际提供的分摊。要判断设备能否按 UID 归因，单凭一条高频记录判断不了，要看保留分摊的低频记录。[PowerStatsLogger 的写入分支](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsLogger.java#83)

持久化目录是设备加密存储中的 `/data/system_de/0/powerstats/`。下面是滚动日志的文件名前缀，`FileRotator` 还会在后面加上起始时间、连字符和归档时的结束时间：

- `log.powerstats.meter.0`
- `log.powerstats.model.0`
- `log.powerstats.residency.0`

`PowerStatsLogger` 初始化时保存 `currentTimeMillis() - SystemClock.elapsedRealtime()`，写文件前用这个偏移把时间戳换算为 Unix 时间，累计时长不加偏移。这个版本还不会在系统校时后更新偏移。如果采集期间调过系统时间，我们先核对时间基准，再与其他日志对齐。重启后如果对象元数据变了，Logger 会清理对应的旧日志。

`powerstats` Binder 服务即使在 HAL 初始化失败时也会发布。等到开机完成且 HAL 初始化成功，系统才启动 Logger。此后有 `DUMP` 权限的调用方可以用 `dumpsys powerstats` 查看当前对象与 Logger 状态。

#### 设备能力的四个维度

评估一台设备时，“服务存在”只说明接口可以连接，我们还要检查以下四项：

| 维度 | 需要确认的问题 | 对工具结果的影响 |
|---|---|---|
| 对象覆盖 | Channel、EnergyConsumer、PowerEntity 是否覆盖 CPU、显示、蜂窝网络、Wi-Fi、GNSS 等关键组件 | 决定能分析哪些子系统，缺失对象不能靠上层补出 |
| 采集方式 | 数据来自片上电源监视器、PMIC（电源管理芯片）、内核计数器或软件模型 | 决定数值是直接测量、状态统计还是估算 |
| UID 分摊 | 是否提供 `EnergyConsumerAttribution[]`，分摊总和与 UID 映射是否有效 | 决定能否在对应组件内分析应用归因 |
| 计数器与时钟 | 累计值是否单调、重启后是否复位，`timestampMs` 与 `durationMs` 是否符合字段定义 | 决定窗口差值是否可用，以及多路数据能否对齐 |

同一厂商的不同 SoC、内核、PMIC 和整机配置可能提供不同对象。报告设备能力时，我们把这四项写全，只写厂商品牌是撑不起结论的。

#### Power Monitor 的缓存、权限与随机扰动

<!-- gracker-diagram: a202-13-monitor-cache-noise -->
![Power Monitor 的缓存与读数](../../assets/diagrams/ch19/a202-13-monitor-cache-noise.png)

图：权限决定服务用哪个刷新阈值。普通应用的读数只有能量和时间戳，粒度等级与 UID 分摊都不在公开范围内。

API 35 起，`getSupportedPowerMonitors()` 异步返回两类对象：直接测量的 `POWER_MONITOR_TYPE_MEASUREMENT` 与直接测量或模型计算的 `POWER_MONITOR_TYPE_CONSUMER`。功能关闭或没有可用对象时，列表可以为空。内部索引 `index` 在重启后不保证稳定，所以应用应使用本次查询返回的对象。读的时候还有一点要注意：一个 consumer 可能由多条 rail 合成，也可能只占某条 rail 的一部分，别把两类读数直接相加。

在本篇基线中，`ACCESS_FINE_POWER_MONITORS` 权限受 `android.permission.flags.fine_power_monitor_permission` 开关控制，保护级别为 `signature|privileged|development`，普通第三方应用通常拿不到。`PowerStatsService` 按调用方权限选取刷新阈值：

- 无该权限：20 秒，结果标为 `GRANULARITY_UNSPECIFIED`；
- 有该权限：250 毫秒，结果标为 `GRANULARITY_FINE`。

普通应用在 20 秒内也可能读到新值，原因要看 [`ensurePowerMonitors()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsService.java#605)：它对同一个 `states` 列表调用两次 `toArray()`。两个数组不同，但同一监视器对应的是同一个 `PowerMonitorState` 对象。细粒度调用刷新了这个对象，普通调用也能读到更新后的时间戳和累计值。

服务看的是本次请求中最早的时间戳。它为 0 或距今超过相应阈值时，服务会尝试刷新整批请求。如果 HAL 没返回某一项，那一项可能仍是旧值。20 秒和 250 毫秒只是服务的刷新阈值，硬件采样周期要另行确认，每次过期后也未必能取到新样本。

两种权限下，只有前后两次累计值都可用，服务才按调用方 UID 对返回能量加随机扰动。首次取得有效读数时没有前值，直接返回当前值。扰动用的随机样本会复用到下次刷新。这里的 UID 用于选择扰动样本，和 `EnergyConsumerAttribution[]` 里的耗能归属无关。公开结果以 µW·s 记录开机以来的累计能量，包括电池供电和外接电源期间的能量，重启后重新累计。

`PowerMonitorReadings.getGranularity()` 和两项 `GRANULARITY_*` 常量是隐藏的 `@SystemApi`。这时我们应对同一个监视器同时读取 [`getConsumedEnergy(monitor)` 和 `getTimestampMillis(monitor)`](https://developer.android.com/reference/android/os/PowerMonitorReadings)。能量为 `ENERGY_UNAVAILABLE`、时间戳为 0 或两次时间戳没有递增时，跳过这个窗口。比如任务前后两次回调拿到同一时间戳，只说明此时没有两个可供差分的采样点，这和零耗电是两回事。

### 能力分级与部署

#### 按能力描述 OEM 实现

对于 AOSP 主线里核对不到的闭源实现，我们可以按观测到的能力给设备分级。L0–L4 是本文使用的验收约定，不是 Android 官方等级：

| 能力等级 | 典型表现 | 适合的分析场景 |
|---|---|---|
| L0：没有可用数据 | HAL 未初始化、对象为空，或设备部署了默认 fake 数据 | 只能验证接口或故障处理 |
| L1：计量通道可用 | 能读取部分 `Channel` / `EnergyMeasurement` | 可观察同一设备上的供电支路趋势，覆盖范围有限 |
| L2：组件能量可用 | 多个 `EnergyConsumer` 覆盖关键硬件 | 可分析设备定义的 CPU、显示、蜂窝网络等组件 |
| L3：UID 分摊可用 | 部分 EnergyConsumer 稳定返回合法的 `EnergyConsumerAttribution[]` | 可在对应组件和采样窗口内分析 UID 分摊 |
| L4：测量链已验证 | 累计值、时间戳、单位和覆盖范围经过外部仪器与重复实验核对 | 可支持目标机型上的定量实验，报告仍需写明测量边界 |

能力等级描述的是一台设备上的一版软件；换机型或 OTA 版本后，要重新分级。

#### 跨厂商比较的统一口径


跨厂商比较前，我们先统一对象映射、计算方式和时间窗口：

1. **保存对象清单**：记录 `getPowerEntityInfo()`、`getEnergyConsumerInfo()` 和 `getEnergyMeterInfo()` 的完整返回值。设备自定义名称对 Framework 是不透明字符串，同名对象测量的范围要逐一核对。
2. **使用累计值差分**：同一对象的结束累计值减去开始累计值，得到的是两个采样点之间的能量。只有窗口与任务对齐，才适合比较任务能量。若计数器下降，先排查重启、HAL 复位、回绕或对象映射变化，不把负差值计入结果。
3. **区分时间戳**：原始能量结果使用 `CLOCK_BOOTTIME`，公开监视器使用 `elapsedRealtime()` 时间基准，两者都包含休眠时间。Logger 的落盘数据已转换为 Unix 时间。先对齐时间轴，不要直接拿回调到达时间或渲染线程的 `System.nanoTime()` 当作能量采样时间。
4. **对齐实验窗口**：保持工作负载、屏幕状态、电量区间、温度和网络条件一致。平均功率可用能量差除以同一窗口的时长计算。
5. **单独标注 UID 分摊**：先确认采集路径是否保留分摊，再看 HAL 是否提供。公开监视器和高频 `model` 记录都不带分摊，从这两路数据里判断不出某个应用有没有耗电。
6. **用外部仪器校验**：片上 rail 可能漏掉屏幕、射频或 PMIC 转换损耗。跨设备总能量结论应同时给出外部功耗仪或电池侧测量的校验结果。
7. **记录来源**：写明机型、软件构建指纹、内核版本、HAL 路径、对象清单、采样时长和权限。使用 Power Monitor 时记录读数时间戳，能访问系统接口时再记粒度等级。

不同设备的对象对不上时，我们就比较各自覆盖范围内的趋势，暂不拼统一的绝对总量。

#### 企业设备与实验室设备池

设备进入实验池前，我们先保存对象清单并验证计数器：

```bash
adb shell dumpsys powerstats
adb exec-out dumpsys powerstats --proto meter > powerstats-meter.pb
adb exec-out dumpsys powerstats --proto model > powerstats-model.pb
adb exec-out dumpsys powerstats --proto residency > powerstats-residency.pb
```

后三条命令把二进制 protobuf（Protocol Buffers，结构化序列化格式）直接保存到主机，避免终端改写内容。它们导出 Logger 已保存的记录，不会为当前任务即时采样。连续导出两次，可能拿到同一批记录。先解析时间戳，确认有覆盖任务起止的不同样本，再做差分。

验收清单：

- `dumpsys powerstats` 中是否能列出 PowerEntity、Channel、EnergyConsumer；
- 核对 Framework 实际连接的接口和版本，区分 AIDL v2 和 HIDL 1.0。后者不提供 EnergyConsumer 数据，别把空数组当成零耗电；
- 在亮屏、灭屏、视频、网络和定位等场景中，比较前后两次 meter/model 累计值是否合理增长；
- `EnergyConsumerResult` 是否带 UID 分摊，分摊总和是否不超过组件总能量；
- 重启或 OTA 后重新采集对象 ID、名称与类型，旧映射作废；
- 导出的 protobuf 是否能由与当前 schema（字段结构定义）匹配的内部工具解析；
- 外部功耗仪与片上计数器的能量差是否在预先设定的误差范围内。

监控平台应把设备能力等级、HAL 路径、对象清单版本和测量范围保存为元数据。混合 L1 与 L3 设备生成同一张应用耗电榜，会把“没有 UID 数据”误当成“应用耗电较低”，所以这层把关要放在设备入池前。

### 实战排查：不同手机功耗榜的差异来源

比如一台手机的 `model` 日志有 UID 分摊，另一台只有组件总量。先看两边选取的时间窗口里有没有低频记录。即使两台设备的 HAL 都支持 UID 分摊，如果其中一边只取到了高频记录，也会看到这种差异。

同一个 APK 在两台设备上出现不同耗电归因时，我们按以下顺序排查：

1. **确认 HAL 路径**：区分 AIDL v2、HIDL 1.0 与未初始化状态，记录服务是否使用默认 fake 实现。
2. **检查对象清单**：对象数量、名称或类型不同，先核对它们实际覆盖的硬件；名称相同也不保证测量范围一致。
3. **核对累计值**：用同一对象的结束值减开始值，排除重启、复位、回绕和对象 ID 变化。
4. **检查 UID 分摊**：对照 HAL 原始结果或保留分摊的低频日志。若 HAL 没有提供分摊，组件内按应用拆分的数据就得靠别的来源。
5. **区分采集路径**：Logger 的默认 2 分钟/1 小时周期、BatteryTrigger、公开 Power Monitor 的缓存是三种不同节奏。
6. **确认权限和扰动**：系统组件可用 `PowerMonitorReadings.getGranularity()` 查看粒度，普通应用用 `getTimestampMillis(monitor)` 核对读数时间。即使时间戳相同，不同 UID 拿到的能量值也可能因扰动而不同。
7. **比较业务代码**：测量范围和时间窗口一致后，再分析线程、网络、渲染或媒体行为。

报告中至少保留以下信息：

```text
设备：<model/build/kernel>
PowerStats 能力：L0/L1/L2/L3/L4
对象数量：PowerEntity=<n>, Channel=<n>, EnergyConsumer=<n>
采样窗口：<start/end/duration>
权限路径：无细粒度权限 / ACCESS_FINE_POWER_MONITORS（系统组件）
结论：仅在上述口径内成立
```

模板中的 `model/build/kernel` 分别指机型、软件构建指纹和内核版本。权限路径应记录实际授权情况；系统组件可另记 `GRANULARITY_UNSPECIFIED` 或 `GRANULARITY_FINE`，普通应用记录公开读数的时间戳。

### 版本与实现边界

- 本部分固定在 `android-17.0.0_r1` / Android 17（API 37）：该标签冻结 PowerStats AIDL v2，同时保留 HIDL 1.0 回退。
- Pixel、高通、MediaTek、三星等厂商 HAL 的闭源细节没有纳入确定性结论。
- AOSP 的 Power stats HAL 文档以 HIDL 接口为例，列出的客户端包括 StatsD、Perfetto 与 Batterystats。Android 17 上 StatsD 的两类拉取项分别依赖可用通道和电源实体。要把 `dumpsys powerstats --proto` 的文件交给 Battery Historian 或内部工具，还需核对工具支持的输入格式。
- 公开 Power Monitor 从 API 35 开始提供，只公开 Channel/EnergyConsumer 累计值，不公开 PowerEntity 状态驻留或 EnergyConsumer 的 UID 分摊数组。

## 小结

在这里分析的内核版本中，`schedutil` 根据利用率、SCX 目标和约束提出性能或频率请求，不直接读取 Power Stats 的能量或状态驻留数据。要解释两台手机的功耗差异，先确认提示有没有传到 HAL、驱动请求和硬件反馈是否一致，再检查两边测的是哪些组件、哪个时间窗口。比较整机总能量时，还要用外部仪器或电池侧读数校验。

## 参考资料

### Android 17 / AOSP

- [Power AIDL `IPower.aidl`（android-17.0.0_r1）](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/aidl/android/hardware/power/IPower.aidl)
- [Power AIDL 冻结版本](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/aidl/Android.bp#83)
- [Hint Session 报告的合并与 Binder 回退](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/native/android/performance_hint.cpp#795)
- [PowerManagerService（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/power/PowerManagerService.java)
- [Power HAL controller（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/powermanager/PowerHalController.cpp)
- [HintManagerService（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/power/hint/HintManagerService.java)
- [`Mode.aidl`（19 个 Mode，android-17.0.0_r1）](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/aidl/android/hardware/power/Mode.aidl)
- [`Boost.aidl`（6 个 Boost，android-17.0.0_r1）](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/aidl/android/hardware/power/Boost.aidl)
- [PowerStats AIDL v2（android-17.0.0_r1）](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/)
- [Android 17 kernel `cpufreq_schedutil.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/cpufreq_schedutil.c)
- [Android 17 `sched_ext` 核心实现](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/ext.c)
- [Android 17 scheduler vendor hooks](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/hooks/sched.h)
- [`drivers/soc/qcom/rpmh.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/soc/qcom/rpmh.c)
- [`drivers/soc/qcom/rpmh-rsc.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/soc/qcom/rpmh-rsc.c)
- [`drivers/cpufreq/qcom-cpufreq-hw.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/qcom-cpufreq-hw.c)
- [`drivers/cpufreq/mediatek-cpufreq.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/mediatek-cpufreq.c)
- [`drivers/cpufreq/mediatek-cpufreq-hw.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/cpufreq/mediatek-cpufreq-hw.c)
- [`drivers/soc/samsung/exynos-asv.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/soc/samsung/exynos-asv.c)
- [`drivers/thermal/samsung/exynos_tmu.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/thermal/samsung/exynos_tmu.c)

#### 官方文档

- [PerformanceHintManager API](https://developer.android.com/reference/android/os/PerformanceHintManager)
- [PowerManager API](https://developer.android.com/reference/android/os/PowerManager)
- [SystemHealthManager API](https://developer.android.com/reference/android/os/health/SystemHealthManager)
- [Perfetto：Battery counters and power rails](https://perfetto.dev/docs/data-sources/battery-counters)
- [AOSP：Power statistics HAL](https://source.android.com/docs/core/power/power-stats-hal)

#### 交叉阅读

- §19.2 SoC 平台差异：CPU/GPU 硬件架构
- §19.3 sched_ext 与 OEM 调度实践
- 本篇后半部分：Android 17 Power Stats HAL 的 OEM 实现差异
- §5.2 DVFS 与功耗管理
- §5.4 ADPF 自适应性能框架

#### Android 17 / AOSP 源码

- [PowerStats AIDL v2 构建与冻结版本](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/Android.bp)
- [`IPowerStats.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/IPowerStats.aidl)
- [`EnergyConsumerResult.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/EnergyConsumerResult.aidl)
- [`EnergyMeasurement.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/android/hardware/power/stats/EnergyMeasurement.aidl)
- [AOSP 默认 fake PowerStats 服务](https://android.googlesource.com/platform/hardware/interfaces/+/android-17.0.0_r1/power/stats/aidl/default/main.cpp)
- [`PowerStatsHALWrapper`：AIDL v2 与 HIDL 1.0 回退](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsHALWrapper.java)
- [`PowerStatsService`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsService.java)
- [`PowerStatsLogger`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsLogger.java)
- [`TimerTrigger`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/TimerTrigger.java)
- [`BatteryTrigger`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/BatteryTrigger.java)
- [`StatsPullAtomCallbackImpl`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/StatsPullAtomCallbackImpl.java)
- [`ACCESS_FINE_POWER_MONITORS` 权限声明](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/AndroidManifest.xml)


- [`PowerMonitorReadings` 的公开读数与隐藏粒度接口](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/PowerMonitorReadings.java#93)
- [`IntervalRandomNoiseGenerator` 的样本复用与刷新](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/IntervalRandomNoiseGenerator.java#62)
- [`ProtoStreamUtils` 写入 UID 分摊的条件](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/ProtoStreamUtils.java#560)
