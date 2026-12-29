import { useEffect, useRef, useState, type FormEvent } from 'react';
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
import { Button } from '@/components/ui/Button';
import { AlertIcon, ArrowRightIcon, CheckIcon, RefreshIcon } from '@/components/ui/icons';
import {
  getErrorMessage,
  type ClassCaseAnalytics,
  type ClassSummary,
  type StudentCaseStatus,
  type TeacherAccount,
} from '@/data/repository';
import { cn } from '@/lib/cn';
import { isSupabaseConfigured } from '@/lib/supabaseClient';
import { useRepository } from '@/state/repositoryContext';
import type { Case } from '@/types/models';

function buildInviteUrl(joinCode: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${window.location.origin}${base}/gabung?kode=${encodeURIComponent(joinCode)}`;
}

function escapeCsvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function downloadReflectionsCsv(analytics: ClassCaseAnalytics): void {
  const headers = ['Nama Siswa', 'Status', 'Ending Tercapai', 'Sikap Refleksi', 'Refleksi Siswa'];

  const statusLabel: Record<StudentCaseStatus['status'], string> = {
    completed: 'Selesai',
    in_progress: 'Sedang bermain',
    not_started: 'Belum mulai',
  };

  const reflectionByName = new Map(
    analytics.studentReflections.map((item) => [item.studentName.toLowerCase(), item]),
  );

  const rows = analytics.studentStatuses.map((student) => {
    const item = reflectionByName.get(student.studentName.toLowerCase());
    const refl = item?.reflection;
    const reflText = refl
      ? refl.changeReason === refl.nextConsideration
        ? refl.changeReason
        : `${refl.changeReason} | ${refl.nextConsideration}`
      : '';
    const stance = refl
      ? refl.opinionChanged
        ? 'Pendapat berubah / sisi baru'
        : 'Tetap pada pendapat awal'
      : '';
    return [
      student.studentName,
      statusLabel[student.status],
      student.latestEndingTitle ?? '-',
      stance,
      reflText,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = analytics.classroom.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `thinktrail-${slug}-${analytics.storyCase.id}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const STUDENT_STATUS_META: Record<
  StudentCaseStatus['status'],
  { label: string; badgeClass: string }
> = {
  completed: { label: 'Selesai', badgeClass: 'bg-emerald-200 text-ink border-ink' },
  in_progress: { label: 'Sedang bermain', badgeClass: 'bg-peach text-ink border-ink' },
  not_started: { label: 'Belum mulai', badgeClass: 'bg-canvas text-ink-muted border-ink/30' },
};

export function TeacherDashboardPage() {
  const repository = useRepository();
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState<TeacherAccount | null>(null);
  const [allCases, setAllCases] = useState<Case[]>([]);
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [analytics, setAnalytics] = useState<ClassCaseAnalytics | null>(null);
  const [endingFilter, setEndingFilter] = useState<string>('all');

  const selectedClassIdRef = useRef('');
  const selectedCaseIdRef = useRef('');
  useEffect(() => {
    selectedClassIdRef.current = selectedClassId;
    selectedCaseIdRef.current = selectedCaseId;
  }, [selectedClassId, selectedCaseId]);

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

  // Salin kode & tautan undangan
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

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
          classList.find((item) => item.classroom.id === selectedClassIdRef.current) ??
          classList[0];
        if (activeClass) {
          setSelectedClassId(activeClass.classroom.id);
          const assignedIds = activeClass.assignments.map((a) => a.caseId);
          setEditCaseIds(assignedIds);
          setSelectedCaseId(
            assignedIds.includes(selectedCaseIdRef.current)
              ? selectedCaseIdRef.current
              : (assignedIds[0] ?? casesList[0]?.id ?? ''),
          );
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
  }, [repository, navigate, reloadToken]);

  const reloadDashboard = () => {
    setIsLoading(true);
    setLoadError(null);
    setReloadToken((t) => t + 1);
  };

  useEffect(() => {
    if (!selectedClassId || !selectedCaseId) return;

    let active = true;
    repository
      .getClassAnalytics(selectedClassId, selectedCaseId)
      .then((data) => {
        if (!active) return;
        setAnalytics(data);
        setEndingFilter('all');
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

  const handleCopyInviteLink = async (code: string) => {
    try {
      await navigator.clipboard.writeText(buildInviteUrl(code));
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir peramban.
    }
  };

  const activeAnalytics = selectedClassId && selectedCaseId ? analytics : null;
  const activeClassSummary = classes.find((c) => c.classroom.id === selectedClassId);
  const topEnding =
    activeAnalytics && activeAnalytics.endingDistribution.length > 0
      ? [...activeAnalytics.endingDistribution].sort((a, b) => b.count - a.count)[0]
      : null;

  const filteredReflections = activeAnalytics
    ? endingFilter === 'all'
      ? activeAnalytics.studentReflections
      : activeAnalytics.studentReflections.filter((item) => item.endingId === endingFilter)
    : [];

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
        {isLoading ? (
          <div className="rounded-panel border-2 border-ink bg-surface px-6 py-16 text-center shadow-card">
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
          <div className="space-y-8">
            {/* Header Guru */}
            <section className="flex flex-col gap-5 rounded-panel border-2 border-ink bg-surface p-6 shadow-card lg:flex-row lg:items-center lg:justify-between lg:p-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
                    Dashboard Guru · {teacher?.displayName}
                  </p>
                  <span
                    className={cn(
                      'rounded-full border border-ink px-2 py-0.5 text-[10px] font-extrabold uppercase',
                      isSupabaseConfigured ? 'bg-emerald-200 text-ink' : 'bg-peach text-ink',
                    )}
                  >
                    {isSupabaseConfigured ? 'Supabase Aktif' : 'Mode Lokal'}
                  </span>
                </div>
                <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Pantau Kelas &amp; Diskusi
                </h1>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <Button
                  type="button"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => setShowCreateForm((prev) => !prev)}
                >
                  {showCreateForm ? 'Tutup Form' : '+ Buat Kelas'}
                </Button>
                <Button type="button" variant="ghost" size="sm" className="w-full sm:w-auto" onClick={handleLogout}>
                  Keluar
                </Button>
              </div>
            </section>

            {/* Form Buat Kelas Baru */}
            {showCreateForm ? (
              <section className="rounded-panel border-2 border-ink bg-peach/25 p-6 shadow-card sm:p-8">
                <h2 className="text-lg font-extrabold text-ink">Buat Kelas Baru</h2>
                <form onSubmit={handleCreateClass} className="mt-5 space-y-5">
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
                    <p className="text-xs font-extrabold text-ink">Pilih Cerita Aktif</p>
                    <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
                              'flex cursor-pointer items-start gap-2.5 rounded-xl border-2 border-ink p-3.5 text-left transition',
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

                  <Button type="submit" size="md" disabled={isCreating} className="w-full sm:w-auto">
                    {isCreating ? 'Membuat kelas…' : 'Simpan & Buat Kode'}
                    <ArrowRightIcon className="size-4" />
                  </Button>
                </form>
              </section>
            ) : null}

            {/* Pilihan Kelas */}
            {classes.length === 0 ? (
              <div className="rounded-panel border-2 border-ink bg-surface p-10 text-center shadow-card">
                <p className="text-sm font-bold text-ink-soft">
                  Belum ada kelas. Klik “+ Buat Kelas” untuk memulai.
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
                          'cursor-pointer rounded-xl border-2 border-ink px-4 py-2 text-xs font-extrabold transition sm:text-sm',
                          active
                            ? 'bg-peach text-ink shadow-soft'
                            : 'bg-surface text-ink-soft hover:bg-peach/20',
                        )}
                      >
                        {item.classroom.name} · {item.classroom.joinCode}
                      </button>
                    );
                  })}
                </div>

                {/* Info Kelas Terpilih */}
                {activeClassSummary ? (
                  <section className="rounded-panel border-2 border-ink bg-surface p-6 shadow-soft sm:p-7">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <p className="text-[11px] font-extrabold tracking-[0.14em] text-ink-muted uppercase">
                          Kode Kelas
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2.5">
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
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              void handleCopyInviteLink(activeClassSummary.classroom.joinCode)
                            }
                          >
                            {copiedLink ? 'Tautan tersalin!' : 'Salin Link'}
                          </Button>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="w-full shrink-0 sm:w-auto"
                        onClick={() => setEditingCases((prev) => !prev)}
                      >
                        {editingCases ? 'Batal' : 'Atur Cerita'}
                      </Button>
                    </div>

                    {editingCases ? (
                      <div className="mt-5 border-t-2 border-ink/10 pt-5">
                        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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
                                  'flex cursor-pointer items-center gap-2 rounded-xl border-2 border-ink px-3.5 py-2.5 text-left text-xs font-bold',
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
                          className="mt-4"
                          disabled={isUpdatingCases || editCaseIds.length === 0}
                          onClick={() => void handleSaveClassCases()}
                        >
                          {isUpdatingCases ? 'Menyimpan…' : 'Simpan Cerita'}
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-ink/10 pt-5">
                        <span className="mr-1 text-xs font-extrabold text-ink-muted">Cerita:</span>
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
                                'cursor-pointer rounded-full border-2 border-ink px-3.5 py-1 text-xs font-extrabold transition',
                                isCurrent
                                  ? 'bg-primary text-white shadow-[2px_2px_0_#18181B]'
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

                {/* Analitik & Bahan Diskusi */}
                {activeAnalytics ? (
                  <div className="space-y-8">
                    {/* Ringkasan Angka */}
                    <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
                      <div className="rounded-panel border-2 border-ink bg-surface p-5 shadow-soft">
                        <p className="text-[11px] font-extrabold tracking-wide text-ink-muted uppercase">
                          Siswa
                        </p>
                        <p className="mt-1.5 text-3xl font-extrabold text-ink">
                          {activeAnalytics.totalStudents}
                        </p>
                      </div>
                      <div className="rounded-panel border-2 border-ink bg-surface p-5 shadow-soft">
                        <p className="text-[11px] font-extrabold tracking-wide text-ink-muted uppercase">
                          Selesai
                        </p>
                        <p className="mt-1.5 text-3xl font-extrabold text-primary">
                          {activeAnalytics.completedStudents} / {activeAnalytics.totalStudents}
                        </p>
                      </div>
                      <div className="rounded-panel border-2 border-ink bg-peach/45 p-5 shadow-soft">
                        <p className="text-[11px] font-extrabold tracking-wide text-ink-muted uppercase">
                          Ending Terbanyak
                        </p>
                        <p className="mt-1.5 text-base font-extrabold text-ink">
                          {topEnding && topEnding.count > 0
                            ? `${topEnding.endingTitle} (${topEnding.percentage}%)`
                            : 'Belum ada'}
                        </p>
                      </div>
                    </div>

                    {/* Progres Setiap Siswa (Kartu di HP, Tabel di md+) */}
                    <section className="rounded-panel border-2 border-ink bg-surface p-6 shadow-card sm:p-7">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-lg font-extrabold text-ink">
                          Progres Siswa ({activeAnalytics.studentStatuses.length})
                        </h2>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className="w-full sm:w-auto"
                          disabled={activeAnalytics.studentStatuses.length === 0}
                          onClick={() => downloadReflectionsCsv(activeAnalytics)}
                        >
                          Ekspor CSV
                        </Button>
                      </div>

                      {activeAnalytics.studentStatuses.length === 0 ? (
                        <p className="mt-4 text-sm font-semibold text-ink-muted">
                          Belum ada siswa bergabung.
                        </p>
                      ) : (
                        <>
                          {/* Tampilan kartu responsif untuk layar HP */}
                          <ul className="mt-5 grid gap-3 md:hidden">
                            {activeAnalytics.studentStatuses.map((student) => {
                              const meta = STUDENT_STATUS_META[student.status];
                              return (
                                <li
                                  key={student.studentId}
                                  className="rounded-card border-2 border-ink/20 bg-canvas p-4"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="font-extrabold text-ink">{student.studentName}</p>
                                    <span
                                      className={cn(
                                        'rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold',
                                        meta.badgeClass,
                                      )}
                                    >
                                      {meta.label}
                                    </span>
                                  </div>
                                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-ink-soft">
                                    <span>
                                      Ending: {student.discoveredEndings}/{student.totalEndings}
                                    </span>
                                    <span>
                                      Refleksi:{' '}
                                      {student.hasReflection ? (
                                        <strong className="text-emerald-700">✓ Sudah</strong>
                                      ) : (
                                        'Belum'
                                      )}
                                    </span>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>

                          {/* Tabel lapang untuk tablet & desktop */}
                          <div className="mt-5 hidden overflow-x-auto md:block">
                            <table className="w-full border-collapse text-left text-sm">
                              <thead>
                                <tr className="border-b-2 border-ink/20 text-xs font-extrabold text-ink-muted uppercase">
                                  <th className="py-3 pr-4">Nama Siswa</th>
                                  <th className="py-3 px-4">Status</th>
                                  <th className="py-3 px-4">Ending</th>
                                  <th className="py-3 pl-4">Refleksi</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-ink/10">
                                {activeAnalytics.studentStatuses.map((student) => {
                                  const meta = STUDENT_STATUS_META[student.status];
                                  return (
                                    <tr key={student.studentId}>
                                      <td className="py-3.5 pr-4 font-extrabold text-ink">
                                        {student.studentName}
                                      </td>
                                      <td className="py-3.5 px-4">
                                        <span
                                          className={cn(
                                            'inline-flex rounded-full border px-3 py-0.5 text-xs font-extrabold',
                                            meta.badgeClass,
                                          )}
                                        >
                                          {meta.label}
                                        </span>
                                      </td>
                                      <td className="py-3.5 px-4 font-semibold text-ink-soft tabular-nums">
                                        {student.discoveredEndings}/{student.totalEndings}
                                        {student.latestEndingTitle ? (
                                          <span className="ml-2 text-xs text-ink-muted">
                                            · {student.latestEndingTitle}
                                          </span>
                                        ) : null}
                                      </td>
                                      <td className="py-3.5 pl-4 font-bold">
                                        {student.hasReflection ? (
                                          <span className="text-emerald-700">✓ Sudah</span>
                                        ) : (
                                          <span className="text-ink-muted">Belum</span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </section>

                    {/* Grafik Sebaran Ending + Alur Terbanyak Per Adegan */}
                    <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
                      <section className="min-w-0 rounded-panel border-2 border-ink bg-surface p-6 shadow-card sm:p-7">
                        <h2 className="text-lg font-extrabold text-ink">Distribusi Ending</h2>

                        {activeAnalytics.completedStudents === 0 ? (
                          <p className="mt-6 text-sm font-semibold text-ink-muted">
                            Belum ada siswa yang selesai.
                          </p>
                        ) : (
                          <div className="mt-5 h-64 w-full min-w-0">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={activeAnalytics.endingDistribution}
                                layout="vertical"
                                margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                                <XAxis type="number" allowDecimals={false} />
                                <YAxis
                                  type="category"
                                  dataKey="endingTitle"
                                  width={110}
                                  tick={{ fontSize: 11, fill: '#18181b', fontWeight: 700 }}
                                />
                                <Tooltip />
                                <Bar
                                  dataKey="count"
                                  name="Jumlah Siswa"
                                  fill="#2563eb"
                                  radius={[0, 6, 6, 0]}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </section>

                      <section className="min-w-0 rounded-panel border-2 border-ink bg-surface p-6 shadow-card sm:p-7">
                        <h2 className="text-lg font-extrabold text-ink">Pilihan per Adegan</h2>

                        <div className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
                          {activeAnalytics.sceneChoiceStats.map((sceneStat) => {
                            const maxCount = Math.max(
                              ...sceneStat.choices.map((c) => c.count),
                              0,
                            );
                            return (
                              <div
                                key={sceneStat.sceneId}
                                className="rounded-card border-2 border-ink/15 bg-canvas p-4"
                              >
                                <p className="text-xs font-extrabold text-ink">
                                  {sceneStat.sceneId} · {sceneStat.sceneTitle}
                                </p>
                                <ul className="mt-2.5 space-y-2">
                                  {sceneStat.choices.map((choice) => {
                                    const isTop = maxCount > 0 && choice.count === maxCount;
                                    return (
                                      <li key={choice.choiceId} className="text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="min-w-0 font-bold text-ink">
                                            {choice.choiceText}
                                          </span>
                                          <span className="shrink-0 font-extrabold text-primary tabular-nums">
                                            {choice.count} ({choice.percentage}%)
                                          </span>
                                        </div>
                                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-ink/10">
                                          <div
                                            className={cn(
                                              'h-full',
                                              isTop ? 'bg-primary' : 'bg-ink/35',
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

                    {/* Refleksi Siswa (untuk bahan diskusi langsung di kelas) */}
                    <section className="rounded-panel border-2 border-ink bg-surface p-6 shadow-card sm:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-lg font-extrabold text-ink">
                          Refleksi Siswa ({filteredReflections.length})
                        </h2>
                        <span className="text-xs font-semibold text-ink-muted">
                          Bahan diskusi bersama di kelas
                        </span>
                      </div>

                      {/* Filter per Ending */}
                      {activeAnalytics.studentReflections.length > 0 ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setEndingFilter('all')}
                            className={cn(
                              'cursor-pointer rounded-full border-2 px-3 py-1 text-xs font-extrabold transition',
                              endingFilter === 'all'
                                ? 'border-ink bg-ink text-white'
                                : 'border-ink/25 bg-canvas text-ink-soft hover:border-ink',
                            )}
                          >
                            Semua ({activeAnalytics.studentReflections.length})
                          </button>
                          {activeAnalytics.endingDistribution
                            .filter((e) => e.count > 0)
                            .map((endingStat) => (
                              <button
                                key={endingStat.endingId}
                                type="button"
                                onClick={() => setEndingFilter(endingStat.endingId)}
                                className={cn(
                                  'cursor-pointer rounded-full border-2 px-3 py-1 text-xs font-extrabold transition',
                                  endingFilter === endingStat.endingId
                                    ? 'border-ink bg-peach text-ink shadow-[2px_2px_0_#18181B]'
                                    : 'border-ink/25 bg-canvas text-ink-soft hover:border-ink',
                                )}
                              >
                                {endingStat.endingTitle} ({endingStat.count})
                              </button>
                            ))}
                        </div>
                      ) : null}

                      {filteredReflections.length === 0 ? (
                        <p className="mt-5 text-sm font-semibold text-ink-muted">
                          Belum ada refleksi pada filter ini.
                        </p>
                      ) : (
                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                          {filteredReflections.map((item) => {
                            const isDuplicateReflection =
                              item.reflection &&
                              item.reflection.changeReason.trim() ===
                                item.reflection.nextConsideration.trim();

                            return (
                              <article
                                key={item.attemptId}
                                className="flex flex-col rounded-card border-2 border-ink bg-canvas p-5 shadow-soft"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-sm font-extrabold text-ink">
                                    {item.studentName}
                                  </span>
                                  <span className="rounded-full border border-ink bg-peach px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                                    {item.endingTitle}
                                  </span>
                                </div>

                                {item.reflection ? (
                                  isDuplicateReflection ? (
                                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                                      {item.reflection.changeReason}
                                    </p>
                                  ) : (
                                    <div className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
                                      <p>{item.reflection.changeReason}</p>
                                      <p className="text-xs text-ink-muted">
                                        {item.reflection.nextConsideration}
                                      </p>
                                    </div>
                                  )
                                ) : (
                                  <p className="mt-3 text-xs italic text-ink-muted">
                                    Belum menulis refleksi.
                                  </p>
                                )}

                                {item.reflection ? (
                                  <p className="mt-auto pt-3 text-[11px] font-extrabold text-primary">
                                    {item.reflection.opinionChanged
                                      ? '• Ingin coba / melihat sisi baru'
                                      : '• Yakin dengan pilihannya'}
                                  </p>
                                ) : null}
                              </article>
                            );
                          })}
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
