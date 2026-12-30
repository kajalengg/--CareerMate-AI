import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dns from "node:dns";
import User from "../models/User.js";

dotenv.config();
dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function main() {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first.");
  if (ADMIN_PASSWORD.length < 12) throw new Error("Use an admin password with at least 12 characters.");
  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_EMAIL.toLowerCase().trim();
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const admin = await User.findOneAndUpdate(
    { email },
    { $set: { name: ADMIN_NAME || "CareerMate Admin", email, password: hash, role: "admin" } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log(`Admin account ready for ${admin.email}. Keep its password private.`);
  await mongoose.disconnect();
}
main().catch(error => { console.error(error.message); process.exit(1); });
