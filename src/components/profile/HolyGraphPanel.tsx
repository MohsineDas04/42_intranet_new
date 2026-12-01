"use client";

import React, { useState } from "react";
import { Network } from "lucide-react";
import {
  HOLY_GRAPH_NODES,
  resolveHolyGraphNode,
  type HolyGraphNode,
} from "@/lib/holy-graph";
import type { FTProjectUser } from "@/types/intra";

interface HolyGraphPanelProps {
  projectsUsers: FTProjectUser[];
  accentColor?: string;
}

export function HolyGraphPanel({
  projectsUsers,
  accentColor = "#00babc",
}: HolyGraphPanelProps) {
  const [selectedNode, setSelectedNode] = useState<HolyGraphNode | null>(null);

  const nodeStates = new Map(
    HOLY_GRAPH_NODES.map((n) => [n.slug, resolveHolyGraphNode(n, projectsUsers)])
  );

  const validatedCount = Array.from(nodeStates.values()).filter(
    (s) => s.kind === "validated"
  ).length;

  return (
    <div className="intra-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4" style={{ color: accentColor }} />
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Holy Graph (42 Common Core)
          </h2>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="text-slate-400">
            {validatedCount}/{HOLY_GRAPH_NODES.length} milestones
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Passed
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            Active
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            Failed
          </span>
        </div>
      </div>

      <div className="relative rounded-md bg-[#12151f] border border-slate-800 overflow-hidden p-3">
        <svg viewBox="0 0 100 100" className="w-full h-[360px] sm:h-[420px]">
          {/* Concentric Holy Graph Orbit Rings */}
          {[14, 24, 34, 43].map((r, i) => (
            <circle
              key={i}
              cx={50}
              cy={50}
              r={r}
              fill="none"
              stroke="rgba(148,163,184,0.12)"
              strokeDasharray="1.2 1.2"
              strokeWidth="0.35"
            />
          ))}

          {/* Dependency Edges */}
          {HOLY_GRAPH_NODES.map((node) =>
            node.parents.map((parentSlug) => {
              const parent = HOLY_GRAPH_NODES.find((p) => p.slug === parentSlug);
              if (!parent) return null;
              const nodeSt = nodeStates.get(node.slug);
              const parentSt = nodeStates.get(parent.slug);
              const lit =
                parentSt?.kind === "validated" &&
                (nodeSt?.kind === "validated" || nodeSt?.kind === "in_progress");
              return (
                <line
                  key={`${parent.slug}->${node.slug}`}
                  x1={parent.x}
                  y1={parent.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={lit ? accentColor : "rgba(148,163,184,0.22)"}
                  strokeWidth={lit ? "0.55" : "0.35"}
                />
              );
            })
          )}

          {/* Nodes */}
          {HOLY_GRAPH_NODES.map((node) => {
            const st = nodeStates.get(node.slug)!;
            const fill =
              st.kind === "validated"
                ? "#10b981"
                : st.kind === "in_progress"
                  ? "#f59e0b"
                  : st.kind === "failed"
                    ? "#f43f5e"
                    : "#334155";
            const isSelected = selectedNode?.slug === node.slug;

            return (
              <g
                key={node.slug}
                onClick={() => setSelectedNode(node)}
                className="cursor-pointer"
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isSelected ? 4.3 : 3.4}
                  fill={fill}
                  stroke={isSelected ? "#ffffff" : "#0f172a"}
                  strokeWidth={isSelected ? "0.7" : "0.45"}
                />
                <text
                  x={node.x}
                  y={node.y + 6.2}
                  textAnchor="middle"
                  className="fill-slate-200 text-[2.6px] font-mono font-medium select-none"
                >
                  {node.name}
                </text>
                {st.kind === "validated" && st.mark !== null && (
                  <text
                    x={node.x}
                    y={node.y + 0.9}
                    textAnchor="middle"
                    className="fill-white text-[2px] font-mono font-bold select-none"
                  >
                    {st.mark}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {selectedNode && (
          <div className="mt-2 px-3 py-2 rounded bg-black/50 border border-white/10 text-xs text-slate-200 flex items-center justify-between">
            <div>
              <span className="font-bold text-white">{selectedNode.name}</span>{" "}
              <span className="text-slate-400 font-mono">
                (Circle {selectedNode.circle})
              </span>
            </div>
            <div className="font-mono">
              {(() => {
                const st = nodeStates.get(selectedNode.slug)!;
                if (st.kind === "validated") {
                  return (
                    <span className="text-emerald-400 font-bold">
                      {st.projectName}: {st.mark ?? "Passed"}
                    </span>
                  );
                }
                if (st.kind === "in_progress") {
                  return (
                    <span className="text-amber-400 font-bold">
                      {st.projectName}: {st.status.replace(/_/g, " ")}
                    </span>
                  );
                }
                if (st.kind === "failed") {
                  return (
                    <span className="text-rose-400 font-bold">
                      {st.projectName}: {st.mark ?? 0}
                    </span>
                  );
                }
                return <span className="text-slate-400">Not attempted</span>;
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
