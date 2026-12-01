"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  demoClasses,
  demoRelations,
  demoRules,
} from "@/components/ontology-schema-graph/demo-data";
import type { SchemaSelection } from "@/components/ontology-schema-graph/types";

const OntologySchemaGraph = dynamic(
  () =>
    import("@/components/ontology-schema-graph/OntologySchemaGraph").then(
      (m) => m.OntologySchemaGraph,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full place-items-center text-sm text-zinc-500">
        加载画布…
      </div>
    ),
  },
);

export default function OntologySchemaGraphPreviewPage() {
  const [selected, setSelected] = useState<SchemaSelection>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // 与 KEE 画布一致：固定暗色，不做样式切换
    document.documentElement.dataset.theme = "dark";
  }, []);

  const selectedLabel = (() => {
    if (!selected) return "未选中";
    if (selected.kind === "class") {
      return `类 · ${demoClasses.find((c) => c.id === selected.id)?.label ?? selected.id}`;
    }
    if (selected.kind === "relation") {
      return `关系 · ${demoRelations.find((r) => r.id === selected.id)?.label ?? selected.id}`;
    }
    return `规则 · ${demoRules.find((r) => r.id === selected.id)?.name ?? selected.id}`;
  })();

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#ededed]">
      <header className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 text-sm">
        <Link href="/" className="text-[#a8a8a8] hover:text-[#ededed]">
          ← 组件库
        </Link>
        <span className="font-medium">OntologySchemaGraph</span>
        <span className="text-[#a8a8a8]">选中：{selectedLabel}</span>
      </header>
      <main className="min-h-0 flex-1" style={{ height: "calc(100vh - 57px)" }}>
        {mounted ? (
          <OntologySchemaGraph
            classes={demoClasses}
            relations={demoRelations}
            rules={demoRules}
            selected={selected}
            onSelect={setSelected}
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-[#a8a8a8]">
            加载画布…
          </div>
        )}
      </main>
    </div>
  );
}
