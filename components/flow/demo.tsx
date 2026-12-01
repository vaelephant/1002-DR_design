"use client";

import { useEdgesState, useNodesState, type Edge, type Node, type NodeProps } from "@xyflow/react";
import { Database, FileText, Layers, Share2, ShieldCheck } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import {
  FlowAssetNode,
  FlowCanvas,
  FlowEdgeDrawer,
  FlowLegend,
  FlowNode,
  FlowNodeData,
  FlowNodeDrawer,
  FlowNodeHandles,
  FlowNodeHeader,
  FlowNodeMeta,
  FlowNodeMetric,
  FlowNodeSection,
  FlowNodeStatus,
  flowEdge,
  layoutFlow,
  type FlowAssetColumn,
  type FlowNodeTone,
} from "@/components/flow";
import { Button } from "@/components/ui/button";

type StageData = {
  title: string;
  meta: string;
  value?: string;
  unit?: string;
  note?: string;
  status?: string;
  tone?: FlowNodeTone;
  icon?: "database" | "file" | "shield" | "share" | "layers";
} & Record<string, unknown>;

const ICONS: Record<string, ReactNode> = {
  database: <Database size={13} />,
  file: <FileText size={13} />,
  shield: <ShieldCheck size={13} />,
  share: <Share2 size={13} />,
  layers: <Layers size={13} />,
};

function StageNode({ data, selected }: NodeProps<Node<StageData, "stage">>) {
  return (
    <FlowNode tone={data.tone} selected={selected}>
      <FlowNodeHandles />
      <FlowNodeHeader icon={ICONS[data.icon ?? "database"]} title={data.title} />
      <FlowNodeMeta>{data.meta}</FlowNodeMeta>
      {data.value ? <FlowNodeMetric value={data.value} unit={data.unit} note={data.note} /> : null}
      {data.status ? <FlowNodeStatus tone={data.tone}>{data.status}</FlowNodeStatus> : null}
    </FlowNode>
  );
}

type AssetData = {
  title: string;
  path: string;
  meta: string;
  columns: FlowAssetColumn[];
  tone?: FlowNodeTone;
} & Record<string, unknown>;

function AssetTableNode({ data, selected }: NodeProps<Node<AssetData, "asset">>) {
  const [expanded, setExpanded] = useState(true);
  return (
    <FlowAssetNode
      title={data.title}
      path={data.path}
      meta={data.meta}
      columns={data.columns}
      expanded={expanded}
      onToggleExpand={() => setExpanded((v) => !v)}
      selected={selected}
      tone={data.tone}
    />
  );
}

const nodeTypes = { stage: StageNode };
const assetNodeTypes = { asset: AssetTableNode };

const PIPELINE_NODES: Node<StageData, "stage">[] = [
  { id: "sys", type: "stage", position: { x: 0, y: 0 }, data: { title: "医院业务系统", meta: "HIS / EMR / LIS / PACS", value: "12", unit: "个", status: "已接入", tone: "accent", icon: "database" } },
  { id: "extract", type: "stage", position: { x: 0, y: 0 }, data: { title: "数据抽取", meta: "Batch / CDC", value: "236", unit: "/s", status: "运行中", tone: "ok", icon: "database" } },
  { id: "validate", type: "stage", position: { x: 0, y: 0 }, data: { title: "数据校验", meta: "质量校验 · 去重", value: "99.62", unit: "%", status: "异常 428", tone: "warn", icon: "shield" } },
  { id: "store", type: "stage", position: { x: 0, y: 0 }, data: { title: "数据入库", meta: "多模态存储", value: "236", unit: "/s", status: "运行中", tone: "ok", icon: "layers" } },
  { id: "platform", type: "stage", position: { x: 0, y: 0 }, data: { title: "DataFactory 数据底座", meta: "ODS / DWD / DWS / ADS", value: "4.3", unit: "亿", status: "健康", tone: "accent", icon: "layers" } },
];

const PIPELINE_EDGES = [
  flowEdge({ source: "sys", target: "extract", animated: true }),
  flowEdge({ source: "extract", target: "validate", animated: true, tone: "warn" }),
  flowEdge({ source: "validate", target: "store", animated: true }),
  flowEdge({ source: "store", target: "platform", animated: true }),
];

const TOPOLOGY_NODES: Node<StageData, "stage">[] = [
  { id: "mpi", type: "stage", position: { x: 0, y: 0 }, data: { title: "患者主索引", meta: "MPI · 去重合并", value: "5,507", unit: "人", tone: "accent", icon: "database" } },
  { id: "visit", type: "stage", position: { x: 0, y: 0 }, data: { title: "就诊记录", meta: "门急诊 / 住院", tone: "ok", status: "正常", icon: "file" } },
  { id: "lab", type: "stage", position: { x: 0, y: 0 }, data: { title: "检验结果", meta: "LIS", tone: "warn", status: "延迟 12 分钟", icon: "file" } },
  { id: "image", type: "stage", position: { x: 0, y: 0 }, data: { title: "影像检查", meta: "PACS", tone: "ok", status: "正常", icon: "share" } },
  { id: "doc", type: "stage", position: { x: 0, y: 0 }, data: { title: "病历文书", meta: "EMR", tone: "danger", status: "字段缺失", icon: "file" } },
  { id: "service", type: "stage", position: { x: 0, y: 0 }, data: { title: "数据服务", meta: "已发布 3 个服务", tone: "muted", status: "待订阅", icon: "shield" } },
];

const TOPOLOGY_EDGES = [
  flowEdge({ source: "mpi", target: "visit", tone: "accent", marker: true }),
  flowEdge({ source: "visit", target: "lab", tone: "warn", label: "延迟", marker: true }),
  flowEdge({ source: "visit", target: "image", tone: "ok", marker: true }),
  flowEdge({ source: "visit", target: "doc", tone: "danger", label: "缺失", marker: true }),
  flowEdge({ source: "image", target: "service", tone: "muted", dashed: true, marker: true }),
  flowEdge({ source: "doc", target: "service", tone: "muted", dashed: true, marker: true }),
];

const EDITOR_NODES: Node<StageData, "stage">[] = [
  { id: "source", type: "stage", position: { x: 80, y: 120 }, data: { title: "业务库", meta: "source", tone: "accent", icon: "database" } },
  { id: "lake", type: "stage", position: { x: 420, y: 120 }, data: { title: "湖仓", meta: "ods.*", tone: "ok", icon: "layers" } },
];

const HIS_COLUMNS: FlowAssetColumn[] = [
  { name: "visit_id", type: "varchar", description: "就诊号" },
  { name: "patient_id", type: "varchar", description: "患者 ID" },
  { name: "dept_code", type: "varchar" },
  { name: "admit_time", type: "timestamp" },
  { name: "discharge_time", type: "timestamp" },
  { name: "diag_code", type: "varchar" },
];

const DWD_COLUMNS: FlowAssetColumn[] = [
  { name: "encounter_id", type: "string", description: "统一就诊 ID" },
  { name: "patient_mpi", type: "string" },
  { name: "dept_id", type: "string" },
  { name: "started_at", type: "timestamp" },
  { name: "ended_at", type: "timestamp" },
  { name: "primary_dx", type: "string" },
  { name: "source_system", type: "string" },
];

const ADS_COLUMNS: FlowAssetColumn[] = [
  { name: "stat_date", type: "date" },
  { name: "dept_id", type: "string" },
  { name: "visit_count", type: "bigint" },
  { name: "avg_los_hours", type: "double" },
];

const LINEAGE_NODES: Node<AssetData, "asset">[] = [
  {
    id: "his_visit",
    type: "asset",
    position: { x: 0, y: 0 },
    data: {
      title: "visit_record",
      path: "his.visit_record",
      meta: "业务源 · HIS",
      columns: HIS_COLUMNS,
      tone: "accent",
    },
  },
  {
    id: "dwd_enc",
    type: "asset",
    position: { x: 0, y: 0 },
    data: {
      title: "encounter",
      path: "dwd.encounter",
      meta: "明细层 · dbt",
      columns: DWD_COLUMNS,
      tone: "ok",
    },
  },
  {
    id: "ads_dept",
    type: "asset",
    position: { x: 0, y: 0 },
    data: {
      title: "dept_visit_daily",
      path: "ads.dept_visit_daily",
      meta: "应用层 · 汇总",
      columns: ADS_COLUMNS,
      tone: "muted",
    },
  },
];

const LINEAGE_EDGES = [
  flowEdge({
    source: "his_visit",
    target: "dwd_enc",
    tone: "accent",
    marker: true,
    label: "标准化",
    data: {
      description: "HIS 就诊记录清洗为统一就诊实体：去重、映射科室、补全出院时间。",
      sql: `select
  visit_id as encounter_id,
  patient_id as patient_mpi,
  dept_code as dept_id,
  admit_time as started_at,
  coalesce(discharge_time, admit_time) as ended_at,
  diag_code as primary_dx,
  'HIS' as source_system
from his.visit_record
where visit_id is not null`,
    },
  }),
  flowEdge({
    source: "dwd_enc",
    target: "ads_dept",
    tone: "ok",
    marker: true,
    label: "聚合",
    data: {
      description: "按科室、日汇总就诊人次与平均住院时长。",
      sql: `select
  date(started_at) as stat_date,
  dept_id,
  count(*) as visit_count,
  avg(extract(epoch from (ended_at - started_at)) / 3600.0) as avg_los_hours
from dwd.encounter
group by 1, 2`,
    },
  }),
];

export function FlowSpecimen() {
  // 布局结果必须稳定：每次渲染新建节点数组会让 React Flow 反复重算，画布和小地图会抖
  const pipelineLaid = useMemo(() => layoutFlow(PIPELINE_NODES, PIPELINE_EDGES, { nodeWidth: 208, nodeHeight: 112, ranksep: 44 }), []);
  const [nodes, , onNodesChange] = useNodesState(pipelineLaid);
  const [edges] = useEdgesState(PIPELINE_EDGES);
  const [selected, setSelected] = useState<Node<StageData, "stage"> | null>(null);

  const topologyLaid = useMemo(
    () => layoutFlow(TOPOLOGY_NODES, TOPOLOGY_EDGES, { direction: "TB", nodeWidth: 208, nodeHeight: 104, ranksep: 56, nodesep: 32 }),
    [],
  );

  const [editNodes, setEditNodes, onEditNodesChange] = useNodesState(EDITOR_NODES);
  const [editEdges, setEditEdges, onEditEdgesChange] = useEdgesState([flowEdge({ source: "source", target: "lake", animated: true })]);

  const lineageLaid = useMemo(
    () => layoutFlow(LINEAGE_NODES, LINEAGE_EDGES, { nodeWidth: 248, nodeHeight: 260, ranksep: 72, nodesep: 48 }),
    [],
  );
  const [lineageNodes] = useNodesState(lineageLaid);
  const [lineageEdges] = useEdgesState(LINEAGE_EDGES);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);

  const data = selected?.data;
  const edgeData = (selectedEdge?.data ?? {}) as { description?: string; sql?: string };
  const lineageTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const node of LINEAGE_NODES) map.set(node.id, `${node.data.title} (${node.data.path})`);
    return map;
  }, []);

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">09.1 可交互管线 + 节点抽屉</h3>
            <p className="text-xs text-muted-foreground">可拖动节点、平移缩放；点击节点从右侧看详情（头尾固定、内容滚动）。</p>
          </div>
          <FlowLegend items={[{ label: "正常", tone: "ok" }, { label: "延迟 / 异常", tone: "warn" }, { label: "失败", tone: "danger" }]} />
        </div>
        <FlowCanvas
          label="数据汇聚管线样例"
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onNodeClick={(node) => setSelected(node as Node<StageData, "stage">)}
          legend={<FlowLegend items={[{ label: "实时流向", tone: "accent" }, { label: "正常", tone: "ok" }, { label: "延迟 / 异常", tone: "warn" }]} />}
          height={380}
        />

        <FlowNodeDrawer
          open={!!selected}
          onOpenChange={(open) => !open && setSelected(null)}
          title={data?.title ?? "节点详情"}
          subtitle={data?.meta}
          footer={<Button variant="outline" size="sm" onClick={() => setSelected(null)}>关闭</Button>}
        >
          <FlowNodeSection title="基本信息">
            <FlowNodeData
              items={[
                { label: "节点类型", value: selected?.type ?? "—" },
                { label: "状态", value: data?.status ?? "—" },
                { label: "所属域", value: "数据接入" },
                { label: "更新时间", value: "刚刚" },
              ]}
            />
          </FlowNodeSection>
          <FlowNodeSection title="指标">
            <FlowNodeData
              items={[
                { label: "当前值", value: data?.value ? `${data.value}${data.unit ?? ""}` : "—" },
                { label: "统计口径", value: "UI 样例" },
              ]}
            />
          </FlowNodeSection>
          <FlowNodeSection title="说明">
            <p className="text-sm text-muted-foreground">
              抽屉头部与底部固定，内容区独立滚动；Esc 关闭，关闭后焦点回到画布。真实页面在这里放字段、证据与操作。
            </p>
          </FlowNodeSection>
        </FlowNodeDrawer>
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold">09.2 只读拓扑 + 状态色 + 图例 + 小地图</h3>
          <p className="text-xs text-muted-foreground">readOnly：不可拖动节点，仍可平移缩放；dagre TB 自动布局，小地图可拖拽定位。</p>
        </div>
        <FlowCanvas
          label="对象关系只读拓扑样例"
          nodes={topologyLaid}
          edges={TOPOLOGY_EDGES}
          nodeTypes={nodeTypes}
          readOnly
          minimap
          fitToken="topology"
          legend={
            <FlowLegend
              items={[
                { label: "主链路", tone: "accent" },
                { label: "正常", tone: "ok" },
                { label: "延迟", tone: "warn" },
                { label: "异常", tone: "danger" },
                { label: "待订阅", tone: "muted" },
              ]}
            />
          }
          height={420}
        />
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold">09.3 可连线编辑（可选能力）</h3>
          <p className="text-xs text-muted-foreground">传 onConnect 后连接点才显现；选中节点按 Backspace / Delete 删除（示例同时删除相连的边）。</p>
        </div>
        <FlowCanvas
          label="可编辑连线样例"
          nodes={editNodes}
          edges={editEdges}
          nodeTypes={nodeTypes}
          onNodesChange={onEditNodesChange}
          onEdgesChange={onEditEdgesChange}
          onConnect={({ source, target }) => setEditEdges((current) => [...current, flowEdge({ source, target, animated: true })])}
          onDeleteNodes={(ids) => {
            setEditNodes((current) => current.filter((node) => !ids.includes(node.id)));
            setEditEdges((current) => current.filter((edge) => !ids.includes(edge.source) && !ids.includes(edge.target)));
          }}
          height={300}
        />
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold">09.4 空态</h3>
          <p className="text-xs text-muted-foreground">0 节点时用空态覆盖，画布尺寸不塌。</p>
        </div>
        <FlowCanvas
          label="空态样例"
          nodes={[]}
          edges={[]}
          readOnly
          empty={
            <>
              <strong className="text-foreground">暂无节点</strong>
              <span>选择左侧数据源后绘制链路，或稍后刷新。</span>
            </>
          }
          height={180}
        />
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold">09.5 血缘表达：可展开表 + 点边看 SQL</h3>
          <p className="text-xs text-muted-foreground">
            表节点默认展开字段；点击连线打开边抽屉（源 / 目标 / 说明 / 转换 SQL）。真实页见 <code>/lineage</code>。
          </p>
        </div>
        <FlowCanvas
          label="表级血缘样例"
          nodes={lineageNodes}
          edges={lineageEdges}
          nodeTypes={assetNodeTypes}
          readOnly
          onEdgeClick={(edge) => setSelectedEdge(edge)}
          onPaneClick={() => setSelectedEdge(null)}
          legend={<FlowLegend items={[{ label: "转换边", tone: "accent" }, { label: "聚合边", tone: "ok" }]} />}
          height={420}
        />
        <FlowEdgeDrawer
          open={!!selectedEdge}
          onOpenChange={(open) => !open && setSelectedEdge(null)}
          title={selectedEdge?.label ? String(selectedEdge.label) : "转换边"}
          subtitle={selectedEdge ? `${selectedEdge.source} → ${selectedEdge.target}` : undefined}
          footer={
            <Button variant="outline" size="sm" onClick={() => setSelectedEdge(null)}>
              关闭
            </Button>
          }
          info={
            selectedEdge
              ? {
                  source: lineageTitleById.get(selectedEdge.source) ?? selectedEdge.source,
                  target: lineageTitleById.get(selectedEdge.target) ?? selectedEdge.target,
                  description: edgeData.description,
                  sql: edgeData.sql,
                  extras: [{ label: "边 ID", value: selectedEdge.id }],
                }
              : null
          }
        />
      </section>

      <p className="text-xs text-muted-foreground">
        API、视觉规则与迁移清单见 <code>components/flow/README.md</code>；以上均为 UI 样例，不代表真实业务数据。
      </p>
    </div>
  );
}
