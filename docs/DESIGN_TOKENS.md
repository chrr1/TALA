# Design Token ThinkTrail

Dokumen ini mencatat token desain yang dipakai ThinkTrail pada Fase 2. Token
diekstrak dari gaya visual dua gambar referensi di root proyek
(`original-4634bb8a…webp` dan `original-c72b04f0…webp`): latar gradasi pastel
pink–peach–lavender, kartu putih membulat besar dengan bayangan lembut, judul
geometris tebal, chip kecil, dan tombol pil bergradasi ungu–oranye–pink.

Yang **tidak** disalin dari referensi: logo, maskot/ikon ilustrasi, teks, tata
letak layar kuis, dan warna status hijau/merah sebagai penanda benar–salah.
ThinkTrail memakai aksen pastel yang sama untuk konteks latihan berpikir kritis,
bukan kuis berpoin.

Semua nilai didefinisikan di `src/index.css` (blok `@theme`, `:root`, dan
`@utility` Tailwind CSS v4), sehingga langsung tersedia sebagai utilitas
Tailwind (mis. `bg-surface`, `text-ink`, `rounded-card`, `shadow-card`).

## 1. Warna

| Token CSS           | Nilai     | Utilitas contoh                                     | Pemakaian                                              |
| ------------------- | --------- | --------------------------------------------------- | ------------------------------------------------------ |
| `--color-ink`       | `#201a2f` | `text-ink`, `bg-ink`                                | Teks utama, judul, teks di atas tombol gradasi         |
| `--color-ink-soft`  | `#554e6a` | `text-ink-soft`                                     | Narasi, paragraf penjelas                              |
| `--color-ink-muted` | `#675f7c` | `text-ink-muted`                                    | Teks bantu, catatan kecil, placeholder                 |
| `--color-canvas`    | `#fdf6f3` | `bg-canvas`                                         | Warna dasar halaman dan latar chip                     |
| `--color-surface`   | `#ffffff` | `bg-surface`                                        | Kartu, tombol sekunder, opsi pilihan                   |
| `--color-line`      | `#efe6f0` | `border-line`, `bg-line`                            | Garis tepi kartu, tombol sekunder, pemisah             |
| `--color-blush`     | `#f9d5e2` | `bg-blush`                                          | Aksen pink pastel, hover tombol sekunder               |
| `--color-peach`     | `#f9c39a` | `bg-peach`                                          | Aksen oranye pastel                                    |
| `--color-apricot`   | `#f6a96b` | `bg-apricot`                                        | Aksen oranye hangat                                    |
| `--color-lavender`  | `#d9d2f7` | `bg-lavender`                                       | Aksen ungu pastel                                      |
| `--color-periwinkle`| `#8f96e6` | `border-periwinkle/80`                              | Garis tepi hover opsi, garis banner konsekuensi        |
| `--color-sky`       | `#c6d9f6` | `bg-sky`                                            | Aksen biru pastel                                      |
| `--color-rose`      | `#e594ad` | `bg-rose`                                           | Aksen pink tua (gradasi)                               |
| `--color-primary`   | `#4f46b8` | `text-primary`, `border-primary`, `bg-primary`      | Label bagian, opsi terpilih, ikon aksen                |
| `--color-primary-soft` | `#eceafc` | `bg-primary-soft`                                 | Latar badge huruf, chip, banner, kotak renungan        |
| `--color-focus`     | `#3f38a8` | `outline-focus`                                     | Cincin fokus keyboard (`focus-visible`)                |
| `--color-danger`    | `#a51d4b` | `text-danger`, `border-danger`                      | Teks dan ikon galat validasi                           |
| `--color-danger-soft` | `#fde9ef` | `bg-danger-soft`                                  | Latar kotak galat validasi                             |

Catatan pemakaian:

- Teks di atas tombol gradasi memakai `text-ink` (bukan putih) agar kontras
  tetap tinggi di seluruh bagian gradasi.
- Status terpilih dan galat tidak pernah disampaikan lewat warna saja: opsi
  terpilih mendapat huruf yang berubah, tanda centang, dan garis tepi; galat
  selalu disertai ikon dan teks pesan.
- Teks berwarna memakai token `primary`, `danger`, atau `ink-soft`, bukan warna
  pastel mentah, agar lolos kontras.

## 2. Gradien

| Properti CSS       | Utilitas      | Nilai                                                                                                   | Pemakaian                                      |
| ------------------ | ------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `--gradient-page`  | `bg-page`     | Lapisan radial lavender/blush/peach di atas linear `#fdf4f1 → #fbf1f6 → #f7f0fb`, `background-attachment: fixed` | Latar seluruh halaman                          |
| `--gradient-panel` | `bg-panel-soft` | `linear-gradient(135deg, #c6d9f6 0%, #f9c39a 52%, #f9d5e2 100%)`                                      | Panel adegan, panel ending, chip “Langkah n”, header kartu kasus |
| `--gradient-action`| `bg-action`   | `linear-gradient(100deg, #8f96e6 0%, #eba774 55%, #e391ac 100%)`                                       | Tombol utama, logo jalur bercabang, nomor langkah |
| — (inline)         | `bg-linear-to-r from-primary via-[#9c4a26] to-[#8f2a55] bg-clip-text`                                  | Gradien teks judul hero (hanya untuk teks besar) |

Kartu kasus di beranda memakai tiga variasi gradasi pastel terang (biru–lavender–pink,
pink–peach, lavender–biru–peach) yang seluruhnya tetap memakai teks `ink`.

## 3. Tipografi

- **Keluarga huruf:** `Plus Jakarta Sans Variable` (paket
  `@fontsource-variable/plus-jakarta-sans`, bobot 200–800), diimpor di
  `src/main.tsx`. Fallback: `ui-sans-serif`, `system-ui`, `-apple-system`,
  `Segoe UI`, `sans-serif`.
- **Judul:** `font-extrabold`, `tracking-tight`, warna `ink`.
- **Isi:** `text-base` (16px) dengan `leading-relaxed`; narasi adegan memakai
  `text-lg` di layar `sm` ke atas.
- **Label kecil / overline:** `text-xs font-bold uppercase tracking-[0.16em]`
  hingga `tracking-[0.18em]`, warna `primary` atau `ink-muted`.
- **Angka:** `tabular-nums` pada penghitung karakter.

| Token CSS                  | Nilai                          | Utilitas      |
| -------------------------- | ------------------------------ | ------------- |
| `--text-title`             | `1.75rem` / `1.15` / `-0.02em` | `text-title`  |
| `--text-title--line-height`| `1.15`                         | —             |
| `--text-title--letter-spacing` | `-0.02em`                  | —             |
| `--text-display`           | `2.5rem` / `1.06` / `-0.035em` | `text-display`|
| `--text-display--line-height` | `1.06`                      | —             |
| `--text-display--letter-spacing` | `-0.035em`                | —             |

Skala bawaan Tailwind (`text-xs` sampai `text-6xl`) dipakai untuk ukuran lain:
judul hero `text-4xl → sm:text-5xl → lg:text-6xl`, judul halaman `text-title →
sm:text-4xl`, judul kartu `text-xl → sm:text-2xl`.

## 4. Bentuk, bayangan, dan gerak

| Token CSS         | Nilai                                                        | Utilitas        | Pemakaian                                    |
| ----------------- | ------------------------------------------------------------ | --------------- | -------------------------------------------- |
| `--radius-field`  | `1rem`                                                       | `rounded-field` | Textarea, kolom masukan                      |
| `--radius-card`   | `1.5rem`                                                     | `rounded-card`  | Panel adegan, kartu langkah, kartu kasus, kotak renungan |
| `--radius-panel`  | `2rem`                                                       | `rounded-panel` | Kartu utama halaman                          |
| `--shadow-card`   | `0 24px 60px -32px rgb(70 38 91 / 0.35)`                     | `shadow-card`   | Kartu utama, panel kasus                     |
| `--shadow-soft`   | `0 12px 30px -18px rgb(70 38 91 / 0.28)`                     | `shadow-soft`   | Tombol sekunder, kartu langkah, opsi, chip   |
| `--shadow-button` | `0 14px 28px -14px rgb(105 76 170 / 0.45)`                   | `shadow-button` | Tombol utama, badge huruf/logo               |
| `--ease-soft`     | `cubic-bezier(0.22, 1, 0.36, 1)`                             | `ease-soft`     | Transisi tombol dan opsi                     |

- Opsi pilihan memakai `rounded-2xl` (1rem) dan garis tepi 2px.
- Sudut membulat ekstra (`rounded-[1.15rem]` pada header kartu kasus) hanya
  variasi kecil agar header mengikuti lengkung kartu induk.
- `animate-rise` (keyframes `rise-in`, 0,45 detik, `ease-soft`) tersedia untuk
  animasi masuk halus.
- Semua gerak dihormati oleh `@media (prefers-reduced-motion: reduce)`: gulir
  halus dimatikan dan durasi animasi/transisi dipangkas menjadi 0,01ms.
  Pemutar cerita juga memilih `behavior: 'auto'` saat pengguna meminta gerak
  dikurangi.

## 5. Tata letak dan jarak (mobile-first)

- **Lebar konten:** beranda `max-w-6xl`, pemutar cerita `max-w-3xl`, intro dan
  halaman pesan `max-w-xl`–`max-w-2xl`.
- **Padding horizontal:** `px-4` di ponsel, `sm:px-6` mulai 640px.
- **Ritme vertikal bagian beranda:** `py-12 sm:py-16`; hero `pt-10 sm:pt-14
  lg:pt-16`.
- **Grid responsif:**
  - Hero: satu kolom di ponsel, dua kolom (`lg:grid-cols-[1.02fr_0.98fr]`) di
    ≥1024px.
  - Langkah “Cara kerja” dan kartu kasus: satu kolom → `md:grid-cols-2/3` →
    `lg:grid-cols-3`.
- **Target sentuh:** semua tombol dan tautan navigasi minimal `min-h-11` (44px);
  tombol utama `size="lg"` memakai `min-h-14` (56px). Di ponsel tombol aksi utama
  selebar penuh (`w-full`), di layar lebih besar `sm:w-auto`.
- **Header lengket:** tinggi `h-16 sm:h-[4.5rem]`, latar `bg-canvas/80` dengan
  `backdrop-blur-xl`, `z-30`. Bagian beranda memakai `scroll-mt-24` agar judul
  bagian tidak tertutup header saat digulir lewat tautan hash.

## 6. Pemetaan ke komponen

| Komponen                         | Token utama                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------- |
| `Button` / `ButtonLink` (`primary`) | `bg-action text-ink border-white/50 shadow-button rounded-full min-h-12/14`                |
| `Button` / `ButtonLink` (`secondary`) | `bg-surface text-ink border-line shadow-soft hover:bg-blush/30`                            |
| `Button` (`ghost`)               | `text-ink hover:bg-white/70`                                                                  |
| `BrandMark`                      | `bg-action text-ink shadow-button rounded-[0.85rem]`                                          |
| `SiteHeader`                     | `sticky bg-canvas/80 backdrop-blur-xl border-b border-white/60`                              |
| Kartu utama (`rounded-panel`)    | `bg-surface/90 border-white/70 shadow-card backdrop-blur`                                     |
| Panel adegan / ending            | `bg-panel-soft rounded-card p-5 sm:p-7/8`                                                     |
| `ConsequenceBanner`              | `bg-primary-soft/75 border-periwinkle/45 rounded-2xl`, ikon `FlagIcon`                        |
| `ChoiceOption`                   | `rounded-2xl border-2 bg-white shadow-soft`; terpilih: `border-primary bg-primary-soft/70 shadow-card` + badge `bg-primary text-white` + centang |
| `Textarea` alasan                | `rounded-field border-line bg-white shadow-soft`, fokus `border-primary ring-4 ring-primary/15`, galat `aria-invalid:border-danger` |
| Pesan galat validasi             | `bg-danger-soft text-danger rounded-2xl`, ikon `AlertIcon`, `role="alert"`                    |
| Chip langkah / kategori          | pil `rounded-full border border-white/70 bg-panel-soft` atau `bg-primary-soft text-primary`   |

Ikon antarmuka adalah SVG garis buatan sendiri di `src/components/ui/icons.tsx`
(24×24, `stroke-width` 1,9–2,4, `aria-hidden`) dan tidak meniru ikon referensi.

## 7. Aksesibilitas dan kontras

Rasio kontras dihitung dengan rumus WCAG 2.x. Semua pasangan teks utama memenuhi
AA (≥ 4,5:1 untuk teks normal; ≥ 3:1 untuk teks besar):

| Pasangan                                  | Rasio     |
| ----------------------------------------- | --------- |
| `ink` di `canvas`                         | 15,72 : 1 |
| `ink` di `surface`                        | 16,80 : 1 |
| `ink` di `sky` / `peach` / `blush` / `lavender` | 11,72 / 10,64 / 12,51 / 11,61 : 1 |
| `ink` di `primary-soft`                   | 14,19 : 1 |
| `ink-soft` di `surface` / `canvas`        | 7,82 / 7,32 : 1 |
| `ink-soft` di `sky` / `peach` / `blush` / `lavender` | 5,46 / 4,96 / 5,83 / 5,41 : 1 |
| `ink-soft` di `primary-soft`              | 6,61 : 1  |
| `ink-muted` di `surface` / `canvas`       | 5,99 / 5,61 : 1 |
| `primary` di `surface` / `canvas` / `primary-soft` | 7,24 / 6,78 / 6,12 : 1 |
| `focus` di `surface` / `canvas`           | 8,96 / 8,39 : 1 |
| `danger` di `danger-soft`                 | 6,28 : 1  |
| Putih di `primary` (badge huruf terpilih) | 7,24 : 1  |
| `ink` di ujung gradasi aksi (`periwinkle` / `#eba774` / `#e391ac`) | 6,14 / 8,25 / 7,13 : 1 |
| Gradien judul hero: `primary` / `#9c4a26` / `#8f2a55` di latar halaman | ≥ 5,56 : 1 |

Praktik aksesibilitas lain yang menyertai token:

- Fokus keyboard memakai `focus-visible:outline-2 focus-visible:outline-offset-2
  focus-visible:outline-focus` pada tombol, tautan, dan `has-[:focus-visible]`
  pada kartu opsi radio.
- Pilihan memakai radio native di dalam `<fieldset>` dengan `<legend>`; panah
  atas/bawah berpindah pilihan, Tab berpindah ke textarea.
- Pesan galat validasi memakai `role="alert"`, `aria-invalid`, dan
  `aria-describedby` ke petunjuk serta penghitung karakter.
- Setelah pindah adegan atau mencapai ending, fokus dipindahkan ke judul baru
  dan halaman digulir ke atas.
- Tersedia tautan “Lewati ke konten utama” di awal halaman.

## 8. Mengubah token

Ubah nilai di `src/index.css`, bukan di komponen. Token warna, radius, bayangan,
tipografi, dan `ease-soft` berada di blok `@theme`; gradien berada di `:root`
karena berupa `background-image`; utilitas `bg-page`, `bg-panel-soft`,
`bg-action`, dan `animate-rise` berada di blok `@utility`. Bila menambah warna
baru, periksa ulang kontrasnya dan perbarui tabel di dokumen ini.
