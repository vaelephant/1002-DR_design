"use client";

/**
 * 本体模式图 —— 显示组件。
 * 输入 classes / relations（可选 rules），内部布局 + Sigma 渲染。
 * 不含业务取景；大数据请由调用方先筛再传入。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type Graphology from "graphology";
import Sigma from "sigma";
import { EdgeArrowProgram, EdgeLineProgram } from "sigma/rendering";
import EdgeCurveProgram, { EdgeCurvedArrowProgram } from "@sigma/edge-curve";
import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import {
  buildSchemaGraph,
  EDGE_KINDS,
  EDGE_TYPES,
  layoutSchemaGraph,
  MIN_EDGE_THICKNESS,
  type Point,
} from "./buildGraph";
import {
  attachDrag,
  deferToHoverLayer,
  drawLast,
  focusNode,
  hoveredNode,
  mutedNode,
  neighborNode,
  nodeInView,
  ownColorOf,
  selectedNode,
  sigmaOptions,
  syncGraph,
  withTopLayer,
} from "./graphCanvas";
import {
  CANVAS_TEXT,
  CANVAS_TEXT_2,
  drawWorldGrid,
  EDGE_DISJOINT,
  EDGE_DISJOINT_FOCUS,
  EDGE_RELATION,
  EDGE_RELATION_FOCUS,
  EDGE_RULE,
  EDGE_RULE_FOCUS,
  EDGE_SCHEMA_DIM,
  EDGE_SUBCLASS,
  EDGE_SUBCLASS_FOCUS,
  INK,
  LEGEND_DISJOINT,
  LEGEND_RELATION,
  LEGEND_RULE,
  LEGEND_SUBCLASS,
  mix,
  refreshPalette,
  RING_SELECT_MIX,
} from "./graphVisuals";
import { labels } from "./labels";
import { onThemeChange } from "./theme";
import type {
  OntologyClass,
  OntologyRelation,
  OntologyTypingRule,
  SchemaSelection,
} from "./types";
import "./ontology-schema-graph.css";

export type { SchemaSelection };

export interface OntologySchemaGraphProps {
  classes: OntologyClass[];
  relations: OntologyRelation[];
  rules?: OntologyTypingRule[];
  selected?: SchemaSelection;
  onSelect?: (sel: SchemaSelection) => void;
  loading?: boolean;
  onEmptyAction?: () => void;
  className?: string;
}

export function OntologySchemaGraph({
  classes,
  relations,
  rules = [],
  selected = null,
  onSelect,
  loading = false,
  onEmptyAction,
  className,
}: OntologySchemaGraphProps) {
  const relationById = useMemo(
    () => new Map(relations.map((r) => [r.id, r])),
    [relations],
  );
  const objectRelations = useMemo(
    () => relations.filter((r) => r.kind === "relation"),
    [relations],
  );

  const [themeTick, setThemeTick] = useState(0);
  const [unscopedOpen, setUnscopedOpen] = useState(false);

  const schema = useMemo(
    () => buildSchemaGraph(classes, objectRelations, rules),
    // themeTick：主题切换后壳色要重烤
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [classes, objectRelations, rules, themeTick],
  );

  const selectedRef = useRef<SchemaSelection>(null);
  const hoverRef = useRef<string | null>(null);
  const hoverEdgeRef = useRef<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLCanvasElement>(null);
  const sigmaRef = useRef<Sigma | null>(null);
  const graphRef = useRef<Graphology | null>(null);
  const draggedPositionsRef = useRef<Map<string, Point>>(new Map());
  const positionsRef = useRef<Map<string, Point>>(new Map());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const relationByIdRef = useRef(relationById);
  relationByIdRef.current = relationById;

  const relationHasFootingRef = useRef<(id: string) => boolean>(() => true);
  relationHasFootingRef.current = (id: string) => {
    const rel = relationById.get(id);
    if (!rel) return false;
    return rel.domains.length > 0 || rel.ranges.length > 0;
  };

  useEffect(() => {
    selectedRef.current = selected;
    const sigma = sigmaRef.current;
    const g = graphRef.current;
    if (selected?.kind === "class" && g && sigma && g.hasNode(selected.id)) {
      if (!nodeInView(sigma, selected.id)) focusNode(sigma, selected.id);
    }
    sigma?.refresh();
  }, [selected]);

  useEffect(() => {
    const g = schema.graph;
    layoutSchemaGraph(
      g,
      positionsRef.current,
      new Set(draggedPositionsRef.current.keys()),
    );
    for (const [id, pos] of draggedPositionsRef.current) {
      if (!g.hasNode(id)) continue;
      g.setNodeAttribute(id, "x", pos.x);
      g.setNodeAttribute(id, "y", pos.y);
    }
    const positions = new Map<string, Point>();
    g.forEachNode((node, attrs) =>
      positions.set(node, { x: attrs.x as number, y: attrs.y as number }),
    );
    positionsRef.current = positions;

    const live = graphRef.current;
    if (live) syncGraph(live, g);
    else graphRef.current = g;

    sigmaRef.current?.refresh();
  }, [schema]);

  useEffect(() => {
    const g = graphRef.current;
    if (!containerRef.current || !g) return;
    refreshPalette();
    const sigma = new Sigma(g, containerRef.current, {
      ...sigmaOptions({
        defaultEdgeType: EDGE_TYPES.ARROW,
        edgeProgramClasses: withTopLayer({
          [EDGE_TYPES.ARROW]: EdgeArrowProgram,
          [EDGE_TYPES.LINE]: EdgeLineProgram,
          [EDGE_TYPES.CURVED_ARROW]: EdgeCurvedArrowProgram,
          [EDGE_TYPES.CURVED_LINE]: EdgeCurveProgram,
        }),
        minEdgeThickness: MIN_EDGE_THICKNESS,
        minCameraRatio: 0.05,
        maxCameraRatio: 6,
      }),
      nodeReducer: (node, attrs) => {
        const res = { ...attrs };
        const base = attrs.size as number;
        const sel = selectedRef.current;
        const hov = hoverRef.current;
        const selClass =
          sel?.kind === "class" && g.hasNode(sel.id) ? sel.id : null;
        if (selClass === node) {
          const picked = selectedNode(res, attrs, base);
          return hov === node ? deferToHoverLayer(picked) : picked;
        }
        if (hov === node) return hoveredNode(res, attrs, base);
        if (selClass) {
          if (g.areNeighbors(selClass, node)) return neighborNode(res, base);
          return mutedNode(res, base);
        }
        if (sel?.kind === "relation") {
          if (!relationHasFootingRef.current(sel.id)) return res;
          const rel = relationByIdRef.current.get(sel.id);
          if (rel) {
            const endpoints = new Set([...rel.domains, ...rel.ranges]);
            if (endpoints.has(node)) {
              res.ringColor = mix(ownColorOf(attrs), INK, RING_SELECT_MIX);
              return neighborNode(res, base);
            }
            return mutedNode(res, base);
          }
        }
        return res;
      },
      edgeReducer: (edge, attrs) => {
        const res = { ...attrs };
        const kind = attrs.kind as string;
        const relIds = attrs.relationIds as string[] | undefined;
        const base =
          kind === EDGE_KINDS.SUBCLASS
            ? EDGE_SUBCLASS
            : kind === EDGE_KINDS.DISJOINT
              ? EDGE_DISJOINT
              : kind === EDGE_KINDS.RULE
                ? EDGE_RULE
                : EDGE_RELATION;
        const focus =
          kind === EDGE_KINDS.SUBCLASS
            ? EDGE_SUBCLASS_FOCUS
            : kind === EDGE_KINDS.DISJOINT
              ? EDGE_DISJOINT_FOCUS
              : kind === EDGE_KINDS.RULE
                ? EDGE_RULE_FOCUS
                : EDGE_RELATION_FOCUS;
        res.color = base;
        if (kind === EDGE_KINDS.RULE && attrs.enabled === false) {
          res.color = EDGE_SCHEMA_DIM;
        }
        if (kind !== EDGE_KINDS.RELATION && kind !== EDGE_KINDS.RULE) {
          res.label = "";
        }

        const [s, t] = g.extremities(edge);
        const hov = hoverRef.current;
        const hoverHit = hov !== null && (hov === s || hov === t);
        const hoverEdgeHit = hoverEdgeRef.current === edge;
        const sel = selectedRef.current;
        const selHit =
          sel?.kind === "class"
            ? sel.id === s || sel.id === t
            : sel?.kind === "relation"
              ? (relIds?.includes(sel.id) ?? false)
              : sel?.kind === "rule"
                ? attrs.ruleId === sel.id
                : false;

        if (selHit || hoverHit || hoverEdgeHit) {
          res.color = focus;
          res.size = Math.max((attrs.size as number) ?? 1, 1) * 1.5;
          res.zIndex = 3;
          res.type = drawLast(String(res.type ?? EDGE_TYPES.ARROW));
          return res;
        }
        if (
          sel &&
          !(sel.kind === "relation" && !relationHasFootingRef.current(sel.id))
        ) {
          res.color = EDGE_SCHEMA_DIM;
          res.label = "";
          return res;
        }
        return res;
      },
    });

    const emit = (sel: SchemaSelection) => onSelectRef.current?.(sel);

    sigma.on("clickNode", ({ node }) => emit({ kind: "class", id: node }));
    sigma.on("clickEdge", ({ edge }) => {
      const ruleId = g.getEdgeAttribute(edge, "ruleId") as string | undefined;
      if (ruleId) {
        emit({ kind: "rule", id: ruleId });
        return;
      }
      const ids = g.getEdgeAttribute(edge, "relationIds") as
        | string[]
        | undefined;
      if (!ids?.length) return;
      if (ids.length === 1) emit({ kind: "relation", id: ids[0] });
      else emit({ kind: "class", id: g.source(edge) });
    });
    sigma.on("clickStage", () => emit(null));
    sigma.on("enterNode", ({ node }) => {
      hoverRef.current = node;
      sigma.refresh();
    });
    sigma.on("leaveNode", () => {
      hoverRef.current = null;
      sigma.refresh();
    });
    sigma.on("enterEdge", ({ edge }) => {
      hoverEdgeRef.current = edge;
      sigma.refresh();
    });
    sigma.on("leaveEdge", () => {
      hoverEdgeRef.current = null;
      sigma.refresh();
    });

    attachDrag(sigma, {
      container: () => containerRef.current,
      hovering: () => !!hoverRef.current,
      onMove: (node, pos) => {
        draggedPositionsRef.current.set(node, pos);
        positionsRef.current.set(node, pos);
      },
    });

    const updateEdgeLabels = () =>
      sigma.setSetting("renderEdgeLabels", sigma.getCamera().ratio < 1.1);
    sigma.getCamera().on("updated", updateEdgeLabels);
    updateEdgeLabels();

    const renderGrid = () => {
      if (gridRef.current) drawWorldGrid(gridRef.current, sigma);
    };
    sigma.getCamera().on("updated", renderGrid);
    sigma.on("resize", renderGrid);
    renderGrid();

    sigmaRef.current = sigma;
    const offTheme = onThemeChange(() => {
      refreshPalette();
      sigma.setSetting("labelColor", { color: CANVAS_TEXT });
      sigma.setSetting("edgeLabelColor", { color: CANVAS_TEXT_2 });
      setThemeTick((t) => t + 1);
      sigma.refresh();
      if (gridRef.current) drawWorldGrid(gridRef.current, sigma);
    });

    return () => {
      offTheme();
      sigma.kill();
      sigmaRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const empty = classes.length === 0;
  const legend: Array<[string, string]> = [
    [labels.legendInheritance, LEGEND_SUBCLASS],
    [labels.legendRelation, LEGEND_RELATION],
    [labels.legendDisjoint, LEGEND_DISJOINT],
    ...(rules.length ? [[labels.legendRule, LEGEND_RULE] as [string, string]] : []),
  ];

  return (
    <div className={["osg", className].filter(Boolean).join(" ")}>
      <div className="osg-chrome">
        {legend.map(([label, color]) => (
          <span key={label} className="u-pill is-static">
            <span
              className="u-pill-swatch"
              style={{ background: color }}
            />
            {label}
          </span>
        ))}

        {schema.unscoped.length > 0 && (
          <div style={{ position: "relative" }}>
            <button
              type="button"
              className={`u-pill${unscopedOpen ? " is-on" : ""}`}
              onClick={() => setUnscopedOpen((v) => !v)}
            >
              {labels.unscoped(schema.unscoped.length)}
            </button>
            {unscopedOpen && (
              <div className="osg-pop">
                <div className="osg-pop-head">
                  {labels.unscoped(schema.unscoped.length)}
                </div>
                <p className="osg-pop-hint">{labels.unscopedHint}</p>
                <div className="osg-pop-list">
                  {schema.unscoped.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className="osg-pop-item"
                      onClick={() => {
                        onSelect?.({ kind: "relation", id: r.id });
                        setUnscopedOpen(false);
                      }}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="osg-canvas">
        <canvas ref={gridRef} />
        <div ref={containerRef} className="osg-sigma" />
      </div>

      <div className="osg-tools">
        <div className="u-tower">
          <button
            type="button"
            className="u-tool"
            title={labels.zoomIn}
            aria-label={labels.zoomIn}
            onClick={() =>
              sigmaRef.current?.getCamera().animatedZoom({ duration: 220 })
            }
          >
            <ZoomIn size={15} />
            <span className="u-tower-label">{labels.zoomIn}</span>
          </button>
          <button
            type="button"
            className="u-tool"
            title={labels.zoomOut}
            aria-label={labels.zoomOut}
            onClick={() =>
              sigmaRef.current?.getCamera().animatedUnzoom({ duration: 220 })
            }
          >
            <ZoomOut size={15} />
            <span className="u-tower-label">{labels.zoomOut}</span>
          </button>
          <div className="u-tool-divider" />
          <button
            type="button"
            className="u-tool"
            title={labels.fitView}
            aria-label={labels.fitView}
            onClick={() =>
              sigmaRef.current?.getCamera().animatedReset({ duration: 300 })
            }
          >
            <Maximize2 size={15} />
            <span className="u-tower-label">{labels.fitView}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="osg-overlay">
          <div className="osg-spinner" aria-label={labels.loading} />
        </div>
      ) : empty ? (
        <div className="osg-overlay">
          <div className="osg-overlay-card">
            {labels.empty}
            {onEmptyAction && (
              <div>
                <button type="button" onClick={onEmptyAction}>
                  {labels.emptyAction}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
