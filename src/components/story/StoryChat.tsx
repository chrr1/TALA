import { useState, type RefObject } from 'react';
import {
  ChatConsequence,
  ChatSceneOpening,
  ChatUserReply,
} from '@/components/story/ChatMessages';
import { ReplyOption } from '@/components/story/ReplyOption';
import { Button } from '@/components/ui/Button';
import { AlertIcon, RefreshIcon } from '@/components/ui/icons';
import { getErrorMessage } from '@/data/repository';
import { buildAnsweredTurns, buildAutoReason, rotateChoices } from '@/lib/storyChat';
import type { Answer, Case, Choice, Scene } from '@/types/models';

interface StoryChatProps {
  storyCase: Case;
  scene: Scene;
  choices: Choice[];
  stepNumber: number;
  answers: Answer[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  onSubmit: (choiceId: string, reason: string) => Promise<void>;
  onReload: () => void;
}

/**
 * Pemutar cerita bergaya percakapan: riwayat jawaban tampil sebagai obrolan,
 * lalu pilihan balasan baru muncul di ujung percakapan untuk giliran saat ini.
 */
export function StoryChat({
  storyCase,
  scene,
  choices,
  stepNumber,
  answers,
  headingRef,
  onSubmit,
  onReload,
}: StoryChatProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const turns = buildAnsweredTurns(storyCase, answers);
  const displayedChoices = rotateChoices(choices, scene.id, stepNumber);
  const participants = Array.from(
    new Set([
      ...(scene.groupMessages?.map((m) => m.sender) ?? [scene.speakerName?.trim() || 'Tala']),
      'Kamu',
    ]),
  );

  const handleSelect = async (choice: Choice) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await onSubmit(choice.id, buildAutoReason(choice));
    } catch (error) {
      setSubmitError(getErrorMessage(error));
      setIsSubmitting(false);
    }
  };

  return (
    <article className="overflow-hidden rounded-panel border-2 border-ink bg-surface shadow-card">
      <header className="border-b-2 border-ink bg-peach/30 px-5 py-4 sm:px-7 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
            Grup Diskusi · {storyCase.category}
          </p>
          <span className="rounded-lg border-2 border-ink bg-surface px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
            {participants.join(', ')}
          </span>
        </div>
        <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
          {storyCase.title}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
          Baca obrolan teman-temanmu di grup, lalu balas sesuai sudut pandangmu.
        </p>
      </header>

      <div className="px-4 py-6 sm:px-7 sm:py-8">
        <ol className="space-y-7 sm:space-y-8">
          {turns.map((turn, index) => (
            <li key={turn.answer.id} className="space-y-4 sm:space-y-5">
              <ChatSceneOpening scene={turn.scene} sceneNumber={index + 1} />
              {turn.choice ? <ChatUserReply text={turn.choice.text} /> : null}
              {turn.choice?.consequence ? (
                <ChatConsequence consequence={turn.choice.consequence} />
              ) : null}
            </li>
          ))}

          <li
            key={`current-${scene.id}`}
            data-chat-turn
            className="animate-rise scroll-mt-28 space-y-4 sm:space-y-5"
          >
            <ChatSceneOpening
              scene={scene}
              sceneNumber={stepNumber}
              isCurrent
              headingRef={headingRef}
              mood="thinking"
            />
          </li>
        </ol>
      </div>

      <footer className="border-t-2 border-ink/10 bg-canvas px-4 py-5 sm:px-7 sm:py-6">
        <div className="max-w-2xl">
          <p className="text-base font-extrabold text-ink sm:text-lg">Pilih balasanmu</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Ketuk satu balasan untuk langsung mengirimnya. Pilihan yang sudah terkirim tidak bisa
            diubah.
          </p>
        </div>

        <div className="mt-4 grid gap-3">
          {displayedChoices.map((choice) => (
            <ReplyOption
              key={choice.id}
              text={choice.text}
              description={choice.description}
              disabled={isSubmitting}
              onSelect={() => void handleSelect(choice)}
            />
          ))}
        </div>

        {isSubmitting ? (
          <p role="status" className="mt-3 text-sm font-semibold text-ink-soft">
            Mengirim balasan…
          </p>
        ) : null}

        {submitError ? (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border-2 border-danger bg-danger-soft px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p role="alert" className="flex items-start gap-2 text-sm font-semibold text-danger">
              <AlertIcon className="mt-0.5 size-4 shrink-0" />
              {submitError}
            </p>
            <Button variant="secondary" size="sm" onClick={onReload} className="shrink-0">
              <RefreshIcon className="size-4" />
              Muat ulang progres
            </Button>
          </div>
        ) : null}
      </footer>
    </article>
  );
}
