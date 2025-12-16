import mongoose from "mongoose";

const movieSchema = new mongoose.Schema({
  tmdbId: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  overview: String,
  posterUrl: String,
  backdropUrl: String,
  releaseDate: String,
  language: String,
  popularity: Number,
  vote_average: Number,
  vote_count: Number,
  genre_ids: [Number],
  avgRating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
  cast: [{ name: String }],
  director: String
}, { timestamps: true });

// Create model
const Movie = mongoose.model("Movie", movieSchema);

// ✅ Default export
export default Movie;
