import React from "react";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import { getTopRatedAlbums, getTrendingAlbums } from "@/lib/api";
import { CURATED_ALBUMS } from "@/lib/curatedAlbums";
import { Album } from "@/types/music";

export const revalidate = 3600;

export default async function HomePage() {
  const [trending, topRated] = await Promise.all([
    getTrendingAlbums(),
    getTopRatedAlbums(),
  ]);

  // Combine curated classics + topRated + trending without duplicates
  const seen = new Set<string>();
  const feed: Album[] = [];

  for (const list of [topRated, trending, CURATED_ALBUMS]) {
    for (const alb of list) {
      const key = String(alb.id);
      if (!seen.has(key)) {
        seen.add(key);
        feed.push(alb);
      }
    }
  }

  return (
    <div className="w-full bg-[#b3b2ae] min-h-screen px-4 sm:px-6 py-8 sm:py-10 pb-24">
      <h1 className="sr-only">THE AMDB — Latest &amp; Top Rated Music Albums</h1>

      {/* Exact blimp.gr 4-column asymmetric proof-sheet grid:
          Item #1 spans 2 columns x 2 rows on desktop, items #2-#5 sit in a 2x2 grid on the right,
          and remaining items continue in 4-column proof-sheet rows below. */}
      <section aria-label="Album Proof Sheet">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 auto-rows-fr">
          {feed.slice(0, 17).map((album, idx) => {
            const isHero = idx === 0;
            return (
              <li
                key={album.id}
                className={isHero ? "sm:col-span-2 lg:col-span-2 lg:row-span-2" : ""}
              >
                <AlbumCard
                  album={album}
                  featured={isHero}
                  badgeText={isHero ? "LATEST" : undefined}
                />
              </li>
            );
          })}
        </ul>
      </section>

      {/* Global Rating Modal */}
      <RatingModal />
    </div>
  );
}
