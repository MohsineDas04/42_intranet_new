import Link from "next/link";
import {
  AlertTriangle,
  Award,
  BarChart3,
  Clock,
  Globe2,
  Network,
  ShieldCheck,
} from "lucide-react";
import { FortyTwoLogo } from "@/components/FortyTwoLogo";
import { ExactLoginSearchForm } from "@/components/ExactLoginSearchForm";
import { IntraProfileView } from "@/components/profile/IntraProfileView";
import { fetchExactUserProfile, isApiConfigured } from "@/lib/ft-api";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ auth_error?: string }>;
}) {
  const params = await searchParams;
  const session = await getSession();
  const apiConfigured = isApiConfigured();

  if (session) {
    try {
      const bundle = await fetchExactUserProfile(session.user.login, {
        userToken: session.accessToken,
      });
      return <IntraProfileView initialBundle={bundle} />;
    } catch {
      // Fall through to portal view with session banner if upstream token expired
    }
  }

  return (
    <div className="min-h-[calc(100vh-60px)]">
      {/* Official 42 Intra Dark Hero Portal */}
      <section className="relative overflow-hidden bg-[#161923] text-white border-b border-black/30">
        <div
          className="absolute inset-0 intra-grid-pattern"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(0, 186, 188, 0.2) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(56, 189, 248, 0.12) 0%, transparent 45%), #161923",
          }}
        />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          {params.auth_error && (
            <div className="mb-6 p-3.5 rounded-md bg-rose-500/15 border border-rose-500/40 text-rose-200 text-sm flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <strong>42 OAuth Notice:</strong>{" "}
                {params.auth_error === "missing_credentials"
                  ? "FT_CLIENT_ID and FT_CLIENT_SECRET are not configured yet on the server."
                  : params.auth_error}
              </div>
            </div>
          )}

          {!apiConfigured && (
            <div className="mb-6 p-4 rounded-md bg-amber-500/15 border border-amber-400/35 text-amber-100 text-xs sm:text-sm space-y-1.5">
              <div className="font-semibold flex items-center gap-2 text-amber-300">
                <AlertTriangle className="w-4 h-4" />
                <span>42 API Credentials Needed for Live Queries</span>
              </div>
              <p className="text-amber-100/85">
                Configure <code className="font-mono">FT_CLIENT_ID</code>,{" "}
                <code className="font-mono">FT_CLIENT_SECRET</code>, and{" "}
                <code className="font-mono">AUTH_SECRET</code> in your
                environment variables, and add{" "}
                <code className="font-mono">/api/auth/callback</code> as your
                Redirect URI in{" "}
                <span className="underline">
                  profile.intra.42.fr/oauth/applications
                </span>
                .
              </p>
            </div>
          )}

          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-md bg-[#00babc]/15 border border-[#00babc]/40 flex items-center justify-center text-[#00babc]">
              <FortyTwoLogo className="w-7 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#00babc]">
                42 Network · Worldwide Intranet
              </span>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                Official-Style 42 Intranet
              </h1>
            </div>
          </div>

          <p className="text-slate-300 max-w-2xl text-sm sm:text-base leading-relaxed mb-8">
            Sign in with your official 42 Intra account from any campus
            worldwide, or type any exact 42 login below to fetch their live
            profile — complete with Coalition theme, Level bar, Logtime heatmap,
            Skills radar, Projects, Holy Graph, and Achievements.
          </p>

          {/* Primary OAuth Sign-In + Exact Worldwide Lookup */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 bg-black/45 backdrop-blur-md border border-white/10 rounded-md p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#00babc] mb-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>42 OAuth 2.0</span>
                </div>
                <h2 className="text-lg font-bold">Student & Staff Sign In</h2>
                <p className="text-xs text-slate-400 mt-1">
                  All 42 users worldwide can log in using their official{" "}
                  <code className="font-mono text-slate-200">intra.42.fr</code>{" "}
                  credentials.
                </p>
              </div>

              <a
                href="/api/auth/login"
                className="h-11 px-5 rounded-md bg-white text-[#161923] hover:bg-[#00babc] hover:text-white font-bold text-sm inline-flex items-center justify-center gap-2.5 transition-colors shadow"
              >
                <FortyTwoLogo className="w-5 h-4" />
                <span>Sign in with 42 Intra</span>
              </a>
            </div>

            <div className="lg:col-span-7 bg-black/45 backdrop-blur-md border border-white/10 rounded-md p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#00babc] mb-1.5">
                  <Globe2 className="w-4 h-4" />
                  <span>Worldwide Exact Lookup</span>
                </div>
                <h2 className="text-lg font-bold">
                  Fetch Any 42 User Page
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Enter an exact username from any of the 50+ 42 campuses
                  worldwide to generate their live Intra profile page.
                </p>
              </div>

              <ExactLoginSearchForm />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Overview Cards */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Clock,
              title: "Logtime Heatmap",
              desc: "32-week daily cluster activity calendar, 30-day & annual hours, and recent host sessions.",
            },
            {
              icon: Network,
              title: "Interactive Holy Graph",
              desc: "Visual Common Core map across Circles 0–6 dynamically synced with validated marks.",
            },
            {
              icon: BarChart3,
              title: "Skills & Projects",
              desc: "Interactive SVG skills radar chart plus filterable project marks and cursus switcher.",
            },
            {
              icon: Award,
              title: "Worldwide Campuses",
              desc: "Browse every 42 campus globally, inspect coalition banners, achievements, and cluster seats.",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="intra-card p-4 space-y-2">
                <Icon className="w-5 h-5 text-[#00babc]" />
                <h3 className="text-sm font-bold">{feat.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-center">
          <Link
            href="/directory"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#00babc] hover:underline"
          >
            <Globe2 className="w-4 h-4" />
            <span>Explore Worldwide 42 Campuses Directory →</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
