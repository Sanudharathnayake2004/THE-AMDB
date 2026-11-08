# AMDb - Album & Music Database (IMDb-Styled Web App)

An IMDb-styled music albums website built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS**, and powered by public music APIs (**Deezer Public API**).

---

## 🌟 Key Features

### 🎬 Authentic IMDb Aesthetic & Design
- **Signature IMDb Color Scheme**: Dark charcoal background (`#121212`), high-contrast dark cards (`#1a1a1a`), and the iconic gold/yellow accents (`#f5c518`).
- **Iconic Yellow Logo Badge**: `[ AMDb ]` with bold IMDb branding.
- **IMDb Rating Stars & Badges**: Golden stars (`★ 9.8 / 10`), vote counters (e.g. `489K votes`), and popularity trend ranks (`▲ #1 Top Chart`).
- **Signature Watchlist Ribbon**: Yellow bookmark ribbon on the top-left of every album poster.

### 💿 Music Album Features & Public API Integration
- **Public Deezer API**: Free public music API integration with no API keys required:
  - High-resolution album artwork (up to 1000x1000 px).
  - Complete numbered tracklists with track durations and explicit lyrics badges.
  - **Live 30-Second Audio Previews**: Stream high-quality audio clips directly from the Deezer CDN.
  - Artist discographies and fan follower counts.
- **Global Floating Audio Player**: Bottom-pinned audio preview bar with play/pause, time scrubber, volume control, mute toggle, and track metadata.
- **AMDb Top 250**: The classic IMDb Top 250 experience for albums with List vs. Grid view toggles, sort options (Rating, Votes, Release Date, Title), and genre filters.
- **Interactive 1-10 Star Rating Modal**: Rate any album from 1 to 10 stars (with descriptive tags: Appalling → Masterpiece). Saved to `localStorage`.
- **User Reviews & Community Lore**: Write and submit album reviews with ratings and headlines; persistent across sessions.
- **Live Predictive Search**: Instant-search dropdown in the top navigation bar with album thumbnails, ratings, and artist names.
- **Want-to-Listen Watchlist**: Dedicated `/watchlist` page to organize bookmarked albums.

---

## 🚀 Getting Started

### 1. Navigate to the project directory
```bash
cd music-imdb
```

### 2. Install dependencies (already installed)
```bash
npm install
```

### 3. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or [http://localhost:3001](http://localhost:3001) if port 3000 is occupied) in your browser.

### 4. Build for Production
```bash
npm run build
npm start
```

---

## 📂 Project Architecture

```
music-imdb/
├── src/
│   ├── app/
│   │   ├── page.tsx               # Homepage (Hero Carousel, Top 10, Genres, Spotlight)
│   │   ├── layout.tsx             # Root layout with Navbar, Audio Player, Footer, Context
│   │   ├── globals.css            # IMDb dark theme, yellow accents, custom scrollbars
│   │   ├── album/[id]/page.tsx    # Album Detail Page (IMDb header, tracklist, reviews)
│   │   ├── artist/[id]/page.tsx   # Artist profile & studio discography
│   │   ├── top-albums/page.tsx    # AMDb Top 250 chart (List/Grid view, sorting)
│   │   ├── watchlist/page.tsx     # Want-to-Listen list
│   │   ├── search/page.tsx        # Search results page
│   │   └── api/
│   │       └── search/route.ts    # Instant-search proxy endpoint
│   ├── components/
│   │   ├── Navbar.tsx             # IMDb navbar with live search and watchlist badge
│   │   ├── HeroCarousel.tsx       # Homepage hero spotlight + "Up Next" rail
│   │   ├── AlbumCard.tsx          # IMDb poster card with rating & ribbon
│   │   ├── TopTenRail.tsx         # Top 10 weekly horizontal rail with big rank numbers
│   │   ├── GenreRail.tsx          # Genre filter tabs and carousel
│   │   ├── AlbumDetailClient.tsx  # Interactive tracklist, audio previews & review form
│   │   ├── TopAlbumsClient.tsx    # Top 250 interactive list/grid & sort controls
│   │   ├── GlobalAudioPlayer.tsx  # Fixed bottom audio player for 30s clips
│   │   ├── RatingModal.tsx        # 1-10 star interactive IMDb rating popup
│   │   └── Footer.tsx             # IMDb footer styling & API attribution
│   ├── context/
│   │   └── MusicContext.tsx       # Global state for audio, ratings, reviews, watchlist
│   ├── lib/
│   │   ├── api.ts                 # Deezer Public API fetchers & IMDb rating enrichment
│   │   └── curatedAlbums.ts       # Fallback & all-time classic album data
│   └── types/
│       └── music.ts               # TypeScript interfaces for Album, Track, Artist, Review
├── next.config.ts                 # Next.js config with unoptimized remote images
├── package.json
└── tsconfig.json
```
