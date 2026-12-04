"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Album, Track, Review } from "@/types/music";

interface MusicContextType {
  currentTrack: Track | null;
  currentAlbum: Album | null;
  isPlaying: boolean;
  playTrack: (track: Track, album: Album) => void;
  pauseTrack: () => void;
  resumeTrack: () => void;
  togglePlay: () => void;
  closePlayer: () => void;

  watchlist: Album[];
  toggleWatchlist: (album: Album) => void;
  isInWatchlist: (albumId: string | number) => boolean;

  userRatings: Record<string, number>;
  rateAlbum: (albumId: string | number, rating: number) => void;
  getUserRating: (albumId: string | number) => number | undefined;

  userReviews: Record<string, Review[]>;
  addUserReview: (albumId: string | number, review: Omit<Review, "id" | "date" | "helpfulCount">) => void;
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

  const [watchlist, setWatchlist] = useState<Album[]>([]);
  const [userRatings, setUserRatings] = useState<Record<string, number>>({});
  const [userReviews, setUserReviews] = useState<Record<string, Review[]>>({});

  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [ratingTargetAlbum, setRatingTargetAlbum] = useState<Album | null>(null);

  useEffect(() => {
    try {
      const storedWatchlist = localStorage.getItem("amdb_watchlist");
      if (storedWatchlist) setWatchlist(JSON.parse(storedWatchlist));

      const storedRatings = localStorage.getItem("amdb_ratings");
      if (storedRatings) setUserRatings(JSON.parse(storedRatings));

      const storedReviews = localStorage.getItem("amdb_reviews");
      if (storedReviews) setUserReviews(JSON.parse(storedReviews));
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

  const rateAlbum = (albumId: string | number, rating: number) => {
    setUserRatings((prev) => {
      const next = { ...prev, [String(albumId)]: rating };
      try {
        localStorage.setItem("amdb_ratings", JSON.stringify(next));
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
    reviewData: Omit<Review, "id" | "date" | "helpfulCount">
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
      rateAlbum(albumId, reviewData.rating);
    }
  };

  const getAlbumUserReviews = (albumId: string | number): Review[] => {
    return userReviews[String(albumId)] || [];
  };

  const playTrack = (track: Track, album: Album) => {
    setCurrentTrack(track);
    setCurrentAlbum(album);
    setIsPlaying(true);
  };

  const pauseTrack = () => {
    setIsPlaying(false);
  };

  const resumeTrack = () => {
    if (currentTrack) {
      setIsPlaying(true);
    }
  };

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const closePlayer = () => {
    setIsPlaying(false);
    setCurrentTrack(null);
    setCurrentAlbum(null);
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
        playTrack,
        pauseTrack,
        resumeTrack,
        togglePlay,
        closePlayer,
        watchlist,
        toggleWatchlist,
        isInWatchlist,
        userRatings,
        rateAlbum,
        getUserRating,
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
