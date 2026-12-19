---
title: 后台音频、AudioTrack 与 Offload 功耗
chapter: '25.5'
section: '25.5'
status: finalized
applicable_versions: Android 12 (API 31) - Android 17 (API 37)
last_verified: '2026-12-18'
last_source_verified_at: '2026-12-18'
verification_scope_note: '2026-12-18：按 Android 17 r1 和公开契约核对后台启动、焦点与音量、Media3 超时和恢复、AAudio 与 AudioTrack 卸载、按位置 flush、时间戳、助手模式、LE Audio 及电量取证。未实测设备功耗或厂商路由。 2026-12-17：核对 13.11 交叉引用、WakeLock 与 AppOps、后台音频限制与日志、Media3 会话恢复与卸载事件、AAudio 和 AudioTrack 的卸载及按位置 flush、原始格式、MMAP PCM 缓冲要求、助手模式权限、LE Audio 与电量取证。未做真机功耗测试。其余内容沿用 2026-10-25 的核验范围。'
last_verified_against: '2026-12-18: Android Developers FGS, Android 14/15/17 changes, audio focus, alarms, Media3 session, offload and migration, NDK availability, AAudio, AudioManager, AudioTrack, AudioTimestamp, Build versions, wake locks and diagnostics; Android 17 CDD §5.5.4; android-17.0.0_r1 audio services, AudioFlinger, AAudio, AudioTrack (Java/JNI/classical/MMAP), AudioPolicyManager, Bluetooth LE Audio, permissions and logcat. 2026-12-17: SUMMARY 13.11; Android Developers background audio hardening, Media3 background playback, MediaSession.Callback, release notes, battery, track selection and offload listener, Android 17 features, AudioAttributes, AudioManager, AudioTrack, AudioTrack.Builder, AAudio, logcat, dumpsys and Batterystats; Android 17 CDD §5.5.4; android-17.0.0_r1 PowerManager, AndroidManifest.xml, AudioManager, AudioManagerShellCommand, AudioService, HardeningEnforcer, Tracks.cpp, logcat.cpp, AudioTrack.java, AudioPolicyManager, AudioTrackMmap, AAudio, AudioTrack JNI, LeAudioService and codec_manager. 2026-10-25: Android Developers background audio hardening, Media3 battery/track-selection/offload listener, Android 17 features, AAudio/AudioTrack references, and Android 17 CDD retrieved 2026-09-30；AOSP android-17.0.0_r1 HardeningEnforcer/AudioManagerShellCommand/AudioManager/AudioService/MediaFocusControl/AudioFlinger Tracks.cpp/AAudio.h/AudioTrack.java/LeAudioService/codec_manager'
last_deep_review_at: '2026-12-17T12:42:55+08:00'
confidence: medium
last_idle_audit_at: '2026-09-30T18:35:04+08:00'
sources:
- type: official
  path: https://developer.android.com/about/versions/17/changes/bg-audio
- type: official
  path: https://developer.android.com/about/versions/17/behavior-changes-17
- type: official
  path: https://developer.android.com/media/media3/session/background-playback
- type: official
  path: https://developer.android.com/media/optimize/audio-focus
- type: official
  path: https://developer.android.com/media/media3/exoplayer/battery-consumption
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/HardeningEnforcer.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/AudioManagerShellCommand.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/media/java/android/media/AudioManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/AudioService.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/MediaFocusControl.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/services/audioflinger/Tracks.cpp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/android/app/src/com/android/bluetooth/le_audio/LeAudioService.java
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/bta/le_audio/codec_manager.cc
- type: official
  path: https://developer.android.com/tools/perfetto
- type: official
  path: https://developer.android.com/studio/command-line/dumpsys
- type: clippings-structure
  path: '[结构参考: Clippings/Android 性能优化 - 原理：重新认识应用的速度优化.md]'
- type: clippings-structure
  path: '[结构参考: Clippings/Android 性能优化 - CPU 优化（下）：减少 CPU 闲置时刻和等待，提升利用率.md]'
- type: clippings-structure
  path: '[结构参考: Clippings/Android 性能优化 - 任务调度优化：线程+CPU，提升任务调度优先级.md]'
- type: research
  path: intake/research-feeds/2026-04-08-15-android17-audiotrack-api-assistant-volume-stream.md
- type: official
  path: https://developer.android.com/ndk/reference/group/audio
- type: official
  path: https://developer.android.com/reference/android/media/AudioTrack
- type: official
  path: https://developer.android.com/about/versions/17/features
- type: official
  path: https://developer.android.com/media/media3/exoplayer/track-selection
- type: official
  path: https://source.android.com/docs/compatibility/17/android-17-cdd#554_audio_offload
- type: official
  path: https://developer.android.com/reference/androidx/media3/session/MediaSession.Callback
- type: official
  path: https://developer.android.com/jetpack/androidx/releases/media3#1.9.0
- type: official
  path: https://developer.android.com/topic/performance/power/setup-battery-historian
- type: official
  path: https://developer.android.com/tools/logcat
- type: official
  path: https://developer.android.com/reference/android/Manifest.permission#READ_LOGS
- type: official
  path: https://developer.android.com/reference/android/media/AudioAttributes#USAGE_ASSISTANT
- type: official
  path: https://developer.android.com/reference/android/media/AudioManager#MODE_ASSISTANT_CONVERSATION
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/AndroidManifest.xml
- type: aosp
  path: https://android.googlesource.com/platform/system/logging/+/refs/tags/android-17.0.0_r1/logcat/logcat.cpp
- type: official
  path: https://developer.android.com/reference/androidx/media3/exoplayer/ExoPlayer.AudioOffloadListener
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/include/aaudio/AAudio.h
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/media/java/android/media/AudioTrack.java
- type: official
  path: https://developer.android.com/reference/android/media/AudioTrack.Builder
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerManager.java
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/services/audiopolicy/managerdefault/AudioPolicyManager.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_media_AudioTrack.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaudioclient/AudioTrackMmap.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/client/AudioStreamInternalPlay.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/utility/AAudioUtilities.cpp
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- type: official
  path: https://developer.android.com/about/versions/14/changes/fgs-types-required
- type: official
  path: https://developer.android.com/develop/background-work/services/fgs/service-types#media
- type: official
  path: https://developer.android.com/about/versions/15/behavior-changes-15
- type: official
  path: https://developer.android.com/develop/background-work/services/alarms
- type: official
  path: https://developer.android.com/reference/androidx/media3/session/MediaSessionService
- type: official
  path: https://developer.android.com/reference/androidx/media3/common/TrackSelectionParameters.AudioOffloadPreferences
- type: official
  path: https://developer.android.com/reference/androidx/media3/common/TrackSelectionParameters.AudioOffloadPreferences.Builder
- type: official
  path: https://developer.android.com/reference/androidx/media3/common/TrackSelectionParameters.Builder
- type: official
  path: https://developer.android.com/reference/androidx/media3/exoplayer/ExoPlayer
- type: official
  path: https://developer.android.com/reference/android/media/AudioTimestamp
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION
- type: official
  path: https://developer.android.com/reference/android/os/Build.VERSION_CODES_FULL
- type: official
  path: https://developer.android.com/develop/background-work/background-tasks/awake/wakelock/best-practices
- type: official
  path: https://developer.android.com/ndk/guides/using-newer-apis
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/core/AudioStream.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/core/AAudioStreamParameters.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/core/AudioStreamBuilder.cpp
- type: aosp
  path: https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaudioclient/AudioTrack.cpp
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/bta/le_audio/le_audio_types.h
- type: aosp
  path: https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/bta/le_audio/devices.cc
tags:
  - power
  - audio
  - foreground-service
  - media-playback
  - aaudio
  - audiotrack
  - offload
related_chapters:
- '1.20'
- '5.3'
- '13.11'
- '11.2'
- '18.1'
- '25.2'
- '26.10'
- '26.1'
last_rework_at: '2026-12-17T09:39:30+08:00'
last_draft_polish_at: '2026-08-15T15:46:55+08:00'
last_review_finalize_at: '2026-12-18T16:21:29+08:00'
last_consolidated_at: '2026-08-24'
consolidated_from:
- src/part5-app/ch25-power-size/11-background-audio-hardening-power.md
- src/part5-app/ch25-power-size/12-audio-offload-audiotrack-power.md
---

# 后台音频、AudioTrack 与 Offload 功耗

排查后台音频，我们先看系统是否允许这次播放。Activity 不可见时，先查前台服务是否符合要求，再分别检查媒体会话和音频焦点（系统在多个应用之间协调播放、暂停和降低音量）的状态。确认播放资格后，再看 AudioTrack 走的是普通混音、低延迟还是硬件 Offload 路径。稳定性、时延和功耗三个目标各有取舍，没有哪套配置能把它们同时推到最优。

> 源码判断基线：Android 17 / API 37 / `android-17.0.0_r1`。

## 后台播放资格、生命周期与功耗

### 后台音频的治理范围

播放器仍报告“正在播放”，用户锁屏后却听不到声音。此时下载、解码和前台服务可能还在运行，应用也可能仍持有 WakeLock（唤醒锁）。我们得先确认声音从哪台设备输出，再看系统有没有把这条音轨静音。单看播放器状态，分不清这两种情况。

Android 17 把后台播放、请求音频焦点、修改音量和铃声模式时的生命周期检查称为后台音频“硬化”（hardening）。它不处理音质或编码。

排查时我们要回答两组问题：

- 系统是否允许这次音频交互：页面是否可见、前台服务（foreground service，FGS）是否存在、服务有没有 while-in-use（WIU，可见或用户操作时授予）能力、音频用途是否符合豁免条件。
- 播放失效后是否仍消耗资源：结合停止原因，检查网络请求和解码线程是否还在运行，应用是否还持有阻止设备休眠的 WakeLock，MediaSession（系统媒体会话）和前台服务是否已按需停止。

这些机制在其他章节有展开：AudioFlinger（原生音频混音与输出服务）、AAudio（原生低延迟音频 API）和音频线程调度见 1.20，后台执行规则见 5.3 与 25.2，Media3（Jetpack 媒体库）、Codec2（Android 多媒体编解码框架）和多媒体管线见 13.11。

### 两级限制：FGS 基础门槛与 WIU 附加门槛

这套规则我们要分两级看。下文把 `targetSdkVersion` 简称为 target，即应用声明的目标 API 版本。两级里只有第二级看 target，第一级对旧 target 应用同样生效；把它记成一句“target 37 才限制后台音频”，丢掉的正是这个基础门槛。

#### 所有应用都要满足的基础门槛

任何运行在 Android 17 上的应用，只要在后台播放、申请音频焦点或修改音量，就必须满足以下任一条件：

- Activity 对用户可见；画中画（PiP）也属于可见场景。
- 应用正在运行一个前台服务，其类型不是 `shortService`（短时任务类型）。

按这条公开规则，target 35、36 和 37 的普通应用在没有可见 Activity、也没有合格前台服务时都会受限。排查旧版本还要注意：从 Android 15 起，target 35 及以上的应用请求音频焦点时，就得是当前最上层的应用（top app），或者正在运行前台服务。别把旧系统上的焦点失败也算成 Android 17 新增的 WIU 限制。

#### target 37 增加的 WIU 门槛

到了第二级才看 target：应用以 API 37 为 target 且位于后台时，前台服务还要带上 WIU 能力。我们获得 WIU 的常见路径有两条：在应用可见时启动服务，或由通知点击、桌面小组件、媒体按键等明确的用户操作触发后台启动。

WIU 由系统侧维护，应用在清单里声明不出来。ActivityManager（系统的进程和应用生命周期管理服务）根据前台状态、前台服务的启动来源和系统授予的例外条件维护能力状态，音频服务再通过 AppOps（按操作检查权限的机制）判断调用方能否执行这项操作。`HardeningEnforcer` 读取的是操作检查结果，不会自己去翻 `startForeground()` 的调用栈、追查 `PendingIntent`（可交给其他组件触发的延迟操作）的创建者，或计算一个固定的“最近交互窗口”。

#### 精确闹钟的豁免范围

API 37 应用同时满足两个条件时，可以免除 WIU 要求：

- 已获准使用 exact alarm（精确闹钟），即持有 `USE_EXACT_ALARM`，或拥有 `SCHEDULE_EXACT_ALARM` 特殊访问。
- 本次音频使用 `AudioAttributes.USAGE_ALARM`。

豁免只针对第二级。Activity 不可见时，闹钟仍需要非 `shortService` 的前台服务。`USE_EXACT_ALARM` 只适用于有限的使用场景；走 `SCHEDULE_EXACT_ALARM` 时，用户或系统都可以撤销授权，设闹钟前要用 `AlarmManager.canScheduleExactAlarms()` 检查。普通媒体播放不要改报 `USAGE_ALARM`。

#### 版本差异表

下表按 Android 17 对普通应用的公开规则比较。表中的 FGS 均指非 `shortService` 前台服务，测试时先恢复默认策略。

| 状态 | target 35–36 | target 37 |
| --- | --- | --- |
| Activity 可见 | 允许 | 允许 |
| 后台且没有非 `shortService` FGS | 播放静音、焦点失败、音量修改无效 | 同左 |
| 后台，有 FGS，但 FGS 没有 WIU | 通过 target 兼容豁免，只要求基础 FGS | 受到完整限制 |
| 后台，有带 WIU 的 FGS | 允许 | 允许 |
| 后台闹钟，有 FGS、exact alarm 权限和 `USAGE_ALARM` | 不需要 API 37 的闹钟豁免 | 免除 WIU 要求 |

表中“允许”只表示通过后台音频硬化检查。即使通过了检查，焦点锁定、设备断开或播放器报错也可能中断播放。

### 三类 API 的失败表现

默认模式下，播放和音量接口可能静默失败，焦点请求则有明确的失败返回值。复现时要区分默认行为和 `throw` 测试模式。

| 交互 | 默认限制模式 | `throw`（显式失败）测试模式 |
| --- | --- | --- |
| 音频播放 | 输出被静音；播放 API 不提供对应异常或失败消息 | 有显式写入的接口持续返回错误；没有显式写入点的播放模式可能导致进程崩溃 |
| `requestAudioFocus()` | 返回 `AUDIOFOCUS_REQUEST_FAILED`，且不会获得焦点 | 抛出 `IllegalStateException` |
| 音量与铃声模式 API | 调用被忽略，目标状态不变 | 抛出 `IllegalStateException` |

`AudioTrack.write()` 成功只说明写入了数据，Media3 的 `playWhenReady` 和 `playbackState` 也只能告诉我们播放器的状态。用户有没有听到声音，还要查输出路由和系统是否静音。

线上我们先记录应用能拿到的焦点结果、前台服务状态、Activity 可见性、音频用途和路由。普通第三方应用靠声明 `READ_LOGS` 或 `DUMP` 读不到系统服务的 `AudioHardening` 记录。复现时再用获准调试的设备查系统日志，导出和分享前注意脱敏。

### FGS 和 MediaSession（向系统发布播放状态和控制入口的媒体会话）的正确职责

资格的最低门槛是“非 `shortService` 前台服务”，但媒体应用选类型要对得上业务：持续音乐、播客和锁屏视频音频用 `mediaPlayback`（媒体播放）类型，并通过 MediaSession 对接系统媒体控件。

用 Media3 时，我们在 `MediaSessionService.onCreate()` 里创建 `Player` 和 `MediaSession`，通过 `onGetSession()` 向控制器提供会话，在 `onDestroy()` 里释放两者。服务默认根据播放状态更新媒体通知。别拒绝媒体通知控制器的连接，否则通知和控制可能异常。

从 API 33 起，系统媒体通知从会话读取数据。要改曲名、封面或按钮，更新媒体项的元数据和会话的按钮偏好；通过 `MediaNotification.Provider` 定制系统媒体通知只对 API 33 之前的版本生效。

在 Android 14 及以上系统上，target 34 及以上的应用要声明前台服务类型和对应权限。调用 `startForeground()` 时，未指定类型可能抛出 `MissingForegroundServiceTypeException`，缺少该类型的权限会抛出 `SecurityException`。下面是后台媒体播放服务的清单片段：

```xml
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission
    android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />

<application>
    <service
        android:name=".PlaybackService"
        android:exported="true"
        android:foregroundServiceType="mediaPlayback">
        <intent-filter>
            <action android:name="androidx.media3.session.MediaSessionService" />
        </intent-filter>
    </service>
</application>
```

这些声明解决的是服务类型和权限问题；WIU 仍然要另行获得，靠的是前面说的那两条常见路径。服务应在用户开始播放时启动，让 `Player`、`MediaSession`、通知和 FGS 状态跟着同一份播放意图变化。

#### FGS 的保留与停止时机

用户开始播放后，短暂缓冲、临时网络故障或 `AUDIOFOCUS_LOSS_TRANSIENT` 通常不改变播放意图。Android 17 的适配指南建议，暂时性故障持续不足 10 分钟时保留 `mediaPlayback` FGS，便于恢复。

一首歌播完，播放列表还要自动切到下一首，就别在曲目交界处停掉服务。内容播完且不再自动续播、收到永久 `AUDIOFOCUS_LOSS`、用户明确暂停且不再继续，或遇到不可恢复的错误时，应停止音频交互，结束 MediaSession，停止 FGS。等用户明确要求恢复播放，再重新启动服务。

Media3 说的 10 分钟是另一回事。播放器暂停、停止、出错或播完后，若没有新的用户交互，`MediaSessionService` 默认保留前台状态 10 分钟。超时后服务退出前台，系统可以销毁它。这个时长也是上限。`setForegroundServiceTimeoutMs()`（`@UnstableApi`）可以缩短它，要在 `onCreate()` 初始化服务上下文后从主线程调用，对已经开始的计时无效。能确认播放意图已结束，就立即清理资源，不必等到超时。

<!-- gracker-diagram: a278-03-playback-intent-and-resource-lifetime -->
![播放意图决定临时保留还是完整停止](../../assets/diagrams/ch25/a278-03-playback-intent-and-resource-lifetime.png)

图：短暂中断时保留恢复所需的状态；播放结束后主动清理。Media3 退出前台和系统销毁服务是两个不同的时点。

服务已经销毁，用户按耳机播放键还能继续听吗？Media3 默认关闭播放恢复。要接收媒体按键并恢复播放，清单里还要声明 `androidx.media3.session.MediaButtonReceiver`，并实现 `MediaSession.Callback.onPlaybackResumption()`。要让系统界面显示恢复通知，还得用 `MediaLibraryService` 提供内容库。兼容平台 `MediaBrowserService` 客户端时，在服务的 `intent-filter` 中加上 `android.media.browse.MediaBrowserService` 动作。

Media3 1.9.0 引入了带 `isForPlayback` 的三参数重载，旧的两参数重载已弃用。新接口标有 `@UnstableApi`，升级时要核对签名。播放器需支持 `COMMAND_GET_CURRENT_MEDIA_ITEM`，以及 `COMMAND_SET_MEDIA_ITEM` 和 `COMMAND_CHANGE_MEDIA_ITEMS` 中的至少一项。回调应尽快完成返回的 `ListenableFuture`：

- `false`：控制器只查元数据。比如重启后系统要重建恢复通知，返回一项带本地元数据的媒体即可，此时网络可能还不可用，不要开始播放。
- `true`：返回要恢复的播放列表和起点，由 Media3 按需准备并开始播放。

### 从 target 36 迁移到 target 37

我们升级 target 时，改动集中在播放入口和服务生命周期，音频 API 可以照旧用原来的 Java 或 Kotlin 接口。

#### 建立入口清单

迁移时先列出所有可能开始或恢复播放的来源，并记录该来源能否表达用户当下的操作：

| 入口 | 处理建议 |
| --- | --- |
| 可见页面内的播放按钮 | 在该操作中启动 `mediaPlayback` FGS，然后开始播放 |
| 通知播放按钮、桌面小组件、媒体按键 | 保留用户操作来源，交给 MediaSession 或受支持的后台启动路径 |
| `BOOT_COMPLETED` | 从 Android 15 起，target 35 及以上的应用不能从这个广播接收器启动 `mediaPlayback` FGS。可以提供恢复入口，等用户点播放 |
| 后台任务、网络恢复广播 | 可以准备轻量状态，但不要自行恢复音频交互 |
| 投屏断开后回到本机 | 若没有新的用户操作，不要假设原 FGS 仍具有 WIU；按当前服务状态决定继续或提示用户 |
| exact alarm | 只用于确有闹钟语义的功能，并同时核对权限、`USAGE_ALARM` 和 FGS |

从 Android 12 起，target 31 及以上的应用在后台启动自己的前台服务，必须符合系统列出的例外条件。先查 `ForegroundServiceStartNotAllowedException` 和 ActivityManager 的拒绝记录。比如开机后没有声音，先看 `mediaPlayback` 服务有没有启动。服务都没起来，就谈不上它有没有 WIU。

#### 记录一次播放会话

我们建议每次会话记录：

- 系统 API level、`targetSdkVersion`、应用版本和设备型号。
- 用户入口、Activity 可见性、FGS 类型、FGS 启动时间和启动结果。
- MediaSession 标识与状态、音频 `usage`、焦点请求结果和播放器错误。
- 当前音频路由（声音实际输出的设备路径）、蓝牙设备类别、网络状态、停止原因和资源释放结果。

同一台 Android 17 设备上，target 36 与 target 37 的行为也不同，所以做数据分析时我们至少按 `(API level, targetSdkVersion)` 分组；只按系统版本汇总，会把两种行为混进同一组数据。

### Android 17 r1 的源码执行路径

`android-17.0.0_r1` 把三类交互放在不同位置检查，它们共享同一个 hardening override（测试覆盖状态）；Java 和 C++ 各管一部分入口，并没有在每个 API 上重复判断一遍。

| 交互 | 主要实现位置 | 判断内容 |
| --- | --- | --- |
| 音频焦点 | `AudioService` 调用 `HardeningEnforcer.blockFocusMethod()` | `OP_TAKE_AUDIO_FOCUS`、`OP_CONTROL_AUDIO`、target、闹钟及权限豁免 |
| 音量与铃声模式 | `AudioService` 调用 `HardeningEnforcer.blockVolumeMethod()` | `OP_CONTROL_AUDIO_PARTIAL`、`OP_CONTROL_AUDIO`、target 和权限豁免 |
| 播放 | AudioFlinger `Tracks.cpp` 的 `getHardeningDecision()` 与 `AfPlaybackCommon` | 播放 Track（音频播放轨道）创建时确定限制级别，并持续观察两级 AppOps |

如果 `blockFocusMethod()` 拦截了请求，`AudioService` 会直接返回 `AUDIOFOCUS_REQUEST_FAILED`，请求不会进入 `MediaFocusControl`。但通话锁定焦点时，仲裁也可能返回同一个失败码。我们要对照同一 UID、同一时刻的 `AudioHardening` 记录，单凭返回值分不出原因。

自己管理焦点时，用 `requestAudioFocus(AudioFocusRequest)`；旧的三参数重载从 API 26 起已弃用。请求失败就不要开始播放。若设置了 `setAcceptsDelayedFocusGain(true)` 并注册了焦点监听器，遇到焦点锁定还可能收到 `AUDIOFOCUS_REQUEST_DELAYED`。这时等到 `AUDIOFOCUS_GAIN`，确认用户仍想播放再继续。播放结束后，用同一个请求对象调用 `abandonAudioFocusRequest()`。如果已让 ExoPlayer 自动管理焦点（`handleAudioFocus` 为 `true`），应用就不要再请求或处理一遍。

#### partial 与 full 的含义

AudioFlinger 为播放 Track 观察 `OP_CONTROL_AUDIO_PARTIAL` 和 `OP_CONTROL_AUDIO`：

- partial（基础级）对应所有应用都要满足的生命周期条件，典型失败原因是没有合格 FGS。
- full（完整级）增加 API 37 的 WIU 条件，典型失败原因是已有 FGS，但服务没有 WIU。

看到 `AudioHardening`，我们先读动作，再看 `level`。r1 的 `AudioService.playbackHardeningEvent()` 会把绕过限制的情况也记下来：

- `would be muted` 表示这次检查放行了播放，`muted` 才表示因这项检查静音。焦点和非车载音量入口同样要区分 `would be ignored` 和 `ignored`。放行后，焦点请求仍可能在仲裁时失败。
- `level: partial` 表示基础检查没通过，先查当时是否有可见 Activity 或合格 FGS。`level: full` 表示基础检查通过、完整检查没通过，后台场景下再查 FGS 的启动来源和 WIU。

例如，target 36 应用在后台有合格 FGS 但缺 WIU，默认策略下可能看到 `would be muted` 和 `level: full` 同时出现。把这条日志算成一次静音，就会把兼容放行也算进故障率。

限制级别还会受平台兼容条件影响：在默认策略且 `hardening_strict` 功能开关开启时，r1 的 C++ 决策会将旧 target、符合条件的闹钟及 `BLUETOOTH_CONNECT` 等兼容情形降为 partial；`hardening_usage` 关闭时，闹钟和辅助功能 usage 还有旧分支。系统 usage、路由或电话特权则可免于检查。

比较三个入口时，精确闹钟是个容易看错的例子。r1 默认策略下，`blockFocusMethod()` 的闹钟分支同时检查 `USAGE_ALARM` 和精确闹钟授权。非车载的 `blockVolumeMethod()` 在对应分支只查授权，日志里的 `usage` 是表示用途未知的数值。一次调音量成功，证明不了同一应用的普通媒体音轨能出声。应用仍按公开规则适配。

强制 `ENABLE` / `THROW` 时，`getHardeningDecision()` 在检查上述兼容条件之前就返回 full。不要拿强制模式下的结果推断默认策略。

#### Offload 与 MMAP 路径上的限制

创建需要检查的 Track 时，`AfPlaybackCommon` 会注册两条异步 AppOps 会话，分别跟踪 partial 和 full 两级授权状态。Offload 把音频处理交给专用硬件。MMAP 使用内存映射，既可用于低延迟音频，也可用于 PCM 卸载。两者都不免除后台播放检查。

对 Offload 或 MMAP Track，r1 在权限回调里调用 `asyncBroadcast()`，延迟 40 ms 唤醒音频线程，让 partial 和 full 两个回调都有机会先到达。这 40 ms 用于传递权限状态；播放时延要另找依据估算，调播放器缓冲区也改变不了它。

<!-- gracker-diagram: a278-05-async-appops-and-thread-wakeup -->
![Offload 与 MMAP 也持续受权限状态控制](../../assets/diagrams/ch25/a278-05-async-appops-and-thread-wakeup.png)

图：延迟用于让两类权限回调有机会先到达；Offload 与 MMAP 同样受后台生命周期约束。

`maybeLogPlaybackHardening()` 先查 partial，再查 full，两者共用一个上报标记。同一条 Track 至多记录一次这类事件。即使第一次记录的是 `would be muted`，后来服务停止、播放受到限制，也未必再有新日志。遇到这种情况，静音次数要对照服务停止时间和实际输出来统计，单凭日志条数统计不出来。新建 Track 会重新计算限制级别，应用的生命周期条件仍要单独满足。

#### Java 与原生层的权限判断

Java 的焦点和音量入口用 AppOps，AudioFlinger 的播放路径一边按权限与 target 选择限制级别，一边用异步 AppOps 判断当前是否允许输出，两边各管一段。所以我们从 `PermissionEnum` 的静态权限检查，推不出“音量被禁，但 Track 一定有声”这类结论：是否静音，要同时看 Track 的 AppOps 状态、限制级别和豁免结果。

<!-- gracker-diagram: a278-04-hardening-three-platform-entrypoints -->
![焦点、音量与播放在不同平台入口检查](../../assets/diagrams/ch25/a278-04-hardening-three-platform-entrypoints.png)

图：焦点被 hardening 拒绝时，请求尚未进入常规竞争；Track 有写入，也要结合 AppOps 状态、限制级别和豁免结果，才能判断当前是否允许输出。

### 调试命令的版本差异

Android 17 官方文档从 Beta 3 起列出的测试命令是 `set-enable-hardening`。`android-17.0.0_r1` 的 `AudioManagerShellCommand` 提供 `set-hardening` 和 `clear-hardening`。先查设备帮助，只选镜像支持的那一组。每次只设一种模式，重新创建 Track，复现并保存现场后再切换。

```bash
adb shell cmd audio help | grep -i hardening

# r1：先设 enable，另测显式失败时把 enable 换成 throw
adb shell cmd audio set-hardening enable
adb shell dumpsys audio | grep 'mHardeningOverride='
# 完成本组测试、保存日志后，恢复默认并复查
adb shell cmd audio clear-hardening
adb shell dumpsys audio | grep 'mHardeningOverride='

# 仅适用于帮助列出 set-enable-hardening 的镜像，三选一
# adb shell cmd audio set-enable-hardening enable
# adb shell cmd audio set-enable-hardening throw
# adb shell cmd audio set-enable-hardening disable
```

r1 的 `clear-hardening` 和 `set-hardening default` 恢复默认策略。两组命令里的 `disable` 都是强制关闭限制。r1 的设置和清除命令捕获异常后会打印 `Exception:`，退出码仍可能为 0。我们要看命令输出，并对照切换前后的 `mHardeningOverride`，退出码只能作参考。

r1 的 `system_server`（承载多数 Java 系统服务的进程）保存覆盖值并传给音频策略服务。只重启 `audioserver`（承载原生音频服务的进程）时，音频策略服务启动后会重新收到该值。设备重启后覆盖失效。镜像若只提供文档中的命令，按设备帮助确认恢复方式，必要时重启专用测试设备。测试报告里记下命令和构建号。

测试模式的用途要分开看：`enable` 会把完整限制应用到所有应用，并取消 target 与闹钟豁免，适合挖掘潜在问题；默认行为下的 target 36/37 对照测试仍要做。`throw` 还会把静默失败改成异常、持续写入错误或崩溃，只用于开发与回归环境。

### 取证：把许可状态和功耗放在一条时间线上

在已授权 ADB 调试的专用设备上分段执行，先把 `YOUR_PACKAGE_NAME` 换成应用包名。`batterystats --reset` 会清除设备上已有的电量统计，执行前先保存要留的记录。

```bash
# 复现前：建立单独的电量统计窗口，记下开始时间
adb shell dumpsys batterystats --reset

# 触发问题后，趁播放会话还在，保存服务状态和日志
adb shell dumpsys audio > audio.txt
adb shell dumpsys media_session > media-session.txt
adb shell dumpsys activity services YOUR_PACKAGE_NAME > services.txt
adb logcat -d -b all -v threadtime \
  | grep -Ei "AudioHardening|AudioFocus|AudioTrack" > audio-log.txt

# 停止播放时和观察结束时各导出一次
adb shell dumpsys batterystats > at-stop.txt
# 留出观察时间，再执行下一条
adb shell dumpsys batterystats > after-stop.txt
```

`logcat -d` 读完当前可访问的日志就退出。日志缓冲区会循环覆盖，还可能含有复现前的记录。长时间复现时，在另一个终端提前启动不带 `-d` 的命令，结束后按 Ctrl+C。部分选项仅限 root 使用。先看设备的 `adb logcat --help`，再确认当前调试身份能读哪些缓冲区。

按包名、UID 和时间对齐系统记录，再关联应用自己的会话标识。`dumpsys audio` 查限制动作和路由，`media_session` 与服务快照查当时的会话和 FGS。比较停止前后同一 UID 的 WakeLock 持有时长和网络字节数，若仍在增长，再对照任务和线程记录查来源。一次累计值分不清播放期间的消耗和停止后的残留。

Perfetto 是 Android 的系统级跟踪工具，采集应覆盖音频、调度、CPU 频率、电源、Binder（Android 跨进程调用机制）和 ActivityManager 相关轨迹。

阅读顺序我们可以固定为：用户操作、FGS 启动、MediaSession 激活、焦点结果、Track 创建、页面退后台或锁屏、网络或路由变化、播放停止、资源释放。声音消失而 CPU、网络或 WakeLock 仍活跃时，先区分暂时缓冲、路由切换、静默限制与永久停止这四种情况。只有确认播放意图已经结束、或恢复已无价值之后，残留的工作才算清理问题，合法的短暂恢复窗口属于正常保留。

### 长时播放的功耗检查

后台音频的能耗由多条路径叠加，我们先动手测量，确认主要消耗来源，再改配置。

| 资源 | 观察信号 | 处理方向 |
| --- | --- | --- |
| 解码 | 播放线程 CPU 时间、Media3 offload 事件、设备与格式支持情况 | 长音频可评估 audio offload；音效、倍速等功能不兼容时保留普通解码 |
| 缓冲 | underrun（缓冲数据未能及时供给播放端）、加载频率、内存占用和恢复耗时 | 按内容与网络条件配置，不复制视频的缓冲参数 |
| 网络 | 失败码、重试间隔、重复下载字节、播放停止后的流量 | 使用有上限的重试退避（连续失败时逐步延长间隔）；不可恢复时停止预取 |
| WakeLock | 不含个人信息的 tag（持有者标签）、持有时长、播放结束后的残留 | 有替代方案就不额外加锁；确需持锁时设超时、尽快释放，异常退出也要释放 |
| 非播放任务 | 歌词、封面、推荐、埋点线程的 CPU 时间与唤醒 | 降低非必要任务频率，避免与解码和输出线程竞争 |
| 蓝牙 | 路由变更、断连重连、设备类别、控制器活动 | 把路由故障和播放器故障分开统计 |

蓝牙切换后没声音，先看新路由上有没有输出，再查同一时间的后台限制日志。Audio offload 改变的是音频处理路径，卸载的 Track 仍要满足后台播放条件。

再看 LE Audio（低功耗蓝牙音频）本身。`codec_manager.cc` 的 `IsLc3ConfigMatched()` 比较 LC3（低复杂度通信编解码器）的软件配置和音频数字信号处理器（ADSP）支持的配置，核对采样率、帧时长、每条 ISO（等时）流的通道数和每帧字节数。配置不匹配会影响编解码路径，单凭它判断不了 FGS 或 WIU 是否合格。`target_latency` 记录配置期望的时延与可靠性取舍，不是实测时延。设备能耗还得在具体控制器、耳机和媒体参数下测。

Android 17 r1 的 `LeAudioService.setSystemSuspended()` 会在系统进入 suspend（低功耗挂起）时停止后台扫描，恢复且确有扫描需求时再启动，这是平台蓝牙服务的省电行为，第三方播放器调不到这个接口。应用侧能做的是把路由和连接事件记录好，让系统状态变化可见，并且避开持续扫描或高频重连这类会掩盖状态的做法。

### 验证场景与线上指标

我们按入口、target、音频用途和路由组合设计用例。按产品预期的会话时长，分别验证短暂中断后能否恢复、明确停止后资源是否释放。另做一组暂停后不再操作的测试，看 Media3 到了设定的超时时间是否退出前台。对照 target 36 和 37 时，使用默认策略，排除权限豁免和其他兼容分支。

| 用例 | 操作 | 预期 |
| --- | --- | --- |
| 可见页面播放 | 页面可见时开始播放 | 无其他焦点阻碍、权限与路由满足时，焦点成功并正常出声 |
| 锁屏继续播放 | 用户开始播放后锁屏 | `mediaPlayback` FGS 与 MediaSession 保持，通知可控制 |
| 无 FGS 的后台播放 | Activity 不可见，停止 FGS 后继续写音频 | target 36 与 37 都不满足基础条件，核对实际输出 |
| FGS 没有 WIU | 从允许后台启动但不授予 WIU 的入口启动服务，确认已进入前台再播放 | target 36 走兼容分支，target 37 受完整限制；启动被拒时另记服务启动失败 |
| 暂时性弱网或焦点丢失 | 分别模拟缓冲中断和 `AUDIOFOCUS_LOSS_TRANSIENT` | 保留播放意图；弱网恢复后再缓冲，失去焦点时暂停，重新获准且用户仍想听时再播放 |
| 永久焦点丢失或不可恢复错误 | 触发终止条件 | 停止播放和网络任务，结束 MediaSession、停止 FGS，释放 WakeLock |
| exact alarm | 以 `USAGE_ALARM` 触发真实闹钟 | 权限和 FGS 满足时，target 37 免 WIU |
| 通知、媒体键恢复 | 分别测试会话仍在和服务已销毁且已接入恢复功能的情况 | 仅查询元数据时不发声；用户明确要求播放时恢复会话和所需服务 |
| 蓝牙与 LE Audio 切换 | 连接、断开并改变输出设备 | 状态和路由一致；不把路由断开统计为 hardening |
| hardening `enable` / `throw` | 对相同场景分别执行 | 静默失败和显式失败路径都有可解释记录 |

线上指标应同时覆盖“用户想听却没有声音”和“用户不再听但资源仍运行”。P90、P99 表示 90% 和 99% 的样本不超过对应数值，用于观察平均值容易掩盖的高耗电会话：

| 指标 | 主要维度 |
| --- | --- |
| 后台播放中断率 | API level、target、入口、FGS 状态、ROM（厂商系统版本） |
| 音频焦点失败率 | `AudioAttributes.usage`（音频用途）、焦点类型、页面可见性、FGS 类型和启动来源 |
| `AudioHardening` 复现记录（授权调试设备） | 包名、入口、实际拦截或放行、partial/full、豁免原因、测试覆盖状态 |
| MediaSession 异常结束 | Player 状态、Session 状态、停止原因、网络 |
| 后台耗电 P90/P99 | 会话时长、网络、路由、offload、设备 |
| 用户手动恢复播放比例 | 页面、通知、媒体键、蓝牙设备 |

小流量发布时我们分别看 target 36 与 37 的中断率。中断率上升，先按播放入口、FGS 启动结果和路由筛选会话。复现后若日志确认系统拦截，再按 partial/full 查基础条件或 WIU。声音停止后耗电反而上升，就查资源释放和重试状态机。

### 后台音频小结

Android 17 后台音频硬化分两级条件：所有应用都需要可见 Activity 或非 `shortService` FGS；target 37 的后台应用还需要带 WIU 的 FGS，真实闹钟可以在满足权限和 `USAGE_ALARM` 时免除 WIU。

我们做应用适配，重点是让播放入口、MediaSession、`mediaPlayback` FGS 和资源生命周期表达同一份用户意图；平台限制播放后，业务也要停掉无效的网络、解码和保活。验收时除了看播放器有没有报错，还要确认声音、焦点、通知、路由和资源释放都解释得通。

## AudioTrack 缓冲、Offload 与设备能力

资格确定后轮到选路径。音频管线按格式、效果、延迟和硬件支持决定走不走 Offload；一旦回退到混音路径，CPU 和 WakeLock 都要重新评估。这一节我们按 AAudio、AudioTrack、Media3 三个入口分别看，再回到功耗验证。

### 音频 Offload 的适用范围

长音频播放的耗电常出现在屏幕关闭之后。用户在听播客、有声书、长视频背景音或语音助手响应时，界面已经不再绘制，但播放器仍可能持续做网络、解码、写入、埋点和 WakeLock 管理。此时继续用 CPU 解码和高频写入，会让本应低占用的任务持续耗电。

Audio offload（音频卸载）解决的就是这类长时间播放的 CPU 参与度问题：平台把音频处理交给专用硬件或 DSP，应用可以一次写入更多数据；硬件 buffer（缓冲区）保存待播放内容后，框架数据管道可以暂停，CPU 因而有机会休眠。低延迟场景走的是另一条路：游戏音效、乐器、语音通话和实时互动仍应关注 AAudio 的低延迟模式、MMAP、缓冲区大小、callback（数据回调）的稳定性与线程调度，详见 1.20 节。

我们要依次完成应用侧的四步：能力探测、接入、验证和小流量发布。AudioFlinger、AAudio 与 MMAP 的机制详见 1.20 节。MediaCodec（编解码接口）、Media3 与播放管线详见 13.11 节。Android 17 后台音频 hardening 见本文前半部分。

### Offload 的适用场景

压缩音频卸载可以减少 CPU 解码工作。应用已经解码成 PCM 时，卸载输出并不会省掉这段解码，重点测写入线程的唤醒次数和 CPU 空闲时间。我们判断一个场景值不值得开 Offload，一般看三个特征：播放时间长、屏幕关闭或界面参与少、媒体格式和设备硬件支持 offload。只满足其中一项，收益可能被兼容代价抵消。

| 场景 | 建议策略 | 判断依据 | 不适合的原因 |
| --- | --- | --- | --- |
| 音乐、播客、有声书锁屏播放 | 优先评估 Offload | 长时间连续播放，用户对毫秒级延迟不敏感 | 倍速、跳过静音、音效处理可能限制 Offload |
| 长视频后台音频 | 可小流量验证 | 屏幕关闭后画面不再参与，音频仍持续 | 视频前台播放时显示和解码成本常高于音频成本 |
| 短音效、按钮声、提示音 | 禁用 | 播放时间短，创建和切换成本占比高 | CPU 省电收益太小，延迟稳定性更要紧 |
| 游戏、乐器、K 歌、实时语音 | 禁用 | 需要低延迟和稳定 callback | Offload 面向省电，不面向低延迟 |
| Assistant（系统语音助手）回复音频 | 短回复优先保证时延，长回复单独测功耗 | Android 17 的助手音量流与后台资格要分开判断 | `USAGE_ASSISTANT` 不符合 `AudioTrack.Builder` 的媒体卸载条件 |
| 闹钟、提醒 | 按 `USAGE_ALARM` 单独处理 | 与后台音频 hardening 的豁免相关 | 不应把媒体播放伪装成 alarm usage |

Media3 文档的建议与此一致：短音频或亮屏播放时，音频通常不是主要耗电项；长时间、屏幕关闭后的播放可以评估 ExoPlayer audio offload。官方同时说明设备和格式支持会变化，Offload 会限制变速、跳过静音等效果能力，所以光看 API level 下不了结论。

<!-- gracker-diagram: a278-08-offload-versus-low-latency -->
![长时省电路径与实时低延迟路径按需求选择](../../assets/diagrams/ch25/a278-08-offload-versus-low-latency.png)

图：Android 17 CDD §5.5.4 要求，声明支持 MMAP PCM offload 的设备，缓冲区至少能容纳 5 秒的 48 kHz、立体声、16 位 PCM 音频。每条流的实际缓冲深度或播放时延，单凭这条要求推不出来。

### AAudio Power Saving Offloaded 的探测流程

`AAUDIO_PERFORMANCE_MODE_POWER_SAVING_OFFLOADED` 从 API 36 起可用，只支持输出流。API 36 也为 AAudio 公开了 MP3、AAC LC、AAC HE V1/V2、AAC ELD、AAC xHE 和 Opus 等压缩格式。

Android 17 CDD 强烈建议支持音频卸载的设备为 AAC、MP3、Opus 和 PCM 提供卸载，但不保证每种格式都可用。对于声明支持 MMAP PCM（未压缩采样数据）offload 的设备，要求更具体。CDD §5.5.4 以同一混音端口同时带有 `AUDIO_OUTPUT_FLAG_COMPRESS_OFFLOAD` 和 `AUDIO_OUTPUT_FLAG_MMAP_NOIRQ` 为准。声明这项能力的设备至少要支持 16 位 PCM，覆盖 44.1 kHz 和 48 kHz 下的单声道与立体声。

与普通 `AAUDIO_PERFORMANCE_MODE_POWER_SAVING` 相比，offloaded 模式允许应用在短时间内写入数秒音频数据；数据进入硬件缓冲区后，应用播放线程和框架数据管道可以暂停。这里的“数秒”来自 NDK 接口说明，具体缓冲深度以设备为准。

我们给 builder（流配置构建器）填的是准备写进流里的格式、采样率和声道掩码。比如源文件是 AAC，应用已经解码成 PCM，就按 PCM 探测。流打开成功，拿到的模式也可能和请求的不同，要用 `AAudioStream_getPerformanceMode(stream)` 读取实际模式。

示例是 API 36 起可用的探测骨架，其中 `AAudioStreamBuilder_setChannelMask()` 从 API 32 起可用。原生库若还要在 API 31 上加载，仅在 Java 层判断版本保护不了新函数符号。API 37 的 flush 扩展也有同样的问题。

按 [NDK 新 API 指南](https://developer.android.com/ndk/guides/using-newer-apis)，可以显式启用弱引用，在原生调用点用 `__builtin_available` 检查版本，或动态查找符号并在不可用时回退。弱引用默认关闭，启用后即使漏链所需的库，构建和版本检查也可能通过，调用时却会崩溃。要核对链接配置，在目标版本上测试。移植代码时还要防止构建脚本误判 API 可用，别关掉 `-Werror=unguarded-availability`。弱引用只解决符号缺失，旧设备上连库都不存在时仍要动态加载。

```c
bool openOffloadProbe(
        aaudio_format_t format,
        int32_t sampleRate,
        aaudio_channel_mask_t channelMask) {
    AAudioStreamBuilder* builder = NULL;
    if (AAudio_createStreamBuilder(&builder) != AAUDIO_OK) {
        return false;
    }

    AAudioStreamBuilder_setDirection(builder, AAUDIO_DIRECTION_OUTPUT);
    AAudioStreamBuilder_setUsage(builder, AAUDIO_USAGE_MEDIA);
    AAudioStreamBuilder_setFormat(builder, format);
    AAudioStreamBuilder_setSampleRate(builder, sampleRate);
    AAudioStreamBuilder_setChannelMask(builder, channelMask);
    AAudioStreamBuilder_setPerformanceMode(
            builder,
            AAUDIO_PERFORMANCE_MODE_POWER_SAVING_OFFLOADED);

    AAudioStream* stream = NULL;
    const aaudio_result_t result =
            AAudioStreamBuilder_openStream(builder, &stream);

    bool granted = false;
    if (result == AAUDIO_OK) {
        granted = AAudioStream_getPerformanceMode(stream)
                == AAUDIO_PERFORMANCE_MODE_POWER_SAVING_OFFLOADED;
        AAudioStream_close(stream);
    }
    AAudioStreamBuilder_delete(builder);
    return granted;
}
```

这个返回值只说明探测流本身拿到了 offloaded 模式，正式播放器还要接着处理打开失败、断开、路由变化和常规播放路径回退，并记录 `result`、实际模式、格式、采样率、声道、设备路由和播放器功能开关。示例为了演示探测流程立即关闭了 `stream`；产品代码应在正式创建路径中记录结果，省得额外再建一条探测流。

<!-- gracker-diagram: a278-09-aaudio-probe-request-and-actual-mode -->
![AAudio 请求 Offload 后读取实际 performance mode](../../assets/diagrams/ch25/a278-09-aaudio-probe-request-and-actual-mode.png)

图：示例立刻 close 仅展示探测；正式创建时记录实际模式，避免额外开流干扰能力与资源。

API 36 起，`AAudioStreamBuilder_setPresentationEndCallback()` 可以为卸载输出流注册结束回调。调用 `AAudioStream_requestStop()` 后，系统和硬件中排队的数据播完才会触发回调，提前关闭流就收不到。设置了数据回调时，两者共用框架的实时线程，别在里面阻塞；否则结束回调所在的框架线程未必是实时线程。

API 37 的 `AAudioStream_flushFromFrame()` 可以从指定帧开始丢弃已写入但尚未播放的数据。开流前给 builder 设置 offloaded 性能模式、格式、采样率和声道掩码，再查 `AAudio_getFlushFromFrameSupport(builder)`。只有支持位包含 `AAUDIO_FLUSH_FROM_FRAME_SUPPORTED`，且实际打开的是卸载输出流，才尝试按位置 flush。

比如直接写入 AAC，即使开流后确认拿到了 offloaded 模式，在 r1 上也查不到按位置 flush 支持。`AudioStream::getFlushFromFrameSupport()` 先校验配置，只为线性 PCM 卸载输出继续查询。若改为应用解码后写 PCM，就要拿实际写入的 PCM 参数重新查，AAC 的结果沿用不了。

flush 返回前不要写入，以免数据损坏。用数据回调的流，返回后也要从回调补数据，别再对同一条流调用 `AAudioStream_write()`。用 `inOutPosition` 传入目标帧，返回后先看结果码：

- `AAUDIO_OK`：从回写的实际位置继续写，原来的流结束标记已重置。流仍在播放且余量很小时要立即补写，避免 underrun。
- `AAUDIO_ERROR_OUT_OF_RANGE`：先查目标是否在 0 到 `AAudioStream_getFramesWritten(stream)` 之间。即使在范围内，要求 `AAUDIO_FLUSH_FROM_FRAME_ACCURATE` 时也可能回退不到精确位置。失败时位置可能保持原值，也可能变成建议值，别用它更新播放断点。
- `AAUDIO_ERROR_UNIMPLEMENTED` 表示设备不支持。`AAUDIO_ERROR_ILLEGAL_ARGUMENT` 要查输出流类型和精度参数。`AAUDIO_ERROR_DISCONNECTED` 要按断流处理，原流别再补写。

<!-- gracker-diagram: a278-10-flush-result-before-coordinate-update -->
![按位置 flush 先验能力并串行，再看结果码](../../assets/diagrams/ch25/a278-10-flush-result-before-coordinate-update.png)

图：AAudio 准确 flush 失败时可返回 OUT_OF_RANGE 并建议另一位置；AudioTrack 的错误码与异常各有各的契约，不混用。

### AudioTrack Offload 在 API 37 新增的接口

用 Java 建轨时，我们先区分“设备支持这种格式”和“这次确实建成了卸载音轨”。`AudioTrack.Builder.setOffloadedPlayback(true)` 从 API 29 起可用，公开契约要求 `USAGE_MEDIA`。不要为了卸载把助手回复或闹钟改报成媒体。r1 的 `build()` 还会拒绝同时请求卸载和 `PERFORMANCE_MODE_LOW_LATENCY`，抛出 `UnsupportedOperationException`。

能力查询用建轨时的 `AudioFormat` 和 `AudioAttributes`。API 31–32 可用 `AudioManager.getPlaybackOffloadSupport()`；该方法在 API 33 弃用，改用 `AudioManager.getDirectPlaybackSupport()`。新接口返回位掩码，要检查 `DIRECT_PLAYBACK_OFFLOAD_SUPPORTED`，只支持码流直通（`DIRECT_PLAYBACK_BITSTREAM_SUPPORTED`）也会返回非零值。查到支持是一回事，此刻有没有可用的硬件资源是另一回事。建轨失败时要能回退到普通播放路径，成功后查实例的 `isOffloadedPlayback()`（API 29 起）。

至于 Android 17 新增的接口，它们分别记录原始编解码格式、统计写入的音频帧和按位置 flush，都测量不了 DSP 的实际工作量或耗电。

下表按接口列出适用范围，以及每个接口能回答和回答不了的问题。

| API | 适用范围 | 能回答的问题 | 不能回答的问题 |
| --- | --- | --- | --- |
| `AudioTrack.Builder.setCodecProvenance()` / `getCodecProvenance()` | API 37，配置阶段写入，实例上读取 | 原始内容的 codec media type（编解码格式 MIME 类型）；未设置时返回空字符串 | 不会替应用检测 codec，也不能证明当前走 DSP 或 offload |
| `getWrittenFramesCount()` | API 37，已初始化的 `MODE_STREAM`；未初始化或 `MODE_STATIC` 会抛出 `IllegalStateException` | 从零开始累计成功写入的帧数，按位置 flush 成功后更新到返回位置 | 不是渲染位置，`pause()`、`stop()` 和普通 `flush()` 都不会重置它 |
| `getFlushWrittenFramesFromPositionSupport(format, attributes)` | API 37，创建 offload `AudioTrack` 前查询 | 给定 `AudioFormat` / `AudioAttributes` 创建的 offload track 是否支持按位置 flush | 不能保证所有设备、所有格式都支持 |
| `flushWrittenFramesFromPosition(positionInFrames, accuracy)` | API 37，只允许 offload mode | 从指定写入 frame 附近丢弃已写入但未播放的数据，返回实际 flush 位置 | 不是普通 PCM `AudioTrack` 的通用 seek API |

应用在 Builder 中设置 codec provenance。例如，原始内容是 Dolby Atmos 的 E-AC3 JOC，写入 `AudioTrack` 前已经转成了其他格式。这时可以用 `MediaFormat.MIMETYPE_AUDIO_EAC3_JOC` 标明原始格式，供框架和音频 HAL 选择空间音频渲染器时参考。传入 `null` 或无效的媒体类型会抛出 `IllegalArgumentException`。读回的是应用填写的值，系统不会用这个接口探测当前的编解码器。

创建 offload `AudioTrack` 前，用这条音轨的 `AudioFormat` 和 `AudioAttributes` 查询能否按位置 flush。返回的 support bitmask（支持位掩码）用二进制位表示能力。值为 `0` 就跳过这项操作；即使掩码包含 `FLUSH_WRITTEN_FRAMES_SUPPORTED`，也不保证每次都能从指定位置丢弃数据。

r1 的 `AudioPolicyManager` 只为线性 PCM 卸载查询这项能力。选用 MMAP PCM offload 且输出设备有匹配配置时，才会返回支持。传统 PCM 卸载路径暂未启用按位置 flush。

为什么不直接试一次？看传统后端的 `AudioTrack::flushFromFrame()`：参数合法时，`BEST_EFFORT` 可以返回成功，但返回位置仍是写入末尾，这次调用没有丢弃任何排队的帧。该分支还没接通 HAL 的回退操作。切歌时要比较目标位置、调用前的写入末尾和返回位置，有没有抛异常只能作参考。

调用 `flushWrittenFramesFromPosition()` 时，`positionInFrames` 必须位于 0 到 `getWrittenFramesCount()` 之间。`FLUSH_FROM_ACCURACY_BEST_EFFORT` 允许系统选择不小于目标的位置；`FLUSH_FROM_ACCURACY_EXACT` 要求从目标位置开始。普通 `flush()` 只对已暂停或已停止的 `MODE_STREAM` 音轨生效。按位置 flush 可以在播放中调用，但要等它返回才能继续写入。成功后从返回的位置续写。若 Track 仍在播放且剩余数据很少，要立即补写，避免 underrun。

按位置 flush 成功还会重置之前用 `setOffloadEndOfStream()` 声明的流尾。切歌时别沿用旧的结束标记。要声明新的流尾，等最后一块数据写完，在写入线程上调用该方法。它从 API 29 起可用，要求已初始化的 offload Track 处于 `PLAYSTATE_PLAYING`；r1 还要求已注册 `StreamEventCallback`，否则抛出 `IllegalStateException`。

排查 `flushWrittenFramesFromPosition()` 失败时，把能力查询结果和这次调用的异常分开记录：

- 在 r1 的 MMAP 路径上，如果精确 flush 的目标早于可安全回退的位置，AAudio 会返回 `AAUDIO_ERROR_OUT_OF_RANGE`。原生层把它转成 `BAD_VALUE`，JNI 随即抛出 `IllegalArgumentException`。Java 端要捕获这个异常，别等方法返回 `ERROR_BAD_VALUE`。`accuracy` 无效或位置参数越界也可能触发同一异常。
- 非 offload 或未初始化时抛出 `IllegalStateException`。Android 17 的 API 参考还列出一种触发条件：精确模式下，目标位置早于已渲染位置或晚于已写入位置。排查时把这三个位置和设备构建版本一起记下来。
- 设备不支持时，API 约定抛出 `UnsupportedOperationException`。r1 的 JNI 也会把 `flushFromFrame()` 返回的其他非 `BAD_VALUE` 错误映射成这个异常。如果建轨前查到支持，别凭一次异常就把整款机型判为不支持，先核对路由和断流记录。

需要区分三种坐标：

- `getWrittenFramesCount()` 是应用写入坐标。
- `flushWrittenFramesFromPosition()` 返回新的写入坐标。
- `getTimestamp(AudioTimestamp)` 返回 `true` 时，才有这次查询的帧位置和时间估计。这一帧可能已经呈现，也可能只是系统承诺会呈现。返回 `false` 时传入的对象保持原值，别把上次的结果记成本次进度。

刚开播或切换路由时，时间戳可能暂时不可用，有些路由始终不提供。r1 的 `AudioTrackMmap` 在底层暂时拿不到时间戳时，还可能用当前时间配上次报告的帧位置并返回成功。先看连续几次采样的帧位置有没有前进，单凭时间在走说明不了问题。音频时钟稳定后，API 文档建议每隔 10 秒到 1 分钟查一次，没必要逐次写入都查。长时间播放还要处理 `AudioTimestamp.framePosition` 低 32 位的回绕。

断点续播和 seek（跳转）以媒体时间线为准。即使手里有写入位置和时间戳，它们和用户已经听到的位置也是两回事。

这些 API 在四类场景中各有用途：

- 有声书断点续播：记录媒体时间线上的续播点、已写入 frame、实际 flush 位置，避免章节跳转后重复播放或少播。
- 切歌和 seek：在 offload buffer 较深时，把“业务目标位置”和“系统实际 flush 位置”都上报，方便定位误差。
- 广告插入：广告前后切换时确认原内容 buffer 是否已丢弃，避免广告后串音。
- 线上兼容：按 support bitmask 和异常类型分组统计，识别只在某些设备、格式或蓝牙路由上失败的组合。

### Media3 / ExoPlayer 如何映射到平台 Offload

Media3 1.2.0 把卸载偏好移到了 `TrackSelectionParameters.AudioOffloadPreferences`。这个类和 `setAudioOffloadPreferences()` 都标有 `@UnstableApi`。升级时要核对库版本，别把旧版实验接口和下面的写法混用。

默认关闭卸载。示例选 `AUDIO_OFFLOAD_MODE_ENABLED`，只在 renderer（负责解码或输出的组件）和所选轨道组合支持时启用。若改用 `AUDIO_OFFLOAD_MODE_REQUIRED`，找不到兼容组合时就不会选中任何轨道。要保留普通播放的机会，就用示例里的模式，再从播放器事件和实际音轨确认结果。

```kotlin
val audioOffloadPreferences = AudioOffloadPreferences.Builder()
    .setAudioOffloadMode(AudioOffloadPreferences.AUDIO_OFFLOAD_MODE_ENABLED)
    .setIsGaplessSupportRequired(true)
    .build()

player.trackSelectionParameters = player.trackSelectionParameters
    .buildUpon()
    .setAudioOffloadPreferences(audioOffloadPreferences)
    .build()
```

`setIsGaplessSupportRequired(true)` 限制的是哪些音频可以卸载。对需要 gapless（无缝衔接）的音频，设备得支持卸载时无缝切换；所选音频本来就不需要无缝衔接时，这个条件不会阻止卸载。它不会把普通曲目变成无缝播放。Media3 1.2.0 的版本说明还提到，该版本因切歌后的位置问题，在 API 33 之前禁用了卸载时的无缝支持。不同产品的取舍也不同：

- 音乐更在意 gapless；
- 播客更常用倍速和跳过静音；
- 有声书更在意章节 seek 和断点续播。

所以我们把发布开关至少按 gapless、倍速、跳过静音、空间音频和蓝牙路由拆开，只留“是否开启 Offload”一档并不够用。

用 `ExoPlayer.addAudioOffloadListener()` 注册 `ExoPlayer.AudioOffloadListener`。下面两个回调只在状态变化时触发，Media3 1.2.0 起名称里不再带 `Experimental`。`onOffloadedPlayback()` 跟踪 `AudioTrack.isOffloadedPlayback()` 的变化，`onSleepingForOffloadChanged()` 则告诉我们播放器主循环是否因 offload scheduling（卸载调度）而暂停。主循环在运行时也可能已启用 Offload。监听器标有 `@UnstableApi`，升级 Media3 时要核对接口；没有收到回调时别直接记成关闭。

<!-- gracker-diagram: a278-12-media3-preference-offload-and-sleep -->
![Media3 偏好、实际 Offload 与主循环休眠分别观察](../../assets/diagrams/ch25/a278-12-media3-preference-offload-and-sleep.png)

图：Offload 状态与休眠状态是不同信号；升级库后核对事件语义，缺失时记 unknown 即可。

### 功耗收益怎么验证

同一段内容播完，我们先看两组实际走了什么路径。如果实验组请求了卸载却回退到普通播放，把这次回退单独记下来。两组都走普通路径，比较不出卸载的收益。再把同一会话的 CPU 时间、线程唤醒、电量和播放体验对齐。缓冲深度和播放状态需要播放器提供相应的跟踪标记或日志，别指望 Perfetto 默认就能采到。

| 指标 | 采集方式 | 看什么 | 解释边界 |
| --- | --- | --- | --- |
| 应用 CPU 时间 | `/proc/<pid>/stat`（`pid` 是进程 ID）、Perfetto `sched`、线上线程 CPU 采样 | offload 组的解码与写入线程 CPU 时间是否下降 | 不能和网络、埋点、歌词线程混在一起算 |
| 音频线程唤醒 | Perfetto 的 ftrace（内核跟踪）调度事件与 `audio` atrace（Android 跟踪标记）类别 | 应用写入线程、AAudio 回调和 AudioFlinger 线程的运行间隔 | 设备路由切换会改变线程形态 |
| CPU 频率与 idle | Perfetto 的 CPU frequency、idle（空闲状态）与 power 数据源 | 屏幕关闭后 CPU 的频率和空闲状态是否变化 | 受后台任务、网络和蓝牙影响 |
| 电量统计 | `dumpsys batterystats` 和系统跟踪 | 播放窗口内按 UID（应用对应的 Linux 用户 ID）估算的耗电、WakeLock、网络和蓝牙活动 | 同一 UID 可能还有其他任务，需要同机 A/B 对照，不能直接归给某条音轨 |
| 播放体验 | 播放中断率、seek 误差、underrun、用户手动重启播放 | 省电组是否引入可感知问题 | 体验指标必须和功耗指标一起看 |

[Android 电量分析指南](https://developer.android.com/topic/performance/power/setup-battery-historian)提醒，Battery Historian（电量统计可视化工具）已不再积极维护。新测试优先用系统跟踪，条件允许时也可以用 Macrobenchmark 的功耗指标或 Power Profiler。`batterystats` 仍可单独导出。

实验组和对照组要使用同一设备、媒体、路由、音量、网络状态、屏幕状态和播放时长。两组的供电方式、Perfetto 录制时长和取样时点也要一致。测电池放电时，重置后断开 USB 供电。如需在播放中抓取快照，可用已授权的无线调试连接，两组保持相同的采集条件。

在专用测试设备上分段执行，每组单独保存文件。`batterystats --reset` 会清除既有统计：

```bash
# 播放前
adb shell dumpsys batterystats --reset
# 开始播放，等目标音轨处于活动状态再取快照
adb shell dumpsys audio > audio.txt
adb shell dumpsys media.audio_flinger > audio_flinger.txt
adb shell dumpsys media_session > media_session.txt
# 完成一次条件固定的播放后再导出
adb shell dumpsys batterystats > batterystats.txt
```

四份导出各答一问：`dumpsys audio` 看 AudioService 的策略与路由，`media.audio_flinger` 看输出线程和 Track 的状态，MediaSession 看播放器向系统公开了什么，batterystats 看播放窗口内的系统统计。Perfetto 另行按同一时钟和播放窗口录制调度、CPU frequency/idle、power、Binder、ActivityManager 和 audio 事件；播放器事件再补上请求模式、实际模式、underrun 与回退原因。设备没提供的事件记为未采到，不要记成零。

### 延迟、音质与兼容性代价

硬件缓冲区里排队的数据越多，切歌时越要确认旧数据丢弃到了哪里。还要逐项检查播放器原先提供的功能，尤其是音效和倍速。

| 代价 | 典型表现 | 处理策略 |
| --- | --- | --- |
| seek / flush 精度差异 | 跳转后重复播放或少播放一段内容 | API 37 用能力查询和实际 flush 位置修正；旧版本按播放器实现选择重建 Track |
| 音效能力受限 | 均衡器、音量归一、空间音频、跳过静音不可用或退回普通混音路径 | 产品能力优先时禁用 offload；省电优先时关闭相关效果 |
| 倍速播放受限 | 非 1.0 倍速时可能退出 offload，或受设备的 speed/pitch（速度/音调）能力与 fallback（参数不受支持时的回退策略）模式约束 | 倍速场景允许回退常规播放路径，单独观测耗电 |
| 蓝牙路由差异 | 某些耳机或车机上 offload 支持变化 | 按输出路由和设备类型分组做小流量验证 |
| HAL（硬件抽象层）差异 | 同一格式在不同 SoC（System on Chip，片上系统）上支持不同 | 不把单一机型结论外推，按设备能力表下发开关 |
| underrun 风险 | flush 后或数据补给慢时出现断续 | flush 成功后立即补数据，监控 underrun 和短写入 |

发布策略可以分成三档：

| 档位 | 条件 | 动作 |
| --- | --- | --- |
| 可开启 | 长音频、屏幕关闭、格式支持、无倍速 / 跳过静音、目标设备 A/B 通过 | 默认启用，保留远程关闭 |
| 小流量开启 | 设备支持但功能组合复杂，例如蓝牙、gapless、章节 seek、广告插入 | 按路由和格式分组验证 |
| 禁用 | 短音效、实时互动、倍速刚需、空间音频刚需、目标设备异常率高 | 使用非卸载的普通播放或低延迟路径 |

复杂功能组合我们先按对应路由和格式完成同机 A/B；未满足体验与功耗阈值的组合继续使用非卸载的普通播放或低延迟路径。

### Assistant 与后台音频的版本交叉

`USAGE_ASSISTANT` 从 API 26 起就能标记助手回复等音频用途。Android 17 为助手应用使用这一用途的播放提供专用音量流，用户可以分别调节助手和普通媒体的音量。

`MODE_ASSISTANT_CONVERSATION` 从 API 36.1 起可用。兼容 Android 16 时，`SDK_INT == 36` 分不出 36.0 和 36.1；在 API 36 及以上，检查 `Build.VERSION.SDK_INT_FULL >= Build.VERSION_CODES_FULL.BAKLAVA_1`。获准管理助手音频的应用可用这个模式标记交互式助手会话，方便系统在回复前后或连接蓝牙外设时把音量操作交给助手音量流。普通播放器不要用这个模式切换音量流。

在 r1 上，如果 `setMode()` 调用后模式没变，先查 `AudioService` 的权限拒绝日志。通过音频设置权限检查后，`manageAssistantAudioPermission()` 开启时还要求 `MANAGE_ASSISTANT_AUDIO`（签名或角色权限）；关闭时要求 `MODIFY_AUDIO_SETTINGS_PRIVILEGED` 或 `MODIFY_AUDIO_ROUTING`。缺少相应权限时，服务会记录警告并返回。

排查助手回复时，我们分开看这三件事：

- 音量线：是否使用 `USAGE_ASSISTANT`，应用是否属于可使用 `MODE_ASSISTANT_CONVERSATION` 的 Assistant 集成。
- 后台线：退后台或锁屏后是否满足 Android 17 后台音频 hardening、FGS 与 WIU 规则，见本文前半部分。
- 省电线：短回复优先保证延迟和可打断性。长回复按实际助手路由测功耗；助手应用户要求播放音乐时，再按媒体用途评估卸载。

### 线上监控与远程关闭

Offload 接入必须能远程关闭并回到普通播放路径。播放器至少为每次播放会话记录一条汇总事件和若干状态变更事件，让线上数据回答四个问题：应用是否请求、系统是否满足、为何回退、体验是否变差。按实验组分别看会话耗电的 P90 和 P99。

| 字段 | 示例 | 用途 |
| --- | --- | --- |
| `offload_requested` | true / false | 区分实验组和对照组 |
| `offload_actual_mode` | AAudio 实际 performance mode、`AudioTrack.isOffloadedPlayback()` 或 Media3 的 offloaded / non-offloaded / unknown | 判断实际路径；PCM 也可能 offload，不能用 `PCM` 表示未启用 offload |
| `api_family` | `Media3` / `AudioTrack` / `AAudio` | 区分播放器入口 |
| `format` | MIME、sample rate、channel count、bitrate | 分析格式支持差异 |
| `route` | speaker、wired、Bluetooth、car | 分析输出设备差异 |
| `codec_provenance` | API 37 返回字符串或空 | 辅助分析配置来源，不能当作 offload 证据 |
| `flush_support` | API 37：AudioTrack 或 AAudio 的能力位掩码，未查询记 unknown | 分开记录不支持和未查询 |
| `flush_result` | 成功时的实际帧位置；失败时记录 Java 异常类型或 AAudio 返回码 | 对照目标位置；建议位置单独记，不计作成功 |
| `fallback_reason` | unsupported format、effect enabled、speed changed、route changed | 按回退原因控制开关 |
| `power_bucket` | offload_on / offload_off / disabled_by_config | 标记实验分组并关联耗电 P90 / P99 |

我们建议远程开关按“功能组合”设计，单个布尔值不够用：

- `audio_offload_enabled`：总开关，异常时一键关闭。
- `audio_offload_bluetooth_enabled`：蓝牙单独开关。
- `audio_offload_gapless_required`：音乐类应用单独控制。
- `audio_offload_speed_policy`：按设备的 speed-change offload 能力选择保留或退出 offload。
- `audio_offload_flush_api37_enabled`：在 API 37 上，先确认当前配置支持按位置 flush，再小流量验证精确模式。
- `audio_offload_assistant_long_response_enabled`：若为助手长回复单独做功耗实验，保留真实用途，别用这个开关把 `USAGE_ASSISTANT` 强改成 `USAGE_MEDIA`。

远程关闭条件我们要提前确定：后台播放中断率、seek 误差投诉、underrun 或手动重启播放比例上升，以及异常集中在单一设备族时，都应让对应组合回到普通播放路径。省电收益要建立在不损伤播放体验的前提上。

### 扩展：DSP Offload、Sound Dose 与 HAL 差异

DSP offload 改变音频数据经过的处理路径，音量安全、Sound Dose（累计声音暴露剂量）、路由和空间音频规则照样适用；从 `getCodecProvenance()` 或 offload 生效状态也推不出这些能力是否启用。验证时我们检查系统音量行为、路由切换、空间化状态和长时播放告警，出现异常后再查 AudioFlinger、audio policy（音频策略）与 HAL 日志。

设备清单可按 SoC、Android 构建、音频 HAL、输出路由、格式、DRM（数字版权管理）、蓝牙 codec 和空间音频状态组织。高通、联发科、Tensor 或 OEM（设备厂商）定制路径只是分组维度；结论只适用于已经完成同条件测试的组合。

### Offload 小结

音频 Offload 的目标是降低长时间播放的耗电，低延迟场景应使用相应的实时音频路径。接入时我们把请求模式、实际模式、设备能力、播放器功能和用户体验放在同一套指标里：

- AAudio 用 `AAudioStream_getPerformanceMode(stream)` 确认实际模式；
- AudioTrack 在 API 37 上用 support bitmask 查按位置 flush 的能力，调用成功后再看实际 flush 位置。codec provenance 只记录应用声明的原始格式；
- Media3 用 `AudioOffloadPreferences` 表达偏好，再由平台决定是否满足。

上线前我们做同机 A/B，线上保留远程关闭能力。CPU 时间、线程唤醒、batterystats 和播放体验同时满足验收阈值后，Offload 才进入可发布状态。

## 全文小结

排查后台音频，我们先看 Activity 是否可见。不可见时，检查前台服务是否合格，再按 target 和豁免条件核对 WIU。确认播放资格后，再根据时延、功能和功耗要求选择普通混音、低延迟或 Offload 路径。无论哪一层出了问题，都要按停止原因清理无效的网络请求和解码任务，释放不再需要的 WakeLock，停止不再需要的服务。发布验证应把入口、MediaSession、FGS、实际音频路径、路由和单位会话功耗放到同一条时间线上。

## 参考资料

- [Background audio hardening | Android Developers](https://developer.android.com/about/versions/17/changes/bg-audio)
- [Behavior changes: Apps targeting Android 17 or higher | Android Developers](https://developer.android.com/about/versions/17/behavior-changes-17)
- [Background playback with a MediaSessionService | Android Developers](https://developer.android.com/media/media3/session/background-playback)
- [Manage audio focus | Android Developers](https://developer.android.com/media/optimize/audio-focus)
- [Battery consumption | Android media | Android Developers](https://developer.android.com/media/media3/exoplayer/battery-consumption)
- [`HardeningEnforcer.java` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/HardeningEnforcer.java)
- [`AudioManagerShellCommand.java` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/AudioManagerShellCommand.java)
- [`AudioManager.java` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/media/java/android/media/AudioManager.java)
- [`AudioService.java` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/AudioService.java)
- [`MediaFocusControl.java` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/MediaFocusControl.java)
- [`Tracks.cpp` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/services/audioflinger/Tracks.cpp)
- [`LeAudioService.java` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/android/app/src/com/android/bluetooth/le_audio/LeAudioService.java)
- [`codec_manager.cc` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/bta/le_audio/codec_manager.cc)
- [Perfetto | Android Developers](https://developer.android.com/tools/perfetto)
- [dumpsys | Android Developers](https://developer.android.com/studio/command-line/dumpsys)
- [Android NDK AAudio reference](https://developer.android.com/ndk/reference/group/audio)
- [AudioTrack API reference](https://developer.android.com/reference/android/media/AudioTrack)
- [`AAudio.h` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/include/aaudio/AAudio.h)
- [`AudioTrack.java` | AOSP `android-17.0.0_r1`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/media/java/android/media/AudioTrack.java)
- [AudioTrack.Builder：设置原始编解码格式](https://developer.android.com/reference/android/media/AudioTrack.Builder#setCodecProvenance(java.lang.String))
- AOSP `android-17.0.0_r1`：[WakeLock 的持有与释放](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/os/PowerManager.java#4244)、[按位置 flush 的能力查询](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/services/audiopolicy/managerdefault/AudioPolicyManager.cpp#10190)
- AOSP `android-17.0.0_r1`：[AudioTrackMmap](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaudioclient/AudioTrackMmap.cpp#252)、[AAudio 安全回退位置](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/client/AudioStreamInternalPlay.cpp#742)、[原生错误码转换](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/utility/AAudioUtilities.cpp#71)、[JNI 异常映射](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/jni/android_media_AudioTrack.cpp#1517)
- [Android 17 CDD §5.5.4：Audio Offload](https://source.android.com/docs/compatibility/17/android-17-cdd#554_audio_offload)
- [Media3 播放恢复回调](https://developer.android.com/reference/androidx/media3/session/MediaSession.Callback)与 [1.9.0 版本说明](https://developer.android.com/jetpack/androidx/releases/media3#1.9.0)
- [系统日志读取限制](https://developer.android.com/reference/android/Manifest.permission#READ_LOGS)、[r1 的 DUMP 与 READ_LOGS 权限](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/res/AndroidManifest.xml#5771)、[logcat 选项](https://developer.android.com/tools/logcat)与 [r1 的非阻塞导出](https://android.googlesource.com/platform/system/logging/+/refs/tags/android-17.0.0_r1/logcat/logcat.cpp#385)
- [Android 17 的助手专用音量流](https://developer.android.com/about/versions/17/features#assistant-volume)、[音频用途](https://developer.android.com/reference/android/media/AudioAttributes#USAGE_ASSISTANT)、[会话模式](https://developer.android.com/reference/android/media/AudioManager#MODE_ASSISTANT_CONVERSATION)与 [r1 的模式权限检查](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/core/java/com/android/server/audio/AudioService.java#7480)
- [后台启动前台服务](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)、[Android 14 前台服务类型及权限](https://developer.android.com/about/versions/14/changes/fgs-types-required)、[媒体播放服务](https://developer.android.com/develop/background-work/services/fgs/service-types#media)、[Android 15 开机广播限制](https://developer.android.com/about/versions/15/behavior-changes-15#fgs-boot-completed)与[焦点资格](https://developer.android.com/about/versions/15/behavior-changes-15#audio-focus)
- [精确闹钟授权](https://developer.android.com/develop/background-work/services/alarms)、[WakeLock 持有与释放](https://developer.android.com/develop/background-work/background-tasks/awake/wakelock/best-practices)、[系统完整版本号](https://developer.android.com/reference/android/os/Build.VERSION#SDK_INT_FULL)与[Android 16 次版本](https://developer.android.com/reference/android/os/Build.VERSION_CODES_FULL#BAKLAVA_1)
- [Media3 ExoPlayer track selection](https://developer.android.com/media/media3/exoplayer/track-selection)
- [Media3 `ExoPlayer.AudioOffloadListener`](https://developer.android.com/reference/androidx/media3/exoplayer/ExoPlayer.AudioOffloadListener)
- [MediaSessionService 前台超时](https://developer.android.com/reference/androidx/media3/session/MediaSessionService#setForegroundServiceTimeoutMs(long))、[Media3 1.2.0 卸载接口迁移](https://developer.android.com/jetpack/androidx/releases/media3#1.2.0)、[卸载模式](https://developer.android.com/reference/androidx/media3/common/TrackSelectionParameters.AudioOffloadPreferences)、[无缝与变速条件](https://developer.android.com/reference/androidx/media3/common/TrackSelectionParameters.AudioOffloadPreferences.Builder)、[选择参数](https://developer.android.com/reference/androidx/media3/common/TrackSelectionParameters.Builder)和 [ExoPlayer 监听器注册](https://developer.android.com/reference/androidx/media3/exoplayer/ExoPlayer)
- [AudioManager 直接播放能力](https://developer.android.com/reference/android/media/AudioManager#getDirectPlaybackSupport(android.media.AudioFormat,%20android.media.AudioAttributes))、[AudioTrack 卸载要求](https://developer.android.com/reference/android/media/AudioTrack.Builder#setOffloadedPlayback(boolean))与 [AudioTimestamp 帧位置](https://developer.android.com/reference/android/media/AudioTimestamp#framePosition)
- AOSP `android-17.0.0_r1`：[AAudio 参数校验](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/core/AAudioStreamParameters.cpp#231)、[MMAP 选择与回退](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/core/AudioStreamBuilder.cpp#194)、[按位置 flush 的预检](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaaudio/src/core/AudioStream.cpp#832)与[传统 AudioTrack 的回退限制](https://android.googlesource.com/platform/frameworks/av/+/refs/tags/android-17.0.0_r1/media/libaudioclient/AudioTrack.cpp#1040)
- AOSP `android-17.0.0_r1`：[LE Audio 目标时延等级](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/bta/le_audio/le_audio_types.h#340)与[配置应用](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/refs/tags/android-17.0.0_r1/system/bta/le_audio/devices.cc#464)
