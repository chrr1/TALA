import { cn } from '@/lib/cn';

interface UserAvatarProps {
  className?: string;
}

/**
 * Avatar siswa bergaya pixel-kartun, sepasang dengan maskot Tala.
 * Dibangun di grid 24x24 (`crispEdges`) dan diukur lewat pembungkus agar
 * mudah dipakai di kartu aktor maupun gelembung obrolan.
 */
export function UserAvatar({ className }: UserAvatarProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={cn('block h-full w-full select-none', className)}
    >
      {/* Bayangan pijakan */}
      <rect x="6" y="22" width="12" height="1" fill="#18181B" opacity="0.18" />

      {/* Bahu dan kaos */}
      <rect x="7" y="16" width="10" height="1" fill="#18181B" />
      <rect x="5" y="17" width="2" height="1" fill="#18181B" />
      <rect x="17" y="17" width="2" height="1" fill="#18181B" />
      <rect x="4" y="18" width="1" height="3" fill="#18181B" />
      <rect x="19" y="18" width="1" height="3" fill="#18181B" />
      <rect x="4" y="21" width="16" height="1" fill="#18181B" />

      <rect x="7" y="17" width="10" height="1" fill="#F472B6" />
      <rect x="5" y="18" width="14" height="3" fill="#F472B6" />
      <rect x="15" y="18" width="4" height="3" fill="#DB2777" />
      <rect x="6" y="18" width="3" height="1" fill="#F9A8D4" />
      <rect x="9" y="17" width="1" height="1" fill="#FFFFFF" />
      <rect x="14" y="17" width="1" height="1" fill="#FFFFFF" />

      {/* Leher */}
      <rect x="10" y="15" width="4" height="1" fill="#FCD9B6" />
      <rect x="10" y="16" width="4" height="1" fill="#E8A47A" />

      {/* Kepala: outline, rambut, dan wajah */}
      <rect x="8" y="2" width="8" height="1" fill="#18181B" />
      <rect x="6" y="3" width="2" height="1" fill="#18181B" />
      <rect x="8" y="3" width="8" height="1" fill="#3F3F46" />
      <rect x="16" y="3" width="2" height="1" fill="#18181B" />

      <rect x="5" y="4" width="1" height="10" fill="#18181B" />
      <rect x="18" y="4" width="1" height="10" fill="#18181B" />
      <rect x="6" y="4" width="12" height="3" fill="#3F3F46" />
      <rect x="8" y="4" width="4" height="1" fill="#52525B" />

      {/* Poni terbelah */}
      <rect x="6" y="7" width="4" height="1" fill="#3F3F46" />
      <rect x="10" y="7" width="4" height="1" fill="#FCD9B6" />
      <rect x="14" y="7" width="4" height="1" fill="#3F3F46" />
      <rect x="6" y="8" width="1" height="1" fill="#3F3F46" />
      <rect x="7" y="8" width="10" height="1" fill="#FCD9B6" />
      <rect x="17" y="8" width="1" height="1" fill="#3F3F46" />

      {/* Wajah */}
      <rect x="6" y="9" width="12" height="5" fill="#FCD9B6" />
      <rect x="6" y="14" width="2" height="1" fill="#18181B" />
      <rect x="8" y="14" width="8" height="1" fill="#FCD9B6" />
      <rect x="16" y="14" width="2" height="1" fill="#18181B" />
      <rect x="8" y="13" width="8" height="1" fill="#F3C19D" />

      {/* Mata */}
      <rect x="8" y="10" width="2" height="2" fill="#18181B" />
      <rect x="8" y="10" width="1" height="1" fill="#FFFFFF" />
      <rect x="14" y="10" width="2" height="2" fill="#18181B" />
      <rect x="14" y="10" width="1" height="1" fill="#FFFFFF" />

      {/* Pipi dan senyum */}
      <rect x="6" y="12" width="2" height="1" fill="#FCA5A5" />
      <rect x="16" y="12" width="2" height="1" fill="#FCA5A5" />
      <rect x="11" y="12" width="1" height="1" fill="#E8A47A" />
      <rect x="10" y="13" width="4" height="1" fill="#18181B" />
    </svg>
  );
}
