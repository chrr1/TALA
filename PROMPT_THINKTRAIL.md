# Prompt Vibecoding: ThinkTrail

## Peranmu
Kamu partner coding saya. Bangun **ThinkTrail**, web latihan berpikir kritis berbentuk cerita bercabang seperti game naratif, untuk siswa SMP/SMA. Ini karya lomba, jadi kodenya harus rapi dan bisa saya jelaskan ke juri.

## Aturan kerja
1. Kerjakan **satu fase per giliran**, lalu berhenti dan tunggu persetujuan saya.
2. Di awal fase, tulis rencana singkat. Di akhir fase, jelaskan file yang dibuat, alur kodenya, dan cara mengetesnya.
3. Jalankan build, lint, dan test sebelum menyatakan fase selesai.
4. Buat commit kecil dan jelas sesuai pekerjaan yang benar-benar dilakukan.
5. Jangan menambah fitur di luar dokumen ini tanpa bertanya.
6. Tidak boleh ada tombol mati, halaman kosong, atau tautan rusak.
7. Semua teks antarmuka berbahasa Indonesia.

## Teknologi
React, Vite, TypeScript (strict), Tailwind CSS, React Router, Vitest. Data dummy dulu, Supabase di fase akhir.

## UI
Saya akan memberi gambar referensi. **Sebelum Fase 2, minta gambar itu.** Ikuti warna, tipografi, jarak, dan gaya komponennya sebagai design token. Jangan menyalin logo, ilustrasi, atau teks dari referensi. Wajib mobile-first, responsif, bisa dipakai dengan keyboard, dan tidak bergantung pada warna saja.

## Peran pengguna
- **Siswa:** gabung kelas dengan kode, memainkan kasus, menulis alasan, melihat ending, menulis refleksi, melihat sebaran kelas.
- **Guru:** membuat kelas, menugaskan kasus, melihat jalur dan alasan siswa, memberi komentar.
- **Admin:** mengubah teks cerita dan menerbitkan kasus (dikerjakan terakhir, opsional).

## Aturan permainan
- Tiap persimpangan: pilih satu opsi dan tulis alasan (minimal 20 karakter).
- Pilihan yang sudah dikirim tidak bisa diubah dalam permainan yang sama.
- Pilihan awal menyimpan penanda `dipercaya` yang memengaruhi ending.
- Siswa boleh bermain ulang. Sebaran kelas hanya menghitung permainan pertama.
- Sebaran kelas tanpa nama, dan baru terlihat setelah siswa selesai.
- Halaman akhir menampilkan ending, peta jalur, refleksi, dan jumlah ending yang sudah ditemukan.
- Ending yang belum ditemukan tetap tersembunyi.
- Tidak ada skor atau penilaian otomatis atas alasan siswa.

## Isi cerita: "Sungai Hitam di Desa Kami"
Simpan sebagai data terpisah dari komponen. Kembangkan narasi tiap adegan 60-100 kata dengan bahasa remaja yang netral. Tokoh dan tempat fiktif.

**S1. Video viral.** Pabrik tahu Pak Darto mempekerjakan 20 warga, termasuk ibumu. Sungai menghitam dan video yang menyalahkan pabrik viral.
- Sebarkan video → S2A, `dipercaya=false`
- Diam demi pekerjaan ibu → S2B, `dipercaya=false`
- Kumpulkan bukti dulu → S2C, `dipercaya=true`

**S2A. Pabrik disegel, ibu dirumahkan, sungai tetap hitam.**
- Tetap desak pabrik ditutup → E1
- Minta maaf dan cari bukti → S3

**S2B. Warga gatal-gatal, anak tetangga sakit.**
- Tetap diam → E2
- Akhirnya bersuara → S3

**S2C. Kamu dituduh membela pabrik.**
- Temui Pak Darto → S3
- Jelaskan ke warga → S3

**S3. Uji air: ada lebih dari satu sumber limbah.**
- Tutup pabrik → E1
- Tunggu semua sumber diperiksa tanpa tindakan sementara → E3
- Beri tenggat pengolahan limbah dan periksa sumber lain → S4

**S4. Siapa menanggung biaya?**
- Pemilik pabrik sendiri → E4
- Bantuan desa dan cicilan pabrik → E5 jika `dipercaya=true`, E6 jika `false`

**Ending**
- E1 Pabrik Tutup: 20 orang kehilangan kerja, sumber lain masih mencemari.
- E2 Sungai Mati: pencemaran meluas, konflik pecah.
- E3 Janji Tanpa Akhir: pemeriksaan berlarut, warga tetap sakit.
- E4 Sungai Jernih, Dapur Sepi: air membaik, sebagian pekerja diberhentikan.
- E5 Pulih Bersama: pulih bertahap, warga ikut mengawasi.
- E6 Damai yang Rapuh: ada kesepakatan, warga masih saling curiga.

Tiap ending diakhiri satu pertanyaan renungan, tanpa menyebut ending "benar" atau "salah".

## Model data
`Profile, Class, ClassMember, Case, Scene, Choice (nextSceneId, setFlags, conditions), Ending, Assignment, Attempt (flags, status, endingId, reflection), Answer (sceneId, choiceId, reason), Feedback`

## Arsitektur
- `src/engine/`: mesin cerita berupa fungsi murni (pilihan + penanda → adegan berikutnya), tanpa React.
- `src/data/repository.ts`: interface async untuk semua akses data.
- `src/data/dummy/`: implementasi dengan data contoh dan localStorage.
- `src/data/supabase/`: dibuat di Fase 6 dengan interface yang sama.
- Komponen tidak boleh mengakses localStorage atau Supabase secara langsung.

## Halaman
Beranda (dengan demo S1), masuk, gabung kelas, daftar kasus, pemutar cerita, hasil dan refleksi, dashboard guru, detail pengerjaan siswa, 404.

## Fase
- **Fase 0:** baca seluruh dokumen, ajukan pertanyaan yang benar-benar perlu, usulkan struktur folder. Belum menulis kode.
- **Fase 1:** setup proyek, model data, data cerita, mesin cerita, dan test: keenam ending bisa dicapai, tiap pilihan punya tujuan, tidak ada adegan buntu.
- **Fase 2:** design token dari referensi, layout, dan pemutar cerita yang tetap menyimpan progres setelah refresh.
- **Fase 3:** halaman ending, peta jalur, refleksi, sebaran kelas, main ulang.
- **Fase 4:** login dummy (tombol "Masuk sebagai Siswa/Guru"), kelas, penugasan.
- **Fase 5:** dashboard guru dan komentar, dengan minimal 8 siswa contoh. Beri label "data contoh".
- **Fase 6:** Supabase. Buat migration SQL, Auth, Row Level Security di semua tabel, seed, lalu implementasi repository. Perpindahan adegan dan penanda divalidasi lewat fungsi database, bukan dipercaya dari browser. Sebaran kelas lewat fungsi database agar jawaban siswa lain tidak terbuka. Kunci rahasia tidak boleh ada di frontend atau repo; sediakan `.env.example`.
- **Fase 7:** uji HP dan keyboard, keadaan loading/kosong/error, deploy ke Vercel, README (deskripsi, teknologi, cara menjalankan), akun juri berisi data contoh.
- **Opsional:** editor teks cerita untuk admin.

## Definisi selesai
Siswa bisa menamatkan cerita di HP, guru melihat jalur serta alasannya, data tersimpan di Supabase, semua test lulus, dan web bisa diakses publik.

Mulai dari **Fase 0**.
