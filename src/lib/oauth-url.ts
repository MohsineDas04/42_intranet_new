import { NextRequest } from "next/server";

export function getPublicOrigin(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  const host = req.headers.get("host");
  if (host) {
    const proto = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
    return `${proto}://${host}`;
  }
  return req.nextUrl.origin;
}

export function getOAuthRedirectUri(req: NextRequest): string {
  if (process.env.FT_REDIRECT_URI && process.env.FT_REDIRECT_URI.trim()) {
    return process.env.FT_REDIRECT_URI.trim();
  }
  return `${getPublicOrigin(req)}/api/auth/callback`;
}
