import { useRef, useState, type FormEvent } from 'react';
import { ChoiceOption } from '@/components/story/ChoiceOption';
import { Button } from '@/components/ui/Button';
import { AlertIcon, ArrowRightIcon, CheckIcon, InfoIcon, RefreshIcon } from '@/components/ui/icons';
import { getErrorMessage } from '@/data/repository';
import { cn } from '@/lib/cn';
import type { Choice } from '@/types/models';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'];

const QUICK_REASONS = [
  {
    id: 'bukti',
    label: 'Butuh bukti dulu',
    text: 'Aku ingin memastikan bukti dan sumbernya terlebih dahulu.',
  },
  {
    id: 'dampak',
    label: 'Pikirkan dampaknya',
    text: 'Aku mempertimbangkan dampak keputusan ini bagi orang sekitar.',
  },
  {
    id: 'dialog',
    label: 'Dengar pihak lain',
    text: 'Aku ingin mendengar penjelasan pihak lain sebelum menilai.',
  },
  {
    id: 'aman',
    label: 'Jaga situasi aman',
    text: 'Aku memilih langkah yang paling aman agar masalah tidak meluas.',
  },
] as const;

interface SceneFormProps {
  choices: Choice[];
  onReasonReadyChange?: (ready: boolean) => void;
  onSubmit: (choiceId: string, reason: string) => Promise<void>;
  onReload: () => void;
}

const CHOICE_ERROR = 'Pilih salah satu balasan (A, B, atau C) terlebih dahulu.';
const REASON_ERROR = 'Ketuk satu alasan singkat sebelum melanjutkan cerita.';

export function SceneForm({
  choices,
  onReasonReadyChange,
  onSubmit,
  onReload,
}: SceneFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const [choiceId, setChoiceId] = useState('');
  const [selectedReasonId, setSelectedReasonId] = useState('');
  const [hasAttempted, setHasAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedReason = QUICK_REASONS.find((item) => item.id === selectedReasonId);
  const choiceError = hasAttempted && !choiceId ? CHOICE_ERROR : undefined;
  const reasonError = hasAttempted && !selectedReason ? REASON_ERROR : undefined;

  const handleSelectChoice = (value: string) => {
    setChoiceId(value);
    onReasonReadyChange?.(Boolean(value && selectedReasonId));
  };

  const handleSelectReason = (id: string) => {
    setSelectedReasonId(id);
    onReasonReadyChange?.(Boolean(choiceId && id));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setHasAttempted(true);
    if (!choiceId || !selectedReason) {
      if (!choiceId) {
        formRef.current?.querySelector<HTMLInputElement>('input[name="choice"]')?.focus();
      } else {
        formRef.current?.querySelector<HTMLButtonElement>('button[data-reason-chip]')?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(choiceId, selectedReason.text);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
      setIsSubmitting(false);
    }
  };

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="mt-6 space-y-6">
      <fieldset
        className="min-w-0"
        disabled={isSubmitting}
        aria-describedby={choiceError ? 'choice-error' : undefined}
      >
        <div className="flex items-center gap-2">
          <span className="inline-flex rounded-md border-2 border-ink bg-ink px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-white uppercase">
            Aktor 2 · Kamu
          </span>
          <legend className="text-base font-extrabold tracking-tight text-ink sm:text-lg">
            Pilih balasanmu
          </legend>
        </div>
        <p className="text-ink-soft mt-1 text-sm leading-relaxed">
          Jawabanmu akan menentukan kelanjutan percakapan dan akhir cerita.
        </p>
        <div className="mt-3.5 grid gap-3">
          {choices.map((choice, index) => (
            <ChoiceOption
              key={choice.id}
              name="choice"
              value={choice.id}
              letter={CHOICE_LETTERS[index] ?? String(index + 1)}
              text={choice.text}
              description={choice.description}
              checked={choiceId === choice.id}
              disabled={isSubmitting}
              onSelect={handleSelectChoice}
            />
          ))}
        </div>
        {choiceError ? (
          <p
            id="choice-error"
            role="alert"
            className="bg-danger-soft text-danger mt-3 flex items-start gap-2 rounded-xl border-2 border-danger px-4 py-3 text-sm font-semibold"
          >
            <AlertIcon className="mt-0.5 size-4" />
            {choiceError}
          </p>
        ) : null}
      </fieldset>

      <fieldset
        className="min-w-0"
        disabled={isSubmitting}
        aria-describedby={reasonError ? 'reason-error' : undefined}
      >
        <legend className="text-base font-extrabold text-ink sm:text-lg">
          Kenapa kamu memilih itu? <span className="text-primary text-sm">(Ketuk 1 alasan)</span>
        </legend>
        <p className="text-ink-soft mt-1 text-sm leading-relaxed">
          Tidak perlu mengetik sekarang—cukup pilih alasan singkatnya. Paragraf refleksi diisi di
          akhir cerita.
        </p>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {QUICK_REASONS.map((item) => {
            const active = selectedReasonId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-reason-chip
                aria-pressed={active}
                onClick={() => handleSelectReason(item.id)}
                className={cn(
                  'flex items-start gap-2.5 rounded-xl border-2 border-ink p-3 text-left transition duration-150 ease-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  active
                    ? 'bg-peach shadow-soft -translate-y-0.5'
                    : 'bg-surface hover:bg-peach/25',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 border-ink',
                    active ? 'bg-primary text-white' : 'bg-surface text-transparent',
                  )}
                >
                  <CheckIcon className="size-3" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-ink">{item.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-ink-soft">
                    {item.text}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {reasonError ? (
          <p
            id="reason-error"
            role="alert"
            className="bg-danger-soft text-danger mt-3 flex items-start gap-2 rounded-xl border-2 border-danger px-4 py-3 text-sm font-semibold"
          >
            <AlertIcon className="mt-0.5 size-4" />
            {reasonError}
          </p>
        ) : null}
      </fieldset>

      {submitError ? (
        <div className="border-danger bg-danger-soft flex flex-col gap-3 rounded-xl border-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p role="alert" className="text-danger flex items-start gap-2 text-sm font-semibold">
            <AlertIcon className="mt-0.5 size-4" />
            {submitError}
          </p>
          <Button variant="secondary" size="sm" onClick={onReload} className="shrink-0">
            <RefreshIcon className="size-4" />
            Muat ulang progres
          </Button>
        </div>
      ) : null}

      <div className="border-t-2 border-ink/15 pt-4">
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? 'Mengirim pilihan…' : 'Lanjut cerita'}
          {isSubmitting ? null : <ArrowRightIcon className="size-5" />}
        </Button>
        <p className="text-ink-muted mt-3 flex items-start gap-2 text-xs leading-relaxed">
          <InfoIcon className="text-primary mt-0.5 size-4" />
          Pilihan yang sudah dikirim tidak bisa diubah pada permainan ini.
        </p>
      </div>
    </form>
  );
}
