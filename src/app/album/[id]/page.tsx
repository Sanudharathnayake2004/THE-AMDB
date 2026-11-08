import React from "react";
import { notFound } from "next/navigation";
import { getAlbumById, searchAlbums, getTopRatedAlbums } from "@/lib/api";
import AlbumDetailClient from "@/components/AlbumDetailClient";
import type { Metadata } from "next";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const album = await getAlbumById(id);

  if (!album) {
    return {
      title: "Album Not Found - The Blimp / AMDb",
    };
  }

  return {
    title: `${album.title.toUpperCase()} (${album.release_date?.slice(0, 4) || "LP"}) - The Blimp / AMDb`,
    description: `${album.title} by ${album.artist.name}. AMDb Rating: ${album.imdbRating || 9.0}/10. Complete cue sheet, trivia, and 30s audio telemetry.`,
  };
}

export default async function AlbumPage({ params }: PageProps) {
  const { id } = await params;
  const album = await getAlbumById(id);

  if (!album) {
    notFound();
  }

  let related = await searchAlbums(album.artist.name);
  related = related.filter((a) => String(a.id) !== String(album.id));

  if (related.length < 4) {
    const top = await getTopRatedAlbums();
    related = [
      ...related,
      ...top.filter(
        (a) =>
          String(a.id) !== String(album.id) &&
          !related.some((r) => String(r.id) === String(a.id))
      ),
    ];
  }

  return (
    <AlbumDetailClient album={album} relatedAlbums={related.slice(0, 6)} />
  );
}
