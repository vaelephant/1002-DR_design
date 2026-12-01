import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";

export default function DesignSystemLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <div className="ui-foundation min-h-full bg-background text-foreground">{children}</div>
    </ThemeProvider>
  );
}
