"use client";

import React, { useState } from "react";
import { useMusic } from "@/context/MusicContext";

const RATING_LABELS: Record<number, string> = {
  1: "01 // APPALLING",
  2: "02 // UNBEARABLE",
  3: "03 // SUBPAR",
  4: "04 // FLAWED",
  5: "05 // AVERAGE",
  6: "06 // DECENT",
  7: "07 // GOOD",
  8: "08 // VERY GOOD",
  9: "09 // GREAT",
  10: "10 // MASTERPIECE",
};

export default function RatingModal() {
  const {
    ratingModalOpen,
    ratingTargetAlbum,
    closeRatingModal,
    rateAlbum,
    removeRating,
    getUserRating,
  } = useMusic();

  const [hoverRating, setHoverRating] = useState<number | null>(null);

  if (!ratingModalOpen || !ratingTargetAlbum) return null;

  const currentRating = getUserRating(ratingTargetAlbum.id) || 0;
  const activeRating = hoverRating !== null ? hoverRating : currentRating;

  const handleSelect = (r: number) => {
    rateAlbum(ratingTargetAlbum.id, r, ratingTargetAlbum);
    setTimeout(() => {
      closeRatingModal();
    }, 180);
  };

  const handleClear = () => {
    removeRating(ratingTargetAlbum.id);
    closeRatingModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 font-mono">
      <div className="crops-f crops-f--light relative w-full max-w-md bg-[#121212] text-[#c1c1bd] p-6 sm:p-8 text-center">
        <button
          type="button"
          onClick={closeRatingModal}
          className="absolute top-4 right-4 text-[11px] uppercase text-[#777] hover:text-[#e9e9e6] cursor-pointer"
        >
          [ ESC ]
        </button>

        <div className="flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.08em] text-[#ea0f32] mb-4">
          <span>RATE RELEASE</span>
        </div>

        <h3 className="display-black text-2xl text-[#e9e9e6] leading-tight mb-1">
          {ratingTargetAlbum.title}
        </h3>
        <p className="text-[11px] uppercase text-[#888882] mb-6">
          {ratingTargetAlbum.artist?.name}
        </p>

        {/* 1–10 Numeric Star Grid */}
        <div className="grid grid-cols-10 gap-1 mb-5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
            const isFilled = num <= activeRating;
            return (
              <button
                key={num}
                type="button"
                onMouseEnter={() => setHoverRating(num)}
                onMouseLeave={() => setHoverRating(null)}
                onClick={() => handleSelect(num)}
                className={`py-2 text-xs font-bold border transition-colors cursor-pointer ${
                  isFilled
                    ? "bg-[#ea0f32] border-[#ea0f32] text-white"
                    : "bg-[#1a1a18] border-[#2e2e2a] text-[#888] hover:border-[#c1c1bd] hover:text-white"
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        <div className="min-h-[36px] text-xs uppercase tracking-[0.08em] text-[#e9e9e6] mb-6">
          {activeRating > 0 ? (
            <span>★ {RATING_LABELS[activeRating]}</span>
          ) : (
            <span className="text-[#777]">SELECT SCORE FROM 1 TO 10</span>
          )}
        </div>

        <div className="flex gap-3">
          {currentRating > 0 ? (
            <button
              type="button"
              onClick={handleClear}
              className="flex-1 py-2.5 border border-[#333] text-[11px] uppercase text-[#999] hover:text-[#ea0f32] hover:border-[#ea0f32] cursor-pointer"
            >
              REMOVE
            </button>
          ) : (
            <button
              type="button"
              onClick={closeRatingModal}
              className="flex-1 py-2.5 border border-[#333] text-[11px] uppercase text-[#999] hover:text-white cursor-pointer"
            >
              CANCEL
            </button>
          )}
          <button
            type="button"
            disabled={activeRating === 0}
            onClick={() => handleSelect(activeRating)}
            className="flex-1 py-2.5 bg-[#ea0f32] hover:bg-[#ff1c3f] text-white text-[11px] font-bold uppercase disabled:opacity-40 cursor-pointer"
          >
            SAVE RATING
          </button>
        </div>
      </div>
    </div>
  );
}
