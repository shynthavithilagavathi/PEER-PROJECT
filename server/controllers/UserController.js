const User = require("../models/User");

async function getMyProfile(req, res, next) {
  try {
    const profile = await User.findById(req.dbUser._id)
      .populate({ path: "createdProjects", options: { sort: { createdAt: -1 } } })
      .populate({ path: "likedProjects", populate: { path: "owner", select: "name profileImage" }, options: { sort: { createdAt: -1 } } });
    res.json(profile);
  } catch (error) { next(error); }
}

async function updateMyProfile(req, res, next) {
  try {
    const allowed = ["name", "profileImage", "bio", "headline", "linkedin", "github", "portfolio", "phone", "location", "education", "skills"];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const profile = await User.findByIdAndUpdate(req.dbUser._id, updates, { new: true, runValidators: true });
    res.json(profile);
  } catch (error) { next(error); }
}

module.exports = { getMyProfile, updateMyProfile };
