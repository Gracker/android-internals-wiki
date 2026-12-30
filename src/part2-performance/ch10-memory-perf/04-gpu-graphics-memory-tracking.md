---
title: GPU 与图形内存统计、归因与诊断
chapter: '10.4'
section: '10.4'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2026-12-30'
last_idle_audit_at: '2026-12-30T18:44:41+08:00'
last_verified_against: AOSP android-17.0.0_r1（AMS/ProcessList、ActivityThread/Debug、memtrack、libmeminfo/libdmabufinfo、GpuMem/BPF/Tracer、HWUI、BufferQueue、Perfetto parser/SQL）/ ACK android17-6.18-2026-06_r6 DMA-BUF / 官方 Bitmap、Surface、ImageReader、CameraX、Perfetto、AGI/APA、GL ES 3.2 与 Vulkan 资料
verified_note: 2026-12-30 核对源码与接口文档；Perfetto v54.0 与 v58.2 双 GPU 合成 trace、SQL、采集配置及原有 shell 示例沿用此前的主机验证。meminfo 按包查询依据 r1 源码，不声称目标设备支持、权限或真实性能收益
confidence: high
sources:
- type: aosp
  path: hardware/interfaces/memtrack/aidl/android/hardware/memtrack/IMemtrack.aidl
- type: aosp
  path: frameworks/base/core/jni/android_os_Debug.cpp
- type: aosp
  path: frameworks/base/core/java/android/os/Debug.java
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ProcessList.java
- type: aosp
  path: external/toybox/lib/lib.c
- type: aosp
  path: system/memory/libmeminfo/libdmabufinfo/dmabufinfo.cpp
- type: aosp
  path: frameworks/base/libs/hwui/jni/ImageDecoder.cpp
- type: aosp
  path: frameworks/base/core/jni/android_view_Surface.cpp
- type: aosp
  path: frameworks/native/services/gpuservice/GpuService.cpp
- type: aosp
  path: frameworks/native/services/gpuservice/gpumem/GpuMem.cpp
- type: aosp
  path: frameworks/native/services/gpuservice/tracing/GpuMemTracer.cpp
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueCore.cpp
- type: aosp
  path: frameworks/native/libs/gui/BufferQueueProducer.cpp
- type: aosp
  path: system/memory/libdmabufheap/BufferAllocator.cpp
- type: kernel
  path: android17-6.18-2026-06_r6/include/trace/events/gpu_mem.h
- type: kernel
  path: android17-6.18-2026-06_r6/drivers/dma-buf/dma-heap.c
- type: kernel
  path: android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf-sysfs-stats.c
- type: kernel
  path: android17-6.18-2026-06_r6/Documentation/driver-api/dma-buf.rst
- type: official
  path: perfetto.dev/docs/data-sources/gpu
- type: official
  path: perfetto.dev/docs/data-sources/native-heap-profiler
- type: official
  path: perfetto.dev/docs/analysis/stdlib-docs#androidgpu-memory
- type: official
  path: developer.android.com/reference/android/graphics/Bitmap
- type: official
  path: developer.android.com/reference/android/graphics/Bitmap.Config
- type: official
  path: developer.android.com/reference/android/view/TextureView
- type: official
  path: developer.android.com/reference/android/view/SurfaceView
- type: official
  path: developer.android.com/reference/android/media/ImageReader
- type: official
  path: developer.android.com/reference/androidx/camera/core/ImageAnalysis.Analyzer
- type: official
  path: developer.android.com/reference/androidx/camera/core/ImageProxy
- type: official
  path: developer.android.com/reference/androidx/camera/core/ImageAnalysis.Builder
- type: official
  path: developer.android.com/agi
- type: official
  path: developer.android.com/android-performance-analyzer
- type: research
  path: ../DeepResearch/2026-07-11-android17-gpu-memory-tracking-pool-defrag.md
tags:
- gpu-memory
- dmabuf
- gralloc
- perfetto
- memory-tracking
- graphics
- memtrack
related_chapters:
- '2.8'
- '4.1'
- '10.1'
- '15.11'
- '22.9'
- '22.14'
- '23.4'
last_consolidated_at: '2026-08-11'
---

# GPU 与图形内存统计、归因与诊断

图形内存有多少、是谁占的，我们要把几个来源放在一起才能回答：`dumpsys meminfo` 按进程 PSS（按引用者比例分摊共享页）和 memtrack（厂商图形内存记账接口）分类，`dumpsys gpu --gpumem` 读取驱动上报的 GPU 地址空间总量，DMA-BUF 描述设备间共享的 buffer，Vulkan tracker 记录 API 级分配事件。这几个来源可能同时覆盖同一块资源，也可能各自漏掉一部分。


排查图形内存增长时，我们先给每个数字补上四项限定：采集接口、设备与系统 build（构建版本）、被归因的进程、资源是否共享。这四项都补上，`Graphics = 120 MB` 才说得清它对应多少物理内存，也才谈得上判断应用是否在泄漏。

> 源码基线：AOSP Android 17 的 r1 源码，文中简称 r1；内核分支以参考资料中的标签为准。

## 1. 先区分资源，再选择计数器

不同工具的数字经常对不上，原因往往是两边在数不同的资源。所以我们先把资源分清，再选计数器。

### 1.1 两类常见图形分配

`GraphicBuffer` / `HardwareBuffer` 由 Gralloc（图形缓冲区分配器）创建，通常以 DMA-BUF 文件描述符跨进程和硬件模块共享。producer（生产者）、SurfaceFlinger、显示控制器、相机、视频编解码器与 GPU 可以引用同一个 buffer。至于它有没有映射到 CPU 地址空间、GPU 地址空间，或者两边都有，取决于 usage（用途标志）、mapper（映射接口）和驱动。


另一头，GPU 驱动自己还管理着一批 API 私有资源，例如纹理、render target（渲染目标）、Vulkan device memory（设备内存）、命令与内部缓存。这类资源可能没有可供应用检查的 DMA-BUF fd（文件描述符），也可能采用厂商专用分配器。

我们在 AOSP 里找不到统一的用户态“显存分配器”或“显存碎片整理器”；格式布局、heap、映射和回收策略由 Gralloc HAL（硬件抽象层）与 GPU 驱动决定。

一张逻辑图片也可能沿不同路径出现：

- 软件 Bitmap 的像素通常在 native heap，也可以放在共享内存里，例如用 `ImageDecoder.ALLOCATOR_SHARED_MEMORY`（API 28 起）解码时。首次硬件绘制还可能建立 GPU 纹理缓存；
- `Bitmap.Config.HARDWARE` 的像素放在图形内存中，Bitmap 对象仍由 Java 引用链控制生命周期；
- 相机或视频帧常用 Gralloc buffer。不同输出可能各有一条 BufferQueue，多个 `Surface` 对象也可能指向同一个生产端，对象个数和队列数因此不一定对得上；
- Vulkan 应用可显式申请 `VkDeviceMemory`，再把 image 或 buffer 绑定到该内存。

所以这些资源只按 Java 对象数量去换算，两头都会出问题：一个对象可能没有独立 backing allocation（底层内存分配），多个对象也可能共享同一个 DMA-BUF。


### 1.2 同一资源在不同工具里的视角

同一块资源，换一个工具就换一个视角，我们先对照每个工具各自能回答什么：

| 工具或指标 | 主要回答的问题 | 不能直接回答的问题 |
|---|---|---|
| `dumpsys meminfo` | 进程的 smaps（逐映射内存统计）分类与 memtrack 补充归因 | 系统中唯一物理 buffer 总量、分配调用栈 |
| `dumpsys gpu --gpumem` | 驱动上报的全局及各 PID GPU-addressable（GPU 可寻址）总量 | 资源类型、创建位置、DMA-BUF 唯一物理占用 |
| `/proc/PID/fdinfo/FD` | 某进程仍持有的 DMA-BUF fd 及 size/exporter（导出方） | 没有 fd 的 GPU 私有资源、由别处持有的引用 |
| `/sys/kernel/dmabuf/buffers` | 系统中每个 DMA-BUF inode（内核文件对象标识）的 size/exporter | 实际驻留物理页清点、创建调用栈与阻止释放的完整引用 |
| Perfetto GPU memory | GPU 总量随时间的变化及进程归因 | 单个纹理名称、完整分配栈 |
| Vulkan memory tracker / AGI（Android GPU Inspector） | Vulkan API 分配、绑定及单帧资源 | 非 Vulkan 路径的全部系统图形内存 |
| ART heap dump / allocation profile / native heap profile | heap dump 查 Java 引用；allocation profile 查其覆盖范围内的创建栈 | allocation profile 不给完整保留引用图，也不清点全部 GPU backing 字节数 |

所以不同工具的数字要分开读。进程 GPU 总量可能把跨进程 import（导入的共享资源）重复计入；memtrack 则要求按 PSS 规则处理共享、排除类型间重叠。两边直接相加，就有重复计入的风险。


## 2. `dumpsys meminfo`：Graphics 摘要由什么组成

App Summary 里的 `Graphics` 是排查时最常被引用的数字。这一节我们把它拆开：先看明细表里的三个来源，再看聚合时 `SMAPS_UNACCOUNTED` 起什么作用，最后把它和 GPU 映射总量、唯一 buffer 容量放在一起，分清各自回答的问题。

### 2.1 详细行里的三个来源

第一步看明细表。要查 `Graphics` 这一行，我们先按进程名保存明细：

```bash
adb shell dumpsys meminfo com.example.gallery
```

这条命令在 r1 上按进程名匹配 `com.example.gallery`，像 `com.example.gallery:remote` 这样的进程会被漏掉。所以要查加载了这个包的各个进程，我们换用 `adb shell dumpsys meminfo -a --package com.example.gallery`，按 PID 分别保存。已知 PID 时，也可以直接用它代替进程名。

`ActivityThread.dumpMemInfoTable()` 在 `Graphics` 这一行打印了两列。两列都用到下面三类明细，memtrack 的 `GRAPHICS` 类型只是其中一类，和摘要要分开读：

1. `Gfx dev`：libmeminfo 从 smaps 按映射名称识别的设备项。r1 的这处分支只匹配 `kgsl-3d0`，其他 GPU 厂商的设备映射未必算在这一项里；
2. `EGL mtrack`：memtrack `GRAPHICS` 中尚未被 smaps 统计的记录；
3. `GL mtrack`：memtrack `GL` 中尚未被 smaps 统计的记录。

核对 `Pss(KB)` 时，我们按 `Debug.MemoryInfo.getSummaryGraphics()` 的算法来：它加的是这三行各自的 `getOtherPrivate()`，也就是 private clean + private dirty；明细表的 Pss 列直接相加，得到的是另一个数。核对 `Rss(KB)` 时，`getSummaryGraphicsRss()` 加的才是这三行的 `getOtherRss()`。

为什么两列有时一样？`android_os_Debug.cpp` 把 libmemtrack 返回的 PSS 值转成 KiB，同时写进对应行的 `pss`、`privateDirty` 和 `rss`。`EGL mtrack` 的值在两列里一样，`GL mtrack` 也一样。两列有差值时，我们先对照 `Gfx dev` 的 RSS 和私有内存。

mtrack 行里 `privateDirty` 这个列名，本身说明不了底层页全是进程私有的。r1 的 libmemtrack 只按类型和 flag 求和，共享内存的 PSS 分摊由 HAL 负责。

详细表里还可能出现 `Other mtrack`，它来自 memtrack 的 `MULTIMEDIA`、`CAMERA` 与 `OTHER` 分类，App Summary 的 `Graphics` 项不含它。旧工具或 OEM 定制输出的标签可能不同，所以分析报告要保存原始文本。

### 2.2 `SMAPS_UNACCOUNTED` 的设计目的

再看聚合的另一半：`android_os_Debug.cpp` 调用以下三个 libmemtrack 聚合函数：

- `memtrack_proc_graphics_pss()`
- `memtrack_proc_gl_pss()`
- `memtrack_proc_other_pss()`

这三个函数只累加带 `MemtrackRecord.FLAG_SMAPS_UNACCOUNTED` 的记录。HAL 需要把 smaps 尚未计入的内存标出来，避免 `Debug.MemoryInfo` 把同一映射统计两遍。

<!-- gracker-diagram: ed10-04-memtrack-to-graphics-summary -->
![从 HAL 类型与 flag 到 JNI 字段，再到 Graphics 摘要](../../assets/diagrams/ch10/ed10-04-memtrack-to-graphics-summary.png)

图：r1 的 `Graphics` 摘要。沿 `getSummaryGraphics()` 这条路径算出的是 `Pss(KB)`；`Rss(KB)` 另取同三行的 RSS。`Gfx dev` 来自 smaps，另外两行来自 memtrack。HAL 要在上报前处理共享分摊和去重，`Other mtrack` 不进这两列。

`IMemtrack.aidl` 要求各类型之间互不重叠。对单个进程，具体分类如下：

- `GRAPHICS + SMAPS_UNACCOUNTED` 报告该 PID 映射到 CPU 或 GPU 地址空间的 DMA-BUF 的 PSS。同一块 buffer 两边都映射了，只计一次；
- `GL + SMAPS_UNACCOUNTED` 报告该 PID 未被 smaps 统计的 GPU private allocation（GPU 私有分配）；
- `OTHER + SMAPS_UNACCOUNTED` 报告剩余的未统计设备内存；
- `VM_PFNMAP`（按物理页帧号建立的特殊映射）在 smaps 中可能得到 0 RSS/PSS，也属于 memtrack 要补充的范围。

`SMAPS_UNACCOUNTED` 只是一个筛选条件，驱动漏报或 HAL 分类错误它都发现不了。按 AIDL 约定，HAL 不支持某项操作时应返回 `EX_UNSUPPORTED_OPERATION`；在 r1 中，只要有一类查询导致 `memtrack_proc_get()` 失败，JNI 就会跳过整组 mtrack 赋值。某行明细各项全为 0 时，`ActivityThread` 还会省略这一行。所以看到 0 或缺行，我们先换个观测点查进程还持有哪些资源；跨设备比较前，再记下各自的 memtrack HAL、GPU 驱动和 build，确认两边算的是同一个范围。

### 2.3 PSS、GPU 映射总量与唯一 buffer 容量

这三个数字各自回答的问题不一样，我们分开看：

- PSS 尝试把共享资源按引用者分摊，回答进程该分到多少共享成本；
- `gpu_mem_total` 描述驱动认为某 PID 映射到 GPU 地址空间的总量，回答该进程的 GPU 地址空间目前覆盖多少内存；
- `/sys/kernel/dmabuf/buffers` 按 inode 列出唯一 DMA-BUF，回答系统当前存在哪些唯一共享 buffer。

同一块 DMA-BUF 被两个进程导入 GPU 时，两个 PID 的上报量都可能把它算进去。要看驱动给这块 GPU 上报的全局总量，查同一 `gpu_id` 下 `pid = 0` 的 `gpu_mem_total`；各 PID 的值相加的话，共享部分就可能被重复计入。

memtrack 也用 PID 0，但统计范围更窄：按 r1 的 `IMemtrack.aidl`，`getMemory(0, GL)` 中带 `SMAPS_UNACCOUNTED` 的记录应报告全局 GPU 私有内存，其他类型对 PID 0 应报 0。它只覆盖私有内存，和 `--gpumem` 的 `Global total` 是两个量。

按 inode 去重得到的是 DMA-BUF 对象的容量汇总：系统里现在有哪些对象、各有多大。至于每个字节是否真的驻留、不同对象的 backing 页有没有重叠，已经超出它的范围，所以它和 App Summary `Graphics` 之间也做不了等式校验。

<!-- gracker-diagram: ed10-04-shared-buffer-accounting-views -->
![同一 DMA-BUF 的多方导入、GPU 总量与对象容量分开记账](../../assets/diagrams/ch10/ed10-04-shared-buffer-accounting-views.png)

图：只示一个DMA-BUF被producer、consumer/合成器及设备多方引用，usage/mapper/driver决定CPU/GPU映射集合，它们不必相同。各PID GPU-addressable总量可同时覆盖该资源，把它们求和代替不了同GPU的pid0全局记录，后者也仍然是驱动自己报上来的数。sysfs按inode去重只列一次对象容量，不证明各字节已驻留或不同对象backing页互不重叠。PSS/memtrack按对应HAL共享规则归因，不从容量直接除进程数推PSS，也不与Graphics或GPU总量建等式。图中虚线是同一对象另一视角，不是资源额外复制。

## 3. GpuService：从 tracepoint 到快照

### 3.1 `dumpsys gpu --gpumem`

`dumpsys meminfo` 是进程视角；想看驱动自己报的 GPU 总量，我们要换到 GpuService 这条链上。它的事件源是 Android Common Kernel 的 `gpu_mem/gpu_mem_total` tracepoint（跟踪点），要求 GPU 驱动在 allocate、free、import、unimport（分配、释放、导入、取消导入）改变 GPU-addressable 总量时发出更新。事件字段包含 `gpu_id`、`pid` 和当前 size；`pid = 0` 表示全局总量，正 PID 表示进程总量。

GpuService 把一个 eBPF 程序挂到这个 tracepoint 上，并维护以 `(gpu_id, pid)` 为 key 的 BPF map（内核中的键值表）。r1 的 `gpuMem.c` 最多保留 1024 个 key：收到 size 为 0 的事件就删除对应条目，非零事件则更新现有值或尝试插入。这样一来，map 里缺某个 PID 的条目，和读到一条明确的 0，就是两种状态。

map 保存的只是已收到事件的最新值，它不会主动向驱动重新清点，所以初始化状态、驱动上报、容量和更新是否成功，都会影响覆盖面。

`dump()` 则是逐项读取，遍历期间 map 仍可能被更新，各条目的取值时刻彼此错开，整份输出就不是一个原子快照：


```bash
adb shell dumpsys gpu --gpumem
```

输出里的 `Global total` 和各项 `Proc PID total` 都是字节数；同一 GPU 缺少 pid 0 条目时，这一行显示 `Global total: N/A`。初始化失败、map 为空、条目缺失，以及真的收到了 size 为 0 的事件，这几种情况含义各不相同。读取中途失败的话，也可能只输出此前已遍历到的部分。所以拿到输出后，我们先把错误文本一并保存，再用驱动支持情况、同窗口的 ftrace、重复采样和资源操作交叉确认完整性。

<!-- gracker-diagram: ed10-04-bpf-updates-and-missing-values -->
![BPF 非零更新与零值删 key 决定快照怎样解释](../../assets/diagrams/ch10/ed10-04-bpf-updates-and-missing-values.png)

图：驱动tracepoint size是当前GPU-addressable总量，不是这次alloc差值。固定r1按(gpu_id<<32)|pid记录，最多1024keys，非零更新/尝试插入，size0删除key，因此没有条目不等读到显式0。初始化、驱动上报、容量或更新成功影响覆盖；map仅保存已收最新值，不向驱动重新清点。dump逐项读可与更新交叠、非原子，中途失败可留部分输出，同GPU缺pid0显示Global total:N/A。空map/PID缺项可能由零删除、未上报/初始/更新缺口造成，初始化/读取失败另保存错误文本，与同窗事件和资源操作交叉核对，命令完成不是完整性证明。

这条命令适合回答“增长集中在哪个 PID”。它给的是全局和进程两级总量，allocation ID（分配标识）、格式、调用栈、资源名称和驱动内部的碎片都不在输出里；要定位创建点，还得靠 API 级 tracker、应用埋点或厂商工具。

### 3.2 Perfetto 的初始值与增量

想在时间轴上看 GPU 总量怎么变，我们把 GpuMem 接进 Perfetto。`GpuMemTracer` 注册 `android.gpu.memory` 数据源；trace 启动后，工作线程遍历 BPF map 并写入 `GpuMemTotalEvent`，每个条目分别取 `systemTime()`，标记 MONOTONIC 时钟。所以我们从它拿到的是遍历期间的一组初始值，各 GPU/PID 的取值时刻彼此错开；后续变化由另外配置的 `gpu_mem/gpu_mem_total` ftrace 事件提供，仍需检查可用性、丢失和时间覆盖。


要同时拿到初始快照和后续变化，我们把两个数据源都配上：

```protobuf
data_sources {
  config {
    name: "android.gpu.memory"
  }
}

data_sources {
  config {
    name: "linux.ftrace"
    ftrace_config {
      ftrace_events: "gpu_mem/gpu_mem_total"
    }
  }
}
```

只开 ftrace，trace 开始前就已存在、采集期间又保持原样的资源就没有基线；只开 `android.gpu.memory`，只得到启动后的那一次遍历值。两者都依赖对应的驱动 tracepoint，快照还依赖 GpuMem/BPF 已经初始化。上面这段只是数据源部分，要放进含 buffer、持续时间等配置的完整 TraceConfig 里才能执行。

<!-- gracker-diagram: ed10-04-initial-traversal-and-ftrace-coverage -->
![初始逐项遍历与变化事件共同构成时间覆盖](../../assets/diagrams/ch10/ed10-04-initial-traversal-and-ftrace-coverage.png)

图：完整TraceConfig同时包含android.gpu.memory和linux.ftrace gpu_mem/gpu_mem_total，并核对tracepoint/权限、BPF初始化、buffer/duration与丢失/结束状态；正文片段不是独立可执行全配置。GpuMemTracer启动后工作线程逐项遍历BPF map，每条分别systemTime并标MONOTONIC，非所有GPU/PID同一原子瞬间。独立ftrace负责变化，可以和遍历交叠；轨道仅示可能关系、无真实时长比例或先后保证。仅ftrace缺采集前既有不变资源基线，仅初始遍历缺后续变化；首样本前不补零，跨丢事件区间不确定，两侧都不会自动补回缺口。

`android.gpu.memory` 标准库可以给出按进程的区间 counter，不过本文核对的 r1 表 `android_gpu_memory_per_process` 只输出 ts/dur/upid/gpu_memory，没有保留 GPU 维度。多 GPU 设备上这些行分属不同 GPU，直接相加、或者当成同一条进程曲线，都会算错。所以我们改从 GPU 轨道取值，保留 `gpu_id` 和 `track_id`，并在每条轨道内计算持续时间：


```sql
WITH gpu_counters AS (
  SELECT c.ts, c.track_id, c.value,
    CAST(EXTRACT_ARG(t.dimension_arg_set_id, 'gpu') AS INT) AS gpu_id,
    CAST(EXTRACT_ARG(t.dimension_arg_set_id, 'upid') AS INT) AS upid
  FROM counter AS c
  JOIN track AS t ON t.id = c.track_id
  WHERE t.type = 'process_gpu_memory'
), intervals AS (
  SELECT *,
    COALESCE(LEAD(ts) OVER (PARTITION BY track_id ORDER BY ts), trace_end()) - ts AS dur
  FROM gpu_counters
)
SELECT g.ts, g.dur, g.gpu_id, g.track_id, p.pid,
  p.name AS process_name, g.value / 1048576.0 AS gpu_memory_mib
FROM intervals AS g
JOIN process AS p USING (upid)
WHERE g.gpu_id IS NOT NULL
ORDER BY g.ts, g.gpu_id, p.pid;
```

⚠ 工具版本差异：同一份主机合成的双 GPU trace，r1 启动脚本附带的 Perfetto v54.0 会把同 PID 的两个 GPU 样本放进同一条轨道；本次使用的 v58.2 能保留独立的 GPU 轨道，上面的查询就是在它上面验证的。v54.0 缺失 GPU 维度时，本查询因为 `gpu_id IS NOT NULL` 条件一行都不返回——这说的是解析器丢了维度，设备上的 GPU 内存状况还要看解析器和原始 trace；导入时丢掉的维度，SQL 也补不回来。

<!-- gracker-diagram: ed10-04-parser-gpu-dimensions-and-sql -->
![解析器先保留 GPU 维度，SQL 才能在每条轨道内算持续时间](../../assets/diagrams/ch10/ed10-04-parser-gpu-dimensions-and-sql.png)

图：仅正文主机合成双GPU同PID测试：v54.0混为一进程轨且缺GPU维度，v58.2保留独立GPU轨，不是Android设备采集或性能结果。修订SQL过滤gpu_id非空，缺维度输入不返行不等无GPU内存，导入时丢失的信息SQL也恢复不了。固定r1标准表只有ts/dur/upid/gpu_memory而无GPU列，所以从track.dimension_arg_set_id取gpu/upid，在track_id内LEAD算dur，末段只到trace_end；驱动bytes除1048576为MiB非PSS，ts/dur纳秒。首样本前不补零，丢事件区间可失真，归属用事件PID对应upid，不以packet生产者当资源owner。设备支持/权限/初始化/丢失仍另核对，保存解析器和原始trace。

读结果时我们先分清几件事。MiB 是驱动上报量除以 1048576 得到的，和 PSS 是两种统计。ts/dur 为纳秒；最后一段只延伸到 trace 结束，首样本之前不会自动补零，跨丢失事件的区间也可能失真。归属按事件里的 PID 所对应的 upid 来认定，发出 packet 的进程在这里没有决定权。设备上采集时，tracepoint、权限、初始化和丢失这几项仍要逐一检查。

### 3.3 其他 GPU 数据源各有用途

- `gpu.counters` 采集厂商定义的硬件 counter；含义、单位与支持范围依设备而变，频率等指标也可能来自 ftrace。实际注册名还可能带 `.adreno` 等后缀，采集配置需要精确匹配已注册的数据源名。
- `gpu.renderstages` 提供 graphics/compute submission（图形与计算提交）的执行阶段和时长，不保证存在名为“texture upload”的统一 stage。
- `vulkan.memory_tracker` 记录 Vulkan 的 driver/device memory allocation 与 bind（绑定）事件，适合观察 Vulkan 资源生命周期；它不覆盖 OpenGL、HWUI、Camera 和 SurfaceFlinger 的全部资源。
- 部分旧版或厂商内核还导出 DMA heap allocation/free tracepoint；`android17-6.18-2026-06_r6` 这个通用基线里找不到一条可移植的 `dmabuf_heap/dma_heap_stat` 事件，采集配置应以目标设备的 `available_events` 为准。


`dumpsys gfxinfo` 关注帧时间、HWUI 状态和渲染统计，可以与内存时间线对齐；通用 GPU 内存总账仍要用前面 GpuMem/Perfetto 的数据源。

## 4. Kernel 6.18 的 DMA-BUF 观测入口

### 4.1 进程 fd：谁还持有共享 buffer

想知道某个进程此刻还持有哪些共享 buffer，我们来看标准 Linux 接口 `/proc/PID/fdinfo/FD`。DMA-BUF fd 会额外输出 `size`、`count`、`exp_name`，有名称时还会输出 `name`。

下面的 `pidof` 只查进程名为 `com.example.gallery` 的 PID。要覆盖其他进程，先按 §2.1 核对进程名和 PID，再逐个查它们的 fdinfo：

```bash
adb shell '
pids=$(pidof com.example.gallery)
if [ -z "$pids" ]; then
  echo "no matching process" >&2
  exit 1
fi
for pid in $pids; do
  case "$pid" in *[!0-9]*|"") continue ;; esac
  for info in /proc/$pid/fdinfo/*; do
    [ -r "$info" ] || continue
    if grep -q "^exp_name:" "$info"; then
      printf "pid=%s fd=%s\n" "$pid" "${info##*/}"
      grep -E "^(ino|size|count|exp_name|name):" "$info"
    fi
  done
done
'
```

输出里，`size` 是 buffer 容量，`exp_name` 是 exporter，`ino` 可以在同一次观测窗口里和 sysfs 的 inode 对上。`count` 是 dma-buf file 引用计数（固定内核会减去这次 procfs 读取的临时引用），它只数文件引用；持有进程有几个、GPU 映射有几处、可回收比例多大，都要靠别的办法。

不过，进程列表、fd 和引用计数都在变，PID/inode 一旦经历释放重用就换了身份，只适合当本次观测内的临时标识。权限不足、进程退出、fd 转交和没有匹配 buffer，都可能让输出缺失，所以错误信息和采样起止时间要一起保留。


fd 关了，进程里的映射还可能在。权限允许时，我们再查 `/proc/PID/maps`。r1 的 libdmabufinfo 用 `ReadDmaBufFdRefs()` 查文件引用，用 `ReadDmaBufMapRefs()` 找路径以 `/dmabuf` 开头的映射，按 inode 把两边的记录对上。同一个 inode 两边都有时，容量只算一次。只在 maps 里找到时，映射长度也未必等于整个 buffer 的容量，可以用下一节的 `size` 核对。

这两处都看不到只映射在 GPU 地址空间、该进程也没保留 fd 的资源。`/proc/PID/dmabuf` 算不上通用接口，厂商私有节点以目标设备为准。

### 4.2 全局 sysfs：系统里有哪些唯一 DMA-BUF

在 `CONFIG_DMABUF_SYSFS_STATS` 开启时，`/sys/kernel/dmabuf/buffers/<inode>/` 提供 `size` 与 `exporter_name`。我们按 inode 生成一份快照：

```bash
adb shell '
root=/sys/kernel/dmabuf/buffers
if [ ! -d "$root" ] || [ ! -r "$root" ]; then
  echo "DMA-BUF sysfs unavailable or unreadable" >&2
  exit 1
fi
for entry in "$root"/*; do
  [ -d "$entry" ] || continue
  inode=${entry##*/}
  size=$(cat "$entry/size") || continue
  exporter=$(cat "$entry/exporter_name") || continue
  printf "%s %s %s\n" "$inode" "$size" "$exporter"
done
'
```

sysfs（内核对象信息文件系统）在配置和访问权限都成立时，列出当前已登记的 DMA-BUF 对象容量，适合按 inode 去重、按 exporter 聚合。不过遍历过程和两次属性读取之间都可能有对象创建、释放，脚本又会跳过读取失败的项，所以输出只当一次尽力而为的快照看，原子性和无遗漏都谈不上。它也存不下创建调用栈；同一窗口里把 inode 和进程 fd 对上，证明的只是观测那一刻的持有线索，最初的业务创建点要另外去定位。Android user build 还可能限制 shell 读取。

<!-- gracker-diagram: ed10-04-fdinfo-and-sysfs-inode-correlation -->
![同一观测窗口用 inode 关联进程文件引用与全局对象容量](../../assets/diagrams/ch10/ed10-04-fdinfo-and-sysfs-inode-correlation.png)

图：进程脚本处理多个pidof结果并筛可读fdinfo，ino是同窗对象线索，size容量、exp_name导出方、name可选；count为dma-buf file引用计数，固定内核扣本次procfs临时引用，非进程数/GPU映射数/回收比例。sysfs需CONFIG_DMABUF_SYSFS_STATS和权限，按登记inode读size/exporter、去重聚合，失败项跳过留stderr，遍历和两属性读取可遇创建/释放，不是原子无遗漏或物理驻留快照。同采样起止窗按inode关联只证明观测时文件持有，PID/inode可释放重用，权限/退出/fd交接/无匹配均可缺输出。最初创建点与完整持有链另靠资源表/APItracker/heapdump等，别把当前持有者当创建者，也别把capacity当可回收量。

### 4.3 debugfs：实验室设备上的全局调试视图

实验室设备已 root 且挂载 debugfs 时，可以直接读全局列表：

```bash
adb shell su 0 cat /sys/kernel/debug/dma_buf/bufinfo
```

debugfs（内核调试文件系统）是实验室接口，只适合在实验设备上用，格式也不承诺稳定。厂商 GPU 节点同样受驱动、内核版本和 SELinux 约束；报告里记下设备路径和原始输出，Adreno、Mali、PowerVR 的私有路径各自成一套，别互相套用。


## 5. 从增长曲线定位资源持有者

### 5.1 先辨认缓存、延迟释放与泄漏

曲线往上走，我们先分清这是缓存、延迟释放还是泄漏。图形资源的释放常受三类延迟影响：

<!-- gracker-diagram: ch10-04-19-deferred-release -->
![释放请求之后还要核对异步使用与引用](../../assets/diagrams/ch10/ch10-04-19-deferred-release.png)

图：示意队列任务完成与引用清理可能延后于页面退出。缓存平台、异步释放和泄漏需要多轮同状态比较，一次 System.gc 判断不了归零。

- GPU 还在使用底层内存。相关 fence（同步栅栏）的完成信号可以用来判断这批命令何时执行完，它只说明命令结束，内存是否已经回收是另一回事；
- BufferQueue 的 producer、consumer（消费者）或 SurfaceFlinger 仍持有 slot（缓冲槽位）；
- 图片库、HWUI 或图形 API 保留高水位缓存，复用后不继续增长。

预热后曲线走平，我们先查缓存有没有复用同一批资源。BufferQueue 也会保留已分配的 buffer，光看平台期分不出是谁在持有。每轮做相同操作后基线持续上移，更像持有者引用没解除，或者资源销毁不完整。退出页面后短时内不降，就把 fence 和 queue drain（队列中剩余任务处理完毕）的时间放进采样窗口，再下结论。一次 `System.gc()` 调用，并不是图形资源该立刻归零的信号。

### 5.2 可复查的诊断实验

我们建议按同一套脚本保存下列数据：

1. 记录设备型号、Android build、GPU driver、kernel page size 和 app 版本。
2. 冷启动后等待页面稳定，采集 `meminfo`、`--gpumem`、DMA-BUF inode 快照和 Perfetto 基线。
3. 用固定数据集执行同一段页面、相机、视频或渲染操作。
4. 每轮在相同 UI 状态采样，并给 GPU fence 与异步销毁留下可观察区间。
5. 比较进程 GPU 总量、唯一 DMA-BUF、EGL/GL mtrack 与 Java/native 持有者数量。
6. 找到最早开始增长的指标，再选择 Bitmap、Surface、GL/Vulkan 或厂商工具继续定位。

报告里同时保存原始值和差值。只留 App Summary 的 `Graphics` 一个数字，Gfx dev、EGL mtrack 和 GL mtrack 三项就分不开了。


### 5.3 Java 与 native profile 能发现什么

要查谁还引用着 `Bitmap`、`Drawable`、`Surface`、`SurfaceTexture`、`ImageReader`、`Image`、`ImageProxy`、`HardwareBuffer` 或业务缓存，用 ART heap dump。要查 native 层的 wrapper、命令构建对象在哪儿分配，用 native heap profile 看采样到的分配栈。后者不提供完整的保留引用图。

heapprofd 从 Android 10 起可用：默认的 native heap 对 `malloc` 家族、C++ `new` 等分配采样，其他 allocator 需要单独接入；Android 12 起可以选 `com.android.art` heap 看 Java 对象的创建栈，只是样本里没有对象何时被 GC 的信息。Gralloc DMA-BUF 和 GPU 驱动的私有分配在普通 malloc hook 的管理之外，wrapper 的字节数也就代表不了 GPU backing size。

拿到空 profile 时，我们先查采集条件。Android `user` 构建上，目标应用需要可调试（`debuggable`）或允许 shell 分析（`profileable`）。如果有样本但 Java 栈只显示一帧 `unknown`，还要核对 ART 模块版本。Perfetto 文档列出了 Android 12 和 Android 13 的这一已知问题，Android 13 QPR1 已修复。

所以我们的顺序是：先用分配栈找到创建候选，再用 heap dump、应用所有权记录或资源表追查仍被持有的对象，最后和 GPU/DMA-BUF 指标对齐。在对齐之前，分配栈只是线索，资源是否仍然存活要走完追查和对齐这两步才定得下来。


### 5.4 16 KB kernel page 的精确边界

`android17-6.18-2026-06_r6` 的 `dma_heap_buffer_alloc()` 使用 `__PAGE_ALIGN(len)`，DMA heap allocation 的起止按 kernel page（内核页）对齐。16 KB kernel page 下，小 allocation 尾部向上取整后的额外字节数上限更高。

<!-- gracker-diagram: ch10-04-22-page-rounding -->
![按页取整只解释一部分容量差异](../../assets/diagrams/ch10/ch10-04-22-page-rounding.png)

图：示意数学例子：同为 17 KiB 请求，按 4 KiB 页取整得到 20 KiB，按 16 KiB 页得到 32 KiB；只验证页取整，不冒充实际 Gralloc 分配或固定增长率。

有了这条规则，统一的“图形内存增加百分比”仍然推不出来：Gralloc 的 stride（行跨度）、plane（图像分量平面）、格式、压缩、tiling（分块布局）、secure heap（受保护内存区域）和驱动页表粒度，每一项带来的差异都可能超过尾部 page rounding（按页向上取整）。所以比较 4 KB 与 16 KB build 时，我们以 DMA-BUF inode size 和 GPU counter 的实测为准，再按 allocation 尺寸分布解释差异。


## 6. 资源类型与修复方向

### 6.1 Hardware Bitmap

定位到资源类型之后，我们按类型分别处理释放。先看 Hardware Bitmap：`Bitmap.Config.HARDWARE` 在 API 26 引入，像素存放在 graphic memory（图形内存）中，Bitmap 不可变。它能避免每次绘制都从软件像素上传纹理，但会占用图形资源，并限制像素读写和部分 Canvas 操作。


在现代 Android 上，Hardware Bitmap 的 backing resource 要等 Java/native、View、Canvas、RenderThread 和缓存里的使用关系都解除，才具备回收条件。所以常规释放路径是解除引用，`Bitmap.recycle()` 当不了常规释放协议；Java 引用一消失就立即归零，系统也没有这个承诺。

`recycle()` 的文档也提醒，避免对曾用于 View、或者仍可能被其他地方引用的 Bitmap 手工回收。文档里“`invalidate()` 后还需一次 draw pass”的具体例子，是 `reconfigure()` 的使用前提；离开这个前提，它只是一个具体例子，套到任意 Bitmap 的安全 recycle 上就超出了它的适用范围。

<!-- gracker-diagram: ed10-04-hardware-bitmap-owners-and-release -->
![Hardware Bitmap 的持有关系与回收前提分开核对](../../assets/diagrams/ch10/ed10-04-hardware-bitmap-owners-and-release.png)

图：API26+ HARDWARE像素immutable且在图形内存，Java包装/业务引用与backing设备使用分别核对。正常处理优先按显示尺寸解码、限制缓存、解除己方页面/请求/缓存引用并遵守图片库池协议；View/Canvas/RenderThread/native/其他使用者和驱动同步条件仍可延后回收，Java引用消失/一次GC/调用返回均不保证图形值即时归零。手工recycle不是HardwareBitmap常规释放协议，必须先证明没有其他使用者。reconfigure文档invalidate后一次drawpass是该方法前提例子，图下方只作独立语义注解，不表示正常释放后必须执行reconfigure，更不是任意recycle通用同步屏障；不靠固定延迟猜设备使用结束。

图片页面的优先动作是按显示尺寸解码、限制内存缓存权重、在页面和请求取消时移除引用，并让 Glide/Coil 等图片库管理其资源池。`prepareToDraw()` 从 API 24 起可以发起尚未上传 Bitmap 的异步 RenderThread 上传，把部分工作挪到首次绘制之前；它不会等上传完成，帧时间或驻留内存能改善多少也没有承诺。修改像素之后还可能重新上传。

<!-- gracker-diagram: ch10-04-26-prepare-upload -->
![prepareToDraw 将部分上传工作提前](../../assets/diagrams/ch10/ch10-04-26-prepare-upload.png)

图：API 24 起 prepareToDraw 可异步触发 RenderThread 上传；函数返回时上传未必已经完成，像素修改后还可能需要重传。轨道只示一种可能调度，不保证上传在首次绘制前完成，也不提供性能测量或驻留内存下降保证。

### 6.2 Surface、BufferQueue 与媒体资源

应用自己创建的 `Surface`、`SurfaceTexture`、`ImageReader`、`MediaCodec` 和相机 session 都要按各自的 API 关闭。排查相机预览停顿时，我们先看分析代码拿到的是哪种对象：

- 直接用 `ImageReader`（API 19 起）取帧，用完每个 `Image` 就调用 `Image.close()`。`maxImages` 限制同时取出且尚未归还的图像数。占满配额后再取会抛 `IllegalStateException`，生产端也可能阻塞。实时处理通常用 `acquireLatestImage()`；调用时至少要空出两个名额，才能按预期丢弃旧帧。`acquireNextImage()` 按顺序取帧，处理跟不上时会积压，更适合批处理。
- CameraX 的 `ImageAnalysis.Analyzer`（camera-core 1.0.0 起）收到 `ImageProxy`。应用处理完这一帧要调用 `ImageProxy.close()`，不要直接关闭它包装的 `Image`。漏关时，后续帧可能被丢弃，也可能阻塞预览，取决于背压策略。`ImageAnalysis` 解绑后，之前交给分析器的帧就失效了。

`Surface.release()` 只解除本地对服务端 Surface 的引用。`TextureView` 的 `onSurfaceTextureDestroyed()` 返回 `true` 时，由 `TextureView` 释放 `SurfaceTexture`，所以对它的渲染要在回调返回前停掉；返回 `false` 时，调用方负责释放。`SurfaceTexture.release()` 后，其他客户端或 GL 仍引用的 buffer 可能继续占用内存。

如果内存迟迟不降，我们把 codec 的 stop/release、相机 session 的 close 和 GPU counter 放在同一条时间线上，分开查谁还持有 buffer、谁还没用完它。比如显示合成这条路径，release fence 发出完成信号，表示硬件合成器用完了上一块 buffer，队列仍可留着它复用。

<!-- gracker-diagram: ch10-04-28-texture-callback -->
![TextureView 回调返回值决定 SurfaceTexture 释放方](../../assets/diagrams/ch10/ch10-04-28-texture-callback.png)

图：销毁回调返回 true 时由 TextureView 释放 SurfaceTexture；返回 false 时调用方保留责任。SurfaceTexture.release 后仍可能有外部 buffer 引用。

“三缓冲”在 BufferQueue 这里是有前提的，给不出一个适用于所有 producer/consumer 的固定结论。可用 slot 和同时分配的 buffer 数，由 max dequeued（生产者最多取出的槽位）、min undequeued（必须留在队列中的最少槽位）、max acquired（消费者最多持有的槽位）、异步模式和 producer 行为共同决定。每个 buffer 的逻辑 payload（有效像素数据）可以用 `width × height × bytesPerPixel` 粗估，真实 allocation 还要看 stride、plane、格式、压缩和对齐。

<!-- gracker-diagram: ch10-04-29-bufferqueue-count -->
![BufferQueue 数量由配置和状态共同决定](../../assets/diagrams/ch10/ch10-04-29-bufferqueue-count.png)

图：固定 r1 的上限由 maxAcquired、maxDequeued、async/cannotBlock 与 mMaxBufferCount 共同限制；这不是所有场景固定分配三块 buffer 的结论。

### 6.3 OpenGL ES 与 Vulkan

销毁 GL ES 资源时，我们按对象类型分别核对。纹理、buffer 和 renderbuffer 可以由同一 share group 中的 context 共享；FBO（framebuffer object）属于 context 的非共享容器，附件纹理可以共享，把 FBO 本身也当成共享对象就弄错了类型。按对应的 `glDelete*` 删除名称之后，其他 context 里的绑定或容器附件仍可能持有底层对象。引用没解除、使用没完成，都会拖住回收。

<!-- gracker-diagram: ch10-04-30-gl-objects -->
![GL 共享对象与 context 容器分开销毁](../../assets/diagrams/ch10/ch10-04-30-gl-objects.png)

图：GL ES3.2 允许纹理、buffer、renderbuffer 等共享，FBO 是不共享容器。删除名称后，其他绑定或容器附件还可能持有底层对象。

EGL Surface 走独立的 `eglDestroySurface(display, surface)` 协议；若仍是某线程的 current surface，会延后到不再 current 时销毁，pbuffer 的纹理绑定还有额外释放条件。它在前面的 GL share-group 对象清单之外。

<!-- gracker-diagram: ch10-04-31-egl-surface -->
![EGL Surface 的销毁时机与 current 状态](../../assets/diagrams/ch10/ch10-04-31-egl-surface.png)

图：流程中的条件描述 EGL API 语义，不承诺所有 driver backing 或跨进程资源在调用返回时归零。

Vulkan 这边要把 object 与 bound memory（绑定到对象的设备内存）分开管理。销毁应用创建的 `VkImage` 前，要等直接或通过 `VkImageView` 使用它的已提交命令执行完。销毁 image 不会自动释放 `VkDeviceMemory`。如果多个资源共用一大块内存，只把用完的 suballocation（子分配）交还给 allocator。调用 `vkFreeMemory()` 前，设备必须已经用完这块内存；仍绑定到它的资源，使用也都要放在释放之前。诊断时用 validation layer（校验层）查用法，用 `vulkan.memory_tracker` 对照分配、绑定和释放事件。AGI 抓帧适合核对单帧命令用到了哪些资源。

<!-- gracker-diagram: ch10-04-32-vulkan-lifetime -->
![Vulkan object 与 device memory 分别管理](../../assets/diagrams/ch10/ch10-04-32-vulkan-lifetime.png)

图：销毁 VkImage 与释放 VkDeviceMemory 是不同操作；子分配还需归还应用 allocator。两者都要满足已提交使用完成、引用与同步规则。

资源销毁时一概插入 `vkDeviceWaitIdle()` 并不划算：它等待该逻辑设备所有队列的工作完成，可能排空流水线。我们按实际依赖用 fence 等机制确认相关使用完成，再处理对象与内存；只有需要等待整个设备空闲时，才考虑 `vkDeviceWaitIdle()`。

<!-- gracker-diagram: ch10-04-33-wait-idle -->
![等待相关 fence 与全设备空闲粒度不同](../../assets/diagrams/ch10/ch10-04-33-wait-idle.png)

图：wait-idle 会等待逻辑设备所有队列；按依赖用 fence 可只等待相关使用完成。以下仅示意等待粒度，不构造测量时长或通用性能收益。

RenderScript 从 Android 12（API 31）起废弃，旧代码中的 intrinsic 可能只在 CPU 上执行。维护时仍需销毁 `Allocation` 等对象。迁移图像操作可以先看平台现有的图像 API 或 Intrinsics Replacement Toolkit；需要 GPU 计算时再评估 Vulkan。

### 6.4 SurfaceView 与 TextureView

`SurfaceView` 的内容来自独立的 Surface layer，系统有机会交给 Hardware Composer（硬件合成器）；`TextureView` 则把 SurfaceTexture 的内容当作 View 层级的一部分，由 HWUI 采样，所以它需要硬件加速窗口，软件渲染时不绘制内容。这条路径可能增加采样与合成工作。一个 `TextureView` 同时只能有一个生产者，已经用于相机预览时，再想用 `lockCanvas()` 往里面画就行不通了。

`TextureView` 支持 View 的 alpha、旋转和裁剪。`SurfaceView` 从 Android 14（API 34）起也支持任意 alpha 值，但要看合成顺序。顺序值非负时，alpha 直接作用于 Surface 内容；为负时，作用于窗口里露出 Surface 的那块区域。后一种情况下，多个 `SurfaceView` 重叠时可能混合出错。

<!-- gracker-diagram: ch10-04-34-view-composition -->
![SurfaceView 与 TextureView 路径不同](../../assets/diagrams/ch10/ch10-04-34-view-composition.png)

图：SurfaceView 可由合成策略交给 HWC；TextureView 在硬件加速 View 路径采样内容。能力与 overlay 资格受版本和内容限制，比较内存时要把这些一起看。

内存上也是同理，给不出“TextureView 一定更大”这样的固定排序：SurfaceView 自己也有 BufferQueue，TextureView 所在的应用窗口同样需要 window buffers，总量由分辨率、格式、queue 深度、overlay 资格（能否直接交给硬件合成器）和内容路径共同决定。相机和视频页面，我们在同一台设备上比较进程 GPU counter、DMA-BUF inode 和帧时间，再结合变换、HDR、DRM 和生命周期需求来选。

## 7. Game、Camera 与 AR 的预算方法

做游戏、相机和 AR 的内存预算，我们先把资源类型列全。游戏的纹理、render target、depth/stencil（深度/模板缓冲）、swapchain image（交换链图像）、staging buffer（传输暂存缓冲区）与 allocator block（分配器管理的大块内存）都要纳入预算。


引擎的 texture streaming（纹理流式加载）或 Vulkan suballocator 改变的是资源管理方式，driver fragmentation（驱动内部碎片）对 AOSP 依旧不可见。做预算时，块内的子分配如果已经计入 allocator block 的容量，记一次就够。

看游戏的系统级趋势，可以用 Perfetto 或多次采样 `--gpumem`。Android 官方现在推荐用 Android Performance Analyzer（APA）分析游戏。APA 面向游戏和基于 Vulkan 的图形应用，其他应用优先用 Android Studio Profiler。用 APA 的 System Profiler 采集时，要选受支持的设备（最低 Android 12），通过 adb 连接并完成设备验证。

要查某条绘制命令用了哪张纹理，可以在 AGI 的 Frame Profiler 里看单帧的纹理、shader、帧缓冲内容和命令对应的 RAM/GPU 内存值。AGI 要求应用可调试，设备至少运行 Android 11，且通过驱动兼容性验证。原生 Vulkan 应用还要启用校验层，先处理警告和错误。

AGI 直接跟踪 Vulkan 命令，抓 OpenGL ES 帧时则通过 ANGLE 转成 Vulkan 命令。别把这条转换路径的内存开销当成原生 GL 驱动的开销。应用用到 AGI 不支持的扩展时，回放还可能出错或崩溃。

Camera2 / CameraX 的预览、录制、分析和 JPEG/RAW 输出可能各用一组 buffer。我们按实际启用的输出逐路核对分辨率、格式、plane、stride 和队列占用。直接用 `ImageReader` 时，`maxImages` 只限制同时持有的图像数；整条队列的容量要另算，它乘单帧大小给不出这个数。

CameraX 的 `ImageAnalysis` 要看背压策略。默认的 `STRATEGY_KEEP_ONLY_LATEST` 忽略 `setImageQueueDepth()`；只有 `STRATEGY_BLOCK_PRODUCER` 使用这个设置，深度里包括正在分析的那一帧。调深队列要多占内存，分析速度长期跟不上时，队列填满仍可能拖住预览。先按 §6.2 核对每帧什么时候归还，再决定要不要调深度。

<!-- gracker-diagram: ch10-04-36-camera-budget -->
![相机预算按输出路径分别核对](../../assets/diagrams/ch10/ch10-04-36-camera-budget.png)

图：预览、录制、分析与 JPEG/RAW 的输出路径可能有不同 buffer 集合；只用传感器分辨率乘一个固定数量，推导不了全部容量。

AR 场景还包含相机输入、环境纹理、depth（深度数据）、mesh（网格）、点云与 render target。切换 session 之后，如果 GPU 总量和 DMA-BUF inode 都持续增加，我们就同时查 session 持有者、Surface/Image 生命周期和引擎资源表，把 Java heap 之外的路径也纳入排查。


## 8. 观测链的局限与发布检查

到这里，AOSP 图形内存链提供的观测点可以串起来了：

- memtrack 为 `dumpsys meminfo` 补充 smaps 看不到的进程图形内存；
- GpuMem 用 eBPF map 保存驱动 `gpu_mem_total` 的全局与进程总量；
- GpuMemTracer 给 Perfetto 提供 trace 启动时的初始快照；
- ftrace 记录 trace 期间的 GPU 总量变化；
- DMA-BUF 的 fdinfo 和 maps 分别给出进程的文件引用和映射线索，sysfs 和调试设备上的 debugfs 可以查全局对象。

这条链给不出跨厂商统一的 allocation call stack（分配调用栈）、资源名或碎片率，应用可调用的 GPU 内存 compact（规整）API，AOSP 同样没有。需要精确到纹理、VkImage 或厂商 heap 时，就换用应用资源注册表、AGI、Vulkan tracker 或目标 GPU 的官方工具。


发布前，我们至少确认下面几项：


- 指标名称、单位、设备 build、GPU driver 与采样时间写进报告。
- 按 PID 保存 `Graphics` 两列。用 `Gfx dev`、`EGL mtrack`、`GL mtrack` 的 private clean + private dirty 之和核对 `Pss(KB)`，用三行 RSS 之和核对 `Rss(KB)`。
- `--gpumem` 支持已验证，0 与“不支持”能够区分。
- Perfetto 同时具备基线和增量，保存解析器版本；多 GPU 查询保留 GPU/轨道维度并检查旧解析器丢失。
- DMA-BUF 按 inode 去重，进程 fd 总和没有冒充系统唯一物理量。
- Hardware Bitmap 通过引用与缓存策略释放，没有依赖随意 `recycle()`。
- `ImageReader` 取出的 `Image` 和 CameraX 交给分析器的 `ImageProxy` 都由使用方及时关闭；Surface、SurfaceTexture、codec、camera session 都有明确的释放方。
- GL/Vulkan 资源销毁满足 context、share group、queue 和 fence 生命周期。
- 4 KB / 16 KB 差异来自同一 workload（工作负载）实测，没有套用固定增长比例。
- 高水位缓存、GPU 延迟释放和持续泄漏已经用多轮时间线区分。

## 参考资料

- [Android 17 `IMemtrack.aidl`](https://android.googlesource.com/platform/hardware/interfaces/+/refs/tags/android-17.0.0_r1/memtrack/aidl/android/hardware/memtrack/IMemtrack.aidl)
- [Android 17 `android_os_Debug.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp)
- [Android 17 `Debug.MemoryInfo`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java)
- Android 17 进程筛选与输出：[ActivityManagerService](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java)、[ProcessList](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessList.java)、[ActivityThread](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)、[toybox `names_to_pid`](https://android.googlesource.com/platform/external/toybox/+/refs/tags/android-17.0.0_r1/lib/lib.c)
- Android 17 DMA-BUF 引用：[libdmabufinfo](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/libdmabufinfo/dmabufinfo.cpp)、[ACK 的 procfs 和 sysfs 统计范围](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-buf-sysfs-stats.c)
- [Android 17 `GpuService.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/GpuService.cpp)
- [Android 17 `GpuMem.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/gpumem/GpuMem.cpp)
- [Android 17 `GpuMemTracer.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/tracing/GpuMemTracer.cpp)
- [Android 17 `BufferQueueCore.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/gui/BufferQueueCore.cpp)
- [Kernel `android17-6.18-2026-06_r6` `gpu_mem.h`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/trace/events/gpu_mem.h)
- [Kernel `android17-6.18-2026-06_r6` `dma-heap.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/dma-buf/dma-heap.c)
- [Linux DMA-BUF 文档](https://docs.kernel.org/driver-api/dma-buf.html)
- [Perfetto GPU 数据源](https://perfetto.dev/docs/data-sources/gpu)
- [Perfetto `android.gpu.memory`](https://perfetto.dev/docs/analysis/stdlib-docs#androidgpu-memory)
- [Bitmap API](https://developer.android.com/reference/android/graphics/Bitmap)
- [Bitmap.Config API](https://developer.android.com/reference/android/graphics/Bitmap.Config)
- [ImageDecoder 的像素分配选项](https://developer.android.com/reference/android/graphics/ImageDecoder#ALLOCATOR_SHARED_MEMORY)、[Android 17 `ImageDecoder.cpp`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/libs/hwui/jni/ImageDecoder.cpp)
- [TextureView API](https://developer.android.com/reference/android/view/TextureView)
- [SurfaceView 的合成顺序与 alpha](https://developer.android.com/reference/android/view/SurfaceView)、[Android 17 `Surface` 的生产端](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_view_Surface.cpp)、[BufferQueue 与 Gralloc](https://source.android.com/docs/core/graphics/arch-bq-gralloc)、[显示同步与 fence](https://source.android.com/docs/core/graphics/sync)
- [Android GPU Inspector](https://developer.android.com/agi)
- [AGI 采集条件](https://developer.android.com/agi/start)、[单帧分析与 ANGLE](https://developer.android.com/agi/frame-trace/frame-profiler)、[Android Performance Analyzer](https://developer.android.com/android-performance-analyzer)、[APA System Profiler 采集条件](https://developer.android.com/android-performance-analyzer/quickstart)

- [Android17 gpuMem.c](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/services/gpuservice/bpfprogs/gpuMem.c)
- [Android17 libmemtrack](https://android.googlesource.com/platform/system/memory/libmemtrack/+/refs/tags/android-17.0.0_r1/memtrack.cpp)
- [Android17 libmeminfo](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/androidprocheaps.cpp)
- [Perfetto固定r1 memory.sql](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/gpu/memory.sql)
- [Perfetto固定r1 GPU parser](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/proto/gpu_event_parser.cc)
- [OpenGL ES3.2规格 §2.6、§5](https://registry.khronos.org/OpenGL/specs/es/3.2/es_spec_3.2.pdf)
- [EGL eglDestroySurface](https://registry.khronos.org/EGL/sdk/docs/man/html/eglDestroySurface.xhtml)
- [Vulkan vkDestroyImage](https://docs.vulkan.org/refpages/latest/refpages/source/vkDestroyImage.html)
- [Vulkan vkFreeMemory](https://docs.vulkan.org/refpages/latest/refpages/source/vkFreeMemory.html)
- [Vulkan wait-idle示例](https://docs.vulkan.org/samples/latest/samples/performance/wait_idle/README.html)
- [RenderScript 迁移指南](https://developer.android.com/guide/topics/renderscript/migrate)
- [SurfaceTexture](https://developer.android.com/reference/android/graphics/SurfaceTexture)
- [Surface](https://developer.android.com/reference/android/view/Surface)
- [ImageReader](https://developer.android.com/reference/android/media/ImageReader)
- CameraX：[ImageAnalysis.Analyzer](https://developer.android.com/reference/androidx/camera/core/ImageAnalysis.Analyzer)、[ImageProxy 的关闭责任](https://developer.android.com/reference/androidx/camera/core/ImageProxy)、[背压策略与队列深度](https://developer.android.com/reference/androidx/camera/core/ImageAnalysis.Builder)
- [16KB page sizes](https://developer.android.com/guide/practices/page-sizes)

- [Perfetto heapprofd 与 ART allocation profiling](https://perfetto.dev/docs/data-sources/native-heap-profiler)
