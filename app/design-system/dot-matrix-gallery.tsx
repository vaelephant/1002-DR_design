"use client";

import { useMemo, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DotMatrixChart, type DotMatrixPeriod, type DotMatrixPoint } from "@/components/ui/dot-matrix-chart";

const PERIODS: DotMatrixPeriod[] = [
  { value: "week", label: "按周" },
  { value: "month", label: "按月" },
  { value: "quarter", label: "按季度" },
  { value: "year", label: "按年" },
];

const AMOUNT = new Intl.NumberFormat("zh-CN", { style: "currency", currency: "CNY", minimumFractionDigits: 2 });

function buildData(period: string): DotMatrixPoint[] {
  const shape: Record<string, { count: number; label: (i: number) => string }> = {
    week: { count: 24, label: (i) => `第 ${i + 1} 周` },
    month: { count: 12, label: (i) => `${i + 1} 月` },
    quarter: { count: 8, label: (i) => `Q${(i % 4) + 1}` },
    year: { count: 6, label: (i) => `${2021 + i}` },
  };
  const config = shape[period] ?? shape.week;
  return Array.from({ length: config.count }, (_, index) => {
    const seed = (index * 37 + period.length * 11) % 9;
    return {
      key: `${period}-${index}`,
      label: config.label(index),
      value: 120 + seed * 68 + (index % 5 === 0 ? 240 : 0),
    };
  });
}

export function DotMatrixGallery() {
  const [period, setPeriod] = useState("week");
  const data = useMemo(() => buildData(period), [period]);
  const total = data.reduce((sum, point) => sum + point.value, 0);

  return (
    <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>点阵图</CardTitle>
          <CardDescription>每列一个周期，点的数量即数值；颜色只用品牌 token（light 紫 / dark 绿）。</CardDescription>
        </CardHeader>
        <CardContent>
          <DotMatrixChart
            data={data}
            rows={6}
            period={period}
            periods={PERIODS}
            onPeriodChange={setPeriod}
            onAction={() => {
              const index = PERIODS.findIndex((item) => item.value === period);
              setPeriod(PERIODS[(index + 1) % PERIODS.length].value);
            }}
            actionLabel="切换周期"
            footerLabel="累计金额"
            footerValue={AMOUNT.format(total)}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>不带头尾的纯点阵</CardTitle>
          <CardDescription>只给 data 和 rows，用于自绘卡片；适合嵌在指标卡、列表行里。</CardDescription>
        </CardHeader>
        <CardContent>
          <DotMatrixChart data={data.slice(0, 12)} rows={4} dotClassName="size-2" />
        </CardContent>
      </Card>
    </div>
  );
}
