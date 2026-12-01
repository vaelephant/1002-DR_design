"use client";

import {
  Background,
  BackgroundVariant,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useReactFlow,
  type Edge,
  type EdgeTypes,
  type FitViewOptions,
  type Node,
  type NodeTypes,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
  type ReactFlowInstance,
} from "@xyflow/react";
import { Map as MapIcon, Maximize2, Minus, Plus } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { flowEdgeTypes, type FlowEdgeTone } from "./edges";

export type FlowCanvasProps<T extends Node = Node> = {
  /** 画布无障碍名称，例如「采集链路拓扑」 */
  label: string;
  nodes: T[];
  edges: Edge[];
  nodeTypes?: NodeTypes;
  edgeTypes?: EdgeTypes;

  onNodesChange?: OnNodesChange<T>;
  onEdgesChange?: OnEdgesChange;
  onNodeClick?: (node: T) => void;
  /** 点边看详情（血缘 SQL 等）；只读画布也可点 */
  onEdgeClick?: (edge: Edge) => void;
  onPaneClick?: () => void;

  /** 允许手动连线时才传；不传 = 只读拓扑 */
  onConnect?: (connection: { source: string; target: string }) => void;
  isValidConnection?: (source: string, target: string) => boolean;
  onDeleteNodes?: (ids: string[]) => void;

  /** 只读：禁止拖动节点，保留平移与缩放 */
  readOnly?: boolean;
  /** 高度：数字（px）或 CSS 字符串，默认 420px */
  height?: number | string;
  minZoom?: number;
  maxZoom?: number;

  /** 首次进入自动 fitView；默认 true */
  autoFit?: boolean;
  /** 图结构变化后需要重新 fitView 时改变这个值 */
  fitToken?: string | number;
  fitViewOptions?: FitViewOptions;

  controls?: boolean;
  minimap?: boolean;
  /** 右上角自定义操作（不传则不显示） */
  toolbar?: ReactNode;
  /** 左下角图例；用 FlowLegend 构造 */
  legend?: ReactNode;
  /** 0 节点时的空态 */
  empty?: ReactNode;

  className?: string;
  style?: CSSProperties;
  onInit?: (instance: ReactFlowInstance<T>) => void;
};

/**
 * 统一画布：无限画布 + 点阵底 + 适配画布 + 只读/可编辑两档。
 *
 * - 平移：拖拽画布；缩放：捏合或 Ctrl/⌘ + 滚轮，双击放大
 * - 进入时 fitView；`fitToken` 变化时重新适配
 * - 只读（readOnly 或不传 onNodesChange）时节点不可拖动，仍然可以平移缩放
 */
export function FlowCanvas<T extends Node = Node>({ onInit, ...props }: FlowCanvasProps<T>) {
  return (
    <ReactFlowProvider>
      <FlowBoard<T> {...props} onInit={onInit} />
    </ReactFlowProvider>
  );
}

/** 只在客户端渲染画布：服务端先输出同尺寸占位，避免测量和 hydration 抖动。 */
const subscribeNothing = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

function FlowBoard<T extends Node>({
  label,
  nodes,
  edges,
  nodeTypes,
  edgeTypes = flowEdgeTypes,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  onEdgeClick,
  onPaneClick,
  onConnect,
  isValidConnection,
  onDeleteNodes,
  readOnly = false,
  height = 420,
  minZoom = 0.1,
  maxZoom = 2,
  autoFit = true,
  fitToken,
  fitViewOptions,
  controls = true,
  minimap = false,
  toolbar,
  legend,
  empty,
  className,
  style,
  onInit,
}: FlowCanvasProps<T>) {
  const { resolvedTheme } = useTheme();
  const { fitView } = useReactFlow();
  const mounted = useIsClient();
  const fitted = useRef(false);
  const [minimapOverride, setMinimapOverride] = useState<boolean | null>(null);
  const showMinimap = minimapOverride ?? minimap;

  // 节点需要被 React Flow 量出尺寸才会出现在小地图里；只读画布也要接收 dimensions 变更，
  // 所以内部维护一份节点副本（同步保留拖动后的位置与已测尺寸），再转给外部 onNodesChange。
  const [boardNodes, setBoardNodes, applyBoardChanges] = useNodesState<T>(nodes);

  useEffect(() => {
    setBoardNodes((current) => {
      const lookup = new Map(current.map((node) => [node.id, node]));
      return nodes.map((node) => {
        const existing = lookup.get(node.id);
        return existing ? { ...node, position: existing.position, measured: existing.measured } : node;
      });
    });
  }, [nodes, setBoardNodes]);

  const handleNodesChange = useCallback(
    (changes: Parameters<typeof applyBoardChanges>[0]) => {
      applyBoardChanges(changes);
      onNodesChange?.(changes);
    },
    [applyBoardChanges, onNodesChange],
  );

  const fitPad = fitViewOptions?.padding ?? 0.2;
  const fitMaxZoom = fitViewOptions?.maxZoom ?? 1;

  useEffect(() => {
    if (!mounted || nodes.length === 0) return;
    if (!autoFit && fitted.current) return;
    const timer = window.setTimeout(() => {
      void fitView({ padding: fitPad, maxZoom: fitMaxZoom, duration: fitted.current ? 220 : 0 });
      fitted.current = true;
    }, 50);
    return () => window.clearTimeout(timer);
  }, [mounted, autoFit, fitToken, nodes.length, fitView, fitPad, fitMaxZoom]);

  const draggable = !readOnly && Boolean(onNodesChange);
  const connectable = Boolean(onConnect);

  const handleConnect: OnConnect | undefined = onConnect
    ? (connection) => {
        if (connection.source && connection.target) {
          onConnect({ source: connection.source, target: connection.target });
        }
      }
    : undefined;

  if (!mounted) {
    return <div className={cn("flow-canvas flow-canvas--skeleton", className)} style={{ height, ...style }} aria-hidden="true" />;
  }

  return (
    <section
      className={cn("flow-canvas", className)}
      style={{ height, ...style }}
      aria-label={label}
      aria-describedby={`${label}-hint`}
    >
      <ReactFlow
        nodes={boardNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick ? (_event, node) => onNodeClick(node) : undefined}
        onEdgeClick={onEdgeClick ? (_event, edge) => onEdgeClick(edge) : undefined}
        onPaneClick={onPaneClick}
        onConnect={handleConnect}
        isValidConnection={
          isValidConnection
            ? (connection) => Boolean(connection.source && connection.target && isValidConnection(connection.source, connection.target))
            : undefined
        }
        onNodesDelete={onDeleteNodes ? (deleted) => onDeleteNodes(deleted.map((node) => node.id)) : undefined}
        onInit={onInit}
        fitView
        fitViewOptions={{ padding: fitPad, maxZoom: fitMaxZoom }}
        minZoom={minZoom}
        maxZoom={maxZoom}
        nodesDraggable={draggable}
        nodesConnectable={connectable}
        nodeDragThreshold={4}
        elementsSelectable={!readOnly || Boolean(onEdgeClick)}
        selectNodesOnDrag={false}
        panOnDrag
        panOnScroll
        panOnScrollSpeed={0.85}
        zoomOnScroll
        zoomActivationKeyCode="Control"
        zoomOnPinch
        zoomOnDoubleClick
        preventScrolling
        deleteKeyCode={onDeleteNodes ? ["Backspace", "Delete"] : null}
        multiSelectionKeyCode={null}
        selectionOnDrag={false}
        onlyRenderVisibleElements={nodes.length > 80}
        connectionLineStyle={{ stroke: "var(--primary)", strokeWidth: 2 }}
        defaultEdgeOptions={{ type: "default" }}
        proOptions={{ hideAttribution: true }}
        colorMode={resolvedTheme === "dark" ? "dark" : "light"}
        style={{ background: "transparent" }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        {showMinimap ? (
          <MiniMap
            pannable
            zoomable
            nodeStrokeWidth={1.5}
            nodeColor="var(--muted-foreground)"
            maskColor="color-mix(in srgb, var(--muted-foreground) 12%, transparent)"
          />
        ) : null}
      </ReactFlow>

      {controls ? <FlowTools minimap={showMinimap} onToggleMinimap={() => setMinimapOverride(!showMinimap)} /> : null}
      {toolbar ? <div className="flow-toolbar">{toolbar}</div> : null}
      {legend ? <div className="flow-legend">{legend}</div> : null}
      {nodes.length === 0 ? <div className="flow-empty">{empty ?? "暂无节点"}</div> : null}

      <p className="flow-canvas__hint" id={`${label}-hint`}>
        拖拽空白处平移画布，Ctrl 或 Command 加滚轮、双指捏合缩放，双击放大；点击节点
        {onEdgeClick ? "或连线" : ""}
        查看详情。
      </p>
    </section>
  );
}

/** 底部居中的画布工具条：缩放、自适应、缩略图开关。 */
function FlowTools({ minimap, onToggleMinimap }: { minimap: boolean; onToggleMinimap: () => void }) {
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  return (
    <div className="flow-tools" role="toolbar" aria-label="画布工具">
      <button type="button" className="flow-tools__btn" aria-label="缩小" title="缩小" onClick={() => void zoomOut({ duration: 160 })}>
        <Minus />
      </button>
      <button type="button" className="flow-tools__btn" aria-label="放大" title="放大" onClick={() => void zoomIn({ duration: 160 })}>
        <Plus />
      </button>
      <span className="flow-tools__sep" aria-hidden="true" />
      <button
        type="button"
        className="flow-tools__btn"
        aria-label="自适应画布"
        title="自适应画布"
        onClick={() => void fitView({ padding: 0.2, maxZoom: 1, duration: 220 })}
      >
        <Maximize2 />
      </button>
      <button
        type="button"
        className={cn("flow-tools__btn", minimap && "is-active")}
        aria-label="缩略图"
        aria-pressed={minimap}
        title={minimap ? "隐藏缩略图" : "显示缩略图"}
        onClick={onToggleMinimap}
      >
        <MapIcon />
      </button>
    </div>
  );
}

export type FlowLegendItem = { label: ReactNode; tone?: FlowEdgeTone };

/** 画布图例：颜色语义与 flowEdge 的 tone 对齐。 */
export function FlowLegend({ items }: { items: FlowLegendItem[] }) {
  return (
    <>
      {items.map((item) => (
        <span className="flow-legend__item" key={String(item.label)}>
          <i className="flow-legend__swatch" data-tone={item.tone ?? "muted"} aria-hidden="true" />
          {item.label}
        </span>
      ))}
    </>
  );
}
