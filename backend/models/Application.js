import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  status: { type: String, enum: ["Applied", "Under Review", "Shortlisted", "Rejected", "Selected"], default: "Applied" },
  note: { type: String, default: "" }
}, { timestamps: true });

applicationSchema.index({ student: 1, job: 1 }, { unique: true });

export default mongoose.models.Application || mongoose.model("Application", applicationSchema);
