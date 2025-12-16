// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  favourites: [{ type: Number }],
  watchlist: [{ type: Number }],
  ratings: { type: Map, of: Number }
}, { timestamps: true });

export default mongoose.model("User", userSchema);