"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  OntologyFieldMapping,
  demoConcepts,
  demoRows,
  type MappingRow,
} from "@/components/ontology-field-mapping";

export default function OntologyFieldMappingPreviewPage() {
  const [rows, setRows] = useState<MappingRow[]>(demoRows);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.documentElement.dataset.theme = "dark";
  }, []);

  const confirmed = rows.filter((r) => r.status === "confirmed").length;

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#ededed]">
      <header className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 text-sm">
        <Link href="/" className="text-[#a8a8a8] hover:text-[#ededed]">
          ← 组件库
        </Link>
        <span className="font-medium">OntologyFieldMapping</span>
        <span className="text-[#a8a8a8]">
          字段映射对照表 · 已确认 {confirmed}/{rows.length}
        </span>
        <button
          type="button"
          className="ml-auto rounded-md border border-white/15 px-2 py-1 text-xs text-[#a8a8a8] hover:text-[#ededed]"
          onClick={() => setRows(demoRows)}
        >
          重置 demo 数据
        </button>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <div className="mb-4 space-y-1">
          <h1 className="text-lg font-medium">字段映射对照（Demo）</h1>
          <p className="text-sm text-[#a8a8a8]">
            假设医院上传宽表后，大模型给出草案；人工在对照表里确认「原始字段 →
            业务名称 → 所属概念 → 语义定义」。确认后再接到 ODGE 主流程。
          </p>
        </div>
        {mounted ? (
          <OntologyFieldMapping
            rows={demoRows}
            concepts={demoConcepts}
            value={rows}
            onChange={(next) => setRows(next)}
          />
        ) : (
          <div className="grid h-40 place-items-center text-sm text-[#a8a8a8]">
            加载对照表…
          </div>
        )}
      </main>
    </div>
  );
}
