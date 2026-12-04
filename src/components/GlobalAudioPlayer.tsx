"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { useMusic } from "@/context/MusicContext";
import Link from "next/link";
import { X } from "lucide-react";

export default function GlobalAudioPlayer() {
  const { currentTrack, currentAlbum, isPlaying, togglePlay, closePlayer } =
    useMusic();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);

  const handleClose = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
    }
    setCurrentTime(0);
    closePlayer();
  }, [closePlayer]);

  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying && currentTrack?.preview) {
      audioRef.current.play().catch((err) => {
        console.warn("Audio playback blocked:", err);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    if (audioRef.current && currentTrack?.preview) {
      setCurrentTime(0);
      audioRef.current.src = currentTrack.preview;
      audioRef.current.currentTime = 0;
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.play().catch((err) => console.warn(err));
    }
  }, [currentTrack]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const t = audioRef.current.currentTime;
      if (t >= 30) {
        handleClose();
        return;
      }
      setCurrentTime(t);
      if (audioRef.current.duration) {
        setDuration(Math.min(30, audioRef.current.duration));
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
    setIsMuted(val === 0);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (!currentTrack || !currentAlbum) return null;

  return (
    <aside
      aria-label="Audio Preview Player"
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#121212] text-[#c1c1bd] border-t border-[#2a2a26] px-4 sm:px-6 py-2.5 font-mono text-[11px] uppercase"
    >
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleClose}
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
            <div className="text-[10px] text-[#888882] truncate">
              {currentAlbum.artist.name} – {currentAlbum.title}
            </div>
          </div>
        </div>

        {/* Scrubber & Play/Pause */}
        <div className="flex items-center gap-3 w-full md:w-1/3">
          <button
            type="button"
            onClick={togglePlay}
            className="px-2.5 py-1 bg-[#ea0f32] text-white font-bold hover:bg-[#ff1c3f] transition-colors cursor-pointer flex-shrink-0"
          >
            {isPlaying ? "❚❚ PAUSE" : "▶ PLAY"}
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
            onChange={handleSeek}
            className="flex-1 h-1 bg-[#2a2a28] appearance-none cursor-pointer accent-[#ea0f32]"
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
