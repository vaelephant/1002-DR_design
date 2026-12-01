import { Inbox, LoaderCircle, RefreshCw, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * 空 / 错误 / 加载三态。
 *
 * 表格场景由 `TableShell` 内置；非表格区域（页面区块、抽屉、看板）也直接用它，
 * 保证三种状态的文案层级、图标和操作位置一致。
 */
export type StateViewKind = "loading" | "empty" | "error";

const DEFAULT_TITLE: Record<StateViewKind, string> = {
  loading: "加载中…",
  empty: "暂无数据",
  error: "加载失败",
};

const DEFAULT_DESCRIPTION: Record<StateViewKind, string> = {
  loading: "正在读取数据，请稍候。",
  empty: "当前条件下没有记录，可以调整筛选后重试。",
  error: "请求没有成功，可以稍后重试。",
};

export function StateView({
  state,
  title,
  description,
  action,
  onRetry,
  minHeight = 180,
  className,
}: {
  state: StateViewKind;
  title?: ReactNode;
  description?: ReactNode;
  /** 自定义操作；不传时错误态自动给「重试」 */
  action?: ReactNode;
  onRetry?: () => void;
  minHeight?: number | string;
  className?: string;
}) {
  const Icon = state === "loading" ? LoaderCircle : state === "error" ? TriangleAlert : Inbox;

  return (
    <div
      role={state === "error" ? "alert" : "status"}
      aria-live={state === "error" ? "assertive" : "polite"}
      className={cn("flex w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center", className)}
      style={{ minHeight }}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full bg-muted",
          state === "error" ? "text-status-error" : "text-muted-foreground",
        )}
        aria-hidden="true"
      >
        <Icon className={cn("size-4", state === "loading" && "animate-spin")} />
      </span>
      <div className="flex max-w-md flex-col gap-1">
        <p className="text-sm font-medium">{title ?? DEFAULT_TITLE[state]}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">{description ?? DEFAULT_DESCRIPTION[state]}</p>
      </div>
      {action ??
        (state === "error" && onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw />
            重试
          </Button>
        ) : null)}
    </div>
  );
}
