import { Request, Response } from 'express';
import { Activity, ACTIVITY_TYPES } from '../models/Activity';

const VALID_TYPES = new Set<string>(ACTIVITY_TYPES);

export async function listActivity(req: Request, res: Response): Promise<void> {
  const activities = await Activity.find({ user: req.userId })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(activities);
}

export async function createActivity(req: Request, res: Response): Promise<void> {
  const { type, movieTitle, movieId, message } = req.body as Record<string, unknown>;

  if (typeof type !== 'string' || !VALID_TYPES.has(type)) {
    res.status(400).json({ message: 'Invalid activity type.' });
    return;
  }
  if (typeof movieTitle !== 'string' || !movieTitle.trim()) {
    res.status(400).json({ message: 'movieTitle is required.' });
    return;
  }

  const activity = await Activity.create({
    user:       req.userId,
    type,
    movieTitle: movieTitle.trim(),
    movieId:    movieId || undefined,
    message:    typeof message === 'string' && message.trim() ? message.trim() : undefined,
  });
  res.status(201).json(activity);
}
