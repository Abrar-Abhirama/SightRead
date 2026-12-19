# SightRead

Platform pembaca informasi berbasis Image Processing, OCR, dan Text-to-Speech untuk membantu penyandang low vision.

Dokumen acuan:

- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md): kebutuhan dan konteks proyek
- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md): rencana implementasi per fase
- [docs/api/](docs/api/README.md): ringkasan endpoint
- [docs/architecture/](docs/architecture/README.md): arsitektur, alur pipeline, dan penyimpanan lokal
- [docs/research/](docs/research/): metodologi, dataset, sumber berita, dan hasil eksperimen

## Fitur

- **Scan dan baca (`/scan`):** unggah foto JPG atau PNG berisi teks, proses OCR (Tesseract, bahasa Indonesia dan Inggris), edit hasil, salin, unduh sebagai `.txt`, dan bacakan dengan suara (Web Speech API).
- **Berita (`/news`):** daftar berita dari RSS resmi (CNN Indonesia, Tempo), filter kategori, pencarian, dan detail. Aplikasi hanya menampilkan judul, ringkasan dari feed, dan tautan ke artikel asli. Teks lengkap tidak diambil.
- **Simpanan dan riwayat (`/bookmarks`):** berita tersimpan dan riwayat baca.
- **Riwayat OCR (`/history`):** hasil OCR yang pernah diproses, dapat dihapus satu per satu atau semuanya.
- **Pengaturan (`/settings`):** ukuran dan jenis huruf, jarak antarbaris dan antarhuruf, tema terang atau gelap, kontras tinggi, dan penggaris baca. Semua data disimpan di peramban (localStorage), tanpa akun.

Keterbatasan saat ini: pengambilan gambar dari kamera belum tersedia, dan pembacaan suara bergantung pada suara bahasa Indonesia yang terpasang di peramban.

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

Endpoint utama:

- `POST /api/ocr/extract`: multipart, field `file`, JPG atau PNG, maksimal 5 MB. Field opsional `preprocessing`.
- `GET /api/news`: daftar berita, parameter opsional `category` dan `q`.
- `GET /api/news/{id}`: detail satu artikel.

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

Tes berita yang mengakses internet (opsional, tidak dijalankan secara default):

```bash
cd backend
SIGHTREAD_LIVE_NEWS=1 uv run pytest tests/integration/test_news_live_feeds.py
```

Audit aksesibilitas otomatis (axe-core) berjalan bersama `npm test` pada `frontend/tests/a11y.test.tsx`.

Uji end-to-end dengan Playwright (menjalankan backend dan frontend otomatis; perlu Chromium dari `npx playwright install chromium` sekali, dan koneksi internet untuk tes berita):

```bash
cd frontend
npm run test:e2e
```

Spec E2E mencakup alur OCR, berita, pengaturan, navigasi keyboard, dan audit axe WCAG 2.1 AA di setiap halaman utama. Uji keyboard penuh dan sesi dengan pengguna low vision masih manual.

## Catatan dan Disclaimer

- Aplikasi tidak memerlukan akun atau login.
- **Hasil OCR bukan sumber informasi medis yang terverifikasi.** Jangan menggunakan hasil OCR sebagai dasar keputusan pengobatan. Periksa kembali nama obat, dosis, dan instruksi penting pada kemasan atau kepada tenaga kesehatan.
- Akurasi OCR diukur pada dataset sintetis (lihat `docs/research/results.md`). Foto nyata dengan pencahayaan, sudut, dan kualitas berbeda dapat menghasilkan hasil yang lebih buruk.
- Aplikasi belum diuji dengan pengguna low vision. Klaim aksesibilitas belum divalidasi oleh pengguna sasaran.
- Berita diambil dari RSS sumber untuk kebutuhan pribadi. Jika aplikasi dipublikasikan sebagai layanan web publik, ketentuan hak cipta sumber perlu diperiksa ulang (lihat `docs/research/news-sources.md`).
