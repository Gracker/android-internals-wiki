---
status: finalized
title: App 内存优化与诊断
section: '4.4'
chapter: '4.4'
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-20'
last_source_verified_at: '2026-12-20'
verification_scope_note: '2026-12-20 通读全篇，核对 r1 的 Bitmap 解码、trim、MemoryLimiter、退出与 Profiling 路径，复查 memcg、Perfetto、原生工具、16 KB、Compose、Glide 和 Dart 采样资料。用 API 35 android.jar 编译两个 Kotlin 示例，在主机验证采样计算、注入返回值的重试分支及 r1 HeapprofdConfig 编解码。未在设备上验证解码、超限退出、性能采集、Sanitizer 或 16 KB APK。'
last_review_finalize_at: '2026-12-20T08:35:23+08:00'
last_body_apply_at: '2026-12-20T07:26:24+08:00'
last_rework_at: '2026-11-29T09:41:11+08:00'
last_idle_audit_at: '2026-11-04T14:40:19+08:00'
last_verified_against: AOSP android-17.0.0_r1; kernel android17-6.18; Perfetto and Android Developers guidance; Flutter PR 197182 prototype and pinned Dart API
confidence: medium
sources:
- type: aosp
  path: frameworks/base/core/java/android/util/LruCache.java
- type: official
  path: https://developer.android.com/topic/performance/memory
- type: official
  path: https://developer.android.com/topic/performance/memory/manage-app-memory
- type: official
  path: https://developer.android.com/topic/performance/graphics/manage-memory
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityManager.java
- type: aosp
  path: frameworks/base/core/java/android/content/ComponentCallbacks2.java
- type: aosp
  path: frameworks/base/graphics/java/android/graphics/Bitmap.java
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/data_source_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/profiling/memory/heapprofd_producer.cc
- type: official
  path: https://developer.android.com/ndk/guides/debug
- type: official
  path: https://developer.android.com/ndk/guides/hwasan
- type: official
  path: https://developer.android.com/ndk/guides/asan
- type: aosp
  path: frameworks/base/core/java/android/app/ApplicationExitInfo.java
- type: article
  path: https://juejin.cn/post/7711707345664049195
- type: official
  path: https://docs.flutter.dev/tools/devtools/memory
- type: source
  path: https://github.com/flutter/flutter/pull/197182
- type: source
  path: https://github.com/flutter/flutter/blob/643d225f4eab983ba17c63b01db45ed0719779b2/engine/src/flutter/shell/platform/android/android_dart_heap_profiler.cc
- type: source
  path: https://github.com/dart-lang/sdk/blob/5f75a68cbf19d61cc79bd66f3bea8175c40a2382/runtime/include/dart_api.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/BitmapFactory.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/heapprofd_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/tools/heap_profile
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/memory/malloc_debug/README.md
- type: official
  path: https://perfetto.dev/docs/data-sources/frametimeline
- type: official
  path: https://developer.android.com/reference/android/graphics/Bitmap.Config
- type: official
  path: https://developer.android.com/develop/ui/compose/side-effects
- type: official
  path: https://developer.android.com/develop/ui/compose/performance/bestpractices
- type: official
  path: https://developer.android.com/ndk/guides/gwp-asan
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/accounting/card_table.h
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/process_stats/process_stats_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/sys_stats/sys_stats_config.proto
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java
- type: article
  path: https://juejin.cn/post/7718207197440507913
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/api/current.txt
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/attrs_manifest.xml
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/heads/android17-6.18/Documentation/admin-guide/cgroup-v2.rst
- type: official
  path: https://developer.android.com/topic/performance/memory/guide/concepts
- type: official
  path: https://developer.android.com/topic/performance/memory/app-memory-budgets
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/ndk/guides/wrap-script
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-8.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java
- type: official
  path: https://developer.android.com/reference/android/graphics/BitmapFactory.Options
- type: official
  path: https://developer.android.com/reference/android/graphics/BitmapFactory
- type: source
  path: https://github.com/bumptech/glide/blob/v4.16.0/library/src/main/java/com/bumptech/glide/load/engine/cache/MemorySizeCalculator.java
- type: source
  path: https://github.com/bumptech/glide/blob/v4.16.0/library/src/main/java/com/bumptech/glide/GlideBuilder.java
- type: official
  path: https://developer.android.com/reference/android/content/ComponentCallbacks2
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/topic/performance/vitals/lmk
- type: official
  path: https://perfetto.dev/docs/data-sources/java-heap-profiler
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/ps/process_stats_data_source.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/System.java
- type: aosp
  path: https://android.googlesource.com/kernel/common/+/refs/heads/android17-6.18/Documentation/kernel-hacking/false-sharing.rst
tags:
  - lru-cache
  - cache-pollution
  - memory-optimization
  - bitmap
  - memory-leak
  - ontrimmemory
  - native-memory
  - memory-churn
related_chapters:
- '5.8'
- '4.1'
- '4.2'
- '4.3'
- '7.1'
- '7.2'
last_deep_review_at: '2026-08-20T20:45:33+08:00'
last_consolidated_at: '2026-08-11'
consolidated_from:
- src/part1-fundamentals/ch04-memory/4.35-android17-cpu-cache-locality-pss-accounting.md
- src/part1-fundamentals/ch04-memory/4.36-android17-advanced-memory-optimization.md
---

# App 内存优化与诊断

内存问题落到应用上，往往是泄漏、峰值、持续增长、频繁分配或系统压力下的存活能力中的某一种，各有各的确认方式和治理手段。我们先把各项指标怎么算、场景怎么复现说清楚，再沿对象所有权、分配调用栈与回收行为逐层定位。某一时刻的低 PSS（Proportional Set Size，按共享比例分摊后的驻留内存）只是快照，问题是否解决，要靠同一场景下的前后对照来回答。

> 源码基线：AOSP `android-17.0.0_r1`，Android 17 / API 37；文中兼顾 Android 8～16 的行为差异。

## 先确定优化对象

应用内存分散在几个不同的地方：Java/Kotlin 对象主要位于 ART 管理的堆中，`malloc`、Bitmap 像素和部分运行时数据在原生侧；GraphicBuffer、硬件 Bitmap、Surface 等还可能计入图形内存、`memtrack` 或 DMA-BUF 统计。查问题之前，先要弄清自己盯的是哪一块。

其中 DMA-BUF 是内核在设备和进程间共享缓冲区的机制，常用于图形、相机和视频数据。文件描述符则在堆之外，同样可能耗尽进程资源，排查时也要一并纳入。

所以，Java 堆离上限还远，只说明 ART 管理的那一块有余量，其他几处照样可能先出问题。动手前，我们至少要回答四个问题：

1. 哪一类内存在增长：Java、原生堆、图形内存、共享页、交换空间（swap），还是文件描述符？
2. 增长发生在哪个业务场景，退出场景后能否回落？
3. 增长来自仍在使用的对象、缓存、延迟释放，还是业务已不再需要却仍从 GC Root 可达的对象？
4. 问题表现为 OOM、系统低内存终止、GC 干扰帧执行，还是后台驻留能力下降？

这四个问题的答案直接决定工具选择：PSS（Proportional Set Size）按共享比例分摊驻留内存，适合观察进程总体占用；定位具体的引用或分配调用栈，一张总 PSS 曲线通常帮不上忙。

<!-- gracker-diagram: ch04-04-resource-domain-investigation -->
![先按内存域和业务表现选对应指标，再定位对象或调用栈](../../assets/diagrams/ch04/ch04-04-resource-domain-investigation.png)

图：先固定设备、构建和重复场景，用分类指标确认增长发生在 Java、Native、图形共享资源或其他映射。Java 保留问题查引用图，Native 未释放分配查采样调用栈，DMA-BUF 查 inode、导出方与持有者。总 PSS 是归因快照，具体的对象和函数要靠上面这些路径指认。

## 四步优化顺序

应用侧的优化可以按“减少分配 → 缩短持有时间 → 消除泄漏 → 监控和回归”的顺序推进，四层先后衔接；我们把这条路径拆开来看。

### 第一层：减少无效分配

高频路径中的临时对象会增加分配速率，也可能增加 GC、线程停顿和内存带宽开销。优先检查：

- `onDraw()`、动画回调和触摸处理中的 `Paint`、`Path`、数组与临时集合；
- `onBindViewHolder()` 和 Compose 重组中的排序、映射、字符串格式化；
- 循环内不必要的装箱、复制和中间集合；
- 先解码原图、再缩放成缩略图的图片链路；
- 每次请求都新建的大缓冲区、编解码器或解析器。

优化前我们先用分配记录或 trace 证明这里确实是热点，再动手。同时留意两个副作用：把偶发的小对象改成成员变量，可能延长对象存活时间；为了“零分配”长期保留大缓冲区，也会抬高常驻内存。

### 第二层：缩短持有时间

对象离开业务场景后，应尽快断开强引用并释放其拥有的外部资源。典型动作包括：

- 页面销毁时取消任务、移除回调和监听器；
- 对有容量的缓存设置上限，并根据场景主动缩容；
- `Closeable`、游标、文件、`ParcelFileDescriptor` 和原生资源句柄使用明确的关闭路径；
- Fragment 在 `onDestroyView()` 清除 View Binding，而非等到 Fragment 销毁；
- 图片请求离开目标 View 后交还给图片库，不继续由业务对象持有。

这里的“及时”要按所有权判断：仍在被 View、Canvas、解码任务或跨线程工作使用的资源，提前释放会把内存问题变成崩溃或数据竞争。

### 第三层：消除泄漏

这里说的是受管理堆上的泄漏：业务已经不再需要某个对象，从 GC Root 到它却仍有一条强引用路径。GC Root 是垃圾回收器判断对象可达性的起点，例如活动线程和 JNI 全局引用。比如单例通过静态字段持有回调，回调又抓着 Activity 不放，就要顺着这条路径查下去。页面反复进入退出后，Activity、Fragment View、Bitmap 或监听器的实例数量持续增加，就值得查一查谁还在持有它们。

弱引用改变的只是引用强度：取消工作、注销观察者、关闭资源，仍然要靠业务代码自己完成。所以首选方案是让任务和注册行为服从生命周期，再根据 API 合约决定是否需要弱引用。

<!-- gracker-diagram: ch04-04-lifecycle-strong-reference-chain -->
![页面已经结束，长期所有者仍可把整棵 UI 留住](../../assets/diagrams/ch04/ch04-04-lifecycle-strong-reference-chain.png)

图：示例中，进程级单例、活动线程或消息队列持有回调，回调捕获已结束的页面，页面继续持有 View 与业务资源。对象仍从 GC Root 可达，所以 GC 不会替业务解除这条所有权。修复应在对应作用域取消任务、移除回调或注销监听；外部句柄再按 close / use 协议释放。

### 第四层：监控和回归

开发期我们可以用 LeakCanary 和堆转储（Heap Dump）查引用链，用 Android Studio Memory Profiler 看分配热点。性能测试则可用 Perfetto、heapprofd、`dumpsys meminfo` 和 `/proc` 指标；线上则关注退出原因、用户可感知的低内存终止率，以及不同设备档位的内存水位。

每次优化都要留下可复现的场景、设备、构建类型和前后数据。内存值受 GC 时机、共享页归属、系统服务和设备实现影响，结论要建立在同一场景的多次对照上。

## 内存抖动与帧预算

堆曲线随着分配上升、随着回收下降，正常使用也会出现锯齿。要判断有没有内存抖动，我们得看短时间内是否反复创建大量很快就失去引用的对象。再对照分配速率、GC 频率和线程停顿，看看它们有没有干扰用户操作。

ART 的垃圾收集器和代际策略随版本、设备配置与运行状态变化；动手前先弄清当前进程用的是哪一种收集器，停顿时长也要放在具体设备与负载里解读。诊断时，我们在同一台设备上同时观察：

- 应用与 SurfaceFlinger 的 FrameTimeline，以及对应的主线程、RenderThread 切片。FrameTimeline 从 Android 12 / API 31 起可用，官方文档当前仍注明未覆盖 SurfaceView，旧系统或 SurfaceView 场景需结合应用侧帧时序、渲染与调度轨迹判断；
- GC 持续区间（slice）、线程调度和安全点（safepoint）。安全点是运行时可以暂停线程并检查对象状态的位置；
- 分配速率、存活对象数量与回收后基线；
- 60 Hz、90 Hz、120 Hz 等目标刷新率下的业务负载。

120 Hz 的帧间隔约为 8.33 ms，60 Hz 约为 16.67 ms。刷新率越高，同样时长的暂停占一帧的比例就越大。是否掉帧，还取决于该帧的其他工作、线程调度和设备性能，GC 耗时线因此得按具体设备各自来划。

判断 GC 是否干扰了帧执行，我们先用可用的帧时序记录找问题帧（Android 12+ 可用 FrameTimeline，但需注意 SurfaceView 覆盖限制），再检查主线程暂停、分配等待与 CPU 调度。GC 时间重叠只是调查入口，因果结论要落在这些检查上。

### 对象池的取舍

Android 提供了 `Message.obtain()`、`MotionEvent.obtain()` 等具有明确获取/归还合约的复用 API。业务自建对象池需要额外评估：

- 加锁或并发容器可能比重新分配更贵；
- 归还前必须清理所有状态，遗漏会造成脏数据或引用泄漏；
- 池中的对象保持可达，会抬高存活集和常驻内存；
- 池大小和对象尺寸如果随输入增长，池会成为无界缓存。

Android 官方内存指南也提醒，对象池可能因同步、状态清理和存活集扩大而降低性能。自建池的门槛因此很高：先有 trace 证明这类对象的分配确实是热点，并且所有权清晰、容量有界，再谈引入。

## Bitmap 内存

处理 Bitmap 内存，我们先算清楚解码后的账：压缩文件的大小和解码后的内存是两回事。一张 1080 × 1920 的 `ARGB_8888` 图片，仅像素数据就约为：

`1080 × 1920 × 4 = 8,294,400` 字节，约 7.91 MiB。

JPEG 或 WebP 在磁盘上可能只有几百 KiB，解码后的内存仍由宽、高、像素格式和每行实际占用的字节数决定。

### 像素数据的版本变化

Bitmap 像素数据所在位置经历过三段变化：

| Android 版本 | 像素数据主要位置 | 管理要点 |
| --- | --- | --- |
| Android 2.3.3 / API 10 及更早 | 原生内存 | Java 对象与原生像素数据的释放时机需要特别谨慎 |
| Android 3.0～7.1 / API 11～25 | Dalvik/ART 堆 | 像素数据计入受管理堆 |
| Android 8.0 / API 26 及以后 | 原生内存 | 平台通过 `NativeAllocationRegistry` 把原生分配压力反馈给运行时 |

从 API 26 起，普通软件 Bitmap 的像素通常分配在原生堆上。平台把原生分配登记给运行时，仍会影响 ART 的回收决策，分配失败也可能表现为 `OutOfMemoryError`。硬件 Bitmap 的像素由图形缓冲区承载，各类 Bitmap 对应的内存限额因此要分开看。排查时还得看图形内存、`memtrack` 和 DMA-BUF。[已验证: `Bitmap.java` 154～191 行、Android Developers《Optimize bitmap memory》中的 Heap versus graphics and shared buffers]

### `inSampleSize` 与解码尺寸

只需要显示 200 × 200 缩略图时，先完整解码 4000 × 3000 原图再缩小，多解出来的像素全是浪费。`BitmapFactory.Options.inSampleSize` 在解码阶段就把像素数降下来，平台规则是：

- 小于或等于 1 的值按 1 处理；
- 最终使用 2 的幂。非 2 的幂会向下取最近的 2 的幂；
- 值为 `n` 时，解码宽高约为原图的 `1/n`，像素数约为 `1/n²`。

先设 `inJustDecodeBounds = true` 读取尺寸。这一步正常也会返回 `null`，要看 `outWidth` 和 `outHeight` 是否都大于 0。算好采样值后，如果沿用同一份 `Options`，记得把 `inJustDecodeBounds` 改回 `false` 再解码像素。

下面的函数要求原图和目标的宽高都为正数。它选出采样后宽高仍能覆盖目标的最大 2 的幂；原图任一边已经小于目标时返回 1，不负责放大图片：

```kotlin
fun calculateInSampleSize(
    outWidth: Int,
    outHeight: Int,
    requiredWidth: Int,
    requiredHeight: Int
): Int {
    require(outWidth > 0 && outHeight > 0) { "Source dimensions must be positive" }
    require(requiredWidth > 0 && requiredHeight > 0) { "Target dimensions must be positive" }
    var sample = 1
    while (
        outWidth / sample / 2 >= requiredWidth &&
        outHeight / sample / 2 >= requiredHeight
    ) {
        sample *= 2
    }
    return sample
}
```

条件中先除以当前采样值、再除以 2，避免计算下一档采样值时整数溢出。这个结果只做粗粒度下采样，原图不足时按前述约定返回 1。后续还要结合 EXIF 方向、目标密度、裁剪方式和图片库的尺寸解析，避免把尺寸刚好的图片又放大一截。

<!-- gracker-diagram: ch04-04-bitmap-target-decode-sizing -->
![先取尺寸再采样解码，像素预算与压缩文件大小无关](../../assets/diagrams/ch04/ch04-04-bitmap-target-decode-sizing.png)

图：按正文算法，4000×3000 原图要覆盖 200×200 目标时可选 inSampleSize=8，粗采样约 500×375；继续取 16 会使高度不足 200。ARGB_8888 的紧密像素估算由 48,000,000 B 降到 750,000 B，后续仍需处理 EXIF、密度与裁剪。实际分配还看 rowBytes、格式、解码器和临时缓冲区。

### 像素格式

| `Bitmap.Config` | 常见字节数/像素 | 适用边界 |
| --- | ---: | --- |
| `ARGB_8888` | 4 | 常用格式，支持透明度和较完整的颜色精度 |
| `RGB_565` | 2 | 无 Alpha，颜色精度下降，渐变可能出现色带 |
| `ALPHA_8` | 1 | 只保存 Alpha，适合遮罩 |
| `RGBA_F16` | 8 | 宽色域或高精度处理，内存成本高 |
| `RGBA_1010102` | 4 | Android 13 / API 33 起可用；更高 RGB 精度，Alpha 只有 2 bit |
| `HARDWARE` | 由图形后端决定 | 只读、面向硬件渲染，不能按固定字节数估算 |

`RGB_565` 能否接受，交给视觉验收决定。文字截图、渐变和需要后处理的图片最容易暴露精度损失，“照片没有透明度”这一条理由覆盖不了这些场景。

### 硬件 Bitmap

Android 8.0 引入的 `Bitmap.Config.HARDWARE` 把像素交给图形缓冲区管理，可减少绘制时向 GPU 上传纹理的成本。不过 Android 设备通常是 CPU/GPU 共享统一物理内存，像素挪进图形缓冲区后照样占用物理内存，把它叫作“不占系统 RAM”会误导内存分析。

硬件 Bitmap 的限制主要在：

- 对象不可变，`getPixel()`、`copyPixelsToBuffer()` 等 CPU 像素访问会失败；
- 既做不了软件 Canvas 的绘制目标，也画不到软件 Canvas 上；
- 适合解码后直接在硬件加速 UI 中展示；
- 需要像素编辑、软件渲染或某些截图链路时，应请求软件 Bitmap；
- 内存可能显示在图形内存、`memtrack`、DMA-BUF 或设备特定分类中。

源码里，`Bitmap` 仍实现 `Parcelable`，对硬件 Bitmap 也有对应的 Parcel 处理，反序列化时像素格式还可能变化——所以“硬件 Bitmap 过不了 Binder”的说法站不住。跨进程传大图要掂量的成本仍在：同步、缓冲区所有权、接收端的格式变化；很多场景更适合传 URI、文件描述符或共享缓冲区协议。

### `inBitmap` 复用

`inBitmap` 允许 `BitmapFactory` 尝试复用已有 Bitmap 的像素分配，我们把约束归纳为：

- 候选 Bitmap 必须可变、未回收，且没有其他使用者，`Bitmap.Config.HARDWARE` 一律排除；
- API 19+ 要求解码结果的字节数不超过候选对象的 `getAllocationByteCount()`，计算时要考虑采样和密度缩放；
- API 11～18 只支持 JPEG/PNG、尺寸相同且 `inSampleSize == 1` 的严格复用，候选对象的像素格式还会覆盖 `inPreferredConfig`；
- 调用方必须使用 `decode*()` 的返回值，解码器有没有复用候选对象，以这个返回值为准。

只捕获 `IllegalArgumentException`，为什么有时根本走不到重试？`inBitmap` 的文档说复用失败会抛出这个异常，但要看调用的是哪个入口。在 r1 中，`decodeFile()` 先校验参数，再打开文件。参数校验异常会传给调用方，内部 `decodeFileDescriptor()` 抛出的复用异常却会被 `decodeFile()` 捕获。此时它记一条日志，返回 `null`。[`BitmapFactory.java` 的参数校验](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/BitmapFactory.java#447)、[`decodeFile()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/BitmapFactory.java#527) 和[复用失败分支](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/graphics/java/android/graphics/BitmapFactory.java#866)可以对照着读。

下面假定候选池已经做过筛选。只有带候选的首次解码失败，才去掉 `inBitmap` 再试一次，采样尺寸保持不变：

```kotlin
fun decodeWithReuse(path: String, sampleSize: Int, candidate: Bitmap?): Bitmap? {
    val options = BitmapFactory.Options().apply {
        inMutable = true
        inSampleSize = sampleSize
        inBitmap = candidate
    }
    if (candidate == null) return BitmapFactory.decodeFile(path, options)

    val decoded = try {
        BitmapFactory.decodeFile(path, options)
    } catch (_: IllegalArgumentException) {
        null
    }
    if (decoded != null) return decoded

    options.inBitmap = null
    return BitmapFactory.decodeFile(path, options)
}
```

文件打不开、图片数据损坏也可能返回 `null`。重试后仍为 `null`，调用方就按解码失败处理，单凭第一次的返回值判断不了候选容量不足。候选的归还、池容量和并发控制仍由池管理。使用图片库时，优先沿用库的复用和释放机制。

<!-- gracker-diagram: ch04-04-inbitmap-reuse-and-ownership -->
![inBitmap 要检查可变性和容量，并始终使用解码返回值](../../assets/diagrams/ch04/ch04-04-inbitmap-reuse-and-ownership.png)

图：先查所有权、可变性和容量，再尝试复用。图中的异常分支只覆盖了一种失败方式。用 `decodeFile()` 时，还要处理带候选解码返回 `null` 的情况。成功后用返回的 Bitmap。它和候选是同一个对象时，候选仍处于使用中，归还给池要等它用完之后。

### `recycle()` 与所有权

`Bitmap.recycle()` 会把该 Bitmap 标为不可再使用，并释放它持有的原生像素对象引用；若渲染端或其他原生对象仍持有后备，底层存储的最终释放还要等引用与渲染生命周期走完，此刻 RSS 未必下降。调用它的前提，是调用方能证明这块 Bitmap 此后不会再被 View、Drawable、Canvas、图片库、后台任务或其他线程使用，否则后续访问会失败。

现代应用应先明确资源所有权，并使用图片库提供的释放接口。图片变换产生的中间 Bitmap，若由当前函数独占、下游也已拿到新结果，可以及时回收；由 Glide 等库管理的 Bitmap，回收交给库自己。

### Glide、Coil 与 Fresco

三类图片库都提供内存缓存，但实现和所有权合约不同，我们分开看：

- **Glide**：内存缓存存的是可直接命中的资源，Bitmap 池留的是可供下次解码复用的空间。以 Glide 4.16.0 为例，默认容量取决于屏幕像素宽高、memory class 和低内存设备标志。Android 8.0 起，低内存设备的默认池容量为 0，[`GlideBuilder`](https://github.com/bumptech/glide/blob/v4.16.0/library/src/main/java/com/bumptech/glide/GlideBuilder.java#L534-L541) 会选 `BitmapPoolAdapter`，只有容量大于 0 才用 `LruBitmapPool`。Glide 通过 `ComponentCallbacks2` 响应内存整理通知；资源仍归它管理时，业务代码不要调用 `recycle()`。
- **Coil 3**：推荐进程内共享一个 `ImageLoader`，统一管理内存缓存、磁盘缓存和请求生命周期。硬件 Bitmap、解码器和缓存策略取决于版本、平台与单次请求配置。
- **Fresco**：区分已解码、已编码和磁盘缓存，并以 `CloseableReference` 管理引用。早期 Android 版本曾使用 ashmem 等方案，现代版本怎么存，以所用版本的文档为准。

库升级可能修改默认缓存和硬件 Bitmap 策略。我们应查阅所用版本的官方文档，并用相同图片集和滚动场景测量峰值、回落值与命中率。

## 常见泄漏

泄漏的修法几乎都落在生命周期和所有权这两件事上。我们按高发位置逐个看过去。

### Activity 与异步工作

匿名内部类、回调、线程或协程一旦比 Activity 存活得更久，就可能连带保留整棵 View 树。我们修复的重点是让工作在对应生命周期结束时取消：

- UI 相关协程放进 `lifecycleScope`，使其随生命周期所有者销毁而取消；
- 需要按可见状态收集 Flow 时使用 `repeatOnLifecycle`，在离开指定状态后停止收集；
- 网络、定位、传感器和播放器任务在对应生命周期取消；
- ViewModel 不保存 Activity、Fragment、View 或其 Drawable；
- 进程级工作只保存完成工作所需的数据，不保存页面对象。

`WeakReference<Activity>` 能去掉一条强引用，但后台工作仍会继续，竞态条件也仍在：线程读出弱引用后，Activity 可能马上就进入销毁流程。生命周期取消加主线程状态检查，比弱引用可靠。

### Handler 与延迟回调

消息队列会持有尚未执行的 `Message` 和 `Runnable`。页面退出时应移除由该页面发布的任务。下面的写法保留显式 Runnable，便于精确移除：

```kotlin
class DetailActivity : AppCompatActivity() {
    private val handler = Handler(Looper.getMainLooper())
    private val refreshTask = Runnable { renderLatestState() }

    override fun onStart() {
        super.onStart()
        handler.postDelayed(refreshTask, 5_000)
    }

    override fun onStop() {
        handler.removeCallbacks(refreshTask)
        super.onStop()
    }
}
```

清理点要与任务含义匹配：只应在页面可见时运行的任务放在 `onStop()` 清理；可以覆盖整个 Activity 生命周期的任务可在 `onDestroy()` 清理。Java 匿名 Handler 还会隐式持有外部类，静态内部类能去掉这条引用，但仍需取消消息。

### 单例持有 Context

进程级组件可以保存 `context.applicationContext`，前提是它执行的工作适合 Application Context。主题、窗口、对话框、页面导航和部分资源解析依赖 Activity 或带主题的 Context，盲目替换会产生功能错误。

判断时比较两端生命周期：

- 进程级缓存、数据库、网络客户端可使用 Application Context；
- UI 控制器只在页面作用域内持有 Activity Context；
- 静态字段和单例不保存 View、Activity、Fragment 或以它们创建的短生命周期对象。

### Fragment View、监听器与观察者

Fragment 的生命周期可能长于它创建的 View。View Binding 应在 `onDestroyView()` 清空：

```kotlin
private var _binding: DetailBinding? = null
private val binding get() = requireNotNull(_binding)

override fun onCreateView(
    inflater: LayoutInflater,
    container: ViewGroup?,
    savedInstanceState: Bundle?
): View {
    _binding = DetailBinding.inflate(inflater, container, false)
    return binding.root
}

override fun onDestroyView() {
    adapter.onItemClick = null
    recyclerView.adapter = null
    _binding = null
    super.onDestroyView()
}
```

这里同时断开 Adapter 回调，以及 RecyclerView 对 Adapter 的引用。广播接收器、`ContentObserver`、传感器监听器、WebView 回调及第三方 SDK 监听器，也要在与注册时机对应的生命周期节点注销。

### LeakCanary 与堆转储

LeakCanary 适合在 debug 构建中自动观察已销毁组件和保留对象。依赖版本应从其官方安装页获取，避免把文档中的固定版本长期复制到项目。

发现泄漏后，我们先读引用链：

1. 确认对象已经离开业务生命周期；
2. 找到引用链上最靠近 GC Root 的业务强引用；
3. 判断它属于未取消任务、未注销注册、无界缓存，还是错误所有权；
4. 修复后重复同一路径，比较实例数和保留大小（retained size）。保留大小表示某对象不可达后可连带释放的内存估算值。

强制 GC 是测试工具的手段，帮工具确认对象是否仍可达；业务修复方案里没有它的位置。

## 原生内存

上一节我们顺着 Java 引用链查泄漏；Java 堆离上限还远、别处却先出问题时，往往就要来看这一块了。业务直接申请的裸原生内存和外部句柄，要由明确的所有者配对释放，Java GC 不会替任意 `malloc()` 指针去调用 `free()`。Bitmap 这类平台包装对象可通过已注册的清理机制衔接 GC，裸指针、JNI 引用和业务句柄则各自遵守自己的释放合约。常见问题包括：

- `malloc/new` 与 `free/delete` 不配对，错误分支提前返回；
- `NewGlobalRef()` 缺少 `DeleteGlobalRef()`，连带的 Java 对象也跟着回收不了；
- `GetStringUTFChars()`、数组固定或复制 API 缺少相应的 `Release*()`；
- `open()`、套接字、`AHardwareBuffer`、编解码器或图形资源句柄缺少关闭；
- `DirectByteBuffer` 的 Java 包装对象与底层内存所有权不明确；
- 跨线程回调在所有者销毁后仍使用原生指针。

C++ 代码优先用 RAII（资源获取即初始化）：对象析构时自动释放资源，异常和提前返回的路径也覆盖到。`std::unique_ptr`、容器、带自定义删除器（deleter）的智能指针和作用域封装都遵循这一思路。JNI 封装则还要明确线程附着方式、局部引用容量和全局引用的所有者。

### malloc debug

bionic 的 malloc debug 可以记录原生内存分配回溯，适合已取得 root 权限的设备、userdebug 构建或平台开发环境。Android 17 基线 README 仍保留警告：Android 12 引入的问题可能让 `wrap.<APP>` 属性失效。下面的命令适用于具备相应权限、包装属性有效的测试设备。重启目标进程后，还要等 logcat 里出现 `malloc debug enabled` 再解释结果，`setprop` 成功只是第一步：

```bash
adb shell setprop wrap.com.example.app \
  '"LIBC_DEBUG_MALLOC_OPTIONS=backtrace logwrapper"'
adb shell am force-stop com.example.app
adb shell monkey -p com.example.app 1
adb logcat -d -s libc:I
```

README 给出的系统级绕过要修改 Zygote 配置并重启 Android 运行环境，会中断其他应用。非 root 设备上，给可调试 APK 打包 `wrap.sh` 时要注意版本：bionic README 写的是 API 26 起，Android 8.0 的 `ActivityManagerService` 也有查找脚本的代码，但 NDK 的 `wrap.sh` 指南只承诺支持 API 27 起的系统。在 API 26 上要单独确认脚本有没有执行、malloc debug 有没有启用。[已验证: bionic `malloc_debug/README.md` 732～744 行、[Android 8.0 的启动代码](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-8.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#3875)、[NDK Wrap shell script](https://developer.android.com/ndk/guides/wrap-script)]

复现前，先按目标进程的 PID 和启动时间核对启用日志，别把上次启动留下的记录当成这次的结果。走 `wrap.sh` 路径时，按 NDK 指南为可调试 APK 开启 `useLegacyPackaging`，检查包里每个目标 ABI 的 `lib/<ABI>/wrap.sh`。复现后，在 `pidof` 只返回一个目标 PID 的前提下，可以这样查找从已知根引用不到的原生内存块：

```bash
adb shell dumpsys meminfo --unreachable "$(adb shell pidof com.example.app)"
```

启用调用栈记录（backtrace）后，`dumpsys meminfo` 的报告能给出更多分配来源。它开销显著，定位角色是短期复现，长期线上监控要换工具。非 root 设备上的普通第三方应用，改用可调试构建的 `wrap.sh`、Sanitizer 或 heapprofd。测试完成后清除 `wrap.<APP>` 属性并重启进程。

### HWASan、ASan 与 GWP-ASan

原生代码的越界访问和释放后使用（use-after-free）测试可优先考虑 HWAddressSanitizer（HWASan）。它从 NDK r21、Android 10 / API 29 起支持 arm64，64 位 ABI 里也只有 arm64。Android 14 / API 34+ 的可调试应用可通过 `wrap.sh` 运行；更早的系统需要 HWASan 系统镜像。

AddressSanitizer（ASan）从 API 27 起可用，但 Android NDK 已自 2023 年起停止支持，官方提醒继续使用可能遇到工具自身的缺陷。受限环境若仍采用 ASan，需要接受这一维护状态；使用 C++ 异常时，还要避开与 `libc++_static` 的已知不兼容组合。两者都更适合测试构建，单次测试没报错，和内存错误不存在是两回事。

CMake 目标需要同时添加编译和链接选项。下面以 HWASan 为例：

```cmake
target_compile_options(native-lib PRIVATE
    -fsanitize=hwaddress
    -fno-omit-frame-pointer)
target_link_options(native-lib PRIVATE
    -fsanitize=hwaddress)
```

使用 libc++ 时，HWASan 还要求共享 STL（`c++_shared`）。`wrap.sh` 路径与 `android:useAppZygote` 不兼容，需要保留后者时，应按官方指南配置 HWASan 系统镜像。运行时库、系统镜像和最低 API 要求仍要按所用 NDK 的官方指南配置；`doNotStrip` 只影响符号保留，启用 Sanitizer 靠的是编译和链接选项。

GWP-ASan 用抽样方式检测部分堆内存错误，开销更适合生产环境。Android 14 / API 34 起，未指定 `android:gwpAsanMode` 或使用默认配置的应用采用可恢复的 GWP-ASan；设为 `never` 会禁用它。可恢复模式只在约 1% 的应用启动中启用，启用后仍只抽查部分分配，一次未命中离排除错误还远。

检测到问题后，可恢复模式会生成 tombstone，并允许进程继续运行。应用自装的信号处理器收不到这类故障对应的 `SIGSEGV`，命中次数要另找依据来统计。此时内存破坏已经发生，进程后续的行为没有保证。每次启动最多生成一份这类报告，之后会停用本次启动中的可恢复检测。它用于发现越界和释放后使用，统计长期原生内存泄漏仍需其他工具。

### heapprofd

要回答“采集期间哪条原生代码路径仍保留最多字节”，我们用 Perfetto 的 heapprofd：它采样原生内存的分配和释放，并聚合调用栈。Android 10 / API 29 起可用；用户版系统要求目标应用可调试，或声明允许性能剖析。旧系统还有限制：Android 10 不支持 x86/x86_64，Android 10～11 在 64 位设备上只能采集 64 位进程，32 位进程不在其列。

主机侧快速采集可使用当前 `heap_profile` 子命令：

```bash
tools/heap_profile android \
  -n com.example.app \
  --interval=16000 \
  --no-block-client
```

工具默认开启 `block_client`；示例显式关闭它，使共享缓冲区写满时提前结束采集，避免为等待缓冲区而阻塞分配方。代价是结果可能只覆盖部分复现场景，需要检查采集是否提前终止。

按进程名采集会匹配已经运行和随后启动的同名进程。运行中附加存在启用延迟，不会补录采样启用前已有的分配；追查启动阶段的增长，我们应先启动采集再重启目标进程，但 Zygote 特化早期的部分分配仍不可见。分析前要先确认采样实际启用的时间，这段窗口内的未释放采样量，与整个原生堆或 RSS 的全量快照要分开看。

`heap_profile` 工具的默认采样间隔为 4096 字节；增大间隔会降低开销，也会降低小分配的可见性。这个默认值属于工具自身的约定，手写 textproto 时要另外显式配置：`HeapprofdConfig` 要求用 `sampling_interval_bytes` 或逐堆的 `heap_sampling_intervals` 为所有被采样堆显式指定非零间隔，否则生产者不会启动。Android 12 之前把间隔设为 0 还会导致目标进程崩溃。看采集结果时，尚未释放的采样大小（outstanding size）、分配次数和调用栈要放在一起读，只按累计分配量排序会得出误导性的热点。

需要把采样结果放进系统性能轨迹时，可配置 `android.heapprofd` 数据源：

```textproto
data_sources {
  config {
    name: "android.heapprofd"
    heapprofd_config {
      process_cmdline: "com.example.app"
      sampling_interval_bytes: 16384
    }
  }
}
```

Android 12+ 还可用 `heaps: "com.android.art"` 采样 Java 堆分配。它只记录对象创建时的调用栈，不记录对象何时被删除或 GC 回收，适合查分配抖动。要看谁保留了对象，仍要查完整堆转储的引用图。Android 12 和 Android 13 的 Java 栈回溯还可能受 ART 模块版本影响，只显示顶层 `unknown` 帧。官方文档注明 Android 13 QPR1 修复了这一问题，分析旧设备时要核对系统及 ART 版本。[已验证: Perfetto `native-heap-profiler` 文档，ART Allocation Profiling 与 Known Issues 两节]

### Flutter / Dart 堆的观察方式

Flutter 应用还要单独看 Dart 堆。Dart 对象由 Dart VM 管理，默认的原生 `malloc/free` 采样与 ART 分配采样只覆盖各自的堆，`_GrowableList`、`Uint8List` 等对象的 Dart 分配路径要走 Dart 侧入口：Dart 堆、类实例和 GC 可以从 DevTools Memory 查看。[来源: `2026-11-29-77117073-FlutterPerfetto：Dart.md`；已验证: Flutter DevTools Memory 文档]

截至 2026-12-20，Flutter PR #197182 仍是未合并的 Draft，作者明确标为原型。这个版本的 `flutter_enable_heapprofd` 默认关闭，Engine 构建参数 `--enable-heapprofd` 会同时启用 `dart_include_sampling_heap_profiler`。Android 端初始化还要求 Android 13 / API 33 或更高版本。排查前先核对 Engine 构建选项。即便手机跑的是 Android 17，单凭系统版本也认定不了普通 Release 包里就有 Dart 堆采样。[已验证: Flutter PR #197182，提交 `643d225f4eab983ba17c63b01db45ed0719779b2` 的 `heapprofd.gni`、`tools/gn` 与 `InitializeAndroidDartHeapProfiler()`]

原型通过 Dart VM 的创建、删除回调记录被抽中对象的分配与回收，再由 Engine 把记录送入 Perfetto。Dart 堆采样默认以 512 KiB 为每线程平均分配间隔，可用 `Dart_SetHeapSamplingPeriod` 调整。小于这个大小的对象也可能被抽中。创建回调的 `allocation_size` 是归因到样本的字节数，小对象可能按采样周期放大，读出来的是采样值，单个对象的真实大小要另外确认。[来源: `2026-11-29-77117073-FlutterPerfetto：Dart.md`；已验证: Dart `dart_api.h` 的 Heap Sampling 注释与原型 `dart_heap_profiler.cc`]

排查长列表内存增长时，可以固定翻页、图片加载、页面进出这组操作，在可连接 DevTools 的构建中观察 Dart 堆和 GC。试用上述原型时，还要确认 trace 中确实有 Dart 样本、AOT 分配栈能否符号化，再对照同一时间窗的分配、回收与系统调度。累计分配高、随后回收也多，可作为分配抖动的排查入口。采样存活量持续增加时，继续追查对象保留原因。采样量只是抽样读数，完整堆大小和 PSS 要另行测量，增长本身也到不了泄漏结论。[来源: `2026-11-29-77117073-FlutterPerfetto：Dart.md`；已验证: Dart `Dart_ReportSurvivingAllocations()` 仅报告存活采样对象]

## `onTrimMemory`

音乐还在播放，播放器界面却已经不可见了。这时收到 `TRIM_MEMORY_UI_HIDDEN`，可以少缓存几张大封面，播放本身还得继续。这个回调告诉我们的是 UI 状态，进程是否超过了内存限额，单凭它判断不了。[已验证: `ComponentCallbacks2.java` 37～53、118～124 行]

### 回调级别的版本变化

下面五个级别从 Android 14 / API 34 起就不再通知应用，常量到 API 35 才正式废弃。迁移时要按设备上实际会收到的回调安排清理，编译器有没有给出废弃警告只能当参考。[`ComponentCallbacks2` 常量说明](https://developer.android.com/reference/android/content/ComponentCallbacks2#TRIM_MEMORY_COMPLETE)

- `TRIM_MEMORY_RUNNING_MODERATE`（5）
- `TRIM_MEMORY_RUNNING_LOW`（10）
- `TRIM_MEMORY_RUNNING_CRITICAL`（15）
- `TRIM_MEMORY_MODERATE`（60）
- `TRIM_MEMORY_COMPLETE`（80）

仍会发送的公开级别是：

- `TRIM_MEMORY_UI_HIDDEN`（20）：进程的 UI 已不可见，适合释放只服务于可见界面的资源；
- `TRIM_MEMORY_BACKGROUND`（40）：进程处于后台 LRU，适合缩减可重建缓存。

`TRIM_MEMORY_COMPLETE` 在现代 Android 上已失去“即将被终止”通知的作用：系统可以在没有先发送高等级整理回调的情况下终止缓存进程，关键状态要按正常生命周期及时持久化。

### 应用侧分发

`ActivityThread.ApplicationThread.scheduleTrimMemory()` 接到 Binder 调用后，会优先把处理安排到主线程的 `Choreographer.CALLBACK_COMMIT` 阶段，让回调位于一帧绘制提交之后，以降低卡顿风险；没有可用的 `Choreographer` 时，改由 `Handler` 投递。

随后私有方法 `ActivityThread.handleTrimMemory()` 收集进程内的 `ComponentCallbacks2` 并分发，最终通知 WindowManager；通过 `Application.registerComponentCallbacks()` 注册的对象由 Application 的 callback controller 继续分发。各回调之间的相对顺序没有保证，业务代码不要依赖它。

系统侧还有两条相关行为：

- 配置标志 `skipBgMemTrimOnFgApp` 可以让重要前台进程跳过 `BACKGROUND` 或更高等级的整理回调；
- `CachedAppOptimizer` 在部分缓存进程进入冻结调度前发送 `TRIM_MEMORY_BACKGROUND`，该回调是异步的，系统不会等待应用完成清理。

回调在主线程执行，我们在这里只做快速、可预测的操作。耗时压缩、磁盘写入或遍历超大缓存会把内存响应变成卡顿。

### 推荐响应策略

下面是 `Application` 子类的回调片段。我们先调 `super.onTrimMemory(level)`，让 `Application` 把通知转给已注册的回调。示例里的预取队列和缓存由应用管理，`imageCache` 是覆写了 `sizeOf()`、按字节计量的 `android.util.LruCache`。`trimToSize()` 会把当前占用降到 `backgroundLimitBytes` 以内，不改变后续写入时的容量上限。[已验证: `Application.java` 298～299 行、`ComponentCallbacks2.java` 55～71 行、`LruCache.java` 97～105、191～225、301～310 行]

```kotlin
override fun onTrimMemory(level: Int) {
    super.onTrimMemory(level)
    when {
        level >= ComponentCallbacks2.TRIM_MEMORY_BACKGROUND -> {
            imageCache.trimToSize(backgroundLimitBytes)
            decodedDocumentCache.clear()
        }
        level >= ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN -> {
            prefetchQueue.cancelAll()
            visibleOnlyCache.clear()
        }
    }
}
```

`UI_HIDDEN` 只说明 UI 不可见，和内存压力没有必然联系；响应动作要快速完成，释放的内容也必须能重建。支持 Android 8～13 的应用仍可能收到旧级别，我们可以在兼容分支中逐步缩减缓存。核心状态的保存，走正常生命周期更可靠。

进程级缓存可以在 `Application` 实现 `ComponentCallbacks2`，短生命周期组件也可以注册独立回调。后者离开作用域时必须调用 `unregisterComponentCallbacks()`，避免注册表继续持有它。

## 16 KB 页大小

Android 15 起，AOSP 支持 16 KB 页大小。Google Play 当前要求，面向 Android 15 / API 35 及更高版本的应用都必须在 64 位设备上支持 16 KB 页大小；自 2027 年 2 月 1 日起，不满足该要求的更新会失去发布资格。

纯 Java/Kotlin 应用在所有依赖都不包含原生代码时，通常无需修改源码；即便如此，仍应在 16 KiB 环境测试。包含 `.so` 的应用需要同时检查：

- 自有原生库；
- AAR、SDK、游戏引擎和预编译库中的 `.so`；
- APK/AAB 打包时的未压缩库对齐；
- 代码中硬编码的 `4096`、页对齐和内存映射（`mmap`）假设。

AGP 8.5.1+、NDK r28+ 和兼容的预编译依赖可提供默认支持。NDK r26 及更早版本附带的部分 `libc++_shared.so` 不满足 16 KB 对齐，也必须随其他预编译依赖一起检查，只重编自有库会把这部分漏掉。NDK r27 及更早版本需要按构建链配置兼容选项；直接控制链接器时，至少同时设置以下参数：

```cmake
target_link_options(native-lib PRIVATE
    "-Wl,-z,max-page-size=16384"
    "-Wl,-z,common-page-size=16384")
```

代码应在运行时获取页大小：

```c
long page_size = sysconf(_SC_PAGESIZE);
if (page_size <= 0) {
    /* 处理查询失败，不能回退到未经验证的 4096 假设 */
}
```

我们在目标设备和构建产物上分开验证三个层面。按官方指南，先装好 NDK 和 Android SDK Build-Tools 35.0.0 或更高版本，确认命令行使用的是这套 Build-Tools 的 `zipalign`。`LLVM_BIN` 指向 NDK 的 LLVM 工具目录；对从 APK 解出的每个 `.so` 执行前两条检查，示例中的 `libexample.so` 应替换为实际文件：

```bash
"$LLVM_BIN/llvm-objdump" -p libexample.so
"$LLVM_BIN/llvm-readelf" -Wl libexample.so
zipalign -c -P 16 -v 4 app-release.apk
adb shell getconf PAGE_SIZE
```

- **ELF 段**：检查每个 `LOAD` 段的对齐不小于 `2**14`。还要检查 `GNU_RELRO`（重定位后只读区域）：当它与后续可写数据共享同一 `LOAD` 段时，末地址 `VirtAddr + MemSiz` 必须按 16 KiB 对齐，否则设为只读时可能覆盖相邻可写数据并引发 `SIGSEGV`。若 `GNU_RELRO` 已占满所在 `LOAD` 段的剩余部分、后面没有共享尾页的可写数据，则不受这一末地址条件限制。没有 RELRO 的库就没有这项冲突，但不要用移除 RELRO 代替修复，官方仍建议保留该安全保护。可用 Android Studio APK Analyzer 的 Alignment 列辅助定位。
- **ZIP 打包**：`zipalign` 检查 APK 中未压缩原生库的 ZIP 对齐，ELF 的 `LOAD` 或 RELRO 正确与否，要由上一条的检查回答。AAB 还可用 `bundletool dump config --bundle=app-release.aab` 检查是否请求 `PAGE_ALIGNMENT_16K`，并验证最终生成的 APK。AGP 8.3～8.5 的本地包即使能运行，从 Bundle 生成的包仍可能存在对齐问题，迁移应采用 AGP 8.5.1+。
- **设备运行**：确认 `getconf PAGE_SIZE` 返回 `16384`，再覆盖实际业务场景。16 KB 兼容模式可能让 4 KB 对齐的库暂时运行；设备提供该开关时，我们应关闭应用的页大小兼容模式后复测，兼容模式下的成功启动只说明兼容开关在工作。

16 KiB 页可能减少 TLB 未命中和部分启动开销。TLB 是 CPU 里缓存虚拟地址到物理地址转换结果的结构，页更大时，同样数量的条目能覆盖更多内存；另一方面，更大的页也可能增加小映射或页内碎片带来的内存消耗。收益取决于工作负载，快慢要靠同一设备上的 4 KiB/16 KiB 对照实验说话：Bitmap、GraphicBuffer 和内存分配器的变化都应这样测量。

## Jetpack Compose 的内存

Compose 改变了 UI 对象的组织方式，生命周期和所有权原则照旧，我们处理内存问题仍从所有权入手：

- `remember` 的值在对应可组合函数仍留在组合树（Composition）且 key 不变时保留。节点被移除或 key 变化后，该值会被遗忘；
- `rememberSaveable` 的状态要写入 `Bundle`，Bitmap、大数组或复杂对象图都不适合放进来；
- `DisposableEffect` 适合成对注册和注销监听器、观察者及其他外部资源；
- Flow 和生命周期数据应使用生命周期感知的收集方式；
- Lazy 列表应提供稳定键，避免项目位置变化后丢失状态，或把状态错误地用于其他项目；
- 排序、解析和大集合转换应移出高频重组路径。需要在组合内复用昂贵计算时，可用 `remember(inputKeys)` 缓存结果，并把计算依赖的输入作为 key。key 比较本身也有成本，简单计算未必需要缓存；
- `derivedStateOf` 适合输入变化频繁、但 UI 所需结果变化较少的场景，例如滚动位置持续变化、按钮只在越过阈值时改变可见性。它本身开销较高，只应在结果未变时减少无效重组；不要把它当作排序或大集合转换的通用缓存，采用前先测量重组与分配。

通用缓存这个角色，`remember` 担不起来：把 Activity Context、大 Bitmap 或播放器长期放在高层组合节点，它们就会跟随该节点长期存活；资源已有 ViewModel、图片库或进程级所有者时，可组合函数只保存轻量句柄和展示状态。

## 大型应用的内存预算

刷完图片列表，应用退到后台，只剩同步任务在跑。刚才滚动时用的图片还要缓存多少？按固定比例分内存，回答不了这个问题。我们可以试着缩小缓存，测两件事：在后台省了多少内存，回到列表又要多解码多少张图。[来源: [恋猫de小郭的前后台切换示例](https://juejin.cn/post/7718207197440507913)；`ComponentCallbacks2.java` 49～53 行]

### 建立设备与场景分组

我们先按总内存、低内存设备标志、API、ABI、屏幕尺寸和页大小选出代表设备，再固定场景：

- 冷启动、首页稳定、前后台切换；
- 长列表快速滚动并返回；
- 大图、视频、地图、相机或文档等峰值业务；
- 页面反复进入退出、旋转和多窗口；
- 低内存回调、后台冻结与恢复。

每个场景记录稳定值、峰值、退出后的回落值，以及多轮后的基线漂移。至少区分 Java、原生堆、图形内存、总 PSS/RSS（Resident Set Size，常驻内存集）、交换空间、文件描述符和关键对象数量，并观察 p50、p95、p99 分位数。平均值之外，分位数才能暴露少量高峰。以 p95 为例，它表示 95% 的样本不高于该值。

### 堆等级的含义

`ActivityManager.getMemoryClass()` 返回普通应用的近似受管理堆等级，`getLargeMemoryClass()` 对应声明 `largeHeap` 后的等级。这两个值只描述受管理堆：它们不是进程总 PSS 上限，原生、图形和共享内存也没有全部计入。

下面的计算只能估算 Java 堆当前已用量与可增长余量：

```kotlin
val runtime = Runtime.getRuntime()
val javaUsed = runtime.totalMemory() - runtime.freeMemory()
val javaHeadroom = runtime.maxMemory() - javaUsed
```

Bitmap、DMA-BUF 或原生堆还剩多少空间，这套计算看不到；缓存上限要同时参考设备档位、业务峰值和系统回收信号，并为突发分配留出经过压力测试的余量。

### `MemoryLimiter` 限制的是哪部分内存？

图片缓存没超出业务定的上限，为什么退到后台还会触发回收？在 `android-17.0.0_r1` 上，系统启用 `MemoryLimiter` 后，会按进程状态选取限额。以刚才的播放器为例，如果进程状态从 `TOP` 变成 `FOREGROUND_SERVICE`，系统就改用 `notVisible` 这组限额。服务名字里有“前台”，进程却不再按 `visible` 计算。[已验证: `MemoryLimiter.java` 574～614、1025～1068、1170～1181 行]

这里要分清两个版本。r1 的 `MemoryLimiter` 由系统配置；清单里的 `<memory-budget>` 和 `MemoryBudgetManager` 要到 Android 17 QPR2（SDK 37.2）才可用。只判断 `SDK_INT == 37` 区分不了它们。兼容旧设备时，先确认 `SDK_INT >= 36` 才能读取 `SDK_INT_FULL`，再按小版本判断能否访问预算服务。r1 没有这套公开接口，后来的清单示例要到提供这套接口的系统上再测。[应用预算的版本要求](https://developer.android.com/topic/performance/memory/app-memory-budgets#runtime-apis)见官方指南。

系统按内存控制组（memcg）统计用量。比如，应用读过一批文件，即使没把它们映射到进程地址空间，归到这个组的文件缓存也会计入 `memory.current`。换出量另记在 `memory.swap.current`。硬件 Bitmap 的图形缓冲区通常又不计入应用的 memcg。拿预算减去 `dumpsys meminfo` 的 `TOTAL PSS` 或 Flutter DevTools 里的 Dart 堆大小，都算不出还剩多少额度。[已验证: Android Developers《Fundamental concepts》memcg 一节、Flutter DevTools Memory]

`memory.high` 是软阈值。超过它，内核就可能让分配内存的线程慢下来，参与本组的直接回收。即使整机内存还够用，也可能发生这种回收。越过这条线本身不会触发内核 OOM killer。[已验证: r1 `com_android_server_am_MemoryLimiter.cpp` 的 `setLimit()`；内核 `cgroup-v2.rst` 1355～1366、1490～1496 行]

在测试机上先执行 `adb shell am memory-limiter status`。r1 可能直接输出 `disabled`。若已启用，看 `limits`、`monitoring` 和 `killing`，分别确认系统是否设置限额、监测超限、允许终止进程。这几个开关都开着，也只说明系统允许它终止进程；某次退出是否由它导致，还要另外确认。

有权限读取 cgroup 文件时，我们在滚动前、滚动后、退到后台和回到列表时分别记下 PID、所属组和 `memory.events` 的 `high` 计数。只比较同一进程、同一组相邻两次读数的差值。进程重启或换了组，就重新取基线。`high` 统计的是越过软阈值后发生的节流和直接回收次数，超出的字节数和进程被杀次数要和它分开看。`memory.events` 还包含子组事件，只看本组时读 [`memory.events.local`](https://android.googlesource.com/kernel/common/+/refs/heads/android17-6.18/Documentation/admin-guide/cgroup-v2.rst#1518)。如果增量集中在回到列表时，再把这段时间与慢帧、图片解码记录对齐。

### 采样成本与指标解释

`Debug.getPss()` 从 API 14 可用，`Debug.getRss()` 从 API 35 可用。内核 RSS（Resident Set Size）统计当前驻留在物理内存中的页面，不分摊共享页；内核 PSS 按共享者数量分摊共享页。这两个 `Debug` API 统计的范围都更宽：`getPss()` 返回映射统计中的 PSS 加 SwapPss，并加上能取得的 `memtrack` 图形等内存。`getRss()` 返回 `/proc/<pid>/status` 的 VmRSS 加可取得的 `memtrack`。所以它们和纯 `/proc` 驻留指标直接对比会错位。SwapPss 已包含在 `getPss()` 的返回值里，再加一遍会重复计数。

跨工具对比时，我们应记录字段来源与是否包含交换页、图形内存。PSS 统计要读取和归并内存映射，成本扛不住每帧轮询，生产采样应低频、限量，并在设备上评估成本。

`Debug.MemoryInfo.nativePss` 与 Bitmap 数量之间没有换算关系。要数 Java `Bitmap` 实例，应查看堆转储，图片库的请求与缓存指标则用于观察各自管理的资源。`dumpsys meminfo <package>` 的输出里，`Objects` 区不枚举 Bitmap；`Mapped Bitmaps` 是内存映射统计，开启 `nativeMetrics` 时额外出现的 `Native Allocations` 是原生分配注册指标，两者各统计各的对象，Java Bitmap 实例总数仍以堆转储为准。图形内存和 DMA-BUF 还需要对应的系统计数器。

## 业务缓存的容量与冷热分段

业务缓存利用时间局部性，它的 hit/miss 是数据结构层指标，和 CPU cache miss 属于两个层面。`android.util.LruCache` 用 access-order `LinkedHashMap` 保存条目：命中会把条目移到最近使用端，超出权重预算时从最久未使用端逐出。单个公开操作受内部锁保护；由多次 `get`、`remove`、`put` 组成的复合操作，原子性仍要调用方自己保证。

纯 LRU 的常见弱点是 scan pollution（扫描污染）：分页浏览或大列表预取会连续加入一批只访问一次的新 key，把稍早访问过、之后仍会复用的热条目挤出去。我们先用 trace 和缓存指标确认确实存在这种访问模式，再考虑比 LRU 更复杂的策略。

### SLRU（Segmented LRU，分段最近最少使用）的两段设计

SLRU（Segmented LRU）把预算拆成两个 access-order 段：

1. 新条目进入 `probation` 观察段。
2. `probation` 条目再次命中后晋升到 `protected` 保护段。
3. `protected` 超出预算时，把最久未访问条目降回 `probation`。
4. `probation` 超出预算时，逐出最久未访问条目。

一次扫描因此主要竞争观察段预算，稳定复用的条目得到单独保护。两段比例没有通用答案，应由 key 分布、value 权重、重复访问间隔和内存预算共同决定。图片可以用实际字节数作为权重；普通对象只能采用团队能持续校准的近似值。

<!-- gracker-diagram: ch04-04-slru-probation-protected -->
![分段 LRU：新条目先观察，复用后再保护](../../assets/diagrams/ch04/ch04-04-slru-probation-protected.png)

图：业务缓存的两段设计。新条目先进 probation，再次命中后晋升 protected；protected 超预算时把最久未使用者降回观察段，观察段超预算再逐出其最久未使用者。一次性扫描主要竞争观察段，稳定复用条目得到保护。两段都要有权重预算，分配比例要按实际访问模式验证。

### 并发加载与释放

`LruCache.create()` 在内部锁外计算 value。多个线程同时 miss 同一个 key 时，可能并行创建多个结果，缓存只保留其中一个。加载昂贵时，我们要在缓存外合并同 key 的在途请求，并定义失败是否缓存、多久后允许重试。磁盘、网络或解码工作要放在全局缓存锁之外，否则其他 key 的命中也会等待这次 I/O。

<!-- gracker-diagram: ch04-04-cache-create-outside-lock -->
![LruCache 的 create 在锁外，同 key 并发 miss 可以重复加载](../../assets/diagrams/ch04/ch04-04-cache-create-outside-lock.png)

图：两个线程可在各自短暂加锁检查后都得到 miss，随后同时在锁外 create。提交时 LruCache 会在锁内协调冲突并保留已有值，锁外通知新建但未采用的结果。昂贵加载需额外合并同 key 的在途请求；去重靠这个合并完成，网络、磁盘和解码都留在全局缓存锁之外。

若 value 持有 `Bitmap`、文件句柄或其他需释放资源，逐出只说明缓存放弃了自己的持有，View、Drawable、异步任务或其他使用者可能还在用。缓存应在锁内完成移除与持有计数更新，在锁外按所有权协议释放自己的引用。销毁底层资源或调用 `Bitmap.recycle()` 的前提，是确认没有其他使用者、独占所有权或引用计数已归零。`LruCache.entryRemoved()` 本来就在内部锁外调用，但它不会替业务判断资源能否销毁，由图片库管理的资源仍应交回库处理。锁外回调可避免长时间占锁，也便于处理重入。生命周期约束仍要业务自己遵守。

上线 A/B 时，我们至少同时观察：

- 逻辑 hit、miss、逐出、晋升和降级；
- miss 后的解码、数据库、磁盘或网络成本；
- 缓存总权重、Java/native heap、PSS 和 GC；
- 锁等待、主线程耗时与端到端延迟。

命中率上去了，PSS、GC 或锁等待也跟着涨，值不值得？对照同一批请求，看少做的解码和 I/O 换来了多少端到端延迟改善，内存峰值是否还在预算内。分段 LRU 可以减轻扫描污染，容量控制、内存压力响应和加载去重还得单独做。

## 线上诊断

到了线上，排查主要靠系统留下的记录。这一节我们先看进程退出时系统记下了什么，再看怎么让系统在出问题时触发采集，最后按现象挑对应的记录。

### `ApplicationExitInfo`

Android 11 / API 30 起，`ActivityManager.getHistoricalProcessExitReasons()` 可以回查进程退出记录。`ApplicationExitInfo` 通过 `getReason()`、`getImportance()` 和 `getDescription()` 提供退出原因、重要性和说明，通过 `getPss()`、`getRss()` 提供最后采样的内存值，单位为 kB。说明文本的格式不保证跨设备或版本稳定，程序判断应优先使用原因码。

诊断轨迹通过 `getTraceInputStream()` 读取，返回的流需要关闭，读取时要处理 `IOException` 和返回 `null` 的情况。它通常可用于 ANR；Android 12 / API 31 起，原生崩溃还可返回 tombstone 的 protobuf 数据。诊断轨迹存放在独立的全局环形缓冲区中，可能被后续记录覆盖，读不到轨迹属于正常情况之一。

PSS/RSS 值可能为 0，也不保证等于死亡瞬间峰值。应先用 `ActivityManager.isLowMemoryKillReportSupported()` 检查设备是否支持低内存原因上报：支持时，`REASON_LOW_MEMORY` 表示系统按低内存原因记录了退出；不支持时，内存压力终止可能只显示 `REASON_SIGNALED`，且 `getStatus()` 为 `SIGKILL`。其他终止也可能使用 `SIGKILL`，把这类记录全算成低内存终止会高估问题，仍要结合设备内存档位、业务场景和系统侧记录来分析。

如果 `getReason()` 返回 `REASON_OTHER`，`getDescription()` 里又有 `MemoryLimiter:AnonSwap`，该怎么查？先把 `memory.high` 事件和系统决定终止进程的条件分开。在 `android-17.0.0_r1` 上，监测到 `high` 事件后，`MemoryLimiter` 会在后续轮询中把 `memory.stat` 里的 `anon`、`shmem` 和 `memory.swap.current` 相加。启用这项限制时，只有总和大于配置的 `memHigh + swapMax`，才会触发 `anon+swap` 事件。触发后读到的 `memory.high` 可能已经调整过，别拿它倒推当时的阈值。[`setLimits()` 与 `testAnonSwap()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp#489)

`onLimitExceeded()` 收到 `anon+swap` 事件后，先解除限额，再发出延迟消息，给可能启用的性能剖析留出时间。处理消息时还要检查是否允许终止进程。因此，日志里出现 `type=anon+swap` 只能说明触发了事件。要确认进程是否因此退出，按 PID、UID 和时间对照超限日志、终止请求和退出记录。

r1 的 `ActivityManagerService.killPids()` 沿这条路径调用 `killLocked()` 时传的是 `REASON_OTHER`。公开的 [`REASON_MEMORY_LIMITER`](https://developer.android.com/reference/android/app/ApplicationExitInfo#REASON_MEMORY_LIMITER) 到 SDK 37.2 才加入。说明文本可能为空，格式也不固定，`MemoryLimiter:AnonSwap` 只适合作为线索，`REASON_OTHER` 整类要逐条核实后再计入低内存终止率。

[Android vitals 的用户可感知低内存终止率](https://developer.android.com/topic/performance/vitals/lmk)按用户统计：当天的活跃用户中，有多少人至少遇到过一次应用处于最前台时的低内存终止。它能告诉我们影响面有多大。后台进程被杀的次数，要另找数据来估算。

### `ProfilingManager`

Android 15 / API 35 起，应用可以用 `ProfilingManager.requestProfiling()` 主动请求采集。`addProfilingTriggers()` 从 API 36 才可用。要让系统在下面两种情况下触发采集，还要看 Android 17 / API 37 新增的 [`ProfilingTrigger` 类型](https://developer.android.com/reference/android/os/ProfilingTrigger)：

- `TRIGGER_TYPE_OOM`：应用注册触发器后，发生未捕获的 `OutOfMemoryError` 可触发 Java 堆转储。自定义 `UncaughtExceptionHandler` 必须继续调用默认处理器；
- `TRIGGER_TYPE_ANOMALY`：由系统检测异常并触发相应的诊断产物；同一 UID 下多个包都注册该触发器时，部分异常可能不提供产物。

比如前面的 `MemoryLimiter`，r1 在处理 `anon+swap` 事件时，如果系统触发采集和异常检测开关都已开启，且能查到包名，就会尝试通知剖析服务，触发的是 `TRIGGER_TYPE_ANOMALY`。沿这条路径终止进程，不要求应用先抛出 Java `OutOfMemoryError`。[`MemoryLimiter.java` 的超限处理](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java#813)

接入时，我们先用 `registerForAllProfilingResults()` 注册全局监听器并指定 executor，再用 `addProfilingTriggers()` 为当前进程注册触发器。列表里每种类型只放一次。系统触发的结果只投递给全局监听器，单次请求的监听器收不到。即使注册成功，功能开关、服务支持、构建类型和限流策略也会影响能否拿到文件。排查时要记录注册情况、请求结果和回调状态，上传前还要检查文件内容与隐私要求。

### 从现象选择工具

线上看到某个现象时，我们先按下表取对应的记录：

| 现象 | 首选证据 |
| --- | --- |
| 页面退出后 Java 对象不回落 | LeakCanary、堆转储引用链 |
| 滚动时分配率高并伴随卡顿 | 分配记录、Perfetto FrameTimeline 与 GC |
| 原生 PSS 持续上涨 | heapprofd、malloc debug、分配器与内存映射统计 |
| 图形内存或 DMA-BUF 上涨 | `dumpsys meminfo`、`memtrack`、DMA-BUF/Surface 相关性能轨迹 |
| 后台进程频繁消失 | API 30 起先查 `ApplicationExitInfo`，再按 PID 和时间核对 lmkd、系统内存压力及适用版本的 `MemoryLimiter` 日志 |
| 文件描述符持续增长 | `/proc/self/fd`、StrictMode、资源所有权审查 |

## Perfetto 内存数据源与调查顺序

Perfetto 中常用的四个内存数据源各回答一类问题，我们先看它们分别管什么：

| 数据源 | 回答的问题 | 主要限制 |
|---|---|---|
| `linux.process_stats` | 进程 RSS 和 `oom_score_adj` 如何变化 | 要采集内核 PSS，还得配置轮询并允许采集进程读取 `smaps_rollup` |
| `linux.sys_stats` | `meminfo`、`vmstat`、PSI、`buddyinfo` 提供的系统背景 | 按需开启各项采集，配置的轮询周期要满足整数倍关系 |
| `android.heapprofd` | 哪些原生分配调用栈仍有存活采样 | 采样间隔越小，回溯和传输开销通常越高；采样不覆盖所有内存映射和驱动内存 |
| `android.java_hprof` | 哪些受管理对象被谁保留 | Android 11 起可用。Perfetto 记录引用图，不含对象内的数据或分配栈。生成快照时 ART 会暂停线程并派生进程，有额外内存开销 |

同一份 trace 里有 RSS 却找不到 PSS，我们先查 `proc_stats_poll_ms` 和 `scan_smaps_rollup`。前者要启用周期采集，后者要设为 `true`。Android 默认的系统采集守护进程通常没有读取目标 `smaps_rollup` 的权限，仍要检查 procfs 和 ptrace 的访问限制。缺少这条曲线时，PSS 要按未采集处理。这里读到的也是内核 PSS，和 `Debug.getPss()` 对账前，先核对两边的字段来源。

`ProcessStatsConfig` 建议轮询间隔大于 100 ms，以免 CPU 开销过高。r1 的[采集实现](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/traced/probes/ps/process_stats_data_source.cc#193)会把小于 100 ms 的正值调到 100 ms。想查单帧里的分配和停顿，得回到分配栈、GC 和线程调度记录。

`HeapprofdConfig` 对 `all=true` 有明确警告：在未经修改的 userdebug 构建上，Zygote 创建新进程时会因意外保留的 heapprofd socket 崩溃，进而导致系统崩溃。采样间隔过小还容易让 heapprofd 过载。常规诊断应显式指定目标进程。

`block_client` 会在共享缓冲区写满时阻塞分配方，显著拖慢目标进程。Android 10 和 11 都有小缓冲区配合该选项可能锁死进程的问题。这两个版本的启动采样还可能缺少部分栈帧名称，`dump_at_max` 中的对象计数也可能不准。

一轮可复现的调查，我们按下面的顺序加深：

1. 固定用户可见问题、设备、构建版本和时间区间。
2. 用进程与系统统计、线程调度、缺页与回收事件，以及少量 `dumpsys meminfo`，判断 Java、原生堆、图形内存、内存映射、交换空间或系统压力中哪一层异常。
3. 只对命中的方向加深采集。查 Java 对象保留，用 Perfetto 的 [ART 引用图](https://perfetto.dev/docs/data-sources/java-heap-profiler)；要看对象里的具体数据，改用标准 HPROF 堆转储。原生分配用 heapprofd，图形资源查 `memtrack` 和 DMA-BUF，怀疑越界或释放后使用时再评估设备是否支持内存标签扩展（MTE）。怀疑内存规整干扰时查内核事件。
4. 保存完整 Perfetto 配置、采样间隔、目标 PID、是否允许性能剖析（profileable），以及分析器自身的 CPU 和内存开销。
5. 保持工作量和采集配置一致，比较优化前后。再关闭分析器复测，别把开关工具产生的差异算成产品收益。

收尾时，我们还要把“释放”拆成四个时刻：业务断开引用、GC 或内存分配器把空间标为空闲、运行时或分配器把页面归还内核、内核更新统计后 RSS/PSS 下降。四个时刻之间隔着时间差：对象不可达后 PSS 迟迟未降，可能只是释放链路还没走完，先别急着定性为泄漏。反过来，PSS 暂时下降，也证明不了所有权问题已经修复。

<!-- gracker-diagram: ch04-04-release-four-distinct-moments -->
![断引用、对象回收、归还页与 RSS/PSS 下降不是同一时刻](../../assets/diagrams/ch04/ch04-04-release-four-distinct-moments.png)

图：业务先断开不需要的引用，随后 GC 或分配器才把合适空间标为空闲。运行时或分配器可能继续保留空闲页，也可能归还或标为可回收。驻留与共享映射再影响 RSS/PSS 读数。四阶段可隔开，且比例归因还会受共享者变化影响。读数没立刻下降不直接等于泄漏，下降也不证明所有权已经正确。

## PSS 与 CPU 缓存局部性

内存占用和访问效率可能同时改善或恶化，但测量对象不同：

| 粒度 | 典型大小与职责 | 主要证据 |
|---|---|---|
| CPU 缓存行 | 大小由目标 CPU 决定；是缓存传输和一致性维护的基本单位 | 性能监控单元（PMU）、simpleperf、调度与 CPU 拓扑 |
| 基础页 | 4 KiB 或 16 KiB；承载映射、缺页和 RSS/PSS 统计 | `smaps`、缺页、Perfetto 进程统计 |
| ART 卡表项 | Android 17 中对应 1024 B 地址范围；记录可能发生引用写入的区域 | ART GC 性能轨迹与源码 |

内核 PSS 由驻留页的映射次数（mapcount）分摊得到。`Debug.MemoryInfo` 的详细路径读取 `smaps` 并加入 `memtrack`，交换页另有 SwapPss 字段。快速 `Debug.getPss()` 由 libmeminfo 在汇总文件 `smaps_rollup` 与完整 `smaps` 之间选择，再把 SwapPss 和可取得的 `memtrack` 加入返回值。比较 PSS 曲线前，我们要先确认用的是哪一种统计方式。

伪共享不一定要两个线程都写。两个 CPU 核心频繁访问同一缓存行里不同的变量，只要一方反复写，另一方哪怕只读自己的变量，也可能不得不反复加载整条缓存行。要判断有没有这个问题，得看变量的布局和各线程的读写位置。缓存行失效本身不参与 PSS 分摊；如果调整布局又改变了驻留页数或共享情况，PSS 才可能随之变化。

优化局部性时，我们保持工作量、线程亲和性与设备状态一致，分别采集结构体或数组的布局和访问顺序、CPU/核心簇调度、目标设备支持的 PMU 缓存事件，以及相同时间窗内的 RSS/PSS。读数时把两套指标分开：缓存未命中要看 PMU 事件计数，内存占用要看 RSS/PSS。“PSS 下降”替代不了缓存未命中指标，单个未命中计数也证明不了内存占用已经改善。

<!-- gracker-diagram: ch04-04-memory-granularity-and-locality -->
![缓存行、基础页与 ART card 分别回答不同问题](../../assets/diagrams/ch04/ch04-04-memory-granularity-and-locality.png)

图：CPU cache line 是缓存传输和一致性的粒度，大小看目标 CPU。基础页承载映射、缺页与驻留统计，按设备 PAGE_SIZE；ART card 在 r1 覆盖 1024 B，用于记录引用写入候选。伪共享与 cache miss 查 PMU，RSS/PSS 查驻留页和共享比例，card 则帮助 GC 扫描。它们可能相互影响，读数时仍要各查各的指标。

## 常见误区

### `System.gc()` 的作用与局限

`System.gc()` 返回了，刚才有没有做过一次 GC，要看它走的哪个分支。在 [r1 的 `System.gc()`](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/System.java#1603) 里，分支看的是应用的 `targetSdkVersion`。目标版本高于 34 时会调用 `Runtime.gc()`；目标版本不超过 34 时，如果前面没有相应的 `runFinalization()` 调用，这里只记下请求。即便调到了 `Runtime.gc()`，也不保证释放指定对象或让 RSS 立即下降。

显式 GC 可能增加回收工作和停顿。仍有强引用的对象不会因此消失，文件描述符和原生资源也要按各自的协议释放。受控测试里可以在断开引用后辅助检查，生产代码还是要查清谁在持有对象。

### Bitmap 原生分配与 OOM 压力

API 26+ 的像素位于原生侧，平台仍会登记这部分分配，进程也仍受物理内存和系统策略约束。只盯 `Runtime.maxMemory()` 会漏掉 Bitmap、图形内存和 DMA-BUF 压力。

### `recycle()` 的调用时机

`recycle()` 会立即让像素不可用。共享给 View、Drawable、异步任务或图片库的 Bitmap，回收权在所有者手里，局部代码不要擅自调用。现代应用优先使用清晰所有权和库提供的释放 API。

### `onTrimMemory` 的通知语义

Android 14～17 向应用投递的公开级别只有 `UI_HIDDEN` 和 `BACKGROUND`。系统可以直接终止缓存进程，关键状态要按正常生命周期及时保存。回调里只做能快速完成的清理，释放可以重建的资源。[已验证: `ComponentCallbacks2.java` 37～69、91～161 行]

### `largeHeap` 的适用条件

声明 `largeHeap` 不保证能拿到更大的堆。先在目标设备上比较 `getLargeMemoryClass()` 和 `getMemoryClass()`，内存紧张的设备上两者可能相同。即使受管理堆变大了，也不会修复泄漏、扩大文件描述符上限，或解除原生和图形内存压力。Android 17 设备如果启用了 `MemoryLimiter`，进程仍受系统限额约束。只有业务确有大 Java 堆需求，并经过多档设备验证时才应使用。

### 设备档位与内存抖动

高端设备 CPU 更快，但高刷新率也缩短了帧间隔。结论必须来自目标设备可用的帧时序、GC 与分配数据。使用 FrameTimeline 时仍要满足 Android 12+ 与前述覆盖限制。低端设备我们关注总量和回收压力，高刷设备还要关注暂停与帧工作的重叠。

## 复核清单

- [ ] 是否分别观察 Java、原生堆、图形内存/DMA-BUF、PSS/RSS、交换空间和文件描述符？
- [ ] 是否用可复现的性能轨迹证明高频分配或 GC 与帧问题有关？
- [ ] Bitmap 是否按目标尺寸解码，并遵守 `inBitmap`、硬件 Bitmap 和 `recycle()` 的所有权？
- [ ] Activity、Fragment View、Handler、监听器、观察者和协程是否在正确生命周期解绑？
- [ ] JNI 的内存、全局引用、字符或数组访问和文件描述符是否成对释放？
- [ ] `onTrimMemory` 是否只做快速、可重建的资源缩减，并兼容 API 34+ 行为？
- [ ] 所有原生依赖是否通过 16 KB 页大小构建与设备验证？
- [ ] Compose 是否避免在 Composition 或 Bundle 中保存大对象？
- [ ] 内存预算是否来自设备×场景的 p50/p95/p99 与回落数据？
- [ ] 线上退出指标是否能关联版本、设备档位和业务场景？

## 参考资料

### AOSP Android 17 源码

- [LruCache.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/util/LruCache.java)：访问顺序、权重预算、加锁范围与缓存外创建。

- `frameworks/base/graphics/java/android/graphics/Bitmap.java`：原生分配注册、硬件 Bitmap、Parcel 与 `recycle()`
- `frameworks/base/graphics/java/android/graphics/BitmapFactory.java`：解码与 `inBitmap`
- `frameworks/base/core/java/android/app/ActivityThread.java`：`scheduleTrimMemory()` 与主线程分发
- `frameworks/base/core/java/android/app/Application.java`：注册回调的分发
- `frameworks/base/core/java/android/content/ComponentCallbacks2.java`：内存整理级别的公共契约
- `frameworks/base/services/core/java/com/android/server/am/CachedAppOptimizer.java`：冻结前的后台 trim
- `packages/modules/Profiling/framework/java/android/os/ProfilingManager.java`、`ProfilingTrigger.java`：系统性能剖析与 API 37 触发器
- `external/perfetto/protos/perfetto/config/data_source_config.proto`、`external/perfetto/src/profiling/memory/heapprofd_producer.cc`：`android.heapprofd` 数据源名称与生产者常量
- [android_os_Debug.cpp，277～390 行](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_Debug.cpp#277)：`getPss()` 的 SwapPss、`memtrack` 扩展统计范围，以及 `getRss()` 的 VmRSS 来源。
- [ActivityThread.java，1817～1845、1934～1956 行](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#1817)：Mapped Bitmaps、Native Allocations 与 Objects 各自的统计范围。
- [HeapprofdConfig，31～52、113～124、156～164 行](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/profiling/heapprofd_config.proto#31)：显式非零采样间隔、全进程采样崩溃警告与 `block_client`。
- [heap_profile，779～784、854～870、998～1000 行](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/tools/heap_profile#779)：工具默认采样间隔、默认阻塞行为与 `--no-block-client`。
- [malloc debug README，732～767 行](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/memory/malloc_debug/README.md#732)：Android 12 的包装属性问题、系统级绕过与启用日志。
- [ProfilingManager，640～667 行](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingManager.java#640)与 [ProfilingTrigger，85～115 行](https://android.googlesource.com/platform/packages/modules/Profiling/+/refs/tags/android-17.0.0_r1/framework/java/android/os/ProfilingTrigger.java#85)：触发器注册、全局结果监听和 OOM/ANOMALY 条件。
- [ProcessStatsConfig，48～69 行](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/process_stats/process_stats_config.proto#48)与 [SysStatsConfig，23～81 行](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/protos/perfetto/config/sys_stats/sys_stats_config.proto#23)：进程轮询、`smaps_rollup` 权限与系统计数器配置。
- [ART CardTable，45～55 行](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/gc/accounting/card_table.h#45)：引用写屏障与 `kCardShift = 10`。
- [MemoryLimiter.java](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java#574)：进程状态与限额；[超限回调](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java#774)与[状态输出](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/MemoryLimiter.java#891)。
- [MemoryLimiter JNI](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/jni/com_android_server_am_MemoryLimiter.cpp#442)：`memory.high`、`memory.swap.max` 与 `anon+swap` 的计算和判断；[ActivityManagerShellCommand](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java#4876)：`status` 入口。
- [ActivityManagerService.killPids()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#9375) 与 [ApplicationExitInfo.getDescription()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ApplicationExitInfo.java#952)：退出原因码与说明文本的区别。
- [公开 API 签名](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/api/current.txt#5505)与[清单属性定义](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/attrs_manifest.xml)：核对 r1 能用的接口。

以上源码均按 `android-17.0.0_r1` 核查。

### 官方文档

- [Memory overview](https://developer.android.com/topic/performance/memory)
- [Fundamental concepts：memcg](https://developer.android.com/topic/performance/memory/guide/concepts#memcg) 与 [Android 内核 cgroup v2 文档](https://android.googlesource.com/kernel/common/+/refs/heads/android17-6.18/Documentation/admin-guide/cgroup-v2.rst#1355)：文件缓存、交换空间、软阈值与直接回收计数。
- [Set app memory budgets](https://developer.android.com/topic/performance/memory/app-memory-budgets)：清单声明和运行时接口的适用版本。
- [Manage your app's memory](https://developer.android.com/topic/performance/memory/manage-app-memory)：对象池的同步、状态清理和存活集成本。
- [Manage Bitmap memory](https://developer.android.com/topic/performance/graphics/manage-memory)
- [BitmapFactory.Options.inBitmap](https://developer.android.com/reference/android/graphics/BitmapFactory.Options#inBitmap)
- [Bitmap.Config.HARDWARE](https://developer.android.com/reference/android/graphics/Bitmap.Config#HARDWARE)
- [Support 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)
- [Debug native Android platform code](https://developer.android.com/ndk/guides/debug)
- [HWAddressSanitizer](https://developer.android.com/ndk/guides/hwasan)
- [AddressSanitizer（已停止支持）](https://developer.android.com/ndk/guides/asan)
- [GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan)
- [heapprofd](https://perfetto.dev/docs/data-sources/native-heap-profiler)：启动与运行中采集的可见范围、采样方式，以及旧系统的 ABI 与已知问题。
- [FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)：Android 12+、应用与 SurfaceFlinger 轨迹及 SurfaceView 覆盖限制。
- [Bitmap.Config](https://developer.android.com/reference/android/graphics/Bitmap.Config#RGBA_1010102)：`RGBA_1010102` 从 API 33 起可用。
- [Compose：缓存昂贵计算](https://developer.android.com/develop/ui/compose/performance/bestpractices#use-remember)与 [`derivedStateOf`](https://developer.android.com/develop/ui/compose/side-effects#derivedstateof)：输入 key、缓存成本与减少无效重组的适用条件。
- [ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager)
- [Glide configuration](https://bumptech.github.io/glide/doc/configuration.html) 与 [4.16.0 的 MemorySizeCalculator](https://github.com/bumptech/glide/blob/v4.16.0/library/src/main/java/com/bumptech/glide/load/engine/cache/MemorySizeCalculator.java#L161-L171)：内存缓存和 Bitmap 池分开计量。
- [Coil ImageLoaders](https://coil-kt.github.io/coil/image_loaders/)
- [Fresco caches](https://frescolib.org/docs/caching.html) 与 [Closeable References](https://frescolib.org/docs/closeable-references.html)
- [LeakCanary](https://square.github.io/leakcanary/) 与 [Android Studio 堆转储](https://developer.android.com/studio/profile/capture-heap-dump)
- [Perfetto ART Heap Dumps](https://perfetto.dev/docs/data-sources/java-heap-profiler) 与 [r1 的 `ForkAndRun()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/perfetto_hprof/perfetto_hprof.cc#1089)：引用图和标准 HPROF 的区别、快照期间的线程暂停。
- [内核的伪共享示例](https://android.googlesource.com/kernel/common/+/refs/heads/android17-6.18/Documentation/kernel-hacking/false-sharing.rst#20) 与 [simpleperf 硬件事件](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/doc/executable_commands_reference.md#85)：同一缓存行上的读写竞争与计数器选择。

### Flutter / Dart 采样资料

- [Flutter Perfetto：Dart Heap Sampling 终于要接入 Android 原生内存分析了](https://juejin.cn/post/7711707345664049195)：对应材料 `2026-11-29-77117073-FlutterPerfetto：Dart.md`。
- [Flutter PR #197182](https://github.com/flutter/flutter/pull/197182)。
- [Flutter DevTools Memory](https://docs.flutter.dev/tools/devtools/memory)。
- [Dart Heap Sampling C API](https://github.com/dart-lang/sdk/blob/5f75a68cbf19d61cc79bd66f3bea8175c40a2382/runtime/include/dart_api.h#L1221-L1322)。
- [原型 DartHeapProfiler](https://github.com/flutter/flutter/blob/643d225f4eab983ba17c63b01db45ed0719779b2/engine/src/flutter/runtime/dart_heap_profiler.cc)。
- [原型构建参数](https://github.com/flutter/flutter/blob/643d225f4eab983ba17c63b01db45ed0719779b2/engine/src/flutter/tools/gn#L499-L505)与[默认开关](https://github.com/flutter/flutter/blob/643d225f4eab983ba17c63b01db45ed0719779b2/engine/src/flutter/common/heapprofd.gni)。
- [原型 Android 初始化入口](https://github.com/flutter/flutter/blob/643d225f4eab983ba17c63b01db45ed0719779b2/engine/src/flutter/shell/platform/android/android_dart_heap_profiler.cc#L702-L717)。

### 交叉阅读

- [4.1 Android 与 Linux 内存管理全景](01-android-linux-memory-overview.md)：进程内存指标、页、回收与内核压力。
- [4.2 ART Heap、GC 与后台维护调度](02-art-heap-gc-maintenance.md)：分配、收集器与后台维护。
- [4.3 lmkd、Cached App Freezer 与内存压力治理](03-lmkd-freezer-memory-pressure.md)：压力检测、优先级与进程终止。
- [4.5 16 KB Page Size 与 Android 性能](05-16kb-page-size.md)：构建、加载与兼容性细节。
- 7.1、7.2、14.1：卡顿分类、归因方法与 Perfetto 分析。
