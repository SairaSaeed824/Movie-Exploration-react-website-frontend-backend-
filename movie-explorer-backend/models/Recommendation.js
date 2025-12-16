import mongoose from "mongoose";

const recommendationSchema = new mongoose.Schema({
  userId: String,
  movieId: Number,
  reason: String,     // "Because you liked XYZ"
  score: Number       // recommendation strength
});

export default mongoose.model("Recommendation", recommendationSchema, "recommendations");
