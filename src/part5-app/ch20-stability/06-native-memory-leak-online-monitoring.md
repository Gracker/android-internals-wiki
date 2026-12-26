---
title: Native 内存泄漏的线上分层监控
chapter: '20.6'
section: '20.6'
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
tags:
  - native
  - memory-leak
  - malloc
  - scudo
  - mallinfo
  - monitoring
  - online
related_chapters:
- '20.3'
- '20.11'
- '20.12'
- '23.3'
- '26.13'
last_draft_polish_at: '2026-08-03T15:35:11+08:00'
last_verified: '2026-12-26'
last_verified_against: Android 17 public docs verified 2026-12-26 / android-17.0.0_r1 / android17-6.18-2026-06_r6
last_idle_audit_at: '2026-12-26T14:46:18+08:00'
verification_scope_note: Android 17 r1 源码及内核文档；Android 17 小版本的公开接口按官方文档区分，未在设备上执行内存限制命令。
last_review_finalize_at: '2026-08-29T12:35:17+08:00'
last_body_apply_at: '2026-08-29T11:19:37+08:00'
confidence: high
sources:
- type: aosp
  path: bionic/libc/include/malloc.h @ android-17.0.0_r1
- type: aosp
  path: external/scudo/standalone/wrappers_c.inc @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/jni/android_os_Debug.cpp @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/MemoryLimiter.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/jni/com_android_server_am_MemoryLimiter.cpp @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerShellCommand.java @ android-17.0.0_r1
- type: aosp
  path: packages/modules/Profiling/service/java/com/android/os/profiling/ProfilingService.java @ android-17.0.0_r1
- type: aosp
  path: packages/modules/Profiling/service/java/com/android/os/profiling/Configs.java @ android-17.0.0_r1
- type: aosp
  path: external/perfetto/src/trace_processor/tables/profiler_tables.py @ android-17.0.0_r1
- type: aosp
  path: external/perfetto/protos/perfetto/trace/profiling/profile_packet.proto @ android-17.0.0_r1
- type: aosp
  path: system/memory/libmeminfo/androidprocheaps.cpp @ android-17.0.0_r1
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits
- type: official
  path: https://source.android.com/docs/core/perf/memory-limiter
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/reference/android/app/MemoryBudgetManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: official
  path: https://developer.android.com/ndk/guides/memory-debug
---

# Native 内存泄漏的线上分层监控

排查 Native 内存问题时，我们手里有好几个数字：`malloc` 尚未释放的字节、allocator（内存分配器） 向内核映射的页、进程的 RSS（Resident Set Size，当前驻留在物理内存中的页）、按共享比例分摊后的 PSS（Proportional Set Size），以及 GPU 或 dma-buf（让进程与硬件驱动共享缓冲区的内核机制） 占用。它们各自回答不同的问题，很少能靠其中一条曲线就给泄漏定性。要是把这些数字笼统叫作“Native Heap”，也就是由 `malloc`、`new` 等接口管理的本地堆，告警之间会互相矛盾，定位也容易走偏。本文讨论普通三方应用可以部署的分层监控方法。

> 源码基线：Android 17 / API 37 / AOSP `android-17.0.0_r1`，内核 `android17-6.18-2026-06_r6`。涉及 Android 10—16 的内容仅用于说明接口演进和兼容性差异。

## 1. Android 17 的 App Memory Limits

做线上 Native 内存监控，我们得先弄清系统这一层会给进程加什么约束、在什么条件下结束进程，否则告警曲线和退出记录对不上。Android 17 引入了 App Memory Limits（应用内存限制）：在实施该机制的设备上，它约束应用的内存用量，与应用的 `targetSdkVersion` 无关。系统会尝试回收内存，这时应用可能先遇到分配变慢，进程不一定退出。这样做是为了降低整体内存压力，减少关键前台进程和缓存进程因低内存而被回收的机会。

应用能查到自己的上限吗？`android-17.0.0_r1` 没有提供这样的公开 API；[AOSP 指南](https://source.android.com/docs/core/perf/memory-limiter) 按内核报告的 `MemTotal` 和进程可见性列出标准档位，具体限制要看设备上生效的配置。

要到 [Android 17 QPR2（API 37.2）](https://developer.android.com/topic/performance/memory/app-memory-budgets) 才有 [MemoryBudgetManager](https://developer.android.com/reference/android/app/MemoryBudgetManager) 可以直接查预算。兼容旧系统时，先确认 `SDK_INT >= 36`，再用 `SDK_INT_FULL` 和 `Build.VERSION_CODES_FULL.CINNAMON_BUN_2` 比较。`getPackageBudgetBytes()` 查同一 UID 下所有进程共用的预算，`getProcessBudgetBytes()` 只查调用进程的单独预算；后者返回 `LIMIT_IS_DISABLED` 时，整个 UID 仍可能受限。预算不保证能分配到相应大小的内存，系统统计这部分用量时也不计入 Native 图形缓冲区和 DMA-BUF。按场景切换等节点查询即可，别逐帧轮询。

在启用该机制的构建中，`MemoryLimiter` 跟随 AMS（Activity Manager Service，活动管理服务）的进程生命周期和状态变化调整限制。哪些进程会被豁免，`r1` 代码和现行文档写的判断依据不同：`r1` 的 `updateIsReady()` 直接检查 PID、UID 和包名豁免，拒绝小于 `FIRST_APPLICATION_UID`（10000）的 UID；现行 AOSP 指南则按用户内的应用 ID（`uid % 100000`）判断，低于 10000 的核心进程和指定的默认设备端沙盒推理服务包不受平台限制。所以排查多用户设备时，只看完整 UID 会误判。

进程状态到档位的映射，[Android 17 r1 源码](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java) 和现行文档也有一处差别。`r1` 把 `PERSISTENT`/`PERSISTENT_UI` 归为 unrestricted，`TOP`/`BOUND_TOP`/`IMPORTANT_FOREGROUND`/`TOP_SLEEPING` 归为 visible，`FOREGROUND_SERVICE`、`IMPORTANT_BACKGROUND`、`SERVICE`、`RECEIVER`、`HOME`、`LAST_ACTIVITY` 等归为 not visible；`CACHED_*` 在 `r1` 中单列为 cached，传给控制器的是 `Limits(LIMIT_IS_IGNORED, LIMIT_IS_DISABLED)`。现行 [AOSP 指南](https://source.android.com/docs/core/perf/memory-limiter) 则把缓存进程列入 not-visible 档。调试时看到 cached 状态，只把它当作限制档位，进程是否已经冻结或完成回收要另行确认。

配置路径上还有一处版本差异需要单独记下。AOSP 文档把标准配置文件写成 `/system/etc/memory-limiter-config.xml`，XML 数值单位为 MiB；首个 AOSP 标签 `android-17.0.0_r1` 的 `MemoryLimiter.CONFIG_PATH` 则硬编码 `/vendor/etc/memory-limiter-config.xml`。所以调试时我们先记录设备 build fingerprint（系统构建指纹），用设备上的 `am memory-limiter status` 和镜像里的实际文件核对，再决定以哪条路径为准——两条路径在不同构建上未必一致。[AOSP Memory Limiter 指南](https://source.android.com/docs/core/perf/memory-limiter)；[Android 17 r1 源码](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java)


限制具体靠 JNI（Java Native Interface，Java 与 C/C++ 的调用桥） 操纵进程所属的 cgroup v2，也就是 Linux 按进程组统计和约束 CPU、内存等资源的接口来执行。`r1` 中可观察的 cgroup 文件名如下，调试时可以直接引用：[AOSP Memory Limiter 指南](https://source.android.com/docs/core/perf/memory-limiter)；[Android 17 r1 源码](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp)

- `memory.high`：设置内存高水位；越过后会触发直接回收并减慢新的内存分配，但允许用量短时超过该值；
- `memory.swap.max`：设置 swap 用量上限；swap 是被换出的匿名页，Android 设备通常由压缩内存设备 zram 承载；
- `memory.swap.current`：读取当前 swap 用量；
- `memory.stat`：读取 `anon`（匿名内存）与 `shmem`（共享内存）；
- `memory.events`：观察 `memory.high` 事件。

`memory.events` 里的 `high` 计数增加，表示内核因越过高水位而让进程节流、参与直接回收；这时内核可以回收干净的文件页、换出非活跃匿名页。越过 `memory.high` 本身不会触发内核 OOM killer，它只说明进程碰到了高水位，有没有泄漏要靠后面的分配栈和生命周期记录来判断。

还有一处容易踩的坑：部分 Java 注释和日志把 swap 的限制文件称作 `memory.swap.high`，JNI 开启 swap 监控后写入的却是 `memory.swap.max`。应用侧别依赖具体的 cgroup 文件名。

系统判定异常的逻辑是这样的：`r1` 的 native 监测代码在 `memory.high` 事件已触发、AnonSwap 尚未触发时进入 `isRed()`，轮询 `memory.stat` 中的 `anon + shmem`，再加上 `memory.swap.current`；当组合阈值有效且合计值超过该阈值时，才向 Java 的 `onLimitExceeded()` 报告 `LIMIT_TYPE_ANON_SWAP`。这里没有要求 swap 必须先耗尽。

触发之后，我们要分开看两件事：

- **诊断数据。** 在相关开关开启、包名可用时，`r1` 会报告 `TRIGGER_TYPE_ANOMALY`（API 37）。[ProfilingService](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/ProfilingService.java) 对这类内存异常检查触发器注册和专用限流条件，尝试新采集一份 Java 堆转储，无需已有的后台 trace；应用要通过 `registerForAllProfilingResults()` 注册全局监听器接收结果。采集可能失败，即使成功，Java 堆转储里也没有 heapprofd 的 Native 分配栈。其他异常的采集方式见[触发式剖析指南](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)。
- **进程去向。** `r1` 在这个分支先请求解除限制，随后投递延迟约 30 秒的 `MESSAGE_KILL`，不等剖析结果；处理消息时仍要检查 `mDisableKill`。调试时看 `am memory-limiter status` 里的 `killing`，线上则要核对退出记录，把触发时间和退出时间分开记。

[Android 17 的退出原因](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits) 随小版本变化：Android 17.0 和 QPR1 用 `REASON_OTHER` 加描述中的 `MemoryLimiter:AnonSwap` 识别，[`getDescription()`](https://developer.android.com/reference/android/app/ApplicationExitInfo#getDescription()) 可能返回 `null`，文本格式也没有跨设备、跨版本的稳定性保证；到了 API 37.2 的 Android 17 QPR2，新增了 [`REASON_MEMORY_LIMITER`](https://developer.android.com/reference/android/app/ApplicationExitInfo#REASON_MEMORY_LIMITER)（值为 17），匹配该原因码就够了。

下面的示例按时间从新到旧检查本包最多 16 条历史记录。为了能用 API 37.0 的 SDK 编译，示例用本地常量表示 API 37.2 公布的原因码。历史记录保存在环形缓冲区里，没找到匹配项时，更早的退出依然可能发生过。

```kotlin
private const val MEMORY_LIMITER_REASON_37_2 = 17

fun findRecentMemoryLimiterExit(context: Context): ApplicationExitInfo? {
    if (android.os.Build.VERSION.SDK_INT < 37) return null
    val am = context.getSystemService(ActivityManager::class.java) ?: return null
    return am.getHistoricalProcessExitReasons(
        context.packageName,
        0,
        16
    ).firstOrNull { exit ->
        when (exit.reason) {
            MEMORY_LIMITER_REASON_37_2 -> true
            ApplicationExitInfo.REASON_OTHER ->
                exit.description?.contains("MemoryLimiter:AnonSwap") == true
            else -> false
        }
    }
}
```

找到的第一条匹配记录未必对应上次退出。我们要按进程名、退出时间关联当时保存的应用版本和内存时间序列，持久化已上报记录，避免重启后重复上报。上报时还要带上 ABI（Application Binary Interface，用于区分 arm64-v8a 等二进制架构）、设备型号、前后台状态和运行时长。

即使确认进程因内存限制退出，匿名 `mmap`、线程栈、共享内存和分配器页都可能参与增长；这一步只是把退出归因到了内存限制，`malloc` 泄漏的定性要等后面几节的分配栈和生命周期记录。

<!-- gracker-diagram: a212-03-limiter-exit -->
![异常取证与延迟退出不保证都得到 profile](../../assets/diagrams/ch20/a212-03-limiter-exit.png)

图：`r1` 的退出描述能辅助定位 MemoryLimiter 路径。历史记录按进程、时间和版本去重，定性 `malloc` 泄漏还需要分配栈和资源生命周期方面的信息。

拿到测试设备后，先确认构建和限制状态，别把其他设备上的 `manual` 参数照搬过来：

```shell
adb shell getprop ro.build.fingerprint
adb shell am help
adb shell am memory-limiter status
```

`manual <pid> <limit>` 的单位，两份文档的说法也不一样。[Android 17 应用文档](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits) 把它的整数单位写成 MB，[AOSP 的 manual 说明](https://source.android.com/docs/core/perf/memory-limiter#manual) 则按字节解释无后缀的 `512`，`512MB` 才表示 512 MiB；只有小于 20 的无后缀整数才按 MiB 兼容处理。两份文档都用 `max` 解除限制、`none` 清除手动覆盖。没有核实设备解析规则前，不要用 `512` 试探单位。

到了 `r1` 镜像上，[命令解析器](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java) 的帮助写的是 RAM 百分比，`setManualLimit()` 却把整数乘以 `1 MiB`（1,048,576 字节）。例如 `adb shell am memory-limiter manual <pid> 512` 把 512 MiB 分别传给内存和 swap 两个参数；这只是下发给两个参数的阈值，进程用到 512 MiB 时会不会退出，还要看系统的回收和后面的异常判定。

JNI 在未开启 swap 监控时跳过 swap 上限写入。`r1` 不接受 `512MB` 或 `max`，还会把 `none` 对应的 `-1` 乘以 `1 MiB`，导致 native 层忽略更新。`status` 列出的是默认档位和开关，某个 PID（进程 ID）的手动值有没有生效，得另行确认。

`adb shell am memory-limiter ignore <uid>` 用于临时忽略指定 UID（Android 用户标识符）。`r1` 处理手动配置消息时也检查 `shouldIgnore(uid)`，别在忽略该 UID 时下发手动值。用过 `ignore`，测试结束时记得执行 `adb shell am memory-limiter ignore none`，即使脚本中途失败也要清理。它只清除忽略设置。要让 `r1` 测试进程重新取得默认限制，可在清理后重启目标进程。

设备未启用 MemoryLimiter 时，手动设置不会生效。测试里我们要确认两件事：监控数据能在退出前解释增长，重启后能关联上退出原因。压低阈值后出现的退出，先别急着归类为泄漏。

## 2. 先分清各类“内存”

我们平时记录分配器计数、RSS 和业务资源计数，发现异常后再按需查映射、采集分配栈。表中的 live 指分配器仍记为“在用”，mapped 指已映射的空间，free 指分配器记为“空闲”的空间。空闲页可能仍由分配器保留。owner counter 则是负责创建、持有和释放资源的业务组件自己维护的计数。

| 维度 | 典型来源 | 能回答的问题 | 不能回答的问题 |
| --- | --- | --- | --- |
| allocator live bytes（在用字节） | `mallinfo().uordblks`、`Debug.getNativeHeapAllocatedSize()` | 当前分配器认为仍在用的总字节数 | 哪个对象应当释放；匿名 `mmap` 或 GPU 占用 |
| allocator mapped/free（映射/空闲字节） | Scudo 的 `mallinfo().hblkhd`、`mallinfo().fordblks` | 分配器统计的映射量和空闲量 | 其中多少空闲页仍驻留；业务所有者 |
| RSS | `/proc/self/status`、Perfetto RSS 计数器 | 进程驻留在物理内存的页数或字节数，`VmRSS` 是近似值 | 共享页归属；分配调用栈 |
| PSS | `smaps_rollup`、`dumpsys meminfo` | 把共享页按映射数分摊后的进程占用 | 一次分配的调用栈；业务生命周期 |
| VMA（Virtual Memory Area，虚拟内存区域）分类 | `/proc/self/smaps`、`dumpsys meminfo` | `[anon:scudo:*]`、文件映射、栈等增长在哪类映射 | allocator 内每个存活对象的所有者 |
| sampled allocations（采样分配） | heapprofd | 每个分配栈分配了多少，其中多少已经释放 | `free()` 的调用栈；未入样或绕过 `malloc` 的分配 |
| owner counters（所有者计数器） | 图片池、解码器、媒体组件、自研 arena（从大块内存中二次分配的内存池） | 资源数量、字节数和业务场景 | 未接入组件的系统级总量 |

我们用这张表的时候，最常撞上三个误判：

1. **RSS 上升未必是泄漏。** 新触达的代码页、文件页、线程栈和 allocator 保留页都会抬高 RSS。
2. **`uordblks` 回落而 RSS 不回落，未必是 `free()` 失效。** Scudo 可以保留已释放页供后续复用，是否归还内核还受尺寸、碎片和 release（把空闲页归还内核） 策略影响。
3. **Native Heap 平稳未必代表 Native 资源平稳。** `mmap(MAP_ANONYMOUS)` 的自研内存池、GraphicBuffer、AHardwareBuffer、dma-buf 与驱动内存可能绕过 `malloc`。

所以线上监控要同时回答两个问题：哪类内存在增长，增长是否脱离了业务生命周期。单个数值顾不了两头。


## 3. `mallinfo` 的用途与局限

### 3.1 `mallinfo2()` 在 bionic 中的实现

先看 bionic（Android 的 C 标准库） 里 `<malloc.h>` 的定义：`struct mallinfo` 的字段已经是 `size_t`，`struct mallinfo2` 具有相同字段布局，`mallinfo2()` 通过 `__RENAME(mallinfo)` 指向同一个 `mallinfo` 符号。所以它并没有一条“Android 12 以后才提供、专门解决 64 位溢出”的独立运行时路径。

这一点和 glibc（GNU C 标准库） 的历史不同：glibc 的 `mallinfo` 用过窄整数。移植跨平台代码时，别把 glibc 的版本规则直接套到 bionic 上。

Scudo 的 C 包装层按以下方式填充主要字段：

- `uordblks`：allocated bytes；
- `fordblks`：free bytes；
- `hblkhd`：mapped bytes；
- `usmblks`：同样取 mapped bytes；
- `fsmblks`：free bytes。

这些数字是 allocator 统计；进程的 RSS/PSS 是另一套数字。bionic 头文件把 `mallinfo()` 和 `mallinfo2()` 标为“inherently unreliable”，并建议需要更多信息时改用 `malloc_info()`，用意是提醒调用方别依赖跨 allocator 的精确语义。只要 allocator 和配置保持一致，我们仍能用这些计数器观察趋势。

下面的 C++20 示例用指定成员初始化，低频采集当前 allocator 的三个基础指标；使用更早的 C++ 标准时应改成相应的普通初始化写法：

```cpp
#include <malloc.h>
#include <cstdint>

struct NativeAllocatorSnapshot {
    uint64_t allocated_bytes;
    uint64_t free_bytes;
    uint64_t mapped_bytes;
};

NativeAllocatorSnapshot ReadNativeAllocatorSnapshot() {
    const struct mallinfo info = mallinfo();
    return {
        .allocated_bytes = static_cast<uint64_t>(info.uordblks),
        .free_bytes = static_cast<uint64_t>(info.fordblks),
        .mapped_bytes = static_cast<uint64_t>(info.hblkhd),
    };
}
```

这个采样函数不做栈回溯、磁盘 I/O 或网络上传，适合放在独立监控线程里按秒级或分钟级间隔调用。我们把它和单调时钟、进程状态、业务场景一起记录；单独保存某个时刻的绝对值看不出趋势。

Java 层的 `Debug.getNativeHeapAllocatedSize()` 看到的是同一套统计。`android-17.0.0_r1` 的 `android_os_Debug.cpp` 直接调用 `mallinfo()` 并返回 `uordblks`；`getNativeHeapSize()` 返回 `usmblks`，`getNativeHeapFreeSize()` 返回 `fordblks`。这几个接口看到的仍是当前 malloc dispatch（当前生效的分配函数转发表）。


### 3.2 sanitizer（内存错误检测工具） 与 hook 下的统计来源

bionic 通过 `MallocDispatch` 转发 `mallinfo`、`malloc_info` 和 `mallopt`。heapprofd（Native 堆采样器）、GWP-ASan（对少量堆分配启用保护检查的低开销工具） 或其他受支持的 malloc dispatch 一旦处于工作状态，我们拿到的统计就由当前 dispatch 路径提供。换到 HWASan（Hardware-assisted AddressSanitizer，硬件辅助内存错误检测工具） 路径上，`__sanitizer_malloc_info()` 会返回 `-1`，把 `errno`（C 接口保存最近一次错误原因的线程局部变量） 设为 `ENOTSUP`，相关统计可能拿不到。

所以采集端必须允许“无数据”：

- 别把 0 自动解释成没有分配；
- 记录 sanitizer、GWP-ASan 和 profiler 是否开启；
- 灰度组之间比较时保持构建类型、ABI 与 allocator 配置一致；
- 对 `malloc_info()` 检查返回值和 `errno`。

### 3.3 `malloc_info()` 的 XML 输出与解析

`malloc_info(int options, FILE* fp)` 在 bionic 中从 API 23 起可用，`options` 应传 0。Scudo 输出的 XML 以 `<malloc version="scudo-1">` 开头，按 `size` 和 `count` 汇总，和旧版 jemalloc 示例的 arena、bin（按尺寸组织分配块的内部类别）结构不同。

要是 `uordblks` 在涨，XML 里却找不到相应的大块分配，先看 [Scudo 的计数条件](https://android.googlesource.com/platform/external/scudo/+/refs/tags/android-17.0.0_r1/standalone/wrappers_c.inc#345)。`r1` 的回调只在 `size < PrimaryT::SizeClassMap::MaxSize` 时累加计数。等于或超过这个上限的块不会出现在尺寸表里。把各行 `size × count` 相加，得到的只是尺寸表覆盖到的那部分在用字节；分配器还保留了多少空闲页，这张表里没有答案。

Scudo 还要为这份 XML 分配临时数组、暂停 allocator 并遍历 chunks（分配器管理的内存块）。别在信号处理器里调用 `malloc_info()`，也别把它当高频心跳。出现异常后，先评估剩余内存和暂停开销，再决定是否在安全线程采集一次。保留原始 XML，按 allocator 和版本选择解析器。

监控平台只需要稳定趋势时，优先保存 `uordblks`、RSS/PSS 和 owner counters。XML 属于诊断附件，别把某个 XML 节点写成长期兼容的告警字段。


## 4. RSS、PSS 与 `smaps`：判断增长落在哪类映射

### 4.1 `smaps_rollup` 只有总览

确认 allocator 计数在涨之后，我们要回答的是增长落在哪类映射上，这一步从 `smaps` 系列文件开始。`/proc/self/smaps_rollup` 汇总进程所有 VMA 的 RSS、PSS、共享/私有页、匿名页和 swap 等数据。它输出的文本比完整 `smaps` 少，但内核统计时仍要遍历页表，所以不该放在每帧或其他高频热路径上。

这份 PSS 只汇总当前进程的映射，包括 Java 堆、Native allocator、线程栈、代码和文件映射。与其他进程共享的页只计入本进程分摊的份额。要算 `PSS-Native`，得先明确要统计哪些映射，再读完整 `smaps`，或者用系统已经分好类的 `dumpsys meminfo`/Perfetto 数据。

### 4.2 按映射语义拆分 `smaps`

读完 rollup 想进一步拆分类别时，还要注意：现代 Android 上，Scudo 会创建带名称的匿名映射，例如 `[anon:scudo:*]`，GWP-ASan 也有自己的匿名映射。只累计传统 `[heap]` VMA，会漏掉大部分 allocator 区域。

对完整 `smaps`，我们按“映射语义”而非固定单一名称来分类：

- `[anon:libc_malloc]`、`[anon:scudo:*]`、GWP-ASan 区域：allocator 相关；
- `[stack]` 与线程栈：线程数量和栈提交；
- `dalvik-*`、ART space：托管堆和 ART（Android Runtime）自身的内存区域；
- `.so`、`.dex`、`.oat`、`.art`：代码和文件映射；
- 业务命名的匿名 VMA：自研 arena、缓存或引擎内存；
- dmabuf、GraphicBuffer、GPU：结合系统服务和组件计数器分析。

VMA 名称会随版本和 allocator 变化。解析器要保留原始名称，识别不了的项归入 `other_anon` 或 `other_file`，别静默丢弃。


### 4.3 用时间窗口看能否回到基线

建议为每个进程构建场景化时间线：

1. 冷启动完成；
2. 核心场景预热完成；
3. 前后台切换并等待缓存清理；
4. 重复同一场景若干轮；
5. 回到相同稳态后再次采样。

各比较点之间在页面、网络、播放和前后台状态上要保持相近。启动后 1 分钟、10 分钟、1 小时这类固定时刻只适合连续使用场景；用户行为不同时，时间点本身就没有可比性。

线上告警可以同时观察：

- `allocated_bytes` 的稳态斜率；
- 按 VMA 分别统计 allocator、线程栈、其他匿名映射和文件映射的驻留量。一个 VMA 只归一类。Java committed 是虚拟机提交的容量，RSS 统计驻留页，`RSS - Java committed` 这个差值推不出 Native 驻留量；
- 多轮场景后的回落幅度；
- owner counter 与 allocator 增量是否一致；
- 相同版本、设备档位、ABI 和场景下的分位数变化。

单设备连续增长适合触发诊断；版本级回归则要看同版本、同设备档位等可比样本组（cohort）的分布。

<!-- gracker-diagram: a212-08-comparable-windows -->
![在相同业务与进程状态下比较资源回落](../../assets/diagrams/ch20/a212-08-comparable-windows.png)

图：重复同场景并在相近稳态比较allocator、映射驻留与owner变化；版本回归还要分设备、ABI和构建组。

我们还要留意统计显著性和工程意义的差别：千万级 DAU（日活跃用户数） 会让很小的差异也具有统计显著性，所以除了显著性还要设工程意义阈值，例如 P95（95% 分位）增量、退出率和持续增长时长。p-value 只表示在“没有差异”的假设下出现当前或更极端结果的概率，数值小未必值得工程介入。

## 5. `malloc/free` hook 的覆盖范围

轮到自建 hook 时，我们要自己回答几件事：它能拦到哪些调用，账本记得全不全，热路径怎么设计才安全。

### 5.1 PLT hook 的工作方式

自建 hook 时，xhook、bhook 一类方案通常修改 ELF 模块的 PLT/GOT relocation（动态链接器用于解析外部函数地址的跳转表重定位项），让该模块对 `malloc`、`free` 等导入符号的调用进入代理函数。改写只落在命中的导入调用上，覆盖范围也就止步于此；把它当进程级 allocator 替换会高估覆盖面，Android 平台也没有把它承诺为稳定 API。

Android 8 以后，linker namespace（动态链接器的库隔离空间） 会影响库的可见性、加载和符号解析，但并没有一个“namespace 开关”能把 PLT hook 全部禁用。具体覆盖情况，要看下面几点：

- 目标函数是否经由可改写的 PLT relocation 调用；
- 模块是否已加载，后续加载模块是否会被注册；
- 调用是否被静态链接、内联、本地绑定或隐藏；
- 库是否使用自研 allocator；
- Android 版本、RELRO（把重定位完成后的相关内存改成只读的加固机制）与 hook 库自身的兼容性。

线上监控别把访问 linker 私有结构或绕过 namespace 限制当作主要实现。这类实现不受 NDK ABI 兼容性承诺保护，系统升级后可能直接崩溃。

<!-- gracker-diagram: a212-09-plt-coverage -->
![改写导入调用覆盖不到所有分配路径](../../assets/diagrams/ch20/a212-09-plt-coverage.png)

图：覆盖清单要列模块、加载时机、导入方式及分配 API；hook 里看不到某模块的事件时，先查覆盖清单再下结论。

### 5.2 分配账本要覆盖的路径

要维护“仍存活的分配”这份账，至少得处理下面这些路径：

- `malloc`、`calloc`、`realloc`、`free`；
- `posix_memalign`、`aligned_alloc`、`memalign` 等对齐分配；
- C++ `new/delete`、数组和 sized/aligned delete 变体；
- 模块动态加载与卸载；
- 地址复用和重复事件。

其中 `realloc` 尤其容易写错：

- 输入指针为 `nullptr` 时等价于分配；
- 请求 size 大于 0 而分配失败返回 `nullptr` 时，旧分配仍然有效；
- 成功时地址可能不变，也可能搬迁；
- 输入指针非空、size 为 0 时，`r1` 的 [Scudo 包装层](https://android.googlesource.com/platform/external/scudo/+/refs/tags/android-17.0.0_r1/standalone/wrappers_c.inc#195) 释放旧块并返回 `nullptr`。账本要记一次释放，别按分配失败处理。换用其他实现时要重新核对。

账本单靠裸指针地址这一个 key（索引键）是不够的：地址释放后会被复用，事件还可能因为异步消费而乱序。记录里要带上单调时间、分配序号、线程 ID、尺寸、模块 Build ID（标识某次二进制构建的 ID） 和原始 PC（Program Counter，指令地址），消费端才能区分同一地址在不同分配周期中的事件。


### 5.3 hook 热路径的设计约束

进了代理函数，第一条约束就是避开一切可能分配内存的路径：`std::string`、普通容器、日志格式化、在线符号化、文件 I/O 和完整 unwind（从当前栈帧逐层还原调用链） 都可能递归回到 allocator 上。

稳妥的事件路径通常包含：

- TLS（Thread-Local Storage，线程局部存储） 重入标记；
- 预分配的有界 ring buffer（容量固定、首尾相接的环形缓冲区）；
- 原子写入的固定长度事件；
- 少量原始 PC，或仅记录返回地址；
- 单独消费者线程；
- 离线按 Build ID 符号化，也就是把指令地址还原成对应版本的函数和源码位置；
- 缓冲区满时丢弃并计数，不阻塞分配线程；发生过丢弃就标记该诊断窗口账本不完整，未匹配释放量此后只作参考，别再当成精确的泄漏字节。

完整调用栈必须在线采集时，要结合 [20.3 Native Crash、堆栈回溯与符号化](03-native-crash-unwinding-symbolication.md) 评估 unwind 的安全性与成本。hook 自身还应有远程关闭、时限、进程白名单和崩溃熔断；这里的熔断指诊断功能引发异常达到阈值后自动关闭，避免把故障面扩大。

<!-- gracker-diagram: a212-11-bounded-hook -->
![hook 热路径只写固定事件，重工作交给消费者](../../assets/diagrams/ch20/a212-11-bounded-hook.png)

图：缓冲满时先保分配线程并记下丢弃；丢过事件的窗口，泄漏字节结论要附带完整性说明。

### 5.4 按事件计数采样的偏向

按事件随机采样时，一次 64 MiB 分配和一次 32 B 分配可具有相同入样概率，样本通常更容易被高频小对象主导，低频大对象的估计方差也可能很大；固定每 1000 次取一次还可能与业务周期重合。相同概率的随机样本若正确加权，字节总量未必带系统偏差。要估算字节归因，我们可以按尺寸分层，也可以用以分配字节为权重的随机采样，服务端再用每条记录的采样概率反推总体规模。

低采样率还会带来配对问题。释放事件采到了、分配事件没采到时，按未匹配释放或窗口外事件记录，凭空补一条“存活分配”或直接计成泄漏，等于自己造了一条并不存在的记录；只对分配采样时，要给入样对象建立专用追踪状态，释放时查询这一状态。任何估算都要附带样本数和采样概率。


自建 PLT hook 适用于模块已知、做受控灰度（仅向小比例设备启用）和复现特定问题的场景。需要通用的 sampled allocation stack（采样分配调用栈）时，平台的 heapprofd 通常更可靠。

## 6. heapprofd：按触发采样调用栈

平台的 heapprofd 走的是另一条接入路径。它是 Perfetto 的 Native 堆采样器，从 Android 10 起提供；Android 17 继续完善它的平台剖析 API、触发机制和生产部署路径。

它和自建 PLT hook 的接入点不同。PLT hook 要逐个处理目标 ELF 模块的导入项。heapprofd 在 bionic 中接入 `MallocDispatch`，`malloc_heapprofd.cpp` 会检查已安装的 hook。如果已经启用 GWP-ASan，heapprofd 可以把 GWP-ASan 作为自己的 backing allocator（负责实际分配的下层分配器），两者可以共存。

一块内存在解码线程分配、在清理线程释放，heapprofd 会把释放量记到哪儿？仍然是解码时的分配栈：`r1` 的 `Client::RecordFree()` 发送地址、堆 ID 和序号，供采样器匹配原分配，没有采集 `free()` 的调用栈。

在 Perfetto 的 [`heap_profile_allocation`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/tables/profiler_tables.py#681) 表里，按进程 `upid`、堆名 `heap_name` 和分配位置 `callsite_id` 看 `size` 与 `count`。常规采样中正值表示分配，负值表示该分配位置对应的释放量。同一份快照里的记录共用时间戳，可以和进程时间线对照；仅凭这份表，我们还原不了每次分配的线程 ID 和准确时刻。若开启 `dump_at_max`，[快照](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/trace/profiling/profile_packet.proto#90) 记录的是堆用量达到峰值时各分配栈尚未释放的量，不再提供常规的累计分配量和释放量。

下面这些限制也要记牢：

- profile 开始前已经存在的分配，补不回原始分配栈；
- 采样可能漏掉小对象，结果需要按采样权重解释；
- 直接 `mmap`、自研 arena 内部切分、GPU 与 AHardwareBuffer 不经过 malloc 时不可见；
- `unreleased` 表示采样窗口内尚未匹配到 free 的分配，不等同于从所有业务根不可达；
- 它没有 Java 对象到 Native 资源的所有权引用图。

线上我们看到某个场景的稳态用量持续增长，可以在下一轮进入该场景前，对灰度命中的进程请求短窗口采样。等到 MemoryLimiter 报告异常才采，之前的分配栈就丢了。持续高频 profiling（性能剖析）会推高 CPU、内存、trace 存储和隐私成本。

<!-- gracker-diagram: a212-13-heapprofd-window -->
![heapprofd 按窗口记录入样分配与存活变化](../../assets/diagrams/ch20/a212-13-heapprofd-window.png)

图：分配位置的 allocated/freed/unreleased 归因只到分配栈；free 调用栈、窗口前存量、自研 mmap 与图形盲区要靠其他数据来源补齐。

Android 15（API 35）起，普通应用可以通过 [ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager) 主动请求 `PROFILING_TYPE_HEAP_PROFILE`。`r1` 的 [Configs](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/service/java/com/android/os/profiling/Configs.java#872) 为它配置 `android.heapprofd` 数据源。要看 Native 堆，别切换到 Java 分配采样。官方建议优先用 AndroidX 封装；直接请求时要配好监听器和执行器，系统可能限流或延迟启动，发起请求的时刻只能当参考，采样起点要按系统实际开始采集的时间来对。

在 Android 10—14 上用 shell 发起 [Perfetto 堆采样](https://perfetto.dev/docs/data-sources/native-heap-profiler) 时，量产 `user` 构建上的目标应用须为 `debuggable`，或在清单中允许 `<profileable android:shell="true"/>`。这条调试路径和应用主动请求剖析的权限条件要分开看。手写 [HeapprofdConfig](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/heapprofd_config.proto#37) 时，每个堆都要有非零采样间隔。Android 10 和 11 上把 `sampling_interval_bytes` 设成 0 会导致目标进程崩溃。

完整配置见 [26.13 heapprofd、procfs CPU 与 Page Fault 分析](../ch26-observability/13-heapprofd-procfs-page-fault.md)。实施时我们直接复用该章已经验证过的权限模型、guardrail（平台为控制开销设置的采样护栏）和符号化流程，不要再维护一套私有规则。

## 7. Scudo、GWP-ASan、HWASan、MTE 各自查什么

选工具前，我们先明确 Scudo 的定位：Android 11 起，Scudo 用于大多数 Android Native 分配；低内存设备仍可能使用 jemalloc。它是 hardened allocator（通过完整性检查、隔离和随机化降低堆破坏风险的分配器），但不会自动指出是哪个对象泄漏、归谁所有。

| 工具 | 适用环境 | 主要能力 | 对普通泄漏的能力 |
| --- | --- | --- | --- |
| Scudo | 日常系统与应用进程 | allocator 安全加固、部分错误检测、统计与释放策略 | 只给 allocator 视角，不给业务所有权 |
| GWP-ASan | 生产小概率采样 | 捕获被采中对象的 heap UAF（Use After Free，释放后使用）和越界 | 不负责检测普通泄漏 |
| HWASan | 自动化测试、fuzz（模糊测试）、dogfood（团队内部试用） | 高覆盖 UAF、越界和栈错误 | 不是低开销线上泄漏监控 |
| MTE（Memory Tagging Extension，内存标签扩展） | 支持硬件与系统配置的 64 位设备 | 用硬件内存标签辅助发现或缓解内存破坏 | 不提供泄漏引用图 |
| ASan（AddressSanitizer，内存错误检测工具） | 其他工具都不可用的旧设备测试 | 传统地址检查 | NDK 已停止支持，不适合线上 |
| heapprofd | 灰度或异常触发的采样窗口 | 入样分配栈、释放与存活记录 | 可定位入样分配的未释放增长，结论需结合生命周期 |

- [GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan) 面向以 API 30 或更高版本为目标的应用。Android 14（API 34）起，未指定 `android:gwpAsanMode` 时默认使用可恢复模式。命中后系统会留下报告，进程可能继续运行。此时内存已损坏，后续行为没有保证，所以排查时除了当场退出的进程，还要看那些命中报告后仍在运行的进程。
- [HWASan](https://developer.android.com/ndk/guides/hwasan) 从 NDK r21 / API 29 起支持 64 位 Arm 设备。API 34 与 NDK r26 之前需要兼容的系统镜像；满足这两个版本条件后，可用 `wrap.sh` 启动 `debuggable` 应用。
- MTE 依赖 Arm 硬件标签能力、64 位进程与设备系统配置。它和编译器插桩的 HWASan 是两条路径。
- [NDK 指南](https://developer.android.com/ndk/guides/memory-debug#asan) 明确指出 ASan 已停止支持，已知问题也不再修复。测试时优先用 HWASan。指南给出的 ASan 开销量级约为 CPU +100%、代码 +50%、内存 +100%，各应用的开销会有差异。

HWASan 官方给出的典型成本约为 CPU +100%、代码 +50%、内存 +10%—35%，我们仍要以应用实测为准。GWP-ASan 的生产灰度、MTE 配置与两类报告的差异统一见 [20.11 MTE 与 GWP-ASan Native 内存安全检测](11-mte-gwp-asan-native-memory-safety.md)。


## 8. Scudo 选项与 `mallopt` 的实际作用

Scudo 支持通过 `__scudo_default_options()` 或 `SCUDO_OPTIONS` 配置部分行为，但只适用于可控的 Native 进程、测试构建或系统组件。我们普通三方应用由 Zygote（预加载公共资源并派生应用进程的父进程） 启动，别把环境变量当作可远程切换的线上开关。

Android 17 也没有公布名为 `options=scudo_options` 的 Scudo 配置语法，选项名称和默认值可能随平台构建变化，用之前以目标版本的 Scudo 文档和源码为准。

bionic 对外提供的 `mallopt` 命令更适合在应用代码里调用。这里的 decay 指空闲页等待自动归还内核的时间策略，purge 指主动请求归还当前可释放的空闲页：

- `M_DECAY_TIME`：API 27 起可用，`0` 表示立即释放空闲页，`1` 使用设备指定的间隔，API 35 起还可传 `-1` 禁用自动释放。不要传任意毫秒数，`r1` 的 Android Scudo 会检查取值范围；
- `M_PURGE`：API 28 起请求释放空闲内存；
- `M_PURGE_ALL`：API 34 起检查所有可释放的内存，耗时可能超过普通 `M_PURGE` 的两倍；
- `M_PURGE_FAST`：API 37 新增，以较低成本快速释放部分空闲页，可能少于普通 purge。

下面的代码用于在明确的低频生命周期节点请求快速 purge：

```cpp
#include <android/api-level.h>
#include <malloc.h>

bool RequestFastNativeHeapPurge() {
    if (android_get_device_api_level() < 37) {
        return false;
    }
    return mallopt(M_PURGE_FAST, 0) == 1;
}
```

这段代码需要包含 `M_PURGE_FAST` 的 API 37 头文件。`mallopt` 从 API 26 起就有，Android 17 新增的是命令值。示例先检查设备 API。`r1` 的 Scudo 在调用 `releaseToOS(ForceFast)` 后返回 1；函数返回 `true` 只表示请求成功，具体归还了多少页，这个返回值里没有答案。

purge 只能尝试把 allocator 中已经空闲、可以归还的页交回内核。仍被引用的泄漏块不会因此消失，碎片也可能让一部分页释放不掉。所以如果每次 purge 后 RSS 暂时下降、随后又持续上升，我们该回到对象生命周期上继续查，别把周期性 purge 当作修复手段。


## 9. `mmap`、自研内存池与图形内存的账本

heapprofd、malloc hook 和 `mallinfo` 计数看到的都是 `malloc` 这条路，malloc 之外的分配是另一块盲区：游戏引擎、数据库、媒体栈和模型推理库常用 `mmap(MAP_ANONYMOUS)` 直接创建匿名虚拟内存映射，再在内部用 arena 切分。我们用 heapprofd 和 malloc hook，最多只能看到 arena 的外层申请；外层若直接走 `mmap`，两者都看不到。

自研组件应在资源所有者一侧记录：

- `mmap/munmap` 的地址、长度、保护位和用途；
- arena committed（已向系统取得）、used（业务正在使用）、free（池内空闲）和 high-water mark（历史峰值）；
- 缓存条目数量、预算、逐出原因；
- 关联场景、实例 ID 和生命周期；
- VMA 命名，便于 `smaps` 与 Perfetto 分类。

要是在进程里无差别 hook 所有 `mmap`，运行时、linker、线程栈、JIT（运行时即时编译器）、文件映射和系统库的调用会一起进来，先要结合 flags（映射标志）、fd、VMA 名称与 owner events（业务所有者记录的申请/释放事件） 分类；没有做完这层分类，这个总量还称不上业务泄漏。


对直接 `mmap` 的资源，先建立 owner 侧申请与释放账本，再与 `smaps`/VMA 分类、Perfetto RSS 数据和组件计数器对照。新的追踪工具只有在源码、公开接口契约和支持范围均可验证时才进入方案；观测盲区要靠已经验证过的数据来源来补，未确认的工具名称补不上它。

## 10. 三类常见案例的排查路径

### 10.1 图片与 Bitmap

Android 8 以后，Bitmap 像素数据通常由 Native 内存承载，但 Java `Bitmap`、Drawable、图片缓存和解码任务仍可能掌握所有权。排查时我们需要同时观察：

- Java `Bitmap` 数量及 retaining path（从 GC Root 到该对象的强引用链）；
- 图片缓存 current/max bytes、命中和逐出；
- Native allocator 或图形内存增长；
- 页面退出、请求取消、进程后台后的回落；
- 硬件 Bitmap、GraphicBuffer 与普通软件 Bitmap 的差异。

看到“Native Bitmap 增长”先别直接写成“Skia 对象未释放”。我们按顺序查 Java owner、缓存预算与解码生命周期；Java owner 已经消失而 Native 内存仍在增长时，再用 heapprofd、图形内存统计和平台 trace 缩小范围。更多版本差异见 [23.4 Bitmap 与图片内存优化](../ch23-memory-practice/04-bitmap-optimization.md)。

### 10.2 第三方 SDK

第三方 `.so` 持续增长时，诊断包里至少要留 SDK 版本、ABI、模块 Build ID、进程、初始化次数和采样栈。heapprofd 的栈停在 SDK 导出函数上时，应让供应方用相同 Build ID 的未裁剪符号文件还原——函数地址跨版本对不上号，比较要落在同一 Build ID 的符号上。

malloc hook 没有记录时，先查模块覆盖清单、采样窗口和丢弃计数，再确认 SDK 是否使用自研 allocator 或直接 `mmap`。空记录本身两头都证明不了：单凭它既断定不了 SDK 没有分配，也断定不了 hook 漏掉了某个模块。

### 10.3 音视频与相机

媒体内存可能分布在 malloc buffer、codec buffer（编解码器缓冲区）、Image、GraphicBuffer、AHardwareBuffer、共享内存和驱动侧。排查要从 owner，也就是负责创建、持有和释放资源的组件开始：

- `MediaCodec`、`Image`、`ImageReader` 是否按生命周期 `close()`/`release()`；
- 队列中 outstanding buffer（已经交出、尚未归还的缓冲区）数量是否持续增加；
- 解码分辨率、并发路数和缓冲深度是否变化；
- allocator live bytes、graphics/dmabuf 与 mmap 哪一类在增长；
- stop/release 后资源是否回到可复用基线。

heapprofd 平稳而 graphics/dmabuf 上升时，要转向 buffer queue（生产者与消费者之间传递图形缓冲区的队列）、fence（表示 GPU/显示操作何时完成的同步对象） 和组件释放路径；这时继续加大 malloc 采样率不会有新的收获。

## 11. 一套可运行的线上监控分层

把前面这些手段组织起来，就是我们这套按成本分层的监控方案：L0—L3 表示采集成本和能拿到的信息深度逐层增加，和事故严重等级无关。L0 常驻，L1 确认增长类别，L2 定位调用栈，L3 回到测试环境复现。

### 11.1 L0：常驻低成本指标

按进程和场景采集：

- `mallinfo().uordblks`；
- RSS，必要时低频 PSS；
- Java heap committed/used；
- 线程数；
- 图片、媒体、自研 arena 等 owner counters；
- 前后台状态、页面、运行时长和版本维度。

采样周期由性能测试决定：前台活跃时可以密一些，后台稳态降低频率。任何采集都要避免阻塞主线程。

### 11.2 L1：异常确认

连续窗口斜率异常、回落不足，或同类样本的分位数比上一版本变差时，先做这几件事：

- 追加一次 `smaps_rollup`；
- 在允许的诊断环境保存完整 `smaps`；
- 内存和暂停开销允许时，采集一次 `malloc_info()` 附件；
- 提高 owner counter 频率；
- 应用侧关联历史退出原因；在有 shell 权限的测试环境，另存 `am memory-limiter status` 输出。

这一层的目标是把问题归到 allocator、mmap、graphics、线程栈或文件映射等类别。

### 11.3 L2：调用栈定位

按设备、版本、渠道和进程灰度：

- heapprofd 短窗口；
- 受控模块的 malloc hook；
- 针对自研 arena 的 owner allocation events；
- 保留 Build ID 的 Native 符号化。

诊断开始和结束都要把窗口记下来，避免把窗口外的存量解释成窗口内的泄漏。

### 11.4 L3：测试环境复现

把线上场景带回自动化测试、fuzz 或 dogfood：

- HWASan 查 UAF、越界和栈错误；
- MTE 在支持设备上查标签错误；
- 根据 GWP-ASan 报告复现线上低概率出现的堆内存错误，包括报告后进程仍在运行的情况；
- ASan 只用于其他方案不可用的兼容场景；
- 循环场景并验证回到同一稳态后的内存差值。

工具命中内存安全错误时，按报告定位和修复。要给泄漏定性，我们还得把稳态增长和资源的释放时机对上：走 `malloc` 的看分配栈和未释放量，直接走 `mmap` 或图形缓冲区的查 owner 的申请、归还记录。


## 12. 评审清单

上线一套 Native 内存监控前，我们逐项回答：

- 指标测的是 allocator、RSS、PSS、VMA、graphics 还是业务 owner？
- `Debug.getNativeHeapAllocatedSize()` 是否被错误命名成“全部 Native 内存”？
- `mallinfo` 在当前 allocator/sanitizer 组合下是否可用？
- `malloc_info` 解析器是否按 allocator/version 区分，并保留原始输出？
- PLT hook 覆盖了哪些模块和分配 API，明确漏掉哪些路径？
- hook 是否有重入保护、有界缓冲、丢弃计数、远程关闭和崩溃熔断？
- 采样概率是否与尺寸分布匹配，服务端是否正确加权？
- heapprofd 的采集路径和权限是否匹配？采样窗口是否覆盖目标场景，符号文件和 Build ID 是否对应？
- `mmap`、图形、媒体和自研池是否有 owner counters？
- 告警比较的场景与进程状态是否一致？
- Android 17 MemoryLimiter 退出是否通过 `ApplicationExitInfo` 单独归因？
- purge 是否只作为释放空闲页的动作，而没有被包装成泄漏修复？

## 13. 源码锚点与参考资料

### 13.1 Android 17 / `android-17.0.0_r1`

- [bionic `malloc.h`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/include/malloc.h)：`mallinfo`/`mallinfo2`、`malloc_info`、`mallopt` 与 API 级别。
- [bionic `malloc_common.cpp`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_common.cpp)：malloc dispatch 和统计接口转发。
- [bionic `malloc_heapprofd.cpp`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/malloc_heapprofd.cpp)：heapprofd hook、兼容性检查及 GWP-ASan backing allocator。
- [Scudo `wrappers_c.inc`](https://android.googlesource.com/platform/external/scudo/+/refs/tags/android-17.0.0_r1/standalone/wrappers_c.inc)：Scudo 的 `mallinfo`、`malloc_info` 和 purge 实现。
- [frameworks/base `android_os_Debug.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp)：`Debug.getNativeHeap*()` 到 `mallinfo` 字段的映射。
- [frameworks/base `MemoryLimiter.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java)：配置、进程状态、异常剖析、延迟结束与退出描述。
- [frameworks/base `ActivityManagerShellCommand.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java)：`memory-limiter` 测试命令的参数解析与 help 文案差异。
- [frameworks/base `MemoryLimiter.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp)：cgroup v2 文件、事件与限制写入。
- [Perfetto `Client::RecordFree()`](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/client.cc#491)：释放消息和原分配的关联。
- [libmeminfo `androidprocheaps.cpp`](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/androidprocheaps.cpp)：allocator、栈、ART 和文件映射的分类。
- [common kernel `proc.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/filesystems/proc.rst)：RSS 计数精度、PSS 分摊和 `smaps_rollup` 的范围。
- [common kernel `cgroup-v2.rst`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/admin-guide/cgroup-v2.rst)：`memory.high`、`memory.swap.max` 与内存控制器语义。

### 13.2 官方指南

- [Android 17：App memory limits](https://developer.android.com/about/versions/17/behavior-changes-all#app-memory-limits)
- [Android：Trigger-based profiling](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)
- [Android NDK：Memory error debugging and mitigation](https://developer.android.com/ndk/guides/memory-debug)
- [AOSP：Scudo](https://source.android.com/docs/security/test/scudo)
- [Android 游戏内存管理](https://developer.android.com/games/optimize/memory-overview)
- [Android 游戏：Low memory killers 与诊断工具](https://developer.android.com/games/optimize/vitals/lmk)
- [Android 应用内存管理](https://developer.android.com/topic/performance/memory-management)

## 小结

这一章引用的资料在这点上是一致的：低成本计数器负责发现异常，带调用栈的采样负责定位增长来源，owner 生命周期用于证明资源是否错过释放时机，内存安全工具负责发现越界和释放后使用。这四类记录我们分开保存，才能在 Scudo、mmap、图形内存和 Android 17 MemoryLimiter 同时存在时，给出经得起对照检验的结论。
