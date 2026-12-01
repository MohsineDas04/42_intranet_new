import { NextRequest, NextResponse } from "next/server";
import { fetchExactUserProfile, FTApiError } from "@/lib/ft-api";
import { getSession } from "@/lib/session";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ login: string }> }
) {
  const session = await getSession();
  if (process.env.REQUIRE_AUTH === "true" && !session) {
    return NextResponse.json(
      { error: "Authentication with 42 Intra is required." },
      { status: 401 }
    );
  }

  const { login } = await context.params;
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "1";

  try {
    const bundle = await fetchExactUserProfile(login, {
      userToken: session?.accessToken,
      forceRefresh,
    });
    return NextResponse.json(bundle);
  } catch (err) {
    if (err instanceof FTApiError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unexpected error while fetching 42 user profile." },
      { status: 500 }
    );
  }
}
