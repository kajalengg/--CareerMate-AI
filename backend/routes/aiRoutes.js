import express from "express";
import { GoogleGenAI } from "@google/genai";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

async function generate(prompt, fallback) {
  if (!process.env.GEMINI_API_KEY) return { text: fallback, aiPowered: false, reason: "GEMINI_API_KEY is not configured." };
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({ model: process.env.GEMINI_MODEL || "gemini-2.5-flash", contents: prompt });
    const text = response.text?.trim();
    if (!text) throw new Error("Gemini returned an empty response.");
    return { text, aiPowered: true };
  } catch (error) {
    console.error("Gemini error:", error.message);
    return { text: fallback, aiPowered: false, reason: "Gemini could not respond. Check the API key, model access and backend logs." };
  }
}

router.post("/chat", async (req, res) => {
  const question = String(req.body.message || "").trim();
  if (!question) return res.status(400).json({ success: false, message: "Please enter a question." });
  const result = await generate(`You are CareerMate AI, a practical career and placement mentor for college students in India. Explain in simple English, use examples, and do not invent job vacancies. User question: ${question}`, "I can help with resumes, career paths, skills, job applications and interview preparation. Configure a valid Gemini API key for personalized AI responses.");
  res.json({ success: true, ...result });
});

router.post("/career", async (req, res) => {
  const skills = String(req.body.skills || req.user.skills?.join(", ") || "Beginner");
  const interest = String(req.body.interest || "Software development");
  const education = String(req.body.education || "B.Tech student");
  const goal = String(req.body.goal || "Get an entry-level job or internship");
  const location = String(req.body.location || "India");
  const prompt = `Act as a realistic career counsellor for an Indian ${education}. Create a personalized plan. Current skills: ${skills}. Interests: ${interest}. Goal: ${goal}. Preferred location: ${location}. Include: (1) three suitable career roles with reasons, (2) skill-gap table showing current/needed skills, (3) a 30-day weekly learning roadmap, (4) three portfolio projects with features, (5) resume and LinkedIn actions, (6) interview preparation plan, (7) measurable weekly milestones. Be beginner-friendly, specific, realistic and avoid guaranteeing jobs. Clearly distinguish essential from optional skills.`;
  const fallback = `CAREER PLAN FOR ${goal}\n\nBased on your skills (${skills}) and interest (${interest}), explore these paths:\n\n1. Frontend Developer — HTML, CSS, JavaScript, React, Git and responsive design.\n2. MERN Stack Developer — React, Node.js, Express, MongoDB, REST APIs and authentication.\n3. QA / Test Automation — testing fundamentals, JavaScript, Playwright and API testing.\n\n30-DAY ROADMAP\nWeek 1: Revise HTML, CSS, JavaScript fundamentals and Git.\nWeek 2: Build a responsive React application using components, hooks and routing.\nWeek 3: Build REST APIs, connect MongoDB and add authentication.\nWeek 4: Polish two projects, update GitHub/LinkedIn and practise technical and HR interviews.\n\nPROJECT IDEAS\n• Job application tracker with filters and status updates.\n• Resume portfolio website with responsive design.\n• Full-stack task manager with login and CRUD operations.\n\nSKILL GAP CHECK\nCompare your current skills with job descriptions for your target role. Prioritize JavaScript, React, API integration, Git, debugging and communication. This is a starter plan; add your education, location and interests for a more tailored plan.`;
  res.json({ success: true, ...(await generate(prompt, fallback)) });
});

router.post("/interview", async (req, res) => {
  const role = String(req.body.role || "MERN Stack Developer");
  const level = String(req.body.level || "Fresher");
  const skills = String(req.body.skills || "HTML, CSS, JavaScript, React, Node.js, MongoDB");
  const difficulty = String(req.body.difficulty || "Mixed");
  const count = Math.min(30, Math.max(5, Number(req.body.count) || 15));
  const prompt = `Create ${count} interview questions for an Indian ${level} applying for ${role}. Candidate skills: ${skills}. Difficulty: ${difficulty}. Cover each listed skill, fundamentals, practical coding/output questions, real-world scenarios, project discussion and HR. Return numbered questions with clear, accurate beginner-friendly model answers and a short interviewer tip. Do not skip any skill. Use simple English.`;
  const fallback = `INTERVIEW PRACTICE — ${role} (${level})\nSkills: ${skills}\n\n1. What is HTML?\nAnswer: HTML is the markup language used to structure content on web pages.\n\n2. What is the difference between HTML and CSS?\nAnswer: HTML defines page structure; CSS controls presentation, layout and visual styling.\n\n3. What is the CSS box model?\nAnswer: Each element is made of content, padding, border and margin.\n\n4. What is JavaScript?\nAnswer: JavaScript is a programming language used to add logic and interactivity to websites.\n\n5. Difference between let, const and var?\nAnswer: They declare variables. let and const are block-scoped; const cannot be reassigned. var is function-scoped.\n\n6. What is React?\nAnswer: React is a JavaScript library for building component-based user interfaces.\n\n7. What are props and state?\nAnswer: Props pass data from parent to child. State stores data that can change and cause a component to re-render.\n\n8. What is useEffect?\nAnswer: It runs side effects in a React component, such as fetching data or subscribing to events.\n\n9. What is Node.js?\nAnswer: Node.js is a JavaScript runtime that lets JavaScript run outside a browser.\n\n10. What is Express.js?\nAnswer: Express is a Node.js framework used to create web servers and APIs.\n\n11. What is a REST API?\nAnswer: It is an interface that uses HTTP methods such as GET, POST, PUT/PATCH and DELETE to work with resources.\n\n12. What is MongoDB?\nAnswer: MongoDB is a NoSQL document database that stores records in BSON documents.\n\n13. What is the difference between SQL and MongoDB?\nAnswer: Relational databases use tables and relations; MongoDB stores flexible document data.\n\n14. Explain your project.\nAnswer: Explain the problem, users, technologies, main features, your contribution and one challenge you solved.\n\n15. Why should we hire you?\nAnswer: I am a fresher with a strong willingness to learn. I understand the fundamentals, practise by building projects and can improve with feedback.\n\nPractice tip: Try answering aloud in your own words. Add examples from your projects.`;
  res.json({ success: true, ...(await generate(prompt, fallback)) });
});

router.post("/interview/evaluate", async (req, res) => {
  const role = String(req.body.role || "MERN Stack Developer");
  const question = String(req.body.question || "").trim();
  const answer = String(req.body.answer || "").trim();
  if (!question || !answer) return res.status(400).json({ success: false, message: "Question and answer are required." });
  const fallback = `Thank you for your answer.\n\nSelf-review:\n• Did you define the concept clearly?\n• Did you include a relevant example?\n• Was your answer structured and easy to understand?\n\nTry again with a definition, a short explanation and one practical example.`;
  const prompt = `You are a supportive technical interviewer for a ${role} candidate. Evaluate this answer fairly for a fresher. Question: ${question}\nCandidate answer: ${answer}\nGive a score out of 10, what was correct, what is missing, a better sample answer in simple English, and one follow-up question. Be constructive and do not be harsh.`;
  res.json({ success: true, ...(await generate(prompt, fallback)) });
});

export default router;
