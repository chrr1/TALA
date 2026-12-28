import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useParams } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { ConsequenceBanner } from '@/components/story/ConsequenceBanner';
import { SceneForm } from '@/components/story/SceneForm';
import { StoryEnding } from '@/components/story/StoryEnding';
import { StoryIntro } from '@/components/story/StoryIntro';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { ArrowLeftIcon, FlagIcon, RefreshIcon } from '@/components/ui/icons';
import { getErrorMessage, type SubmitAnswerResult } from '@/data/repository';
import { findEnding, findScene, getAvailableChoices } from '@/engine/storyEngine';
import { useRepository } from '@/state/repositoryContext';
import type { Answer, Attempt, Case, Reflection } from '@/types/models';

type PlayerState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'not-found' }
  | { status: 'intro'; storyCase: Case }
  | { status: 'playing'; storyCase: Case; attempt: Attempt; answers: Answer[] }
  | { status: 'completed'; storyCase: Case; attempt: Attempt; answers: Answer[] };

function findLastConsequence(
  storyCase: Case,
  answers: Answer[],
): { text: string; consequence?: string } | null {
  const lastAnswer = answers[answers.length - 1];
  if (!lastAnswer) return null;
  const scene = findScene(storyCase, lastAnswer.sceneId);
  const choice = scene?.choices.find((item) => item.id === lastAnswer.choiceId);
  if (!choice) return null;
  return { text: choice.text, consequence: choice.consequence };
}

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
  const [isReasonReady, setIsReasonReady] = useState(false);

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

        const [active, latest] = await Promise.all([
          repository.getActiveAttempt(caseId),
          repository.getLatestAttempt(caseId),
        ]);
        if (requestId !== requestIdRef.current) return;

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
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [focusKey]);

  const handleReload = () => {
    lastFocusKeyRef.current = null;
    setStartError(null);
    setPlayer({ status: 'loading' });
    setLoadToken((token) => token + 1);
  };

  const handleStart = async () => {
    if ((player.status !== 'intro' && player.status !== 'completed') || isStarting) return;
    const { storyCase } = player;
    setIsStarting(true);
    setStartError(null);

    try {
      const attempt = await repository.startAttempt(caseId);
      const answers = await repository.listAnswers(attempt.id);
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
    setIsReasonReady(false);

    if (result.attempt.status === 'completed') {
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

    return (
      <SiteLayout>
        <StoryEnding
          storyCase={player.storyCase}
          ending={ending}
          attempt={player.attempt}
          answers={player.answers}
          headingRef={headingRef}
          isStarting={isStarting}
          startError={startError}
          onSaveReflection={handleSaveReflection}
          onReplay={handleStart}
        />
      </SiteLayout>
    );
  }

  // Status bermain.
  const { storyCase, attempt, answers } = player;
  const scene = findScene(storyCase, attempt.currentSceneId);
  const choices = getAvailableChoices(storyCase, attempt.currentSceneId, attempt.flags);
  const lastConsequence = findLastConsequence(storyCase, answers);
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

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-4xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <ButtonLink to="/" variant="secondary" size="sm">
            <ArrowLeftIcon className="size-4" />
            Beranda
          </ButtonLink>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-semibold text-ink-soft sm:inline">
              {storyCase.title}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-peach px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-soft">
              <FlagIcon className="size-3.5" />
              Langkah {stepNumber}
            </span>
          </div>
        </div>

        <article className="rounded-panel border-2 border-ink bg-surface p-4 shadow-card sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-xs font-extrabold tracking-[0.18em] text-primary uppercase">
              {storyCase.category}
            </p>
            <span className="text-xs font-extrabold text-ink-muted">
              Adegan {stepNumber}
            </span>
          </div>

          {/* Kotak paragraf pembuka singkat */}
          <div className="mt-4 rounded-card border-2 border-ink bg-surface p-5 sm:p-6">
            <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
              Situasi awal
            </p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="mt-1 text-xl font-extrabold tracking-tight text-ink outline-none sm:text-2xl"
            >
              {scene.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              {scene.content}
            </p>
          </div>

          {lastConsequence ? (
            <ConsequenceBanner
              choiceText={lastConsequence.text}
              consequence={lastConsequence.consequence}
            />
          ) : null}

          {/* Panggung percakapan Aktor 1 (NPC) di tengah */}
          <div className="mt-5 flex flex-col items-center rounded-card border-2 border-ink bg-surface px-5 py-6 text-center shadow-soft sm:py-7">
            <div className="grid size-28 place-items-center rounded-card border-2 border-ink bg-surface p-2.5 shadow-soft sm:size-36">
              <Mascot
                mood={isReasonReady ? 'encouraging' : 'thinking'}
                size="lg"
                className="animate-float size-22 sm:size-28"
              />
            </div>
            <span className="mt-3 inline-flex items-center rounded-md border-2 border-ink bg-peach px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-ink uppercase">
              Aktor 1 · {scene.speakerName ?? 'Tala'}
            </span>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed font-bold text-ink sm:text-base">
              “{scene.speakerPrompt ?? 'Menurutmu, langkah apa yang paling tepat kamu ambil di situasi ini?'}”
            </p>
          </div>

          <div>
            <SceneForm
              key={`${attempt.id}:${scene.id}`}
              choices={choices}
              onReasonReadyChange={setIsReasonReady}
              onSubmit={handleSubmitAnswer}
              onReload={handleReload}
            />
          </div>
        </article>
      </div>
    </SiteLayout>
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
          ThinkTrail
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
