from __future__ import annotations

from pydantic import Field

from .common import CamelModel
from .job import JobOut


class CompanyOut(CamelModel):
    id: str
    name: str
    logo_url: str | None = None
    description: str
    website: str | None = None
    location: str | None = None
    industry: str | None = None
    size: str | None = None


class CompanyUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=5000)
    website: str | None = Field(default=None, max_length=300)
    location: str | None = Field(default=None, max_length=160)
    industry: str | None = Field(default=None, max_length=120)
    size: str | None = Field(default=None, max_length=60)
    id: str | None = None
    logo_url: str | None = None


class JobTotals(CamelModel):
    total_jobs: int
    published: int
    drafts: int
    expired: int


class RecruiterDashboardOut(CamelModel):
    totals: JobTotals
    recent_jobs: list[JobOut]
