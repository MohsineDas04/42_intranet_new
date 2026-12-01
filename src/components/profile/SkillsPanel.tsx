"use client";

import React from "react";
import { BarChart3 } from "lucide-react";
import type { FTSkill } from "@/types/intra";

interface SkillsPanelProps {
  skills: FTSkill[];
  cursusName?: string;
  accentColor?: string;
}

export function SkillsPanel({
  skills,
  cursusName,
  accentColor = "#00babc",
}: SkillsPanelProps) {
  const sorted = [...skills].sort((a, b) => b.level - a.level);
  const maxLevel = Math.max(20, ...sorted.map((s) => s.level));

  // Build SVG radar polygon if >= 3 skills
  const radarSkills = sorted.slice(0, 8);
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 84;

  const getPoint = (index: number, total: number, valueRatio: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius * valueRatio,
      y: cy + Math.sin(angle) * radius * valueRatio,
    };
  };

  const polygonPoints =
    radarSkills.length >= 3
      ? radarSkills
          .map((s, idx) => {
            const pt = getPoint(
              idx,
              radarSkills.length,
              Math.min(1, s.level / maxLevel)
            );
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          })
          .join(" ")
      : "";

  return (
    <div className="intra-card p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4" style={{ color: accentColor }} />
          <h2 className="text-sm font-bold uppercase tracking-wider">Skills</h2>
        </div>
        {cursusName && (
          <span className="text-xs font-mono text-slate-400">{cursusName}</span>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-400">
          No skill points recorded in this cursus yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Radar Chart */}
          {radarSkills.length >= 3 && (
            <div className="md:col-span-5 flex justify-center">
              <svg
                viewBox={`0 0 ${size} ${size}`}
                className="w-56 h-56 overflow-visible"
              >
                {[0.25, 0.5, 0.75, 1].map((ring) => {
                  const pts = radarSkills
                    .map((_, i) => {
                      const p = getPoint(i, radarSkills.length, ring);
                      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                    })
                    .join(" ");
                  return (
                    <polygon
                      key={ring}
                      points={pts}
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-700"
                      strokeWidth="1"
                    />
                  );
                })}

                {radarSkills.map((skill, i) => {
                  const outer = getPoint(i, radarSkills.length, 1);
                  const labelPt = getPoint(i, radarSkills.length, 1.19);
                  const shortName =
                    skill.name.length > 14
                      ? `${skill.name.slice(0, 12)}…`
                      : skill.name;
                  return (
                    <g key={skill.id}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={outer.x}
                        y2={outer.y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeWidth="1"
                      />
                      <text
                        x={labelPt.x}
                        y={labelPt.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[9px] font-medium"
                      >
                        {shortName}
                      </text>
                    </g>
                  );
                })}

                <polygon
                  points={polygonPoints}
                  fill={accentColor}
                  fillOpacity={0.25}
                  stroke={accentColor}
                  strokeWidth="2"
                />
              </svg>
            </div>
          )}

          {/* Skill Bars */}
          <div
            className={`${
              radarSkills.length >= 3 ? "md:col-span-7" : "md:col-span-12"
            } space-y-2.5 max-h-72 overflow-y-auto pr-1`}
          >
            {sorted.map((skill) => {
              const pct = Math.min(100, Math.round((skill.level / maxLevel) * 100));
              return (
                <div key={skill.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium truncate pr-2">
                      {skill.name}
                    </span>
                    <span className="font-mono font-semibold shrink-0">
                      {skill.level.toFixed(2)}{" "}
                      <span className="text-slate-400">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: accentColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
