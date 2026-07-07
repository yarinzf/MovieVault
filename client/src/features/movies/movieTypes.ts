export type MovieStatus = 'watchlist' | 'watching' | 'watched';

export interface Movie {
  _id: string;
  title: string;
  director: string;
  year: number;
  genre?: string;
  rating?: number;
  duration?: number;
  description?: string;
  posterUrl?: string;
  status?: MovieStatus;
  favorite?: boolean;
  personalRating?: number;
  notes?: string;
  watchedAt?: string;
}

export type MovieDraft = Omit<Movie, '_id'>;

export interface MoviesState {
  items: Movie[];
  loading: boolean;
  error: string | null;
}
