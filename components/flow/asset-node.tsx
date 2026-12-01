"use client";

import { ChevronDown, ChevronRight, Table2 } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { FlowNode, FlowNodeHandles, FlowNodeHeader, FlowNodeMeta, type FlowNodeTone, type FlowNodeWidth } from "./node";

export type FlowAssetColumn = {
  name: string;
  type?: string | null;
  description?: string | null;
};

export type FlowAssetNodeProps = {
  title: ReactNode;
  meta?: ReactNode;
  /** 表路径 / 库表名 */
  path?: ReactNode;
  columns?: FlowAssetColumn[];
  expanded?: boolean;
  onToggleExpand?: () => void;
  selected?: boolean;
  tone?: FlowNodeTone;
  width?: FlowNodeWidth;
  /** 展开后最多显示多少列，超出提示「还有 N 列」 */
  maxColumns?: number;
  className?: string;
  trailing?: ReactNode;
};

/**
 * 可展开表节点：收起只看标题，展开列出字段（血缘表达用）。
 * 展开按钮带 nodrag，避免拖动画布时误触。
 */
export function FlowAssetNode({
  title,
  meta,
  path,
  columns = [],
  expanded = true,
  onToggleExpand,
  selected = false,
  tone = "neutral",
  width = "lg",
  maxColumns = 12,
  className,
  trailing,
}: FlowAssetNodeProps) {
  const shown = expanded ? columns.slice(0, maxColumns) : [];
  const rest = expanded ? Math.max(0, columns.length - shown.length) : 0;

  const stop = (e: MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <FlowNode tone={tone} width={width} selected={selected} className={cn("flow-asset-node", expanded && "is-expanded", className)}>
      <FlowNodeHandles />
      <FlowNodeHeader
        icon={<Table2 size={13} />}
        title={title}
        trailing={
          <span className="flex items-center gap-1">
            {trailing}
            {onToggleExpand && columns.length > 0 ? (
              <button
                type="button"
                className="flow-asset-node__toggle nodrag nopan"
                aria-expanded={expanded}
                aria-label={expanded ? "收起字段" : "展开字段"}
                onClick={(e) => {
                  stop(e);
                  onToggleExpand();
                }}
                onMouseDown={stop}
              >
                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <span className="type-micro tabular-nums">{columns.length}</span>
              </button>
            ) : null}
          </span>
        }
      />
      {meta ? <FlowNodeMeta>{meta}</FlowNodeMeta> : null}
      {path ? <p className="flow-asset-node__path">{path}</p> : null}
      {expanded && shown.length > 0 ? (
        <ul className="flow-asset-node__columns">
          {shown.map((col) => (
            <li key={col.name} title={col.description || undefined}>
              <span className="flow-asset-node__col-name">{col.name}</span>
              {col.type ? <span className="flow-asset-node__col-type">{col.type}</span> : null}
            </li>
          ))}
          {rest > 0 ? <li className="flow-asset-node__col-more">还有 {rest} 列</li> : null}
        </ul>
      ) : null}
    </FlowNode>
  );
}
