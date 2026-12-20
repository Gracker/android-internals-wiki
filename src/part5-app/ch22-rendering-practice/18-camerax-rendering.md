---
title: CameraX：UseCase、Camera2 映射与性能
chapter: '22.18'
section: '22.18'
status: finalized
applicable_versions: Android 15 (API 35) - Android 17 (API 37)
tags:
  - camerax
  - 图像处理
  - 相机
  - camera
  - hal3
  - buffer
  - bufferqueue
  - memory
related_chapters:
- '15.14'
- '13.10'
- '22.14'
- '24.4'
- '2.8'
- '14.7'
last_verified: '2026-12-20'
last_verified_against: CameraX 1.6.1 固定源码与 camera-camera2 1.6.1 AAR；截至 2026-12-20 的 CameraX 1.7.0 稳定版、1.8.0-alpha01 预览版发布记录；Android 官方文档；AOSP android-17.0.0_r1；android17-6.18-2026-06_r6
last_idle_audit_at: '2026-12-20T10:55:55+08:00'
confidence: high
last_deep_review_at: '2026-07-25T12:35:05+08:00'
sources:
- type: official-doc
  path: https://developer.android.com/jetpack/androidx/releases/camera
- type: official-doc
  path: https://developer.android.com/about/versions/17/release-notes
- type: official-doc
  path: https://developer.android.com/media/camera/camerax
- type: official-doc
  path: https://developer.android.com/media/camera/camerax/analyze
- type: official-doc
  path: https://developer.android.com/media/camera/camerax/take-photo/zsl
- type: official-doc
  path: https://developer.android.com/media/camera/camerax/video-capture
- type: official-doc
  path: https://developer.android.com/reference/android/hardware/camera2/package-summary
- type: internal-chapter
  path: src/part3-tools/ch15-other-tools/14-camera-performance-analysis.md
- type: internal-chapter
  path: src/part2-performance/ch13-rendering-pipelines/10-camera-pipeline.md
- type: aosp
  path: frameworks/av/services/camera/libcameraservice/device3/Camera3Device.cpp
- type: aosp
  path: frameworks/av/services/camera/libcameraservice/device3/Camera3Stream.cpp
- type: aosp
  path: frameworks/av/services/camera/libcameraservice/device3/Camera3OutputStream.cpp
- type: aosp
  path: frameworks/av/services/camera/libcameraservice/device3/aidl/AidlCamera3OutputUtils.cpp
- type: aosp
  path: hardware/interfaces/camera/device/aidl/android/hardware/camera/device/StreamBuffer.aidl
- type: aosp
  path: hardware/interfaces/camera/device/aidl/android/hardware/camera/device/HalStream.aidl
- type: aosp
  path: hardware/interfaces/camera/device/aidl/android/hardware/camera/device/ICameraDeviceCallback.aidl
- type: aosp
  path: hardware/interfaces/camera/device/aidl/android/hardware/camera/device/ICameraDeviceSession.aidl
- type: aosp
  path: hardware/interfaces/camera/metadata/aidl/android/hardware/camera/metadata/InfoSupportedBufferManagementVersion.aidl
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueProducer.cpp
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueConsumer.cpp
- type: aosp
  path: kernel/common/drivers/dma-buf/dma-fence.c
- type: aosp
  path: kernel/common/drivers/dma-buf/sync_file.c
- type: official
  path: https://source.android.com/docs/core/camera/buffer-management-api
- type: official
  path: https://source.android.com/docs/core/camera/camera3
- type: official
  path: https://source.android.com/docs/core/architecture/16kb-page-size/16kb
- type: official
  path: https://source.android.com/docs/whatsnew/android-17-release
- type: androidx
  path: camera-camera2/androidx/camera/camera2/adapter/ZslControl.kt
- type: androidx
  path: camera-camera2/androidx/camera/camera2/adapter/CaptureConfigAdapter.kt
- type: androidx
  path: camera-camera2/androidx/camera/camera2/adapter/CameraInfoAdapter.kt
- type: androidx
  path: camera-camera2/androidx/camera/camera2/impl/CameraGraphConfigProvider.kt
- type: androidx
  path: camera-camera2-pipe/androidx/camera/camera2/pipe/compat/Camera2CaptureSequenceProcessor.kt
- type: androidx
  path: camera-core/androidx/camera/core/MetadataImageReader.java
- type: androidx
  path: camera-core/androidx/camera/core/internal/utils/ZslRingBuffer.java
- type: androidx
  path: camera-core/androidx/camera/core/internal/utils/ArrayRingBuffer.java
- type: aosp
  path: frameworks/base/core/java/android/hardware/camera2/CameraDevice.java
- type: aosp
  path: frameworks/base/core/java/android/hardware/camera2/CaptureRequest.java
- type: aosp
  path: frameworks/base/core/java/android/hardware/camera2/CameraCharacteristics.java
- type: aosp
  path: frameworks/av/services/camera/libcameraservice/device3/aidl/AidlCamera3Device.cpp
- type: aosp
  path: hardware/interfaces/camera/device/aidl/android/hardware/camera/device/CaptureRequest.aidl
- type: official-doc
  path: https://developer.android.com/media/camera/camerax/architecture
- type: official-doc
  path: https://developer.android.com/reference/androidx/camera/view/PreviewView.ImplementationMode
- type: official-doc
  path: https://developer.android.com/reference/androidx/camera/video/QualitySelector
- type: official-doc
  path: https://developer.android.com/reference/androidx/camera/video/VideoCapabilities
- type: official-doc
  path: https://developer.android.com/reference/androidx/camera/video/HighSpeedVideoSessionConfig
- type: official-doc
  path: https://developer.android.com/reference/androidx/camera/extensions/ExtensionSessionConfig
- type: official-doc
  path: https://developer.android.com/reference/androidx/camera/camera2/interop/Camera2Interop.Extender
- type: official-doc
  path: https://developer.android.com/reference/android/media/ImageWriter
- type: official-doc
  path: https://developer.android.com/reference/android/view/TextureView
- type: official-doc
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: androidx
  path: https://dl.google.com/dl/android/maven2/androidx/camera/camera-camera2/1.6.1/camera-camera2-1.6.1.aar
- type: androidx
  path: camera-camera2/androidx/camera/camera2/adapter/CameraControlAdapter.kt
- type: androidx
  path: camera-camera2/androidx/camera/camera2/interop/Camera2Interop.kt
- type: aosp
  path: frameworks/base/core/java/android/hardware/camera2/CameraCaptureSession.java
- type: aosp
  path: frameworks/base/core/java/android/hardware/camera2/params/StreamConfigurationMap.java
- type: writer
  path: Writer/rendering_pipelines/S11_camera_type.md
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch24-io-network/24.18-camerax-3.0-performance-boundary.md
- src/part5-app/ch22-rendering-practice/31-camerax-performance.md
- src/part1-fundamentals/ch02-rendering/32-camera-hal3-buffer-management.md
- src/part1-fundamentals/ch02-rendering/33-camerax-zsl-hal-mapping.md
- src/part1-fundamentals/ch02-rendering/19-camera-hal3-buffer-camerax-zsl.md
last_draft_polish_at: '2026-08-15T06:18:26+08:00'
last_review_finalize_at: '2026-08-15T06:18:26+08:00'
---

# CameraX：UseCase、Camera2 映射与性能

CameraX 是 Jetpack 的相机库。它把预览、拍照、图像分析和录像分别表达为 `Preview`、`ImageCapture`、`ImageAnalysis` 与 `VideoCapture` 四类 UseCase（相机用例）。UseCase 描述应用需要的输出及其配置约束，和产品文档里的业务用例是两回事。排查缓冲区占用时，别按用例数推算 HAL 输出流数：预览和录像可能共享一路流，开启 ZSL 拍照又可能多出一路候选帧输出。

拿到一个 CameraX 性能问题，我们先把“多了一层封装”这个说法放一边：设备上实际执行的仍是相机服务、Camera HAL、sensor、ISP、输出 Surface、编码器和各个消费者，一次卡顿可能落在用例配置、会话重建、HAL 出帧、预览合成、分析线程、编码或文件写入中的任何一段。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；CameraX 稳定版 1.6.1；内核 `android17-6.18-2026-06_r6`。

本文的重点是应用侧的配置与诊断。HAL3 的请求提交与结果回传、BufferQueue、fence 以及显示管线的完整推导，见 [13.10 Android Camera 平台管线：HAL3、Buffer、ZSL 与显示](../../part2-performance/ch13-rendering-pipelines/10-camera-pipeline.md)。

为便于对照 API、日志与 Perfetto 轨迹，文中保留常见英文标识，含义如下：

| 术语 | 本文含义 |
|---|---|
| Camera2 / Camera HAL | Camera2 是应用访问平台相机的框架 API；Camera HAL（硬件抽象层）是设备厂商连接 Android 相机框架与相机硬件的实现。 |
| sensor / ISP | sensor 是图像传感器；ISP（图像信号处理器）负责去马赛克、降噪、色彩处理等图像流水线工作。 |
| Surface / BufferQueue | Surface 是图像生产者写入缓冲区的目标；BufferQueue 是连接生产者与消费者的缓冲区队列。 |
| fence | 缓冲区同步信号，用来说明生产或读取何时完成；等待 fence 不等同于 CPU 一直执行计算。 |
| layer / HWC / overlay | layer 是显示系统参与合成的一层内容；HWC 是硬件合成器；overlay 是 HWC 可直接扫描输出的硬件平面。是否使用 overlay 由每帧的完整图层组合决定。 |
| latch / present | latch 指 SurfaceFlinger 选定某个缓冲区参加目标显示帧；present 指合成结果提交到显示设备。 |
| quirk | CameraX 针对特定设备、相机或系统版本启用的兼容性修正，不是泛指“设备异常”。 |
| 3A / ZSL | 3A 是自动曝光、自动对焦和自动白平衡；ZSL（零快门时滞）尝试复用按下快门前已采集的图像。能否取到候选帧、取哪一帧，取决于会话和选帧实现。 |
| codec / Muxer | codec 是编解码器；Muxer（封装器）把编码后的音视频样本写入 MP4、WebM 等容器。 |
| Extensions / CameraEffect | Extensions 调用设备厂商提供的夜景、HDR 等扩展算法；CameraEffect 把应用效果插入 CameraX 输出处理过程。 |
| Camera2Interop | CameraX 与部分 Camera2 配置之间的桥接接口，不会把底层会话控制权交给应用。 |

所以写性能结论时，我们要指明等待发生在哪个对象上；只写“CameraX 慢”或“fence 慢”，离定位责任方还很远。

## 1. 先固定四个版本坐标

“运行在 Android 17”这句话本身说明不了 CameraX 的行为，诊断记录至少要固定下面四项坐标：

| 坐标 | 基线 | 用途 |
|---|---|---|
| Android 平台 | Android 17 / API 37 / `android-17.0.0_r1` | Camera2、相机服务、HAL 接口与显示系统 |
| CameraX 源码基线 | 1.6.1 | 应用依赖、兼容修复、CameraPipe、录像与用例配置 |
| CameraX 发布版本 | 稳定版 1.7.0，预览版 1.8.0-alpha01 | 对照升级时的 API 和兼容性变化；示例仍用 1.6.1 |
| Android common kernel | `android17-6.18-2026-06_r6` | dma-buf、dma-fence 与 sync_file（把 fence 暴露为文件描述符的接口）公共语义 |

截至 2026-12-20，CameraX 官方发布页与 Google Maven 列出的最新稳定版是 1.7.0（2026-11-18），预览版是 1.8.0-alpha01（2026-12-16）。排查线上问题时，我们按应用打包的版本查源码。这里的依赖和实现固定在 1.6.1（`camera-core` 的 minSdk 为 23）。1.6.2（2026-08-26）修复了较新 JDK 解析传递引入的 JSpecify 注解时的编译问题。

CameraX 与 Android API level 分开发布。Android 17 设备可以运行较旧的 CameraX，旧库却未必认识平台新增的相机元数据（metadata）。部分 Android 17 设备会报告新的 dynamic range profile（动态范围档位），CameraX 1.5.1 及更早版本可能在 `bindToLifecycle()` 时崩溃。官方要求升级到 1.5.2、1.6.0 或更高版本。


下面的依赖片段用于把相机模块锁定到同一稳定版本。

```kotlin
// build.gradle.kts
val cameraxVersion = "1.6.1"

dependencies {
    implementation("androidx.camera:camera-core:$cameraxVersion")
    implementation("androidx.camera:camera-camera2:$cameraxVersion")
    implementation("androidx.camera:camera-lifecycle:$cameraxVersion")
    implementation("androidx.camera:camera-view:$cameraxVersion")
    implementation("androidx.camera:camera-video:$cameraxVersion")
}
```

`camera-core`、`camera-camera2`、`camera-lifecycle`、`camera-view` 和 `camera-video` 应使用同一版本。Extensions 也要遵守这条规则；混用版本会让 API 与内部实现组合脱离官方发布包。

CameraX 的关键版本变化，我们可以按下面的顺序理解：

- CameraX 1.2 引入实验性的 ZSL 捕获模式；
- CameraX 1.3 扩展了并发相机与录像镜像等能力；
- CameraX 1.5 开始提供 `SessionConfig`、高速录像会话和更完整的特性组合表达；
- CameraX 1.5.2 修复 Android 17 新 dynamic range profile（动态范围档位标识） 造成的绑定崩溃；
- CameraX 1.6 把默认 Camera2 实现迁移到 CameraPipe，录像的 MP4 / 3GPP 封装默认使用 Media3 Muxer，并稳定 `SessionConfig`、`HighSpeedVideoSessionConfig` 与 `isSessionConfigSupported()`；
- CameraX 1.6.1 修复 1.6.0 的依赖编译问题；
- CameraX 1.7.0-alpha02 加入面向 GPU 的 `ImageAnalysis` 和 QHD（2560 × 1440）录像接口；1.7.0-alpha03 加入 Camera2Interop V2、UseCase Kotlin DSL（领域专用配置语法），并移除预览与录像镜像控制的实验注解。1.7.0-rc01（2026-10-21）修复了效果 Surface 生命周期问题，以及 `ImageAnalysis` 动态旋转或解绑时可能发生的资源泄漏。这些新接口已随 1.7.0 稳定版发布，不属于 1.6.1。要判断 1.6.1 是否包含某项修复，得查对应版本的源码或发布记录。

## 2. CameraX 1.6 的位置：CameraPipe 仍在 Camera2 与 HAL 之上

CameraPipe 是 CameraX 内部负责 Camera2 适配、会话和请求管理的模块。CameraX 1.6 里，`Camera2Config.defaultConfig()` 返回的已经是基于 CameraPipe 的配置，早期那套 Camera2 内部实现已经不用了。CameraPipe 仍调用平台 Camera2 接口，框架通过 Binder 跨进程连接相机服务，往下同样要经过相机服务进程 `cameraserver`、Camera HAL、sensor 和 ISP。

我们先借助下图分清配置层与数据消费者，归因时才好判断一段耗时该记在谁名下。

```mermaid
flowchart TD
    App["应用<br/>生命周期、业务与性能标记"]
    UseCases["CameraX 1.6<br/>Preview / ImageCapture / ImageAnalysis / VideoCapture"]
    Pipe["CameraPipe<br/>Camera2 适配、会话与请求管理"]
    Service["Camera2 Binder<br/>cameraserver / Camera3Device"]
    HAL["Camera HAL3<br/>sensor + ISP + 厂商算法"]
    Outputs["多路输出缓冲区"]
    Preview["PreviewView / 自定义 Surface"]
    Analysis["ImageAnalysis Analyzer"]
    Capture["JPEG / DNG / 文件或内存"]
    Video["MediaCodec / Codec2<br/>Media3 Muxer"]
    Display["SurfaceFlinger / HWC / 显示"]

    App --> UseCases --> Pipe --> Service --> HAL --> Outputs
    Outputs --> Preview --> Display
    Outputs --> Analysis
    Outputs --> Capture
    Outputs --> Video
```

图里的分层同时给出归因规则：用例协商、quirk 与绑定行为属于 CameraX，请求提交和结果分发跨越 CameraPipe 与平台；曝光、ISP 和厂商多帧算法属于设备，分析、编码、封装、存储和显示则各有独立消费者。图中的 Camera2 Binder 指应用进程与 `cameraserver` 之间的调用，Binder 是 Android 的跨进程通信机制。


| CameraX 用例 | 主要下游 | 常见限制 |
|---|---|---|
| `Preview` | 输出 Surface、BufferQueue、SurfaceFlinger / HWC | 实际承载类型、裁剪、旋转、显示合成 |
| `ImageAnalysis` | 以 ImageReader 为代表的图像消费者、Analyzer 执行器 | 回压、格式转换、图像归还、模型耗时 |
| `ImageCapture` | 静态拍照请求（still request）、3A、ISP、编码、I/O | 画质模式、ZSL、闪光灯、多帧处理 |
| `VideoCapture` | 相机输出、编码器、Muxer、文件 | 质量组合、dynamic range、持续吞吐 |
| Extensions | 扩展会话、厂商算法 | 支持范围、延迟、内存、热与设备差异 |

`Camera3OutputStream` 从 `ANativeWindow` dequeue 缓冲区及 fence fd，再把该 fd 作为 `acquire_fence` 连同 buffer 交给 HAL。HAL 写入前必须满足该同步依赖，把它画成 Camera3OutputStream 必然先在 CPU 上等待完成，与这段同步语义对不上。HAL 返回的 release fence 随输出 buffer queue 给消费者，后续消费同样必须满足同步依赖，可以等待或传递 fence。CameraX API 不改变这条所有权链；Analyzer 长时间持有 `ImageProxy`、编码器消费变慢或显示端等待，都可能向上游施加压力。

<!-- gracker-diagram: a249-03-hal-fence-ownership -->
![输出缓冲区的同步依赖随所有权传递](../../assets/diagrams/ch22/a249-03-hal-fence-ownership.png)

图：Camera3OutputStream取到fd后可直接交HAL，不必先CPU等待。

## 3. 会话配置先于单个参数优化

CameraX 要把所有同时运行的用例转换成一组底层输出。某个尺寸能单独打开，只说明这一路可行。分辨率、格式、帧率、dynamic range、防抖、扩展模式和设备 quirk 都会影响组合选择。

例如，在相机硬件等级为 `FULL` 或更低的设备上，给 `Preview + VideoCapture` 加上 `ImageCapture` 或 `ImageAnalysis`，CameraX 可能把同一路 `PRIV` 流复制给预览和录像（stream sharing）。即使组合能绑定，复制图像仍有处理成本。加用例后预览变慢，要对比前后的实际流配置和处理路径。

### 3.1 一次绑定完整用例集合

已经知道要同时运行哪些用例时，我们应在同一次 `bindToLifecycle()` 里提交，让 CameraX 基于完整集合协商输出。先绑定 Preview，再多次加入或移除其他用例，可能反复触发会话配置、缓冲区准备和首帧等待。

CameraX 1.6 的 `SessionConfig` 是“一次相机会话需要哪些用例和特性”的完整配置对象，可以把用例、帧率、视口、效果和特性组放在一起。对正在运行的生命周期再次绑定新 `SessionConfig`，数据仍可能暂时停止并重新初始化，所以要按“可能重新起会话”来设计更新路径，把它当成无缝更新是有风险的。

下面的代码用于在绑定前查询完整组合，并在不支持时进入产品定义的降级分支。

```kotlin
val sessionConfig = SessionConfig(
    preview,
    imageCapture,
    imageAnalysis,
)

val cameraInfo = cameraProvider.getCameraInfo(cameraSelector)
if (!cameraInfo.isSessionConfigSupported(sessionConfig)) {
    showUnsupportedCombination()
} else {
    cameraProvider.bindToLifecycle(
        lifecycleOwner,
        cameraSelector,
        sessionConfig,
    )
}
```

`isSessionConfigSupported()` 检查这组会话包含的 Surface、特性和参数，比单独读取 `CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES` 或某个输出尺寸更接近最终配置。不过这个查询发生在绑定前，运行时稳定性、厂商算法耗时和热状态仍要靠实测。


### 3.2 能力查询与运行结果要分开记录

诊断表应同时保存“请求值”和“协商结果”：

- CameraX artifact（发布组件）版本、相机 id、前后摄，以及 logical camera（聚合多个镜头的逻辑相机） / physical camera（逻辑相机与物理镜头）；
- 已绑定用例及其格式、最终尺寸、crop rect（裁剪矩形）与 target rotation；
- 目标帧率范围、实际 CaptureResult（每帧相机结果元数据） 中的帧时长与曝光时间；
- dynamic range、防抖、ZSL、Extensions、CameraEffect 与 Camera2Interop 配置；
- `PreviewView` 请求的实现模式及实际 View / 显示 layer；
- 设备温度、运行时长、充电状态与显示刷新率。

`QualitySelector`、`ResolutionSelector` 和帧率范围表达的都是选择规则，最终结果可能因组合限制或 quirk 而变化，所以业务代码和性能日志都应读取绑定后的实际信息。

### 3.3 避免无意义的重绑

以下操作常引起完整或局部重配：

- 切换相机、Extensions、dynamic range 或高帧率模式；
- 增删 `ImageAnalysis`、`ImageCapture` 或 `VideoCapture`；
- 修改会影响输出选择的分辨率、宽高比或效果；
- 生命周期频繁进入 STARTED / STOPPED；
- 每次 Compose 重组或 View 重建都创建新用例并重新绑定。

界面状态变化若只影响覆盖层、焦点框或分析开关，优先保留会话：停止分析可以清除 Analyzer，恢复时再设置回来，无需为每次暂停重建全部用例。

`CameraCaptureSession.updateOutputConfigurations()` 是 Android 17 / API 37 新增的 Camera2 平台接口，可以替换属性兼容的既有输出 Surface，无需重建整个会话；也可给延迟配置的输出补上 Surface，或把已有输出标为延迟配置。每项都要对应已有的 `OutputConfiguration`，数量必须一致，不能增删输出配置。CameraX 1.6 没有承诺把任意用例切换自动映射为该 API，需要精确控制 Android 17 的动态输出更新时，应评估 Camera2。此调用还会停止目标为被替换 Surface 的活跃请求，框架继续跟踪旧 Surface 以接收在途 buffer；调用方需重新面向新目标组织请求。“不重建会话”只覆盖会话对象本身；请求与画面是否中断，要按换面路径单独验证。


## 4. Preview：请求模式与实际显示路径

### 4.1 `PERFORMANCE` 与 `COMPATIBLE`

`PreviewView.ImplementationMode.PERFORMANCE` 是默认值。它会尽量使用 `SurfaceView`；`COMPATIBLE` 使用 `TextureView`。

- `SurfaceView` 为预览提供独立 Surface，SurfaceFlinger 可以把它作为独立 layer 参与合成；满足设备条件时，HWC 有机会使用 overlay，从而减少宿主窗口的纹理采样；
- `TextureView` 把相机图像作为纹理放进宿主窗口，裁剪、旋转、动画和 View 变换更灵活。它依赖硬件加速，软件渲染时不会显示内容。每帧预览还要经过宿主窗口的 HWUI（Android 界面硬件加速渲染器）/ GPU 路径。

overlay 用不用，是 HWC 对当帧 layer 集合逐帧决定的；选 `SurfaceView` 只是让 overlay 成为可能，每帧是否真的走硬件 overlay 仍由 HWC 决定。

下面的代码用于普通取景页明确表达低开销预览偏好。

```kotlin
previewView.implementationMode =
    PreviewView.ImplementationMode.PERFORMANCE

val preview = Preview.Builder().build().also {
    it.setSurfaceProvider(previewView.surfaceProvider)
}
```

这段配置表达的是偏好。CameraX 仍可能因 API level、LEGACY camera、设备 quirk 等条件选择 `TextureView`；LEGACY 是 Camera2 公布的最低硬件能力等级，常见于由旧相机栈兼容接入的设备。所以性能报告里，我们通过 View 层级、SurfaceFlinger layer 或实际内部 View 确认承载方式。

如果 `Preview` 的目标旋转角和显示旋转角不同，或需要给 `PreviewView` 做动画，按 `ImplementationMode` 的文档应选 `COMPATIBLE`。别指望 `PERFORMANCE` 自动回退：1.6.1 的文档列出了旋转角不一致这一条件，但 `shouldUseTextureView()` 里这项判断尚未实现。代码检查的是 API 24 及以下、LEGACY camera 和 SurfaceView quirk。


### 4.2 首帧至少分成四段

“页面打开到有画面”应拆成：

1. `ProcessCameraProvider` 初始化；
2. 用例绑定与底层会话配置；
3. 首个有效相机输出到达预览消费者；
4. 确认包含首帧预览的显示帧何时 present。用 `SurfaceView` 时，跟踪 SurfaceFlinger 何时 latch 独立预览 layer 的缓冲区；用 `TextureView` 时，先确认宿主窗口哪一帧采样了这张纹理，再跟踪该窗口帧的 latch 和 present。

`PreviewView.getPreviewStreamState()` 可以辅助判断数据流状态，但 `PERFORMANCE` 模式下 `STREAMING` 可能早于画面可见；需要精确首帧指标时，我们要加应用标记，并把 Camera、BufferQueue 与 SurfaceFlinger 轨迹关联起来看。


### 4.3 分辨率、裁剪与帧率要一起看

预览分辨率覆盖显示和业务裁剪需求即可。超过屏幕与识别需求的输出，会增加 ISP、缓冲区、内存带宽和 TextureView / 特效路径的 GPU 工作；而降低分辨率也可能让 HAL 改选另一个 sensor mode（传感器工作模式），所以效果要在同一设备上复测。

帧率判断应使用目标帧周期：

- 30 fps 的周期约为 33.33 ms；
- 60 fps 的周期约为 16.67 ms；
- 可变帧率与弱光长曝光下，单纯按显示帧率判断 HAL 掉帧会误报。

先别急着设一条跨设备的“超过多少毫秒就是 CameraX 卡顿”规则：我们把 sensor timestamp（传感器采集时间戳）、相机输出和显示 present 三组间隔统计出来，才能区分相机产帧变化与显示漏帧。


## 5. ImageAnalysis：吞吐、等待时间和归还责任

`ImageAnalysis` 是应用最容易直接造成相机回压的位置：回压（backpressure）就是消费者处理速度跟不上图像生产速度时，缓冲区队列把等待压力传回生产端。CameraX 1.6.1 的源码提供两种策略：

| 策略 | 行为 | 适合场景 |
|---|---|---|
| `STRATEGY_KEEP_ONLY_LATEST` | Analyzer（分析回调）忙时替换待处理的旧帧；队列深度配置被忽略 | 扫码、姿态、预览叠加等关注最新结果的实时任务 |
| `STRATEGY_BLOCK_PRODUCER` | 按顺序保留帧；队列满后生产端等待，可能影响同一 camera device（相机设备）的其他用例 | 每帧都必须处理且平均吞吐能跟上输入的任务 |

`KEEP_ONLY_LATEST` 是默认策略。`BLOCK_PRODUCER` 的默认队列深度为 6，深度包含正在分析的图像；加深队列只能吸收短时抖动，还会增加内存占用和结果等待时间，平均处理速度一旦低于输入速度，队列迟早会占满。


下面的 Analyzer 适合同步、耗时有界的实时识别，`analyzeFrame` 必须在返回前结束对图像的访问；`reportAnalysisFailure` 是业务提供的轻量、不抛异常的记录函数。ATrace 在当前线程标出处理区间；分析若走异步任务，要按下文的所有权约定另行组织；同步 section 留在登记它的线程里。

```kotlin
val analysis = ImageAnalysis.Builder()
    .setOutputImageFormat(
        ImageAnalysis.OUTPUT_IMAGE_FORMAT_YUV_420_888
    )
    .setBackpressureStrategy(
        ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST
    )
    .build()

analysis.setAnalyzer(analysisExecutor) { imageProxy ->
    Trace.beginSection("CameraX#analyze")
    try {
        analyzeFrame(imageProxy)
    } catch (error: Exception) {
        // 业务错误记录必须轻量且不抛异常。
        reportAnalysisFailure(error)
    } finally {
        try {
            imageProxy.close()
        } finally {
            Trace.endSection()
        }
    }
}
```

`ImageProxy.close()` 把底层图像归还 CameraX。1.6.1 的 `ImageProxy.getImage()` 是实验接口，需要显式启用 `ExperimentalGetImage`，返回的 `android.media.Image` 可能为空。多个 `ImageProxy` 可能共享同一个 `Image`，不要直接关闭这个 `Image`，否则其他持有者也无法再读图。漏关图像会让后续帧被丢弃或停住；在 `BLOCK_PRODUCER` 下，还可能影响 Preview 和其他绑定用例。

<!-- gracker-diagram: a249-10-synchronous-analysis-close -->
![同步Analyzer的访问和关闭责任](../../assets/diagrams/ch22/a249-10-synchronous-analysis-close.png)

图：最后一个任务停止访问后，由持有方调用 `ImageProxy.close()`，不要直接关闭底层 `Image`。

异步模型下，只有最后一个消费者确认停止访问之后，owner 才能调用 `ImageProxy.close()`。超时、取消或失败信号到来时，GPU、native 或异步模型可能仍在读图，关闭操作要挂在“访问已停止”这个信号上。更省心的做法是先把所需数据复制到自有、有界缓冲区，再及早关闭 ImageProxy；若要零复制持有原图，则明确任务接受/拒绝、完成、失败、取消确认和会话退出的回收协议，保证恰好一次关闭，并拒收旧会话结果。


### 5.1 格式转换也属于分析耗时

`YUV_420_888` 是默认输出。请求 `RGBA_8888` 时，CameraX 会在内部执行 YUV 到 RGBA 的转换，把结果放进第一个数据平面（plane），这段转换时间同样要计入分析成本。 1.6.1 还提供 NV21 输出；读取 YUV/NV21 必须依据各 plane 的 rowStride、pixelStride、crop 与旋转信息，紧密连续的宽×高数组只是一种假设。格式转换和旋转也可能使 ImageProxy 与其底层 Media.Image 的尺寸/布局不同，应按所用 API 的契约取数。

我们把分析预算至少分为：

- 等待 Analyzer 开始；
- 图像旋转、裁剪与格式转换；
- 模型预处理；
- 推理；
- 后处理与坐标映射；
- `ImageProxy` 持有总时间。

只记录模型的 `process()` 耗时，会低估应用消费者对相机管线的占用；实时任务还应记录输入帧数、实际分析帧数、主动跳过帧数和结果年龄。


### 5.2 降低分析负载的顺序

我们按影响范围逐步处理：

1. 只关心最新画面时用 `KEEP_ONLY_LATEST` 丢掉来不及分析的旧帧。它不会取消已经开始的推理，也不会清空应用自己排队的任务；
2. 减少输入尺寸，确认识别准确率仍满足产品要求；
3. 避免每帧分配 Bitmap、ByteArray 或大对象；
4. 直接使用 YUV plane，减少无必要的 YUV → RGB → Bitmap 转换；
5. 降低分析频率或依据场景变化触发分析；
6. 选择更轻的模型，并按所用运行时评估 CPU / GPU 等执行路径；NNAPI 已在 Android 15 废弃，新方案不把它当默认性能建议；
7. 只有必须逐帧处理时才使用 `BLOCK_PRODUCER`，并对队列等待时间设监控。

## 6. ImageCapture：捕获模式与拍照延迟

`ImageCapture` 的端到端延迟可能包含 3A、曝光、sensor readout（传感器逐行读出）、ISP、厂商多帧处理、JPEG / DNG 编码、应用回调和存储写入。从 `takePicture()` 到回调只拿到一个总数时，我们还得往下拆，才知道是哪一段变慢。

### 6.1 三种捕获模式

- `CAPTURE_MODE_MINIMIZE_LATENCY`：默认值，优先减少捕获延迟；
- `CAPTURE_MODE_MAXIMIZE_QUALITY`：允许设备选择更重的画质路径；
- `CAPTURE_MODE_ZERO_SHUTTER_LAG`：实验能力，目标是复用时间戳接近 `takePicture()` 调用时刻的历史帧，再执行 reprocess（把已捕获图像作为输入重新处理）。

ZSL 这个名称只表达“优先复用历史候选帧”的捕获策略，文件是否立即可得要看后续流程。公开文档描述的能力与 CameraX 1.6.1 的具体实现要分开对待：设备能力、用例组合和单次 ring 取帧都可能让请求降级，固定实现见 6.4。

### 6.2 把拍照延迟拆成可解释的时间点

建议记录：

| 时间点 | 说明 |
|---|---|
| 用户触发 | 产品定义的起点 |
| 捕获请求提交 | 区分应用调度与相机等待 |
| shutter / sensor timestamp | 曝光对应的采集时刻 |
| 静态拍照缓冲区可读 | HAL / ISP 输出完成 |
| 编码结果可用 | JPEG、DNG 或内存图像完成 |
| 文件写入完成 | 包含存储与 MediaStore 工作 |

弱光下曝光时间增长是预期现象，HDR（高动态范围）、夜景、Extensions 等多帧处理也会拉长 ISP / 厂商算法段；文件写入慢时，相机数据可能已经完成，这时优化方向应转向编码、磁盘或 `ContentResolver`。


### 6.3 Android 17 RAW14 与 CameraX RAW 的对应关系

Android 17 / API 37 新增了 `ImageFormat.RAW14`，表示紧密打包的单平面 14 位传感器原始数据，设备还必须公布相应输出能力。CameraX 1.6 的 RAW / RAW+JPEG 能力则通过 `ImageCaptureCapabilities` 和 CameraX 输出格式表达——CameraX 支持 RAW，同它是否把平台 `RAW14` 暴露给应用，是两件要分开验证的事。

业务需要指定 `RAW14`、精确管理 RAW Surface、手动请求参数或读取底层格式时，应使用 Camera2 并查询 `StreamConfigurationMap` 与相机特征；普通 DNG 拍摄则先查询 CameraX 的输出格式能力再决定开启，只看 API level 是不够的。


### 6.4 CameraX 1.6.1 ZSL：3 帧 ring 与 CameraPipe 重处理

6.1 讲的是公开的模式偏好；这一节我们把 CameraX 1.6.1 的一次请求逐段拆开，从能力检查到 `PRIVATE` 候选帧、CameraPipe `InputRequest`，再到资源回收。升级 CameraX 后，ring 容量、quirk、过滤条件与后端路径都要重新核对。

#### 能力预筛选、会话校验与禁用条件

下面的示例用于在构建 `ImageCapture` 前选择拍照模式：

```kotlin
@androidx.annotation.OptIn(ExperimentalZeroShutterLag::class)
fun buildImageCapture(cameraInfo: CameraInfo): ImageCapture {
    val captureMode = if (cameraInfo.isZslSupported) {
        ImageCapture.CAPTURE_MODE_ZERO_SHUTTER_LAG
    } else {
        ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY
    }

    return ImageCapture.Builder()
        .setCaptureMode(captureMode)
        .setFlashMode(ImageCapture.FLASH_MODE_OFF)
        .build()
}
```

这段代码只完成能力选择。最终能否建立 ZSL 会话，还要等 CameraX 合并所有用例配置、检查流组合之后才知道。

在 CameraX 1.6.1 的 Camera2 实现中，`CameraInfoAdapter.isZslSupported()` 主要检查两项：

- CameraCharacteristics 包含 `REQUEST_AVAILABLE_CAPABILITIES_PRIVATE_REPROCESSING`；
- 当前设备没有命中 `ZslDisablerQuirk` 兼容性特例。

ZSL 从 CameraX 1.2 起提供，需要显式启用 `ExperimentalZeroShutterLag`。系统至少要达到 Android 6.0（API 23）。设备不支持时，CameraX 回退到 `CAPTURE_MODE_MINIMIZE_LATENCY`。

`isZslSupported()` 不检查闪光灯模式、`VideoCapture`、Camera Extension 或分辨率策略。最终选中的 `Surface` 能否同时配置，还要看流组合检查结果。

可以把判定分成三层：


| 层次 | 典型检查 | 失败结果 |
|---|---|---|
| 设备能力 | API 23 及以上、支持 `PRIVATE_REPROCESSING`、无禁用兼容性特例 | 不宣称支持 ZSL |
| 会话配置 | `PRIVATE` 输入尺寸有效、支持 `PRIVATE → JPEG`、用例组合可配置 | 可能跳过 ZSL 输入流配置，也可能配置失败 |
| 单次拍照 | 按公开约定将闪光灯设为 `OFF`，环形队列中有带完整元数据的合格帧 | 取不到候选帧时走非重处理请求；已开始构建重处理请求后出错则可能拍照失败 |

##### CameraX 1.6.1 的禁用与兼容性条件

遇到以下情况，ZSL 可能被禁用、跳过，或在配置阶段失败：

- 绑定 `VideoCapture`；
- 启用 Camera Extension；
- 闪光灯模式设成了 `FLASH_MODE_OFF` 以外的值（`ImageCapture` 公开约定）；
- 请求高分辨率优先模式，导致 `OPTION_ZSL_DISABLED` 被设置；
- 命中 `ZslDisablerQuirk` 设备特例；
- 设备没有 `PRIVATE_REPROCESSING`；
- `StreamConfigurationMap` 没有可用的 `PRIVATE` 输入尺寸，此时还要排查设备报告的能力是否一致；
- `getValidOutputFormatsForInput(PRIVATE)` 不包含 JPEG；
- 拍照时环形队列为空，或取出的图像缺少匹配的捕获结果。

闪光灯模式会影响单次请求。1.6.1 的 `CameraControlAdapter.setFlashMode()` 针对 `ON` 和 `AUTO` 设置 ZSL 禁用标志。CameraX 可以保留已建立的可重处理会话，切回 `OFF` 后不必仅为这次切换重建会话。这段判断没列出 `FLASH_MODE_SCREEN`，不能据此推断屏幕闪光支持 ZSL。用例配置、设备能力或兼容性特例不允许 ZSL 时，`ZslControlImpl` 可以直接跳过输入流配置。


CameraX 1.6.1 的兼容性特例列表包含若干 Samsung Fold4、S22、S24 型号和 Xiaomi Mi 8，原因是重处理图像可能出现颜色异常或变焦冻结；机型名单属于库版本的实现细节，升级 CameraX 后应重新检查相应版本的 `ZslDisablerQuirk`。

#### `PRIVATE` output、input Surface 与 reprocessable session

##### 输入格式与合法输出

`ZslControlImpl` 把 ZSL 格式固定为 `ImageFormat.PRIVATE`。它从：

```text
StreamConfigurationMap.getInputSizes(ImageFormat.PRIVATE)
```

选择面积最大的输入尺寸，然后确认：

```text
getValidOutputFormatsForInput(ImageFormat.PRIVATE)
```

包含 `ImageFormat.JPEG`。

这里有个容易漏看的失败点。`getInputSizes()` 的契约是返回非空尺寸数组，格式不可用时返回 `null`。1.6.1 的 `addZslConfig()` 直接调用 `getInputSizes(FORMAT).toList().maxBy { it.area() }`。如果设备声明了 `PRIVATE_REPROCESSING`，查询却返回 `null`，就会在转列表前触发非空检查；若设备违反契约返回空数组，`maxBy` 会抛出 `NoSuchElementException`。两种情况都到不了后面的 `size == null` 日志分支。遇到绑定异常，先核对设备报告的输入格式、尺寸和异常栈。

这些查询解决两个不同问题：


- 输入尺寸决定哪一种 `PRIVATE` 图像可以送回设备；
- 输入/输出格式映射决定这种输入能否重处理成 JPEG。

`PRIVATE` 表示应用不读取图像的像素布局：CameraX 持有的是 `Image` 与 `GraphicBuffer` 句柄以及元数据，设备端按照实现定义的缓冲区契约处理。因此这批缓冲区的物理内存，用“宽 × 高 × 固定每像素字节数”是算不准的。

##### 同一 session 的候选输出与重处理输入

CameraX 会创建一个 `MetadataImageReader`，把它的 `Surface` 加入重复请求的输出目标。这路输出会持续接收可作为候选帧的 `PRIVATE` 图像。

CameraX 还会为会话设置宽、高和格式相同的 `InputConfiguration`。Camera2 建立可重处理捕获会话后，会话会暴露一个输入 `Surface`。CameraPipe 在这个输入 `Surface` 上创建 `ImageWriter`，供拍照时把候选图像送回相机设备。

结构可以画成：

```text
regular repeating request
  ├─ preview output → PreviewView / Surface
  └─ ZSL PRIVATE output → MetadataImageReader → ZslRingBuffer

selected PRIVATE Image
  → ImageWriter → session input Surface
  → reprocess request
  → JPEG output Surface
```

上半部分仍是传感器采集，下半部分以已有缓冲区为输入，不再触发新的传感器曝光。

<!-- gracker-diagram: a249-18-zsl-output-input-loop -->
![候选输出与重处理输入属于同一会话](../../assets/diagrams/ch22/a249-18-zsl-output-input-loop.png)

图：会话输入接收 `PRIVATE` 历史图像，JPEG 是重处理输出。

#### 三帧 ring、元数据匹配与 3A 过滤

##### 图像与 metadata 先按 timestamp 配对

`MetadataImageReader` 同时监听 `ImageReader` 和 `CameraCaptureCallback`。图像与 `CameraCaptureResult` 的到达顺序可能不同，它会根据时间戳把二者配成一个带有 `ImageInfo` 的 `ImageProxy`。

匹配成功后，`ZslRingBuffer` 才读得到相应的 AF、AE、AWB 状态。图像和捕获结果长时间配不上时，旧数据会被清理；所以 `ImageReader` 回调到达，离“环形队列中已有可重处理帧”还差一次成功的匹配。


##### AF、AE、AWB 决定候选资格

`ZslRingBuffer.isValidZslFrame()` 的条件是：

- AF（自动对焦）为 `LOCKED_FOCUSED` 或 `PASSIVE_FOCUSED`；
- AE（自动曝光）为 `CONVERGED`；
- AWB（自动白平衡）为 `CONVERGED`。

任一条件不满足，`ImageProxy` 都会立即关闭，进不了环形队列。这一步只依据枚举状态过滤元数据，并不分析图像内容；弱光下 AE 长时间不收敛、连续对焦扫描、快速切换场景或元数据缺失，都可能让环形队列为空。


##### ring、ImageReader 与 input 的三个上限

CameraX 1.6.1 源码中出现了三个含义不同的缓冲区数量：

| 名称 | 数值 | 约束对象 |
|---|---:|---|
| `RING_BUFFER_CAPACITY` | 3 | 可供 ZSL 选择的合格 `ImageProxy` 数量 |
| `ZslControlImpl.MAX_IMAGES` | 9 | 传给 `MetadataImageReader` 的图像上限，源码中为环形队列容量的 3 倍 |
| CameraPipe 输入端 `maxImages` | 1 | 会话输入 `Surface` 上的 `ImageWriter` 可同时 dequeue 的图像数；不能等同整个下游在途 buffer 总数 |

“ZSL 缓存 3 帧”只描述环形队列的容量；至于整个相机处理流水线，预览、JPEG、ZSL 输出、HAL 处理中的缓冲区、`ImageReader` 和输入流各有自己的队列约束，`GraphicBuffer` 驻留量要逐条流统计。


##### 当前实现的候选帧选择

`ZslRingBuffer` 继承自 `ArrayRingBuffer`。新帧通过 `addFirst()` 加入，`dequeue()` 通过 `removeLast()` 取出；容量已满时，会先移除并关闭队尾最旧的帧。

按这段实现，CameraX 1.6.1 的行为是：

1. 监听器每次通过 `acquireLatestImage()` 取得当时最新的已匹配图像；
2. 图像先经过 AF、AE、AWB 过滤；
3. 环形队列最多持有 3 帧；
4. 拍照时取出当前队列里最早保留的合格帧。

`ImageCapture` 的 API 注释说，目标是交付时间戳最接近 `takePicture()` 调用时刻的中间结果。1.6.1 的这段选帧代码按入队顺序取帧，没有按时间差遍历候选，也没有做清晰度评分或运动补偿。排查具体版本时，我们以该版本源码和实测 `SENSOR_TIMESTAMP` 为准。

<!-- gracker-diagram: a249-22-fifo-candidate-order -->
![当前ring按FIFO取最早保留候选](../../assets/diagrams/ch22/a249-22-fifo-candidate-order.png)

图：1.6.1 按入队顺序取出最早保留的合格帧。

#### CameraPipe 怎样构造并回收重处理请求

CameraX 1.6.1 的 Camera2 后端已经迁移到 CameraPipe。较早资料里常见的 `androidx.camera.camera2.internal.*` 路径在这个版本已经对不上号，核心实现位于 `androidx.camera.camera2.adapter` 和 `androidx.camera.camera2.pipe.compat`。

##### `CaptureConfigAdapter` 生成 InputRequest

捕获配置的模板为 `TEMPLATE_ZERO_SHUTTER_LAG`，且用例和闪光灯设置未禁用 ZSL 时，`CaptureConfigAdapter` 会尝试从环形队列取出一帧。

取帧成功后，它完成三件事：


1. 从 `ImageProxy.imageInfo` 取回匹配的 `CameraCaptureResult`；
2. 把底层 `Image` 包装为 CameraPipe 的图像对象；
3. 把图像与相应的 `FrameInfo` 组合成 `InputRequest`。

如果没取到帧，或 `retrieveCameraCaptureResult()` 返回 `null`，`inputRequest` 仍为空。`getStillCaptureTemplate()` 通常把 ZSL 模板换成 `TEMPLATE_STILL_CAPTURE`；非 LEGACY 设备的会话模板为 `TEMPLATE_RECORD` 时，优先用 `TEMPLATE_VIDEO_SNAPSHOT`。这里没有重处理输入。若已取到结果，但结果类型不对、底层 `Image` 或 `FrameInfo` 为空，构造 `InputRequest` 时的检查会直接失败。

##### ImageWriter 排入 session input

CameraPipe 会为可重处理会话的输入 `Surface` 创建 `ImageWriter`。在该版本的请求构建循环中，`Camera2CaptureSequenceProcessor` 先用源 TotalCaptureResult 创建 reprocess builder 并加入输出目标，再调用以下方法，把选中的历史帧排入输入队列：

```text
imageWriter.queueInputImage(selectedImage)
```

<!-- gracker-diagram: a249-25-reprocess-build-order -->
![先构造builder，再移交输入图像](../../assets/diagrams/ch22/a249-25-reprocess-build-order.png)

图：CameraPipe 先用源帧的 `TotalCaptureResult` 创建请求构建器，加入输出目标，再把历史帧交给 `ImageWriter`。

这一步把 CameraX 持有的 `PRIVATE` 图像排入 Camera2 会话的输入队列，全程既没有复制出应用可访问的位图，也没有把 JPEG 数据送回 HAL。 这是 API 层的图像移交描述，不承诺 ISP/驱动内部全程无拷贝；外部 Image 排入时还需要可用的 ImageWriter 输入槽，无空槽时该调用可能阻塞。

##### TotalCaptureResult 初始化 reprocess request

CameraPipe 从 `FrameInfo` 中解包同一源帧的 `TotalCaptureResult`，再调用以下方法创建重处理请求：

```text
cameraDevice.createReprocessCaptureRequest(totalCaptureResult)
```

设备利用原始捕获结果中的曝光、白平衡、镜头、裁剪和厂商元数据，按源图像的拍摄条件重处理。Camera2 要求输入来自同一台相机、同一个会话，构建请求时使用对应源帧的结果。按 Android 17 的 `CameraDevice` 契约，以共享模式打开的相机不支持 `createReprocessCaptureRequest()`，调用会抛出 `UnsupportedOperationException`。


创建请求构建器后，CameraPipe 会添加本次静态拍照的目标 `Surface`，通常是 CameraX 图像流水线的 JPEG 输出端，并写入 JPEG 方向、质量等请求参数。

##### 成功、失败、取消都要回收 input image

成功 `queueInputImage()` 后，底层 `Image` 的所有权已经交给 ImageWriter/下游，原 Image 不得继续访问，其状态等同已关闭；物理 buffer 何时被下游消费并归还，属于后续阶段的事。CameraX 仍需关闭 `ImageProxy` 包装以传播内部关闭通知，并为请求安装监听器，在以下路径共用一个原子引用：


- 请求完成；
- 请求失败；
- 请求中止；
- 完整捕获结果到达。

多个回调可能先后发生，`getAndSet(null)` 保证这一监听器对包装对象最多发起一次关闭。我们若自行实现 Camera2 ZSL，同样要在提交失败、会话关闭、请求中止和异常路径中按当前所有者回收资源；成功 queue 之后原 Image 就此封存，再读写属于越界；wrapper.close 只传播包装层的关闭通知，下游是否已释放缓冲区，要另行确认。

取不到候选帧和重处理提交失败要分开看。前者走非重处理请求。后者已经构造了 `InputRequest`，若 `createReprocessCaptureRequest()` 创建构建器失败，或随后的 `ImageWriter.queueInputImage()` 失败，本次捕获序列就无法构建。不能假定 CameraPipe 会自动重试普通拍照。


#### 候选帧也占用 stream buffer

环形队列持有未关闭的 `ImageProxy`，满队列淘汰和会话重置会关闭未选中的帧。选中帧在成功入队前仍由调用方负责，成功后 `Image` 所有权转到输入链路。包装层发出关闭通知时，下游可能仍在使用缓冲区。统计驻留量时，把候选输出与已移交的在途输入分开。


如果图像没有按预期关闭，可能出现：

- `MetadataImageReader` 达到 `maxImages`；
- ZSL 输出流没有空闲缓冲区；
- 重复请求被输出端背压拖慢；
- 预览、分析或其他共享 camera 资源出现连带延迟。

这类问题要按 [Camera 平台管线的逐 stream Buffer 方法](../../part2-performance/ch13-rendering-pipelines/10-camera-pipeline.md) 对每条流分别检查。预览正常只说明预览那一路没问题，ZSL 输出流和输入队列要单独检查。

#### 应用条件、降级与日志证据

##### 记录应用层条件

每次拍照至少记录：

- CameraX 版本；
- 相机 ID；
- `CameraInfo.isZslSupported()`；
- 拍照模式；
- 闪光灯模式；
- 已绑定的用例；
- Camera Extension 是否启用；
- 目标分辨率策略；
- `SENSOR_INFO_TIMESTAMP_SOURCE`；
- 按键的 `elapsedRealtimeNanos()`；
- 输出图像或捕获结果的传感器时间戳；
- 成功、失败和错误码。

这些字段能帮我们复现拍照条件，但单凭 `isZslSupported()` 和拍照模式，判断不了这次有没有用上历史帧。能拿到 Camera2 回调时，分两步看（API 23 起）：

1. 查 `CameraCaptureSession.isReprocessable()`，确认会话是否支持重处理。普通会话的 `getInputSurface()` 返回 `null`。
2. 找到这次拍照对应的 `CaptureRequest`，看 `isReprocess()`。返回 `true` 表示这条请求使用重处理输入，是否成功还要核对捕获结果或失败回调。不要拿预览的重复请求代替拍照请求。

计算图像年龄时，`SENSOR_INFO_TIMESTAMP_SOURCE_REALTIME` 下的 `SENSOR_TIMESTAMP` 可与 `elapsedRealtimeNanos()` 比较；来源为 `UNKNOWN` 时，没有可靠的时基映射就不要直接相减。ZSL 源帧可能早于按键，所以用采集时间减按键时间可能得到负值。按键到文件写完的延迟要另算。


##### 检查 CameraX 日志

CameraX 1.6.1 源码中可直接定位的诊断文本包括：

- `Private reprocessing isn't supported`；
- `Unable to find a supported size for ZSL`；
- `Unable to find a supported size for ZSL`（源码中的判空分支，不能靠它排除输入尺寸异常）；
- `Selected ZSL size`；
- `No such element`；
- `Queuing image ... for reprocessing to ImageWriter`；
- `Failed to create a ReprocessingCaptureRequest.Builder`。

`Selected ZSL size` 只表示选出了尺寸，后面还要检查 JPEG 输出和配置会话。`No such element` 表示这次从空队列取帧，和选尺寸时 `maxBy` 可能抛出的异常发生在不同阶段。`Queuing image` 打印在调用 `queueInputImage()` 之前，之后还可能出现 `Failed to queue image`。看到前一条日志，不能算入队成功，更不能算拍照成功。

#### CameraX 1.6.1 与 Android 17 的双版本边界

| 版本 | 相关边界 |
|---|---|
| Android 6.0（API 23） | Camera2 可重处理会话、`createReprocessCaptureRequest()` 和 `ImageWriter` 能力成为 CameraX ZSL 的系统基础 |
| CameraX 1.2.0 | `CAPTURE_MODE_ZERO_SHUTTER_LAG` 作为实验 API 引入 |
| Android 14（API 34） | 重处理请求的 `CONTROL_CAPTURE_INTENT` 默认设为 `STILL_CAPTURE`；更早版本由调用方显式设置 |
| CameraX 1.6.0 | Camera2 后端迁移到 CameraPipe，排障时应使用新的 adapter 与 pipe 实现路径 |
| CameraX 1.6.1 | 库侧锚点；固定 3 帧环形队列、`PRIVATE` 重处理、当前兼容性特例和降级逻辑均按该版本源码核对 |
| Android 17（API 37） | 平台源码锚点；Camera2 重处理、Camera3 输入流与 AIDL `CaptureRequest.inputBuffer` 均按 `android-17.0.0_r1` 核对 |

CameraX 是独立于 Android 系统发布的 Jetpack 库，同一台 Android 17 设备可以运行不同的 CameraX 版本。因此我们写分析报告时，要同时写明系统源码标签、厂商构建版本和 CameraX 版本。

## 7. VideoCapture：相机、编码、封装和存储是四段

看录像路径的性能，先记住 CameraX 1.6 的两个版本事实：

- 默认 Camera2 实现已迁移到 CameraPipe；
- `Recorder` 对 MP4 / 3GPP 默认创建 `Media3MuxerImpl`，WebM 仍走基于平台 `MediaMuxer` 的实现。

所以把所有录像尾部耗时都归到平台 `MediaMuxer` 已经站不住了，诊断时要记录 CameraX 版本与输出格式。

### 7.1 `QualitySelector` 的质量保证范围

`QualitySelector.getSupportedQualities(cameraInfo)` 从 CameraX 1.3.0 起已弃用。1.6.1 的旧接口固定查询 SDR。普通录像用 `Recorder.getVideoCapabilities(cameraInfo).getSupportedQualities(DynamicRange.SDR)` 查询，返回的质量档位适用于单独运行 `VideoCapture` 或 `Preview + VideoCapture`。再绑定 `ImageCapture` 或 `ImageAnalysis` 时，组合仍可能不受支持。

录 HDR 时，按目标动态范围重新查询。比如传入 `DynamicRange.HDR_UNSPECIFIED_10_BIT`，拿到的是所有匹配的 10 位 HDR 格式所支持档位的并集。列表里有 FHD，不代表每种格式都能录 FHD。选定具体格式后，再把防抖、效果和其他用例一起放进会话配置检查。

下面的选择器优先 1080p，其次 720p、SD，未命中列表时仅尝试低于 FHD 的质量；若不存在可用质量，应由产品处理不支持分支，不能悄悄回退到更高成本的 UHD。

```kotlin
val qualitySelector = QualitySelector.fromOrderedList(
    listOf(Quality.FHD, Quality.HD, Quality.SD),
    FallbackStrategy.lowerQualityThan(Quality.FHD),
)

val recorder = Recorder.Builder()
    .setQualitySelector(qualitySelector)
    .build()

val videoCapture = VideoCapture.withOutput(recorder)
```

选择器给出的是优先级和回退规则。绑定后我们仍要记录最终尺寸、帧率、dynamic range、编码器与输出 `MediaFormat`：`FHD` 只表示分辨率等级，具体编码格式和码率由配置与设备能力决定，把它当成固定 codec、码率或色彩格式会出问题。


### 7.2 丢帧按四段归因

| 段 | 观测 | 常见问题 |
|---|---|---|
| 相机输出 | sensor timestamp、相机输出间隔 | 曝光、HAL、ISP、会话配置、热限制 |
| 编码输入 | Surface 缓冲区队列、编码器输入节奏 | 输出组合、GPU 效果、编码器背压 |
| 编码输出 | MediaCodec / Codec2 输出时间戳 | codec 负载、关键帧、设备 quirk |
| 封装与写入 | Muxer 写入、文件大小、存储延迟 | 存储空间、文件系统、MediaStore、I/O 抖动 |

只看最终文件的时间戳间隔，区分不出相机漏产、编码器丢帧或时间戳修正；Perfetto 里我们要同时看 camera、codec、调度、频率和应用标记。


### 7.3 高速录像与多路输出

CameraX 1.6 的 `HighSpeedVideoSessionConfig` 已是稳定 API。先用 `Recorder.getHighSpeedVideoCapabilities(cameraInfo)` 查高速录像能力，返回 `null` 就不走高速模式。按所选质量构造高速会话配置，传给 `cameraInfo.getSupportedFrameRateRanges(sessionConfig)`，从返回的范围里选一个设到会话上。普通会话的帧率列表不能替代这次查询，绑定不支持的帧率范围会抛出 `IllegalArgumentException`。


1.6.1 的高速会话只包含 `VideoCapture` 和可选的 `Preview`。不要给这两个用例单独设目标帧率，录像镜像要关闭。预览跟随录像分辨率，不能另设分辨率选择器、目标尺寸或宽高比；也不能按录像帧率考核预览。高速会话不支持 `ViewPort` 和 `CameraEffect`。

普通会话同时请求高帧率、4K、HDR、防抖、分析或效果时，先检查组合能否绑定，再看 sensor mode、ISP、内存带宽、编码器和热预算。产品降级顺序由业务定义，例如：

- 保留录像，降低或关闭分析；
- 保留目标帧率，降低分辨率；
- 保留画质，降低帧率；
- 高温时关闭效果或稳定；
- 存储空间不足时及时结束并处理 `VideoRecordEvent.Finalize`。

这些策略没有跨设备的固定优先级，要用设备覆盖和场景测试来确定。

## 8. Extensions：把厂商算法当作独立工作模式

夜景 Night（夜景）、HDR、背景虚化 Bokeh（背景虚化）、人像润饰 Face Retouch（人像润饰） 等 Extensions 会建立扩展会话，并调用设备厂商实现。它们可能使用多帧采集、额外中间缓冲区和后处理线程，延迟、内存与热表现要在扩展会话里单独测，普通 `ImageCapture` 的数据参照价值有限。

CameraX 1.6 的 `ExtensionSessionConfig` 已是稳定 API。先用 `ExtensionsManager.isExtensionAvailable()` 检查目标相机和模式，再构造配置。绑定时用例列表不能为空，通常用 `Preview + ImageCapture`。通过 `getCameraInfo(cameraSelector, sessionConfig)` 取得对应的 `CameraInfo`，再查询 `isSessionConfigSupported(sessionConfig)`。如果选择器和会话配置找不到匹配的相机，`getCameraInfo()` 会抛出 `IllegalArgumentException`。

CameraX 1.6.1 的 `ExtensionSessionConfig` 不支持 `ImageAnalysis`，也不能为 `VideoCapture` 启用扩展。需要分析时，单独切回普通会话。1.7.0 已弃用 `ExtensionsManager.getExtensionEnabledCameraSelector()`，迁移时改用 `ExtensionSessionConfig`。


Android 17（API 37）起，Camera2 的 `CameraExtensionCharacteristics.isExtensionSupported(int)` 可以按相机 ID 查询已知的厂商自定义扩展模式，`getSupportedExtensions()` 不列出这类模式。一台设备支持某个模式，不能推到它的每个镜头上。需要的模式若无法用 CameraX 1.6.1 表达，再评估 Camera2。

我们记录 Extensions 测试时，至少包含：

- extension mode、相机 id 与 CameraX 版本；
- 预览首帧、拍照 shutter、图像可用与文件完成时间；
- 连续拍摄间隔与设备忙状态；
- 冷机和热稳定状态下的差异；
- 失败、不可用与普通模式回退；
- 内存、dma-buf 和厂商进程变化。

## 9. ML Kit、CameraEffect 与自研 GPU 管线

ML Kit 集成通常运行在 `ImageAnalysis` 消费端，CameraEffect 或自研 OpenGL / Vulkan 管线则可能位于预览、录像或拍照输出之间。两者的资源竞争方式不同：

- CPU Analyzer 会占用 CPU、内存带宽，并持有分析图像；
- GPU Analyzer 或效果会增加纹理导入、同步、shader（着色器程序） 与输出 Surface 的工作；
- GPU 模型或实际被委派到 GPU 的模型可能与预览效果争用 GPU 或内存；
- 逐帧 YUV → RGB 与 Bitmap 分配会增加 CPU、内存和 GC（垃圾回收） 压力；
- 结果覆盖层若每帧触发复杂 UI 重绘，还会增加宿主窗口的帧耗时。

如果从 1.6.1 升级到 1.7.0，想把 `ImageAnalysis` 的 `PRIVATE` 图像交给 GPU，先确认设备至少是 API 29，并用 `ImageAnalysis.getImageAnalysisCapabilities(cameraInfo).isOutputFormatSupported(ImageAnalysis.OUTPUT_IMAGE_FORMAT_PRIVATE)` 查询支持情况。`ImageProxy.getHardwareBuffer()` 本身要求 API 28，返回值可以为空；这不降低 `PRIVATE` 输出对系统版本的要求。

这种格式的 `getPlanes()` 返回空数组。开启输出图像旋转会在构建用例时抛出 `IllegalArgumentException`，调用 `toBitmap()` 也会抛出该异常。等 GPU 停止访问后，先关闭每次取得的 `HardwareBuffer`，再关闭 `ImageProxy`。

性能计时要覆盖从相机 timestamp 到结果显示的端到端延迟——即使模型推理很快，输入帧在队列里等得太久，用户看到的仍是旧结果。跨时间源计时先确认时基映射，结果还需带会话和帧标识，旧会话或已过期结果不得更新当前预览；预览镜像只改变显示坐标，分析缓冲区是否镜像要单独处理。

坐标转换同样要用 CameraX 提供的 rotation、crop rect 与 transformation 信息。直接拿传感器坐标绘制到 `PreviewView`，在裁剪、镜像和旋转场景会错位；为修错位反复复制或旋转 Bitmap，又会引入额外开销。


## 10. 热稳定与长时间测试窗口

相机持续运行会同时用到 sensor、ISP、DDR 内存、CPU、GPU、NPU（神经网络处理器）、编码器、显示与存储。短时间测试可能恰好处于高频状态；几分钟后，系统热管理策略可能调整处理器频率或设备算法，帧率和延迟分布也会随之变化。

长时间场景里，我们固定以下条件：

- 室温、充电状态、屏幕亮度和网络活动；
- 前后摄、分辨率、帧率、dynamic range 与稳定；
- Preview 承载方式、Analyzer 模型和效果；
- 录像编码设置与存储位置；
- 预热时间、总时长和系统热状态。

降级要由状态机控制。按可获得的热状态和实测信号设置不同的升降级阈值与最短驻留时间，避免温度在阈值附近时反复重绑会话。只降低应用线程优先级，通常解决不了 ISP、GPU、编码器或 DDR 的热限制。

从 API 29 起，普通应用可用 `PowerManager.addThermalStatusListener()` 监听系统热状态，测试结束后用 `removeThermalStatusListener()` 移除监听。热状态不等于具体传感器的温度。有些设备可能一直报告 `THERMAL_STATUS_NONE`，单凭这个值不能排除热限制。


公共 kernel 的 dma-buf 与 dma-fence 源码，分别回答“设备间如何共享同一缓冲区”和“设备间如何表达工作完成”。相机 sensor、ISP、频率和带宽策略通常位于厂商驱动、固件与 HAL，所以缺少厂商轨迹时，我们不把 kernel 调度等待直接写成 ISP 结论。

## 11. 性能观测：先定义时间点，再看工具

### 11.1 最小指标集

| 指标 | 起点与终点 | 需要关联的证据 |
|---|---|---|
| `ProcessCameraProvider` 初始化 | 请求 provider → provider 可用 | 应用标记（marker）、Binder、线程调度 |
| 绑定耗时 | `bindToLifecycle` → 会话可出帧 | CameraX 日志、camera configure、HAL |
| 首个相机输出 | 首个 repeating request（重复捕获请求）→ 首个有效输出 | camera ATrace、frame number（帧编号）、stream（输出流） |
| 首个可见预览 | 页面动作 → 包含首帧预览的显示帧 present | 应用标记、BufferQueue、SF / HWC；`SurfaceView` 查独立预览层，`TextureView` 查宿主窗口 |
| Analyzer 等待 | 图像可交付 → Analyzer 开始 | CameraX / 应用 marker |
| Analyzer 持有 | Analyzer 收到 → `ImageProxy.close()` | ATrace、计数器、异常路径 |
| 拍照延迟 | 用户触发 → shutter / 图像 / 文件 | 拍照回调（capture callback）、sensor timestamp、I/O |
| 录像稳定性 | 录制开始 → `VideoRecordEvent.Finalize` | camera、codec、Muxer、存储、热状态 |

平均值会隐藏首帧、弱光、切镜头和热限制的长尾，所以我们至少报告 p50、p95、p99、最大值、失败数与样本场景。p95 表示 95% 的样本不超过该值，p99 同理；样本量不足时直接说明，不要补造百分位。

### 11.2 Perfetto 需要哪些轨迹

CameraX 问题的基础采集通常包括：

- `camera`、`hal`：相机服务、请求与厂商可见切片；
- `gfx`、`view`、SurfaceFlinger frame：预览与界面显示；
- Binder、sched（线程调度）与 CPU 频率：跨进程调用、线程切换与算力变化；
- MediaCodec / Codec2：录像编码；
- thermal（热状态）、CPU / GPU / 内存频率：持续运行；
- 应用 ATrace：用于标出页面动作、绑定、Analyzer、拍照与录制状态。

FrameTimeline 从 Android 12 起可用，记录应用和 SurfaceFlinger 两侧的帧时间线。Perfetto 文档注明它尚不支持 `SurfaceView`。应用窗口没有 jank（卡顿帧），不能证明独立预览层没掉帧；还要关联相机输出与预览层的 present。`TextureView` 则要跟踪宿主 HWUI 如何采样纹理并提交窗口帧。

<!-- gracker-diagram: a249-36-trace-correlation-tracks -->
![Perfetto按生产、消费者和显示关联](../../assets/diagrams/ch22/a249-36-trace-correlation-tracks.png)

图：独立预览layer与应用窗口帧分开；以实际帧ID与时基映射关联。

[15.14 Android Camera 性能与 Perfetto 分析](../../part3-tools/ch15-other-tools/14-camera-performance-analysis.md) 给出了 Android 17 的 Perfetto 配置、CameraService 打开相机阶段、输出流首缓冲区、请求延迟直方图与 ZSL 时间点拆分，采集配置可作起点，但必须按设备实际支持的 atrace 类别、数据源与权限校验；缺失的厂商 ISP/GPU/thermal 轨迹要标为不可见。

### 11.3 内存必须分域

相机内存可能分布在：

- Java / Kotlin heap（托管堆）：业务对象、Bitmap、模型输入输出；
- native heap（原生堆）：CameraX、图像转换、codec、厂商库；
- GraphicBuffer / dma-buf：Preview、Analysis、录像与拍照输出；
- GPU、ISP、codec 与厂商私有池；
- ZSL、Extensions 和多帧算法的候选图像。

进程 RSS（常驻物理内存）的增长，要经过归因才能对应到 `ImageAnalysis` 的队列大小。我们先确认未关闭的 `ImageProxy`、Bitmap 分配和 native heap，再结合 dma-buf、Surface 与厂商数据判断。 共享映射可能在多个进程中重复计入 RSS；唯一物理占用以去重后的数据为准。PRIVATE 格式的步长、对齐、压缩与多平面布局需按实际分配数据核实。


## 12. CameraX、Camera2Interop 与 Camera2 的选择

### 12.1 CameraX 适合的范围

以下场景通常留在 CameraX：

- Preview、普通拍照、扫码、文档扫描和常规录像；
- 可以通过 `SessionConfig`、分辨率、帧率、回压与降级表达需求；
- 需要 CameraX 的生命周期、quirk 与设备兼容处理；
- 轨迹显示问题位于 Analyzer、应用 UI、编码或存储，而非抽象能力缺失。

CameraX 1.6 的 CameraPipe 和稳定 `SessionConfig` 已经覆盖比旧版本更宽的高级配置范围，迁移到 Camera2 之前，我们先确认当前稳定版是否已有对应能力。

### 12.2 Camera2Interop 的边界

CameraX 1.6.1 的 `Camera2Interop` 需要显式启用 `ExperimentalCamera2Interop`。通过 `Camera2Interop.Extender` 可以设置部分 `CaptureRequest` 选项，也可以用 `setSessionCaptureCallback()` 观察拍照请求和结果。回调里可以查询会话属性，但自行提交或停止请求、关闭会话、挂接新 Surface，都会让 CameraX 无法再保证会话状态。

`setCaptureRequestOption()` 会覆盖 CameraX 为同一个键设置的值，可能干扰 `CameraControl` 和 3A。帧率、防抖等参数也要和特性组一起检查。设置成功只表示参数进入了配置，设备是否接受、效果如何，仍要对照 `CaptureResult` 和实测。

升级到 1.7.0 时，`Camera2Interop.Extender`、`Camera2CameraControl`、`Camera2CameraInfo` 和 `CaptureRequestOptions` 已弃用。新代码可用稳定的 Camera2Interop V2，按作用范围把配置逻辑传给 `Camera2Interop` 的 `forUseCase`、`forImageCapture`、`forSessionConfig` 或 `forCameraControl` 工厂方法。V2 无需上述实验注解，1.6.1 没有这套工厂方法。

### 12.3 需要 Camera2 的明确条件

出现以下需求时再评估 Camera2：

- 精确创建 `OutputConfiguration`、输入 / reprocess 会话或物理相机输出；
- 使用 Android 17 `updateOutputConfigurations()` 管理既有输出 Surface；
- 指定 API 37 `RAW14` 或读取 CameraX 未暴露的格式；
- 管理 vendor tag（厂商自定义相机元数据键）、厂商自定义 Extension 或细粒度手动曝光；
- 使用 CameraX 无法表达的 Surface 组合、高速模式或请求序列；
- 已有轨迹证明瓶颈来自 CameraX 配置选择，且 Camera2 能给出不同的可支持配置。

改用 Camera2，设备能力查询、生命周期、会话恢复、quirk 和错误处理就都交回应用维护。性能收益必须用相同 camera id、输出组合、分辨率、帧率、dynamic range、预热状态和首帧定义来对比。


## 13. 一条可执行的排查顺序

遇到预览卡顿、拍照慢、分析延迟或录像掉帧，我们按下面的顺序缩小范围：

1. 记录 Android build、CameraX 版本、camera id、用例组合和实际输出配置；
2. 仅绑定 Preview，建立首帧与稳定帧间隔基线；
3. 加入 ImageCapture，观察是否发生会话重配及 Preview 变化；
4. 加入 ImageAnalysis，记录 Analyzer 等待、处理和持有时间；
5. 录像场景加入 `VideoCapture`，重新检查完整组合；扩展拍照场景则移除分析和录像，单独检查并绑定 `ExtensionSessionConfig`；
6. 分别降低分析尺寸、录像质量或效果负载，每次只改一个变量；
7. 采集 Perfetto，把 camera output、消费者和显示时间轴对齐；
8. 复测长时间热稳定状态；
9. CameraX 无法表达目标会话时，评估 Camera2；若怀疑瓶颈在 CameraX 的配置选择，先用相同配置做对照，再单独改变要比较的选项。

排查结论要能回答三个问题：慢在哪一段、哪个持有方在等待、哪项配置改变了结果。“CameraX 慢”“设备差”或“HAL 卡住”这样的结论，指导不了任何修复。


## 14. 全文小结

决定 CameraX 性能的是完整的 UseCase 组合，而不是某个单独参数或“多一层封装”。我们先固定平台与库版本，验证会话能否支持，再分别追踪 Preview、ImageAnalysis、ImageCapture 和 VideoCapture 的生产者、消费者、缓冲区持有与最终时间点。

CameraX 1.6 的 CameraPipe 仍运行在 Camera2、相机服务和 HAL 之上。库负责用例协商、生命周期和设备兼容，应用要分别观察分析、效果、编码、存储和显示。若需求超出 CameraX 能表达的范围，选 Camera2 是为了获得对应的控制能力。若只为提速而迁移，就要用对照测试证明接管请求和会话后能改善已定位的瓶颈。

## 15. Android 17 / CameraX 1.6.1 源码锚点

### CameraX 1.6.1

- [`Camera2Config.kt`](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-camera2/src/main/java/androidx/camera/camera2/Camera2Config.kt)：默认 CameraPipe 配置；
- [`PreviewView.java`](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-view/src/main/java/androidx/camera/view/PreviewView.java)：实现模式、实际回退条件与预览状态；
- [`ImageAnalysis.java`](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-core/src/main/java/androidx/camera/core/ImageAnalysis.java)：回压策略、默认队列深度与图像归还责任；
- [`SessionConfig.kt`](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-core/src/main/java/androidx/camera/core/SessionConfig.kt)：用例、帧率、特性组与会话配置；
- [`Recorder.java`](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-video/src/main/java/androidx/camera/video/Recorder.java)：质量选择、编码结果消费与 Muxer 实现选择。

### Android 17 平台

- [`CameraDevice.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/hardware/camera2/CameraDevice.java)、[`CameraCaptureSession.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/hardware/camera2/CameraCaptureSession.java)：Camera2 会话与 API 37 动态输出更新；
- [`Camera3Device.cpp`](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/services/camera/libcameraservice/device3/Camera3Device.cpp)：请求线程、在途请求与 HAL 交互；
- [`Camera3Stream.cpp`](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/services/camera/libcameraservice/device3/Camera3Stream.cpp)、[`Camera3OutputStream.cpp`](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/services/camera/libcameraservice/device3/Camera3OutputStream.cpp)：输出缓冲区、fence、dequeue 与 queue；
- [`ICameraDeviceSession.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/camera/device/aidl/android/hardware/camera/device/ICameraDeviceSession.aidl)：Android 17 HAL 会话、请求、flush 与 stream 配置；
- [`ImageFormat.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/ImageFormat.java)：API 37 `RAW14`。

### Kernel 6.18

- [`dma-buf.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf.c)：跨设备共享缓冲区；
- [`dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c)、[`sync_file.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/sync_file.c)：fence 状态、等待、回调与 fd 接口。

## 16. 参考资料

- [CameraX 版本说明](https://developer.android.com/jetpack/androidx/releases/camera)
- [CameraX 架构](https://developer.android.com/media/camera/camerax/architecture)
- [CameraX 配置与多用例组合](https://developer.android.com/media/camera/camerax/configuration)
- [`PreviewView` 预览实现](https://developer.android.com/media/camera/camerax/preview)
- [`ImageAnalysis` 回压与图像归还](https://developer.android.com/media/camera/camerax/analyze)
- [CameraX ZSL](https://developer.android.com/media/camera/camerax/take-photo/zsl)
- [CameraX VideoCapture](https://developer.android.com/media/camera/camerax/video-capture)
- [录像质量查询的弃用说明](https://developer.android.com/reference/androidx/camera/video/QualitySelector)、[按动态范围查询质量](https://developer.android.com/reference/androidx/camera/video/VideoCapabilities)、[高速录像的配置限制](https://developer.android.com/reference/androidx/camera/video/HighSpeedVideoSessionConfig)
- [PreviewView 模式限制](https://developer.android.com/reference/androidx/camera/view/PreviewView.ImplementationMode)、[TextureView 合成路径](https://source.android.com/docs/core/graphics/arch-tv)、[Perfetto FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)
- [ImageProxy 取图与归还](https://developer.android.com/reference/androidx/camera/core/ExperimentalGetImage)、[HardwareBuffer 生命周期](https://developer.android.com/reference/androidx/camera/core/ImageProxy)
- [Camera2Interop 回调与迁移](https://developer.android.com/reference/androidx/camera/camera2/interop/Camera2Interop.Extender)、[扩展模式查询](https://developer.android.com/reference/android/hardware/camera2/CameraExtensionCharacteristics)
- [PowerManager 热状态监听](https://developer.android.com/reference/android/os/PowerManager)、[设备上热状态信号的局限](https://developer.android.com/games/optimize/adpf/thermal#device-limitations)
- [`SessionConfig`](https://developer.android.com/reference/androidx/camera/core/SessionConfig)
- [`ExtensionSessionConfig`](https://developer.android.com/reference/androidx/camera/extensions/ExtensionSessionConfig)
- [Android 17 Camera 更新](https://developer.android.com/about/versions/17/release-notes)
- [Camera2 API](https://developer.android.com/reference/android/hardware/camera2/package-summary)
- [13.10 Android Camera 平台管线：HAL3、Buffer、ZSL 与显示](../../part2-performance/ch13-rendering-pipelines/10-camera-pipeline.md)
- [15.14 Android Camera 性能与 Perfetto 分析](../../part3-tools/ch15-other-tools/14-camera-performance-analysis.md)

- [ImageWriter 图像移交契约](https://developer.android.com/reference/android/media/ImageWriter)
- [NNAPI 迁移说明](https://developer.android.com/ndk/guides/neuralnetworks/migration-guide)
- [输入尺寸返回约定](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/hardware/camera2/params/StreamConfigurationMap.java)、[CameraX 1.6.1 闪光灯判断](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-camera2/src/main/java/androidx/camera/camera2/adapter/CameraControlAdapter.kt)、[camera-camera2 1.6.1 AAR](https://dl.google.com/dl/android/maven2/androidx/camera/camera-camera2/1.6.1/camera-camera2-1.6.1.aar)（`classes.jar` 中的 `ZslControlImpl.addZslConfig`）。
- [固定版本 ZSL 控制](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-camera2/src/main/java/androidx/camera/camera2/adapter/ZslControl.kt)、[请求转换](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-camera2/src/main/java/androidx/camera/camera2/adapter/CaptureConfigAdapter.kt)、[CameraPipe 重处理](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-camera2-pipe/src/main/java/androidx/camera/camera2/pipe/compat/Camera2CaptureSequenceProcessor.kt)
- [固定版本 ZSL ring](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-core/src/main/java/androidx/camera/core/internal/utils/ZslRingBuffer.java)、[FIFO 容器](https://android.googlesource.com/platform/frameworks/support/+/987b9ac8585b31424a397206c492196dd163997b/camera/camera-core/src/main/java/androidx/camera/core/internal/utils/ArrayRingBuffer.java)：过滤条件与候选顺序。
