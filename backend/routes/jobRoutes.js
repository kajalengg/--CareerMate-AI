
import express from "express";
import Job from "../models/Job.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Get jobs stored in MongoDB
router.get("/", async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const filter = q
      ? {
          $or: [
            { title: new RegExp(safe, "i") },
            { company: new RegExp(safe, "i") },
            { location: new RegExp(safe, "i") },
            { skills: new RegExp(safe, "i") }
          ]
        }
      : {};

    const jobs = await Job.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ success: true, jobs });
  } catch (error) {
    console.error("Database job search error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not load jobs."
    });
  }
});

// Search live jobs using JSearch v5 (RapidAPI)
router.get("/live", protect, async (req, res) => {
  const query = String(
    req.query.q || "software developer fresher"
  ).trim().slice(0, 120);

  const location = String(
    req.query.location || "India"
  ).trim().slice(0, 80);

  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) {
    return res.status(503).json({
      success: false,
      configured: false,
      jobs: [],
      message: "Live job search is not configured. Add RAPIDAPI_KEY to backend/.env."
    });
  }

  try {
    // Correct JSearch v5 endpoint
    const url = new URL(
      "https://jsearch.p.rapidapi.com/search-v2"
    );

    url.searchParams.set("query", `${query} in ${location}`);
    url.searchParams.set("country", "in");
    url.searchParams.set("page", "1");
    url.searchParams.set("num_pages", "1");
    url.searchParams.set("date_posted", "all");

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com"
      }
    });

    const responseText = await response.text();

    if (!response.ok) {
      console.error(
        "JSearch detailed error:",
        response.status,
        responseText
      );

      return res.status(502).json({
        success: false,
        message: `JSearch API error: HTTP ${response.status}`
      });
    }

    let payload;

    try {
      payload = JSON.parse(responseText);
    } catch {
      console.error("Invalid JSearch JSON response:", responseText);

      return res.status(502).json({
        success: false,
        message: "JSearch returned an invalid response."
      });
    }

    // JSearch v5 returns jobs inside data.jobs
    const jobList = payload.data?.jobs || [];

    const jobs = jobList.map((j, index) => ({
      id: j.job_id || `${j.employer_name || "company"}-${index}`,
      title: j.job_title || "Untitled role",
      company: j.employer_name || "Company not listed",

      location: [
        j.job_city,
        j.job_state,
        j.job_country
      ].filter(Boolean).join(", ") || "Location not specified",

      type: j.job_employment_type || "Not specified",

      mode: j.job_is_remote
        ? "Remote"
        : "On-site / Hybrid",

      description: String(
        j.job_description || "No description supplied."
      ).slice(0, 900),

      salary:
        j.job_min_salary != null && j.job_max_salary != null
          ? `${j.job_salary_currency || ""} ${j.job_min_salary}–${j.job_max_salary}`
          : "Salary not disclosed",

      applyUrl: j.job_apply_link || j.job_google_link || "",

      postedAt: j.job_posted_at_datetime_utc || null,

      source: j.job_publisher || "JSearch"
    }));

    console.log(`JSearch returned ${jobs.length} jobs.`);

    return res.json({
      success: true,
      configured: true,
      jobs,
      source: "JSearch"
    });

  } catch (error) {
    console.error("Live job search error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Live job provider is temporarily unavailable."
    });
  }
});

// Create a job (Admin only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, company, description } = req.body;

    if (!title || !company || !description) {
      return res.status(400).json({
        success: false,
        message: "Title, company and description are required."
      });
    }

    const job = await Job.create({
      ...req.body,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      job
    });

  } catch (error) {
    console.error("Create job error:", error.message);

    res.status(400).json({
      success: false,
      message: "Could not create job."
    });
  }
});

// Update a job (Admin only)
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found."
      });
    }

    res.json({ success: true, job });

  } catch (error) {
    console.error("Update job error:", error.message);

    res.status(400).json({
      success: false,
      message: "Could not update job."
    });
  }
});

// Delete a job (Admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found."
      });
    }

    res.json({
      success: true,
      message: "Job deleted."
    });

  } catch (error) {
    console.error("Delete job error:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not delete job."
    });
  }
});

export default router;