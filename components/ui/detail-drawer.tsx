"use client";

import type { ReactNode } from "react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const SIZE_CLASS = {
  sm: "data-[side=right]:sm:max-w-sm data-[side=left]:sm:max-w-sm",
  md: "data-[side=right]:sm:max-w-lg data-[side=left]:sm:max-w-lg",
  lg: "data-[side=right]:sm:max-w-2xl data-[side=left]:sm:max-w-2xl",
  xl: "data-[side=right]:sm:max-w-4xl data-[side=left]:sm:max-w-4xl",
} as const;

export type DetailDrawerSize = keyof typeof SIZE_CLASS;

export type DetailDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** 标题行状态徽标等 */
  status?: ReactNode;
  children?: ReactNode;
  /** 钉在底部，不随内容滚动 */
  footer?: ReactNode;
  side?: "right" | "left";
  size?: DetailDrawerSize;
  className?: string;
  /** 内容区内边距更紧（兼容旧 Drawer compact） */
  compact?: boolean;
  showCloseButton?: boolean;
};

/**
 * 详情抽屉：统一头（标题/状态/说明）、可滚动内容、固定底栏。
 * 基于 Sheet；新详情侧栏优先用本组件，不要各页手写底栏是否钉住。
 */
export function DetailDrawer({
  open,
  onOpenChange,
  title,
  description,
  status,
  children,
  footer,
  side = "right",
  size = "md",
  className,
  compact = false,
  showCloseButton = true,
}: DetailDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        showCloseButton={showCloseButton}
        className={cn("w-full gap-0 p-0", SIZE_CLASS[size], className)}
      >
        <SheetHeader className="shrink-0 border-b pr-12">
          <SheetTitle className="flex flex-wrap items-center gap-2 type-title">
            {title}
            {status}
          </SheetTitle>
          {description ? <SheetDescription>{description}</SheetDescription> : null}
        </SheetHeader>
        <div className={cn("@container min-h-0 flex-1 overflow-y-auto", compact ? "p-3" : "px-4 py-4")}>{children}</div>
        {footer ? (
          <div className="mt-auto flex shrink-0 flex-col gap-2 border-t bg-popover p-4 sm:flex-row sm:flex-wrap sm:justify-end">
            {footer}
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
