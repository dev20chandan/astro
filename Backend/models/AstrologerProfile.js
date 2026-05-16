import mongoose from "mongoose";

const astrologerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  experience: Number,
  skills: [String],
  languages: [String],
  pricePerMinute: Number,
  bio: String,
}, { timestamps: true });

export default mongoose.model("AstrologerProfile", astrologerProfileSchema);