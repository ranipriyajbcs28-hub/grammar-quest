import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import app as gq
import db

client = gq.app.test_client()

# 1. Public & health
assert client.get("/").status_code == 200
h = client.get("/api/health").get_json()
assert h["ok"] and h["model_loaded"] and h["topics_count"] == 11
print("Health OK:", h["mode"], "| CV acc:", h["model_metrics"]["logistic_regression_cv_acc"])

# 2. Protected route redirects
assert client.get("/dashboard").status_code == 302
assert client.get("/admin").status_code == 302

# 3. ML Emoji Guide classification checks
cases = [
    ("choose the synonym of devour", "synonym"),
    ("opposite of ascending", "antonym"),
    ("expand the abbreviation ISRO and ATM", "abbreviation"),
    ("change active voice into passive voice", "active-passive-voice"),
    ("change direct speech to indirect reported speech", "reported-speech"),
    ("plural form of bacterium and radius", "singular-plural"),
]
for text, expected in cases:
    res = client.post("/api/guide/ask", json={"query": text}).get_json()
    actual = res["predicted_slug"]
    assert actual == expected, f"{text} -> {actual} (expected {expected})"
    assert res.get("guidance_only") is True and "example" not in res and "correct_answer" not in res
ans_req = client.post("/api/guide/ask", json={"query": "what is the answer for synonym of devour?"}).get_json()
assert "only give guidance" in ans_req["message"].lower() and "example" not in ans_req
print("ML Emoji Guide: 6/6 live classification queries exact match (guidance-only verified)!")

# 4. End-to-end student journey
email = "e2e_smoke_test@example.com"
conn = db._get_conn()
conn.execute("DELETE FROM students WHERE email = ?", (email,))
conn.commit()
conn.close()

r = client.post(
    "/register",
    data={
        "full_name": "Test Student",
        "email": email,
        "password": "password123",
        "confirm_password": "password123",
        "student_class": "10th Standard",
    },
    follow_redirects=False,
)
assert r.status_code == 302 and "/dashboard" in r.headers["Location"]
assert client.get("/dashboard").status_code == 200
assert client.get("/topics").status_code == 200
assert client.get("/topic/synonym/learn").status_code == 200
assert client.get("/topic/synonym/practice").status_code == 302  # locked before learn
assert client.post("/api/topic/synonym/learn/complete").get_json()["ok"]
assert client.get("/topic/synonym/practice").status_code == 200
assert client.get("/topic/synonym/quiz").status_code == 302  # locked before practice
assert client.post("/api/topic/synonym/practice/complete", json={"correct_count": 8}).get_json()["ok"]
assert client.get("/topic/synonym/quiz").status_code == 200

# Duplicate email registration must fail
dup = client.post(
    "/register",
    data={"full_name": "Dup", "email": email, "password": "password123", "confirm_password": "password123"},
)
assert b"already registered" in dup.data

# Submit quiz with 15 correct answers (verify 60s timer + email log created on leaderboard update)
qs = db.get_quiz_questions_for_topic(1, include_answers=True)
assert all(q["time_limit_seconds"] == 60 for q in qs), "Expected 60s timer on all final quiz questions"
ans = [{"question_id": q["id"], "selected_option_index": q["correct_option_index"]} for q in qs]
sub = client.post("/api/topic/synonym/quiz/submit", json={"answers": ans, "time_taken_seconds": 55}).get_json()
assert sub["result"]["score_points"] == 150 and sub["result"]["is_new_best"] is True
assert len(sub["notifications"]) == 1, "Expected leaderboard email notification on every update"
assert sub["notifications"][0]["error"] is not None, "Unconfigured provider should explain why email was skipped"
assert "email_provider" in h, "Health endpoint should report email provider status"

# Worse retry must NOT lower best score
bad_ans = [{"question_id": q["id"], "selected_option_index": (q["correct_option_index"] + 1) % 4} for q in qs]
sub2 = client.post("/api/topic/synonym/quiz/submit", json={"answers": bad_ans, "time_taken_seconds": 30}).get_json()
assert sub2["result"]["score_points"] == 0 and sub2["result"]["is_new_best"] is False and sub2["result"]["best_score_points"] == 150

# Leaderboards, progress, profile & admin block for non-admin student
assert client.get("/leaderboard/topic/synonym").status_code == 200
assert client.get("/leaderboard/overall").status_code == 200
assert client.get("/progress").status_code == 200
assert client.get("/profile").status_code == 200
assert client.get("/admin").status_code == 302

# Cleanup synthetic test user so DB stays clean with zero dummy rows
conn = db._get_conn()
conn.execute("DELETE FROM email_notification_logs WHERE student_email = ?", (email,))
conn.execute("DELETE FROM students WHERE email = ?", (email,))
conn.commit()
conn.close()

print("E2E Student Journey & Security Verification: ALL PASSED & DB cleaned up!")
