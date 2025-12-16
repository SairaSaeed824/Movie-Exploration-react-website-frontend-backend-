// src/Pages/Home.jsx → ADVANCED RECOMMENDATION ENGINE
import React, { useState, useMemo } from "react";
import Card from "../Components/Card";
import { getSmartRecommendations } from "../recommendationEngine";

const Home = ({
  movies = [],
  loading,
  error,
  onLike,
  fvtmovies = [],
  onWatchlist,
  watchmovie = [],
  ratings = {},
  onRate,
  user,              // ✅ ADD THIS PROP
  onLoginRequired    // ✅ ADD THIS PROP
}) => {
  const [sortBy, setSortBy] = useState("popularity");
  const [filterGenre, setFilterGenre] = useState("all");
  const [filterYear, setFilterYear] = useState("all");

  const genreMap = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
    99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
    27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance",
    878: "Science Fiction", 10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
  };

  const genres = useMemo(() => {
    const set = new Set();
    movies.forEach(m => (m.genre_ids || m.genreIds || []).forEach(id => set.add(id)));
    return Array.from(set).sort((a, b) => a - b);
  }, [movies]);

  const years = useMemo(() => {
    const set = new Set();
    movies.forEach(m => {
      const date = m.releaseDate || m.release_date;
      if (date) set.add(date.split("-")[0]);
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [movies]);

  const processedMovies = useMemo(() => {
    let list = [...movies];
    if (filterGenre !== "all") list = list.filter(m => (m.genre_ids || m.genreIds || []).includes(Number(filterGenre)));
    if (filterYear !== "all") list = list.filter(m => (m.releaseDate || m.release_date || "").startsWith(filterYear));

    list.sort((a, b) => {
      if (sortBy === "popularity") return (b.vote_count || 0) - (a.vote_count || 0);
      if (sortBy === "rating") return (b.avgRating || b.vote_average || 0) - (a.avgRating || a.vote_average || 0);
      if (sortBy === "date") return new Date(b.releaseDate || b.release_date || 0) - new Date(a.releaseDate || a.release_date || 0);
      if (sortBy === "title") return (a.title || "").localeCompare(b.title || "");
      return 0;
    });
    return list;
  }, [movies, sortBy, filterGenre, filterYear]);

  const top5Movies = useMemo(() => {
    return [...movies]
      .sort((a, b) => (b.avgRating || b.vote_average || 0) - (a.avgRating || a.vote_average || 0))
      .slice(0, 5);
  }, [movies]);

  // ADVANCED RECOMMENDATION SYSTEM - Production Quality
  const recommendedMovies = useMemo(() => {
    // Use the smart recommendation engine
    const recommendations = getSmartRecommendations(
      movies,
      watchmovie,
      ratings,
      fvtmovies,
      {
        maxResults: 8,
        ensureDiversity: true,
        minRating: 6.0
      }
    );

    console.log("🎬 Smart Recommendations:", recommendations.map(m => ({
      id: m.tmdbId,
      title: m.title,
      score: m.recommendationScore?.toFixed(2),
      rating: m.vote_average
    })));
    
    return recommendations;
  }, [movies, watchmovie, ratings, fvtmovies]);

  const resetFilters = () => {
    setSortBy("popularity");
    setFilterGenre("all");
    setFilterYear("all");
  };

  if (loading) return <div style={{color:"white", textAlign:"center", paddingTop:"100px"}}>Loading...</div>;
  if (error) return <div style={{color:"red", textAlign:"center"}}>Error: {error}</div>;

  return (
    <div style={styles.container}>
      {/* Top 5 */}
      {top5Movies.length > 0 && (
        <section style={styles.topSection}>
          <h2 style={styles.sectionTitle}>Top 5 Rated Movies</h2>
          <div style={styles.topGrid}>
            {top5Movies.map((movie, i) => (
              <div key={`top5-${movie.tmdbId}`} style={styles.topCard}>
                <div style={{...styles.rankBadge, backgroundColor: i === 0 ? '#ff4444' : i === 1 ? '#ff6666' : '#ff8888'}}>
                  {i + 1}
                </div>
                <Card 
                  movie={movie} 
                  onLike={onLike} 
                  fvtmovies={fvtmovies}
                  onWatchlist={onWatchlist} 
                  watchmovie={watchmovie}
                  ratings={ratings} 
                  onRate={onRate}
                  user={user}
                  onLoginRequired={onLoginRequired}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* RECOMMENDED FOR YOU — AB SAB KUCH KAAM KARTA HAI */}
      {recommendedMovies.length > 0 && (
        <section style={styles.recommendSection}>
          <h2 style={styles.sectionTitle}>Recommended for You</h2>
          <div style={styles.movieGrid}>
            {recommendedMovies.map(movie => (
              <Card
                key={`recommended-${movie.tmdbId}`}
                movie={movie}
                onLike={onLike}
                fvtmovies={fvtmovies}
                onWatchlist={onWatchlist}
                watchmovie={watchmovie}
                ratings={ratings}
                onRate={onRate}
                user={user}
                onLoginRequired={onLoginRequired}
              />
            ))}
          </div>
        </section>
      )}

      {/* Filters + All Movies */}
      <section style={styles.controlsSection}>
        <div style={styles.controlsContainer}>
          <h3 style={styles.controlsTitle}>Browse Movies</h3>
          <div style={styles.controlsGrid}>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={styles.select}>
              <option value="popularity">Popularity</option>
              <option value="rating">Rating</option>
              <option value="date">Release Date</option>
              <option value="title">Title A-Z</option>
            </select>
            <select value={filterGenre} onChange={e => setFilterGenre(e.target.value)} style={styles.select}>
              <option value="all">All Genres</option>
              {genres.map(id => <option key={id} value={id}>{genreMap[id] || "Unknown"}</option>)}
            </select>
            <select value={filterYear} onChange={e => setFilterYear(e.target.value)} style={styles.select}>
              <option value="all">All Years</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div style={styles.controlsFooter}>
            <button onClick={resetFilters} style={styles.resetBtn}>Reset Filters</button>
            <span style={styles.resultsCount}>Showing {processedMovies.length} movies</span>
          </div>
        </div>
      </section>

      <section style={styles.moviesSection}>
        <h2 style={styles.sectionTitle}>All Movies</h2>
        <div style={styles.movieGrid}>
          {processedMovies.map(movie => (
            <Card
              key={`all-${movie.tmdbId}`}
              movie={movie}
              onLike={onLike}
              fvtmovies={fvtmovies}
              onWatchlist={onWatchlist}
              watchmovie={watchmovie}
              ratings={ratings}
              onRate={onRate}
              user={user}
              onLoginRequired={onLoginRequired}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

const styles = {
  container: { padding: '20px', minHeight: '100vh', background: 'linear-gradient(180deg, #0a0a0a 0%, #1a1a1a 100%)' },
  topSection: { marginBottom: '40px', padding: '30px 20px', borderRadius: '16px', border: '1px solid rgba(255,68,68,0.3)', background: 'linear-gradient(135deg, rgba(255,68,68,0.05), transparent)' },
  sectionTitle: { fontSize: '2rem', textAlign: 'center', fontWeight: '700', marginBottom: '30px', color: '#ff4444', textShadow: '0 0 20px rgba(255,68,68,0.3)' },
  topGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', maxWidth: '1400px', margin: '0 auto' },
  topCard: { position: 'relative' },
  rankBadge: { position: 'absolute', top: '-10px', left: '-10px', width: '40px', height: '40px', fontSize: '1.2rem', fontWeight: '700', borderRadius: '50%', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid #000', boxShadow: '0 4px 15px rgba(255,68,68,0.5)', zIndex: 10 },
  controlsSection: { marginBottom: '40px' },
  controlsContainer: { maxWidth: '1400px', margin: '0 auto', padding: '25px', borderRadius: '16px', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,68,68,0.3)' },
  controlsTitle: { fontSize: '1.5rem', fontWeight: '600', marginBottom: '20px', color: '#ff4444' },
  controlsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' },
  select: { padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', color: 'red', border: '1px solid rgba(255,68,68,0.3)', cursor: 'pointer' },
  controlsFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' },
  resetBtn: { padding: '10px 25px', background: 'linear-gradient(135deg, #ff4444, #cc0000)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
  resultsCount: { color: 'rgba(255,255,255,0.7)' },
  movieGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '25px', padding: '0 20px' },
  moviesSection: { margin: '40px 0' },
  recommendSection: { margin: "60px 0", padding: "30px 20px", borderRadius: "20px", background: "rgba(0,0,0,0.6)", border: "2px solid rgba(255,68,68,0.4)", boxShadow: "0 0 30px rgba(255,68,68,0.15)" }
};

export default Home;