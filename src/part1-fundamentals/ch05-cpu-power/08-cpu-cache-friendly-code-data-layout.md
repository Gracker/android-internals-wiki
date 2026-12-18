---
title: CPU Cache 友好代码与数据布局优化
chapter: '5.8'
section: '5.8'
status: finalized
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-17'
last_source_verified_at: '2026-12-17'
last_idle_audit_at: '2026-10-23'
last_rework_at: '2026-12-17'
last_verified_against: AOSP android-17.0.0_r1, Android common kernel android17-6.18-2026-06_r6, Android Simpleperf and Startup Profile docs, Arm Cortex-A documentation
confidence: medium
sources:
- type: aosp
  path: frameworks/base/core/java/android/os/LegacyMessageQueue/MessageQueue.java
- type: aosp
  path: frameworks/base/core/java/android/os/CombinedMessageQueue/MessageQueue.java
- type: aosp
  path: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java
- type: aosp
  path: art/runtime/gc/accounting/card_table.h
- type: aosp
  path: art/runtime/gc/accounting/card_table.cc
- type: aosp
  path: frameworks/native/libs/binder/Parcel.cpp
- type: aosp
  path: system/extras/simpleperf/doc/executable_commands_reference.md
- type: aosp
  path: kernel/common/android17-6.18-2026-06_r6/arch/arm64/include/asm/cache.h
- type: aosp
  path: kernel/common/android17-6.18-2026-06_r6/include/linux/cache.h
- type: aosp
  path: kernel/common/android17-6.18-2026-06_r6/Documentation/kernel-hacking/false-sharing.rst
- type: official
  path: https://developer.android.com/ndk/guides/simpleperf
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/overview
- type: official
  path: https://developer.android.com/topic/performance/startupprofiles/overview
- type: official
  path: https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations
- type: official
  path: https://developer.android.com/topic/performance/baselineprofiles/confirm-startup-profiles
- type: official
  path: https://developer.arm.com/Processors/Cortex-A510
- type: official
  path: https://developer.arm.com/Processors/Cortex-A710
- type: official
  path: https://developer.arm.com/Processors/Cortex-A715
- type: official
  path: https://developer.android.com/about/versions/17/changes/messagequeue
- type: official
  path: https://developer.android.com/guide/topics/manifest/profileable-element
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: aosp
  path: art/runtime/class_linker.cc
- type: aosp
  path: art/runtime/write_barrier-inl.h
- type: aosp
  path: system/extras/simpleperf/doc/README.md
- type: aosp
  path: system/extras/simpleperf/cmd_list.cpp
- type: aosp
  path: system/extras/simpleperf/cmd_stat.cpp
- type: aosp
  path: system/extras/simpleperf/event_table_generator.py
- type: aosp
  path: system/extras/simpleperf/event_table.json
- type: aosp
  path: kernel/common/android17-6.18-2026-06_r6/Documentation/ABI/testing/sysfs-devices-system-cpu
- type: aosp
  path: kernel/common/android17-6.18-2026-06_r6/drivers/perf/arm_pmuv3.c
- type: aosp
  path: kernel/common/android17-6.18-2026-06_r6/tools/perf/Documentation/perf-c2c.txt
- type: aosp
  path: kernel/common/android17-6.18-2026-06_r6/fs/proc/task_mmu.c
- type: aosp
  path: kernel/common/android17-6.18-2026-06_r6/mm/slab_common.c
tags:
- cpu-cache
- cache-line
- false-sharing
- data-layout
- dex-reordering
- redex
- locality
- startup-optimization
related_chapters:
- '4.4'
- '5.1'
- '21.4'
- '18.5'
last_consolidated_at: '2026-08-25'
consolidated_from:
- src/part5-app/ch21-startup/10-cache-optimization-cpu-locality.md
---

# CPU Cache 友好代码与数据布局优化

Cache 优化要解决两个问题：让经常一起使用的数据在时间和地址上靠近；让被不同 CPU 频繁写入的数据各自分开，避免挤在同一条 cache line（缓存行，即硬件成块传输和维护的一段连续数据）上。动手之前，我们先要证明当前负载确实受内存层级限制，再让数据布局去匹配访问模式；停在“顺序数组比链表快”这类经验判断上，很容易把力气花错地方。

这里的内存层级，包括各级 cache、地址转换缓存和 DRAM。不同移动 SoC（系统级芯片）的 CPU 核心、频率、cache 容量、共享层级和可用的 PMU（Performance Monitoring Unit，性能监控单元）事件都不一样，在一个机型上成立的结论换个 SoC 未必成立。没有测量支撑的 padding（填充）、prefetch（预取）或对象池，常常只是增加了内存占用，延迟却没有改善。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。设备可能使用其他内核分支。

本文的分析范围包括 Kotlin/Java、NDK C/C++、DEX 布局和系统源码中的局部性设计。调度、EAS 与大小核见 5.1，Baseline Profile 见 21.4，启动测量见 21.1。

## 先建立准确的 cache 模型

手机上两个线程跑在不同的核心上，是否能共用 L2？只知道核心型号还不够。移动 CPU 通常有每核私有的 L1 指令 cache 和数据 cache，L2 可能每核独享，也可能由一组核心共用。再往上还可能有 cluster（核心簇）或整个 SoC 共享的 cache。Cortex-A510、A710、A715 都允许多种 L1/L2 配置，A510 的 L2 甚至是可选的。所以优化之前，我们先把要依赖的 cache 模型建对：层级怎么分、每层多大、哪些核心共享同一层。

设备允许读取 sysfs 时，我们按实际运行的 CPU 查看 `/sys/devices/system/cpu/cpu*/cache/index*/`。先用 `level` 和 `type` 找到目标层级和类型，再看 `size`、`ways_of_associativity`、`coherency_line_size` 和 `shared_cpu_list`，分别核对容量、组相联路数、行大小和共享这一层的逻辑 CPU。`index` 编号和层级是两回事，层级以 `level` 为准。某项属性没有暴露时，硬件有没有这一层 cache，还要查设备资料才能确认。

<!-- gracker-diagram: ch05-08-cache-hierarchy-boundary -->
![移动 CPU 内存层级的配置差异](../../assets/diagrams/ch05/ch05-08-cache-hierarchy-boundary.png)

图：这张图是排查时用的模型，没有画出每种 SoC 的全部旁路和一致性路径。L2 组织、共享末级 cache 和包含关系都要查目标设备，延迟数字也按设备取。

查到层级和容量，仍然算不出一次访存要等多少个周期。实际延迟还受频率、尚未完成的访存请求数、预取、TLB（Translation Lookaside Buffer，地址转换缓存）、DRAM 状态和资源争用影响。排查时可以从这些关系入手：

- 靠近执行核心的层级通常容量小、延迟低；
- 访问落到共享 cache 和 DRAM 时，延迟和能耗通常更高；
- 连续、可预测的访问更容易利用 cache line 和硬件预取；
- 多个核心反复争写同一条 cache line 会增加一致性通信量；
- 工作集（近期反复访问的数据集合）超过有效 cache 容量时，反复扫描它更容易出现未命中。

### 64 字节的适用范围

Android common kernel `android17-6.18-2026-06_r6` 的 arm64 `arch/arm64/include/asm/cache.h` 定义了两个编译期常量：

```c
#define L1_CACHE_SHIFT  (6)
#define L1_CACHE_BYTES  (1 << L1_CACHE_SHIFT)
```

这里的 `L1_CACHE_BYTES` 是 64 字节。同一文件里的 `cache_line_size_of_cpu()` 读取 `CTR_EL0.CWG`（cache 写回粒度编码）。`CWG` 非零时返回 `4 << cwg`，为零时回退到 `ARCH_DMA_MINALIGN`，即 128 字节。所以这里是三个各有依据的问题：L1 的行大小、DMA 的对齐要求、两个计数器之间该隔多远。前两个来自各自的常量，第三个要等测量证实了热点之后再回答。

应用代码可以把 64 字节当作当前常见设备的实验起点；这个数字来自内核基线，Armv8/Armv9 规范里的保证要另行查阅。涉及共享库、DMA 或多代设备时，我们还要结合目标 ABI、设备资料和测量来决定布局。

### 线程迁移对 cache 的影响

线程换到另一个 CPU 后，新核心的私有 cache 里可能没有它刚用过的数据。请求可能由共享 cache、同一一致性域内其他核心的 cache 或 DRAM 满足。看这版 arm64 的 `__switch_to()`，普通线程切换没有统一清空原核心 L1/L2 的步骤。硬件维护缓存一致性，线程间传递数据仍要遵守语言的同步和内存序规则。

<!-- gracker-diagram: ch05-08-migration-and-cache-state -->
![线程迁移后的 cache 状态](../../assets/diagrams/ch05/ch05-08-migration-and-cache-state.png)

图：cpu-migrations 增加只是线索，要联看实际核心、周期、refill 与端到端时间；工作集还在共享层级里时，迁移带来的访存成本可能很小。

迁移的实际成本，取决于这几件事：

- 工作集是否仍在共享 cache；
- 数据是否能从同一 cluster 的其他 cache 获取；
- 两个核心是否跨 cluster；
- 迁移间隔与工作集大小；
- 迁移前后 CPU 的微架构和频率；
- 同期内存带宽与其他任务。

所以 `cpu-migrations` 上升只是一条线索；迁移有没有真的破坏局部性，我们要同时比较 CPU time、周期数、cache refill（从较低层级重新填入）、实际运行的核心和端到端延迟才能判断。

### Hardware cache、ART inline cache 与软件缓存

这一节里说的 L1/L2/L3 是硬件 cache。ART 的 inline cache（内联缓存）记录的是某个调用点出现过的接收者类型，用来优化虚调用。业务代码里的 `LruCache` 保存的是可复用的计算结果。三者都叫 cache，机制和存储层级各不相同，我们分析时要先分清说的是哪一种。业务缓存的容量、淘汰和加载去重见 [4.4 App 内存优化与诊断](../ch04-memory/04-app-memory-optimization.md#业务缓存的容量与冷热分段)。

inline cache 的影响是间接的：它可能让编译器生成更直接的调用路径，从而改变取指、译码等指令前端工作和数据访问。所以它能解释的是调用路径的变化，“某个对象进入过 L1”这类判断要靠别的数据；多态调用的开销里，L1 miss 之外也还有别的部分。

## 局部性的两个方向

cache 模型建对之后，我们接着看访问模式这一侧：局部性有空间和时间两个方向，数据布局要去匹配的就是它们。

### 空间局部性

顺序遍历一个数组时，我们用到的是空间局部性：相邻地址在接近的时间被访问。CPU 以 cache line 为单位传输数据，连续数组通常能吃满一次 refill，预取器也能提前请求后续 cache line。

以 C++ 为例，`std::vector<float>` 的元素连续，链表节点通常分散分配，批量求和时数组一般更有利。不过“链表每个节点必 miss、数组每 line 只 miss 一次”只是最坏与理想这两种模型，分配器复用、节点大小、预取器和 cache 容量都会改变实际结果。

在 Java/Kotlin 里，我们还要分清容器实际保存的内容：

- `IntArray` 连续保存基本类型值；
- `Array<Int>` 存放装箱后的整数引用。`List<Int>` 是接口，底层怎么存取要看实现；
- `Array<MyObject>` 连续存放对象引用，对象本体未必相邻；
- `ByteArray` / `FloatArray` 适合紧凑的批量处理；
- Java 二维数组的外层存放行数组的引用，每一行是独立对象，上一行末尾与下一行开头未必相邻。

<!-- gracker-diagram: ch05-08-values-versus-references -->
![连续数组里的值与引用](../../assets/diagrams/ch05/ch05-08-values-versus-references.png)

图：对象引用连续，对象本体却未必连续。改用基本类型数组的收益还可能来自减少装箱与分配。

把热循环里的装箱集合换成 primitive array（基本类型数组）后，装箱和对象分配可能减少，访问局部性也可能改善。写报告时我们要把这几个因素都列出来，别把全部收益都归给 cache。

### 时间局部性

时间局部性说的是数据在短时间内被重复使用：一个工作块趁它还在 cache 里时把多次计算做完，通常比每轮扫描整个大数据集更有效。

二维数值计算、图片卷积和张量预处理常用 tiling（分块）：把输入拆成小块，在块内完成多个操作后再进入下一块。估算一个 tile 能否放进 L1 数据 cache，要把同时使用的输入、输出、临时数组和栈数据算进去。指令和数据分开缓存时，别把代码大小也从 L1 数据 cache 的容量里扣掉。

<!-- gracker-diagram: ch05-08-tiling-temporal-locality -->
![分块如何增加时间局部性](../../assets/diagrams/ch05/ch05-08-tiling-temporal-locality.png)

图：在同一块里做完相关操作，再换下一块。到了指令和数据共用的层级，还要考虑代码占用；多个核心共用这一层时，其他线程也会争用容量。试几种 tile 大小，固定总工作量，比较耗时、refill 和带宽。

## False sharing（伪共享）：不同字段，共用一条 cache line

我们先看机制。多个 CPU 并发访问同一 cache line、且至少一个 CPU 在写入时，一致性协议就要转移数据，或让其他核心上的副本失效。如果几个线程操作的是不同字段，却因为这些字段落在同一条 cache line 上而产生大量一致性通信，这就是 false sharing。这里的“共享”发生在硬件用来维护一致性的 cache line 上，业务数据本身并没有被多个线程共同修改。

<!-- gracker-diagram: ch05-08-false-sharing-mechanism -->
![False sharing 的缓存行竞争](../../assets/diagrams/ch05/ch05-08-false-sharing-mechanism.png)

图：有害伪共享需要多个 CPU 并发访问同一行且至少一方写入。图里画的是机制，每次访问是否真的产生一次总线事务要看具体情形；分析时仍要区分锁、atomic 重试与真实共享。

典型模式包括：

- 多线程分别更新数组中的相邻计数器；
- 一个线程频繁写状态，其他线程频繁读取同一 cache line 中的配置；
- 锁与被其他 CPU 高频读取的数据挤在同一 cache line；
- 多生产者把各自的 head/tail（读写位置）或统计字段放得过近。

看到这类模式先别急着定性：锁竞争、atomic（原子操作）重试、调度和内存带宽不足，都会产生相似的症状，要靠后面的测量把它们分开。

### 缓解 false sharing 的顺序

缓解 false sharing 时，我们通常按以下顺序排查：

1. 减少共享写入，例如每线程 / 每 CPU 累积后批量归并；
2. 避免无条件写相同值；
3. 把一起读取、一起更新的字段分组；
4. 将高频写字段与高频只读字段分开；
5. 最后才为已经证实的热点增加对齐或 padding，让高频字段落入不同的 cache line。

把 padding 放到最后，是因为它本身有代价：它增加对象大小、cache/TLB 占用和内存流量，也可能把竞争转移到相邻字段。Linux 6.18 的 false-sharing 文档同样要求根据性能数据权衡空间成本。

### NDK 与 Java/Kotlin 的布局控制差别

C++ 可用 `alignas` 指定对齐，再用 `alignof`、`sizeof` 和 `offsetof` 核对构建结果。下面是 C++17 片段，需要 `<atomic>`、`<cstddef>` 和 `<cstdint>`。用 `CounterSlot slots[2]` 存放两个计数器，让两个线程各自更新一个 `value`，和紧挨着放的两个原子计数器做对照：

```cpp
struct alignas(64) CounterSlot {
    std::atomic<int64_t> value{0};
    std::byte padding[64 - sizeof(std::atomic<int64_t>)];
};

static_assert(sizeof(CounterSlot) == 64);
```

它保证的是 C++ 对象布局满足本次构建的 64 字节设计。目标硬件若采用更大的一致性维护粒度，或者数组起始地址、allocator（内存分配器）、ABI 发生变化，我们就要重新验证。原子操作也必须采用符合算法要求的 memory order（内存序）；至于 data race（数据竞争），padding 管不了它。

换到 Java/Kotlin，对象布局属于 ART 实现细节，加几个 `long` 字段之后，字段是否独占 cache line 仍然没有保证；`@Contended` 也不在 Android 公共 SDK 契约之内。应用层更稳的路线是减少共享可变对象、分片计数、批量提交，再以基准测试验证。

### MessageQueue 案例

看到 `MessageQueue.mMessages` 为 `null`，能否据此断定主线程没有待处理的消息？在 Android 17 上，`targetSdkVersion` 为 37 的应用默认使用无锁队列。新实现为兼容保留了 `mMessages`，即使队列里有消息，这个字段也始终为 `null`。

要解释这个现象，得先知道队列走的是哪条路径。AOSP `android-17.0.0_r1` 里能找到 Legacy、Combined 和 CombinedDeli 三份 `MessageQueue.java`。以 CombinedDeli 为例，`enqueueMessage()` 按 `sUseDeliQueue` 选择入队路径。只有走 Legacy 路径时，才适合拿 `mMessages` 链表和队列锁解释这里的行为：取消息的线程可以等到下一条消息到期，入队线程根据 `needWake` 决定是否调用 `nativeWake()`。

排查延迟时，我们先对照线程调度和 native 层的 poll/wake（等待与唤醒），走 Legacy 路径时再查队列锁竞争。即便在 Legacy 源码里，`mPtr` 和 `mMessages` 声明相邻也说明不了它们是否共用一条 cache line。ART 分配字段偏移时会按类型排序、填补空隙。要把延迟归因于伪共享，还得核对实际地址、跨核读写和改变布局后的测量结果。

应用和测试库都别靠反射检查队列。按 Android 17 的迁移指南，相关测试应升级到 Espresso 3.7.0、Robolectric 4.17 或各自的更新版本；使用 `@LooperMode(LEGACY)` 的测试要迁到 `@LooperMode(PAUSED)`。在可调试构建上，可以临时切换兼容性变更 `USE_NEW_MESSAGEQUEUE`，确认问题是否随实现切换而复现。

## C/C++ 数据布局：AoS、SoA 与 hot/cold split（冷热字段拆分）

### AoS 与 SoA 的选择由访问模式决定

我们用一个粒子系统来对比两种布局。Array of Structures（AoS，结构体数组）把一个元素的所有字段放在一起：

```cpp
struct Particle {
    float x, y, z;
    float vx, vy, vz;
    float r, g, b, a;
};
std::vector<Particle> particles;
```

假设 `float` 占 4 字节，`sizeof(Particle)` 为 40，循环只读 `x/y/z`，用到的字段就占 `12/40 = 30%`。能否再拿 12 除以行大小，算出每行用了多少？假设数组从 64 字节对齐的地址开始，第一个粒子的位置在偏移 0–11，第二个在 40–51。第一行已经有两组位置数据，后面还有位置字段跨行的情况。要判断布局改变了多少访存流量，得看实际访问和计数器。

Structure of Arrays（SoA，分字段数组）把同类字段拆成连续数组：

```cpp
struct ParticleBatch {
    std::vector<float> x, y, z;
    std::vector<float> vx, vy, vz;
    std::vector<float> r, g, b, a;
};
```

如果循环只读位置，SoA 可以连续扫描 `x/y/z`，不用跨过速度和颜色字段。如果要根据速度更新位置，`vx/vy/vz` 也属于热数据。一次处理一个粒子的全部字段时，AoS 则能把这些字段放在相邻地址。两者之间还可以采用 Array of Structures of Arrays（AoSoA，分块结构体数组），按 SIMD（单指令多数据）宽度或 tile 分组，在向量化与单元素访问之间折中。

<!-- gracker-diagram: ch05-08-aos-soa-aosoa-layout -->
![AoS、SoA 与 AoSoA 的地址组织](../../assets/diagrams/ch05/ch05-08-aos-soa-aosoa-layout.png)

图：正文 Particle 的字段有效字节为 xyz 12/总40，30% 只是字段占比，缓存行利用率和总线流量要另外实测。只用位置常适合 SoA，常用全部字段则需对照 AoS。

选择时我们测量以下指标：

- 目标循环端到端耗时；
- bytes processed / item（每个元素读写的字节数）；
- L1D refill、LLC（last-level cache，末级 cache）miss 与 TLB miss；
- 向量化报告和生成代码；
- 内存占用与构造成本。

### hot/cold split 还要考虑对象生命周期

hot/cold split 的做法，是把每次迭代都读取的字段放入紧凑的热结构，把调试字符串、低频统计和错误信息放到 cold side（冷数据区），以此缩小热工作集。常见形式是：

```cpp
struct RenderItemHot {
    float transform[16];
    uint32_t flags;
    uint32_t resourceIndex;
};

struct RenderItemCold {
    std::string debugName;
    uint64_t createdAt;
};
```

热结构可以连续存入 vector，cold 数据通过稳定索引关联。代价是多一层索引、两套生命周期和更复杂的更新逻辑；若 cold 字段在常见路径也频繁访问，拆分反而增加一次间接访问。

<!-- gracker-diagram: ch05-08-hot-cold-split -->
![Hot/Cold 拆分与稳定索引](../../assets/diagrams/ch05/ch05-08-hot-cold-split.png)

图：拆分适合常见路径很少使用 Cold 的场景。若两部分总是一起读取，间接访问和维护成本可能抵消收益；以真实结构布局与 workload 验证。

拿想象中的 `RenderNode` 布局来论证方案没有意义。对我们自己的结构运行 `sizeof` / `offsetof`，查看编译器输出的布局 dump，再执行能代表真实负载的 workload benchmark，这三步都要做。

### 连续内存也有扩容与复制成本

`std::vector<float>` 和 Binder `Parcel` 都有连续的数据区，容量增长时可能要重新分配和搬移数据。已知元素数时，可以给 vector 调用 `reserve()`，减少反复扩容。它改变的是容量，不会替你构造新元素。预留过多空间，实际触页后 RSS（常驻内存）也可能增长。

`Parcel` 通过 `mDataPos` 记录读写位置，`setDataPosition()` 可以调整这个位置。连续存放并不要求每次从头读。数据区和对象位置表如何配合，见本章「Binder Parcel：连续数据与独立对象表」。

Parcel 的布局主要服务于 Binder 传输格式（wire format）、安全检查和对象管理，cache 局部性只是连续数据区顺带带来的性质。要回答“Parcel 是不是总比 JSON 快”，我们得把序列化格式、数据规模、解析器和 IPC（Inter-Process Communication，进程间通信）拷贝都放进比较。

## 应用层热路径：先减少工作，再谈对象池

应用层能控制的布局手段比 NDK 少：对象布局由 ART 和分配器决定，可改的主要是“少做工作”和“少引入额外机制”。这一节我们按这个顺序展开：先去装箱和指针追踪，再判断对象池是否划算，最后单独评估分支预测和软件 prefetch——后两者与 cache miss 属于不同机制。

### 避免装箱和指针追踪

在图像、音频、统计和几何运算中，我们可以优先评估 primitive array、紧凑 buffer 或专用集合。以存放装箱浮点数的 `ArrayList<Float>` 为例，读元素时要先取引用，再沿着引用找到对象里的值。这种访问方式叫 pointer chasing（指针追踪）。相比之下，`FloatArray` 把数值直接排在一起。

业务层的所有模型也不必都改成数组。对不在热点的代码，可读性与正确性更重要；常见做法是保留清晰的业务对象，只在性能分析确认是热点的计算环节，把数据转换为批量 buffer。

### 对象池的成本

在 ART 使用线程本地分配缓冲区（TLAB）且剩余空间足够时，分配可以走快速路径。开启分代收集时，短命对象也有机会在年轻代回收。换成对象池之前，要把下面这些成本算进去：

- 状态重置不完整；
- 生命周期和线程安全更复杂；
- 池仍在使用时，它通过强引用保留的空闲对象也计入 live set（GC 判定为存活的对象集合）；
- 旧对象未必仍在目标 CPU 的 cache；
- 池自身产生锁竞争或共享写入。

`Message.obtain()` 的回收池只说明 framework 在这个场景采用了特定复用策略，推广到“所有临时对象都适合池化”就过了。我们先用 allocation profiler（分配分析器）、GC pause（垃圾回收停顿）、CPU 和内存数据确认分配成本，再比较“直接分配”“批量分配”“复用”三种方案。

### 分支预测开销与 cache miss 的区分

分支预测错误时，CPU 要丢弃错误路径上的推测执行结果，重新从正确路径取指。分支条数和清空流水线的次数之间没有一一对应的关系。间接跳转的目标预测也影响取指和译码，这与 data-cache miss 是两种机制。三元表达式未必生成无分支指令，`__builtin_expect` 也只是告诉编译器你预期表达式取什么值。

优化分支时，我们要把 `branch-misses`、生成后的机器码和端到端时间放在一起看。把错误路径移出热函数可能改善指令布局，但函数内联、LTO（链接时优化）和 PGO（运行数据驱动的优化）会再次改变代码，源码排列直接代表不了最终的 instruction-cache 布局。

### 是否手动 prefetch

`__builtin_prefetch()` 是提示，编译器和硬件可以按各自规则处理。预取目标可以无效，但地址表达式本身仍要合法：例如 `p->next` 的求值仍要求 `p` 有效；提示本身也不提供线程同步或数据可见性保证。线性数组通常已有硬件预取兜底；链表、树或多流访问有时能从软件 prefetch 获益。

prefetch 距离太近，数据可能来不及到达；距离太远，又可能提前挤出仍在使用的 cache line。目标地址不在页表中时，还可能增加地址转换工作。把改动放进通用库之前，我们至少要在两类核心、冷/热数据和有/无并发负载下比较，并检查能耗；单次 microbenchmark（微基准）的 p50（中位数）结果撑不起这个决定。

## DEX 局部性：Startup Profile 与构建配置

看启动阶段的代码局部性时，我们先要弄清 DEX 里类的排列顺序是怎么来的。DEX 标识符与类定义受格式排序约束，和“按源码出现顺序排列”是两回事；ART 的 AOT（Ahead-of-Time，预先编译）和 JIT（Just-in-Time，即时编译）产物也不会机械复制 DEX 顺序。

Android 工具链在两个阶段使用这些规则：

- Baseline Profile 供 ART 对常用方法进行 AOT 编译。Android 8.0–8.1 上，接入 `androidx.profileinstaller` 后，首次运行时安装规则，ART 可在设备空闲时编译。Android 9 起，Google Play 可在安装应用时利用 Baseline Profile；安装方式不同，编译状态也可能不同，要分别确认。
- Startup Profile 在构建期指导 R8 优化 DEX 布局。它只需要覆盖应用首次显示所必需的路径。

把启动关键类和方法集中到首个 `classes.dex`，有机会减少启动时触及的 DEX 页。首个 DEX 装不下时，启动代码还会溢出到后续 DEX。要解释启动时间的变化，可以对照缺页、映射和编译状态；只看启动时间，推不出 instruction-cache miss 减少了多少。

### 当前构建要求

生成规则和使用规则时，构建配置正好相反：

- 生成 `startup-prof.txt` 的变体要关闭混淆和优化（`isMinifyEnabled = false`）。Baseline Profile Gradle 插件会处理这一步。为启动场景设置 `includeInStartupProfile = true`，再检查生成的类名和方法名是否仍可读。
- 消费规则的 release 变体要开启 R8、混淆、压缩和完整优化（`isMinifyEnabled = true`）。DEX 布局优化从 AGP 8.1 可用。8.1–8.2 要在应用模块的 `baselineProfile {}` 里设 `dexLayoutOptimization = true`，8.3 起默认开启。

官方创建指南建议使用 AGP 8.2、Jetpack Macrobenchmark 1.2.0、Android Studio Iguana 或各自的更新版本。AGP 8.2 不支持每个构建变体（variant）使用独立的 Startup Profile；用 Baseline Profile Gradle 插件 1.2.3 或更新版本自动合并各变体的规则。需要独立规则时，升级到 AGP 8.3 或更新版本。

### 生成、验证、A/B 测量

依赖库可以贡献 Baseline Profile；Startup Profile 则只收录应用自己定义的启动测试生成的规则。先覆盖常用的桌面图标、deep link（直接打开应用内指定页面的链接）、通知等入口。首屏之后的滚动、跳转可留在 Baseline Profile 里，别让它们挤占首个 DEX。

我们先检查产物。下面两种方法可以任选，也可以交叉核对：

1. 用 APK Analyzer 查看启动类的分布。如果 Android Studio 提示启动类放不进一个 DEX，使用 R8 8.3.21 或更新版本执行 `./gradlew assembleRelease --info`，查看启动类里包含了多少非启动方法。应用或依赖库引用了 desugared API 时，随包提供的兼容实现总在最后一个 DEX，这个 DEX 不参与布局优化。
2. AGP 8.8 起还可以检查 AAB 里的 `BUNDLE-METADATA/com.android.tools/r8.json`。查看 `dexFiles` 中是否至少有一项 `"startup": true`，把各项 `checksum` 与包内对应 DEX 的 SHA-256 逐一核对。全为 `false` 时，先检查是否启用了布局优化、输入规则是否已混淆。校验和不匹配时，查 R8 之后是否还有步骤改写 DEX。官方这套命令只在 Linux 上测试过。

再测收益。我们用同一份代码、同一套规则和工具链构建两份 release APK：A 关掉 `dexLayoutOptimization`，B 打开。两组都保留 Baseline Profile，组内重复测量用同一份 APK。比较包大小，并用 Macrobenchmark 在同一台真机上对照各入口的启动时间。两组保持相同的系统版本、编译模式和初始应用数据，控制设备温度；别拿模拟器耗时代替真机结果。

被测应用要允许性能分析，使用非调试构建。`StartupMode.COLD` 会在 `setupBlock` 与 `measureBlock` 之间杀掉应用进程，`WARM` 则保留进程、重启 Activity，两种结果分开看。Android 14 之前，Macrobenchmark 重置编译状态需要重装 APK；依赖登录状态的测试要恢复数据，或自行控制编译并使用 `CompilationMode.Ignore`。

<!-- gracker-diagram: ch05-08-startup-versus-baseline-profile -->
![Startup 与 Baseline Profile 的不同阶段](../../assets/diagrams/ch05/ch05-08-startup-versus-baseline-profile.png)

图：图里的“固定 APK”指每组内部固定产物。只在同一个 APK 上切换 ART 编译模式，测不出构建期 DEX 重排的影响。

与当前应用、构建链无关的 Redex 百分比，引用来当预期收益没有意义；官方给出的经验范围只够用来决定要不要实验，发布结论应来自我们自己的 A/B 数据。

## Simpleperf：从症状到证据

`simpleperf stat` 能回答“同样的工作量，硬件事件出现了多少次”，`simpleperf record` 和 `report` 能帮我们找到热点符号。要追到哪两个字段挤在同一条 cache line 上，还得有访存地址。

### 先查看设备支持哪些 PMU 事件

下面我们用 Android 17 基线的 Simpleperf，在设备 shell 的可写目录里执行。老设备先检查本机工具支持哪些选项。普通非 root 设备上，用 `--app` 分析允许调试或允许 shell 分析的应用。示例里的 `com.example.app` 要换成实际包名，先启动应用，再在采集窗口内重复目标操作。

Android 10（API 29）起，可以在 `<application>` 下声明 `<profileable android:shell="true" />`，让预装工具分析非调试构建。API 30 起，`android:enabled` 默认为 `true`，设为 `false` 会禁用分析。调试构建会改变运行开销，适合排查，不宜用来验收耗时。应用允许分析，只是满足了权限这一项；具体哪些 PMU 事件可用，还要看下面 `list` 的输出。

```bash
simpleperf list
simpleperf list raw
simpleperf list --show-features
simpleperf stat --print-hw-counter
```

`list` 列出可用事件，`list raw` 只看原始硬件事件。留意每个事件后面的 CPU 列表：`may supported on cpu` 表示内核允许打开事件，但探测时计数为零，支持状态仍待确认。`--show-features` 可以查 `dwarf-based-call-graph`，`--print-hw-counter` 则显示每个 CPU 可用的硬件计数器数量。像 `raw-l2d-cache-refill` 这样的事件名和适用核心，都以本机输出为准。

### 先做分组计数

假设设备支持下面四个事件，我们只统计用户态（`:u`），让后面的热点采样也用这个范围：

```bash
simpleperf stat --app com.example.app --verbose \
  --group cpu-cycles:u,instructions:u \
  --group cache-references:u,cache-misses:u \
  --duration 10
```

同一个 `--group` 里的事件一起调入、调出。第一组用指令数除以周期数，得到 IPC（instructions per cycle，每周期指令数）；第二组用 `cache-misses` 除以 `cache-references`。计数器不够时，不同组可能分时复用。看 `--verbose` 输出里的 `time_enabled` 和 `time running`：实际计数时间很短或出现复用警告时，减少同时测的事件，分组重测。没有运行时间或分母为零时，不算比值。

这里的 `cache-misses` 到底是哪一级？沿着 Simpleperf 的 `event_table_generator.py` 查到内核 `drivers/perf/arm_pmuv3.c` 的 `armv8_pmuv3_perf_map`，在这个基线上，`cache-misses` 对应 `L1D_CACHE_REFILL`，`cache-references` 对应 `L1D_CACHE`。一次 L1 数据 cache 重新填入，数据可能来自 L2，它和一次末级 cache 未命中或 DRAM 访问是两回事。换内核、PMU 或核心类型，要重新核对映射和支持情况。

没有适用于所有负载的 miss 比例阈值。比如两版循环处理同样多的粒子，一版访问次数和 refill 次数都减少了，若访问次数降得更快，比例反倒会上升。我们把每个粒子的 refill 次数、总耗时和吞吐量列在一起，再决定改动值不值得保留。

### 再做热点采样

做热点采样时，我们在同一入口、同样的输入下重放负载：

```bash
simpleperf record --app com.example.app \
  -e cache-misses:u --duration 10 --call-graph dwarf
simpleperf report --sort dso,symbol
```

`report` 默认读取当前目录的 `perf.data`，这里按共享库等二进制文件和符号聚合。想看调用关系，再用 `simpleperf report -g`。如果有直接分析目标进程的权限，也可以把两条采集命令中的 `--app com.example.app` 都换成 `-p` 加实际 PID。别把整个应用的计数和单个线程的采样混在一起。

Android 8 上，Simpleperf 对 Java 代码的分析限于已完全编译的代码；Android 9 起，ART 解释器支持 DWARF 栈回溯。回溯依赖可用的展开信息，栈可能不完整，采样本身也有开销。即使成功定位到指令附近，样本也未必带有被访问的数据地址，单靠热点符号还定不下 false sharing。

### 低 IPC 与 memory-bound 的判断

IPC 低有很多可能的来源，memory-bound（主要受内存访问限制）只是其中之一：

- branch miss 或 instruction-cache / TLB 压力；
- 长依赖链；
- 锁等待附近的短运行片段；
- 指令前端或执行后端的 stall（停顿）；
- 不同核心宽度与频率；
- PMU multiplexing 或统计窗口错误。

要判断负载是否真的受内存访问限制，我们至少要结合以下几类信息中的一部分：cache/TLB refill、backend stall（执行后端停顿）、内存带宽或访问延迟采样；同时通过改变数据布局或工作集做可控实验，看指标是否随之移动。

用 Perfetto 的 `sched_slice` 对照线程何时在哪个 CPU 上运行，再结合线程状态和应用标记的时间区间看它在等什么。Android 9 起可采集 CPU 频率信息，`power/cpu_frequency` 的支持情况则因平台而异。每个线程的 IPC，要用同一计数范围内的指令数和周期数来算；调度和频率轨迹给的是时间上下文，这两个数得从计数器拿。用 Simpleperf 和 Perfetto 对照同一负载时，要注明数据来自一次采集，还是两次重放。

### False sharing 的地址级定位

在 arm64 上，`perf c2c` 依赖硬件和内核都支持的 Arm SPE（Statistical Profiling Extension，统计分析扩展）。它只抽样部分访存操作。拿到带数据地址、读写类型和访存来源的样本后，可以这样查：

1. 找到多个 CPU 反复访问的缓存行，确认至少一方在写入。
2. 结合带符号的二进制文件、对象基址和 `pahole` 或 `offsetof` 给出的字段偏移，把访问地址对应到字段。
3. 如果线程争用的是同一个计数器，那是真实共享。只有定位到同一行里的不同字段，才有理由按伪共享继续查。

量产 Android 设备上未必有这些条件。可以先做前面两个计数器的对照实验：保持线程数、每线程更新次数和原子操作的内存序不变，确认线程在不同核心上并发运行，只改字段间距。比较吞吐量和可测到的原子操作重试次数、cache 事件、功耗。改成分片后批量归并是另一组实验，因为它还改变了共享写入次数。没有地址级数据时，结论写到“现象与共享 cache line 竞争一致”为止。

### 内存统计与 cache 事件的分工

`Debug.MemoryInfo` 的 `dalvikPss`、`nativePss` 和 `otherPss` 用于进程内存归因。PSS 会把共享页按比例分摊。再看 `/proc/<pid>/smaps`，`AnonHugePages` 统计匿名透明大页占用，`FilePmdMapped` 统计通过 PMD（页中间目录）映射的文件大页。这些数字描述的是进程内存和大页映射的状态；两个字段是否共用一条 cache line，要回到 cache 事件与地址级采样上来判断，TLB miss 次数也要用 TLB 事件去数。

<!-- gracker-diagram: ch05-08-false-sharing-evidence-boundary -->
![False sharing 测量与内存统计的分工](../../assets/diagrams/ch05/ch05-08-false-sharing-evidence-boundary.png)

图：低 IPC 或普通 cache miss 只能当线索，false sharing 要靠地址级采样来定位。SPE、perf c2c 与数据来源信息在设备上未必可用；PSS 与 smaps 可帮助理解内存或页表状态，两个字段是否正在争用同一行还是要回到 cache 事件与地址级采样上来。

同样，看 Linux 的 SLUB slab allocator（小对象分配器）时，具体 alignment（对齐方式）取决于架构、cache flags、对象大小和创建参数，对象大小并不是统一向上取整到 cache-line 的整数倍。16 KiB page 对 slab order（一个 slab 占用的连续页阶数）、内存碎片和 TLB 的影响，也需要单独测量。

## 系统源码中的局部性设计

这一节我们看三类能从源码直接核对的布局设计：ART 卡表的偏置基地址、Binder Parcel 的连续数据区、内核的 cache 对齐宏。每一类先看源码里的常量能确认什么，再看从这些常量出发，性能结论能走到哪一步。

### ART CardTable：一字节表示 1 KiB 堆区间

ART 的 `CardTable`（卡表）定义 `kCardShift = 10`，表里每个字节对应 1 KiB 堆区间。以 `WriteBarrier::ForFieldWrite()` 为例，需要标记时，写屏障调用 `MarkCard(dst.Ptr())`，标脏的是持有这个字段的对象所在的卡。启用空值检查时，写入空引用可跳过标记。GC 扫描时能据此筛选要处理的区间，除此之外还要扫描根、遍历对象。

`CardTable::Create()` 为表额外分配 256 字节，并调整 `biased_begin`（带偏置的基地址），使其地址低字节等于 `kCardDirty`。源码注释说明，这样 JIT 生成的写屏障不必另行构造或加载 dirty 常量，可以减少生成代码中的指令。

按 `CardTable::CardFromAddr()` 的算法，把对象地址右移 10 位，加上 `biased_begin_`，就得到要写的卡表字节地址。`kCardDirty`、`kCardAged` 和 `kCardAged2` 标记的是 GC 处理这张卡的状态。

<!-- gracker-diagram: ch05-08-art-card-table-addressing -->
![ART 卡表的粒度、偏置与脏卡](../../assets/diagrams/ch05/ch05-08-art-card-table-addressing.png)

图：1 KiB 是一个卡表字节覆盖的堆区间，256 字节是调整基址的余量，两者都不是 CPU 的 cache line 大小。

两个线程给同一个卡表字节写入脏标记，和分别写入同一缓存行里的不同字节，是两种不同的共享。后者才符合伪共享的访问模式。至于它是否拖慢程序，还要看线程实际跑在哪些核心上、写入有多频繁，以及目标指令集和编译器后端生成的写屏障代码。

### Binder Parcel：连续数据与独立对象表

Binder `Parcel` 用 `mData` 保存连续数据，`mDataPos`、`mDataSize` 和 `mDataCapacity` 分别记录当前位置、数据长度和容量。以 `writeInplace(len)` 为例，`pad_size(len)` 把长度向上补齐到 4 字节的整数倍。空间不足时，`growData()` 计算新容量，再交给 `continueWrite()` 处理。根据缓冲区的所有权和清零要求，它可能调用 `realloc`，也可能另行分配并复制数据。内核 Binder 的对象偏移记在 `mObjects`，RPC 路径则用 `mObjectPositions`。

这套布局方便顺序序列化和内核 Binder 处理，也能减少普通字段的指针追踪。代价同样存在：扩容、对象验证、FD 复制和大块二进制数据仍可能成为主要成本。源码结构只解释数据放在哪里，性能结论我们还要靠具体 transaction 测量。

<!-- gracker-diagram: ch05-08-binder-parcel-data-and-object-layout -->
![Binder Parcel 的数据区与对象位置表](../../assets/diagrams/ch05/ch05-08-binder-parcel-data-and-object-layout.png)

图：Parcel 的读取位置可以调整，内容也分在连续数据区和独立的对象位置表里。连续 mData 有局部性，但 Binder wire format、所有权、安全检查与 FD 管理同样决定性能。

### Linux cache 对齐宏表达了取舍

内核 6.18 的 `include/linux/cache.h` 提供：

- `__read_mostly`，把热路径会读取、但很少修改的数据集中到特定区域；
- `__cacheline_aligned` / `____cacheline_aligned_in_smp`；
- cacheline group begin/end；
- `cache_line_size()`。

文件注释明确要求谨慎使用 `__read_mostly`，并根据性能分析结果决定是否采用。紧凑排列可以减少读取的 cache line 数，对齐隔离则会增加空间占用，这是一对取舍。我们在应用层可以借鉴的是这套决策顺序：内核宏本身搬不过来，也没有必要让所有结构都独占一条 cache line。

## 一套可执行的优化流程

### 1. 固定业务指标

我们先选择用户可感知或系统必须满足的指标：帧耗时、启动时间、音频 deadline、每秒处理量、单次能量。cache counter 是用来解释现象的硬件计数，业务指标才是验收标准。

### 2. 找到 CPU 热点

我们用 Perfetto 确认线程何时在运行、是否被抢占或迁移；用 Simpleperf 的 cycles / instructions 找 CPU 热点。若线程多数时间阻塞，先查锁、I/O 或 Binder。

### 3. 验证 memory hierarchy 假设

我们在设备支持范围内加入 cache、TLB 和 stall 事件。改变工作集大小、遍历顺序或字段布局，观察硬件事件与业务耗时是否出现可重复、方向一致的变化。

### 4. 一次只改一个主要变量

我们分别比较：

- primitive array 与 boxed collection（装箱元素集合）；
- AoS、SoA、AoSoA；
- 每线程分片与共享 atomic；
- 有无 reserve；
- 有无 Startup Profile；
- 有无 prefetch / 不同 tile。

一次同时改算法、线程数、数据结构和编译选项，收益就解释不清了。

### 5. 覆盖大小核与热状态

我们至少要在目标机型的常见调度状态下重复实验。为了 cache 实验把生产代码永久绑核是不可取的；可以在受控 benchmark 中记录实际运行的 CPU，并分别观察性能核和能效核。长时间负载还要记录温度、热限制状态和频率，免得把降频差异误认为 cache 收益。

### 6. 检查代价

布局优化可能增加：

- RSS 与 allocator 产生的内存碎片；
- TLB miss；
- 初始化和转换成本；
- 代码复杂度；
- 低端设备上的工作集；
- 多份数据的一致性维护。

业务指标在代表性设备和输入上稳定改善了，我们才保留这个改动。

## 结论

Cache 友好代码要让经常一起使用的数据在时间和地址上靠近。不同核心频繁访问同一行里的不同字段，且至少一方写入时，先试着减少共享写入；确认行竞争拖慢了业务，再考虑把字段分开。

- Kotlin/Java 优先减少装箱、指针追踪和共享可变状态；
- NDK 使用连续容器、hot/cold split、SoA/AoSoA 和经过验证的对齐；
- 启动代码通过 Startup Profile 交给 R8/D8 做 DEX layout；
- 系统级问题通过 PMU、地址级采样和源码布局核对。

所有规则都有反例。数组可能因转换成本输给对象模型，padding 可能因内存膨胀变慢，prefetch 可能污染 L1，Startup Profile 也可能因为覆盖错误入口而收益很小。先测量，再做最小改动，最后我们回到端到端指标验收。

## 源码核对索引

内核文件均相对于 `kernel/common` 的 `android17-6.18-2026-06_r6` 标签，其余源码相对于 AOSP `android-17.0.0_r1`。

- `art/runtime/gc/accounting/card_table.h`、`card_table.cc` 与 `art/runtime/write_barrier-inl.h`
  - `kCardShift`、卡状态、基址偏置与写屏障的标记条件。
- `frameworks/native/libs/binder/Parcel.cpp`
  - `writeInplace()`、`growData()`、`continueWrite()` 和对象位置管理。
- `system/extras/simpleperf/event_table_generator.py` 与 `drivers/perf/arm_pmuv3.c`
  - 从 Simpleperf 的通用事件名追到 `PERF_COUNT_HW_*`，再核对 PMU 映射。
- `arch/arm64/include/asm/cache.h` 与 `include/linux/cache.h`
  - 64 字节 L1 基线、`CTR_EL0.CWG`、DMA 对齐、只读为主的数据和字段分组。
- `Documentation/kernel-hacking/false-sharing.rst` 与 `tools/perf/Documentation/perf-c2c.txt`
  - 伪共享的定位和缓解方法，以及 arm64 上 SPE 采样的限制。
- `fs/proc/task_mmu.c` 与 `mm/slab_common.c`
  - 核对 `smaps` 的输出字段和 `calculate_alignment()` 的对齐条件。

## 参考资料

- [Android Simpleperf documentation](https://developer.android.com/ndk/guides/simpleperf)
- [Arm cache hierarchy](https://learn.arm.com/learning-paths/servers-and-cloud-computing/memory-subsystem/cache-hierarchy/)：cache 层级、组相联和预取概念；其中服务器示例的数值不作为 Android 通用参数。
- [Arm AoS/SoA 布局示例](https://learn.arm.com/learning-paths/servers-and-cloud-computing/performix-memory-access/how-to-3/)：按热循环字段选择数据布局。
- [GCC prefetch 与分支提示](https://gcc.gnu.org/onlinedocs/gcc/Other-Builtins.html)：编译器提示及地址表达式的限制。
- [AOSP Simpleperf command reference](https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/doc/executable_commands_reference.md)
- [Baseline Profiles overview](https://developer.android.com/topic/performance/baselineprofiles/overview)
- [Startup Profiles overview](https://developer.android.com/topic/performance/startupprofiles/overview)
- [Create Startup Profiles and optimize DEX layout](https://developer.android.com/topic/performance/startupprofiles/dex-layout-optimizations)
- [Confirm Startup Profile optimization](https://developer.android.com/topic/performance/baselineprofiles/confirm-startup-profiles)
- [AOSP Android 17 ART CardTable](https://android.googlesource.com/platform/art/+/android-17.0.0_r1/runtime/gc/accounting/card_table.h)
- [AOSP Android 17 Binder Parcel](https://android.googlesource.com/platform/frameworks/native/+/android-17.0.0_r1/libs/binder/Parcel.cpp)
- [Android common kernel 6.18 arm64 cache definitions](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/arch/arm64/include/asm/cache.h)
- [Android common kernel 6.18 cache helpers](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/include/linux/cache.h)
- [Android common kernel 6.18 false-sharing guide](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/kernel-hacking/false-sharing.rst)
- [Arm Cortex-A510](https://developer.arm.com/Processors/Cortex-A510)、[Cortex-A710](https://developer.arm.com/Processors/Cortex-A710)、[Cortex-A715](https://developer.arm.com/Processors/Cortex-A715)：各核心的可选 cache 配置。
- [Linux CPU cache 的 sysfs 属性](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/ABI/testing/sysfs-devices-system-cpu) 与 [arm64 PMUv3 事件映射](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/perf/arm_pmuv3.c)。
- [Android 17 MessageQueue 行为变更与测试迁移](https://developer.android.com/about/versions/17/changes/messagequeue) 与 [CombinedDeli 入队分支](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java)。
- [Kotlin 数组与装箱](https://kotlinlang.org/docs/arrays.html)、[Clang 分支与预取提示](https://clang.llvm.org/docs/LanguageExtensions.html#builtin-prefetch)。
- [Macrobenchmark 的构建、编译状态与启动模式](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview)。
- [应用的 profileable 配置](https://developer.android.com/guide/topics/manifest/profileable-element) 与 [Simpleperf 的系统版本限制](https://android.googlesource.com/platform/system/extras/+/android-17.0.0_r1/simpleperf/doc/README.md)。
- Perfetto 的 [CPU 调度](https://perfetto.dev/docs/data-sources/cpu-scheduling)和 [CPU 频率](https://perfetto.dev/docs/data-sources/cpu-freq)数据源。
