"""
Permissive Archive Suite (inspired by zip4j AES ZIP + junrar read-only extraction + 7Z/TAR):
- POST /api/convert/zip-create                  Create multi-file ZIP (optional AES-256 encryption via MIT pyzipper)
- POST /api/convert/archive-inspect             Inspect contents of ZIP/7Z/TAR/TAR.GZ/TAR.BZ2/RAR & repack as ZIP
- POST /api/convert/archive-convert-universal   Convert cleanly between ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2 (and extract RAR -> any)
"""
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
import os
import shutil
import tarfile
import uuid
import zipfile
from typing import List, Optional
from app.utils import save_upload, clean_param

router = APIRouter()
UPLOAD_DIR = "uploads"


def _safe_extract_into(archive_path: str, filename: str, dest_dir: str, password: Optional[str] = None) -> List[dict]:
    """Safely extract supported archives against ZipSlip path traversal and return entry metadata."""
    lower = filename.lower()
    entries: List[dict] = []
    dest_abs = os.path.abspath(dest_dir)

    def safe_join(member_name: str) -> str:
        norm = os.path.normpath(member_name).lstrip("\\/")
        target = os.path.abspath(os.path.join(dest_abs, norm))
        if not target.startswith(dest_abs + os.sep) and target != dest_abs:
            raise HTTPException(status_code=400, detail=f"Unsafe path in archive: {member_name}")
        return target

    pwd_bytes = password.encode("utf-8") if password else None

    if lower.endswith(".zip"):
        import pyzipper

        try:
            with pyzipper.AESZipFile(archive_path, "r") as zf:
                if pwd_bytes:
                    zf.setpassword(pwd_bytes)
                for info in zf.infolist():
                    entries.append({
                        "name": info.filename,
                        "sizeBytes": info.file_size,
                        "compressedBytes": info.compress_size,
                        "isDir": info.is_dir(),
                    })
                    if not info.is_dir():
                        out_p = safe_join(info.filename)
                        os.makedirs(os.path.dirname(out_p), exist_ok=True)
                        with zf.open(info, "r", pwd=pwd_bytes) as src, open(out_p, "wb") as dst:
                            shutil.copyfileobj(src, dst)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not read ZIP archive (wrong password or invalid ZIP): {str(e)}")
        return entries

    if lower.endswith(".7z"):
        import py7zr

        try:
            with py7zr.SevenZipFile(archive_path, mode="r", password=password or None) as sz:
                for info in sz.list():
                    entries.append({
                        "name": info.filename,
                        "sizeBytes": info.uncompressed or 0,
                        "compressedBytes": info.compressed or 0,
                        "isDir": info.is_directory,
                    })
                for info in sz.list():
                    safe_join(info.filename)
                sz.extractall(path=dest_dir)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not extract 7Z archive: {str(e)}")
        return entries

    if lower.endswith((".tar", ".tar.gz", ".tgz", ".tar.bz2", ".tbz2")):
        try:
            with tarfile.open(archive_path, "r:*") as tf:
                members = tf.getmembers()
                safe_members = []
                for m in members:
                    entries.append({
                        "name": m.name,
                        "sizeBytes": m.size,
                        "compressedBytes": m.size,
                        "isDir": m.isdir(),
                    })
                    safe_join(m.name)
                    if not m.issym() and not m.islnk():
                        safe_members.append(m)
                tf.extractall(path=dest_dir, members=safe_members)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not read TAR archive: {str(e)}")
        return entries

    if lower.endswith(".rar"):
        import rarfile
        from app.routes.archives import get_rar_path

        rar_exe = get_rar_path()
        if rar_exe:
            rarfile.UNRAR_TOOL = rar_exe
        try:
            with rarfile.RarFile(archive_path, "r") as rf:
                if password:
                    rf.setpassword(password)
                for info in rf.infolist():
                    entries.append({
                        "name": info.filename,
                        "sizeBytes": info.file_size,
                        "compressedBytes": info.compress_size,
                        "isDir": info.is_dir(),
                    })
                    safe_join(info.filename)
                rf.extractall(path=dest_dir, pwd=password or None)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not extract RAR archive: {str(e)}")
        return entries

    raise HTTPException(status_code=400, detail="Unsupported archive format. Supported: .zip, .7z, .tar, .tar.gz, .tgz, .tar.bz2, .rar")


def _pack_directory(src_dir: str, target_format: str, out_path: str):
    if target_format == "zip":
        with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
            for root, _, files in os.walk(src_dir):
                for fn in files:
                    fp = os.path.join(root, fn)
                    zf.write(fp, arcname=os.path.relpath(fp, src_dir))
    elif target_format == "7z":
        import py7zr
        with py7zr.SevenZipFile(out_path, "w") as sz:
            for root, _, files in os.walk(src_dir):
                for fn in files:
                    fp = os.path.join(root, fn)
                    sz.write(fp, arcname=os.path.relpath(fp, src_dir))
    elif target_format in ("tar", "tar.gz", "tar.bz2"):
        mode_map = {"tar": "w", "tar.gz": "w:gz", "tar.bz2": "w:bz2"}
        with tarfile.open(out_path, mode_map[target_format]) as tf:
            for root, _, files in os.walk(src_dir):
                for fn in files:
                    fp = os.path.join(root, fn)
                    tf.add(fp, arcname=os.path.relpath(fp, src_dir))
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported output archive format: {target_format}")


@router.post("/zip-create")
def create_zip_archive(
    files: List[UploadFile] = File(...),
    password: str = Form(default=""),
    encryption: str = Form(default="aes256"),
    compress_level: int = Form(default=6),
):
    """Bundle multiple files into a ZIP archive with optional AES-256 encryption (MIT pyzipper)."""
    import pyzipper

    if not files:
        raise HTTPException(status_code=400, detail="Please upload at least one file.")

    password = clean_param(password, "", str)
    encryption = clean_param(encryption, "aes256", str).lower()
    compress_level = max(0, min(9, clean_param(compress_level, 6, int)))

    out_name = f"bundle_{uuid.uuid4().hex[:8]}_AllTools.zip"
    out_path = os.path.join(UPLOAD_DIR, out_name)

    use_pwd = bool(password.strip())
    enc_mode = pyzipper.WZ_AES if (use_pwd and encryption == "aes256") else None
    compression = zipfile.ZIP_STORED if compress_level == 0 else zipfile.ZIP_DEFLATED

    used_names = set()
    with pyzipper.AESZipFile(out_path, "w", compression=compression, encryption=enc_mode) as zf:
        if use_pwd:
            zf.setpassword(password.encode("utf-8"))
        for f in files:
            raw_name = os.path.basename(f.filename or f"file_{len(used_names)}")
            arcname = raw_name
            idx = 1
            while arcname in used_names:
                stem, ext = os.path.splitext(raw_name)
                arcname = f"{stem}_{idx}{ext}"
                idx += 1
            used_names.add(arcname)
            zf.writestr(arcname, f.file.read())

    return {
        "success": True,
        "downloadUrl": f"/uploads/{out_name}",
        "fileCount": len(used_names),
        "encrypted": use_pwd,
        "encryptionType": "AES-256" if (use_pwd and enc_mode) else ("ZipCrypto" if use_pwd else "None"),
        "bytes": os.path.getsize(out_path),
    }


@router.post("/archive-inspect")
def archive_inspect(
    file: UploadFile = File(...),
    password: str = Form(default=""),
):
    """Inspect contents of ZIP/7Z/TAR/TAR.GZ/TAR.BZ2/RAR archives and repackage as downloadable ZIP."""
    password = clean_param(password, "", str)
    orig_name = file.filename or "archive.zip"
    suffix = "".join(os.path.splitext(orig_name)[1:])
    if orig_name.lower().endswith(".tar.gz"):
        suffix = ".tar.gz"
    elif orig_name.lower().endswith(".tar.bz2"):
        suffix = ".tar.bz2"

    in_path = save_upload(file, suffix=suffix or ".zip")
    work_dir = os.path.join(UPLOAD_DIR, f"extract_{uuid.uuid4().hex[:8]}")
    os.makedirs(work_dir, exist_ok=True)

    try:
        entries = _safe_extract_into(in_path, orig_name, work_dir, password=password or None)
        out_name = f"extracted_{uuid.uuid4().hex[:8]}_AllTools.zip"
        out_path = os.path.join(UPLOAD_DIR, out_name)
        _pack_directory(work_dir, "zip", out_path)
        total_uncompressed = sum(e["sizeBytes"] for e in entries)
        return {
            "success": True,
            "fileCount": sum(1 for e in entries if not e["isDir"]),
            "totalEntries": len(entries),
            "totalUncompressedBytes": total_uncompressed,
            "entries": entries[:300],
            "downloadUrl": f"/uploads/{out_name}",
        }
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)


@router.post("/archive-convert-universal")
def archive_convert_universal(
    file: UploadFile = File(...),
    target_format: str = Form(default="7z"),
    password: str = Form(default=""),
):
    """Convert ZIP/7Z/TAR/TAR.GZ/TAR.BZ2/RAR cleanly into ZIP, 7Z, TAR, TAR.GZ, or TAR.BZ2."""
    target_format = clean_param(target_format, "7z", str).lower()
    password = clean_param(password, "", str)
    if target_format not in ("zip", "7z", "tar", "tar.gz", "tar.bz2"):
        raise HTTPException(status_code=400, detail="target_format must be zip, 7z, tar, tar.gz, or tar.bz2.")

    orig_name = file.filename or "archive.zip"
    in_path = save_upload(file, suffix=os.path.splitext(orig_name)[1] or ".zip")
    work_dir = os.path.join(UPLOAD_DIR, f"conv_{uuid.uuid4().hex[:8]}")
    os.makedirs(work_dir, exist_ok=True)

    try:
        entries = _safe_extract_into(in_path, orig_name, work_dir, password=password or None)
        out_name = f"converted_{uuid.uuid4().hex[:8]}_AllTools.{target_format}"
        out_path = os.path.join(UPLOAD_DIR, out_name)
        _pack_directory(work_dir, target_format, out_path)
        return {
            "success": True,
            "downloadUrl": f"/uploads/{out_name}",
            "targetFormat": target_format.upper(),
            "fileCount": sum(1 for e in entries if not e["isDir"]),
            "bytes": os.path.getsize(out_path),
        }
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)
