import React from "react";
import Link from "next/link";
import { RedScribble, BlimpArrow } from "./BlimpDecorations";
import { ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#090909] border-t border-[#222] text-[#888880] text-xs py-12 px-4 mt-auto font-mono select-none">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-start gap-8">
        {/* Left Column */}
        <div className="space-y-3 max-w-sm">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black uppercase text-white font-sans tracking-tight">
              The Blimp
            </span>
            <span className="bg-[#f5c518] text-black text-[9px] font-black px-1.5 py-0.5 uppercase">
              AMDb
            </span>
          </div>

          <p className="text-[11px] text-[#777] uppercase leading-relaxed">
            Non-rigid transmissions. No internal structural frameworks. Runs on helium &amp; high-fidelity audio. Soon over Babaluma.
          </p>

          <div className="text-[10px] text-[#555] uppercase">
            ARCHIVE RELEASE SPECIFICATION // EDITION 2026
          </div>
        </div>

        {/* Center Links */}
        <div className="space-y-2">
          <div className="text-[10px] uppercase font-bold text-[#ea0f32] flex items-center gap-1.5">
            <RedScribble />
            <span>Index Navigation</span>
          </div>
          <ul className="space-y-1.5 text-xs uppercase font-bold text-[#c1c1bd]">
            <li>
              <Link href="/" className="hover:text-[#ea0f32] transition">
                &rarr; Latest Pressings
              </Link>
            </li>
            <li>
              <Link href="/top-albums" className="hover:text-[#ea0f32] transition">
                &rarr; Top 250 Releases
              </Link>
            </li>
            <li>
              <Link href="/watchlist" className="hover:text-[#ea0f32] transition">
                &rarr; Want-to-Listen Watchlist
              </Link>
            </li>
            <li>
              <a
                href="https://developers.deezer.com/api"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#ea0f32] transition inline-flex items-center gap-1 text-[#888]"
              >
                <span>&rarr; Deezer Public API</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </li>
          </ul>
        </div>

        {/* Right Colophon */}
        <div className="space-y-2 text-right self-end md:self-auto text-[10px] text-[#666] uppercase">
          <div className="text-[#c1c1bd] font-bold">
            BLIMP ARCHIVE x AMDb CO-PRODUCTION
          </div>
          <div>INDEPENDENT SOUND ARCHITECTURE</div>
          <div>POWERED BY PUBLIC MUSIC TELEMETRY</div>
          <div className="text-[#ea0f32] pt-2">
            ATHENS // WORLDWIDE // 2026
          </div>
        </div>
      </div>
    </footer>
  );
}
