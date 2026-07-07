import { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import MovieForm      from '../components/MovieForm';
import MovieList      from '../components/MovieList';
import MovieDiscovery from '../components/MovieDiscovery';
import type { Movie, MovieDraft } from '../features/movies/movieTypes';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  createMovie, deleteMovie, updateMovie,
  selectMovies, selectLoading, selectError,
} from '../features/movies/moviesSlice';
import { createActivity } from '../features/activity/activitySlice';

type SortKey      = 'newest' | 'oldest' | 'az';
type StatusFilter = 'all' | 'watchlist' | 'watching' | 'watched' | 'favorites';

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all',       label: 'All' },
  { key: 'watchlist', label: 'Watchlist' },
  { key: 'watching',  label: 'Watching' },
  { key: 'watched',   label: 'Watched' },
  { key: 'favorites', label: 'Favorites' },
];

export default function MoviesPage() {
  const [editing, setEditing] = useState<Movie | null>(null);
  const dispatch = useAppDispatch();

  const movies  = useAppSelector(selectMovies);
  const loading = useAppSelector(selectLoading);
  const error   = useAppSelector(selectError);

  const handleSubmit = async (draft: MovieDraft, _id?: string) => {
    try {
      if (_id) {
        const result = await dispatch(updateMovie({ id: _id, draft })).unwrap();
        toast.success(`"${result.title}" updated`);
        dispatch(createActivity({ type: 'updated', movieTitle: result.title, movieId: result._id }));
      } else {
        const result = await dispatch(createMovie(draft)).unwrap();
        toast.success(`"${result.title}" added to library`);
        dispatch(createActivity({ type: 'created', movieTitle: result.title, movieId: result._id }));
      }
      setEditing(null);
    } catch {
      toast.error(_id ? 'Failed to update movie.' : 'Failed to add movie.');
    }
  };

  const handleEdit   = (movie: Movie) => setEditing(movie);

  const handleDelete = async (id: string) => {
    const title = movies.find(m => m._id === id)?.title ?? 'Movie';
    try {
      await dispatch(deleteMovie(id)).unwrap();
      toast.success(`"${title}" removed from library`);
      dispatch(createActivity({ type: 'deleted', movieTitle: title, movieId: id }));
    } catch {
      toast.error('Failed to delete movie.');
    }
  };

  // ── Local UI state ─────────────────────────────────────────
  const [search,       setSearch]       = useState('');
  const [genreFilter,  setGenreFilter]  = useState('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sort,         setSort]         = useState<SortKey>('newest');

  const allGenres = useMemo(() => [
    'All',
    ...Array.from(new Set(movies.map(m => m.genre).filter((g): g is string => Boolean(g)))).sort(),
  ], [movies]);

  const statusCounts = useMemo(() => ({
    watchlist: movies.filter(m => (m.status ?? 'watchlist') === 'watchlist').length,
    watching:  movies.filter(m => (m.status ?? 'watchlist') === 'watching').length,
    watched:   movies.filter(m => (m.status ?? 'watchlist') === 'watched').length,
    favorites: movies.filter(m => m.favorite === true).length,
  }), [movies]);

  const displayed = useMemo(() => movies
    .filter(m => {
      if (statusFilter === 'favorites') return m.favorite === true;
      if (statusFilter !== 'all') return (m.status ?? 'watchlist') === statusFilter;
      return true;
    })
    .filter(m => {
      const q = search.toLowerCase().trim();
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q) ||
        (m.genre?.toLowerCase().includes(q) ?? false)
      );
    })
    .filter(m => {
      if (genreFilter !== 'All') return m.genre === genreFilter;
      return true;
    })
    .sort((a, b) => {
      if (sort === 'newest') return b.year - a.year;
      if (sort === 'oldest') return a.year - b.year;
      return a.title.localeCompare(b.title);
    }), [movies, statusFilter, search, genreFilter, sort]);

  const isFiltered = search.trim() !== '' || genreFilter !== 'All' || statusFilter !== 'all';

  return (
    <div className="page">

      {/* ── Page header ─────────────────────────────────── */}
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <div className="view-eyebrow">Library</div>
            <h1>Movie Library</h1>
            <p>Manage, discover, review, and organize your personal movie collection.</p>
          </div>
          <div className="page-header-badge">
            <span className="header-sync-badge">
              <span className="header-sync-dot" />
              {loading ? 'Syncing…' : `${movies.length} film${movies.length === 1 ? '' : 's'} synced`}
            </span>
          </div>
        </div>
      </header>

      {error && (
        <div className="error-banner" style={{ marginBottom: 20 }}>
          <span className="error-icon">⚠</span>
          {error}
        </div>
      )}

      {/* ── TMDB Discovery ──────────────────────────────── */}
      <MovieDiscovery />

      {/* ── Main layout: form + library ─────────────────── */}
      <section className="layout">

        {/* Left: editor panel */}
        <MovieForm
          editing={editing}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />

        {/* Right: library panel */}
        <div className="list-panel" style={{ padding: 0 }}>

          {/* Panel header */}
          <div className="library-panel-header">
            <div className="library-panel-title-row">
              <span className="panel-title">My Library</span>
              {!loading && (
                <span className="count-badge">
                  {movies.length} {movies.length === 1 ? 'film' : 'films'}
                </span>
              )}
            </div>
          </div>

          {loading && (
            <div className="loading-state" style={{ padding: '20px 24px' }}>
              <span className="spinner" />
              Fetching your library…
            </div>
          )}

          {!loading && movies.length > 0 && (
            <div className="library-controls">

              {/* Status + Favorites filter pills */}
              <div className="status-filter-row">
                {STATUS_FILTERS.map(({ key, label }) => {
                  const count = key === 'all'
                    ? movies.length
                    : statusCounts[key as keyof typeof statusCounts];
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`status-pill status-pill-${key}${statusFilter === key ? ' active' : ''}`}
                      onClick={() => setStatusFilter(key)}
                    >
                      {key === 'favorites' ? `★ ${label}` : label}
                      <span className="status-pill-count">{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Search + Sort */}
              <div className="controls-row">
                <div className="search-wrap" style={{ flex: 1 }}>
                  <span className="search-icon">⌕</span>
                  <input
                    className="search-input"
                    placeholder="Search title, director, genre…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <select
                  className="sort-select"
                  value={sort}
                  onChange={e => setSort(e.target.value as SortKey)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="az">A → Z</option>
                </select>
              </div>

              {/* Genre pills */}
              {allGenres.length > 1 && (
                <div className="genre-pills">
                  {allGenres.map(g => (
                    <button
                      key={g}
                      type="button"
                      className={`genre-pill${genreFilter === g ? ' active' : ''}`}
                      onClick={() => setGenreFilter(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Movie list */}
          <div className="library-list-area">
            <MovieList
              movies={displayed}
              totalCount={movies.length}
              isFiltered={isFiltered}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
