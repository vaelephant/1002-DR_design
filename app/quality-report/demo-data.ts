import type {
  QualityBatchStep,
  QualityDeclaredTest,
  QualityFailure,
  QualityReportSubject,
  QualityStepView,
} from "@/components/quality-report";

export const DEMO_SUBJECTS: QualityReportSubject[] = [
  { id: "dwd_lab_result", label: "检验结果 · dwd_lab_result", group: "业务明细" },
  { id: "dwd_diagnosis", label: "诊断明细 · dwd_diagnosis", group: "业务明细" },
  { id: "dim_patient", label: "患者主数据 · dim_patient", group: "主数据" },
  { id: "dim_doctor", label: "医生主数据 · dim_doctor", group: "主数据" },
];

export const DEMO_TESTS: Record<string, QualityDeclaredTest[]> = {
  dwd_lab_result: [
    { name: "not_null_dwd_lab_result_lab_id", type: "not_null", column: "lab_id" },
    { name: "unique_dwd_lab_result_lab_id", type: "unique", column: "lab_id" },
    { name: "not_null_dwd_lab_result_patient_id", type: "not_null", column: "patient_id" },
    {
      name: "relationships_dwd_lab_result_patient_id__patient_id__ref_dim_patient",
      type: "relationships",
      column: "patient_id",
    },
    { name: "accepted_values_dwd_lab_result_result_flag__H__L__N", type: "accepted_values", column: "result_flag" },
  ],
  dwd_diagnosis: [
    { name: "not_null_dwd_diagnosis_diag_id", type: "not_null", column: "diag_id" },
    { name: "unique_dwd_diagnosis_diag_id", type: "unique", column: "diag_id" },
    { name: "not_null_dwd_diagnosis_icd_code", type: "not_null", column: "icd_code" },
  ],
  dim_patient: [
    { name: "not_null_dim_patient_patient_id", type: "not_null", column: "patient_id" },
    { name: "unique_dim_patient_patient_id", type: "unique", column: "patient_id" },
  ],
  dim_doctor: [
    { name: "not_null_dim_doctor_doctor_id", type: "not_null", column: "doctor_id" },
    { name: "unique_dim_doctor_doctor_id", type: "unique", column: "doctor_id" },
  ],
};

export const DEMO_FAILURES: Record<string, QualityFailure[]> = {
  dwd_lab_result: [
    {
      testName: "relationships_dwd_lab_result_patient_id__patient_id__ref_dim_patient",
      failCount: 128,
      human: "dwd_lab_result.patient_id 必须能关联到 dim_patient.patient_id（128 行不通过）",
    },
    {
      testName: "accepted_values_dwd_lab_result_result_flag__H__L__N",
      failCount: 17,
      human: "dwd_lab_result.result_flag 取值不在允许范围（17 行不通过）",
    },
  ],
  dwd_diagnosis: [
    {
      testName: "not_null_dwd_diagnosis_icd_code",
      failCount: 42,
      human: "dwd_diagnosis.icd_code 不能为空（42 行不通过）",
    },
  ],
  dim_patient: [],
  dim_doctor: [],
};

export const DEMO_STEPS: QualityStepView[] = [
  {
    id: "profile",
    title: "源表画像",
    blurb: "统计空值率、枚举分布与主键重复。",
    dbtHint: "dbt run-operation profile_source",
  },
  {
    id: "clean",
    title: "规则清洗",
    blurb: "标准化编码、去重、补齐主数据外键。",
    dbtHint: "dbt run --select tag:clean",
  },
  {
    id: "test",
    title: "质量检测",
    blurb: "执行 not_null / unique / relationships / accepted_values。",
    dbtHint: "dbt test --select tag:clean",
  },
];

export const DEMO_BATCH: QualityBatchStep[] = [
  { name: "画像抽样", state: "success", seconds: 4.2, summary: "扫描 120 万行" },
  { name: "清洗变换", state: "success", seconds: 38.6, summary: "写入 dwd_lab_result" },
  { name: "质量检测", state: "fail", seconds: 12.1, summary: "2 项失败" },
  { name: "发布快照", state: "skipped", seconds: null, summary: "因检测失败跳过" },
];
