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
assert "email_provider" not in h
print("Health OK:", h["mode"], "| CV acc:", h["model_metrics"]["logistic_regression_cv_acc"])

# 2. Protected route redirects, back buttons, no mode-badge, clean admin login
assert client.get("/dashboard").status_code == 302 and "/login" in client.get("/dashboard").headers["Location"]
assert client.get("/admin").status_code == 302 and "/admin/login" in client.get("/admin").headers["Location"]
assert client.get("/favicon.ico").status_code == 204
assert client.get("/does-not-exist-404", headers={"Accept": "text/html"}).status_code == 302
assert client.get("/apple-touch-icon.png").status_code == 404
assert "That page was not found" not in client.get("/register").data.decode("utf-8")

landing_html = client.get("/").data.decode("utf-8")
assert 'id="guide-bubble" class="guide-bubble" style="display:none"' in landing_html
assert "back-btn" in landing_html
assert "Local SQLite Mode" not in landing_html and "mode-badge" not in landing_html and "ML 94" not in landing_html

admin_login_html = client.get("/admin/login").data.decode("utf-8")
assert "back-btn" in admin_login_html
assert "rekhaganesh2008@gmail.com" not in admin_login_html, "Admin email placeholder must be removed"
assert "mode-badge" not in admin_login_html

# 3. ML Emoji Guide classification checks (guidance-only)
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
        "school_name": "Apex Matric School",
    },
    follow_redirects=False,
)
assert r.status_code == 302 and "/dashboard" in r.headers["Location"]
dash_init = client.get("/dashboard").data.decode("utf-8")
assert "Welcome back," in dash_init and "Spin the wheel below to pick" not in dash_init
assert "Local SQLite Mode" not in dash_init and "mode-badge" not in dash_init

assert client.get("/topics").status_code == 200
assert client.get("/topic/synonym/learn").status_code == 200
assert client.get("/topic/synonym/practice").status_code == 302
assert client.post("/api/topic/synonym/learn/complete").get_json()["ok"]
assert client.get("/topic/synonym/practice").status_code == 200
assert client.get("/topic/synonym/quiz").status_code == 302
assert client.post("/api/topic/synonym/practice/complete", json={"correct_count": 8}).get_json()["ok"]
assert client.get("/topic/synonym/quiz").status_code == 200

# Duplicate email registration must fail
dup = client.post(
    "/register",
    data={"full_name": "Dup", "email": email, "password": "password123", "confirm_password": "password123"},
)
assert b"already registered" in dup.data

# Submit quiz with 15 correct answers (60s timer, no email notifications)
qs = db.get_quiz_questions_for_topic(1, include_answers=True)
assert all(q["time_limit_seconds"] == 60 for q in qs)
sub = client.post(
    "/api/topic/synonym/quiz/submit",
    json={
        "answers": [{"question_id": q["id"], "selected_option_index": q["correct_option_index"]} for q in qs],
        "time_taken_seconds": 55,
    },
).get_json()
assert sub["result"]["score_points"] == 150 and sub["result"]["is_new_best"] is True
assert "notifications" not in sub

# Completed topic must NOT repeat on spinning wheel
assert client.post("/api/spin", json={"topic_id": 1, "angle": 90}).status_code == 400
dash_after = client.get("/dashboard").data.decode("utf-8")
assert "10 Topics Left" in dash_after

# 5. Separate Admin Login & Cleaned Admin Dashboard
client.get("/logout")
assert b"Invalid admin email or password" in client.post(
    "/admin/login", data={"email": "rekhaganesh2008@gmail.com", "password": "wrong"}
).data
ok_adm = client.post("/admin/login", data={"email": "rekhaganesh2008@gmail.com", "password": "rekha"}, follow_redirects=False)
assert ok_adm.status_code == 302 and "/admin" in ok_adm.headers["Location"]

adm_html = client.get("/admin").data.decode("utf-8")
assert "Send Test Email" not in adm_html and "Email Notification" not in adm_html
assert "Topic-Wise Student Completion" in adm_html
assert 'name="search_by"' in adm_html and "School Name" in adm_html
students_tbl = adm_html.split('id="students-table"')[1].split("</table>")[0]
assert "rekhaganesh2008@gmail.com" not in students_tbl, "Admin must NOT appear in students directory"
assert "Test Student" in students_tbl and "1 / 11" in students_tbl

# Search by dropdown: Name vs School Name
by_name = client.get("/admin?search_by=name&q=Test").data.decode("utf-8")
assert "Test Student" in by_name.split('id="students-table"')[1].split("</table>")[0]
by_name_miss = client.get("/admin?search_by=name&q=Apex").data.decode("utf-8")
assert "No matching students found" in by_name_miss.split('id="students-table"')[1].split("</table>")[0]
by_school = client.get("/admin?search_by=school&q=Apex").data.decode("utf-8")
assert "Test Student" in by_school.split('id="students-table"')[1].split("</table>")[0]

# Admin test email route removed
assert client.post("/admin/email/test").status_code == 404

# Student detail, edit, CSV export, reset & delete
conn = db._get_conn()
stu_id = conn.execute("SELECT id FROM students WHERE email = ?", (email,)).fetchone()["id"]
conn.close()

assert client.get(f"/admin/student/{stu_id}").status_code == 200
assert client.post(
    f"/admin/student/{stu_id}/edit",
    data={"full_name": "Test Updated", "student_class": "10th B", "school_name": "Victory School"},
).status_code == 302
assert b"Victory School" in client.get(f"/admin/student/{stu_id}").data

csv_stu = client.get("/admin/export/students.csv")
assert csv_stu.status_code == 200 and "text/csv" in csv_stu.content_type and b"Victory School" in csv_stu.data
assert client.get("/admin/export/leaderboard.csv").status_code == 200

assert client.post(f"/admin/student/{stu_id}/reset").status_code == 302
assert client.post(f"/admin/student/{stu_id}/delete").status_code == 302
assert client.get("/admin/logout", follow_redirects=False).status_code == 302

print("E2E ALL PASSED — Clean UI, Admin Directory (no admin), Dropdown Search, Topic Completion Counts, No Email Alerts, No Bottom Badge!")
