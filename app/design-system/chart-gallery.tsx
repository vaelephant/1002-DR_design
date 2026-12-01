"use client";

import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartDonut, ChartLegend, ChartLegendContent, ChartRankBar, ChartTooltip, ChartTooltipContent, chartBarRadius, type ChartConfig } from "@/components/ui/chart";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import styles from "./gallery.module.css";

// Deliberately synthetic design fixtures, never used by business charts.
const samples = [
  { day: "周一", ingest: 1200, query: 860 },
  { day: "周二", ingest: 1800, query: 1100 },
  { day: "周三", ingest: 1500, query: 980 },
  { day: "周四", ingest: 2100, query: 1600 },
  { day: "周五", ingest: 2400, query: 1800 },
];
const ranks = [
  { name: "呼吸科", count: 28000 },
  { name: "肿瘤科", count: 52000 },
  { name: "眼科", count: 72000 },
  { name: "心内科", count: 92000 },
  { name: "检验科", count: 112000 },
  { name: "综合内科", count: 135000 },
];
const scores = [
  { key: "mid", value: 9, fill: "var(--chart-1)" },
  { key: "high", value: 6, fill: "var(--chart-2)" },
  { key: "top", value: 9, fill: "var(--chart-3)" },
];
const volume = { ingest: { label: "接入", color: "var(--chart-1)", unit: "行" }, query: { label: "查询", color: "var(--chart-2)", unit: "行" } } satisfies ChartConfig;
const rank = { count: { label: "样本份数", color: "var(--chart-1)", unit: "份" } } satisfies ChartConfig;
const score = {
  mid: { label: "96–97 分", color: "var(--chart-1)", unit: "项" },
  high: { label: "97–98 分", color: "var(--chart-2)", unit: "项" },
  top: { label: "98 分及以上", color: "var(--chart-3)", unit: "项" },
} satisfies ChartConfig;
const axis = { axisLine: false, tickLine: false, tickMargin: 8 };
const wan = (value: number) => {
  const n = Number(value) / 10000;
  if (!Number.isFinite(n) || Math.abs(n) < 0.05) return "0万";
  return `${Number.isInteger(n) ? n : n.toFixed(1)}万`;
};

export function ChartGallery() {
  const [mode, setMode] = useState<"normal" | "zero" | "empty">("normal");
  const rows = mode === "empty" ? [] : samples.map((row) => (mode === "zero" ? { ...row, ingest: 0, query: 0 } : row));
  const rankRows = mode === "empty" ? [] : ranks.map((row) => (mode === "zero" ? { ...row, count: 0 } : row));
  const scoreRows = mode === "empty" ? [] : scores.map((row) => (mode === "zero" ? { ...row, value: 0 } : row));
  const axes = <><CartesianGrid vertical={false} /><XAxis dataKey="day" {...axis} /><YAxis {...axis} width={48} /><ChartTooltip content={<ChartTooltipContent />} /><ChartLegend content={<ChartLegendContent />} /></>;
  return <section id="charts" aria-labelledby="charts-title" className={styles.stack}>
    <Card><CardHeader><CardTitle><h2 id="charts-title">07 / 图表规范</h2></CardTitle><CardDescription>统一分类色与状态色 · 12px 坐标与图例 · 2px 曲线 · 4px 柱顶/柱尾圆角 · 虚线网格 · 以下均为合成 UI 样例</CardDescription></CardHeader><CardContent>
      <div className={styles.row}>{(["normal", "zero", "empty"] as const).map((value) => <Button key={value} variant={mode === value ? "default" : "outline"} aria-pressed={mode === value} onClick={() => setMode(value)}>{value === "normal" ? "图表样例" : value === "zero" ? "全部为零" : "无记录"}</Button>)}</div>
      <div className={styles.row}>{[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className="inline-flex items-center gap-2 py-3 text-xs"><i className="size-3 rounded-sm" style={{ background: `var(--chart-${n})` }} />系列 {n}</span>)}</div>
      <p className={styles.note}>每根柱、每个扇区都是纯色；不同系列取品牌紫的深浅色阶，不使用红色。单系列横向对比用同一品牌色；环图图例放在右侧，列出色标、名称和数量，不用底部横向图例。缺失记录不补造为零；悬停或聚焦图表后按左右键查看明细。</p>
    </CardContent></Card>
    {!rows.length ? <Empty><EmptyHeader><EmptyTitle>暂无图表记录</EmptyTitle><EmptyDescription>没有记录与数值为零分别展示，不填占位曲线。</EmptyDescription></EmptyHeader></Empty> : <div className={styles.grid}>
      <Card><CardHeader><CardTitle>横向对比柱图</CardTitle><CardDescription>单系列纯色 · 类目在左、数值在下 · 万</CardDescription></CardHeader><CardContent>
        <ChartRankBar config={rank} data={rankRows} dataKey="count" tickFormatter={wan} aria-label="专科规模横向柱图" />
      </CardContent></Card>
      <Card><CardHeader><CardTitle>环图分布</CardTitle><CardDescription>品牌紫色阶扇区 · 右侧图例列出名称与数量</CardDescription></CardHeader><CardContent>
        <ChartDonut config={score} data={scoreRows} aria-label="质量评分分布环图" legendLabel="评分分布图例" empty={<Empty className="h-64"><EmptyHeader><EmptyTitle>合计为 0</EmptyTitle><EmptyDescription>零值没有占比，不生成虚假扇区。</EmptyDescription></EmptyHeader></Empty>} />
      </CardContent></Card>
      <Card><CardHeader><CardTitle>分组柱图</CardTitle><CardDescription>接入与查询 · 行</CardDescription></CardHeader><CardContent><ChartContainer config={volume} className="aspect-auto h-64 w-full" aria-label="接入与查询分组柱图"><BarChart accessibilityLayer data={rows}>{axes}<Bar dataKey="ingest" fill="var(--color-ingest)" radius={chartBarRadius.vertical} maxBarSize={32} isAnimationActive={false} /><Bar dataKey="query" fill="var(--color-query)" radius={chartBarRadius.vertical} maxBarSize={32} isAnimationActive={false} /></BarChart></ChartContainer></CardContent></Card>
      <Card><CardHeader><CardTitle>折线趋势</CardTitle><CardDescription>实线与虚线辅助区分序列 · 行</CardDescription></CardHeader><CardContent><ChartContainer config={volume} className="aspect-auto h-64 w-full" aria-label="接入与查询折线图"><LineChart accessibilityLayer data={rows}>{axes}<Line dataKey="ingest" stroke="var(--color-ingest)" strokeWidth={2} dot={false} connectNulls={false} isAnimationActive={false} /><Line dataKey="query" stroke="var(--color-query)" strokeWidth={2} strokeDasharray="5 4" dot={false} connectNulls={false} isAnimationActive={false} /></LineChart></ChartContainer></CardContent></Card>
      <Card><CardHeader><CardTitle>面积趋势</CardTitle><CardDescription>低透明度填充保留网格可读性 · 行</CardDescription></CardHeader><CardContent><ChartContainer config={volume} className="aspect-auto h-64 w-full" aria-label="接入面积图"><AreaChart accessibilityLayer data={rows}>{axes}<Area dataKey="ingest" stroke="var(--color-ingest)" strokeWidth={2} fill="var(--color-ingest)" fillOpacity={0.12} connectNulls={false} isAnimationActive={false} /></AreaChart></ChartContainer></CardContent></Card>
    </div>}
    <details><summary>查看图表样例数据（可访问表格）</summary>
      <Table><TableHeader><TableRow>{["日期", "接入（行）", "查询（行）"].map((label) => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>{rows.map((row) => <TableRow key={row.day}><TableCell>{row.day}</TableCell><TableCell>{row.ingest.toLocaleString()}</TableCell><TableCell>{row.query.toLocaleString()}</TableCell></TableRow>)}</TableBody></Table>
      <Table><TableHeader><TableRow>{["专科", "样本份数"].map((label) => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>{rankRows.map((row) => <TableRow key={row.name}><TableCell>{row.name}</TableCell><TableCell>{row.count.toLocaleString()}</TableCell></TableRow>)}</TableBody></Table>
      <Table><TableHeader><TableRow>{["评分区间", "资产数"].map((label) => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>{scoreRows.map((row) => <TableRow key={row.key}><TableCell>{score[row.key as keyof typeof score].label}</TableCell><TableCell>{row.value.toLocaleString()}</TableCell></TableRow>)}</TableBody></Table>
    </details>
  </section>;
}
