"use client";

import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export type DescriptionItem = {
  label: ReactNode;
  value: ReactNode;
  /** 占满两列（长文本、说明） */
  span?: 1 | 2;
  /** 等宽展示 */
  mono?: boolean;
  /** 提供则在值旁显示复制按钮 */
  copy?: string;
};

export type DescriptionListProps = {
  items: DescriptionItem[];
  columns?: 1 | 2;
  className?: string;
};

/**
 * 详情描述列表：1/2 列、长文本、可选复制；配合 DetailDrawer 内容区使用。
 */
export function DescriptionList({ items, columns = 2, className }: DescriptionListProps) {
  return (
    <dl
      className={cn(
        "grid gap-x-4 gap-y-3 text-sm",
        columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1",
        className,
      )}
    >
      {items.map((item, index) => {
        const wide = item.span === 2 || columns === 1;
        return (
          <div
            key={index}
            className={cn("min-w-0", wide && columns === 2 ? "sm:col-span-2" : null)}
          >
            <dt className="type-aux text-muted-foreground">{item.label}</dt>
            <dd className="mt-0.5 flex items-start gap-1 break-words text-foreground">
              <span className={cn("min-w-0 flex-1 whitespace-pre-wrap", item.mono && "font-mono type-aux")}>
                {item.value ?? "—"}
              </span>
              {item.copy ? <CopyButton text={item.copy} className="shrink-0" /> : null}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
