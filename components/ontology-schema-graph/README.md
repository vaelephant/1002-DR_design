# OntologySchemaGraph

本体 **模式图** 显示组件（T-Box：类 / 继承 / 关系 / 互斥 / 可选规则边）。

视觉与交互来自 KEE 本体页画布；本库只保留**显示能力**——布局、渲染、选中、缩放。  
大本体取景、API、左栏表单等业务逻辑请留在调用方。

## 安装依赖

本组件需要：

```bash
npm install sigma graphology graphology-layout graphology-layout-forceatlas2 \
  @sigma/edge-curve @sigma/node-border @sigma/node-square lucide-react
```

在 Next.js / React 客户端组件中使用（内部已标 `"use client"`）。

## 快速使用

```tsx
"use client";

import { useState } from "react";
import {
  OntologySchemaGraph,
  type SchemaSelection,
  type OntologyClass,
  type OntologyRelation,
} from "@/components/ontology-schema-graph";

const classes: OntologyClass[] = [
  { id: "person", key: "Person", label: "人员", color: "#5B8DEF", parents: [] },
  {
    id: "patient",
    key: "Patient",
    label: "患者",
    color: "#3D9B8F",
    parents: ["person"],
  },
];

const relations: OntologyRelation[] = [
  {
    id: "treats",
    key: "treats",
    label: "接诊",
    kind: "relation",
    domains: ["person"],
    ranges: ["patient"],
  },
];

export function Demo() {
  const [selected, setSelected] = useState<SchemaSelection>(null);

  return (
    <div style={{ height: "70vh" }}>
      <OntologySchemaGraph
        classes={classes}
        relations={relations}
        selected={selected}
        onSelect={setSelected}
      />
    </div>
  );
}
```

预览页：`/ontology-schema-graph`（仓库内 demo 数据）。

## Props

| Prop | 类型 | 说明 |
|------|------|------|
| `classes` | `OntologyClass[]` | 要画的类；**调用方负责筛选**，组件默认全画 |
| `relations` | `OntologyRelation[]` | `kind: "relation"` 画成边；`attribute` 忽略 |
| `rules?` | `OntologyTypingRule[]` | `conclusion: "typing"` 画成规则紫弧 |
| `selected?` | `SchemaSelection` | 受控选中：`class` / `relation` / `rule` / `null` |
| `onSelect?` | `(sel) => void` | 点击节点、边、空白 |
| `loading?` | `boolean` | 中间转圈；与「空数据」分开 |
| `onEmptyAction?` | `() => void` | 空态按钮回调 |
| `className?` | `string` | 加在根节点 `.osg` 上 |

### 数据字段（最小契约）

```ts
interface OntologyClass {
  id: string;
  key: string;
  label: string;
  color: string;          // 类型色
  shape?: "circle" | "square";
  parents: string[];      // subClassOf
  disjoint?: string[];    // 互斥
}

interface OntologyRelation {
  id: string;
  key: string;
  label: string;
  kind: "relation" | "attribute";
  domains: string[];
  ranges: string[];
}
```

## 边界（进库 / 不进库）

**进库**

- 四层壳节点、边语义配色、世界网格
- ForceAtlas2 布局、拖拽、悬停/选中压暗
- 图例、缩放、归位、未限定关系列表

**不进库**

- 按实例用量裁剪大本体（请调用方传入子集）
- 后端 API / 左栏检查器 / i18n 业务文案包
- A-Box 实例知识图谱（那是另一块画布）

## 视觉

**只有一套样式**（对齐 KEE 暗色画布）：玻璃图例药丸 + 左下工具塔，无主题/布局切换。

组件内嵌 chrome CSS；节点/边色仍读 `--u-*` 画布令牌（见仓库 `app/globals.css`）。  
若宿主项目已有 KEE 同款令牌，画布会自动跟宿主；否则用组件自带的暗色默认值。

## 从其它项目引用

1. 拷贝整个 `components/ontology-schema-graph/` 目录  
2. 安装上文依赖  
3. 引入全局画布 CSS 变量  
4. `import { OntologySchemaGraph } from "@/components/ontology-schema-graph"`

源码对照：KEE `OntologySchemaGraph` + `graphCanvas` + `graphVisuals`（仅显示层）。
