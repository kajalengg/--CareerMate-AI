import express from "express";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { student: req.user._id };
  const applications = await Application.find(filter).populate("student", "name email").populate("job").sort({ createdAt: -1 });
  res.json({ success: true, applications });
});

router.post("/:jobId", async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: "Job not found." });
    const existing = await Application.findOne({ student: req.user._id, job: job._id });
    if (existing) return res.status(409).json({ success: false, message: "You have already applied for this job." });
    const application = await Application.create({ student: req.user._id, job: job._id });
    res.status(201).json({ success: true, application, message: "Application submitted." });
  } catch {
    res.status(500).json({ success: false, message: "Could not submit application." });
  }
});

router.patch("/:id/status", adminOnly, async (req, res) => {
  const allowed = ["Applied", "Under Review", "Shortlisted", "Rejected", "Selected"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ success: false, message: "Invalid status." });
  const application = await Application.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).populate("student", "name email").populate("job");
  if (!application) return res.status(404).json({ success: false, message: "Application not found." });
  res.json({ success: true, application });
});

export default router;
