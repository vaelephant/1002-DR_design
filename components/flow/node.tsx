"use client";

import { Handle, Position } from "@xyflow/react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** 节点统一宽度：小型状态块 / 标准卡片 / 宽卡片（图内不要再各写 w-48、w-52）。 */
export const FLOW_NODE_WIDTH = { sm: 176, md: 208, lg: 248 } as const;

export type FlowNodeWidth = keyof typeof FLOW_NODE_WIDTH;

/** 状态色统一走语义 tone，不在页面里写 border-red-500 这类色号。 */
export type FlowNodeTone = "neutral" | "accent" | "ok" | "warn" | "danger" | "muted";

export function FlowNode({
  tone = "neutral",
  width = "md",
  selected = false,
  className,
  style,
  children,
  ...props
}: ComponentProps<"div"> & { tone?: FlowNodeTone; width?: FlowNodeWidth; selected?: boolean }) {
  return (
    <div
      className={cn("flow-node", className)}
      data-tone={tone}
      data-selected={selected || undefined}
      style={{ width: FLOW_NODE_WIDTH[width], ...style }}
      tabIndex={0}
      {...props}
    >
      {children}
    </div>
  );
}

export function FlowNodeHeader({
  icon,
  title,
  trailing,
}: {
  icon?: ReactNode;
  title: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <div className="flow-node__header">
      {icon ? <span className="flow-node__icon">{icon}</span> : null}
      <span className="flow-node__title">{title}</span>
      {trailing ? <span className="flow-node__trailing">{trailing}</span> : null}
    </div>
  );
}

export function FlowNodeMeta({ children, ...props }: ComponentProps<"p">) {
  return (
    <p className="flow-node__meta" {...props}>
      {children}
    </p>
  );
}

export function FlowNodeMetric({
  value,
  unit,
  note,
}: {
  value: ReactNode;
  unit?: string;
  note?: ReactNode;
}) {
  return (
    <div className="flow-node__metric">
      <b>{value}</b>
      {unit ? <span>{unit}</span> : null}
      {note ? <em>{note}</em> : null}
    </div>
  );
}

export function FlowNodeStatus({ tone = "ok", children }: { tone?: FlowNodeTone; children: ReactNode }) {
  return (
    <span className="flow-node__status" data-tone={tone}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

/**
 * 隐形连接点：保证边能挂上，但默认不画出来；
 * 需要连线编辑时传 `connectable`，悬停节点才显现。
 */
export function FlowNodeHandles({
  target = Position.Left,
  source = Position.Right,
  connectable = false,
}: {
  target?: Position;
  source?: Position;
  connectable?: boolean;
}) {
  return (
    <>
      <Handle type="target" position={target} className={cn("flow-handle", connectable && "is-connectable")} isConnectable={connectable} />
      <Handle type="source" position={source} className={cn("flow-handle", connectable && "is-connectable")} isConnectable={connectable} />
    </>
  );
}
