require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDatabase = require("./config/db");
const projectRoutes = require("./routes/projectRoutes");
const commentRoutes = require("./routes/commentRoutes");
const userRoutes = require("./routes/userRoutes");
const { notFound, errorHandler } = require("./middleware/ErrorMiddleware");

const app = express();

// Vite sometimes uses 5174 when 5173 is busy, so we allow both dev ports.
const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
];
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (req, res) => res.json({ message: "Peer Project Hub API is running." }));
app.use("/api/projects", projectRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/profile", userRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5001;
connectDatabase()
  .then(() => app.listen(port, () => console.log(`Server listening on port ${port}`)))
  .catch((error) => {
    console.error("Could not start server:", error.message);
    process.exit(1);
  });



