"use client";

import React, { useMemo, useState } from "react";
import { Clock, Flame } from "lucide-react";
import type { FTLocationStats } from "@/types/intra";

interface LogtimeHeatmapProps {
  stats: FTLocationStats;
  accentColor?: string;
}

function parseDurationToSeconds(raw: string): number {
  if (!raw) return 0;
  const parts = raw.split(":");
  if (parts.length < 2) return 0;
  const hours = Number(parts[0]) || 0;
  const mins = Number(parts[1]) || 0;
  const secs = Number(parts[2]) || 0;
  return hours * 3600 + mins * 60 + secs;
}

function formatHours(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export function LogtimeHeatmap({
  stats,
  accentColor = "#00babc",
}: LogtimeHeatmapProps) {
  const [hovered, setHovered] = useState<{
    date: string;
    seconds: number;
  } | null>(null);

  const { weeks, totalYearSeconds, total30dSeconds, activeDays, monthLabels } =
    useMemo(() => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Show last 32 weeks (224 days) cleanly fitting the card without horizontal squishing
      const totalWeeks = 32;
      const endSundayOffset = 6 - today.getDay();
      const endDate = new Date(today);
      endDate.setDate(today.getDate() + endSundayOffset);

      const startDate = new Date(endDate);
      startDate.setDate(endDate.getDate() - (totalWeeks * 7 - 1));

      const weekCols: { date: string; seconds: number; future: boolean }[][] =
        [];
      const labels: { weekIndex: number; label: string }[] = [];
      let lastMonth = -1;

      const cursor = new Date(startDate);
      for (let w = 0; w < totalWeeks; w++) {
        const col: { date: string; seconds: number; future: boolean }[] = [];
        for (let d = 0; d < 7; d++) {
          const iso = cursor.toISOString().slice(0, 10);
          if (d === 0 && cursor.getMonth() !== lastMonth) {
            lastMonth = cursor.getMonth();
            labels.push({
              weekIndex: w,
              label: cursor.toLocaleDateString("en-US", { month: "short" }),
            });
          }
          const isFuture = cursor > today;
          const seconds =
            !isFuture && stats[iso] ? parseDurationToSeconds(stats[iso]) : 0;
          col.push({ date: iso, seconds, future: isFuture });
          cursor.setDate(cursor.getDate() + 1);
        }
        weekCols.push(col);
      }

      let yearSum = 0;
      let monthSum = 0;
      let active = 0;
      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(today.getDate() - 30);

      for (const [dateStr, rawDur] of Object.entries(stats)) {
        const sec = parseDurationToSeconds(rawDur);
        if (sec > 0) {
          yearSum += sec;
          active++;
          const dt = new Date(`${dateStr}T00:00:00`);
          if (dt >= thirtyDaysAgo) {
            monthSum += sec;
          }
        }
      }

      return {
        weeks: weekCols,
        totalYearSeconds: yearSum,
        total30dSeconds: monthSum,
        activeDays: active,
        monthLabels: labels,
      };
    }, [stats]);

  const getCellStyle = (seconds: number, future: boolean) => {
    if (future) return { opacity: 0.2 };
    if (seconds <= 0) return {};
    const hours = seconds / 3600;
    const opacity =
      hours < 2 ? 0.28 : hours < 5 ? 0.52 : hours < 8 ? 0.78 : 1;
    return { backgroundColor: accentColor, opacity };
  };

  return (
    <div className="intra-card p-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" style={{ color: accentColor }} />
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Logtime
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <div className="px-2.5 py-1 rounded bg-black/5 dark:bg-white/5">
            <span className="text-slate-500 dark:text-slate-400">30d: </span>
            <span className="font-bold">{formatHours(total30dSeconds)}</span>
          </div>
          <div className="px-2.5 py-1 rounded bg-black/5 dark:bg-white/5">
            <span className="text-slate-500 dark:text-slate-400">12m: </span>
            <span className="font-bold">{formatHours(totalYearSeconds)}</span>
          </div>
          <div className="px-2.5 py-1 rounded bg-black/5 dark:bg-white/5 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-bold">{activeDays}d</span>
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-block min-w-full">
          <div className="relative h-4 mb-1 text-[10px] font-mono text-slate-400">
            {monthLabels.map((m) => (
              <span
                key={`${m.weekIndex}-${m.label}`}
                style={{ left: `${(m.weekIndex / weeks.length) * 100}%` }}
                className="absolute"
              >
                {m.label}
              </span>
            ))}
          </div>

          <div
            className="grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${weeks.length}, minmax(10px, 1fr))`,
            }}
          >
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-rows-7 gap-1">
                {week.map((day) => (
                  <button
                    key={day.date}
                    type="button"
                    onMouseEnter={() =>
                      setHovered({ date: day.date, seconds: day.seconds })
                    }
                    onFocus={() =>
                      setHovered({ date: day.date, seconds: day.seconds })
                    }
                    className="aspect-square w-full min-w-[10px] rounded-[2px] bg-slate-200 dark:bg-slate-800 transition-transform hover:scale-125 focus:outline-none"
                    style={getCellStyle(day.seconds, day.future)}
                    title={`${day.date}: ${formatHours(day.seconds)}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
        <span>
          {hovered
            ? `${hovered.date} — ${formatHours(hovered.seconds)}`
            : "Hover a cell to inspect daily cluster hours"}
        </span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          {[0, 0.28, 0.52, 0.78, 1].map((op, i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-[2px] bg-slate-200 dark:bg-slate-800 inline-block"
              style={op > 0 ? { backgroundColor: accentColor, opacity: op } : {}}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
