import { useState } from 'react';
import toast from 'react-hot-toast';
import type { Movie, MovieStatus } from '../features/movies/movieTypes';
import { useAppDispatch } from '../app/hooks';
import { updateMovie } from '../features/movies/moviesSlice';
import { createActivity } from '../features/activity/activitySlice';

interface MovieItemProps {
  movie: Movie;
  onEdit: (movie: Movie) => void;
  onDelete: (id: string) => void;
}

const STATUS_LABELS: Record<MovieStatus, string> = {
  watchlist: 'Watchlist',
  watching:  'Watching',
  watched:   'Watched',
};

export default function MovieItem({ movie, onEdit, onDelete }: MovieItemProps) {
  const dispatch = useAppDispatch();
  const [imgError, setImgError] = useState(false);
  const hasPoster = !!movie.posterUrl && !imgError;

  const currentStatus   = movie.status   ?? 'watchlist';
  const currentFavorite = movie.favorite ?? false;

  const { _id, ...rest } = movie;

  const handleToggleFavorite = async () => {
    try {
      await dispatch(updateMovie({
        id:    _id,
        draft: { ...rest, favorite: !currentFavorite },
      })).unwrap();
      toast.success(currentFavorite ? 'Removed from favorites' : 'Added to favorites');
      dispatch(createActivity({
        type:       currentFavorite ? 'unfavorited' : 'favorited',
        movieTitle: movie.title,
        movieId:    _id,
      }));
    } catch {
      toast.error('Could not update favorite.');
    }
  };

  const handleStatusChange = async (newStatus: MovieStatus) => {
    if (newStatus === currentStatus) return;
    try {
      await dispatch(updateMovie({
        id:    _id,
        draft: { ...rest, status: newStatus },
      })).unwrap();
      toast.success(`Moved to ${STATUS_LABELS[newStatus]}`);
      dispatch(createActivity({
        type:       'status_changed',
        movieTitle: movie.title,
        movieId:    _id,
        message:    `Status changed to ${STATUS_LABELS[newStatus]}`,
      }));
    } catch {
      toast.error('Could not update status.');
    }
  };

  const watchedLabel = movie.watchedAt
    ? new Date(movie.watchedAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
      })
    : null;

  return (
    <li className="movie-card">

      {/* ── Poster ─────────────────────────────────────── */}
      <div className="movie-card-poster">
        {hasPoster ? (
          <img
            src={movie.posterUrl!}
            alt={movie.title}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="movie-card-no-poster">🎬</div>
        )}
      </div>

      {/* ── Body ───────────────────────────────────────── */}
      <div className="movie-card-body">

        {/* Title row + badges */}
        <div className="movie-card-header">
          <h3 className="movie-card-title">{movie.title}</h3>
          <div className="movie-card-badges">
            <span className={`card-status-badge card-status-${currentStatus}`}>
              {STATUS_LABELS[currentStatus]}
            </span>
            {movie.rating != null && (
              <span className="card-tmdb-badge" title="TMDB rating">
                ★ {movie.rating.toFixed(1)}
              </span>
            )}
            {movie.personalRating != null && (
              <span className="card-personal-badge" title="My rating">
                ♥ {movie.personalRating.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        {/* Director · Year · Genre · Duration */}
        <div className="movie-card-meta">
          <span className="card-director">{movie.director}</span>
          <span className="meta-dot" />
          <span>{movie.year}</span>
          {movie.genre && (
            <>
              <span className="meta-dot" />
              <span className="card-genre-tag">{movie.genre}</span>
            </>
          )}
          {movie.duration != null && (
            <>
              <span className="meta-dot" />
              <span>{movie.duration}m</span>
            </>
          )}
        </div>

        {/* TMDB description */}
        {movie.description && (
          <p className="movie-card-description">{movie.description}</p>
        )}

        {/* Personal notes */}
        {movie.notes && (
          <p className="movie-card-notes">"{movie.notes}"</p>
        )}

        {/* Watched date */}
        {watchedLabel && (
          <div className="movie-card-watched">✓ Watched {watchedLabel}</div>
        )}
      </div>

      {/* ── Actions ────────────────────────────────────── */}
      <div className="movie-card-actions">
        <button
          type="button"
          className={`fav-btn${currentFavorite ? ' active' : ''}`}
          onClick={handleToggleFavorite}
          aria-label={currentFavorite ? `Remove ${movie.title} from favorites` : `Add ${movie.title} to favorites`}
          title={currentFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {currentFavorite ? '★ Favorite' : '☆ Add Favorite'}
        </button>

        <select
          className="movie-card-status-select"
          value={currentStatus}
          onChange={e => handleStatusChange(e.target.value as MovieStatus)}
          aria-label={`Watch status for ${movie.title}`}
        >
          <option value="watchlist">Watchlist</option>
          <option value="watching">Watching</option>
          <option value="watched">Watched</option>
        </select>

        <button
          type="button"
          className="card-edit-btn"
          onClick={() => onEdit(movie)}
          aria-label={`Edit ${movie.title}`}
        >
          Edit
        </button>

        <button
          type="button"
          className="card-delete-btn"
          onClick={() => onDelete(movie._id)}
          aria-label={`Delete ${movie.title}`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
