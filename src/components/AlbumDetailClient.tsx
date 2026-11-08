"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Album, Track, Review } from "@/types/music";
import { useMusic } from "@/context/MusicContext";
import RatingModal from "@/components/RatingModal";
import AlbumCard from "@/components/AlbumCard";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import {
  Star,
  Play,
  Pause,
  Bookmark,
  Share2,
  Clock,
  Disc,
  Check,
  Plus,
  MessageSquare,
  ThumbsUp,
  Radio,
  ArrowDown,
} from "lucide-react";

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
    playTrack(track, album);
  };

  const handlePlayFirstTrack = () => {
    const track =
      album.tracks?.data?.find((t) => !!t.preview) ||
      album.tracks?.data?.[0];
    if (track) {
      playTrack(track, album);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewContent.trim()) return;

    addUserReview(album.id, {
      author: reviewAuthor.trim() || "Anonymous Critic",
      rating: reviewRating,
      title: reviewTitle.trim(),
      content: reviewContent.trim(),
    });

    setReviewTitle("");
    setReviewContent("");
    setShowReviewForm(false);
  };

  const formatTrackDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const totalDurationMinutes = album.duration
    ? Math.floor(album.duration / 60)
    : 45;

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8 font-mono">
      {/* 1. Header Specification Bar */}
      <div className="flex flex-wrap items-center justify-between text-xs uppercase tracking-wider text-[#777770] pb-3 border-b border-[#252525] mb-6">
        <div className="flex items-center gap-2">
          <RedScribble />
          <span className="text-[#ea0f32] font-bold">CATALOG PROOF SPEC</span>
          <span>//</span>
          <span>RELEASE ID: #{album.id}</span>
        </div>
        <div className="flex items-center gap-4">
          <span>FORMAT: 33⅓ RPM STEREO</span>
          <span>•</span>
          <span className="text-[#f5c518]">AMDb VERIFIED</span>
        </div>
      </div>

      {/* 2. Hero Headline & Artwork Showcase (blimp.gr style) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Left: Giant Display Title & Specs (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="text-xs uppercase text-[#a0a09c] mb-2 font-bold">
              ARTIST:{" "}
              <Link
                href={`/artist/${album.artist.id}`}
                className="text-white hover:text-[#ea0f32] underline decoration-[#ea0f32] transition"
              >
                {album.artist.name}
              </Link>
            </div>

            {/* Giant Brutalist Title */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter text-white font-sans leading-[0.9] mb-6">
              {album.title}
            </h1>

            {/* Meta Row (artist + title, Genre, Year, Rating) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#121212] border border-[#262626] text-xs uppercase mb-6">
              <div>
                <span className="text-[#777] block text-[10px]">Year / Era</span>
                <span className="text-white font-bold mt-1 block">
                  {album.release_date?.slice(0, 4) || "Unknown"}
                </span>
              </div>
              <div>
                <span className="text-[#777] block text-[10px]">Genre</span>
                <span className="text-white font-bold mt-1 block truncate">
                  {album.genres?.data?.[0]?.name || "Music"}
                </span>
              </div>
              <div>
                <span className="text-[#777] block text-[10px]">AMDb Rating</span>
                <span className="text-[#f5c518] font-bold mt-1 block">
                  ★ {album.imdbRating || 9.4} / 10
                </span>
              </div>
              <div>
                <span className="text-[#777] block text-[10px]">Total Length</span>
                <span className="text-white font-bold mt-1 block">
                  {totalDurationMinutes} MINS
                </span>
              </div>
            </div>

            {/* Synopsis / Lore */}
            <div className="space-y-1 mb-6">
              <span className="text-[10px] uppercase text-[#ea0f32] font-bold block">
                [ PRODUCTION CUE SYNOPSIS ]
              </span>
              <p className="text-xs sm:text-sm text-[#c1c1bd] leading-relaxed">
                {album.synopsis}
              </p>
            </div>
          </div>

          {/* Quick Action Control Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#202020]">
            <button
              onClick={handlePlayFirstTrack}
              className="bg-[#ea0f32] hover:bg-[#ff1a35] text-white font-black uppercase text-xs px-6 py-3 transition flex items-center gap-2 active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Stream Track #01</span>
            </button>

            <button
              onClick={() => toggleWatchlist(album)}
              className={`font-mono text-xs uppercase font-bold px-5 py-3 border transition flex items-center gap-2 ${
                isBookmarked
                  ? "bg-[#1c1c1c] border-[#f5c518] text-[#f5c518]"
                  : "bg-[#151515] border-[#333] hover:border-[#666] text-white"
              }`}
            >
              {isBookmarked ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#f5c518] stroke-[3]" />
                  <span>In Watchlist</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Add to Watchlist</span>
                </>
              )}
            </button>

            <button
              onClick={() => openRatingModal(album)}
              className="bg-[#151515] hover:bg-[#202020] border border-[#333] text-white font-mono text-xs uppercase px-4 py-3 transition flex items-center gap-1.5"
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  userRating ? "fill-[#5799ef] text-[#5799ef]" : "text-[#f5c518]"
                }`}
              />
              <span>{userRating ? `RATED: ${userRating}/10` : "RATE THIS"}</span>
            </button>

            <button
              onClick={handleShare}
              className="p-3 bg-[#151515] hover:bg-[#202020] border border-[#333] text-gray-300 hover:text-white transition"
              title="Share proof link"
            >
              <Share2 className="w-4 h-4" />
            </button>
            {copiedLink && (
              <span className="text-[10px] text-[#ea0f32]">
                [ LINK COPIED ]
              </span>
            )}
          </div>
        </div>

        {/* Right: Album Artwork with Mechanical Crop Marks (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-center items-center">
          <div className="w-full max-w-md relative p-2">
            <div className="crops-f relative aspect-square w-full bg-[#0c0c0c] border border-[#333] shadow-2xl">
              <img
                src={album.cover_xl || album.cover_big || album.cover}
                alt={album.title}
                className="w-full h-full object-cover"
              />

              {/* Bookmark Ribbon */}
              <button
                onClick={() => toggleWatchlist(album)}
                className={`watchlist-ribbon ${isBookmarked ? "active" : ""}`}
                title="Toggle Watchlist"
              >
                {isBookmarked ? (
                  <Check className="w-3.5 h-3.5 text-black stroke-[3]" />
                ) : (
                  <Plus className="w-3.5 h-3.5 text-white stroke-[3]" />
                )}
              </button>
            </div>

            {/* Print Shop Registration Mark Footer */}
            <div className="flex justify-between items-center text-[9px] text-[#666] font-mono mt-3 px-1 uppercase">
              <span>PROCESSED VIA DEEZER API TELEMETRY</span>
              <span>100% 1:1 PRESSING</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Studio Tracklist Cue Sheet (Cast & Crew format) */}
      <section className="my-14">
        <div className="flex items-center justify-between pb-2 border-b border-[#242424] mb-4">
          <div className="flex items-center gap-2">
            <RedScribble />
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
              Tracklist Cue Sheet
            </h2>
          </div>
          <span className="text-xs text-[#888880]">
            {album.tracks?.data?.length || 0} TRACKS CATALOGED
          </span>
        </div>

        <div className="bg-[#101010] border border-[#242424] divide-y divide-[#1c1c1c]">
          {album.tracks?.data && album.tracks.data.length > 0 ? (
            album.tracks.data.map((track, idx) => {
              const isPlayingNow = isPlaying && currentTrack?.id === track.id;
              const pos = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;

              return (
                <div
                  key={track.id}
                  className={`flex items-center justify-between p-3.5 hover:bg-[#181818] transition group ${
                    isPlayingNow ? "bg-[#181818] border-l-4 border-l-[#ea0f32]" : ""
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    {/* Play preview button */}
                    <button
                      onClick={() => handlePlaySpecificTrack(track)}
                      className={`w-7 h-7 rounded-none flex items-center justify-center transition flex-shrink-0 ${
                        isPlayingNow
                          ? "bg-[#ea0f32] text-white"
                          : "bg-[#1c1c1c] text-[#888880] group-hover:bg-white group-hover:text-black"
                      }`}
                    >
                      {isPlayingNow ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      )}
                    </button>

                    <span className="text-xs font-mono text-[#666660] w-6">
                      {pos}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className={`text-xs sm:text-sm font-bold uppercase truncate ${
                            isPlayingNow ? "text-[#ea0f32]" : "text-white group-hover:text-[#ea0f32]"
                          }`}
                        >
                          {track.title}
                        </span>
                        {track.explicit_lyrics && (
                          <span className="text-[9px] bg-[#ea0f32]/20 text-[#ea0f32] border border-[#ea0f32]/40 px-1 font-bold">
                            EXP
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-[#777] font-mono ml-4">
                    {formatTrackDuration(track.duration)}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-6 text-center text-xs text-[#777]">
              [ NO TRACKS RETURNED FOR THIS CATALOG RECORD ]
            </div>
          )}
        </div>
      </section>

      {/* 4. Test Pressing Notes & Trivia (blimp.gr style) */}
      {album.trivia && album.trivia.length > 0 && (
        <section className="my-14">
          <div className="flex items-center gap-2 pb-2 border-b border-[#242424] mb-4">
            <RedScribble />
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
              Test Pressing &amp; Archival Trivia
            </h2>
          </div>

          <div className="space-y-3">
            {album.trivia.map((t, i) => (
              <div
                key={i}
                className="p-4 bg-[#111] border border-[#222] text-xs text-[#b5b5b0] leading-relaxed flex items-start gap-3"
              >
                <span className="text-[#ea0f32] font-black text-sm">&rarr;</span>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Critical Reviews & User Feedback */}
      <section className="my-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-[#242424] mb-6">
          <div>
            <div className="flex items-center gap-2">
              <RedScribble />
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
                Critical Reviews // User Dispatches
              </h2>
            </div>
            <p className="text-xs uppercase text-[#888880] mt-1">
              {allReviews.length} community test reports for {album.title}
            </p>
          </div>

          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="bg-[#ea0f32] hover:bg-[#ff1a35] text-white font-black uppercase text-xs px-5 py-2.5 transition flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>File a Review</span>
          </button>
        </div>

        {/* Review Submission Drawer */}
        {showReviewForm && (
          <form
            onSubmit={handleSubmitReview}
            className="p-6 bg-[#131313] border border-[#333] mb-8 space-y-4 font-mono animate-in fade-in duration-150"
          >
            <h3 className="text-sm font-black uppercase text-white">
              [ Submit Archival Review for {album.title} ]
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase text-[#888] mb-1">
                  Reviewer Handle
                </label>
                <input
                  type="text"
                  placeholder="e.g. Audiophile_01"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  className="w-full bg-[#1b1b1b] border border-[#333] px-3 py-2 text-xs text-white placeholder-[#555] focus:outline-none focus:border-[#ea0f32]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#888] mb-1">
                  Rating (1-10 Stars)
                </label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full bg-[#1b1b1b] border border-[#333] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ea0f32]"
                >
                  {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n}/10 Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-[#888] mb-1">
                Headline / Headline Subject
              </label>
              <input
                type="text"
                placeholder="Core thesis of your critique..."
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                required
                className="w-full bg-[#1b1b1b] border border-[#333] px-3 py-2 text-xs text-white placeholder-[#555] focus:outline-none focus:border-[#ea0f32]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-[#888] mb-1">
                Full Dispatched Review
              </label>
              <textarea
                rows={4}
                placeholder="Examine the sound design, track sequencing, emotional resonance..."
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                required
                className="w-full bg-[#1b1b1b] border border-[#333] px-3 py-2 text-xs text-white placeholder-[#555] focus:outline-none focus:border-[#ea0f32]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="px-4 py-2 bg-[#222] text-xs text-[#aaa] hover:bg-[#333]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#ea0f32] text-xs font-bold text-white hover:bg-[#ff1a35]"
              >
                Post Dispatch
              </button>
            </div>
          </form>
        )}

        {/* Reviews Listing */}
        <div className="space-y-4">
          {allReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 bg-[#101010] border border-[#222] space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="bg-[#ea0f32] text-white text-[10px] font-bold px-1.5 py-0.5">
                    ★ {rev.rating}/10
                  </span>
                  <h4 className="text-sm font-black uppercase text-white font-sans">
                    {rev.title}
                  </h4>
                </div>
                <span className="text-[10px] text-[#666]">{rev.date}</span>
              </div>

              <div className="text-[11px] text-[#777]">
                AUTHOR: <span className="text-[#c1c1bd] font-bold">{rev.author}</span>
              </div>

              <p className="text-xs text-[#a0a09c] leading-relaxed pt-1">
                {rev.content}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. "SOMEWHAT RELATIVE" (blimp.gr signature related posts section) */}
      {relatedAlbums.length > 0 && (
        <section className="my-16">
          <header className="pb-4 border-b border-[#242424] mb-6">
            <div className="flex items-baseline gap-3 text-3xl sm:text-5xl font-black uppercase text-white font-sans tracking-tight">
              <span>SOME</span>
              <span>WHAT</span>
              <span className="text-[#ea0f32] flex items-center">
                <BlimpArrow className="w-8 h-8 text-[#ea0f32] mr-2" />
                RELATIVE
              </span>
            </div>
            <p className="text-xs uppercase text-[#888880] mt-1 font-mono">
              Resonant frequencies // more albums from {album.artist.name} &amp; {album.genres?.data?.[0]?.name || "catalog"}
            </p>
          </header>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {relatedAlbums.slice(0, 6).map((item) => (
              <AlbumCard key={item.id} album={item} />
            ))}
          </div>
        </section>
      )}

      {/* Rating Modal */}
      <RatingModal />
    </div>
  );
}
