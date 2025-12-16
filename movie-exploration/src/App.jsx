// src/App.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar";
import Home from "./Pages/Home";
import Favourite from "./Pages/Favourite";
import Watchlist from "./Pages/Watchlist";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";
import MovieDetails from "./Pages/MovieDetails";
import SearchComponent from "./Pages/Search";
import { initSmartSearch } from "./localSemanticSearch";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [fvtmovies, setFvtmovies] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [ratings, setRatings] = useState({});
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingUser, setLoadingUser] = useState(true);

  // Restore session
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem("token");
      if (!savedToken) {
        setLoadingUser(false);
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/api/me", {
          headers: { Authorization: `Bearer ${savedToken}` },
        });

        if (res.ok) {
          const userData = await res.json();
          setToken(savedToken);
          setUser(userData);
          setFvtmovies(userData.favourites || []);
          setWatchlist(userData.watchlist || []);
          setRatings(userData.ratings || {});
        } else {
          localStorage.removeItem("token");
        }
      } catch (err) {
        console.error("Session restore failed:", err);
        localStorage.removeItem("token");
      } finally {
        setLoadingUser(false);
      }
    };

    restoreSession();
  }, []);

  // Fetch watchlist when user logs in
  useEffect(() => {
    const fetchWatchlist = async () => {
      if (!token) return;
      try {
        const res = await fetch("http://localhost:5000/api/watchlist", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch watchlist");
        const data = await res.json();
        setWatchlist(data.map(m => Number(m.tmdbId))); // ensure numbers
      } catch (err) {
        console.error("Watchlist fetch failed:", err);
      }
    };

    if (token && user) fetchWatchlist();
  }, [token, user]);

  // Fetch movies
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/movies");
        const data = await res.json();
        const enriched = data.map(movie => ({
          ...movie,
          avgRating: movie.avgRating ? Number(movie.avgRating).toFixed(1) : "0.0",
          totalRatings: movie.totalRatings || 0,
          userRating: ratings[movie.tmdbId] || 0,
        }));
        setMovies(enriched);
        initSmartSearch(enriched);
      } catch (err) {
        console.error("Failed to fetch movies:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [ratings]);

  const handleLogin = (newToken, userData) => {
    if (!newToken || !userData) {
      console.error("Login failed: no token or user data");
      return;
    }
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(userData);
    setFvtmovies(userData.favourites || []);
    setWatchlist(userData.watchlist || []);
    setRatings(userData.ratings || {});
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setFvtmovies([]);
    setWatchlist([]);
    setRatings({});
  };

  const likeMovie = async (movie) => {
    if (!token) return alert("Please login first!");
    const tmdbId = Number(movie.tmdbId);
    const newFavs = fvtmovies.includes(tmdbId)
      ? fvtmovies.filter(id => id !== tmdbId)
      : [...fvtmovies, tmdbId];

    setFvtmovies(newFavs);

    try {
      const res = await fetch("http://localhost:5000/api/favourite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ movieId: tmdbId }),
      });
      if (res.ok) {
        const updated = await res.json();
        setFvtmovies(updated.map(id => Number(id)));
      }
    } catch (err) {
      console.error("Failed to update favourites:", err);
      setFvtmovies(fvtmovies); // revert
    }
  };

  // Watchlist toggle
  // Inside App.jsx – replace your entire watchlistUpdate function with this:
// App.jsx — THE ONLY CORRECT watchlistUpdate FUNCTION
const watchlistUpdate = async (movieOrCommand) => {
  if (!token) {
    alert("Please login first!");
    return;
  }

  // Special case: Clear entire watchlist (called from Watchlist page)
  if (movieOrCommand === "clear-all") {
    setWatchlist([]); // Instantly clear UI
    return;
  }

  // Normal case: Add or remove a single movie
  const tmdbId = Number(movieOrCommand?.tmdbId || movieOrCommand);

  if (!tmdbId || isNaN(tmdbId)) {
    console.error("Invalid movie ID:", movieOrCommand);
    return;
  }

  // Optimistic update
  const isCurrentlyInList = watchlist.includes(tmdbId);
  const newOptimisticList = isCurrentlyInList
    ? watchlist.filter((id) => id !== tmdbId)
    : [...watchlist, tmdbId];

  setWatchlist(newOptimisticList);

  try {
    const res = await fetch("http://localhost:5000/api/watchlist", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ movieId: tmdbId }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Failed to update watchlist");
    }

    // Sync with backend response (returns full movie objects
    const updatedMovies = await res.json();
    setWatchlist(updatedMovies.map((m) => Number(m.tmdbId)));
  } catch (err) {
    console.error("Watchlist update failed:", err);
    // Revert optimistic update on error
    setWatchlist(watchlist);
    alert("Failed to update watchlist. Try again.");
  }
};
  const handleRate = async (tmdbId, stars) => {
    if (!token) return alert("Please login first!");
    setRatings(prev => ({ ...prev, [tmdbId]: stars }));

    try {
      const res = await fetch("http://localhost:5000/api/rate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ movieId: tmdbId, stars }),
      });
      const data = await res.json();
      if (res.ok) {
        setMovies(prev =>
          prev.map(m =>
            m.tmdbId === tmdbId
              ? { ...m, avgRating: Number(data.avgRating).toFixed(1), totalRatings: data.totalRatings }
              : m
          )
        );
      } else throw new Error();
    } catch (err) {
      console.error("Rating failed:", err);
      alert("Rating failed");
      setRatings(prev => {
        const copy = { ...prev };
        delete copy[tmdbId];
        return copy;
      });
    }
  };

  if (loadingUser) {
    return <div className="text-white text-3xl text-center mt-40">Loading...</div>;
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={
          <Home
            movies={movies}
            loading={loading}
            onLike={likeMovie}
            fvtmovies={fvtmovies}
            onWatchlist={watchlistUpdate}
            watchmovie={watchlist}
            ratings={ratings}
            onRate={handleRate}
          />
        }/>
        <Route path="/search" element={
  <SearchComponent
    movies={movies}
    fvtmovies={fvtmovies}
    watchmovie={watchlist}         // <-- rename here
    ratings={ratings}
    onLike={likeMovie}
    onWatchlist={watchlistUpdate}
    onRate={handleRate}
  />
}/>

        <Route path="/favourites" element={
          <Favourite
            movies={movies}
            fvtmovies={fvtmovies}
            onLike={likeMovie}
            onWatchlist={watchlistUpdate}
            watchmovie={watchlist}
            ratings={ratings}
            onRate={handleRate}
          />
        }/>
        <Route path="/watchlist" element={
  <Watchlist
    movies={movies}
    watchmovie={watchlist}
    onWatchlist={watchlistUpdate}
    onLike={likeMovie}
    fvtmovies={fvtmovies}
    ratings={ratings}
    onRate={handleRate}
    token={token}   // ← ONLY THIS IS NEEDED
  />
}/>
        <Route path="/movie/:id" element={
          <MovieDetails
            onLike={likeMovie}
            fvtmovies={fvtmovies}
            onWatchlist={watchlistUpdate}
            watchmovie={watchlist}
            ratings={ratings}
            onRate={handleRate}
          />
        }/>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/signup" element={<Signup onLogin={handleLogin} />} />
      </Routes>
    </>
  );
}

export default App;
