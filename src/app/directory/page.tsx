"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Search,
  Users,
} from "lucide-react";
import type { FTCampus, FTUserSearchHit } from "@/types/intra";

export default function WorldwideDirectoryPage() {
  const [campuses, setCampuses] = useState<FTCampus[]>([]);
  const [campusFilter, setCampusFilter] = useState("");
  const [selectedCampus, setSelectedCampus] = useState<FTCampus | null>(null);
  const [students, setStudents] = useState<FTUserSearchHit[]>([]);
  const [page, setPage] = useState(1);
  const [loadingCampuses, setLoadingCampuses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoadingCampuses(true);
      setError(null);
      try {
        const res = await fetch("/api/campuses");
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load campuses");
        }
        const list = (data.campuses ?? []) as FTCampus[];
        setCampuses(list);
        if (list.length > 0) {
          const preferred =
            list.find((c) => c.name.toLowerCase().includes("rabat")) ??
            list.find((c) => c.name.toLowerCase().includes("paris")) ??
            list[0];
          setSelectedCampus(preferred);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load 42 campuses."
        );
      } finally {
        setLoadingCampuses(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedCampus) return;
    (async () => {
      setLoadingStudents(true);
      try {
        const res = await fetch(
          `/api/campuses?campusId=${selectedCampus.id}&page=${page}`
        );
        const data = await res.json();
        if (res.ok) {
          setStudents(data.users ?? []);
        }
      } finally {
        setLoadingStudents(false);
      }
    })();
  }, [selectedCampus, page]);

  const filteredCampuses = useMemo(() => {
    const q = campusFilter.trim().toLowerCase();
    if (!q) return campuses;
    return campuses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [campuses, campusFilter]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-[#00babc]" />
            <span>Worldwide 42 Campuses Directory</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Browse all 42 network campuses around the world and inspect student
            profiles.
          </p>
        </div>
        <div className="text-xs font-mono px-3 py-1.5 rounded intra-card">
          {campuses.length} Active Campuses
        </div>
      </div>

      {error && (
        <div className="intra-card p-5 border-amber-500/40 bg-amber-500/10 flex items-start gap-3 text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
          <div>
            <div className="font-semibold">Cannot load directory</div>
            <div className="text-xs opacity-80 mt-0.5">{error}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Campus Selector List */}
        <div className="lg:col-span-4 intra-card p-4 flex flex-col max-h-[75vh]">
          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={campusFilter}
              onChange={(e) => setCampusFilter(e.target.value)}
              placeholder="Filter campus, city, or country..."
              className="w-full h-9 pl-8 pr-3 text-xs rounded border outline-none focus:border-[#00babc]"
              style={{
                backgroundColor: "var(--intra-surface-muted)",
                borderColor: "var(--intra-border)",
              }}
            />
          </div>

          {loadingCampuses ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Loading 42 campuses worldwide...
            </div>
          ) : (
            <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 pr-1">
              {filteredCampuses.map((campus) => {
                const isSelected = selectedCampus?.id === campus.id;
                return (
                  <button
                    key={campus.id}
                    type="button"
                    onClick={() => {
                      setSelectedCampus(campus);
                      setPage(1);
                    }}
                    className={`w-full py-2.5 px-3 text-left rounded transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-[#00babc]/15 text-[#00babc]"
                        : "hover:bg-black/5 dark:hover:bg-white/5"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {campus.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {campus.city}, {campus.country}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      {campus.users_count?.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Campus Users Grid */}
        <div className="lg:col-span-8 intra-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-[#00babc]" />
                <div>
                  <h2 className="text-base font-bold">
                    {selectedCampus
                      ? `${selectedCampus.name} (${selectedCampus.country})`
                      : "Select a Campus"}
                  </h2>
                  {selectedCampus && (
                    <p className="text-xs text-slate-400 font-mono">
                      Timezone: {selectedCampus.time_zone} ·{" "}
                      {selectedCampus.users_count?.toLocaleString()} total users
                    </p>
                  )}
                </div>
              </div>

              {selectedCampus && (
                <div className="flex items-center gap-2 text-xs font-mono">
                  <button
                    type="button"
                    disabled={page <= 1 || loadingStudents}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded border hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                    style={{ borderColor: "var(--intra-border)" }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span>Page {page}</span>
                  <button
                    type="button"
                    disabled={students.length < 24 || loadingStudents}
                    onClick={() => setPage((p) => p + 1)}
                    className="p-1.5 rounded border hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                    style={{ borderColor: "var(--intra-border)" }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {loadingStudents ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-16 rounded-md bg-slate-200 dark:bg-slate-800/70 animate-pulse"
                  />
                ))}
              </div>
            ) : students.length === 0 ? (
              <div className="py-14 text-center text-sm text-slate-400 flex flex-col items-center gap-2">
                <Users className="w-8 h-8 opacity-40" />
                <span>No users returned for this page.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {students.map((u) => (
                  <Link
                    key={u.id}
                    href={`/users/${encodeURIComponent(u.login)}`}
                    className="p-3 rounded-md border flex items-center gap-3 hover:border-[#00babc] transition-colors"
                    style={{
                      backgroundColor: "var(--intra-surface-muted)",
                      borderColor: "var(--intra-border)",
                    }}
                  >
                    <img
                      src={
                        u.image?.versions?.small ||
                        u.image?.link ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          u.login
                        )}&background=00babc&color=fff`
                      }
                      alt={u.login}
                      className="w-10 h-10 rounded-full object-cover shrink-0 bg-slate-700"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-xs font-bold text-[#00babc] truncate">
                        {u.login}
                      </div>
                      <div className="text-xs font-medium truncate">
                        {u.usual_full_name || u.displayname}
                      </div>
                      <div className="text-[10px] font-mono mt-0.5">
                        {u.location ? (
                          <span className="text-emerald-500 font-semibold">
                            ● {u.location}
                          </span>
                        ) : (
                          <span className="text-slate-400">offline</span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
