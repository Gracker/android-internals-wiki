---
title: MTE 与 GWP-ASan Native 内存安全检测
chapter: '20.11'
section: '20.11'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2027-01-02'
last_verified_against: AOSP android-17.0.0_r1 framework, Bionic, Scudo, GWP-ASan, linker, debuggerd and Perfetto; android17-6.18-2026-06_r6 kernel; Android Developers, AOSP and Perfetto docs; android-14.0.0_r1 and android-15.0.0_r1 GWP-ASan defaults
last_idle_audit_at: '2027-01-02T22:41:33+08:00'
confidence: medium-high
tags:
- mte
- gwp-asan
- memtag
- native-crash
- stability
- security
related_chapters:
- '4.4'
- '10.1'
- '15.3'
- '20.3'
- '23.3'
consolidated_from:
- src/part5-app/ch20-stability/23-gwp-asan-probabilistic-memory-safety-android17.md
sources:
- type: official
  path: https://source.android.com/docs/security/test/memory-safety/arm-mte
- type: official
  path: https://source.android.com/docs/security/test/memory-safety/mte-configuration
- type: official
  path: https://developer.android.com/ndk/guides/arm-mte
- type: official
  path: https://developer.android.com/ndk/guides/memory-debug
- type: official
  path: https://developer.android.com/ndk/guides/gwp-asan
- type: official
  path: https://source.android.com/docs/security/test/memory-safety/mte-reports
- type: official
  path: https://source.android.com/docs/core/tests/debug/native-memory
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/Zygote.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/com_android_internal_os_Zygote.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/malloc_common.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/libc_init_mte.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/heap_tagging.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp
- type: aosp-kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/arch/arm64/kernel/mte.c
- type: internal-reference
  path: 2026-07-16-android17-gwp-asan-recoverable-sourcecode.md
  role: Supporting GWP-ASan dispatch and recoverable-debuggerd notes; numeric defaults are checked against AOSP android-17.0.0_r1 sources
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_common_dynamic.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/private/bionic_globals.h
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/include/malloc.h
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/platform/bionic/malloc.h
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/android_mallopt.cpp
- type: aosp
  path: https://android.googlesource.com/platform/external/scudo/+/android-17.0.0_r1/standalone/combined.h
- type: aosp
  path: https://android.googlesource.com/platform/external/gwp_asan/+/android-17.0.0_r1/gwp_asan/guarded_pool_allocator.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-14.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-15.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp
- type: aosp-kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/arch/arm64/memory-tagging-extension.rst
- type: aosp-kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/arch/arm64/tagged-pointers.rst
- type: aosp-kernel
  path: https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst
- type: official
  path: https://source.android.com/docs/security/test/scudo
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: official
  path: https://developer.android.com/tools/dumpsys
- type: official
  path: https://developer.android.com/ndk/guides/hwasan
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker_debuggerd_android.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/crash_dump.cpp
last_review_finalize_at: '2026-08-26T08:59:48+08:00'
last_body_apply_at: '2026-08-26T07:15:59+08:00'
note: 'Consolidated-source availability: source page not present in the current vault as of 2026-08-14; its retained content is consolidated here'
---

# MTE 与 GWP-ASan Native 内存安全检测

MTE（Memory Tagging Extension，内存标记扩展）会把一部分 Native 内存的越界和释放后访问，转换成可以识别的 `SIGSEGV` 信号。所以我们把它同时当作安全缓解和稳定性诊断手段：错误会更早终止进程，静默内存破坏随之减少；代价是短期内应用崩溃数可能上升。我们的目标因此是发现、定位并修复内存安全缺陷，MTE 崩溃数下降应当是修复带来的结果。

> 源码基线：平台与用户空间（内核之外运行的系统库和应用代码） Android 17 / API 37 / `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。

Android 12 的内核和用户空间堆分配器已经支持 MTE，NDK 应用指南则从 Android 13 起列出“部分设备可用”。某台 Android 12 商用设备能否为应用启用 MTE，仍要以该设备的实测为准。

MTE 要跑起来，得靠 Arm64 硬件、内核、进程配置、内存映射属性和分配器几方协作，manifest 里的一行配置只是这条链路的起点。我们先弄清楚 MTE 在检查什么，再看它管不到的地方，然后顺着 manifest 一路走到分配器，最后看怎样读报告、怎样分批启用，以及抽样式检测器 GWP-ASan 怎么和它配合。

## MTE 检查的对象与盲区

我们先看 MTE 检查的对象。MTE 以 16 字节为一个 allocation granule（分配标记粒度），每个粒度保存一个 4-bit allocation tag（内存标签），指针则携带 logical tag（指针标签）。CPU 读写启用了 MTE 的内存映射时比较这两种标签，对不上就按当前检查模式报告错误。

Android 默认使用 Scudo（加固型 Native 分配器），部分低内存设备仍使用 jemalloc。在由 Scudo 管理并启用了 MTE 的标准 Native heap 上，我们能发现两类缺陷：

- heap buffer overflow / underflow（堆缓冲区上溢 / 下溢）跨越到不同标签的粒度；
- use-after-free（释放后继续访问）：Scudo 可以在释放时更换内存标签。只要旧指针的标签与当前内存标签不匹配，即使这块内存还没重新分配，访问也能触发检查。

覆盖范围按存储类型分三类，启用条件各不相同：

<!-- gracker-diagram: a217-01-tag-comparison -->
![CPU 比较指针标签与内存粒度标签](../../assets/diagrams/ch20/a217-01-tag-comparison.png)

图：标签不匹配按有效模式报告；同粒度内越界、相同标签碰撞和未受保护映射仍可能漏掉。

| 存储 | 只设置 `android:memtagMode` 是否足够 | 补充条件 |
| --- | --- | --- |
| 标准 Native heap（原生堆） | 支持 MTE 的 arm64 进程可以请求 `sync` 或 `async`，无需重新编译堆访问代码 | 走 Bionic/Scudo 的堆标记路径 |
| 自定义 allocator（内存分配器）/ 自建映射 | 不足 | 映射需要 `PROT_MTE`，带标签的分配按 16 字节对齐，分配器负责设置指针和内存标签；旧 CPU 不支持 MTE 指令，只在启用 MTE 时执行这些指令 |
| Native stack / globals（原生栈 / 全局变量） | 不足 | 需要编译器插桩、ELF（Native 二进制文件格式）标记，以及动态链接器和运行时库支持 |

Java/Kotlin 对象仍由 ART（Android 运行时）管理，32 位进程、未启用 MTE 的映射和不配合的自定义分配器则落在上述堆检查范围之外。

栈走的是另一条路。应用从 Android 14 QPR3（第三次季度平台更新）起可以使用 Stack MTE（原生栈标记），前提是除了为应用启用 MTE，还要用新版 NDK 重新编译并插桩。NDK 指南明确要求这类插桩包仅用于调试，而且只能在支持 MTE 的设备上运行；正式包只开启堆检查时，这套插桩可以省掉。

标签只有 4 位，最多能表示 16 个值。释放后重新分配可能碰巧拿到相同标签；越界如果还在同一个 16 字节粒度内，CPU 比较的也仍是原来的标签。NDK 工具对比里约 1/16 的漏检率，对应的是标签碰撞这一类情况，具体概率还取决于分配器的标签策略；同粒度越界、未启用 MTE 的映射或一次运行中的全部缺陷，这个数都套不上去。报告里没有 MTE 错误，只说明这次没有发现。

MTE 管的是访问有没有违反标签约束，堆大小不在它的统计之内。想知道“哪些调用栈分配得最多”，我们用 heapprofd（低开销的抽样堆分析器），分开看采样期间的总分配量和仍未释放的字节数。它从 Android 10 起可用，在 `user` 系统上，目标应用需要允许性能分析（`profileable`）或调试（`debuggable`）。`dumpsys meminfo` 看的是进程在某一刻的内存占用，输出字段可能随系统版本变化；有读取权限时，`/proc/<pid>/smaps` 可以细看每段映射的占用。后两者都只给占用，不涉及分配调用栈。

## `android:memtagMode` 的四个值

请求写在 manifest 里：应用可在 `<application>` 或 `<process>` 上写 `android:memtagMode`。进程级的 `off`、`sync`、`async` 覆盖应用级设置；进程级写 `default` 或不填，会继续读应用级设置。例如，应用请求 `sync`，子进程写 `default`，这个子进程继承的仍是 `sync`。各值的请求语义和建议用途见下表：

| 值 | 请求语义 | 建议用途 |
| --- | --- | --- |
| `off` | 不请求 MTE 访问检查 | 尚未完成 MTE 测试或明确不启用的进程 |
| `default` | 进程级先继承应用级；两级都没有明确请求时再看兼容性开关和平台默认值 | 事件记录中不能直接写成 off |
| `sync` | 请求同步检查 | 调试包、实验室和小范围诊断包 |
| `async` | 请求异步检查，并允许设备按 CPU 首选模式增强 | 充分测试后的正式发布候选 |

下面这份 debug manifest 只让 debug 变体请求 SYNC。把它放在 `app/src/debug/AndroidManifest.xml`，调试策略就不会进入普通发布包：

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
    <application
        android:memtagMode="sync"
        tools:replace="android:memtagMode" />
</manifest>
```

依赖库 manifest、构建类型和产品变体都可能改变合并结果，所以我们确认应用请求时，以 merged manifest（构建工具合并后的 manifest）为准。

写进 manifest 的值还只是请求。创建进程时，`Zygote.decideTaggingLevel()` 还要检查硬件和系统能力：设备缺少 MTE 时，SYNC 或 ASYNC 请求会降级到 TBI（Top Byte Ignore，CPU 忽略指针最高字节）或 NONE（不启用标签）。降到 TBI 时，Bionic 仍可以在释放时检查标签，但 CPU 不再逐次检查内存访问。即使硬件支持，最终检查模式也可能受系统属性和逐 CPU 策略影响。

## SYNC、ASYNC 与 ASYMM

选模式之前，我们先抓住主线：三种模式的区别在于何时报告标签不匹配、报告能否定位到出错的指令。常规配置下进程会终止；平台诊断用的 Permissive MTE 是可恢复的例外，恢复由平台处理，应用仍应保留系统信号处理流程。

### SYNC

SYNC（同步检查）会在发生标签不匹配的内存读写指令处终止进程：

```text
signal 11 (SIGSEGV), code 9 (SEGV_MTESERR)
```

这时 PC（Program Counter，程序计数器）通常指向出错的指令，fault address（触发信号的地址）指向访问的内存。进程配置为 SYNC 时，Scudo 还会开启分配和释放调用栈记录，帮助判断是释放后访问、上溢还是下溢。同步检查和记录调用栈都有开销，Scudo 的 ring buffer 和 stack depot 容量也有限，旧记录可能被覆盖。所以 SYNC 更适合测试与定向诊断。

AOSP 的设备配置指南明确要求，生产设备上的 `Android.bp` 和 `AndroidManifest.xml` 不要写 `sync`。发布时请求 `async`，设备可以通过逐 CPU 首选模式加强检查。AOSP 的平台指南也提到，安全优先的关键系统进程可以考虑 SYNC。对处理大量不可信输入的进程，安全、性能和业务团队要结合实测评估开销；调试包的结论在这里只作参考。

### ASYNC

ASYNC（异步检查）发现标签不匹配后允许程序暂时继续执行，到下一次进入内核附近才终止：

```text
signal 11 (SIGSEGV), code 8 (SEGV_MTEAERR)
```

读 ASYNC 报告时，有几件事要提前知道。一次 `SEGV_MTEAERR` 可以对应一次或多次标签不匹配；内核把 `si_addr` 置为 0，tombstone 的 `fault addr` 显示为 `-------`，这个 0 是内核置进去的，和空指针访问是两回事。报告里的栈可能落在后续的系统调用、定时器中断或无关的 Native 调用上。ASYNC 适合在充分测试后用于正式版本，开销较低，能报告发生过 MTE 错误，但往往还得用 SYNC 复现才能定位。

<!-- gracker-diagram: a217-04-sync-async-timing -->
![SYNC 的访问现场与 ASYNC 的报告点不同](../../assets/diagrams/ch20/a217-04-sync-async-timing.png)

图：SYNC 常见 SEGV_MTESERR，可用当前 PC 与地址定位；ASYNC 常见 MTEAERR，当前栈可能只是延迟报告点。

### ASYMM

ASYMM（非对称检查）对读访问做同步检查，对写访问做异步报告。它是 Armv8.7-A 的 CPU 能力，manifest 里没有对应的可填值。

应用请求 ASYNC 时，Bionic 会把 `PR_MTE_TCF_ASYNC | PR_MTE_TCF_SYNC` 交给内核；若内核不接受组合值，再退回单独 ASYNC。设备可在启动时通过 `/sys/devices/system/cpu/cpu*/mte_tcf_preferred` 为每个 CPU 配置 `async`、`sync` 或 `asymm`。线程迁移到不同 CPU 后，有效检查行为可能随首选模式变化。

请求模式与有效模式可能不一致，我们记录时要抓住两个要点：

- manifest 的 `async` 先记为 `requested_mode=async`；`effective_mode=async` 要等实测之后再写；
- ASYNC 请求在某个 CPU 上被增强为 SYNC 时，错误现场可能更精确，但进程并未按 SYNC 配置分配器，分配 / 释放调用栈仍未必可用。

普通应用这一侧，`asymm` 没有公开的请求值，每次访问所在 CPU 的最终首选模式也没有可靠的 API 可读。所以事件上报要保留原始 `tagged_addr_ctrl`（线程的 tagged-address 控制位）或 tombstone（系统生成的 Native 崩溃报告）记录，并允许 `effective_mode=unknown`。

## 从 manifest 到 Scudo 的生效路径

把这条链路从头走一遍，我们就知道 manifest 里的值在哪一步变成分配器的行为。Java 应用创建进程时，标准堆的初始检查级别由这条路径决定：

```text
merged AndroidManifest.xml
  -> ApplicationInfo / ProcessInfo.memtagMode
  -> Zygote.getRequestedMemtagLevel()
  -> Zygote.decideTaggingLevel()
  -> runtimeFlags MEMORY_TAG_LEVEL_*
  -> native SpecializeCommon()
  -> mallopt(M_BIONIC_SET_HEAP_TAGGING_LEVEL, ...)
  -> Bionic SetHeapTaggingLevel()
  -> Scudo 管理标准 Native heap tag
```

顺着链路往下看，`Zygote.getRequestedMemtagLevel()` 依次考虑平台为指定包设置的覆盖值、`<process>`、`<application>`、兼容性开关和平台默认值。`decideTaggingLevel()` 再检查 MTE/TBI 硬件能力；`userdebug` 或 `eng` 调试系统还可能通过平台属性把 ASYNC 请求升为 SYNC。

`system_server` 侧会调用 `Zygote.getMemorySafetyRuntimeFlags()` 计算内存安全标志：目标 `instructionSet` 非空且不是 `arm64` 时，跳过 MTE/TBI 标记；为空时按调用侧已检测的能力继续判断。这里的 `Zygote` 是工具类名，实际应用进程的 fork 仍由 Zygote 进程执行。

Native `SpecializeCommon()` 把运行时标志映射到 `M_HEAP_TAGGING_LEVEL_TBI`、`ASYNC`、`SYNC` 或 `NONE`，再调用 `mallopt(M_BIONIC_SET_HEAP_TAGGING_LEVEL, ...)`。Bionic 的 `malloc_common.cpp` 在锁保护下调用 `SetHeapTaggingLevel()`，标准分配器随后按该级别管理堆标签。


这条链路发生在进程创建阶段，所以 manifest 决定的是启动请求：新版本改了 manifest，要等进程重新创建才会按新配置启动。进程已经在运行时，能否调整标准堆的检查级别，要看它当前处在哪一级。

从 Android 12（API 31）起，Scudo 支持 `mallopt(M_BIONIC_SET_HEAP_TAGGING_LEVEL, ...)`，已经启用 MTE 的进程可以在 ASYNC 和 SYNC 之间来回切换；切到 NONE 之后，本进程内就停在 NONE，TBI 和 ASYNC、SYNC 之间也没有互相切换的路径。`mallopt()` 返回 1 表示成功，0 表示失败，做定向诊断时我们要记下返回值，再核对线程状态。切到 SYNC 只会开启后续的栈记录，之前没采集的分配栈补不回来。

## 怎样确认支持与请求状态

我们分两步确认：先看设备是否具备 MTE，再看正在运行的进程实际请求到了什么模式。两步都要实测，型号名单只能当参考，官方推荐先检查：

```shell
adb shell grep -w mte /proc/cpuinfo
```

出现 `mte` 说明当前内核向用户空间公布了对应 CPU 能力。有些设备默认未启用，但允许在开发者选项里打开 MTE 后重启。这是实验性配置，可能影响性能或稳定性，不建议日常使用。没有这个选项，只表示设备不支持这种开启方式。

对正在运行的测试进程，可用 debuggerd（Android 的 Native 崩溃转储服务）查看 `tagged_addr_ctrl`：

```shell
adb shell debuggerd 12345 | grep tagged_addr_ctrl
```

把 `12345` 换成测试进程的 PID（进程号）。ASYNC 请求若允许逐 CPU 自动增强，输出应同时包含 `PR_MTE_TCF_ASYNC` 和 `PR_MTE_TCF_SYNC` 对应位。我们从这个字段读到的是线程允许的模式集合；某次内存访问最终采用的模式，要另行确认。

应用代码若用 `prctl(PR_GET_TAGGED_ADDR_CTRL)` 检查，得到的也只是调用线程的状态：任意地址映射是否带 `PROT_MTE`、其他线程和其他 CPU 此刻是否同一模式，都要另外核对。


官方设备清单会更新。我们建议工程记录保存设备实测能力、build fingerprint（系统构建指纹）和 MTE 启动方式，型号只作为分组字段。

## 分批启用：按发布版本和进程控制

要让原来以 NONE 或 TBI 启动的进程用上 MTE，我们按版本和进程分批发布。提交到 Google Play 之前，先在支持 MTE 的设备上充分测试，否则有些严重问题可能到用户启用 MTE 后才暴露。

1. debug 与内部测试包使用 SYNC，覆盖 Native 代码的单测、集成测试和长稳场景；
2. 单独制作 canary build（只交给少量用户验证的候选包），或通过 Play 分阶段发布请求 ASYNC；
3. 多进程应用先选择 Native 风险高、业务可恢复的独立进程；
4. 观察稳定性、安全收益和性能后再扩大版本覆盖；
5. 出现不可接受的回归时停止扩大发布。已经装出去的版本，暂停分发回退不了；这时要发布更高 `versionCode` 的修正版，在其中关闭目标进程 MTE 或回退相关代码，并等待进程重新创建。

远程配置在这一步仍然有用：它可以关闭高风险 Native 功能、降低并发、展示原生错误页或阻止用户进入问题页面。应用如果接入了 `mallopt()`，可以按需让已启用 MTE 的进程从 ASYNC 切到 SYNC 做诊断。下发配置本身改不了 manifest，把 NONE 切到 ASYNC 这一步它也做不到。


发布前要具备：

- 精确的 Build ID（每份 ELF 二进制的构建标识）与未剥离符号归档；
- 只负责一次 fatal signal（会终止进程的致命信号）采集的 Native 崩溃方案；
- tombstone 或系统进程退出记录的保留与解析；
- 关键状态的进程外持久化，能够承受 MTE 主动终止；
- 同一 workload（可重复的测试负载）下 off、SYNC 与正式发布配置的性能/功耗对照；
- 按进程、ABI（应用二进制接口，也就是 32/64 位和指令集）、设备能力和发布版本分组的停用依据。

SYNC 测试除了“正常路径”，还要覆盖不可信输入解析、跨语言 ownership（对象由谁创建、持有和释放）、异步回调、取消、对象池、JNI 引用、线程退出、热更新资源和第三方 `.so` 动态库。

## 怎样阅读崩溃报告

拿到报告，我们先按 `si_code` 区分这次错误是同步还是异步上报；至于当前 PC 有没有定位价值，manifest 里的 `async` 本身回答不了这个问题。

| 证据 | SYNC / `SEGV_MTESERR` | ASYNC / `SEGV_MTEAERR` |
| --- | --- | --- |
| 当前 PC | 接近错误访问指令 | 常是延迟报告点 |
| fault address（错误地址） | 通常可用于定位 | 不提供，按地址缺失记录 |
| access type（读或写） | 可从指令和报告分析 | 通常未知 |
| allocation/free stack（分配 / 释放栈） | 取决于分配器是否记录、历史是否保留以及错误类型 | 通常没有 |
| 栈顶 fingerprint（聚合特征） | 可结合 Build ID 使用 | 不适合作为根因特征 |

SYNC 报告我们优先读取：

1. `Cause: [MTE]` 列出的候选原因和错误类型；
2. 错误地址、指针标签与内存标签；
3. faulting PC 的 Build ID、relative PC（模块内相对地址）和反汇编；
4. 分配 / 释放调用栈；
5. 涉及对象的线程与所有权关系。

同步报告可以定位到出错指令，但 CPU 不知道指针原来属于哪次分配。Android 会根据地址、标签、近期释放记录和附近仍存活的分配推断 `Cause`。同一地址反复复用后，报告有时会列出多个候选，最可能的排在前面。我们从第一项查起，用调用栈和对象生命周期逐一核对。释放后访问可能同时有分配栈和释放栈；仍存活的缓冲区发生上溢或下溢时，没有释放栈是正常的。

ASYNC 报告我们先用它确认受影响版本、进程、设备与业务入口；归并时当前 PC 只作参考。下一步可以在已启用 MTE 的受控进程中切到 SYNC 后重跑相同负载，或用同一版本的 SYNC 诊断包复现。


## APM 事件字段

APM（Application Performance Monitoring，应用性能监控）里的每个 MTE 事件，至少要保留下面这些字段：

| 字段组 | 内容 |
| --- | --- |
| 信号 | signal、`si_code`、错误地址是否存在、有地址时保留原始值与可用标签位 |
| 模式 | manifest / 应用兼容性开关请求值、运行期切换记录（如有）、`tagged_addr_ctrl`、由报告推断的错误模式、推断置信度 |
| 二进制 | ABI、`.so` 动态库、Build ID、relative PC、符号版本 |
| MTE 报告 | `Cause: [MTE]`、访问类型、分配 / 释放调用栈是否存在 |
| 进程 | 进程名、线程名、前后台、进程存活时长 |
| 设备 | build fingerprint、API、内核版本、MTE 能力、CPU/SoC（芯片型号） |
| 业务 | 去敏入口、分批发布版本、Native 模块、最近一次安全 checkpoint（可恢复业务状态） |
| 质量 | tombstone / APM 来源、截断状态、符号化状态、重复事件 ID |

聚合时我们按报告质量分层：

- SYNC：优先用 faulting Build ID + relative PC 归组，再结合已核实的错误类型和分配 / 释放栈细分，并保留尚未排除的其他候选原因；
- ASYNC：按应用版本、进程、Native 模块、设备族、业务入口和时间相关性归为候选组，并保留低置信度标记；
- 未符号化：先把 Build ID 匹配做完，聚合时避开库内绝对地址；
- 同一事件多来源：以稳定事件 ID 去重，保留 tombstone 与应用采集结果的差异。

报告 MTE 崩溃率时，我们要写清分母用的是用户数、会话数还是进程启动次数。启用初期崩溃增加，可能是以前隐藏的缺陷暴露了，所以我们验证修复时，在相同负载下对比修复前后的版本，核对设备分组、检查模式和采集覆盖，再看同一组错误的发生率；仅凭报告数下降，还判断不了缺陷已经修复。

## 与 Native 崩溃采集器协作

MTE 错误以 `SIGSEGV` 进入 Native 崩溃采集体系。debuggerd 使用 `SA_SIGINFO` 接收信号信息和上下文，设置 `SA_ONSTACK` 以便在有备用信号栈时使用它；`SA_EXPOSE_TAGBITS` 请求内核保留错误地址中支持的标签位，整个高字节是否都有效它并不保证，异步报告缺失的地址它也补不回来。

应用侧我们要守住几条规矩：

- 致命信号只由一个采集器负责，避免多个 SDK 反复覆盖信号处理配置；
- 信号处理函数不分配堆内存、不做完整符号化、不发网络请求；
- 原样保存 `siginfo_t`（信号信息）和 `ucontext_t`（寄存器与线程上下文）中的可用字段；
- 不盲目调用注册顺序和安全性未知的旧处理函数，也不尝试从 MTE 错误恢复业务执行；
- 保留系统默认终止和 debuggerd/tombstone 生成路径；
- ASYNC 报告里，信号处理函数看到的当前 PC 应记为延迟报告点，而非“内存破坏发生点”。

第三方采集器必须用受控故障验证，我们要把这几类都跑一遍：SYNC 释放后访问、SYNC 越界、ASYNC 错误、栈溢出和多线程同时崩溃。每个用例都要核对应用报告、系统 tombstone、Build ID 和上传结果。对 MTE 用例，另查 `si_code` 和地址是否符合对应的上报方式。


## 性能、兼容性与“误报”

MTE 的开销受 CPU 实现、检查模式、分配栈记录、分配行为和测试负载影响，任何单一百分比都只能当参考；我们自己的结论，要用同一个正式版本、相同设备电源状态和相同测试负载测出来，比较这几项：

- 启动、交互和长任务时延分布；
- CPU time、功耗与温升；
- 内存占用和分配器行为；
- Native 崩溃、ANR（Application Not Responding，应用无响应）、业务失败与进程重启；
- 不同进程和设备档位的差异。

MTE 标签不匹配通常表示进程违反了 tagged-memory（带标签内存）的访问约束，所以我们先按真实错误对待，再检查归因过程。归因过程可能出错的几处是：把 ASYNC 报告点当作访问点、使用了不匹配的符号版本、自定义分配器没有遵循标签语义，或旧代码破坏了指针高位。要修的是线索指向的那处内存使用错误；屏蔽检查只是让报告消失。

第三方 `.so` 也运行在同一进程中，所以启用前要把 SDK 清单和 MTE 设备测试做完。遇到更新不了、又持续触发缺陷的 SDK，短期可以隔离进程，或者交付更高 `versionCode` 的修正版来回退相关代码、关闭该进程 MTE；吞掉 `SIGSEGV` 换来的只是报告消失。

## 平台与内核的分工

平台与内核各自负责不同部分：

| 层 | 责任 |
| --- | --- |
| Arm CPU | 标签比较与 SYNC / ASYNC / ASYMM 错误行为 |
| kernel `arch/arm64/kernel/mte.c` | 带标签地址控制、各 CPU 首选模式与线程状态管理 |
| Android Zygote | 应用 / 进程请求值、兼容性开关与硬件能力决策 |
| Bionic/Scudo | 标准 Native heap 标签与诊断信息 |
| 动态链接器 / 编译器 | 栈和全局变量插桩，以及 ELF 元数据 |
| debuggerd | 信号上下文、tombstone 与 MTE 报告 |

拿到报告排查时，我们先按这张表把责任落到具体一层。至于设备厂商内核、SoC 的 MTE 模式性能和发布配置，仍要结合系统构建指纹与实测结果确认。


## GWP-ASan：抽样保护少量堆分配

MTE 用硬件标签检查受保护内存映射的访问，GWP-ASan（名称来自 “GWP-ASan Will Provide Allocation SANity”）走了另一条路：它从 Native 堆分配中抽样，把少量对象放进 guarded pool（由不可访问页面包围的受保护内存池）。两者都能发现释放后访问和越界，只是命中范围、成本和报告含义各不相同，正式版本可以组合使用。组合的时候，两份覆盖率各记各的，“内存安全百分比”这样的合计数字没有依据。

### 两层抽样与覆盖面

一个对象有没有受到 GWP-ASan 保护，我们分两步判断：先看这次进程启动是否启用了 GWP-ASan，再看这次分配是否拿到了 guarded slot（受保护池中的对象槽位）。`always` 默认让每次启动都通过进程抽样，后面还得成功安装分派表、抽中具体分配并拿到空槽。

Bionic 里我们先认清几个默认值：`SYSTEM_PROCESS_OR_SYSTEM_APP` 和 `APP_MANIFEST_DEFAULT` 的进程抽样分母默认为 128，`APP_MANIFEST_ALWAYS` 默认为 1。进程启用后，`SampleRate=2500` 是分配级抽样分母，`MaxSimultaneousAllocations=32` 是每个进程同时可占用的保护槽上限；`Recoverable` 默认是 `true`。这些默认值都可能被系统配置覆盖。

<!-- gracker-diagram: a217-12-gwp-two-sampling -->
![GWP-ASan 先选进程启动，再选少量分配](../../assets/diagrams/ch20/a217-12-gwp-two-sampling.png)

图：Android 17 普通应用走 `default` 分支时，进程抽样分母默认为 128，分配抽样分母为 2500，最多 32 个槽位。系统属性可以覆盖这些设置。抽样比例和某个缺陷的发现概率是两回事。

看 `gwp_asan_dispatch` 这张表，`malloc` 和 `calloc` 的包装函数会调用 `GuardedAlloc.shouldSample()`；没抽中，或抽中了但请求太大、池里没有空槽，就交给下一层分配器。`realloc` 先判断旧指针是否属于受保护池，`posix_memalign` 和 `aligned_alloc` 在这张表里直接指向原生分配器。所以我们估算覆盖面时，分配调用的总数里只有一部分是抽样机会。（来源：[gwp_asan_wrappers.cpp](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp)）

NDK 指南列出的应用条件是 `targetSdkVersion >= 30`（面向 Android 11 / API 30 或更高版本）。`<process>` 上的 `always` 或 `never` 优先于 `<application>`；进程级写 `default` 或不填，仍要看应用级设置。没有其他配置覆盖时，普通应用的 `android:gwpAsanMode` 有三种请求：

| 值 | 语义 | 适用范围 |
|---|---|---|
| `never` | 对该应用或进程关闭 GWP-ASan | 已有明确兼容问题时使用 |
| `default` 或未填写 | Android 13 及以下对普通应用关闭；Android 14+ 使用约 1% 启动命中的 Recoverable GWP-ASan | Android 14+ 的正式版本基线 |
| `always` | 每次进程启动都请求启用，仍只抽样部分分配；Android 14 及以下默认不可恢复，Android 15 起默认可恢复 | 测试包、内部日常使用包或小范围候选包 |

[NDK 指南](https://developer.android.com/ndk/guides/gwp-asan)把 `always` 下检测到错误的结果写成进程终止。判断具体版本时还得看 [Bionic 的模式定义](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/platform/bionic/malloc.h#155)：[Android 14](https://android.googlesource.com/platform/bionic/+/refs/tags/android-14.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp#253) 只给应用的可恢复抽样分支打开 `Recoverable`，[Android 15](https://android.googlesource.com/platform/bionic/+/refs/tags/android-15.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp#253) 起 `always` 也默认打开。排查时我们把启动请求和故障后是否退出分开记录。

Bionic 在 `app_process` 启动时跳过 GWP-ASan 初始化，避免 Zygote 的一次抽样影响所有子进程。应用进程创建时，`Zygote.decideGwpAsanLevel()` 根据进程、应用和平台策略计算标志；普通应用走默认分支时，`SpecializeCommon()` 还会检查 `persist.device_config.memory_safety_native.gwp_asan_recoverable_apps`，这个开关默认开启，关闭时传入 `APP_MANIFEST_NEVER`。

随后，`android_mallopt(M_INITIALIZE_GWP_ASAN, ...)` 通过 `EnableGwpAsan()` 进入 `MaybeInitGwpAsan()`。Bionic 还会读取系统属性和环境变量，连 `never` 请求也可能被覆盖。所以我们用合并后的 manifest 确认请求，再看进程里实际装了哪张分派表。

进程抽样通过后，Bionic 还要检查默认分派表是否已被占用。安装成功时，`gwp_asan_dispatch` 成为默认分派表，`prev_dispatch` 指向下一层原生分配器，不需要改写 ELF 的导入跳转项。应用如果装了自己的 `malloc` 拦截器，还要检查安装顺序和实际的分派链。（来源：[gwp_asan_wrappers.cpp](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp)；[malloc_common_dynamic.cpp](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_common_dynamic.cpp)）

例如，`malloc_debug`、`malloc_hooks` 或 heapprofd 如果已经占用默认分派表，`MaybeInitGwpAsan()` 就会返回 `false`，即使应用请求了 `always`。先装 GWP-ASan 再装这些工具则可以共存。做实验时我们记下安装顺序和分派表状态，必要时分开复现。（来源：[gwp_asan_wrappers.cpp](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp)）

<!-- gracker-diagram: a217-14-dispatch-order -->
![GWP-ASan 是否装入分派链取决于抽样与安装先后](../../assets/diagrams/ch20/a217-14-dispatch-order.png)

图：其他 default dispatch 已经先装好时，GWP 初始化可以直接返回；GWP 先装，则可以兼容后装的 heapprofd/debug/hooks。

### 受保护槽位怎样暴露错误

每次成功进入受保护池的分配占用一个槽位。越界访问落到邻近的 guard page（权限设为不可访问的保护页）时会触发错误。对象正常释放后，槽位的页面恢复为不可访问，直到槽位被复用；在这段时间内，旧指针再访问这块内存也会触发错误。debuggerd 从 metadata（分配器保存的诊断元数据）中读取分配 / 释放线程和可用的调用栈，写入 Native 崩溃报告。

它也有明确的盲区：

<!-- gracker-diagram: a217-15-guarded-slot -->
![保护页与释放后隔离暴露抽样对象的非法访问](../../assets/diagrams/ch20/a217-15-guarded-slot.png)

图：越界跨进 guard page，或者访问已释放的隔离槽，可触发；仍落在可访问区域内的越界、未抽中的对象或槽位复用则可能漏掉。

- 未被抽中的内存分配不受保护；
- 越界仍落在槽位可访问范围内时可能不触发；
- 槽位复用会缩短某个旧地址的可诊断窗口；
- 直接 `mmap`、自研 arena（批量管理对象的内存区域）、栈 / 全局变量和 GPU 缓冲区不属于同一分配器路径；
- 普通内存泄漏不会因为对象长期未释放而自动触发 GWP-ASan。

保护页跟随系统页大小，所以 16 KB 页设备上的虚拟地址布局和固定内存成本可能不同，需要我们单独测量。这是保护页机制带来的工程影响，仅此而已：单凭页大小，推不出槽位数量或抽样率会自动变成 4 KB 页设备的四分之一。报告里应记录实际页大小、ABI、Build ID 和进程配置。

### Recoverable 模式下的事件处置

从 Android 14（API 34）起，按平台默认策略，普通应用约有 1% 的进程启动会启用 Recoverable GWP-ASan。这个比例只说明启动时的抽样情况，推算不出会被报告的错误次数。

首次出现可恢复错误时，debuggerd 先调用 Bionic 提供的 pre-crash hook，再生成报告。退出信号处理函数前，debuggerd 调用 post-crash hook，让分配器处理对应的故障槽，进程可以继续运行。

在应用的可恢复路径上，`debuggerd_handle_gwp_asan_signal()` 用 `first_crash_mutex` 和 `static bool first_crash` 限制完整报告的次数：同一进程只有首次可恢复的 GWP-ASan 错误走完整的 tombstone / DropBoxManager 流程，后续再进入这条路径时只执行 pre/post hook。应用自己注册的 `SIGSEGV` 处理函数收不到这类信号。（来源：[gwp_asan_wrappers.cpp](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp)；[debuggerd_handler.cpp](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)）

“进程没有立刻退出”只是表象。发生释放后访问或越界之后，官方把后续行为定义为不确定，所以 Recoverable GWP-ASan 事件仍应进入稳定性指标、去重、告警和高优先级修复队列；支付、写入等有副作用的操作，都不要因为进程继续运行就自动重试。

<!-- gracker-diagram: a217-16-recoverable-first-report -->
![平台恢复先报告再处理槽位，进程内后续错误不重复完整输出](../../assets/diagrams/ch20/a217-16-recoverable-first-report.png)

图：first_crash 锁限制了完整报告的次数；进程继续运行，业务状态未必有效，副作用也不要自动重放。

Recoverable GWP-ASan 与 Permissive MTE 最后都会把 `process_info.recoverable_crash` 设为 true，让进程免于按普通 fatal signal 终止，但两者的入口条件不同：Permissive MTE 看 `SEGV_MTESERR` / `SEGV_MTEAERR` 与 `is_permissive_mte()`；GWP-ASan 则要求 `SIGSEGV` 带有 fault address，且 Bionic 注入的 `NeedsGwpAsanRecovery(si_addr)` 确认地址属于 guarded pool。所以我们做 APM 分类时要把两条路径分开：拿到一条可恢复的 `SIGSEGV`，它走的是哪条，按上面的入口条件判断。（来源：[debuggerd_handler.cpp](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)）


### 报告、聚合与修复

读一份 GWP-ASan 报告，我们先看错误类型、错误地址与槽位范围、分配 / 释放栈、访问线程、模块 Build ID 和 relative PC。分配与释放栈是靠 frame pointer（栈帧指针）低成本记下来的，所以 64 位应用要保留 frame pointer，避开 `-fomit-frame-pointer`；32 位报告则通常缺少这两类调用栈。采样、元数据生命周期、栈回溯或符号缺失也会让字段不完整，遇到缺失值就按缺失原样记录。

Bionic 把 `gwp_asan_state` 和 `gwp_asan_metadata` 指针放进 `libc_shared_globals`。动态链接器把这两个地址交给 debuggerd，信号处理器随进程信息一起发给 `crash_dump`。如果报告里缺少 GWP-ASan 元数据，我们先确认这次启动是否被抽中、分派表是否安装成功，再核对出错的分配是否进入受保护池以及 tombstone 是否完整。只有地址没有函数名时，还要检查符号归档。（来源：[debuggerd_handler.cpp](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)；[bionic_globals.h](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/private/bionic_globals.h)）

聚合键可以使用：

```text
error type
+ allocation top stable frames
+ deallocation top stable frames
+ faulting module/function
+ app build / ABI / module Build ID
```

绝对地址、线程 ID 和完整错误文本都不适合充当长期聚合特征。同一个事件可能在应用 SDK、tombstone、退出记录或 Play 平台各留下一份不同的记录，要按启动 ID、时间、信号、Build ID 与关键栈帧把它们关联起来，并保留来源之间的差异。

应用可以通过 `ActivityManager.getHistoricalProcessExitReasons()`（API 30 起）查自己的近期记录，Android 17 的 [AppExitInfoTracker](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/services/core/java/com/android/server/am/AppExitInfoTracker.java#333) 也可能把可恢复的 Native 错误记为 `REASON_CRASH_NATIVE`。看到这个值，我们先结合同一次启动的进程记录和 tombstone，区分可恢复事件与致命崩溃，再决定是否给进程退出次数加一。另外，每个进程最多一份完整的可恢复 GWP-ASan 报告，报告数和错误次数要分开记。

`ApplicationExitInfo.getTraceInputStream()` 从 API 30 起可用，从 Android 12（API 31）起才支持为 `REASON_CRASH_NATIVE` 返回 tombstone protobuf（二进制结构化数据）。历史记录只保留最近一批，tombstone 还可能被其他应用的新报告覆盖。即使查到了记录，流也可能是 `null`。

先用 Build ID 匹配符号，再用 `always`、HWASan 或 MTE SYNC 的受控构建尝试复现。释放后访问要查谁分配、谁释放，异步任务或容器为什么还持有旧地址。遇到越界，则要对照分配大小、访问偏移和读写长度，核对这次访问是否越出了分配范围。


### MTE、GWP-ASan 与其他工具的分工

| 工具 | 强项 | 不负责 |
|---|---|---|
| GWP-ASan | 低成本地在正式版本概率捕获堆释放后访问 / 越界 | 普通泄漏、全部内存分配 |
| MTE | 硬件标签检查与安全缓解，支持受控的正式版本策略 | 精确引用关系、保证检测同一标记粒度内的越界 |
| HWASan（Hardware-assisted AddressSanitizer，编译期插桩检测器） | 在 64 位 Arm 测试或内部日常使用包中检测堆、栈与全局变量错误 | 低开销地长期运行在全部正式版本 |
| heapprofd | 按分配调用栈统计抽样分配、释放与尚未释放的字节；不采集 free 的调用栈 | 判定释放后访问或越界 |
| Scudo | 加固系统分配器并检查部分分配器一致性错误 | 判断业务对象由谁持有，或给出泄漏根因 |

用 HWASan 复现时，Android 13 及以下需要专用系统镜像；Android 14 起，`debuggable` 应用可以用 `wrap.sh`，只是它和 `android:useAppZygote` 互斥，需要保留这个设置时仍走专用镜像方案。构建时使用新版 NDK，使用 libc++ 时选择共享库。具体要求见 [NDK 的 HWASan 指南](https://developer.android.com/ndk/guides/hwasan)。

Android 14+ 的正式版本通常保留 `default`，用分阶段发布观察命中率、进程启动分母、致命 / 可恢复事件、符号完整率和业务影响；Android 13 及以下的 `default` 对普通应用仍是关闭状态。`always` 只用于能承受额外虚拟地址、内存成本、进程终止或可恢复后状态不确定风险的范围。发布报告则必须同时写清进程启动覆盖与内存分配抽样，“没有命中”和“没有缺陷”是两回事。

## 发布检查表

- [ ] 合并后的 manifest 中每个进程的 `memtagMode` 已确认
- [ ] MTE 诊断使用 arm64 进程，设备已实测支持 MTE；GWP-ASan 也可用于 32 位进程
- [ ] 标准堆、自定义分配器、栈与全局变量的覆盖范围没有混写
- [ ] 调试包的 SYNC 已覆盖高风险 Native 场景
- [ ] 启用 MTE 的正式包请求 `async`，不包含仅供调试的栈插桩版本
- [ ] 初次启用按版本和进程分批发布；运行期切换 SYNC / ASYNC 只用于已启用 MTE 的进程
- [ ] Build ID、符号、tombstone 与事件去重可用
- [ ] SYNC 和 ASYNC 使用不同聚合规则
- [ ] 致命信号采集器不会破坏 debuggerd 语义，可恢复的 GWP-ASan 事件与进程退出分开统计
- [ ] 性能、功耗、应用崩溃与业务恢复都完成对照
- [ ] 更高 versionCode 修正版的交付、进程重建与关键状态恢复已经演练

## 源码与官方资料

- [Android 17 `Zygote.java`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/com/android/internal/os/Zygote.java)
- [Android 17 `com_android_internal_os_Zygote.cpp`](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/jni/com_android_internal_os_Zygote.cpp)
- [Android 17 Bionic `malloc_common.cpp`](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/malloc_common.cpp)
- [Android 17 Bionic `libc_init_mte.cpp`](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/libc_init_mte.cpp)
- [Android 17 Bionic `heap_tagging.cpp`](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/heap_tagging.cpp)
- [Android 17 linker globals 实现](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker.cpp)
- [Android 17 debuggerd handler](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)
- [Android 17 kernel arm64 MTE](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/arch/arm64/kernel/mte.c)
- [Android NDK：Arm MTE](https://developer.android.com/ndk/guides/arm-mte)
- [AOSP：Arm MTE](https://source.android.com/docs/security/test/memory-safety/arm-mte)
- [AOSP：MTE configuration](https://source.android.com/docs/security/test/memory-safety/mte-configuration)
- [AOSP：Understand MTE reports](https://source.android.com/docs/security/test/memory-safety/mte-reports)
- [Android NDK：memory error debugging](https://developer.android.com/ndk/guides/memory-debug)
- [Android NDK：GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan)
- [AOSP：调试 Native 内存使用](https://source.android.com/docs/core/tests/debug/native-memory)
- [`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [Android 17 Bionic GWP-ASan allocator](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/gwp_asan_wrappers.cpp)
- [Android 17 Bionic malloc 初始化](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_common_dynamic.cpp)
- [Android 17 Bionic `libc_shared_globals`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/private/bionic_globals.h)
- [Bionic 堆标记级别与 API 版本](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/include/malloc.h#336)、[Scudo 适用范围](https://source.android.com/docs/security/test/scudo)与[分配历史](https://android.googlesource.com/platform/external/scudo/+/android-17.0.0_r1/standalone/combined.h)
- [arm64 MTE 信号语义](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/arch/arm64/memory-tagging-extension.rst)与[地址标签保留条件](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/arch/arm64/tagged-pointers.rst)
- [heapprofd 分配调用栈](https://perfetto.dev/docs/data-sources/native-heap-profiler)、[dumpsys meminfo](https://developer.android.com/tools/dumpsys#meminfo) 与 [smaps](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst)
- [Android 17 `android_mallopt`](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/libc/bionic/android_mallopt.cpp) 与 [GuardedPoolAllocator](https://android.googlesource.com/platform/external/gwp_asan/+/android-17.0.0_r1/gwp_asan/guarded_pool_allocator.cpp)
- [动态链接器传递诊断信息](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker_debuggerd_android.cpp#41) 与 [`crash_dump` 读取进程信息](https://android.googlesource.com/platform/system/core/+/android-17.0.0_r1/debuggerd/crash_dump.cpp#346)
- [ActivityManager 进程历史查询](https://developer.android.com/reference/android/app/ActivityManager#getHistoricalProcessExitReasons(java.lang.String,int,int))

## 小结

用 MTE 时，我们要一直把四件事摆在前面：

1. manifest 记录的是应用请求，CPU 的最终检查模式要另行确认；
2. 堆、自定义分配器、栈与全局变量需要不同的启用条件；
3. SYNC 报告适合定位，ASYNC 报告更适合发现问题和用于正式版本缓解；
4. 修改 manifest 要等进程重建；已经启用 MTE 的 Scudo 进程可以在 SYNC 和 ASYNC 之间切换，一旦切到 NONE，本进程内就停在这一级。

排查新增的 MTE `SIGSEGV` 时，用 Build ID 匹配符号，再把 tombstone、模式记录、设备实测能力和业务入口对起来。异步报告里的栈顶只作延迟报告点看，别直接当成错误访问点。

GWP-ASan 要分开记录这次进程启动是否启用、具体分配是否进入受保护池。Android 14 起，普通应用按默认策略只在少量启动中使用可恢复模式。`always` 每次启动都请求启用，仍只抽样部分分配；从 Android 15 起它也默认可恢复。统计时要核对设备配置和进程是否退出。没有报告，说明不了代码没有内存缺陷。
