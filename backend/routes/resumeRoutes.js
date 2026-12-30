import express from "express";
import multer from "multer";
import pdf from "pdf-parse";
import Resume from "../models/Resume.js";
import { protect } from "../middleware/auth.js";
import { GoogleGenAI } from "@google/genai";

const router = express.Router();
router.use(protect);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  if (file.mimetype === "application/pdf") cb(null, true);
  else cb(new Error("Only PDF files are allowed."));
} });

router.post("/analyze", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Choose a PDF resume first." });
    const parsed = await pdf(req.file.buffer);
    const text = (parsed.text || "").slice(0, 15000);
    if (!text.trim()) return res.status(400).json({ success: false, message: "Could not read text from this PDF. Try a text-based PDF." });

    let score = 50;
    const checks = [
      ["email", /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, 8],
      ["phone", /(\+?\d[\d\s-]{8,}\d)/, 6],
      ["skills", /\b(skills|technical skills)\b/i, 8],
      ["education", /\b(education|b\.?tech|bachelor|degree)\b/i, 7],
      ["projects", /\b(projects?)\b/i, 8],
      ["experience", /\b(experience|internship)\b/i, 5],
      ["summary", /\b(summary|objective|profile)\b/i, 4],
      ["links", /(github\.com|linkedin\.com)/i, 4]
    ];
    const feedback = [];
    for (const [label, regex, points] of checks) {
      if (regex.test(text)) score += points;
      else feedback.push(`Consider adding a clear ${label} section or detail.`);
    }
    score = Math.min(100, score);
    let aiPowered = false;
    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const result = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: `Review this resume text for a fresher software developer. Return 5 concise, actionable improvement suggestions. Do not invent experience. Resume:\n${text}` });
        const suggestions = result.text || "";
        if (suggestions) { feedback.splice(0, feedback.length, ...suggestions.split("\n").filter(Boolean).slice(0, 8)); aiPowered = true; }
      } catch (e) { console.error("Resume AI:", e.message); }
    }
    const resume = await Resume.create({ student: req.user._id, filename: req.file.originalname, extractedText: text, score, feedback });
    res.json({ success: true, resume: { id: resume._id, filename: resume.filename, score, feedback }, aiPowered });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || "Resume analysis failed." });
  }
});

router.get("/latest", async (req, res) => {
  const resume = await Resume.findOne({ student: req.user._id }).sort({ createdAt: -1 }).select("-extractedText");
  res.json({ success: true, resume });
});

export default router;
