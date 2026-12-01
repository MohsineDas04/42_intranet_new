"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  FolderGit2,
  Search,
  XCircle,
} from "lucide-react";
import type { FTProjectUser } from "@/types/intra";

interface ProjectsPanelProps {
  projectsUsers: FTProjectUser[];
  selectedCursusId: number | null;
  accentColor?: string;
}

type FilterMode = "all" | "validated" | "in_progress" | "failed";

export function ProjectsPanel({
  projectsUsers,
  selectedCursusId,
  accentColor = "#00babc",
}: ProjectsPanelProps) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [query, setQuery] = useState("");
  const [allCursuses, setAllCursuses] = useState(false);

  const scopedProjects = useMemo(() => {
    return projectsUsers.filter((pu) => {
      if (pu.status === "parent") return false;
      if (!allCursuses && selectedCursusId) {
        return pu.cursus_ids?.includes(selectedCursusId);
      }
      return true;
    });
  }, [projectsUsers, selectedCursusId, allCursuses]);

  const counts = useMemo(() => {
    let validated = 0;
    let inProgress = 0;
    let failed = 0;
    for (const p of scopedProjects) {
      if (p["validated?"] === true) validated++;
      else if (p.status !== "finished") inProgress++;
      else failed++;
    }
    return {
      all: scopedProjects.length,
      validated,
      inProgress,
      failed,
    };
  }, [scopedProjects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedProjects
      .filter((p) => {
        if (filter === "validated" && p["validated?"] !== true) return false;
        if (filter === "in_progress" && p.status === "finished") return false;
        if (
          filter === "failed" &&
          !(p.status === "finished" && p["validated?"] !== true)
        ) {
          return false;
        }
        if (q) {
          return (
            p.project.name.toLowerCase().includes(q) ||
            p.project.slug.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
  }, [scopedProjects, filter, query]);

  return (
    <div className="intra-card p-5 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <FolderGit2 className="w-4 h-4" style={{ color: accentColor }} />
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Projects
          </h2>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-black/5 dark:bg-white/10">
            {scopedProjects.length}
          </span>
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
          <input
            type="checkbox"
            checked={allCursuses}
            onChange={(e) => setAllCursuses(e.target.checked)}
            className="accent-[#00babc]"
          />
          <span>All cursuses</span>
        </label>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap gap-1">
          {(
            [
              ["all", `All (${counts.all})`],
              ["in_progress", `Active (${counts.inProgress})`],
              ["validated", `Passed (${counts.validated})`],
              ["failed", `Failed (${counts.failed})`],
            ] as [FilterMode, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                filter === key
                  ? "text-white"
                  : "bg-black/5 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-black/10 dark:hover:bg-white/10"
              }`}
              style={filter === key ? { backgroundColor: accentColor } : {}}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[160px] max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter projects..."
            className="w-full h-8 pl-8 pr-3 text-xs rounded border outline-none focus:border-[#00babc]"
            style={{
              backgroundColor: "var(--intra-surface-muted)",
              borderColor: "var(--intra-border)",
            }}
          />
        </div>
      </div>

      {/* Project Rows */}
      {filtered.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-400">
          No projects match the selected filter.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[380px] overflow-y-auto pr-1">
          {filtered.map((pu) => {
            const isValidated = pu["validated?"] === true;
            const isFinished = pu.status === "finished";
            const statusLabel = isFinished
              ? isValidated
                ? "Validated"
                : "Failed"
              : pu.status.replace(/_/g, " ");

            return (
              <div
                key={pu.id}
                className="py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  {isFinished ? (
                    isValidated ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    )
                  ) : (
                    <Clock3 className="w-4 h-4 text-amber-500 shrink-0" />
                  )}

                  <div className="min-w-0">
                    <div className="font-medium truncate flex items-center gap-2">
                      <span className="truncate">{pu.project.name}</span>
                      {pu.occurrence > 0 && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-slate-400">
                          retry #{pu.occurrence}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {pu.marked_at
                        ? new Date(pu.marked_at).toLocaleDateString()
                        : new Date(pu.updated_at).toLocaleDateString()}{" "}
                      · {statusLabel}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 font-mono font-bold text-sm">
                  {pu.final_mark !== null ? (
                    <span
                      className={
                        isValidated
                          ? "text-emerald-500"
                          : isFinished
                            ? "text-rose-500"
                            : "text-amber-500"
                      }
                    >
                      {pu.final_mark}
                    </span>
                  ) : (
                    <span className="text-xs font-normal text-amber-500 capitalize">
                      {pu.status.replace(/_/g, " ")}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
