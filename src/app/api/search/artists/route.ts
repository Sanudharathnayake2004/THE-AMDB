import { NextRequest, NextResponse } from "next/server";
import { searchArtists } from "@/lib/api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";

  if (!q.trim()) {
    return NextResponse.json({ artists: [] });
  }

  const artists = await searchArtists(q, 30);
  return NextResponse.json({ artists });
}
