/** 可复用本体模式图的最小数据契约（从 KEE EntityTypeView / RelationTypeView 剥离）。 */

export interface OntologyClass {
  id: string;
  key: string;
  label: string;
  /** 类型色，如 #5B8DEF */
  color: string;
  shape?: "circle" | "square";
  /** subClassOf 父类 id 列表 */
  parents: string[];
  /** 互斥类 id 列表 */
  disjoint?: string[];
}

export interface OntologyRelation {
  id: string;
  key: string;
  label: string;
  /** relation = 宾语是类；attribute = 字面值（图上不画） */
  kind: "relation" | "attribute";
  domains: string[];
  ranges: string[];
}

/** 得出类的规则会画成「主类 → 结论类」的紫弧 */
export interface OntologyTypingRule {
  id: string;
  name: string;
  enabled: boolean;
  conclusion: "typing" | string;
  subject_type_id: string;
  conclude_type_id?: string | null;
}

export type SchemaSelection =
  | { kind: "class"; id: string }
  | { kind: "relation"; id: string }
  | { kind: "rule"; id: string }
  | null;
