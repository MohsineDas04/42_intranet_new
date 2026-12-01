import type { Metadata } from "next";
import "./globals.css";
import { IntraShell } from "@/components/IntraShell";
import { getSession } from "@/lib/session";
import { isApiConfigured } from "@/lib/ft-api";

export const metadata: Metadata = {
  title: "42 Intranet — Worldwide Student Profile & Directory",
  description:
    "Unofficial 42 Intranet with worldwide student lookup, 42 OAuth login, logtime heatmaps, Holy Graph, skills radar, and campus directory.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const apiConfigured = isApiConfigured();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <IntraShell
          sessionUser={session?.user ?? null}
          apiConfigured={apiConfigured}
        >
          {children}
        </IntraShell>
      </body>
    </html>
  );
}
