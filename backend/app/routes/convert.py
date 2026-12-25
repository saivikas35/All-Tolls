from fastapi import APIRouter, UploadFile, File, HTTPException
import subprocess
import os
import uuid
import shutil
import platform
from app.pymupdf_converter import convert_pdf_to_word_pymupdf
from app.pdf_cleaner import clean_docx_paragraphs
from docx import Document
from app.header_fixer import fix_header_formatting

router = APIRouter()

UPLOAD_DIR = "uploads"


def get_soffice_path():
    # 1. Environment variable (Docker / Linux servers)
    env_path = os.getenv("SOFFICE_PATH")
    if env_path:
        return env_path

    # 2. Windows fallback paths
    if platform.system() == "Windows":
        possible_paths = [
            r"C:\Program Files\LibreOffice\program\soffice.exe",
            r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
        ]
        for path in possible_paths:
            if os.path.exists(path):
                return path

    # 3. Linux default
    return "soffice"


from typing import Optional
from fastapi import Form
from app.utils import get_file_or_url, generate_download_url, validate_output_file

@router.post("/pdf-to-word")
def pdf_to_word(
    file: Optional[UploadFile] = File(default=None),
    url: Optional[str] = Form(default=None)
):
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    input_pdf = get_file_or_url(file, url, suffix=".pdf")
    base_name = os.path.splitext(os.path.basename(input_pdf))[0]
    output_docx = os.path.join(UPLOAD_DIR, f"{base_name}_AllTools.docx")

    # ========== PDF2DOCX APPROACH (No LibreOffice Required) ==========
    print("[DEBUG] === PDF Conversion Starting ===")
    print(f"[DEBUG] Input: {input_pdf}")
    print(f"[DEBUG] Output: {output_docx}")
    
    # ---------- Using pdf2docx library ----------
    print("[DEBUG] Attempting pdf2docx conversion...")
    try:
        from pdf2docx import Converter
        converter = Converter(input_pdf)
        converter.convert(output_docx)
        converter.close()
        print("[DEBUG] [SUCCESS] pdf2docx conversion succeeded!")
        
        # Apply smart header formatting (only fixes name capitalization)
        if os.path.exists(output_docx):
            try:
                print("[DEBUG] Applying header formatting fixes...")
                doc = Document(output_docx)
                doc = fix_header_formatting(doc)
                doc.save(output_docx)
                print("[DEBUG] [SUCCESS] Header formatting complete!")
            except Exception as e:
                print(f"[DEBUG] Header formatting failed (non-critical): {e}")
        
        validate_output_file(output_docx, ".docx")
        return {
            "success": True,
            "engine": "pdf2docx",
            "downloadUrl": generate_download_url(os.path.basename(output_docx)),
        }
    except Exception as e:
        print(f"[DEBUG] pdf2docx failed with exception: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"PDF conversion failed: {str(e)}"
        )
