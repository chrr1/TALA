import type { RefObject } from 'react';
import { Mascot, type MascotMood } from '@/components/ui/Mascot';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { cn } from '@/lib/cn';
import type { Ending, Scene } from '@/types/models';

const DEFAULT_PROMPT = 'Menurutmu, langkah apa yang paling tepat kamu ambil di situasi ini?';

const SPEAKER_TONES = ['bg-peach/65', 'bg-lavender/70', 'bg-blush/65', 'bg-sky/70'];

function getSpeakerInitials(name: string): string {
  const clean = name.replace(/\(.*?\)/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'T';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getSpeakerTone(name: string): string {
  let hash = 0;
  for (const ch of name) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return SPEAKER_TONES[hash % SPEAKER_TONES.length];
}

export function CharacterAvatar({
  name,
  mood = 'idle',
  size = 'sm',
}: {
  name: string;
  mood?: MascotMood;
  size?: 'sm' | 'lg';
}) {
  const isTala = name.trim().toLowerCase() === 'tala';
  const boxClass =
    size === 'lg'
      ? 'size-11 rounded-xl lg:size-28 lg:rounded-card lg:p-2.5'
      : 'size-11 rounded-xl sm:size-12';

  if (isTala) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'grid shrink-0 place-items-center border-2 border-ink bg-surface shadow-soft',
          boxClass,
        )}
      >
        <Mascot
          mood={mood}
          size="xs"
          className={cn('animate-float', size === 'lg' ? 'lg:hidden' : '')}
        />
        {size === 'lg' ? (
          <Mascot mood={mood} size="md" className="hidden animate-float lg:block" />
        ) : null}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center border-2 border-ink font-extrabold text-ink shadow-soft select-none',
        getSpeakerTone(name),
        boxClass,
        size === 'lg' ? 'text-sm lg:text-2xl' : 'text-sm',
      )}
    >
      {getSpeakerInitials(name)}
    </div>
  );
}

function UserAvatarBadge() {
  return (
    <div
      aria-hidden="true"
      className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-ink bg-blush/35 p-1.5 shadow-soft sm:size-12"
    >
      <UserAvatar />
    </div>
  );
}

interface ChatSceneOpeningProps {
  scene: Scene;
  sceneNumber: number;
  isCurrent?: boolean;
  headingRef?: RefObject<HTMLHeadingElement | null>;
  mood?: MascotMood;
}

/**
 * Pembuka satu adegan dalam format chatting asli:
 * 1) Kartu konteks situasi singkat di tengah (bukan narasi dari Tala).
 * 2) Gelembung chat langsung dari tokoh cerita (`speakerName`).
 */
export function ChatSceneOpening({
  scene,
  sceneNumber,
  isCurrent = false,
  headingRef,
  mood = 'idle',
}: ChatSceneOpeningProps) {
  const speakerName = scene.speakerName?.trim() || 'Tala';
  const prompt = scene.speakerPrompt?.trim() || DEFAULT_PROMPT;
  const messages =
    scene.groupMessages && scene.groupMessages.length > 0
      ? scene.groupMessages
      : [{ sender: speakerName, text: prompt }];
  const titleClass = 'text-sm font-extrabold tracking-tight text-ink sm:text-base';

  return (
    <div className="space-y-4">
      {/* Kartu konteks kejadian di tengah */}
      <div className="mx-auto max-w-xl rounded-card border-2 border-ink/25 bg-canvas px-4 py-3 text-center sm:px-5">
        <p className="text-[11px] font-extrabold tracking-[0.14em] text-primary uppercase">
          Situasi · Adegan {sceneNumber}
        </p>
        {isCurrent ? (
          <h2 ref={headingRef} tabIndex={-1} className={`${titleClass} mt-1 outline-none`}>
            {scene.title}
          </h2>
        ) : (
          <h3 className={`${titleClass} mt-1`}>{scene.title}</h3>
        )}
        <p className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
          {scene.content}
        </p>
      </div>

      {/* Obrolan grup beruntun dari teman / tokoh cerita */}
      <div className="space-y-3">
        {messages.map((msg, idx) => (
          <div key={`${scene.id}-msg-${idx}`} className="flex items-start gap-3 sm:gap-4">
            <CharacterAvatar name={msg.sender} mood={mood} />
            <div className="min-w-0 max-w-[84%] sm:max-w-[78%]">
              <p className="px-1 text-xs font-extrabold text-ink">{msg.sender}</p>
              <div className="mt-1 rounded-card rounded-tl-md border-2 border-ink bg-surface px-4 py-3 shadow-soft sm:px-5">
                <p className="text-[0.95rem] leading-relaxed font-semibold text-ink sm:text-base">
                  {msg.text}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChatUserReply({ text }: { text: string }) {
  return (
    <div className="flex items-start justify-end gap-3 sm:gap-4">
      <div className="flex min-w-0 max-w-[82%] flex-col items-end sm:max-w-[74%]">
        <p className="px-1 text-xs font-extrabold text-ink">Kamu</p>
        <div className="mt-1.5 rounded-card rounded-tr-md border-2 border-ink bg-peach/65 px-4 py-3.5 shadow-soft sm:px-5">
          <p className="text-[0.95rem] leading-relaxed font-bold text-ink sm:text-base">{text}</p>
        </div>
      </div>
      <UserAvatarBadge />
    </div>
  );
}

export function ChatConsequence({ consequence }: { consequence: string }) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border-2 border-dashed border-ink/35 bg-lavender/40 px-4 py-2.5 text-center">
      <p className="text-[11px] font-extrabold tracking-[0.12em] text-primary uppercase">
        Dampak pilihanmu
      </p>
      <p className="mt-0.5 text-xs leading-relaxed font-semibold text-ink sm:text-sm">
        {consequence}
      </p>
    </div>
  );
}

interface ChatEndingProps {
  ending: Ending;
  endingCount: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function ChatEnding({ ending, endingCount, headingRef }: ChatEndingProps) {
  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <CharacterAvatar name="Tala" mood="encouraging" />
      <div className="min-w-0 flex-1">
        <p className="px-1 text-xs font-bold text-ink-soft">
          <span className="font-extrabold text-ink">Tala</span> · Akhir cerita
        </p>
        <div className="mt-1.5 rounded-card rounded-tl-md border-2 border-ink bg-peach/40 px-4 py-5 shadow-soft sm:px-6">
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-primary uppercase">
            Satu dari {endingCount} kemungkinan akhir
          </p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="mt-1.5 text-xl font-extrabold tracking-tight text-ink outline-none sm:text-2xl"
          >
            {ending.title}
          </h1>
          <p className="mt-2.5 text-[0.95rem] leading-relaxed text-ink-soft sm:text-base">
            {ending.content}
          </p>
        </div>
      </div>
    </div>
  );
}
