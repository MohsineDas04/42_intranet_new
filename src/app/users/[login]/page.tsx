import Link from "next/link";
import { AlertCircle, ArrowLeft, ShieldAlert } from "lucide-react";
import { ExactLoginSearchForm } from "@/components/ExactLoginSearchForm";
import { IntraProfileView } from "@/components/profile/IntraProfileView";
import { fetchExactUserProfile, FTApiError } from "@/lib/ft-api";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ login: string }>;
}) {
  const { login } = await params;
  const decodedLogin = decodeURIComponent(login).trim().toLowerCase();
  const session = await getSession();

  if (process.env.REQUIRE_AUTH === "true" && !session) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="intra-card p-8 space-y-4">
          <ShieldAlert className="w-10 h-10 text-[#00babc] mx-auto" />
          <h1 className="text-xl font-bold">42 Intra Sign-In Required</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please sign in with your 42 Intra account to view profiles.
          </p>
          <a
            href={`/api/auth/login?next=${encodeURIComponent(
              `/users/${decodedLogin}`
            )}`}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-[#00babc] text-white font-semibold text-sm hover:bg-[#00a2a4] transition-colors"
          >
            Sign in with 42 Intra
          </a>
        </div>
      </div>
    );
  }

  try {
    const bundle = await fetchExactUserProfile(decodedLogin, {
      userToken: session?.accessToken,
    });
    return <IntraProfileView initialBundle={bundle} />;
  } catch (err) {
    const status = err instanceof FTApiError ? err.status : 500;
    const message =
      err instanceof Error
        ? err.message
        : "Unable to load this 42 profile right now.";

    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="intra-card p-7 space-y-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              className={`w-6 h-6 shrink-0 mt-0.5 ${
                status === 404 ? "text-amber-500" : "text-rose-500"
              }`}
            />
            <div>
              <h1 className="text-lg font-bold">
                {status === 404
                  ? `User "${decodedLogin}" not found`
                  : status === 503
                    ? "42 API Credentials Not Configured"
                    : "Could not fetch 42 profile"}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {message}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-md bg-[#161923] text-white space-y-2.5">
            <div className="text-xs font-mono text-slate-300">
              Try another exact 42 login worldwide:
            </div>
            <ExactLoginSearchForm />
          </div>

          <div className="flex items-center justify-between pt-2 text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[#00babc] hover:underline font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Intra Home</span>
            </Link>

            <Link
              href="/directory"
              className="text-slate-500 hover:text-[#00babc] font-medium"
            >
              Browse Worldwide Campuses →
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
