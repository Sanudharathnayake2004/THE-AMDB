# THE AMDB — Album & Music Database

An IMDb-inspired music album archive, rating catalog, and proof-sheet index built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, powered by the **Deezer Public API** and **Apple iTunes Lookup API** (with optional **Spotify Web API** integration).

**Live Site:** [https://the-amdb.vercel.app](https://the-amdb.vercel.app)

---

## Key Features

### Editorial Proof-Sheet Aesthetic (`blimp.gr`-Inspired)
- **Print Proof-Sheet Visual System**: Concrete grey (`#b3b2ae`), bone (`#c1c1bd`), matte black (`#121212`), signal red (`#ea0f32`), and IMDb gold (`#f5c518`).
- **Printer's Crop Marks & Hover Inversions**: CSS 4-corner (`.crops-f`) and diagonal (`.crops-h`) crop marks, sharp-edged album cards that invert to matte black on hover, and monumental uppercase display typography.
- **Asymmetric Homepage Feed (`/`)**: 4-column proof-sheet layout where the featured `LATEST` release spans 2×2 alongside trending and top-rated albums.

### Music Catalog, Discovery & Audio Previews
- **Public Deezer API Integration (No API Key Required)**:
  - High-resolution album artwork (up to 1000×1000 px) and artist portraits.
  - Complete album tracklists with track durations and **30-second MP3 audio previews**.
  - Artist profiles, fan counts, and studio discographies (up to 100 releases).
- **AMDb Top 250 (`/top-albums`) & Genres (`/genres`)**:
  - Genre filter tabs (`ALL`, `ROCK`, `POP`, `ELECTRONIC`, `HIP-HOP`, `JAZZ`, `R&B`), sorting (AMDb Rating, Votes, Release Year, A–Z Title), Grid/List view toggle, and 10-per-page pagination.
- **Album Detail Pages (`/album/[id]`)**:
  - Split concrete-grey hero and matte-black editorial dossier with ratings, votes, label/runtime info, synopsis, trivia, playable tracklist cue sheet, user reviews, and related albums.
  - **Listen Full Album**: Direct streaming links to **Spotify**, **Apple Music**, and **Deezer**, resolved via `/api/streaming-links` (Apple iTunes UPC/title lookup, optional Spotify API search, curated classics map, and search deep-link fallbacks).
- **Artist Search & Discographies (`/artists` & `/artist/[id]`)**:
  - Dedicated artist-only search page with featured iconic artists.
  - Artist profile pages with interactive discography sorting (Popularity, AMDb Rating, Newest/Oldest Year, A–Z, Z–A) and pagination.
- **Global Instant Search (`Cmd/Ctrl + K` & `/search`)**:
  - Expandable dark search drawer in the navbar with live debounced artist and album matches, plus a full `/search` results page.
- **Global Floating Audio Player**:
  - Bottom-pinned 30-second preview player with play/pause, timeline scrubber, volume control, album link, and dismiss button.

### Personal Ratings, Reviews & Saved List (`localStorage`)
- **1–10 Star Rating Modal**: Interactive 1–10 score grid (`01 // APPALLING` → `10 // MASTERPIECE`) accessible from any album card or detail page.
- **Rated Collection (`/rated`)**: View your scored albums with your overall average score, score-range filters (`9–10`, `7–8`, `1–6`), sorting (Highest, Lowest, Recent), rating removal, and automatic album metadata hydration.
- **Saved List (`/saved`)**: Bookmark albums to listen to later (`/watchlist` automatically redirects to `/saved`).
- **User Reviews**: Submit headlines, ratings, and full reviews on any album detail page, persisted across sessions.

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Optional Environment Variables
The app works out-of-the-box with **no API keys required**. To enable exact Spotify album URL resolution for every release (beyond the built-in curated catalog and Spotify search deep links), create a `.env.local` file:

```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
```

### 3. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production Build & Lint
```bash
npm run lint
npm run build
npm start
```

---

## Deployment

Hosted on **Vercel** at [https://the-amdb.vercel.app](https://the-amdb.vercel.app).

- Connected to GitHub for automatic production deployments on pushes to `main`.
- Works out-of-the-box with no required environment variables; optionally set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in Vercel Project Settings for exact Spotify album URL lookup.

---

## Project Architecture

```text
music-imdb/
├── src/
│   ├── app/
│   │   ├── page.tsx                     # Homepage asymmetric 4-column proof-sheet feed
│   │   ├── layout.tsx                   # Root layout (MusicProvider, Navbar, Footer, Audio Player)
│   │   ├── globals.css                  # Proof-sheet palette, crop marks (.crops-f/.crops-h), typography
│   │   ├── album/[id]/page.tsx          # Album detail page (hero, dossier, tracklist, reviews, related)
│   │   ├── artist/[id]/page.tsx         # Artist profile & sortable studio discography
│   │   ├── artists/page.tsx             # Dedicated artist search & featured artists directory
│   │   ├── top-albums/page.tsx          # AMDb Top 250 archive (Grid/List, genre filter, sort, pagination)
│   │   ├── genres/page.tsx              # Genre-focused album browser
│   │   ├── search/page.tsx              # Combined Artist & Album search results page
│   │   ├── rated/page.tsx               # User-rated albums with score filters, average & hydration
│   │   ├── saved/page.tsx               # Saved ("Want to Listen") albums page
│   │   ├── watchlist/page.tsx           # Legacy redirect -> /saved
│   │   └── api/
│   │       ├── album/[id]/route.ts      # Album lookup endpoint (used for client hydration)
│   │       ├── preview/route.ts         # Fresh 30s audio preview resolver (Deezer + iTunes fallback)
│   │       ├── search/route.ts          # Unified instant-search proxy (artists + albums)
│   │       ├── search/artists/route.ts  # Artist-only search proxy
│   │       └── streaming-links/route.ts # Spotify, Apple Music (iTunes UPC/Search) & Deezer link resolver
│   ├── components/
│   │   ├── Navbar.tsx                   # Masthead, navigation badges, live date & Cmd/Ctrl+K search drawer
│   │   ├── Footer.tsx                   # Footer links, dynamic Last Updated date & API attribution
│   │   ├── LastUpdatedDate.tsx          # Hydration-safe dynamic date component (DD/MM/YYYY)
│   │   ├── AlbumCard.tsx                # Proof-sheet album card with play, rate & save quick actions
│   │   ├── AlbumDetailClient.tsx        # Interactive album dossier, cue sheet, reviews & related section
│   │   ├── ArtistCard.tsx               # Proof-sheet artist card
│   │   ├── ArtistDiscographyClient.tsx  # Sortable & paginated artist discography grid
│   │   ├── ArtistsSearchClient.tsx      # Debounced artist search bar & paginated results
│   │   ├── TopAlbumsClient.tsx          # Top 250 / Genres interactive Grid & List view with filters
│   │   ├── StreamingLinksBar.tsx        # Spotify, Apple Music & Deezer full-album links bar
│   │   ├── GlobalAudioPlayer.tsx        # Bottom-pinned 30s MP3 preview player
│   │   ├── RatingModal.tsx              # 1–10 interactive rating modal
│   │   ├── PaginatedAlbumGrid.tsx       # Reusable paginated album grid
│   │   ├── PaginationBar.tsx            # Shared pagination navigation bar
│   │   └── BlimpDecorations.tsx         # Editorial arrow SVG accent
│   ├── context/
│   │   └── MusicContext.tsx             # Global state for audio playback, ratings, reviews & saved albums
│   ├── lib/
│   │   ├── api.ts                       # Deezer API fetchers, genre mapping & IMDb data enrichment
│   │   └── curatedAlbums.ts             # Curated classic albums with editorial synopses, trivia & reviews
│   └── types/
│       └── music.ts                     # TypeScript interfaces (Album, Track, Artist, Review)
├── next.config.ts                       # Next.js 16 config (unoptimized images + Tailwind Turbopack)
├── package.json
└── tsconfig.json
```
