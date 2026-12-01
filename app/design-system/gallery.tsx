"use client";

import { ChartGallery } from "./chart-gallery";
import { FlowSpecimen } from "@/components/flow/demo";
import { StatusGallery } from "./status-gallery";
import { TableGallery } from "./table-gallery";
import { PageChromeGallery, StateViewGallery } from "./chrome-gallery";
import { DetailChromeGallery } from "./detail-chrome-gallery";
import { HeatmapGallery } from "./heatmap-gallery";
import { DotMatrixGallery } from "./dot-matrix-gallery";
import { LogRangeGallery } from "./log-range-gallery";
import { useState, type ReactNode } from "react";
import { Check, Info, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";
import { PageHeader, Button as LegacyButton, Card as LegacyCard, Drawer as LegacyDrawer,
  Field as LegacyField, Alert as LegacyAlert, Tag, input, th, td, row, tableWrap, thead } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell, TableCaption } from "@/components/ui/table";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from "@/components/ui/sheet";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverTitle, PopoverDescription } from "@/components/ui/popover";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { MetricTiles, MetricTile, MetricList, MetricRow } from "@/components/ui/metric";
import styles from "./gallery.module.css";

// 纯 UI 夹具，不读取或写入平台业务数据。
const assets = [
  { id: "sample-01", name: "结构化数据样例", type: "结构化", status: "正常" },
  { id: "sample-02", name: "医学影像元数据样例（长名称用于检查截断与横向滚动）", type: "影像", status: "待处理" },
  { id: "sample-03", name: "非结构化文档样例", type: "文档", status: "正常" },
];
const tokens = [
  ["品牌", "--brand"], ["页面", "--background"], ["卡片", "--card"],
  ["正文", "--foreground"], ["辅助文字", "--muted-foreground"], ["边框", "--border"],
  ["成功", "--success"], ["警告", "--warning"], ["错误", "--destructive"], ["焦点", "--ring"],
] as const;

function Section({ id, title, desc, children }: { id: string; title: string; desc: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-title`}>
    <Card>
      <CardHeader><CardTitle><h2 id={`${id}-title`}>{title}</h2></CardTitle><CardDescription>{desc}</CardDescription></CardHeader>
      <CardContent className={styles.stack}>{children}</CardContent>
    </Card>
  </section>;
}

function Buttons() {
  const [message, setMessage] = useState("尚未操作");
  return <Section id="buttons" title="02 / 按钮" desc="左侧为已迁移的兼容入口，右侧为直接使用 Shadcn；悬停和 Tab 可检查真实交互状态。">
    <div className={styles.grid}>
      <div className={styles.stack}>
        <h3>兼容入口 · components/ui.tsx</h3>
        <div className={styles.row}>
          <LegacyButton variant="primary" onClick={() => setMessage("已点击旧主按钮")}>主操作</LegacyButton>
          <LegacyButton onClick={() => setMessage("已点击旧次按钮")}>次操作</LegacyButton>
          <LegacyButton variant="danger" onClick={() => setMessage("旧危险按钮：仅示例，不删除任何数据")}>危险操作</LegacyButton>
          <LegacyButton disabled>不可用</LegacyButton>
        </div>
      </div>
      <div className={styles.stack}>
        <h3>Shadcn · components/ui/button.tsx</h3>
        <div className={styles.row}>
          <Button onClick={() => setMessage("已点击 Shadcn 主按钮")}><Plus data-icon="inline-start" />主操作</Button>
          <Button variant="outline" onClick={() => setMessage("已点击 Shadcn 次按钮")}>次操作</Button>
          <Button variant="secondary">Secondary</Button><Button variant="ghost">Ghost</Button>
          <Button variant="destructive" onClick={() => setMessage("危险操作：仅示例，不删除任何数据")}>危险操作</Button>
          <Button disabled>不可用</Button>
          <Button disabled data-loading="true" aria-busy="true"><Spinner data-icon="inline-start" />处理中</Button>
          <Button size="icon" variant="outline" aria-label="搜索示例"><Search /></Button>
        </div>
        <div className={styles.row}>
          <Button size="xs">XS</Button><Button size="sm">SM</Button><Button>Default</Button><Button size="lg">LG</Button>
        </div>
      </div>
    </div>
    <p role="status" className={styles.note}>{message}</p>
  </Section>;
}

function Forms() {
  const [name, setName] = useState("");
  const [checked, setChecked] = useState(true);
  return <Section id="forms" title="03 / 表单" desc="对照背景、输入高度、标签、错误态和禁用态；示例内容仅保存在本页内存中。">
    <div className={styles.grid}>
      <FieldGroup>
        <h3>兼容 Field + 共享 input 规则</h3>
        <LegacyField label="样例名称"><input className={input} placeholder="输入名称" /></LegacyField>
        <LegacyField label="不可编辑"><input className={input} value="只读样例" disabled /></LegacyField>
        <LegacyField label="说明"><textarea className={input} placeholder="输入说明" rows={3} /></LegacyField>
      </FieldGroup>
      <FieldGroup>
        <h3>Shadcn Field + Input</h3>
        <Field data-invalid={!name.trim()}>
          <FieldLabel htmlFor="sample-name">样例名称</FieldLabel>
          <Input id="sample-name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={!name.trim()} aria-describedby="sample-name-help" placeholder="输入内容可解除错误状态" />
          {!name.trim() ? <FieldError id="sample-name-help">请输入名称（错误态演示）</FieldError> : <FieldDescription id="sample-name-help">名称已填写，仅本地预览。</FieldDescription>}
        </Field>
        <Field data-disabled><FieldLabel htmlFor="sample-disabled">不可编辑</FieldLabel><Input id="sample-disabled" value="只读样例" disabled /></Field>
        <Field><FieldLabel htmlFor="sample-type">数据类型</FieldLabel>
          <Select defaultValue="structured" items={{ structured: "结构化", image: "影像", document: "文档" }}>
            <SelectTrigger id="sample-type" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent><SelectGroup><SelectItem value="structured">结构化</SelectItem><SelectItem value="image">影像</SelectItem><SelectItem value="document">文档</SelectItem></SelectGroup></SelectContent>
          </Select>
        </Field>
        <Field><FieldLabel htmlFor="sample-desc">说明</FieldLabel><Textarea id="sample-desc" placeholder="输入说明" rows={3} /></Field>
        <Field orientation="horizontal"><Checkbox id="sample-check" checked={checked} onCheckedChange={setChecked} /><FieldLabel htmlFor="sample-check">包含元数据 · {checked ? "已选中" : "未选中"}</FieldLabel></Field>
        <Field orientation="horizontal" data-disabled><Checkbox id="sample-check-disabled" disabled defaultChecked /><FieldLabel htmlFor="sample-check-disabled">禁用的复选框</FieldLabel></Field>
        <Field orientation="horizontal"><Switch id="sample-switch" defaultChecked /><FieldLabel htmlFor="sample-switch">启用预览</FieldLabel></Field>
      </FieldGroup>
    </div>
  </Section>;
}

function Tables() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const filtered = assets.filter((asset) => asset.name.includes(query.trim()));
  const pages = Math.max(1, Math.ceil(filtered.length / 2));
  const visible = filtered.slice(page * 2, page * 2 + 2);
  return <Section id="tables" title="04 / 表格与列表工具栏" desc="两列使用相同样例、筛选与分页，直接比较单元格密度；点击查看可显示选中态。">
    <FieldGroup><Field><FieldLabel htmlFor="sample-search">筛选样例</FieldLabel><Input id="sample-search" className="max-w-sm" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="尝试搜索不存在的名称，检查空态" /></Field></FieldGroup>
    <div className={styles.grid}>
      <div className={styles.stack}><h3>兼容表格工具类</h3>{/* 设计规范页里演示旧工具类的样例表，保留原生 table */}<div className={tableWrap}>
        <table className="w-full"><caption className="sr-only">旧表格样例</caption><thead className={thead}><tr><th className={th}>资产名称</th><th className={th}>状态</th></tr></thead>
          <tbody>{visible.map((asset) => <tr className={row} key={asset.id}><td className={td}>{asset.name}</td><td className={td}><Tag level={asset.status === "正常" ? "ok" : "warn"}>{asset.status}</Tag></td></tr>)}</tbody>
        </table>
        {!visible.length && <Empty><EmptyHeader><EmptyTitle>暂无匹配样例</EmptyTitle></EmptyHeader></Empty>}
      </div></div>
      <div className={styles.stack}><h3>Shadcn Table</h3>
        <Table><TableCaption>纯 UI 样例，不代表业务记录</TableCaption><TableHeader><TableRow><TableHead>资产名称</TableHead><TableHead>状态</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
          <TableBody>{visible.map((asset) => <TableRow key={asset.id} data-state={selected === asset.id ? "selected" : undefined}><TableCell>{asset.name}</TableCell><TableCell><Badge variant={asset.status === "正常" ? "secondary" : "outline"}>{asset.status}</Badge></TableCell><TableCell><Button size="sm" variant="ghost" aria-label={`查看${asset.name}`} onClick={() => setSelected(asset.id)}>查看</Button></TableCell></TableRow>)}</TableBody>
        </Table>
        {!visible.length && <Empty><EmptyHeader><EmptyTitle>暂无匹配样例</EmptyTitle><EmptyDescription>换一个关键词，或清空筛选。</EmptyDescription></EmptyHeader></Empty>}
      </div>
    </div>
    <div className={styles.row} aria-label="样例分页">
      <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>上一页</Button>
      <span role="status">第 {page + 1} / {pages} 页 · 共 {filtered.length} 条</span>
      <Button variant="outline" size="sm" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>下一页</Button>
    </div>
  </Section>;
}

function Overlays() {
  const [legacyOpen, setLegacyOpen] = useState(false);
  return <Section id="overlays" title="06 / 弹层与侧栏" desc="检查真实 Portal、Esc 关闭、焦点返回与滚动。兼容 Drawer 已接入 Sheet，同时保留原有调用参数。">
    <div className={styles.row}>
      <Dialog><DialogTrigger render={<Button variant="outline" />}>打开 Dialog</DialogTrigger>
        <DialogContent><DialogHeader><DialogTitle>样例确认</DialogTitle><DialogDescription>这是组件预览，不会发布或修改数据。</DialogDescription></DialogHeader>
          <FieldGroup><Field><FieldLabel htmlFor="dialog-note">备注</FieldLabel><Input id="dialog-note" placeholder="检查弹层内焦点" /></Field></FieldGroup>
          <DialogFooter><DialogClose render={<Button variant="outline" />}>取消</DialogClose><DialogClose render={<Button />}>确认并关闭</DialogClose></DialogFooter>
        </DialogContent>
      </Dialog>
      <Sheet><SheetTrigger render={<Button variant="outline" />}>打开 Sheet</SheetTrigger>
        <SheetContent><SheetHeader><SheetTitle>样例侧栏</SheetTitle><SheetDescription>检查内容滚动时底部操作区是否保持可见。</SheetDescription></SheetHeader>
          <div className={cn(styles.scrollContent, styles.stack)}>{Array.from({ length: 40 }, (_, index) => <p key={index}>字段 {index + 1} · 用于验证长内容滚动，不包含业务数据。</p>)}</div>
          <SheetFooter><SheetClose render={<Button />}>完成并关闭</SheetClose></SheetFooter>
        </SheetContent>
      </Sheet>
      <Button variant="outline" onClick={() => setLegacyOpen(true)}>打开兼容 Drawer</Button>
      <Popover><PopoverTrigger render={<Button variant="outline" />}>打开 Popover</PopoverTrigger><PopoverContent><PopoverHeader><PopoverTitle>筛选说明</PopoverTitle><PopoverDescription>悬浮层应与当前主题保持一致。</PopoverDescription></PopoverHeader></PopoverContent></Popover>
      <Tooltip><TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="查看提示" />}><Info /></TooltipTrigger><TooltipContent>用鼠标悬停或键盘聚焦查看提示。</TooltipContent></Tooltip>
    </div>
    <LegacyDrawer open={legacyOpen} title="兼容 Drawer 样例" onClose={() => setLegacyOpen(false)} footer={<LegacyButton onClick={() => setLegacyOpen(false)}>关闭</LegacyButton>}>
      <div className={styles.stack}>{Array.from({ length: 40 }, (_, index) => <p key={index}>兼容侧栏字段 {index + 1} · 对照间距、遮罩和滚动。</p>)}</div>
    </LegacyDrawer>
  </Section>;
}

const metricSamples = [
  { title: "启用采集任务", value: "3", total: "3", hint: "启用数 / 已配置采集任务数", tone: "neutral" as const },
  { title: "执行中", value: "0", hint: "当前运行记录，最多 100 条", tone: "neutral" as const },
  { title: "最近成功", value: "16", hint: "最近 20 条运行中", tone: "neutral" as const },
  { title: "最近失败", value: "4", hint: "最近 20 条运行中", tone: "danger" as const },
];

function MetricCards() {
  const [picked, setPicked] = useState("尚未选择指标");
  const items = (kind: string) => metricSamples.map((item) => ({
    key: `${kind}-${item.title}`,
    label: item.title,
    value: item.value,
    total: item.total,
    hint: item.hint,
    tone: item.tone,
    onClick: () => setPicked(`${kind} · ${item.title}`),
  }));
  return <Section id="metrics" title="08 / 指标卡" desc="业务页顶指标统一走 MetricTile（A）。改 components/ui/metric.module.css 或主题变量，所有使用该组件的页面一起变。不要在页面里再写一套数字卡。E 仅作列表备用，不用于页顶四格。">
    <div className={styles.row}><Badge variant="secondary">选用 A · MetricTile，全站共用</Badge></div>
    <MetricTiles>{items("选用 A").map(({ key, ...item }) => <MetricTile key={key} {...item} />)}</MetricTiles>
    <div className={styles.row}><Badge variant="outline">列表备用 E · MetricList</Badge></div>
    <MetricList className={styles.listSample}>{items("列表 E").map(({ key, ...item }) => <MetricRow key={key} {...item} />)}</MetricList>
    <p role="status" className={styles.note}>{picked} · 兼容入口 Stat 已映射到 MetricTile。改样式表即可，不必逐页改 class。</p>
  </Section>;
}

export function DesignSystemGallery() {
  return <div className={styles.page}>
    <header><PageHeader title="UI Foundation" desc="组件规范与迁移对照 · 开发预览" />
      <div className={styles.row}><Badge variant="outline">公共组件 · 迁移验收</Badge><span className={styles.note}>使用现有主题切换；所有示例操作只影响本页。</span><ModeToggle /></div>
    </header>
    <Alert><Info /><AlertTitle>当前实现与候选规格分开查看</AlertTitle><AlertDescription>本页展示项目实际组件。本轮沿用 Regular 字重；候选字重仅作用于指定试样，不改变全站默认值。</AlertDescription></Alert>
    <Section id="foundation" title="01 / 颜色与字体" desc="色块读取 CSS 变量。字体按角色 class：type-page 18 / type-title 14 / type-body 13 / type-aux 12 / type-caption 11 / type-micro 10。不要用 text-2xl 做页标题。">
      <div className={styles.tokens}>{tokens.map(([label, variable]) => <div key={variable} className={styles.token}><div className={styles.swatch} style={{ backgroundColor: `var(${variable})` }} /><span>{label}</span><code className={styles.note}>{variable}</code></div>)}</div>
      <div className={styles.stack}>
        <p className="type-page">page 18 · 页面标题</p>
        <p className="type-stat">stat 16 · 指标数字 0123456789</p>
        <p className="type-title">title 14 · 卡片与区块标题</p>
        <p className="type-body">body 13 · 正文与描述 DataFactory</p>
        <p className="type-aux text-muted-foreground">aux 12 · 辅助说明、kicker</p>
        <p className="type-caption text-muted-foreground">caption 11 · 导航、芯片标题</p>
        <p className="type-micro text-muted-foreground">micro 10 · 顶栏、时间戳</p>
      </div>
    </Section>
    <Buttons /><Forms /><Tables />
    <Section id="feedback" title="05 / 卡片、页签与反馈" desc="对照卡片 padding、标题层次、状态标识和反馈；不将错误态伪装成真实平台错误。">
      <div className={styles.grid}>
        <LegacyCard title="旧 Card" extra={<Tag level="warn">待处理</Tag>}><p>兼容入口已使用统一 Card 的标题、间距和边框。</p></LegacyCard>
        <Card><CardHeader><CardTitle>Shadcn Card</CardTitle><CardDescription>组合式标题、正文和操作区</CardDescription></CardHeader><CardContent><p>默认间距由组件变量统一管理。</p></CardContent><CardFooter><Badge variant="secondary"><Check data-icon="inline-start" />正常</Badge></CardFooter></Card>
      </div>
      <Tabs defaultValue="ready"><TabsList aria-label="反馈状态"><TabsTrigger value="ready">就绪</TabsTrigger><TabsTrigger value="loading">加载</TabsTrigger><TabsTrigger value="empty">空态</TabsTrigger><TabsTrigger value="error">错误</TabsTrigger></TabsList>
        <TabsContent value="ready"><div className={styles.row}><Badge>Default</Badge><Badge variant="secondary">Secondary</Badge><Badge variant="outline">Outline</Badge><Badge variant="destructive">错误</Badge><Tag level="warn">旧警告</Tag></div></TabsContent>
        <TabsContent value="loading"><div role="status" aria-label="正在加载样例" className={styles.stack}><Skeleton className="h-5 w-1/3" /><Skeleton className="h-16 w-full" /><span className="sr-only">正在加载样例</span></div></TabsContent>
        <TabsContent value="empty"><Empty><EmptyHeader><EmptyTitle>暂无数据</EmptyTitle><EmptyDescription>这是空态示例，请检查文字、留白和层次。</EmptyDescription></EmptyHeader></Empty></TabsContent>
        <TabsContent value="error"><div className={styles.grid}><LegacyAlert level="error">旧提示：样例加载失败</LegacyAlert><Alert variant="destructive"><AlertTitle>样例加载失败</AlertTitle><AlertDescription>错误态演示，没有发起真实请求。</AlertDescription></Alert></div></TabsContent>
      </Tabs>
    </Section>
    <Overlays />
    <ChartGallery />
    <MetricCards />
    <Section id="flow" title="09 / 流程图" desc="React Flow 共享画布：点阵无限画布、统一节点与连线、节点详情侧栏。颜色全部走主题令牌，浅色/深色自动跟随；样例不是业务数据。">
      <FlowSpecimen />
    </Section>
    <Section id="status" title="10 / 状态语义" desc="正常/注意/异常与品牌色解耦；Badge、Tag、Status、图表、流程图共用一套 tone。旧 Tag/Status 已收口，调用处不用改。">
      <StatusGallery />
    </Section>
    <Section id="table" title="11 / 表格壳与三态" desc="TableShell = 工具栏 + 表格 + 空/错/载 + 底栏。数据模式给 columns/rows；老页面可把现有 Table 放进 children 先统一三态。">
      <TableGallery />
    </Section>
    <Section id="page-chrome" title="12 / 页面骨架：页头与筛选条" desc="PageHeader 统一 title/desc/meta/tabs/actions；FilterBar 统一筛选区布局、结果数与重置。">
      <PageChromeGallery />
    </Section>
    <Section id="state-view" title="13 / 非表格三态" desc="StateView 用于抽屉、看板、面板：加载、空、错误 + 重试，和 TableShell 内置三态同一套视觉。">
      <StateViewGallery />
    </Section>
    <Section id="detail-chrome" title="14 / 详情抽屉与确认" desc="DetailDrawer（头/可滚内容/钉住底栏）+ DescriptionList + CopyButton + CodeSnippet + ConfirmDialog；危险操作不要再用 window.confirm。">
      <DetailChromeGallery />
    </Section>
    <Section id="heatmap" title="15 / 日历热力图" desc="CalendarHeatmap：统计头 + 范围切换 + 周×周列格子 + 图例；颜色复用品牌色 tone，light 紫 / dark 绿自动跟随。">
      <HeatmapGallery />
    </Section>
    <Section id="dot-matrix" title="16 / 点阵图" desc="DotMatrixChart：每列一个周期、点数量表示数值；带操作按钮、周期选择和底部汇总，纯点阵模式可嵌任意卡片。">
      <DotMatrixGallery />
    </Section>
    <Section
      id="log-range"
      title="18 / 时间区间与日志控制台"
      desc="RangeTabs 统一近 24h/7d/30d；LogConsole 统一跟随、复制与紧凑探测输出。业务页不要再手写 ToggleGroup 区间或黑底 pre。"
    >
      <LogRangeGallery />
    </Section>
    <p className={styles.note}>当前规范：默认控件 32px、正文 14px、Regular 字重；旧 API 统一接入公共组件。机构主题与可切换密度留待后续需求。</p>
  </div>;
}
