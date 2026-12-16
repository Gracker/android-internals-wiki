---
title: 热节流适配与性能退化治理
chapter: '25.9'
section: '25.9'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
tags:
  - thermal
  - throttling
  - performance-degradation
  - power
  - thermalmanager
  - throttlingseverity
related_chapters:
- '5.2'
- '5.4'
- '25.1'
- '25.7'
confidence: high
consolidated_from:
- src/part2-performance/ch07-smoothness/16-power-thermal-jank-playbook.md
last_verified: 2026-12-16
last_source_verified_at: 2026-12-16
last_idle_audit_at: 2026-12-16 22:46:13+08:00
last_verified_against: AOSP android-17.0.0_r1 (PowerManager, ThermalManagerService, Thermal HAL v1-v3, thermal.h, ThermalStatusRestriction, GameManagerService, Perfetto); Android Developers API references through API 37, ADPF and Game Mode guides, AOSP thermal mitigation and Perfetto FrameTimeline docs (2026-12-16)
sources:
- type: aosp
  path: frameworks/base/core/java/android/os/PowerManager.java@android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/power/thermal/ThermalManagerService.java@android-17.0.0_r1
- type: aosp
  path: frameworks/native/include/android/thermal.h@android-17.0.0_r1
- type: aosp
  path: hardware/interfaces/thermal/aidl/android/hardware/thermal/IThermal.aidl@android-17.0.0_r1
- type: aosp
  path: frameworks/base/apex/jobscheduler/service/java/com/android/server/job/restrictions/ThermalStatusRestriction.java@android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/app/GameManagerService.java@android-17.0.0_r1
- type: official
  path: https://developer.android.com/reference/android/app/GameManager
- type: official
  path: https://developer.android.com/games/optimize/adpf/gamemode/gamemode-interventions
- type: official
  path: https://developer.android.com/games/optimize/adpf/fixed-performance-mode
- type: official
  path: https://developer.android.com/reference/android/os/PerformanceHintManager.Session
- type: official
  path: https://developer.android.com/reference/android/app/job/JobParameters
- type: official
  path: https://developer.android.com/reference/android/app/job/JobScheduler
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/reference/android/os/PowerManager
- type: official
  path: https://developer.android.com/reference/android/os/PowerManager.OnThermalHeadroomChangedListener
- type: official
  path: https://developer.android.com/reference/android/os/health/SystemHealthManager
- type: official
  path: https://developer.android.com/games/optimize/adpf/thermal
- type: official
  path: https://developer.android.com/games/optimize/adpf/gamemode/about-API-and-interventions
- type: aosp
  path: https://source.android.com/docs/core/power/thermal-mitigation
last_draft_polish_at: 2026-08-15 16:58:28+08:00
last_review_finalize_at: 2026-08-15 16:58:28+08:00
last_rework_at: 2026-08-15 16:58:28+08:00
---

# 热节流（thermal throttling）适配与性能退化治理

热节流是设备为守住安全温度而动态控制的结果，不同机型的阈值和降级动作不会完全一致。我们把热状态和 headroom 当作趋势信号：热压力上来时提前减掉可选工作，验收看持续性能，不看瞬时峰值。

> 源码基线：AOSP `android-17.0.0_r1`。正文源码路径均对应这个标签；设备可能使用其他内核分支。

## 热治理的目标

冷机跑分反映的是短时峰值；长时间游戏、导航、视频通话、直播和端侧推理拼的是稳态吞吐，也就是设备进入热平衡后还能持续完成多少工作。持续负载通常沿这样一条路径发展：

1. CPU、GPU、ISP、NPU、modem、屏幕和充电共同产生热量；
2. 表面温度或其他热模型接近产品限制，厂商策略提高限制等级；
3. `cpufreq`/`devfreq`、固件、厂商常驻进程或 QoS 请求降低资源上限；
4. 同一份应用工作在更低的资源预算下执行，帧时间、编码时间或推理延迟随之上升；
5. 应用若继续堆积过期工作，功耗和热压力可能持续，体验进一步恶化。

频率和 cooling state 都由系统和厂商策略决定，Thermal API 没有给应用指定这些的入口；我们能调整的只有工作量：目标帧率、渲染分辨率、画质、编码规格、相机分析速率、模型档位、并发度、预取与非紧急后台工作。

所以好的策略会提前减掉低价值工作，等设备冷却后再分阶段恢复。反过来，等 `SEVERE` 到来才一次性关掉大量能力，通常出现明显的质量跳变；热状态刚回落就把能力全部加回去，又容易在阈值附近反复振荡。

## 公开 API 的实际入口

要在应用里读热状态，我们用到的入口在 `android.os.PowerManager`，Android SDK 没有公开的 `ThermalManager` Java 类。这里说的热节流，指设备为控温而限制 CPU、GPU、充电或其他热源的过程。公开的方法和各自的引入版本如下：

- `getCurrentThermalStatus()`、`addThermalStatusListener()`：API 29；
- `getThermalHeadroom(forecastSeconds)`：API 30；
- `getThermalHeadroomThresholds()`：API 35；
- `addThermalHeadroomListener()`：API 36。

通过这些接口，应用能读到热状态和表面温度对应的 thermal headroom，而系统当前启用了哪些 CPU、GPU、屏幕或充电限制，这些接口读不到。`PowerManager` 没有公开的热缓解动作（thermal mitigation）列表。

默认设备的全局热状态用 0 到 6 的 severity（限制等级）表示，SKIN 指机身表面温度传感器或厂商建立的虚拟表面温度模型，thermal headroom（热余量）用归一化数值表示设备离严重热限制阈值有多近。

还有一个例外：当 `deviceAwareThermalStatus()` 开关打开，且当前上下文对应的虚拟设备采用自定义热策略时，`PowerManager` 按设备 ID 查询和监听热状态。此时 `getThermalHeadroom()` 返回 `NaN`，读取阈值表或注册 headroom 监听器会抛出 `UnsupportedOperationException`。

## 热治理的系统路径

应用收到的热状态从哪来？我们先看系统侧的路径：底层策略可以先限制资源，应用随后才收到 Framework 发来的信号。图里的 governor（调节器）是内核选择冷却档位的策略，vendor daemon（厂商常驻进程）执行厂商策略，firmware policy（固件策略）运行在设备固件中。

<!-- gracker-diagram: a282-01-thermal-policy-actions-and-public-signals -->
![底层热限制先执行，应用接收信号再减少自身工作](../../assets/diagrams/ch25/a282-01-thermal-policy-actions-and-public-signals.png)

图：应用读取热压力，不指定 MHz、冷却档位或通用画质参数；Thermal HAL 与 Power HAL 接口各自独立。

限制 CPU/GPU、充电或屏幕的动作通常发生在内核、固件和厂商策略层，可以先于任何应用回调生效。`PowerManager` 递给应用的是产品级热压力信号，应用拿它决定减多少自己的工作量。

系统内部的服务是 `ThermalManagerService`：它连接 Thermal HAL，由 HAL 把厂商硬件实现转换成 Android 统一接口。另一组能力来自 Power HAL，覆盖 Performance Hint Session（性能提示会话）与 CPU/GPU capacity headroom。两套 HAL 可以在厂商策略中协同，但 AOSP 接口和 Binder 服务彼此独立。

Framework 服务源码在 [`services/core/java/com/android/server/power/thermal/ThermalManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/power/thermal/ThermalManagerService.java)。旧版本资料里的 `server/power/ThermalManagerService.java` 路径与当前源码标签对不上，套用前先核对。

### Thermal HAL 的当前接口

AIDL 用来生成稳定的 Binder 接口，HIDL 是更早一代的 HAL 接口体系。稳定 AIDL [`IThermal`](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/thermal/aidl/android/hardware/thermal/IThermal.aidl) 提供四类能力：

| 能力 | AIDL 方法 |
|---|---|
| 当前温度 | `getTemperatures()`、`getTemperaturesWithType()` |
| 静态温度阈值 | `getTemperatureThresholds()`、`getTemperatureThresholdsWithType()` |
| 冷却设备 | `getCoolingDevices()`、`getCoolingDevicesWithType()` |
| 事件与预测 | `registerThermalChangedCallback*()`、冷却设备变化回调、`forecastSkinTemperature()` |

限制等级变化由 `IThermalChangedCallback.notifyThrottling(Temperature)` 推送，AIDL v3 另有低频阈值更新 `notifyThresholdChanged(TemperatureThreshold)`；`sendThermalNotify()` 在这个 AIDL 里并不存在。

`android-17.0.0_r1` 冻结了 AIDL v1、v2、v3，没有 v4：v1 覆盖温度、阈值、冷却设备与热状态回调，v2 增加冷却设备变化回调，v3 增加表面温度预测与阈值变化回调。兼容旧厂商系统镜像（vendor image）的设备仍可能连接 HIDL Thermal HAL 2.0、1.1 或 1.0；AIDL 版本号和旧 HIDL“2.0”属于两套版本体系，对照时按各自的体系读。

### CoolingDevice 的定位

“冷却设备”是 Thermal HAL 对限制执行器的抽象，未必是风扇：CPU 限频、GPU 限频、充电限流或屏幕亮度限制都可以表现为冷却设备。Framework 侧的原始温度、热事件与冷却设备 Binder 方法都需要特权权限 `DEVICE_POWER`，所以普通应用拿不到逐个传感器的摄氏温度，也读不到冷却档位或功率上限。

HAL `CoolingDevice.value` 的取值范围是 0 到驱动给出的 `max_state`：0 表示未限制，值越高限制越深。这个值到 MHz、亮度或充电电流的映射由驱动与产品配置决定，适合系统调试和 statsd（Android的系统指标收集服务）使用，不适合作为普通应用的兼容协议。

## 全局热状态的含义

`ThermalManagerService.onTemperatureMapChangedLocked()` 遍历缓存温度，只考虑 `Temperature.TYPE_SKIN`，并取最高限制等级作为默认设备的全局热状态。这个聚合方式带来几个直接推论：

- CPU 传感器温度很高、表面温度的限制等级还没提高时，全局热状态可能仍然较低；
- 多个表面温度传感器同时上报时，Framework 采用限制等级较高的一路；
- 全局热状态说明的是整机热缓解等级，从中推不出某个 CPU 集群的最高频率；
- 热状态的上报来源可能包含电池功率约束、充电和厂商虚拟模型，公开回调里没有原因字段。

七档状态的含义和应用侧建议如下：

| 值 | 常量 | Framework 含义 | 应用侧建议 |
|---:|---|---|---|
| 0 | `THERMAL_STATUS_NONE` | 未进入热限制 | 维持当前档位，继续观察长时趋势 |
| 1 | `THERMAL_STATUS_LIGHT` | 轻度限制，用户体验预计尚未受影响 | 停止高成本预取、减少投机工作 |
| 2 | `THERMAL_STATUS_MODERATE` | 前台体验可能开始受影响 | 降低非必要画质、采样率或后台并发 |
| 3 | `THERMAL_STATUS_SEVERE` | 系统容量明显受限 | 切到可持续帧率、码率、模型或并发档位 |
| 4 | `THERMAL_STATUS_CRITICAL` | 平台已采用强缓解动作 | 保留主要功能，减少热源并准备保存状态 |
| 5 | `THERMAL_STATUS_EMERGENCY` | 部分平台能力正在关闭 | 停止可选管线，尽快持久化重要状态 |
| 6 | `THERMAL_STATUS_SHUTDOWN` | 设备需要立即关机 | 不能依赖应用仍有执行机会 |

这张表定义响应强度，通用产品参数要从目标设备来定。我们决定游戏从 120 FPS 调到 90、60 还是 30、视频是否降低分辨率时，依据是目标设备的帧时间、功耗、温升和质量实验；状态与固定的频率或画质档位之间没有通用换算。

`ThermalManagerService` 先检查单个传感器是否上报了 `SHUTDOWN`，再汇总全局热状态。CPU、GPU、NPU 或 SKIN 触发关机时，`shutdownIfNeeded()` 传给 `PowerManager.shutdown()` 的原因是 `SHUTDOWN_THERMAL_STATE`（`"thermal"`）；BATTERY 触发时用 `SHUTDOWN_BATTERY_THERMAL_STATE`（`"thermal,battery"`）。即使全局热状态还没到 `SHUTDOWN`，系统也可能已请求关机。应用要提前保存状态、完成媒体文件封装，这两件事要在最后一次回调之前就做完。


## Thermal headroom：提前量与读取方式

热状态只给档位；要量化距离，就看 [`PowerManager.getThermalHeadroom()`](https://developer.android.com/reference/android/os/PowerManager#getThermalHeadroom(int))。它基于表面温度这类慢变化传感器，把当前或预测的温度位置归一化到严重热限制阈值附近，数值方向如下：

- 0 是公开值域的下界，但 API 不承诺它对应某个热状态或固定摄氏温度；
- 1 表示当前或预测将到达 `THERMAL_STATUS_SEVERE`；
- 大于 1 表示越过 `SEVERE` 的归一化位置，再往上没有到 CRITICAL、EMERGENCY 的固定映射。

`forecastSeconds` 取 0 到 60。传 0 查当前值，传 10 查按近期负载趋势估算的 10 秒后的位置。预测时间越远，场景切换带来的误差可能越大。设备不支持、HAL 未就绪、缺少有效温度或阈值、调用过于频繁，都可能得到 `NaN`（非数值）。

服务启用了 HAL 预测开关、只有一组有效的 SKIN `SEVERE` 阈值且 `forecastSkinTemperature(10)` 探测成功时，才会尝试用 HAL 预测。走这条路径时，阈值要大于 0；预测调用失败可能直接返回 `NaN`。

走 Framework 预测路径时，服务约每秒采样一次，每个表面温度传感器最多保留 30 个样本。样本不足 3 个时，即使调用 `getThermalHeadroom(10)`，拿到的也可能只是当前值。攒够样本后，服务才用线性回归外推。采样任务发现距上次查询已满 10 秒，就会清空样本和缓存并停止采样。下一次查询可能又要从头积累样本。

### 使用厂商提供的阈值映射表

API 35 的 [`getThermalHeadroomThresholds()`](https://developer.android.com/reference/android/os/PowerManager#getThermalHeadroomThresholds()) 只返回厂商提供了阈值且高于 `NONE` 的档位。`SEVERE` 的归一化位置固定是 1；`LIGHT`、`MODERATE`、`CRITICAL` 等档位要查本机的表，我们在某台设备上看到的 0.7、0.8、0.9，换一台设备就要重新查。

旧设备可能有多个 SKIN 传感器。Framework 汇总初始阈值时，对同一档取各路归一化阈值的最小值，计算 headroom 时却取各路结果的最大值。两者可能来自不同的传感器。所以即使当前 headroom 越过表里的 `LIGHT` 阈值，`getCurrentThermalStatus()` 仍可能是 `NONE`。我们用阈值预判是否要降载，记录当前档位时仍看热状态。

从 Android 16（API 36）开始，阈值表可能在运行时变化，监听器回调会带上当时的表。功能未启用时，`getThermalHeadroomThresholds()` 会抛出 `UnsupportedOperationException`；服务尚未就绪时可能抛出 `IllegalStateException`。拿不到表时，应用仍可按热状态降载。

### API 36 headroom 监听器

[`addThermalHeadroomListener()` 注册的监听器](https://developer.android.com/reference/android/os/PowerManager.OnThermalHeadroomChangedListener) 会收到当前 headroom、预测值、预测秒数和阈值表。预测秒数由设备决定，可能随时间变化。表面温度跨过限制等级阈值，或表面温度阈值本身改变时，系统会判断是否需要通知应用。单独的预测值变化不会触发回调。

注册成功后，服务会尝试给新监听器发一次当前数据；当前 headroom 为 `NaN` 时不投递。后续事件到来时，如果数据与上次相近且相隔不足 5 秒，服务会跳过这次通知。当前值或预测值的绝对差达到 0.03、某档阈值的绝对差达到 0.01 等情况都算显著变化，可以在 5 秒内再次通知。这些数值只用于该版本筛选已有事件，公开 API 没有规定固定的回调间隔。

<!-- gracker-diagram: a282-05-headroom-callback-significance-and-throttle -->
![5秒只抑制相似回调，显著变化可以更快通知](../../assets/diagrams/ch25/a282-05-headroom-callback-significance-and-throttle.png)

图：5 秒后没有新事件，服务也不会定时补发。没收到回调时，热压力是否已经稳定，还得靠主动查询确认。

要持续观察趋势，应用还得主动调用 `getThermalHeadroom()`。`PowerManager` 文档指出，超过约每秒一次没有收益，过快还可能返回 `NaN`。[ADPF 游戏指南](https://developer.android.com/games/optimize/adpf/thermal) 给的兼容建议更保守：两次查询至少间隔 10 秒。轮询间隔和 `forecastSeconds` 是两个参数，后者只指定想看多少秒以后的情况。

## 应用监听器的安全封装

这段 Kotlin 示例每次启动只注册一个热状态监听器。API 35 启动时读一次阈值表；API 36 起尝试注册 headroom 监听器，从回调里取表。注册失败或尚未收到回调时，表为空。API 30 起，外部调度器都要低频调用 `pollForecast()`，不依赖回调频率。

```kotlin
import android.content.Context
import android.os.Build
import android.os.PowerManager
import android.os.SystemClock
import androidx.annotation.RequiresApi
import java.util.concurrent.Executor

data class ThermalSignals(
    val status: Int,
    val headroom: Float,
    val forecastHeadroom: Float,
    val forecastSeconds: Int,
    val thresholds: Map<Int, Float>,
    val forecastTimestampMillis: Long,
)

@RequiresApi(29)
class AppThermalObserver(
    context: Context,
    private val callbackExecutor: Executor,
    private val onChanged: (ThermalSignals) -> Unit,
) {
    private val powerManager =
        checkNotNull(context.getSystemService(PowerManager::class.java))

    // start/stop/pollForecast与回调均在同一串行控制执行器上运行。
    private var status = powerManager.currentThermalStatus
    private var headroom = Float.NaN
    private var forecastHeadroom = Float.NaN
    private var forecastSeconds = 0
    private var forecastTimestampMillis = 0L
    private var thresholds: Map<Int, Float> = emptyMap()
    private var started = false
    private var generation = 0L
    private var statusListener: PowerManager.OnThermalStatusChangedListener? = null
    private var headroomListenerToken: Any? = null

    fun start() {
        if (started) return
        val currentGeneration = ++generation
        status = powerManager.currentThermalStatus
        val listener = PowerManager.OnThermalStatusChangedListener { newStatus ->
            if (started && generation == currentGeneration) {
                status = newStatus
                publish()
            }
        }
        started = true
        try {
            powerManager.addThermalStatusListener(callbackExecutor, listener)
            statusListener = listener
        } catch (error: RuntimeException) {
            started = false
            ++generation
            throw error
        }

        if (Build.VERSION.SDK_INT >= 36) {
            headroomListenerToken = runCatching {
                Api36.register(powerManager, callbackExecutor) {
                        current, forecast, seconds, map ->
                    if (started && generation == currentGeneration) {
                        headroom = current
                        forecastHeadroom = forecast
                        forecastSeconds = seconds
                        forecastTimestampMillis =
                            if (forecast.isFinite()) SystemClock.elapsedRealtime() else 0L
                        thresholds = map.toMap()
                        publish()
                    }
                }
            }.getOrNull()
        } else if (Build.VERSION.SDK_INT >= 35) {
            thresholds = runCatching {
                Api35.readThresholds(powerManager).toMap()
            }.getOrDefault(emptyMap())
        }
    }

    @RequiresApi(30)
    fun pollForecast(seconds: Int = 10) {
        if (!started) return
        val clampedSeconds = seconds.coerceIn(0, 60)
        val value = runCatching {
            powerManager.getThermalHeadroom(clampedSeconds)
        }.getOrDefault(Float.NaN)
        forecastHeadroom = if (value.isFinite()) value else Float.NaN
        forecastSeconds = clampedSeconds
        forecastTimestampMillis =
            if (value.isFinite()) SystemClock.elapsedRealtime() else 0L
        if (clampedSeconds == 0) headroom = forecastHeadroom
        publish() // NaN也发布，使策略不再沿用旧预测。
    }

    fun stop() {
        if (!started) return
        started = false
        ++generation // 已排队的旧回调即使随后到达也不能更新新会话。
        val oldHeadroomToken = headroomListenerToken
        val oldStatusListener = statusListener
        headroomListenerToken = null
        statusListener = null
        headroom = Float.NaN
        forecastHeadroom = Float.NaN
        forecastTimestampMillis = 0L
        thresholds = emptyMap()
        try {
            if (Build.VERSION.SDK_INT >= 36 && oldHeadroomToken != null) {
                Api36.unregister(powerManager, oldHeadroomToken)
            }
        } finally {
            if (oldStatusListener != null) {
                powerManager.removeThermalStatusListener(oldStatusListener)
            }
        }
    }

    private fun publish() {
        onChanged(
            ThermalSignals(
                status, headroom, forecastHeadroom, forecastSeconds,
                thresholds, forecastTimestampMillis,
            ),
        )
    }

    @RequiresApi(35)
    private object Api35 {
        fun readThresholds(powerManager: PowerManager): Map<Int, Float> =
            powerManager.getThermalHeadroomThresholds()
    }

    @RequiresApi(36)
    private object Api36 {
        fun register(
            powerManager: PowerManager,
            executor: Executor,
            callback: (Float, Float, Int, Map<Int, Float>) -> Unit,
        ): Any {
            val listener = PowerManager.OnThermalHeadroomChangedListener {
                    current, forecast, seconds, thresholds ->
                callback(current, forecast, seconds, thresholds)
            }
            powerManager.addThermalHeadroomListener(executor, listener)
            return listener
        }

        fun unregister(powerManager: PowerManager, token: Any) {
            powerManager.removeThermalHeadroomListener(
                token as PowerManager.OnThermalHeadroomChangedListener,
            )
        }
    }
}
```

API 36 的类型被隔离在 `Api36` 中，旧系统不会进入对应分支。使用时我们把 observer（状态观察对象）绑定到明确的生命周期，避免重复注册。示例要求 `callbackExecutor` 为串行控制执行器，`start()`、`stop()` 和 `pollForecast()` 也必须投递到同一队列；整组信号快照与生命周期的一致性由这条队列保证，只给单个字段加 `volatile` 替代不了它。回调中只更新状态并投递轻量事件，画质重建、编码器重配交给业务线程。


`pollForecast()` 在监听期间每次只查一次。查询失败或返回 `NaN` 时，示例会清除预测时间戳并发布不可用状态，旧预测随即作废。调度器要统一管理查询频率，避免多个模块各自轮询。回调和轮询共用 `forecastHeadroom`，比较两次读数时要同时看 `forecastSeconds`。`forecastTimestampMillis` 记录的是应用收到结果的时间；服务那边攒够了多少样本，从这个时间戳里读不出来。

## 从信号映射到工作量档位

信号到手，下一步是把它变成工作量档位。这段函数展示一种避免写死设备 headroom 阈值的映射方式，判断从最严重的档位依次放宽：

```kotlin
enum class WorkloadTier {
    FULL,
    REDUCED,
    MINIMUM,
    SURVIVAL,
}

fun requestedTier(
    signals: ThermalSignals,
    nowElapsedMillis: Long,
    maxForecastAgeMillis: Long,
): WorkloadTier {
    require(maxForecastAgeMillis > 0L)
    val moderateThreshold =
        signals.thresholds[PowerManager.THERMAL_STATUS_MODERATE]
    val severeThreshold =
        signals.thresholds[PowerManager.THERMAL_STATUS_SEVERE] ?: 1.0f
    val forecast = signals.forecastHeadroom
    val forecastTimestamp = signals.forecastTimestampMillis
    val forecastValid = forecast.isFinite() && forecast >= 0f &&
        forecastTimestamp > 0L && nowElapsedMillis >= forecastTimestamp &&
        nowElapsedMillis - forecastTimestamp <= maxForecastAgeMillis

    return when {
        signals.status >= PowerManager.THERMAL_STATUS_CRITICAL ->
            WorkloadTier.SURVIVAL

        signals.status >= PowerManager.THERMAL_STATUS_SEVERE ||
            (forecastValid && forecast >= severeThreshold) ->
            WorkloadTier.MINIMUM

        signals.status >= PowerManager.THERMAL_STATUS_MODERATE ||
            (
                forecastValid &&
                    moderateThreshold != null &&
                    forecast >= moderateThreshold
                ) ->
            WorkloadTier.REDUCED

        else -> WorkloadTier.FULL
    }
}
```

调用方传入当前 `SystemClock.elapsedRealtime()`，再按轮询节奏和业务风险设置 `maxForecastAgeMillis`。预测过期或不可用时，`requestedTier()` 只看热状态。假设之前是预测值越过 `SEVERE` 阈值触发了降载，热状态仍是 `NONE`，下一次轮询又返回 `NaN`，函数就会给出 `FULL`。这时直接恢复画质，就把丢失预测当成了设备降温。

我们把目标档位和当前档位分开管理。热压力升高时可以快速降载；恢复时，等新的有效读数低于退出阈值并维持一段时间，再逐级增加工作量。API 29 或持续拿不到 headroom 的设备，可以改看热状态是否回落并稳定在较低档位。进入与退出阈值之间的余量（margin）和冷却驻留时间都要通过产品实验来定。

<!-- gracker-diagram: a282-07-tier-hysteresis-and-cooldown -->
![降载可快速，恢复必须有退出余量与冷却驻留](../../assets/diagrams/ch25/a282-07-tier-hysteresis-and-cooldown.png)

图：映射函数只给目标；恢复有状态、滞回和驻留要求，避免未知预测或短暂回落触发质量振荡。

每个档位对应一组不可拆分的配置，所有相关模块在同一次状态切换中采用同一档位，避免渲染已经降载、相机或推理仍维持高负载的错位：

| 子系统 | `REDUCED` | `MINIMUM` / `SURVIVAL` |
|---|---|---|
| 渲染 | 减少后处理、阴影、粒子或内部渲染分辨率 | 降低目标 FPS，保留交互和 UI 可读性 |
| 相机 / 视频 | 降低分析帧率、可选滤镜与预览成本 | 选择较低但受支持的编码规格，保证媒体时间戳连续 |
| 端侧机器学习（ML） | 减少并发、批量大小（batch）、候选数或模型档位 | 暂停非用户触发推理，保留必要请求 |
| 网络 / 预取 | 延后预取和遥测批次 | 停止非紧急传输，避免反复唤醒 modem |
| 后台任务 | 延迟索引、压缩、清理 | 保存检查点，等待调度条件恢复 |

实时处理管线还需要主动丢弃过期输入。热限制把处理速度压低后，相机帧、渲染命令或推理请求若继续无限排队，端到端延迟会一路上升，这时减少工作量也来不及降低当前功耗。


## CPU、GPU 与应用性能的取证

信号驱动策略，性能退化则要另行取证：热状态升高可能伴随 CPU/GPU 限制，但系统具体采取了哪项动作，热状态本身给不出答案。CPU 主线程变慢、GPU 帧延长、充电速度下降、屏幕亮度变化，每一项都要分别取证。

### 把热限制与卡顿连成因果链

“设备发热”和“界面卡顿”同时出现，只能建立相关性。要确认热节流导致性能退化，我们至少要按时间顺序取到下面这些佐证：

1. 固定场景输入后，目标进程或相关系统组件形成持续负载；
2. 热状态、headroom、temperature trip（温度跨过配置阈值）或冷却档位发生可重复变化；
3. CPU/GPU 频率上限、可用容量或完成时间显示资源受到约束；
4. 工作量保持稳定时，线程执行时间、Runnable（可运行但等待 CPU 调度）等待时长、GPU 完成时间或帧时间随后恶化；
5. 设备降温，或主动降低单一负载变量后，限制与性能退化按预测回落。

对照一下缺了哪一环：缺了第 2、3 项，观测到的 CPU/GPU 低频可能只是 DVFS 应对普通负载变化的常规选择；要排除业务负载本身的变化，需要稳定的工作量与对照组。缺了回落过程，还要检查省电模式、刷新率切换、后台争用和厂商短时提频（boost）策略。

用 Perfetto 排查时，我们先把 `ThermalManagerService.status`、应用帧、RenderThread、调度记录和 GPU fence 放到同一时间轴上。如果设备内核提供相应的 ftrace 事件，再对照 `thermal/thermal_temperature`、`thermal/cdev_update` 和 `power/cpu_frequency_limits`，看温度、冷却目标档位和 CPU 频率上限分别在什么时候变化。

[FrameTimeline（Android 帧时间线）](https://perfetto.dev/docs/data-sources/frametimeline) 从 Android 12 起可用。Android 10、11 上，或跟踪里没有对应的 SurfaceView 帧时，改用应用自己的帧时间戳和可用的渲染、调度记录对齐。

<!-- gracker-diagram: a282-09-thermal-causality-evidence-tracks -->
![热、资源限制、性能退化与降载回落要按时间对齐](../../assets/diagrams/ch25/a282-09-thermal-causality-evidence-tracks.png)

图：频率低本身证明不了热限制；CPU/GPU工作量、上限变化、完成时间和回落要对齐了看。

时间尺度也要分开：单帧和输入反馈用短时跟踪，数分钟温升用持续跟踪或周期快照；屏幕熄灭后的 WakeLock、后台 Job 与网络重试，则回到 [25.1 功耗诊断与 OEM 后台限制](01-power-diagnosis-oem-background.md) 的 Batterystats（系统电量统计）窗口。三类结果靠同一设备、系统构建版本（build）、场景和时间戳关联。Android 10 起，配有相应测量硬件的设备还可以采集 [power rail（供电轨）能量数据](https://perfetto.dev/docs/data-sources/battery-counters)，但单个 Java 方法各占多少能耗，从这里分摊不出来。

### CPU 受限

CPU 频率或可用核心预算降低后，常见的表现包括：

- 主线程执行相同 slice 的 wall time 增长；
- Binder 回调、解码和业务工作线程更难在 deadline 前完成；
- 线程处于 Runnable 状态的等待时间增长，同时 CPU 持续繁忙；
- GC、JIT、序列化等原本勉强能放进帧预算的工作开始超时。

证明热限制的因果关系时，我们把 `ThermalManagerService.status`、`thermal zone`（内核热区域，即温度源及其阈值和关联冷却设备的内核抽象）、冷却档位、CPU 频率上限、调度器与应用执行片段放到同一时间轴上。

### GPU 受限

FrameTimeline 里的 `AppDeadlineMissed` 表示应用帧超时。帧结束时间取提交时间和 GPU 完成时间中较晚的一个，光看这个标记分不出哪边慢。`SurfaceFlingerGpuDeadlineMissed` 指的是 SurfaceFlinger 的 GPU 合成超时，单凭它判断不了应用渲染是否受限。

如果相同负载下 GPU fence 完成得更晚，再对照 GPU devfreq 或厂商固件的限制记录。可以先减少像素量和渲染 pass（一次完整的渲染处理阶段），观察 GPU 完成时间是否回落，再评估目标 FPS。仅凭 `SEVERE` 推断 GPU 已降到某个频点，依据不足。

### 充电与其他缓解动作

Thermal HAL 指南要求设备把会限制性能的电池功率约束也报告为限制等级；厂商还可能限制充电、显示、相机、modem 或其他热源。公开热状态没有具体缓解原因字段，所以关心充电场景的应用要额外记录是否接电，并在实验中分开充电与电池供电样本。


## Thermal API、ADPF 与 Game Mode 的分工

前面的热状态和 headroom 都属于 Thermal API，它是 ADPF（Android Dynamic Performance Framework，Android 动态性能框架）收拢的协作接口之一，同组的还有 Performance Hint、Game Mode 和容量余量。它们各提供一组不同维度的信号或意图，都不会替代系统的热安全限制。

### Performance Hint Session

API 31 起，[`PerformanceHintManager.Session`](https://developer.android.com/reference/android/os/PerformanceHintManager.Session) 把一组长期协作的线程当作一个工作单元。调用 `createHintSession()` 时，传入本进程非空的线程 ID 列表和大于 0 的初始目标时长。设备不支持或线程不属于应用时，可能拿不到会话。会话本身不提供 thermal headroom 或 CPU/GPU capacity headroom，这两类值分别向 `PowerManager` 和 `SystemHealthManager` 查询。

游戏降低目标 FPS 后，我们先看这组线程每帧的工作预算有没有变。预算变了，再用 `updateTargetWorkDuration()` 更新目标时长。`reportActualWorkDuration(long)` 上报的是上一周期的实际耗时。两者都用纳秒表示时长，帧截止时刻是时间点，不在传参之列。调用 `close()` 后不要再使用这个会话。

API 36 的 CPU/GPU capacity headroom（容量余量）位于 [`SystemHealthManager`](https://developer.android.com/reference/android/os/health/SystemHealthManager)：

- 使用默认参数时调用 `getCpuHeadroom(null)` 和 `getGpuHeadroom(null)`。有效值为 0 到 100，0 表示没有更多可分配容量。暂时无数据时可能返回 `NaN`，设备不支持时抛出 `UnsupportedOperationException`。
- 自定义参数无效时可能抛出 `IllegalArgumentException`。查询 CPU 时，线程 ID 不属于同一进程可能触发 `SecurityException`，线程的 CPU 亲和性设置不一致可能触发 `IllegalStateException`。
- thermal headroom 的数值方向与容量余量相反：数值越高，热压力越大。容量余量只反映近期的可用容量；低值也可能来自高负载或调度限制，归因时要把这些因素一起考虑。
- 有效查询至少发起一次同步 Binder 调用，可能超过 1 毫秒。部分设备在首次查询或更换参数后还要初始化采集，耗时可能更长。避开渲染等关键线程，分别按 `getCpuHeadroomMinIntervalMillis()` 和 `getGpuHeadroomMinIntervalMillis()` 返回的最小间隔查询。查得更快可能只拿到缓存值。

我们用热状态与 thermal headroom 判断要不要降载，再参考 CPU/GPU 容量余量决定先减哪边的工作。Performance Hint Session 继续上报剩余工作的目标时长和实际耗时。

### Game Mode

[Game Mode](https://developer.android.com/games/optimize/adpf/gamemode/about-API-and-interventions) 从 Android 12（API 31）的部分设备开始提供。游戏在 `onResume()` 中重新读取 [`GameManager.getGameMode()`](https://developer.android.com/reference/android/app/GameManager)。先检查服务是否为 `null`：Android 15 之后，部分不支持这项功能的设备（如部分手表）可能不提供 `GameManager`。拿不到服务或返回 `GAME_MODE_UNSUPPORTED` 时，沿用游戏自己的默认策略。

常见模式有 `STANDARD`（标准）、`PERFORMANCE`（性能优先）和 `BATTERY`（续航优先）。Android 14（API 34）增加了 `GAME_MODE_CUSTOM`，由平台按用户配置处理；游戏在 XML 中声明自行接管的模式时，这个模式除外。`targetSdkVersion` 不高于 33 的游戏在自定义模式下读到的是 `GAME_MODE_STANDARD`。

`BATTERY` 是针对这款游戏的偏好，与系统省电模式分开。游戏声明自行支持某个性能或续航模式时，由游戏按该模式调整画质和帧率。即使游戏没接入 API，只要有相应配置且游戏未退出干预，系统也可能应用 [OEM 干预](https://developer.android.com/games/optimize/adpf/gamemode/gamemode-interventions)，例如缩小渲染缓冲区，或从 Android 13 起限制帧率。性能优先模式同样受热限制约束。

跨设备对比时，记录当前模式、游戏声明和生效的干预项，避免把模式限帧误判为热节流。Android 12 的子进程可能没能正确缩放，测试缓冲区缩放时还要检查 Toast 和弹窗。官方建议缩放比例不低于 70%。

### Sustained Performance Mode

API 24 起，先调用 `PowerManager.isSustainedPerformanceModeSupported()` 检查设备支持情况，再通过 `Window.setSustainedPerformanceMode(true)` 请求持续性能模式。厂商可以限制 CPU/GPU 峰值频率来换取稳定的长时表现，但平台没有要求必须限频，也不保证固定频率或固定 FPS。应用仍要自己调整工作量。

[Fixed Performance Mode（固定性能模式）](https://developer.android.com/games/optimize/adpf/fixed-performance-mode) 从 API 30 起用于基准测试。它限制 CPU/GPU 的频率范围，不保证峰值性能，也不固定选核。设备仍可能过热，热策略照常生效。测试前先让设备冷却，测试中记录热状态，多次运行时只比较使用相同核心的样本。


## 与后台调度、Doze 和 App Standby（按应用活跃度限制后台任务）的关系

热状态还会向后台调度传导：[`ThermalStatusRestriction`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/apex/jobscheduler/service/java/com/android/server/job/restrictions/ThermalStatusRestriction.java) 监听 PowerManager 热状态，并随限制等级提高而收缩 JobScheduler 的可运行范围。这条规则用到几个 Job 术语，先交代含义：

- priority 是 Job 的有效优先级，bias 是系统根据应用当前重要性给出的调度权重，TOP_APP 表示应用正与用户交互；
- user-initiated job 是用户明确发起的数据传输任务，expedited job 是需要尽快执行但仍受系统配额控制的加急任务；
- overtime 表示 Job 这次执行已超过正常运行时段。

`isJobRestricted()` 先检查 `bias >= BIAS_TOP_APP`，满足条件就不受这条热限制。其余 Job 再按热状态判断：

- `LIGHT`：`bias >= BIAS_FOREGROUND_SERVICE` 的 Job 放行。其余 Job 中，`MIN` 优先级一律受限，`LOW` 只有正在运行且未进入 overtime 才能继续；
- `MODERATE`：放行 user-initiated job。expedited job 只能是首次尝试，已经运行的还须未进入 overtime。普通 `HIGH` 优先级的 Job 只有正在运行且未进入 overtime 才能继续；
- `SEVERE` 及以上：全部受限。

<!-- gracker-diagram: a282-12-job-thermal-restriction-branches -->
![Job热限制先看TOP_APP，再按热等级和bias分支](../../assets/diagrams/ch25/a282-12-job-thermal-restriction-branches.png)

图：MODERATE 下 expedited 未运行也可首次启动；已经运行则还须未进 overtime，普通 HIGH 不能新启动。

要查 Job 为什么停了，API 31 起可以在 `onStopJob()` 中记录 [`JobParameters.getStopReason()`](https://developer.android.com/reference/android/app/job/JobParameters#getStopReason())。要查为什么还没运行，API 36 起可以用 [`JobScheduler.getPendingJobReasons(jobId)`](https://developer.android.com/reference/android/app/job/JobScheduler#getPendingJobReasons(int)) 查看可能的原因。

`ThermalStatusRestriction` 只有在功能标志和兼容开关同时生效时才选用热限制专用原因，否则返回通用的设备状态原因。所以我们拿到 `DEVICE_STATE` 时，热限制只是可能的来源之一。原因码用于诊断，任务停止时仍要能保存进度、幂等重试。

Doze（设备空闲节电）、App Standby、Battery Saver（系统省电模式）和热限制规则是各自独立的状态机。设备可以同时处于多种限制状态，平台没有面向应用的“叠加系数”。排查延迟任务时，我们把执行/停止原因、设备空闲状态、App Standby bucket（应用待机分桶）、充电状态和热状态放在一起看。


## 线上监控

### 记录状态持续时间

线上监控从记录做起，每次热状态变化建议记下：

- `elapsedRealtime` 单调时钟时间戳、旧状态、新状态；
- 当前业务场景和工作量档位；
- 是否插电、屏幕状态、刷新率、网络类型；
- 目标 FPS / 实际 FPS、FrameTimeline 卡顿帧（jank）、编码或推理延迟；
- 设备型号、系统构建版本、应用版本和实验组。

`elapsedRealtime` 在同次开机内单调递增并计入深度睡眠，不受用户改时间或网络校时影响，适合计算状态持续时间；跨重启的样本要另行切分。回调日志要做去重，只记录转换和区间持续时间。headroom 适合按区间统计或抽样，不适合高频逐点上传。恢复阶段也要记录，这样才能发现策略在 LIGHT 与 MODERATE 之间反复切换。

我们在线上看板里按热状态和工作量档位拆分统计。把所有状态混在一起，热机样本会拉高尾延迟，冷机与热机的不同退化模式就看不清了。


### 有用的指标

下表用到的几个指标名先统一含义：

- P50/P95：第 50 和第 95 百分位，用于观察典型值与慢尾；
- GPU deadline miss：GPU 未能在帧截止时间前完成；
- dropped frame：视频丢帧；
- audio underrun：音频缓冲区来不及供数造成的断续；
- stop/pending reason：后台任务停止或等待执行的系统原因；
- tier：工作量档位。

| 目标 | 指标 |
|---|---|
| 热稳定性 | 到 LIGHT/MODERATE/SEVERE 的时间、各状态持续时间、恢复时间 |
| 渲染 | P50/P95 帧时间、卡顿帧、GPU 错过截止时间、实际 FPS |
| 媒体 | 视频丢帧、编码耗时、码率、音频缓冲区欠载 |
| ML | 单次推理延迟、队列长度、超时、模型档位 |
| 后台工作 | 热限制导致的停止/等待原因、检查点、恢复耗时 |
| 策略质量 | 工作量档位切换次数、每档驻留时间、质量指标和用户中断率 |

告警阈值应来自同设备族、同场景的基线。不同机型的散热结构和 OEM 阈值不同，直接比较原始 headroom 或“到 SEVERE 的分钟数”容易误判。

## 本地测试与 Perfetto

本地验证时，我们用这几条命令读取服务状态、查询 10 秒 headroom，并模拟 Framework 热状态回调：

```bash
adb shell dumpsys thermalservice
adb shell cmd thermalservice headroom 10
adb shell cmd thermalservice override-status 3
adb shell cmd thermalservice reset
```

`override-status 3` 锁定的是 Framework 的全局热状态。它能让应用走到 `SEVERE` 对应的 UI 和降载分支，但不会给传感器升温、改写 headroom 或直接压低 CPU/GPU 频率。测试结束后执行 `reset`，即使中途失败也要恢复。`reset` 会解除锁定，按缓存的 SKIN 等级重新计算全局状态，不保证回到 `NONE`。

`cmd thermalservice` 只接受 shell 或 root 调用。用 `dumpsys thermalservice` 检查 `IsStatusOverride` 是否已恢复为 `false`，再看 `Thermal Status` 和 `HAL Ready`。有相应权限且 HAL 就绪时，还能查看温度、冷却设备和阈值。HAL 上报的温度可以是厂商模型的输出，未必等于实测摄氏温度。字段随构建而异，脚本也不要依赖固定的冷却设备编号或名称。

热状态变化时，Framework 会写入 `ThermalManagerService.status` 这个 trace counter（跟踪计数器）。这段 Perfetto SQL 用于取出该计数器轨道：

```sql
SELECT
  c.ts / 1e9 AS time_s,
  CAST(c.value AS INT) AS thermal_status
FROM counter c
JOIN counter_track t ON c.track_id = t.id
WHERE t.name = 'ThermalManagerService.status'
ORDER BY c.ts;
```

查询为空时，先确认启用了 `power` atrace 类别，再看采集期间全局热状态有没有切换。`setStatusLocked()` 只在新旧状态不同时写计数器。设备如果从采集开始到结束一直处于 `SEVERE`，这段时间也可能一条记录都没有。采集开始时用 `dumpsys thermalservice` 或应用日志记下初始状态，再对照 `counter_track` 中的轨道、冷却档位、频率上限和帧时间。

可复现实验至少固定这些条件：

1. 设备、system/vendor 镜像的构建版本，以及应用的 `release`（发布）或 `profileable`（允许受控性能分析）构建；
2. 环境温度、气流、保护壳、手持或支架状态；
3. 屏幕亮度、刷新率、充电与网络条件；
4. 输入脚本、运行时长和任务量；
5. 冷启动温度范围与轮次间冷却条件；
6. 多轮样本及 P50/P95、状态转换时间和稳态吞吐。

回到最初的问题：性能限制是不是热造成的？单看温度曲线，链条还缺一环；单看频率下降，普通 DVFS、设备空闲、省电模式、Power HAL 或其他 QoS 请求也都解释得通。热状态、冷却/频率动作与性能退化在时间上对齐，因果判断才站得住。

## OEM 差异如何处理

AOSP 定义 HAL、限制等级和公开 API，但 Qualcomm、MediaTek、Samsung 或某家整机厂采用哪个常驻进程、阈值表、豁免列表或频率策略，不在规定之列。用厂商名称制作固定的“激进/保守”表格，可移植性有限。

同一 SoC 在不同机身、散热材料、传感器位置、电池和充电方案中的表现也不同。我们做跨设备策略时依赖热状态与 OEM 阈值映射表，做设备专项优化时则保留系统构建指纹、性能跟踪和实验报告。

测试覆盖范围建议包括：

- 冷环境、常温和高环境温度；
- 充电、电池供电、Wi-Fi 与蜂窝；
- 高亮屏幕、相机、导航、视频通话、游戏和端侧推理；
- 横屏/竖屏、手持/支架、保护壳；
- 短时突发负载（burst）与长时间持续负载（sustained workload）；
- 热状态、thermal headroom、capacity headroom、频率、功耗和业务质量。

有些设备的热状态一直停在 `NONE`，headroom、频率与性能却在变化。先核对 `dumpsys thermalservice` 中的覆盖状态和 SKIN 等级，再把冷却档位、频率上限和帧时间对齐。多传感器的阈值差异、设备缺少有效上报或普通 DVFS 调频都可能影响判断。排查后我们仍解释不了的差异，按机型和构建版本记录：单凭 `NONE` 还排除不了热限制，厂商实现是否有误也还下不了结论。

sysfs 是内核向用户空间暴露设备状态的虚拟文件系统。私有节点随内核和厂商实现变化，应用不要把它当作跨设备接口。

## 常见错误

### 把 `ThermalManager` 当作 Java API

Java 入口是 `PowerManager`。原生侧要走 NDK 的 `AThermalManager` 句柄与 `AThermal_*` 函数，两边命名不同。

### 把 Thermal HAL 写成 Power HAL

温度、限制等级、阈值与冷却设备来自 `android.hardware.thermal.IThermal`。CPU/GPU capacity headroom 和 Performance Hint Session 属于 Power HAL/Performance Hint 路径。

### 用热状态反推固定频率

限制等级描述整机热缓解程度，厂商可以采用多种动作。要确认 CPU/GPU 频率限制，仍需冷却档位、频率/QoS 与 Perfetto 跟踪。

### 用一套热余量数字覆盖所有设备

1 只固定表示 `SEVERE` 归一化位置。其他热状态使用 OEM 阈值映射表；没有映射表时，以热状态和受控设备实验制定策略。

### 在每帧查询 thermal headroom

headroom 跟踪缓慢变化的表面温度信号，高频调用会增加开销并可能返回 `NaN`。热状态使用回调，预测查询由统一的低频调度器发起。

### 到 `SEVERE` 后只降低频率目标，不清理队列

积压的帧、相机输入、编码任务或推理请求仍会消耗资源。降载要同步限制生产速率、丢弃过期输入并保存后台任务检查点。

### 在恢复回调中立即全量提质

温度有惯性，系统解除部分限制后重新加满工作会快速回到高档。恢复策略需要滞回（进入与退出采用不同阈值）、驻留时间和逐级增加工作量。

### 假设有公开的热缓解动作列表

普通应用只能读取热状态和 headroom。原始温度、冷却设备和详细动作属于特权接口或系统诊断信息。

## 版本演进

| 平台 | 与应用热治理有关的变化 |
|---|---|
| Android 10（API 29） | `getCurrentThermalStatus()` 与热状态监听器；Framework Thermal Service 与 HIDL Thermal HAL 2.0 |
| Android 11（API 30） | Java `getThermalHeadroom(0..60)`；NDK `AThermalManager`、当前热状态及其监听器可供原生引擎使用 |
| Android 12（API 31） | NDK `AThermal_getThermalHeadroom(0..60)` 可供原生引擎使用 |
| Android 14（API 34） | Thermal HAL 从 HIDL 迁移到稳定 AIDL |
| Android 15（API 35） | `getThermalHeadroomThresholds()` |
| Android 16（API 36） | headroom 监听器；`SystemHealthManager` CPU/GPU capacity headroom |
| Android 17（API 37） | Framework 服务路径位于 `server/power/thermal/`；Thermal AIDL 冻结版本仍为 v1—v3 |

## 全文小结

热治理的目标是在设备进入热平衡后保住可持续体验，冷机峰值不构成验收标准。我们以热状态判断当前限制等级，以 headroom 观察趋势，再通过带滞回和驻留时间的状态机同步降低渲染、媒体、推理、网络和后台工作；频率、冷却档位与性能时间线则用来证明退化是否由热限制造成。所有阈值和恢复策略都必须按设备族与业务场景验证。

## 延伸阅读与源码锚点

- [5.2 DVFS、Thermal 与 Android 功耗管理](../../part1-fundamentals/ch05-cpu-power/02-dvfs-thermal-android-power.md)：调节器、冷却设备、Thermal HAL、Framework 热状态/headroom 与 Perfetto。
- [5.4 ADPF 自适应性能框架](../../part1-fundamentals/ch05-cpu-power/04-adpf.md)：Performance Hint Session、Game Mode 与 capacity headroom。
- [25.1 功耗诊断与 OEM 后台限制](01-power-diagnosis-oem-background.md)：功耗与性能实验方法，以及 BatteryUsageStats、PowerMonitor 与 UID 归因范围。
- [25.7 应用层 CPU 优化实战指南](07-application-cpu-optimization.md)：持续 CPU 异常、excessive CPU 终止与线上治理。

源码位置：

- [`PowerManager.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerManager.java)：热状态、headroom、阈值与监听器。
- [`ThermalManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/power/thermal/ThermalManagerService.java)：HAL 连接、表面温度聚合、预测、shell 与跟踪计数器。
- [`IThermalService.aidl`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/IThermalService.aidl)：Framework Binder 接口。
- [`IThermal.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/thermal/aidl/android/hardware/thermal/IThermal.aidl)：Android 17 Thermal HAL。
- [`ThrottlingSeverity.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/thermal/aidl/android/hardware/thermal/ThrottlingSeverity.aidl)：NONE 到 SHUTDOWN 的 HAL 枚举。
- [`CoolingDevice.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/thermal/aidl/android/hardware/thermal/CoolingDevice.aidl)：冷却档位与功率字段。
- [AOSP Thermal mitigation](https://source.android.com/docs/core/power/thermal-mitigation)：HAL、Framework 与应用热状态指南。
