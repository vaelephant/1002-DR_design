import type { StatusTone } from "@/components/ui/status";

export const SERVICE_STATUS_LABEL = {
  draft: "草稿",
  published: "已发布",
  offline: "已下线",
} as const;

export type ServiceStatus = keyof typeof SERVICE_STATUS_LABEL;

export const SERVICE_STATUS_TONE: Record<ServiceStatus, StatusTone> = {
  draft: "info",
  published: "ok",
  offline: "neutral",
};
