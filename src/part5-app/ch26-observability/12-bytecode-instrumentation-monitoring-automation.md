---
title: 编译期字节码插桩与监控自动化
chapter: '26.12'
section: '26.12'
status: finalized
applicable_versions: Android 8 (API 26) - Android 17 (API 37)
last_verified: '2026-12-23'
last_source_verified_at: '2026-12-23'
last_idle_audit_at: '2026-12-23T10:43:53+08:00'
last_verified_against: AGP 9.3.3 API and plugin sources, Gradle 9.5.0 docs, ASM 9.11.1 sources, JVMS 17, android-17.0.0_r1 Trace/Looper/ART and Android tracing/profiling docs; host fixtures with Kotlin 2.0.20, ASM 9.6 and JDK 21 only; no Android build or device test
confidence: high
sources:
- type: legacy-reference-preserved
  path: Clippings/Android 应用稳定性剖析与优化 - ASM 与字节码插桩：改写字节码的"神器".md
- type: official
  path: https://developer.android.com/build/releases/agp-9-3-0-release-notes
- type: official
  path: https://dl.google.com/dl/android/maven2/com/android/tools/build/gradle/maven-metadata.xml
- type: official
  path: https://developer.android.com/build/releases/gradle-plugin-api-updates
- type: official
  path: https://developer.android.com/reference/tools/gradle-api/8.6/com/android/build/api/instrumentation/AsmClassVisitorFactory
- type: official
  path: https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/instrumentation/AsmClassVisitorFactory
- type: official
  path: https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/instrumentation/InstrumentationScope
- type: official
  path: https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/artifact/ScopedArtifact.CLASSES
- type: official
  path: https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/artifact/ScopedArtifact.POST_COMPILATION_CLASSES
- type: official
  path: https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/instrumentation/ClassContext
- type: official
  path: https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/instrumentation/FramesComputationMode
- type: official
  path: https://dl.google.com/dl/android/maven2/com/android/tools/build/gradle/9.3.3/gradle-9.3.3-sources.jar
- type: official
  path: https://docs.gradle.org/9.5.0/userguide/build_cache.html
- type: official
  path: https://kotlinlang.org/docs/ksp-overview.html
- type: official
  path: https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.annotation/-annotation-retention/
- type: official
  path: https://kotlinlang.org/spec/asynchronous-programming-with-coroutines.html
- type: official
  path: https://developer.android.com/topic/performance/app-optimization/keep-rule-examples
- type: official
  path: https://developer.android.com/guide/playcore/feature-delivery
- type: official
  path: https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.10
- type: official
  path: https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-4.html#jvms-4.7.4
- type: upstream
  path: https://asm.ow2.io/versions.html
- type: upstream
  path: https://repo.maven.apache.org/maven2/org/ow2/asm/asm/9.11.1/asm-9.11.1-sources.jar
- type: upstream
  path: https://repo.maven.apache.org/maven2/org/ow2/asm/asm-tree/9.11.1/asm-tree-9.11.1-sources.jar
- type: upstream
  path: https://repo.maven.apache.org/maven2/org/ow2/asm/asm-commons/9.11.1/asm-commons-9.11.1-sources.jar
- type: upstream
  path: https://repo.maven.apache.org/maven2/org/ow2/asm/asm-util/9.11.1/asm-util-9.11.1-sources.jar
- type: legacy-reference-preserved
  path: https://developer.android.com/build/asm-instrumentation
- type: legacy-reference-preserved
  path: frameworks/base/core/java/android/os/Trace.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Trace.java
- type: official
  path: https://developer.android.com/reference/android/os/Trace
- type: official
  path: https://developer.android.com/reference/androidx/tracing/Trace
- type: official
  path: https://developer.android.com/topic/performance/tracing
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview
- type: aosp
  path: https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/verifier/class_verifier.cc
- type: official
  path: https://developer.android.com/topic/performance/jankstats
- type: official
  path: https://developer.android.com/google/play/vitals/render
- type: official
  path: https://developer.android.com/google/play/vitals/slow-session
- type: official
  path: https://developer.android.com/develop/ui/compose/tooling/tracing
- type: official
  path: https://developer.android.com/reference/android/os/ProfilingManager
- type: legacy-reference-preserved
  path: tools/base/build-system/gradle-api/src/main/java/com/android/build/api/instrumentation/
tags:
- asm
- bytecode
- instrumentation
- agp
- apm
- monitoring
- compile-time
related_chapters:
- '15.10'
- '17.2'
- '22.10'
- '15.7'
- '17.7'
- '17.11'
- '20.2'
- '26.1'
last_draft_polish_at: '2026-08-15T22:34:03+08:00'
last_review_finalize_at: '2026-08-15T22:34:03+08:00'
last_rework_at: '2026-08-15T22:34:03+08:00'
---

# 编译期字节码插桩与监控自动化

给一组业务入口加 trace（按时间记录代码区间的跟踪片段）、把已有 API 调用改写到监控桥接层、检查某类调用是否符合约束——这类任务规则明确、调用点又多，靠人工逐处埋点很容易漏。字节码插桩（bytecode instrumentation）把这类活交给构建流程：在源码编译成 JVM `.class` 之后、生成 DEX 之前，自动检查或改写指令。

> 源码基线：AOSP `android-17.0.0_r1`；平台语义以 Android 17 / API 37 为准；AGP 的 Instrumentation API 固定在 9.3.3，以覆盖本页用到的 `POST_COMPILATION_CLASSES`。

AGP（Android Gradle Plugin）把 Android 模块接入 Gradle 构建流程。[AGP 9.3 兼容表](https://developer.android.com/build/releases/agp-9-3-0-release-notes)列出的最高 API 级别是 37，最低要求是 Gradle 9.5.0 和 JDK 17；升级时，我们按目标版本的兼容表来。选稳定版时，我们直接看 Google Maven 的 [版本列表](https://dl.google.com/dl/android/maven2/com/android/tools/build/gradle/maven-metadata.xml)：2026 年 12 月 23 日查到，最新的无预览后缀版本是 9.5.3，`release` 标签指向的却是 9.7.0-alpha01。

App 构建期的 visitor 能改写的，是进入当前构建且落在插桩范围内的 class。应用模块可以把依赖库纳入范围，我们仍然只处理验证过的库版本和调用点。设备上的 Android framework（随系统镜像发布的 Java/Kotlin 框架代码）和 ART（`Android Runtime`，负责执行 DEX 并管理应用运行）都来自系统镜像，在这份构建输入之外。

所以性能问题的因果关系要靠运行时数据推导。我们排查时能用的数据，仍然来自公开 Trace API、Perfetto（系统级跟踪的采集与分析工具）、JankStats、网络库接口和业务指标。

## 先确定插桩边界

动手之前，我们先把一套可维护的插桩监控方案拆开看：选择规则、字节码变换、运行时桥接、验证与发布各管一段职责，也各有典型的出错方式。这张表也是后面各节的路线图。

| 层级 | 责任 | 常见错误 |
|---|---|---|
| 选择规则 | 决定哪些 variant、class、method 需要处理 | Release 无条件全量插桩，或误改生成代码与依赖 |
| 字节码变换 | 保证控制流、操作数栈、局部变量和 frame 合法 | 只处理正常 `return`，异常路径没有清理 |
| 运行时桥接 | 采样、限流、隐私处理并写入 Trace/APM | 在热路径分配对象、同步 I/O 或递归调用 |
| 验证与发布 | 校验 class、D8/R8 产物、运行时 trace 和成本 | 只看编译成功，没有检查优化后产物 |

表里有几个词先约定一下。variant 指由构建类型、产品风味等配置组合出的构建变体。frame 指 [stack map frame](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-4.html#jvms-4.7.4)，记录特定字节码位置上局部变量和操作数栈的验证类型，供 JVM verifier（字节码验证器）核对；运行时每次调用方法创建的栈帧（stack frame）则是另一个概念。

表里还有两个监控侧的词：APM（Application Performance Monitoring）指应用性能监控；热路径指调用频繁的代码路径，少量额外工作也可能累积成明显开销。

业务代码里没有手写埋点，编译出的 class 照样已经变了：构建多花多少时间、哪些调用会走到新增指令，要看插桩范围和优化后的产物。所以是否启用、覆盖哪些方法、容许多少成本，我们都以当前工程的测量结果为准。


## ASM Core API 与 Tree API

字节码变换这一层，我们靠 ASM 来做。ASM 是一个直接读写 JVM class 的字节码库：Core API 采用 visitor（访问器）回调，`ClassVisitor` 接收类级结构，`MethodVisitor` 依次接收方法指令，它适合局部、流式的变换，通常无需把整个类的表示保存在内存中。

Tree API 走另一条路：把类读入 `ClassNode`，方法指令保存在 `InsnList`。需要多次遍历同一方法、重排较长指令序列或分析控制流时，它更容易编写，代价是更多内存和对象分配。

两套 API 我们怎么选？依据来自变换本身：

- 入口、出口、调用点替换等局部操作优先使用 Core API。
- 需要查看一个方法的完整指令、异常表和跳转关系时考虑 Tree API。
- 需要全程序调用图、跨类数据流或统一改写 jar 时，视野已经超出单个 class，我们改用 AGP Scoped Artifacts（按当前模块或连同依赖取得整组构建产物的 API）注册独立 task。

### ASM 在构建流程中的位置

把 ASM 放回构建流程里看。以 Kotlin 为例，[KSP](https://kotlinlang.org/docs/ksp-overview.html)（Kotlin Symbol Processing）让处理器读取程序符号，生成源码、资源等文件；Kotlin 编译器再把原有源码和生成的 Kotlin 源码一起编译，使用 Compose 时 Compose Compiler 也参与进来。AGP 的 ASM visitor 处理的是编译后的 JVM `.class`，KSP 那一步生成的源码到这里已经编译成了 class，visitor 手里只有字节码。

再往后，构建会按需做 desugar（把较新的 Java 字节码特性转换成旧 Android 版本可执行的形式）；然后 [D8](https://developer.android.com/tools/d8) 把 JVM 字节码转换成 DEX，开启代码压缩的构建则由 [R8](https://developer.android.com/topic/performance/app-optimization/enable-app-optimization) 按配置做压缩、优化和混淆，同样输出 DEX。


## AGP 9.3.3 的插桩入口

我们通过 Instrumentation API 给 variant 注册一次 factory，AGP 再逐个 class 筛选和创建 ASM visitor；这个过程支持增量处理，不同依赖也可以并行插桩。查询类信息用 [`ClassContext.loadClassData()`](https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/instrumentation/ClassContext)，它在当前类的运行时 classpath 中查询，查不到时返回 `null`。

写多个 visitor 时，我们要分清两份输入：`ClassContext` 保存的是插桩前的静态信息，前一个 visitor 改了父类或接口，后一个 visitor 从 `ClassContext` 查到的仍是原来的继承关系。所以要看上游传下来的类声明，得检查 `ClassVisitor.visit()` 收到的 `superName` 和 `interfaces`。

### Transform API 已被移除

旧的 `com.android.build.api.transform.Transform` 在 AGP 7.2 被废弃，并从 AGP 8.0 移除。[AGP API 更新说明](https://developer.android.com/build/releases/gradle-plugin-api-updates)还列出了两处容易混淆的废弃入口：从 7.2 起，直接挂在 `Component` 上的 `transformClassesWith()` 和 `setAsmFramesComputationMode()` 也已废弃。迁移时，我们按任务选接口：

- 独立处理每个 class：使用 `variant.instrumentation.transformClassesWith()`。
- 读取或变换整组 class：从 AGP 7.4 起可用 `variant.artifacts.forScope()` 和 [`ScopedArtifact.CLASSES`](https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/artifact/ScopedArtifact.CLASSES)。`CLASSES` 包含用户变换，不含 JaCoCo 插桩。全量变换的构建成本较高，建议按构建类型显式开启。
- 在编译后生成新 class 且还要读取已编译 class：用只读的 [`ScopedArtifact.POST_COMPILATION_CLASSES`](https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/artifact/ScopedArtifact.POST_COMPILATION_CLASSES) 作输入，把生成目录追加到 `ScopedArtifact.CLASSES`，避免读写同一个产物形成循环依赖。追加或变换 `CLASSES` 时，这份只读视图保持原样。`POST_COMPILATION_CLASSES` 在 9.3.3 才加入且标有 `@Incubating`，使用它的插件应固定 AGP 版本并保留升级集成测试。

### 注册 AsmClassVisitorFactory

下面的 Kotlin 代码把 factory（为每个 class 创建 visitor 的工厂）注册到应用模块的 release variant，并让 AGP 为修改或新增的方法重算 stack map frame 和最大栈深度。示例使用 `PROJECT`，处理范围是当前 Android 模块的 class。

```kotlin
import com.android.build.api.instrumentation.FramesComputationMode
import com.android.build.api.instrumentation.InstrumentationScope
import com.android.build.api.variant.ApplicationAndroidComponentsExtension
import org.gradle.api.Plugin
import org.gradle.api.Project
import org.gradle.kotlin.dsl.getByType

class TraceInstrumentationPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.pluginManager.withPlugin("com.android.application") {
            val androidComponents =
                project.extensions.getByType<ApplicationAndroidComponentsExtension>()

            androidComponents.onVariants(
                androidComponents.selector().withBuildType("release")
            ) { variant ->
                variant.instrumentation.transformClassesWith(
                    TraceClassVisitorFactory::class.java,
                    InstrumentationScope.PROJECT
                ) { params ->
                    params.packagePrefixes.set(listOf("com.example.app"))
                }

                variant.instrumentation.setAsmFramesComputationMode(
                    FramesComputationMode.COMPUTE_FRAMES_FOR_INSTRUMENTED_METHODS
                )
            }
        }
    }
}
```

这段代码只展示注册关系；到了工程里，我们把包前缀和启用 variant 暴露为插件扩展，免得把示例值复制到多个模块。

`InstrumentationScope` 决定 visitor 处理哪些 class。应用和测试模块可选择 `PROJECT` 或 `ALL`；Android library 的注册范围仅限本项目 class。`ALL` 会处理传递依赖，可能重复修改已插桩库，也会把第三方版本差异纳入兼容范围，所以我们默认从 `PROJECT` 起步，确有处理传递依赖的需求时再评估 `ALL`。

frame 计算模式跟着变换类型选。[`COPY_FRAMES`](https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/instrumentation/FramesComputationMode) 是默认模式，沿用原有 frame 和最大栈深度，适合只加注解或自行维护这些值的 visitor；给方法增加异常处理分支时，用示例中的 `COMPUTE_FRAMES_FOR_INSTRUMENTED_METHODS`。如果改动继承关系后，两个类的最近公共父类也变了，就要按变换后的类层次计算，这时用 `COMPUTE_FRAMES_FOR_ALL_CLASSES`，它会为此额外做一遍非增量的全类计算，构建成本较高。


### Factory 回调的异步约束

写 factory 前，我们先看它的调用契约：[`AsmClassVisitorFactory` 的 8.6 文档](https://developer.android.com/reference/tools/gradle-api/8.6/com/android/build/api/instrumentation/AsmClassVisitorFactory)和 [9.3 文档](https://developer.android.com/reference/tools/gradle-api/9.3/com/android/build/api/instrumentation/AsmClassVisitorFactory)都要求 `isInstrumentable()` 和 `createClassVisitor()` 能处理异步调用。factory 要写成有无参构造器的抽象类，留给 AGP 注入 `parameters` 和 `instrumentationContext`；返回的 visitor 要把回调传给 `nextClassVisitor`，决定不改时直接返回 `nextClassVisitor`。

不同 class 的回调还可能并发发生，所以 factory 要保持无共享状态：可变全局集合、回调里读写共享文件都避开；需要全局统计时，我们放到独立的可缓存任务里做。

下面的代码用于声明可缓存的输入参数、过滤生成类，并把 AGP 提供的 ASM API 版本交给 visitor。

```kotlin
import com.android.build.api.instrumentation.AsmClassVisitorFactory
import com.android.build.api.instrumentation.ClassContext
import com.android.build.api.instrumentation.ClassData
import com.android.build.api.instrumentation.InstrumentationParameters
import org.gradle.api.provider.ListProperty
import org.gradle.api.tasks.Input
import org.objectweb.asm.ClassVisitor

interface TraceParameters : InstrumentationParameters {
    @get:Input
    val packagePrefixes: ListProperty<String>
}

abstract class TraceClassVisitorFactory :
    AsmClassVisitorFactory<TraceParameters> {

    override fun isInstrumentable(classData: ClassData): Boolean {
        val className = classData.className
        val simpleName = className.substringAfterLast('.')
        val inConfiguredPackage = parameters.get().packagePrefixes.get()
            .any { prefix ->
                className == prefix || className.startsWith("$prefix.")
            }

        return inConfiguredPackage &&
            simpleName != "R" &&
            !simpleName.startsWith("R\$") &&
            simpleName != "BuildConfig"
    }

    override fun createClassVisitor(
        classContext: ClassContext,
        nextClassVisitor: ClassVisitor
    ): ClassVisitor {
        return TraceClassVisitor(
            api = instrumentationContext.apiVersion.get(),
            next = nextClassVisitor
        )
    }
}
```

ASM 的库版本和 visitor 构造器的 `api` 参数要分开看：[上游发布的 9.11.1](https://asm.ow2.io/versions.html)（2026 年 10 月 17 日）是库版本；示例把 `instrumentationContext.apiVersion.get()` 传给 visitor，用的是 AGP 提供的 ASM API 级别，这样插件要求的级别就落在构建环境支持的范围之内。

`ClassData.className` 使用点分隔的全限定类名，过滤逻辑据此匹配。除了包前缀，我们还要覆盖 `R` 的内部类，并按工程情况排除生成代码、Data Binding、Hilt、Compose synthetic（编译器合成的方法或类）以及监控 SDK 自身。

参数写成 `Property`、`ListProperty` 或 `RegularFileProperty` 之后，我们还得向 Gradle 声明它算不算任务输入：像 `packagePrefixes` 这样的值用 `@get:Input` 标记，需要读取单个配置文件的内容时，用 `@get:InputFile` 声明文件输入。原因就在后面：回调如果直接读取未声明的 YAML 或 JSON，改了规则后 Gradle 仍可能判定任务已是最新，或从 [build cache](https://docs.gradle.org/9.5.0/userguide/build_cache.html)（跨构建复用任务输出的缓存）取回按旧规则插桩的 class。


## 方法 trace 的控制流

### 显式退出与隐式退出

给方法加 trace，能否在每条返回指令和 `ATHROW` 前插入 `Trace.endSection()`？先看正常返回：`RETURN` 只用于无返回值的方法，带返回值的还要覆盖 `IRETURN`、`LRETURN`、`FRETURN`、`DRETURN` 和 `ARETURN`。

异常有两种容易判断错的情况。一种是当前方法执行了 `ATHROW`，自己的 `catch` 却可能先把异常接住了：这时结束 section 会把后面的处理时间漏掉，等方法返回又会多调一次 `endSection()`。另一种反过来，`repository.load()` 抛出的异常没人接，当前方法会从调用点退出，字节码里可能连一条 `ATHROW` 都没有，漏掉的 `endSection()` 会让同线程后续的嵌套记录错位。

[JVM 按异常表顺序查找处理块](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.10)，我们就利用这个顺序：保留原来的 `catch` 和 `finally`，在表尾追加 catch-all handler（捕获所有传播到方法边界的 `Throwable` 的异常处理块）。正常返回前调用 `endSection()`；只有逃出方法的异常才由这个 handler 调用 `endSection()` 后原样抛出。

构造器要单独对待：它涉及未初始化的 `this` 和 `this()`/`super()` 构造链。`AdviceAdapter` 能帮我们在实例初始化后找入口，但缺少 stack map frame 时，它对字节码形态有额外假设，`onMethodEnter()` 可能漏调或位置不对。所以给方法加异常处理块时，我们还要保留原异常表的优先级，并在访问相关 label 之前调用 `visitTryCatchBlock()`。

示例用 `MethodNode` 缓冲一个方法的指令和异常表，追加 catch-all 后再按 ASM 要求的顺序输出，代价是这棵方法树占用的内存。它跳过 abstract、native、synthetic 方法、实例构造器 `<init>` 和类初始化方法 `<clinit>`，并写入运行时反射不可见的版本标记，供同一规则再次处理时识别。

<!-- gracker-diagram: a297-05-normal-return-and-propagating-exception -->
![先保留原 catch/finally，最后的 catch-all 才清理逃逸异常](../../assets/diagrams/ch26/a297-05-normal-return-and-propagating-exception.png)

图：`MethodNode` 先输出异常表，再输出相关 label。只在返回指令和 `ATHROW` 前做清理，会漏掉调用点的隐式异常退出。

```kotlin
import org.objectweb.asm.ClassVisitor
import org.objectweb.asm.MethodVisitor
import org.objectweb.asm.Opcodes
import org.objectweb.asm.tree.AnnotationNode
import org.objectweb.asm.tree.InsnList
import org.objectweb.asm.tree.InsnNode
import org.objectweb.asm.tree.LabelNode
import org.objectweb.asm.tree.LdcInsnNode
import org.objectweb.asm.tree.MethodInsnNode
import org.objectweb.asm.tree.MethodNode
import org.objectweb.asm.tree.TryCatchBlockNode
import java.nio.charset.StandardCharsets
import java.security.MessageDigest

class TraceClassVisitor(api: Int, next: ClassVisitor) : ClassVisitor(api, next) {
    private var ownerInternalName = ""

    override fun visit(
        version: Int,
        access: Int,
        name: String,
        signature: String?,
        superName: String?,
        interfaces: Array<out String>?
    ) {
        ownerInternalName = name
        super.visit(version, access, name, signature, superName, interfaces)
    }

    override fun visitMethod(
        access: Int,
        name: String,
        descriptor: String,
        signature: String?,
        exceptions: Array<out String>?
    ): MethodVisitor? {
        val next = super.visitMethod(access, name, descriptor, signature, exceptions)
            ?: return null
        val excluded = access and (
            Opcodes.ACC_ABSTRACT or Opcodes.ACC_NATIVE or Opcodes.ACC_SYNTHETIC
        ) != 0
        if (excluded || name == "<init>" || name == "<clinit>") return next

        val traceTag = buildTraceTag(ownerInternalName, name, descriptor)
        // Buffer one method so existing exception handlers keep their priority.
        return object : MethodNode(api, access, name, descriptor, signature, exceptions) {
            override fun visitEnd() {
                super.visitEnd()
                val marked = invisibleAnnotations.orEmpty().any {
                    it.desc == MARKER_DESCRIPTOR
                }
                if (!marked) instrumentMethod(this, traceTag)
                // MethodNode emits the full exception table before its labels.
                accept(next)
            }
        }
    }

    companion object {
        private const val MARKER_DESCRIPTOR =
            "Lcom/example/monitor/TraceInstrumentedV1;"
        private const val TRACE_OWNER = "android/os/Trace"

        private fun endSection() = MethodInsnNode(
            Opcodes.INVOKESTATIC, TRACE_OWNER, "endSection", "()V", false
        )

        private fun instrumentMethod(method: MethodNode, tag: String) {
            val bodyStart = LabelNode()
            val bodyEnd = LabelNode()
            val handler = LabelNode()
            // Insert cleanup only before normal returns. ATHROW is handled once
            // by the catch-all, including exceptions thrown by callees.
            for (instruction in method.instructions.toArray()) {
                if (instruction.opcode in Opcodes.IRETURN..Opcodes.RETURN) {
                    method.instructions.insertBefore(instruction, endSection())
                }
            }
            method.instructions.insert(InsnList().apply {
                add(LdcInsnNode(tag))
                add(MethodInsnNode(
                    Opcodes.INVOKESTATIC, TRACE_OWNER, "beginSection",
                    "(Ljava/lang/String;)V", false
                ))
                add(bodyStart)
            })
            method.instructions.add(bodyEnd)
            method.instructions.add(handler)
            method.instructions.add(endSection())
            method.instructions.add(InsnNode(Opcodes.ATHROW))
            // Existing handlers stay first; only otherwise-escaping Throwable
            // reaches this last handler.
            method.tryCatchBlocks.add(TryCatchBlockNode(bodyStart, bodyEnd, handler, null))
            val annotations = method.invisibleAnnotations ?: mutableListOf()
            annotations.add(AnnotationNode(MARKER_DESCRIPTOR))
            method.invisibleAnnotations = annotations
        }
    }
}

private fun buildTraceTag(
    ownerInternalName: String,
    methodName: String,
    descriptor: String
): String {
    val key = "$ownerInternalName#$methodName$descriptor"
    val digest = MessageDigest.getInstance("SHA-256")
        .digest(key.toByteArray(StandardCharsets.UTF_8))
        .take(6)
        .joinToString("") { "%02x".format(it) }
    val readable = "${ownerInternalName.substringAfterLast('/')}#$methodName"
        .replace('|', ' ')
        .replace('\n', ' ')
        .replace('\u0000', ' ')
    return "${readable.takeUtf16Safely(110)}@$digest"
}

private fun String.takeUtf16Safely(maxCodeUnits: Int): String {
    if (length <= maxCodeUnits) return this
    val end = if (
        Character.isHighSurrogate(this[maxCodeUnits - 1]) &&
        Character.isLowSurrogate(this[maxCodeUnits])
    ) {
        maxCodeUnits - 1
    } else {
        maxCodeUnits
    }
    return substring(0, end)
}
```

回看这段代码：这里假定 Trace 调用本身不出错；`bodyStart` 放在 `beginSection()` 之后，正常返回前插入的 `endSection()` 仍在保护区内，如果这个调用抛出异常，原来的处理块或新增的 catch-all 也可能接到它。新增异常分支后，还要让 AGP 重算 frame。

生产环境的桥接层则必须独立隔离自身故障：诊断代码出错时，业务原本的返回或异常也要原样通过。另外，同步方法自动获取 monitor 发生在方法体之前，那段锁等待在本例的 section 之外。


到了生产环境，visitor 还要按注解、大小、访问标志和业务规则缩小范围。示例里的 V1 标记只保证同一规则的重复处理；规则升级时，我们要从未插桩的输入重新构建，或者明确拒绝旧标记，免得新旧标记叠在一起。

tag 截断和 UTF-16 代理对需要专门测试：短哈希仍可能和别的方法冲突，所以构建产出的完整 ID 映射要检查重复 ID，不同方法撞上时让构建失败，或者扩展 ID。UTF-16 代理对是 Java `String` 用两个 16 位单元表示部分 Unicode 字符的编码方式，截断要落在完整字符之间。

配对与嵌套的规则写在平台里：[`android.os.Trace`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Trace.java)与公开 [Trace API](https://developer.android.com/reference/android/os/Trace)规定，同步 section 必须在同一线程成对并正确嵌套，名称上限为 127 个 UTF-16 code unit。code unit 是 Java `String` 的一个 16 位编码单元，它与用户看到的字符数并不总是一一对应。

示例在构建期就生成固定 tag，把竖线、换行和空字符提前替换掉，省去每次调用时的字符串拼接。tag 的内容我们要克制：一旦带上业务参数、URL、账号或内容摘要，trace 文件也会原样携带这些信息，所以只用低敏感度的稳定标识。

`Trace.isEnabled()` 从 API 29 提供。固定字符串的 `beginSection()` 可以直接调用，因为平台内部会检查 tracing 状态；只有运行时需要构造临时对象或格式化字符串的场景，才值得先调用 `isEnabled()` 避免无效分配。


## 插桩范围的选择

开销按什么估？方法数量只是一个输入，成本还与调用频率、tag 构造、采样逻辑、R8 优化结果、CPU 和是否正在采集 trace 有关。所以这里我们不给“每方法增加多少字节”“每次调用多少微秒”这类通用数字，开销由具体工程的测量来回答。

可用的筛选维度覆盖构建结构和运行特征：

- variant：开发、性能测试、灰度和生产可采用不同规则；
- 模块与包：默认只处理自有代码，依赖库必须逐版本验证；
- 类与方法：注解、接口、访问标志和稳定签名共同决定；
- 热度：谨慎处理循环体、高频 getter、Compose 编译器生成的方法和协程状态机。Kotlin 编译器生成的状态机记录挂起位置，保存恢复执行时需要的局部变量；
- 采样：运行时桥接可按会话、场景或设备分群启用，begin/end 配对在任何分群下都保持成立；
- 预算：用本项目的 clean build、增量 build、APK/Dex 和基准测试建立门禁。

注解只用于构建期筛选时，我们在 Kotlin 侧用 [`@Retention(AnnotationRetention.BINARY)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.annotation/-annotation-retention/)，Java 侧用 `@Retention(RetentionPolicy.CLASS)`；ASM 在 R8 之前就能从 class 读到这些注解。

如果运行时还要通过反射读取方法注解，先把保留策略设为 `RUNTIME`，再按 [R8 的方法注解示例](https://developer.android.com/topic/performance/app-optimization/keep-rule-examples)检查 `RuntimeVisibleAnnotations` 属性、注解类型和被反射访问的方法是否保留。单加 `-keepattributes`，`BINARY` 注解对反射依然不可见。

## 与 R8 的关系

AGP Instrumentation 产生的 class 会继续进入 D8/R8。我们按 R8 看见桥接代码的方式分三类：

- 注入的是直接方法调用：R8 能从调用关系找到桥接类，通常无需为整包添加 `-keep`。
- 桥接类通过反射或 JNI（Java/Kotlin 与原生 C/C++ 代码互调的接口）按名称查找：这些目标在 R8 的普通调用图之外，这一类要配精确的 keep 规则。
- 监控要求与源码方法一一对应：R8 的内联、合并、删除和 outlining 会改变发布产物中的执行形态。outlining 是把多个位置的重复指令抽成共享方法的优化；这类需求要在 minified release（经过压缩和优化的发布构建）上验证 trace，只看未优化 class 会漏掉真实执行形态。

trace tag 的内容在这里也有代价：tag 里若保存插桩前的类名，读源码时会有帮助，内部命名也可能因此暴露。另一种方案是使用稳定的 method ID，并随构建产出一份受控的“ID 到源码符号”映射。崩溃栈仍然用 R8 `mapping.txt` 还原，这两种映射要分开保存和授权。

遇到冲突时，我们按这个顺序来：先缩小插桩范围，确认关键方法在 release 中的形态，再为确有需要的少数位置设置规则；为了保留 trace 结构而对整包禁用优化，就把顺序走反了。


## 网络监控的扩展点选择

网络监控我们优先看现有的公开扩展点。OkHttp 已提供 application interceptor、network interceptor 和 `EventListener`：interceptor（拦截器）可以在请求执行前后读取或调整请求与响应，`EventListener` 则按 DNS、连接、TLS、请求和响应等阶段报告事件。

能在依赖注入容器或 client factory（统一创建网络客户端的工厂）里集中配置时，用这些扩展点就够了；字节码插桩留给没法统一管理的自有调用点，例如把特定构造或 factory 调用改写到一个版本化桥接方法。

绕开扩展点、直接修改 `OkHttpClient.Builder` 的私有字段或重写依赖 jar 内部 `build()`，风险集中在几处：

- 字段名、可见性、Kotlin 实现和构造流程属于库的内部细节，升级时可能改变；
- `InstrumentationScope.ALL` 可能对同一依赖重复处理；
- 多个插件可能改变 visitor 顺序，导致重复 interceptor；
- shaded 依赖、不同主版本和厂商分支的 owner/descriptor 可能不同。shaded 指库在打包时改写了依赖的包名。owner 是调用指令引用的类或接口的内部名，调用继承来的方法时，它可能指向子类。descriptor 则编码了方法参数和返回类型；
- 监控 interceptor 自己发请求时可能形成递归。

这些风险决定了变换的纪律：同时匹配 owner、方法名和 descriptor，只在验证过的库版本上生效，遇到不支持的版本就停止变换，或者给出构建错误。桥接层要保留请求成功、失败、取消和重试的语义。授权头、Cookie、请求体、完整 URL 查询参数等敏感数据，我们一律排除在采集范围之外。

`HttpURLConnection` 这边同理，“某 Android 版本默认切换到 Cronet”之类的假设靠不住。boot classpath 是系统启动时提供给 App 的核心 framework class 集合，其中的 `URL` 或其他系统实现，都在 App 构建期 visitor 的改写范围之外。

包装返回对象还可能破坏调用方的具体类型转换。所以工程若仍在用 `HttpURLConnection`，我们优先在自有网络抽象层计时，或者只改写已经验证过的自有调用点。

## 帧与主线程监控的边界

这一节我们先把对象划分清楚：`Choreographer`、`ActivityThread` 和 `Looper` 属于 Android framework；普通 App 的 AGP 插桩只处理 App 与所选依赖的 class，设备上的 boot classpath 在它的改写范围之外。

运行时反射或 ART hook（在应用运行时替换方法入口）会受隐藏 API、版本差异和完整性策略影响，我们在生产方案里只把它们当非常规手段。这里的隐藏 API 指系统保留、未向普通 App 承诺兼容性的接口。

那帧问题该怎么监控？优先用现成工具链：

- [JankStats](https://developer.android.com/topic/performance/jankstats)：按 Window 提供帧时长、库自身的 jank 启发式判断和 App UI 状态。这个标记和 SurfaceFlinger 的呈现是否逾期之间，只有间接的对应关系。回调要尽快返回，异步分析前先复制所需字段，库会复用 `FrameData`；
- `FrameMetrics` 提供 View 窗口的帧阶段数据，[`FrameMetricsAggregator`](https://developer.android.com/reference/androidx/core/app/FrameMetricsAggregator) 按耗时统计样本数，单凭这份分布还原不了某一帧的执行顺序；
- Macrobenchmark 与 Perfetto：用 Macrobenchmark 在设备上重复运行用户场景，再用 Perfetto 检查 UI thread（执行界面逻辑的主线程）、RenderThread、SurfaceFlinger 和系统调度；
- Android vitals：应用看[慢帧和冻结帧](https://developer.android.com/google/play/vitals/render)；[慢会话（Slow Sessions）](https://developer.android.com/google/play/vitals/slow-session)是游戏专用指标。

字节码插桩在这一层的合适位置是业务侧：给我们自有的列表绑定、图片解码、状态更新或业务事务加上稳定 trace，用时间关系帮助定位慢帧附近执行了什么。判断卡顿时还要记得刷新率可能动态变化，16.6 ms 这类固定数字要结合设备和场景再用。

`Looper.setMessageLogging()` 是公开 API，用它之前先接受两个限制：一个 Looper 只有一个当前 `Printer`，后设置者会替换先设置者；而且它处于消息分发热路径，也就是每条主线程消息都会经过的高频路径。

真要用的话，由统一初始化组件协调，并把回调工作限制为轻量记录。初始化通常有更清晰的做法：显式声明 App Startup initializer（由 AndroidX Startup 负责调用的初始化器），省得为一项监控去修改 `Application.onCreate()` 字节码。


## Kotlin、协程与 Compose 的特殊形态

插桩规则按源码写，字节码却由编译器生成，这道缝隙在 Kotlin 上最明显：默认参数、`inline`、`suspend`、lambda 和 synthetic accessor 都可能让源码和字节码对不上号。synthetic accessor 是编译器为访问受可见性限制的成员而生成的辅助方法，所以按源码函数名写规则时，我们要核对 Kotlin 编译器生成的方法和调用点。

协程把这道缝隙拉得更大，所以排查协程时，我们先反汇编目标 class，看看状态分支落在哪个方法里：具名 `suspend` 函数的状态机可能留在原方法中，编译器生成的 `ContinuationImpl` 子类在 `invokeSuspend()` 里回调它。挂起 lambda 的状态分支则可能就在生成类的 `invokeSuspend()` 里。只按一个方法名匹配，容易漏掉执行片段。

一次源码调用可能挂起多次，还可能换线程恢复。同步 section 只记录当前线程上的执行片段，所以挂起返回时就要结束，恢复执行后再开一段。要把中间的等待也算进去，我们用异步 trace 或能跨线程传递关联标识的 tracing API。

`android.os.Trace.beginAsyncSection()` 和 `endAsyncSection()` 从 API 29 提供。每个 begin 都要用相同的名称和 cookie 调用一次 end；同名并发事件要分配不同的 cookie。API 26～28 可考虑用 [AndroidX Trace](https://developer.android.com/reference/androidx/tracing/Trace) 的同名接口，并在目标设备上核对事件能否成对采到。无论用 cookie 还是其他工具的 flow 标识，都要让标识跟着这次调用一起恢复，恢复到哪个线程，标识就跟到哪个线程。

<!-- gracker-diagram: a297-10-coroutine-logical-and-thread-segments -->
![协程逻辑生命周期与每次线程执行片段分开记录](../../assets/diagrams/ch26/a297-10-coroutine-logical-and-thread-segments.png)

图：物理方法片段可以同步成对结束；把挂起等待和另一线程上的恢复包进一个同步 section，会破坏线程语义。

Compose 面对同样的问题。Compose Compiler 会改变 `@Composable` 函数签名并生成重组相关代码；重组是 Compose 在状态变化后重新执行受影响 UI 代码的过程。基于生成参数或内部方法名的 ASM 规则会随 Compose/Kotlin 版本变化。

要在系统 trace 里看 composable 函数，按官方 [Composition tracing](https://developer.android.com/develop/ui/compose/tooling/tracing) 的 Android Studio 方案接入 `androidx.compose.runtime:runtime-tracing`。这条路径要求 Android Studio Flamingo 或更新版、Compose UI 和 Compose Compiler 至少 1.3.0，采集设备至少 API 30。编译器嵌入的跟踪字符串未经混淆，会增加 APK 体积。

如果要查哪次状态读写触发了重组，官方另有 Recomposition tracing 脚本，要求 `runtime-tracing` 1.13.0 或更新版、设备至少 API 29。这种采集开销较高，只用于调试重组，不用来量耗时。排查 UI 卡顿仍结合 JankStats、Macrobenchmark 与 Perfetto。公开工具覆盖不了、支持的版本又可控时，我们才给 Compose 产物单写 visitor。

## 多模块与依赖范围

Instrumentation 注册在每个 Android 模块的 variant 上。根工程插件可以统一应用配置，但 application、library、dynamic feature 和 test 模块仍要分别注册适配的 Android Components 扩展。

dynamic feature 是独立编译的功能模块，[默认随应用安装，也可以按条件或按需交付](https://developer.android.com/guide/playcore/feature-delivery)，它容易漏：前面的插件只监听 `com.android.application`，功能模块即使应用了同一个插件，这段注册代码也不会执行。

范围策略上，我们从最小范围开始：

- 自有 library 使用 `PROJECT`，在 AAR（Android 库归档）生成前处理该模块 class；
- application 默认使用 `PROJECT`，避免再次处理已插桩 library；
- dynamic feature 通过自己的 `DynamicFeatureAndroidComponentsExtension` 注册 visitor，与应用模块共用同一版本的规则；
- 只有明确要修改未插桩依赖时，application 才使用 `ALL`，并设置依赖坐标、class 和方法签名白名单；
- 跨类全局分析使用 Scoped Artifacts 独立 task，并为它比逐 class visitor 更高的构建成本预留预算。

插件版本、规则版本、AGP 版本和 ASM API 版本都应写入构建产物或诊断信息。多插件共同处理 class 时，我们也要用集成测试把注册顺序和最终结果固定下来。


## 验证一套插桩规则

规则写完只是一半；验证从 class 字节码一路做到设备性能数据，我们一层一层往下走：先在主机上跑通插桩后的 class，再检查 R8 优化后的发布包，最后在设备上验证实际执行路径和开销。

### class 级测试

class 级测试先给 visitor 准备足够的 fixture。fixture 是内容固定、用于重复测试某条变换规则的样例 class，形态上要覆盖正常返回、多个 return、显式 throw、被调用方法抛异常、try/catch/finally、synchronized、宽类型返回值和大方法。验证项包括：

- `CheckClassAdapter.verify()` 的数据流检查通过。它和 JVM 的字节码验证有差别，检查的也只到 JVM class，DEX 留到后面的环节再验；
- class 可由隔离 ClassLoader 加载和执行。ClassLoader 是把 class 字节定义成运行时类的加载器，隔离加载可避免测试进程中已有同名类干扰；
- 正常与异常路径的 begin/end 数量相等，嵌套顺序正确。尤其要测方法内抛出又自行捕获的情况：进入原 `catch` 时，当前方法的 section 应当还开着；
- 原返回值、异常类型、异常 cause（原因异常）和 suppressed（随主异常保留的附加异常）信息不变；
- 已插桩输入再次经过插件时不会重复注入。

对重新生成的方法，`ClassWriter.COMPUTE_FRAMES` 会重算 stack map frame，也隐含 `COMPUTE_MAXS`，一并计算 `max_stack` 和 `max_locals`。至于原来的 `catch` 能否接到同一个异常、`finally` 执行了几次，要运行变换后的 class 才能核对。

### Android 构建集成测试

用 Gradle TestKit 或样例工程覆盖 clean build（清理输出后重建）、incremental build（只重做受改动影响部分的增量构建）、`configuration cache`（复用 Gradle 配置阶段结果）、`build cache`、不同 variant、多模块和依赖范围。`clean` 后仍可能从构建缓存恢复输出。要测不复用任务输出的构建，清理后加上 `--no-build-cache`，再和开启缓存时的结果对照。

分别构建走 D8 的未压缩版本和走 R8 的 minified release，检查 desugar 和 DEX 输出。构建成功和设备上的 [ART 校验](https://android.googlesource.com/platform/art/+/refs/tags/android-17.0.0_r1/runtime/verifier/class_verifier.cc)是两回事：我们要在设备上安装发布包，加载改过的类并执行目标方法，检查有无 `VerifyError`。

产物检查至少包含：

- APK/AAB（安装包与 Android App Bundle）和各 DEX 的大小变化；
- R8 `mapping.txt`（混淆名称映射）、seeds/usage（保留项与删除项报告）和插桩 ID 映射是否随构建归档；
- 目标调用是否存在，排除类是否未被修改；
- Debug 与 Release 的启用规则是否符合配置；
- 依赖升级或 AGP 升级后，owner/descriptor 是否仍匹配。

### 设备与性能验证

在 Android 8 到 Android 17 的代表设备或模拟器上，我们跑关键场景，检查 section 嵌套、线程、异常退出和 R8 优化后的名称。[系统 trace 的采集方式](https://developer.android.com/topic/performance/tracing)要按版本选：Android 8 可用旧版 Systrace 工具指定目标进程，Android 9 的「系统跟踪」应用保存 Systrace 格式，Android 10 起优先用 Perfetto。两种格式都可以用 Perfetto UI 查看。

如果系统轨道有数据，业务 section 却没出现，先确认采集配置选中了目标进程，再查 [App 跟踪条件](https://developer.android.com/reference/androidx/tracing/Trace#forceEnableAppTracing())。默认情况下，API 26～28 要求应用可调试，API 29～30 也支持 `profileable` 应用。API 31 起应用跟踪标记默认开放，仍要启动采集才能看到记录。

模拟器可以用来查功能和配对问题。用 [Macrobenchmark](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview) 测耗时，选电量充足的真机，目标包要 `profileable` 且不可调试。模拟器或低电量设备默认会触发基准测试报错。

构建时间、启动、帧、CPU、分配、包体积和上报量使用同一工程的启用/禁用 A/B 结果评估。这里的 A/B 指只改变“是否启用插桩”这一项条件，然后比较两组结果。

门禁阈值来自该工程的基线分布，文章中的固定百分比不进入门禁。样本还要记录设备、系统、编译模式、温度、场景和 trace 是否启用；我们让这些条件保持一致之后，两组实验的结果才能直接比较。

<!-- gracker-diagram: a297-12-semantic-build-and-device-validation -->
![插桩验收从业务语义到 Android 发布产物逐层推进](../../assets/diagrams/ch26/a297-12-semantic-build-and-device-validation.png)

图：主机测试检查返回值和异常路径，AGP 集成测试检查发布产物，设备测试检查运行时行为和性能。重算 frame 和栈、局部变量的上限，代替不了这些测试。

## 运行时桥接的安全要求

我们让插桩代码只调用参数少、职责单一的接口，采样与存储等复杂策略留在版本化桥接层。这一层要满足：

- 可快速关闭，失败时不阻塞业务；
- 文件或网络 I/O 放到主线程之外；
- 密钥、访问令牌、正文、完整 URL 和用户输入都排除在记录之外；
- 有递归保护，监控 SDK 自身不再触发同类监控；
- 处理采样、缓冲上限、背压和进程退出。背压是下游写入或上传变慢时，限制上游继续产生日志，避免内存无界增长；
- 事件包含 schema、插件、规则、App 和 Android 版本。schema 是事件字段、类型与兼容规则的版本化定义；
- 监控异常独立计数，业务异常照常抛出。

Android trace 通常用于短时诊断。生产环境需要长期数据时，保存的是聚合结果——场景级耗时、计数、分位数和低基数状态，每个方法的原始事件留给诊断现场。

低基数表示字段只有少量可枚举取值，例如页面类型；它比完整 URL 或用户 ID 更适合聚合。

碰到罕见问题，我们先获得授权，限定采集范围。Android 15（API 35）起，App 可以通过 [`ProfilingManager`](https://developer.android.com/reference/android/os/ProfilingManager) 请求系统采集指定类型的性能数据，大多数场景下官方建议用 AndroidX 封装来构造请求。系统会限流，采集也可能延迟启动，所以提交了请求，结果仍可能拿不到。系统返回的数据经过脱敏，仍要按隐私与存储策略处理。低版本设备或没拿到结果时，可按设备支持的方式采集系统 trace，或在可控环境里复现。


## 验收清单

- 构建插件使用 `variant.instrumentation`，已移除的 Transform API 清理干净。
- factory 无共享可变状态，所有配置都声明为 Gradle 输入。
- 默认 scope 为自有 class；处理第三方依赖时有坐标和签名白名单。
- visitor 覆盖隐式异常退出，本地捕获异常时不会提前结束 section。同步 section 在同一线程正确嵌套，异步事件按名称和 cookie 配对。
- 新增控制流后选择合适的 frame computation mode。
- trace tag 不超过公开 API 限制，不包含用户或业务敏感数据。
- 过滤抽象、native、生成类、监控 SDK 自身和不适合处理的热方法。
- 网络监控优先使用客户端公开扩展点，framework 与依赖私有字段保持原样。
- 帧监控使用 JankStats、FrameMetrics、Macrobenchmark 与 Perfetto，`Choreographer`、`ActivityThread` 一类 framework 类保持原样。
- Kotlin 协程与 Compose 使用符合其执行模型的 tracing 方案。
- class fixture、Gradle 集成、minified release 和 Android 设备测试均通过。
- 成本门禁基于当前工程实测，保留可关闭开关和规则版本。

## 全文小结

编译期字节码插桩可以重复执行、检查变更，并在发布前验证。设计时我们把变换范围、控制流正确性、R8 后产物、运行时成本与数据隐私同时约束住，监控代码才不会成为新的稳定性问题。
