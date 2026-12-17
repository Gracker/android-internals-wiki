---
title: Android 17 移动数据配额与 Data Saver 执行链路
chapter: '24.10'
section: '24.10'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
tags:
- network
- io
- http
last_draft_polish_at: '2026-08-08T15:36:16+08:00'
last_rework_at: '2026-07-30T13:35:29+08:00'
last_verified: '2026-12-17'
last_verified_against: Android android-17.0.0_r1 / kernel android17-6.18-2026-06_r6 / Android Developers Data Saver, ConnectivityManager, NetworkCapabilities, NetworkStatsManager, TelephonyManager and WorkManager references / AndroidX work-runtime 2.6.0 sources.
last_idle_audit_at: '2026-12-17T22:41:47+08:00'
last_review_finalize_at: '2026-08-08T16:07:26+08:00'
confidence: high
sources:
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service-t/src/com/android/server/net/NetworkStatsService.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service-t/src/com/android/server/net/NetworkStatsFactory.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/BpfNetMaps.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/net/NetworkPolicyManagerService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/net/NetworkManagementService.java
- type: aosp
  path: https://android.googlesource.com/platform/system/netd/+/refs/tags/android-17.0.0_r1/server/NetdNativeService.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/netd/+/refs/tags/android-17.0.0_r1/server/BandwidthController.cpp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service-t/jni/com_android_server_net_NetworkStatsFactory.cpp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/ConnectivityService.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework/src/android/net/BpfNetMapsUtils.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/net/NetworkPolicy.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/telephony/java/android/telephony/TelephonyManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/net/NetworkPolicyManagerShellCommand.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/framework-t/src/android/app/usage/NetworkStatsManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service-t/src/com/android/server/net/NetworkStatsRecorder.java
- type: aosp
  path: https://android.googlesource.com/platform/system/netd/+/refs/tags/android-17.0.0_r1/server/NetlinkHandler.cpp
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/net/netfilter/xt_quota2.c
- type: kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/arch/arm64/configs/gki_defconfig
- type: official
  path: https://developer.android.com/reference/android/telephony/TelephonyManager
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/work/work-runtime/2.6.0/work-runtime-2.6.0-sources.jar
- type: official
  path: https://developer.android.com/reference/android/net/ConnectivityManager
- type: official
  path: https://developer.android.com/reference/android/net/NetworkCapabilities
- type: official
  path: https://developer.android.com/reference/android/app/usage/NetworkStatsManager
- type: official
  path: https://developer.android.com/develop/connectivity/network-ops/data-saver
- type: official
  path: https://developer.android.com/reference/androidx/work/NetworkType
- type: official
  path: https://developer.android.com/reference/android/app/job/JobInfo
---

# Android 17 移动数据配额与 Data Saver 执行链路

网络用量控制包含统计、周期策略、告警、阻断和后台访问限制。我们排查「没收到阈值提醒」「套餐还有余量却断网」「应用一退到后台就联不上网」这类问题时，要先弄清每件事归哪个模块、在哪一层执行。本节追踪的接口配额（quota）表示剩余字节预算，耗尽后拒绝网络报文。它是按字节算的总量限制，和速率无关，移动网络不会被它限速到某个以每秒千比特（Kbit/s）计的固定值。`NetworkStatsService` 负责网络用量统计，`NetworkPolicyManagerService` 负责把套餐周期策略转换为系统规则。读完之后，我们能说清普通应用能观察什么、又能控制什么。

> 源码基线：Android 17（API 37），AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

## 1. 版本与结论

版本信息集中在开头的引用行，这一节我们只列结论，后面各节逐条展开：

- `NetworkStatsService` 已位于 Connectivity Mainline 模块。Mainline 是可通过系统组件更新机制独立升级的 Android 模块，它不再使用旧的 `frameworks/base/services/core/...` 路径。
- `NetworkPolicyManagerService` 仍位于 `frameworks/base`，运行在承载 Android 核心服务的 `system_server` 进程中。
- 接口配额由 `NetworkPolicyManagerService` 计算为剩余字节，经 `NetworkManagementService` 和原生网络守护进程 `netd` 写入 `quota2` 规则。Netfilter 是 Linux 内核的报文过滤框架，`quota2` 是其中按报文字节递减计数的匹配器。
- 当 `NetworkPolicy.isOverLimit()` 判定超限，且用户在本周期内没有延后强制上限时，策略服务会请求 Android 的电话与移动网络框架（Telephony）停用匹配订阅的移动数据。即使接口还有少量配额，这个条件也可能已经成立。
- 在本节追踪的手机移动数据路径中，流量节省程序（Data Saver）和应用用户标识符（UID）规则控制某个应用能否在计量网络上传输，它们管的是访问控制，速率整形是另一回事。Android TV 是官方明确记录的例外，会对前台和后台流量设置不同速率。

反过来排查时也按这条线走：用量记录有出入、没收到阈值提醒，或怀疑接口配额耗尽，先查统计和周期策略。如果只有某个应用退到后台就断网，即使套餐还有余量，也要查网络是否计量、UID 状态和访问规则。

## 2. 五类容易混淆的配额概念

这五个概念名字相近，我们先放在一起对照：

| 名称 | 计算或保存位置 | 作用 | 是否限速 |
| --- | --- | --- | --- |
| 历史网络用量 | `NetworkStatsService`、`NetworkStatsRecorder` | 保存接口、UID、标签维度的字节和报文统计 | 否 |
| `NetworkPolicy.warningBytes` | `NetworkPolicyManagerService` | 用于判断是否提醒用户，也会影响统计轮询时机 | 否 |
| `NetworkPolicy.limitBytes` | `NetworkPolicyManagerService`、`netd`、`quota2` | 用于计算接口剩余字节。内核按报文拒绝流量，策略服务另按周期用量判断是否停用移动数据 | 否，属于总量限制 |
| Data Saver / UID 规则 | `NetworkPolicyManagerService`、Connectivity、BPF/防火墙规则 | 限制后台 UID 使用计量网络，处理前台和允许名单例外 | 手机路径为访问控制；Android TV 另有速率限制 |
| 机会型配额（opportunistic quota） | `NetworkPolicyManagerService` | 为可等待的作业和多路径传输分配预算。非漫游时，限量套餐的预算取决于订阅计划的剩余流量和剩余天数 | 否，不直接用作接口拒绝阈值 |

UID 是 Android 基于 Linux 用户标识符为应用分配的隔离身份。BPF（Berkeley Packet Filter）在这里指内核中执行的网络统计与规则程序，以及供系统服务读写的映射表。

`NetworkStatsFactory` 还有名为 `per_uid_tag_throttling` 的配置，它限制单个 UID 可进入统计结果的不同流量标签数量，防止标签种类持续增加。这里的 `throttling` 只限制统计标签数量，不会降低网络吞吐。

<!-- gracker-diagram: a270-01-quota-policy-planes -->
![统计、提醒、总量限制与UID规则分别执行](../../assets/diagrams/ch24/a270-01-quota-policy-planes.png)

图：per_uid_tag_throttling 只限制统计标签种类；机会型 quota 是建议预算，都不是吞吐限速参数。

## 3. 各模块的职责

看模块职责之前，先记住两件事：虚拟专用网络（VPN）会改变流量归因；464xlat 是一种地址转换机制，让 IPv4 应用通过仅支持 IPv6 的网络通信。带着它们再看模块职责，就能明白接口总量与应用 UID 总量为何可能不同。

| 层次 | Android 17 源码 | 职责 |
| --- | --- | --- |
| 统计服务 | [`NetworkStatsService.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service-t/src/com/android/server/net/NetworkStatsService.java) | 轮询计数器、处理网络身份、记录历史、服务查询和用量回调 |
| 统计读取 | [`NetworkStatsFactory.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service-t/src/com/android/server/net/NetworkStatsFactory.java) | 切换活动 BPF 统计表，读取接口与 UID 统计，处理 VPN 和 464xlat 归因 |
| BPF 规则入口 | [`BpfNetMaps.java`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service/src/com/android/server/BpfNetMaps.java) | 管理统计表选择、UID 所有者规则和 Data Saver 开关 |
| 周期策略 | [`NetworkPolicyManagerService.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/net/NetworkPolicyManagerService.java) | 匹配网络策略，计算警告/上限余量，更新通知、接口规则和 UID 规则 |
| Java 到 `netd` | [`NetworkManagementService.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/net/NetworkManagementService.java) | 校验权限和接口状态，通过 Binder 跨进程调用接口 `INetd` 调用原生服务 |
| 原生执行 | [`NetdNativeService.cpp`](https://android.googlesource.com/platform/system/netd/+/refs/tags/android-17.0.0_r1/server/NetdNativeService.cpp)、[`BandwidthController.cpp`](https://android.googlesource.com/platform/system/netd/+/refs/tags/android-17.0.0_r1/server/BandwidthController.cpp) | 安装、更新和移除接口 `quota2` 规则 |
| 内核匹配器 | [`xt_quota2.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/net/netfilter/xt_quota2.c) | 按报文字节扣减命名计数器，余量归零时按配置上报事件 |

模块位置也会影响源码检索。我们沿旧版路径 `frameworks/base/services/core/java/com/android/server/net/NetworkStatsService.java` 去找 Android 17 的源码会得到错误结论，因为这一服务的实现已经进入 `packages/modules/Connectivity/service-t`。

## 4. 统计路径：BPF 计数如何进入历史记录

这一层要回答的问题是：内核 BPF 表里的计数，怎样变成 `NetworkStatsService` 里可查询的历史记录。我们顺着调用顺序看。

### 4.1 UID 明细的双表切换

`NetworkStatsFactory.readNetworkStatsDetail()` 在持有自身数据锁时调用 `BpfNetMaps.swapActiveStatsMap()`。`BpfNetMaps` 修改 `CURRENT_STATS_MAP_CONFIGURATION_KEY`，在 A/B 两张统计表之间切换。A/B 表是两份映射，一份写入、一份读取，交替切换。修改配置后还会执行 `synchronizeKernelRCU()`，等待正在运行的 BPF 程序结束并使各 CPU 观察新配置。方法返回后，服务才安全读取并清理非活动表。只切换 A/B 索引的话，在途写入的竞争还在。

<!-- gracker-diagram: a270-02-bpf-map-swap-rcu -->
![切换BPF双表后等待RCU再读旧表](../../assets/diagrams/ch24/a270-02-bpf-map-swap-rcu.png)

图：RCU 同步保障本轮旧表读清的安全；仅有 A/B 两张表并不足以保证跨核切换完成。

读取结果是自上次切换以来的增量。`NetworkStatsFactory` 先把经标签过滤的增量合入原始累计 `mPersistSnapshot`，再对该增量依次做 464xlat 修正、VPN TUN 归因和调试项过滤，并合入另一份累计 `mTunAnd464xlatAdjustedStats`。TUN 是 VPN 常用的虚拟网络接口。查询方拿到的是后者的筛选副本，原始累计和那张持续增长的 UID 表都留在服务内部。

接口汇总走另一条入口：`readNetworkStatsSummaryXt()` 调用 `getNetworkStatsDev()` 读取设备和接口维度统计。Java 原生接口（Java Native Interface，JNI）的实现位于 [`com_android_server_net_NetworkStatsFactory.cpp`](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/tags/android-17.0.0_r1/service-t/jni/com_android_server_net_NetworkStatsFactory.cpp)，通过 `BpfNetworkStats` 解析接口和 UID 明细，并填充 `uid`、前后台集合 `set`、流量分类标签 `tag`、收发字节与报文数。

### 4.2 `NetworkStatsService` 的读取顺序

`NetworkStatsService.recordSnapshotLocked()` 明确规定读取顺序：

1. `getNetworkStatsUidDetail(INTERFACES_ALL)` 取得 UID 明细。
2. `readNetworkStatsSummaryXt()` 取得接口汇总。
3. 合并自定义统计提供方 `NetworkStatsProvider` 补充的接口统计。
4. `mXtRecorder` 记录接口历史。
5. `mUidRecorder` 和 `mUidTagRecorder` 记录 UID、标签历史。
6. 通知用量观察器检查已注册的阈值。

先读 UID 统计，是为了降低接口统计比 UID 统计多计一小段时间的概率。两次读取之间没有数据库事务那样的原子性。网络身份切换、VPN、网络共享和硬件卸载也都会让统计归因需要额外处理；这里的硬件卸载指把部分网络处理交给网卡或专用硬件，系统需要把相应计数合回统一视图。我们比较接口与 UID 用量发现差异时，这几项就是先要核对的因素。

`performPollLocked()` 在周期闹钟、网络状态变化、强制更新、UID 移除和全局告警等场景执行。它先向自定义统计提供方发起轮询，再记录快照，并按照调用标志决定是否写入持久化历史。自定义 `NetworkStatsProvider` 是系统组件向统计服务补充硬件或专用网络计数的接口。

### 4.3 全局告警与轮询触发

`NetworkStatsService.registerGlobalAlert()` 调用 `INetd.bandwidthSetGlobalAlert()`，同时把阈值发给已注册的统计提供方。`AlertObserver.onQuotaLimitReached()` 收到 `globalAlert` 后，如果还没有同类轮询在等待，就安排一次延迟轮询。轮询完成后，服务重新注册全局告警。

全局告警只负责促使系统及时刷新统计数据。套餐周期的 `warningBytes` 和 `limitBytes` 另有判断路径，网络也不会因它单独关闭。

<!-- gracker-diagram: a270-03-stats-read-and-alert -->
![UID先读、接口后读并合并提供方计数](../../assets/diagrams/ch24/a270-03-stats-read-and-alert.png)

图：轮询有多种触发源；globalAlert 只促使采样刷新，和套餐耗尽、限速事件是两回事。

## 5. 周期策略如何变成接口剩余字节

这一节我们跟着 `NetworkPolicyManagerService` 走一遍：套餐的警告值和上限，怎样变成写到接口上的剩余字节。`NetworkPolicyManagerService` 用 `NetworkTemplate` 作为策略键。`NetworkTemplate` 是描述移动订阅、运营商或指定网络匹配条件的模板；当前连接快照 `NetworkStateSnapshot` 会转换成用于策略匹配的 `NetworkIdentity`。

内部方法名的 `AL`、`NL` 或 `UL` 后缀只用于标记调用时应持有的服务锁，和公开 API 的行为模式没有关系。`handleNetworkPoliciesUpdateAL()` 的顺序是：

1. 按需规范化策略。
2. `updateNetworkEnabledNL()` 判断是否应启用匹配的网络。
3. `updateNetworkRulesNL()` 计算并下发接口规则。
4. `updateNotificationsNL()` 刷新用量通知。
5. 把策略写入持久化文件。

下面的源码片段是强制上限和警告余量的计算，关键变量是 `totalBytes`、周期起点和延后处理时间：

```java
final long totalBytes = getTotalBytes(policy.template, start, end);

if (hasLimit && policy.lastLimitSnooze < start) {
    limitBytes = Math.max(1, policy.limitBytes - totalBytes);
}

if (hasWarning && policy.lastWarningSnooze < start
        && !policy.isOverWarning(totalBytes)) {
    warningBytes = Math.max(1, policy.warningBytes - totalBytes);
}
```

`BandwidthController::setInterfaceQuota()` 拒绝 0 字节配额，所以计算接口余量时用 `Math.max(1, ...)` 保留至少 1 字节。看到这个值，要把它和「应用还能发送 1 字节」分开看：内核按整个报文扣减，Telephony 是否停用移动数据另由周期策略判断。

源码中的 `snooze` 表示用户暂时延后警告或强制上限。它只在当前周期内影响对应阈值。进入新周期后，旧的延后时间早于新周期起点，限制重新生效。

### 5.1 没有套餐上限的计量接口

计量网络（metered network）表示传输可能计入用户套餐或产生费用。`updateNetworkRulesNL()` 对设有警告阈值、强制上限，或被标记为 `policy.metered` 的接口调用 `setInterfaceQuotasAsync()`。没有有效周期、没有强制上限，或用户已在本周期延后强制上限时，接口上限取 `Long.MAX_VALUE`。只延后警告时，强制上限照旧生效。

系统还会为没有显式 `NetworkPolicy` 的计量接口下发 `Long.MAX_VALUE`，也就是 64 位有符号整数的最大值。用它安装接口规则，既能让 Data Saver 和 UID 计量网络限制生效，又能让接口总量近似不受限。网络仍可能计费。

同一策略同时匹配多个接口时，源码会记录 `shared quota unsupported; generating rule for each iface`，表示当前实现不支持跨接口共享同一内核配额。每个接口各自获得一份相同余量，这些内核计数器相加的结果和共享套餐的精确强制限制是两回事。策略服务仍以模板历史总量判断周期是否超限。

<!-- gracker-diagram: a270-04-cycle-remaining-budget -->
![周期总量与snooze决定接口余量](../../assets/diagrams/ch24/a270-04-cycle-remaining-budget.png)

图：Long.MAX_VALUE 为计量接口安装执行入口，表示近似不限总量，与是否免流、是否计费无关。

### 5.2 警告值的分发与用量提醒

处理 `MSG_UPDATE_INTERFACE_QUOTAS` 时，服务执行三件事：

- 移除接口旧上限；
- 调用 `setInterfaceLimit(iface, limit)` 安装新上限；
- 通过 `NetworkStatsManager.setStatsProviderWarningAndLimitAsync()` 把两项余量交给 `NetworkStatsService`，由它回调统计提供方的 `onSetWarningAndLimit()`。

`setInterfaceLimit()` 只把 `limitBytes` 传给 `NetworkManagementService.setInterfaceQuota()`，警告值不在这条路径上。达到 `warningBytes` 后能否看到系统提醒，取决于 `updateNotificationsNL()` 的条件：它只处理默认或当前活跃的数据订阅，还要确认运营商配置已识别且允许提醒。用量达到警告值、尚未判定超限且本周期未延后警告时，才会发出用量警告。

<!-- gracker-diagram: a270-05-warning-and-limit-dispatch -->
![warning送统计提供方而limit进入接口拒绝规则](../../assets/diagrams/ch24/a270-05-warning-and-limit-dispatch.png)

图：移除再装配额与提供方通知属于不同执行对象；接口配额的拒绝比较只看 limit，和 warning 无关。

## 6. 接口上限如何进入 `netd` 与内核

`NetworkManagementService.setInterfaceQuota()` 先检查 Network Stack 权限。如果 `mActiveQuotas` 中已有该接口，它会抛出 `IllegalStateException`，请求到不了 `netd`。这也是更新配额前要先移除旧上限的原因。检查通过后，服务调用 `INetd.bandwidthSetInterfaceQuota(iface, quotaBytes)`，由 `NetdNativeService` 转交给 `BandwidthController::setInterfaceQuota()`。

`BandwidthController::setInterfaceQuota()` 构造的规则中，`! --quota` 配合 `REJECT` 决定哪些报文会被拒绝。以下为规则片段，省略了命令列表和转发链：

```cpp
const std::string chain = "bw_costly_" + iface;

StringPrintf("-A %s -j bw_penalty_box", chain.c_str());
StringPrintf("-I bw_INPUT %d -i %s -j %s", ruleInsertPos, iface.c_str(), chain.c_str());
StringPrintf("-I bw_OUTPUT %d -o %s -j %s", ruleInsertPos, iface.c_str(), chain.c_str());
StringPrintf("-A %s -m quota2 ! --quota %" PRId64
             " --name %s -j REJECT",
             chain.c_str(), maxBytes, cost.c_str());
```

`bw_costly_<iface>` 同时挂到输入、输出和转发路径。报文走到这条反向匹配规则时，`quota2` 取 `skb->len` 作为本次要扣的字节数：

- 余量大于报文长度时，扣掉相应字节，这条 `REJECT` 规则不匹配。
- 余量小于或等于报文长度时，计数器归零，当前报文和后续抵达这条规则的报文都会被拒绝，直到配额更新或规则移除。即使余量刚好够一个报文，该报文也过不去。

这条规则没有目标速率参数，也没有按固定速率补充额度的令牌桶或调度报文的队列。

<!-- gracker-diagram: a270-06-packet-quota-decision -->
![quota2以剩余字节与当前报文长度比较](../../assets/diagrams/ch24/a270-06-packet-quota-decision.png)

图：这是总字节阈值控制；余量刚好不够的那个报文会使余量直接归零，预算未必能恰好用完。

`BandwidthController::updateQuota()` 可以通过内核虚拟文件 `/proc/net/xt_quota/<name>` 更新同名计数器。报文使非零余量归零时，`xt_quota2.c` 调用 `quota2_log()`。所列内核的 arm64 GKI 默认配置启用了 `CONFIG_NETFILTER_XT_MATCH_QUOTA2_LOG`。如果内核没编入这项支持，或 `event_num` 为 0，这条 Netlink 事件就不会发出，拒绝规则仍然生效。

`netd` 收到带有告警名和接口名的事件后，通过 `onQuotaLimitReached(alertName, ifName)` 通知 `NetworkManagementService`，后者再调用观察器的 `limitReached()`。`NetworkPolicyManagerService` 会跳过 `globalAlert`，对接口上限事件依次执行以下操作：

1. 确认该接口仍属于当前计量接口集合。
2. 强制 `NetworkStatsService` 更新统计。
3. 重新计算接口规则。
4. 重新判断网络是否启用。
5. 更新通知。

我们看到接口上限事件时，要记住它只说明某个内核计数器到达阈值。策略判断仍使用强制刷新后的模板周期总量，避免仅凭一次接口事件决定用户套餐状态。

## 7. 接口还有余量，移动数据为什么会被策略关闭？

`updateNetworkEnabledNL()` 按模板查询当前周期的收发字节总量。对设有周期和强制上限的策略，只有 `policy.isOverLimit(totalBytes)` 成立且 `lastLimitSnooze` 早于周期起点，服务才会请求禁用匹配的网络。

[`NetworkPolicy.isOverLimit()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/net/NetworkPolicy.java#191) 在比较前给 `totalBytes` 加上 `2 * DEFAULT_MTU`。这个版本把默认最大传输单元（MTU）定为 1500 字节。假设本周期没有延后上限，用量还差 3000 字节才达到 `limitBytes`，按同一份统计计算出的接口余量就是 3000 字节，策略却已经判定超限。这个修正只用于超限判断，历史用量记录保持原样。`isOverWarning()` 直接比较 `totalBytes >= warningBytes`，不带这 3000 字节的修正。

对于移动网络和运营商模板，服务通过消息调用 `setNetworkTemplateEnabledInner()`，查出匹配的订阅，逐个执行：

```java
tm.createForSubscriptionId(subId).setPolicyDataEnabled(enabled);
```

Android 17 仍调用这个[已弃用的隐藏方法](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/telephony/java/android/telephony/TelephonyManager.java#14220)。它转调 API 31 引入的 [`setDataEnabledForReason(DATA_ENABLED_REASON_POLICY, enabled)`](https://developer.android.com/reference/android/telephony/TelephonyManager#setDataEnabledForReason(int,%20boolean))。设备须支持 `FEATURE_TELEPHONY_DATA`，按策略原因设置开关需要 `MODIFY_PHONE_STATE` 权限，只有运营商权限是不够的。

用户延后强制上限，或新周期用量未达到超限条件时，服务会请求将 `enabled` 设回 `true`。这一步只解除 Telephony 的策略限制：用户自己的数据开关保持原样，连接能否恢复也另由其他条件决定。我们排查 VPN、叠加接口和多接口场景时，要分别核对模板的周期用量和各接口的 `quota2` 计数器。

<!-- gracker-diagram: a270-07-quota-feedback-and-telephony -->
![接口事件触发复核而周期策略控制移动数据](../../assets/diagrams/ch24/a270-07-quota-feedback-and-telephony.png)

图：quota2 即时拒绝与 Telephony 数据策略互补；共享套餐是否用尽，要等强制刷新后的模板周期总量。

## 8. Data Saver 与 UID 计量网络规则

`NetworkPolicyManagerService.setRestrictBackgroundUL()` 先重新计算 UID 规则，再调用 `NetworkManagementService.setDataSaverModeEnabled()`；请求随后经 `ConnectivityManager.setDataSaverEnabled()` 交给 `ConnectivityService`。

`ConnectivityService` 先调用 `netd.bandwidthEnableDataSaver()`，成功后才调用 `BpfNetMaps.setDataSaverEnabled()`。如果后一步抛出 `ServiceSpecificException` 或 `UnsupportedOperationException`，服务会记录错误并返回，前一步的改动不会随之撤销。我们排查开关状态与应用表现不符的问题时，这两步各自的结果都要查。

对单个 UID，`updateRulesForDataUsageRestrictionsULInner()` 计算两组原因：

- 阻止原因：设备管理员限制、Data Saver、用户设置的计量网络后台限制；
- 允许原因：系统 UID、前台 UID、用户允许名单。

启用新的计量防火墙规则组时，服务使用 `FIREWALL_CHAIN_METERED_DENY_ADMIN`、`FIREWALL_CHAIN_METERED_DENY_USER` 和 `FIREWALL_CHAIN_METERED_ALLOW`。兼容路径则更新计量网络允许或拒绝名单。

`BpfNetMaps.setUidRule()` 把规则转换成 UID 所有者位标记，也就是用整数中的不同二进制位记录多种规则；`isUidNetworkingBlocked(uid, isNetworkMetered)` 结合计量属性、UID 规则和 Data Saver 开关给出阻止结果。

在手机移动数据路径中，Data Saver 主要限制后台 UID，前台活动、系统 UID 和用户允许名单会改变有效结果。这些例外要按有效阻止原因分别计算，前台或用户允许名单之下，管理员等独立限制仍可能单独生效。因此，Data Saver 开启后，这个应用的哪些请求会被拦，要按有效阻止原因逐条判断。[官方 Data Saver 指南](https://developer.android.com/develop/connectivity/network-ops/data-saver) 另行说明，Android TV 会把前台应用限制到 800 Kbit/s、后台应用限制到 10 Kbit/s。排查 TV 时按这两档速率单独判断，手机路径的结论只适用于手机。

<!-- gracker-diagram: a270-08-data-saver-uid-path -->
![DataSaver总开关与UID有效规则共同判定](../../assets/diagrams/ch24/a270-08-data-saver-uid-path.png)

图：手机路径主要是计量网络访问控制；Android TV 官方另记录前台800 Kbit/s、后台10 Kbit/s速率限制。

## 9. 普通应用能够使用的公开接口

前面几节的执行细节都在系统侧。普通第三方应用没有 `MANAGE_NETWORK_POLICY`、`NETWORK_SETTINGS` 或 Network Stack 这些系统特权，`setInterfaceQuota()`、平台 `NetworkPolicy` 和 `setPolicyDataEnabled()` 的控制权都留在系统手里。应用侧能做的是围绕网络属性、Data Saver 状态、任务约束和自身统计来设计行为，这一节我们逐个看这些公开接口。

### 9.1 观察 Data Saver

从 API 24 起，`ConnectivityManager.getRestrictBackgroundStatus()` 可以查询调用应用在后台使用计量网络时受到的限制。系统会检查调用方的 `ACCESS_NETWORK_STATE` 权限。返回值有三种：

- `RESTRICT_BACKGROUND_STATUS_DISABLED`：全局后台数据限制关闭，当前 UID 也没有单独的后台拒绝策略；
- `RESTRICT_BACKGROUND_STATUS_WHITELISTED`：限制开启，但当前应用位于允许名单；
- `RESTRICT_BACKGROUND_STATUS_ENABLED`：当前应用在后台使用计量网络受限。

为什么关了 Data Saver，应用还读到 `ENABLED`？[`getRestrictBackgroundStatusInternal()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/net/NetworkPolicyManagerService.java#3748) 先检查 UID 策略。若策略为 `POLICY_REJECT_METERED_BACKGROUND`，直接返回 `ENABLED`，这一步没有去查全局开关。这个返回值说的是后台情况，前台请求能否通过要另外判断。

变化通知使用 `ConnectivityManager.ACTION_RESTRICT_BACKGROUND_CHANGED`。系统只把这条广播发送给运行时通过 `registerReceiver()` 动态注册的接收器，清单里静态注册的接收器不在发送范围内。接收广播后仍要再次调用 `getRestrictBackgroundStatus()`，因为广播本身只是提醒，新的状态值要靠这次查询拿回来。

具体行为见 [Data Saver 指南](https://developer.android.com/develop/connectivity/network-ops/data-saver) 和 [`ConnectivityManager`](https://developer.android.com/reference/android/net/ConnectivityManager)。

### 9.2 判断当前网络是否计量

`ConnectivityManager.isActiveNetworkMetered()`（API 16）回答的是当前默认网络是否计量，仅此一项。长时间下载可用 `registerDefaultNetworkCallback()`（单参数版本从 API 24 起可用）跟踪变化。两者都需要 `ACCESS_NETWORK_STATE` 权限。回调里同步查询可能拿到过期结果或 `null`，所以我们直接读取 [`onCapabilitiesChanged()`](https://developer.android.com/reference/android/net/ConnectivityManager.NetworkCallback#onCapabilitiesChanged(android.net.Network,%20android.net.NetworkCapabilities)) 传入的 `NetworkCapabilities`。监听结束后调用 `unregisterNetworkCallback()`，以免耗尽同一 UID 共享的网络请求额度。

大多数应用只需检查 `NET_CAPABILITY_NOT_METERED`（API 21）：有这项能力，网络就按非计量处理。Android 11（API 30）起，通常计量的网络还可能临时获得 [`NET_CAPABILITY_TEMPORARILY_NOT_METERED`](https://developer.android.com/reference/android/net/NetworkCapabilities#NET_CAPABILITY_TEMPORARILY_NOT_METERED)。AndroidX 后台任务库 WorkManager 2.6.0 中对应的 [`NetworkType.TEMPORARILY_UNMETERED`](https://developer.android.com/reference/androidx/work/NetworkType#TEMPORARILY_UNMETERED) 同样要求 API 30，Android 10 上没有这个选项。临时能力随时可能撤销，一旦撤销，应用或执行任务的 `ListenableWorker` 要停止那些按设计只应在非计量网络上进行的传输。

### 9.3 查询历史用量

[`NetworkStatsManager`](https://developer.android.com/reference/android/app/usage/NetworkStatsManager) 从 API 23 起提供按时间桶保存的历史统计，每个桶汇总一段时间内的用量。从 API 24 起，应用默认可查询自己的用量。普通应用要查设备汇总或其他应用的用量，需声明 `PACKAGE_USAGE_STATS`，并由用户在设置中授予使用情况访问权。资料所有者可查所管理的资料，整台设备的用量则超出这一身份的范围。设备所有者和具备运营商权限的应用可查询设备上所有用户的用量。

从 API 29 起，读取 `subscriberId` 另有权限限制。查移动网络用量时，拿不到该标识的应用可以传 `null`，结果涵盖权限范围内的所有移动网络。在双卡设备上，这个覆盖所有移动网络的结果和某一张卡的套餐余量是两回事。

这些查询可能耗时数秒，应放在工作线程。`queryDetails()` 只返回完整落在查询区间内的桶，对部分重叠的桶不做比例估算。桶的时长通常以小时计，适合分析历史用量；实时测速和核对运营商账单要另找依据。

### 9.4 调度大流量工作

这段 WorkManager 约束让大文件同步只在非计量网络上运行：

```kotlin
val constraints = Constraints.Builder()
    .setRequiredNetworkType(NetworkType.UNMETERED)
    .build()

val request = OneTimeWorkRequestBuilder<LargeSyncWorker>()
    .setConstraints(constraints)
    .build()
```

调度器会在约束不满足时停止当前工作并等待条件恢复。应用仍应在每段传输之间保存进度并支持取消，因为网络能力可在任务执行期间变化。`CONNECTED` 只要求存在可用网络，计量与否不在它的条件里。

<!-- gracker-diagram: a270-09-public-app-observation -->
![普通应用用公开状态与任务约束调节传输](../../assets/diagrams/ch24/a270-09-public-app-observation.png)

图：普通应用通过公开状态与任务约束调节传输，NetworkPolicy 和接口 quota 留在系统侧；历史统计和运营商账单在时间区间和流量归因上也有差异。

## 10. 诊断与验证

用 Android 调试桥（Android Debug Bridge，ADB）检查策略和用量时，强制轮询与读取历史要分两次执行：

```shell
adb shell dumpsys netpolicy
adb shell dumpsys netstats --poll
adb shell dumpsys netstats --full --uid
adb shell dumpsys network_management
```

- `netpolicy`：在 `Network policies` 中找到匹配的模板，核对 `cycleRule`、`warningBytes`、`limitBytes`、`lastWarningSnooze` 和 `lastLimitSnooze`，再看计量接口和 UID 规则。
- `netstats --poll`：请求强制轮询和持久化。服务打印 `Forced poll` 后就返回，即使同一条命令带了 `--uid` 也不会打印历史。不要在高频采样循环中反复执行。
- `netstats --full --uid`：查看 `Xt stats` 和 `UID stats`，比较同一时段的接口与 UID 用量。省略 `--full` 时，默认只看本次开机以来的历史。
- `network_management`：检查接口配额、告警和 Data Saver 状态。`Active quota ifaces` 列出的是 Java 服务保存的下发值，内核扣减后的实时余量是另一回事。`user` 构建可能隐藏部分原生规则和 BPF 表内容，命令没有输出时，规则是否在要另找依据。

测试 Data Saver 前，先用 `adb shell cmd netpolicy get restrict-background` 记录全局开关，用 `adb shell cmd netpolicy list restrict-background-whitelist` 和 `adb shell cmd netpolicy list restrict-background-blacklist` 核对测试 UID。添加允许策略会覆盖原 UID 策略，移除时只会重置为 `POLICY_NONE`。以下示例假设开关原本关闭，测试 UID 没有单独策略。把 `<UID>` 换成应用的数字 UID，逐条执行：

```shell
adb shell cmd netpolicy set restrict-background true
adb shell cmd netpolicy add restrict-background-whitelist <UID>
adb shell cmd netpolicy remove restrict-background-whitelist <UID>
adb shell cmd netpolicy set restrict-background false
```

在计量网络上，先比较同一应用在前台和后台的请求，再把它加入允许名单，重试后台请求。测试结束后核对开关和 UID 策略是否恢复原状。如果设备初始状态与示例不同，不要照搬最后两条命令。

平台或设备厂商验证还应覆盖：

| 场景 | 观察点 |
| --- | --- |
| 警告阈值（`warning`）前后 | 检查订阅、运营商通知配置和周期用量；警告本身不应导致接口拒绝报文 |
| 强制上限（`limit`）前后 | 分别核对 `quota2` 拒绝报文、事件上报、强制轮询、`NetworkPolicy.isOverLimit()` 的结果和 Telephony 的策略开关 |
| 延后处理（`snooze`） | 分开测试延后警告和延后强制上限，进入下一周期后复查对应阈值 |
| VPN / 464xlat | UID 归因与接口总量差异是否符合预期 |
| 多接口匹配同一模板 | 每接口余量规则与模板总量判断是否产生可解释差异 |
| Data Saver | 后台 UID、前台 UID、用户允许名单是否得到不同结果 |
| 自定义统计提供方 | `warning` / `limit` 回调与平台轮询后的数据是否一致 |

这组用例要同时记录设备形态、模板周期、接口和 UID，我们才能把 Android TV 的速率限制、接口配额耗尽后的拒绝，以及 UID 后台访问限制分开。只记一句「网络不可用」，就看不出执行规则位于哪一层。

<!-- gracker-diagram: a270-10-diagnosis-by-enforcement-scope -->
![按设备、计量、周期与执行位置定位故障](../../assets/diagrams/ch24/a270-10-diagnosis-by-enforcement-scope.png)

图：warning、limit、snooze、多接口和 UID 例外分别验证；没有命令输出时，规则是否在要另找依据。

## 11. 排查时的判断顺序

遇到「移动数据变慢」这类反馈，我们按这个顺序定位：

1. 先确认设备是否为 Android TV。TV 的 Data Saver 可能直接限制速率；手机套餐配额对应连接被拒绝或移动数据被停用。
2. 检查当前网络是否计量，以及应用处于前台、后台还是允许名单。
3. 在 `dumpsys netpolicy` 中确认匹配模板、周期、`warning`、`limit` 和 `snooze`。
4. 强制刷新 `netstats`，比较模板总量、接口总量和 UID 总量，记录 VPN、共享网络与订阅切换。
5. 在有权限的调试构建上检查 `NetworkManagementService`、`netd` 和 `xt_quota2` 命名计数器，确认余量规则是否安装到预期接口。
6. 运营商账单与系统统计不一致时，分别检查运营商按什么规则计费、统计的时间区间、零费流量、共享套餐和漫游；Android 统计值替代不了运营商结算值。

## 全文小结

手机上的移动数据机制可以概括为：BPF 负责计数和 UID 规则判定，`NetworkStatsService` 保存可查询的历史，`NetworkPolicyManagerService` 用周期策略计算余量，`netd` 与 `xt_quota2` 执行接口总量限制，Telephony 处理移动数据策略开关。我们把这几层分开，才能判断现象来自统计延迟、提醒、访问控制，还是套餐强制上限。Android TV 的 Data Saver 速率限制需要单独判断。
