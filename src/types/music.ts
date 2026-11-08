export interface Track {
  id: number | string;
  title: string;
  title_short?: string;
  duration: number; // seconds
  track_position?: number;
  disk_number?: number;
  rank?: number;
  explicit_lyrics?: boolean;
  preview?: string; // 30s audio MP3 preview URL
  artist?: {
    id: number | string;
    name: string;
  };
}

export interface Artist {
  id: number | string;
  name: string;
  picture?: string;
  picture_small?: string;
  picture_medium?: string;
  picture_big?: string;
  picture_xl?: string;
  nb_album?: number;
  nb_fan?: number;
  radio?: boolean;
  tracklist?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number; // 1-10
  title: string;
  content: string;
  date: string;
  helpfulCount?: number;
}

export interface Album {
  id: number | string;
  title: string;
  upc?: string;
  link?: string;
  share?: string;
  cover: string;
  cover_small?: string;
  cover_medium?: string;
  cover_big?: string;
  cover_xl?: string;
  label?: string;
  nb_tracks?: number;
  duration?: number;
  fans?: number;
  release_date: string;
  record_type?: string;
  explicit_lyrics?: boolean;
  artist: {
    id: number | string;
    name: string;
    picture?: string;
    picture_medium?: string;
    picture_big?: string;
    picture_xl?: string;
  };
  genres?: {
    data: Array<{ id: number; name: string }>;
  };
  tracks?: {
    data: Track[];
  };
  imdbRating?: number;
  imdbVotes?: number;
  popularityRank?: number;
  synopsis?: string;
  trivia?: string[];
  reviews?: Review[];
}
