"""
PDF Editing & Advanced Stirling-PDF Utilities:
- POST /api/convert/pdf-redact          Permanent text/regex/region redaction
- POST /api/convert/pdf-sanitize        Strip JavaScript, embedded files, URI links, metadata
- POST /api/convert/pdf-crop            Crop margins / CropBox across pages
- POST /api/convert/pdf-nup             Multi-page N-Up layout (2, 4, 6, 9 pages/sheet)
- POST /api/convert/pdf-booklet         Saddle-stitch 2-up booklet imposition
- POST /api/convert/pdf-overlay         Overlay/underlay stamp or letterhead PDF
- POST /api/convert/pdf-extract-images  Extract embedded raster images as ZIP
- POST /api/convert/pdf-resize          Resize/scale PDF pages to A4, Letter, Legal, A3, A5, or %
- POST /api/convert/pdf-grayscale       Convert PDF to Grayscale or high-contrast B&W
- POST /api/convert/pdf-inspector       Full structural, font, form, permission & JS audit
- POST /api/convert/pdf-to-text         Extract reading-order plain text or Markdown
- POST /api/convert/pdf-blank-pages     Insert blank pages or auto-detect & remove blank pages
"""
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pypdf import PdfReader, PdfWriter, Transformation
from pypdf.generic import ArrayObject, NameObject, RectangleObject
from PIL import Image
import pymupdf as fitz
import io
import json
import os
import re
import uuid
import zipfile
from typing import List, Optional, Tuple
from app.utils import get_file_or_url, save_upload, clean_param

router = APIRouter()
UPLOAD_DIR = "uploads"

PAPER_SIZES_PT = {
    "a4": (595.28, 841.89),
    "letter": (612.0, 792.0),
    "legal": (612.0, 1008.0),
    "a3": (841.89, 1190.55),
    "a5": (419.53, 595.28),
}


def _hex_to_rgb01(hex_color: str) -> Tuple[float, float, float]:
    h = (hex_color or "#000000").strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return (0.0, 0.0, 0.0)
    try:
        r = int(h[0:2], 16) / 255.0
        g = int(h[2:4], 16) / 255.0
        b = int(h[4:6], 16) / 255.0
        return (r, g, b)
    except ValueError:
        return (0.0, 0.0, 0.0)


def _parse_page_indices(page_str: str, total: int) -> List[int]:
    if not page_str or not page_str.strip():
        return list(range(total))
    indices: List[int] = []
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
                indices.append(p - 1)
        elif part.isdigit():
            p = int(part)
            if p < 1 or p > total:
                raise HTTPException(status_code=400, detail=f"Page {p} out of bounds (1..{total}).")
            indices.append(p - 1)
        else:
            raise HTTPException(status_code=400, detail=f"Invalid page number: '{part}'")
    return indices


# ─── 1. REDACT PDF ────────────────────────────────────────────────────────────

@router.post("/pdf-redact")
def pdf_redact(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    terms: str = Form(default=""),
    redact_emails: bool = Form(default=False),
    redact_phones: bool = Form(default=False),
    rects_json: str = Form(default="[]"),
    fill_color: str = Form(default="#000000"),
):
    """Permanently redact matching words, PII patterns, or custom normalized rectangles."""
    terms = clean_param(terms, "", str)
    rects_json = clean_param(rects_json, "[]", str)
    fill_color = clean_param(fill_color, "#000000", str)

    in_path = get_file_or_url(file, url, suffix=".pdf")
    try:
        doc = fitz.open(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not open PDF: {str(e)}")

    if doc.is_encrypted:
        doc.close()
        raise HTTPException(status_code=400, detail="PDF is encrypted. Unlock it first.")
    if len(doc) == 0:
        doc.close()
        raise HTTPException(status_code=400, detail="PDF has no pages.")

    try:
        custom_rects = json.loads(rects_json) if rects_json.strip() else []
    except json.JSONDecodeError:
        doc.close()
        raise HTTPException(status_code=400, detail="Invalid redaction box JSON.")

    term_list = [t.strip() for t in re.split(r"[\r\n,]+", terms) if t.strip()]
    if not term_list and not redact_emails and not redact_phones and not custom_rects:
        doc.close()
        raise HTTPException(
            status_code=400,
            detail="Provide search terms, enable email/phone redaction, or draw redaction boxes.",
        )

    rgb = _hex_to_rgb01(fill_color)
    email_re = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
    phone_re = re.compile(r"(?:\+?\d[\d\s().-]{7,}\d)")

    redacted_count = 0
    for idx, page in enumerate(doc):
        page_hits = 0
        for t in term_list:
            for rect in page.search_for(t):
                page.add_redact_annot(rect, fill=rgb)
                page_hits += 1

        if redact_emails or redact_phones:
            page_text = page.get_text("text")
            found_pii = set()
            if redact_emails:
                found_pii.update(email_re.findall(page_text))
            if redact_phones:
                for ph in phone_re.findall(page_text):
                    digits = re.sub(r"\D", "", ph)
                    if 7 <= len(digits) <= 15:
                        found_pii.add(ph.strip())
            for match_str in found_pii:
                for rect in page.search_for(match_str):
                    page.add_redact_annot(rect, fill=rgb)
                    page_hits += 1

        for box in custom_rects:
            if int(box.get("page", 0)) == idx + 1:
                pr = page.rect
                x0 = float(box.get("x", 0)) * pr.width
                y0 = float(box.get("y", 0)) * pr.height
                x1 = x0 + float(box.get("w", 0)) * pr.width
                y1 = y0 + float(box.get("h", 0)) * pr.height
                if x1 > x0 and y1 > y0:
                    page.add_redact_annot(fitz.Rect(x0, y0, x1, y1), fill=rgb)
                    page_hits += 1

        if page_hits > 0:
            page.apply_redactions()
            redacted_count += page_hits

    out_name = f"redacted_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    doc.save(out_path, garbage=4, deflate=True)
    doc.close()

    return {
        "success": True,
        "downloadUrl": f"/uploads/{out_name}",
        "redactedCount": redacted_count,
    }


# ─── 2. SANITIZE / SCRUB PDF ─────────────────────────────────────────────────

@router.post("/pdf-sanitize")
def pdf_sanitize(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    strip_metadata: bool = Form(default=True),
    strip_js: bool = Form(default=True),
    strip_links: bool = Form(default=True),
    strip_annotations: bool = Form(default=False),
    strip_embedded: bool = Form(default=True),
):
    """Scrub JavaScript, OpenAction/AA triggers, URI links, embedded files, and metadata."""
    in_path = get_file_or_url(file, url, suffix=".pdf")
    try:
        reader = PdfReader(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")

    if reader.is_encrypted:
        raise HTTPException(status_code=400, detail="PDF is encrypted. Unlock it first.")

    writer = PdfWriter()
    removed = {"javascript": 0, "links": 0, "annotations": 0, "embeddedFiles": 0, "metadata": False}

    for page in reader.pages:
        writer.add_page(page)

    for wpage in writer.pages:
        if strip_js and "/AA" in wpage:
            del wpage["/AA"]
            removed["javascript"] += 1
        if "/Annots" in wpage:
            annots = wpage.get("/Annots")
            if hasattr(annots, "__iter__"):
                kept = []
                for ref in annots:
                    obj = ref.get_object() if hasattr(ref, "get_object") else ref
                    subtype = str(obj.get("/Subtype", "")) if hasattr(obj, "get") else ""
                    if strip_annotations:
                        removed["annotations"] += 1
                        continue
                    if strip_links and subtype == "/Link":
                        removed["links"] += 1
                        continue
                    if strip_js and hasattr(obj, "get") and ("/AA" in obj or "/JS" in obj or "/JavaScript" in obj):
                        removed["javascript"] += 1
                        continue
                    kept.append(ref)
                if kept:
                    wpage[NameObject("/Annots")] = ArrayObject(kept)
                else:
                    del wpage["/Annots"]

    root = writer._root_object
    if strip_js:
        for key in ("/OpenAction", "/AA", "/AcroForm"):
            if key in root and key != "/AcroForm":
                del root[key]
                removed["javascript"] += 1
        if "/Names" in root:
            names_obj = root["/Names"].get_object()
            if "/JavaScript" in names_obj:
                del names_obj["/JavaScript"]
                removed["javascript"] += 1
            if strip_embedded and "/EmbeddedFiles" in names_obj:
                del names_obj["/EmbeddedFiles"]
                removed["embeddedFiles"] += 1

    if strip_embedded and "/Names" in root:
        names_obj = root["/Names"].get_object()
        if "/EmbeddedFiles" in names_obj:
            del names_obj["/EmbeddedFiles"]
            removed["embeddedFiles"] += 1

    if strip_metadata:
        if "/Metadata" in root:
            del root["/Metadata"]
        writer.add_metadata({"/Producer": "AllTools Sanitizer"})
        removed["metadata"] = True
    elif reader.metadata:
        writer.add_metadata(reader.metadata)

    out_name = f"sanitized_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {
        "success": True,
        "downloadUrl": f"/uploads/{out_name}",
        "removed": removed,
    }


# ─── 3. CROP PDF ─────────────────────────────────────────────────────────────

@router.post("/pdf-crop")
def pdf_crop(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    left: float = Form(default=0.0),
    right: float = Form(default=0.0),
    top: float = Form(default=0.0),
    bottom: float = Form(default=0.0),
    unit: str = Form(default="pt"),
    pages: str = Form(default=""),
):
    """Trim page margins in points (pt) or percentages (%) across selected or all pages."""
    unit = clean_param(unit, "pt", str).lower()
    pages = clean_param(pages, "", str)
    in_path = get_file_or_url(file, url, suffix=".pdf")

    try:
        reader = PdfReader(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")
    if reader.is_encrypted:
        raise HTTPException(status_code=400, detail="PDF is encrypted. Unlock it first.")

    total = len(reader.pages)
    target_set = set(_parse_page_indices(pages, total))
    writer = PdfWriter()

    for idx, page in enumerate(reader.pages):
        if idx in target_set:
            mb = page.mediabox
            llx, lly = float(mb.lower_left[0]), float(mb.lower_left[1])
            urx, ury = float(mb.upper_right[0]), float(mb.upper_right[1])
            w, h = urx - llx, ury - lly

            if unit == "percent":
                cl = w * max(0.0, min(left, 45.0)) / 100.0
                cr = w * max(0.0, min(right, 45.0)) / 100.0
                ct = h * max(0.0, min(top, 45.0)) / 100.0
                cb = h * max(0.0, min(bottom, 45.0)) / 100.0
            else:
                cl, cr, ct, cb = max(0.0, left), max(0.0, right), max(0.0, top), max(0.0, bottom)

            nllx, nlly = llx + cl, lly + cb
            nurx, nury = urx - cr, ury - ct
            if nurx - nllx < 10 or nury - nlly < 10:
                raise HTTPException(status_code=400, detail="Crop margins exceed page dimensions.")
            box = RectangleObject((nllx, nlly, nurx, nury))
            page.mediabox = box
            page.cropbox = box
        writer.add_page(page)

    out_name = f"cropped_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "croppedPages": len(target_set)}


# ─── 4. N-UP / MULTI-PAGE LAYOUT ─────────────────────────────────────────────

def _compose_nup_sheet(writer: PdfWriter, src_pages: List[object], cols: int, rows: int, sheet_w: float, sheet_h: float):
    dest = writer.add_blank_page(width=sheet_w, height=sheet_h)
    cell_w = sheet_w / cols
    cell_h = sheet_h / rows
    padding = 8.0

    for idx, sp in enumerate(src_pages):
        if sp is None:
            continue
        col = idx % cols
        row = idx // cols
        mb = sp.mediabox
        pw = max(1.0, float(mb.width))
        ph = max(1.0, float(mb.height))
        avail_w = max(10.0, cell_w - padding * 2)
        avail_h = max(10.0, cell_h - padding * 2)
        scale = min(avail_w / pw, avail_h / ph)

        draw_w = pw * scale
        draw_h = ph * scale
        tx = col * cell_w + (cell_w - draw_w) / 2.0 - float(mb.lower_left[0]) * scale
        ty = (rows - 1 - row) * cell_h + (cell_h - draw_h) / 2.0 - float(mb.lower_left[1]) * scale

        dest.merge_transformed_page(sp, Transformation().scale(scale, scale).translate(tx, ty))


@router.post("/pdf-nup")
def pdf_nup(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    pages_per_sheet: int = Form(default=2),
    orientation: str = Form(default="auto"),
):
    """Arrange 2, 4, 6, or 9 PDF pages onto each output sheet."""
    pages_per_sheet = clean_param(pages_per_sheet, 2, int)
    orientation = clean_param(orientation, "auto", str).lower()

    grids = {
        2: (2, 1, True),
        4: (2, 2, False),
        6: (3, 2, True),
        9: (3, 3, False),
    }
    if pages_per_sheet not in grids:
        raise HTTPException(status_code=400, detail="pages_per_sheet must be 2, 4, 6, or 9.")

    cols, rows, auto_landscape = grids[pages_per_sheet]
    if orientation == "landscape" or (orientation == "auto" and auto_landscape):
        sheet_w, sheet_h = 841.89, 595.28
    else:
        sheet_w, sheet_h = 595.28, 841.89

    in_path = get_file_or_url(file, url, suffix=".pdf")
    try:
        reader = PdfReader(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")
    if reader.is_encrypted or len(reader.pages) == 0:
        raise HTTPException(status_code=400, detail="PDF must be unlocked and non-empty.")

    writer = PdfWriter()
    pages_list = list(reader.pages)
    for start in range(0, len(pages_list), pages_per_sheet):
        chunk = pages_list[start : start + pages_per_sheet]
        _compose_nup_sheet(writer, chunk, cols, rows, sheet_w, sheet_h)

    out_name = f"nup_{pages_per_sheet}up_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {
        "success": True,
        "downloadUrl": f"/uploads/{out_name}",
        "outputPages": len(writer.pages),
        "inputPages": len(pages_list),
    }


# ─── 5. BOOKLET PDF MAKER ────────────────────────────────────────────────────

@router.post("/pdf-booklet")
def pdf_booklet(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    right_to_left: bool = Form(default=False),
):
    """Impose PDF pages 2-up in saddle-stitch booklet order (padded to multiple of 4)."""
    in_path = get_file_or_url(file, url, suffix=".pdf")
    try:
        reader = PdfReader(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")
    if reader.is_encrypted or len(reader.pages) == 0:
        raise HTTPException(status_code=400, detail="PDF must be unlocked and non-empty.")

    pages_list: List[Optional[object]] = list(reader.pages)
    orig_count = len(pages_list)
    padded_total = ((orig_count + 3) // 4) * 4
    while len(pages_list) < padded_total:
        pages_list.append(None)

    writer = PdfWriter()
    sheet_w, sheet_h = 841.89, 595.28
    half = padded_total // 4

    for k in range(half):
        p_back_left = pages_list[padded_total - 1 - 2 * k]
        p_front_right = pages_list[2 * k]
        front_pair = [p_front_right, p_back_left] if right_to_left else [p_back_left, p_front_right]
        _compose_nup_sheet(writer, front_pair, 2, 1, sheet_w, sheet_h)

        p_inside_left = pages_list[2 * k + 1]
        p_inside_right = pages_list[padded_total - 2 - 2 * k]
        back_pair = [p_inside_right, p_inside_left] if right_to_left else [p_inside_left, p_inside_right]
        _compose_nup_sheet(writer, back_pair, 2, 1, sheet_w, sheet_h)

    out_name = f"booklet_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {
        "success": True,
        "downloadUrl": f"/uploads/{out_name}",
        "originalPages": orig_count,
        "bookletSheets": len(writer.pages),
    }


# ─── 6. OVERLAY / STAMP PDF ──────────────────────────────────────────────────

@router.post("/pdf-overlay")
def pdf_overlay(
    file: UploadFile = File(...),
    overlay_file: UploadFile = File(...),
    mode: str = Form(default="repeat"),
    position: str = Form(default="over"),
):
    """Overlay or underlay a second PDF (watermark, letterhead, or stamp) onto a base PDF."""
    mode = clean_param(mode, "repeat", str).lower()
    position = clean_param(position, "over", str).lower()
    base_path = save_upload(file, suffix=".pdf")
    over_path = save_upload(overlay_file, suffix=".pdf")

    try:
        base_reader = PdfReader(base_path)
        over_reader = PdfReader(over_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF input: {str(e)}")

    if base_reader.is_encrypted or over_reader.is_encrypted:
        raise HTTPException(status_code=400, detail="Encrypted PDFs must be unlocked first.")
    if len(base_reader.pages) == 0 or len(over_reader.pages) == 0:
        raise HTTPException(status_code=400, detail="Both PDFs must contain at least one page.")

    writer = PdfWriter()
    put_over = position != "under"
    n_over = len(over_reader.pages)

    for idx, bpage in enumerate(base_reader.pages):
        should_apply = mode != "first_only" or idx == 0
        if should_apply:
            opage = over_reader.pages[idx % n_over] if mode == "repeat" else (
                over_reader.pages[idx] if idx < n_over else None
            )
            if opage is not None:
                bw, bh = float(bpage.mediabox.width), float(bpage.mediabox.height)
                ow, oh = max(1.0, float(opage.mediabox.width)), max(1.0, float(opage.mediabox.height))
                sx, sy = bw / ow, bh / oh
                if put_over:
                    bpage.merge_transformed_page(opage, Transformation().scale(sx, sy), over=True)
                else:
                    blank = writer.add_blank_page(width=bw, height=bh)
                    blank.merge_transformed_page(opage, Transformation().scale(sx, sy), over=True)
                    blank.merge_page(bpage, over=True)
                    continue
        writer.add_page(bpage)

    out_name = f"overlaid_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "pageCount": len(writer.pages)}


# ─── 7. EXTRACT IMAGES FROM PDF ──────────────────────────────────────────────

@router.post("/pdf-extract-images")
def pdf_extract_images(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
):
    """Extract all embedded raster images from a PDF into a downloadable ZIP (or image if 1)."""
    in_path = get_file_or_url(file, url, suffix=".pdf")
    try:
        doc = fitz.open(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not open PDF: {str(e)}")

    if doc.is_encrypted:
        doc.close()
        raise HTTPException(status_code=400, detail="PDF is encrypted. Unlock it first.")

    seen_xrefs = set()
    extracted = []
    for page_idx, page in enumerate(doc):
        for img_info in page.get_images(full=True):
            xref = img_info[0]
            if xref in seen_xrefs:
                continue
            seen_xrefs.add(xref)
            base_img = doc.extract_image(xref)
            if not base_img or not base_img.get("image"):
                continue
            ext = base_img.get("ext", "png")
            fname = f"p{page_idx + 1}_img_{len(extracted) + 1}.{ext}"
            fpath = os.path.join(UPLOAD_DIR, f"{uuid.uuid4().hex[:8]}_{fname}")
            with open(fpath, "wb") as f:
                f.write(base_img["image"])
            extracted.append((fname, fpath, base_img.get("width"), base_img.get("height")))

    doc.close()
    if not extracted:
        raise HTTPException(status_code=404, detail="No embedded raster images found inside this PDF.")

    zip_name = f"pdf_extracted_images_{uuid.uuid4().hex[:8]}_AllTools.zip"
    zip_path = os.path.join(UPLOAD_DIR, zip_name)
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for fname, fpath, _, _ in extracted:
            zf.write(fpath, arcname=fname)

    return {
        "success": True,
        "downloadUrl": f"/uploads/{zip_name}",
        "imageCount": len(extracted),
        "images": [{"name": fn, "width": w, "height": h} for fn, _, w, h in extracted[:30]],
    }


# ─── 8. RESIZE / SCALE PDF PAGES ─────────────────────────────────────────────

@router.post("/pdf-resize")
def pdf_resize(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    page_size: str = Form(default="a4"),
    scale_pct: float = Form(default=100.0),
    orientation: str = Form(default="portrait"),
):
    """Resize PDF pages to A4, Letter, Legal, A3, A5, or custom percentage scaling."""
    page_size = clean_param(page_size, "a4", str).lower()
    orientation = clean_param(orientation, "portrait", str).lower()
    scale_pct = max(10.0, min(400.0, clean_param(scale_pct, 100.0, float)))

    in_path = get_file_or_url(file, url, suffix=".pdf")
    try:
        reader = PdfReader(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")
    if reader.is_encrypted or len(reader.pages) == 0:
        raise HTTPException(status_code=400, detail="PDF must be unlocked and non-empty.")

    writer = PdfWriter()
    for page in reader.pages:
        mb = page.mediabox
        pw, ph = max(1.0, float(mb.width)), max(1.0, float(mb.height))
        if page_size == "scale":
            factor = scale_pct / 100.0
            tw, th = pw * factor, ph * factor
            dest = writer.add_blank_page(width=tw, height=th)
            dest.merge_transformed_page(
                page,
                Transformation()
                .translate(-float(mb.lower_left[0]), -float(mb.lower_left[1]))
                .scale(factor, factor),
            )
        else:
            if page_size not in PAPER_SIZES_PT:
                raise HTTPException(status_code=400, detail=f"Unsupported paper size: {page_size}")
            tw, th = PAPER_SIZES_PT[page_size]
            if orientation == "landscape":
                tw, th = max(tw, th), min(tw, th)
            elif orientation == "auto" and pw > ph:
                tw, th = max(tw, th), min(tw, th)

            factor = min(tw / pw, th / ph)
            tx = (tw - pw * factor) / 2.0 - float(mb.lower_left[0]) * factor
            ty = (th - ph * factor) / 2.0 - float(mb.lower_left[1]) * factor
            dest = writer.add_blank_page(width=tw, height=th)
            dest.merge_transformed_page(page, Transformation().scale(factor, factor).translate(tx, ty))

    out_name = f"resized_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "pageCount": len(writer.pages)}


# ─── 9. GRAYSCALE / B&W PDF ──────────────────────────────────────────────────

@router.post("/pdf-grayscale")
def pdf_grayscale(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    mode: str = Form(default="grayscale"),
    dpi: int = Form(default=150),
):
    """Convert color PDF pages into grayscale or high-contrast black-and-white."""
    mode = clean_param(mode, "grayscale", str).lower()
    dpi = max(72, min(300, clean_param(dpi, 150, int)))
    in_path = get_file_or_url(file, url, suffix=".pdf")

    try:
        doc = fitz.open(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")
    if doc.is_encrypted or len(doc) == 0:
        doc.close()
        raise HTTPException(status_code=400, detail="PDF must be unlocked and non-empty.")

    scale = dpi / 72.0
    pil_pages = []
    for page in doc:
        pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csGRAY)
        img = Image.frombytes("L", (pix.width, pix.height), pix.samples)
        if mode == "bw":
            img = img.point(lambda p: 255 if p > 145 else 0, mode="1").convert("L")
        pil_pages.append(img)
    doc.close()

    out_name = f"grayscale_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    pil_pages[0].save(
        out_path,
        format="PDF",
        resolution=float(dpi),
        save_all=True,
        append_images=pil_pages[1:],
    )

    return {"success": True, "downloadUrl": f"/uploads/{out_name}", "pageCount": len(pil_pages)}


# ─── 10. FULL PDF INSPECTOR ──────────────────────────────────────────────────

@router.post("/pdf-inspector")
def pdf_inspector(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
):
    """Return full structural audit: version, encryption, fonts, forms, JS, images, page sizes."""
    in_path = get_file_or_url(file, url, suffix=".pdf")
    size_bytes = os.path.getsize(in_path)

    try:
        doc = fitz.open(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")

    fonts = set()
    total_annots = 0
    total_images = 0
    total_links = 0
    pages_info = []
    widget_fields = []

    for i, page in enumerate(doc):
        r = page.rect
        if i < 50:
            pages_info.append({
                "page": i + 1,
                "widthPt": round(r.width, 1),
                "heightPt": round(r.height, 1),
                "widthIn": round(r.width / 72.0, 2),
                "heightIn": round(r.height / 72.0, 2),
                "rotation": page.rotation,
            })
        for f in page.get_fonts():
            if len(f) >= 4 and f[3]:
                fonts.add(f[3])
        total_images += len(page.get_images(full=False))
        total_links += len(page.get_links())
        for annot in (page.annots() or []):
            total_annots += 1
        for w in (page.widgets() or []):
            widget_fields.append({"page": i + 1, "name": w.field_name, "type": w.field_type_string})

    emb_count = doc.embfile_count()
    meta = dict(doc.metadata or {})
    is_encrypted = doc.is_encrypted
    page_count = len(doc)
    doc.close()

    has_js = False
    try:
        reader = PdfReader(in_path)
        pdf_header = reader.pdf_header
        if not is_encrypted:
            root = reader.trailer.get("/Root", {})
            root_obj = root.get_object() if hasattr(root, "get_object") else root
            if "/OpenAction" in root_obj or "/AA" in root_obj:
                has_js = True
            elif "/Names" in root_obj and "/JavaScript" in root_obj["/Names"].get_object():
                has_js = True
    except Exception:
        pdf_header = "Unknown"

    return {
        "success": True,
        "summary": {
            "pdfVersion": pdf_header,
            "fileSizeBytes": size_bytes,
            "fileSizeKB": round(size_bytes / 1024.0, 2),
            "pageCount": page_count,
            "encrypted": is_encrypted,
            "hasJavaScriptOrAutoAction": has_js,
            "embeddedFilesCount": emb_count,
            "totalImages": total_images,
            "totalLinks": total_links,
            "totalAnnotations": total_annots,
            "formFieldCount": len(widget_fields),
            "fontsCount": len(fonts),
        },
        "metadata": meta,
        "fonts": sorted(fonts),
        "formFields": widget_fields[:100],
        "pages": pages_info,
    }


# ─── 11. PDF TO TEXT & MARKDOWN ──────────────────────────────────────────────

@router.post("/pdf-to-text")
def pdf_to_text(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    format: str = Form(default="markdown"),
):
    """Extract clean reading-order text as Markdown (.md) or plain text (.txt)."""
    format = clean_param(format, "markdown", str).lower()
    in_path = get_file_or_url(file, url, suffix=".pdf")

    try:
        doc = fitz.open(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")
    if doc.is_encrypted:
        doc.close()
        raise HTTPException(status_code=400, detail="PDF is encrypted. Unlock it first.")

    chunks = []
    for i, page in enumerate(doc):
        blocks = page.get_text("blocks")
        blocks_sorted = sorted(blocks, key=lambda b: (round(b[1], 1), round(b[0], 1)))
        lines = [b[4].strip() for b in blocks_sorted if len(b) >= 5 and isinstance(b[4], str) and b[4].strip()]
        body = "\n\n".join(lines)
        if format == "markdown":
            chunks.append(f"## Page {i + 1}\n\n{body}")
        else:
            chunks.append(f"--- Page {i + 1} ---\n{body}")

    doc.close()
    text_out = ("\n\n---\n\n" if format == "markdown" else "\n\n").join(chunks)
    ext = "md" if format == "markdown" else "txt"
    out_name = f"extracted_{uuid.uuid4().hex[:8]}_AllTools.{ext}"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(text_out)

    return {
        "success": True,
        "downloadUrl": f"/uploads/{out_name}",
        "preview": text_out[:15000],
        "characters": len(text_out),
    }


# ─── 12. INSERT / REMOVE BLANK PAGES ─────────────────────────────────────────

@router.post("/pdf-blank-pages")
def pdf_blank_pages(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    action: str = Form(default="remove_blank"),
    after_pages: str = Form(default="1"),
):
    """Auto-detect & remove blank PDF pages, or insert blank pages after specified page numbers."""
    action = clean_param(action, "remove_blank", str).lower()
    after_pages = clean_param(after_pages, "1", str)
    in_path = get_file_or_url(file, url, suffix=".pdf")

    if action == "remove_blank":
        try:
            doc = fitz.open(in_path)
            reader = PdfReader(in_path)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")
        if doc.is_encrypted or reader.is_encrypted:
            doc.close()
            raise HTTPException(status_code=400, detail="PDF is encrypted. Unlock it first.")

        removed_pages = []
        writer = PdfWriter()
        for idx, page in enumerate(doc):
            has_text = bool(page.get_text("text").strip())
            has_images = bool(page.get_images(full=False))
            is_blank = False
            if not has_text and not has_images:
                pix = page.get_pixmap(matrix=fitz.Matrix(0.25, 0.25), colorspace=fitz.csGRAY)
                samples = pix.samples
                non_white = sum(1 for px in samples if px < 248)
                if non_white <= max(5, int(len(samples) * 0.002)):
                    is_blank = True
            if is_blank:
                removed_pages.append(idx + 1)
            else:
                writer.add_page(reader.pages[idx])
        doc.close()

        if len(writer.pages) == 0:
            raise HTTPException(status_code=400, detail="All pages appear blank — nothing left to save.")

        out_name = f"cleaned_blanks_{uuid.uuid4().hex[:8]}_AllTools.pdf"
        out_path = os.path.join(UPLOAD_DIR, out_name)
        with open(out_path, "wb") as f:
            writer.write(f)
        return {
            "success": True,
            "downloadUrl": f"/uploads/{out_name}",
            "removedBlankPages": removed_pages,
            "remainingPages": len(writer.pages),
        }

    # action == "insert"
    try:
        reader = PdfReader(in_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid PDF: {str(e)}")
    if reader.is_encrypted:
        raise HTTPException(status_code=400, detail="PDF is encrypted. Unlock it first.")

    total = len(reader.pages)
    if after_pages.strip().lower() == "every":
        insert_after = set(range(total))
    else:
        insert_after = set(_parse_page_indices(after_pages, total))

    writer = PdfWriter()
    inserted = 0
    for idx, page in enumerate(reader.pages):
        writer.add_page(page)
        if idx in insert_after:
            writer.add_blank_page(width=float(page.mediabox.width), height=float(page.mediabox.height))
            inserted += 1

    out_name = f"with_blanks_{uuid.uuid4().hex[:8]}_AllTools.pdf"
    out_path = os.path.join(UPLOAD_DIR, out_name)
    with open(out_path, "wb") as f:
        writer.write(f)
    return {
        "success": True,
        "downloadUrl": f"/uploads/{out_name}",
        "insertedPages": inserted,
        "totalPages": len(writer.pages),
    }
