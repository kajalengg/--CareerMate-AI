import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  filename: { type: String, required: true },
  extractedText: { type: String, default: "" },
  score: { type: Number, default: 0 },
  feedback: [{ type: String }]
}, { timestamps: true });

export default mongoose.models.Resume || mongoose.model("Resume", resumeSchema);
