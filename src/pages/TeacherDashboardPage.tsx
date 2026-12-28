import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import { AlertIcon, ArrowRightIcon, CheckIcon, RefreshIcon } from '@/components/ui/icons';
import {
  getErrorMessage,
  type ClassCaseAnalytics,
  type ClassSummary,
  type TeacherAccount,
} from '@/data/repository';
import { cn } from '@/lib/cn';
import { useRepository } from '@/state/repositoryContext';
import type { Case } from '@/types/models';

export function TeacherDashboardPage() {
  const repository = useRepository();
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState<TeacherAccount | null>(null);
  const [allCases, setAllCases] = useState<Case[]>([]);
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [analytics, setAnalytics] = useState<ClassCaseAnalytics | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  // Form Buat Kelas Baru
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassCaseIds, setNewClassCaseIds] = useState<string[]>([]);
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Edit cerita aktif di kelas terpilih
  const [editingCases, setEditingCases] = useState(false);
  const [editCaseIds, setEditCaseIds] = useState<string[]>([]);
  const [isUpdatingCases, setIsUpdatingCases] = useState(false);

  // Salin kode
  const [copiedCode, setCopiedCode] = useState(false);

  // Feedback per attempt
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});
  const [savingFeedbackId, setSavingFeedbackId] = useState<string | null>(null);
  const [savedFeedbackId, setSavedFeedbackId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const run = async () => {
      try {
        const session = await repository.getTeacherSession();
        if (!active) return;
        if (!session) {
          navigate('/masuk', { replace: true });
          return;
        }

        const [casesList, classList] = await Promise.all([
          repository.listCases(),
          repository.listTeacherClasses(),
        ]);
        if (!active) return;

        setTeacher(session);
        setAllCases(casesList);
        setClasses(classList);
        setLoadError(null);
        if (casesList.length > 0) {
          setNewClassCaseIds((prev) => (prev.length > 0 ? prev : [casesList[0].id]));
        }

        const activeClass =
          classList.find((item) => item.classroom.id === selectedClassId) ?? classList[0];
        if (activeClass) {
          setSelectedClassId(activeClass.classroom.id);
          const assignedIds = activeClass.assignments.map((a) => a.caseId);
          setEditCaseIds(assignedIds);
          const activeCaseId = assignedIds.includes(selectedCaseId)
            ? selectedCaseId
            : (assignedIds[0] ?? casesList[0]?.id ?? '');
          setSelectedCaseId(activeCaseId);
        }
      } catch (err) {
        if (active) setLoadError(getErrorMessage(err));
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [repository, navigate, reloadToken, selectedClassId, selectedCaseId]);

  const reloadDashboard = () => {
    setIsLoading(true);
    setLoadError(null);
    setReloadToken((t) => t + 1);
  };

  // Muat analitik saat kelas & kasus terpilih berubah.
  useEffect(() => {
    if (!selectedClassId || !selectedCaseId) return;

    let active = true;
    repository
      .getClassAnalytics(selectedClassId, selectedCaseId)
      .then((data) => {
        if (!active) return;
        setAnalytics(data);
        const drafts: Record<string, string> = {};
        for (const item of data.studentReflections) {
          drafts[item.attemptId] = item.feedback?.content ?? '';
        }
        setFeedbackDrafts(drafts);
      })
      .catch(() => {
        if (active) setAnalytics(null);
      });

    return () => {
      active = false;
    };
  }, [repository, selectedClassId, selectedCaseId]);

  const handleLogout = async () => {
    await repository.logoutTeacher();
    navigate('/masuk');
  };

  const toggleCaseInList = (list: string[], caseId: string): string[] =>
    list.includes(caseId) ? list.filter((id) => id !== caseId) : [...list, caseId];

  const handleCreateClass = async (event: FormEvent) => {
    event.preventDefault();
    if (isCreating) return;
    setCreateError(null);
    setIsCreating(true);

    try {
      const created = await repository.createClass(newClassName, newClassCaseIds);
      setNewClassName('');
      setShowCreateForm(false);
      setSelectedClassId(created.classroom.id);
      setSelectedCaseId(created.assignments[0]?.caseId ?? '');
      reloadDashboard();
    } catch (err) {
      setCreateError(getErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  const handleSaveClassCases = async () => {
    if (!selectedClassId || isUpdatingCases || editCaseIds.length === 0) return;
    setIsUpdatingCases(true);
    try {
      await repository.updateClassAssignments(selectedClassId, editCaseIds);
      setEditingCases(false);
      if (!editCaseIds.includes(selectedCaseId)) {
        setSelectedCaseId(editCaseIds[0]);
      }
      reloadDashboard();
    } finally {
      setIsUpdatingCases(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir peramban.
    }
  };

  const handleSaveFeedback = async (attemptId: string) => {
    const content = feedbackDrafts[attemptId] ?? '';
    if (content.trim().length < 3 || savingFeedbackId) return;
    setSavingFeedbackId(attemptId);
    setSavedFeedbackId(null);
    try {
      await repository.saveFeedback(attemptId, content);
      setSavedFeedbackId(attemptId);
      if (selectedClassId && selectedCaseId) {
        const refreshed = await repository.getClassAnalytics(selectedClassId, selectedCaseId);
        setAnalytics(refreshed);
      }
    } finally {
      setSavingFeedbackId(null);
    }
  };

  const activeAnalytics = selectedClassId && selectedCaseId ? analytics : null;
  const activeClassSummary = classes.find((c) => c.classroom.id === selectedClassId);
  const topEnding =
    activeAnalytics && activeAnalytics.endingDistribution.length > 0
      ? [...activeAnalytics.endingDistribution].sort((a, b) => b.count - a.count)[0]
      : null;

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
        {isLoading ? (
          <div className="rounded-panel border-2 border-ink bg-surface px-6 py-14 text-center shadow-card">
            <span
              aria-hidden="true"
              className="mx-auto block size-9 animate-spin rounded-full border-4 border-primary-soft border-t-primary"
            />
            <p className="mt-4 text-sm font-semibold text-ink-soft">Memuat Dashboard Guru…</p>
          </div>
        ) : loadError ? (
          <div className="rounded-panel border-2 border-danger bg-danger-soft px-6 py-10 text-center">
            <AlertIcon className="mx-auto size-8 text-danger" />
            <p role="alert" className="mt-3 font-bold text-danger">
              {loadError}
            </p>
            <Button variant="secondary" className="mt-4" onClick={reloadDashboard}>
              <RefreshIcon className="size-4" />
              Coba lagi
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header Guru */}
            <section className="flex flex-col gap-4 rounded-panel border-2 border-ink bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div>
                <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
                  Dashboard Guru · {teacher?.displayName}
                </p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Kelola Kelas, Cerita &amp; Refleksi Siswa
                </h1>
                <p className="mt-1 text-sm text-ink-soft">
                  Buat kelas, pilih cerita yang ingin ditugaskan, lalu amati alur terbanyak dan
                  refleksi akhir muridmu.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setShowCreateForm((prev) => !prev)}
                >
                  {showCreateForm ? 'Tutup Form Kelas' : '+ Buat Kelas Baru'}
                </Button>
                <ButtonLink to="/buat-kasus" variant="secondary" size="sm">
                  + Buat / Upload Materi
                </ButtonLink>
                <Button type="button" variant="ghost" size="sm" onClick={handleLogout}>
                  Keluar
                </Button>
              </div>
            </section>

            {/* Form Buat Kelas Baru */}
            {showCreateForm ? (
              <section className="rounded-panel border-2 border-ink bg-peach/25 p-5 shadow-card sm:p-7">
                <h2 className="text-lg font-extrabold text-ink">Buat Kelas Baru</h2>
                <p className="mt-1 text-xs text-ink-soft sm:text-sm">
                  Kode bergabung akan dibuat otomatis. Centang satu atau beberapa cerita yang
                  ingin dipakai di kelas ini.
                </p>
                <form onSubmit={handleCreateClass} className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="new-class-name" className="block text-xs font-extrabold text-ink">
                      Nama Kelas
                    </label>
                    <input
                      id="new-class-name"
                      type="text"
                      required
                      value={newClassName}
                      onChange={(e) => setNewClassName(e.target.value)}
                      placeholder="Mis. IX-B Bahasa Indonesia"
                      className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none sm:max-w-md"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-extrabold text-ink">
                      Pilih Cerita untuk Kelas Ini (Bisa Lebih dari Satu)
                    </p>
                    <div className="mt-2 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {allCases.map((storyCase) => {
                        const checked = newClassCaseIds.includes(storyCase.id);
                        return (
                          <button
                            key={storyCase.id}
                            type="button"
                            aria-pressed={checked}
                            onClick={() =>
                              setNewClassCaseIds((prev) => toggleCaseInList(prev, storyCase.id))
                            }
                            className={cn(
                              'flex items-start gap-2.5 rounded-xl border-2 border-ink p-3 text-left transition',
                              checked ? 'bg-peach shadow-soft' : 'bg-surface hover:bg-peach/20',
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                'mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 border-ink',
                                checked ? 'bg-primary text-white' : 'bg-surface text-transparent',
                              )}
                            >
                              <CheckIcon className="size-3" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-xs font-extrabold text-ink">
                                {storyCase.title}
                              </span>
                              <span className="block text-[11px] text-ink-muted">
                                {storyCase.category}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {createError ? (
                    <p role="alert" className="text-xs font-bold text-danger sm:text-sm">
                      {createError}
                    </p>
                  ) : null}

                  <Button type="submit" size="md" disabled={isCreating}>
                    {isCreating ? 'Membuat kelas…' : 'Simpan & Hasilkan Kode Kelas'}
                    <ArrowRightIcon className="size-4" />
                  </Button>
                </form>
              </section>
            ) : null}

            {/* Pilihan Kelas */}
            {classes.length === 0 ? (
              <div className="rounded-panel border-2 border-ink bg-surface p-8 text-center shadow-card">
                <p className="text-sm font-bold text-ink-soft">
                  Kamu belum memiliki kelas. Klik “+ Buat Kelas Baru” di atas untuk memulai.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2.5">
                  {classes.map((item) => {
                    const active = item.classroom.id === selectedClassId;
                    return (
                      <button
                        key={item.classroom.id}
                        type="button"
                        onClick={() => {
                          setSelectedClassId(item.classroom.id);
                          const ids = item.assignments.map((a) => a.caseId);
                          setEditCaseIds(ids);
                          setEditingCases(false);
                          if (ids[0]) setSelectedCaseId(ids[0]);
                        }}
                        className={cn(
                          'rounded-xl border-2 border-ink px-4 py-2 text-xs font-extrabold transition sm:text-sm',
                          active ? 'bg-peach text-ink shadow-soft' : 'bg-surface text-ink-soft',
                        )}
                      >
                        {item.classroom.name} ({item.classroom.joinCode})
                      </button>
                    );
                  })}
                </div>

                {/* Info Kelas Terpilih & Pengaturan Cerita */}
                {activeClassSummary ? (
                  <section className="rounded-card border-2 border-ink bg-surface p-5 shadow-soft">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-extrabold text-ink-muted uppercase">
                          Kode Bergabung Siswa
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-3">
                          <span className="rounded-xl border-2 border-ink bg-peach px-4 py-1.5 font-mono text-xl font-extrabold tracking-widest text-ink">
                            {activeClassSummary.classroom.joinCode}
                          </span>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              void handleCopyCode(activeClassSummary.classroom.joinCode)
                            }
                          >
                            {copiedCode ? 'Tersalin!' : 'Salin Kode'}
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setEditingCases((prev) => !prev)}
                        >
                          {editingCases ? 'Batal Ubah Cerita' : 'Atur Cerita Kelas'}
                        </Button>
                      </div>
                    </div>

                    {editingCases ? (
                      <div className="mt-4 border-t-2 border-ink/10 pt-4">
                        <p className="text-xs font-extrabold text-ink">
                          Centang cerita yang aktif untuk kelas ini:
                        </p>
                        <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                          {allCases.map((storyCase) => {
                            const checked = editCaseIds.includes(storyCase.id);
                            return (
                              <button
                                key={storyCase.id}
                                type="button"
                                onClick={() =>
                                  setEditCaseIds((prev) => toggleCaseInList(prev, storyCase.id))
                                }
                                className={cn(
                                  'flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-2 text-left text-xs font-bold',
                                  checked ? 'bg-peach' : 'bg-surface',
                                )}
                              >
                                <CheckIcon
                                  className={cn(
                                    'size-4 shrink-0',
                                    checked ? 'text-primary' : 'text-transparent',
                                  )}
                                />
                                <span className="truncate">{storyCase.title}</span>
                              </button>
                            );
                          })}
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          className="mt-3"
                          disabled={isUpdatingCases || editCaseIds.length === 0}
                          onClick={() => void handleSaveClassCases()}
                        >
                          {isUpdatingCases ? 'Menyimpan…' : 'Simpan Perubahan Cerita'}
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-ink/10 pt-4">
                        <span className="text-xs font-extrabold text-ink-muted">
                          Pilih cerita untuk dilihat hasilnya:
                        </span>
                        {activeClassSummary.assignments.map((assign) => {
                          const story = allCases.find((c) => c.id === assign.caseId);
                          if (!story) return null;
                          const isCurrent = selectedCaseId === story.id;
                          return (
                            <button
                              key={assign.id}
                              type="button"
                              onClick={() => setSelectedCaseId(story.id)}
                              className={cn(
                                'rounded-lg border-2 border-ink px-3 py-1 text-xs font-extrabold transition',
                                isCurrent
                                  ? 'bg-primary text-white'
                                  : 'bg-surface text-ink hover:bg-peach/30',
                              )}
                            >
                              {story.title}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </section>
                ) : null}

                {/* Analitik & Refleksi */}
                {analytics ? (
                  <div className="space-y-6">
                    {/* Ringkasan Angka */}
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-card border-2 border-ink bg-surface p-4 shadow-soft">
                        <p className="text-xs font-extrabold text-ink-muted uppercase">
                          Siswa Bergabung
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-ink">
                          {analytics.totalStudents} siswa
                        </p>
                      </div>
                      <div className="rounded-card border-2 border-ink bg-surface p-4 shadow-soft">
                        <p className="text-xs font-extrabold text-ink-muted uppercase">
                          Sudah Menyelesaikan
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-primary">
                          {analytics.completedStudents} / {analytics.totalStudents} siswa
                        </p>
                      </div>
                      <div className="rounded-card border-2 border-ink bg-peach/45 p-4 shadow-soft">
                        <p className="text-xs font-extrabold text-ink-muted uppercase">
                          Ending Terbanyak
                        </p>
                        <p className="mt-1 text-base font-extrabold text-ink">
                          {topEnding && topEnding.count > 0
                            ? `${topEnding.endingTitle} (${topEnding.percentage}%)`
                            : 'Belum ada data selesai'}
                        </p>
                      </div>
                    </div>

                    {/* Grafik Sebaran Ending + Alur Terbanyak Per Adegan */}
                    <div className="grid gap-6 lg:grid-cols-2">
                      <section className="rounded-card border-2 border-ink bg-surface p-5 shadow-card">
                        <h2 className="text-base font-extrabold text-ink sm:text-lg">
                          Distribusi Ending Kelas
                        </h2>
                        <p className="mt-1 text-xs text-ink-soft">
                          Menampilkan akhir cerita yang paling banyak dicapai murid pada percobaan
                          pertama.
                        </p>

                        {analytics.completedStudents === 0 ? (
                          <p className="mt-6 text-sm font-semibold text-ink-muted">
                            Belum ada siswa yang menyelesaikan cerita ini.
                          </p>
                        ) : (
                          <div className="mt-4 h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={analytics.endingDistribution}
                                layout="vertical"
                                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                                <XAxis type="number" allowDecimals={false} />
                                <YAxis
                                  type="category"
                                  dataKey="endingTitle"
                                  width={130}
                                  tick={{ fontSize: 11, fill: '#18181b', fontWeight: 700 }}
                                />
                                <Tooltip />
                                <Bar dataKey="count" name="Jumlah Siswa" fill="#2563eb" radius={[0, 6, 6, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </section>

                      <section className="rounded-card border-2 border-ink bg-surface p-5 shadow-card">
                        <h2 className="text-base font-extrabold text-ink sm:text-lg">
                          Alur Pilihan Terbanyak Per Adegan
                        </h2>
                        <p className="mt-1 text-xs text-ink-soft">
                          Membantu guru melihat kecenderungan keputusan siswa di setiap
                          persimpangan.
                        </p>

                        <div className="mt-4 max-h-72 space-y-4 overflow-y-auto pr-1">
                          {analytics.sceneChoiceStats.map((sceneStat) => {
                            const maxCount = Math.max(
                              ...sceneStat.choices.map((c) => c.count),
                              0,
                            );
                            return (
                              <div
                                key={sceneStat.sceneId}
                                className="rounded-xl border-2 border-ink/20 bg-canvas p-3"
                              >
                                <p className="text-xs font-extrabold text-ink">
                                  {sceneStat.sceneId} · {sceneStat.sceneTitle}
                                </p>
                                <ul className="mt-2 space-y-1.5">
                                  {sceneStat.choices.map((choice) => {
                                    const isTop = maxCount > 0 && choice.count === maxCount;
                                    return (
                                      <li key={choice.choiceId} className="text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-bold text-ink">
                                            {choice.choiceText}{' '}
                                            {isTop ? (
                                              <span className="ml-1 rounded bg-peach px-1.5 py-0.5 text-[10px] font-extrabold text-ink">
                                                Terbanyak
                                              </span>
                                            ) : null}
                                          </span>
                                          <span className="shrink-0 font-extrabold text-primary tabular-nums">
                                            {choice.count} ({choice.percentage}%)
                                          </span>
                                        </div>
                                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-ink/10">
                                          <div
                                            className={cn(
                                              'h-full',
                                              isTop ? 'bg-primary' : 'bg-ink/40',
                                            )}
                                            style={{ width: `${choice.percentage}%` }}
                                          />
                                        </div>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    </div>

                    {/* Kumpulan Refleksi Akhir Siswa */}
                    <section className="rounded-card border-2 border-ink bg-surface p-5 shadow-card sm:p-6">
                      <h2 className="text-lg font-extrabold text-ink">
                        Kumpulan Refleksi Akhir Siswa ({analytics.studentReflections.length})
                      </h2>
                      <p className="mt-1 text-xs text-ink-soft sm:text-sm">
                        Baca refleksi akhir setiap siswa dan berikan umpan balik langsung.
                      </p>

                      {analytics.studentReflections.length === 0 ? (
                        <p className="mt-5 text-sm font-semibold text-ink-muted">
                          Belum ada refleksi siswa yang terkumpul untuk cerita ini.
                        </p>
                      ) : (
                        <div className="mt-5 space-y-4">
                          {analytics.studentReflections.map((item) => (
                            <article
                              key={item.attemptId}
                              className="rounded-xl border-2 border-ink bg-surface p-4 shadow-soft"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-extrabold text-ink">
                                    {item.studentName}
                                  </span>
                                  <span className="rounded-md border border-ink bg-peach px-2 py-0.5 text-[11px] font-extrabold text-ink">
                                    Ending: {item.endingTitle}
                                  </span>
                                </div>
                                {item.reflection ? (
                                  <span
                                    className={cn(
                                      'rounded-md border border-ink px-2 py-0.5 text-[11px] font-extrabold',
                                      item.reflection.opinionChanged
                                        ? 'bg-primary text-white'
                                        : 'bg-surface text-ink',
                                    )}
                                  >
                                    {item.reflection.opinionChanged
                                      ? 'Pendapat berubah'
                                      : 'Tetap pada pendapat awal'}
                                  </span>
                                ) : null}
                              </div>

                              {item.reflection ? (
                                <div className="mt-3 space-y-2 rounded-lg bg-canvas p-3 text-xs leading-relaxed text-ink-soft sm:text-sm">
                                  <p>
                                    <strong className="text-ink">Alasan refleksi:</strong>{' '}
                                    {item.reflection.changeReason}
                                  </p>
                                  <p>
                                    <strong className="text-ink">Pertimbangan ke depan:</strong>{' '}
                                    {item.reflection.nextConsideration}
                                  </p>
                                </div>
                              ) : (
                                <p className="mt-2 text-xs italic text-ink-muted">
                                  Siswa sudah menamatkan cerita, tetapi belum mengirim paragraf
                                  refleksi akhir.
                                </p>
                              )}

                              {/* Feedback Guru */}
                              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                                <input
                                  type="text"
                                  value={feedbackDrafts[item.attemptId] ?? ''}
                                  onChange={(e) =>
                                    setFeedbackDrafts((prev) => ({
                                      ...prev,
                                      [item.attemptId]: e.target.value,
                                    }))
                                  }
                                  placeholder="Tulis umpan balik untuk siswa ini…"
                                  aria-label={`Umpan balik untuk ${item.studentName}`}
                                  className="flex-1 rounded-lg border-2 border-ink bg-surface px-3 py-2 text-xs text-ink focus:border-primary focus:outline-none sm:text-sm"
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={
                                    savingFeedbackId === item.attemptId ||
                                    (feedbackDrafts[item.attemptId] ?? '').trim().length < 3
                                  }
                                  onClick={() => void handleSaveFeedback(item.attemptId)}
                                >
                                  {savingFeedbackId === item.attemptId
                                    ? 'Menyimpan…'
                                    : item.feedback
                                      ? 'Perbarui Feedback'
                                      : 'Kirim Feedback'}
                                </Button>
                              </div>
                              {savedFeedbackId === item.attemptId ? (
                                <p className="mt-1.5 text-xs font-extrabold text-primary">
                                  Feedback tersimpan!
                                </p>
                              ) : null}
                            </article>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                ) : null}
              </>
            )}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
