# Arsitektur

## Gambaran Umum

```mermaid
flowchart LR
    U[Pengguna] --> FE[Frontend Next.js]
    FE -- multipart gambar --> BE[Backend FastAPI]
    FE -- GET /api/news --> BE
    FE --> LS[(localStorage peramban)]
    FE --> TTS[Web Speech API]
    BE --> VAL[Validasi gambar]
    VAL --> PRE[Preprocessing OpenCV]
    PRE --> OCR[Tesseract OCR]
    BE --> CACHE[Cache RSS 10 menit]
    CACHE --> RSS[(RSS CNN Indonesia dan Tempo)]
```

Backend tidak menyimpan data pengguna. Riwayat, bookmark, dan pengaturan hanya ada di peramban.

## Alur OCR

1. Frontend memvalidasi tipe dan ukuran file sebelum mengunggah.
2. Backend memeriksa isi file (bukan hanya tipe MIME), mengubah alpha menjadi putih, dan menolak gambar kosong.
3. Preset preprocessing dijalankan (`app/services/image_processing/pipeline.py`).
4. Tesseract membaca teks. Teks dinormalisasi dan `no_text_detected` dikembalikan bila kosong.
5. Frontend menampilkan hasil yang dapat diedit. Hasil juga disimpan ke riwayat OCR.
6. Teks dapat dibacakan dengan kontrol TTS. Teks dibagi per kalimat dengan batas 200 karakter.

## Alur Berita

1. Backend mengambil tiga feed RSS (CNN Indonesia, Tempo Nasional, Tempo Bisnis) dengan timeout 8 detik dan batas ukuran 2 MB.
2. Feed diurai dengan defusedxml, lalu item dinormalisasi: HTML dihapus, ringkasan dibatasi 400 karakter, tautan harus `http` atau `https`.
3. Item digabung, diurutkan dari yang terbaru, dan dihapus duplikatnya berdasarkan URL dan judul.
4. Hasil di-cache selama 10 menit. Sumber yang gagal dilaporkan, dan 502 hanya dikembalikan jika semua sumber gagal.

## Penyimpanan Lokal

Lihat [local-storage.md](local-storage.md).

## Aksesibilitas

Pengaturan dibaca oleh `AccessibilityProvider` dan diterapkan ke `<html>` sebagai atribut `data-*` (`data-font-size`, `data-theme`, `data-contrast`, dan lainnya). CSS di `frontend/app/globals.css` memetakan atribut tersebut ke variabel warna, ukuran huruf, dan spasi.
