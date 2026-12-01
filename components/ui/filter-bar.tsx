"use client";

import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * 列表筛选条：左边放搜索/下拉/分段，右边统一「结果数 + 重置」。
 *
 * 只负责布局和结果统计，不接管筛选状态；`onReset` 由页面把自己的状态清空。
 * 放在了搜索框、下拉、页签等已有控件之外，避免各页再写一套 `mb-4 flex flex-wrap gap-2`。
 */
export function FilterBar({
  children,
  count,
  total,
  unit = "条",
  onReset,
  actions,
  sticky = false,
  label = "筛选条件",
  className,
}: {
  children: ReactNode;
  /** 当前筛选后的数量 */
  count?: number;
  /** 筛选前的总数；和 count 不同时显示 “count / total” */
  total?: number;
  unit?: string;
  onReset?: () => void;
  /** 右侧额外操作（导出、批量操作等） */
  actions?: ReactNode;
  /** 长列表页可吸顶 */
  sticky?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-3 py-2",
        sticky && "sticky top-0 z-20 supports-[backdrop-filter]:bg-card/95 supports-[backdrop-filter]:backdrop-blur",
        className,
      )}
    >
      {children}
      <div className="ml-auto flex items-center gap-2">
        {count != null ? (
          <span className="text-xs text-muted-foreground">
            {total != null && total !== count ? `${count} / ${total}` : count} {unit}
          </span>
        ) : null}
        {onReset ? (
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw size={13} />
            重置
          </Button>
        ) : null}
        {actions}
      </div>
    </div>
  );
}
