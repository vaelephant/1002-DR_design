import { MarkerType, type Edge } from "@xyflow/react";

import { AnimatedSvgEdge } from "@/components/animated-svg-edge";

/** 共享边类型注册表：需要沿路径流动的圆点时把边的 `type` 设为 `animatedSvgEdge`。 */
export const flowEdgeTypes = { animatedSvgEdge: AnimatedSvgEdge } as const;

export type FlowEdgeTone = "muted" | "accent" | "ok" | "warn" | "danger";

const STROKE: Record<FlowEdgeTone, string> = {
  muted: "var(--border)",
  accent: "var(--primary)",
  ok: "var(--status-success)",
  warn: "var(--status-warning)",
  danger: "var(--status-error)",
};

export type FlowEdgeOptions = {
  id?: string;
  source: string;
  target: string;
  tone?: FlowEdgeTone;
  /** 非激活状态调低透明度、变细 */
  active?: boolean;
  /** 沿路径流动的圆点（AnimatedSvgEdge） */
  animated?: boolean;
  dashed?: boolean;
  label?: string;
  /** 是否需要箭头 */
  marker?: boolean;
  /** 动效速度，秒 */
  duration?: number;
  /** 边附带业务数据（说明、SQL 等），点边抽屉读取 */
  data?: Record<string, unknown>;
};

/**
 * 统一连线工厂：颜色、粗细、标签、虚线、箭头一次定义，
 * 页面里不要各自写 labelStyle / labelBgStyle。
 */
export function flowEdge({
  id,
  source,
  target,
  tone = "accent",
  active = true,
  animated = false,
  dashed = false,
  label,
  marker = false,
  duration = 2.4,
  data,
}: FlowEdgeOptions): Edge {
  const stroke = STROKE[tone];
  const base: Edge = {
    id: id ?? `${source}->${target}`,
    source,
    target,
    label,
    /** 加宽可点区域，血缘点边更容易命中 */
    interactionWidth: 24,
    style: {
      stroke,
      strokeWidth: active ? 1.8 : 1.2,
      opacity: active ? 1 : 0.55,
      strokeDasharray: dashed ? "6 5" : undefined,
    },
    labelStyle: { fill: "var(--muted-foreground)", fontSize: 10 },
    labelBgStyle: { fill: "var(--card)" },
    labelBgPadding: [4, 2] as [number, number],
    labelBgBorderRadius: 4,
    markerEnd: marker ? { type: MarkerType.ArrowClosed, color: stroke, width: 14, height: 14 } : undefined,
  };

  if (!animated) return { ...base, type: "default", ...(data ? { data } : {}) };
  return {
    ...base,
    type: "animatedSvgEdge",
    data: { duration, shape: "circle", path: "bezier", direction: "forward", repeat: "indefinite", ...data },
  };
}
