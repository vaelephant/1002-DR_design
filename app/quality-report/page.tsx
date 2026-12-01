import type { Metadata } from "next";
import { Suspense } from "react";
import { QualityReportDemo } from "./demo";

export const metadata: Metadata = {
  title: "QualityReport · 清洗质量评估",
  robots: { index: false, follow: false },
};

export default function QualityReportPage() {
  return (
    <Suspense fallback={<div className="p-6 type-body text-muted-foreground">加载质量报告…</div>}>
      <QualityReportDemo />
    </Suspense>
  );
}
