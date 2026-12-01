import Link from "next/link";

const components = [
  {
    name: "QualityReport",
    href: "/quality-report",
    blurb:
      "数据清洗质量分析：八维评分 + 字段规则 + 清洗效果 + 执行证据（底座公用 QualityReport）。",
    path: "components/quality-report",
  },
  {
    name: "UI Foundation",
    href: "/design-system",
    blurb:
      "控制台公共组件规范页：Button / TableShell / FilterBar / Status / DetailDrawer / Chart / Flow 等。可拷到其它项目复用。",
    path: "components/ui · components/flow",
  },
  {
    name: "KnowledgeGraph",
    href: "/knowledge-graph",
    blurb:
      "知识图谱画布（KEE /graph）：圆环/力导向、左下工具塔；不含底部时间轴。",
    path: "components/knowledge-graph",
  },
  {
    name: "OntologySchemaGraph",
    href: "/ontology-schema-graph",
    blurb: "本体模式图（T-Box）：类 / 继承 / 关系。",
    path: "components/ontology-schema-graph",
  },
  {
    name: "OntologyDraftView",
    href: "/ontology-draft-view",
    blurb:
      "本体草案视图：实体看板 / 本体图谱 / 字段映射 / 规则同级切换（复用 KnowledgeGraph）。",
    path: "components/ontology-draft-view",
  },
  {
    name: "OntologyFieldMapping",
    href: "/ontology-field-mapping",
    blurb:
      "字段映射对照表：原始字段 → 业务名称 → 所属概念 → 语义定义；适合批量审核（替代大卡片）。",
    path: "components/ontology-field-mapping",
  },
];

export default function Home() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-10 px-6 py-16">
      <header className="space-y-3">
        <p className="text-sm tracking-wide text-zinc-500">1002-DR_design</p>
        <h1 className="text-3xl font-semibold tracking-tight">组件库</h1>
        <p className="max-w-xl text-base leading-7 text-zinc-400">
          可复用显示组件。业务取景与 API 留在各项目；这里只放「长什么样、怎么交互」。
        </p>
      </header>

      <ul className="space-y-3">
        {components.map((c) => (
          <li key={c.name}>
            <Link
              href={c.href}
              className="block rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 transition hover:border-white/25 hover:bg-white/[0.05]"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-medium">{c.name}</h2>
                <span className="text-xs text-zinc-500">{c.path}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{c.blurb}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
