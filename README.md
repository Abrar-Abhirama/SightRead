# SightRead

Platform pembaca informasi berbasis Image Processing, OCR, dan Text-to-Speech untuk membantu penyandang low vision.

Dokumen acuan:

- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md): kebutuhan dan konteks proyek
- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md): rencana implementasi per fase

## Struktur

```text
frontend/   Next.js, React, TypeScript, Tailwind CSS
backend/    FastAPI, Python
research/   Dataset, ground truth, eksperimen, evaluasi
docs/       Arsitektur, API, dan dokumentasi penelitian
```

## Prasyarat

- Node.js 22 atau lebih baru
- Python 3.11 atau lebih baru, dan [uv](https://docs.astral.sh/uv/)
- Docker (opsional, untuk menjalankan dengan Docker Compose)

## Menjalankan Secara Lokal

Backend:

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

Frontend, pada terminal terpisah:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:3000`. Dashboard di `/dashboard` menampilkan status koneksi ke backend.

Dokumentasi API interaktif tersedia di `http://localhost:8000/docs`.

## Menjalankan dengan Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

## Pengujian dan Pemeriksaan Kode

Backend:

```bash
cd backend
uv run pytest
uv run ruff check .
uv run mypy
```

Frontend:

```bash
cd frontend
npm run lint
npm run typecheck
npm run format:check
```

## Catatan

- Aplikasi tidak memerlukan akun atau login.
- Hasil OCR bukan sumber informasi medis yang terverifikasi. Periksa kembali nama obat, dosis, dan instruksi penting.
