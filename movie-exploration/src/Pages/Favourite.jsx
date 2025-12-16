import React from "react";
import Card from "../Components/Card";
import '../styles/Card.css';

const Favourite = ({ movies, fvtmovies, watchmovie, onWatchlist, onLike, ratings, onRate }) => {
  // Fix: Use tmdbId instead of _id for comparison
  const favouriteMovies = fvtmovies
    .map(tmdbId => movies.find(m => m.tmdbId === tmdbId))
    .filter(Boolean); // remove undefined if movie not found

  if (!favouriteMovies.length) {
    return (
      <div style={{ 
        color: 'white', 
        textAlign: 'center', 
        marginTop: '100px', 
        fontSize: '1.5rem' 
      }}>
        <p>❤️ No favourites yet</p>
        <p style={{ fontSize: '1rem', opacity: 0.7, marginTop: '10px' }}>
          Start adding movies to your favourites!
        </p>
      </div>
    );
  }

  return (
    <div className="movie-row">
      {favouriteMovies.map(movie => (
        <Card
          key={`${movie._id}-${movie.tmdbId}`}
          movie={movie}
          onLike={onLike}
          fvtmovies={fvtmovies}
          onWatchlist={onWatchlist}
          watchmovie={watchmovie}
          ratings={ratings}
          onRate={onRate}
        />
      ))}
    </div>
  );
};

export default Favourite;