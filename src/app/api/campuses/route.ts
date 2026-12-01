import { NextRequest, NextResponse } from "next/server";
import {
  fetchAllCampuses,
  fetchCampusUsers,
  FTApiError,
} from "@/lib/ft-api";
import { getSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (process.env.REQUIRE_AUTH === "true" && !session) {
    return NextResponse.json(
      { error: "Authentication with 42 Intra is required." },
      { status: 401 }
    );
  }

  const campusIdRaw = req.nextUrl.searchParams.get("campusId");
  const pageRaw = req.nextUrl.searchParams.get("page") || "1";

  try {
    if (campusIdRaw) {
      const campusId = Number(campusIdRaw);
      const page = Math.max(1, Number(pageRaw) || 1);
      if (!Number.isFinite(campusId)) {
        return NextResponse.json(
          { error: "Invalid campusId parameter." },
          { status: 400 }
        );
      }
      const users = await fetchCampusUsers(campusId, page, {
        userToken: session?.accessToken,
      });
      return NextResponse.json({ users, campusId, page });
    }

    const campuses = await fetchAllCampuses({
      userToken: session?.accessToken,
    });
    return NextResponse.json({ campuses });
  } catch (err) {
    if (err instanceof FTApiError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unexpected error loading campuses." },
      { status: 500 }
    );
  }
}
