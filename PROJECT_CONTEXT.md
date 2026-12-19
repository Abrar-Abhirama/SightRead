# SIGHTREAD
## Project Requirements & Context Document

**Version:** 1.1  
**Project Type:** Web-Based Assistive Reading Platform  
**Course:** IF4073 – Digital Image Processing  
**Primary Focus:** Image Preprocessing and Optical Character Recognition (OCR)

---

# 1. Project Overview

## 1.1 Product Description

SightRead adalah platform web berbasis teknologi pengolahan citra digital yang bertujuan membantu penyandang low vision dalam mengakses informasi berbentuk teks.

Aplikasi menggabungkan teknologi Optical Character Recognition (OCR), Image Preprocessing, dan Text-to-Speech (TTS) untuk mengubah informasi berbentuk gambar menjadi teks digital yang dapat dibaca maupun didengarkan.

Selain fitur OCR, SightRead menyediakan News Reader yang memungkinkan pengguna membaca berita dari sumber berita Indonesia melalui tampilan yang dirancang dengan mempertimbangkan aksesibilitas.

SightRead dirancang sebagai aplikasi yang dapat langsung digunakan tanpa memerlukan registrasi maupun autentikasi pengguna.

## 1.2 Project Objectives

1. Mengimplementasikan OCR untuk mengekstraksi teks dari gambar.
2. Mengimplementasikan berbagai teknik preprocessing citra untuk meningkatkan kualitas hasil OCR.
3. Mengevaluasi pengaruh teknik preprocessing terhadap akurasi OCR melalui eksperimen terukur.
4. Menyediakan fitur Text-to-Speech untuk membacakan teks hasil OCR dan artikel berita.
5. Mengembangkan antarmuka yang mendukung kebutuhan aksesibilitas penyandang low vision.
6. Menyediakan News Reader untuk mengakses berita dengan pengalaman membaca yang lebih mudah disesuaikan.

## 1.3 Target Users

Target pengguna utama adalah penyandang low vision yang membutuhkan bantuan untuk membaca informasi berbentuk teks.

Pengguna lainnya adalah masyarakat umum yang ingin memanfaatkan OCR dan TTS untuk membaca dokumen atau informasi secara lebih praktis.

---

# 2. Product Scope

SightRead terdiri dari tiga modul utama.

## 2.1 Scan & Read

Modul untuk mengambil atau mengunggah gambar yang mengandung teks, kemudian mengekstraksi teks menggunakan OCR.

Contoh penggunaan:
- Membaca kemasan obat.
- Membaca resep atau instruksi tertulis.
- Membaca brosur dan pamflet.
- Membaca dokumen cetak.
- Membaca informasi pada label produk.

Fitur:
- Upload gambar.
- Mengambil gambar menggunakan kamera perangkat apabila didukung browser.
- Preview gambar sebelum diproses.
- Image preprocessing.
- OCR text extraction.
- Menampilkan hasil ekstraksi.
- Mengedit hasil OCR secara manual.
- Text-to-Speech.
- Menyalin hasil ekstraksi.
- Mengunduh hasil ekstraksi sebagai file teks.
- Menyimpan riwayat pemrosesan secara lokal.

Catatan: Hasil OCR bukan sumber informasi medis yang terverifikasi. Pengguna harus memeriksa kembali nama obat, dosis, dan instruksi penting sebelum menggunakannya.

## 2.2 News Reader

Modul untuk mengakses berita dari sumber berita Indonesia melalui antarmuka yang lebih mudah dibaca.

Sumber berita yang dapat dipertimbangkan:
- Kompas.com
- CNN Indonesia
- Tempo

Fitur:
- Menampilkan daftar berita.
- Menampilkan kategori berita.
- Pencarian berita.
- Detail berita.
- Text-to-Speech untuk membacakan artikel.
- Pengaturan tampilan artikel.
- Bookmark berita secara lokal.
- Riwayat berita yang pernah dibuka secara lokal.

Ketentuan pengambilan berita:
- Prioritaskan RSS feed atau API resmi apabila tersedia.
- Perhatikan ketentuan penggunaan dan hak cipta setiap sumber berita.
- Jangan mengasumsikan bahwa seluruh artikel boleh diambil dan ditampilkan ulang.
- Apabila konten lengkap tidak dapat digunakan secara sah, tampilkan metadata dan ringkasan yang diizinkan serta tautan menuju artikel asli.
- Jangan melakukan scraping yang melanggar ketentuan sumber.

## 2.3 Accessibility Interface

Modul aksesibilitas digunakan secara menyeluruh pada halaman aplikasi, termasuk Scan & Read dan News Reader.

Fitur:
- Pengaturan ukuran font.
- Pengaturan jenis font.
- Pengaturan kontras.
- Light mode dan dark mode.
- Pengaturan jarak antarbaris.
- Pengaturan jarak antarhuruf.
- Reading ruler atau penanda baris bacaan.
- Kontrol kecepatan Text-to-Speech.
- Kontrol play, pause, resume, dan stop untuk pembacaan suara.
- Navigasi menggunakan keyboard.
- Tampilan responsif untuk berbagai ukuran layar.

Pengaturan aksesibilitas disimpan menggunakan localStorage agar tetap tersedia ketika pengguna membuka aplikasi kembali melalui browser yang sama.

---

# 3. Functional Requirements

## 3.1 Scan & Read

| ID | Requirement | Description |
|---|---|---|
| FR-001 | Image Upload | Pengguna dapat mengunggah gambar dari perangkat. |
| FR-002 | Camera Input | Pengguna dapat mengambil gambar menggunakan kamera apabila browser mendukungnya. |
| FR-003 | Image Preview | Sistem menampilkan preview gambar sebelum pemrosesan. |
| FR-004 | Image Validation | Sistem memvalidasi format, ukuran, dan kelayakan file gambar. |
| FR-005 | Image Preprocessing | Sistem menyediakan proses preprocessing citra sebelum OCR. |
| FR-006 | OCR Processing | Sistem mengekstraksi teks dari gambar menggunakan OCR. |
| FR-007 | OCR Result | Sistem menampilkan teks hasil ekstraksi. |
| FR-008 | Text Editing | Pengguna dapat mengedit hasil ekstraksi secara manual. |
| FR-009 | Text-to-Speech | Sistem dapat membacakan hasil ekstraksi. |
| FR-010 | Speech Control | Pengguna dapat mengontrol proses pembacaan suara. |
| FR-011 | Copy Text | Pengguna dapat menyalin hasil OCR. |
| FR-012 | Export Text | Pengguna dapat mengunduh hasil OCR sebagai file teks. |
| FR-013 | OCR History | Sistem menyimpan riwayat OCR secara lokal di browser. |
| FR-014 | Error Handling | Sistem memberikan informasi ketika gambar tidak dapat diproses atau OCR gagal. |

## 3.2 News Reader

| ID | Requirement | Description |
|---|---|---|
| FR-015 | News Listing | Sistem menampilkan daftar berita dari sumber yang didukung. |
| FR-016 | News Categories | Sistem menyediakan kategori berita. |
| FR-017 | News Search | Pengguna dapat mencari berita berdasarkan kata kunci. |
| FR-018 | News Detail | Pengguna dapat membuka detail berita. |
| FR-019 | News Source | Sistem menampilkan sumber dan informasi publikasi berita. |
| FR-020 | News TTS | Sistem dapat membacakan konten berita yang tersedia secara sah. |
| FR-021 | Bookmark | Pengguna dapat menyimpan berita sebagai bookmark secara lokal. |
| FR-022 | Reading History | Sistem menyimpan riwayat berita yang dibuka secara lokal. |
| FR-023 | External Article | Sistem menyediakan tautan ke artikel asli apabila diperlukan. |
| FR-024 | News Error Handling | Sistem menangani kegagalan pengambilan data berita. |

## 3.3 Accessibility

| ID | Requirement | Description |
|---|---|---|
| FR-025 | Font Scaling | Pengguna dapat memperbesar atau memperkecil ukuran teks. |
| FR-026 | Font Selection | Pengguna dapat memilih jenis font yang tersedia. |
| FR-027 | Contrast Settings | Pengguna dapat mengubah tingkat kontras tampilan. |
| FR-028 | Theme Selection | Pengguna dapat memilih light mode atau dark mode. |
| FR-029 | Line Spacing | Pengguna dapat mengatur jarak antarbaris. |
| FR-030 | Letter Spacing | Pengguna dapat mengatur jarak antarhuruf. |
| FR-031 | Reading Ruler | Pengguna dapat mengaktifkan penanda baris bacaan. |
| FR-032 | Speech Speed | Pengguna dapat mengatur kecepatan pembacaan suara. |
| FR-033 | Speech Controls | Pengguna dapat mengontrol pembacaan suara. |
| FR-034 | Keyboard Navigation | Komponen utama aplikasi dapat diakses menggunakan keyboard. |
| FR-035 | Local Preferences | Pengaturan aksesibilitas disimpan secara lokal menggunakan localStorage. |

## 3.4 Local Data Management

| ID | Requirement | Description |
|---|---|---|
| FR-036 | No Authentication | Aplikasi dapat digunakan tanpa registrasi maupun login. |
| FR-037 | Local OCR Storage | Riwayat OCR disimpan secara lokal pada browser. |
| FR-038 | Local Bookmark Storage | Bookmark berita disimpan secara lokal pada browser. |
| FR-039 | Local History Management | Pengguna dapat melihat dan menghapus riwayat lokal. |
| FR-040 | Local Data Reset | Pengguna dapat menghapus data lokal aplikasi. |

---

# 4. Technical Stack

Stack berikut merupakan rekomendasi awal dan dapat disesuaikan berdasarkan kebutuhan implementasi.

## 4.1 Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Accessible UI components

Tanggung jawab:
- Menyediakan antarmuka aplikasi.
- Menangani interaksi pengguna.
- Mengelola tampilan hasil OCR.
- Menyediakan kontrol aksesibilitas.
- Menyediakan News Reader.
- Mengelola data lokal menggunakan localStorage.

## 4.2 Backend

- Python
- FastAPI
- REST API

Tanggung jawab:
- Menangani permintaan pemrosesan gambar.
- Menjalankan pipeline preprocessing.
- Menjalankan OCR.
- Mengembalikan hasil pemrosesan ke frontend.
- Mengelola proses pengambilan dan normalisasi data berita apabila diperlukan.

## 4.3 Image Processing and OCR

- OpenCV
- Tesseract OCR
- EasyOCR

OpenCV digunakan untuk image preprocessing dan manipulasi citra.

Tesseract menjadi OCR engine utama untuk eksperimen preprocessing. EasyOCR dapat digunakan sebagai pembanding tambahan.

## 4.4 Database and Storage

Untuk versi awal, aplikasi tidak memerlukan database pengguna.

Penyimpanan dibagi menjadi:

**Browser Storage**
- localStorage untuk preferensi aksesibilitas.
- localStorage atau IndexedDB untuk bookmark dan riwayat.
- IndexedDB dapat dipertimbangkan apabila data lokal membutuhkan kapasitas lebih besar.

**Temporary File Storage**
- File gambar hanya disimpan sementara selama proses OCR apabila memungkinkan.
- File hasil unggahan tidak boleh disimpan secara permanen tanpa kebutuhan yang jelas.

**News Data**
- Data berita dapat disimpan dalam cache sementara untuk mengurangi permintaan berulang.
- Database server dapat ditambahkan apabila dibutuhkan untuk caching dan pengelolaan metadata berita.

Tidak ada tabel pengguna, autentikasi, maupun penyimpanan profil pengguna pada versi awal.

## 4.5 Text-to-Speech

Gunakan Web Speech API melalui SpeechSynthesis API pada browser.

Pertimbangan:
- Dukungan bahasa Indonesia bergantung pada voice yang tersedia di perangkat.
- Ketersediaan suara berbeda antarbrowser dan sistem operasi.
- Sediakan penanganan apabila browser tidak mendukung fitur TTS.

---

# 5. System Architecture

## 5.1 High-Level Architecture

Sistem menggunakan arsitektur frontend dan backend yang terpisah.

Frontend bertanggung jawab terhadap antarmuka dan interaksi pengguna, sedangkan backend menangani pemrosesan citra dan OCR.

```text
                    USER
                      |
                      v
             NEXT.JS FRONTEND
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
       SCAN &       NEWS       ACCESSIBILITY
        READ       READER         LAYER
          |           |           |
          v           v           v
       FASTAPI     NEWS API     BROWSER TTS
          |
          v
    IMAGE PROCESSING
          |
          v
    IMAGE PREPROCESSING
          |
          v
       OCR ENGINE
          |
          v
      EXTRACTED TEXT
          |
          v
    FRONTEND RESULT
          |
          v
      TEXT-TO-SPEECH
```

## 5.2 OCR Processing Pipeline

Pipeline pemrosesan OCR:

1. Image Input: pengguna mengunggah atau mengambil gambar.
2. Image Validation: sistem memeriksa format dan kualitas file.
3. Image Assessment: sistem menilai karakteristik gambar apabila diperlukan.
4. Image Preprocessing: sistem melakukan transformasi citra.
5. OCR Processing: sistem mengekstraksi teks.
6. Text Postprocessing: sistem melakukan normalisasi hasil teks.
7. Result Display: hasil ditampilkan kepada pengguna.
8. Text-to-Speech: hasil dapat dibacakan menggunakan browser.

## 5.3 News Processing Pipeline

1. News Source: sumber berita yang didukung.
2. Data Fetching: mengambil informasi melalui RSS atau API yang diizinkan.
3. Parsing: membaca struktur data berita.
4. Normalization: menyeragamkan struktur metadata.
5. Deduplication: menghindari berita duplikat.
6. Caching: menyimpan data sementara apabila diperlukan.
7. News Reader: menampilkan berita kepada pengguna.

## 5.4 Accessibility Layer

Accessibility Layer digunakan oleh seluruh modul aplikasi.

Lapisan ini menangani:
- Pengaturan visual.
- Pengaturan tipografi.
- Pengaturan kontras.
- Pengaturan pembacaan suara.
- Navigasi dan interaksi aksesibel.

Pengaturan disimpan secara lokal dan tidak membutuhkan akun pengguna.

---

# 6. Research and Experimental Requirements

Bagian penelitian merupakan komponen akademik utama proyek IF4073.

Aplikasi tidak boleh hanya menjadi implementasi OCR biasa. Harus terdapat eksperimen yang mengukur pengaruh teknik preprocessing terhadap performa OCR.

## 6.1 Research Focus

Fokus penelitian adalah mengevaluasi pengaruh teknik preprocessing citra terhadap akurasi ekstraksi teks menggunakan OCR pada gambar yang mengandung teks.

Penelitian harus dilakukan dengan dataset, ground truth, konfigurasi eksperimen, dan metrik evaluasi yang jelas.

## 6.2 Experimental Scenarios

Eksperimen utama menggunakan Tesseract dengan beberapa konfigurasi preprocessing.

| Experiment | Preprocessing | OCR Engine |
|---|---|---|
| E1 | Tanpa preprocessing | Tesseract |
| E2 | Grayscale + Thresholding | Tesseract |
| E3 | Denoising + Adaptive Thresholding | Tesseract |
| E4 | Contrast Enhancement + Adaptive Thresholding | Tesseract |
| E5 | Deskewing + Adaptive Thresholding | Tesseract |
| E6 | Konfigurasi preprocessing terbaik | EasyOCR |

E1–E5 digunakan untuk membandingkan pengaruh preprocessing dengan OCR engine yang sama.

E6 merupakan eksperimen tambahan untuk membandingkan OCR engine menggunakan konfigurasi preprocessing terbaik.

Parameter eksperimen harus dicatat agar hasil dapat direproduksi.

## 6.3 Dataset

Target awal dataset adalah 50–100 gambar teks berbahasa Indonesia.

Variasi dataset:
- Kondisi pencahayaan.
- Ukuran teks.
- Orientasi teks.
- Noise.
- Blur.
- Kontras.
- Jenis dokumen.

Setiap gambar harus memiliki ground truth berupa teks yang benar.

Dataset dapat dibuat sendiri menggunakan dokumen simulasi atau menggunakan sumber yang memiliki izin penggunaan.

Hindari menggunakan dokumen medis pribadi atau data pasien asli tanpa izin yang sesuai.

## 6.4 Evaluation Metrics

Gunakan metrik berikut:

**Character Error Rate (CER)**

\[
CER = \frac{S+D+I}{N}\times 100\%
\]

Keterangan:
- S: jumlah karakter yang salah.
- D: jumlah karakter yang terhapus.
- I: jumlah karakter yang ditambahkan.
- N: jumlah karakter pada ground truth.

**Word Error Rate (WER)**

\[
WER = \frac{S+D+I}{N}\times 100\%
\]

Pada WER, operasi kesalahan dihitung pada tingkat kata.

Metrik tambahan:
- Processing time.
- OCR confidence apabila tersedia dan relevan.
- Tingkat keberhasilan pemrosesan.
- Performa berdasarkan kondisi gambar.

Hasil eksperimen harus disajikan menggunakan tabel atau grafik dan dianalisis secara objektif.

Jangan membuat atau mengasumsikan hasil eksperimen sebelum pengujian dilakukan.

## 6.5 Reproducibility

Setiap eksperimen harus mencatat:
- Dataset yang digunakan.
- Preprocessing yang diterapkan.
- Parameter setiap teknik.
- OCR engine dan versinya.
- Konfigurasi OCR.
- Metrik evaluasi.
- Waktu pemrosesan.
- Hasil setiap eksperimen.

---

# 7. Non-Functional Requirements

## 7.1 Accessibility

- Antarmuka harus mudah dipahami.
- Teks harus memiliki kontras yang memadai.
- Ukuran teks dapat disesuaikan.
- Navigasi utama harus mendukung keyboard.
- Informasi tidak boleh hanya disampaikan melalui warna.
- Komponen interaktif harus memiliki label yang jelas.

## 7.2 Performance

- Pemrosesan OCR harus memberikan feedback kepada pengguna.
- Sistem harus menampilkan loading state ketika pemrosesan berlangsung.
- Gambar harus divalidasi sebelum dikirim ke backend.
- Pemrosesan gambar harus mempertimbangkan ukuran file dan resolusi.

## 7.3 Security and Privacy

- Tidak memerlukan akun pengguna.
- Tidak mengumpulkan informasi identitas pengguna.
- Gambar yang diunggah hanya digunakan untuk pemrosesan yang diminta.
- Hindari penyimpanan gambar secara permanen tanpa kebutuhan.
- Data lokal pengguna dapat dihapus melalui aplikasi.
- Validasi file harus dilakukan untuk mengurangi risiko file berbahaya.

## 7.4 Reliability

- Sistem harus memberikan pesan kesalahan yang jelas.
- Sistem harus menangani gambar yang tidak mengandung teks.
- Sistem harus menangani kegagalan OCR.
- Sistem harus menangani kegagalan pengambilan berita.
- Aplikasi harus tetap dapat digunakan ketika sumber berita tidak tersedia, setidaknya untuk fitur OCR.

## 7.5 Maintainability

- Frontend dan backend dipisahkan.
- Kode harus menggunakan struktur modular.
- Fungsi preprocessing harus dapat diuji secara terpisah.
- Setiap endpoint harus terdokumentasi.
- Eksperimen harus dapat dijalankan ulang.

---

# 8. User Interface Requirements

Halaman utama yang perlu dikembangkan:

| Page | Description |
|---|---|
| Landing Page | Memperkenalkan SightRead dan fitur utamanya. |
| Dashboard | Menjadi halaman utama setelah pengguna membuka aplikasi. |
| Scan & Read | Mengunggah gambar dan menjalankan OCR. |
| OCR Result | Menampilkan dan mengedit hasil OCR. |
| News Reader | Menampilkan daftar berita. |
| Article Detail | Menampilkan informasi artikel dan kontrol TTS. |
| Bookmarks | Menampilkan berita yang disimpan secara lokal. |
| OCR History | Menampilkan riwayat hasil OCR secara lokal. |
| Accessibility Settings | Mengatur preferensi aksesibilitas. |

Tidak ada halaman Login, Register, Profile, atau Account Settings.

## 8.1 UI Design Principles

- Gunakan desain yang sederhana dan mudah dipahami.
- Prioritaskan keterbacaan.
- Hindari tampilan yang terlalu padat.
- Gunakan ukuran tombol yang nyaman untuk diakses.
- Berikan feedback visual untuk setiap tindakan.
- Pastikan antarmuka responsif.
- Sediakan navigasi yang konsisten antarhalaman.

---

# 9. Development Phases

Pengembangan dilakukan secara bertahap.

## Phase 1 – Project Foundation

- Membuat repository.
- Menyiapkan frontend Next.js.
- Menyiapkan backend FastAPI.
- Mengatur struktur folder.
- Menyiapkan komunikasi frontend dan backend.

## Phase 2 – OCR Core

- Implementasi upload gambar.
- Implementasi validasi gambar.
- Integrasi OpenCV.
- Integrasi Tesseract.
- Menampilkan hasil OCR.
- Implementasi text editing.

## Phase 3 – Image Preprocessing and Experiments

- Implementasi grayscale.
- Implementasi thresholding.
- Implementasi adaptive thresholding.
- Implementasi denoising.
- Implementasi contrast enhancement.
- Implementasi deskewing.
- Menyiapkan dataset dan ground truth.
- Menjalankan eksperimen.
- Menghitung CER dan WER.
- Membuat visualisasi hasil eksperimen.

## Phase 4 – Text-to-Speech

- Integrasi Web Speech API.
- Implementasi kontrol pembacaan.
- Pengaturan kecepatan suara.
- Penanganan keterbatasan browser.

## Phase 5 – News Reader

- Menentukan sumber berita.
- Mengintegrasikan RSS/API yang diizinkan.
- Mengimplementasikan parsing dan normalisasi.
- Membuat daftar berita.
- Membuat halaman detail.
- Mengintegrasikan TTS.
- Mengimplementasikan bookmark lokal.

## Phase 6 – Accessibility and Local Storage

- Implementasi pengaturan font.
- Implementasi pengaturan kontras.
- Implementasi theme.
- Implementasi reading ruler.
- Implementasi localStorage atau IndexedDB.
- Implementasi riwayat OCR dan berita.
- Implementasi penghapusan data lokal.

## Phase 7 – Testing and Documentation

- Unit testing.
- Integration testing.
- End-to-end testing.
- Pengujian OCR.
- Pengujian aksesibilitas.
- Perbaikan bug.
- Dokumentasi.
- Penyusunan laporan penelitian.
- Persiapan demonstrasi dan portfolio.

---

# 10. Software Engineering Requirements

## 10.1 Code Quality

- Gunakan TypeScript pada frontend.
- Gunakan type hints pada Python.
- Pisahkan business logic dari UI.
- Gunakan fungsi modular.
- Hindari duplikasi kode.
- Terapkan error handling.
- Gunakan environment variables untuk konfigurasi sensitif.

## 10.2 Testing

Testing yang harus disiapkan:

**Frontend**
- Component testing.
- Form validation testing.
- UI interaction testing.
- Accessibility testing.

**Backend**
- API endpoint testing.
- Image validation testing.
- Preprocessing testing.
- OCR service testing.

**Integration**
- Upload gambar hingga hasil OCR.
- Pemrosesan OCR hingga TTS.
- Pengambilan berita hingga tampilan News Reader.
- Penyimpanan dan pengambilan data lokal.

## 10.3 Documentation

Dokumentasi minimal:
- README.md
- PROJECT_CONTEXT.md
- IMPLEMENTATION_PLAN.md
- API documentation.
- Architecture documentation.
- Experiment documentation.
- Dataset documentation.

---

# 11. Repository Structure

Gunakan struktur repository yang modular dan mudah dikembangkan.

```text
sightread/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── ocr/
│   │   ├── news/
│   │   └── accessibility/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   └── types/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── services/
│   │   │   ├── image_processing/
│   │   │   ├── ocr/
│   │   │   └── news/
│   │   ├── core/
│   │   ├── schemas/
│   │   └── main.py
│   └── tests/
│
├── research/
│   ├── dataset/
│   ├── ground_truth/
│   ├── experiments/
│   ├── evaluation/
│   └── results/
│
├── docs/
│   ├── architecture/
│   ├── api/
│   └── research/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
├── PROJECT_CONTEXT.md
├── IMPLEMENTATION_PLAN.md
└── README.md
```

Struktur dapat disesuaikan selama pemisahan tanggung jawab tetap jelas.

---

# 12. Project Constraints and Limitations

1. Akurasi OCR bergantung pada kualitas gambar, jenis font, bahasa, pencahayaan, dan kondisi teks.
2. OCR tidak menjamin hasil ekstraksi 100% benar.
3. TTS bergantung pada dukungan browser dan voice yang tersedia pada perangkat.
4. News Reader bergantung pada ketersediaan dan ketentuan akses sumber berita.
5. Riwayat dan bookmark hanya tersedia pada browser dan perangkat tempat data disimpan.
6. Penghapusan data browser dapat menyebabkan data lokal aplikasi hilang.
7. Versi awal tidak menyediakan akun, autentikasi, maupun sinkronisasi antarperangkat.
8. Aplikasi bukan perangkat medis dan tidak boleh digunakan sebagai satu-satunya dasar pengambilan keputusan medis.
9. Pengujian usability terhadap penyandang low vision perlu dilakukan sebelum membuat klaim bahwa aplikasi telah memenuhi seluruh kebutuhan aksesibilitas mereka.

---

# 13. Deliverables

## 13.1 Software Deliverables

- Web application SightRead.
- OCR processing pipeline.
- Image preprocessing module.
- Text-to-Speech integration.
- News Reader.
- Accessibility interface.
- Local history and bookmark functionality.
- API documentation.
- README dan dokumentasi teknis.

## 13.2 Academic Deliverables

- Dataset gambar teks.
- Ground truth dataset.
- Source code eksperimen.
- Hasil evaluasi OCR.
- Perbandingan preprocessing.
- Tabel dan grafik hasil eksperimen.
- Laporan atau paper IF4073.

## 13.3 Portfolio Deliverables

- GitHub repository.
- Project documentation.
- Architecture diagram.
- Demo aplikasi.
- Video demonstrasi.
- Penjelasan eksperimen dan hasil evaluasi.

---

# 14. Definition of Done

Proyek dianggap selesai apabila:

- Pengguna dapat menggunakan aplikasi tanpa login.
- Pengguna dapat mengunggah gambar dan mendapatkan hasil OCR.
- Pipeline preprocessing dapat dijalankan.
- Teknik preprocessing dapat dibandingkan melalui eksperimen.
- Hasil eksperimen memiliki metrik evaluasi yang jelas.
- Pengguna dapat mengedit dan mendengarkan hasil OCR.
- News Reader dapat menampilkan berita dari sumber yang didukung.
- Artikel dapat dibacakan menggunakan TTS.
- Pengguna dapat mengatur tampilan aksesibilitas.
- Riwayat OCR dan bookmark dapat disimpan secara lokal.
- Pengguna dapat menghapus data lokal.
- Aplikasi memiliki dokumentasi dan pengujian yang memadai.

---

# 15. Instructions for AI Coding Agent

AI coding agent harus mengikuti instruksi berikut selama pengembangan SightRead.

## 15.1 General Instructions

1. Baca `PROJECT_CONTEXT.md` sebelum memulai implementasi.
2. Periksa struktur repository dan kode yang sudah ada sebelum melakukan perubahan.
3. Jangan langsung mengimplementasikan seluruh fitur sekaligus.
4. Pecah pekerjaan menjadi task kecil dan terukur.
5. Prioritaskan fondasi aplikasi dan OCR core.
6. Gunakan arsitektur modular.
7. Hindari overengineering.
8. Jangan menambahkan fitur yang tidak termasuk scope tanpa alasan yang jelas.

## 15.2 Authentication Restrictions

1. Jangan mengimplementasikan sistem registrasi.
2. Jangan mengimplementasikan login atau logout.
3. Jangan membuat user model atau user database.
4. Jangan menambahkan authentication middleware.
5. Jangan mengimplementasikan profil pengguna.
6. Jangan menambahkan fitur sinkronisasi antarperangkat.
7. Semua fitur utama harus dapat digunakan tanpa akun.

## 15.3 Research Integrity

1. Jangan membuat hasil eksperimen palsu.
2. Jangan mengklaim preprocessing meningkatkan akurasi sebelum eksperimen dilakukan.
3. Pastikan setiap eksperimen menggunakan dataset dan ground truth yang konsisten.
4. Simpan konfigurasi eksperimen.
5. Buat kode evaluasi yang dapat dijalankan ulang.
6. Pisahkan hasil eksperimen aktual dari asumsi atau hipotesis.

## 15.4 Development Workflow

Untuk setiap task:

1. Jelaskan tujuan implementasi.
2. Identifikasi file yang akan dibuat atau diubah.
3. Implementasikan fitur.
4. Jalankan pengujian yang relevan.
5. Perbaiki error.
6. Perbarui dokumentasi.
7. Perbarui `IMPLEMENTATION_PLAN.md`.

Jangan menandai task sebagai selesai sebelum implementasi dan pengujian yang relevan berhasil.

## 15.5 Final Product Positioning

SightRead harus diposisikan sebagai:

**An Accessible Information Reading Platform Powered by Image Processing, OCR, and Text-to-Speech.**

Fokus akademik proyek adalah evaluasi teknik image preprocessing terhadap performa OCR, sedangkan aplikasi SightRead menjadi implementasi nyata yang memanfaatkan teknologi tersebut untuk mendukung aksesibilitas informasi.

Produk harus memiliki kualitas implementasi yang layak dipresentasikan sebagai portfolio software engineering, bukan hanya demonstrasi algoritma OCR.