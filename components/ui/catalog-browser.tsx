"use client";

import { useState, type ReactNode } from "react";
import { LayoutGrid, List, Search } from "lucide-react";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import { TableShell, type TableShellColumn } from "@/components/ui/table-shell";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export type CatalogView = "list" | "card";

/** 行内操作区：列表默认靠右，卡片可改 `className`。 */
export function CatalogRowActions({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("inline-flex flex-nowrap items-center justify-end gap-1.5", className)}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  );
}

export type CatalogBrowserProps<T> = {
  label: string;
  title: ReactNode;
  description?: ReactNode;
  items: T[];
  filtered: T[];
  rowKey: (row: T) => string | number;
  columns: TableShellColumn<T>[];
  q: string;
  onQueryChange: (value: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  unit?: string;
  onReset: () => void;
  onRowClick?: (row: T) => void;
  renderCard: (row: T) => ReactNode;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
  defaultView?: CatalogView;
  className?: string;
};

/**
 * 目录式列表/卡片壳：TableShell + 搜索 FilterBar + 列表/卡片切换。
 * 业务列与卡片内容由调用方传入；操作列建议 `align: "right"` 并包一层 `CatalogRowActions`。
 */
export function CatalogBrowser<T>({
  label,
  title,
  description,
  items,
  filtered,
  rowKey,
  columns,
  q,
  onQueryChange,
  searchPlaceholder = "搜索",
  searchAriaLabel = "搜索",
  unit = "个",
  onReset,
  onRowClick,
  renderCard,
  emptyTitle,
  emptyDescription,
  emptyAction,
  defaultView = "list",
  className,
}: CatalogBrowserProps<T>) {
  const [view, setView] = useState<CatalogView>(defaultView);

  return (
    <TableShell
      label={label}
      title={title}
      description={description}
      className={className}
      actions={
        <ToggleGroup
          variant="outline"
          size="sm"
          spacing={0}
          value={[view]}
          onValueChange={(value) => value[0] && setView(value[0] as CatalogView)}
          aria-label="列表或卡片"
        >
          <ToggleGroupItem value="list" aria-label="列表">
            <List />
          </ToggleGroupItem>
          <ToggleGroupItem value="card" aria-label="卡片">
            <LayoutGrid />
          </ToggleGroupItem>
        </ToggleGroup>
      }
      filters={
        <FilterBar
          className="mb-0 border-0 bg-transparent px-0 py-0"
          count={filtered.length}
          total={items.length}
          unit={unit}
          onReset={onReset}
        >
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchAriaLabel}
              className="pl-8"
            />
          </div>
        </FilterBar>
      }
      columns={view === "list" ? columns : undefined}
      rows={view === "list" ? filtered : undefined}
      rowKey={rowKey}
      onRowClick={view === "list" ? onRowClick : undefined}
      empty={filtered.length === 0}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={emptyAction}
      dense={view === "list"}
    >
      {view === "card" && filtered.length ? (
        <div className="grid gap-3 p-3 sm:grid-cols-2">{filtered.map((row) => renderCard(row))}</div>
      ) : null}
    </TableShell>
  );
}
