import express from "express";
import { protect } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();
router.use(protect);

router.get("/", async (req, res) => {
  res.json({ success: true, user: req.user });
});

router.put("/", async (req, res) => {
  try {
    const allowed = ["name", "phone", "college", "degree", "graduationYear", "location", "bio", "skills", "linkedin", "github"];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = key === "skills" ? (Array.isArray(req.body[key]) ? req.body[key] : String(req.body[key]).split(",").map(s => s.trim()).filter(Boolean)) : req.body[key];
    }
    const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true, runValidators: true }).select("-password");
    res.json({ success: true, user, message: "Profile updated." });
  } catch (error) {
    res.status(400).json({ success: false, message: "Could not update profile." });
  }
});

export default router;
