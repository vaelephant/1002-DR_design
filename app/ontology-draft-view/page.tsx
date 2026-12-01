"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  demoDraft,
  demoFields,
} from "@/components/ontology-draft-view/demo-data";

const OntologyDraftView = dynamic(
  () =>
    import("@/components/ontology-draft-view/OntologyDraftView").then(
      (m) => m.OntologyDraftView,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-40 place-items-center text-sm text-[#a8a8a8]">
        加载草案视图…
      </div>
    ),
  },
);

export default function OntologyDraftViewPreviewPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.documentElement.dataset.theme = "dark";
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#ededed]">
      <header className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 text-sm">
        <Link href="/" className="text-[#a8a8a8] hover:text-[#ededed]">
          ← 组件库
        </Link>
        <span className="font-medium">OntologyDraftView</span>
        <span className="text-[#a8a8a8]">
          实体看板 / 本体图谱 / 字段映射 / 规则
        </span>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {mounted ? (
          <OntologyDraftView draft={demoDraft} fields={demoFields} />
        ) : (
          <div className="grid h-40 place-items-center text-sm text-[#a8a8a8]">
            加载草案视图…
          </div>
        )}
      </main>
    </div>
  );
}
