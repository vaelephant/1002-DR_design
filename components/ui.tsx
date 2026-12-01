"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cloneElement, Fragment, isValidElement, useId, useMemo, type ButtonHTMLAttributes, type ReactNode, type HTMLAttributes } from "react";
import type { Level } from "@/lib/types";
import { navBreadcrumbs } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button as FoundationButton } from "@/components/ui/button";
import { Card as FoundationCard, CardHeader, CardTitle, CardAction, CardContent } from "@/components/ui/card";
import { Alert as FoundationAlert } from "@/components/ui/alert";
import { Empty as FoundationEmpty, EmptyHeader, EmptyDescription } from "@/components/ui/empty";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { Field as FoundationField, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { nativeControlStyles } from "@/components/ui/control-styles";
import { tableStyles } from "@/components/ui/table";
import { MetricTile, MetricTiles } from "@/components/ui/metric";
import { StatusBadge, StatusText, statusToneFromLevel } from "@/components/ui/status";

/** Compatibility API: existing pages keep their props; styles belong to ui/*.
 * New code should use the primitive components and full composition directly. */

export function PageHeader({
  title,
  desc,
  actions,
  meta,
  tabs,
  eyebrow,
  leading,
  variant = "page",
  className,
}: {
  title: ReactNode;
  desc?: ReactNode;
  actions?: ReactNode;
  /** 标题上方。不传则按侧栏生成可点击面包屑；传 null 关闭；传入节点时仍保留面包屑，节点跟在后面 */
  eyebrow?: ReactNode | null;
  /** 标题下方的补充信息（更新时间、状态徽标、来源等） */
  meta?: ReactNode;
  /** 标题下方的页签/分段导航，统一带底边框 */
  tabs?: ReactNode;
  /** bar 变体左侧的前置操作（展开侧栏、返回等） */
  leading?: ReactNode;
  /** page：页面标题；bar：应用内紧凑工具栏（如问答/工作台顶部） */
  variant?: "page" | "bar";
  className?: string;
}) {
  const pathname = usePathname();
  const crumbs = useMemo(() => navBreadcrumbs(pathname), [pathname]);

  if (variant === "bar") {
    return (
      <header className={cn("flex h-12 shrink-0 items-center gap-1", className)}>
        {leading}
        <h1 className="type-title px-2">{title}</h1>
        {desc ? <span className="type-aux hidden min-w-0 flex-1 truncate text-muted-foreground md:block">{desc}</span> : null}
        {actions ? <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div> : null}
      </header>
    );
  }

  const showTrail = eyebrow !== null;

  return (
    <header className={cn("mb-5", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64">
          {showTrail && crumbs.length > 0 ? (
            <Breadcrumb className="mb-1">
              <BreadcrumbList className="text-xs">
                {crumbs.map((crumb, i) => {
                  const last = i === crumbs.length - 1;
                  const clickable = !last && Boolean(crumb.href) && crumb.href !== pathname;
                  return (
                    <Fragment key={`${crumb.label}-${i}`}>
                      {i > 0 ? <BreadcrumbSeparator /> : null}
                      <BreadcrumbItem>
                        {clickable ? (
                          <Link
                            href={crumb.href!}
                            className="transition-colors hover:text-foreground hover:underline"
                          >
                            {crumb.label}
                          </Link>
                        ) : last ? (
                          <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                        ) : (
                          <span>{crumb.label}</span>
                        )}
                      </BreadcrumbItem>
                    </Fragment>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          ) : null}
          {eyebrow && eyebrow !== null ? <div className="mb-1">{eyebrow}</div> : null}
          <h1 className="type-page">{title}</h1>
          {desc ? <p className="type-aux mt-1 text-muted-foreground">{desc}</p> : null}
          {meta ? <div className="type-aux mt-2 flex flex-wrap items-center gap-2">{meta}</div> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {tabs ? <div className="mt-4 border-b border-border">{tabs}</div> : null}
    </header>
  );
}

export function Card({
  title,
  extra,
  children,
  className = "",
  id,
}: {
  title?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <FoundationCard id={id} className={cn(id && "search-target", className)}>
      {(title || extra) && (
        <CardHeader>
          {title && <CardTitle><h2>{title}</h2></CardTitle>}
          {extra && <CardAction>{extra}</CardAction>}
        </CardHeader>
      )}
      <CardContent>{children}</CardContent>
    </FoundationCard>
  );
}

export function Stat({
  icon: _icon,
  tone = "brand",
  label,
  value,
  sub,
  href,
}: {
  icon?: ReactNode;
  tone?: "brand" | "danger";
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  href?: string;
}) {
  return <MetricTile label={label} value={value} hint={sub} tone={tone === "danger" ? "danger" : "neutral"} href={href} />;
}

export { MetricTiles, MetricTile };

export function Status({ level, children }: { level: Level | "running"; children: ReactNode }) {
  return (
    <StatusText tone={statusToneFromLevel(level)} pulse={level === "running"}>
      {children}
    </StatusText>
  );
}

export function Tag({ level, children }: { level: Level | "running" | "info"; children: ReactNode }) {
  return <StatusBadge tone={statusToneFromLevel(level)}>{children}</StatusBadge>;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "default" | "danger" };

export function Button({ variant = "default", className = "", ...props }: ButtonProps) {
  const variants = { primary: "default", default: "outline", danger: "destructive" } as const;
  // Preserve the native button's default submit behavior in existing forms.
  return <FoundationButton type="submit" {...props} variant={variants[variant]} className={className} />;
}

export function Alert({ level, children }: { level: Level; children: ReactNode }) {
  const variants = { ok: "success", warn: "warning", error: "error", none: "default" } as const;
  return <FoundationAlert variant={variants[level]} className="mb-4">{children}</FoundationAlert>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <FoundationEmpty><EmptyHeader><EmptyDescription>{children}</EmptyDescription></EmptyHeader></FoundationEmpty>;
}

/** @deprecated 新详情侧栏请用 `DetailDrawer`；本函数保留旧调用参数。 */
export function Drawer({
  open,
  title,
  onClose,
  footer,
  compact,
  children,
}: {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <DetailDrawer
      open={open}
      onOpenChange={(next) => { if (!next) onClose(); }}
      title={title}
      description={<span className="sr-only">详情与配置侧栏</span>}
      footer={footer}
      compact={compact}
      size="xl"
      className="data-[side=right]:sm:max-w-3xl data-[side=left]:sm:max-w-3xl"
    >
      {children}
    </DetailDrawer>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  const generatedId = useId();
  // Preserve existing ids and handlers; native controls keep their implicit-label behavior.
  const child = isValidElement<HTMLAttributes<HTMLElement> & { disabled?: boolean }>(children) ? children : null;
  const id = child?.props.id ?? generatedId;
  const descriptionId = `${id}-description`;
  return (
    <FoundationField data-invalid={!!error} data-disabled={child?.props.disabled || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {child ? cloneElement(child, { id, "aria-invalid": child.props["aria-invalid"] ?? (!!error || undefined), "aria-describedby": [child.props["aria-describedby"], error || hint ? descriptionId : undefined].filter(Boolean).join(" ") || undefined }) : children}
      {error ? (
        <FieldError id={descriptionId}>
          {error}
        </FieldError>
      ) : hint ? (
        <FieldDescription id={descriptionId}>{hint}</FieldDescription>
      ) : null}
    </FoundationField>
  );
}

export const input = nativeControlStyles;
export const inputInvalid = "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";

export const th = cn(tableStyles.head, "text-sm");
export const td = cn(tableStyles.cell, "text-sm");
export const tableWrap = cn(tableStyles.container, "rounded-lg border border-border");
export const thead = tableStyles.header;
export const row = tableStyles.row;
