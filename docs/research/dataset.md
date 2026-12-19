# Dataset Eksperimen

## Ringkasan

- Jumlah dokumen: 60 gambar (`research/dataset/doc_001.png` sampai `doc_060.png`).
- Ground truth: satu berkas `.txt` per gambar di `research/ground_truth/`, dengan nama yang sama.
- Metadata per gambar: `research/dataset/manifest.csv`.
- Sumber: dokumen simulasi yang dibuat oleh `research/dataset/generate_dataset.py`. Tidak ada data pasien, tidak ada foto kemasan asli, dan semua nama (obat, pasien, layanan) bersifat fiktif.

Dataset dibuat sendiri sesuai izin di Section 6.3 `PROJECT_CONTEXT.md`. Foto kemasan Decadryl yang dipakai untuk uji manual pada Phase 2 tidak termasuk dataset ini.

## Kategori Dokumen

Setiap kategori muncul 15 kali.

| Kategori | Isi |
|---|---|
| `kemasan_obat` | Nama obat fiktif, dosis, komposisi, aturan pakai, nomor registrasi fiktif |
| `resep` | Resep contoh dengan pasien fiktif dan tanggal |
| `brosur` | Layanan kesehatan contoh, jadwal, nomor telepon fiktif, kalimat edukasi |
| `dokumen` | Surat pemberitahuan contoh dengan beberapa paragraf pendek |

## Kondisi Gambar

Kondisi dipilih berurutan agar setiap kondisi muncul pada beberapa kategori.

| Kondisi | Ukuran font (px) | Rotasi (derajat) | Pencahayaan | Kontras | Noise (σ) | Blur (radius) |
|---|---|---|---|---|---|---|
| `normal` | 46 | 0 | seragam | penuh | 0 | 0 |
| `low_light` | 46 | 0 | gradien 0.55 → 1.0 | penuh | 0 | 0 |
| `small_text` | 26 | 0 | seragam | penuh | 0 | 0 |
| `large_text` | 74 | 0 | seragam | penuh | 0 | 0 |
| `rotated` | 46 | 7 | seragam | penuh | 0 | 0 |
| `noisy` | 46 | 0 | seragam | penuh | 28 | 0 |
| `blurred` | 46 | 0 | seragam | penuh | 0 | 2.2 |
| `low_contrast` | 46 | 0 | seragam | 150–255 | 0 | 0 |
| `mixed` | 40 | −5 | gradien 0.7 → 1.0 | 200–255 | 18 | 1.2 |

Jumlah dokumen per kondisi: 8 untuk `normal`, `low_light`, `small_text`, `large_text`, `rotated`, dan `noisy`; 4 untuk `blurred`, `low_contrast`, dan `mixed`.

## Cara Membuat Ulang

Perintah berikut dijalankan dari root repository. Seed tetap (`20261219`), sehingga hasil identik pada mesin yang sama.

```bash
cd backend
uv run python ../research/dataset/generate_dataset.py
```

Generator memakai font `Arial.ttf` dari `/System/Library/Fonts/Supplemental/`. Di sistem selain macOS, berikan path font lain dengan `--font`.

## Batasan

- Dataset berisi teks yang dirender secara digital. Foto kamera nyata memiliki distorsi perspektif, refleksi, dan latar belakang yang lebih kompleks. Hasil pada dataset ini tidak langsung dapat digeneralisasi ke foto nyata.
- Ukuran dataset (60) berada di batas bawah target 50–100 gambar. Variasi kondisi tidak seimbang: kondisi `mixed` dan `blurred` hanya 4 dokumen.
- Ground truth dibuat dari teks yang dirender. Tidak ada verifikasi manual tambahan.
