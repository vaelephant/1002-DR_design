"use client";

import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableShell, type TableShellColumn } from "@/components/ui/table-shell";
import { SERVICE_STATUS_LABEL, SERVICE_STATUS_TONE } from "@/lib/status-tone";

type ServiceRow = {
  id: string;
  name: string;
  code: string;
  status: keyof typeof SERVICE_STATUS_LABEL;
  calls: number;
  okRate: number;
  owner: string;
  updated: string;
};

const ROWS: ServiceRow[] = [
  { id: "svc-1", name: "门诊就诊明细", code: "visit_by_dept", status: "published", calls: 12840, okRate: 99.7, owner: "信息科", updated: "10 分钟前" },
  { id: "svc-2", name: "检验异常结果", code: "lab_abnormal_by_dept", status: "published", calls: 8421, okRate: 99.2, owner: "检验科", updated: "23 分钟前" },
  { id: "svc-3", name: "患者 360 视图", code: "patient_360", status: "draft", calls: 0, okRate: 0, owner: "数据组", updated: "1 小时前" },
  { id: "svc-4", name: "住院费用汇总", code: "inpatient_cost", status: "offline", calls: 3120, okRate: 96.4, owner: "财务科", updated: "昨天" },
  { id: "svc-5", name: "影像检查列表", code: "pacs_study", status: "published", calls: 6302, okRate: 99.9, owner: "放射科", updated: "2 小时前" },
];

type ViewState = "ready" | "loading" | "empty" | "error";

const TONE_VIEW: Array<{ id: ViewState; label: string }> = [
  { id: "ready", label: "正常" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空数据" },
  { id: "error", label: "加载失败" },
];

export function TableGallery({ initialView = "ready" }: { initialView?: ViewState }) {
  const [view, setView] = useState<ViewState>(initialView);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>("svc-2");

  const rows = useMemo(() => {
    if (view === "empty") return [];
    const keyword = query.trim();
    if (!keyword) return ROWS;
    return ROWS.filter((row) => `${row.name}${row.code}${row.owner}`.includes(keyword));
  }, [query, view]);

  const columns: TableShellColumn<ServiceRow>[] = [
    {
      key: "name",
      header: "服务",
      cell: (row) => (
        <div className="min-w-0">
          <div className="font-medium">{row.name}</div>
          <div className="font-mono text-[11px] text-muted-foreground">{row.code}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "状态",
      cell: (row) => <StatusBadge tone={SERVICE_STATUS_TONE[row.status]}>{SERVICE_STATUS_LABEL[row.status]}</StatusBadge>,
    },
    { key: "calls", header: "今日调用", align: "right", cell: (row) => row.calls.toLocaleString("en-US") },
    {
      key: "okRate",
      header: "成功率",
      align: "right",
      cell: (row) => <span className={row.okRate > 0 && row.okRate < 98 ? "text-status-error" : undefined}>{row.okRate ? `${row.okRate}%` : "—"}</span>,
    },
    { key: "owner", header: "负责人", responsive: "hidden @5xl:table-cell", cell: (row) => row.owner },
    { key: "updated", header: "最近更新", align: "right", cell: (row) => <span className="text-muted-foreground">{row.updated}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        `TableShell` 统一「标题/筛选区 + 表格 + 空态/错误/加载 + 底栏」。数据模式给 `columns`/`rows`；迁移老页面时也可以把现有
        {"<Table>"} 直接放进 `children`，先统一三态再逐步改列。
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {TONE_VIEW.map((item) => (
          <Button key={item.id} size="sm" variant={view === item.id ? "default" : "outline"} aria-pressed={view === item.id} onClick={() => setView(item.id)}>
            {item.label}
          </Button>
        ))}
        <span className="text-xs text-muted-foreground">共用同一个壳，只是状态不同。</span>
      </div>

      <TableShell<ServiceRow>
        label="数据服务列表样例"
        title="数据服务"
        description="服务列表、状态与调用统计；点击行查看详情。"
        actions={
          <Button size="sm">
            <Plus />
            新建服务
          </Button>
        }
        filters={
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索服务名称、编码或负责人"
                aria-label="搜索服务"
                className="h-8 w-64 pl-8"
              />
            </div>
            <span className="text-xs text-muted-foreground">共 {rows.length} 个服务</span>
          </>
        }
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        loading={view === "loading"}
        error={view === "error" ? "读取服务列表失败：网关超时（演示）" : null}
        onRetry={() => {
          setView("loading");
          window.setTimeout(() => setView("ready"), 900);
        }}
        emptyTitle="还没有数据服务"
        emptyDescription="发布第一条服务后，调用统计和订阅入口会出现在这里。"
        emptyAction={
          <Button size="sm" variant="outline">
            <Plus />
            发布服务
          </Button>
        }
        onRowClick={(row) => setSelected(row.id)}
        selectedKey={selected}
        stickyHeader
        maxHeight={320}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>共 {rows.length} 条 · 示例数据，非真实调用</span>
            <span>第 1 / 1 页</span>
          </div>
        }
      />

      <TableShell label="子表格模式样例" title="子表格模式" description="现有 <Table> 直接放进 children，只借用壳的工具栏与三态。" emptyTitle="暂无表">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>库表</TableHead>
              <TableHead className="text-right">行数</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono text-xs">dw.dwd_visit</TableCell>
              <TableCell className="text-right">5,009</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs">dw.dwd_lab_result</TableCell>
              <TableCell className="text-right">5,015</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableShell>
    </div>
  );
}
