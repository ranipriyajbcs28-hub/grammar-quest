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

# 2. Protected route redirects & back buttons
assert client.get("/dashboard").status_code == 302 and "/login" in client.get("/dashboard").headers["Location"]
assert client.get("/admin").status_code == 302 and "/admin/login" in client.get("/admin").headers["Location"]
assert client.get("/does-not-exist-404").status_code == 302
landing_html = client.get("/").data.decode("utf-8")
assert 'id="guide-bubble" class="guide-bubble" style="display:none"' in landing_html, "AI bubble must be hidden by default"
assert "back-btn" in landing_html, "Every page must have a back button"
assert "back-btn" in client.get("/login").data.decode("utf-8")
assert "back-btn" in client.get("/admin/login").data.decode("utf-8")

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

# Completed topic must NOT be allowed to repeat on spinning wheel
repeat_spin = client.post("/api/spin", json={"topic_id": 1, "angle": 90})
assert repeat_spin.status_code == 400, "Completed topic must be blocked from repeating on wheel"
dash_html = client.get("/dashboard").data.decode("utf-8")
assert "10 Topics Left on Wheel" in dash_html

# Leaderboards, progress, profile & admin block for non-admin student
assert client.get("/leaderboard/topic/synonym").status_code == 200
assert client.get("/leaderboard/overall").status_code == 200
assert client.get("/progress").status_code == 200
assert client.get("/profile").status_code == 200
assert client.get("/admin").status_code == 302

# 5. Separate Admin Login & Enhanced Admin Provisions
client.get("/logout")
bad_adm = client.post("/admin/login", data={"email": "rekhaganesh2008@gmail.com", "password": "wrong"})
assert b"Invalid admin email or password" in bad_adm.data
ok_adm = client.post("/admin/login", data={"email": "rekhaganesh2008@gmail.com", "password": "rekha"}, follow_redirects=False)
assert ok_adm.status_code == 302 and "/admin" in ok_adm.headers["Location"]

# Admin sees student & can search by name, email, and school
conn = db._get_conn()
stu_row = conn.execute("SELECT id FROM students WHERE email = ?", (email,)).fetchone()
stu_id = stu_row["id"]
conn.execute("UPDATE students SET school_name = ? WHERE id = ?", ("Apex Matric School", stu_id))
conn.commit()
conn.close()

assert b"Test Student" in client.get("/admin?q=Test%20Student").data
assert b"Test Student" in client.get("/admin?q=Apex%20Matric").data
assert b"Test Student" in client.get("/admin?q=e2e_smoke_test").data
no_match_html = client.get("/admin?q=NoSuchSchoolXYZ").data.decode("utf-8")
assert "No matching students found" in no_match_html
table_part = no_match_html.split('id="students-table"')[1].split("</table>")[0]
assert "Test Student" not in table_part
assert client.get(f"/admin/student/{stu_id}").status_code == 200
assert client.post(f"/admin/student/{stu_id}/edit", data={"full_name": "Test Updated", "student_class": "10th B", "school_name": "Victory School"}).status_code == 302
assert b"Victory School" in client.get(f"/admin/student/{stu_id}").data

csv_stu = client.get("/admin/export/students.csv")
assert csv_stu.status_code == 200 and "text/csv" in csv_stu.content_type and b"Victory School" in csv_stu.data
csv_lb = client.get("/admin/export/leaderboard.csv")
assert csv_lb.status_code == 200 and "text/csv" in csv_lb.content_type

assert client.post(f"/admin/student/{stu_id}/reset").status_code == 302
assert client.post(f"/admin/student/{stu_id}/delete").status_code == 302
assert client.get("/admin/logout", follow_redirects=False).status_code == 302

# Cleanup synthetic email logs so DB stays clean with zero dummy rows
conn = db._get_conn()
conn.execute("DELETE FROM email_notification_logs WHERE student_email = ?", (email,))
conn.execute("DELETE FROM students WHERE email = ?", (email,))
conn.commit()
conn.close()

print("E2E Student + Admin + Wheel + AI Toggle + Back Button Verification: ALL PASSED & DB cleaned up!")
