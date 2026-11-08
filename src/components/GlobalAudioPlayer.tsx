"use client";

import React, { useRef, useEffect, useState } from "react";
import { useMusic } from "@/context/MusicContext";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  Activity,
  Radio,
} from "lucide-react";
import Link from "next/link";
import { RedScribble } from "./BlimpDecorations";

export default function GlobalAudioPlayer() {
  const { currentTrack, currentAlbum, isPlaying, togglePlay, pauseTrack } =
    useMusic();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying && currentTrack?.preview) {
      audioRef.current.play().catch((err) => {
        console.warn("Audio playback interrupted or blocked:", err);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    if (audioRef.current && currentTrack?.preview) {
      audioRef.current.src = currentTrack.preview;
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.play().catch((err) => console.warn(err));
    }
  }, [currentTrack]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      if (audioRef.current.duration) {
        setDuration(audioRef.current.duration);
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
    if (val === 0) setIsMuted(true);
    else setIsMuted(false);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.volume = volume;
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (!currentTrack || !currentAlbum) return null;

  return (
    <aside
      aria-label="Audio Preview Player Deck"
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#0e0e0e] border-t-2 border-[#ea0f32] text-white px-4 py-2.5 shadow-2xl font-mono"
    >
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => pauseTrack()}
      />

      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Thumbnail & Spec details */}
        <div className="flex items-center gap-3 w-full md:w-1/3 min-w-0">
          <Link
            href={`/album/${currentAlbum.id}`}
            className="crops-f relative h-10 w-10 flex-shrink-0 bg-[#000] border border-[#333]"
          >
            <img
              src={currentAlbum.cover_small || currentAlbum.cover}
              alt={currentAlbum.title}
              className="h-full w-full object-cover"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase truncate">
              <span className="text-[#ea0f32] animate-pulse">●</span>
              <span className="truncate">{currentTrack.title}</span>
            </div>
            <div className="text-[10px] text-[#777] uppercase truncate">
              <span>{currentAlbum.artist.name}</span>
              <span className="mx-1">//</span>
              <span className="text-[#555]">{currentAlbum.title}</span>
            </div>
          </div>
        </div>

        {/* Center: Play Control & Timecode */}
        <div className="flex flex-col items-center w-full md:w-1/3 max-w-lg">
          <div className="flex items-center gap-4 mb-1">
            <button
              onClick={togglePlay}
              className="flex h-8 w-8 items-center justify-center bg-[#ea0f32] hover:bg-[#ff1a35] text-white transition active:scale-95"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <span className="text-[10px] font-bold text-[#ea0f32] uppercase tracking-wider bg-[#ea0f32]/10 border border-[#ea0f32]/30 px-2 py-0.5">
              30s Public Waveform
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full text-[10px] text-[#888]">
            <span className="w-10 text-right">{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={duration || 30}
              step="0.1"
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1 bg-[#262626] rounded-none appearance-none cursor-pointer accent-[#ea0f32]"
            />
            <span className="w-10">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right: Volume & Dismiss Deck */}
        <div className="hidden md:flex items-center justify-end gap-4 w-1/3 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="text-[#888] hover:text-white transition"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-[#ea0f32]" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-16 h-1 bg-[#262626] rounded-none appearance-none cursor-pointer accent-[#ea0f32]"
            />
          </div>

          <button
            onClick={() => pauseTrack()}
            className="text-[#777] hover:text-white p-1 hover:bg-[#202020] transition border border-[#262626]"
            title="Dismiss deck"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
