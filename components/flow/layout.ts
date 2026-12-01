import dagre from "@dagrejs/dagre";
import type { Edge, Node } from "@xyflow/react";

export type FlowLayoutDirection = "LR" | "TB";

export type FlowLayoutOptions = {
  direction?: FlowLayoutDirection;
  /** 未提供 measured 尺寸时用的节点宽高 */
  nodeWidth?: number;
  nodeHeight?: number;
  nodesep?: number;
  ranksep?: number;
};

/**
 * 统一的自动布局（dagre）。仓库里对象图、血缘图、管线图各写了一份，
 * 这里收成一份：给节点和边，返回带 position 的节点。
 */
export function layoutFlow<T extends Node>(nodes: T[], edges: Edge[], options: FlowLayoutOptions = {}): T[] {
  if (nodes.length === 0) return nodes;
  const { direction = "LR", nodeWidth = 208, nodeHeight = 92, nodesep = 28, ranksep = 56 } = options;

  const graph = new dagre.graphlib.Graph();
  graph.setGraph({ rankdir: direction, nodesep, ranksep, edgesep: 16, marginx: 8, marginy: 8 });
  graph.setDefaultEdgeLabel(() => ({}));

  for (const node of nodes) {
    graph.setNode(node.id, {
      width: node.measured?.width ?? node.width ?? nodeWidth,
      height: node.measured?.height ?? node.height ?? nodeHeight,
    });
  }
  for (const edge of edges) {
    if (graph.hasNode(edge.source) && graph.hasNode(edge.target)) graph.setEdge(edge.source, edge.target);
  }

  dagre.layout(graph);

  return nodes.map((node) => {
    const point = graph.node(node.id) as { x: number; y: number } | undefined;
    if (!point) return node;
    const width = node.measured?.width ?? node.width ?? nodeWidth;
    const height = node.measured?.height ?? node.height ?? nodeHeight;
    return { ...node, position: { x: point.x - width / 2, y: point.y - height / 2 } };
  });
}
