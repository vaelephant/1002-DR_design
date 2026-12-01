"use client";

import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type DotMatrixPoint = {
  /** 周期标识，用于 key/label */
  key: string;
  label: string;
  value: number;
};

export type DotMatrixPeriod = { value: string; label: string };

export type DotMatrixChartProps = {
  data: DotMatrixPoint[];
  /** 点阵行数（每列最多几个点） */
  rows?: number;
  /** 缩放基准，默认取 data 最大值 */
  max?: number;
  /** 受控周期选择；不传则不渲染右上角选择器 */
  period?: string;
  periods?: DotMatrixPeriod[];
  onPeriodChange?: (period: string) => void;
  /** 左上角操作按钮 */
  icon?: React.ReactNode;
  onAction?: () => void;
  actionLabel?: string;
  footerLabel?: React.ReactNode;
  footerValue?: React.ReactNode;
  /** 点的尺寸，默认 10px */
  dotClassName?: string;
  className?: string;
};

/**
 * 点阵图（dot matrix）：每列是一个周期，点的数量表示数值大小。
 *
 * 颜色只用品牌 token：填充点 `bg-primary`（light 紫 / dark 绿），空位 `bg-muted`，
 * 不再各写一套迷你图。适合卡片里的轻量趋势/分布，不替代需要坐标轴的正式图表。
 */
export function DotMatrixChart({
  data,
  rows = 6,
  max,
  period,
  periods = [],
  onPeriodChange,
  icon,
  onAction,
  actionLabel = "查看详情",
  footerLabel,
  footerValue,
  dotClassName = "size-2.5",
  className,
}: DotMatrixChartProps) {
  const peak = Math.max(0, max ?? Math.max(...data.map((point) => point.value), 0));
  const filled = (value: number) => {
    if (value <= 0 || peak <= 0) return 0;
    return Math.max(1, Math.min(rows, Math.round((value / peak) * rows)));
  };

  return (
    <div className={cn("flex min-w-0 flex-col gap-4", className)}>
      {(onAction || onPeriodChange) && (
        <div className="flex items-center justify-between gap-2">
          {onAction ? (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="rounded-full text-muted-foreground"
              onClick={onAction}
              aria-label={actionLabel}
              title={actionLabel}
            >
              {icon ?? <ArrowUpRight />}
            </Button>
          ) : (
            <span />
          )}
          {onPeriodChange && periods.length ? (
            <Select value={period} onValueChange={(value) => value && onPeriodChange(value)}>
              <SelectTrigger size="sm" className="h-7 min-w-24 justify-between rounded-md px-2 text-xs" aria-label="统计周期">
                <SelectValue>
                  {periods.find((item) => item.value === period)?.label ?? periods[0]?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {periods.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          ) : null}
        </div>
      )}

      <div className="flex min-w-0 items-end gap-1.5" role="img" aria-label="点阵分布图">
        {data.map((point) => {
          const count = filled(point.value);
          return (
            <div
              key={point.key}
              className="flex min-w-0 flex-1 flex-col-reverse items-center gap-1.5"
              title={`${point.label}：${point.value}`}
              aria-label={`${point.label}：${point.value}`}
            >
              {Array.from({ length: rows }, (_, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className={cn(
                    dotClassName,
                    "shrink-0 rounded-full",
                    index < count ? "bg-primary" : "bg-muted-foreground/20",
                  )}
                />
              ))}
            </div>
          );
        })}
      </div>

      {footerLabel != null || footerValue != null ? (
        <div className="flex flex-col gap-0.5">
          {footerLabel != null ? <span className="text-xs text-muted-foreground">{footerLabel}</span> : null}
          {footerValue != null ? <span className="text-2xl font-semibold tracking-tight tabular-nums">{footerValue}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
