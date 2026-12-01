"use client";

import type { ReactNode } from "react";

import { CodeSnippet } from "@/components/ui/code-snippet";
import { cn } from "@/lib/utils";

import { FlowNodeData, FlowNodeDrawer, FlowNodeSection } from "./drawer";

export type FlowEdgeInfoData = {
  /** 源节点展示名 */
  source: ReactNode;
  /** 目标节点展示名 */
  target: ReactNode;
  /** 转换说明（模型 description 等） */
  description?: ReactNode;
  /** 编译 / 转换 SQL；无则不展示代码块 */
  sql?: string | null;
  /** 额外键值（层、物化方式等） */
  extras?: { label: ReactNode; value: ReactNode }[];
};

/**
 * 边信息内容：源 / 目标 / 说明 / SQL。
 * 可塞进 FlowEdgeDrawer，也可嵌在其它侧栏里。
 */
export function FlowEdgeInfo({
  source,
  target,
  description,
  sql,
  extras,
  className,
}: FlowEdgeInfoData & { className?: string }) {
  const items = [
    { label: "源", value: source },
    { label: "目标", value: target },
    ...(extras ?? []),
  ];
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <FlowNodeSection title="边信息">
        <FlowNodeData items={items} />
      </FlowNodeSection>
      {description ? (
        <FlowNodeSection title="说明">
          <p className="type-body text-muted-foreground whitespace-pre-wrap">{description}</p>
        </FlowNodeSection>
      ) : null}
      {sql ? (
        <FlowNodeSection title="SQL">
          <CodeSnippet code={sql} language="sql" title="转换 SQL" maxHeightClass="max-h-64" />
        </FlowNodeSection>
      ) : null}
      {!description && !sql ? (
        <p className="type-aux text-muted-foreground">这条边没有附带说明或 SQL。</p>
      ) : null}
    </div>
  );
}

/**
 * 点边看侧栏：与 FlowNodeDrawer 同一套头/底钉住约定。
 */
export function FlowEdgeDrawer({
  open,
  onOpenChange,
  title = "边信息",
  subtitle,
  footer,
  wide = true,
  info,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  /** 标准边信息；与 children 二选一或并用（info 在上） */
  info?: FlowEdgeInfoData | null;
  children?: ReactNode;
}) {
  return (
    <FlowNodeDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      subtitle={subtitle}
      footer={footer}
      wide={wide}
    >
      {info ? <FlowEdgeInfo {...info} /> : null}
      {children ?? null}
    </FlowNodeDrawer>
  );
}
