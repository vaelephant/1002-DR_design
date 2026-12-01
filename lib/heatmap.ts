export type HeatmapEvent = {
  started_at: string | Date;
  status: string;
};

export type DayCell = {
  date: string;
  total: number;
  failed: number;
  lastStatus?: string;
};

function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseStartedAt(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

/** 近 `days` 天连续格子（含今天），按本地日聚合次数与失败 */
export function buildDayCells(events: HeatmapEvent[], days = 30, now = new Date()): DayCell[] {
  const cells: DayCell[] = [];
  const index = new Map<string, DayCell>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = localDateKey(d);
    const cell: DayCell = { date: key, total: 0, failed: 0 };
    cells.push(cell);
    index.set(key, cell);
  }

  for (const b of events) {
    const key = localDateKey(parseStartedAt(b.started_at));
    const cell = index.get(key);
    if (!cell) continue;
    cell.total += 1;
    if (b.status !== "成功") cell.failed += 1;
    cell.lastStatus = b.status;
  }
  return cells;
}

export type HeatTone = "empty" | "l1" | "l2" | "l3" | "l4";

export function heatTone(total: number): HeatTone {
  if (total <= 0) return "empty";
  if (total === 1) return "l1";
  if (total === 2) return "l2";
  if (total <= 4) return "l3";
  return "l4";
}

/** 相对峰值着色：同步变更热力用，空为 0。 */
export function heatToneRatio(n: number, max: number): HeatTone {
  if (n <= 0 || max <= 0) return "empty";
  const r = n / max;
  if (r <= 0.25) return "l1";
  if (r <= 0.5) return "l2";
  if (r <= 0.75) return "l3";
  return "l4";
}

export const HEAT_TONE_CLASS: Record<HeatTone, string> = {
  empty: "bg-muted hover:bg-muted/80",
  l1: "bg-primary/25 hover:bg-primary/35",
  l2: "bg-primary/45 hover:bg-primary/55",
  l3: "bg-primary/70 hover:bg-primary/80",
  l4: "bg-primary hover:bg-primary/90",
};
