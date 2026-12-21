import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, HeartCrack } from 'lucide-react';
import Butterfly from '../components/Butterfly';
import type { ThemeConfig } from '../lib/theme';
import { GoldButton, Divider } from '../components/ui';

const PLEAS = [
  'Are you sure?',
  'Really sure?',
  'Think again…',
  'Last chance!',
  'Surely not?',
  'You might regret this!',
  'Give it another thought!',
  'Are you absolutely certain?',
  'This could be a mistake!',
  'Have a heart!',
  'Don’t be so cold…',
  'A change of heart?',
  'Wouldn’t you reconsider?',
  'Is that your final answer?',
  'You’re breaking my heart…',
];

interface QuestionSceneProps {
  name: string;
  onYes: () => void;
  onDecline: () => void;
  theme?: ThemeConfig;
  questionText?: string;
  yesLabel?: string;
  noLabel?: string;
  declineLabel?: string;
  showButterflies?: boolean;
  /** Romantic YES grows on every NO. Gentle occasions (apology) keep buttons equal. */
  playfulGrowth?: boolean;
}

export default function QuestionScene({ name, onYes, onDecline, theme, questionText, yesLabel, noLabel, declineLabel, showButterflies = true, playfulGrowth = true }: QuestionSceneProps) {
  const reduceMotion = useReducedMotion();
  const [noCount, setNoCount] = useState(0);

  const yesScale = reduceMotion || !playfulGrowth ? 1 : 1 + Math.min(noCount, 10) * 0.3;
  const yesSpace = playfulGrowth ? 64 + Math.min(noCount, 10) * 24 : 64;
  const noScale = Math.max(0.62, 1 - noCount * 0.045);
  const plea = noCount > 0 ? PLEAS[Math.min(noCount - 1, PLEAS.length - 1)] : null;
  const showHonestExit = noCount >= 4;

  const textDelay = reduceMotion ? 0.2 : 2.7;
  const buttonsDelay = reduceMotion ? 0.3 : 3.3;

  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div
        aria-hidden="true"
        className="animate-soft-pulse pointer-events-none absolute left-1/2 top-[22%] h-80 w-80 -translate-x-1/2 rounded-full bg-gold/10 blur-[100px]"
      />

      {/* ——— the two golden butterflies, flying in from opposite sides ——— */}
      {showButterflies ? (
      <div className="pointer-events-none absolute inset-x-0 top-0 h-44" aria-hidden="true">
        <motion.div
          className="absolute left-[3%] top-[18%]"
          initial={reduceMotion ? { opacity: 0 } : { x: -220, y: 90, rotate: -24, opacity: 0 }}
          animate={
            reduceMotion
              ? { opacity: 1, x: 0, y: 0, rotate: 0 }
              : { x: [-220, -70, 26, 0], y: [90, -26, 14, 0], rotate: [-24, 14, -8, 0], opacity: [0, 1, 1, 1] }
          }
          transition={{ duration: reduceMotion ? 0.4 : 3.4, ease: 'easeInOut', times: [0, 0.45, 0.78, 1] }}
        >
          <div
            className="animate-gentle-bob"
            style={{ filter: 'drop-shadow(0 0 14px rgb(var(--color-accent) / 0.45))' }}
          >
            <Butterfly
              className="w-20 sm:w-24"
              mainColor={theme?.butterfly}
              softColor={theme?.accentSecondary}
              deepColor={theme?.accentDeep}
            />
          </div>
        </motion.div>

        <motion.div
          className="absolute right-[3%] top-[26%]"
          initial={reduceMotion ? { opacity: 0 } : { x: 220, y: 70, rotate: 22, opacity: 0 }}
          animate={
            reduceMotion
              ? { opacity: 1, x: 0, y: 0, rotate: 0 }
              : { x: [220, 80, -22, 0], y: [70, -18, 10, 0], rotate: [22, -12, 6, 0], opacity: [0, 1, 1, 1] }
          }
          transition={{
            duration: reduceMotion ? 0.4 : 3.8,
            delay: reduceMotion ? 0 : 0.45,
            ease: 'easeInOut',
            times: [0, 0.45, 0.78, 1],
          }}
        >
          <div
            className="animate-gentle-bob"
            style={{ animationDelay: '0.7s', filter: 'drop-shadow(0 0 12px rgb(var(--color-accent2) / 0.4))' }}
          >
            <Butterfly
              variant="pale"
              className="w-16 sm:w-20"
              flipped
              mainColor={theme?.accentSecondary}
              softColor={theme?.accentPale}
              deepColor={theme?.butterfly}
            />
          </div>
        </motion.div>
      </div>
      ) : null}

      <div className={`relative z-10 flex w-full max-w-2xl flex-col items-center ${showButterflies ? 'pt-24 sm:pt-28' : 'pt-6'}`}>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: textDelay, duration: reduceMotion ? 0.3 : 0.9 }}
          className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-gold/80"
        >
          {name}, from my heart to yours
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: textDelay + 0.25, duration: reduceMotion ? 0.3 : 1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[2rem] leading-[1.15] sm:text-5xl md:text-6xl"
        >
          <span className="text-gold-gradient gold-glow-text font-bold uppercase tracking-wide">
            {questionText ?? 'Will you be my girlfriend?'}
          </span>
        </motion.h2>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: textDelay + 0.7, duration: 0.9 }}
          className="mt-6"
        >
          <Divider />
        </motion.div>

        {/* playful plea line (changes with every NO) */}
        <div className="mt-5 flex h-8 items-center justify-center" aria-live="polite">
          <AnimatePresence mode="wait">
            {plea ? (
              <motion.p
                key={plea + noCount}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="font-letter text-xl italic text-gold-light sm:text-2xl"
              >
                {plea}
              </motion.p>
            ) : (
              <motion.p
                key="placeholder"
                className="text-sm text-muted/80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                choose with your heart
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: buttonsDelay, duration: reduceMotion ? 0.3 : 0.8 }}
          className="mt-4 flex w-full flex-col items-center"
        >
          {/* YES — grows with every NO, eventually filling the screen */}
          <motion.div
            animate={{ height: yesSpace }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            className="flex w-full items-center justify-center"
            style={{ minHeight: 60 }}
          >
            <motion.button
              type="button"
              onClick={onYes}
              animate={{ scale: yesScale }}
              transition={{ type: 'spring', stiffness: 240, damping: 17 }}
              className="btn-theme gold-ring-focus relative z-30 inline-flex min-h-[56px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-10 py-4 text-xl font-bold shadow-gold"
              aria-label={yesLabel ?? `Yes, ${name} would love to be your girlfriend`}
            >
              {yesLabel ?? 'YES'}
              <Heart className="h-6 w-6" style={{ fill: 'rgb(var(--color-btn-text))' }} aria-hidden="true" />
            </motion.button>
          </motion.div>

          {/* NO — stays right there, honestly clickable. Never trapped. */}
          <motion.button
            type="button"
            onClick={() => setNoCount((c) => c + 1)}
            animate={{ scale: noScale, opacity: Math.max(0.55, 1 - noCount * 0.04) }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="gold-ring-focus relative z-10 mt-3 inline-flex min-h-[52px] items-center justify-center rounded-full border border-gold/45 bg-coal/70 px-8 py-3 text-base font-semibold text-ivory backdrop-blur transition-colors hover:border-gold/80 hover:bg-gold/10"
            aria-label={noLabel ?? 'No'}
          >
            {noLabel ?? 'NO'}
          </motion.button>

          {/* After a few playful taps, an honest, gentle way to decline. */}
          <AnimatePresence>
            {showHonestExit ? (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                onClick={onDecline}
                className="gold-ring-focus mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-muted underline-offset-4 transition-colors hover:text-ivory hover:underline"
              >
                <HeartCrack className="h-4 w-4" aria-hidden="true" />
                {declineLabel ?? 'I’d rather not — and that’s okay'}
              </motion.button>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

/** Shown only if she chooses the honest decline — gracious, never a trap. */
export function DeclinedScene({ name, onReconsider, title, message, reconsiderLabel }: { name: string; onReconsider: () => void; title?: string; message?: string; reconsiderLabel?: string }) {
  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/10 blur-[90px]"
      />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-lg flex-col items-center"
      >
        <HeartCrack className="mb-6 h-10 w-10 text-gold/80" aria-hidden="true" />
        <h2 className="font-display text-3xl italic text-ivory sm:text-4xl">{title ?? <>Thank you for reading, {name}.</>}</h2>
        <p className="mt-5 font-letter text-[1.35rem] italic leading-relaxed text-muted">
          {message ?? <>No pressure, truly. Your honesty is worth more than any answer — and if today isn’t the day, that’s perfectly okay.</>}
        </p>
        <p className="mt-3 text-base text-muted">
          You can close this page whenever you like. Wishing you something beautiful, always.
        </p>
        <div className="mt-9">
          <GoldButton variant="outline" onClick={onReconsider}>
            <Heart className="h-5 w-5 fill-gold text-gold" aria-hidden="true" />
            {reconsiderLabel ?? 'Reconsider?'}
          </GoldButton>
        </div>
      </motion.div>
    </section>
  );
}
