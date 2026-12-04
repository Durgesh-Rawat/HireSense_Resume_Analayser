# HireSense AI — AI-Powered Resume Screener & Job Portal (Phase 1)

Final-year B.Tech CSE major project, GLA University. The complete project is planned over two semesters.
**This repository is the Phase 1 build (~25–30 % of the planned scope).** It contains a working, database-backed job portal for recruiters and
visitors. The AI engine, candidate features and admin module are **not part of this build** and are planned for the next semester.

## Phase 1 features (implemented)
| Module | What works |
|---|---|
| **Home page** | Hero, "Latest openings" loaded live from the backend (empty state when there are none), how-it-works, recruiter features, footer |
| **Public jobs** | `/jobs` list with search, location / type / experience / skill filters, sorting and pagination; `/jobs/{id}` full job details |
| **Login page** | Existing design; recruiter login with an httpOnly session cookie; recruiter registration (company name required); forgot / reset password |
| **Recruiter dashboard** | Overview (total / published / drafts / past-deadline), recent jobs, company profile (with logo upload) |
| **Job management** | Create job (title, company name, description, required & preferred skills, location, employment type, experience, education, salary range, openings, deadline, **Draft / Published**), edit, delete, publish / unpublish toggle, search & filter your own jobs |

A job saved as **Published** is stored in PostgreSQL and appears on the home page and `/jobs` immediately. **Drafts** are visible only to their owner.

## Planned for the next semester (NOT implemented here)
Candidate registration and dashboard · candidate profile · resume upload · resume parsing · AI resume screening · resume–job matching ·
compatibility scoring · recruiter AI insights · application tracking · admin dashboard.

## Technology stack
| Layer | Technologies (from the source code) |
|---|---|
| Frontend | Next.js 16.4 (App Router) · React 19.3 · TypeScript · Tailwind CSS 4.3 · Radix UI · react-hook-form + Zod 4 · Axios · Sonner · lucide-react |
| Backend | Python · FastAPI · Pydantic v2 · SQLAlchemy 2 · Alembic · Uvicorn |
| Database | PostgreSQL (psycopg 3) |
| Security | JWT in an httpOnly cookie (PyJWT) · Argon2id password hashing · role-based route dependencies · CORS with explicit origins · Origin check (CSRF) · slowapi rate limiting · validated image uploads |
| Testing | pytest + httpx against a real PostgreSQL database built from the Alembic migration; ESLint; TypeScript; `next build` |

## Folder structure
```
backend/
  app/
    main.py            FastAPI app, CORS, Origin check, /media for company logos, /api/health
    core/              config (env), security (Argon2, JWT), deps (auth + role), errors, rate limit
    database/          engine & session
    models/            User, PasswordResetToken, Company, RecruiterProfile, Job, ContactMessage
    schemas/           Pydantic request/response models (camelCase JSON)
    routers/           auth.py · jobs.py · recruiter.py · public.py
    services/          serializers, secure image upload
  alembic/versions/    0001_initial_schema.py
  tests/               21 tests
frontend/
  app/                 (public)/ home, jobs, about, contact · (auth)/ login, register, forgot/reset · recruiter/ dashboard, jobs, profile
  components/          auth, jobs, recruiter, common, layout, ui
  services/ lib/ hooks/ context/ types/ constants/
```

## Installation
Prerequisites: **Python 3.11 or 3.12**, **Node.js 20+**, **PostgreSQL 14+**.

### 1. Database
Create an empty database for this phase (do **not** reuse an old database from the full project):
```sql
CREATE DATABASE resume_portal_phase1;
```

### 2. Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env            # macOS/Linux: cp .env.example .env
```
Edit `backend/.env` (see below), then:
```bash
alembic upgrade head              # creates the 6 tables
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
Check: http://127.0.0.1:8000/api/health → `{"status":"ok"}` · Swagger UI: http://127.0.0.1:8000/docs

### 3. Frontend
```bash
cd frontend
copy .env.example .env.local      # macOS/Linux: cp .env.example .env.local
npm install
npm run dev                       # http://127.0.0.1:3000
```
**Open the site as `http://127.0.0.1:3000`** — the page and the API must use the same host name or the login cookie is not sent.

## Environment variables
**backend/.env** (no secrets are hardcoded; nothing is committed)
| Variable | Meaning |
|---|---|
| `DATABASE_URL` | `postgresql+psycopg://USER:PASSWORD@127.0.0.1:5432/resume_portal_phase1` (URL-encode special characters in the password) |
| `SECRET_KEY` | long random string: `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | session length (default 720) |
| `COOKIE_NAME`, `COOKIE_SECURE`, `COOKIE_SAMESITE` | cookie settings (`COOKIE_SECURE=true` behind HTTPS) |
| `CORS_ORIGINS`, `FRONTEND_URL`, `PUBLIC_BASE_URL` | must match the frontend / API addresses |
| `UPLOAD_DIR`, `MAX_IMAGE_MB`, `RATE_LIMIT_ENABLED` | logo upload folder / size limit / rate limiting |

**frontend/.env.local**: `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` (plus `NEXT_PUBLIC_AUTH_STRATEGY=cookie`, `NEXT_PUBLIC_API_CASE=camel`). Never put secrets in `NEXT_PUBLIC_*` variables.

## How to test recruiter login and job creation
There is **no seeded data**, so start from an empty portal:
1. Open http://127.0.0.1:3000 → the "Latest openings" section shows *No jobs published yet*.
2. Click **I'm hiring** → register a recruiter (name, company name, e-mail, password with letters and numbers).
3. You land on the recruiter dashboard (all counts 0) → **Post a job**.
4. Fill in the form (description ≥ 20 characters, at least one required skill, a future deadline), keep **Job status = Published** → **Publish job**.
5. Open the home page (or `/jobs`): the job is listed; click it to see the full details.
6. Back in **Jobs**: edit it, switch the toggle to *Draft* (it disappears from the public site), switch it back, or delete it.
7. Log out and log in again with the same credentials; refresh the page — the data is still there (stored in PostgreSQL).

Run the automated tests: create `resume_portal_test` (it is wiped on every run), then `cd backend && pytest -q`.

## API documentation
JSON is camelCase. Errors: `{"detail": "message"}`; validation errors: `422` with `{"detail":[{"loc","msg"}]}`. Lists return `{items, total, page, pageSize}`.

| Method & path | Access | Purpose |
|---|---|---|
| `POST /api/auth/register` | public | Register a **recruiter** (`name, email, password, role:"RECRUITER", companyName`) → sets session cookie |
| `POST /api/auth/login` | public | Log in → `{user}` + cookie |
| `POST /api/auth/logout` · `GET /api/auth/me` | session | End session · current user |
| `POST /api/auth/forgot-password` · `/reset-password` | public | Password reset (link printed in the API log in development; no mail server) |
| `GET /api/jobs` | public | Published, non-expired jobs. Query: `q, location, employmentType, experienceLevel, skills (repeatable), companyId, sort (newest/oldest/title/salary_high), page, pageSize` |
| `GET /api/jobs/{id}` | public / owner | Job details (drafts only for the owner) |
| `POST /api/jobs` | recruiter | Create (`isActive` true = Published, false = Draft) |
| `PUT /api/jobs/{id}` · `DELETE /api/jobs/{id}` | owner | Edit · delete |
| `PATCH /api/jobs/{id}/active` | owner | Publish / unpublish |
| `GET /api/recruiter/dashboard` | recruiter | `{totals:{totalJobs,published,drafts,expired}, recentJobs}` |
| `GET /api/recruiter/jobs` | recruiter | Own jobs (published + drafts); `q, isActive, employmentType, sort, page, pageSize` |
| `GET / PUT /api/recruiter/company` · `POST /api/recruiter/company/logo` | recruiter | Company profile · logo upload (PNG/JPG/WebP ≤ 2 MB) |
| `POST /api/contact` | public | Contact form |
| `GET /api/health` | public | Liveness + database check |

## Database (6 tables)
`users` · `companies` · `recruiter_profiles` (user ↔ company) · `jobs` (recruiter, company, details, `is_active`, deadline) · `password_reset_tokens` · `contact_messages`.
Constraints: unique e-mail, role / employment-type / experience-level checks, salary-range check, foreign keys with cascades. Managed only by Alembic.
