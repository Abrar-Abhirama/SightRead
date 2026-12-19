# Penyimpanan Lokal

## Keputusan

SightRead menyimpan seluruh data pengguna di peramban memakai `localStorage` (tugas 6.12, 6.17). Tidak ada akun dan tidak ada database di sisi server.

## Kunci dan Skema

Semua kunci memakai awalan `sightread.`.

| Kunci | Isi | Versi |
|---|---|---|
| `sightread.accessibility` | Pengaturan aksesibilitas, berbentuk `{ version, data }` | `version: 1` |
| `sightread.ocr.history` | Riwayat OCR, daftar maksimal 20 entri, teks maksimal 20.000 karakter | Belum versi |
| `sightread.news.bookmarks` | Berita tersimpan | Belum versi |
| `sightread.news.history` | Riwayat baca berita, maksimal 50 entri | Belum versi |
| `sightread.speech.rate` | Kecepatan bicara TTS | Belum versi |

Pengaturan aksesibilitas memakai versi skema. Jika versi tidak dikenal, nilai kembali ke default. Jika satu bidang tidak valid, bidang itu saja yang kembali ke default. Pembacaan data yang rusak tidak pernah melempar error ke UI.

## Penanganan Error

- `writeStored` dan `clearStoredNamespace` mengembalikan `false` jika penyimpanan gagal (misalnya kuota penuh atau mode privat). Pengaturan menampilkan peringatan `role="alert"` saat ini.
- `readStored` dan `readRawStored` mengembalikan nilai awal jika kunci tidak ada atau akses ditolak.

## Batasan

- Data hilang jika peramban membersihkan data situs. Ini dijelaskan di halaman Riwayat dan Pengaturan.
- Data tidak dapat dipakai di perangkat lain.
- Kapasitas localStorage sekitar 5 MB per asal. Riwayat dibatasi jumlah entri dan panjang teks agar tetap jauh di bawah batas.

## Kapan Pindah ke IndexedDB

Pindah ke IndexedDB hanya jika salah satu kondisi berikut terjadi:

1. Riwayat OCR perlu menyimpan gambar, sehingga ukurannya melewati batas localStorage.
2. Penulisan sering gagal karena kuota pada perangkat pengguna nyata.
3. Diperlukan query atau pengurutan yang tidak efisien jika data disimpan sebagai satu JSON.

Sampai salah satu kondisi itu terjadi, localStorage tetap dipakai karena lebih sederhana dan cukup untuk data yang ada.
