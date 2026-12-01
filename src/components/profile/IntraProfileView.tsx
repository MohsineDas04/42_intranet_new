"use client";

import React, { useMemo, useState } from "react";
import { Clock3, LayoutGrid, Network } from "lucide-react";
import type { UserProfileBundle } from "@/types/intra";
import { ProfileHeroBanner } from "./ProfileHeroBanner";
import { LogtimeHeatmap } from "./LogtimeHeatmap";
import { SkillsPanel } from "./SkillsPanel";
import { ProjectsPanel } from "./ProjectsPanel";
import { HolyGraphPanel } from "./HolyGraphPanel";
import { AchievementsPanel } from "./AchievementsPanel";
import { LocationsAndMetaPanel } from "./LocationsAndMetaPanel";

interface IntraProfileViewProps {
  initialBundle: UserProfileBundle;
}

export function IntraProfileView({ initialBundle }: IntraProfileViewProps) {
  const [bundle, setBundle] = useState<UserProfileBundle>(initialBundle);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "holy-graph">(
    "overview"
  );

  const defaultCursusId = useMemo(() => {
    const list = bundle.user.cursus_users ?? [];
    const main = list.find((cu) => cu.cursus.slug === "42cursus");
    return (main ?? list[list.length - 1])?.cursus_id ?? null;
  }, [bundle.user.cursus_users]);

  const [selectedCursusId, setSelectedCursusId] = useState<number | null>(
    defaultCursusId
  );

  const activeCursus = useMemo(() => {
    const list = bundle.user.cursus_users ?? [];
    return (
      list.find((cu) => cu.cursus_id === selectedCursusId) ??
      list[list.length - 1] ??
      null
    );
  }, [bundle.user.cursus_users, selectedCursusId]);

  const accentColor = bundle.coalitions[0]?.color || "#00babc";

  const inProgressProjects = useMemo(() => {
    return (bundle.user.projects_users ?? []).filter(
      (pu) => pu.status !== "finished" && pu.status !== "parent"
    );
  }, [bundle.user.projects_users]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(
        `/api/users/${encodeURIComponent(bundle.user.login)}?refresh=1`
      );
      if (res.ok) {
        const fresh = (await res.json()) as UserProfileBundle;
        setBundle(fresh);
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="pb-14">
      <ProfileHeroBanner
        user={bundle.user}
        coalitions={bundle.coalitions}
        coalitionUsers={bundle.coalitionUsers}
        cursusUsers={bundle.user.cursus_users ?? []}
        selectedCursusId={activeCursus?.cursus_id ?? null}
        onSelectCursus={setSelectedCursusId}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        cached={bundle.cached}
        fetchedAt={bundle.fetchedAt}
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {/* Sub-navigation tabs matching Intra profile tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-md intra-card gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "overview"
                  ? "text-white"
                  : "text-slate-500 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              style={
                activeTab === "overview" ? { backgroundColor: accentColor } : {}
              }
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("holy-graph")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "holy-graph"
                  ? "text-white"
                  : "text-slate-500 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              style={
                activeTab === "holy-graph"
                  ? { backgroundColor: accentColor }
                  : {}
              }
            >
              <Network className="w-3.5 h-3.5" />
              <span>Holy Graph</span>
            </button>
          </div>

          {inProgressProjects.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 text-slate-400 font-medium">
                <Clock3 className="w-3.5 h-3.5 text-amber-500" />
                Active:
              </span>
              {inProgressProjects.slice(0, 4).map((pu) => (
                <span
                  key={pu.id}
                  className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-300 font-mono"
                >
                  {pu.project.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {activeTab === "holy-graph" ? (
          <HolyGraphPanel
            projectsUsers={bundle.user.projects_users ?? []}
            accentColor={accentColor}
          />
        ) : (
          <>
            {/* Row 1: Logtime Heatmap */}
            <LogtimeHeatmap
              stats={bundle.locationStats}
              accentColor={accentColor}
            />

            {/* Row 2: Projects & Skills */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6">
                <ProjectsPanel
                  projectsUsers={bundle.user.projects_users ?? []}
                  selectedCursusId={activeCursus?.cursus_id ?? null}
                  accentColor={accentColor}
                />
              </div>
              <div className="lg:col-span-6">
                <SkillsPanel
                  skills={activeCursus?.skills ?? []}
                  cursusName={activeCursus?.cursus.name}
                  accentColor={accentColor}
                />
              </div>
            </div>

            {/* Row 3: Holy Graph */}
            <HolyGraphPanel
              projectsUsers={bundle.user.projects_users ?? []}
              accentColor={accentColor}
            />

            {/* Row 4: Achievements */}
            <AchievementsPanel
              achievements={bundle.user.achievements ?? []}
              accentColor={accentColor}
            />

            {/* Row 5: Recent Cluster Locations & Coalitions/Campuses */}
            <LocationsAndMetaPanel
              user={bundle.user}
              coalitions={bundle.coalitions}
              coalitionUsers={bundle.coalitionUsers}
              recentLocations={bundle.recentLocations}
              accentColor={accentColor}
            />
          </>
        )}
      </div>
    </div>
  );
}
