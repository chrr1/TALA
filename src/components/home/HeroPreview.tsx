import { InfoIcon } from '@/components/ui/icons';
import { getCaseById } from '@/content/cases';
import { findScene } from '@/engine/storyEngine';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'];
const FEATURED_CASE_ID = 'sungai-hitam-di-desa-kami';

/**
 * Pratinjau adegan pertama kasus utama untuk beranda.
 * Diambil langsung dari data cerita agar tidak pernah berbeda dengan isi permainan.
 * Tampilannya statis (bukan tombol) supaya tidak terkesan bisa diklik.
 */
export function HeroPreview() {
  const featuredCase = getCaseById(FEATURED_CASE_ID);
  const scene = featuredCase ? findScene(featuredCase, featuredCase.startSceneId) : undefined;

  if (!featuredCase || !scene) return null;

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="bg-action absolute -top-5 -right-3 h-28 w-28 rounded-full opacity-40 blur-2xl sm:-right-6 sm:h-36 sm:w-36"
      />
      <article className="relative rounded-panel border border-white/70 bg-surface/90 p-4 shadow-card backdrop-blur sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">
            Pratinjau kasus
          </span>
          <span className="text-xs font-bold text-ink-muted">
            {featuredCase.title} · Langkah 1
          </span>
        </div>

        <div className="bg-panel-soft mt-3 rounded-card p-5 sm:p-6">
          <p className="text-xs font-bold tracking-[0.16em] text-ink/70 uppercase">
            Adegan 1
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
            {scene.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
            {scene.content}
          </p>
        </div>

        <p className="mt-5 px-1 text-xs font-bold tracking-[0.16em] text-ink-muted uppercase">
          Pilihan yang tersedia
        </p>
        <ul className="mt-3 space-y-2.5">
          {scene.choices.map((choice, index) => (
            <li
              key={choice.id}
              className="flex items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3"
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary-soft text-sm font-extrabold text-primary"
              >
                {CHOICE_LETTERS[index] ?? index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">{choice.text}</p>
                {choice.description ? (
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {choice.description}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-4 flex items-start gap-2 px-1 text-xs leading-relaxed text-ink-muted">
          <InfoIcon className="mt-0.5 size-4 text-primary" />
          Ini hanya pratinjau. Saat bermain, kamu memilih satu tindakan lalu menuliskan alasanmu.
        </p>
      </article>
    </div>
  );
}
