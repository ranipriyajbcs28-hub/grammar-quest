"""
Dual-mode Database & Auth Layer for GRAMMAR QUEST (Python + Supabase).

- Mode A (SUPABASE_ENABLED = True): Connects directly to Supabase Auth & PostgreSQL
  using Supabase REST endpoints (stdlib urllib.request, zero extra C dependencies).
- Mode B (Local SQLite fallback): Automatically used when .env Supabase keys are not yet
  set so students can immediately register/log in with email & password, spin the wheel,
  play all 3 stages, view real leaderboards, and test Admin features right away.
"""

from __future__ import annotations

import hmac
import json
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime, timezone
from typing import Any

from werkzeug.security import check_password_hash, generate_password_hash

from config import Config


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def load_content() -> dict[str, Any]:
    return json.loads(Config.CONTENT_PATH.read_text(encoding="utf-8"))


# ============================================================================
# Supabase HTTP Helper (stdlib only)
# ============================================================================

def _sb_request(
    method: str,
    path: str,
    body: Any = None,
    use_service_key: bool = False,
    bearer_token: str | None = None,
    extra_headers: dict[str, str] | None = None,
) -> tuple[int, Any]:
    url = f"{Config.SUPABASE_URL}{path}"
    api_key = (
        Config.SUPABASE_SERVICE_ROLE_KEY
        if (use_service_key and Config.SUPABASE_SERVICE_ROLE_KEY)
        else Config.SUPABASE_ANON_KEY
    )
    headers = {
        "apikey": api_key,
        "Content-Type": "application/json",
        "Authorization": f"Bearer {bearer_token or api_key}",
    }
    if extra_headers:
        headers.update(extra_headers)

    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as err:
        raw = err.read().decode("utf-8", errors="ignore")
        try:
            payload = json.loads(raw) if raw else {"message": str(err)}
        except json.JSONDecodeError:
            payload = {"message": raw or str(err)}
        return err.code, payload
    except Exception as exc:  # pragma: no cover
        return 503, {"message": str(exc)}


# ============================================================================
# Local SQLite Schema & Initialization
# ============================================================================

def _get_conn() -> sqlite3.Connection:
    Config.SQLITE_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(Config.SQLITE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_local_db() -> None:
    conn = _get_conn()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS students (
                id TEXT PRIMARY KEY,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                student_class TEXT NOT NULL DEFAULT '10th Standard',
                school_name TEXT DEFAULT '',
                avatar_color TEXT NOT NULL DEFAULT '#8b5cf6',
                is_admin INTEGER NOT NULL DEFAULT 0,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS topic_progress (
                student_id TEXT NOT NULL,
                topic_id INTEGER NOT NULL,
                learn_completed INTEGER NOT NULL DEFAULT 0,
                learn_completed_at TEXT,
                practice_completed INTEGER NOT NULL DEFAULT 0,
                practice_best_correct INTEGER NOT NULL DEFAULT 0,
                practice_attempts INTEGER NOT NULL DEFAULT 0,
                practice_completed_at TEXT,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (student_id, topic_id),
                FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS spin_history (
                id TEXT PRIMARY KEY,
                student_id TEXT NOT NULL,
                topic_id INTEGER NOT NULL,
                wheel_angle REAL,
                spun_at TEXT NOT NULL,
                FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS quiz_attempts (
                id TEXT PRIMARY KEY,
                student_id TEXT NOT NULL,
                topic_id INTEGER NOT NULL,
                total_questions INTEGER NOT NULL,
                correct_answers INTEGER NOT NULL,
                wrong_answers INTEGER NOT NULL,
                accuracy_percent REAL NOT NULL,
                score_points INTEGER NOT NULL,
                time_taken_seconds INTEGER NOT NULL,
                is_best_score INTEGER NOT NULL DEFAULT 0,
                completed_at TEXT NOT NULL,
                FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS topic_leaderboard (
                topic_id INTEGER NOT NULL,
                student_id TEXT NOT NULL,
                best_score_points INTEGER NOT NULL,
                best_correct_answers INTEGER NOT NULL,
                total_questions INTEGER NOT NULL,
                best_accuracy_percent REAL NOT NULL,
                best_time_seconds INTEGER NOT NULL,
                attempts_count INTEGER NOT NULL DEFAULT 1,
                achieved_at TEXT NOT NULL,
                PRIMARY KEY (topic_id, student_id),
                FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS email_notification_logs (
                id TEXT PRIMARY KEY,
                event_type TEXT NOT NULL,
                dedupe_key TEXT NOT NULL UNIQUE,
                recipient_email TEXT NOT NULL,
                student_name TEXT NOT NULL,
                student_email TEXT NOT NULL,
                topic_name TEXT NOT NULL,
                previous_rank INTEGER,
                new_rank INTEGER NOT NULL,
                points_earned INTEGER NOT NULL,
                status TEXT NOT NULL,
                error_message TEXT,
                sent_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS custom_quiz_questions (
                id TEXT PRIMARY KEY,
                topic_id INTEGER NOT NULL,
                prompt TEXT NOT NULL,
                options_json TEXT NOT NULL,
                correct_option_index INTEGER NOT NULL,
                explanation TEXT NOT NULL,
                difficulty TEXT NOT NULL DEFAULT 'medium',
                created_at TEXT NOT NULL
            );
            """
        )
        conn.commit()
    finally:
        conn.close()


# ============================================================================
# Unified Auth Operations (Email + Password)
# ============================================================================

def register_student(
    full_name: str,
    email: str,
    password: str,
    student_class: str = "10th Standard",
    school_name: str = "",
) -> tuple[dict | None, str | None]:
    email = email.strip().lower()
    full_name = full_name.strip()
    school_name = school_name.strip()

    if len(full_name) < 2:
        return None, "Please enter your full name (at least 2 characters)."
    if "@" not in email or "." not in email:
        return None, "Please enter a valid email address."
    if len(password) < 6:
        return None, "Password must be at least 6 characters long."

    if Config.supabase_enabled():
        status, data = _sb_request(
            "POST",
            "/auth/v1/signup",
            {
                "email": email,
                "password": password,
                "data": {
                    "full_name": full_name,
                    "student_class": student_class,
                    "school_name": school_name,
                },
            },
        )
        if status >= 400:
            return None, data.get("msg") or data.get("error_description") or data.get("message") or "Registration failed."
        user = data.get("user") or {}
        if isinstance(user.get("identities"), list) and len(user["identities"]) == 0:
            return None, "This email address is already registered. Please log in instead."
        access_token = data.get("access_token")
        if not access_token:
            return {"pending_email_confirm": True, "email": email}, None
        return {
            "id": user["id"],
            "full_name": full_name,
            "email": email,
            "student_class": student_class,
            "school_name": school_name,
            "avatar_color": "#8b5cf6",
            "is_admin": email == Config.ADMIN_EMAIL,
            "access_token": access_token,
        }, None

    # Local SQLite mode
    init_local_db()
    conn = _get_conn()
    try:
        existing = conn.execute("SELECT id FROM students WHERE lower(email) = ?", (email,)).fetchone()
        if existing:
            return None, "This email address is already registered. Please log in instead."
        sid = str(uuid.uuid4())
        is_admin = 1 if email == Config.ADMIN_EMAIL else 0
        now = utc_now()
        conn.execute(
            """
            INSERT INTO students (id, full_name, email, password_hash, student_class, school_name, is_admin, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (sid, full_name, email, generate_password_hash(password), student_class, school_name, is_admin, now),
        )
        conn.commit()
        return {
            "id": sid,
            "full_name": full_name,
            "email": email,
            "student_class": student_class,
            "school_name": school_name,
            "avatar_color": "#8b5cf6",
            "is_admin": bool(is_admin),
            "created_at": now,
        }, None
    finally:
        conn.close()


def login_student(email: str, password: str) -> tuple[dict | None, str | None]:
    email = email.strip().lower()
    if not email or not password:
        return None, "Please enter both your email address and password."

    if Config.supabase_enabled():
        status, data = _sb_request(
            "POST",
            "/auth/v1/token?grant_type=password",
            {"email": email, "password": password},
        )
        if status >= 400:
            return None, data.get("error_description") or data.get("msg") or "Invalid email or password."
        user = data.get("user") or {}
        token = data.get("access_token")
        # Fetch student profile from Supabase DB
        _, prof_rows = _sb_request(
            "GET",
            f"/rest/v1/students?id=eq.{urllib.parse.quote(user['id'])}&select=*",
            bearer_token=token,
        )
        prof = prof_rows[0] if isinstance(prof_rows, list) and prof_rows else {}
        # Verify admin role strictly via public.admin_users
        _, admin_rows = _sb_request(
            "GET",
            f"/rest/v1/admin_users?email=eq.{urllib.parse.quote(email)}&is_active=eq.true&select=role",
            use_service_key=bool(Config.SUPABASE_SERVICE_ROLE_KEY),
            bearer_token=token,
        )
        is_admin = bool(
            isinstance(admin_rows, list)
            and admin_rows
            and admin_rows[0].get("role") == "admin"
            and email == Config.ADMIN_EMAIL
        )
        return {
            "id": user["id"],
            "full_name": prof.get("full_name") or user.get("user_metadata", {}).get("full_name") or email.split("@")[0],
            "email": email,
            "student_class": prof.get("student_class") or "10th Standard",
            "school_name": prof.get("school_name") or "",
            "avatar_color": prof.get("avatar_color") or "#8b5cf6",
            "is_admin": is_admin,
            "access_token": token,
        }, None

    # Local SQLite mode
    init_local_db()
    conn = _get_conn()
    try:
        row = conn.execute("SELECT * FROM students WHERE lower(email) = ?", (email,)).fetchone()
        if not row or not check_password_hash(row["password_hash"], password):
            return None, "Invalid email or password. Please check your credentials."
        if not row["is_active"]:
            return None, "This student account has been disabled by the administrator."
        return {
            "id": row["id"],
            "full_name": row["full_name"],
            "email": row["email"],
            "student_class": row["student_class"],
            "school_name": row["school_name"],
            "avatar_color": row["avatar_color"],
            "is_admin": bool(row["is_admin"]) and row["email"].lower() == Config.ADMIN_EMAIL,
            "created_at": row["created_at"],
        }, None
    finally:
        conn.close()


def verify_admin_login(email: str, password: str) -> tuple[dict | None, str | None]:
    """Dedicated admin login verifying ADMIN_EMAIL and ADMIN_PASSWORD."""
    clean_email = email.strip().lower()
    if not clean_email or not password:
        return None, "Please enter both admin email and password."
    if not (
        hmac.compare_digest(clean_email, Config.ADMIN_EMAIL)
        and hmac.compare_digest(password, Config.ADMIN_PASSWORD)
    ):
        return None, "Invalid admin email or password."

    now = utc_now()
    admin_id = f"admin-{uuid.uuid5(uuid.NAMESPACE_DNS, clean_email)}"
    if not Config.supabase_enabled():
        init_local_db()
        conn = _get_conn()
        try:
            existing = conn.execute("SELECT * FROM students WHERE lower(email) = ?", (clean_email,)).fetchone()
            if existing:
                admin_id = existing["id"]
                conn.execute(
                    "UPDATE students SET is_admin = 1, is_active = 1 WHERE id = ?",
                    (admin_id,),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO students (id, full_name, email, password_hash, student_class, school_name, is_admin, is_active, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, 1, 1, ?)
                    """,
                    (admin_id, "Admin (Rekha)", clean_email, generate_password_hash(password), "Administrator", "Grammar Quest Admin", now),
                )
            conn.commit()
        finally:
            conn.close()

    return {
        "id": admin_id,
        "full_name": "Admin (Rekha)",
        "email": clean_email,
        "student_class": "Administrator",
        "school_name": "Grammar Quest Admin",
        "avatar_color": "#f97316",
        "is_admin": True,
        "auth_mode": "admin-portal",
        "created_at": now,
    }, None


def send_password_reset(email: str) -> tuple[bool, str]:
    email = email.strip().lower()
    if Config.supabase_enabled():
        status, data = _sb_request("POST", "/auth/v1/recover", {"email": email})
        if status >= 400:
            return False, data.get("msg") or "Could not send password reset email."
        return True, "Password reset link sent to your email address."
    return True, "Password reset requires Supabase Auth to be connected in .env (local demo mode cannot send reset emails)."


# ============================================================================
# Progress, Spin History, Scoring & Leaderboards
# ============================================================================

def get_student_progress_map(student_id: str, token: str | None = None) -> dict[int, dict]:
    if Config.supabase_enabled():
        _, rows = _sb_request(
            "GET",
            f"/rest/v1/topic_progress?student_id=eq.{urllib.parse.quote(student_id)}&select=*",
            bearer_token=token,
        )
        return {int(r["topic_id"]): r for r in (rows or [])} if isinstance(rows, list) else {}

    conn = _get_conn()
    try:
        rows = conn.execute("SELECT * FROM topic_progress WHERE student_id = ?", (student_id,)).fetchall()
        return {int(r["topic_id"]): dict(r) for r in rows}
    finally:
        conn.close()


def mark_learn_completed(student_id: str, topic_id: int, token: str | None = None) -> None:
    now = utc_now()
    if Config.supabase_enabled():
        _sb_request(
            "POST",
            "/rest/v1/topic_progress?on_conflict=student_id,topic_id",
            {
                "student_id": student_id,
                "topic_id": topic_id,
                "learn_completed": True,
                "learn_completed_at": now,
                "updated_at": now,
            },
            bearer_token=token,
            extra_headers={"Prefer": "resolution=merge-duplicates"},
        )
        return

    conn = _get_conn()
    try:
        conn.execute(
            """
            INSERT INTO topic_progress (student_id, topic_id, learn_completed, learn_completed_at, updated_at)
            VALUES (?, ?, 1, ?, ?)
            ON CONFLICT(student_id, topic_id) DO UPDATE SET
              learn_completed = 1,
              learn_completed_at = COALESCE(topic_progress.learn_completed_at, excluded.learn_completed_at),
              updated_at = excluded.updated_at
            """,
            (student_id, topic_id, now, now),
        )
        conn.commit()
    finally:
        conn.close()


def mark_practice_completed(student_id: str, topic_id: int, best_correct: int, token: str | None = None) -> None:
    now = utc_now()
    if Config.supabase_enabled():
        existing = get_student_progress_map(student_id, token).get(topic_id, {})
        _sb_request(
            "POST",
            "/rest/v1/topic_progress?on_conflict=student_id,topic_id",
            {
                "student_id": student_id,
                "topic_id": topic_id,
                "learn_completed": True,
                "practice_completed": True,
                "practice_best_correct": max(best_correct, int(existing.get("practice_best_correct") or 0)),
                "practice_attempts": int(existing.get("practice_attempts") or 0) + 1,
                "practice_completed_at": now,
                "updated_at": now,
            },
            bearer_token=token,
            extra_headers={"Prefer": "resolution=merge-duplicates"},
        )
        return

    conn = _get_conn()
    try:
        conn.execute(
            """
            INSERT INTO topic_progress (student_id, topic_id, learn_completed, practice_completed, practice_best_correct, practice_attempts, practice_completed_at, updated_at)
            VALUES (?, ?, 1, 1, ?, 1, ?, ?)
            ON CONFLICT(student_id, topic_id) DO UPDATE SET
              learn_completed = 1,
              practice_completed = 1,
              practice_best_correct = MAX(topic_progress.practice_best_correct, excluded.practice_best_correct),
              practice_attempts = topic_progress.practice_attempts + 1,
              practice_completed_at = excluded.practice_completed_at,
              updated_at = excluded.updated_at
            """,
            (student_id, topic_id, best_correct, now, now),
        )
        conn.commit()
    finally:
        conn.close()


def record_spin(student_id: str, topic_id: int, angle: float, token: str | None = None) -> dict:
    now = utc_now()
    if Config.supabase_enabled():
        _sb_request(
            "POST",
            "/rest/v1/spin_history",
            {"student_id": student_id, "topic_id": topic_id, "wheel_angle": angle, "spun_at": now},
            bearer_token=token,
        )
        return {"topic_id": topic_id, "wheel_angle": angle, "spun_at": now}

    conn = _get_conn()
    try:
        sid = str(uuid.uuid4())
        conn.execute(
            "INSERT INTO spin_history (id, student_id, topic_id, wheel_angle, spun_at) VALUES (?, ?, ?, ?, ?)",
            (sid, student_id, topic_id, angle, now),
        )
        conn.commit()
        return {"id": sid, "topic_id": topic_id, "wheel_angle": angle, "spun_at": now}
    finally:
        conn.close()


def get_spin_history(student_id: str, limit: int = 6, token: str | None = None) -> list[dict]:
    if Config.supabase_enabled():
        _, rows = _sb_request(
            "GET",
            f"/rest/v1/spin_history?student_id=eq.{urllib.parse.quote(student_id)}&order=spun_at.desc&limit={limit}",
            bearer_token=token,
        )
        return rows if isinstance(rows, list) else []

    conn = _get_conn()
    try:
        rows = conn.execute(
            "SELECT * FROM spin_history WHERE student_id = ? ORDER BY spun_at DESC LIMIT ?",
            (student_id, limit),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_quiz_questions_for_topic(topic_id: int, include_answers: bool = False) -> list[dict]:
    raw = load_content()
    topic = next((t for t in raw["topics"] if int(t["id"]) == int(topic_id)), None)
    if not topic:
        return []
    base = []
    for q in raw["content"][topic["slug"]]["quiz"]:
        item = {
            "id": f"t{topic_id}_q{q['order_index']}",
            "topic_id": topic_id,
            "order_index": q["order_index"],
            "prompt": q["prompt"],
            "options": q["options"],
            "difficulty": q.get("difficulty", "medium"),
            "time_limit_seconds": 60,
        }
        if include_answers:
            item["correct_option_index"] = q["correct_option_index"]
            item["explanation"] = q["explanation"]
        base.append(item)

    if not Config.supabase_enabled():
        conn = _get_conn()
        try:
            customs = conn.execute(
                "SELECT * FROM custom_quiz_questions WHERE topic_id = ? ORDER BY created_at ASC",
                (topic_id,),
            ).fetchall()
            for idx, r in enumerate(customs, start=len(base) + 1):
                item = {
                    "id": r["id"],
                    "topic_id": topic_id,
                    "order_index": idx,
                    "prompt": r["prompt"],
                    "options": json.loads(r["options_json"]),
                    "difficulty": r["difficulty"],
                    "time_limit_seconds": 60,
                }
                if include_answers:
                    item["correct_option_index"] = r["correct_option_index"]
                    item["explanation"] = r["explanation"]
                base.append(item)
        finally:
            conn.close()
    return base


def get_topic_leaderboard(topic_id: int, token: str | None = None) -> list[dict]:
    if Config.supabase_enabled():
        _, rows = _sb_request(
            "GET",
            f"/rest/v1/v_topic_leaderboard_ranked?topic_id=eq.{topic_id}&order=rank.asc",
            bearer_token=token,
        )
        return rows if isinstance(rows, list) else []

    conn = _get_conn()
    try:
        rows = conn.execute(
            """
            SELECT tl.*, s.full_name AS student_name, s.school_name, s.avatar_color
            FROM topic_leaderboard tl
            JOIN students s ON s.id = tl.student_id
            WHERE tl.topic_id = ? AND s.is_active = 1
            ORDER BY tl.best_score_points DESC, tl.best_time_seconds ASC, tl.achieved_at ASC
            """,
            (topic_id,),
        ).fetchall()
        result = []
        for idx, r in enumerate(rows, start=1):
            d = dict(r)
            d["rank"] = idx
            result.append(d)
        return result
    finally:
        conn.close()


def get_overall_leaderboard(token: str | None = None) -> list[dict]:
    if Config.supabase_enabled():
        _, rows = _sb_request(
            "GET",
            "/rest/v1/v_overall_leaderboard_ranked?order=rank.asc",
            bearer_token=token,
        )
        return rows if isinstance(rows, list) else []

    conn = _get_conn()
    try:
        rows = conn.execute(
            """
            SELECT
                s.id AS student_id,
                s.full_name AS student_name,
                s.school_name,
                s.student_class,
                s.avatar_color,
                SUM(tl.best_score_points) AS total_points,
                COUNT(tl.topic_id) AS topics_completed,
                ROUND(AVG(tl.best_accuracy_percent), 2) AS average_accuracy,
                SUM(tl.best_time_seconds) AS total_best_time_seconds,
                MAX(tl.achieved_at) AS last_achieved_at
            FROM topic_leaderboard tl
            JOIN students s ON s.id = tl.student_id
            WHERE s.is_active = 1
            GROUP BY s.id
            ORDER BY total_points DESC, topics_completed DESC, total_best_time_seconds ASC
            """
        ).fetchall()
        result = []
        for idx, r in enumerate(rows, start=1):
            d = dict(r)
            d["rank"] = idx
            result.append(d)
        return result
    finally:
        conn.close()


def submit_quiz_attempt(
    student: dict,
    topic: dict,
    answers: list[dict],
    time_taken_seconds: int,
) -> dict:
    """Grades quiz strictly server-side, updates leaderboard without score inflation."""
    student_id = student["id"]
    topic_id = int(topic["id"])
    questions = get_quiz_questions_for_topic(topic_id, include_answers=True)
    answer_map = {str(a.get("question_id")): a.get("selected_option_index") for a in (answers or [])}

    correct = 0
    wrong = 0
    review = []
    for q in questions:
        raw_sel = answer_map.get(str(q["id"]))
        selected = int(raw_sel) if raw_sel is not None and str(raw_sel).isdigit() else None
        is_right = selected is not None and selected == int(q["correct_option_index"])
        if is_right:
            correct += 1
        else:
            wrong += 1
        review.append(
            {
                "question_id": q["id"],
                "prompt": q["prompt"],
                "options": q["options"],
                "selected_option_index": selected,
                "correct_option_index": q["correct_option_index"],
                "is_correct": is_right,
                "explanation": q["explanation"],
            }
        )

    total = len(questions)
    score_points = correct * 10
    accuracy = round((correct / total) * 100, 2) if total else 0.0
    time_clamped = max(5, min(int(time_taken_seconds or 60), 3600))
    now = utc_now()

    prev_topic_lb = get_topic_leaderboard(topic_id, student.get("access_token"))
    prev_topic_rank = next((r["rank"] for r in prev_topic_lb if r["student_id"] == student_id), None)
    prev_overall_lb = get_overall_leaderboard(student.get("access_token"))
    prev_overall_rank = next((r["rank"] for r in prev_overall_lb if r["student_id"] == student_id), None)

    attempt_id = str(uuid.uuid4())
    is_best = False
    best_score_kept = score_points

    if Config.supabase_enabled() and Config.SUPABASE_SERVICE_ROLE_KEY:
        status, rpc_res = _sb_request(
            "POST",
            "/rest/v1/rpc/record_verified_quiz_attempt",
            {
                "p_student_id": student_id,
                "p_topic_id": topic_id,
                "p_answers": [
                    {
                        "question_id": a.get("question_id"),
                        "selected_option_index": a.get("selected_option_index"),
                        "time_spent_seconds": a.get("time_spent_seconds", 0),
                    }
                    for a in answers
                ],
                "p_time_taken_seconds": time_clamped,
            },
            use_service_key=True,
        )
        if status < 400 and isinstance(rpc_res, dict):
            return rpc_res

    # Local SQLite persistence (also safely handles local mode)
    conn = _get_conn()
    try:
        existing = conn.execute(
            "SELECT * FROM topic_leaderboard WHERE topic_id = ? AND student_id = ?",
            (topic_id, student_id),
        ).fetchone()

        if not existing:
            is_best = True
        elif score_points > existing["best_score_points"]:
            is_best = True
        elif score_points == existing["best_score_points"] and time_clamped < existing["best_time_seconds"]:
            is_best = True
        else:
            is_best = False
            best_score_kept = existing["best_score_points"]

        conn.execute(
            """
            INSERT INTO quiz_attempts
              (id, student_id, topic_id, total_questions, correct_answers, wrong_answers,
               accuracy_percent, score_points, time_taken_seconds, is_best_score, completed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (attempt_id, student_id, topic_id, total, correct, wrong, accuracy, score_points, time_clamped, 1 if is_best else 0, now),
        )

        if not existing:
            conn.execute(
                """
                INSERT INTO topic_leaderboard
                  (topic_id, student_id, best_score_points, best_correct_answers, total_questions,
                   best_accuracy_percent, best_time_seconds, attempts_count, achieved_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
                """,
                (topic_id, student_id, score_points, correct, total, accuracy, time_clamped, now),
            )
        elif is_best:
            conn.execute(
                """
                UPDATE topic_leaderboard
                SET best_score_points = ?, best_correct_answers = ?, total_questions = ?,
                    best_accuracy_percent = ?, best_time_seconds = ?, attempts_count = attempts_count + 1, achieved_at = ?
                WHERE topic_id = ? AND student_id = ?
                """,
                (score_points, correct, total, accuracy, time_clamped, now, topic_id, student_id),
            )
        else:
            conn.execute(
                "UPDATE topic_leaderboard SET attempts_count = attempts_count + 1 WHERE topic_id = ? AND student_id = ?",
                (topic_id, student_id),
            )
        conn.commit()
    finally:
        conn.close()

    new_topic_lb = get_topic_leaderboard(topic_id)
    new_topic_rank = next((r["rank"] for r in new_topic_lb if r["student_id"] == student_id), None)
    new_overall_lb = get_overall_leaderboard()
    new_overall_row = next((r for r in new_overall_lb if r["student_id"] == student_id), {})

    return {
        "attempt_id": attempt_id,
        "student_id": student_id,
        "student_name": student["full_name"],
        "student_email": student["email"],
        "topic_id": topic_id,
        "topic_name": topic["name"],
        "topic_slug": topic["slug"],
        "total_questions": total,
        "correct_answers": correct,
        "wrong_answers": wrong,
        "accuracy_percent": accuracy,
        "score_points": score_points,
        "best_score_points": best_score_kept if not is_best else score_points,
        "is_new_best": is_best,
        "time_taken_seconds": time_clamped,
        "previous_topic_rank": prev_topic_rank,
        "new_topic_rank": new_topic_rank,
        "previous_overall_rank": prev_overall_rank,
        "new_overall_rank": new_overall_row.get("rank"),
        "overall_points": new_overall_row.get("total_points", 0),
        "review": review,
        "completed_at": now,
    }


def get_student_attempts(student_id: str, token: str | None = None) -> list[dict]:
    if Config.supabase_enabled():
        _, rows = _sb_request(
            "GET",
            f"/rest/v1/quiz_attempts?student_id=eq.{urllib.parse.quote(student_id)}&order=completed_at.desc&limit=50",
            bearer_token=token,
        )
        return rows if isinstance(rows, list) else []

    conn = _get_conn()
    try:
        rows = conn.execute(
            "SELECT * FROM quiz_attempts WHERE student_id = ? ORDER BY completed_at DESC LIMIT 50",
            (student_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def update_student_profile(student_id: str, full_name: str, student_class: str, school_name: str, avatar_color: str, token: str | None = None) -> dict:
    if Config.supabase_enabled():
        _sb_request(
            "PATCH",
            f"/rest/v1/students?id=eq.{urllib.parse.quote(student_id)}",
            {
                "full_name": full_name.strip(),
                "student_class": student_class.strip() or "10th Standard",
                "school_name": school_name.strip(),
                "avatar_color": avatar_color or "#8b5cf6",
            },
            bearer_token=token,
        )
    else:
        conn = _get_conn()
        try:
            conn.execute(
                "UPDATE students SET full_name = ?, student_class = ?, school_name = ?, avatar_color = ? WHERE id = ?",
                (full_name.strip(), student_class.strip() or "10th Standard", school_name.strip(), avatar_color or "#8b5cf6", student_id),
            )
            conn.commit()
        finally:
            conn.close()
    return {
        "full_name": full_name.strip(),
        "student_class": student_class.strip() or "10th Standard",
        "school_name": school_name.strip(),
        "avatar_color": avatar_color or "#8b5cf6",
    }


def log_email_event(event: dict) -> None:
    if Config.supabase_enabled() and Config.SUPABASE_SERVICE_ROLE_KEY:
        _sb_request("POST", "/rest/v1/email_notification_logs", event, use_service_key=True)
        return
    conn = _get_conn()
    try:
        conn.execute(
            """
            INSERT OR IGNORE INTO email_notification_logs
              (id, event_type, dedupe_key, recipient_email, student_name, student_email,
               topic_name, previous_rank, new_rank, points_earned, status, error_message, sent_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                str(uuid.uuid4()),
                event["event_type"],
                event["dedupe_key"],
                event["recipient_email"],
                event["student_name"],
                event["student_email"],
                event["topic_name"],
                event.get("previous_rank"),
                event["new_rank"],
                event["points_earned"],
                event["status"],
                event.get("error_message"),
                utc_now(),
            ),
        )
        conn.commit()
    finally:
        conn.close()


# ============================================================================
# Admin Data Helpers (Strictly verified server-side!)
# ============================================================================

def get_admin_overview(token: str | None = None, search_query: str = "", search_by: str = "name") -> dict[str, Any]:
    raw = load_content()
    q = (search_query or "").strip().lower()
    mode = (search_by or "name").strip().lower()
    if mode not in ("name", "school"):
        mode = "name"

    def _matches_search(row: dict) -> bool:
        if not q:
            return True
        if mode == "school":
            return q in str(row.get("school_name") or "").lower()
        return q in str(row.get("full_name") or "").lower()

    if Config.supabase_enabled() and Config.SUPABASE_SERVICE_ROLE_KEY:
        _, students_raw = _sb_request("GET", "/rest/v1/students?select=*&order=created_at.desc", use_service_key=True)
        _, attempts = _sb_request("GET", "/rest/v1/quiz_attempts?select=*&order=completed_at.desc&limit=200", use_service_key=True)
        overall_lb = get_overall_leaderboard(token)
        lb_by_sid = {r["student_id"]: r for r in overall_lb}

        # Exclude admin account(s) from student directory
        students_only = [
            s for s in (students_raw if isinstance(students_raw, list) else [])
            if not s.get("is_admin") and str(s.get("email") or "").lower() != Config.ADMIN_EMAIL
        ]
        student_id_set = {s["id"] for s in students_only}

        enriched_all = []
        for s in students_only:
            lb = lb_by_sid.get(s["id"], {})
            s_attempts = [a for a in (attempts or []) if a.get("student_id") == s["id"]]
            enriched_all.append({
                **s,
                "topics_completed": int(lb.get("topics_completed") or 0),
                "total_points": int(lb.get("total_points") or 0),
                "overall_rank": lb.get("rank"),
                "avg_accuracy": round(float(lb.get("average_accuracy") or 0), 1),
                "total_attempts": len(s_attempts),
                "spins_count": 0,
                "learn_count": 0,
                "practice_count": 0,
                "last_activity": s_attempts[0].get("completed_at") if s_attempts else s.get("created_at"),
            })

        filtered = [r for r in enriched_all if _matches_search(r)]
        topic_stats = []
        for t in raw["topics"]:
            tlb = [r for r in get_topic_leaderboard(int(t["id"]), token) if r.get("student_id") in student_id_set]
            topic_stats.append({
                "id": t["id"],
                "wheelOrder": t["wheelOrder"],
                "name": t["name"],
                "slug": t["slug"],
                "color": t["color"],
                "students_completed": len(tlb),
                "learn_completed": 0,
                "practice_completed": 0,
                "avg_score": round(sum(float(r.get("best_score_points") or 0) for r in tlb) / len(tlb), 1) if tlb else 0,
            })

        schools = {str(s.get("school_name") or "").strip().lower() for s in enriched_all if (s.get("school_name") or "").strip()}
        return {
            "students": filtered,
            "all_students_count": len(enriched_all),
            "attempts": attempts if isinstance(attempts, list) else [],
            "overall_leaderboard": [r for r in overall_lb if r.get("student_id") in student_id_set],
            "topic_stats": topic_stats,
            "topics": raw["topics"],
            "custom_questions": [],
            "stats": {
                "total_students": len(enriched_all),
                "active_students": sum(1 for s in enriched_all if s.get("is_active")),
                "total_schools": len(schools),
                "total_attempts": sum(s["total_attempts"] for s in enriched_all),
                "avg_points": round(sum(r["total_points"] for r in enriched_all) / len(enriched_all), 1) if enriched_all else 0,
            },
        }

    conn = _get_conn()
    try:
        all_students = [
            dict(r)
            for r in conn.execute(
                "SELECT id, full_name, email, student_class, school_name, avatar_color, is_active, is_admin, created_at FROM students WHERE is_admin = 0 AND lower(email) != ? ORDER BY created_at DESC",
                (Config.ADMIN_EMAIL,),
            ).fetchall()
        ]
        student_id_set = {s["id"] for s in all_students}
        attempts = [
            dict(r)
            for r in conn.execute(
                "SELECT qa.*, s.full_name AS student_name, s.email AS student_email, s.school_name FROM quiz_attempts qa JOIN students s ON s.id = qa.student_id WHERE s.is_admin = 0 AND lower(s.email) != ? ORDER BY qa.completed_at DESC LIMIT 200",
                (Config.ADMIN_EMAIL,),
            ).fetchall()
        ]
        custom_qs = [dict(r) for r in conn.execute("SELECT * FROM custom_quiz_questions ORDER BY created_at DESC").fetchall()]
        for cq in custom_qs:
            cq["options"] = json.loads(cq["options_json"])

        overall_lb = [r for r in get_overall_leaderboard() if r.get("student_id") in student_id_set]
        for idx, r in enumerate(overall_lb, start=1):
            r["rank"] = idx
        lb_by_sid = {r["student_id"]: r for r in overall_lb}

        prog_counts = {
            r["student_id"]: dict(r)
            for r in conn.execute(
                "SELECT student_id, SUM(learn_completed) AS learn_count, SUM(practice_completed) AS practice_count, MAX(updated_at) AS last_prog FROM topic_progress GROUP BY student_id"
            ).fetchall()
        }
        attempt_counts = {
            r["student_id"]: dict(r)
            for r in conn.execute(
                "SELECT student_id, COUNT(*) AS total_attempts, MAX(completed_at) AS last_quiz FROM quiz_attempts GROUP BY student_id"
            ).fetchall()
        }
        spin_counts = {
            r["student_id"]: r["spins_count"]
            for r in conn.execute(
                "SELECT student_id, COUNT(*) AS spins_count FROM spin_history GROUP BY student_id"
            ).fetchall()
        }

        enriched_all = []
        for s in all_students:
            sid = s["id"]
            lb = lb_by_sid.get(sid, {})
            pc = prog_counts.get(sid, {})
            ac = attempt_counts.get(sid, {})
            last_act = max(
                [x for x in (ac.get("last_quiz"), pc.get("last_prog"), s.get("created_at")) if x],
                default=s.get("created_at"),
            )
            enriched_all.append(
                {
                    **s,
                    "topics_completed": int(lb.get("topics_completed") or 0),
                    "total_points": int(lb.get("total_points") or 0),
                    "overall_rank": lb.get("rank"),
                    "avg_accuracy": round(float(lb.get("average_accuracy") or 0), 1),
                    "total_attempts": int(ac.get("total_attempts") or 0),
                    "spins_count": int(spin_counts.get(sid) or 0),
                    "learn_count": int(pc.get("learn_count") or 0),
                    "practice_count": int(pc.get("practice_count") or 0),
                    "last_activity": last_act,
                }
            )

        filtered = [r for r in enriched_all if _matches_search(r)]

        # Topic-wise student completion counts (excluding admin)
        topic_lb_agg = {
            int(r["topic_id"]): dict(r)
            for r in conn.execute(
                """
                SELECT tl.topic_id, COUNT(*) AS completed_cnt, ROUND(AVG(tl.best_score_points), 1) AS avg_score
                FROM topic_leaderboard tl
                JOIN students s ON s.id = tl.student_id
                WHERE s.is_admin = 0 AND lower(s.email) != ?
                GROUP BY tl.topic_id
                """,
                (Config.ADMIN_EMAIL,),
            ).fetchall()
        }
        topic_prog_agg = {
            int(r["topic_id"]): dict(r)
            for r in conn.execute(
                """
                SELECT tp.topic_id, SUM(tp.learn_completed) AS learn_cnt, SUM(tp.practice_completed) AS prac_cnt
                FROM topic_progress tp
                JOIN students s ON s.id = tp.student_id
                WHERE s.is_admin = 0 AND lower(s.email) != ?
                GROUP BY tp.topic_id
                """,
                (Config.ADMIN_EMAIL,),
            ).fetchall()
        }
        topic_stats = []
        for t in raw["topics"]:
            tid = int(t["id"])
            la = topic_lb_agg.get(tid, {})
            pa = topic_prog_agg.get(tid, {})
            topic_stats.append({
                "id": tid,
                "wheelOrder": t["wheelOrder"],
                "name": t["name"],
                "slug": t["slug"],
                "color": t["color"],
                "students_completed": int(la.get("completed_cnt") or 0),
                "learn_completed": int(pa.get("learn_cnt") or 0),
                "practice_completed": int(pa.get("prac_cnt") or 0),
                "avg_score": float(la.get("avg_score") or 0),
            })

        schools = {str(r.get("school_name") or "").strip().lower() for r in enriched_all if (r.get("school_name") or "").strip()}
        return {
            "students": filtered,
            "all_students_count": len(enriched_all),
            "attempts": attempts,
            "overall_leaderboard": overall_lb,
            "topic_stats": topic_stats,
            "topics": raw["topics"],
            "custom_questions": custom_qs,
            "stats": {
                "total_students": len(enriched_all),
                "active_students": sum(1 for s in enriched_all if s.get("is_active")),
                "total_schools": len(schools),
                "total_attempts": len(attempts),
                "avg_points": round(sum(r["total_points"] for r in enriched_all) / len(enriched_all), 1)
                if enriched_all
                else 0,
            },
        }
    finally:
        conn.close()


def get_admin_student_detail(student_id: str) -> dict[str, Any] | None:
    raw = load_content()
    if Config.supabase_enabled() and Config.SUPABASE_SERVICE_ROLE_KEY:
        _, rows = _sb_request("GET", f"/rest/v1/students?id=eq.{urllib.parse.quote(student_id)}&select=*", use_service_key=True)
        if not rows:
            return None
        stu = rows[0]
        prog_map = get_student_progress_map(student_id)
        attempts = get_student_attempts(student_id)
        spins = get_spin_history(student_id, limit=50)
        overall_lb = get_overall_leaderboard()
        my_overall = next((r for r in overall_lb if r["student_id"] == student_id), None)
        return {
            "student": stu,
            "prog_map": prog_map,
            "topic_bests": {},
            "attempts": attempts,
            "spins": spins,
            "overall": my_overall,
            "topics": raw["topics"],
        }

    conn = _get_conn()
    try:
        row = conn.execute(
            "SELECT id, full_name, email, student_class, school_name, avatar_color, is_active, is_admin, created_at FROM students WHERE id = ?",
            (student_id,),
        ).fetchone()
        if not row:
            return None
        stu = dict(row)
        prog_map = {
            int(r["topic_id"]): dict(r)
            for r in conn.execute("SELECT * FROM topic_progress WHERE student_id = ?", (student_id,)).fetchall()
        }
        attempts = [
            dict(r)
            for r in conn.execute(
                "SELECT * FROM quiz_attempts WHERE student_id = ? ORDER BY completed_at DESC", (student_id,)
            ).fetchall()
        ]
        spins = [
            dict(r)
            for r in conn.execute(
                "SELECT * FROM spin_history WHERE student_id = ? ORDER BY spun_at DESC LIMIT 50", (student_id,)
            ).fetchall()
        ]
        topic_bests = {}
        for t in raw["topics"]:
            tlb = get_topic_leaderboard(int(t["id"]))
            match = next((r for r in tlb if r["student_id"] == student_id), None)
            if match:
                topic_bests[int(t["id"])] = match
        overall_lb = get_overall_leaderboard()
        my_overall = next((r for r in overall_lb if r["student_id"] == student_id), None)
        return {
            "student": stu,
            "prog_map": prog_map,
            "topic_bests": topic_bests,
            "attempts": attempts,
            "spins": spins,
            "overall": my_overall,
            "topics": raw["topics"],
        }
    finally:
        conn.close()


def update_student_admin(student_id: str, full_name: str, student_class: str, school_name: str) -> None:
    payload = {
        "full_name": full_name.strip(),
        "student_class": student_class.strip() or "10th Standard",
        "school_name": school_name.strip(),
    }
    if Config.supabase_enabled() and Config.SUPABASE_SERVICE_ROLE_KEY:
        _sb_request("PATCH", f"/rest/v1/students?id=eq.{urllib.parse.quote(student_id)}", payload, use_service_key=True)
        return
    conn = _get_conn()
    try:
        conn.execute(
            "UPDATE students SET full_name = ?, student_class = ?, school_name = ? WHERE id = ?",
            (payload["full_name"], payload["student_class"], payload["school_name"], student_id),
        )
        conn.commit()
    finally:
        conn.close()


def reset_student_progress(student_id: str) -> None:
    if Config.supabase_enabled() and Config.SUPABASE_SERVICE_ROLE_KEY:
        for table in ("topic_progress", "topic_leaderboard", "quiz_attempts", "spin_history"):
            _sb_request("DELETE", f"/rest/v1/{table}?student_id=eq.{urllib.parse.quote(student_id)}", use_service_key=True)
        return
    conn = _get_conn()
    try:
        for table in ("topic_progress", "topic_leaderboard", "quiz_attempts", "spin_history"):
            conn.execute(f"DELETE FROM {table} WHERE student_id = ?", (student_id,))
        conn.commit()
    finally:
        conn.close()


def delete_student(student_id: str) -> bool:
    if Config.supabase_enabled() and Config.SUPABASE_SERVICE_ROLE_KEY:
        _, rows = _sb_request("GET", f"/rest/v1/students?id=eq.{urllib.parse.quote(student_id)}&select=email", use_service_key=True)
        if rows and rows[0].get("email", "").lower() == Config.ADMIN_EMAIL:
            return False
        _sb_request("DELETE", f"/rest/v1/students?id=eq.{urllib.parse.quote(student_id)}", use_service_key=True)
        return True
    conn = _get_conn()
    try:
        row = conn.execute("SELECT email FROM students WHERE id = ?", (student_id,)).fetchone()
        if not row or row["email"].lower() == Config.ADMIN_EMAIL:
            return False
        conn.execute("DELETE FROM students WHERE id = ?", (student_id,))
        conn.commit()
        return True
    finally:
        conn.close()


def toggle_student_active(student_id: str, active: bool) -> None:
    if Config.supabase_enabled() and Config.SUPABASE_SERVICE_ROLE_KEY:
        _sb_request("PATCH", f"/rest/v1/students?id=eq.{urllib.parse.quote(student_id)}", {"is_active": active}, use_service_key=True)
        return
    conn = _get_conn()
    try:
        conn.execute("UPDATE students SET is_active = ? WHERE id = ?", (1 if active else 0, student_id))
        conn.commit()
    finally:
        conn.close()


def add_custom_quiz_question(topic_id: int, prompt: str, options: list[str], correct_idx: int, explanation: str, difficulty: str) -> None:
    conn = _get_conn()
    try:
        conn.execute(
            """
            INSERT INTO custom_quiz_questions (id, topic_id, prompt, options_json, correct_option_index, explanation, difficulty, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (str(uuid.uuid4()), topic_id, prompt.strip(), json.dumps(options), correct_idx, explanation.strip(), difficulty, utc_now()),
        )
        conn.commit()
    finally:
        conn.close()


def delete_custom_quiz_question(qid: str) -> None:
    conn = _get_conn()
    try:
        conn.execute("DELETE FROM custom_quiz_questions WHERE id = ?", (qid,))
        conn.commit()
    finally:
        conn.close()
