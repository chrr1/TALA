import { cn } from '@/lib/cn';

interface PixelBackgroundProps {
  caseId: string;
  sceneId?: string;
  isEnding?: boolean;
  className?: string;
}

/**
 * Latar panggung pixel-art penuh layar (SVG `crispEdges`) yang berbeda
 * untuk tiap cerita dan ikut berubah nuansa saat adegan penyelidikan / ending.
 */
export function PixelBackground({
  caseId,
  sceneId = 'S1',
  isEnding = false,
  className,
}: PixelBackgroundProps) {
  const upperScene = sceneId.toUpperCase();
  const isClear = isEnding || upperScene === 'S4' || upperScene === 'S2C' || upperScene === 'S3';

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden select-none', className)}
    >
      <svg
        viewBox="0 0 160 90"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
        className="h-full w-full"
      >
        {renderPixelWorld(caseId, isClear, isEnding)}
      </svg>

      {/* Lapisan gradien halus bawah agar kotak dialog & karakter selalu kontras */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/35 via-ink/10 to-transparent" />
    </div>
  );
}

function renderPixelWorld(caseId: string, isClear: boolean, isEnding: boolean) {
  switch (caseId) {
    case 'sungai-hitam-di-desa-kami':
      return (
        <g>
          {/* Langit desa berlapis pixel */}
          <rect x="0" y="0" width="160" height="22" fill={isClear ? '#60A5FA' : '#94A3B8'} />
          <rect x="0" y="22" width="160" height="18" fill={isClear ? '#93C5FD' : '#CBD5E1'} />
          <rect x="0" y="40" width="160" height="18" fill={isClear ? '#DBEAFE' : '#E2E8F0'} />

          {/* Matahari pixel */}
          <rect x="128" y="8" width="14" height="14" fill="#FDE047" />
          <rect x="130" y="6" width="10" height="18" fill="#FDE047" opacity="0.4" />

          {/* Awan bergerak */}
          <g className="animate-wave-drift">
            <rect x="18" y="10" width="22" height="5" fill="#FFFFFF" />
            <rect x="22" y="7" width="12" height="4" fill="#FFFFFF" />
            <rect x="78" y="16" width="26" height="5" fill="#FFFFFF" opacity="0.9" />
            <rect x="84" y="13" width="14" height="4" fill="#FFFFFF" opacity="0.9" />
          </g>

          {/* Pegunungan pixel jauh */}
          <rect x="0" y="46" width="44" height="16" fill="#64748B" />
          <rect x="8" y="38" width="28" height="10" fill="#64748B" />
          <rect x="14" y="33" width="16" height="6" fill="#475569" />
          <rect x="108" y="44" width="52" height="18" fill="#64748B" />
          <rect x="118" y="36" width="32" height="10" fill="#475569" />

          {/* Bukit hijau desa */}
          <rect x="0" y="54" width="160" height="14" fill="#4ADE80" />
          <rect x="0" y="52" width="60" height="4" fill="#86EFAC" />
          <rect x="92" y="52" width="68" height="4" fill="#86EFAC" />

          {/* Pabrik tahu di sisi kiri */}
          <rect x="12" y="42" width="28" height="18" fill="#FEF3C7" />
          <rect x="10" y="38" width="32" height="5" fill="#EA580C" />
          <rect x="12" y="35" width="28" height="4" fill="#FB923C" />
          <rect x="31" y="25" width="6" height="14" fill="#64748B" />
          <rect x="16" y="48" width="6" height="6" fill="#38BDF8" />
          <rect x="26" y="47" width="8" height="13" fill="#78350F" />
          {/* Asap mengepul */}
          <rect x="32" y="20" width="5" height="5" fill="#E2E8F0" className="animate-smoke-rise" />
          <rect x="36" y="15" width="6" height="5" fill="#CBD5E1" className="animate-smoke-rise [animation-delay:900ms]" />

          {/* Pohon pixel di kanan */}
          <g className="animate-sway-soft">
            <rect x="132" y="44" width="4" height="14" fill="#78350F" />
            <rect x="125" y="34" width="18" height="12" fill="#16A34A" />
            <rect x="128" y="30" width="12" height="6" fill="#22C55E" />
          </g>
          <g className="animate-sway-soft [animation-delay:400ms]">
            <rect x="108" y="46" width="3" height="12" fill="#78350F" />
            <rect x="103" y="38" width="13" height="9" fill="#15803D" />
          </g>

          {/* Sungai Kaliwangi (berubah jernih saat cek bukti / ending!) */}
          <rect x="0" y="64" width="160" height="26" fill={isClear ? '#0EA5E9' : '#334155'} />
          <rect x="0" y="64" width="160" height="3" fill={isClear ? '#38BDF8' : '#475569'} />
          <g className="animate-wave-drift">
            <rect x="8" y="70" width="18" height="2" fill={isClear ? '#BAE6FD' : '#64748B'} />
            <rect x="46" y="74" width="24" height="2" fill={isClear ? '#BAE6FD' : '#64748B'} />
            <rect x="92" y="70" width="20" height="2" fill={isClear ? '#BAE6FD' : '#64748B'} />
            <rect x="128" y="76" width="22" height="2" fill={isClear ? '#BAE6FD' : '#64748B'} />
            <rect x="20" y="81" width="28" height="2" fill={isClear ? '#E0F2FE' : '#475569'} />
            <rect x="80" y="82" width="26" height="2" fill={isClear ? '#E0F2FE' : '#475569'} />
          </g>

          {/* Tepian rumput depan */}
          <rect x="0" y="62" width="160" height="2" fill="#16A34A" />
          {isEnding ? renderSkySparkles() : null}
        </g>
      );

    case 'kancil-dan-kebun-timun':
      return (
        <g>
          {/* Langit sore hangat kebun */}
          <rect x="0" y="0" width="160" height="20" fill="#F97316" opacity="0.85" />
          <rect x="0" y="20" width="160" height="18" fill="#FDBA74" />
          <rect x="0" y="38" width="160" height="20" fill="#FEF08A" />

          {/* Matahari besar terbenam */}
          <rect x="116" y="20" width="24" height="24" fill="#FEF9C3" />
          <rect x="120" y="24" width="16" height="16" fill="#FDE047" className="animate-status-pulse" />

          {/* Awan sore */}
          <g className="animate-wave-drift">
            <rect x="16" y="12" width="28" height="5" fill="#FFEDD5" />
            <rect x="22" y="9" width="16" height="4" fill="#FFF7ED" />
            <rect x="66" y="18" width="24" height="4" fill="#FFEDD5" />
          </g>

          {/* Bukit hutan belakang */}
          <rect x="0" y="48" width="160" height="16" fill="#15803D" />
          <rect x="0" y="44" width="54" height="6" fill="#16A34A" />
          <rect x="86" y="42" width="74" height="8" fill="#16A34A" />

          {/* Pohon hutan pixel */}
          {[10, 32, 134, 148].map((x, idx) => (
            <g key={x} className={idx % 2 === 0 ? 'animate-sway-soft' : 'animate-sway-soft [animation-delay:500ms]'}>
              <rect x={x + 4} y="38" width="4" height="14" fill="#78350F" />
              <rect x={x} y="28" width="12" height="12" fill="#14532D" />
              <rect x={x + 2} y="24" width="8" height="6" fill="#16A34A" />
            </g>
          ))}

          {/* Tanah kebun & barisan timun */}
          <rect x="0" y="60" width="160" height="30" fill="#84CC16" />
          <rect x="0" y="72" width="160" height="18" fill="#65A30D" />

          {/* Pagar kayu */}
          {[8, 22, 36, 50, 64, 78, 92, 106, 120, 134, 148].map((x) => (
            <rect key={x} x={x} y="50" width="4" height="16" fill="#D97706" />
          ))}
          <rect x="0" y="54" width="160" height="2" fill="#B45309" />
          <rect x="0" y="60" width="160" height="2" fill="#B45309" />

          {/* Semak timun pixel */}
          <rect x="18" y="74" width="16" height="6" fill="#15803D" />
          <rect x="22" y="76" width="8" height="4" fill="#22C55E" />
          <rect x="96" y="76" width="18" height="6" fill="#15803D" />
          <rect x="102" y="78" width="8" height="4" fill="#22C55E" />
          <rect x="128" y="72" width="14" height="6" fill="#15803D" />

          {/* Tetes air segar saat rekonsiliasi/clear */}
          {isClear ? (
            <g className="animate-float">
              <rect x="64" y="28" width="3" height="5" fill="#38BDF8" />
              <rect x="86" y="22" width="3" height="5" fill="#7DD3FC" />
              <rect x="104" y="34" width="3" height="5" fill="#38BDF8" />
            </g>
          ) : null}
          {isEnding ? renderSkySparkles() : null}
        </g>
      );

    case 'lomba-hutan-kura-kura-kelinci':
      return (
        <g>
          {/* Langit cerah arena lomba */}
          <rect x="0" y="0" width="160" height="24" fill="#38BDF8" />
          <rect x="0" y="24" width="160" height="22" fill="#7DD3FC" />
          <rect x="0" y="46" width="160" height="14" fill="#BAE6FD" />

          {/* Matahari ceria */}
          <rect x="16" y="8" width="16" height="16" fill="#FDE047" />

          {/* Awan bergerak */}
          <g className="animate-wave-drift">
            <rect x="52" y="10" width="28" height="6" fill="#FFFFFF" />
            <rect x="58" y="6" width="16" height="5" fill="#FFFFFF" />
            <rect x="112" y="14" width="26" height="5" fill="#FFFFFF" />
          </g>

          {/* Barisan pohon pinus hutan */}
          {[6, 26, 48, 92, 114, 138].map((x) => (
            <g key={x}>
              <rect x={x + 5} y="44" width="4" height="14" fill="#78350F" />
              <rect x={x} y="38" width="14" height="8" fill="#15803D" />
              <rect x={x + 2} y="31" width="10" height="8" fill="#16A34A" />
              <rect x={x + 4} y="25" width="6" height="7" fill="#22C55E" />
            </g>
          ))}

          {/* Rumput & lintasan tanah */}
          <rect x="0" y="56" width="160" height="8" fill="#4ADE80" />
          <rect x="0" y="64" width="160" height="26" fill="#FDBA74" />
          <rect x="0" y="64" width="160" height="2" fill="#EA580C" />
          <rect x="0" y="76" width="160" height="2" fill="#FFFFFF" opacity="0.85" />
          <rect x="0" y="88" width="160" height="2" fill="#EA580C" />

          {/* Tiang bendera garis finis */}
          <rect x="128" y="28" width="3" height="38" fill="#18181B" />
          <g className="animate-sway-soft">
            <rect x="131" y="28" width="18" height="12" fill="#FFFFFF" />
            <rect x="131" y="28" width="6" height="6" fill="#18181B" />
            <rect x="143" y="28" width="6" height="6" fill="#18181B" />
            <rect x="137" y="34" width="6" height="6" fill="#18181B" />
          </g>

          {/* Bendera segitiga warna-warni */}
          <rect x="0" y="18" width="160" height="1" fill="#18181B" opacity="0.4" />
          {[14, 34, 54, 74, 94, 114].map((x, idx) => (
            <rect
              key={x}
              x={x}
              y="19"
              width="6"
              height="4"
              fill={idx % 3 === 0 ? '#F472B6' : idx % 3 === 1 ? '#FDE047' : '#3B82F6'}
            />
          ))}

          {/* Huruf Zzz melayang di adegan awal */}
          {!isClear ? (
            <text x="58" y="34" fontSize="6" fontWeight="900" fill="#1E293B" className="animate-zzz-float">
              Z
            </text>
          ) : null}
          {isEnding ? renderSkySparkles() : null}
        </g>
      );

    case 'informasi-tanpa-sumber':
      return (
        <g>
          {/* Ruang kelas malam / senja digital */}
          <rect x="0" y="0" width="160" height="90" fill="#E0E7FF" />
          <rect x="0" y="0" width="160" height="60" fill="#C7D2FE" />

          {/* Jendela kelas besar memperlihatkan kota senja */}
          {[16, 62, 108].map((x) => (
            <g key={x}>
              <rect x={x} y="10" width="34" height="36" fill="#1E293B" />
              <rect x={x} y="10" width="34" height="36" fill="none" stroke="#FFFFFF" strokeWidth="2" />
              <rect x={x + 16} y="10" width="2" height="36" fill="#FFFFFF" />
              {/* Gedung siluet kota */}
              <rect x={x + 4} y="28" width="8" height="18" fill="#334155" />
              <rect x={x + 14} y="22" width="10" height="24" fill="#475569" />
              <rect x={x + 25} y="32" width="6" height="14" fill="#334155" />
              {/* Lampu jendela */}
              <rect x={x + 6} y="32" width="2" height="2" fill="#FDE047" />
              <rect x={x + 18} y="26" width="2" height="2" fill="#FDE047" className="animate-pixel-sparkle" />
              <rect x={x + 20} y="34" width="2" height="2" fill="#38BDF8" />
            </g>
          ))}

          {/* Papan pengumuman & ikon notifikasi melayang */}
          <rect x="0" y="58" width="160" height="32" fill="#A5B4FC" />
          <rect x="0" y="58" width="160" height="3" fill="#4F46E5" />

          <g className="animate-float">
            <rect x="44" y="20" width="12" height="8" fill={isClear ? '#4ADE80' : '#F472B6'} />
            <rect x="48" y="22" width="4" height="4" fill="#FFFFFF" />
          </g>
          <g className="animate-float [animation-delay:700ms]">
            <rect x="98" y="26" width="14" height="8" fill={isClear ? '#38BDF8' : '#FDE047'} />
            <rect x="102" y="28" width="6" height="2" fill="#18181B" />
          </g>
          {isEnding ? renderSkySparkles() : null}
        </g>
      );

    case 'dilema-jawaban-tugas':
      return (
        <g>
          {/* Dinding kamar belajar malam hangat */}
          <rect x="0" y="0" width="160" height="62" fill="#312E81" />
          <rect x="0" y="0" width="160" height="40" fill="#1E1B4B" />

          {/* Jendela kamar menghadap langit malam berbintang */}
          <rect x="50" y="8" width="60" height="40" fill="#0F172A" />
          <rect x="50" y="8" width="60" height="40" fill="none" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="79" y="8" width="2" height="40" fill="#94A3B8" />
          <rect x="50" y="27" width="60" height="2" fill="#94A3B8" />
          {/* Bulan & bintang pixel */}
          <rect x="92" y="13" width="8" height="8" fill="#FDE047" />
          <rect x="95" y="13" width="5" height="6" fill="#0F172A" />
          <rect x="58" y="14" width="2" height="2" fill="#FFFFFF" className="animate-pixel-sparkle" />
          <rect x="68" y="20" width="2" height="2" fill="#FDE047" className="animate-pixel-sparkle [animation-delay:450ms]" />
          <rect x="62" y="34" width="2" height="2" fill="#BAE6FD" className="animate-pixel-sparkle [animation-delay:850ms]" />
          <rect x="98" y="36" width="2" height="2" fill="#FFFFFF" className="animate-pixel-sparkle [animation-delay:250ms]" />

          {/* Rak buku di kiri */}
          <rect x="8" y="20" width="28" height="36" fill="#78350F" />
          <rect x="10" y="24" width="24" height="2" fill="#B45309" />
          <rect x="10" y="36" width="24" height="2" fill="#B45309" />
          <rect x="12" y="26" width="4" height="10" fill="#F472B6" />
          <rect x="17" y="28" width="4" height="8" fill="#38BDF8" />
          <rect x="22" y="26" width="5" height="10" fill="#FDE047" />

          {/* Cahaya lampu belajar hangat di kanan */}
          <polygon points="126,28 144,28 158,64 112,64" fill="#FEF08A" opacity="0.28" className="animate-status-pulse" />
          <rect x="134" y="34" width="3" height="28" fill="#CBD5E1" />
          <rect x="126" y="24" width="19" height="10" fill="#FACC15" />

          {/* Meja belajar kayu depan */}
          <rect x="0" y="62" width="160" height="28" fill="#92400E" />
          <rect x="0" y="62" width="160" height="3" fill="#F59E0B" />

          {/* Partikel cahaya melayang */}
          <g className="animate-float">
            <rect x="124" y="42" width="2" height="2" fill="#FEF08A" />
            <rect x="142" y="48" width="2" height="2" fill="#FEF08A" />
          </g>
          {isEnding ? renderSkySparkles() : null}
        </g>
      );

    case 'grup-tanpa-rani':
      return (
        <g>
          {/* Dinding koridor sekolah pixel */}
          <rect x="0" y="0" width="160" height="60" fill={isClear ? '#FEF3C7' : '#CBD5E1'} />
          <rect x="0" y="0" width="160" height="10" fill={isClear ? '#FDE68A' : '#94A3B8'} />

          {/* Deretan jendela lorong menghadap langit luar */}
          {[54, 88].map((x) => (
            <g key={x}>
              <rect x={x} y="14" width="26" height="28" fill={isClear ? '#7DD3FC' : '#64748B'} />
              <rect x={x} y="14" width="26" height="28" fill="none" stroke="#FFFFFF" strokeWidth="2" />
              <rect x={x + 12} y="14" width="2" height="28" fill="#FFFFFF" />
              <g className="animate-wave-drift">
                <rect x={x + 4} y="20" width="8" height="3" fill="#FFFFFF" opacity="0.85" />
              </g>
            </g>
          ))}

          {/* Loker sekolah di kiri */}
          {[8, 22, 36].map((x) => (
            <g key={x}>
              <rect x={x} y="18" width="12" height="44" fill={isClear ? '#60A5FA' : '#475569'} />
              <rect x={x + 2} y="22" width="8" height="2" fill="#1E293B" opacity="0.5" />
              <rect x={x + 2} y="26" width="8" height="2" fill="#1E293B" opacity="0.5" />
              <rect x={x + 9} y="38" width="1.5" height="4" fill="#FDE047" />
            </g>
          ))}

          {/* Papan mading sekolah di kanan */}
          <rect x="124" y="18" width="28" height="22" fill="#D97706" />
          <rect x="126" y="20" width="24" height="18" fill="#FEF9C3" />
          <rect x="129" y="23" width="8" height="6" fill="#F472B6" />
          <rect x="139" y="24" width="8" height="8" fill="#38BDF8" />
          <rect x="129" y="31" width="10" height="5" fill="#86EFAC" />

          {/* Berkas cahaya hangat dari jendela saat adegan ruang BK / ending */}
          {isClear ? (
            <g opacity="0.28" className="animate-status-pulse">
              <polygon points="54,42 80,42 104,90 42,90" fill="#FEF08A" />
              <polygon points="88,42 114,42 140,90 76,90" fill="#FEF08A" />
            </g>
          ) : null}

          {/* Lantai ubin koridor */}
          <rect x="0" y="60" width="160" height="30" fill={isClear ? '#FDE68A' : '#94A3B8'} />
          <rect x="0" y="60" width="160" height="3" fill={isClear ? '#F59E0B' : '#64748B'} />
          {[0, 20, 40, 60, 80, 100, 120, 140].map((x) => (
            <rect key={x} x={x} y="74" width="12" height="2" fill="#FFFFFF" opacity="0.4" />
          ))}
          {isEnding ? renderSkySparkles() : null}
        </g>
      );

    default:
      return (
        <g>
          <rect x="0" y="0" width="160" height="26" fill="#38BDF8" />
          <rect x="0" y="26" width="160" height="24" fill="#BAE6FD" />
          <rect x="124" y="10" width="14" height="14" fill="#FDE047" />
          <g className="animate-wave-drift">
            <rect x="20" y="14" width="26" height="5" fill="#FFFFFF" />
            <rect x="76" y="18" width="22" height="5" fill="#FFFFFF" />
          </g>
          <rect x="0" y="50" width="160" height="40" fill="#4ADE80" />
          <rect x="0" y="64" width="160" height="26" fill="#22C55E" />
          {renderSkySparkles()}
        </g>
      );
  }
}

function renderSkySparkles() {
  return (
    <g>
      <rect x="22" y="24" width="4" height="4" fill="#FDE047" className="animate-pixel-sparkle" />
      <rect x="74" y="16" width="4" height="4" fill="#F472B6" className="animate-pixel-sparkle [animation-delay:300ms]" />
      <rect x="116" y="26" width="4" height="4" fill="#FFFFFF" className="animate-pixel-sparkle [animation-delay:650ms]" />
      <rect x="144" y="34" width="4" height="4" fill="#38BDF8" className="animate-pixel-sparkle [animation-delay:950ms]" />
    </g>
  );
}
