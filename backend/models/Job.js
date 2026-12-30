import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  location: { type: String, default: "Not specified" },
  type: { type: String, default: "Full-time" },
  mode: { type: String, default: "On-site" },
  description: { type: String, required: true },
  skills: [{ type: String }],
  salary: { type: String, default: "Not disclosed" },
  applyUrl: { type: String, default: "" },
  deadline: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

export default mongoose.models.Job || mongoose.model("Job", jobSchema);
