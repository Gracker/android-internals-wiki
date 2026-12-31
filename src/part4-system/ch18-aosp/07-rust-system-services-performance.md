---
title: Android 17 平台 Rust 性能边界：Binder、CXX 与 Soong
chapter: '18.7'
section: '18.7'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
tags:
  - rust
  - ffi
  - jni
  - system-services
  - keystore
  - bluetooth
  - dns-resolver
  - bionic
related_chapters:
- '1.9'
- '1.26'
- '1.6'
- '3.6'
- '15.2'
- '20.10'
last_verified: '2026-12-31'
last_verified_against: >-
  2026-12-31: AOSP android-17.0.0_r1 (DnsResolver C ABI and CXX, AVF, Keystore2, Rust Binder, AIDL backend defaults, Soong, crate_tool, bionic, Scudo, SELinux heap profiling policy, Perfetto and Simpleperf); Rust 1.93.1 std and Android platform documentation.
  2026-12-31 (scoped): AOSP android-17.0.0_r1 (Rust AIDL crate, Soong Rust ThinLTO, libmeminfo PSS), rustc 1.93.1 LTO and Android memory overview.
  2026-12-13: AOSP android-17.0.0_r1 (Keystore2 / DnsResolver / UWB / Bluetooth / VirtualizationService / libbinder_rs / Soong Rust / Soong C++ exception defaults / CXX 1.0.189 Result code generation / android-crates-io / crate_tool); official Android Rust, AIDL backend, Scudo, and CXX Result documentation
last_source_verified_at: '2026-12-31T22:33:42+08:00'
last_rework_at: '2026-12-31T21:41:27+08:00'
last_idle_audit_at: '2026-12-13T10:40:32+08:00'
confidence: high
sources:
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/cc/config/global.go
- type: aosp
  path: https://android.googlesource.com/platform/external/rust/cxx/+/refs/tags/android-17.0.0_r1/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/external/rust/cxx/+/refs/tags/android-17.0.0_r1/gen/src/write.rs
- type: official
  path: https://cxx.rs/binding/result.html
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/keystore2_main.rs
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/service.rs
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/rust/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Uwb/+/refs/tags/android-17.0.0_r1/libuwb-uci/src/
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Uwb/+/refs/tags/android-17.0.0_r1/libuwb-uci/src/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/rust/
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/rust/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/android/virtualizationservice/
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/android/virtualizationservice/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/rust/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/config/global.go
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/compiler.go
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/builder.go
- type: aosp
  path: https://android.googlesource.com/platform/system/tools/aidl/+/refs/tags/android-17.0.0_r1/build/aidl_interface_backends.go
- type: aosp
  path: https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/procmeminfo.cpp
- type: official
  path: https://developer.android.com/topic/performance/memory-overview?hl=en
- type: official
  path: https://doc.rust-lang.org/1.93.1/rustc/codegen-options/index.html#lto
- type: official
  path: https://doc.rust-lang.org/1.93.1/rustc/linker-plugin-lto.html
- type: aosp
  path: https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/library.go
- type: aosp
  path: https://android.googlesource.com/platform/external/rust/android-crates-io/+/refs/tags/android-17.0.0_r1/README.md
- type: aosp
  path: https://android.googlesource.com/platform/development/+/refs/tags/android-17.0.0_r1/tools/external_crates/crate_tool/src/main.rs
- type: official
  path: https://source.android.com/docs/setup/build/rust/building-rust-modules/overview
- type: official
  path: https://source.android.com/docs/setup/build/rust/building-rust-modules/android-rust-modules
- type: official
  path: https://source.android.com/docs/core/architecture/aidl/aidl-backends
- type: official
  path: https://source.android.com/docs/security/test/scudo
- type: official
  path: https://security.googleblog.com/2021/04/rust-in-android-platform.html
- type: official
  path: https://security.googleblog.com/2022/12/memory-safe-languages-in-android-13.html
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/PrivateDnsConfiguration.cpp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/rust/src/doh/ffi.rs
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/rust/src/dns_proxy/ffi.rs
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/android/virtmgr/src/virtualmachine.rs
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/security_level.rs
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/attestation_key_utils.rs
- type: aosp
  path: https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/remote_provisioning.rs
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/rust/src/service.rs
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/ndk/include_platform/android/binder_manager.h
- type: aosp
  path: https://android.googlesource.com/platform/system/tools/aidl/+/refs/tags/android-17.0.0_r1/build/aidl_interface.go
- type: official
  path: https://source.android.com/docs/core/architecture/aidl/stable-aidl
- type: official
  path: https://source.android.com/docs/setup/build/rust/building-rust-modules/android-rust-patterns
- type: aosp
  path: https://android.googlesource.com/platform/development/+/refs/tags/android-17.0.0_r1/tools/external_crates/crate_tool/src/managed_crate.rs
- type: official
  path: https://doc.rust-lang.org/1.93.1/std/alloc/struct.System.html
- type: aosp
  path: https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/Android.bp
- type: aosp
  path: https://android.googlesource.com/platform/external/scudo/+/android-17.0.0_r1/standalone/flags.inc
- type: aosp
  path: https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/file_contexts
- type: aosp
  path: https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/keystore.te
- type: aosp
  path: https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/heapprofd.te
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md
- type: aosp
  path: https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql
- type: aosp
  path: https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/cmd_record.cpp
---

# Android 17 平台 Rust 性能边界：Binder、CXX 与 Soong

同一个 DnsResolver 里，DNS proxy 用 CXX 桥接，DoH 查询却从 C 接口进入 Rust。要是只测一次 CXX 空调用，连 `doh_query` 里的编码和应答复制都没测到。我们评估 Android 平台的 Rust 服务，先从调用方跟到实际入口，再看数据怎么传、线程在等什么、最终产物怎么编译。

> 源码基线：AOSP `android-17.0.0_r1`（下文简称 r1）；内核 `android17-6.18-2026-06_r6`。

## 结论

Rust 进入 Android 平台，主要目标是减少新增 native（编译为设备机器码）代码里的内存安全缺陷。性能是快是慢，要看具体路径。同进程跨一次 C ABI（C 二进制调用约定），可能只多出一次普通函数调用；跨进程走内核 Binder，还要经过 Parcel 序列化、内核事务和线程调度。字符串复制、所有权转换、锁竞争、分配器和代码体积也会影响结果。

下面这些结论，都能在 AOSP `android-17.0.0_r1` 里直接核对：

- Keystore2 与全局 VirtualizationServiceInternal 都有 Rust AIDL 服务入口，借助 libbinder_rs/libbinder_ndk 分发，业务层直接落在 Rust 上。
- AVF 客户端通过 Unix 域套接字上的 RpcBinder 连接它拉起的 `virtmgr`。常规 `virtmgr` 向全局服务申请 VM 上下文时，走的是内核 Binder。
- DnsResolver 通过静态 FFI（Foreign Function Interface，跨语言调用接口）库 `libresolvrs_ffi` 接入 Rust 的 DoH（DNS over HTTPS）、HTTP/3 和 DNS proxy 代码。定位开销时，还要分清 C ABI 和 CXX 两个入口。
- UWB 的 UCI（UWB Command Interface）core、packet 与 HAL adapter（硬件抽象层适配器）有 Rust 实现。Bluetooth 的 `libbluetooth_rs` 通过 `cxx` 生成的 CXX bridge（Rust/C++ 桥接层）把 LE Audio 代码接入现有 C++ 协议栈。
- 设备端 Rust 全局启用 `panic=abort`、整数溢出检查、强栈保护与 unwind table，ThinLTO（链接期轻量全程序优化）默认开启。解释平台上 Rust 的表现时，这些构建配置比通用 Rust 项目的经验数字更合适。
- 走 Rust `System` 分配器的请求会进入 libc。r1 的 bionic 默认选用 Scudo，`malloc_low_memory` 构建分支改用 jemalloc。要判断某个进程走哪条路，得同时看 Rust 的分配器和产品的 libc 配置。

要比较 FFI 时延、Rust 与 C++ 的执行速度或二进制大小，先固定 CPU、工具链、优化级别、参数形态、调用频率、进程边界和负载。第 6 节分别讲怎么测。

## 1. Android 平台怎样采用 Rust

### 1.1 版本目标

Android 12 开始在 AOSP 平台构建中正式支持 Rust，并同时引入 Rust AIDL backend。
Google 在 2021 年发布 Rust 支持时提到，内存不安全问题长期约占 Android 高严重性安全漏洞的 70%。这个数字描述的是当时的漏洞结构；要说明 Android 17 的现状，得另找当前的数据。

迁移的重点放在新增 native 代码和能够独立替换的组件上：大规模逐行重写成熟的 C/C++ 模块会带来功能回归、兼容性和验证成本，所以 AOSP 长期保留混合语言结构，FFI、Binder 与生成代码都是这种演进方式的一部分。

还有一点容易被忽略：Rust 的安全保证里有一部分是运行时工作。所有权、生命周期与大部分借用规则在编译期检查，数组越界检查、整数溢出以及某些状态约束则可能留到运行期——Soong 对设备端 Rust 显式开启 `-C overflow-checks=on`。所以我们读到“安全检查全部在编译期完成”这类说法时，对照 r1 的构建配置就能看出它漏了运行期那一部分。


### 1.2 r1 中可核对的代表组件

r1 里可以直接核对的代表组件有五个，下表先列出它们在源码树里的形态：代码放在哪个目录、用什么模块构建、请求要经过哪几类调用。

| 组件 | r1 形态 | 主要边界 |
|---|---|---|
| Keystore2 | <code>system/<wbr>security/<wbr>keystore2</code> 下的 `rust_binary` | Java/Native 客户端经 Binder 到 Rust AIDL 服务；Rust 再经 Binder 调 KeyMint 等 HAL |
| Virtualization<wbr>Service<wbr>Internal | virtualization<wbr>service Rust binary 中的全局 lazy Binder 服务 | 管理 CID 等全局资源；常规 `virtmgr` 管理 VM/crosvm，Java 客户端经套接字上的 RpcBinder 连接 `virtmgr` |
| DnsResolver | C++ resolver + `rust_ffi_static` 的 `libresolvrs_ffi` | DoH 查询经 C ABI 进入 Rust，HTTP/3 连接使用 quiche；DNS proxy 另有 CXX bridge |
| UWB | <code>packages/<wbr>modules/<wbr>Uwb/<wbr>libuwb-uci</code> 中的 Rust packet、core 与 HAL adapter | Rust AIDL、Binder、JNI（Java Native Interface）与厂商 UCI HAL |
| Bluetooth | <code>packages/<wbr>modules/<wbr>Bluetooth/<wbr>system/<wbr>rust</code> 中的 `rust_ffi_static` | CXX bridge 连接 Rust LE Audio（低功耗蓝牙音频）/协议模块与既有 C++ stack |

拿 DnsResolver 来说，根目录的 `Android.bp` 同时列出了 `DnsResolverService.cpp`、`ResolverController.cpp`、`res_send.cpp` 和 `libresolvrs_ffi_defaults`。再往下看，`rust/Android.bp` 把 `rust/src/dns_proxy/ffi.rs` 交给 `cxxbridge`，而 `PrivateDnsConfiguration.cpp` 调用的 `doh_query` 在 `rust/src/doh/ffi.rs` 里声明为 `extern "C"`。只看库名，分不出这两条路径。

Bluetooth 也要读到具体模块。`libbluetooth_rs_defaults` 在 r1 声明了 `min_sdk_version: "36"`，允许用于平台和 `com.android.bt`。这个下限既不能用来推断功能首次上线的版本，也不能证明整个协议栈都改成了 Rust。

<!-- gracker-diagram: ch18-07-04-avf-two-levels -->
![AVF 客户端的 RpcBinder 与全局服务的内核 Binder](../../assets/diagrams/ch18/ch18-07-04-avf-two-levels.png)

图：`VirtualizationService` 是框架包内的 Java 类，构造时通过 `nativeSpawn()` 拉起 `virtmgr`，再用 `nativeConnect()` 连接它的 RpcBinder 服务。图中的客户端接口不代表应用可以直接调用这个类。常规 `virtmgr` 在 `create_vm_context()` 中经内核 Binder 调用全局服务的 `allocateVmContext()`，取得 CID（虚拟机上下文标识）等资源。`early_virtmgr` 的 `global_service()` 返回 `None`，不走这条申请路径。

### 1.3 Keystore2 的 Binder 入口

我们先看 Keystore2 的服务入口。它的 `Android.bp` 依赖 `libbinder_rs`，`KeystoreService` 在 Rust 中实现 `IKeystoreService`，进程启动后直接注册 native Binder 对象，创建和注册的源码片段如下：

```rust
let ks_service = KeystoreService::new_native_binder(id_rotation_state).unwrap_or_else(|e| {
    panic!("Failed to create service {KS2_SERVICE_NAME} because of {e:?}.");
});
binder::add_service(KS2_SERVICE_NAME, ks_service.as_binder()).unwrap_or_else(|e| {
    panic!("Failed to register service {KS2_SERVICE_NAME} because of {e:?}.");
});
```

这是 `keystore2_main.rs` 的节选。执行到这里时，Binder 线程池已经启动，`id_rotation_state` 也已准备好。创建或注册失败会调用 `panic!`，在设备端的 `panic=abort` 配置下终止进程。收到请求时，Java 框架侧的 AIDL proxy（客户端代理）对应的是服务端生成的 Rust AIDL stub（服务端分发代码）。

`libbinder_rs` 通过 `libbinder_ndk` 收发事务。对一次没有重试的远端方法调用，从 proxy 到 Rust stub 是一笔 Binder 事务。服务进程内跨过 C ABI 不会多发一笔 IPC，也不需要再写一层 C++ 业务 stub。

一次业务操作可能包含多笔事务。比如框架先用 `KeyStore2.getSecurityLevel()` 取得接口，再由 `KeyStoreSecurityLevel.generateKey()` 发起密钥生成。签名则要看 `createOperation()` 和操作对象上的 `finish()`，中间还可能有 `update()`。计时时把这些调用与服务端的 SELinux 权限检查、数据库事务、KeyMint HAL 调用对上，再区分 TEE（可信执行环境）和 StrongBox 等硬件路径。

远程密钥供应也有条件。生成密钥时，`Domain::BLOB` 跳过证明密钥选择。其他域中，如果没有指定证明密钥、带有证明挑战且未请求设备唯一证明，`get_attest_key_info()` 才进入远程供应分支。接下来还要满足 `Domain::APP`、受支持的非对称密钥类型和已启用远程供应等条件，才会尝试向 RKPD 取证明密钥。不能把这段时间算到每次签名上。

<!-- gracker-diagram: ch18-07-03-keystore -->
![Keystore2 直接注册 Rust Binder 服务入口](../../assets/diagrams/ch18/ch18-07-03-keystore.png)

图：Keystore2 用 Rust AIDL 与 libbinder_rs/libbinder_ndk 接收请求，注册失败保留 r1 的 panic 策略。库之间的 C ABI 调用只是进程内调用，没有额外一次 Binder IPC；业务请求还可能涉及数据库、权限和可选硬件路径，估计时延要按这些环节来，空 FFI 成本覆盖不了它。

## 2. 三类边界

同样是从 Java 调用 Rust，客户端同步调用远端 Keystore2 时要等 Binder 回包，直接通过 JNI 调用同进程的 Rust 函数则省去了这趟 IPC。Rust 服务内部还可能通过 FFI 调用 C/C++ 库。计时时，先把这几段分开。

### 2.1 Rust AIDL 与 Binder

Android 12 引入 Rust AIDL backend。启用它时，平台的 `aidl_interface` 生成包含 proxy/stub 的 Rust crate（Rust 的编译与依赖单元），服务模块通过 `rustlibs` 引用它。`libbinder_rs` 依赖稳定的 NDK Binder 接口，但这里用到的服务注册接口仍限平台内部使用。

Keystore2 用 `add_service`，全局 AVF 服务用 `register_lazy_service`。两者对应的 NDK 接口分别从 API 29 和 API 31 起可用。按需启动的服务需要 `init` 配置，服务管理器控制的是整个进程的生命周期，同一进程不应混用这两种注册方式。跨 APEX 使用注册和查询接口时，不能依赖不稳定的 AIDL 服务。

测首次调用时，把查找服务和调用方法分开计时。r1 的 Rust `get_service`、`get_interface` 会轮询，已弃用。只查当前是否可用，用 `check_service` 或 `check_interface`，没查到也可能是服务还在启动。需要等服务就绪时，用 `wait_for_service` 或 `wait_for_interface`。底层的 `AServiceManager_waitForService` 从 API 31 起可用，要求服务端启动 Binder 线程池。服务如果始终没有注册，调用方会一直等下去。

跨进程 kernel Binder 示例：Java/native client → AIDL proxy → Binder driver → Rust AIDL stub → Rust service

这条路径中的主要成本通常来自：

- Parcel 编码、对象与文件描述符处理；
- 用户态与内核态切换；
- 目标 Binder 线程被唤醒和排队；
- 大参数复制或共享内存映射；
- 服务端锁、数据库、文件系统或硬件调用；
- 回包与调用方重新调度。

同进程的本地 Binder 可以直接调用，RpcBinder 可以走套接字。跨进程内核 Binder 的 `oneway` 调用不等服务端执行完；没有标 `oneway` 的方法即使返回 `void`，调用方也要等回包。Rust backend 遵守 AIDL 的传输格式，单看方法签名或实现语言，判断不了请求是否经过 Binder 驱动。


### 2.2 Rust 与 C/C++ 的同进程 FFI

`extern "C"` 声明的是 C 调用约定。要把结构体按 C 布局传递，还要用 `#[repr(C)]`，并确保字段本身兼容 C ABI。函数本身可以很轻，调用两侧却可能有不少工作：

- 所有权、生命周期与异常约束要人工设计；
- 字符串、容器、trait object（动态分派调用的对象）和 C++ 对象要做表示转换；
- 生成的桥接代码可能做分支、长度校验、分配或析构；
- 回调频率过高会放大每次固定成本。

Rust 和 C++ 分开编译时，跨语言调用通常不会被内联。r1 默认开启的 ThinLTO 可以跨 Rust crate 优化代码。按 Soong `compiler.go` 里的注释，`lto` 属性只控制 Rust 最终链接时是否做 LTO，不控制 cross-language LTO（跨语言链接期优化）。要判断某次 Rust/C++ 调用有没有被内联，先核对两侧的编译选项和最终链接命令，再看调用处的反汇编。


回到开头的 `doh_query`。C++ 传入查询和应答缓冲区的地址与长度。Rust 用 `slice::from_raw_parts_mut` 借用查询数据，接着把查询编码成 Base64，发给调度器并等待结果。成功收到应答并检查长度后，`response.copy_from_slice(&answer)` 才把字节复制到调用方的缓冲区。要定位耗时，可以给编码、发送命令、收到结果和复制完成分别打点。这里构造的是可变切片，借用期间 C++ 侧不能另用原指针读写同一段内存。

下面换一个 CXX 接口，只看借用 slice 怎么传。示例只列桥接声明，省略了 `checksum` 的实现：

```rust
#[cxx::bridge]
mod ffi {
    extern "Rust" {
        fn checksum(data: &[u8]) -> u64;
    }
}
```

这里 `&[u8]` 对应 C++ 的 `rust::Slice<const uint8_t>`。桥可以传地址和元素个数，不必另建一份字节数组。非空数据须来自同一块分配，调用期间保持有效、已初始化且符合对齐要求，C++ 侧也不能在共享借用期间改写这些字节。若绕过 CXX 手工调用 `slice::from_raw_parts`，即使长度是 0，指针也必须非空且对齐。切片的总字节数不能超过 `isize::MAX`，起始地址加上这个长度也不能回绕。

再看 DNS proxy 的 `get_name_servers`。它在桥里返回 `UniquePtr<CxxVector<CxxString>>`。Rust 不能按值持有 C++ 的 `CxxVector` 或 `CxxString`，要用桥支持的引用、`Pin` 或智能指针。拿到结果后，`ResolverCallbacks` 逐项读取字符串，解析 IP 地址，跳过无效项，最后收集成 `Vec<IpAddr>`。如果只测智能指针交接，就漏掉了这段逐项解析的成本。

<!-- gracker-diagram: ch18-07-07-borrowed-slice -->
![CXX 借用 slice 传递地址和长度，所有者仍须有效](../../assets/diagrams/ch18/ch18-07-07-borrowed-slice.png)

图：CXX 把受支持的 slice 表示转换为 Rust 借用，调用期间可直接访问原 payload。免去第二份 payload 数组，推不出零调用开销；所有者、对齐、范围和别名/写入规则由两侧共同遵守。

常见的几种参数形态、对应的实现和各自的风险，我们放在一张表里：

| 参数形态 | 常见实现 | 主要风险 |
|---|---|---|
| 整数、浮点、指针 | 直接按 ABI 传递 | 对齐、空指针与有效期 |
| `&[u8]` / `rust::Slice` | 指针 + 长度，通常可借用 | 生命周期与调用期并发修改 |
| `&str` / 字符串 view | 指针 + 长度 | UTF-8 与所有权约束 |
| `CString` / `const char *` | 检查内部 NUL，按构造方式决定是否分配 | 隐藏扫描、复制与释放方不一致 |
| Rust/C++ 容器 | bridge wrapper、逐项转换或转移所有权 | 循环调用、重复分配和异常语义 |
| opaque object（调用方看不到内部布局的对象） | `Box`、`UniquePtr` 或 handle | 析构方、线程安全与 use-after-free |

借用已有的 NUL 结尾字符串可以不复制。裸 C 接口传 `const char *`，在 Rust 包装层检查前置条件后借用为 `&CStr`，不要把 `CStr` 本身当成有稳定布局的 FFI 参数。

`CString::new` 要检查内部 NUL，还可能分配内存。用 `CString::into_raw` 交出指针后，要把原指针交回 Rust，由 `CString::from_raw` 恢复所有权，不能直接调用 C 的 `free`。对同一个指针只能收回一次。`from_raw` 会重新计算长度，结果必须与交出时一致。C 函数如果会改变字符串长度，就不能用这套接口。


### 2.3 Rust 与 Java 的 JNI

JNI 适合把同进程的 Rust library 暴露给 Java/Kotlin：Soong 用 `rust_ffi_shared` 生成可动态加载的共享库，也就是 `cdylib`（面向 C ABI 的共享库）；Rust 借助 `jni` crate 就能直接导出 JNI symbol，只有既有接口或依赖有要求时才需要 C++ wrapper。

我们把 JNI 成本拆成几块来看：

- Java 与本机代码之间的 managed/native transition（Java 运行时与本机代码之间的切换）；
- local/global reference（JNI 局部/全局引用）管理；
- Java 字符串、数组与 Rust 类型的转换；
- 原生创建的线程在需要 JNI 时附加到 Java VM，并在退出前 detach，而 Java 已附加的线程不需每次调用都重新 attach；
- Java exception 查询与转换；
- Rust 函数自身的工作。

大 payload 可以评估 direct `ByteBuffer`（Java 与 native 共享的直接缓冲区）、共享内存、文件描述符或批量接口。
用 direct ByteBuffer 时，我们要核对容量、偏移、实际所有者和 Java/native 双方的有效期，释放和跨进程交付仍要另行处理。纯 JNI 接口要限制对象生存期、单次延迟和取消粒度。数据如果还要写进 Parcel，就得考虑进程内并发事务共享的 Binder 缓冲区，不能把整个缓冲区的容量当成单次请求的可用上限。

<!-- gracker-diagram: ch18-07-09-jni-path -->
![JNI 的线程状态、引用和 buffer 生命周期逐项核对](../../assets/diagrams/ch18/ch18-07-09-jni-path.png)

图：同进程 JNI 调用要核对线程是否附加、Java 引用、类型转换和共享缓冲区生存期。原生创建线程按需 attach 并在退出前 detach；direct ByteBuffer 不自动解决释放，也不自动跨进程共享。

顺带说一个常见归类：Keystore2 对外的系统服务入口是 Binder，归入 Binder 服务，这样 IPC 成本和语言转换成本才分得开；把所有 Java→Rust 交互都归为 JNI，两者就混成一项。

## 3. panic、错误与资源所有权

两种语言接上之后，错误处理和资源归属要一起设计。这一节我们依次看三件事：panic 怎么处理、内存由谁释放、`unsafe` 审核看什么。

### 3.1 设备端的 `panic=abort`

`build/soong/rust/config/global.go` 为 device Rust 添加了 `-C panic=abort`：panic 一旦触发，进程直接终止，不会沿 C/C++ stack frame（调用栈帧）展开；`catch_unwind` 在这类设备构建上也提供不了进程内恢复。

所以我们在设计 FFI API 时，要把可预期的失败编码成 `Result`、错误码、AIDL `Status` 或明确的 nullable/optional 返回值，panic 只留给违反内部不变量这类不可恢复错误。

Rust 函数内部用 `Result` 和在 CXX bridge 中声明 `Result<T>`，对 C++ 的要求不同。CXX 1.0.189 为后者生成异常处理代码：`extern "C++"` 方向默认捕获 `std::exception` 并转成 Rust 的 `Err`；`extern "Rust"` 方向收到 `Err` 时，C++ 包装函数会抛出 `rust::Error`。这套机制不捕获 Rust panic。未声明 `Result` 的 `extern "C++"` 函数若让异常逸出，会触发 `std::terminate`。

r1 的 Soong 默认给 C++ 传 `-fno-exceptions`，`libcxxbridge05` 也用 `-DRUST_CXX_NO_EXCEPTIONS` 构建。这个宏不会把生成代码里的 `throw` 改成错误码。先看桥接源文件的实际编译选项；不支持异常时，像 DNS proxy 的 `ffi_configure_forwarding` 那样显式返回状态码，或者传递结果结构，在 Rust 一侧再整理成 `Result`。

`panic=abort` 也没有让 r1 去掉全部 unwind metadata（栈回溯所需的元数据）：Soong 同时设置 `-C force-unwind-tables=yes`，服务于栈回溯、采样和诊断。二进制会因此缩小多少，要从产物测量，panic 策略本身推算不出来。


### 3.2 谁分配，谁释放

跨 FFI 传递拥有所有权的内存之前，我们先把几件事明确下来：

- 分配使用哪个 allocator；
- 由哪一侧调用析构或 free；
- 对象能否跨线程；
- callback（反向回调）结束后引用是否失效；
- panic、early return（提前返回）或进程退出时怎样清理。

即便 Rust 与 C++ 最终都走同一份 Scudo，`Vec`、`String`、`std::vector` 和 C++ class 的析构规则仍然不同。所以常见做法是让创建对象的一侧导出配套的 destroy 函数，或者用 CXX 的 `Box`/`UniquePtr` 把所有权约束住。

<!-- gracker-diagram: ch18-07-11-ownership -->
![跨 FFI 的对象沿约定的创建、借用和销毁路径](../../assets/diagrams/ch18/ch18-07-11-ownership.png)

图：创建对象的一侧或指定 wrapper 管理析构，调用方遵守句柄与借用有效期。共享同一个 native allocator 不会统一 Vec、String 与 C++ 对象的析构规则；提前返回、重入和失败路径也要覆盖。

### 3.3 `unsafe` 的审核要点

Rust 编译器无法替我们验证裸指针、C ABI、设备寄存器和外部库的全部约束。写 `unsafe` 块，或用 `unsafe impl Send`、`unsafe impl Sync` 承诺类型可以跨线程传递或共享时，要说明相关的安全条件：

- 指针非空、对齐和长度的来源；
- 别名规则；
- 对象有效期；
- 调用线程要求；
- 回调重入条件；
- 外部函数可能修改哪些内存。

我们审查 `unsafe` 的封装质量，看的就是这一点：设计得好，少量 `unsafe` 会被封装在窄接口里，其余业务代码继续写 safe Rust；反过来，把大段逻辑放进 `unsafe`，既减少迁移带来的安全收益，也让性能回归更难定位。


## 4. 运行时成本

语言之间的调用之外，Rust 代码自身还有四块运行时成本要分开评估：分配器、越界与溢出检查、锁与原子、代码体积。我们逐项来看。

### 4.1 分配器与 Scudo

Rust 1.93.1 的标准库文档没有为所有程序指定默认全局分配器，明确保证默认使用 `System` 的产物包括 `cdylib` 和 `staticlib`。看一个 `rust_binary`，要核对最终链接进来的 `#[global_allocator]` 和工具链实现。这个版本的标准库默认分配入口 `__rdl_alloc` 调用 `System.alloc`，这是实现依据，不是跨版本保证。

`System` 在 Android 上按请求选择 libc 接口。普通分配、清零分配和重分配满足对齐条件时分别走 `malloc`、`calloc` 和 `realloc`；高对齐分配可走 `posix_memalign`。即使底层都用 libc，也不能随意用 C 的 `free` 代替 Rust 约定的释放操作。

Android 官方文档说明，从 Android 11 起，常规设备使用 Scudo，低内存设备仍可用 jemalloc。看 r1 产品时，查 `bionic/libc/Android.bp` 的 `libc_native_allocator_defaults`：默认静态并入 `libscudo`，`malloc_low_memory` 分支排除它，改用 `libjemalloc5` 和对应的 wrapper。仅凭进程映射里没有独立的 Scudo 动态库，判断不了分配器。

<!-- gracker-diagram: ch18-07-13-allocator-path -->
![默认 System allocator 与自定义路径分开](../../assets/diagrams/ch18/ch18-07-13-allocator-path.png)

图：以标准库走 `System` 的路径为例。Rust 侧先决定调用哪种分配接口，设备的 libc 再决定由哪个 native 分配器处理。自定义分配器要另查。

Scudo 通过块头校验、分区和随机化等机制减轻堆破坏风险，不能替代 ASan，也不会给每个小对象都配独立的保护页。查释放开销时，注意官方网页的选项表和 r1 源码有差别：`standalone/flags.inc` 中普通堆隔离队列的 `quarantine_size_kb` 和 `thread_local_quarantine_size_kb` 默认都是 0。再查构建选项、`__scudo_default_options` 和 `SCUDO_OPTIONS` 有没有覆盖默认值。大块分配的 secondary cache 和 MTE 相关隔离另看配置，不能给每次 `free` 都算一笔固定的隔离延迟。


进程允许 heapprofd 采样、Rust 和 C++ 又共用 libc 分配路径时，可以在同一份堆剖析里看两边的分配栈。Keystore2 有额外限制，见第 6.6 节。下面这些情况也要单独处理：

- crate 使用自定义 `#[global_allocator]`；
- `no_std` 组件使用静态 arena（预留内存池）或专用 allocator；
- 对象来自共享内存、mmap 或硬件 buffer；
- 编译器优化消除了短命分配；
- 采样率太低，漏掉小而频繁的对象。

选择自定义 allocator 之前，我们要核对安全策略、APEX（可独立更新的系统模块容器）与进程各自的范围、malloc 调试工具、heap profiler（堆采样器）和所有权协议。若只是一次 benchmark 里 malloc 时延偏高就替换系统 allocator，搭进去的可能是平台防护、诊断能力和跨模块的一致性。

### 4.2 边界检查与溢出检查

Rust slice 索引可能生成 bounds check（越界检查），Android device build 还开启整数 overflow check（溢出检查）；LLVM 能在循环变量的取值范围清楚时消除一部分检查，但结果依赖代码形态。常见的优化方向：

- 使用 iterator 或一次验证后的 slice 分段；
- 避免循环体内重复计算长度；
- 对确需 wrapping/saturating（回绕/饱和）语义的运算显式调用对应 API；
- 用 benchmark 和反汇编确认检查是否留在热点；
- 不用 unchecked 访问替代尚未量化的检查成本。

调用 `get_unchecked` 时，只要索引越界就已经是未定义行为，哪怕没有使用返回的引用。先用采样和反汇编确认检查确实留在热点里。只有能证明所有调用都满足索引约束，才考虑这种写法；测试通过不能代替证明。


### 4.3 锁、原子与 async

锁的成本同样取决于竞争形态。`Arc<Mutex<T>>` 把跨线程引用计数和互斥锁组合在一起，而未竞争锁、跨核竞争、优先级反转和持锁 I/O 是不同的问题；`std::sync::Mutex`、Tokio async mutex 与 Binder thread pool（处理 Binder 请求的线程池）的调度语义也各不相同。

我们分析系统服务时，关注的是这几件事：

- 锁等待时间和持锁区间；
- Binder thread pool 是否耗尽；
- async executor（异步任务执行器）是否被阻塞式 syscall（系统调用）卡住；
- callback 是否回到持锁对象；
- atomic refcount（原子引用计数）是否在跨核高频路径中反复争用同一 cache line；
- channel（任务间消息队列）是否积压并造成内存增长。

在 `unsafe` 和外部代码遵守安全约束的前提下，safe Rust 能防止数据竞争。死锁、队头阻塞和优先级反转仍要结合线程调度和持锁区间来查。


### 4.4 代码体积与 i-cache（指令缓存）

先看体积从哪来：泛型单态化（按具体类型各生成一份代码）、内联、async state machine、格式化和错误上下文，都可能扩大 ELF 的 `.text` 代码段。

动态链接时，多个进程可以共享同一份代码页。统计进程内存占用时，共享页按比例计入各进程的 PSS（Proportional Set Size）。

rlib 是静态依赖归档。代码去重、删除和跨 crate 优化都受可见性、链接方式和 LTO 配置影响。静态链接后，同一段代码保留了几份、未用代码有没有被删掉，要看最终产物。比较两种链接方式时，文件体积、PSS、启动 relocation（动态重定位）和 i-cache 的行为要分开测。

Keystore2 在 r1 仍显式设置 `prefer_rlib: true`。旁边的注释说的是 Android S：当时只有 `keystore2` 使用 `/system` 中的动态 Rust 库，没有其他进程来分摊代码页。今天要判断这个选择是否合算，得找出同一产品上能共享这些页的进程，比较两种构建下的总 PSS。注释没有给出 Android 17 的测量结果。


r1 的几个全局编译选项可从 `build/soong/rust/config/global.go` 直接核对。下面只列与本节相关的四项：

```text
-C opt-level=3
-C overflow-checks=on
-C force-unwind-tables=yes
-C panic=abort
```

优化级别、溢出检查和回溯信息会同时影响性能与体积；设备可执行文件/共享库通常按默认 strip 策略移除调试信息并保留 mini debuginfo，strip.none、strip.all 等属性可以改变它，rlib 则不按相同的最终 ELF strip 分支处理。所以我们分析产物大小时，要区分 unstripped、stripped、磁盘文件页和运行时私有页。

## 5. Soong 中容易写错的部分

r1 的 `rust/config/global.go` 默认选择 Rust 1.93.1 和 edition 2021。`RUST_PREBUILTS_VERSION`、`RUST_PREBUILTS_BASE` 可以改变工具链版本或位置。比较产物时还要检查 `SOONG_RUSTC_INCREMENTAL`：官方文档提醒，开启增量构建后，函数或数据地址可能与构建服务器的产物不同。要复现标准构建，保留这个环境变量的未设置状态。


### 5.1 模块类型

下表列的是平台用户态常用的模块和产物。Android Rust modules 文档对 vendor、vendor ramdisk 和快照只承诺有限支持，特别指出 vendor 快照不包含过程宏。文档把 Product、VNDK 和 Recovery 镜像列为不支持，但 r1 的 `rust/image.go` 已有 Product 和 Recovery 的变体判断。要确认某个模块能否用于目标分区或 APEX，还得查它的属性、依赖和产品构建结果。

| 模块 | 产物与用途 |
|---|---|
| `rust_binary` | Rust 可执行文件 |
| `rust_library` | 同时提供 rlib 与 dylib variant，供 Rust 模块依赖 |
| `rust_ffi` | 同时构建 shared `cdylib` 与供后续静态 FFI 链接使用的 `rlib` variant |
| `rust_ffi_shared` | 只构建 shared `cdylib`，适合 JNI 等需要动态加载的场景 |
| `rust_ffi_static` | 只构建 `rlib`，供最终 C/C++ 静态链接步骤使用 |
| `rust_bindgen` | 从 C header 生成 Rust binding crate |
| `rust_proc_macro` | 过程宏 |
| `aidl_interface` 的 Rust backend | 生成 Rust AIDL crate，供 `rustlibs` 引用 |

`rust_ffi_static` 在 `library.go` 中注册到 `RustLibraryRlibFactory`，先产出 `rlib`。要找 C/C++ 链接用的 `staticlib`，沿 `builder.go` 的 `TransformRlibstoStaticlib` 看后续归档步骤。

Android Rust patterns 示例显式开启了 AIDL 的 Rust backend。Stable AIDL 文档说明，Android 15 之前它默认关闭；r1 的 `shouldGenerateRustBackend()` 在 `backend.rust.enabled` 未指定时返回 `true`。排查缺失的 Rust 依赖时，先核对接口及其导入项是否禁用了 Rust backend，再看接口版本、生成的模块名和 `rustlibs`。


`rust_dylib` 不是 r1 注册的 Soong 模块类型，需要强制使用 Rust dylib variant 时可以用 `rust_library_dylib`；一般 Rust 依赖优先写入 `rustlibs`，由构建系统选择兼容的静态或动态 linkage（静态或动态链接方式）。

### 5.2 ThinLTO 语法与默认值

`lto` 是一个属性组，合法形式是 `lto: { thin: true }` 或 `lto: { thin: false }`。r1 默认值已经是 `true`，常规生产模块无须重复声明；写成 `lto: "thin"` 反而与该 tag 的属性类型不符。

这个开关要对照链接步骤看。`TransformSrcToBinary` 和 `TransformSrctoShared` 按 `Thinlto()` 决定是否追加 `-C lto=thin`，`TransformSrctoRlib` 不在这里追加；而 `TransformRlibstoStaticlib` 会单独加上该参数。因此，在一个 `rust_ffi_static` 模块里写 `thin: false`，不能据此断言后续归档也关掉了 ThinLTO。要看最后那条 `rustc` 命令。

Soong 注释建议生产构建保留 ThinLTO，以减小代码体积。若为了 sanitizer、fuzz、构建时间或工具兼容性调整配置，用实际产物比较效果。即使某一步没有传 `-C lto`，rustc 仍可能在同一 crate 的多个代码生成单元之间做本地 ThinLTO，具体取决于优化级别和代码生成单元数。


### 5.3 第三方 crate 管理

许多来自 crates.io 的平台依赖放在 `external/rust/android-crates-io` 的 `crates/<name>/` 下。每个目录可包含 `cargo_embargo.json`、Android 补丁、许可证元数据和生成的 `Android.bp`。也有例外，比如 CXX 在独立仓库 `external/rust/cxx`，r1 的 `Cargo.toml` 标注版本为 1.0.189。

要改 `android-crates-io` 里生成的构建规则，按 README 修改 `cargo_embargo.json`，再执行 `./crate_tool regenerate <crate name>`，不要直接改生成的 `Android.bp`。更新版本也用 `crate_tool`，不用 `external_updater`。入口脚本通过 AOSP 预置 Cargo 调用 `development/tools/external_crates` 中的 Rust 工具。重新生成时，工具从 vendor 目录取源码，应用补丁、检查许可证，再按条件调用 `cargo_embargo`。


`regenerate --metadata-only` 有个例外。`main.rs` 把 `run_cargo_embargo` 设为 `false`，但 `managed_crate.rs` 还会检查这个 crate 的目录里有没有 `out/`。有的话，工具仍要运行 `cargo_embargo`，保留构建脚本生成的中间文件。遇到和预期不符的构建文件变更，先查这个目录。重新生成后，还要验证目标模块、APEX 和产品集成，不能只看 `cargo build` 的结果。

## 6. 怎样测 Rust 边界

前面的成本拆开之后，剩下的问题是怎么把它们测出来。我们先定要回答的问题，再依次看 FFI、Binder、CPU 采样、文件体积和 native heap 五类测量。

### 6.1 先定义要回答的问题

一个有效实验只回答一个主要问题，例如：

- 一次 CXX bridge 的固定成本是多少？
- 同进程 FFI 分别传入 1 KiB、64 KiB、1 MiB 的数据时，哪一步发生了复制？
- Java→Rust Binder 与 Java→C++ Binder 在等价空服务中的差异是多少？
- Rust 服务的 CPU 时间花在 bridge、锁、allocator、Binder 或业务代码中的哪一项？
- Rust 标准库分别采用静态链接和动态链接时，文件体积、PSS 和启动时的重定位开销有什么差别？

“Rust 服务快不快”这种问法要先落到可测的对象上；我们把业务语义、输入、线程数、CPU affinity（把线程限制到指定 CPU）、编译配置和设备温度固定下来，再决定用什么工具。


### 6.2 同进程 FFI microbenchmark

我们为 C++→Rust 与纯 C++/纯 Rust 各写语义相同的 benchmark，至少覆盖：

- 标量空调用；
- 借用 slice；
- owned string/vector；
- Rust→C++ callback；
- 错误返回；
- 单线程与并发；
- 多种 payload 大小。

空调用最容易测错。先让输入和返回值都参与测试，Rust 侧可以用 `std::hint::black_box` 降低编译器消掉测试代码的机会。它不保证调用一定保留，仍要检查最终反汇编。如果空函数已经被内联或整个循环被删掉，这组数据就回答不了「跨一次边界要多久」。

对照组用相同的循环、输入和结果消费方式，对齐两侧的优化、断言和日志配置。分别报告每次调用的 CPU 周期、指令数、分支预测失败次数、分配次数和复制字节数。先比较空调用与同语言基线，再换成业务数据，看转换和复制占了多少。

### 6.3 Binder 端到端

Perfetto 中建议同时抓：

- `sched/sched_waking`、`sched/sched_switch` 与线程状态；
- `binder/binder_transaction`、`binder/binder_transaction_received` 与目标线程；
- CPU frequency、idle 与 thermal；
- process/thread runtime；
- 服务内部自定义 trace slice；
- 文件系统或硬件调用。

测一次同步内核 Binder 调用，先在客户端给整个方法打点，再在这个时间窗里找对应事务。用带有 `android.binder` 模块的 Trace Processor 打开 trace，下面的 SQL 按客户端事务耗时列出同步调用。先按 `server_process`、`client_tid` 和时间确认目标，别把全机最慢的事务当成自己的请求。

```sql
INCLUDE PERFETTO MODULE android.binder;

SELECT binder_txn_id, client_tid, client_ts, client_dur,
       server_process, server_tid, server_ts, server_dur
FROM android_binder_txns
WHERE is_sync = 1
ORDER BY client_dur DESC;
```

`client_dur` 和 `server_dur` 是同一笔事务两侧的墙钟时长，不能相加。两者的差还可能包含请求送达和回包后客户端重新获得 CPU 的时间，不能直接当成驱动排队时间。沿 `server_tid` 找到服务线程，结合唤醒、切换和服务内打点，区分可运行但没上 CPU、正在执行和阻塞等待。线程原本就在运行时，不一定有对应的唤醒事件。若查不到目标事务，先看原始事件是否成对、事务是否完整。r1 的查询会过滤掉两侧时长不完整的同步记录。

<!-- gracker-diagram: ch18-07-23-binder-timing -->
![同步 Binder 的调用方等待与服务执行一起计时](../../assets/diagrams/ch18/ch18-07-23-binder-timing.png)

图：对目标同步 kernel Binder 事务关联 client、driver、目标线程和 reply，才能分解总耗时。runnable 只表示可运行，上没上 CPU 要看调度记录；服务 slice 可能包含锁、I/O 或硬件等待，异步与 socket 路径另定义时间点。

### 6.4 CPU 采样

在 userdebug/eng 或具备相应 profiling 权限的设备上，可用下面的命令观察 Keystore2 的事件计数与调用栈：

```bash
keystore_pid=$(adb shell pidof keystore2) || exit 1
keystore_pid=${keystore_pid//$'\r'/}
case "$keystore_pid" in
  ''|*[!0-9]*) printf '%s\n' '需要唯一且有效的 keystore2 PID' >&2; exit 1 ;;
esac
adb shell su root simpleperf stat -p "$keystore_pid" \
  --duration 10 -e task-clock,cpu-cycles,instructions,branch-instructions,branch-misses || exit 1
adb shell su root simpleperf record -p "$keystore_pid" \
  --duration 10 --call-graph dwarf,16384 -o /data/local/tmp/keystore2.data
```

`keystore_pid` 保存在主机 shell 中，再作为 `simpleperf` 参数传入设备。
上例需要支持 `su root` 的测试设备。系统服务能否附加，还受构建类型、SELinux、硬件性能计数器（PMU）和 Simpleperf 策略限制。`stat` 和 `record` 是两个采集窗口，要分别重放同一负载。若 `stat` 提示计数器复用，先减少同批采集的硬件事件，再比较计数。

栈这一侧也有几个变量要记录。DWARF 的 16 KiB 栈转储限制可能截断深栈，它和展开成功率、采样频率及开销要一起记录；若采用 fp，必须先验证整条调用链保留了 frame pointer，单有 unwind table 不够。两次采集之间服务可能重启，PID 与进程代际也要重新核对。

Soong 使用 Rust v0 符号编码并保留回溯表。能展开调用栈，不等于能把每个地址还原成函数名。Simpleperf 或 Perfetto 报告里如果有大量 `unknown`，先用 ELF 的 build ID 匹配符号文件，检查加载路径和 Rust 符号能否正确还原，再比较各函数的采样占比。


### 6.5 文件体积、链接与 PSS

我们用下面的主机和设备命令分别检查 ELF section（代码、数据等分段）、动态依赖与进程映射：

```bash
: "${ANDROID_PRODUCT_OUT:?请先设置目标产品输出目录}"
llvm-size -A "$ANDROID_PRODUCT_OUT/system/bin/keystore2"
llvm-readelf -d "$ANDROID_PRODUCT_OUT/system/bin/keystore2"
keystore_pid=$(adb shell pidof keystore2) || exit 1
keystore_pid=${keystore_pid//$'\r'/}
case "$keystore_pid" in
  ''|*[!0-9]*) printf '%s\n' '需要唯一且有效的 keystore2 PID' >&2; exit 1 ;;
esac
adb shell su root showmap "$keystore_pid"
```

`llvm-size -A` 统计各个 ELF section 的大小，`llvm-readelf -d` 显示动态表。某个库没有出现在 `DT_NEEDED` 中，可能是静态并入了，也可能没有用到或已被裁掉。要追到具体 crate，再看链接命令、依赖图和未剥离符号的产物。`showmap` 读取设备上 `/proc/<pid>/smaps` 的映射数据；关联两边的结果前，用 `llvm-readelf -n` 核对本地和设备上对应 ELF 的 build ID。

三者各有分工：磁盘文件更大不等同于私有 RSS 更大，动态库页也可能在多个进程间共享；PSS 会按比例分摊共享页，更适合与 RSS 一起报告。另外，读取系统服务映射可能需要 userdebug/eng、root 或额外调试权限。


### 6.6 native heap

前面用 Simpleperf 看 Keystore2，换成 heapprofd 就要换个例子。r1 的 `file_contexts` 把 `/system/bin/keystore2` 标为 `keystore_exec`，`keystore.te` 用 `init_daemon_domain(keystore)` 指定服务域，`heapprofd.te` 又把 `keystore` 列入 `never_profile_heap`。在这套 SELinux 策略强制执行时，即使是 userdebug 设备，heapprofd 也不能采集 Keystore2 的堆。空结果不能说明它没有分配内存。

heapprofd 从 Android 10 起支持 native 堆采样。常规 `user` 构建只允许采集声明为 `debuggable` 或 `profileable` 的应用；`userdebug` 也要检查目标进程域。对允许采样的进程，先确认分配确实经过 `malloc/free` 等可观测接口，记录按字节设置的采样间隔、采集时长、启动或中途附加的时点和符号版本。

例如，在允许采样的测试进程里重复调用同一个字符串转换接口。比较同一调用栈的 `Total malloc size` 和 `Unreleased malloc size`，看采样窗口内累计分配了多少、其中还有多少没释放。中途附加看不到之前的分配，采样生效前的短时突发也可能漏掉。这两个统计量都不表示单次 `malloc` 的耗时。小对象可用计数或微基准交叉检查，结果只代表这段逻辑，不能当作服务整进程的堆数据。


## 7. 优化顺序

测出成本落在哪之后，我们按下面的顺序动手：先处理架构级成本，再看接口怎么设计，最后是构建配置与观测的配套。

### 7.1 先处理架构级成本

优先级通常如下：

1. 减少不必要的 Binder transaction 与 callback 往返。
2. 缩短持锁区，移出数据库、文件和硬件 I/O。
3. 避免 payload 的重复编码与复制。
4. 控制 executor、Binder pool 和 channel 的背压（生产速度超过消费速度时限制继续入队）。
5. 减少热点分配和跨核原子写。
6. 在依据充分时调整 bridge 表示、linkage 或 compiler 配置。

如果 Binder 排队或硬件操作占掉大部分端到端时间，我们再省下一条普通 call instruction，对总耗时的影响也会很小。所以先看 profiler 里 bridge 的占比：占比已经高了，再来评估批量调用、借用数据或 ownership transfer（跨边界移交对象所有权）；其余情况先处理占比更高的部分。


### 7.2 接口设计

- 用稳定的 C ABI、AIDL 或 CXX 划清接口，不暴露 Rust 私有布局。
- 对 buffer 使用 pointer+length 或受支持的 slice wrapper，并写清生命周期。
- 让创建对象的一侧负责销毁，导出显式 destroy API。
- 批量 API 要设置大小上限、取消语义和背压策略。
- 发起 Binder 调用前释放外层锁，防止嵌套回调重入同一线程时再次取锁；普通 callback 也要检查重入条件。
- Rust 内部用 `Result`，AIDL 按接口返回 `Status`，无异常的 CXX 桥显式传递错误；panic 留给不可恢复的内部错误。
- 为所有 `unsafe` 前置条件写测试、fuzz case 与注释。

### 7.3 构建与观测

- 保留 Soong 默认 ThinLTO，除非构建或测量证明需要关闭。
- 用 `rustlibs` 让 Soong 选择 linkage；`prefer_rlib` 应带组件级体积/PSS 依据。
- 保留 build ID 和对应符号文件，验证 Rust v0 符号能正确 demangle。
- 将二进制体积、PSS、启动时延、CPU、allocator 与 Binder 指标分开。
- 升级 rustc、LLVM、Scudo 或依赖的 crate 后重新测量，确认结果有没有变化。

## 8. 常见误判

下表左边是常见的说法，右边是在 r1 上核对之后的修正。

| 说法 | r1 证据下的修正 |
|---|---|
| Rust FFI 是零成本 | C ABI 调用可很轻，跨语言内联、转换、析构和 callback 仍有成本 |
| Keystore2 每次调用经过 JNI→C++ AIDL→Rust | 单次远端方法调用可由 Java AIDL proxy 直达 Rust stub；完整业务操作可能涉及多笔事务 |
| DnsResolver 已由 Rust 完整重写 | C++ resolver 仍在；Rust 的 DoH 查询走 C ABI，DNS proxy 另用 CXX |
| 所有字符串跨 FFI 都 malloc + memcpy | 借用 view 可以零复制，owned/NUL-terminated 转换按接口决定 |
| panic 可以在 FFI 入口用 `catch_unwind` 恢复 | device Rust 全局 `panic=abort`，panic 会终止进程 |
| `panic=abort` 会删除 unwind table | r1 同时强制生成 unwind table |
| Rust 分配不受 Scudo 影响 | 走 `System` 的分配经 libc，是否使用 Scudo 取决于产品配置 |
| 能用 Simpleperf 采样，就能用 heapprofd 看堆 | r1 的 `never_profile_heap` 明确排除了 `keystore` 域 |
| Scudo 给每个对象放 guard page | Scudo 使用多种 hardened heap 机制，不等于逐对象 guard page |
| ThinLTO 需要写 `lto: "thin"` 才开启 | r1 默认开启，属性结构为 `lto: { thin: ... }` |
| Rust 服务性能可用固定百分比概括 | 需要按 IPC、FFI、分配、锁、代码体积和业务 I/O 分项测量 |

## 9. 版本边界

平台对 Rust 的支持是按版本逐步扩展的，下表列出各版本的节点。

| Android 版本 | 与平台 Rust 相关的节点 |
|---|---|
| Android 12 / API 31 | AOSP 正式支持平台 Rust；Rust AIDL backend 引入；Keystore2 成为代表组件 |
| Android 13 / API 33 | 官方当时报告约 21% 的新增 native 代码使用 Rust，AOSP Rust 约 150 万行；案例包括 Keystore2、UWB、DNS-over-HTTP/3 与 AVF |
| Android 14～16 / API 34～36 | AIDL 文档以 Android 15 的 `rust_type` 说明自定义 Rust parcelable 的声明方式。模块的最低版本另看构建规则，例如 r1 的 `libbluetooth_rs_defaults` 指定 API 36 |
| Android 17 / API 37 | `android-17.0.0_r1` 是本文核对 Rust Binder 服务、CXX 混合模块、Bluetooth Rust 组件及 ThinLTO、panic、溢出检查和回溯配置的基线 |

这一篇只覆盖平台用户态模块，内核 Rust 配置或驱动留给内核侧；平台用户态模块也说明不了 `android17-6.18-2026-06_r6` 的内核能力——要分析 Rust for Linux，需要另行核对该 kernel tag 的 Kconfig（内核配置）、toolchain、bindings 和具体驱动。

## 源码与官方资料

固定 tag 的目录索引：

- [Keystore2](https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/)
- [DnsResolver](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/)
- [UWB Rust](https://android.googlesource.com/platform/packages/modules/Uwb/+/refs/tags/android-17.0.0_r1/libuwb-uci/src/)
- [Bluetooth Rust](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/rust/)
- [VirtualizationService](https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/android/virtualizationservice/)
- [Soong Rust](https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/)
- [Keystore2 Android.bp：Rust binary、libbinder_rs、prefer_rlib 与 AFDO](https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/Android.bp)
- [Keystore2 main：Rust Binder 服务注册](https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/keystore2_main.rs)
- [Keystore2 service：Rust 实现 IKeystoreService](https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/service.rs)
- [DnsResolver root Android.bp：C++ resolver 使用 Rust FFI defaults](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/Android.bp)
- [DnsResolver rust Android.bp：libresolvrs_ffi 与 CXX bridge](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/rust/Android.bp)
- [UWB Rust core 与 HAL adapter](https://android.googlesource.com/platform/packages/modules/Uwb/+/refs/tags/android-17.0.0_r1/libuwb-uci/src/Android.bp)
- [Bluetooth Rust library 与 FFI module](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/rust/Android.bp)
- [VirtualizationService Rust binary](https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/android/virtualizationservice/Android.bp)
- [libbinder_rs：Rust Binder 对 libbinder_ndk 的依赖](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/rust/Android.bp)
- [Soong Rust global flags](https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/config/global.go)
- [Soong Rust LTO 属性与默认值](https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/compiler.go)
- [Soong Rust library 模块类型](https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/library.go)
- [Android Rust introduction](https://source.android.com/docs/setup/build/rust/building-rust-modules/overview)
- [Android Rust modules](https://source.android.com/docs/setup/build/rust/building-rust-modules/android-rust-modules)
- [AIDL backends](https://source.android.com/docs/core/architecture/aidl/aidl-backends)
- [Scudo](https://source.android.com/docs/security/test/scudo)
- [Rust in the Android platform](https://security.googleblog.com/2021/04/rust-in-android-platform.html)
- [Memory Safe Languages in Android 13](https://security.googleblog.com/2022/12/memory-safe-languages-in-android-13.html)
- [android-crates-io 与 crate_tool](https://android.googlesource.com/platform/external/rust/android-crates-io/+/refs/tags/android-17.0.0_r1/README.md)
- [crate_tool 子命令与调度入口](https://android.googlesource.com/platform/development/+/refs/tags/android-17.0.0_r1/tools/external_crates/crate_tool/src/main.rs)
- [virtualizationservice main.rs：全局 lazy Binder 服务所在的 binary](https://android.googlesource.com/platform/packages/modules/Virtualization/+/android-17.0.0_r1/android/virtualizationservice/src/main.rs)
- [VirtualizationService.java：框架包内的 Java 类经 Unix 域套接字连接 virtmgr](https://android.googlesource.com/platform/packages/modules/Virtualization/+/android-17.0.0_r1/libs/framework-virtualization/src/android/system/virtualmachine/VirtualizationService.java)
- [CXX Cargo.toml：crate 版本标注](https://android.googlesource.com/platform/external/rust/cxx/+/android-17.0.0_r1/Cargo.toml)
- [CXX slice 文档：借用 slice 的表示转换](https://cxx.rs/binding/slice.html)
- [CXX Result 文档：Rust Result 与 C++ 异常的转换](https://cxx.rs/binding/result.html)
- [Soong C++ 默认关闭异常](https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/cc/config/global.go)
- [CXX Android.bp：libcxxbridge05 的无异常构建](https://android.googlesource.com/platform/external/rust/cxx/+/refs/tags/android-17.0.0_r1/Android.bp)
- [CXX 生成代码：Rust Result 的 C++ throw 路径](https://android.googlesource.com/platform/external/rust/cxx/+/refs/tags/android-17.0.0_r1/gen/src/write.rs)
- [Scudo flags.inc：quarantine_size_kb 的默认值](https://android.googlesource.com/platform/external/scudo/+/android-17.0.0_r1/standalone/flags.inc)
- [Rust 1.93.1：System 的默认使用范围与释放约束](https://doc.rust-lang.org/1.93.1/std/alloc/struct.System.html)

按调用路径查实现：

- FFI：[裸指针构造切片的条件](https://doc.rust-lang.org/1.93.1/std/slice/fn.from_raw_parts.html)、[可变切片的独占访问要求](https://doc.rust-lang.org/1.93.1/std/slice/fn.from_raw_parts_mut.html)、[`CString::from_raw` 的所有权和长度约束](https://doc.rust-lang.org/1.93.1/std/ffi/struct.CString.html#method.from_raw)。
- 镜像变体：[Soong Rust 的 Product 和 Recovery 分支](https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/image.go#219)。
- DnsResolver：[C++ 调用点](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/PrivateDnsConfiguration.cpp#691)、[DoH 的 C 接口与应答复制](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/rust/src/doh/ffi.rs#269)、[DNS proxy 的 CXX 回调与地址解析](https://android.googlesource.com/platform/packages/modules/DnsResolver/+/refs/tags/android-17.0.0_r1/rust/src/dns_proxy/ffi.rs#32)。
- AVF：[virtmgr 的两种传输](https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/android/virtmgr/src/main.rs#109)、[常规与 early VM 的上下文分支](https://android.googlesource.com/platform/packages/modules/Virtualization/+/refs/tags/android-17.0.0_r1/android/virtmgr/src/virtualmachine.rs#662)。
- Keystore2：[框架侧调用](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/keystore/java/android/security/KeyStoreSecurityLevel.java#97)、[密钥生成](https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/security_level.rs#713)、[选择证明密钥](https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/attestation_key_utils.rs#62)、[访问 RKPD 的条件](https://android.googlesource.com/platform/system/security/+/refs/tags/android-17.0.0_r1/keystore2/src/remote_provisioning.rs#94)。
- Binder：[Rust 服务注册与查询](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/rust/src/service.rs#54)、[平台接口的版本和生命周期限制](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/ndk/include_platform/android/binder_manager.h#75)、[同步调用与重入](https://source.android.com/docs/core/architecture/ipc/binder-threading)。
- AIDL：[Stable AIDL 版本边界](https://source.android.com/docs/core/architecture/aidl/stable-aidl)、[Android Rust patterns](https://source.android.com/docs/setup/build/rust/building-rust-modules/android-rust-patterns)、[r1 默认开关](https://android.googlesource.com/platform/system/tools/aidl/+/refs/tags/android-17.0.0_r1/build/aidl_interface.go#608)、[版本化 Rust 模块的生成](https://android.googlesource.com/platform/system/tools/aidl/+/refs/tags/android-17.0.0_r1/build/aidl_interface_backends.go#338)。
- 构建：[Soong 各链接步骤](https://android.googlesource.com/platform/build/soong/+/refs/tags/android-17.0.0_r1/rust/builder.go#168)、[rustc LTO](https://doc.rust-lang.org/1.93.1/rustc/codegen-options/index.html#lto)、[跨语言 LTO](https://doc.rust-lang.org/1.93.1/rustc/linker-plugin-lto.html)、[crate_tool 对 out/ 的检查](https://android.googlesource.com/platform/development/+/refs/tags/android-17.0.0_r1/tools/external_crates/crate_tool/src/managed_crate.rs#398)。
- 分配器：[Rust 1.93.1 默认分配入口](https://github.com/rust-lang/rust/blob/1.93.1/library/std/src/alloc.rs#L461)、[System 的 Unix 实现](https://github.com/rust-lang/rust/blob/1.93.1/library/std/src/sys/alloc/unix.rs#L6)、[bionic 分配器选择](https://android.googlesource.com/platform/bionic/+/refs/tags/android-17.0.0_r1/libc/Android.bp#187)。
- 性能分析：[Perfetto 的 Binder 事务表](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/src/trace_processor/perfetto_sql/stdlib/android/binder.sql#471)、[调度事件](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/cpu-scheduling.md)、[Simpleperf 命令](https://android.googlesource.com/platform/system/extras/+/refs/tags/android-17.0.0_r1/simpleperf/doc/executable_commands_reference.md)、[showmap](https://android.googlesource.com/platform/system/memory/libmeminfo/+/refs/tags/android-17.0.0_r1/tools/showmap.cpp#109)。
- 堆采样：[heapprofd 采样和权限](https://android.googlesource.com/platform/external/perfetto/+/refs/tags/android-17.0.0_r1/docs/data-sources/native-heap-profiler.md)、[可执行文件标签](https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/file_contexts#313)、[keystore 域](https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/keystore.te#3)、[禁止采样的域](https://android.googlesource.com/platform/system/sepolicy/+/refs/tags/android-17.0.0_r1/private/heapprofd.te#51)。

## 相关章节

- [1.9 Android IPC 全景与 Binder 性能](../../part1-fundamentals/ch01-architecture/09-ipc-binder-performance.md)：补充 Binder transaction、线程池与 Parcel 成本。
- [1.26 Android 17 AVF 架构与 pKVM 隔离性能边界](../../part1-fundamentals/ch01-architecture/26-virtualization-framework-pkvm-performance.md)：补充 VirtualizationService 与内核虚拟化边界。
- [3.6 键盘、鼠标与指针输入性能 — 桌面模式交互管线](../../part1-fundamentals/ch03-input/06-keyboard-mouse-pointer-input-performance.md)：其中的 InputFlinger Rust 键盘 filter 是另一个渐进式 Rust 组件案例。
- [1.6 JNI、NDK 与 Bionic 原生运行时性能](../../part1-fundamentals/ch01-architecture/06-jni-ndk-bionic-performance.md)：补充 libc malloc、动态链接与 Scudo 接口。
- [15.2 Simpleperf 与 ARM Topdown 微架构分析](../../part3-tools/ch15-other-tools/02-simpleperf-arm-topdown.md)：补充 native CPU 采样和 PMU 事件。
- [20.10 Android 17 Keystore 密钥配额与登录恢复](../../part5-app/ch20-stability/10-keystore-quota-login-stability.md)：补充 Keystore2 业务与稳定性诊断。
