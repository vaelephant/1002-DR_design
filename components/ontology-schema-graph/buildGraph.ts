/**
 * 显示层构图：classes + relations → graphology。
 * 不含业务取景（大本体按用量裁剪）——调用方传入要画的子集即可。
 */
import Graphology from "graphology";
import { circular } from "graphology-layout";
import forceAtlas2 from "graphology-layout-forceatlas2";
import {
  mix,
  NODE_BORDER_BASE,
  NODE_CORE_BASE,
  NODE_CORE_MIX,
  NODE_SHELL_BASE,
  NODE_TINT_MIX,
  refreshPalette,
  TRANSPARENT,
} from "./graphVisuals";
import { NODE_TYPE_SHELL, NODE_TYPE_SQUARE } from "./graphCanvas";
import type {
  OntologyClass,
  OntologyRelation,
  OntologyTypingRule,
} from "./types";
import { labels } from "./labels";

const SUBCLASS_KIND = "subclass";
const RELATION_KIND = "relation";
const DISJOINT_KIND = "disjoint";
const RULE_KIND = "rule";

const EDGE_TYPE_ARROW = "arrow";
const EDGE_TYPE_CURVED_ARROW = "curvedArrow";
const EDGE_TYPE_LINE = "line";
const EDGE_TYPE_CURVED_LINE = "curvedLine";

const SUBCLASS_EDGE_SIZE = 0.9;
const DISJOINT_EDGE_SIZE = 0.8;
const RULE_EDGE_SIZE = 2;
const RELATION_EDGE_SIZE = 2;
const BUNDLE_ABOVE = 3;
const RELATION_CURVATURE_STEP = 0.22;
const SELF_LOOP_BASE_CURVATURE = 1;
const NODE_SIZE_ROOT = 13;
const NODE_SIZE_STEP = 2;
const NODE_SIZE_MIN = 6;
const GOLDEN_ANGLE = 2.399963;
const SEED_RADIUS = 40;

export type Point = { x: number; y: number };

export interface SchemaGraphResult {
  graph: Graphology;
  unscoped: OntologyRelation[];
}

function classDepths(classes: OntologyClass[]): Map<string, number> {
  const byId = new Map(classes.map((t) => [t.id, t]));
  const depths = new Map<string, number>();
  const walking = new Set<string>();
  const depthOf = (id: string): number => {
    const known = depths.get(id);
    if (known !== undefined) return known;
    const t = byId.get(id);
    if (!t || walking.has(id)) return 0;
    walking.add(id);
    let depth = 0;
    for (const parentId of t.parents) {
      if (parentId === id || !byId.has(parentId)) continue;
      const d = depthOf(parentId) + 1;
      if (depth === 0 || d < depth) depth = d;
    }
    walking.delete(id);
    depths.set(id, depth);
    return depth;
  };
  for (const t of classes) depthOf(t.id);
  return depths;
}

function layOutParallelEdges(graph: Graphology): void {
  const groups = new Map<string, string[]>();
  graph.forEachEdge((edge, _attrs, source, target) => {
    const key =
      source === target ? `loop:${source}` : [source, target].sort().join("|");
    const list = groups.get(key);
    if (list) list.push(edge);
    else groups.set(key, [edge]);
  });
  const typeFor = (kind: string, curved: boolean) =>
    kind === DISJOINT_KIND
      ? curved
        ? EDGE_TYPE_CURVED_LINE
        : EDGE_TYPE_LINE
      : curved
        ? EDGE_TYPE_CURVED_ARROW
        : EDGE_TYPE_ARROW;
  for (const edges of groups.values()) {
    const n = edges.length;
    edges.forEach((edge, i) => {
      const [source, target] = graph.extremities(edge);
      const kind = graph.getEdgeAttribute(edge, "kind") as string;
      if (source === target) {
        graph.mergeEdgeAttributes(edge, {
          curvature: SELF_LOOP_BASE_CURVATURE + i * RELATION_CURVATURE_STEP,
          type: typeFor(kind, true),
        });
        return;
      }
      const offset = n === 1 ? 0 : i - (n - 1) / 2;
      const sign = source < target ? 1 : -1;
      const curvature =
        offset === 0 ? 0 : sign * offset * RELATION_CURVATURE_STEP;
      graph.mergeEdgeAttributes(edge, {
        curvature,
        type: typeFor(kind, curvature !== 0),
      });
    });
  }
}

export function buildSchemaGraph(
  classes: OntologyClass[],
  relations: OntologyRelation[],
  rules: OntologyTypingRule[] = [],
): SchemaGraphResult {
  refreshPalette();
  const graph = new Graphology({ multi: true });
  const byId = new Map(classes.map((t) => [t.id, t]));
  const depths = classDepths(classes);

  for (const t of classes) {
    graph.addNode(t.id, {
      label: t.label,
      size: Math.max(
        NODE_SIZE_MIN,
        NODE_SIZE_ROOT - NODE_SIZE_STEP * (depths.get(t.id) ?? 0),
      ),
      color: mix(NODE_CORE_BASE, t.color, NODE_CORE_MIX),
      shellColor: mix(NODE_SHELL_BASE, t.color, NODE_TINT_MIX),
      borderColor: mix(NODE_BORDER_BASE, t.color, 0.3),
      ringColor: TRANSPARENT,
      typeColor: t.color,
      typeLabel: t.key,
      type: t.shape === "square" ? NODE_TYPE_SQUARE : NODE_TYPE_SHELL,
      key: t.key,
    });
  }

  for (const t of classes) {
    if (!graph.hasNode(t.id)) continue;
    for (const parentId of t.parents) {
      if (parentId === t.id || !graph.hasNode(parentId)) continue;
      graph.addEdgeWithKey(`sub:${t.id}:${parentId}`, t.id, parentId, {
        kind: SUBCLASS_KIND,
        type: EDGE_TYPE_ARROW,
        size: SUBCLASS_EDGE_SIZE,
      });
    }
  }

  const disjointSeen = new Set<string>();
  for (const t of classes) {
    if (!graph.hasNode(t.id)) continue;
    for (const otherId of t.disjoint ?? []) {
      if (otherId === t.id || !graph.hasNode(otherId)) continue;
      const pairKey = [t.id, otherId].sort().join("|");
      if (disjointSeen.has(pairKey)) continue;
      disjointSeen.add(pairKey);
      graph.addEdgeWithKey(`dis:${pairKey}`, t.id, otherId, {
        kind: DISJOINT_KIND,
        type: EDGE_TYPE_LINE,
        size: DISJOINT_EDGE_SIZE,
      });
    }
  }

  const unscoped: OntologyRelation[] = [];
  const pairs = new Map<
    string,
    { d: string; rg: string; rels: OntologyRelation[] }
  >();
  for (const r of relations) {
    if (r.kind !== "relation") continue;
    const domains = [...new Set(r.domains)].filter((id) => byId.has(id));
    const ranges = [...new Set(r.ranges)].filter((id) => byId.has(id));
    if (
      r.domains.length === 0 ||
      r.ranges.length === 0 ||
      domains.length === 0 ||
      ranges.length === 0
    ) {
      unscoped.push(r);
      continue;
    }
    for (const d of domains) {
      for (const rg of ranges) {
        if (!graph.hasNode(d) || !graph.hasNode(rg)) continue;
        const key = `${d}|${rg}`;
        const pair = pairs.get(key);
        if (pair) pair.rels.push(r);
        else pairs.set(key, { d, rg, rels: [r] });
      }
    }
  }

  for (const r of rules) {
    if (r.conclusion !== "typing" || !r.conclude_type_id) continue;
    if (!graph.hasNode(r.subject_type_id) || !graph.hasNode(r.conclude_type_id))
      continue;
    if (r.subject_type_id === r.conclude_type_id) continue;
    graph.addEdgeWithKey(`rule:${r.id}`, r.subject_type_id, r.conclude_type_id, {
      kind: RULE_KIND,
      ruleId: r.id,
      type: EDGE_TYPE_CURVED_ARROW,
      curvature: 0.35,
      label: r.name,
      size: RULE_EDGE_SIZE,
      enabled: r.enabled,
    });
  }

  for (const { d, rg, rels } of pairs.values()) {
    if (rels.length <= BUNDLE_ABOVE) {
      for (const r of rels) {
        graph.addEdgeWithKey(`rel:${r.id}:${d}:${rg}`, d, rg, {
          kind: RELATION_KIND,
          relationIds: [r.id],
          label: r.label,
          size: RELATION_EDGE_SIZE,
        });
      }
      continue;
    }
    graph.addEdgeWithKey(`bundle:${d}:${rg}`, d, rg, {
      kind: RELATION_KIND,
      relationIds: rels.map((r) => r.id),
      label: labels.bundle(rels.length),
      size: RELATION_EDGE_SIZE + Math.min(2, Math.log2(rels.length) * 0.6),
    });
  }

  layOutParallelEdges(graph);
  return { graph, unscoped };
}

function seedFreshNodes(
  graph: Graphology,
  known: ReadonlyMap<string, Point>,
): number {
  const pending = new Set(graph.filterNodes((node) => !known.has(node)));
  const total = pending.size;
  let seeded = 0;
  const drop = (node: string, ax: number, ay: number) => {
    const angle = seeded * GOLDEN_ANGLE;
    seeded += 1;
    graph.mergeNodeAttributes(node, {
      x: ax + SEED_RADIUS * Math.cos(angle),
      y: ay + SEED_RADIUS * Math.sin(angle),
    });
    pending.delete(node);
  };
  let progressed = true;
  while (progressed && pending.size > 0) {
    progressed = false;
    for (const node of [...pending]) {
      const anchor = graph.findNeighbor(node, (nb) => !pending.has(nb));
      if (anchor === undefined) continue;
      drop(
        node,
        graph.getNodeAttribute(anchor, "x") as number,
        graph.getNodeAttribute(anchor, "y") as number,
      );
      progressed = true;
    }
  }
  for (const node of [...pending]) drop(node, 0, 0);
  return total;
}

/** 确定性初始布局 + 同步 ForceAtlas2（无 worker）。 */
export function layoutSchemaGraph(
  graph: Graphology,
  known: ReadonlyMap<string, Point>,
  pinned: ReadonlySet<string>,
): void {
  if (graph.order === 0) return;
  let placed = 0;
  graph.forEachNode((node) => {
    const pos = known.get(node);
    if (!pos) return;
    graph.mergeNodeAttributes(node, { x: pos.x, y: pos.y });
    placed += 1;
  });
  const incremental = placed * 2 >= graph.order;
  if (!incremental) {
    circular.assign(graph, { scale: 300 });
  } else if (seedFreshNodes(graph, known) === 0) {
    return;
  }
  if (graph.size === 0) return;
  const settings = {
    ...forceAtlas2.inferSettings(graph),
    gravity: 0.35,
    scalingRatio: 22,
    outboundAttractionDistribution: true,
  };
  const fixed = incremental
    ? [...pinned].filter((id) => graph.hasNode(id))
    : [];
  for (const id of fixed) graph.setNodeAttribute(id, "fixed", true);
  forceAtlas2.assign(graph, {
    iterations: incremental ? 150 : 600,
    settings,
  });
  for (const id of fixed) graph.removeNodeAttribute(id, "fixed");
}

export const EDGE_KINDS = {
  SUBCLASS: SUBCLASS_KIND,
  RELATION: RELATION_KIND,
  DISJOINT: DISJOINT_KIND,
  RULE: RULE_KIND,
} as const;

export const EDGE_TYPES = {
  ARROW: EDGE_TYPE_ARROW,
  CURVED_ARROW: EDGE_TYPE_CURVED_ARROW,
  LINE: EDGE_TYPE_LINE,
  CURVED_LINE: EDGE_TYPE_CURVED_LINE,
} as const;

export const MIN_EDGE_THICKNESS = 2;
