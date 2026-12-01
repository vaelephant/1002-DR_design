import type { ReactNode } from "react";
import { DesignSystemThemeBoot } from "./theme-boot";

export default function DesignSystemLayout({ children }: { children: ReactNode }) {
  return (
    <DesignSystemThemeBoot>
      <div className="min-h-full bg-background text-foreground">{children}</div>
    </DesignSystemThemeBoot>
  );
}
