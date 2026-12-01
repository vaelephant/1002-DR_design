# 1002-DR_design

可复用**显示组件库**。

## 开始

```bash
npm install
npm run dev
```

- 首页：http://localhost:3000  
- 知识图谱：http://localhost:3000/knowledge-graph  
- 本体草案视图：http://localhost:3000/ontology-draft-view  

## 组件

| 组件 | 说明 |
|------|------|
| [KnowledgeGraph](./components/knowledge-graph/README.md) | KEE `/graph` 画布：左下工具塔；**不含**底部时间轴 |
| [OntologySchemaGraph](./components/ontology-schema-graph/README.md) | 本体模式图 |
| [OntologyDraftView](./components/ontology-draft-view/README.md) | 本体草案视图：看板 / 本体图谱 / 字段映射 / 规则 |
