# Sumber Berita

Dokumen ini mencatat hasil riset sumber berita untuk News Reader (Phase 5, tugas 5.1–5.3). Riset dilakukan pada 19 Desember 2026. Pengambilan data dilakukan lewat RSS publik, bukan scraping halaman artikel.

## Hasil Pemeriksaan

| Sumber | Feed yang dipakai | Status | Jumlah item | Konten di feed |
|---|---|---|---|---|
| CNN Indonesia | `https://www.cnnindonesia.com/rss` | Aktif (HTTP 200) | 100 | Judul, ringkasan satu kalimat, tanggal, tautan, gambar |
| Tempo (Nasional) | `https://rss.tempo.co/nasional` | Aktif (HTTP 200) | 50 | Judul, deskripsi singkat, tanggal, tautan |
| Tempo (Bisnis) | `https://rss.tempo.co/bisnis` | Aktif (HTTP 200) | 50 | Judul, deskripsi singkat, tanggal, tautan |
| Kompas.com | — | Tidak tersedia | — | Lihat catatan di bawah |

## Keputusan

1. **CNN Indonesia** dipakai sebagai sumber pertama. Feed-nya resmi, memuat ringkasan (`content:encoded` atau `description`), dan setiap item menyediakan tautan ke artikel asli.
2. **Tempo** dipakai dengan dua kanal Indonesia: Nasional dan Bisnis. Kanal root `rss.tempo.co` memuat edisi bahasa Inggris (`en.tempo.co`), sehingga tidak dipakai.
3. **Kompas.com** tidak dimasukkan ke v1. Pemeriksaan menemukan:
   - `https://www.kompas.com/rss` dan `https://www.kompas.com/getrss/nasional` mengembalikan HTTP 404.
   - Beberapa blog menyebut endpoint `rss.kompas.com`, tetapi endpoint itu tidak berfungsi saat diperiksa.
   - Penelusuran tidak menemukan feed resmi yang aktif. Feed pihak ketiga (misalnya feed43) tidak dipakai karena bukan sumber resmi.
   Kompas dapat ditambahkan nanti sebagai entri baru di `backend/app/services/news/sources.py` jika feed resminya ditemukan.

## Ketentuan Penggunaan Konten

Keputusan pemilik proyek: aplikasi ini hanya dipakai untuk kebutuhan pribadi dan tidak dipublikasikan sebagai layanan web publik. Dengan dasar itu, pengambilan feed RSS dan penampilan judul, ringkasan, dan tautan dianggap dapat diterima. Keputusan ini perlu ditinjau ulang jika aplikasi dipublikasikan.

Ketentuan penggunaan konten dari masing-masing sumber belum dapat diverifikasi sepenuhnya. Halaman syarat dan ketentuan CNN Indonesia dan Tempo tidak dapat diakses dari pemeriksaan otomatis (sebagian mengembalikan 403 atau 404). Karena itu aplikasi mengambil pendekatan konservatif:

- Aplikasi **tidak** mengambil atau menampilkan isi artikel lengkap. Yang ditampilkan hanya judul, ringkasan dari feed, tanggal, nama sumber, dan tautan ke artikel asli (Section 2.2 `PROJECT_CONTEXT.md`).
- Aplikasi **tidak** melakukan scraping halaman artikel.
- Gambar dari feed tidak ditampilkan di v1. Gambar berasal dari CDN pihak ketiga, dan hak penggunaannya belum diverifikasi.
- Setiap artikel menampilkan tautan ke sumber asli dan nama sumber.
- Text-to-speech hanya membacakan judul dan ringkasan yang tersedia di feed.

Sebelum aplikasi dipublikasikan, ketentuan penggunaan masing-masing sumber perlu dibaca langsung di situs resmi dan dicatat di dokumen ini. Jika ketentuan melarang penampilan ringkasan, fitur terkait harus dinonaktifkan untuk sumber tersebut.

## Catatan Teknis

- CNN Indonesia menggunakan RSS 2.0 dengan namespace `content:encoded`. Ringkasan di `content:encoded` sering lebih pendek daripada `description`, yang masih memuat tag `<img>`.
- Tempo menggunakan RSS 2.0 tanpa `content:encoded`. Deskripsinya berupa teks biasa.
- Kategori diturunkan dari segmen pertama path tautan untuk CNN Indonesia (misalnya `/ekonomi/`), dan dari nama kanal untuk Tempo.
- Feed diambil dengan timeout dan header `User-Agent` yang jelas, tanpa informasi pribadi.
