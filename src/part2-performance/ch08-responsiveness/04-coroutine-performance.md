---
status: finalized
title: Kotlin Coroutine、Flow 与线程调度实践
chapter: '8.4'
section: '8.4'
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-29'
last_idle_audit_at: '2026-12-29T14:43:18+08:00'
last_body_apply_at: '2026-10-08T07:16:42+08:00'
last_verified_against: kotlinx.coroutines 1.11.0 / Android 17 android-17.0.0_r1 / kernel android17-6.18-2026-06_r6
confidence: medium-high
consolidated_from:
- src/part2-performance/ch08-responsiveness/17-kotlin-flow-backpressure-performance.md
- src/part2-performance/ch08-responsiveness/19-thread-model-dispatcher-selection.md
sources:
- type: official
  path: https://kotlinlang.org/docs/coroutines-guide.html
- type: official
  path: https://developer.android.com/kotlin/coroutines
- type: official
  path: https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html
- type: official
  path: https://github.com/Kotlin/kotlinx.coroutines/tree/1.11.0/kotlinx-coroutines-core
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/lifecycle
tags:
  - coroutine
  - dispatcher
  - structured-concurrency
  - flow
  - backpressure
related_chapters:
- '1.1'
- '22.3'
- '8.1'
- '8.2'
---

# Kotlin Coroutine、Flow 与线程调度实践

协程可以在等待期间释放线程，也可能把大量细小任务集中到同一条调度路径。分析性能时，我们要区分四件事：协程何时挂起、保存后续执行状态的 continuation 是否需要 dispatch（提交给调度器）、目标线程何时拿到 CPU，以及业务代码实际运行了多久。把这些时间都算作“协程切换”，就看不清延迟出在哪一层。

> 源码基线：kotlinx.coroutines 1.11.0 的公开 API 和 JVM / Android 实现；平台 AOSP `android-17.0.0_r1`；内核 `android17-6.18-2026-06_r6`。协程库随应用独立升级，Dispatcher 的内部实现跟着协程库版本走，Android API 级别说明不了它。

## 从挂起到恢复的七个阶段

在 trace 里看到一次 suspend 函数的墙钟时间很长，我们得先把它拆成阶段，才知道延迟落在哪一层。下面七项是分析用的阶段划分，一次具体调用不一定七步都会发生。挂起调用可能立即返回；只有实际挂起时，后续执行才会交回恢复路径：

1. 业务到达可能挂起的位置；编译生成的状态机与 continuation 保留后续执行所需状态。
2. I/O、计时器、锁或其他等待条件满足，恢复方提交结果。
3. 普通恢复路径根据目标上下文和 `isDispatchNeeded` 判断是否需要投递。可取消的挂起点还要检查 Job 状态。
4. 可直接恢复时走当前调用栈或事件循环；需要 dispatch 时才将 `Runnable` 提交到目标队列。
5. 排队路径需要目标线程执行；若线程需唤醒或正等待 CPU，内核先让它进入 Running。
6. 已在运行的目标线程从队列取出任务。对可取消的恢复，即使结果已经入队，执行前仍会检查取消状态。
7. 协程继续业务代码，或以取消 / 失败结束。

直接恢复可以跳过排队阶段。走队列时，线程先取得 CPU，才能执行出队代码。worker 如果已经在运行，就无须为这个任务再唤醒一次。

<!-- gracker-diagram: ch08-04-01-resume-paths -->
![恢复路径先分直接执行与排队](../../assets/diagrams/ch08/ch08-04-01-resume-paths.png)

图：直接恢复与排队恢复有不同路径；worker 必须已在运行，才能执行出队和恢复代码。

这些阶段里，状态机由编译器生成，恢复与 dispatch 由协程库和上下文协调；第 5 项描述线程调度条件，第 6 项才是线程池或 Android Looper 上的执行。Perfetto 里的 Runnable 表示线程已经具备运行条件、正在等 CPU；continuation 还停在 Dispatcher 队列里的等待，则不会直接显示成该线程的 Runnable。业务方法消耗 CPU 的时间落在第 7 步。所以只统计 suspend 函数从开始到结束的墙钟时间，我们还是分不清慢在哪一层；要看清，就把这几段分别量出来。

<!-- gracker-diagram: ch08-04-02-queue-versus-runnable -->
![用户态排队与内核 Runnable 分开计时](../../assets/diagrams/ch08/ch08-04-02-queue-versus-runnable.png)

图：continuation 等队列不自动等于线程 Runnable；线程可能正执行其他工作，也可能尚未拿到 CPU。

## Dispatcher 选择：选执行约束，不按“前台/后台”命名

选 Dispatcher 时，我们要看的是执行约束：在哪个线程上跑、并行度多大、阻塞之后会怎样。

### 四个标准 Dispatcher


| Dispatcher | 执行模型 | 适合的工作 | 容易写错的地方 |
|---|---|---|---|
| `Dispatchers.Main` | Android 主 Looper 对应的单线程 Dispatcher | UI 状态读取与更新、很短的主线程工作 | suspend 函数仍可能阻塞；队列拥塞不会消失 |
| `Dispatchers.Default` | 共享后台调度器，面向 CPU 任务；worker 有本地队列，并可通过 work stealing 从其他队列取任务 | 排序、解析、压缩、纯计算 | 阻塞 I/O 会占住计算并行度 |
| `Dispatchers.IO` | 面向阻塞 I/O 的弹性视图，与 Default 共享线程和资源 | 阻塞文件、阻塞 socket、旧数据库或 SDK API | suspend 网络 API 往往已经自行调度；IO 不适合所有后台代码 |
| `Dispatchers.Unconfined` | 调用帧内启动，挂起后在恢复方所在线程继续 | 少数框架、测试和高级控制场景 | 没有线程约束，嵌套执行顺序也不应依赖 |

#### Main：Handler、Looper 与队列延迟

Android 上的 Main Dispatcher 由 kotlinx-coroutines-android 提供。我们先看它怎么拿到 Handler：1.11.0 的 `AndroidDispatcherFactory` 用主 Looper 创建 async Handler，API 28 起通过反射调用公开的 `Handler.createAsync()`；API 26–27 反射查找带 async 参数的构造方法，找不到时才回退到普通 Handler。`HandlerContext.dispatch()` 再调用 `handler.post(block)`。异步消息可以越过 MessageQueue 的同步屏障，但仍要等主线程当前的回调和排在前面的其他可执行消息。所以我们量一次 Main dispatch 的开销时，要把协程路径上的 Job、continuation、取消检查和上下文元素一起算进去；只拿一次普通方法调用当参照，会漏掉这些环节。

<!-- gracker-diagram: ch08-04-04-main-handler -->
![Main 从协程恢复到主 Looper](../../assets/diagrams/ch08/ch08-04-04-main-handler.png)

图：Main 使用 async Handler 时可以越过同步屏障，仍要等当前回调和前面可执行的消息。

`Dispatchers.Main.immediate` 在当前线程已经是目标 Looper 时，可以跳过一次重新投递；从其他线程进入时仍会 dispatch。直接执行会改变事件先后顺序，也可能发生同步重入，也就是当前调用尚未退出、就再次进入同一段状态逻辑。要不要用它，先看业务能否接受这两种行为；省一次 post 只是附带的好处，还够不上选择它的理由。

<!-- gracker-diagram: ch08-04-05-immediate-order -->
![Main.immediate 改变的是入口投递](../../assets/diagrams/ch08/ch08-04-05-immediate-order.png)

图：已在目标 Looper 时入口可跳过 post；嵌套执行顺序与同步重入须由状态逻辑承受。

Android 17 为 target API 37+ 的应用默认启用新的无全局队列锁 MessageQueue（兼容开关和设备实现仍须核对），减少了一类入队和队列管理竞争；但主线程仍然一次只执行一个回调，前面的长消息、其他 async message、帧回调和 Binder 返回照样造成队列延迟。

排查主线程排队时，我们分别记录投递和回调开始的时刻，再对照主线程的 trace。反射读 `MessageQueue.mMessages` 的办法在新实现里已经失效：这个字段始终为 `null`，即使队列里还有消息。依赖旧队列行为的测试也要检查：官方建议 Espresso 升到 3.7.0 或更高版本，Robolectric 升到 4.17 或更高版本，并把 `@LooperMode(LEGACY)` 迁到 `@LooperMode(PAUSED)`。


#### Default：CPU 并行度与阻塞补偿

Default 面向持续占用 CPU 的任务。当前 JVM 调度器使用共享 worker、本地队列、全局队列和 work stealing（空闲 worker 从其他队列窃取任务）；CPU 任务的有效并行度接近可用处理器数量，并保留最低并行度。这些内部实现可能随 kotlinx.coroutines 版本变化，我们写业务代码时，要把具体的 worker 数量、队列顺序和线程名当成会变的细节。

CPU 任务数量超过并行度后，新增任务排队属于预期行为。把阻塞调用放进 Default，会一直占住 worker。调度器的补偿线程只面向被正确标记为 blocking 的内部任务，普通业务代码需要自己安排，所以我们要主动把阻塞调用放到 IO 或专用的受限 Dispatcher。


#### IO：默认限制与弹性视图

`Dispatchers.IO` 默认允许并行执行的阻塞任务数，是 64 与处理器数量二者中的较大值，可以通过 `kotlinx.coroutines.io.parallelism` 调整。这个数管的是默认 IO 视图中同时执行的阻塞任务；进程里能同时存在多少协程或线程，是另一回事。

`Dispatchers.IO` 之所以容易出现更多 worker，有两层原因。一层是默认 IO 并行度较大；另一层在 1.11.0 的实现里：`DefaultScheduler.dispatch()` 默认用 `NonBlockingContext`，`Dispatchers.IO` 则通过 `UnlimitedIoScheduler` 把 `Runnable` 以 `BlockingContext` 交给同一个 `CoroutineScheduler`。`TaskContext` 只是一个 blocking / non-blocking 标记，至于 `Runnable` 是不是真的在等 I/O，调度器并不查看；同一段代码放到 Default 或 IO，在它眼里就是两种任务类型。[来源：固定版本的调度器与任务标记源码][coro-scheduler]。

<!-- gracker-diagram: ch08-04-08-io-compensation -->
![IO 的 blocking 标记与补偿条件](../../assets/diagrams/ch08/ch08-04-08-io-compensation.png)

图：`TaskContext` 表示调度器如何对待任务。要判断 worker 是否在等 I/O，还得看线程状态和调用栈。

在 1.11.0 里，任务还没开始执行，worker 数就可能增加。`CoroutineScheduler.dispatch()` 在发布 blocking 任务前先增加计数，入队后调用 `signalBlockingWork()`。它先尝试唤醒已有 worker，唤醒不成功才尝试创建。这里的 `blocking` 包括排队中和执行中的任务；正在等 I/O 的线程有多少，要结合线程状态另外判断。

等 worker 取到 blocking 任务，`tryReleaseCpu(WorkerState.BLOCKING)` 会把它切到 `BLOCKING` 状态。只有原先持有 CPU permit（执行 CPU 任务的许可）的 worker 才会归还许可并调用 `signalCpuWork()`。没有许可的 worker 也能取到 blocking 任务，这时就跳过这次通知。两条通知路径都可能走到 `tryCreateWorker()`：调度器用 `max(created - blocking, 0)` 估算可执行 CPU 任务的 worker 数，低于 `corePoolSize` 且总数未到 `maxPoolSize` 时才可能创建新 worker。

我们排查时除了数线程，还要同时看 IO 并行度、各个 `limitedParallelism` 视图、blocking 调用数量，以及 worker 是否真的处在 Sleep / I/O wait。[来源：固定版本的调度器与任务标记源码][coro-scheduler]。

`Dispatchers.IO.limitedParallelism(n)` 创建的是弹性视图：每个视图不受默认 IO 并行度上限约束，但仍共享底层线程和资源。如果同时创建并行度为 100 和 60 的两个视图，峰值阻塞并行度就可能叠加。它适合表达两个外部系统各自的并发预算，但我们要同时算清进程总并发量。

<!-- gracker-diagram: ch08-04-09-io-elastic-views -->
![默认 IO 与弹性视图共享底层资源](../../assets/diagrams/ch08/ch08-04-09-io-elastic-views.png)

图：每个 IO 视图有自己的执行上限；100 与 60 可叠加；默认 IO 的限制只约束默认视图，进程总线程或在途请求要另算。

Default 与 IO 共享底层线程：协程当前已经在 Default worker 上时，切换到 IO 后可能用的还是同一条线程。官方把这种复用描述为 best effort（尽力而为）：线程可能保持一致，也可能随时换掉，业务代码要按“随时可能换线程”来设计。

#### Unconfined：线程约束与结构化并发

Unconfined 会在调用者当前调用栈中开始执行，第一次挂起后的恢复线程则由挂起函数决定。嵌套的 Unconfined 协程靠内部事件循环避免栈溢出；执行顺序没有稳定保证，写代码时以实际调用为准。

线程约束和 Job 父子关系是两个独立维度。Unconfined 保留了结构化并发的父子关系，代价是代码究竟在哪个线程运行变得难以推断。普通 UI 和数据层代码，我们优先选线程约束明确的 Dispatcher。需要“在当前调用栈执行到首次挂起，后续仍回到指定 Dispatcher”时，可以评估 `CoroutineStart.UNDISPATCHED`。用它启动时，即使 Job 已取消，协程体也会开始执行；嵌套启动也没有 Unconfined 的事件循环来限制调用栈深度。

<!-- gracker-diagram: ch08-04-44-unconfined-undispatched -->
![Unconfined 与 UNDISPATCHED 的恢复规则](../../assets/diagrams/ch08/ch08-04-44-unconfined-undispatched.png)

图：两者都可从调用帧开始；Unconfined 的恢复线程取决于挂起函数，UNDISPATCHED 后续按目标 Dispatcher 恢复。仅改变这两项不会自动脱离 Job 树。

### suspend API 的 main-safe 契约

main-safe 的要求是：调用方从 Main 调用 suspend 函数是安全的。下面的代码将阻塞文件读取和 CPU 解码的线程选择封装在 Repository 内部，同时允许测试替换 Dispatcher：

```kotlin
class ThumbnailRepository(
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO,
    private val cpuDispatcher: CoroutineDispatcher = Dispatchers.Default,
) {
    suspend fun load(file: File): Bitmap {
        val bytes = withContext(ioDispatcher) {
            file.readBytes() // 阻塞文件 I/O
        }
        return withContext(cpuDispatcher) {
            requireNotNull(
                BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
            )
        }
    }
}
```

这样一来，调用者从 Main 调用 `load()`，文件读取和解码仍会分别在指定 Dispatcher 上执行，这就是 main-safe：API 可以安全地从主线程调用。示例假设缩略图文件大小可控，任意大小的文件应改为流式读取；注入 Dispatcher 还允许测试替换为 TestDispatcher。如果阻塞 API 支持 `Thread.interrupt()`，可以评估 `runInterruptible(ioDispatcher)`——取消普通的 `withContext(IO)`，并不会强制中断所有 Java 或 native 阻塞调用。


### limitedParallelism 的执行并行预算与线程亲和

需要给一组任务单独设并行预算时，我们会用到 `limitedParallelism`。`Dispatchers.Default.limitedParallelism(2)` 表示同一时刻最多有两个任务在这个视图中执行。并行度为 1 时，两次挂起之间的执行片段串行，并建立 happens-before 关系；但某个协程挂起后，其他协程仍可进入这个视图，跨挂起的临界区要另用 `Mutex`，在途操作数量用 `Semaphore` 等协议限制。

片段还可能落到不同 worker，固定 TID、JNI 会话或 Looper 亲和须选择相应线程设施。仅需传播一个给定的 ThreadLocal 值时，可以用 `asContextElement()`，无须新建线程。它传播的是给定的那个值，协程内对 ThreadLocal 的修改不在跟踪范围内，所以一次 `set()` 写入的新值，到下次恢复时未必还在。

<!-- gracker-diagram: ch08-04-11-limited-interleave -->
![片段串行与整个操作互斥的区别](../../assets/diagrams/ch08/ch08-04-11-limited-interleave.png)

图：同一 limitedParallelism(1) 视图中，A 挂起时 B 可以进入；跨挂起的读改写仍可产生逻辑丢更新。

## 协程切换与线程切换：用事件数量和分位量化

### 三类事件：挂起恢复、dispatch 与内核切换

量化协程的开销之前，我们先分清三类事件，它们在 trace 里的样子并不相同：

- **挂起 / 恢复**：continuation 状态发生变化，但不一定更换 Dispatcher。
- **dispatch**：把任务提交给 Dispatcher。普通恢复路径上，`isDispatchNeeded` 返回 `false` 时通常跳过 `dispatch()`，这次恢复就不计作一次投递。
- **内核上下文切换**：CPU 从一个线程切换到另一个线程，可以通过 `sched_switch` 观察。

一次协程恢复可能在当前调用栈内完成，也可能先排队，并在等待期间经历多次线程调度。一次 Linux 线程切换也可能由 GC、Binder、RenderThread 或其他进程抢占触发，和协程毫无关系。比较两类开销时，我们要在目标设备上测量，记下硬件、ART 和协程库版本、CPU 频率及队列状态。

### 不同调用形态下的 dispatch 次数

我们按调用形态，把协程层面的 dispatch 和是否强制线程迁移放在一起看：

| 调用形态 | 协程层面的 dispatch | 强制线程迁移 |
|---|---:|---:|
| 同一 Dispatcher 的 `withContext` | 入口通常无须投递；block 内挂起或退出时等待子协程，恢复另计 | 边界本身不强制迁移，挂起后仍可能换 worker |
| 已在主线程进入 `Main.immediate` | 入口可跳过 post；后续挂起另计 | 入口无需迁移，后续仍受目标 Looper 约束 |
| 从 `Dispatchers.Default` 调用 `withContext(Main)` | 进入 Main 时投递一次；调用方已挂起时，返回还要投递给 Default | block 在 Main 执行时，至少有两个执行线程参与 |
| Default 调用 `withContext(IO)` | 语义上进入和返回两个边界 | 可能为 0；共享线程只提供 best effort |
| `yield()` | 检查取消并给其他任务执行机会；可能不挂起 | 不保证迁移，也不保证其他任务已完成 |
| I/O 回调恢复 continuation | 可能直接恢复，也可能入队；完成早于挂起时也可立即返回 | 取决于 continuation、Dispatcher 和回调时机 |

表中假定任务正常启动。以 Default 调 Main 为例，主线程可能在 Default 上的调用方挂起前就做完了。1.11.0 的 `DispatchedCoroutine.getResult()` 此时直接取结果，省掉返回投递。如果调用方先挂起，返回就要按原上下文恢复；恢复执行前原 Job 已取消时，成功结果也可能被丢弃。两个线程都执行过代码，`sched_switch` 的次数还得另外数，因为抢占、GC 和其他任务也会产生内核切换。

### 目标设备上的四项指标

量化时用 release 构建，固定设备温度和电源状态。`<profileable>` 从 API 29 开始可用；API 26–28 上它还起不到开启采集的作用。我们分别记录：

| 指标 | 回答的问题 |
|---|---|
| wall time P50 / P95 / P99 | 从逻辑开始到结果可用，用户等待了多久？ |
| thread running time | 业务和运行时用了多少 CPU？ |
| Runnable time | 线程已就绪却等了多久？ |
| scheduled slices / operation | 每次操作被分成多少段 Running 区间？ |

对照组应保留相同的业务工作，只移除 Dispatcher 切换。空 block 测到的主要是框架、循环和计时器噪声；block 过重又会掩盖调度成本。所以我们至少准备“空对照、短任务、真实任务”三档，报告时给出分位数——平均值回答不了尾部的问题。

我们拿一帧预算做个换算：120 Hz 屏幕的一帧约为 8.33 ms。若一次实际测得的操作串行发生 10 次往返，每次都耗时 0.20 ms，那么合计为 2 ms。这只是算术示例：排队相关性和分布会改变结果，“单次 P95 乘 10”给不出整条路径的 P95，应直接测量完整操作的分位数。


## 结构化并发：控制寿命、失败和取消

### Job 树的规则

排查协程泄漏或进程崩溃时，我们先看 Job 树：谁是谁的父任务、失败怎么传播、取消怎么传播。`coroutineScope` 和普通父 Job 遵循以下规则：

- 父 Job 取消时，子 Job 会被取消。
- 父 Job 进入 completing（自身代码结束、等待子任务）状态后，会等待所有子 Job 结束。
- 普通子协程以非 CancellationException 失败时，会取消父 Job；父的其他子任务随后也会取消。
- `supervisorScope` 或 `SupervisorJob` 隔离其直接子任务之间的失败；若 `supervisorScope` 自身的 block 抛异常，或父 owner 被取消，其子任务仍会取消。
- 取消是协作式的。挂起函数通常会检查取消；长 CPU 循环和不响应中断的阻塞 API 需要主动配合。


Android 的 `lifecycleScope` 和默认的 `viewModelScope` 使用 `SupervisorJob`，一个直接子任务失败，兄弟任务可以继续运行。Lifecycle 2.8.0 起可以通过 `ViewModel` 构造函数传入自己的 scope，这时要看传入的 Job。

假设在 `viewModelScope.launch` 里调用 `coroutineScope`，再启动两个 `async`。一个子任务以非 `CancellationException` 失败，另一个会被取消，即使还没人调用 `await()`。`coroutineScope` 等子任务结束后把异常抛给调用方。调用方可以在 `coroutineScope` 外捕获并处理这次失败；单凭这次作用域失败，调用方自己的 Job 会继续运行。

监督只规定 Job 传播这一层，异常要另行处理：顶层 `launch` 的未捕获异常仍可能交给 Android 的未捕获异常处理链并导致进程崩溃，需要显式捕获或配置合适的 `CoroutineExceptionHandler`。`async` 的异常在 `await()` 处重新抛出，调用方也要决定怎样处理。

<!-- gracker-diagram: ed08-04-job-propagation-and-errors -->
![Job 失败传播与异常处理分开判断](../../assets/diagrams/ch08/ed08-04-job-propagation-and-errors.png)

图：上半看失败会取消哪些 Job。监督只隔离直接子任务之间的失败，owner 取消或 `supervisorScope` 自身的 block 失败仍会向下取消。下半看谁处理异常。顶层或受监督的 `launch` 仍需处理未捕获异常，`await()` 会重新抛出 `async` 的异常。取消和清理都需要任务配合。

### 生命周期取消与“不可见”状态

页面收到 `ON_STOP` 时，Lifecycle 从 `STARTED` 退到 `CREATED`，`lifecycleScope` 要等到 `DESTROYED` 才会随之取消。直接在这个 scope 里收集热流，页面不可见时仍可能收到数据。Fragment 里可以在 `onViewCreated()` 中为当前 View 注册一次 `repeatOnLifecycle`，让两个 Flow 只在视图至少处于 `STARTED` 时并发收集：

```kotlin
viewLifecycleOwner.lifecycleScope.launch {
    viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
        launch { viewModel.uiState.collect(::renderState) }
        launch { viewModel.effects.collect(::handleEffect) }
    }
}
```

两条流都要长期收集，所以各用一个 `launch`，否则第一个 `collect` 不返回，第二个就没机会执行。收到 `ON_STOP` 时，`repeatOnLifecycle` 取消当前 block 及其子协程。再次收到 `ON_START` 时，新 block 要等上一个完全退出才能执行。页面回来后迟迟不刷新，我们可以先查上一次收集是否还卡在阻塞调用或清理代码里。这里用 `viewLifecycleOwner`，避免 View 销毁后仍更新旧视图。

重新订阅能补回哪些事件，要看流的配置。如果 `effects` 是 `replay = 0` 的 `SharedFlow`，它在没有订阅者时发出的值不会留给后来者。关键事件还需要持久化或确认协议。`repeatOnLifecycle` 的门槛写成 `INITIALIZED` 会抛出 `IllegalArgumentException`。

<!-- gracker-diagram: ch08-04-16-lifecycle-restart -->
![可见性收集与 View 所有权](../../assets/diagrams/ch08/ch08-04-16-lifecycle-restart.png)

图：viewLifecycleOwner 管理旧 View；repeatOnLifecycle 在低于门槛时取消，再达到门槛时重建；停订期间的事件能否补回，要看流有没有 replay。

### 结构化并发与并发上限

在同一个 scope 中启动一万个子协程，队列、内存和取消开销照样可能堆积。生命周期正确只说明这些任务有共同所有者，并发度是否合理还要另行约束，所以我们把三样东西分开限制：执行并行度交给 `limitedParallelism`，它约束的是执行片段；在途业务操作数用 `Semaphore.withPermit`，它能覆盖整个挂起操作；等待队列则用有界 Channel 配合固定消费者来限制待办。顺序也要留意：若先 launch 一万个协程再抢许可，等待者和内存已经创建出来了，背压要放到生产 / 接单处才生效。

<!-- gracker-diagram: ch08-04-17-three-budgets -->
![生命周期、执行并行与待办数量分开限](../../assets/diagrams/ch08/ch08-04-17-three-budgets.png)

图：同一 owner 不限制任务数量；执行片段、在途操作和接单队列有各自预算。

用默认启动方式调用 `async` 后忘了 `await`，父 Job 仍要等子协程结束，结果却没人取。若指定了 `CoroutineStart.LAZY`，又一直没有启动、等待或取消这个子任务，父 Job 可能一直等下去。没有返回值需求时我们用 `launch`，需要并行结果时则显式调用 `await` 或 `awaitAll`。

### 常见的脱离结构路径

下面这些写法会让协程脱离结构化并发的管理，我们逐条看它们各自丢掉了什么：

- `GlobalScope` 没有业务生命周期所有者，属于 delicate API（需要谨慎使用的 API）。它既不为进程保活，也不随页面退出而取消。
- 手动创建 `CoroutineScope(Job() + dispatcher)` 后未在 owner 结束时调用 `cancel()`。
- 用另一个 Job 覆盖 `withContext` 的父 Job，会切断它与调用方的取消关系。除 `NonCancellable` 这个特例外，1.11.0 只为向后兼容保留这种行为，新代码不要依赖它。
- 使用 `suspendCoroutine` 包装回调却不注销监听。可取消的单次回调用 `suspendCancellableCoroutine` 包装，在取消处理器中注销监听。注册和注销可能并发发生，回调 API 得能安全处理这个竞争。
- CPU 循环没有 `ensureActive()`、`yield()` 或可控分块，收到取消后仍占用 worker。
- 把 `NonCancellable` 直接传给 `launch` 或 `async` 会切断父子关系，任务再短也一样。必须挂起才能完成的有限清理可以放进 `withContext(NonCancellable)`。清理还要换 Dispatcher 时，在里面再嵌一层 `withContext`；写成 `withContext(NonCancellable + Dispatchers.IO)`，切回原 Dispatcher 时仍可能抛出 `CancellationException`。

## Flow 背压：选择是否允许丢值、并发和取消

### 默认 Flow 的顺序执行

排查 Flow 的延迟或丢值时，我们最先要回答的问题是：生产快、消费慢时，多出来的值放到哪、要不要丢。普通冷 Flow 的答案是顺序执行。上游、中间操作和 collector 默认跑在同一个协程里，`emit()` 顺着调用链把值交给下游 collector，处理完当前值才返回；下游实际挂起时，整条调用链才随之挂起。所以顺序路径上没有额外队列，中间值也不会被主动丢掉：多出来的值留在生产侧，靠调用链挂起形成天然背压，代价是每项串行处理的成本会相加。

顺序执行之外，交付仍可能被失败、取消或数据源本身丢值中止；事务和审计记录要的持久化或恰好一次保证，得由 collect 之外的机制提供。

<!-- gracker-diagram: ch08-04-19-sequential-flow -->
![默认冷 Flow 顺序调用下游](../../assets/diagrams/ch08/ch08-04-19-sequential-flow.png)

图：普通冷流的上游与 collector 默认在同一协程依次执行；同步 collector 可直接返回，实际挂起才释放线程。

要改变这个默认行为，可以用 `buffer`、`conflate`、`channelFlow`、`flatMapMerge` 等操作，它们会引入并发，或让值多经过一道 Channel。选之前我们先分清冷流和热流：冷 Flow 通常在每次收集时开始执行；`StateFlow` 和 `SharedFlow` 这类热流的数据源独立于 collector，收集开始之前就已经存在。

### 三个操作符的语义表

<!-- gracker-diagram: ch08-04-20-buffer-backpressure -->
![buffer 拆分生产者与消费者](../../assets/diagrams/ch08/ch08-04-20-buffer-backpressure.png)

图：buffer 引入协程和 Channel；默认 SUSPEND 在容量满时让生产者等待，后台线程仍要另行指定。

| 方案 | 是否丢值 | 是否增加并发 | 慢消费者时的行为 | 适用数据 |
|---|---|---|---|---|
| 普通冷流默认 `collect` | 不主动丢值 | 否 | 等下游处理完；下游挂起时上游也挂起 | 顺序事件、事务、审计记录 |
| `buffer(n)` + 默认 SUSPEND | 否 | 是，上游在独立协程中运行 | 容量满后上游挂起 | 可流水处理且每项都要保留 |
| `conflate()` | 是，只保留较新值 | 是 | emitter（发送方）不因慢 collector 挂起 | 可跳过中间状态的 UI 快照 |
| `collectLatest` | 取消旧 action | action 可反复重启 | 新值到来时取消前一个 action | 搜索、预览、最新选择驱动的工作 |

对普通冷流单独使用 `conflate()`，相当于 `buffer(0, BufferOverflow.DROP_OLDEST)`，慢消费者可以跳过待处理的中间值。`StateFlow` 本身就有这个行为，还会按 `Any.equals` 抑制相等的更新。接收者的静态类型是 `StateFlow` 时，直接调 `conflate()` 在 1.11.0 会报编译错误（`DeprecationLevel.ERROR`）。下例的 `uiSnapshots` 声明为 `Flow<UiState>`，可以调用；如果传进来的是 `StateFlow`，这一步没有额外效果。


`buffer()` 的默认容量是 `Channel.BUFFERED`，由库方约定。相邻的 `channelFlow`、`flowOn`、`buffer` 和 `produceIn` 会融合，需要通道时共用一个 Channel。显式容量优先于默认容量；连续指定容量且都用 `SUSPEND` 时，容量相加。后面的 `buffer` 如果指定非 `SUSPEND` 溢出策略，会覆盖前面相邻的缓冲配置。还要当心 `Channel.UNLIMITED`：生产长期快于消费时，积压的值会持续占用内存。

<!-- gracker-diagram: ch08-04-23-channel-fusion -->
![相邻缓冲操作要按融合规则推导](../../assets/diagrams/ch08/ch08-04-23-channel-fusion.png)

图：融合后按顺序看容量和溢出策略，队列数要从融合结果推导。

### 不同数据语义下的收集方式

下面的代码对比三种数据语义：必须全部保留的事件、允许跳过中间值的 UI 状态，以及新查询到来时可以取消的旧搜索：

```kotlin
suspend fun collectPipelines(
    events: Flow<Event>,
    uiSnapshots: Flow<UiState>,
    queries: Flow<String>,
) = coroutineScope {
    launch {
        events
            .buffer(capacity = 64)
            .collect { event -> persist(event) }
    }

    launch {
        uiSnapshots
            .conflate()
            .collect { state -> render(state) }
    }

    launch {
        queries
            .collectLatest { query ->
                render(repository.search(query))
            }
    }
}
```

三条路径对应三种语义。事件这一路，缓冲区满后让上游挂起，buffer 自身保留每一个值，交付仍可能受取消、失败及热上游影响。UI 快照这一路允许跳过中间值；新查询这一路则取消旧的 collector action。示例假定函数从 Main scope 调用，`persist()` 和 `repository.search()` 自己满足 main-safe 契约；`buffer()` 会增加协程和 Channel，后台 Dispatcher 要另行指定。第三条路能多快停下来，取决于搜索是否支持协作式取消：遇到不可中断的阻塞 SDK，即使放在 IO 中，也可能一直执行到调用返回。

<!-- gracker-diagram: ed08-04-conflate-versus-latest -->
![conflate 跳过待处理值，collectLatest 取消当前 action](../../assets/diagrams/ch08/ed08-04-conflate-versus-latest.png)

图：上下两组轨道各自示意，发射时刻和比例都是示意值。上组里 conflate 让值 1 的 action 继续做完，只把待处理的 2 替换成 3；下组里 collectLatest 在 B 到来时取消旧 action A，等它结束后才启动 B。非协作 SDK 和清理可能推迟 B，已经产生的副作用在取消后依然存在；等待轨道表示后续处理还在等待，此时 B 的 action 尚未启动。

### StateFlow、SharedFlow 与 flatten 的资源语义

`StateFlow` 是只保存一个当前值的状态容器，新值按 `Any.equals` 与旧值比较，相同就合并。一次有效状态更新的官方复杂度为 O(N)，N 为活跃订阅者数量；写入 equals 相同的值可直接返回，只有值有变化时才会遍历订阅者。订阅者翻倍时墙钟时间是否随之翻倍，我们以实际测量为准。

<!-- gracker-diagram: ch08-04-24-stateflow-equality -->
![StateFlow 的当前值、等值与慢订阅者](../../assets/diagrams/ch08/ch08-04-24-stateflow-equality.png)

图：StateFlow 是状态容器；equals 相同值可早退，慢订阅者可跳过快速更新；订阅者读到的是当前值。

`SharedFlow` 是广播流，`replay`（为新订阅者重放的值数量）、`extraBufferCapacity` 和 `onBufferOverflow` 共同决定慢订阅者如何影响 emitter。上游归谁管，要看它从哪来：通过 `shareIn` / `stateIn` 从其他 Flow 共享而来的，上游运行由相应 scope 和 `SharingStarted` 控制；直接构造 MutableStateFlow / MutableSharedFlow 的，生产者寿命由调用方自己管理。

缓冲的行为则要看有没有订阅者：没有订阅者时，SharedFlow 只保留 replay 个值，extraBufferCapacity 在这一阶段闲置，emit 也没有 SUSPEND 策略意义上的等待对象；SUSPEND 这类策略约束的是已经在收听的慢订阅者。

<!-- gracker-diagram: ch08-04-25-sharedflow-subscribers -->
![SharedFlow 缓冲要分有无订阅者](../../assets/diagrams/ch08/ch08-04-25-sharedflow-subscribers.png)

图：有慢订阅者时才讨论溢出；无订阅者仅存 replay，默认 replay=0 的事件可直接消失。

`flatMapConcat` 依次收集内层流，`flatMapLatest` 在新值到来时取消旧内层流。`flatMapMerge(concurrency)` 仍按顺序调用 `transform`，`concurrency` 限制同时收集多少条内层流，设为 1 时依次收集。要是把耗时请求写在 `transform` 里，等请求完成才返回 Flow，那么不管 `concurrency` 调到多高，这些请求仍是一个接一个完成的，因为 `concurrency` 限制的只是同时收集的内层流数量。所以并发上限我们按数据库连接数、HTTP client、文件描述符和内存预算来定。

在 1.11.0 中，这三个操作符都标了 `@ExperimentalCoroutinesApi`。如果每个输入只需要一次挂起调用就能得到结果，先考虑 `map`，不必为了返回一个值再建一条流。


取消要及时生效，前提是内层操作支持协作取消。操作符链不会为每一级都创建 Job，所以我们排查取消延迟时，只盯 `buffer`、跨 Dispatcher 的 `flowOn`、`channelFlow` 和并发 flatten（将内层流合并回外层）这几处，看它们在哪个位置引入了额外的协程或 Channel。

### flowOn 的上游范围

`flowOn` 只影响前面还没有指定执行上下文的操作符，下游 collector 的上下文保持原样。相邻的 `flowOn` 会融合，同一个键以靠近上游的设置为准。传给它的上下文要排除 Job。跨 Dispatcher 时通常会增加协程和 Channel，取消时可能丢掉已经发出、尚未交给下游的值。只改其他上下文元素则不一定增加协程。

如果要给共享前的上游换 Dispatcher，把 `flowOn` 放在 `shareIn` 或 `stateIn` 之前。`SharedFlow` 本身没有可供切换的执行上下文，直接对静态类型为 `SharedFlow` 的接收者调用 `flowOn`，在 1.11.0 同样会报编译错误。数据层的挂起调用已经 main-safe 时，先检查还有哪些上游操作会阻塞或占用 CPU，再决定是否需要 `flowOn`。

<!-- gracker-diagram: ch08-04-28-flowon-upstream -->
![flowOn 的上游范围与取消损失](../../assets/diagrams/ch08/ch08-04-28-flowon-upstream.png)

图：flowOn 改变尚未自带上下文的前方操作符；collector 上下文保留，跨 Dispatcher 的在途值可因取消而丢弃。

### UI 收集与共享上游的生命周期

StateFlow 和 SharedFlow 是热流，页面停止显示后，共享上游仍可能继续运行；`repeatOnLifecycle` 只控制当前 UI collector，共享上游在它管辖之外。所以排查后台耗电时，我们还要检查共享上游的 owner、停止超时和订阅数量。

<!-- gracker-diagram: ch08-04-26-sharing-owner -->
![UI 停订与共享上游是两层寿命](../../assets/diagrams/ch08/ch08-04-26-sharing-owner.png)

图：repeatOnLifecycle 只控制本 UI collector；共享上游由 shareIn/stateIn 的 owner 与 SharingStarted 控制。

## 在 Perfetto、调试器和 CPU Profiler 中定位协程

### 三类工具回答不同问题

拿到一份 trace，我们通常先用 Perfetto 看线程状态和时间关系，再用调试器解释 Job 状态，最后用 CPU Profiler 找出消耗 CPU 的调用栈；三者各回答一类问题：

| 工具 | 擅长回答 | 不能单独证明 |
|---|---|---|
| Perfetto / System Trace | 线程何时 Running、Runnable、Sleep；帧、Binder、频率和自定义 trace 之间的时间关系 | 某段 worker CPU 一定属于哪个 `CoroutineName` |
| Coroutine Debugger（环境支持时） | 按 Dispatcher 查看协程状态、挂起栈和创建栈 | release 构建中的真实耗时 |
| CPU Profiler 采样 | 哪些 Java / Kotlin / native 调用栈消耗 CPU | 等待队列、跨线程墙钟路径和完整因果关系 |

调试器暂停和 debug 构建都会扰动线程时序，所以性能结论要取自 profileable / release 构建；调试器的用处是解释 Job 状态，它暂停过的时间线只拿来看状态。

`CoroutineName` 有助于阅读调试器和日志，但 Perfetto 不会自动为它生成同名 slice；要把业务操作稳定地映射到 trace，我们应显式添加跟踪标记。

### 跨 suspend 边界使用 async trace

同步的 `beginSection / endSection` 必须在同一线程上正确嵌套。即使协程恢复时回到原线程，挂起期间这个线程也可能在执行别的任务。要量跨挂起、跨线程的完整墙钟区间，可以用 `androidx.tracing.Trace` 的 async section。重叠的事件要用不同的 cookie，结束时用同一组 name 和 cookie 配对一次。示例中的进程内计数器适合常规短操作，长寿命或极高吞吐场景还要处理 Int 回绕和其他埋点共用编号的问题：

```kotlin
private val nextTraceCookie = AtomicInteger(1)

private suspend inline fun <T> traceAsync(
    name: String,
    crossinline block: suspend () -> T,
): T {
    val cookie = nextTraceCookie.getAndIncrement()
    Trace.beginAsyncSection(name, cookie)
    return try {
        block()
    } finally {
        Trace.endAsyncSection(name, cookie)
    }
}
```


在 Perfetto 里，async section 的长度包含排队和等待时间。要看线程在这期间用了多少 CPU，还得对照 `sched`。如果连标记都找不到，先确认系统 trace 正在采集目标应用的事件，再检查构建和系统版本。平台 `android.os.Trace` 从 API 29 才公开这对异步接口，示例用 AndroidX 兼容更早的版本。

对非 debuggable 构建，API 26–28 可用 `Trace.forceEnableAppTracing()`（AndroidX Tracing 1.1.0 起提供）开启应用标记；API 29–30 也可以在清单中设置 `<profileable android:shell="true" />`。API 31 起默认开启，仍要检查清单是否显式禁用了 profiling。开启标记本身不会启动一次系统采集。

AndroidX Tracing 2.0.0 于 2026-08-12 稳定发布，2026-12-29 的[稳定版][coro-tracing]为 2.0.5（2026-10-21）。原有系统 trace 接口没有弃用，仍适合低频标记。2.0 的进程内追踪支持协程上下文传播，但它自己不采集内核调度事件。引入 `tracing-wire` 后，默认自动初始化并把文件写到 `Context.noBackupFilesDir` 下的 `perfetto_traces/`。除了检查文件容量和 flush / close 时机，还要同时录制系统 trace，才能在 Perfetto UI 中用 `Open Multiple Trace Files` 对照同一时段的两份记录。


### sched 表中的 worker 运行片段

下面的 PerfettoSQL 统计选定 trace 中，每个协程 worker 获得了多少段 CPU 运行时间，以及累计运行了多久：

```sql
SELECT
  t.upid,
  p.name AS process_name,
  t.utid,
  t.tid,
  t.name AS thread_name,
  COUNT(*) AS scheduled_slices,
  ROUND(SUM(s.dur) / 1e6, 3) AS running_ms
FROM sched AS s
JOIN thread AS t USING (utid)
LEFT JOIN process AS p ON p.upid = t.upid
WHERE t.name GLOB 'DefaultDispatcher-worker-*'
  AND s.dur > 0
GROUP BY t.upid, t.utid, t.tid, t.name, p.name
ORDER BY running_ms DESC;
```

`sched` 的每一行记录线程的一段 Running 时间，所以 `scheduled_slices` 数的是调度片段，和 coroutine resume 次数是两个量。这里按 trace 内部身份 upid / utid 分组；tid 可复用，名字也可重复或被平台截断，应先检查真实线程名，必要时调整过滤条件。`dur=-1` 等未闭合片段已排除，此查询覆盖的是 trace 起止范围之内的运行时间。

要看一次业务操作，我们先选择正确进程和 async slice，取得半开窗口 `[t0,t1)`；然后对相交 Running 片段按 `min(ts+dur,t1)-max(ts,t0)` 裁剪后求和——只筛选起点会漏掉从窗口前开始、仍在窗口内运行的片段，把跨窗片段的整段 dur 直接相加又会算进窗口之外的时间。同一 worker 可能交替执行多个协程，时间重叠本身说明不了因果归属。


### 常见 trace 形态


- worker 长时间 Running：可能在执行大型 CPU block；使用采样栈定位方法，并检查取消点。
- worker 长时间处于不可中断睡眠或 I/O：检查阻塞 API、存储与内核路径。
- worker 出现大量短 Running slice：可能是细粒度任务，也可能来自 profiler 或其他运行时活动；加入业务 trace 后再归因。
- Main 上的 async 操作很长，但 Running 时间很短：大部分时间可能在等待队列、I/O、锁或其他线程，这部分墙钟时间要和主线程 CPU 分开记。
- Default 的 worker 线程长时间处于 Runnable：检查各核心负载、频率、线程优先级和竞争进程。如果只有任务提交到开始之间的间隔很长，就还得查用户态队列，才能判断线程是否一直在等 CPU。

Android Studio 的 Java / Kotlin 方法 instrumentation（插桩跟踪）会引入额外开销，高频短协程尤其容易被放大。确认方法热点时我们优先用采样；只有需要精确调用次数时再上 instrumentation，并注明这类数字和生产环境延迟是两回事。

### kotlinx-coroutines-debug 的适用范围

`kotlinx-coroutines-debug` 的 `DebugProbes` 依赖 JVM 的 Instrumentation 机制，Android 运行时不支持这套探针。`kotlinx-coroutines-core` 提供的调试模式和异常栈恢复是另外两项功能。在设备上排查时，先看当前 IDE 和运行环境能提供哪些协程信息；测量排队和执行时间仍要用业务标记和系统 trace。

## Coroutine 与 RxJava：比较相同语义

判断 Coroutine 和 RxJava 的性能，前提是先统一工作负载与数据语义，谁更快要测了才知道：

| 维度 | Flow / Coroutine | RxJava |
|---|---|---|
| 单值异步 | suspend 函数、Job 取消 | Single/Maybe、Disposable |
| 默认流控制 | 普通冷 Flow 顺序执行，下游挂起时 `emit` 随之挂起 | `Observable` 无背压；`Flowable` 使用 request 协议 |
| 并发边界 | buffer、flowOn、channelFlow 等 | subscribeOn、observeOn、各类 Scheduler |
| 生命周期 | Job 树与 scope | Disposable/CompositeDisposable |
| 融合优化 | 相邻 Flow 通道操作会融合 | 部分操作符支持 queue fusion |

基准必须统一热流 / 冷流、缓冲容量、丢值策略、错误处理、调度方式和消费者工作量。只比较“启动一百万个空任务”，说明的只是空任务的开销，网络、数据库或 UI 路径的表现还得另行测量。已有 RxJava 项目考虑整体迁移时，光凭微基准还不够，我们先测量高频路径和维护成本，再做决定。


## 自定义 Dispatcher：优先复用线程，再考虑专用线程

### 执行并行度的视图复用

需要固定线程或独立的并发预算时，我们先看标准 Dispatcher 能否复用，再考虑专用线程：并发预算靠 `limitedParallelism` 视图就能表达，线程亲和、Looper 语义这类要求才需要专用 Executor 或 HandlerThread。

下面的代码复用标准 Dispatcher，分别限制图片解码和旧 SDK 的并发量，线程池沿用现成的：

```kotlin
private val imageDecodeDispatcher =
    Dispatchers.Default.limitedParallelism(2)

private val legacySdkDispatcher =
    Dispatchers.IO.limitedParallelism(4)
```

前者最多并行执行两个 CPU 解码片段。Default 的实际计算并行度大于 2 时，它可以限制这组工作对预算的占用，独占或保留特定 worker / CPU 则超出了它的承诺范围。后者限制实际占线程执行的旧阻塞 SDK 调用，若 API 会挂起或只是提交异步请求，限制整个在途操作仍需 Semaphore 等协议。IO 弹性视图的并发量会与其他 IO 视图叠加，因此我们仍要检查整个进程中的阻塞任务总数。


### 线程亲和与专用 Executor

下面的代码用单线程 Executor 串行执行 native 调用。它允许替换异常退出的 worker；如果 native 会话依赖线程身份，owner 还得处理线程更换。`close()` 只发起关闭，剩下的任务要另行等它们执行完：

```kotlin
class NativeSessionExecutor : Closeable {
    private val dispatcher =
        Executors.newSingleThreadExecutor { task ->
            Thread(task, "native-session")
        }.asCoroutineDispatcher()

    suspend fun <T> call(block: () -> T): T =
        withContext(dispatcher) { block() }

    override fun close() {
        dispatcher.close()
    }
}
```

这里按需启动的 Java worker 已经关联到虚拟机，无须手动执行 JNI attach / detach，也没有自带的 Looper。由 native 代码另建并通过 JNI 附加的线程，才需要在退出前自行分离。`JNIEnv` 绑定单个线程，worker 被替换时，依赖原线程的资源要重建。示例只封装同步调用的执行位置，owner 仍须先停止接单，等待或取消在途操作并确认它们已经退出，在规定线程销毁 native 会话，最后关闭 Dispatcher。

线程创建和销毁都有开销，所以我们让 Application 级服务、Repository 或其他明确的 owner 持有并复用它，在 owner 生命周期结束时关闭。按请求新建 Executor 会白白付这笔开销；线程优先级要按 Android 的方式配置并实测负载，Java 的 `Thread.MAX_PRIORITY` 顶替不了这两件事。

<!-- gracker-diagram: ch08-04-36-affinity-owner -->
![专用线程的资源寿命由 owner 管理](../../assets/diagrams/ch08/ch08-04-36-affinity-owner.png)

图：单线程 Executor 提供串行线程位置，没有 Looper 或自动 JNI 会话管理；释放须安排在关闭之前。

### Executor、HandlerThread 与队列所有权

自定义 `ExecutorCoroutineDispatcher` 的 owner 还要定义队列（queue）、拒绝新任务的策略（rejection）、停止接单、关闭超时（shutdown timeout）和未完成任务的处理方式。`Executors.newFixedThreadPool()` 用的是无界队列，线程数固定只管住了并行度，待办数量照样可以一直涨。要限制队列容量，可以显式构造 `ThreadPoolExecutor`，并为拒绝提交定义业务失败或降级策略。

队列满了，先看 `RejectedExecutionHandler`。通过 `asCoroutineDispatcher()` 提交时，只有 `execute()` 抛出 `RejectedExecutionException`，协程库才会走拒绝处理分支：取消相应 Job，把任务转交 `Dispatchers.IO` 做清理。此时 `finally` 块的执行线程可能已经换了，清理代码要按换过线程来写。默认的 `AbortPolicy` 会抛这个异常；`DiscardPolicy` 静默丢弃任务，协程可能一直等不到恢复。`CallerRunsPolicy` 在池未关闭时让提交线程执行任务，提交方若是主线程，阻塞工作就可能落到 Main 上；池已关闭时它也会丢弃任务。

<!-- gracker-diagram: ch08-04-37-executor-rejection -->
![Executor 队列与拒绝后的清理线程](../../assets/diagrams/ch08/ch08-04-37-executor-rejection.png)

图：固定线程数不限制待办数量。图中的取消和 IO 清理路径以 Executor 抛出 `RejectedExecutionException` 为前提。

API 明确要求 `Looper` / `Handler` 或 MessageQueue 语义时，可以使用 `HandlerThread`；仅要求固定 Java 线程而不依赖 Looper 时，单线程 Executor 也是候选。HandlerThread 包含一个常驻线程和一条串行队列，长 callback 会阻塞所有后续消息。owner 结束时先停止接单并释放线程资源，再调用 `quitSafely()`。它处理当时已到期的消息，未来的延迟消息会被丢弃，不保证所有队列任务都执行。必要时从其他线程使用带超时的 `join()` 等待退出。

<!-- gracker-diagram: ch08-04-38-handlerthread-shutdown -->
![HandlerThread 的串行队列与退出](../../assets/diagrams/ch08/ch08-04-38-handlerthread-shutdown.png)

图：要求 Looper 时才选择 HandlerThread；quitSafely 只处理已到期的消息，关闭前先处理 owner 与资源。

对于普通串行状态操作，我们可以比较 `limitedParallelism(1)`、`Mutex`、由单个协程消费的 `Channel` 和单线程 Executor。单个消费者可以实现 actor 模式；库里的 `actor` 构建器在 1.11.0 标有 `@ObsoleteCoroutinesApi`。选 `limitedParallelism(1)` 时，固定 TID 和跨挂起的整个业务操作互斥都超出它的保证范围。

有界队列满时，采用 `SUSPEND` 策略的 `Channel.send()` 挂起协程，`BlockingQueue.put()` 阻塞调用线程。队列空时，`receive()` 和 `take()` 的等待方式也有这个区别。条件已满足时，两者都可以直接完成。两种队列都能实现有界背压，也都需要明确关闭、取消和异常协议。

<!-- gracker-diagram: ch08-04-39-suspend-blocking-backpressure -->
![有界背压可以挂起也可以阻塞](../../assets/diagrams/ch08/ch08-04-39-suspend-blocking-backpressure.png)

图：Channel 等待时挂起协程，BlockingQueue.put/take 等待时阻塞调用线程；二者都需要关闭和失败协议。

### 线程优先级与 ADPF 的归属

给线程设优先级之前，我们先分清设置入口：`Process.setThreadPriority()` 设置 Linux nice 值，`Thread.setPriority()` 维护 Java priority 语义；二者的数值范围、继承关系和运行时行为都不同。在此之上，Android 的 task profile、cpuset（允许线程运行的 CPU 集合）、uclamp（调度利用率上下限）、进程状态、thermal 和 OEM 策略，仍会改变线程实际获得的 CPU。所以要设置 Android nice，就在目标线程入口设置并测量；内核优先级要看目标线程本身，创建者线程和 `CoroutineName` 都给不出答案。


Linux 6.18 的 EEVDF 调度器会在 runnable fair entity（可运行的普通调度实体）中，根据 eligibility（是否具备运行资格）和 virtual deadline（虚拟截止时间）选择任务。这里我们要区分两种等待：协程 continuation 还停在用户态 scheduler 队列中是一种，worker 已经 Runnable 却还没拿到 CPU 是另一种。前者的线索是提交 / 开始标记和 worker 队列压力，后者看 Perfetto `sched` / `thread_state`、频率、cgroup 和 uclamp。


ADPF（Android Dynamic Performance Framework）的 `PerformanceHintManager.Session` 绑定一组长期工作的线程 ID（TID）。周期性渲染、音视频或稳定计算需要性能提示时，用同一组 worker 复用 session，每个工作周期上报线程组完成任务的实际耗时。计时用不含深度睡眠的 uptime 时间基准，时长以纳秒为单位；`SystemClock.uptimeNanos()` 从 API 35 才可用。由 owner 协调对 session 的访问，避免并发调用，结束时调用 `close()`。

API 31 起可以调用 `createHintSession()`。TID 列表要非空，线程要属于当前进程，目标时长必须为正。设备不支持或 TID 不属于应用时可能返回 `null`，业务要能在没有提示的情况下继续运行。worker 被替换后，API 31–33 需要关闭旧 session，再用新的线程列表创建；API 34 起可在 session 处于前台时用 `setThreads()` 替换整份列表。传空列表、传入不属于应用的 TID 或在后台更新都可能抛出异常。


## Android 17 与内核 6.18 下的边界

- `Dispatchers.Main` 仍受单线程 Looper 约束。Android 17 target API 37+ 默认新队列减少了队列竞争；长消息和帧预算照旧。
- Default / IO 的队列和 work stealing 位于用户态，Linux 6.18 调度器只能看到 worker 线程。协程优先级不会自动转换成内核调度优先级。
- Perfetto 中 `Runnable` 表示线程可运行却未获得 CPU；它与协程在 Dispatcher 队列中尚未出队是不同状态。
- ADPF `PerformanceHintManager.Session` 绑定 TID，不绑定 coroutine ID。Default worker 之间可以迁移任务，因此一个静态 TID 列表不适合长期代表某条协程。
- ADPF 适合持续、可度量的渲染或计算 work cycle（工作周期）。不要为每次 suspend / resume 发送 hint，也不要假设 hint 会让任务固定到某一类 CPU 核心。
- 系统调度或 Binder 等待涉及平台与内核行为时，平台源码按 android-17.0.0_r1 核对，内核行为按 android17-6.18-2026-06_r6 核对；历史版本的 trace 不可直接代替。

## 排查清单


### 主线程

- suspend 函数内部是否仍有阻塞 I/O、锁或大量计算？
- 是否连续嵌套多个 `withContext(Main/Default/IO)`？
- `Main.immediate` 是否改变了事件顺序或触发重入？
- UI collector 是否用 `repeatOnLifecycle` 跟随可见状态？

### worker

- Default 上是否存在阻塞调用？
- IO 和各个 `limitedParallelism` 视图的总并发量是多少？
- CPU 循环是否定期检查取消？
- 任务粒度是否小到调度和对象分配占主要比例？
- 自定义 Executor 是否复用并正确关闭？

### Flow

- 中间值能否丢弃？
- buffer 满时应挂起、丢旧值还是丢新值？
- collectLatest 的 action 能否协作取消？
- `flowOn` 放在了哪段上游，是否无意中多加了一道 Channel？
- StateFlow / SharedFlow 的共享 scope 在页面不可见时是否仍在工作？

### Trace

- 业务墙钟区间是否有 async trace？
- 同步 section 是否跨过 suspend 或线程迁移？
- 是否同时查看 Running、Runnable、Sleep 和 CPU 频率？
- 方法热点来自采样还是高开销 instrumentation？
- 调试器观察到的 Job 状态是否与 release trace 分开记录？

## 版本演进

- Kotlin 1.3 稳定了语言层协程支持，kotlinx.coroutines 继续独立演进。
- AndroidX Lifecycle 2.4.0 在 `lifecycle-runtime-ktx` 中引入 `repeatOnLifecycle`。2.8.0 起这组扩展已移入 `lifecycle-runtime`，`lifecycle-runtime-ktx` 成为空模块。旧的 `launchWhenX` 和 `whenX` 系列已弃用，按可见状态反复收集 Flow 时用 `repeatOnLifecycle`。
- kotlinx.coroutines 的 Default / IO 调度器、Flow 融合和调试支持仍在持续变化；本文以 1.11.0 公开 API 为准，不假设内部线程数量和队列实现长期不变。
- Android 12 / API 31 引入 `PerformanceHintManager`，Android 14 / API 34 公开 `Session.setThreads()`。它们是线程级性能提示接口，不属于协程调度器。
- Android 17 对 target API 37+ 默认启用新无全局队列锁 MessageQueue；兼容开关可影响实现选择，Main Dispatcher 仍执行在 Android 主线程。

## 参考资料

- [kotlinx.coroutines 1.11.0 核心模块总览](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/README.md)；[在线 API 文档](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/)随版本更新，以下实现细节以 1.11.0 标签为准。
- [Kotlin 协程上下文与调度器](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)；[withContext 与 DispatchedCoroutine](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/Builders.common.kt)；[NonCancellable 的使用限制](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/NonCancellable.kt)
- [Default 与 IO 的提交路径](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/jvm/src/scheduling/Dispatcher.kt)；[TaskContext 定义](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/jvm/src/scheduling/Tasks.kt)
- [热流操作符的编译期限制](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/flow/operators/Lint.kt)；[flatMap 系列的实验性标记与并发契约](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/common/src/flow/operators/Merge.kt)
- [Lifecycle 版本与迁移说明](https://developer.android.com/jetpack/androidx/releases/lifecycle)；[Lifecycle 状态](https://developer.android.com/reference/androidx/lifecycle/Lifecycle.State)；[repeatOnLifecycle 的串行重启与门槛](https://developer.android.com/reference/androidx/lifecycle/RepeatOnLifecycleKt)
- [应用标记与异步区间](https://developer.android.com/reference/androidx/tracing/Trace)；[profileable 的版本要求](https://developer.android.com/guide/topics/manifest/profileable-element)；[Kotlin 协程调试的适用范围](https://kotlinlang.org/docs/coroutines-debugging.html)
- [Android JNI 线程规则](https://developer.android.com/training/articles/perf-jni)；[Android 17 的线程池拒绝策略](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/util/concurrent/ThreadPoolExecutor.java)；[协程库对提交异常的处理](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/jvm/src/Executors.kt)
- [kotlinx-coroutines-android 1.11.0 HandlerDispatcher 源码](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/ui/kotlinx-coroutines-android/src/HandlerDispatcher.kt)
- [kotlinx.coroutines 1.11.0 CoroutineScheduler 源码](https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/jvm/src/scheduling/CoroutineScheduler.kt)
- [CoroutineScheduler 设计解析（上）—— 为什么 Dispatchers.IO 会创建更多线程？](https://juejin.cn/post/7693351700207747072)
- [CoroutineDispatcher 公开契约](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-dispatcher/)
- [Dispatchers.IO 的并行度、弹性与共享线程说明](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-i-o.html)
- [Dispatchers.Unconfined 的恢复线程与事件循环](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-unconfined.html)
- [Main.immediate 的内联执行条件](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-main-coroutine-dispatcher/immediate.html)
- [withContext 的 dispatch 与取消契约](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-context.html)
- [Android 协程最佳实践](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)
- [Lifecycle-aware coroutine 与 repeatOnLifecycle](https://developer.android.com/topic/libraries/architecture/views/coroutines-views)
- [Flow 公开契约](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/)
- [buffer 的容量、溢出与操作符融合](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/buffer.html)
- [conflate 的丢值语义](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/conflate.html)
- [collectLatest 的取消语义](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect-latest.html)
- [StateFlow 的融合与复杂度说明](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-state-flow/)
- [Android 自定义 trace 事件](https://developer.android.com/topic/performance/tracing/custom-events)
- [AndroidX Tracing 2.0 进程内追踪与协程上下文传播](https://developer.android.com/topic/performance/tracing/in-process-tracing)
- [Android Studio System Trace](https://developer.android.com/studio/profile/cpu-profiler)
- [IntelliJ IDEA Coroutine Debugger](https://www.jetbrains.com/help/idea/debug-kotlin-coroutines.html)
- [PerformanceHintManager.Session API](https://developer.android.com/reference/android/os/PerformanceHintManager.Session)；[创建条件与返回值](https://developer.android.com/reference/android/os/PerformanceHintManager)；[SystemClock 时间基准](https://developer.android.com/reference/android/os/SystemClock)
- [Android 17 无全局锁 MessageQueue](https://android-developers.googleblog.com/2026/02/under-hood-android-17s-lock-free.html)；[反射风险与测试库迁移](https://developer.android.com/about/versions/17/changes/messagequeue)
- [android-17.0.0_r1 Combined MessageQueue 源码](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/CombinedMessageQueue/MessageQueue.java)
- [android-17.0.0_r1 PerformanceHintManager 源码](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/os/PerformanceHintManager.java)

[coro-scheduler]: https://github.com/Kotlin/kotlinx.coroutines/blob/1.11.0/kotlinx-coroutines-core/jvm/src/scheduling/CoroutineScheduler.kt
[coro-tracing]: https://developer.android.com/jetpack/androidx/releases/tracing

- [limitedParallelism 的片段串行、互斥与弹性范围](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-dispatcher/limited-parallelism.html)
- [yield 的取消检查与可能不挂起的路径](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/yield.html)
- [supervisorScope 的 block 异常与未处理 launch 异常](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/supervisor-scope.html)
- [SharedFlow 无订阅者时的 replay 与缓冲语义](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-shared-flow/)
- [Executor 拒绝后的 Job 取消与 IO 清理](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/as-coroutine-dispatcher.html)
- [ThreadLocal.asContextElement 的传播范围](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/as-context-element.html)
- [Perfetto sched 与线程运行数据](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [HandlerThread.quitSafely 的消息退出条件](https://developer.android.com/reference/android/os/HandlerThread#quitSafely())
