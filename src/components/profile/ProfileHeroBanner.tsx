"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  RefreshCw,
  Shield,
  Sparkles,
  Wallet,
} from "lucide-react";
import type {
  FTCoalition,
  FTCoalitionUser,
  FTCursusUser,
  FTUser,
} from "@/types/intra";
import { UserAvatar } from "../UserAvatar";

interface ProfileHeroBannerProps {
  user: FTUser;
  coalitions: FTCoalition[];
  coalitionUsers: FTCoalitionUser[];
  cursusUsers: FTCursusUser[];
  selectedCursusId: number | null;
  onSelectCursus: (cursusId: number) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  cached?: boolean;
  fetchedAt?: string;
}

function getSelectedTitle(user: FTUser): string | null {
  const selected = user.titles_users?.find((tu) => tu.selected);
  if (!selected) return null;
  const titleObj = user.titles?.find((t) => t.id === selected.title_id);
  if (!titleObj) return null;
  return titleObj.name.replace(/%login/g, user.login);
}

function getBlackholeInfo(blackholedAt: string | null): {
  label: string;
  tone: "ok" | "warn" | "danger" | "neutral";
} | null {
  if (!blackholedAt) return null;
  const diffMs = new Date(blackholedAt).getTime() - Date.now();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days < 0) {
    return { label: `Blackholed (${Math.abs(days)}d ago)`, tone: "danger" };
  }
  if (days <= 14) {
    return { label: `${days} days left`, tone: "danger" };
  }
  if (days <= 45) {
    return { label: `${days} days left`, tone: "warn" };
  }
  return { label: `${days} days left`, tone: "ok" };
}

export function ProfileHeroBanner({
  user,
  coalitions,
  coalitionUsers,
  cursusUsers,
  selectedCursusId,
  onSelectCursus,
  onRefresh,
  refreshing,
  cached,
  fetchedAt,
}: ProfileHeroBannerProps) {
  const [copied, setCopied] = useState(false);

  const primaryCoalition = coalitions[0] ?? null;
  const primaryCoalitionUser = primaryCoalition
    ? coalitionUsers.find((cu) => cu.coalition_id === primaryCoalition.id)
    : null;
  const accentColor = primaryCoalition?.color || "#00babc";

  const activeCursus =
    cursusUsers.find((cu) => cu.cursus_id === selectedCursusId) ??
    cursusUsers[cursusUsers.length - 1] ??
    null;

  const primaryCampus =
    user.campus?.find((c) =>
      user.campus_users?.some((cu) => cu.campus_id === c.id && cu.is_primary)
    ) ??
    user.campus?.[0] ??
    null;

  const level = activeCursus?.level ?? 0;
  const levelInt = Math.floor(level);
  const levelPercent = Math.min(100, Math.max(0, Math.round((level - levelInt) * 100)));

  const formattedTitle = getSelectedTitle(user);
  const blackhole = getBlackholeInfo(activeCursus?.blackholed_at ?? null);
  const avatarUrl =
    user.image?.versions?.large ||
    user.image?.versions?.medium ||
    user.image?.link ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.login
    )}&background=00babc&color=fff&size=256`;

  const copyLogin = async () => {
    try {
      await navigator.clipboard.writeText(user.login);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#1b1f29] text-white border-b border-black/30">
      {/* Coalition Cover Background */}
      {primaryCoalition?.cover_url ? (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55 scale-105"
          style={{ backgroundImage: `url(${primaryCoalition.cover_url})` }}
        />
      ) : (
        <div
          className="absolute inset-0 intra-grid-pattern opacity-90"
          style={{
            background: `radial-gradient(circle at 20% 20%, ${accentColor}33 0%, transparent 55%), linear-gradient(135deg, #1b1f29 0%, #10131a 100%)`,
          }}
        />
      )}

      {/* Dark scrim for crisp readability just like 42 Intra */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/75" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        {/* Top Row: Coalition Ribbon + Official Intra Link & Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            {primaryCoalition ? (
              <div
                className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded bg-black/55 backdrop-blur-md border text-xs font-semibold tracking-wide"
                style={{ borderColor: `${accentColor}80` }}
              >
                {primaryCoalition.image_url ? (
                  <img
                    src={primaryCoalition.image_url}
                    alt={primaryCoalition.name}
                    className="w-5 h-5 object-contain"
                    style={{ filter: "brightness(0) invert(1)" }}
                  />
                ) : (
                  <Shield className="w-4 h-4" style={{ color: accentColor }} />
                )}
                <span style={{ color: accentColor }}>
                  {primaryCoalition.name}
                </span>
                {primaryCoalitionUser?.rank ? (
                  <span className="text-slate-300 font-mono">
                    #{primaryCoalitionUser.rank}
                  </span>
                ) : null}
                <span className="text-slate-400 font-mono">
                  {(
                    primaryCoalitionUser?.score ?? primaryCoalition.score
                  ).toLocaleString()}{" "}
                  pts
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-black/50 backdrop-blur-md border border-white/15 text-xs text-slate-300">
                <Sparkles className="w-3.5 h-3.5 text-[#00babc]" />
                <span>42 Worldwide Network</span>
              </div>
            )}

            {user["staff?"] && (
              <span className="px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider bg-rose-500/85 text-white">
                Staff
              </span>
            )}
            {user["alumni?"] && (
              <span className="px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider bg-indigo-500/85 text-white">
                Alumni
              </span>
            )}
            {user["active?"] === false && !user["alumni?"] && (
              <span className="px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider bg-slate-600/85 text-slate-200">
                Inactive
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            {fetchedAt && (
              <span className="hidden sm:inline text-slate-300/80 font-mono">
                {cached ? "Cached" : "Live"} ·{" "}
                {new Date(fetchedAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-black/55 hover:bg-black/75 border border-white/15 text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                title="Refresh live data from 42 API"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
            )}
            <a
              href={`https://profile.intra.42.fr/users/${encodeURIComponent(
                user.login
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-black/55 hover:bg-black/75 border border-white/15 text-slate-200 transition-colors"
            >
              <span>Official Intra</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Classic 3-Panel Translucent Intra Hero Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Panel 1: Avatar & Identity */}
          <div className="lg:col-span-5 bg-black/55 backdrop-blur-md border border-white/10 rounded-md p-5 flex items-center gap-5">
            <div className="relative shrink-0">
              <UserAvatar
                src={avatarUrl}
                login={user.login}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full text-2xl"
                style={{
                  border: `3px solid ${
                    user.location ? "#10b981" : accentColor
                  }`,
                }}
              />
              <span
                title={
                  user.location
                    ? `Online at ${user.location}`
                    : "Unavailable / Offline"
                }
                className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-[#181b24] ${
                  user.location
                    ? "bg-emerald-400 shadow-[0_0_10px_#34d399]"
                    : "bg-slate-500"
                }`}
              />
            </div>

            <div className="min-w-0 flex-1">
              {formattedTitle ? (
                <div className="text-xs font-medium text-amber-300/95 truncate mb-0.5">
                  {formattedTitle}
                </div>
              ) : null}

              <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                {user.usual_full_name || user.displayname}
              </h1>

              <div className="mt-1 flex items-center gap-2 flex-wrap">
                <span
                  className="font-mono text-sm font-semibold"
                  style={{ color: accentColor }}
                >
                  {user.login}
                </span>
                <button
                  onClick={copyLogin}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] text-slate-200 transition-colors cursor-pointer"
                  title="Copy login"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-2.5 text-xs text-slate-300 space-y-0.5 truncate">
                {user.email && (
                  <div className="truncate opacity-90">{user.email}</div>
                )}
                {primaryCampus && (
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-[#00babc]" />
                    <span className="truncate">
                      {primaryCampus.name} · {primaryCampus.city},{" "}
                      {primaryCampus.country}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Panel 2: Wallet, Eval Points, Cursus, Grade, Pool */}
          <div className="lg:col-span-4 bg-black/55 backdrop-blur-md border border-white/10 rounded-md p-5 flex flex-col justify-between gap-3 text-sm">
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="text-slate-400 text-xs uppercase tracking-wider">
                  Wallet
                </span>
                <span className="font-mono font-bold text-amber-400 flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5" />
                  {user.wallet} ₳
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="text-slate-400 text-xs uppercase tracking-wider">
                  Eval. points
                </span>
                <span className="font-mono font-bold text-white">
                  {user.correction_point}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="text-slate-400 text-xs uppercase tracking-wider">
                  Grade
                </span>
                <span className="font-semibold text-white">
                  {activeCursus?.grade || "Novice"}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="text-slate-400 text-xs uppercase tracking-wider">
                  Pool
                </span>
                <span className="font-mono text-slate-200 capitalize">
                  {user.pool_month && user.pool_year
                    ? `${user.pool_month} ${user.pool_year}`
                    : "—"}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <label
                htmlFor="cursus-select"
                className="text-xs uppercase tracking-wider text-slate-400 shrink-0"
              >
                Cursus
              </label>
              <select
                id="cursus-select"
                value={activeCursus?.cursus_id ?? ""}
                onChange={(e) => onSelectCursus(Number(e.target.value))}
                className="flex-1 bg-black/60 border border-white/20 rounded px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-[#00babc]"
              >
                {cursusUsers.length === 0 ? (
                  <option value="">No cursus</option>
                ) : (
                  cursusUsers.map((cu) => (
                    <option
                      key={cu.id}
                      value={cu.cursus_id}
                      className="bg-[#181b24] text-white"
                    >
                      {cu.cursus.name} (lvl {cu.level.toFixed(2)})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Panel 3: Location & Blackhole / Pace */}
          <div className="lg:col-span-3 bg-black/55 backdrop-blur-md border border-white/10 rounded-md p-5 flex flex-col justify-center items-center text-center gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-slate-400 mb-1">
                {user.location ? "Available" : "Unavailable"}
              </div>
              {user.location ? (
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono text-xl font-bold tracking-wide">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  {user.location}
                </div>
              ) : (
                <div className="font-mono text-2xl font-bold text-slate-400">
                  -
                </div>
              )}
            </div>

            {blackhole && (
              <div className="w-full pt-2 border-t border-white/10">
                <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-0.5">
                  Black Hole Absorption
                </div>
                <div
                  className={`font-mono text-sm font-bold ${
                    blackhole.tone === "danger"
                      ? "text-rose-400"
                      : blackhole.tone === "warn"
                        ? "text-amber-300"
                        : "text-emerald-300"
                  }`}
                >
                  {blackhole.label}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Iconic 42 Intra Full-Width Level Progress Bar */}
        <div className="mt-5">
          <div className="relative h-7 rounded bg-black/65 border border-white/15 overflow-hidden flex items-center justify-center">
            <div
              className="absolute left-0 top-0 bottom-0 transition-all duration-500"
              style={{
                width: `${levelPercent}%`,
                backgroundColor: accentColor,
              }}
            />
            <span className="relative z-10 font-mono text-xs sm:text-sm font-bold tracking-wide text-white drop-shadow">
              level {levelInt} - {levelPercent}%{" "}
              <span className="opacity-75 font-normal">
                ({level.toFixed(2)})
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
