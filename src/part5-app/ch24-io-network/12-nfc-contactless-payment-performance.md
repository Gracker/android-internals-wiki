---
title: Android 17 NFC 性能：标签读取、HCE 与无接触支付
chapter: '24.12'
section: '24.12'
status: finalized
applicable_versions: Android 15 (API 35) - Android 17 (API 37)
tags:
  - 连接性
  - nfc
related_chapters:
- '5.2'
last_verified: '2027-01-01'
last_source_verified_at: '2027-01-01'
last_verified_against: Android 17/API 37 NFC docs, API 36.1 availability, AOSP packages/modules/Nfc and frameworks/base permissions at android-17.0.0_r1
confidence: high
last_idle_audit_at: '2027-01-01T18:42:14+08:00'
last_deep_review_at: '2026-07-27T12:35:27+08:00'
last_rework_at: '2026-08-09T03:14:43+08:00'
last_draft_polish_at: '2026-08-15T13:40:51+08:00'
last_review_finalize_at: '2026-08-15T13:40:51+08:00'
sources:
- type: official-docs
  ref: Android 17 / API 37 android.nfc API diff
  status: source-evidence
  path: https://developer.android.com/sdk/api_diff/37/changes/pkg_android.nfc
- type: official-docs
  ref: 'Android Developers: NFC basics'
  status: source-evidence
  path: https://developer.android.com/develop/connectivity/nfc/nfc
- type: official-docs
  ref: 'Android Developers: Host-based card emulation'
  status: source-evidence
  path: https://developer.android.com/develop/connectivity/nfc/hce
- type: official-docs
  ref: 'Android Developers: NfcAdapter API reference'
  status: source-evidence
  path: https://developer.android.com/reference/android/nfc/NfcAdapter
- type: official-docs
  path: https://developer.android.com/reference/android/nfc/NfcAdapter.ReaderCallback
- type: official-docs
  path: https://developer.android.com/reference/android/nfc/tech/TagTechnology
- type: official-docs
  path: https://developer.android.com/reference/android/nfc/tech/IsoDep
- type: official-docs
  path: https://developer.android.com/reference/android/nfc/cardemulation/HostApduService
- type: official-docs
  path: https://developer.android.com/reference/android/nfc/cardemulation/CardEmulation
- type: aosp-source
  path: https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/framework/api/current.txt
- type: aosp-source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/AndroidManifest.xml
- type: aosp-source
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Trace.java
- type: aosp-source
  path: https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/framework/java/android/nfc/IAppCallback.aidl
- type: aosp-source
  path: https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/framework/java/android/nfc/Tag.java
- type: aosp-source
  path: https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/cardemulation/CardEmulationManager.java
- type: aosp-source
  ref: 'packages/modules/Nfc @ android-17.0.0_r1: NfcAdapter.java, HostApduService.java, NfcDispatcher.java, NfcService.java, HostEmulationManager.java, NfcProprietaryCaps.java, NfcShellCommand.java'
  status: source-evidence
  path: https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/
- type: android-common-kernel
  ref: android17-6.18-2026-06_r6
  status: boundary-reference
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6
- type: upstream-docs
  path: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-context.html
- type: aosp-source
  path: https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/cardemulation/RegisteredServicesCache.java
- type: aosp-source
  path: https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/cardemulation/RegisteredAidCache.java
- type: routed-material
  ref: DeepResearch/2026-07-05-background-audio-hardening-power.md
  status: rejected-unrelated-to-nfc-payment
  path: DeepResearch/2026-07-05-background-audio-hardening-power.md
---

# Android 17 NFC 性能：标签读取、HCE 与无接触支付

NFC（Near Field Communication，近场通信）既能读标签，也能反过来让手机当一张卡用。排查手机一侧的延迟，先看数据经过哪个进程。读标签时，应用可以接收系统分发的 `Intent`，也可以用 Reader Mode。手机当卡用时，主机卡模拟（Host Card Emulation，HCE）要等 Android 选中并绑定应用服务。走 off-host 路径时，交易命令由安全元件（Secure Element，SE）处理。

> 源码基线：AOSP `android-17.0.0_r1`（Android 17，API 37）；内核 `android17-6.18-2026-06_r6`。

NFC 框架和系统服务的源码在 `packages/modules/Nfc`；旧路径 `frameworks/base/core/java/android/nfc/` 与 `packages/apps/Nfc/` 里已经没有完整实现，我们查代码时以新路径为准。

支付终端通过射频与手机的 NFC 控制器（NFC Controller）通信。走 HCE 时，Android NFC 服务把命令转给钱包应用。走 off-host 时，控制器直接把交易数据交给 SE。收单系统和支付网络的处理时间要另算。Android 文档与 AOSP 源码能解释手机一侧的分发、路由、服务绑定和数据传递。响应时间、成功率和离线额度则要另行测量，测的是目标设备、终端和协议的组合。

## 1. 三条 NFC 路径

三条路径的区别，我们先把入口摆清楚：标签分发（tag dispatch）由系统解析标签，再向匹配的 Activity 发 `Intent`。Reader Mode 则让前台 Activity 通过回调直接拿到 `Tag`。NDEF（NFC Data Exchange Format）是 NFC Forum 定义的消息格式。有些标签没有 NDEF 消息，有些消息的首条记录没有对应的 MIME 类型或 URI。这两种情况下，系统可以按标签支持的技术匹配 `ACTION_TECH_DISCOVERED`。

卡模拟换了一套语言：应用协议数据单元（Application Protocol Data Unit，APDU）承载命令与响应，应用标识符（Application Identifier，AID）用来选中卡应用。

| 模式 | 手机扮演的角色 | Android 应用入口 | 数据经过应用进程吗 | 常见场景 |
| --- | --- | --- | --- | --- |
| 标签分发 / Reader Mode | 读卡器 | NFC `Intent` 或 `ReaderCallback`；拿到 `Tag` 后按技术选接口，如 `IsoDep.transceive()` | 经过 | 读标签、门禁读卡、设备配网 |
| HCE | 卡片 | `HostApduService.processCommandApdu()` | 经过 | 软件卡、商户专用储值卡、部分钱包方案 |
| Off-host card emulation | 卡片 | `OffHostApduService` 只声明 AID 与路由信息 | 交易 APDU 不经过 | 嵌入式安全元件（eSE）或 SIM 类安全模块（UICC）中的卡应用 |

排查延迟时，先看“数据经过应用进程吗”这一列。HCE 的 APDU 交给 `HostApduService`，如果命令到达时还得启动应用进程，首条响应就要多等这段时间。off-host 的 APDU 由 SE 处理，应用侧通常看不到 SE 内部每一步的耗时。

HCE 与 off-host 在哪里分流，看下面这张流程图。图里的 NFCC 指 NFC 控制器，负责射频收发和底层协议；ISO-DEP 是其上基于 ISO/IEC 14443-4 的数据交换协议：

Host 路径经过 Android 服务和应用；off-host 路径在安全元件里处理交易 APDU。

<!-- gracker-diagram: a272-01-host-and-se-routing -->
![NFCC路由将主机HCE与安全元件交易分流](../../assets/diagrams/ch24/a272-01-host-and-se-routing.png)

图：交易 APDU 是否经过应用，是区分两条路径的关键；off-host 的声明服务并不参与逐条交易处理。

顺着图看路由：NFCC 路由表先把用于选择应用的 `SELECT AID` 命令指向 host 或 SE。走 host 的一路进入 `NfcService`，由 `RegisteredAidCache` 与 `HostEmulationManager` 从已注册的 HCE 服务里挑出目标组件。走 off-host 的一路直接把 APDU 交给 SE。off-host 省掉了应用处理这一环，但端到端延迟仍由终端、射频、SE 中的卡应用和支付协议共同决定。

## 2. HCE 交易的延迟来自哪些阶段

一笔 HCE 交易为什么慢？我们先把它拆成六个可观测阶段：

1. **射频发现与激活**：终端持续发出轮询帧，手机进入射频场后完成多卡冲突检测和 ISO-DEP 连接。天线、手机摆放位置、NFCC 固件和终端参数都会影响这一段。
2. **AID 路由**：终端发送 `SELECT AID`，Android 根据已注册服务、默认钱包、前台偏好和设备状态选择目标。
3. **服务就绪**：首选支付服务一般已经由 NFC 进程绑定；普通 HCE 服务可能在首个 `SELECT AID` 到达后才绑定，未运行进程的启动时间会计入这一段。
4. **APDU 处理**：`HostApduService` 在应用主线程收到命令，生成同步响应，或把耗时工作交给其他线程后调用 `sendResponseApdu()`。
5. **响应回传**：应用通过基于 Binder 的消息通道 `Messenger`，把响应 APDU（R-APDU）返回 `HostEmulationManager`，再经原生 NFC 协议栈、NFCC 和射频送回终端。NCI（NFC Controller Interface）是主处理器与 NFCC 之间的标准命令接口。
6. **支付协议与外部系统**：钱包后端、支付令牌（token）、持卡人验证、收单系统和终端界面都在 AOSP 的 APDU 分发过程之外。

`HostEmulationManager` 处理 `SELECT AID` 时，能否确定目标服务、服务是否已绑定，决定了下一步：

- 激活前，手机可能处于空闲状态 `STATE_IDLE`，也可能正在处理轮询帧（`STATE_POLLING_LOOP`）。激活后进入 `STATE_W4_SELECT`，等待选择命令。
- 若多个服务匹配、需要用户来挑，系统进入 `STATE_W4_DEACTIVATE`，提示用户选择。这时等的是本次链路停用，应用还没收到命令。
- 选定服务后，已有连接就立即转发；需要临时绑定时，系统保存 `SELECT AID`，进入 `STATE_W4_SERVICE`，等 `onServiceConnected()` 再转发。
- APDU 转发时进入传输状态 `STATE_XFER`；只有当前活动服务返回的非空响应才会交给 `NfcService.sendData()`。
- 射频链路断开，或新 `SELECT AID` 被解析为另一服务时，系统调用 `onDeactivated()` 并清理活动服务状态。同一服务承接另一 AID 时未必触发停用，所以划分协议交易时，这个回调只能当其中一个依据。

<!-- gracker-diagram: a272-03-host-manager-state-flow -->
![HostEmulationManager缓存首条命令等待服务就绪](../../assets/diagrams/ch24/a272-03-host-manager-state-flow.png)

图：分别记录预绑定、普通绑定和应用处理的耗时。`processCommandApdu()` 没收到 `SELECT AID` 时，先核对 AID、钱包角色与解锁条件。

有了这六个阶段，排查就有了分流判据：首个 APDU 慢而后续正常，先查进程启动和服务绑定；每个 APDU 都慢，就去查应用计算、锁竞争、存储访问和异步依赖。

<!-- gracker-diagram: a272-02-hce-latency-phases -->
![HCE延迟按射频、路由绑定、应用与回传拆分](../../assets/diagrams/ch24/a272-02-hce-latency-phases.png)

图：首条慢先看路由和服务就绪；每条都慢再看主线程、锁、存储、密钥操作和异步依赖。

### 首选支付服务的预绑定

“服务就绪”这一段，首选支付服务和普通 HCE 服务的绑定时机不一样，我们看 `HostEmulationManager` 分别怎么绑定。

`HostEmulationManager.bindPaymentServiceLocked()` 用 `BIND_AUTO_CREATE` 预绑定当前首选支付服务，并保留独立的 `mPaymentService` 连接。普通服务则可能要等 AID 命中后才临时绑定。服务死亡后系统会尝试重新绑定，但进程重建、内存状态丢失和支付令牌（token，用来代替真实卡号的受限凭据）失效这些事，仍要应用自己处理。

从 Android 15 开始，`CATEGORY_PAYMENT` 类别（category）通常由默认钱包角色持有者（Wallet role holder）处理。前台 Activity 也可以在 `onResume()` 里调用 `CardEmulation.setPreferredService()`。检查返回值确认设置成功，在 `onPause()` 里调用 `unsetPreferredService()` 撤销偏好。系统不保存这个偏好。

如果同一个钱包注册了多个服务，要留意 Android 17 的变化：按 API 文档，前台偏好覆盖与 Activity 同包的卡模拟服务。在 `android-17.0.0_r1` 中，`RegisteredAidCache` 在 `foregroundAppPackageNameMatching()` 开启时按包名匹配，关闭时按组件匹配。

对注册了一组 AID 的服务，系统要么把整组 AID 都路由给它，要么一个都不路由给它。服务收不到命令时，先看终端选了哪个 AID、哪些服务注册了它，再核对前台偏好和钱包角色。

## 3. Android 17 / API 37 的 NFC 变化

这一节我们按 `android.nfc` 差异页过一遍 API 37 的变化：`NfcAdapter`、`NfcAdapter.ReaderCallback` 和 `NfcAntennaInfo` 都有改动。标签 `Intent` 的分发还受应用目标 SDK 影响，一起列在下表：

| 变化 | 适用对象 | 工程含义 |
| --- | --- | --- |
| NFC `Intent`（系统分发给应用的消息对象）限制 | `targetSdkVersion > BAKLAVA`，也就是以 API 37 或更高版本为目标的应用 | 接收 Activity 必须以 `android.permission.DISPATCH_NFC_MESSAGE` 保护；处于 stopped 状态的应用不接收 NFC `Intent` |
| `ACTION_TAG_DISCOVERED` 废弃 | 标签分发应用 | 改用更具体的 `ACTION_NDEF_DISCOVERED` 或 `ACTION_TECH_DISCOVERED` |
| `ReaderCallback.onTagLost(Tag)` | Reader Mode 应用 | API 37 可以收到标签离场回调；它是带空实现的默认方法，旧实现无需立即增加方法 |
| `allowOneTransaction()` | 符合首选服务条件的应用或特权调用方 | 临时放行一笔 HCE 交易。交易结束后恢复 Observe Mode；若交易尚未开始，射频场消失也会触发恢复 |
| 退出帧（exit frame）与 Reader Mode 注释帧查询 | 钱包、终端模拟与设备集成 | 使用前查询设备能力；具体行为依赖 NFCC 固件 |
| NFC 节电模式查询与设置 | 系统或特权集成 | 设置接口需要 `NFC_SET_CONTROLLER_ALWAYS_ON`；普通应用不能用它控制省电 |
| `NfcAntennaInfo.isDeviceFoldable()` 废弃 | 展示天线位置的界面 | 不再根据该布尔值推断设备形态 |

SDK 里有方法，只说明接口就绪；设备有没有对应能力，以能力查询的结果为准。Observe Mode 让手机先监听终端轮询、暂缓进入交易，使用前先查 `isObserveModeSupported()`。退出帧和 Reader Mode 注释帧还依赖 NFCC 固件，各有独立的能力查询接口。

官方差异页还列出 `getGestureExchangeAid()`：它需要 `PERFORM_GESTURE_EXCHANGE` 权限，只服务于 Tap to Share 的手势交换。

部分参考页把节电模式和退出帧 API 标为 Android API 36.1，API 37 的 36→37 差异页也收录了这些符号。面向 Android 17 就用 API 37 SDK 编译；还要覆盖 API 36.1 的话，按对应 SDK 版本与功能开关判断，硬件能力查询只是其中一步。

### 3.1 目标 SDK 37 的 NFC `Intent` 适配

适配从 Manifest 开始。我们先看这个接收一种明确 MIME 类型 NDEF 标签的片段：

```xml
<uses-permission android:name="android.permission.NFC" />
<uses-feature
    android:name="android.hardware.nfc"
    android:required="true" />

<application>
    <activity
        android:name=".NdefActivity"
        android:exported="true"
        android:permission="android.permission.DISPATCH_NFC_MESSAGE">
        <intent-filter>
            <action android:name="android.nfc.action.NDEF_DISCOVERED" />
            <category android:name="android.intent.category.DEFAULT" />
            <data android:mimeType="application/vnd.example.asset" />
        </intent-filter>
    </activity>
</application>
```

`DISPATCH_NFC_MESSAGE` 写在 Activity 的 `android:permission` 上，限制谁能从外部启动它。平台 Manifest 把这项权限声明为 `signature|privileged`。NFC 系统服务持有它，接收标签的普通应用无需申请，通过运行时授权也拿不到它。

`NfcDispatcher.isMatchAdditionalActivityFilters()` 会检查目标 SDK、应用的 stopped 标志和 Activity 声明。尚未被用户启动过、或被强行停止（force-stop）的应用处于 stopped 状态。对上述目标 API 37 及以上的附加过滤，系统拒绝向其分发 NFC `Intent`。用户手动启动可解除 stopped 状态。这段门控只管上面说的目标版本，旧目标应用按各自的目标版本另行判断。

`ACTION_TAG_DISCOVERED` 是前两种分发都未命中时的后备入口，API 37 已将它废弃。应用优先匹配具体的 NDEF MIME 类型、URI 或标签技术列表。如果要监听所有类型的标签，改用 `ACTION_TECH_DISCOVERED`，把每种可用技术分别写进独立的 `tech-list`。同一列表里的技术要全部匹配，多个列表则命中一个就够了。

过滤器匹配了，Activity 仍没启动？从 Android 16（API 36）起，在支持 NFC 的设备上还可以用 `NfcAdapter.isTagIntentAllowed()` 查用户是否禁止该应用接收标签 `Intent`。设备不支持这项偏好设置时也会返回 `true`，所以这个结果只回答“用户允不允许”这一个问题，分发结果要另外确认。

Android 16 起，含 HTTP/HTTPS 链接的 NFC 标签改走 `ACTION_VIEW`。Android 17 会先显示打开链接通知，用户确认后才触发 `ACTION_VIEW`。需要接收自有域名的应用应配置 Android App Links，走 `ACTION_VIEW` 这条入口。

<!-- gracker-diagram: a272-04-intent-target-and-url -->
![目标37的标签Intent保护与URL入口分别处理](../../assets/diagrams/ch24/a272-04-intent-target-and-url.png)

图：ACTION_TAG_DISCOVERED 已废弃；优先采用具体 NDEF 或技术过滤，URL 不再等待旧NDEF入口。

### 3.2 Reader Mode 的标签离场回调

这个示例展示前台 Reader Mode 的生命周期和 API 37 标签离场处理：

```kotlin
class ReaderActivity : AppCompatActivity(), NfcAdapter.ReaderCallback {
    private val adapter by lazy { NfcAdapter.getDefaultAdapter(this) }

    override fun onResume() {
        super.onResume()
        adapter?.enableReaderMode(
            this,
            this,
            NfcAdapter.FLAG_READER_NFC_A or NfcAdapter.FLAG_READER_NFC_B,
            null
        )
    }

    override fun onPause() {
        adapter?.disableReaderMode(this)
        super.onPause()
    }

    override fun onTagDiscovered(tag: Tag) {
        // 把 connect/transceive 交给工作线程，并将 UI 更新切回主线程。
    }

    override fun onTagLost(tag: Tag) {
        // API 37：取消本次读卡任务，清理对应的界面状态。
    }
}
```

Reader Mode 只在 Activity 位于前台时有效。启用期间，这台设备只做读写器，卡模拟也会停用。`ReaderCallback` 未必在主线程执行，界面更新要切回主线程。

`TagTechnology` 提供 `connect()` 和 `close()`，没有通用的 `transceive()`。以 ISO-DEP 为例，我们先调 `IsoDep.get(tag)`。如果 `tag.getTechList()` 里没有这项技术，返回值就是 `null`。拿到 `IsoDep` 后，在工作线程连接，再调用它的 `transceive()` 收发数据。对同一个 `Tag`，一次只能连接一个技术对象。

示例只展示回调注册。生产代码除了 `disableReaderMode()`，还要在 `onPause()`、标签离场或任务结束时取消相应任务并调用 `close()`。从另一线程关闭连接会让阻塞的 I/O 抛出 `IOException`。标签离场、手机移动和射频噪声也可能让读写失败，所以即使实现了 `onTagLost()`，每次 I/O 仍要处理异常。

发现和离场是两次 Binder 回调，两个 `Tag` 对象的引用是否相同并不可靠，关联任务时要另找依据。标签再次进场时，用新回调里的 `Tag` 重新建立连接。复用已经离场的旧对象可能抛出 `SecurityException`。

明确不需要 NDEF 解析时再用 `FLAG_READER_SKIP_NDEF_CHECK`。启用后平台会跳过 NDEF 检查，`getTechList()` 里不会有 `Ndef`，依赖 NDEF 的分发也会失效。

## 4. HCE 服务：注册、路由与 APDU 延迟敏感路径

HCE 交易慢在应用这一侧时，要看服务有没有被系统认下、命令在哪个线程上处理、处理本身花了多久。我们按这个顺序看。

### 4.1 HCE 服务声明与 AID 组

系统接受一个 HCE 服务，先看声明。下面这份声明注册一个示例 HCE 服务，示例 AID 只用于演示，和任何支付网络的正式 AID 都没关系：

```xml
<service
    android:name=".DemoApduService"
    android:exported="true"
    android:permission="android.permission.BIND_NFC_SERVICE">
    <intent-filter>
        <action android:name="android.nfc.cardemulation.action.HOST_APDU_SERVICE" />
    </intent-filter>
    <meta-data
        android:name="android.nfc.cardemulation.host_apdu_service"
        android:resource="@xml/apdu_service" />
</service>
```

`RegisteredServicesCache` 扫描到服务后，先检查服务是否导出、应用是否持有 `NFC` 权限、服务是否要求调用方持有 `BIND_NFC_SERVICE`。任何一项不满足，系统都会跳过这个服务。三项都通过后，系统才解析服务的 XML 元数据。

配套的 XML 把一个示例 AID 组注册给同一服务：

```xml
<host-apdu-service
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/hce_service_name"
    android:requireDeviceUnlock="true">
    <aid-group
        android:category="other"
        android:description="@string/hce_aid_group">
        <aid-filter android:name="F0010203040506" />
    </aid-group>
</host-apdu-service>
```

示例把 AID 注册在 `other` 类别下，还要求设备已解锁。接入支付网络时，要使用按规范分配的 AID 和 `payment` 类别，并核对默认钱包角色或前台偏好。服务注册好了只是第一步，终端的 `SELECT AID` 会不会发给它，还要看默认钱包角色和前台偏好。

### 4.2 `processCommandApdu()` 的线程模型

命令进入应用后，`HostApduService.processCommandApdu()` 运行在应用主线程上，官方文档对此有明确说明。实现上也是如此：`HostApduService` 用一个绑定主线程 `Looper` 的 `Handler` 接收 `MSG_COMMAND_APDU`，消息一到就直接调用回调。

能立即算出的响应直接返回；要异步处理就返回 `null`，工作完成后从任意线程调用非阻塞的 `sendResponseApdu()`。

这个骨架同时展示同步响应、异步响应和链路断开后的取消处理：

```kotlin
class DemoApduService : HostApduService() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private val transactionEpoch = AtomicLong(0L)
    private val commandEpoch = AtomicLong(0L)

    override fun processCommandApdu(
        commandApdu: ByteArray,
        extras: Bundle?
    ): ByteArray? {
        val commandId = commandEpoch.incrementAndGet()
        parseCheapCommand(commandApdu)?.let { return buildImmediateResponse(it) }

        val epoch = transactionEpoch.get()
        scope.launch {
            val response = buildResponseFromLocalState(commandApdu)
            withContext(Dispatchers.Main.immediate) {
                if (transactionEpoch.get() == epoch
                    && commandEpoch.get() == commandId
                ) {
                    sendResponseApdu(response)
                }
            }
        }
        return null
    }

    override fun onDeactivated(reason: Int) {
        transactionEpoch.incrementAndGet()
        scope.coroutineContext.cancelChildren()
    }

    override fun onDestroy() {
        scope.cancel()
        super.onDestroy()
    }
}
```

这个骨架只表达线程与生命周期关系，支付协议本身没有实现。`transactionEpoch` 实际标记服务停用代次，每次 `onDeactivated()` 递增；`commandEpoch` 标记同一服务收到的新命令。

后台结果回到主线程后，与停用回调串行检查两者，再提交响应，避免在后台检查后被已处理的停用或新命令取代。

这只是应用提交前的失效检查。在 `android-17.0.0_r1` 中，`sendResponseApdu()` 会把响应排入服务自己的 `Handler`。公开接口不携带交易 ID，也没有撤回已入队响应的操作。系统检查活动服务、`Messenger`、响应是否为空以及当前传输状态。新交易复用同一服务时，这些检查区分不了响应属于哪笔交易。生产协议仍须关联当前命令与交易，拒绝迟到或重放的结果。

<!-- gracker-diagram: a272-06-async-apdu-submission-boundary -->
![异步APDU发送前的失效检查与框架入队](../../assets/diagrams/ch24/a272-06-async-apdu-submission-boundary.png)

图：停用递增交易代次并取消工作；应用发送前的检查之外，协议仍要验证迟到响应、当前命令和交易。

生产实现还要校验 APDU 长度与字段：CLA 是命令类别，INS 是指令，P1/P2 是指令参数，Lc 是命令数据长度，Le 是期望响应长度。返回值要带协议状态字，密钥隔离、重放防护和认证要求也一样要满足。

### 4.3 APDU 路径的优化顺序

APDU 是半双工交换，同一时刻只有一方在发，终端发出一条命令后就等响应。Android HCE 又只有一个逻辑通道，一段耗时任务会拖住同一交易里的后续命令。所以排查 APDU 路径时，我们按这个顺序来：

1. **确认路由**：核对 AID、类别、钱包角色、前台偏好、解锁要求和亮屏要求。错误路由的典型表现，是服务迟迟收不到首条命令。
2. **减少主线程工作**：解析固定头部时避免反复创建十六进制字符串、JSON 对象和临时集合；不要在回调中访问数据库、文件或网络。
3. **预先加载可安全缓存的数据**：协议允许时，提前读取只读配置、索引和有效支付令牌。缓存仍要遵守密钥策略、有效期、计数器和风控规则。
4. **分别记录异步依赖耗时**：本地存储、硬件密钥操作和后端请求单独计时，网络等待归网络，别记到 NFC 框架头上。
5. **在 `onDeactivated()` 清理交易态**：终端移开、切换服务或链路异常都可能中止交换。取消未完成的任务，停止提交旧结果；同一服务收到新的 `SELECT AID` 时，也要按协议检查交易状态。
6. **限制日志与临时对象**：发布版本不记录完整 APDU、主账号（Primary Account Number，PAN，即卡号）、支付令牌、密钥材料或可关联用户的 AID 组合；性能日志只留命令类型、长度、状态和去标识化延迟。

维持 HCE 进程用不着自己起前台服务：首选支付服务已经有 NFC 系统绑定机制，额外保活既增加功耗与后台限制风险，也抹不平设备、终端和协议的差异。

### 4.4 用 Trace 标记应用计算区间

Perfetto 是 Android 的系统追踪工具，`Trace` 可以在记录里创建带名称的 slice。这个示例标记的是应用生成响应的区间：

```kotlin
override fun processCommandApdu(commandApdu: ByteArray, extras: Bundle?): ByteArray {
    Trace.beginSection("HCE_build_response")
    return try {
        responseEngine.build(commandApdu)
    } finally {
        Trace.endSection()
    }
}
```

这个 slice 记录的是 `responseEngine.build()` 从开始到返回的耗时。线程在这段时间里等锁或等调度，也会算进去。要看 CPU 执行了多久，得对照线程的调度轨迹。此前的射频激活、AID 解析和服务绑定，以及响应离开应用后的 NCI 与终端处理，都在这个区间之外。异步生成响应时，我们另记后台任务的起止时间。回调返回 `null` 只是交接给后台，响应就绪要等工作完成。

## 5. Observe Mode 与 API 37 的单次交易

路由之外还有一层：手机什么时候进入交易。NFC 终端会循环发送轮询帧（polling frames），找附近可用的卡。观察模式（Observe Mode）让手机先只听这些帧，暂缓应答，也暂缓进入卡交易。它从 Android 15（API 35）开始提供。退出帧能力查询在 API 36.1 已提供，API 37 新增单次交易放行和 Reader Mode 注释帧支持。

### `allowOneTransaction()` 的调用条件

`NfcAdapter.allowOneTransaction()` 会临时关闭 Observe Mode，让一笔 HCE 交易继续。在 `android-17.0.0_r1` 中，`NfcService` 先检查调用条件：

- NFC 适配器必须已开启，当前状态不可用时直接返回。
- 特权进程的 UID（Linux 用户标识）可以通过调用资格检查。
- 非特权调用方需要 `NFC` 权限。系统按调用用户和 UID 对应的包名检查资格；没有合格的包会抛出 `SecurityException`。
- 已有 HCE 交易处于激活状态时，方法直接返回，不再放行另一笔交易。

默认钱包为什么也可能被拒绝？`RegisteredAidCache.isPreferredServicePackageNameForUser()` 先查前台首选服务。只要有前台首选服务，就只匹配它的包名和用户。没有前台偏好时，启用了钱包角色的设备才查默认钱包。若同时启用了 `nfcAssociatedRoleServices()`，还会匹配获准共享角色优先级的关联包。未启用钱包角色时，系统查首选支付服务。

`allowOneTransaction()` 只放行这一笔交易，NFC 调度优先级保持原样。钱包应先确认轮询序列符合自己的过滤规则，再决定是否放行。交易结束后，`HostEmulationManager` 会安排恢复 Observe Mode。若射频场在交易开始前消失，系统也会安排恢复。交易激活后则等交易结束。


### 退出帧与注释帧的能力查询

退出帧让 NFCC 固件在特定的自动交易轮询过滤器命中时离开 Observe Mode。系统优先使用默认钱包设置的过滤器。我们判断它可用与否，看 `isExitFramesSupported()`：只有固件支持且控制器报告的退出帧数量大于零，它才返回 `true`。

`isReaderModeAnnotationSupported()` 同样来自设备能力。`NfcProprietaryCaps` 解析控制器上报的厂商能力数据，里面就有节电模式、自动交易过滤器、退出帧数量和 Reader Mode 注释帧支持。

读卡端可以在 `enableReaderMode()` 的 `extras` 里用 `EXTRA_READER_TECH_A_POLLING_LOOP_ANNOTATION` 指定 NFC-A 轮询序列中的注释字节。支持这项能力时，不传该字段会使用默认注释，传空字节数组才会停发注释。不支持时别传这个字段：`android-17.0.0_r1` 的 `NfcService.setReaderMode()` 检测到它会直接返回，连 Reader Mode 也不会启用。

另一台处于 Observe Mode 的 Android 设备可以通过 `HostApduService.processPollingFrames()` 收到未知类型的注释帧。POS（Point of Sale，销售点支付终端）未必识别这种 Android 扩展。AID 选择、终端支付内核和支付协议协商仍按各自的流程走。

## 6. NFC 节电模式

节电模式面向系统待机和硬件集成，这一节我们看它的三个接口、生效方式，以及系统集成时要留意的地方。

API 37 SDK 提供三个接口：

- `isPowerSavingModeSupported()`
- `isPowerSavingModeEnabled()`
- `setPowerSavingMode(boolean)`

`setPowerSavingMode()` 需要签名或特权级的 `NFC_SET_CONTROLLER_ALWAYS_ON` 权限。按 API 文档，它设置的是 NFC 下次关闭时是否进入节电模式。NFC 已关闭时调用则立即生效。生效后芯片保持极低功耗而非完全断电，NFCC 与主处理器的通信受限，其他 NFC API 也一并停用。

在 `android-17.0.0_r1` 中，`NfcService.setPowerSavingModeInternal()` 先检查硬件支持情况，不支持时抛出 `UnsupportedOperationException`。如果要在 NFC 已关闭时开启节电模式，服务会临时启用芯片，失败时抛出 `IllegalStateException`。设备实现接受开启节电模式的请求后，服务会调用 `disableInternal()`。所以系统集成时我们要观察适配器状态变化，这个调用可能连带启停芯片，保存配置只是其中一步。

节电模式还影响首选支付服务变更通知。系统查询哪些应用有权接收 SE 事件时，`getNfcPreferredPaymentChangedSEAccessAllowedPackages()` 会直接返回 `null`。这个返回值只针对 SE 授权名单，首选支付服务变更通知的整体情况要另行确认。

`NfcService.isPowerSavingModeSupported()` 在 NFC 适配器未开启时直接返回 `false`，开启后才向设备抽象层 `DeviceHost` 查询能力。所以 NFC 关着时拿到的 `false` 只说明当下没开。我们写系统集成代码时要等开启后再查，把它长期缓存成“硬件不支持”是要误判的。


系统集成方评估这个模式，要分开测这几项：

- NFC 关闭后的静态功耗；
- 从节电模式恢复到可发现状态的时间；
- 不同 NFCC 和固件版本的支持情况；
- 恢复失败、NFC 适配器状态切换和 SE 可用性；
- 屏幕、锁屏、Doze 待机模式与设备厂商电源策略的组合。

普通应用根据 NFC 适配器状态和公开能力返回值处理界面就够了，反射调用隐藏接口、申请拿不到的特权权限都走不通。

## 7. HCE 与 off-host 的职责划分

HCE 和 off-host 各自管到哪一层，我们按 AID 注册、APDU 执行、服务绑定、密钥位置和可观测点对照。

| 层 | Android HCE | Off-host Secure Element |
| --- | --- | --- |
| AID 注册 | `host-apdu-service`，可静态或按公开 API 动态注册 | `offhost-apdu-service` 声明已存在于 eSE / UICC 的 AID |
| APDU 执行 | 应用 `HostApduService` | SE 中的卡应用（applet） |
| 服务绑定 | 系统绑定应用服务 | 交易时不会启动或绑定声明用的 Android 服务 |
| 密钥位置 | 由钱包方案决定，可能结合 Android Keystore、可信执行环境（TEE）或服务端 | 通常由 SE 安全域与 applet 管理 |
| Android 可观测点 | 服务绑定、Binder、应用 Trace、NFC 服务日志 | 路由和交易事件可见，applet 内部耗时一般不可见 |

`OffHostApduService` 让应用声明 SE 上已有的 AID，作用也止于声明：系统不会为交易启动或绑定这个 Android 服务，应用通过它也干预不了 SE 处理的每条 APDU。交易结束后，具备访问权限的应用可以另行查询交易状态。

OMAPI（Open Mobile API）是应用访问 SE 的另一套接口，访问规则独立，与 NFC 终端侧的 APDU 通道各走各的。

支付令牌化（tokenization，用受限令牌替代真实卡号）、动态密码、持卡人验证、离线额度、风险控制、收单结果和终端认证，都由具体支付方案决定。AOSP 没有提供统一配置这些策略的公开 NFC API，这些规则因此留在支付方案一侧，写不进 Android 平台能力。

## 8. 可复现的性能测量

测 HCE 延迟，我们先定时间点从哪里来，再看 Android 侧怎么只读取证、指标怎么分组保存。

### 8.1 读卡器与应用两端的时间点

只记 `processCommandApdu()` 的耗时，会漏掉服务首次绑定和射频通信。我们至少要在两端记下这些时间点：

| 时间点 | 采集位置 | 能回答的问题 |
| --- | --- | --- |
| `T_field` | 外部读卡器 / NFC 协议分析仪 | 手机何时进入射频场 |
| `T_select_tx` | 外部读卡器 | 终端何时发出 `SELECT AID` |
| `T_apdu_in` | `HostApduService` | 命令何时到达应用 |
| `T_response_ready` | 应用 Trace | 应用何时生成响应 |
| `T_response_rx` | 外部读卡器 | 终端何时收到 R-APDU |
| `T_deactivate` | 应用的 `onDeactivated(reason)` 与系统日志 | 服务何时收到停用通知，原因是链路丢失还是服务被取消选择 |

`DEACTIVATION_DESELECTED` 表示当前服务被取消选择，射频链路可能还在。即使收到 `DEACTIVATION_LINK_LOSS`，应用记下的也是回调到达时间。要确定射频链路何时断开，得看读卡器或协议分析仪的记录。

先用外部读卡器自己的时钟计算 `T_response_rx - T_select_tx`，用应用同一单调时钟计算 `T_response_ready - T_apdu_in`。只有建立并校准两端时钟映射后，才可用 `T_apdu_in - T_select_tx` 估算包含射频入站、NFCC、Android 路由与可能绑定的区间。用 `T_response_rx - T_response_ready` 估算包含应用/系统排队、Binder、NCI、NFCC 与射频的回传区间。

未建立映射时，同一测试序号只能用来关联事件和各端的相对间隔，单向分段要等映射建立后再算。时间精度应报告工具、时间戳位置与同步误差，某个亚毫秒精度是否可达，就看这些具体条件。


### 8.2 Android 侧只读诊断

这些只读命令保存 NFC 适配器、路由、HCE 绑定和关键日志状态，NFC 配置一个都不会动：

```bash
adb shell cmd nfc status
adb shell dumpsys nfc > nfc-dumpsys.txt
adb shell cmd nfc help
adb logcat -v threadtime \
  -s NfcService NfcHostEmulationManager NfcRegisteredAidCache NfcCardEmulationManager
```

`cmd nfc status` 只报告 NFC 是否开启。`dumpsys nfc` 还会输出屏幕状态、节电模式、Observe Mode、轮询与监听技术、当前发现参数和 NFC 事件日志。在 `android-17.0.0_r1` 中，设备支持 HCE 才会输出卡模拟管理器的状态，适配器处于 `STATE_ON` 时才会打印控制器路由表。没看到路由表，先核对适配器状态。

`cmd nfc help` 按调用者权限列出命令。只有 `root`（超级用户）才能看到和执行修改 Observe Mode、Reader Mode、路由与控制器常开状态的命令。日常排查不需要改这些配置。

启用 `nfcHceLatencyEvents()` 功能开关（feature flag）后，系统会为激活、服务绑定和轮询帧记录 `hce_active`、`hce_bind_payment_service`、`hce_bind_service` 和 `hce_polling_frames`。另外两个异步 Trace 要看确认消息（ACK）在哪一端收到：

- `hce_command_apdu` 从 `HostEmulationManager` 准备转发命令开始，到它收到应用的命令 ACK 为止。应用在 `processCommandApdu()` 返回后就发 ACK。若回调返回 `null`，ACK 不会等后台工作完成。
- `hce_response_apdu` 在应用侧开始和结束。异步调用 `sendResponseApdu()` 时，计时从响应在本地入队前开始，到应用处理系统发回的响应 ACK 为止。这个 ACK 只覆盖到系统这一端，终端何时收到响应，要靠读卡器的时间戳。

同步返回响应时还要核对 Trace 的配对标识（cookie）。`android-17.0.0_r1` 的 `HostApduService.MsgHandler` 把 cookie 写进了收到的命令 `msg.arg1`，发给系统的却是另一个 `responseMsg`。系统按响应消息的 `arg1` 回传 ACK，起止事件的 cookie 因而可能对不上。统计同步响应耗时前，先确认事件能配对。测终端往返仍用读卡器的时间戳。

<!-- gracker-diagram: a272-07-trace-command-versus-response -->
![命令ACK、应用异步工作和响应ACK分别测量](../../assets/diagrams/ch24/a272-07-trace-command-versus-response.png)

图：命令 ACK 不等待异步结果。应用生成响应、收到响应 ACK、读卡器收到响应，要分别计时。

这些 slice 要在设备构建启用相应功能开关后才会产生。slice 缺席，说明不了 NFC 是不是在正常工作。

### 8.3 指标按场景分组

分位数与错误分类要一起保存，平均值只是其中一项：

- 两端时钟已校准时，记录首个 `SELECT AID` 到应用的 P50、P95 和 P99，即 50%、95% 和 99% 样本不超过的耗时；
- 各类命令 APDU（C-APDU）的应用处理与端到端往返分布；
- 进程尚未启动、进程已在运行、首选支付服务和普通 HCE 服务；
- 屏幕开关、锁屏、用户已解锁、默认钱包角色与前台偏好；
- 手机型号、NFCC、固件、终端型号、终端配置和持机姿态；
- 成功、AID 未路由、需要解锁、服务绑定失败、链路丢失和终端超时；
- CPU 调度延迟、主线程阻塞、内存分配量、垃圾回收（GC）、本地存储与后端请求。

实验安排上，我们同一次只改一个变量，并记录系统版本、NFC 模块版本、应用版本和测试卡配置。支付终端自身有协议超时和重试策略，Android 侧没有公开统一的 APDU 响应时限，目标值应来自所用协议、认证要求和目标终端组合。

## 9. 故障现象与定位入口

排查时先按现象找入口。碰到下表里的现象，先查“优先检查”一列：

| 现象 | 优先检查 |
| --- | --- |
| 目标 SDK 改为 37 后，NFC 标签不再启动 Activity | Activity 的 `DISPATCH_NFC_MESSAGE` 保护、应用是否处于 stopped 状态、用户是否允许通过 NFC 启动、NDEF 或标签技术过滤器 |
| HCE 服务从未收到 `SELECT AID` | 先查服务是否导出并通过权限检查、本机是否开启 Reader Mode，再查 AID、类别、钱包角色、前台偏好、锁屏与亮屏要求、路由表 |
| 只有首个 APDU 慢 | `hce_bind_service`、进程启动、类初始化、首个磁盘读取 |
| 所有 APDU 都慢 | 主线程 Trace、锁竞争、分配与 GC、密钥操作、数据库或网络 |
| 应用已生成响应但终端仍超时 | `Messenger` 回传、NFC 服务状态、NCI、NFCC、射频链路和终端协议 |
| Observe Mode 一直不进入交易 | NFC 是否开启、前台首选服务和钱包角色的匹配顺序、是否已有活动交易、控制器与退出帧能力 |
| 只在某款手机失败 | 天线位置、NFCC 能力、固件、厂商 NFC 硬件抽象层（HAL）、休眠与中断 |
| off-host 交易慢但 HCE 正常 | SE 路由、applet、NFC 执行环境（NFCEE）链路、终端和厂商实现 |

应用收不到回调时，我们先看 `dumpsys nfc` 里的已绑定服务、AID 缓存和路由表，再看应用日志；确认系统已把 AID 路由到目标组件之后，才轮到分析应用的 APDU 处理时间。

## 10. 内核与厂商实现

内核这一层，我们从导语里的 `android17-6.18-2026-06_r6` 查起，但这个 Android common kernel 标签只是共用内核的分析起点。NFC 控制器可能挂在 I²C、SPI、UART 等芯片间总线或厂商专用通道上。驱动、设备树、时钟、电源域、IRQ 和挂起/恢复的行为，还可能出自 SoC 或 OEM 的私有分支。某款设备用的是哪个 NFC 驱动，从这个标签上面看不出来。

拿到下面这些线索，我们再去查内核与厂商实现：

- NFCC IRQ 长时间得不到调度；
- 总线传输出现异常重试、超时或运行时电源管理（runtime PM）唤醒延迟；
- 系统挂起并恢复后，NFCC 状态丢失；
- 原生 NFC 协议栈已发出命令，但厂商 HAL 或传输层没有响应；
- 问题只跟某个 NFCC、固件或 OEM 构建相关。

AID 选择、HCE 服务绑定、`processCommandApdu()` 主线程和钱包角色属于 Android 框架或 NFC 模块的行为，光看内核调度器状态推不出来；跨层排查时保留同一交易序号，应用 Trace、NFC 日志、HAL 日志、内核事件和外部读卡器记录才能相互对应。


## 11. 性能改动的安全约束

HCE 的性能改动会碰到权限、日志、缓存和服务导出，先看权限这一层。HCE 服务由 `BIND_NFC_SERVICE` 保护，只有 Android 系统能绑定，APDU 因此经由 NFC 系统进入应用。这项权限只管到“谁能绑定”。支付协议认证、密钥保护、支付令牌生命周期和重放防护，仍要应用自己完成。

做性能改动时，我们至少要守住下面这些约束：

- 不把密钥、PAN、完整 APDU、动态密码或可关联账户的支付令牌写入日志；
- 不为减少一次 I/O 而延长支付令牌有效期、复用计数器或跳过状态校验；
- 停用后不再主动提交旧结果，并由协议识别已入队的迟到响应；
- 不把服务端失败映射成成功状态字；
- 不因追求冷启动速度而导出无保护组件、放宽 `BIND_NFC_SERVICE` 或解锁要求；
- 按支付方案的认证要求和目标终端集合验证性能版本；两台 Android 手机之间的对测，当不了唯一依据。

## 12. Android 17 迁移与评审清单

迁移到 Android 17 或评审 NFC 相关改动时，我们可以按这份清单逐条核对：

- [ ] 源码以 `packages/modules/Nfc` 的 `android-17.0.0_r1` 为准。
- [ ] 目标 SDK 为 37 的 NFC `Intent` Activity 使用 `DISPATCH_NFC_MESSAGE` 保护。
- [ ] 已移除 `ACTION_TAG_DISCOVERED` 依赖，URL 标签按 Android App Links 处理。
- [ ] Reader Mode 只注册必要技术，正确处理 I/O 异常与 `onTagLost()`。
- [ ] 应用持有 `NFC` 权限，HCE 服务已导出并由 `BIND_NFC_SERVICE` 保护，AID 组、类别和钱包角色正确。
- [ ] `processCommandApdu()` 主线程无磁盘、数据库和网络阻塞。
- [ ] 异步工作在 `onDeactivated()` 后失效；已明确发送前检查与入队后撤不回这两段的界线，协议能拒绝迟到或重放响应。
- [ ] Observe Mode、退出帧、注释帧和节电模式都经过能力与权限判断。
- [ ] 外部读卡器与 Android Trace 同时采样，首次绑定与已绑定场景分别统计。
- [ ] 日志不含支付敏感数据，缓存策略没有削弱认证和防重放。
- [ ] 厂商问题按 NFCC、固件、HAL、驱动和内核 `android17-6.18-2026-06_r6` 分层取证。

## 全文小结

标签分发、Reader Mode、HCE 与 off-host 卡模拟走不同的路由，数据经过的进程也不同；Android 17 的 Intent 保护、标签离场回调、Observe Mode 和控制器能力变化也各对各的入口。先把模式、目标 SDK、钱包角色和硬件能力确认清楚，再谈性能。

HCE 延迟要拆成射频激活、AID 路由、服务绑定、应用处理、响应回传和外部支付协议，其中只有应用处理这一段能由 `HostApduService` 直接优化。可靠测量靠外部读卡器与 Android Trace 的关联。缓存、日志和异步执行的任何调整，都不得削弱密钥、令牌、重放防护和交易生命周期方面的安全约束。

## 参考资料

- [Android 17 / API 37 android.nfc API diff](https://developer.android.com/sdk/api_diff/37/changes/pkg_android.nfc)
- [Android Developers：NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc)
- [Android Developers：Host-based card emulation](https://developer.android.com/develop/connectivity/nfc/hce)
- [Android Developers：NfcAdapter API](https://developer.android.com/reference/android/nfc/NfcAdapter)
- [Android Developers：ReaderCallback API](https://developer.android.com/reference/android/nfc/NfcAdapter.ReaderCallback)
- [Android Developers：TagTechnology API](https://developer.android.com/reference/android/nfc/tech/TagTechnology)
- [Android Developers：IsoDep API](https://developer.android.com/reference/android/nfc/tech/IsoDep)
- [Android Developers：CardEmulation API](https://developer.android.com/reference/android/nfc/cardemulation/CardEmulation)
- [Android Developers：HostApduService API](https://developer.android.com/reference/android/nfc/cardemulation/HostApduService)
- [AOSP `android-17.0.0_r1`：NFC 公开 API 签名](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/framework/api/current.txt)
- [AOSP `android-17.0.0_r1`：平台权限声明](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/res/AndroidManifest.xml)
- [AOSP `android-17.0.0_r1`：Trace.java](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Trace.java)
- [AOSP `android-17.0.0_r1`：IAppCallback.aidl](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/framework/java/android/nfc/IAppCallback.aidl)
- [AOSP `android-17.0.0_r1`：Tag.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/framework/java/android/nfc/Tag.java)
- [AOSP `android-17.0.0_r1`：NfcAdapter.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/framework/java/android/nfc/NfcAdapter.java)
- [AOSP `android-17.0.0_r1`：HostApduService.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/framework/java/android/nfc/cardemulation/HostApduService.java)
- [AOSP `android-17.0.0_r1`：NfcDispatcher.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/NfcDispatcher.java)
- [AOSP `android-17.0.0_r1`：NfcService.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/NfcService.java)
- [AOSP `android-17.0.0_r1`：RegisteredServicesCache.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/cardemulation/RegisteredServicesCache.java)
- [AOSP `android-17.0.0_r1`：RegisteredAidCache.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/cardemulation/RegisteredAidCache.java)
- [AOSP `android-17.0.0_r1`：CardEmulationManager.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/cardemulation/CardEmulationManager.java)
- [AOSP `android-17.0.0_r1`：HostEmulationManager.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/cardemulation/HostEmulationManager.java)
- [AOSP `android-17.0.0_r1`：NfcProprietaryCaps.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/NfcProprietaryCaps.java)
- [AOSP `android-17.0.0_r1`：NfcShellCommand.java](https://android.googlesource.com/platform/packages/modules/Nfc/+/android-17.0.0_r1/NfcNci/src/com/android/nfc/NfcShellCommand.java)
- [Android common kernel：android17-6.18-2026-06_r6](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6)
