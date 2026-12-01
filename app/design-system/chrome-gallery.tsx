"use client";

import { PanelLeftOpen, RefreshCw, Search, SquarePen } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import { StateView } from "@/components/ui/state-view";
import { StatusBadge } from "@/components/ui/status";

export function PageChromeGallery() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [tab, setTab] = useState<"all" | "pending">("all");

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-dashed border-border p-4">
        <PageHeader
          title="数据服务"
          desc="把查询封装成可调用的服务；发布后可以在「接入」里生成调用凭证。"
          meta={
            <>
              <StatusBadge tone="ok">已发布 12</StatusBadge>
              <span className="text-xs text-muted-foreground">更新 10 分钟前</span>
            </>
          }
          tabs={
            <div className="flex gap-4">
              {[
                { id: "all", label: "全部" },
                { id: "pending", label: "待发布" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`-mb-px border-b-2 pb-2 text-sm ${tab === item.id ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          }
          actions={
            <>
              <Button variant="outline" size="sm">
                <RefreshCw />
                刷新
              </Button>
              <Button size="sm">新建服务</Button>
            </>
          }
        />
        <p className="text-xs text-muted-foreground">
          `PageHeader` 统一 title / desc / meta / tabs / actions；页签走 `tabs`，不再每个页面自己画底边框。
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-border p-4">
        <h3 className="mb-2 text-sm font-medium">紧凑应用栏（variant=&quot;bar&quot;）</h3>
        <PageHeader
          variant="bar"
          className="rounded-md bg-muted/40 px-2"
          leading={
            <Button variant="ghost" size="icon-sm" aria-label="展开对话记录">
              <PanelLeftOpen />
            </Button>
          }
          title="AI 问答"
          desc="用业务语言提问，回答引用中台数据和病历、制度原文"
          actions={
            <Button variant="outline" size="sm">
              <SquarePen />
              新对话
            </Button>
          }
        />
        <p className="mt-2 text-xs text-muted-foreground">问答、工作台这类应用内顶部栏也走 PageHeader，用 variant=&quot;bar&quot; + leading，不再各写一套 h-12 header。</p>
      </div>

      <div className="rounded-xl border border-dashed border-border p-4">
        <FilterBar
          count={q || status ? 2 : 12}
          total={12}
          unit="个服务"
          onReset={() => {
            setQ("");
            setStatus("");
          }}
          sticky={false}
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input value={q} onChange={(event) => setQ(event.target.value)} placeholder="搜索服务名称或编码" aria-label="搜索服务" className="h-8 w-64 pl-8" />
          </div>
          <select
            className="h-8 rounded-md border border-border bg-background px-2 text-sm"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="按状态筛选"
          >
            <option value="">全部状态</option>
            <option value="published">已发布</option>
            <option value="draft">草稿</option>
          </select>
          <span className="text-xs text-muted-foreground">结果数在右侧统一显示，重置由页面提供</span>
        </FilterBar>
        <p className="text-xs text-muted-foreground">
          `FilterBar` 只负责布局与结果统计，筛选状态仍在页面；搜索框、下拉、分段导航作为 children 放进来即可。
        </p>
      </div>
    </div>
  );
}

export function StateViewGallery() {
  const [retrying, setRetrying] = useState(false);

  return (
    <div className="@container grid gap-4 @4xl:grid-cols-3">
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="border-b border-border bg-muted/40 px-3 py-2 text-xs font-medium">抽屉 · 加载中</div>
        <StateView state="loading" minHeight={150} className="py-6" />
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="border-b border-border bg-muted/40 px-3 py-2 text-xs font-medium">看板 · 空状态</div>
        <StateView
          state="empty"
          title="还没有巡检记录"
          description="完成一次巡检后，结果会出现在这里。"
          action={<Button size="sm" variant="outline">去创建</Button>}
          minHeight={150}
          className="py-6"
        />
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="border-b border-border bg-muted/40 px-3 py-2 text-xs font-medium">抽屉 · 加载失败</div>
        <StateView
          state="error"
          description={retrying ? "正在重试…" : "读取详情失败：网关超时（演示）"}
          onRetry={() => {
            setRetrying(true);
            window.setTimeout(() => setRetrying(false), 900);
          }}
          minHeight={150}
          className="py-6"
        />
      </div>
      <p className="text-xs text-muted-foreground @4xl:col-span-3">
        `StateView` 用于非表格区域：抽屉、看板、面板、空区块。表格列表由 `TableShell` 内置同一套三态，不需要重复拼 `Empty` 和手写加载文案。
      </p>
    </div>
  );
}
