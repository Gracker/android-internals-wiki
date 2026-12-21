---
title: 数据库与序列化性能
chapter: '24.2'
section: '24.2'
status: finalized
last_rework_at: '2026-12-21T21:42:12+08:00'
applicable_versions: Android 10 (API 29) - Android 17 (API 37)
last_verified: '2026-12-21'
last_idle_audit_at: '2026-11-05T18:39:46+08:00'
last_source_verified_at: '2026-12-21T22:21:35+08:00'
verification_scope_note: 2026-12-21 全文审读，核对 WAL、锁与连接池、诊断字段、CursorWindow、Room 驱动与迁移、序列化库兼容性、Binder 和基准测量边界。宿主 SQLite 3.51.0 验证检查点、分页与迁移 SQL；未编译 Kotlin，未执行 Android 设备测试或性能基准。
last_verified_against: 2026-12-21：AOSP android-17.0.0_r1、内核 android17-6.18-2026-06_r6、AndroidX Room 2.8.4 与 3.0.1、SQLite 2.7.0、Benchmark 1.5.0 源码，Android 与 SQLite 官方文档、AndroidX 发布说明及各格式库上游资料；2026-11-05：AOSP android-17.0.0_r1、Room 2.8.4 与 3.0.1、SQLite 2.7.0、SQLite 官方文档、MongoDB Atlas Device SDK 弃用说明及 Realm Kotlin 仓库
confidence: high
sources:
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteDatabase.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteConnectionPool.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteSession.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteGlobal.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteDatabaseConfiguration.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteCompatibilityWalFlags.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteConnection.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteDebug.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/app/ActivityThread.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/os/StrictMode.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteCursor.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/sqlite/SQLiteQuery.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/jni/android_database_SQLiteConnection.cpp @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/CursorWindow.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/libs/androidfw/CursorWindow.cpp @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/database/CursorToBulkCursorAdaptor.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/res/res/values/config.xml @ android-17.0.0_r1
- type: official
  path: https://developer.android.com/topic/performance/sqlite-performance-best-practices
- type: official
  path: https://developer.android.com/reference/android/database/sqlite/SQLiteDatabase
- type: official
  path: https://developer.android.com/build/migrate-to-built-in-kotlin
- type: official
  path: https://developer.android.com/training/data-storage/room
- type: official
  path: https://developer.android.com/training/data-storage/room/migrating-db-versions
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/room3
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/room
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/sqlite
- type: official
  path: https://developer.android.com/blog/posts/modernizing-the-room
- type: official
  path: https://developer.android.com/kotlin/multiplatform/room
- type: official
  path: https://developer.android.com/reference/androidx/room/RoomDatabase.JournalMode
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/room/room-runtime-android/2.8.4/room-runtime-android-2.8.4-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/room/room-runtime/2.8.4/room-runtime-2.8.4-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/room/room-common/2.8.4/room-common-2.8.4-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/room/room-testing-android/2.8.4/room-testing-android-2.8.4-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/room/room-paging-android/2.8.4/room-paging-android-2.8.4-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/room3/room3-runtime-android/3.0.1/room3-runtime-android-3.0.1-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/room3/room3-gradle-plugin/3.0.1/room3-gradle-plugin-3.0.1-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/room3/room3-sqlite-wrapper/3.0.1/room3-sqlite-wrapper-3.0.1-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/sqlite/sqlite-framework-android/2.7.0/sqlite-framework-android-2.7.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/sqlite/sqlite-android/2.7.0/sqlite-android-2.7.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/sqlite/sqlite-bundled-android/2.7.0/sqlite-bundled-android-2.7.0-sources.jar
- type: official
  path: https://source.android.com/docs/core/perf/compatibility-wal
- type: official
  path: https://sqlite.org/wal.html
- type: official
  path: https://sqlite.org/pragma.html
- type: official
  path: https://sqlite.org/c3ref/wal_checkpoint_v2.html
- type: official
  path: https://sqlite.org/rescode.html
- type: official
  path: https://sqlite.org/c3ref/busy_timeout.html
- type: official
  path: https://www.sqlite.org/c3ref/busy_handler.html
- type: official
  path: https://sqlite.org/queryplanner.html
- type: official
  path: https://sqlite.org/rowvalue.html
- type: official
  path: https://sqlite.org/lang_createtable.html
- type: upstream
  path: https://www.zetetic.net/sqlcipher/performance/
- type: official
  path: https://developer.android.com/privacy-and-security/keystore
- type: official
  path: https://developer.android.com/guide/practices/page-sizes
- type: upstream
  path: https://docs.objectbox.io/advanced/meta-model-ids-and-uids
- type: official
  path: https://sqlite.org/eqp.html
- type: official
  path: https://sqlite.org/walformat.html
- type: official
  path: https://sqlite.org/withoutrowid.html
- type: official
  path: https://www.mongodb.com/docs/atlas/device-sdks/deprecation/
- type: upstream
  path: https://github.com/realm/realm-kotlin
- type: clippings
  path: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md
- type: clippings
  path: Clippings/Android 性能优化 - CPU 优化（上）：合理使用线程池，提升 CPU 利用率.md
- type: clippings
  path: Clippings/Android 性能优化 - CPU 优化（下）：减少 CPU 闲置时刻和等待，提升利用率.md
- type: aosp
  path: frameworks/base/core/java/android/os/Parcel.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/base/core/java/android/os/TransactionTooLargeException.java @ android-17.0.0_r1
- type: aosp
  path: frameworks/native/libs/binder/ProcessState.cpp @ android-17.0.0_r1
- type: aosp-kernel
  path: drivers/android/binder_alloc.c @ android17-6.18-2026-06_r6
- type: official
  path: https://developer.android.com/reference/android/os/Parcelable
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/microbenchmark-overview
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/benchmark
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro-junit4/1.5.0/benchmark-macro-junit4-1.5.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-macro/1.5.0/benchmark-macro-1.5.0-sources.jar
- type: official
  path: https://dl.google.com/dl/android/maven2/androidx/benchmark/benchmark-common/1.5.0/benchmark-common-1.5.0-sources.jar
- type: official
  path: https://github.com/google/gson/blob/main/README.md
- type: official
  path: https://github.com/google/gson/blob/main/Troubleshooting.md
- type: official
  path: https://github.com/square/moshi/blob/master/README.md
- type: official
  path: https://square.github.io/moshi/1.x/moshi/moshi/com.squareup.moshi/-json-adapter/index.html
- type: official
  path: https://github.com/Kotlin/kotlinx.serialization/blob/master/README.md
- type: official
  path: https://kotlinlang.org/docs/serialization.html
- type: legacy-reference-preserved
  path: https://square.github.io/moshi/
- type: legacy-reference-preserved
  path: https://android.googlesource.com/platform/external/kotlinx.serialization/+/refs/heads/upstream-1.2.0-release/docs/json.md
- type: official
  path: https://protobuf.dev/overview/
- type: official
  path: https://protobuf.dev/programming-guides/proto3/
- type: official
  path: https://protobuf.dev/programming-guides/field_presence/
- type: official
  path: https://protobuf.dev/reference/java/java-generated/
- type: official
  path: https://github.com/google/flatbuffers/blob/master/README.md
- type: official
  path: https://developer.android.com/topic/performance/benchmarking/microbenchmark-write
- type: official
  path: https://developer.android.com/guide/components/activities/parcelables-and-bundles
- type: official
  path: https://developer.android.com/kotlin/parcelize
- type: official
  path: https://developer.android.com/topic/performance/vitals/launch-time
- type: clippings
  path: Clippings/Android 性能优化 - 缓存优化：冷热端分离+重排序，提升缓存命中率.md
- type: clippings
  path: Clippings/Android 性能优化 - 物理内存优化实战：Java Heap 内存优化.md
tags:
  - sqlite
  - room
  - wal
  - database-index
  - query-optimization
  - serialization
  - json
  - protobuf
related_chapters:
- '24.1'
- '9.2'
- '6.2'
- '15.1'
- '24.5'
- '1.9'
- '21.1'
last_review_finalize_at: '2026-12-21T22:23:35+08:00'
last_draft_polish_at: '2026-08-15T09:33:20+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part2-performance/ch10-memory-perf/07-sqlite-room-performance.md
- src/part5-app/ch24-io-network/17-room3-sqlitedriver-kmp-performance.md
- src/part5-app/ch24-io-network/02-database-optimization.md
- src/part5-app/ch24-io-network/03-serialization-performance.md
---
# 数据库与序列化性能

数据持久化链路上的每一环都有成本：对象序列化、数据库事务、索引查询、结果反序列化。我们排查“数据库慢”时，SQL 本身往往只是嫌疑之一，格式转换、对象分配和主线程等待占掉主要时间的情况同样常见。

> 源码基线：AOSP `android-17.0.0_r1`（Android 17 / API 37）；涉及 WAL 同步与文件持久性时，内核基线为 `android17-6.18-2026-06_r6`，见 [24.1 文件 I/O、SAF 与 ContentResolver 性能](01-file-io-saf-contentresolver.md)。Room 是独立发布的 AndroidX 组件，本文实现细节固定到 Room 2.8.4、Room 3.0.1 与 SQLite 2.7.0 的源码包；2026-10-25 核对时稳定版已是 [Room 2.8.5](https://developer.android.com/jetpack/androidx/releases/room)、[Room 3.0.3](https://developer.android.com/jetpack/androidx/releases/room3) 和 [SQLite 2.7.1](https://developer.android.com/jetpack/androidx/releases/sqlite)，行为以项目锁定的版本为准，升级后要重新核对实现与基线。

## 事务、索引、查询计划与并发

### 数据库性能问题的等待位置

数据库慢不一定表现为 CPU 满载，也可能停在等待路径：主线程等查询返回，工作线程排队等连接，首次打开被 Migration（数据库迁移）拖长，或者列表滚动时 `CursorWindow`（承载查询结果的内存窗口）反复重填。落到 Perfetto 和线程栈上，常见的名字是 `SQLiteConnectionPool.waitForConnection()`、`SQLiteSession.executeForCursorWindow()`、Room 生成的 DAO（Data Access Object，数据访问对象）代码，以及 `ContentResolver.query()` 的 Binder 跨进程等待。

假如主线程在等查询结果，工作线程却还在等连接，这条 SQL 可能根本没开始执行。我们先从 ANR 现场找到等连接的线程，再看谁占着连接、事务从什么时候开始。确认耗时落在查询里，再看索引和返回的行、列。

### SQLite WAL 模式与并发优化

等锁和等连接两类等待都跟日志模式有关，所以我们先看 WAL。回滚日志模式的思路，是先把旧内容保存下来再修改主库页；提交阶段需要取得排他锁时，读写访问可能相互等待。WAL（Write-Ahead Logging，预写式日志）换了一个方向：新页追加进 `-wal` 文件。读事务记下自己的 end mark（当前快照可见的 WAL 终点），再用主库加上该位置之前的 WAL frame（记录一次数据库页变更的帧）拼出一致快照；读者还在读旧快照时，写者可以继续追加。两种模式都只有一个活跃写者——WAL 给的是读写并发，写入始终是串行的。

<!-- gracker-diagram: a262-01-wal-snapshot -->
![WAL 的单写者与读快照](../../assets/diagrams/ch24/a262-01-wal-snapshot.png)

图：读者按各自 end mark 读取一致快照，写者继续追加；读连接再多，同库的并行写者仍然只有一个。

除 `ATTACH DATABASE` 场景外，Android 官方建议通过 framework 或 Room 启用 WAL。只执行 `PRAGMA journal_mode=WAL` 还不够：即使 SQLite 返回 `wal`，framework 也可能仍按回滚日志模式配置单连接。WAL 下 AOSP 默认使用 `synchronous=NORMAL`，不用每次提交都同步到磁盘。这样换来的代价在持久性上：应用进程崩溃不会丢掉已提交的事务，但断电或内核崩溃可能丢掉最近尚未同步的提交，所以订单、支付等业务要先确定能否承受这种损失。涉及多个附加库时，还要注意 WAL 只保证各库分别提交的原子性；跨库原子提交不在它的保证范围内，提高同步级别也是如此。

#### Android 9 的 Compatibility WAL 到 Android 17 的变化

Android 9 引入 Compatibility WAL 时，[官方历史文档](https://source.android.com/docs/core/perf/compatibility-wal)描述的是“WAL 日志模式 + 每库最多一个连接”。到 Android 17 源码里，这个连接数结论已经不再成立：

- `SQLiteCompatibilityWalFlags` 从 `Settings.Global.SQLITE_COMPATIBILITY_WAL_FLAGS` 读取 `legacy_compatibility_wal_enabled`；
- 只有应用没有显式指定日志/同步模式（`journal/sync mode`）时，旧兼容开关（`legacy compatibility flag`）才生效；
- 对可写的文件数据库，`SQLiteDatabaseConfiguration.resolveJournalMode()` 会把它解析成 WAL；只读库和内存库走各自的分支；
- `SQLiteConnectionPool` 看到解析结果为 WAL 后，使用 `SQLiteGlobal.getWALConnectionPoolSize()`，而 `android-17.0.0_r1` 的资源默认值是 4，厂商和调试属性仍可覆盖。

所以“Compatibility WAL 永远单连接”只适用于 Android 9 的历史说明。到 Android 17 设备上，连接数我们直接读当前连接池的诊断输出和生效配置，旧文档只当背景。这个全局兼容开关属于平台内部配置，应用可依赖的做法，是通过实际使用的数据库 API 明确选择日志模式。

[源码锚点：[`SQLiteCompatibilityWalFlags.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/database/sqlite/SQLiteCompatibilityWalFlags.java)、[`SQLiteDatabaseConfiguration.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/database/sqlite/SQLiteDatabaseConfiguration.java)、[`SQLiteConnectionPool.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/database/sqlite/SQLiteConnectionPool.java)]

#### WAL 的 AOSP 默认参数

先看 `android-17.0.0_r1` 中的默认值：

| 参数 | AOSP 默认值 | 含义 |
| --- | ---: | --- |
| `db_wal_sync_mode` | `NORMAL` | WAL 连接默认同步模式 |
| `db_wal_autocheckpoint` | 100 | 自动 checkpoint 阈值，单位是数据库页 |
| `db_connection_pool_size` | 4 | framework WAL 连接池资源默认值 |

系统属性、资源覆盖、应用配置和驱动都可能影响实际取值。100 页是触发自动 checkpoint 的阈值，不是内存预算或 `-wal` 的大小上限。估算这些页的数据量时，我们先查数据库的 `PRAGMA page_size`，别拿设备的内存页大小来乘。

[源码锚点：[`SQLiteGlobal.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/database/sqlite/SQLiteGlobal.java)、[`config.xml`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/res/values/config.xml)]

#### Checkpoint（检查点）、长读事务与生效值

checkpoint 负责把已提交的 WAL frame 写回主库，`PASSIVE` checkpoint 可以推进到活跃读事务允许的位置；持有较老 end mark 的长读事务会让它提前停下，而后续写入还在继续追加，`-wal` 文件于是可能持续增长。要止住这种增长，先得找到迟迟不结束的读事务或仍持有活动语句的连接；调小自动 checkpoint 阈值，这两类持有者都结束不了。

找的时候，Cursor 对象长期存在本身说明不了什么：framework 的 [SQLiteSession.executeForCursorWindow()](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/database/sqlite/SQLiteSession.java)在填窗后会走 `finally` 释放本次连接使用，是否仍持有事务还取决于外层事务和实际驱动。

```sql
PRAGMA journal_mode;
PRAGMA page_size;
PRAGMA wal_autocheckpoint;
PRAGMA main.wal_checkpoint(PASSIVE);
```

前三条语句读取配置。最后一条会尝试把 `main` 库的 WAL 写回主库，可能产生 I/O，别把它当成只读采样。返回值里，第一列 `0` 对应 `SQLITE_OK`，`1` 对应 `SQLITE_BUSY`。后两列分别是当前 WAL 的 frame 总数和截至这次检查点结束时已写回的总数，第三列也包括此前写回的部分。没有 WAL 时后两列可为 `-1`。

**`PASSIVE` 返回 `0`，仍可能有页没写回。** 它不等读写事务结束。后两列长期有差距，我们就把读事务的起止时间、写入批次和检查点时间放在一起看。如果另一个检查点正占着检查点锁，连 `PASSIVE` 也可能返回 `1`，这时不会调用 busy handler（锁冲突时决定是否继续等待的回调）。`FULL`、`RESTART` 和 `TRUNCATE` 还要取得写锁，也可能因等不到写者或读者结束而返回 `1`。详见 [PRAGMA 返回值](https://sqlite.org/pragma.html#pragma_wal_checkpoint)和[检查点锁与等待条件](https://sqlite.org/c3ref/wal_checkpoint_v2.html)。

#### Room 怎样选择日志模式

判断 Room 2.8.4 的日志模式，我们先要分清看的是哪个 `source set`（Kotlin Multiplatform 按目标平台区分的源码集合）。Android `actual` 实现有 `AUTOMATIC`、`TRUNCATE` 和 `WRITE_AHEAD_LOGGING` 三档，Builder 默认 `AUTOMATIC`：普通设备解析为 WAL，低内存设备解析为 `TRUNCATE`。common/KMP（Kotlin Multiplatform）声明只有后两项，Builder 默认 WAL。官网聚合 API 可能把不同 `source set` 的说明混在一起，所以 Android 项目核对 `RoomDatabase.android.kt`，KMP 或自定义驱动项目核对实际目标和依赖源码。

我们在同一个 Room Builder 里设置日志模式，并注册数据库结构升级所需的 Migration。查询和事务先用 Room 的默认执行器，等追踪结果表明默认调度不合适时再自定义。

```kotlin
val database = Room.databaseBuilder(
    context.applicationContext,
    AppDatabase::class.java,
    "app.db"
)
    .setJournalMode(RoomDatabase.JournalMode.AUTOMATIC)
    .addMigrations(MIGRATION_7_8, MIGRATION_8_9)
    .build()
```

这段代码并没有保证启用 WAL，低内存设备拿到的可能是 `TRUNCATE`。

Room 2.8.4 的查询和事务执行器派任务时都要避开 UI 线程。独立的查询执行器建议限制线程数；事务执行器如果还和其他任务共享，文档反而建议不设线程数上限，以免互相等线程造成死锁。Room 自己一次只从事务执行器用一个线程。只设置其中一个执行器时，另一个会复用它。若已用 `setQueryCoroutineContext()` 配置协程上下文，这两个执行器就只保留默认值。

`SQLiteDriver` 是 Room 访问 SQLite 的驱动接口。切换到这套接口不一定换了引擎：`AndroidSQLiteDriver` 仍走系统的 SQLite，`BundledSQLiteDriver` 则使用随应用打包的 SQLite。能否沿用 framework 连接池和 `CursorWindow` 的排查方法，要看[实际使用的驱动](#room-3-与-sqlitedriver-迁移边界)。

#### Session、连接池与等待对象

线程栈上出现 `waitForConnection()` 时，我们先弄清它在等什么。Android framework 的 `SQLiteDatabase` 为每个线程保存一个 `SQLiteSession`，Session 管理事务和连接的使用状态，需要连接时才向池申请。`waitForConnection()` 里也有直接拿到连接就返回的路径；只有线程在这个方法里排队、停在 `LockSupport.parkNanos()`，我们才有依据去查连接等待。这和争用保护连接池状态的 Java 对象锁是两回事。

WAL 下，不要求主连接的请求优先用非主连接，也可以借用主连接。写事务通常需要主连接，所以排在写事务前面的也可能是一次读取。平台池默认上限 4 指连接总数。

Room 2.8.4 的默认 SupportSQLite 兼容路径只转交连接请求，物理连接仍由 framework 管理。显式设置的驱动如果自带池，Room 也只转交请求。驱动不带池时，`RoomConnectionManager` 才自建池：文件库在 WAL 下最多 4 个读连接加 1 个写连接，`TRUNCATE` 下读写各 1 个；内存库只用一个连接。

这些数字属于特定路径的当前实现，随时可能变化。看到连接等待，我们排的顺序是：先查长事务、耗时过长的读取、未关闭资源、写入队列和首次打开，扩池放在最后再考虑。

<!-- gracker-diagram: a262-03-connection-pool-path -->
![Room 连接池先判断驱动是否自带池](../../assets/diagrams/ch24/a262-03-connection-pool-path.png)

图：先确认驱动、source set 和生效日志模式，再解释连接等待；长事务与慢查询优先于扩池。

[SQLite 的 WAL-reset 缺陷说明](https://sqlite.org/wal.html#the_wal_reset_bug)列出了一种罕见的损坏风险：不同线程或进程通过多个连接打开同一 WAL 库，同时尝试写入或执行 checkpoint。SQLite 3.51.3 及以后版本已修复，3.44.6 和 3.50.7 也有回移补丁。部署前要核对实际引擎和厂商补丁，Android API 级别或 Room 版本只能当参考。

落到应用侧，WAL 这一块按下面的清单检查：

- 在目标设备读取实际生效的日志/同步模式，Builder 选项只是意图，运行结果以设备为准。
- 如果使用 `ATTACH DATABASE`，重新评估 WAL——官方文档把 `ATTACH DATABASE` 列为启用 WAL 的例外条件。
- 大事务后观察 `-wal` 文件增长、读事务持续时间和 checkpoint 耗时；长读事务可能阻止 checkpoint 推进。
- 首次打开数据库避开主线程：首次打开可能触发模式校验、Migration、预置库复制或 checkpoint。
- 连接池等待先查长事务、慢查询和连接持有者，再考虑改变池大小。

[官方文档：[SQLite 性能建议](https://developer.android.com/topic/performance/sqlite-performance-best-practices)、[`RoomDatabase.JournalMode`](https://developer.android.com/reference/androidx/room/RoomDatabase.JournalMode)、[SQLite WAL](https://sqlite.org/wal.html)]

### Room 执行模型与常见性能问题

Room 提供编译期 SQL 校验、DAO 生成、迁移管理和异步 API 适配，这些便利都不会自动降低 SQL、连接等待和事务提交本身的成本。`allowMainThreadQueries()` 只关闭主线程保护，查询耗时原封不动；它可以用于受控测试，发布配置里则要避免出现。

看 Room 这一层，问题集中在四类位置：同步 DAO 被界面路径调用、首次打开落在启动主线程、事务范围过大，以及可观察查询在表失效后反复执行。

DAO 方法按执行模型分开设计：

| DAO 形态 | 执行位置 | 使用场景 | 风险 |
| --- | --- | --- | --- |
| 普通同步方法 | 调用线程 | 测试、极少量工具代码 | UI 线程调用会被 Room 拦截；关闭拦截后会卡 UI |
| `suspend` 方法 | Room 异步执行机制 | 单次读写、批量写入 | 事务范围过大会长期占用连接 |
| `Flow`（异步数据流） | 观察表失效后重新查询 | UI 订阅数据变化 | 表中任意行变化都可能触发重查 |
| `PagingSource`（分页数据源） | 分页列表 | 大列表、离线缓存 | 深 offset（跳过大量前置行）仍可能扫描许多行，游标分页需按查询设计 |

Room 2.8.4 另外提供显式连接入口：`useReaderConnection()` 与 `useWriterConnection()` 让调用方直接申请读连接或写连接；`suspend` DAO 通过 Room 的协程上下文申请连接，`Flow` 在开始收集后才查询。Android 兼容路径仍保留 `queryExecutor` / `transactionExecutor`，驱动路径和 common/KMP 路径要另行分析。排障时我们以项目实际 `source set`、驱动、生成代码和 `sources.jar`（依赖附带的源码包）为准。

下面的 DAO 演示列表查询与详情查询的分工：列表只取渲染所需的列（投影），正文等大字段留给详情查询；调用方还要限制 `limit` 的合法范围。

```kotlin
data class MessageRow(
    val id: Long,
    val conversationId: Long,
    val senderName: String,
    val preview: String,
    val sentAt: Long
)

@Dao
interface MessageDao {
    @Query(
        """
        SELECT id, conversation_id AS conversationId, sender_name AS senderName,
               preview, sent_at AS sentAt
        FROM messages
        WHERE conversation_id = :conversationId
        ORDER BY sent_at DESC, id DESC
        LIMIT :limit
        """
    )
    suspend fun latestRows(conversationId: Long, limit: Int): List<MessageRow>

    @Query("SELECT * FROM messages WHERE id = :id")
    suspend fun detail(id: Long): MessageEntity?

    @Query("DELETE FROM messages WHERE conversation_id = :conversationId")
    suspend fun deleteByConversation(conversationId: Long)

    @Insert
    suspend fun insertAll(rows: List<MessageEntity>)
}
```

在 framework SQLite 驱动下，这样少读列能直接降低 `CursorWindow` 填充、跨 JNI（Java Native Interface，Java 与原生代码的调用接口）复制和对象构造成本；换用其他 AndroidX SQLite 驱动后，保存查询结果的数据结构可能不同，但“少读行、少读列”始终成立。过滤、排序和聚合也尽量交给 SQL 完成。

可观察查询按“引用到的表”失效，与结果集里的具体行无关。表内任意相关写入都可能让查询重跑；`distinctUntilChanged()` 能减少相同结果向下游发射，已经发生的 SQL 查询省不掉。高频更新的表，要么拆小观察范围，要么减少无关写入。

<!-- gracker-diagram: a262-04-flow-invalidation -->
![Room Flow 失效与去重发生的位置](../../assets/diagrams/ch24/a262-04-flow-invalidation.png)

图：distinctUntilChanged 减少相同结果的下游发射，省不掉已经发生的 SQL 与对象构造。

事务范围画在不可分割的数据变更上：批量插入、删除和状态切换适合放进一个事务，网络请求、文件读取和复杂计算留在事务外。同一个 RoomDatabase 的 `withTransaction` 等写事务入口会串行调度；事务内等待外部工作，会让后续写事务持续排队，需要连接的查询也可能被拖住。至于 WAL 下的只读事务能并行到什么程度，仍由所用驱动和连接池决定，读写连接与作用域都看它们。

下面用 Room 2.8.4 未调用 `setDriver()` 的兼容路径演示整批替换。我们先在事务外完成网络读取、解码和校验，确认 `rows` 是这个会话的完整快照；只拿到一页消息时，整个会话的记录先留着。显式设置驱动后，写事务可用 `useWriterConnection` 取得连接，再调用 `immediateTransaction`。

```kotlin
class MessageRepository(
    private val database: AppDatabase,
    private val dao: MessageDao
) {
    suspend fun replaceConversationMessages(
        conversationId: Long,
        rows: List<MessageEntity>
    ) {
        database.withTransaction {
            dao.deleteByConversation(conversationId)
            dao.insertAll(rows)
        }
    }
}
```

事务保证删除与插入要么一起成功、要么一起回滚，还顺带减少了多次独立提交。代价是写连接在整个事务期间被占用，批次大小因此要用真实数据量和尾延迟（第 95/99 百分位耗时，即 95%/99% 的请求耗时不超过对应数值）验证。

要让生产环境里的 Room 问题可定位，我们还需要记录这些信息：

- Room 2.8.4 的兼容路径可以短期启用 `QueryCallback`，每次回调都有开销。它只给出 SQL 和可用的绑定参数，回调线程也未必是执行 SQL 的线程。采样时我们去掉 SQL 中的字面量，按语句散列值归类，不上传原始参数。调用 `setDriver()` 后再配置该回调，`build()` 会报错。两种路径都可以在 DAO 或仓库层计时，再对照 Perfetto 区分排队和执行。
- 记录首次打开和 Migration 耗时，把它们和冷启动、首屏、ContentProvider 初始化分开统计。
- 对高频 Flow 查询统计重查次数。某张表每秒多次更新时，观察者可能被重复触发。
- 记录连接池等待栈。在 Android 17 上查 framework 池时，用 `adb shell dumpsys dbinfo <package>` 对照 `Acquired connections` 和 `Connection waiters`，再从同一时段的线程栈找出占用连接的任务。`Max connections` 是上限，`Configuration` 显示 framework 的配置，不反映手动执行的 PRAGMA。

`adb shell dumpsys meminfo <package>` 的 `DATABASES` 区域里，单连接的 `cache size` 是当前缓存的预编译语句数，不是数据库页数。看 `POOL STATS` 的同名列时，要先查系统版本：

- Android 14 到 Android 16 QPR1：这一列是命中与未命中次数之和，要估算缓存里有多少条语句，得另找依据。
- 从 Android 16 QPR2 到 Android 17：这一列汇总的是**空闲连接**缓存的语句数。连接被借出时，它的缓存就不计入汇总。这个数变小了，先看有没有连接正在使用，别急着判定语句被淘汰了。

Android 13 及更早版本只有单连接统计，`cache` 一列按 `hits/misses/size` 显示。各版输出差异见[官方 SQLite 性能排查说明](https://developer.android.com/topic/performance/sqlite-performance-best-practices)。

#### CursorWindow 与窗口重填

framework 的 `SQLiteCursor` 不要求把全部结果装进内存，但第一次填窗还要统计总行数。窗口满了，原生代码仍可能继续逐行执行查询。所以首屏只显示几行，和 SQLite 实际处理了几行是两回事。目标行移出窗口后，`SQLiteCursor.onMove()` 经 `fillWindow()`、`SQLiteQuery.fillWindow()` 进入 `SQLiteSession.executeForCursorWindow()`。在 Perfetto 里，我们要分开看首次填窗和滚动时反复重填的耗时。窗口容量的系统资源默认值是 2048 KiB，厂商资源覆盖和显式构造都可能改变它。

窗口装得下多行，未必装得下任意大的单行。单行文本或 BLOB（二进制大对象）放不进窗口时，减少总行数没有帮助，该做的是缩小这一行的宽度、收紧投影列集合。窗口创建成功、滚动时却不断跨出窗口重填，则要减少结果宽度、改进分页，并在 trace 里统计 refill（窗口重新填充）次数——放大窗口放到最后再考虑。调用方还应及时关闭 Cursor，给允许取消的查询传入 `CancellationSignal`。

ContentProvider 跨进程返回 Cursor 时，Provider 侧的 `CursorToBulkCursorAdaptor` 按位置获取或重新填充窗口。处理非空窗口时，原生函数 `CursorWindow::writeToParcel()` 会检查窗口有没有 ashmem（anonymous shared memory，匿名共享内存）对应的 FD（file descriptor，文件描述符）。有这个 FD，就把它的副本写进 Parcel（Binder 传输的数据容器）；没有，就把窗口里已用的部分直接复制到 Parcel。`TransactionTooLargeException`、单行过宽和窗口反复填充是三类不同的问题，我们要分开归因；“2 MB Binder 限制”这个说法会把它们混成一类。

#### 从 ANR 还原数据库等待

拿到数据库 ANR，我们按线程停点依次缩小范围：

1. 主线程直接进入生成 DAO 或 `executeForCursorWindow()`：检查首次打开、SQL 计划、返回行数与投影列集合。
2. 线程停在 `waitForConnection()`：寻找持有读连接或写连接的线程、事务起止和未关闭资源。
3. 客户端停在 `ContentResolver.query()` 的 Binder 响应：转到 Provider 进程，追踪同一事务的 SQL、Migration 或连接等待。
4. 拿到 SQLite 引擎的[结果码](https://sqlite.org/rescode.html)时，`SQLITE_BUSY` 先查其他连接的事务和 checkpoint，另一个连接也可能在本进程。`SQLITE_LOCKED` 先查同一连接上还没结束的语句，例如查询还在读表时就要删表；启用共享缓存时，再查共享缓存的其他连接。
5. Cursor 移动时卡住：确认是否跨窗口触发重新填充，以及 Provider 端是否重新执行或继续步进 SQL。

给主线程配置 `StrictMode.ThreadPolicy.Builder` 时，调用 `detectDiskReads()` 和 `detectDiskWrites()` 可以检查直接的磁盘访问，却未必能发现主线程在等后台查询。只看 Perfetto 里的 Java 对象锁竞争，也看不到 SQLite 文件锁、WAL 共享内存锁或等连接时的线程挂起。所以下结论前，我们保留追踪时间戳、脱敏后的 SQL、查询计划、SQLite 与 Room 版本、日志模式、数据库页大小和数据规模，方便重现问题。

[官方文档：[异步 DAO 查询](https://developer.android.com/training/data-storage/room/async-queries)、[`RoomDatabase.Builder`](https://developer.android.com/reference/androidx/room/RoomDatabase.Builder)、[SQLite 性能排查工具](https://developer.android.com/topic/performance/sqlite-performance-best-practices)]

### 索引设计与查询优化

查询慢而 SQL 本身没有问题时，下一步看索引。索引跟着查询形状和数据分布走：查询形状指过滤、排序、分组用到哪些列、按什么顺序。查询同时按 `conversation_id` 等值过滤、按 `sent_at` 排序时，两个互不相关的单列索引通常只有一个能派上用场，过滤与排序难以同时完成。`EXPLAIN QUERY PLAN` 能显示 `SCAN`、`SEARCH`、`USING INDEX` 和 `USING COVERING INDEX` 等策略，输出格式则不属于稳定的应用接口。

下面的 Room 实体展示与前述查询配套的复合索引：等值过滤列放在索引前缀，排序列跟在后面；SQLite 支持反向扫描 B-tree（按键有序组织数据的树形索引），所以同一索引也能服务 `sent_at DESC`。

```kotlin
@Entity(
    tableName = "messages",
    indices = [
        Index(
            value = ["conversation_id", "sent_at"],
            name = "idx_messages_conversation_sent_at"
        ),
        Index(
            value = ["server_id"],
            unique = true,
            name = "idx_messages_server_id_unique"
        )
    ]
)
data class MessageEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    @ColumnInfo(name = "conversation_id") val conversationId: Long,
    @ColumnInfo(name = "server_id") val serverId: String,
    @ColumnInfo(name = "sender_name") val senderName: String,
    val preview: String,
    @ColumnInfo(name = "sent_at") val sentAt: Long,
    val body: String
)
```

`conversation_id, sent_at` 适合“某个会话内按时间取消息”的查询。`server_id` 的唯一索引让数据库执行唯一性约束。每个索引都会占用空间并增加插入、更新和删除成本，所以我们要用查询记录确认它确实被用到。

索引和查询优化的检查项汇总在下面这张表里：

| 检查项 | 做法 | 目标 |
| --- | --- | --- |
| 只读必要列 | 列表页使用 DTO（Data Transfer Object，数据传输对象）投影，详情页再读全文 | 降低 CursorWindow 与对象构造成本 |
| 只读必要行 | 加 `LIMIT`，分页查询不要一次取全量 | 控制单次查询时间和内存占用 |
| 把计算交给 SQL | 过滤、排序、计数、去重用 SQL 表达 | 避免把大量行搬到 Kotlin/Java 后再处理 |
| 复合索引匹配查询形状 | 结合等值、范围、排序和选择性决定列顺序 | 减少无关行访问和临时排序 |
| 批量写入进事务 | 多条插入、更新或删除合并提交 | 减少独立提交，但控制事务时长 |
| 清理无效索引 | 用生产环境中的 SQL 采样和 `EXPLAIN QUERY PLAN` 反查 | 降低写入维护成本 |

下面的 SQL 用于在接近真实分布的本地数据库上检查查询计划。预期能按 `conversation_id` 搜索复合索引，并利用索引顺序返回时间序结果。

```sql
EXPLAIN QUERY PLAN
SELECT id, conversation_id, sender_name, preview, sent_at
FROM messages
WHERE conversation_id = 42
ORDER BY sent_at DESC, id DESC
LIMIT 50;
```

输出里出现 `SCAN`，我们先结合被扫描的对象判断：小表扫描、覆盖索引扫描或统计信息变化都可能让扫描成为合理选择。同时检查扫描对象、临时 B-tree、返回行数和实际耗时；空库或均匀小样本代表不了线上的偏斜分布。

查询回归可以进 CI（Continuous Integration，持续集成）：为关键 DAO 准备有代表性的规模与分布，验证结果正确性、索引是否存在，并对明显的计划退化和耗时变化报警。完整的 `EXPLAIN QUERY PLAN` 文本不适合拿来断言——SQLite 明确表示不保证该输出格式跨版本稳定。

#### Paging 的 OFFSET 与基于排序键的分页

列表分页是另一个容易漏掉扫描成本的地方。Room 2.8.4 的 `LimitOffsetPagingSource` 包装 DAO 原查询并使用 `LIMIT ... OFFSET ...`。Paging 负责加载、刷新、预取和失效通知；读深页时，SQLite 仍要扫描并跳过前面的行，投影里的正文或 BLOB 也照样写入查询结果。

列表有稳定的复合排序键时，可以在 DAO 里显式提供基于排序键的查询——上一页末行的排序键就是下一页的取数起点，也就是 `keyset` 分页：

```sql
SELECT id, conversation_id, sent_at, preview
FROM messages
WHERE conversation_id = :conversationId
  AND (
      sent_at < :cursorSentAt
      OR (sent_at = :cursorSentAt AND id < :cursorId)
  )
ORDER BY sent_at DESC, id DESC
LIMIT :limit;
```

第一页和续页都要按 `sent_at DESC, id DESC` 排序，时间相同的消息靠 `id` 分出先后。上例的 `id` 是 `INTEGER PRIMARY KEY`，也是 rowid。普通表的二级索引末尾已有 rowid，反向扫描 `(conversation_id, sent_at)` 就有机会同时满足这两个降序条件。我们先用查询计划确认是否还要临时排序，再决定要不要另建索引。

续页不再指定深 OFFSET，但能否直接定位到上一页末尾，仍要看计划和实际扫描量。这种查询只认排序键，按页码直接跳转它做不到。刷新锚点（`refresh anchor`，刷新时重新加载的位置）、翻页期间插入新消息的处理规则，都要按业务语义确定。

#### `WITHOUT ROWID` 与 PRAGMA 的生效范围

普通表的 `INTEGER PRIMARY KEY` 已是 rowid 别名。`WITHOUT ROWID` 更适合较短的非整数或复合主键、查询频繁沿主键访问的表；它不支持 `AUTOINCREMENT`，大主键还会复制进二级索引。迁移前我们要用真实数据比较库大小与读写耗时，它当不了通用的省空间开关。

这些 PRAGMA 的生效范围各不相同，我们改之前先分清每一条属于哪一种：`journal_mode=WAL` 可以跨次打开保留，`page_size` 属于数据库文件；`synchronous`、`wal_autocheckpoint`、`busy_timeout` 和 `cache_size` 则要逐连接核对。在打开回调里只执行一次 `execSQL()`，改不到整个连接池。所以要让所有连接的配置一致，Android 11（API 30）起可以走 framework 的 [`SQLiteDatabase.execPerConnectionSQL()`](https://developer.android.com/reference/android/database/sqlite/SQLiteDatabase#execPerConnectionSQL(java.lang.String,%20java.lang.Object[]))，它把一条 SQL 应用到现有和今后创建的连接；API 29 没有这个接口。使用 AndroidX `SupportSQLiteDatabase` 时，我们先检查 `isExecPerConnectionSQLSupported`；其他驱动按各自支持的方式配置。

`busy_timeout` 会替换这条连接原有的 busy handler。它可能让一次快速失败变成 UI 或 Binder 线程上的长等待，也不保证每次冲突都会等到超时：[SQLite 判断等待可能造成死锁时，可以直接返回 `SQLITE_BUSY`](https://www.sqlite.org/c3ref/busy_handler.html)。它管不了 Room 等连接的时间。

[SQLite 文档：[`EXPLAIN QUERY PLAN`](https://sqlite.org/eqp.html)、[Query Planner](https://sqlite.org/queryplanner.html)、[`WITHOUT ROWID`](https://sqlite.org/withoutrowid.html)]

### 调度、多进程与加密数据库

写入串行这件事定下来之后，调度是应用自己的事。SQLite 在同一数据库上同一时间只允许一个写事务，这项约束不替应用安排业务写入的先后顺序和优先级。高频写入我们可以先放进一个有容量上限的队列；队列接近满载时，让生产者减速或拒绝新任务，这就是背压。若同一对象的旧状态可由较新状态覆盖，等待中的更新还可以合并。

事务只包住不可分割的数据变更，网络、结果不确定的回调或无关锁都等在事务外面。

读连接数同样要看目标设备：吞吐、P95/P99 延迟、I/O 和数据库页缓存一起决定上限；同时启动更多读连接，可能只是让多次大表扫描一起争用存储。

多个进程打开同一个文件时，要约定日志模式和兼容的数据库结构版本，并核对各连接的配置。SQLite 负责数据库级加锁，应用仍要安排跨进程写入的业务顺序。Room 2.8.4 的多实例失效通知默认关闭，访问同一文件的两端都要调用 `enableMultiInstanceInvalidation()`，内存库不适用。它只通知哪些表变了，不替应用协调事务。高频写入可以交给一个进程接收；迁移、备份、恢复和清库也要统一协调。

客户端线程停在 Binder 调用时，我们要同时采集实际访问数据库的 ContentProvider 所在进程，只看调用端调用栈会漏掉真正干活的一方。

SQLCipher 会在数据库打开、密钥派生和数据页读写路径上增加工作，代价取决于 SQLCipher 版本、加密页大小（`cipher_page_size`）、密钥派生函数（KDF，Key Derivation Function）参数、硬件、短期频繁访问的数据页、页缓存与索引，套用固定百分比得不出结论。我们的对比实验至少覆盖冷打开、热查询、批量事务、WAL 检查点、数据库迁移和低端设备，持久性配置保持相同。Android Keystore 可以保护或封装密钥材料；数据库页面是否透明加密，仍由 SQLCipher 这类数据库实现负责。

### 数据库迁移与版本管理

Room 第一次打开数据库时会校验结构，并按版本之间的升级路径执行自动或手写 `Migration`。自动迁移适合 Room 能明确推导的简单改动；重命名、删除、拆表、合表和数据转换通常要 `AutoMigrationSpec`（为自动迁移补充重命名、删除等信息的规范类）或手写 `Migration`。导出的数据库结构 JSON 一举两得：既用于生成自动迁移，也让 `MigrationTestHelper` 能创建历史版本数据库。

迁移设计分三层：

- 数据库结构改动：新增表、列、索引或视图，SQL 必须与导出的目标结构一致。
- 数据转换：能在短事务内完成的小规模转换随 `Migration` 执行；大表转换让新旧结构先共存一段时间，再由后台任务分批把旧数据补写到新结构。这类后台回填必须能在中断后继续；未完成的新结构，也要继续对只理解旧结构的代码隐藏。
- 发布策略：只有明确可重建的数据才允许破坏性重建，用户资产库必须提供完整迁移路径。

遇到大表转换，我们可以跨两个应用版本完成。版本 N——这里指任意一个起始版本——先增加可空的新列或新表，新代码同时兼容新旧数据表示，写入时维护两份表示。后台任务按稳定主键分批回填，记录最近处理完的主键等进度位置，进程被终止后从已确认的位置继续。

回填期间的读取必须能识别“新表示尚未生成”，空值不该被当成业务结果。等监控确认所有受支持版本的回填完成，后续版本再增加非空约束、停止写旧表示并删除旧列或旧表。若仍需支持从更早版本直接升级，迁移路径和读取逻辑也要覆盖这种情况。

把前面的 `MessageEntity` 当作第 8 版。第 9 版在实体里加上 `@ColumnInfo(name = "sync_state", defaultValue = "0") val syncState: Int = 0`，并在 `indices` 里增加 `Index(value = ["sync_state", "sent_at"], name = "idx_messages_sync_state_sent_at")`。列的 `defaultValue` 和索引声明要与下面的迁移 SQL 一致，这样新建库和升级后的库才有相同的结构。Kotlin 的 `= 0` 只在构造对象时生效，列的默认值与它是两回事。用 `@Insert` 插入完整实体时，写入的是对象的字段值。

下面的 8→9 迁移沿用 Room 2.8.4 的 SupportSQLite 兼容路径。若配置了 `setDriver()`，要改写 `migrate(connection: SQLiteConnection)`，Room 不会调用下面这个重载。Room 3.0.1 对应的方法则是 `suspend fun migrate(connection: SQLiteConnection)`。

```kotlin
val MIGRATION_8_9 = object : Migration(8, 9) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL(
            "ALTER TABLE messages " +
                "ADD COLUMN sync_state INTEGER NOT NULL DEFAULT 0"
        )
        db.execSQL(
            """
            CREATE INDEX IF NOT EXISTS idx_messages_sync_state_sent_at
            ON messages(sync_state, sent_at)
            """.trimIndent()
        )
    }
}
```

创建索引和重建表都可能扫描或重写大量数据。把首次打开交给工作线程，省掉的只是主线程直接执行迁移这一段；I/O 还在，与冷启动争用 CPU 和存储的可能也还在。应用要明确数据库何时可用；大迁移若超出可接受的启动时间，我们就走兼容新旧字段的分阶段版本加可恢复回填。

下面的设备端测试用 Room 2.8.4 的 `room-testing`。把导出的第 8、9 版结构 JSON 放进 `androidTest` 可读取的 assets，保留数据库类的全限定名目录。`createDatabase()` 会先尝试删除同名旧库，务必使用独立的测试库名。`runMigrationsAndValidate()` 负责校验结构；旧消息的正文和新增列的值，要另外查出来断言。

```kotlin
@RunWith(AndroidJUnit4::class)
class AppDatabaseMigrationTest {
    @get:Rule
    val helper = MigrationTestHelper(
        InstrumentationRegistry.getInstrumentation(),
        AppDatabase::class.java
    )

    @Test
    fun migrate8To9() {
        helper.createDatabase("migration-test", 8).use { db ->
            db.execSQL(
                """
                INSERT INTO messages(
                    id, conversation_id, server_id, sender_name, preview, sent_at, body
                ) VALUES(1, 42, 's-1', 'alice', 'hello', 1000, 'hello body')
                """.trimIndent()
            )
        }

        helper.runMigrationsAndValidate(
            "migration-test",
            9,
            true,
            MIGRATION_8_9
        ).use { db ->
            db.query("SELECT body, sync_state FROM messages WHERE id = 1").use { cursor ->
                assertTrue(cursor.moveToFirst())
                assertEquals("hello body", cursor.getString(0))
                assertEquals(0, cursor.getInt(1))
            }
        }
    }
}
```

Room 2.8.4 已弃用传目录字符串的 `MigrationTestHelper` 构造器，它只能测手写迁移。上例传数据库类，配套方法返回 `SupportSQLiteDatabase`。如果应用使用 `SQLiteDriver`，测试也应传入文件、驱动和数据库类，改用返回 `SQLiteConnection` 的重载。两组方法分开用，详见 [Room 2.8.4 测试源码](https://dl.google.com/dl/android/maven2/androidx/room/room-testing-android/2.8.4/room-testing-android-2.8.4-sources.jar)中的 `MigrationTestHelper.android.kt`。

8→9 只覆盖一条相邻迁移。默认情况下，缺少路径会在打开阶段抛出异常，所以发布前我们要从所有受支持的历史版本打开当前数据库，逐条验证升级路径和关键业务数据。

Room 2.8.4 的无参 `fallbackToDestructiveMigration()` 已弃用，应使用显式指定 `dropAllTables` 的重载。缺少迁移路径时，`dropAllTables = false` 只删除 Room 管理的表，可能遗留已不受当前实体管理的旧表；`dropAllTables = true` 还会删除非 Room 管理的表。这个选项只适合经过产品确认可以丢弃并重建的数据，用户草稿、离线内容、支付状态和消息记录应保留完整迁移路径。缓存库我们也要逐表确认可重建范围，并记录触发版本和重建成本（[Room 2.8.4 源码包中的 `RoomDatabase.android.kt`](https://dl.google.com/dl/android/maven2/androidx/room/room-runtime-android/2.8.4/room-runtime-android-2.8.4-sources.jar)）。

迁移发版前的检查：

- `exportSchema = true`，数据库结构 JSON 提交到版本库。
- 所有历史版本到当前版本的迁移路径可测试。
- 大表转换有兼容阶段、进度记录和中断恢复方案。
- `Migration` 耗时按起始版本、设备和库大小观察。
- 破坏性重建只用于可恢复数据，并记录触发情况。

[官方文档：[迁移 Room 数据库](https://developer.android.com/training/data-storage/room/migrating-db-versions)、[`MigrationTestHelper`](https://developer.android.com/reference/androidx/room/testing/MigrationTestHelper)]

### Room 3 与 SQLiteDriver 迁移边界

从 Room 2 迁到 Room 3，`@Database`、`@Entity`、`@Dao` 与 `@Query` 的基本模型还在。要改的是 Maven 坐标（依赖的 `group:artifact` 标识）、运行期 SQLite 接口、代码生成和异步调用。下面用 Room 3.0.1 与 AndroidX SQLite 2.7.0 解释实现，选发布版本时还要看后续补丁：

- 使用 `AndroidSQLiteDriver` 时，带 `@Transaction` 的挂起式 DAO 包装方法切换协程上下文，可能发生死锁。[Room 3.0.2](https://developer.android.com/jetpack/androidx/releases/room3#3.0.2) 修复了这个问题，[3.0.3](https://developer.android.com/jetpack/androidx/releases/room3#3.0.3) 又修复了 `@Transaction` 包装方法可能抛出 `IllegalMonitorStateException` 的回归。
- 在 Web 和挂起式驱动上，事务中途取消协程可能导致数据库和连接变得不可用。Room 3.0.3 和 [SQLite 2.7.1](https://developer.android.com/jetpack/androidx/releases/sqlite#2.7.1) 的发布说明都列出了这项修复。

Room 2.x 的常见用法与 Room 3.0.1 的差异，连同迁移时要检查的点，列在下表：

| 维度 | Room 2.x 常见用法 | Room 3.0.1 | 迁移检查 |
| --- | --- | --- | --- |
| 包名与坐标 | `androidx.room:*` | `androidx.room3:room3-*` | 更新依赖、导入、反射类名与混淆规则 |
| SQLite 接口 | `SupportSQLiteDatabase`、`Cursor` | `SQLiteDriver`、`SQLiteConnection`、`SQLiteStatement` | 替换直接查询、回调与迁移签名 |
| 代码生成 | KAPT（Kotlin 注解处理）、Java AP（Java 注解处理）或 KSP（Kotlin 符号处理） | 只支持 KSP，生成 Kotlin | 数据模块启用 Kotlin 与 KSP，检查增量编译 |
| DAO 调用 | 同步、Executor、协程并存 | 数据库操作使用协程或响应式接口 | DAO 改为 `suspend`、`Flow` 等类型 |
| 失效通知 | `InvalidationTracker.Observer` | `InvalidationTracker.createFlow()` | 改写观察者注册与注销 |
| 多平台 | 以 Android 为主 | Android、Apple、JVM、JS、WasmJS | 每个平台分别选择驱动与建立基线 |

Room 3 只生成 Kotlin，KSP（Kotlin Symbol Processing，Kotlin 符号处理）仍能处理 Java 编写的数据库、DAO 和实体，Java 调用方也可调用生成代码；包含这些声明的模块仍要启用 Kotlin 编译器与 KSP。`androidx.room` 与 `androidx.room3` 可以同时出现在依赖图中，主要用途是避免 WorkManager 等库间接引入旧 Room 后造成类冲突；至于两个 Room 实例并发打开同一个数据库文件，这层保证它给不了。

#### 固定依赖、驱动与数据库结构输出

下面是 Android 库模块的 Gradle Kotlin DSL 片段，假定插件版本已在项目中配置。Room 3.0.1 的 Gradle 插件要求 Android Gradle Plugin（AGP）至少为 8.10.0。示例使用独立的 Kotlin Android 插件；AGP 9.0 起默认[内置 Kotlin](https://developer.android.com/build/migrate-to-built-in-kotlin)，启用内置支持时要删掉 `id("org.jetbrains.kotlin.android")` 这一行。这里选择平台 `AndroidSQLiteDriver`；要用 `BundledSQLiteDriver`，把 `sqlite-framework` 换成 `androidx.sqlite:sqlite-bundled:2.7.0`，同时调整建库代码。

```kotlin
plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
    id("androidx.room3")
}

val roomVersion = "3.0.1"
val sqliteVersion = "2.7.0"

dependencies {
    implementation("androidx.room3:room3-runtime:$roomVersion")
    ksp("androidx.room3:room3-compiler:$roomVersion")
    implementation("androidx.sqlite:sqlite-framework:$sqliteVersion")
}

room3 {
    schemaDirectory("$projectDir/schemas")
}
```

Room Gradle Plugin 要求配置 `schemaDirectory`。带构建变体（build type、product flavor 等组合出的构建版本）的项目会在对应目录生成数据库结构 JSON；这些文件是自动迁移与迁移测试的输入，必须提交仓库，并由 CI 检查有没有未提交的结构变化。构建性能分开测：完整构建、DAO/Entity 增量构建、普通 Kotlin 增量构建和远端构建缓存命中。比较这些数字时，Gradle、JDK、Kotlin、KSP 与缓存条件要保持相同。

Android 上的两种驱动各有实现，性能结论我们先分别验证，再谈通用：

| 项目 | `AndroidSQLiteDriver` | `BundledSQLiteDriver` |
| --- | --- | --- |
| SQLite 引擎 | Android 系统提供 | AndroidX 随应用携带一份原生 SQLite 库 |
| 版本一致性 | 随系统变化 | 各受支持平台更一致 |
| 连接池 | 驱动内部已有连接池 | 驱动本身没有连接池，Room 配置连接池 |
| 线程边界 | 平台连接池处理并发 | 默认打开的单个连接不能并发使用；直接用驱动打开单连接时可显式选 `SQLITE_OPEN_FULLMUTEX` |
| 工程代价 | 不增加一份 SQLite 原生库 | 增加安装包体积、动态库装载和不同 CPU 架构的兼容成本 |

Room 3.0.1 在 Android 上默认使用 `AndroidSQLiteDriver`。它的 `hasConnectionPool` 为 `true`，Room 的 `setSingleConnectionPool()` 与 `setMultipleConnectionPool(...)` 对它不生效。`BundledSQLiteDriver` 的 `hasConnectionPool` 为 `false`。这时 Room 3.0.1 默认给文件库的 `TRUNCATE` 模式配单连接，给 WAL 模式配读写连接池，内存库仍用单连接。增加连接不改变 SQLite 的单写者约束，配置不当还可能遇到 `SQLITE_BUSY`。比较两种驱动时，数据库、日志模式、设备和构建类型要相同，安装包体积和初始化耗时也要算进去。

```kotlin
fun buildAppDatabase(context: Context): AppDatabase =
    Room.databaseBuilder(
        context.applicationContext,
        AppDatabase::class.java,
        "app.db"
    )
        .setDriver(AndroidSQLiteDriver())
        .build()
```

Room 3 不再接受 Room 2 的 `Executor` 配置。若配置 `setQueryCoroutineContext(...)`，上下文必须包含决定协程在哪些线程执行的 `CoroutineDispatcher`。慢查询、长事务或连接长期占用，靠增加调度器线程数修不好。

#### 直接查询与兼容包装层

Room 3 中，`RoomDatabase.useReaderConnection()` / `useWriterConnection()` 交给调用方的是受池管理的连接。我们直接查询时在作用域内调用 `usePrepared()`；`connection` 或 `statement` 不保存到成员变量，占用连接期间也不执行网络、JSON 解析或大段业务计算。

```kotlin
suspend fun findUserName(
    db: AppDatabase,
    userId: Long,
): String? = db.useReaderConnection { connection ->
    connection.usePrepared(
        "SELECT name FROM users WHERE id = ?"
    ) { statement ->
        statement.bindLong(1, userId)
        if (statement.step()) statement.getText(0) else null
    }
}
```

参数绑定避免把外部值直接拼进 SQL，也让同一种查询保持稳定的 SQL 文本，便于复用预编译语句。索引和事务范围仍要单独检查。跨库操作还要明确调用顺序，单库事务保证不了多个数据库同时提交或同时回滚。

只统计调用方捕获的 `SQLiteException`，可能漏掉连接等待。Room 3.0.1 的 `useReaderConnection()` 和 `useWriterConnection()` 文档写的是等待超时会抛异常，但[同版源码](https://dl.google.com/dl/android/maven2/androidx/room3/room3-runtime-android/3.0.1/room3-runtime-android-3.0.1-sources.jar)里，Room 自建池的 `ConnectionPoolImpl` 默认在超时后打印异常栈，`acquireWithTimeout()` 随后继续尝试。

我们可以在申请连接、进入回调、退出回调时分别记下时间。进入回调前的耗时还包括协程调度和可能的首次打开，排队时间只占其中一部分。驱动自带池时，Room 只转交请求，等物理连接的时间还可能落在回调内执行语句的那一段。

Room 3 移除了 Room 接口中的 `SupportSQLiteDatabase`、`SupportSQLiteOpenHelper` 和 Android `Cursor`。`androidx.room3:room3-sqlite-wrapper:3.0.1` 可在迁移期通过 `getSupportWrapper()` 提供临时兼容层，适配调试面板、一次性导出或尚未改造的第三方库。`Migration`、`Callback`、高频查询和批量写入应迁移到 `SQLiteConnection`、DAO 或受连接池管理的 API；这个兼容层我们只放在迁移期，别进新的全局工具类，免得新代码继续依赖旧接口。

#### 数据库结构、跨平台与回退验收

每个仍受支持的历史数据库结构都要经过 `MigrationTestHelper`。测试除确认目标结构完全一致外，还应覆盖非空列、默认值、索引、外键、触发器、FTS5 全文检索表、`WITHOUT ROWID` 表、复合关系键、大数据集重建与迁移中断。Room 2 与 Room 3 包名可以共存，迁移同一个数据库文件时只能有一个打开者。

应用版本回退比改回 Maven 依赖版本更困难。新应用把设备上的数据库结构从 N 升到 N+1 后，旧应用必须能识别 N+1，或提供验证过的降级迁移；远程开关撤销不了已经写入数据库的结构变化。`fallbackToDestructiveMigrationOnDowngrade(dropAllTables = true)` 只适用于整个库都允许丢弃并重建的场景。Room 3.0.1 的 `dropAllTables` 默认就是 `true`，会连同非 Room 管理的表一起删除，Room 2.8.4 无参方法那套删表范围的假设，到这里要放下（[Room 3.0.1 源码包中的 `RoomDatabase.kt`](https://dl.google.com/dl/android/maven2/androidx/room3/room3-runtime-android/3.0.1/room3-runtime-android-3.0.1-sources.jar)）。分阶段发布前，我们还要执行“旧版本写入 → 新版本迁移并读写 → 旧版本重新打开”的完整测试。

<!-- gracker-diagram: a262-07-staged-migration -->
![大表迁移与应用回退分开验证](../../assets/diagrams/ch24/a262-07-staged-migration.png)

图：数据库结构升级后，应用回退必须能再次打开新结构，或拥有验证过的降级路径；删回依赖版本解决不了这个问题。

Room 3 支持 JavaScript 和 WasmJS（面向 JavaScript 环境的 Kotlin/Wasm 目标）。SQLite 2.7.0 的 `WebWorkerSQLiteDriver` 可把数据库操作交给 Web Worker，并把文件保存到 OPFS（浏览器为站点提供的私有文件系统）。库不附带默认 Worker，项目要自行提供符合消息协议的脚本。只面向非 Web 平台的共享代码可以沿用同步驱动接口；一旦包含 Web 目标，就要使用异步接口，可用 `androidx.sqlite:sqlite-async:2.7.0` 的挂起扩展函数。Android、Web、Apple 与桌面 JVM 的驱动、文件系统和线程模型不同，性能基线要分别建立。

迁移性能我们分段观察：应用启动、数据库首次打开、每段 `Migration`、首个关键 DAO、稳定期查询和连接等待。为这些阶段添加自定义 trace 区段（可在 Perfetto 时间轴上定位的事件区间），再用固定数据集的 Macrobenchmark（宏基准测试）、Perfetto、查询计划和数据库测试交叉验证。

我们记录表行数、索引、数据库/WAL 大小、驱动、日志模式、Room 版本、设备、构建类型、R8 代码优化状态与 Baseline Profile（预先指定热点代码的编译配置）；平均值替代不了 P95/P99 延迟和迁移失败率。

迁移时我们依次检查：

- 分别锁定 Room 和 AndroidX SQLite 版本，核对事务、驱动和取消操作相关的补丁。
- 启用 Kotlin/KSP 和数据库结构输出。
- 选择并验证一种驱动。
- 改造同步 DAO、回调以及直接使用 SupportSQLite 接口的代码。
- 从每个受支持版本执行升级与应用版本回退测试。
- 分阶段发布期间观察迁移失败、`SQLiteException`、ANR、数据库损坏与关键操作耗时。

### SQLite、Realm 与 ObjectBox 选型

SQLite/Room 仍是 Android 本地结构化数据的常用选择：SQL 语义稳定、迁移路径明确，也能结合 SQLite shell（命令行客户端）、数据库检查器、Perfetto 追踪和 ANR 栈排查。表结构、索引、迁移和查询性能，仍然要团队自己负责。

Realm 与 ObjectBox 换了一套对象存储和查询接口，随之而来的是专有文件格式、原生库、迁移工具和版本兼容责任。本项目没有针对它们当前版本的同机、同数据、同查询基准，所以我们给不出性能排名。

MongoDB 已在 2025 年 9 月 30 日终止 Atlas Device SDKs 和 Device Sync；本地 Realm 数据库继续以开源项目存在。Realm Kotlin 仓库建议不需要同步功能的项目使用 3.0.0 及以上版本或 `community` 分支。新项目要确认依赖包、维护分支、Kotlin/Gradle 兼容范围和升级负责人；原先依赖 Device Sync 的项目还得移除同步功能或改用其他方案。

选型前，我们按核查维度对 SQLite/Room、Realm 系列和 ObjectBox 逐项过一遍：

| 核查维度 | SQLite/Room | Realm 系列 | ObjectBox |
| --- | --- | --- | --- |
| 存储与查询 | 验证 SQL、事务、关系与全文检索需求 | 验证对象关系、查询限制和线程语义 | 验证对象关系、查询限制和事务语义 |
| 生命周期 | 锁定 Room、驱动和 SQLite 版本 | 明确本地数据库分支；排除已终止的 Device Sync | 核对当前依赖包、许可证与支持周期 |
| Android 17 兼容 | 测试所用 Room/驱动，不只看 API 级别 | 测试 Kotlin/Gradle、ABI（应用二进制接口，对应不同 CPU 架构）和原生库 | 测试插件、ABI 和原生库 |
| 16 KiB 页设备 | 检查所有自带 SQLite 原生库 | 验证 Realm Core（Realm 的原生存储引擎）依赖包 | 验证 ObjectBox 原生依赖包 |
| 升级与恢复 | 覆盖历史迁移、备份和损坏恢复 | 演练文件迁移、回滚和导出 | 演练模型 UID（模型属性的稳定标识）、文件迁移和回滚 |
| 性能验证 | 用目标查询和数据分布建立基线 | 使用相同数据、事务边界与持久性配置 | 使用相同数据、事务边界与持久性配置 |

选型依据数据关系、查询复杂度、持久性要求和团队维护周期。涉及订单、支付状态、用户草稿或消息记录时，先验证迁移、回滚、损坏恢复和监控手段，再比较接口代码量。任何带原生库的方案，我们还要针对目标 CPU 架构和 16 KiB 内存页设备，执行安装、打开、读写、升级与恢复测试。

[生命周期资料：[Atlas Device SDKs 弃用说明](https://www.mongodb.com/docs/atlas/device-sdks/deprecation/)、[Realm Kotlin 仓库说明](https://github.com/realm/realm-kotlin)]

### 数据库小结

WAL 给的是读写并发，写入始终串行；Compatibility WAL、连接池和 checkpoint 参数，我们按源码与设备生效值解释。Room 要分清 AndroidX 版本与平台版本：用异步 DAO、控制事务范围、观察查询失效与连接等待。索引对应查询和数据分布，`EXPLAIN QUERY PLAN` 里的一个词说明不了对错。数据库升级要覆盖所有受支持的升级路径；大表转换让新旧结构分阶段共存、支持中断后继续，用户数据的迁移、回滚和恢复能力同时验证。

## 编码格式、对象分配与兼容性

数据库访问确定行和列之后，序列化接手，把数据转换成内存或网络格式；我们选择格式时，同时比较体积、CPU、分配和 schema 演进。JSON、Protocol Buffers、FlatBuffers 等库独立于 Android 平台发布，行为以项目锁定的依赖版本为准；涉及 Binder 驱动时，内核基线为 `android17-6.18-2026-06_r6`。

### 序列化成本出现在哪里

序列化把内存中的对象编码成可传输或保存的数据，反序列化把它们还原成运行时对象。两步都消耗 CPU、产生临时对象，还会波及安装包体积、代码优化规则和协议升级方式。

问题通常这样浮现：冷启动解析配置时，Perfetto（Android 系统追踪工具）里出现较长区段。网络响应后频繁分配对象并触发 GC（Garbage Collection，垃圾回收）。Binder 调用两侧花时间编解码；或者字段只在经过 R8 缩减、优化与混淆的发布包中丢失。

选型时我们先确定数据怎么流动：

- 进程内函数调用直接传对象，序列化用不上。
- 网络与持久化需要可演进、跨版本的格式，例如 JSON 或 Protocol Buffers。
- Android 组件参数、瞬时状态和跨进程调用使用 `Parcelable`、`Bundle` 或 AIDL（Android Interface Definition Language，Android 接口定义语言）支持的类型。
- 大型二进制内容通过文件描述符、Content URI（由 ContentProvider 授权访问的数据地址）或分页接口传递，一个 Binder 事务装不下它。

Binder 机制见 [1.9 Android IPC 全景与 Binder 性能](../../part1-fundamentals/ch01-architecture/09-ipc-binder-performance.md)，启动观测见 [21.1 App 启动路径、监控与度量](../ch21-startup/01-app-startup-path-monitoring.md)，网络协议设计见 [24.5 移动网络架构、连接与容灾](05-mobile-network-connection-resilience.md)。

### JSON（Gson / Moshi / kotlinx.serialization）性能对比

JSON 便于抓包、日志检查和跨语言协作，解析端要做的事却一件不少：扫描括号、字段名、数字等词法单元，解码字符串、匹配字段并构造对象。若先建立 `JsonElement` 等表示完整 JSON 层级的树，再转换成业务对象，还要多分配一批节点对象。小响应的解析时间可能低于网络等待；大列表、配置恢复和启动预读，需要单独测量。

#### 三个库的当前边界

截至 2026-11-05，Gson 仍处于维护模式：项目会继续修复已有问题，大型功能基本不再增加。其项目说明写得很直白：Gson 以 Java 为主要目标，不支持 Kotlin 非空类型和默认参数等语言语义；它还会在运行时反射任意模型字段，这种开放式反射难以与 Android 发布包的缩减、优化和混淆配合。因此官方不再推荐用 Gson 处理 Android JSON。

存量项目不必因这段说明立即重写，但我们要把允许反射的模型圈出来，用 `@SerializedName` 为字段声明稳定名称，并用经过 R8 处理的发布 APK 或 AAB 验证字段名、构造方式和泛型适配器。新 Kotlin 数据模型，宜先评估代码生成方案。

[Gson 项目说明](https://github.com/google/gson)

Moshi 同时支持 Java 和 Kotlin。Kotlin 类可以用反射适配器，也可以配置 KSP 和 `@JsonClass(generateAdapter = true)`，在编译期生成适配器。走代码生成，Kotlin 类型和属性得是 `internal` 或 `public`；走反射，R8 还需要相应的保留规则。子类和父类分属 Java 和 Kotlin 时，两种方式都不支持这种继承关系，需要自定义适配器。少用反射不保证所有数据都解析得更快；迁移 Gson 时，我们还得逐项验证空值、默认值、枚举、时间格式和自定义适配器。

[Moshi 项目说明](https://github.com/square/moshi)

`kotlinx.serialization` 通过 Kotlin 编译器插件为 `@Serializable` 类型生成序列化器，适合受控的 Kotlin 与 Kotlin Multiplatform 数据模型。截至 2026-08-15，官方格式列表中仍只有 JSON API 稳定；CBOR（二进制对象表示）、Protocol Buffers、HOCON（面向人工编辑的配置格式）和 Properties（键值配置）都是实验 API，调用接口可能继续变化。`kotlinx-serialization-protobuf` 也不同于由 `protoc`（Protocol Buffers 编译器）生成的 Java/Kotlin API，跨端协议采用它之前，二进制格式和升级规则要单独验证。

[Kotlin 序列化格式状态](https://kotlinlang.org/docs/serialization.html)

#### 先验证语义，再比较速度

同一份 JSON 在不同库中未必得到相同对象。跑基准前，我们先把这几条规则固定：

| 规则 | 需要验证的内容 |
| --- | --- |
| 未知字段 | 忽略、报警还是拒绝 |
| 缺失与 `null` | 是否使用默认值，非空字段如何失败 |
| 数字 | 整数范围、浮点特殊值、字符串数字是否接受 |
| 枚举 | 未知枚举值的处理 |
| 多态 | 类型判别字段、未知子类型与安全范围 |
| 字段名 | `@SerializedName`、`@Json`、`@SerialName` 是否完全对应 |
| 发布包 | R8 后生成代码、反射规则和自定义适配器是否仍可用 |

这些行为一致了，速度结果才是在比较实现成本；一个库忽略未知字段、另一个库直接失败，耗时差异里就混进了语义差异。

<!-- gracker-diagram: a262-09-json-cost-pipeline -->
![JSON 解码的工作与可选树结构](../../assets/diagrams/ch24/a262-09-json-cost-pipeline.png)

图：缺失字段、null、默认值、数字和枚举等行为先一致；否则耗时差异里会混入协议语义差异。

应用场景按下面的顺序筛选：

| 场景 | 候选方案 | 工程判断 |
| --- | --- | --- |
| 新 Kotlin 模块，模型可加注解 | kotlinx.serialization JSON 或 Moshi KSP | 对比协议语义、构建插件、包体积与目标路径数据 |
| Java/Kotlin 混合 | Moshi 为 Kotlin 模型生成代码，Java 模型另选适配器；或保留经过约束的 Gson | 检查跨语言继承关系和迁移回归成本 |
| 存量 Gson | 保留并补发布包测试，按路径迁移 | 不把一次性全量替换当作性能优化 |
| 大响应，只读取少量字段 | 流式读取或拆分接口 | 避免构造完整 JSON 树和全部传输对象 |
| 客户端与服务端共同维护协议 | Protocol Buffers | 评估字段演进、运行库、压缩后大小和调试工具 |

这张表只用于缩小候选范围。具体项目仍要用相同数据、相同发布配置和相同设备验证结果。

#### 用可复现的基准测试比较

下面的设备端 Microbenchmark 只比较“同一字符串解码成同一对象”的稳态成本——稳态指代码完成预热后重复执行时的表现。两个数据类同时启用 kotlinx.serialization 和 Moshi 代码生成。固定输入样本（`test fixture`，即测试样本）的结果校验放在计时循环之外，`BlackHole.consume()` 把结果标记为已被使用，编译器和 R8 也就失去了“结果无人使用”这条删除被测代码的理由。

```kotlin
@Serializable
@JsonClass(generateAdapter = true)
data class BenchmarkFeed(
    val items: List<BenchmarkItem> = emptyList()
)

@Serializable
@JsonClass(generateAdapter = true)
data class BenchmarkItem(
    val id: Long,
    val title: String,
    val tags: List<String> = emptyList()
)

@RunWith(AndroidJUnit4::class)
class FeedJsonBenchmark {
    @get:Rule
    val benchmarkRule = BenchmarkRule()

    private val fixture = InstrumentationRegistry.getInstrumentation()
        .context.assets.open("feed_payload.json")
        .bufferedReader()
        .use { it.readText() }

    private val kotlinxJson = Json {
        ignoreUnknownKeys = true
    }

    private val moshi = Moshi.Builder().build()
    private val moshiAdapter = moshi.adapter(BenchmarkFeed::class.java)

    @Before
    fun verifyFixture() {
        val kotlinxResult = kotlinxJson.decodeFromString<BenchmarkFeed>(fixture)
        val moshiResult = checkNotNull(moshiAdapter.fromJson(fixture))
        assertEquals(kotlinxResult, moshiResult)
    }

    @Test
    fun decodeWithKotlinxSerialization() = benchmarkRule.measureRepeated {
        val result = kotlinxJson.decodeFromString<BenchmarkFeed>(fixture)
        BlackHole.consume(result)
    }

    @Test
    fun decodeWithMoshiCodegen() = benchmarkRule.measureRepeated {
        val result = checkNotNull(moshiAdapter.fromJson(fixture))
        BlackHole.consume(result)
    }
}
```

这段测试没有测首次类加载、读取文件、网络等待或对象到业务模型的转换，也没有比较编码。它适合隔离解码函数；启动或接口从输入到结果的完整耗时，要靠另外的用例。我们还要分别建立编码用例、小型与大型测试样本、正常与缺字段样本；库配置与发布代码保持一致。

Jetpack Microbenchmark 会预热代码，记录执行时间和对象分配次数，并把明细写入 JSON 报告。使用 Benchmark 1.3.0-beta01 以上和 Android Gradle Plugin 8.4.0 以上版本时，`androidx.benchmark` 插件默认对基准测试 APK 做 AOT（Ahead-of-Time，运行前）完整编译；这与 R8 缩减与混淆是两回事。要验证 R8 处理后的差异，库模块用 AGP 8.3 以上并单独启用测试最小化。

别拿可调试包或模拟器上的结果决定生产环境选型。要看首次使用的成本和完整用户路径上的耗时，我们可以用 Macrobenchmark 从应用进程外测量启动、滚动等场景，再对照 Perfetto 系统追踪，找出时间花在哪一步。

[Microbenchmark 概览](https://developer.android.com/topic/performance/benchmarking/microbenchmark-overview) · [编写 Microbenchmark](https://developer.android.com/topic/performance/benchmarking/microbenchmark-write) · [`BlackHole`](https://developer.android.com/reference/kotlin/androidx/benchmark/BlackHole)

### Protocol Buffers 与 FlatBuffers

Protocol Buffers 为每个字段分配唯一编号，把编号写进二进制数据，再为各语言生成读写代码。客户端、服务端和缓存格式由同一套协议定义管理时，它最合适。至于比 JSON 更小、更快与否，取决于字段类型、字符串比例、压缩方式、运行库和访问方式；我们该比较的是生产网络实际压缩后的字节数与编解码全程的 CPU 时间，公开排名在这里派不上直接用场。

协议结构怎样升级，比格式名称更重要。字段编号一经发布就锁定含义；删除字段时同时保留编号和名称，阻止后续复用。Proto3 解析二进制消息时会保存当前代码不认识的字段，并在重新编码同一消息时写回；转换成 JSON，或逐字段复制到新消息，都可能丢失这些未知字段。数字、布尔值、字符串等基本类型还要决定是否显式记录字段存在性（`presence`，区分“没有提供”与“提供了默认值”）。

下面的 `.proto` 定义演示字段删除和存在性处理。`legacy_title` 与编号 4 都被保留；`subtitle` 使用 `optional`，生成代码因此能区分缺失和空字符串。

```proto
syntax = "proto3";

package feed.v1;

message FeedItem {
  reserved 4;
  reserved "legacy_title";

  int64 id = 1;
  string title = 2;
  optional string subtitle = 3;
  repeated string tags = 5;
}
```

这个片段只是二进制协议的一部分。发布检查还要让新旧客户端互相读写固定测试样本，验证未知字段、枚举、默认值和重新编码路径。Android 端可以评估 Protocol Buffers `lite` 精简运行库；官方生成代码文档说明，它更适合资源受限设备，描述符、嵌套 Builder 和反射能力没有提供。运行库与 `protoc` 编译器版本一起固定。

[Protocol Buffers 概览](https://protobuf.dev/overview/) · [Proto3 演进规则](https://protobuf.dev/programming-guides/proto3/#updating) · [Java lite 运行库](https://protobuf.dev/reference/java/java-generated/#runtime-library)

FlatBuffers 的目标是直接从序列化字节中读取字段，省去先解析或解包成完整对象的步骤。结构稳定、读多写少、经常只访问局部字段的大型数据——例如离线索引或资源清单——最适合它。它不会自动调用 `mmap`（把文件映射到进程虚拟地址空间）；应用自行提供可访问的字节缓冲区，内存映射仍可能因页面尚未载入而触发页错误和存储 I/O。生成访问器、构建器、协议结构升级、输入校验和调试工具要一起评估。

[FlatBuffers 项目说明](https://github.com/google/flatbuffers)

选型时我们按下面的维度比较：

| 维度 | JSON | Protocol Buffers | FlatBuffers |
| --- | --- | --- | --- |
| 人工检查 | 直接可读 | 需要 `.proto` 与解码工具 | 需要 `.fbs` 与工具 |
| 访问方式 | 解析为对象或流式读取 | 解析为生成消息 | 可从字节缓冲区按字段访问 |
| 演进约束 | 由字段名与应用规则管理 | 字段编号、字段存在性、未知字段 | 数据结构兼容规则与生成代码 |
| Android 代价 | 解析、字符串和对象分配 | 运行库、生成代码和消息分配 | 原生/Java 依赖包、构建器与缓冲区生命周期 |
| 适用判断 | 协议变化快、可读性重要 | 跨端稳定协议、高频编解码 | 大型稳定数据、局部读取 |

把现有 JSON 传输对象逐字段改写成 `.proto` 或 `.fbs` 后直接复用为界面对象，这条路我们要避开。网络协议、持久化结构和界面状态的升级周期各不相同；在仓储层（连接数据来源与业务模型的边界）显式转换，由哪一层处理默认值和兼容逻辑才清楚。

### Parcelable 与 Serializable

`Parcel` 是 Android 为 IPC（Inter-Process Communication，进程间通信）设计的高效传输容器，当通用序列化格式用则不行。`Parcel.java` 明确禁止把 Parcel 数据写入持久化存储——底层实现一变，旧数据可能读不出来。磁盘缓存和网络协议需要的是有版本规则的持久化格式；在 Parcelable 与 Serializable 之间二选一，挑的是另一件事。

组件参数或跨进程接口中，我们优先使用 Android SDK 和 AIDL 直接支持的基础类型，或明确的 Parcelable。`writeParcelable()` 会同时写类名和数据；`writeTypedObject()`、`writeTypedList()` 等类型明确的 API 由读取方提供 `Parcelable.Creator`，不写对象类信息，因此更紧凑。AIDL 已知参数类型时会生成相应编解码代码，业务层就不必再把对象包进 `Serializable` 或无类型的嵌套容器。

`writeValue()` 在其他已支持类型都不匹配时才处理 `Serializable`，并注明通用 Java 序列化开销很大：要处理类描述和对象图（对象及其互相引用形成的结构），还受类结构、`serialVersionUID`（Java 序列化版本标识）与混淆影响。已有低频接口我们可以在测量后保留；新接口若只因为 `implements Serializable` 写起来短就选它，这个理由不成立。

下面的代码展示 `@Parcelize` 数据对象和一个调试期大小估算函数。`writeTypedObject()` 与读取端已知类型的场景一致；`Parcel.dataSize()` 给出本地编码后的字节数。

```kotlin
@Parcelize
data class UserCard(
    val id: Long,
    val name: String,
    val avatarUrl: String?
) : Parcelable

fun parcelSizeBytes(card: UserCard): Int {
    val parcel = Parcel.obtain()
    return try {
        parcel.writeTypedObject(card, 0)
        parcel.dataSize()
    } finally {
        parcel.recycle()
    }
}
```

这个数值用于观察对象随数据增长的趋势。它不包括 Binder 命令元数据、标记 Binder 对象和文件描述符位置的偏移表、同一进程正在处理的其他事务或返回值，拿它当安全阈值并不合适。`@Parcelize` 只生成读写代码，持久化版本协议要另外设计。使用 `@RawValue` 时，插件改用 `Parcel.writeValue()`。如果 Android 不支持属性的实际类型，代码可能编译通过，到写入时才失败。

[Android 17 `Parcel.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/Parcel.java) · [Parcelize 文档](https://developer.android.com/kotlin/parcelize)

### 序列化在启动和 IPC 中的性能影响

这一节分开看启动时的首次使用成本，以及 Binder 事务里的缓冲区容量。

#### 启动路径：区分稳态速度和首次使用成本

`Application.onCreate()`、初始化 `ContentProvider`、首屏配置恢复和接口返回后的批量对象构造，都可能拖慢 `TTID`（Time to Initial Display，从启动到初始画面显示）或 `TTFD`（Time to Full Display，从启动到应用报告内容已完整显示）。官方启动文档也把反序列化列为启动变慢时应检查的工作。处理顺序：

- 只解析首帧或可交互状态需要的数据，其余数据延后或分页。
- 只读取少量字段时，用流式读取或调整接口，先构建完整 JSON 树再挑字段是浪费。
- 复用应用级格式配置和 Moshi 适配器；Moshi 提供的适配器可以安全地供多个线程共用，自定义适配器也必须满足线程安全要求。
- 在真实冷启动中测首次类加载、生成序列化器初始化、磁盘读取、解析和业务模型转换。
- 解析后的内容要跨启动复用时，写成有版本的数据库或文件格式——Parcel 持久化不了。

首次解析会不会拖慢首帧，或推迟应用进入可交互状态？我们给解析调用单独加一个追踪区段，用 Macrobenchmark 测冷启动，再到 Perfetto 里对照首帧和内容就绪的时间。Benchmark 1.5.0 的 `StartupTimingMetric` 统计 TTFD 时，终点是包含 `reportFullyDrawn()` 调用或紧随其后的那一帧渲染完成的时刻。应用要在关键内容就绪时报告；没有报告时，结果里可能只有 TTID。至于耗时落在 JSON 扫描、对象构造还是业务转换，还要结合采样调用栈、对象分配和 GC 判断。

[应用启动性能](https://developer.android.com/topic/performance/vitals/launch-time)

#### Binder 缓冲区容量

“Binder 每笔事务有 1 MB”的说法不准确。`ProcessState.cpp` 把普通 `/dev/binder` 映射大小定义为 `1 MiB - 2 × 运行时页大小`（MiB 是二进制兆字节，1 MiB 等于 1,048,576 字节）；`android17-6.18-2026-06_r6` 的 `binder_alloc.c` 允许的映射上限是 4 MiB，实际缓冲区取用户空间请求值与该上限的较小者。Android 平台原生层请求约 1 MiB，`TransactionTooLargeException` 文档因此把当前容量概括为 1 MB；在 16 KiB 内存页设备上，表达式还会扣除两个 16 KiB 页。

这块空间属于进程，由该进程正在处理的 Binder 事务共享，单次调用拿不到独占配额。单个参数看起来很小，并发调用、返回值和其他系统交互同时发生时也可能失败。`TransactionTooLargeException` 不会指出失败发生在发送请求还是返回结果；重试会修改数据的调用前，先采用幂等协议（同一请求重复执行不产生重复副作用），或先查询提交状态。

`rememberSaveable` 通过 `onSaveInstanceState()` 保存状态，数据也要经 Binder 交给系统进程。Android 官方对 `rememberSaveable` 的建议是把保存的状态控制在 50 KB 以下；通过 Intent 传递的数据则建议只放几 KB。这些都不是 Binder 的单次事务上限。我们只保存恢复界面所需的标识和少量输入，列表、位图或完整接口响应都放别处。

[Android 17 `ProcessState.cpp`](https://android.googlesource.com/platform/frameworks/native/+/refs/tags/android-17.0.0_r1/libs/binder/ProcessState.cpp) · [6.18 内核 `binder_alloc.c`](https://android.googlesource.com/kernel/common/+/refs/tags/android17-6.18-2026-06_r6/drivers/android/binder_alloc.c) · [Android 17 `TransactionTooLargeException.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/TransactionTooLargeException.java) · [Parcelable 与 Bundle 建议](https://developer.android.com/guide/components/activities/parcelables-and-bundles)

大型结果要改变接口形状：

- 列表用稳定的续页标记分页，下一次请求从已返回位置继续，已有数据不再重复传输。
- 大型二进制数据通过受权限保护的 Content URI，或 `ParcelFileDescriptor`（Android 对文件描述符的封装）读取。
- 进程间只传记录标识，接收方通过明确的数据接口查询。
- 高频小调用在事务时长仍可控时合并成批，并验证 P95/P99 延迟（第 95/99 百分位耗时）与失败后能否安全重试。

### 建立序列化选型基线

公开基准测试只能帮我们圈定候选项。应用自己的字段分布、字符串长度、R8 配置、依赖版本、设备 CPU 和协议压缩都会改变结果。我们至少建立四组可复现数据：

| 基线 | 记录内容 | 回答的问题 |
| --- | --- | --- |
| 编解码 Microbenchmark | 时间、分配次数、发布配置、设备与测试样本哈希（内容指纹） | 单个函数预热后的差异 |
| 冷启动 Macrobenchmark | `TTID`、`TTFD`、解析追踪区段、GC 与类加载 | 首次解析是否影响用户路径 |
| 网络或磁盘端到端测试 | 压缩前后字节数、读写时间、业务模型转换 | 格式变化是否降低从读取到业务对象的总耗时 |
| IPC 压力测试 | 本地 Parcel 估算、并发数、往返延迟、失败与重试 | 接口是否需要分页或外部数据通道 |

发布前我们还要运行协议兼容性回归测试：

- 当前解码器读取所有仍受支持的历史测试样本。
- 新旧编码器与解码器交叉验证，检查缺失字段、未知字段和默认值。
- 经过 R8 处理的发布 APK 或 AAB 执行相同测试，覆盖反射、生成代码和自定义适配器。
- 目标设备覆盖 Android 10 / API 29 与 Android 17 / API 37；包含 16 KiB 页设备时，额外观察 Binder 缓冲区与原生序列化库。
- 格式错误、体积过大或嵌套层级过深的输入能够受控失败，原始用户数据不写进性能日志。

### 序列化小结

JSON 库先比较协议语义和发布包稳定性，再比较速度；Gson 存量代码渐进迁移，新 Kotlin 模块优先评估生成代码。Protocol Buffers 靠严格的字段编号与兼容测试；FlatBuffers 的直接访问优势，只在目标数据形状中成立。Parcelable 服务于 Android 瞬时传输，持久化轮不到它；Binder 容量始终是进程共享资源。优化顺序从减少数据、延迟非必要解析、分页和调整接口开始；换库，要有同一业务路径上的测量结果支持。

## 全文小结

数据库与序列化共同决定一次数据操作的等待、复制和兼容成本。先用事务、查询计划、投影和索引控制数据库实际读取的数据量，再用符合协议生命周期的格式完成编码；扩连接池、放大 `CursorWindow` 或单纯更换 JSON 库，都掩盖不了数据范围的问题。

验收时把首次打开、迁移、SQL、连接等待、编解码、对象分配和 IPC 分段记录。Room/SQLite 驱动、格式库和协议版本都独立于 Android API 级别，升级要同时覆盖历史数据、发布包优化、跨版本读写与失败恢复。
