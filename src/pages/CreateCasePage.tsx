import { useState, type ChangeEvent, type FormEvent } from 'react';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '@/components/ui/icons';
import { getErrorMessage } from '@/data/repository';
import {
  createStarterCaseTemplate,
  parseAndValidateCase,
  slugifyCaseId,
} from '@/lib/caseSchema';
import { cn } from '@/lib/cn';
import { useRepository } from '@/state/repositoryContext';
import type { Case, Choice, Ending, Scene } from '@/types/models';

type EditorTab = 'form' | 'json';

function emptyChoice(index: number, fallbackTarget: string): Choice {
  return {
    id: `c-${Date.now().toString(36)}-${index}`,
    text: '',
    description: '',
    nextSceneId: fallbackTarget,
    consequence: '',
  };
}

function emptyScene(index: number, fallbackTarget: string): Scene {
  return {
    id: `S${index}`,
    title: '',
    content: '',
    speakerName: 'Tala',
    speakerPrompt: '',
    choices: [emptyChoice(1, fallbackTarget), emptyChoice(2, fallbackTarget)],
  };
}

function emptyEnding(index: number): Ending {
  return {
    id: `E${index}`,
    title: '',
    content: '',
    reflectionQuestion: '',
  };
}

export function CreateCasePage() {
  const repository = useRepository();
  const [tab, setTab] = useState<EditorTab>('form');

  // State Form Builder
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Literasi Digital');
  const [description, setDescription] = useState('');
  const [learningTip, setLearningTip] = useState('');
  const [scenes, setScenes] = useState<Scene[]>(() => [emptyScene(1, 'E1')]);
  const [endings, setEndings] = useState<Ending[]>(() => [emptyEnding(1), emptyEnding(2)]);

  // State Upload / Paste JSON
  const [jsonText, setJsonText] = useState('');

  // State Validasi & Simpan
  const [errors, setErrors] = useState<string[]>([]);
  const [previewCase, setPreviewCase] = useState<Case | null>(null);
  const [savedCase, setSavedCase] = useState<Case | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const allTargets = [
    ...scenes.map((scene) => ({ id: scene.id, label: `Adegan ${scene.id}${scene.title ? ` (${scene.title})` : ''}` })),
    ...endings.map((ending) => ({ id: ending.id, label: `Ending ${ending.id}${ending.title ? ` (${ending.title})` : ''}` })),
  ];

  const loadTemplateIntoForm = () => {
    const starter = createStarterCaseTemplate();
    setTitle(starter.title);
    setCategory(starter.category);
    setDescription(starter.description);
    setLearningTip(starter.learningTip ?? '');
    setScenes(starter.scenes);
    setEndings(starter.endings);
    setErrors([]);
    setSavedCase(null);
    setPreviewCase(starter);
  };

  const downloadTemplateJson = () => {
    const starter = createStarterCaseTemplate();
    const blob = new Blob([JSON.stringify(starter, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template-kasus-thinktrail.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setJsonText(text);
    setErrors([]);
    setSavedCase(null);
    setPreviewCase(null);
  };

  const buildFormPayload = (): unknown => ({
    id: slugifyCaseId(title),
    title,
    description,
    category,
    learningTip: learningTip.trim() || undefined,
    startSceneId: scenes[0]?.id ?? 'S1',
    scenes,
    endings,
  });

  const validateCurrentInput = (): Case | null => {
    setSavedCase(null);
    let raw: unknown;

    if (tab === 'form') {
      raw = buildFormPayload();
    } else {
      try {
        raw = JSON.parse(jsonText);
      } catch {
        setErrors(['Format JSON tidak valid. Pastikan tanda kutip dan koma sudah benar.']);
        setPreviewCase(null);
        return null;
      }
    }

    const result = parseAndValidateCase(raw);
    if (!result.ok) {
      setErrors(result.errors);
      setPreviewCase(null);
      return null;
    }

    setErrors([]);
    setPreviewCase(result.storyCase);
    return result.storyCase;
  };

  const handlePublish = async (event: FormEvent) => {
    event.preventDefault();
    if (isSaving) return;

    const validCase = validateCurrentInput();
    if (!validCase) return;

    setIsSaving(true);
    try {
      const saved = await repository.saveCustomCase(validCase);
      setSavedCase(saved);
      setErrors([]);
    } catch (error) {
      setErrors([getErrorMessage(error)]);
    } finally {
      setIsSaving(false);
    }
  };

  const updateScene = (index: number, patch: Partial<Scene>) => {
    setScenes((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  };

  const updateChoice = (sceneIdx: number, choiceIdx: number, patch: Partial<Choice>) => {
    setScenes((prev) =>
      prev.map((scene, idx) =>
        idx !== sceneIdx
          ? scene
          : {
              ...scene,
              choices: scene.choices.map((choice, cIdx) =>
                cIdx === choiceIdx ? { ...choice, ...patch } : choice,
              ),
            },
      ),
    );
  };

  const updateEnding = (index: number, patch: Partial<Ending>) => {
    setEndings((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  };

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-4xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <ButtonLink to="/#kasus" variant="secondary" size="sm">
            <ArrowLeftIcon className="size-4" />
            Kembali ke Jalur Belajar
          </ButtonLink>
          <span className="inline-flex rounded-lg border-2 border-ink bg-peach px-3 py-1 text-xs font-extrabold text-ink shadow-soft">
            Editor Materi Kasus
          </span>
        </div>

        <article className="rounded-panel border-2 border-ink bg-surface p-5 shadow-card sm:p-7">
          <div className="flex flex-col gap-4 border-b-2 border-ink/15 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
                Guru &amp; Admin Konten
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Buat atau Upload Materi Kasus
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                Susun skenario obrolan bercabang lewat formulir terstruktur atau unggah file JSON.
                Sistem otomatis memeriksa agar tidak ada jalur buntu sebelum diterbitkan.
              </p>
            </div>
            <div className="hidden shrink-0 rounded-xl border-2 border-ink bg-surface p-2 shadow-soft sm:block">
              <Mascot mood="thinking" size="sm" className="size-14" />
            </div>
          </div>

          {/* Pilihan Mode: Form vs JSON */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            {[
              { id: 'form' as const, label: 'Formulir Bertahap' },
              { id: 'json' as const, label: 'Upload / Paste JSON' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setErrors([]);
                  setSavedCase(null);
                }}
                className={cn(
                  'rounded-xl border-2 border-ink px-4 py-2 text-sm font-extrabold transition',
                  tab === item.id
                    ? 'bg-peach text-ink shadow-soft'
                    : 'bg-surface text-ink-soft hover:bg-peach/25',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handlePublish} className="mt-6 space-y-6">
            {tab === 'form' ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border-2 border-ink bg-peach/25 p-4">
                  <p className="text-xs font-bold text-ink sm:text-sm">
                    Bingung mulai dari mana? Muat contoh kasus siap pakai lalu ubah teksnya.
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={loadTemplateIntoForm}
                  >
                    Muat Contoh Template
                  </Button>
                </div>

                {/* Bagian 1: Info Dasar Kasus */}
                <section className="space-y-4 rounded-card border-2 border-ink bg-surface p-4 sm:p-5">
                  <h2 className="text-base font-extrabold text-ink">1. Informasi Unit &amp; Kasus</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="case-title" className="block text-xs font-extrabold text-ink">
                        Judul Kasus
                      </label>
                      <input
                        id="case-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Mis. Kabar Diskon Mencurigakan"
                        className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="case-category"
                        className="block text-xs font-extrabold text-ink"
                      >
                        Kategori / Topik Unit
                      </label>
                      <input
                        id="case-category"
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Mis. Literasi Digital"
                        className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="case-desc"
                      className="block text-xs font-extrabold text-ink"
                    >
                      Ringkasan Kasus
                    </label>
                    <textarea
                      id="case-desc"
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Jelaskan dilema utama kasus dalam 1–2 kalimat…"
                      className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="case-tip" className="block text-xs font-extrabold text-ink">
                      Tips Pemanasan Ala Duolingo (Opsional)
                    </label>
                    <input
                      id="case-tip"
                      type="text"
                      value={learningTip}
                      onChange={(e) => setLearningTip(e.target.value)}
                      placeholder="Mis. Cek alamat situs dan sumber resmi sebelum mengeklik tautan."
                      className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                </section>

                {/* Bagian 2: Daftar Adegan */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-ink">
                      2. Adegan &amp; Percakapan ({scenes.length})
                    </h2>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setScenes((prev) => [
                          ...prev,
                          emptyScene(prev.length + 1, endings[0]?.id ?? 'E1'),
                        ])
                      }
                    >
                      + Tambah Adegan
                    </Button>
                  </div>

                  {scenes.map((scene, sIdx) => (
                    <div
                      key={scene.id}
                      className="space-y-3 rounded-card border-2 border-ink bg-surface p-4 sm:p-5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-md border-2 border-ink bg-peach px-2.5 py-0.5 text-xs font-extrabold text-ink">
                          Adegan {scene.id} {sIdx === 0 ? '(Awal)' : ''}
                        </span>
                        {scenes.length > 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setScenes((prev) => prev.filter((_, idx) => idx !== sIdx))
                            }
                            className="text-xs font-extrabold text-danger hover:underline"
                          >
                            Hapus adegan
                          </button>
                        ) : null}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={scene.title}
                          onChange={(e) => updateScene(sIdx, { title: e.target.value })}
                          placeholder="Judul adegan"
                          aria-label={`Judul adegan ${scene.id}`}
                          className="rounded-field border-2 border-ink bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                        />
                        <input
                          type="text"
                          value={scene.speakerName ?? ''}
                          onChange={(e) => updateScene(sIdx, { speakerName: e.target.value })}
                          placeholder="Nama Aktor 1 (mis. Bima)"
                          aria-label={`Nama aktor adegan ${scene.id}`}
                          className="rounded-field border-2 border-ink bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={scene.content}
                        onChange={(e) => updateScene(sIdx, { content: e.target.value })}
                        placeholder="Situasi awal singkat…"
                        aria-label={`Situasi adegan ${scene.id}`}
                        className="w-full rounded-field border-2 border-ink bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                      />

                      <textarea
                        rows={2}
                        value={scene.speakerPrompt ?? ''}
                        onChange={(e) => updateScene(sIdx, { speakerPrompt: e.target.value })}
                        placeholder="Kalimat tanya Aktor 1 kepada siswa…"
                        aria-label={`Dialog aktor adegan ${scene.id}`}
                        className="w-full rounded-field border-2 border-ink bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                      />

                      <div className="space-y-2 border-t-2 border-ink/10 pt-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-extrabold text-ink">Pilihan Balasan Siswa</p>
                          <button
                            type="button"
                            onClick={() =>
                              updateScene(sIdx, {
                                choices: [
                                  ...scene.choices,
                                  emptyChoice(scene.choices.length + 1, endings[0]?.id ?? 'E1'),
                                ],
                              })
                            }
                            className="text-xs font-extrabold text-primary hover:underline"
                          >
                            + Tambah pilihan
                          </button>
                        </div>

                        {scene.choices.map((choice, cIdx) => (
                          <div
                            key={choice.id}
                            className="grid gap-2 rounded-xl border-2 border-ink/25 bg-canvas p-3 sm:grid-cols-3"
                          >
                            <input
                              type="text"
                              value={choice.text}
                              onChange={(e) =>
                                updateChoice(sIdx, cIdx, { text: e.target.value })
                              }
                              placeholder={`Teks balasan ${cIdx + 1}`}
                              className="rounded-lg border-2 border-ink bg-surface px-2.5 py-1.5 text-xs text-ink"
                            />
                            <input
                              type="text"
                              value={choice.consequence ?? ''}
                              onChange={(e) =>
                                updateChoice(sIdx, cIdx, { consequence: e.target.value })
                              }
                              placeholder="Konsekuensi singkat"
                              className="rounded-lg border-2 border-ink bg-surface px-2.5 py-1.5 text-xs text-ink"
                            />
                            <select
                              value={choice.nextSceneId}
                              onChange={(e) =>
                                updateChoice(sIdx, cIdx, { nextSceneId: e.target.value })
                              }
                              aria-label={`Tujuan pilihan ${cIdx + 1}`}
                              className="rounded-lg border-2 border-ink bg-surface px-2.5 py-1.5 text-xs font-bold text-ink"
                            >
                              {allTargets.map((target) => (
                                <option key={target.id} value={target.id}>
                                  Ke: {target.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </section>

                {/* Bagian 3: Daftar Ending */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-ink">
                      3. Kemungkinan Ending ({endings.length})
                    </h2>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setEndings((prev) => [...prev, emptyEnding(prev.length + 1)])
                      }
                    >
                      + Tambah Ending
                    </Button>
                  </div>

                  {endings.map((ending, eIdx) => (
                    <div
                      key={ending.id}
                      className="space-y-2.5 rounded-card border-2 border-ink bg-surface p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-md border-2 border-ink bg-lavender px-2.5 py-0.5 text-xs font-extrabold text-ink">
                          Ending {ending.id}
                        </span>
                        {endings.length > 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setEndings((prev) => prev.filter((_, idx) => idx !== eIdx))
                            }
                            className="text-xs font-extrabold text-danger hover:underline"
                          >
                            Hapus ending
                          </button>
                        ) : null}
                      </div>
                      <input
                        type="text"
                        value={ending.title}
                        onChange={(e) => updateEnding(eIdx, { title: e.target.value })}
                        placeholder="Judul akhir cerita"
                        className="w-full rounded-field border-2 border-ink bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={ending.content}
                        onChange={(e) => updateEnding(eIdx, { content: e.target.value })}
                        placeholder="Narasi dampak dari jalur ini…"
                        className="w-full rounded-field border-2 border-ink bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                      <input
                        type="text"
                        value={ending.reflectionQuestion}
                        onChange={(e) =>
                          updateEnding(eIdx, { reflectionQuestion: e.target.value })
                        }
                        placeholder="Pertanyaan renungan di akhir cerita"
                        className="w-full rounded-field border-2 border-ink bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                  ))}
                </section>
              </>
            ) : (
              /* Tab Upload / Paste JSON */
              <section className="space-y-4 rounded-card border-2 border-ink bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-ink">Upload File JSON Materi</h2>
                    <p className="text-xs text-ink-soft">
                      Cocok untuk mengunggah banyak kasus sekaligus dari template terstruktur.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={downloadTemplateJson}
                  >
                    Unduh Template JSON
                  </Button>
                </div>

                <label className="block">
                  <span className="sr-only">Pilih file JSON</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileUpload}
                    className="block w-full cursor-pointer rounded-field border-2 border-dashed border-ink bg-canvas px-4 py-3 text-xs font-bold text-ink file:mr-3 file:rounded-lg file:border-2 file:border-ink file:bg-peach file:px-3 file:py-1.5 file:text-xs file:font-extrabold"
                  />
                </label>

                <div>
                  <label htmlFor="json-input" className="block text-xs font-extrabold text-ink">
                    Atau tempel (paste) isi JSON di sini
                  </label>
                  <textarea
                    id="json-input"
                    rows={12}
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    placeholder='{ "id": "kasus-baru", "title": "...", ... }'
                    className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-3.5 py-3 font-mono text-xs leading-relaxed text-ink focus:border-primary focus:outline-none"
                  />
                </div>
              </section>
            )}

            {/* Hasil Validasi */}
            {errors.length > 0 ? (
              <div
                role="alert"
                className="space-y-1.5 rounded-card border-2 border-danger bg-danger-soft p-4 text-sm font-semibold text-danger"
              >
                <p className="flex items-center gap-2 font-extrabold">
                  <AlertIcon className="size-4" />
                  Materi belum valid:
                </p>
                <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
                  {errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {previewCase && errors.length === 0 && !savedCase ? (
              <div className="rounded-card border-2 border-ink bg-peach/35 p-4 text-sm">
                <p className="flex items-center gap-2 font-extrabold text-ink">
                  <CheckIcon className="size-4 text-primary" />
                  Struktur valid! ({previewCase.scenes.length} adegan, {previewCase.endings.length}{' '}
                  ending) — siap diterbitkan.
                </p>
              </div>
            ) : null}

            {savedCase ? (
              <div
                role="status"
                className="flex flex-col gap-3 rounded-card border-2 border-ink bg-peach/45 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="flex items-center gap-2 text-sm font-extrabold text-ink">
                    <CheckIcon className="size-4 text-primary" />
                    Kasus “{savedCase.title}” berhasil diterbitkan ke Jalur Belajar!
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    Siswa sudah bisa memainkannya sekarang.
                  </p>
                </div>
                <ButtonLink to={`/main/${savedCase.id}`} size="sm" className="shrink-0">
                  Mainkan sekarang
                  <ArrowRightIcon className="size-4" />
                </ButtonLink>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3 border-t-2 border-ink/15 pt-4">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={validateCurrentInput}
              >
                Cek Jalur Cerita
              </Button>
              <Button type="submit" size="md" disabled={isSaving}>
                {isSaving ? 'Menerbitkan…' : 'Simpan & Terbitkan'}
                <ArrowRightIcon className="size-4" />
              </Button>
            </div>
          </form>
        </article>
      </div>
    </SiteLayout>
  );
}
