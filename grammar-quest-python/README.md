# GRAMMAR QUEST – Python (Flask) + Supabase + Trained ML Emoji Guide

Complete full-stack English grammar gaming website for **Tamil Nadu 10th Standard State Board (SSLC)** students.

## Features
- **Student Email & Password Auth** (`/register`, `/login`, `/logout`, forgot password) — works with **Supabase Auth** when `.env` is configured, or automatically runs locally with **SQLite + PBKDF2 password hashing** so you can play immediately!
- **Animated Emoji Guide Mascot ("Grammy Owl" 🦉)**: Guides students step-by-step on every page using our **locally trained scikit-learn ML model** (guidance & solving hints ONLY — never reveals exact quiz answers!).
- **Trained ML Model (`train_model.py`)**:
  - Dataset: **569 samples** across all **11 grammar topics** (built directly from `data/content.json`).
  - Best model: **TF-IDF (1–2 ngrams) + LogisticRegression** (**94.37% 5-fold CV accuracy | 95.61% holdout accuracy**).
  - Saved artifact: `models/grammar_model.pkl` + `models/metrics.json`.
- **Interactive 11-Topic Spinning Wheel** with top pointer, synchronized ticks, anti-double-spin lock, and spin history.
- **3 Separate Dashboards per Topic** (`Learn → Practice → Final Quiz` progression enforced, **60-second / 1-minute timer** per final quiz question).
- **12 Live Leaderboards** (11 topic + 1 overall) with Gold/Silver/Bronze podiums and time tie-breaking.
- **Protected Admin Dashboard (`/admin`)** strictly restricted to `rekhaganesh2008@gmail.com`.
- **Automatic Updated Leaderboard Resend Email Alerts** (`emailer.py`) — sends updated Topic & Overall leaderboard standings to `rekhaganesh2008@gmail.com` on **every** leaderboard update.

## Run Locally
```powershell
cd grammar-quest-python
python train_model.py   # (Optional: already trained in models/grammar_model.pkl)
python app.py           # Opens http://127.0.0.1:5000/
```

## Connect Supabase (Production)
1. Run `supabase/schema.sql`, then `supabase/seed.sql` in Supabase SQL Editor.
2. Copy `.env.example` → `.env` and fill in `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY`.
3. Restart `python app.py` — the bottom-left status badge switches automatically from `🟡 Local SQLite Mode` to `🟢 Supabase Connected`!
