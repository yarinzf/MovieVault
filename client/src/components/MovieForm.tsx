import { useEffect, useState } from 'react';
import type { Movie, MovieDraft } from '../features/movies/movieTypes';

interface MovieFormProps {
  editing: Movie | null;
  onSubmit: (draft: MovieDraft, id?: string) => void;
  onCancel: () => void;
}

const empty: MovieDraft = {
  title: '', director: '', year: new Date().getFullYear(), genre: '',
  rating: undefined, duration: undefined, description: '', posterUrl: '',
  status: 'watchlist', favorite: false,
  personalRating: undefined, notes: undefined, watchedAt: undefined,
};

export default function MovieForm({ editing, onSubmit, onCancel }: MovieFormProps) {
  const [draft, setDraft] = useState<MovieDraft>(empty);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setFormError('');
    if (editing) {
      const { _id, ...rest } = editing;
      setDraft({
        ...rest,
        status:         rest.status   ?? 'watchlist',
        favorite:       rest.favorite ?? false,
        personalRating: rest.personalRating,
        notes:          rest.notes ?? '',
        watchedAt:      rest.watchedAt ? rest.watchedAt.slice(0, 10) : '',
      });
    } else {
      setDraft(empty);
    }
  }, [editing]);

  const handleChange = (field: keyof MovieDraft, value: string) => {
    setFormError('');
    setDraft((prev) => {
      if (field === 'year') return { ...prev, year: Number(value) };
      if (field === 'rating' || field === 'duration' || field === 'personalRating')
        return { ...prev, [field]: value === '' ? undefined : Number(value) } as MovieDraft;
      return { ...prev, [field]: value } as MovieDraft;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.director.trim()) {
      setFormError('Title and Director are required.');
      return;
    }
    if (draft.rating != null && (draft.rating < 0 || draft.rating > 10)) {
      setFormError('Rating must be between 0 and 10.');
      return;
    }
    if (draft.duration != null && draft.duration < 1) {
      setFormError('Duration must be at least 1 minute.');
      return;
    }
    if (draft.personalRating != null && (draft.personalRating < 1 || draft.personalRating > 10)) {
      setFormError('Personal rating must be between 1 and 10.');
      return;
    }
    setFormError('');
    const submitDraft: MovieDraft = {
      ...draft,
      watchedAt: draft.watchedAt || undefined,
    };
    onSubmit(submitDraft, editing?._id);
    if (!editing) setDraft(empty);
  };

  return (
    <form className="movie-form" onSubmit={handleSubmit} noValidate>

      {/* ── Form header ─────────────────────────────────── */}
      <div className="movie-form-header">
        <div>
          <div className="movie-form-title">{editing ? 'Edit Movie' : 'Add Movie'}</div>
          <div className="movie-form-sub">
            {editing
              ? 'Update the details below and save.'
              : 'Fill in the details to add a film to your library.'}
          </div>
        </div>
        {editing && <span className="form-editing-badge">Editing</span>}
      </div>

      {formError && <div className="form-error">{formError}</div>}

      {/* ── Basic Info ──────────────────────────────────── */}
      <div className="form-section">
        <div className="form-section-label">Basic Info</div>
        <div className="form-field">
          <label htmlFor="title">
            Title <span className="form-required">*</span>
          </label>
          <input
            id="title"
            placeholder="e.g. Inception"
            value={draft.title}
            onChange={e => handleChange('title', e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="director">
            Director <span className="form-required">*</span>
          </label>
          <input
            id="director"
            placeholder="e.g. Christopher Nolan"
            value={draft.director}
            onChange={e => handleChange('director', e.target.value)}
          />
        </div>
      </div>

      {/* ── Metadata ────────────────────────────────────── */}
      <div className="form-section">
        <div className="form-section-label">Metadata</div>
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="year">Year</label>
            <input
              id="year"
              type="number"
              placeholder="e.g. 2010"
              value={draft.year}
              onChange={e => handleChange('year', e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="genre">Genre</label>
            <input
              id="genre"
              placeholder="e.g. Sci-Fi"
              value={draft.genre ?? ''}
              onChange={e => handleChange('genre', e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="rating">TMDB Rating (0–10)</label>
            <input
              id="rating"
              type="number"
              min="0"
              max="10"
              step="0.1"
              placeholder="e.g. 8.5"
              value={draft.rating ?? ''}
              onChange={e => handleChange('rating', e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="duration">Duration (min)</label>
            <input
              id="duration"
              type="number"
              min="1"
              placeholder="e.g. 148"
              value={draft.duration ?? ''}
              onChange={e => handleChange('duration', e.target.value)}
            />
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="posterUrl">Poster URL</label>
          <input
            id="posterUrl"
            type="url"
            placeholder="https://…"
            value={draft.posterUrl ?? ''}
            onChange={e => handleChange('posterUrl', e.target.value)}
          />
        </div>
      </div>

      {/* ── Collection ──────────────────────────────────── */}
      <div className="form-section">
        <div className="form-section-label">Collection</div>
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="status">Watch Status</label>
            <select
              id="status"
              value={draft.status ?? 'watchlist'}
              onChange={e => handleChange('status', e.target.value)}
            >
              <option value="watchlist">Watchlist</option>
              <option value="watching">Watching</option>
              <option value="watched">Watched</option>
            </select>
          </div>
          <div className="form-field">
            <label>Favorite</label>
            <button
              type="button"
              className={`form-fav-toggle${draft.favorite ? ' active' : ''}`}
              onClick={() => setDraft(prev => ({ ...prev, favorite: !prev.favorite }))}
            >
              {draft.favorite ? '★ Marked as Favorite' : '☆ Mark as Favorite'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Description ─────────────────────────────────── */}
      <div className="form-section">
        <div className="form-section-label">
          Synopsis <span className="form-hint">TMDB</span>
        </div>
        <div className="form-field">
          <textarea
            id="description"
            placeholder="Brief movie synopsis…"
            value={draft.description ?? ''}
            onChange={e => handleChange('description', e.target.value)}
            rows={3}
          />
        </div>
      </div>

      {/* ── Personal Review ──────────────────────────────── */}
      <div className="form-section">
        <div className="form-section-label">Personal Review</div>
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="personalRating">My Rating (1–10)</label>
            <input
              id="personalRating"
              type="number"
              min="1"
              max="10"
              step="0.1"
              placeholder="e.g. 9.0"
              value={draft.personalRating ?? ''}
              onChange={e => handleChange('personalRating', e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="watchedAt">Date Watched</label>
            <input
              id="watchedAt"
              type="date"
              value={draft.watchedAt ?? ''}
              onChange={e => handleChange('watchedAt', e.target.value)}
            />
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            placeholder="Your thoughts on this movie…"
            value={draft.notes ?? ''}
            onChange={e => handleChange('notes', e.target.value)}
            rows={3}
          />
        </div>
      </div>

      {/* ── Actions ─────────────────────────────────────── */}
      <div className="form-actions">
        <button type="submit" className="form-submit-btn">
          {editing ? 'Update Movie' : 'Add to Library'}
        </button>
        {editing && (
          <button type="button" className="form-cancel-btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
