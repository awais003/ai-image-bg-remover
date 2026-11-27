"""FastAPI app for local background removal with rembg + U2Net."""

import asyncio
import io
import logging
import re
import threading
import zipfile
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from PIL import Image, UnidentifiedImageError
from rembg import new_session, remove

from app.config import (
    ALLOWED_CONTENT_TYPES,
    ALLOWED_EXTENSIONS,
    ALLOWED_IMAGE_FORMATS,
    CORS_ORIGINS,
    MAX_BATCH_FILES,
    MAX_FILE_SIZE_BYTES,
    MAX_FILE_SIZE_MB,
    MAX_IMAGE_PIXELS,
)

logger = logging.getLogger(__name__)

Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS

app = FastAPI(
    title="AI Image Background Remover API",
    description="Local background removal powered by rembg and U2Net.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)

# One U2Net session is created on first use and reused by every request.
_session = None
_session_lock = threading.Lock()


def get_session():
    global _session
    if _session is None:
        with _session_lock:
            if _session is None:
                _session = new_session("u2net")
    return _session


def validate_declared_type(upload: UploadFile) -> None:
    filename = upload.filename or ""
    if Path(filename).suffix.lower() not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type for '{filename or 'upload'}'. "
            "Use JPG, JPEG, PNG or WEBP.",
        )
    if upload.content_type and upload.content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported content type '{upload.content_type}'.",
        )


async def read_upload(upload: UploadFile) -> bytes:
    """Read an upload into memory without ever exceeding the size limit."""
    chunks: list[bytes] = []
    size = 0
    try:
        while True:
            chunk = await upload.read(1024 * 1024)
            if not chunk:
                break
            size += len(chunk)
            if size > MAX_FILE_SIZE_BYTES:
                raise HTTPException(
                    status_code=413,
                    detail=f"'{upload.filename or 'File'}' exceeds the "
                    f"{MAX_FILE_SIZE_MB} MB limit.",
                )
            chunks.append(chunk)
    finally:
        await upload.close()

    if size == 0:
        raise HTTPException(
            status_code=400,
            detail=f"'{upload.filename or 'File'}' is empty.",
        )
    return b"".join(chunks)


def load_image(data: bytes, filename: str) -> Image.Image:
    """Validate the real image content and return a fully loaded PIL image."""
    try:
        with Image.open(io.BytesIO(data)) as probe:
            if probe.format not in ALLOWED_IMAGE_FORMATS:
                raise HTTPException(
                    status_code=415,
                    detail=f"'{filename}' is not a supported image format.",
                )
            if probe.width * probe.height > MAX_IMAGE_PIXELS:
                raise HTTPException(
                    status_code=413,
                    detail=f"'{filename}' exceeds the {MAX_IMAGE_PIXELS:,} pixel limit.",
                )
            probe.verify()

        image = Image.open(io.BytesIO(data))
        image.load()
        return image
    except HTTPException:
        raise
    except Image.DecompressionBombError:
        raise HTTPException(
            status_code=413,
            detail=f"'{filename}' exceeds the {MAX_IMAGE_PIXELS:,} pixel limit.",
        )
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError):
        raise HTTPException(
            status_code=400,
            detail=f"'{filename}' is not a valid image.",
        )


def process_image(image: Image.Image) -> bytes:
    """Remove the background and encode the result as a transparent PNG."""
    cutout = remove(image, session=get_session())
    if not isinstance(cutout, Image.Image):
        raise RuntimeError("Unexpected rembg output type")

    buffer = io.BytesIO()
    cutout.convert("RGBA").save(buffer, format="PNG")
    return buffer.getvalue()


def output_filename(original: str | None, fallback: str = "image") -> str:
    stem = Path(original or "").stem
    stem = re.sub(r"[^A-Za-z0-9_-]+", "_", stem).strip("_") or fallback
    return f"{stem}-no-bg.png"


def build_zip(images: list[tuple[str, bytes]]) -> bytes:
    buffer = io.BytesIO()
    used: set[str] = set()
    with zipfile.ZipFile(buffer, "w", compression=zipfile.ZIP_STORED) as archive:
        for index, (original, png) in enumerate(images, start=1):
            name = output_filename(original, f"image-{index}")
            if name in used:
                name = f"{index}-{name}"
            used.add(name)
            archive.writestr(name, png)
    return buffer.getvalue()


@app.get("/api/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/remove-background", tags=["background"], response_class=Response)
async def remove_background(file: UploadFile = File(...)) -> Response:
    validate_declared_type(file)
    data = await read_upload(file)
    image = await asyncio.to_thread(load_image, data, file.filename or "upload")

    try:
        png = await asyncio.to_thread(process_image, image)
    except Exception:
        logger.exception("Background removal failed for %s", file.filename)
        raise HTTPException(
            status_code=500,
            detail="Background removal failed. Please try again.",
        )

    filename = output_filename(file.filename)
    return Response(
        content=png,
        media_type="image/png",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/remove-background/batch", tags=["background"], response_class=Response)
async def remove_background_batch(files: list[UploadFile] = File(...)) -> Response:
    if not files:
        raise HTTPException(status_code=400, detail="No files provided.")
    if len(files) > MAX_BATCH_FILES:
        raise HTTPException(
            status_code=400,
            detail=f"A batch can contain at most {MAX_BATCH_FILES} images.",
        )

    loaded: list[tuple[str, Image.Image]] = []
    for upload in files:
        validate_declared_type(upload)
        data = await read_upload(upload)
        name = upload.filename or "image"
        image = await asyncio.to_thread(load_image, data, upload.filename or "upload")
        loaded.append((name, image))

    try:
        pngs = await asyncio.to_thread(
            lambda: [(name, process_image(image)) for name, image in loaded]
        )
    except Exception:
        logger.exception("Batch background removal failed")
        raise HTTPException(
            status_code=500,
            detail="Background removal failed. Please try again.",
        )

    return Response(
        content=build_zip(pngs),
        media_type="application/zip",
        headers={
            "Content-Disposition": 'attachment; filename="background-removed-images.zip"'
        },
    )
