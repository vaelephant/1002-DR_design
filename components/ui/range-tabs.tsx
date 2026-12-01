"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export type RangeTabOption<T extends string = string> = {
  value: T;
  label: string;
};

/** 常用业务区间：近 24 小时 / 7 天 / 30 天。页面可自带更长区间或「默认」。 */
export const DEFAULT_RANGE_TABS = [
  { value: "24h", label: "近 24 小时" },
  { value: "7d", label: "近 7 天" },
  { value: "30d", label: "近 30 天" },
] as const;

export type DefaultRangeTab = (typeof DEFAULT_RANGE_TABS)[number]["value"];

export function RangeTabs<T extends string>({
  value,
  onChange,
  options,
  size = "sm",
  className,
  "aria-label": ariaLabel = "时间区间",
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly RangeTabOption<T>[] | RangeTabOption<T>[];
  size?: "sm" | "default";
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <ToggleGroup
      variant="outline"
      size={size}
      aria-label={ariaLabel}
      value={[value]}
      onValueChange={(values) => {
        const next = values[0];
        if (next) onChange(next as T);
      }}
      className={cn(className)}
    >
      {options.map((item) => (
        <ToggleGroupItem key={item.value} value={item.value}>
          {item.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
