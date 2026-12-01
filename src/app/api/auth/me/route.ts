import { NextResponse } from "next/server";
import { isApiConfigured } from "@/lib/ft-api";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  return NextResponse.json({
    configured: isApiConfigured(),
    authenticated: Boolean(session),
    user: session?.user ?? null,
  });
}
