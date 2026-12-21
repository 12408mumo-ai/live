import type { CSSProperties } from 'react';
import { Heart } from 'lucide-react';
import Butterfly from './Butterfly';
import { GoldenFlower } from './CelebrationDecor';
import { themeCssVars, type ThemeConfig } from '../lib/theme';

interface ThemePreviewProps {
  theme: ThemeConfig;
  name: string;
  poem?: string;
  device?: 'mobile' | 'desktop';
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">
      {children}
    </p>
  );
}

/**
 * A miniature, live re-skinning of the proposal experience.
 * The CSS variables from the active theme cascade into every mock scene,
 * so preset and custom-color changes appear instantly.
 */
export default function ThemePreview({ theme, name, poem = '', device = 'mobile' }: ThemePreviewProps) {
  const displayName = name.trim() || 'Amara';
  const poemLines = poem.split('\n').filter((l) => l.trim()).slice(0, 3);
  const isMobile = device === 'mobile';

  return (
    <div
      style={{ ...(themeCssVars(theme) as CSSProperties), backgroundColor: 'rgb(var(--color-bg))' }}
      className="overflow-hidden rounded-[1.5rem] border border-gold/40 text-ivory shadow-card"
      aria-label={`Live preview of the ${theme.id} theme for ${displayName}`}
    >
      <div
        className={`mx-auto transition-all duration-500 ease-out ${isMobile ? 'w-[300px] max-w-[86%]' : 'w-full'}`}
      >
        {/* ── Intro ── */}
        <div className="px-5 pb-5 pt-6">
          <SectionLabel>Intro</SectionLabel>
          <div className="flex flex-col items-center text-center">
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-gold/10">
              <Heart className="h-4 w-4 fill-gold text-gold-light" aria-hidden="true" />
            </span>
            <p className="font-display text-xl leading-tight">
              Hello, <span className="text-gold-gradient gold-glow-text italic">{displayName}…</span>
            </p>
            <p className="mt-2 max-w-[240px] text-[11px] leading-relaxed text-muted">
              Someone has something special to tell you.
            </p>
            <span className="btn-theme mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-goldsm">
              <Heart className="h-3.5 w-3.5" style={{ fill: 'rgb(var(--color-btn-text))' }} aria-hidden="true" />
              Open My Letter
            </span>
          </div>
        </div>

        <div className="gold-hairline mx-6" aria-hidden="true" />

        {/* ── Letter ── */}
        <div className="px-5 py-5">
          <SectionLabel>The Letter</SectionLabel>
          <div className="rounded-2xl border border-gold/30 bg-coal/85 p-4 text-center">
            <p className="font-display text-sm italic text-gold-light">For {displayName}, with all my heart</p>
            <div className="mt-3 space-y-1.5" aria-hidden="true">
              {poemLines.length > 0 ? (
                poemLines.map((line, i) => (
                  <p key={i} className="truncate font-letter text-[13px] italic leading-relaxed text-ivory/85">
                    {line}
                  </p>
                ))
              ) : (
                <>
                  <div className="mx-auto h-2 w-4/5 rounded-full bg-gold/20" />
                  <div className="mx-auto h-2 w-3/5 rounded-full bg-gold/15" />
                  <div className="mx-auto h-2 w-2/3 rounded-full bg-gold/20" />
                </>
              )}
            </div>
          </div>
        </div>

        <div className="gold-hairline mx-6" aria-hidden="true" />

        {/* ── Question ── */}
        <div className="px-5 py-5">
          <SectionLabel>The Question</SectionLabel>
          <div className="relative flex flex-col items-center text-center">
            <div className="pointer-events-none absolute -top-2 left-1 w-12" aria-hidden="true">
              <Butterfly
                className="w-full"
                mainColor={theme.butterfly}
                softColor={theme.accentSecondary}
                deepColor={theme.accentDeep}
              />
            </div>
            <div className="pointer-events-none absolute -top-1 right-1 w-9" aria-hidden="true">
              <Butterfly
                variant="pale"
                flipped
                className="w-full"
                mainColor={theme.accentSecondary}
                softColor={theme.accentPale}
                deepColor={theme.butterfly}
              />
            </div>
            <p className="mt-8 font-display text-[15px] font-bold uppercase tracking-wide">
              <span className="text-gold-gradient gold-glow-text">
                {displayName}, will you be my girlfriend?
              </span>
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <span className="btn-theme inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold shadow-goldsm">
                YES
                <Heart className="h-4 w-4" style={{ fill: 'rgb(var(--color-btn-text))' }} aria-hidden="true" />
              </span>
              <span className="inline-flex items-center rounded-full border border-gold/50 bg-coal/70 px-5 py-2.5 text-sm font-semibold text-ivory">
                NO
              </span>
            </div>
          </div>
        </div>

        <div className="gold-hairline mx-6" aria-hidden="true" />

        {/* ── Celebration ── */}
        <div className="px-5 pb-7 pt-5">
          <SectionLabel>Celebration</SectionLabel>
          <div className="relative flex flex-col items-center text-center">
            <div className="flex items-center gap-3" aria-hidden="true">
              <GoldenFlower
                size={44}
                mainColor={theme.flower}
                softColor={theme.accentSecondary}
                deepColor={theme.accentDeep}
              />
              <p className="font-display text-xl font-bold">
                <span className="text-gold-gradient gold-glow-text">YAAAAAY!</span>
              </p>
              <GoldenFlower
                size={44}
                delay={0.25}
                mainColor={theme.flower}
                softColor={theme.accentSecondary}
                deepColor={theme.accentDeep}
              />
            </div>
            <p className="mt-2 font-display text-sm text-ivory">
              Congratulations, <span className="text-gold-gradient italic">{displayName}!</span>
            </p>
            <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <Heart key={i} className="h-3.5 w-3.5 fill-gold text-gold-light" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
