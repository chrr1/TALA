import type { RefObject } from 'react';
import { Mascot, type MascotMood } from '@/components/ui/Mascot';
import { UserAvatar } from '@/components/ui/UserAvatar';
import type { Ending, Scene } from '@/types/models';

const DEFAULT_PROMPT = 'Menurutmu, langkah apa yang paling tepat kamu ambil di situasi ini?';

function StoryAvatar({ mood = 'idle' }: { mood?: MascotMood }) {
  return (
    <div
      aria-hidden="true"
      className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-ink bg-surface shadow-soft sm:size-12"
    >
      <Mascot mood={mood} size="xs" className="animate-float" />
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
 * Pembuka satu adegan: narasi situasi lalu dialog tokoh. Ditampilkan sebagai
 * dua gelembung berurutan dari sisi Tala agar terasa seperti percakapan.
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
  const titleClass = 'text-base font-extrabold tracking-tight text-ink sm:text-lg';

  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <StoryAvatar mood={mood} />
      <div className="flex min-w-0 flex-1 flex-col gap-3.5">
        <div className="min-w-0">
          <p className="px-1 text-xs font-bold text-ink-soft">
            <span className="font-extrabold text-ink">Tala</span> · Narasi adegan {sceneNumber}
          </p>
          <div className="mt-1.5 rounded-card rounded-tl-md border-2 border-ink bg-surface px-4 py-4 shadow-soft sm:px-5">
            {isCurrent ? (
              <h2 ref={headingRef} tabIndex={-1} className={`${titleClass} outline-none`}>
                {scene.title}
              </h2>
            ) : (
              <h3 className={titleClass}>{scene.title}</h3>
            )}
            <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft sm:text-base">
              {scene.content}
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <p className="px-1 text-xs font-bold text-ink-soft">
            <span className="font-extrabold text-ink">{speakerName}</span>
            {speakerName === 'Tala' ? ' · Pemandu' : ' · Tokoh cerita'}
          </p>
          <div className="mt-1.5 rounded-card rounded-tl-md border-2 border-ink bg-blush/50 px-4 py-3.5 shadow-soft sm:px-5">
            <p className="text-[0.95rem] leading-relaxed font-bold text-ink sm:text-base">
              “{prompt}”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChatUserReply({ text }: { text: string }) {
  return (
    <div className="flex items-start justify-end gap-3 sm:gap-4">
      <div className="flex min-w-0 max-w-[82%] flex-col items-end sm:max-w-[74%]">
        <p className="px-1 text-xs font-extrabold text-ink">Kamu</p>
        <div className="mt-1.5 rounded-card rounded-tr-md border-2 border-ink bg-sky/65 px-4 py-3.5 shadow-soft sm:px-5">
          <p className="text-[0.95rem] leading-relaxed font-bold text-ink sm:text-base">{text}</p>
        </div>
      </div>
      <UserAvatarBadge />
    </div>
  );
}

export function ChatConsequence({ consequence }: { consequence: string }) {
  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <StoryAvatar mood="idle" />
      <div className="min-w-0 flex-1">
        <p className="px-1 text-xs font-bold text-ink-soft">
          <span className="font-extrabold text-ink">Tala</span> · Akibat pilihanmu
        </p>
        <div className="mt-1.5 rounded-card rounded-tl-md border-2 border-ink bg-lavender/60 px-4 py-3.5 shadow-soft sm:px-5">
          <p className="text-[0.95rem] leading-relaxed font-semibold text-ink sm:text-base">
            {consequence}
          </p>
        </div>
      </div>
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
      <StoryAvatar mood="encouraging" />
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
