import React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ARTISTS — THE AMDB",
  description: "Explore archived artists and studio discographies on THE AMDB.",
};

const ARCHIVED_ARTISTS = [
  {
    id: 860,
    name: "Pink Floyd",
    image:
      "https://e-cdns-images.dzcdn.net/images/artist/99e5a87b5a593361dfce0320b33ec813/500x500-000000-80-0-0.jpg",
    genre: "PROGRESSIVE ROCK",
    bestAlbum: "THE DARK SIDE OF THE MOON",
    era: "1965–2014",
  },
  {
    id: 27,
    name: "Daft Punk",
    image:
      "https://e-cdns-images.dzcdn.net/images/artist/9941a8779bead3116de0d12e698889aa/500x500-000000-80-0-0.jpg",
    genre: "ELECTRONIC / FRENCH TOUCH",
    bestAlbum: "DISCOVERY",
    era: "1993–2021",
  },
  {
    id: 259,
    name: "Michael Jackson",
    image:
      "https://e-cdns-images.dzcdn.net/images/artist/b86d1fc5e592751f8931a78e7bb6c243/500x500-000000-80-0-0.jpg",
    genre: "POP / R&B / FUNK",
    bestAlbum: "THRILLER",
    era: "1964–2009",
  },
  {
    id: 1,
    name: "The Beatles",
    image:
      "https://e-cdns-images.dzcdn.net/images/artist/a2d98aa8a846b8563c7c2512a97cf542/500x500-000000-80-0-0.jpg",
    genre: "CLASSIC ROCK / PSYCH",
    bestAlbum: "ABBEY ROAD",
    era: "1960–1970",
  },
  {
    id: 399,
    name: "Radiohead",
    image:
      "https://e-cdns-images.dzcdn.net/images/artist/9c1eb485f81ae5e69e0004ffb6ae39fc/500x500-000000-80-0-0.jpg",
    genre: "ALTERNATIVE / ART ROCK",
    bestAlbum: "OK COMPUTER",
    era: "1985–PRESENT",
  },
  {
    id: 1113,
    name: "Fleetwood Mac",
    image:
      "https://e-cdns-images.dzcdn.net/images/artist/b17da20456c60feae2a991444158913b/500x500-000000-80-0-0.jpg",
    genre: "SOFT ROCK / POP ROCK",
    bestAlbum: "RUMOURS",
    era: "1967–PRESENT",
  },
  {
    id: 3349,
    name: "Kendrick Lamar",
    image:
      "https://e-cdns-images.dzcdn.net/images/artist/b8e0e7a1ad14b8a4f6cfda608c0ef0be/500x500-000000-80-0-0.jpg",
    genre: "HIP-HOP / JAZZ RAP",
    bestAlbum: "TO PIMP A BUTTERFLY",
    era: "2003–PRESENT",
  },
  {
    id: 414,
    name: "Nirvana",
    image:
      "https://e-cdns-images.dzcdn.net/images/artist/e94d8cb9a7fb3c9ba86f3b0c36dfc172/500x500-000000-80-0-0.jpg",
    genre: "GRUNGE / ALTERNATIVE",
    bestAlbum: "NEVERMIND",
    era: "1987–1994",
  },
];

export default function ArtistsPage() {
  return (
    <div className="w-full bg-[#b3b2ae] text-black min-h-screen px-4 sm:px-6 pt-8 sm:pt-12 pb-24">
      <header className="mb-12 sm:mb-16">
        <h1 className="display-black text-black text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.95]">
          ARTISTS: CATALOG INDEX
        </h1>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {ARCHIVED_ARTISTS.map((artist) => (
          <article key={artist.id} className="post-card relative h-full group">
            <Link
              href={`/artist/${artist.id}`}
              className="post-card__inner crops-f flex flex-col justify-between h-full min-h-[290px] sm:min-h-[315px] p-3 sm:p-3.5"
            >
              <header>
                <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.05em] opacity-75 mb-1">
                  {artist.era}
                </div>
                <h2 className="display-black text-xl sm:text-2xl leading-[0.94]">
                  {artist.name}
                </h2>
              </header>

              <footer className="flex items-end justify-between gap-3 mt-6">
                <div className="font-mono text-[10px] sm:text-[11px] uppercase leading-[1.35] flex-1 min-w-0">
                  <div className="font-bold truncate">{artist.bestAlbum}</div>
                  <div className="opacity-75 truncate">{artist.genre}</div>
                </div>
                <div className="w-[48%] max-w-[170px] aspect-square flex-shrink-0 bg-[#121212] overflow-hidden">
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="w-full h-full object-cover block"
                  />
                </div>
              </footer>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
