const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    profileImage: { type: String, default: "" },
    bio: { type: String, default: "" },
    createdProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }],
    likedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }],
    // These optional fields keep the existing profile UI useful.
    headline: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    github: { type: String, default: "" },
    portfolio: { type: String, default: "" },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    education: { type: String, default: "" },
    skills: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
