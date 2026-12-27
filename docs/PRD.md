# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# THINKTRAIL

**Critical Thinking Through Branching Cases**

Versi: 1.1 — Competition Ready Draft
Tanggal: 27 Desember 2026
Kompetisi: ITC 9.0 / ITC 2027
Kategori: Mahasiswa — Full-Stack Web Development
Subtema: Pendidikan Digital
Status: Draft pengembangan dan validasi

---

## 1. Ringkasan Produk

ThinkTrail adalah platform pembelajaran interaktif berbasis skenario bercabang yang membantu siswa melatih kemampuan berpikir kritis melalui pengambilan keputusan dalam situasi sehari-hari.

Siswa dihadapkan pada suatu permasalahan, mempelajari informasi yang tersedia, memilih tindakan, dan menjelaskan alasan di balik pilihannya. Setiap keputusan akan membawa siswa ke konsekuensi atau informasi lanjutan yang berbeda.

Setelah menyelesaikan kasus, siswa dapat membandingkan pilihan dengan pola keputusan teman sekelas, mengevaluasi kembali pendapatnya, dan menuliskan refleksi.

Guru memperoleh dashboard untuk memahami pola keputusan, alasan, pertimbangan, serta perubahan pendapat siswa. Guru juga dapat memberikan umpan balik berdasarkan aspek penalaran yang terlihat dari jawaban siswa.

ThinkTrail tidak bertujuan menentukan siapa siswa yang paling pintar atau memberikan nilai kecerdasan. Platform ini berfungsi sebagai media latihan dan alat bantu guru untuk mengamati proses penalaran siswa.

Tagline:

> «Think Deeper. Decide Better.»

Positioning:

> Interactive Scenario-Based Critical Thinking Learning Platform.

---

## 2. Latar Belakang dan Identifikasi Masalah

Kemampuan berpikir kritis diperlukan dalam menghadapi berbagai informasi dan permasalahan sehari-hari. Siswa tidak hanya perlu mengetahui suatu informasi, tetapi juga perlu mempertanyakan sumber, mempertimbangkan bukti, memahami konsekuensi, dan menentukan tindakan.

Dalam pembelajaran, latihan sering kali berfokus pada jawaban akhir. Akibatnya, proses yang mendasari jawaban siswa tidak selalu terlihat oleh guru.

Beberapa permasalahan yang menjadi hipotesis awal pengembangan ThinkTrail:

1. Latihan pembelajaran yang berorientasi pada satu jawaban dapat kurang memberikan ruang bagi siswa untuk menjelaskan alasan dan pertimbangan.
2. Tidak semua siswa aktif menyampaikan pendapat dalam diskusi kelas.
3. Guru membutuhkan cara yang lebih terstruktur untuk melihat bagaimana siswa mempertimbangkan suatu permasalahan.
4. Siswa membutuhkan latihan yang menghubungkan materi berpikir kritis dengan situasi yang dekat dengan kehidupan sehari-hari.

Catatan validasi: Permasalahan tersebut masih merupakan hipotesis produk. Tingkat kejadian, kebutuhan pengguna, dan relevansinya harus diperiksa melalui wawancara serta pengujian mockup kepada calon pengguna.

---

## 3. Tujuan Produk

### 3.1 Tujuan Utama

Menyediakan media pembelajaran interaktif yang membantu siswa berlatih mengambil keputusan berdasarkan informasi dan alasan, serta membantu guru mengamati proses penalaran siswa.

### 3.2 Tujuan Khusus

1. Memberikan pengalaman belajar berbasis kasus nyata atau situasi yang realistis.
2. Mendorong siswa menjelaskan alasan sebelum menentukan keputusan.
3. Membantu siswa memahami konsekuensi dari pilihan yang diambil.
4. Mendorong siswa mempertimbangkan sudut pandang dan alternatif lain.
5. Memberikan kesempatan kepada siswa untuk mengevaluasi kembali pendapat.
6. Membantu guru melihat pola jawaban dan alasan siswa.
7. Mempermudah guru memberikan umpan balik yang lebih terarah.

### 3.3 Indikator Keberhasilan Produk

Indikator keberhasilan MVP:

- Siswa dapat menyelesaikan satu kasus dari awal hingga akhir.
- Setiap keputusan yang diwajibkan disertai alasan.
- Setiap percabangan membuka adegan sesuai konfigurasi kasus.
- Progres pengerjaan tersimpan.
- Siswa dapat membaca distribusi pilihan kelas tanpa melihat identitas siswa lain.
- Siswa dapat menuliskan refleksi akhir.
- Guru dapat membaca jawaban, alasan, refleksi, dan memberikan feedback.
- Guru dapat melihat ringkasan pola penalaran kelas.
- Hak akses siswa, guru, dan admin berjalan sesuai peran.

Keberhasilan pembelajaran belum boleh diklaim hanya berdasarkan terselesaikannya fitur. Peningkatan kemampuan berpikir kritis memerlukan pengujian pendidikan tersendiri.

---

## 4. Target Pengguna

### 4.1 Siswa SMP dan SMA

Kebutuhan:

- Mengerjakan kasus interaktif.
- Memilih tindakan dalam suatu situasi.
- Menjelaskan alasan.
- Melihat konsekuensi pilihan.
- Membandingkan keputusan dengan teman sekelas.
- Mengevaluasi kembali pendapat.

### 4.2 Guru

Kebutuhan:

- Membuat kelas.
- Membagikan kode kelas.
- Memberikan kasus kepada siswa.
- Melihat progres pengerjaan.
- Membaca alasan dan refleksi siswa.
- Melihat pola pilihan kelas.
- Memberikan umpan balik.

### 4.3 Admin Konten

Kebutuhan:

- Membuat kasus.
- Mengelola adegan dan pilihan.
- Mengatur konsekuensi.
- Memeriksa kasus sebelum diterbitkan.
- Mengelola konten pembelajaran.

---

## 5. Konsep Pembelajaran

ThinkTrail menggunakan pendekatan scenario-based learning dengan alur pengambilan keputusan dan refleksi.

Satu kasus terdiri dari beberapa adegan yang saling terhubung melalui pilihan siswa.

### 5.1 Siklus Pembelajaran ThinkTrail

1. **Understand** — Siswa membaca situasi dan informasi awal.
2. **Evaluate** — Siswa memeriksa informasi, mempertimbangkan bukti, dan memahami permasalahan.
3. **Decide** — Siswa memilih tindakan dan wajib memberikan alasan.
4. **Experience** — Siswa melihat konsekuensi dari pilihan yang diambil dan memperoleh informasi lanjutan.
5. **Reflect** — Siswa mengevaluasi kembali keputusan dan mempertimbangkan alternatif.
6. **Feedback** — Guru memberikan umpan balik berdasarkan jawaban dan refleksi siswa.

Prinsip penting: ThinkTrail tidak selalu memberikan satu jawaban benar untuk setiap dilema. Beberapa keputusan dapat sama-sama masuk akal, tergantung informasi dan pertimbangan yang digunakan.

---

## 6. Fitur Utama

### 6.1 Authentication dan Role Management

Prioritas: P0 — Wajib.

Pengguna dapat masuk sesuai perannya.

Fungsi:

- Registrasi dan login.
- Logout.
- Pengelolaan profil.
- Pembatasan akses berdasarkan peran.
- Pengalihan halaman sesuai peran.

Kriteria penerimaan:

- Siswa tidak dapat membuka halaman administrasi guru.
- Guru hanya dapat mengakses kelas miliknya.
- Admin dapat mengelola konten kasus.
- Pengguna yang belum login tidak dapat mengakses halaman privat.

### 6.2 Class Management

Prioritas: P0 — Wajib.

Guru dapat membuat kelas dan membagikan kode bergabung.

Fungsi:

- Membuat kelas.
- Mengubah informasi kelas.
- Menghasilkan kode kelas.
- Melihat anggota kelas.
- Mengeluarkan anggota jika diperlukan.

Siswa dapat bergabung menggunakan kode kelas.

Kriteria penerimaan:

- Kode kelas harus valid.
- Siswa tidak dapat bergabung ke kelas menggunakan kode yang salah.
- Anggota kelas tersimpan dalam database.
- Guru hanya dapat mengelola kelasnya sendiri.

### 6.3 Branching Case Player

Prioritas: P0 — Fitur inti.

Siswa menjalankan kasus interaktif dengan adegan dan pilihan yang telah disusun oleh admin.

Fungsi:

- Menampilkan informasi kasus.
- Menampilkan adegan.
- Menampilkan pilihan tindakan.
- Mengarahkan siswa ke adegan berikutnya.
- Menyimpan progres.
- Menangani kondisi akhir cerita.

Setiap pilihan memiliki:

- Teks tindakan.
- Informasi atau konteks.
- Adegan tujuan.
- Konsekuensi atau informasi lanjutan.

Kriteria penerimaan:

- Pilihan mengarah ke adegan yang benar.
- Tidak terdapat percabangan yang mengarah ke adegan tidak tersedia.
- Siswa tidak dapat melewati adegan wajib tanpa menjawab.
- Progres tersimpan di server.
- Siswa dapat melanjutkan pengerjaan yang belum selesai.

### 6.4 Reasoning Input

Prioritas: P0 — Fitur pembeda.

Setiap keputusan wajib disertai alasan.

Pertanyaan panduan dapat berupa:

- Mengapa kamu memilih tindakan tersebut?
- Informasi apa yang menjadi dasar keputusanmu?
- Apa yang mungkin terjadi jika pilihan tersebut dilakukan?

Kriteria penerimaan:

- Siswa tidak dapat melanjutkan tanpa mengisi alasan.
- Jawaban disimpan bersama pilihan yang diambil.
- Guru dapat membaca jawaban.
- Jawaban tidak dapat dilihat oleh siswa lain.

Fitur ini menjadi pembeda utama ThinkTrail dari kuis pilihan ganda biasa.

### 6.5 Consequence and Information Reveal

Prioritas: P0 — Wajib.

Setelah mengambil keputusan, siswa memperoleh konsekuensi atau informasi baru yang berkaitan dengan pilihan tersebut.

Tujuan:

- Memperlihatkan dampak tindakan.
- Menghubungkan keputusan dengan informasi.
- Mendorong evaluasi terhadap keputusan sebelumnya.

Konsekuensi tidak boleh dibuat sekadar menghukum pilihan tertentu. Konten harus memberikan alasan yang masuk akal dan tidak mengarahkan semua siswa ke satu pilihan yang telah ditentukan sebagai jawaban mutlak.

### 6.6 Class Decision Distribution

Prioritas: P0 — Wajib.

Setelah siswa menyelesaikan kasus, sistem menampilkan distribusi pilihan kelas.

Informasi:

- Jumlah siswa yang memilih setiap tindakan.
- Persentase pilihan.
- Perbandingan pola keputusan.
- Ringkasan pilihan tanpa identitas individu.

Kriteria penerimaan:

- Hasil hanya ditampilkan setelah siswa menyelesaikan kasus.
- Data siswa lain tidak ditampilkan secara individual.
- Distribusi dihitung dari jawaban yang tersimpan.
- Hasil tidak menampilkan data yang belum tersedia.

Fitur ini membantu siswa melihat bahwa satu permasalahan dapat dipandang dari beberapa sudut.

### 6.7 Reflection Module

Prioritas: P0 — Wajib.

Siswa menjawab pertanyaan refleksi setelah menyelesaikan kasus.

Pertanyaan:

1. Apakah pendapatmu berubah setelah melihat konsekuensi dan informasi baru?
2. Apa alasan utama yang membuatmu tetap pada pendapat atau mengubahnya?
3. Hal apa yang akan kamu pertimbangkan jika menghadapi situasi serupa?

Kriteria penerimaan:

- Refleksi tersimpan.
- Guru dapat membaca refleksi.
- Siswa dapat melihat kembali refleksinya sendiri.
- Refleksi tidak dapat dibaca siswa lain.

### 6.8 Teacher Reasoning Dashboard

Prioritas: P0 — Diferensiasi utama.

Dashboard guru tidak hanya menampilkan jawaban siswa, tetapi membantu guru mengamati pola penalaran.

#### A. Class Overview

Menampilkan:

- Jumlah anggota kelas.
- Jumlah siswa yang sudah mengerjakan.
- Jumlah siswa yang belum mengerjakan.
- Persentase penyelesaian kasus.

#### B. Decision Overview

Menampilkan:

- Distribusi pilihan kelas.
- Persentase setiap pilihan.
- Perbandingan keputusan pada persimpangan kasus.

#### C. Reasoning Observation

Guru dapat mengamati jawaban siswa menggunakan empat aspek:

| Aspek | Hal yang diamati |
|---|---|
| Identifikasi bukti | Apakah siswa menggunakan informasi yang relevan? |
| Evaluasi informasi | Apakah siswa mempertimbangkan keandalan informasi? |
| Alternatif keputusan | Apakah siswa mempertimbangkan pilihan lain? |
| Konsekuensi | Apakah siswa memikirkan dampak tindakan? |

Aspek tersebut merupakan panduan observasi, bukan alat ukur psikologis atau skor kecerdasan.

Guru dapat menandai hasil pengamatan:

- Terlihat.
- Perlu dikembangkan.
- Belum terlihat.
- Belum cukup bukti.

Guru harus dapat membaca alasan asli sebelum memberikan penilaian observasi.

#### D. Student Response Detail

Guru dapat membuka:

- Jalur keputusan siswa.
- Pilihan pada setiap persimpangan.
- Alasan di balik pilihan.
- Refleksi akhir.
- Catatan observasi guru.
- Feedback.

#### E. Teacher Feedback

Guru dapat memberikan komentar terhadap jawaban dan refleksi siswa.

Kriteria penerimaan:

- Feedback hanya dapat diberikan oleh guru yang memiliki akses ke kelas.
- Siswa dapat membaca feedback miliknya.
- Feedback tersimpan dan memiliki waktu pengiriman.
- Guru dapat memperbarui feedback.

### 6.9 Case Management

Prioritas: P0 — Wajib untuk pengelolaan konten.

Admin dapat:

- Membuat kasus.
- Mengubah kasus.
- Menambah adegan.
- Menambah pilihan.
- Menentukan adegan tujuan.
- Menyusun konsekuensi.
- Menerbitkan atau mengarsipkan kasus.

Editor berbentuk formulir lebih diutamakan daripada editor drag-and-drop.

Kriteria penerimaan:

- Kasus dapat ditambahkan tanpa mengubah kode aplikasi.
- Setiap adegan memiliki identitas unik.
- Setiap pilihan memiliki tujuan yang valid.
- Sistem memeriksa kesalahan struktur sebelum kasus diterbitkan.

---

## 7. Konten Awal

MVP menyediakan dua kasus utama.

### Kasus 1: Informasi Tanpa Sumber

Situasi:

Di grup kelas beredar informasi bahwa sekolah akan libur pada hari berikutnya. Informasi disertai tangkapan layar yang tidak mencantumkan sumber resmi.

Siswa diminta menentukan tindakan.

Contoh pilihan:

- Meneruskan informasi kepada teman.
- Mencari pengumuman resmi.
- Bertanya kepada pengirim informasi.

Informasi lanjutan dan konsekuensi disesuaikan dengan pilihan.

Aspek penalaran:

- Identifikasi sumber.
- Verifikasi informasi.
- Evaluasi bukti.
- Dampak penyebaran informasi.

### Kasus 2: Dilema Jawaban Tugas

Situasi:

Seorang teman meminta jawaban tugas menjelang tenggat karena belum menyelesaikan pekerjaannya.

Contoh pilihan:

- Memberikan seluruh jawaban.
- Menolak tanpa memberikan bantuan.
- Membantu menjelaskan cara mengerjakan.

Aspek penalaran:

- Pertimbangan etika.
- Tanggung jawab.
- Alternatif solusi.
- Konsekuensi keputusan.

Setiap kasus memiliki sekitar 3–4 persimpangan utama. Cabang boleh bertemu kembali untuk menghindari pertumbuhan jumlah adegan yang berlebihan.

---

## 8. User Flow

### 8.1 Guru

Login → Dashboard → Membuat Kelas → Membagikan Kode → Memilih Kasus → Menugaskan Kasus → Memantau Progres → Membaca Jawaban → Memberikan Feedback.

### 8.2 Siswa

Login → Bergabung dengan Kelas → Melihat Kasus → Membaca Situasi → Memilih Tindakan → Menulis Alasan → Melihat Konsekuensi → Menyelesaikan Kasus → Melihat Distribusi Kelas → Mengisi Refleksi → Menerima Feedback.

### 8.3 Admin

Login → Admin Dashboard → Membuat Kasus → Menambahkan Adegan → Menambahkan Pilihan → Menghubungkan Percabangan → Memvalidasi Struktur → Menerbitkan Kasus.

---

## 9. Information Architecture

```text
ThinkTrail
│
├── Public
│   ├── Landing Page
│   ├── About
│   └── Sample Case
│
├── Authentication
│   ├── Login
│   └── Register
│
├── Student
│   ├── Dashboard
│   ├── My Classes
│   ├── Join Class
│   ├── Case List
│   ├── Case Player
│   ├── Result
│   ├── Reflection
│   └── Feedback
│
├── Teacher
│   ├── Dashboard
│   ├── Class Management
│   ├── Assignments
│   ├── Case Overview
│   ├── Class Analytics
│   ├── Student Responses
│   └── Feedback
│
└── Admin
    ├── Dashboard
    ├── Case Management
    ├── Scene Editor
    ├── Choice Editor
    └── Case Validation
```

---

## 10. Rancangan Database

Database menggunakan PostgreSQL melalui Supabase.

### 10.1 profiles

Menyimpan informasi pengguna.

Kolom: `id`, `display_name`, `role`, `created_at`.

### 10.2 classes

Menyimpan kelas yang dibuat guru.

Kolom: `id`, `teacher_id`, `name`, `join_code`, `created_at`.

### 10.3 class_members

Menyimpan keanggotaan kelas.

Kolom: `id`, `class_id`, `student_id`, `joined_at`.

### 10.4 cases

Menyimpan informasi kasus.

Kolom: `id`, `title`, `description`, `category`, `cover_image`, `status`, `created_by`, `created_at`, `updated_at`.

### 10.5 scenes

Menyimpan adegan dalam kasus.

Kolom: `id`, `case_id`, `title`, `content`, `scene_type`, `position`.

### 10.6 choices

Menyimpan pilihan tindakan.

Kolom: `id`, `scene_id`, `label`, `description`, `next_scene_id`, `consequence_text`, `display_order`.

### 10.7 assignments

Menyimpan penugasan kasus.

Kolom: `id`, `class_id`, `case_id`, `assigned_by`, `start_at`, `due_at`, `status`.

### 10.8 attempts

Menyimpan pengerjaan siswa.

Kolom: `id`, `assignment_id`, `student_id`, `status`, `started_at`, `completed_at`, `final_reflection`, `opinion_changed`.

### 10.9 answers

Menyimpan pilihan dan alasan siswa.

Kolom: `id`, `attempt_id`, `scene_id`, `choice_id`, `reasoning_text`, `created_at`.

### 10.10 feedback

Menyimpan feedback guru.

Kolom: `id`, `attempt_id`, `teacher_id`, `content`, `created_at`, `updated_at`.

### 10.11 reasoning_observations

Menyimpan hasil observasi guru.

Kolom: `id`, `attempt_id`, `teacher_id`, `criterion`, `observation_status`, `note`, `created_at`, `updated_at`.

Kriteria yang didukung:

- `evidence_identification`
- `information_evaluation`
- `alternative_consideration`
- `consequence_awareness`

### 10.12 data_relationship

```text
profiles
   │
   ├── classes (teacher_id)
   │      │
   │      ├── class_members
   │      └── assignments
   │                │
   │                └── attempts
   │                       │
   │                       ├── answers
   │                       ├── feedback
   │                       └── reasoning_observations
   │
   └── student_id

cases
   │
   ├── scenes
   │      │
   │      └── choices
   │
   └── assignments
```

Foreign key dan aturan penghapusan harus ditentukan secara konsisten agar data pengerjaan tidak hilang tanpa sengaja.

---

## 11. Arsitektur Teknologi

### Frontend

- React
- TypeScript
- Tailwind CSS
- React Router
- Recharts untuk grafik analisis
- React Hook Form dan Zod untuk pengelolaan serta validasi formulir

Alasan:

- Mendukung antarmuka interaktif.
- Memudahkan pemisahan komponen.
- TypeScript membantu mengurangi kesalahan struktur data.
- Responsif untuk desktop dan perangkat seluler.

### Backend

- Supabase
- Supabase Auth
- Supabase PostgreSQL
- Supabase Row Level Security
- Database Functions untuk agregasi data tertentu.

Alasan:

- Menyediakan autentikasi dan database relasional.
- Mendukung relasi kelas, siswa, kasus, dan pengerjaan.
- RLS dapat membatasi akses berdasarkan pengguna.
- Mengurangi kebutuhan membangun server terpisah untuk MVP.

### Deployment

- Vercel untuk frontend.
- Supabase untuk backend dan database.
- GitHub untuk version control dan kolaborasi.

### Arsitektur umum

```text
Browser
   │
   ▼
React + TypeScript
   │
   ▼
Supabase Client
   │
   ├── Authentication
   │
   ├── PostgreSQL
   │
   ├── Row Level Security
   │
   └── Database Functions
```

---

## 12. Keamanan dan Privasi

Karena target pengguna mencakup siswa SMP dan SMA, perlindungan data menjadi persyaratan utama.

1. Siswa hanya dapat membaca data pengerjaannya sendiri.
2. Siswa tidak dapat membaca alasan atau refleksi siswa lain.
3. Guru hanya dapat mengakses kelas yang dimilikinya.
4. Guru hanya dapat memberikan feedback kepada siswa dalam kelas yang berhak diakses.
5. Distribusi pilihan kelas menggunakan data agregat.
6. Admin memiliki hak pengelolaan konten sesuai kewenangannya.
7. Supabase service role key tidak boleh diletakkan di frontend.
8. Semua operasi sensitif harus dilindungi dengan RLS atau backend yang tepercaya.
9. Minimalkan pengumpulan informasi pribadi.
10. Gunakan nama tampilan atau nama panggilan pada data yang tidak membutuhkan identitas lengkap.

Sebelum digunakan oleh sekolah secara nyata, penggunaan data siswa harus memperhatikan persetujuan dan kebijakan institusi terkait.

---

## 13. Non-Functional Requirements

### Performance

- Halaman utama dapat dimuat dengan cepat.
- Navigasi antaradegan tidak menimbulkan jeda berlebihan.
- Query dashboard menggunakan agregasi yang efisien.
- Data tidak diambil secara berlebihan.

### Usability

- Alur siswa mudah dipahami.
- Instruksi ditulis menggunakan bahasa sederhana.
- Input alasan memiliki panduan.
- Guru dapat menemukan jawaban siswa dengan mudah.

### Responsive

- Berfungsi pada desktop, tablet, dan ponsel.
- Tombol mudah disentuh.
- Konten kasus nyaman dibaca pada layar kecil.
- Dashboard guru tetap dapat digunakan di ponsel.

### Accessibility

- Kontras teks memadai.
- Tidak mengandalkan warna saja.
- Mendukung navigasi keyboard.
- Label input jelas.
- Grafik dilengkapi keterangan tekstual.

### Reliability

- Progres siswa tersimpan.
- Jawaban tidak terduplikasi.
- Sistem menangani kondisi jaringan terputus.
- Halaman tidak menampilkan data kosong tanpa penjelasan.

---

## 14. Validasi Masalah dan Pengguna

### 14.1 Ketentuan

Validasi dilakukan kepada minimal tiga calon pengguna:

- Satu guru.
- Dua siswa SMP atau SMA.

Ketentuan ini mengikuti persyaratan proposal ITC 9.0.

### 14.2 Status Validasi Saat Ini

Belum dilakukan.

Pernyataan masalah pada PRD masih berupa hipotesis dan tidak boleh diklaim sebagai temuan wawancara.

### 14.3 Panduan Wawancara Guru

1. Bagaimana biasanya Bapak/Ibu melatih siswa menyampaikan alasan atas jawaban mereka?
2. Apakah siswa selalu aktif dalam diskusi kelas? Jika tidak, situasi seperti apa yang membuat mereka pasif?
3. Bagaimana Bapak/Ibu mengetahui alasan di balik jawaban setiap siswa?
4. Apa kesulitan ketika mengevaluasi proses berpikir siswa?
5. Apakah penggunaan kasus sehari-hari dapat membantu pembelajaran?
6. Informasi apa yang ingin Bapak/Ibu lihat dari dashboard pembelajaran?
7. Apakah Bapak/Ibu bersedia mencoba platform seperti ThinkTrail?

### 14.4 Panduan Wawancara Siswa

1. Apakah kamu pernah diminta menjelaskan alasan di balik jawabanmu?
2. Dalam situasi apa kamu merasa kesulitan menyampaikan pendapat?
3. Apakah kamu lebih tertarik belajar melalui kasus sehari-hari atau soal langsung? Mengapa?
4. Apakah kamu pernah mengubah pendapat setelah memperoleh informasi baru?
5. Apakah kamu merasa nyaman menuliskan alasan sebelum memilih jawaban?
6. Bagian apa yang membuatmu bingung saat mencoba mockup ThinkTrail?

### 14.5 Uji Coba Mockup

Minta setiap calon pengguna mencoba satu kasus.

Catat: bagian yang dipahami, bagian yang membingungkan, waktu menyelesaikan, kesulitan mengisi alasan, pendapat terhadap konsekuensi pilihan, dan saran perubahan.

### 14.6 Format Hasil Wawancara

| Informasi | Hasil |
|---|---|
| Kode narasumber | [G1/S1/S2] |
| Peran | [Guru/Siswa] |
| Tanggal | [Tanggal wawancara] |
| Metode | [Wawancara/Uji mockup] |
| Masalah yang ditemukan | [Temuan nyata] |
| Kebutuhan pengguna | [Kebutuhan nyata] |
| Respons terhadap solusi | [Respons nyata] |
| Perubahan produk | [Keputusan tim] |

### 14.7 Hipotesis Awal untuk Diuji

Berikut contoh simulasi, bukan hasil wawancara:

- Hipotesis guru: Guru mungkin membutuhkan cara yang lebih praktis untuk membaca alasan siswa secara individual daripada hanya memeriksa jawaban akhir.
- Hipotesis siswa: Siswa mungkin lebih tertarik menjelaskan alasan jika kasus yang diberikan dekat dengan kehidupan mereka.
- Hipotesis penggunaan: Siswa mungkin membutuhkan pertanyaan panduan agar tidak bingung ketika diminta menjelaskan alasan.

Hipotesis tersebut hanya digunakan untuk menyiapkan proses validasi. Hasil akhirnya harus diganti dengan temuan lapangan yang benar-benar diperoleh.

---

## 15. Keunikan dan Keunggulan Produk

ThinkTrail tidak memosisikan dirinya sebagai aplikasi kuis biasa.

Keunggulan yang ingin dibangun:

1. **Decision-based learning:** siswa menentukan tindakan dalam situasi yang memiliki beberapa pertimbangan.
2. **Mandatory reasoning:** setiap keputusan disertai alasan.
3. **Branching consequences:** pilihan memengaruhi informasi dan kelanjutan kasus.
4. **Class perspective:** siswa dapat melihat distribusi keputusan teman sekelas secara anonim.
5. **Reflection loop:** siswa mengevaluasi apakah pendapatnya berubah.
6. **Teacher reasoning dashboard:** guru dapat mengamati pola penalaran, bukan hanya hasil akhir.
7. **Human feedback:** guru tetap menjadi pihak yang memberikan penilaian dan arahan.

Diferensiasi utama: ThinkTrail membantu guru memahami bukan hanya apa yang dipilih siswa, tetapi juga mengapa siswa memilihnya dan bagaimana siswa mengevaluasi keputusan tersebut.

---

## 16. Batasan Produk

Fitur yang termasuk MVP:

- Login dan role management.
- Kelas dan kode bergabung.
- Dua kasus interaktif (ditambah kasus "Sungai Hitam di Desa Kami" dari dokumen prompt lomba).
- Percabangan dinamis.
- Input alasan.
- Konsekuensi pilihan.
- Distribusi pilihan kelas.
- Refleksi akhir.
- Dashboard guru.
- Observasi penalaran manual.
- Feedback guru.
- Admin case management.
- Deployment publik.

Fitur di luar MVP:

- AI penilai alasan otomatis.
- Ranking siswa.
- Forum diskusi.
- Live classroom.
- Video conference.
- Editor drag-and-drop.
- Sistem ujian.
- Integrasi LMS.
- Analisis psikologis.
- Pengukuran kecerdasan.
- Prediksi kemampuan siswa.

---

## 17. Rencana Pengembangan

| Tahap | Target | Isi |
|---|---|---|
| 1 — Validasi dan Perancangan | 27–28 Desember 2026 | Wawancara, pengujian konsep, naskah kasus, mockup, finalisasi database |
| 2 — Fondasi Aplikasi | 29 Desember 2026 | Setup project, Supabase, auth, role, class management, RLS dasar |
| 3 — Core Learning Engine | 30–31 Desember 2026 | Case player, scene & choice, percabangan, input alasan, progres, validasi struktur |
| 4 — Reflection dan Teacher Dashboard | 1–2 Januari 2027 | Konsekuensi, distribusi, refleksi, dashboard guru, detail siswa, feedback, observasi |
| 5 — Admin dan Integrasi | 3 Januari 2027 | Case management, data contoh, integrasi, uji akses, deployment, uji seluler |
| 6 — Finalisasi Kompetisi | 4–5 Januari 2027 | Uji menyeluruh, perbaikan bug, proposal, README, video demo, akun juri |
| 7 — Cadangan | 6 Januari 2027 | Perbaikan akhir, pemeriksaan tautan & repository, pengumpulan karya |

Catatan: jadwal ini agresif. Prioritas diberikan kepada satu alur utama yang berjalan tuntas; fitur tambahan tidak boleh menghambat alur inti. Tim menggunakan 6 Januari sebagai tenggat internal yang aman.

---

## 18. Alur Demo Utama

Durasi video: 3–5 menit.

1. Guru login.
2. Guru membuka kelas.
3. Guru menugaskan kasus.
4. Siswa login dan bergabung dengan kelas.
5. Siswa membaca kasus informasi tanpa sumber.
6. Siswa memilih tindakan.
7. Siswa menulis alasan.
8. Sistem menampilkan konsekuensi.
9. Siswa menyelesaikan kasus.
10. Siswa melihat distribusi pilihan kelas.
11. Siswa mengisi refleksi.
12. Guru membuka dashboard.
13. Guru membaca jawaban dan alasan.
14. Guru menandai aspek observasi.
15. Guru memberikan feedback.
16. Siswa melihat feedback.

---

## 19. Testing dan Acceptance Criteria

- **Authentication:** login, logout, role, halaman privat terlindungi.
- **Class Management:** guru membuat kelas, kode dapat digunakan, siswa bergabung, non-anggota tidak dapat mengakses kelas.
- **Case Player:** kasus tampil, percabangan sesuai konfigurasi, alasan wajib, progres tersimpan, adegan akhir terdeteksi.
- **Learning Experience:** konsekuensi sesuai pilihan, distribusi dihitung benar, identitas siswa lain tidak terlihat, refleksi tersimpan.
- **Teacher Dashboard:** progres kelas, distribusi, alasan siswa, observasi tersimpan, feedback terkirim.
- **Admin:** kasus dibuat, adegan ditambah, pilihan dihubungkan, validasi berjalan, kasus diterbitkan.
- **Security:** RLS diuji untuk akun siswa dan guru, siswa tidak membaca data siswa lain, guru tidak mengakses kelas guru lain, secret key tidak terekspos.
- **Deployment:** website publik, tidak ada halaman kosong, tidak ada tautan rusak, responsif, akun juri tersedia.

---

## 20. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Dianggap kuis biasa | Tonjolkan alasan, konsekuensi, refleksi, dan dashboard guru |
| Siswa bingung menulis alasan | Sediakan pertanyaan panduan |
| Cerita terlalu mengarahkan | Uji konten dan sediakan beberapa keputusan yang masuk akal |
| Percabangan kompleks | Batasi persimpangan dan validasi struktur |
| Data siswa bocor | RLS dan pengujian akses |
| Dashboard tidak berguna | Fokus pada informasi yang membantu guru mengambil tindakan |
| Scope terlalu besar | Prioritaskan P0 |
| Tidak ada pengguna setelah lomba | Rencanakan pengelola konten dan uji penggunaan dengan guru |

---

## 21. Keberlanjutan Produk

Setelah kompetisi, ThinkTrail dapat dikembangkan melalui penambahan kasus, kerja sama dengan guru/komunitas, kategori berdasarkan jenjang, panduan membuat kasus, pengumpulan masukan, dan pengelolaan aplikasi secara berkelanjutan. Rencana jangka panjang tidak bergantung pada AI atau fitur kompleks.

---

## 22. Deklarasi Penggunaan AI

AI dapat digunakan sebagai alat bantu dalam brainstorming, penyusunan draft konten, dokumentasi, debugging, dan pengembangan kode. Seluruh hasil penggunaan AI harus diperiksa, dimodifikasi, dan dipahami oleh anggota tim. AI tidak digunakan sebagai pengganti validasi pengguna atau sumber hasil wawancara fiktif.

---

## 23. Definisi Produk Selesai

1. Guru dapat membuat kelas dan menugaskan kasus.
2. Siswa dapat menyelesaikan kasus bercabang.
3. Siswa wajib memberikan alasan.
4. Konsekuensi pilihan tampil sesuai jalur.
5. Siswa dapat melihat distribusi keputusan kelas.
6. Siswa dapat mengisi refleksi.
7. Guru dapat mengamati jawaban dan alasan siswa.
8. Guru dapat memberikan feedback.
9. Admin dapat mengelola kasus.
10. Database dan hak akses telah diuji.
11. Website tersedia secara publik.
12. Repository dapat diakses juri dan memiliki commit history yang wajar.
13. Video demo menunjukkan satu alur utama secara tuntas.

---

## 24. Identitas dan Positioning Akhir

Nama: **ThinkTrail**
Tagline: **Think Deeper. Decide Better.**
Kategori: Educational Technology
Subtema: Pendidikan Digital
Produk: Interactive Scenario-Based Critical Thinking Learning Platform

> «ThinkTrail bukan sekadar platform yang menanyakan apa jawaban siswa. ThinkTrail membantu guru melihat bagaimana siswa mengambil keputusan, alasan yang mendasarinya, dan bagaimana pemikiran mereka berkembang setelah memperoleh informasi baru.»
