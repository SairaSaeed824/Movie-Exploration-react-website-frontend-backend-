import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Movie from "./models/Movie.js";
import User from "./models/User.js";

dotenv.config();
const app = express();

// Middleware
app.use(express.json());
app.use(cors({ 
  origin: "http://localhost:5173", 
  credentials: true 
}));

// Request logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// MongoDB Connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Error:", err));

// Protect Middleware
const protect = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ error: "No token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// =============== TEST ROUTE ===============
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is working!" });
});

// =============== AUTH ROUTES ===============

app.post("/api/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password)
      return res.status(400).json({ error: "All fields required" });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ error: "Email already exists" });

    const hashed = await bcrypt.hash(password, 12);
    const newUser = new User({
      username,
      email: email.toLowerCase(),
      password: hashed,
      favourites: [],
      watchlist: [],
      ratings: new Map()
    });
    
    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      token,
      user: {
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        favourites: [],
        watchlist: [],
        ratings: {}
      }
    });

  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ error: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        favourites: user.favourites || [],
        watchlist: user.watchlist || [],
        ratings: Object.fromEntries(user.ratings || new Map())
      }
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      favourites: user.favourites || [],
      watchlist: user.watchlist || [],
      ratings: Object.fromEntries(user.ratings || new Map())
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// =============== MOVIE ROUTES ===============

app.get("/api/movies", async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (err) {
    console.error("Movies fetch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// =============== FAVOURITES ===============

app.post("/api/favourite", protect, async (req, res) => {
  try {
    const { movieId } = req.body;
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const id = Number(movieId);
    const index = user.favourites.indexOf(id);
    
    if (index === -1) {
      user.favourites.push(id);
    } else {
      user.favourites.splice(index, 1);
    }
    
    await user.save();
    res.json(user.favourites);
  } catch (err) {
    console.error("Favourite error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// =============== WATCHLIST ===============

// FIXED: Return FULL movie objects (not just IDs)
app.get("/api/watchlist", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const ids = (user.watchlist || []).map(Number);
    if (ids.length === 0) return res.json([]);

    const movies = await Movie.find({ tmdbId: { $in: ids } });
    res.json(movies);
  } catch (err) {
    console.error("GET /api/watchlist error:", err);
    res.status(500).json({ error: "Server error" });
  }
});
// =============== WATCHLIST – CLEAR ALL ===============
app.delete("/api/watchlist", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    user.watchlist = [];                // clear the array
    await user.save();

    res.json([]);                       // return empty array (full movies)
  } catch (err) {
    console.error("DELETE /api/watchlist error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/watchlist", protect, async (req, res) => {
  try {
    const { movieId } = req.body;
    if (!movieId) return res.status(400).json({ error: "movieId required" });

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const id = Number(movieId);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid movieId" });

    const index = user.watchlist.indexOf(id);
    if (index === -1) user.watchlist.push(id);
    else user.watchlist.splice(index, 1);

    await user.save();

    const movies = await Movie.find({ tmdbId: { $in: user.watchlist } });
    res.json(movies);
  } catch (err) {
    console.error("POST /api/watchlist error:", err);
    res.status(500).json({ error: "Server error" });
  }
});


// =============== RATING ===============

app.post("/api/rate", protect, async (req, res) => {
  try {
    const { movieId, stars } = req.body;
    const tmdbIdStr = String(movieId);
    const rating = Number(stars);

    if (!movieId || !stars) {
      return res.status(400).json({ error: "movieId and stars required" });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be 1–5" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.ratings.set(tmdbIdStr, rating);
    await user.save();

    // Recalculate average
    const allUsers = await User.find({ [`ratings.${tmdbIdStr}`]: { $exists: true } });
    const ratings = allUsers.map(u => u.ratings.get(tmdbIdStr)).filter(Boolean);
    const total = ratings.length;
    const avg = total > 0 ? (ratings.reduce((a, b) => a + b, 0) / total).toFixed(1) : 0;

    // Update movie
    const movie = await Movie.findOneAndUpdate(
      { tmdbId: Number(movieId) },
      { avgRating: Number(avg), totalRatings: total },
      { new: true }
    );

    res.json({ avgRating: Number(avg), totalRatings: total });
  } catch (err) {
    console.error("Rating error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// =============== START SERVER ===============

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`\nSERVER RUNNING → http://localhost:${PORT}`);
  console.log(`FRONTEND → http://localhost:5173\n`);
});