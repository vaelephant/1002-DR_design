---
description: "八维数据质量评估报告（底座公用）。"
kind: "component-group"
---

# 质量评估报告

## 概述

面向医疗数据治理的质量报告 UI：`8` 个质量维度（含关联完整性、标准符合性）+ `2` 组过程指标（清洗效果、执行可靠性）+ 四层结构（总体 / 字段规则 / 清洗效果 / 执行证据）。

不依赖 cq-2 或某一业务页；调用方传入评估对象、声明规则、失败项与跑批步骤即可。

## 入口

| 导出 | 用途 |
| --- | --- |
| `QualityReport` | 报告主界面 |
| `QUALITY_DIMS` | 八维常量 |
| `QualityReportProps` 等类型 | 接入契约 |

```tsx
import { QualityReport } from "@/components/quality-report";

<QualityReport
  subjects={[{ id: "dwd_lab_result", label: "检验结果 · dwd_lab_result", group: "业务明细" }]}
  subjectId={id}
  onSelectSubject={setId}
  reportTitle="清洗质量评估"
  baselineScope="clean"
  declaredTests={tests}
  failures={failures}
  taskStatus={status}
  batchSteps={steps}
  onOpenEvidence={() => router.push("...")}
/>
```

## 约定

- 总分只平均「已覆盖」维度；未覆盖不参与计分。
- 过程指标不并入八维得分。
- 清洗前得分来自 `localStorage` 基线（`df.quality-report.baseline.v1:{scope}:{subjectId}`）。

## 现有接入

- cq-2 医疗数据清洗：`tools/data-clean` 通过薄适配层调用本组件。
