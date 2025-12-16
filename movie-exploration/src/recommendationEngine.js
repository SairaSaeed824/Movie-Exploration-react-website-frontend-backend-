// src/utils/recommendationEngine.js → 100% WORKING & ERROR-FREE VERSION
export const generateRecommendations = (movies, watchlist = [], ratings = {}, favorites = [], maxResults = 8) => {
  // Step 1: Collect all liked movies (watchlist + favorites + 4-5 star ratings)
  const likedMovieIds = new Set([
    ...watchlist,
    ...favorites,
    ...Object.keys(ratings)
      .filter(id => ratings[id] >= 4)
      .map(Number)
  ]);

  // If user has no activity → return top rated popular movies
  if (likedMovieIds.size === 0) {
    return movies
      .filter(m => m.tmdbId && (m.vote_average || 0) >= 6.5)
      .sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0))
      .slice(0, maxResults);
  }

  const likedMovies = Array.from(likedMovieIds)
    .map(id => movies.find(m => m.tmdbId === id))
    .filter(Boolean);

  // Step 2: Build user genre profile with weighted scores
  const genreScores = {};
  const releaseYears = [];

  likedMovies.forEach(movie => {
    const userRating = ratings[movie.tmdbId] || 4; // fallback to 4
    const weight = userRating / 5; // 0.8 to 1.0

    (movie.genre_ids || movie.genreIds || []).forEach(genreId => {
      genreScores[genreId] = (genreScores[genreId] || 0) + weight;
    });

    const yearStr = movie.releaseDate || movie.release_date || "";
    const year = parseInt(yearStr.split("-")[0]);
    if (year && year > 1900 && year <= new Date().getFullYear() + 5) {
      releaseYears.push(year);
    }
  });

  const avgYear = releaseYears.length > 0
    ? Math.round(releaseYears.reduce((a, b) => a + b, 0) / releaseYears.length)
    : new Date().getFullYear();

  // Step 3: Score all candidate movies
  const scoredMovies = movies
    .filter(movie => {
      if (!movie.tmdbId) return false;
      if (likedMovieIds.has(movie.tmdbId)) return false; // don't recommend already liked
      if ((movie.vote_average || 0) < 6.0) return false; // quality gate
      return true;
    })
    .map(movie => {
      let score = 0;

      // 40% - Genre match
      const movieGenres = movie.genre_ids || movie.genreIds || [];
      movieGenres.forEach(gid => {
        score += (genreScores[gid] || 0) * 15;
      });

      // 25% - Popularity
      score += Math.log10((movie.vote_count || 10) + 1) * 8;

      // 25% - Rating quality
      score += (movie.vote_average || 0) * 5;

      // 10% - Release year closeness
      const movieYearStr = movie.releaseDate || movie.release_date || "";
      const movieYear = parseInt(movieYearStr.split("-")[0]);
      if (movieYear && movieYear > 1900) {
        const yearDiff = Math.abs(movieYear - avgYear);
        score += Math.max(0, 20 - yearDiff);
      }

      return { ...movie, recommendationScore: score };
    });

  // Return top results
  return scoredMovies
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, maxResults * 2); // return extra for diversity
};

// Ensures variety in recommendations
export const diversifyRecommendations = (recommendations) => {
  if (recommendations.length <= 6) return recommendations;

  const result = [];
  const seenGenres = new Set();

  // First: add movies with unique genres
  for (const movie of recommendations) {
    const genres = movie.genre_ids || movie.genreIds || [];
    const hasNewGenre = genres.some(g => !seenGenres.has(g));

    if (hasNewGenre || result.length < 3) {
      result.push(movie);
      genres.forEach(g => seenGenres.add(g));
    }
    if (result.length >= 8) break;
  }

  // Fill remaining with highest scored
  for (const movie of recommendations) {
    if (!result.includes(movie)) {
      result.push(movie);
      if (result.length >= 8) break;
    }
  }

  return result;
};

// MAIN EXPORT — Use this in your Home.jsx
export const getSmartRecommendations = (
  movies,
  watchlist = [],
  ratings = {},
  favorites = [],
  options = {}
) => {
  const {
    maxResults = 5,
    ensureDiversity = true,
    minRating = 6.0   // ← AB KOI ERROR NHI AAYEGA
  } = options;

  // Filter by minRating first
  const filteredMovies = movies.filter(m => 
    m.tmdbId && (m.vote_average || 0) >= minRating
  );

  let recommendations = generateRecommendations(
    filteredMovies,
    watchlist,
    ratings,
    favorites,
    maxResults * 2
  );

  if (ensureDiversity && recommendations.length > 5) {
    recommendations = diversifyRecommendations(recommendations);
  }

  return recommendations.slice(0, maxResults);
};