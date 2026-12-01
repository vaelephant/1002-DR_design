# 流程图组件规范（components/flow）

React Flow 12 的共享封装。拓扑、血缘、执行链路、对象关系都从这里取，不再在每个页面里各写一套 `ReactFlow` 参数、节点样式和连线样式。

样式令牌全部来自 `app/globals.css`：`--card`、`--border`、`--primary`、`--muted-foreground`、`--radius-md` 等，浅色/深色自动跟随；不写死色号、不加渐变与阴影。

## 交互约定（与 AGENTS 一致）

- **无限画布**：拖拽空白平移；捏合或 `Ctrl/⌘ + 滚轮` 缩放；双击放大。
- **进入即适配**：首次渲染 `fitView`；图结构变化时改 `fitToken` 重新适配。
- **点节点看侧栏**：用 `FlowNodeDrawer`，不跳页；底部操作按钮钉住，内容区自己滚动。
- **点边看转换**：血缘场景用 `onEdgeClick` + `FlowEdgeDrawer`（源 / 目标 / 说明 / SQL）；只读画布也可点边。
- **表节点可展开字段**：`FlowAssetNode` 默认展开字段，可点右上角收起；展开按钮带 `nodrag`，不误拖画布。
- 只读画布仍允许平移缩放；传 `onNodesChange` 才可拖动节点，传 `onConnect` 才可连线。

## 用法

```tsx
import { useNodesState, useEdgesState, type Node, type NodeProps } from "@xyflow/react";
import {
  FlowCanvas, FlowLegend, FlowNode, FlowNodeHandles, FlowNodeHeader,
  FlowNodeMeta, FlowNodeMetric, FlowNodeStatus, flowEdge, layoutFlow,
} from "@/components/flow";

type Data = { title: string; meta: string; value?: string } & Record<string, unknown>;

function StageNode({ data, selected }: NodeProps<Node<Data, "stage">>) {
  return (
    <FlowNode tone="accent" selected={selected}>
      <FlowNodeHandles />
      <FlowNodeHeader title={data.title} />
      <FlowNodeMeta>{data.meta}</FlowNodeMeta>
      {data.value ? <FlowNodeMetric value={data.value} note="今日" /> : null}
      <FlowNodeStatus tone="ok">正常</FlowNodeStatus>
    </FlowNode>
  );
}

const nodeTypes = { stage: StageNode };

const [nodes, , onNodesChange] = useNodesState(layoutFlow(initialNodes, edges));
const [edges] = useEdgesState([flowEdge({ source: "a", target: "b", animated: true })]);

<FlowCanvas
  label="采集链路拓扑"
  nodes={nodes}
  edges={edges}
  nodeTypes={nodeTypes}
  onNodesChange={onNodesChange}
  onNodeClick={(node) => setSelected(node)}
  legend={<FlowLegend items={[{ label: "正常", tone: "ok" }, { label: "异常", tone: "danger" }]} />}
/>
```

节点详情：

```tsx
<FlowNodeDrawer
  open={!!selected}
  onOpenChange={(open) => !open && setSelected(null)}
  title={selected?.data.title ?? "节点详情"}
  footer={<Button onClick={() => setSelected(null)}>关闭</Button>}
>
  <FlowNodeSection title="基本信息">
    <FlowNodeData items={[{ label: "类型", value: "数据库" }]} />
  </FlowNodeSection>
</FlowNodeDrawer>
```

## API

| 组件 / 函数 | 说明 |
| --- | --- |
| `FlowCanvas` | 画布外壳：Provider + 点阵底 + 底部工具条（缩放/自适应/缩略图）+ 自动 fitView + 无障碍提示 |
| `FlowLegend` | 图例，`tone` 与连线一致 |
| `FlowNode` / `FlowNodeHeader` / `FlowNodeMeta` / `FlowNodeMetric` / `FlowNodeStatus` | 节点卡片与内容槽位，宽度 `sm/md/lg`，状态 `tone` |
| `FlowNodeHandles` | 隐形连接点，`connectable` 时悬停显现 |
| `flowEdge()` | 连线工厂：tone、动效、虚线、标签、箭头一次定义 |
| `flowEdgeTypes` | 需要流动圆点时把边 `type` 设为 `animatedSvgEdge` |
| `layoutFlow()` | dagre 自动布局（LR/TB），统一节点间距 |
| `FlowNodeDrawer` / `FlowNodeSection` / `FlowNodeData` | 节点详情抽屉与内容排版 |
| `FlowAssetNode` | 可展开表节点：标题 + 路径 + 字段列表 |
| `FlowEdgeDrawer` / `FlowEdgeInfo` | 边信息抽屉：源 / 目标 / 说明 / SQL |

### FlowCanvas 关键 props

`label`（必填，无障碍名称）、`nodes`、`edges`、`nodeTypes`、`edgeTypes`、`onNodesChange`、`onEdgesChange`、`onNodeClick`、`onEdgeClick`、`onConnect`、`readOnly`、`height`（默认 420）、`autoFit`、`fitToken`、`controls`（默认 true，显示底部工具条）、`minimap`（默认 false，缩略图初始显隐）、`toolbar`（右上角自定义操作）、`legend`、`empty`。

## 视觉规则

| 元素 | 规则 |
| --- | --- |
| 节点 | `--card` 底、1px `--border`、10px 圆角、`10px 12px 11px` 内边距、内容间距 4px；宽度只用 `FLOW_NODE_WIDTH` 三档（208×约 103） |
| 节点排版 | 图标 20px + 7px 间隔；meta / 数值 / 状态统一左缩进 27px，与标题文字对齐；标题 13/600、meta 11.5、数值 20/600、状态 10.5 |
| 选中 | `--primary` 边框 + 2px 20% 透明外圈，不加阴影 |
| 状态 | 只落在图标底色和状态点上，卡片描边默认中性；`warn`/`danger` 仅保留 15%/18% 淡边。颜色走语义变量，不写 `border-red-500` |
| 连线 | 默认 1.5px `--border`；激活 `--primary`；异常 `--destructive`；标签 10px |
| 画布 | 透明底 + 20px 点阵（`--border`），容器 1px 边框、`--radius-md` |
| 控件 | 底部居中的胶囊工具条：缩小 / 放大 / 自适应 / 缩略图开关；28px 按钮、`--card` 底、无阴影 |
| 缩略图 | 默认关闭，点工具条的地图按钮显隐；可拖拽定位，右下角 200×150 |
| 尺寸自适应 | 容器宽度 < 640px 时按钮 24px、图例移到左上、缩略图 148×111 |
| 抽屉 | 右侧 384/576px，头尾固定，内容区滚动 |

## 已知令牌缺口

`globals.css` 目前把 `--success` 指向品牌色、`--warning` 与 `--error` 共用 `--danger`，缺少独立的绿色成功色和黄色警告色。组件先按现有令牌映射；如果要让"正常/延迟/异常"在图上真正可区分，需要补三个语义变量（例如 `--status-success/--status-warning/--status-error`），这属于改全局主题，另行确认。

## 待迁移清单

已迁：`app/(main)/lineage`（可展开表 + 点边 SQL）。

其余：`objects/components/object-graph`、`sources/components/sources-topology`、`quality/quality-canvas`、`quality/components/stage-flow`、`tasks/components/sync-*`、`ontology*`、`governance/screen/pipeline-flow`、`(overview)/components/pipeline-flow`、`(dsp)/_components/{quality-flow,ingest/sources/sources-topology}`、`components/{ontology-graph,execution-canvas,animated-svg-edge}`。

迁移时统一：删掉各自的 `@xyflow/react/dist/style.css` 引入、ReactFlow 参数、`Background`/`Controls` 手写样式、节点宽度与色号，换成 `FlowCanvas` + `FlowNode` + `flowEdge`。

## 演示

样式预览统一在 `/dev/design-system#flow`（登录后查看，仅开发模式开放；生产环境该路由 404）。09 节包含：09.1 可交互管线 + 抽屉、09.2 只读拓扑 + 状态色 + 图例 + 小地图、09.3 可连线编辑、09.4 空态、09.5 血缘表达（可展开表 + 点边看 SQL）。
