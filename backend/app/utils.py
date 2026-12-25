import os
import uuid
import requests
from fastapi import UploadFile, HTTPException
from typing import Optional

UPLOAD_DIR = "uploads"

import shutil

import re

def sanitize_filename(filename: str) -> str:
    name_without_ext = os.path.splitext(os.path.basename(filename))[0]
    clean_name = re.sub(r'[^a-zA-Z0-9_\-]', '_', name_without_ext).strip('_')
    return clean_name if clean_name else "file"

def save_upload(file: UploadFile, suffix: str = ".pdf") -> str:
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    ext = suffix if suffix else os.path.splitext(file.filename)[1]
    if not ext:
        ext = ".pdf"
    clean_name = sanitize_filename(file.filename)
    path = os.path.join(UPLOAD_DIR, f"{clean_name}_{uuid.uuid4().hex[:6]}{ext}")
    with open(path, "wb") as f:
        file.file.seek(0)
        shutil.copyfileobj(file.file, f)
    return path

def get_file_or_url(file: Optional[UploadFile], url: Optional[str], suffix: str = ".pdf") -> str:
    if file and file.filename:
        return save_upload(file, suffix)
    elif url and url.strip():
        from app.security import validate_public_url
        safe_url, _, _, _ = validate_public_url(url.strip())
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        url_filename = safe_url.split("?")[0].split("/")[-1]
        clean_name = sanitize_filename(url_filename) if url_filename else "downloaded_file"
        ext = suffix if suffix else os.path.splitext(url_filename)[1]
        if not ext:
            ext = ".pdf"
        path = os.path.join(UPLOAD_DIR, f"{clean_name}_{uuid.uuid4().hex[:6]}{ext}")
        try:
            r = requests.get(safe_url, stream=True, timeout=15)
            r.raise_for_status()
            max_bytes = 50 * 1024 * 1024  # 50 MB upload safety limit
            downloaded = 0
            with open(path, "wb") as f:
                for chunk in r.iter_content(chunk_size=8192):
                    downloaded += len(chunk)
                    if downloaded > max_bytes:
                        raise ValueError("Remote file exceeds 50 MB safety limit.")
                    f.write(chunk)
            return path
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to download URL: {str(e)}")
    else:
        raise HTTPException(status_code=400, detail="Please provide a file or a valid URL.")

def clean_param(val, default=None, cast_type=None):
    """Unwrap FastAPI Form default objects or empty strings and safely cast types."""
    from fastapi.params import Form
    if isinstance(val, Form):
        val = val.default
    if val is None or (isinstance(val, str) and not val.strip()):
        val = default
    if cast_type is not None and val is not None:
        try:
            val = cast_type(val)
        except (ValueError, TypeError):
            val = default
    return val

import time

def cleanup_old_uploads(max_age_hours: float = 1.0) -> int:
    """Clean up files in UPLOAD_DIR older than max_age_hours. Returns count of removed files."""
    if not os.path.exists(UPLOAD_DIR):
        return 0
    now = time.time()
    max_age_sec = max_age_hours * 3600
    removed_count = 0
    for filename in os.listdir(UPLOAD_DIR):
        file_path = os.path.join(UPLOAD_DIR, filename)
        if os.path.isfile(file_path):
            try:
                file_age = now - os.path.getmtime(file_path)
                if file_age > max_age_sec:
                    os.remove(file_path)
                    removed_count += 1
            except Exception:
                pass
    return removed_count


def generate_download_url(filename: str) -> str:
    """Generate a clean /api/download/<filename> URL."""
    clean_fn = os.path.basename(filename)
    return f"/api/download/{clean_fn}"


def validate_output_file(file_path: str, expected_ext: Optional[str] = None) -> bool:
    """
    Validate that the output file exists, is non-empty, and optionally has the expected extension.
    Raises HTTPException 500 if validation fails.
    """
    if not os.path.exists(file_path):
        raise HTTPException(status_code=500, detail="Generated output file was not found.")
    if os.path.getsize(file_path) <= 0:
        raise HTTPException(status_code=500, detail="Generated output file is empty.")
    if expected_ext:
        actual_ext = os.path.splitext(file_path)[1].lower()
        if actual_ext != expected_ext.lower():
            raise HTTPException(
                status_code=500,
                detail=f"Generated file extension mismatch: expected {expected_ext}, got {actual_ext}"
            )
    return True
