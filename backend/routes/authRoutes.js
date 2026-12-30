import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!name || !email || !password) return res.status(400).json({ success: false, message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must contain at least 8 characters." });
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success: false, message: "This email is already registered." });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: "student" });
    return res.status(201).json({ success: true, message: "Registration successful. Please log in.", user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    console.error("Register:", error.message);
    return res.status(500).json({ success: false, message: "Registration failed." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required." });
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ success: false, message: "Invalid email or password." });
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
    return res.json({ success: true, message: "Login successful.", token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    console.error("Login:", error.message);
    return res.status(500).json({ success: false, message: "Login failed." });
  }
});

export default router;
