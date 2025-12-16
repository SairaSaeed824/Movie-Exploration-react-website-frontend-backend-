// src/smartSearch.js
import Fuse from "fuse.js";

let fuse = null;
let allMovies = [];

// --------------------------------------
// Initialize Search (call once)
// --------------------------------------
export const initSmartSearch = (movieList) => {
  allMovies = movieList;

  fuse = new Fuse(allMovies, {
    keys: [
      { name: "title", weight: 3 },
      { name: "original_title", weight: 2 },
      { name: "overview", weight: 1.5 },

      // DIRECTOR (safe getFn)
      {
        name: "director",
        weight: 2,
        getFn: (m) => {
          if (typeof m.director === "string") return m.director;
          if (Array.isArray(m.director)) return m.director.join(" ");
          return "";
        },
      },

      // ACTORS / CAST (safe getFn)
      {
        name: "cast",
        weight: 2.5,
        getFn: (m) => {
          if (!m.cast) return "";
          if (Array.isArray(m.cast)) {
            return m.cast
              .map((c) => (typeof c === "string" ? c : c.name))
              .join(" ");
          }
          return "";
        },
      },

      // GENRES (safe getFn)
      {
        name: "genres",
        weight: 2,
        getFn: (m) => {
          if (!m.genres) return "";
          return m.genres.map((g) => g.name).join(" ");
        },
      },
    ],

    threshold: 0.4,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true,
    minMatchCharLength: 2,
  });

  console.log(
    "SEMANTIC + FUZZY + HYBRID SEARCH READY!",
    allMovies.length,
    "movies"
  );
};

// --------------------------------------
// SMART SEARCH
// --------------------------------------
export const smartSearch = (query) => {
  if (!fuse || !query?.trim()) {
    return allMovies
      .sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0))
      .slice(0, 30);
  }

  const results = fuse.search(query.trim());

  return results
    .map((r) => ({
      movie: r.item,
      score: 1 - (r.score || 0),
      rating: r.item.vote_average || 0,
      popularity: r.item.popularity || 0,
      userRating: r.item.avgRating || 0,
    }))
    .sort((a, b) => {
      return (
        b.score * 10 +
        b.rating * 2 +
        b.popularity * 0.01 +
        b.userRating * 3 -
        (a.score * 10 +
          a.rating * 2 +
          a.popularity * 0.01 +
          a.userRating * 3)
      );
    })
    .slice(0, 20)
    .map((x) => x.movie);
};

// --------------------------------------
// AUTOCOMPLETE
// --------------------------------------
export const autoComplete = (text) => {
  if (!text || text.length < 2) return [];

  const lower = text.toLowerCase();

  // Suggest from title, cast, directors
  const suggestions = new Set();

  for (let m of allMovies) {
    // Title suggestions
    if (m.title?.toLowerCase().startsWith(lower)) {
      suggestions.add(m.title);
    }

    // Director suggestions
    if (m.director) {
      const dir = Array.isArray(m.director)
        ? m.director
        : [m.director];

      dir.forEach((d) => {
        if (d.toLowerCase().startsWith(lower)) {
          suggestions.add(d);
        }
      });
    }

    // Actor suggestions
    if (Array.isArray(m.cast)) {
      m.cast.forEach((c) => {
        const name = typeof c === "string" ? c : c.name;
        if (name.toLowerCase().startsWith(lower)) {
          suggestions.add(name);
        }
      });
    }
  }

  return Array.from(suggestions).slice(0, 10);
};
