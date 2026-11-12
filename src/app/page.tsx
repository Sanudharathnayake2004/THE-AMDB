import React from "react";
import AlbumCard from "@/components/AlbumCard";
import { getTopRatedAlbums, getTrendingAlbums } from "@/lib/api";
import { CURATED_ALBUMS } from "@/lib/curatedAlbums";

export const revalidate = 3600;

export default async function HomePage() {
  const [trending, topRated] = await Promise.all([
    getTrendingAlbums(),
    getTopRatedAlbums(),
  ]);

  // Combine curated and live albums
  const allAlbums = [...CURATED_ALBUMS, ...trending, ...topRated];
  const uniqueAlbums = Array.from(
    new Map(allAlbums.map((a) => [String(a.id), a])).values()
  );

  const featuredAlbum = uniqueAlbums[0];
  const gridAlbums = uniqueAlbums.slice(1, 13);

  return (
    <div className="bg-[#b3b2ae] min-h-screen px-4 sm:px-8 py-6">
      {/* Homepage Grid (Exact replica of Image 1) */}
      <section className="max-w-[1600px] mx-auto">
        <h2 className="sr-only">Latest Albums</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Featured Large Card (Left Column) */}
          {featuredAlbum && (
            <div className="md:row-span-2">
              <AlbumCard album={featuredAlbum} featured={true} />
            </div>
          )}

          {/* Grid Cards (Right Columns) */}
          {gridAlbums.map((album, idx) => (
            <div key={album.id}>
              <AlbumCard album={album} rank={idx + 2} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
