---
title: 跨进程内存共享与端侧推理预算
chapter: '4.10'
status: finalized
applicable_versions: Android 14 (API 34) - Android 17 (API 37)
last_verified: '2026-12-17'
last_verified_against: AOSP android-17.0.0_r1
last_source_verified_at: '2026-12-17T10:23:41+08:00'
last_deep_review_at: '2026-12-17T08:43:18+08:00'
last_idle_audit_at: '2026-11-01T14:38:13+08:00'
last_body_apply_at: '2026-12-17T07:22:37+08:00'
last_review_finalize_at: '2026-12-17T10:24:09+08:00'
confidence: high
sources:
- type: aosp
  path: frameworks/native/libs/nativewindow/include/android/hardware_buffer.h
- type: aosp
  path: frameworks/base/core/java/android/hardware/HardwareBuffer.java
- type: aosp
  path: frameworks/base/core/java/android/os/SharedMemory.java
- type: aosp
  path: frameworks/base/core/java/android/database/CursorWindow.java
- type: aosp
  path: frameworks/base/libs/androidfw/CursorWindow.cpp
- type: aosp
  path: kernel/common/Documentation/admin-guide/cgroup-v2.rst @ android17-6.18-2026-06_r6
- type: aosp
  path: frameworks/base/core/java/android/app/appfunctions/AppFunctionService.java
- type: aosp
  path: frameworks/base/core/java/android/app/appfunctions/AppFunctionManager.java
- type: aosp
  path: frameworks/base/services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerServiceImpl.java
- type: aosp
  path: frameworks/base/services/appfunctions/java/com/android/server/appfunctions/ServiceHelperImpl.java
- type: official
  path: https://developer.android.com/reference/android/app/appfunctions/AppFunctionService
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/MemoryLimiter.java
- type: aosp
  path: frameworks/native/libs/binder/ProcessState.cpp (Binder 接收映射)
- type: aosp
  path: frameworks/base/services/core/jni/com_android_server_am_MemoryLimiter.cpp
- type: aosp
  path: system/sepolicy/ — SELinux 隔离进程策略
- type: article
  path: https://juejin.cn/post/7675633667490267179
- type: article
  path: https://juejin.cn/post/7701979838148722724
- type: aosp
  path: frameworks/base/core/java/android/os/IBinder.java
- type: aosp
  path: frameworks/base/core/java/android/os/TransactionTooLargeException.java
- type: aosp
  path: kernel/common/drivers/android/Makefile; binder.c; binder_alloc.c @ android17-6.18-2026-06_r6
- type: aosp
  path: kernel/common/arch/arm64/configs/gki_defconfig @ android17-6.18-2026-06_r6
- type: aosp
  path: kernel/common/drivers/android/binder_pick.c; binderfs.c @ android17-6.18-2026-06_r6
- type: aosp
  path: kernel/common/drivers/android/binder/Makefile; rust_binder_main.rs; transaction.rs; thread.rs; process.rs; page_range.rs @ android17-6.18-2026-06_r6
- type: aosp
  path: kernel/common/kernel/params.c @ android17-6.18-2026-06_r6
- type: aosp
  path: kernel/common/Documentation/filesystems/proc.rst @ android17-6.18-2026-06_r6
- type: official
  path: https://source.android.com/docs/core/architecture/kernel/android-common
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/psc/OomAdjusterImpl.java
- type: aosp
  path: frameworks/base/core/java/android/app/appfunctions/GenericDocumentWrapper.java
- type: aosp
  path: frameworks/native/libs/binder/Parcel.cpp
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: aosp
  path: frameworks/base/core/java/android/app/Activity.java
- type: article
  path: https://juejin.cn/post/7712693734223675419
- type: aosp
  path: kernel/common/fs/proc/task_mmu.c; internal.h @ android17-6.18-2026-06_r6
- type: aosp
  path: kernel/common/mm/filemap.c @ android17-6.18-2026-06_r6
- type: aosp
  path: frameworks/base/core/java/android/os/Debug.java
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java
- type: aosp
  path: frameworks/base/core/jni/android_os_Debug.cpp
- type: aosp
  path: system/memory/libmeminfo/include/meminfo/androidprocheaps.h
- type: official
  path: https://developer.android.com/reference/android/os/Debug.MemoryInfo#getTotalPss()
- type: aosp
  path: frameworks/base/core/java/android/app/appfunctions/AppFunctionUriGrant.java
- type: aosp
  path: frameworks/base/core/java/android/app/appfunctions/ExecuteAppFunctionResponse.java
- type: aosp
  path: frameworks/base/core/java/android/content/Intent.java
- type: official
  path: https://developer.android.com/reference/android/app/appfunctions/AppFunctionUriGrant
- type: official
  path: https://developer.android.com/reference/android/app/appfunctions/ExecuteAppFunctionResponse#getUriGrants()
- type: aosp
  path: system/memory/lmkd/lmkd.cpp
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ProcessRecord.java
- type: aosp
  path: frameworks/base/core/jni/android_os_SharedMemory.cpp
- type: aosp
  path: system/core/libcutils/ashmem-dev.cpp
- type: aosp
  path: frameworks/base/core/java/android/content/ContentResolver.java
- type: aosp
  path: frameworks/base/core/java/android/content/ContentProvider.java
- type: aosp
  path: frameworks/base/core/java/android/content/res/AssetFileDescriptor.java
- type: aosp
  path: frameworks/base/core/res/AndroidManifest.xml
- type: aosp
  path: frameworks/base/services/appfunctions/java/com/android/server/appfunctions/CallerValidatorImpl.java
- type: aosp
  path: frameworks/base/services/appfunctions/java/com/android/server/appfunctions/dynamic/DynamicAppFunctionRegistry.java
- type: aosp
  path: frameworks/base/core/java/android/app/appfunctions/AppFunctionMetadata.java
- type: aosp
  path: frameworks/base/core/java/android/app/appfunctions/AppFunctionRegistration.java
- type: official
  path: https://developer.android.com/reference/android/app/appfunctions/AppFunctionManager
- type: official
  path: https://developer.android.com/reference/android/os/IBinder#getSuggestedMaxIpcSizeBytes()
- type: official
  path: https://developer.android.com/reference/android/os/SharedMemory
- type: official
  path: https://developer.android.com/reference/android/database/CursorWindow
tags:
- ai-agent
- memory
- sandbox
- data-reuse
- isolation
- ml-runtime
- sharedmemory
related_chapters:
- '4.2'
- '4.4'
- '4.3'
- '5.5'
- '5.6'
- '18.9'
- '23.2'
- '23.6'
---

# 跨进程内存共享与端侧推理预算

把智能体和推理服务拆进多个进程之后，我们先要弄清：内存算在谁头上、数据怎么跨进程共享。Android 17 / API 37 没有为此新造机制：平台里没有名为“智能体进程”的内核对象，也没有智能体专用的内存命名空间。模型推理、工具调用和跨应用协作，仍由 Android 现有机制管着——应用身份 UID、进程地址空间、Binder、文件描述符 fd、SELinux、cgroup v2、AMS 的进程状态，以及低内存终止守护进程 lmkd。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；内核示例用 `android17-6.18-2026-06_r6`。Android 14–16 可参考通用的进程、映射和 IPC 排查方法；App Functions 要看具体 API 级别，MemoryLimiter 的配置和行为只按上述 Android 17 源码说明。

产品侧如果用了 AICore（`com.google.android.aicore`）、私有推理服务或厂商 NPU 服务，我们先在目标设备上确认包名和服务进程。AOSP `android-17.0.0_r1` 的通用策略只能当参照，这些服务的生命周期、优先级和缓存策略，得按设备逐个确认。

- 进程 RSS/PSS 与 cgroup 内存控制器是两套记账方式。共享页的 cgroup 用量不会按映射者重复计入或按 PSS 分摊；
- 同一普通驻留页可以多次计入 RSS。内核按映射次数分摊这页的 PSS，同一进程也可能分到多份；
- Binder 适合传递控制消息和小数据，大块内容走 fd、共享缓冲区或受控 URI；
- `android:process`、隔离服务（isolated service）和系统推理服务提供的隔离强度不同；
- MemoryLimiter 与 lmkd 仍依据进程状态、设备配置和内存压力工作，没有通用的“正在执行 AI”进程标签；设备配置可以单独豁免默认的沙箱推理服务包。

## 4.10.1 先确定内存属于哪个进程

看到“端侧推理”四个字，我们最先要回答的问题是：模型和上下文放在哪个进程里跑。常见四种部署方式：

| 方式 | UID / 进程 | 内存计入 | 隔离边界 |
| --- | --- | --- | --- |
| 应用进程内推理 | 应用 UID / 主进程 | 主进程的 Java 堆、原生内存、文件映射、dma-buf 等 | 无额外进程隔离 |
| `android:process=":inference"` | 通常仍是应用 UID / 独立进程 | 独立 PID 的各类内存 | 隔离地址空间和进程故障；不构成跨 UID 安全沙箱 |
| `android:isolatedProcess="true"` 服务 | 系统分配的隔离 UID / 独立进程 | 隔离进程 | 权限和数据访问明显收窄，只能通过获准的进程间通信（IPC）与句柄取得数据 |
| 系统或厂商推理服务 | 服务自己的 UID / 进程 | 服务进程及其 cgroup | 由系统映像、SELinux 和服务协议决定 |

### 独立进程的 `oom_score_adj`

进程跑起来之后，AMS 会根据组件状态、绑定关系和前台可感知性等信息，持续计算每个进程的状态和 `oom_score_adj`。分值越高，内存紧张时通常越容易被选中终止。同一应用的主进程和 `:inference` 进程可以拿到不同分值。被前台组件绑定的服务，也可能因为依赖关系拿到更高的优先级。

所以“推理服务”的 `oom_score_adj` 没有可照抄的固定区间，系统推理服务也未必比调用方更难被终止。实际分值要到目标设备和目标场景里读：

```shell
adb shell dumpsys activity processes
adb shell cat /proc/<pid>/oom_score_adj
```

第一条命令看 AMS 认定的进程状态和依赖关系，第二条确认该时刻写进内核的分值。测量要覆盖前台、转入后台、解绑、冻结和重新绑定这些状态变化。

RSS/PSS 与 `oom_score_adj` 之间没有固定换算关系，AMS 主要依据组件状态和依赖关系计算优先级。不过 `android-17.0.0_r1` 的 `psc/OomAdjusterImpl.java` 还保留了一条按内存样本调整服务 A/B 分组的分支，我们排查服务优先级变化时，要把它和组件状态、绑定关系放在一起核对。

这条分支的条件是：全量更新（`doingAll`）中，进程当前为 `SERVICE_ADJ`、尚未归入 B 组、最近内存水平非正常，且最近的 RSS/PSS 样本达到缓存恢复阈值；这些条件同时满足，就会设置 `serviceB`，随后把 `adj` 改为 `SERVICE_B_ADJ`。取 RSS 还是 PSS、阈值怎么修正，都受配置控制。所以内存大小在条件满足时会参与服务分组调整，同时也只是条件之一。[已验证: frameworks/base/services/core/java/com/android/server/am/psc/OomAdjusterImpl.java, 1802-1839 @ android-17.0.0_r1]

### `android:process` 的隔离范围

进程名以冒号开头时，组件通常运行在应用自己的另一个 Linux 进程里，用的仍是应用 UID。我们用它来：

- 把原生推理引擎的崩溃限制在单独的 PID；
- 让主界面与推理进程分别观测内存；
- 在组件不再使用时终止推理进程，回收其整个地址空间。

如果目的是把“不可信模型代码”关进保密沙箱，`android:process` 就不够用：同一应用身份的进程能访问该应用已经获准的数据和能力，具体范围还受 SELinux、文件权限模式和组件实现影响。

### 隔离服务的能力传入

Manifest 可以声明：

```xml
<service
    android:name=".InferenceService"
    android:isolatedProcess="true"
    android:exported="false" />
```

`attrs_manifest.xml` 对隔离进程的定义是“运行在与系统其余部分隔离的特殊进程”，通信入口是服务的启动与绑定 API。这个进程不以宿主应用的 UID 运行；宿主的运行时权限、私有文件访问权和任意系统服务访问能力，都要按“默认拿不到”来设计，需要什么就显式传入什么。

宿主要通过受约束的 Binder 接口，只传完成一次请求所需的内容：fd、只读共享区和最少的元数据。需要 GPU、编解码器或其他硬件服务时，我们还要确认设备为对应的隔离安全域（isolated domain）配置了哪些服务和设备权限——AOSP 给 `isolated_compute_app` 单独写了 SELinux 规则，普通 `isolated_app` 并不会因此获得相同能力。


## 4.10.2 RSS、PSS 与共享页怎样记账

“两个进程都显示 400 MiB RSS，所以系统用了 800 MiB。”这里容易算重，甚至只看一个进程也会算重。假设推理服务在两个虚拟地址上映射了同一页模型权重，应用也映射了这一页。三个页表项都指向同一张普通驻留页时，服务的 RSS（Resident Set Size，驻留集大小）计两页，应用计一页，物理内存里只有一页。

`/proc/<pid>/smaps` 里的 PSS（Proportional Set Size）怎么分？对这样的普通页，内核用当前映射数（`mapcount`）做分母。假设一共有 `N` 个有效的用户页表项指向这页，其中 `k` 个在我们关心的进程里：

```text
这页对该进程 RSS 的贡献 = k × 页大小
这页对该进程 PSS 的贡献 ≈ k × 页大小 / N
```

上例中，服务分到约 2/3 页，应用分到约 1/3 页。如果服务解除其中一处映射，两边就各分到约半页。应用什么也没分配，PSS 却涨了。[已验证: kernel/common/fs/proc/task_mmu.c:903–914,932–1004,1145–1146；fs/proc/internal.h:164–193,203–235 @ android17-6.18-2026-06_r6]

只建立了虚拟地址区间、页表项还没指向这页时，该映射不参与分摊。私有写入触发写时复制（Copy-on-Write，COW）后，写入方改用副本，原页的映射数也会变。对透明大页（THP）等较大的分配，部分内核配置会用其中各页的平均映射数估算 PSS。映射还可能在采样期间变化，分次读取两个 PID 得到的数值不保证对应同一时刻。[已验证: kernel/common/Documentation/filesystems/proc.rst:488–520,605–629 @ android17-6.18-2026-06_r6]

| 内存来源 | RSS 表现 | PSS / 共享语义 | 常见遗漏 |
| --- | --- | --- | --- |
| Java 堆、匿名原生堆 | 通常只计入一个进程 | 主要计入该进程 | 分配器缓存可能让 `free()` 后的 RSS 不会立即下降 |
| 只读文件 `mmap` | 每处映射计入驻留页 | 同一文件页可通过页缓存（page cache）共享 | 解压或重排到私有缓冲区会增加副本 |
| `SharedMemory` | 每处映射计入驻留共享页 | 同一页的 PSS 按映射次数分摊 | fd 已关闭时，已有映射仍可存活 |
| `HardwareBuffer` / dma-buf | 可能无法完整归入普通匿名/文件分类 | 由导入者、驱动和统计接口决定 | CPU、GPU、显示系统和 NPU 可同时持有引用 |
| 加速器私有内存 | 依赖驱动 | 未必能归入调用进程的常规 PSS | 驱动复制、常驻缓存和固件内存 |

同一个 PID，为什么 `dumpsys meminfo` 的 `TOTAL PSS` 可能比 `/proc/<pid>/smaps_rollup` 的 `Pss` 大？内核把 `Pss` 和按比例分摊的换出量 `SwapPss` 分开列。`android-17.0.0_r1` 的 `App Summary` 通过 `Debug.MemoryInfo.getTotalPss()` 汇总，已经把可用的 `SwapPss` 算进去了。JNI 成功读到 memtrack 统计时，还会计入图形、GL 等用量。所以别再把 `TOTAL SWAP PSS` 加到 `TOTAL PSS` 上，减掉它也未必能还原内核的 `Pss`。[已验证: frameworks/base/core/java/android/os/Debug.java:422–427,490–496,893–932；core/java/android/app/ActivityThread.java:3960–3970；core/jni/android_os_Debug.cpp:192–242 @ android-17.0.0_r1；kernel/common/fs/proc/task_mmu.c:1361–1396 @ android17-6.18-2026-06_r6]

要解释各类内存何时增长、何时释放，我们还得分别记录 Java 堆、原生堆、文件映射、共享内存/dma-buf、交换空间和驱动侧内存。

同一张共享页算在哪个 cgroup 里？cgroup v2 内存控制器把用量记在实际分配这页的组里。进程迁移不会把这笔用量带到新组，其他组的进程映射这页也不会再记一份。只看谁映射了模型，判断不了这页记在哪个组。归属规则见内核文档的 [Memory Ownership](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/cgroup-v2.rst#1938)。

排查 MemoryLimiter 时，先从 `/proc/<pid>/cgroup` 找到进程所在的组，再看 `memory.current` 和 `memory.stat`。这里有两处容易算重：`memory.current` 已经包括子组用量；`memory.stat` 的 `file` 已经包括 tmpfs 和共享内存，`shmem` 已经算在里面，加总时略过它。[已验证: kernel/common/Documentation/admin-guide/cgroup-v2.rst:1299–1304,1523–1549,1577–1580 @ android17-6.18-2026-06_r6]

<!-- gracker-diagram: ch04-10-shared-page-rss-pss-accounting -->
![同一驻留物理页可以计入两份 RSS，PSS 按映射分摊](../../assets/diagrams/ch04/ch04-10-shared-page-rss-pss-accounting.png)

图：教学示例假定一张 16 KiB 驻留物理页分别被两个进程各映射一次：两边 RSS 都计 16 KiB，PSS 各计约 8 KiB，合计回到这一张页。只读模型文件可共享页缓存，但 COW、反量化、重排和驱动副本会新增私有存储。PSS 是归属分摊，加速器私有成本仍有一部分落在它的覆盖范围之外。

## 4.10.3 IPC 先传控制信息，再传大块数据

先看一个场景：应用只给推理服务发了一个 fd，服务却把整份推理结果内联写进回复的 Parcel。这份大回复占谁的 Binder 接收区？占应用的。我们把一次跨进程同步调用拆开看：请求的数据和对象偏移表占服务端的接收区，回复的数据和对象偏移表则占调用方的接收区。所以排查时两端都要看，还得算上同一进程里其他并发事务占用的空间。[已验证: kernel/common/drivers/android/binder.c:3389–3423,3595–3597 @ android17-6.18-2026-06_r6；frameworks/base/core/java/android/os/TransactionTooLargeException.java:23–41 @ android-17.0.0_r1]

同一进程的 Binder 线程共用这块接收区。`android-17.0.0_r1` 的 libbinder 用 `BINDER_VM_SIZE` 指定 `mmap()` 的映射长度。[已验证: frameworks/native/libs/binder/ProcessState.cpp:48,621–626 @ android-17.0.0_r1]

```cpp
#define BINDER_VM_SIZE ((1 * 1024 * 1024) - sysconf(_SC_PAGE_SIZE) * 2)
```

做内存预算时，这约 1 MiB 算的是虚拟地址空间，RSS 只计其中已经分配的物理页：`android17-6.18-2026-06_r6` 的 C 和 Rust 实现都按需分配物理页，驱动为事务分配缓冲区时，只补齐这段范围里还没分配的页。有权限读取 `/proc/<pid>/smaps` 时，可以对照 Binder 映射的 `Size` 和 `Rss`，前者是映射长度，后者是当时的驻留量。[已验证: kernel/common/drivers/android/binder_alloc.c:362–389,690–704,925–954；binder/process.rs:1012–1062；binder/page_range.rs:106–112,350–408；kernel/common/Documentation/filesystems/proc.rst:445–489 @ android17-6.18-2026-06_r6]

`TransactionTooLargeException` 是大事务失败时抛出的启发式异常。拿到它时，请求可能没送到，也可能服务端已经处理完、回复没发回来，单凭这个异常分不清是哪一种。所以接口要按“操作可能已经部分完成”来设计：让请求具备幂等性，重复执行也不会产生额外副作用，重试前再确认请求状态。[已验证: frameworks/base/core/java/android/os/TransactionTooLargeException.java:23–47 @ android-17.0.0_r1]

公开 API [`IBinder.getSuggestedMaxIpcSizeBytes()`](https://developer.android.com/reference/android/os/IBinder#getSuggestedMaxIpcSizeBytes()) 从 API 30 起可用，在这个版本返回 64 KiB。它引用的 `MAX_IPC_SIZE` 常量标有 `@hide`，不属于公开 SDK。64 KiB 是建议值，驱动另有自己的上限，并发时每笔事务能否成功也要看当时的情况。[已验证: frameworks/base/core/java/android/os/IBinder.java:193–208；TransactionTooLargeException.java:30–33 @ android-17.0.0_r1]

我们可以按下面的分工选传输通道：

| 内容 | 优先方式 | 原因 |
| --- | --- | --- |
| 命令、令牌、状态、小型结构体 | AIDL / Parcelable | 边界清楚，便于校验权限与版本 |
| 一次性大块字节数据 | `SharedMemory` + Binder fd | 数据载荷不占用大块 Binder 缓冲区 |
| 图像、视频帧、硬件可导入张量（tensor） | `HardwareBuffer` | 允许硬件组件共享同一个缓冲对象 |
| 持久内容或可分页记录 | `ContentProvider` + URI / fd | 有权限、生命周期和查询语义 |
| 跨应用受控动作 | App Functions | `system_server` 校验调用资格，目标应用执行业务逻辑 |

“通过 Binder 传 fd”仍会发送一个小型 Parcel：共享的是 fd 指向的对象，控制消息本身还是要经 Binder 走一遍。

<!-- gracker-diagram: ch04-10-binder-control-and-fd-data -->
![Binder 传控制与句柄，大块数据由缓冲对象承载](../../assets/diagrams/ch04/ch04-10-binder-control-and-fd-data.png)

图：libbinder 接收映射约为 1 MiB 减两个基础页，由进程内并发事务共享，64 KiB 只是公开 API 的建议大小。控制 Parcel 传长度、版本和 fd 等句柄；载荷放在共享页、硬件缓冲或受控内容对象中。TransactionTooLargeException 只说明这次大事务失败了，服务端有没有执行要另行确认，重试要配请求幂等和状态确认。

### 换成 Rust Binder，大回复占哪一端的接收区？

还占调用方的。Rust Binder 迁移报道提到，新驱动需要保留 Android 软件依赖的行为，所以我们可以拿上面的例子，对照 `android17-6.18-2026-06_r6` 的两条分配路径。[来源: https://juejin.cn/post/7701979838148722724]

先看 C 实现：它把接收进程的分配器传给 `binder_alloc_new_buf(&target_proc->alloc, ...)`。再看 Rust 实现：它在 `copy_transaction_data()` 里调用 `to_process.buffer_alloc()`，这里的 `to_process` 在处理请求时是目标 Binder 节点所属的进程，处理回复时则是发起请求的进程。[已验证: kernel/common/drivers/android/binder.c:3153–3166,3389–3423,3595–3597；binder/transaction.rs:142–158,215–223；binder/thread.rs:1085–1133,1475–1482 @ android17-6.18-2026-06_r6]

查设备上的分配问题，还得知道该跟哪条路径。Linux 主线的迁移进度在这里只当线索用，Android 通用内核还会回移补丁、纳入厂商改动。我们先用 `adb shell uname -r` 记录内核版本，再核对与设备构建匹配的源码、配置和厂商补丁。[来源: https://juejin.cn/post/7701979838148722724][来源: https://source.android.com/docs/core/architecture/kernel/android-common]

以这个标签的 arm64 GKI 配置为例，`CONFIG_ANDROID_BINDER_IPC=y` 把 `binder.o`、`binder_alloc.o` 等 C 实现编进内核，`CONFIG_ANDROID_BINDER_IPC_RUST=m` 把 Rust 实现编成模块。[已验证: kernel/common/arch/arm64/configs/gki_defconfig:667–669；drivers/android/Makefile:5–7；drivers/android/binder/Makefile:5–10 @ android17-6.18-2026-06_r6]

两套实现都编了，启动顺序就很关键。假如指定了 `binder.impl=rust`，却在加载 Rust 模块前就通过 C 驱动挂载了 binderfs，`on_binderfs_mount()` 会把选择改回 C。此时再加载 Rust 模块，初始化函数可以返回成功，但不会接管 Binder。[已验证: kernel/common/drivers/android/binderfs.c:758–763；binder_pick.c:30–77；binder/rust_binder_main.rs:321–339 @ android17-6.18-2026-06_r6]

在采用这套选择逻辑且有读取权限的设备上，等 binderfs 挂载后，用 `adb shell cat /sys/module/binder/parameters/impl` 查看当前选择（`c` 或 `rust`）。要确认是否发生过回退，可以在内核启动日志里查 `Using C Binder even though binder.impl=rust is set.`。这个节点读不到时，驱动实现要另找依据。[已验证: kernel/common/drivers/android/binder_pick.c:20–26,64–73,104–115；kernel/common/kernel/params.c:645,796–852 @ android17-6.18-2026-06_r6]

## 4.10.4 SharedMemory：共享页加上能力句柄

[`android.os.SharedMemory`](https://developer.android.com/reference/android/os/SharedMemory) 从 API 27 起可用。它实现了 `Parcelable`，通过 Binder 传 fd，双方用 `MAP_SHARED` 映射同一块数据。JNI 调用的函数虽然叫 `ashmem_create_region()`，底层却不一定用 ashmem。

在 `android-17.0.0_r1` 的 libcutils 里，`sys.use_memfd=true` 会直接选 memfd。否则要同时满足三个条件：内核提供 `memfd_class` 策略能力节点、`ro.vendor.api_level` 至少为 `202604`、创建方的目标 SDK 版本至少为 37。少一项就走 ashmem。排查两台设备上的 fd 为什么不一样时，还得核对创建方和设备的 libcutils 实现。[已验证: frameworks/base/core/jni/android_os_SharedMemory.cpp:44；system/core/libcutils/ashmem-dev.cpp:58–110,258–262 @ android-17.0.0_r1]

下面是跨进程 AIDL 调用的收发片段，方法签名为 `void consume(in SharedMemory region, int validBytes);`。发送方要保证 `capacity > 0` 且 `payload.length <= capacity`。示例省略了外围的异常处理：创建和映射可能抛出 `ErrnoException`，远程调用还要处理 `RemoteException`。

```java
try (SharedMemory region = SharedMemory.create("inference-context", capacity)) {
    ByteBuffer writable = region.mapReadWrite();
    try {
        writable.put(payload);
    } finally {
        SharedMemory.unmap(writable);
    }

    if (!region.setProtect(OsConstants.PROT_READ)) {
        throw new IllegalStateException("Failed to make shared region read-only");
    }
    remote.consume(region, payload.length);
}
```

示例的顺序是先解除发送方的可写映射，再调用 `setProtect(PROT_READ)`，此后基于该区域创建的映射就可以是只读的。源码明确说明，`setProtect()` 只能移除权限，而且不会改变已经存在的映射。所以发送方如果还留着旧的可写映射，这块区域就谈不上不可变快照。

接收方只打算读 `validBytes` 个字节，为什么我们还要查 `getSize()`？因为 `mapReadOnly()` 会映射整个区域，后面调 `ByteBuffer.limit()` 也不会缩小映射。下面的 `maxRegionBytes` 是接收方按单次请求预算设定的上限。先检查区域大小，再检查实际要读的长度。读取完成后分别解除映射、关闭 fd。[已验证: frameworks/base/core/java/android/os/SharedMemory.java:219–221,239–250,266–281 @ android-17.0.0_r1]

```java
try (SharedMemory received = region) {
    if (received.getSize() > maxRegionBytes) {
        throw new IllegalArgumentException("Shared region exceeds request budget");
    }
    ByteBuffer readable = received.mapReadOnly();
    try {
        if (validBytes < 0 || validBytes > readable.capacity()) {
            throw new IllegalArgumentException("Invalid shared region length");
        }
        readable.limit(validBytes);
        consumeBytes(readable, validBytes);
    } finally {
        SharedMemory.unmap(readable);
    }
}
```

`consumeBytes()` 在这个示例里必须同步读完；`readable` 和它的 `slice()`、`duplicate()` 视图也要在返回前用完，因为 `SharedMemory.unmap()` 会使这次映射的所有视图失效。异步推理的时序是：任务完成或取消，等最后一个读写者退出，再解除映射。[已验证: frameworks/base/core/java/android/os/SharedMemory.java, 253-288 @ android-17.0.0_r1]

`close()` 只关闭当前 `SharedMemory` 对象持有的 fd；已经建立的映射仍然有效。只有等所有 fd 都已关闭、所有映射都已解除，相关物理页才具备释放条件。

<!-- gracker-diagram: ch04-10-sharedmemory-readonly-ownership -->
![只读共享快照：先撤掉可写映射，再降权限并传句柄](../../assets/diagrams/ch04/ch04-10-sharedmemory-readonly-ownership.png)

图：发送方写完后先解除可写映射，确认 `setProtect(PROT_READ)` 成功，再传 `SharedMemory` 句柄。接收方先检查区域是否超出预算，再建立只读映射，按缓冲区容量校验 `validBytes` 后才读数据。`close()` 只关当前 fd，`unmap()` 只撤映射，`try-with-resources` 与 `finally` 还要覆盖映射、写入或 IPC 抛异常的路径。[已验证: frameworks/base/core/java/android/os/SharedMemory.java:127–141,253–305 @ android-17.0.0_r1]

### “零拷贝”的观察范围

把 `SharedMemory` 交给另一个进程，可以避免把整块数据序列化进 Binder，也不需要接收端为获得同一组页面再复制一次。以下操作仍会产生复制或额外物理页：

- 发送方先把源数组写入共享区；
- 接收方又调用 `ByteBuffer.get(byte[])`；
- 推理运行时把数据重排到自己的内存区（arena）；
- 加速器驱动导入失败后创建私有暂存缓冲区（staging buffer）；
- 任一可写私有映射触发 COW。

所以更准确的说法是“两个进程可以共享同一组页面”。从输入到推理后端的完整路径有没有避开复制，我们要结合 PSS、缺页（page fault）和驱动统计来判断。

<!-- gracker-diagram: ch04-10-shared-pages-copy-boundaries -->
![共享同一组页，只省掉路径中的部分复制](../../assets/diagrams/ch04/ch04-10-shared-pages-copy-boundaries.png)

图：SharedMemory 可以让两进程访问同一组页，省掉整块 Binder 序列化及接收端为访问同页再复制的需求。源数组写入共享区、ByteBuffer.get、运行时张量重排及驱动 staging 仍可能复制。是否避开这些步骤要查实际后端和分配记录；传 fd 只覆盖其中一步，整条管线的结论要留给分配记录。

### fd 的能力与身份校验

拿到有效 fd 的进程，就有了在该 fd 保护范围内映射数据的能力。所以发送前我们要校验 Binder 调用者身份、数据用途、长度和版本，发送后要限定句柄的生命周期。处理敏感上下文时，还应考虑：

- 发送只读快照，不复用长期可写区域；
- 每次请求使用新的区域，或使用带世代编号的槽位；
- 不在共享区留下上一位用户或上一会话内容；
- 对长度、偏移量（offset）、格式和校验值做范围检查；
- 取消请求时关闭不再需要的 fd，并让双方解除映射。

关闭发送方的 fd、解除发送方映射，或补调 `setProtect(PROT_NONE)`，都不会让接收方已经建立的映射失效。取消信号只是协议请求，需要接收方停止访问并清理自己的映射与句柄。发送方清理完自己的资源，也只覆盖了自己这一侧。对方有没有释放，要以接收方的清理动作为准。[已验证: frameworks/base/core/java/android/os/SharedMemory.java, 127-141, 285-305 @ android-17.0.0_r1]

## 4.10.5 HardwareBuffer：硬件互操作能力由契约决定

图像帧、视频帧这类数据要在硬件组件之间流动时，我们会用 `HardwareBuffer`：它是可以通过 Parcelable 传递的硬件缓冲对象，格式与用途标志共同描述它的预期用法。GPU、传感器、编解码器或其他辅助处理单元都可以访问它，但“任意神经网络处理器（NPU）都能直接读取任意 `HardwareBuffer`”这件事并没有保证。用之前我们要逐项确认：

1. 同一缓冲区的格式、尺寸、层数和用途标志满足生产者（producer）与消费者（consumer）各自的要求；
2. HAL 或驱动能够导入该缓冲区；
3. 接口能够正确处理缓存一致性和 fence 同步；
4. 是否允许 CPU 映射，以及映射是否引入额外的缓存刷新/失效操作（flush/invalidate）；
5. 消费者是否会因布局、量化或对齐要求，再分配一块内存。

用途兼容还关系到安全：`AHardwareBuffer_allocate()` 的文档明确说明，访问方式与创建时的 usage 不兼容属于未定义行为，可能导致进程终止。走 NDK CPU 访问路径时，`AHardwareBuffer_lock()` 只接受与创建参数兼容的 `AHARDWAREBUFFER_USAGE_CPU_*` 标志，且只支持单层缓冲区；如果传入负值 fence，调用方须先自行确认之前的写入已经完成。lock 也可能等待硬件或缓存同步，CPU 映射不保证无等待。

除 `AHARDWAREBUFFER_FORMAT_BLOB` 允许按共享内存方式访问的情况外，并发锁定写或读写属于未定义行为，串行化要由调用方自己保证。`AHardwareBuffer_unlock()` 返回有效 fence fd 时，要把它纳入后续消费者的同步协议，并在不再使用时关闭；只有完成信号到来，才表示解锁完成、缓冲区内容已更新。[已验证: frameworks/native/libs/nativewindow/include/android/hardware_buffer.h, 466-583 @ android-17.0.0_r1]

如果图像帧已经位于 gralloc 图形缓冲区中，而且推理服务明确接受同一格式的 `HardwareBuffer`，那么它通常比“读回 CPU 字节数组、写进 Binder、服务端再上传”更合适。模型权重和通用文本上下文没有相应的硬件导入协议时，`SharedMemory` 或只读文件映射更简单。

把 `HardwareBuffer` 统称为“GPU 显存”并不准确：许多 Android 设备使用统一物理内存；缓冲区来自哪个分配堆、具有何种缓存属性、哪些硬件可以访问，都由 gralloc 与驱动决定。

<!-- gracker-diagram: ch04-10-hardwarebuffer-import-and-fences -->
![HardwareBuffer 能否直达后端，要同时满足导入与同步契约](../../assets/diagrams/ch04/ch04-10-hardwarebuffer-import-and-fences.png)

图：同一缓冲区的格式、尺寸、层数和 usage 要满足生产与消费双方的要求，目标 HAL/驱动还必须支持导入。数据可见性与所有权转移依赖缓存一致性和 fence 协议；CPU 映射也可能需要 flush/invalidate。布局、量化和对齐不匹配时仍可能复制。统一物理内存之下，哪个 NPU 能用哪个缓冲对象，仍由导入与同步契约决定。

## 4.10.6 ContentProvider：共享数据，不暴露进程内存

数据要留在目标应用手里、调用方只按需读取时，我们用 `ContentProvider`：目标应用保留数据所有权，调用方按 URI、权限和查询条件读取。它提供的是访问控制与数据协议，另一个应用的地址空间并不会因此对智能体敞开。

结构化查询用的 [`CursorWindow`](https://developer.android.com/reference/android/database/CursorWindow) 初始可写，接收端从 Parcel 还原的窗口只读。`android-17.0.0_r1` 先分配最多 16 KiB 的进程内空间。如果写不下，且窗口上限更大，才尝试通过 `ashmem_create_region()` 扩展到共享区。`CursorWindow(String name)` 用设备资源 `config_cursorWindowSize` 确定上限；从 API 28 起也可以用 `CursorWindow(String name, long windowSizeBytes)` 指定上限。旧的 `CursorWindow(boolean localWindow)` 从 API 15 起已弃用，参数会被忽略，改用 `CursorWindow(String name)`。[已验证: frameworks/base/core/java/android/database/CursorWindow.java:146–193,797–801；libs/androidfw/CursorWindow.cpp:33–89 @ android-17.0.0_r1]

`CursorWindow::writeToParcel()` 先看行数。没有数据行时，即使窗口之前扩展过，也只写入窗口信息，数据长度为 0，不传 fd。有数据行时，内联窗口把已用的数据复制进 Parcel，接收端另行分配本地存储；扩展到共享区的窗口则传 fd，接收端只读映射同一区域。两条路径还原出的窗口都只读。[已验证: frameworks/base/libs/androidfw/CursorWindow.cpp:159–201,216–243,252–260 @ android-17.0.0_r1]

处理大对象时，我们这样做：

- Cursor 只返回 id、类型、长度、版本和内容 URI；
- 只需顺序读取二进制大对象（blob）时，用 `ContentResolver.openInputStream()`。如果 Provider 返回文件片段，用 `openAssetFileDescriptor()` 取得偏移和长度，再用 `createInputStream()` 读取。`openFileDescriptor()` 遇到文件片段这种返回值会抛出 `FileNotFoundException`，这时文件不一定丢了；
- 通过 URI 授权（URI grant）限定接收方和有效期；
- 对查询结果分页，避免单次构造过大的 Cursor 或 Bundle；
- 及时关闭 Cursor、用过的文件描述符和输入流。

这样就可以分别控制索引查询和内容读取，在 Provider 一侧检查权限、记录访问并按用户隔离数据。[已验证: frameworks/base/core/java/android/content/ContentResolver.java:1574–1578,1644–1651,1740–1757；ContentProvider.java:618–629,2263–2283 @ android-17.0.0_r1]

<!-- gracker-diagram: ch04-10-provider-index-and-content-stream -->
![ContentProvider：小型索引分页，大型内容经 URI 与 fd 读取](../../assets/diagrams/ch04/ch04-10-provider-index-and-content-stream.png)

图：结构化查询用 CursorWindow 承载小型记录与内容 URI；r1 原生窗口可先用至多 16 KiB 内联空间，超出再膨胀为共享区域，接收端只读。大型 blob 通过受控 URI 打开 fd 或流。授权、分页和审计由 Provider 协议决定，传 URI 不会开放另一个进程的整个地址空间。

## 4.10.7 App Functions：受控函数调用，不是共享内存 API

`AppFunctionManager.executeAppFunction()` 的四参数版本和 `AppFunctionService` 从 Android 16 / API 36 开始提供。`system_server` 先检查谁能调用，再决定把请求交给谁。对普通应用，我们先查这几项：

- 调用包名要与 Binder 记录的 UID 匹配。开启 permission-v2 后，普通应用的执行只在发起调用的用户内进行，次要用户配置文件（secondary profile）下的发起则不在允许之列。旧分支只有跨用户时才要求 `INTERACT_ACROSS_USERS_FULL`，还会检查调用包是否安装在目标用户下。两条路径都检查 DevicePolicyManager 策略。
- 调用自己的函数不要求跨包执行权限。跨包调用需要 `EXECUTE_APP_FUNCTIONS`。能否取得这项权限要看系统配置：`app_function_access_api_enabled` 关闭时它是 `internal|privileged`，开启时为普通权限，执行仍受用户授权约束。permission-v2 还要检查调用包和目标包的组合是否命中允许列表。持有 `EXECUTE_APP_FUNCTIONS_SYSTEM` 的系统调用方可跳过这项列表检查。
- 目标函数必须已启用。即使通过权限检查，也可能因函数已停用而执行失败。

[已验证: frameworks/base/core/res/AndroidManifest.xml:9477–9515；services/appfunctions/java/com/android/server/appfunctions/CallerValidatorImpl.java:73–206,216–301；AppFunctionManagerServiceImpl.java:399–509 @ android-17.0.0_r1]

通过服务提供函数时，目标应用要在 Manifest 里声明服务的 action 和函数元数据，并要求 `android.permission.BIND_APP_FUNCTION_SERVICE`，防止普通应用直接绑定。`AppFunctionService.onExecuteFunction()` 在主线程回调，推理和耗时 I/O 要交给工作线程。无论成功还是失败都要回调，并尽可能响应 `CancellationSignal`。从 Android 17 起，公开接口约定 `callingPackage` 为空字符串，`callingPackageSigningInfo` 为未知签名信息。r1 在 permission-v2 分支传入这两个值，服务的鉴权要另找依据。[已验证: frameworks/base/core/java/android/app/appfunctions/AppFunctionService.java:51–82,128–169,205–231 @ android-17.0.0_r1]

`AppFunctionService` 的单服务限制也有版本差异：Android 17 之前，同一应用同时启用多个实现会产生未定义行为。`android-17.0.0_r1` 在 `enableMultiServiceBugfix()` 开启时，会从目标函数元数据读取服务类名，并按包名和类名解析目标服务；关闭时仍走只按包名解析的旧路径。所以声明多个服务前，我们要把设备的功能开关和函数元数据一起核对，API 级别只给出其中一层信息。[来源: https://developer.android.com/reference/android/app/appfunctions/AppFunctionService][已验证: frameworks/base/services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerServiceImpl.java, 529-549, 610-718; ServiceHelperImpl.java, 39-68 @ android-17.0.0_r1]

Android 17 / API 37 还支持运行时注册。开启 `enableDynamicAppFunctions()` 后，动态函数走注册表，由注册时传入的 `Executor` 调用 `AppFunction.onExecuteAppFunction()`，上面的主线程规则在这里不适用。

应用要在 `<application>` 下用 `android.app.appfunctions` 属性引用函数元数据，从 Activity 或 Service 的上下文调用 `registerAppFunction()`。从 Activity 注册时优先选 Activity 作用域，除非能确定这个 Activity 只会有一个实例。该作用域的函数只能从 Activity 注册，调用时要指定对应的 `AppFunctionActivityId`；全局函数则要省掉这个 ID。[已验证: frameworks/base/core/java/android/app/appfunctions/AppFunctionMetadata.java:129–136,159–167；AppFunctionManager.java:791–853,1398–1413,1495–1516；services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerServiceImpl.java:513–549,571–603 @ android-17.0.0_r1]

进程冻结时，动态函数可能返回 `ERROR_DISABLED`；注册所用的上下文销毁后，注册也会移除。排查会话结束后模型为什么还在内存里，可以看看函数实现是否引用了会话对象。注册期间框架会持有函数实现的强引用，函数不再需要时要显式调用 `AppFunctionRegistration.unregister()`。[来源: https://developer.android.com/reference/android/app/appfunctions/AppFunctionManager][已验证: frameworks/base/core/java/android/app/appfunctions/AppFunctionRegistration.java:24–41；services/appfunctions/java/com/android/server/appfunctions/dynamic/DynamicAppFunctionRegistry.java:246–308 @ android-17.0.0_r1]

再看参数和结果怎么传。`GenericDocumentWrapper` 第一次把 `GenericDocument` 写进 Parcel 时，会先序列化成字节数组，再调用 `Parcel.writeBlob()`。如果中间进程只转发还没解开的文档，就用 `appendFrom()` 复制原来的 Parcel 片段，等到读取文档时才反序列化。[已验证: frameworks/base/core/java/android/app/appfunctions/GenericDocumentWrapper.java:59–70,93–113,139–164 @ android-17.0.0_r1]

原生 Parcel 允许传 fd 且 blob 大于 16 KiB 时，才用共享区并传 fd；否则把 blob 内联写入 Parcel。`Bundle extras` 中的内联数据和句柄元数据仍占用 Binder 接收区。16 KiB 是这条路径选择存储方式的阈值，64 KiB 是整笔 IPC 的建议大小。[已验证: frameworks/native/libs/binder/Parcel.cpp:117,1822–1885 @ android-17.0.0_r1]

共享区域分支仍有文档序列化、字节数组和接收端反序列化的内存成本，“端到端零拷贝”“无限载荷”这类说法在这里不成立。大图像、文档或音频仍可优先设计为受控 URI，便于流式读取和独立控制生命周期；App Functions 负责的是函数调用资格与执行协议。

Android 17 / API 37 新增了 `AppFunctionUriGrant` 和 `ExecuteAppFunctionResponse.getUriGrants()`。启用 permission-v2 后，目标函数要把 URI 连同访问权交给调用方，构造响应时有两处要填：URI 放进结果文档或 `extras`，对应的 `AppFunctionUriGrant` 放进 `uriGrants` 列表。`system_server` 只处理列表里的 `content://` URI，接收者固定为本次请求的调用包。提供内容的 `ContentProvider` 也要允许对该 URI 授权。[已验证: frameworks/base/core/java/android/app/appfunctions/AppFunctionUriGrant.java:40–65；ExecuteAppFunctionResponse.java:119–138,169–177；AppFunctionManagerServiceImpl.java:1318–1357 @ android-17.0.0_r1]

比如，调用方只需要读取推理结果，就给 `FLAG_GRANT_READ_URI_PERMISSION`。`modeFlags` 至少要有读、写权限中的一种，前缀匹配和可持久化都是附加选项。只传 `FLAG_GRANT_PERSISTABLE_URI_PERMISSION`，构造 `AppFunctionUriGrant` 时就会抛出 `IllegalArgumentException`。[已验证: frameworks/base/core/java/android/app/appfunctions/AppFunctionUriGrant.java:102–118；android/content/Intent.java:7304–7307 @ android-17.0.0_r1]

临时授权通常持续到设备重启；可持久化标志只表示接收方可以调用 `takePersistableUriPermission()`，不会自动把授权持久化。需要更短的生命周期时，仍要由 ContentProvider 设计一次性 URI、过期检查或主动撤销。

App Functions 拿到的数据有明确的范围：目标函数读的是目标应用自己有权访问的内容，返回哪些字段也由函数实现决定。

### 生成式 UI 描述的物化与读取

Flutter A2UI 的 Async A2UI 示例把实时生成界面拆成两个生命周期：业务数据变化后由后台 Cloud Function 调用模型生成 A2UI 消息并写回 Firestore。用户打开 App 时，客户端读取已缓存的消息，把它们交给原来的 `A2uiTransportAdapter`、`A2uiParserTransformer` 和 `SurfaceController` 流程恢复 Flutter Widget，而不是再等待一次模型现场输出。[来源: https://juejin.cn/post/7675633667490267179]

我们把这类方案放回 Android 的内存记账里看，它更接近“把 UI 投影物化成数据”：跨进程流动的是字符串、JSON、URI 或 fd 这些数据对象，地址空间则各自留在原来的进程里。缓存命中改变的只是模型调用发生的时间和数据读取路径。客户端把描述读入、解析成 Widget，或交给智能体恢复 A2UI Surface 的上下文之后，相关字符串、对象、A2UI 状态和运行时缓存，仍按持有它们的进程、映射和驱动资源记账。[来源: https://juejin.cn/post/7675633667490267179][已验证: frameworks/base/services/core/java/com/android/server/am/MemoryLimiter.java @ android-17.0.0_r1; frameworks/native/libs/binder/ProcessState.cpp @ android-17.0.0_r1]

因此，把生成式 UI 作为 ContentProvider 或 App Functions 的载荷时，接口仍应传版本、schema、生成时业务数据版本和内容 URI，避免整段大描述塞进 Binder。A2UI 文章提到的乱序覆盖、Widget Catalog schema 演进和界面状态纳入智能体状态，都是这类“可回放 UI 数据”上线前必须解决的数据一致性问题；它们要在应用层解决，平台对内存共享的语义并不因此改变。[来源: https://juejin.cn/post/7675633667490267179][已验证: frameworks/base/core/java/android/os/IBinder.java @ android-17.0.0_r1]

## 4.10.8 模型推理内存要按阶段和后端计算

运行时把模型文件映射进来，预算里要不要把“权重大小”和“文件映射”加起来？如果后端直接用映射里的权重，这么算就重了。排查时我们给同一份内存记两项信息：

- 拿来做什么：权重与常量、KV 缓存或循环状态、计算工作区、运行时与业务对象、代码、输入输出缓冲。
- 放在哪里：Java 堆、原生堆、文件映射、共享区、dma-buf，还是驱动管理的内存。再看是谁持有，释放会话后分配器或驱动是否还保留着它。

例如，预填充和解码复用同一块工作区，算峰值时就只计一份。如果驱动另外复制了一份输入，而原缓冲区还没释放，这段时间内就要计两份。各阶段的峰值要核对之后再相加：只算同一时刻确实同时存在的分配。

### 权重大小与位宽下限

参数量为 `P`、平均权重位宽为 `q` 时，我们先算纯权重的理论下限：

```text
weight_bytes = P × q / 8
```

假设模型有 20 亿个参数，每个权重紧密存储为 4 位，纯权重就占 1,000,000,000 字节，约 0.93 GiB。文件里还可能有量化比例因子（scale）、零点（zero point）、张量元数据、词表和对齐填充。运行时可能只访问了部分文件页，也可能另外保留重排后的权重副本。只知道模型是 INT4，推不出文件大小，更推不出进程 RSS。

两个进程用 `MAP_PRIVATE` 映射同一份模型，原文件页能否共享？走普通文件的页缓存路径时，内核按底层文件和页索引查找缓存。只要两个进程仍映射同一张未修改的驻留文件页，就能共享它。有权限读 `/proc/<pid>/smaps` 时，可以先用设备号、inode 和文件偏移范围找出两边对应的映射，再看 `Rss`、`Pss` 和 `Anonymous`。私有写入触发 COW 后，写入方对应的文件页会换成匿名副本。仅凭两边文件名相同，算不出共享了多少页。[已验证: kernel/common/mm/filemap.c:3534–3562；Documentation/filesystems/proc.rst:415–421,446–486,518–520 @ android17-6.18-2026-06_r6]

还要单独问一句：推理后端用的是哪份权重？运行时可以保留原映射，同时把权重解压、反量化或重排到私有缓冲区，驱动也可能为每个会话（session）另存一份设备侧权重。原文件页仍能共享，新增的副本要另算。

### KV 缓存的估算

KV 缓存保存注意力机制已经计算过的 Key/Value 状态，避免生成每个新 token（模型处理的文本单位）时重复计算全部历史。标准注意力实现中，KV 缓存的近似字节数为：

```text
kv_bytes
  = 2 × layers × kv_heads × head_dim
    × tokens × batch × bytes_per_element
```

前面的 `2` 代表 K 和 V。假设模型有 26 层、4 个 KV 头、每个头 256 维、采用 16 位浮点数 FP16，且批大小 `batch=1`：

- 1024 个 token：约 104 MiB；
- 4096 个 token：约 416 MiB。

这只是示例。MHA、GQA、MQA 对 KV 头的共享方式不同：MHA 为各注意力头保留独立 KV，GQA 让一组查询头共享 KV，MQA 则让所有查询头共享 KV。分页 KV、滑动窗口、量化 KV、候选序列数（beam）和多会话并发也会改变结果。评估具体模型时，我们应从模型配置和推理运行时分配日志中取参数，单靠参数量或层数是估不准的。


### 工作区与内存峰值

推理运行时往往预先分配内存区，或复用计算缓冲区，以减少频繁调用 `malloc/free`。峰值仍可能来自：

- 首次编译或硬件后端委托器（delegate）初始化；
- 提示词预填充阶段使用的大型临时张量；
- CPU 与加速器之间的暂存缓冲区；
- 动态形状（dynamic shape）触发内存区重新规划；
- 多个会话同时执行；
- 分配器保留已经释放的内存块（span）。

会话结束后，就算 Java/原生对象已经不可达，RSS 也未必立刻降下来。这时我们要区分四种情况：对象仍被引用、分配器留存、干净文件页仍驻留、驱动仍持有缓冲区。

<!-- gracker-diagram: ch04-10-inference-phases-and-retention -->
![推理峰值取决于阶段，释放会话不保证 RSS 立刻回落](../../assets/diagrams/ch04/ch04-10-inference-phases-and-retention.png)

图：示意轨道标记初始化、模型映射、预填充、解码和释放；它们的内存分量并不都同步变化。模型页按访问驻留，KV 随缓存策略和 token 变化，临时工作区受后端与形状影响。会话结束后若 RSS 未下降，应分别查真实引用、allocator 留存、干净文件驻留与驱动引用，泄漏只是其中一种解释。

## 4.10.9 MemoryLimiter 与 lmkd 的分工

推理进程的内存涨上去以后，谁来管它，要看 MemoryLimiter 和 lmkd 各自读什么配置、按什么计数。我们先看 MemoryLimiter 在生产设备上的配置从哪里来。

### MemoryLimiter 的生产配置

`MemoryLimiter.java` 里带着一份 `sDefaultConfig`：可见组（visible）内存为 4 GiB，不可见组（notVisible）内存为 2 GiB，两组的交换空间都是 2 GiB。源码注释说明这份配置面向至少 8 GiB RAM 的系统测试，生产环境要先经过复核再用。生产系统从下面的文件读取配置：

```text
/vendor/etc/memory-limiter-config.xml
```

`system_server` 先看 `memoryLimiterEnable()`。开关打开后，还要有配置文件，且设备总内存要够得上其中至少一档。符合条件的有多档时，选最低内存要求最高的那一档。缺文件或没有匹配项时，不会退回测试配置。[已验证: frameworks/base/services/core/java/com/android/server/am/MemoryLimiter.java:162–186,925–975,1025–1067 @ android-17.0.0_r1]

在设备上怎么确认？我们用 `adb shell dumpsys activity` 查 `Memory limiter` 段。r1 只有在总开关打开时才输出这一段。看到 `disabled`，说明控制器未启用；看到 `enabled`，还要分开读 `limits`、`monitoring` 和 `killing`。后面的 `visibleMem`、`visibleSwap` 等是选中的配置，输出标作 MB，实际按 1024 × 1024 字节换算。只跑 `dumpsys activity processes` 看不到这段完整信息。[已验证: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java:11201–11203,11260–11263,11642–11650；MemoryLimiter.java:276–277,891–914,1209–1212 @ android-17.0.0_r1]

下面列的是 Java 层按进程状态给出的配置。`limits=false` 时，后续更新进程状态会选用不限额配置。`monitoring=false` 时，原生层的 `setLimits()` 直接返回。即使开启了监控，`memoryLimiterSwap()` 关闭时也会跳过对 `memory.swap.max` 的写入。因此，表里的配置和当时从 cgroup 读到的值可能不同。[已验证: MemoryLimiter.java:296–305,464–466,715–720,1170–1179；frameworks/base/services/core/jni/com_android_server_am_MemoryLimiter.cpp:841–850 @ android-17.0.0_r1]

| 类别 | Android 17 中的状态示例 | 限制来源 |
| --- | --- | --- |
| 可见（visible） | TOP、BOUND_TOP、IMPORTANT_FOREGROUND、TOP_SLEEPING | 厂商配置的可见组内存/交换空间 |
| 不可见（notVisible） | FOREGROUND_SERVICE、SERVICE、RECEIVER、HOME 等 | 厂商配置的不可见组内存/交换空间 |
| 缓存（cached） | 各类缓存状态 | 跳过 `memory.high`，请求把 `memory.swap.max` 设为 `max` |
| 常驻（persistent） | PERSISTENT、PERSISTENT_UI | 请求把两项都设为 `max` |

这里的 visible 是 MemoryLimiter 自己的分组。比如，前台服务处在 `FOREGROUND_SERVICE` 状态时用的是 notVisible 配置。进程转入 cached 后，`memory.high` 可能还保留着上一档的值：`LIMIT_IS_IGNORED` 表示不写这个文件，只有 `LIMIT_IS_DISABLED` 才会写 `max`。[已验证: MemoryLimiter.java:574–608；com_android_server_am_MemoryLimiter.cpp:461–484,632–641 @ android-17.0.0_r1]

还有一个与端侧推理直接相关的例外，我们要单独记下：`initializeExemptList()` 会读取 `config_defaultOnDeviceSandboxedInferenceService`，把配置的包加入豁免列表，设备默认的沙箱推理服务可能因此不受 MemoryLimiter 管理。第三方 `:inference` 进程并不会因为名字里带 `inference` 就自动拿到豁免。

`memory.high` 管的是回收和节流。越过这条线本身不会触发内核 OOM，`memory.swap.max` 则限制该组可用的交换空间。延迟受工作集、页面类型、交换空间、存储和回收行为影响，从阈值推不出一个固定的 P99（第 99 百分位）延迟倍数。

那为什么日志里会出现 `MemoryLimiter:AnonSwap`？在内存和交换空间都按配置限额的情况下，沿着 r1 的代码看两步：

1. 原生层监控 `memory.events`。发现 `high` 计数变化后，它开始轮询，并在重写 `memory.high` 时给原来的 `memHigh` 加上 100 MiB 余量。这里看的是 `high` 计数，不要求先把交换空间用完。
2. 原生层先从 `memory.stat` 取 `anon` 和 `shmem`，再加上从 `memory.swap.current` 读到的换出量。三项之和大于内部阈值 `memHigh + swapMax` 时，才会上报 `LIMIT_TYPE_ANON_SWAP`。上一步的 100 MiB 没加进这个阈值，所以事后把两个限额文件的读数相加，未必能还原触发条件。这里用的是 cgroup 计数，进程 PSS 只能作参考。[已验证: frameworks/base/services/core/jni/com_android_server_am_MemoryLimiter.cpp:127–129,215–218,330–343,413–451,457–499,527–547,563,987–1009,1130–1151 @ android-17.0.0_r1]

收到 `LIMIT_TYPE_ANON_SWAP` 后，Java 层先请求解除两项限制，再把 `MESSAGE_KILL` 延迟 30 秒发送，给可选的诊断采集留时间。处理消息时会检查 `memory_limiter_disable_kill`。如果没有禁止终止，框架就以 `MemoryLimiter:AnonSwap` 为由调用 AMS 的 `killPids()`，不会因为用量回落而自动取消。AMS 还要检查 PID 对应的进程记录和 `adj`，发出请求和进程退出是两回事。[已验证: frameworks/base/services/core/java/com/android/server/am/MemoryLimiter.java:112–114,343–350,399–427,512–519,799–835；ActivityManagerService.java:9328–9373 @ android-17.0.0_r1]

我们排查退出原因时，要分别查 lmkd 终止日志和 MemoryLimiter 的 `onLimitExceeded`、`MemoryLimiter:AnonSwap` 记录，再对照目标 cgroup 的 `memory.events`、`memory.stat`、`memory.swap.current`、`memory.high` 与 `memory.swap.max`。高水位节流、框架主动终止和 lmkd 压力终止是三条不同的路径，归因时把日志和 cgroup 计数对上才能分开这三条，RSS/PSS 下降本身分辨不出它们。

### lmkd 的终止目标选择

为什么推理服务占的内存更多，lmkd 却先停了另一个进程？我们顺着 `android-17.0.0_r1` 的 `find_and_kill_process()` 看：它先从最高的 `oom_score_adj` 逐档往下找，直到本次允许的最低分值。只有在同一档内才可能比较大小。[已验证: system/memory/lmkd/lmkd.cpp:2602–2635 @ android-17.0.0_r1]

选哪一个，先看 `ro.lmk.kill_heaviest_task`，再查有没有 `persist.device_config.lmkd_native.kill_heaviest_task` 覆盖它。开关打开时选同档最重的进程。开关关闭时优先取队尾，但搜到用户可感知档位（`adj <= PERCEPTIBLE_APP_ADJ`）后也会改选最重的进程。[已验证: system/memory/lmkd/lmkd.cpp:107–115,2607–2627,4105–4106 @ android-17.0.0_r1]

这里的“最重”跟 `dumpsys meminfo` 的 `TOTAL PSS` 排名可能不同。`proc_get_heaviest()` 遇到同档只有一个候选时直接返回。需要比较时，它读 `/proc/<pid>/statm` 第二列的 RSS 页数；如果还能读到 `/proc/<pid>/dmabuf_pss`，就把这个字节数除以系统页大小，取整后加到 RSS 页数上。`statm` 的 RSS 统计可能滞后，这个数只用于排序，终止后能回收的物理内存量要另找依据。[已验证: system/memory/lmkd/lmkd.cpp:1073–1097,1126–1147,2294–2326 @ android-17.0.0_r1；kernel/common/Documentation/filesystems/proc.rst:221–224,301–309 @ android17-6.18-2026-06_r6]

我们排查硬件推理进程退出时，把 lmkd 终止日志里的 RSS、匿名 RSS、交换空间、`dmabuf_pss` 和 `dmabuf_rss` 放在一起看。后两项有个容易误判的地方：`kill_one_process()` 读不到哪一项，就把那一项记为 0。看到 0，有可能是没读到，dma-buf 占用仍然可能存在。复现时要趁进程还在，核对 `/proc/<pid>/dmabuf_pss` 和 `/proc/<pid>/dmabuf_rss` 是否存在，以及 lmkd 能否读取。[已验证: system/memory/lmkd/lmkd.cpp:1126–1147,2498–2519,2556–2575 @ android-17.0.0_r1]

把推理拆到另一个进程后，我们要分别记录两个 PID 的进程状态、`adj` 和内存。推理占用增加会加重系统压力，进程也不会因此得到“AI 保护”。即使是系统推理服务占用了大量内存，先被终止的也可能是当时 `adj` 更高的其他进程，具体还要看设备策略和候选进程。

## 4.10.10 一套可执行的测量方法

### 第一步：画出 PID、UID 与 fd 所有权

我们先按进程列出资源的创建者和使用者：

- 包名、PID、UID 和 SELinux 安全域；
- AMS 进程状态、`oom_score_adj` 和绑定关系；
- 模型文件、SharedMemory、HardwareBuffer 的创建者与持有者；
- 会话结束后由谁关闭 fd、解除映射并释放会话。

多进程问题没有这张表，很容易把调用方内存、服务内存和共享页重复相加。

### 第二步：记录推理阶段

我们至少划分：

1. 进程启动；
2. 推理运行时与硬件后端委托器初始化；
3. 模型打开与映射；
4. 首次缺页或预热；
5. 提示词预填充；
6. 逐 token 解码与 KV 缓存增长；
7. 会话释放；
8. 进程退后台、冻结和解冻；
9. 进程退出。

进程存活期间，把每个阶段的延迟与同一时段各 PID 的 RSS、PSS、匿名页、文件映射、交换空间和 dma-buf 记录对齐。退出前留最后一份样本，退出后查仍持有共享对象的其他进程。原 PID 的采样中断，不表示共享页和驱动缓冲区都释放了。

### 后台样本先分清页面与共享引擎

采后台样本时，我们先把单个页面的生命周期和共用资源的使用范围分开来看。`onPause()`、`onStop()` 描述的是单个 Activity 的状态。在同一应用内打开另一个 Activity，也可能触发旧 Activity 的这些回调。多窗口模式下，paused Activity 仍可能可见。Android 10 起，系统还允许多个 Activity 同时处于 resumed 状态。

所以单个页面停下来，只能说明这个 Activity 停了。整个应用有没有退后台、共享资源还有没有人在用，要看汇总后的应用状态。汇总应用状态时，“没有 resumed Activity”和“没有可见容器”也是两回事，释放共享资源前仍要确认实际使用者。[已验证: frameworks/base/core/java/android/app/Activity.java, 424-445, 2683-2708 @ android-17.0.0_r1]

FlutterBoost 的一篇项目复盘记录了这种误判：多个容器共用一个引擎，首页打开另一个 Flutter 页面时，首页也会经历 `onPause → onStop`。作者在这个时机停止共用引擎的渲染，结果新页面不出帧；手动 detach 还破坏了容器栈记录。页面生命周期和共用资源的使用范围是两回事，按前者释放，就会影响仍在使用引擎的其他容器。[来源: 2026-12-06-77126937-后台内存 827MB，我一行业务逻辑都没.md]

该项目随后用 `Application.ActivityLifecycleCallbacks` 汇总 Activity 状态，把释放范围收窄到地图 PlatformView、图片缓存等可重建资源。作者观察到，`onPageHide` 到来时引擎仍能出帧，可以先让地图移出 Widget 树并完成 dispose，随后引擎再进入 paused。原文没有列出 Android、Flutter 或 FlutterBoost 的具体版本，也未附完整实现；这套释放时序是否成立，需要对照实际框架版本确认，节省幅度也要重新测量。[来源: https://juejin.cn/post/7712693734223675419]

测量这类应用时，我们分别覆盖应用内页面切换、按 Home 退后台、返回前台，以及分屏窗口间的焦点切换，把 Activity 回调、引擎状态及地图 dispose/重建记录放在同一时间线上。按 PID 采集 `dumpsys meminfo`，对比 TOTAL PSS、Graphics 和原生堆，同时确认返回后页面能出帧、地图和手势可用。内存下降与界面可用性要一起验收，避免重现“清理资源时把其他容器也停掉”的故障。[来源: https://juejin.cn/post/7712693734223675419][已验证: frameworks/base/core/java/android/app/Activity.java, 424-445, 2683-2708 @ android-17.0.0_r1]

### 第三步：组合使用测量工具

可用的设备侧命令包括：

```shell
adb shell dumpsys meminfo <package-or-pid>
adb shell dumpsys activity processes
adb shell cat /proc/<pid>/status
adb shell cat /proc/<pid>/smaps_rollup
adb shell cat /proc/<pid>/oom_score_adj
```

同一推理阶段按 PID 采样，把 `smaps_rollup` 的 `Pss`、`SwapPss` 和 `dumpsys meminfo` 的 `TOTAL PSS` 分列。`App Summary` 如果显示 `TOTAL SWAP (KB)`，说明这次没有拿到按比例分摊的换出量，它和 `TOTAL SWAP PSS` 是两回事。排查共享内存时还要留意，底层共享内存对象换出的页可能计入映射的 `Swap`，却不计入该映射的 `SwapPss`。[已验证: frameworks/base/core/java/android/app/ActivityThread.java:3960–3970 @ android-17.0.0_r1；kernel/common/Documentation/filesystems/proc.rst:542–545,617–629 @ android17-6.18-2026-06_r6]

`/proc` 的可见性受用户版本（user build）、adb 权限和 SELinux 限制，读取失败时先核对这三项，指标本身并不因此消失。cgroup 路径也由设备配置决定，我们先从进程的 `/proc/<pid>/cgroup` 查找归属，而不把路径硬编码成 `/dev/memcg/<uid>`。

Perfetto 中可启用：

- `linux.process_stats`：采样各进程的统计值；
- `linux.sys_stats`：观察系统内存与虚拟内存计数；
- `android.heapprofd`：默认采样 `malloc/free`（及 `new/delete`）的原生堆分配与释放；
- Binder、线程调度、缺页和 lmkd 相关的 ftrace/atrace 跟踪事件。

heapprofd 从 Android 10 起可用。量产 `user` 构建中，目标应用须声明 `<profileable android:shell="true"/>` 或启用 `debuggable`，不满足条件的请求会得到空 profile。`userdebug` 构建也有禁止分析的关键系统服务。某台设备上的系统或厂商推理服务是否可采样，要按目标逐个确认。[来源: https://perfetto.dev/docs/data-sources/native-heap-profiler#heapprofd-targets]

没采到模型加载时的分配，还要看采样从哪一刻开始。按进程名从启动阶段采集，Java 应用在 Zygote 特化早期的部分分配仍可能漏掉；附加到已运行的进程时，从发出请求到采样生效也有间隔。最好在加载模型前开始采集，并把后端初始化时间和采样区间对齐。[来源: https://perfetto.dev/docs/data-sources/native-heap-profiler#startup-profiling]

Android 12 起，heapprofd 还可以通过 `heaps: "com.android.art"` 配置采样 Java/ART 分配。它记录的是对象创建时的分配调用栈，对象随后何时释放或被 GC 回收要靠别的手段看。存活对象的保留关系，看的还是 ART 堆转储。默认原生堆采样同样覆盖不了只读模型文件映射的全部驻留页，也替代不了 dma-buf 和加速器驱动统计。Java 堆分析应按问题组合 ART 堆转储、分配采样或 `dumpsys meminfo`。[来源: https://perfetto.dev/docs/data-sources/native-heap-profiler#art-allocation-profiling]


## 4.10.11 设计评审清单

### 进程与隔离

- 推理代码需要故障隔离、权限隔离，还是只需要避免主进程出现 RSS 峰值？
- `:inference` 同 UID 是否满足威胁模型？
- 隔离服务所需的文件、Binder 服务和硬件节点是否都经过明确授权？
- 调用方退出、服务被终止或进程被冻结后，会话能否安全取消或重建？

### 数据传递

- Binder Parcel 是否能稳定保持在建议的 64 KiB 以下？
- 大数据能否改为 SharedMemory、HardwareBuffer 或 URI？
- SharedMemory 发送前是否已经解除可写映射并降为只读？
- 谁负责 fd、映射、同步栅栏和会话的最终释放？
- 接收方是否会再复制、解压或重排，导致所谓共享失去效果？

### 内存预算

- 权重计算是否包含量化元数据与运行时副本？
- KV 缓存是否按 `kv_heads`、token、批大小和数据类型计算？
- 预填充、逐 token 解码和多会话峰值是否分别测量？
- 文件页、匿名页、交换空间、dma-buf 和驱动内存是否分开记录？
- MemoryLimiter 是否启用，生产设备的厂商配置是什么，目标包是否被豁免？

### 安全

- 共享句柄发送前是否验证 Binder 调用身份与用户隔离？
- URI 授权、App Functions 权限和允许列表是否覆盖预期调用者？
- 可回放的生成式 UI 描述是否记录 schema、revision 和生成时业务版本，避免旧生成结果覆盖新状态或让智能体恢复到错误的 UI 上下文？[来源: https://juejin.cn/post/7675633667490267179]
- 共享区是否可能残留上一会话的敏感内容？
- 参数长度、偏移量、格式、版本和取消时序是否做了防御性校验？

## 4.10.12 源码索引

| 主题 | Android 17 / API 37 源码 |
| --- | --- |
| 驻留页的映射计数与 PSS 分摊 | [`smaps_account()`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/task_mmu.c#932)、[`fs/proc/internal.h`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/fs/proc/internal.h#164)、[`proc.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst#488) |
| 模型文件页缓存与私有写入 | [`filemap_fault()`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/mm/filemap.c#3534)、[`smaps` 的 `Anonymous`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst#518) |
| `TOTAL PSS`、换出量与 memtrack | [`ActivityThread.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/ActivityThread.java#3960)、[`Debug.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/Debug.java#425)、[`android_os_Debug.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_os_Debug.cpp#192)、[`getTotalPss()`](https://developer.android.com/reference/android/os/Debug.MemoryInfo#getTotalPss())（API 5 起，单位 kB） |
| SharedMemory 映射、保护和关闭语义 | [`frameworks/base/core/java/android/os/SharedMemory.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/SharedMemory.java) |
| SharedMemory 原生层创建 | [`frameworks/base/core/jni/android_os_SharedMemory.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/android_os_SharedMemory.cpp) |
| Binder 接收映射大小 | [`frameworks/native/libs/binder/ProcessState.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/binder/ProcessState.cpp) |
| Binder 推荐 IPC 大小 | [`frameworks/base/core/java/android/os/IBinder.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/IBinder.java) |
| 大事务失败语义 | [`frameworks/base/core/java/android/os/TransactionTooLargeException.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/TransactionTooLargeException.java) |
| 服务 A/B 分组中的内存样本条件 | [`frameworks/base/services/core/java/com/android/server/am/psc/OomAdjusterImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/psc/OomAdjusterImpl.java)，`SERVICE_ADJ` 分支 |
| HardwareBuffer 格式、用途与 CPU 同步 | [`frameworks/base/core/java/android/hardware/HardwareBuffer.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/hardware/HardwareBuffer.java)、[`frameworks/native/libs/nativewindow/include/android/hardware_buffer.h`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/nativewindow/include/android/hardware_buffer.h)，`AHardwareBuffer_allocate/lock/unlock` |
| CursorWindow 远端只读与动态分配 | [`frameworks/base/core/java/android/database/CursorWindow.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/database/CursorWindow.java)、[`frameworks/base/libs/androidfw/CursorWindow.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/libs/androidfw/CursorWindow.cpp) |
| App Functions 服务保护与多服务路由 | [`frameworks/base/core/java/android/app/appfunctions/AppFunctionService.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionService.java)、[`AppFunctionManagerServiceImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerServiceImpl.java)、[`ServiceHelperImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/ServiceHelperImpl.java) |
| App Functions API 版本与执行入口 | [`AppFunctionManager` API reference](https://developer.android.com/reference/android/app/appfunctions/AppFunctionManager)、[`AppFunctionService` API reference](https://developer.android.com/reference/android/app/appfunctions/AppFunctionService)、[`AppFunctionManager.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionManager.java) |
| 请求和响应 Parcelable 格式 | [`ExecuteAppFunctionRequest.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/ExecuteAppFunctionRequest.java)、[`ExecuteAppFunctionResponse.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/ExecuteAppFunctionResponse.java) |
| App Functions 文档的内联/共享区域传输 | [`GenericDocumentWrapper.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/GenericDocumentWrapper.java)、[`frameworks/native/libs/binder/Parcel.cpp`](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/binder/Parcel.cpp)，`writeBlob()` |
| 调用资格校验 | [`frameworks/base/services/appfunctions/.../CallerValidatorImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/CallerValidatorImpl.java) |
| Android 17 响应 URI 授权 | [`AppFunctionUriGrant` API reference](https://developer.android.com/reference/android/app/appfunctions/AppFunctionUriGrant)、[`AppFunctionUriGrant.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/app/appfunctions/AppFunctionUriGrant.java)、[`AppFunctionManagerServiceImpl.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/appfunctions/java/com/android/server/appfunctions/AppFunctionManagerServiceImpl.java) |
| MemoryLimiter 状态映射、交换限制与推理服务豁免 | [`frameworks/base/services/core/java/com/android/server/am/MemoryLimiter.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java)、[`frameworks/base/services/core/jni/com_android_server_am_MemoryLimiter.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp) |
| lmkd 终止目标选择与 dma-buf 统计 | [`system/memory/lmkd/lmkd.cpp`](https://android.googlesource.com/platform/system/memory/lmkd/+/android-17.0.0_r1/lmkd.cpp) |
| 隔离进程 / 隔离计算进程策略 | [`system/sepolicy/private/isolated_app.te`](https://android.googlesource.com/platform/system/sepolicy/+/android-17.0.0_r1/private/isolated_app.te)、[`isolated_compute_app.te`](https://android.googlesource.com/platform/system/sepolicy/+/android-17.0.0_r1/private/isolated_compute_app.te) |
| cgroup 内存归属与进程迁移 | [`kernel/common/Documentation/admin-guide/cgroup-v2.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/cgroup-v2.rst)，Memory Ownership，`android17-6.18-2026-06_r6` |
| Binder 缓冲区分配 | [`kernel/common/drivers/android/binder_alloc.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_alloc.c)，`android17-6.18-2026-06_r6` |
| heapprofd 准入与 ART 分配采样 | [Perfetto 官方文档](https://perfetto.dev/docs/data-sources/native-heap-profiler)，Target processes、ART Allocation Profiling |
| arm64 GKI 的 Binder 构建配置 | [`gki_defconfig`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/arch/arm64/configs/gki_defconfig#667)、[`drivers/android/Makefile`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/Makefile)、[`binder/Makefile`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder/Makefile) |
| Binder 实现选择与挂载时的回退 | [`binder_pick.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_pick.c#53)、[`binderfs.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binderfs.c#758)、[`rust_binder_main.rs`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder/rust_binder_main.rs#321)、[`kernel/params.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/params.c#830) |
| C 与 Rust Binder 的请求和回复分配 | [`binder.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder.c#3595)、[`transaction.rs`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder/transaction.rs#142)、[`thread.rs`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder/thread.rs#1133) |
| Binder 按需分配物理页与 `smaps` 读数 | [`binder_alloc.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_alloc.c#362)、[`process.rs`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder/process.rs#1059)、[`page_range.rs`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder/page_range.rs#106)、[`proc.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst#445) |

## 4.10.13 小结

- Android 17 没有通用的智能体进程类别；应先确认内存由哪个 PID、UID、cgroup 和驱动持有。
- `:inference` 提供地址空间与故障隔离，但通常仍使用应用 UID；敏感代码需要评估隔离服务。
- libbinder 的接收映射约为 1 MiB，由进程内并发事务共享。映射长度和驻留量是两回事，64 KiB 也只是单笔 IPC 的建议大小。[已验证: frameworks/native/libs/binder/ProcessState.cpp:48,621–626；frameworks/base/core/java/android/os/IBinder.java:193–208 @ android-17.0.0_r1；kernel/common/Documentation/filesystems/proc.rst:445–489 @ android17-6.18-2026-06_r6]
- SharedMemory 通过 fd 共享同一组页面；`setProtect()`、映射和 fd 必须分别管理。
- HardwareBuffer 能否避免复制，取决于双方格式、用途、HAL 导入和同步协议。
- ContentProvider 与 App Functions 提供访问控制和业务协议，大块数据仍应使用 URI、fd 或共享缓冲区。
- 预生成/缓存 A2UI 这类生成式 UI 描述属于应用层数据物化：它能把实时模型调用拆到后台生命周期，但读入、解析和智能体状态恢复后的内存仍按持有进程记账，和 Android 平台的内存共享语义是两回事。[来源: https://juejin.cn/post/7675633667490267179]
- 估算权重、KV 缓存和工作区时，把每份分配对应到文件映射、堆、dma-buf 或驱动记录。同一份权重只算一次，按用途和存储位置分别去数就会重复。峰值要看同一时刻有哪些副本。
- MemoryLimiter 从厂商 XML 选配置，源码中的 4 GiB/2 GiB 内存和 2 GiB/2 GiB 交换空间只是测试值。确认目标包是否豁免，再对照 `dumpsys activity` 的开关与 cgroup 实际限额。高水位事件本身说明不了进程是否被终止；还要查 `anon + shmem + swap` 是否超限、AMS 是否收到终止请求。
- lmkd 不识别“AI”标签。进程状态、`oom_score_adj`、设备策略、当时的进程集合与内存压力共同决定结果。
