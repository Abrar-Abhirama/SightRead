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
- Tesseract OCR dengan bahasa `ind` dan `eng`. Di macOS: `brew install tesseract tesseract-lang`. Di Debian/Ubuntu: `sudo apt install tesseract-ocr tesseract-ocr-eng tesseract-ocr-ind`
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

Endpoint utama OCR: `POST /api/ocr/extract` (multipart, field `file`, JPG atau PNG, maksimal 5 MB).

## Menjalankan dengan Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

## Eksperimen Preprocessing (Phase 3)

Dataset sintetis dan ground truth dibuat ulang dengan:

```bash
cd backend
uv run python ../research/dataset/generate_dataset.py
```

Jalankan eksperimen (E6 memerlukan grup `experiments` untuk EasyOCR), lalu buat ringkasan dan grafik:

```bash
cd backend
uv run python ../research/experiments/run_experiment.py ../research/experiments/e1_none.json
uv run --group experiments python ../research/experiments/run_experiment.py ../research/experiments/e6_easyocr_best.json
uv run python ../research/evaluation/report.py
```

Metodologi, dataset, dan hasil ada di `docs/research/`.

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
npm test
```

## Catatan

- Aplikasi tidak memerlukan akun atau login.
- Hasil OCR bukan sumber informasi medis yang terverifikasi. Periksa kembali nama obat, dosis, dan instruksi penting.
