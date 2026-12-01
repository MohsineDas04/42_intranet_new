"use client";

import React, { useState } from "react";
import { Award } from "lucide-react";
import type { FTAchievement } from "@/types/intra";

interface AchievementsPanelProps {
  achievements: FTAchievement[];
  accentColor?: string;
}

function resolveAchievementImage(img: string | null): string | null {
  if (!img) return null;
  if (img.startsWith("http://") || img.startsWith("https://")) return img;
  return `https://cdn.intra.42.fr${img.startsWith("/") ? "" : "/"}${img}`;
}

function tierBadgeClass(tier: string): string {
  switch (tier) {
    case "hard":
    case "challenge":
      return "bg-rose-500/15 text-rose-500 border-rose-500/30";
    case "medium":
      return "bg-amber-500/15 text-amber-500 border-amber-500/30";
    case "easy":
      return "bg-emerald-500/15 text-emerald-500 border-emerald-500/30";
    default:
      return "bg-slate-500/15 text-slate-400 border-slate-500/30";
  }
}

function AchievementIcon({ src, name }: { src: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <Award className="w-6 h-6 text-[#00babc]" />;
  }
  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="w-8 h-8 object-contain"
    />
  );
}

export function AchievementsPanel({
  achievements,
  accentColor = "#00babc",
}: AchievementsPanelProps) {
  const visible = achievements.filter((a) => a.visible !== false);

  return (
    <div className="intra-card p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4" style={{ color: accentColor }} />
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Achievements
          </h2>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-black/5 dark:bg-white/10">
          {visible.length}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-400">
          No achievements unlocked yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
          {visible.map((ach) => {
            const imgUrl = resolveAchievementImage(ach.image);
            return (
              <div
                key={ach.id}
                className="p-3 rounded-md border flex items-start gap-3 transition-colors hover:border-[#00babc]/50"
                style={{
                  backgroundColor: "var(--intra-surface-muted)",
                  borderColor: "var(--intra-border)",
                }}
              >
                <div className="w-11 h-11 rounded-md bg-black/5 dark:bg-white/5 flex items-center justify-center shrink-0">
                  <AchievementIcon src={imgUrl} name={ach.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-semibold text-xs truncate">
                      {ach.name}
                    </span>
                    {ach.tier && ach.tier !== "none" && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded border uppercase shrink-0 ${tierBadgeClass(
                          ach.tier
                        )}`}
                      >
                        {ach.tier}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {ach.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
