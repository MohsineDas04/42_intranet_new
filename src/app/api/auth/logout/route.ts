import { NextRequest, NextResponse } from "next/server";
import { getPublicOrigin } from "@/lib/oauth-url";
import { SESSION_COOKIE_NAME } from "@/lib/session";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const res = NextResponse.redirect(new URL("/", origin));
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
