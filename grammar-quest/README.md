# GRAMMAR QUEST – Spin, Learn & Win!

Interactive full-stack English grammar gaming platform built for **Tamil Nadu 10th Standard State Board (SSLC)** students.

> **Important Note on External Services:** This project uses real **Supabase Auth + PostgreSQL**, **Vercel Serverless API routes**, and **Resend Email Notifications**. It never uses fake logins, dummy quiz results, or hardcoded leaderboard data. Before deploying live, connect your own Supabase, Resend, and Vercel credentials using the steps below.

---

## Key Features

- **Modern Gaming UI**: Vibrant gradient interface, smooth Framer Motion transitions, tactile 3D buttons, responsive mobile/tablet/desktop design, and **Web Audio API sound effects** (wheel ticks, chimes, fanfare) with a persistent mute toggle.
- **Secure Authentication**: Student registration, login, duplicate email prevention, forgot/reset password flow, logout, and protected routes via **Supabase Auth**.
- **Interactive 11-Topic Spinning Wheel**:
  1. Synonym *(Samacheer Kalvi Units 1–7 glossary-based + supplementary practice)*
  2. Antonym *(Samacheer Kalvi Units 1–7 glossary-based + supplementary practice)*
  3. Singular – Plural
  4. Abbreviation
  5. Prefix – Suffix
  6. Tense
  7. Compound Words
  8. Phrasal Verbs
  9. Simple, Compound and Complex Sentences
  10. Reported Speech
  11. Active and Passive Voice
  - Mathematically synchronized top pointer & segment selection (220/220 verified landings), anti-double-spin lock, and persistent `spin_history`.
- **Three Separate Learning Dashboards per Topic** (with enforced progression `Learn → Practice → Final Quiz`):
  - **Dashboard 1 – LEARN**: Introduction, simple definition, rules, solved examples, common mistakes, exam tips, source attribution, Previous/Next navigation, and *Mark as Completed*.
  - **Dashboard 2 – PRACTICE**: **10 unique practice questions** per topic (110 total) mixing **MCQ**, **Fill in the blank**, **Match the following**, and **Sentence correction** with instant explanations, live counts, and retry.
  - **Dashboard 3 – FINAL ROUND QUIZ**: **15 unique MCQ questions** per topic (165 total, completely separate from practice), 60-second (1-minute) per-question timer, server-side answer grading (`+10` / `0`), atomic leaderboard updates (prevents artificial score inflation on retries), confetti results page, and detailed answer review.
- **12 Live Leaderboards**: 11 separate topic leaderboards + 1 overall leaderboard ranked from actual PostgreSQL records with Gold/Silver/Bronze Top 3 podiums, tie-breaking by completion time, and current student highlighting.
- **Protected Admin Dashboard (`/admin`)**: Strictly verified via PostgreSQL `public.admin_users` role table (`rekhaganesh2008@gmail.com` only) + backend JWT checks. Manage students, topics, learning materials, quiz questions CRUD, leaderboards, and email notification logs.
- **Automatic Leaderboard Email Notifications**: Sends the full updated Topic & Overall leaderboard standings via **Resend** to `rekhaganesh2008@gmail.com` **every time** the leaderboard is updated. Deduplicated per attempt via `email_notification_logs.dedupe_key`; never breaks quiz submissions if email delivery fails.

---

## Folder Structure

```text
grammar-quest/
├── api/                         # Vercel Serverless Functions (server-only keys)
│   ├── _lib/
│   │   ├── email.js             # Leaderboard event detector + Resend sender
│   │   └── supabaseAdmin.js     # Service-role client + JWT & admin RBAC checks
│   ├── admin/
│   │   ├── manage.js            # Admin CRUD API (students, topics, learn, questions)
│   │   └── overview.js          # Admin analytics & logs API
│   ├── health.js                # Config status health check
│   ├── quiz-questions.js        # Returns quiz MCQs without correct answers
│   └── submit-quiz.js           # Atomic server-side quiz grading + email trigger
├── scripts/
│   ├── generate-seed.mjs        # Auto-generates idempotent supabase/seed.sql
│   ├── test-logic.mjs           # Unit tests: wheel math, rank alerts, formatting
│   └── validate-content.mjs     # Validates all 11 topics & 275 unique questions
├── src/
│   ├── components/              # Navbar, SpinningWheel, Podium, ProtectedRoute, etc.
│   ├── context/                 # AuthContext (Supabase), SoundContext
│   ├── data/
│   │   ├── topics.js            # Exact 11 topics metadata
│   │   └── content/             # 11 learn modules + 110 practice + 165 quiz Qs
│   ├── lib/                     # supabase.js, sound.js, wheel.js, format.js
│   ├── pages/                   # Landing, Auth, Dashboard, Topics, Topic Stages, Leaderboards, Profile, Progress, Admin
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── supabase/
│   ├── schema.sql               # All tables, indexes, RLS policies, views & RPC
│   └── seed.sql                 # Generated seed data for all 11 topics (275 Qs)
├── .env.example
├── package.json
├── vercel.json
└── vite.config.js
```

---

## 1. Supabase Setup

1. Create a new project at [https://supabase.com](https://supabase.com).
2. Open **SQL Editor** and run **`supabase/schema.sql`** completely.
   - Creates all required tables (`students`, `admin_users`, `topics`, `learning_materials`, `practice_questions`, `quiz_questions`, `topic_progress`, `spin_history`, `quiz_attempts`, `quiz_answers`, `topic_leaderboard`, `overall_leaderboard`, `email_notification_logs`), ranked views, RLS policies, and the atomic `record_verified_quiz_attempt` RPC.
   - Automatically seeds `rekhaganesh2008@gmail.com` into `public.admin_users`.
3. Next, run **`supabase/seed.sql`** completely in SQL Editor.
   - Inserts all 11 topics, 11 learning dashboards, 110 practice questions, and 165 final quiz MCQs.
4. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to your deployed Vercel URL (or `http://localhost:5173` for local testing).
   - Add redirect URLs:
     - `https://your-domain.vercel.app/login`
     - `https://your-domain.vercel.app/reset-password`
5. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon public key** (safe for frontend)
   - **service_role secret key** (**SERVER ONLY** — never prefix with `VITE_`)

---

## 2. Admin Account Setup

Only **`rekhaganesh2008@gmail.com`** has administrator privileges, enforced by **both** PostgreSQL Row Level Security (`public.is_admin()`) and backend API role verification (`requireAdminUser()`).

1. Open your deployed site (or local app) and click **Register**.
2. Sign up using **`rekhaganesh2008@gmail.com`** and choose a strong password.
3. Confirm the email address if email confirmation is enabled in Supabase Auth.
4. The database trigger `handle_new_user()` automatically links `auth.users.id` to the existing row in `public.admin_users`.
5. Log in — the **Admin** button appears in the navigation bar and `/admin` unlocks!

---

## 3. Resend Email Notification Setup

1. Create a free account at [https://resend.com](https://resend.com).
2. Generate an API key in **API Keys** (`re_...`).
3. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in Vercel Environment Variables.
   - For testing before verifying a custom domain, Resend provides `Grammar Quest <onboarding@resend.dev>` (note: free test sender only delivers to your own Resend account email unless you verify a domain).
   - Verify your own domain in Resend to send leaderboard notifications to `rekhaganesh2008@gmail.com` reliably in production.

---

## 4. Environment Variables

Copy `.env.example` to `.env` for local development (never commit `.env`):

```env
# Public (browser)
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
VITE_SITE_URL=https://your-app.vercel.app

# Server-only (Vercel Serverless Functions ONLY)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-secret-key
ADMIN_EMAIL=rekhaganesh2008@gmail.com
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM_EMAIL=Grammar Quest <onboarding@resend.dev>
```

---

## 5. Local Commands & Verification

```bash
cd grammar-quest
npm install

npm run test:content    # Validates all 11 topics, 110 practice & 165 quiz Qs
npm run test:logic      # Tests wheel landing math, rank email triggers & formatting
npm run generate:seed   # Regenerates supabase/seed.sql from src/data/content
npm run build           # Production Vite build
npm run dev             # Local frontend dev server (port 5173)
```

---

## 6. GitHub & Vercel Deployment

```bash
cd grammar-quest
git init
git add .
git commit -m "Initial commit: GRAMMAR QUEST full-stack app"
git branch -M main
git remote add origin https://github.com/<your-username>/grammar-quest.git
git push -u origin main
```

Then deploy on Vercel:
1. Go to [https://vercel.com/new](https://vercel.com/new) and import your `grammar-quest` GitHub repo.
2. Vercel auto-detects **Vite** + `/api` Serverless Functions via `vercel.json`.
3. Add **all 7 environment variables** from `.env.example` inside **Settings → Environment Variables**.
4. Click **Deploy** and verify `/api/health` returns `configured: { supabase: true, resend: true, adminEmailConfigured: true }`.

---

## Academic Content Attribution

- **Synonym** & **Antonym**: Grounded in Tamil Nadu State Board Samacheer Kalvi 10th Standard English Prose Glossaries (Units 1–7) and clearly supplemented with standard exam-style practice questions.
- **Other 9 Grammar Topics**: Clearly labeled as syllabus-aligned supplementary practice material prepared specifically for TN 10th Standard SSLC difficulty level (no fabricated textbook references).
