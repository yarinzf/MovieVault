import axios from 'axios';
import type { MovieDraft } from '../movies/movieTypes';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mcc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export interface DiscoverResult {
  tmdbId:   number;
  title:    string;
  year:     number | null;
  rating:   number | null;
  overview: string;
  posterUrl: string | null;
}

export const discoverApi = {
  search: async (query: string): Promise<DiscoverResult[]> => {
    const { data } = await api.get<{ results: DiscoverResult[] }>(
      `/discover/search?query=${encodeURIComponent(query.trim())}`,
    );
    return data.results;
  },

  getDraft: async (tmdbId: number): Promise<MovieDraft> => {
    const { data } = await api.get<{ draft: MovieDraft }>(`/discover/movie/${tmdbId}`);
    return data.draft;
  },
};
