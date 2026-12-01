"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export type LogConsoleTone = "neutral" | "ok" | "warn" | "error";

const TONE_CLASS: Record<LogConsoleTone, string> = {
  neutral: "text-slate-100",
  ok: "text-green-400",
  warn: "text-amber-300",
  error: "text-red-400",
};

export function LogConsole({
  text,
  title = "执行日志",
  description,
  emptyMessage = "暂无可展示的日志。",
  tone = "neutral",
  follow = true,
  onFollowChange,
  showFollow = true,
  showCopy = true,
  expanded = false,
  compact = false,
  maxHeightClass,
  className,
  actions,
}: {
  text: string;
  title?: string;
  description?: ReactNode;
  emptyMessage?: string;
  tone?: LogConsoleTone;
  /** 受控自动跟随；不传则组件内自管。 */
  follow?: boolean;
  onFollowChange?: (follow: boolean) => void;
  showFollow?: boolean;
  showCopy?: boolean;
  expanded?: boolean;
  /** 无卡片壳，适合抽屉内探测输出。 */
  compact?: boolean;
  maxHeightClass?: string;
  className?: string;
  actions?: ReactNode;
}) {
  const [internalFollow, setInternalFollow] = useState(true);
  const following = onFollowChange ? follow : internalFollow;
  const setFollowing = onFollowChange ?? setInternalFollow;
  const log = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (following) log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [text, following]);

  const body = (
    <pre
      ref={log}
      tabIndex={0}
      aria-label={title}
      className={cn(
        "min-w-0 overflow-auto font-mono text-xs leading-6 whitespace-pre-wrap break-all",
        compact
          ? cn("max-h-40 rounded-md border border-neutral-800 bg-black px-3 py-2", TONE_CLASS[tone])
          : cn(
              "min-h-32 resize-y rounded-lg border bg-muted/40 p-4",
              maxHeightClass ?? (expanded ? "h-96 max-h-[40rem]" : "h-48 max-h-[40rem]"),
              TONE_CLASS[tone] === TONE_CLASS.neutral ? "text-foreground" : TONE_CLASS[tone],
            ),
      )}
    >
      {text || emptyMessage}
    </pre>
  );

  if (compact) {
    return <div className={cn(className)}>{body}</div>;
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-wrap items-start justify-between gap-3 border-b">
        <div className="flex min-w-48 flex-1 flex-col gap-1">
          <CardTitle className="flex items-center gap-2 type-title">
            <Terminal className="size-4" />
            {title}
          </CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        <CardAction className="flex flex-wrap gap-2">
          {actions}
          {showFollow ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFollowing(!following)}
              aria-pressed={following}
            >
              {following ? <Pause data-icon="inline-start" /> : <Play data-icon="inline-start" />}
              {following ? "暂停跟随" : "自动跟随"}
            </Button>
          ) : null}
          {showCopy ? (
            <CopyButton text={text} size="sm" variant="outline" className={!text ? "pointer-events-none opacity-50" : undefined}>
              复制日志
            </CopyButton>
          ) : null}
        </CardAction>
      </CardHeader>
      <CardContent className="min-w-0 pt-4">{body}</CardContent>
    </Card>
  );
}
