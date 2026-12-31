---
title: Bluetooth LE Audio 延迟与功耗性能
chapter: '5.9'
section: '5.9'
status: finalized
applicable_versions: Android 13 (API 33) - Android 17 (API 37)
last_verified: '2026-12-29'
last_source_verified_at: '2026-12-29'
last_verified_against: AOSP android-17.0.0_r1, Core 5.4 (EC 18552), BAP 1.0 (EC 19096), ASCS 1.0.1, HAP 1.0
confidence: medium-high
consolidated_from:
- src/part1-fundamentals/ch05-cpu-power/5.23-android17-background-audio-hardening-leaudio-power-source.md
sources:
- type: official
  path: developer.android.com/about/versions/13/features (LE Audio support)
- type: official
  path: https://source.android.com/docs/core/connect/bluetooth (Android Bluetooth architecture)
- type: official
  path: https://developer.android.com/develop/connectivity/bluetooth/ble-audio/overview
- type: official
  path: https://source.android.com/docs/core/connect/bluetooth/asha
- type: spec
  path: https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/12014-HAP-html5/out/en/index-en.html (HAP 1.0 section 3.7)
- type: official
  path: https://www.bluetooth.com/auracast/faq/ (PBP configurations)
- type: spec
  path: https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/Core-54/out/en/low-energy-controller/link-layer-specification.html (Vol 6 Part B sections 4.4.6, 4.5 and 5.1.15-16)
- type: spec
  path: https://www.bluetooth.com/specifications/specs/html/?src=Core-54/out/en/host-controller-interface/host-controller-interface-functional-specification.html (Vol 4 Part E sections 7.7.5, 7.7.65.25-30, 7.8.97-109 and 7.8.116)
- type: spec
  path: https://www.bluetooth.org/DocMan/handlers/DownloadDoc.ashx?doc_id=573590 (BAP 1.0 Errata Correction 19096 section 3)
- type: spec
  path: https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/BAP_v1.0/out/en/index-en.html (sections 2.2.1 and 5.6, unicast CIS/CIG; sections 7.1-7.2, presentation and total system delay)
- type: spec
  path: https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/ASCS_v1.0.1/out/en/index-en.html (sections 5.5-5.6 and 5.9, ASE stop and release)
- type: official
  path: https://source.android.com/docs/core/connect/bluetooth/verifying_debugging (HCI snoop scope and restart requirement)
- type: official
  path: https://source.android.com/docs/core/audio/sco-audio-mgmt (Android 17 SCO, compatible HAL and property requirements)
- type: official
  path: https://developer.android.com/reference/android/media/AudioManager (communication routing and SCO API lifecycle)
- type: official
  path: https://developer.android.com/reference/android/bluetooth/BluetoothAdapter
- type: official
  path: https://developer.android.com/reference/android/bluetooth/BluetoothLeAudio
- type: official
  path: https://source.android.com/docs/core/power/platform_mgmt
- type: official
  path: https://source.android.com/docs/core/power/systemsuspend
- type: official
  path: https://perfetto.dev/docs/data-sources/cpu-freq
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/audio/AudioDeviceBroker.java
- type: aosp
  path: frameworks/av/services/audiopolicy/enginedefault/src/Engine.cpp
- type: aosp
  path: frameworks/base/apex/jobscheduler/service/java/com/android/server/DeviceIdleController.java
- type: aosp
  path: packages/modules/Bluetooth/android/app/src/com/android/bluetooth/le_scan/ScanManager.java
- type: aosp
  path: packages/modules/Bluetooth/system/stack/btm/btm_iso_impl.h
- type: aosp
  path: packages/modules/Bluetooth/system/audio_hal_interface/aidl/le_audio_software_aidl.cc
- type: aosp
  path: system/media/audio/include/system/audio-hal-enums.h
- type: aosp
  path: packages/modules/Bluetooth/system/bta/le_audio/state_machine.cc
- type: aosp
  path: packages/modules/Bluetooth/system/stack/include/btm_iso_api.h
- type: aosp
  path: packages/modules/Bluetooth/system/stack/hcic/hciblecmds.cc
- type: aosp
  path: packages/modules/Bluetooth/android/app/src/com/android/bluetooth/le_audio/
- type: aosp
  path: packages/modules/Bluetooth/system/bta/le_audio/codec_manager.cc
- type: aosp
  path: hardware/interfaces/bluetooth/audio/aidl/android/hardware/bluetooth/audio/SessionType.aidl
- type: aosp
  path: system/media/audio/include/system/audio-base-utils.h (AUDIO_DEVICE_OUT_BLE_HEADSET, AUDIO_DEVICE_OUT_BLE_SPEAKER, AUDIO_DEVICE_OUT_BLE_BROADCAST, AUDIO_DEVICE_OUT_BLE_HEARING_AID, AUDIO_DEVICE_OUT_BLE_CENTRAL)
tags:
- bluetooth
- le-audio
- lc3
- latency
- power
- audio
- isochronous
related_chapters:
- '1.20'
- '5.7'
- '11.4'
last_deep_review_at: '2026-08-22T15:48:00+08:00'
last_idle_audit_at: '2026-10-13T10:47:38+08:00'
last_rework_at: '2026-12-29T13:39:09+08:00'
---

# Bluetooth LE Audio 延迟与功耗性能

Android 13（API 33）加入了系统级 LE Audio 支持。到 Android 17（API 37），AOSP 仍同时支持 Classic Audio（蓝牙经典音频）与 LE Audio。同一副双模耳机，播放音乐时可能走 A2DP，通话时可能走 HFP，也可能使用 LE Audio 单播。手机还可能支持 LE Audio 广播。测延迟和功耗之前，我们得先确认这次用的是哪条路径。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

LE Audio 的延迟和功耗由整条音频路径共同决定：从 LC3 编解码（LE Audio 的标准 Codec）、AudioFlinger 缓冲，到 Bluetooth Audio HAL（硬件抽象层）的数据路径，再到 ISO（等时传输）调度、射频环境和耳机端渲染，每一段都贡献自己的延迟与功耗。所以看到“BLE”“7.5 ms 帧”或“硬件 offload（把部分处理移出 Host 主路径）”这些字眼时，我们先想清楚它对应路径上的哪一段；一台设备延迟低不低、省不省电，最后要靠对具体路径的分段测量来回答。

另外，LE Audio 的 Controller（蓝牙控制器）与 vendor（芯片或设备厂商）实现高度依赖芯片和固件，内核标签对 LC3、ISO 与功耗实现留有很大自由度，同一标签下各设备的做法可以差别很大。所以下任何结论之前，我们先分清两类东西：AOSP 源码能证明的系统行为，和只能在具体设备上实测的行为。

## LE Audio 的协议模型

拆延迟和功耗之前，我们先把协议模型搭起来：控制面有哪些服务、等时数据怎么组网、Codec 能力怎么协商。模型清楚了，后面看延迟、功耗和系统路径时，各段的名词才对得上号。

### GAF、BAP 与控制服务

LE Audio 的控制面位于 Generic Audio Framework（GAF，通用音频框架）。下表这些组件负责能力发现、状态迁移和参数协商，音频数据本身另走等时通道；第三列是我们做性能分析时各自的意义。

| 组件 | 职责 | 对性能分析的意义 |
|---|---|---|
| BAP（Basic Audio Profile） | 定义单播、广播的音频流配置和过程 | 决定能力发现、Codec 与 QoS（服务质量）配置的基本规则 |
| PACS（Published Audio Capabilities Service） | 发布设备支持的 Codec 能力和可用音频上下文 | 配置只能从双方兼容的能力集合中选择 |
| ASCS（Audio Stream Control Service） | 管理单播 ASE 状态 | 流启动、停止和重配置需要经过状态迁移 |
| CAP（Common Audio Profile） | 协调一个或多个设备上的音频过程 | 左右耳、多设备同步不能只看单条链路 |
| VCS / VOCS | 音量和通道偏移控制 | 属于控制面，不应和媒体数据路径混在一起计时 |
| MCS / TBS | 媒体与电话控制 | 播放控制和音频承载可以走不同协议过程 |

<!-- gracker-diagram: ch05-09-gaf-control-and-audio-plane -->
![GAF 控制服务与等时音频的分工](../../assets/diagrams/ch05/ch05-09-gaf-control-and-audio-plane.png)

图：这张图画的是各服务之间的职责依赖，音频并不在每个服务之间依次转发。PACS/ASCS 等通过 GATT 管理能力与状态，媒体数据另走等时路径。控制面操作时间与声学延迟属于两条时间线，我们分析时要分开计时。

先看首次启动。ASCS 管理的 ASE（Audio Stream Endpoint，音频流端点）通常从 Idle 出发，依次经过 Codec Configured、QoS Configured、Enabling，最后进入 Streaming。

<!-- gracker-diagram: ch05-09-ase-initial-start -->
![ASE 首次启动的典型状态链](../../assets/diagrams/ch05/ch05-09-ase-initial-start.png)

图：恢复播放时可以复用已有配置。等本地 Controller 确认关联的 CIS（Connected Isochronous Stream，连接等时流）建立成功后，接收方才可以发起 Receiver Start Ready。对 Source ASE，接收方是客户端；对 Sink ASE，服务端自己就是接收方，会在就绪时自行完成这一步。看手机向耳机播放的日志时，不必等手机给耳机的 Sink ASE 写 Receiver Start Ready。

正常停止时，服务端接受 Disable 后，Sink ASE 直接回到 QoS Configured；Source ASE 先进入 Disabling，等服务端接受客户端的 Receiver Stop Ready 后再回到 QoS Configured。

<!-- gracker-diagram: ch05-09-ase-disable-direction-branches -->
![ASE 停止必须按 Sink 与 Source 分支](../../assets/diagrams/ch05/ch05-09-ase-disable-direction-branches.png)

图：Sink/Source 指服务端端点的音频方向。停用 ASE 后，关联的 CIS 可以保留。反过来，如果服务端检测到 CIS 丢失，处于 Streaming 或 Disabling 的 ASE 会直接回到 QoS Configured。只看最终状态，区分不了正常停流和链路丢失。

Release 与 Disable 的目的不同。服务端接受 Release 后，ASE 进入 Releasing。释放完成后，如果服务端缓存了 Codec 配置，ASE 回到 Codec Configured，否则回到 Idle。缓存的也可能是服务端偏好的配置，恢复播放前还要核对配置值。

<!-- gracker-diagram: ch05-09-ase-release-and-codec-cache -->
![ASE 释放与 Codec 配置缓存](../../assets/diagrams/ch05/ch05-09-ase-release-and-codec-cache.png)

图：一个或多个 CIS 组成一个 CIG（Connected Isochronous Group，连接等时组）。在同一服务端上，`CIG_ID` 和 `CIS_ID` 都相同的一对 Sink ASE 和 Source ASE 共用一条双向 CIS。若两者各自处于 Enabling 或 Streaming，BAP 建议客户端对要停止的 ASE 执行 Disable，避免直接发起 Release。建流时则不必等两个方向都进入 Enabling，具体组合见 [BAP 1.0 勘误 19096 第 3 节](https://www.bluetooth.org/DocMan/handlers/DownloadDoc.ashx?doc_id=573590)。

测启动延迟时，我们先分清是首次连接、已连接后建流，还是在已有的 CIG 中恢复音频传输。复用已有配置、切换音频上下文或改变 Codec/QoS 时，经过的步骤可能和首次建流不同。

手机作为单播客户端时，HCI（Host Controller Interface，主机控制器接口）日志里有两个容易混淆的命令：`LE Set CIG Parameters` 配置 CIG 和组内各条 CIS，`LE Create CIS` 才请求建立一条或多条 CIS。判断建流是否成功，还得逐条看 `LE CIS Established` 事件的 `Status`，再对照各方向的 ASCS 通知。

### CIS/CIG 与 BIS/BIG（Broadcast Isochronous Group）

LE Audio 用等时传输承载必须按时送达的音频数据：

- **CIS** 用于单播。每条 CIS 都与 ACL（设备之间的基础数据连接）关联，由 ACL 承载建立和控制过程；ACL 丢失时，关联的 CIS 也会终止。
- **BIS（Broadcast Isochronous Stream）** 用于广播，一个或多个 BIS 组成 BIG。广播源通过扩展广播和周期广播公布同步信息与 BASE（描述广播音频配置的数据），接收端随后同步 BIG。

<!-- gracker-diagram: ch05-09-cig-cis-and-acl -->
![CIG 内的 CIS 与关联 ACL](../../assets/diagrams/ch05/ch05-09-cig-cis-and-acl.png)

图：虚线框中的两个 CIS 构成本例 CIG。ACL 承担建立与控制关联，CIS 音频的发送与普通 GATT 数据是两回事。链路依赖是单向的：ACL 断开会终止关联 CIS，单个 CIS 丢失后 ACL 仍可保留。

单播的接收端可以确认链路层传输，Controller 可以在已分配的子事件时隙里安排重传。广播链路面向全体收听者，没有面向单个接收端的确认与单独补发，广播源改为配置重复、交织或预传输来提高抗干扰能力。丢包之后听到什么，还取决于 LC3 的丢包隐藏、耳机缓冲和连续丢包长度；我们评估时把这三项一起看，从丢一包到一次可闻断音，中间还隔着它们。

两个模式的扩展性也不同：

- 广播发送端的空口计划不会随着收听人数线性增加；
- 单播增加设备或音频方向时，通常会增加 CIS、子事件或控制开销；
- 广播接收还要考虑发现广播源、同步周期广播和同步 BIG 的成本。扫描可以由广播助手代劳。比较接收功耗时，把加入阶段和稳态收听分开测。

<!-- gracker-diagram: ch05-09-big-bis-one-to-many -->
![BIG/BIS 的一对多广播拓扑](../../assets/diagrams/ch05/ch05-09-big-bis-one-to-many.png)

图：媒体广播为全体听众共用一份空口发送计划，面向单个接收端的 ACK 与专属补发留给单播。相同空口配置下，发送计划与收听人数解耦；手机整机功耗、扫描和 UI 仍可能变化。

### LC3 的能力协商

LC3（Low Complexity Communication Codec）是 LE Audio 基础音频配置要求支持的标准 Codec。设备还可以支持其他 Codec，但通信双方至少要围绕标准能力完成互操作。LE Audio 的类型定义包含以下独立字段：

- sampling frequency（采样率）；
- frame duration（帧时长）；
- audio channel allocation（声道分配）；
- octets per codec frame（每帧字节数）；
- codec frame blocks per SDU（每个 SDU 的帧块数）。SDU（Service Data Unit）指每次交给等时链路传输的数据单元。

抓包时不一定能看到全部五个字段。按 BAP 第 4.3.2 节，LC3 配置里没写声道分配表示单声道、位置未指定；没写帧块数表示每个 SDU 有 1 个帧块。

LC3 常见的标称帧时长是 7.5 ms 和 10 ms。遇到 44.1 kHz，要特别留意 BAP 表 5.2 的注 6：表中这两种单帧块配置的实际 SDU 间隔分别按 360 和 480 个采样点计算。核对码率时，我们记录采样率、帧长、每帧字节数、声道数、帧块数和实际 SDU 间隔。算法延迟和端到端延迟还要另算。

LC3 与 SBC 的 CPU 占用、主观音质 MOS（Mean Opinion Score，主观音质评分）或耗电量对比，同样取决于实现、配置和测试方法：编解码在 Host（主机侧软件栈）上用软件运行、交给音频 DSP、Controller 或 vendor offloader（厂商卸载模块），可能得到不同结果。所以我们看跨设备对比表里那些看似精确的数字时，先找它背后的目标芯片、编译选项、音频配置和功耗仪器。

## 延迟的测量与拆解

排查“蓝牙延迟”时，我们先选定至少一种指标。“蓝牙延迟”这个词下面有好几种指标，起点和终点各不相同，下表列出每一种的起止和适用问题：

| 指标 | 起点与终点 | 适用问题 |
|---|---|---|
| 冷启动延迟 | 用户操作或播放请求，到耳机首次出声 | 首次连接、服务发现、建流是否过慢 |
| 已连接启动延迟 | 已完成 ACL/GATT（Generic Attribute Profile，通用属性配置文件）连接后开始播放，到首次出声 | ASCS、CIG/CIS 与音频路由开销 |
| 稳态单向延迟 | 手机音频时间点，到耳机声学输出 | 视频同步、乐器监听、游戏反馈 |
| 双向往返延迟 | 手机发声，经远端采集后返回手机 | VoIP、游戏语音、交互式音频 |
| 路由切换间隙 | 旧路由最末帧，到新路由第一帧 | A2DP/LE Audio 或扬声器/耳机切换 |
| 抖动与 glitch（爆音或短暂中断） | 稳态延迟分布、缓冲欠载和丢帧 | 射频干扰、调度和缓冲稳定性 |

手机向耳机播放时，我们按 BAP 的定义把稳态单向延迟拆成三部分：

`手机端音频处理（应用/AudioTrack、AudioFlinger/HAL、编码与组帧）+ Transport_Latency + Presentation_Delay`

BAP 第 7 节规定，Transport_Latency 是设备间传输音频负载的延迟；接收端的 Presentation_Delay 从 SDU Synchronization Reference 计算到音频开始呈现，耳机内部传输、Codec 处理、DAC 和音频后处理都已经算在里面。所以我们拆解设备实测结果时，先把各项的起止时刻核对一致，耳机解码与渲染只计在 Presentation_Delay 这一段里。

<!-- gracker-diagram: ch05-09-bap-total-delay-boundaries -->
![BAP 总延迟的三段划分](../../assets/diagrams/ch05/ch05-09-bap-total-delay-boundaries.png)

图：底部各段的宽度只作示意。手机收到 HCI 建流通知时，耳机还不一定出声。测稳态延迟要在源端和耳机端找到同一段音频，声学终点取耳机出声的那一刻。

回到实测，这三段都可能跨越多个音频周期。为了给接收端缓冲和多设备同步留余量，Presentation Delay 还可能加大。所以即使用的是同一种帧长，两端缓冲和传输参数不同，测出来的总延迟也可能不同。

以下以手机向耳机播放为例，区分软件与 offload 的媒体数据路径。实线表示媒体数据，虚线表示路由、session 或建流控制：

<!-- gracker-diagram: ed05-09-software-offload-media-paths -->
![LE Audio 软件和 offload 的媒体与控制路径](../../assets/diagrams/ch05/ed05-09-software-offload-media-paths.png)

图：手机向耳机播放时，共同的音频入口分成 Host 软件编码和平台 offload 两路，再到 Controller 及耳机。实线表示本例媒体，虚线表示路由、session 和建流控制；offload 媒体可走厂商 ISO 通道，不必经过 Host HCI 数据接口，内部连接与执行位置以设备为准。上行软件解码方向相反，编码/解码 session 要分别跟踪；HARDWARE_OFFLOAD 这个名称本身并不保证全部处理都在硬件。

对照上图，我们把分工再看一遍：ASCS/PACS 负责能力协商与状态管理。软件 session 的 PCM（未压缩音频采样）交给 Host 编解码。offload session 主要承载控制，媒体数据走平台实现的数据路径，厂商内部连接要按设备实现确认。排障时我们先区分建流控制耗时与 Streaming 之后的数据传输，再根据当前 session 判断能在哪一层看到媒体数据。

### Codec 与 QoS 参数怎样改变结果

调 Codec 和 QoS 之前，我们先对照下表看每项参数主要影响什么、常见的代价是什么。

| 参数 | 主要影响 | 常见代价 |
|---|---|---|
| frame duration | Codec 帧积累周期、调用频率 | 更短周期可能增加调度与包头开销 |
| octets per codec frame | 音质、码率和单帧负载 | 更大负载增加空口占用 |
| blocks per SDU / SDU interval | 组帧和发送节奏 | 聚合可减少调用次数，也会增加等待 |
| PHY（物理层模式） | 每次发送的空口时间和链路预算 | 2M PHY 传输更快，覆盖和干扰条件仍需实测 |
| BN / NSE（突发载荷数 / 子事件预算） | BN 规定每个 burst 关联的载荷数；NSE 是每个 CIS 事件的最大子事件数，或每个 BIG 事件中每个 BIS 的子事件数 | 资源增加会占用更多射频时间 |
| RTN / FT（推荐重传参数 / Flush Timeout） | RTN 是推荐值；FT 限制一个 CIS 载荷可用的事件窗口，以 CIS 事件数计，不是毫秒 | 可靠性、延迟、共存和功耗互相制约 |
| Presentation Delay | 接收端何时播放 | 增大可换取同步与抗抖动余量 |
| CIS/BIS 数量与方向 | 多声道、左右耳和双向语音 | 增加调度、编码和空口资源 |

以单播为例，`RTN=2` 是给 Controller 的建议，单凭它算不出每个 PDU（协议数据单元）固定的重传次数或额外延迟。实际能安排哪些重传，还取决于 BN、NSE、FT、PHY、分段和 Controller 调度。

建流成功后，在 `LE CIS Established` 里核对 NSE 和各方向的 BN、FT、PHY。算下行延迟时尤其要看单位：手机作为 Central，`LE Set CIG Parameters` 中的 `Max_Transport_Latency_C_To_P` 是以毫秒计的上限，`LE CIS Established` 中的 `Transport_Latency_C_To_P` 才是以微秒计的实际传输延迟。把后者换算成与其他两段相同的单位再相加。

### `SetLatencyMode()` 与延迟模式

LE Audio transport 提供了 `SetLatencyMode()`：它接收 `FREE`、`LOW_LATENCY`、动态空间音频软件和硬件等枚举，并映射到内部 `DsaMode`。我们在源码里能确认的就是这层映射；枚举和 7.5 ms LC3 配置是两回事，端到端延迟能到多少毫秒，要另外核对。

<!-- gracker-diagram: ch05-09-latency-mode-to-dsa -->
![SetLatencyMode 实际映射到 DsaMode](../../assets/diagrams/ch05/ch05-09-latency-mode-to-dsa.png)

图：r1 的 LeAudioTransport::SetLatencyMode 按以上关系设置 DsaMode；模式变化且存在缓存源元数据时，会触发元数据更新。这张图谈的是模式映射，LC3 帧长与端到端毫秒数要另行核对。

普通应用设置 `AudioAttributes` 或游戏 `usage` 后，Audio Policy、Bluetooth 栈和设备能力仍会共同决定路由与配置，耳机厂商提供的 Gaming Mode 也可能改变私有缓冲、Codec 配置或射频策略。测试报告里我们记录最终协商参数，产品模式名称留作背景说明，协议参数以协商结果为准。

## AOSP 系统路径

协议模型落到 AOSP 里，就是几条具体路径：控制路径走哪条调用链、音频数据走软件还是 offload、设备类型怎么标、普通应用能控制到哪一层。我们逐段看。

### 控制路径

我们把 AOSP 的通用调用链从 Framework 走到 Controller：

1. Framework API 通过 Binder 进程间通信调用 Bluetooth 进程；
2. `packages/modules/Bluetooth/android/app` 实现 Profile Service；
3. Java 层通过 JNI（Java Native Interface）进入 `packages/modules/Bluetooth/system`；
4. Native BTA LE Audio 代码完成 PACS、ASCS、CAP、单播和广播状态处理；
5. Bluetooth HAL 与 vendor Controller 交换 HCI 命令、事件及数据。

前四个路径相对于 `packages/modules/Bluetooth/`，最后一个相对于 AOSP 根目录：

- `android/app/src/com/android/bluetooth/le_audio/LeAudioService.java`：Framework 侧的组、活跃输入/输出设备和广播/单播切换状态；
- `android/app/jni/com_android_bluetooth_le_audio.cpp`：Java 层进入 Native 栈的 JNI 边界；
- `system/bta/le_audio/`：PACS、ASCS、CAP 和单播/广播状态处理；
- `system/audio_hal_interface/aidl/le_audio_software_aidl.cc`：软件编码路径与 Bluetooth Audio HAL 的接口；
- `hardware/interfaces/bluetooth/audio/aidl/`：SessionType 等 HAL 接口定义，含 offload 路径。

比如，`LeAudioService` 里已经能看到活跃组，但耳机仍没出声。接下来可以到 Native 栈的 `state_machine.cc` 查 `ProcessHciNotifCisEstablished()` 和 `ProcessHciNotifSetupIsoDataPath()`。前者处理建流结果，后者处理数据路径配置结果，两处都按 CIS handle 和状态码排查。

### 音频数据路径

我们先看 `SessionType.aidl`，它明确区分了以下几类路径：

- LE Audio 单播软件编码与软件解码；
- LE Audio 单播硬件 offload 编码与解码；
- LE Audio 广播软件编码与硬件 offload 编码；
- 广播解码和 peripheral offload（把部分数据处理放到外设侧）等路径。

软件路径中，Bluetooth 栈负责相应的编解码和媒体数据处理。硬件 offload session 主要承载控制，数据和 Codec 工作由平台卸载实现负责，部分名为 HARDWARE_OFFLOAD 的编码 session 按接口注释也允许软件卸载。AOSP `codec_manager.cc` 还区分 `CodecLocation::HOST` 与 `CodecLocation::ADSP`（音频 DSP），检查设备属性和 HAL 能力之后才启用 offload。源码里还留着“offload 不支持某项配置时如何切换”的待完善点。所以我们确认一条音频流是否已经 offload，看的是 session 类型与数据路径，“设备有 DSP”本身说明不了这件事。

<!-- gracker-diagram: ch05-09-codec-location-offload-preconditions -->
![CodecLocation 与 offload 的前置检查](../../assets/diagrams/ch05/ch05-09-codec-location-offload-preconditions.png)

图：r1 检查 `ro.bluetooth.leaudio_offload.supported`、`persist.bluetooth.leaudio_offload.disabled` 和 HAL 能力，再决定是否配置平台数据路径并设置 `ADSP`。`codec_manager.cc` 在单播配置选择处留有 TODO：offload 不支持所需配置时，先别指望这里会自动切回软件 session。

### 音频设备类型

在 `system/media/audio/include/system/` 下，`audio-hal-enums.h` 定义设备枚举，`audio-base-utils.h` 按用途把设备列入不同的数组。排查媒体输出时，先区分下面三类：

- `AUDIO_DEVICE_OUT_BLE_HEADSET`：LE Audio 耳机输出；
- `AUDIO_DEVICE_OUT_BLE_SPEAKER`：LE Audio 音箱输出；
- `AUDIO_DEVICE_OUT_BLE_BROADCAST`：广播音频输出。

同一枚举还包含 `AUDIO_DEVICE_OUT_BLE_HEARING_AID` 与 `AUDIO_DEVICE_OUT_BLE_CENTRAL`。`AUDIO_DEVICE_OUT_BLE_BROADCAST` 和 `AUDIO_DEVICE_OUT_DEFAULT` 是两个不同的值。应用从 API 31 起就能用 `AudioDeviceInfo.TYPE_BLE_HEADSET` 识别设备类型。要确认音频现在走哪条路，还得查实际路由和 Profile 状态。

### 普通应用的控制范围

媒体应用通常继续用 `AudioTrack`、Media3 等播放。自管通话的应用要区分三个问题：手机支持什么、耳机是否已连接、当前通话走哪个设备。

先查手机。下面的 Kotlin 片段在 `Context` 中执行，要求 API 33 及以上。分别保留 LE Audio 和广播源的查询结果：

```kotlin
val adapter = getSystemService(BluetoothManager::class.java)?.adapter
val leAudioStatus: Int? = adapter?.isLeAudioSupported()
val broadcastSourceStatus: Int? = adapter?.isLeAudioBroadcastSourceSupported()
```

这里的 `null` 表示没拿到适配器。拿到状态码后，按 `BluetoothStatusCodes` 分支处理：`FEATURE_SUPPORTED` 和 `FEATURE_NOT_SUPPORTED` 才是明确的能力结论；`ERROR_BLUETOOTH_NOT_ENABLED` 要等蓝牙启用后再查，`ERROR_UNKNOWN` 则保留为未知。手机支持某个角色，也要看耳机、区域配置和产品 UI 是否支持目标场景。

再查耳机。`BluetoothLeAudio` 是系统 Profile 服务的代理。`getConnectedDevices()` 和 `getConnectionState()` 从 API 31 起公开；`getGroupId()` 和 `getConnectedGroupLeadDevice()` 从 API 33 起公开。应用以 API 31 或更高版本为目标时，调用这些查询接口要声明并取得 `BLUETOOTH_CONNECT` 运行时权限。组内代表设备可能为空，查到了也还证明不了该组正在播放。r1 中的 `getActiveDevices()`、`connect()`、`disconnect()` 和 `setCodecConfigPreference()` 都不属于普通应用的公开 SDK，设置 Codec 偏好还要求 `BLUETOOTH_PRIVILEGED`。

最后看通信路由。API 31 起，先从 `AudioManager.getAvailableCommunicationDevices()` 选一个输出设备，匹配的输入由系统选择。调用 `setCommunicationDevice()` 时，设备已不可用会返回 `false`，传入无效设备可能抛出 `IllegalArgumentException`。返回 `true` 只表示请求已受理：在 r1 的 `AudioDeviceBroker` 中，请求投递后就可以返回。多个应用同时请求时，当前控制音频模式的应用优先。

测切换耗时时，我们在请求前注册 `OnCommunicationDeviceChangedListener`，用 `getCommunicationDevice()` 核对当前设备。把请求、路由变化和耳机首声分开记；如果一开始就是目标设备，也就不必等一次变化回调。通话结束或发起请求的组件停止、销毁时，调用 `clearCommunicationDevice()` 清理偏好，并移除监听。设备断开或请求进程退出也会结束这次选择。

<!-- gracker-diagram: ch05-09-app-capability-and-communication-route -->
![应用能力检查与通信路由请求](../../assets/diagrams/ch05/ch05-09-app-capability-and-communication-route.png)

图：路由分支只适用于通信。`startBluetoothSco()` 和 `stopBluetoothSco()` 从 API 34 起弃用，自管通话应分别迁移到 `setCommunicationDevice()` 和 `clearCommunicationDevice()`。SCO 是 HFP 使用的 Classic 语音链路，切换 LE Audio 或 Auracast 要靠另外的接口。

### 路由与切换延迟

A2DP 与 LE Audio 都可用时，要结合设备能力、用户选择、音频策略和 Profile 状态判断活跃路由。应用交给 AudioFlinger 的 PCM 与蓝牙空口使用的 Codec 属于两个层次。单凭媒体文件格式或 Android 版本，判断不了系统会选哪条路，也判断不了何时会回退到 A2DP。

一次切换间隙可能包含：

- 旧输出暂停、drain（播放完缓冲数据）或 flush（丢弃缓冲数据）；
- 新设备变为 active route（当前输出路由）；
- Audio Policy 重新打开输出；
- ASCS/CIG/CIS 建立或恢复；
- 新路径预填缓冲；
- 耳机按 Presentation Delay 对应的时刻输出音频。

有些步骤可以并行，复用已有连接时还可能跳过建流。测用户听到的间隙时，用同一时基记录旧路由最后一次出声和新路由首次出声，别把各段耗时直接相加。

<!-- gracker-diagram: ch05-09-route-switch-state-dependent-gap -->
![路由切换间隙取决于已有状态](../../assets/diagrams/ch05/ch05-09-route-switch-state-dependent-gap.png)

图：箭头表示可能贡献间隙的工作关系，实际执行序列由当次状态决定。首次建流、已有 CIG/CIS 恢复、保持旧路由到新路由就绪，可能走不同路径；优先级判断要回到设备能力、用户选择和 Profile 状态上。

## 功耗：执行位置与射频计划

延迟拆完，我们换到功耗这一侧。LE Audio 的手机端功耗可以粗略拆成：

`音频前后处理 + Codec + 内存搬运 + AP/DSP 唤醒 + Controller 基础功耗 + ISO 空口时间 + Wi-Fi/蓝牙共存代价`

其中 AP 指应用处理器，DSP 指数字信号处理器。耳机端还要计入：

`接收/发送射频 + LC3 + 抖动缓冲 + ANC（主动降噪）/通透/空间音频 DSP + 功放与传感器`

“LE”这个名字说的是空口机制，整机功耗要靠测量回答。我们把影响结果的主要问题列出来：

1. **Codec 在哪里运行**：Host 软件编码可能周期性唤醒 AP；ADSP 或其他 offloader 可以减少 AP 工作，但控制、缓冲和数据搬运成本仍然存在。
2. **发送了多少流**：左右耳独立流能改善同步与拓扑，也可能增加并行 Codec 实例和空口资源。
3. **可靠性配置怎样取舍**：增加重复发送或重传机会可能改善弱信号下的连续性。评估射频开销时，要区分预留的机会和实际发生的发送。
4. **是否双向**：通话和游戏语音同时包含下行播放与上行麦克风，和单向音乐没有直接可比性。
5. **是否命中共存问题**：2.4 GHz Wi-Fi、人体遮挡、手机握持和左右耳位置都可能改变丢包与功耗。
6. **耳机功能是否相同**：如果两组测试的 ANC、头部跟踪、麦克风或后处理状态不同，就很难把功耗差异归到协议上。

Classic TWS（真无线立体声）常采用主副耳中继，LE Audio 多流则允许手机分别向左右设备发送音频。多流消除了某些中继拓扑的限制，代价是手机要调度多条 CIS。整机省不省电，取决于手机与耳机两端的实现；拓扑本身给不出答案，我们要靠下面的实验来回答。

### ISO 与系统 idle（空闲）

Controller 具备独立的定时与射频调度能力，CIS/BIS event 的执行主要落在 Controller 侧，AP 按 Host 路径的节奏参与。Host 软件路径可能按音频批次唤醒，offload 路径可以让 AP idle 更久；但唤醒频率取决于缓冲和具体实现，所以 10 ms 帧长只是一个 Codec 参数，AP 是否固定以 100 Hz 唤醒，我们要到 trace 里看实际的唤醒节奏。

灭屏播放时，先分清我们在问哪种“空闲”：

- **设备是否进入 Doze**：用 `adb shell dumpsys deviceidle` 看 `mState` 和 `mLightState`。完整 Doze 要看设备是否支持、是否脱离充电、灭屏一段时间且保持静止。轻量 Doze 不要求静止。设备接着 USB 线充电时测不到完整 Doze，先查 `mCharging`。
- **系统有没有挂起**：查系统 suspend/resume 记录和唤醒来源。`SystemSuspend` 还要等阻止挂起的唤醒锁释放。单看 Doze 状态，判断不了系统在某个时刻是否真的挂起。
- **某个 CPU 核心空闲了多久**：在 Perfetto 里看 `power/cpu_idle`，再对照线程调度、唤醒事件和 AudioFlinger 周期。单核进入 idle 时，其他核心仍可能在工作。

<!-- gracker-diagram: ch05-09-iso-timing-versus-ap-idle -->
![ISO 事件节奏与 AP idle 的关系](../../assets/diagrams/ch05/ch05-09-iso-timing-versus-ap-idle.png)

图：Controller 重传主要消耗 Controller 和射频资源，也可能通过数据短缺或状态事件间接改变 AP 负载。只看 CPU 频率会漏掉这些开销。

如果灭屏后 LE 扫描变少，先看 `ScanManager.handleScreenOff()`。r1 的 `handleSuspendScans()` 会逐个检查常规扫描任务是否要求亮屏或开启定位，不满足条件就暂停相应任务。这里暂停的是扫描任务。排查时还要核对扫描发起方、硬件过滤能力和活跃音频组；系统是否已挂起、LC3 是否降低了功耗，都要另外核实。

### 如何做可比较的功耗实验

做对比之前，我们至少固定以下条件：

- 同一手机构建、耳机固件、音量、曲目和播放时长；
- 相同采样率、声道、音频上下文与上/下行方向；
- 相同屏幕、网络、Wi-Fi 频段、信号强度和环境温度；
- 相同 ANC、空间音频、头部跟踪与佩戴传感器状态；
- 先确认当前采用 Host 还是 offload 路径，再比较 A2DP 与 LE Audio；
- 同时记录丢包、重传和 glitch，避免把牺牲可靠性换来的低功耗当成优化收益。

手机侧优先用外部电源监测，或读取设备提供的电源轨计数。电源轨的覆盖范围和分辨率取决于厂商。耳机侧需要夹具、电池电量计或厂商遥测。`batterystats` 适合观察系统归因和长期趋势，很难单独分离短周期内的 Codec 与射频成本。报告电流时同时注明设备、固件、测量仪器和置信区间。

## 广播音频与 Auracast

Auracast 对应 Public Broadcast Profile（PBP，公共广播配置文件）规定的一组广播音频配置。手机报告支持 LE Audio 广播源，是否支持 Auracast 还要另行确认。测加入耗时时，要记录 Broadcast Sink（广播接收设备）是自行扫描，还是由 Broadcast Assistant（广播助手）代为发现来源、协助同步。

性能分析时，我们关注：

- 扫描到公告的时间；
- 周期广播同步和 BIG 同步时间；
- BASE 解析及 Codec 配置；
- BIS 数量、BN、NSE、IRC（立即重复次数）、PTO（预传输偏移）与 Presentation Delay；
- 加密广播的 Broadcast Code 处理；
- 丢包隐藏和多接收端同步误差。

BIS 没有面向每个接收端的 ACK（确认响应），可以靠重复和预传输提高抗干扰能力。PTO 等配置也可能拉高延迟。同一套空口计划可以供多个接收端收听，手机上的扫描、UI 和控制活动却可能随场景变化，测整机功耗时也要记录。

在 r1 中，`BluetoothLeBroadcast` 与 `BluetoothLeBroadcastAssistant` 都标有 `@SystemApi` 和 `@Hide`。这两个代理都在公开 SDK 之外，普通第三方应用通过公开 SDK 直接调用不到它们；用户能否发起或加入广播，要看设备支持的角色和系统 UI。

<!-- gracker-diagram: ch05-09-broadcast-discovery-to-render -->
![广播音频从发现到呈现](../../assets/diagrams/ch05/ch05-09-broadcast-discovery-to-render.png)

图：Assistant 可帮助发现并通过扫描卸载/同步信息转移协助 Sink，不要求每台 Sink 都完整重复手机的扫描过程。Android r1 的 Broadcast 与 Assistant 代理为隐藏 SystemApi，普通应用需依赖受支持的系统能力。

## 助听场景的 ASHA 与 HAP

ASHA（Audio Streaming for Hearing Aids）早于标准 LE Audio，本身就运行在 BLE 上。Android 的 ASHA 设计使用 GATT 控制，通过 LE L2CAP CoC（面向连接的逻辑信道）向助听器发送音频。弹性缓冲能缓解部分丢包的影响，也会增加延迟。ASHA 没有从助听器回传麦克风音频的通道，通话上行要另选输入设备。

HAP（Hearing Access Profile）属于标准 LE Audio/GAF，单播音频走 CIS。按 HAP 1.0 第 3.7 节，助听器必须支持 BAP Audio Sink，Audio Source 则是可选的。支持 Audio Source 的助听器还要能同时收发音频，并支持建立双向 CIS。排查通话或 VoIP 上行时，我们先确认助听器有没有发送能力，再查系统实际选了哪个麦克风。

<!-- gracker-diagram: ch05-09-asha-versus-hap-audio-and-mic -->
![ASHA 与 HAP 的传输路径与麦克风来源](../../assets/diagrams/ch05/ch05-09-asha-versus-hap-audio-and-mic.png)

图：左侧以手机内置麦克风为例。r1 默认音频策略还会考虑可用的有线或 USB 输入。比较两条路径时，把实际麦克风、声学延迟、左右同步、丢包和电池消耗一起记下来。

## Android 13 到 Android 17 的能力对照

前面几节反复提到“以设备查询结果为准”，系统版本号本身能确认的东西其实有限。各版本能确认的变化，我们先列在下表里。

| 版本 | 可确认的变化 |
|---|---|
| Android 13 / API 33 | 系统内建 LE Audio 支持；HAP、广播角色和双向高采样率仍取决于具体设备与配置 |
| Android 14 / API 34 | Telecom 的 `InCallService` 用 `requestCallEndpointChange()` 替代已弃用的 `setAudioRoute()` 和 `requestBluetoothAudio()`；这是通话端点选择，不指定 LC3 帧长 |
| Android 15–16 | 中间版本不能单凭系统版本推断广播角色、低延迟配置或 HAP 能力，仍须查询设备能力和对应版本 API |
| Android 17 / API 37 | AOSP 同时存在单播/广播的软件、硬件 offload 与 peripheral 数据路径 |

Android 17 的 Audio Managed SCO（AMSCO）把 SCO 启停交给音频框架和 Audio HAL，按音频活动管理。新路径要求系统属性启用，且 Audio HAL 与 Bluetooth Audio HAL 兼容。属性关闭或 HAL 版本过旧时，官方兼容方案允许保留旧路径，最长六年。这是 HFP/SCO 的变化，统计切换耗时时，我们把 HFP 活跃设备和 LE Audio 路由切换分开算。

应用侧的 `AudioManager.setBluetoothScoOn()` 在 API 37 弃用。官方文档明确指出，它此前已有多个版本对普通应用不执行实际操作。自管通话用 API 31 起提供的 `setCommunicationDevice()`，不要用 SCO 开关控制广播。

<!-- gracker-diagram: ch05-09-android17-sco-integration-gate -->
![Android 17 SCO 重构的启用条件](../../assets/diagrams/ch05/ch05-09-android17-sco-integration-gate.png)

图：新 SCO 管理要求属性与兼容 HAL；设备可因旧 HAL 或属性关闭继续走旧路径。setCommunicationDevice 面向通信路由请求，当前采用哪套内部 SCO 管理，以系统属性与 HAL 版本为准。

## 诊断与测量

排查 LE Audio 的延迟或功耗问题，我们按四步走：确认能力与路由、用 HCI snoop 还原控制过程、用 Perfetto 看 Host 侧、用声学标记测端到端。

### 第一步：确认能力、路由与 Profile 状态

下面的命令用于采集系统可见的 Bluetooth 和音频状态：

```bash
adb shell dumpsys bluetooth_manager
adb shell dumpsys audio
adb shell dumpsys media.audio_flinger
adb bugreport bugreport-leaudio
```

在 r1 的 `LeAudioService.dump()` 里，先搜 `Active Groups information`，读出 `currentlyActiveGroupId`、`mActiveAudioOutDevice` 和 `mActiveAudioInDevice`。再对照组和设备状态、内部事件记录，以及音频服务里的 `BLE_HEADSET`、`BLE_SPEAKER` 或 `BLE_BROADCAST`。输入和输出要分开查，不同产品的字段名可能有变化。

我们建议同时记录：

- build fingerprint（系统构建的唯一标识）、Android API、Bluetooth Mainline（可独立更新的蓝牙系统模块）版本；
- 手机与耳机固件；
- 当前 active 设备与音频模式；
- group ID、左右设备、输入/输出方向；
- Codec、frame duration、octets/frame、Presentation Delay；
- software/offload session；
- 流启动前后的单调时钟时间戳，并注明所用的时钟和单位。

### 第二步：用 HCI snoop 还原控制过程

我们通过开发者选项启用 Bluetooth HCI snoop log（HCI 数据包记录）后，重启蓝牙使设置生效，再复现问题并采集 bugreport。始终开启的内存摘要日志会限制个人数据记录，只能当作概要来看，完整抓包要专门采集。日志文件位置和直接读取权限会随构建变化，优先从 bugreport 提取，脚本里不要硬编码 `/data/misc/...` 私有路径；分享完整日志前应检查并脱敏。

HCI snoop 记录 Host 与 Controller 之间的命令、事件和数据包。软件路径的 ISO 包可以经过 HCI；offload 使用厂商数据路径时，snoop 中可能没有媒体负载。HCI 包序号或缺失状态与空口重传次数是两回事，射频丢包与重传还需要 Controller 遥测或空口分析器验证。

假设手机向左右耳各建一条 CIS。手机是 Central，耳机是 Peripheral。打开手机侧日志，先用 PACS/ASCS 的 GATT 读写和通知确认能力、ASE 方向和状态，再按下面的方法跟踪每条流：

1. **确认每条 CIS 对应哪只耳机。** 在 `LE Set CIG Parameters` 成功返回的结果里找 CIS handle（连接标识）。`LE Create CIS` 把每个 CIS handle 与对应的 ACL handle 配成一对。沿 ACL 找到对端设备，再对照声道分配区分左右耳。`LE CIS Request` 是对端 Peripheral 收到的事件，手机这边没看到它，也不一定就是丢包。
2. **逐条查建流结果。** 先看 `LE Create CIS` 的 `Command Status`。如果命令被拒绝，先查命令错误码。命令被接受后，再按 CIS handle 查各自的 `LE CIS Established`。只有 `Status` 为零才表示这条 CIS 建立成功。左耳成功、右耳失败时，先追右耳那条 CIS 的错误码。
3. **核对数据路径。** 检查当前生效的 `LE Setup ISO Data Path` 配置和返回状态，不要求每次恢复都重新配置。方向以 Controller 为准，Input 是 Host 到 Controller。`Data_Path_ID` 为 `0x00` 时走 HCI，`0x01` 到 `0xFE` 表示厂商接口。只有走 HCI 且日志记录了媒体包时，才按 handle、方向、序号和可见的包状态追数据。

如果同一条 CIS 存续期间有两次成功的 `LE Read ISO Link Quality` 返回，可以比较 `Retransmitted_Packets` 的增量。它统计链路层重传 CIS 数据 PDU 的次数。`TX_UnACKed_Packets` 统计至少发过一次、到截止点仍未收到确认的包，`TX_Flushed_Packets` 则统计到截止点还没发出去的载荷。流重建后计数从零开始，不要跨流相减，也不要把重传次数当成断音次数。

广播另看一条时间线。广播源侧查 `LE Create BIG` 和 `LE Create BIG Complete`；接收侧查广播公告、周期广播同步、`LE BIG Create Sync` 和 `LE BIG Sync Established`。结束时，分别检查单播的 CIS 断开与 CIG 移除、广播源终止 BIG 或接收端退出同步，别把这些事件串成一次建流的必经步骤。

Wireshark 字段名会随 dissector（协议解析器）版本变化。`btatt` 常用于 ATT/GATT，ISO 过滤字段以当前版本能够识别的协议树为准，固定过滤字符串不适合写进自动化判据。

### 第三步：用 Perfetto 看 Host 侧

先在目标设备上查询 Perfetto 数据源和 atrace 可跟踪类别：

```bash
adb shell perfetto --query
adb shell atrace --list_categories
```

根据查询结果选择：

- `audio` / AudioFlinger；
- `sched`、线程状态和 wakeup；
- Binder driver；
- CPU frequency/idle 和电源轨；
- vendor 提供且已确认存在的 Bluetooth trace。

找一次两边都能辨认的建流或断流操作，核对时钟基准和记录点之间的偏差，再对照应用供数、Audio HAL 缓冲和 Bluetooth 建流。两边对不齐时，就只在各自的时间线内算耗时。判断射频异常还要结合 Controller 遥测或空口抓包。

<!-- gracker-diagram: ch05-09-diagnostic-evidence-scopes -->
![四类观测手段各自覆盖的范围](../../assets/diagrams/ch05/ch05-09-diagnostic-evidence-scopes.png)

图：Perfetto 可以看到 Host 侧活动，HCI snoop 记录 Host 与 Controller 之间的交互。两者都替代不了空口抓包。跨次采集的记录要分别标注，别直接相减。

### 第四步：用声学标记测端到端

稳态单向延迟，我们最好用已知波形来测：

1. 在源端生成脉冲、MLS（最大长度序列）或带时间标记的音频；
2. 用外部声卡或同步采集设备，以共同采样时基记录源参考与耳机声学输出；报告参考信号的注入位置，并校准测量链路与声传播差。普通 loopback 测得的是输入加输出的往返延迟，单向延迟要用上面的同步采集设计来测；
3. 对多次事件做互相关，用波形相似度估算时间偏移，并报告中位数、P95/P99（第 95/99 百分位）和离群值；
4. 另行统计冷启动、已连接启动和路由切换间隙；
5. 同步保存 Codec/QoS、HCI snoop、Perfetto 和射频条件。

logcat 里的“stream started”通常只是控制面上的一个时间点，离耳机按协商的 Presentation Delay 完成缓冲、解码与声学输出还有一段距离；声学端到端延迟的终点，要在耳机出声的那一刻去取。

## 常见误判

下面这些说法，我们在审阅文档和排查问题时反复遇到；右列是更准确的结论。

| 误判 | Android 17 下更准确的结论 |
|---|---|
| LE Audio 会取代所有 Classic Audio | Android 17 仍支持两套传输，双模设备要查当前路由 |
| 7.5 ms LC3 帧意味着 7.5 ms 算法或端到端延迟 | 帧时长只是预算中的一项 |
| 建流成功就能确定单向延迟 | 稳态延迟要对齐源端参考和耳机声学输出，建流事件不能代替首声 |
| LC3 CPU 占用一定低于 SBC | 执行位置、实现与配置不明确时无法比较 |
| 有 DSP 就不会唤醒 AP | 先确认当前 session 和数据路径，再用 trace 查实际唤醒 |
| 多流天然更省手机电量 | 多流减少某些耳间中继，也增加手机侧流和空口调度 |
| 广播丢包会立即形成一次可闻断音 | 还受重复、交织、丢包隐藏和缓冲影响 |
| `AUDIO_DEVICE_OUT_DEFAULT` 表示 LE 广播 | Android 17 定义了独立的 `AUDIO_DEVICE_OUT_BLE_BROADCAST` |
| `setBluetoothScoOn()` 可切换 Auracast | SCO 属于 HFP/Classic，且该 API 已弃用 |
| ASHA 是 Classic 助听协议 | ASHA 使用 BLE L2CAP CoC；HAP 才是标准 LE Audio/GAF 路径 |
| 蓝牙保持连接就进不了完整 Doze | 查 `dumpsys deviceidle`，把 Doze、系统挂起和 CPU idle 分开判断 |
| 10 ms 帧会让 AP 固定每秒唤醒 100 次 | Controller、批处理与 offload 可以改变 Host 唤醒节奏 |
| 每台手机都有相同的 Bluetooth 跟踪数据 | 先查目标构建可用的数据源、类别和实际线程 |

## 代码审阅清单

面向应用：

- 能力检查按 `BluetoothStatusCodes` 处理错误码；
- 通信路由使用 `setCommunicationDevice()`，结束时清理偏好；
- 不通过 SCO API 控制 LE Audio；
- 监听设备与路由变化，避免缓存设备类型；
- 把冷启动、稳态延迟和切换间隙分开统计；
- 不把耳机品牌的 Gaming Mode 当成 7.5 ms 或某个延迟承诺。

面向系统与设备实现：

- PACS 声明与 Codec/QoS 选择一致；
- ASCS 状态、CIG/CIS 生命周期和 Audio HAL session 对得上；
- software/offload 路径可以通过 dump、trace 或 vendor telemetry（厂商遥测数据）确认；
- Presentation Delay 与左右同步满足产品目标；
- 干扰条件下同时评估丢包、glitch、功耗和延迟；
- 广播测试覆盖扫描、PA（周期广播）/BIG 同步、加密与多 BIS；
- HAP 和 ASHA 使用各自正确的数据路径与麦克风假设。

## 参考资料

- [Android Bluetooth Low Energy Audio overview](https://developer.android.com/develop/connectivity/bluetooth/ble-audio/overview)：Android 13 支持、双模设备、使用场景、能力检查和应用路由 API。
- [AOSP Bluetooth architecture](https://source.android.com/docs/core/connect/bluetooth)：Framework、Binder、Bluetooth 进程、JNI、Native stack 与 vendor 实现的分工。
- [Bluetooth SIG: Introducing Bluetooth LE Audio](https://www.bluetooth.com/wp-content/uploads/2022/01/Introducing-Bluetooth-LE-Audio-book.pdf)：GAF、BAP、CIS/BIS、ASCS、LC3 与广播过程。
- [Basic Audio Profile 1.0](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/BAP_v1.0/out/en/index-en.html)：第 4.3.2 节的 LC3 配置、表 5.2 的 SDU 间隔、第 5.6 节的单播过程和第 7 节的总延迟分工。声明符合该版本时还须遵循 [SIG 列出的强制勘误](https://www.bluetooth.com/specifications/specs/basic-audio-profile-1-0/)。
- [Core 5.4，Vol 4 Part E](https://www.bluetooth.com/specifications/specs/html/?src=Core-54/out/en/host-controller-interface/host-controller-interface-functional-specification.html)：第 7.7.65.25–26 节的 CIS 事件，第 7.8.97、7.8.99、7.8.109 和 7.8.116 节的配置、建流、数据路径与链路计数。解析事件时还要核对 [勘误 18552](https://www.bluetooth.org/DocMan/handlers/DownloadDoc.ashx?doc_id=585869) 中的事件版本。
- [Core 5.4，Vol 6 Part B](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/Core-54/out/en/low-energy-controller/link-layer-specification.html)：第 4.4.6 节的广播调度和第 4.5.13 节的 CIS 子事件与超时。
- [Auracast FAQ](https://www.bluetooth.com/auracast/faq/) 与 [HAP 1.0 第 3.7 节](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/12014-HAP-html5/out/en/index-en.html)：PBP 广播配置和助听器的可选上行能力。
- [Audio Stream Control Service 1.0.1，第 5.5、5.6、5.9 节](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/ASCS_v1.0.1/out/en/index-en.html)：Sink/Source ASE 的停止分支和释放后配置缓存。
- [AOSP ASHA](https://source.android.com/docs/core/connect/bluetooth/asha)：BLE L2CAP CoC、弹性缓冲、左右助听器拓扑和无 backlink 约束。
- [BluetoothAdapter.java（android-17.0.0_r1）](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:packages/modules/Bluetooth/framework/java/android/bluetooth/BluetoothAdapter.java)：LE Audio 与广播源能力状态码。
- [BluetoothLeAudio.java（android-17.0.0_r1）](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:packages/modules/Bluetooth/framework/java/android/bluetooth/BluetoothLeAudio.java)：Profile proxy、公开查询接口和受限控制接口。
- [LeAudioService.java（android-17.0.0_r1）](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:packages/modules/Bluetooth/android/app/src/com/android/bluetooth/le_audio/LeAudioService.java)：组、活跃设备、广播/单播状态与 dump。
- [LE Audio Native stack（android-17.0.0_r1）](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:packages/modules/Bluetooth/system/bta/le_audio/)：Codec、ASE、CIG/CIS、广播与状态机实现。
- [SessionType.aidl（android-17.0.0_r1）](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:hardware/interfaces/bluetooth/audio/aidl/android/hardware/bluetooth/audio/SessionType.aidl)：单播、广播、软件与 offload 数据路径。
- [codec_manager.cc（android-17.0.0_r1）](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/bta/le_audio/codec_manager.cc)：Host/ADSP 选择、平台 ISO 数据路径与 offload 能力检查。
- [audio-base-utils.h（android-17.0.0_r1）](https://cs.android.com/android/platform/superproject/+/android-17.0.0_r1:system/media/audio/include/system/audio-base-utils.h)：BLE headset、speaker、broadcast、hearing aid 与 central 设备类型。
- [AOSP Bluetooth 验证与调试](https://source.android.com/docs/core/connect/bluetooth/verifying_debugging)：HCI snoop 的接口范围、内存摘要日志限制和启用后的蓝牙重启要求。
- [AOSP 音频延迟测量](https://source.android.com/docs/core/audio/latency/measure)：用相关性测 loopback 往返延迟。上面的双通道同步采集是针对单向测量的建议。
- [BluetoothLeAudio](https://developer.android.com/reference/android/bluetooth/BluetoothLeAudio) 与 [蓝牙权限](https://developer.android.com/develop/connectivity/bluetooth/bt-permissions)：连接与组查询的 API 等级和权限条件。
- [自管通话的音频路由](https://developer.android.com/develop/connectivity/bluetooth/ble-audio/audio-manager) 与 [InCallService](https://developer.android.com/reference/android/telecom/InCallService)：区分通信设备请求、变化通知和 Telecom 通话端点选择。
- [Doze](https://source.android.com/docs/core/power/platform_mgmt)、[SystemSuspend](https://source.android.com/docs/core/power/systemsuspend) 与 Perfetto 的 [CPU idle](https://perfetto.dev/docs/data-sources/cpu-freq)、[电源轨](https://perfetto.dev/docs/data-sources/battery-counters)：设备空闲策略、挂起条件和硬件计数的观测范围。
- [AudioManager API reference](https://developer.android.com/reference/android/media/AudioManager)：`setCommunicationDevice()` 的可用设备选择、清理要求，以及 SCO API 的弃用与无操作范围。
- [Audio Managed SCO rearchitecture](https://source.android.com/docs/core/audio/sco-audio-mgmt)：Android 17 的 SCO/HFP 管理变化，以及系统属性和兼容 HAL 的启用条件。
