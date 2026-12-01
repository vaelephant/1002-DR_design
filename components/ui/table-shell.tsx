"use client";

import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { StateView } from "@/components/ui/state-view";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type TableAlign = "left" | "center" | "right";

export type TableShellColumn<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: TableAlign;
  className?: string;
  headerClassName?: string;
  /** 需要响应式隐藏的列，例如 "@5xl:table-cell" 配合 hidden */
  responsive?: string;
};

const ALIGN: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export type TableShellProps<T> = {
  /** 表格无障碍名称（也会作为 sr-only caption） */
  label: string;
  title?: ReactNode;
  description?: ReactNode;
  /** 右上角操作 */
  actions?: ReactNode;
  /** 标题下方筛选区（搜索框、Select、区间切换等） */
  filters?: ReactNode;

  /** 数据模式：给 columns + rows；子表格模式：直接给 children */
  columns?: TableShellColumn<T>[];
  rows?: T[];
  rowKey?: (row: T) => string | number;
  children?: ReactNode;

  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** 子表格模式无法推断空态时用这个覆盖 */
  empty?: boolean;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;

  onRowClick?: (row: T) => void;
  selectedKey?: string | number | null;

  stickyHeader?: boolean;
  dense?: boolean;
  maxHeight?: number | string;
  skeletonRows?: number;
  /** 底部：合计、分页等 */
  footer?: ReactNode;
  className?: string;
  /** 嵌在 Card 里时关掉自带边框 */
  bordered?: boolean;
};

/**
 * 表格壳：标题区 + 工具栏 + 三态 + 表格 + 底栏。
 *
 * 两种用法：
 * 1. 数据模式：`columns` + `rows` + `rowKey`，新列表页直接用；
 * 2. 子表格模式：把现有 `<Table>…</Table>` 放进 `children`，先统一三态和工具栏，再逐步改列。
 */
export function TableShell<T>({
  label,
  title,
  description,
  actions,
  filters,
  columns,
  rows,
  rowKey,
  children,
  loading = false,
  error = null,
  onRetry,
  empty,
  emptyTitle,
  emptyDescription,
  emptyAction,
  onRowClick,
  selectedKey,
  stickyHeader = false,
  dense = false,
  maxHeight,
  skeletonRows = 6,
  footer,
  className,
  bordered = true,
}: TableShellProps<T>) {
  const hasToolbar = Boolean(title || description || actions || filters);
  const isEmpty = empty ?? (columns ? (rows?.length ?? 0) === 0 : false);
  const columnCount = columns?.length ?? 1;

  const content = loading ? (
    <Table>
      <TableCaption className="sr-only">{label}</TableCaption>
      <TableHeader>
        <TableRow>
          {columns?.length
            ? columns.map((column) => (
                <TableHead key={column.key} className={cn(ALIGN[column.align ?? "left"], column.headerClassName, column.responsive)}>
                  {column.header}
                </TableHead>
              ))
            : Array.from({ length: 5 }, (_, i) => (
                <TableHead key={i} aria-hidden="true">
                  <Skeleton className="h-3 w-16" />
                </TableHead>
              ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: skeletonRows }, (_, row) => (
          <TableRow key={row} data-skeleton="true">
            {Array.from({ length: columnCount }, (_, col) => (
              <TableCell key={col}>
                <Skeleton className={cn("h-4", col === 0 ? "w-32" : "w-20")} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ) : error ? (
    <StateView state="error" description={error} onRetry={onRetry} minHeight={200} />
  ) : isEmpty ? (
    <StateView state="empty" title={emptyTitle} description={emptyDescription} action={emptyAction} minHeight={200} />
  ) : columns && rows ? (
    <Table>
      <TableCaption className="sr-only">{label}</TableCaption>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.key} className={cn(ALIGN[column.align ?? "left"], column.headerClassName, column.responsive)}>
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const key = rowKey?.(row) ?? undefined;
          return (
            <TableRow
              key={key}
              data-state={selectedKey != null && selectedKey === key ? "selected" : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(onRowClick && "cursor-pointer")}
            >
              {columns.map((column) => (
                <TableCell key={column.key} className={cn(ALIGN[column.align ?? "left"], column.className, column.responsive)}>
                  {column.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  ) : (
    children
  );

  return (
    <section
      className={cn("min-w-0 @container", bordered && "overflow-hidden rounded-lg border border-border bg-card", className)}
      aria-label={label}
      aria-busy={loading || undefined}
    >
      {hasToolbar ? (
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3">
          {title || description || actions ? (
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                {title ? <h2 className="type-title">{title}</h2> : null}
                {description ? <p className="type-aux mt-0.5 text-muted-foreground">{description}</p> : null}
              </div>
              {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
            </div>
          ) : null}
          {filters ? <div className="flex flex-wrap items-center gap-2">{filters}</div> : null}
        </div>
      ) : null}

      <div
        className={cn(
          "min-w-0 overflow-x-auto",
          dense && "[&_td]:py-1.5 [&_th]:h-8",
          stickyHeader && "[&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10 [&_th]:bg-card",
        )}
        style={maxHeight ? { maxHeight, overflowY: "auto" } : undefined}
      >
        {content}
      </div>

      {footer ? <div className="type-aux border-t border-border px-4 py-2 text-muted-foreground">{footer}</div> : null}
    </section>
  );
}
