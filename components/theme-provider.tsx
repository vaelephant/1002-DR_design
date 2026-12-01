"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

// React 19 warns when a real <script> is created during client render.
// SSR still emits an executable script for FOUC prevention; on the client
// mark it as a data block so React treats it as inert.
const clientScriptProps =
  typeof window === "undefined" ? undefined : { type: "application/json" };

export function ThemeProvider({
  children,
  scriptProps,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props} scriptProps={scriptProps ?? clientScriptProps}>
      {children}
    </NextThemesProvider>
  );
}
