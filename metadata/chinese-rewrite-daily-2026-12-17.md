# 中文改写抽检 · 2026-12-17

- 提交数: 15
- 生成于: 2026-12-17T23:15:57.424628+08:00

## 1. 16.1 Android 性能优化原则、实证与治理

- commit: `4b7ce732e2a7`
- 文件: `src/part3-tools/ch16-methodology/01-performance-principles-evidence-governance.md`
- run_id: `20261217-220057-cn-rewrite-4f1d4e134608e76e`
- compare: gloss_per_1k 9.64→9.48, neg_per_1k 0.06→0.06, regloss 12→12, women 86→98, pass=True

## 2. 10.2 低内存对系统性能的影响

- commit: `45f429d737b2`
- 文件: `src/part2-performance/ch10-memory-perf/02-low-memory-impact.md`
- run_id: `20261217-210057-cn-rewrite-9fc09d6a82112830`
- compare: gloss_per_1k 15.16→14.53, neg_per_1k 2.12→0.0, regloss 0→0, women 21→30, pass=True

## 3. 9.6 ContentProvider 超时与 ANR 四路径

- commit: `645ef1be6719`
- 文件: `src/part2-performance/ch09-anr/06-contentprovider-timeout-anr.md`
- run_id: `20261217-193057-cn-rewrite-b2a40f30d9129f54`
- compare: gloss_per_1k 6.99→6.77, neg_per_1k 1.71→0.0, regloss 0→0, women 18→28, pass=True

## 4. 15.6 自动化性能测试与 CLI Agent 工作流

- commit: `5d413dd0121e`
- 文件: `src/part3-tools/ch15-other-tools/06-automation-cli-agent-workflow.md`
- run_id: `20261217-190057-cn-rewrite-8c91791687148ee5`
- compare: gloss_per_1k 6.64→6.57, neg_per_1k 1.08→0.0, regloss 3→3, women 44→66, pass=True

## 5. 17.4 DoKit 调试工具与 Measure APM 平台

- commit: `ebe932e87cbe`
- 文件: `src/part3-tools/ch17-apm/04-dokit-measure-dev-tools.md`
- run_id: `20261217-170057-cn-rewrite-fe0ae1cd301f58a0`
- compare: gloss_per_1k 5.02→4.98, neg_per_1k 1.83→0.0, regloss 0→0, women 10→23, pass=True

## 6. 17.2 Matrix、btrace 与 Tracing SDK

- commit: `b27411560a30`
- 文件: `src/part3-tools/ch17-apm/02-matrix-btrace-tracing-sdk.md`
- run_id: `20261217-150057-cn-rewrite-fe9bd304c54041c8`
- compare: gloss_per_1k 7.77→7.75, neg_per_1k 0.0→0.0, regloss 7→7, women 58→68, pass=True

## 7. 26.5 性能评分与发版质量门禁

- commit: `03007e6ce2f9`
- 文件: `src/part5-app/ch26-observability/05-performance-score-release-gate.md`
- run_id: `20261217-133057-cn-rewrite-dfbde97b5d150660`
- compare: gloss_per_1k 5.46→5.37, neg_per_1k 0.78→0.0, regloss 0→0, women 29→32, pass=True

## 8. 7.1 卡顿定义、分类与原因体系

- commit: `5d5bff85fb8b`
- 文件: `src/part2-performance/ch07-smoothness/01-jank-definition-causes.md`
- run_id: `20261217-130057-cn-rewrite-1eb45e55e33ef560`
- compare: gloss_per_1k 17.4→17.38, neg_per_1k 0.0→0.0, regloss 5→5, women 47→51, pass=True

## 9. 15.3 内存分析、HPROF 与 Heap Dump 工具

- commit: `d89400cacd29`
- 文件: `src/part3-tools/ch15-other-tools/03-memory-hprof-heapdump-tools.md`
- run_id: `20261217-120057-cn-rewrite-f013e101a5d8cc3d`
- compare: gloss_per_1k 6.22→6.17, neg_per_1k 0.29→0.0, regloss 2→2, women 26→55, pass=True

## 10. 4.10 跨进程内存共享与端侧推理预算

- commit: `7ab1c122ffdf`
- 文件: `src/part1-fundamentals/ch04-memory/10-cross-process-memory-ai-inference.md`
- run_id: `20261217-080057-cn-rewrite-574f7c564db55cff`
- compare: gloss_per_1k 3.97→3.93, neg_per_1k 0.31→0.0, regloss 0→0, women 23→33, pass=True

## 11. 14.4 Perfetto 指标自动化与分析平台

- commit: `85b361145e0f`
- 文件: `src/part3-tools/ch14-perfetto/04-perfetto-metrics-automation-platform.md`
- run_id: `20261217-073057-cn-rewrite-643a31dd47360eba`
- compare: gloss_per_1k 6.81→6.8, neg_per_1k 0.0→0.0, regloss 2→2, women 48→55, pass=True

## 12. 26.11 Battery Historian 与功耗指标集成

- commit: `3e577c99061c`
- 文件: `src/part5-app/ch26-observability/11-battery-historian-performance-metrics-integration.md`
- run_id: `20261217-060057-cn-rewrite-3e02a7997f9379c0`
- compare: gloss_per_1k 6.38→6.37, neg_per_1k 0.42→0.0, regloss 1→1, women 31→37, pass=True

## 13. 25.5 后台音频、AudioTrack 与 Offload 功耗

- commit: `ae951c19a09e`
- 文件: `src/part5-app/ch25-power-size/05-background-audio-audiotrack-offload.md`
- run_id: `20261217-030057-cn-rewrite-8ebf0e865595cdb3`
- compare: gloss_per_1k 6.8→6.78, neg_per_1k 0.0→0.0, regloss 4→4, women 37→44, pass=True

## 14. 25.9 热节流适配与性能退化治理

- commit: `7deab9147cc9`
- 文件: `src/part5-app/ch25-power-size/09-thermal-throttling-performance.md`
- run_id: `20261217-023057-cn-rewrite-0e16ba0f67fea7ef`
- compare: gloss_per_1k 5.32→5.24, neg_per_1k 2.21→0.13, regloss 0→0, women 14→21, pass=True

## 15. 25.2 后台功耗与前台服务执行边界

- commit: `97cb8386a275`
- 文件: `src/part5-app/ch25-power-size/02-background-power-foreground-service.md`
- run_id: `20261217-020057-cn-rewrite-a0198a12611021ee`
- compare: gloss_per_1k 3.41→3.39, neg_per_1k 0.0→0.0, regloss 3→3, women 46→48, pass=True
