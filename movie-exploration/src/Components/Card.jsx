import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Card.css";

const Card = ({ movie, onLike, fvtmovies, onWatchlist, watchmovie, ratings, onRate }) => {
  const navigate = useNavigate();
  const [currentRating, setCurrentRating] = useState(0);

  useEffect(() => {
    const ratingFromProps = Number(ratings?.[movie.tmdbId]) || 0;
    setCurrentRating(ratingFromProps);
  }, [ratings, movie.tmdbId]);

  // FIXED: Convert all IDs to Number to avoid string/number mismatch
  const isLiked = Array.isArray(fvtmovies) && 
    fvtmovies.map(id => Number(id)).includes(Number(movie.tmdbId));

  const isWatch = Array.isArray(watchmovie) && 
    watchmovie.map(id => Number(id)).includes(Number(movie.tmdbId));

  const handleStarClick = (star) => {
    
    setCurrentRating(star);
    onRate(movie.tmdbId, star);
  };

  const handleCardClick = () => {
    navigate(`/movie/${movie.tmdbId}`);
  };

  return (
    <div className="movie-card">
      <div onClick={handleCardClick} style={{ cursor: "pointer" }}>
        <img
          src={movie.posterUrl || "https://placehold.co/500x750/1a1a1a/ffffff?text=No+Poster"}
          alt={movie.title}
        />
        <h3>{movie.title}</h3>
      </div>
      
      <p>Average Rating: {movie.avgRating ?? "—"}</p>

      <button
        onClick={() => onLike(movie)}
        style={{
          backgroundColor: isLiked ? "red" : "white",
          color: isLiked ? "white" : "black",
          border: "none",
          padding: "8px 14px",
          cursor: "pointer",
          borderRadius: "6px",
          fontWeight: "bold",
          transition: "0.3s",
          marginRight: "5px"
        }}
      >
        {isLiked ? "Liked" : "Like"}
      </button>

      <button
        onClick={() => onWatchlist(movie)}
        style={{
          backgroundColor: isWatch ? "grey" : "darkred",
          color: "white",
          border: "none",
          padding: "8px 14px",
          cursor: "pointer",
          borderRadius: "6px",
          fontSize: "12px",
          transition: "0.3s"
        }}
      >
        {isWatch ? "Remove From Watchlist" : "Add To Watchlist"}
      </button>

      <div style={{ marginTop: "10px" }}>
        <div style={{ marginBottom: "4px", fontSize: "12px", opacity: 0.8 }}>
          Your Rating: {currentRating || "—"}/5
        </div>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            onClick={() => handleStarClick(star)}
            style={{
              cursor: "pointer",
              userSelect: "none",
              fontSize: "20px",
              marginRight: "4px",
              color: star <= currentRating ? "gold" : "gray"
            }}
            title={`${star} star${star > 1 ? "s" : ""}`}
          >
            ★
          </span>
        ))}
      </div>
    </div>
  );
};

export default Card;