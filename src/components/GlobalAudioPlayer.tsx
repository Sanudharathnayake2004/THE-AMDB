"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { useMusic } from "@/context/MusicContext";
import Link from "next/link";
import { X } from "lucide-react";

export default function GlobalAudioPlayer() {
  const {
    currentTrack,
    currentAlbum,
    isPlaying,
    isLoadingPreview,
    audioError,
    pauseTrack,
    togglePlay,
    closePlayer,
    updateCurrentTrackPreview,
    setAudioError,
  } = useMusic();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string>("");
  const isRefreshingRef = useRef<boolean>(false);
  const retriedKeysRef = useRef<Set<string>>(new Set());

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);

  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  const currentTrackRef = useRef(currentTrack);
  const currentAlbumRef = useRef(currentAlbum);

  useEffect(() => {
    volumeRef.current = volume;
    isMutedRef.current = isMuted;
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    currentTrackRef.current = currentTrack;
    currentAlbumRef.current = currentAlbum;
  }, [currentTrack, currentAlbum]);

  const handleClose = useCallback(() => {
    loadedSrcRef.current = "";
    isRefreshingRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
    }
    setCurrentTime(0);
    setDuration(30);
    closePlayer();
  }, [closePlayer]);

  const refreshAndRetryPreview = useCallback(async () => {
    const track = currentTrackRef.current;
    const album = currentAlbumRef.current;
    if (!track || !album || isRefreshingRef.current) return;

    const retryKey = `${album.id}:${track.id}`;
    if (retriedKeysRef.current.has(retryKey)) {
      pauseTrack();
      setAudioError("PREVIEW UNAVAILABLE FOR THIS TRACK");
      return;
    }

    retriedKeysRef.current.add(retryKey);
    isRefreshingRef.current = true;

    const failedSrc = loadedSrcRef.current;
    const params = new URLSearchParams({
      albumId: String(album.id),
      trackId: String(track.id),
      artist: album.artist?.name || "",
      title: album.title || "",
      trackTitle: track.title || "",
    });

    try {
      const res = await fetch(`/api/preview?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { preview?: string | null };
        if (
          data.preview &&
          data.preview !== failedSrc &&
          currentTrackRef.current?.id === track.id
        ) {
          isRefreshingRef.current = false;
          updateCurrentTrackPreview(data.preview);
          return;
        }
      }
    } catch (err) {
      console.error("Preview refresh failed:", err);
    }

    isRefreshingRef.current = false;
    if (currentTrackRef.current?.id === track.id) {
      pauseTrack();
      setAudioError("PREVIEW UNAVAILABLE FOR THIS TRACK");
    }
  }, [pauseTrack, setAudioError, updateCurrentTrackPreview]);

  // Single atomic effect: load src first, then sync play/pause state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextSrc = currentTrack?.preview || "";

    if (!nextSrc) {
      if (loadedSrcRef.current) {
        loadedSrcRef.current = "";
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      }
      return;
    }

    if (loadedSrcRef.current !== nextSrc || !audio.getAttribute("src")) {
      loadedSrcRef.current = nextSrc;
      setCurrentTime(0);
      setDuration(30);
      audio.src = nextSrc;
      audio.currentTime = 0;
      audio.volume = isMutedRef.current ? 0 : volumeRef.current;
      audio.load();
    }

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err: unknown) => {
          const errorName = err instanceof Error ? err.name : "";
          if (errorName === "AbortError") {
            return;
          }
          if (errorName === "NotAllowedError") {
            pauseTrack();
            setAudioError("CLICK PLAY TO START PREVIEW");
            return;
          }
          void refreshAndRetryPreview();
        });
      }
    } else {
      audio.pause();
    }
  }, [
    currentTrack?.id,
    currentTrack?.preview,
    isPlaying,
    pauseTrack,
    refreshAndRetryPreview,
    setAudioError,
  ]);

  const handleAudioError = () => {
    if (!audioRef.current?.getAttribute("src") || !loadedSrcRef.current) {
      return;
    }
    void refreshAndRetryPreview();
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const t = audioRef.current.currentTime;
      if (t >= 30) {
        handleClose();
        return;
      }
      setCurrentTime(t);
      if (
        Number.isFinite(audioRef.current.duration) &&
        audioRef.current.duration > 0
      ) {
        setDuration(Math.min(30, audioRef.current.duration));
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current && loadedSrcRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (!currentTrack || !currentAlbum) return null;

  const canPlay = Boolean(currentTrack.preview) && !isLoadingPreview;

  return (
    <aside
      aria-label="Audio Preview Player"
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#121212] text-[#c1c1bd] border-t border-[#2a2a26] px-4 sm:px-6 py-2.5 font-mono text-[11px] uppercase"
    >
      <audio
        ref={audioRef}
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleClose}
        onError={handleAudioError}
      />

      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Track Info */}
        <div className="flex items-center gap-3 w-full md:w-1/3 min-w-0">
          <Link href={`/album/${currentAlbum.id}`} className="flex-shrink-0">
            <img
              src={currentAlbum.cover_small || currentAlbum.cover}
              alt={currentAlbum.title}
              className="w-9 h-9 object-cover block"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[#e9e9e6] font-bold truncate">
              <span className="truncate">{currentTrack.title}</span>
            </div>
            {audioError ? (
              <div className="text-[10px] text-[#ea0f32] truncate">
                {audioError}
              </div>
            ) : (
              <div className="text-[10px] text-[#888882] truncate">
                {currentAlbum.artist.name} – {currentAlbum.title}
              </div>
            )}
          </div>
        </div>

        {/* Scrubber & Play/Pause */}
        <div className="flex items-center gap-3 w-full md:w-1/3">
          <button
            type="button"
            disabled={!canPlay}
            onClick={togglePlay}
            className="px-2.5 py-1 bg-[#ea0f32] text-white font-bold hover:bg-[#ff1c3f] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer flex-shrink-0"
          >
            {isLoadingPreview
              ? "LOADING..."
              : isPlaying
              ? "❚❚ PAUSE"
              : "▶ PLAY"}
          </button>

          <span className="text-[10px] w-9 text-right flex-shrink-0">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min="0"
            max={duration || 30}
            step="0.1"
            value={currentTime}
            disabled={!canPlay}
            onChange={handleSeek}
            className="flex-1 h-1 bg-[#2a2a28] appearance-none cursor-pointer disabled:cursor-not-allowed accent-[#ea0f32]"
          />
          <span className="text-[10px] w-9 flex-shrink-0">
            {formatTime(duration)}
          </span>
        </div>

        {/* Volume & Dismiss */}
        <div className="flex items-center justify-end gap-4 w-full md:w-1/3">
          <div className="hidden md:flex items-center gap-2">
            <span className="text-[10px] text-[#777]">VOL</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-16 h-1 bg-[#2a2a28] appearance-none cursor-pointer accent-[#c1c1bd]"
            />
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close audio player"
            title="Close"
            className="p-1 text-[#888] hover:text-[#e9e9e6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
