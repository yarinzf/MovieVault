import { Schema, model } from 'mongoose';

export const ACTIVITY_TYPES = [
  'created', 'updated', 'deleted',
  'favorited', 'unfavorited', 'status_changed', 'review_updated',
] as const;

const activitySchema = new Schema(
  {
    user:       { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type:       { type: String, enum: ACTIVITY_TYPES, required: true },
    movieTitle: { type: String, required: true, trim: true },
    movieId:    { type: Schema.Types.ObjectId, ref: 'Movie' },
    message:    { type: String, trim: true },
  },
  { timestamps: true },
);

// Efficient per-user queries sorted newest-first
activitySchema.index({ user: 1, createdAt: -1 });

export const Activity = model('Activity', activitySchema);
