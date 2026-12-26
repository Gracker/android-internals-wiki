---
title: Android 17 / Android XR 空间 UI 与环境资产渲染性能
chapter: '13.13'
section: '13.13'
section_title: Android 17 / Android XR 空间 UI 与环境资产渲染性能
status: finalized
applicable_versions: Android XR；Compose beta02 / SceneCore、Runtime、ARCore 1.0.0；Android 17 (API 37)
last_verified: '2026-12-26'
last_idle_audit_at: '2026-12-26'
last_verified_against: Android 17 / API 37 与 android-17.0.0_r1 公共图形栈 / XR Compose 1.0.0-beta02 / XR Runtime、SceneCore、ARCore 1.0.0 / SceneCore 1.0.1 与 XR Compose 1.0.0-rc02 泄漏修复说明 / XR Projected 1.0.0-alpha14 / Compose Glimmer 1.0.0-alpha22 / Unity Android XR Extensions / OpenXR 1.1 / android17-6.18-2026-06_r6
last_review_finalize_at: '2026-10-07'
confidence: high
tags:
  - android-xr
  - jetpack-xr
  - compose
  - rendering
  - assets
related_chapters:
- '2.1'
- '2.7'
- '13.1'
- '13.4'
- '13.5'
- '13.6'
- '13.12'
- '22.3'
- '25.1'
sources:
- type: internal-reference
  path: rendering_pipelines/S01_rendering_types_overview.md
  role: Android 2D panel、Surface/Buffer 与最终 display present 的证据边界
- type: internal-reference
  path: S05_mixed_rendering_architecture/source.md
  role: 宿主面板、独立 Surface 与多 Layer 混合场景的 Producer/Consumer 边界
- type: official
  path: https://developer.android.com/develop/xr
  role: Android XR 设备形态、SDK 与工具总入口
- type: official
  path: https://developer.android.com/blog/posts/updates-to-the-android-xr-sdk-introducing-developer-preview-4
  role: Android XR SDK Developer Preview 4 版本边界
- type: official
  path: https://developer.android.com/develop/xr/jetpack-xr-sdk
  role: Jetpack XR SDK 组成与开发预览状态
- type: official
  path: https://developer.android.com/develop/xr/jetpack-xr-sdk/ui-compose
  role: Compose for XR、SpatialPanel、Subspace 与互操作边界
- type: official
  path: https://developer.android.com/develop/xr/jetpack-xr-sdk/add-subspace
  role: Subspace 只在 spatialization enabled 时渲染及 Home/Full Space 边界
- type: official
  path: https://developer.android.com/develop/xr/jetpack-xr-sdk/add-3d-models
  role: glTF 2.0、SpatialGltfModel、SceneCore entity 与资源加载
- type: official
  path: https://developer.android.com/develop/xr/jetpack-xr-sdk/optimize-environment-assets
  role: 80 MB、10,000 vertices、200 m、KTX2 与 IBL 资产指导
- type: official
  path: https://developer.android.com/develop/xr/jetpack-xr-sdk/add-environments
  role: Full Space、SpatialEnvironmentPreference、geometry、IBL 与 passthrough
- type: official
  path: https://developer.android.com/docs/quality-guidelines/android-xr
  role: Android XR 质量指南分流入口；具体性能项查 immersive / augmented 子页
- type: official
  path: https://developer.android.com/develop/xr/jetpack-xr-sdk/get-studio
  role: Android Studio 与 XR Emulator 工具边界
- type: official
  path: https://developer.android.com/develop/xr/unity/performance/androidxr-extension-settings
  role: Application Spacewarp、Vulkan subsampling 与 late latching
- type: official
  path: https://developer.android.com/develop/xr/unity
  role: Unity/OpenXR 的 Android XR 开发入口
- type: official
  path: https://developer.android.com/develop/xr/jetpack-xr-sdk/glasses/first-activity
  role: Projected Activity 在 host 上运行及 display/audio glasses 边界
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/xr-compose
  role: XR Compose beta02、历史构建记录、已知 SceneCore rc01 泄漏与 override
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/xr-runtime
  role: XR Runtime 1.0.0 与 suspend Session.create
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/xr/runtime/Session
  role: Session.create 的磁盘 I/O、工作线程示例和相机权限条件
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/xr-scenecore
  role: SceneCore 1.0.0、entity parent、AutoCloseable 资源、动画版本与 1.0.1 的资源回收修复
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/xr-arcore
  role: ARCore for Jetpack XR 1.0.0 与 RenderViewpoint API
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/xr-projected
  role: XR Projected 1.0.0-alpha14
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/xr-glimmer
  role: Compose Glimmer 1.0.0-alpha22
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/xr/scenecore/GltfModel
  role: SceneCore 1.0.0 只加载 binary glTF、AutoCloseable 资源语义
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/xr/scenecore/GltfModelEntity
  role: parent 默认 null 与 scene graph 可见性
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/xr/scenecore/SpatialEnvironment
  role: 应用环境偏好、生效状态和用户看到的透视不透明度
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/xr/scenecore/SpatialCapability
  role: APP_ENVIRONMENT 与 PASSTHROUGH_CONTROL 是两项独立能力
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/xr/scenecore/ImageBasedLightingAsset
  role: createFromZip 的预处理输入、公开重载与线程要求
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/xr/arcore/ArDevice
  role: deviceTracking 为 DISABLED 时 getInstance 的异常条件
- type: official
  path: https://developer.android.com/reference/kotlin/androidx/xr/arcore/RenderViewpoint
  role: left/right/mono viewpoint 的 pose、localPose 与 fieldOfView
- type: official
  path: https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html
  role: OpenXR 1.1 帧循环、swapchain 等待超时、按视图查询推荐尺寸与 Android 扩展事件
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
  role: Android 12 起的 FrameTimeline、App Actual Timeline 终点与 SurfaceView 覆盖限制
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java
  role: Android 2D panel 的应用起帧公共层
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp
  role: Android 2D panel 的 HWUI RenderThread 公共层
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp
  role: Android Surface Producer 的 queue/dequeue 公共层；不代表 OpenXR swapchain
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/ui/Fence.cpp
  role: Android native fence 用户空间封装
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c
  role: Android Buffer 异步完成与 wait 的通用内核边界；不描述 XR runtime 私有实现
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c
  role: 线程 Running、Runnable 与阻塞等待的通用调度边界
---

# Android 17 / Android XR 空间 UI 与环境资产渲染性能

空间 UI 的性能预算，是在传统 2D 布局与绘制之外，再加上姿态更新、双目显示、3D 资产和运行时合成。动手分析之前，我们先分清 Android XR 平台、Jetpack XR SDK 与设备运行时各自负责哪一段，然后分别给资源加载和每帧更新建立预算。

## Android XR 渲染需要区分哪些边界

分析 XR 上的性能问题，第一步是认清眼前的内容属于哪种运行形态。Android XR 覆盖多种运行形态，我们先把它们摆清楚。手机或大屏应用可以作为 compatible panel（兼容 2D 面板）运行。XR differentiated app 则可以在此之上增加 Subspace、空间面板、3D 模型、环境和感知能力。Unity/OpenXR 应用由引擎向 XR runtime 提交 swapchain image。display glasses 上的 Projected Activity 则运行在 companion host device（负责计算与连接的手机等伴随设备）上。


这些应用都受 CPU、GPU、内存、I/O 和功耗约束，但显示终点各不相同。以头显里的 2D 面板为例，我们在应用侧仍能观察 `Choreographer`、HWUI RenderThread 和 Surface buffer。XR runtime 负责空间放置和显示合成，还可能根据更新后的姿态修正已渲染的图像（reprojection）。Unity/OpenXR 则由应用或引擎驱动帧循环，通过 `xrWaitFrame` 与 runtime 同步，向 runtime 管理的 swapchain 图像写入内容。所以同样是找一帧，要先确认它走的是哪条路径；直接套用普通 View 的 `doFrame → DrawFrame → queueBuffer`，会看错对象。

动手分析时，我们先回答三个问题：


1. 当前内容属于 compatible 2D panel、Jetpack XR 空间内容、Unity/OpenXR，或 Projected/Glimmer；
2. 帧时间、资源加载和显示延迟分别在哪里观测；
3. 哪些数字是 Android XR 质量目标，哪些只是资产制作建议或工具观测值。

### 当前版本与源码基线

> 源码基线：AOSP `android-17.0.0_r1`，Android 17 / API 37；内核研究样本 `android17-6.18-2026-06_r6`，XR 设备可能使用其他内核分支。

Jetpack XR 各库独立于平台 tag 发布。下表列出本文分析代码时用的版本，另列截至 2026-12-26 与排查有关的变更；某个项目最终解析出哪一组依赖，以它自己的依赖树为准。本文未做目标设备性能实测。

| 组件 | 本文采用的公开版本 | 稳定性边界 |
| --- | --- | --- |
| Jetpack Compose for XR | `1.0.0-beta02` | 部分模型 API 仍是实验性的；`1.0.0-rc02` 另修复了球面内容的资源泄漏 |
| Jetpack SceneCore | `1.0.0` stable | `1.0.1` 修复了会话销毁后的资源泄漏；动画 API 与 `1.1.0-alpha01` 有区别 |
| ARCore for Jetpack XR | `1.0.0` stable | `ArDevice` 的获取条件和 `RenderViewpoint` 的位姿更新规则按稳定版核对，未采用 `1.1.0-alpha01` 的接口变更 |
| Jetpack XR Runtime | `1.0.0` stable | 公开的 `Session.create` 是挂起函数，仍有磁盘 I/O；`1.1.0-alpha02` 的会话复用变更另查发布说明 |
| Jetpack XR Projected | `1.0.0-alpha14` | audio/display glasses 投射 API 仍是 alpha |
| Jetpack Compose Glimmer | `1.0.0-alpha22` | 透明 display glasses UI 仍是 alpha |
| SDK 文档入口 | Developer Preview | Developer Preview 4 是一次 SDK 发布，具体库的稳定性以各自的发布说明为准 |


Compose for XR beta02 要求 Kotlin 2.2。它的 POM 依赖 Kotlin stdlib 2.2.20、Runtime `1.0.0-rc01` 和 SceneCore `1.0.0-rc01`。测资源常驻量前先查项目最终解析出的版本。如果选中了 SceneCore rc01，可以按 [beta02 的已知问题说明](https://developer.android.com/jetpack/androidx/releases/xr-compose#1.0.0-beta02) 显式改用 SceneCore `1.0.0`，排除该条目所指的泄漏。

<!-- gracker-diagram: ch13-13-04-known-dependency -->
![测资源前先修正已知依赖问题](../../assets/diagrams/ch13/ch13-13-04-known-dependency.png)

图：SceneCore 1.0.0 修复了 rc01 的已知泄漏。测量时要记下实际加载的库版本。

如果退出场景后内存还降不下来，先查哪些对象没释放。会话销毁后，如果 Split Engine 的渲染器连接和上下文引用仍被持有，GPU 和 DMA-BUF 分配就可能一直收不回来。[SceneCore 1.0.1](https://developer.android.com/jetpack/androidx/releases/xr-scenecore#1.0.1) 通过更新 `scenecore-spatial-rendering` 依赖的 `com.google.ar:impress` 修复了这处泄漏。球面或半球面视频还要查透视状态监听器：[Compose for XR 1.0.0-rc02](https://developer.android.com/jetpack/androidx/releases/xr-compose#1.0.0-rc02) 修复了 `SpatialExternalSurfaceBaseSphere` 持有 `SurfaceEntity` 的问题。退出前后的内存差值只能说明有资源没放掉；至于是哪一处在持有，分别查这两处。

构建条件也要按具体依赖核对。Compose for XR alpha14 发布说明里的 compileSdk 37 / AGP 9.2.0 是当时的变更记录。beta02 AAR 声明 `minCompileSdk=36`、`minAndroidGradlePluginVersion=8.9.1`，而 Glimmer alpha22 AAR 声明的下限分别是 37 和 9.1.0。两个包的 manifest 都写着 `minSdk=24`。项目还要满足其他传递依赖的构建要求；装得上只说明构建这一关过了，设备上有没有对应的 XR runtime 和空间能力，要另外确认。


公开 AOSP tag 可以验证 Android 的 HWUI、Surface、BufferQueue、fence 和调度公共层。未公开的 XR compositor 内部调用链没有可核对的源码，所以我们对 XR runtime 的描述，只覆盖 Jetpack、Unity/OpenXR 与质量文档公开的协议和责任划分。


## Android XR 在渲染体系中的位置

拿到一个 XR 应用，先看它落在质量指南的哪一条线上。当前质量指南把 immersive（XR headset / wired XR glasses）与 augmented（audio/display glasses）分成两条线。immersive 分三档：compatible mobile、compatible adaptive 和 differentiated。原来的 large screen 档，现在应改称 compatible adaptive。质量档描述适配程度，渲染管线是另一件事，所以工程分析里我们还要单列 Unity/OpenXR 与 Projected/Glimmer。


| 应用形态 | 内容如何进入 XR | 优先观察点 |
| --- | --- | --- |
| compatible mobile app | 现有 Activity 作为 2D 面板运行 | App 主线程、HWUI、SurfaceFrame、输入、启动与 resize |
| compatible adaptive app | 自适应 Activity 作为可调整面板运行；对应适用的 adaptive Tier 2 / Tier 1 | 2D 路径，加窗口尺寸、外设输入、多任务和状态恢复 |
| Jetpack XR differentiated app | Subspace、SpatialPanel、SceneCore entity、环境等进入 XR scene | 2D 面板 Buffer、Subspace layout、模型/纹理、scene attach、XR runtime |
| Unity / OpenXR | 引擎渲染 runtime swapchain image，经 `xrEndFrame` 等边界交给 runtime | simulation、render thread、GPU、swapchain wait/release、spacewarp/late latching |
| Projected / Compose Glimmer | Activity 在 host phone 运行，体验投射到 audio/display glasses | host CPU/GPU、projected display 状态、连接、眼镜输入与远端 present |

compatible panel 仍沿用 2D 应用的生产路径。Android 12 起，Perfetto 的 FrameTimeline 可以帮助定位应用侧的 SurfaceFrame。App 的 Actual Timeline 取 GPU 完成和应用向 SurfaceFlinger 提交帧这两个时刻中较晚的一个作为终点。这个终点之后，XR runtime 用了哪次姿态更新、怎样合成和重投影、用户何时看到画面，就要查 runtime、引擎或设备侧的记录了。

分析视频时，我们先确认看到的 slice 属于哪个 Surface。[Perfetto 的 FrameTimeline 文档](https://perfetto.dev/docs/data-sources/frametimeline) 明确把 `SurfaceView` 列为暂不支持。所以面板上有 App slice，只说明面板这一路在出帧，独立视频帧有没有按时交付要另找依据；反过来，trace 里缺少对应的 slice 时，视频也可能还在播。

下面的概念图只画责任交接；至于具体的进程、线程或 compositor 名称，公开 API 没有给出固定承诺：

```text
2D compatible / SpatialPanel
App UI → HWUI/Surface Buffer → XR scene/runtime → XR compositor/display

Jetpack XR 3D
App state → Subspace/SceneCore entity → model/material resources
          → XR scene/runtime → XR compositor/display

Unity/OpenXR
Simulation → RenderThread/GPU → OpenXR swapchain image
           → xrEndFrame → XR runtime/reprojection → display

Projected glasses
Host Activity/Compose → projected session/transport → glasses display/input
```


这四条路径可能共享 GPU 和显示资源，也可能由不同 runtime 实现。做 trace 分析时，我们从本帧的 producer、提交目标 surface/swapchain、姿态责任方和最终 present 责任方入手，顺着对象找最长的 slice。只按框架名去找，容易找错段。

对 compatible panel 与 `SpatialPanel`，可以沿用普通 Android 窗口的那套追踪方法，一路追到 `Choreographer`、HWUI、dequeue/queue、应用 Surface buffer 和 transaction。追到 XR scene/runtime 接收这一段，标准手机链路就到此为止：公开文档没有给出固定的 XR compositor 进程、latch slice 或最终 present fence 名称。


`SpatialExternalSurface`、SceneCore `SurfaceEntity`、视频和 Camera 内容，则按独立 producer/Surface 分别记录。它们可能与 2D panel 共享 GPU、带宽和 runtime 合成预算，但 panel 的 FrameTimeline 盖不住独立 Surface 的完整生产节奏。该 Surface 是否对应可见的 SurfaceFlinger Layer，要通过设备 trace 或 Layer 树确认，API 类名本身给不出这个答案。

<!-- gracker-diagram: ed13-13-producers-and-xr-evidence -->
![按生产对象补齐各自证据，再追 XR runtime 与显示](../../assets/diagrams/ch13/ed13-13-producers-and-xr-evidence.png)

图：compatible/SpatialPanel由UI/HWUI生产Surfacebuffer，按覆盖记录Choreographer/RenderThread/queue/fence；external Surface由codec/Camera等生产，独立追媒体/相机buffer与fence，API类名不保证对应SF Layer。SceneCore model为资源/entity/layout/animation，不套doFrame。三者可共享GPU/带宽/runtime预算，进入XR scene后的pose、合成、reprojection、显示需runtime/设备侧记录；公开API不固定compositor进程/线程/latch/fence名，AppSurfaceFrame不等最终光学显示。

## Jetpack XR SDK 的 UI 栈边界

Jetpack XR SDK 由一组覆盖 UI、scene、感知和 projected device 的库组成。各部分的生产路径不同，所以我们按内容类型分别看观察点：

| 内容类型 | 主要 API / 库 | 性能观察点 |
| --- | --- | --- |
| 2D View / Compose | 普通 Activity 内容、View interoperability、`SpatialPanel` | UI thread、recomposition/layout、HWUI、面板 Buffer cadence |
| Subspace layout / 附属 UI | `Subspace`、`SpatialRow`、`SpatialColumn`；`Orbiter` 提供附属 2D UI | 空间布局的 measure/layout、实体更新；Orbiter 内容的 2D 生产成本另计 |
| 3D 模型 | `SpatialGltfModel`、`GltfModel.create()`、`GltfModelEntity` / `SceneCoreEntity` | I/O、解析、纹理转码/上传、首次可见、动画与材质成本 |
| 外部媒体 Surface | `SpatialExternalSurface`、SceneCore `SurfaceEntity` | codec/Camera Producer、surface size、stereo shape、Buffer/fence |
| 空间环境 | `SpatialEnvironment`、glTF geometry、skybox、IBL ZIP | 环境切换、资产常驻、纹理带宽、Full Space；IBL 是 Image-Based Lighting（基于图像的光照） |
| 感知 | ARCore for Jetpack XR、`ArDevice`、`RenderViewpoint`、anchors/planes/depth | tracking state、数据新鲜度、感知 CPU、业务更新频率 |
| Display glasses | Compose Glimmer、Jetpack Projected | host Activity、projected display capability、输入与连接 |

`Subspace` 是 Compose for XR 中容纳空间布局的区域，只在 spatialization enabled 时渲染。在 Home Space 或非 XR 设备上，其中代码会被忽略，所以应用要准备适用的 2D 内容。`SpatialPanel` 把 2D 内容放进空间布局，`SceneCoreEntity` 把 SceneCore 实体接入 Compose for XR，`SpatialExternalSurface` 则承载媒体或其他 Surface producer。这三件东西的 producer、布局和消费路径各走各的，统计时分开算，“空间组件”这个标签盖不住差别。

<!-- gracker-diagram: ch13-13-11-spatialization-gate -->
![Subspace 的运行条件与内容选择](../../assets/diagrams/ch13/ch13-13-11-spatialization-gate.png)

图：先确认 spatialization，再分别核算面板、实体和外部 Surface。 Home Space / 非 XR 会忽略 Subspace 代码，适用的 2D 内容要先备好。

Compose beta02 的 `SpatialGltfModel` 和 `SpatialGltfModelState` 仍标记为 `ExperimentalSpatialGltfModelApi`，源码尚未恢复模型动画 API，所以旧 alpha 的动画示例先放一边。用 SceneCore `1.0.0` 或 `1.0.1` 时，`GltfModelEntity.getAnimations()` 仍需显式选择启用 `ExperimentalGltfAnimationApi`。

对照 `1.1.0-alpha01` 的源码，`getAnimations()` 已不需要这个标记，`GltfModelEntity` 也提供了 `stopAllAnimations()`。这个版本的 `loop` 写入仍是实验性的，`GltfAnimationStartOptions` 和 `start(options)` 已废弃，改用无参 `start()`。这些接口属于 `1.1.0-alpha01`，写 `1.0.0` 的代码时按上一段的写法来。


SceneCore `1.0.0` 的公开工厂 `GltfModelEntity.create()` 默认 `parent = null`。沿用默认值时，实体创建成功也没挂入 scene graph（用父子关系组织空间实体的场景树）。要显示模型，可以在创建时传入 `session.scene.activitySpace` 等 parent，或随后设置 `entity.parent`。挂上去仍看不到模型时，我们再依次查：父节点是否接入场景、实体及祖先是否启用、当前空间能力是否允许显示 3D 内容，以及模型是否在视野内。


`rememberSpatialGltfModelState()` 返回的 state 由 Compose 管理，忘记或放弃该 state 时会调用 `close()`；手工构造的 state 由调用方负责关闭。beta02 中这个 `close()` 仍是预留的空实现，它的调用时间也就说明不了 GPU 资源什么时候释放。SceneCore 的 `GltfModel` 和 `ImageBasedLightingAsset` 则各自提供主线程 `close()`，也有 GC 清理后备。宜明确唯一所有者，在全部使用结束后关闭，避免重复关闭与关闭后继续使用。

`entity.parent = null` 只是把实体移出场景树，清理强引用和关闭资产是另一层工作。stable 1.0.0 的 `Entity.dispose()` 为 library-group 限制且已废弃，业务代码别照旧示例调用。这些操作的返回只代表调用完成；GPU 常驻内存是否随之归零，单凭 CPU 事件看不出来。

<!-- gracker-diagram: ch13-13-14-asset-owner -->
![资源清理由谁负责](../../assets/diagrams/ch13/ch13-13-14-asset-owner.png)

图：remember state、手工 state 与 SceneCore 资产按各自契约管理。 beta02 的 state close 是空实现；显存是否即时归零，CPU 清理调用说了不算。

业务代码要锁定具体依赖版本；写诊断记录时，我们把 `xr.compose`、`xr.runtime`、`xr.scenecore`、`xr.arcore`、`xr.projected` 与 `xr.glimmer` 的完整版本一并写明。

## 空间环境资产的成本构成

看环境资产的成本，我们先看 `SpatialEnvironmentPreference` 里装了什么。`SpatialEnvironment` 管理应用的空间环境偏好。按 SceneCore stable 1.0.0 的模型，`SpatialEnvironmentPreference` 接收一个 `ImageBasedLightingAsset` 和一个 glTF geometry，每份偏好最多提供一份 lighting asset 和一份 geometry。用户直接看到的 skybox texture（包围场景的远景纹理）放在 geometry 资产中，独立 IBL ZIP 用于 lighting、reflection 与 specular（镜面反射高光）计算。


应用环境只在 Full Space 可见。设置了 `preferredSpatialEnvironment` 却看不到背景，我们先查 `session.scene.spatialCapabilities` 是否包含 `SpatialCapability.APP_ENVIRONMENT`，再看 `session.scene.spatialEnvironment.isPreferredSpatialEnvironmentActive`。如果应用环境尚未启用，系统会等到允许切换背景且具备这项能力时再应用偏好。用 `addSpatialEnvironmentChangedListener` 可以跟踪生效状态的变化；回调只说明偏好何时生效，和画面实际显示时间是两回事。

偏好本身为 `null` 时，显示系统默认环境。偏好非空时，`geometry = null` 表示黑色空环境，`imageBasedLightingAsset = null` 表示不提供 IBL。

偏好已经生效，背景仍可能被 passthrough（相机拍到的现实世界画面）挡住。应用能否控制透视要另查 `SpatialCapability.PASSTHROUGH_CONTROL`。系统可以覆盖应用请求的 `preferredPassthroughOpacity`，排查遮挡要读 `currentPassthroughOpacity`。实际值为 `1.0f` 时，透视画面会完全遮住环境几何体和天空盒。

<!-- gracker-diagram: ch13-13-16-environment-apply -->
![环境偏好、生效与遮挡](../../assets/diagrams/ch13/ch13-13-16-environment-apply.png)

图：配置偏好离实际显示还有几步，空间能力、active 与 passthrough 都要核对。 null preference 与空 geometry 是两种含义；passthrough 能力另查。

Jetpack XR 从 alpha04 起调整了环境资产的组织方式。[环境优化指南](https://developer.android.com/develop/xr/jetpack-xr-sdk/optimize-environment-assets) 明确指出，这项变更影响兼容性。原先设置了空间环境的应用需要迁移，把用户看到的天空盒纹理和光照数据分开准备。

| 资产 | 用途 | 官方建议的边界 |
| --- | --- | --- |
| 环境几何体和天空盒纹理 | 指南列出 `.glb` / `.gltf`；用 SceneCore `1.0.0` 加载时交付 `.glb` | 几何文件建议不超过 80 MB；近处网格更密、远处更稀；每个几何分块建议不超过 10,000 个顶点 |
| IBL ZIP | 光照、反射和镜面高光计算 | 用 `cmgen` 预处理与天空盒匹配的 HDR EXR。指南要求 EXR 宽高比为 2:1、各边尺寸为 2 的幂，推荐 1024 × 512 |
| 纯黑 PNG | 生成 IBL 时用的优化纹理，用户不会直接看到 | 宽高比须为 2:1，指南推荐 100 × 50 |


80 MB 针对整个几何文件，10,000 个顶点针对单个分块。指南给的是制作建议；超出建议值的资产某个 runtime 会不会收，要另外验证。加载失败先查格式、路径和加载异常；能加载但有卡顿，再对照帧数据查解析、内存、GPU 和功耗开销。

拆分可见 skybox 与 lighting map 后，两者可以独立选择分辨率，避免为了光照计算读取过大的可见纹理，从而降低纹理带宽和功耗。自定义环境含 3D 对象时，缺少匹配 IBL 可能导致过亮、过暗，或反射方向与环境不一致。

<!-- gracker-diagram: ed13-13-visible-environment-and-ibl-build -->
![用户看到的 geometry 与照明 IBL 分别制作和加载](../../assets/diagrams/ch13/ed13-13-visible-environment-and-ibl-build.png)

图：一份环境偏好最多指定一个几何模型和一份 IBL。可见的天空盒纹理随模型交付，光照数据单独打包成 ZIP。图中是 `cmgen` 的制作流程示意，未实跑示例命令。

[添加环境指南](https://developer.android.com/develop/xr/jetpack-xr-sdk/add-environments) 仍提到独立的 EXR 天空盒。迁移到 SceneCore `1.0.0` 时，旧的 `ExrImage` 已退出公开 API。把可见纹理放进 `SpatialEnvironmentPreference.geometry` 所用的模型，光照则用 `ImageBasedLightingAsset.createFromZip()` 加载预处理后的 ZIP。直接传入原始 EXR 不符合这个工厂的输入要求。

制作天空盒纹理时，我们还要遵守指南给出的环境可视距离：从用户所在位置算起 200 m。这个距离与感知传感器的量程无关。指南另建议把用户放在约 1.5 m 高的地形上，减少较大 UI 与地面穿插。


## 3D 模型与纹理资源的加载预算

如果首次进入空间场景很慢，先把创建会话的时间从模型加载里拆出来。XR Runtime `1.0.0` 的 `Session.create()` 虽然是挂起函数，仍会读磁盘、加载原生库。在主线程调用，启用相应 StrictMode 检查时会触发 `DiskReadViolation`。[官方示例](https://developer.android.com/reference/kotlin/androidx/xr/runtime/Session) 用 `withContext(Dispatchers.IO)` 在工作线程创建会话。若会话由 Google Play Services for AR 提供，还要确认已获 `CAMERA` 权限，否则会抛出 `SecurityException`。

加载模型和光照资产时，线程安排要反过来：别沿用创建会话的那套。SceneCore `1.0.0` 的 `GltfModel.create()` 和 `ImageBasedLightingAsset.createFromZip()` 都是 `@MainThread` 挂起函数，要在主线程调用。`Path` 重载接收相对于应用 `assets/` 的路径，`Uri` 重载接收对应资产的 URI。Jetpack XR 支持 glTF 2.0，制作工具常输出 `.gltf` 或 `.glb`，但这个版本的 `GltfModel.create()` 只支持二进制 glTF（`.glb`）。

Compose for XR 可以用 `SpatialGltfModel` 显示模型。直接用 SceneCore 时，先通过 `GltfModel.create()` 加载，再用 `GltfModelEntity.create(..., parent = session.scene.activitySpace)` 或后续设置 parent 接入场景树。


3D 内容是否可用，以当前 `SpatialCapability.SPATIAL_3D_CONTENT` 为准，并随空间模式变化处理；对象加载成功只说明资源就位，显示条件还要另行确认。Full Space 是相关空间能力的常见使用场景，设备与 session 的实际 capability 仍要核对。


我们可以按四类成本给加载预算建立观测点。这些阶段可能重叠，也可能由 runtime 内部完成，公开 API 并没有承诺四个严格串行的区间：

| 阶段 | 常见成本 | 排查入口 |
| --- | --- | --- |
| 文件读取与交付 | APK/asset/URI、压缩、Play Asset Delivery、冷缓存 | I/O trace、下载/解包时间、资源命中 |
| 解析与对象创建 | glTF chunk、node、mesh、material、animation、对象分配 | CPU、allocation、GC、加载 coroutine |
| 纹理转码与 GPU 上传 | KTX2/Basis 压缩纹理、mipmap（按距离选用的多级纹理）、纹理尺寸、材质与 sampler | GPU memory/counter、upload、带宽、首次 shader |
| scene attach 与首帧 | Entity 创建、Subspace measure/layout、Full Space capability | 首次可见时间、layout、runtime submit |


压缩后的 `.glb` 或 KTX2 文件大小，与 GPU resident size（解压、转码后实际常驻 GPU 内存的大小）是两个数：运行时转码格式、mip chain、每眼目标、材质数量和 runtime 缓存都会改变内存占用。官方建议环境 glb 使用 mipmaps 与 KTX2，主要收益在纹理采样、远近层级、内存带宽和包体；最终格式与常驻量仍要在目标 GPU 上确认。


大模型宜异步预取；启动初期一次性加载全部资源，等于把启动、峰值内存与热压力都压到最前面。工程上我们按可见优先级排加载顺序：

1. 首个可交互面板与必要模型；
2. 用户视野内近期会出现的纹理和动画；
3. 远处环境或低概率内容；
4. 离开场景后可以释放或降级的缓存。

<!-- gracker-diagram: ed13-13-loading-priority-and-residency -->
![先安排近期可见内容，再分别观测交付、加载与常驻](../../assets/diagrams/ch13/ed13-13-loading-priority-and-residency.png)

图：可见优先级先交互面板必要模型、再近期纹理动画、远处低概率内容分批异步预取，离场按所有者释放/降级cache。四类成本I/O、解析对象、纹理转码上传、attach首次可见是观测分类，可重叠或由runtime内部完成，不是四个串行区间。压缩GLB/KTX2文件大小不等CPU工作集或GPU resident，实际GPU转码格式、mips、双眼targets、材质与cache改变常驻；同时测启动、峰值内存、首次可见和热，不从包体换算显存。

资源加载、scene attach 与首帧 present 要分别打点。`GltfModel.create()` 返回，只说明这个加载 API 本身完成了；GPU upload 是否都在返回之后、首次 shader 是否就绪、本帧是否已被 runtime 采用，都要另行确认。我们结合 CPU/GPU 和首次可见的记录，去查实际的重叠加载、延后工作和缓存。解除 parent 只改变挂载关系。手工加载的模型不再使用时，由资源所有者在主线程调用 `close()`。

<!-- gracker-diagram: ed13-13-glb-load-attach-and-visibility -->
![资源返回、实体挂载与首次可见分别确认](../../assets/diagrams/ch13/ed13-13-glb-load-attach-and-visibility.png)

图：固定SceneCore stable1.0 GltfModel.create只支持binaryGLB，@MainThread suspend仍在主线程调用并遵守path/URI契约。create返回只说明加载API完成，别预设GPUupload全在返回后或shader全部ready。GltfModelEntity.create默认parentnull，须设activitySpace等可见parent；挂入还需entity与祖先enabled、SPATIAL_3D_CONTENT等当前capability及视野/runtime采用。capability随空间模式变，非一次检查即永久有效；detach/close依版本所有者另管，CPU返回不证明GPU内存归零。

## 视点、姿态与显示配置对帧时间的影响

看帧时间时，我们要同时盯四条时间线：

| 时间线 | 要回答的问题 |
| --- | --- |
| simulation / UI | 本帧状态、输入和动画是否及时更新 |
| App GPU | 当前 eye buffer 或 panel buffer 是否在 deadline 前完成 |
| XR runtime | pose 更新、spacewarp/reprojection、空间合成是否采用了 App 本帧 |
| display | runtime 提交后何时扫描与显示；光学响应是否另有延迟 |


应用完成一帧，用户看到的未必就是与该姿态对应的画面：reprojection 可以按更新姿态修正已有图像；Application Spacewarp 进一步用 motion vector 与 depth 合成中间帧，两者的输入要求是两套契约，要分开对待。正因如此，显示可以继续刷新，App 无须为每个 display refresh 生产全新 render frame。所以引擎 FPS、App FrameTimeline、runtime synthesized cadence 与 display refresh rate，我们分开记录。

<!-- gracker-diagram: ch13-13-27-cadence -->
![App 帧与显示帧的节奏分开](../../assets/diagrams/ch13/ch13-13-27-cadence.png)

图：重投影可复用已有图像，Spacewarp 另用 motion vector / depth。 轨道只示意一种交替合成情况；刷新率、占空比或通用 reprojection 输入都不在其规定之内。

在 ARCore for Jetpack XR `1.0.0` 中，查设备位姿前先看 `session.config.deviceTracking`。Runtime `1.0.0` 的 `Config.Builder()` 默认将它设为 `DeviceTrackingMode.DISABLED`。在这个模式下，调用 `ArDevice.getInstance(session)` 会抛出 `IllegalStateException`。取得 `ArDevice` 后，可以从它的 `state` 读取 `devicePose` 和 `trackingState`。

`RenderViewpoint.left(session)` 和 `right(session)` 要求设备支持 `STEREO`，不支持时会抛出 `IllegalStateException`。`mono(session)` 在 `MONO` 下返回单视图，在 `STEREO` 下返回双眼显示中心的视点。视点状态中的 `pose` 是感知空间里的位姿，`localPose` 是视点相对设备中心追踪点的局部偏移，`fieldOfView` 以弧度表示。

为什么关了追踪，`RenderViewpoint.State.pose` 还可能有值？这个视点位姿由设备位姿和 `localPose` 经过坐标变换组合而成。追踪从一开始就禁用时，参与计算的设备位姿停在原点；会话中从 `SPATIAL` 切到 `DISABLED` 时，设备位姿冻结在最后的已知状态。所以视点仍有数值，说明不了设备还在跟踪头部运动。


这些数据为渲染提供输入，但 runtime 何时 latch（锁定并采用）这份 pose、最终 motion-to-photon（头部运动到对应光子进入眼睛）延迟是多少，它们都给不出答案。读取频率、坐标空间和使用该 pose 的 render frame，要在应用侧保持一致；没有公开时间戳，跨层 pose age 的精确值就无从谈起。

<!-- gracker-diagram: ed13-13-viewpoint-transform-and-pose-age -->
![位姿空间组合与本帧姿态采用是两组问题](../../assets/diagrams/ch13/ed13-13-viewpoint-transform-and-pose-age.png)

图：把设备位姿与视点的局部偏移做变换组合，得到感知空间（perception space）里的视点位姿；直接把各分量相加，得不到这个位姿。要算出姿态数据有多旧、运动到显示的延迟有多长，还要核对采样、读取、渲染采用、runtime 锁定和光学输出的时刻，以及各时钟之间的映射误差。

Unity Android XR Extensions 提供三类不同优化：

| 能力 | 作用 | 不能省略的验证 |
| --- | --- | --- |
| Application Spacewarp | 使用 motion vector（像素运动方向与幅度）和 depth 合成交替帧，降低 App GPU 渲染频率 | motion vector/depth 正确性、合成伪影、App 与 display cadence |
| Vulkan subsampling | 借助 Fragment Density Map（区域采样密度图）让不同区域以不同密度渲染/采样 | 目标设备支持、画质、GPU/带宽收益 |
| late latching | 在帧生成后段更新 head pose，减少渲染使用的姿态与显示时姿态之间的时间差；官方描述收益可接近一个 frame time | 标记节点正确、runtime 支持、MTP 或可替代指标 |


这些能力属于 Unity/OpenXR 引擎路径，普通 Compose panel 里没有对应开关。各项优化可能作用于同一段时序，或改变彼此的前提，所以我们评估理论收益时按实际配置来，简单相加得不出固定延迟数值。

## Android XR 质量分级的性能检查项

先对号入座，再看表里的数字。表中的帧时间和启动目标来自 immersive 指南的 differentiated 检查项，适用于 XR headset / wired XR glasses 上的相应体验。兼容应用一栏列出对照排查项。audio/display glasses 要另查 augmented 指南，头显的刷新率与渲染分辨率要求先别往眼镜上套。

| 检查项 | compatible mobile / adaptive | immersive XR-differentiated |
| --- | --- | --- |
| 布局 | 核心任务可完成；adaptive app 遵守适用的 Tier 2 / Tier 1 指南 | Full Space 核对空间能力、面板、环境与 3D 内容；Home Space 检查替代的 2D 内容 |
| 输入 | Android 常规输入与必要的外设路径 | natural hand input、raycast/gesture 等适用能力 |
| 渲染 | 2D App 自身 deadline、resize 和输入响应 | 每帧 `<11.1 ms @ 90 Hz`、`<13.8 ms @ 72 Hz` |
| 分辨率 | 由兼容面板与设备策略决定 | OpenXR / 引擎按视图查询推荐渲染尺寸；启用 `XR_ANDROID_recommended_resolution` 后可接收变更通知 |
| 启动 | 记录 cold/warm 与 first interaction | mean cold `<2 s`、mean warm `<1 s` |
| 稳定性 | crash、ANR、恢复 | 长会话、tracking/runtime 异常、内存与 thermal |


11.1 ms 与 13.8 ms 是指南给出的 App 帧目标。这个目标既非主线程独占额度，也不是 CPU 与 GPU 时长的简单求和：流水线可能重叠，等待和提交要沿真实关键路径分析。表述上我们沿用指南的 13.8 ms，严格的 `1000/72` 算术约为 13.89 ms。运行时合成、实际显示和空间感知，要另找各自的依据。


OpenXR 应用调用 `xrEnumerateViewConfigurationViews`，从每个视图的 `XrViewConfigurationView` 读取 `recommendedImageRectWidth` 和 `recommendedImageRectHeight`。质量指南提到的 [`XR_ANDROID_recommended_resolution`](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html#XR_ANDROID_recommended_resolution) 是实例扩展。先确认 runtime 支持，再在创建实例时启用。收到 `XrEventDataRecommendedResolutionChangedANDROID` 事件后，重新调用上面的查询函数。事件本身不带新尺寸。

双眼各有推荐尺寸，也推不出引擎执行了两次完整的 render pass。multiview（一次提交处理双眼视图）、foveation（中心区域高质量、外围降低质量）、subsampling 与 spacewarp 都会改变实际着色和提交工作。实际 pass、纹理与像素成本，我们用目标设备支持的 AGI、引擎 frame debugger 或 GPU counter 来验证。

<!-- gracker-diagram: ch13-13-33-resolution-work -->
![推荐分辨率与实际着色量](../../assets/diagrams/ch13/ch13-13-33-resolution-work.png)

图：获取 runtime 推荐目标后，还需核对实际渲染配置与 GPU 工作。 双眼目标并不自动折算成两次完整 pass；实际支持和画质需设备测量。

## 工具与验证入口

从 App 到光学显示的完整路径，没有哪个单个工具能全程覆盖。每次复盘，我们都写清楚两件事：这个工具能看到哪些阶段，哪些阶段它证明不了。

| 工具 | 适合确认的问题 | 不适合直接判断的事项 |
| --- | --- | --- |
| Android Studio + XR Emulator | capability、布局、Home/Full Space、输入与功能验证 | 真实 GPU、传感器、thermal、光学与 MTP |
| Perfetto / FrameTimeline | Android 线程、调度、I/O、HWUI panel、部分 GPU/SF 证据 | 未公开的 XR compositor 全时序与 panel 光学响应 |
| AGI / GPU counter | 支持设备的 render pass、shader、纹理、带宽与 GPU 时间 | 无目标驱动支持时无法观测；GPU 时间也不等于 MTP |
| Unity Profiler / Frame Debugger | simulation、render thread、URP、资源、spacewarp 输入 | Android 调度、系统 I/O、host thermal 的完整原因 |
| OpenXR/厂商 runtime 工具 | swapchain、runtime timing、reprojection、pose | 普通 View/Compose 内部重组与业务调用栈 |
| Winscope / SurfaceFlinger dump | Android Window/Layer、resize、可见性、panel Buffer | SceneCore entity graph 与 XR runtime 最终合成 |


### 推荐的单帧检查顺序

1. 记录设备形态、系统版本、显示 refresh rate、Home/Full Space、passthrough；
2. 记录 Jetpack XR 或 Unity/OpenXR 的准确 package 版本与开关；
3. 识别目标内容属于 Android panel、external surface、SceneCore entity 或 OpenXR swapchain；
4. 把 App CPU、render thread、GPU submit 与 Buffer/swapchain 的衔接点一一对上；
5. 查 runtime 是否采用当前帧，是否使用 spacewarp/reprojection；
6. 查 display cadence、thermal、CPU/GPU frequency 和长会话趋势；
7. 分别记录 App render miss、runtime miss、tracking stale（姿态或感知数据过旧）和显示延迟。


公开文档没有承诺统一的 Android XR Perfetto slice 名。trace 里按 `XR` 关键字搜不到事件，说明不了 runtime 没在工作；我们改从目标线程、surface/swapchain、GPU 和设备工具逐层把记录建起来。

<!-- gracker-diagram: ch13-13-36-trace-missing -->
![XR 关键字缺失时怎样补证](../../assets/diagrams/ch13/ch13-13-36-trace-missing.png)

图：先核对目标对象、采集支持与权限，再解释缺失事件。 XR slice 缺席说明不了 runtime 没在工作；未知阶段就明确标成未知。

每份报告至少保留设备类型、系统 build、Jetpack XR/Unity package、refresh mode、空间模式、passthrough、模型/环境版本、纹理上限、采集工具版本与复现动作。

## XR 与游戏 / Vulkan 渲染路径的交叉

Unity for Android XR 建立在 OpenXR 之上，Android XR Extensions 又提供 spacewarp、Vulkan subsampling 和 late latching 等能力。走引擎路径时，13.5、13.6、13.12 讲过的公共问题我们照样要检查：simulation 是否按时，GPU queue 是否积压，swapchain image 是否及时 acquire/release，fence 是否延后，frame pacing 是否匹配 runtime 节奏。

常见的单线程示例可以写成 `xrWaitFrame → xrBeginFrame → acquire / wait swapchain image → 提交渲染 → release image → xrEndFrame`；多线程流水线同样常见，引擎各有各的 CPU 调度。`xrWaitFrame` 返回 predicted display time / period 与 `shouldRender`，可由独立线程调用，但调用必须外部同步；同一应用帧的各阶段，要传递一致的目标 display time。

检查 `xrWaitSwapchainImage` 时要单独看超时返回值。`XR_SUCCEEDED(XR_TIMEOUT_EXPIRED)` 为真，说明这次 wait 超时了：图像仍不可写，release 同样要等它可用之后。下一次 wait 仍然等同一张图像。等到图像可用后才能提交写入命令，提交完引用这张图像的命令再 release。GPU 同步还要遵守所用 graphics binding 的规则；release 或 `xrEndFrame` 在 CPU 上返回，只说明 CPU 这一步完成了，光学显示是否完成要另找依据。


当 `shouldRender=false` 时，我们省掉不必要的重 GPU 工作，可略去相应 layers；session 仍在 running 时应继续帧循环，包含必要的 begin/end，并可提交空 layers。runtime 的 predicted display period 只是预测值，未必等于硬件刷新周期。OpenXR swapchain 是 runtime 协议对象，与 Android BufferQueue 分属两套体系；两者出现 acquire / wait / release 等同名动作时，必须按各自对象和同步契约解释。


XR 还带来姿态新鲜度和用户舒适度上的约束。Unity Profiler 的平均 FPS 只覆盖引擎吞吐的一部分，完整判断我们还要结合 slow frame 分布、spacewarp 状态、runtime cadence、tracking 与 Android 系统调度。

<!-- gracker-diagram: ed13-13-openxr-running-and-frame-loop -->
![running 时继续帧同步，再按 shouldRender 选择内容路径](../../assets/diagrams/ch13/ed13-13-openxr-running-and-frame-loop.png)

图：会话运行期间保持帧同步。`shouldRender` 为真时，先取得图像并等到可写，再提交渲染命令、释放图像，最后提交图层。等待超时仍要等同一张图像。`shouldRender` 为假时可以跳过开销大的渲染工作，调用 `xrEndFrame` 时不提交任何图层。OpenXR 图像与 Android BufferQueue 的槽位分开追踪；CPU 返回时刻只记 CPU 这一段，GPU 和显示完成时刻另记。

## 眼镜形态下 host device 的功耗边界

排查功耗之前，我们先分清设备类型，分开记录：

- XR headset / wired XR glasses：Compose for XR、SceneCore、Unity/OpenXR 文档覆盖的空间/沉浸路径；
- audio/display glasses：Jetpack Projected 让应用运行在 companion host（如 Android phone），Compose Glimmer 为透明 display glasses 提供 UI；
- audio glasses 没有可视 display 时，应用应按 capability 降级为音频或其他交互。

Projected 场景要同时记录 host 与 glasses 两端：

| host device | glasses / projected device |
| --- | --- |
| Activity 生命周期、Compose、CPU/GPU、相机/编解码、网络、thermal | display on/off、输入、camera/sensor、连接、显示 cadence、设备功耗 |


host 上按时生成帧，只说明第一段顺利；传输和 glasses present 是否也按时，要另拿记录确认，眼镜发热同样不宜直接记到 host GPU 头上。两端时钟没有同步时，我们改用可关联的 event id 与往返测量，避免直接拿不同设备的原始 timestamp 相减。

往返测量没法自动拆出单向传输时延；要做跨端精确分段，还得先建立有误差界限的时钟映射。augmented 场景另需检查后台功耗、相机帧率与分辨率，并按当前 capability 选择功能。

<!-- gracker-diagram: ed13-13-projected-devices-and-clock-mapping -->
![Host 与眼镜分别记工作，用共同事件和时钟映射连接](../../assets/diagrams/ch13/ed13-13-projected-devices-and-clock-mapping.png)

图：ProjectedActivity在companionhost运行，Glimmer提供透明displayglassesUI；host记录Activity/Compose/CPU/GPU/codec/camera/network/thermal，glasses记录连接/display/input/sensor/power/cadence，按capability选择功能，audio无display可降级。host产帧准时不证明transport和remote present准时，两端功耗分别归因。两端事件id只关联，精确跨端分段需要有误差界限clockmapping；未同步rawtimestamp不可直接相减，RTT观察不会自动拆出单向时延，映射建不起来时就用共同事件/往返，别伪造精确oneway。

## 复核清单

- [ ] 平台版本不高于 Android 17，平台源码基线为 `android-17.0.0_r1`；
- [ ] Jetpack XR / Unity / OpenXR package 使用完整版本号；
- [ ] compatible panel、Subspace、external surface、OpenXR 与 Projected 路径已区分；
- [ ] App SurfaceFrame 没有被当作最终 XR present；
- [ ] App render rate、runtime/display refresh 与 spacewarp cadence 已区分；
- [ ] 90/72 Hz 与启动目标按 immersive differentiated 指南解释；OpenXR 按视图查询推荐尺寸，收到变更通知后重新查询；augmented 另查；
- [ ] glb 80 MB、10,000 vertices 与 1.5 m 明确标为制作指导，200 m 标为环境 view distance；
- [ ] I/O、解析、纹理转码/上传、scene attach、首次 present 分别打点；
- [ ] entity parent、enabled 与 capability 已核对；模型/state/IBL 按所有者、线程与版本契约管理，不把 state close 当显存即时释放；
- [ ] 读取 `ArDevice` 前已检查追踪模式；没有用 `RenderViewpoint` 的数值推断追踪仍在更新或 runtime 已采用该姿态；
- [ ] emulator 数据没有替代真机 GPU、thermal、tracking 或光学延迟；
- [ ] host phone 与 projected glasses 的性能和功耗分开记录。

## 小结

Android XR 把 2D panel、空间内容、姿态预测、runtime 合成和头显或眼镜显示组织成多条责任不同的路径；把它理解成“在传统 View 管线末端再多挂一个显示设备”，会漏掉大半条链路。我们分析前先确定内容形态、swapchain 或 Surface 的所有者以及最终 present 的责任方，再分别测量资源准备、应用渲染、runtime cadence、tracking 和设备端显示。这些分界摆清楚之后，资产预算、spacewarp、帧率与功耗数据才有可比性。

## 配图与 API 依据

- [Immersive 质量指南](https://developer.android.com/docs/quality-guidelines/android-xr/immersive)、[Augmented 质量指南](https://developer.android.com/docs/quality-guidelines/android-xr/augmented)：适用形态、adaptive 档、当前渲染/启动目标与推荐分辨率。
- [Compose beta02 sources](https://dl.google.com/dl/android/maven2/androidx/xr/compose/compose/1.0.0-beta02/compose-1.0.0-beta02-sources.jar)、[POM](https://dl.google.com/dl/android/maven2/androidx/xr/compose/compose/1.0.0-beta02/compose-1.0.0-beta02.pom)、[AAR](https://dl.google.com/dl/android/maven2/androidx/xr/compose/compose/1.0.0-beta02/compose-1.0.0-beta02.aar)：记忆状态生命周期、实验 API、实际依赖与构建 metadata。
- [Glimmer alpha22 AAR](https://dl.google.com/dl/android/maven2/androidx/xr/glimmer/glimmer/1.0.0-alpha22/glimmer-1.0.0-alpha22.aar)、[Runtime 1.0.0 源码](https://dl.google.com/dl/android/maven2/androidx/xr/runtime/runtime/1.0.0/runtime-1.0.0-sources.jar)：构建要求与 `Session.create()` 的线程警告。
- [SceneCore 1.0.1 源码](https://dl.google.com/dl/android/maven2/androidx/xr/scenecore/scenecore/1.0.1/scenecore-1.0.1-sources.jar)、[1.1.0-alpha01 源码](https://dl.google.com/dl/android/maven2/androidx/xr/scenecore/scenecore/1.1.0-alpha01/scenecore-1.1.0-alpha01-sources.jar)：`getAnimations()` 的实验标记、`stopAllAnimations()` 和动画启动参数的变化。
- [SceneCore stable 1.0.0 sources](https://dl.google.com/dl/android/maven2/androidx/xr/scenecore/scenecore/1.0.0/scenecore-1.0.0-sources.jar)、[ARCore stable 1.0.0 sources](https://dl.google.com/dl/android/maven2/androidx/xr/arcore/arcore/1.0.0/arcore-1.0.0-sources.jar)：公开工厂的 parent、资源 close、受限 entity dispose、位姿合成与视点约束。
- [环境偏好](https://developer.android.com/reference/kotlin/androidx/xr/scenecore/SpatialEnvironment.SpatialEnvironmentPreference)、[RenderViewpoint.State](https://developer.android.com/reference/kotlin/androidx/xr/arcore/RenderViewpoint.State)、[ArDevice.State](https://developer.android.com/reference/kotlin/androidx/xr/arcore/ArDevice.State)：null 语义、坐标空间、FOV 与追踪状态。
- [SpatialCapability](https://developer.android.com/reference/kotlin/androidx/xr/scenecore/SpatialCapability)、[SpatialEnvironment](https://developer.android.com/reference/kotlin/androidx/xr/scenecore/SpatialEnvironment)、[ImageBasedLightingAsset](https://developer.android.com/reference/kotlin/androidx/xr/scenecore/ImageBasedLightingAsset)：设置环境和控制透视所需的空间能力、环境生效状态及预处理资产的加载条件。
- [ArDevice](https://developer.android.com/reference/kotlin/androidx/xr/arcore/ArDevice)、[RenderViewpoint](https://developer.android.com/reference/kotlin/androidx/xr/arcore/RenderViewpoint)：追踪禁用与设备不支持双目显示时的异常条件。
- [FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)、[时钟映射](https://perfetto.dev/docs/concepts/clock-sync)：目标 Surface 覆盖范围与跨工具/跨端时钟映射。

## 参考资料

- [Develop with the Jetpack XR SDK](https://developer.android.com/develop/xr/jetpack-xr-sdk)
- [Android XR SDK Developer Preview 4](https://developer.android.com/blog/posts/updates-to-the-android-xr-sdk-introducing-developer-preview-4)
- [Android XR app quality guidelines](https://developer.android.com/docs/quality-guidelines/android-xr)
- [Jetpack Compose for XR release notes](https://developer.android.com/jetpack/androidx/releases/xr-compose)
- [Jetpack XR Runtime release notes](https://developer.android.com/jetpack/androidx/releases/xr-runtime)
- [Jetpack SceneCore release notes](https://developer.android.com/jetpack/androidx/releases/xr-scenecore)
- [ARCore for Jetpack XR release notes](https://developer.android.com/jetpack/androidx/releases/xr-arcore)
- [Jetpack XR Projected release notes](https://developer.android.com/jetpack/androidx/releases/xr-projected)
- [Jetpack Compose Glimmer release notes](https://developer.android.com/jetpack/androidx/releases/xr-glimmer)
- [Develop spatial UI with Compose for XR](https://developer.android.com/develop/xr/jetpack-xr-sdk/ui-compose)
- [Add a Subspace](https://developer.android.com/develop/xr/jetpack-xr-sdk/add-subspace)
- [Add 3D models](https://developer.android.com/develop/xr/jetpack-xr-sdk/add-3d-models)
- [Add spatial environments](https://developer.android.com/develop/xr/jetpack-xr-sdk/add-environments)
- [Optimize environment assets](https://developer.android.com/develop/xr/jetpack-xr-sdk/optimize-environment-assets)
- [Android XR Extensions performance settings for Unity](https://developer.android.com/develop/xr/unity/performance/androidxr-extension-settings)
- [Projected Activity for audio and display glasses](https://developer.android.com/develop/xr/jetpack-xr-sdk/glasses/first-activity)
- [OpenXR specification](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html)
- AOSP Android 17, [`Choreographer.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/Choreographer.java)、[`DrawFrameTask.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/renderthread/DrawFrameTask.cpp)、[`BufferQueueProducer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueProducer.cpp) 与 [`Fence.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/ui/Fence.cpp)
- Kernel common `android17-6.18-2026-06_r6`, [`dma-fence.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-fence.c) 与 [`sched/core.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c)
