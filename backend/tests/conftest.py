"""Tests run against a REAL PostgreSQL database built from the Alembic migrations.

Default: postgresql+psycopg://postgres:password@127.0.0.1:5432/resume_portal_test (override with TEST_DATABASE_URL).
WARNING: this database is dropped and rebuilt on every run - never point it at real data.
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

TEST_DB = os.getenv("TEST_DATABASE_URL", "postgresql+psycopg://postgres:password@127.0.0.1:5432/resume_portal_test")
os.environ.update({
    "DATABASE_URL": TEST_DB, "RATE_LIMIT_ENABLED": "false", "ENVIRONMENT": "test", "SECRET_KEY": "test-secret-key-for-pytest-only-0123456789",
    "UPLOAD_DIR": tempfile.mkdtemp(prefix="rs_uploads_"), "CORS_ORIGINS": "http://127.0.0.1:3000",
})
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine, text  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def migrated_db():
    eng = create_engine(TEST_DB, isolation_level="AUTOCOMMIT")
    with eng.connect() as c:
        c.execute(text("DROP SCHEMA public CASCADE"))
        c.execute(text("CREATE SCHEMA public"))
    eng.dispose()
    out = subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], cwd=ROOT, capture_output=True, text=True)
    assert out.returncode == 0, out.stderr


@pytest.fixture(autouse=True)
def clean_db(migrated_db):
    from app.database.session import get_engine

    with get_engine().begin() as c:
        c.execute(text("TRUNCATE users, companies, contact_messages RESTART IDENTITY CASCADE"))
    for f in (Path(os.environ["UPLOAD_DIR"]) / "media").glob("*"):
        f.unlink()


@pytest.fixture(scope="session")
def app():
    from app.main import create_app

    return create_app()


@pytest.fixture
def make_client(app):
    clients = []

    def _make() -> TestClient:
        c = TestClient(app, base_url="http://127.0.0.1:8000")
        clients.append(c)
        return c

    yield _make
    for c in clients:
        c.close()


def register(client, email="rec@example.com", name="Rhea Recruiter", company="Acme Tech", password="Passw0rd!x"):
    r = client.post("/api/auth/register", json={"name": name, "email": email, "password": password, "role": "RECRUITER", "companyName": company})
    assert r.status_code == 201, r.text
    return r.json()["user"]


@pytest.fixture
def recruiter(make_client):
    c = make_client()
    c.user = register(c)
    return c


JOB_BODY = {
    "title": "Backend Engineer", "description": "Build REST APIs and microservices with Python, FastAPI and PostgreSQL on Docker.",
    "requiredSkills": ["Python", "FastAPI", "PostgreSQL"], "preferredSkills": ["Docker"], "experienceLevel": "JUNIOR",
    "experienceRequired": "2-4 years", "educationRequirements": "B.Tech in Computer Science", "location": "Pune",
    "salaryMin": 600000, "salaryMax": 1200000, "employmentType": "FULL_TIME", "openings": 2, "deadline": "2099-12-31", "isActive": True,
}
