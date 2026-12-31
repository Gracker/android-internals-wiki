---
title: ART 动态方法追踪与 JVMTI 边界
chapter: '26.15'
section: '26.15'
status: finalized
applicable_versions: Android 5.0 (API 21) - Android 17 (API 37)
tags:
  - art
  - tracing
  - instrumentation
  - xtrace
  - dynamic-tracing
  - production
  - ghost-bug
  - bytedance
related_chapters:
- '1.5'
- '14.1'
- '15.7'
- '26.12'
- '26.14'
- '15.1'
last_verified: '2026-12-31'
last_source_verified_at: '2026-12-31'
last_idle_audit_at: '2026-12-31T14:47:22+08:00'
last_verified_against: XTrace arXiv:2512.21555v1 and ICSE 2026 SEIP program; android-17.0.0_r1 tracing, attach paths and ART TI; JVMTI 21 callback contracts; Android profiling APIs through API 37 and Perfetto docs. Prior GC sample validation limited to host JBR21 headers and fake-VM failure/concurrency tests; no Android device/NDK validation.
confidence: medium
sources:
- type: paper
  path: https://arxiv.org/abs/2512.21555
  note: 'XTrace arXiv v1 submitted 2025-12-25; ICSE2026 official SEIP program lists 2026-04-15 talk; reviewed 2026-12-31; method and numeric discussion pinned to v1'
- type: paper
  path: https://arxiv.org/html/2512.21555v1
- type: official
  path: https://conf.researchr.org/details/icse-2026/icse-2026-software-engineering-in-practice/74/XTrace-A-Non-Invasive-Dynamic-Tracing-Framework-for-Android-Applications-in-Producti
- type: legacy-reference-preserved
  path: DeepResearch/XTrace：字节跳动生产级 Android 动态追踪系统深度解析.md
- type: legacy-reference-preserved
  path: art/runtime/instrumentation.h, art/runtime/instrumentation.cc (android-17.0.0_r1)
- type: legacy-reference-preserved
  path: art/runtime/art_method.h (android-17.0.0_r1)
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/instrumentation.h
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/instrumentation.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/trace.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/art_method.h
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/arch/arm64/quick_entrypoints_arm64.S
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerShellCommand.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/refs/tags/android-17.0.0_r1/dalvik/src/main/java/dalvik/system/VMDebug.java
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/native/dalvik_system_VMDebug.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/runtime.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/debugger.cc
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/OpenjdkJvmTi.cc
- type: official
  path: https://developer.android.com/reference/android/os/Debug
- type: official
  path: https://developer.android.com/studio/profile/record-java-kotlin-methods
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingTrigger
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: official
  path: https://developer.android.com/topic/performance/tracing/profiling-manager/how-to-capture
- type: official
  path: https://developer.android.com/topic/performance/tracing/profile-types-overview
- type: official
  path: https://developer.android.com/about/versions/17/features
- type: official
  path: https://developer.android.com/studio/profile/sample-callstack
- type: official
  path: https://source.android.com/docs/core/runtime/art-ti
- type: official
  path: https://perfetto.dev/docs/
- type: official
  path: https://developer.android.com/guide/topics/manifest/profileable-element
- type: specification
  path: https://docs.oracle.com/en/java/javase/21/docs/specs/jvmti.html
- type: android-source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/ti/agent.cc
- type: android-source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/events.cc
- type: android-source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/deopt_manager.cc
- type: android-source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/ti_redefine.cc
- type: android-source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/ti_extension.cc
- type: android-source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/ti_heap.cc
- type: android-source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/instrumentation.h
- type: android-source
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/instrumentation.cc
- type: official
  path: https://developer.android.com/studio/profile/record-java-kotlin-allocations
- type: official
  path: https://perfetto.dev/docs/data-sources/native-heap-profiler
- type: obsidian
  path: DeepResearch/2026-09-08-morning-google-ARTEMIS-真机自然语言自动化-研究材料/04-dump-perf-engineer-cross.md
  note: ARTEMIS 真机自动化与性能/稳定性诊断边界材料
last_review_finalize_at: '2026-09-09T08:10:42+08:00'
last_body_apply_at: '2026-09-09T07:17:27+08:00'
last_rework_at: '2026-08-25T09:36:49+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch26-observability/22-xtrace-art-dynamic-method-tracing.md
- src/part5-app/ch26-observability/25-jvmti-agent-art-runtime-dynamic-monitoring.md
---

# ART 动态方法追踪与 JVMTI 边界

动态方法追踪会在程序运行时记录方法的进入、退出或异常事件。XTrace 论文针对的是生产诊断里的一个难题：事故发生后才知道要观察哪个方法，又要赶在下次复现前下发目标，既不用重新发版，也避免全量方法追踪拖慢用户设备。我们先看论文公开了哪些机制，再对照 ART 源码，看普通应用实际能用上哪些能力。

> 资料基线：论文机制与实验数字取公开的 arXiv v1，ICSE2026 官方 SEIP 议程已列出该报告；源码对照取 AOSP `android-17.0.0_r1`。

XTrace 依赖 ART 内部插桩接口。普通应用可以通过 JVMTI 接收方法事件，这些事件同样走 ART 的 Instrumentation 机制。运行中附加 JVMTI 工具要求应用可调试（`debuggable`）。`profileable` 开放的是另一组有限能力，这项授权只跟着 `debuggable` 走。启用哪些事件，还会影响 ART 去优化的范围。

## 动态选择、插桩与生产开销

### 公开资料与结论来源

读一篇没有公开源码的系统论文，我们先要弄清哪些材料是公开的。XTrace 的机制、案例和实验数字取自 2025-12-25 提交的 [arXiv v1 手稿](https://arxiv.org/html/2512.21555v1)。[arXiv 页面](https://arxiv.org/abs/2512.21555)列的是预印本 DOI。[ICSE 2026 官方议程](https://conf.researchr.org/details/icse-2026/icse-2026-software-engineering-in-practice/74/XTrace-A-Non-Invasive-Dynamic-Tracing-Framework-for-Android-Applications-in-Producti)列出了 2026-04-15 的 SEIP 报告。两处材料都没附上可下载的 XTrace 源码、SDK、符号表或实验脚本，要独立复现，这些材料还不够。

| 标记 | 含义 |
|---|---|
| 论文报告 | 数字、案例或内部流程来自 arXiv v1，公开资料不足以独立复现 |
| Android 17 源码确认 | 能在 `android-17.0.0_r1` 的 AOSP 文件中找到对应实现 |
| 工程建议 | 根据公开机制和风险边界提出的做法，不归入论文结论或平台保证 |

论文报告的兼容范围是 **Android 5.0–15+**。本篇里 Android 17 的部分来自源码对照，说明 ART 实现已与论文时代不同。XTrace 在 Android 17 设备或厂商 ROM 上是否可用，仍要等设备验证。


### 为什么会需要“事后指定目标”的方法追踪

论文把一类线上问题叫作 Ghost Bug：调用栈里只有 Framework、WebView 或库代码，缺少业务入口。这个词是论文自己起的名字，说的是这样一种困境：故障现场看得见，更早的触发者却已经离开了当前调用栈。这里的 Framework 指 Android 系统向应用提供组件、窗口等能力的框架层。

例如，某个监听器较早注册了不合适的 `Context`，稍后由异步消息触发 `Context.getDisplay()` 异常。`Context` 是 Android 组件访问资源和系统服务的环境对象，部分窗口 API 要求它关联正确的 display。崩溃栈里看到的只是使用这个对象的阶段。要追查对象来自哪里，我们得回到监听器注册方法被调用的那一刻去记录调用者。事故前若没有日志或插桩，这段历史在常规崩溃上报里就是空的。

面对这类问题，几类工具各自回答的是不同的问题：

| 手段 | 擅长的问题 | 主要边界 |
|---|---|---|
| Perfetto system trace | 把调度、频率、Binder IPC、帧和预埋 trace section 放到同一时间线 | 默认不会记录任意 Java 方法的每次进入 |
| 调用栈采样 | 周期性截取线程栈，找 CPU 热点和概率意义上的调用路径 | 短方法可能落在两次采样之间 |
| `Debug.startMethodTracing()` | 一段时间内的 Java/Kotlin 方法进入与退出 | 追踪开销高，Android 文档建议缩短录制时长 |
| 编译期 ASM 插桩 | 用 ASM 字节码库在构建时改写自有代码与 APK 内字节码 | 无法修改设备 boot class path 中的系统框架类；事故前必须已有插桩 |
| JVMTI / ART TI | 通过原生 agent 接收虚拟机事件并执行调试、分析操作 | Android 仅允许向 `debuggable` 应用附加 agent |
| XTrace 论文方案 | 线上按配置选择目标方法，并记录精确调用事件 | 依赖 ART 内部 C++ 接口，论文未附实现源码 |

<!-- gracker-diagram: a300-02-async-producer-consumer-gap -->
![异步故障栈缺少更早的写入者，需在下一次发生前布置观察](../../assets/diagrams/ch26/a300-02-async-producer-consumer-gap.png)

图：要把注册、写入或投递时的调用者与稍后使用的对象关联起来，得在下一次注册、写入或投递前布置好观察点。事后抓栈找不回已经返回的调用。

这张表里还有几个名词要交代。Binder IPC 是 Android 的跨进程调用机制，boot class path 是系统启动时提供给应用的核心 Java 类路径。JVMTI（Java Virtual Machine Tool Interface）是虚拟机向调试器和性能分析工具提供事件的 Native 工具接口，ART TI 是 Android 运行时（ART）对这套接口的部分实现。agent 则是加载进目标进程、通过 JVMTI 接口接收回调的 Native 共享库。`debuggable` 表示应用在清单中明确允许调试和插桩，量产发布包通常关闭该标记。

Perfetto 支持动态 trace config（追踪配置），也支持 Java/Kotlin 调用栈采样。XTrace 的差异在于按方法签名拦截一次具体调用，并在事件发生时执行自定义动作。这种拦截通常称为 hook，指截获或替换内部函数的原有执行入口，属于非公开做法。采样、系统 trace 与精确方法事件，我们按诊断问题组合使用。

### ART 的 Instrumentation 机制

#### ART 内部的事件监听器

ART 负责执行应用代码，通过内部的 Instrumentation 机制向调试器和分析工具分发事件。[`runtime/instrumentation.h`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/instrumentation.h) 定义了 `InstrumentationListener`，监听器可以接收方法进入、正常退出、异常展开、字段访问和异常等事件。`ArtMethod` 是 ART 在原生层描述一个已加载方法的对象，`MethodEntered` 会收到当前线程和该对象。正常退出回调还可以接收返回值。

源码里定义了三种插桩级别。分发方法进入事件前，ART 会先检查有没有监听器（摘录省略注释和锁注解）：

```cpp
enum class InstrumentationLevel {
  kInstrumentNothing,
  kInstrumentWithEntryExitHooks,
  kInstrumentWithInterpreter
};

void MethodEnterEvent(Thread* thread, ArtMethod* method) const {
  if (UNLIKELY(HasMethodEntryListeners())) {
    MethodEnterEventImpl(thread, method);
  }
}
```

没有方法进入监听器时，`MethodEnterEvent()` 会跳过分发。这个检查只管当前事件。要验证“非目标方法零开销”，我们还得分别测启用追踪时的状态切换和入口更新，以及运行时的回调与事件写入。


#### `EXPORT` 与 Android 公共 API 的距离

`Instrumentation::AddListener()`、`EnableMethodTracing()`、`UpdateMethodsCode()` 和 `ArtMethod` 都是 ART 原生代码中的 C++ 接口。源码里的 `EXPORT` 控制符号在原生二进制中的可见性；Android SDK/NDK 是否承诺兼容，要以公开 API 文档和对应头文件为准。

普通应用可以直接调用 [`android.os.Debug.startMethodTracing()`](https://developer.android.com/reference/android/os/Debug) 这类 Java API。`Debug.startMethodTracingDdms()` 带有 `@hide`，`Instrumentation` 与 `ArtMethod` 则属于平台内部实现。ART APEX 是可独立更新 ART 的模块化系统包，ABI（Application Binary Interface）规定机器码调用约定、数据布局和二进制符号等接口细节。动态链接器命名空间限制应用能加载哪些共享库和符号。私有依赖还会受到 APEX 更新、厂商修改、ABI 变化与符号裁剪影响。

#### 方法追踪与解释执行的关系

旧版本分析常引用下面这个默认值：

`kDeoptimizeForAccurateMethodEntryExitListeners = true`

Android 17 的 `EnableMethodTracing()` 仍用它作 `needs_interpreter` 的默认值。但在 [`Trace::Start()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/trace.cc) 的普通方法追踪分支里，调用方显式传了 `false`。采样和内部 low-overhead 模式走其他分支。

```cpp
runtime->GetInstrumentation()->AddListener(
    the_trace_,
    instrumentation::Instrumentation::kMethodEntered |
        instrumentation::Instrumentation::kMethodExited |
        instrumentation::Instrumentation::kMethodUnwind,
    UseFastTraceListeners(the_trace_->GetClockSource())
        ? instrumentation::Instrumentation::ListenerType::kFastTraceListener
        : instrumentation::Instrumentation::ListenerType::kSlowTraceListener);

runtime->GetInstrumentation()->EnableMethodTracing(
    kTracerInstrumentationKey,
    the_trace_,
    /*needs_interpreter=*/false);
```

`false` 只决定这次追踪请求的插桩级别。要判断哪些方法会转入解释器，还得看启用前的状态和其他工具提出的请求：

- 注册监听器前，只有运行时尚未处于 Java-debuggable 状态，`Trace::Start()` 才会切换状态、更新方法入口并对 boot image（预加载核心类及编译结果的运行时镜像）做去优化。有 JIT 时，这条分支还会使 JIT 缓存中的编译代码失效。这里变的是 ART 内部状态，不会给应用授予 JVMTI attach 权限。
- `EnableMethodTracing()` 通过 `ConfigureStubs()` 请求 `kInstrumentWithEntryExitHooks`。[`UpdateStubs()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/instrumentation.cc#1063) 取所有请求中的最高级别。若其他工具仍要求 `kInstrumentWithInterpreter`，ART 就保留这个更高的级别。级别没变时，`UpdateStubs()` 直接返回，跳过它自己的 `VisitClasses()`。切换调试状态、用 V2 格式记录方法信息时仍可能各自遍历已加载类。
- 安装 entry/exit hook 时，如果现有代码不支持 hook，ART 会把非 native 方法的入口改到解释器桥，转为解释执行字节码。native 方法则改用通用 JNI 入口。

我们读 trace 时要留意录制的起点。`EnableMethodTracing()` 会调用 `ReportMethodEntryForOnStackMethods()`，给当时还在栈上、符合条件的栈帧补发进入事件。假设录制开始时 `A()` 已经在执行，开头那条 `A()` 的进入记录只是补发的事件，最初被调用的时间要另找依据。随后 ART 记录方法进入、正常退出和异常展开。非流式录制还要检查 `data-file-overflow`：缓冲区溢出后，后面的事件可能没写进去。

JIT（Just-In-Time）在应用运行时编译热点方法，AOT（Ahead-Of-Time）则提前生成机器码。插桩会改变被测程序的时序。[Android Studio](https://developer.android.com/studio/profile/record-java-kotlin-methods) 建议把 Java/Kotlin 精确方法录制控制在五秒以内。`Debug.startMethodTracing()` 的计时只宜做相对比较，别拿它比较同一方法的解释执行版和 native 版。只想找热点时，可以考虑 API 21 起提供的 `Debug.startMethodTracingSampling()`。

<!-- gracker-diagram: a300-04-ordinary-trace-start-conditional-costs -->
![Android 17 普通方法追踪：保留分支条件再解释成本](../../assets/diagrams/ch26/a300-04-ordinary-trace-start-conditional-costs.png)

图：普通方法追踪主要走 entry/exit hook，代码不支持 hook 的方法可能转入解释器，Start 的不同模式也各有各的状态切换；精确事件仍会扰动时序。

#### ARM64 的 instrumentation 入口

论文展示的 ARM64 快速入口名为 `art_quick_instrumentation_entry`，这个名字在 `android-17.0.0_r1` 的 [`quick_entrypoints_arm64.S`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/arch/arm64/quick_entrypoints_arm64.S) 里已经找不到；源码里是 `art_quick_method_entry_hook`，再通过 `artMethodEntryHook` 进入 C++。

普通追踪用哪个 listener，还取决于时钟源。`UseFastTraceListeners()` 在 `kThreadCpu` 和 `kDual` 下都返回 `false`，因为读取线程 CPU 时钟需要进入内核。ARM64 只用 `kWall` 时走 fast 路径。32 位 Arm 在用户态不一定能读到时间戳计数器，固定走 slow 路径。fast 路径同样有追踪开销。

所以从 Android 15 换到 Android 17，私有符号映射要重新核对：入口协议、寄存器保存、JIT/AOT code header（编译代码头）、线程挂起条件、失败恢复路径和厂商 ART 版本，每个目标版本都要过一遍。

### XTrace 论文提出了什么

#### 目标注入

论文认为传统 method tracing 的主要静态成本来自处理大量已加载方法。XTrace 把配置指定的方法组成 target set（目标集合），只更新这些方法的入口，其余方法继续沿原入口执行。这样一来全局遍历和改写也随之减少，不过监听器状态与运行时切换仍可能产生进程级成本。

#### 自适应入口

stub 是负责保存现场、调用追踪逻辑并恢复执行的一小段入口代码。目标方法已有 JIT/AOT 编译代码时，论文选择 ART 的 instrumentation 快速 stub，在回调后继续执行原机器码。方法处于解释状态时，则选择解释器入口。两类入口分开选择，避免把已有编译代码的目标方法统一改走解释器。

#### 事件代理

论文将事件代理注册到方法进入事件，再通过 JNI 调用 Java 层 interceptor。JNI（Java Native Interface）负责 Java/Kotlin 与 Native 代码之间的调用和对象引用。interceptor 是收到命中事件后执行采集动作的拦截器。配置包含类名、方法名、参数/返回类型签名和动作，例如只在 `addWindowLayoutInfoListener()` 被调用时采集调用栈。

这段伪代码只复述论文 Algorithm 1 的职责顺序，离可直接编译还远，线程挂起、JIT 并发和失败恢复也都停在纸面：

```text
将 EnableMethodTracing 的全局处理替换为空处理
对目标方法集合逐个选择入口，并更新方法入口
注册 MethodEntryProxy
借助 Debug.startMethodTracingDdms 启动事件处理
MethodEntryProxy 只处理配置命中的方法
```

所核 v1 没有公开 hook 引擎、符号解析、重载消歧、入口同步或卸载代码，会议议程的存在也补不上这些实现输入。直接把伪代码翻成 native hook，会遗漏暂停线程、原子更新入口、处理 JIT 重编译和恢复原入口等进程安全条件。

<!-- gracker-diagram: a300-05-targeted-entry-and-proxy-dispatch -->
![XTrace v1：选择目标入口，再由事件代理处理命中方法](../../assets/diagrams/ch26/a300-05-targeted-entry-and-proxy-dispatch.png)

图：论文描述了目标选择和事件分发，没附可运行的 SDK，也没给出同步、JIT 重编译、挂起、卸载和失败恢复的实现代码。

#### “不侵入”的适用范围

XTrace 不改写 DEX 方法体（DEX 是 Android 保存字节码、类型和方法索引的文件格式），也不覆盖目标机器码开头，后一种做法通常称为 inline hook。它仍会 hook ART 私有函数、定位 `ArtMethod` 并改变方法执行入口。所以论文里的“Non-Invasive”，说的是相对其他 hook 路径减少了改写范围。公开 Android API、Play Integrity 结果、SELinux 策略和厂商 ROM 兼容性都没有随之获得保证。Play Integrity 用于评估应用和设备环境完整性，SELinux 则执行系统强制访问控制。

论文称其 SDK 无需 root 或系统权限，并把 `UpdateMethodsCode`、`EnableMethodTracing`、`MethodEntered` 称为“public subset”。这里的 public 指作者选用的 ART 符号子集。按 Android API 的定义，这些 C++ 接口仍是平台内部实现。我们把作者的部署经验与 Android SDK 的兼容性承诺分开记录。


### 论文实验应该怎样读

#### 在线稳定性

DAU（Daily Active Users）是每日活跃用户数。论文报告了一次持续一个月、约 1.08 亿 DAU 的 A/B 实验：用户被分到不启用 XTrace 的对照组和启用 XTrace 的实验组，两组各约 5400 万人。Crash User Rate 和 ANR Rate 是论文沿用的指标名。ANR 表示 Application Not Responding（应用无响应）。两项指标的去重周期和精确分母，公开文本都没有给出。

| 指标 | 对照组 | XTrace 组 | 相对变化 | p 值 | 论文结论 |
|---|---:|---:|---:|---:|---|
| Crash User Rate | 0.018490% | 0.018501% | +0.0595% | 0.615817 | 通过论文设定的 +0.5% 非劣界值 |
| ANR Rate | 0.025480% | 0.025510% | +0.1177% | 0.551651 | 通过论文设定的 +0.8% 非劣界值 |

非劣界值用于约束允许的相对恶化。论文列出 Crash +0.5%、ANR +0.8% 和相应区间，表内结论为 Pass。公开 v1 没有给出原始事件数、去重/日聚合与区间计算细节，也没说明界值是否预注册，所以我们在这里只转录作者的检验结论，没有重算，也不独立证明非劣。p 值高于 0.05 只说明本次检验没有观察到统计显著差异。要判断“两组完全等价”，还得看区间和界值，单靠 p 值下不了结论。

这些结果只对该应用、该配置和这套统计方式成立。目标方法数量、命中频率、机型分布或采集动作一变，风险就要重新实验。


#### 启动与单次调用

性能实验只使用一台 Android 15 小米设备，以 `Log.e` 为追踪目标，每个数值来自十次测量。表中的“均值 ± 标准差”同时表示平均值和样本波动。论文 Table 2 报告：

| 启动类型 | 无 XTrace | XTrace | Frida |
|---|---:|---:|---:|
| 冷启动 | 450.2 ± 25.1 ms | 456.7 ± 25.9 ms，增加 6.5 ms | 580.5 ± 45.2 ms，增加 130.3 ms |
| 热启动 | 180.5 ± 10.3 ms | 183.9 ± 10.8 ms，增加 3.4 ms | 215.8 ± 18.5 ms，增加 35.3 ms |

Frida 是支持动态插桩和函数拦截的通用工具。论文还报告 XTrace CPU 增量低于 1%，单方法事件低于 0.01 ms，Frida 对照约为 5%–8% 和 0.1–0.2 ms。这些数字来自单设备、单目标。追踪 100 个方法会增加多少毫秒，要在那个规模上重新测。

#### 消融实验

消融实验会逐项移除设计机制，观察性能变化，以判断每个机制的贡献。论文 Table 3 比较了完整方案、关闭目标注入的全局版本和关闭自适应入口的解释器版本：

| 指标 | 完整 XTrace | XTrace-Global | XTrace-Interpreter |
|---|---:|---:|---:|
| 冷启动增量 | 约 6.5 ms | 约 418.0 ms | 约 8.0 ms |
| CPU 增量 | < 1.0% | 约 37.1% | 约 1.5% |
| 单次调用延迟 | < 0.01 ms | 约 0.03 ms | 约 0.13 ms |

在这台 Android 15 设备上，缩小目标集合主要降低了启动和全局 CPU 开销，保留编译代码主要降低了高频调用的事件开销。Android 17 的普通方法追踪请求 entry/exit hook，估算它的开销时，别拿强制解释执行的 `XTrace-Interpreter` 数据来算。

#### 兼容性

ROM 在这里指设备厂商交付的 Android 系统构建。论文报告的范围与结果是：

- Android 5.0–15+；
- 1200 个自动化场景；
- 测试 ROM 覆盖该应用 98% 的 DAU；
- 功能通过率 99.9%；
- 新 Android 版本通常需要 1–2 人日适配。

论文未公开 ROM 清单、失败场景、测试代码和 Android 17 数据。而 Android 17 ART 的入口与 tracing 路径已经变了，所以“更新符号表即可适配”的说法，目前还缺少公开材料支撑。


### 两个案例能说明什么

#### Ghost Bug：找到错误 `Context` 的生产者

论文案例中，异常发生在 `WindowLayoutComponentImpl.onDisplayFeaturesChanged()` 读取监听器关联的 `Context` 时，每天影响超过 4 万名用户。异常栈里只有系统与库代码，业务侧想知道的却是：谁更早调用了 `addWindowLayoutInfoListener()`。

XTrace 配置命中该注册方法并记录调用栈。论文展示的调用路径从 `SparkFragment.onCreateView()` 经混合容器和 `WebView.evaluateJavascript()`，到 Chromium 的 device-posture 逻辑，再进入 `addWindowLayoutInfoListener()`。团队据此修正传入的 `Context`。论文称，定位和修复用时不到三小时，部署修复后，这个问题的每小时崩溃率降为零。

这个案例通过记录监听器注册时的调用者，补回了异步消费栈中缺失的来源。以后我们遇到异步消费、监听器注册、缓存写入和任务投递，可以先观察“谁写入或投递”，再看稍后“谁读取或执行”。

#### UI 卡顿：从 measure 阶段定位到实例

论文先用 Perfetto 看到 `Choreographer.doFrame` 多次超过 16.6 ms，并把热点缩小到 measure 阶段。随后 XTrace 同时观察 `FrameDisplayEventListener.run` 与 `View.measure`，报告同一个 `RelativeLayout` 每帧出现三次 measure 调用，并保留了各次调用的 Java 栈。

团队据此找到 layout constraint（布局约束）冲突，论文称半天内修复。后续 A/B 实验中，处理组 UI 掉帧率下降 25.95%。不过论文没有说明两套数据是否共享时钟、trace ID 或自动关联逻辑。trace ID 是跨数据源标识同一次诊断事件的关联编号。公开材料能支持的过程就到这里：先用 Perfetto 缩小阶段，再用方法事件定位具体实例。至于可复用的数据自动关联能力，公开材料里还没有实现细节。


### 生产系统的配套与评审

论文把 XTrace 包装成 native library（原生库）和 Java wrapper（对外封装层），并通过内部 A/B 平台下发配置。它报告的运行流程包括：

- 授权工程师提交带版本的配置；
- 数据保护人员审核目标与动作；
- 通常从 0.1% 用户开始金丝雀发布，也就是先让极少量用户接收配置；
- 观察 Crash 与 ANR 等健康指标；
- 异常时停止下发，并让已接收配置失效；
- 稳定后逐步扩大范围。

数据处理也不止“上传方法名”。论文明确提到运行时数据可能包含方法参数：原始数据只在设备内存中处理，先经 DLP（Data Loss Prevention，数据防泄漏）规则去除或遮盖可识别个人的信息，再使用应用层加密和 TLS 1.3 传输。后端使用聚合数据，保留期设为 14 天。这些控制要由配套系统来实现：TLS 1.3 管住传输过程，DLP、访问控制和删除期限各归其位，XTrace 的方法拦截本身带不来这些。

我们若要设计相似设施，至少要评审四组问题。

#### 配置是否能安全命中方法

- 类加载器决定类来自哪个命名空间，方法重载需要用参数和返回类型消歧，桥接方法是编译器为泛型等语义生成的适配方法。配置必须明确这三类匹配规则；
- Kotlin `suspend` 函数会被编译成带 `Continuation` 的状态机方法，混淆映射则负责把线上短名称还原为源码名称，两者都要纳入签名解析；
- 目标方法尚未加载、被 JIT 重编译或入口被其他工具修改时怎样处理；
- ART APEX 版本、ABI、厂商指纹和符号校验失败时是否拒绝启用；
- 每项配置是否有有效期、设备范围、版本范围和远程停用能力。


#### 回调能否在任意线程运行

- interceptor 必须防止递归，也就是采集过程中触发同一目标时直接旁路。记录日志、序列化或上报路径都可能造成再次命中；
- 阻塞 I/O 要避开主线程、Binder 线程、GC 临界区和持锁路径。GC（Garbage Collection，垃圾回收）负责回收不可达对象，临界区则是运行时要求保持特定锁或线程状态的一段代码；
- 事件缓存必须有容量上限和丢弃策略；
- 正常退出、异常展开和配置撤销需按协议恢复入口/监听器。进程被杀时地址空间直接消失，恢复代码和 OnUnload 都靠不住。下次启动从干净状态重新核验，恢复失败的存活进程应关闭后续动态配置。

#### 数据是否超出诊断目的

- 默认只采集方法标识、线程、时间与必要的调用栈；
- 参数、返回值、对象字段和 WebView 内容要单独授权，技术上可读取不构成采集许可；
- 设备端脱敏前的原始数据同样属于敏感数据；
- 服务端需要审计查询、访问控制、删除期限和按实验隔离。

#### 实验结论是否可解释

- 记录目标数量、命中频率、设备分布、ART 版本和配置动作；
- 分别观察启用、运行、撤销三个阶段，避免只测稳定运行阶段；
- 使用同版本对照组，并预先定义 Crash、ANR、启动和 CPU 的判断标准；
- 对出现过符号解析或恢复失败的设备保留失败分类，并把失败样本纳入风险统计。

### 生产环境的方案选择

| 需求 | 建议工具 | 原因 |
|---|---|---|
| 线上 CPU 热点或长调用路径 | `ProfilingManager` stack sampling、Perfetto 或受支持的采样工具 | 采样开销可控，不要求私有 ART hook |
| 线上系统调度、Binder、帧和内存事件 | `ProfilingManager` system trace / Perfetto | Android 15 起可由应用请求；Android 16 起可注册系统触发器，Android 17 又扩展触发类型 |
| 精确观察自有方法 | 编译期 ASM 插桩，并让采集开关可远程控制 | 行为可测试，版本和代码范围由应用掌握 |
| 本地或实验室中的精确方法事件 | Android Studio method tracing、`Debug.startMethodTracing()` | 平台支持，但录制要短 |
| 对调试包做运行时 agent 分析 | JVMTI / ART TI | agent ABI 受 CTS（Compatibility Test Suite，兼容性测试套件）验证，但只允许 `debuggable` 应用 |
| 普通线上应用动态拦截任意 Framework 方法 | 没有等价的公共 Android API | XTrace 依赖 ART 私有接口和作者的配套设施 |
| 自有系统镜像或设备产品 | 基于对应 ART tag 开发并纳入系统验证 | 可以使用内部接口，但要由平台团队维护 ABI 与升级 |

[`ProfilingManager`](https://developer.android.com/reference/android/os/ProfilingManager) 从 API 35 起支持应用主动请求 system trace、stack sampling、heap profile 和 Java heap dump。heap profile 在分配时采样并保留代码位置，Java heap dump 保存某一时刻的 Java 对象及引用关系。多进程应用尤其要注意：调用栈采样、堆采样和 Java 堆转储针对发起请求的进程，不会默认采集主进程。

官方建议多数场景用 AndroidX 封装。直接调用 `requestProfiling()` 时，要在同一次调用中提供执行器和回调，也可以事先成对注册全局监听器和执行器。采集可能延迟开始。要录一段操作的系统 trace 或采样数据，可以提前请求，操作结束后立即停止。要抓某个时刻的堆转储，先在本地验证抓取时机。

API 36 起还可以用 `addProfilingTriggers()` 注册系统触发器。我们排查“触发了却没收到结果”时，先区分两种情况：有些触发器截取已经在录的后台 trace，有些会启动新采集。以 [`ProfilingTrigger`](https://developer.android.com/reference/android/os/ProfilingTrigger) 中的几项为例：

| 触发条件 | 起始 API | 能拿到什么、容易漏在哪里 |
|---|---|---|
| `TRIGGER_TYPE_ANR` | 36 | 系统识别到 ANR 时截取后台系统 trace。当时没有后台 trace 就没有快照；触发也不能证明进程已被杀 |
| `TRIGGER_TYPE_KILL_EXCESSIVE_CPU_USAGE` | 37 | 进程因过度使用 CPU 被系统杀掉时，截取正在录制的后台 trace。仅仅是 CPU 占用高不会触发，没有后台 trace 也拿不到快照 |
| `TRIGGER_TYPE_COLD_START` | 37 | 新录系统 trace 和调用栈采样。采集可能晚于冷启动起点，调用 `reportFullyDrawn()` 时结束，未调用时默认录 5 秒；缓冲区满后丢弃新事件 |
| `TRIGGER_TYPE_OOM` | 37 | 应用因 `OutOfMemoryError` 崩溃时采集 Java 堆转储。自定义未捕获异常处理器必须继续调用默认处理器，否则这个触发器不可用，只能另行主动请求转储 |
| `TRIGGER_TYPE_ANOMALY` | 37 | 按异常类型采集，例如 Binder 调用过多时采样调用栈，内存超限时采集堆转储。同一 UID 下多个包都注册时，部分异常可能拿不到结果 |

主动请求和系统触发都有限流，不保证每次都能采到。返回给应用的结果经过脱敏，只含请求进程相关信息。

应用或设备重启后，[触发器配置](https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture)还在，回调却要重新注册。系统触发的结果只交给 `registerForAllProfilingResults()` 注册的全局监听器。实验结束后要显式移除触发器，光是不再注册，之前的配置仍然有效。

采样适合回答“哪条路径最热”，自有代码插桩适合记录业务状态的写入者，两者都比修改 ART 私有入口更容易验证和维护。只有目标位于设备 Framework、事件短到采样难以命中、并且必须记录每次调用时，XTrace 这类方案才有独特价值。此时工作范围已经属于运行时平台工程，超出常规应用监控 SDK。

#### 自动化复现链路的记录分工

自然语言真机自动化可以帮助复现问题，但它提供的只是操作与观察记录，方法事件仍要从 ART 或 JVMTI 这条线上取。ARTEMIS 材料列出的诊断面包括 `analyze_logs`、录屏、`video_analyzer`、step screenshot、`inspect_trace`，并提到工作流文案中有 `profile performance` 与 metric tables。同一材料明确说明 README 未声明具体 Perfetto 集成，所以我们拿到这类报告时，要把它与 Perfetto trace、ART method tracing 分开归档。[来源: DeepResearch/2026-09-08-morning-google-ARTEMIS-真机自然语言自动化-研究材料/04-dump-perf-engineer-cross.md]

用自动化控制器驱动 jank、启动或 soak 实验时，外部刺激也要写进实验记录：输入注入路径，人手点击还是自动化点击，连续点击间隔，弹窗 Safety Net/自愈是否改变冷启动或首帧路径，`ARTEMIS_KEEP_DEVICE_AWAKE` 是否保持唤醒，以及 `DeviceExecutionLock` 是否让单设备同一时刻只有一个任务运行。[来源: DeepResearch/2026-09-08-morning-google-ARTEMIS-真机自然语言自动化-研究材料/04-dump-perf-engineer-cross.md]

这些字段回答的是“这次复现如何施加负载”。ART/JVMTI、Perfetto 和编译期插桩回答的是“目标进程和系统当时发生了什么”。材料还提醒，自动化决策时延会叠在 UI 动画与网络上，因此两类记录要用时间戳或步骤编号对齐。对齐之后，外部控制时延归外部账，应用方法耗时与 ART 事件开销各记各的。[来源: DeepResearch/2026-09-08-morning-google-ARTEMIS-真机自然语言自动化-研究材料/04-dump-perf-engineer-cross.md]



## JVMTI 事件、Attach 与去优化边界

我们用 JVMTI 观察方法事件、检查线程状态或重定义类时，先要确认目标进程允许附加，再确认当前虚拟机提供了所需能力。

### JVMTI 的适用范围

先交代两个词。Native 代码在这里指通过 C/C++ 二进制接口运行的代码，profiler 则是采样或记录程序行为、帮助定位性能问题的工具。ART TI 能观察线程、方法、类、对象分配和 GC，也能设置断点、挂起线程、重定义类。IDE 是 integrated development environment（集成开发环境），SDK 在这里指集成到应用中的开发与采集组件。这套接口可以改变程序执行，所以 Android 给普通应用划了明确的适用范围：

- ART TI 从 Android 8.0 / API 26 开始提供；
- 公共的 `Debug.attachJvmtiAgent()` 从 Android 9 / API 28 开始提供；
- 运行中的 agent 只能附加到 `android:debuggable="true"` 的应用；
- `profileable` 只向受支持的分析工具开放有限能力，JVMTI attach 权限不在其中；
- JVMTI 适合实验室工具、IDE profiler 和专用调试构建，线上发布版监控 SDK 应选择其他公共接口。

Android 官方 [ART TI 说明](https://source.android.com/docs/core/runtime/art-ti) 指出，Android 8 及以上版本由 CTS 检查可调试与不可调试应用各自的 attach 权限、已实现的 JVMTI API，以及 agent 二进制接口的稳定性。

ART TI 属于 AOSP（Android Open Source Project，Android 开源项目），设备厂商无需自行重写整套接口。不同 Android 版本仍可能提供不同的 capability——agent 向当前 JVMTI 环境申请的功能位，比如是否允许生成 GC 事件或给对象设置 tag。

### ART TI、JVMTI plugin 与 agent 的关系

`libopenjdkjvmti` 是 ART 按需加载的 plugin（可由宿主动态装入的功能组件），该组件加载之后，JVMTI 接口才对 agent 可见。agent 文件是 `.so` 共享库，也就是 Android 上常见的 ELF 动态库格式。ELF（Executable and Linkable Format）规定可执行文件与共享库的二进制布局。agent 加载进目标进程后，通过 `jvmtiEnv` 这个 JVMTI 环境的接口指针发起调用，ART 再通过已登记的 callback（回调函数）通知事件。

我们在开发机上可以用 Android Studio 或 adb（Android Debug Bridge）发起调试。对照源码，adb 的 `attach-agent` 命令和应用调用 `Debug.attachJvmtiAgent()` 有两个不同的入口：

```text
adb shell cmd activity attach-agent
    └─ ActivityManagerService → 目标进程的 ActivityThread ─┐
应用进程内调用 Debug.attachJvmtiAgent() ──────────────────┤
                                                        ▼
                                           VMDebug.attachAgent()
                                                        │ ART 检查调试权限
                                                        ▼
                                            Runtime::AttachAgent()

应用进程 ┌─────────────────────────────────────┐
         │ ART runtime                         │
         │   └─ libopenjdkjvmti plugin         │
         │          ▲ jvmtiEnv 调用 / 回调      │
         │          │                          │
         │      libsample-agent.so             │
         │          └─ 有界缓冲与工作线程       │
         └─────────────────────────────────────┘
```

从 shell 发起时，[`ActivityManagerService.attachAgent()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/am/ActivityManagerService.java#19960) 查找目标进程并调用 `enforceDebuggable()`，再由目标进程的 [`ActivityThread`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/app/ActivityThread.java#1719) 投递消息。命令返回成功时，应用可能还没处理这条消息。要确认是否附加成功，得看目标进程的加载日志和 `Agent_OnAttach` 的初始化结果。

应用给自己附加时，[`Debug.attachJvmtiAgent()`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Debug.java#2839) 直接调用 `VMDebug.attachAgent()`，不经 ActivityManager 转发。两条路径都会在进程内经过 [`VMDebug_nativeAttachAgent()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/native/dalvik_system_VMDebug.cc#686) 的 `Dbg::IsJdwpAllowed()` 检查。通过后，ART 才会按需加载插件并尝试附加 agent。

JVMTI 规定了调用语义，没把 agent 和应用隔离开。两者在同一地址空间里，agent 的越界访问、死锁、ABI 不匹配或回调阻塞都会影响目标进程。


### 两种加载时机

#### 独立 ART 进程的启动参数

手动启动 `dalvikvm` 或 `app_process` 时，可以同时指定 `-Xplugin:libopenjdkjvmti.so` 和 `-agentpath`。ART TI 文档提醒，这样加载的 agent 可以修改运行时，不受运行中附加那套安全检查的约束。这条路径主要用于受控的 ART 自测，Zygote 本身不允许加载 agent。

Zygote 是预加载常用框架代码、再通过 fork（从现有进程复制出子进程）派生应用进程的系统进程。普通应用都由已经运行的 Zygote 派生，所以 manifest（APK 中声明组件和运行属性的配置文件）里塞不进 `-agentpath` 这样的启动选项。`system_server` 这类承载核心 Android 系统服务的进程，同样在普通应用可用的范围之外。

#### 运行中附加

Android 提供 shell 命令，把 agent 附加到已经运行的 debuggable 进程。命令示例只展示接口形状。agent 文件必须放在目标进程能读取、SELinux 也允许加载的位置。SELinux 是 Android 的强制访问控制机制，会在普通文件权限之外继续检查进程能否访问和加载该文件。

```shell
adb shell cmd activity attach-agent \
  PROCESS_NAME \
  /data/user/0/PACKAGE_NAME/code_cache/libsample-agent.so=AGENT_OPTIONS
```

`PROCESS_NAME` 填目标进程名，等号后的内容会作为 options 传给 agent；options 是 agent 自行约定的配置字符串。

官方建议把 `.so` 放进应用 Native library 目录，或通过 `run-as` 以应用身份复制到应用数据目录。装载靠 `dlopen()`（进程动态装载共享库的系统函数）完成。把库推到任意公共路径，仍可能卡在文件权限或 SELinux 策略上加载失败。

我们也可以让应用在 API 28 及以上版本调用 [`Debug.attachJvmtiAgent()`](https://developer.android.com/reference/android/os/Debug) 附加自身。下面的代码示例给调试构建留了一个显式开关。

```kotlin
import android.os.Debug

fun attachGcCounterAgent() {
    check(BuildConfig.DEBUG)
    Debug.attachJvmtiAgent(
        "libsample-agent.so",
        "mode=gc-counter",
        object {}.javaClass.classLoader
    )
}
```

`BuildConfig.DEBUG` 是示例自己的开关，不替代 ART 的权限检查。`classLoader` 决定 Native library 的搜索路径。和 shell 命令不同，Java API 要把库名和 `options` 分开传：`library` 要传非空引用，名字里也要避开 `=`。参数合法时，应用不可调试会抛出 `SecurityException`，库加载或附加失败会抛出 `IOException`。排查时我们要保留具体异常。

### Agent_OnLoad、Agent_OnAttach 与 Agent_OnUnload

[`runtime/ti/agent.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/ti/agent.cc) 会查找三个导出符号——共享库向动态链接器公开、可按名称查找的函数入口。

| 符号 | 调用时机 | 工程含义 |
|---|---|---|
| `Agent_OnLoad` | 独立 ART 运行时通过启动参数加载 agent | 普通应用通常不用这条路径 |
| `Agent_OnAttach` | 运行中的进程接受 attach | Android 应用调试最常见 |
| `Agent_OnUnload` | ART 正常关闭时调用，前提是库导出了该符号 | 日常运行中没有与 attach 对称的 detach 回调 |

detach 指在进程继续运行时解除 agent，而 JVMTI 没有与 attach 对称的通用卸载接口。

`Agent::Unload()` 不主动关闭共享库，因为有些 agent 假定库会一直留在进程里。进程被杀时 `Agent_OnUnload` 也未必执行。需要无 agent 的干净基线时，重启目标进程，别再加载该库。

进程还要继续运行时，我们先停用事件，等已有回调和工作线程结束，再释放它们使用的资源。`DisposeEnvironment()` 会让环境失效，但不会等正在执行的回调返回，也不会自动恢复该环境挂起的线程、释放通过 JVMTI 分配的内存或销毁 raw monitor。需要恢复线程、调用 `Deallocate()` 或 `DestroyRawMonitor()` 的，都要在释放环境前处理。


### 最小 agent：只统计 GC 事件

写 agent 时，我们先查询潜在 capability，再只申请本次实验所需的部分。callback 是 ART 在事件发生时调用的 agent 函数。

C++ 示例保留 `GetEnv → capability → callbacks → enable` 这条最小顺序。回调只增加原子计数，避免在 ART 回调线程里做文件 I/O 或复杂分配。

```cpp
#include <atomic>
#include <cstdint>
#include <mutex>
#include <jni.h>
#include <jvmti.h>

namespace {

// 本示例只为64位原子计数可无锁的目标ABI构建，不回退到隐藏锁。
static_assert(std::atomic<uint64_t>::is_always_lock_free);
std::atomic<uint64_t> g_gc_start_count{0};
std::atomic<uint64_t> g_gc_finish_count{0};
std::mutex g_init_mutex;  // 仅初始化使用，GC回调不取此锁。
jvmtiEnv* g_running_env = nullptr;

void JNICALL OnGcStart(jvmtiEnv*) {
  g_gc_start_count.fetch_add(1, std::memory_order_relaxed);
}

void JNICALL OnGcFinish(jvmtiEnv*) {
  g_gc_finish_count.fetch_add(1, std::memory_order_relaxed);
}

struct PendingEnvironment {
  jvmtiEnv* env;
  bool committed = false;
  ~PendingEnvironment() {
    if (!committed) {
      // DisposeEnvironment同时清理该环境的capability和事件。
      // 正式工具还应记录清理错误；此示例只返回初始化失败。
      env->DisposeEnvironment();
    }
  }
};

jint StartAgent(JavaVM* vm) {
  std::lock_guard<std::mutex> lock(g_init_mutex);
  if (g_running_env != nullptr) return JNI_OK;  // 重复attach不再建环境。

  jvmtiEnv* jvmti = nullptr;
  if (vm->GetEnv(reinterpret_cast<void**>(&jvmti), JVMTI_VERSION_1_0)
          != JNI_OK || jvmti == nullptr) {
    return JNI_ERR;
  }
  PendingEnvironment pending{jvmti};

  jvmtiCapabilities potential{};
  if (jvmti->GetPotentialCapabilities(&potential) != JVMTI_ERROR_NONE ||
      potential.can_generate_garbage_collection_events == 0) {
    return JNI_ERR;
  }
  jvmtiCapabilities requested{};
  requested.can_generate_garbage_collection_events = 1;
  if (jvmti->AddCapabilities(&requested) != JVMTI_ERROR_NONE) {
    return JNI_ERR;
  }
  jvmtiEventCallbacks callbacks{};
  callbacks.GarbageCollectionStart = &OnGcStart;
  callbacks.GarbageCollectionFinish = &OnGcFinish;
  if (jvmti->SetEventCallbacks(&callbacks, sizeof(callbacks))
          != JVMTI_ERROR_NONE) {
    return JNI_ERR;
  }
  if (jvmti->SetEventNotificationMode(JVMTI_ENABLE,
          JVMTI_EVENT_GARBAGE_COLLECTION_START, nullptr) != JVMTI_ERROR_NONE) {
    return JNI_ERR;
  }
  if (jvmti->SetEventNotificationMode(JVMTI_ENABLE,
          JVMTI_EVENT_GARBAGE_COLLECTION_FINISH, nullptr) != JVMTI_ERROR_NONE) {
    return JNI_ERR;  // pending销毁时释放整个未提交环境，包含已启用START。
  }
  g_running_env = jvmti;
  pending.committed = true;
  return JNI_OK;
}

}  // namespace

extern "C" JNIEXPORT jint JNICALL Agent_OnAttach(JavaVM* vm, char*, void*) {
  return StartAgent(vm);
}

extern "C" JNIEXPORT jint JNICALL Agent_OnLoad(JavaVM* vm, char*, void*) {
  return StartAgent(vm);
}
```

示例用 C++17、面向 64 位原子无锁的目标 ABI 构建。初始化失败时释放未提交的环境，初始化互斥加缓存环境，避免重复 attach 时再建一份。GC 回调只接触进程全局原子计数，不使用可能已被释放的 env。

它仍省略运行期 stop/restart、计数导出、options 解析和清理错误上报，成功后也把环境保留到进程结束。所以它只是一个最小示例，上面这几块都要在生产 agent 里自己补齐。`jvmtiError` 是 JVMTI API 返回的错误码，完整的调试工具要逐项检查并记录。


工具还要保存 agent 状态机（对“未初始化、运行、停用、释放”等合法状态及转换条件的明确记录），并保证停用时没有 callback 与销毁操作并发。原子计数则保证多个线程更新同一计数器时不产生数据竞争。

[JVMTI 规范](https://docs.oracle.com/en/java/javase/21/docs/specs/jvmti.html#GarbageCollectionStart)规定，`GarbageCollectionStart` 与 `GarbageCollectionFinish` 只报告 stop-the-world 暂停，即各线程都停止修改虚拟机状态的区间。有些收集器可能完全不产生这类事件。两种通知都启用时，开始和结束事件才保证配对。

示例分两次启用通知，两个原子计数器各自统计收到的回调，没有把它们配成完整的暂停区间。要算暂停时长还得记录时间，并发回收阶段和 GC 消耗的全部 CPU 时间要另外度量。

即使收到 `GarbageCollectionFinish`，虚拟机此时仍处于暂停期。两个回调都禁止调用 JNI，只能使用规范明确允许的 JVMTI 函数。示例只做原子加法，解析、分配内存和写文件等工作留给工作线程稍后处理。

<!-- gracker-diagram: a300-15-gc-pauses-not-whole-cycle -->
![GC Start / Finish 报告 STW 暂停区间，完整回收过程还含并发阶段](../../assets/diagrams/ch26/a300-15-gc-pauses-not-whole-cycle.png)

图：ART 通过 JvmtiGcPauseListener 分发 GC 暂停事件；受限回调避开 JNI、分配和阻塞，稍后的工作由安全线程完成。

#### 为什么要先查 capability

如果示例在 `GetEnv()` 就返回失败，还没到申请 GC 事件的阶段。[`GetEnvHandler()`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/OpenjdkJvmTi.cc#1422) 只有在 `IsFullJvmtiAvailable()` 成立且版本受支持时，才接受示例使用的标准 JVMTI 版本号。能加载插件不保证能拿到这个环境。

拿到环境后，ART TI 支持的 capability 仍可能随 Android 版本变化。`GetPotentialCapabilities()` 查询当前环境可申请的功能位，`AddCapabilities()` 再为这个 `jvmtiEnv` 申请所需部分。

HotSpot 是 OpenJDK 在桌面和服务器环境中常用的虚拟机实现，我们得把它声明的能力与 ART 分开看。若把另一个虚拟机或 Android 版本的 capability 写死，初始化失败后就难以区分是平台缺少能力还是 agent 自身出错。

拿到 capability，事件还没有自动开启，完整顺序是：

1. 查询并申请 capability；
2. 用 `SetEventCallbacks()` 登记回调；
3. 用 `SetEventNotificationMode()` 按事件、必要时按线程启用；
4. 运行实验；
5. 先停用事件，再等待 agent 内部工作结束并释放资源。

phase 是 JVMTI 对虚拟机生命周期阶段的划分，例如加载、启动、正常运行和结束阶段。函数与事件各自规定了允许使用的 phase，在错误的 phase 调用会失败，事件也可能不会发出。

回调通常在触发事件的线程上执行。回调参数中的局部引用/临时指针，排进异步队列之前得先处理。原始值可按契约复制。需保留 Java 对象时，仅在该回调允许 JNI 且线程状态合适时建立/释放 global reference，GC 暂停等受限回调则不适用这套做法。消费者线程就是从有界缓冲区取出记录、完成解析、符号化或文件写入的 agent 工作线程。

### 启用事件会怎样影响 ART

为了让调试器观察到所需的事件，ART 有时会让已编译的代码退回解释执行。去优化可能涉及单个方法、指定线程或全部方法与线程，也有些事件启用时不需要去优化。

JVMTI 的开销取决于启用了哪些事件，一句“一次额外回调”概括不了。反过来说，加载任意 agent 也不会自动让全进程进入永久解释执行。[`openjdkjvmti/events.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/events.cc) 把事件启用所需的去优化分成 `kNone`、`kLimited`、`kThread` 和 `kFull`：

| 事件 | Android 17 的去优化要求 | 如何理解 |
|---|---|---|
| breakpoint、exception、method entry、method exit | `kLimited` | 不直接请求全量去优化，仍会启用相应 instrumentation |
| exception catch | `kFull` | 请求所有方法和线程进入全量去优化状态 |
| field access/modification、single step、frame pop、force early return 更新 | 指定线程时 `kThread`，未指定线程时 `kFull` | 线程过滤器会改变影响范围 |
| thread/class、compiled method、GC、monitor、object free、VM object alloc 等 | `kNone` | 不因“启用事件”进入上述去优化路径；回调与数据采集仍有成本 |

表中的英文事件名与源码枚举对应，我们保留原名便于搜索。`kNone` 说的只是启用事件这一步没有进入去优化流程。回调频率、数据复制和 agent 消费照样有开销。

[`deopt_manager.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/deopt_manager.cc) 对请求计数。启用 `kFull` 或 `kThread` 事件时增加相应请求，停用时移除，多个 agent 或事件可以同时持有请求。全量去优化可以撤销，前提是所有相关请求都被移除。

`kLimited` 同样有成本：breakpoint 是调试器设置的代码暂停位置，ART 要处理目标方法及活动调用栈。method entry/exit 则走 ART Instrumentation 的方法事件路径。

入口替换、解释器 stub 与 JIT 的关系见 [1.5 ART 编译、优化与去优化机制](../../part1-fundamentals/ch01-architecture/05-art-compilation-verification-deoptimization.md)。Instrumentation listener 的回调位置与 XTrace 的选择性入口方案见本文前半篇。


### 类重定义的标准入口与 ART 扩展

ART TI 的类定义输入是只包含一个类定义的 DEX，桌面 JVM 通常接收 class file。

同一份 DEX 能否用于重定义，还取决于调用入口。[`ti_redefine.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/ti_redefine.cc) 对普通 `RedefineClasses()` 和结构性扩展采用不同的检查规则。

#### 普通 RedefineClasses

标准入口可以替换方法体，改动类 schema 则会被拒绝。schema 在这里指字段、方法签名、修饰符、父类和接口共同构成的类结构。添加或删除方法、增删字段、改变修饰符或继承关系，都会返回相应 JVMTI 错误。

已经在线程栈上执行的旧方法会成为 obsolete method（仅供现有调用继续执行的旧版本），后续调用才使用新定义。frame 是线程栈里一次方法调用的执行记录，内联则是编译器把被调方法代码嵌入调用点的优化。所以“改了一段代码”离“所有线程立刻执行新实现”还有一段距离：活动 frame、内联、JIT 编译代码和类是否可修改，我们都要逐项检查。

#### 结构性重定义的支持范围

[`ti_extension.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/ti_extension.cc) 可以通过 `GetExtensionFunctions()` 公布 `com.android.art.class.structurally_redefine_classes`。

该函数只在完整 JVMTI 可用且 JNI ID 使用索引模式时出现，调用前必须枚举并匹配扩展 ID。JNI ID 是 Native 代码引用 Java 字段或方法的标识，索引模式通过间接索引解析目标，避免把可移动的运行时内部指针直接暴露为 ID。

`GetExtensionFunctions()` 用于枚举当前实现提供的非标准扩展。结构性重定义函数是否存在要靠运行时查询，标准 `RedefineClasses()` 的默认语义也不因它改变。

结构变更只开放添加方法或字段，删除成员、改父类、改已实现的接口都在范围之外。发生结构性重定义时，ART 会暂停类定义与对象分配、执行 GC、重建受影响的类和实例、更新子类关系。如果运行时有 JIT，还会调用 `InvalidateAllCompiledCode()` 使已有的 JIT 编译代码失效。这样的代价适合 IDE 的受控开发操作，线上热修复要走别的路。

Android Studio Apply Changes 具体走普通重定义、结构性扩展还是其他部署机制，取决于修改内容和工具版本，界面提示本身给不出答案。


### 对象 tag 与堆遍历

heap（堆）是 ART 管理 Java/Kotlin 对象的内存区域，堆遍历会访问其中满足条件的对象。tag 是 agent 与某个对象关联的 64 位整数元数据，应用类的字段里找不到它。`SetTag()` / `GetTag()` 依赖 `can_tag_objects`。

[`OpenjdkJvmTi.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/OpenjdkJvmTi.cc) 为每个 `jvmtiEnv` 建立独立的 object tag table。`GetObjectsWithTags()` 和 [`ti_heap.cc`](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/openjdkjvmti/ti_heap.cc) 中的堆遍历、引用遍历都使用当前环境的表。把 tag 设为 0 就是取消标记。

`ObjectFree` 还需要 `can_generate_object_free_events`，只报告带非零 tag 的对象被回收，全部对象的释放情况要另行设计统计。回调拿到的是 tag，拿不到原对象引用。[规范](https://docs.oracle.com/en/java/javase/21/docs/specs/jvmti.html#ObjectFree)同样禁止在这个回调里调用 JNI，JVMTI 函数也只限明确允许的那部分。

`jlong` 是有符号 64 位整数，tag 的业务含义属于 agent 自身协议。我们设计 tag 时要处理数值复用、溢出、多个 `jvmtiEnv` 之间的隔离和上传隐私。还要记住，对整个堆做遍历或引用追踪本身就可能明显扰动目标进程，这类结果要对照无遍历的基线再下结论。

allocation 指为对象或 Native 缓冲区申请内存。想知道哪些调用栈分配了 Native 内存，Android 10 起可以用 Perfetto 的 [heapprofd](https://perfetto.dev/docs/data-sources/native-heap-profiler) 采样。在 `user` 系统构建上从 shell 采集普通应用时，应用必须可调试或允许 shell 做性能分析。拿到空 profile，我们先检查这两项权限。Android 10 和 11 的 64 位设备还不支持用它采集 32 位进程。

用 [Android Studio Memory Profiler](https://developer.android.com/studio/profile/record-java-kotlin-allocations) 录制 Java/Kotlin 分配需要 `debuggable` 应用。默认的 Full 模式记录所有分配，分配频繁时可能明显拖慢应用，可以切到 Sampled 模式。标准工具回答不了的问题，再考虑自定义 agent。


### attach 前提与发布构建的选择

运行中附加 JVMTI agent，前提是应用为 debuggable。即使应用不通过 Google Play 分发，把 debuggable 构建发给终端用户也会扩大被调试、注入和修改的攻击面。

API 29 起，可以在 `<application>` 内写入 [`<profileable android:shell="true" />`](https://developer.android.com/guide/topics/manifest/profileable-element)，允许受支持的 shell 工具在发布构建上做有限的本地性能采集。它不授予 JVMTI attach 权限。要测时序，尽量用这样的发布构建；开启 `debuggable` 本身就可能明显改变性能。

`<profileable>` 的 `android:enabled` 属性从 API 30 起才有，默认为 `true`。设为 `false` 会同时关闭系统服务和 shell 工具的分析权限；保留默认值也不会替发布构建打开 `android:shell`。

profile 指一次性能采样产生的分析文件或采集过程。

线上发布场景，我们按目标选择公共能力：

| 目标 | 更合适的入口 |
|---|---|
| 业务方法与阶段耗时 | 编译期字节码插桩、`android.os.Trace`、AndroidX Tracing |
| 系统调度、Binder、频率和渲染因果 | Perfetto system trace，受权限与 profileable 约束 |
| Native 分配 | Android 10 起可用 heapprofd，注意系统构建、进程位数和采集权限；也可用 Android Studio Memory Profiler |
| API 35 及以上的应用 profile 请求 | [ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager)，接受限流和不保证执行的契约 |
| Java 崩溃、ANR、进程退出 | 应用稳定性采集；API 30 起可用 [`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo) 查退出原因。`REASON_ANR` 只覆盖因无响应被杀的进程 |
| ART 私有 hook 实验 | 仅在固定版本和受控设备验证，边界见本文前半篇 |

JVMTI 与 [26.12 编译期字节码插桩与监控自动化](12-bytecode-instrumentation-monitoring-automation.md) 的编译期插桩适用范围不同。编译期插桩能进入发布构建，但只能观察构建时选定的点。JVMTI 能在运行中选择事件和类，却要求 debuggable，并可能改变 ART 执行形态。


### 一次可复现的 JVMTI 实验

build fingerprint（系统构建指纹）和 page size（虚拟内存管理的基本页大小）都可能改变 agent 的兼容性或实验结果。commit（源码版本标识）、NDK（Native Development Kit，Android 的 C/C++ 工具链）以及构建 ID 和 `.so` 摘要，则用于把事件、符号文件与唯一二进制产物对应起来。

所以每次实验，我们都应把这些信息存下来：

- 设备型号、Android build fingerprint、API、ABI 和 page size；
- 应用 versionCode、签名摘要、`debuggable`、`profileable` 与构建 ID；
- agent 源码 commit、NDK、编译器、ABI、符号文件和 `.so` 摘要；
- attach 入口、库路径、options、`Agent_OnAttach` 返回值和每个 `jvmtiError`；
- potential / requested / granted capability，即运行时可申请、agent 请求和最终取得的功能位；
- 启用的事件、线程过滤器、开始与停止时刻；
- 无 agent、已 attach 但未开事件、开启目标事件三组对照；
- wall time、CPU time、帧、内存、GC、JIT 状态和丢弃事件数。wall time 指以明确单调时钟测得的实耗时间并注明是否计深睡，非可回拨日历时间戳。CPU time 是线程实际占用处理器的累计时间；
- 进程重启后的恢复结果。

实验结论要限定范围：OEM 指设备或系统构建厂商，Android 17 AOSP 源码能解释参考实现机制，目标 OEM 镜像上的可用性仍要用同一个 agent 验证。一次真机成功，证明的也只是该构建加该配置。

遇到 attach 失败，我们按这个顺序排查：debuggable、ABI、库可读性、SELinux、导出符号、capability 和事件 phase。每一步都有公开状态或错误码可记录，排查的优先级高于扫描 ART 私有内存。


## 全文小结

XTrace 的主要贡献是把“只选择少量目标方法”和“尽量保留原编译执行路径”结合到 ART 方法事件机制上。论文的生产案例与大规模 A/B 数据表明，这条技术路线在作者的基础设施中获得了可用结果。

对照 Android 17 源码，我们得到五条使用上的限制：

- XTrace 依赖 ART 私有 C++ 实现，Android 公共 API 中没有等价入口；
- 论文只报告 Android 5.0–15+，Android 17 兼容性仍待设备验证；
- Android 17 的普通 method tracing 请求 entry/exit hook，最终生效的插桩级别取决于所有请求中的最高级别；
- 论文展示的 ARM64 instrumentation 入口已经变化，适配工作远多于替换符号名；
- Perfetto、调用栈采样、`ProfilingManager` 和编译期插桩各有可覆盖的生产场景。

XTrace 的目标注入、自适应入口和生产控制流程可供诊断工具设计参考。仅凭 v1 手稿和会议议程，还做不到独立复现。要把类似工具放进线上进程，还得审查实现源码，在目标设备上验证兼容性和失败恢复。

JVMTI/ART TI 提供标准的运行时实验入口，可以验证方法事件、GC、对象 tag 和类重定义，但 attach 只对 `debuggable` 应用开放，事件启用还可能触发有限、线程级或全量去优化。它适合 IDE、实验室与专用调试构建。XTrace 那种生产能力依旧要靠私有基础设施，线上应用仍应优先选择 `ProfilingManager`、Perfetto、调用栈采样或编译期插桩。


## 参考资料

1. [XTrace: A Non-Invasive Dynamic Tracing Framework for Android Applications in Production](https://arxiv.org/abs/2512.21555)，arXiv:2512.21555v1，2025-12-25。
2. AOSP `android-17.0.0_r1`：[instrumentation.h](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/instrumentation.h)、[instrumentation.cc](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/instrumentation.cc)。
3. AOSP `android-17.0.0_r1`：[trace.cc](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/trace.cc)、[art_method.h](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/art_method.h)。
4. AOSP `android-17.0.0_r1`：[ARM64 quick entrypoints](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/arch/arm64/quick_entrypoints_arm64.S)。
5. Android Developers：[Debug API](https://developer.android.com/reference/android/os/Debug)、[录制 Java/Kotlin 方法](https://developer.android.com/studio/profile/record-java-kotlin-methods)。
6. Android Developers：[ProfilingManager](https://developer.android.com/reference/android/os/ProfilingManager)、[调用栈采样](https://developer.android.com/studio/profile/sample-callstack)。
7. Android Developers：[Android 17 新增 ProfilingManager 触发器](https://developer.android.com/about/versions/17/features#profiling-manager)。
8. AOSP 文档：[ART TI](https://source.android.com/docs/core/runtime/art-ti)。
9. Perfetto：[Tracing documentation](https://perfetto.dev/docs/)。
10. [26.12 编译期字节码插桩与监控自动化](12-bytecode-instrumentation-monitoring-automation.md)。
11. DeepResearch：`2026-09-08-morning-google-ARTEMIS-真机自然语言自动化-研究材料/04-dump-perf-engineer-cross.md`。
12. [固定XTrace arXiv v1全文](https://arxiv.org/html/2512.21555v1)；[ICSE2026 SEIP官方议程](https://conf.researchr.org/details/icse-2026/icse-2026-software-engineering-in-practice/74/XTrace-A-Non-Invasive-Dynamic-Tracing-Framework-for-Android-Applications-in-Producti)（2026-04-15报告）。
