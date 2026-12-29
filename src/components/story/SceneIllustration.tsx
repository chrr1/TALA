import { useState } from 'react';
import { playToggleOn } from '@/lib/chatAudio';
import { cn } from '@/lib/cn';

interface SceneIllustrationProps {
  caseId?: string;
  sceneId: string;
  title: string;
  isEnding?: boolean;
  className?: string;
}

/**
 * Ilustrasi adegan SVG animasi bergaya neo-brutalist / pixel-cartoon.
 * Berubah sesuai kasus dan fase adegan, serta interaktif saat diketuk/diklik.
 */
export function SceneIllustration({
  caseId = '',
  sceneId,
  title,
  isEnding = false,
  className,
}: SceneIllustrationProps) {
  const [tapCount, setTapCount] = useState(0);

  const handleTap = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setTapCount((c) => c + 1);
    playToggleOn();
  };

  const upperScene = sceneId.toUpperCase();
  const isCheckScene = upperScene.includes('C') || upperScene === 'S3' || upperScene === 'S4';

  const bgTone = isEnding
    ? 'bg-peach/45'
    : caseId === 'sungai-hitam-di-desa-kami'
      ? isCheckScene
        ? 'bg-sky/55'
        : 'bg-slate-200/80'
      : caseId === 'kancil-dan-kebun-timun'
        ? 'bg-emerald-100/85'
        : caseId === 'lomba-hutan-kura-kura-kelinci'
          ? 'bg-sky/60'
          : caseId === 'informasi-tanpa-sumber'
            ? 'bg-lavender/60'
            : caseId === 'dilema-jawaban-tugas'
              ? 'bg-indigo-100/85'
              : 'bg-sky/50';

  return (
    <button
      key={tapCount}
      type="button"
      onClick={handleTap}
      aria-label={`Ilustrasi adegan: ${title}. Ketuk untuk animasi.`}
      title="Ketuk ilustrasi untuk efek interaksi!"
      className={cn(
        'group relative block h-20 w-full cursor-pointer overflow-hidden rounded-xl border-2 border-ink shadow-soft transition hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:h-24 sm:w-44 sm:shrink-0',
        bgTone,
        tapCount > 0 ? 'animate-scene-tap' : '',
        className,
      )}
    >
      <svg
        viewBox="0 0 220 110"
        className="h-full w-full select-none"
        aria-hidden="true"
        focusable="false"
      >
        {renderSceneArtwork(caseId, upperScene, isEnding)}
      </svg>

      {tapCount > 0 ? (
        <span
          aria-hidden="true"
          className="animate-reaction-pop pointer-events-none absolute top-1.5 right-1.5 rounded-full border border-ink bg-surface px-1.5 py-0.5 text-[9px] font-extrabold text-ink shadow-soft"
        >
          {isEnding ? 'Selesai' : 'Lihat'}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1.5 bottom-1.5 rounded-md border border-ink/40 bg-surface/85 px-1.5 py-0.5 text-[9px] font-extrabold text-ink-soft opacity-0 transition-opacity group-hover:opacity-100"
        >
          ketuk
        </span>
      )}
    </button>
  );
}

function renderSceneArtwork(caseId: string, sceneId: string, isEnding: boolean) {
  if (isEnding) {
    return (
      <g>
        {/* Langit ceria & awan bergerak */}
        <circle cx="182" cy="24" r="14" fill="#FDE047" stroke="#18181B" strokeWidth="2.5" />
        <g className="animate-wave-drift">
          <rect x="18" y="18" width="44" height="14" rx="7" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <rect x="30" y="11" width="24" height="12" rx="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
        </g>
        {/* Bukit hijau */}
        <path d="M0 90 Q55 62 115 84 T220 74 L220 110 L0 110 Z" fill="#86EFAC" stroke="#18181B" strokeWidth="2.5" />
        {/* Piala mini */}
        <g className="animate-float">
          <rect x="94" y="42" width="32" height="24" rx="5" fill="#FACC15" stroke="#18181B" strokeWidth="2.5" />
          <rect x="105" y="66" width="10" height="12" fill="#EAB308" stroke="#18181B" strokeWidth="2" />
          <rect x="96" y="78" width="28" height="8" rx="3" fill="#FB923C" stroke="#18181B" strokeWidth="2" />
          <path d="M94 48 H84 Q80 58 94 60" fill="none" stroke="#18181B" strokeWidth="2.5" />
          <path d="M126 48 H136 Q140 58 126 60" fill="none" stroke="#18181B" strokeWidth="2.5" />
        </g>
        {/* Bintang berkilau */}
        <rect x="52" y="42" width="7" height="7" fill="#F472B6" stroke="#18181B" strokeWidth="1.5" className="animate-pixel-sparkle" />
        <rect x="156" y="48" width="8" height="8" fill="#3B82F6" stroke="#18181B" strokeWidth="1.5" className="animate-pixel-sparkle [animation-delay:400ms]" />
        <rect x="142" y="26" width="6" height="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" className="animate-pixel-sparkle [animation-delay:800ms]" />
      </g>
    );
  }

  switch (caseId) {
    case 'sungai-hitam-di-desa-kami': {
      const riverColor = sceneId === 'S4' || sceneId === 'S2C' ? '#38BDF8' : '#334155';
      const waveColor = sceneId === 'S4' || sceneId === 'S2C' ? '#BAE6FD' : '#64748B';
      return (
        <g>
          {/* Awan bergerak */}
          <g className="animate-wave-drift">
            <rect x="136" y="14" width="44" height="12" rx="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          </g>
          {/* Pabrik tahu & cerobong */}
          <rect x="24" y="44" width="58" height="36" fill="#FDE68A" stroke="#18181B" strokeWidth="2.5" />
          <polygon points="18,44 53,26 88,44" fill="#FB923C" stroke="#18181B" strokeWidth="2.5" />
          <rect x="64" y="18" width="12" height="22" fill="#94A3B8" stroke="#18181B" strokeWidth="2" />
          <rect x="34" y="54" width="12" height="12" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <rect x="54" y="54" width="14" height="26" fill="#1E293B" />
          {/* Asap mengepul */}
          <circle cx="72" cy="14" r="5" fill="#CBD5E1" stroke="#18181B" strokeWidth="1.5" className="animate-smoke-rise" />
          <circle cx="78" cy="10" r="6" fill="#E2E8F0" stroke="#18181B" strokeWidth="1.5" className="animate-smoke-rise [animation-delay:850ms]" />
          {/* Pohon desa */}
          <g className="animate-sway-soft">
            <rect x="174" y="52" width="7" height="24" fill="#92400E" stroke="#18181B" strokeWidth="1.8" />
            <circle cx="177" cy="44" r="14" fill="#4ADE80" stroke="#18181B" strokeWidth="2.5" />
          </g>
          {/* Sungai mengalir */}
          <rect x="0" y="76" width="220" height="34" fill={riverColor} stroke="#18181B" strokeWidth="2.5" />
          <g className="animate-wave-drift">
            <path d="M8 88 Q24 82 40 88 T72 88 T104 88 T136 88 T168 88 T200 88" fill="none" stroke={waveColor} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M-4 98 Q18 93 38 98 T78 98 T118 98 T158 98 T198 98" fill="none" stroke={waveColor} strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Kaca pembesar saat adegan cek bukti */}
          {sceneId === 'S2C' || sceneId === 'S3' || sceneId === 'S4' ? (
            <g className="animate-float">
              <circle cx="136" cy="54" r="11" fill="#DBEAFE" stroke="#18181B" strokeWidth="2.5" />
              <line x1="144" y1="62" x2="154" y2="72" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          ) : (
            <g className="animate-pixel-sparkle">
              <circle cx="122" cy="46" r="10" fill="#FDE047" stroke="#18181B" strokeWidth="2" />
              <text x="122" y="50" textAnchor="middle" fontSize="13" fontWeight="900" fill="#18181B">!</text>
            </g>
          )}
        </g>
      );
    }

    case 'kancil-dan-kebun-timun':
      return (
        <g>
          {/* Matahari hangat */}
          <circle cx="184" cy="24" r="13" fill="#FDE047" stroke="#18181B" strokeWidth="2.5" className="animate-status-pulse" />
          {/* Bukit kebun */}
          <path d="M0 78 Q60 58 130 74 T220 66 L220 110 L0 110 Z" fill="#86EFAC" stroke="#18181B" strokeWidth="2.5" />
          {/* Pagar kayu */}
          {[22, 48, 74, 100, 126, 152, 178].map((x) => (
            <rect key={x} x={x} y="48" width="9" height="32" rx="2" fill="#FDBA74" stroke="#18181B" strokeWidth="2" />
          ))}
          <rect x="14" y="56" width="182" height="6" fill="#FB923C" stroke="#18181B" strokeWidth="2" />
          <rect x="14" y="68" width="182" height="6" fill="#FB923C" stroke="#18181B" strokeWidth="2" />
          {/* Buah timun & daun bergoyang */}
          <g className="animate-sway-soft">
            <ellipse cx="64" cy="88" rx="18" ry="8" fill="#16A34A" stroke="#18181B" strokeWidth="2.5" />
            <ellipse cx="144" cy="92" rx="16" ry="7" fill="#22C55E" stroke="#18181B" strokeWidth="2.5" />
          </g>
          {/* Tanda empati / tetes air saat S2B / S2C / S3 */}
          {sceneId === 'S2B' || sceneId === 'S2C' || sceneId === 'S3' ? (
            <path
              d="M108 22 Q116 36 108 42 Q100 36 108 22 Z"
              fill="#38BDF8"
              stroke="#18181B"
              strokeWidth="2"
              className="animate-float"
            />
          ) : (
            <circle cx="104" cy="86" r="10" fill="#FDE047" stroke="#18181B" strokeWidth="2" className="animate-float" />
          )}
          <rect x="34" y="24" width="38" height="11" rx="5.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" className="animate-wave-drift" />
        </g>
      );
    case 'lomba-hutan-kura-kura-kelinci':
      return (
        <g>
          {/* Awan bergerak */}
          <g className="animate-wave-drift">
            <rect x="18" y="16" width="44" height="12" rx="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          </g>
          {/* Pohon teduh */}
          <g className="animate-sway-soft">
            <rect x="48" y="42" width="12" height="36" fill="#92400E" stroke="#18181B" strokeWidth="2" />
            <circle cx="54" cy="36" r="18" fill="#4ADE80" stroke="#18181B" strokeWidth="2.5" />
          </g>
          {/* Huruf Zzz mengambang */}
          <text x="74" y="40" fontSize="11" fontWeight="900" fill="#18181B" className="animate-zzz-float">Z</text>
          <text x="86" y="32" fontSize="9" fontWeight="900" fill="#2563EB" className="animate-zzz-float [animation-delay:700ms]">z</text>
          {/* Lintasan lari */}
          <rect x="0" y="76" width="220" height="34" fill="#FDE68A" stroke="#18181B" strokeWidth="2.5" />
          <line x1="12" y1="93" x2="208" y2="93" stroke="#18181B" strokeWidth="2" strokeDasharray="10 8" className="animate-wave-drift" />
          {/* Tiang garis finis berkibar */}
          <rect x="164" y="28" width="5" height="54" fill="#18181B" />
          <g className="animate-sway-soft">
            <rect x="169" y="28" width="32" height="20" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
            <rect x="169" y="28" width="10" height="10" fill="#18181B" />
            <rect x="189" y="28" width="12" height="10" fill="#18181B" />
            <rect x="179" y="38" width="10" height="10" fill="#18181B" />
          </g>
          {/* Tempurung kura-kura bergerak halus */}
          <g className="animate-wave-drift">
            <path d="M114 82 Q128 62 142 82 Z" fill="#16A34A" stroke="#18181B" strokeWidth="2.5" />
            <circle cx="145" cy="80" r="4" fill="#4ADE80" stroke="#18181B" strokeWidth="1.8" />
          </g>
        </g>
      );

    case 'informasi-tanpa-sumber':
      return (
        <g>
          {/* Ponsel dengan notifikasi ramai */}
          <rect x="84" y="16" width="52" height="82" rx="10" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
          <rect x="92" y="26" width="36" height="54" rx="4" fill="#DBEAFE" stroke="#18181B" strokeWidth="2" />
          <rect x="98" y="34" width="24" height="6" rx="2" fill="#2563EB" />
          <rect x="98" y="46" width="18" height="5" rx="2" fill="#94A3B8" />
          <rect x="98" y="56" width="22" height="5" rx="2" fill="#94A3B8" />
          <circle cx="110" cy="89" r="3" fill="#18181B" />
          {/* Lencana peringatan / cek sumber */}
          <circle cx="136" cy="22" r="10" fill={sceneId === 'S2B' || sceneId === 'S3' ? '#4ADE80' : '#F472B6'} stroke="#18181B" strokeWidth="2" className="animate-status-pulse" />
          <text x="136" y="26" textAnchor="middle" fontSize="11" fontWeight="900" fill="#18181B">
            {sceneId === 'S2B' || sceneId === 'S3' ? '✓' : '?'}
          </text>
          {/* Bubble pesan melayang di samping ponsel */}
          <g className="animate-float">
            <rect x="20" y="34" width="48" height="22" rx="8" fill="#FDE047" stroke="#18181B" strokeWidth="2" />
            <circle cx="34" cy="45" r="2.5" fill="#18181B" />
            <circle cx="44" cy="45" r="2.5" fill="#18181B" />
            <circle cx="54" cy="45" r="2.5" fill="#18181B" />
          </g>
          <g className="animate-float [animation-delay:600ms]">
            <rect x="152" y="52" width="48" height="22" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
            <line x1="162" y1="63" x2="190" y2="63" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'dilema-jawaban-tugas':
      return (
        <g>
          {/* Jendela malam & bintang berkedip */}
          <rect x="22" y="16" width="54" height="44" rx="4" fill="#1E293B" stroke="#18181B" strokeWidth="2.5" />
          <circle cx="40" cy="30" r="2.5" fill="#FDE047" className="animate-pixel-sparkle" />
          <circle cx="60" cy="40" r="2" fill="#FFFFFF" className="animate-pixel-sparkle [animation-delay:500ms]" />
          <path d="M58 24 A7 7 0 1 0 64 34 A5.5 5.5 0 1 1 58 24" fill="#FDE047" />
          {/* Meja belajar */}
          <rect x="0" y="78" width="220" height="32" fill="#FDBA74" stroke="#18181B" strokeWidth="2.5" />
          {/* Buku catatan terbuka */}
          <rect x="74" y="66" width="66" height="20" rx="3" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <line x1="107" y1="66" x2="107" y2="86" stroke="#18181B" strokeWidth="2" />
          <line x1="82" y1="73" x2="100" y2="73" stroke="#3B82F6" strokeWidth="2" />
          <line x1="114" y1="73" x2="132" y2="73" stroke="#3B82F6" strokeWidth="2" />
          {/* Lampu meja hangat */}
          <polygon points="154,32 184,32 198,78 138,78" fill="#FEF08A" opacity="0.55" className="animate-status-pulse" />
          <rect x="166" y="42" width="5" height="36" fill="#18181B" />
          <path d="M150 42 L168 24 L186 42 Z" fill="#FACC15" stroke="#18181B" strokeWidth="2.5" />
          {/* Bohlam ide untuk adegan S2C / S3 */}
          {sceneId === 'S2C' || sceneId === 'S3' ? (
            <circle cx="107" cy="40" r="10" fill="#FDE047" stroke="#18181B" strokeWidth="2" className="animate-float" />
          ) : null}
        </g>
      );

    default:
      return (
        <g>
          <g className="animate-wave-drift">
            <rect x="18" y="18" width="44" height="12" rx="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          </g>
          <g className="animate-float">
            <rect x="52" y="38" width="66" height="34" rx="10" fill="#FDE047" stroke="#18181B" strokeWidth="2.5" />
            <circle cx="72" cy="55" r="3.5" fill="#18181B" />
            <circle cx="85" cy="55" r="3.5" fill="#18181B" />
            <circle cx="98" cy="55" r="3.5" fill="#18181B" />
          </g>
          <g className="animate-float [animation-delay:550ms]">
            <rect x="128" y="54" width="52" height="28" rx="9" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" />
            <line x1="140" y1="68" x2="168" y2="68" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <rect x="164" y="20" width="8" height="8" fill="#F472B6" stroke="#18181B" strokeWidth="1.5" className="animate-pixel-sparkle" />
        </g>
      );
  }
}
