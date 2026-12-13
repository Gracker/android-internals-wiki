---
title: Android 17 AVF 架构与 pKVM 隔离性能边界
chapter: '1.26'
section: '1.26'
status: finalized
applicable_versions: Android 13 (API 33) - Android 17 (API 37)
tags:
- avf
- virtualization
- pkvm
- crosvm
- microdroid
- vm-lifecycle
- isolation-overhead
related_chapters:
- '1.1'
- '1.9'
- '4.1'
last_verified: '2026-12-08'
last_source_verified_at: '2026-12-08'
last_idle_audit_at: '2026-12-08T22:41:30+08:00'
last_verified_against: AOSP android-17.0.0_r1 + kernel android17-6.18-2026-06_r6
verification_scope_note: 固定版本源码与官方文档核验；未执行实机性能、安全攻击或厂商集成测试。
confidence: high
sources:
- type: official
  path: source.android.com/docs/core/virtualization
- type: official
  path: source.android.com/docs/core/virtualization/architecture
- type: official
  path: source.android.com/docs/core/virtualization/virtualization-service
- type: official
  path: source.android.com/docs/core/virtualization/microdroid
- type: official
  path: source.android.com/docs/core/virtualization/security
- type: official
  path: source.android.com/docs/core/virtualization/usecases
- type: aosp
  path: packages/modules/Virtualization/android/virtualizationservice/src/main.rs
- type: aosp
  path: packages/modules/Virtualization/android/virtmgr/src/main.rs
- type: aosp
  path: packages/modules/Virtualization/libs/framework-virtualization/src/android/system/virtualmachine/
- type: aosp
  path: packages/modules/Virtualization/libs/framework-virtualization/README.md
- type: aosp
  path: packages/modules/Virtualization/tests/libs/device/src/java/com/android/microdroid/test/device/MicrodroidDeviceTestBase.java
- type: aosp
  path: packages/modules/Virtualization/tests/benchmark/
- type: aosp
  path: external/crosvm/
- type: kernel
  path: arch/arm64/kvm/hyp/nvhe/mem_protect.c (android17-6.18-2026-06_r6)
- type: kernel
  path: arch/arm64/include/asm/kvm_pkvm.h (android17-6.18-2026-06_r6)
---

# Android 17 AVF 架构与 pKVM 隔离性能边界

Android Virtualization Framework（Android 虚拟化框架，AVF）从 Android 13 开始提供受保护虚拟机能力。它面向敏感工作负载：这类负载要抵御的威胁，是宿主（host）Android 被攻破。宿主照样创建、调度和终止虚拟机，但读不到 protected VM（受保护虚拟机，pVM）的私有内存，也无法悄悄替换通过验证的 Microdroid 和其中运行的载荷（payload）。

> 源码基线：AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

“运行在虚拟机里会慢多少”这个问题，我们要放到具体设备上才能回答。AVF 的成本分散在 vCPU（虚拟 CPU）调度、VM exit（执行从客户机退出到虚拟机监控器或宿主）、共享内存窗口、virtio 虚拟 I/O、验证启动和 payload 行为里；要做可复现的测量，得先把这套组件关系，以及宿主和 pVM 之间的隔离关系弄清楚。

版本与接入权限要分开看。AVF 从 Android 13 开始就有，本文使用的 `android.system.virtualmachine` Java API 则从 Android 14（API 34）才引入，仍标为 `@SystemApi`：创建和运行 VM 需要受限的 `android.permission.MANAGE_VIRTUAL_MACHINE` 权限，普通第三方应用按公共 SDK 的方式用不了它。设备还必须提供 AVF；拿到 `VirtualMachineManager` 之后，我们先用 `getCapabilities()` 分别查 protected 与 non-protected VM 的支持情况，两种模式各自是否可用，以查询结果为准。

## 一、AVF 的组件构成

### 1.1 宿主侧有两个服务层次

我们从宿主侧看起。读 AVF 文档时，`VirtualizationService` 很容易和 `system_server` 里的 Java 服务混为一谈，实际的实现是多个独立进程：宿主应用先经 `framework-virtualization` Java 库连到 `virtmgr`，`virtmgr` 再为每台运行中的 VM 拉起一个 crosvm 子进程。另有一个全局的 `VirtualizationServiceInternal`（全局 Rust lazy Binder 服务）负责 CID 和用户空间资源管理。再往下，crosvm 经宿主 KVM 接口创建并运行 VM，受保护内存的访问由 EL2 上的 pKVM 约束。

```text
Host app / system component
  → framework-virtualization Java library
      → spawn virtmgr child + RpcBinder over Unix-domain socket
          ├─ Binder → VirtualizationServiceInternal
          │             全局 CID / 资源管理
          └─ spawn → 每台运行 VM 对应一个 crosvm
                        → /dev/kvm ioctl / 宿主 KVM
                            → pKVM at EL2
                                → pvmfw / guest OS / payload
```

沿这条链路读源码会更清楚。`libs/framework-virtualization/.../VirtualizationService.java` 写得很直接：这个类代表一个正在运行、承载 AIDL 服务的 `virtmgr` 实例；`nativeSpawn()` 创建子进程之后，宿主客户端与 `virtmgr` 之间靠 Unix 域套接字（一种本机进程间通信通道）上的 RpcBinder 通信。

对照来看，`android/virtualizationservice/src/main.rs` 注册的则是全局的 `android.system.virtualizationservice` lazy Binder 服务——lazy 指有请求时按需启动，它管虚拟机上下文 ID（CID）、全局资源、统计和维护。这个服务独立成进程，和每个客户端拉起的 `virtmgr` 是两个进程，也位于 `system_server` 之外。

到了 VM 这一层，每个 crosvm 进程只运行一台 VM，一个 `virtmgr` 可以同时管理多台 crosvm 子进程。crosvm 则通过 `/dev/kvm` 的系统、VM、vCPU 和设备 ioctl（用户态控制内核设备的系统调用）创建并运行虚拟机。

<!-- gracker-diagram: ch01-26-avf-process-boundaries -->
![AVF 用户空间管理与受保护执行的不同层次](../../assets/diagrams/ch01/ch01-26-avf-process-boundaries.png)

图：Java 包装层启动 virtmgr 并通过 UDS 上的 RpcBinder 通信；virtmgr 管理每台运行 VM 的 crosvm，并向全局 Rust 服务申请 CID 等资源。真正的 VM 执行经 crosvm 的 KVM ioctl 进入宿主 KVM 与 EL2。

### 1.2 pKVM、crosvm 与 Microdroid 的分工

| 组件 | 所在位置 | 主要职责 | 不负责什么 |
|---|---|---|---|
| pKVM | ARM64 的虚拟机监控器异常级别 EL2，来自 Android Common Kernel（ACK）的 KVM | 宿主 / 客户机 Stage-2 二阶段地址转换权限、页面所有权、vCPU 切换和 pVM 保护 | VM 配置、磁盘组装、payload 生命周期 |
| crosvm | 宿主用户空间 Rust 进程 | 虚拟机监控器（VMM）、KVM ioctl、vCPU 线程、virtio 设备、VM 内存布局 | 判定 APK / payload 的业务可信性 |
| `virtmgr` | 宿主用户空间 Rust 进程 | AIDL 生命周期、镜像 / 文件描述符（FD）准备、启动和监控 crosvm | 在 `system_server` 中常驻 |
| pvmfw | pVM 首段固件 | 验证初始镜像、维护实例身份、派生每台 VM 的机密 | 提供 Android framework API |
| Microdroid | 客户机 OS | 验证启动、SELinux、Bionic、原生 payload、Binder RPC | 完整 Android UI 和应用框架 |

表里的 Microdroid 是 AVF 提供的一种轻量客户机 OS，也是 AVF 支持的客户机形态之一：API 37 还允许自定义 VM 配置；在支持该功能的部分设备上，Android 的 Linux 开发环境也是基于 AVF 的 non-protected VM（非受保护虚拟机）用例。

## 二、Microdroid 的能力范围

要把一块负载搬进 pVM，我们得先知道 Microdroid 能给它什么。payload 通常是 APK 内嵌的原生共享库，由 Microdroid payload launcher（载荷启动器）执行。Microdroid 为原生 payload 配齐了 Android 基础设施：Bionic C 库、验证启动（Verified Boot）、SELinux、APEX 系统组件包、日志 / 崩溃调试能力，以及基于 vsock（宿主与客户机通信的虚拟套接字）的 Binder RPC。它明确不提供：

- `system_server` 和 Zygote；
- 图形/UI；
- HAL；
- `android.*` Java framework API。

启用 ART APEX 后可以用上 `java.*` 核心 API，但离常规 Android 应用运行环境还有距离。

按这个能力表来读，下面几条推断都站不住：

- Microdroid 默认含完整 ART、SystemServer 和 Service Manager 服务集；
- protected 模式的 Microdroid 可以直接使用 virtio-gpu 或 NPU 硬件抽象层（HAL）加速通用 AI 推理；
- 它能直接承载完整工作资料、Launcher 或 SystemUI。

所以需要 UI、GPU 或设备直通的自定义 VM，我们按具体客户机、crosvm 构建选项和产品安全策略单独评估，Microdroid 的能力表在这里只能当参考。

## 三、pKVM 如何阻止宿主读取 pVM 内存

### 3.1 宿主也受 Stage-2 约束

我们先看宿主这一侧，弄清楚宿主内核还有哪条路能碰到 pVM 的物理页。传统 KVM 通常不拿 Stage-2 限制宿主，宿主内核因此可以访问承载客户机内存的物理页；pKVM 把 Stage-2 也套在了宿主身上：

- 宿主 Stage-2 使用恒等映射（identity mapping），即映射前后地址不变，主要负责访问控制；
- 客户机仍有自己的 Stage-2，把客户机中间物理地址（IPA）映射到真实物理地址；
- EL2 维护页面所有者，并决定宿主、某台 pVM、虚拟机监控器或设备能否映射该页。

这套机制从开机就排好了序。Android 启动之初，除虚拟机监控器保留区外的内存都归宿主所有；创建 pVM 时，宿主把页面 donate（捐赠）给客户机，EL2 随即从宿主 Stage-2 里撤销这些页的访问权限。crosvm 进程手里仍留着建立 KVM memslot（客户机内存槽）用的虚拟地址区间和内存记账关系，但这些地址对应的物理页，已经落在宿主 Stage-2 的可访问映射之外。所以宿主 CPU 即使保留这段用户空间地址，也会受到宿主 Stage-2 的访问限制。

CPU 这一侧有 Stage-2 管着，设备的直接内存访问（DMA）还需要单独保护：CPU 页表中撤销映射拦不住设备读取物理页，pKVM 必须配合 IOMMU（I/O 内存管理单元）及厂商实现，约束宿主控制下的 DMA 设备，设备复位这类操作同样要过这些权限检查。评估产品隔离保证时，我们要同时核对 CPU 与 DMA 两条访问路径。

回到源码，当前内核把宿主 Stage-2 标记为 `KVM_PGTABLE_S2_IDMAP`，并在 `host_stage2_set_owner_locked()` 中按所有者 ID 建立宿主映射或记录其他所有者。保护作用来自 EL2 管理的权限，用户空间给 `shared_buf` 起的名字在这里无关紧要。

<!-- gracker-diagram: ch01-26-stage2-private-memory -->
![pKVM 同时约束 host 与 guest 的内存访问](../../assets/diagrams/ch01/ch01-26-stage2-private-memory.png)

图：pKVM 把 host 也放在 Stage-2 权限约束之下。页面捐给 pVM 后，host 的访问权限被撤销；guest 通过自己的 IPA→PA 映射访问私有内存。保留 crosvm 虚拟地址区间并不授予 host 读取权限。

### 3.2 `donate`、`share`、`unshare`、`relinquish` 四类动作

| 动作 | 所有权 | 宿主是否可访问 | 常见用途 |
|---|---|---|---|
| `donate` | 宿主 → pVM | 否 | 客户机私有 RAM |
| `share` | 所有者不变 | 是，按授权范围 | virtio 共享窗口、宿主 / 客户机通信 |
| `unshare` | 所有者不变 | 取消宿主映射 | 结束临时共享 |
| `relinquish` | pVM → 宿主 | 是，重新归宿主 | 内存 balloon 或长期运行的 VM 归还不用的页 |

表里的 `relinquish` 对应客户机归还私有页，这时内核路径分三步走：先撤销客户机 Stage-2 映射，再处理页面内容，最后把所有者改回宿主。内容处理有两种可能：默认调用 `hyp_poison_page()`；调用若显式带有 `KVM_FUNC_MEM_RELINQUISH_NO_POISON`，则改走 `hyp_flush_page()` 做缓存维护，页面内容原样保留，所以“所有 `relinquish` 调用都先清零”是一刀切的误读。核心顺序如下：

```c
/* Zap the guest stage2 pte and return ownership to the host */
WARN_ON(kvm_pgtable_stage2_unmap(&vm->pgt, ipa, PAGE_SIZE));

if (!(flags & KVM_FUNC_MEM_RELINQUISH_NO_POISON))
    hyp_poison_page(phys, PAGE_SIZE);
else
    hyp_flush_page(phys, PAGE_SIZE);

ret = __host_stage2_set_owner_locked(
        phys, PAGE_SIZE, PKVM_ID_HOST, 0,
        HOST_SET_PSCI_MEM_PROTECT);
```

页面回收伴随权限变更和内容处理，所以配置给 VM 的内存也可以在 VM 销毁前归还：pKVM 提供 `relinquish` hypercall（客户机通过它请求虚拟机监控器执行操作），virtio balloon（由客户机配合归还内存的虚拟设备）可以借此回收长期运行 VM 中闲置的页。

### 3.3 共享窗口为什么影响 I/O

算 pVM 的 I/O 成本，我们先看数据走哪条路。virtio 的常规设计假设宿主设备后端能顺着 virtqueue（virtio 队列）描述符访问客户机 buffer，pVM 的私有页恰好打破了这个假设；而且共享按页进行，每次请求都临时 `share` 一个小 buffer 的话，同页里无关的数据也可能一并暴露。

于是 AVF 的受保护客户机为 virtqueue 和数据 buffer 预留固定共享内存窗口，数据在私有页与共享窗口之间靠 bounce copy（中转复制）来回。性能影响包括：

- 小型内存映射 I/O（MMIO）控制访问，可能触发客户机 → EL2 → 宿主 VMM → 客户机的往返；
- 大数据通常走共享 virtqueue，不需要每个字节都触发 VM exit；
- bounce copy、缓存维护和唤醒次数会影响吞吐与尾延迟；
- buffer 大小、批量深度和 I/O 模式不同，结果会相差很大。

成本由这些因素共同决定，所以 virtio 块设备（virtio-blk）、vsock 和 Binder RPC 写不出统一固定的微秒数。

<!-- gracker-diagram: ch01-26-shared-io-window -->
![受保护客户机通过共享窗口进行 virtio I/O](../../assets/diagrams/ch01/ch01-26-shared-io-window.png)

图：host 设备后端读不到 pVM 私有页，常规 virtio 数据因此通过明确共享的窗口交换，guest 在私有数据与窗口之间中转复制。控制通知、队列深度和后端处理共同决定成本，按每字节一次 VM exit 估计会失真。

## 四、内存占用与宿主内存压力

### 4.1 客户机 RAM 记在 crosvm 名下

查一台 pVM 的内存账，我们先从宿主侧看：crosvm 通过 `mmap`（内存映射）分配 VM 物理内存，再用 `KVM_SET_USER_MEMORY_REGION` 建立 memslot。Android 官方架构文档指出，这部分内存记在管理该 VM 的 crosvm 进程名下；宿主内存吃紧时，crosvm 可以被终止，整台 VM 也随之停止。

对于已经捐赠给 pVM 的私有页，宿主既换不出去，也做不了 KSM（合并相同内存页），把它们当普通匿名页读取同样行不通。这些页回到宿主，靠的是客户机通过 `relinquish` 或 balloon 归还，或者 VM 停止时由虚拟机监控器清理并归还剩余页面。

有了这些归还路径，我们再来校正两句常见的说法。“128 MiB 配置永久硬占 128 MiB，直到销毁”说得太满，客户机归还的页会回到宿主；“宿主的低内存终止守护进程（lmkd）能直接回收客户机内某几页”也不对，宿主管理内存压力的单元通常是 crosvm 或整台 VM，页级别的细回收要靠客户机主动配合。

### 4.2 最小启动内存要靠运行时探测

给一台 Microdroid 定最低内存，要先把变量列全。它的最低可启动内存受下列因素影响：

- protected 或 non-protected 模式；
- 调试级别（debug level）；
- 启用的 APEX、ART 和 payload；
- vCPU 数、内核和厂商模块；
- 大页（huge page）可用性；
- 客户机页缓存（page cache）与运行时峰值。

变量这么多，AOSP 的 `MicrodroidBenchmarks.canBootMicrodroidWithMemory()` 的做法是在 16～512 MiB 区间做二分尝试，只有 payload 成功启动才记录结果。源码自己选择了运行时探测，等于说明“内核 8 MiB + ART 24 MiB + 设备 4 MiB”这类静态加法给不出产品容量结论。

### 4.3 AOSP 的内存测量方式

基准测试同时采集三组数据：

1. 客户机 `/proc/meminfo`：`MemTotal`、`MemAvailable`、`Cached`、`Slab`；
2. 宿主 `/proc/<crosvm-pid>/smaps`：区分 `crosvm_guest` 映射与 VMM 自身的 RSS（驻留内存）和 PSS（按共享比例分摊后的内存）；
3. KVM 调试统计（设备支持时）：如 `protected shared` / `hyp` 相关内存，其中 hyp 指虚拟机监控器层。

三组数各按各的方式统计，我们因此把它们分开报告：客户机配置量、客户机工作集、crosvm 在宿主侧的 PSS、pKVM / KVM 额外开销，以及回收前后的变化。直接相加出来的“AVF 总内存”没有意义。

## 五、CPU 调度与 VM exit

### 5.1 vCPU 是宿主调度器管理的线程

要追一台 VM 的 CPU 去向，我们的起点是：每个 vCPU 对应 crosvm 中的一个 POSIX 线程。线程调用 `KVM_RUN` 后进入客户机；一旦出现需要 VMM 处理的 I/O、vCPU 停机（halt）或其他退出原因，`KVM_RUN` 就返回宿主用户空间。

宿主 Linux 调度器照样可以抢占 vCPU 线程，客户机的执行时间都记在这条线程上。线程一侧可以用常规 QoS（服务质量）机制设置 CPU affinity（亲和性）、cpuset（可运行的 CPU 集合）、uclamp（调度器利用率上下界）和调度策略——客户机想拿到物理 CPU，只有经过宿主调度器这一条路。

所以在 VM 里看到的慢任务，至少可能来自三层：

1. 客户机内的线程还没被客户机调度器选中；
2. 对应 vCPU 线程在宿主上已 runnable（已就绪），CPU 还没轮到它；
3. vCPU 因 MMIO、virtio 或中断等事件退出，在 crosvm 或宿主内核等待。

后两层在客户机内部的 Perfetto 里长得一样，要把客户机时间线与宿主的 crosvm / vCPU 线程调度对齐才能区分开。

<!-- gracker-diagram: ch01-26-vcpu-scheduling -->
![客户机任务与宿主 vCPU 调度是两层等待](../../assets/diagrams/ch01/ch01-26-vcpu-scheduling.png)

图：Guest 调度器挑选任务，但真正执行还要让对应 crosvm vCPU 线程在 host 获得 CPU。需要用户空间处理的退出会进入 VMM；因此要同时检查 Guest 排队、host runnable 等待和退出后的处理时间。

### 5.2 I/O 与 VM exit 的对应关系

virtio 用 MMIO 完成设备控制与通知，数据面主要通过共享 virtqueue 传输。一次高层文件读写可能拆成多个队列请求，也可能批量消费多个描述符；eventfd / epoll 事件通知、中断合并（interrupt coalescing）和队列深度，都会改变 VM exit 与唤醒次数。

所以准确的优化目标通常是：

- 每单位业务数据产生多少次通知和唤醒；
- vCPU 线程退出后在宿主停留多久；
- crosvm 设备处理是否受 CPU、I/O 或锁限制；
- 客户机提交深度能否覆盖宿主处理延迟。

离开设备型号、CPU 频点、负载、virtqueue 配置和统计分布，`VM exit = 5–10 μs` 或“比系统调用（syscall）慢 3–10 倍”都算不上平台结论。

## 六、vsock 与 Binder RPC 的边界

### 6.1 vsock 是宿主与 pVM 的基础通信通道

两端要用 vsock 通信，先得有 CID：`VirtualizationServiceInternal` 会为运行中的 VM 分配 CID。CID 在 VM 存活期间唯一；VM 结束、相关 `IVirtualMachine` 引用释放之后，数值可以复用。端口则由客户机服务自行选择。

Java `VirtualMachine.connectVsock(port)` 返回一个新的 `ParcelFileDescriptor`。这只是字节流通信入口，消息分帧（framing，即如何划分消息边界）、超时、下游压力控制和关闭都要调用方自己负责。一次 `write()` 也未必对应对端的一次 `read()`。

### 6.2 Binder RPC 运行在预连接的 vsock 上

Microdroid 支持基于 vsock 的 Binder RPC。`connectToVsockServer()` 的代码关系可以概括为：

```text
connectToVsockServer(port)
    = connectVsock(port)
    + binderFromPreconnectedClient(connectionProvider)
```

这条链路使用 Binder RPC 协议和 Binder 对象模型，但传输并不依赖宿主与客户机共享同一个 `/dev/binder` 驱动实例；客户机私有内存也不会因为传递了 Binder 对象而自动对宿主可见。

对 payload API，Binder RPC 适合控制命令和结构化小消息；大数据应评估流式 vsock、文件交换或专用共享机制。选择依据包括复制次数、批量大小、失败恢复和数据敏感性，未经测量的固定延迟表在这里派不上用场。

### 6.3 AOSP 的测量方式

`MicrodroidBenchmarks` 分别测量：

- `testRpcBinderLatency()`：预热 10 次，随后执行 10,000 次小 RPC；
- `testVsockLatency()`：独立的 echo / reverse（回显 / 反转）协议，同样在预热后循环测量；
- `testVsockTransferFromHostToVM()`：48 MiB 连续发送，报告吞吐；
- `testVirtioBlkSeqReadRate()` / `RandReadRate()`：区分顺序与随机读，并丢弃首次受宿主页缓存冷启动影响的样本。

这些测试也有环境前提：virtio-blk 读取基准仅在可调试的系统构建（debuggable build）上运行，与 VM 自身的 `NONE` / `FULL` 调试级别是两个条件。这些用例没有把某一台实验设备的结果固化成平台常量。复用时我们保留原始样本，报告 P50 / P90 / P99 分位数，并记录 protected 模式、调试级别、内存、vCPU 数量与拓扑、huge page、uclamp、温度和 CPU 频点。

## 七、VM 生命周期语义

### 7.1 `run()` 返回与 payload 就绪

给 VM 启动计时之前，我们先要弄清 `VirtualMachine.run()` 返回那一刻发生了什么：这时 VM 可能尚未开始执行，OS 也可能尚未启动。所以宿主应在调用 `run()` 前注册 `VirtualMachineCallback`，通过回调观察 payload 状态。计时节点要区分来源：

- API 调用开始：由调用方记录时间；
- `onPayloadStarted()`：payload 已开始执行；
- `onPayloadReady()`：payload 已报告服务就绪。

vCPU 开始、引导加载程序 / pvmfw 完成、客户机内核运行 `/init` 这几个节点没有对应的上述 Java 回调，AOSP 的 `MicrodroidDeviceTestBase` 在 `FULL` 调试输出中改用日志估计：用首条输出估计 vCPU 起点，用 `Starting payload...` 估计 pvmfw 结束 / 内核起点，用 `Run /init as init process` 标记内核到用户空间的转换；non-protected 模式没有 pvmfw 日志时，内核起点回退到估计的 vCPU 起点。这些都是宿主接收日志时的观测值。

AOSP 启动基准测试将总时长分成 `VM_START`、`BOOTLOADER`、`KERNEL` 和 `USERSPACE`。分段依赖这些日志标记，精度也就到日志这一级；调试配置本身也会改变启动路径，因此总时长与分段测试要分别标注配置。

### 7.2 `stop()` 的强制停止语义

API 文档把 `VirtualMachine.stop()` 比作拔电源：客户机软件收不到正常关机通知，加密存储写入可能未持久化。需要正常关机（graceful shutdown）时，应通过 payload 的 Binder / vsock 协议请求退出，并等待 `onPayloadFinished()`。

“正常销毁 100–500 ms，强杀 50–200 ms”这类数字没有平台保证，我们分别测量：

- payload 收到退出请求到 `onPayloadFinished()`；
- `stop()` 调用到 `onStopped()`；
- crosvm 退出后 RSS、KVM 和 pKVM 页面完成归还的时间。

<!-- gracker-diagram: ch01-26-vm-start-stop-contracts -->
![VM 启动返回、payload 就绪与两种停止语义](../../assets/diagrams/ch01/ch01-26-vm-start-stop-contracts.png)

图：run 返回只代表启动请求已提交，payload 是否就绪由回调或业务握手确认。正常退出应通过 payload 协议请求并等待结束；stop 则是强制停止，它的返回说明不了客户机是否已经完成存储刷写。

### 7.3 引用生命周期会影响 VM 存活

`IVirtualMachine` Binder 对象跟踪 VM 所有权。强引用全部消失后，`VirtualizationService` 会关闭 VM；启动它的客户端若被低内存终止机制（LMK）结束，VM 也会随引用消失而停止，避免孤儿资源长期占用。

### 7.4 并发 VM 的数量上限

至于一台设备能并发跑几台 VM，流传的“Arm 最多 16 台”站不住：`VirtualMachine.run()` 的注释写明，并发运行数量除可用内存外没有 Java API 固定限制。当前 6.18 内核定义 `KVM_MAX_PVMS = 255`，这是内核对象的上限，离“设备可承载 255 台 VM”的性能承诺还差一层；实际容量我们要按下面的条件另算。

产品上限还受以下条件约束：

- 每台 VM 的客户机 RAM、crosvm PSS 和共享内存；
- vCPU 总数与调度容量；
- CID、文件描述符（FD）、进程和 SELinux 策略；
- pKVM 固件、IOMMU 和可分配设备资源；
- 前后台管理策略。

AOSP 基准测试里有同时创建 8 台 VM 的测试路径，说明“每个应用默认只能运行 1 台”的概括站不住脚。该路径仅在支持 updatable VM（可更新虚拟机）、且 8 台 VM 的配置总内存不超过当时可用内存一半时执行。这条测试路径针对特定条件下的并发使用，一台产品设备该以几台为目标，仍需按上述资源和策略条件评估。

## 八、protected 与 non-protected 模式的选择

选模式之前，先对照两种 VM 在几个维度上的差异：

| 维度 | protected VM | non-protected VM |
|---|---|---|
| 宿主是否可映射客户机私有内存 | 不可，除非客户机显式共享 | VMM 保留访问能力 |
| 主要目标 | 宿主被攻破时仍保护客户机机密性和完整性 | 常规虚拟化与开发环境 |
| 启动链 | pvmfw/受保护启动与实例身份参与 | 不需要同等 pVM 保护链 |
| I/O 数据路径 | virtio 固定共享窗口与中转复制更重要 | 可使用常规 KVM / VMM 客户机内存路径 |
| 可用性 | 宿主仍能停止、饿死或拒绝服务 | 宿主同样控制资源 |
| 远程证明 | 依赖设备和 AVF 能力，可用于 pVM | 不提供同等级 pVM 证明 |

pKVM 保障机密性和完整性，但客户机相对宿主的可用性不在承诺范围：宿主调度器可以压缩甚至暂停 vCPU 时间，宿主也可以直接终止 crosvm。做安全设计时，我们要把“数据受保护”与“服务持续可用”当成两件事来写。

这些隔离保证还依赖设备的受信启动链和厂商安全集成。引导加载程序解锁后，设备所有者可以重刷包含 pKVM 的分区，该设备上的 pKVM 也就不再能充当可信隔离根；远程验证方应检查设备证明中的启动时验证状态。生产环境也应使用不可调试的 VM（`NONE`）；`FULL` 调试配置用于日志、adb 和崩溃诊断，它的观测能力和生产安全配置要分开看。

TrustZone 的位置同样还在：可信执行环境（TEE）继续承载 KeyMint、Gatekeeper 等依赖安全世界（secure world）的设备能力，pVM 则提供更丰富、可动态创建的隔离执行环境。两者的信任根、设备访问和攻击面各不相同，固定的强弱排序或世界切换微秒数在这里说明不了问题。

## 九、性能验证清单

### 9.1 固定实验条件

我们至少要记录以下配置：

- 系统构建指纹（build fingerprint）、AOSP / GKI（通用内核镜像）/ 厂商内核版本；
- `protected` / `non-protected`；
- Microdroid 或自定义客户机；
- 调试级别 `NONE` / `FULL`；
- vCPU 拓扑、客户机内存、huge page；
- payload / APEX 集合与存储镜像；
- 宿主温度、频点、充电状态和前后台负载。

### 9.2 启动

1. 以 `run()` 调用时刻为起点；
2. 以 `onPayloadStarted()` 或业务自定义就绪事件为终点，两者分开报告；
3. `FULL` 调试级别下再采集 vCPU、引导加载程序、内核、用户空间分段；
4. 至少区分首次实例创建、已有实例重启和页缓存冷热；
5. 报告分布，不只报平均值。

### 9.3 CPU 与 I/O

1. 客户机 Perfetto 观察 payload、客户机调度器和客户机 I/O；
2. 宿主 Perfetto 观察 crosvm、vCPU 线程、`sched` 调度事件和块 I/O；
3. 统计每单位请求的 VM exit / 通知次数；
4. 顺序 / 随机、吞吐 / 延迟、小消息 / 大流量分别测试；
5. 检查宿主页缓存、CPU affinity 和 uclamp 是否改变结论。

### 9.4 内存与回收

1. 记录配置内存与客户机 `MemAvailable`；
2. 从 crosvm `smaps` 分开 VMM PSS 和 `crosvm_guest` 映射；
3. 设备允许时，记录 KVM 调试统计中的 `protected shared` / `hyp` 相关内存；
4. 对 balloon / trim（主动回收）前后使用相同工作集；
5. 模拟宿主内存压力，确认 crosvm 被终止后的 VM 停止和客户端恢复策略。

### 9.5 通信与停止

1. Binder RPC 与原始 vsock 使用相同 payload 逻辑和消息大小；
2. 明确预热次数、迭代数、连接复用与序列化格式；
3. 单独测量连接建立、单次 RPC、稳态（steady-state）吞吐和尾延迟；
4. 分开测量 payload 正常退出与 `stop()` 强制终止；
5. 对敏感数据验证它只进入预期共享区或加密存储。

## 十、源码锚点

- Android 17 / API 37：AOSP `android-17.0.0_r1`
  - `packages/modules/Virtualization/android/virtualizationservice/src/main.rs`
  - `packages/modules/Virtualization/android/virtmgr/src/main.rs`
  - `packages/modules/Virtualization/android/virtmgr/src/virtualmachine.rs`
  - `packages/modules/Virtualization/libs/framework-virtualization/src/android/system/virtualmachine/VirtualizationService.java`
  - `.../VirtualMachineManager.java`、`VirtualMachine.java`、`VirtualMachineConfig.java`、`VirtualMachineCallback.java`
  - [Java API 的版本、权限与设备支持范围](https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/libs/framework-virtualization/README.md)
  - `packages/modules/Virtualization/tests/benchmark/src/java/com/android/microdroid/benchmark/MicrodroidBenchmarks.java`
  - [启动分段日志与计时实现](https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/tests/libs/device/src/java/com/android/microdroid/test/device/MicrodroidDeviceTestBase.java)
  - `external/crosvm/`
- 内核 `android17-6.18-2026-06_r6`
  - `arch/arm64/kvm/hyp/nvhe/mem_protect.c`
  - `arch/arm64/include/asm/kvm_pkvm.h`
- 官方架构说明
  - [AVF overview](https://source.android.com/docs/core/virtualization)
  - [AVF architecture](https://source.android.com/docs/core/virtualization/architecture)
  - [VirtualizationService](https://source.android.com/docs/core/virtualization/virtualization-service)
  - [Microdroid](https://source.android.com/docs/core/virtualization/microdroid)
  - [AVF security](https://source.android.com/docs/core/virtualization/security)
  - [AVF use cases](https://source.android.com/docs/core/virtualization/usecases)

从 Android 13 到 Android 17，AVF 的 API 与客户机能力持续增加。性能结论始终要绑定设备、内核、客户机、调试级别和具体负载；缺了这些条件的固定启动时间、微秒延迟或百分比开销，只能算个例，成不了平台事实。
