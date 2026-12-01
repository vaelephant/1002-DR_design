/**
 * 共享流程图组件（React Flow 12）。
 *
 * 规范与用法见 ./README.md。样式令牌全部来自 app/globals.css，
 * 页面只需要组合组件，不要再自己写 ReactFlow 参数和节点色号。
 */
import "@xyflow/react/dist/style.css";
import "./flow.css";

export { FlowCanvas, FlowLegend, type FlowCanvasProps, type FlowLegendItem } from "./canvas";
export {
  FLOW_NODE_WIDTH,
  FlowNode,
  FlowNodeHandles,
  FlowNodeHeader,
  FlowNodeMeta,
  FlowNodeMetric,
  FlowNodeStatus,
  type FlowNodeTone,
  type FlowNodeWidth,
} from "./node";
export { flowEdge, flowEdgeTypes, type FlowEdgeOptions, type FlowEdgeTone } from "./edges";
export { layoutFlow, type FlowLayoutDirection, type FlowLayoutOptions } from "./layout";
export { FlowNodeData, FlowNodeDrawer, FlowNodeSection } from "./drawer";
export { FlowEdgeDrawer, FlowEdgeInfo, type FlowEdgeInfoData } from "./edge-drawer";
export { FlowAssetNode, type FlowAssetColumn, type FlowAssetNodeProps } from "./asset-node";
