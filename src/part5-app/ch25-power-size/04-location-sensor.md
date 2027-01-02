---
title: 定位与传感器功耗优化
chapter: '25.4'
section: '25.4'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2027-01-02'
last_source_verified_at: '2027-01-02'
last_verified_against: Android Developers and Google Play services API references checked 2027-01-02; AOSP android-17.0.0_r1 location, sensors, FGS, Wi-Fi RTT, Bluetooth and power statistics; Kotlin snippets compiled against play-services-location 21.4.0
confidence: high
consolidated_from:
- src/part5-app/ch25-power-size/22-location-services-performance.md
sources:
- type: official
  path: https://developer.android.com/develop/sensors-and-location/location/battery
- type: official
  path: https://developer.android.com/develop/sensors-and-location/location/battery/optimize
- type: official
  path: https://developer.android.com/develop/sensors-and-location/location/battery/scenarios
- type: official
  path: https://developer.android.com/about/versions/oreo/background-location-limits
- type: official
  path: https://developer.android.com/develop/sensors-and-location/location/geofencing
- type: official
  path: https://developers.google.com/android/reference/com/google/android/gms/location/LocationRequest
- type: official
  path: https://developers.google.com/android/reference/com/google/android/gms/location/LocationRequest.Builder
- type: official
  path: https://developers.google.com/android/reference/com/google/android/gms/location/FusedLocationProviderClient
- type: official
  path: https://developers.google.com/android/reference/com/google/android/gms/location/CurrentLocationRequest.Builder
- type: official
  path: https://developers.google.com/android/reference/com/google/android/gms/location/GeofencingClient
- type: official
  path: https://developers.google.com/android/reference/com/google/android/gms/location/Priority
- type: official
  path: https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview
- type: official
  path: https://developer.android.com/reference/android/hardware/SensorManager
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/service-types
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- type: official
  path: https://developer.android.com/develop/sensors-and-location/location/permissions/runtime
- type: official
  path: https://developer.android.com/about/versions/16/behavior-changes-16
- type: official
  path: https://developer.android.com/reference/android/location/GnssMeasurementRequest.Builder
- type: official
  path: https://developer.android.com/reference/android/location/LocationManager
- type: official
  path: https://developer.android.com/develop/connectivity/wifi/wifi-rtt
- type: official
  path: https://developer.android.com/reference/android/net/wifi/rtt/WifiRttManager
- type: official
  path: https://developer.android.com/reference/android/net/wifi/rtt/RangingResult
- type: official
  path: https://developer.android.com/develop/connectivity/bluetooth/ble/background
- type: official
  path: https://developer.android.com/reference/android/bluetooth/le/BluetoothLeScanner
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/android-17.0.0_r1/android/app/src/com/android/bluetooth/le_scan/ScanManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/android-17.0.0_r1/android/app/src/com/android/bluetooth/le_scan/ScanThrottler.kt
- type: aosp
  path: https://source.android.com/docs/core/interaction/sensors/batching
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/sensorservice/SensorDevice.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/location/gnss/GnssMetrics.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/powerstats/PowerStatsService.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Wifi/+/android-17.0.0_r1/service/java/com/android/server/wifi/rtt/RttServiceImpl.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Wifi/+/android-17.0.0_r1/framework/java/android/net/wifi/rtt/RangingResult.java
- type: clippings-structure-ref
  path: Clippings/Android 性能优化 - 如何才能做好 Android 性能优化？.md
tags:
- location
- fused-location
- geofencing
- sensor-batching
- power
related_chapters:
- '25.1'
- '25.2'
- '11.2'
last_draft_polish_at: '2026-08-15T14:39:53+08:00'
last_review_finalize_at: '2027-01-02T14:26:03+08:00'
last_idle_audit_at: '2026-11-16T22:44:00+08:00'
last_rework_at: '2027-01-02T13:37:15+08:00'
---

# 定位与传感器功耗优化

应用收到的位置回调少了，设备就省电了吗？也可能只是把原来逐个送来的点攒成了一批。我们先从业务需要的精度、新鲜度和持续时间推导请求参数，再对照系统记录，看少的是采样、处理器唤醒，还是应用收到数据后的工作。

## 功耗边界

做定位与传感器的功耗评审时，我们先把耗电拆到具体的硬件活动和数据流上。定位请求可能启用 GNSS（全球卫星导航系统）、Wi-Fi 扫描、蜂窝测位和传感器融合；传感器监听又牵出采样、FIFO（先进先出缓冲区）交付、应用处理器唤醒和后续计算。所以评审要从 API 名称往下追，顺着数据走一遍：它从哪里产生、多久产生一次、何时交付，应用收到后又做了多少 CPU（中央处理器）、存储和网络工作。

顺着这条数据流看请求参数：定位与传感器 API 表达的大多是期望条件或上限。实际的到达周期则要看其他客户端请求、权限精度、设备硬件、传感器 HAL（硬件抽象层）、待机状态和省电策略，这些都会改变结果。我们先把业务可接受的精度、新鲜度、交付延迟、持续时间和退出条件定义清楚，再从一次性定位、连续 FLP（融合位置提供器）、Geofencing（地理围栏）、被动定位或传感器批处理里选合适的形态。诊断工具见 §25.1，后台限制见 §25.2。

## 定位精度与功耗的权衡

Android 定位功耗指南把影响功耗的因素分为精度、计算频率和交付延迟。高精度请求更可能用上 GNSS；缩短计算间隔通常会增加定位工作；要求每个点算完就交付，应用就可能更频繁地被唤醒。`setMinUpdateDistanceMeters()` 可以过滤位移不足的更新，但少收几个点，不能据此推断设备少做了几次定位。

| 业务场景 | 推荐接口 | 数据契约 | 退出条件 |
|------|------|------|------|
| 天气、城市级内容 | `getLastLocation()`，缓存过旧或为空时再用 `getCurrentLocation()` | 接受粗略位置；显式校验位置年龄 | 一次结果返回或取消令牌触发 |
| 地图选点 | 短时 `PRIORITY_BALANCED_POWER_ACCURACY` 或确有需要时使用 `PRIORITY_HIGH_ACCURACY` | 页面可见；精度与刷新率跟随交互 | 页面不可见、选择完成或超时 |
| 导航、用户主动共享轨迹 | 高精度 FLP + location 类型前台服务（FGS） | 用户持续可见；需要连续更新 | 用户停止、会话结束或服务退出 |
| 到达区域后提醒 | Geofencing | 接受分钟级响应与位置误差 | 围栏过期、功能关闭或区域集合替换 |
| 借用系统已有位置 | `PRIORITY_PASSIVE` | 不保证有结果，也不保证新鲜 | 业务窗口结束 |
| 姿态或运动趋势 | 最低可用采样率 + 批处理 | 按事件时间处理，允许批量到达 | 生命周期结束或前台服务停止 |

`getLastLocation()` 只查缓存，结果可能为空，也可能过时。同一台设备、同一次开机内，用 `SystemClock.elapsedRealtimeNanos() - location.elapsedRealtimeNanos` 就能算出位置已有多少纳秒。这个时钟在深度睡眠期间也会继续走。墙钟可能因用户改时间或系统校时而跳变，切换时区只改变本地时间的显示。

只需要一个点时，也可以直接调用 `getCurrentLocation(request, cancellationToken)`。用 `CurrentLocationRequest.Builder.setMaxUpdateAgeMillis()` 指定能接受多旧的缓存，设为 `0` 才排除历史位置。即使重新计算也要花时间，收到结果后仍可按业务时限检查。超时可能返回 `null`，后台调用更容易拿不到结果。页面退出时取消请求，别反复轮询缓存。

<!-- gracker-diagram: a277-01-location-shape-by-freshness -->
![按精度、新鲜度与持续时间选择位置形态](../../assets/diagrams/ch25/a277-01-location-shape-by-freshness.png)

图：位置年龄按同次开机的单调时钟计算，不能把重启前保存的时间戳直接拿来相减。

## Fused Location Provider（FLP，融合位置提供器） 最佳实践

下面的 Kotlin 片段使用 Google Play services 的 `play-services-location`，设备上要先确认服务可用。这里的 `LocationRequest` 来自 `com.google.android.gms.location`，用 `Builder` 构造，旧的 `LocationRequest.create()` 和直接修改请求的 setter 已弃用。FLP 负责选择、融合定位来源。应用指定优先级、更新间隔、位移、交付延迟、精度档位和持续时间，实际更新仍可能比预期快或慢。只有粗略位置权限时，结果还会被模糊化，更新也可能被限频。

连续定位请求要有两层停止条件：

- 正常路径由页面、导航会话或用户开关调用 `removeLocationUpdates()`。
- 异常路径由 `setDurationMillis()` 或 `setMaxUpdates()` 限制请求寿命。

以用户可见的连续追踪为例，下面的 `require` 是示例给业务参数设的限制。FLP 允许把间隔设为 `0`，含义是尽可能快地更新；把持续时间设为 `Long.MAX_VALUE` 则表示请求永不过期。这里要限制频率和会话时长，所以都排除了。时长到期后，FLP 不再交付新位置，随后会移除请求。

```kotlin
fun buildVisibleTrackingRequest(
    intervalMillis: Long,
    minUpdateIntervalMillis: Long,
    minDistanceMeters: Float,
    durationMillis: Long,
): LocationRequest {
    require(intervalMillis > 0)
    require(minUpdateIntervalMillis in 1L..intervalMillis)
    require(minDistanceMeters >= 0f)
    require(durationMillis in 1L until Long.MAX_VALUE)

    return LocationRequest.Builder(
        Priority.PRIORITY_HIGH_ACCURACY,
        intervalMillis,
    )
        .setGranularity(Granularity.GRANULARITY_PERMISSION_LEVEL)
        .setMinUpdateIntervalMillis(minUpdateIntervalMillis)
        .setMinUpdateDistanceMeters(minDistanceMeters)
        .setDurationMillis(durationMillis)
        .build()
}
```

`GRANULARITY_PERMISSION_LEVEL` 让请求遵守当前授权精度。`minUpdateIntervalMillis` 限制相邻位置更新的最小间隔，FLP 允许少量时间抖动。`intervalMillis` 控制期望更新间隔，不决定首个位置多久能到。要限制首个历史位置的年龄，用连续请求自己的 `setMaxUpdateAgeMillis()`。如果 `PRIORITY_BALANCED_POWER_ACCURACY` 已能满足需求，就不必一直用高精度。

下面假定调用方已检查粗略或精确位置权限，持有 `fusedLocationProviderClient` 和同一个 `locationCallback`，在页面可见时注册、离开时注销。两个函数都把 Google Play services 的异步结果 `Task<Void>` 交还给调用方。

```kotlin
@SuppressLint("MissingPermission")
fun startVisibleTracking(request: LocationRequest): Task<Void> {
    return fusedLocationProviderClient.requestLocationUpdates(
        request,
        locationCallback,
        Looper.getMainLooper(),
    )
}

fun stopVisibleTracking(): Task<Void> {
    return fusedLocationProviderClient.removeLocationUpdates(locationCallback)
}
```

主线程回调只做轻量状态更新，轨迹压缩、写库和网络操作移到受控执行器。测试时给返回的任务加 `addOnCompleteListener`，检查 `isSuccessful`，失败时记录异常。页面执行了停止逻辑，只能说明发起了注销，不能代替注销成功的结果。

<!-- gracker-diagram: a277-02-flp-lifetime-and-two-stop-paths -->
![连续FLP同时设置主动停止和请求寿命](../../assets/diagrams/ch25/a277-02-flp-lifetime-and-two-stop-paths.png)

图：确认 `removeLocationUpdates()` 成功后，再检查活动请求和残留回调。

业务允许延迟时，我们还能用 `setMaxUpdateDelayMillis()` 让设备尝试批量交付。最大延迟必须大于零，且至少是请求间隔的两倍，才允许批处理。即使满足这两个条件，设备也可能逐点交付。

`buildBatchedLocationRequest()` 让调用方分别传入期望更新间隔、最长可接受交付延迟和会话时长。能等多久和多久需要一个点，是两个问题。

```kotlin
fun buildBatchedLocationRequest(
    intervalMillis: Long,
    maxUpdateDelayMillis: Long,
    durationMillis: Long,
): LocationRequest {
    require(intervalMillis > 0)
    require(maxUpdateDelayMillis / 2 >= intervalMillis)
    require(durationMillis in 1L until Long.MAX_VALUE)

    return LocationRequest.Builder(
        Priority.PRIORITY_BALANCED_POWER_ACCURACY,
        intervalMillis,
    )
        .setGranularity(Granularity.GRANULARITY_PERMISSION_LEVEL)
        .setMaxUpdateDelayMillis(maxUpdateDelayMillis)
        .setDurationMillis(durationMillis)
        .build()
}
```

同一批里的点按时间排列，后一批却可能带来更早的点。FLP 对这些乱序点可能不检查最小更新间隔和最小位移，被动请求也可能遇到这种情况。我们把定位时间和回调到达时间分开记录，合并批次时在同一设备、同次开机内按 `elapsedRealtimeNanos` 排序、去重。业务如果要求相邻点满足最小间隔或位移，排序后还要再检查。跨设备展示时间可以用 `Location.time`，不要拿它给单机轨迹排序。

<!-- gracker-diagram: a277-03-location-batching-event-time -->
![位置计算时间与批量到达时间分开处理](../../assets/diagrams/ch25/a277-03-location-batching-event-time.png)

图：批处理改变交付时机，连接轨迹和上报都先按事件时间排序去重。

FLP 参数与功耗建议可对照 [`LocationRequest`](https://developers.google.com/android/reference/com/google/android/gms/location/LocationRequest)、[`LocationRequest.Builder`](https://developers.google.com/android/reference/com/google/android/gms/location/LocationRequest.Builder) 和 [Android 定位功耗指南](https://developer.android.com/develop/sensors-and-location/location/battery)。

## Geofencing 与被动定位

Geofencing 适合“设备到了区域再通知应用”这类业务：位置服务统一维护围栏，应用不必为查当前位置周期性唤醒进程。每个应用、每个设备用户最多同时注册 100 个围栏；大量门店场景可以先维护城市或商圈范围，再按用户所在区域替换附近门店集合。

半径与响应时间属于产品正确性的一部分。官方建议典型围栏采用 100 到 150 米的最小半径，以容纳常见 Wi-Fi 定位误差；`setNotificationResponsiveness()` 取 5 分钟或更大更有利于功耗。我们把这些当经验起点，具体数值还要结合室内定位能力、道路速度、误触成本和业务半径来定。Android 8.0 及以上设备在应用处于后台时通常每隔几分钟处理一次围栏事件，把响应时间调小也不构成及时送达的保证。

注册围栏需要 `ACCESS_FINE_LOCATION`；在 Android 10 及以上系统上，目标版本为 29 及以上的应用还需要 `ACCESS_BACKGROUND_LOCATION`。只有粗略位置时，不要把围栏当成已启用。下面只监听 `DWELL`（停留），并要求围栏有明确的过期时间。

```kotlin
fun buildDwellGeofence(
    requestId: String,
    latitude: Double,
    longitude: Double,
    radiusMeters: Float,
    loiteringDelayMillis: Int,
    responsivenessMillis: Int,
    expirationMillis: Long,
): Geofence {
    require(requestId.isNotBlank())
    require(latitude in -90.0..90.0)
    require(longitude in -180.0..180.0)
    require(radiusMeters > 0f)
    require(loiteringDelayMillis >= 0)
    require(responsivenessMillis >= 0)
    require(expirationMillis > 0)

    return Geofence.Builder()
        .setRequestId(requestId)
        .setCircularRegion(latitude, longitude, radiusMeters)
        .setTransitionTypes(Geofence.GEOFENCE_TRANSITION_DWELL)
        .setLoiteringDelay(loiteringDelayMillis)
        .setNotificationResponsiveness(responsivenessMillis)
        .setExpirationDuration(expirationMillis)
        .build()
}
```

`setLoiteringDelay()` 决定在区域内停留多久才算 `DWELL`，能过滤短暂路过；`setNotificationResponsiveness()` 表达的是触发后希望多快收到通知。两段时间要分开看。

用 [`GeofencingClient.addGeofences()`](https://developers.google.com/android/reference/com/google/android/gms/location/GeofencingClient) 注册时，给 `PendingIntent` 指定明确的 `BroadcastReceiver`。围栏要求这份凭据可变，Android 12 起显式设置 `FLAG_MUTABLE`。在 Android 14 及以上系统上，目标版本为 34 及以上的应用默认不能把可变凭据与隐式 Intent 组合使用。注册要检查异步结果，接收器要核对错误码、事件类型和触发列表，再通知用户或安排有限的后台工作，不要直接弹出 Activity。

功能关闭、账号退出或区域变化时，按围栏 ID 或原 `PendingIntent` 移除旧围栏。进程被系统回收和用户强行停止应用要分开测：客户端应用升级、被强行停止或凭据被取消都会使注册失效。设备重启、应用或 Google Play services 数据被清除、收到 `GEOFENCE_NOT_AVAILABLE` 后，也要在条件恢复时按需重新注册。

围栏之外，另一条省电路径是被动定位，走 `PRIORITY_PASSIVE`。这个优先级下，应用接收的是系统为其他客户端生成的位置，省掉了为当前请求单独计算这一步；它仍受位置权限、后台访问限制和进程调度影响，也可能收到批量数据。

`buildPassiveLocationRequest()` 显式设置最小更新间隔和持续时间，避免会话结束后仍长期接收位置。

```kotlin
fun buildPassiveLocationRequest(
    minUpdateIntervalMillis: Long,
    durationMillis: Long,
): LocationRequest {
    require(minUpdateIntervalMillis > 0)
    require(durationMillis in 1L until Long.MAX_VALUE)

    return LocationRequest.Builder(
        Priority.PRIORITY_PASSIVE,
        minUpdateIntervalMillis,
    )
        .setGranularity(Granularity.GRANULARITY_PERMISSION_LEVEL)
        .setMinUpdateIntervalMillis(minUpdateIntervalMillis)
        .setDurationMillis(durationMillis)
        .build()
}
```

把间隔调小也不会触发新的定位。没有其他客户端计算位置时，请求可能一直没有结果，安全告警、导航和完整运动轨迹不能只靠被动定位。收到批量数据后，仍要按事件时间去重，合并写库和上报。

<!-- gracker-diagram: a277-04-geofence-versus-passive -->
![围栏事件与被动位置都不是秒级交付承诺](../../assets/diagrams/ch25/a277-04-geofence-versus-passive.png)

图：功能关闭、退出账号、区域集合变化时移除旧围栏；被动定位不适用于完整导航或安全告警时限。

定位层的公开资料包括 [Geofencing 指南](https://developer.android.com/develop/sensors-and-location/location/geofencing)、[后台定位权限](https://developer.android.com/develop/sensors-and-location/location/permissions/background) 和 [`Priority.PRIORITY_PASSIVE`](https://developers.google.com/android/reference/com/google/android/gms/location/Priority)。下面的 `android-17.0.0_r1` 源码可用于核对平台实现：

- [`LocationManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/location/LocationManagerService.java) 提供系统位置服务入口。
- [`LocationProviderManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/location/provider/LocationProviderManager.java) 管理 provider 的注册、请求和交付。
- [`LocationFudger.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/location/fudger/LocationFudger.java) 处理粗略位置。
- [`LocationRequest.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/location/java/android/location/LocationRequest.java) 定义平台请求参数；它与 Google Play services 的同名类不是同一个类型。

## 传感器批处理与采样率控制

我们估算传感器功耗时，除了传感器本身，还要算上应用处理器唤醒、事件分发和应用计算的开销。设备用到 sensor hub（负责低功耗采集的传感器协处理器）或硬件 FIFO（先进先出硬件缓冲区）时，也要计入它们的功耗。启用批处理后，sensor hub 或 FIFO 可以先暂存事件，攒一批再交付，减少应用处理器从 suspend（系统挂起）状态醒来的次数。批处理改变的是交付时机，应用仍用 `samplingPeriodUs` 指定期望的采样周期。

下图画的是设备支持硬件批处理时的一条路径。事件可以先在 sensor hub 或硬件 FIFO 里暂存，再经 HAL 交给 `SensorService`，由它管理连接、检查权限、调整速率和分发事件。

<!-- gracker-diagram: a277-05-sensor-hardware-to-app -->
![传感器采样、FIFO批交付与应用计算分开预算](../../assets/diagrams/ch25/a277-05-sensor-hardware-to-app.png)

图：采样周期影响事件生成频率，批量交付主要改变应用处理器何时收到事件。

把 `samplingPeriodUs` 调大，硬件就一定降频了吗？如果另一个客户端仍在请求更高频率，底层可能照旧采样。Android 17 的 [`SensorDevice`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/sensorservice/SensorDevice.cpp) 会合并启用中的请求。用 `dumpsys sensorservice` 对照 `sampling_period(ms)` 和 `batching_period(ms)` 各自的 `selected` 值，再看应用收到的事件。批量交付后如果仍逐条写库、立即上报，也会抵消一部分收益。

应用侧的注册入口是 `SensorManager.registerListener(listener, sensor, samplingPeriodUs, maxReportLatencyUs)`：

- `samplingPeriodUs` 以微秒为单位。连续型传感器用它表达期望采样周期；变化上报型用它限制上报频率，值不变时不必按期产生事件。实际周期还受硬件能力和其他请求影响。
- `maxReportLatencyUs` 也是微秒。设为 `0` 表示有数据就尽快交付，正值才允许缓存。它约束硬件报告延迟，不保证应用回调能在这个时限内执行。处理器挂起时还要看传感器能否唤醒它。
- `Sensor.getFifoMaxEventCount()` 为零表示该传感器不使用 FIFO，此时带最大延迟的重载与普通注册没有批处理差异。
- FIFO 可能由多个传感器共享。某个传感器的最大延迟到期或 FIFO 提前填满时，同一 FIFO 的其他事件也可能提前交付。

下面的 `registerBatchedSensor()` 接受明确的微秒数，排除 `0` 到 `3`，因为 `SensorManager` 会把这几个值当成 `SENSOR_DELAY_*` 预设档位。特殊触发型传感器的周期含义要看各自的说明。调用方要保留注册时的 `SensorEventListener2`，后面用它请求交付缓冲事件并接收完成通知。

```kotlin
fun registerBatchedSensor(
    sensorManager: SensorManager,
    sensor: Sensor,
    listener: SensorEventListener2,
    samplingPeriodUs: Int,
    maxReportLatencyUs: Int,
): Boolean {
    require(sensor.reportingMode != Sensor.REPORTING_MODE_ONE_SHOT)
    require(samplingPeriodUs > SensorManager.SENSOR_DELAY_NORMAL)
    require(maxReportLatencyUs >= 0)

    return sensorManager.registerListener(
        listener,
        sensor,
        samplingPeriodUs,
        maxReportLatencyUs,
    )
}
```

返回 `false` 表示传感器不受支持或启用失败，注册之后要检查返回值。one-shot（触发一次后自动停用） 传感器要走 `requestTriggerSensor()`。如果 `fifoMaxEventCount` 为零，应用可以继续接收事件，只是 `maxReportLatencyUs` 提供不了硬件批处理能力。

flush 的作用是把缓冲里的事件取出来：`SensorManager.flush(listener)` 是异步操作，调用后，FIFO 中已有事件按正常回调送达，随后才调用 `SensorEventListener2.onFlushCompleted()`。要保存尾部事件时，我们先固定本次需要 flush 的已注册传感器集合。同一个 listener 注册多个传感器时，`onFlushCompleted(sensor)` 按传感器分别到达，我们要等目标集合全部完成再注销整个 listener。失败/超时路径则按已定义的数据丢弃策略清理，所有路径最终注销监听。`flush()` 返回 `false` 表示该监听器没有已注册传感器，或至少一个 flush 请求失败。硬件没有原生 flush 支持时，框架仍可以发送一个简单的完成事件。

<!-- gracker-diagram: a277-07-flush-per-sensor-completion -->
![同一listener的flush必须逐传感器等待](../../assets/diagrams/ch25/a277-07-flush-per-sensor-completion.png)

图：onFlushCompleted 按传感器逐个到达，目标集合全部完成后再注销整个listener；失败与超时路径也必须回收注册。

### wake-up（唤醒型）、non-wake-up（非唤醒型）与后台状态

处理器挂起时，唤醒型传感器的 FIFO 满了，或其中一个传感器的最大报告延迟到期，硬件就要唤醒处理器交付事件。非唤醒型传感器不会为此唤醒处理器，挂起期间最大报告延迟对它的 FIFO 不起作用，满了会循环覆盖旧事件。共享 FIFO 的非唤醒型变化上报传感器还要单独保留最后一个事件，等处理器醒来后交付。能拿到最后的值，不代表中间每次变化都还在。

<!-- gracker-diagram: a277-06-wakeup-nonwakeup-fifo -->
![FIFO批处理与能否唤醒处理器是两个维度](../../assets/diagrams/ch25/a277-06-wakeup-nonwakeup-fifo.png)

图：共享FIFO的其他传感器可能让事件提前交付；请求最大延迟不是每批固定间隔。

Android 9（API 28）起，普通后台应用收不到连续型、变化上报型或一次触发型传感器的事件。运动记录要在离开页面后继续采集，可以用用户可见的前台服务，停止时解除注册。在 Android 17 上，`SensorEventConnection::hasSensorAccess()` 还会检查 UID（系统分配的应用身份）是否活跃、进程是否被冻结以及传感器隐私开关。保留监听器并不保证还能收到事件。

### Android 12 的 200 Hz（赫兹，即每秒 200 个事件） 限制

200 Hz 限制的是采样率，不能按一秒内主线程执行了几次回调来判断。在 Android 12（API 31）及以上系统上，目标版本为 31 及以上且没有 `HIGH_SAMPLING_RATE_SENSORS` 的应用，通过 `registerListener()` 读取以下三类传感器时，采样率上限为 200 Hz：

- 加速度计与未校准加速度计；
- 陀螺仪与未校准陀螺仪；
- 地磁场与未校准地磁场传感器。

`SensorDirectChannel` 在同一条件下被限制到 `RATE_NORMAL`，通常约为 50 Hz。需要更高速率时，应用声明普通权限 `HIGH_SAMPLING_RATE_SENSORS`；它只解除这项速率限制，后台持续采样资格和心率等受保护数据权限仍按各自的规则处理。用户关闭系统麦克风访问开关时，上述传感器仍会被限速，声明了权限也一样。

在 `android-17.0.0_r1` 上，`SystemSensorManager` 用 5000 微秒作为 200 Hz 的周期判定线。上述权限限制生效时，可调试包请求超限速率会在 Java 层触发 `SecurityException`，非调试包可能由原生层 `SensorService` 直接限速。排查连续型传感器时，比较同一传感器相邻两次 `SensorEvent.timestamp` 的差值，再用回调入口的 `SystemClock.elapsedRealtimeNanos()` 减去事件时间，观察交付延迟。这样就能分清是采样变慢，还是多个事件攒在一起送到了。

<!-- gracker-diagram: a277-08-high-rate-sensor-gates -->
![200Hz权限限制与后台资格分开检查](../../assets/diagrams/ch25/a277-08-high-rate-sensor-gates.png)

图：按实际采样周期验收。高采样率权限不授予身体数据访问权，也不豁免后台启动前台服务的限制。

### health 前台服务与 Android 17 权限

在 Android 14（API 34）及以上系统上，如果应用的目标版本为 34 及以上，要用前台服务维持健康或运动传感器采集，就得声明 `foregroundServiceType="health"`、`FOREGROUND_SERVICE` 和 `FOREGROUND_SERVICE_HEALTH`，还要满足至少一项启动条件。能启动服务和能读取心率是两件事：

- 在 API 35 及以下，读取心率等受保护的身体传感器数据用 `BODY_SENSORS`。在 API 33 到 35 上，目标版本为 33 及以上的应用若要在后台读取，还需要 `BODY_SENSORS_BACKGROUND`。这项权限受严格限制，需要安装程序将它加入许可名单，光在清单里声明不够。
- 在 Android 16（API 36）及以上系统中，目标版本 36 及以上的应用改用 `READ_HEART_RATE`、`READ_SKIN_TEMPERATURE`、`READ_OXYGEN_SATURATION` 等细分权限；后台读取对应健康数据需要 `READ_HEALTH_DATA_IN_BACKGROUND`。
- `ACTIVITY_RECOGNITION` 或清单中的 `HIGH_SAMPLING_RATE_SENSORS` 也可以满足 health FGS 的一种启动先决条件，但只能访问各自授权范围内的数据。

手机应用迁移到细分健康权限时，要按 [Android 16 的迁移要求](https://developer.android.com/about/versions/16/behavior-changes-16) 声明展示隐私政策的 Activity，解释申请权限的理由。官方明确提醒，缺少说明会导致权限被撤销。身体传感器权限受使用中限制，从后台创建依赖这些权限的服务，还要分别检查后台读取权限和启动前台服务的资格。运动会话结束时及时注销监听、停止服务。

<!-- gracker-diagram: a277-09-location-health-resource-gates -->
![运行身份、资源权限与生命周期共同决定采样](../../assets/diagrams/ch25/a277-09-location-health-resource-gates.png)

图：对照系统版本和目标版本检查权限。能读取活动识别数据或提高采样率，都不等于能读取心率。

### Android 17 源码锚点

- [`SystemSensorManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/hardware/SystemSensorManager.java)：应用请求、200 Hz 周期判定与高采样率权限检查。
- [`SensorService.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/sensorservice/SensorService.cpp)：目标 SDK、权限、麦克风隐私限速及传感器访问。
- [`SensorEventConnection.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/services/sensorservice/SensorEventConnection.cpp)：事件连接、活跃 UID 检查、flush 与 wake-up 事件确认。
- [AOSP（Android 开源项目） Sensors batching](https://source.android.com/docs/core/interaction/sensors/batching)：FIFO、报告延迟、suspend 与 wake-up/non-wake-up 契约。

这些源码能说明框架向 HAL 提交了什么请求。传感器驱动和 sensor hub 固件通常由设备厂商实现，不能把框架选出的周期直接当成芯片实测的采样周期。

## 后台定位、前台服务与定位现场

定位能力取决于好几层条件：运行系统、`targetSdkVersion`（目标 API 级别）、权限授予、位置总开关和当前可见性。我们逐层过一遍：

| 版本边界 | 需要处理的规则 |
| --- | --- |
| Android 8+ | 普通后台应用的位置更新受到频率限制；持续导航或共享应使用用户可见的 location FGS |
| Android 10+ | 目标版本 29 及以上，后台定位要申请 `ACCESS_BACKGROUND_LOCATION`；定位前台服务要声明 `foregroundServiceType="location"` |
| Android 11+ | 目标版本 30 及以上，同时申请前台和后台位置会被忽略。先申请前台位置，需要后台访问时再说明用途，引导用户到设置页授权，并允许拒绝 |
| Android 12+ | 用户可以只授予大致位置；目标版本 31 及以上，从后台启动前台服务通常需要符合豁免条件 |
| Android 14+ | 目标版本 34 及以上，除 `FOREGROUND_SERVICE` 外还要声明 `FOREGROUND_SERVICE_LOCATION`。创建定位服务时要开启位置服务，并具备当前可用的粗略或精确位置权限 |

Android 8.0（API 26）起，普通后台定位请求的位置计算与交付被限制为每小时少数几次；FLP 批处理可以提供更高频的位置历史，但批量交付仍只有每小时少数几次。后台 Geofencing 则按几分钟量级响应。这些限制见[后台定位限制](https://developer.android.com/about/versions/oreo/background-location-limits)：它们属于设备行为，与应用的 `targetSdkVersion` 无关；交付节奏由系统掌握，业务要分别约定的是位置历史的密度和批量结果的到达延迟。

城市级内容只申请 `ACCESS_COARSE_LOCATION` 即可。Android 12 起，确实需要精确位置时再同时请求 `ACCESS_COARSE_LOCATION` 和 `ACCESS_FINE_LOCATION`，部分 Android 12 版本会忽略单独申请精确位置的请求。用户只给大致位置，后台也只有这个精度。用户在权限对话框或设置页把精确位置降为大致位置时，系统会重启应用进程。重新进入后要按实际授权恢复或停止会话。Android 11 起，系统权限对话框不再直接提供「始终允许」，后台授权要到设置页完成。

排查[从后台启动前台服务](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)的失败，要分两步看。先看能不能启动：不符合 Android 12 起的后台启动限制时，可能收到 `ForegroundServiceStartNotAllowedException`，有后台位置权限也不能跳过这项检查。再看服务能不能用位置：Android 11 起，从后台启动服务通常需要 `ACCESS_BACKGROUND_LOCATION` 才能访问位置。Android 14 起，目标版本 34 及以上的应用若只有使用中权限，又不符合相应豁免，创建服务时就可能收到 `SecurityException`。即使 `checkSelfPermission()` 返回已授权，也不代表此刻可以在后台使用。

持续导航或位置共享时，尽量从可见界面启动服务，在通知里提供停止入口。用户结束会话就移除原回调并停止服务，`onDestroy()` 只做兜底。Android 13 起，用户在系统任务管理器里点「停止」会终止整个应用，[系统不会发送回调](https://developer.android.com/develop/background-work/services/fgs/handle-user-stopping)。只关心进出区域时用围栏；只在页面展示附近内容时，离开页面就停止请求。

本地排查先从活动请求而不是缓存位置开始：

```bash
adb shell dumpsys location
adb shell dumpsys location gps
adb shell dumpsys powerstats
```

在会话进行中和停止后各抓一次。按调用 UID 对照活动请求、间隔和质量；设备有 `gps` 提供器时，第二条命令能单看它和相应的事件日志。`last location` 还在只说明有缓存。应用已注销，但别的客户端仍在请求定位，提供器也可能继续工作。

`dumpsys powerstats` 的默认文本列出可用通道、能耗组件和日志状态等信息，不直接给出当前应用的 GNSS 耗电。设备即便提供电源轨累计能量，前后差值也只是这条电源轨在观察期内的消耗，不能全算到一个 UID 上。

`adb shell dumpsys location --gnssmetrics` 要单独用。Android 17 的 [`GnssMetrics.dumpGnssMetricsAsProtoString()`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/location/gnss/GnssMetrics.java) 把统计编码为 Base64 文本后会调用 `reset()`，清空这组统计。测试中途反复执行会截断统计窗口，别把它放进只读轮询脚本。

## GNSS 原始测量、Wi-Fi RTT 与 BLE 测距

GNSS 原始观测值、Wi-Fi RTT（往返时间）测得的距离和 BLE（低功耗蓝牙）信号强度，都不能直接当作设备坐标。只需要当前位置时，优先用前面的定位接口。确实要做底层测量，再按设备验证精度和功耗。

- GNSS 原始测量需要 `ACCESS_FINE_LOCATION`。应用要在前台，`GPS_PROVIDER` 也要启用。API 31 起可用 `getGnssCapabilities().hasMeasurements()` 检查支持情况。只有在算法确实需要时才用 [`setFullTracking(true)`](https://developer.android.com/reference/android/location/GnssMeasurementRequest.Builder) 关闭芯片的周期性休眠，这会增加功耗。只有芯片支持且信号良好时才可期待载波相位连续。先检查 `hasCarrierFrequencyHz()` 再读频率；观测到某个频段不能证明定位解算用了双频。

  [`registerGnssMeasurementsCallback()`](https://developer.android.com/reference/android/location/LocationManager) 只接收回调的重载自 API 30 弃用，改用带 `Handler` 或 `Executor` 的重载。Android 11 尚未更新到 QPR1 的设备上，平台的 `Executor` 重载收到测量数据时会导致应用崩溃。要兼容这些设备，用 [AndroidX Core 1.9.0 起提供的兼容接口](https://developer.android.com/reference/androidx/core/location/LocationManagerCompat) 注册和注销。

- Wi-Fi RTT 测距前，检查设备是否支持 RTT、`WifiRttManager.isAvailable()`、位置服务和 Wi-Fi 扫描开关。在界面可见或运行前台服务时，用扫描得到的 `ScanResult` 构造接入点（AP）测距请求。按 [RTT 指南](https://developer.android.com/develop/connectivity/wifi/wifi-rtt) 声明 `ACCESS_WIFI_STATE`、`CHANGE_WIFI_STATE`，在 Android 13 及以上系统上，目标版本为 33 及以上还要申请 `NEARBY_WIFI_DEVICES`。

  **测 AP 仍要有 `ACCESS_FINE_LOCATION`。** [`WifiRttManager.startRanging()`](https://developer.android.com/reference/android/net/wifi/rtt/WifiRttManager) 允许用附近设备权限配合 `neverForLocation` 替代精确位置权限的前提，是请求里只有 Wi-Fi Aware 对端，而且应用确实不推导实际位置。含 AP 的请求不适用，`WifiManager.getScanResults()` 也仍需要精确位置权限。

  整次请求失败看 `onRangingFailure()`；收到结果列表后，按 MAC 地址匹配 AP，不要按列表下标匹配。逐项检查 `getStatus()`，只有成功才读距离。

  API 37 新增了对端忙状态和重试延迟接口，源码用 `FLAG_RTT_BUSY_TRY_LATER_API` 标注。只有收到 [`STATUS_BUSY_TRY_LATER`](https://developer.android.com/reference/android/net/wifi/rtt/RangingResult) 时才能读 `getRetryAfterDurationMillis()`。建议延迟从测量时刻算，`0` 表示可以立即重试。这里有个容易踩的坑：在 Android 17 的 [`RangingResult`](https://android.googlesource.com/platform/packages/modules/Wifi/+/android-17.0.0_r1/framework/java/android/net/wifi/rtt/RangingResult.java) 实现里，忙状态下调用 `getRangingTimestampMillis()` 会抛出 `IllegalStateException`。我们可以保守一点，从收到回调时再等这段时间，限制重试次数，会话结束就不再重试。

- BLE 扫描的 `ScanResult.getRssi()` 返回接收信号强度，单位是 dBm，没有米级距离保证。拿它做区域判定或排序时，可以固定距离，分别测试人体遮挡、设备姿态、天线朝向和多径环境对结果的影响。

  Android 17 的 [`ScanManager`](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/android-17.0.0_r1/android/app/src/com/android/bluetooth/le_scan/ScanManager.java) 与 [`ScanThrottler`](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/android-17.0.0_r1/android/app/src/com/android/bluetooth/le_scan/ScanThrottler.kt) 会根据 UID 前后台状态和屏幕状态调整普通扫描的有效档位，例如限制到 `SCAN_MODE_LOW_POWER`。扫描配额节流还受特性开关控制，排查时要区分请求档位与生效档位。无过滤的 `ScanCallback` 扫描会在熄屏时暂停，进程结束后也收不到回调。需要在进程未运行时接收匹配结果，可使用带过滤条件的 [`PendingIntent` 扫描](https://developer.android.com/develop/connectivity/bluetooth/ble/background)。

  找到目标或到达时限就停止扫描。回调扫描用原 `ScanCallback` 调用 `stopScan(callback)`；`PendingIntent` 扫描用启动时的凭据调用 `stopScan(callbackIntent)`，这个重载自 API 26 提供。别用 `FLAG_CANCEL_CURRENT` 重建这份凭据，否则停止可能无效。无过滤的回调扫描在亮屏后会恢复，熄屏暂停不能代替注销。

  在 Android 12 及以上系统上，目标版本为 31 及以上的应用开始和停止扫描都需要 `BLUETOOTH_SCAN`。用扫描结果推导位置还需 `ACCESS_FINE_LOCATION`。只有确实不推导实际位置时才能声明 `neverForLocation`，这会过滤掉部分 BLE 信标。兼容 Android 10、11 时要保留旧版蓝牙权限；目标版本为 29 及以上时扫描结果还需要精确位置权限，后台服务发现设备还要检查后台位置权限。具体见 [`BluetoothLeScanner`](https://developer.android.com/reference/android/bluetooth/le/BluetoothLeScanner) 和[蓝牙权限指南](https://developer.android.com/develop/connectivity/bluetooth/bt-permissions)。

门店场景可以先用地理围栏缩小候选区域。用户打开相关功能后再按需测 AP；需要后台发现 BLE 设备时，用带过滤条件且有停止时限的扫描。每个会话都记录能力检查、权限、开始、停止、样本数、失败和重试，定位结束时扫描也要随之停止。

<!-- gracker-diagram: a277-10-gnss-rtt-ble-measurement-bounds -->
![GNSS、RTT与BLE测量分别设置能力与结束条件](../../assets/diagrams/ch25/a277-10-gnss-rtt-ble-measurement-bounds.png)

图：按开始、停止、样本、失败与重试记录；推导实际位置的应用，neverForLocation 声明与实际用途不符。

## 定位和传感器的回归守门

我们做定位与传感器回归时，先固定设备、系统版本、权限状态、位置开关、网络条件、屏幕状态、业务持续时间和移动轨迹。只比一次总耗电值，得到的只是一个总数，原因在哪一环要从测试记录里找：请求参数、回调次数、每批数据量、事件时间、应用处理时长和退出后的残留注册都要保存。

这三条命令用于查看平台位置请求、传感器连接和 UID 级电量归因。执行前先复现目标业务状态，执行后保存完整输出，供同版本对比。

```bash
adb shell dumpsys location
adb shell dumpsys sensorservice
adb shell dumpsys batterystats --charged
```

`dumpsys location` 用来核对提供器、请求间隔、权限级别和前后台状态；`dumpsys sensorservice` 用来查活跃连接、采样周期、批处理延迟、FIFO 和唤醒锁。`batterystats --charged` 按上次充电以来的统计查看各 UID 的定位、传感器、唤醒锁和进程活动。对比同一统计窗口内会话前后的差值，不要把累计值当成本次会话的开销。不同设备的输出字段可能不同，脚本应保存原始文本，只解析稳定字段。

测试至少覆盖九类场景：

- 只有 coarse、同时具备 fine、精度从 fine 降为 coarse 三种状态；降级导致进程重启后，请求能按持久化业务状态恢复或停止。
- 没有后台位置权限、具备后台位置权限、用户在设置页撤销权限三种状态。缺少后台权限时检查围栏和普通后台定位的失败处理，别把仍有前台授权的可见页面也一并停掉。
- 应用可见时启动 location FGS，以及应用已在后台且没有 `ACCESS_BACKGROUND_LOCATION` 时尝试启动；后一条路径应由产品流程提前阻止并引导用户操作。
- FLP 单点交付、批量交付和跨批次时间逆序；服务端先区分设备和开机会话，再按事件时间排序、去重。
- 应用进入后台、进程被终止、设备进入 Doze（低功耗待机）后继续测试 Geofencing；验证分钟级延迟下不会重复通知或误判为丢失。
- 有 FIFO 与无 FIFO 的传感器；比较同一 `maxReportLatencyUs` 下的唤醒和交付时序。`onSensorChanged()` 逐个交付事件，不能直接把回调次数当作唤醒次数。
- Android 9+ 普通后台状态与前台服务状态；普通后台不再收到受限传感器事件，服务结束后连接被移除。
- 目标版本 31 及以上在有无 `HIGH_SAMPLING_RATE_SENSORS` 时请求高于 200 Hz，并切换麦克风隐私开关；记录有效采样周期，并和请求值对照。
- flush 成功、flush 失败和等待超时；所有路径最终都会注销监听器。

回归阈值由业务基线确定。我们建议分别设置三类门禁：位置计算或请求是否仍存在，应用回调与唤醒是否增加，回调后的 CPU、存储与网络成本是否增加。这样才能区分硬件定位成本、交付策略和应用处理代码造成的变化。

## 全文小结

一次定位够用就不要长期注册。需要持续更新时，先选业务能接受的最低精度和频率，再看能等多久。只有用户可见且确有需要时才持续请求高精度位置。围栏与被动定位能减少应用主动请求位置的次数，但仍受后台权限和交付延迟限制。传感器也要分开看采样和交付：回调集中到达，说明交付节奏变了，不能据此认定采样率或耗电已经下降。

平台侧的限制由位置服务、`SystemSensorManager` 和 native `SensorService` 共同执行，Google Play services 的 FLP 还独立发版。评审时我们把两套实现和各自的公开契约分开看：AOSP 的结论对应平台这一侧，FLP 的行为按它自己的契约来。

## 参考资料

- [About background location and battery life](https://developer.android.com/develop/sensors-and-location/location/battery)
- [Request location permissions](https://developer.android.com/develop/sensors-and-location/location/permissions)
- [Request background location](https://developer.android.com/develop/sensors-and-location/location/permissions/background)
- [Create and monitor geofences](https://developer.android.com/develop/sensors-and-location/location/geofencing)
- [Foreground service types: location and health](https://developer.android.com/develop/background-work/services/fgs/service-types)
- [Sensors overview](https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview)
- [`SensorManager` API reference](https://developer.android.com/reference/android/hardware/SensorManager)
