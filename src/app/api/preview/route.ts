import { NextRequest, NextResponse } from "next/server";
import { Track } from "@/types/music";

const DEEZER_BASE_URL = "https://api.deezer.com";

interface DeezerTrackPayload {
  id?: number;
  title?: string;
  title_short?: string;
  duration?: number;
  track_position?: number;
  rank?: number;
  explicit_lyrics?: boolean;
  preview?: string;
  artist?: {
    id?: number;
    name?: string;
  };
  error?: unknown;
}

interface DeezerAlbumPayload {
  id?: number;
  title?: string;
  tracks?: {
    data?: DeezerTrackPayload[];
  };
  error?: unknown;
}

interface ITunesSongResult {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  trackTimeMillis?: number;
  previewUrl?: string;
}

function toTrack(raw: DeezerTrackPayload): Track {
  return {
    id: raw.id ?? `deezer-${Date.now()}`,
    title: raw.title || "Untitled Track",
    title_short: raw.title_short,
    duration: raw.duration || 30,
    track_position: raw.track_position,
    rank: raw.rank,
    explicit_lyrics: raw.explicit_lyrics,
    preview: raw.preview,
    artist:
      raw.artist?.id !== undefined && raw.artist?.name
        ? { id: raw.artist.id, name: raw.artist.name }
        : undefined,
  };
}

async function fetchITunesFallback(
  artist: string,
  title: string,
  trackTitle?: string
): Promise<Track | null> {
  const queryParts = trackTitle
    ? [artist, trackTitle]
    : [artist, title];
  const term = queryParts.filter(Boolean).join(" ").trim();
  if (!term) return null;

  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=8`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: ITunesSongResult[] };
    const candidates = (data.results || []).filter((r) => Boolean(r.previewUrl));
    if (candidates.length === 0) return null;

    const normArtist = artist.toLowerCase();
    const normTrack = (trackTitle || "").toLowerCase();
    const normAlbum = title.toLowerCase().replace(/\s*\(.*?\)\s*/g, "").trim();

    const best =
      candidates.find((r) => {
        const rArtist = (r.artistName || "").toLowerCase();
        const rTrack = (r.trackName || "").toLowerCase();
        const rAlbum = (r.collectionName || "").toLowerCase();
        const artistMatch =
          !normArtist ||
          rArtist.includes(normArtist) ||
          normArtist.includes(rArtist);
        if (normTrack) {
          return (
            artistMatch &&
            (rTrack.includes(normTrack) || normTrack.includes(rTrack))
          );
        }
        return (
          artistMatch &&
          (!normAlbum || rAlbum.includes(normAlbum) || normAlbum.includes(rAlbum))
        );
      }) || candidates[0];

    if (!best?.previewUrl) return null;

    return {
      id: best.trackId ? `itunes-${best.trackId}` : `itunes-${Date.now()}`,
      title: trackTitle || best.trackName || title || "Track Preview",
      duration: best.trackTimeMillis
        ? Math.round(best.trackTimeMillis / 1000)
        : 30,
      preview: best.previewUrl,
    };
  } catch (err) {
    console.error("iTunes preview fallback failed:", err);
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const albumId = searchParams.get("albumId") || "";
  const trackId = searchParams.get("trackId") || "";
  const artist = searchParams.get("artist") || "";
  const title = searchParams.get("title") || "";
  const trackTitle = searchParams.get("trackTitle") || "";

  const headers = { "Cache-Control": "no-store" };

  // 1. Fresh lookup for a specific numeric Deezer track ID
  if (trackId && /^\d+$/.test(trackId)) {
    try {
      const res = await fetch(`${DEEZER_BASE_URL}/track/${trackId}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as DeezerTrackPayload;
        if (data && !data.error && data.preview) {
          return NextResponse.json(
            { preview: data.preview, track: toTrack(data), source: "deezer" },
            { headers }
          );
        }
      }
    } catch (err) {
      console.error(`Failed to fetch Deezer track ${trackId}:`, err);
    }
  }

  // 2. Fresh lookup for a numeric Deezer album ID -> pick matching or first playable track
  if (albumId && /^\d+$/.test(albumId)) {
    try {
      const res = await fetch(`${DEEZER_BASE_URL}/album/${albumId}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as DeezerAlbumPayload;
        const tracks = data?.tracks?.data || [];

        const exactTrack = trackId
          ? tracks.find(
              (t) => String(t.id) === String(trackId) && Boolean(t.preview)
            )
          : undefined;
        const playable = exactTrack || tracks.find((t) => Boolean(t.preview));

        if (playable?.preview) {
          return NextResponse.json(
            {
              preview: playable.preview,
              track: toTrack(playable),
              source: "deezer",
            },
            { headers }
          );
        }
      }
    } catch (err) {
      console.error(`Failed to fetch Deezer album ${albumId}:`, err);
    }
  }

  // 3. Fallback to Apple iTunes 30s preview (unsigned, globally reliable)
  const fallbackTrack = await fetchITunesFallback(artist, title, trackTitle);
  if (fallbackTrack?.preview) {
    return NextResponse.json(
      {
        preview: fallbackTrack.preview,
        track: fallbackTrack,
        source: "itunes",
      },
      { headers }
    );
  }

  return NextResponse.json(
    { preview: null, track: null, source: null },
    { status: 404, headers }
  );
}
