"use client";

import React, { useEffect, useState } from "react";
import { Album } from "@/types/music";
import { ExternalLink } from "lucide-react";

interface StreamingLinksBarProps {
  album: Album;
}

type ServiceKey = "spotify" | "appleMusic" | "deezer";

interface ResolvedLinks {
  spotify: { url: string; exact: boolean };
  appleMusic: { url: string; exact: boolean };
  deezer: { url: string; exact: boolean };
}

const SERVICES: Array<{ key: ServiceKey; label: string; hoverClass: string }> = [
  {
    key: "spotify",
    label: "SPOTIFY",
    hoverClass: "hover:border-[#1DB954] hover:text-[#1DB954]",
  },
  {
    key: "appleMusic",
    label: "APPLE MUSIC",
    hoverClass: "hover:border-[#FA243C] hover:text-[#FA243C]",
  },
  {
    key: "deezer",
    label: "DEEZER",
    hoverClass: "hover:border-[#A238FF] hover:text-[#A238FF]",
  },
];

export default function StreamingLinksBar({ album }: StreamingLinksBarProps) {
  const fallbackQuery = encodeURIComponent(
    `${album.artist.name} ${album.title}`.trim()
  );

  const [links, setLinks] = useState<ResolvedLinks>({
    spotify: {
      url: `https://open.spotify.com/search/${fallbackQuery}/albums`,
      exact: false,
    },
    appleMusic: {
      url: `https://music.apple.com/us/search?term=${fallbackQuery}`,
      exact: false,
    },
    deezer: {
      url: album.link || `https://www.deezer.com/album/${album.id}`,
      exact: true,
    },
  });

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({
      id: String(album.id),
      artist: album.artist.name,
      title: album.title,
    });
    if (album.upc) params.set("upc", album.upc);
    if (album.link) params.set("deezerUrl", album.link);

    fetch(`/api/streaming-links?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && !cancelled) {
          setLinks(data);
        }
      })
      .catch((err) => {
        console.error("Failed to resolve streaming links:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [album.id, album.upc, album.artist.name, album.title, album.link]);

  return (
    <div className="mb-14 pb-10 border-b border-[#242424]">
      <div className="mb-5">
        <span className="crops-h crops-h--w text-[11px] lowercase tracking-wider text-[#c1c1bd]">
          listen full album
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-4">
        {SERVICES.map((service) => (
          <a
            key={service.key}
            href={links[service.key].url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 px-4 py-2.5 border border-[#3a3a36] text-[#c1c1bd] text-[11px] uppercase tracking-[0.08em] transition-colors ${service.hoverClass}`}
          >
            <span>{service.label}</span>
            <ExternalLink className="w-3 h-3 opacity-75" />
          </a>
        ))}
      </div>
    </div>
  );
}
