const express = require("express");
const requireAuth = require("../middleware/authMiddleware");
const { getMyProfile, updateMyProfile } = require("../controllers/UserController");

const router = express.Router();

router.get("/me", requireAuth, getMyProfile);
router.put("/me", requireAuth, updateMyProfile);

module.exports = router;
