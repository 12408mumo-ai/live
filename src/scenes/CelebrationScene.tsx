import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Heart, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { Divider, GoldButton } from '../components/ui';
import {
  DancingButterflies,
  FallingPetals,
  GoldenFlower,
  HeartBurst,
  RisingHearts,
} from '../components/CelebrationDecor';
import type { ThemeConfig } from '../lib/theme';
import OccasionDecor from '../components/OccasionDecor';
import type { DecorVariant } from '../lib/occasions';

/** Seconds the celebration lingers before the letter closes itself. */
export const CELEBRATION_CLOSE_SECONDS = 30;

interface CelebrationSceneProps {
  name: string;
  theme?: ThemeConfig;
  /** Main celebratory heading (defaults to the romantic "YAAAAAY!"). */
  closingTitle?: string;
  /** Optional secondary line under the heading (legacy romantic congratulations). */
  subtitle?: ReactNode;
  closingMessage?: string;
  subMessage?: string;
  decor?: DecorVariant;
  showButterflies?: boolean;
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 34 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.95, ease: [0.22, 1, 0.36, 1] as const },
});

function attemptWindowClose() {
  try {
    // Works when this tab was opened by a link/script; browsers that refuse
    // simply leave us on the graceful closing screen below.
    window.open('', '_self')?.close();
    window.close();
  } catch {
    /* the closing screen takes over */
  }
}

export default function CelebrationScene({ name, theme, closingTitle, subtitle, closingMessage, subMessage, decor = 'petals', showButterflies = true }: CelebrationSceneProps) {
  const [remaining, setRemaining] = useState(CELEBRATION_CLOSE_SECONDS);
  const [closed, setClosed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const startCountdown = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setClosed(false);
    setRemaining(CELEBRATION_CLOSE_SECONDS);
    timerRef.current = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          timerRef.current = null;
          attemptWindowClose();
          // Whether or not the browser allowed the tab to close, settle
          // into the elegant closing screen.
          window.setTimeout(() => setClosed(true), 350);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    startCountdown();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [startCountdown]);

  const flowerProps = {
    mainColor: theme?.flower,
    softColor: theme?.accentSecondary,
    deepColor: theme?.accentDeep,
  };

  if (closed) {
    return (
      <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-ink px-6 py-20 text-center text-ivory">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/10 blur-[90px]"
        />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex w-full max-w-md flex-col items-center"
        >
          <Heart className="mb-6 h-11 w-11 fill-gold text-gold-light" aria-hidden="true" />
          <h2 className="font-display text-3xl italic text-ivory sm:text-4xl">
            And so it begins, <span className="text-gold-gradient">{name}</span>.
          </h2>
          <p className="mt-4 font-letter text-[1.3rem] italic leading-relaxed text-muted">
            This letter has closed — but the story hasn’t. Keep the moment safe in your heart,
            and close this page whenever you’re ready.
          </p>
          <div className="mt-9">
            <GoldButton variant="outline" onClick={startCountdown}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Relive the celebration
            </GoldButton>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 pb-40 pt-24 text-center">
      <div
        aria-hidden="true"
        className="animate-soft-pulse pointer-events-none absolute left-1/2 top-[30%] h-96 w-96 -translate-x-1/2 rounded-full bg-gold/10 blur-[110px]"
      />
      {(decor === 'petals' || decor === 'hearts' || decor === 'flowers') && (
        <FallingPetals
          flowerColor={theme?.flower}
          softColor={theme?.accentSecondary}
          deepColor={theme?.accentDeep}
        />
      )}
      {(decor === 'balloons' || decor === 'confetti' || decor === 'snow' || decor === 'stars') && (
        <OccasionDecor variant={decor} theme={theme} />
      )}
      <RisingHearts />
      {showButterflies ? (
        <DancingButterflies
          mainColor={theme?.butterfly}
          softColor={theme?.accentSecondary}
          deepColor={theme?.accentDeep}
        />
      ) : null}
      <HeartBurst />

      {/* blooming themed flowers along the base */}
      <div className="pointer-events-none absolute inset-x-0 bottom-2 z-0 flex items-end justify-between px-2 sm:px-10" aria-hidden="true">
        <GoldenFlower delay={0.5} size={86} className="opacity-95" {...flowerProps} />
        <GoldenFlower delay={0.9} size={64} className="mb-4 hidden opacity-80 sm:block" {...flowerProps} />
        <GoldenFlower delay={1.25} size={72} className="opacity-90" {...flowerProps} />
      </div>
      <div className="pointer-events-none absolute bottom-16 left-[16%] z-0 hidden md:block" aria-hidden="true">
        <GoldenFlower delay={1.5} size={52} className="opacity-70" {...flowerProps} />
      </div>
      <div className="pointer-events-none absolute bottom-20 right-[18%] z-0 hidden md:block" aria-hidden="true">
        <GoldenFlower delay={1.7} size={46} className="opacity-70" {...flowerProps} />
      </div>

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center">
        <motion.span
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 140, damping: 12 }}
          className="mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/10 shadow-gold"
          aria-hidden="true"
        >
          <Heart className="h-8 w-8 fill-gold text-gold-light" />
        </motion.span>

        <motion.h1
          {...rise(0.35)}
          className="flex flex-wrap items-center justify-center gap-3 font-display text-[2.7rem] font-bold leading-none sm:text-7xl"
        >
          <span className="text-gold-gradient gold-glow-text tracking-wide">{closingTitle ?? 'YAAAAAY!'}</span>
          <Heart
            className="h-10 w-10 fill-gold text-gold-light sm:h-14 sm:w-14"
            style={{ filter: 'drop-shadow(0 0 14px rgb(var(--color-accent) / 0.8))' }}
            aria-hidden="true"
          />
        </motion.h1>

        {subtitle ? (
          <motion.h2 {...rise(0.85)} className="mt-7 font-display text-3xl text-ivory sm:text-5xl">
            {subtitle}
          </motion.h2>
        ) : null}

        <motion.div {...rise(1.25)} className="mt-7">
          <Divider />
        </motion.div>

        <motion.p
          {...rise(1.45)}
          className="mt-7 max-w-md font-letter text-[1.5rem] italic leading-relaxed text-ivory/90 sm:text-[1.7rem]"
        >
          {closingMessage ?? 'You just made someone incredibly happy.'}
        </motion.p>
        {subMessage ? (
          <motion.p {...rise(1.8)} className="mt-3 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            {subMessage}
          </motion.p>
        ) : null}

        <motion.p
          {...rise(2.3)}
          className="mt-10 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-5 py-2.5 text-sm font-medium text-gold-light"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Officially girlfriend &amp; boyfriend — now go tell the world
        </motion.p>
      </div>

      {/* gentle 30-second closing countdown */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.6, duration: 1 }}
        className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-gold/25 bg-coal/70 px-4 py-2 text-xs text-muted backdrop-blur"
        aria-hidden="true"
      >
        <Timer className="h-3.5 w-3.5 text-gold" />
        <span>
          This letter closes itself in <span className="font-semibold text-gold-light">{remaining}s</span>
        </span>
      </motion.div>
    </section>
  );
}
