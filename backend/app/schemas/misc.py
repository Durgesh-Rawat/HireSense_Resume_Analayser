from __future__ import annotations

from pydantic import EmailStr, Field

from .common import CamelModel


class ContactIn(CamelModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=5, max_length=5000)
