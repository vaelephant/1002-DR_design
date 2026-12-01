---
description: "基于 shadcn/Base UI 的统一控件与页面组合件，业务模块优先复用。"
kind: "component-group"
---

# UI：规范化小组件

## 概述

这里提供项目统一的按钮、输入、表格、状态、表单、弹层和图表。页面按业务组合这些组件，颜色与尺寸沿用现有令牌，不在各模块重复实现同一套样式。

## 选用组件

| 需要什么 | 优先使用 |
| --- | --- |
| 页面标题与操作 | [PageHeader](../ui.tsx) |
| 列表、加载、空态与错误 | [TableShell](table-shell.tsx) |
| 搜索与条件筛选 | [FilterBar](filter-bar.tsx) |
| 非表格区域的三态 | [StateView](state-view.tsx) |
| 业务状态 | [StatusBadge / StatusText / StatusDot](status.tsx) |
| 表单 | [Field](field.tsx)、[Input](input.tsx)、[Select](select.tsx) |
| 详情或配置侧栏 | [Sheet](sheet.tsx) |
| 对话框 | [Dialog](dialog.tsx) |
| 统计与图表 | [Metric](metric.tsx)、[Chart](chart.tsx) |

## 开发备注

UI 工作使用 Shadcn 技能，并先看现有组件的 props 与规范页。不要另写状态颜色映射；弹层保留标题，表单保留标签与校验语义。业务组件放到模块目录，UI 基础件不直接请求领域接口。

## 相关文档

- [规范页入口](<../../app/(main)/dev/design-system/page.tsx>)
- [全局样式与令牌](../../app/globals.css)
- [组件标准化记录](../../../docs/plans/2026-10-26-component-standardization.md)
- [共用组件](../README.zh.md)
