"""
Advanced PDF Operations (Category G — 10 new tools):
- Rotate PDF (/pdf-rotate)
- Reorder PDF Pages (/pdf-reorder)
- Extract PDF Pages (/pdf-extract-pages)
- Add Page Numbers (/pdf-page-numbers)
- Add PDF Watermark (/pdf-watermark)
- PDF Metadata Viewer (/pdf-metadata-viewer)
- PDF to PNG (/pdf-to-png)
- Compare PDF Files (/pdf-compare)
- PDF Page Counter (/pdf-page-counter)
- PDF Metadata Editor (/pdf-metadata-editor)

Uses BSD-licensed pypdf & reportlab for all new PDF manipulation/creation,
and reuses fitz (PyMuPDF) consistently with pdf-to-jpg for PNG rasterization.
"""
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
import difflib
import io
import os
import uuid
import zipfile
from typing import List, Optional
from app.utils import get_file_or_url, save_upload, clean_param

router = APIRouter()
UPLOAD_DIR = "uploads"


def _parse_page_indices_ordered(page_str: str, total: int) -> List[int]:
    """Parse '3,1,2-4' into 0-indexed page list preserving explicit order."""
    pages: List[int] = []
    for part in page_str.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            s_str, e_str = part.split("-", 1)
            if not (s_str.strip().isdigit() and e_str.strip().isdigit()):
                raise HTTPException(status_code=400, detail=f"Invalid page range: '{part}'")
            s, e = int(s_str), int(e_str)
            if s < 1 or e < 1 or s > total or e > total:
                raise HTTPException(status_code=400, detail=f"Page range '{part}' out of bounds (1..{total}).")
            step = 1 if s <= e else -1
            for p in range(s, e + step, step):
                pages.append(p - 1)
        elif part.isdigit():
            p = int(part)
            if p < 1 or p > total:
                raise HTTPException(status_code=400, detail=f"Page {p} out of bounds (1..{total}).")
            pages.append(p - 1)
        else:
            raise HTTPException(status_code=400, detail=f"Invalid page number: '{part}'")
    return pages


def _resolve_pdf_input(file: Optional[UploadFile], url: Optional[str], pdf_token: Optional[str]) -> str:
    pdf_token = clean_param(pdf_token, None, str)
    if pdf_token:
        path = os.path.join(UPLOAD_DIR, os.path.basename(pdf_token))
        if not os.path.exists(path):
            raise HTTPException(status_code=400, detail="Preview session expired. Please re-upload.")
        return path
    return get_file_or_url(file, url, suffix=".pdf")


def _safe_reader(path: str) -> PdfReader:
    try:
        reader = PdfReader(path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read PDF file: {str(e)}")
    if reader.is_encrypted:
        raise HTTPException(status_code=400, detail="PDF is password-protected. Unlock it first using Protect & Unlock PDF.")
    if len(reader.pages) == 0:
        raise HTTPException(status_code=400, detail="PDF has no pages.")
    return reader


# ─── 1. ROTATE PDF ────────────────────────────────────────────────────────────

@router.post("/pdf-rotate")
def pdf_rotate(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    angle: int = Form(default=90),
    pages: str = Form(default=""),
):
    angle = clean_param(angle, 90, int)
    pages = clean_param(pages, "", str)
    if angle not in (90, 180, 270, -90, -180, -270):
        raise HTTPException(status_code=400, detail="Angle must be a multiple of 90 (e.g. 90, 180, 270, -90).")

    in_path = get_file_or_url(file, url, suffix=".pdf")
    reader = _safe_reader(in_path)
    total = len(reader.pages)

    target_set = set(_parse_page_indices_ordered(pages, total)) if pages.strip() else set(range(total))
    if not target_set:
        raise HTTPException(status_code=400, detail="No valid pages selected.")

    writer = PdfWriter()
    for idx, page in enumerate(reader.pages):
        if idx in target_set:
            page.rotate(angle)
        writer.add_page(page)

    if reader.metadata:
        writer.add_metadata(reader.metadata)

    out_name = f"rotated_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "rotatedPages": len(target_set)}


# ─── 2. REORDER PDF PAGES ─────────────────────────────────────────────────────

@router.post("/pdf-reorder")
def pdf_reorder(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    pdfToken: Optional[str] = Form(default=None),
    order: str = Form(default=""),
):
    order = clean_param(order, "", str)
    if not order.strip():
        raise HTTPException(status_code=400, detail="Please specify the new page order (e.g. 3,1,2).")

    in_path = _resolve_pdf_input(file, url, pdfToken)
    reader = _safe_reader(in_path)
    total = len(reader.pages)
    indices = _parse_page_indices_ordered(order, total)
    if not indices:
        raise HTTPException(status_code=400, detail="No valid page indices provided.")

    writer = PdfWriter()
    for idx in indices:
        writer.add_page(reader.pages[idx])

    if reader.metadata:
        writer.add_metadata(reader.metadata)

    out_name = f"reordered_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "pageCount": len(indices)}


# ─── 3. EXTRACT PDF PAGES ─────────────────────────────────────────────────────

@router.post("/pdf-extract-pages")
def pdf_extract_pages(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    pdfToken: Optional[str] = Form(default=None),
    pages: str = Form(default=""),
    output_mode: str = Form(default="single"),
):
    pages = clean_param(pages, "", str)
    output_mode = clean_param(output_mode, "single", str)
    if not pages.strip():
        raise HTTPException(status_code=400, detail="Specify pages to extract (e.g. 1-3,5).")

    in_path = _resolve_pdf_input(file, url, pdfToken)
    reader = _safe_reader(in_path)
    total = len(reader.pages)
    indices = _parse_page_indices_ordered(pages, total)
    if not indices:
        raise HTTPException(status_code=400, detail="No matching pages found to extract.")

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    if output_mode == "zip":
        zip_name = f"extracted_{uuid.uuid4().hex[:8]}_AllTools.zip"
        zip_path = os.path.join(UPLOAD_DIR, zip_name)
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for idx in indices:
                w = PdfWriter()
                w.add_page(reader.pages[idx])
                buf = io.BytesIO()
                w.write(buf)
                zf.writestr(f"page_{idx + 1}.pdf", buf.getvalue())
        return {"success": True, "downloadUrl": f"/uploads/{zip_name}", "extractedPages": len(indices)}

    writer = PdfWriter()
    for idx in indices:
        writer.add_page(reader.pages[idx])
    if reader.metadata:
        writer.add_metadata(reader.metadata)

    out_name = f"extracted_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "extractedPages": len(indices)}


# ─── 4. ADD PAGE NUMBERS ──────────────────────────────────────────────────────

@router.post("/pdf-page-numbers")
def pdf_add_page_numbers(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    position: str = Form(default="bottom-center"),
    start_number: int = Form(default=1),
    format_str: str = Form(default="Page {n} of {total}"),
    font_size: int = Form(default=10),
):
    position = clean_param(position, "bottom-center", str)
    start_number = clean_param(start_number, 1, int)
    format_str = clean_param(format_str, "Page {n} of {total}", str)
    font_size = max(6, min(36, clean_param(font_size, 10, int)))

    in_path = get_file_or_url(file, url, suffix=".pdf")
    reader = _safe_reader(in_path)
    total = len(reader.pages)
    writer = PdfWriter()

    for idx, page in enumerate(reader.pages):
        w = float(page.mediabox.width)
        h = float(page.mediabox.height)
        n_display = start_number + idx
        total_display = start_number + total - 1
        label = format_str.replace("{n}", str(n_display)).replace("{total}", str(total_display))

        packet = io.BytesIO()
        c = canvas.Canvas(packet, pagesize=(w, h))
        c.setFont("Helvetica", font_size)
        c.setFillColorRGB(0.2, 0.2, 0.25)

        margin_x = 36
        margin_y = 24
        y = h - margin_y - font_size if position.startswith("top") else margin_y

        if position.endswith("left"):
            c.drawString(margin_x, y, label)
        elif position.endswith("right"):
            c.drawRightString(w - margin_x, y, label)
        else:
            c.drawCentredString(w / 2.0, y, label)

        c.save()
        packet.seek(0)
        overlay_reader = PdfReader(packet)
        page.merge_page(overlay_reader.pages[0])
        writer.add_page(page)

    if reader.metadata:
        writer.add_metadata(reader.metadata)

    out_name = f"numbered_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "pageCount": total}


# ─── 5. ADD PDF WATERMARK ─────────────────────────────────────────────────────

@router.post("/pdf-watermark")
def pdf_watermark(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    text: str = Form(default="CONFIDENTIAL"),
    opacity: float = Form(default=0.25),
    angle: float = Form(default=45.0),
    font_size: int = Form(default=48),
    color: str = Form(default="#4F46E5"),
):
    text = clean_param(text, "", str)
    if not text.strip():
        raise HTTPException(status_code=400, detail="Watermark text cannot be empty.")
    opacity = max(0.05, min(1.0, clean_param(opacity, 0.25, float)))
    angle = max(-90.0, min(90.0, clean_param(angle, 45.0, float)))
    font_size = max(10, min(120, clean_param(font_size, 48, int)))
    color = clean_param(color, "#4F46E5", str)

    try:
        fill_color = HexColor(color)
    except Exception:
        fill_color = HexColor("#4F46E5")

    in_path = get_file_or_url(file, url, suffix=".pdf")
    reader = _safe_reader(in_path)
    writer = PdfWriter()

    for page in reader.pages:
        w = float(page.mediabox.width)
        h = float(page.mediabox.height)

        packet = io.BytesIO()
        c = canvas.Canvas(packet, pagesize=(w, h))
        c.saveState()
        c.setFillColor(fill_color)
        if hasattr(c, "setFillAlpha"):
            c.setFillAlpha(opacity)
        c.setFont("Helvetica-Bold", font_size)
        c.translate(w / 2.0, h / 2.0)
        c.rotate(angle)
        c.drawCentredString(0, 0, text)
        c.restoreState()
        c.save()

        packet.seek(0)
        overlay_reader = PdfReader(packet)
        page.merge_page(overlay_reader.pages[0])
        writer.add_page(page)

    if reader.metadata:
        writer.add_metadata(reader.metadata)

    out_name = f"watermarked_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "pageCount": len(reader.pages)}


# ─── 6. PDF METADATA VIEWER ───────────────────────────────────────────────────

@router.post("/pdf-metadata-viewer")
def pdf_metadata_viewer(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
):
    in_path = get_file_or_url(file, url, suffix=".pdf")
    reader = PdfReader(in_path)
    raw_meta = reader.metadata or {}
    metadata = {}
    for k, v in raw_meta.items():
        clean_k = str(k).lstrip("/")
        metadata[clean_k] = str(v) if v is not None else ""

    page_sizes = []
    if not reader.is_encrypted:
        for idx, p in enumerate(reader.pages[:20]):
            page_sizes.append({
                "page": idx + 1,
                "widthPt": round(float(p.mediabox.width), 2),
                "heightPt": round(float(p.mediabox.height), 2),
            })

    return {
        "success": True,
        "pageCount": len(reader.pages) if not reader.is_encrypted else None,
        "isEncrypted": reader.is_encrypted,
        "fileSizeBytes": os.path.getsize(in_path),
        "metadata": metadata,
        "pageSizes": page_sizes,
    }


# ─── 7. PDF TO PNG ────────────────────────────────────────────────────────────

@router.post("/pdf-to-png")
def pdf_to_png(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    dpi: int = Form(default=144),
):
    try:
        import fitz
    except ImportError:
        raise HTTPException(status_code=503, detail="PyMuPDF is required for PDF to PNG rendering.")

    dpi = max(72, min(300, clean_param(dpi, 144, int)))
    scale = dpi / 72.0
    in_path = get_file_or_url(file, url, suffix=".pdf")
    doc = fitz.open(in_path)

    if len(doc) == 0:
        doc.close()
        raise HTTPException(status_code=400, detail="PDF has no pages.")

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    image_paths = []
    mat = fitz.Matrix(scale, scale)
    for i, page in enumerate(doc):
        pix = page.get_pixmap(matrix=mat, alpha=False)
        img_name = f"{uuid.uuid4().hex}_page_{i + 1}.png"
        img_path = os.path.join(UPLOAD_DIR, img_name)
        pix.save(img_path)
        image_paths.append((img_name, img_path))
    doc.close()

    if len(image_paths) == 1:
        return {"success": True, "downloadUrl": f"/uploads/{image_paths[0][0]}", "pageCount": 1}

    zip_name = f"pdf_png_{uuid.uuid4().hex[:8]}_AllTools.zip"
    zip_path = os.path.join(UPLOAD_DIR, zip_name)
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for img_name, img_path in image_paths:
            zf.write(img_path, arcname=img_name)

    return {"success": True, "downloadUrl": f"/uploads/{zip_name}", "pageCount": len(image_paths)}


# ─── 8. COMPARE PDF FILES ─────────────────────────────────────────────────────

@router.post("/pdf-compare")
def pdf_compare(files: List[UploadFile] = File(...)):
    if not files or len(files) != 2:
        raise HTTPException(status_code=400, detail="Please upload exactly 2 PDF files to compare.")

    p1 = save_upload(files[0], suffix=".pdf")
    p2 = save_upload(files[1], suffix=".pdf")
    r1 = _safe_reader(p1)
    r2 = _safe_reader(p2)

    text1_pages = [(p.extract_text() or "").splitlines() for p in r1.pages]
    text2_pages = [(p.extract_text() or "").splitlines() for p in r2.pages]

    max_pages = max(len(text1_pages), len(text2_pages))
    identical_pages = 0
    changed_pages = []
    full_diff_lines = [
        f"Comparing: {files[0].filename} ({len(text1_pages)} pages) vs {files[1].filename} ({len(text2_pages)} pages)",
        "=" * 70,
    ]

    for i in range(max_pages):
        l1 = text1_pages[i] if i < len(text1_pages) else []
        l2 = text2_pages[i] if i < len(text2_pages) else []
        if l1 == l2:
            identical_pages += 1
        else:
            diff = list(
                difflib.unified_diff(
                    l1, l2,
                    fromfile=f"{files[0].filename} (Page {i + 1})",
                    tofile=f"{files[1].filename} (Page {i + 1})",
                    lineterm="",
                )
            )
            changed_pages.append({
                "page": i + 1,
                "diffPreview": "\n".join(diff[:80]),
            })
            full_diff_lines.append(f"\n--- Page {i + 1} ---")
            full_diff_lines.extend(diff)

    out_name = f"pdf_diff_{uuid.uuid4().hex[:8]}_AllTools.txt"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(full_diff_lines))

    return {
        "success": True,
        "identical": len(changed_pages) == 0 and len(text1_pages) == len(text2_pages),
        "totalPagesA": len(text1_pages),
        "totalPagesB": len(text2_pages),
        "identicalPages": identical_pages,
        "changedPagesCount": len(changed_pages),
        "changedPages": changed_pages[:20],
        "downloadUrl": f"/uploads/{out_name}",
    }


# ─── 9. PDF PAGE COUNTER ──────────────────────────────────────────────────────

@router.post("/pdf-page-counter")
def pdf_page_counter(
    files: Optional[List[UploadFile]] = File(default=None),
    url: Optional[str] = Form(default=None),
):
    results = []
    total_pages = 0

    if files and any(f.filename for f in files):
        for f in files:
            if not f.filename:
                continue
            path = save_upload(f, suffix=".pdf")
            try:
                reader = PdfReader(path)
                encrypted = reader.is_encrypted
                pages = len(reader.pages) if not encrypted else 0
                total_pages += pages
                results.append({
                    "filename": f.filename,
                    "pages": pages,
                    "encrypted": encrypted,
                    "sizeBytes": os.path.getsize(path),
                })
            except Exception as e:
                results.append({
                    "filename": f.filename,
                    "pages": 0,
                    "error": str(e),
                    "sizeBytes": os.path.getsize(path),
                })
    elif url and url.strip():
        path = get_file_or_url(None, url, suffix=".pdf")
        reader = PdfReader(path)
        encrypted = reader.is_encrypted
        pages = len(reader.pages) if not encrypted else 0
        total_pages = pages
        results.append({
            "filename": os.path.basename(path),
            "pages": pages,
            "encrypted": encrypted,
            "sizeBytes": os.path.getsize(path),
        })
    else:
        raise HTTPException(status_code=400, detail="Upload one or more PDF files or provide a URL.")

    return {
        "success": True,
        "totalFiles": len(results),
        "totalPages": total_pages,
        "files": results,
    }


# ─── 10. PDF METADATA EDITOR ──────────────────────────────────────────────────

@router.post("/pdf-metadata-editor")
def pdf_metadata_editor(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    title: str = Form(default=""),
    author: str = Form(default=""),
    subject: str = Form(default=""),
    keywords: str = Form(default=""),
    creator: str = Form(default=""),
    clear_existing: bool = Form(default=False),
):
    in_path = get_file_or_url(file, url, suffix=".pdf")
    reader = _safe_reader(in_path)
    writer = PdfWriter()

    for page in reader.pages:
        writer.add_page(page)

    new_meta = {}
    if not clear_existing and reader.metadata:
        for k, v in reader.metadata.items():
            if v is not None:
                new_meta[str(k)] = str(v)

    updates = {
        "/Title": clean_param(title, "", str),
        "/Author": clean_param(author, "", str),
        "/Subject": clean_param(subject, "", str),
        "/Keywords": clean_param(keywords, "", str),
        "/Creator": clean_param(creator, "", str),
    }
    for k, v in updates.items():
        if v.strip():
            new_meta[k] = v.strip()

    if new_meta:
        writer.add_metadata(new_meta)

    out_name = f"metadata_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {
        "success": True,
        "downloadUrl": f"/uploads/{out_name}",
        "updatedMetadata": {k.lstrip("/"): v for k, v in new_meta.items()},
    }
