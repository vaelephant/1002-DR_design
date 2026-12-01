"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { RangeTabs } from "@/components/ui/range-tabs";
import { HEAT_TONE_CLASS, heatToneRatio, type HeatTone } from "@/lib/heatmap";
import { cn } from "@/lib/utils";

export type HeatmapRange = "day" | "week" | "month" | "quarter" | "year" | "all";

export const HEATMAP_RANGES: { value: HeatmapRange; label: string }[] = [
  { value: "day", label: "日" },
  { value: "week", label: "周" },
  { value: "month", label: "月" },
  { value: "quarter", label: "季度" },
  { value: "year", label: "年" },
  { value: "all", label: "全部" },
];

export type HeatmapDay = {
  /** YYYY-MM-DD（本地日） */
  date: string;
  value: number;
  failed?: number;
  detail?: ReactNode;
};

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function startOfWeek(date: Date, weekStart = 1) {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  const offset = (d.getDay() - weekStart + 7) % 7;
  d.setDate(d.getDate() - offset);
  return d;
}

function weekdayIndex(date: Date, weekStart = 1) {
  return (date.getDay() - weekStart + 7) % 7;
}

export type CalendarHeatmapProps = {
  data: HeatmapDay[];
  /** 不传则按 data 的首尾日期自动补整周 */
  start?: string;
  end?: string;
  title?: ReactNode;
  unit?: string;
  /** 受控范围切换；不传则不渲染右上角范围 */
  range?: HeatmapRange;
  ranges?: { value: HeatmapRange; label: string }[];
  onRangeChange?: (range: HeatmapRange) => void;
  onSelect?: (day: HeatmapDay) => void;
  hrefFor?: (day: HeatmapDay) => string;
  legend?: boolean;
  stats?: boolean;
  /** 是否显示“当天有失败”的红点/描边；默认关闭，看板/日历一般不用 */
  showFailed?: boolean;
  className?: string;
};

/**
 * 日历热力图：周一到周日 × 周列，颜色按峰值比例取品牌色深浅。
 *
 * 颜色跟随主题：light 品牌紫、dark 主题绿；空天用 muted。
 * 供总览、任务、统计页复用，不再各写一套格子。
 */
export function CalendarHeatmap({
  data,
  start,
  end,
  title,
  unit = "次",
  range,
  ranges = HEATMAP_RANGES,
  onRangeChange,
  onSelect,
  hrefFor,
  legend = true,
  stats = true,
  showFailed = false,
  className,
}: CalendarHeatmapProps) {
  const dayMap = new Map(data.map((day) => [day.date, day]));

  const dates = data.map((day) => day.date).sort();
  const first = start ?? dates[0];
  const last = end ?? dates[dates.length - 1] ?? dateKey(new Date());
  const from = startOfWeek(first ? new Date(`${first}T12:00:00`) : new Date());
  const to = startOfWeek(last ? new Date(`${last}T12:00:00`) : new Date());
  to.setDate(to.getDate() + 7);

  const max = Math.max(0, ...data.map((day) => day.value));
  const values = data.map((day) => day.value);
  const min = values.length ? Math.min(...values) : 0;
  const avg = values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
  const peak = max;

  const columns: string[][] = [];
  for (let cursor = new Date(from); cursor < to; cursor.setDate(cursor.getDate() + 1)) {
    const key = dateKey(cursor);
    const week = columns.length - 1;
    if (week >= 0 && weekdayIndex(cursor) !== 0) {
      columns[week].push(key);
    } else {
      columns.push([key]);
    }
  }

  const statsItems = [
    { label: "最少", value: min },
    { label: "平均", value: avg },
    { label: "最多", value: peak },
  ];

  return (
    <section className={cn("flex min-w-0 flex-col gap-4", className)} aria-label={typeof title === "string" ? title : "活动热力图"}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          {title ? <div className="text-sm font-medium">{title}</div> : <span />}
          {onRangeChange && range ? (
            <RangeTabs
              value={range}
              onChange={(next) => onRangeChange(next as HeatmapRange)}
              options={ranges}
              aria-label="热力图时间范围"
            />
          ) : null}
        </div>
        {stats ? (
          <div className="flex flex-wrap items-end gap-x-10 gap-y-3">
            {statsItems.map((item) => (
              <div key={item.label} className="min-w-16">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-semibold tabular-nums">{item.value}</span>
                  <ArrowUpRight className="size-3.5 self-start text-muted-foreground" aria-hidden="true" />
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {item.label} {unit}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex min-w-0 gap-2 overflow-x-auto pb-1">
        <div className="flex shrink-0 flex-col gap-1 pt-px">
          {WEEKDAYS.map((label) => (
            <span key={label} className="flex size-3.5 items-center justify-center text-[9px] leading-none text-muted-foreground" aria-hidden="true">
              {label}
            </span>
          ))}
        </div>
        <div
          className="grid shrink-0 gap-1"
          style={{ gridTemplateRows: "repeat(7, 0.875rem)", gridAutoFlow: "column" }}
          role="grid"
          aria-label="每日活动"
        >
          {columns.map((week, columnIndex) =>
            week.map((date, rowIndex) => {
              const day = dayMap.get(date);
              const value = day?.value ?? 0;
              const tone = heatToneRatio(value, max);
              const label = `${date}：${value ? `${value} ${unit}` : "无记录"}${day?.failed ? `，失败 ${day.failed}` : ""}`;
              const classes = cn(
                "size-3.5 rounded-[4px] transition-colors",
                HEAT_TONE_CLASS[tone],
                showFailed && day?.failed ? "ring-1 ring-destructive/70" : "",
              );
              const content = showFailed && day?.failed ? <span className="block size-1 rounded-full bg-destructive" /> : null;
              const style = { gridColumn: columnIndex + 1, gridRow: rowIndex + 1 };

              if (hrefFor && day) {
                return (
                  <Link key={date} href={hrefFor(day)} title={label} aria-label={label} className={cn(classes, "grid place-items-center")} style={style}>
                    {content}
                  </Link>
                );
              }
              if (onSelect && day) {
                return (
                  <button
                    key={date}
                    type="button"
                    title={label}
                    aria-label={label}
                    onClick={() => onSelect(day)}
                    className={cn(classes, "grid place-items-center")}
                    style={style}
                  >
                    {content}
                  </button>
                );
              }
              return <span key={date} title={label} aria-label={label} className={cn(classes, "grid place-items-center")} style={style}>{content}</span>;
            }),
          )}
        </div>
      </div>

      {legend ? (
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          <span>少</span>
          {(["empty", "l1", "l2", "l3", "l4"] as HeatTone[]).map((tone) => (
            <span key={tone} className={cn("size-3 rounded-[3px]", HEAT_TONE_CLASS[tone])} />
          ))}
          <span>多</span>
          {showFailed ? (
            <span className="ml-2 inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-destructive" /> 含失败
            </span>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
