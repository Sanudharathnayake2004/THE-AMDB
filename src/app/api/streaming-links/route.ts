import { NextRequest, NextResponse } from "next/server";

interface StreamingLinkResult {
  url: string;
  exact: boolean;
}

interface StreamingLinksPayload {
  spotify: StreamingLinkResult;
  appleMusic: StreamingLinkResult;
  deezer: StreamingLinkResult;
}

interface ITunesAlbumResult {
  wrapperType?: string;
  collectionViewUrl?: string;
  artistName?: string;
  collectionName?: string;
}

// Verified direct Spotify album URLs for featured classics (used when Spotify API credentials aren't configured)
const KNOWN_SPOTIFY_ALBUMS: Record<string, string> = {
  "12114240": "https://open.spotify.com/album/4LH4d3cOWNNsVw41Gqt2kv", // Dark Side of the Moon
  "302127": "https://open.spotify.com/album/2noRn2Aes5aoNVsU6iWThc", // Discovery
  "96126": "https://open.spotify.com/album/2ANVost0y2y52ema1E9xAZ", // Thriller
  "112126942": "https://open.spotify.com/album/0ETFjACtuP2ADo6LFhL6HN", // Abbey Road
  "6237061": "https://open.spotify.com/album/1bt6q2SruMsBtcerNVtpZB", // Rumours
  "14879699": "https://open.spotify.com/album/6dVIqQ8qmQ5GBnJ9shOYGE", // OK Computer
  "9896728": "https://open.spotify.com/album/7ycBtnsMtyVbbwTfJwRjSP", // To Pimp a Butterfly
  "1262014": "https://open.spotify.com/album/2guirTSEqLizK7j9i1MTTZ", // Nevermind
};

// Simple in-memory Spotify Client Credentials token cache
let cachedSpotifyToken: { token: string; expiresAt: number } | null = null;

async function getSpotifyAccessToken(): Promise<string | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  if (cachedSpotifyToken && Date.now() < cachedSpotifyToken.expiresAt - 60_000) {
    return cachedSpotifyToken.token;
  }

  try {
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!res.ok) return null;
    const data = await res.json();
    if (data.access_token) {
      cachedSpotifyToken = {
        token: data.access_token,
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
      };
      return data.access_token;
    }
  } catch (err) {
    console.error("Spotify token error:", err);
  }
  return null;
}

async function resolveAppleMusicLink(
  upc: string,
  artist: string,
  title: string
): Promise<StreamingLinkResult> {
  // 1. Exact UPC barcode lookup via Apple's free iTunes Lookup API
  if (upc) {
    const upcCandidates = [upc];
    if (upc.startsWith("0") && upc.length === 13) {
      upcCandidates.push(upc.slice(1));
    } else if (upc.length === 12) {
      upcCandidates.push(`0${upc}`);
    }

    for (const code of upcCandidates) {
      try {
        const res = await fetch(
          `https://itunes.apple.com/lookup?upc=${encodeURIComponent(code)}&entity=album`,
          { next: { revalidate: 86400 } }
        );
        if (res.ok) {
          const data = (await res.json()) as { results?: ITunesAlbumResult[] };
          const match = data.results?.find(
            (r) => r.collectionViewUrl && r.wrapperType === "collection"
          );
          if (match?.collectionViewUrl) {
            return { url: match.collectionViewUrl, exact: true };
          }
        }
      } catch {
        // continue to fallback
      }
    }
  }

  // 2. Artist + Album title search via iTunes Search API
  if (artist || title) {
    try {
      const term = `${artist} ${title}`.trim();
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=album&limit=6`,
        { next: { revalidate: 86400 } }
      );
      if (res.ok) {
        const data = (await res.json()) as { results?: ITunesAlbumResult[] };
        const normArtist = artist.toLowerCase();
        const normTitle = title.toLowerCase().replace(/\s*\(.*?\)\s*/g, "").trim();

        const exactMatch = (data.results || []).find((r) => {
          const rArtist = String(r.artistName || "").toLowerCase();
          const rTitle = String(r.collectionName || "").toLowerCase();
          return (
            r.collectionViewUrl &&
            (rArtist.includes(normArtist) || normArtist.includes(rArtist)) &&
            (rTitle.includes(normTitle) || normTitle.includes(rTitle))
          );
        });

        if (exactMatch?.collectionViewUrl) {
          return { url: exactMatch.collectionViewUrl, exact: true };
        }
      }
    } catch {
      // continue to search URL fallback
    }
  }

  return {
    url: `https://music.apple.com/us/search?term=${encodeURIComponent(`${artist} ${title}`.trim())}`,
    exact: false,
  };
}

async function resolveSpotifyLink(
  albumId: string,
  upc: string,
  artist: string,
  title: string
): Promise<StreamingLinkResult> {
  // 1. Optional Spotify Web API lookup if SPOTIFY_CLIENT_ID / SECRET are configured
  const token = await getSpotifyAccessToken();
  if (token) {
    const queries: string[] = [];
    if (upc) queries.push(`upc:${upc}`);
    if (artist && title) queries.push(`album:${title} artist:${artist}`);

    for (const q of queries) {
      try {
        const res = await fetch(
          `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=album&limit=1`,
          {
            headers: { Authorization: `Bearer ${token}` },
            next: { revalidate: 86400 },
          }
        );
        if (res.ok) {
          const data = await res.json();
          const url = data.albums?.items?.[0]?.external_urls?.spotify;
          if (url) {
            return { url, exact: true };
          }
        }
      } catch {
        // try next query
      }
    }
  }

  // 2. Known verified direct links for featured catalog classics
  if (albumId && KNOWN_SPOTIFY_ALBUMS[albumId]) {
    return { url: KNOWN_SPOTIFY_ALBUMS[albumId], exact: true };
  }

  // 3. Direct Spotify album search deep link (works without API keys)
  const queryText = `${artist} ${title}`.trim();
  return {
    url: `https://open.spotify.com/search/${encodeURIComponent(queryText)}/albums`,
    exact: false,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const albumId = searchParams.get("id") || "";
  const upc = searchParams.get("upc") || "";
  const artist = searchParams.get("artist") || "";
  const title = searchParams.get("title") || "";
  const deezerUrl =
    searchParams.get("deezerUrl") ||
    (albumId ? `https://www.deezer.com/album/${albumId}` : "https://www.deezer.com");

  const [appleMusic, spotify] = await Promise.all([
    resolveAppleMusicLink(upc, artist, title),
    resolveSpotifyLink(albumId, upc, artist, title),
  ]);

  const payload: StreamingLinksPayload = {
    spotify,
    appleMusic,
    deezer: { url: deezerUrl, exact: Boolean(albumId) },
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200",
    },
  });
}
