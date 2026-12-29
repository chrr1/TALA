import { cn } from '@/lib/cn';
import type { CharacterMood } from '@/lib/storyChat';

interface CharacterPortraitProps {
  name: string;
  mood?: CharacterMood;
  className?: string;
}

type AnimalKind =
  | 'kancil'
  | 'kelinci'
  | 'kura'
  | 'tupai'
  | 'bebek'
  | 'rusa'
  | 'pipit'
  | 'landak';

function detectAnimal(cleanName: string): AnimalKind | null {
  if (cleanName.includes('kancil')) return 'kancil';
  if (cleanName.includes('kelinci')) return 'kelinci';
  if (cleanName.includes('kura')) return 'kura';
  if (cleanName.includes('tupai')) return 'tupai';
  if (cleanName.includes('bebek')) return 'bebek';
  if (cleanName.includes('rusa')) return 'rusa';
  if (cleanName.includes('pipit')) return 'pipit';
  if (cleanName.includes('landak')) return 'landak';
  return null;
}

interface HumanPreset {
  skin: string;
  hair: string;
  shirt: string;
  shirtShade: string;
  accessory?: 'caping' | 'peci' | 'glasses' | 'headphones' | 'cap' | 'hijab' | 'apron' | 'bow' | 'mustache';
  accessoryColor?: string;
  hijabColor?: string;
}

const HUMAN_PRESETS: Array<{ match: string; preset: HumanPreset }> = [
  {
    match: 'pak tani',
    preset: {
      skin: '#E0A87A',
      hair: '#27272A',
      shirt: '#22C55E',
      shirtShade: '#15803D',
      accessory: 'caping',
      accessoryColor: '#EAB308',
    },
  },
  {
    match: 'pak darto',
    preset: {
      skin: '#E5B084',
      hair: '#3F3F46',
      shirt: '#F8FAFC',
      shirtShade: '#CBD5E1',
      accessory: 'mustache',
      accessoryColor: '#18181B',
    },
  },
  {
    match: 'pak rt',
    preset: {
      skin: '#E0A87A',
      hair: '#27272A',
      shirt: '#2563EB',
      shirtShade: '#1D4ED8',
      accessory: 'peci',
      accessoryColor: '#18181B',
    },
  },
  {
    match: 'bu sinta',
    preset: {
      skin: '#FCD9B6',
      hair: '#27272A',
      shirt: '#0EA5E9',
      shirtShade: '#0369A1',
      accessory: 'hijab',
      hijabColor: '#A855F7',
    },
  },
  {
    match: 'bu dina',
    preset: {
      skin: '#F5C9A2',
      hair: '#27272A',
      shirt: '#14B8A6',
      shirtShade: '#0F766E',
      accessory: 'glasses',
      accessoryColor: '#18181B',
    },
  },
  {
    match: 'bu rina',
    preset: {
      skin: '#F5C9A2',
      hair: '#451A03',
      shirt: '#F97316',
      shirtShade: '#C2410C',
      accessory: 'hijab',
      hijabColor: '#FDE047',
    },
  },
  {
    match: 'bu rini',
    preset: {
      skin: '#FCD9B6',
      hair: '#3F3F46',
      shirt: '#EC4899',
      shirtShade: '#BE185D',
      accessory: 'apron',
      accessoryColor: '#FFFFFF',
    },
  },
  {
    match: 'tetangga',
    preset: {
      skin: '#E8B48A',
      hair: '#52525B',
      shirt: '#8B5CF6',
      shirtShade: '#6D28D9',
      accessory: 'apron',
      accessoryColor: '#FEF08A',
    },
  },
  {
    match: 'riko',
    preset: {
      skin: '#FCD9B6',
      hair: '#18181B',
      shirt: '#3B82F6',
      shirtShade: '#1D4ED8',
      accessory: 'headphones',
      accessoryColor: '#FACC15',
    },
  },
  {
    match: 'raka',
    preset: {
      skin: '#E8B48A',
      hair: '#27272A',
      shirt: '#22C55E',
      shirtShade: '#15803D',
      accessory: 'cap',
      accessoryColor: '#EF4444',
    },
  },
  {
    match: 'bagas',
    preset: {
      skin: '#F0BC8E',
      hair: '#451A03',
      shirt: '#FB923C',
      shirtShade: '#EA580C',
      accessory: 'glasses',
      accessoryColor: '#18181B',
    },
  },
  {
    match: 'andi',
    preset: {
      skin: '#FCD9B6',
      hair: '#1E293B',
      shirt: '#0EA5E9',
      shirtShade: '#0369A1',
    },
  },
  {
    match: 'maya',
    preset: {
      skin: '#FCD9B6',
      hair: '#3F2718',
      shirt: '#FDE047',
      shirtShade: '#EAB308',
      accessory: 'bow',
      accessoryColor: '#EC4899',
    },
  },
  {
    match: 'nadia',
    preset: {
      skin: '#FDE2C8',
      hair: '#18181B',
      shirt: '#C084FC',
      shirtShade: '#9333EA',
      accessory: 'bow',
      accessoryColor: '#38BDF8',
    },
  },
  {
    match: 'salsa',
    preset: {
      skin: '#FCD9B6',
      hair: '#27272A',
      shirt: '#38BDF8',
      shirtShade: '#0284C7',
      accessory: 'hijab',
      hijabColor: '#F472B6',
    },
  },
  {
    match: 'rani',
    preset: {
      skin: '#FDE2C8',
      hair: '#1E293B',
      shirt: '#7DD3FC',
      shirtShade: '#0284C7',
    },
  },
  {
    match: 'dira',
    preset: {
      skin: '#FCD9B6',
      hair: '#3F2718',
      shirt: '#FB7185',
      shirtShade: '#BE123C',
      accessory: 'bow',
      accessoryColor: '#FDE047',
    },
  },
  {
    match: 'bimo',
    preset: {
      skin: '#E8B48A',
      hair: '#27272A',
      shirt: '#FACC15',
      shirtShade: '#CA8A04',
      accessory: 'cap',
      accessoryColor: '#1E293B',
    },
  },
  {
    match: 'citra',
    preset: {
      skin: '#FCD9B6',
      hair: '#27272A',
      shirt: '#5EEAD4',
      shirtShade: '#0F766E',
      accessory: 'hijab',
      hijabColor: '#0D9488',
    },
  },
  {
    match: 'bu lestari',
    preset: {
      skin: '#F5C9A2',
      hair: '#3F3F46',
      shirt: '#86EFAC',
      shirtShade: '#15803D',
      accessory: 'glasses',
      accessoryColor: '#18181B',
    },
  },
];

const FALLBACK_SHIRTS = [
  ['#3B82F6', '#1D4ED8'],
  ['#FB923C', '#EA580C'],
  ['#A855F7', '#7E22CE'],
  ['#10B981', '#047857'],
  ['#F472B6', '#DB2777'],
];

function getHumanPreset(name: string): HumanPreset {
  const clean = name.trim().toLowerCase();
  const found = HUMAN_PRESETS.find((entry) => clean.includes(entry.match));
  if (found) return found.preset;

  let hash = 0;
  for (const ch of clean) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  const [shirt, shirtShade] = FALLBACK_SHIRTS[hash % FALLBACK_SHIRTS.length];
  return {
    skin: hash % 2 === 0 ? '#FCD9B6' : '#E8B48A',
    hair: hash % 3 === 0 ? '#3F2718' : '#27272A',
    shirt,
    shirtShade,
    accessory: hash % 4 === 0 ? 'glasses' : undefined,
    accessoryColor: '#18181B',
  };
}

function MoodEyes({
  mood,
  leftX = 8,
  rightX = 14,
  y = 10,
}: {
  mood: CharacterMood;
  leftX?: number;
  rightX?: number;
  y?: number;
}) {
  if (mood === 'happy') {
    return (
      <g>
        <rect x={leftX} y={y} width="2" height="1" fill="#18181B" />
        <rect x={leftX - 1} y={y + 1} width="1" height="1" fill="#18181B" />
        <rect x={leftX + 2} y={y + 1} width="1" height="1" fill="#18181B" />
        <rect x={rightX} y={y} width="2" height="1" fill="#18181B" />
        <rect x={rightX - 1} y={y + 1} width="1" height="1" fill="#18181B" />
        <rect x={rightX + 2} y={y + 1} width="1" height="1" fill="#18181B" />
      </g>
    );
  }

  const eyeShift = mood === 'thinking' ? 1 : 0;

  return (
    <g className="animate-blink">
      <rect x={leftX + eyeShift} y={y} width="2" height="2" fill="#18181B" />
      <rect x={leftX + eyeShift} y={y} width="1" height="1" fill="#FFFFFF" />
      <rect x={rightX + eyeShift} y={y} width="2" height="2" fill="#18181B" />
      <rect x={rightX + eyeShift} y={y} width="1" height="1" fill="#FFFFFF" />
      {mood === 'worried' ? (
        <>
          <rect x={leftX} y={y - 1} width="2" height="1" fill="#18181B" />
          <rect x={rightX} y={y - 1} width="2" height="1" fill="#18181B" />
        </>
      ) : null}
    </g>
  );
}

function MoodMouth({ mood, x = 10, y = 13 }: { mood: CharacterMood; x?: number; y?: number }) {
  if (mood === 'surprised') {
    return <rect x={x + 1} y={y} width="2" height="2" fill="#18181B" />;
  }
  if (mood === 'worried') {
    return (
      <g>
        <rect x={x + 1} y={y} width="2" height="1" fill="#18181B" />
        <rect x={x} y={y + 1} width="1" height="1" fill="#18181B" />
        <rect x={x + 3} y={y + 1} width="1" height="1" fill="#18181B" />
      </g>
    );
  }
  if (mood === 'happy') {
    return (
      <g>
        <rect x={x} y={y} width="4" height="1" fill="#18181B" />
        <rect x={x + 1} y={y + 1} width="2" height="1" fill="#EF4444" />
      </g>
    );
  }
  return <rect x={x} y={y} width="4" height="1" fill="#18181B" />;
}

/**
 * Potret karakter pixel-kartun 24x24 untuk seluruh tokoh ThinkTrail
 * (hewan fabel, guru, warga desa, dan teman sekelas).
 */
export function CharacterPortrait({ name, mood = 'idle', className }: CharacterPortraitProps) {
  const cleanName = name.trim().toLowerCase();
  const animal = detectAnimal(cleanName);

  return (
    <svg
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={cn('block h-full w-full select-none', className)}
    >
      {/* Bayangan bawah */}
      <rect x="6" y="22" width="12" height="1" fill="#18181B" opacity="0.16" />
      {animal ? renderAnimal(animal, mood) : renderHuman(getHumanPreset(name), mood)}
    </svg>
  );
}

function renderAnimal(kind: AnimalKind, mood: CharacterMood) {
  switch (kind) {
    case 'kancil':
      return (
        <g>
          {/* Telinga lancip */}
          <rect x="5" y="2" width="3" height="4" fill="#D97706" />
          <rect x="4" y="2" width="1" height="4" fill="#18181B" />
          <rect x="5" y="1" width="3" height="1" fill="#18181B" />
          <rect x="6" y="3" width="1" height="2" fill="#FDE68A" />
          <rect x="16" y="2" width="3" height="4" fill="#D97706" />
          <rect x="19" y="2" width="1" height="4" fill="#18181B" />
          <rect x="16" y="1" width="3" height="1" fill="#18181B" />
          <rect x="17" y="3" width="1" height="2" fill="#FDE68A" />
          {/* Badan & syal hijau */}
          <rect x="6" y="16" width="12" height="5" fill="#B45309" />
          <rect x="5" y="17" width="1" height="4" fill="#18181B" />
          <rect x="18" y="17" width="1" height="4" fill="#18181B" />
          <rect x="7" y="15" width="10" height="2" fill="#22C55E" />
          {/* Kepala */}
          <rect x="5" y="5" width="14" height="1" fill="#18181B" />
          <rect x="4" y="6" width="1" height="8" fill="#18181B" />
          <rect x="19" y="6" width="1" height="8" fill="#18181B" />
          <rect x="5" y="6" width="14" height="9" fill="#F59E0B" />
          {/* Moncong krem & hidung */}
          <rect x="8" y="11" width="8" height="4" fill="#FEF3C7" />
          <rect x="11" y="11" width="2" height="2" fill="#18181B" />
          {/* Totol putih pipi */}
          <rect x="6" y="12" width="1" height="1" fill="#FFFFFF" />
          <rect x="17" y="12" width="1" height="1" fill="#FFFFFF" />
          <MoodEyes mood={mood} leftX={7} rightX={15} y={8} />
          <MoodMouth mood={mood} x={10} y={13} />
        </g>
      );

    case 'kelinci':
      return (
        <g>
          {/* Telinga panjang */}
          <rect x="7" y="1" width="3" height="6" fill="#FFFFFF" />
          <rect x="8" y="2" width="1" height="4" fill="#F9A8D4" />
          <rect x="6" y="1" width="1" height="6" fill="#18181B" />
          <rect x="10" y="1" width="1" height="5" fill="#18181B" />
          <rect x="14" y="1" width="3" height="6" fill="#FFFFFF" />
          <rect x="15" y="2" width="1" height="4" fill="#F9A8D4" />
          <rect x="13" y="1" width="1" height="5" fill="#18181B" />
          <rect x="17" y="1" width="1" height="6" fill="#18181B" />
          {/* Badan jersey lari */}
          <rect x="6" y="16" width="12" height="5" fill="#3B82F6" />
          <rect x="9" y="16" width="6" height="2" fill="#FDE047" />
          {/* Kepala */}
          <rect x="5" y="7" width="14" height="9" fill="#FFFFFF" />
          <rect x="4" y="8" width="1" height="7" fill="#18181B" />
          <rect x="19" y="8" width="1" height="7" fill="#18181B" />
          <rect x="6" y="6" width="12" height="1" fill="#18181B" />
          {/* Pipi pink & hidung */}
          <rect x="6" y="13" width="2" height="1" fill="#FBCFE8" />
          <rect x="16" y="13" width="2" height="1" fill="#FBCFE8" />
          <rect x="11" y="12" width="2" height="1" fill="#F472B6" />
          <MoodEyes mood={mood} leftX={7} rightX={15} y={10} />
          <rect x="11" y="14" width="2" height="1" fill="#18181B" />
        </g>
      );

    case 'kura':
      return (
        <g>
          {/* Tempurung belakang */}
          <rect x="4" y="13" width="16" height="8" fill="#166534" />
          <rect x="6" y="14" width="12" height="5" fill="#A16207" />
          <rect x="10" y="14" width="4" height="5" fill="#CA8A04" />
          {/* Kepala bulat hijau */}
          <rect x="6" y="5" width="12" height="10" fill="#4ADE80" />
          <rect x="5" y="6" width="1" height="8" fill="#18181B" />
          <rect x="18" y="6" width="1" height="8" fill="#18181B" />
          <rect x="6" y="4" width="12" height="1" fill="#18181B" />
          <rect x="6" y="15" width="12" height="1" fill="#18181B" />
          {/* Ikat kepala merah */}
          <rect x="6" y="6" width="12" height="2" fill="#EF4444" />
          <MoodEyes mood={mood} leftX={8} rightX={14} y={9} />
          <MoodMouth mood={mood} x={10} y={12} />
        </g>
      );

    case 'tupai':
      return (
        <g>
          {/* Ekor mengembang di samping */}
          <rect x="17" y="4" width="5" height="11" fill="#B45309" />
          <rect x="18" y="5" width="3" height="8" fill="#EA580C" />
          {/* Telinga mungil */}
          <rect x="5" y="3" width="3" height="3" fill="#C2410C" />
          <rect x="14" y="3" width="3" height="3" fill="#C2410C" />
          {/* Badan */}
          <rect x="5" y="16" width="12" height="5" fill="#EA580C" />
          <rect x="8" y="17" width="6" height="4" fill="#FEF3C7" />
          {/* Kepala */}
          <rect x="4" y="6" width="14" height="10" fill="#F97316" />
          <rect x="3" y="7" width="1" height="8" fill="#18181B" />
          <rect x="4" y="5" width="14" height="1" fill="#18181B" />
          <rect x="6" y="11" width="10" height="4" fill="#FFEDD5" />
          <rect x="10" y="11" width="2" height="1" fill="#18181B" />
          <MoodEyes mood={mood} leftX={6} rightX={14} y={8} />
          <MoodMouth mood={mood} x={9} y={13} />
        </g>
      );

    case 'bebek':
      return (
        <g>
          {/* Topi biru kecil */}
          <rect x="7" y="2" width="10" height="3" fill="#3B82F6" />
          <rect x="6" y="4" width="12" height="1" fill="#18181B" />
          {/* Badan */}
          <rect x="5" y="16" width="14" height="5" fill="#FACC15" />
          <rect x="4" y="17" width="1" height="4" fill="#18181B" />
          <rect x="19" y="17" width="1" height="4" fill="#18181B" />
          {/* Kepala kuning cerah */}
          <rect x="5" y="5" width="14" height="11" fill="#FDE047" />
          <rect x="4" y="6" width="1" height="9" fill="#18181B" />
          <rect x="19" y="6" width="1" height="9" fill="#18181B" />
          {/* Paruh oranye */}
          <rect x="8" y="11" width="8" height="3" fill="#FB923C" />
          <rect x="9" y="12" width="6" height="1" fill="#EA580C" />
          <MoodEyes mood={mood} leftX={7} rightX={15} y={8} />
        </g>
      );

    case 'rusa':
      return (
        <g>
          {/* Tanduk cabang */}
          <rect x="5" y="1" width="2" height="5" fill="#78350F" />
          <rect x="3" y="2" width="2" height="2" fill="#78350F" />
          <rect x="17" y="1" width="2" height="5" fill="#78350F" />
          <rect x="19" y="2" width="2" height="2" fill="#78350F" />
          {/* Badan + rompi panitia */}
          <rect x="5" y="16" width="14" height="5" fill="#22C55E" />
          <rect x="10" y="16" width="4" height="5" fill="#FDE047" />
          {/* Kepala coklat hangat */}
          <rect x="5" y="6" width="14" height="10" fill="#B45309" />
          <rect x="4" y="7" width="1" height="8" fill="#18181B" />
          <rect x="19" y="7" width="1" height="8" fill="#18181B" />
          <rect x="8" y="12" width="8" height="4" fill="#FDE68A" />
          <rect x="11" y="12" width="2" height="2" fill="#18181B" />
          <MoodEyes mood={mood} leftX={7} rightX={15} y={9} />
        </g>
      );

    case 'pipit':
      return (
        <g>
          {/* Jambul mungil */}
          <rect x="10" y="2" width="4" height="3" fill="#0284C7" />
          {/* Badan & dada krem */}
          <rect x="5" y="15" width="14" height="6" fill="#0EA5E9" />
          <rect x="8" y="16" width="8" height="5" fill="#FEF3C7" />
          {/* Kepala */}
          <rect x="5" y="5" width="14" height="10" fill="#38BDF8" />
          <rect x="4" y="6" width="1" height="8" fill="#18181B" />
          <rect x="19" y="6" width="1" height="8" fill="#18181B" />
          <rect x="7" y="11" width="10" height="4" fill="#FFFFFF" />
          {/* Paruh kecil */}
          <rect x="11" y="11" width="2" height="2" fill="#F97316" />
          <MoodEyes mood={mood} leftX={7} rightX={15} y={8} />
        </g>
      );

    case 'landak':
      return (
        <g>
          {/* Duri belakang */}
          <rect x="4" y="3" width="16" height="8" fill="#57534E" />
          <rect x="3" y="5" width="1" height="6" fill="#18181B" />
          <rect x="20" y="5" width="1" height="6" fill="#18181B" />
          <rect x="6" y="2" width="2" height="2" fill="#18181B" />
          <rect x="11" y="1" width="2" height="2" fill="#18181B" />
          <rect x="16" y="2" width="2" height="2" fill="#18181B" />
          {/* Badan & syal hangat */}
          <rect x="5" y="16" width="14" height="5" fill="#F472B6" />
          <rect x="6" y="15" width="12" height="2" fill="#FDE047" />
          {/* Wajah lembut */}
          <rect x="6" y="7" width="12" height="8" fill="#FDE68A" />
          <rect x="11" y="12" width="2" height="1" fill="#18181B" />
          <rect x="6" y="12" width="2" height="1" fill="#FCA5A5" />
          <rect x="16" y="12" width="2" height="1" fill="#FCA5A5" />
          <MoodEyes mood={mood} leftX={8} rightX={14} y={9} />
          <MoodMouth mood={mood} x={10} y={13} />
        </g>
      );
  }
}

function renderHuman(p: HumanPreset, mood: CharacterMood) {
  return (
    <g>
      {/* Bahu & baju */}
      <rect x="5" y="17" width="14" height="4" fill={p.shirt} />
      <rect x="15" y="17" width="4" height="4" fill={p.shirtShade} />
      <rect x="4" y="18" width="1" height="3" fill="#18181B" />
      <rect x="19" y="18" width="1" height="3" fill="#18181B" />
      <rect x="6" y="16" width="12" height="1" fill="#18181B" />

      {/* Celemek untuk tetangga/Bu Rini */}
      {p.accessory === 'apron' ? (
        <rect x="8" y="17" width="8" height="4" fill={p.accessoryColor ?? '#FFFFFF'} />
      ) : null}

      {/* Leher */}
      <rect x="10" y="15" width="4" height="1" fill={p.skin} />

      {/* Hijab jika ada */}
      {p.accessory === 'hijab' ? (
        <g>
          <rect x="5" y="3" width="14" height="13" fill={p.hijabColor ?? '#A855F7'} />
          <rect x="4" y="5" width="1" height="11" fill="#18181B" />
          <rect x="19" y="5" width="1" height="11" fill="#18181B" />
          <rect x="6" y="2" width="12" height="1" fill="#18181B" />
          <rect x="6" y="15" width="12" height="2" fill={p.hijabColor ?? '#A855F7'} />
          <rect x="7" y="7" width="10" height="7" fill={p.skin} />
        </g>
      ) : (
        <g>
          {/* Rambut & kepala */}
          <rect x="8" y="2" width="8" height="1" fill="#18181B" />
          <rect x="6" y="3" width="12" height="4" fill={p.hair} />
          <rect x="5" y="4" width="1" height="10" fill="#18181B" />
          <rect x="18" y="4" width="1" height="10" fill="#18181B" />
          <rect x="6" y="7" width="12" height="8" fill={p.skin} />
          <rect x="6" y="7" width="3" height="1" fill={p.hair} />
          <rect x="15" y="7" width="3" height="1" fill={p.hair} />
        </g>
      )}

      {/* Aksesori kepala */}
      {p.accessory === 'caping' ? (
        <g>
          <rect x="9" y="1" width="6" height="1" fill="#CA8A04" />
          <rect x="6" y="2" width="12" height="2" fill="#EAB308" />
          <rect x="2" y="4" width="20" height="2" fill={p.accessoryColor ?? '#EAB308'} />
          <rect x="2" y="6" width="20" height="1" fill="#18181B" />
        </g>
      ) : null}

      {p.accessory === 'peci' ? (
        <g>
          <rect x="6" y="1" width="12" height="4" fill="#18181B" />
          <rect x="7" y="4" width="10" height="1" fill="#3F3F46" />
        </g>
      ) : null}

      {p.accessory === 'cap' ? (
        <g>
          <rect x="6" y="2" width="12" height="4" fill={p.accessoryColor ?? '#EF4444'} />
          <rect x="15" y="5" width="6" height="2" fill="#18181B" />
        </g>
      ) : null}

      {p.accessory === 'headphones' ? (
        <g>
          <rect x="4" y="8" width="2" height="5" fill={p.accessoryColor ?? '#FACC15'} />
          <rect x="18" y="8" width="2" height="5" fill={p.accessoryColor ?? '#FACC15'} />
          <rect x="5" y="3" width="14" height="1" fill="#18181B" />
        </g>
      ) : null}

      {p.accessory === 'bow' ? (
        <g>
          <rect x="15" y="3" width="4" height="3" fill={p.accessoryColor ?? '#EC4899'} />
          <rect x="16" y="4" width="2" height="1" fill="#FFFFFF" />
        </g>
      ) : null}

      {/* Mata */}
      <MoodEyes mood={mood} leftX={8} rightX={14} y={9} />

      {/* Kacamata */}
      {p.accessory === 'glasses' ? (
        <g>
          <rect x="7" y="8" width="4" height="1" fill="#18181B" />
          <rect x="13" y="8" width="4" height="1" fill="#18181B" />
          <rect x="7" y="11" width="4" height="1" fill="#18181B" />
          <rect x="13" y="11" width="4" height="1" fill="#18181B" />
          <rect x="11" y="9" width="2" height="1" fill="#18181B" />
        </g>
      ) : null}

      {/* Pipi lembut */}
      <rect x="6" y="12" width="2" height="1" fill="#FCA5A5" opacity="0.7" />
      <rect x="16" y="12" width="2" height="1" fill="#FCA5A5" opacity="0.7" />

      {/* Kumis untuk Pak Darto */}
      {p.accessory === 'mustache' ? (
        <rect x="9" y="12" width="6" height="1" fill={p.accessoryColor ?? '#18181B'} />
      ) : null}

      <MoodMouth mood={mood} x={10} y={13} />
    </g>
  );
}
