import { useRef, useState, type FormEvent } from 'react';
import { ChoiceOption } from '@/components/story/ChoiceOption';
import { Button } from '@/components/ui/Button';
import { AlertIcon, ArrowRightIcon, CheckIcon, InfoIcon, RefreshIcon } from '@/components/ui/icons';
import { getErrorMessage } from '@/data/repository';
import { MIN_REASON_LENGTH, validateReason } from '@/engine/reason';
import type { Choice } from '@/types/models';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'];

interface SceneFormProps {
  choices: Choice[];
  onReasonReadyChange?: (ready: boolean) => void;
  onSubmit: (choiceId: string, reason: string) => Promise<void>;
  onReload: () => void;
}

const CHOICE_ERROR = 'Pilih salah satu tindakan sebelum mengirim keputusan.';

export function SceneForm({
  choices,
  onReasonReadyChange,
  onSubmit,
  onReload,
}: SceneFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  const [choiceId, setChoiceId] = useState('');
  const [reason, setReason] = useState('');
  const [hasAttempted, setHasAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const reasonCheck = validateReason(reason);
  const choiceError = hasAttempted && !choiceId ? CHOICE_ERROR : undefined;
  const reasonError = hasAttempted && !reasonCheck.valid ? reasonCheck.message : undefined;

  const handleSelect = (value: string) => {
    setChoiceId(value);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setHasAttempted(true);
    const choiceMissing = choiceId.length === 0;
    const reasonInvalid = !validateReason(reason).valid;

    if (choiceMissing || reasonInvalid) {
      if (choiceMissing) {
        formRef.current?.querySelector<HTMLInputElement>('input[name="choice"]')?.focus();
      } else {
        reasonRef.current?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(choiceId, reason);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
      setIsSubmitting(false);
    }
  };

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="mt-6 space-y-6 sm:mt-8">
      <fieldset
        className="min-w-0"
        disabled={isSubmitting}
        aria-describedby={choiceError ? 'choice-error' : undefined}
      >
        <legend className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">
          Apa yang kamu lakukan?
        </legend>
        <p className="text-ink-soft mt-1 text-sm leading-relaxed">
          Pilih satu tindakan. Keputusan ini akan mengubah jalannya cerita.
        </p>
        <div className="mt-4 grid gap-3">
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
              onSelect={handleSelect}
            />
          ))}
        </div>
        {choiceError ? (
          <p
            id="choice-error"
            role="alert"
            className="bg-danger-soft text-danger mt-3 flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-semibold"
          >
            <AlertIcon className="mt-0.5 size-4" />
            {choiceError}
          </p>
        ) : null}
      </fieldset>

      <div>
        <label htmlFor="reason" className="text-base font-extrabold text-ink sm:text-lg">
          Mengapa kamu memilih tindakan itu?
        </label>
        <p id="reason-hint" className="text-ink-soft mt-1 text-sm leading-relaxed">
          Jelaskan apa yang kamu pertimbangkan sebelum memutuskan. Tulis dengan bahasamu sendiri.
        </p>
        <textarea
          ref={reasonRef}
          id="reason"
          name="reason"
          rows={4}
          value={reason}
          disabled={isSubmitting}
          placeholder="Contoh: Aku memilih ini karena aku ingin tahu dulu apakah tuduhan dalam video itu benar…"
          aria-invalid={reasonError ? true : undefined}
          aria-describedby={`reason-hint reason-count${reasonError ? ' reason-error' : ''}`}
          onChange={(event) => {
            const nextValue = event.target.value;
            setReason(nextValue);
            onReasonReadyChange?.(validateReason(nextValue).valid);
          }}
          className="rounded-field text-ink placeholder:text-ink-muted/70 shadow-soft focus:ring-primary/20 aria-invalid:border-danger aria-invalid:ring-danger/20 mt-3 min-h-32 w-full resize-y border-2 border-ink bg-white px-4 py-3.5 text-base leading-relaxed transition focus:border-primary focus:ring-4 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
        />
        <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <p id="reason-count" className="order-1 text-xs font-bold tabular-nums sm:order-2">
            {reasonCheck.valid ? (
              <span className="text-primary inline-flex items-center gap-1">
                <CheckIcon className="size-3.5" />
                {reasonCheck.length} karakter — sudah cukup
              </span>
            ) : (
              <span className="text-ink-muted">
                {reasonCheck.length}/{MIN_REASON_LENGTH} karakter — kurang {reasonCheck.remaining}{' '}
                lagi
              </span>
            )}
          </p>
          <p className="text-ink-muted order-2 text-xs leading-relaxed sm:order-1">
            Alasan minimal {MIN_REASON_LENGTH} karakter.
          </p>
        </div>
        {reasonError ? (
          <p
            id="reason-error"
            role="alert"
            className="bg-danger-soft text-danger mt-3 flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-semibold"
          >
            <AlertIcon className="mt-0.5 size-4" />
            {reasonError}
          </p>
        ) : null}
      </div>

      {submitError ? (
        <div className="border-danger/25 bg-danger-soft flex flex-col gap-3 rounded-2xl border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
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

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink-muted flex items-start gap-2 text-xs leading-relaxed sm:max-w-xs">
          <InfoIcon className="text-primary mt-0.5 size-4" />
          Pilihan yang sudah dikirim tidak dapat diubah dalam permainan ini.
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? (
            <>
              <span
                aria-hidden="true"
                className="border-ink/25 size-4 animate-spin rounded-full border-2 border-t-ink"
              />
              Mengirim keputusan…
            </>
          ) : (
            <>
              Kirim keputusan
              <ArrowRightIcon className="size-5" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
