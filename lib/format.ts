export function fmtNum(n: number | null | undefined, maximumFractionDigits?: number): string {
  if (n == null) return "-";
  return maximumFractionDigits == null
    ? n.toLocaleString("zh-CN")
    : n.toLocaleString("zh-CN", { maximumFractionDigits });
}

/** 万为单位；≥1 亿时改走 fmtYi。 */
export function fmtWan(n: number | null | undefined, digits = 1): string {
  if (n == null) return "-";
  if (Math.abs(n) >= 1e8) return fmtYi(n, digits);
  return `${(n / 1e4).toLocaleString("zh-CN", { maximumFractionDigits: digits, minimumFractionDigits: 0 })} 万`;
}

/** 亿为单位。 */
export function fmtYi(n: number | null | undefined, digits = 2): string {
  if (n == null) return "-";
  return `${(n / 1e8).toLocaleString("zh-CN", { maximumFractionDigits: digits, minimumFractionDigits: 0 })} 亿`;
}

/** 日期时间：接受 ISO / 本地无时区字符串 / Date / epoch，输出 `YYYY-MM-DD HH:mm:ss`。 */
export function fmtDateTime(s: string | number | Date | null | undefined): string {
  if (s == null || s === "") return "-";
  if (typeof s === "string" && /^\d{4}-\d{2}-\d{2}/.test(s)) return fmtTime(s);
  const d = s instanceof Date ? s : new Date(s);
  if (Number.isNaN(d.getTime())) return "-";
  const pad = (v: number) => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function fmtSize(n: number | null | undefined): string {
  if (n == null) return "-";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return i === 0 ? `${n} B` : `${n.toFixed(1)} ${units[i]}`;
}

/** 后端返回的本地时间 "2026-10-05T19:05:39.891" → "2026-10-05 19:05:39" */
export function fmtTime(s: string | null | undefined): string {
  return s ? s.replace("T", " ").slice(0, 19) : "-";
}

export function fmtShortTime(s: string | null | undefined): string {
  return s ? s.replace("T", " ").slice(5, 16) : "-";
}

export function timeAgo(ms: number | null | undefined): string {
  if (!ms) return "尚无";
  const seconds = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (seconds < 60) return `${seconds} 秒前`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} 分钟前`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} 小时前`;
  return `${Math.floor(seconds / 86400)} 天前`;
}

export function fmtDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  if (hours >= 24) return `${Math.floor(hours / 24)} 天 ${hours % 24} 小时`;
  return `${hours} 小时 ${minutes % 60} 分`;
}

export function fmtSeconds(s: number | null | undefined): string {
  if (s == null) return "-";
  if (s < 60) return `${s.toFixed(1)} 秒`;
  return `${Math.floor(s / 60)} 分 ${Math.round(s % 60)} 秒`;
}
