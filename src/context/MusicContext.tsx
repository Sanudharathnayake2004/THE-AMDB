"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { Album, Track, Review } from "@/types/music";

export type StreamingService = "spotify" | "appleMusic" | "deezer";

interface MusicContextType {
  currentTrack: Track | null;
  currentAlbum: Album | null;
  isPlaying: boolean;
  isLoadingPreview: boolean;
  audioError: string | null;
  playTrack: (track: Track, album: Album) => void;
  playAlbumPreview: (album: Album, preferredTrack?: Track) => Promise<void>;
  updateCurrentTrackPreview: (previewUrl: string) => void;
  setAudioError: (message: string | null) => void;
  pauseTrack: () => void;
  resumeTrack: () => void;
  togglePlay: () => void;
  closePlayer: () => void;

  preferredService: StreamingService;
  setPreferredService: (service: StreamingService) => void;

  watchlist: Album[];
  toggleWatchlist: (album: Album) => void;
  isInWatchlist: (albumId: string | number) => boolean;

  userRatings: Record<string, number>;
  ratedAlbums: Album[];
  rateAlbum: (albumId: string | number, rating: number, album?: Album) => void;
  removeRating: (albumId: string | number) => void;
  getUserRating: (albumId: string | number) => number | undefined;
  cacheRatedAlbum: (album: Album) => void;

  userReviews: Record<string, Review[]>;
  addUserReview: (
    albumId: string | number,
    review: Omit<Review, "id" | "date" | "helpfulCount">,
    album?: Album
  ) => void;
  getAlbumUserReviews: (albumId: string | number) => Review[];

  ratingModalOpen: boolean;
  ratingTargetAlbum: Album | null;
  openRatingModal: (album: Album) => void;
  closeRatingModal: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [currentAlbum, setCurrentAlbum] = useState<Album | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoadingPreview, setIsLoadingPreview] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const previewRequestIdRef = useRef(0);

  const [watchlist, setWatchlist] = useState<Album[]>([]);
  const [userRatings, setUserRatings] = useState<Record<string, number>>({});
  const [ratedAlbums, setRatedAlbums] = useState<Album[]>([]);
  const [userReviews, setUserReviews] = useState<Record<string, Review[]>>({});
  const [preferredService, setPreferredServiceState] =
    useState<StreamingService>("spotify");

  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [ratingTargetAlbum, setRatingTargetAlbum] = useState<Album | null>(null);

  useEffect(() => {
    try {
      const storedWatchlist = localStorage.getItem("amdb_watchlist");
      if (storedWatchlist) setWatchlist(JSON.parse(storedWatchlist));

      const storedRatings = localStorage.getItem("amdb_ratings");
      if (storedRatings) setUserRatings(JSON.parse(storedRatings));

      const storedRatedAlbums = localStorage.getItem("amdb_rated_albums");
      if (storedRatedAlbums) setRatedAlbums(JSON.parse(storedRatedAlbums));

      const storedReviews = localStorage.getItem("amdb_reviews");
      if (storedReviews) setUserReviews(JSON.parse(storedReviews));

      const storedService = localStorage.getItem("amdb_preferred_service");
      if (
        storedService === "spotify" ||
        storedService === "appleMusic" ||
        storedService === "deezer"
      ) {
        setPreferredServiceState(storedService);
      }
    } catch (e) {
      console.error("Failed to load local storage state:", e);
    }
  }, []);

  const toggleWatchlist = (album: Album) => {
    setWatchlist((prev) => {
      const exists = prev.some((a) => String(a.id) === String(album.id));
      const next = exists
        ? prev.filter((a) => String(a.id) !== String(album.id))
        : [...prev, album];
      try {
        localStorage.setItem("amdb_watchlist", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  const isInWatchlist = (albumId: string | number): boolean => {
    return watchlist.some((a) => String(a.id) === String(albumId));
  };

  const cacheRatedAlbum = (album: Album) => {
    setRatedAlbums((prev) => {
      const filtered = prev.filter((a) => String(a.id) !== String(album.id));
      const next = [album, ...filtered];
      try {
        localStorage.setItem("amdb_rated_albums", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  const rateAlbum = (albumId: string | number, rating: number, album?: Album) => {
    setUserRatings((prev) => {
      const next = { ...prev, [String(albumId)]: rating };
      try {
        localStorage.setItem("amdb_ratings", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });

    if (album) {
      cacheRatedAlbum(album);
    }
  };

  const removeRating = (albumId: string | number) => {
    const key = String(albumId);
    setUserRatings((prev) => {
      const next = { ...prev };
      delete next[key];
      try {
        localStorage.setItem("amdb_ratings", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });

    setRatedAlbums((prev) => {
      const next = prev.filter((a) => String(a.id) !== key);
      try {
        localStorage.setItem("amdb_rated_albums", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  const getUserRating = (albumId: string | number): number | undefined => {
    return userRatings[String(albumId)];
  };

  const addUserReview = (
    albumId: string | number,
    reviewData: Omit<Review, "id" | "date" | "helpfulCount">,
    album?: Album
  ) => {
    const newReview: Review = {
      ...reviewData,
      id: `user-rev-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      helpfulCount: 0,
    };

    setUserReviews((prev) => {
      const existing = prev[String(albumId)] || [];
      const next = {
        ...prev,
        [String(albumId)]: [newReview, ...existing],
      };
      try {
        localStorage.setItem("amdb_reviews", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });

    if (!userRatings[String(albumId)]) {
      rateAlbum(albumId, reviewData.rating, album);
    }
  };

  const getAlbumUserReviews = (albumId: string | number): Review[] => {
    return userReviews[String(albumId)] || [];
  };

  const playTrack = useCallback((track: Track, album: Album) => {
    previewRequestIdRef.current += 1;
    setIsLoadingPreview(false);
    setAudioError(null);
    setCurrentTrack(track);
    setCurrentAlbum(album);
    setIsPlaying(true);
  }, []);

  const playAlbumPreview = useCallback(
    async (album: Album, preferredTrack?: Track) => {
      const requestId = ++previewRequestIdRef.current;

      setAudioError(null);
      setIsLoadingPreview(true);
      setIsPlaying(false);
      setCurrentAlbum(album);
      setCurrentTrack({
        id: preferredTrack?.id ?? `loading-${album.id}`,
        title: preferredTrack?.title || album.title,
        duration: preferredTrack?.duration || 30,
      });

      const params = new URLSearchParams({
        albumId: String(album.id),
        artist: album.artist?.name || "",
        title: album.title || "",
      });
      if (preferredTrack?.id) {
        params.set("trackId", String(preferredTrack.id));
      }
      if (preferredTrack?.title) {
        params.set("trackTitle", preferredTrack.title);
      }

      try {
        const res = await fetch(`/api/preview?${params.toString()}`, {
          cache: "no-store",
        });

        if (previewRequestIdRef.current !== requestId) return;

        if (res.ok) {
          const data = (await res.json()) as {
            preview?: string | null;
            track?: Track | null;
          };
          if (data.preview) {
            const resolvedTrack: Track = data.track
              ? {
                  ...data.track,
                  id: preferredTrack?.id ?? data.track.id,
                  title: preferredTrack?.title || data.track.title,
                  preview: data.preview,
                }
              : {
                  id: preferredTrack?.id ?? `prev-${album.id}`,
                  title: preferredTrack?.title || album.title,
                  duration: preferredTrack?.duration || 30,
                  preview: data.preview,
                };

            setCurrentTrack(resolvedTrack);
            setIsLoadingPreview(false);
            setIsPlaying(true);
            return;
          }
        }

        setIsLoadingPreview(false);
        setIsPlaying(false);
        setAudioError("NO 30S PREVIEW AVAILABLE FOR THIS RELEASE");
      } catch (err) {
        console.error("Failed to fetch audio preview:", err);
        if (previewRequestIdRef.current !== requestId) return;
        setIsLoadingPreview(false);
        setIsPlaying(false);
        setAudioError("FAILED TO LOAD AUDIO PREVIEW");
      }
    },
    []
  );

  const updateCurrentTrackPreview = useCallback((previewUrl: string) => {
    setCurrentTrack((prev) =>
      prev ? { ...prev, preview: previewUrl } : prev
    );
    setAudioError(null);
  }, []);

  const pauseTrack = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const resumeTrack = useCallback(() => {
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    setAudioError(null);
    setIsPlaying((prev) => !prev);
  }, []);

  const closePlayer = useCallback(() => {
    previewRequestIdRef.current += 1;
    setIsPlaying(false);
    setIsLoadingPreview(false);
    setAudioError(null);
    setCurrentTrack(null);
    setCurrentAlbum(null);
  }, []);

  const setPreferredService = (service: StreamingService) => {
    setPreferredServiceState(service);
    try {
      localStorage.setItem("amdb_preferred_service", service);
    } catch (e) {
      console.error(e);
    }
  };

  const openRatingModal = (album: Album) => {
    setRatingTargetAlbum(album);
    setRatingModalOpen(true);
  };

  const closeRatingModal = () => {
    setRatingModalOpen(false);
    setRatingTargetAlbum(null);
  };

  return (
    <MusicContext.Provider
      value={{
        currentTrack,
        currentAlbum,
        isPlaying,
        isLoadingPreview,
        audioError,
        playTrack,
        playAlbumPreview,
        updateCurrentTrackPreview,
        setAudioError,
        pauseTrack,
        resumeTrack,
        togglePlay,
        closePlayer,
        preferredService,
        setPreferredService,
        watchlist,
        toggleWatchlist,
        isInWatchlist,
        userRatings,
        ratedAlbums,
        rateAlbum,
        removeRating,
        getUserRating,
        cacheRatedAlbum,
        userReviews,
        addUserReview,
        getAlbumUserReviews,
        ratingModalOpen,
        ratingTargetAlbum,
        openRatingModal,
        closeRatingModal,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error("useMusic must be used within a MusicProvider");
  }
  return context;
}
