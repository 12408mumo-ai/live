import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame, Gift, Heart, PartyPopper } from 'lucide-react';
import { GoldButton, Divider } from '../components/ui';
import { HeartBurst } from '../components/CelebrationDecor';
import type { ThemeConfig } from '../lib/theme';

interface OccasionSceneProps {
  name: string;
  title: string;
  message?: string;
  continueLabel?: string;
  theme?: ThemeConfig;
  onDone: () => void;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.35, delayChildren: 0.3 } },
};
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const } },
};

/* ------------------------------------------------------------- birthday cake */

const CANDLES = [-64, -32, 0, 32, 64];

export function BirthdayCakeScene({ name, title, message, continueLabel, theme, onDone }: OccasionSceneProps) {
  const reduceMotion = useReducedMotion();
  const [blown, setBlown] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  const blow = useCallback(() => {
    if (blown) return;
    setBlown(true);
    timeoutRef.current = window.setTimeout(onDone, reduceMotion ? 700 : 1900);
  }, [blown, onDone, reduceMotion]);

  const tier = (fill: string) => ({ fill });
  void theme;

  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div
        aria-hidden="true"
        className="animate-soft-pulse pointer-events-none absolute left-1/2 top-[24%] h-80 w-80 -translate-x-1/2 rounded-full bg-gold/15 blur-[100px]"
      />

      <motion.div variants={container} initial="hidden" animate="show" className="relative z-10 flex w-full max-w-xl flex-col items-center">
        <motion.h2 variants={item} className="font-display text-[2rem] leading-tight text-ivory sm:text-5xl">
          <span className="text-gold-gradient gold-glow-text italic">{title}</span>
        </motion.h2>
        {message ? (
          <motion.p variants={item} className="mt-4 max-w-md font-letter text-xl italic leading-relaxed text-muted sm:text-2xl">
            {message}
          </motion.p>
        ) : null}
        <motion.div variants={item} className="mt-6">
          <Divider />
        </motion.div>

        {/* the cake */}
        <motion.button
          variants={item}
          type="button"
          onClick={blow}
          aria-label={blown ? 'Candles blown — wish made' : `Blow out the candles for ${name}`}
          className="gold-ring-focus mt-4 rounded-[2rem] p-2"
          whileTap={blown ? undefined : { scale: 0.97 }}
        >
          <svg viewBox="0 0 320 240" className="w-64 sm:w-80" aria-hidden="true">
            {/* candles */}
            {CANDLES.map((x, i) => (
              <g key={i} transform={`translate(${160 + x} 38)`}>
                <rect x="-3.5" y="14" width="7" height="34" rx="2" style={{ fill: 'rgb(var(--color-accent2))' }} />
                <rect x="-3.5" y="14" width="7" height="8" rx="2" style={{ fill: 'rgb(var(--color-accent))' }} opacity="0.7" />
                {!blown ? (
                  <motion.ellipse
                    cx="0"
                    cy="4"
                    rx="6"
                    ry="11"
                    style={{ fill: '#FFB65C', transformOrigin: '0px 12px' }}
                    animate={reduceMotion ? undefined : { scaleY: [1, 0.72, 1.12, 0.9, 1], rotate: [-3, 3, -2, 2, -3] }}
                    transition={{ duration: 0.9, delay: i * 0.13, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ) : (
                  <motion.g
                    initial={{ opacity: 0.9, y: 0 }}
                    animate={{ opacity: 0, y: -22 }}
                    transition={{ duration: 1.2, delay: 0.15 + i * 0.08 }}
                  >
                    <circle cx="0" cy="2" r="3.5" fill="#ffffff" opacity="0.7" />
                    <circle cx="3" cy="-4" r="2.5" fill="#ffffff" opacity="0.5" />
                  </motion.g>
                )}
              </g>
            ))}
            {/* tiers */}
            <rect x="78" y="86" width="164" height="46" rx="12" style={tier('rgb(var(--color-accent))')} />
            <rect x="100" y="128" width="120" height="42" rx="11" style={tier('rgb(var(--color-accent2))')} />
            <rect x="70" y="166" width="180" height="44" rx="11" style={tier('rgb(var(--color-accent-deep))')} />
            {/* icing drips on the bottom tier */}
            {[86, 112, 138, 164, 190, 216].map((x) => (
              <circle key={x} cx={x} cy="168" r="7" style={{ fill: 'rgb(var(--color-accent-pale))' }} opacity="0.9" />
            ))}
            {/* cherries */}
            {[96, 136, 176, 216].map((x) => (
              <g key={x}>
                <circle cx={x} cy="96" r="6.5" style={{ fill: 'rgb(var(--color-accent-deep))' }} />
                <circle cx={x - 2} cy="93.5" r="2" fill="#ffffff" opacity="0.75" />
              </g>
            ))}
            {/* plate */}
            <ellipse cx="160" cy="216" rx="118" ry="12" style={{ fill: 'rgb(var(--color-accent2))' }} opacity="0.85" />
          </svg>
        </motion.button>

        <motion.p
          variants={item}
          className="h-7 font-letter text-xl italic text-gold-light"
          aria-live="polite"
        >
          {blown ? `Wish made, ${name} — may it all come true!` : 'Tap the cake (or the button) to blow out the candles…'}
        </motion.p>

        <motion.div variants={item} className="mt-5">
          <GoldButton onClick={blow} disabled={blown} className="min-h-[56px] px-8 text-lg">
            <Flame className="h-5 w-5" style={{ fill: 'rgb(var(--color-btn-text))' }} aria-hidden="true" />
            {continueLabel ?? 'Make a Wish & Blow'}
          </GoldButton>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ gift box */

export function GiftScene({ name, title, message, continueLabel, onDone }: OccasionSceneProps) {
  const reduceMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  const open = useCallback(() => {
    if (opened) return;
    setOpened(true);
    timeoutRef.current = window.setTimeout(onDone, reduceMotion ? 800 : 1800);
  }, [opened, onDone, reduceMotion]);

  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div
        aria-hidden="true"
        className="animate-soft-pulse pointer-events-none absolute left-1/2 top-[26%] h-80 w-80 -translate-x-1/2 rounded-full bg-gold/15 blur-[100px]"
      />
      {opened ? <HeartBurst /> : null}

      <motion.div variants={container} initial="hidden" animate="show" className="relative z-10 flex w-full max-w-xl flex-col items-center">
        <motion.h2 variants={item} className="font-display text-[2rem] leading-tight text-ivory sm:text-5xl">
          <span className="text-gold-gradient gold-glow-text italic">{title}</span>
        </motion.h2>
        {message ? (
          <motion.p variants={item} className="mt-4 max-w-md font-letter text-xl italic leading-relaxed text-muted sm:text-2xl">
            {message}
          </motion.p>
        ) : null}

        {/* the gift */}
        <motion.button
          variants={item}
          type="button"
          onClick={open}
          aria-label={opened ? 'Gift opened' : `Open your surprise, ${name}`}
          className="gold-ring-focus relative mt-10 p-4"
          whileTap={opened ? undefined : { scale: 0.96 }}
          animate={opened || reduceMotion ? undefined : { rotate: [0, -1.5, 1.5, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="relative mx-auto w-44 sm:w-52">
            {/* glow from inside once opened */}
            {opened ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute -top-8 left-1/2 h-28 w-40 -translate-x-1/2 rounded-full blur-2xl"
                style={{ background: 'rgb(var(--color-accent) / 0.55)' }}
                aria-hidden="true"
              />
            ) : null}
            {/* lid */}
            <motion.div
              animate={opened ? { y: -64, x: 44, rotate: 32, opacity: 0.9 } : { y: 0, x: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 15 }}
              className="relative z-10 mx-auto h-11 w-[104%] -translate-x-[2%] rounded-xl shadow-goldsm"
              style={{ background: 'linear-gradient(120deg, rgb(var(--color-accent-deep)), rgb(var(--color-accent)))' }}
            >
              <div className="absolute left-1/2 top-0 h-full w-9 -translate-x-1/2" style={{ background: 'rgb(var(--color-accent2))' }} />
              {/* bow */}
              <div className="absolute -top-5 left-1/2 flex -translate-x-1/2 items-center" aria-hidden="true">
                <span className="h-7 w-9 rotate-[-24deg] rounded-full border-[5px]" style={{ borderColor: 'rgb(var(--color-accent2))' }} />
                <span className="h-7 w-9 rotate-[24deg] rounded-full border-[5px]" style={{ borderColor: 'rgb(var(--color-accent2))' }} />
              </div>
            </motion.div>
            {/* box */}
            <div
              className="relative mx-auto h-36 w-full overflow-hidden rounded-b-2xl rounded-t-md shadow-goldsm sm:h-40"
              style={{ background: 'linear-gradient(160deg, rgb(var(--color-accent)), rgb(var(--color-accent-deep)))' }}
            >
              <div className="absolute left-1/2 top-0 h-full w-9 -translate-x-1/2" style={{ background: 'rgb(var(--color-accent2))' }} />
              {opened ? (
                <motion.span
                  initial={{ scale: 0, y: 10 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 13, delay: 0.15 }}
                  className="absolute left-1/2 top-6 -translate-x-1/2"
                  aria-hidden="true"
                >
                  <Heart className="h-12 w-12 fill-gold-pale text-gold-light drop-shadow-[0_0_16px_rgb(var(--color-accent))]" />
                </motion.span>
              ) : null}
            </div>
          </div>
        </motion.button>

        <motion.p variants={item} className="h-7 font-letter text-xl italic text-gold-light" aria-live="polite">
          {opened ? `For you, ${name} — with love.` : 'Your surprise is waiting…'}
        </motion.p>

        <motion.div variants={item} className="mt-5">
          <GoldButton onClick={open} disabled={opened} className="min-h-[56px] px-8 text-lg">
            <Gift className="h-5 w-5" aria-hidden="true" />
            {continueLabel ?? 'Open Your Surprise'}
          </GoldButton>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------- celebrate CTA */

export function CelebrateScene({ title, message, continueLabel, onDone }: OccasionSceneProps) {
  const [burstKey, setBurstKey] = useState(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  const celebrate = useCallback(() => {
    setBurstKey((k) => k + 1);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(onDone, 1100);
  }, [onDone]);

  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div
        aria-hidden="true"
        className="animate-soft-pulse pointer-events-none absolute left-1/2 top-[30%] h-80 w-80 -translate-x-1/2 rounded-full bg-gold/15 blur-[100px]"
      />
      {burstKey > 0 ? <HeartBurst key={burstKey} /> : null}

      <motion.div variants={container} initial="hidden" animate="show" className="relative z-10 flex w-full max-w-xl flex-col items-center">
        <motion.span
          variants={item}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/10 shadow-gold"
          aria-hidden="true"
        >
          <PartyPopper className="h-7 w-7 text-gold-light" />
        </motion.span>
        <motion.h2 variants={item} className="font-display text-[2.1rem] leading-tight text-ivory sm:text-5xl">
          <span className="text-gold-gradient gold-glow-text italic">{title}</span>
        </motion.h2>
        {message ? (
          <motion.p variants={item} className="mt-4 max-w-md font-letter text-xl italic leading-relaxed text-muted sm:text-2xl">
            {message}
          </motion.p>
        ) : null}
        <motion.div variants={item} className="mt-6">
          <Divider />
        </motion.div>
        <motion.div variants={item} className="mt-8">
          <GoldButton onClick={celebrate} className="min-h-[56px] px-9 text-lg">
            <PartyPopper className="h-5 w-5" aria-hidden="true" />
            {continueLabel ?? 'Celebrate!'}
          </GoldButton>
        </motion.div>
      </motion.div>
    </section>
  );
}
