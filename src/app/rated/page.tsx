"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMusic } from "@/context/MusicContext";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import PaginationBar from "@/components/PaginationBar";

const PAGE_SIZE = 10;

export default function RatedPage() {
  const { userRatings, ratedAlbums, cacheRatedAlbum, removeRating } = useMusic();

  const [sortBy, setSortBy] = useState<"highest" | "lowest" | "recent">("highest");
  const [scoreFilter, setScoreFilter] = useState<"all" | "9-10" | "7-8" | "1-6">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isHydrating, setIsHydrating] = useState(false);

  // Hydrate any album IDs that were rated before ratedAlbums storage existed
  useEffect(() => {
    const ratedIds = Object.keys(userRatings);
    const cachedIds = new Set(ratedAlbums.map((a) => String(a.id)));
    const missingIds = ratedIds.filter((id) => !cachedIds.has(id));

    if (missingIds.length === 0) return;

    let cancelled = false;
    setIsHydrating(true);

    Promise.all(
      missingIds.map(async (id) => {
        try {
          const res = await fetch(`/api/album/${encodeURIComponent(id)}`);
          if (res.ok) {
            const data = await res.json();
            if (data.album && !cancelled) {
              cacheRatedAlbum(data.album);
            }
          }
        } catch (err) {
          console.error(`Failed to hydrate rated album ${id}:`, err);
        }
      })
    ).finally(() => {
      if (!cancelled) setIsHydrating(false);
    });

    return () => {
      cancelled = true;
    };
  }, [userRatings, ratedAlbums, cacheRatedAlbum]);

  // Keep only albums that currently have an active rating
  const validRatedAlbums = useMemo(() => {
    return ratedAlbums.filter((a) => userRatings[String(a.id)] !== undefined);
  }, [ratedAlbums, userRatings]);

  const totalRatedCount = Object.keys(userRatings).length;

  const averageScore = useMemo(() => {
    const scores = Object.values(userRatings);
    if (scores.length === 0) return null;
    const sum = scores.reduce((acc, n) => acc + n, 0);
    return (sum / scores.length).toFixed(1);
  }, [userRatings]);

  const filteredAndSorted = useMemo(() => {
    let list = [...validRatedAlbums];

    if (scoreFilter !== "all") {
      list = list.filter((a) => {
        const s = userRatings[String(a.id)] || 0;
        if (scoreFilter === "9-10") return s >= 9;
        if (scoreFilter === "7-8") return s >= 7 && s <= 8;
        if (scoreFilter === "1-6") return s <= 6;
        return true;
      });
    }

    if (sortBy === "highest") {
      list.sort(
        (a, b) =>
          (userRatings[String(b.id)] || 0) - (userRatings[String(a.id)] || 0)
      );
    } else if (sortBy === "lowest") {
      list.sort(
        (a, b) =>
          (userRatings[String(a.id)] || 0) - (userRatings[String(b.id)] || 0)
      );
    }
    // "recent" preserves insertion order in ratedAlbums

    return list;
  }, [validRatedAlbums, userRatings, scoreFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageAlbums = filteredAndSorted.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="w-full bg-[#b3b2ae] text-black min-h-screen px-4 sm:px-6 pt-8 sm:pt-12 pb-24">
      <header className="mb-10 sm:mb-14">
        <h1 className="display-black text-black text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.95]">
          RATED ({totalRatedCount})
        </h1>
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/70 mt-3">
          {averageScore
            ? `YOUR RATED RELEASES // AVERAGE SCORE: ★ ${averageScore} / 10`
            : "ALBUMS YOU HAVE SCORED ON THE AMDB"}
        </p>

        {totalRatedCount > 0 && (
          <div className="mt-6 pt-4 border-t border-black/20 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.06em]">
            {/* Score Filter */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {(
                [
                  { id: "all", label: "ALL SCORES" },
                  { id: "9-10", label: "★ 9–10" },
                  { id: "7-8", label: "★ 7–8" },
                  { id: "1-6", label: "★ 1–6" },
                ] as const
              ).map((tab) => {
                const active = scoreFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setScoreFilter(tab.id);
                      setCurrentPage(1);
                    }}
                    className={`cursor-pointer transition-colors ${
                      active
                        ? "text-black font-bold underline underline-offset-4 decoration-[#ea0f32] decoration-2"
                        : "text-black/65 hover:text-black"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Sort Selector */}
            <label className="inline-flex items-center gap-2">
              <span className="text-black/60">SORT:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as "highest" | "lowest" | "recent");
                  setCurrentPage(1);
                }}
                className="bg-transparent border-b border-black text-black font-mono text-[11px] uppercase py-0.5 focus:outline-none cursor-pointer"
              >
                <option value="highest">HIGHEST RATED</option>
                <option value="lowest">LOWEST RATED</option>
                <option value="recent">RECENTLY RATED</option>
              </select>
            </label>
          </div>
        )}
      </header>

      {totalRatedCount === 0 ? (
        <div className="font-mono text-xs uppercase space-y-4 max-w-md">
          <p>YOU HAVEN&apos;T RATED ANY ALBUMS YET.</p>
          <p className="text-black/70">
            CLICK &ldquo;★ RATE&rdquo; ON ANY ALBUM PROOF CARD OR DETAIL PAGE TO SCORE IT FROM 1 TO 10.
          </p>
          <Link
            href="/top-albums"
            className="inline-block underline underline-offset-4 hover:text-[#ea0f32]"
          >
            EXPLORE TOP 250 ARCHIVE &rarr;
          </Link>
        </div>
      ) : isHydrating && validRatedAlbums.length === 0 ? (
        <div className="font-mono text-xs uppercase text-black/70 py-12">
          LOADING YOUR RATED ALBUMS...
        </div>
      ) : pageAlbums.length === 0 ? (
        <div className="font-mono text-xs uppercase text-black/70 py-12">
          NO RATED ALBUMS IN THIS SCORE RANGE.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5 sm:gap-6">
            {pageAlbums.map((album) => {
              const score = userRatings[String(album.id)];
              return (
                <div key={album.id} className="flex flex-col">
                  <AlbumCard
                    album={album}
                    badgeText={score ? `YOU ★ ${score}/10` : undefined}
                  />
                  <div className="mt-2 flex justify-end font-mono text-[10px] uppercase">
                    <button
                      type="button"
                      onClick={() => removeRating(album.id)}
                      className="text-black/60 hover:text-[#ea0f32] underline-offset-2 hover:underline cursor-pointer"
                    >
                      REMOVE RATING
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <PaginationBar
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredAndSorted.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      <RatingModal />
    </div>
  );
}
