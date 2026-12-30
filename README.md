# TALA — Berlatih Berpikir Kritis Lewat Cerita Bercabang

**TALA** adalah aplikasi web pembelajaran interaktif (*gamified storytelling*) berbasis cerita bercabang untuk melatih kemampuan berpikir kritis, pengambilan keputusan, dan empati siswa **SD dan SMP** (usia 10–15 tahun).

Karya ini dikembangkan untuk **IT Competition (ITC) 9.0 (ITC 2027)** — Kategori **Mahasiswa (Full-Stack Web Development)**, Subtema **Sektor Pendidikan Digital**.

---

## Deskripsi Proyek

Latihan pembelajaran konvensional sering berfokus pada satu jawaban benar-salah sehingga proses penalaran siswa kurang terlihat oleh guru. TALA menghadirkan simulasi dilema berisiko rendah dalam format **Visual Novel Pixel-Art** agar siswa dapat:

1. **Membaca situasi & percakapan** dalam cerita fiktif sehari-hari maupun adaptasi fabel Nusantara.
2. **Memilih respons** di setiap persimpangan cerita tanpa tekanan skor atau label benar/salah.
3. **Melihat konsekuensi** langsung dari keputusan yang diambil serta menjelajahi berbagai kemungkinan *ending*.
4. **Menulis refleksi akhir** mengenai sikap dan pertimbangan mereka setelah menyelesaikan cerita.

Di sisi lain, **Guru** dapat membuat kelas berkode unik, memilih cerita yang ditugaskan, memantau sebaran pilihan dan *ending* siswa (dihitung dari percobaan pertama yang selesai), membaca refleksi siswa sebagai bahan diskusi kelas, serta mengekspor hasil ke CSV. Siswa di kelas dapat langsung bergabung cukup menggunakan **Kode Kelas** dan **Nama Panggilan** tanpa perlu membuat akun.

### Daftar Cerita Bawaan (6 Kasus)

1. **Kancil & Kebun Timun Pak Tani** (*Fabel & Empati*)
2. **Lomba Hutan: Kura-kura & Kelinci** (*Fabel & Cek Fakta*)
3. **Sungai Hitam di Desa Kami** (*Lingkungan*)
4. **Informasi Tanpa Sumber** (*Literasi Digital*)
5. **Dilema Jawaban Tugas** (*Etika & Tanggung Jawab*)
6. **Grup Tanpa Rani** (*Anti-Perundungan*)

---

## Teknologi yang Digunakan

### Frontend
- **React 19** + **TypeScript** (strict mode)
- **Vite** (build tool & dev server)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router** (navigasi & *lazy loading* rute)
- **Recharts** (grafik distribusi *ending* pada Dashboard Guru)
- **React Hook Form** & **Zod** (pengelolaan dan validasi data)
- **Web Audio API** (efek suara dan musik latar prosedural)

### Backend & Database
- **Supabase** (`@supabase/supabase-js`)
  - **PostgreSQL** untuk penyimpanan profil, kelas, anggota kelas, penugasan, pengerjaan, jawaban, refleksi, dan umpan balik
  - **Supabase Auth** untuk autentikasi guru
  - **Row Level Security (RLS)** & fungsi database untuk menjaga privasi data siswa

### Pengujian & Kualitas Kode
- **Vitest** (pengujian unit mesin cerita, validasi graf cerita tanpa adegan buntu, dan repository)
- **ESLint** (pengecekan kualitas dan konsistensi kode)

---

## Cara Menjalankan Proyek Secara Lokal

### Prasyarat
- **Node.js** versi 18 atau lebih baru
- **npm** (terpasang bersama Node.js)

### Langkah Instalasi

1. **Clone repository**
   ```bash
   git clone https://github.com/indragiriB/TALA.git
   cd TALA
   ```

2. **Pasang dependensi**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment (Opsional — untuk mode Supabase)**
   Salin berkas `.env.example` menjadi `.env.local`, lalu isi kredensial proyek Supabase Anda:
   ```env
   VITE_SUPABASE_URL=https://PROYEK_KAMU.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
   Untuk menyiapkan skema tabel dan kebijakan RLS pada proyek Supabase baru, jalankan migrasi SQL di:
   ```text
   supabase/migrations/20261229000000_init_tala.sql
   ```
   > **Catatan:** Jika `.env.local` belum diisi, aplikasi otomatis berjalan menggunakan **repository lokal (`localStorage`)** lengkap dengan data contoh agar fitur tetap dapat dicoba langsung.

4. **Jalankan server pengembangan**
   ```bash
   npm run dev
   ```
   Buka alamat lokal yang muncul di terminal (umumnya `http://localhost:5173`).

---

## Perintah Lainnya

| Perintah | Fungsi |
|---|---|
| `npm run build` | Memeriksa tipe TypeScript (`tsc -b`) dan membangun bundle produksi ke `dist/` |
| `npm run preview` | Menjalankan pratinjau hasil build produksi secara lokal |
| `npm run lint` | Menjalankan ESLint pada seluruh proyek |
| `npm test` | Menjalankan seluruh pengujian otomatis dengan Vitest |

---

## Struktur Direktori Utama

```text
├── public/                 # Aset publik statis
├── src/
│   ├── components/         # Komponen UI (beranda, tata letak, pemutar cerita, maskot)
│   ├── content/            # Data 6 cerita bercabang dan pengujian integritas graf cerita
│   ├── data/
│   │   ├── dummy/          # Implementasi repository lokal (localStorage + data contoh)
│   │   ├── supabase/       # Implementasi repository Supabase
│   │   └── repository.ts   # Kontrak interface akses data
│   ├── engine/             # Mesin cerita murni (percabangan & validasi graf)
│   ├── lib/                # Utilitas audio, timeline dialog, skema kasus, dan klien Supabase
│   ├── pages/              # Halaman aplikasi (Beranda, Pemutar Cerita, Gabung Kelas, Portal Guru)
│   └── types/              # Definisi tipe data TypeScript
├── supabase/migrations/    # Skema database PostgreSQL & Row Level Security (RLS)
└── .env.example            # Contoh variabel lingkungan Supabase
```

---

## Akses Demo & Pengujian Alur (Mode Lokal)

- **Masuk Guru (`/masuk`):** Tersedia tombol **Masuk sebagai Guru Demo** (atau gunakan `guru@thinktrail.id` / `thinktrail2027` pada mode lokal) yang sudah memiliki kelas contoh berisi data siswa dan refleksi.
- **Gabung Kelas Siswa (`/gabung`):** Siswa dapat bergabung ke kelas contoh menggunakan kode **`TT-8A42`** dan nama panggilan apa saja tanpa membuat akun.

---

## Tim Pengembang

**Tim Mamah Aku ke Semarang** — Universitas Pignatelli Triputra, Surakarta
- **Indragiri Bhakti** (`253036019`) — Ketua Tim
- **Adik Christian Purwaningtresno** (`253036021`) — Anggota Tim
