"use client";

import { createContext, useContext, useState, type ComponentProps } from "react";

const OverlayContainer = createContext<HTMLElement | undefined>(undefined);

/** Keep portalled controls inside a locally themed application boundary. */
export function OverlayScope({ children, ...props }: ComponentProps<"div">) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return <div {...props} ref={setContainer}>
    <OverlayContainer.Provider value={container ?? undefined}>{children}</OverlayContainer.Provider>
  </div>;
}

export function useOverlayContainer() {
  return useContext(OverlayContainer);
}
