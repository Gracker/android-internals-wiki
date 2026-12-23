---
title: AOHP 研究原型：将 Android 改造为 Agent 原生 OS
chapter: '18.9'
section: '18.9'
status: finalized
applicable_versions: Android 16 (API 36) - Android 17 (API 37)
last_verified: '2026-12-21'
last_idle_audit_at: '2026-12-21T22:42:37+08:00'
last_verified_against: arXiv 2606.23449v1; AOHP aohp b8ab9e98, platform_frameworks_base a2d4a80b, platform_system_core d1fc184b; AOSP android-17.0.0_r1 AppFunctions/OnDeviceIntelligence/SystemServer/URI grants and service permissions; API 37 docs; AppFunctions overview 2026-12-09
confidence: medium
consolidated_from:
- src/part1-fundamentals/ch05-cpu-power/5.21-cross-app-agent-system-primitive.md
sources:
- type: paper
  path: https://arxiv.org/abs/2606.23449
  note: 'AOHP: An Open-Source OS-Level Agent Harness for Personalized, Efficient and Secure Interaction'
- type: obsidian
  path: 论文/Android-2026-07-09-AOHP-Agent-Native-Android/03-精读.md
- type: repository
  path: https://github.com/aohp-os/aohp
- type: source
  path: https://github.com/aohp-os/aohp/blob/b8ab9e98a2bd51f7fbd01a95d3b45dca078c5884/README.md
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpVirtualDisplayService.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/display/DisplayManagerService.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpEventStreamService.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpSecurityBridgeService.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpVaultService.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpTaintTrackerService.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpContainerService.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpFileBridgeService.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/accessibility/java/com/android/server/accessibility/AohpUiTreeDumper.java
- type: source
  path: https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpUiTreeSanitizer.java
- type: source
  path: https://github.com/aohp-os/aohp/blob/b8ab9e98a2bd51f7fbd01a95d3b45dca078c5884/skills/aohp-sandbox/SKILL.md
- type: source
  path: https://github.com/aohp-os/platform_system_core/blob/d1fc184b0a138a5a1b1da70512516cd2406980d9/aohp-containerd/container_manager.cpp
- type: source
  path: https://github.com/aohp-os/platform_system_core/blob/d1fc184b0a138a5a1b1da70512516cd2406980d9/aohp-containerd/aohp-containerd.rc
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionManager.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionService.java
- type: official
  path: https://developer.android.com/reference/android/app/appfunctions/AppFunctionService
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionManagerConfiguration.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerService.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerServiceImpl.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionMetadata.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/IExecuteAppFunctionCallback.aidl
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/SafeOneTimeExecuteAppFunctionCallback.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/uri/UriGrantsManagerService.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/AndroidManifest.xml
- type: official
  path: https://developer.android.com/guide/topics/manifest/service-element
- type: official
  path: https://developer.android.com/reference/android/app/appfunctions/AppFunctionUriGrant
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/ServiceConfigImpl.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/java/com/android/server/SystemServer.java
- type: official
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/NeuralNetworks/framework/module/java/android/app/ondeviceintelligence/OnDeviceIntelligenceManager.java
- type: official
  path: https://developer.android.com/ai/appfunctions
- type: official
  path: https://developer.android.com/ai/appfunctions/create-manage-connected-apps
- type: official
  path: https://developer.android.com/reference/android/app/appfunctions/AppFunctionManager
- type: official
  path: https://developer.android.com/reference/android/app/appfunctions/package-summary
- type: official
  path: https://developer.android.com/reference/android/hardware/display/DisplayManager
- type: official
  path: https://source.android.com/docs/core/display/multi_display/activity-launch
- type: paper
  path: https://www.usenix.org/conference/osdi10/legacy-presentation/taintdroid-information-flow-tracking-system-realtime-privacy
tags:
- agent-os
- aohp
- ai-agent
- android-architecture
- information-flow-security
- virtual-display
related_chapters:
- '1.11'
- '4.10'
- '5.5'
- '14.11'
---

# AOHP 研究原型：将 Android 改造为 Agent 原生 OS

把 agent 放进手机之后，系统能力该怎么交给它、数据又能流向哪里，是 AOHP（Android Open Harness Project）这个研究原型要回答的问题。它的做法是基于 AOSP fork 直接改系统；fork 是从 AOSP 分出的独立源码分支，这些改动只在分支里存在，标准 Android 尚未收录。

本文沿用 agent 这个术语，指能观察环境、调用工具并连续执行多步任务的 AI agent（智能体）。AOHP 为它提供 OS-level harness，也就是由系统服务、接口和策略组成的运行支架；能力调用、策略检查和审计都放进系统控制面，由这个控制面决定“谁能调用什么、数据可流向哪里”。

论文报告的是初步实验结果。项目 README 明确提醒：AOHP 还是早期研究原型，不适合部署到生产环境或承担安全关键任务。

全文的结论来自四类材料，读的时候我们心里要清楚每一条各属于哪一类：

- **论文设计**：来自 arXiv 2606.23449 v1，说明作者提出的架构和实验；
- **AOHP 实现**：framework 结论固定到 `a2d4a80b...`，container daemon 固定到 `d1fc184b...`，说明当前原型已经写出的机制；
- **Android 17 对照**：来自 `android-17.0.0_r1` 和 API 37 文档，说明标准平台提供什么；
- **工程判断**：依据前述材料推导的接入建议，是推断而非平台行为。

> [!NOTE]
> AOHP 没有进入 Android 17。AOHP 仓库以 Android 16 QPR2 作为构建基线；
> 标准平台对照为 Android 17 / API 37 / `android-17.0.0_r1`。AOHP 自己的 framework fork 不能当作 Android 17 源码。


## 1. AOHP 要解决什么问题

传统 Android 以应用 UID、组件和用户可见界面组织能力，这个模型是给人直接操作应用设计的。换成一个 agent 替用户跨应用完成任务，系统要多处理几个过去无需统一处理的维度：

| 维度 | 标准应用交互 | agent 工作负载带来的变化 |
| --- | --- | --- |
| 能力入口 | Activity、Service、Provider、Intent 和应用内 UI | 一次任务可能跨多个应用、CLI、文件和服务 |
| 观察形式 | 像素与面向人的语义 | agent 更适合结构化、可定位、可验证的状态 |
| 生命周期 | 前台交互、受控后台执行 | agent 可能等待事件、并行处理多个子任务 |
| 授权对象 | 权限授给应用或角色 | 数据可能继续进入模型上下文、工具和外部服务 |
| 审计单位 | 组件调用、AppOps、网络或文件访问 | 还需解释一次任务中数据从 source 到 sink 的传播 |

表里最后一行提到 source 到 sink 的传播，我们先把这对词说清楚：source 是数据进入任务的位置，sink 是数据离开受控范围或触发动作的地方。联系人地址是典型的 source，上传接口或支付确认是典型的 sink，第 4 节会反复用到它们。

这些维度，标准 Android 各有现成的机制：Binder、权限、AppOps、URI grant、Keystore、Accessibility、VirtualDisplay 和后台执行规则都在，只是各管一段。AppOps 负责对敏感操作做运行时记录与限制，URI grant 可以让接收应用读写指定的 `content://` URI，具体能读还是能写取决于授权模式。缺口集中在跨工具的任务语义、数据传播和 agent 专用控制面。AOHP 的选择是修改 framework 与系统服务，把这些能力放进统一的 harness。

论文把方案归为三部分：

1. **个性化服务组合**：从 API、CLI、结构化 UI 和 GUI 中发现能力，按用户任务生成入口；
2. **高效 agent 接口**：用虚拟显示、结构化 UI、文件对象、事件流和本地执行环境减少 GUI 往返；
3. **安全信息流**：在 agent 看到数据前把敏感明文替换为不透明引用，并在输入、输出和敏感动作处执行策略。

“OS 级”三个字在这里有具体含义：AOHP 直接修改 `frameworks/base`、`system/core`、SELinux policy、Launcher3 和 system app。普通 APK 只靠几个公开 API，复制不出同等权限。


## 2. 从论文架构到代码路径

### 2.1 四层模型

论文给了一张四层架构图，我们按它从下往上过一遍：

| 层 | 职责 | 典型对象 |
| --- | --- | --- |
| Android 兼容层 | 继续运行现有应用、系统服务和硬件 | Activity、Binder、Display、文件、传感器 |
| 统一交互层 | 归一化 agent 能调用的接口 | API、CLI、Structured UI、Rendered GUI |
| AOHP 能力层 | 管理可复用状态和执行能力 | system memory、skills、UI utilities |
| 服务组合层 | 围绕任务生成用户入口 | task schema、service graph、presentation policy |

几个名词先交代。这里的 system memory 指 OS 管理的偏好与任务状态，与物理内存无关。skill 指可复用的能力描述和执行步骤，task schema 规定任务输入，service graph 描述服务发现与组合，presentation policy 决定结果的呈现方式。

这张图是论文的研究架构图，图上哪个框有稳定的 API，我们要到仓库代码里找答案：`AohpVirtualDisplayService`、`AohpEventStreamService`、`AohpContainerService`、`AohpFileBridgeService`、`AohpVaultService` 和 `AohpSecurityBridgeService` 提供了可追踪的实现入口，后面各节就从这几个类看起。服务组合的质量，则仍取决于 skill 描述、应用适配和 agent 规划。


### 2.2 生成式服务入口

论文中的 generated entrance 是围绕当前任务生成的用户入口，Android 已有的组件类型里没有对应物。它包含三个要素，我们逐个看：

- **task schema**：任务字段契约，包括目标、输入和完成条件；
- **service graph**：API、CLI、GUI 或 skill 之间的依赖与执行关系；
- **presentation policy**：决定哪些结果展示给用户，哪些中间状态留在任务内部。

能力描述需要写清输入/输出 schema、前置条件、副作用和策略标签。比如搜索商品这类动作可以并行执行，付款和外发敏感文件则要经过确认——这样区分，有助于把“会读取数据”和“会改变外部状态”分开。

AOHP 也允许 legacy 应用通过 GUI 或结构化 UI 参与；legacy 在这里指没有为 AOHP 或 AppFunctions 专门改造的既有应用。这类应用的能力发现仍处于研究阶段，论文把更强的自动推断列为后续工作；写工程文档时，未经适配的页面按普通 GUI 记录即可。


### 2.3 跨服务记忆

论文把记忆分为三类：

| 类型 | 作用域 | 风险控制 |
| --- | --- | --- |
| 持久 profile | 跨任务偏好 | 可审计、可撤销、限制用途 |
| task-local | 当前任务的候选项和中间状态 | 任务结束后清理 |
| sensitive memory | 地址、支付凭据等私密值 | 由 vault token 间接引用 |

这里的 profile 是长期偏好档案，和性能 profile 无关。task-local 表示状态只在当前任务内有效。vault token 是对敏感明文的间接引用，它的实现限制我们放到第 4 节再说。

这套 memory 是论文里由 OS 管理的状态，读的时候容易和两个概念混在一起。一个是 LLM context window：它是一次模型请求可容纳的输入范围，跨任务的持久存储要靠别的机制。另一个是标准平台的 `OnDeviceIntelligenceManager`：它在 AOSP 中是受权限管理的 `@SystemApi` 推理服务接口，部分能力还受 feature flag（功能开关）约束；API 37 公开文档里没有 `FoundationModelManager` 这个平台类，它的接口里也没有 AOHP 的跨应用记忆协议。


## 3. 高效 agent 接口的实现边界

论文的第二部分是高效 agent 接口：虚拟显示、结构化 UI、事件流、文件桥和本地沙箱。评估这几项能力时，我们逐个看它们在原型里对应哪条代码路径、又受哪些系统权限约束。

### 3.1 虚拟显示与后台交互

要在后台跑 GUI，首先会想到公共 `DisplayManager.createVirtualDisplay()`，它从早期版本就已存在。但公共 API 创建的 display 默认是 private、non-secure：private display 主要限制其他 UID 在其上放置 Activity，non-secure display 显示不了受 `FLAG_SECURE` 保护的内容；安全显示、自动镜像、可信显示和输入注入还受系统权限限制。

所以，创建一个 `VirtualDisplay` 之后，下面这些约束仍然原样生效：

- 后台启动其他应用 Activity 仍受后台启动规则管；
- private display 的 UID 放置规则照常适用；
- `FLAG_SECURE` 窗口的保护照常有效；
- 向其他应用注入输入，需要另外的权限；
- 进程冻结、后台启动、前台服务和资源限制依旧全部适用。

AOHP 通过 `signature|privileged` 权限 `MANAGE_AOHP_VIRTUAL_DISPLAY` 和 framework 内部接口扩展了这条路径。这类权限只授予使用系统签名、或位于特权分区且进入许可名单的应用。原型在调用参数 `flags=0` 时采用下面的默认 flag 组合，并始终追加 `OWN_FOCUS`；传入非零 flags 时，其余默认 flag 由调用方自己负责。下面的片段来自 framework 内部，阅读时按内部实现对待，公开 SDK 的写法另查官方文档。

```java
effectiveFlags = DisplayManager.VIRTUAL_DISPLAY_FLAG_PUBLIC
        | DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY
        | DisplayManager.VIRTUAL_DISPLAY_FLAG_TRUSTED
        | DisplayManager.VIRTUAL_DISPLAY_FLAG_SUPPORTS_TOUCH;
effectiveFlags |= DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_FOCUS;
```

`PUBLIC` 允许其他 UID 的 Activity 按策略进入 display；`OWN_CONTENT_ONLY` 禁止在无内容时回退到默认屏幕镜像。`TRUSTED` 让 display 参与可信显示策略，允许承载相应受限窗口。它和 `SECURE` 是不同的 flag，读取 `FLAG_SECURE` 内容的权限并不随之而来。`SUPPORTS_TOUCH` 只声明触摸支持，输入注入另需权限。

换了 flags 之后，如果虚拟显示拿不到独立输入焦点，先查 `TRUSTED`。AOHP 的默认组合包含它，但传入非零 flags 时，`AohpVirtualDisplayService` 只追加 `OWN_FOCUS`。同一份 fork 里的 `DisplayManagerService.createVirtualDisplayInternal()` 会检查这组标志：没有 `TRUSTED`，就清掉 `OWN_FOCUS`。


`AohpVirtualDisplayService` 通过 `DisplayManagerInternal` 创建 display，并用 system_server 内部 Activity 启动路径把应用放到目标 display。display 建好之后归谁管，由固定 commit 的 `AohpVirtualDisplayPolicy` 记录：它用全局 `sOwnerUid` 加一组 display ID 表示当前 session。这样同一 owner 可以挂多个 display，但 owner 表全局只有一份，里面没有 display、agent、user 各自的租户映射，另一次 `registerSession()` 还会更新全局 owner。

这组能力依托特权路径，普通应用拿公共 `VirtualDisplay` API 复现不出。产品化要谈多 agent 隔离，至少先把 owner 表按租户拆开。

<!-- gracker-diagram: ch18-09-07-display-owner -->
![多个 display 仍共享一份当前 owner 状态](../../assets/diagrams/ch18/ch18-09-07-display-owner.png)

图：当前策略保存一组 display ID 和一个全局 owner UID，输入入口据此校验调用方。同一 owner 可管理多个 display，新的 registerSession 会更新全局 owner，每 agent/user 的独立租户映射在这里还谈不上。

display 上的画面怎么取出来？AOHP 为每个虚拟显示挂接一个 RGBA 像素格式的 `ImageReader`，把 `maxImages` 设为 3，在后台线程持续获取并关闭最新帧。`maxImages` 管的是同一时刻已获取、未释放的 image 数量；系统会不会长期保存 3 张截图，要靠别的依据来判断。

这个 `ImageReader` 还有一个作用：它向 display 暴露一个 producer surface，也就是显示帧写入缓冲队列的端点，display 因此有了输出目标，不会因为缺 surface 而进入 `STATE_OFF`；`ImageReader` 在另一端消费并及时关闭这些帧。代价也在这里：WindowManager、SurfaceFlinger、应用进程、图形 buffer、GPU 合成和输入分发都要工作。

<!-- gracker-diagram: ch18-09-08-display-buffers -->
![ImageReader 提供输出 Surface 并及时消费帧](../../assets/diagrams/ch18/ch18-09-08-display-buffers.png)

图：AOHP 的 ImageReader Surface 接住虚拟显示输出，后台线程获取并关闭最新 image。maxImages=3 限制同时已获取未关闭的 image，与长期保存三张截图是两回事。图形 buffer、合成和应用工作仍需独立测量。

论文没有报告虚拟显示的 CPU、GPU、内存、thermal 和能量开销，并把资源调度列为 future work。这部分数据要我们自己采，做工程评估时至少要记录：

- 同时运行的 display、task 和应用进程数量；
- `ImageReader` buffer、图形内存、PSS（按共享页折算的进程内存）与 LMKD（Android 的低内存回收守护进程）压力；
- SurfaceFlinger layer、GPU busy、帧率和无效重绘；
- agent 与前台用户争用 CPU/GPU 时的延迟；
- screen-off、Doze、thermal throttling（过热降频）与进程冻结行为；
- display 销毁、应用崩溃和 session owner 退出后的清理，session owner 指创建并持有这次会话的调用方。

### 3.2 Structured UI

看完后台 GUI 的运行环境，再看 agent 怎样读界面。AOHP 的 Structured UI（SUI）从 Android accessibility tree（可访问性节点树）导出节点类型、文本、层级、resource ID、可操作性、bounds 和 display 信息——resource ID 是应用为 View 声明的资源标识，bounds 是节点在屏幕上的矩形坐标。相比截图，这种表示省去了纹理、阴影和其他像素细节。

仓库中的 `AohpUiTreeDumper` 负责导出这棵树，`AohpUiTreeSanitizer` 在结果进入 agent 视野前处理敏感字段。当前 sanitizer 只处理导出节点的 `text` 与 `contentDescription`：按 resource ID 查询应用声明，再用形似 11 位手机号、16 位银行卡号的正则补充。正则只认形态，真实号码校验与全量敏感文本覆盖都在它能力之外。

读 `filterUiTreeTrusted()` 的返回值时，我们先查 `aohpFilterError`：

- `bridge_unavailable`：安全服务不可用，返回空 `nodes`；
- `foreground_package_unresolved`：服务可用，但确定不了前台包，保留原树，节点里可能还有明文；
- `exception` 或 `fatal`：过滤过程中抛出异常，返回空 `nodes`，此时 `aohpFiltered` 仍为 `true`。

前两个分支如果在构造错误响应时又抛出异常，会直接返回原始 JSON。正常过滤时，`aohpFiltered` 也只表示有没有替换过字段。单看这个布尔值，判断不了整棵树是否已脱敏。

SUI 也有它看不到的地方，评估覆盖率时下面几处要当心：

- Canvas、OpenGL、游戏引擎和视频可能没有完整语义节点；
- WebView、Compose 和自定义 accessibility semantics 的质量取决于应用，semantics 是应用暴露给辅助功能与自动化工具的节点语义；
- 节点树与屏幕像素可能处在不同帧；
- resource ID、文本和 bounds 会随版本、语言和布局改变；
- 登录、支付、验证码等界面可能主动限制自动化。

所以 SUI 适合作为结构化观察通道，GUI 则是节点语义不足时的兼容回退。动作执行完，我们要回读目标状态；“命令返回成功”只是执行层面的信号，业务完成要靠回读来确认。


### 3.3 Event Stream

论文的 Event Stream 覆盖瞬态 UI 事件和传感器流。我们先看队列结构：当前 `AohpEventStreamService` 有一个共享 `mEvents` 队列，各 session 只维护自己的 `nextSeq` 游标；入口包括 Toast、notification posted/removed 和 heads-up。队列是全服务共享的，下面这些语义细节都由此而来：

- 注册选项的条数限制在 1–2000。共享队列的实际容量取 `max(200, 各会话 maxEvents)`，选项再小也保持在 200 以上；
- 注册 TTL 选项限制在 10 秒到 1 小时，共享队列实际 TTL 取 `max(10分钟, 各会话 ttlMs)`。这个 TTL 只管事件保留，session 的注销走显式 unregister，清理在新增事件或 drain 时执行；
- `register` 从当前全局序号开始订阅，`drain` 推进本会话游标，`unregister` 移除会话。最后一个会话退出时清空事件；
- notification 与 heads-up 在这些入口写入 `displayId=0`，相关 activity 可另行尽力匹配。通知所属 display 的可靠推断，目前还给不出；
- 可附截图。2 MiB 是决定是否内联的原始 JPEG 字节阈值，Base64 后会更大。超过阈值的截图转为不内联，捕获缓存和返回 JSON 的总大小是否也压在 2 MiB 内，要另外核查。

为什么 AOHP 能收到这些事件？因为它在 NotificationManagerService、SystemUI 和 Toast 路径加入了 system_server hook；hook 是插入原有系统路径的回调点。这条路线的能力来自系统位置。换到应用侧，第三方 `NotificationListenerService` 走标准应用路径，先要拿到用户授予的通知访问权，对其他应用的 Toast 也捕获不全。

有了事件流，轮询可以减少，但消费者这边仍要处理积压、丢弃和重试，并按 `seq` 与时间戳使动作幂等。读返回值的时候，几个字段各有所指：空 events 表示暂无可读事件，`unknown_session` 表示会话不存在；`dropped` 是共享队列的累计丢弃量，单个消费者遗漏了多少，要看它自己的游标。

<!-- gracker-diagram: ch18-09-10-event-queue -->
![事件共享队列配合每会话读取游标](../../assets/diagrams/ch18/ch18-09-10-event-queue.png)

图：系统 hook 写入共享事件队列，注册保存当前序号，drain 独立推进每个会话游标。实际容量至少200、事件TTL至少10分钟，并取各会话较大值。TTL 只管事件保留，会话注销走显式路径，dropped 是全局累计值。

敏感事件这条线上，几类内容走的路径不同，我们分开看。`sanitizeEventJsonInner()` 跳过 Toast 顶层 `text`。`drain()` 的 `resolveToastVaultText()` 会把可解析的 Toast vault 引用恢复为明文，再写入 summary。通知的选定字符串才按号码形态或长度启发式替换。截图像素在这套字符串脱敏之外，安全 bridge 缺位时事件入口也可保留原始 JSON。论文“敏感事件脱敏”的测试结果，覆盖的是它实际测试的路径，上面这些例外我们要单独对待。

<!-- gracker-diagram: ch18-09-11-event-privacy -->
![Toast、其他字符串与截图走不同的隐私路径](../../assets/diagrams/ch18/ch18-09-11-event-privacy.png)

图：当前 Toast 顶层文本可保留明文，drain 还可解析 Toast token，其他选定字符串才经过启发式替换。截图像素不经过字符串 sanitizer。2MiB是原始JPEG的内联阈值，Base64会变大，超限转为不内联，缓存与捕获状态要另查。

### 3.4 文件桥

AOHP 把 GUI 产生的文件与 CLI/API 消费的文件归一成任务对象，减少 agent 从截图猜路径的行为。这个设计依赖 privileged file bridge——具有系统权限的文件服务——以及后续工具与策略协作。固定 commit 的 `AohpFileBridgeService` 目前提供的主要是 `stat/list/recent/snapshot/diff` 这类有界查找与元数据比对，显式路径限定在公共外部存储；任意文件内容转发、跨用户共享和完整信息流检查，这个类尚未实现。

标准 Android 上，应用之间传文件，优先走 Storage Access Framework（系统文件选择框架）、`ContentProvider`/`FileProvider`、`content://` URI 与临时 URI grant。即使 Intent 指向某个 Activity，授权范围也不限于这个组件。`UriGrantsManagerService` 按接收方 UID 查找授权，再核对 URI 范围和读写模式。

共享存储的绝对路径还会受到 scoped storage（分区存储）、用户选择、MIME type、provider 生命周期和目标应用支持的影响。所以评估文件桥时，别下“比 Intent 更可靠”这类笼统判断，按上述因素逐项核对更稳妥。

落到一次具体的文件交接上，可审计的记录至少要包含下面几项：

- source provider、URI、MIME type、长度和内容摘要；
- grant 的读写方向、目标 package 与 UID、失效条件和持久化状态；
- 文件是否包含 vault token 或敏感派生内容；
- 目标动作是否会上传、分享、覆盖或删除；
- 操作完成后 grant 和临时文件怎样回收。


### 3.5 本地沙箱

`AohpContainerService` 通过 init 创建的 Unix domain socket 与设备侧 daemon 通信；daemon 是在后台处理容器命令的 native 进程。当前 CLI 把执行环境描述为 Linux chroot sandbox，skill 文档还说明这些 sandbox 共享设备 network namespace（网络命名空间）。名字叫 sandbox，隔离做到哪一步，要看 daemon 实际做了什么。

固定到 `d1fc184b...` 的实现会尝试 `unshare(CLONE_NEWNS)` 创建独立 mount namespace，进入每个 sandbox 的 cgroup，再执行 `chroot()`。mount namespace 隔离挂载视图，cgroup 可提供资源分组与限制，但这两步在当前实现里都是 best effort：namespace 创建失败时继续使用宿主挂载视图，cgroup 创建失败会记录“continuing without limits”，加入 cgroup 失败时调用处也照常往下走。所以评估时要把“调用过接口”和“隔离与限额已生效”分开，后者要拿失败路径上的实测结果作依据。

再看身份。init 配置让 daemon 以 root 和多项 Linux capability 启动，当前子进程路径上未见 `setuid()`/`setgid()` 降权；capability 是拆分后的 root 特权，seccomp 是系统调用过滤器。结合共享的 network namespace，这套实现有了文件系统视图、挂载和资源分组机制，强身份与网络隔离仍是缺口。

chroot 本身只改变路径解析的根目录。完整的安全隔离要按下面的清单逐项核对——UID/GID、SELinux domain、mount namespace 失败路径、capability、seccomp、cgroup、网络出口、设备节点和凭据挂载。`AohpSandboxSecurityGate` 的检查范围是命令字符串中出现的 `aohp://vault/`，离完整的命令语义、数据流或网络出口策略还有距离。所以当前原型适合受控的 Cuttlefish/userdebug 实验；要用它隔离不可信代码，这份清单就是还隔着的距离。

<!-- gracker-diagram: ch18-09-13-sandbox-boundaries -->
![chroot、mount namespace 与 cgroup 都需检查失败路径](../../assets/diagrams/ch18/ch18-09-13-sandbox-boundaries.png)

图：AOHP 经特权 Binder 与 Unix socket 调用 root daemon，尝试 namespace、资源分组后进入 chroot 执行。当前网络 namespace 共享、子路径未降UID，namespace或cgroup失败可继续。命令中拒绝 token 字面量，离完整语义或出口策略还有距离。

## 4. 安全信息流：设计目标与原型现状

论文的第三部分是安全信息流。这一节我们看它在当前原型里实现到了什么程度：先看论文的流程设计，再对照源码，把已经写出来的部分和还留着的缺口分开。

### 4.1 论文提出的处理流程

论文的敏感数据路径可以拆成六步：

1. source 被声明或启发式规则识别为敏感；
2. 明文进入 agent context 前替换为 typed placeholder；
3. vault 保存明文与 token 的映射；
4. agent 只携带 token 提交操作意图；
5. trusted executor 检查 source、purpose、destination、action 与 consent；
6. sink 前执行放行、确认或拒绝，并写审计记录。

其中三个术语先交代清楚。typed placeholder 是带有数据类别但不含明文的占位引用，例如 `<home-address:uuid>`。trusted executor 是获准解析引用并执行敏感操作的系统组件。consent 是绑定 source、用途、目的地和动作的用户确认。

这套模型要控制的是“数据已经交给某个 agent 之后又流向哪里”。Android 已有的机制回答的是另外两个问题：运行时权限回答某个 UID 能否访问资源，URI grant 回答接收方 UID 能否按指定模式访问某个 URI。至于 LLM prompt、tool result 和跨工具派生数据，两者的语义里都没有这一层。

<!-- gracker-diagram: ch18-09-14-flow-design -->
![论文设计把明文控制放在 source 与 sink 两端](../../assets/diagrams/ch18/ch18-09-14-flow-design.png)

图：论文期望先识别敏感 source，以 token 交给 agent，再由可信执行端检查用途与目标并执行动作。这是设计目标，六步设计与当前所有入口的强制执行之间，还要逐方法核对实现与例外。

### 4.2 当前 vault 是内存 token 表

先看 vault 的实现。AOHP framework commit `a2d4a80b...` 中，`AohpVaultService` 明确把实现标为 in-memory，核心状态如下：

```java
private static final String PREFIX = "aohp://vault/";
private final Map<String, Entry> mEntries = new ConcurrentHashMap<>();
```

`Entry` 直接保存 plaintext（明文）、category、source package 和创建时间。也就是说，这套映射只活在进程里，进程一重启就消失了；持久加密、硬件密钥绑定、用户切换隔离、自动过期和 secure erase（可验证安全擦除），在这个类里都还缺席。

token 的不透明性可以减少 agent 直接接触明文的机会。当前 `resolveVaultToken(token, purpose)` 做的是：校验共用的特权 permission、记录 `purpose`、读取映射；user、task、目的地和 consent 的绑定，这个方法都没有做。完整的用途授权或凭据存储保护，要等这些绑定补齐才能宣称。

<!-- gracker-diagram: ch18-09-15-vault-implementation -->
![当前 vault 是进程内映射，用途只记录到审计](../../assets/diagrams/ch18/ch18-09-15-vault-implementation.png)

图：当前实现给明文生成随机 token，并在 ConcurrentHashMap 中保存值与来源元数据。 resolveVaultToken 校验共用特权 permission 后读取，purpose只写审计；任务、用户、目的地和consent的绑定不在该方法内，重启后映射丢失。

### 4.3 当前 taint tracker 的传播范围

taint 在这里表示附在数据上的来源与敏感级别标记，也称 provenance metadata，和数据是否损坏无关。`AohpTaintTrackerService` 为 vault token 建立 `taintId`，记录 source app、category、sensitive 标志和时间。

接着 `AohpUiTreeSanitizer` 在 UI 字段替换为 vault token 时注册该元数据，security bridge 再在输入、tap、skill output、file share 等选定位置执行检查。

这里的 taint tracking 很容易让人想到 TaintDroid。TaintDroid 是 2010 年 OSDI 论文中的 Android 研究原型，修改 Dalvik 和系统路径实现多粒度动态 taint tracking；AOHP 当前的传播粒度与它不同：AOHP 的类没有在 Java/ART 指令、native 内存、Binder payload、文件内容和任意字符串变换中自动传播标签。所以“每一次 LLM 请求、每一个工具输入输出都自动携带 taint”这种写法，超出了源码能支持的范围。

顺带澄清一点：TaintDroid 从未成为 Android 标准安全组件，“后来被 Google 从 AOSP 移除”的说法对不上它的演进历史；AOHP 论文引用的只是这一研究方向。


### 4.4 策略检查与已知缺口

`AohpSecurityBridgeService` 已实现或部分实现的内容如下：

- UI tree 敏感字段替换；
- vault token 输入前的 sink 校验；
- 敏感 tap 和输入的 consent；
- skill input/output 策略；
- file share 检查；
- audit log 与部分 fail-closed 路径，例如输入策略异常时返回 DENY；fail closed 表示特定检查失败时默认拒绝，这个说法只覆盖这些路径，其余观察与动作入口要各自核对。

源码里未完成的位置写得很直白。下面的返回值用于文件读写策略尚未实现时拒绝请求：

```java
o.put("mode", "DENY");
o.put("stub", true);
o.put("reason", "file_read_policy_not_implemented");
```

这段代码只说明这两个 policy 方法的默认行为是 DENY；至于所有文件 I/O 是否都被它们中介，这段代码回答不了。再看它具体做了什么：文件列表的 `filterFileListJson()` 实际为路径加风险标签，share 策略主要看路径形态，不扫描文件内容，`targetPackage` 在此只是附带返回。


动作入口之间也有差别，我们逐个看：`injectTapWithTarget()` 调用语义 tap 策略，原始坐标 `injectTap()` 仅校验特权 permission 与 display owner 后直接注入，`checkTapPolicyInner()` 对空 resource ID 直接 ALLOW。当前临时批准按 package/resourceId/kind 保存 10 分钟，source、destination、金额和 task 都不逐次绑定；论文提出的细粒度 consent 设计，落到这些方法上还差这层绑定。

skill 一侧按规则状态走分支：`checkSkillOutputPolicy()` 在没有 sources 时可原样返回，`checkSkillInputPolicy()` 在未命中 sink 且没有触发 action 规则时可 ALLOW，缺失声明并不自动导向拒绝。`AohpSecurityAuditLog` 是最多 512 行的内存环形记录，持久与防篡改都在它的能力之外。所以我们写安全报告时，要逐个 sink 标明状态——implemented（已实现）、partial（部分实现）、stub（仅占位）、unobserved（未观测）——以代码现状为准，论文架构图只当目标看。

<!-- gracker-diagram: ch18-09-18-action-consent -->
![语义 tap、原始 tap 与临时批准的范围不同](../../assets/diagrams/ch18/ch18-09-18-action-consent.png)

图：带 target 的 tap 可进入语义策略，原始坐标 tap 仅校验特权与 owner；临时批准按包、字段和动作种类复用。 批准有效期10分钟，source、目标金额、destination和task都不逐次绑定；空resourceId还可直接ALLOW，有consent界面离完整动作约束还有距离。

### 4.5 五个 security case 怎样解读

论文在一个带敏感标注的支付应用上测试了五类行为：敏感显示替换、普通动作放行、敏感动作确认、未支持访问拒绝、敏感事件脱敏，报告五项全部通过。读这五个 Pass 时，我们先看它们的支持范围：作者当时的原型、标注应用与测试流程；这些结果和本文检查的 framework commit 之间，论文并未建立绑定。当前 commit 里的 Toast、空 resource ID、原始 tap 和用途审计等例外，都需要单独复测。所以历史的 Pass 要变成当前版本每条路径的结论，中间还隔着这次复测。

这五项之外，下面这些问题仍然开放：

- 任意第三方应用上的字段识别是否完整；
- 隐式流、native code、截图像素和 side channel（侧信道）的跟踪情况；
- prompt injection（提示注入）能否诱导已授权动作；
- 用户审批面对混淆、疲劳或界面覆盖攻击的表现；
- vault 在重启、多用户、备份和设备失窃场景下的安全性；
- framework service 的提权、绕过和 denial-of-service（拒绝服务）风险。


## 5. 实验数据：数字成立在哪个范围

评估要不要接入 AOHP，最后要落到实验数字上。论文的数字分两块：任务完成率和执行成本。我们分别看它们，每个数字都先问一句它成立在哪个子集上。

### 5.1 任务完成率

论文使用 OpenClaw 作为 agent 执行框架，设计了 30 个移动任务，覆盖 GUI、非 GUI、事件捕获、多源检索、记忆和混合工作流，每类 5 个。评分按 objective checkpoint（可客观验证的检查点）加权，所以完成率不是“完整完成任务数 / 30”，表里把完整完成和部分完成的任务数单独列了出来：

| 设置 | checkpoint 加权完成率 | 完整完成 | 部分完成 |
| --- | ---: | ---: | ---: |
| OpenClaw on stock Android | 54.44% | 13 | 7 |
| OpenClaw on AOHP | 75.56% | 20 | 5 |
| 差值 | +21.12 个百分点 | +7 | -2 |

这组结果支持的说法是：同一 agent 在该任务集上使用 AOHP 接口后，完成度提高。往外推到所有 Android 应用、设备、模型或 agent 框架都同幅度生效，就超出了这组数据的支持范围。


### 5.2 执行成本

成本这一侧，工具调用、时长、token 和 LLM 请求只统计两组都完整完成的 11 个任务；token 是模型处理文本时使用的计量单位：

| 设置 | 工具调用 | 时长 | Token | LLM 请求 |
| --- | ---: | ---: | ---: | ---: |
| stock Android | 233 | 33.94 min | 7,103,192 | 273 |
| AOHP | 129 | 18.93 min | 3,441,759 | 143 |
| 降幅 | 44.64% | 44.21% | 51.55% | 47.62% |

表中降幅沿用论文表 1。用表里显示的 33.94 和 18.93 分钟复算，时长降幅约为 44.23%，与论文报告的 44.21% 略有出入。论文没有列出更高精度的时长，差异的原因也就确认不了。

这 11 个任务的 input token 降低了 51.50%，output token 降低了 57.48%。论文作者的解释是，操作步骤少了，返回的观察结果也更紧凑，模型收到的上下文随之缩短，请求次数也少了。

论文表格给出的是这 11 个任务的汇总值。复现实验时，下面这些信息仍然缺失，需要自己补齐：

- 模型名称、版本、采样参数和输入 token 的计数方式；
- stock 与 AOHP 的提示词、tool schema（工具参数契约）和重试策略；
- 每个任务的多次运行分布，光有单组 aggregate（汇总值）不够；
- 设备/模拟器配置、温度、网络和应用版本；
- AOHP 系统服务自身的 CPU、内存、GPU、磁盘和能量；
- 对 AppFunctions、Accessibility 自动化或其他结构化 baseline（对照方案）的比较。

“token 减半”是这 11 个共同成功任务上的测量结果。把它归到 SUI 单一机制头上之前，我们先看这组对比里同时变化的东西：文件桥、事件流、CLI、虚拟显示和路径长度都在变。拆出各自贡献需要消融实验——逐项关闭机制来测量各自贡献——论文没有给出，各机制的贡献比例目前无从分离。


## 6. Android 17 AppFunctions 的标准平台边界

看完研究原型，我们回到标准平台，看 AppFunctions 的 API 形态、system_server 的启动路径和 DeviceConfig 参数；下一节再把它和 AOHP 放在一起对照。

### 6.1 API 演进

AppFunctions 是目标应用主动发布结构化 function、再由获授权 caller 搜索和执行的平台接口。它从 API 36 进入平台，Android 17 / API 37 扩展了动态注册、搜索、观察和 activity-scoped function 等能力。

官方概览（2026-12-09 更新）仍把 AppFunctions 标为 experimental preview（实验性预览），API 还可能调整。设备上能查到 function，Gemini 却用不了，先核对接入资格和测试版本。要在 Gemini 中测试和发布，开发者需要申请加入 Connected Apps Platform 开发者预览，在 Google Connected Console 保存应用详情后再上传 App Bundle 并提交。Connected App 发布前，只有测试名单上的账号能用这项集成，而且仅限已提交的 App Bundle 版本。

接入时先分清两种 provider（能力提供方）形态：

| 形态 | 声明与实现 | 生命周期 |
| --- | --- | --- |
| `AppFunctionService` | XML metadata + manifest service | 系统可按调用绑定服务，适合全局能力 |
| runtime registration | XML metadata + `registerAppFunction(s)` | 只能从 Activity 或 Service context 注册，随 registration/context 生命周期 |

metadata 是 function 的标识、参数、作用域等描述信息。r1 描述的两种形态都在 XML asset 声明 function，差别在 property 所在位置：service-based 放在 `<service>` 下，并要求 `BIND_APP_FUNCTION_SERVICE` 与对应 intent action，scope 始终 global；runtime 放在 `<application>` 下，activity scope 只能从 Activity context 注册。运行时注册只能给已声明的标识绑定实现。`setAppFunctionEnabled()` 只适用于服务提供的 function，运行时实现要靠注册和注销来管理。

兼容 Android 16 时，同一个应用一次只能启用一个 `AppFunctionService` 实现。同时启用多个实现，行为未定义。Android 17 r1 的服务分派还要看 `enableMultiServiceBugfix()`：开启时按包名和 function 标识查服务类名，关闭时按包解析服务。兼容两版的应用建议仍用一个服务，按 `getFunctionIdentifier()` 分派请求。


应用可以搜索和执行自己包里声明的 function，无需跨包权限。搜索其他包的 function 时，caller 需要 `EXECUTE_APP_FUNCTIONS`、`EXECUTE_APP_FUNCTIONS_SYSTEM` 或 `DISCOVER_APP_FUNCTIONS` 之一，并且目标包对 caller 可见。搜索结果是当时的快照，应用更新后，执行时的 metadata 可能已经变了。

跨包执行时，单有 `DISCOVER_APP_FUNCTIONS` 不够。r1 的 V2 模型下，`EXECUTE_APP_FUNCTIONS` 还要通过 caller→target 的 allowlist，`EXECUTE_APP_FUNCTIONS_SYSTEM` 可免此 allowlist；V2 关闭时按 legacy 的 `EXECUTE_APP_FUNCTIONS` 路径检查。调用身份、用户和企业策略、function 是否启用也会影响执行结果。

公开文档把这类 caller 视为受信任调用方，普通应用默认发现和执行不了所有其他应用的 function。


从 Activity 注册时，官方建议优先用 activity scope，能保证该 Activity 同时只存在一个实例时才考虑 global。调用 activity-scoped function 要指定已注册的 Activity ID；调用 global function 则要留空。r1 在校验 scope 时发现 ID 缺失、多传或不匹配，会返回 `ERROR_FUNCTION_NOT_FOUND`。

注册进程被冻结时，系统不会进入该实现。发起注册的 Activity 或 Service 销毁后，系统会移除注册。但只要注册还在，系统就持有实现对象的强引用，所以功能不再可用时，注册方应主动调用 `AppFunctionRegistration.unregister()`。AppFunctions 替代不了 AOHP 的虚拟显示后台 GUI session。

<!-- gracker-diagram: ch18-09-26-runtime-lifecycle -->
![runtime 注册随 context、进程和冻结状态变化](../../assets/diagrams/ch18/ch18-09-26-runtime-lifecycle.png)

图：runtime function只对已注册的对应scope可调用；注册进程被冻结时返回不可用，销毁或死亡时清理注册。任意后台GUI workspace它当不了，注册方应显式unregister，activity scope也要匹配目标activity，AOHP显示session它也替代不了。

### 6.2 system_server 如何启动服务

我们先看服务怎样启动。`android-17.0.0_r1` 的 `SystemServer` 通过 `AppFunctionManagerConfiguration.isSupported(context)` 决定是否启动主服务；gate 是控制某段代码是否生效的条件开关。启动条件如下：

```java
if (AppFunctionManagerConfiguration.isSupported(context)) {
    t.traceBegin("StartAppFunctionManager");
    mSystemServiceManager.startService(AppFunctionManagerService.class);
    t.traceEnd();
}
```

`AppFunctionManagerConfiguration.isSupported()` 在该 tag 中返回 `enableAppFunctionManager()` flag，`AppFunctionManagerService.onStart()` 发布 Binder service（跨进程调用入口）前会再次检查相同条件。

这段代码说明功能受 build/device flag 控制。至于所有 AOSP user build 的默认开关状态，要按各 build 的 flag 配置逐个确认，仅凭这个分支推不出来。

V2 permission 模型还有独立的 `enableAppFunctionPermissionV2()` gate，`SystemServer` 会据此先启动 `AllowlistService`；allowlist 是明确列出获准主体的许可名单。构造函数中的 access service、`AppInteractionServiceImpl` 和 allowlist reader 也分别受 flag 管理——这些 gate 让权限与交互能力可以分阶段配置。


### 6.3 metadata、搜索与动态注册

服务起来之后，我们跟着一次调用走一遍。在 `android-17.0.0_r1` 中，可追踪的主要路径如下：

1. 应用在 XML asset 与 manifest property/service 中声明 function；
2. 应用声明与系统索引链路提供 metadata，system_server 的 reader/cache/sync 组件关联这些描述与运行时状态；
3. `AppFunctionManager.searchAppFunctions()` 通过 `AppSearchManager` 查询可见 metadata，`AppSearchManager` 提供设备内结构化索引与搜索；
4. caller 组装 `ExecuteAppFunctionRequest`，调用 `executeAppFunction()`；
5. `AppFunctionManagerServiceImpl` 校验调用身份、用户和企业策略、执行权限及启用状态。启用动态 function 时还会核对请求的 scope；
6. 对运行时注册的 function，系统从注册表找到对应实现。对服务提供的 function，系统解析并绑定目标 `AppFunctionService`；
7. 执行成功时，系统先处理响应中的 URI 授权，再通过 Binder 回调 `IExecuteAppFunctionCallback.onSuccess()` 返回结果。`AppFunctionManager` 把结果交给应用的 `onResult()`，错误则交给 `onError()`。

如果调用成功却读不到返回的文件，先看响应。API 37 的 `AppFunctionUriGrant` 受 V2 权限开关控制。提供方要把 `content://` URI 放进结果文档或 extras，构造 `ExecuteAppFunctionResponse` 时还要传入对应的授权列表，指定读、写或两者。`ContentProvider` 也得允许对该 URI 授权。只返回 URI 不会给调用方新增权限。

这类授权通常持续到设备重启，调用结束时不会自动回收。若提供方设置了 `FLAG_GRANT_PERSISTABLE_URI_PERMISSION`，接收方还要调用 `ContentResolver.takePersistableUriPermission()` 才能跨重启保留授权。

取消和日志都不走结果回调。`AppFunctionManager` 把服务端返回的 `ICancellationSignal` 接到调用方的 `CancellationSignal` 上，调用方通过它发出取消请求。执行日志由服务端记录；要查请求和响应的落盘记录，还得确认构建可调试，且 `enableRequestResponseLogging()` 已开启。

系统校验过 caller，提供方能拿到它的包名吗？API 37 对 `AppFunctionService.onExecuteFunction()` 的约定是：`callingPackage` 为空字符串，`callingPackageSigningInfo` 表示签名未知。r1 在 V2 开启时传入这两个值，关闭时沿用旧的传参路径。官方建议不要根据这两个参数改变业务行为，也别指望用它们还原调用方身份。

`onExecuteFunction()` 在主线程执行。耗时操作要移到工作线程，尽量响应取消请求，无论成功或失败都要回调。业务授权仍由提供方负责：创建订单、分享文件、读取账号或修改设备状态时，应用还得检查登录态、用户确认、数据权限和幂等性。


### 6.4 DeviceConfig 参数的准确含义

`ServiceConfigImpl` 从 DeviceConfig 的 `appfunctions` namespace 同步读取以下参数；DeviceConfig 是平台按命名空间保存运行时配置的机制，namespace 用来隔离不同模块的键：

| property | 默认值 | 用途 |
| --- | ---: | --- |
| <code>execute_<wbr>app_<wbr>function_<wbr>cancellation_<wbr>timeout_<wbr>millis</code> | 5000 ms | 取消信号发出后，强制解绑目标 service 前的等待时限 |
| <code>search_<wbr>app_<wbr>function_<wbr>page_<wbr>size</code> | 20 | 内部搜索分页 |
| <code>app_<wbr>function_<wbr>metadata_<wbr>change_<wbr>debounce_<wbr>ms</code> | 500 ms | metadata 变更 debounce |
| <code>app_<wbr>function_<wbr>enabled_<wbr>state_<wbr>change_<wbr>debounce_<wbr>ms</code> | 200 ms | enabled state 变更 debounce |
| <code>app_<wbr>function_<wbr>enabled_<wbr>state_<wbr>change_<wbr>max_<wbr>debounce_<wbr>ms</code> | 1000 ms | debounce 最大等待 |
| <code>app_<wbr>function_<wbr>allowlist_<wbr>cache_<wbr>size</code> | 5 | 可缓存 allowlist 的 agent package 数量上限 |

debounce（防抖）会在连续变更后等待一小段时间再处理，避免同一批更新触发多次工作。读这张表时，这个类取配置的方式有两处容易误读。其一，一般 getter 每次调用都直接读对应键，`OnPropertiesChangedListener` 一类的配置监听与永久缓存均未采用；唯一例外是搜索分页——先用合法的 `sTestPageSize` 覆盖，否则读 DeviceConfig，仅接受 1–10,000，非法值回退 20。

其二，配置读取发生在实际调用 getter 时，服务本身无需为此重启。不过“读到了新值”和“消费者已热更新”要分开看：`SystemAppFunctionAllowlistReader` 构造 `LruCache` 时读取 cache size，此后该类未监听此配置，也未见对既有 cache 调用 resize；已建立连接和已安排任务同样各有各的取值时机。

<!-- gracker-diagram: ch18-09-27-config-read-times -->
![DeviceConfig getter 与消费者取值时机分开](../../assets/diagrams/ch18/ch18-09-27-config-read-times.png)

图：r1 使用 appfunctions 命名空间；一般getter实时读取，搜索page size还有测试覆盖与1–10,000范围校验。读取新值与既有消费者立即重配是两回事。allowlist reader构造LruCache时取cache size，已建连接和延迟任务也须看自己的取值点。

最后是一处容易看错的参数：`services/appfunctions/Android.bp` 中 stats log generator 的 `--minApiLevel 35` 只属于生成 `AppFunctionsStatsLog` 的构建命令。API 35 以下是否“不生成服务”、AppFunctions 主 API 的引入版本，都要另找依据。API 的版本范围以 SDK stubs（SDK 暴露的 API 签名）、`@AddedIn` 文档和 feature flag 为准。

## 7. AOHP 与 AppFunctions 的准确对照

标准 Android 上常见的三条入口用途不同。`AccessibilityService` 面向辅助功能，依据可访问性树观察和操作 UI。`VoiceInteractionService` 是每个用户选择的 assistant 角色入口。AppFunctions 则由目标应用主动发布结构化能力。

这里容易把权限方向看反。服务提供方在 `<service android:permission="…">` 中指定绑定所需的权限，系统检查的是发起绑定的调用方。以 `AppFunctionService` 为例，服务要求签名权限 `BIND_APP_FUNCTION_SERVICE`，由系统来绑定。跨包执行 function 的应用走 `AppFunctionManager`，要查的是第 6.1 节的执行权限。普通应用只在 manifest 里请求 `BIND_APP_FUNCTION_SERVICE`，拿不到这项签名权限。

我们的建议是，产品优先采用目标应用明确发布的 function；只有业务确属辅助功能或系统 assistant 时，才使用相应服务角色，并把用户授权、可见提示与撤销路径纳入设计。

| 维度 | AOHP 研究原型 | Android 17 AppFunctions |
| --- | --- | --- |
| 交付方式 | AOSP fork + system services + privileged app/CLI | Android platform API + system_server service + Jetpack 辅助库 |
| 能力来源 | API、CLI、SUI、GUI、skills | 应用声明的结构化 function |
| legacy 应用 | 可通过 UI/CLI 适配，但语义质量不稳定 | 未声明 function 的应用不会自动获得 function |
| 后台 GUI | 特权虚拟显示与自定义 Activity/display policy | 不提供任意后台 GUI workspace |
| 执行生命周期 | AOHP session、display、container 和 agent driver | Service binding 或 Activity/Service runtime registration |
| 安全模型 | vault token、字段声明、边界策略、consent、审计原型 | Binder 身份、权限、package visibility、allowlist、enabled state、URI grant |
| 数据传播 | 原型在选定 UI/tool/file 边界记录 taint metadata | 不提供跨 LLM/tool 的通用 taint tracking |
| 兼容成本 | 需要定制系统镜像和持续合并 AOSP | 标准设备可用性由 API、flag、扩展库和 OEM 配置决定 |
| 成熟度 | README 明示 early-stage research prototype | API 仍标为 experimental preview，但属于标准平台接口 |

两者也可以组合：AppFunctions 适合让应用主动暴露稳定、类型化的操作，AOHP 探索系统如何容纳 legacy GUI、跨服务记忆、虚拟执行和敏感数据引用。组合之前先定好单一的身份、consent、审计和撤销模型，否则两个控制面可能给同一个 agent 重复授权。


## 8. 对工程团队的建议

前面的分析落到工程上，我们按三类角色分别给建议：应用开发者、系统与 ROM 开发者、安全评审。

### 8.1 应用开发者

接入时，我们建议按下面的顺序选方案：

1. 对稳定业务能力使用 AppFunctions、公开 SDK、Provider 或受控 deep link（应用内深链入口）；
2. 对未提供结构化入口的 UI，使用 Accessibility/UI automation 只做兼容路径；
3. 为每个动作标明 read-only（只读）、reversible（可撤销）、destructive（破坏性）或 external side effect（外部副作用）——只读、可撤销、破坏性或有外部副作用；
4. 对支付、发送、发布、删除和权限变更要求用户确认；
5. 返回可验证的结果 ID、状态和幂等键。幂等键用于识别重试，防止同一动作执行两次；
6. 文件通过 `content://` URI 和最小范围 grant 交接；
7. 日志中记录 function、目标对象、结果和取消状态，过滤敏感参数。只有能可靠识别调用方时才记录 caller；API 37 的服务回调给不了这个保证。

结构化接口的价值来自少走 GUI 步骤和减少观察噪声。AOHP 实验给出的是方向性的佐证，落到我们自己的项目上，仍要测自己的成功率、延迟、token、回退率和错误后果。


### 8.2 系统与 ROM 开发者

做系统级 agent，我们至少要把下面这些权力拆开：

- 发现能力；
- 读取结构化状态；
- 启动组件；
- 注入输入；
- 解析 vault token；
- 执行 shell/container；
- 访问文件与传感器；
- 代表用户确认外部副作用。

权限设计上，AOHP 当前多个服务共用 `MANAGE_AOHP_VIRTUAL_DISPLAY` 这一 `signature|privileged` permission。研究镜像便于迭代；生产设计则应按能力拆分 permission、AppOp 和 role：permission 校验调用资格，AppOp 记录或限制具体操作，role 表示用户选择的系统角色。每次调用还应绑定 caller UID、user、display、task 与 purpose，避免一次授权被挪到另一项任务上。

虚拟显示的并行度也要纳入资源管理：

- 设定每 agent、每 user 和全局 display 上限；
- 前台用户交互拥有更高 CPU/GPU/thermal 优先级；
- session 空闲、owner 死亡或 screen-off 时回收资源；
- 防止一个 display 上的应用观察或影响另一个 display；
- 对输入注入、截图、secure content 和 clipboard 建立独立审计；
- 用 `dumpsys display/window/activity`、Perfetto、meminfo 和 power rail 验证；power rail 是设备硬件电源轨的能量计数方式。


### 8.3 安全评审

做安全评审时，“有 vault 和 taint”这两个名词说明不了什么，我们逐条回答下面的问题：

1. source 怎样声明，启发式误报和漏报怎样处理；
2. token 是否可伪造、重放、跨 user 使用或通过日志泄露；
3. plaintext 在内存、Binder、文件、截图和 crash dump 中出现在哪里；
4. derived value（由敏感输入计算出的派生值）的标签怎样合并和降级；
5. 每个 sink 的策略是 implemented、partial、stub 还是 unobserved；
6. consent UI 是否绑定准确的 source、destination、amount 和 action；
7. prompt injection（把外部数据伪装成指令的提示注入）能否改变 purpose 或绕过 confirmation；
8. 审计日志是否可篡改，保留多久，由谁读取；
9. 服务重启、设备重启、备份恢复和用户切换时怎样处理；
10. fail closed 会不会被攻击者反复触发，形成可利用的拒绝服务。


## 9. 如何复现与扩展这些结论

如果要自己验证上面的结论，我们建议把复现 AOHP 论文的实验拆成四组；baseline 是用来比较增益的对照设置：

| 组 | 目的 | 主要指标 |
| --- | --- | --- |
| stock GUI | 建立原始 agent baseline | 完成率、步骤、token、时长 |
| stock structured | 隔离 Accessibility/AppFunctions 的贡献 | 同上，并记录结构化覆盖率 |
| AOHP interface | 测量 SUI、event、file、CLI 的组合收益 | 成功率、回退率、事件丢失 |
| AOHP full security | 加入 vault、consent、policy | 泄露率、误拒绝、审批次数、延迟 |

跑的时候，每个任务运行多次并随机化顺序，固定模型与 tool schema，保存完整的调用 trace（按时间排列的模型、工具和系统调用记录）。资源侧同时采集 system_server、agent driver（驱动任务执行的 agent 进程）、目标应用、SurfaceFlinger 和 sandbox 的 CPU、PSS（按共享页比例折算后的进程内存占用）、GPU 与能量。安全侧加入未标注应用、custom View、WebView、native code、恶意 tool output、过期 token、跨用户和进程重启 case。


这些测试做完，我们才能回答某个 AOHP 机制在目标产品上的收益和风险。论文给出可运行原型与初步结果，Android 17 给出标准化 AppFunctions 控制面，两者都还在快速演进。

## 10. 参考资料

### AOHP 一手资料

- [AOHP 论文：arXiv 2606.23449](https://arxiv.org/abs/2606.23449)
- [AOHP 项目仓库](https://github.com/aohp-os/aohp)
- [AOHP README：原型适用范围与构建基线](https://github.com/aohp-os/aohp/blob/b8ab9e98a2bd51f7fbd01a95d3b45dca078c5884/README.md)
- [AOHP framework fork：`AohpVirtualDisplayService`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpVirtualDisplayService.java)
- [AOHP framework fork：`DisplayManagerService` 的焦点检查](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/display/DisplayManagerService.java#L2050-L2055)
- [AOHP framework fork：`AohpEventStreamService`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpEventStreamService.java)
- [AOHP framework fork：`AohpSecurityBridgeService`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpSecurityBridgeService.java)
- [AOHP framework fork：`AohpVaultService`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpVaultService.java)
- [AOHP framework fork：`AohpTaintTrackerService`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpTaintTrackerService.java)
- [AOHP framework fork：`AohpContainerService`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpContainerService.java)
- [AOHP framework fork：`AohpFileBridgeService`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpFileBridgeService.java)
- [AOHP framework fork：`AohpUiTreeDumper`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/accessibility/java/com/android/server/accessibility/AohpUiTreeDumper.java)
- [AOHP framework fork：`AohpUiTreeSanitizer`](https://github.com/aohp-os/platform_frameworks_base/blob/a2d4a80ba16211ac73eee4baf6e73d6c7ba669fe/services/core/java/com/android/server/aohp/AohpUiTreeSanitizer.java)
- [AOHP sandbox skill：chroot 与共享 network namespace](https://github.com/aohp-os/aohp/blob/b8ab9e98a2bd51f7fbd01a95d3b45dca078c5884/skills/aohp-sandbox/SKILL.md)
- [AOHP container daemon：mount namespace、cgroup 与 `chroot()`](https://github.com/aohp-os/platform_system_core/blob/d1fc184b0a138a5a1b1da70512516cd2406980d9/aohp-containerd/container_manager.cpp)
- [AOHP container daemon init 配置：root、capability 与 socket](https://github.com/aohp-os/platform_system_core/blob/d1fc184b0a138a5a1b1da70512516cd2406980d9/aohp-containerd/aohp-containerd.rc)

### Android 17 一手资料

- [Android 17 `AppFunctionManager`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionManager.java)
- [`AppFunctionService` API：服务数量和调用方信息的版本限制](https://developer.android.com/reference/android/app/appfunctions/AppFunctionService) 与 [Android 17 服务回调实现](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionService.java)
- [Android 17 `AppFunctionManagerConfiguration`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionManagerConfiguration.java)
- [Android 17 `AppFunctionManagerService`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerService.java)
- [Android 17 `AppFunctionManagerServiceImpl`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerServiceImpl.java)
- [Android 17 `AppFunctionMetadata`：作用域与 Activity ID](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionMetadata.java)
- [执行回调 `IExecuteAppFunctionCallback`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/IExecuteAppFunctionCallback.aidl) 与 [回调顺序](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/SafeOneTimeExecuteAppFunctionCallback.java)
- [Android 17 `UriGrantsManagerService`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/uri/UriGrantsManagerService.java) 与 [`AppFunctionUriGrant` API](https://developer.android.com/reference/android/app/appfunctions/AppFunctionUriGrant)
- [服务的 `android:permission` 属性](https://developer.android.com/guide/topics/manifest/service-element) 与 [Android 17 平台权限声明](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/AndroidManifest.xml)
- [Android 17 `ServiceConfigImpl`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/ServiceConfigImpl.java)
- [Android 17 `SystemServer`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/java/com/android/server/SystemServer.java)
- [Android 17 `OnDeviceIntelligenceManager`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/packages/NeuralNetworks/framework/module/java/android/app/ondeviceintelligence/OnDeviceIntelligenceManager.java)
- [AppFunctions 概览](https://developer.android.com/ai/appfunctions)
- [Connected Apps 的测试与发布条件](https://developer.android.com/ai/appfunctions/create-manage-connected-apps)
- [平台 `AppFunctionManager` API](https://developer.android.com/reference/android/app/appfunctions/AppFunctionManager)
- [平台 `android.app.appfunctions` API](https://developer.android.com/reference/android/app/appfunctions/package-summary)
- [DisplayManager `VirtualDisplay` API](https://developer.android.com/reference/android/hardware/display/DisplayManager)
- [Android 多显示 Activity 启动策略](https://source.android.com/docs/core/display/multi_display/activity-launch)
- [TaintDroid OSDI 2010](https://www.usenix.org/conference/osdi10/legacy-presentation/taintdroid-information-flow-tracking-system-realtime-privacy)

### 库内延伸

- [系统托管 GenAI 与 OnDeviceIntelligence](../../part1-fundamentals/ch05-cpu-power/05-ondevice-ai-runtime-npu.md)
- [跨进程内存共享与端侧推理预算](../../part1-fundamentals/ch04-memory/10-cross-process-memory-ai-inference.md)
- [Agent Perfetto 分析协议](../../part3-tools/ch14-perfetto/11-agent-perfetto-analysis-protocol.md)
