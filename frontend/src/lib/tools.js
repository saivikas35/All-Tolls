// frontend/src/lib/tools.js
// Tools metadata list: id, title, category, path, remote icon, fallback icon, badgeColor, keywords

const tools = [
  {
    id: "pdf-merge",
    title: "Merge PDF",
    category: "Organize PDF",
    path: "/convert/pdf-merge",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-merge.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-merge.svg",
    badgeColor: "#FFF0F0",
    keywords: ["merge", "join", "combine"]
  },
  {
    id: "pdf-split",
    title: "Split PDF",
    category: "Organize PDF",
    path: "/convert/pdf-split",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/columns.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/columns.svg",
    badgeColor: "#FFF8E6",
    keywords: ["split", "extract", "separate"]
  },
  {
    id: "pdf-remove-pages",
    title: "Remove PDF Pages",
    category: "Organize PDF",
    path: "/convert/pdf-remove-pages",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/trash.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/trash.svg",
    badgeColor: "#FFF0F8",
    keywords: ["remove", "delete pages", "trim"]
  },
  {
    id: "pdf-unlock",
    title: "Unlock PDF",
    category: "Organize PDF",
    path: "/convert/pdf-unlock",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock-open.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock-open.svg",
    badgeColor: "#F0FFF4",
    keywords: ["unlock", "decrypt", "remove password", "unprotect", "open pdf"]
  },
  {
    id: "pdf-compress",
    title: "Compress PDF",
    category: "Optimize PDF",
    path: "/convert/pdf-compress",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scale.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scale.svg",
    badgeColor: "#F0FBFF",
    keywords: ["compress", "reduce size", "shrink"]
  },
  {
    id: "pdf-ocr",
    title: "OCR PDF",
    category: "Optimize PDF",
    path: "/convert/pdf-ocr",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scan.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scan.svg",
    badgeColor: "#F6F6FF",
    keywords: ["ocr", "text recognition", "scan"]
  },
  {
    id: "jpg-to-pdf",
    title: "JPG to PDF",
    category: "Convert to PDF",
    path: "/convert/jpg-to-pdf",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    badgeColor: "#FFFBEB",
    keywords: ["jpg", "image to pdf", "jpeg"]
  },
  {
    id: "word-to-pdf",
    title: "Word to PDF",
    category: "Convert to PDF",
    path: "/convert/word-to-pdf",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-text.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-text.svg",
    badgeColor: "#F2FFF4",
    keywords: ["doc", "docx", "word"]
  },
  {
    id: "ppt-to-pdf",
    title: "PowerPoint to PDF",
    category: "Convert to PDF",
    path: "/convert/ppt-to-pdf",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/presentation.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/presentation.svg",
    badgeColor: "#FFF5F0",
    keywords: ["ppt", "presentation", "slides"]
  },
  {
    id: "excel-to-pdf",
    title: "Excel to PDF",
    category: "Convert to PDF",
    path: "/convert/excel-to-pdf",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-bar.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-bar.svg",
    badgeColor: "#F1FFF6",
    keywords: ["excel", "xlsx", "spreadsheet"]
  },
  {
    id: "html-to-pdf",
    title: "HTML to PDF",
    category: "Convert to PDF",
    path: "/convert/html-to-pdf",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code.svg",
    badgeColor: "#F5F8FF",
    keywords: ["html", "web", "page to pdf"]
  },
  {
    id: "pdf-to-jpg",
    title: "PDF to JPG",
    category: "Convert from PDF",
    path: "/convert/pdf-to-jpg",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/image.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/image.svg",
    badgeColor: "#FFF8F1",
    keywords: ["pdf to image", "png", "jpg"]
  },
  {
    id: "pdf-to-word",
    title: "PDF to Word",
    category: "Convert from PDF",
    path: "/convert/pdf-to-word",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-export.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-export.svg",
    badgeColor: "#F6F0FF",
    keywords: ["pdf to docx", "convert pdf"]
  },
  {
    id: "zip-to-rar",
    title: "ZIP → RAR",
    category: "Archive",
    path: "/convert/zip-to-rar",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/archive.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/archive.svg",
    badgeColor: "#F0FBFF",
    keywords: ["zip", "rar", "archive", "compress"]
  },
  {
    id: "rar-to-zip",
    title: "RAR → ZIP",
    category: "Archive",
    path: "/convert/rar-to-zip",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/archive.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/archive.svg",
    badgeColor: "#FFF7F0",
    keywords: ["rar", "zip", "archive", "convert"]
  },
  {
    id: "pdf-password",
    title: "Protect & Unlock",
    category: "Organize PDF",
    path: "/convert/pdf-password",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock.svg",
    badgeColor: "#FFF0F0",
    keywords: ["password", "protect", "encrypt", "unlock", "decrypt", "secure"]
  },
  {
    id: "word-remove-pages",
    title: "Remove Word Pages",
    category: "Organize PDF",
    path: "/convert/word-remove-pages",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-minus.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-minus.svg",
    badgeColor: "#EFF6FF",
    keywords: ["word", "docx", "remove pages", "delete pages", "word document"]
  },
  {
    id: "pdf-to-excel",
    title: "PDF to Excel",
    category: "Convert from PDF",
    path: "/convert/pdf-to-excel",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table.svg",
    badgeColor: "#F1FFF6",
    keywords: ["pdf to excel", "xlsx", "spreadsheet", "tables"]
  },
  {
    id: "pdf-rotate",
    title: "Rotate PDF",
    category: "Organize PDF",
    path: "/convert/pdf-rotate",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/rotate-clockwise.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/rotate-clockwise.svg",
    badgeColor: "#FFF0F0",
    keywords: ["rotate pdf", "turn pages", "90 degrees", "orientation"]
  },
  {
    id: "pdf-reorder",
    title: "Reorder PDF Pages",
    category: "Organize PDF",
    path: "/convert/pdf-reorder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/arrows-sort.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/arrows-sort.svg",
    badgeColor: "#FFF8E6",
    keywords: ["reorder pdf", "rearrange pages", "sort pdf"]
  },
  {
    id: "pdf-extract-pages",
    title: "Extract PDF Pages",
    category: "Organize PDF",
    path: "/convert/pdf-extract-pages",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-export.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-export.svg",
    badgeColor: "#FFF8E6",
    keywords: ["extract pages", "pdf pages", "split range"]
  },
  {
    id: "pdf-page-numbers",
    title: "Add Page Numbers",
    category: "Organize PDF",
    path: "/convert/pdf-page-numbers",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list-numbers.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list-numbers.svg",
    badgeColor: "#FFF0F8",
    keywords: ["page numbers", "number pdf", "footer", "header"]
  },
  {
    id: "pdf-watermark",
    title: "Add PDF Watermark",
    category: "Organize PDF",
    path: "/convert/pdf-watermark",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/stamp.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/stamp.svg",
    badgeColor: "#F6F6FF",
    keywords: ["watermark", "stamp pdf", "confidential"]
  },
  {
    id: "pdf-metadata-viewer",
    title: "PDF Metadata Viewer",
    category: "Optimize PDF",
    path: "/convert/pdf-metadata-viewer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/info-circle.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/info-circle.svg",
    badgeColor: "#F0FBFF",
    keywords: ["pdf metadata", "properties", "author", "inspect"]
  },
  {
    id: "pdf-metadata-editor",
    title: "PDF Metadata Editor",
    category: "Optimize PDF",
    path: "/convert/pdf-metadata-editor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/edit.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/edit.svg",
    badgeColor: "#F0FBFF",
    keywords: ["edit metadata", "pdf properties", "title", "author"]
  },
  {
    id: "pdf-to-png",
    title: "PDF to PNG",
    category: "Convert from PDF",
    path: "/convert/pdf-to-png",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    badgeColor: "#FFF8F1",
    keywords: ["pdf to png", "render pdf", "lossless image"]
  },
  {
    id: "pdf-compare",
    title: "Compare PDF Files",
    category: "Optimize PDF",
    path: "/convert/pdf-compare",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/git-compare.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/git-compare.svg",
    badgeColor: "#F6F6FF",
    keywords: ["compare pdf", "pdf diff", "differences"]
  },
  {
    id: "pdf-page-counter",
    title: "PDF Page Counter",
    category: "Optimize PDF",
    path: "/convert/pdf-page-counter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/files.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/files.svg",
    badgeColor: "#F0FBFF",
    keywords: ["page count", "count pdf pages", "batch pdf"]
  },

  // ---------------- IMAGE TOOLS ----------------
  {
    id: "jpg-to-png",
    title: "JPG → PNG",
    category: "Convert Images",
    path: "/convert/jpg-to-png",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    badgeColor: "#F2FFF4",
    keywords: ["jpg", "png", "image convert"]
  },
  {
    id: "png-to-jpg",
    title: "PNG → JPG",
    category: "Convert Images",
    path: "/convert/png-to-jpg",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/image.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/image.svg",
    badgeColor: "#F0F7FF",
    keywords: ["png", "jpg", "jpeg"]
  },
  {
    id: "jpg-to-webp",
    title: "JPG → WEBP",
    category: "Convert Images",
    path: "/convert/jpg-to-webp",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    badgeColor: "#FFF5F0",
    keywords: ["jpg", "webp", "image compress"]
  },
  {
    id: "webp-to-png",
    title: "WEBP → PNG",
    category: "Convert Images",
    path: "/convert/webp-to-png",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/image.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/image.svg",
    badgeColor: "#F6F6FF",
    keywords: ["webp", "png", "image convert"]
  },
  {
    id: "image-compress",
    title: "Compress Image",
    category: "Optimize Images",
    path: "/convert/image-compress",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scale.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scale.svg",
    badgeColor: "#FFFBEF",
    keywords: ["image compress", "reduce image size"]
  },
  {
    id: "remove-background",
    title: "Remove Background",
    category: "Optimize Images",
    path: "/convert/remove-background",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/eraser.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/eraser.svg",
    badgeColor: "#F4F0FF",
    keywords: ["remove background", "transparent", "rembg", "ai erase", "cutout"]
  },
  {
    id: "image-resizer",
    title: "Resize Image",
    category: "Optimize Images",
    path: "/convert/image-resizer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dimensions.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dimensions.svg",
    badgeColor: "#EFFFF6",
    keywords: ["resize", "dimensions", "scale image", "pixel width height"]
  },
  {
    id: "image-cropper",
    title: "Image Cropper",
    category: "Optimize Images",
    path: "/convert/image-cropper",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/crop.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/crop.svg",
    badgeColor: "#EFFFF6",
    keywords: ["crop image", "aspect ratio", "trim photo"]
  },
  {
    id: "image-rotator",
    title: "Image Rotator",
    category: "Optimize Images",
    path: "/convert/image-rotator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/rotate-clockwise.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/rotate-clockwise.svg",
    badgeColor: "#EFFFF6",
    keywords: ["rotate image", "turn photo", "angle"]
  },
  {
    id: "image-flipper",
    title: "Image Flipper",
    category: "Optimize Images",
    path: "/convert/image-flipper",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/flip-horizontal.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/flip-horizontal.svg",
    badgeColor: "#EFFFF6",
    keywords: ["flip image", "mirror", "horizontal", "vertical"]
  },
  {
    id: "image-watermark",
    title: "Image Watermark",
    category: "Optimize Images",
    path: "/convert/image-watermark",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/stamp.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/stamp.svg",
    badgeColor: "#F4F0FF",
    keywords: ["watermark image", "text overlay", "stamp"]
  },
  {
    id: "grayscale-image",
    title: "Grayscale Image Converter",
    category: "Convert Images",
    path: "/convert/grayscale-image",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/contrast.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/contrast.svg",
    badgeColor: "#F2FFF4",
    keywords: ["grayscale", "black and white", "monochrome"]
  },
  {
    id: "image-to-base64",
    title: "Image to Base64",
    category: "Convert Images",
    path: "/convert/image-to-base64",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-code.svg",
    badgeColor: "#F0F7FF",
    keywords: ["image to base64", "data uri", "img tag", "css"]
  },
  {
    id: "base64-to-image",
    title: "Base64 to Image",
    category: "Convert Images",
    path: "/convert/base64-to-image",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    badgeColor: "#F0F7FF",
    keywords: ["base64 to image", "decode base64", "data uri"]
  },
  {
    id: "image-dimensions",
    title: "Image Dimensions Checker",
    category: "Optimize Images",
    path: "/convert/image-dimensions",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/ruler-measure.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/ruler-measure.svg",
    badgeColor: "#FFFBEF",
    keywords: ["dimensions", "width", "height", "aspect ratio", "megapixels"]
  },
  {
    id: "image-metadata-viewer",
    title: "Image Metadata Viewer",
    category: "Optimize Images",
    path: "/convert/image-metadata-viewer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/info-circle.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/info-circle.svg",
    badgeColor: "#FFFBEF",
    keywords: ["image metadata", "chunks", "bit depth", "headers"]
  },
  {
    id: "exif-viewer",
    title: "EXIF Viewer",
    category: "Optimize Images",
    path: "/convert/exif-viewer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/camera.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/camera.svg",
    badgeColor: "#FFFBEF",
    keywords: ["exif", "camera", "iso", "strip exif", "metadata"]
  },
  {
    id: "image-format-detector",
    title: "Image Format Detector",
    category: "Optimize Images",
    path: "/convert/image-format-detector",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-search.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-search.svg",
    badgeColor: "#FFFBEF",
    keywords: ["format detector", "magic bytes", "mime type", "file signature"]
  },
  {
    id: "image-color-analyzer",
    title: "Image Color Analyzer",
    category: "Optimize Images",
    path: "/convert/image-color-analyzer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/color-picker.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/color-picker.svg",
    badgeColor: "#F4F0FF",
    keywords: ["color analyzer", "palette", "dominant colors", "hex"]
  },
  {
    id: "image-pixelator",
    title: "Image Pixelator",
    category: "Optimize Images",
    path: "/convert/image-pixelator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/grid-dots.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/grid-dots.svg",
    badgeColor: "#F4F0FF",
    keywords: ["pixelate", "mosaic", "censor", "blur faces"]
  },
  {
    id: "image-blur",
    title: "Image Blur Tool",
    category: "Optimize Images",
    path: "/convert/image-blur",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/blur.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/blur.svg",
    badgeColor: "#F4F0FF",
    keywords: ["blur image", "gaussian blur", "soften"]
  },

  // ---------------- DEVELOPER TOOLS ----------------
  {
    id: "json-formatter",
    title: "JSON Formatter",
    category: "Developer Tools",
    path: "/tools/json-formatter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/braces.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/braces.svg",
    badgeColor: "#F0F5FF",
    keywords: ["json", "format", "beautify", "minify", "json minifier", "validate", "syntax"]
  },
  {
    id: "xml-formatter",
    title: "XML Formatter",
    category: "Developer Tools",
    path: "/tools/xml-formatter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code.svg",
    badgeColor: "#F0F5FF",
    keywords: ["xml", "format", "beautify", "indent", "pretty print"]
  },
  {
    id: "xml-validator",
    title: "XML Validator",
    category: "Developer Tools",
    path: "/tools/xml-validator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-check.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-check.svg",
    badgeColor: "#F0F5FF",
    keywords: ["xml", "validate", "syntax", "check"]
  },
  {
    id: "html-formatter",
    title: "HTML Formatter",
    category: "Developer Tools",
    path: "/tools/html-formatter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-html5.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-html5.svg",
    badgeColor: "#F0F5FF",
    keywords: ["html", "format", "beautify", "indent"]
  },
  {
    id: "css-minifier",
    title: "CSS Minifier",
    category: "Developer Tools",
    path: "/tools/css-minifier",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-css3.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-css3.svg",
    badgeColor: "#F0F5FF",
    keywords: ["css", "minify", "compress", "stylesheet"]
  },
  {
    id: "css-beautifier",
    title: "CSS Beautifier",
    category: "Developer Tools",
    path: "/tools/css-beautifier",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-css3.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-css3.svg",
    badgeColor: "#F0F5FF",
    keywords: ["css", "beautify", "format", "pretty print"]
  },
  {
    id: "javascript-minifier",
    title: "JavaScript Minifier",
    category: "Developer Tools",
    path: "/tools/javascript-minifier",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-javascript.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-javascript.svg",
    badgeColor: "#F0F5FF",
    keywords: ["javascript", "js", "minify", "compress"]
  },
  {
    id: "javascript-beautifier",
    title: "JavaScript Beautifier",
    category: "Developer Tools",
    path: "/tools/javascript-beautifier",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-javascript.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-javascript.svg",
    badgeColor: "#F0F5FF",
    keywords: ["javascript", "js", "beautify", "format"]
  },
  {
    id: "regex-tester",
    title: "Regex Tester",
    category: "Developer Tools",
    path: "/tools/regex-tester",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/regex.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/regex.svg",
    badgeColor: "#F0F5FF",
    keywords: ["regex", "regexp", "regular expression", "test", "match"]
  },
  {
    id: "sql-formatter",
    title: "SQL Formatter",
    category: "Developer Tools",
    path: "/tools/sql-formatter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/database.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/database.svg",
    badgeColor: "#F0F5FF",
    keywords: ["sql", "format", "query", "beautify", "database"]
  },
  {
    id: "uuid-generator",
    title: "UUID Generator",
    category: "Developer Tools",
    path: "/tools/uuid-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/key.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/key.svg",
    badgeColor: "#F0F5FF",
    keywords: ["uuid", "guid", "v4", "security", "unique id", "random"]
  },
  {
    id: "cron-generator",
    title: "Cron Expression Generator",
    category: "Developer Tools",
    path: "/tools/cron-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock-code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock-code.svg",
    badgeColor: "#F0F5FF",
    keywords: ["cron", "schedule", "crontab", "expression"]
  },
  {
    id: "markdown-editor",
    title: "Markdown Editor",
    category: "Developer Tools",
    path: "/tools/markdown-editor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/markdown.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/markdown.svg",
    badgeColor: "#F0F5FF",
    keywords: ["markdown", "editor", "md", "html", "preview"]
  },
  {
    id: "markdown-previewer",
    title: "Markdown Previewer",
    category: "Developer Tools",
    path: "/tools/markdown-previewer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/markdown.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/markdown.svg",
    badgeColor: "#F0F5FF",
    keywords: ["markdown", "preview", "render", "md"]
  },
  {
    id: "html-entities",
    title: "HTML Entities Encoder/Decoder",
    category: "Developer Tools",
    path: "/tools/html-entities",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code-dots.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code-dots.svg",
    badgeColor: "#F0F5FF",
    keywords: ["html entities", "encode", "decode", "escape"]
  },
  {
    id: "json-sorter",
    title: "JSON Sorter",
    category: "Developer Tools",
    path: "/tools/json-sorter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sort-ascending.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sort-ascending.svg",
    badgeColor: "#F0F5FF",
    keywords: ["json", "sort keys", "alphabetical", "order"]
  },
  {
    id: "htaccess-generator",
    title: ".htaccess Generator",
    category: "Developer Tools",
    path: "/tools/htaccess-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/server-cog.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/server-cog.svg",
    badgeColor: "#F0F5FF",
    keywords: ["htaccess", "apache", "https redirect", "gzip", "caching"]
  },
  {
    id: "css-gradient-generator",
    title: "CSS Gradient Generator",
    category: "Developer Tools",
    path: "/tools/css-gradient-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/color-swatch.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/color-swatch.svg",
    badgeColor: "#F0F5FF",
    keywords: ["css", "gradient", "linear", "radial", "conic"]
  },
  {
    id: "color-converter",
    title: "Color Code Converter",
    category: "Developer Tools",
    path: "/tools/color-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/palette.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/palette.svg",
    badgeColor: "#F0F5FF",
    keywords: ["color", "hex", "rgb", "hsl", "hsv", "cmyk", "contrast"]
  },
  {
    id: "code-syntax-highlighter",
    title: "Code Syntax Highlighter",
    category: "Developer Tools",
    path: "/tools/code-syntax-highlighter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/highlight.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/highlight.svg",
    badgeColor: "#F0F5FF",
    keywords: ["syntax highlighter", "code highlight", "html export"]
  },

  // ---------------- SECURITY & CRYPTOGRAPHY (PHASE 2) ----------------
  {
    id: "password-generator",
    title: "Strong Password Generator",
    category: "Security & Cryptography",
    path: "/tools/password-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/shield-lock.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/shield-lock.svg",
    badgeColor: "#FEF2F2",
    keywords: ["password", "generator", "strong", "random", "security"]
  },
  {
    id: "password-strength-checker",
    title: "Password Strength Checker",
    category: "Security & Cryptography",
    path: "/tools/password-strength-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/shield-check.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/shield-check.svg",
    badgeColor: "#FEF2F2",
    keywords: ["password", "strength", "entropy", "crack time"]
  },
  {
    id: "sha256-generator",
    title: "SHA-256 Hash Generator",
    category: "Security & Cryptography",
    path: "/tools/sha256-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/fingerprint.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/fingerprint.svg",
    badgeColor: "#FEF2F2",
    keywords: ["sha256", "sha-256", "hash", "digest", "checksum"]
  },
  {
    id: "sha512-generator",
    title: "SHA-512 Hash Generator",
    category: "Security & Cryptography",
    path: "/tools/sha512-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/fingerprint.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/fingerprint.svg",
    badgeColor: "#FEF2F2",
    keywords: ["sha512", "sha-512", "hash", "digest", "checksum"]
  },
  {
    id: "random-token-generator",
    title: "Random Token Generator",
    category: "Security & Cryptography",
    path: "/tools/random-token-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/key.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/key.svg",
    badgeColor: "#FEF2F2",
    keywords: ["token", "api key", "secret", "hex", "base64"]
  },
  {
    id: "random-string-generator",
    title: "Random String Generator",
    category: "Security & Cryptography",
    path: "/tools/random-string-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/abc.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/abc.svg",
    badgeColor: "#FEF2F2",
    keywords: ["random string", "charset", "secure", "generator"]
  },
  {
    id: "secure-random-number",
    title: "Secure Random Number Generator",
    category: "Security & Cryptography",
    path: "/tools/secure-random-number",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dice-5.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dice-5.svg",
    badgeColor: "#FEF2F2",
    keywords: ["random number", "csprng", "integer", "range"]
  },
  {
    id: "hash-comparison",
    title: "Hash Comparison Tool",
    category: "Security & Cryptography",
    path: "/tools/hash-comparison",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/git-compare.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/git-compare.svg",
    badgeColor: "#FEF2F2",
    keywords: ["hash compare", "verify checksum", "sha256", "sha512"]
  },
  {
    id: "file-hash-checker",
    title: "File Hash Checker",
    category: "Security & Cryptography",
    path: "/tools/file-hash-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-shield.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-shield.svg",
    badgeColor: "#FEF2F2",
    keywords: ["file hash", "checksum", "sha256", "sha512", "verify"]
  },

  // ---------------- TEXT TOOLS (PHASE 1) ----------------
  {
    id: "word-counter",
    title: "Word Counter",
    category: "Text Tools",
    path: "/tools/word-counter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-analytics.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-analytics.svg",
    badgeColor: "#EEF2FF",
    keywords: ["word", "count", "reading time", "sentences", "paragraphs"]
  },
  {
    id: "character-counter",
    title: "Character Counter",
    category: "Text Tools",
    path: "/tools/character-counter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/letter-case.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/letter-case.svg",
    badgeColor: "#EEF2FF",
    keywords: ["character", "length", "bytes", "letters", "count"]
  },
  {
    id: "case-converter",
    title: "Case Converter",
    category: "Text Tools",
    path: "/tools/case-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/typography.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/typography.svg",
    badgeColor: "#EEF2FF",
    keywords: ["uppercase", "lowercase", "title case", "camelCase", "snake_case", "kebab-case"]
  },
  {
    id: "remove-empty-lines",
    title: "Remove Empty Lines",
    category: "Text Tools",
    path: "/tools/remove-empty-lines",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/line-height.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/line-height.svg",
    badgeColor: "#EEF2FF",
    keywords: ["blank lines", "empty lines", "clean text", "trim"]
  },
  {
    id: "remove-duplicate-lines",
    title: "Remove Duplicate Lines",
    category: "Text Tools",
    path: "/tools/remove-duplicate-lines",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list-check.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list-check.svg",
    badgeColor: "#EEF2FF",
    keywords: ["deduplicate", "unique lines", "duplicates", "filter"]
  },
  {
    id: "reverse-text",
    title: "Reverse Text",
    category: "Text Tools",
    path: "/tools/reverse-text",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/arrows-left-right.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/arrows-left-right.svg",
    badgeColor: "#EEF2FF",
    keywords: ["reverse", "backwards", "flip text", "mirror"]
  },
  {
    id: "text-diff-checker",
    title: "Text Diff Checker",
    category: "Text Tools",
    path: "/tools/text-diff-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/git-compare.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/git-compare.svg",
    badgeColor: "#EEF2FF",
    keywords: ["diff", "compare", "text compare", "changes"]
  },
  {
    id: "text-repeater",
    title: "Text Repeater",
    category: "Text Tools",
    path: "/tools/text-repeater",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/repeat.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/repeat.svg",
    badgeColor: "#EEF2FF",
    keywords: ["repeat", "multiply text", "duplicate string"]
  },
  {
    id: "text-sorter",
    title: "Text Sorter",
    category: "Text Tools",
    path: "/tools/text-sorter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sort-ascending-letters.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sort-ascending-letters.svg",
    badgeColor: "#EEF2FF",
    keywords: ["sort lines", "alphabetical", "natural sort", "shuffle"]
  },
  {
    id: "text-to-ascii",
    title: "Text to ASCII",
    category: "Text Tools",
    path: "/tools/text-to-ascii",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hash.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hash.svg",
    badgeColor: "#EEF2FF",
    keywords: ["ascii", "char code", "decimal", "encode"]
  },
  {
    id: "ascii-to-text",
    title: "ASCII to Text",
    category: "Text Tools",
    path: "/tools/ascii-to-text",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/abc.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/abc.svg",
    badgeColor: "#EEF2FF",
    keywords: ["ascii", "decode", "char code to text"]
  },
  {
    id: "text-to-binary",
    title: "Text to Binary",
    category: "Text Tools",
    path: "/tools/text-to-binary",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    badgeColor: "#EEF2FF",
    keywords: ["binary", "bits", "utf8", "encode"]
  },
  {
    id: "binary-to-text",
    title: "Binary to Text",
    category: "Text Tools",
    path: "/tools/binary-to-text",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary-tree.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary-tree.svg",
    badgeColor: "#EEF2FF",
    keywords: ["binary", "decode", "0101", "text"]
  },
  {
    id: "text-splitter",
    title: "Text Splitter",
    category: "Text Tools",
    path: "/tools/text-splitter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/cut.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/cut.svg",
    badgeColor: "#EEF2FF",
    keywords: ["split", "delimiter", "chunks", "regex split"]
  },
  {
    id: "character-remover",
    title: "Character Remover",
    category: "Text Tools",
    path: "/tools/character-remover",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/backspace.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/backspace.svg",
    badgeColor: "#EEF2FF",
    keywords: ["strip characters", "remove digits", "remove punctuation"]
  },
  {
    id: "character-replacer",
    title: "Character Replacer",
    category: "Text Tools",
    path: "/tools/character-replacer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/replace.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/replace.svg",
    badgeColor: "#EEF2FF",
    keywords: ["find and replace", "substitute", "text replace"]
  },
  {
    id: "space-remover",
    title: "Space Remover",
    category: "Text Tools",
    path: "/tools/space-remover",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/space.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/space.svg",
    badgeColor: "#EEF2FF",
    keywords: ["spaces", "whitespace", "collapse spaces", "trim"]
  },
  {
    id: "tabs-to-spaces",
    title: "Tabs to Spaces",
    category: "Text Tools",
    path: "/tools/tabs-to-spaces",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/indent-increase.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/indent-increase.svg",
    badgeColor: "#EEF2FF",
    keywords: ["tabs", "spaces", "indentation", "format"]
  },
  {
    id: "duplicate-word-remover",
    title: "Duplicate Word Remover",
    category: "Text Tools",
    path: "/tools/duplicate-word-remover",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/filter-off.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/filter-off.svg",
    badgeColor: "#EEF2FF",
    keywords: ["duplicate words", "deduplicate words", "repeated words"]
  },
  {
    id: "text-trimmer",
    title: "Text Trimmer",
    category: "Text Tools",
    path: "/tools/text-trimmer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scissors.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scissors.svg",
    badgeColor: "#EEF2FF",
    keywords: ["trim", "strip", "truncate", "clean text"]
  },
  {
    id: "reverse-words",
    title: "Reverse Words",
    category: "Text Tools",
    path: "/tools/reverse-words",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/switch-horizontal.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/switch-horizontal.svg",
    badgeColor: "#EEF2FF",
    keywords: ["reverse words", "word order", "flip words"]
  },
  {
    id: "comma-inserter",
    title: "Comma Inserter",
    category: "Text Tools",
    path: "/tools/comma-inserter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list.svg",
    badgeColor: "#EEF2FF",
    keywords: ["comma", "join list", "csv list", "delimiter"]
  },
  {
    id: "text-pattern-finder",
    title: "Text Pattern Finder",
    category: "Text Tools",
    path: "/tools/text-pattern-finder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/search.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/search.svg",
    badgeColor: "#EEF2FF",
    keywords: ["pattern", "regex", "search", "find matches"]
  },
  {
    id: "random-sentence-generator",
    title: "Random Sentence Generator",
    category: "Text Tools",
    path: "/tools/random-sentence-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/blockquote.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/blockquote.svg",
    badgeColor: "#EEF2FF",
    keywords: ["random sentence", "placeholder text", "sample prose"]
  },
  {
    id: "ascii-art-generator",
    title: "ASCII Art Generator",
    category: "Text Tools",
    path: "/tools/ascii-art-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/artboard.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/artboard.svg",
    badgeColor: "#EEF2FF",
    keywords: ["ascii art", "banner", "figlet", "block text"]
  },

  // ---------------- ENCODING & DECODING (PHASE 1) ----------------
  {
    id: "base64-encoder",
    title: "Base64 Encoder",
    category: "Encoding & Decoding",
    path: "/tools/base64-encoder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock-code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock-code.svg",
    badgeColor: "#F5F3FF",
    keywords: ["base64", "encode", "url safe"]
  },
  {
    id: "base64-decoder",
    title: "Base64 Decoder",
    category: "Encoding & Decoding",
    path: "/tools/base64-decoder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock-open.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock-open.svg",
    badgeColor: "#F5F3FF",
    keywords: ["base64", "decode", "utf8"]
  },
  {
    id: "url-encoder",
    title: "URL Encoder",
    category: "Encoding & Decoding",
    path: "/tools/url-encoder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    badgeColor: "#F5F3FF",
    keywords: ["url", "percent encode", "uri"]
  },
  {
    id: "url-decoder",
    title: "URL Decoder",
    category: "Encoding & Decoding",
    path: "/tools/url-decoder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/unlink.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/unlink.svg",
    badgeColor: "#F5F3FF",
    keywords: ["url", "decode", "unescape uri"]
  },
  {
    id: "html-encoder",
    title: "HTML Encoder",
    category: "Encoding & Decoding",
    path: "/tools/html-encoder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code.svg",
    badgeColor: "#F5F3FF",
    keywords: ["html", "entities", "escape", "encode"]
  },
  {
    id: "html-decoder",
    title: "HTML Decoder",
    category: "Encoding & Decoding",
    path: "/tools/html-decoder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code-off.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code-off.svg",
    badgeColor: "#F5F3FF",
    keywords: ["html", "entities", "unescape", "decode"]
  },
  {
    id: "hex-to-binary",
    title: "Hexadecimal to Binary",
    category: "Encoding & Decoding",
    path: "/tools/hex-to-binary",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    badgeColor: "#F5F3FF",
    keywords: ["hex", "binary", "convert", "base16"]
  },
  {
    id: "binary-to-hex",
    title: "Binary to Hexadecimal",
    category: "Encoding & Decoding",
    path: "/tools/binary-to-hex",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    badgeColor: "#F5F3FF",
    keywords: ["binary", "hex", "convert", "base2"]
  },
  {
    id: "ascii-to-hex",
    title: "ASCII to Hexadecimal",
    category: "Encoding & Decoding",
    path: "/tools/ascii-to-hex",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hexagons.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hexagons.svg",
    badgeColor: "#F5F3FF",
    keywords: ["ascii", "hex", "bytes", "encode"]
  },
  {
    id: "hex-to-ascii",
    title: "Hexadecimal to ASCII",
    category: "Encoding & Decoding",
    path: "/tools/hex-to-ascii",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hexagons.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hexagons.svg",
    badgeColor: "#F5F3FF",
    keywords: ["hex", "ascii", "decode", "bytes"]
  },
  {
    id: "text-to-unicode",
    title: "Text to Unicode",
    category: "Encoding & Decoding",
    path: "/tools/text-to-unicode",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/language.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/language.svg",
    badgeColor: "#F5F3FF",
    keywords: ["unicode", "escape", "codepoint", "utf16"]
  },
  {
    id: "unicode-to-text",
    title: "Unicode to Text",
    category: "Encoding & Decoding",
    path: "/tools/unicode-to-text",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/language.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/language.svg",
    badgeColor: "#F5F3FF",
    keywords: ["unicode", "decode", "unescape", "text"]
  },
  {
    id: "decimal-to-hex",
    title: "Decimal to Hexadecimal",
    category: "Encoding & Decoding",
    path: "/tools/decimal-to-hex",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/number.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/number.svg",
    badgeColor: "#F5F3FF",
    keywords: ["decimal", "hex", "base10", "base16"]
  },
  {
    id: "hex-to-decimal",
    title: "Hexadecimal to Decimal",
    category: "Encoding & Decoding",
    path: "/tools/hex-to-decimal",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/number.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/number.svg",
    badgeColor: "#F5F3FF",
    keywords: ["hex", "decimal", "base16", "base10"]
  },

  // ---------------- CALCULATORS (PHASE 3) ----------------
  {
    id: "scientific-calculator",
    title: "Scientific Calculator",
    category: "Calculators",
    path: "/tools/scientific-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calculator.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calculator.svg",
    badgeColor: "#FFFBEB",
    keywords: ["calculator", "scientific", "trig", "log", "math"]
  },
  {
    id: "percentage-calculator",
    title: "Percentage Calculator",
    category: "Calculators",
    path: "/tools/percentage-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/percentage.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/percentage.svg",
    badgeColor: "#FFFBEB",
    keywords: ["percentage", "percent", "ratio", "discount", "change"]
  },
  {
    id: "average-calculator",
    title: "Average Calculator",
    category: "Calculators",
    path: "/tools/average-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-avg.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-avg.svg",
    badgeColor: "#FFFBEB",
    keywords: ["average", "mean", "sum", "statistics"]
  },
  {
    id: "mean-median-mode-calculator",
    title: "Mean, Median & Mode Calculator",
    category: "Calculators",
    path: "/tools/mean-median-mode-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-bar.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-bar.svg",
    badgeColor: "#FFFBEB",
    keywords: ["mean", "median", "mode", "statistics", "range"]
  },
  {
    id: "standard-deviation-calculator",
    title: "Standard Deviation Calculator",
    category: "Calculators",
    path: "/tools/standard-deviation-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-bell-curve.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-bell-curve.svg",
    badgeColor: "#FFFBEB",
    keywords: ["standard deviation", "variance", "sigma", "statistics"]
  },
  {
    id: "gcd-lcm-calculator",
    title: "GCD & LCM Calculator",
    category: "Calculators",
    path: "/tools/gcd-lcm-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math.svg",
    badgeColor: "#FFFBEB",
    keywords: ["gcd", "lcm", "hcf", "greatest common divisor"]
  },
  {
    id: "prime-factorization-calculator",
    title: "Prime Factorization Calculator",
    category: "Calculators",
    path: "/tools/prime-factorization-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary-tree.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary-tree.svg",
    badgeColor: "#FFFBEB",
    keywords: ["prime", "factorization", "factors", "divisors"]
  },
  {
    id: "quadratic-equation-solver",
    title: "Quadratic Equation Solver",
    category: "Calculators",
    path: "/tools/quadratic-equation-solver",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-function.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-function.svg",
    badgeColor: "#FFFBEB",
    keywords: ["quadratic", "roots", "equation", "discriminant", "algebra"]
  },
  {
    id: "permutation-combination-calculator",
    title: "Permutation & Combination Calculator",
    category: "Calculators",
    path: "/tools/permutation-combination-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-symbols.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-symbols.svg",
    badgeColor: "#FFFBEB",
    keywords: ["npr", "ncr", "permutation", "combination", "probability"]
  },
  {
    id: "factorial-calculator",
    title: "Factorial Calculator",
    category: "Calculators",
    path: "/tools/factorial-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/exclamation-mark.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/exclamation-mark.svg",
    badgeColor: "#FFFBEB",
    keywords: ["factorial", "n!", "bigint", "math"]
  },
  {
    id: "fibonacci-calculator",
    title: "Fibonacci Calculator",
    category: "Calculators",
    path: "/tools/fibonacci-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/spiral.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/spiral.svg",
    badgeColor: "#FFFBEB",
    keywords: ["fibonacci", "sequence", "series", "golden ratio"]
  },
  {
    id: "prime-number-calculator",
    title: "Prime Number Calculator",
    category: "Calculators",
    path: "/tools/prime-number-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/number.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/number.svg",
    badgeColor: "#FFFBEB",
    keywords: ["prime", "primality", "prime range", "number"]
  },
  {
    id: "matrix-transpose-calculator",
    title: "Matrix Transpose Calculator",
    category: "Calculators",
    path: "/tools/matrix-transpose-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/matrix.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/matrix.svg",
    badgeColor: "#FFFBEB",
    keywords: ["matrix", "transpose", "linear algebra"]
  },
  {
    id: "matrix-subtraction-calculator",
    title: "Matrix Subtraction Calculator",
    category: "Calculators",
    path: "/tools/matrix-subtraction-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/matrix.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/matrix.svg",
    badgeColor: "#FFFBEB",
    keywords: ["matrix", "subtraction", "addition", "linear algebra"]
  },
  {
    id: "rectangle-area-calculator",
    title: "Rectangle Area Calculator",
    category: "Calculators",
    path: "/tools/rectangle-area-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/rectangle.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/rectangle.svg",
    badgeColor: "#FFFBEB",
    keywords: ["rectangle", "area", "perimeter", "diagonal", "geometry"]
  },
  {
    id: "binary-division-calculator",
    title: "Binary Division Calculator",
    category: "Calculators",
    path: "/tools/binary-division-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    badgeColor: "#FFFBEB",
    keywords: ["binary", "division", "quotient", "remainder"]
  },
  {
    id: "convolution-calculator",
    title: "Convolution Calculator",
    category: "Calculators",
    path: "/tools/convolution-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/wave-sine.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/wave-sine.svg",
    badgeColor: "#FFFBEB",
    keywords: ["convolution", "dsp", "signal", "sequence"]
  },
  {
    id: "modular-inverse-calculator",
    title: "Modular Inverse Calculator",
    category: "Calculators",
    path: "/tools/modular-inverse-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-integrals.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-integrals.svg",
    badgeColor: "#FFFBEB",
    keywords: ["modular inverse", "mod", "euclidean", "cryptography"]
  },
  {
    id: "coefficient-of-variation-calculator",
    title: "Coefficient of Variation Calculator",
    category: "Calculators",
    path: "/tools/coefficient-of-variation-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-line.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-line.svg",
    badgeColor: "#FFFBEB",
    keywords: ["coefficient of variation", "cv", "statistics", "dispersion"]
  },
  {
    id: "simpsons-rule-calculator",
    title: "Simpson's Rule Calculator",
    category: "Calculators",
    path: "/tools/simpsons-rule-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-integral-x.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-integral-x.svg",
    badgeColor: "#FFFBEB",
    keywords: ["simpson", "integral", "calculus", "numerical integration"]
  },

  // ---------------- UNIT CONVERTERS (PHASE 3) ----------------
  {
    id: "length-converter",
    title: "Length Converter",
    category: "Unit Converters",
    path: "/tools/length-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/ruler.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/ruler.svg",
    badgeColor: "#ECFEFF",
    keywords: ["length", "meter", "mile", "feet", "inch", "km"]
  },
  {
    id: "weight-mass-converter",
    title: "Weight & Mass Converter",
    category: "Unit Converters",
    path: "/tools/weight-mass-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scale.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scale.svg",
    badgeColor: "#ECFEFF",
    keywords: ["weight", "mass", "kg", "pound", "ounce", "gram"]
  },
  {
    id: "temperature-converter",
    title: "Temperature Converter",
    category: "Unit Converters",
    path: "/tools/temperature-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/temperature.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/temperature.svg",
    badgeColor: "#ECFEFF",
    keywords: ["temperature", "celsius", "fahrenheit", "kelvin", "rankine"]
  },
  {
    id: "data-storage-converter",
    title: "Data Storage Converter",
    category: "Unit Converters",
    path: "/tools/data-storage-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/database.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/database.svg",
    badgeColor: "#ECFEFF",
    keywords: ["data", "bytes", "kb", "mb", "gb", "tb", "gib"]
  },
  {
    id: "speed-converter",
    title: "Speed Converter",
    category: "Unit Converters",
    path: "/tools/speed-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/gauge.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/gauge.svg",
    badgeColor: "#ECFEFF",
    keywords: ["speed", "velocity", "mph", "kmh", "knot", "mach"]
  },
  {
    id: "area-converter",
    title: "Area Converter",
    category: "Unit Converters",
    path: "/tools/area-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dimensions.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dimensions.svg",
    badgeColor: "#ECFEFF",
    keywords: ["area", "square feet", "acre", "hectare", "sqm"]
  },
  {
    id: "volume-converter",
    title: "Volume Converter",
    category: "Unit Converters",
    path: "/tools/volume-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/flask.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/flask.svg",
    badgeColor: "#ECFEFF",
    keywords: ["volume", "liter", "gallon", "cup", "ml", "cubic"]
  },
  {
    id: "energy-converter",
    title: "Energy Converter",
    category: "Unit Converters",
    path: "/tools/energy-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/bolt.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/bolt.svg",
    badgeColor: "#ECFEFF",
    keywords: ["energy", "joule", "calorie", "kwh", "btu"]
  },
  {
    id: "pressure-converter",
    title: "Pressure Converter",
    category: "Unit Converters",
    path: "/tools/pressure-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dashboard.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dashboard.svg",
    badgeColor: "#ECFEFF",
    keywords: ["pressure", "pascal", "bar", "psi", "atm", "torr"]
  },
  {
    id: "time-converter",
    title: "Time Converter",
    category: "Unit Converters",
    path: "/tools/time-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock.svg",
    badgeColor: "#ECFEFF",
    keywords: ["time", "seconds", "hours", "days", "milliseconds", "years"]
  },
  {
    id: "angle-converter",
    title: "Angle Converter",
    category: "Unit Converters",
    path: "/tools/angle-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/angle.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/angle.svg",
    badgeColor: "#ECFEFF",
    keywords: ["angle", "degree", "radian", "gradian", "arcminute"]
  },
  {
    id: "frequency-converter",
    title: "Frequency Converter",
    category: "Unit Converters",
    path: "/tools/frequency-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/activity.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/activity.svg",
    badgeColor: "#ECFEFF",
    keywords: ["frequency", "hz", "khz", "mhz", "ghz", "rpm"]
  },
  {
    id: "electrical-unit-converter",
    title: "Electrical Unit Converter",
    category: "Unit Converters",
    path: "/tools/electrical-unit-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/plug.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/plug.svg",
    badgeColor: "#ECFEFF",
    keywords: ["electrical", "ampere", "volt", "ohm", "farad", "coulomb"]
  },
  {
    id: "engineering-unit-converter",
    title: "Engineering Unit Converter",
    category: "Unit Converters",
    path: "/tools/engineering-unit-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/settings.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/settings.svg",
    badgeColor: "#ECFEFF",
    keywords: ["engineering", "force", "torque", "density", "flow rate", "newton"]
  },
  {
    id: "power-converter",
    title: "Power Converter",
    category: "Unit Converters",
    path: "/tools/power-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/battery-charging.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/battery-charging.svg",
    badgeColor: "#ECFEFF",
    keywords: ["power", "watt", "kilowatt", "horsepower", "hp"]
  },
  {
    id: "radians-converter",
    title: "Radians Converter",
    category: "Unit Converters",
    path: "/tools/radians-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-pi.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/math-pi.svg",
    badgeColor: "#ECFEFF",
    keywords: ["radians", "degrees", "pi", "angle", "convert"]
  },

  // ---------------- CSV & DATA TOOLS (PHASE 5) ----------------
  {
    id: "csv-to-json",
    title: "CSV to JSON",
    category: "CSV & Data Tools",
    path: "/tools/csv-to-json",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-spreadsheet.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-spreadsheet.svg",
    badgeColor: "#ECFDF5",
    keywords: ["csv", "json", "convert", "parse"]
  },
  {
    id: "json-to-csv",
    title: "JSON to CSV",
    category: "CSV & Data Tools",
    path: "/tools/json-to-csv",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-export.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-export.svg",
    badgeColor: "#ECFDF5",
    keywords: ["json", "csv", "export", "flatten"]
  },
  {
    id: "csv-duplicate-remover",
    title: "CSV Duplicate Remover",
    category: "CSV & Data Tools",
    path: "/tools/csv-duplicate-remover",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-minus.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-minus.svg",
    badgeColor: "#ECFDF5",
    keywords: ["csv", "duplicates", "dedupe", "unique"]
  },
  {
    id: "csv-merger",
    title: "CSV Merger",
    category: "CSV & Data Tools",
    path: "/tools/csv-merger",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-plus.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-plus.svg",
    badgeColor: "#ECFDF5",
    keywords: ["csv", "merge", "combine", "join"]
  },
  {
    id: "csv-splitter",
    title: "CSV Splitter",
    category: "CSV & Data Tools",
    path: "/tools/csv-splitter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/columns.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/columns.svg",
    badgeColor: "#ECFDF5",
    keywords: ["csv", "split", "chunks", "group by"]
  },
  {
    id: "csv-cleaner",
    title: "CSV Cleaner",
    category: "CSV & Data Tools",
    path: "/tools/csv-cleaner",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/wash.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/wash.svg",
    badgeColor: "#ECFDF5",
    keywords: ["csv", "clean", "trim", "normalize"]
  },
  {
    id: "csv-column-extractor",
    title: "CSV Column Extractor",
    category: "CSV & Data Tools",
    path: "/tools/csv-column-extractor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-column.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-column.svg",
    badgeColor: "#ECFDF5",
    keywords: ["csv", "column", "extract", "filter columns"]
  },
  {
    id: "csv-viewer",
    title: "CSV Viewer",
    category: "CSV & Data Tools",
    path: "/tools/csv-viewer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table.svg",
    badgeColor: "#ECFDF5",
    keywords: ["csv", "viewer", "table", "sort", "search"]
  },
  {
    id: "random-data-generator",
    title: "Random Data Generator",
    category: "CSV & Data Tools",
    path: "/tools/random-data-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/database-plus.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/database-plus.svg",
    badgeColor: "#ECFDF5",
    keywords: ["mock data", "random data", "json", "csv", "sql"]
  },
  {
    id: "number-sorter",
    title: "Number Sorter",
    category: "CSV & Data Tools",
    path: "/tools/number-sorter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sort-ascending-numbers.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sort-ascending-numbers.svg",
    badgeColor: "#ECFDF5",
    keywords: ["sort numbers", "ascending", "descending"]
  },
  {
    id: "number-filter",
    title: "Number Filter",
    category: "CSV & Data Tools",
    path: "/tools/number-filter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/filter.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/filter.svg",
    badgeColor: "#ECFDF5",
    keywords: ["filter numbers", "even", "odd", "prime", "range"]
  },
  {
    id: "number-list-generator",
    title: "Number List Generator",
    category: "CSV & Data Tools",
    path: "/tools/number-list-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list-numbers.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list-numbers.svg",
    badgeColor: "#ECFDF5",
    keywords: ["sequence", "number list", "range generator"]
  },
  {
    id: "email-extractor",
    title: "Email Address Extractor",
    category: "CSV & Data Tools",
    path: "/tools/email-extractor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/mail-search.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/mail-search.svg",
    badgeColor: "#ECFDF5",
    keywords: ["email", "extract emails", "scrape"]
  },
  {
    id: "empty-row-remover",
    title: "Empty Row Remover",
    category: "CSV & Data Tools",
    path: "/tools/empty-row-remover",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/row-remove.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/row-remove.svg",
    badgeColor: "#ECFDF5",
    keywords: ["empty row", "csv", "clean rows"]
  },
  {
    id: "url-list-cleaner",
    title: "URL List Cleaner",
    category: "CSV & Data Tools",
    path: "/tools/url-list-cleaner",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    badgeColor: "#ECFDF5",
    keywords: ["url cleaner", "utm", "deduplicate urls"]
  },
  {
    id: "json-to-xml",
    title: "JSON to XML",
    category: "CSV & Data Tools",
    path: "/tools/json-to-xml",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-code.svg",
    badgeColor: "#ECFDF5",
    keywords: ["json to xml", "convert", "xml"]
  },
  {
    id: "xml-to-json",
    title: "XML to JSON",
    category: "CSV & Data Tools",
    path: "/tools/xml-to-json",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/braces.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/braces.svg",
    badgeColor: "#ECFDF5",
    keywords: ["xml to json", "convert", "json"]
  },
  {
    id: "csv-formatter",
    title: "CSV Formatter",
    category: "CSV & Data Tools",
    path: "/tools/csv-formatter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-options.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/table-options.svg",
    badgeColor: "#ECFDF5",
    keywords: ["csv format", "delimiter", "tsv", "align"]
  },
  {
    id: "sample-size-calculator",
    title: "Sample Size Calculator",
    category: "CSV & Data Tools",
    path: "/tools/sample-size-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-dots.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chart-dots.svg",
    badgeColor: "#ECFDF5",
    keywords: ["sample size", "statistics", "survey", "cochran"]
  },

  // ---------------- TIME & DATE TOOLS (PHASE 6) ----------------
  {
    id: "digital-clock",
    title: "Digital Clock",
    category: "Time & Date Tools",
    path: "/tools/digital-clock",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock.svg",
    badgeColor: "#FFF7ED",
    keywords: ["clock", "digital clock", "time", "24h", "12h"]
  },
  {
    id: "millisecond-clock",
    title: "Millisecond Clock",
    category: "Time & Date Tools",
    path: "/tools/millisecond-clock",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock-hour-4.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock-hour-4.svg",
    badgeColor: "#FFF7ED",
    keywords: ["millisecond clock", "precise time", "epoch", "iso"]
  },
  {
    id: "count-up-timer",
    title: "Count Up Timer",
    category: "Time & Date Tools",
    path: "/tools/count-up-timer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hourglass-low.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hourglass-low.svg",
    badgeColor: "#FFF7ED",
    keywords: ["count up", "timer", "elapsed time", "since"]
  },
  {
    id: "countdown-timer",
    title: "Countdown Timer",
    category: "Time & Date Tools",
    path: "/tools/countdown-timer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hourglass.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/hourglass.svg",
    badgeColor: "#FFF7ED",
    keywords: ["countdown", "timer", "pomodoro", "alarm"]
  },
  {
    id: "stopwatch",
    title: "Stopwatch",
    category: "Time & Date Tools",
    path: "/tools/stopwatch",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/stopwatch.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/stopwatch.svg",
    badgeColor: "#FFF7ED",
    keywords: ["stopwatch", "laps", "timer", "split time"]
  },
  {
    id: "world-clock",
    title: "World Clock",
    category: "Time & Date Tools",
    path: "/tools/world-clock",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/world.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/world.svg",
    badgeColor: "#FFF7ED",
    keywords: ["world clock", "timezones", "cities", "utc"]
  },
  {
    id: "date-difference-calculator",
    title: "Date Difference Calculator",
    category: "Time & Date Tools",
    path: "/tools/date-difference-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar-stats.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar-stats.svg",
    badgeColor: "#FFF7ED",
    keywords: ["date difference", "duration", "years", "months", "days"]
  },
  {
    id: "age-calculator",
    title: "Age Calculator",
    category: "Time & Date Tools",
    path: "/tools/age-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/cake.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/cake.svg",
    badgeColor: "#FFF7ED",
    keywords: ["age", "birthday", "years", "days lived"]
  },
  {
    id: "days-between-dates",
    title: "Days Between Dates",
    category: "Time & Date Tools",
    path: "/tools/days-between-dates",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar-event.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar-event.svg",
    badgeColor: "#FFF7ED",
    keywords: ["days between", "date count", "calendar days"]
  },
  {
    id: "unix-timestamp-converter",
    title: "Unix Timestamp Converter",
    category: "Time & Date Tools",
    path: "/tools/unix-timestamp-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock-code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock-code.svg",
    badgeColor: "#FFF7ED",
    keywords: ["unix", "epoch", "timestamp", "utc", "iso"]
  },
  {
    id: "unix-timestamp-generator",
    title: "Unix Timestamp Generator",
    category: "Time & Date Tools",
    path: "/tools/unix-timestamp-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock-plus.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/clock-plus.svg",
    badgeColor: "#FFF7ED",
    keywords: ["unix", "epoch", "timestamp generator"]
  },
  {
    id: "time-zone-converter",
    title: "Time Zone Converter",
    category: "Time & Date Tools",
    path: "/tools/time-zone-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/timezone.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/timezone.svg",
    badgeColor: "#FFF7ED",
    keywords: ["timezone", "convert time", "dst", "iana"]
  },
  {
    id: "leap-year-checker",
    title: "Leap Year Checker",
    category: "Time & Date Tools",
    path: "/tools/leap-year-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar-check.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar-check.svg",
    badgeColor: "#FFF7ED",
    keywords: ["leap year", "gregorian", "366 days"]
  },
  {
    id: "calendar",
    title: "Calendar",
    category: "Time & Date Tools",
    path: "/tools/calendar",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar.svg",
    badgeColor: "#FFF7ED",
    keywords: ["calendar", "month", "year", "day of year"]
  },
  {
    id: "working-days-calculator",
    title: "Working Days Calculator",
    category: "Time & Date Tools",
    path: "/tools/working-days-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/briefcase.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/briefcase.svg",
    badgeColor: "#FFF7ED",
    keywords: ["working days", "business days", "holidays", "weekends"]
  },

  // ---------------- SEO TOOLS (PHASE 7) ----------------
  {
    id: "meta-tag-checker",
    title: "Meta Tag Checker",
    category: "SEO Tools",
    path: "/tools/meta-tag-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/tags.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/tags.svg",
    badgeColor: "#FEFCE8",
    keywords: ["meta tags", "seo", "open graph", "twitter card"]
  },
  {
    id: "sitemap-checker",
    title: "Sitemap Checker",
    category: "SEO Tools",
    path: "/tools/sitemap-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sitemap.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sitemap.svg",
    badgeColor: "#FEFCE8",
    keywords: ["sitemap", "xml", "seo", "urls"]
  },
  {
    id: "robots-txt-checker",
    title: "Robots.txt Checker",
    category: "SEO Tools",
    path: "/tools/robots-txt-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/robot.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/robot.svg",
    badgeColor: "#FEFCE8",
    keywords: ["robots.txt", "crawler", "disallow", "seo"]
  },
  {
    id: "canonical-url-checker",
    title: "Canonical URL Checker",
    category: "SEO Tools",
    path: "/tools/canonical-url-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    badgeColor: "#FEFCE8",
    keywords: ["canonical", "duplicate content", "seo"]
  },
  {
    id: "broken-link-checker",
    title: "Broken Link Checker",
    category: "SEO Tools",
    path: "/tools/broken-link-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/unlink.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/unlink.svg",
    badgeColor: "#FEFCE8",
    keywords: ["broken links", "404", "link checker", "seo"]
  },
  {
    id: "website-title-checker",
    title: "Website Title Checker",
    category: "SEO Tools",
    path: "/tools/website-title-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/heading.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/heading.svg",
    badgeColor: "#FEFCE8",
    keywords: ["title tag", "serp", "seo", "length"]
  },
  {
    id: "h1-tag-checker",
    title: "H1 Tag Checker",
    category: "SEO Tools",
    path: "/tools/h1-tag-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/h-1.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/h-1.svg",
    badgeColor: "#FEFCE8",
    keywords: ["h1", "heading", "seo", "structure"]
  },
  {
    id: "noindex-checker",
    title: "Noindex Checker",
    category: "SEO Tools",
    path: "/tools/noindex-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/eye-off.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/eye-off.svg",
    badgeColor: "#FEFCE8",
    keywords: ["noindex", "nofollow", "x-robots-tag", "indexing"]
  },
  {
    id: "open-graph-generator",
    title: "Open Graph Generator",
    category: "SEO Tools",
    path: "/tools/open-graph-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/share.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/share.svg",
    badgeColor: "#FEFCE8",
    keywords: ["open graph", "og tags", "twitter card", "social preview"]
  },
  {
    id: "favicon-checker",
    title: "Favicon Checker",
    category: "SEO Tools",
    path: "/tools/favicon-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/icons.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/icons.svg",
    badgeColor: "#FEFCE8",
    keywords: ["favicon", "apple-touch-icon", "site icon"]
  },
  {
    id: "page-size-checker",
    title: "Page Size Checker",
    category: "SEO Tools",
    path: "/tools/page-size-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-analytics.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-analytics.svg",
    badgeColor: "#FEFCE8",
    keywords: ["page size", "html bytes", "performance"]
  },
  {
    id: "website-link-extractor",
    title: "Website Link Extractor",
    category: "SEO Tools",
    path: "/tools/website-link-extractor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/external-link.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/external-link.svg",
    badgeColor: "#FEFCE8",
    keywords: ["extract links", "internal links", "external links"]
  },
  {
    id: "meta-description-checker",
    title: "Meta Description Checker",
    category: "SEO Tools",
    path: "/tools/meta-description-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-description.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-description.svg",
    badgeColor: "#FEFCE8",
    keywords: ["meta description", "serp snippet", "seo"]
  },
  {
    id: "redirect-checker",
    title: "Redirect Checker",
    category: "SEO Tools",
    path: "/tools/redirect-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/route.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/route.svg",
    badgeColor: "#FEFCE8",
    keywords: ["redirect", "301", "302", "http hops"]
  },
  {
    id: "sitemap-xml-generator",
    title: "Sitemap XML Generator",
    category: "SEO Tools",
    path: "/tools/sitemap-xml-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sitemap.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/sitemap.svg",
    badgeColor: "#FEFCE8",
    keywords: ["sitemap generator", "xml sitemap", "seo"]
  },
  {
    id: "robots-txt-generator",
    title: "Robots.txt Generator",
    category: "SEO Tools",
    path: "/tools/robots-txt-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/robot.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/robot.svg",
    badgeColor: "#FEFCE8",
    keywords: ["robots.txt", "generator", "disallow", "allow"]
  },
  {
    id: "web-manifest-generator",
    title: "Web Manifest Generator",
    category: "SEO Tools",
    path: "/tools/web-manifest-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/app-window.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/app-window.svg",
    badgeColor: "#FEFCE8",
    keywords: ["web manifest", "website manifest generator", "pwa", "webmanifest"]
  },
  {
    id: "favicon-generator",
    title: "Favicon Generator",
    category: "SEO Tools",
    path: "/tools/favicon-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo.svg",
    badgeColor: "#FEFCE8",
    keywords: ["favicon generator", "ico", "apple-touch-icon", "png"]
  },

  // ---------------- NETWORKING TOOLS (PHASE 7) ----------------
  {
    id: "dns-lookup",
    title: "DNS Lookup",
    category: "Networking Tools",
    path: "/tools/dns-lookup",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/world-www.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/world-www.svg",
    badgeColor: "#EFF6FF",
    keywords: ["dns", "a record", "aaaa", "mx", "ns", "txt", "cname"]
  },
  {
    id: "mx-record-checker",
    title: "MX Record Checker",
    category: "Networking Tools",
    path: "/tools/mx-record-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/mail.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/mail.svg",
    badgeColor: "#EFF6FF",
    keywords: ["mx", "mail exchange", "dns", "email"]
  },
  {
    id: "cname-record-checker",
    title: "CNAME Record Checker",
    category: "Networking Tools",
    path: "/tools/cname-record-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    badgeColor: "#EFF6FF",
    keywords: ["cname", "dns alias", "subdomain"]
  },
  {
    id: "ns-record-checker",
    title: "NS Record Checker",
    category: "Networking Tools",
    path: "/tools/ns-record-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/server.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/server.svg",
    badgeColor: "#EFF6FF",
    keywords: ["ns", "nameserver", "dns"]
  },
  {
    id: "txt-record-checker",
    title: "TXT Record Checker",
    category: "Networking Tools",
    path: "/tools/txt-record-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-text.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-text.svg",
    badgeColor: "#EFF6FF",
    keywords: ["txt", "spf", "dkim", "dns verification"]
  },
  {
    id: "ssl-certificate-checker",
    title: "SSL Certificate Checker",
    category: "Networking Tools",
    path: "/tools/ssl-certificate-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/certificate.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/certificate.svg",
    badgeColor: "#EFF6FF",
    keywords: ["ssl", "tls", "certificate", "https", "issuer"]
  },
  {
    id: "ssl-expiry-checker",
    title: "SSL Expiry Checker",
    category: "Networking Tools",
    path: "/tools/ssl-expiry-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar-time.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/calendar-time.svg",
    badgeColor: "#EFF6FF",
    keywords: ["ssl expiry", "certificate expiration", "tls validity"]
  },
  {
    id: "http-header-checker",
    title: "HTTP Header Checker",
    category: "Networking Tools",
    path: "/tools/http-header-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list-details.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/list-details.svg",
    badgeColor: "#EFF6FF",
    keywords: ["http headers", "hsts", "csp", "response headers"]
  },
  {
    id: "http2-checker",
    title: "HTTP/2 Checker",
    category: "Networking Tools",
    path: "/tools/http2-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/bolt.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/bolt.svg",
    badgeColor: "#EFF6FF",
    keywords: ["http2", "http/2", "alpn", "protocol"]
  },
  {
    id: "website-uptime-checker",
    title: "Website Uptime Checker",
    category: "Networking Tools",
    path: "/tools/website-uptime-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/activity-heartbeat.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/activity-heartbeat.svg",
    badgeColor: "#EFF6FF",
    keywords: ["uptime", "status", "website up", "availability"]
  },
  {
    id: "website-response-time-checker",
    title: "Website Response Time Checker",
    category: "Networking Tools",
    path: "/tools/website-response-time-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/gauge.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/gauge.svg",
    badgeColor: "#EFF6FF",
    keywords: ["response time", "latency", "ms", "speed"]
  },
  {
    id: "domain-to-ip-converter",
    title: "Domain to IP Converter",
    category: "Networking Tools",
    path: "/tools/domain-to-ip-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/network.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/network.svg",
    badgeColor: "#EFF6FF",
    keywords: ["domain to ip", "ipv4", "ipv6", "resolve"]
  },
  {
    id: "ipv4-to-ipv6-converter",
    title: "IPv4 to IPv6 Converter",
    category: "Networking Tools",
    path: "/tools/ipv4-to-ipv6-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/arrows-exchange.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/arrows-exchange.svg",
    badgeColor: "#EFF6FF",
    keywords: ["ipv4", "ipv6", "6to4", "ip converter"]
  },
  {
    id: "website-metadata-extractor",
    title: "Website Metadata Extractor",
    category: "Networking Tools",
    path: "/tools/website-metadata-extractor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/info-circle.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/info-circle.svg",
    badgeColor: "#EFF6FF",
    keywords: ["metadata", "meta tags", "open graph", "title"]
  },
  {
    id: "website-redirect-checker",
    title: "Website Redirect Checker",
    category: "Networking Tools",
    path: "/tools/website-redirect-checker",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/route.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/route.svg",
    badgeColor: "#EFF6FF",
    keywords: ["redirect checker", "301", "302", "http hops"]
  },

  // ---------------- WEB UTILITIES (PHASE 7) ----------------
  {
    id: "html-previewer",
    title: "HTML Previewer",
    category: "Web Utilities",
    path: "/tools/html-previewer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/eye.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/eye.svg",
    badgeColor: "#FAF5FF",
    keywords: ["html preview", "sandbox", "live html"]
  },
  {
    id: "html-editor",
    title: "HTML Editor",
    category: "Web Utilities",
    path: "/tools/html-editor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-html5.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/brand-html5.svg",
    badgeColor: "#FAF5FF",
    keywords: ["html editor", "code", "live preview"]
  },
  {
    id: "qr-code-generator",
    title: "QR Code Generator",
    category: "Web Utilities",
    path: "/tools/qr-code-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/qrcode.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/qrcode.svg",
    badgeColor: "#FAF5FF",
    keywords: ["qr code", "generator", "png", "svg"]
  },
  {
    id: "qr-code-reader",
    title: "QR Code Reader",
    category: "Web Utilities",
    path: "/tools/qr-code-reader",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scan.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scan.svg",
    badgeColor: "#FAF5FF",
    keywords: ["qr reader", "qr scanner", "decode qr"]
  },
  {
    id: "barcode-generator",
    title: "Barcode Generator",
    category: "Web Utilities",
    path: "/tools/barcode-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/barcode.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/barcode.svg",
    badgeColor: "#FAF5FF",
    keywords: ["barcode", "code128", "ean13", "upc", "generator"]
  },
  {
    id: "barcode-reader",
    title: "Barcode Reader",
    category: "Web Utilities",
    path: "/tools/barcode-reader",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scan.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/scan.svg",
    badgeColor: "#FAF5FF",
    keywords: ["barcode reader", "scanner", "decode barcode"]
  },
  {
    id: "website-color-extractor",
    title: "Website Color Extractor",
    category: "Web Utilities",
    path: "/tools/website-color-extractor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/palette.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/palette.svg",
    badgeColor: "#FAF5FF",
    keywords: ["website colors", "css colors", "palette extractor"]
  },

  // ---------------- EDIT PDF & STIRLING-PDF TOOLS ----------------
  {
    id: "pdf-editor",
    title: "Interactive PDF Editor",
    category: "Edit PDF",
    path: "/convert/pdf-editor",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/edit.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/edit.svg",
    badgeColor: "#EEF2FF",
    keywords: ["edit pdf", "pdf editor", "annotate", "draw", "text", "highlight", "whiteout", "shapes", "pdf-lib"]
  },
  {
    id: "pdf-sign",
    title: "Sign PDF",
    category: "Edit PDF",
    path: "/convert/pdf-sign",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/signature.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/signature.svg",
    badgeColor: "#EEF2FF",
    keywords: ["sign pdf", "signature", "esign", "handwritten signature", "stamp"]
  },
  {
    id: "pdf-fill-forms",
    title: "PDF Form Filler",
    category: "Edit PDF",
    path: "/convert/pdf-fill-forms",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/forms.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/forms.svg",
    badgeColor: "#EEF2FF",
    keywords: ["pdf form", "fill form", "acroform", "interactive pdf"]
  },
  {
    id: "pdf-redact",
    title: "Redact PDF",
    category: "Edit PDF",
    path: "/convert/pdf-redact",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/eye-off.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/eye-off.svg",
    badgeColor: "#FEF2F2",
    keywords: ["redact", "blackout", "pii", "scrub text", "censor pdf"]
  },
  {
    id: "pdf-flatten",
    title: "Flatten PDF",
    category: "Edit PDF",
    path: "/convert/pdf-flatten",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/layers-subtract.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/layers-subtract.svg",
    badgeColor: "#EEF2FF",
    keywords: ["flatten pdf", "flatten forms", "lock fields", "annotations"]
  },
  {
    id: "pdf-sanitize",
    title: "Sanitize PDF",
    category: "Edit PDF",
    path: "/convert/pdf-sanitize",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/shield-check.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/shield-check.svg",
    badgeColor: "#ECFDF5",
    keywords: ["sanitize pdf", "strip javascript", "remove metadata", "scrub pdf", "security"]
  },
  {
    id: "pdf-crop",
    title: "Crop PDF",
    category: "Edit PDF",
    path: "/convert/pdf-crop",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/crop.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/crop.svg",
    badgeColor: "#EEF2FF",
    keywords: ["crop pdf", "trim margins", "cropbox", "resize margins"]
  },
  {
    id: "pdf-nup",
    title: "N-Up / Multi-Page Layout PDF",
    category: "Edit PDF",
    path: "/convert/pdf-nup",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/layout-grid.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/layout-grid.svg",
    badgeColor: "#EEF2FF",
    keywords: ["nup", "2-up", "4-up", "multi page", "sheet layout", "print"]
  },
  {
    id: "pdf-booklet",
    title: "Booklet PDF Maker",
    category: "Edit PDF",
    path: "/convert/pdf-booklet",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/book.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/book.svg",
    badgeColor: "#EEF2FF",
    keywords: ["booklet", "imposition", "saddle stitch", "double sided print"]
  },
  {
    id: "pdf-overlay",
    title: "Overlay / Stamp PDF",
    category: "Edit PDF",
    path: "/convert/pdf-overlay",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/stack-2.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/stack-2.svg",
    badgeColor: "#EEF2FF",
    keywords: ["overlay pdf", "letterhead", "background pdf", "stamp pdf"]
  },
  {
    id: "pdf-resize",
    title: "Resize / Scale PDF Pages",
    category: "Edit PDF",
    path: "/convert/pdf-resize",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dimensions.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/dimensions.svg",
    badgeColor: "#EEF2FF",
    keywords: ["resize pdf", "a4", "letter", "scale pages", "paper size"]
  },
  {
    id: "pdf-blank-pages",
    title: "Remove / Insert Blank Pages",
    category: "Edit PDF",
    path: "/convert/pdf-blank-pages",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-minus.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-minus.svg",
    badgeColor: "#EEF2FF",
    keywords: ["remove blank pages", "insert blank page", "clean scan pdf"]
  },
  {
    id: "pdf-grayscale",
    title: "Grayscale / B&W PDF",
    category: "Optimize PDF",
    path: "/convert/pdf-grayscale",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/contrast.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/contrast.svg",
    badgeColor: "#F0FBFF",
    keywords: ["grayscale pdf", "black and white pdf", "save ink"]
  },
  {
    id: "pdf-inspector",
    title: "PDF Inspector & Security Audit",
    category: "Optimize PDF",
    path: "/convert/pdf-inspector",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-search.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-search.svg",
    badgeColor: "#F0FBFF",
    keywords: ["pdf info", "inspect pdf", "fonts", "pdfbox", "security check"]
  },
  {
    id: "pdf-extract-images",
    title: "Extract Images from PDF",
    category: "Convert from PDF",
    path: "/convert/pdf-extract-images",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo-down.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo-down.svg",
    badgeColor: "#F5F3FF",
    keywords: ["extract images", "pdf images", "rip pictures", "zip"]
  },
  {
    id: "pdf-to-text",
    title: "PDF to Text & Markdown",
    category: "Convert from PDF",
    path: "/convert/pdf-to-text",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/markdown.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/markdown.svg",
    badgeColor: "#F5F3FF",
    keywords: ["pdf to markdown", "pdf to txt", "extract readable text"]
  },

  // ---------------- ARCHIVE & IMAGE PRO ENHANCEMENTS ----------------
  {
    id: "zip-create",
    title: "Create Encrypted ZIP Archive",
    category: "Archive",
    path: "/convert/zip-create",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-zip.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-zip.svg",
    badgeColor: "#F3F4F6",
    keywords: ["create zip", "aes zip", "encrypt archive", "zip4j", "password zip"]
  },
  {
    id: "archive-viewer",
    title: "Archive Viewer & Extractor",
    category: "Archive",
    path: "/convert/archive-viewer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/archive.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/archive.svg",
    badgeColor: "#F3F4F6",
    keywords: ["archive viewer", "inspect zip", "extract rar", "7z", "tar.gz", "unzip"]
  },
  {
    id: "archive-converter",
    title: "Universal Archive Converter",
    category: "Archive",
    path: "/convert/archive-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/arrows-exchange.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/arrows-exchange.svg",
    badgeColor: "#F3F4F6",
    keywords: ["7z converter", "tar.gz", "tar.bz2", "rar to 7z", "zip to 7z"]
  },
  {
    id: "image-filters",
    title: "Image Color Adjust & Filters",
    category: "Optimize Images",
    path: "/convert/image-filters",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/adjustments.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/adjustments.svg",
    badgeColor: "#FDF2F8",
    keywords: ["brightness", "contrast", "saturation", "sepia", "duotone", "imgproxy", "filters"]
  },
  {
    id: "image-pad",
    title: "Extend & Pad Image",
    category: "Optimize Images",
    path: "/convert/image-pad",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/aspect-ratio.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/aspect-ratio.svg",
    badgeColor: "#FDF2F8",
    keywords: ["extend image", "pad border", "letterbox", "square fit", "imgproxy"]
  },
  {
    id: "image-strip-exif",
    title: "Strip EXIF & Auto-Orient",
    category: "Optimize Images",
    path: "/convert/image-strip-exif",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/shield-lock.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/shield-lock.svg",
    badgeColor: "#FDF2F8",
    keywords: ["strip exif", "remove gps", "privacy photo", "auto orient"]
  },
  {
    id: "image-compare-optimize",
    title: "Visual Image Optimizer",
    category: "Optimize Images",
    path: "/convert/image-compare-optimize",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/columns-2.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/columns-2.svg",
    badgeColor: "#FDF2F8",
    keywords: ["squoosh", "split preview", "compare quality", "webp optimizer"]
  },
  {
    id: "image-to-ico",
    title: "Image to ICO / BMP / TIFF / AVIF",
    category: "Convert Images",
    path: "/convert/image-to-ico",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo-cog.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/photo-cog.svg",
    badgeColor: "#ECFDF5",
    keywords: ["ico converter", "avif converter", "tiff", "bmp", "windows icon"]
  },

  // ---------------- IT-TOOLS & CYBERCHEF UTILITIES ----------------
  {
    id: "jwt-decoder",
    title: "JWT Decoder & Inspector",
    category: "Developer Tools",
    path: "/tools/jwt-decoder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/key.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/key.svg",
    badgeColor: "#EEF2FF",
    keywords: ["jwt", "json web token", "decode token", "claims", "it-tools"]
  },
  {
    id: "yaml-json-converter",
    title: "YAML ↔ JSON Converter",
    category: "Developer Tools",
    path: "/tools/yaml-json-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/code.svg",
    badgeColor: "#EEF2FF",
    keywords: ["yaml to json", "json to yaml", "config converter"]
  },
  {
    id: "toml-json-converter",
    title: "TOML ↔ JSON Converter",
    category: "Developer Tools",
    path: "/tools/toml-json-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/braces.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/braces.svg",
    badgeColor: "#EEF2FF",
    keywords: ["toml to json", "json to toml", "cargo", "pyproject"]
  },
  {
    id: "url-parser",
    title: "URL Parser & Query Builder",
    category: "Developer Tools",
    path: "/tools/url-parser",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/link.svg",
    badgeColor: "#EEF2FF",
    keywords: ["url parser", "query string", "search params", "uri breakdown"]
  },
  {
    id: "chmod-calculator",
    title: "Chmod Permissions Calculator",
    category: "Developer Tools",
    path: "/tools/chmod-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/terminal-2.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/terminal-2.svg",
    badgeColor: "#EEF2FF",
    keywords: ["chmod", "unix permissions", "755", "644", "octal"]
  },
  {
    id: "http-status-codes",
    title: "HTTP Status Codes Reference",
    category: "Developer Tools",
    path: "/tools/http-status-codes",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/world-www.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/world-www.svg",
    badgeColor: "#EEF2FF",
    keywords: ["http status", "404", "502", "rest api", "status reference"]
  },
  {
    id: "ulid-generator",
    title: "ULID & NanoID Generator",
    category: "Developer Tools",
    path: "/tools/ulid-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/fingerprint.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/fingerprint.svg",
    badgeColor: "#EEF2FF",
    keywords: ["ulid", "nanoid", "sortable id", "unique id"]
  },
  {
    id: "cidr-subnet-calculator",
    title: "CIDR / IPv4 Subnet Calculator",
    category: "Networking Tools",
    path: "/tools/cidr-subnet-calculator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/network.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/network.svg",
    badgeColor: "#E0F2FE",
    keywords: ["cidr", "subnet", "ipv4 mask", "network range", "wildcard"]
  },
  {
    id: "hmac-generator",
    title: "HMAC Generator & Verifier",
    category: "Security & Cryptography",
    path: "/tools/hmac-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock-check.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock-check.svg",
    badgeColor: "#FEF2F2",
    keywords: ["hmac", "sha256", "sha512", "webhook signature", "crypto"]
  },
  {
    id: "keypair-generator",
    title: "RSA / ECDSA Key Pair Generator",
    category: "Security & Cryptography",
    path: "/tools/keypair-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/key.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/key.svg",
    badgeColor: "#FEF2F2",
    keywords: ["rsa", "ecdsa", "pem", "public private key", "pkcs8"]
  },
  {
    id: "totp-generator",
    title: "TOTP / 2FA Authenticator",
    category: "Security & Cryptography",
    path: "/tools/totp-generator",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/qrcode.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/qrcode.svg",
    badgeColor: "#FEF2F2",
    keywords: ["totp", "2fa", "otpauth", "authenticator", "mfa"]
  },
  {
    id: "data-recipe-workbench",
    title: "Data Recipe Workbench",
    category: "Encoding & Decoding",
    path: "/tools/data-recipe-workbench",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chef-hat.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/chef-hat.svg",
    badgeColor: "#F0FDF4",
    keywords: ["cyberchef", "recipe", "pipeline", "transform", "chain", "base64"]
  },
  {
    id: "cipher-morse-converter",
    title: "Cipher & Morse Code Converter",
    category: "Encoding & Decoding",
    path: "/tools/cipher-morse-converter",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/lock.svg",
    badgeColor: "#F0FDF4",
    keywords: ["rot13", "caesar cipher", "atbash", "morse code", "cyberchef"]
  },
  {
    id: "hex-dump-viewer",
    title: "Hex Dump & Binary Inspector",
    category: "Encoding & Decoding",
    path: "/tools/hex-dump-viewer",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/binary.svg",
    badgeColor: "#F0FDF4",
    keywords: ["hex dump", "magic bytes", "binary inspector", "file signature"]
  },

  // ---------------- CAREER TOOLS ----------------
  {
    id: "resume-builder",
    title: "Resume Builder",
    category: "Career Tools",
    path: "/resume-builder",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-text.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/file-text.svg",
    badgeColor: "#EFFFF6",
    keywords: ["resume", "cv", "builder", "job"]
  },
  {
    id: "ats-score",
    title: "ATS Score Checker",
    category: "Career Tools",
    path: "/ats-score",
    icon: "https://unpkg.com/@tabler/icons@3.x/icons/outline/checkup-list.svg",
    iconLocal: "https://unpkg.com/@tabler/icons@3.x/icons/outline/checkup-list.svg",
    badgeColor: "#FFF1EC",
    keywords: ["ats", "resume score", "job", "analysis"]
  }
];

export default tools;
