import { useEffect, useState } from 'react';
import { VolumeOffIcon, VolumeOnIcon } from '@/components/ui/icons';
import {
  isSoundEnabled,
  playToggleOn,
  setSoundEnabled,
  subscribeSoundPreference,
  unlockAudio,
} from '@/lib/chatAudio';
import { cn } from '@/lib/cn';

interface SoundToggleButtonProps {
  className?: string;
}

/**
 * Tombol nyalakan/senyapkan efek suara chat.
 * Pilihan disimpan di localStorage agar berlaku di semua adegan cerita.
 */
export function SoundToggleButton({ className }: SoundToggleButtonProps) {
  const [enabled, setEnabled] = useState<boolean>(() => isSoundEnabled());

  useEffect(() => {
    return subscribeSoundPreference(setEnabled);
  }, []);

  const handleToggle = () => {
    const next = !enabled;
    setSoundEnabled(next);
    setEnabled(next);
    if (next) {
      unlockAudio();
      playToggleOn();
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Matikan efek suara chat' : 'Nyalakan efek suara chat'}
      title={enabled ? 'Efek suara aktif — klik untuk senyapkan' : 'Efek suara nonaktif — klik untuk nyalakan'}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border-2 border-ink px-2.5 py-1 text-[11px] font-extrabold text-ink shadow-soft transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-0',
        enabled ? 'bg-peach' : 'bg-surface text-ink-muted',
        className,
      )}
    >
      {enabled ? (
        <VolumeOnIcon className="size-3.5" />
      ) : (
        <VolumeOffIcon className="size-3.5" />
      )}
      <span className="hidden sm:inline">{enabled ? 'Suara' : 'Senyap'}</span>
    </button>
  );
}
