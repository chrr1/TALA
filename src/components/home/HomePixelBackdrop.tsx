/**
 * Latar pixel-art ceria khusus bagian Hero beranda.
 * Menggunakan SVG `crispEdges` ringan tanpa aset gambar eksternal.
 */
export function HomePixelBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 320 140"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
        className="h-full w-full"
      >
        {/* Langit pastel berlapis pixel */}
        <rect x="0" y="0" width="320" height="44" fill="#BAE6FD" />
        <rect x="0" y="44" width="320" height="36" fill="#E0F2FE" />
        <rect x="0" y="80" width="320" height="36" fill="#F0F9FF" />

        {/* Matahari pixel ceria di kanan atas */}
        <rect x="272" y="10" width="22" height="22" fill="#FEF08A" opacity="0.7" />
        <rect x="276" y="14" width="14" height="14" fill="#FDE047" className="animate-status-pulse" />

        {/* Awan-awan pixel bergerak santai */}
        <g className="animate-wave-drift">
          <rect x="18" y="14" width="38" height="8" fill="#FFFFFF" />
          <rect x="26" y="8" width="22" height="7" fill="#FFFFFF" />
          <rect x="128" y="20" width="44" height="8" fill="#FFFFFF" opacity="0.95" />
          <rect x="138" y="14" width="24" height="7" fill="#FFFFFF" opacity="0.95" />
        </g>
        <g className="animate-wave-drift [animation-delay:1200ms]">
          <rect x="210" y="28" width="34" height="7" fill="#FFFFFF" opacity="0.9" />
          <rect x="218" y="23" width="18" height="6" fill="#FFFFFF" opacity="0.9" />
          <rect x="64" y="44" width="28" height="6" fill="#FFFFFF" opacity="0.75" />
        </g>

        {/* Bintang & pixel sparkle warna-warni */}
        <rect x="52" y="24" width="4" height="4" fill="#F472B6" className="animate-pixel-sparkle" />
        <rect x="108" y="12" width="4" height="4" fill="#FACC15" className="animate-pixel-sparkle [animation-delay:500ms]" />
        <rect x="194" y="14" width="4" height="4" fill="#3B82F6" className="animate-pixel-sparkle [animation-delay:900ms]" />
        <rect x="256" y="46" width="4" height="4" fill="#FB923C" className="animate-pixel-sparkle [animation-delay:300ms]" />
        <rect x="16" y="54" width="4" height="4" fill="#FDE047" className="animate-pixel-sparkle [animation-delay:700ms]" />

        {/* Bukit pixel berlapis di bawah */}
        <rect x="0" y="112" width="320" height="28" fill="#86EFAC" />
        <rect x="0" y="106" width="84" height="8" fill="#86EFAC" />
        <rect x="16" y="100" width="48" height="7" fill="#86EFAC" />
        <rect x="208" y="104" width="112" height="10" fill="#86EFAC" />
        <rect x="234" y="98" width="66" height="7" fill="#86EFAC" />

        {/* Pohon pixel mungil di kejauhan */}
        <g className="animate-sway-soft">
          <rect x="34" y="92" width="4" height="10" fill="#92400E" />
          <rect x="28" y="84" width="16" height="9" fill="#16A34A" />
          <rect x="31" y="80" width="10" height="5" fill="#22C55E" />
        </g>
        <g className="animate-sway-soft [animation-delay:600ms]">
          <rect x="262" y="90" width="4" height="10" fill="#92400E" />
          <rect x="256" y="82" width="16" height="9" fill="#15803D" />
          <rect x="259" y="78" width="10" height="5" fill="#22C55E" />
        </g>

        {/* Pita rumput depan & bunga pixel kecil */}
        <rect x="0" y="126" width="320" height="14" fill="#4ADE80" />
        <rect x="22" y="122" width="3" height="3" fill="#FDE047" />
        <rect x="88" y="120" width="3" height="3" fill="#F472B6" />
        <rect x="156" y="124" width="3" height="3" fill="#FFFFFF" />
        <rect x="218" y="121" width="3" height="3" fill="#FDE047" />
        <rect x="292" y="123" width="3" height="3" fill="#F472B6" />
      </svg>

      {/* Garis border pixel tegas di batas bawah hero */}
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-ink" />
    </div>
  );
}
