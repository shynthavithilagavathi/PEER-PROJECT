const express = require("express");
const requireAuth = require("../middleware/authMiddleware");
const projects = require("../controllers/ProjectController");
const comments = require("../controllers/CommentController");

const router = express.Router();

router.get("/", projects.getProjects);
router.get("/:id", projects.getProject);
router.get("/:id/comments", comments.getComments);
router.post("/", requireAuth, projects.createProject);
router.put("/:id", requireAuth, projects.updateProject);
router.delete("/:id", requireAuth, projects.deleteProject);
router.post("/:id/like", requireAuth, projects.likeProject);
router.delete("/:id/like", requireAuth, projects.unlikeProject);
router.post("/:id/comments", requireAuth, comments.createComment);

module.exports = router;
