const express = require("express");
const requireAuth = require("../middleware/authMiddleware");
const { deleteComment } = require("../controllers/CommentController");

const router = express.Router();

router.delete("/:commentId", requireAuth, deleteComment);

module.exports = router;
