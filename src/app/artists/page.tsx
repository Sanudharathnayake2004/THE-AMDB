import React from "react";
import ArtistsSearchClient from "@/components/ArtistsSearchClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ARTISTS — THE AMDB",
  description: "Search artists by name and explore studio discographies on THE AMDB.",
};

const FEATURED_ARTISTS = [
  {
    id: 860,
    name: "Pink Floyd",
    picture_big:
      "https://cdn-images.dzcdn.net/images/artist/0aaad29662a33e33350f999d6b26e517/500x500-000000-80-0-0.jpg",
    genre: "PROGRESSIVE ROCK",
    bestAlbum: "THE DARK SIDE OF THE MOON",
    era: "1965–2014",
  },
  {
    id: 27,
    name: "Daft Punk",
    picture_big:
      "https://cdn-images.dzcdn.net/images/artist/638e69b9caaf9f9f3f8826febea7b543/500x500-000000-80-0-0.jpg",
    genre: "ELECTRONIC / FRENCH TOUCH",
    bestAlbum: "DISCOVERY",
    era: "1993–2021",
  },
  {
    id: 259,
    name: "Michael Jackson",
    picture_big:
      "https://cdn-images.dzcdn.net/images/artist/97fae13b2b30e4aec2e8c9e0c7839d92/500x500-000000-80-0-0.jpg",
    genre: "POP / R&B / FUNK",
    bestAlbum: "THRILLER",
    era: "1964–2009",
  },
  {
    id: 1,
    name: "The Beatles",
    picture_big:
      "https://cdn-images.dzcdn.net/images/artist/16925ed8f96eb621ecd56c2c8ba3da6e/500x500-000000-80-0-0.jpg",
    genre: "CLASSIC ROCK / PSYCH",
    bestAlbum: "ABBEY ROAD",
    era: "1960–1970",
  },
  {
    id: 399,
    name: "Radiohead",
    picture_big:
      "https://cdn-images.dzcdn.net/images/artist/0d58cfbc90f2e776608bcdc0c45a4711/500x500-000000-80-0-0.jpg",
    genre: "ALTERNATIVE / ART ROCK",
    bestAlbum: "OK COMPUTER",
    era: "1985–PRESENT",
  },
  {
    id: 169,
    name: "Fleetwood Mac",
    picture_big:
      "https://cdn-images.dzcdn.net/images/artist/ef23278cf3a67a3ca8404ddaa38699d4/500x500-000000-80-0-0.jpg",
    genre: "SOFT ROCK / POP ROCK",
    bestAlbum: "RUMOURS",
    era: "1967–PRESENT",
  },
  {
    id: 525046,
    name: "Kendrick Lamar",
    picture_big:
      "https://cdn-images.dzcdn.net/images/artist/be0a7c550567f4af0ed202d7235b74d6/500x500-000000-80-0-0.jpg",
    genre: "HIP-HOP / JAZZ RAP",
    bestAlbum: "TO PIMP A BUTTERFLY",
    era: "2003–PRESENT",
  },
  {
    id: 415,
    name: "Nirvana",
    picture_big:
      "https://cdn-images.dzcdn.net/images/artist/3ec5542ff520ee74e2befdaba32ef2ef/500x500-000000-80-0-0.jpg",
    genre: "GRUNGE / ALTERNATIVE",
    bestAlbum: "NEVERMIND",
    era: "1987–1994",
  },
];

export default function ArtistsPage() {
  return <ArtistsSearchClient featuredArtists={FEATURED_ARTISTS} />;
}
