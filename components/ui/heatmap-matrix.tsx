import { HEAT_TONE_CLASS, heatToneRatio, type HeatTone } from "@/lib/heatmap";
import { cn } from "@/lib/utils";

export type HeatmapMatrixRow = {
  key: string;
  label: string;
  cells: number[];
  /** 行内峰值；不传则用全表峰值 */
  max?: number;
  hint?: string;
};

export type HeatmapMatrixProps = {
  rows: HeatmapMatrixRow[];
  columns: string[];
  unit?: string;
  legend?: boolean;
  onCellClick?: (row: HeatmapMatrixRow, column: string, value: number) => void;
  className?: string;
};

const LEGEND_TONES: HeatTone[] = ["empty", "l1", "l2", "l3", "l4"];

function cellTextClass(tone: HeatTone) {
  return tone === "l3" || tone === "l4" ? "text-primary-foreground" : "text-foreground";
}

/**
 * 矩阵热力图：行 × 列，颜色按峰值比例取品牌色深浅。
 *
 * 和日历热力图共用 `lib/heatmap` 的 tone，不再各页手写色块。
 * 空值为 muted；可点击格子回传行列，用于筛选。
 */
export function HeatmapMatrix({
  rows,
  columns,
  unit = "项",
  legend = true,
  onCellClick,
  className,
}: HeatmapMatrixProps) {
  const globalMax = Math.max(0, ...rows.flatMap((row) => row.cells));

  return (
    <div className={cn("space-y-3", className)}>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 border-b border-border bg-card px-3 py-2 text-left text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                分层
              </th>
              {columns.map((column) => (
                <th key={column} className="border-b border-border px-2 py-2 text-center text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const max = row.max ?? globalMax;
              return (
                <tr key={row.key}>
                  <th className="sticky left-0 z-10 border-b border-border/70 bg-card px-3 py-2 text-left font-normal whitespace-nowrap">
                    <span className="text-foreground">{row.label}</span>
                    {row.hint && <span className="ml-1.5 text-[10px] text-muted-foreground">{row.hint}</span>}
                  </th>
                  {row.cells.map((value, index) => {
                    const tone = heatToneRatio(value, max);
                    const content = (
                      <span
                        className={cn(
                          "grid size-9 min-w-9 place-items-center rounded-md text-[11px] font-medium tabular-nums transition-colors",
                          HEAT_TONE_CLASS[tone],
                          cellTextClass(tone),
                          onCellClick && "cursor-pointer hover:ring-2 hover:ring-ring/40",
                        )}
                      >
                        {value}
                      </span>
                    );
                    const label = `${row.label} / ${columns[index]}：${value} ${unit}`;
                    return (
                      <td key={`${row.key}-${columns[index]}`} className="border-b border-border/70 px-2 py-1.5 text-center">
                        {onCellClick ? (
                          <button
                            type="button"
                            title={label}
                            aria-label={label}
                            onClick={() => onCellClick(row, columns[index]!, value)}
                            className="inline-flex rounded-md focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                          >
                            {content}
                          </button>
                        ) : (
                          <span title={label} aria-label={label} className="inline-flex">
                            {content}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {legend && (
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          <span>少</span>
          {LEGEND_TONES.map((tone) => (
            <span key={tone} className={cn("size-3 rounded-[3px] border border-border/60", HEAT_TONE_CLASS[tone])} />
          ))}
          <span>多</span>
          <span className="ml-auto">{onCellClick ? "点击格子可筛选该分层 + 维度" : `单位：${unit}`}</span>
        </div>
      )}
    </div>
  );
}
