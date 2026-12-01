import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import type { Level } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * 业务状态语义：正常 / 注意 / 异常 / 信息 / 运行中 / 中性。
 *
 * 颜色只引用 `--status-*` 令牌（见 app/globals.css），不再各页面自己写
 * `text-red-500`、`bg-warning` 或维护一套 LEVEL_TEXT 映射。
 * 状态必须同时有文字，不只用颜色表达。
 */
export type StatusTone = "ok" | "warn" | "danger" | "info" | "running" | "neutral";

export const STATUS_TONES: readonly StatusTone[] = ["ok", "warn", "danger", "info", "running", "neutral"] as const;

/** 非 Tailwind 场景（SVG、canvas、图表配置）直接取变量名。 */
export const STATUS_TONE_VAR: Record<StatusTone, string> = {
  ok: "--status-success",
  warn: "--status-warning",
  danger: "--status-error",
  info: "--status-info",
  running: "--status-info",
  neutral: "--status-neutral",
};

const TONE_CLASS: Record<StatusTone, { text: string; dot: string; badge: string }> = {
  ok: {
    text: "text-status-success",
    dot: "bg-status-success",
    badge: "border-status-success/30 bg-status-success/10 text-status-success",
  },
  warn: {
    text: "text-status-warning",
    dot: "bg-status-warning",
    badge: "border-status-warning/35 bg-status-warning/12 text-status-warning",
  },
  danger: {
    text: "text-status-error",
    dot: "bg-status-error",
    badge: "border-status-error/30 bg-status-error/10 text-status-error",
  },
  info: {
    text: "text-status-info",
    dot: "bg-status-info",
    badge: "border-status-info/30 bg-status-info/10 text-status-info",
  },
  running: {
    text: "text-status-info",
    dot: "bg-status-info",
    badge: "border-status-info/30 bg-status-info/10 text-status-info",
  },
  neutral: {
    text: "text-muted-foreground",
    dot: "bg-muted-foreground/50",
    badge: "border-border bg-muted/60 text-muted-foreground",
  },
};

/** 旧 Level（ok/warn/error/none/running）→ 新 tone，供兼容层使用。 */
export function statusToneFromLevel(level: Level | "running" | "info" | null | undefined): StatusTone {
  switch (level) {
    case "ok":
      return "ok";
    case "warn":
      return "warn";
    case "error":
      return "danger";
    case "running":
      return "running";
    case "info":
      return "info";
    default:
      return "neutral";
  }
}

/** 状态徽标：软底 + 同色描边 + 同色文字，尺寸跟随 Badge。 */
export function StatusBadge({
  tone = "neutral",
  children,
  className,
  title,
}: {
  tone?: StatusTone;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <Badge variant="outline" shape="status" className={cn(TONE_CLASS[tone].badge, className)} title={title}>
      {children}
    </Badge>
  );
}

/** 状态点：只表示状态，必须和文字一起用（图例、表格行等）。 */
export function StatusDot({
  tone = "neutral",
  pulse = false,
  className,
}: {
  tone?: StatusTone;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-1.5 shrink-0 rounded-full", TONE_CLASS[tone].dot, (pulse || tone === "running") && "animate-pulse", className)}
    />
  );
}

/** 点 + 文字的一行状态（表格、列表、详情默认用它）。 */
export function StatusText({
  tone = "neutral",
  pulse = false,
  children,
  className,
}: {
  tone?: StatusTone;
  pulse?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("type-body inline-flex items-center gap-1.5", TONE_CLASS[tone].text, className)} data-tone={tone}>
      <StatusDot tone={tone} pulse={pulse} />
      {children}
    </span>
  );
}
