import { NextRequest, NextResponse } from "next/server";
import { FTApiError, searchUsersWorldwide } from "@/lib/ft-api";
import { getSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (process.env.REQUIRE_AUTH === "true" && !session) {
    return NextResponse.json(
      { error: "Authentication with 42 Intra is required." },
      { status: 401 }
    );
  }

  const q = req.nextUrl.searchParams.get("q") || "";
  const campusRaw = req.nextUrl.searchParams.get("campusId");
  const campusId = campusRaw ? Number(campusRaw) : undefined;

  try {
    const users = await searchUsersWorldwide(q, {
      userToken: session?.accessToken,
      campusId: campusId && Number.isFinite(campusId) ? campusId : undefined,
      limit: 12,
    });
    return NextResponse.json({ users });
  } catch (err) {
    if (err instanceof FTApiError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unexpected error searching users." },
      { status: 500 }
    );
  }
}
