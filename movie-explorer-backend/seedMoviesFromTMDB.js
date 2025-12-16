// seedMoviesFromTMDB.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import fetch from "node-fetch"; // npm i node-fetch@2
import Movie from "./models/Movie.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
const TMDB_BEARER_TOKEN = process.env.TMDB_BEARER_TOKEN;
const TOTAL_MOVIES = 100;
const MOVIES_PER_PAGE = 20;
const TOTAL_PAGES = Math.ceil(TOTAL_MOVIES / MOVIES_PER_PAGE); // 5 pages

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("MongoDB connection error:", err));

async function fetchMoviesFromTMDB(page = 1) {
  const url = `https://api.themoviedb.org/3/movie/popular?page=${page}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TMDB_BEARER_TOKEN}`,
      "Content-Type": "application/json",
    },
  });
  const data = await res.json();
  return data.results || [];
}

async function seedMovies() {
  try {
    await Movie.deleteMany({});
    console.log("Deleted old movies.");

    let allMovies = [];

    for (let page = 1; page <= TOTAL_PAGES; page++) {
      const movies = await fetchMoviesFromTMDB(page);
      allMovies.push(...movies);
    }

    allMovies = allMovies.slice(0, TOTAL_MOVIES); // ensure exactly 100

    const movieDocs = allMovies.map(m => ({
      tmdbId: m.id,
      title: m.title,
      overview: m.overview,
      posterUrl: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null,
      backdropUrl: m.backdrop_path ? `https://image.tmdb.org/t/p/w780${m.backdrop_path}` : null,
      releaseDate: m.release_date,
      language: m.original_language,
      popularity: m.popularity,
      vote_average: m.vote_average,
      vote_count: m.vote_count,
      genre_ids: m.genre_ids,
      avgRating: 0,
      totalRatings: 0,
      cast: [],
      director: ""
    }));

    await Movie.insertMany(movieDocs);
    console.log(`Seeded ${movieDocs.length} movies successfully!`);
    process.exit(0);
  } catch (err) {
    console.error("Error seeding movies:", err);
    process.exit(1);
  }
}

seedMovies();
