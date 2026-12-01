import type { Metadata } from "next";
import { Suspense } from "react";
import { DesignSystemGallery } from "./gallery";

export const metadata: Metadata = {
  title: "UI Foundation · 组件规范",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return (
    <Suspense fallback={<div className="p-6 type-body text-muted-foreground">加载组件规范…</div>}>
      <DesignSystemGallery />
    </Suspense>
  );
}
