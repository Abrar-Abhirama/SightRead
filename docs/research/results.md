# Hasil Eksperimen

Hasil di bawah diambil dari `research/results/summary.csv` dan `research/results/by_condition.csv`. Semua angka dihasilkan oleh `research/experiments/run_experiment.py` dan `research/evaluation/report.py` pada dataset di [dataset.md](dataset.md). Metodologi ada di [methodology.md](methodology.md).

## Ringkasan Keseluruhan

| ID | Preprocessing | Tingkat keberhasilan (%) | Rata-rata CER (%) | Median CER (%) | Rata-rata WER (%) | Rata-rata waktu (ms) |
|---|---|---|---|---|---|---|
| E1 | Tanpa preprocessing | 93.33 | 10.40 | 0.00 | 14.57 | 177.8 |
| E2 | Grayscale + Otsu | 93.33 | 10.37 | 0.00 | 14.83 | 154.9 |
| E3 | Median + adaptive | 83.33 | 24.81 | 0.99 | 29.53 | 159.5 |
| E4 | CLAHE + adaptive | 80.00 | 26.32 | 0.00 | 29.01 | 162.1 |
| E5 | Deskew + adaptive | 91.67 | 18.83 | 0.00 | 22.33 | 197.9 |
| E6 | Grayscale + Otsu + EasyOCR | 100.00 | 11.85 | 1.99 | 20.33 | 1960.8 |

E6 memakai preprocessing E2 (konfigurasi dengan rata-rata CER terendah di E1–E5) dan EasyOCR dengan bahasa `id` dan `en`.

## CER Rata-rata per Kondisi (%)

| Kondisi | E1 | E2 | E3 | E4 | E5 |
|---|---|---|---|---|---|
| `normal` | 0.26 | 0.25 | 0.25 | 0.25 | 0.25 |
| `low_light` | 0.37 | 0.25 | 0.25 | 0.25 | 0.25 |
| `small_text` | 0.51 | 1.01 | 1.07 | 0.76 | 0.76 |
| `large_text` | 0.25 | 0.25 | 0.25 | 0.25 | 0.25 |
| `rotated` | 26.09 | 25.27 | 39.03 | 45.96 | 0.25 |
| `noisy` | 0.13 | 0.38 | 95.01 | 100.00 | 89.22 |
| `blurred` | 0.51 | 0.57 | 0.25 | 0.25 | 0.25 |
| `low_contrast` | 0.25 | 0.25 | 0.25 | 0.25 | 0.25 |
| `mixed` | 100.00 | 100.00 | 100.00 | 99.36 | 100.00 |

CER rata-rata per kondisi untuk E6 (EasyOCR, preprocessing E2): `normal` 1.34%, `low_light` 1.30%, `small_text` 2.19%, `large_text` 1.15%, `rotated` 40.58%, `noisy` 1.59%, `blurred` 6.77%, `low_contrast` 1.55%, `mixed` 73.20%.

Jumlah dokumen per kondisi: `mixed` dan `blurred` masing-masing 4; kondisi lainnya 8.

Grafik: [cer_by_experiment.png](../../research/results/cer_by_experiment.png) dan [cer_by_condition.png](../../research/results/cer_by_condition.png).

## Analisis

Analisis ini hanya berlaku untuk dataset sintetis dan konfigurasi di atas, tanpa uji signifikansi.

1. **Median CER nol untuk sebagian besar konfigurasi.** Sebagian besar dokumen dibaca hampir sempurna oleh semua konfigurasi. Rata-rata CER didominasi oleh sejumlah kecil kondisi sulit (`rotated`, `noisy`, `mixed`).
2. **Grayscale + Otsu (E2) tidak mengubah hasil secara berarti** dibanding tanpa preprocessing (10.37% vs 10.40%). Pada kondisi `low_light`, E2 menurunkan CER dari 0.37% menjadi 0.25%. Pada `small_text`, E2 justru menaikkan CER dari 0.51% menjadi 1.01%.
3. **Adaptive thresholding menurunkan akurasi** pada E3 dan E4 dibanding E1 dan E2. Penurunan terbesar terjadi pada `noisy` (E3 95.01%, E4 100%). Pada `small_text`, adaptive thresholding juga menaikkan CER. Median 3×3 (E3) tampaknya tidak cukup untuk noise dengan σ = 28 pada dataset ini; ini perlu diuji lebih lanjut.
4. **Deskew (E5) memperbaiki kondisi rotasi.** Pada `rotated`, CER turun dari 26.09% (E1) menjadi 0.25% (E5). Ini konsisten dengan koreksi sudut yang bekerja pada sudut 7°. Pada `noisy`, E5 (89.22%) lebih baik dari E3 dan E4 tetapi masih sangat buruk.
5. **Kondisi `mixed` tidak terbaca oleh konfigurasi mana pun.** Semua konfigurasi menghasilkan teks kosong, sehingga CER 100%. Kombinasi pencahayaan rendah, noise, dan kontras rendah pada dataset ini melampaui kemampuan Tesseract tanpa preprocessing yang lebih spesifik.
6. **Waktu proses** Tesseract berkisar 155–198 ms per dokumen. E5 paling lambat karena langkah deskew. EasyOCR (E6) rata-rata sekitar 1.96 detik per dokumen pada CPU Mac, lebih dari 10 kali lebih lambat.
7. **E6 (EasyOCR) tidak lebih akurat secara keseluruhan.** Rata-rata CER-nya 11.85%, lebih tinggi dari E2 (10.37%), dan median CER-nya 1.99% dibanding 0% untuk E2. Pada kondisi bersih, E6 memiliki CER sekitar 1.3% dibanding 0.25% untuk E2, dan pada `rotated` 40.6% dibanding 25.3%. Namun pada `mixed`, E6 menurunkan CER dari 100% menjadi 73.2%. Jadi EasyOCR menangkap sebagian teks yang tidak terbaca Tesseract, tetapi kehilangan akurasi pada gambar yang sudah jelas.

## Yang Belum Dikerjakan

- Hasil pada foto nyata (kamera) belum diukur. Foto kemasan Decadryl pada uji manual Phase 2 menunjukkan bahwa Tesseract tanpa preprocessing sudah membaca sebagian besar teks, tetapi belum diukur secara kuantitatif karena ground truth-nya belum dibuat.
- Parameter preprocessing belum dituning. Hasil ini adalah baseline dengan parameter default.
- E6 hanya memakai satu konfigurasi preprocessing (E2). Tidak diuji kombinasi EasyOCR dengan preprocessing lain.
- Hasil EasyOCR bergantung pada model yang diunduh saat pertama kali dijalankan. Versi model tercatat pada `summary.json` sebagai versi EasyOCR.
