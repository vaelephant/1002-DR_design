"use client";

import { Status as LegacyStatus, Tag as LegacyTag } from "@/components/ui";
import { STATUS_TONES, STATUS_TONE_VAR, StatusBadge, StatusDot, StatusText, type StatusTone } from "@/components/ui/status";

const TONE_LABEL: Record<StatusTone, string> = {
  ok: "正常 / 成功",
  warn: "注意 / 延迟",
  danger: "异常 / 失败",
  info: "信息",
  running: "运行中",
  neutral: "中性 / 未启用",
};

const TONE_SAMPLE: Record<StatusTone, string> = {
  ok: "已接入",
  warn: "延迟 12 分钟",
  danger: "字段缺失",
  info: "待订阅",
  running: "执行中",
  neutral: "未配置",
};

const CHART_MAP: Array<[string, string, string]> = [
  ["--chart-success", "--status-success", "通过 / 成功"],
  ["--chart-warning", "--status-warning", "告警 / 延迟"],
  ["--chart-error", "--status-error", "失败 / 异常"],
];

/** 状态语义样例：Badge / 点+文字 / 点 / 色值，浅色与深色自动跟随。 */
export function StatusGallery() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        `StatusBadge` / `StatusText` / `StatusDot` 共用一套 tone，颜色只取 `--status-*` 令牌。状态必须同时有文字，不能只靠颜色表达。
        旧的 `Tag` / `Status` 已收口到这里，调用处不需要改。
      </p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STATUS_TONES.map((tone) => (
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4" key={tone}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">{TONE_LABEL[tone]}</span>
              <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{tone}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge tone={tone}>{TONE_SAMPLE[tone]}</StatusBadge>
              <StatusText tone={tone} pulse={tone === "running"}>
                {TONE_SAMPLE[tone]}
              </StatusText>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="h-3 w-6 shrink-0 rounded-sm border border-border" style={{ background: `var(${STATUS_TONE_VAR[tone]})` }} />
              <code className="overflow-x-auto whitespace-nowrap">var({STATUS_TONE_VAR[tone]})</code>
              <StatusDot tone={tone} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">兼容入口</span>
          <LegacyTag level="ok">正常</LegacyTag>
          <LegacyTag level="warn">延迟</LegacyTag>
          <LegacyTag level="error">异常</LegacyTag>
          <LegacyTag level="none">未配置</LegacyTag>
          <LegacyTag level="running">运行中</LegacyTag>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">旧 Status</span>
          <LegacyStatus level="ok">一致</LegacyStatus>
          <LegacyStatus level="warn">需关注</LegacyStatus>
          <LegacyStatus level="error">失败</LegacyStatus>
          <LegacyStatus level="none">未配置</LegacyStatus>
        </div>
        <p className="text-xs text-muted-foreground">
          `Tag` 与 `Status` 的 API 保持不变，内部已改走新 tone；新代码请直接用 `StatusBadge` / `StatusText`。
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">图表状态色同步</span>
        <div className="grid gap-2 sm:grid-cols-3">
          {CHART_MAP.map(([chartVar, statusVar, label]) => (
            <div className="flex items-center gap-2 text-xs" key={chartVar}>
              <span className="h-4 w-8 shrink-0 rounded-sm border border-border" style={{ background: `var(${chartVar})` }} />
              <div className="flex flex-col">
                <code>{chartVar}</code>
                <span className="text-muted-foreground">
                  → {statusVar} · {label}
                </span>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">图表不再借用品牌色：通过/告警/失败分别是绿/琥珀/红；Flow 的节点与连线使用同一组令牌。</p>
      </div>
    </div>
  );
}
