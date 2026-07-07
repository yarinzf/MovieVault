import { useAppSelector } from '../app/hooks';
import { selectMovies } from '../features/movies/moviesSlice';
import {
  selectActivity,
  selectActivityLoading,
  selectActivityError,
} from '../features/activity/activitySlice';
import type { ActivityItem } from '../features/activity/activitySlice';
import { timeAgo } from '../utils/timeAgo';

type DotType = 'action' | 'warn';

function dotType(item: ActivityItem): DotType {
  return item.type === 'deleted' ? 'warn' : 'action';
}

function eventLabel(item: ActivityItem): string {
  switch (item.type) {
    case 'created':        return `"${item.movieTitle}" added to library`;
    case 'updated':        return `"${item.movieTitle}" updated`;
    case 'deleted':        return `"${item.movieTitle}" removed from library`;
    case 'favorited':      return `"${item.movieTitle}" added to favorites`;
    case 'unfavorited':    return `"${item.movieTitle}" removed from favorites`;
    case 'status_changed': return `"${item.movieTitle}" status changed`;
    case 'review_updated': return `"${item.movieTitle}" review updated`;
  }
}

function eventSub(item: ActivityItem): string {
  if (item.message) return item.message;
  switch (item.type) {
    case 'created':        return 'Movie added via form or TMDB discovery';
    case 'updated':        return 'Movie details edited and saved';
    case 'deleted':        return 'Movie permanently removed from library';
    case 'favorited':      return 'Marked as a favorite';
    case 'unfavorited':    return 'Removed from favorites';
    case 'status_changed': return 'Watch status updated';
    case 'review_updated': return 'Personal rating or notes updated';
  }
}

export default function ActivityView() {
  const movies         = useAppSelector(selectMovies);
  const activity       = useAppSelector(selectActivity);
  const activityLoading = useAppSelector(selectActivityLoading);
  const activityError  = useAppSelector(selectActivityError);

  // Timeline is already newest-first from the API; reverse for chronological display
  const timeline = [...activity].reverse();

  return (
    <div className="page">
      <header className="page-header">
        <div className="view-eyebrow">Logs</div>
        <h1>Activity Log</h1>
        <p>A persistent audit trail of your movie library changes.</p>
      </header>

      {activityLoading && (
        <div className="loading-state">
          <span className="spinner" />
          Loading activity…
        </div>
      )}

      {activityError && (
        <div className="error-banner" style={{ marginBottom: 20 }}>
          <span className="error-icon">⚠</span>
          {activityError}
        </div>
      )}

      {!activityLoading && (
        <div className="activity-grid">
          {/* Timeline */}
          <div className="activity-panel">
            <div className="panel-header">
              <span className="panel-title">Event Timeline</span>
              <span className="count-badge">{activity.length} event{activity.length !== 1 ? 's' : ''}</span>
            </div>

            <div className="timeline">
              {timeline.map((item, i) => (
                <div key={item._id} className="timeline-item">
                  <div className="timeline-spine">
                    <div className={`timeline-dot ${dotType(item)}`} />
                    {i < timeline.length - 1 && <div className="timeline-line" />}
                  </div>
                  <div className="timeline-body">
                    <div className="timeline-label">{eventLabel(item)}</div>
                    <div className="timeline-sub">{eventSub(item)}</div>
                    <div className="timeline-time">{timeAgo(new Date(item.createdAt).getTime())}</div>
                  </div>
                </div>
              ))}

              {activity.length === 0 && (
                <div className="timeline-item" style={{ opacity: 0.4 }}>
                  <div className="timeline-spine">
                    <div className="timeline-dot" />
                  </div>
                  <div className="timeline-body">
                    <div className="timeline-label" style={{ fontWeight: 400 }}>
                      No activity yet
                    </div>
                    <div className="timeline-sub">
                      Add, edit, or delete a movie to record your first event.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Legend */}
            <div className="activity-panel">
              <div className="panel-header">
                <span className="panel-title">Legend</span>
              </div>
              <div className="overview-row">
                <span className="overview-key" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', display: 'inline-block', boxShadow: '0 0 6px var(--green)' }} />
                  Action
                </span>
                <span className="overview-val">Library changes</span>
              </div>
              <div className="overview-row">
                <span className="overview-key" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--red)', display: 'inline-block', boxShadow: '0 0 6px rgba(248,113,113,0.5)' }} />
                  Remove
                </span>
                <span className="overview-val">Deletions</span>
              </div>
            </div>

            {/* Library Stats */}
            <div className="activity-panel">
              <div className="panel-header">
                <span className="panel-title">Library Stats</span>
              </div>
              <div className="overview-row">
                <span className="overview-key">Movies</span>
                <span className="overview-val">{movies.length} in library</span>
              </div>
              <div className="overview-row">
                <span className="overview-key">Total Activities</span>
                <span className="overview-val">{activity.length} logged</span>
              </div>
              <div className="overview-row">
                <span className="overview-key">Store</span>
                <span className="overview-val"><span className="badge-online">Healthy</span></span>
              </div>
              <div className="overview-row">
                <span className="overview-key">API</span>
                <span className="overview-val"><span className="badge-online">Connected</span></span>
              </div>
            </div>

            {/* Persistence note */}
            <div className="activity-note">
              ✓ Activity is persisted to your account and survives page reloads and sign-out.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
