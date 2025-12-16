// src/Pages/MovieDetails.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/MovieDetails.css";

const MovieDetails = ({ onLike, fvtmovies, onWatchlist, watchmovie, ratings, onRate }) => {
  const { id } = useParams(); // Gets tmdbId from URL
  const navigate = useNavigate();
  
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [crew, setCrew] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentRating, setCurrentRating] = useState(0);

  const TMDB_API_KEY = "00f51a2a000069a4f9635c1bdd194dff";
  const TMDB_BASE_URL = "https://api.themoviedb.org/3";
  const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
  const BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/original";

  useEffect(() => {
    if (movie) {
      const userRating = Number(ratings?.[movie.tmdbId]) || 0;
      setCurrentRating(userRating);
    }
  }, [ratings, movie]);

  useEffect(() => {
    const fetchMovieDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch movie details
      const movieRes = await fetch(
        `${TMDB_BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}`
      );
      
      if (!movieRes.ok) throw new Error("Movie not found");
      const movieData = await movieRes.json();

      // Fetch credits (cast & crew)
      const creditsRes = await fetch(
        `${TMDB_BASE_URL}/movie/${id}/credits?api_key=${TMDB_API_KEY}`
      );
      const creditsData = await creditsRes.json();

      // Fetch videos (trailers)
      const videosRes = await fetch(
        `${TMDB_BASE_URL}/movie/${id}/videos?api_key=${TMDB_API_KEY}`
      );
      const videosData = await videosRes.json();

      // Fetch reviews
      const reviewsRes = await fetch(
        `${TMDB_BASE_URL}/movie/${id}/reviews?api_key=${TMDB_API_KEY}`
      );
      const reviewsData = await reviewsRes.json();

      // Get ratings from your backend
      const dbMovieRes = await fetch(`http://localhost:5000/api/movies`);
      const dbMovies = await dbMovieRes.json();
      const dbMovie = dbMovies.find(m => m.tmdbId === parseInt(id));

      setMovie({
        ...movieData,
        tmdbId: movieData.id,
        avgRating: dbMovie?.avgRating || 0,
        totalRatings: dbMovie?.totalRatings || 0
      });

      setCast(creditsData.cast?.slice(0, 12) || []);
      
      // Get director and key crew
      const director = creditsData.crew?.find(person => person.job === "Director");
      const writer = creditsData.crew?.find(person => person.job === "Screenplay" || person.job === "Writer");
      setCrew([director, writer].filter(Boolean));
      
      // Find YouTube trailer
      const youtubeTrailer = videosData.results?.find(
        v => v.type === "Trailer" && v.site === "YouTube"
      );
      setTrailer(youtubeTrailer);

      setReviews(reviewsData.results?.slice(0, 3) || []);
    } catch (err) {
      console.error("Error fetching movie details:", err);
      setError("Failed to load movie details");
    } finally {
      setLoading(false);
    }
  };

    fetchMovieDetails();
  }, [id]);

  const handleStarClick = (star) => {
    setCurrentRating(star);
    onRate(movie.tmdbId, star);
  };

  const formatRuntime = (minutes) => {
    if (!minutes) return "N/A";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatCurrency = (amount) => {
    if (!amount) return "N/A";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="details-loading">
        <div className="spinner"></div>
        <p>Loading movie details...</p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="details-error">
        <h2>⚠️ {error || "Movie not found"}</h2>
        <button onClick={() => navigate("/")}>← Back to Home</button>
      </div>
    );
  }

  const isLiked = Array.isArray(fvtmovies) && fvtmovies.includes(movie.tmdbId);
  const isWatch = Array.isArray(watchmovie) && watchmovie.includes(movie.tmdbId);

  return (
    <div className="movie-details">
      {/* Backdrop Image */}
      <div 
        className="backdrop"
        style={{
          backgroundImage: movie.backdrop_path 
            ? `url(${BACKDROP_BASE_URL}${movie.backdrop_path})`
            : 'linear-gradient(to bottom, #1a1a1a, #0a0a0a)'
        }}
      >
        <div className="backdrop-overlay"></div>
      </div>

      {/* Main Content */}
      <div className="details-content">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <div className="details-main">
          {/* Poster */}
          <div className="poster-section">
            <img
              src={
                movie.poster_path
                  ? `${IMAGE_BASE_URL}${movie.poster_path}`
                  : "https://placehold.co/500x750/1a1a1a/ffffff?text=No+Poster"
              }
              alt={movie.title}
              className="details-poster"
            />
          </div>

          {/* Movie Information */}
          <div className="info-section">
            <h1>{movie.title}</h1>
            
            <div className="meta-info">
              <span className="year">
                {movie.release_date?.split("-")[0] || "N/A"}
              </span>
              {movie.runtime && <span>• {formatRuntime(movie.runtime)}</span>}
              <span className="tmdb-rating">
                ⭐ {movie.vote_average?.toFixed(1) || "N/A"} TMDB
              </span>
              {movie.adult && <span className="adult-badge">18+</span>}
            </div>

            {/* Genres */}
            <div className="genres">
              {movie.genres?.map((genre) => (
                <span key={genre.id} className="genre-tag">
                  {genre.name}
                </span>
              ))}
            </div>

            {/* Tagline */}
            {movie.tagline && <p className="tagline">"{movie.tagline}"</p>}

            {/* Overview */}
            <div className="overview">
              <h3>Overview</h3>
              <p>{movie.overview || "No overview available."}</p>
            </div>

            {/* Crew */}
            {crew.length > 0 && (
              <div className="crew-info">
                {crew.map((person) => (
                  <div key={person.id} className="crew-item">
                    <strong>{person.name}</strong>
                    <span>{person.job}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Additional Info */}
            <div className="additional-info">
              <div className="info-item">
                <strong>Status:</strong>
                <span>{movie.status || "N/A"}</span>
              </div>
              <div className="info-item">
                <strong>Budget:</strong>
                <span>{formatCurrency(movie.budget)}</span>
              </div>
              <div className="info-item">
                <strong>Revenue:</strong>
                <span>{formatCurrency(movie.revenue)}</span>
              </div>
              {movie.original_language && (
                <div className="info-item">
                  <strong>Language:</strong>
                  <span>{movie.original_language.toUpperCase()}</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button
                className={`action-btn ${isLiked ? "liked" : ""}`}
                onClick={() => onLike(movie)}
              >
                {isLiked ? "❤️ Liked" : "🤍 Like"}
              </button>

              <button
                className={`action-btn ${isWatch ? "watchlisted" : ""}`}
                onClick={() => onWatchlist(movie)}
              >
                {isWatch ? "✓ In Watchlist" : "+ Watchlist"}
              </button>
            </div>

            {/* User Rating Section */}
            <div className="user-rating-section">
              <h3>Rate This Movie</h3>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    onClick={() => handleStarClick(star)}
                    className={star <= currentRating ? "star active" : "star"}
                    title={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    ★
                  </span>
                ))}
                <span className="rating-text">
                  {currentRating > 0 ? `${currentRating}/5` : "Click to rate"}
                </span>
              </div>
              <p className="community-rating">
                Community Rating: {movie.avgRating > 0 ? movie.avgRating.toFixed(1) : "—"}/5
                {movie.totalRatings > 0 && ` (${movie.totalRatings} rating${movie.totalRatings > 1 ? 's' : ''})`}
              </p>
            </div>
          </div>
        </div>

        {/* Trailer Section */}
        {trailer && (
          <div className="trailer-section">
            <h2>🎬 Official Trailer</h2>
            <div className="trailer-container">
              <iframe
                src={`https://www.youtube.com/embed/${trailer.key}`}
                title="Movie Trailer"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        )}

        {/* Cast Section */}
        {cast.length > 0 && (
          <div className="cast-section">
            <h2>🎭 Top Cast</h2>
            <div className="cast-grid">
              {cast.map((actor) => (
                <div key={actor.id} className="cast-card">
                  <img
                    src={
                      actor.profile_path
                        ? `${IMAGE_BASE_URL}${actor.profile_path}`
                        : "https://placehold.co/200x300/1a1a1a/ffffff?text=No+Image"
                    }
                    alt={actor.name}
                  />
                  <h4>{actor.name}</h4>
                  <p>{actor.character}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        {reviews.length > 0 && (
          <div className="reviews-section">
            <h2>💬 User Reviews</h2>
            {reviews.map((review) => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <div className="review-author">
                    {review.author_details?.avatar_path && (
                      <img
                        src={
                          review.author_details.avatar_path.startsWith('/http')
                            ? review.author_details.avatar_path.substring(1)
                            : `${IMAGE_BASE_URL}${review.author_details.avatar_path}`
                        }
                        alt={review.author}
                        className="author-avatar"
                      />
                    )}
                    <div>
                      <h4>{review.author}</h4>
                      <span className="review-date">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  {review.author_details?.rating && (
                    <span className="review-rating">
                      ⭐ {review.author_details.rating}/10
                    </span>
                  )}
                </div>
                <p className="review-content">
                  {review.content.length > 500
                    ? `${review.content.substring(0, 500)}...`
                    : review.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetails;