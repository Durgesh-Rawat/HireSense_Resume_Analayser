"""Secure image uploads (company logos): size limit, extension + magic-byte validation, server-generated names."""
from __future__ import annotations

import re
import uuid
from pathlib import Path

from fastapi import UploadFile

from app.core.config import get_settings
from app.core.errors import ApiError

IMAGE_TYPES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}


def media_dir() -> Path:
    d = get_settings().upload_path / "media"
    d.mkdir(parents=True, exist_ok=True)
    return d


async def _read_limited(file: UploadFile, max_bytes: int) -> bytes:
    data = bytearray()
    while chunk := await file.read(64 * 1024):
        data += chunk
        if len(data) > max_bytes:
            raise ApiError(413, f"File is too large. Maximum size is {max_bytes // (1024 * 1024)} MB.")
    if not data:
        raise ApiError(400, "The uploaded file is empty.")
    return bytes(data)


async def save_image(file: UploadFile) -> str:
    """Stores an avatar / logo; returns its relative URL (/media/<name>)."""
    ext = Path(file.filename or "").suffix.lower()
    if ext not in IMAGE_TYPES:
        raise ApiError(400, "Only PNG, JPG or WebP images are supported.")
    data = await _read_limited(file, get_settings().max_image_mb * 1024 * 1024)
    magic_ok = (
        (ext == ".png" and data.startswith(b"\x89PNG\r\n\x1a\n"))
        or (ext in (".jpg", ".jpeg") and data.startswith(b"\xff\xd8\xff"))
        or (ext == ".webp" and data[:4] == b"RIFF" and data[8:12] == b"WEBP")
    )
    if not magic_ok:
        raise ApiError(400, "The file content does not match an image type.")
    stored = f"{uuid.uuid4().hex}{'.jpg' if ext == '.jpeg' else ext}"
    (media_dir() / stored).write_bytes(data)
    return f"/media/{stored}"


def delete_file(path: str | None) -> None:
    if not path:
        return
    try:
        p = Path(path).resolve()
        if get_settings().upload_path in p.parents:  # never delete outside the upload dir
            p.unlink(missing_ok=True)
    except OSError:
        pass


def delete_media(url: str | None) -> None:
    if url and url.startswith("/media/"):
        delete_file(str(media_dir() / Path(url).name))


def public_url(url: str | None) -> str | None:
    if not url:
        return None
    if url.startswith("/media/"):
        return get_settings().public_base_url.rstrip("/") + url
    return url
