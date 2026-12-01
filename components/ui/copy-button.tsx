"use client";

import { Check, Copy } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CopyButtonProps = {
  text: string;
  /** 无障碍名称；默认「复制」 */
  label?: string;
  /** 复制成功后的提示，走 aria-live */
  copiedLabel?: string;
  variant?: "ghost" | "outline" | "secondary";
  size?: "icon-sm" | "icon-xs" | "sm" | "default";
  className?: string;
  /** 非图标按钮时显示的文案 */
  children?: ReactNode;
};

/**
 * 统一复制：成功有短暂勾选反馈 + aria-live，避免各页自写 navigator.clipboard。
 */
export function CopyButton({
  text,
  label = "复制",
  copiedLabel = "已复制",
  variant = "ghost",
  size = "icon-sm",
  className,
  children,
}: CopyButtonProps) {
  const [done, setDone] = useState(false);
  const liveId = useId();
  const iconOnly = size === "icon-sm" || size === "icon-xs";

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 1500);
    } catch {
      setDone(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={cn(className)}
        aria-label={done ? copiedLabel : label}
        aria-describedby={liveId}
        onClick={() => void copy()}
      >
        {done ? <Check /> : <Copy />}
        {!iconOnly ? (done ? copiedLabel : children ?? label) : null}
      </Button>
      <span id={liveId} className="sr-only" aria-live="polite">
        {done ? copiedLabel : ""}
      </span>
    </>
  );
}
