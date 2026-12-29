import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useParams } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { StoryChat } from '@/components/story/StoryChat';
import { StoryEnding } from '@/components/story/StoryEnding';
import { StoryIntro } from '@/components/story/StoryIntro';
import { Button, ButtonLink } from '@/components/ui/Button';
import { RefreshIcon } from '@/components/ui/icons';
import { getErrorMessage, type SubmitAnswerResult } from '@/data/repository';
import { findEnding, findScene, getAvailableChoices } from '@/engine/storyEngine';
import { unlockAudio } from '@/lib/chatAudio';
import { storyBgm } from '@/lib/chatBgm';
import { useRepository } from '@/state/repositoryContext';
import type { Answer, Attempt, Case, Reflection } from '@/types/models';

type PlayerState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'not-found' }
  | { status: 'intro'; storyCase: Case }
  | { status: 'playing'; storyCase: Case; attempt: Attempt; answers: Answer[] }
  | { status: 'completed'; storyCase: Case; attempt: Attempt; answers: Answer[] };

/** Mengikat pemuat ke `caseId` agar berpindah kasus selalu memulai pemuatan bersih. */
export function StoryPlayerPage() {
  const { caseId = '' } = useParams();
  return <StoryPlayer key={caseId} caseId={caseId} />;
}

interface StoryPlayerProps {
  caseId: string;
}

function StoryPlayer({ caseId }: StoryPlayerProps) {
  const repository = useRepository();
  const [player, setPlayer] = useState<PlayerState>({ status: 'loading' });
  const [loadToken, setLoadToken] = useState(0);
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [discoveredEndingIds, setDiscoveredEndingIds] = useState<string[]>([]);
  const [newlyUnlockedEndingId, setNewlyUnlockedEndingId] = useState<string | null>(null);

  const requestIdRef = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastFocusKeyRef = useRef<string | null>(null);

  // Muat kasus, permainan aktif, dan jawaban yang sudah tersimpan.
  useEffect(() => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    const load = async () => {
      try {
        const storyCase = await repository.getCaseById(caseId);
        if (requestId !== requestIdRef.current) return;
        if (!storyCase) {
          setPlayer({ status: 'not-found' });
          return;
        }

        const [active, latest, progressList] = await Promise.all([
          repository.getActiveAttempt(caseId),
          repository.getLatestAttempt(caseId),
          repository.listCaseProgress([caseId]),
        ]);
        if (requestId !== requestIdRef.current) return;

        setDiscoveredEndingIds(progressList[0]?.discoveredEndingIds ?? []);
        setNewlyUnlockedEndingId(null);

        if (active) {
          const answers = await repository.listAnswers(active.id);
          if (requestId !== requestIdRef.current) return;
          setPlayer({ status: 'playing', storyCase, attempt: active, answers });
          return;
        }

        if (latest && latest.status === 'completed') {
          const answers = await repository.listAnswers(latest.id);
          if (requestId !== requestIdRef.current) return;
          setPlayer({ status: 'completed', storyCase, attempt: latest, answers });
          return;
        }

        setPlayer({ status: 'intro', storyCase });
      } catch (error) {
        if (requestId !== requestIdRef.current) return;
        setPlayer({ status: 'error', message: getErrorMessage(error) });
      }
    };

    void load();

    return () => {
      if (requestIdRef.current === requestId) {
        requestIdRef.current += 1;
      }
    };
  }, [repository, caseId, loadToken]);

  // Pindahkan fokus ke judul adegan/ending baru agar pembaca layar langsung membacanya.
  const focusKey =
    player.status === 'playing'
      ? `scene:${player.attempt.id}:${player.attempt.currentSceneId}`
      : player.status === 'completed' && player.attempt.endingId
        ? `ending:${player.attempt.id}:${player.attempt.endingId}`
        : null;

  useEffect(() => {
    if (!focusKey || !headingRef.current) return;
    if (lastFocusKeyRef.current === focusKey) return;
    lastFocusKeyRef.current = focusKey;

    headingRef.current.focus({ preventScroll: true });
  }, [focusKey]);

  // Putar BGM khas cerita secara berkelanjutan selama bermain & melembut saat ending.
  const activeBgmCaseId =
    player.status === 'playing' || player.status === 'completed' ? player.storyCase.id : null;
  const isCalmBgm = player.status === 'completed';

  useEffect(() => {
    if (!activeBgmCaseId) {
      storyBgm.stop();
      return;
    }
    storyBgm.start(activeBgmCaseId, { calm: isCalmBgm });

    // Di HP (iOS Safari / Chrome Android), AudioContext harus di-resume langsung
    // di dalam sentuhan/klik pengguna pertama jika sebelumnya terblokir autoplay.
    const handleGestureUnlock = () => {
      unlockAudio();
      storyBgm.unlock();
    };
    window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
    window.addEventListener('keydown', handleGestureUnlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGestureUnlock);
      window.removeEventListener('keydown', handleGestureUnlock);
    };
  }, [activeBgmCaseId, isCalmBgm]);

  useEffect(() => {
    return () => storyBgm.stop();
  }, []);

  const handleReload = () => {
    lastFocusKeyRef.current = null;
    setStartError(null);
    setPlayer({ status: 'loading' });
    setLoadToken((token) => token + 1);
  };

  const handleStart = async () => {
    if ((player.status !== 'intro' && player.status !== 'completed') || isStarting) return;
    unlockAudio();
    storyBgm.unlock();
    const { storyCase } = player;
    setIsStarting(true);
    setStartError(null);

    try {
      const attempt = await repository.startAttempt(caseId);
      const answers = await repository.listAnswers(attempt.id);
      setNewlyUnlockedEndingId(null);
      setPlayer({ status: 'playing', storyCase, attempt, answers });
    } catch (error) {
      setStartError(getErrorMessage(error));
    } finally {
      setIsStarting(false);
    }
  };

  const handleSubmitAnswer = async (choiceId: string, reason: string): Promise<void> => {
    if (player.status !== 'playing') return;
    const { attempt, storyCase, answers } = player;

    const result: SubmitAnswerResult = await repository.submitAnswer({
      attemptId: attempt.id,
      sceneId: attempt.currentSceneId,
      choiceId,
      reason,
    });

    if (result.attempt.status === 'completed') {
      const reachedId = result.attempt.endingId;
      if (reachedId) {
        setNewlyUnlockedEndingId(
          discoveredEndingIds.includes(reachedId) ? null : reachedId,
        );
        setDiscoveredEndingIds((prev) => (prev.includes(reachedId) ? prev : [...prev, reachedId]));
      }
      setPlayer({
        status: 'completed',
        storyCase,
        attempt: result.attempt,
        answers: [...answers, result.answer],
      });
      return;
    }

    setPlayer({
      status: 'playing',
      storyCase,
      attempt: result.attempt,
      answers: [...answers, result.answer],
    });
  };

  const handleSaveReflection = async (reflection: Reflection): Promise<void> => {
    if (player.status !== 'completed') return;
    const updatedAttempt = await repository.saveReflection(player.attempt.id, reflection);
    setPlayer({ ...player, attempt: updatedAttempt });
  };

  if (player.status === 'loading') {
    return (
      <SiteLayout>
        <PlayerLoading />
      </SiteLayout>
    );
  }

  if (player.status === 'error') {
    return (
      <SiteLayout>
        <PlayerMessage title="Cerita belum bisa dimuat" description={player.message}>
          <Button onClick={handleReload}>
            <RefreshIcon className="size-4" />
            Coba lagi
          </Button>
          <ButtonLink to="/" variant="secondary">
            Kembali ke beranda
          </ButtonLink>
        </PlayerMessage>
      </SiteLayout>
    );
  }

  if (player.status === 'not-found') {
    return (
      <SiteLayout>
        <PlayerMessage
          title="Kasus tidak ditemukan"
          description="Kasus yang kamu cari tidak tersedia atau alamatnya keliru. Pilih kasus lain dari beranda untuk mulai bermain."
        >
          <ButtonLink to="/#kasus">Lihat daftar kasus</ButtonLink>
          <ButtonLink to="/" variant="secondary">
            Kembali ke beranda
          </ButtonLink>
        </PlayerMessage>
      </SiteLayout>
    );
  }

  if (player.status === 'intro') {
    return (
      <SiteLayout>
        <StoryIntro
          storyCase={player.storyCase}
          discoveredEndingIds={discoveredEndingIds}
          isStarting={isStarting}
          startError={startError}
          onStart={handleStart}
        />
      </SiteLayout>
    );
  }

  if (player.status === 'completed') {
    const ending = player.attempt.endingId
      ? findEnding(player.storyCase, player.attempt.endingId)
      : undefined;

    if (!ending) {
      return (
        <SiteLayout>
          <PlayerMessage
            title="Akhir cerita tidak ditemukan"
            description="Data akhir cerita untuk permainan ini tidak lengkap. Kembali ke beranda untuk membuka kasus ini lagi."
          >
            <ButtonLink to="/">Kembali ke beranda</ButtonLink>
          </PlayerMessage>
        </SiteLayout>
      );
    }

    // Mode ending layar penuh: tanpa navbar, tanpa footer, tanpa panel dua aktor.
    return (
      <main id="konten-utama" tabIndex={-1} className="h-dvh w-full overflow-hidden outline-none">
        <StoryEnding
          storyCase={player.storyCase}
          ending={ending}
          attempt={player.attempt}
          answers={player.answers}
          discoveredEndingIds={discoveredEndingIds}
          newlyUnlockedId={newlyUnlockedEndingId}
          headingRef={headingRef}
          isStarting={isStarting}
          startError={startError}
          onSaveReflection={handleSaveReflection}
          onReplay={handleStart}
        />
      </main>
    );
  }

  // Status bermain.
  const { storyCase, attempt, answers } = player;
  const scene = findScene(storyCase, attempt.currentSceneId);
  const choices = getAvailableChoices(storyCase, attempt.currentSceneId, attempt.flags);
  const stepNumber = answers.length + 1;

  if (!scene || choices.length === 0) {
    return (
      <SiteLayout>
        <PlayerMessage
          title="Adegan tidak dapat ditampilkan"
          description="Data cerita pada posisi ini tidak lengkap. Muat ulang progres atau kembali ke beranda untuk mencoba lagi."
        >
          <Button onClick={handleReload}>
            <RefreshIcon className="size-4" />
            Muat ulang progres
          </Button>
          <ButtonLink to="/" variant="secondary">
            Kembali ke beranda
          </ButtonLink>
        </PlayerMessage>
      </SiteLayout>
    );
  }

  // Mode bermain layar penuh: tanpa navbar, tanpa footer, tanpa panel dua aktor.
  return (
    <main id="konten-utama" tabIndex={-1} className="h-dvh w-full overflow-hidden outline-none">
      <StoryChat
        key={`${attempt.id}:${scene.id}`}
        storyCase={storyCase}
        scene={scene}
        choices={choices}
        stepNumber={stepNumber}
        answers={answers}
        discoveredEndingIds={discoveredEndingIds}
        headingRef={headingRef}
        onSubmit={handleSubmitAnswer}
        onReload={handleReload}
      />
    </main>
  );
}

function PlayerLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto grid w-full max-w-2xl place-items-center px-4 py-20 sm:px-6"
    >
      <div className="rounded-panel border-2 border-ink bg-surface px-8 py-10 text-center shadow-card">
        <span
          aria-hidden="true"
          className="mx-auto block size-9 animate-spin rounded-full border-4 border-primary-soft border-t-primary"
        />
        <p className="mt-4 text-sm font-semibold text-ink-soft">Menyiapkan cerita…</p>
      </div>
    </div>
  );
}

interface PlayerMessageProps {
  title: string;
  description: string;
  children: ReactNode;
}

function PlayerMessage({ title, description, children }: PlayerMessageProps) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="rounded-panel border-2 border-ink bg-surface p-7 text-center shadow-card sm:p-10">
        <span className="inline-flex rounded-lg border-2 border-ink bg-peach px-4 py-1.5 text-xs font-extrabold text-ink">
          TALA
        </span>
        <h1 className="text-title mt-4 font-extrabold text-ink sm:text-4xl">{title}</h1>
        <p role="alert" className="mt-3 text-base leading-relaxed text-ink-soft">
          {description}
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          {children}
        </div>
      </div>
    </div>
  );
}
