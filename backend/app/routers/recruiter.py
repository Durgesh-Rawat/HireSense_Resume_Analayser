from __future__ import annotations

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Query, UploadFile
from sqlalchemy import func, or_, select
from sqlalchemy.orm import joinedload

from app.core.deps import DB, RecruiterCtx, RecruiterUser
from app.models import Company, Job
from app.routers.jobs import SORTS
from app.schemas.common import Paginated
from app.schemas.job import JobOut
from app.schemas.common import UrlOut
from app.schemas.recruiter import CompanyOut, CompanyUpdate, JobTotals, RecruiterDashboardOut
from app.services import files
from app.services.serializers import company_out, job_out
from app.utils.pagination import Pager, paginate

router = APIRouter(prefix="/api/recruiter", tags=["recruiter"])


@router.get("/dashboard", response_model=RecruiterDashboardOut)
def dashboard(user: RecruiterUser, rec: RecruiterCtx, db: DB):
    today = date.today()
    base = select(func.count(Job.id)).where(Job.recruiter_id == rec.id)
    total = db.scalar(base) or 0
    published = db.scalar(base.where(Job.is_active.is_(True))) or 0
    expired = db.scalar(base.where(Job.is_active.is_(True), Job.application_deadline < today)) or 0
    recent = db.scalars(select(Job).options(joinedload(Job.company)).where(Job.recruiter_id == rec.id).order_by(Job.created_at.desc(), Job.id.desc()).limit(6)).unique()
    return RecruiterDashboardOut(totals=JobTotals(total_jobs=total, published=published, drafts=total - published, expired=expired),
                                 recent_jobs=[job_out(j) for j in recent])


@router.get("/jobs", response_model=Paginated[JobOut])
def my_jobs(user: RecruiterUser, rec: RecruiterCtx, db: DB, pager: Pager, q: str | None = None,
            is_active: Annotated[bool | None, Query(alias="isActive")] = None,
            employment_type: Annotated[str | None, Query(alias="employmentType")] = None, sort: str = "newest"):
    """The recruiter's own jobs, published and drafts."""
    stmt = select(Job).options(joinedload(Job.company)).where(Job.recruiter_id == rec.id)
    if q:
        stmt = stmt.where(or_(Job.title.ilike(f"%{q}%"), Job.location.ilike(f"%{q}%")))
    if is_active is not None:
        stmt = stmt.where(Job.is_active.is_(is_active))
    if employment_type:
        stmt = stmt.where(Job.employment_type == employment_type)
    rows, total = paginate(db, stmt.order_by(*SORTS.get(sort, SORTS["newest"])), pager)
    return Paginated[JobOut](items=[job_out(r[0]) for r in rows], total=total, page=pager.page, page_size=pager.page_size)


def _company(db, rec) -> Company:
    if rec.company:
        return rec.company
    c = Company(company_name="My company")
    db.add(c)
    db.flush()
    rec.company_id = c.id
    return c


@router.get("/company", response_model=CompanyOut)
def get_company(user: RecruiterUser, rec: RecruiterCtx, db: DB):
    c = _company(db, rec)
    db.commit()
    return company_out(c)


@router.put("/company", response_model=CompanyOut)
def update_company(body: CompanyUpdate, user: RecruiterUser, rec: RecruiterCtx, db: DB):
    c = _company(db, rec)
    data = body.model_dump(exclude_unset=True)
    if data.get("name"):
        c.company_name = data["name"]
    for f in ("description", "website", "location", "industry", "size"):
        if f in data:
            setattr(c, f, data[f] or ("" if f == "description" else None))
    db.commit()
    return company_out(c)


@router.post("/company/logo", response_model=UrlOut)
async def upload_logo(file: UploadFile, user: RecruiterUser, rec: RecruiterCtx, db: DB):
    c = _company(db, rec)
    url = await files.save_image(file)
    files.delete_media(c.logo)
    c.logo = url
    db.commit()
    return UrlOut(url=files.public_url(url))
