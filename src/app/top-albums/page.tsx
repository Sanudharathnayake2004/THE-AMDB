import React from "react";
import { getTopRatedAlbums } from "@/lib/api";
import TopAlbumsClient from "@/components/TopAlbumsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AMDb Top 250 Releases — The Blimp Proof Sheet Archive",
  description: "The definitive catalog of the highest-rated albums in recorded music history.",
};

export const revalidate = 3600;

export default async function TopAlbumsPage() {
  const albums = await getTopRatedAlbums();

  return <TopAlbumsClient initialAlbums={albums} />;
}
