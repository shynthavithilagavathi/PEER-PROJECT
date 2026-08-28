const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Project = require("../models/Project");

async function getComments(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Project not found." });
    const comments = await Comment.find({ project: req.params.id })
      .populate("author", "name profileImage")
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (error) { next(error); }
}

async function createComment(req, res, next) {
  try {
    const content = req.body.content?.trim();
    if (!content) return res.status(400).json({ message: "A comment cannot be empty." });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Project not found." });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found." });
    const comment = await Comment.create({ project: project._id, author: req.dbUser._id, content });
    await comment.populate("author", "name profileImage");
    res.status(201).json(comment);
  } catch (error) { next(error); }
}

async function deleteComment(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.commentId)) return res.status(404).json({ message: "Comment not found." });
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found." });
    if (!comment.author.equals(req.dbUser._id)) return res.status(403).json({ message: "Only the comment author can delete it." });
    await comment.deleteOne();
    res.json({ message: "Comment deleted." });
  } catch (error) { next(error); }
}

module.exports = { getComments, createComment, deleteComment };
