# Metodologi Eksperimen

## Tujuan

Mengukur pengaruh teknik preprocessing citra terhadap akurasi OCR Tesseract pada dataset teks Indonesia (Section 6 `PROJECT_CONTEXT.md`).

## Konfigurasi Eksperimen

Setiap eksperimen didefinisikan dalam berkas JSON di `research/experiments/`. Langkah preprocessing ditulis eksplisit di dalam berkas, sehingga konfigurasi dapat dibaca tanpa membuka kode.

| ID | Berkas | Preprocessing | OCR |
|---|---|---|---|
| E1 | `e1_none.json` | Tanpa preprocessing | Tesseract (`ind+eng`) |
| E2 | `e2_grayscale_otsu.json` | Grayscale → Otsu thresholding | Tesseract |
| E3 | `e3_denoise_adaptive.json` | Grayscale → median blur (3×3) → adaptive thresholding (blok 31, C 10) | Tesseract |
| E4 | `e4_contrast_adaptive.json` | Grayscale → CLAHE (clip 2.0, tile 8) → adaptive thresholding | Tesseract |
| E5 | `e5_deskew_adaptive.json` | Grayscale → deskew (maks. 15°) → adaptive thresholding | Tesseract |
| E6 | `e6_easyocr_best.json` | Grayscale → Otsu (konfigurasi E2, rata-rata CER terendah di E1–E5) | EasyOCR (`id`, `en`) |

Konfigurasi E6 dipilih dari E1–E5 berdasarkan rata-rata CER terendah (E2). Pilihan ini dibuat sebelum E6 dijalankan.

Implementasi setiap langkah berada di `backend/app/services/image_processing/`. Runner memakai fungsi yang sama dengan endpoint OCR, sehingga hasil eksperimen mencerminkan perilaku aplikasi.

Deskew mengestimasi sudut dari kotak minimum yang melingkupi piksel teks (`cv2.minAreaRect`) dan memutar citra dengan sudut koreksi tersebut. Sudut di atas 15° diabaikan.

## Pipeline Evaluasi

Untuk setiap dokumen, runner:

1. Membaca berkas PNG dan memvalidasinya dengan `validate_image` (batas ukuran dan format yang sama dengan API).
2. Menjalankan langkah preprocessing sesuai konfigurasi.
3. Menjalankan Tesseract dan menyimpan teks hasil ke `research/results/<ID>/predictions/`.
4. Menghitung CER dan WER terhadap ground truth.

Dokumen yang gagal validasi atau menghasilkan teks kosong dihitung sebagai `failed`. Teks kosong dianggap sebagai output kosong, sehingga CER dan WER untuk dokumen tersebut 100%. Kode kegagalan dicatat di `per_image.csv`.

## Metrik

Perhitungan ada di `research/evaluation/metrics.py`.

- **CER** = (S + D + I) / N × 100%, dihitung pada tingkat karakter. N adalah panjang ground truth setelah normalisasi.
- **WER** = (S + D + I) / N × 100%, dihitung pada tingkat kata dengan rumus yang sama.
- Jarak edit dihitung dengan algoritma Levenshtein.
- **Normalisasi**: semua spasi, tab, dan newline digabung menjadi satu spasi di kedua string sebelum dihitung. Kapitalisasi tidak diubah, sehingga kesalahan huruf besar/kecil dihitung sebagai kesalahan.

Metrik tambahan yang dicatat: waktu proses per dokumen (ms), confidence rata-rata Tesseract (jika tersedia), dan tingkat keberhasilan pemrosesan (%).

Ringkasan per eksperimen menampilkan rata-rata dan median CER, rata-rata WER, dan rata-rata waktu proses. Ringkasan per kondisi ada di `research/results/by_condition.csv`.

## Reproduktivitas

Setiap eksekusi menulis `research/results/<ID>/summary.json` yang memuat:

- Salinan konfigurasi eksperimen.
- Hash SHA-256 dataset (gambar dan manifest) dan ground truth.
- Versi Python, OpenCV, NumPy, pytesseract, dan Tesseract.
- Waktu eksekusi dalam UTC dan hash commit git (jika tersedia).

Perintah menjalankan satu eksperimen:

```bash
cd backend
uv run python ../research/experiments/run_experiment.py ../research/experiments/e1_none.json
```

E6 memakai EasyOCR, yang berada di grup dependensi `experiments`:

```bash
cd backend
uv run --group experiments python ../research/experiments/run_experiment.py ../research/experiments/e6_easyocr_best.json
```

Setelah semua eksperimen selesai, buat ringkasan dan grafik:

```bash
cd backend
uv run python ../research/evaluation/report.py
```

## Keterbatasan Metodologi

- Hanya satu seed dataset dan satu kali eksekusi per konfigurasi. Tesseract bersifat deterministik untuk input yang sama, sehingga variasi antarrun tidak diukur. Variasi antardataset tidak diukur.
- Tidak ada uji signifikansi statistik. Perbedaan kecil (misalnya E1 terhadap E2) belum tentu bermakna.
- Parameter preprocessing (blok adaptive, C, ukuran median) dipilih sekali tanpa tuning. Hasil bisa berbeda jika parameter dituning per kondisi.
- Hasil berlaku untuk dataset sintetis ini dan Tesseract versi yang tercatat di `summary.json`.
