---
title: Native Crash、堆栈回溯与符号化
chapter: '20.3'
section: '20.3'
section_title: Native Crash 分析与治理
status: finalized
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-13'
last_rework_at: '2026-12-13T09:36:17+08:00'
last_source_verified_at: '2026-12-13'
verification_scope_note: '按 android-17.0.0_r1 复核信号链、快照与退出顺序、CrashInfo、回溯与地址归一化、JNI 和 tombstone 补采；核对官方工具生命周期与符号上传限制。C++ 示例完成双 ABI 编译检查，ELF 拆分、strip 与离线符号化完成主机实验；未覆盖 Android 17 实机故障注入、OEM/SDK 共存或线上 Play 上传。'
last_verified_against: AOSP android-17.0.0_r1; Android Developers and Play Console official notices retrieved 2026-12-13; POSIX.1-2024; mooner 6379c6eecf76f04da9d80e7ff1b2a50a81eee5ac; NDK Clang 11.0.5 Android 29 compile checks and LLVM 20.1.7 offline ELF tests
last_idle_audit_at: '2026-11-22T14:40:02+08:00'
confidence: medium-high
consolidated_from:
- src/part5-app/ch20-stability/19-android17-signal-handler-debuggerd-migration.md
- src/part5-app/ch20-stability/09-stability-case-studies.md#案例二
- src/part5-app/ch20-stability/03-native-crash-governance.md
- src/part5-app/ch20-stability/16-native-stack-unwinding-symbolication.md
sources:
- type: aosp
  path: system/core/debuggerd/crash_dump.cpp
- type: aosp
  path: art/sigchainlib/sigchain.cc
- type: aosp
  path: art/runtime/fault_handler.cc
- type: aosp
  path: system/core/debuggerd/handler/debuggerd_handler.cpp
- type: aosp
  path: system/core/debuggerd/libdebuggerd/tombstone.cpp
- type: aosp
  path: system/core/debuggerd/tombstoned/tombstoned.cpp
- type: aosp
  path: system/unwinding/libunwindstack/Unwinder.cpp
- type: aosp
  path: external/google-breakpad/src/processor/simple_symbol_supplier.cc
- type: aosp
  path: external/google-breakpad/src/processor/basic_source_line_resolver.cc
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/ndk/guides/ndk-stack
- type: official
  path: https://developer.android.com/ndk/guides/memory-debug
- type: official
  path: https://developer.android.com/ndk/guides/gwp-asan
- type: official
  path: https://developer.android.com/ndk/guides/cpp-support
- type: official
  path: https://developer.android.com/build/include-native-symbols
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/libdebuggerd/tombstone.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/libdebuggerd/tombstone_proto.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/AndroidUnwinder.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/Unwinder.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/Elf.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/ElfInterface.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/RegsArm64.cpp
- type: aosp
  path: https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/AndroidVersions.md
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/platform/bionic/android_unsafe_frame_pointer_chase.h
- type: official
  path: https://developer.android.com/ndk/guides/debug
- type: official
  path: https://source.android.com/docs/core/tests/debug/native-crash
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/protocol.h
- type: aosp
  path: https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/proto/tombstone.proto
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_create.cpp
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker_debuggerd_android.cpp
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/jni/jni_internal.cc
- type: official
  path: https://developer.android.com/reference/android/app/ActivityManager
- type: official
  path: https://developer.android.com/ndk/guides/hwasan
- type: official
  path: https://developer.android.com/ndk/guides/asan
- type: official
  path: https://support.google.com/googleplay/android-developer/answer/9848633
- type: official
  path: https://pubs.opengroup.org/onlinepubs/9799919799/functions/longjmp.html
- type: official
  path: https://pubs.opengroup.org/onlinepubs/9799919799/functions/siglongjmp.html
tags:
  - native-crash
  - tombstone
  - signal
  - breakpad
  - symbolication
  - debuggerd
  - native
  - crash
related_chapters:
- '20.1'
- '20.2'
- '1.6'
- '20.11'
- '20.13'
- '4.5'
- '15.2'
- '15.10'
last_consolidated_at: '2026-08-24'
---

# Native Crash、堆栈回溯与符号化

Native Crash 是 C/C++ 等本地代码执行期间发生的致命崩溃。Java 异常通常还能沿 `Throwable` 传播；`SIGSEGV`、`SIGABRT` 等致命信号往往意味着本地代码状态已经损坏，应用没有可靠的进程内恢复机会。分析时我们要做的，是把信号现场、栈回溯、符号版本和对象生命周期串成同一条线索来看。

> 源码基线：Android 17 / API 37，AOSP `android-17.0.0_r1`。

为便于对照 tombstone、编译产物和命令输出，正文保留下表中的工具链原名：

| 术语 | 本文含义 |
|---|---|
| signal handler / disposition | signal handler 是信号到达时执行的处理函数；disposition 是内核为某个信号记录的处理方式，包括调用处理函数、执行默认动作或忽略 |
| fault address / allocator | fault address 是触发故障的内存地址；allocator 是负责申请和释放堆内存的分配器 |
| tombstone | Android 为 Native Crash 生成的崩溃转储，通常包含信号、寄存器、内存映射和线程调用栈 |
| frame / backtrace / unwind | frame 是一层函数调用；backtrace 是调用栈列表；unwind 是根据寄存器和展开信息恢复这些栈帧的过程 |
| symbolication / Build ID | symbolication 把模块地址还原为函数、文件和行号；Build ID 用于确认崩溃模块与符号文件来自同一次构建 |
| ABI / ELF / debug info | ABI 约定二进制接口和调用规则；ELF 是 Android `.so` 使用的二进制格式；debug info 保存源码行号等调试信息 |
| minidump | Breakpad、Crashpad 等采集器使用的紧凑二进制转储，保存线程上下文、模块表和选定内存 |

下文依次说明系统收集、tombstone 解读、离线符号化、线上监控和实验性故障隔离。我们把整条分析链从信号、寄存器、内存映射和 tombstone 开始铺开：先按栈展开规则恢复调用帧，再用匹配构建的符号和 Build ID 还原函数位置。这条链上任何一步版本不匹配，得到的都是错误堆栈。

## Native Crash 现场、采集与治理

拿到一次 Native Crash，第一件事是把现场拿全：信号为什么发生、系统替我们记下了什么、从哪里取。这一节沿信号、采集、tombstone、治理的顺序过一遍。

### 从致命信号到系统 tombstone

#### 从信号编号到根因

CPU、内核、运行库和应用代码都可能发出信号。读现场时，我们要把信号编号、表示具体原因的 `si_code`、fault address、崩溃指令、寄存器和 allocator 报告放在一起看。

| 信号 | 常见来源 | 容易误判的地方 |
|---|---|---|
| `SIGSEGV` | 未映射地址、权限错误、越界、释放后使用（use-after-free，UAF）、MTE 标签不匹配 | 非零大地址不能单独证明 UAF；也可能是越界、损坏指针或错误映射 |
| `SIGABRT` | `abort()`、未捕获 C++ 异常、`CHECK`/断言、allocator 主动终止 | 它常常是检测器发现错误后的结果，根因要看 abort message（终止原因文本）和上游栈 |
| `SIGBUS` | 文件映射越过当前文件大小、某些架构上的对齐或总线错误 | 不能在所有 ARM64 设备上都归为未对齐访问 |
| `SIGFPE` | 整数除零、溢出陷阱等算术异常 | IEEE 浮点除零通常产生 Inf（无穷大）或 NaN（非数值），不一定发出 `SIGFPE` |
| `SIGILL` | 非法指令、CPU 特性不匹配、代码页损坏 | 也可能由主动 trap 或错误函数指针跳转引起 |
| `SIGTRAP` | 断点、陷阱指令（trap）、调试和部分运行时诊断 | 不一定是业务代码主动崩溃 |

`si_code` 再往下细分：`SEGV_MAPERR` 表示地址没有有效映射，`SEGV_ACCERR` 表示映射存在但访问权限不允许。MTE（Memory Tagging Extension，内存标记扩展，也称内存标签扩展）、GWP-ASan（低开销抽样堆内存检测器）和 Scudo（Android 使用的强化堆分配器）还会在 tombstone 的 `Cause`、abort message 或专用字段里补充线索——具体归到哪一类错误，要从这些补充信息里定，信号编号只负责划出大类。

#### Android SignalChain 的平台处理与用户处理

我们在应用里注册的信号处理器，前面还隔着平台这一层：ART 的 [`sigchain.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/sigchainlib/sigchain.cc) 包装了 `signal`、`sigaction` 与 `sigprocmask`，平台接管的信号先交给 ART 等平台特殊处理器，再轮到应用注册的处理函数。关键结构有四条：

- 每个信号有一个 `SignalChain`；
- 内部 `special_handlers_` 是包含两个槽位的平台处理数组；
- `action_` 只保存一份用户 signal disposition，不会形成“应用处理器 1、2、3”这样的无界链表；
- 对平台接管的信号，包装后的 `sigaction` 更新保存的用户 action，不直接替换内核中的 SignalChain 处理器。

[`SignalChain::Handler()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/sigchainlib/sigchain.cc) 先尝试平台特殊处理器，再调用动态链接器（linker）与 debuggerd 暴露的 `android_handle_signal()`，之后才按保存的 `action_` 交给用户处理器。Recoverable GWP-ASan 是一个特殊分支：debuggerd 若已经完成报告并确认可恢复，`android_handle_signal()` 可以返回 `true`，SignalChain 随即返回；普通的致命故障在这条链上仍然是致命的。

所以，一个处理器在这套流程里排在哪，单凭注册时间推不出来；直接绕过 SignalChain 改写内核 disposition，还可能破坏 ART 隐式空检查、Recoverable GWP-ASan 和系统 tombstone。

<!-- gracker-diagram: a209-01-signalchain-dispatch -->
![SignalChain 先处理平台分支，再转用户 action](../../assets/diagrams/ch20/a209-01-signalchain-dispatch.png)

图：平台特殊处理器或 Recoverable GWP-ASan 分支可先消费信号；保存的用户 action 只有一份，注册顺序决定不了这条链的安全性。

#### debuggerd 的收集流程

动态链接器在早期调用 [`linker_debuggerd_init()`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/linker/linker_debuggerd_android.cpp)，把 allocator、GWP-ASan 和 crash detail 等额外崩溃详情回调交给 [`debuggerd_init()`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)。平台随后为致命信号安装 `debuggerd_signal_handler`。

下面的流程图按“进程内 / 进程外”拆开：崩溃进程内只完成最小入口动作，主要工作放到进程外。图里的 `ptrace` 指一个进程检查另一个进程线程与内存的机制，maps（内存映射表）记录进程的内存映射，protobuf 是一种结构化二进制编码。

```text
普通致命路径（先排除平台已处理的特殊或可恢复分支）
  → debuggerd_signal_handler（进程内保存 siginfo 与 ucontext）
  → 派生并 exec crash_dump32 或 crash_dump64
  → ptrace 读取线程与寄存器，并协作保留地址空间快照
  → 连接 tombstoned 取得输出文件描述符
  → libunwindstack 回溯，写入文本/protobuf tombstone
  → 通知 ActivityManager，并完成输出的保存与轮转
  → 恢复并重新交付致命信号，保留正确退出状态
```

[`debuggerd_handler.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp) 使用预先准备的 pseudothread（专用于崩溃协作的伪线程）栈，以 `_Fork()` 避开 `pthread_atfork` 回调，再 `exec` 启动 `crash_dump`。[`crash_dump.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp) 通过 `ptrace` 读取线程现场，再通知 pseudothread 经两次 `clone()` 留下地址空间快照。快照建立后可解除原进程各线程的 `ptrace` 暂停，但普通致命路径的信号处理器仍会等待转储完成，之后才重新投递致命信号。

进程内处理器仍运行在约束严格的信号处理上下文里，到这里能安全执行的只有一小组合法的安全操作，所以主要工作都放到了进程外完成。

`crash_dump` 还会连接 `/data/system/ndebugsocket` 通知 ActivityManager。Native Crash 走的是这条系统路径，应用自己装的 Java `UncaughtExceptionHandler` 覆盖不到这里。


##### 动态链接器接入与 Runtime APEX 装配差异

动态链接器负责尽早把 allocator、GWP-ASan、crash detail 等回调接入 debuggerd，tombstone 则由后续组件生成。Runtime APEX 的组合会影响接入代码所在文件和条件分支，这是平台内部的装配差异；应用若沿 linker 私有 `soinfo`、debuggerd 私有处理器或 ART 特殊处理器拼出自己的崩溃链，稳定性没有任何保障。

我们评审平台差异时，沿“linker 注册入口 → debuggerd 处理器 → crash_dump → tombstoned”逐段核对，并固定 Android 源码标签与模块 Build ID；同名函数或某个偏移存在，本身证明不了厂商构建具有相同 ABI（应用二进制接口，例如 `arm64-v8a`）。

##### 备用信号栈（alternate signal stack，也称 altstack）与 pseudothread 栈各有用途

`SA_ONSTACK` 让致命信号处理器切换到当前线程事先安装的备用信号栈（alternate signal stack，altstack）上运行，应对的是线程栈损坏或接近耗尽的现场。debuggerd 预留的 pseudothread 栈则专供崩溃转储协作使用，前后设置了不可访问的保护页（guard page）。Linux 内核不会因为设置 `SA_ONSTACK` 就自动分配备用栈；Bionic 的实现里，常规 `pthread` 的 `__pthread_start()` 会经 `__init_additional_stacks()` 调用 `__init_alternate_signal_stack()`，为新线程配置带保护区的备用栈，见 [`pthread_create.cpp`](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/bionic/pthread_create.cpp)。所以业务线程有没有备用栈，取决于它是怎么创建的，非标准创建路径与其他 SDK 覆盖配置仍要逐线程检查。

自研采集器若依赖 altstack，必须明确谁安装、谁恢复、大小如何按 ABI 验证，以及与其他 SDK 共存时是否覆盖旧配置。把 debuggerd 的 pseudothread 栈大小照搬成业务 `sigaltstack()` 参数没有依据。


##### CrashInfo 进程间协议与地址标签位

崩溃进程和 `crash_dump` 之间，靠平台私有的 CrashInfo 二进制布局传递最小现场。动态可执行文件路径在 Android 17 使用 v4，静态可执行文件路径使用 v1，发送端和接收端随平台版本配套；源码还明确说明，布局变化不一定递增这个版本号。所以 v4 这个数字，我们只拿它看两端是否配套；字段布局要回到源码核对，其中的字段和内部信号编号也不写死在应用代码里，见 [`debuggerd_handler.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp#503)。

debuggerd 的注册标志包含 `SA_EXPOSE_TAGBITS`，允许内核在支持时保留 fault address 的地址标签信息，MTE/GWP-ASan 报告的可读性因此受益；普通 `SIGSEGV` 的内存错误根因，还得从别的线索里找。Recoverable GWP-ASan 和 permissive MTE（可重试的宽松模式）只有在平台确认并完成报告的特定分支才可能返回；Crash SDK 凭地址形态自行决定吞掉信号或继续执行，是在替平台做决定。

### Tombstone 逐层解读

#### 文件、轮转与可访问性

采集完成后，tombstone 交由 [`tombstoned`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/tombstoned/tombstoned.cpp) 保管：`/data/tombstones/tombstone_<slot>` 与对应的 `.pb` 都归它分配。保留数量由 `tombstoned.max_tombstone_count` 控制，AOSP 默认保留 32 组产物；设备厂商可以调整该属性，固定槽号与长期保留都要按设备实际配置确认。

生产应用通常没有直接遍历 `/data/tombstones` 的权限，能走的入口有下面几条：

- 可调试设备、取得 root（最高系统权限）的环境，或 bugreport（系统错误报告）中的系统 tombstone；
- Play Console、设备厂商后台或稳定性 SDK 提供的 Native Crash 报告；
- API 30+ 的 `ActivityManager.getHistoricalProcessExitReasons()`；
- API 31+ 对 `REASON_CRASH_NATIVE` 调用 [`ApplicationExitInfo.getTraceInputStream()`](https://developer.android.com/reference/android/app/ApplicationExitInfo)，读取 tombstone protobuf。

`getTraceInputStream()` 可能因全局循环缓冲轮转或记录缺失返回 `null`，读取时还可能抛出 `IOException`。查询其他 UID 的记录需要 `DUMP` 权限，普通应用应以自己的记录为采集范围。对 `REASON_CRASH_NATIVE` 返回的是 protobuf，不是文本 tombstone；Android 17 可对照固定标签的 [`tombstone.proto`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/proto/tombstone.proto) 解析，限制输入大小，并在使用后关闭流。`adb shell dumpsys dropbox`、bugreport 这类入口属于调试或受权限约束的系统入口，和普通线上应用的采集 API 是两回事。

#### 一份最小 tombstone

下面的示例只展示字段关系，地址和模块名均为示意值。

```text
*** *** *** *** *** *** *** *** *** *** *** *** *** *** *** ***
ABI: 'arm64'
Timestamp: 2026-07-20 10:30:00.123456789+0800
pid: 18421, tid: 18477, name: RenderWorker  >>> com.example.app:worker <<<
signal 11 (SIGSEGV), code 1 (SEGV_MAPERR), fault addr 0x10
Cause: null pointer dereference
    x0  0000000000000000  x1  0000007fc1234560
    x29 0000007fc1234700  x30 0000007123456870
    sp  0000007fc12346c0  pc  0000007123456810

backtrace:
      #00 pc 0000000000012810  /data/app/.../lib/arm64/libcodec.so
          (codec::Frame::width() const+16) (BuildId: 8f...)
      #01 pc 0000000000014a44  /data/app/.../lib/arm64/libcodec.so
          (codec::Decoder::decode()+196) (BuildId: 8f...)
```

`>>> ... <<<` 标识的是进程 cmdline，常与包名或 `package:process` 相似；要确认具体进程，还是以 cmdline 和 `processName` 为准。PID 是进程编号，TID 是线程编号，`pid == tid` 通常表示进程主线程。

#### 头部、寄存器与调用栈

我们按下面的顺序读这些字段：

1. **ABI、时间、进程与线程**：决定使用哪套构建产物和运行环境。
2. **signal、`si_code`、fault address、`Cause`**：给出错误类别和检测器补充的信息。
3. **abort message**：`SIGABRT` 时常比 fault address 更有价值。
4. **寄存器**：`pc` 指向当前指令，`sp` 指向当前栈顶；ARM64 的 `x30` 常用作链接寄存器（link register），`x29` 常用作帧指针（frame pointer）。
5. **backtrace 与 maps**：每帧的 relative pc、模块、函数、Build ID 和映射信息共同用于符号化。
6. **其他线程、栈内存转储（stack dump）与故障地址附近内存（memory near）**：用于寻找锁等待、线程所有者、损坏指针、带标签指针（tagged pointer）和上下文。

ARM64 ABI 规定函数入口的前八个整数或指针参数通常使用 `x0-x7`，但崩溃可能发生在函数中部，编译器早已复用这些寄存器。`x0 == 0` 离“第一个源码参数为空”的结论还差一步验证。同理，`x30` 在优化、叶函数或异常展开中也不一定等于可靠调用者；应优先采用经过 unwind metadata 验证的 backtrace。


tombstone 的 `pc` 列通常是模块相对地址，可能还伴随非零的 map offset 或 load bias，这两个修正量在地址归一化一节展开。手工计算时要读同一份 maps；更稳妥的方式是把完整 tombstone 交给 `ndk-stack`，或使用报告中明确标出的 relative pc。把进程绝对 `pc` 原样传给 `addr2line`，经常会得到错误结果。

#### 栈内存转储的可信度

stack dump 是对原始栈内存的解释结果。某个值“看起来像代码地址”只能形成候选线索，因为：

- 栈上会残留已经返回的地址；
- 普通整数也可能落在模块地址范围；
- 栈破坏后 `sp` 和保存寄存器可能都不可信；
- 指针认证（pointer authentication）、带地址标签的指针与编译优化都会改变表象。

候选地址与 maps、Build ID、控制流和其他线程的信息对得上，我们才把它纳入调用关系。

### 区分栈回溯（unwind）与符号化（symbolication）

#### Unwind：从现场恢复栈帧

tombstone 里的 backtrace 由 `libunwindstack` 根据寄存器、maps、进程内存和 unwind metadata 恢复。它使用 DWARF CFI（Call Frame Information，调用帧信息，即调用帧恢复规则，通常位于 `.eh_frame` 或 `.debug_frame`）、ARM EHABI（32 位 ARM 的异常处理 ABI）的 `.ARM.exidx`，并结合 JIT（Just-In-Time，即时编译）/Dex 信息识别相应栈帧；这里的 CFI 与 Control Flow Integrity（控制流完整性保护）不同。

Frame pointer 链是另一种回溯方法，常用于 GWP-ASan 分配/释放栈记录和支持 FP 模式的采样器。Android 17 arm64 的系统 `libunwindstack` 在常规展开失败时可尝试从 LR 恢复 PC，**并不沿 X29 遍历完整 FP 链**，见 [`Unwinder.cpp`](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/Unwinder.cpp#236) 与 [`RegsArm64.cpp`](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/RegsArm64.cpp#88)。因此，保留 FP 对相应工具的采样有帮助；系统 tombstone 的 CFI 截断，靠它补救是保证不了的。

“EH”即 Exception Handling。`.eh_frame` 原本服务于异常展开，里面存放的 CFI 在 Crash 回溯时照用，谈不上是另一套独立或必然更快的算法。Frame pointer 的遍历规则较简单，但能否得到完整栈取决于架构、编译选项、尾调用、栈损坏和生成代码。

| 信息来源 | 优点 | 主要限制 |
|---|---|---|
| DWARF CFI / ARM EHABI | 优化构建也能描述寄存器恢复规则 | 元数据可能缺失、损坏或被错误裁剪（strip） |
| Frame pointer | 读取规则简单，适合低开销采样与部分 allocator 记录 | 编译时省略帧指针、尾调用或栈破坏都会导致截断 |
| 启发式栈扫描（stack scan） | unwind 失败后提供候选地址 | 误报高，不能作为精确调用栈 |

#### Symbolication：从栈帧地址找到源码

符号化要求模块身份和地址同时正确：

<!-- gracker-diagram: a209-05-unwind-symbolication -->
![先恢复调用帧，再用匹配符号恢复源码](../../assets/diagrams/ch20/a209-05-unwind-symbolication.png)

图：Unwind 恢复调用关系，symbolication 解释地址；符号再完整，也补不回设备端已经丢失的调用帧。

- ABI、Build ID、模块文件必须匹配；
- 使用保留符号的 ELF（Executable and Linkable Format，可执行与可链接格式），或使用从该 ELF 同次构建产生的独立符号文件；
- 地址必须转换为模块能够理解的相对虚拟地址（relative virtual address）；
- 源码、编译器、优化、LTO（Link Time Optimization，链接时优化）和 split-debug（调试信息拆分）配置要与发布构建对应。

下面的命令用于核对 Build ID、单地址解析和整份 tombstone 批处理。

```bash
llvm-readelf --notes path/to/unstripped/libcodec.so

llvm-addr2line \
  --functions --demangle \
  --exe=path/to/unstripped/libcodec.so \
  0x12810

ndk-stack \
  -sym path/to/intermediates/cxx/Release/hash/obj/arm64-v8a \
  -dump path/to/tombstone.txt
```

这三条命令各有要核对的地方：`llvm-readelf` 的 Build ID 必须与 tombstone 模块帧一致。`llvm-addr2line` 的输入示例使用报告中的 relative pc。`ndk-stack` 要指向按 ABI 分类、保留符号的 `.so` 目录，从日志复制 tombstone 时还要保留开头的星号分隔行。AGP 中间目录会随版本变化，应从构建任务产物或官方 [ndk-stack 文档](https://developer.android.com/ndk/guides/ndk-stack)确认，脚本里写的路径也要跟着版本更新。

### Breakpad `.sym` 与 minidump（保存寄存器、线程栈和模块信息的紧凑崩溃快照）离线符号化

#### tombstone 与 minidump 两种产物

系统链路之外，应用级收集器走的是另一条离线路径：系统 debuggerd 生成 tombstone，Breakpad/Crashpad 一类收集器通常生成 minidump。我们先看这两种产物的差别：字段和格式都不同，minidump 保存线程上下文、模块表和选定内存。

Breakpad 在开发机运行的工具 `dump_syms` 会从匹配的 ELF 与 debug info 生成文本 `.sym`。常见记录为：

| 记录 | 关键字段 |
|---|---|
| `MODULE` | 操作系统、架构、模块唯一标识（module identifier）、模块名 |
| `FILE` | 文件编号与源码路径 |
| `FUNC` | 地址、范围大小、参数区大小、函数名 |
| 行记录 | 地址、范围大小、源码行、文件编号 |
| `PUBLIC` | 地址、参数区大小、公开符号名 |
| `STACK CFI` | 指定地址范围的栈恢复规则 |

module identifier 以同一版 `dump_syms` 输出的 `MODULE` 行标识为准，原样作为目录键，并与 minidump 处理器的标识规则保持一致。

下面的目录展示 `SimpleSymbolSupplier` 默认文件系统布局。

```text
symbols/
  libcodec.so/
    <module-identifier>/
      libcodec.so.sym
```

`<module-name>/<module-identifier>/<module-name>.sym` 三层都参与查找。模块同名但构建不同，必须落在不同标识目录。

<!-- gracker-diagram: a209-07-breakpad-artifacts -->
![Minidump 和 Breakpad .sym 是配对的离线产物](../../assets/diagrams/ch20/a209-07-breakpad-artifacts.png)

图：dump_syms 从匹配 ELF 生成 .sym；符号目录键原样使用其 MODULE 标识，自行截断或同名替代都不可取。

#### `minidump_stackwalk` 的处理步骤

1. 解析 minidump 中的线程、异常和模块列表；
2. 用模块名与 module identifier 请求对应 `.sym`；
3. 以模块装载基址（module base）与栈帧地址计算模块相对地址；
4. 用 `STACK CFI` 等记录恢复更多栈帧；
5. 用 `FUNC`、`PUBLIC`、行记录还原函数、文件和行号。

AOSP Breakpad 的 [`SimpleSymbolSupplier`](https://android.googlesource.com/platform/external/google-breakpad/+/refs/tags/android-17.0.0_r1/src/processor/simple_symbol_supplier.cc) 实现目录查找，[`BasicSourceLineResolver`](https://android.googlesource.com/platform/external/google-breakpad/+/refs/tags/android-17.0.0_r1/src/processor/basic_source_line_resolver.cc) 完成地址到符号和行号的解析。

Breakpad 客户端还要处理信号上下文之外的采集流程，远比“在 signal handler 中调用 `libunwind` 并拼出完整栈”复杂。成熟实现会尽量缩短信号上下文内的工作，并用受控的 `clone`/`fork`、预分配状态或进程外处理器生成转储。Crashpad 进一步使用独立处理器进程，但 Android 集成仍有信号入口、进程权限、`ptrace`、启动时机和设备厂商兼容问题。

#### 符号文件治理

每次发布至少归档以下对象：

- 最终 APK/AAB 和版本、渠道、ABI 清单；
- 每个发布 `.so` 的 Build ID；
- 保留符号的 ELF、拆分出的 debug info 或 Breakpad `.sym`；
- 编译器、NDK、AGP、LTO 和符号裁剪配置；
- 第三方 Native SDK 的版本与供应商符号获取方式；
- 产物哈希、访问权限和保留策略。

上传 Play 的应用可以配置 `android.buildTypes.release.ndk.debugSymbolLevel`。`SYMBOL_TABLE` 提供函数名，`FULL` 还提供文件和行号；具体体积限制与配置以 [官方 Native debug symbols 文档](https://developer.android.com/build/include-native-symbols)为准。自建服务也应以 Build ID 为主键，版本号只作检索维度。

符号化服务需要记录“未找到模块”“module identifier 不匹配”“只有函数无行号”“unwind 失败”等状态。看到返回 `??`，我们先查地址换算、ABI、符号包或 module identifier 这几处，它们出错时和业务库缺符号给出的是同一个结果。

### 常见崩溃模式与排查顺序

#### 排查顺序与系统侧记录

有了前面的字段与工具，排查可以按固定顺序展开：

1. 核对应用版本、ABI、进程、线程和 Build ID；
2. 读取 signal、`si_code`、`Cause`、abort message 和 allocator 报告；
3. 符号化崩溃线程，再看其他线程；
4. 将 fault address 放回 maps，判断映射、权限和地址标签；
5. 检查寄存器与相关内存，但留在 ABI 和优化允许的范围之内；
6. 用能复现该类错误的内存检查器（sanitizer（在运行时检测内存错误等问题的工具））、MTE 或 allocator 工具验证假设。

#### `SIGSEGV`：空指针、越界与悬空指针

排查 `SIGSEGV` 时，我们对照下面几条线索：

- fault address 为 0 或较小偏移，常见于空基址（null base）加字段偏移，但也要用崩溃指令确认读取了哪个基址寄存器；
- 地址位于对象邻近区域，可能是堆或栈缓冲区越界；
- 地址曾有效但当前未映射，可能是 UAF、`munmap` 后访问或损坏指针；
- `SEGV_ACCERR` 常见于写只读页、执行不可执行页或访问保护页；
- MTE/GWP-ASan 报告若给出分配栈与释放栈，比仅凭地址形态的猜测更可信。

`pc` 落在 `libart.so`，离“JNI 错误”这个结论还远：它也可能是 Java/Native 过渡、GC、类链接、运行时检查，或只是本地内存破坏后的受害位置。这时我们要看相邻的应用 Native 栈帧、JNI 调用、CheckJNI/allocator 报告和可复现性。

#### `SIGABRT`：谁主动判定状态不可接受

从 abort message 向上查找触发者：

- libc/Scudo（Android native 内存分配器）/GWP-ASan 检测到重复释放、无效释放或堆内存损坏；
- `std::terminate` 处理未捕获 C++ 异常或违反 `noexcept` 承诺的异常；
- `CHECK`、断言、fdsan（文件描述符生命周期检查，用于检测文件描述符误用）、FORTIFY（libc 边界强化检查）或 JNI 检查失败；
- 应用或 SDK 显式调用 `abort()`。

[`C++ library support`](https://developer.android.com/ndk/guides/cpp-support) 文档说明：CMake 与独立工具链默认启用 C++ 异常，`ndk-build` 默认关闭；自定义构建系统还要看编译和链接参数。所以“NDK 默认 `-fno-exceptions`”这句笼统的结论可以放下了。启用异常后，在 Native 一侧未捕获的异常仍可能进入 `std::terminate`；禁用时，含 `throw` 的代码通常编译不过。

#### `SIGBUS`：文件映射生命周期与对齐

访问 `mmap` 文件时，如果底层文件被截短，读取仍在原映射范围但已经超出新文件末尾的页可能触发 `SIGBUS`。排查时要记录 inode（内核中的文件身份标识）与文件长度、映射起点和长度、截短或替换文件的时序，以及多进程写入者。

对齐约束取决于架构、指令和访问类型。原子对象、SIMD（单条指令并行处理多个数据）指令、紧凑布局的 packed struct 与来自网络或文件的强转指针都值得检查；把所有 ARM64 `SIGBUS` 归为未对齐访问，会漏掉映射生命周期这类常见根因。

#### JNI 边界

JNI 诊断至少覆盖：

- 静态命名的 JNI 方法找不到对应符号，通常会触发 `UnsatisfiedLinkError`。`RegisterNatives` 找不到匹配方法或目标方法未声明为 native 时，Android 17 ART 会抛出 `NoSuchMethodError` 并返回 `JNI_ERR`，见 [`jni_internal.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/jni/jni_internal.cc#2815)。注册返回值和 pending exception 都要检查。注册成功了，C/C++ 函数指针的签名也未必正确，错误签名仍可能在调用时崩溃；
- 每次 JNI 调用后是否存在待处理的 Java 异常（pending exception）。有异常时继续调用多数 JNI API 会扩大问题；
- 局部引用、全局引用和弱全局引用的生命周期是否正确。局部引用容量是实现和上下文相关限制，不使用固定“512 个”作为跨版本契约；
- `jobject` 是受 GC 管理的句柄，解引用成稳定的 C++ 对象地址、或跨线程裸存，都靠不住；
- `GetPrimitiveArrayCritical`、字符串指针和直接缓冲区（direct buffer）地址是否遵守持有期限；
- C++ 异常是否在 JNI 导出函数内就转换成 Java 异常或错误结果，止步于 C ABI/JNI 这条线的 Native 一侧。

`PushLocalFrame`/`PopLocalFrame` 和 `DeleteLocalRef` 用于约束循环中的局部引用；调试构建开启 CheckJNI 能更早暴露错误。相关基础见 [1.6 JNI、NDK 与 Bionic 原生运行时性能](../../part1-fundamentals/ch01-architecture/06-jni-ndk-bionic-performance.md)。


### 用内存工具验证地址假设

地址形态只能形成假设，我们还要靠内存工具验证结论。各工具的适用阶段与限制如下：

| 工具 | 适合阶段 | 能发现什么 | 关键限制 |
|---|---|---|---|
| Recoverable GWP-ASan | Android 14+ 线上抽样 | 部分堆 UAF 与堆缓冲区越界，并写入 Native Crash 报告 | 抽样率低；报告后继续运行不代表内存状态安全 |
| HWASan | 自动化测试、团队内部真实使用测试（dogfood） | 堆或栈越界、UAF 等，并提供分配栈和释放栈 | NDK r21 / Android 10 起支持，仅 64 位 Arm；运行方式取决于系统版本，CPU、内存和包体开销高 |
| MTE | 支持硬件上的测试与受控线上策略 | 检测地址标签不匹配，帮助发现和缓解内存破坏 | 仅 64 位且依赖硬件、系统与构建策略，存在漏检概率 |
| ASan | HWASan 不适用的旧设备或遗留环境 | 多类地址错误 | 官方自 2023 年起不再支持，可能存在未修复问题，打包和运行开销高 |
| malloc debug | 可调试构建与专项复现 | 分配回溯、保护区和内存填充值等 allocator 诊断 | 启动配置和开销取决于选项，不适合作为通用线上方案 |

Android 14+ 未显式配置时，约 1% 的应用启动会启用 [Recoverable GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan)。每次启动最多生成一份这类报告，随后关闭该进程的 GWP-ASan。报告后进程可以继续，但官方明确说明后续行为没有定义；团队仍应高优先级修复。自定义 `SIGSEGV` 处理器不会收到这类故障的回调，所以 APM（Application Performance Monitoring，应用性能监控）那边“没有捕获”，和这份报告并不冲突。

工具选择与当前命令以 [Memory error debugging and mitigation](https://developer.android.com/ndk/guides/memory-debug)、[GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan) 和 [HWASan](https://developer.android.com/ndk/guides/hwasan) 为准，具体条件我们分开说。Android 14+ 的 HWASan 应用可通过按 `arm64-v8a` 打包的 `wrap.sh` 在普通系统镜像上测试，要求可调试 APK 和当前 NDK；该方式与 `android:useAppZygote` 不兼容。Android 13 及更早版本，或必须保留 App Zygote 时，应按官方 Setup Instructions 配置 HWASan 系统镜像。

使用 C++ 标准库的 HWASan 测试构建要选 `c++_shared`，`c++_static` 排除在外；[ASan 文档](https://developer.android.com/ndk/guides/asan)还明确警告，`libc++_static` 与 C++ 异常处理不兼容。上面这些构建、打包和运行条件，一条 `setprop wrap.<package>` 命令覆盖不了。


### 线上 Native Crash 采集方案

我们自己搭采集链路之前，先看清每种方案能拿到什么、拿不到什么：

| 方案 | 拿到的记录 | 优势 | 限制 |
|---|---|---|---|
| 系统 tombstone / bugreport | 系统完整文本或 protobuf、线程、maps、allocator 信息 | 与平台 Crash 流程一致 | 生产应用不能直接读取目录；保留数量与获取权限有限 |
| `ApplicationExitInfo` | API 30+ 退出元数据，API 31+ 可取 Native tombstone protobuf | 可在下次启动补采集，覆盖进程内 SDK 来不及完成的场景 | 非实时；输入流可能为 `null`，必须去重 |
| Google Play / 设备平台 | 聚类、受影响用户与设备维度 | 无需自建信号处理器 | 数据条件、延迟、符号上传与上下文受平台约束 |
| Breakpad / Crashpad / 托管 SDK | minidump、业务轨迹（breadcrumb）、服务端符号化 | 可控制上下文和告警 | 信号处理器兼容、隐私、成本、符号和版本维护 |
| 自研 `sigaction` | 自定义固定大小的最小记录 | 代码入口少 | 容易破坏平台处理器、遗漏 tombstone，或在信号处理上下文中再次崩溃 |

建议把系统与 SDK 记录按进程启动 ID、时间、信号、TID、Build ID 和关键栈帧去重，同时保留来源字段。SDK minidump 与 `ApplicationExitInfo` tombstone 提供互补的信息，应同时保留并关联。


#### Signal handler 里允许做什么

POSIX 信号处理上下文中只能调用 async-signal-safe 操作，即标准明确允许在异步信号处理器中调用的小范围函数。工程上我们还要再收紧一些，具体做法是：

- `malloc/new`、`free/delete`、`std::string`、iostream、普通日志格式化和大多数 libc 高层函数，都留在信号上下文之外；
- JNI、ART、数据库、网络栈和业务锁同样留在上下文之外；
- 可能已被当前线程持有的互斥锁（mutex）也在其列；
- 使用预分配内存、固定大小结构、原子状态和已经打开的文件描述符（fd）；
- 处理重入、嵌套信号、多个线程同时故障、备用信号栈和写入中断；
- 保存并正确恢复或转发原 action、信号屏蔽集（signal mask）与 `SA_SIGINFO` 等语义。

通过 `dlopen("libc.so") + dlsym("sigaction")` 绕过 ART 包装层，APM 处理器是否被调用就没了保证。Android 的 SignalChain 自己就用类似方式寻找真实 libc 符号，以保护平台先行处理；应用再次绕过会直接竞争内核 disposition。若处理器消费信号、转发错误或返回到同一条故障指令，系统 tombstone 可能缺失，进程也可能陷入重复信号。

自研前应评估成熟 SDK 是否已经处理 Android 版本、处理器顺序、备用信号栈、恢复默认 disposition 和重新投递信号。任何自研实现都要在 Android 10～17、各 ABI、MTE/GWP-ASan、多个 SDK 共存和 [16 KB 页大小设备](https://developer.android.com/guide/practices/page-sizes)上做故障注入。

#### 多个 Native Crash 采集器的冲突验证

接入第二个采集器后缺少堆栈时，我们先沿链路逐段确认：现场是否生成、文件是否完整、符号是否匹配、上传与解析是否成功；原始产物和 Build ID 均无误后，再回头检查 signal disposition 是否被处理器覆盖。

内核对每个信号维护一份 disposition，直接到达 libc/内核的后一次 `sigaction()` 会替换前一次，并通过 `oldact` 返回旧值。ART 已接管的信号则不同：经过 SignalChain 包装层的调用更新或查询的是它保存的用户 action，内核入口仍由 SignalChain 管理。保存旧处理器不会自动形成安全调用链：`SIG_DFL`、`SIG_IGN`、`SA_SIGINFO`、线程信号屏蔽集、重复进入、altstack 和重新投递都必须保留原语义。两个闭源 SDK 都试图独占崩溃链控制权时，很难证明组合正确。

下面的只读探针只适合可调试构建的集成测试，调用点放在各 SDK 初始化前后，避开致命信号处理器：

```cpp
struct HandlerSnapshot {
  int flags;
  uintptr_t entry;
};

int SnapshotHandler(int signo, HandlerSnapshot* out) {
  struct sigaction current = {};
  if (sigaction(signo, nullptr, &current) != 0) return errno;

  out->flags = current.sa_flags;
  out->entry = (current.sa_flags & SA_SIGINFO)
      ? reinterpret_cast<uintptr_t>(current.sa_sigaction)
      : reinterpret_cast<uintptr_t>(current.sa_handler);
  return 0;
}
```

函数地址受 ASLR（Address Space Layout Randomization，地址空间布局随机化）影响，只用于同一进程内比较。对 ART 已接管的信号，探针读到的是保存的用户 action，见 [`sigchain.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/sigchainlib/sigchain.cc#579)；内核入口是否仍然完好、SDK 内部串接了哪些处理器，探针都回答不了。所以即使查询结果符合预期，也必须用行为结果验收。我们推荐让一个组件负责致命 Native 信号，其他 SDK 关闭 Native 捕获，只保留 Java、性能或上传能力；依赖升级后重跑冲突测试。

每个支持的 ABI 和主要 Android 版本至少注入 `abort()`、空指针读写、栈溢出、多线程同时故障，以及设备支持时的 MTE/GWP-ASan 错误。通过标准同时覆盖应用产物、`ApplicationExitInfo`、系统 tombstone、离线符号化和服务端接收。缺少其中一项时，把失败阶段标出来。笼统的一个“堆栈完整率”只会掩盖原因。

### 线程级跳转恢复点的适用范围

#### `sigsetjmp` / `siglongjmp` 能做什么

`sigsetjmp(env, 1)` 保存当前线程的寄存器上下文和 signal mask；同一线程后续调用 `siglongjmp` 可以回到仍然存活的保存点。它只改变控制流，不会修复内存或恢复已经损坏的状态。

要满足的最低条件包括：

- `sigjmp_buf` 属于当前线程，保存点所在栈帧尚未返回；
- 跳转目标必须是预先设计的错误出口，原任务随即终止；
- 不依赖跳过区间内应执行的 C++ 析构等清理；
- 不假设业务锁、allocator、JNI、TLS（Thread-Local Storage，线程局部存储）或全局状态仍一致；
- 只处理经过严格限定的同步故障，其他信号仍交给系统。

非局部跳转不会执行通常的 C++ 异常栈展开；若跨越本应执行非平凡析构的自动对象，会落入 C++ `setjmp`/`longjmp` 的未定义行为范围，这已经超出少做一次清理的范畴。自动变量也受这些跳转语义限制，见 [C++ 标准草案的限制](https://eel.is/c++draft/csetjmp.syn)。若故障来自堆内存损坏、栈破坏或错误函数指针，跳回后继续使用同一进程可能造成数据损坏、死锁，或稍后在无关位置崩溃。

[POSIX `longjmp`](https://pubs.opengroup.org/onlinepubs/9799919799/functions/longjmp.html) 还规定：若信号打断了非 async-signal-safe 函数，处理器经非局部跳转离开后，再调用非 async-signal-safe 函数会产生未定义行为；[`siglongjmp`](https://pubs.opengroup.org/onlinepubs/9799919799/functions/siglongjmp.html) 同样受此限制。因此，回到保存点并不表示可以恢复普通日志、JNI、内存分配或线程清理操作。对做不到严格控制故障位置和跳转后路径的业务，独立进程隔离更容易明确失败后的处置范围。

#### mooner `prevent_pthread_crash` 的适用范围

[TestPlanB/mooner](https://github.com/TestPlanB/mooner) 的 [`prevent_pthread_crash.c` 示例](https://github.com/TestPlanB/mooner/blob/6379c6eecf76f04da9d80e7ff1b2a50a81eee5ac/mooner-core/src/main/cpp/prevent_pthread_crash.c) 用 ByteHook 代理 `pthread_create`，在线程入口函数（start routine）外层保存 `sigjmp_buf`，试图在目标线程故障时跳回包装函数（wrapper），避开进程崩溃。

它适合当作研究样本，离通用线上容错还有距离：

- 该示例把 `sig_env` 和 `handleFlag` 定义为进程级 `static` 全局变量，多条线程会共享并覆盖跳转上下文。其 JNI 初始化里的 `sigaltstack()` 也只改变调用线程，不会为之后 Hook 到的每个工作线程安装示例的 128 KB 栈；
- 包装函数声明返回 `void*`，却丢弃了原线程入口的返回值，末尾也没有返回结果，线程退出这一步算不上做对了；
- 代理 `pthread_create` 只能覆盖经指定 Hook 点创建、并在包装函数内执行的任务；
- `siglongjmp` 可能跳过被跨越栈帧中的锁释放、RAII（用对象生命周期自动清理资源）析构与显式 JNI 清理。跳转只改变控制流，退出与清理仍要走完整协议；
- 故障已经破坏共享堆或全局状态时，靠结束单个线程恢复不了进程一致性；
- 若转发旧 signal action、恢复 disposition 或重新投递不完整，会干扰 debuggerd。

若仍要研究这类跳转，应把实验放在可丢弃的独立进程中，并由未故障的宿主负责停止投递新任务、收集已有记录和重建进程。只把任务放进无共享可变状态的工作线程，allocator、运行库和进程级状态是否安全，仍然要另外证明。示例在跳回后附加到 JVM、执行普通日志和 Java 回调，同样必须受上面的非局部跳转限制约束；线程是否已恢复，得另找依据。


#### ByteHook、shadowhook 与私有 pthread 状态

[ByteHook](https://github.com/bytedance/bhook) 通过 PLT/GOT（保存外部函数跳转与地址的链接表）改写调用目标，[shadowhook](https://github.com/bytedance/android-inline-hook) 修改函数入口或指令流。二者提供 Hook 基础设施；被 Hook 对象的线程安全与生命周期仍由接入方负责。

使用它们时要重新验证：

- 目标符号是否导出，是否被 LTO、内联展开（inlining）或直接调用绕过；
- linker namespace（动态库可见范围）、RELRO（Relocation Read-Only，重定位完成后将指定区域设为只读）、PAC/BTI 与 CFI（控制流完整性），以及 16 KB 页大小的影响；
- 动态加载/卸载、新增 `.so` 和多 ABI；
- Hook 回调重入、取消 Hook 时的并发调用和原函数递归；
- 第三方库声明的 Android/NDK 支持范围。

判断互斥锁已经销毁，更可靠的做法是在自有锁包装层维护生命周期代次（generation）、当前持有者（owner）和销毁状态，并用 HWASan/MTE、压力测试和严格所有权修复对象销毁后仍被使用的问题。`pthread_mutex_t` 的私有布局和某个版本中的 `state == 0xffff` 都靠不住：bionic 内部结构不属于 NDK 稳定 ABI，设备厂商和 Android 版本都可能改变它。

### Native Crash 治理清单

#### 构建阶段

- 每个发布 ABI 生成并归档 Build ID，以及保留符号的 ELF 或独立调试符号文件；
- 在 CI 校验 APK/AAB 中 `.so` 与符号归档一一对应；
- 为自有 Native 模块启用适合发布配置的 unwind 信息和 arm64 帧指针策略；
- 使用 HWASan/MTE、fuzz、压力与并发测试覆盖内存问题和 Java/Native 交界处；
- 对第三方 Native SDK 建立版本、符号和撤回开关清单。

#### 采集阶段

- 系统 `ApplicationExitInfo` 与 SDK minidump 都保留来源和唯一键；
- signal handler 只写固定大小的最小记录，不做网络和 JNI；
- 记录应用、进程、会话、ABI、Build ID、信号、`si_code`、TID 与关键栈帧；
- 验证多个处理器共存时系统 tombstone 仍能生成；
- 对启动后反复崩溃的 crash loop 提供禁用故障 Native 功能或安全模式。

#### 诊断与验证

- 先匹配 Build ID，再谈源码行号；
- 把 fault address 放回 maps 和崩溃指令核对，地址形态只当作假设；
- 对 allocator/MTE/GWP-ASan 报告优先读取分配栈和释放栈；
- JNI Crash 同时检查待处理异常、引用生命周期、线程和函数签名；
- 修复后用同类 sanitizer 或故障注入验证，并观察原问题簇是否迁移为新信号、ANR 或数据损坏。

### 第一部分的核查入口

- 平台：AOSP [`android-17.0.0_r1`](https://android.googlesource.com/platform/manifest/+/refs/tags/android-17.0.0_r1/)
- SignalChain：[`art/sigchainlib/sigchain.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/sigchainlib/sigchain.cc) · [`art/runtime/fault_handler.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/fault_handler.cc)
- debuggerd：[`debuggerd_handler.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp) · [`crash_dump.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp) · [`tombstone.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/libdebuggerd/tombstone.cpp) · [`tombstoned.cpp`](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/tombstoned/tombstoned.cpp)
- unwind：[`libunwindstack/Unwinder.cpp`](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/Unwinder.cpp)
- Breakpad：[`symbol_files.md`](https://android.googlesource.com/platform/external/google-breakpad/+/refs/tags/android-17.0.0_r1/docs/symbol_files.md) · [`simple_symbol_supplier.cc`](https://android.googlesource.com/platform/external/google-breakpad/+/refs/tags/android-17.0.0_r1/src/processor/simple_symbol_supplier.cc) · [`basic_source_line_resolver.cc`](https://android.googlesource.com/platform/external/google-breakpad/+/refs/tags/android-17.0.0_r1/src/processor/basic_source_line_resolver.cc)
- 应用可见 tombstone：[`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- NDK 诊断：[ndk-stack](https://developer.android.com/ndk/guides/ndk-stack) · [Memory error debugging](https://developer.android.com/ndk/guides/memory-debug) · [GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan) · [HWASan](https://developer.android.com/ndk/guides/hwasan)
- 构建与发布：[C++ library support](https://developer.android.com/ndk/guides/cpp-support) · [Native debug symbols](https://developer.android.com/build/include-native-symbols) · [16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)


## 栈展开、Build ID 与符号解析

这一节我们沿着“现场记录 → 回溯 → 符号解析”走一遍：现场记录提供 PC、SP、寄存器和映射，回溯器按其支持的规则恢复调用链，最后由与崩溃构建一致的符号库把地址还原成源码。系统 tombstone 走元数据展开，采样器的 FP 链则是另一条路，并不是系统的自动回退方案，两者要分开看。三段里任何一段对不上版本，得到的堆栈都不可信。

Native 崩溃指 C/C++、Rust 等 native 代码导致的进程崩溃。我们从报告里的帧行看起：`#00 pc 0000000000008a3c libfoo.so` 包含第 0 帧、程序计数器（PC，指向当前或返回位置的指令地址）和模块名。这里的 `pc` 通常已经不是进程中的绝对地址——系统回溯器先找到该地址所属的内存映射，再换算成 ELF 内的相对地址。

Android native 可执行文件和 `.so` 都用 ELF 格式，离线工具要找到与发布模块 Build ID 一致、保留所需符号和调试信息的产物，才可能恢复函数、内联调用链和源码行。Build ID 是链接器写入的构建匹配标识，和整个文件的字节哈希是两回事：同次链接产物经 strip 或拆分 debug info 后，文件字节可以不同，Build ID 仍相同。所以我们做符号匹配时用 Build ID，归档完整性另存 SHA-256 等产物哈希；文件名和版本号替不上这两项校验。

取得地址只完成了分析链的一小段。可复核的 Native 诊断系统至少包含五步：

1. **采集**：保存信号、`siginfo_t`（信号编号、原因码和故障地址等信息）、寄存器、线程栈和内存映射。
2. **回溯**：按 DWARF CFI、ARM EHABI 或其他可用信息恢复调用者寄存器。
3. **地址归一化**：把运行时 PC 换算成对应 ELF 可以识别的地址。
4. **符号化**：用匹配的调试符号把地址还原成函数、文件、行号和内联帧。
5. **质量判定**：识别错符号、截断栈和缺失帧，“工具输出了一串函数名”离正确答案还差一步验证。

这五步如何衔接、每一步能证明什么，下面按顺序展开。

### 1. 两个 CFI 表示不同概念

上面第二步已经用到 CFI 这个缩写。Native 诊断里经常出现两个缩写相同、含义无关的术语，我们先分清：

| 缩写 | 全称 | 解决的问题 |
|---|---|---|
| CFI | Call Frame Information，调用帧信息 | 描述给定 PC 处如何恢复调用者的 SP（Stack Pointer，栈指针）、PC 和其他寄存器，用于异常处理与栈回溯 |
| CFI | Control Flow Integrity，控制流完整性 | 检查间接调用或跳转的目标是否合法，用于控制流安全加固 |

本文没有特别说明时，CFI 均指 Call Frame Information。Control Flow Integrity 违规后的表现取决于编译参数、运行库和触发陷阱的方式，所以别把它统一写成某个固定信号，或者拿去解释普通的回溯失败。


### 2. 系统 tombstone 如何生成

#### 2.1 崩溃线程提交现场，`crash_dump` 完成采集

我们先看系统这一端：tombstone 是怎么生成的。Bionic 是 Android 的 C 标准库、数学库和动态链接器，它里面的 debuggerd 信号处理代码先接收 `siginfo_t` 和 `ucontext_t`——后者保存信号发生时的寄存器上下文——再通过 pipe（进程间字节管道）把现场交给 `crash_dump`。

`crash_dump` 通过 Linux ptrace 接口的 `PTRACE_SEIZE` / `PTRACE_INTERRUPT` 暂停目标线程，并读取寄存器和线程信息。随后，它通知崩溃进程内的 pseudothread，经两次 `clone()` 留下写时复制的地址空间副本，再解除原进程各线程的 `ptrace` 暂停。`crash_dump` 继续读取这个被暂停的孤儿快照进程；普通致命路径中，原进程的信号处理器仍会等待转储完成，然后才恢复默认 disposition 并向故障线程重新投递信号。解除 `ptrace` 暂停与进程最终退出不是同一时点。这是固定版本的平台实现，不是应用可调用的公开 VM 快照 API。

这条链路上的关键对象有三个：

- `crash_dump.cpp`：停止线程、读取崩溃现场、建立地址空间副本并连接 `tombstoned`，也就是接收和保存系统崩溃报告的守护进程。
- `AndroidRemoteUnwinder`：解析快照进程的 maps，并通过 `libunwindstack` 回溯。
- `engrave_tombstone()`：构建 protobuf tombstone，再生成文本表示。

这段流程可以简化为：

```text
fatal signal
  -> bionic debuggerd handler 保存 siginfo/ucontext
  -> crash_dump ptrace 停止各线程并读取寄存器
  -> VM snapshot 保留待分析的地址空间
  -> AndroidRemoteUnwinder / libunwindstack 回溯
  -> tombstoned 接收文本与 protobuf tombstone
  -> ActivityManager 获得崩溃摘要
```

上面的流程解释了我们常碰到的两个现象：系统 tombstone 可以包含多个线程，而应用自己的信号处理器通常只直接掌握当前线程。系统回溯器还能读取目标地址空间和 ART 的 JIT/Dex 信息，一个简单的 `_Unwind_Backtrace()` 调用不具备同等能力。

#### 2.2 当前主回溯器是 `libunwindstack`

`crash_dump.cpp` 直接包含 `unwindstack/AndroidUnwinder.h`，并以快照进程 PID 创建 `AndroidRemoteUnwinder`；旧的 `libunwind`、`libbacktrace` 路径已经不是当前 debuggerd 的实现。

`libunwindstack` 从 Android 9 / API 28 起进入平台。版本说明记录了这些 Android 相关能力：

- 读取 DWARF 回溯信息；早期版本支持到 DWARF 4，后续逐步兼容部分 DWARF 5 数据。
- 读取 32 位 ARM 的 `.ARM.exidx` 回溯索引。
- 通过 gdb JIT 接口识别 ART 即时编译（JIT）生成的代码。
- 识别 ART 解释器用特殊 CFI 标记暴露的 Dex PC 虚拟帧。Dex PC 是 Android 字节码方法内的位置。
- 在 Android 10—12 间多次修正 load bias、分段 ELF 和 APK 内嵌 ELF 偏移处理。
- 从 Android 15 / API 35 起读取用 zlib 或 zstd 压缩的 `.debug_frame`。

这些只是回溯器具备的能力。目标 ELF、栈内存、寄存器和映射只要缺少一项，调用链仍可能中断。

### 3. 回溯器怎样恢复上一帧

有了现场记录提供的 PC、SP、寄存器和映射，回溯器要靠回溯信息找到上一帧。这一节我们按 DWARF CFI、frame pointer 链和 `_Unwind_Backtrace()` 的顺序，分别看它们的规则和前提，最后再看实测条件。

#### 3.1 DWARF Call Frame Information

DWARF 是编译器和调试工具共用的一组调试数据格式。编译器通常把调用帧恢复规则写入运行时可用的 `.eh_frame`，也可能写入用于调试的 `.debug_frame`；两者这里保存的都是 CFI，源码行号还需要其他调试信息。规则会针对给定 PC 描述以下信息：

- 当前 PC 属于哪个 FDE（Frame Description Entry，描述一段指令地址范围的帧规则）。
- CFA（Canonical Frame Address，当前调用帧的稳定参考地址，也称帧的基准地址）如何计算。
- 返回地址、栈指针和被调用者负责保存的寄存器位于 CFA 的什么位置，或应由什么表达式求得。

`libunwindstack` 会初始化 `.eh_frame_hdr` / `.eh_frame` 与 `.debug_frame`。每恢复一帧，它先尝试信息更具体的 `.debug_frame`，再尝试 `.eh_frame`，随后可尝试 `.gnu_debugdata`；`.gnu_debugdata` 是 ELF 内可选的压缩迷你调试信息。32 位 ARM 还由 `ElfInterfaceArm` 补充 `.ARM.exidx` 路径。

`.eh_frame_hdr` 是 `.eh_frame` 的索引入口。缺少它不一定导致回溯失败：平台在仍有 `.eh_frame` 时可以直接初始化该段，只是查找路径和成本可能不同。`.eh_frame` 也没有适用于所有项目的固定体积比例；模板展开、异常处理、优化级别和链接器选项都会改变结果，应在自己的 Release ELF 上测量。

CFI 的强项是能表达省略 FP、动态调整 SP、signal frame（内核和运行库为信号处理保存的栈帧）等场景。它也有明确限制：

- 栈或寄存器已被破坏时，恢复规则没有可信输入。
- 当前 PC 找不到对应 FDE 时，规则无从执行。
- 回溯器读不到 ELF、内存映射表或目标内存时，会停止或进入能力有限的推测路径。
- 手写汇编、运行时生成代码需要提供兼容的回溯信息。
- 一帧的 CFI 能描述如何恢复直接调用者，却无法越过任意损坏的栈数据自动修复后续调用链。

#### 3.2 Frame Pointer 链

Frame Pointer（FP，帧指针）是指向当前调用帧固定位置的寄存器。在 arm64 代码保留 FP 时，常见函数序言会保存上一帧的 X29 和返回地址寄存器 X30，并让 X29 指向当前 frame record（保存上一帧 FP 和返回地址的记录）；沿 X29 逐帧读取，便可快速取得一串返回地址。

FP 链适合高频采样或内存分配追踪，但要求经过的每一帧都遵守兼容布局。任何一层省略 FP、破坏 frame record、切换到特殊栈，或进入没有标准帧的运行时生成代码，都可能截断后续结果。32 位 ARM 的帧布局差异和寄存器压力也使 FP 链不如 arm64 稳定。

Android 的 GWP-ASan 文档明确指出：arm64 默认保留 frame pointer，arm32 默认不保留；分配或释放栈缺失时，应检查是否使用了 `-fomit-frame-pointer`。CMake、第三方预编译库、LTO 和单个编译目标的参数都可能覆盖工具链默认值，所以单看某个 NDK 小版本推不出最终结果。

需要稳定的 FP 采样时，可以在目标级别明确参数。下面的配置让 CMake 构建目标 `native-lib` 保留 FP，并继续生成回溯表：

```cmake
target_compile_options(native-lib PRIVATE
    -fno-omit-frame-pointer
    -funwind-tables
)
```

配置只影响 `native-lib` 这个构建目标。静态库、预编译 `.so` 和其他 CMake 目标仍需逐个审计，Release 构建实际执行的编译命令才是有效依据。

平台内部还有 `android_unsafe_frame_pointer_chase()`。其头文件明确说明，这个函数面向 sanitizer 等平台组件，不是 NDK 应用 API；遇到没有 FP 的帧时，它只保证此前帧可靠，不保证还能继续回溯。应用通过私有头文件或 `dlsym` 动态找到这个符号，也只是一种没有依据的跨版本依赖。


#### 3.3 `_Unwind_Backtrace()` 能做什么

`_Unwind_Backtrace()` 可用于当前进程、当前线程的常规 native 调用链。它依赖目标代码提供兼容的回溯表，并可能进入内存分配器、动态链接器或运行库内部状态；能否放进任意致命信号处理器安全调用，还要单独验证。

下面的示例只用于普通诊断路径，不是信号处理器模板：

```cpp
#include <cstddef>
#include <cstdint>
#include <unwind.h>

struct BacktraceState {
  uintptr_t* cursor;
  uintptr_t* end;
};

static _Unwind_Reason_Code CollectFrame(
    _Unwind_Context* context, void* arg) {
  auto* state = static_cast<BacktraceState*>(arg);
  if (state->cursor == state->end) return _URC_END_OF_STACK;

  uintptr_t pc = _Unwind_GetIP(context);
  if (pc != 0) *state->cursor++ = pc;
  return _URC_NO_REASON;
}

size_t CaptureCurrentThread(uintptr_t* frames, size_t capacity) {
  BacktraceState state{frames, frames + capacity};
  _Unwind_Backtrace(CollectFrame, &state);
  return static_cast<size_t>(state.cursor - frames);
}
```

这段代码只收集 PC。`dladdr()` 只能依据进程内可见的模块和动态导出符号解析有限信息，替代不了带 DWARF 的离线符号化，也不会自动生成 `libunwindstack` 插入的 ART Dex 虚拟帧。


#### 3.4 回溯性能的实测条件

FP 回溯通常比 DWARF 回溯更适合高频采样，但“每帧几纳秒”没有跨设备意义。缓存命中、栈是否在本进程、是否要读取远端内存、FDE 编码、ELF 缓存、线程数和最大深度都会改变成本。

选型时我们要在同一台目标设备、同一份 Release 二进制上测量这些指标：

| 指标 | 说明 |
|---|---|
| 单次延迟分位数 | 关注 P50、P95、P99，分别表示约 50%、95%、99% 的样本延迟不超过对应值 |
| 完整栈率 | 能否回到线程入口，或达到业务定义的最低有效深度 |
| 应用帧命中率 | 是否至少得到一帧业务 `.so` |
| 采样丢失率 | 采样缓冲、栈拷贝和回溯耗时是否导致丢样 |
| CPU 与内存开销 | 在目标采样频率下测量，而非由单帧操作数估算 |

崩溃采集更关注完整性和可诊断性，高频 profiler（性能采样器）更关注对被测进程的低干扰。两种场景需要分别测量和选择策略。

### 4. 地址归一化

#### 4.1 ASLR 地址换算的三项修正

第三步是地址归一化。ASLR 会让模块每次加载到不同的运行时位置，绝对 PC 要先落到 `/proc/<pid>/maps` 中对应的内存映射，再按 `Elf::GetRelPc()` 的计算式换算：

```text
rel_pc = runtime_pc - map_start + load_bias + elf_offset
```

换算时，`map_start` 是当前映射的起始地址，`load_bias` 是 ELF 虚拟地址与文件偏移之间的装载修正，`elf_offset` 则表示当前映射相对 ELF 起点的文件偏移。现代 ELF 常有独立的只读映射和可执行映射，`.so` 还可能直接从 APK 中加载。`MapInfo` 会判断当前映射的 offset 指向完整 ELF 起点、可执行段起点，还是 APK 内嵌 ELF 起点，并尝试关联前一条只读映射。

手工只算 `runtime_pc - map_start`，在这些布局上很容易稳定地解析到错误的函数。Android 10—12 的 `libunwindstack` 版本记录列出了多次 load bias、只读段和 APK offset 修复，说明这些布局已经造成过实际错误。

#### 4.2 Tombstone 的 `pc` 列通常已完成归一化

`libunwindstack::Unwinder::FormatFrame()` 输出的是 `FrameData.rel_pc`。它还会对非栈顶的返回地址做架构相关 PC adjustment，避免把返回地址错误归到调用点之后。

因此，看到下面的 tombstone 帧时：

```text
#02 pc 0000000000012340  /data/app/.../base.apk!libfoo.so
    (offset 0x2a4000) (Foo::run()+84) (BuildId: 4d7c...)
```

我们把它交给 `ndk-stack` 或匹配 ELF 时，`0000000000012340` 直接当作 tombstone 已给出的相对 PC 用，ASLR 基址已经在里面扣过；`(offset 0x2a4000)` 描述的是 ELF 在 APK 等容器文件中的位置，这一项也不用再从 `pc` 里减。

若采集系统上报运行时绝对 PC，而非标准 tombstone 文本，服务端必须同时取得当时的内存映射表、CPU 架构和模块标识，才能重算相对地址。

<!-- gracker-diagram: a209-15-address-normalization -->
![地址只按其来源归一化一次](../../assets/diagrams/ch20/a209-15-address-normalization.png)

图：绝对地址需结合 map、load bias 和 ELF offset；标准 tombstone 的相对 PC 已完成归一化，ASLR 基址和 APK 容器偏移都无须再减。

#### 4.3 Build ID 是符号产物的主键

版本号、ABI 和 `.so` 文件名不足以唯一定位二进制。同一版本可能存在分批发布的不同构建、热修复、不同链接顺序或不同渠道产物；地址仍可能落在一个“看起来合理”的错误符号中。

我们建议用 `.note.gnu.build-id` 作为符号库主键，并同时保存：

- application ID、version code、构建变体（variant）、渠道和源码 revision（提交版本）；
- ABI、模块名、Build ID；
- NDK、Clang、链接器和构建参数；
- 未剥离调试信息的 ELF 或独立 debug file；
- R8 `mapping.txt`，用于相邻的 Java 栈；
- 符号上传校验和与保留期限。

下面的命令用于从发布 ELF 读取 Build ID 和关键段：

```bash
NDK_BIN="$ANDROID_NDK_HOME/toolchains/llvm/prebuilt/darwin-x86_64/bin"
"$NDK_BIN/llvm-readelf" -nW libfoo.so
"$NDK_BIN/llvm-readelf" -SW libfoo.so
"$NDK_BIN/llvm-readelf" -lW libfoo.so
```

输出中应检查 `.note.gnu.build-id`、`.eh_frame` / `.debug_frame`、符号和调试信息段，以及 `PT_LOAD` 可装载段的文件偏移与虚拟地址。Apple Silicon 上的预编译目录名随 NDK 发行版可能仍是 `darwin-x86_64`。脚本应从已安装 NDK 中发现目录，按主机 CPU 名拼出来的路径并不可靠。

### 5. Release 符号产物的保存

#### 5.1 AGP 原生符号包

符号产物怎么保存，我们先看 AGP 自带的符号包。Android Gradle Plugin（AGP）4.1+ 可以为 AAB 生成 native debug symbols。下面的 Kotlin DSL 配置用于保留函数名、文件和行号：

```kotlin
android {
    buildTypes {
        release {
            ndk {
                debugSymbolLevel = "FULL"
            }
        }
    }
}
```

`SYMBOL_TABLE` 主要恢复函数名；`FULL` 还提供文件和行号。构建输出位于 `app/build/outputs/native-debug-symbols/<variant>/native-debug-symbols.zip`，可随 AAB 交给 Play Console，也应按团队的崩溃数据保留周期归档。

符号包体积上限在两份官方文档中不一致：[Android Developers](https://developer.android.com/build/include-native-symbols) 的注释写 1.6 GB，[Play Console 帮助](https://support.google.com/googleplay/android-developer/answer/9848633) 写 800 MB。上传时应核对所用入口的限制和实际接收结果，单看其中一个数字定不了成功。体积过大可评估改用 `SYMBOL_TABLE`，代价是失去文件和行号；未知缺失范围时不要直接删除模块符号。Play Console 帮助还说明，上传后发生的崩溃和 ANR 才会使用这些文件解析，所以符号要随发布一起准备，别指望事后补传去补旧报告。

第三方依赖若在进入构建前已经剥离调试信息，AGP 重新生成不了。构建日志出现 `native debug metadata has already been stripped` 时，应阻止发布，或留下明确的风险豁免记录。

#### 5.2 自建符号服务

自建服务可以保留完整的未剥离 ELF，也可以提取独立 debug 文件。下面的命令为每个 `.so` 生成调试副本，再从交付文件中移除非运行时必需的符号；这个过程通常称为 strip：

```bash
NDK_BIN="$ANDROID_NDK_HOME/toolchains/llvm/prebuilt/darwin-x86_64/bin"

"$NDK_BIN/llvm-objcopy" --only-keep-debug \
  libfoo.so libfoo.so.debug
"$NDK_BIN/llvm-strip" --strip-unneeded libfoo.so
"$NDK_BIN/llvm-objcopy" \
  --add-gnu-debuglink=libfoo.so.debug libfoo.so
```

执行后仍需验证 strip 前后的 Build ID 一致，并确认交付 ELF 保留运行时需要的回溯信息。符号服务建议以 `Build ID + ABI` 建立索引，模块名只作为检索字段。


### 6. 离线符号化工具

#### 6.1 `ndk-stack`

`ndk-stack` 适合处理 logcat（Android 系统日志）或 tombstone 文本，并能批量解析其中的多帧。我们用下面的命令把 tombstone 与该构建变体的未剥离库目录配对：

```bash
"$ANDROID_NDK_HOME/ndk-stack" \
  -sym app/build/intermediates/cxx/Release/<hash>/obj/arm64-v8a \
  -dump tombstone.txt
```

`-sym` 要指向未剥离 ELF 目录。APK 中经过 strip 的 `.so` 可能仍保留 `.dynsym`，因而还能解析部分导出函数名；已经移除的内部符号、文件和行号，在这份文件里就查不到了。可用 `llvm-readelf -SW` 检查 `.symtab`、`.dynsym` 与 `.debug_*` 等段，确认保留了哪些符号和调试信息；平台的 [`ElfInterface`](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/ElfInterface.cpp) 也会读取动态符号表。如果输出仍只有模块名和偏移，应检查 ABI、Build ID、输入 tombstone 的分隔头，以及第三方库是否已经丢失调试信息。

#### 6.2 `llvm-symbolizer` 与 `llvm-addr2line`

排查单个地址时，优先使用 NDK 自带的 LLVM 工具链。下面的命令会展开内联调用，并做 demangle（把编译器编码后的 C++ 符号还原为可读名称）：

```bash
NDK_BIN="$ANDROID_NDK_HOME/toolchains/llvm/prebuilt/darwin-x86_64/bin"
"$NDK_BIN/llvm-symbolizer" \
  --obj=libfoo.so.debug \
  --inlines \
  --demangle \
  0x12340
```

输入 `0x12340` 必须是该 ELF 对应的归一化地址。输出多组函数和行号并不重复：优化后的一个机器指令可能同时属于若干层内联函数。

需要接近 `addr2line` 的输出格式时，可以使用 NDK 自带的 LLVM 版本：

```bash
"$NDK_BIN/llvm-addr2line" \
  -e libfoo.so.debug \
  -f -C -i \
  0x12340
```

`-i` 展开内联帧，`-C` 还原 C++ 名称。宿主机的 GNU `addr2line` 和 NDK 工具面对的目标架构和 DWARF 支持范围可能不同，两边的结果放在一起直接比，说明不了问题。


### 7. 读 tombstone 时先看什么

下面是一段压缩过的示例，用于说明字段之间的关系：

```text
ABI: 'arm64'
Timestamp: 2026-07-25 10:18:32.123456789+0800
Cmdline: com.example.app
pid: 18421, tid: 18457, name: RenderThread
signal 11 (SIGSEGV), code 1 (SEGV_MAPERR), fault addr 0x10
    x0  0000000000000010  x1  0000007f...
    lr  0000007a11223344  sp  0000007f...
    pc  0000007a11224560

backtrace:
  #00 pc 0000000000014560  base.apk!libfoo.so
      (Foo::Draw()+96) (BuildId: 4d7c...)
  #01 pc 00000000000139a8  base.apk!libfoo.so
      (Renderer::Run()+120) (BuildId: 4d7c...)
```

可以按以下顺序阅读：

1. **信号与 `si_code`**：`SIGSEGV` 只是信号类别；`si_code` 是内核给出的细分原因，`SEGV_MAPERR`、`SEGV_ACCERR`、MTE 子类型会指向不同问题。
2. **fault address 与故障指令**：fault address 是指令试图访问的地址。`0x10` 常见于空对象加字段偏移，但仍要反汇编 `#00`，确认哪条指令访问了哪个寄存器。
3. **abort message**：`SIGABRT` 常表示进程主动终止。断言、fdsan、Scudo、sanitizer 或运行库消息往往比栈顶更有信息。
4. **寄存器与 maps**：确认 PC、LR、SP 和 fault address 是否落在合理映射，并留意地址高位是否带有内存标签。
5. **完整调用链**：`#00` 可能是 `abort`、内存分配器或 signal trampoline（内核进入和返回信号处理器时经过的过渡帧）；业务触发点常在更深处。
6. **其他线程和诊断区块**：锁等待、内存破坏、GWP-ASan、Scudo、MTE、fdsan 等附加信息可能给出分配栈或更具体的原因。

看到“栈顶在系统库”，先别急着归为系统缺陷：应用传入无效对象、违反 API 前置条件或破坏内存后，故障指令完全可能位于 `libc.so`、`libart.so` 或 `libbinder.so`。我们接着看调用链里应用自己的帧。

### 8. Java、JIT 与 native 混合调用链

遇到 Java、JIT 与 native 混合的调用链，我们要回到 `libunwindstack` 与 ART 的协作上看。`AndroidUnwinder::Initialize()` 会在 `libart.so` / `libartd.so` 中定位 JIT 和 Dex 支持数据。`Unwinder` 遇到 ART 标记的 Dex PC 时，可以插入一个代表解释器 Java 方法的虚拟帧；JIT ELF 则通过 gdb JIT 接口查找。

这项能力属于 `libunwindstack` 与 ART 的协作。应用侧的 `_Unwind_Backtrace()` 或 FP 链通常只看到 ART 的 native 桥接帧，独立还原不了完整 Java 调用链。

线上混合栈应分别保留三组数据：

- tombstone 或 minidump 中的 native 寄存器、内存映射表和 PC；
- Java 异常或采样系统得到的 Java 帧与 dex pc；
- 对应版本的 native 符号与 R8 `mapping.txt`。

服务端可按进程、线程、事件时间和桥接帧关联两类调用链；Java dex pc 留在 Java 那一侧，交给 `llvm-symbolizer` 的应当是 ELF 地址。应用侧采集 Java 帧应使用公开、适用于目标版本的诊断能力，不依赖 ART 私有符号。


### 9. 应用侧崩溃采集的安全限制

#### 9.1 信号处理器里的最小工作

致命信号可能发生在内存分配器、动态链接器，或某把锁保护的临界区。此时调用 `malloc()`、C++ 容器、`dladdr()`、完整 DWARF 回溯器、普通日志 API 或互斥锁，都可能死锁、再次崩溃或覆盖原现场。

建议在进程正常阶段完成这些准备：

- 先用 `sigaltstack(nullptr, &old_stack)` 查询当前线程的备用栈配置。确需替换时预先分配并设置保护区，保存旧配置、定义恢复时机，对 Bionic 或其他 SDK 已安装的备用栈看清楚再替换；
- 预分配固定大小的崩溃记录；
- 预先打开文件描述符，或建立与独立处理进程的 socket；
- 设计模块清单更新机制，但不要在信号处理器中解析 ELF；
- 设计重入保护、超时与二次信号策略；
- 明确如何把信号继续交给系统 debuggerd 或先前注册的处理器。

信号处理器内只复制 `siginfo_t`、`ucontext_t` 和有限的原始字节，再用经过审计的 async-signal-safe 操作通知外部处理者。async-signal-safe 表示函数即使打断了同进程中的其他代码，也不会依赖可能处于不一致状态的锁或全局数据。POSIX 的 `write()` 可作为基础原语；一个函数在多数设备上没出过问题，还证明不了它满足异步信号安全。

下面的伪代码只表达职责划分，别直接当完整的信号处理器复制：

```cpp
static volatile sig_atomic_t handling_crash = 0; // 仅示意重入标记，不提供跨线程互斥。
static int crash_fd = -1;  // 正常启动阶段预先打开

static void FatalSignalHandler(
    int signo, siginfo_t* info, void* ucontext) {
  if (handling_crash) _exit(128 + signo);
  handling_crash = 1;

  RawCrashRecord record{};
  record.signo = signo;
  CopyFixedSize(&record.siginfo, info, sizeof(*info));
  CopyFixedSize(&record.ucontext, ucontext, sizeof(ucontext_t));
  WriteFullySignalSafe(crash_fd, &record, sizeof(record));

  RestoreOrChainPreviousHandler(signo);
  ReraiseToCurrentThread(signo);
}
```

其中，`CopyFixedSize`、`WriteFullySignalSafe`、处理器链和重新触发信号，都必须由实现方针对 Bionic、部分写入、系统调用被信号中断的 `EINTR`（系统调用被信号中断）、备用栈和线程定向信号逐项验证。代码中的抽象函数只是职责占位，通用实现要由接入方自己补齐。`volatile sig_atomic_t` 标记也不是跨线程的原子 test-and-set；多线程同时收到信号时，需要另行审计始终无锁的原子操作与重入策略，这段伪代码只供对照职责划分，补齐验证之后再接入。

<!-- gracker-diagram: a209-11-signal-safe-split -->
![信号上下文只保存和通知，解析放到外部](../../assets/diagrams/ch20/a209-11-signal-safe-split.png)

图：正常期准备有界资源；handler 只保存并通知，外部解析与继续原退出链分别推进，网络上传一类工作留在信号上下文之外。volatile 标记不提供跨线程互斥。

#### 9.2 系统提供的 tombstone 补采

普通应用无权直接遍历 `/data/tombstones`。`ActivityManager.getHistoricalProcessExitReasons()` 从 Android 11 / API 30 起提供历史退出查询；`ApplicationExitInfo.getTraceInputStream()` 方法本身也在 API 30 加入，但对 `REASON_CRASH_NATIVE` 返回 protobuf tombstone 的能力从 Android 12 / API 31 起才提供。

这条路径适合应用在下次启动后补采系统报告，也能减少致命信号现场的工作。它也有几点限制：

- 返回值可能为 `null`，读取可能抛出 `IOException`，使用后要关闭流。系统把 trace 保存在全局环形缓冲区，新记录（包括其他应用的记录）可能覆盖旧记录。
- 历史退出记录本身也有轮转；查询其他 UID 的包需要 `DUMP` 权限，普通应用应采集自己的记录。
- 它查询的是历史退出，不是让当前崩溃进程继续执行。
- protobuf schema 和读取逻辑应随目标 Android 版本验证；Android 17 使用前文固定标签的 `tombstone.proto`，并限制输入大小。
- 数据仍需取得用户同意，并按隐私与保留策略上传。

#### 9.3 Crashpad / Breakpad 的位置

Crashpad / Breakpad 使用 minidump 保存现场，服务端再结合符号文件完成回溯和符号化。Crashpad 在 Linux/Android 上可以让信号处理器通知独立处理进程；根据接入方式，它也可能由崩溃进程派生承担 ptrace 读取职责的 ptrace broker（具备 ptrace 读取职责的中间进程），代替处理进程直接读取目标进程。

这类方案降低了在崩溃线程内解析 DWARF 和符号的需求，但没有消除工程风险：

- 处理进程启动、SELinux / ptrace 权限、进程模型和 OEM 差异需要实机验证；
- minidump 必须包含足够的线程栈和模块标识；
- 文件写入、磁盘配额、加密、上传与去重都要处理；
- 栈已被破坏时，离线回溯同样可能截断；
- 接入方必须确认所用 fork 版本的 Android 支持范围、维护状态和许可证。

跨 Android 版本稳定的能力应来自 NDK 公共接口、`ApplicationExitInfo`，或由应用完整控制的采集库；系统私有的 `debuggerd_client` 和 `libunwindstack` 符号，普通应用当作兼容 API 来依赖是没有依据的。

### 10. PAC、BTI、MTE 与 16 KB 页

#### 10.1 PAC

PAC（Pointer Authentication Code，指针认证码）会在 arm64 指针的部分高位保存签名，返回地址也可能带有这些位。`RegsArm64` 确认返回地址已签名后，会按 PAC mask（标出签名位位置的掩码）清除签名位；没有 mask 时，Bionic 构建还可调用 `__bionic_clear_pac_bits()`。`crash_dump` 也会通过 ptrace 的 `NT_ARM_PAC_ENABLED_KEYS` 读取目标线程启用了哪些 PAC 密钥。

离线系统若自己解析原始 LR 而未清除 PAC 位，可能匹配不到 maps。使用标准 tombstone 的 `rel_pc` 时，“去 PAC”这一步系统回溯器已经替我们做过。

PAC 认证失败的外部表现取决于指令、内核和后续地址使用方式，未必固定写成 `SIGILL`。排查时应结合信号、`si_code`、fault address、PC/LR 和反汇编判断。

#### 10.2 BTI

BTI（Branch Target Identification，分支目标识别）约束间接分支可以跳到哪些指令。它不改变 `runtime_pc -> rel_pc` 的换算公式，也不要求符号服务器给 PC 加减固定字节。怀疑 BTI 违规时，应查看故障指令、ELF GNU property（记录架构特性的属性段）和编译参数；只凭栈里出现过 `bti` 指令下不了结论。

#### 10.3 MTE

MTE 用指针标签和内存标签不匹配来发现非法访问。`crash_dump` 会同时维护可能带标签的 fault address 和去标签后的地址。同步 MTE 会在出错指令附近报告，异步 MTE 可能延后报告，定位精度不同；上传前把带标签和去标签的地址都保留下来。更完整的 MTE/GWP-ASan 诊断与治理见 20.11。

#### 10.4 16 KB 页

16 KB 页会影响 ELF segment 对齐和 APK 内嵌 `.so` 的打包要求，但不会把符号地址统一放大或缩小四倍。符号化仍以内存映射表、ELF program header（程序装载头）、load bias 和 Build ID 为准。16 KB 页兼容检查见 4.5；运行时发布库的只读装载与回滚见 20.13。


### 11. 回溯失败时定位中断位置

结果和预期对不上时，我们先按“现象”一列归类，再到“优先检查”一列列出的位置去找，并对照“常见原因”。

| 现象 | 优先检查 | 常见原因 |
|---|---|---|
| 只有 `#00` 或两三帧 | 所用回溯器、回溯信息段、SP 所在映射、错误码 | 系统 tombstone 先查缺失 CFI、栈损坏和 ELF 不可读；FP 采样器另查 FP 链是否断裂 |
| 地址有模块但无函数名 | Build ID、`.symtab` / `.dynsym` 符号表 | 使用了 strip 后的 ELF、内部函数未导出、符号产物不匹配 |
| 有函数名但无文件行号 | `.debug_info`、`debugSymbolLevel` | 只保留 `SYMBOL_TABLE`、第三方库已提前 strip |
| 行号稳定地偏到别处 | PC 是否重复归一化、APK offset、load bias | 多减一次基址、符号文件版本错误 |
| 内联函数缺失 | symbolizer 参数、DWARF | 未启用内联帧展开、只保留符号表 |
| 某 ABI 正常、另一个 ABI 截断 | 编译参数与回溯格式 | arm32 FP 缺失、预编译库参数不同、`.ARM.exidx` 问题 |
| Java 帧只剩 ART 桥接层 | 采集器能力 | 使用通用 native 回溯器，未取得 ART JIT/Dex 信息 |
| PAC 设备地址不在 maps | 原始 LR 处理 | 上报的是带 PAC 的地址，服务端未做架构处理 |

诊断报告应同时保存已生成的帧、回溯器错误码和警告。`libunwindstack` 可能分别报告 `invalid map`（映射无效）、`memory invalid`（目标内存不可读）、缺失回溯信息等失败；这些信息能区分“符号文件没有上传”和“调用链在设备上已经丢失”。

### 12. Native 发布门禁

每个包含 native 代码的 Release 构建变体，至少验证以下项目：

1. 所有自研与第三方 `.so` 都记录 `ABI + Build ID + 来源`。
2. 交付 ELF 的 `.eh_frame` / `.ARM.exidx` 等运行时回溯信息符合预期。
3. `FULL` 符号包或等价的未剥离产物已生成、可读取并完成异地归档。
4. 用该构建制造一次已知 native 崩溃，`ndk-stack` 和 `llvm-symbolizer` 都能命中正确源码 revision。
5. 覆盖普通函数、内联函数、LTO、异常处理、signal frame、栈溢出和第三方预编译库。
6. 覆盖 `arm64-v8a` 以及仍支持的其他 ABI，arm64 的结果替代不了 arm32 的验证。
7. 覆盖 APK 内直接加载，以及 Split APK（拆分安装包）或动态特性模块中的 `.so`。
8. 在 PAC / MTE 设备和 16 KB 页设备上检查地址与 Build ID。
9. 验证 `ApplicationExitInfo` 或 minidump 的补采、去重、加密、上传和过期删除。
10. 监控符号化率、Build ID 匹配率、完整栈率、业务帧命中率和未知模块占比。

符号化率下降时，按 `Build ID 缺失 -> 产物不匹配 -> 地址归一化失败 -> 设备端回溯截断` 的顺序拆分指标。把所有失败归为“没符号”，会掩盖采集器和构建链中的问题。


### 13. 与 Simpleperf / Perfetto 采样栈的关系

崩溃回溯保存一次故障现场，性能采样则在短时间内收集大量线程现场。Simpleperf 是 Android 原生性能采样工具；其 DWARF 模式需要内核记录用户栈和寄存器，再由 `libunwindstack` 处理。FP 模式开销较低，但要求经过的帧都保留兼容的 frame pointer。Perfetto 可以承载和分析这些系统追踪数据。

发布门禁中的回溯完整性测试也会影响 profiler、GWP-ASan 分配栈和其他诊断工具。不同用途仍要分别评估：崩溃栈完整，还说明不了高频采样成本可接受；FP 火焰图完整，也说明不了 signal frame 与 ART 混合栈都能恢复。

### 14. 错误符号为什么也会“看起来对”

错误 ELF 也可能在相同偏移附近存在函数，输出一个可读且语法完整的函数名。仅用“是否输出函数名”做校验，会把错符号当成成功。

更可靠的服务端校验包含：

- tombstone / minidump 的模块 Build ID 与符号文件完全匹配；
- 地址位于 ELF 可执行 `PT_LOAD` 范围；
- 返回的函数范围覆盖输入地址；
- source revision 属于该发布产物；
- 同一事件的所有同模块帧使用同一个 Build ID；
- 不匹配时明确标记 `symbol artifact missing/mismatch`，不回退到同名最新版。

### 15. 与相邻章节的分工

- 本篇前半部分：Native 崩溃信号类型、采集治理与线上处置。
- 20.11：MTE/GWP-ASan 的检测机制、报告和灰度策略。
- 4.5：16 KB 页下的 ELF、打包和运行时代码兼容。
- 20.13：运行时发布 Native 库的只读装载、可信来源和回滚。
- 15.2：Simpleperf 的采样、调用链和数据分析。
- 15.10：Hook 基础设施的实现与风险；本篇只讨论崩溃采集中的安全范围。

### 第二部分的核查入口

- [AOSP `crash_dump.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/crash_dump.cpp)
- [AOSP `debuggerd_handler.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/handler/debuggerd_handler.cpp)
- [AOSP `tombstone.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/libdebuggerd/tombstone.cpp)
- [AOSP `tombstone_proto.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/core/+/refs/tags/android-17.0.0_r1/debuggerd/libdebuggerd/tombstone_proto.cpp)
- [AOSP `AndroidUnwinder.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/AndroidUnwinder.cpp)
- [AOSP `Unwinder.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/Unwinder.cpp)
- [AOSP `Elf.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/Elf.cpp)
- [AOSP `ElfInterface.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/ElfInterface.cpp)
- [AOSP `RegsArm64.cpp`（android-17.0.0_r1）](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/RegsArm64.cpp)
- [libunwindstack 各 Android 版本能力（android-17.0.0_r1）](https://android.googlesource.com/platform/system/unwinding/+/refs/tags/android-17.0.0_r1/libunwindstack/AndroidVersions.md)
- [Bionic `android_unsafe_frame_pointer_chase.h`（android-17.0.0_r1）](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/platform/bionic/android_unsafe_frame_pointer_chase.h)
- [Simpleperf：Debug DWARF unwinding（android-17.0.0_r1）](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/doc/debug_dwarf_unwinding.md)
- [Android NDK：ndk-stack](https://developer.android.com/ndk/guides/ndk-stack)
- [Android NDK：调试 native crash 与 ApplicationExitInfo](https://developer.android.com/ndk/guides/debug)
- [`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- [Android NDK：GWP-ASan](https://developer.android.com/ndk/guides/gwp-asan)
- [Android Developers：为发布构建加入 native symbols](https://developer.android.com/build/include-native-symbols)
- [AOSP：Diagnose native crashes](https://source.android.com/docs/core/tests/debug/native-crash)
- [Crashpad overview design](https://chromium.googlesource.com/crashpad/crashpad/+/HEAD/doc/overview_design.md)

编译器、NDK 和 AGP 的行为，还应以项目锁定版本及 Release 构建产物为准。

## 小结

我们把 Native Crash 的可复核链路再收一遍：从 signal、`si_code`、寄存器和 tombstone 保留原始现场，按当前 ABI 和映射恢复调用栈，再用完全匹配的 Build ID 与符号产物还原函数位置，最后才进入聚合、归因和修复验证。信号采集器、回溯器或符号仓库中任何一环缺少版本信息，结果都必须降级为不完整样本。
