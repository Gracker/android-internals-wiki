---
title: MessageQueue 与锁竞争：从 DeliQueue 到系统等待链
chapter: '1.8'
section: '1.8'
status: finalized
applicable_versions: Android 1.0 (API 1) - Android 17 (API 37)
last_verified: '2026-11-07'
last_source_verified_at: '2026-11-07'
verification_scope_note: '2026-11-07 按 Android 17 与对应 ACK 核对 DeliQueue、ART Monitor、bionic、Binder、系统服务锁及 Perfetto SQL；核对官方迁移、测试 API 生命周期与性能数字，补齐屏障唤醒、并发退出、oneway 失效与重入边界。SQL 仅在公开历史轨迹复跑，未做 Android 17 设备性能、futex 归因或退出竞态实测。'
last_deep_review_at: '2026-11-07T20:42:10+08:00'
last_idle_audit_at: '2026-10-28T14:38:19+08:00'
last_verified_against: AOSP android-17.0.0_r1 (CombinedDeliMessageQueue/MessageStack/MessageHeap/Message/Looper, ART monitor/lock_word, bionic pthread_mutex/pthread.h, libbinder BpBinder/IPCThreadState/ProcessState, AMS/ATMS/WMS/WindowProcessController/OomAdjuster, Perfetto stdlib SQL/ftrace_parser) + Android 17 official MessageQueue/TestLooperManager/IdleHandler docs + ACK android17-6.18-2026-06_r6 (binder/binder_alloc, sched/core, futex/waitwake)
confidence: high
sources:
- type: aosp
  path: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/README.md @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/os/MessageStack.java @ android-17.0.0_r1
- type: aosp
  path: libcore/ojluni/src/main/java/java/lang/invoke/VarHandle.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/os/MessageHeap.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/os/Message.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/os/Looper.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/os/ZygoteProcess.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ProcessList.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/compat/PlatformCompat.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/jni/android_os_MessageQueue.cpp @ android-17.0.0_r1
- type: aosp
  path: system/core/libutils/Looper.cpp @ android-17.0.0_r1
- type: official
  path: https://developer.android.com/about/versions/17/changes/messagequeue
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17
- type: official
  path: https://developer.android.com/reference/android/os/MessageQueue.IdleHandler
- type: official
  path: https://developer.android.com/reference/android/os/TestLooperManager
- type: official
  path: https://android-developers.googleblog.com/2026/02/under-hood-android-17s-lock-free.html
- type: aosp
  path: art/runtime/monitor.cc @ android-17.0.0_r1
- type: aosp
  path: art/runtime/lock_word.h @ android-17.0.0_r1
- type: aosp
  path: bionic/libc/bionic/pthread_mutex.cpp @ android-17.0.0_r1
- type: aosp
  path: bionic/libc/include/pthread.h @ android-17.0.0_r1
- type: aosp
  path: frameworks/native/libs/binder/ProcessState.cpp @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/ActivityTaskManagerService.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/WindowManagerService.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/wm/WindowProcessController.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/services/core/java/com/android/server/am/psc/OomAdjuster.java @ android-17.0.0_r1
- type: kernel
  path: kernel/common/drivers/android/binder.c @ android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/Documentation/locking/rt-mutex.rst @ android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/Documentation/locking/pi-futex.rst @ android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/kernel/futex/pi.c @ android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/kernel/sched/core.c @ android17-6.18-2026-06_r6
- type: kernel
  path: kernel/common/kernel/futex/waitwake.c @ android17-6.18-2026-06_r6
- type: aosp
  path: external/perfetto/src/trace_processor/importers/ftrace/ftrace_parser.cc @ android-17.0.0_r1
- type: aosp
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/monitor_contention.sql @ android-17.0.0_r1
- type: aosp
  path: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/binder.sql @ android-17.0.0_r1
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs#androidmonitor_contention
- type: official
  path: https://perfetto.dev/docs/analysis/stdlib-docs#androidbinder
- type: article
  path: https://juejin.cn/post/7682633827692658740
  role: 外部技术文章入口；性能数字按官方博客边界校正
- type: article
  path: 技术文章/source/juejin-android/2026-09-10-76826338-Android17 重写 Message.md
  role: 主线程投递入口和旧队列争锁场景提示
- type: article
  path: 技术文章/source/juejin-android/2026-11-06-77034107-AMS 为什么越拆越强？从 Androi.md
  role: ATMS/WMS 共享锁与跨域持锁风险提示；实现结论另按 Android 17 AOSP 核验
- type: article
  path: https://juejin.cn/post/7703410754594832410
  role: AMS/ATMS/WMS 架构材料原文；不沿用其 Android 16 产品默认配置
- type: article
  path: 技术文章/source/juejin-android/2026-11-06-77034124-Binder 不只是 IPC：从一次跨进.md
  role: oneway 资源与等待边界、kernel Binder/RPC 传输区分提示；实现按 Android 17 与对应 ACK 核验
- type: article
  path: https://juejin.cn/post/7703412433470046246
  role: Binder 与 AAOS 架构材料原文；仅采用与等待链诊断相关的内容
- type: aosp
  path: frameworks/native/libs/binder/BpBinder.cpp @ android-17.0.0_r1
- type: aosp
  path: frameworks/native/libs/binder/IPCThreadState.cpp @ android-17.0.0_r1
- type: kernel
  path: kernel/common/drivers/android/binder_alloc.c @ android17-6.18-2026-06_r6
- type: official
  path: https://source.android.com/docs/core/architecture/ipc/binder-threading
tags:
  - looper
  - handler
  - messagequeue
  - deliqueue
  - perfetto
  - lock-contention
  - monitor
  - mutex
related_chapters:
- '1.1'
- '2.3'
- '2.4'
- '7.1'
- '1.9'
- '9.1'
last_review_finalize_at: '2026-11-07T22:16:20+08:00'
last_body_apply_at: '2026-11-06T09:19:18+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part1-fundamentals/ch01-architecture/01.26-messagqueue-deliqueue-optimization.md
- src/part1-fundamentals/ch01-architecture/13-messagequeue-deliqueue.md
- src/part1-fundamentals/ch01-architecture/14-lock-contention.md
---

# MessageQueue 与锁竞争：从 DeliQueue 到系统等待链

Android 17 没有改变 `Handler`、`Looper` 和同步屏障对应用呈现的基本语义，改变的是 `MessageQueue` 内部的并发结构：对于运行在 Android 17 且 `targetSdkVersion >= 37` 的应用，平台默认启用 DeliQueue。此后生产者入队时，不再与 Looper 争用同一把 Java 监视器锁（monitor），而是先把消息压入无锁栈，再由 Looper 整理到自己独占的最小堆。最小堆是一种能快速取出最早到期消息的树形数据结构。

这项改造只作用于队列操作的锁竞争；界面布局（`layout`）、绘制（`draw`）、数据库查询和 Binder 调用的耗时照旧。分析卡顿时，我们把一轮消息处理分成三段：

1. **入队**：生产者通过 `Handler` 把 `Message` 放进队列。
2. **出队**：Looper 等待并选择下一条到期消息。
3. **分发**：`Handler.dispatchMessage()` 执行回调或业务代码。

DeliQueue 直接优化的是前两段的队列管理；第三段一旦耗时，还要沿业务调用栈继续往下查。

下面先讲 DeliQueue 怎样减少生产者与 Looper 的结构性争锁，再把视角扩展到 Java Monitor、futex、Binder 与 system_server 锁。两部分共享同一个诊断问题：等待链里究竟哪个节点推不动。拿到一段性能轨迹，我们先区分两种情况：消息还没轮到执行，还是执行线程已经在运行、只是在等其他资源。

## Looper 队列、唤醒与 DeliQueue

这一节沿一条主线走：先看 Looper 的事件循环把“取消息”和“执行消息”分在哪里，再看旧队列的一把锁为什么会在多生产者场景下成为瓶颈，最后拆开 DeliQueue 的栈、堆和删除协议。

### 1. MessageQueue 在事件循环中的位置

线程调用 `Looper.prepare()` 后，会得到一个 `Looper` 和与之绑定的 `MessageQueue`；`Looper.loop()` 就在这条队列上构成事件循环，持续取出并分发消息，直到队列退出。`Looper.loopOnce()` 仍然把“出队”和“执行”分成两个明确步骤：

```java
// frameworks/base/core/java/android/os/Looper.java
// AOSP android-17.0.0_r1，省略观测与日志代码
private static boolean loopOnce(final Looper me,
        final long ident, final int thresholdOverride) {
    Message msg = me.mQueue.next(); // 可能阻塞
    if (msg == null) {
        return false;
    }

    msg.target.dispatchMessage(msg);
    // ...
    msg.recycleUnchecked();
    return true;
}
```

`next()` 返回前，我们关注的是消息排序、屏障、唤醒和队列并发；`dispatchMessage()` 开始后，才进入 `Handler.handleMessage()` 或 `Runnable.run()`。回到 trace 上，区段落在哪一段，决定我们接下来查什么：

- 主线程在 MessageQueue 的入队、取消息、移除或屏障操作中出现 `monitor contention with ...` 区段时，要对照等待者与持锁者方法，确认是否在争用旧队列的共享监视器锁；仅凭类名还排除不了 IdleHandler 等辅助路径的锁。
- `dispatchMessage()` 下方的 `layout`、I/O 或 Binder 调用耗时很长，说明慢在消息执行这一段，要沿调用栈查业务代码。
- 一条消息执行太久会推迟下一次 `next()`，但那是排队上的连锁影响；要判断队列内部的锁持有时间，还得回到锁竞争区段本身。

### 2. 旧实现的问题：一把锁保护一条有序链表

传统 MessageQueue 用一条按执行时间 `when` 排序的单链表保存消息，`enqueueMessage()`、`next()`、移除消息和同步屏障操作都要进入同一个 `synchronized (this)` 临界区——同一时刻只允许一个线程修改受保护状态。

这种设计容易理解，也适合消息量较小、生产者不多的场景，但有两个结构性成本：

- **插入最坏为 O(N)**：队列中有 N 条消息时，新消息最坏要检查全部节点，才能找到按 `when` 排序的位置。
- **生产者与消费者互斥**：后台线程入队时，可能挡住正在取消息的主线程；主线程检查队列时，也可能挡住生产者。

一次短暂加锁通常问题不大，锁竞争与调度叠加后却可能形成优先级反转。例如：

1. 后台低优先级线程取得 MessageQueue 的监视器锁。
2. 中优先级线程抢占 CPU 并运行，后台持锁线程处于 Runnable 状态，暂时跑不下去，锁也释放不了。
3. 高优先级 UI 线程回到 `next()`，却必须等那个后台线程。

UI 线程表面上被低优先级线程阻塞，实际等待时间还被中优先级任务放大，这就是优先级反转。Perfetto 里最直接的信号，就是主线程出现 `monitor contention with ...`，并且能顺着它定位持锁线程（owner）和加锁代码位置。

#### 哪些业务更容易暴露旧结构的上限

一个容易漏看的入口是“切回主线程”本身。后台线程不需要直接改 UI：只要它调用 `Handler.post()`，或经 `runOnUiThread()`、RxJava 主线程调度、协程主线程调度等封装把回调送到主线程，它就是在给主 Looper 增加生产者压力。[来源: https://juejin.cn/post/7682633827692658740]

对旧实现来说，这类入口最终会汇聚到同一条 MessageQueue 入队路径；DeliQueue 优化的也是这段投递与排序的结构，回调自身的工作量不在其列。[已验证: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java @ android-17.0.0_r1]

具体到业务现场，下面几种情况最容易把旧结构的成本放大：

- 多个后台线程高频向主线程 `post()`。
- 队列已经积压大量延时消息，生产者需要在长链表中寻找插入位置。
- 大范围调用 `removeCallbacksAndMessages()` 或各种 `removeMessages()` 重载。
- 同步屏障存在时，Looper 需要越过同步消息继续寻找可执行的异步消息。

“主线程很忙”和“MessageQueue 锁竞争”是两回事：要把问题归到队列同步结构，我们需要在性能轨迹里看到对应的锁等待，或者用 A/B 测试稳定复现差异。

### 3. `next()` 要处理的几件事

无论新旧实现，`next()` 都要同时处理等待、消息时序、同步屏障和空闲回调。

#### 3.1 原生轮询：没有到期消息时让线程休眠

MessageQueue 的 Java 层通过 JNI（Java 与原生代码的调用桥梁）调用 `nativePollOnce()`，原生层的 `MessageQueue` 再交给 `libutils::Looper`，等待文件描述符事件或超时；Linux 实现最终用 epoll 统一等待多个事件源。新消息可能改变下一次唤醒时间，入队线程便通过 `nativeWake()` 唤醒 Looper。

这条链路在当前源码中仍然成立：

```text
MessageQueue.next()
  └─ nativePollOnce()
      └─ android_os_MessageQueue.cpp
          └─ libutils::Looper::pollOnce()/pollInner()
              └─ epoll_wait()
```

DeliQueue 的变化集中在 Java 层共享队列的组织方式和唤醒协调上。没有可执行消息时，Looper 照旧阻塞在原生轮询中等待，并不会空转占 CPU 去检查消息。

#### 3.2 同步屏障：暂缓同步消息，让异步消息越过

同步屏障也是一条 `Message`，区别是 `target == null`。屏障生效时：

- 同步消息即使已经到期，也要暂缓分发。
- 到期的异步消息可以越过屏障。
- 移除屏障后，同步消息恢复正常选择。

`Choreographer` 的调度路径会使用异步 `Handler` 或异步消息，从而在渲染调度需要时越过屏障。“异步”在这里只描述屏障通行权：消息仍由原 Looper 线程执行，只是在同步屏障存在时可以优先通过。

#### 3.3 IdleHandler：队列准备休眠时执行

`MessageQueue.IdleHandler` 从 API 1 起就存在。队列为空，或最早消息（包括同步屏障）的 `when` 仍在未来时，Looper 才可能调用已注册的 IdleHandler。已到期的同步屏障即使挡住了所有同步消息，也不会因此触发 IdleHandler。回调返回 `false` 时会被移除，返回 `true` 时继续保留。

IdleHandler 与同步屏障解决的是两类问题：

- 同步屏障决定“当前哪些消息可以越过”。
- IdleHandler 在队列满足空闲条件时执行已注册的回调，空闲与否以队列为空或最早消息尚未到期为准。

IdleHandler 运行在 Looper 所在线程，耗时操作照样会阻塞后续消息——它是空闲钩子，当不成后台执行器。

### 4. DeliQueue 的默认启用条件

系统版本达到 Android 17 只是第一个条件：普通应用什么时候默认启用 DeliQueue，还要看目标 SDK，也就是应用适配的平台行为版本。

在 `android-17.0.0_r1` 中，兼容性变更定义为：

```java
// CombinedDeliMessageQueue/MessageQueue.java
@ChangeId
@EnabledAfter(targetSdkVersion = Build.VERSION_CODES.BAKLAVA)
public static final long USE_NEW_MESSAGEQUEUE = 421623328L;
```

`BAKLAVA` 对应 Android 16 / API 36，因此 `@EnabledAfter` 把默认启用的分界放在 API 37。应用进程启动时，这个兼容性判断会沿下面的路径传递：

```text
PlatformCompat.getUseDeliQueue(appInfo)
  └─ ProcessList 启动应用进程
      └─ ZygoteProcess 添加 --use-deliqueue=<boolean>
          └─ ActivityThread.main() 解析参数
              └─ MessageQueue.setUseDeliQueue(...)
                  └─ Looper.prepareMainLooper() 创建队列
```

`ActivityThread.main()` 特意在 `Looper.prepareMainLooper()` 之前设置该值。`MessageQueue` 内部把选择保存为进程级静态状态；同一进程里的 MessageQueue 走同一种实现。

当前的 `CombinedDeliMessageQueue/MessageQueue.java` 同时保留 DeliQueue 和旧版（legacy）两条路径。下面的分支根据进程级状态选择实现：

```java
Message next() {
    if (sUseDeliQueue) {
        return nextDeliQueue();
    } else {
        return nextLegacy();
    }
}
```

所以，“Android 17 源码只有 DeliQueue”和“每个 Android 17 应用都使用 DeliQueue”这两种说法都对不上源码：平台用同一个组合类承载两种实现，再按进程启动时确定的兼容性结果选择路径。系统进程、测试环境和功能开关（feature flag）另有平台内部的启用入口；这些入口算不上稳定 API，对普通应用来说，兼容性判断只看 `@EnabledAfter` 这条公开路径。

### 5. DeliQueue 的数据结构

DeliQueue 把“并发提交”和“按时间排序”分开处理：

```text
生产者线程
  └─ CAS push
      └─ MessageStack（共享 Treiber 栈）

Looper 线程
  ├─ heapSweep()：把新消息纳入堆
  ├─ mSyncHeap：同步消息与 barrier
  └─ mAsyncHeap：异步消息
```

线程间共享的部分只保留无锁栈和少量原子状态，两个 `MessageHeap` 的实际增删和排序全部由 Looper 线程独自完成，不存在所有线程共同修改的并发优先队列。

<!-- gracker-diagram: ch01-08-deliqueue-ownership -->
![DeliQueue 的共享栈与 Looper 私有堆](../../assets/diagrams/ch01/ch01-08-deliqueue-ownership.png)

图：多个生产者用 CAS 向共享 Treiber 栈提交消息；Looper 通过 heapSweep 整理进同步和异步最小堆，再按到期时间及屏障条件选出消息。回调执行仍在同一 Looper 线程。

#### 5.1 入队：Treiber 栈与 CAS

`MessageStack` 的源码注释将其定义为 “Treiber stack of Message objects”。Treiber 栈是一种后进先出的无锁栈，生产者通过比较并交换（Compare-And-Set，CAS）原子更新栈顶。入队路径把新节点发布到栈顶时使用 release CAS；后续的 `isQuitting()`、`heapSweep()` 和删除遍历再通过 acquire 读取当前栈顶或空闲链表，以保证节点内容在线程间可见：

```java
// frameworks/base/core/java/android/os/MessageStack.java
// AOSP android-17.0.0_r1，省略退出哨兵判断
do {
    current = mTopValue;
    m.next = current;
} while (!sTop.weakCompareAndSetRelease(this, current, m));
```

这里使用 `weakCompareAndSetRelease()`；返回 `false` 可能来自栈顶变化，也可能是弱 CAS 允许的伪失败（spurious failure）。两种情况下，当前线程都会重新读取栈顶并重试。它免掉了旧实现中“先取得全局监视器锁才能入队”的互斥等待，但入队并不因此变成一条指令：高竞争下仍可能多次重试，还要处理消息计数、插入序号和原生唤醒协调。

按队列长度衡量，生产者发布栈顶节点的结构操作是 O(1)，无需线性查找插入位置；竞争下 CAS 可能反复重试，所以 O(1) 这个结论管不到单次调用的总耗时。随后 Looper 把消息放入最小堆时，仍要付出 O(log N) 的排序成本。排序成本没有消失，只是换了承担者：从“生产者在带锁链表中线性查找”，改为“生产者快速提交、由单个消费者集中排序”。

#### 5.2 出队：Looper 独占两个最小堆

`MessageStack.heapSweep()` 从当前栈顶遍历尚未处理的消息，建立供清理使用的反向链接，并按消息类型放入：

- `mSyncHeap`：同步消息和同步屏障。
- `mAsyncHeap`：异步消息。

加入堆后，消息仍链接在共享栈中，直到被分发或物理删除。堆保存的是同一批 `Message` 的引用；其他线程仍可沿栈查找并标记待删除消息，不需要访问 Looper 私有堆。[已验证: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/README.md，Sweeping Messages into the Heap；MessageStack.heapSweep()/removeFromStack() @ android-17.0.0_r1]

`MessageHeap` 是用数组实现的最小堆，主要按 `when` 排序；普通消息执行时间相同时，再用插入序号 `insertSeq` 保持 FIFO。`sendMessageAtFrontOfQueue()` 是例外，源码用递减的负序号让队首消息按 LIFO 顺序排列。只有 Looper 线程会实际调整堆结构，每次向上或向下调整也就无需再取得 Java 锁。

下一条消息的选择仍遵守旧语义：

1. 没有生效的同步屏障时，从已到期候选中选择应最先执行的消息。
2. 同步屏障生效时，同步消息被暂缓，只能选择到期的异步消息。
3. 没有消息到期时，计算等待时间并回到 `nativePollOnce()`。

DeliQueue 没有引入业务优先级、机器学习调度或新的线程优先级策略。应用能观察到的主要排序依据仍是 `when`、同时间的插入顺序、同步屏障和异步标记。

#### 5.3 移除：先做逻辑删除，再由 Looper 清结构

`removeMessages()` 这类 API 按 `Handler`、`what`、`obj` 或 `Runnable` 匹配消息。因为 API 要删除所有匹配项，查找仍可能遍历已有消息，整体上到不了 O(1) 的量级。

找到目标后，DeliQueue 把删除拆成三步，任意线程都不直接重排堆：

1. 对 `Message.flags` 做 CAS，设置 `FLAG_REMOVED`，完成逻辑删除。
2. 清理会造成对象滞留的引用字段，把节点标成墓碑（tombstone）——消息已删除、节点尚未物理移除——再放进另一条无锁空闲列表（freelist）。
3. Looper 在 `drainFreelist()` 中把节点从栈和相应的堆里物理移除。

非 Looper 线程只负责把消息标记为无效，Looper 再清理自己独占的数据结构。读取线程即使短暂看到墓碑节点，也会根据已删除标记忽略它。

<!-- gracker-diagram: ch01-08-deliqueue-removal -->
![DeliQueue 消息删除的逻辑与物理两阶段](../../assets/diagrams/ch01/ch01-08-deliqueue-removal.png)

图：删除 API 仍需按条件查找，整体上到不了 O(1)。删除方标记 FLAG_REMOVED、清理引用并登记待清理节点；Looper 随后才从栈和私有堆中移除结构。

#### 5.4 DeliQueue 为什么不复用 Message 池

Treiber 栈需要处理 ABA 问题：线程第一次看到栈顶是对象 A，暂停期间 A 被移除、复用，又重新成为栈顶；如果只比较对象引用，栈顶看起来仍是 A，线程就可能误判为“没有变化”。

单指针 CAS 只比较对象引用，挡不住这种 ABA；DeliQueue 把它交给对象生命周期来处理：进入并发队列的 `Message` 可能仍被删除遍历引用，因此 DeliQueue 不再把这些对象放回共享消息池；只要仍有引用，垃圾回收器就会保留对象。

源码中的行为很直接：

```java
public static Message obtain() {
    if (!MessageQueue.getUseConcurrent()) {
        synchronized (sPoolSync) {
            // legacy 路径才尝试从全局池取 Message
        }
    }
    return new Message();
}
```

在 DeliQueue 路径中，`recycleUnchecked()` 会清除 `obj`、`callback`、`data` 等引用，但对象不回共享消息池，并发删除所需的标志位和链路也不会被当作普通新消息状态复用。这样就避开了“节点对象被回收后以新身份重新出现”的经典 ABA 场景，代价是比旧版路径产生更多 `Message` 分配。评估收益时，我们把锁竞争、对象分配速率和 GC 放在一起看，队列操作时长只是一个维度。

#### 5.5 睡眠、唤醒与退出也要无竞争地协同

消息容器之外还要处理唤醒竞争。生产者入队时可能让一条更早的消息成为新队首，需要唤醒正在执行原生轮询的 Looper；Looper 准备休眠时，也可能恰好有另一个线程入队。

DeliQueue 使用原子等待状态（wait state）协调“预计睡到何时”和“期间发生过多少次需要重新判断的事件”，避免遗漏唤醒信号。Looper 已记录唤醒期限时，早于该期限的异步消息会请求唤醒；同步消息还要结合 `mSyncBarrier` 判断自己是否被屏障挡住，被挡住时可以不唤醒。若生产者据此决定不唤醒，成功更新等待状态后又发现屏障已变化，就会重新判断，防止漏掉该唤醒的消息。[已验证: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java，enqueueMessageUnchecked() @ android-17.0.0_r1]

退出阶段的竞争更敏感：其他线程可能正在通过 `mPtr` 调用原生唤醒，而 Looper 正准备销毁原生对象。当前实现使用带退出标志的引用计数，确保仍有线程使用时不会销毁 `mPtr` 指向的对象。`quitSafely()` 仍然只处理已经到期的消息并移除未来消息；销毁原生对象则要等正在使用它的线程离开临界阶段。

该 tag 的 `quit(boolean safe)` 源码注释还指出一处并发时序限制：入队和退出分别读取当前时间，可能出现 `Handler.post()` 返回 `true`，消息却未执行的情况。也就是说，提交成功之后，回调在退出前是否执行完仍无保证；需要可靠收尾的任务，还应协调停止提交与完成确认。[已验证: frameworks/base/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java，quit(boolean safe) @ android-17.0.0_r1]

### 6. “无锁”指哪一段路径

官方把 DeliQueue 称为无锁（lock-free）MessageQueue，因为消息的核心并发提交、检查和移除不再依赖旧的单一全局监视器锁。这里的“无锁”描述一种进展保证：即使某个参与线程暂停，其他线程仍能继续完成操作。

但 `android-17.0.0_r1` 的组合实现仍能看到：

- `mIdleHandlersLock`：保护 IdleHandler 集合。
- `mFileDescriptorRecordsLock`：保护文件描述符监听记录。
- 旧版路径里的 `synchronized (this)`。
- 原生轮询、唤醒和退出阶段的协调。

所以“无锁”的范围可以划成一句话：DeliQueue 消除了旧 MessageQueue 核心消息路径上的单一全局监视器锁，并使用无锁共享结构与 Looper 私有堆协作；上面这几处锁与协调仍然在。

### 7. 同步屏障与 Choreographer：语义不变，容器变了

从渲染角度看，新旧实现的差别可以压缩为：

```text
旧实现
生产者 enqueue ─┐
Looper next     ├─ 同一个 monitor + 有序链表
移除/barrier    ┘

Android 17 DeliQueue
生产者 enqueue ── CAS 压入 MessageStack
Looper next    ── sweep + 私有 sync/async 最小堆
移除         ── CAS tombstone + Looper 延迟清理
```

图中的 `enqueue`、`next`、`sweep` 分别表示入队、取下一条消息和把新消息整理进堆；`sync/async`、`barrier`、`tombstone` 分别是同步/异步、同步屏障和逻辑删除标记。屏障行为没有改变：同步消息等待，异步消息可以越过。变化在于生产者提交消息时，不再为了修改同一条链表而与 Looper 互斥。

这会改善 `VSYNC-app` 到 `doFrame()` 之间因为队列锁竞争造成的抖动；至于每一帧是否更快，还要看下面几件事：

- `doFrame()` 中的测量、布局或绘制（measure/layout/draw）太慢时，DeliQueue 管不到这一段。
- 主线程被别的应用锁、Binder 或调度延迟挡住，仍要查各自根因。
- 队列积压来自业务过量投递时，新结构能降低管理成本，却不会替应用丢弃无意义工作。

### 8. 官方性能数字应该怎样解读

外部技术文章常把 DeliQueue 的收益压缩成“多线程入队速度提升 5000 倍、主线程锁等待减少 15%”这类结论。[来源: https://juejin.cn/post/7682633827692658740] 这些数字可以引用，但必须回到官方博客 `Impact` 一节的适用范围：`5,000×` 是合成高竞争基准里“多线程向繁忙队列插入”的最高值，`15%` 是 Google 内部 beta 测试 Perfetto 轨迹中的应用主线程锁竞争耗时下降。[已验证: https://android-developers.googleblog.com/2026/02/under-hood-android-17s-lock-free.html]

Android Developers Blog 给出了 DeliQueue 的内部验证结果：

| 指标 | 官方结果 | 适用边界 |
| --- | ---: | --- |
| 多线程向繁忙队列插入 | 最高 5,000× | 合成高竞争基准，不代表普通应用 |
| App 主线程锁竞争耗时 | 降低 15% | Google 内部测试用户的 Perfetto 轨迹 |
| App 掉帧 | 降低 4% | 同批内部测试设备与工作负载 |
| System UI / Launcher 交互掉帧 | 降低 7.7% | 同批内部测试设备与工作负载 |
| 启动到首帧 P95 | 缩短 9.1% | 同批内部测试设备与工作负载 |

`5,000×` 来自多线程向已经繁忙的队列插入消息的极端合成基准，官方也没有公开完整线程数、消息规模、设备与参数，所以它撑不起“应用普遍快 5,000 倍”这种表述。`15%` 和掉帧数据描述的是 Google 的内部样本，Android 17 对每台设备并没有这样的性能承诺。

项目自己的结论至少要记录：

- 设备和 Android 构建版本。
- `targetSdkVersion` 与兼容开关状态。
- 生产者线程数、消息量和队列积压程度。
- Perfetto 配置、操作步骤、样本数与统计口径。
- 除队列外的 CPU、GC、Binder 和帧流水线变化。

### 9. DeliQueue 迁移风险

#### 9.1 私有字段 `mMessages` 与反射工具

为了兼容已有二进制，Android 17 仍保留私有字段 `mMessages`。DeliQueue 路径不使用它，官方迁移文档明确说明该字段会一直是 `null`。任何通过反射遍历 `mMessages` 的测试、监控或调试（debug）工具都不再可靠。

不要改为反射 `MessageStack` 或 `MessageHeap`。这些同样是私有实现，后续版本可以继续变化。测试代码应迁移到公开或测试专用 API。

#### 9.2 测试框架版本

官方给出的最低建议是：

- Espresso 3.7.0 或更高版本。
- Robolectric 4.17 或更高版本，并从 `@LooperMode(LEGACY)` 迁移到 `@LooperMode(PAUSED)`。
- 设备端插桩测试（instrumentation test）使用 `TestLooperManager`，包括 Android 16（API 36）引入的 `peekWhen()`、`poll()` 等能力，不再依赖 MessageQueue 私有字段。

`TestLooperManager` 类从 API 26 起可用，通过 `Instrumentation.acquireLooperManager(Looper)` 获取。持有期间，Looper 不再自动分发消息，只有显式调用 `execute(Message)` 才会执行选定消息；它不适合当作持续运行的只读监控器。测试结束时应在 `finally` 中调用 `release()`，把 Looper 交还给正常循环；通过 `next()` 或 `poll()` 取出的消息，也应在处理完后交给 `recycle(Message)`。其中 `next()` 可能阻塞，API 36 的 `peekWhen()` 与 `poll()` 不阻塞。[已验证: https://developer.android.com/reference/android/os/TestLooperManager，类说明及 next()/peekWhen()/poll()/recycle()/release()]

#### 9.3 用兼容性开关做同版本 A/B

在可调试应用上，可以执行：

```bash
adb shell am compat enable USE_NEW_MESSAGEQUEUE com.example.app
adb shell am force-stop com.example.app

adb shell am compat disable USE_NEW_MESSAGEQUEUE com.example.app
adb shell am force-stop com.example.app
```

每次切换后重新启动应用。实现选择发生在进程初始化、主 Looper 创建之前；只切开关而保留旧进程，对照就不可信了。

A/B 结果的解释也要克制：

- 关闭后崩溃消失：优先排查反射和测试工具对内部结构的假设。
- 开启后监视器锁竞争消失：说明旧队列锁是原链路的一部分。
- 两边 `dispatchMessage()` 都很长：继续修业务代码，别把它算成 DeliQueue 问题。

兼容开关服务于开发验证和故障隔离，长期产品配置里没有它的位置。

### 10. 用 Perfetto 验证锁竞争

验证分三步：先确认等待发生在哪里，再把队列等待和消息执行分开统计，最后做控制变量明确的 A/B。

#### 第一步：确认等待发生在哪里

旧实现的典型证据是主线程出现 `monitor contention with ...` 轨迹区段，阻塞方法指向 `MessageQueue`。官方文章给出的 Perfetto SQL 使用 `android_monitor_contention` 表，并以 `short_blocked_method LIKE "%MessageQueue%"` 筛选主线程等待。

主线程只显示休眠（Sleeping）状态时，先别急着下锁竞争的结论：它可能只是正常阻塞在 `nativePollOnce()`，等待下一条消息。要确认 Java 监视器锁，我们要把竞争区段、持锁者和调用点放在一起看。

#### 第二步：分开统计队列等待和消息执行

- 队列侧：MessageQueue 监视器锁竞争次数、总时长、P95/P99，以及持锁线程。
- 执行侧：Looper/Handler 轨迹区段下的具体回调、`doFrame()`、Binder、I/O 和锁。
- 帧侧：实际帧时间线、丢帧原因，以及 `VSYNC-app` 到 `doFrame()` 的延迟。

新实现消除旧队列的监视器锁竞争后，主线程仍可能处于可运行状态却拿不到 CPU，也可能在其他锁上阻塞。线程状态必须结合调度和调用栈一起检查。

#### 第三步：做控制变量明确的 A/B

应在同一台设备、同一构建版本、同一 APK 和同一套操作脚本上，只切换 `USE_NEW_MESSAGEQUEUE`。每轮强制停止并冷启动进程，收集多份性能轨迹，再比较分位数。对比要收窄到同版本开关切换；拿 Android 16 与 Android 17 两个完整系统直接相比，差异里混着太多变量，归不到 DeliQueue 头上。

对 `system_server` 做平台开发时，Android 17 还提供 `mq` 轨迹事件（track event）分类，可在 Perfetto 配置中启用 MessageQueue 跟踪。分析普通应用时，仍应优先使用稳定的 Looper、调度、锁竞争和帧时间线数据，不要依赖隐藏实现字段。

### 版本与实现边界

| 版本 | MessageQueue 相关变化 |
| --- | --- |
| Android 1.0（API 1） | `MessageQueue`、`Looper` 与 `IdleHandler` 已存在 |
| Android 4.1（API 16） | `Choreographer` 使用同步屏障与异步消息组织渲染调度 |
| Android 15（API 35） | 旧版主线仍是单链表加单一监视器锁 |
| Android 16（API 36） | 公开源码出现组合版、并发版和旧版多种实现，处于优先为系统进程逐步启用的阶段 |
| Android 17（API 37） | DeliQueue 面向 `targetSdkVersion >= 37` 的应用默认启用；当前源码锚点为 `CombinedDeliMessageQueue`、`MessageStack`、`MessageHeap` 与扩展后的 `Message` |

Android 16 的并发实现适合用来理解演进脉络，源码细节仍以当前版本为准。`MessageStack` 本身就是 Treiber 栈，“用 MessageStack 替换 Treiber 栈”这种描述把两者当成了不同的东西；实际的变化是并发原型最终采用共享 Treiber 栈、Looper 私有双堆、墓碑删除，以及完整的休眠和退出协调。

### 常见误区

#### “无锁就是没有任何 `synchronized`”

核心消息路径已经不再依赖旧的全局监视器锁，不过 IdleHandler、文件描述符记录和旧版路径仍有各自的锁。

#### “CAS 一定比锁快”

竞争较少且临界区很短时，锁可能已经足够快；高竞争下 CAS 也会不断重试。DeliQueue 的收益来自重新设计 MessageQueue 的整体结构，靠把每个 `synchronized` 换成原子变量复现不出来。

#### “MessageStack 解决了所有 ABA 问题”

准确地说，`MessageStack` 就是 Treiber 栈。规避节点复用引发的 ABA 问题，靠的是禁止 DeliQueue 中的 `Message` 对象池复用、保留墓碑节点的生命周期，并限定只有 Looper 修改实际结构。

#### “新队列给渲染消息增加了更高业务优先级”

没有。同步屏障与异步消息语义沿用既有模型；DeliQueue 改的是并发容器和协调算法，应用任务优先级系统原样未动。

#### “主线程处于休眠状态就是队列锁竞争”

空闲 Looper 本来就会正常阻塞在原生轮询中。要确认旧版监视器锁竞争，应结合竞争事件（如 `android_monitor_contention`）、持锁线程和 MessageQueue 调用点；未采集到相应事件时，仅凭休眠状态还下不了判断。

### 结论

读这套 MessageQueue 实现，我们抓住两件事。

第一，DeliQueue 优化的是入队和出队：生产者通过 CAS 把消息提交到 `MessageStack`，Looper 再把消息整理进自己独占的同步/异步最小堆；移除操作先做逻辑删除，再由 Looper 清理结构。同步屏障、异步消息、IdleHandler 和原生轮询的对外语义都没有改变。

第二，官方所说的无锁，指核心消息并发路径不再依赖旧的单一全局监视器锁；类里其余的锁还在，业务回调也不会因此自动变快。迁移时我们检查反射和测试框架；性能分析时，把队列等待与 `dispatchMessage()` 之后的业务执行分开，再用同版本兼容开关和 Perfetto 数据完成 A/B。

## 锁竞争的识别与治理

队列结构能降低生产者之间的竞争，消息处理过程中的业务锁却不会因此消失。排查主线程卡顿或一次慢 Binder 调用时，锁持有者、等待者和调度状态要在同一时间窗口内还原成一条链。

线程状态显示为 Waiting 或 Sleeping，只说明它当时没有在 CPU 上执行；这个状态本身还指认不出锁竞争。它可能在等 Java 监视器锁、原生互斥锁（native mutex）、条件变量（condvar）、Binder 回复、I/O 或定时器，也可能只是 Looper 正常阻塞在 `epoll_wait()`，等待新事件。

诊断锁问题时，我们先回答四个问题，把“哪种锁更快”的猜测放到最后：

1. **谁在等**：主线程、RenderThread、Binder 工作线程，还是普通后台线程？
2. **等什么**：Java 监视器锁、原生同步原语、Binder 回复，还是正常事件？
3. **谁能让它继续**：实际持锁线程或服务端线程是谁？
4. **这个线程为什么没有及时推进**：正在运行、排队等待 CPU、阻塞在另一把锁，还是执行 I/O？

这四个答案拼起来，才是一条可修复的等待链。

### 1. 先把几类“等”分开

在 Android 性能轨迹里，下面五类等待的外形最接近，也最容易混淆；把它们分开，是读轨迹的第一步。

| 类型 | 常见入口 | 主要实现 | 首要证据 |
| --- | --- | --- | --- |
| Java 监视器锁 | `synchronized`、`wait()` 返回前重新获取锁 | ART Monitor / LockWord | `android_monitor_contention`、等待者与持锁者的方法 |
| Java 并发包 | `ReentrantLock`、`Condition`、`LockSupport.park()` | 抽象队列同步器（AQS）、线程挂起/唤醒、原生等待 | Java 调用栈、线程状态、相关业务埋点 |
| 原生锁 | `pthread_mutex`、`std::mutex`、条件变量 | bionic + futex | 问题时间窗口内的 `thread_state`、等待现场调用栈、锁埋点 |
| Binder IPC | 同步 AIDL、服务端线程池 | libbinder + Binder 驱动 | Binder 事务/回复、调用端/服务端线程状态 |
| Looper 等待 | `MessageQueue.next()` | Java 队列 + 原生 Looper + epoll | 是否有到期消息、`nativePollOnce()`、MessageQueue 锁竞争 |

它们都可能在内核线程状态里表现为睡眠，但优化方式完全不同。

- Java 监视器锁的获取竞争，要找到持有同一对象锁的线程；`Object.wait()` 已释放锁的条件等待段则要先查通知条件，这一段从通知条件查起，不宜整段归到某个持锁者头上。
- `ReentrantLock` 不属于 ART Monitor，别指望 `android_monitor_contention` 自动给出持锁者，持锁者要从 Java 调用栈和业务埋点里找。
- 原生 `futex_wait` 只说明线程走进了 futex 的内核等待路径，对应互斥锁还是启用了优先级继承，要回到锁的初始化代码确认。
- 同步 Binder 调用的调用端等待服务端回复；服务端内部可能又阻塞在 Java 或原生锁上。
- 空闲 Looper 睡在原生轮询中属于正常行为，无需消除。

### 2. ART Monitor 怎样实现 `synchronized`

要读懂 `android_monitor_contention` 里的等待者和持锁者，我们先要知道 ART 把锁状态放在哪。Java 字节码使用 `monitorenter` 和 `monitorexit` 表达 `synchronized`。ART 在对象头的 32 位 LockWord（锁状态字）中记录轻量锁状态，必要时再关联完整的 `Monitor` 对象。

`art/runtime/lock_word.h` 在 `android-17.0.0_r1` 中定义了这些状态：

```cpp
enum LockState {
  kUnlocked,
  kThinLocked,
  kFatLocked,
  kHashCode,
  kForwardingAddress,
};
```

这些枚举说明 LockWord 还要容纳对象身份哈希值和垃圾回收所用的转发地址。分析 `synchronized` 时，对象头里装的是什么要看状态：有的状态是持锁线程 ID 和重入计数，有的状态是哈希值或转发地址。

#### 2.1 无竞争路径：轻量锁

对象未加锁时，ART 可以把当前线程用于 Monitor 的线程 ID 和重入计数编码进 LockWord。线程通过原子更新取得轻量锁（thin lock）；同一线程再次进入同一把锁时，只增加重入计数。

轻量锁的优势是，不必为每个使用过 `synchronized` 的对象都分配完整 Monitor。没有竞争时，这条路径很短，不会让线程休眠，也不会触发内核调度切换。

“无竞争的 `synchronized` 开销较小”这句话有前提：对象可能已经膨胀为重量级 Monitor，可能带身份哈希值，也可能发生重入和其他运行时状态变化；碰到这些情况，“一次 CAS 交换就搞定”就只是理想情况。性能结论要结合实际对象和竞争形态。

#### 2.2 竞争、`wait()` 与身份哈希：Monitor 膨胀

`art/runtime/monitor.cc` 的源码注释列出需要完整 Monitor 的三类典型情况：

- 出现真实竞争。
- 在对象上调用 `wait()`。
- 一个需要加锁的对象同时带有身份哈希值。

竞争线程遇到已被其他线程持有的轻量锁时，ART 会与持锁线程协调，并尝试把锁膨胀为重量级 Monitor。重量级 Monitor 会记录完整的持锁者、等待者、条件等待和诊断信息。

`Object.wait()` 的语义比“睡一会”复杂：

1. 调用线程必须已经持有该对象的监视器锁。
2. `wait()` 把线程放入等待集合，并释放监视器锁。
3. `notify()` / `notifyAll()`、中断或超时使它具备继续条件。
4. `wait()` 返回前还必须重新取得同一个监视器锁。

所以被唤醒之后还有一道门槛：线程可能从“等通知”转成“等重新拿锁”。

#### 2.3 `kLongWaitMs` 的日志阈值含义

当前源码定义：

```cpp
static constexpr uint64_t kDebugThresholdFudgeFactor =
        kIsDebugBuild ? 10 : 1;
static constexpr uint64_t kLongWaitMs =
        100 * kDebugThresholdFudgeFactor;
```

也就是 release 构建为 100ms，debug 构建为 1000ms。这个常量只服务于 ART 的长时间竞争告警；日志是否记录，还受采样和持锁者方法能否解析等条件影响。

所以读它的时候，别把它当成别的门槛：小于 100ms 的锁竞争，Perfetto 照样能记录；日志里没有长等待记录，锁问题仍可能存在；严重与否要拿业务的时间预算来衡量。一帧在 60Hz 下只有约 16.7ms，几毫秒的主线程锁等待已经可能造成掉帧，远不到这个量级。

### 3. Futex：用户态快路径与内核慢路径

再看原生锁这一类。futex（fast userspace mutex）让用户态原子状态与内核等待队列协作，是各种 C++ 锁共用的一种基础机制。没有竞争时通常只操作用户态内存；需要让线程休眠或唤醒时，才进入内核。

普通互斥锁（mutex）的典型流程如下：

```text
尝试用户态原子加锁
  ├─ 成功：直接进入临界区
  └─ 失败：标记存在竞争，通过 futex 进入内核等待

解锁
  ├─ 没有 waiter：用户态完成
  └─ 存在 waiter：通过 futex 唤醒等待线程
```

`bionic/libc/bionic/pthread_mutex.cpp` 中未启用优先级继承（Priority Inheritance，PI）的互斥锁，在发生竞争时调用 `__futex_wait_ex()`，释放有等待者的锁时调用 `__futex_wake_ex()`。没有竞争时，不需要每次都进入内核。

所以我们在等待现场的调用栈或系统调用记录里看到 `futex_*` 时，还要继续确认同步对象：

- 它可能来自 `pthread_mutex`；
- 可能来自条件变量；
- 可能来自 ART 或其他运行时内部同步；
- 可能是 Java 并发包最终触发的线程挂起（park）；
- 它只说明线程在某个 futex 等待点休眠；锁对象是谁、持锁者是谁，要靠函数名以外的信息来定。

我们要定位原生锁，通常还得拿原生调用栈、业务锁埋点和同进程线程状态，或者在可复现环境中为该锁增加 Trace 区段。

### 4. 优先级反转与 PI-futex

前半篇讲旧队列时已经见过优先级反转的例子，这里把它放到内核层面看。经典链条是：

```text
低优先级线程 L：持有锁
中优先级线程 M：持续占用 CPU
高优先级线程 H：等待 L 的锁

结果：H 的进度被 M 间接拖慢
```

即使 L 的临界区只执行 1ms，如果 L 长时间得不到 CPU，H 实际经历的等待时间也可能远大于 1ms。

#### 4.1 优先级继承的作用

ACK `android17-6.18-2026-06_r6` 的实时互斥锁（rt-mutex）文档把优先级继承的完整行为写得很清楚：

- 高优先级等待者阻塞在 rt-mutex 上时，低优先级持锁者临时继承更高优先级；
- 持锁者释放锁后撤销这次提升；
- 持锁者又阻塞在另一把 rt-mutex 上时，优先级提升可以沿依赖链传播；
- 等待者按优先级组织，同优先级按 FIFO 排队。

PI 缩短的是“高优先级线程被低优先级持锁者挡住，而持锁者又得不到 CPU”的时间；持锁者在临界区内执行的 I/O、长计算或同步 Binder 调用，PI 管不到。

#### 4.2 bionic 怎样选择 PI 互斥锁

bionic 通过下面的属性显式启用优先级继承：

```c
pthread_mutexattr_setprotocol(&attr, PTHREAD_PRIO_INHERIT);
pthread_mutex_init(&mutex, &attr);
```

只有互斥锁属性显式选择 `PTHREAD_PRIO_INHERIT`，bionic 才会调用 `__futex_pi_lock_ex()` / `__futex_pi_unlock()`，由内核 PI-futex 和 rt-mutex 提升持锁者优先级。普通互斥锁仍走普通 futex 路径。

所以排查时，内核支持 PI-futex 只说明具备这项能力；一把锁是否启用了 PI，要看它的初始化属性；线程停在 `futex_wait`，也只能说明它在等 futex，PI 路径同样要从属性上确认。

PI 解决的是调度这一段，锁设计本身的问题——临界区过大、锁顺序混乱、持锁执行 I/O——仍要从设计上修复。

### 5. Binder 等待与 Java 锁等待是两条不同路径

下面的驱动、线程池和事务查询针对跨进程 kernel Binder。`BpBinder::transact()` 会区分代理类型：kernel Binder 交给 `IPCThreadState`，RPC Binder 交给 `RpcSession`。分析前先确认实际传输路径，驱动等待队列与事务优先级的解释不直接套用到 Binder RPC。[来源: https://juejin.cn/post/7703412433470046246；已验证: frameworks/native/libs/binder/BpBinder.cpp，BpBinder::transact() @ android-17.0.0_r1]

同步 kernel Binder 调用跨越调用端（client）、Binder 驱动和服务端（server）：

```text
Client thread
  └─ binder transaction
      └─ Binder driver 选择/唤醒 server thread
          └─ Server Binder thread 执行服务代码
              └─ binder reply
                  └─ Client 继续执行
```

调用端等待回复时，并没有持有一把所谓的“Binder Java 监视器锁”。驱动使用自己的锁和等待队列管理事务、线程与工作项；服务端业务代码则可能再次遇到 Java 监视器锁或原生互斥锁。

一次同步 Binder 延迟可以拆成：

```text
总墙上时间
= client 入驱动与排队
+ server thread 获得运行机会
+ server 业务执行
+ server 内部锁 / I/O / 嵌套 Binder 等待
+ reply 返回与 client 再次被调度
```

只看到调用端休眠在 Binder 相关内核函数上，还分不出哪一项耗时占主导。

#### 5.1 Binder 有自己的优先级传播

`drivers/android/binder.c` 在当前 ACK tag 中包含：

- `binder_select_thread_ilocked()`：为进程中的工作选择等待线程；
- `binder_wakeup_thread_ilocked()`：唤醒具体线程，或通知进程需要增加线程；
- `binder_transaction_priority()`：根据事务和 Binder 节点的限制，设置服务端处理线程的优先级。

这是 Binder 自身的事务调度机制，与 `PTHREAD_PRIO_INHERIT` 是两回事，也不会自动提升“服务端线程正在等待的某个 Java 监视器锁持有者”。Binder 工作线程进入服务代码后又阻塞在业务锁上时，我们仍要沿 Java 或原生锁的持有关系继续排查。

#### 5.2 Binder 线程数的准确数法

`ProcessState.cpp` 里定义：

```cpp
#define DEFAULT_MAX_BINDER_THREADS 15
```

初始化 Binder 驱动时，libbinder 通过 `BINDER_SET_MAX_THREADS` 把这个默认最大值设为 15。与此同时，`startThreadPool()` 会调用 `spawnPooledThread(true)`，主动启动一条主线程池线程（main pooled thread）。

所以数 Binder 线程时要这样算：

- 15 是 libbinder 传给驱动的默认“可按需请求启动的线程”上限；
- 主动启动的主线程池线程要单独计入线程总数；
- 业务线程也可以进入 Binder 调用上下文；
- 服务可以在启动线程池前通过 API 配置不同上限。

所以，把 Binder 线程池概括成“固定 15 条”或“固定 16 条”都会误导性能分析。线程数只是容量的一部分；一个工作线程长时间持锁或执行缓慢 I/O，仍可能让其他事务排队。

#### 5.3 `oneway` 的提交、串行与容量边界

跨进程 kernel Binder 的 `oneway` 让调用方不等待业务回复，提交本身仍有成本。`IPCThreadState::transact()` 在 `TF_ONE_WAY` 分支中也会调用 `waitForResponse(nullptr, nullptr)`；正常提交后，收到 `BR_TRANSACTION_COMPLETE` 就结束提交等待。收到这个通知，提交等待结束；服务方法此时可能还没执行完，调用方也照样可能等待。[来源: https://juejin.cn/post/7703412433470046246；已验证: frameworks/native/libs/binder/IPCThreadState.cpp，transact()/waitForResponse() @ android-17.0.0_r1]

提交成功之后，服务端进程也可能在处理前死亡或被冻结，调用方未必会收到这笔业务调用失败的通知，最终执行因此没有保证。所以“提交完成”和“业务完成确认”是两回事。[已验证: https://source.android.com/docs/core/architecture/ipc/binder-threading，Identify a synchronous or asynchronous function 的 Note]

服务端还有单节点串行约束。在 ACK `android17-6.18-2026-06_r6` 中，`binder_proc_transaction()` 发现目标节点已有异步事务时，会把后续事务放入该节点的 `async_todo`；当前事务的 buffer 释放时，`binder_free_buf()` 才推进下一项。因此，同一个 Binder node 的多个 `oneway` 事务只能排队执行，加线程池线程也改变不了这一点；不同 node 仍可由不同线程并行处理。[已验证: kernel/common/drivers/android/binder.c，binder_proc_transaction()/binder_free_buf() @ android17-6.18-2026-06_r6；https://source.android.com/docs/core/architecture/ipc/binder-threading，Serialization of asynchronous transactions]

异步队列也受目标进程的 buffer 额度约束：`binder_alloc_new_buf_locked()` 会检查 `free_async_space`，不足时用 `ERR_PTR(-ENOSPC)` 返回分配错误，不会无限接收事务。排查高频回调积压时，既要看服务端处理速度，也要检查提交失败与异步资源压力。合并事件或仅保留最新值前，要先确认业务允许丢弃中间状态。[来源: https://juejin.cn/post/7703412433470046246；已验证: kernel/common/drivers/android/binder_alloc.c，binder_alloc_new_buf_locked() @ android17-6.18-2026-06_r6]

### 6. `system_server` 的 Binder 等待与服务端锁

应用主线程调用 AMS、WMS 或 PMS 后长时间等待回复，常见根因位于服务端，而非 Binder 驱动本身：

- Binder 工作线程等待 `system_server` 的全局对象锁；
- 持锁线程在锁内执行长计算或磁盘 I/O；
- 持锁线程在锁内发起另一个同步 Binder 调用；
- 多把系统锁形成长等待链；
- Binder 工作线程接近饱和，新事务迟迟没有线程处理。

分析时，我们从调用端事务跟到服务端回复，再看服务端线程的状态；如果它在等锁，就继续找持锁线程。“Binder 调用耗时”只是起点，停在这里就断了线索。

<!-- gracker-diagram: ch01-08-binder-lock-wait-chain -->
![从同步 Binder 等待继续追到服务端锁](../../assets/diagrams/ch01/ch01-08-binder-lock-wait-chain.png)

图：这是服务端已经收到请求、随后等待业务锁的一种现场。沿 Binder 事务找到服务端线程，再沿锁找到持有者，区分持锁者未获 CPU、做长计算或等待下游资源。

#### 6.1 AMS 的 `mGlobalLock` 与 `mProcLock`

`ActivityManagerService.java` 当前源码明确给出：

```java
final ActivityManagerGlobalLock mGlobalLock = ActivityManagerService.this;

private static final boolean ENABLE_PROC_LOCK = true;

final ActivityManagerGlobalLock mProcLock = ENABLE_PROC_LOCK
        ? new ActivityManagerProcLock() : mGlobalLock;
```

源码注释规定了锁的获取顺序：先 `mGlobalLock` 后 `mProcLock`，只允许这个方向；在只持有 `mProcLock` 时反向获取 `mGlobalLock`，可能形成死锁。

`@CompositeRWLock({"mService", "mProcLock"})` 表达的是供静态分析和代码审查使用的组合锁契约，不会在运行时创建新的读写锁对象：相关状态的读取可由两把锁中的任意一把保护，写入通常要求同时持有两把锁。方法后缀也能提示调用者需要持有哪些锁：

- `LOSP`：通常表示持有列出的任意一把锁；
- `LSP`：通常表示同时持有服务全局锁和进程锁。

例如 `OomAdjuster`：

```java
@GuardedBy("mServiceLock")
void updateOomAdjLocked(@OomAdjReason int oomAdjReason) {
    synchronized (mProcLock) {
        updateOomAdjLSP(oomAdjReason);
    }
}
```

这里调用者已经持有 `mServiceLock`，随后再进入 `mProcLock`，符合从全局锁到进程锁的顺序。`ProcessList.mLruProcesses` 也标注为由组合锁保护。

源码能告诉我们哪些状态由哪些锁保护、锁按什么顺序获取；至于性能提升比例和锁持有时间，要靠测量数据和具体设备的性能轨迹。没有可定位的一手基准时，“从 25ms 降到 8ms”或“吞吐提升 3 倍”这类写法都站不住。

#### 6.2 ATMS/WMS 的窗口锁与跨域通知

ATMS 与 WMS 共享窗口管理全局锁。服务职责分开后，跨服务调用仍需检查持锁范围，尤其是 AMS 与窗口侧相互调用的路径。[来源: 2026-11-06-77034107-AMS 为什么越拆越强？从 Androi.md]

在 `android-17.0.0_r1` 中，几处同名字段对应的锁对象如下：

- `ActivityTaskManagerService.mGlobalLock` 初始化为 `new WindowManagerGlobalLock()`；它的 `getGlobalLock()` 返回这个对象。[已验证: frameworks/base/services/core/java/com/android/server/wm/ActivityTaskManagerService.java @ android-17.0.0_r1]
- `WindowManagerService` 在构造时执行 `mGlobalLock = atm.getGlobalLock()`，因此它与 ATMS 持有同一把窗口管理锁。[已验证: frameworks/base/services/core/java/com/android/server/wm/WindowManagerService.java @ android-17.0.0_r1]
- AMS 的 `mGlobalLock` 是上一节的 `ActivityManagerService.this`，与上述窗口管理锁是不同对象。[已验证: frameworks/base/services/core/java/com/android/server/am/ActivityManagerService.java @ android-17.0.0_r1]

跨域通知里也能看到这条界线。`WindowProcessController.appDied(String reason)` 把 `WindowProcessListener::appDied` 包装成消息，通过 `mAtm.mH.sendMessage()` 投递；源码注释说明，这样安排是为了在调用 AM 时不持有 WM 锁。这里只说明这条进程死亡通知路径，其他跨域调用仍需逐一检查。[已验证: frameworks/base/services/core/java/com/android/server/wm/WindowProcessController.java，appDied(String reason) @ android-17.0.0_r1]

排查慢事务时，先沿 Binder 事务找到服务端线程，再把第 8 节锁竞争查询中的 `lock_name`、等待者方法和持锁者方法对回源码的同步对象。AMS 与窗口侧的字段都叫 `mGlobalLock`，名字相同，对象却是两把；等待者和持锁者分别位于 ATMS、WMS，也可能是同一条等待链的两段，仍要按锁对象来确认。确认锁对象后，再检查持锁者的调度状态和嵌套调用范围。[已验证: 上述 AMS/ATMS/WMS 锁初始化位置 @ android-17.0.0_r1；本文第 8 节 Perfetto 查询]

### 7. 把 DeliQueue 放回等待链中

前半篇已经讲清 DeliQueue 的旧锁、新栈与双堆实现，这里只提炼诊断意义。如果 Android 17 / target API 37 上的测量表明生产者入队争锁明显下降、消息仍然迟到，我们就继续查 Looper 前序任务、执行线程调度、业务锁、Binder 与 I/O；反过来，在旧实现或兼容开关未启用时，MessageQueue 自身的 monitor contention 仍可能是等待链中的关键节点。

DeliQueue 因此只解决了队列这一段的锁，证明不了“无锁一定更快”；Google 公布的 15% 锁竞争时间下降只描述其内部样本，CAS 重试、缓存行争用、内存分配和延迟清理仍要在目标负载中测量。

### 8. Perfetto：先找证据，再解释原因

前面几节讲的是机制，这一节回到轨迹：三类等待各有一组查询，我们先用 SQL 找到现场，再回到源码解释原因。

#### 8.1 Java 监视器锁

当前 Perfetto 标准库（stdlib）的模块名是 `android.monitor_contention`，查询表名是 `android_monitor_contention`。下面的 SQL 列出 `system_server` 中耗时最长的 30 次 Java 监视器锁竞争：

```sql
INCLUDE PERFETTO MODULE android.monitor_contention;

SELECT
  id AS contention_id,
  ts,
  blocked_utid,
  blocking_utid,
  process_name,
  blocked_thread_name AS waiter,
  blocking_thread_name AS owner,
  short_blocked_method AS waiter_method,
  short_blocking_method AS owner_method,
  blocked_src AS waiter_source,
  blocking_src AS owner_source,
  is_blocked_thread_main,
  lock_name,
  dur / 1e6 AS wait_ms
FROM android_monitor_contention
WHERE process_name = 'system_server'
ORDER BY dur DESC
LIMIT 30;
```

查询保留了竞争区段的 `contention_id`、起点 `ts` 和双方 `utid`，便于按时间区间回查线程状态。`android_monitor_contention_chain` 还能表达多段锁竞争之间的依赖关系；检查持锁者时，可用 `blocking_utid` 关联 `thread_state.utid`，查看与竞争区间相交的状态。不过这只是该线程在等待窗口内的状态，整段窗口里它未必一直持有同一把锁。`wait_ms` 是等待者经历的墙上时间，持锁者完整的临界区时长要另外算；多名等待者的重叠区间也不能直接相加当作持锁时间。

要分析持锁期间的状态，可继续查 `android_monitor_contention_chain_thread_state` 或聚合视图 `android_monitor_contention_chain_thread_state_by_txn`。标准库只对首个等待者构造这组状态数据，并按同组等待者最早取得锁的时刻截短区间，避免把锁已交给其他等待者之后的时间继续归给原持锁者；因此它们不覆盖每一条竞争记录。[已验证: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/monitor_contention.sql，_first_blocked_contention 与线程状态表说明 @ android-17.0.0_r1]

`lock_name` 来自竞争区段前后的 `*_lock_acquire` / `*_lock_held` 埋点，只有名称匹配时才被提取，否则为 `NULL`。它只是一个埋点标签，和 Java 对象之间没有一一对应关系；对回 AMS 或窗口锁时，还要核对双方方法与源码中的锁对象。[已验证: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/monitor_contention.sql，android_monitor_contention 定义及 contention_lock_names @ android-17.0.0_r1]

用这张表时记住两点：

- 表里没有记录，未必代表设备上没有竞争；性能轨迹配置、运行时采样和符号解析都会影响数据完整性；
- 这张表针对 ART Java Monitor，不覆盖所有 `ReentrantLock` 和原生互斥锁。

#### 8.2 原生 futex 等待

普通 futex 等待通常表现为可中断睡眠 `S`，单靠 `thread_state.blocked_function` 的函数名筛选识别不全。Perfetto 从 `sched_blocked_reason` 事件解析这个字段；在 ACK `android17-6.18-2026-06_r6` 中，调度器只对含 `TASK_UNINTERRUPTIBLE` 的睡眠状态发出该事件，普通 futex 等待却设置为 `TASK_INTERRUPTIBLE | TASK_FREEZABLE`。因此，筛选 `blocked_function GLOB '*futex*'` 会漏掉这类等待，即使已经启用 `sched_blocked_reason` 采集也一样。[已验证: kernel/common/kernel/sched/core.c，try_to_wake_up()；kernel/common/kernel/futex/waitwake.c，futex_wait_setup() @ android17-6.18-2026-06_r6；external/perfetto/src/trace_processor/importers/ftrace/ftrace_parser.cc，ParseSchedBlockedReason() @ android-17.0.0_r1]

没有锁埋点时，先从 `thread_state` 的 `S` 状态保留候选。下面的查询列出最长的 50 个已结束睡眠区间；用于具体问题时，应在 `WHERE` 中再限定进程、线程和问题发生的时间窗口：

```sql
SELECT
  ts.id AS state_id,
  p.name AS process_name,
  t.name AS thread_name,
  t.utid,
  ts.ts,
  ts.dur / 1e6 AS sleep_ms,
  ts.state,
  ts.blocked_function
FROM thread_state ts
JOIN thread t ON t.utid = ts.utid
LEFT JOIN process p ON p.upid = t.upid
WHERE ts.state = 'S' AND ts.dur > 0
ORDER BY ts.dur DESC
LIMIT 50;
```

结果里也会混进正常的 Looper、Binder 和条件等待，所以它只是候选集，还算不上 futex 统计。接下来用 `utid` 与时间区间对齐等待现场的 Java/原生调用栈、系统调用记录或锁埋点，再确认同步对象和能让它继续的线程。`blocked_function` 为 `NULL`，或者函数名筛选没有结果，futex 等待照样可能存在；反过来，只有 `S` 状态或 `futex_wait` 函数名，离 Java 锁竞争的结论还差一步。

#### 8.3 Binder 调用端与服务端

Perfetto 的 `android.binder` 模块可以把事务与回复关联到调用端和服务端。下面的 SQL 按调用端总耗时列出最长的 30 笔同步 Binder 事务：

```sql
INCLUDE PERFETTO MODULE android.binder;

SELECT
  binder_txn_id,
  client_ts,
  client_utid,
  server_ts,
  server_utid,
  client_process,
  client_thread,
  server_process,
  server_thread,
  interface,
  method_name,
  is_sync,
  client_dur / 1e6 AS client_ms,
  server_dur / 1e6 AS server_ms
FROM android_binder_txns
WHERE is_sync
ORDER BY client_dur DESC
LIMIT 30;
```

`interface` 与 `method_name` 依赖相应的 AIDL 埋点，可能为 `NULL`，不影响已经关联起来的事务与回复。此时用 `binder_txn_id`、双方时间点和 `utid` 回到原始区段与线程状态，不要把“没有方法名”当成“没有事务”。[已验证: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/binder.sql，android_binder_txns 字段定义 @ android-17.0.0_r1]

找到慢事务后，可以再按 `binder_txn_id` 查询 `android_sync_binder_thread_state_by_txn` 或 `android_sync_binder_blocked_functions_by_txn`，分解调用端与服务端的线程状态。若服务端处理区间叠加 Java 监视器锁竞争，就继续查询 `android_monitor_contention` 给出的持锁者。

“调用端时间长、服务端时间短”可能意味着事务排队、线程调度或回复返回延迟；“服务端时间长”则要拆开看，服务端可能大部分时间都在等待锁、I/O 或嵌套 Binder 调用，剩下的才是 CPU 计算。

上述查询的 `WHERE is_sync` 只覆盖同步事务。排查 `oneway` 时，把筛选改为 `WHERE NOT is_sync`；若要找发送到接收间隔较长的候选，再把排序改为 `ORDER BY server_ts - client_ts DESC`，沿事务 flow 核对两端。这个间隔包含事务送达与调度等开销，和纯排队时间、调用方阻塞时间是两回事。[已验证: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/binder.sql，_binder_async_txn_raw/_binder_async_txn/android_binder_txns @ android-17.0.0_r1]

异步行中的 `client_dur` 与 `server_dur` 分别来自 `binder transaction async` 和 `binder async rcv` 区段，含义和同步事务里的同名字段不同。服务方法执行范围要结合 `aidl_ts`、`aidl_dur` 或业务埋点确认；方法埋点可能缺失，接收标记的时长也只到接收为止，业务处理时长要从别处确认。[已验证: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/binder.sql，_async_binder_reply/_binder_async_txn 与 aidl_ts/aidl_dur 字段 @ android-17.0.0_r1]

### 9. 三个常见现场怎样推理

把上面的查询串起来，就是三种常见现场的推理步骤。

#### 现场一：主线程出现 `monitor contention with ...`

1. 在 `android_monitor_contention` 中找到等待者方法、持锁线程和持锁者方法；
2. 查看持锁者在等待区间内的 `thread_state`；
3. 如果持锁者处于 Runnable 状态却长时间没有运行，检查 CPU 压力与优先级反转；
4. 如果持锁者又等待另一把锁或 Binder，继续沿依赖链排查；
5. 回源码确认临界区，检查能否移出 I/O、IPC 或长计算。

#### 现场二：主线程睡在同步 Binder 调用

1. 用 `android_binder_txns` 找到服务端进程、线程和方法；
2. 比较调用端与服务端区间，确认时间主要花在哪一端；
3. 服务端工作线程若等待 Java Monitor，用竞争表找持锁者；
4. 服务端工作线程若停在原生 futex，结合原生调用栈找具体同步对象；
5. 多个事务都在排队时，检查工作线程是否饱和，以及某个长事务是否占用线程过久。

#### 现场三：线程停在 `futex_wait`

1. 先确认 Java 调用栈来自 ART Monitor、AQS/线程挂起，还是 JNI/原生代码；
2. 检查是否有对应的 `android_monitor_contention` 事件；
3. 没查到 Java Monitor 记录时，先检查采集配置与调用栈：AQS/`park()`、原生锁或条件等待都可能表现为 futex 等待，未被采集到的 ART 竞争同样可能存在；
4. 找到锁的初始化代码，确认它是不是 PI 互斥锁，函数名在这里说了不算；
5. 如果这是正常的条件变量等待，就继续查“为什么条件迟迟没有满足”，无需优化 futex 本身。

### 10. 锁优化的工程顺序

找到推不动的节点之后才轮到改代码。我们的顺序是先缩短临界区，再减少共享状态、明确锁顺序，最后才比较锁类型和线程数。

#### 10.1 先缩短临界区

最常见的有效改动，是把不需要维持共享状态一致性的工作移出锁：

- 日志格式化和大对象构建；
- 磁盘、网络和数据库 I/O；
- Binder 调用，包括不等待业务回复的 `oneway`；
- 可以先在锁内复制输入、锁外计算、再在锁内提交结果的长计算；
- 不需要共享状态保护的回调。

官方 Binder 线程指南建议 `oneway` 调用同样避免持锁，防止接口改为同步后引入等待和死锁。同步嵌套事务还可能沿调用链回到原线程；即使进程只有一个 Binder 工作线程，也要防止重入调用修改正在遍历的共享状态。[已验证: https://source.android.com/docs/core/architecture/ipc/binder-threading，Asynchronous calls and deadlocks / Single binder thread and deadlocks]

把代码移出锁前，要重新确认临界区保护的不变量，也就是共享状态始终必须满足的约束。盲目缩小范围可能引入竞态（check-then-act race）：在“先检查”和“后操作”之间，共享状态已被其他线程改变。性能改善要以正确性为前提。

#### 10.2 再减少共享状态

- 把状态封闭在单个线程里，或改用消息传递，代替共享可变对象；
- 把一把全局锁拆成按对象、按分片（shard）或按子系统的锁；
- 读多写少时考虑不可变快照、写时复制（copy-on-write）或读写分离；
- 高频计数器考虑分片，减少多个 CPU 写入同一缓存行。

拆锁会引入锁顺序和跨锁一致性问题。应先写清哪些字段共同构成一个必须原子维护的不变量，再决定能否拆分。

#### 10.3 明确锁顺序

跨多把锁时，项目应定义全局顺序，并在代码审查中阻止反向获取。AMS 对 `mGlobalLock` → `mProcLock` 的注释就是这种契约。

超时只兜住单次等待的时长，对潜在死锁起不到修复作用；`tryLock()` 获取失败后的状态恢复同样需要正确设计。

#### 10.4 最终才比较锁类型或无锁结构

选择 `synchronized`、`ReentrantLock`、读写锁或无锁结构，应由需求决定：

- 是否需要可中断的锁获取或超时；
- 是否需要多个条件队列（`Condition`）；
- 是否接受公平锁按等待顺序分配锁带来的吞吐成本；
- 读写比例和临界区大小；
- 竞争线程数、优先级和 CPU 核心布局；
- 失败重试与内存回收成本是否可控。

微基准要覆盖真实的竞争形态：只测单线程的获取/释放，预测不了主线程与多个后台生产者同时竞争时，高百分位请求的尾延迟会有多长。

#### 10.5 调整 Binder 线程数的适用条件

增加工作线程可能缓解排队，也可能让更多线程同时争用同一把全局锁，增加内存和调度压力。应先找最长事务、持锁 I/O、嵌套同步 IPC 和锁依赖链，再判断线程池容量是否不足。

### 版本与实现边界

| 版本 | 可确认的同步相关变化 | 阅读方式 |
| --- | --- | --- |
| Android 5.0（API 21） | 应用运行时切换到 ART，Java Monitor 分析以 ART `monitor.cc` / `lock_word.h` 为准 | 不沿用 Dalvik 时代实现细节解释当前系统 |
| Android 9（API 28） | bionic 已提供 `PTHREAD_PRIO_INHERIT` 互斥锁属性接口 | 只说明这项能力可用；具体锁是否启用仍要看初始化 |
| Android 17（API 37） | 当前 bionic 的 PI 互斥锁走 PI-futex；当前 ACK 为 `android17-6.18-2026-06_r6`；DeliQueue 对目标 SDK 37 及以上应用默认启用 | 平台、bionic 与内核源码按本知识库的统一锚点核对 |

Binder 默认线程配置在历史上容易被误传。按当前源码基线，`DEFAULT_MAX_BINDER_THREADS` 为 15，`startThreadPool()` 还会另行启动主线程池线程；它是默认上限，不是进程的固定线程总数。

### 常见误区

#### “Waiting / Sleeping 就是锁竞争”

Looper、条件变量、Binder、I/O 和定时器都会让线程睡眠，单看这个状态分不出原因。先找等待对象和唤醒条件。

#### “`synchronized` 一定比 `ReentrantLock` 慢”

它们的功能、运行时路径和竞争行为不同，快慢要放回实际工作负载和性能轨迹里比；单凭锁类型下不了判断。

#### “看到 `futex_wait` 就找 Java Monitor 的持锁者”

应先看 `android_monitor_contention` 和调用栈。futex 是底层等待机制，Java Monitor 只是使用它的机制之一。

#### “内核支持 PI，所以 Android 关键锁都有优先级继承”

bionic 互斥锁要用 `PTHREAD_PRIO_INHERIT` 初始化，才会启用优先级继承；Binder 的事务优先级传播又是另一套机制。

#### “Binder 调用慢就是驱动慢”

只看到 Binder 调用耗时，通常还只是定位的起点。服务端工作线程可能阻塞在业务锁、I/O、CPU 调度或嵌套 IPC 上，应先把调用端与服务端的时间线连起来。

#### “无锁一定更快”

CAS 重试、多个 CPU 核反复争用同一缓存行、GC 和算法复杂度都可能成为新成本。DeliQueue 的价值来自针对具体队列结构的重构，“无锁”两个字概括不了它。

### 结论

锁竞争分析要还原完整的等待链。Java Monitor 用 `android_monitor_contention` 查找等待者与持锁者；原生互斥锁要从 futex 候选回到原生调用栈和初始化代码。同步 Binder 用事务与回复连起调用端和服务端，`oneway` 则核对发送、接收与服务端业务区段。[已验证: external/perfetto/src/trace_processor/perfetto_sql/stdlib/android/binder.sql @ android-17.0.0_r1] MessageQueue 还要区分正常的原生轮询与旧版监视器锁竞争。

我们找到持锁者后还要继续判断它的状态：正在 CPU 上运行，处于 Runnable 状态却没有被调度，或者阻塞在另一把锁、I/O 或 Binder 上。找到整条等待链中推不动的节点，缩短临界区、拆锁、调整线程模型、启用 PI 或采用无锁结构才有明确目标。

## 参考资料

- [Android Developers：MessageQueue behavior change guidance](https://developer.android.com/about/versions/17/changes/messagequeue)
- [Android Developers：Android 17 target behavior changes](https://developer.android.com/about/versions/17/behavior-changes-17)
- [Android Developers：MessageQueue.IdleHandler](https://developer.android.com/reference/android/os/MessageQueue.IdleHandler)
- [Android Developers：TestLooperManager](https://developer.android.com/reference/android/os/TestLooperManager)
- [Android Developers Blog：Under the hood: Android 17's lock-free MessageQueue](https://android-developers.googleblog.com/2026/02/under-hood-android-17s-lock-free.html)
- [掘金：Android17 重写 MessageQueue，解决 Handler 隐性卡顿](https://juejin.cn/post/7682633827692658740)
- [AOSP：CombinedDeliMessageQueue README（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/CombinedDeliMessageQueue/README.md)
- [AOSP：CombinedDeliMessageQueue/MessageQueue.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/CombinedDeliMessageQueue/MessageQueue.java)
- [AOSP：MessageStack.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/MessageStack.java)
- [AOSP：VarHandle.java（android-17.0.0_r1，弱 CAS 语义）](https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/ojluni/src/main/java/java/lang/invoke/VarHandle.java)
- [AOSP：MessageHeap.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/MessageHeap.java)
- [AOSP：Message.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Message.java)
- [AOSP：Looper.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Looper.java)
- [AOSP：ActivityThread.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java)
- [AOSP：ZygoteProcess.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/ZygoteProcess.java)
- [AOSP：ProcessList.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ProcessList.java)
- [AOSP：PlatformCompat.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/compat/PlatformCompat.java)
- [AOSP：android_os_MessageQueue.cpp（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_os_MessageQueue.cpp)
- [AOSP：libutils Looper.cpp（android-17.0.0_r1）](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/libutils/Looper.cpp)

- [AOSP：ART monitor.cc（android-17.0.0_r1）](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/monitor.cc)
- [AOSP：ART lock_word.h（android-17.0.0_r1）](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/lock_word.h)
- [AOSP：bionic pthread_mutex.cpp（android-17.0.0_r1）](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_mutex.cpp)
- [AOSP：bionic pthread.h（API 可用性，android-17.0.0_r1）](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/include/pthread.h)
- [AOSP：libbinder ProcessState.cpp（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/ProcessState.cpp)
- [掘金：Binder 不只是 IPC：从一次跨进程调用看懂 Android 与 AAOS 的架构演进](https://juejin.cn/post/7703412433470046246)
- [AOSP：libbinder BpBinder.cpp（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/BpBinder.cpp)
- [AOSP：libbinder IPCThreadState.cpp（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/IPCThreadState.cpp)
- [AOSP 文档：Binder threading](https://source.android.com/docs/core/architecture/ipc/binder-threading)
- [ACK：Binder buffer allocator（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_alloc.c)
- [AOSP：ActivityManagerService.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java)
- [AOSP：ActivityTaskManagerService.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/ActivityTaskManagerService.java)
- [AOSP：WindowManagerService.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowManagerService.java)
- [AOSP：WindowProcessController.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/wm/WindowProcessController.java)
- [掘金：AMS 为什么越拆越强？从 Android 早期“大总管”到 AMS、ATMS、WMS 协同架构](https://juejin.cn/post/7703410754594832410)
- [AOSP：OomAdjuster.java（android-17.0.0_r1）](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/psc/OomAdjuster.java)
- [ACK：Binder driver（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder.c)
- [ACK：rt-mutex 文档（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/locking/rt-mutex.rst)
- [ACK：PI-futex 文档（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/Documentation/locking/pi-futex.rst)
- [ACK：futex PI 实现（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/futex/pi.c)
- [ACK：调度器 blocked reason 触发条件（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/sched/core.c)
- [ACK：普通 futex 等待状态（android17-6.18-2026-06_r6）](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/kernel/futex/waitwake.c)
- [AOSP：Perfetto ftrace 解析器（android-17.0.0_r1）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/importers/ftrace/ftrace_parser.cc)
- [AOSP：Perfetto monitor_contention.sql（android-17.0.0_r1）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/monitor_contention.sql)
- [AOSP：Perfetto binder.sql（android-17.0.0_r1）](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql)
- [Perfetto：`android.monitor_contention` stdlib](https://perfetto.dev/docs/analysis/stdlib-docs#androidmonitor_contention)
- [Perfetto：`android.binder` stdlib](https://perfetto.dev/docs/analysis/stdlib-docs#androidbinder)
- [Android Developers Blog：Android 17 lock-free MessageQueue](https://android-developers.googleblog.com/2026/02/under-hood-android-17s-lock-free.html)
