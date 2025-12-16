// src/Pages/Watchlist.jsx
import React, { useState } from "react";
import Card from "../Components/Card";
import "../styles/Card.css";

const Watchlist = ({
  movies,
  watchmovie,      // array of tmdbId numbers
  onWatchlist,     // watchlistUpdate function from App.jsx
  onLike,
  fvtmovies,
  ratings,
  onRate,
  token,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const watchMovies = watchmovie
    .map((tmdbId) => movies.find((m) => m.tmdbId === tmdbId))
    .filter(Boolean);

  const handleClearWatchlist = async () => {
    if (!token) {
      alert("Please login first!");
      setShowConfirm(false);
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/watchlist", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed");
      }

      // This triggers the special "clear-all" in App.jsx → instantly clears UI
      onWatchlist("clear-all");

    } catch (err) {
      console.error(err);
      alert("Failed to clear watchlist");
    } finally {
      setShowConfirm(false);
    }
  };

  if (watchMovies.length === 0) {
    return (
      <div style={{
        color: "white",
        textAlign: "center",
        marginTop: "150px",
        fontSize: "1.5rem",
        padding: "20px",
      }}>
        <p>Your watchlist is empty</p>
        <p style={{ fontSize: "1rem", opacity: 0.7, marginTop: "10px" }}>
          Add movies to your watchlist to watch them later!
        </p>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: "80px", minHeight: "100vh" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "20px 40px",
        color: "white",
        maxWidth: "1400px",
        margin: "0 auto",
      }}>
        <h2 style={{ margin: 0, fontSize: "1.8rem" }}>
          My Watchlist ({watchMovies.length} {watchMovies.length === 1 ? "movie" : "movies"})
        </h2>

        <button
          onClick={() => setShowConfirm(true)}
          style={{
            padding: "12px 24px",
            backgroundColor: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "1rem",
            fontWeight: "600",
          }}
        >
          Clear Watchlist
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.85)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
            backdropFilter: "blur(5px)",
          }}
          onClick={() => setShowConfirm(false)}
        >
          <div
            style={{
              backgroundColor: "#1e1e1e",
              padding: "40px",
              borderRadius: "12px",
              maxWidth: "450px",
              textAlign: "center",
              color: "white",
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: "3rem", marginBottom: "15px" }}>Warning</div>
            <h3>Clear Watchlist?</h3>
            <p style={{ opacity: 0.85, margin: "20px 0" }}>
              Remove all <strong>{watchMovies.length}</strong> movies permanently?
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                onClick={handleClearWatchlist}
                style={{
                  padding: "12px 28px",
                  backgroundColor: "#dc3545",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Yes, Clear All
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                style={{
                  padding: "12px 28px",
                  backgroundColor: "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="movie-row" style={{ padding: "0 20px" }}>
        {watchMovies.map((movie) => (
          <Card
            key={movie.tmdbId}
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
    </div>
  );
};

export default Watchlist;