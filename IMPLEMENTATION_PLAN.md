# SightRead — Implementation Plan

**Acuan:** [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) (v1.1)
**Status:** Draft awal
**Terakhir diperbarui:** 2026-12-19

Dokumen ini menerjemahkan fase pengembangan (Section 9) dan struktur repository (Section 11) di `PROJECT_CONTEXT.md` menjadi langkah implementasi yang konkret. Setiap task menyebutkan file yang dibuat atau diubah, sesuai alur kerja di Section 15.4.

---

## 1. Prinsip Pelaksanaan

- **Fondasi dulu, fitur kemudian.** OCR core dan pipeline preprocessing menjadi prioritas (Section 15.1).
- **Frontend dan backend dipisah.** Next.js hanya berbicara dengan FastAPI melalui REST API.
- **Business logic dipisah dari UI.** Logika OCR, preprocessing, dan berita berada di `backend/app/services/` atau `frontend/lib` dan `frontend/services`, bukan di komponen.
- **Tanpa akun.** Tidak ada login, registrasi, user model, atau auth middleware (Section 15.2).
- **Hasil eksperimen harus jujur.** Tidak ada angka CER/WER yang ditulis sebelum eksperimen dijalankan (Section 15.3).
- **Dataset dimulai paling awal.** Pengumpulan 50–100 gambar dan ground truth memakan waktu, sehingga dikerjakan paralel dengan Phase 1–2.

---

## 2. Keputusan Teknis

| Area | Pilihan | Catatan |
|---|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS | Sesuai Section 4.1 |
| Backend | Python, FastAPI, Pydantic | Type hints wajib (Section 10.1) |
| Image processing | OpenCV | Dipisah per teknik agar bisa diuji |
| OCR utama | Tesseract (bahasa `ind` + `eng`) | Engine untuk E1–E5 |
| OCR pembanding | EasyOCR | Hanya untuk E6; opsional jika waktu terbatas |
| Penyimpanan lokal | localStorage (preferensi, bookmark, riwayat) | IndexedDB hanya jika kapasitas riwayat tidak cukup |
| TTS | Web Speech API (`SpeechSynthesis`) | Fallback jika browser tidak mendukung |
| Berita | RSS/API resmi, cache in-memory dengan TTL | Database server tidak diperlukan di v1 |
| Test frontend | Vitest, React Testing Library, Playwright, axe-core | Unit, komponen, e2e, a11y |
| Test backend | pytest, httpx (TestClient) | Endpoint, validasi, preprocessing, OCR service |
| Konfigurasi | `.env` dari `.env.example` | Tidak ada secret yang di-commit |

---

## 3. Struktur Folder

Struktur mengikuti Section 11 `PROJECT_CONTEXT.md`, dengan penjelasan tanggung jawab tiap folder dan file kunci yang direncanakan.

```text
sightread/
├── frontend/
│   ├── app/                         # Route Next.js (App Router)
│   │   ├── page.tsx                 # Landing Page
│   │   ├── dashboard/page.tsx       # Dashboard
│   │   ├── scan/page.tsx            # Scan & Read (upload + kamera)
│   │   ├── scan/result/page.tsx     # OCR Result (lihat, edit, TTS)
│   │   ├── news/page.tsx            # News Reader (daftar)
│   │   ├── news/[id]/page.tsx       # Article Detail
│   │   ├── bookmarks/page.tsx       # Bookmarks lokal
│   │   ├── history/page.tsx         # OCR History lokal
│   │   ├── settings/page.tsx        # Accessibility Settings
│   │   └── layout.tsx               # Layout global + AccessibilityProvider
│   ├── components/                  # UI generik (Button, Card, Modal, Slider, dll.)
│   ├── features/
│   │   ├── ocr/                     # UploadPanel, CameraCapture, ImagePreview, OcrResultView, TextEditor
│   │   ├── news/                    # NewsList, CategoryFilter, SearchBar, ArticleDetail, SourceBadge
│   │   └── accessibility/           # AccessibilityProvider, FontControls, ContrastControls, ReadingRuler, SpeechControls
│   ├── hooks/                       # useOcr, useSpeech, useLocalStorage, useAccessibility, useNews
│   ├── lib/                         # storage.ts, tts.ts, image-validation.ts, format.ts
│   ├── services/                    # api-client.ts, ocr.service.ts, news.service.ts
│   └── types/                       # ocr.ts, news.ts, accessibility.ts
│
├── backend/
│   ├── app/
│   │   ├── api/                     # Router FastAPI: health.py, ocr.py, news.py
│   │   ├── services/
│   │   │   ├── image_processing/    # validation.py, grayscale.py, threshold.py, adaptive.py,
│   │   │   │                        # denoise.py, contrast.py, deskew.py, pipeline.py
│   │   │   ├── ocr/                 # base.py (interface), tesseract_engine.py, easyocr_engine.py, postprocess.py
│   │   │   └── news/                # sources.py, rss_client.py, parser.py, normalizer.py, deduplicate.py, cache.py
│   │   ├── core/                    # config.py (env), errors.py, logging.py, limits.py
│   │   ├── schemas/                 # ocr.py, news.py, common.py (Pydantic)
│   │   └── main.py                  # Entry point FastAPI, CORS, router registration
│   └── tests/                       # unit/, api/, integration/, fixtures/
│
├── research/
│   ├── dataset/                     # Gambar uji (50–100), dibuat sendiri / sumber berizin
│   ├── ground_truth/                # Teks benar per gambar (.txt), nama file cocok dengan dataset
│   ├── experiments/                 # Konfigurasi E1–E6 (JSON/YAML) + run_experiment.py
│   ├── evaluation/                  # cer.py, wer.py, report.py
│   └── results/                     # CSV hasil, grafik, log run (tidak menimpa hasil lama)
│
├── docs/
│   ├── architecture/                # Diagram arsitektur, alur pipeline
│   ├── api/                         # Dokumentasi endpoint (ringkasan dari OpenAPI)
│   └── research/                    # Metodologi, dokumentasi dataset, analisis hasil
│
├── docker-compose.yml               # Service frontend, backend (dan Tesseract di image backend)
├── .env.example
├── .gitignore
├── PROJECT_CONTEXT.md
├── IMPLEMENTATION_PLAN.md           # Dokumen ini
└── README.md
```

**Aturan dependensi antar-layer**

- `api/` hanya memanggil `services/` dan memakai `schemas/`. Tidak ada logika pemrosesan di router.
- `services/image_processing/` tidak mengetahui HTTP. Setiap fungsi bisa diuji tanpa server.
- `services/ocr/` bergantung pada interface `base.py`, sehingga Tesseract dan EasyOCR dapat ditukar.
- `research/evaluation/` boleh memakai `backend/app/services/` untuk memastikan eksperimen dan aplikasi menjalankan kode preprocessing yang sama.
- Di frontend, `features/` berisi UI dan hook; `services/` berisi pemanggilan API; `lib/` berisi utilitas murni tanpa React.

---

## 4. Fase Implementasi

Urutan utama: **Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7**.
Yang boleh paralel: pengumpulan dataset (mulai sejak Phase 1), Phase 4 (TTS) setelah Phase 2 selesai, dan Phase 3 (eksperimen) bersama Phase 2 frontend.

### Phase 1 – Project Foundation

**Tujuan:** Repository, dua aplikasi yang berjalan, dan komunikasi keduanya terbukti.

| # | Task | File / folder | Selesai jika |
|---|---|---|---|
| 1.1 | Buat struktur folder sesuai Section 11 | seluruh folder, `.gitkeep` untuk folder kosong | Struktur identik dengan Section 3 dokumen ini |
| 1.2 | Tambahkan `.gitignore` (Node, Python venv, `.env`, hasil besar, file gambar sementara) | `.gitignore` | `git status` bersih setelah instalasi |
| 1.3 | Siapkan `.env.example` | `.env.example` | Semua variabel terdokumentasi, tanpa secret |
| 1.4 | Inisialisasi Next.js + TypeScript + Tailwind | `frontend/` | `npm run dev` menampilkan halaman default |
| 1.5 | Konfigurasi ESLint, Prettier, path alias | `frontend/` | `lint` dan `typecheck` lolos |
| 1.6 | Inisialisasi FastAPI, `main.py`, konfigurasi env | `backend/app/main.py`, `backend/app/core/config.py` | `uvicorn` berjalan |
| 1.7 | Endpoint `GET /api/health` | `backend/app/api/health.py`, `schemas/common.py` | Mengembalikan status dan versi |
| 1.8 | Setup pytest dan format/lint Python (ruff, mypy) | `backend/pyproject.toml`, `backend/tests/` | Satu test health lolos |
| 1.9 | CORS untuk origin frontend | `backend/app/main.py` | Browser tidak memblokir request |
| 1.10 | API client di frontend, panggil health dari halaman | `frontend/services/api-client.ts`, `frontend/lib/` | Status backend tampil di Dashboard |
| 1.11 | `docker-compose.yml` untuk frontend dan backend | `docker-compose.yml` | `docker compose up` menjalankan keduanya |
| 1.12 | README awal (cara menjalankan) | `README.md` | Orang lain bisa menjalankan dari nol |

**Risiko:** Versi Python dan Node yang berbeda antar mesin. Catat versi di README.

---

### Phase 2 – OCR Core

**Tujuan:** Pengguna dapat mengunggah gambar dan melihat, lalu mengedit teks hasil OCR.

**Backend**

| # | Task | File | Selesai jika |
|---|---|---|---|
| 2.1 | Batas upload (format JPG/PNG, ukuran maks, dimensi maks) | `backend/app/core/limits.py` | Nilai berasal dari config |
| 2.2 | Validasi gambar: format sebenarnya (magic bytes), ukuran, dekode berhasil, dimensi | `backend/app/services/image_processing/validation.py` | Unit test menolak file palsu dan file rusak |
| 2.3 | Interface OCR engine | `backend/app/services/ocr/base.py` | Ada kontrak `extract(image) -> OcrResult` |
| 2.4 | Integrasi Tesseract (`ind`, `eng`) | `backend/app/services/ocr/tesseract_engine.py` | Menghasilkan teks dari gambar uji |
| 2.5 | Postprocessing sederhana (normalisasi spasi, newline, trim) | `backend/app/services/ocr/postprocess.py` | Unit test lolos |
| 2.6 | Endpoint `POST /api/ocr/extract` (multipart) | `backend/app/api/ocr.py`, `schemas/ocr.py` | Mengembalikan teks, confidence bila ada, waktu proses |
| 2.7 | Error handling: gambar tanpa teks, OCR gagal, file tidak valid | `backend/app/core/errors.py` | Kode error dan pesan jelas (FR-014) |
| 2.8 | Dokumentasi endpoint di OpenAPI | `backend/app/api/ocr.py` | Muncul di `/docs` |

**Frontend**

| # | Task | File | Selesai jika |
|---|---|---|---|
| 2.9 | Upload gambar (FR-001) | `features/ocr/UploadPanel.tsx` | Memilih file dari perangkat |
| 2.10 | Validasi di sisi klien sebelum kirim (FR-004, §7.2) | `lib/image-validation.ts` | File salah ditolak sebelum request |
| 2.11 | Preview gambar (FR-003) | `features/ocr/ImagePreview.tsx` | Gambar tampil sebelum diproses |
| 2.12 | Loading state (§7.2) | `features/ocr/`, `hooks/useOcr.ts` | Indikator tampil selama proses |
| 2.13 | Tampilkan hasil (FR-007) | `features/ocr/OcrResultView.tsx`, `app/scan/result/page.tsx` | Teks tampil |
| 2.14 | Edit teks manual (FR-008) | `features/ocr/TextEditor.tsx` | Perubahan tersimpan di state halaman |
| 2.15 | Tampilkan error dengan jelas (FR-014) | `features/ocr/` | Pesan sesuai kode error backend |
| 2.16 | Service dan tipe | `services/ocr.service.ts`, `types/ocr.ts` | Tidak ada `fetch` langsung di komponen |

**Tes Phase 2:** unit test validasi; API test untuk upload valid, file palsu, gambar kosong; OCR service test dengan 2–3 fixture di `backend/tests/fixtures/`.

**Catatan:** Kamera (FR-002) bisa ditunda ke akhir Phase 2 karena bergantung pada dukungan browser (`getUserMedia`). Jika ditunda, catat di README.

---

### Phase 3 – Image Preprocessing and Experiments

**Tujuan:** Pipeline preprocessing yang dapat diuji, serta eksperimen E1–E6 yang dapat direproduksi.

**Backend: pipeline preprocessing**

| # | Task | File | Selesai jika |
|---|---|---|---|
| 3.1 | Grayscale | `services/image_processing/grayscale.py` | Unit test dengan citra sintetis |
| 3.2 | Thresholding (global, Otsu) | `services/image_processing/threshold.py` | Unit test nilai piksel biner |
| 3.3 | Adaptive thresholding | `services/image_processing/adaptive.py` | Parameter bisa diatur dan tercatat |
| 3.4 | Denoising (Gaussian/median/non-local means) | `services/image_processing/denoise.py` | Parameter tercatat |
| 3.5 | Contrast enhancement (CLAHE / histogram equalization) | `services/image_processing/contrast.py` | Unit test |
| 3.6 | Deskewing (estimasi sudut dari minAreaRect atau Hough) | `services/image_processing/deskew.py` | Teks miring terkoreksi pada uji |
| 3.7 | Pipeline yang menyusun langkah dari konfigurasi | `services/image_processing/pipeline.py` | Menerima daftar langkah + parameter, mengembalikan hasil dan log langkah |
| 3.8 | Preset preprocessing (E1–E5 sebagai preset bernama) | `services/image_processing/pipeline.py` | Preset sama dengan konfigurasi eksperimen |
| 3.9 | Parameter preprocessing di endpoint OCR | `api/ocr.py`, `schemas/ocr.py` | Pengguna/eksperimen memilih preset |

**Dataset dan ground truth (dimulai paling awal)**

| # | Task | File / folder | Selesai jika |
|---|---|---|---|
| 3.10 | Tentukan jenis dokumen simulasi (kemasan obat contoh, resep dummy, brosur, dokumen cetak) | `docs/research/dataset.md` | Daftar kategori dan jumlah per kategori |
| 3.11 | Kumpulkan/buat 50–100 gambar teks Indonesia dengan variasi (cahaya, ukuran teks, orientasi, noise, blur, kontras) | `research/dataset/` | Jumlah dan variasi tercatat |
| 3.12 | Tulis ground truth per gambar | `research/ground_truth/` | Setiap gambar punya `.txt` dengan nama yang sama |
| 3.13 | Dokumentasi dataset: sumber, lisensi, cara pembuatan | `docs/research/dataset.md` | Tidak ada data medis pribadi (§6.3) |

**Eksperimen**

| # | Task | File | Selesai jika |
|---|---|---|---|
| 3.14 | Metrik CER dan WER (Levenshtein pada karakter dan kata) | `research/evaluation/cer.py`, `wer.py` | Diuji dengan pasangan string yang nilainya dihitung manual |
| 3.15 | Konfigurasi E1–E6 | `research/experiments/*.json` | Setiap file memuat dataset, preprocessing, parameter, engine, versi, konfigurasi OCR |
| 3.16 | Runner eksperimen | `research/experiments/run_experiment.py` | Satu perintah menjalankan satu konfigurasi |
| 3.17 | Jalankan E1–E5 (Tesseract) | `research/results/` | CSV per gambar dan ringkasan tersimpan |
| 3.18 | Pilih konfigurasi terbaik dari E2–E5 berdasarkan CER/WER, lalu jalankan E6 | `research/experiments/e6_*.json` | Keputusan konfigurasi terbaik dicatat dengan alasan |
| 3.19 | Catat waktu proses, keberhasilan pemrosesan, confidence (jika tersedia) | `research/evaluation/report.py` | Kolom ada di hasil |
| 3.20 | Tabel dan grafik perbandingan | `research/results/`, `docs/research/results.md` | Dibuat dari data, bukan ditulis manual |

**Urutan kerja:** E6 bergantung pada hasil E2–E5 (task 3.18), sehingga tidak bisa dijalankan lebih dulu. EasyOCR memerlukan instalasi besar; siapkan hanya setelah pipeline Tesseract stabil.

**Tes Phase 3:** unit test setiap fungsi preprocessing; test pipeline (urutan langkah dan log); test metrik CER/WER; uji reproduksi dengan menjalankan satu eksperimen dua kali dan membandingkan hasil.

---

### Phase 4 – Text-to-Speech

**Tujuan:** Hasil OCR dapat dibacakan dengan kontrol pengguna.

| # | Task | File | Selesai jika |
|---|---|---|---|
| 4.1 | Deteksi dukungan `speechSynthesis` | `lib/tts.ts` | Fallback pesan tampil jika tidak didukung (FR-009) |
| 4.2 | Pilih voice bahasa Indonesia jika tersedia, fallback ke bahasa default | `lib/tts.ts` | Ada log/pesan jika voice `id-ID` tidak tersedia |
| 4.3 | Hook pembacaan | `hooks/useSpeech.ts` | Menyediakan play, pause, resume, stop |
| 4.4 | Kontrol pembacaan UI | `features/accessibility/SpeechControls.tsx` | Tombol berlabel jelas dan bisa lewat keyboard (FR-033) |
| 4.5 | Kecepatan bicara (rate) dan persistensi | `features/accessibility/`, `lib/storage.ts` | Nilai tersimpan di localStorage (FR-032) |
| 4.6 | Pasang TTS di halaman OCR Result | `app/scan/result/page.tsx` | Teks hasil edit yang dibacakan |
| 4.7 | Hentikan pembacaan saat pindah halaman | `hooks/useSpeech.ts` | Tidak ada suara tertinggal |

**Tes Phase 4:** mock `speechSynthesis` di unit test; uji manual di minimal dua browser karena dukungan voice berbeda (§4.5, §12.3).

---

### Phase 5 – News Reader

**Tujuan:** Berita dari sumber yang diizinkan dapat dicari, dibaca, dan dibacakan, tanpa melanggar ketentuan sumber.

**Riset sebelum koding (wajib)**

| # | Task | Output | Selesai jika |
|---|---|---|---|
| 5.1 | Periksa RSS/API resmi Kompas.com, CNN Indonesia, Tempo | `docs/research/news-sources.md` | Tiap sumber: URL feed, format, ketentuan penggunaan, batasan konten |
| 5.2 | Tentukan konten yang boleh ditampilkan (judul, ringkasan, gambar, isi lengkap) per sumber | `docs/research/news-sources.md` | Keputusan tercatat; jika isi lengkap tidak boleh, tampilkan metadata + ringkasan + tautan |
| 5.3 | Tentukan sumber pertama yang diimplementasikan | `docs/research/news-sources.md` | Minimal satu sumber aktif |

**Backend**

| # | Task | File | Selesai jika |
|---|---|---|---|
| 5.4 | Konfigurasi sumber (URL, nama, kategori, izin konten) | `services/news/sources.py` | Tambah sumber cukup lewat konfigurasi |
| 5.5 | Klien RSS dengan timeout dan retry terbatas | `services/news/rss_client.py` | Timeout tidak memblokir request lain |
| 5.6 | Parsing RSS | `services/news/parser.py` | Unit test dengan fixture feed |
| 5.7 | Normalisasi ke satu skema (id, judul, ringkasan, sumber, tanggal, kategori, url asli) | `services/news/normalizer.py`, `schemas/news.py` | Skema seragam antar sumber |
| 5.8 | Deduplikasi berdasarkan URL dan judul | `services/news/deduplicate.py` | Unit test |
| 5.9 | Cache in-memory dengan TTL | `services/news/cache.py` | Permintaan berulang tidak mengambil ulang sumber |
| 5.10 | Endpoint `GET /api/news` (kategori, pencarian `q`) | `api/news.py` | Filter dan pencarian berjalan |
| 5.11 | Endpoint `GET /api/news/{id}` | `api/news.py` | Detail artikel |
| 5.12 | Error handling: sumber tidak tersedia (FR-024, §7.4) | `api/news.py`, `core/errors.py` | Aplikasi tetap berjalan; OCR tidak terpengaruh |

**Frontend**

| # | Task | File | Selesai jika |
|---|---|---|---|
| 5.13 | Daftar berita dan sumber (FR-015, FR-019) | `features/news/NewsList.tsx`, `SourceBadge.tsx` | Judul, sumber, tanggal tampil |
| 5.14 | Kategori (FR-016) | `features/news/CategoryFilter.tsx` | Filter berfungsi |
| 5.15 | Pencarian (FR-017) | `features/news/SearchBar.tsx` | Hasil sesuai kata kunci |
| 5.16 | Halaman detail (FR-018) | `app/news/[id]/page.tsx`, `features/news/ArticleDetail.tsx` | Konten sesuai izin sumber |
| 5.17 | Tautan ke artikel asli (FR-023) | `features/news/ArticleDetail.tsx` | Selalu ada |
| 5.18 | TTS artikel (FR-020) | `ArticleDetail.tsx`, `hooks/useSpeech.ts` | Hanya konten yang boleh dibacakan |
| 5.19 | Bookmark lokal (FR-021) | `hooks/useNews.ts`, `lib/storage.ts` | Tersimpan di localStorage |
| 5.20 | Riwayat berita dibuka (FR-022) | `lib/storage.ts` | Tersimpan dan tampil di halaman Bookmarks/History |
| 5.21 | State loading dan error | `features/news/` | Pesan jelas saat gagal (FR-024) |

**Tes Phase 5:** parser dengan fixture feed (tanpa internet); API test dengan sumber yang dimock; e2e untuk daftar → detail → TTS.

---

### Phase 6 – Accessibility and Local Storage

**Tujuan:** Seluruh aplikasi dapat disesuaikan untuk pengguna low vision dan data lokal dapat dikelola.

**Pengaturan aksesibilitas**

| # | Task | File | Selesai jika |
|---|---|---|---|
| 6.1 | Model pengaturan dan default | `types/accessibility.ts`, `lib/storage.ts` | Skema versi pada penyimpanan |
| 6.2 | `AccessibilityProvider` dan hook | `features/accessibility/AccessibilityProvider.tsx`, `hooks/useAccessibility.ts` | Berlaku ke seluruh halaman via `layout.tsx` |
| 6.3 | Ukuran font (FR-025) | `FontControls.tsx` | Skala dipakai lewat CSS variable |
| 6.4 | Jenis font (FR-026) | `FontControls.tsx` | Pilihan font yang tersedia |
| 6.5 | Kontras (FR-027) | `ContrastControls.tsx` | Tingkat kontras berubah |
| 6.6 | Light dan dark mode (FR-028) | `AccessibilityProvider.tsx`, Tailwind config | Pilihan tersimpan |
| 6.7 | Jarak antarbaris dan antarhuruf (FR-029, FR-030) | `FontControls.tsx` | Diterapkan ke teks hasil dan artikel |
| 6.8 | Reading ruler (FR-031) | `features/accessibility/ReadingRuler.tsx` | Dapat dinyalakan dan dimatikan, mengikuti kursor/baris |
| 6.9 | Halaman Accessibility Settings | `app/settings/page.tsx` | Semua kontrol di satu halaman |
| 6.10 | Navigasi keyboard (FR-034): skip link, fokus terlihat, urutan tab logis | seluruh komponen | Navigasi utama tanpa mouse |
| 6.11 | Label dan informasi tidak hanya dari warna (§7.1) | seluruh komponen | Lolos audit axe |

**Penyimpanan lokal**

| # | Task | File | Selesai jika |
|---|---|---|---|
| 6.12 | Abstraksi penyimpanan (localStorage, dengan pembungkus aman untuk error kuota/privasi) | `lib/storage.ts` | Error ditangani |
| 6.13 | Riwayat OCR (FR-013, FR-037) | `app/history/page.tsx`, `lib/storage.ts` | Riwayat tersimpan dan tampil |
| 6.14 | Hapus satu atau semua riwayat (FR-039) | `app/history/page.tsx` | Penghapusan langsung terlihat |
| 6.15 | Bookmark berita (FR-038) | `app/bookmarks/page.tsx` | Daftar bookmark dapat dihapus |
| 6.16 | Reset semua data lokal (FR-040) | `app/settings/page.tsx` | Konfirmasi sebelum menghapus |
| 6.17 | Keputusan IndexedDB | `docs/architecture/` | Pindah ke IndexedDB hanya jika ukuran riwayat melampaui batas localStorage |

**Tes Phase 6:** unit test storage dan migrasi skema; a11y test dengan axe-core di tiap halaman; uji keyboard-only.

---

### Phase 7 – Testing and Documentation

**Tujuan:** Aplikasi, eksperimen, dan dokumentasi siap dipresentasikan dan dinilai.

**Pengujian**

| # | Jenis | Cakupan | Alat |
|---|---|---|---|
| 7.1 | Unit frontend | `lib/`, `hooks/`, `services/` | Vitest |
| 7.2 | Komponen frontend | Form, upload, editor, kontrol TTS, kontrol aksesibilitas | React Testing Library |
| 7.3 | Unit backend | validasi, preprocessing, parser, normalizer, dedup, cache | pytest |
| 7.4 | API backend | Semua endpoint, termasuk kasus error | pytest + httpx |
| 7.5 | OCR service | Akurasi pada fixture, perilaku saat gagal | pytest |
| 7.6 | Integrasi | Upload → OCR; OCR → TTS; berita → tampilan; penyimpanan lokal | Playwright / pytest |
| 7.7 | End-to-end | Alur utama tiap modul | Playwright |
| 7.8 | Aksesibilitas | Audit otomatis dan keyboard | axe-core, uji manual |
| 7.9 | Pengujian OCR | Jalankan ulang eksperimen dan cocokkan dengan CSV | `research/evaluation/` |
| 7.10 | Usability dengan pengguna low vision | Sesi uji terbatas sebelum klaim aksesibilitas (§12.9) | Catatan sesi |
| 7.11 | Perbaikan bug | Berdasarkan hasil tes | — |

**Dokumentasi**

| # | Dokumen | Isi |
|---|---|---|
| 7.12 | `README.md` | Ringkasan, prasyarat, cara menjalankan, struktur, disclaimer medis (§12.8) |
| 7.13 | `PROJECT_CONTEXT.md` | Sudah ada; diperbarui jika ada perubahan kebutuhan |
| 7.14 | `IMPLEMENTATION_PLAN.md` | Status task diperbarui setiap selesai (§15.4) |
| 7.15 | `docs/api/` | Ringkasan endpoint; OpenAPI dari FastAPI sebagai sumber utama |
| 7.16 | `docs/architecture/` | Diagram arsitektur dan alur pipeline OCR/news |
| 7.17 | `docs/research/` | Metodologi, dataset, sumber berita, hasil eksperimen, analisis |
| 7.18 | Laporan IF4073 / paper | Hasil eksperimen yang sebenarnya, dengan konfigurasi lengkap |
| 7.19 | Demo dan video | Alur OCR → edit → TTS, serta News Reader |

---

## 5. Ringkasan Milestone

| Milestone | Mencakup | Hasil yang bisa ditunjukkan |
|---|---|---|
| M1 | Phase 1 | Frontend dan backend terhubung |
| M2 | Phase 2 | Upload gambar → teks OCR → edit |
| M3 | Phase 3 | Tabel CER/WER E1–E6 yang dapat direproduksi |
| M4 | Phase 4 | Hasil OCR dapat dibacakan |
| M5 | Phase 5 | News Reader dari minimal satu sumber |
| M6 | Phase 6 | Pengaturan aksesibilitas dan data lokal |
| M7 | Phase 7 | Pengujian, dokumentasi, laporan, demo |

---

## 6. Definition of Done per Fitur

Mengacu pada Section 14 `PROJECT_CONTEXT.md`:

| Kriteria | Phase | Bukti |
|---|---|---|
| Dapat digunakan tanpa login | 1, 6 | Tidak ada route atau middleware auth |
| Upload gambar dan mendapat hasil OCR | 2 | Test e2e |
| Pipeline preprocessing dapat dijalankan | 3 | Unit test pipeline |
| Teknik preprocessing dapat dibandingkan | 3 | Hasil E1–E6 |
| Hasil eksperimen memiliki metrik jelas | 3 | CER, WER, waktu, keberhasilan |
| Pengguna dapat mengedit dan mendengarkan hasil OCR | 2, 4 | Test komponen + manual |
| News Reader menampilkan berita sumber yang didukung | 5 | Test API + e2e |
| Artikel dapat dibacakan | 5 | Test manual dan mock TTS |
| Pengaturan aksesibilitas dapat diatur | 6 | Test + audit axe |
| Riwayat dan bookmark tersimpan lokal | 5, 6 | Test storage |
| Data lokal dapat dihapus | 6 | Test reset |
| Dokumentasi dan pengujian memadai | 7 | Dokumen di `docs/` dan `README.md` |

---

## 7. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Akurasi OCR rendah pada foto nyata | Eksperimen tidak menunjukkan perbedaan | Variasi dataset sejak awal; bandingkan banyak preset |
| Dataset tidak cukup atau ground truth salah | Metrik tidak valid | Ground truth ditulis dua kali atau diperiksa ulang; versi dataset dicatat |
| Data medis asli masuk dataset | Pelanggaran privasi | Gunakan dokumen simulasi; cek sebelum commit (§6.3) |
| Ketentuan sumber berita melarang penampilan isi lengkap | Melanggar hak cipta | Riset Phase 5 dulu; default ke metadata + ringkasan + tautan |
| Scraping dilakukan tanpa izin | Pelanggaran ketentuan | Hanya RSS/API resmi (§2.2) |
| Voice bahasa Indonesia tidak tersedia | TTS terdengar kurang tepat | Fallback dan pesan jelas (§4.5) |
| EasyOCR terlalu berat | Waktu terbuang | E6 opsional; mulai dari Tesseract |
| Data localStorage hilang saat browser dibersihkan | Riwayat hilang | Dokumentasikan sebagai batasan (§12.6) |
| Pengguna mengandalkan hasil OCR untuk obat | Risiko keselamatan | Disclaimer di UI dan README (§2.1, §12.8) |
| Ruang lingkup membesar | Tidak selesai tepat waktu | Ikuti urutan fase; fitur di luar scope ditolak (§15.1.8) |

---

## 8. Keputusan yang Perlu Dikonfirmasi

Keputusan berikut belum ditentukan di `PROJECT_CONTEXT.md`. Sampai ada konfirmasi, rencana di atas memakai nilai default yang tercantum.

1. **Sumber berita pertama:** default Kompas.com atau CNN Indonesia, tergantung hasil riset 5.1.
2. **Penggunaan EasyOCR:** default dijalankan hanya jika waktu cukup (E6 opsional).
3. **Deployment:** default lokal dengan `docker compose`; hosting publik belum direncanakan.
4. **Kamera (FR-002):** default dikerjakan di akhir Phase 2, boleh ditunda.
5. **IndexedDB:** default tidak dipakai; localStorage cukup untuk v1.

---

## 9. Log Pembaruan

| Tanggal | Perubahan |
|---|---|
| 2026-12-19 | Draft awal dibuat dari `PROJECT_CONTEXT.md` v1.1 |
| 2026-12-19 | Phase 1 selesai: struktur folder, Next.js + FastAPI, health check frontend-backend, CORS, lint/typecheck/test, Docker Compose |
| 2026-12-19 | Phase 2 selesai: upload dan validasi gambar, OCR Tesseract, editor hasil, error/loading state. Salin dan unduh .txt (FR-011, FR-012) ditambahkan. Kamera (FR-002) belum dikerjakan |
| 2026-12-19 | Uji manual dengan foto kemasan obat (Decadryl): teks utama terbaca, tapi judul besar terlewat dan beberapa kata salah baca. Ini menjadi bukti kebutuhan preprocessing di Phase 3 |
| 2026-12-19 | Phase 4 selesai: pembacaan suara (Web Speech API) dengan play, jeda, lanjut, hentikan, kecepatan tersimpan di localStorage, pilihan suara id-ID, fallback browser tanpa dukungan, pemecahan teks panjang per kalimat. Vitest dan Testing Library dipasang untuk frontend. Diuji dengan mock speechSynthesis dan di browser |
| 2026-12-19 | Phase 3 selesai: preprocessing (grayscale, Otsu, median, adaptive, CLAHE, deskew) dengan preset E1-E5, dataset sintetis 60 dokumen dengan ground truth, metrik CER/WER, runner dan laporan. E1-E6 sudah dijalankan (E6 memakai preprocessing E2 dengan EasyOCR). Hasil lihat docs/research/results.md |
| 2026-12-19 | Phase 5 selesai: riset sumber (CNN Indonesia dan Tempo lewat RSS, Kompas belum ada feed resmi, lihat `docs/research/news-sources.md`). Backend `GET /api/news` (kategori, pencarian `q`, `GET /api/news/{id}`, cache 10 menit, sumber gagal ditandai) dengan deduplikasi dan parser RSS aman (defusedxml). Frontend `/news` (daftar, kategori, pencarian, detail dengan tautan asli dan TTS, simpan, riwayat di `/bookmarks`). Uji backend 92 lulus, frontend 27 lulus. Gambar feed tidak ditampilkan. Ketentuan hak cipta belum terverifikasi penuh |
| 2026-12-19 | Phase 6 selesai: pengaturan aksesibilitas (ukuran, jenis huruf, jarak baris dan huruf, tema, kontras tinggi, penggaris baca) lewat `AccessibilityProvider` dan CSS data-attribute. Skema penyimpanan berversi, pembungkus error localStorage, riwayat OCR (`/history`), hapus riwayat dan reset semua data dengan konfirmasi, skip link dan navigasi. Keputusan penyimpanan di `docs/architecture/local-storage.md`. Uji: 46 lulus termasuk audit axe pada komponen. Audit di peramban dan uji keyboard penuh belum dilakukan |
| 2026-12-19 | Phase 7 (sebagian) selesai: tes komponen untuk alur scan dan berita, jest-dom, tes kegagalan OCR di API (`ocr_failed`). Smoke test di peramban untuk pengaturan tema dan ukuran huruf. Verifikasi API OCR dan berita dengan fixture dan sampel. Eksperimen E1 dijalankan ulang: metrik akurasi identik dengan hasil tersimpan. Dokumentasi: README, `docs/api/`, `docs/architecture/`, dan templat sesi usability. Belum dikerjakan: E2E Playwright, audit axe di peramban, sesi usability dengan pengguna low vision (7.10), paper dan demo (7.18, 7.19) |
| 2026-12-19 | Phase 7 lanjutan: Playwright E2E (13 tes: alur OCR, berita, pengaturan, navigasi keyboard, dan audit axe WCAG 2.1 AA pada 7 halaman di Chromium) lulus. Tidak ada pelanggaran yang perlu diperbaiki. Keputusan: berita untuk kebutuhan pribadi, ketentuan hak cipta tidak menjadi penghalang selama tidak dipublikasikan. Belum dikerjakan: sesi usability dengan pengguna low vision (7.10), paper (7.18), dan demo (7.19) |
