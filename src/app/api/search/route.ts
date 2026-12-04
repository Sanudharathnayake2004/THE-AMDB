import { NextRequest, NextResponse } from "next/server";
import { searchAlbums, searchArtists } from "@/lib/api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";

  if (!q.trim()) {
    return NextResponse.json({ artists: [], albums: [] });
  }

  const [artists, albums] = await Promise.all([
    searchArtists(q, 5),
    searchAlbums(q),
  ]);

  return NextResponse.json({
    artists: artists.slice(0, 4),
    albums: albums.slice(0, 6),
  });
}
