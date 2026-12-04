# Backend (Phase 1)

FastAPI + PostgreSQL. Setup, environment variables, run and test instructions and the full API list are in the [root README](../README.md).

```bash
pip install -r requirements.txt && alembic upgrade head && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
pytest -q      # needs an empty database named resume_portal_test (wiped on every run)
```
