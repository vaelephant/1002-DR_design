"use client"

import type { ComponentProps, MouseEventHandler, ReactNode } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "cn"
import styles from "./metric.module.css"

type Tone = "neutral" | "danger"

type MetricItemProps = {
  label: string
  value: ReactNode
  total?: ReactNode
  hint?: ReactNode
  tone?: Tone
  href?: string
  error?: boolean
  active?: boolean
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>
  className?: string
}

function hintText(hint?: ReactNode) {
  return typeof hint === "string" ? hint : undefined
}

function caption(label: string, hint?: ReactNode, error?: boolean) {
  return [label, hintText(hint), error ? "更新失败" : null].filter(Boolean).join("，")
}

function MetricValue({ value, total }: { value: ReactNode; total?: ReactNode }) {
  return <strong className={styles.value}>{value}{total != null && total !== "" ? <small> / {total}</small> : null}</strong>
}

function MetricFrame({
  kind,
  href,
  onClick,
  className,
  tone = "neutral",
  label,
  hint,
  error,
  active,
  children,
}: Omit<MetricItemProps, "value" | "total"> & { kind: "tile" | "row"; children: ReactNode }) {
  const interactive = Boolean(href || onClick)
  const attrs = {
    className: cn(kind === "tile" ? styles.tile : styles.row, className),
    "data-slot": kind === "tile" ? "metric-tile" : "metric-row",
    "data-tone": tone,
    "data-interactive": interactive ? "" : undefined,
    "data-active": active ? "" : undefined,
    title: hintText(hint),
    "aria-label": caption(label, hint, error),
  }
  if (href) return <Link href={href} onClick={onClick} {...attrs}>{children}</Link>
  if (onClick) return <button type="button" aria-pressed={Boolean(active)} onClick={onClick} {...attrs}>{children}</button>
  return <div {...attrs}>{children}</div>
}

function MetricTile({ label, value, total, hint, error, ...rest }: MetricItemProps) {
  return <MetricFrame kind="tile" label={label} hint={hint} error={error} {...rest}>
    <span className={styles.label}>{label}</span>
    <MetricValue value={value} total={total} />
    {error ? <span className={styles.error}>更新失败</span> : hint ? <span className={styles.hint}>{hint}</span> : null}
    {rest.href || rest.onClick ? <ArrowRight className={styles.arrow} aria-hidden /> : null}
  </MetricFrame>
}

function MetricRow({ label, value, total, hint, error, ...rest }: MetricItemProps) {
  return <MetricFrame kind="row" label={label} hint={hint} error={error} {...rest}>
    <span className={styles.copy}>
      <span className={styles.label}>{label}</span>
      {error ? <span className={styles.error}>更新失败</span> : null}
    </span>
    <MetricValue value={value} total={total} />
  </MetricFrame>
}

function MetricTiles({ className, columns = 4, ...props }: ComponentProps<"div"> & { columns?: 3 | 4 | 5 }) {
  return <div data-metric-kind="tile" data-columns={columns} className={cn(styles.tiles, className)} {...props} />
}

function MetricList({ className, ...props }: ComponentProps<"div">) {
  return <div data-metric-kind="list" className={cn(styles.list, className)} {...props} />
}

export { MetricTiles, MetricTile, MetricList, MetricRow }
export type { MetricItemProps }
