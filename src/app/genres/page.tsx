import React from "react";
import { getTopRatedAlbums } from "@/lib/api";
import TopAlbumsClient from "@/components/TopAlbumsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GENRES — THE AMDB",
  description: "Browse music albums by genre on THE AMDB proof-sheet index.",
};

export const revalidate = 3600;

export default async function GenresPage() {
  const albums = await getTopRatedAlbums();

  return (
    <TopAlbumsClient
      initialAlbums={albums}
      pageTitle="GENRE: ALL FREQUENCIES"
    />
  );
}
