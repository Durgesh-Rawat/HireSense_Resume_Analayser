from conftest import register


def test_register_login_me_logout_cookie_flags(make_client):
    c = make_client()
    r = c.post("/api/auth/register", json={"name": "Asha K", "email": "Asha@Example.com", "password": "Passw0rd!x", "role": "RECRUITER", "companyName": "Acme"})
    assert r.status_code == 201
    body = r.json()
    assert set(body) == {"user"} and body["user"]["role"] == "RECRUITER" and body["user"]["email"] == "asha@example.com"
    assert "hashed" not in r.text.lower()
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie and "rs_session=" in cookie
    assert c.get("/api/auth/me").json()["name"] == "Asha K"
    assert c.post("/api/auth/logout").status_code == 204
    assert c.get("/api/auth/me").status_code == 401
    assert make_client().post("/api/auth/login", json={"email": "asha@example.com", "password": "Passw0rd!x"}).status_code == 200


def test_only_recruiters_can_register(make_client):
    for role in ("CANDIDATE", "ADMIN"):
        r = make_client().post("/api/auth/register", json={"name": "X Y", "email": "x@example.com", "password": "Passw0rd!x", "role": role, "companyName": "Co"})
        assert r.status_code == 422


def test_duplicate_email_and_validation(make_client):
    register(make_client(), "dup@example.com")
    r = make_client().post("/api/auth/register", json={"name": "X Y", "email": "DUP@example.com", "password": "Passw0rd!x", "role": "RECRUITER", "companyName": "Co"})
    assert r.status_code == 409
    bad = make_client().post("/api/auth/register", json={"name": "X Y", "email": "nope", "password": "short", "role": "RECRUITER"})
    assert bad.status_code == 422 and isinstance(bad.json()["detail"], list) and "input" not in bad.text


def test_wrong_password_and_unknown_user_look_the_same(make_client, recruiter):
    c = make_client()
    a = c.post("/api/auth/login", json={"email": "rec@example.com", "password": "wrongpass1"})
    b = c.post("/api/auth/login", json={"email": "ghost@example.com", "password": "wrongpass1"})
    assert a.status_code == b.status_code == 401 and a.json() == b.json()


def test_password_is_argon2_hashed(make_client):
    from sqlalchemy import select
    from app.database.session import SessionLocal
    from app.models import User
    register(make_client(), "h@example.com")
    with SessionLocal() as db:
        u = db.scalar(select(User).where(User.email == "h@example.com"))
        assert u.hashed_password.startswith("$argon2") and "Passw0rd" not in u.hashed_password


def test_tampered_token_rejected_and_protected_routes(make_client):
    c = make_client()
    c.cookies.set("rs_session", "not.a.jwt")
    assert c.get("/api/auth/me").status_code == 401
    for url in ("/api/recruiter/dashboard", "/api/recruiter/jobs", "/api/recruiter/company"):
        assert make_client().get(url).status_code == 401


def test_forgot_and_reset_password(make_client, recruiter):
    from datetime import datetime, timedelta, timezone
    from app.core.security import new_reset_token
    from app.database.session import SessionLocal
    from app.models import PasswordResetToken
    c = make_client()
    a = c.post("/api/auth/forgot-password", json={"email": "rec@example.com"})
    b = c.post("/api/auth/forgot-password", json={"email": "nobody@example.com"})
    assert a.status_code == b.status_code == 200 and a.json() == b.json()
    raw, hashed = new_reset_token()
    with SessionLocal() as db:
        db.add(PasswordResetToken(user_id=int(recruiter.user["id"]), token_hash=hashed, expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)))
        db.commit()
    assert c.post("/api/auth/reset-password", json={"token": raw, "password": "NewPassw0rd1"}).status_code == 200
    assert c.post("/api/auth/reset-password", json={"token": raw, "password": "NewPassw0rd2"}).status_code == 400
    assert c.post("/api/auth/login", json={"email": "rec@example.com", "password": "NewPassw0rd1"}).status_code == 200


def test_cross_origin_write_blocked_and_cors(recruiter, make_client):
    assert recruiter.put("/api/recruiter/company", json={"description": "x"}, headers={"Origin": "http://evil.example"}).status_code == 403
    assert recruiter.put("/api/recruiter/company", json={"description": "x"}, headers={"Origin": "http://127.0.0.1:3000"}).status_code == 200
    ok = make_client().options("/api/auth/login", headers={"Origin": "http://127.0.0.1:3000", "Access-Control-Request-Method": "POST"})
    assert ok.headers["access-control-allow-origin"] == "http://127.0.0.1:3000" and ok.headers["access-control-allow-credentials"] == "true"
    bad = make_client().options("/api/auth/login", headers={"Origin": "http://evil.example", "Access-Control-Request-Method": "POST"})
    assert "access-control-allow-origin" not in bad.headers
