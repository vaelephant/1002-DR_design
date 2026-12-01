"use client";

import { useEffect, type ReactNode } from "react";
import { useTheme } from "next-themes";

/** 规范页默认浅色，与 DataFactory /dev/design-system 一致；可再用 ModeToggle 切换。 */
export function DesignSystemThemeBoot({ children }: { children: ReactNode }) {
  const { setTheme } = useTheme();
  useEffect(() => {
    setTheme("light");
  }, [setTheme]);
  return children;
}
