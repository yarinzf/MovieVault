import { Request, Response } from 'express';
import { Movie } from '../models/Movie';

// ── Ownership helper ───────────────────────────────────────────
// Returns the document if it exists and is owned by the requesting user.
// Writes the appropriate error response and returns null otherwise.
async function findOwned(
  movieId: string,
  userId: string,
  res: Response,
) {
  const movie = await Movie.findById(movieId);
  if (!movie) {
    res.status(404).json({ message: 'Movie not found' });
    return null;
  }
  // Old documents without an owner field are treated as unowned —
  // no user can claim or modify them via this API.
  if (movie.owner?.toString() !== userId) {
    res.status(403).json({ message: 'Access denied.' });
    return null;
  }
  return movie;
}

// Watching a movie sets a historical "watched on" date. It should only ever
// be filled in automatically — never overwritten or cleared automatically —
// so it's only set here when the movie is becoming "watched" and has no date yet.
function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

function shouldAutoSetWatchedAt(
  nextStatus: unknown,
  incomingWatchedAt: unknown,
  existingWatchedAt: unknown,
): boolean {
  return nextStatus === 'watched' && isEmpty(incomingWatchedAt) && isEmpty(existingWatchedAt);
}

// ── Route handlers ─────────────────────────────────────────────

export async function listMovies(req: Request, res: Response) {
  const movies = await Movie.find({ owner: req.userId }).sort({ createdAt: -1 });
  res.json(movies);
}

export async function getMovie(req: Request, res: Response) {
  const movie = await findOwned(req.params.id, req.userId!, res);
  if (movie) res.json(movie);
}

export async function createMovie(req: Request, res: Response) {
  const body = { ...(req.body as Record<string, unknown>) };
  if (shouldAutoSetWatchedAt(body.status, body.watchedAt, undefined)) {
    body.watchedAt = new Date();
  }
  const movie = await Movie.create({ ...body, owner: req.userId });
  res.status(201).json(movie);
}

// Optional fields the client can explicitly clear by omitting them or sending null/''.
// title, director, year, status, favorite are never unset — they have required/default semantics.
const CLEARABLE = [
  'personalRating', 'watchedAt', 'rating', 'duration',
  'posterUrl', 'description', 'notes', 'genre',
] as const;

export async function updateMovie(req: Request, res: Response) {
  const movie = await findOwned(req.params.id, req.userId!, res);
  if (!movie) return;

  // Strip server-managed fields so the client can never change ownership.
  const { owner: _o, _id: _i, ...safeBody } = req.body as Record<string, unknown>;

  const nextStatus = (safeBody.status as string | undefined) ?? movie.status;
  if (shouldAutoSetWatchedAt(nextStatus, safeBody.watchedAt, movie.watchedAt)) {
    safeBody.watchedAt = new Date();
  }

  const setFields:   Record<string, unknown> = {};
  const unsetFields: Record<string, ''>      = {};

  // Non-clearable fields always go straight into $set.
  for (const [key, value] of Object.entries(safeBody)) {
    if (!(CLEARABLE as readonly string[]).includes(key)) {
      setFields[key] = value;
    }
  }

  // Clearable fields: absent (undefined), null, or empty string → $unset; otherwise → $set.
  for (const field of CLEARABLE) {
    const value = safeBody[field];
    if (value === undefined || value === null || value === '') {
      unsetFields[field] = '';
    } else {
      setFields[field] = value;
    }
  }

  const update: Record<string, unknown> = {};
  if (Object.keys(setFields).length)   update.$set   = setFields;
  if (Object.keys(unsetFields).length) update.$unset = unsetFields;

  const updated = await Movie.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });
  res.json(updated);
}

export async function deleteMovie(req: Request, res: Response) {
  const movie = await findOwned(req.params.id, req.userId!, res);
  if (!movie) return;

  await movie.deleteOne();
  res.json({ id: req.params.id });
}
