# UI Foundation

从 DataFactory 控制台抽出的公共 UI 组件（shadcn / Base UI）。

## 用法

```tsx
import { Button } from "@/components/ui/button";
import { TableShell } from "@/components/ui/table-shell";
import { StatusBadge } from "@/components/ui/status";
```

预览页：[/design-system](/design-system)

## 依赖

调用方需提供：

- CSS 令牌：`styles/ui-foundation.css` + `styles/base.css`（令牌必须挂在 `:root` / `.dark`，不要包一层作用域——Dialog/Sheet 会 portal 到 body）
- `cn`（`lib/utils.ts` → `cn` 包）
- `@base-ui/react`、`class-variance-authority`、`lucide-react`、`recharts`（图表）

业务取景与 API 留在各项目；这里只放显示层。
