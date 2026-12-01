/** 组件内置文案（显示层）。业务项目可自行包一层 i18n。 */

export const labels = {
  legendInheritance: "继承",
  legendRelation: "关系",
  legendDisjoint: "互斥",
  legendRule: "规则",
  bundle: (n: number) => `${n} 条关系`,
  unscoped: (n: number) => `${n} 条未限定`,
  unscopedHint:
    "domains / ranges 为空的关系不会画成边——本体没有把它钉在具体类上。",
  empty: "还没有类可画。传入 classes 后会出现在这里。",
  emptyAction: "查看说明",
  zoomIn: "放大",
  zoomOut: "缩小",
  fitView: "归位",
  loading: "加载中…",
} as const;
