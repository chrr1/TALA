import { useState } from 'react';
import { ImageIcon, PauseIcon, PlayIcon } from '@/components/ui/icons';
import { playToggleOn } from '@/lib/chatAudio';
import { cn } from '@/lib/cn';

interface ChatAttachmentProps {
  caseId?: string;
  sceneId: string;
  messageIndex: number;
}

interface AttachmentData {
  kind: 'video' | 'image';
  label: string;
  meta: string;
  badge: string;
  bgClass: string;
}

function getAttachment(
  caseId: string | undefined,
  sceneId: string,
  messageIndex: number,
): AttachmentData | null {
  if (!caseId || sceneId.toUpperCase() !== 'S1' || messageIndex !== 0) return null;

  switch (caseId) {
    case 'sungai-hitam-di-desa-kami':
      return {
        kind: 'video',
        label: 'video-sungai-kaliwangi.mp4',
        meta: '0:24 · Diteruskan berkali-kali',
        badge: 'Viral',
        bgClass: 'bg-slate-800 text-white',
      };
    case 'informasi-tanpa-sumber':
      return {
        kind: 'image',
        label: 'screenshot-libur-besok.png',
        meta: 'Tanpa logo atau sumber resmi',
        badge: 'Belum dicek',
        bgClass: 'bg-amber-100 text-ink',
      };
    case 'dilema-jawaban-tugas':
      return {
        kind: 'image',
        label: 'deadline-matematika.png',
        meta: 'Dikumpulkan besok jam 07:00',
        badge: 'Mendesak',
        bgClass: 'bg-indigo-100 text-ink',
      };
    case 'grup-tanpa-rani':
      return {
        kind: 'image',
        label: 'tangkapan-grup-baru.png',
        meta: 'Foto editan yang menyakiti teman',
        badge: 'Tidak pantas',
        bgClass: 'bg-rose-100 text-ink',
      };
    default:
      return null;
  }
}

/**
 * Kartu lampiran media mini di dalam bubble chat (mis. video viral atau tangkapan layar)
 * yang bereaksi saat diklik pengguna agar obrolan terasa lebih nyata dan interaktif.
 */
export function ChatAttachment({ caseId, sceneId, messageIndex }: ChatAttachmentProps) {
  const [opened, setOpened] = useState(false);
  const data = getAttachment(caseId, sceneId, messageIndex);
  if (!data) return null;

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setOpened((prev) => !prev);
    playToggleOn();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={cn(
        'mb-2 flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-ink p-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-0',
        data.bgClass,
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-lg border-2 border-ink bg-surface text-ink shadow-soft"
      >
        {data.kind === 'video' ? (
          opened ? (
            <PauseIcon className="size-4" />
          ) : (
            <PlayIcon className="size-4" />
          )
        ) : (
          <ImageIcon className="size-4" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-xs font-extrabold">{data.label}</span>
          <span className="rounded border border-ink bg-peach px-1.5 py-0.5 text-[9px] font-extrabold text-ink uppercase">
            {data.badge}
          </span>
        </span>
        <span className="mt-0.5 block text-[11px] font-medium opacity-85">
          {opened ? 'Pratinjau dibuka — perhatikan sebelum percaya!' : data.meta}
        </span>
      </span>
    </button>
  );
}
