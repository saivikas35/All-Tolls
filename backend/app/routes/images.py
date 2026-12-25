"""
Image conversion routes using Pillow.
Handles JPG/PNG/WEBP conversions and image compression.
"""
from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from PIL import Image, ImageColor, ImageOps
import os
import io
import uuid
from typing import Optional
from app.utils import get_file_or_url, clean_param, generate_download_url, validate_output_file

router = APIRouter()

UPLOAD_DIR = "uploads"


@router.post("/jpg-to-png")
def jpg_to_png(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None)
):
    """Convert JPG/JPEG to PNG"""
    if file and file.filename and not file.filename.lower().endswith(('.jpg', '.jpeg')):
        raise HTTPException(status_code=400, detail="Only JPG/JPEG files allowed")
    
    in_path = get_file_or_url(file, url, suffix=".jpg")
    
    file_id = str(uuid.uuid4())
    output_filename = f"{file_id}_AllTools.png"
    output_path = os.path.join(UPLOAD_DIR, output_filename)
    
    try:
        img = Image.open(in_path)
        if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
            img.save(output_path, format="PNG", optimize=True)
        else:
            img.save(output_path, format="PNG", optimize=True)
        
        validate_output_file(output_path, ".png")
        return {
            "success": True,
            "engine": "pillow",
            "downloadUrl": generate_download_url(output_filename),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Conversion failed: {str(e)}")


@router.post("/png-to-jpg")
def png_to_jpg(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    quality: int = Form(95)
):
    """Convert PNG to JPG"""
    quality = clean_param(quality, 95, int)
    if file and file.filename and not file.filename.lower().endswith('.png'):
        raise HTTPException(status_code=400, detail="Only PNG files allowed")
    
    in_path = get_file_or_url(file, url, suffix=".png")
    
    file_id = str(uuid.uuid4())
    output_filename = f"{file_id}_AllTools.jpg"
    output_path = os.path.join(UPLOAD_DIR, output_filename)
    
    try:
        img = Image.open(in_path)
        
        if img.mode in ('RGBA', 'LA', 'P'):
            background = Image.new('RGB', img.size, (255, 255, 255))
            if img.mode == 'P':
                img = img.convert('RGBA')
            background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
            img = background
        elif img.mode != 'RGB':
            img = img.convert('RGB')
        
        img.save(output_path, format="JPEG", quality=quality, optimize=True)
        
        validate_output_file(output_path, ".jpg")
        return {
            "success": True,
            "engine": "pillow",
            "downloadUrl": generate_download_url(output_filename),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Conversion failed: {str(e)}")


@router.post("/jpg-to-webp")
def jpg_to_webp(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    quality: int = Form(85)
):
    """Convert JPG/JPEG to WEBP"""
    quality = clean_param(quality, 85, int)
    if file and file.filename and not file.filename.lower().endswith(('.jpg', '.jpeg')):
        raise HTTPException(status_code=400, detail="Only JPG/JPEG files allowed")
    
    in_path = get_file_or_url(file, url, suffix=".jpg")
    
    file_id = str(uuid.uuid4())
    output_filename = f"{file_id}_AllTools.webp"
    output_path = os.path.join(UPLOAD_DIR, output_filename)
    
    try:
        img = Image.open(in_path)
        img.save(output_path, format="WEBP", quality=quality, method=6)
        
        validate_output_file(output_path, ".webp")
        return {
            "success": True,
            "engine": "pillow",
            "downloadUrl": generate_download_url(output_filename),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Conversion failed: {str(e)}")


@router.post("/webp-to-png")
def webp_to_png(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None)
):
    """Convert WEBP to PNG"""
    if file and file.filename and not file.filename.lower().endswith('.webp'):
        raise HTTPException(status_code=400, detail="Only WEBP files allowed")
    
    in_path = get_file_or_url(file, url, suffix=".webp")
    
    file_id = str(uuid.uuid4())
    output_filename = f"{file_id}_AllTools.png"
    output_path = os.path.join(UPLOAD_DIR, output_filename)
    
    try:
        img = Image.open(in_path)
        img.save(output_path, format="PNG", optimize=True)
        
        validate_output_file(output_path, ".png")
        return {
            "success": True,
            "engine": "pillow",
            "downloadUrl": generate_download_url(output_filename),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Conversion failed: {str(e)}")


@router.post("/image-compress")
def image_compress(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    quality: int = Form(75),
    max_width: Optional[int] = Form(None),
    max_height: Optional[int] = Form(None),
    format: str = Form("original")
):
    """
    Compress image (JPG, PNG, WEBP)
    Optional: resize to max dimensions while maintaining aspect ratio, and convert format
    """
    quality = clean_param(quality, 75, int)
    max_width = clean_param(max_width, None, int)
    max_height = clean_param(max_height, None, int)
    format = clean_param(format, "original", str)

    allowed_extensions = ('.jpg', '.jpeg', '.png', '.webp')
    if file and file.filename:
        if not file.filename.lower().endswith(allowed_extensions):
            raise HTTPException(status_code=400, detail="Only JPG, PNG, and WEBP files allowed")
        original_ext = os.path.splitext(file.filename)[1].lower()
    elif url:
        original_ext = ".jpg"
    else:
        raise HTTPException(status_code=400, detail="File or URL required")
        
    in_path = get_file_or_url(file, url, suffix=original_ext)
    file_id = str(uuid.uuid4())
    
    target_ext = original_ext
    if format != "original":
        target_ext = f".{format}"
        if target_ext == ".jpg": target_ext = ".jpeg"
        
    output_filename = f"{file_id}_AllTools{target_ext}"
    output_path = os.path.join(UPLOAD_DIR, output_filename)
    
    try:
        img = Image.open(in_path)
        
        if max_width or max_height:
            img.thumbnail((max_width or img.width, max_height or img.height), Image.Resampling.LANCZOS)
        
        if target_ext in ('.jpg', '.jpeg'):
            if img.mode in ('RGBA', 'LA', 'P'):
                background = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P':
                    img = img.convert('RGBA')
                background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                img = background
            elif img.mode != 'RGB':
                img = img.convert('RGB')
            
            img.save(output_path, format="JPEG", quality=quality, optimize=True)
        elif target_ext == '.png':
            if quality < 100:
                colors = max(8, int((quality / 100) * 256))
                if img.mode not in ('RGB', 'RGBA'):
                    img = img.convert('RGBA')
                img = img.quantize(colors=colors)
            img.save(output_path, format="PNG", optimize=True, compress_level=9)
        elif target_ext == '.webp':
            img.save(output_path, format="WEBP", quality=quality, method=6)
        
        validate_output_file(output_path)
        return {
            "success": True,
            "engine": "pillow",
            "downloadUrl": generate_download_url(output_filename),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Compression failed: {str(e)}")


# ─── REMOVE BACKGROUND ───────────────────────────────────────────────────────

@router.post("/remove-background")
def remove_background(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    bgcolor: Optional[str] = Form(None),  # hex color like #ffffff
    model: str = Form(default="u2net"),
    alpha_matting: bool = Form(default=False),
    bg_image: Optional[UploadFile] = File(default=None),
):
    """
    Remove image background using rembg (local U2Net/ISNet ONNX models).
    Supports transparent PNG, solid color fill, custom background photo replacement,
    and optional alpha matting edge refinement.
    """
    bgcolor = clean_param(bgcolor, None, str)
    model = clean_param(model, "u2net", str).strip() or "u2net"
    allowed_models = {"u2net", "u2netp", "u2net_human_seg", "isnet-general-use", "silueta"}
    if model not in allowed_models:
        model = "u2net"

    allowed_extensions = ('.jpg', '.jpeg', '.png', '.webp')
    if file and file.filename:
        if not file.filename.lower().endswith(allowed_extensions):
            raise HTTPException(status_code=400, detail="Only JPG, PNG, and WEBP files allowed")
        original_ext = os.path.splitext(file.filename)[1].lower()
    elif url:
        original_ext = ".jpg"
    else:
        raise HTTPException(status_code=400, detail="File or URL required")

    in_path = get_file_or_url(file, url, suffix=original_ext)

    file_id = str(uuid.uuid4())
    output_filename = f"{file_id}_AllTools.png"
    output_path = os.path.join(UPLOAD_DIR, output_filename)

    try:
        try:
            from rembg import remove, new_session
        except ImportError:
            raise HTTPException(
                status_code=503,
                detail="Background removal engine (rembg) is not installed on this server.",
            )

        with open(in_path, "rb") as i_f:
            input_data = i_f.read()

        session = None
        used_model = model
        try:
            if model != "u2net":
                session = new_session(model)
        except Exception:
            used_model = "u2net"
            session = None

        remove_kwargs = {"alpha_matting": bool(alpha_matting)}
        if session is not None:
            remove_kwargs["session"] = session
        output_data = remove(input_data, **remove_kwargs)
        img = Image.open(io.BytesIO(output_data)).convert("RGBA")

        if bg_image and bg_image.filename:
            bg_raw = bg_image.file.read()
            bg = Image.open(io.BytesIO(bg_raw)).convert("RGBA")
            bg = ImageOps.fit(bg, img.size, method=Image.Resampling.LANCZOS)
            composed = Image.alpha_composite(bg, img).convert("RGB")
            output_filename = f"{file_id}_AllTools.jpg"
            output_path = os.path.join(UPLOAD_DIR, output_filename)
            composed.save(output_path, format="JPEG", quality=95)
        elif bgcolor and isinstance(bgcolor, str) and bgcolor.strip():
            bg = Image.new("RGBA", img.size, ImageColor.getcolor(bgcolor.strip(), "RGBA"))
            bg.paste(img, (0, 0), img)
            img = bg.convert("RGB")
            output_filename = f"{file_id}_AllTools.jpg"
            output_path = os.path.join(UPLOAD_DIR, output_filename)
            img.save(output_path, format="JPEG", quality=95)
        else:
            img.save(output_path, format="PNG")
        validate_output_file(output_path)
        return {
            "success": True,
            "engine": "rembg",
            "model": used_model,
            "alphaMatting": bool(alpha_matting),
            "downloadUrl": generate_download_url(output_filename),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Background removal failed: {str(e)}")


@router.post("/image-strip-exif")
def image_strip_exif(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    auto_orient: bool = Form(default=True),
):
    """Auto-orient image via EXIF tag and strip all EXIF/GPS/private metadata."""
    in_path = get_file_or_url(file, url, suffix=".jpg")
    orig_size = os.path.getsize(in_path)
    try:
        img = Image.open(in_path)
        exif_count = len(img.getexif())
        if auto_orient:
            img = ImageOps.exif_transpose(img)

        fmt = (img.format or "PNG").upper()
        if fmt not in ("JPEG", "PNG", "WEBP"):
            fmt = "PNG" if img.mode in ("RGBA", "LA", "PA") else "JPEG"
        ext = ".jpg" if fmt == "JPEG" else f".{fmt.lower()}"
        out_name = f"clean_{uuid.uuid4().hex[:8]}_AllTools{ext}"
        out_path = os.path.join(UPLOAD_DIR, out_name)

        clean = Image.new(img.mode, img.size)
        clean.putdata(list(img.getdata()))
        save_opts = {"quality": 94, "optimize": True} if fmt in ("JPEG", "WEBP") else {"optimize": True}
        clean.save(out_path, format=fmt, **save_opts)

        return {
            "success": True,
            "downloadUrl": f"/uploads/{out_name}",
            "strippedTags": exif_count,
            "originalBytes": orig_size,
            "cleanBytes": os.path.getsize(out_path),
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to strip EXIF: {str(e)}")


@router.post("/image-format-extra")
def image_format_extra(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    target_format: str = Form(default="ico"),
    ico_sizes: str = Form(default="16,32,48,64,128,256"),
    quality: int = Form(default=90),
):
    """Convert images to ICO (multi-size), AVIF, BMP, TIFF, PNG, or WEBP."""
    target_format = clean_param(target_format, "ico", str).strip().lower()
    ico_sizes = clean_param(ico_sizes, "16,32,48,64,128,256", str)
    quality = max(10, min(100, clean_param(quality, 90, int)))

    allowed = {"ico", "avif", "bmp", "tiff", "png", "webp", "jpg", "jpeg"}
    if target_format not in allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported format: {target_format}")

    in_path = get_file_or_url(file, url, suffix=".png")
    try:
        img = ImageOps.exif_transpose(Image.open(in_path))
        out_ext = "jpg" if target_format == "jpeg" else target_format
        out_name = f"converted_{uuid.uuid4().hex[:8]}_AllTools.{out_ext}"
        out_path = os.path.join(UPLOAD_DIR, out_name)

        if target_format == "ico":
            sizes = []
            for s in ico_sizes.split(","):
                s = s.strip()
                if s.isdigit() and 8 <= int(s) <= 256:
                    sizes.append((int(s), int(s)))
            if not sizes:
                sizes = [(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
            rgba = img.convert("RGBA")
            rgba.save(out_path, format="ICO", sizes=sizes)
        elif target_format in ("jpg", "jpeg"):
            if img.mode in ("RGBA", "LA", "P"):
                bg = Image.new("RGB", img.size, (255, 255, 255))
                if img.mode == "P":
                    img = img.convert("RGBA")
                bg.paste(img, mask=img.split()[-1] if "A" in img.mode else None)
                img = bg
            elif img.mode != "RGB":
                img = img.convert("RGB")
            img.save(out_path, format="JPEG", quality=quality, optimize=True)
        elif target_format == "bmp":
            img.convert("RGB").save(out_path, format="BMP")
        elif target_format == "tiff":
            img.save(out_path, format="TIFF")
        elif target_format == "avif":
            img.save(out_path, format="AVIF", quality=quality)
        elif target_format == "webp":
            img.save(out_path, format="WEBP", quality=quality)
        else:
            img.save(out_path, format="PNG", optimize=True)

        return {
            "success": True,
            "downloadUrl": f"/uploads/{out_name}",
            "format": out_ext.upper(),
            "bytes": os.path.getsize(out_path),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image conversion failed: {str(e)}")


# ─── IMAGE RESIZER ───────────────────────────────────────────────────────────

@router.post("/image-resizer")
@router.post("/image-resize")
def image_resize(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None),
    width: Optional[int] = Form(None),
    height: Optional[int] = Form(None),
    percentage: Optional[int] = Form(None),
    format: Optional[str] = Form("original")
):
    """
    Resize image by exact width/height or by percentage.
    """
    width = clean_param(width, None, int)
    height = clean_param(height, None, int)
    percentage = clean_param(percentage, None, int)
    format = clean_param(format, "original", str)

    allowed_extensions = ('.jpg', '.jpeg', '.png', '.webp')
    if file and file.filename:
        if not file.filename.lower().endswith(allowed_extensions):
            raise HTTPException(status_code=400, detail="Only JPG, PNG, and WEBP files allowed")
        original_ext = os.path.splitext(file.filename)[1].lower()
    elif url:
        original_ext = ".jpg"
    else:
        raise HTTPException(status_code=400, detail="File or URL required")
        
    if not width and not height and not percentage:
        raise HTTPException(status_code=400, detail="Must provide width, height, or percentage")

    in_path = get_file_or_url(file, url, suffix=original_ext)
    file_id = str(uuid.uuid4())
    
    target_ext = original_ext
    if format != "original":
        target_ext = f".{format}"
        if target_ext == ".jpg": target_ext = ".jpeg"
        
    output_filename = f"{file_id}_AllTools{target_ext}"
    output_path = os.path.join(UPLOAD_DIR, output_filename)
    
    try:
        img = Image.open(in_path)
        
        new_width, new_height = img.width, img.height
        if percentage:
            new_width = max(1, int(img.width * (percentage / 100.0)))
            new_height = max(1, int(img.height * (percentage / 100.0)))
        else:
            if width and height:
                new_width, new_height = width, height
            elif width:
                ratio = float(width) / float(img.width)
                new_width = width
                new_height = max(1, int(img.height * ratio))
            elif height:
                ratio = float(height) / float(img.height)
                new_height = height
                new_width = max(1, int(img.width * ratio))
                
        img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
        
        save_kwargs = {}
        if target_ext in ('.jpg', '.jpeg'):
            if img.mode in ('RGBA', 'LA', 'P'):
                bg = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P': img = img.convert('RGBA')
                bg.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                img = bg
            elif img.mode != 'RGB':
                img = img.convert('RGB')
            save_kwargs = {"format": "JPEG", "quality": 95}
        elif target_ext == '.png':
            save_kwargs = {"format": "PNG"}
        elif target_ext == '.webp':
            save_kwargs = {"format": "WEBP", "quality": 95}

        img.save(output_path, **save_kwargs)
        
        validate_output_file(output_path)
        return {
            "success": True,
            "engine": "pillow",
            "downloadUrl": generate_download_url(output_filename),
            "newWidth": new_width,
            "newHeight": new_height
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Resize failed: {str(e)}")
