import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["student", "admin"], default: "student" },
  phone: { type: String, default: "" },
  college: { type: String, default: "" },
  degree: { type: String, default: "B.Tech" },
  graduationYear: { type: String, default: "" },
  location: { type: String, default: "" },
  bio: { type: String, default: "" },
  skills: [{ type: String }],
  linkedin: { type: String, default: "" },
  github: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", userSchema);
