"""
Leaderboard Email Notification Dispatcher (Resend HTTP API or Gmail/SMTP fallback).
Sends an email to ADMIN_EMAIL (rekhaganesh2008@gmail.com) EVERY TIME the
leaderboard is updated, including the updated Topic and Overall standings tables.
Never breaks quiz submissions if email credentials are missing or delivery fails.
"""

from __future__ import annotations

import html
import json
import smtplib
import ssl
import urllib.error
import urllib.request
from email.message import EmailMessage

from config import Config
import db


def detect_leaderboard_events(result: dict) -> list[dict]:
    """Triggers an email notification every time the leaderboard is updated."""
    if not result.get("is_new_best"):
        return []

    topic_id = result["topic_id"]
    topic_name = result["topic_name"]
    prev_tr = result.get("previous_topic_rank")
    new_tr = result.get("new_topic_rank")
    prev_or = result.get("previous_overall_rank")
    new_or = result.get("new_overall_rank")
    score = result["score_points"]
    overall_pts = result.get("overall_points", 0)
    sid = result["student_id"]
    aid = result["attempt_id"]

    if new_tr == 1 and prev_tr != 1:
        event_type = "topic_rank_1"
        headline = f"New Rank #1 in {topic_name}!"
    elif new_tr and new_tr <= 3 and (prev_tr is None or prev_tr > 3 or new_tr < prev_tr):
        event_type = "topic_top_3"
        headline = f"Top 3 Entry in {topic_name} (Rank #{new_tr})"
    elif new_tr and prev_tr and (prev_tr - new_tr) >= 2:
        event_type = "topic_rank_climb"
        headline = f"Rank Jump in {topic_name} (#{prev_tr} → #{new_tr})"
    elif new_or == 1 and prev_or != 1:
        event_type = "overall_rank_1"
        headline = f"New Overall Rank #1 Champion! (via {topic_name})"
    elif new_or and new_or <= 3 and (prev_or is None or prev_or > 3 or new_or < prev_or):
        event_type = "overall_top_3"
        headline = f"Overall Top 3 Change (Rank #{new_or}) via {topic_name}"
    else:
        event_type = "leaderboard_updated"
        headline = f"Leaderboard Updated – {topic_name}"

    return [
        {
            "event_type": event_type,
            "dedupe_key": f"lb_update_{topic_id}_{sid}_{aid}",
            "topic_name": f"{topic_name} Leaderboard",
            "previous_rank": prev_tr,
            "new_rank": new_tr or 0,
            "points_earned": score,
            "overall_points": overall_pts,
            "headline": headline,
        }
    ]


def _render_standings_table(rows: list[dict], score_key: str, time_key: str, max_rows: int = 15) -> str:
    if not rows:
        return "<p style='color:#94a3b8;font-size:13px'>No leaderboard entries yet.</p>"
    tr_html = []
    for row in rows[:max_rows]:
        rank = row.get("rank", "")
        name = html.escape(str(row.get("student_name") or "Student"))
        pts = row.get(score_key, 0)
        secs = row.get(time_key, 0)
        mins, rem = divmod(int(secs or 0), 60)
        time_str = f"{mins}m {rem:02d}s" if mins else f"{rem}s"
        tr_html.append(
            f"<tr>"
            f"<td style='padding:8px 10px;border-bottom:1px solid #334155;font-weight:700;color:#fde047'>#{rank}</td>"
            f"<td style='padding:8px 10px;border-bottom:1px solid #334155;color:#f8fafc'>{name}</td>"
            f"<td style='padding:8px 10px;border-bottom:1px solid #334155;color:#34d399;font-weight:700'>{pts} pts</td>"
            f"<td style='padding:8px 10px;border-bottom:1px solid #334155;color:#cbd5e1'>{time_str}</td>"
            f"</tr>"
        )
    return (
        "<table style='width:100%;border-collapse:collapse;background:#1e293b;border-radius:10px;overflow:hidden;margin:8px 0 18px'>"
        "<thead><tr style='background:#0f172a;text-align:left;font-size:12px;color:#94a3b8'>"
        "<th style='padding:8px 10px'>Rank</th>"
        "<th style='padding:8px 10px'>Student</th>"
        "<th style='padding:8px 10px'>Score</th>"
        "<th style='padding:8px 10px'>Time</th>"
        "</tr></thead>"
        f"<tbody>{''.join(tr_html)}</tbody></table>"
    )


def _send_via_resend(subject: str, body_html: str) -> tuple[str, str | None]:
    req = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps(
            {
                "from": Config.RESEND_FROM_EMAIL,
                "to": [Config.ADMIN_EMAIL],
                "subject": subject,
                "html": body_html,
            }
        ).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {Config.RESEND_API_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "GrammarQuest/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            if resp.status < 300:
                return "sent", None
            return "failed", f"Resend HTTP {resp.status}"
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="ignore").strip()
        return "failed", f"Resend HTTP {exc.code}: {detail or exc.reason}"
    except Exception as exc:
        return "failed", f"Resend error: {exc}"


def _send_via_smtp(subject: str, body_html: str) -> tuple[str, str | None]:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = Config.SMTP_FROM_EMAIL or Config.SMTP_USER
    msg["To"] = Config.ADMIN_EMAIL
    msg.set_content("Your email client does not support HTML. Please view this Grammar Quest leaderboard update in HTML mode.")
    msg.add_alternative(body_html, subtype="html")

    ctx = ssl.create_default_context()
    try:
        if Config.SMTP_PORT == 465:
            with smtplib.SMTP_SSL(Config.SMTP_HOST, Config.SMTP_PORT, timeout=15, context=ctx) as server:
                server.login(Config.SMTP_USER, Config.SMTP_APP_PASSWORD)
                server.send_message(msg)
        else:
            with smtplib.SMTP(Config.SMTP_HOST, Config.SMTP_PORT, timeout=15) as server:
                server.starttls(context=ctx)
                server.login(Config.SMTP_USER, Config.SMTP_APP_PASSWORD)
                server.send_message(msg)
        return "sent", None
    except Exception as exc:
        return "failed", f"SMTP error: {exc}"


def _deliver_email(subject: str, body_html: str) -> tuple[str, str | None]:
    provider = Config.email_provider()
    if provider == "resend":
        return _send_via_resend(subject, body_html)
    if provider == "smtp":
        return _send_via_smtp(subject, body_html)
    return (
        "skipped",
        "No email provider configured. Set RESEND_API_KEY (Resend) or SMTP_USER + SMTP_APP_PASSWORD (Gmail SMTP) in environment variables.",
    )


def send_test_email() -> dict:
    """Sends a diagnostic test email to ADMIN_EMAIL to verify live email configuration."""
    subject = "[Grammar Quest] Test Leaderboard Email Notification"
    body_html = (
        "<div style='font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;"
        "background:#0f172a;color:#f8fafc;border-radius:14px;padding:22px;border:1px solid #334155'>"
        "<h2 style='color:#fde047;margin:0 0 8px'>✅ Grammar Quest Email Test Passed!</h2>"
        f"<p style='color:#e2e8f0;font-size:14px'>Your <b>{html.escape(Config.email_provider().upper())}</b> email integration "
        f"is working and delivering leaderboard notifications to <b>{html.escape(Config.ADMIN_EMAIL)}</b>.</p>"
        "</div>"
    )
    status, error_msg = _deliver_email(subject, body_html)
    print(f"[EMAIL][test] provider={Config.email_provider()} to={Config.ADMIN_EMAIL} status={status} err={error_msg}", flush=True)
    return {
        "status": status,
        "provider": Config.email_provider(),
        "recipient": Config.ADMIN_EMAIL,
        "error": error_msg,
    }


def dispatch_leaderboard_emails(result: dict, access_token: str | None = None) -> list[dict]:
    events = detect_leaderboard_events(result)
    if not events:
        return []

    topic_rows = []
    overall_rows = []
    try:
        topic_rows = db.get_topic_leaderboard(int(result["topic_id"]), access_token)
        overall_rows = db.get_overall_leaderboard(access_token)
    except Exception as exc:
        print(f"[EMAIL] Failed to load standings snapshot: {exc}", flush=True)

    topic_table_html = _render_standings_table(topic_rows, "best_score_points", "best_time_seconds")
    overall_table_html = _render_standings_table(overall_rows, "total_points", "total_best_time_seconds")

    outcomes = []
    for ev in events:
        prev_text = f"#{ev['previous_rank']}" if ev["previous_rank"] else "New Entry"
        overall_rank_text = f"#{result['new_overall_rank']}" if result.get("new_overall_rank") else "—"
        subject = f"[Grammar Quest] {ev['headline']} - {result['student_name']}"
        body_html = (
            "<div style='font-family:Segoe UI,Arial,sans-serif;max-width:640px;margin:0 auto;"
            "background:#0f172a;color:#f8fafc;border-radius:14px;overflow:hidden;border:1px solid #334155'>"
            "<div style='background:linear-gradient(135deg,#7c3aed,#ec4899);padding:20px 24px'>"
            "<div style='font-size:11px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.9'>"
            "GRAMMAR QUEST – Updated Leaderboard</div>"
            f"<h2 style='margin:6px 0 0;color:#ffffff'>🏆 {html.escape(ev['headline'])}</h2></div>"
            "<div style='padding:20px 24px'>"
            f"<p style='color:#e2e8f0;font-size:14px;line-height:1.6'>"
            f"<b>Student:</b> {html.escape(result['student_name'])} ({html.escape(result['student_email'])})<br>"
            f"<b>Topic:</b> {html.escape(result['topic_name'])}<br>"
            f"<b>Topic Rank:</b> {html.escape(prev_text)} → <b>#{ev['new_rank']}</b><br>"
            f"<b>Overall Rank:</b> {html.escape(overall_rank_text)} ({ev['overall_points']} total pts)<br>"
            f"<b>Quiz Score:</b> {result['score_points']} pts • <b>Accuracy:</b> {result.get('accuracy_percent', 0)}% • "
            f"<b>Time:</b> {result.get('time_taken_seconds', 0)}s</p>"
            f"<h3 style='color:#fde047;margin:18px 0 6px'>Updated {html.escape(ev['topic_name'])}</h3>"
            f"{topic_table_html}"
            "<h3 style='color:#67e8f9;margin:18px 0 6px'>Updated Overall Leaderboard</h3>"
            f"{overall_table_html}"
            "<p style='color:#64748b;font-size:12px;margin-top:16px'>"
            "Sent automatically on every Grammar Quest leaderboard update.</p>"
            "</div></div>"
        )

        status, error_msg = _deliver_email(subject, body_html)
        print(
            f"[EMAIL][{ev['event_type']}] provider={Config.email_provider()} to={Config.ADMIN_EMAIL} "
            f"student={result['student_email']} status={status} err={error_msg}",
            flush=True,
        )

        db.log_email_event(
            {
                "event_type": ev["event_type"],
                "dedupe_key": ev["dedupe_key"],
                "recipient_email": Config.ADMIN_EMAIL,
                "student_name": result["student_name"],
                "student_email": result["student_email"],
                "topic_name": ev["topic_name"],
                "previous_rank": ev["previous_rank"],
                "new_rank": ev["new_rank"],
                "points_earned": ev["points_earned"],
                "status": status,
                "error_message": error_msg,
            }
        )
        outcomes.append({"event": ev["event_type"], "status": status, "error": error_msg})

    return outcomes
