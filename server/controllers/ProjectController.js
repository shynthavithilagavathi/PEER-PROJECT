const mongoose = require("mongoose");
const Project = require("../models/Project");
const Like = require("../models/Like");
const Comment = require("../models/Comment");
const User = require("../models/User");

const ownerFields = "name profileImage headline";

function validId(id) {
  return mongoose.isValidObjectId(id);
}

async function getProjects(req, res, next) {
  try {
    const projects = await Project.find().populate("owner", ownerFields).sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) { next(error); }
}

async function getProject(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Project not found." });
    const project = await Project.findById(req.params.id).populate("owner", ownerFields);
    if (!project) return res.status(404).json({ message: "Project not found." });
    res.json(project);
  } catch (error) { next(error); }
}

async function createProject(req, res, next) {
  try {
    const { title, description, image, tags, category, githubLink, demoLink, status } = req.body;
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: "A title and description are required." });
    }
    const project = await Project.create({
      title, description, image, tags: Array.isArray(tags) ? tags : [], category,
      githubLink, demoLink, status, owner: req.dbUser._id,
    });
    await User.findByIdAndUpdate(req.dbUser._id, { $addToSet: { createdProjects: project._id } });
    await project.populate("owner", ownerFields);
    res.status(201).json(project);
  } catch (error) { next(error); }
}

async function updateProject(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Project not found." });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found." });
    if (!project.owner.equals(req.dbUser._id)) return res.status(403).json({ message: "Only the project owner can edit it." });

    const allowed = ["title", "description", "image", "tags", "category", "githubLink", "demoLink", "status"];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) project[field] = req.body[field];
    });
    await project.save();
    await project.populate("owner", ownerFields);
    res.json(project);
  } catch (error) { next(error); }
}

async function deleteProject(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Project not found." });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found." });
    if (!project.owner.equals(req.dbUser._id)) return res.status(403).json({ message: "Only the project owner can delete it." });

    await Promise.all([
      Like.deleteMany({ project: project._id }),
      Comment.deleteMany({ project: project._id }),
      User.updateMany({ likedProjects: project._id }, { $pull: { likedProjects: project._id } }),
      User.findByIdAndUpdate(req.dbUser._id, { $pull: { createdProjects: project._id } }),
      project.deleteOne(),
    ]);
    res.json({ message: "Project deleted." });
  } catch (error) { next(error); }
}

async function likeProject(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Project not found." });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found." });

    const existingLike = await Like.findOne({ user: req.dbUser._id, project: project._id });
    if (!existingLike) {
      await Like.create({ user: req.dbUser._id, project: project._id });
      project.likeCount += 1;
      await Promise.all([
        project.save(),
        User.findByIdAndUpdate(req.dbUser._id, { $addToSet: { likedProjects: project._id } }),
      ]);
    }
    res.json({ liked: true, likeCount: project.likeCount });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You already liked this project." });
    next(error);
  }
}

async function unlikeProject(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Project not found." });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found." });
    const removedLike = await Like.findOneAndDelete({ user: req.dbUser._id, project: project._id });
    if (removedLike) {
      project.likeCount = Math.max(0, project.likeCount - 1);
      await Promise.all([
        project.save(),
        User.findByIdAndUpdate(req.dbUser._id, { $pull: { likedProjects: project._id } }),
      ]);
    }
    res.json({ liked: false, likeCount: project.likeCount });
  } catch (error) { next(error); }
}

module.exports = { getProjects, getProject, createProject, updateProject, deleteProject, likeProject, unlikeProject };
