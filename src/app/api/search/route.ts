import { NextRequest, NextResponse } from "next/server";
import { searchAlbums } from "@/lib/api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";

  if (!q.trim()) {
    return NextResponse.json({ albums: [] });
  }

  const results = await searchAlbums(q);
  return NextResponse.json({ albums: results.slice(0, 8) });
}
