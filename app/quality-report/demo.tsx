"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { QualityReport } from "@/components/quality-report";
import { ModeToggle } from "@/components/mode-toggle";
import {
  DEMO_BATCH,
  DEMO_FAILURES,
  DEMO_STEPS,
  DEMO_SUBJECTS,
  DEMO_TESTS,
} from "./demo-data";

export function QualityReportDemo() {
  const [subjectId, setSubjectId] = useState(DEMO_SUBJECTS[0].id);
  const subject = useMemo(
    () => DEMO_SUBJECTS.find((s) => s.id === subjectId) ?? DEMO_SUBJECTS[0],
    [subjectId],
  );
  const failures = DEMO_FAILURES[subjectId] ?? [];
  const taskStatus = failures.length > 0 ? "failed" : "succeeded";

  return (
    <div className="min-h-full bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur">
        <div className="min-w-0">
          <p className="type-caption text-muted-foreground">
            <Link href="/" className="hover:underline">
              组件库
            </Link>
            <span className="mx-1.5">/</span>
            QualityReport
          </p>
          <h1 className="type-page truncate">清洗质量评估 · 预览</h1>
        </div>
        <ModeToggle />
      </header>
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <QualityReport
          subjects={DEMO_SUBJECTS}
          subjectId={subjectId}
          onSelectSubject={setSubjectId}
          objectLabel={subject.label.split(" · ")[0]}
          reportTitle="清洗质量评估"
          toolchainName="lab_result_clean_v3"
          declaredTests={DEMO_TESTS[subjectId] ?? []}
          qualitySteps={DEMO_STEPS}
          failures={failures}
          taskStatus={taskStatus}
          wallMs={54800}
          failedAt={taskStatus === "failed" ? new Date().toISOString() : null}
          taskLabel="增量试运行 · 演示夹具"
          batchSteps={DEMO_BATCH}
          pipelineVersion="dbt 1.8 · clean@demo"
          baselineScope="design-lib-clean"
          evidenceEmptyHint="演示数据：执行证据来自夹具，不连真实数仓。"
          evidenceActionLabel="查看夹具说明"
          onOpenEvidence={() => {
            window.alert("这是组件库预览夹具，没有真实运行监控页。");
          }}
        />
      </div>
    </div>
  );
}
