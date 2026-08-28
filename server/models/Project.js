const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    tags: [{ type: String, trim: true }],
    category: { type: String, default: "Web App" },
    githubLink: { type: String, default: "" },
    demoLink: { type: String, default: "" },
    status: { type: String, default: "In Progress" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    likeCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
