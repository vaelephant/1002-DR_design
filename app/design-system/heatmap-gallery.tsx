"use client";

import { useMemo, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarHeatmap, type HeatmapRange, type HeatmapDay } from "@/components/ui/calendar-heatmap";

const DAY = 86_400_000;

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** 演示数据：稳定伪随机，按周末/工作日有起伏，偶尔带失败。 */
function buildData(days: number): HeatmapDay[] {
  const out: HeatmapDay[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * DAY);
    const key = dateKey(d);
    const seed = [...key].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const base = weekend ? 1 : 3;
    const value = (seed % 5) + base + (i % 17 === 0 ? 4 : 0);
    out.push({ date: key, value, failed: seed % 29 === 0 ? 1 : 0 });
  }
  return out;
}

const RANGES: { value: "week" | "month" | "quarter" | "year"; label: string; days: number }[] = [
  { value: "week", label: "周", days: 7 },
  { value: "month", label: "月", days: 35 },
  { value: "quarter", label: "季度", days: 91 },
  { value: "year", label: "年", days: 364 },
];

export function HeatmapGallery() {
  const [range, setRange] = useState<(typeof RANGES)[number]["value"]>("year");
  const [selected, setSelected] = useState<HeatmapDay | null>(null);
  const days = RANGES.find((item) => item.value === range)?.days ?? 35;
  const data = useMemo(() => buildData(days), [days]);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>日历热力图</CardTitle>
          <CardDescription>统计头 + 范围切换 + 周一到周日 × 周列；颜色跟随主题品牌色（light 紫 / dark 绿）。</CardDescription>
        </CardHeader>
        <CardContent>
          <CalendarHeatmap
            data={data}
            title="活动热力图"
            unit="次"
            range={range as HeatmapRange}
            ranges={RANGES.map(({ value, label }) => ({ value, label }))}
            onRangeChange={(next) => {
              setRange(next as typeof range);
              setSelected(null);
            }}
            onSelect={setSelected}
          />
          <p className="mt-3 text-xs text-muted-foreground">
            {selected ? `选中 ${selected.date}：${selected.value} 次` : "点击任意格子查看当天数值；空数据日显示为浅色。范围切换由页面控制，组件只负责布局与配色。"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
