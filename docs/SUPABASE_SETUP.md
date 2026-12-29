# Panduan Setup Backend Supabase untuk TALA

TALA otomatis beralih dari mode lokal (`localStorage`) ke **Supabase** begitu `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` diisi.

---

## 1. Buat Proyek & Ambil Key Supabase
1. Masuk ke [supabase.com](https://supabase.com) lalu klik **New Project**.
2. Buka menu **Project Settings** (ikon gerigi) -> **API** (atau **Data API** / **API Keys**).
3. Salin dua nilai ini:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public key** (`eyJhbGci...`)

---

## 2. Jalankan Migrasi Database (SQL Editor)
1. Di Supabase Dashboard, buka **SQL Editor** -> **New Query**.
2. Buka file [20261229000000_init_tala.sql](../supabase/migrations/20261229000000_init_tala.sql), salin **seluruh isinya**, lalu tempel ke SQL Editor.
3. Klik **Run** (pastikan muncul status `Success`).

Migrasi ini otomatis membuat:
- Tabel `teacher_profiles`, `classes`, `assignments`, `students`, `attempts`, dan `answers`.
- Aturan keamanan **Row Level Security (RLS)** agar tiap guru hanya bisa melihat kelasnya sendiri.
- Fungsi **RPC** aman untuk siswa yang bergabung dengan **Kode Kelas** tanpa perlu login.

---

## 3. Pengaturan Autentikasi Guru
1. Buka **Authentication** -> **Providers** -> **Email**.
2. Untuk uji coba cepat di kelas/lomba, matikan opsi **Confirm email** sementara supaya guru yang baru daftar bisa langsung masuk tanpa cek inbox.
3. *(Opsional)* Jika ingin tombol **"Masuk Guru Demo"** di `/masuk` berfungsi di Supabase:
   - Buka **Authentication** -> **Users** -> **Add user** -> **Create new user**
   - Email: `guru@thinktrail.id`
   - Password: `thinktrail2027`

---

## 4. Masukkan Key ke Proyek Lokal
1. Salin file `.env.example` menjadi `.env.local` di root proyek:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...
   ```
2. Restart dev server (`npm run dev`).

---

## 5. Jika Deploy Online (GitHub Pages / Vercel / Netlify)
- **Vercel / Netlify**: masukkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di **Environment Variables**, lalu redeploy.
- **GitHub Pages (GitHub Actions)**: masukkan keduanya di **Settings -> Secrets and variables -> Actions -> Repository variables/secrets**, lalu teruskan ke langkah `npm run build` di workflow deploy.
