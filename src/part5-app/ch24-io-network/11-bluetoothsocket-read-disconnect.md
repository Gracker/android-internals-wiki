---
title: BluetoothSocket read() 断开语义与长连接治理
chapter: '24.11'
section: '24.11'
status: finalized
applicable_versions: Android 5 (API 21) - Android 17 (API 37)
last_verified: '2026-12-16'
last_verified_against: Android 17 behavior changes, InputStream and Bluetooth API references, compatibility tools, permissions, foreground services, companion devices and tracing guides / AOSP android-17.0.0_r1
last_idle_audit_at: '2026-12-16T18:46:13+08:00'
confidence: high
tags:
  - bluetooth
  - io
  - network
  - long-connection
related_chapters:
- '11.4'
- '12.1'
- '24.5'
- '26.10'
sources:
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17
- type: official
  path: https://developer.android.com/develop/connectivity/bluetooth/transfer-data
- type: official
  path: https://developer.android.com/reference/android/bluetooth/BluetoothSocket
- type: official
  path: https://developer.android.com/reference/android/bluetooth/BluetoothSocketException
- type: official
  path: https://developer.android.com/guide/app-compatibility/test-debug
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/service-types#connected-device
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/framework/java/android/bluetooth/BluetoothSocket.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/framework/java/android/bluetooth/BluetoothInputStream.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/flags/sockets.aconfig
- type: official
  path: https://developer.android.com/develop/connectivity/bluetooth/bt-permissions
- type: official
  path: https://developer.android.com/about/versions/14/changes/fgs-types-required
- type: official
  path: https://developer.android.com/reference/java/io/InputStream
- type: official
  path: https://developer.android.com/reference/android/bluetooth/BluetoothDevice#createL2capChannel(int)
- type: official
  path: https://developer.android.com/reference/android/bluetooth/BluetoothAdapter
- type: official
  path: https://developer.android.com/develop/connectivity/bluetooth/find-bluetooth-devices
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/compat/PlatformCompat.java
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- type: official
  path: https://developer.android.com/develop/connectivity/bluetooth/companion-device-pairing
- type: official
  path: https://developer.android.com/reference/android/companion/CompanionDeviceManager
- type: official
  path: https://developer.android.com/reference/android/companion/DevicePresenceEvent
- type: official
  path: https://developer.android.com/identity/user-data-ids
- type: official
  path: https://developer.android.com/tools/dumpsys#battery
- type: official
  path: https://developer.android.com/topic/performance/tracing
- type: official
  path: https://perfetto.dev/docs/reference/perfetto-cli
- type: official
  path: https://perfetto.dev/docs/analysis/perfetto-sql-getting-started
- type: clippings-structure
  path: '[结构参考: Clippings/Android 性能优化 - CPU 优化（上）：合理使用线程池，提升 CPU 利用率.md]'
- type: clippings-structure
  path: '[结构参考: Clippings/Android 性能优化 - 任务调度优化：线程+CPU，提升任务调度优先级.md]'
---

# BluetoothSocket read() 断开语义与长连接治理

如果蓝牙读循环只在捕获 `IOException` 时退出，遇到 `input.read(buffer)` 返回 `-1` 怎么办？这时要停止读取，别把 `-1` 当成长度交给协议解析器。至于要不要重连，还得看谁请求了关闭、当前是哪一次连接，以及还剩多少次重试机会。

> 源码基线：AOSP `android-17.0.0_r1`，实现位于 `packages/modules/Bluetooth` 的 Java 框架层；公开行为以 Android Developers 文档为准。

## 问题范围

在 Android 17 设备上把应用的目标 SDK 提到 37，原先靠异常退出的 RFCOMM 读循环可能一直不退出，界面也还显示已连接。即使读线程退了，还得防止旧连接的事件覆盖新状态，或让重连反复触发扫描。

RFCOMM（Radio Frequency Communication，射频通信）是经典蓝牙中面向连接的字节流传输，常用于串行端口规范（Serial Port Profile，SPP）。EOF（end of file）标记输入流已没有后续数据。低功耗蓝牙面向连接信道（LE Credit-based Connection-Oriented Channel，LE CoC）是另一种蓝牙套接字传输类型。目标 SDK（target SDK）指应用声明采用的 Android 行为级别。

排查时，我们要回答四个问题：

- Android 17 的变化由哪些设备版本、目标 SDK 和套接字类型共同触发。
- `-1` 能证明什么，把它判成远端正常断开还差哪些信息。
- 阻塞的 `connect()`、`read()` 与 `write()` 应怎样取消和分线程。
- 状态机怎样区分关闭意图、流结束、传输错误和过期连接事件。

应用面对的始终是 `BluetoothSocket` 公开契约，所以我们拿框架层源码核对行为，不再往 Linux 内核的套接字实现里追。

## Android 17 的 RFCOMM EOF 语义

我们先把返回值本身说清楚：变化在什么条件下生效，`-1` 又能说明什么。按 [Android 17 行为变更](https://developer.android.com/about/versions/17/behavior-changes-17#bluetooth-rfcomm-socket-change)，设备运行 Android 17、应用的 `targetSdkVersion` 为 37 或更高时，RFCOMM `BluetoothSocket` 的输入流在套接字关闭或连接丢失而读到 EOF 时返回 `-1`，与 LE CoC 的流结束语义一致。其他 I/O 故障仍可能抛出 `IOException`。

回到读循环上，能否写 `if (count > 0)`，要看调用的是 [`InputStream`](https://developer.android.com/reference/java/io/InputStream) 的哪个重载：

- `input.read(buffer)` 返回读到的字节数。用长度大于 0 的数组读取时，正数表示本次读到了多少字节，`-1` 表示流结束。长度为 0 的数组按契约返回 `0`，所以探测断线要用长度大于 0 的数组。
- 无参的 `input.read()` 返回一个字节的值，范围是 `0` 到 `255`。如果把 `0` 也过滤掉，协议里的 `0x00` 就丢了。判断 EOF 仍然看 `-1`。

示例用数组读取。每次读到数据，只把有效字节交给协议解析器；一次读取可能只有半帧，也可能包含多帧。读到 `-1` 或捕获 `IOException` 时都要退出循环。

### `-1` 能证明什么

官方契约把两种情况都映射到 `-1`：应用调用 `close()`，以及连接丢失。所以只凭这个返回值，我们区分不了本地主动关闭、远端主动关闭和连接意外中断，能依靠的是应用自己记录的信息。

合理的归因顺序分四步：

1. 状态机在调用 `close()` 前记录本地关闭意图。
2. 读线程收到 `-1` 或 `IOException` 后，先检查这项意图。
3. 没有本地关闭意图的 `-1` 记为 `EndOfStream`，更精确的远端原因留给二次分类。
4. 再结合适配器状态、权限状态、业务心跳和设备侧日志做二次分类。业务心跳是应用协议定期发送的存活探测，在归因里当辅助依据用。

下面这段读循环实现了关闭意图和流结束的最小安全处理，`onBytes` 拿到的是独立字节数组，适合异步交给协议解析器：

```kotlin
import android.bluetooth.BluetoothSocket
import java.io.IOException
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.io.DEFAULT_BUFFER_SIZE

sealed interface BtReadExit {
    data object LocalClose : BtReadExit
    data object EndOfStream : BtReadExit
    data class IoFailure(val error: IOException) : BtReadExit
}

class BtReadLoop(
    private val socket: BluetoothSocket,
    private val onBytes: (ByteArray) -> Unit,
    private val onCloseFailure: (IOException) -> Unit,
    private val onExit: (BtReadExit) -> Unit,
) : Runnable {
    private val closeRequested = AtomicBoolean(false)

    fun requestClose() {
        closeRequested.set(true)
        try {
            socket.close()
        } catch (e: IOException) {
            onCloseFailure(e)
        }
    }

    override fun run() {
        val reason = try {
            val input = socket.inputStream
            val buffer = ByteArray(DEFAULT_BUFFER_SIZE)
            var terminalReason: BtReadExit? = null

            while (!closeRequested.get()) {
                val count = input.read(buffer)
                if (count < 0) {
                    terminalReason = if (closeRequested.get()) {
                        BtReadExit.LocalClose
                    } else {
                        BtReadExit.EndOfStream
                    }
                    break
                }
                if (count > 0) {
                    onBytes(buffer.copyOf(count))
                }
            }

            terminalReason ?: BtReadExit.LocalClose
        } catch (e: IOException) {
            if (closeRequested.get()) {
                BtReadExit.LocalClose
            } else {
                BtReadExit.IoFailure(e)
            }
        }

        onExit(reason)
    }
}
```

这段实现有几个细节要说明。`closeRequested` 是原子布尔值，关闭线程与读线程靠它安全地共享意图：关闭线程先更新它、再调用 `close()`，读线程的阻塞被 `close()` 终止时就能看见本地意图。EOF 分支按读取 `closeRequested` 那一刻可见的意图保存分类；`read()` 返回与这次原子读取之间仍可能插入新的关闭请求，真实断线的物理先后从这段时序里还原不出来，分类以读取时刻看到的意图为准。分类一旦写进 `terminalReason`，之后的关闭请求就不会再改动它。

<!-- gracker-diagram: a271-02-exit-cause-classification -->
![EOF与异常先按分类时可见的关闭意图归因](../../assets/diagrams/ch24/a271-02-exit-cause-classification.png)

图：原子变量保证线程间可见性，恢复不出真实断线的物理时间顺序；分类以代码实际读取时为准。

示例复制有效字节，避免异步消费者继续引用下一次读取会覆盖的数组；高吞吐场景可以改用容量受限的缓冲池，并要求缓冲区归还前只能由一个消费者持有。

`onBytes` 只负责移交字节，并且不抛异常，协议解析错误由独立事件返回状态机；`onCloseFailure` 还应触发读线程存活检查，防止关闭失败后线程持续阻塞。这里的 `onExit` 只移交读任务结果，会话清理到这一步还没有结束：外层会话所有者要关闭当前套接字、停用写入口并回收任务资源，界面状态的更新只是其中一环。

### 源码中的生效条件

我们从 `android-17.0.0_r1` 里摘出决定 RFCOMM 读到 EOF 后返回什么的那段代码，省略了调试日志：

```java
@EnabledSince(targetSdkVersion = Build.VERSION_CODES.CINNAMON_BUN)
@ChangeId
static final long MAKE_SOCKET_READ_BEHAVIOR_CONSISTENT = 383671392L;

// BluetoothSocket.read(byte[], int, int)
if (ret < 0) {
    mSocketState = SocketState.CLOSED;
    if (Flags.makeSocketReadBehaviorConsistent()
            && CompatChanges.isChangeEnabled(
                    MAKE_SOCKET_READ_BEHAVIOR_CONSISTENT)
            && SdkLevel.isAtLeastC()) {
        return -1;
    }
    throw new IOException("bt socket closed, read return: " + ret);
}
```

在 [`BluetoothSocket.java`](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/framework/java/android/bluetooth/BluetoothSocket.java) 里，RFCOMM 路径先调用底层 `mSocketIS.read()`；拿到负返回值后，先把私有 `mSocketState` 设为 `CLOSED`，再根据 aconfig 特性开关、兼容性变更 383671392 和设备版本，选择返回 `-1` 或抛出 `IOException`。

其中的 aconfig 指 Android 平台声明并生成特性开关的配置机制，`CINNAMON_BUN` 是源码中代表 Android 17 的版本常量。至于 `@EnabledSince`，它标在兼容性变更常量上，`read()` 方法本身不带这个注解。

[`BluetoothInputStream.java`](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/framework/java/android/bluetooth/BluetoothInputStream.java) 的数组读取直接委托给 `BluetoothSocket.read()`。[`sockets.aconfig`](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/flags/sockets.aconfig) 则说明 `make_socket_read_behavior_consistent` 的用途是统一 RFCOMM 与 LE CoC 的 EOF 返回值。

LE CoC 有单独的读取分支：接收缓冲为空且底层读到 EOF 时直接返回 `-1`，不经过上面的兼容性判断。应用从 API 29 起可以用 [`BluetoothDevice.createL2capChannel(int)`](https://developer.android.com/reference/android/bluetooth/BluetoothDevice#createL2capChannel(int)) 创建 LE CoC 客户端套接字。Android 17 的这项公开变更只针对 RFCOMM。同步面向连接（Synchronous Connection-Oriented，SCO）主要承载蓝牙语音数据，即使与 RFCOMM 共享部分实现，它的公开契约也要单独确认。

<!-- gracker-diagram: a271-01-rfcomm-eof-gates -->
![RFCOMM负返回值由版本、目标与开关共同门控](../../assets/diagrams/ch24/a271-01-rfcomm-eof-gates.png)

图：公开变化只承诺 RFCOMM；兼容工具覆盖的是应用侧门控，设备版本与模块特性标志仍由设备本身决定。

可调试应用可在 Android 17 测试设备上执行这些命令，切换兼容性变更：

```bash
adb shell am compat enable 383671392 com.example.app
adb shell am compat disable 383671392 com.example.app
adb shell am compat reset 383671392 com.example.app
```

这三条命令各有各的用处。在 `android-17.0.0_r1` 中，`ActivityManagerShellCommand.runCompat()` 默认通过 `PlatformCompat` 设置或清除覆盖，成功执行时会结束目标应用进程。用同一个 Android 安装包（APK）做对照时，我们先执行 `enable`，重新启动应用、建连并复现断线；再执行 `disable`，重复同样的操作。测试结束后用 `reset` 清除覆盖。切换开关时断掉的那条连接不拿来判断 EOF 行为。

兼容性开关只改变应用侧的判断，设备仍须运行 Android 17，模块的 aconfig 标志也须启用。公开的 user 构建只允许为可调试应用切换由目标 SDK 控制的变更；其他组合的限制见[兼容性框架工具](https://developer.android.com/guide/app-compatibility/test-debug)。

## 读写线程模型与取消路径

线程怎么摆，取决于阻塞发生在哪里。[Bluetooth 数据传输指南](https://developer.android.com/develop/connectivity/bluetooth/transfer-data) 明确指出，`read(byte[])` 与 `write(byte[])` 都可能阻塞：读取会等待数据、EOF 或异常；远端读取太慢且中间缓冲区已满时，写入也会因流量控制而阻塞。流量控制是接收方根据处理能力限制发送速度的机制。

[`BluetoothSocket` API](https://developer.android.com/reference/android/bluetooth/BluetoothSocket) 还给出两条取消规则：

- `connect()` 会阻塞到连接成功或失败，没有公开的超时参数。
- `BluetoothSocket` 是线程安全的，另一个线程调用 `close()` 会立即中止进行中的操作并关闭套接字。

因此，光取消协程或中断 Java 线程，`connect()`、`read()` 或 `write()` 未必会退出，取消时要关闭正在操作的那个 `BluetoothSocket`。如果连接任务到了截止时间还没连上，我们先让状态机核对当前会话和连接阶段，记下连接超时，再关闭这次尝试的套接字；重试时创建新套接字。

状态机串行处理事件。我们先把一次连接会话拆成四个执行单元：

| 执行单元 | 职责 | 约束 |
| --- | --- | --- |
| 连接任务 | 有相应权限时取消设备发现，执行阻塞的 `connect()` | 不在主线程运行；状态机可通过 `close()` 取消 |
| 读任务 | 独占 `InputStream.read()`，产生字节与退出事件 | 长期占用一个工作线程；不直接修改界面状态 |
| 写队列 | 串行执行 `OutputStream.write()` | 有容量上限、取消策略和单次写入耗时记录 |
| 状态机 | 顺序处理连接、关闭、读写失败和系统事件 | 不执行任何阻塞 I/O |

阻塞读循环与状态机要分开部署。`HandlerThread` 是带消息循环（Looper）的线程，`read()` 阻塞期间它处理不了关闭或超时消息，两者共用会拖住取消路径。我们改用独立读线程，或由执行器管理的有限 I/O 工作线程，再把事件投递到单线程状态机。活跃连接数量也要受业务限制，因为每个阻塞读循环都会长期占用执行资源。

<!-- gracker-diagram: a271-03-io-ownership-and-cancel -->
![阻塞读写与串行状态机分配独立执行资源](../../assets/diagrams/ch24/a271-03-io-ownership-and-cancel.png)

图：读任务与关闭/超时消息分线程部署，HandlerThread 被阻塞也拖不住取消路径；每个活跃连接都有资源预算。

### 字节流与消息定界

RFCOMM 向应用提供的只有字节流：发送方一次 `write()`，接收方可能要经过多次 `read()` 才拿全；接收方的一次 `read()` 也可能同时包含多条业务消息。所以协议至少要约定一种明确的定界方式，例如长度前缀、分隔符或固定长度字段，并处理这些情况：

- 一次读取只有一条消息的部分内容，常称半包；解析器应把它留在缓冲区，等待后续字节。
- 一次读取包含多条完整消息，常称粘包；解析器应逐条取出。
- 长度字段超过协议上限，按协议错误关闭连接。
- 校验失败、未知消息类型和重复业务序号有确定处理规则。

写入同样要串行。文档把 `BluetoothSocket` 描述为线程安全，但应用协议仍需要稳定的消息顺序，以及明确规定哪些消息允许重发。因此我们让多个调用方先进入有界队列，即容量固定的等待队列，再由单一写任务写入；队列已满时由产品策略决定拒绝、合并或关闭连接，避免任务无限积压。

API 23 及以上的 `getMaxReceivePacketSize()` 与 `getMaxTransmitPacketSize()` 描述底层传输的包尺寸，我们可以用它来优化每次读写的大小；业务帧长度由应用协议定义，一次读取也未必恰好对应一个底层包。示例中的 `DEFAULT_BUFFER_SIZE` 同样只是内存选择，不是协议常量。

<!-- gracker-diagram: a271-04-stream-framing-and-bounds -->
![单次 read 可能是半帧也可能包含多帧，业务消息由协议解析器定界](../../assets/diagrams/ch24/a271-04-stream-framing-and-bounds.png)

图：InputStream 只提供字节流，消息定界交给协议解析器；复制有效字节或明确单消费者所有权，避免下一次 read 覆盖异步数据。

`isConnected()` 反映的是调用那一刻的套接字连接状态，下一次读写能否成功，它说了不算。所以业务在线状态，我们交给当前连接代次、读写结果和协议活性共同决定；协议活性通常来自业务心跳，或请求响应是否按时完成。

## 断线归因与状态机

连接还没建立，用户就点了断开。另一种情况是用户仍希望保持连接，但这次 `connect()` 超时了。两次都要在本地调用 `close()`，只有后者还需要检查重试预算。一个 `connected: Boolean` 记不下这些区别。

我们给每个新套接字分配一个短期唯一的 `connectionId`，用它区分连接代次。状态机处理连接回调和超时事件时，先核对 `connectionId` 和所处阶段。旧任务只清理自己的资源。即使标识相同，已经进入 `Connected` 后才送达的连接超时事件也要丢弃。

| 事件 | 直接证据 | 状态机处理 |
| --- | --- | --- |
| `LocalCloseRequested` | 用户断开或业务结束会话，先记录意图，再调用 `close()` | 连接中或已连接时进入 `Closing`；等待重试时取消计时并回到 `Idle`。均不自动重连 |
| `EndOfStream` | 无本地关闭意图，`read()` 返回 `-1` | 记录 EOF，按当前重连预算处理 |
| `ReadFailure` | 无本地关闭意图，读取抛 `IOException` | 记录读取阶段与异常类别 |
| `WriteFailure` | 写入抛 `IOException` | 关闭当前套接字，避免继续使用只能读或只能写的连接 |
| `ConnectFailure` | `connect()` 失败，或当前连接尝试到达截止时间 | 超时先记原因再关闭套接字；失败时保留可用的错误码，按预算决定是否重试 |
| `AdapterOff` | 观察到适配器状态关闭 | 主动关闭当前会话，等待适配器恢复 |
| `PermissionLost` | 操作所需权限未获授，或捕获 `SecurityException` 后确认缺少该权限 | 暂停相应操作；缺少连接所需权限时关闭会话，转到授权状态 |
| `ProtocolTimeout` | 协议定义的响应截止时间到达 | 记为协议层事件，关闭套接字后再决定重连 |

`EndOfStream` 只说明流结束，`-1` 本身不带断开原因。记录 `IOException` 时，我们至少保留发生阶段、异常类名、是否存在本地关闭意图和适配器状态。完整的蓝牙设备地址（MAC）、设备名和业务负载都要留在日志之外。

`connect()` 抛出的异常如果是 `BluetoothSocketException`，从 API 34 起可以用 [`getErrorCode()`](https://developer.android.com/reference/android/bluetooth/BluetoothSocketException) 取结构化错误码。低版本和普通 `IOException` 仍按发生阶段与异常类别记录。权限问题单独归类，尤其要区分连接和取消设备发现这两个操作。

我们推荐的状态集合见表：

| 状态 | 进入条件 | 允许的出口 |
| --- | --- | --- |
| `Idle` | 没有连接意图或已停止重试 | `Connecting` |
| `Connecting` | 新套接字正在执行 `connect()` | `Connected`、`Closing`、`Backoff`、`Idle`、`PermissionRequired`、`AdapterOff` |
| `Connected` | 连接成功且读写任务已启动 | `Closing`、`Backoff`、`Idle`、`PermissionRequired`、`AdapterOff` |
| `Closing` | 用户或业务要求结束会话 | `Idle` |
| `Backoff` | EOF、连接失败、读写失败或协议超时后仍允许重试 | `Connecting`、`Idle`、`PermissionRequired`、`AdapterOff` |
| `PermissionRequired` | 缺少 `BLUETOOTH_CONNECT` 等所需权限 | `Idle`、`Connecting` |
| `AdapterOff` | Bluetooth 适配器关闭 | `Idle`、`Connecting` |

所有迁移由单线程状态机执行；读任务、写任务、界面、权限回调和适配器广播只提交事件，共享状态的写入权留在状态机手里。每个 `connectionId` 只接受一个终止结果，进入终止状态时同时关闭读写入口。

还有两个常见竞态需要我们处理：

- 本地关闭与远端掉线同时发生时，以状态机已经记录的本地意图为归因依据，不宣称知道无线连接事件的先后顺序。
- 新连接已经进入 `Connected` 后，旧连接的 `EndOfStream` 或 `ReadFailure` 只用来清理旧资源，当前连接不受它影响。

<!-- gracker-diagram: a271-05-connection-generation-fence -->
![connectionId阻止旧会话事件覆盖新状态](../../assets/diagrams/ch24/a271-05-connection-generation-fence.png)

图：代次同时约束读退出、写失败和连接回调；旧任务清理只回收旧资源，新界面维持当前连接的显示。

## 重连预算与退避

失败之后先核对前提，再谈重连。我们要核对的有四项：业务仍希望保持连接、必要权限仍在、Bluetooth 适配器已开启、当前预算允许重试；任何一项消失，重连就停在原地，后台计时器也随之停止创建套接字。状态表中的 `Backoff` 就是失败后等待下一次连接的阶段。

<!-- gracker-diagram: a271-06-reconnect-state-gates -->
![失败等待与本地关闭走不同状态出口](../../assets/diagrams/ch24/a271-06-reconnect-state-gates.png)

图：重试不是所有终止事件的默认出口；用户断开后停在 Idle，缺权限和蓝牙关闭分别等待。

我们建议分别配置这些预算：

| 预算 | 建议记录 | 用途 |
| --- | --- | --- |
| 单次连接截止时间 | `connect_deadline_ms`、`connect_duration_ms` | 到期后由连接生命周期管理任务调用 `close()` 取消阻塞连接 |
| 会话重试次数 | `attempt_index`、`attempt_limit` | 限制一次用户连接意图内的尝试数量 |
| 总时间窗口 | `retry_window_ms`、`elapsed_in_window_ms` | 限制持续失败占用的总时间 |
| 扫描 | `scan_reason`、`scan_duration_ms`、`scan_attempts` | 区分重连扫描与用户主动配网 |
| 写入重放 | `pending_request_count`、`replay_decision` | 只重放协议允许且幂等的请求 |

等待时间可以用有上限的指数退避：每次失败后成倍延长等待，封顶在设定上限；再加入少量随机时间偏移，也就是重连抖动，减少多台设备或大量客户端同时发起连接的概率。

初始等待、上限和尝试次数属于产品参数，由设备类型、前后台状态和用户等待预期决定。失败计数的清零也要挑时机：等连接持续稳定，或完成一次有效业务交换后再重置，更能减少短连接反复建立和断开。

对已配对、地址已知的经典蓝牙（Bluetooth Classic）设备，断线后通常可以直接创建新的 RFCOMM 套接字。设备发现由系统服务负责，即使应用没发起扫描，别处发起的发现也会拖慢 `connect()`。因此，官方建议在有权限时先调用 [`BluetoothAdapter.cancelDiscovery()`](https://developer.android.com/reference/android/bluetooth/BluetoothAdapter#cancelDiscovery())。适配器不在 `STATE_ON` 时它会返回 `false`，等适配器恢复后再检查连接条件。

这里容易漏掉一个权限检查。设备运行 Android 12（API 31）及以上、应用目标 API 31 及以上时，连接已配对设备需要 `BLUETOOTH_CONNECT`，连取消发现也要单独检查 `BLUETOOTH_SCAN`。两者都是运行时权限。如果只拿到了连接权限，`cancelDiscovery()` 要等拿到扫描权限后再调；取消发现时的权限错误也单独记，和 `connect()` 失败分开。旧权限模型下，连接和取消发现分别检查 `BLUETOOTH` 和 `BLUETOOTH_ADMIN`。

只有需要重新查找设备时才启动发现，设置截止时间和停止条件，记下 `scan_reason=reconnect`。经典蓝牙的 `startDiscovery()` 不接收过滤参数，应用可以在收到 `ACTION_FOUND` 时筛选设备，找到目标就停止发现。已有连接传输数据时也应避免发起发现，以免占用带宽。

开始发现前还要核对[蓝牙权限指南](https://developer.android.com/develop/connectivity/bluetooth/bt-permissions)中的位置权限要求。设备和应用目标都达到 API 31 时，若用扫描结果推断位置，需要 `ACCESS_FINE_LOCATION`；只有能保证不做此用途时，才可在 `BLUETOOTH_SCAN` 上声明 `neverForLocation`，这可能滤掉部分 BLE 信标。兼容旧系统时还要留意 Android 10 和 11 上后台服务发现设备所需的 `ACCESS_BACKGROUND_LOCATION`。

协议层这边，我们也要决定断线后的数据处理：

- 已写入只代表字节交了出去，远端是否已处理需要确认，重放决策等确认结果再做。
- 请求携带业务序号或幂等键，重连后由双方确认进度。幂等键是用于识别同一业务请求的唯一标识，使重复提交可以复用已有结果。
- 重复执行有风险的操作，需要先查询结果或让用户确认。
- 旧连接写队列中的任务留在旧 `connectionId` 里，不随新连接自动转移。

<!-- gracker-diagram: a271-07-retry-window-and-replay -->
![退避、扫描和重放共享会话预算](../../assets/diagrams/ch24/a271-07-retry-window-and-replay.png)

图：已写出只代表字节交了出去；幂等键或业务序号决定重放，重放有风险时先查询结果。

### 后台连续连接

只开一个后台线程不会提高进程的存活优先级。应用要在后台持续与外部设备传输数据时，可以按场景评估 `connectedDevice` 前台服务或配套设备管理器（Companion Device Manager，CDM）。

在 Android 14 及以上设备上，目标 API 34 及以上的应用使用[连接设备前台服务](https://developer.android.com/develop/background-work/services/fgs/service-types#connected-device)时，要在服务上声明 `android:foregroundServiceType="connectedDevice"`，并在清单中声明 `FOREGROUND_SERVICE` 和 `FOREGROUND_SERVICE_CONNECTED_DEVICE`。调用 `startForeground()` 前还要满足至少一项运行前提，已获授 `BLUETOOTH_CONNECT` 就满足其中一项。缺少服务类型权限或不满足运行前提可能抛出 `SecurityException`。[后台启动限制](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)对这项授权同样适用：在 Android 12 及以上设备上，目标 API 31 及以上的应用通常要先符合规定的例外条件，才能从后台启动前台服务。

[CDM 配对](https://developer.android.com/develop/connectivity/bluetooth/companion-device-pairing)从 API 26 起可用。建立关联不会自动建立 RFCOMM 连接。设计恢复流程时，要分清两类[设备事件](https://developer.android.com/reference/android/companion/DevicePresenceEvent)：经典蓝牙按设备连接和断开触发通知，低功耗蓝牙（BLE）可以通过扫描判断设备是否进入或离开范围。对端回到附近但尚未连接时，第一次重连指望不上经典蓝牙的连接通知，这种通知要等连上之后才有。

要观察已关联设备，先检查 `FEATURE_COMPANION_DEVICE_SETUP`，声明 `REQUEST_OBSERVE_COMPANION_DEVICE_PRESENCE`，并实现 `CompanionDeviceService`。[`CompanionDeviceManager`](https://developer.android.com/reference/android/companion/CompanionDeviceManager) 从 API 31 起提供 `startObservingDevicePresence(String)`。这个重载在 API 36 弃用；从 API 36 起改用 `startObservingDevicePresence(ObservingDevicePresenceRequest)`，通过 `onDevicePresenceEvent()` 接收事件。

进程重启后要重新核对连接条件，连接要用新建的套接字。EOF 语义、扫描和重连限制在前台服务下照旧生效。用户主动断开、连接权限撤销或预算用尽后，我们就停止连接任务和不再需要的前台服务。

<!-- gracker-diagram: a271-08-background-execution-and-permissions -->
![后台连续连接与蓝牙授权分别满足前提](../../assets/diagrams/ch24/a271-08-background-execution-and-permissions.png)

图：前台服务只改善执行条件，进程仍可能被停止，蓝牙权限、用户断开和重试预算照常生效。

## 性能与功耗监控字段

监控字段上，我们把 Bluetooth 套接字指标与 HTTP 指标分开，单独保留传输类型与失败阶段。每个事件记录原始耗时，分位数放到聚合系统里计算。`p50` 是中位数，`p95` 是 95% 样本不超过的值；两者都是多条样本的统计结果，单次事件里没有这两个字段。

下表按类别列出要记录的事件字段和各自用途。

| 类别 | 事件字段 | 用途 |
| --- | --- | --- |
| 版本 | `sdk_int`、`target_sdk`、`build_fingerprint_group` | 验证 Android 17 与目标 SDK 边界 |
| 连接 | `connection_id`、`socket_type`、`connect_duration_ms`、`connect_result` | 区分 RFCOMM、LE CoC 和连接阶段 |
| 读取 | `read_exit_reason`、`bytes_read`、`reader_lifetime_ms` | 发现 EOF 漏处理、异常和未退出线程 |
| 写入 | `write_bytes`、`write_duration_ms`、`write_result`、`queue_depth` | 观察流量控制、队列压力和失败 |
| 重连 | `attempt_index`、`backoff_ms`、`retry_stop_reason` | 检查退避与预算是否执行 |
| 扫描 | `scan_reason`、`scan_duration_ms`、`filter_present` | 与 11.4 的扫描功耗分析关联 |
| 系统 | `adapter_state`、`permission_state`、`app_importance`、`battery_saver` | 区分系统状态与传输失败 |

遥测指应用自动采集并上报的运行指标，其中 `connection_id` 用应用生成的短期随机标识。按设备族聚合时，优先上传非唯一的产品型号、固件大版本和粗粒度的 `build_fingerprint_group`。需要识别同一设备的重复事件时，可以用定期更换的密钥生成限于当前业务的短期标识。匿名单靠密钥轮换还不够，时间戳和型号等字段组合后仍可能[关联到同一设备](https://developer.android.com/identity/user-data-ids)。完整构建指纹、完整 MAC、设备名、广播负载和业务数据一律留在端上。

在 Android 10（API 29）及以上设备上，可以用 [Perfetto](https://developer.android.com/topic/performance/tracing) 查看线程调度，结合应用事件和 [`dumpsys batterystats`](https://developer.android.com/tools/dumpsys#battery) 的电量统计，核对断线后是否还有线程活动、唤醒锁、扫描或重连。采集前用支持 `--query` 的 `perfetto` 查询设备上可用的数据源；采集后再打开跟踪文件，确认有哪些蓝牙和电源轨道。数据源列表和轨道名清单是两回事，后者以打开跟踪文件后看到的为准；缺少某条轨道时，是否发生过扫描还下不了结论。

读观测数据时，我们把两种情况分开：没有业务数据，和读线程已经退出。空闲连接长时间阻塞在 `read()` 是正常形态，本地关闭后仍未退出、或连接换代后旧线程仍存活，才是需要告警的异常。

<!-- gracker-diagram: a271-09-disconnect-work-versus-idle -->
![空闲阻塞与关闭后残留线程要区分](../../assets/diagrams/ch24/a271-09-disconnect-work-versus-idle.png)

图：以用户关闭与代次划分观测范围；指标保留 socket_type 和失败阶段，与 HTTP 的 DNS、读取超时分开统计。

## Android 17 适配测试表

在 Android 17 设备上，先区分两种测试。验证框架分支时，我们要确认 RFCOMM 底层读取返回了负值，并且模块开关已启用；如果只能从应用侧观察断线，就检查读任务有没有退出、状态机有没有重复处理。单凭一次异常，还判断不了兼容性开关是否生效。

| 维度 | 覆盖项 | 通过标准 |
| --- | --- | --- |
| 目标 SDK | 36、37，无兼容性覆盖 | 满足上述分支条件时，目标 36 抛 `IOException`，目标 37 返回 `-1`；两者都结束读任务 |
| 兼容性开关 | 目标 36 强制启用、目标 37 强制禁用、重置默认值 | 每次切换后重新启动应用并建连；同样的负返回值在启用时转为 `-1`，禁用时转为 `IOException`，测试后清除覆盖 |
| 套接字类型 | RFCOMM、LE CoC | RFCOMM 处理新 EOF；LE CoC 原有 EOF 行为没有回归 |
| 本地关闭 | 用户断开、会话销毁 | 先记录意图再关闭，不自动重连；有读任务且分类时已看到关闭请求，读任务报告 `LocalClose` |
| 连接超时 | `connect()` 尚未完成时到期、连接成功后才收到超时事件 | 前者取消本次连接，按预算决定是否重试，不等待读任务退出事件；后者不关闭已建立的连接 |
| 远端与无线连接 | 对端关闭、对端进程退出、设备关机、距离与干扰 | `EndOfStream` 或 `IoFailure` 都能终止当前连接 |
| 连接换代 | 旧连接退出延迟到新连接成功之后 | 旧 `connectionId` 事件不能修改新连接状态 |
| Bluetooth 状态 | 手动关闭和重新开启适配器 | 关闭时停止连接与扫描，恢复后按业务意图决定是否连接 |
| 飞行模式 | Bluetooth 随飞行模式关闭、用户在飞行模式中重新开启 Bluetooth | 以实际适配器状态为准，不把飞行模式直接等同于 Bluetooth 关闭 |
| 权限 | 仅有连接权限、启动前拒绝、连接期间撤销、重新授权 | 缺扫描权限时不调用 `cancelDiscovery()`；缺连接权限时不循环请求或重连，恢复连接时创建新套接字 |
| 后台执行 | 进入后台、停止前台服务、进程被系统终止 | 状态与通知一致，恢复流程不复用失效套接字 |
| 写入阻塞 | 对端暂停读取、写队列达到容量限制 | 主线程不阻塞，截止时间和拒绝策略生效 |
| 协议分帧 | 半包、粘包、超长长度、校验失败 | 解析器不把一次 `read()` 当作一帧，错误路径可关闭会话 |

每个用例我们都记录设备 API 级别 `sdk_int`、应用目标 SDK `target_sdk`、兼容性开关状态、`connection_id` 和重试终止原因。有读任务时记录 `read_exit_reason`；若连接阶段就超时，记录 `connect_result` 和 `connect_duration_ms`，并未发生的读退出原因就留空。

## 与相邻章节的分工

11.4 节负责 Bluetooth 扫描、连接和功耗分析；我们只在断线扫描、重连预算和套接字线程处引用它，低功耗蓝牙（Bluetooth Low Energy，BLE）的扫描限制放到那一章讲。

24.5 节负责公网请求的弱网处理和重试预算。Bluetooth 套接字可以复用失败分类、安全重试规则和总时间预算，但错误仍需独立建模，与 HTTP 的 DNS、连接或读取超时分开归类。

26.10 节负责线上网络质量监控，Bluetooth 套接字在那里作为独立通道上报，原始事件保留 `socket_type`、`read_exit_reason`、`connection_id` 和 `retry_stop_reason`。

## 检查清单

我们按这份清单逐条对照：

- 用非空数组调用 `read(buffer)` 时处理正数字节数、`-1` 和 `IOException`；无参 `read()` 读到 `0` 时保留这个字节。
- 不把 `-1` 直接命名为远端正常关闭；本地关闭意图在 `close()` 前记录。
- `connect()`、`read()`、`write()` 都不在主线程或界面回调中执行。
- 取消协程或线程时会调用同一套接字的 `close()`，连接超时后若要重试，创建新套接字。
- RFCOMM 解析器支持半包、粘包和非法长度，不依赖单次 `read()` 划分消息。
- 写入使用有界串行队列，并记录写入耗时、队列深度和失败阶段。
- 每次连接使用新 `connectionId`，旧连接迟到事件不会覆盖当前状态。
- 重连有连接、次数、总时间、扫描和数据重放预算。
- 蓝牙关闭、连接权限撤销、用户断开和预算耗尽都会停止重连；调用 `cancelDiscovery()` 前单独检查发现权限。
- Android 17 / API 37 用例覆盖默认分支与兼容性开关对照，每次切换后重新建连。
- 遥测不上传完整 MAC、设备名、广播负载或业务数据。

## 全文小结

回到开头的问题：Android 17 在 `targetSdkVersion 37` 下让 RFCOMM 输入流在套接字关闭或连接丢失时返回 `-1`，`IOException` 路径仍要保留。`-1` 能证明的只有输入流结束，远端主动关闭要结合其他状态才能下结论。

可靠实现把本地关闭意图、EOF、I/O 失败和系统状态都转换成带 `connectionId` 的状态机事件：阻塞读写放在独立工作线程，取消动作通过 `BluetoothSocket.close()` 完成，协议解析负责消息定界，重连负责预算、幂等和后台执行条件。这样 Android 17 的返回值变化被限制在传输适配层，界面状态、重连和业务重放拿到的是同一个状态机给出的归因。
