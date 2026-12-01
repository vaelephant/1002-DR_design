"use client";

import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export type CodeSnippetProps = {
  code: string;
  title?: ReactNode;
  language?: string;
  className?: string;
  preClassName?: string;
  maxHeightClass?: string;
  showCopy?: boolean;
};

/**
 * 等宽代码块：横向滚动 + 可选复制；业务页不要再手写 pre + navigator.clipboard。
 */
export function CodeSnippet({
  code,
  title,
  language,
  className,
  preClassName,
  maxHeightClass = "max-h-72",
  showCopy = true,
}: CodeSnippetProps) {
  return (
    <section className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      {(title || showCopy) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
          <div className="min-w-0 type-title">{title ?? (language ? language.toUpperCase() : "代码")}</div>
          {showCopy ? (
            <CopyButton text={code} size="sm" variant="outline">
              复制
            </CopyButton>
          ) : null}
        </div>
      )}
      <pre
        className={cn(
          "overflow-auto p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-all text-foreground/90",
          maxHeightClass,
          preClassName,
        )}
      >
        {code || "—"}
      </pre>
    </section>
  );
}
