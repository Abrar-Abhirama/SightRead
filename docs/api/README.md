# API

Sumber utama dokumentasi adalah OpenAPI yang dibuat FastAPI. Saat backend berjalan, buka `http://localhost:8000/docs` (Swagger UI) atau `http://localhost:8000/openapi.json`.

Semua galat memakai bentuk yang sama:

```json
{ "error": { "code": "kode_galat", "message": "Pesan dalam bahasa Indonesia" } }
```

## Endpoint

| Method | Path | Fungsi | Galat yang mungkin |
|---|---|---|---|
| GET | `/api/health` | Status backend dan versi | — |
| POST | `/api/ocr/extract` | Ekstraksi teks dari gambar (multipart `file`, opsional `preprocessing`) | `empty_file` (400), `unsupported_format` (400), `unknown_preprocessing` (400), `file_too_large` (413), `corrupt_image` (422), `image_too_small` (422), `image_too_large` (422), `blank_image` (422), `no_text_detected` (422), `ocr_failed` (500) |
| GET | `/api/news` | Daftar berita; `category` dan `q` (maksimal 100 karakter) opsional | `news_unavailable` (502) bila semua sumber gagal; sumber yang gagal sebagian dilaporkan di `source_errors` |
| GET | `/api/news/{id}` | Detail satu artikel | `article_not_found` (404) |

Nilai `preprocessing` yang dikenal: `none`, `grayscale_otsu`, `denoise_adaptive`, `contrast_adaptive`, `deskew_adaptive`.

Batas unggahan: 5 MB, lebar dan tinggi gambar 32 sampai 6000 piksel, dan total piksel maksimal 25 juta.
