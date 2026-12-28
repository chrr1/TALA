import { z } from 'zod';
import { validateStory } from '@/engine/storyEngine';
import type { Case } from '@/types/models';

const choiceSchema = z.object({
  id: z.string().trim().min(1, 'ID pilihan wajib diisi.'),
  text: z.string().trim().min(1, 'Teks balasan wajib diisi.'),
  description: z.string().trim().optional(),
  nextSceneId: z.string().trim().min(1, 'Tujuan pilihan wajib diisi.'),
  consequence: z.string().trim().optional(),
});

const sceneSchema = z.object({
  id: z.string().trim().min(1, 'ID adegan wajib diisi.'),
  title: z.string().trim().min(1, 'Judul adegan wajib diisi.'),
  content: z.string().trim().min(1, 'Situasi awal adegan wajib diisi.'),
  speakerName: z.string().trim().optional(),
  speakerPrompt: z.string().trim().optional(),
  choices: z.array(choiceSchema).min(1, 'Setiap adegan minimal memiliki 1 pilihan.'),
});

const endingSchema = z.object({
  id: z.string().trim().min(1, 'ID ending wajib diisi.'),
  title: z.string().trim().min(1, 'Judul ending wajib diisi.'),
  content: z.string().trim().min(1, 'Narasi ending wajib diisi.'),
  reflectionQuestion: z.string().trim().min(1, 'Pertanyaan refleksi ending wajib diisi.'),
});

export const caseInputSchema = z.object({
  id: z
    .string()
    .trim()
    .min(2, 'ID kasus minimal 2 karakter.')
    .regex(/^[a-z0-9-]+$/, 'ID kasus hanya boleh huruf kecil, angka, dan tanda hubung (-).'),
  title: z.string().trim().min(3, 'Judul kasus minimal 3 karakter.'),
  description: z.string().trim().min(10, 'Deskripsi kasus minimal 10 karakter.'),
  category: z.string().trim().min(2, 'Kategori/unit wajib diisi.'),
  learningTip: z.string().trim().optional(),
  startSceneId: z.string().trim().min(1, 'ID adegan awal wajib diisi.'),
  scenes: z.array(sceneSchema).min(1, 'Kasus minimal memiliki 1 adegan.'),
  endings: z.array(endingSchema).min(1, 'Kasus minimal memiliki 1 ending.'),
});

export type CaseParseResult =
  | { ok: true; storyCase: Case }
  | { ok: false; errors: string[] };

export function slugifyCaseId(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `kasus-${Date.now().toString(36)}`;
}

/** Memvalidasi payload JSON atau hasil form builder menjadi `Case` siap terbit. */
export function parseAndValidateCase(raw: unknown): CaseParseResult {
  const parsed = caseInputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => {
        const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
        return `${path}${issue.message}`;
      }),
    };
  }

  const now = new Date().toISOString();
  const data = parsed.data;
  const storyCase: Case = {
    id: data.id,
    title: data.title,
    description: data.description,
    category: data.category,
    learningTip: data.learningTip || undefined,
    coverImage: null,
    status: 'published',
    createdBy: 'guru-demo',
    createdAt: now,
    updatedAt: now,
    startSceneId: data.startSceneId,
    scenes: data.scenes,
    endings: data.endings,
  };

  const issues = validateStory(storyCase);
  if (issues.length > 0) {
    return {
      ok: false,
      errors: issues.map((issue) => issue.message),
    };
  }

  return { ok: true, storyCase };
}

/** Contoh kasus siap pakai untuk template JSON maupun form builder. */
export function createStarterCaseTemplate(): Case {
  const now = new Date().toISOString();
  return {
    id: 'kabar-diskon-mencurigakan',
    title: 'Kabar Diskon Mencurigakan',
    description:
      'Sebuah tautan promo kuota gratis beredar di grup kelas dan meminta data pribadi. Apa langkahmu?',
    category: 'Literasi Digital',
    learningTip:
      'Periksa alamat situs dan apakah tautan meminta data pribadi atau OTP sebelum mengeklik.',
    coverImage: null,
    status: 'published',
    createdBy: 'guru-demo',
    createdAt: now,
    updatedAt: now,
    startSceneId: 'S1',
    scenes: [
      {
        id: 'S1',
        title: 'Tautan Kuota Gratis',
        content:
          'Pagi ini grup kelas ramai membahas tautan hadiah kuota 50 GB gratis untuk pelajar. Situsnya meminta nama lengkap, nomor ponsel, dan kode verifikasi.',
        speakerName: 'Bima (Teman Sekelas)',
        speakerPrompt:
          'Eh, aku mau isi formulir kuota gratisnya nih mumpung masih ada! Kamu sudah isi belum?',
        choices: [
          {
            id: 's1-isi-langsung',
            text: 'Langsung isi formulirnya bersama Bima',
            description: 'Kamu tergiur hadiahnya dan mengisi data tanpa mengecek situsnya.',
            nextSceneId: 'E1',
            consequence: 'Data nomor ponselmu langsung tercatat di situs yang tidak jelas.',
          },
          {
            id: 's1-cek-situs',
            text: 'Ajak Bima cek alamat situsnya dulu',
            description: 'Kamu curiga karena situs meminta kode verifikasi pribadi.',
            nextSceneId: 'S2',
            consequence: 'Bima setuju menunda dan ikut memeriksa alamat tautan tersebut.',
          },
        ],
      },
      {
        id: 'S2',
        title: 'Alamat Situs Janggal',
        content:
          'Setelah dicek, alamat situsnya bukan milik operator resmi dan tidak ada pengumuman apa pun di kanal resmi sekolah maupun operator.',
        speakerName: 'Bima (Teman Sekelas)',
        speakerPrompt:
          'Wah, ternyata alamatnya aneh ya! Tapi di grup sudah ada beberapa teman yang hampir mengisi. Kita harus bagaimana?',
        choices: [
          {
            id: 's2-peringatkan-grup',
            text: 'Beri peringatan di grup kelas dengan bukti',
            description: 'Kamu membagikan tangkapan layar kejanggalan alamat situs di grup.',
            nextSceneId: 'E2',
            consequence: 'Teman-teman batal mengisi tautan mencurigakan tersebut.',
          },
          {
            id: 's2-diam',
            text: 'Biarkan saja karena yang penting kita aman',
            description: 'Kamu menutup tautan tanpa memberi tahu teman lain di grup.',
            nextSceneId: 'E1',
            consequence: 'Beberapa teman yang tidak tahu tetap mengisi formulir tersebut.',
          },
        ],
      },
    ],
    endings: [
      {
        id: 'E1',
        title: 'Akun Terancam Phishing',
        content:
          'Beberapa jam kemudian muncul pesan masuk mencurigakan dan upaya login ke akun media sosial yang nomornya dipakai di formulir tadi. Untungnya masalah cepat dilaporkan ke orang tua dan wali kelas.',
        reflectionQuestion:
          'Tanda bahaya apa yang seharusnya membuat kita berhenti sebelum memasukkan data pribadi?',
      },
      {
        id: 'E2',
        title: 'Grup Kelas Terselamatkan',
        content:
          'Berkat bukti kejanggalan alamat situs yang kamu bagikan, teman-teman di grup kelas batal mengisi formulir palsu itu. Wali kelas juga mengingatkan seluruh kelas untuk selalu memeriksa sumber tautan.',
        reflectionQuestion:
          'Mengapa menyertakan bukti saat mengingatkan teman lebih efektif daripada sekadar melarang?',
      },
    ],
  };
}
