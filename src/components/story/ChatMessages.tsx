import { useState, type RefObject } from 'react';
import { CharacterPortrait } from '@/components/story/CharacterPortrait';
import { ChatAttachment } from '@/components/story/ChatAttachment';
import { SceneIllustration } from '@/components/story/SceneIllustration';
import { CheckDoubleIcon, CheckIcon } from '@/components/ui/icons';
import { Mascot, type MascotMood } from '@/components/ui/Mascot';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { playMessageIn, playToggleOn } from '@/lib/chatAudio';
import { formatChatTimestamp, getSenderPitch } from '@/lib/chatTimeline';
import { cn } from '@/lib/cn';
import { getSceneMessages, inferCharacterMood, type CharacterMood } from '@/lib/storyChat';
import type { Ending, Scene } from '@/types/models';

const SPEAKER_TONES = ['bg-peach/65', 'bg-lavender/70', 'bg-blush/65', 'bg-sky/70'];
const REACTION_LABELS = ['Setuju', 'Penasaran', 'Kaget', 'Penting'] as const;
const AVATAR_WAVE_WORDS = ['Halo!', 'Sip!', 'Oke!', 'Ayo!'] as const;
const MOOD_CYCLE: CharacterMood[] = ['idle', 'happy', 'surprised', 'thinking'];

function toMascotMood(mood: CharacterMood): MascotMood {
  if (mood === 'happy') return 'encouraging';
  if (mood === 'worried' || mood === 'surprised') return 'lost';
  if (mood === 'thinking') return 'thinking';
  return 'idle';
}

function getSpeakerTone(name: string): string {
  let hash = 0;
  for (const ch of name) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return SPEAKER_TONES[hash % SPEAKER_TONES.length];
}

export function TypingDots({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('inline-flex items-center gap-1', className)}>
      <span className="size-2 rounded-full bg-ink animate-typing-dot [animation-delay:0ms]" />
      <span className="size-2 rounded-full bg-ink animate-typing-dot [animation-delay:160ms]" />
      <span className="size-2 rounded-full bg-ink animate-typing-dot [animation-delay:320ms]" />
    </span>
  );
}

export function TypingIndicator({ name, mood = 'thinking' }: { name: string; mood?: MascotMood }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-chat-left flex items-start gap-3 sm:gap-4"
    >
      <CharacterAvatar name={name} mood={mood} />
      <div className="min-w-0">
        <p className="px-1 text-xs font-extrabold text-ink">{name}</p>
        <div className="mt-1 inline-flex items-center gap-2.5 rounded-card rounded-tl-md border-2 border-ink bg-canvas px-4 py-3 shadow-soft">
          <TypingDots />
          <span className="text-xs font-bold text-ink-soft">sedang mengetik…</span>
        </div>
      </div>
    </div>
  );
}

export function CharacterAvatar({
  name,
  mood = 'idle',
  characterMood,
  size = 'sm',
  popIn = false,
}: {
  name: string;
  mood?: MascotMood;
  characterMood?: CharacterMood;
  size?: 'sm' | 'lg';
  popIn?: boolean;
}) {
  const [tapCount, setTapCount] = useState(0);
  const lowerName = name.trim().toLowerCase();
  const isTala = lowerName === 'tala' || lowerName.includes('burung hantu');
  const boxClass =
    size === 'lg'
      ? 'size-11 rounded-xl p-1 lg:size-28 lg:rounded-card lg:p-2.5'
      : 'size-10 rounded-xl p-0.5 sm:size-11 sm:p-1';

  const effectivePortraitMood: CharacterMood =
    tapCount > 0
      ? MOOD_CYCLE[tapCount % MOOD_CYCLE.length]
      : characterMood ??
        (mood === 'encouraging' ? 'happy' : mood === 'thinking' ? 'thinking' : mood === 'lost' ? 'worried' : 'idle');

  const effectiveMascotMood: MascotMood =
    tapCount > 0 ? toMascotMood(effectivePortraitMood) : mood;

  const waveWord = AVATAR_WAVE_WORDS[(tapCount - 1) % AVATAR_WAVE_WORDS.length];

  const handleTap = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setTapCount((c) => c + 1);
    playMessageIn(getSenderPitch(name));
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label={`Sapa ${name}`}
      title={`Ketuk untuk menyapa ${name}!`}
      className={cn(
        'relative grid shrink-0 cursor-pointer place-items-center border-2 border-ink shadow-soft transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-0',
        isTala ? 'bg-surface' : getSpeakerTone(name),
        boxClass,
        popIn && tapCount === 0 ? 'animate-avatar-pop' : '',
      )}
    >
      <span
        key={tapCount}
        className={cn('block h-full w-full', tapCount > 0 ? 'animate-hop' : '')}
      >
        {isTala ? (
          <>
            <Mascot
              mood={effectiveMascotMood}
              size="xs"
              className={cn('h-full w-full animate-float', size === 'lg' ? 'lg:hidden' : '')}
            />
            {size === 'lg' ? (
              <Mascot
                mood={effectiveMascotMood}
                size="md"
                className="hidden h-full w-full animate-float lg:block"
              />
            ) : null}
          </>
        ) : (
          <CharacterPortrait name={name} mood={effectivePortraitMood} />
        )}
      </span>

      {tapCount > 0 ? (
        <span
          key={`wave-${tapCount}`}
          aria-hidden="true"
          className="animate-reaction-pop pointer-events-none absolute -top-2.5 -right-2 rounded-full border border-ink bg-surface px-1.5 py-0.5 text-[9px] font-extrabold leading-none text-ink shadow-soft"
        >
          {waveWord}
        </span>
      ) : null}
    </button>
  );
}

function UserAvatarBadge() {
  const [tapCount, setTapCount] = useState(0);

  const handleTap = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setTapCount((c) => c + 1);
    playToggleOn();
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label="Sapa avatarmu"
      title="Ketuk avatarmu!"
      className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border-2 border-ink bg-blush/35 p-1 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-0 sm:size-11"
    >
      <span
        key={tapCount}
        className={cn('block h-full w-full', tapCount > 0 ? 'animate-hop' : '')}
      >
        <UserAvatar />
      </span>
      {tapCount > 0 ? (
        <span
          key={`user-wave-${tapCount}`}
          aria-hidden="true"
          className="animate-reaction-pop pointer-events-none absolute -top-2.5 -left-2 rounded-full border border-ink bg-surface px-1.5 py-0.5 text-[9px] font-extrabold leading-none text-ink shadow-soft"
        >
          {AVATAR_WAVE_WORDS[(tapCount - 1) % AVATAR_WAVE_WORDS.length]}
        </span>
      ) : null}
    </button>
  );
}

interface IncomingBubbleProps {
  caseId?: string;
  sceneId: string;
  index: number;
  sender: string;
  text: string;
  timestamp: string;
  isSameSender: boolean;
  mood: MascotMood;
  animateMessages: boolean;
}

function IncomingBubble({
  caseId,
  sceneId,
  index,
  sender,
  text,
  timestamp,
  isSameSender,
  mood,
  animateMessages,
}: IncomingBubbleProps) {
  const [reaction, setReaction] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleReact = (emoji: string, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setReaction((current) => (current === emoji ? null : emoji));
    setPickerOpen(false);
    playToggleOn();
  };

  return (
    <div
      className={cn(
        'group flex items-start gap-2.5 sm:gap-3.5',
        isSameSender ? '-mt-1' : '',
        animateMessages ? 'animate-chat-left' : '',
      )}
    >
      {isSameSender ? (
        <div aria-hidden="true" className="w-10 shrink-0 sm:w-11" />
      ) : (
        <CharacterAvatar
          name={sender}
          mood={mood}
          characterMood={inferCharacterMood(text)}
          popIn={animateMessages}
        />
      )}

      <div className="min-w-0 max-w-[85%] sm:max-w-[78%]">
        {isSameSender ? null : (
          <p className="px-1 text-xs font-extrabold text-ink">{sender}</p>
        )}

        <div className={cn('relative', isSameSender ? '' : 'mt-1')}>
          <div className="rounded-card rounded-tl-md border-2 border-ink bg-surface px-3.5 py-2.5 shadow-soft sm:px-4 sm:py-3">
            <ChatAttachment caseId={caseId} sceneId={sceneId} messageIndex={index} />
            <p className="text-[0.93rem] leading-relaxed font-semibold text-ink sm:text-[0.98rem]">
              {text}
            </p>

            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {reaction ? (
                  <button
                    key={reaction}
                    type="button"
                    onClick={(event) => handleReact(reaction, event)}
                    aria-label={`Hapus reaksi ${reaction}`}
                    className="animate-reaction-pop inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink bg-peach/75 px-2 py-0.5 text-xs font-extrabold text-ink shadow-soft transition hover:bg-peach"
                  >
                    <span>{reaction}</span>
                    <span className="text-[10px]">1</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setPickerOpen((open) => !open);
                  }}
                  aria-expanded={pickerOpen}
                  aria-label="Beri reaksi emoji pada pesan ini"
                  className="inline-flex cursor-pointer items-center rounded-full border border-ink/20 bg-canvas px-1.5 py-0.5 text-[10px] font-bold text-ink-muted transition hover:border-ink hover:bg-peach/50 hover:text-ink"
                >
                  {pickerOpen ? 'Tutup' : '+ Catat'}
                </button>

                {pickerOpen ? (
                  <div
                    role="group"
                    aria-label="Pilih tanggapan"
                    className="animate-reaction-pop inline-flex flex-wrap items-center gap-1 rounded-full border-2 border-ink bg-surface px-1.5 py-0.5 shadow-soft"
                  >
                    {REACTION_LABELS.map((label) => (
                      <button
                        key={label}
                        type="button"
                        onClick={(event) => handleReact(label, event)}
                        aria-label={`Tandai ${label}`}
                        className={cn(
                          'cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-extrabold text-ink transition hover:bg-peach/60',
                          reaction === label ? 'bg-peach' : '',
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <p className="shrink-0 text-[10px] font-bold tracking-wide text-ink-muted tabular-nums">
                {timestamp}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ChatSceneOpeningProps {
  caseId?: string;
  scene: Scene;
  sceneNumber: number;
  isCurrent?: boolean;
  headingRef?: RefObject<HTMLHeadingElement | null>;
  mood?: MascotMood;
  /** Jumlah pesan yang sudah ditampilkan (default: semua pesan tampil langsung). */
  visibleCount?: number;
  /** Nama tokoh yang saat ini menampilkan indikator mengetik. */
  typingSender?: string | null;
  /** Aktifkan animasi pop-in untuk pesan yang baru masuk. */
  animateMessages?: boolean;
}

/**
 * Pembuka satu adegan dalam format chatting asli:
 * 1) Kartu konteks situasi lengkap dengan ilustrasi SVG animasi interaktif.
 * 2) Gelembung chat beruntun dengan lampiran media, stempel waktu, reaksi emoji, & efek mengetik.
 */
export function ChatSceneOpening({
  caseId,
  scene,
  sceneNumber,
  isCurrent = false,
  headingRef,
  mood = 'idle',
  visibleCount,
  typingSender = null,
  animateMessages = false,
}: ChatSceneOpeningProps) {
  const messages = getSceneMessages(scene);
  const shownMessages =
    visibleCount === undefined ? messages : messages.slice(0, Math.max(0, visibleCount));
  const titleClass = 'text-sm font-extrabold tracking-tight text-ink sm:text-base';

  return (
    <div className="space-y-3">
      {/* Kartu konteks kejadian + ilustrasi animasi */}
      <div
        className={cn(
          'mx-auto flex max-w-3xl flex-col gap-3 rounded-card border-2 border-ink/25 bg-surface/95 p-3 shadow-soft sm:flex-row sm:items-center sm:gap-4 sm:p-3.5',
          animateMessages ? 'animate-chat-badge' : '',
        )}
      >
        <SceneIllustration caseId={caseId} sceneId={scene.id} title={scene.title} />

        <div className="min-w-0 flex-1 text-left">
          <p className="text-[11px] font-extrabold tracking-[0.14em] text-primary uppercase">
            Situasi · Adegan {sceneNumber}
          </p>
          {isCurrent ? (
            <h2 ref={headingRef} tabIndex={-1} className={`${titleClass} mt-0.5 outline-none`}>
              {scene.title}
            </h2>
          ) : (
            <h3 className={`${titleClass} mt-0.5`}>{scene.title}</h3>
          )}
          <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-[13px]">
            {scene.content}
          </p>
        </div>
      </div>

      {/* Obrolan grup beruntun dari teman / tokoh cerita */}
      <div className="space-y-2.5">
        {shownMessages.map((msg, idx) => {
          const prevSender = idx > 0 ? shownMessages[idx - 1].sender : null;
          const isSameSender =
            prevSender !== null &&
            prevSender.trim().toLowerCase() === msg.sender.trim().toLowerCase();
          const timestamp = formatChatTimestamp(sceneNumber, idx);

          return (
            <IncomingBubble
              key={`${scene.id}-msg-${idx}`}
              caseId={caseId}
              sceneId={scene.id}
              index={idx}
              sender={msg.sender}
              text={msg.text}
              timestamp={timestamp}
              isSameSender={isSameSender}
              mood={mood}
              animateMessages={animateMessages}
            />
          );
        })}

        {typingSender ? <TypingIndicator name={typingSender} mood={mood} /> : null}
      </div>
    </div>
  );
}

export type MessageDeliveryState = 'sending' | 'sent' | 'read';

interface ChatUserReplyProps {
  text: string;
  timestamp?: string;
  deliveryState?: MessageDeliveryState;
  animate?: boolean;
}

export function ChatUserReply({
  text,
  timestamp,
  deliveryState = 'read',
  animate = false,
}: ChatUserReplyProps) {
  return (
    <div
      className={cn(
        'flex items-start justify-end gap-2.5 sm:gap-3.5',
        animate ? 'animate-chat-right' : '',
      )}
    >
      <div className="flex min-w-0 max-w-[82%] flex-col items-end sm:max-w-[74%]">
        <p className="px-1 text-xs font-extrabold text-ink">Kamu</p>
        <div className="mt-1 rounded-card rounded-tr-md border-2 border-ink bg-peach/65 px-3.5 py-2.5 shadow-soft sm:px-4 sm:py-3">
          <p className="text-[0.93rem] leading-relaxed font-bold text-ink sm:text-[0.98rem]">
            {text}
          </p>
          <div className="mt-1 flex items-center justify-end gap-1 text-[10px] font-bold text-ink-soft tabular-nums">
            {timestamp ? <span>{timestamp}</span> : null}
            {deliveryState === 'read' ? (
              <span className="inline-flex items-center text-primary" aria-label="Terbaca">
                <CheckDoubleIcon className="size-3.5" />
              </span>
            ) : deliveryState === 'sent' ? (
              <span className="inline-flex items-center text-ink-muted" aria-label="Terkirim">
                <CheckIcon className="size-3.5" />
              </span>
            ) : (
              <span className="text-[10px] font-extrabold text-ink-muted" aria-label="Mengirim">
                …
              </span>
            )}
          </div>
        </div>
      </div>
      <UserAvatarBadge />
    </div>
  );
}

export function ChatConsequence({
  consequence,
  animate = false,
}: {
  consequence: string;
  animate?: boolean;
}) {
  return (
    <div
      className={cn(
        'mx-auto max-w-lg rounded-xl border-2 border-dashed border-ink/35 bg-lavender/45 px-4 py-2 text-center',
        animate ? 'animate-chat-badge' : '',
      )}
    >
      <p className="text-[10px] font-extrabold tracking-[0.12em] text-primary uppercase">
        Dampak pilihanmu
      </p>
      <p className="mt-0.5 text-xs leading-relaxed font-semibold text-ink sm:text-[13px]">
        {consequence}
      </p>
    </div>
  );
}

const CONFETTI_PIECES = [
  { left: '12%', color: 'bg-peach', delay: '0ms' },
  { left: '28%', color: 'bg-blush', delay: '320ms' },
  { left: '46%', color: 'bg-sky', delay: '650ms' },
  { left: '64%', color: 'bg-lavender', delay: '180ms' },
  { left: '80%', color: 'bg-rose', delay: '500ms' },
  { left: '92%', color: 'bg-primary-soft', delay: '820ms' },
];

interface ChatEndingProps {
  caseId?: string;
  ending: Ending;
  endingCount: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function ChatEnding({ caseId, ending, endingCount, headingRef }: ChatEndingProps) {
  return (
    <div className="animate-chat-left flex items-start gap-2.5 sm:gap-3.5">
      <CharacterAvatar name="Tala" mood="encouraging" popIn />
      <div className="min-w-0 flex-1">
        <p className="px-1 text-xs font-bold text-ink-soft">
          <span className="font-extrabold text-ink">Tala</span> · Akhir cerita
        </p>
        <div className="relative mt-1 overflow-hidden rounded-card rounded-tl-md border-2 border-ink bg-peach/40 p-4 shadow-soft sm:p-5">
          {/* Konfeti pixel halus merayakan akhir cerita */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden">
            {CONFETTI_PIECES.map((piece, idx) => (
              <span
                key={idx}
                className={cn(
                  'animate-confetti-fall absolute top-0 size-2 border border-ink',
                  piece.color,
                )}
                style={{ left: piece.left, animationDelay: piece.delay }}
              />
            ))}
          </div>

          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <SceneIllustration
              caseId={caseId}
              sceneId={ending.id}
              title={ending.title}
              isEnding
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold tracking-[0.16em] text-primary uppercase">
                Satu dari {endingCount} kemungkinan akhir
              </p>
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-lg font-extrabold tracking-tight text-ink outline-none sm:text-xl"
              >
                {ending.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
                {ending.content}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
