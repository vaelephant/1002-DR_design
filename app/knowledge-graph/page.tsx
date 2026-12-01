"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  demoEdges,
  demoNodes,
} from "@/components/knowledge-graph/demo-data";

const KnowledgeGraph = dynamic(
  () =>
    import("@/components/knowledge-graph/KnowledgeGraph").then(
      (m) => m.KnowledgeGraph,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full place-items-center text-sm text-[#a8a8a8]">
        加载画布…
      </div>
    ),
  },
);

export default function KnowledgeGraphPreviewPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.documentElement.dataset.theme = "dark";
  }, []);

  const name =
    selected == null
      ? "未选中"
      : (demoNodes.find((n) => n.id === selected)?.name ?? selected);

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#ededed]">
      <header className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 text-sm">
        <Link href="/" className="text-[#a8a8a8] hover:text-[#ededed]">
          ← 组件库
        </Link>
        <span className="font-medium">KnowledgeGraph</span>
        <span className="text-[#a8a8a8]">选中：{name}</span>
      </header>
      <main
        className="relative min-h-0 flex-1"
        style={{ height: "calc(100vh - 57px)" }}
      >
        {mounted ? (
          <KnowledgeGraph
            nodes={demoNodes}
            edges={demoEdges}
            selectedId={selected}
            onSelect={setSelected}
            defaultLayout="circular"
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
