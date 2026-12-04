import React from "react";
import Link from "next/link";
import LastUpdatedDate, { type DateInfo } from "@/components/LastUpdatedDate";

interface FooterProps {
  lastUpdated?: DateInfo;
}

export default function Footer({ lastUpdated }: FooterProps) {
  return (
    <footer className="w-full bg-[#121212] text-[#c1c1bd] font-mono text-[11px] uppercase tracking-[0.06em] px-4 sm:px-6 py-10 border-t border-[#222]">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[#e9e9e6]">
            <span>THE AMDB — ALBUM &amp; MUSIC DATABASE</span>
          </div>
          <p className="text-[#8a8a84] max-w-md leading-relaxed">
            NON-RIGID MUSIC INDEX. RATINGS, TRACKLISTS, PREVIEWS &amp; ARCHIVAL REVIEWS POWERED BY THE DEEZER PUBLIC API.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[#c1c1bd]">
          <Link href="/" className="hover:text-[#e9e9e6] transition-colors">
            HOME
          </Link>
          <Link href="/top-albums" className="hover:text-[#e9e9e6] transition-colors">
            TOP 250
          </Link>
          <Link href="/genres" className="hover:text-[#e9e9e6] transition-colors">
            GENRES
          </Link>
          <Link href="/artists" className="hover:text-[#e9e9e6] transition-colors">
            ARTISTS
          </Link>
          <Link href="/rated" className="hover:text-[#e9e9e6] transition-colors">
            RATED
          </Link>
          <Link href="/saved" className="hover:text-[#e9e9e6] transition-colors">
            SAVED
          </Link>
        </div>

        <div className="text-[#777770] md:text-right">
          <div>
            LAST UPDATED: <LastUpdatedDate initialDate={lastUpdated} />
          </div>
          <div>PUBLIC API TELEMETRY // 33⅓ RPM</div>
        </div>
      </div>
    </footer>
  );
}
