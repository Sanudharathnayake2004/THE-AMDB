"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Album, Track, Review } from "@/types/music";
import { useMusic } from "@/context/MusicContext";
import RatingModal from "@/components/RatingModal";
import AlbumCard from "@/components/AlbumCard";
import StreamingLinksBar from "@/components/StreamingLinksBar";
import { BlimpArrow } from "@/components/BlimpDecorations";

interface AlbumDetailClientProps {
  album: Album;
  relatedAlbums: Album[];
}

export default function AlbumDetailClient({
  album,
  relatedAlbums,
}: AlbumDetailClientProps) {
  const {
    toggleWatchlist,
    isInWatchlist,
    getUserRating,
    openRatingModal,
    playTrack,
    playAlbumPreview,
    togglePlay,
    currentTrack,
    isPlaying,
    addUserReview,
    getAlbumUserReviews,
  } = useMusic();

  const isBookmarked = isInWatchlist(album.id);
  const userRating = getUserRating(album.id);
  const userReviews = getAlbumUserReviews(album.id);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [reviewRating, setReviewRating] = useState(10);
  const [copiedLink, setCopiedLink] = useState(false);

  const allReviews: Review[] = [...userReviews, ...(album.reviews || [])];

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handlePlaySpecificTrack = (track: Track) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
      return;
    }
    if (track.preview) {
      playTrack(track, album);
    } else {
      void playAlbumPreview(album, track);
    }
  };

  const handlePlayFirstTrack = () => {
    const track =
      album.tracks?.data?.find((t) => !!t.preview) || album.tracks?.data?.[0];
    if (track?.preview) {
      playTrack(track, album);
    } else {
      void playAlbumPreview(album, track);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewContent.trim()) return;

    addUserReview(
      album.id,
      {
        author: reviewAuthor.trim() || "ANONYMOUS",
        rating: reviewRating,
        title: reviewTitle.trim(),
        content: reviewContent.trim(),
      },
      album
    );

    setReviewTitle("");
    setReviewContent("");
    setShowReviewForm(false);
  };

  const formatTrackDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const genreLabel =
    album.genres?.data?.map((g) => g.name).join(" / ") || "MUSIC / ALBUM";
  const releaseYear = album.release_date?.slice(0, 4) || "—";

  return (
    <div className="w-full">
      {/* =================================================================
          TOP HALF: CONCRETE GREY HERO (#b3b2ae) — EXACT BLIMP.GR SPLIT
          ================================================================= */}
      <section className="w-full bg-[#b3b2ae] text-black px-4 sm:px-6 pt-6 sm:pt-10 pb-10 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start lg:items-end">
          {/* Giant Ultra-Bold Display Title */}
          <div className="lg:col-span-7">
            <h1
              className="display-black text-black leading-[0.86] break-words"
              style={{ fontSize: "clamp(2.6rem, 7.2vw, 6.8rem)" }}
            >
              {album.artist.name} – {album.title}
            </h1>
          </div>

          {/* Right Album Artwork with Black Printer Crop Marks */}
          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="crops-f w-full max-w-[390px] aspect-square bg-[#121212]">
              <img
                src={album.cover_xl || album.cover_big || album.cover}
                alt={album.title}
                className="w-full h-full object-cover block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          BOTTOM HALF: MATTE BLACK EDITORIAL INFO (#121212) — EXACT BLIMP.GR
          ================================================================= */}
      <section className="w-full bg-[#121212] text-[#c1c1bd] font-mono relative px-4 sm:px-6 pt-8 pb-24">
        {/* Top-left ALBUM INFO label */}
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-[#c1c1bd] mb-12 sm:mb-20">
          <span>ALBUM INFO</span>
        </div>

        {/* Offset Editorial Column (matching Screenshot 3) */}
        <div className="md:pl-[20%] lg:pl-[24%] md:pr-[6%] max-w-6xl">
          {/* Metadata Row with Diagonal Cropped Lowercase Labels (.crops-h--w) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-8 mb-16 sm:mb-20">
            <div>
              <span className="crops-h crops-h--w text-[11px] lowercase tracking-wider text-[#c1c1bd] mb-4">
                artist + title
              </span>
              <div className="text-xs uppercase leading-relaxed tracking-[0.05em] text-[#e9e9e6] mt-3">
                <Link
                  href={`/artist/${album.artist.id}`}
                  className="hover:text-[#ea0f32] underline underline-offset-4 transition-colors"
                >
                  {album.artist.name}
                </Link>{" "}
                – {album.title}
              </div>
            </div>

            <div>
              <span className="crops-h crops-h--w text-[11px] lowercase tracking-wider text-[#c1c1bd] mb-4">
                genre
              </span>
              <div className="text-xs uppercase leading-relaxed tracking-[0.05em] mt-3">
                <Link
                  href={`/search?q=${encodeURIComponent(
                    album.genres?.data?.[0]?.name || album.artist.name
                  )}`}
                  className="underline underline-offset-4 text-[#c1c1bd] hover:text-[#e9e9e6] transition-colors"
                >
                  {genreLabel}
                </Link>
              </div>
            </div>

            <div>
              <span className="crops-h crops-h--w text-[11px] lowercase tracking-wider text-[#c1c1bd] mb-4">
                year
              </span>
              <div className="text-xs uppercase leading-relaxed tracking-[0.05em] text-[#e9e9e6] mt-3">
                {releaseYear}
              </div>
            </div>

            <div>
              <span className="crops-h crops-h--w text-[11px] lowercase tracking-wider text-[#c1c1bd] mb-4">
                amdb rating
              </span>
              <div className="text-xs uppercase leading-relaxed tracking-[0.05em] text-[#e9e9e6] mt-3">
                <span className="text-[#f5c518] font-bold">
                  ★ {album.imdbRating || 9.4} / 10
                </span>
                <div className="text-[10px] text-[#888882] mt-0.5">
                  {(album.imdbVotes || 180000).toLocaleString()} VOTES
                </div>
              </div>
            </div>
          </div>

          {/* Uppercase Monospace Synopsis Paragraph (matching Screenshot 3) */}
          <div className="max-w-2xl mb-14">
            <p className="text-xs uppercase leading-[1.9] tracking-[0.06em] text-[#c1c1bd]">
              {album.synopsis}
            </p>
            {album.label && (
              <p className="text-[11px] uppercase tracking-[0.06em] text-[#7c7c76] mt-4">
                LABEL: {album.label} {"//"}{" "}
                {album.nb_tracks || album.tracks?.data?.length || 10} TRACKS
                {album.duration ? ` // ${Math.floor(album.duration / 60)} MIN` : ""}
              </p>
            )}
          </div>

          {/* Minimal IMDb Interactive Action Controls */}
          <div className="flex flex-wrap items-center gap-3 mb-12 pb-10 border-b border-[#242424]">
            <button
              type="button"
              onClick={handlePlayFirstTrack}
              className="px-4 py-2.5 bg-[#ea0f32] hover:bg-[#ff1c3f] text-white text-[11px] uppercase tracking-[0.08em] font-bold transition-colors cursor-pointer"
            >
              ▶ PLAY 30S PREVIEW
            </button>

            <button
              type="button"
              onClick={() => openRatingModal(album)}
              className={`px-4 py-2.5 border text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                userRating
                  ? "border-[#f5c518] text-[#f5c518]"
                  : "border-[#3a3a36] text-[#c1c1bd] hover:border-[#c1c1bd] hover:text-[#e9e9e6]"
              }`}
            >
              {userRating ? `★ YOUR RATING: ${userRating}/10` : "★ RATE ALBUM"}
            </button>

            <button
              type="button"
              onClick={() => toggleWatchlist(album)}
              className={`px-4 py-2.5 border text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                isBookmarked
                  ? "border-[#c1c1bd] bg-[#c1c1bd] text-[#121212] font-bold"
                  : "border-[#3a3a36] text-[#c1c1bd] hover:border-[#c1c1bd] hover:text-[#e9e9e6]"
              }`}
            >
              {isBookmarked ? "✓ SAVED" : "+ SAVE"}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="px-4 py-2.5 border border-[#2a2a28] text-[#888882] hover:text-[#e9e9e6] hover:border-[#555] text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              {copiedLink ? "LINK COPIED" : "SHARE"}
            </button>
          </div>

          {/* Listen Full Album on Spotify / Apple Music / Deezer */}
          <StreamingLinksBar album={album} />

          {/* Tracklist Cue Sheet */}
          <div className="mb-20">
            <span className="crops-h crops-h--w text-[11px] lowercase tracking-wider text-[#c1c1bd] mb-6">
              tracklist
            </span>

            <div className="mt-4 divide-y divide-[#222220] border-t border-b border-[#222220]">
              {album.tracks?.data && album.tracks.data.length > 0 ? (
                album.tracks.data.map((track, idx) => {
                  const isPlayingNow = isPlaying && currentTrack?.id === track.id;
                  const pos = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;

                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handlePlaySpecificTrack(track)}
                      className={`w-full text-left flex items-center justify-between gap-4 py-3 px-2 transition-colors group cursor-pointer ${
                        isPlayingNow
                          ? "bg-[#1c1c1a] text-[#e9e9e6]"
                          : "hover:bg-[#181816] text-[#c1c1bd]"
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className={`text-[11px] w-5 ${
                            isPlayingNow ? "text-[#ea0f32]" : "text-[#6c6c66] group-hover:text-[#ea0f32]"
                          }`}
                        >
                          {isPlayingNow ? "❚❚" : "▶"}
                        </span>
                        <span className="text-[11px] text-[#6c6c66] w-6">
                          {pos}
                        </span>
                        <span
                          className={`text-xs uppercase tracking-[0.04em] truncate ${
                            isPlayingNow
                              ? "text-[#ea0f32] font-bold"
                              : "group-hover:text-[#e9e9e6]"
                          }`}
                        >
                          {track.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#7a7a74] flex-shrink-0">
                        {formatTrackDuration(track.duration)}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="py-6 text-xs uppercase text-[#7a7a74]">
                  NO TRACKS AVAILABLE IN PUBLIC API RECORD.
                </div>
              )}
            </div>
          </div>

          {/* Trivia */}
          {album.trivia && album.trivia.length > 0 && (
            <div className="mb-20">
              <span className="crops-h crops-h--w text-[11px] lowercase tracking-wider text-[#c1c1bd] mb-6">
                trivia + notes
              </span>
              <ul className="mt-4 space-y-3 max-w-2xl">
                {album.trivia.map((item, i) => (
                  <li
                    key={i}
                    className="text-xs uppercase leading-[1.8] tracking-[0.05em] text-[#b0b0aa] flex items-start gap-3"
                  >
                    <span className="text-[#ea0f32] mt-0.5">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* User Reviews */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <span className="crops-h crops-h--w text-[11px] lowercase tracking-wider text-[#c1c1bd]">
                user reviews ({allReviews.length})
              </span>
              <button
                type="button"
                onClick={() => setShowReviewForm((prev) => !prev)}
                className="text-[11px] uppercase tracking-[0.08em] text-[#ea0f32] hover:underline cursor-pointer"
              >
                {showReviewForm ? "[ CLOSE FORM ]" : "[ + WRITE A REVIEW ]"}
              </button>
            </div>

            {showReviewForm && (
              <form
                onSubmit={handleSubmitReview}
                className="p-5 bg-[#181816] border border-[#2c2c28] mb-8 space-y-4 max-w-2xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="YOUR HANDLE..."
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    className="bg-[#121212] border border-[#2e2e2a] px-3 py-2 text-xs uppercase text-[#e9e9e6] placeholder-[#666] focus:outline-none focus:border-[#c1c1bd]"
                  />
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="bg-[#121212] border border-[#2e2e2a] px-3 py-2 text-xs uppercase text-[#e9e9e6] focus:outline-none focus:border-[#c1c1bd]"
                  >
                    {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        RATING: {n} / 10
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  placeholder="REVIEW HEADLINE..."
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  required
                  className="w-full bg-[#121212] border border-[#2e2e2a] px-3 py-2 text-xs uppercase text-[#e9e9e6] placeholder-[#666] focus:outline-none focus:border-[#c1c1bd]"
                />

                <textarea
                  rows={4}
                  placeholder="WRITE YOUR REVIEW..."
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  required
                  className="w-full bg-[#121212] border border-[#2e2e2a] px-3 py-2 text-xs uppercase text-[#e9e9e6] placeholder-[#666] focus:outline-none focus:border-[#c1c1bd]"
                />

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="px-4 py-2 text-[11px] uppercase text-[#888] hover:text-[#e9e9e6]"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#ea0f32] text-white text-[11px] font-bold uppercase tracking-wider hover:bg-[#ff1c3f]"
                  >
                    SUBMIT REVIEW
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-6 max-w-2xl">
              {allReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="pb-6 border-b border-[#222220] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase">
                    <div className="flex items-center gap-3">
                      <span className="text-[#f5c518] font-bold">
                        ★ {rev.rating}/10
                      </span>
                      <span className="text-[#e9e9e6] font-bold">
                        {rev.title}
                      </span>
                    </div>
                    <span className="text-[#777770]">
                      {rev.author} {"//"} {rev.date}
                    </span>
                  </div>
                  <p className="text-xs uppercase leading-[1.8] tracking-[0.04em] text-[#a6a6a0]">
                    {rev.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          RELATED SECTION: "SOMEWHAT RELATIVE" ON CONCRETE GREY (#b3b2ae)
          ================================================================= */}
      {relatedAlbums.length > 0 && (
        <section className="w-full bg-[#b3b2ae] text-black px-4 sm:px-6 py-14 sm:py-20 pb-24">
          <header className="mb-12">
            <div
              className="display-black text-black leading-[0.86] flex flex-wrap items-center justify-between gap-4"
              style={{ fontSize: "clamp(2.5rem, 8vw, 7rem)" }}
            >
              <span>SOME</span>
              <span>WHAT</span>
            </div>
            <div
              className="display-black text-black leading-[0.86] flex items-center gap-3 sm:gap-5 mt-1"
              style={{ fontSize: "clamp(2.5rem, 8vw, 7rem)" }}
            >
              <BlimpArrow className="w-10 h-10 sm:w-16 sm:h-16 text-[#ea0f32] flex-shrink-0" />
              <span>RELATIVE</span>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {relatedAlbums.slice(0, 4).map((item) => (
              <AlbumCard key={item.id} album={item} />
            ))}
          </div>
        </section>
      )}

      <RatingModal />
    </div>
  );
}
