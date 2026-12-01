import { NextRequest, NextResponse } from "next/server";
import { exchangeOAuthCode, fetchExactUserProfile, fetchMe } from "@/lib/ft-api";
import { getOAuthRedirectUri, getPublicOrigin } from "@/lib/oauth-url";
import {
  decryptTokenPayload,
  encryptTokenPayload,
  getCookieOptions,
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/session";
import type { SessionPayload } from "@/types/intra";

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const error = req.nextUrl.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/?auth_error=${encodeURIComponent(error)}`, origin)
    );
  }

  const rawStateCookie = req.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;
  const parsedState = rawStateCookie
    ? decryptTokenPayload<{ state: string; next: string }>(rawStateCookie)
    : null;

  if (!code || !state || !parsedState || parsedState.state !== state) {
    return NextResponse.redirect(
      new URL("/?auth_error=invalid_state", origin)
    );
  }

  try {
    const redirectUri = getOAuthRedirectUri(req);
    const tokenData = await exchangeOAuthCode(code, redirectUri);
    const me = await fetchMe(tokenData.access_token);

    let coalitionColor: string | null = null;
    try {
      const bundle = await fetchExactUserProfile(me.login, {
        userToken: tokenData.access_token,
      });
      coalitionColor = bundle.coalitions[0]?.color ?? null;
    } catch {
      coalitionColor = null;
    }

    const primaryCampus =
      me.campus?.find((c) =>
        me.campus_users?.some((cu) => cu.campus_id === c.id && cu.is_primary)
      ) ?? me.campus?.[0];

    const mainCursus =
      me.cursus_users?.find((cu) => cu.cursus.slug === "42cursus") ??
      me.cursus_users?.[me.cursus_users.length - 1];

    const sessionPayload: SessionPayload = {
      user: {
        id: me.id,
        login: me.login,
        displayname: me.usual_full_name || me.displayname || me.login,
        imageUrl: me.image?.versions?.medium || me.image?.link || null,
        campusName: primaryCampus?.name ?? null,
        wallet: me.wallet ?? 0,
        correctionPoint: me.correction_point ?? 0,
        level: mainCursus?.level ?? null,
        coalitionColor,
      },
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt: Date.now() + (tokenData.expires_in || 7200) * 1000,
    };

    const nextTarget = parsedState.next || "/";
    const res = NextResponse.redirect(new URL(nextTarget, origin));
    res.cookies.set(
      SESSION_COOKIE_NAME,
      encryptTokenPayload(sessionPayload),
      getCookieOptions(60 * 60 * 24 * 7)
    );
    res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return res;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "OAuth authentication failed";
    return NextResponse.redirect(
      new URL(`/?auth_error=${encodeURIComponent(message)}`, origin)
    );
  }
}
