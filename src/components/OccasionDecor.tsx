import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FallingPetals, GoldenFlower, RisingHearts } from './CelebrationDecor';
import type { DecorVariant } from '../lib/occasions';
import type { ThemeConfig } from '../lib/theme';

interface OccasionDecorProps {
  variant: DecorVariant;
  theme?: ThemeConfig;
}

/**
 * Ambient occasion decorations that drift behind the intro and letter
 * scenes (and can layer the celebration). Colors follow the proposal
 * theme via CSS variables, so e.g. Blush Pink snow becomes rose-tinted
 * and Emerald confetti turns gold.
 */
export default function OccasionDecor({ variant, theme }: OccasionDecorProps) {
  const reduceMotion = useReducedMotion();

  const balloons = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        id: i,
        left: 4 + i * 14 + Math.random() * 6,
        size: 34 + Math.random() * 30,
        delay: Math.random() * 3,
        duration: 5 + Math.random() * 4,
        sway: 10 + Math.random() * 22,
        colorVar: ['--color-accent', '--color-accent2', '--color-flower-x'][i % 3],
      })),
    [],
  );
  const snow = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        delay: Math.random() * 10,
        duration: 9 + Math.random() * 8,
        drift: 12 + Math.random() * 30,
      })),
    [],
  );
  const confetti = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 6 + Math.random() * 6,
        spin: 240 + Math.random() * 420,
        colorVar: ['--color-accent', '--color-accent2', '--color-accent-deep', '--color-accent-pale'][i % 4],
        tall: Math.random() > 0.5,
      })),
    [],
  );
  const stars = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 70,
        size: 2 + Math.random() * 3.5,
        delay: Math.random() * 2.5,
      })),
    [],
  );

  if (variant === 'butterflies') return null;

  const layerClass = 'pointer-events-none absolute inset-0 overflow-hidden';
  const accent = (v: string) => `rgb(var(${v}))`;

  if (variant === 'balloons') {
    return (
      <div className={layerClass} aria-hidden="true">
        {balloons.map((b) => (
          <motion.div
            key={b.id}
            className="absolute bottom-[-18%]"
            style={{ left: `${b.left}%` }}
            animate={reduceMotion ? undefined : { y: [0, -30, 0], x: [0, b.sway, 0], rotate: [-3, 3, -3] }}
            transition={{ duration: b.duration, delay: b.delay, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div
              style={{
                width: b.size,
                height: b.size * 1.18,
                background: `radial-gradient(circle at 32% 28%, rgb(var(--color-accent-pale) / 0.9), ${accent(
                  b.colorVar === '--color-flower-x' ? '--color-accent' : b.colorVar,
                )})`,
                borderRadius: '50% 50% 50% 50% / 58% 58% 42% 42%',
                opacity: 0.85,
              }}
            />
            <div className="mx-auto h-10 w-px bg-gradient-to-b from-white/30 to-transparent" />
          </motion.div>
        ))}
      </div>
    );
  }

  if (variant === 'snow') {
    return (
      <div className={layerClass} aria-hidden="true">
        {snow.map((s) => (
          <motion.div
            key={s.id}
            className="absolute top-[-3%] rounded-full"
            style={{
              left: `${s.left}%`,
              width: s.size,
              height: s.size,
              backgroundColor: theme ? theme.particle : 'rgb(var(--color-accent2))',
              opacity: 0.75,
            }}
            animate={reduceMotion ? undefined : { y: ['0vh', '106vh'], x: [0, s.drift, 0] }}
            transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'confetti') {
    return (
      <div className={layerClass} aria-hidden="true">
        {confetti.map((c) => (
          <motion.div
            key={c.id}
            className="absolute top-[-4%]"
            style={{
              left: `${c.left}%`,
              width: c.tall ? 7 : 10,
              height: c.tall ? 12 : 7,
              backgroundColor: accent(c.colorVar),
              borderRadius: 2,
              opacity: 0.85,
            }}
            animate={reduceMotion ? undefined : { y: ['0vh', '108vh'], x: [0, 18, -12, 0], rotate: [0, c.spin] }}
            transition={{ duration: c.duration, delay: c.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'stars') {
    return (
      <div className={layerClass} aria-hidden="true">
        {stars.map((s) => (
          <motion.div
            key={s.id}
            className="absolute rounded-full"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              backgroundColor: 'rgb(var(--color-accent2))',
              boxShadow: '0 0 8px rgb(var(--color-accent) / 0.9)',
            }}
            animate={{ opacity: reduceMotion ? 0.7 : [0.25, 1, 0.25] }}
            transition={{ duration: 2.4, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'hearts') {
    return (
      <div className={layerClass} aria-hidden="true">
        <RisingHearts count={8} />
      </div>
    );
  }

  if (variant === 'petals') {
    return (
      <div className={layerClass} aria-hidden="true">
        <FallingPetals
          count={16}
          flowerColor={theme?.flower}
          softColor={theme?.accentSecondary}
          deepColor={theme?.accentDeep}
        />
      </div>
    );
  }

  if (variant === 'flowers') {
    return (
      <div className={layerClass} aria-hidden="true">
        <div className="absolute bottom-6 left-3 opacity-70">
          <GoldenFlower size={58} delay={0.4} mainColor={theme?.flower} softColor={theme?.accentSecondary} deepColor={theme?.accentDeep} />
        </div>
        <div className="absolute bottom-10 right-3 opacity-70">
          <GoldenFlower size={48} delay={0.8} mainColor={theme?.flower} softColor={theme?.accentSecondary} deepColor={theme?.accentDeep} />
        </div>
        <div className="absolute right-[18%] top-[12%] hidden opacity-50 sm:block">
          <GoldenFlower size={40} delay={1.2} mainColor={theme?.flower} softColor={theme?.accentSecondary} deepColor={theme?.accentDeep} />
        </div>
      </div>
    );
  }

  return null;
}
