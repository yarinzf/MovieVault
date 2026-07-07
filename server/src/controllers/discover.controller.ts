import { Request, Response } from 'express';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMG_BASE  = 'https://image.tmdb.org/t/p/w500';

function apiKey(res: Response): string | null {
  const key = process.env.TMDB_API_KEY?.trim();
  if (!key) {
    res.status(500).json({ message: 'TMDB_API_KEY is not configured on the server.' });
    return null;
  }
  return key;
}

async function tmdbFetch(url: string): Promise<Response> {
  const response = await fetch(url);
  return response as unknown as Response;
}

// ── Search ─────────────────────────────────────────────────────
// GET /api/discover/search?query=...
// Returns up to 12 search results mapped to a lightweight shape.

interface TmdbSearchResult {
  id: number;
  title: string;
  release_date: string;
  vote_average: number;
  poster_path: string | null;
  overview: string;
}

export async function searchMovies(req: Request, res: Response): Promise<void> {
  const key = apiKey(res);
  if (!key) return;

  const query = req.query['query'];
  if (!query || typeof query !== 'string' || !query.trim()) {
    res.status(400).json({ message: 'Query parameter is required.' });
    return;
  }

  try {
    const url = `${TMDB_BASE}/search/movie?api_key=${key}&query=${encodeURIComponent(query.trim())}&language=en-US&include_adult=false`;
    const raw  = await fetch(url);

    if (!raw.ok) {
      res.status(502).json({ message: `TMDB search failed (${raw.status}).` });
      return;
    }

    const data = await raw.json() as { results?: TmdbSearchResult[] };

    const results = (data.results ?? []).slice(0, 12).map(m => ({
      tmdbId:    m.id,
      title:     m.title,
      year:      m.release_date ? parseInt(m.release_date.slice(0, 4), 10) : null,
      rating:    m.vote_average ? Math.round(m.vote_average * 10) / 10 : null,
      overview:  m.overview ?? '',
      posterUrl: m.poster_path ? `${IMG_BASE}${m.poster_path}` : null,
    }));

    res.json({ results });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(502).json({ message: `TMDB request failed: ${msg}` });
  }
}

// ── Movie draft ────────────────────────────────────────────────
// GET /api/discover/movie/:tmdbId
// Fetches full details + credits in parallel, returns a MovieDraft.

interface TmdbDetails {
  title: string;
  release_date: string;
  vote_average: number;
  runtime: number | null;
  genres: { id: number; name: string }[];
  poster_path: string | null;
  overview: string;
}

interface TmdbCredits {
  crew: { job: string; name: string }[];
}

export async function getMovieDraft(req: Request, res: Response): Promise<void> {
  const key = apiKey(res);
  if (!key) return;

  const { tmdbId } = req.params;
  if (!tmdbId || isNaN(Number(tmdbId))) {
    res.status(400).json({ message: 'Valid tmdbId is required.' });
    return;
  }

  try {
    const [detailsRaw, creditsRaw] = await Promise.all([
      fetch(`${TMDB_BASE}/movie/${tmdbId}?api_key=${key}&language=en-US`),
      fetch(`${TMDB_BASE}/movie/${tmdbId}/credits?api_key=${key}&language=en-US`),
    ]);

    if (!detailsRaw.ok) {
      res.status(detailsRaw.status === 404 ? 404 : 502).json({
        message: `TMDB movie not found (${detailsRaw.status}).`,
      });
      return;
    }

    const [details, credits] = await Promise.all([
      detailsRaw.json() as Promise<TmdbDetails>,
      creditsRaw.ok ? (creditsRaw.json() as Promise<TmdbCredits>) : Promise.resolve({ crew: [] }),
    ]);

    const director = credits.crew.find(p => p.job === 'Director')?.name ?? '';

    const draft = {
      title:       details.title,
      director,
      year:        details.release_date
                     ? parseInt(details.release_date.slice(0, 4), 10)
                     : new Date().getFullYear(),
      genre:       details.genres?.[0]?.name ?? '',
      rating:      details.vote_average
                     ? Math.round(details.vote_average * 10) / 10
                     : undefined,
      duration:    details.runtime ?? undefined,
      description: details.overview ?? '',
      posterUrl:   details.poster_path ? `${IMG_BASE}${details.poster_path}` : '',
      status:      'watchlist' as const,
      favorite:    false,
    };

    res.json({ draft });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(502).json({ message: `TMDB request failed: ${msg}` });
  }
}
