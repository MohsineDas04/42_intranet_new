"use client";

import React from "react";
import { Building2, Monitor, Shield, Users } from "lucide-react";
import type {
  FTCoalition,
  FTCoalitionUser,
  FTLocation,
  FTUser,
} from "@/types/intra";

interface LocationsAndMetaPanelProps {
  user: FTUser;
  coalitions: FTCoalition[];
  coalitionUsers: FTCoalitionUser[];
  recentLocations: FTLocation[];
  accentColor?: string;
}

function formatSessionDuration(begin: string, end: string | null): string {
  const startMs = new Date(begin).getTime();
  const endMs = end ? new Date(end).getTime() : Date.now();
  const mins = Math.max(0, Math.floor((endMs - startMs) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export function LocationsAndMetaPanel({
  user,
  coalitions,
  coalitionUsers,
  recentLocations,
  accentColor = "#00babc",
}: LocationsAndMetaPanelProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Recent Cluster Sessions */}
      <div className="lg:col-span-7 intra-card p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4" style={{ color: accentColor }} />
            <h2 className="text-sm font-bold uppercase tracking-wider">
              Recent Cluster Locations
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Last {recentLocations.length} sessions
          </span>
        </div>

        {recentLocations.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">
            No recent cluster sessions found.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] uppercase text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="pb-2 font-semibold">Host</th>
                  <th className="pb-2 font-semibold">Check-in</th>
                  <th className="pb-2 font-semibold">Check-out</th>
                  <th className="pb-2 font-semibold text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono">
                {recentLocations.map((loc) => (
                  <tr key={loc.id}>
                    <td className="py-2 font-semibold">
                      <span
                        className={
                          loc.end_at === null
                            ? "text-emerald-500"
                            : "text-slate-700 dark:text-slate-200"
                        }
                      >
                        {loc.host}
                      </span>
                    </td>
                    <td className="py-2 text-slate-500 dark:text-slate-400">
                      {new Date(loc.begin_at).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-2 text-slate-500 dark:text-slate-400">
                      {loc.end_at ? (
                        new Date(loc.end_at).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      ) : (
                        <span className="text-emerald-500 font-semibold">
                          Active now
                        </span>
                      )}
                    </td>
                    <td className="py-2 text-right font-semibold">
                      {formatSessionDuration(loc.begin_at, loc.end_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Coalitions, Campuses & Groups */}
      <div className="lg:col-span-5 intra-card p-5 space-y-5">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4" style={{ color: accentColor }} />
            <h2 className="text-sm font-bold uppercase tracking-wider">
              Coalitions
            </h2>
          </div>

          {coalitions.length === 0 ? (
            <p className="text-xs text-slate-400">No coalition membership.</p>
          ) : (
            <div className="space-y-2">
              {coalitions.map((coal) => {
                const cu = coalitionUsers.find(
                  (c) => c.coalition_id === coal.id
                );
                const color = coal.color || accentColor;
                return (
                  <div
                    key={coal.id}
                    className="p-3 rounded-md border flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: "var(--intra-surface-muted)",
                      borderColor: `${color}55`,
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {coal.image_url ? (
                        <img
                          src={coal.image_url}
                          alt={coal.name}
                          className="w-6 h-6 object-contain rounded bg-slate-900 p-1"
                        />
                      ) : (
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {coal.name}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {cu?.rank ? `Rank #${cu.rank} · ` : ""}
                          {(cu?.score ?? coal.score).toLocaleString()} pts
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2.5">
            <Building2 className="w-4 h-4" style={{ color: accentColor }} />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Campuses
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {user.campus?.map((c) => {
              const isPrimary = user.campus_users?.some(
                (cu) => cu.campus_id === c.id && cu.is_primary
              );
              return (
                <span
                  key={c.id}
                  className={`text-xs px-2.5 py-1 rounded border ${
                    isPrimary
                      ? "font-semibold border-[#00babc]/50 bg-[#00babc]/10 text-[#00babc]"
                      : "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300"
                  }`}
                >
                  {c.name} ({c.country})
                </span>
              );
            })}
          </div>
        </div>

        {user.groups && user.groups.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <Users className="w-4 h-4" style={{ color: accentColor }} />
              <h3 className="text-xs font-bold uppercase tracking-wider">
                Groups & Roles
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {user.groups.map((g) => (
                <span
                  key={g.id}
                  className="text-xs px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono"
                >
                  {g.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
