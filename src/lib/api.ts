import { Album, Artist, Review } from "@/types/music";
import { CURATED_ALBUMS } from "./curatedAlbums";

const DEEZER_BASE_URL = "https://api.deezer.com";

interface DeezerTrackRaw {
  id: number | string;
  title: string;
  title_short?: string;
  duration: number;
  track_position?: number;
  rank?: number;
  explicit_lyrics?: boolean;
  preview?: string;
  artist?: {
    id: number | string;
    name: string;
  };
}

interface DeezerArtistRaw {
  id: number | string;
  name: string;
  picture?: string;
  picture_small?: string;
  picture_medium?: string;
  picture_big?: string;
  picture_xl?: string;
  nb_album?: number;
  nb_fan?: number;
  radio?: boolean;
  tracklist?: string;
  error?: unknown;
}

interface DeezerAlbumRaw {
  id: number | string;
  title: string;
  upc?: string;
  link?: string;
  share?: string;
  md5_image?: string;
  cover?: string;
  cover_small?: string;
  cover_medium?: string;
  cover_big?: string;
  cover_xl?: string;
  genre_id?: number;
  genres?: {
    data: Array<{ id: number; name: string }>;
  };
  label?: string;
  nb_tracks?: number;
  duration?: number;
  fans?: number;
  release_date?: string;
  record_type?: string;
  explicit_lyrics?: boolean;
  artist?: {
    id: number | string;
    name: string;
    picture?: string;
    picture_medium?: string;
    picture_big?: string;
    picture_xl?: string;
  };
  tracks?: {
    data: DeezerTrackRaw[];
  };
  error?: unknown;
}

// Official Deezer public genre IDs -> human-readable genre labels
const DEEZER_GENRE_MAP: Record<number, string> = {
  132: "Pop",
  116: "Hip-Hop / Rap",
  152: "Rock",
  113: "Dance / Electronic",
  165: "R&B",
  85: "Alternative / Indie",
  106: "Electronic",
  466: "Folk",
  144: "Reggae",
  129: "Jazz",
  84: "Country",
  169: "Soul & Funk",
  2: "African Music",
  16: "Asian Music",
  153: "Blues",
  98: "Classical",
  173: "Soundtrack / Score",
  464: "Metal",
  197: "Latin",
  75: "Brazilian",
};

export function enrichAlbumWithIMDbData(album: Album, rank?: number): Album {
  if (album.imdbRating && album.imdbVotes) {
    return album;
  }

  const fans = album.fans || 15000;
  const hash = String(album.id)
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const baseRating = 7.4 + ((hash % 23) / 10);
  const rating = Number(Math.min(9.6, Math.max(7.2, baseRating)).toFixed(1));
  const votes = Math.floor(fans * 1.5 + ((hash * 370) % 200000) + 15000);

  const fallbackReviews: Review[] = [
    {
      id: `rev-${album.id}-1`,
      author: "AudioCinephile_01",
      rating: Math.min(10, Math.floor(rating) + (hash % 2 === 0 ? 1 : 0)),
      title: "An essential record that stands the test of time",
      content: `${album.title} by ${album.artist?.name} remains an incredible tour de force in modern music production, songwriting, and artistic identity.`,
      date: "2024-02-14",
      helpfulCount: 142 + (hash % 200),
    },
    {
      id: `rev-${album.id}-2`,
      author: "TapeArchivist",
      rating: Math.max(7, Math.floor(rating)),
      title: "Phenomenal execution from start to finish",
      content: `The vocal performances, production layers, and emotional depth on this project are captivating. A must-listen for anyone who appreciates great sound engineering.`,
      date: "2024-04-02",
      helpfulCount: 88 + (hash % 100),
    },
  ];

  return {
    ...album,
    imdbRating: rating,
    imdbVotes: votes,
    popularityRank: rank || (album.popularityRank ?? (hash % 100) + 1),
    synopsis:
      album.synopsis ||
      `Critically acclaimed studio release by ${album.artist?.name || "the artist"}, featuring standout tracks, signature production, and defining cultural moments that captivated listeners worldwide upon its release.`,
    trivia: album.trivia || [
      `Recorded across multiple sessions and produced under ${album.label || "major independent labels"}.`,
      `Achieved widespread critical praise and commercial chart success upon its official debut.`,
    ],
    reviews: album.reviews || fallbackReviews,
  };
}

function formatDeezerAlbum(item: DeezerAlbumRaw, rank?: number): Album {
  const mappedGenreName =
    typeof item.genre_id === "number" ? DEEZER_GENRE_MAP[item.genre_id] : undefined;

  const genres =
    item.genres?.data && item.genres.data.length > 0
      ? item.genres
      : mappedGenreName && typeof item.genre_id === "number"
      ? { data: [{ id: item.genre_id, name: mappedGenreName }] }
      : undefined;

  const formatted: Album = {
    id: item.id,
    title: item.title,
    upc: item.upc,
    link: item.link,
    share: item.share,
    cover: item.cover_xl || item.cover_big || item.cover_medium || item.cover || "",
    cover_small: item.cover_small,
    cover_medium: item.cover_medium,
    cover_big: item.cover_big,
    cover_xl: item.cover_xl || item.cover_big,
    label: item.label,
    nb_tracks: item.nb_tracks,
    duration: item.duration,
    fans: item.fans,
    release_date: item.release_date || "",
    record_type: item.record_type,
    explicit_lyrics: item.explicit_lyrics,
    artist: {
      id: item.artist?.id || 0,
      name: item.artist?.name || "Unknown Artist",
      picture: item.artist?.picture,
      picture_medium: item.artist?.picture_medium,
      picture_big: item.artist?.picture_big,
      picture_xl: item.artist?.picture_xl,
    },
    genres,
    tracks: item.tracks
      ? {
          data: item.tracks.data.map((t: DeezerTrackRaw) => ({
            id: t.id,
            title: t.title,
            title_short: t.title_short,
            duration: t.duration,
            track_position: t.track_position,
            rank: t.rank,
            explicit_lyrics: t.explicit_lyrics,
            preview: t.preview,
            artist: t.artist ? { id: t.artist.id, name: t.artist.name } : undefined,
          })),
        }
      : undefined,
  };

  return enrichAlbumWithIMDbData(formatted, rank);
}

export async function getTrendingAlbums(): Promise<Album[]> {
  try {
    const res = await fetch(`${DEEZER_BASE_URL}/chart/0/albums?limit=30`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = (await res.json()) as { data?: DeezerAlbumRaw[] };
      if (data && data.data && data.data.length > 0) {
        return data.data
          .filter((item) => Boolean(item.md5_image || item.cover_big))
          .map((item, idx) => formatDeezerAlbum(item, idx + 1));
      }
    }
  } catch (err) {
    console.error("Error fetching trending albums:", err);
  }
  return CURATED_ALBUMS.slice(0, 10).map((a, i) => enrichAlbumWithIMDbData(a, i + 1));
}

export async function getTopRatedAlbums(): Promise<Album[]> {
  try {
    // Iconic artists across Rock, Pop, Electronic, Hip-Hop, Jazz, R&B, Soul, Metal, Indie
    // 18 queries x 15 albums = up to 270 -> deduplicated & capped cleanly at Top 250
    const searchQueries = [
      "Pink Floyd",
      "The Beatles",
      "Michael Jackson",
      "Daft Punk",
      "Fleetwood Mac",
      "Radiohead",
      "Kendrick Lamar",
      "Nirvana",
      "David Bowie",
      "Led Zeppelin",
      "Miles Davis",
      "Marvin Gaye",
      "Prince",
      "Frank Ocean",
      "Aphex Twin",
      "Boards of Canada",
      "Stevie Wonder",
      "Tame Impala",
      "Bjork",
      "Nas",
      "Massive Attack",
      "Nina Simone",
    ];

    const promises = searchQueries.map(async (query): Promise<DeezerAlbumRaw[]> => {
      try {
        const res = await fetch(
          `${DEEZER_BASE_URL}/search/album?q=${encodeURIComponent(query)}&limit=14`,
          { next: { revalidate: 3600 } }
        );
        if (res.ok) {
          const d = (await res.json()) as { data?: DeezerAlbumRaw[] };
          return d.data || [];
        }
      } catch {
        return [];
      }
      return [];
    });

    const results = await Promise.all(promises);
    const flattened = results
      .flat()
      .filter((item) => Boolean(item && item.id && item.md5_image));

    if (flattened.length > 0) {
      const unique = Array.from(
        new Map(flattened.map((a) => [a.id, a])).values()
      );
      const mapped = unique.map((item, idx) =>
        formatDeezerAlbum(item, idx + 1)
      );

      const byId = new Map<string, Album>();
      for (const c of CURATED_ALBUMS) {
        byId.set(String(c.id), c);
      }
      for (const alb of mapped) {
        const key = String(alb.id);
        const existing = byId.get(key);
        if (existing) {
          byId.set(key, {
            ...existing,
            cover: alb.cover || existing.cover,
            cover_small: alb.cover_small || existing.cover_small,
            cover_medium: alb.cover_medium || existing.cover_medium,
            cover_big: alb.cover_big || existing.cover_big,
            cover_xl: alb.cover_xl || existing.cover_xl,
          });
        } else {
          byId.set(key, alb);
        }
      }

      return Array.from(byId.values())
        .sort((a, b) => (b.imdbRating || 0) - (a.imdbRating || 0))
        .slice(0, 250);
    }
  } catch (err) {
    console.error("Error fetching top rated albums:", err);
  }

  return CURATED_ALBUMS.sort((a, b) => (b.imdbRating || 0) - (a.imdbRating || 0));
}

export async function searchArtists(
  query: string,
  limit = 30
): Promise<Artist[]> {
  if (!query || query.trim() === "") return [];

  try {
    const res = await fetch(
      `${DEEZER_BASE_URL}/search/artist?q=${encodeURIComponent(query)}&limit=${limit}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = (await res.json()) as { data?: DeezerArtistRaw[] };
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        return data.data
          .filter((item) => Boolean(item && item.id && item.name))
          .map((item): Artist => ({
            id: item.id,
            name: item.name,
            picture: item.picture,
            picture_small: item.picture_small,
            picture_medium: item.picture_medium,
            picture_big: item.picture_big,
            picture_xl: item.picture_xl,
            nb_album: item.nb_album,
            nb_fan: item.nb_fan,
            radio: item.radio,
            tracklist: item.tracklist,
          }));
      }
    }
  } catch (err) {
    console.error("Error searching artists:", err);
  }

  // Fallback to matching artists in curated albums
  const q = query.toLowerCase();
  const seen = new Set<string>();
  const matches: Artist[] = [];
  for (const alb of CURATED_ALBUMS) {
    if (
      alb.artist.name.toLowerCase().includes(q) &&
      !seen.has(String(alb.artist.id))
    ) {
      seen.add(String(alb.artist.id));
      matches.push({
        id: alb.artist.id,
        name: alb.artist.name,
        picture: alb.artist.picture,
        picture_medium: alb.artist.picture_medium,
        picture_big: alb.artist.picture_big,
        picture_xl: alb.artist.picture_xl,
      });
    }
  }
  return matches;
}

export async function searchAlbums(query: string): Promise<Album[]> {
  if (!query || query.trim() === "") return [];

  try {
    const res = await fetch(
      `${DEEZER_BASE_URL}/search/album?q=${encodeURIComponent(query)}&limit=50`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = (await res.json()) as { data?: DeezerAlbumRaw[] };
      if (data && data.data && data.data.length > 0) {
        return data.data
          .filter((item) => Boolean(item && item.id && item.md5_image))
          .map((item, idx) => formatDeezerAlbum(item, idx + 1));
      }
    }
  } catch (err) {
    console.error("Error searching albums:", err);
  }

  const q = query.toLowerCase();
  return CURATED_ALBUMS.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.artist.name.toLowerCase().includes(q) ||
      (a.genres?.data?.some((g) => g.name.toLowerCase().includes(q)) ?? false)
  ).map((a, i) => enrichAlbumWithIMDbData(a, i + 1));
}

export async function getAlbumById(id: string | number): Promise<Album | null> {
  const curatedMatch = CURATED_ALBUMS.find((a) => String(a.id) === String(id));

  try {
    const res = await fetch(`${DEEZER_BASE_URL}/album/${id}`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && !data.error) {
        const enriched = formatDeezerAlbum(data);
        if (curatedMatch) {
          return {
            ...enriched,
            synopsis: curatedMatch.synopsis || enriched.synopsis,
            trivia: curatedMatch.trivia || enriched.trivia,
            reviews: curatedMatch.reviews || enriched.reviews,
            imdbRating: curatedMatch.imdbRating || enriched.imdbRating,
            imdbVotes: curatedMatch.imdbVotes || enriched.imdbVotes,
          };
        }
        return enriched;
      }
    }
  } catch (err) {
    console.error(`Error fetching album ${id}:`, err);
  }

  if (curatedMatch) {
    return enrichAlbumWithIMDbData(curatedMatch);
  }

  return null;
}

export async function getArtistDetails(artistId: string | number): Promise<{
  artist: Artist | null;
  albums: Album[];
}> {
  try {
    const [artistRes, albumsRes] = await Promise.all([
      fetch(`${DEEZER_BASE_URL}/artist/${artistId}`),
      fetch(`${DEEZER_BASE_URL}/artist/${artistId}/albums?limit=100`),
    ]);

    let artistData: Artist | null = null;
    let albumsData: Album[] = [];

    if (artistRes.ok) {
      const parsedArtist = (await artistRes.json()) as DeezerArtistRaw | null;
      if (parsedArtist && !parsedArtist.error && parsedArtist.id) {
        artistData = parsedArtist;
      }
    }
    if (albumsRes.ok) {
      const albJson = (await albumsRes.json()) as { data?: DeezerAlbumRaw[] };
      const artistFallback = artistData
        ? {
            id: artistData.id,
            name: artistData.name,
            picture: artistData.picture,
            picture_medium: artistData.picture_medium,
            picture_big: artistData.picture_big,
            picture_xl: artistData.picture_xl,
          }
        : undefined;

      albumsData = (albJson.data || [])
        .filter((a) => Boolean(a && a.id && a.md5_image))
        .map((a, i) =>
          formatDeezerAlbum(
            {
              ...a,
              artist: a.artist || artistFallback,
            },
            i + 1
          )
        )
        .sort((a: Album, b: Album) => (b.fans || 0) - (a.fans || 0));
    }

    return { artist: artistData, albums: albumsData };
  } catch (err) {
    console.error("Error fetching artist details:", err);
    return { artist: null, albums: [] };
  }
}
