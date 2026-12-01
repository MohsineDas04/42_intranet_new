"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Globe2,
  Home,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";
import type { FTUserSearchHit, SessionUser } from "@/types/intra";
import { FortyTwoLogo } from "./FortyTwoLogo";

interface IntraShellProps {
  sessionUser: SessionUser | null;
  apiConfigured: boolean;
  children: React.ReactNode;
}

export function IntraShell({
  sessionUser,
  apiConfigured,
  children,
}: IntraShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FTUserSearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("intra-theme");
    const prefersDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDarkMode(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("intra-theme", next ? "dark" : "light");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === "Escape") {
        setDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length < 2 || !apiConfigured) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/users/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { users: FTUserSearchHit[] };
          setResults(data.users ?? []);
        }
      } catch {
        // ignore abort or transient errors
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, apiConfigured]);

  const handleExactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const exact = query.trim().toLowerCase();
    if (!exact) return;
    setDropdownOpen(false);
    router.push(`/users/${encodeURIComponent(exact)}`);
  };

  const navItems = [
    {
      href: "/",
      label: sessionUser ? "My Profile" : "Intra Home",
      icon: Home,
      active: pathname === "/",
    },
    ...(sessionUser
      ? [
          {
            href: `/users/${encodeURIComponent(sessionUser.login)}`,
            label: "Full Profile",
            icon: UserIcon,
            active: pathname === `/users/${sessionUser.login}`,
          },
        ]
      : []),
    {
      href: "/directory",
      label: "Worldwide Campuses",
      icon: Globe2,
      active: pathname.startsWith("/directory"),
    },
    {
      href: "/explore",
      label: "Exact Lookup",
      icon: Compass,
      active: pathname.startsWith("/explore") || pathname.startsWith("/users/"),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Classic 42 Intra Left Vertical Sidebar */}
      <aside
        className="hidden md:flex md:flex-col md:w-16 lg:w-[68px] shrink-0 text-slate-300 sticky top-0 h-screen z-40 border-r border-black/20"
        style={{ backgroundColor: "var(--intra-sidebar)" }}
      >
        <Link
          href="/"
          className="h-[60px] flex items-center justify-center border-b border-white/10 text-white hover:text-[#00babc] transition-colors"
          title="42 Intranet Home"
        >
          <FortyTwoLogo className="w-8 h-6" />
        </Link>

        <nav className="flex-1 py-4 flex flex-col items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`group relative w-11 h-11 rounded-md flex items-center justify-center transition-all ${
                  item.active
                    ? "bg-[#00babc]/15 text-[#00babc]"
                    : "text-slate-400 hover:text-white hover:bg-white/10"
                }`}
              >
                {item.active && (
                  <span className="absolute -left-2.5 w-1 h-6 rounded-r bg-[#00babc]" />
                )}
                <Icon className="w-5 h-5" />
              </Link>
            );
          })}
        </nav>

        <div className="py-4 flex flex-col items-center gap-3 border-t border-white/10">
          <button
            onClick={toggleTheme}
            title={darkMode ? "Switch to Light Intra" : "Switch to Dark Intra"}
            className="w-10 h-10 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          {sessionUser ? (
            <a
              href="/api/auth/logout"
              title="Sign out"
              className="w-10 h-10 rounded-md flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </a>
          ) : (
            <a
              href="/api/auth/login"
              title="Sign in with 42 Intra"
              className="w-10 h-10 rounded-md flex items-center justify-center text-[#00babc] hover:bg-[#00babc]/15 transition-colors"
            >
              <LogIn className="w-5 h-5" />
            </a>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top White/Surface Header Bar */}
        <header
          className="sticky top-0 z-30 h-[60px] px-4 md:px-6 flex items-center justify-between gap-3 border-b"
          style={{
            backgroundColor: "var(--intra-surface)",
            borderColor: "var(--intra-border)",
          }}
        >
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link
              href="/"
              className="md:hidden flex items-center gap-2 font-bold text-[#00babc]"
            >
              <FortyTwoLogo className="w-7 h-5" />
            </Link>

            {/* Worldwide Exact-Login Search */}
            <div ref={searchBoxRef} className="relative flex-1">
              <form onSubmit={handleExactSubmit} className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  onFocus={() => setDropdownOpen(true)}
                  placeholder="Type exact 42 login worldwide (e.g. mlakhlil, norminet)..."
                  className="w-full h-9 pl-9 pr-20 text-sm rounded-md border outline-none transition-colors focus:border-[#00babc]"
                  style={{
                    backgroundColor: "var(--intra-surface-muted)",
                    borderColor: "var(--intra-border)",
                    color: "var(--intra-text)",
                  }}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {query.trim() ? (
                    <button
                      type="submit"
                      className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#00babc] text-white hover:bg-[#00a2a4] transition-colors cursor-pointer"
                    >
                      Go
                    </button>
                  ) : (
                    <kbd className="hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-mono rounded border border-slate-300 dark:border-slate-700 text-slate-400">
                      /
                    </kbd>
                  )}
                </div>
              </form>

              {dropdownOpen && query.trim().length > 0 && (
                <div
                  className="absolute left-0 right-0 mt-1.5 rounded-md shadow-xl border overflow-hidden z-50"
                  style={{
                    backgroundColor: "var(--intra-surface)",
                    borderColor: "var(--intra-border)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      const exact = query.trim().toLowerCase();
                      setDropdownOpen(false);
                      router.push(`/users/${encodeURIComponent(exact)}`);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between hover:bg-[#00babc]/10 border-b cursor-pointer"
                    style={{ borderColor: "var(--intra-border)" }}
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#00babc]" />
                      <span>
                        Fetch exact profile for{" "}
                        <strong className="font-mono text-[#00babc]">
                          {query.trim().toLowerCase()}
                        </strong>
                      </span>
                    </span>
                    <span className="text-xs text-slate-400">Enter ↵</span>
                  </button>

                  {searching && (
                    <div className="px-3.5 py-2.5 text-xs text-slate-400">
                      Searching 42 worldwide directory...
                    </div>
                  )}

                  {!searching && results.length > 0 && (
                    <ul className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {results.map((hit) => (
                        <li key={hit.id}>
                          <Link
                            href={`/users/${encodeURIComponent(hit.login)}`}
                            onClick={() => setDropdownOpen(false)}
                            className="px-3.5 py-2 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={
                                  hit.image?.versions?.micro ||
                                  hit.image?.link ||
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    hit.login
                                  )}&background=00babc&color=fff`
                                }
                                alt={hit.login}
                                className="w-7 h-7 rounded-full object-cover bg-slate-200 dark:bg-slate-700 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-medium truncate">
                                  <span className="font-mono font-semibold text-[#00babc]">
                                    {hit.login}
                                  </span>
                                  <span className="text-slate-400 mx-1.5">·</span>
                                  <span className="truncate">
                                    {hit.usual_full_name || hit.displayname}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <span
                              className={`text-xs font-mono shrink-0 ml-2 ${
                                hit.location
                                  ? "text-emerald-500 font-semibold"
                                  : "text-slate-400"
                              }`}
                            >
                              {hit.location || "offline"}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right User / Auth Bar */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={toggleTheme}
              className="md:hidden p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Toggle theme"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {sessionUser ? (
              <div className="flex items-center gap-3">
                <div className="hidden lg:flex items-center gap-2 text-xs font-mono px-2.5 py-1 rounded border"
                  style={{
                    backgroundColor: "var(--intra-surface-muted)",
                    borderColor: "var(--intra-border)",
                  }}
                >
                  <span className="text-amber-500 font-semibold">
                    {sessionUser.wallet} ₳
                  </span>
                  <span className="text-slate-400">|</span>
                  <span className="text-[#00babc] font-semibold">
                    {sessionUser.correctionPoint} EP
                  </span>
                </div>

                <Link
                  href={`/users/${encodeURIComponent(sessionUser.login)}`}
                  className="flex items-center gap-2 hover:opacity-85 transition-opacity"
                >
                  <span className="hidden sm:block text-sm font-mono font-semibold">
                    {sessionUser.login}
                  </span>
                  <img
                    src={
                      sessionUser.imageUrl ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        sessionUser.login
                      )}&background=00babc&color=fff`
                    }
                    alt={sessionUser.login}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#00babc]"
                  />
                </Link>

                <a
                  href="/api/auth/logout"
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded border hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30 transition-colors"
                  style={{ borderColor: "var(--intra-border)" }}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </a>
              </div>
            ) : (
              <a
                href="/api/auth/login"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#00babc] hover:bg-[#00a2a4] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                <FortyTwoLogo className="w-4 h-3" />
                <span className="hidden sm:inline">Sign in with 42</span>
                <span className="sm:hidden">Sign in</span>
              </a>
            )}
          </div>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div
            className="md:hidden border-b px-4 py-3 space-y-1"
            style={{
              backgroundColor: "var(--intra-sidebar)",
              borderColor: "var(--intra-border)",
            }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm ${
                    item.active
                      ? "bg-[#00babc]/20 text-[#00babc] font-semibold"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {sessionUser && (
              <a
                href="/api/auth/logout"
                className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-rose-400 hover:bg-white/10"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out ({sessionUser.login})</span>
              </a>
            )}
          </div>
        )}

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
