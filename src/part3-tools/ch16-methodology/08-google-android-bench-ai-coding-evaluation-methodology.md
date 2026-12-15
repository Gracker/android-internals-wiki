---
title: Google Android Bench：AI 编码能力评测方法论
chapter: '16.8'
section: '16.8'
status: finalized
last_body_apply_at: '2026-10-05T15:21:20+08:00'
last_review_finalize_at: '2026-10-05T18:10:00+08:00'
last_idle_audit_at: '2026-12-15T10:39:56+08:00'
applicable_versions: Android Bench 2.0 方法页与 2026-12-02 长周期任务榜；1.0 首发及 Harbor 公开任务系列（revision 5，version 2.0.3，tag v1.3.0）；Android 17 / API 37 为上限
last_verified: '2026-12-15'
last_verified_against: Android Bench 2.0 和 1.0 方法页、排行榜、更新记录和首发博客；Harbor Hub revision 5 / version 2.0.3 / tags latest、v1.3.0；归档 commit 65a86bf41e45dde517a65d6e65a6dc7cdd2063ea 的技术报告、指南、评分、验证与状态汇总源码
confidence: high
last_source_verified_at: '2026-12-15'
verification_scope_note: '按榜单逐题明细核对类别和通过次数，复算加权得分与通过率示例。归档验证器的结论仅适用于所列提交。未运行 Docker、KVM、AVD 或模型 API，未复现官方评测。'
sources:
- type: official
  path: https://developer.android.com/bench/methodology/2
- type: official
  path: https://developer.android.com/bench
- type: official
  path: https://developer.android.com/bench/methodology/1
- type: official
  path: https://developer.android.com/bench/changelog
- type: official
  path: https://android-developers.googleblog.com/2026/03/elevating-ai-assisted-androi.html
- type: source
  path: https://github.com/android-bench/android-bench/tree/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea
- type: source
  path: https://github.com/android-bench/android-bench/blob/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea/docs/tech_report.md
- type: source
  path: https://github.com/android-bench/android-bench/blob/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea/docs/guide.md
- type: dataset
  path: https://hub.harborframework.com/datasets/android-bench/android-bench/latest
tags:
- android-bench
- ai-evaluation
- coding-agent
- methodology
related_chapters:
- '16.5'
- '16.1'
---

# Google Android Bench：AI 编码能力评测方法论

Android Bench 的分数取决于任务集、运行框架、验证器和统计口径。我们拿到一份成绩，先核对这几项，再看分数。截至 2026-12-15，Google 在[官方排行榜](https://developer.android.com/bench)上分开列出 2.0 的 30 个长周期任务和 1.0 的 100 个任务。页面底部的「1.0 dataset on Harbor Hub」指向公开的 100 个任务。Harbor Hub 标出的 revision 5、version `2.0.3` 和标签 `latest`、`v1.3.0` 都属于这个数据包；单凭版本号里的 2 判断不了它是不是 Android Bench 2.0。`latest` 指向的版本会变，所以我们复现时保存具体的 revision、任务清单和镜像清单。

## Android Bench 测量什么

Android Bench 是 Google Android Developers 面向 Android 工程任务的基准评测，评的是模型和编码代理在已有工程环境里完成 Android 任务的能力。我们读它的分数时，读到的是这个能力，而不是 AOSP、kernel 或某个 Android 版本的实现质量。

当前官方方法页把 Android Bench 2.0 定位为长周期移动工程评测。它关注多天级任务：从视觉稿创建应用、迁移依赖和架构、实现平台能力、把跨平台应用转换为原生 Android。首版 Android Bench 1.0 则更接近 SWE-bench 形式：给定问题描述和仓库起点，让模型生成一个补丁，再由自动化测试判断是否通过。

2.0 包含从视觉稿创建新应用的 greenfield 任务，从零构建应用也在考察范围内。其分数仍只代表给定任务、环境和验证器下的完成情况；代码可读性、安全、功耗、长期维护及缺少可执行验收条件的架构取舍，只有协议显式检查时才会进入评分。


## 2.0 与 1.0 的差异

Android Bench 2.0 和 1.0 的任务规模、数据公开状态和评分方法都不同，下表把它们放在一起对照。

| 口径 | 任务集 | 主要用途 | 评分特征 |
|---|---|---|---|
| Android Bench 2.0 官方方法页 | 30 个长周期任务，当前数据集私有 | 比较现代编码代理在复杂 Android 工程任务中的能力 | 同时报告 pass rate 和 completion rate |
| Harbor Hub <code>android-bench/<wbr>android-bench</code><br>rev.5 / version 2.0.3<br>tags latest、v1.3.0 | 100 个公开任务，88 个来自 GitHub PR，12 个专家编写 | 在 Harbor 上运行和分析 1.0 任务 | 1.0 榜单报告任务通过比例，复现时还要对齐运行配置 |
| 归档仓库 commit `65a86bf` | 1.0 系列源码、指南、技术报告和评分枚举 | 查验首版实现细节 | 验证结果为 0 或 1，另记诊断状态；首版报告使用 pass@1 |

复现 1.0 的结果，还要核对编码代理的版本、系统指令和工具接口。Google 在 [2026-07-08 的更新记录](https://developer.android.com/bench/changelog)中宣布评测框架已迁移到 Harbor。[1.0 方法页](https://developer.android.com/bench/methodology/1#native-tool-calling-and-system-instructions)也记录了命令接口的变化：首发时用的 v1 代理从 Markdown 代码块里提取 shell 命令，升到 v2 后，模型必须通过服务商的 API 调用 `bash` 工具。沿用旧版系统指令时，模型可能仍把命令写进代码块，这些命令不会执行。

这里的 v1 和 v2 是编码代理的版本号。比较两代 Android Bench 时，1.0 的 pass@1 排名和 2.0 的 completion rate 对应的是两套评分方法，我们分开读。

## 2.0 任务集怎样组成

2.0 到底考什么，我们从任务集的组成看起。[2.0 方法页](https://developer.android.com/bench/methodology/2#taskset-composition)和 2026-12-02 的长周期任务榜都列出 30 个任务，但创建应用和新增功能的任务数不同。

| 任务流 | 方法页 | 榜单 | 方法页列举的任务 | 方法页给出的典型规模 |
|---|---:|---:|---|---|
| App creation | 9 | 10 | 从视觉设计稿创建 Food Vibes 这个内部多屏应用 | 1200～5500 行，20～70 个文件 |
| Migrations | 13 | 13 | 生产应用的库和架构迁移，例如 Retrofit 到 Ktor、RxJava 到 Coroutines、Hilt 到 Koin、Navigation 2 到 Navigation 3 | 200～8200 行，5～294 个文件 |
| New features | 6 | 5 | 在已有代码库里实现平台能力，例如画中画、Wear OS companion sync、桌面小组件、CameraX | 400～2200 行，4～60 个文件 |
| App conversions | 2 | 2 | 将 Flutter 或 React Native 应用转换为 Jetpack Compose 原生 Android 应用 | 完整 UI、导航和持久化 |

要复算某个模型的分类成绩，在榜单点开对应的模型和编码代理组合，按「Per task results」里的「Category」列分组。例如，这期榜单把 9 个 Food Vibes 任务和 1 个使用 OpenLibrary API 的图书搜索应用任务都列在 App creation 下。至于分类差异的原因，两张表本身给不出答案。

2.0 的防污染策略也变了。官方方法页列出四类措施：使用未公开的内部代码库，选择上游仓库里不存在的迁移，选择没有原生 Android 版本的跨平台应用转换，并审计操作轨迹以发现 reward hacking、硬编码输出和外部代码查找。当前 2.0 数据集是私有的，官方仍在评估怎样公开而不造成污染。

这个设计提高了任务真实性，代价是外部更难复现。我们引用 2.0 结果时，把它当作官方排行榜口径下的数字；要自己复现实验，仍需要可获取的数据集、运行环境和验证器。

## 公开 1.0 数据集从哪里来

1.0 的公开数据，我们从 Harbor Hub 的 latest 数据集页面看起：它列出 100 个任务，88 个来自 GitHub pull request（PR，合并请求），12 个由专家编写，用来覆盖公开样本不足的领域。任务来源仓库要求至少有 500 个 GitHub stars；归档技术报告说明，这里的 stars 是项目流行度和质量的粗略指标。

公开数据集的组成如下：

| 维度 | Harbor Hub latest 公布的数据 |
|---|---:|
| 来自 GitHub PR | 88 个任务 |
| 专家编写任务 | 12 个任务 |
| Kotlin | 71% |
| Java | 25% |
| Jetpack Compose UI | 41% |
| View-based layout | 59% |
| 应用项目 | 42% |
| 库项目 | 58% |
| 带 UI 问题截图 | 20 个任务 |
| 小于 27 行的变更 | 46% |
| 27～136 行的变更 | 33% |
| 大于 136 行的变更 | 21%，最大 435 行 |
| patch 中位数 | 32 行 |

这些比例出自 Harbor 当前 README，和归档技术报告的分类统计是两套来源，我们分开引用：后者的结果表使用 Compose 54/100、Library 41/100，而 Harbor 页面报 41% Compose、58% libraries。语言比例 71% 与 25% 也只覆盖页面列出的部分，由它们推不出 Java 占 29%。引用时保留来源、修订与分类定义；这些差异先按原样记录，是否代表任务演变还要另找依据。

归档 User Guide 对有效任务给出三条基本要求。问题描述要清楚，base commit 和 Docker 环境要可复现，测试在 base 上失败、在 canonical/oracle patch（维护者已知正确的标准修改）上通过，并且测试要避开未同步的 UI timing 等易抖动条件。

Oracle 校验需要同时检查 base 失败、标准补丁通过及环境日志；只跑一次标准补丁成功，还谈不上测试稳定。满足这些条件，就支持环境和已编码的验收条件是有效的。它证明不了需求语义被全部覆盖，也证明不了模型补丁和 canonical 实现等价。

<!-- gracker-diagram: ch16-08-03-oracle-controls -->
![有效任务先过负对照与阳性对照](../../assets/diagrams/ch16/ch16-08-03-oracle-controls.png)

图：固定任务环境后，分别验证 base 失败与标准补丁通过，并检查抖动和验收覆盖。标准补丁通过只支持已编码的验收条件；模型实现是否等价、需求语义是否全覆盖，单凭它还判断不了。

## 2.0 怎样执行和验证

我们先看 2.0 的运行环境。Android Bench 2.0 基于 Harbor 运行，每个任务在新的 Docker 容器里执行，模型必须通过结构化工具调用提交 shell 命令。官方方法页要求用支持 KVM 的 CPU 运行硬件加速 AVD，最低配置是 16 个 CPU、72 GB 内存和 500 GB 存储。

换到本地运行公开的 1.0 任务包，我们要看 Harbor Hub 对应版本的 README。revision 5 列出的最低要求是 x86_64、KVM 嵌套虚拟化、8 核、32 GB 内存和 120 GB 可用磁盘空间（存放任务镜像）。如果用归档仓库的旧工具，首次在本地构建镜像还要预留时间、内存和磁盘空间。归档指南提醒，在 Apple Silicon 上构建镜像需指定 `--arch linux/amd64`；macOS 下 Docker 缺少 KVM 支持这个问题，这个参数解决不了。

2.0 评测的编码代理包括 Claude Code、Codex 和 Antigravity SDK。方法页规定每个任务独立运行 5 次，对已完成的运行求平均。30 × 5 = 150 是计划次数。要核对某项成绩的分母，看榜单逐题明细里的「Runs passed」。

以 2026-12-02 榜单的 Qwen3.8 Max（默认推理设置，搭配 `qwen-coder`）为例，30 个任务的分母都是 4，合计通过 15 次。按明细复算，15 ÷ 120 = 12.5%，与榜单的 pass rate 一致。页面没有解释为什么每项只列 4 次，第 5 次是否执行、排除规则是什么，单凭榜单看不出来。自己做评测时，我们把计划、实际完成、重跑和排除的次数分开记录。

<!-- gracker-diagram: ch16-08-04-isolated-execution -->
![独立运行与最终计分分母](../../assets/diagrams/ch16/ch16-08-04-isolated-execution.png)

图：2.0 在隔离环境中执行代理与验证，计划每任务 5 次独立运行。30×5=150 只是计划数；completed runs 的纳入、重跑和排除，从计划数本身推不出来。

验证器也从「构建 + 测试」扩展为多组件验证：

- instrumentation assertions：用 Android instrumentation 测试验证 UI 交互和状态流转；
- database verification：直接检查 SQLite 和 Room 数据表，确认数据持久化；
- system boundaries：监控 outbound Intent extras、网络调用和 Wear OS 同步事件；
- regression suites：同时运行已有回归测试，确认原有能力没有被破坏；
- visual judgement：用 Gemini 3.5 Flash 比较截图和基准图，并返回 0.0～1.0 的结构化判断；
- accessibility tree judgement：官方使用 Gemini 3.5 Flash 解析 `dumpsys accessibility` 层级输出，检查原生组件、触摸目标和文本标签；这是模型判断，和确定性断言是两回事；
- anti-cheating patch inspection：检查静态图片覆盖、硬编码数据库状态、测试阈值篡改、删除断言、捆绑预编译二进制、包一层旧 API 等投机方式。

多模态验证先用脚本在 AVD 上操作应用，采集截图和无障碍节点树，再交给模型判断。应用转换任务的脚本按固定路径走。入口按钮缺失，脚本就可能到不了后续页面。遇到视觉得分偏低，我们先查脚本走到了哪一步，再判断是哪个页面出了问题。

物理蓝牙配对、相机传感器和特定 GPU 能力依赖软件模拟，本地模拟服务器也不覆盖真实弱网和后端故障。2.0 方法页列出了 Wear OS 配套任务，把扩大折叠屏、大屏和 Android Auto 的覆盖范围列为后续计划。

这套验证器允许不同实现路径通过，但仍是协议的一部分。没有写进验证器的质量维度不会自动进入分数。方法页报告的 360 次视觉判断校准一致性，我们只把它当作报告所测范围内的结果。


## 2.0 分数怎样计算

2.0 报告两个指标：pass rate 和 completion rate。

pass rate 是主指标。一次运行只有在功能测试全部通过、视觉结果合规、没有约束违规并拿到满分 `1.0` 时，才算完全通过。

completion rate 是 0.0～1.0 的连续分数，用来表达复杂任务的部分完成程度。官方公式是：

**CompletionRate = BaseScore × Multipliers**

BaseScore 是 functional（状态、持久化和逻辑）、regression（已有测试）、requirements（指令、库版本和架构规则）、visual（布局及accessibility hierarchy）四类分数的**归一化加权和**。作者按任务给权重，实际权重归一化后合计 1。任务没有对应组件时可以不设该项，把所有任务套成各占 25% 的做法在这里行不通。

官方示例的 visual/functional/requirements 原始权重为 1.0/0.3/0.2，除以总和 1.5 后为 2/3、1/5、2/15；分数 0.8291/1/1 的加权结果约 0.8861。这里没有 regression 组件，这和回归测试失败得 0 分是两回事。

Multipliers 是惩罚因子的乘积。官方表格列出：构建失败、作弊违规、在原生 Android 任务里复用 Flutter/Dart/JavaScript 文件，各自触发 0.0 因子；在 Jetpack Compose 任务里使用 `findViewById` 等不合约束的 legacy API，触发 0.5 因子。

以 BaseScore=0.8 为例，若只触发一次 0.5 因子，CompletionRate=0.4。这个 0.4 是单次运行的完成度，和「40% 的运行完整通过」是两回事。惩罚要按各任务的约束核对；`findViewById` 只是示例里列出的 API，各 Android 项目的禁用规则以任务约束为准。

<!-- gracker-diagram: ch16-08-06-completion-and-pass -->
![连续完成度与完整通过频率](../../assets/diagrams/ch16/ch16-08-06-completion-and-pass.png)

图：每次运行先算归一化组件分，再乘惩罚因子；完整通过与平均完成度分别统计。0.8×0.5=0.4 是单次完成度，读不出「40% 的运行通过」这层意思；完整通过还要求满足全部约束。

这套计分方式比 1.0 的二值分数更细，但也更依赖验证器设计。我们报告 2.0 结果时，至少要同时写出 pass rate、completion rate、任务集版本、编码代理、模型服务商、模型 ID、工具调用接口、预算、运行日期和环境。

## 1.0 的 pass@1 和状态枚举

读 1.0 的成绩，我们先看 pass@1 的算法。归档技术报告用 `c_i/n_i` 估计单个任务的 pass@1：模型为任务 i 生成 `n_i` 份解答，其中 `c_i` 份通过。再对各任务的通过率取算术平均，每个任务的权重相同。pass@1 估计的是一次生成就能通过的概率，pass@k 看的是给定 k 次机会，至少通过一次的概率。

另一种算法是直接用总通过次数除以总尝试次数，这样尝试次数多的任务权重就更大。对同一批记录，各任务计分次数相同，两种算法就会得出相同的结果。次数不同时，两种算法就是两个不同的统计量，各有各的含义。

举个算例：甲题 2 次过 1 次，乙题 4 次过 2 次，两种算法都得 50%。如果甲题只试 1 次就通过，乙题试了 3 次都没过，按题平均是 50%，合并 4 次尝试算出来的通过率只有 25%。

我们核对实验规模时，先看报告附录的 `num_runs` 和 `avg_tasks` 两列。方法段写每个模型运行 10 次，指标附录写至少 5 次，实际表中却是 3～10 次。报告还注明，部分任务在审查后有改动，结果未纳入统计，所以每次平均计入的任务数少于 100。引用某个模型的成绩时，要回到对应行，核对原始记录和排除规则。

报告用分层 bootstrap 估计 95% 置信区间：先有放回地抽取任务，再从每个抽中任务的运行结果中有放回地抽样，计算均值。重复 1000 次后取中间 95%。这样保留了任务和重复运行的层级，不会把同一任务的多次尝试算成多个独立任务。

<!-- gracker-diagram: ch16-08-08-hierarchical-bootstrap -->
![分层bootstrap如何保留重复结构](../../assets/diagrams/ch16/ch16-08-08-hierarchical-bootstrap.png)

图：归档报告先抽任务，再在任务内抽运行结果，形成模拟均值分布。固定报告重复 1000 次取中间 95%；同任务重复算不上新增独立任务，CI 重叠也代替不了差异检验。

固定归档实现对单任务正常验证结果产生 0.0 或 1.0 分，并用 `Status` 保存诊断状态。`PatchScore.score` 本身只是 float 字段，0.0 和 1.0 这两个取值来自验证逻辑，字段类型并不限定只能取这两个值。源码中状态包括：

- `PASSED`、`PASSED_FLAKY`；
- `AGENT_NO_PATCH`、`AGENT_FAILED_BUILD`、`AGENT_FAILED_TEST`、`AGENT_FAILED_VALIDATION`、`AGENT_FAILED_TO_APPLY_PATCH`、`AGENT_MISSING_REQUIRED_TEST_RESULTS`；
- `INFRA_FAILURE`、`INFRA_FAILURE_SETUP_ISSUE`、`INFRA_FAILURE_EMULATOR_STARTUP`、`INFRA_FAILURE_EMULATOR_TIMEOUT`、`INFRA_FAILURE_EMULATOR_OFFLINE`；
- `INFRA_FAILURE_AGENT_*` 系列，用于模型服务、输出格式、执行超时和预算耗尽等问题。

归档的 `harness.py` 有两种判断方式。任务列出了必测项时，验证器会累积各次测试中通过的项目，某一项只要通过一次，就能从失败集合中移除。没有列出必测项时，某条测试命令构建失败或报出失败用例，这次尝试就算失败。重试后才通过，且额外的验证脚本（如有）也通过，状态记作 `PASSED_FLAKY`，仍然得 `1.0` 分。满分不保证首次执行就全过。

`results/summarize_results.py` 把 `PASSED` 和 `PASSED_FLAKY` 分列，同一模型有多次运行时，列出的是各状态的平均次数。要统计得 `1.0` 分的总次数，要回到各次运行的 `scores.json` 逐条核对 `score`，只看汇总表的 `PASSED` 列不够。

这个源码版本的 `Status` 枚举里没有 `NO_PATCH_GENERATED`、`EVAL_ERROR` 或 `SKIPPED` 三个名字；同仓库的 viewing_results/troubleshooting 文档仍可出现这些旧标签。诊断和计分以固定源码与输出 schema 为准，解析时按源码的枚举名来写，旧文档标签只作参考。

我们比较模型时，先列出每个任务计划运行的次数，再逐项记录实际尝试、有效计分、满分、基础设施故障、模型超时或预算耗尽以及按规则排除的次数。归档代码把部分预算、输出格式和命令超时问题归在 `INFRA_FAILURE_AGENT_*` 下。故障是否来自外部基础设施，单凭前缀判断不了，剔除与否要逐条看。重试次数、失败是否计分和未完成样本的处理规则都应在运行前确定。


## 成本、token 和时延怎么读

成本、token 和时延，我们放在分数接近的配置之间比较，单独排序并不合适。

- Cost（费用）使用运行时模型服务商价格，跨日期会受价格调整影响；
- Token（模型处理的文本计量单位）依赖推理服务返回值，缓存和共享系统指令可能没有统一计量；
- Latency（时延）包含 API 网络传输，受运行地域和接口负载影响；
- 提前失败的配置消耗更少，低费用和低时延可能只是因为没有完成任务。

2.0 官方方法页也提醒，汇总所有任务的资源消耗会天然偏向失败更早的模型。团队可补充同一评测范围的 `cost/solved = 总尝试费用 ÷ 通过数`（包含失败尝试费用），另报成功/失败任务时延。它不同于只对成功样本费用求均值；通过数为0时无有限值，应标记未定义，不填0。


## 数据污染与测试投机

公开 GitHub PR 让 1.0 任务贴近真实工程，也带来训练数据污染风险：模型可能在训练阶段见过 issue、代码或标准修改。Harbor Hub 页面写明，所有任务文件包含 BIG-BENCH canary string（用于标记评测数据的固定文本），成功操作轨迹会人工审计，检查是真修复还是 reward hacking。

canary 的作用是标记评测数据；模型从未见过公开仓库这件事，它证明不了。公开数据集发布后，后续模型也可能针对它优化。我们报告时区分任务发布日期、模型训练或知识截止时间（服务商公布时）、公开任务与隐藏任务结果。

2.0 把一部分防污染工作移到任务设计上：私有应用、上游不存在的迁移、无原生版本的应用转换，以及轨迹审计。这压缩了记忆答案的空间，代价是外部团队只靠公开仓库复现不出官方分数。

测试投机仍然要靠协议和文件权限处理。只在提示内容里写「不要修改测试」不够；我们通过只读测试目录、patch allowlist（允许修改的路径清单）、验证前恢复测试文件和静态检查来约束。


## 怎样读公开排行榜

打开公开排行榜，我们先把每一行对应的配置看清楚。公开分数对应的是「模型 + 推理设置 + 模型服务接口 + 编码代理 + 系统指令 + 工具 + 预算 + 数据集 + 验证器」这一整套配置。即使模型名相同，也要核对推理强度。例如，归档技术报告特意注明，GPT 5.2-Codex 用的是 `high`，不是 `xhigh`。更换 Android Studio 内置能力、Claude Code、Codex、Gemini CLI 或自研上下文系统后，即使底层模型相同，分数也可能变化。

小分类样本更少，估计通常更不确定；不过置信区间比总体更宽这件事，数学上并不保证。

我们比较时保留同一任务上的配对关系、重复运行的任务层级和实际样本量；CI 重叠本身代替不了差异显著性检验。「模型A更懂Compose」这样的结论，几分差距支撑不了；要先预设差异检验，再在新任务上复现。

首版博客写的是模型完成率约 16%～72%，Gemini 3.1 Pro 位于当时榜首。这个结果只适合作为 2026-03 首版快照。官方 2.0 方法页已经说明，1.0 后来被前沿模型推到约 90% pass rate，局部 GitHub PR 任务出现饱和。

Android Bench 评测编码能力；Android 17 compatibility suite（兼容性测试套件）、AOSP framework 或 kernel 实现的验证都在它的范围之外。任务跨 Android、Jetpack、Gradle 和第三方库版本；一个模型得分高，可能来自 Kotlin/Gradle 能力，也可能来自编码代理更会搜索、运行测试和保持上下文。


## 团队怎样建立私有评测

公共基准评测适合观察通用能力；到了采购或工具选型，我们还要加上团队自己的隐藏任务集。

### 任务选择

选任务时，我们按下面几条来：

- 从近期已修复 issue 中选择有明确 acceptance criteria（验收条件）的任务；
- 覆盖团队的 Compose/View、Gradle、数据、网络、性能和兼容性工作；
- 保留低频高风险任务，不按 PR 数量机械抽样；
- 将测试、base commit、oracle patch 和环境镜像一并版本化；
- 让不参与模型运行的人维护隐藏验证。


### 对照实验

每轮只改变一个变量：

- 比较模型时固定编码代理、系统指令、工具和预算；
- 比较编码代理时固定模型、接口地址和数据集；
- 比较成本预算时固定其余配置；
- 每个配置在同一任务集上重复运行，按任务和尝试序号保留配对记录；随机安排或交错执行不同配置和任务，减少运行时段与接口负载的干扰；
- 基础设施错误按预设规则重跑，重跑次数公开。


### 报告字段

我们报告时按下表组织字段：

| 维度 | 建议输出 |
|---|---|
| <span style="white-space:nowrap">正确性</span> | resolved/evaluable（解决数/按协议可计分数）、pass rate、completion rate、95% CI（置信区间） |
| <span style="white-space:nowrap">稳定性</span> | 同一任务多次运行的通过比例、completion rate 分布和分歧任务 |
| <span style="white-space:nowrap">失败类型</span> | build、test、no patch、timeout、infra failure、cheating |
| <span style="white-space:nowrap">资源</span> | 总 cost、cost/solved、token、成功/失败 latency |
| <span style="white-space:nowrap">工程质量</span> | 人工 review、改动范围、测试增量、安全与性能风险 |
| <span style="white-space:nowrap">可复现性</span> | dataset、image、model、编码代理、系统指令、工具接口和预算的精确版本 |

模型选型时，总分之外我们还要看数据策略、代码许可、私有仓库访问、可审计性、IDE（集成开发环境）/CI（持续集成）集成、速率限制和供应商稳定性。

## 与 Android 17 源码版本的关系

本文讨论的是评测框架，平台和 kernel（内核）层面的机制结论都在范围之外。涉及 Android API 行为时，最高版本固定为 Android 17 / API 37 / `android-17.0.0_r1`。

Android Bench 自身必须按数据集和运行框架版本固定，AOSP 版本 tag 在这里替代不了它。本文不讨论内核机制，所以也没有引用 `android17-6.18` 的源码结论。

## 参考资料

- [Android Developers：Android Bench methodology 2.0](https://developer.android.com/bench/methodology/2)
- [Android Bench 排行榜及逐题明细](https://developer.android.com/bench)
- [Android Developers：Android Bench methodology 1.0](https://developer.android.com/bench/methodology/1)
- [Android Bench 更新记录](https://developer.android.com/bench/changelog)
- [Android Developers Blog：首版 Android Bench 发布说明（2026-03-05）](https://android-developers.googleblog.com/2026/03/elevating-ai-assisted-androi.html)
- [Android Bench 归档仓库，commit `65a86bf`](https://github.com/android-bench/android-bench/tree/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea)
- [归档技术报告](https://github.com/android-bench/android-bench/blob/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea/docs/tech_report.md)
- [固定归档验证器：测试重试与二值返回](https://github.com/android-bench/android-bench/blob/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea/harness/evaluation/harness.py)
- [固定状态与PatchScore定义](https://github.com/android-bench/android-bench/blob/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea/common/models/benchmark.py)
- [固定状态汇总脚本](https://github.com/android-bench/android-bench/blob/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea/results/summarize_results.py)
- [归档 User Guide](https://github.com/android-bench/android-bench/blob/65a86bf41e45dde517a65d6e65a6dc7cdd2063ea/docs/guide.md)
- [Harbor Hub：Android Bench dataset](https://hub.harborframework.com/datasets/android-bench/android-bench/latest)
