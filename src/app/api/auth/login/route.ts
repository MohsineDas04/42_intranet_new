import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { isApiConfigured } from "@/lib/ft-api";
import { getOAuthRedirectUri, getPublicOrigin } from "@/lib/oauth-url";
import {
  encryptTokenPayload,
  getCookieOptions,
  OAUTH_STATE_COOKIE_NAME,
} from "@/lib/session";

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);

  if (!isApiConfigured()) {
    return NextResponse.redirect(
      new URL("/?auth_error=missing_credentials", origin)
    );
  }

  const nextPath = req.nextUrl.searchParams.get("next") || "/";
  const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = getOAuthRedirectUri(req);

  const authUrl = new URL("https://api.intra.42.fr/oauth/authorize");
  authUrl.searchParams.set("client_id", process.env.FT_CLIENT_ID!);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "public");
  authUrl.searchParams.set("state", state);

  const res = NextResponse.redirect(authUrl.toString());
  const stateCookie = encryptTokenPayload({ state, next: safeNext });
  res.cookies.set(OAUTH_STATE_COOKIE_NAME, stateCookie, getCookieOptions(600));
  return res;
}
