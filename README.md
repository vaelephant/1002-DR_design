# 1002-DR_design

可复用**显示组件库**。

## 开始

```bash
npm install
npm run dev
```

- 首页：http://localhost:3000
- **UI Foundation**：http://localhost:3000/design-system
- 知识图谱：http://localhost:3000/knowledge-graph
- 本体草案视图：http://localhost:3000/ontology-draft-view
- 字段映射对照表：http://localhost:3000/ontology-field-mapping
- **清洗质量评估**：http://localhost:3000/quality-report

## 组件

| 组件 | 说明 |
|------|------|
| [QualityReport](./components/quality-report/README.md) | 数据清洗质量分析（八维 + 过程指标四层）；预览 `/quality-report` |
| [UI Foundation](./components/ui/README.md) | 控制台公共 UI（`components/ui`）+ 规范预览 `/design-system`；主题令牌见 `styles/ui-foundation.css` |
| [Flow](./components/flow/README.md) | 无限画布 / 拓扑血缘节点（与 UI Foundation 规范页 §09） |
| [KnowledgeGraph](./components/knowledge-graph/README.md) | KEE `/graph` 画布：左下工具塔；**不含**底部时间轴 |
| [OntologySchemaGraph](./components/ontology-schema-graph/README.md) | 本体模式图 |
| [OntologyDraftView](./components/ontology-draft-view/README.md) | 本体草案视图：看板 / 本体图谱 / 字段映射 / 规则 |
| [OntologyFieldMapping](./components/ontology-field-mapping/README.md) | 字段映射对照表（批量审核） |

## 在其它项目里用

1. 拷贝 `components/ui`（按需加 `components/flow`、`components/quality-report`）
2. 拷贝 `styles/ui-foundation.css` + `styles/base.css`，并在全局 CSS `@import`
3. 安装依赖：`@base-ui/react`、`class-variance-authority`、`cn`、`lucide-react`；图表加 `recharts`；流程图加 `@xyflow/react`、`@dagrejs/dagre`
4. 提供 `@/lib/utils`（`export { cn } from "cn"`）与路径别名 `@/*`
