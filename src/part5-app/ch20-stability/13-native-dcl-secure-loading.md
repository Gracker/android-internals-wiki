---
title: Native 动态库安全发布、装载与回滚
chapter: '20.13'
section: '20.13'
status: finalized
applicable_versions: Android 14 (API 34) - Android 17 (API 37); System.load writable-file enforcement requires Android 17 with targetSdkVersion 37
last_verified: '2026-11-19'
last_source_verified_at: '2026-11-19'
last_idle_audit_at: '2026-11-19'
last_verified_against: Android 17 behavior changes and AOSP android-17.0.0_r1 Runtime, VMRuntime and bionic linker; Android 14 safer DCL and current Android DCL security guidance
confidence: high
sources:
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17#safer-dcl
- type: official
  path: https://developer.android.com/about/versions/14/behavior-changes-14#safer-dynamic-code-loading
- type: official
  path: https://developer.android.com/privacy-and-security/risks/dynamic-code-loading
- type: official
  path: https://developer.android.com/ndk/guides/jni-tips#native-libraries
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: aosp
  path: https://source.android.com/docs/core/permissions/namespaces_libraries
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/lang/Runtime.java
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/libart/src/main/java/dalvik/system/VMRuntime.java
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker.cpp
tags:
  - stability
  - native
  - dynamic-code-loading
  - secure-loading
  - elf
  - system-load
  - rollback
related_chapters:
- '1.6'
- '1.7'
- '4.5'
- '20.3'
- '20.12'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch20-stability/07-16kb-native-library-compatibility.md
- src/part5-app/ch20-stability/13-android17-native-dcl-stability.md
---

# Native 动态库安全发布、装载与回滚

Native 动态库能被 linker 装入，只是走完了安全发布的第一步。把 `.so` 交给用户之前，我们还要确认文件来自可信来源、发布过程没有暴露半成品、加载时已不可写，并且新版本失败后能回到最近一次确认可用的版本。

> 源码基线：AOSP（Android Open Source Project，Android 开源项目）`android-17.0.0_r1`。

动态代码加载（Dynamic Code Loading，DCL）指应用在运行时加载可执行代码。代码可能来自下载、插件，也可能随当前 APK（Android 安装包）或 AAB（用于发布的 Android App Bundle）交付后再释放到文件，所以交付来源与实际加载路径要分别记录。本章讨论其中的原生动态库：由 C/C++ 等语言编译为机器码、通常以 `.so` 为扩展名的共享库。

Android 17 给 `System.load(path)` 这条路径加上了原生 DCL 的只读要求：应用运行在 Android 17（API 37）上、target SDK（应用向系统声明已适配的目标 API 级别）为 API 37 或更高时，`System.load()` 一旦发现目标文件仍可写，就会在进入 native linker（原生动态链接器）之前抛出 `UnsatisfiedLinkError`。

命中这条规则的常见场景有：运行时下载 `.so`、从插件包解压 `.so`、把 assets（随安装包携带的原始资源目录）中的库释放到私有目录，以及为兼容旧系统而再次解压并加载库。

这项检查针对的只是“加载时文件仍可修改”这一种竞态。文件来源是否可信、内容是否完整，要由签名、哈希、ABI、ELF、依赖库与回滚检查各自回答，只读权限覆盖的只是加载时刻的一项。排查时我们分别收集平台只读检查、发布文件可信度和动态链接失败三方面的记录。

16 KB 页的 ELF、APK 与运行时兼容检查由 [4.5 16 KB Page Size 与 Android 性能](../../part1-fundamentals/ch04-memory/05-16kb-page-size.md) 统一维护，本文只在独立 `.so` 发布时引用该检查结果。

## Android 17 的 Native DCL 装载边界

### 四条加载路径的检查范围

选择加载入口，或者排查“同一份 `.so` 换个入口加载，为什么没有被只读检查拒绝”时，我们先要弄清四个入口在 AOSP 源码里各自走哪条 Java 路径。`System.load()` 接收库文件的绝对路径，`System.loadLibrary()` 接收去掉 `lib` 前缀和 `.so` 后缀的逻辑库名。`ClassLoader` 是 Java/Android 用来查找类和原生库的加载器，`dlopen()` 则是 C/C++ 代码直接请求 bionic 动态链接器打开共享库的函数。四者的调用路径与是否经过可写检查见下表：

| 入口 | Android 17 AOSP 调用路径 | 是否执行 `Runtime.load0()` 的可写检查 | 使用建议 |
|---|---|---:|---|
| `System.load("/abs/libx.so")` | `System.load() -> Runtime.load0() -> nativeLoad()` | 是 | 自行管理原生 DCL 时需要适配的入口 |
| `System.loadLibrary("x")` | `Runtime.loadLibrary0() -> ClassLoader.findLibrary() -> nativeLoad()` | 否，当前源码未经过同一段检查 | APK/AAB 随包库的常规入口，优先使用 |
| 自定义 `ClassLoader.findLibrary()` 配合 `loadLibrary()` | `loadLibrary0() -> nativeLoad()` | 否，当前源码未经过同一段检查 | 不可用来规避安全要求；仍要验证来源和链接结果 |
| 原生代码直接调用 `dlopen()` | bionic 动态链接器 | 否，不进入 Java `Runtime.load0()` | 只说明调用边界，不构成兼容方案 |

表中的差异直接来自源码里的调用关系：`Runtime.load0()` 先检查文件，再调用 `nativeLoad()`；`loadLibrary0()` 让 `ClassLoader` 找到文件，就直接调用 `nativeLoad()`，中间没有这一段检查。C/C++ 中的 `dlopen()` 则直接进入 bionic 动态链接器，全程不经过 Java 的 `Runtime.load0()`。所以判断某个入口是否会被只读检查拦下，看的就是这条调用链；它以当前基线为准，未来版本是否相同要另行核对。

换用 `dlopen()` 能绕开的只有这段 Java 检查，下载下来的代码并不会因此变得更可信。原生库仍然受链接器命名空间、ELF 格式、`DT_NEEDED` 依赖项、符号解析、进程位数和 16 KB 页面大小这些条件约束，远程 DCL 还可能违反 Google Play 政策。

所以迁移时应优先减少 DCL，随应用发布的库继续使用 `System.loadLibrary()`。

必须保留 DCL 时，无论入口是否触发当前的 Java 检查，我们都执行同一套只读发布与来源验证。

### `Runtime.load0()` 的检查顺序

排查时我们按 `load0()` 的步骤顺序对照，就能知道异常是哪一步抛出的。对应源码是 `libcore/ojluni/src/main/java/java/lang/Runtime.java`：

1. 要求传入绝对路径，否则抛出“`Expecting an absolute path of the library`”。
2. 读取进程 UID（Linux 用来标识进程所属用户的数字）。只有普通应用 UID 才进入这条检查：源码把 root 超级用户（0）、Android 系统身份 system（1000）和 `adb shell` 使用的 shell 身份（2000）排除在外。
3. 条件表达式先要求 `file.toPath().getFileSystem().isReadOnly() == false`，再判断 `File.canWrite() == true`。前一项由固定实现 `UnixFileSystem.isReadOnly()` 直接返回 `false`，并不会去对该路径的挂载点做逐文件 `statvfs` 查询；具体挂载是否可写，要另行确认。条件满足后写警告日志，统计事件还受单独的日志开关控制。
4. Android 17 的功能开关已启用、系统 API 不低于 37，且兼容性变更对该应用生效时，抛出“`Attempt to load writable file: ...`”。`VMRuntime.java` 把这项变更标为从 target SDK 37 开始启用。
5. 以上检查都通过，才调用 `nativeLoad(filename, classLoader, caller)` 进入后续的加载阶段。


线上诊断要同时记录 mode bit 与 `canWrite()` 两项，并在调用 `System.load()` 前确认 `canWrite()` 为 `false`。这两项的含义不同：`File.canWrite()` 是当前进程对该路径的可写判断，平台检查看的就是它的返回值；mode bit 是 `stat` 返回的 Unix 所有者、组和其他用户权限位，`0400` 代表“仅所有者可读”。所以看到 `0400`，检查是否通过仍以 `canWrite()` 为准。

文件权限和目录权限要分开看。inode 是文件系统保存文件内容位置与权限等元数据的对象，目录项负责把文件名指向 inode。文件改成 `0400` 之后，拥有可写父目录的进程仍可能执行 `unlink`（删除目录项）或 `rename`（更换目录项名称或目标）。

所以仅去掉写权限，对同 UID 的代码起不到隔离作用：已打开的可写 fd 仍然可写，文件所有者仍可以重新更改权限。发布者必须关闭自身的写 fd，其他合作组件同样不得保留可写句柄或重新开放写入。要让某个路径始终指向同一组字节，靠的是版本化路径、禁止覆盖、签名校验和版本选择记录配合。


## 可信发布与回滚协议

### 来源、内容、位置与生命周期校验

决定保留 DCL 之后，我们要回答的是：一个下载来的 `.so` 要经过哪些检查才能交给 linker。Android 官方建议尽量避免动态代码加载，并把代码放在可信位置；业务需要下载原生模块时，至少要做到下面四类校验：

- **来源**：发布系统用私钥为清单生成数字签名，应用用内置公钥或受控公钥链验证签名，以此确认清单来自获授权的发布者。SHA-256 若和文件由同一个未认证响应一起下发，就只能帮助发现传输损坏，攻击者仍可以把二者同时替换。
- **内容**：经签名的清单要覆盖模块名、版本、ABI、长度、SHA-256、ELF Build ID、最低应用版本、最低/最高 API，以及允许回滚到哪些版本。
- **位置**：文件只放进应用私有目录。共享外部存储不去加载，其他进程可写的路径也不予信任。
- **生命周期**：每个版本使用独立路径，发布后就不再覆盖。版本选择记录只指向已验证文件，失败的版本持久化标记为 `BAD`。

清单里的几个名字，我们先过一遍含义。SHA-256 是文件内容摘要。ABI（应用二进制接口）描述 CPU 架构、位数和调用约定。ELF 是 Android 原生库采用的可执行与可链接文件格式，Build ID 是链接器写入的构建标识。


Android 官方安全指南还提醒，许多 DCL 形式，尤其是从远端获取代码，可能违反 Google Play 政策并导致应用被暂停。系统允许加载，商店未必允许发布，这是两个独立的判断，后者要按实际下载内容和分发方式单独审查。

### 用发布状态机隔离未完成文件

发布过程最怕半成品被加载线程看到。我们把下载、验证、发布和启用表示成一个状态机，也就是把发布过程拆成有限状态及其允许转换的模型：

`STAGED -> VERIFIED -> PUBLISHED -> SELECTED -> LOADED`

各状态含义如下：

- `STAGED`：临时文件已经创建，尚未进入加载线程的选择范围。
- `VERIFIED`：签名清单、内容摘要、长度、ABI 和 ELF 元数据均已通过验证。
- `PUBLISHED`：临时文件已在同一文件系统内通过原子 `rename` 切换到唯一版本路径。这里的“原子”指其他进程只能看到切换前或切换后的目录项。
- `SELECTED`：小型选择清单已通过 `AtomicFile` 或等价协议更新。`AtomicFile` 用于整份小文件替换，线程和跨进程的互斥要由使用者自己保证，包括 `openRead()` 在内的访问都须遵守同一同步协议。固定实现对部分同步/重命名失败只记录日志，所以要求严格持久性时，`finishWrite()` 正常返回还不够，要另外确认已落盘。
- `LOADED`：当前进程已经加载该版本。之后再修改选择清单，只影响尚未加载它的进程。

签名、哈希、ELF 校验或加载失败如果是可捕获的，处理方式一致：把该候选版本标记为 `BAD`。回滚只更新选择记录，已发布的文件保持原样。`LOADED` 仅表示加载调用返回了，离业务健康还差一步，经过约定的试运行和健康确认后，这个版本才能提升为 `last-known-good`。

原生构造函数或 `JNI_OnLoad` 触发的致命信号是另一类失败，Java 的 `catch (UnsatisfiedLinkError)` 兜不住它。所以调用加载 API 前要先持久化本次尝试，由下一进程结合这条未确认尝试与退出证据执行隔离策略；崩溃进程自己补写 `BAD` 这件事，协议并不依赖它。

<!-- gracker-diagram: a219-05-publish-state -->
![文件发布、进程加载与业务健康分别确认](../../assets/diagrams/ch20/a219-05-publish-state.png)

图：可捕获失败记BAD；原生致命退出由下一进程结合加载尝试与退出证据处理，已加载进程不强行热换。

启用时机上还有一个限制：Android 并没有面向应用的通用、可靠的原生库卸载和同进程热切换协议。库被某个 `ClassLoader` 加载后，JNI（Java Native Interface，Java/Kotlin 调用 C/C++ 的接口）注册、静态对象、线程、TLS（线程局部存储）和函数指针都可能仍被引用。所以较稳妥的做法是等下次进程启动再启用；需要即时切换时，可以把插件放进能够单独重启的隔离进程。

#### 发布顺序

落到具体步骤上，发布进程要先持有跨进程锁，让同一应用的多个进程互斥执行发布操作，并确保临时文件与目标文件位于同一私有文件系统。我们建议的执行顺序如下：

1. 使用唯一临时文件名和 `O_CREAT | O_EXCL | O_CLOEXEC | O_NOFOLLOW` 创建文件。前几个标志要求新建且不复用已存在文件、执行其他程序时关闭描述符；`O_NOFOLLOW` 显式拒绝末级符号链接。它不保护父目录组件，受控私有根目录、路径组件白名单和目录生命周期仍由外层保证。
2. 保持写入用的文件描述符（file descriptor，fd）处于打开状态，立即调用 `fchmod` 把文件设为仅所有者可读。
3. 通过已打开的 fd 流式写入，写入过程中限制字节总数并计算摘要。完成后 `fsync` 文件，关闭本次拥有的写 fd，再进入发布与加载。
4. 验证已签名清单、长度、摘要、ABI、ELF 的位数与机器类型、Build ID 和依赖声明。
5. 在发布锁内确认目标不存在，再用 `rename` 切换到唯一版本路径。若要求设备掉电后仍可恢复，随后还要同步父目录。
6. 原子更新选择清单。加载者只读取 `PUBLISHED` 且已被选择的版本。
7. 再次检查 `canWrite() == false`，然后调用 `System.load()`。

<!-- gracker-diagram: a219-06-publish-order -->
![暂存字节先验证并关闭写 FD，之后才对外发布](../../assets/diagrams/ch20/a219-06-publish-order.png)

图：外层持跨进程锁，控制父目录和不覆盖规则；O_NOFOLLOW只拒绝末级符号链接。

上面“先设为只读，再通过已打开的 fd 写入”利用的是 Linux 的文件访问规则：`fchmod` 会影响之后打开文件时的权限检查，但不会撤销已经成功取得的写入权限。Android 14 的 DCL 文档采用的也是先设只读、后写内容，目的同样是缩短其他线程打开可写文件的时间窗口。

下面的 Kotlin 代码只演示文件发布的主要顺序。受控私有目录与路径组件校验、跨进程锁、目录 `fsync`、ELF 解析和选择清单由外层负责；签名清单的序列化和字段在本次操作内必须保持不变，长度上限还要通过应用策略校验：

```kotlin
private fun publishLibrary(
    source: InputStream,
    tmp: File,
    finalFile: File,
    manifest: SignedNativeManifest,
    pinnedKey: PublicKey,
): File {
    require(tmp.parentFile == finalFile.parentFile)
    require(verifyManifestSignature(manifest, pinnedKey))
    require(finalFile.name == manifest.fileName)
    require(manifest.size >= 0L) // 外层另校验应用允许的最大文件长度。
    require(!finalFile.exists())

    val digest = MessageDigest.getInstance("SHA-256")
    val flags = OsConstants.O_WRONLY or
        OsConstants.O_CREAT or
        OsConstants.O_EXCL or
        OsConstants.O_CLOEXEC or
        OsConstants.O_NOFOLLOW
    val fd = Os.open(
        tmp.absolutePath,
        flags,
        OsConstants.S_IRUSR or OsConstants.S_IWUSR,
    )

    try {
        // Android 的 FileOutputStream(fd) 不拥有 fd；由这里负责关闭。
        java.io.Closeable { Os.close(fd) }.use {
            Os.fchmod(fd, OsConstants.S_IRUSR)
            FileOutputStream(fd).use { output ->
                var written = 0L
                source.use { input ->
                    val buffer = ByteArray(DEFAULT_BUFFER_SIZE)
                    while (true) {
                        val count = input.read(buffer)
                        if (count < 0) break
                        require(count.toLong() <= manifest.size - written)
                        output.write(buffer, 0, count)
                        digest.update(buffer, 0, count)
                        written += count
                    }
                }
                require(written == manifest.size)
                output.fd.sync()
            }
        } // 成功或异常均结束本次 fd 所有权；发布前不再保留写句柄。

        require(tmp.length() == manifest.size)
        require(digest.digest().contentEquals(manifest.sha256))
        verifyElf(tmp, manifest)
        require(!tmp.canWrite())
        Os.rename(tmp.absolutePath, finalFile.absolutePath)
        return finalFile
    } catch (t: Throwable) {
        tmp.delete()
        throw t
    }
}
```

这段代码有几处细节要看。它把整个库流式写入而不读入内存，写入量超出已签名长度就拒绝，摘要覆盖的正是写入 fd 的同一串字节。Android 的 `FileOutputStream(FileDescriptor)` 固定使用 `isOwner=false`，其 `close()` 不关闭传入的 fd，所以额外的 `Closeable` 必不可少：原始 FD 的所有权只能靠它结束，流的 `.use` 做不到。`verifyElf()` 即使需要重新打开文件，仅所有者可读的权限也允许当前应用读取。

<!-- gracker-diagram: a219-07-borrowed-fd-owner -->
![Android 的流借用 FD，发布者负责最终关闭](../../assets/diagrams/ch20/a219-07-borrowed-fd-owner.png)

图：关闭写句柄发生在rename前；记录器或代码结构不能因“只读文件”省略原始FD所有权。

这个示例依赖外层跨进程锁来保证只有一个合作发布者，原因是：`require(!finalFile.exists())` 和之后的 `Os.rename()` 是两次操作，检查与切换之间留有窗口，“目标存在时绝不覆盖”这个语义在这里没有原子保证；POSIX（类 Unix 系统接口规范）的 `rename` 还可能替换已有目标。所以威胁模型若包含不遵守该锁的同 UID 写入者，生产实现要换成支持原子“不覆盖”语义的系统接口或等价协议。

`rename` 成功后，还要按持久性要求同步父目录，等发布状态写入成功，才允许加载。

#### `File.renameTo()` 的用途与局限

`File.renameTo()` 只返回布尔值，失败到底是路径、权限还是文件系统错误，从返回值上看不出来；`Os.rename()` 失败时会提供 `ErrnoException`，可以据此区分这几类错误。但“目标存在时失败”这类附加规则，两层 API 都没有提供，要在调用侧自行保证。无论用哪一层，源与目标都应位于同一文件系统；需要禁止覆盖时，还要引入具备原子“不覆盖”语义的操作。

原子 `rename` 保证的是运行中的观察者看不到半次目录项切换。至于掉电后目录更新是否已持久化、选择清单是否已更新，都在它的保证范围之外，所以恢复逻辑要分别处理“文件未发布”“文件已发布但尚未选择”“选择记录已提交”这几种状态。启动扫描时，我们只接受签名完整且状态为 `PUBLISHED` 的版本，未被引用的临时文件可以延迟清理。


### ABI、ELF 与动态链接条件

只读检查通过后，`nativeLoad()` 才进入 ART（Android Runtime，Android 应用运行时）和 bionic 动态链接器的加载路径，这一阶段的问题在应用侧同样表现为 `UnsatisfiedLinkError`。我们逐项来看。

#### 选择与当前进程匹配的 ABI

应用进程可能以 32 位或 64 位运行，而直接取 `Build.SUPPORTED_ABIS[0]` 拿到的是设备支持列表的第一项，它不一定对应当前进程。所以我们选择模块时要同时检查：

- `Process.is64Bit()` 与 ELF `EI_CLASS` 是否一致；`EI_CLASS` 表示该文件采用 32 位还是 64 位格式。
- ELF `e_machine` 与清单声明的 ABI 是否一致；`e_machine` 表示目标指令集架构，例如用于 64 位 Arm 的 AArch64。
- 所选 ABI 是否可供当前进程使用，设备理论上支持的全部 ABI 只是参考。
- 清单中的版本和 Build ID 是否与文件内记录一致。

多个 ABI 复用同一个版本目录，错误文件就可能覆盖正确文件，最后剩下的就只有动态链接错误。所以目录至少应包含固定格式的模块名、ABI 和不可变版本号，例如 `files/native/arm64-v8a/feature/42/libfeature.so`。

#### 检查 `DT_NEEDED` 与链接器命名空间

`DT_NEEDED` 是 ELF 动态段中声明直接依赖库名的条目。链接器命名空间（linker namespace）则规定一组库能够看见和加载哪些其他库。两者合起来，发布前要确认：每个依赖都能在调用方 `ClassLoader` 对应的命名空间中解析。

发布前要避开两件事：依赖未向应用公开的私有平台库，以及按猜测顺序手工逐个调用 `dlopen()`，后者在系统升级后很容易失败。发布前可以用工具链中的 `readelf -d` 读取 ELF 动态段并列出 `DT_NEEDED`，再与 APK 随包库及系统允许应用访问的公共库核对。

回到入口的差异上。在基线源码中，`System.load()` 与 `System.loadLibrary()` 最终都会把调用类及其 `ClassLoader` 传给 `nativeLoad()`：前者直接使用绝对路径，并额外经过 `load0()` 的只读检查；后者先由 `ClassLoader.findLibrary()` 把逻辑库名解析为文件。所以排查命名空间问题时，我们要记录实际调用类、`ClassLoader` 和解析后的路径。只凭 API 名称判断依赖环境，这两个入口的差异就会被漏掉。


#### 16 KB 页面大小要检查 ELF 程序头

ELF 程序头描述运行时如何把文件映射进内存，其中 `PT_LOAD` 条目代表需要加载的段，`p_align` 表示该段要求的对齐方式。运行时释放出的独立 `.so`，按 4.5 节的规则检查这些字段即可。

APK ZIP 对齐只影响从 APK 直接 `mmap` 未压缩库的路径，`mmap` 是把文件内容映射到进程虚拟内存的系统调用。文件一旦解压到私有目录，加载条件就回到这个独立文件自身的 ELF 段对齐上，ZIP 里的偏移对齐就不再是考虑因素。所以 ELF 段对齐与 APK ZIP 对齐要分别检查。


### 多进程与回滚

多进程应用可能会遇到这样的时序：主进程正在发布版本 B，远程服务仍按旧清单加载版本 A，清理线程随后把 A 删掉了。针对这种时序，我们采用以下约束：

- 只有一个发布者能够持有跨进程锁，版本文件发布和选择清单更新都在锁内完成。所有通过 `AtomicFile` 访问选择清单的线程和进程也必须参与互斥；读取者拿到已验证的快照后，再按模块生命周期协议使用该版本。
- 读取者只加载状态为 `PUBLISHED` 的不可变路径，不打开临时文件。
- 已加载和仍准备按旧选择加载的版本，都可能还被引用。只保留 `active` 与 `last-known-good` 是最低的恢复保留策略，它说明不了其他旧版本已经无人使用；缺少可靠的进程/租约跟踪或已证明的静默期时，更早的版本先不要删。
- 版本 B 失败后写入 `BAD` 记录，把版本选择切回 A；同一进程不要无限重试 B。

文件锁只表示当前有没有进程占用它，前一次发布有没有完成，锁本身回答不了。进程被终止后，内核会释放锁，磁盘上却可能留下临时文件，或者停在“文件已发布、选择记录未更新”的中间状态。所以恢复时我们要以签名清单和持久状态为依据：现在能取得锁只说明锁空闲，上一次操作是否成功要看持久状态。

<!-- gracker-diagram: a219-11-multiprocess-retention -->
![选择切到 B 不证明旧进程已停止引用 A](../../assets/diagrams/ch20/a219-11-multiprocess-retention.png)

图：双版本保留是最低恢复策略；其他旧进程或准备加载者可能仍需更早路径，没有生命周期证据就延迟清理。

## 故障分类、诊断与发布验证

### 失败分类与处理

同一个 `UnsatisfiedLinkError` 可能来自多个加载阶段，Android 17 的只读规则只是候选原因之一。我们分类时以异常消息和本地检查结果为依据：

| 类别 | 典型证据 | 处理 |
|---|---|---|
| Android 17 可写拒绝 | 消息包含 `Attempt to load writable file`，`canWrite() == true` | 标记发布流程故障，禁止重试同一路径 |
| 非绝对路径 | 消息包含 `Expecting an absolute path` | 修正 `System.load()` 调用参数 |
| ABI / ELF 不匹配 | `wrong ELF class`、`bad ELF magic` 或机器类型不符 | 禁用该文件，选择匹配当前进程 ABI 的版本 |
| 16 KB 不兼容 | ELF `PT_LOAD` 段对齐检查失败或链接器报告对齐错误 | 按 4.5 节的工具链与产物基线重新构建 |
| 依赖 / 命名空间 | `library ... not found`、依赖不可访问 | 修正 `DT_NEEDED` 或随包依赖 |
| 符号错误 | `cannot locate symbol` | 回滚库与调用方版本组合 |
| 签名 / 摘要失败 | 本地验证未通过，尚未调用加载 API | 删除临时文件并上报告警 |
| 并发 / 残缺文件 | 长度、状态、Build ID 不一致 | 修复发布事务，禁止加载 |

可选功能可以在加载处捕获 `UnsatisfiedLinkError`，记录失败并关闭该功能入口；捕获之后要停用对应 JNI 方法的调用。启动必需的库则应优先使用随 APK/AAB 发布的版本。


若存在已签名、兼容且最近一次确认可用的动态版本，可以在新进程中回退；已经执行过新版 JNI 代码的进程，则不要强行换库。

<!-- gracker-diagram: a219-13-new-process-rollback -->
![回滚选择记录后，由新进程加载已确认可用的版本](../../assets/diagrams/ch20/a219-13-new-process-rollback.png)

图：修改选择清单不卸载已执行的JNI、TLS、线程或函数指针；即时切换可用可单独重启的插件进程。

### 诊断记录

每次加载我们至少记录以下字段，用来区分发布、权限和动态链接问题：

- 应用版本、`targetSdkVersion`、系统 API、进程名、进程位数；
- 固定格式的模块名、版本、ABI、发布状态、选择清单版本；
- 文件长度、mode bit、`canWrite()`、摘要比对结果、签名密钥 ID、ELF Build ID。密钥 ID 只标识用于验签的公钥，私钥材料不记录；
- 加载入口：`System.load`、`System.loadLibrary` 或原生 `dlopen`；
- `DT_NEEDED` 检查结果、16 KB 对齐结果；
- `UnsatisfiedLinkError` 的原始消息和分类结果；
- 回退版本、`BAD` 标记和重试次数。

文件绝对路径可能包含用户或业务标识，上报时保留受控目录类型和经过清理的相对路径就够了，原始外部路径不进服务端。摘要和 Build ID 可用于确认文件版本，日志里不放库内容。

### Android 17 分阶段测试表

升级 `targetSdkVersion` 之前，我们至少跑一遍下面的用例：

| 用例 | 预期 |
|---|---|
| target SDK 36，`System.load()` 加载可写测试库 | 观察兼容性变更是否启用；即使仍能加载，也继续按只读规则发布 |
| target SDK 37，`System.load()` 加载可写测试库 | 抛出带 `Attempt to load writable file` 的 `UnsatisfiedLinkError` |
| target SDK 37，加载按规定发布的只读库 | 通过只读检查并进入动态链接阶段 |
| `System.loadLibrary()` 加载随 APK/AAB 发布的库 | 常规路径正常 |
| 原生 `dlopen()` 加载测试文件 | 验证它不经过 Java `load0()`；文件仍按可信、只读规则发布 |
| 清单签名、SHA-256、长度任一错误 | 在调用加载 API 前拒绝 |
| ABI 错误、ELF 位数错误、缺少 `DT_NEEDED`、符号未解析 | 分类为动态链接或发布文件问题，不误报为权限问题 |
| 4 KB 对齐库运行在 16 KB 环境 | 被本节的构建检查或运行测试发现 |
| 两个进程同时发布和加载 | 读取者只见完整 `PUBLISHED` 版本 |
| `rename` 后、选择记录更新前终止进程 | 重启后继续使用旧选择，或根据已验证状态完成恢复 |
| 可捕获加载失败 / 原生加载期退出 | 前者立即记 `BAD`；后者由下一进程结合持久加载尝试与退出证据隔离候选，再选已确认版本，不循环重试 |
| 可选模块加载失败 | 功能关闭且 JNI 不再被调用，主流程继续运行 |

测试里可以保留一条原生 `dlopen()` 用例，用来持续确认各入口在 AOSP 中的调用路径，并验证诊断系统能把这类加载与 `Runtime.load0()` 的拒绝区分开。这条用例只服务于测试目的，线上仍按只读发布要求执行。

## 与相邻章节的边界

- 1.7 讨论链接器命名空间、依赖解析与加载性能，本章只引用其中的加载条件。
- 20.3 讨论 signal crash（由 POSIX 信号终止的原生崩溃）、tombstone（Android 生成的原生崩溃报告）、backtrace（调用栈）和符号化。只读拒绝通常表现为 Java `UnsatisfiedLinkError`，此时还没有执行目标库中的原生代码。
- 4.5 讨论 16 KB 页下的 ELF、APK 和运行时代码兼容，本文只使用独立 `.so` 的 ELF 检查结果。
- 1.6 讨论 JNI 注册与调用边界。库加载失败后仍调用对应原生方法，才会引出后续 JNI 故障。

## 小结

Native DCL 的安全，靠的是一条完整的发布事务，“文件能被 linker 打开”只是其中一环：签名清单确认来源，摘要、ABI、ELF 和依赖确认内容，唯一版本路径与原子选择记录隔离半成品，加载失败后由新进程回到最近可用版本。Android 17 的只读检查覆盖的是加载时刻那一个条件，来源确认与回滚仍要靠这套协议完成。

## 参考资料

- [Android 17 behavior changes - Safer Native DCL-C](https://developer.android.com/about/versions/17/behavior-changes-17#safer-dcl)
- [AOSP `android-17.0.0_r1`：`java.lang.Runtime`](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/lang/Runtime.java)
- [AOSP `android-17.0.0_r1`：`dalvik.system.VMRuntime`](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/libart/src/main/java/dalvik/system/VMRuntime.java)
- [AOSP Android 17：FileOutputStream FD 所有权](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/io/FileOutputStream.java)、[UnixFileSystem.isReadOnly](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/sun/nio/fs/UnixFileSystem.java) 与 [AtomicFile](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/core/java/android/util/AtomicFile.java)。
- [POSIX open](https://pubs.opengroup.org/onlinepubs/9799919799/functions/open.html) 与 [rename](https://pubs.opengroup.org/onlinepubs/9799919799/functions/rename.html)：路径末级、描述符和目录项语义。
- [AOSP `android-17.0.0_r1`：bionic linker](https://android.googlesource.com/platform/bionic/+/android-17.0.0_r1/linker/linker.cpp)
- [Android 14 behavior changes - Safer dynamic code loading](https://developer.android.com/about/versions/14/behavior-changes-14#safer-dynamic-code-loading)
- [Dynamic Code Loading security risks](https://developer.android.com/privacy-and-security/risks/dynamic-code-loading)
- [Android NDK JNI tips - Native libraries](https://developer.android.com/ndk/guides/jni-tips#native-libraries)
- [AOSP：Namespaces for native libraries](https://source.android.com/docs/core/permissions/namespaces_libraries)
