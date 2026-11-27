# AI Image Background Remover

A local, private background remover for JPG, JPEG, PNG, and WEBP images. FastAPI + rembg (U2Net) handle processing on your machine; Next.js provides the interface.

## Architecture

```
ai-img-bg-remover/
├── backend/
│   ├── app/
│   │   ├── config.py        size limits, allowed formats, CORS
│   │   └── main.py          FastAPI app and routes
│   └── requirements.txt
├── frontend/
│   ├── src/app/             App Router layout, page, Tailwind styles
│   ├── package.json
│   └── .env.local.example
└── README.md
```

- **Backend** — one FastAPI process, one cached U2Net session, in-memory image processing. No uploads are persisted.
- **Frontend** — Next.js App Router + TypeScript + Tailwind CSS. Uploads `FormData` directly to FastAPI, previews results via browser object URLs, and extracts batch ZIPs in the browser.
- **Output** — transparent PNG for single images; ZIP of PNGs for batches.

## Requirements

- Python 3.11+ (3.12 recommended)
- Node.js 20.9+
- No API keys or cloud accounts

The first background-removal request downloads the U2Net model (~176 MB) to `~/.rembg/models` (`%USERPROFILE%\.rembg\models` on Windows). Later runs use the cached model.

## Setup

### Backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Frontend

```powershell
cd frontend
npm install
Copy-Item .env.local.example .env.local
npm run dev
```

App: http://localhost:3000

## API

| Method | Endpoint | Input | Output |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | JSON status |
| `POST` | `/api/remove-background` | `file` (one image) | `image/png` |
| `POST` | `/api/remove-background/batch` | `files` (multiple images) | `application/zip` |

Both endpoints process images in memory and never persist uploads.

## Configuration

Backend (environment variables):

| Variable | Default | Purpose |
| --- | --- | --- |
| `MAX_FILE_SIZE_MB` | `20` | Maximum size per image |
| `MAX_BATCH_FILES` | `10` | Maximum images per batch |
| `MAX_IMAGE_PIXELS` | `40000000` | Maximum decoded image size (40 MP) |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Allowed frontend origins |

Frontend (`.env.local`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | FastAPI base URL |
