import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { createMovie, selectMovies } from '../features/movies/moviesSlice';
import { createActivity } from '../features/activity/activitySlice';
import { discoverApi, type DiscoverResult } from '../features/discover/discoverApi';

const normalize = (s: string) => s.toLowerCase().trim().replace(/\s+/g, ' ');

export default function MovieDiscovery() {
  const dispatch = useAppDispatch();
  const movies   = useAppSelector(selectMovies);

  const isAlreadyInLibrary = (result: DiscoverResult): boolean =>
    movies.some(m => {
      if (normalize(m.title) !== normalize(result.title)) return false;
      if (result.year) return m.year === result.year;
      return true;
    });

  const [query,     setQuery]     = useState('');
  const [results,   setResults]   = useState<DiscoverResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchErr, setSearchErr] = useState('');
  const [addingId,  setAddingId]  = useState<number | null>(null);
  const [addedIds,  setAddedIds]  = useState<Set<number>>(new Set());

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchErr('');
    setSearching(true);
    setResults([]);
    try {
      const data = await discoverApi.search(query);
      setResults(data);
      if (data.length === 0) setSearchErr('No results found. Try a different title.');
    } catch (err: unknown) {
      const msg =
        (err as any)?.response?.data?.message ??
        (err instanceof Error ? err.message : 'Search failed.');
      setSearchErr(msg);
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setResults([]);
    setSearchErr('');
    setAddingId(null);
  };

  const canClear = query !== '' || results.length > 0 || searchErr !== '';

  const handleAdd = async (result: DiscoverResult) => {
    if (addedIds.has(result.tmdbId) || isAlreadyInLibrary(result) || addingId !== null) return;
    setAddingId(result.tmdbId);
    try {
      const draft   = await discoverApi.getDraft(result.tmdbId);
      const created = await dispatch(createMovie(draft)).unwrap();
      toast.success(`"${created.title}" added to your library`);
      dispatch(createActivity({ type: 'created', movieTitle: created.title, movieId: created._id }));
      setAddedIds(prev => new Set(prev).add(result.tmdbId));
    } catch (err: unknown) {
      const msg =
        (err as any)?.response?.data?.message ??
        (err instanceof Error ? err.message : 'Could not add movie.');
      toast.error(msg);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="discovery-panel">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="discovery-header">
        <div>
          <div className="discovery-title">Discover Movies</div>
          <div className="discovery-sub">
            Search the TMDB database — metadata auto-fills when you add.
          </div>
        </div>
        <span className="discovery-powered-badge">Powered by TMDB</span>
      </div>

      {/* ── Search ─────────────────────────────────────────── */}
      <form className="discovery-search-row" onSubmit={handleSearch}>
        <div className="discovery-search-inner">
          <span className="discovery-search-icon">⌕</span>
          <input
            className="discovery-search-input"
            placeholder="Search for any movie title…"
            value={query}
            onChange={e => { setQuery(e.target.value); setSearchErr(''); }}
            disabled={searching}
            aria-label="Search TMDB for a movie"
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          className="discovery-search-btn"
          disabled={searching || !query.trim()}
        >
          {searching ? <span className="spinner" /> : 'Search'}
        </button>
        {canClear && (
          <button
            type="button"
            className="discovery-clear-btn"
            onClick={handleClearSearch}
            disabled={searching}
          >
            Clear
          </button>
        )}
      </form>

      {/* ── Error ──────────────────────────────────────────── */}
      {searchErr && (
        <div className="discovery-error">{searchErr}</div>
      )}

      {/* ── Results ────────────────────────────────────────── */}
      {results.length > 0 && (
        <div className="discovery-results">
          {results.map(r => {
            const isAdded  = addedIds.has(r.tmdbId) || isAlreadyInLibrary(r);
            const isAdding = addingId === r.tmdbId;
            return (
              <div key={r.tmdbId} className={`discovery-card${isAdded ? ' added' : ''}`}>
                <div className="discovery-card-poster">
                  {r.posterUrl ? (
                    <img src={r.posterUrl} alt={r.title} loading="lazy" />
                  ) : (
                    <div className="discovery-card-no-poster">🎬</div>
                  )}
                </div>

                <div className="discovery-card-body">
                  <div className="discovery-card-title" title={r.title}>{r.title}</div>
                  <div className="discovery-card-meta">
                    {r.year && <span>{r.year}</span>}
                    {r.rating != null && r.rating > 0 && (
                      <span className="discovery-card-rating">★ {r.rating.toFixed(1)}</span>
                    )}
                  </div>

                  {r.overview && (
                    <p className="discovery-card-overview">{r.overview}</p>
                  )}

                  <button
                    type="button"
                    className={`discovery-add-btn${isAdded ? ' added' : ''}`}
                    onClick={() => handleAdd(r)}
                    disabled={isAdded || isAdding || addingId !== null}
                    title={isAdded ? 'This movie is already in your library' : undefined}
                  >
                    {isAdding ? (
                      <span className="spinner" />
                    ) : isAdded ? (
                      '✓ In Library'
                    ) : (
                      '+ Add to Library'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
