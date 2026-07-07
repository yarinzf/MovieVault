import { Schema, model, InferSchemaType } from 'mongoose';

const movieSchema = new Schema(
  {
    title:       { type: String, required: true, trim: true },
    director:    { type: String, required: true, trim: true },
    year:        { type: Number, required: true },
    genre:       { type: String, default: '' },
    rating:      { type: Number, min: 0, max: 10 },
    duration:    { type: Number, min: 1 },
    description: { type: String, trim: true },
    posterUrl:   { type: String, trim: true },
    // Optional so pre-existing documents without this field don't break.
    owner:       { type: Schema.Types.ObjectId, ref: 'User' },
    status:         { type: String, enum: ['watchlist', 'watching', 'watched'], default: 'watchlist' },
    favorite:       { type: Boolean, default: false },
    personalRating: { type: Number, min: 1, max: 10 },
    notes:          { type: String, trim: true },
    watchedAt:      { type: Date },
  },
  { timestamps: true }
);

export type MovieDoc = InferSchemaType<typeof movieSchema> & { _id: string };

export const Movie = model('Movie', movieSchema);
