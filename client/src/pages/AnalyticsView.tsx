import {
  ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import { useAppSelector } from '../app/hooks';
import { selectMovies, selectLoading } from '../features/movies/moviesSlice';

const COLORS = [
  '#38bdf8', '#a78bfa', '#34d399', '#fbbf24',
  '#f87171', '#67e8f9', '#818cf8', '#fb923c',
];

const TOOLTIP: React.CSSProperties = {
  background: 'rgba(9,11,22,0.97)',
  border: '1px solid rgba(56,189,248,0.15)',
  borderRadius: '6px',
  fontSize: '12px',
  color: '#e2e8f0',
  boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
};

const TICK = { fill: '#475569', fontSize: 11 };
const GRID = 'rgba(56,189,248,0.07)';
const BAR_CURSOR = { fill: 'rgba(56,189,248,0.05)' };

function ChartEmpty() {
  return (
    <div className="analytics-empty">
      <span style={{ fontSize: 28, opacity: 0.4 }}>◎</span>
      <span>Add movies to see data here.</span>
    </div>
  );
}

export default function AnalyticsView() {
  const movies  = useAppSelector(selectMovies);
  const loading = useAppSelector(selectLoading);

  // ── Genre ────────────────────────────────────────────────────
  const genreMap = movies.reduce<Record<string, number>>((acc, m) => {
    const g = m.genre?.trim() || 'Unspecified';
    acc[g] = (acc[g] || 0) + 1;
    return acc;
  }, {});
  const genreData = Object.entries(genreMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  // ── Decade ───────────────────────────────────────────────────
  const decadeMap = movies.reduce<Record<string, number>>((acc, m) => {
    const decade = `${Math.floor(m.year / 10) * 10}s`;
    acc[decade] = (acc[decade] || 0) + 1;
    return acc;
  }, {});
  const decadeData = Object.entries(decadeMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  // ── Directors ─────────────────────────────────────────────────
  const directorMap = movies.reduce<Record<string, number>>((acc, m) => {
    if (m.director) acc[m.director] = (acc[m.director] || 0) + 1;
    return acc;
  }, {});
  const directorData = Object.entries(directorMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));

  // ── Ratings ───────────────────────────────────────────────────
  const ratedMovies = movies.filter(m => m.rating != null);
  const buckets = [
    { range: '0–2', count: 0 },
    { range: '2–4', count: 0 },
    { range: '4–6', count: 0 },
    { range: '6–8', count: 0 },
    { range: '8–10', count: 0 },
  ];
  ratedMovies.forEach(m => {
    const i = Math.min(Math.floor(m.rating! / 2), 4);
    buckets[i].count++;
  });
  const ratingData = buckets.filter(b => b.count > 0);

  const topRated = [...ratedMovies]
    .sort((a, b) => b.rating! - a.rating!)
    .slice(0, 8);

  const dirChartH = Math.max(180, directorData.length * 34);

  // ── Status distribution ───────────────────────────────────────
  const statusData = [
    { name: 'Watchlist', count: movies.filter(m => (m.status ?? 'watchlist') === 'watchlist').length, fill: '#38bdf8' },
    { name: 'Watching',  count: movies.filter(m => (m.status ?? 'watchlist') === 'watching').length,  fill: '#a78bfa' },
    { name: 'Watched',   count: movies.filter(m => (m.status ?? 'watchlist') === 'watched').length,   fill: '#34d399' },
  ].filter(d => d.count > 0);
  const favCount = movies.filter(m => m.favorite === true).length;

  // ── Personal rating distribution ──────────────────────────────
  const personallyRatedMovies = movies.filter(m => m.personalRating != null);
  const personalBuckets = [
    { range: '1–3', count: 0 },
    { range: '3–5', count: 0 },
    { range: '5–7', count: 0 },
    { range: '7–9', count: 0 },
    { range: '9–10', count: 0 },
  ];
  personallyRatedMovies.forEach(m => {
    const r = m.personalRating!;
    if (r <= 3) personalBuckets[0].count++;
    else if (r <= 5) personalBuckets[1].count++;
    else if (r <= 7) personalBuckets[2].count++;
    else if (r <= 9) personalBuckets[3].count++;
    else personalBuckets[4].count++;
  });
  const personalRatingData = personalBuckets.filter(b => b.count > 0);

  // ── Watched by month ──────────────────────────────────────────
  const watchedByMonthMap = movies
    .filter(m => m.watchedAt)
    .reduce<Record<string, number>>((acc, m) => {
      // Use the YYYY-MM prefix of the ISO string directly to avoid timezone offset
      const key = m.watchedAt!.slice(0, 7);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  const watchedByMonthData = Object.entries(watchedByMonthMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, count]) => {
      const [yr, mo] = key.split('-').map(Number);
      const label = new Date(yr, mo - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      return { name: label, count };
    });

  return (
    <div className="page">
      <header className="page-header">
        <div className="view-eyebrow">Insights</div>
        <h1>Analytics</h1>
        <p>Visual breakdown of your collection — genre mix, decades, directors, ratings, and watch habits.</p>
      </header>

      {loading && (
        <div className="loading-state">
          <span className="spinner" />
          Loading analytics data…
        </div>
      )}

      {!loading && (
        <div className="analytics-grid">

          {/* ── Pie: Genre distribution ───────────────────────── */}
          <div className="analytics-panel">
            <div className="panel-header">
              <span className="panel-title">Movies by Genre</span>
              <span className="count-badge">{genreData.length} genres</span>
            </div>
            {genreData.length === 0 ? <ChartEmpty /> : (
              <>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={genreData}
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={96}
                      paddingAngle={2}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {genreData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} strokeWidth={0} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="chart-legend">
                  {genreData.map((entry, i) => (
                    <div key={entry.name} className="chart-legend-item">
                      <span className="chart-legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="chart-legend-label">{entry.name}</span>
                      <span className="chart-legend-value">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* ── Bar: Movies by Decade ─────────────────────────── */}
          <div className="analytics-panel">
            <div className="panel-header">
              <span className="panel-title">Movies by Decade</span>
              <span className="count-badge">{decadeData.length} decades</span>
            </div>
            {decadeData.length === 0 ? <ChartEmpty /> : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={decadeData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
                  <YAxis tick={TICK} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP} cursor={BAR_CURSOR} />
                  <Bar dataKey="count" name="Movies" fill="#38bdf8" radius={[4, 4, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* ── Horizontal Bar: Top Directors ─────────────────── */}
          <div className="analytics-panel full">
            <div className="panel-header">
              <span className="panel-title">Top Directors</span>
              <span className="count-badge">{directorData.length} directors</span>
            </div>
            {directorData.length === 0 ? <ChartEmpty /> : (
              <ResponsiveContainer width="100%" height={dirChartH}>
                <BarChart
                  data={directorData}
                  layout="vertical"
                  margin={{ top: 4, right: 32, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                  <XAxis
                    type="number"
                    tick={TICK}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={142}
                    tick={TICK}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP} cursor={BAR_CURSOR} />
                  <Bar dataKey="count" name="Movies" fill="#a78bfa" radius={[0, 4, 4, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* ── Bar: Rating Distribution ──────────────────────── */}
          {ratingData.length >= 2 && (
            <div className="analytics-panel">
              <div className="panel-header">
                <span className="panel-title">Rating Distribution</span>
                <span className="count-badge">{ratedMovies.length} rated</span>
              </div>
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={ratingData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="range" tick={TICK} axisLine={false} tickLine={false} />
                  <YAxis tick={TICK} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP} cursor={{ fill: 'rgba(251,191,36,0.06)' }} />
                  <Bar dataKey="count" name="Movies" fill="#fbbf24" radius={[4, 4, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* ── Bar: Watch Status ────────────────────────────── */}
          <div className="analytics-panel">
            <div className="panel-header">
              <span className="panel-title">Watch Status</span>
              <span className="count-badge">{movies.length} movies</span>
            </div>
            {statusData.length === 0 ? <ChartEmpty /> : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={statusData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                    <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
                    <YAxis tick={TICK} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={TOOLTIP} cursor={{ fill: 'rgba(56,189,248,0.04)' }} />
                    <Bar dataKey="count" name="Movies" radius={[4, 4, 0, 0]} maxBarSize={56}>
                      {statusData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                {favCount > 0 && (
                  <div style={{ paddingTop: 10, borderTop: '1px solid rgba(56,189,248,0.07)', marginTop: 4, fontSize: 12, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: 'var(--amber)', fontSize: 14 }}>★</span>
                    <span><span style={{ color: 'var(--amber)', fontWeight: 700 }}>{favCount}</span> {favCount === 1 ? 'movie' : 'movies'} marked as favorite</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* ── Bar: Personal Rating Distribution ────────────── */}
          {personalRatingData.length >= 2 && (
            <div className="analytics-panel">
              <div className="panel-header">
                <span className="panel-title">My Rating Distribution</span>
                <span className="count-badge">{personallyRatedMovies.length} rated</span>
              </div>
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={personalRatingData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="range" tick={TICK} axisLine={false} tickLine={false} />
                  <YAxis tick={TICK} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP} cursor={{ fill: 'rgba(52,211,153,0.06)' }} />
                  <Bar dataKey="count" name="Movies" fill="#34d399" radius={[4, 4, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* ── Bar: Watched by Month ─────────────────────────── */}
          {watchedByMonthData.length >= 2 && (
            <div className="analytics-panel">
              <div className="panel-header">
                <span className="panel-title">Watched by Month</span>
                <span className="count-badge">{watchedByMonthData.reduce((s, d) => s + d.count, 0)} logged</span>
              </div>
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={watchedByMonthData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
                  <YAxis tick={TICK} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP} cursor={{ fill: 'rgba(167,139,250,0.06)' }} />
                  <Bar dataKey="count" name="Movies" fill="#a78bfa" radius={[4, 4, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* ── List: Top Rated ───────────────────────────────── */}
          {topRated.length > 0 && (
            <div className={`analytics-panel${ratingData.length < 2 ? ' full' : ''}`}>
              <div className="panel-header">
                <span className="panel-title">Top Rated</span>
                <span className="count-badge">{topRated.length} rated</span>
              </div>
              {topRated.map((m, i) => (
                <div key={m._id} className="analytics-row">
                  <span className="analytics-rank">{i + 1}</span>
                  <span className="analytics-label" title={m.title}>{m.title}</span>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar rated-bar"
                      style={{ width: `${Math.max((m.rating! / 10) * 100, 2)}%` }}
                    />
                  </div>
                  <span className="analytics-count" style={{ color: 'var(--amber)', width: 40 }}>
                    ★ {m.rating!.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          )}

        </div>
      )}
    </div>
  );
}
