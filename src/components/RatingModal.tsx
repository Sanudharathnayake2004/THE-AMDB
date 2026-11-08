"use client";

import React, { useState } from "react";
import { useMusic } from "@/context/MusicContext";
import { RedScribble } from "@/components/BlimpDecorations";
import { Star, X, Check } from "lucide-react";

const RATING_LABELS: Record<number, string> = {
  1: "Appalling // 01",
  2: "Unbearable // 02",
  3: "Subpar // 03",
  4: "Flawed // 04",
  5: "Average // 05",
  6: "Decent // 06",
  7: "Commendable // 07",
  8: "Excellent // 08",
  9: "Outstanding // 09",
  10: "Masterpiece // 10",
};

export default function RatingModal() {
  const {
    ratingModalOpen,
    ratingTargetAlbum,
    closeRatingModal,
    rateAlbum,
    getUserRating,
  } = useMusic();

  const [hoverRating, setHoverRating] = useState<number | null>(null);

  if (!ratingModalOpen || !ratingTargetAlbum) return null;

  const currentRating = getUserRating(ratingTargetAlbum.id) || 0;
  const activeRating = hoverRating !== null ? hoverRating : currentRating;

  const handleSelect = (r: number) => {
    rateAlbum(ratingTargetAlbum.id, r);
    setTimeout(() => {
      closeRatingModal();
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-150 font-mono">
      <div className="relative w-full max-w-md bg-[#111111] border-2 border-[#ea0f32] p-6 shadow-2xl text-center">
        {/* Dismiss Button */}
        <button
          onClick={closeRatingModal}
          className="absolute top-4 right-4 p-1 text-[#888] hover:text-white transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Spec */}
        <div className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider text-[#ea0f32] font-bold mb-2">
          <RedScribble />
          <span>REGISTER USER RATING // TELEMETRY</span>
        </div>

        <h3 className="text-xl font-black uppercase text-white font-sans line-clamp-1">
          {ratingTargetAlbum.title}
        </h3>
        <p className="text-xs text-[#888] mb-6">
          ARTIST: {ratingTargetAlbum.artist?.name}
        </p>

        {/* 10 Stars Row */}
        <div className="flex justify-center items-center gap-1.5 mb-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
            const isFilled = star <= activeRating;
            return (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
                onClick={() => handleSelect(star)}
                className="p-1 transition transform hover:scale-125 focus:outline-none"
                title={`${star}/10`}
              >
                <Star
                  className={`w-6 h-6 transition-colors ${
                    isFilled
                      ? "text-[#ea0f32] fill-[#ea0f32]"
                      : "text-[#333] hover:text-[#777]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Score Readout */}
        <div className="min-h-[44px] flex flex-col items-center justify-center border-y border-[#222] py-2 mb-6">
          {activeRating > 0 ? (
            <>
              <span className="text-2xl font-black text-white">
                {activeRating} <span className="text-xs text-[#777]">/ 10</span>
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#ea0f32]">
                {RATING_LABELS[activeRating]}
              </span>
            </>
          ) : (
            <span className="text-xs text-[#777] uppercase">
              [ HOVER OR CLICK 1 TO 10 STARS ]
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={closeRatingModal}
            className="flex-1 bg-[#1a1a1a] hover:bg-[#252525] py-2.5 text-xs uppercase font-bold text-[#aaa] transition border border-[#333]"
          >
            Cancel
          </button>
          <button
            disabled={activeRating === 0}
            onClick={() => handleSelect(activeRating)}
            className="flex-1 bg-[#ea0f32] hover:bg-[#ff1a35] py-2.5 text-xs uppercase font-black text-white disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Commit Rating</span>
          </button>
        </div>
      </div>
    </div>
  );
}
