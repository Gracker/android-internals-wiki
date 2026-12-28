---
title: Android 17 Keystore 密钥配额与登录恢复
chapter: '20.10'
section: '20.10'
status: finalized
applicable_versions: Android 17 (API 37); diagnostics use APIs from Android 11 (API 30) and API 33
last_verified: '2026-12-28'
last_source_verified_at: '2026-12-28'
last_idle_audit_at: '2026-12-28T14:44:38+08:00'
last_verified_against: Android 17 all-app behavior changes; API 37 KeyStoreException docs and diff; AOSP android-17.0.0_r1 keystore2, KeyDescriptor, AndroidKeyStore provider and libcore KeyStore; Android Keystore, passkey, KeyGenParameterSpec and ApplicationExitInfo docs
confidence: medium-high
sources:
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-all
- type: official
  path: https://developer.android.com/reference/android/security/KeyStoreException
- type: official
  path: https://developer.android.com/sdk/api_diff/37/changes/android.security.KeyStoreException
- type: official
  path: https://developer.android.com/privacy-and-security/keystore
- type: aosp-doc
  path: https://source.android.com/docs/security/features/keystore
- type: aosp-doc
  path: https://source.android.com/docs/security/features/keystore/implementer-ref
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/android-17.0.0_r1/keystore2/src/security_level.rs
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/android-17.0.0_r1/keystore2/src/utils.rs
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/KeyStoreException.java
- type: official
  path: https://developer.android.com/identity/passkeys
- type: official
  path: https://developer.android.com/reference/android/security/keystore/KeyGenParameterSpec.Builder
- type: official
  path: https://developer.android.com/reference/android/app/ApplicationExitInfo
- type: aosp
  path: https://android.googlesource.com/platform/system/hardware/interfaces/+/android-17.0.0_r1/keystore2/aidl/android/system/keystore2/KeyDescriptor.aidl
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/android-17.0.0_r1/keystore2/src/service.rs
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/android-17.0.0_r1/keystore2/src/database.rs
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/keystore2/AndroidKeyStoreKeyPairGeneratorSpi.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/keystore2/AndroidKeyStoreKeyGeneratorSpi.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/keystore2/AndroidKeyStoreSpi.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/keystore2/KeyStoreCryptoOperationUtils.java
- type: aosp
  path: https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/security/KeyStore.java
tags:
  - stability
  - keystore
  - keymint
  - login
related_chapters:
- '21.4'
- '20.2'
- '26.3'
- '26.6'
---

# Android 17 Keystore 密钥配额与登录恢复

Android Keystore 是由系统管理的密钥容器。应用通过 alias（密钥条目的名称）访问密钥；Keystore API 不提供导出私钥或对称密钥材料的途径，设备支持时密钥还可由安全硬件保护。

> 源码基线：AOSP（Android Open Source Project，Android 开源项目） `android-17.0.0_r1`；本章不讨论 Linux 内核实现。

从 Android 17 开始，系统按应用 UID 限制 Keystore 密钥条目数量。UID 是 Linux/Android 用来标识应用身份的数字，同一应用的多个进程通常共用一个。非系统应用的 target SDK（应用声明已适配的目标 API 级别）不低于 37 时，上限是 50,000，其余应用（含系统应用）是 200,000。达到上限会影响生成和导入，单凭配额变化不会让旧密钥失效。登录时如果原来的签名密钥还能用，就继续用它。别拿它的 alias 试着生成新密钥对，生成失败也可能丢掉旧密钥。

这类故障往往在登录、设备绑定、支付签名或加密数据库初始化时才暴露，而数量增长可能已经持续很久：alias 每次带新时间戳、账号退出后不回收、轮换只增不减，或自动化测试长期留下密钥。处理时我们先把两件事看清楚：alias 归哪个责任模块、生命周期走到了哪一步。等数量逼近本应用的上限才临时批量删除，就太被动了。

应用调用 Android framework 的 Java API，`AndroidKeyStore` 提供程序在应用进程内把请求转给系统服务 keystore2。keystore2 管理密钥元数据，通过 KeyMint HAL（硬件抽象接口）把密码运算和密钥保护交给底层实现。常见的安全级别有 TEE（Trusted Execution Environment，可信执行环境）和 StrongBox（隔离程度更高的安全硬件）。

## 1. Android 17 配额的适用范围

按 Android 17 的“所有应用行为变更”，上限取决于应用身份和 target SDK，超限时的公开错误码只看有效 target SDK：

| 运行环境与应用身份 | 密钥条目上限 | 创建超限时的公开错误码 |
|---|---:|---|
| Android 17，非系统应用，`targetSdkVersion >= 37` | 50,000 | `ERROR_TOO_MANY_KEYS` |
| Android 17，非系统应用，`targetSdkVersion < 37` | 200,000 | `ERROR_INCORRECT_USAGE` |
| Android 17，系统应用 | 200,000 | 由 target SDK 决定返回哪个公开错误码 |
| Android 16 及更早版本 | 不执行这项 Android 17 配额 | 不适用 |

例如，系统应用以 API 37 为目标时，上限仍是 200,000，超限也返回 `ERROR_TOO_MANY_KEYS`。要判断触发了哪一档上限，还得看应用身份。


### 1.1 源码按 UID 计数

在 `android-17.0.0_r1` 中，`check_key_counts()` 只在 `limit_keys_per_uid()` 开启时检查 `Domain::APP`（应用密钥域）。keystore2 用调用方 UID 填写 `KeyDescriptor.nspace`，忽略调用方传入的命名空间。`count_key_entries()` 按域和命名空间把两部分相加：legacy importer（读取旧版 Keystore 数据的兼容导入器）列出的 alias 数量，以及数据库里处于 `Live` 状态、有 alias 的 `KeyType::Client` 条目数。

- 配额属于 UID，不属于进程、业务模块或某个 `KeyStore` 对象。
- 同一安装包在不同 Android 用户或工作资料中通常有不同 UID，数量分别计算。
- 历史 shared UID 让多个包共享一个 UID。keystore2 取成功查到的有效 target SDK 中的最低值；查到任一包是系统应用，就按系统应用处理整个 UID。查不到有效 target SDK 时，走 200,000 上限和旧错误码分支。
- TEE 与 StrongBox 没有各自独立的 50,000 额度；不同安全级别创建的应用密钥进入同一 UID 总数。
- 轮换后未删除的 alias 仍占额度。同一条目里的证书链和二进制数据块不单独计数；单独占用一个 alias 的受信任证书条目也按 `KeyType::Client` 计数。

还有一个容易漏掉的细节：`count_key_entries()` 自身失败时，这份源码会记录错误并放行本次创建。这种放行只是容错设计，我们别把它当成可用的余量。这份源码的顺序是先做计数检查，再生成/导入并保存新条目；两步之间没有为整个 UID 预留名额的跨调用原子事务，所以并发创建仍需要业务协调，实际条目数在某个瞬间超过阈值是有可能的。

只查总数可以用 `KeyStore.size()`。在这版 `AndroidKeyStore` 实现中，`engineSize()` 通过 `getNumberOfEntries()` 调到 keystore2 的 `count_num_entries()`，和配额检查共用 `count_key_entries()`。要查哪个模块在增长，才需要用 `KeyStore.aliases()` 逐批枚举。两个接口都不返回剩余额度，也不会给下一次创建预留名额。


### 1.2 创建、导入与使用旧密钥走不同路径

`generate_key()`、`import_key()` 和 `import_wrapped_key()` 在调用 KeyMint 前都会执行 `KeystoreSecurityLevel::check_key_counts()`。最后一条路径导入的是用另一把包装密钥加密保护的密钥材料。

计数到顶，检查直接返回错误；而现有密钥的 `Cipher.init()`、`Signature.initSign()` 等使用路径并不经过这项检查。所以升级 target SDK 之后，旧密钥不会仅因配额变化而一起失效。

同名替换有个容易踩的坑。keystore2 先检查配额，再做 rebind（把同名 alias 绑定到新密钥）。即使用已有的 alias，满额时也会在替换前被拒绝。可调用方收到异常时，旧密钥还在吗？

看 `AndroidKeyStoreKeyPairGeneratorSpi.generateKeyPair()`：它用传入的 alias 构造 `descriptor`。如果底层生成请求因配额被拒绝，`success` 仍为 `false`，`finally` 会调用 `mKeyStore.deleteKey(descriptor)`。这次删除按调用方 UID 和 alias 查找条目，可能删掉原来绑定的密钥对。对称密钥的 `AndroidKeyStoreKeyGeneratorSpi` 在配额异常分支没有这一步清理。

所以轮换登录签名密钥要用新的版本化 alias。已经满额时，先回收确认无引用的条目，腾出额度再创建密钥对。等新密钥能签名、服务端确认绑定，再切换当前版本，保留旧版本到回滚期结束。

<!-- gracker-diagram: a216-03-creation-vs-use -->
![创建检查先于 KeyMint 与同名替换，使用旧密钥另走路径](../../assets/diagrams/ch20/a216-03-creation-vs-use.png)

图：keystore2 在创建和同名替换前检查配额，使用旧密钥走独立的操作路径。密钥对生成失败后的清理由应用进程内的提供程序发起。

## 2. 容易造成 alias 持续增长的设计

排查时，把每个创建或导入入口和对应的回收条件对起来看。比如设备重绑成功后，谁负责删除旧版本？

| 来源 | 常见设计 | 风险 | 调整方向 |
|---|---|---|---|
| 设备绑定 | alias 包含时间戳或每次绑定的随机 ID | 每次重绑都创建新密钥，不回收旧版本 | 每个设备槽位只启用一个版本；确认新版本可用、回滚期结束后回收旧版本 |
| 多账号登录 | 每次登录都新建账号密钥 | 账号切换或注销后仍留存 | 使用不含明文账号的稳定账号槽位；退出时只清理该账号拥有的密钥 |
| 生物认证 | 生物特征新增、删除或锁屏变化后直接新建 | 未清理的旧条目仍占额度 | 先区分“需要再次认证”和“永久失效”，确认需重建时先完成业务授权，核对旧条目归属后再回收 |
| 支付/风控 | 每笔订单或每次挑战各建一个密钥 | 密钥数量随业务请求线性增长 | 长期身份密钥与一次性挑战数据分开；一次性数据不写入 Keystore |
| 加密文件/数据库 | 每个文件、表或记录创建 Keystore 密钥 | 数据量直接决定 alias 数量 | 用少量 Keystore 密钥包装 DEK；DEK（data-encryption key，数据加密密钥）负责加密具体数据 |
| 证书/算法轮换 | 新版本创建新 alias，旧版本永久保留 | 多次升级后积累许多历史版本 | 登记当前版本、最近一次确认可用版本和待回收版本，并在回滚期结束后清理 |
| SDK 或多进程 | 各组件各自执行“没有就创建” | 命名冲突、重复创建、责任模块不明 | 由单一密钥管理组件负责，创建与删除使用跨进程协调协议 |
| QA/自动化测试 | alias 含测试用例 ID 或运行批次 ID | 共享测试设备长期累积 | 使用测试专用前缀，每轮结束时清理，并设置生成数量硬上限 |

Passkey 要看密钥归谁。Credential Manager 从 Android 9（API 28）起支持 passkey。发起注册和登录的网站或应用是依赖方（relying party），保存和使用私钥的是用户选定的凭据提供方（credential provider），例如密码管理器。依赖方如果按用户拥有的 passkey 数量估算本应用的配额，就算错了。排查时看本 UID 下的 `AndroidKeyStore` 条目，再查创建和导入调用栈，包括 SDK 的调用。应用自己实现凭据提供方时，也按条目所属的 UID 盘点。


## 3. 用错误码、异常类型和调用阶段共同分类

线上拿到一次失败时，业务代码手里是一个异常，配额只是可能的原因之一。分类时我们手上有三样东西：公开错误码、异常类型、失败发生在哪个调用阶段，三者要合起来看。`android.security.KeyStoreException` 从 API 33 开始提供 `getNumericErrorCode()`、`isTransientFailure()`、`getRetryPolicy()`、`isSystemError()` 和 `requiresUserAuthentication()`；API 37 又新增了 `ERROR_TOO_MANY_KEYS`，在 AOSP 源码里常量值是 18。业务代码应引用 SDK 常量，数值 18 不写进协议或统计分支。

配额错误码按 target SDK 分两种：

- `targetSdkVersion >= 37`：`ERROR_TOO_MANY_KEYS` 可以直接确认配额超限。
- `targetSdkVersion < 37`：系统返回 `ERROR_INCORRECT_USAGE`，异常消息中会包含密钥数量限制信息。消息文本只当辅助诊断用——同一个公开错误码也可能来自算法或参数组合错误。

这里有两个同名的 `KeyStoreException`。在 JCA（Java Cryptography Architecture，Java 加密 API 体系）这一层，导入密钥失败可能抛出 `java.security.KeyStoreException`，生成失败可能抛出 `ProviderException`。要读公开错误码，得沿 cause 链找 `android.security.KeyStoreException`。初始化密码操作时，底层异常也可能包装在 `InvalidKeyException` 中，或被转换成不带 cause 的专用异常。

常见失败可以分成下面几组，处理方式各不相同：

| 分类 | 可靠证据 | 处理 |
|---|---|---|
| 配额已确认 | Android 17、target 37+、`ERROR_TOO_MANY_KEYS` | 停止创建，进入受控盘点和回收，不循环重试 |
| 配额疑似 | Android 17、有效 target 低于 37 或未查到，生成或导入时返回 `ERROR_INCORRECT_USAGE`，且消息明确提到密钥数量限制 | 标记为疑似配额；盘点后再决定是否清理 |
| 需要用户认证 | `requiresUserAuthentication()` 或 `UserNotAuthenticatedException` | 按密钥允许的方式请求设备凭据或生物认证，不删除密钥 |
| 当前密钥已失效或找不到 | `KeyPermanentlyInvalidatedException` 或 `ERROR_KEY_DOES_NOT_EXIST` | 核对版本和服务端绑定，确认需要重建后先验证业务身份，再用新版本的 alias 创建 |
| 密钥损坏 | `ERROR_KEY_CORRUPTED` | 核对生命周期登记表和服务端绑定状态，再决定是否重建 |
| 尚未初始化 | `java.security.KeyStoreException` 提示实例未初始化，或底层返回 `ERROR_KEYSTORE_UNINITIALIZED` | 先核对 `KeyStore.load()`；生成认证绑定密钥时再查设备是否设置了安全锁屏 |
| StrongBox 能力不足 | `StrongBoxUnavailableException`；若只有 `ERROR_UNIMPLEMENTED`，还需结合请求的安全级别和算法参数确认 | 只有既定安全策略允许时才改用 TEE 或服务端方案 |
| 权限或参数错误 | `ERROR_PERMISSION_DENIED`，或无配额证据的 `ERROR_INCORRECT_USAGE` | 修正调用身份、权限或参数，不通过重试恢复 |
| 暂时性故障 | `isTransientFailure() == true` | 按 `getRetryPolicy()` 指定的时机重试，并设置全局次数上限 |

这段 Kotlin 代码只处理异常链中的 `android.security.KeyStoreException`，`KeystoreFailure` 是应用自定义的分类。调用方要先处理 `UserNotAuthenticatedException`、`KeyPermanentlyInvalidatedException` 和 `StrongBoxUnavailableException` 等专用异常，只在生成或导入阶段采纳配额判断。历史 shared UID 的有效 target 可能低于本包声明值，包信息查询失败也可能进入兼容分支，所以疑似配额的判断不只看本包 target。

```kotlin
@RequiresApi(37)
fun classifyAndroid17KeystoreFailure(
    error: Throwable,
    targetSdk: Int,
): KeystoreFailure {
    val kse = generateSequence(error) { it.cause }
        .take(16)
        .filterIsInstance<KeyStoreException>()
        .firstOrNull()
        ?: return KeystoreFailure.Other(error.javaClass.name)

    val code = kse.numericErrorCode
    if (targetSdk >= 37 &&
        code == KeyStoreException.ERROR_TOO_MANY_KEYS
    ) {
        return KeystoreFailure.QuotaConfirmed
    }

    if (code == KeyStoreException.ERROR_INCORRECT_USAGE &&
        kse.message.orEmpty().contains("key", ignoreCase = true) &&
        (kse.message.orEmpty().contains("limit", ignoreCase = true) ||
            kse.message.orEmpty().contains("too many", ignoreCase = true))
    ) {
        return KeystoreFailure.QuotaSuspected
    }

    if (kse.requiresUserAuthentication()) {
        return KeystoreFailure.UserAuthenticationRequired
    }

    if (kse.isTransientFailure) {
        return KeystoreFailure.Transient(kse.retryPolicy)
    }

    return KeystoreFailure.Permanent(
        code = code,
        systemError = kse.isSystemError,
    )
}
```


这段代码把异常消息匹配降为“疑似配额”，并且只在 `isTransientFailure` 为 `true` 时读取重试策略。`@RequiresApi(37)` 只向静态检查声明调用要求，不执行运行时版本判断；调用方仍须确认 `Build.VERSION.SDK_INT >= 37`，旧系统共用入口时则使用版本隔离实现。诊断记录里要保留外层异常类、cause 链中的 `KeyStoreException`、公开错误码和清理状态，只保存一段可能变化的消息文本是不够的。

## 4. 登录与支付故障的恢复顺序

配额耗尽时，先放下“清空 Keystore 后重试”这个念头：全量删除可能同时破坏登录、端到端加密、支付、数据库解锁和第三方 SDK 状态。我们按以下顺序恢复：

1. **停止新增**：写入持久化的“暂停创建”标记，并让同一应用的其他进程读取它，暂停生成和导入密钥。
2. **核实旧密钥能否继续使用**：如果刚才用同名 alias 生成密钥对失败，重新读取旧条目，核对公钥和服务端绑定。旧密钥仍可用时，优先用它完成解密、签名或登录恢复。
3. **核对生命周期登记表**：找出已退出使用的版本、孤立条目（Keystore 中存在、登记表中却没有归属记录的 alias）、测试前缀和已注销账号的候选集合。
4. **完成业务授权**：账号注销、设备解绑或凭据撤销需要服务端参与时，先完成服务端动作。
5. **小批量回收**：按责任模块和版本删除已确认无引用的 alias，每批记录成功、失败和剩余数量。
6. **重新盘点**：确认已释放足够余量，再恢复创建或轮换。
7. **在新进程中恢复**：启动路径只读取暂停标记和当前 alias；大规模盘点交给有执行时限的后台任务，避免主线程长时间阻塞并触发 ANR（Application Not Responding，应用未响应）。

可选功能遇到配额失败，可以关闭当前入口，并向用户说明可恢复的操作。启动必需密钥若没有可用旧版本，应进入受控的重新绑定或账号验证页面。无论多急，错误处理流程都不退回明文 token、共享外部存储或缺少认证约束的软件密钥；要不要从 StrongBox 改用 TEE，也由预先审查的安全策略决定。

<!-- gracker-diagram: a216-06-recovery-order -->
![配额恢复先停止新增，再按归属腾出空间](../../assets/diagrams/ch20/a216-06-recovery-order.png)

图：不用清空整个Keystore换取一次重试；保留登录、支付和数据解密依赖，StrongBox降级由预定策略决定。

## 5. alias 的生命周期

### 5.1 命名规则与生命周期登记表

生命周期登记表是应用自己维护的一份数据，Android Keystore API 本身并不提供它。alias 可由稳定业务域、不含敏感信息的账号槽位、用途和版本号构成，例如 `auth.<account-slot>.device-sign.v3`，四段依次对应业务域、账号槽位、用途和版本号。

不要把账号 ID、手机号、订单号、token 或容易猜测的简单哈希放进 alias。`account-slot` 可以是首次绑定时生成并持久化的随机标识。登记表至少包含：

- alias、责任模块、账号槽位、用途和版本号；
- 状态：`CREATING`、`ACTIVE`、`RETIRED`、`DELETING`、`DELETED`、`BROKEN`；
- 创建应用版本、创建时间、最近成功使用时间；
- 是否绑定生物认证、是否请求 StrongBox、当前安全级别；
- 替代 alias、回滚截止时间和服务端绑定状态。

这套状态的含义：`CREATING` 正在创建，`ACTIVE` 当前使用，`RETIRED` 已退出当前使用但仍在保留期，`DELETING` 和 `DELETED` 分别是删除中与已确认删除，`BROKEN` 表示条目缺失、损坏或属性不符合策略。状态名称可以调整，每个名称对应的允许操作要保持固定。

key material（私钥或对称密钥的原始字节）不进登记表，“数据库中有记录”也证明不了密钥存在。每次重要操作都要处理两种不一致：登记表有记录但 Keystore 无条目，以及 Keystore 有条目但登记表无归属。

### 5.2 用持久状态保护创建与删除

`containsAlias()` 返回 `false` 后就调用 `generateKey()` 有两种风险。两个进程可能同时拿到 `false`，随后各自创建密钥。即使只有一个进程，Android 17 的 `AndroidKeyStoreSpi.getKeyMetadata()` 在查询抛出 `android.security.KeyStoreException` 时也会返回 `null`，`engineContainsAlias()` 随之返回 `false`。查询失败和条目不存在，调用方看到的结果可能一样。

如果登记表里还是 `ACTIVE`，一次 `false` 只能说明需要复查，别据此覆盖原 alias。应用在登记表和 Keystore 都确认没有该条目时，才从 `ABSENT` 开始创建：

`ABSENT -> CREATING -> ACTIVE -> RETIRED -> DELETING -> DELETED`

- 单一密钥管理进程或跨进程文件锁负责状态转换。
- `CREATING` 记录应在生成前持久化。进程被终止后，下次启动看到该状态时要同时查询登记表与 Keystore，再决定继续提交还是回收。
- 生成成功后读取 key characteristics（系统返回的算法、安全级别和认证授权等属性）确认符合策略，再切换到 `ACTIVE`。
- 同一业务域、账号槽位和用途下只保留一个 `ACTIVE` 版本；轮换期间可额外保留一个最近一次确认可用的版本。
- 删除先切 `DELETING`，调用 `KeyStore.deleteEntry(alias)` 成功返回并复查后，再写 `DELETED`。如果调用中断或抛出异常，保留 `DELETING`，别凭一次 `containsAlias()` 返回 `false` 就认定删除成功。

文件锁只协调本应用的合作进程，Keystore 的 UID 隔离仍由系统负责。第三方 SDK 如果自行创建密钥，宿主应要求它声明 alias 前缀、创建频率和删除 API；责任模块不明的 alias，很难安全回收。

<!-- gracker-diagram: a216-07-alias-lifecycle -->
![持久化中间状态，让进程中断后能够核对恢复](../../assets/diagrams/ch20/a216-07-alias-lifecycle.png)

图：CREATING在生成前持久化，ACTIVE前验证属性；DELETING后执行delete并复查，最后提交DELETED。

### 5.3 生物认证与锁屏变化

用 `KeyGenParameterSpec` 要求用户认证的私钥或对称密钥，在安全锁屏被停用或强制重置时会永久失效。如果每次使用都要认证且只允许生物认证，默认情况下，新增生物特征或删掉全部生物特征也会使密钥失效。`setInvalidatedByBiometricEnrollment(false)`（API 24 起）或允许 `AUTH_DEVICE_CREDENTIAL` 会改变后一条规则。从 API 30 起，用 `setUserAuthenticationParameters()` 指定有效期和认证器类型，旧的 `setUserAuthenticationValidityDurationSeconds()` 已弃用。

遇到 `UserNotAuthenticatedException`，先按密钥要求请求认证，别急着删密钥。遇到 `KeyPermanentlyInvalidatedException`，也别直接归因于用户改了锁屏。Android 17 的 `KeyStoreCryptoOperationUtils.getInvalidKeyException()` 会把 `KEY_NOT_FOUND` 和 `KEY_PERMANENTLY_INVALIDATED` 都转成这个异常。先查登记表和最近一次轮换记录，确认当前版本是否还在；需要重建时先完成业务身份验证。

LSKF（Lock Screen Knowledge Factor）指锁屏 PIN、图案或密码等知识型认证因子。设备没有设置 LSKF 时，生成需要用户认证的密钥可能得到 `ERROR_KEYSTORE_UNINITIALIZED`。如果是应用漏调了 `KeyStore.load()`，`aliases()`、`size()` 等方法在进入提供程序前就可能抛出 `java.security.KeyStoreException`，这时拿不到底层数值码。两种情况都不宜直接提示“Keystore 损坏”。


## 6. 盘点与回收实现

`aliases()` 按批次通过 Binder（Android 的进程间通信机制）访问 keystore2。提供程序在创建枚举器时就取第一批，读到一批的最后一个 alias 时又会去取下一批。别在主线程、未捕获异常处理器或启动首帧前做全量枚举，也别每次登录都跑一遍。日常监控可以在后台低频调用 `size()`；进入预警区间或创建失败时，再按前缀盘点。

`collectAliasInventory()` 是同步函数，调用方要把整个调用放到后台线程。`AliasInventory` 是应用自定义的结果类型，只保留计数，完整 alias 不进遥测数据：

```kotlin
fun collectAliasInventory(
    knownPrefixes: Set<String>,
): AliasInventory {
    val keyStore = KeyStore.getInstance("AndroidKeyStore").apply {
        load(null)
    }
    val orderedPrefixes = knownPrefixes.sortedByDescending { it.length }
    val byPrefix = knownPrefixes.associateWith { 0 }.toMutableMap()
    var total = 0

    val aliases = keyStore.aliases()
    while (aliases.hasMoreElements()) {
        val alias = aliases.nextElement()
        total += 1

        val prefix = orderedPrefixes.firstOrNull { known ->
            alias.startsWith("$known.")
        }
        if (prefix != null) {
            byPrefix[prefix] = byPrefix.getValue(prefix) + 1
        }
    }

    return AliasInventory(
        total = total,
        knownPrefixCounts = byPrefix,
        unknownCount = total - byPrefix.values.sum(),
    )
}
```

`total` 是这次枚举读到的 alias 数。keystore2 列表路径会合并旧版和数据库中的条目并去重，计数路径则把两边的数量相加。再加上枚举期间可能有其他进程增删条目，别要求 `total` 和 `size()` 一定相等。

示例按最长匹配前缀归类，这样 `auth` 与 `auth.device` 重叠时，责任模块的归属不会随集合顺序改变。`unknownCount` 只说明有 alias 没匹配上任何已知前缀；先查清归属，再决定能否回收。盘点任务还要记录耗时、能观察到的枚举异常和触发原因，并限制运行频率与诊断窗口。

这个读数的完整性也有前提。Android 17 提供程序里的 `getAliasesBatch()` 会把底层 `KeyStoreException` 记入日志并转换为空批次，`engineSize()` 则可能在失败时返回 0。所以示例即使正常返回，结果也可能不完整：要么只枚举到部分 alias，要么得到看似为空的结果。公开接口在这里给不出完整性保证，遥测应标明完整性未知；数量骤降或读到 0，先当成待核实的信号，别直接算作配额恢复。

截止时间通常只能在调用之间检查：普通协程的取消信号拦不住已经进入 Keystore 的 Binder 调用，所以我们能给出的承诺只到“在调用之间检查截止时间”，任意时刻的硬终止给不了保证。


回收名单从业务状态里来，“很久没使用”只是参考条件之一。一个候选条目通常要过四道确认：登记状态为 `RETIRED`、替代密钥已成功使用、回滚期结束、相关进程都切换到新版本。非对称身份密钥还要确认服务端不再接受旧公钥；本地数据加密密钥则要确认旧数据已经迁移或不再需要。测试前缀可以按测试环境的明确约定清理；未知前缀先确认责任模块，再动手。


## 7. 多进程、升级与回滚

在 Android 17 上，非系统应用所在 UID 的有效 target SDK 从 36 升到 37 后，系统不会自动清理已有密钥。如果下一次生成或导入时查到该 UID 仍有至少 50,000 个条目，配额检查就会拒绝这次请求。所以发布前，我们按数量区间分析历史设备；测试也要覆盖带着存量密钥升级上来的设备，只测新安装设备是不够的。

多进程应用有两条路可走：把密钥管理集中到一个 bound service（供其他进程通过 Binder 绑定并请求的服务），或者用私有目录中的锁和持久状态协调。无论走哪条，都要满足：

- 每个 alias 前缀只有一个责任组件能够创建、轮换和删除密钥。
- 业务进程只请求“取得或创建某用途密钥”，不自行拼接随机 alias。
- 删除前要确认相关进程使用的版本，避免远程进程仍引用旧 alias 时将其清理。
- 配额失败后写入共享的暂停创建标记，其他进程读到后不再重复创建。
- 应用版本回滚时，新旧版本都要能读取生命周期登记表的结构；结构已变更时，保留兼容迁移逻辑。

卸载应用通常会清理对应 UID 的 Keystore 数据。但把“让用户重装或清除数据”当成线上恢复方案是行不通的：这一步同时清除业务数据和认证状态，alias 持续增长的代码问题也原样还在。


## 8. 线上诊断字段

一次密钥操作失败后，先记录调用阶段和外层异常。异常链里找不到 `android.security.KeyStoreException` 时，把底层错误码和重试策略标为未知，别用外层异常的消息补一个数值码。

| 字段 | 说明 |
|---|---|
| `scene`、`api` | 登录恢复、设备绑定、支付签名；失败发生在生成、导入、使用还是删除阶段 |
| `app_version`、`target_sdk`、`android_api` | 确认 Android 17 与 API 37 错误码边界 |
| `outer_exception`、`keystore_error_code` | 同时保留 JCA 外层异常类型和底层公开错误码 |
| `is_transient`、`retry_policy`、`is_system_error` | 区分系统错误和密钥错误；仅暂时性故障读取重试策略 |
| `requires_user_auth` | 避免把设备尚未解锁误判为配额问题 |
| `alias_owner`、`alias_prefix`、`generation` | 记录责任模块、受控前缀和版本号，不上传完整 alias |
| `alias_count_bucket`、`unknown_prefix_count` | 记录总数所在区间和未匹配已知前缀的数量 |
| `registry_state`、`cleanup_batch_result` | 确认恢复停在哪个生命周期状态，以及每批删除结果 |
| `security_level`、`auth_policy` | 区分 TEE、StrongBox 与用户认证策略 |
| `process_name`、`lock_owner` | 发现哪个进程正在持有密钥管理锁，以及是否出现创建竞争 |
| `last_exit_reason` | 启动崩溃后与 `ApplicationExitInfo` 中的进程退出原因对照 |

错误消息可能包含 alias 或内部信息，上报前先去除敏感字段。账号槽位要选反推不出账号、又关联不上其他用户的标识；直接对账号 ID 计算 SHA-256 也不保险，账号取值空间有限时仍可能被字典猜测。密钥、token、证书中的私密内容和完整 alias，一律不进日志。

`ApplicationExitInfo` 是 Android 11 起提供的历史进程退出记录。配额错误导致启动崩溃时，我们在下次启动读取该记录，与本地保存的最近一次密钥操作做关联。退出记录只覆盖“进程因未处理异常、ANR 等原因结束”这一层；要把原因落到 Keystore 头上，还要比对异常时间、进程名和本次启动标识。详细用法见 26.6。


## 9. 分阶段发布与容量测试

### 9.1 测试组合

| 用例 | 构造方式 | 预期 |
|---|---|---|
| 目标版本升级 | target 36 测试包积累 alias，再覆盖安装 target 37 测试包 | 旧密钥仍可用；新增密钥按 API 37 规则分类 |
| 恰好达到阈值 | Android 17 隔离设备，非系统应用、有效 target 37，建立 50,000 个 APP 条目 | 用新 alias 生成或导入时返回 `ERROR_TOO_MANY_KEYS`，原有可用密钥仍能使用 |
| 满额时同名生成密钥对 | 仅用可丢弃的测试密钥对，记录原公钥，满额后用同名 alias 调用 `generateKeyPair()` | 核对配额异常，重新读取旧条目；若能读到，比对公钥，若查询失败则记录为待复查 |
| target 低于 37 时超限 | Android 17 上使用 target 36 测试包达到 200,000 个条目后，再用新 alias 生成密钥 | 数值码为 `ERROR_INCORRECT_USAGE`，消息文本只作为疑似证据 |
| 删除后恢复 | 删除一批已知测试 alias，再创建新密钥 | 释放额度后可以创建，业务密钥未被误删 |
| 多进程竞争 | 主进程、支付进程和推送进程同时请求相同用途密钥 | 只有一个当前版本，不出现重复创建循环 |
| 进程中断 | 在 `CREATING`、`DELETING` 状态终止进程 | 重启后能按登记状态恢复，不生成随机新 alias |
| 生物认证变化 | 分别测试锁屏变化、生物特征新增或删除、认证超时 | 需要认证与永久失效得到不同分类 |
| StrongBox 不可用 | 用 `FEATURE_STRONGBOX_KEYSTORE`（API 28 起）检查设备能力，分别测试设备未配备 StrongBox、资源不足、算法或密钥长度不受支持的情况 | 按安全策略处理，不误报为配额 |
| 大规模枚举 | 建立大量测试 alias 后运行后台盘点任务 | 不阻塞主线程，耗时和失败都被记录 |
| 启动路径失败 | 注入配额异常并模拟进程崩溃 | 下次启动不继续创建，并能关联退出记录 |

50,000 与 200,000 是系统正常计数路径拒绝创建的阈值，我们定业务预警线时设在更低的位置：按每日增长速度、清理能力和一次轮换可能增加的最大数量来算。容量脚本使用独立设备或可重置的测试用户、固定测试前缀和生成数量上限；任务正常结束或中断恢复时，都要清理测试密钥。


### 9.2 发布前检查

逐步扩大 target 37 版本覆盖范围前，至少确认：

- 所有 `KeyGenerator.generateKey()`、`KeyPairGenerator.generateKeyPair()`、普通导入和包装密钥导入入口都有明确责任模块。
- alias 不包含无限增长的时间戳、请求 ID、订单 ID 或测试运行 ID。
- 每个责任模块都有删除协议、同时允许保留的最大版本数和测试清理入口。
- 已确认配额、疑似配额、需要认证、永久失效和暂时性系统错误可以分别统计。
- 暂停创建标记不会触发明文存储降级或无限重试。
- 历史设备按 alias 数量区间观察，接近业务预警线的用户已有受控清理方案。
- 启动首帧前不会执行全量 alias 枚举或批量删除。

## 10. 与相邻章节的分工

8.5 讨论应用进程、keystore2、KeyMint HAL 与 TEE/StrongBox 之间的延迟、并发操作槽位和线程调度；本章讨论持久密钥条目数量与 alias 生命周期。并发操作槽位和 UID 密钥配额是两个不同的“多少”：前者限制同一时间能执行多少个密码操作，后者限制能保存多少个条目，我们统计时分开算。

20.2 讨论异常恢复、Crash Loop（应用启动后反复崩溃）与 SafeMode（降级启动模式），26.6 讨论 `ApplicationExitInfo`。本章只定义 Keystore 故障分类和恢复状态；进程退出记录能提供的是时间与结果信息。

## 小结

Keystore 配额治理，就是把 alias 当作有责任模块、状态和回滚期的持久资源来管理。故障时我们先按调用阶段、异常链和公开错误码分清配额、认证、失效与暂时性问题，再依据生命周期登记表小批量回收。全量清空、无上限重试或降级到明文存储，都会把配额故障扩大成账号和数据安全故障。

## 参考资料

- [Android 17 behavior changes - Per-app keystore limits](https://developer.android.com/about/versions/17/behavior-changes-all#per-app-keystore-limits)
- [`KeyStoreException`](https://developer.android.com/reference/android/security/KeyStoreException)
- [API 36 -> 37 `KeyStoreException` diff](https://developer.android.com/sdk/api_diff/37/changes/android.security.KeyStoreException)
- [Android Keystore system](https://developer.android.com/privacy-and-security/keystore)
- [About passkeys](https://developer.android.com/identity/passkeys)
- [`KeyGenParameterSpec.Builder`](https://developer.android.com/reference/android/security/keystore/KeyGenParameterSpec.Builder)
- [AOSP `android-17.0.0_r1`：keystore2 quota check](https://android.googlesource.com/platform/system/security/+/android-17.0.0_r1/keystore2/src/security_level.rs)
- [AOSP `android-17.0.0_r1`：keystore2 alias count](https://android.googlesource.com/platform/system/security/+/android-17.0.0_r1/keystore2/src/utils.rs)
- [AOSP `android-17.0.0_r1`：public error mapping](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/KeyStoreException.java)
- [AOSP：Keystore architecture](https://source.android.com/docs/security/features/keystore)
- [AOSP：Keystore/KeyMint implementer reference](https://source.android.com/docs/security/features/keystore/implementer-ref)
- [`ApplicationExitInfo`](https://developer.android.com/reference/android/app/ApplicationExitInfo)
- AOSP `android-17.0.0_r1`：[`KeyDescriptor.nspace`](https://android.googlesource.com/platform/system/hardware/interfaces/+/android-17.0.0_r1/keystore2/aidl/android/system/keystore2/KeyDescriptor.aidl#25)、[计数和删除入口](https://android.googlesource.com/platform/system/security/+/android-17.0.0_r1/keystore2/src/service.rs#316)、[条目查找与解绑](https://android.googlesource.com/platform/system/security/+/android-17.0.0_r1/keystore2/src/database.rs#2499)
- AOSP `android-17.0.0_r1`：[密钥对生成失败后的清理](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/keystore2/AndroidKeyStoreKeyPairGeneratorSpi.java#803)、[对称密钥生成](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/keystore2/AndroidKeyStoreKeyGeneratorSpi.java#400)
- AOSP `android-17.0.0_r1`：[`KeyStore` 初始化检查](https://android.googlesource.com/platform/libcore/+/android-17.0.0_r1/ojluni/src/main/java/java/security/KeyStore.java#1289)、[`AndroidKeyStoreSpi` 查询和枚举](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/keystore2/AndroidKeyStoreSpi.java#1138)、[初始化密码操作时的异常转换](https://android.googlesource.com/platform/frameworks/base/+/android-17.0.0_r1/keystore/java/android/security/keystore2/KeyStoreCryptoOperationUtils.java#110)
