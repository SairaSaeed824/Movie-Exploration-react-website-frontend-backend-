// src/Pages/Search.jsx → FINAL GOD MODE VERSION (AI Voice Search + Everything Perfect!)
import React, { useState, useEffect, useRef } from "react";
import Searchbar from "../Components/Searchbar";
import Card from "../Components/Card";
import "../styles/Card.css";
import { initSmartSearch, smartSearch } from "../localSemanticSearch";

const Search = ({
  movies: initialMovies,
  loading: initialLoading,
  error,
  onLike,
  fvtmovies,
  onWatchlist,
  watchmovie,
  ratings,
  onRate,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [ready, setReady] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  // Initialize semantic search
  useEffect(() => {
    if (initialMovies.length > 0 && !ready) {
      initSmartSearch(initialMovies);
      setResults(initialMovies);
      setReady(true);
    }
  }, [initialMovies, ready]);

  // Setup Web Speech API for Voice Search
  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join("");
        setQuery(transcript);
      };

      recognitionRef.current.onerror = () => {
        setListening(false);
      };

      recognitionRef.current.onend = () => {
        setListening(false);
      };
    }
  }, []);

  const startVoiceSearch = () => {
    if (recognitionRef.current && !listening) {
      setListening(true);
      recognitionRef.current.start();
    }
  };

  // Search with debounce + enrichment
  useEffect(() => {
    if (!ready) return;

    const timer = setTimeout(() => {
      const searchResults = query.trim() === "" ? initialMovies : smartSearch(query);

      const enrichedResults = searchResults.map(movie => ({
        ...movie,
        tmdbId: movie.tmdbId || movie.id,
        userRating: ratings[movie.tmdbId || movie.id] || 0
      }));

      setResults(enrichedResults);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, ready, initialMovies, ratings]);

  if (initialLoading)
    return (
      <p style={{ color: "white", textAlign: "center", marginTop: "100px", fontSize: "1.8rem" }}>
        Loading movies...
      </p>
    );

  if (error)
    return <p style={{ color: "red", textAlign: "center", marginTop: "100px" }}>Error: {error}</p>;

  return (
    <>
      <div className="search-movie" style={{ position: "relative" }}>
        <Searchbar
          search={query}
          setSearch={setQuery}
          placeholder="Try: inception, tom hardy, space movies, best drama"
        />

        {/* VOICE SEARCH BUTTON */}
        <button
          onClick={startVoiceSearch}
          disabled={listening || !recognitionRef.current}
          style={{
            position: "absolute",
            right: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            background: listening ? "#ff2222" : "#333",
            border: "none",
            borderRadius: "50%",
            width: "52px",
            height: "52px",
            color: "white",
            fontSize: "26px",
            cursor: recognitionRef.current ? "pointer" : "not-allowed",
            boxShadow: listening ? "0 0 25px #ff2222" : "0 4px 15px rgba(0,0,0,0.4)",
            transition: "all 0.3s ease",
            zIndex: 10,
          }}
          title="Voice Search"
        >
          {listening ? "●" : "mic"}
        </button>

        {/* Status Indicators */}
        {ready && (
          <div style={{
            textAlign: "center",
            color: "#00ff41",
            fontWeight: "bold",
            margin: "15px 0",
            fontSize: "1.1rem",
            textShadow: "0 0 10px rgba(0,255,65,0.5)"
          }}>
            SEMANTIC + FUZZY + HYBRID SEARCH ACTIVE
          </div>
        )}

        {listening && (
          <div style={{
            textAlign: "center",
            color: "#00ff41",
            fontWeight: "bold",
            fontSize: "1.3rem",
            animation: "pulse 1.5s infinite"
          }}>
            Listening... Speak now!
          </div>
        )}
      </div>

      {/* Results Grid */}
      <div style={{ padding: "0 20px" }}>
        {results.length > 0 ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "28px",
            marginTop: "80px"
          }}>
            {results.map((movie) => (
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
        ) : query ? (
          <div style={{
            textAlign: "center",
            color: "#ff5555",
            marginTop: "200px",
            fontSize: "1.8rem",
            fontWeight: "500"
          }}>
            No movies found for "<strong>{query}</strong>"
            <p style={{ fontSize: "1rem", marginTop: "10px", color: "#aaa" }}>
              Try saying: "Show me action movies" or "Tom Hardy films"
            </p>
          </div>
        ) : (
          <div style={{ height: "300px" }}></div>
        )}
      </div>

      {/* Pulse Animation */}
      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.7; }
          100% { opacity: 1; }
        }
      `}</style>
    </>
  );
};

export default Search;