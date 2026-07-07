import { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAppSelector } from '../app/hooks';
import { selectMovies, selectLoading, selectError } from '../features/movies/moviesSlice';
import { selectActivity } from '../features/activity/activitySlice';
import { timeAgo } from '../utils/timeAgo';

const MINI_COLORS = [
  '#38bdf8', '#a78bfa', '#34d399', '#fbbf24',
  '#f87171', '#67e8f9', '#818cf8', '#fb923c',
];

export default function DashboardView() {
  const movies   = useAppSelector(selectMovies);
  const loading  = useAppSelector(selectLoading);
  const error    = useAppSelector(selectError);
  const activity = useAppSelector(selectActivity);

  const uniqueGenres    = useMemo(() => new Set(movies.map(m => m.genre).filter(Boolean)).size, [movies]);
  const uniqueDirectors = useMemo(() => new Set(movies.map(m => m.director).filter(Boolean)).size, [movies]);
  const latestYear      = useMemo(() => movies.length > 0 ? Math.max(...movies.map(m => m.year)) : null, [movies]);

  const ratedMovies = useMemo(() => movies.filter(m => m.rating != null), [movies]);
  const avgRating   = useMemo(() => ratedMovies.length > 0
    ? (ratedMovies.reduce((s, m) => s + m.rating!, 0) / ratedMovies.length).toFixed(1)
    : null, [ratedMovies]);

  const timedMovies = useMemo(() => movies.filter(m => m.duration != null), [movies]);
  const avgDuration = useMemo(() => timedMovies.length > 0
    ? Math.round(timedMovies.reduce((s, m) => s + m.duration!, 0) / timedMovies.length)
    : null, [timedMovies]);

  const recent = useMemo(() => movies.slice(0, 6), [movies]);

  const now = new Date();
  const personallyRated = useMemo(() => movies.filter(m => m.personalRating != null), [movies]);
  const avgPersonalRating = useMemo(() => personallyRated.length > 0
    ? (personallyRated.reduce((s, m) => s + m.personalRating!, 0) / personallyRated.length).toFixed(1)
    : null, [personallyRated]);
  const watchedThisMonth = useMemo(() => movies.filter(m => {
    if (!m.watchedAt) return false;
    const [yr, mo] = m.watchedAt.slice(0, 10).split('-').map(Number);
    return yr === now.getFullYear() && (mo - 1) === now.getMonth();
  }).length, [movies]); // eslint-disable-line react-hooks/exhaustive-deps
  const watchedThisYear = useMemo(() => movies.filter(m => {
    if (!m.watchedAt) return false;
    return Number(m.watchedAt.slice(0, 4)) === now.getFullYear();
  }).length, [movies]); // eslint-disable-line react-hooks/exhaustive-deps

  const watchlistCount = useMemo(() => movies.filter(m => (m.status ?? 'watchlist') === 'watchlist').length, [movies]);
  const watchingCount  = useMemo(() => movies.filter(m => (m.status ?? 'watchlist') === 'watching').length, [movies]);
  const watchedCount   = useMemo(() => movies.filter(m => (m.status ?? 'watchlist') === 'watched').length, [movies]);
  const favoritesCount = useMemo(() => movies.filter(m => m.favorite === true).length, [movies]);

  const miniGenreData = useMemo(() => {
    const map = movies.reduce<Record<string, number>>((acc, m) => {
      const g = m.genre?.trim() || 'Unspecified';
      acc[g] = (acc[g] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value]) => ({ name, value }));
  }, [movies]);

  const topRated3 = useMemo(() => [...ratedMovies]
    .sort((a, b) => b.rating! - a.rating!)
    .slice(0, 3), [ratedMovies]);

  const mostCommonGenre = miniGenreData.length > 0 ? miniGenreData[0].name : null;
  const lastAdded = movies.length > 0 ? movies[0] : null;

  return (
    <div className="page">
      <header className="page-header">
        <div className="header-eyebrow">
          <span className="status-dot" />
          <span>MovieVault</span>
        </div>
        <h1>Dashboard</h1>
        <p>Your collection at a glance — metrics, recent additions, and session activity.</p>
      </header>

      {/* KPI cards */}
      {loading ? (
        <div className="loading-state" style={{ paddingTop: 0 }}>
          <span className="spinner" />
          Loading your library…
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Movies</div>
            <div className="stat-value">{movies.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Unique Genres</div>
            <div className="stat-value">{uniqueGenres}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Directors</div>
            <div className="stat-value">{uniqueDirectors}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Latest Release</div>
            <div className="stat-value">{latestYear ?? '—'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg TMDB Rating</div>
            <div className="stat-value">{avgRating != null ? `★ ${avgRating}` : '—'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Duration</div>
            <div className="stat-value">{avgDuration != null ? `${avgDuration}m` : '—'}</div>
          </div>
          <div className="stat-card stat-card-watchlist">
            <div className="stat-label">Watchlist</div>
            <div className="stat-value">{watchlistCount}</div>
          </div>
          <div className="stat-card stat-card-watching">
            <div className="stat-label">Watching</div>
            <div className="stat-value">{watchingCount}</div>
          </div>
          <div className="stat-card stat-card-watched">
            <div className="stat-label">Watched</div>
            <div className="stat-value">{watchedCount}</div>
          </div>
          <div className="stat-card stat-card-favorites">
            <div className="stat-label">Favorites</div>
            <div className="stat-value">{favoritesCount > 0 ? `★ ${favoritesCount}` : '—'}</div>
          </div>
          <div className="stat-card stat-card-personal-rating">
            <div className="stat-label">Avg My Rating</div>
            <div className="stat-value">{avgPersonalRating != null ? `♥ ${avgPersonalRating}` : '—'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">This Month</div>
            <div className="stat-value">{watchedThisMonth > 0 ? watchedThisMonth : '—'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">This Year</div>
            <div className="stat-value">{watchedThisYear > 0 ? watchedThisYear : '—'}</div>
          </div>
        </div>
      )}

      {error && (
        <div className="error-banner" style={{ marginBottom: 20 }}>
          <span className="error-icon">⚠</span>
          {error}
        </div>
      )}

      {/* Mini chart panels */}
      {!loading && movies.length > 0 && (
        <div className="mini-charts-grid">
          {/* Genre donut */}
          <div className="dash-panel">
            <div className="panel-header">
              <span className="panel-title">Genre Mix</span>
              <span className="count-badge">{miniGenreData.length} genres</span>
            </div>
            <div className="mini-chart-layout">
              <ResponsiveContainer width={150} height={150}>
                <PieChart>
                  <Pie
                    data={miniGenreData}
                    cx="50%"
                    cy="50%"
                    innerRadius={46}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {miniGenreData.map((_, i) => (
                      <Cell key={i} fill={MINI_COLORS[i % MINI_COLORS.length]} strokeWidth={0} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="mini-legend">
                {miniGenreData.map((entry, i) => (
                  <div key={entry.name} className="chart-legend-item">
                    <span className="chart-legend-dot" style={{ background: MINI_COLORS[i % MINI_COLORS.length] }} />
                    <span className="chart-legend-label">{entry.name}</span>
                    <span className="chart-legend-value">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top 3 rated */}
          <div className="dash-panel">
            <div className="panel-header">
              <span className="panel-title">Top Rated</span>
              <span className="count-badge">{ratedMovies.length} rated</span>
            </div>
            {topRated3.length === 0 ? (
              <div style={{ color: 'var(--text-3)', fontSize: 12, opacity: 0.6, paddingTop: 12 }}>
                No ratings yet — add a TMDB rating when creating or editing a movie.
              </div>
            ) : (
              topRated3.map((m, i) => (
                <div key={m._id} className="recent-item">
                  <span className="recent-index">{String(i + 1).padStart(2, '0')}</span>
                  <div className="recent-info">
                    <div className="recent-title">{m.title}</div>
                    <div className="recent-meta">{m.director} · {m.year}</div>
                  </div>
                  <span className="recent-rating">★ {m.rating!.toFixed(1)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Lower dashboard panels */}
      <div className="dash-grid">

        {/* Library Summary — replaces the old System Overview tech-stack panel */}
        <div className="dash-panel">
          <div className="panel-header">
            <span className="panel-title">Library Summary</span>
            {movies.length > 0 && <span className="badge-online">Active</span>}
          </div>

          {movies.length === 0 && !loading ? (
            <div style={{ color: 'var(--text-3)', fontSize: 12, opacity: 0.6, paddingTop: 12 }}>
              Your library is empty. Add a movie to get started.
            </div>
          ) : (
            <>
              <div className="overview-row">
                <span className="overview-key">Total Movies</span>
                <span className="overview-val">{loading ? '…' : movies.length}</span>
              </div>
              <div className="overview-row">
                <span className="overview-key">Favorites</span>
                <span className="overview-val">{favoritesCount > 0 ? `★ ${favoritesCount}` : '—'}</span>
              </div>
              <div className="overview-row">
                <span className="overview-key">Watched</span>
                <span className="overview-val">{watchedCount > 0 ? watchedCount : '—'}</span>
              </div>
              <div className="overview-row">
                <span className="overview-key">Avg My Rating</span>
                <span className="overview-val">
                  {avgPersonalRating != null ? `♥ ${avgPersonalRating}` : '—'}
                </span>
              </div>
              <div className="overview-row">
                <span className="overview-key">Top Genre</span>
                <span className="overview-val">
                  {mostCommonGenre && mostCommonGenre !== 'Unspecified' ? mostCommonGenre : '—'}
                </span>
              </div>
              <div className="overview-row">
                <span className="overview-key">Last Added</span>
                <span className="overview-val" style={{ maxWidth: 160, textAlign: 'right' }}>
                  {lastAdded ? lastAdded.title : '—'}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Recent additions */}
        <div className="dash-panel">
          <div className="panel-header">
            <span className="panel-title">Recent Movies</span>
            <span className="count-badge">{movies.length} Total</span>
          </div>

          {loading && (
            <div style={{ padding: '20px 0', color: 'var(--text-3)', fontSize: 12 }}>
              Fetching…
            </div>
          )}

          {!loading && recent.length === 0 && (
            <div style={{ padding: '20px 0', color: 'var(--text-3)', fontSize: 12, opacity: 0.6 }}>
              No movies in your library yet.
            </div>
          )}

          {!loading && recent.map((m, i) => (
            <div key={m._id} className="recent-item">
              <span className="recent-index">{String(i + 1).padStart(2, '0')}</span>
              <div className="recent-info">
                <div className="recent-title">{m.title}</div>
                <div className="recent-meta">{m.director}</div>
              </div>
              {m.rating != null && (
                <span className="recent-rating">★ {m.rating.toFixed(1)}</span>
              )}
              <span className="recent-year">{m.year}</span>
            </div>
          ))}
        </div>

        {/* Recent activity */}
        {activity.length > 0 && (
          <div className="dash-panel dash-panel-full">
            <div className="panel-header">
              <span className="panel-title">Recent Activity</span>
              <span className="count-badge">
                {activity.length} {activity.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>
            {activity.slice(0, 5).map(item => (
              <div key={item._id} className={`act-item act-item-${item.type}`}>
                <span className="act-dot" />
                <div className="act-info">
                  <span className="act-label">
                    {item.type === 'created'        ? 'Added'
                   : item.type === 'updated'        ? 'Updated'
                   : item.type === 'deleted'        ? 'Removed'
                   : item.type === 'favorited'      ? 'Favorited'
                   : item.type === 'unfavorited'    ? 'Unfavorited'
                   : item.type === 'status_changed' ? 'Status'
                   :                                  'Review'}
                  </span>
                  <span className="act-title">"{item.movieTitle}"</span>
                </div>
                <span className="act-time">{timeAgo(new Date(item.createdAt).getTime())}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
