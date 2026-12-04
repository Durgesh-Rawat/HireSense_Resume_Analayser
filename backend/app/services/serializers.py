"""ORM -> API schema conversion (wire names are camelCase via the schema aliases)."""
from __future__ import annotations

from app.models import Company, Job, User
from app.schemas.auth import UserOut
from app.schemas.job import JobOut
from app.schemas.recruiter import CompanyOut
from .files import public_url


def user_out(u: User) -> UserOut:
    return UserOut(id=str(u.id), name=u.full_name, email=u.email, role=u.role, avatar_url=public_url(u.avatar_url), is_active=u.is_active, created_at=u.created_at)


def company_out(c: Company) -> CompanyOut:
    return CompanyOut(id=str(c.id), name=c.company_name, logo_url=public_url(c.logo), description=c.description or "",
                      website=c.website, location=c.location, industry=c.industry, size=c.size)


def job_out(j: Job) -> JobOut:
    return JobOut(
        id=str(j.id), title=j.title, company_id=str(j.company_id), company_name=j.company.company_name,
        company_logo_url=public_url(j.company.logo), location=j.location, employment_type=j.employment_type,
        experience_level=j.experience_level, experience_required=j.experience_required or "",
        education_requirements=j.education_requirements or "", description=j.description,
        required_skills=j.required_skills or [], preferred_skills=j.preferred_skills or [],
        salary_min=j.salary_min, salary_max=j.salary_max, openings=j.openings, deadline=j.application_deadline.isoformat(),
        posted_at=j.created_at, is_active=j.is_active,
    )
