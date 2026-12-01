import type {
  OntologyClass,
  OntologyRelation,
  OntologyTypingRule,
} from "./types";

/** 预览页用的小本体样例（临床领域示意，非真实医学规范）。 */
export const demoClasses: OntologyClass[] = [
  {
    id: "thing",
    key: "Thing",
    label: "事物",
    color: "#8B8B8B",
    parents: [],
  },
  {
    id: "person",
    key: "Person",
    label: "人员",
    color: "#5B8DEF",
    parents: ["thing"],
  },
  {
    id: "patient",
    key: "Patient",
    label: "患者",
    color: "#3D9B8F",
    parents: ["person"],
  },
  {
    id: "clinician",
    key: "Clinician",
    label: "医护",
    color: "#6C8CFF",
    parents: ["person"],
    disjoint: ["patient"],
  },
  {
    id: "org",
    key: "Organization",
    label: "机构",
    color: "#C4A35A",
    shape: "square",
    parents: ["thing"],
  },
  {
    id: "hospital",
    key: "Hospital",
    label: "医院",
    color: "#D4A017",
    shape: "square",
    parents: ["org"],
  },
  {
    id: "encounter",
    key: "Encounter",
    label: "就诊",
    color: "#E07A5F",
    parents: ["thing"],
  },
  {
    id: "condition",
    key: "Condition",
    label: "病情",
    color: "#E06C75",
    parents: ["thing"],
  },
];

export const demoRelations: OntologyRelation[] = [
  {
    id: "treated_at",
    key: "treatedAt",
    label: "就诊于",
    kind: "relation",
    domains: ["patient"],
    ranges: ["hospital"],
  },
  {
    id: "has_encounter",
    key: "hasEncounter",
    label: "有就诊",
    kind: "relation",
    domains: ["patient"],
    ranges: ["encounter"],
  },
  {
    id: "attends",
    key: "attends",
    label: "接诊",
    kind: "relation",
    domains: ["clinician"],
    ranges: ["encounter"],
  },
  {
    id: "diagnosed",
    key: "diagnosedWith",
    label: "诊断为",
    kind: "relation",
    domains: ["encounter"],
    ranges: ["condition"],
  },
  {
    id: "works_for",
    key: "worksFor",
    label: "任职于",
    kind: "relation",
    domains: ["clinician"],
    ranges: ["hospital"],
  },
  {
    id: "age",
    key: "age",
    label: "年龄",
    kind: "attribute",
    domains: ["person"],
    ranges: [],
  },
  {
    id: "unscoped_note",
    key: "note",
    label: "备注（未限定）",
    kind: "relation",
    domains: [],
    ranges: [],
  },
];

export const demoRules: OntologyTypingRule[] = [
  {
    id: "rule_inpatient",
    name: "住院就诊 → 患者",
    enabled: true,
    conclusion: "typing",
    subject_type_id: "encounter",
    conclude_type_id: "patient",
  },
];
