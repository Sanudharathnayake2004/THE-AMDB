"use client";

import React, { useState } from "react";
import { Album } from "@/types/music";
import AlbumCard from "@/components/AlbumCard";
import PaginationBar from "@/components/PaginationBar";

interface PaginatedAlbumGridProps {
  albums: Album[];
  pageSize?: number;
  showRank?: boolean;
  hideArtistPrefix?: boolean;
}

export default function PaginatedAlbumGrid({
  albums,
  pageSize = 10,
  showRank = false,
  hideArtistPrefix = false,
}: PaginatedAlbumGridProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(albums.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageAlbums = albums.slice(startIndex, startIndex + pageSize);

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5 sm:gap-6">
        {pageAlbums.map((album, idx) => (
          <AlbumCard
            key={album.id}
            album={album}
            rank={showRank ? startIndex + idx + 1 : undefined}
            hideArtistPrefix={hideArtistPrefix}
          />
        ))}
      </div>

      <PaginationBar
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={albums.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
