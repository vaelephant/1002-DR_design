"use client";

import type { ReactNode } from "react";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/**
 * 节点详情抽屉：右侧滑出，头部和底部操作钉住，中间内容区滚动。
 *
 * 与 AGENTS 的约定一致：点节点用侧栏，不跳页；底栏按钮固定，不随内容滚走。
 */
export function FlowNodeDrawer({
  open,
  onOpenChange,
  title,
  subtitle,
  footer,
  children,
  wide = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className={cn("flow-drawer", wide ? "sm:max-w-xl" : "sm:max-w-md")}>
        <SheetHeader className="flow-drawer__header">
          <SheetTitle className="text-left">{title}</SheetTitle>
          <SheetDescription className={cn("text-left", !subtitle && "sr-only")}>{subtitle ?? "节点详情"}</SheetDescription>
        </SheetHeader>
        <div className="flow-drawer__body">{children}</div>
        {footer ? <div className="flow-drawer__footer">{footer}</div> : null}
      </SheetContent>
    </Sheet>
  );
}

export function FlowNodeSection({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="flow-drawer__section">
      <h3 className="flow-drawer__section-title">{title}</h3>
      {children}
    </section>
  );
}

export function FlowNodeData({ items }: { items: { label: ReactNode; value: ReactNode }[] }) {
  return (
    <dl className="flow-drawer__grid">
      {items.map((item, index) => (
        <div className="flow-drawer__datum" key={index}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
