# CareerMate AI – Complete MVP

CareerMate AI is a student career and placement assistant built with React, Vite, Express, MongoDB Atlas and Gemini.

## Included modules

- Student registration and login with bcrypt + JWT
- Student profile management
- Student dashboard and application summary
- Job listings, search and applications
- Admin job publishing/deletion and application status management
- PDF resume text extraction, checklist score and feedback
- Gemini-powered career guidance, skill-based interview question generation, answer evaluation and chatbot (with basic fallback when no API key is configured)
- Voice-enabled interview practice using browser speech recognition and speech synthesis
- Optional live job search through JSearch on RapidAPI; external applications open at the provider/employer link

## Important security notes

- Never upload or commit `.env`.
- Student registration always creates a student account. Admin accounts must be created using the backend script.
- The resume analyzer processes PDF text in memory and stores extracted text in MongoDB. Use test/sample resumes for demonstrations.
- Resume score is a simple heuristic, not a certified ATS score.
- Configure a strong unique JWT secret and rotate any credentials that were accidentally shared.

## 1. Backend setup (Windows)

Open a terminal:

```powershell
cd backend
npm install
copy .env.example .env
```

Open `backend/.env` and set:
- `MONGODB_URI`: your MongoDB Atlas connection string
- `JWT_SECRET`: a long random secret
- `GEMINI_API_KEY`: optional, for Gemini features
- `RAPIDAPI_KEY`: optional, for live job search through the JSearch API on RapidAPI (create a key and subscribe to an available JSearch plan)
- `GEMINI_MODEL`: optional; defaults to `gemini-2.5-flash`
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: for creating the admin account

Do not paste secrets into chat or source code.

Start the backend:

```powershell
npm run dev
```

Expected:
- `MongoDB connected successfully!`
- `CareerMate AI API running on http://localhost:5000`

Health check: open `http://localhost:5000/api/health`.

## 2. Create admin account

In a second backend terminal, after setting admin values in `.env`:

```powershell
npm run create-admin
```

This creates or updates the admin user. Keep the admin password private.

## 3. Frontend setup

Open a second terminal:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`.

## 4. Demo sequence

1. Register a student account and log in.
2. Update the student profile with college, degree and skills.
3. Log in as admin in a separate browser/incognito session.
4. Publish a sample job from Admin Panel.
5. Log back in as student and apply to the job.
6. Log in as admin and change the application status.
7. Upload a text-based PDF resume to see its checklist score.
8. Try Career Guidance, Interview Prep and AI Chatbot.
9. To demonstrate Gemini responses, configure a valid `GEMINI_API_KEY` on the backend and restart it.
10. For live jobs, configure `RAPIDAPI_KEY`, restart the backend, then search by role and location in Find Jobs. Live availability and limits depend on your JSearch plan.
11. In Interview Prep, enter skills and generate a question bank. Select Voice mock interview to hear questions and dictate answers; browser microphone permission is required.

## 5. Troubleshooting

- `MongoDB connection error`: check Atlas connection string, database user password and Network Access IP allowlist.
- `JWT_SECRET is missing`: check `backend/.env` spelling and restart backend.
- `Network Error` in frontend: ensure backend is running on port 5000 and frontend URL matches `FRONTEND_URL`.
- Gemini basic mode appears: configure a valid `GEMINI_API_KEY`, verify that the selected model is available to your key, then restart the backend.
- Live jobs are not configured: add `RAPIDAPI_KEY` from your JSearch RapidAPI subscription to `backend/.env` and restart the backend.
- Voice input is unavailable: use current Chrome or Edge, allow microphone permission, or switch to text mode.
- Resume cannot be read: use a text-based PDF, not a scanned image-only PDF.

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET/PUT /api/profile`
- `GET /api/jobs`
- `POST/PUT/DELETE /api/jobs` (admin)
- `GET /api/applications`
- `POST /api/applications/:jobId`
- `PATCH /api/applications/:id/status` (admin)
- `POST /api/resume/analyze`
- `GET /api/resume/latest`
- `POST /api/ai/chat`
- `POST /api/ai/career`
- `POST /api/ai/interview`
