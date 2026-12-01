import type { ReactNode } from "react";
import { DesignSystemThemeBoot } from "../design-system/theme-boot";

export default function QualityReportLayout({ children }: { children: ReactNode }) {
  return <DesignSystemThemeBoot>{children}</DesignSystemThemeBoot>;
}
