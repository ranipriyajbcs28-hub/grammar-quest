"""
GRAMMAR QUEST – Spin, Learn & Win!
Complete Python (Flask) + Supabase Educational Gaming Platform
with Built-In Trained ML Grammar Guide Model & Emoji Guide Mascot!
"""

from __future__ import annotations

import csv
import io
import json
import pickle
import re
from functools import wraps
from typing import Any

from flask import (
    Flask,
    Response,
    flash,
    jsonify,
    redirect,
    render_template,
    request,
    session,
    url_for,
)

from config import Config
import db
import emailer

app = Flask(__name__)
app.config["SECRET_KEY"] = Config.SECRET_KEY

# Load grammar content & trained local scikit-learn model once at startup
CONTENT_RAW = db.load_content()
TOPICS: list[dict[str, Any]] = CONTENT_RAW["topics"]
TOPIC_CONTENT: dict[str, dict[str, Any]] = CONTENT_RAW["content"]
TOPICS_BY_SLUG = {t["slug"]: t for t in TOPICS}
TOPICS_BY_ID = {int(t["id"]): t for t in TOPICS}

MODEL_BUNDLE = None
MODEL_METRICS = {}
if Config.MODEL_PATH.exists():
    with Config.MODEL_PATH.open("rb") as f:
        MODEL_BUNDLE = pickle.load(f)
if Config.METRICS_PATH.exists():
    MODEL_METRICS = json.loads(Config.METRICS_PATH.read_text(encoding="utf-8"))

if not Config.supabase_enabled():
    db.init_local_db()


# ============================================================================
# Template Context & Auth Helpers
# ============================================================================

@app.template_filter("duration")
def format_duration(seconds: Any) -> str:
    try:
        s = max(0, int(round(float(seconds or 0))))
    except (TypeError, ValueError):
        return "0s"
    m, sec = divmod(s, 60)
    return f"{sec}s" if m == 0 else f"{m}m {sec:02d}s"


@app.template_filter("initials")
def get_initials(name: Any) -> str:
    parts = str(name or "S").strip().split()
    if not parts:
        return "S"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[-1][0]).upper()


def current_student() -> dict | None:
    return session.get("student")


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not current_student():
            flash("Please log in with your email and password to enter the game! 🔐", "info")
            return redirect(url_for("login", next=request.path))
        return fn(*args, **kwargs)
    return wrapper


def _safe_next_url(candidate: str | None, fallback: str) -> str:
    if candidate and candidate.startswith("/") and not candidate.startswith("//") and "\\" not in candidate:
        return candidate
    return fallback


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        stu = current_student()
        if not stu:
            flash("Please sign in through the Admin Login portal to continue.", "info")
            return redirect(url_for("admin_login", next=request.path))
        if not (stu.get("is_admin") and stu.get("email", "").lower() == Config.ADMIN_EMAIL):
            flash("Admin Dashboard is restricted strictly to the authorized administrator account.", "error")
            return redirect(url_for("dashboard"))
        return fn(*args, **kwargs)
    return wrapper


@app.errorhandler(404)
def handle_not_found(_err):
    flash("That page was not found — redirected you safely.", "info")
    return redirect(url_for("dashboard" if current_student() else "landing"))


def recommend_next_topic(student_id: str, token: str | None) -> dict:
    """Smart personalized recommendation based on real progress & quiz accuracy."""
    prog_map = db.get_student_progress_map(student_id, token)
    for t in TOPICS:
        p = prog_map.get(int(t["id"]))
        if not p or not p.get("learn_completed"):
            return {"topic": t, "reason": "You haven't started this topic yet — great next spin!"}
    # Otherwise recommend weakest quiz topic
    weakest = None
    weakest_acc = 101.0
    for t in TOPICS:
        lb = db.get_topic_leaderboard(int(t["id"]), token)
        row = next((r for r in lb if r["student_id"] == student_id), None)
        if not row:
            return {"topic": t, "reason": "Finish the Final Quiz here to unlock your rank!"}
        acc = float(row.get("best_accuracy_percent") or 0)
        if acc < weakest_acc:
            weakest_acc = acc
            weakest = t
    if weakest:
        return {"topic": weakest, "reason": f"Revision boost! Current best accuracy: {weakest_acc:.0f}%"}
    return {"topic": TOPICS[0], "reason": "All 11 topics attempted — replay to claim Rank #1!"}


@app.context_processor
def inject_globals():
    stu = current_student()
    return {
        "student": stu,
        "supabase_connected": Config.supabase_enabled(),
        "admin_email": Config.ADMIN_EMAIL,
        "all_topics": TOPICS,
        "model_metrics": MODEL_METRICS,
        "model_loaded": MODEL_BUNDLE is not None,
    }


# ============================================================================
# Public & Authentication Routes
# ============================================================================

@app.route("/")
def landing():
    if current_student():
        return redirect(url_for("dashboard"))
    return render_template("landing.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        action = request.form.get("action", "login")
        email = request.form.get("email", "")
        if action == "forgot":
            ok, msg = db.send_password_reset(email)
            flash(msg, "success" if ok else "error")
            return render_template("login.html", forgot=True, last_email=email)

        password = request.form.get("password", "")
        student, err = db.login_student(email, password)
        if err:
            flash(err, "error")
            return render_template("login.html", last_email=email)

        session["student"] = student
        flash(f"Welcome to Grammar Quest, {student['full_name']}! 🎉 Spin the wheel to begin!", "success")
        next_url = _safe_next_url(request.args.get("next"), url_for("dashboard"))
        return redirect(next_url)

    return render_template("login.html")


@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        full_name = request.form.get("full_name", "")
        email = request.form.get("email", "")
        password = request.form.get("password", "")
        confirm = request.form.get("confirm_password", "")
        student_class = request.form.get("student_class", "10th Standard")
        school_name = request.form.get("school_name", "")

        if password != confirm:
            flash("Passwords do not match. Please try again.", "error")
            return render_template("register.html", form=request.form)

        student, err = db.register_student(full_name, email, password, student_class, school_name)
        if err:
            flash(err, "error")
            return render_template("register.html", form=request.form)

        if student.get("pending_email_confirm"):
            flash("Account created! Please confirm your email address, then log in.", "success")
            return redirect(url_for("login"))

        session["student"] = student
        flash(f"Welcome aboard, {student['full_name']}! 🚀 Your Grammar Quest starts now!", "success")
        return redirect(url_for("dashboard"))

    return render_template("register.html", form={})


@app.route("/logout")
def logout():
    was_admin = bool((current_student() or {}).get("auth_mode") == "admin-portal")
    session.pop("student", None)
    flash("Logged out safely. Come back soon! 👋", "info")
    return redirect(url_for("admin_login" if was_admin else "login"))


@app.route("/admin/login", methods=["GET", "POST"])
def admin_login():
    stu = current_student()
    if stu and stu.get("is_admin") and stu.get("email", "").lower() == Config.ADMIN_EMAIL:
        return redirect(url_for("admin_dashboard"))

    if request.method == "POST":
        email = request.form.get("email", "")
        password = request.form.get("password", "")
        admin_user, err = db.verify_admin_login(email, password)
        if err:
            flash(err, "error")
            return render_template("admin_login.html", last_email=email)
        session["student"] = admin_user
        flash("Welcome to the Grammar Quest Admin Control Center! 🛡️", "success")
        next_url = _safe_next_url(request.args.get("next"), url_for("admin_dashboard"))
        if not next_url.startswith("/admin"):
            next_url = url_for("admin_dashboard")
        return redirect(next_url)

    return render_template("admin_login.html")


@app.route("/admin/logout")
def admin_logout():
    session.pop("student", None)
    flash("Admin logged out safely.", "info")
    return redirect(url_for("admin_login"))


# ============================================================================
# Student Home Dashboard & Spinning Wheel
# ============================================================================

@app.route("/dashboard")
@login_required
def dashboard():
    stu = current_student()
    sid = stu["id"]
    token = stu.get("access_token")

    prog_map = db.get_student_progress_map(sid, token)
    overall_lb = db.get_overall_leaderboard(token)
    my_overall = next((r for r in overall_lb if r["student_id"] == sid), None)

    topic_bests = {}
    for t in TOPICS:
        tlb = db.get_topic_leaderboard(int(t["id"]), token)
        row = next((r for r in tlb if r["student_id"] == sid), None)
        if row:
            topic_bests[int(t["id"])] = row

    spins = db.get_spin_history(sid, limit=6, token=token)
    rec = recommend_next_topic(sid, token)

    topics_completed = len(topic_bests)
    total_points = int(my_overall["total_points"]) if my_overall else 0
    avg_accuracy = round(float(my_overall["average_accuracy"]), 1) if my_overall else 0.0
    current_rank = f"#{my_overall['rank']}" if my_overall else "Unranked"
    progress_pct = round((topics_completed / len(TOPICS)) * 100)

    completed_ids = list(topic_bests.keys())
    remaining_topics = [t for t in TOPICS if int(t["id"]) not in topic_bests]

    return render_template(
        "dashboard.html",
        prog_map=prog_map,
        topic_bests=topic_bests,
        completed_ids=completed_ids,
        remaining_topics=remaining_topics,
        spins=spins,
        topics_by_id=TOPICS_BY_ID,
        rec=rec,
        total_points=total_points,
        topics_completed=topics_completed,
        avg_accuracy=avg_accuracy,
        current_rank=current_rank,
        progress_pct=progress_pct,
        guide_mood="excited",
        guide_message=f"Hi {stu['full_name'].split()[0]}! Click the glowing SPIN button to pick your next uncompleted topic, or ask me for a grammar hint! 🎡",
    )


@app.route("/api/spin", methods=["POST"])
@login_required
def api_record_spin():
    stu = current_student()
    data = request.get_json(silent=True) or {}
    topic_id = int(data.get("topic_id", 0))
    angle = float(data.get("angle", 0.0))
    if topic_id not in TOPICS_BY_ID:
        return jsonify({"error": "Invalid topic"}), 400
    tlb = db.get_topic_leaderboard(topic_id, stu.get("access_token"))
    if any(r["student_id"] == stu["id"] for r in tlb):
        return jsonify({"error": "This topic is already completed and won't repeat on your wheel."}), 400
    row = db.record_spin(stu["id"], topic_id, angle, stu.get("access_token"))
    return jsonify({"ok": True, "spin": row, "topic": TOPICS_BY_ID[topic_id]})


@app.route("/topics")
@login_required
def topics():
    stu = current_student()
    prog_map = db.get_student_progress_map(stu["id"], stu.get("access_token"))
    topic_bests = {}
    for t in TOPICS:
        tlb = db.get_topic_leaderboard(int(t["id"]), stu.get("access_token"))
        row = next((r for r in tlb if r["student_id"] == stu["id"]), None)
        if row:
            topic_bests[int(t["id"])] = row
    return render_template(
        "topics.html",
        prog_map=prog_map,
        topic_bests=topic_bests,
        guide_mood="think",
        guide_message="Pick any of the 11 grammar arenas below! Finish 1. Learn → 2. Practice → 3. Final Quiz to earn leaderboard points! 📚",
    )


# ============================================================================
# Three Separate Learning Dashboards
# ============================================================================

@app.route("/topic/<slug>/learn")
@login_required
def topic_learn(slug: str):
    topic = TOPICS_BY_SLUG.get(slug)
    if not topic:
        flash("Grammar topic not found.", "error")
        return redirect(url_for("dashboard"))
    stu = current_student()
    prog = db.get_student_progress_map(stu["id"], stu.get("access_token")).get(int(topic["id"]), {})
    learning = TOPIC_CONTENT[slug]["learning"]
    return render_template(
        "learn.html",
        topic=topic,
        learning=learning,
        learn_completed=bool(prog.get("learn_completed")),
        guide_mood="study",
        guide_message=f"Step 1: Read the rules & examples for {topic['name']}. When you're ready, tap 'Mark as Completed' to unlock Practice! 📖",
    )


@app.route("/api/topic/<slug>/learn/complete", methods=["POST"])
@login_required
def api_learn_complete(slug: str):
    topic = TOPICS_BY_SLUG.get(slug)
    if not topic:
        return jsonify({"error": "Invalid topic"}), 404
    stu = current_student()
    db.mark_learn_completed(stu["id"], int(topic["id"]), stu.get("access_token"))
    return jsonify({"ok": True, "next_url": url_for("topic_practice", slug=slug)})


@app.route("/topic/<slug>/practice")
@login_required
def topic_practice(slug: str):
    topic = TOPICS_BY_SLUG.get(slug)
    if not topic:
        return redirect(url_for("dashboard"))
    stu = current_student()
    prog = db.get_student_progress_map(stu["id"], stu.get("access_token")).get(int(topic["id"]), {})
    if not prog.get("learn_completed"):
        flash("Complete Dashboard 1 (Learn) first to unlock Practice Session! 📖", "info")
        return redirect(url_for("topic_learn", slug=slug))

    questions = TOPIC_CONTENT[slug]["practice"]
    return render_template(
        "practice.html",
        topic=topic,
        questions=questions,
        guide_mood="cheer",
        guide_message=f"Step 2: Solve all 10 Practice questions for {topic['name']}! Don't worry about mistakes — I'll show explanations after each check! 🎯",
    )


@app.route("/api/topic/<slug>/practice/complete", methods=["POST"])
@login_required
def api_practice_complete(slug: str):
    topic = TOPICS_BY_SLUG.get(slug)
    if not topic:
        return jsonify({"error": "Invalid topic"}), 404
    stu = current_student()
    data = request.get_json(silent=True) or {}
    correct_count = max(0, min(10, int(data.get("correct_count", 0))))
    db.mark_practice_completed(stu["id"], int(topic["id"]), correct_count, stu.get("access_token"))
    return jsonify({"ok": True, "next_url": url_for("topic_quiz", slug=slug)})


@app.route("/topic/<slug>/quiz")
@login_required
def topic_quiz(slug: str):
    topic = TOPICS_BY_SLUG.get(slug)
    if not topic:
        return redirect(url_for("dashboard"))
    stu = current_student()
    prog = db.get_student_progress_map(stu["id"], stu.get("access_token")).get(int(topic["id"]), {})
    if not (prog.get("learn_completed") and prog.get("practice_completed")):
        flash("Finish Learn & Practice stages first to unlock the Final Round Quiz! 🔒", "info")
        return redirect(url_for("topic_learn" if not prog.get("learn_completed") else "topic_practice", slug=slug))

    # Do NOT send correct answers to browser!
    questions = db.get_quiz_questions_for_topic(int(topic["id"]), include_answers=False)
    return render_template(
        "quiz.html",
        topic=topic,
        questions=questions,
        guide_mood="fire",
        guide_message=f"Final Round! You have 1 minute (60s) per question for {topic['name']}. Ask me for a grammar rule or hint — I'll guide you without giving away the answer! 🦉",
    )


@app.route("/api/topic/<slug>/quiz/submit", methods=["POST"])
@login_required
def api_quiz_submit(slug: str):
    topic = TOPICS_BY_SLUG.get(slug)
    if not topic:
        return jsonify({"error": "Invalid topic"}), 404
    stu = current_student()
    data = request.get_json(silent=True) or {}
    answers = data.get("answers") or []
    time_taken = int(data.get("time_taken_seconds") or 60)

    result = db.submit_quiz_attempt(stu, topic, answers, time_taken)
    notifications = []
    try:
        notifications = emailer.dispatch_leaderboard_emails(result, stu.get("access_token"))
    except Exception as exc:
        print(f"[EMAIL] Unexpected error dispatching leaderboard email: {exc}", flush=True)
    return jsonify({"ok": True, "result": result, "notifications": notifications})


# ============================================================================
# Leaderboards, Progress & Profile
# ============================================================================

@app.route("/leaderboard/topic/<slug>")
@login_required
def topic_leaderboard(slug: str):
    topic = TOPICS_BY_SLUG.get(slug) or TOPICS[0]
    stu = current_student()
    rows = db.get_topic_leaderboard(int(topic["id"]), stu.get("access_token"))
    return render_template(
        "leaderboard.html",
        mode="topic",
        topic=topic,
        rows=rows,
        guide_mood="trophy",
        guide_message=f"Here's the live {topic['name']} podium! Replay to beat your score or finish faster to win tie-breakers! 🥇",
    )


@app.route("/leaderboard/overall")
@login_required
def overall_leaderboard():
    stu = current_student()
    rows = db.get_overall_leaderboard(stu.get("access_token"))
    return render_template(
        "leaderboard.html",
        mode="overall",
        topic=None,
        rows=rows,
        guide_mood="trophy",
        guide_message="Overall Champions Board! Sum of your best valid score across all 11 topics (max 1,650 pts)! 👑",
    )


@app.route("/progress")
@login_required
def progress():
    stu = current_student()
    prog_map = db.get_student_progress_map(stu["id"], stu.get("access_token"))
    attempts = db.get_student_attempts(stu["id"], stu.get("access_token"))
    bests = {}
    for t in TOPICS:
        row = next((r for r in db.get_topic_leaderboard(int(t["id"]), stu.get("access_token")) if r["student_id"] == stu["id"]), None)
        if row:
            bests[int(t["id"])] = row
    return render_template(
        "progress.html",
        prog_map=prog_map,
        bests=bests,
        attempts=attempts,
        topics_by_id=TOPICS_BY_ID,
        guide_mood="study",
        guide_message="Track your growth! Green ticks show finished stages, and accuracy bars help spot topics to revise! 📊",
    )


@app.route("/profile", methods=["GET", "POST"])
@login_required
def profile():
    stu = current_student()
    if request.method == "POST":
        full_name = request.form.get("full_name", stu["full_name"])
        student_class = request.form.get("student_class", "10th Standard")
        school_name = request.form.get("school_name", "")
        avatar_color = request.form.get("avatar_color", "#8b5cf6")
        if len(full_name.strip()) < 2:
            flash("Name must be at least 2 characters long.", "error")
        else:
            updated = db.update_student_profile(stu["id"], full_name, student_class, school_name, avatar_color, stu.get("access_token"))
            stu.update(updated)
            session["student"] = stu
            flash("Profile updated successfully! ✨", "success")
    return render_template(
        "profile.html",
        guide_mood="happy",
        guide_message="Customize your avatar color and school details here anytime! 😊",
    )


# ============================================================================
# Admin Dashboard (Strictly verified email + DB admin flag)
# ============================================================================

@app.route("/admin")
@admin_required
def admin_dashboard():
    stu = current_student()
    search_query = request.args.get("q", "").strip()
    overview = db.get_admin_overview(stu.get("access_token"), search_query=search_query)
    return render_template(
        "admin.html",
        overview=overview,
        search_query=search_query,
        topics_by_id=TOPICS_BY_ID,
        email_provider=Config.email_provider(),
        guide_mood="happy",
        guide_message="Welcome Admin! Search students by name, email, or school, inspect full records, export CSV reports, and manage questions here. 🛡️",
    )


@app.route("/admin/student/<student_id>")
@admin_required
def admin_student_detail(student_id: str):
    detail = db.get_admin_student_detail(student_id)
    if not detail:
        flash("Student record not found.", "error")
        return redirect(url_for("admin_dashboard"))
    return render_template(
        "admin_student.html",
        detail=detail,
        topics_by_id=TOPICS_BY_ID,
        guide_mood="study",
        guide_message="Reviewing full student progress, quiz attempts, and spin history.",
    )


@app.route("/admin/student/<student_id>/edit", methods=["POST"])
@admin_required
def admin_edit_student(student_id: str):
    full_name = request.form.get("full_name", "").strip()
    student_class = request.form.get("student_class", "10th Standard").strip()
    school_name = request.form.get("school_name", "").strip()
    if len(full_name) < 2:
        flash("Student name must be at least 2 characters.", "error")
    else:
        db.update_student_admin(student_id, full_name, student_class, school_name)
        flash("Student details updated successfully! ✨", "success")
    return redirect(_safe_next_url(request.form.get("return_to"), url_for("admin_student_detail", student_id=student_id)))


@app.route("/admin/student/<student_id>/reset", methods=["POST"])
@admin_required
def admin_reset_student(student_id: str):
    db.reset_student_progress(student_id)
    flash("Student progress, quiz attempts, spin history, and leaderboard scores have been reset.", "info")
    return redirect(_safe_next_url(request.form.get("return_to"), url_for("admin_student_detail", student_id=student_id)))


@app.route("/admin/student/<student_id>/delete", methods=["POST"])
@admin_required
def admin_delete_student(student_id: str):
    if db.delete_student(student_id):
        flash("Student account and associated records deleted.", "info")
    else:
        flash("Cannot delete the protected administrator account.", "error")
    return redirect(url_for("admin_dashboard"))


@app.route("/admin/export/students.csv")
@admin_required
def admin_export_students_csv():
    stu = current_student()
    overview = db.get_admin_overview(stu.get("access_token"), search_query=request.args.get("q", ""))
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Name", "Email", "Class", "School", "Status", "Rank", "Total Points", "Topics Completed", "Avg Accuracy (%)", "Quiz Attempts", "Spins", "Created At", "Last Activity"])
    for s in overview["students"]:
        writer.writerow([
            s.get("full_name", ""),
            s.get("email", ""),
            s.get("student_class", ""),
            s.get("school_name", ""),
            "Active" if s.get("is_active") else "Disabled",
            f"#{s['overall_rank']}" if s.get("overall_rank") else "Unranked",
            s.get("total_points", 0),
            s.get("topics_completed", 0),
            s.get("avg_accuracy", 0),
            s.get("total_attempts", 0),
            s.get("spins_count", 0),
            s.get("created_at", ""),
            s.get("last_activity", ""),
        ])
    return Response(
        buf.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=grammar_quest_students.csv"},
    )


@app.route("/admin/export/leaderboard.csv")
@admin_required
def admin_export_leaderboard_csv():
    stu = current_student()
    rows = db.get_overall_leaderboard(stu.get("access_token"))
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Rank", "Student Name", "School", "Class", "Total Points", "Topics Completed", "Avg Accuracy (%)", "Total Best Time (s)"])
    for r in rows:
        writer.writerow([
            r.get("rank", ""),
            r.get("student_name", ""),
            r.get("school_name", ""),
            r.get("student_class", ""),
            r.get("total_points", 0),
            r.get("topics_completed", 0),
            r.get("average_accuracy", 0),
            r.get("total_best_time_seconds", 0),
        ])
    return Response(
        buf.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=grammar_quest_leaderboard.csv"},
    )


@app.route("/admin/email/test", methods=["POST"])
@admin_required
def admin_test_email():
    res = emailer.send_test_email()
    if res["status"] == "sent":
        flash(f"Test email sent successfully to {res['recipient']} via {res['provider'].upper()}! ✅", "success")
    else:
        flash(f"Test email {res['status']} ({res['provider']}): {res['error']}", "error")
    return redirect(url_for("admin_dashboard"))


@app.route("/admin/student/<student_id>/toggle", methods=["POST"])
@admin_required
def admin_toggle_student(student_id: str):
    active = request.form.get("active") == "1"
    db.toggle_student_active(student_id, active)
    flash("Student status updated.", "success")
    return redirect(_safe_next_url(request.form.get("return_to"), url_for("admin_dashboard")))


@app.route("/admin/question/add", methods=["POST"])
@admin_required
def admin_add_question():
    if Config.supabase_enabled():
        flash("Manage Supabase questions directly from SQL/Supabase Table Editor.", "info")
        return redirect(url_for("admin_dashboard"))
    topic_id = int(request.form.get("topic_id", 1))
    prompt = request.form.get("prompt", "")
    options = [request.form.get(f"opt{i}", "").strip() for i in range(4)]
    correct_idx = int(request.form.get("correct_option_index", 0))
    explanation = request.form.get("explanation", "")
    difficulty = request.form.get("difficulty", "medium")
    if prompt and all(options):
        db.add_custom_quiz_question(topic_id, prompt, options, correct_idx, explanation, difficulty)
        flash("New quiz question added! ✅", "success")
    else:
        flash("Please complete the question and all 4 options.", "error")
    return redirect(url_for("admin_dashboard"))


@app.route("/admin/question/<qid>/delete", methods=["POST"])
@admin_required
def admin_delete_question(qid: str):
    db.delete_custom_quiz_question(qid)
    flash("Custom quiz question deleted.", "info")
    return redirect(url_for("admin_dashboard"))


# ============================================================================
# Trained Local ML Model API — Powers the Emoji Guide Mascot ("Grammy Owl")
# Strictly GUIDANCE ONLY: never reveals exact/appropriate quiz answers.
# ============================================================================

GUIDANCE_ONLY_STRATEGIES: dict[str, str] = {
    "synonym": "Read the full sentence for context clues (tone: positive/negative), then compare which choice matches both the part of speech and the closest shade of meaning.",
    "antonym": "First think of what the given word means in context, then look for a choice with the exact opposite meaning and the same part of speech.",
    "singular-plural": "Check the word ending (-us, -um, -is, -on, -a, -f/-fe) and whether it is a Latin/Greek loanword, compound noun, or uncountable noun that never takes -s.",
    "abbreviation": "Break the acronym/abbreviation letter by letter and think of the exact subject domain (science, banking, government, technology) to verify each word.",
    "prefix-suffix": "Identify the root word and decide what the blank needs: a negative prefix (un-, in-, im-, il-, ir-, dis-) or a suffix that changes the part of speech.",
    "tense": "Circle the time clue in the sentence (e.g., yesterday, since/for, already, tomorrow, by next year), check subject–verb agreement, and pick the matching tense form.",
    "compound-words": "Break the phrase into two parts and identify each part's grammatical role (Noun, Verb, Adjective, Adverb, Gerund, or Preposition) before combining them.",
    "phrasal-verbs": "Think about the idiomatic meaning of the verb + preposition pair as a single unit rather than translating the words literally, then test if it fits the sentence.",
    "simple-compound-complex": "Count the finite verbs and clauses: 1 main clause = Simple; 2+ main clauses joined by coordinating conjunctions (FANBOYS) = Compound; 1 main + 1 subordinate clause = Complex.",
    "reported-speech": "Check the reporting verb, change the sentence type punctuation/conjunction (that / if / whether / to-infinitive), update pronouns & time words, and backshift tense unless it's a universal truth.",
    "active-passive-voice": "Swap the subject and object roles, keep the original tense intact, insert the correct 'be' form, and use the past participle (V3) of the main verb.",
}

_DIRECT_ANSWER_RE = re.compile(
    r"\b(what(?:'s| is) the answer|tell me the answer|give(?: me)? the answer|correct (?:answer|option)|"
    r"which (?:one|option) is (?:right|correct)|exact answer|just tell me|answer for this|"
    r"solve this for me|pick (?:a|b|c|d)|option [abcd])\b",
    re.IGNORECASE,
)


def _looks_like_answer_request(query: str) -> bool:
    return bool(_DIRECT_ANSWER_RE.search(query))


@app.route("/api/guide/ask", methods=["POST"])
def api_guide_ask():
    data = request.get_json(silent=True) or {}
    query = str(data.get("query", "")).strip()
    if not query:
        return jsonify({"error": "Type a grammar question or topic so I can share a study hint!"}), 400
    if not MODEL_BUNDLE:
        return jsonify({"error": "Model file missing. Run: python train_model.py"}), 500

    pipeline = MODEL_BUNDLE["pipeline"]
    kb = MODEL_BUNDLE["knowledge_base"]
    probs = pipeline.predict_proba([query])[0]
    classes = list(pipeline.classes_)
    best_idx = int(probs.argmax())
    slug = classes[best_idx]
    confidence = round(float(probs[best_idx]) * 100, 1)
    card = kb[slug]

    strategy = GUIDANCE_ONLY_STRATEGIES.get(
        slug,
        "Read the sentence carefully, identify the grammar rule being tested, and eliminate options that break agreement or meaning.",
    )
    prefix = (
        "I only give guidance, not the direct answer! Here's how to work it out: "
        if _looks_like_answer_request(query)
        else ""
    )
    message = (
        f"{prefix}This question looks like {card['name']} ({confidence}% match). "
        f"How to approach it: {strategy}"
    )

    return jsonify(
        {
            "ok": True,
            "guidance_only": True,
            "model_name": MODEL_BUNDLE["model_name"],
            "predicted_slug": slug,
            "topic_name": card["name"],
            "confidence": confidence,
            "strategy": strategy,
            "url": card["url"],
            "color": card["color"],
            "message": message,
        }
    )


@app.route("/api/health")
def api_health():
    return jsonify(
        {
            "ok": True,
            "backend": "python-flask",
            "mode": "supabase" if Config.supabase_enabled() else "local-sqlite",
            "email_provider": Config.email_provider(),
            "model_loaded": MODEL_BUNDLE is not None,
            "model_metrics": MODEL_METRICS,
            "topics_count": len(TOPICS),
        }
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
