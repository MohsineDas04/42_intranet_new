import { NextResponse } from "next/server";
import { isApiConfigured } from "@/lib/ft-api";

export async function GET() {
  return NextResponse.json({
    ok: true,
    apiConfigured: isApiConfigured(),
    timestamp: new Date().toISOString(),
  });
}
