import { useId, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';
import Butterfly from './Butterfly';

/** A golden flower that blooms (scales up with a spring) — used along the base of the celebration. */
export function GoldenFlower({
  className = '',
  delay = 0,
  size = 90,
  mainColor = '#D4AF37',
  softColor = '#F5DE9A',
  deepColor = '#9A7B24',
}: {
  className?: string;
  delay?: number;
  size?: number;
  mainColor?: string;
  softColor?: string;
  deepColor?: string;
}) {
  const uid = useId().replace(/[:]/g, '');
  const petalGrad = `petal-${uid}`;
  const heartGrad = `fheart-${uid}`;
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  const innerPetals = Array.from({ length: 8 }, (_, i) => i * 45 + 22);
  return (
    <motion.svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      initial={{ scale: 0, rotate: -30, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ delay, type: 'spring', stiffness: 90, damping: 13 }}
    >
      <defs>
        <linearGradient id={petalGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={softColor} />
          <stop offset="55%" stopColor={mainColor} />
          <stop offset="100%" stopColor={deepColor} />
        </linearGradient>
        <radialGradient id={heartGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={softColor} />
          <stop offset="60%" stopColor={mainColor} />
          <stop offset="100%" stopColor={deepColor} />
        </radialGradient>
      </defs>
      <g transform="translate(50 50)">
        {petals.map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-26"
            rx="11"
            ry="24"
            fill={`url(#${petalGrad})`}
            opacity="0.92"
            transform={`rotate(${deg})`}
          />
        ))}
        {innerPetals.map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-15"
            rx="7"
            ry="14"
            fill={softColor}
            opacity="0.75"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r="8.5" fill={`url(#${heartGrad})`} stroke={deepColor} strokeWidth="0.8" />
      </g>
    </motion.svg>
  );
}

/** Soft themed petals drifting down the celebration screen. */
export function FallingPetals({
  count = 26,
  flowerColor = '#D4AF37',
  softColor = '#F5DE9A',
  deepColor = '#9A7B24',
}: {
  count?: number;
  flowerColor?: string;
  softColor?: string;
  deepColor?: string;
}) {
  const reduceMotion = useReducedMotion();
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 10 + Math.random() * 16,
        delay: Math.random() * 9,
        duration: 8 + Math.random() * 7,
        drift: 24 + Math.random() * 56,
        spin: 120 + Math.random() * 260,
        opacity: 0.35 + Math.random() * 0.5,
        hue: Math.random(),
      })),
    [count],
  );

  if (reduceMotion) return null;

  const petalColor = (hue: number) =>
    hue > 0.72
      ? `linear-gradient(135deg,${softColor},${flowerColor})`
      : hue > 0.35
        ? `linear-gradient(135deg,${flowerColor},${softColor})`
        : `linear-gradient(135deg,${flowerColor},${deepColor})`;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          className="absolute top-[-4%]"
          style={{
            left: `${petal.left}%`,
            width: petal.size,
            height: petal.size * 0.78,
            opacity: petal.opacity,
            background: petalColor(petal.hue),
            borderRadius: '80% 4px 80% 4px',
          }}
          animate={{
            y: ['0vh', '112vh'],
            x: [0, petal.drift, -petal.drift * 0.6, petal.drift * 0.4, 0],
            rotate: [0, petal.spin],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

/** Golden hearts rising gently from the bottom of the screen. */
export function RisingHearts({ count = 10 }: { count?: number }) {
  const reduceMotion = useReducedMotion();
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: 4 + Math.random() * 92,
        size: 14 + Math.random() * 22,
        delay: Math.random() * 8,
        duration: 7 + Math.random() * 6,
        drift: (Math.random() - 0.5) * 60,
      })),
    [count],
  );
  if (reduceMotion) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          className="absolute bottom-[-6%]"
          style={{ left: `${heart.left}%` }}
          animate={{
            y: [0, '-108vh'],
            x: [0, heart.drift, 0],
            opacity: [0, 0.85, 0.85, 0],
          }}
          transition={{ duration: heart.duration, delay: heart.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Heart size={heart.size} className="fill-gold text-gold-light" style={{ filter: 'drop-shadow(0 0 8px rgb(var(--color-accent) / 0.7))' }} />
        </motion.div>
      ))}
    </div>
  );
}

/** A little burst of hearts from the centre, fired once when YES lands. */
export function HeartBurst() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2 + Math.random() * 0.35;
        const distance = 110 + Math.random() * 180;
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 40,
          size: 14 + Math.random() * 18,
          delay: Math.random() * 0.18,
          rotate: (Math.random() - 0.5) * 90,
        };
      }),
    [],
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-20" aria-hidden="true">
      {pieces.map((piece) => (
        <motion.span
          key={piece.id}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{ x: piece.x, y: piece.y, opacity: 0, scale: 1.15, rotate: piece.rotate }}
          transition={{ duration: 1.6, delay: piece.delay, ease: 'easeOut' }}
        >
          <Heart size={piece.size} className="fill-gold text-gold-light" style={{ filter: 'drop-shadow(0 0 10px rgb(var(--color-accent) / 0.8))' }} />
        </motion.span>
      ))}
    </div>
  );
}

/** Two butterflies dancing around the celebration text. */
export function DancingButterflies({
  mainColor,
  softColor,
  deepColor,
}: {
  mainColor?: string;
  softColor?: string;
  deepColor?: string;
}) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return (
      <>
        <Butterfly className="absolute left-[8%] top-[16%] w-12 opacity-80" mainColor={mainColor} softColor={softColor} deepColor={deepColor} />
        <Butterfly variant="pale" className="absolute right-[8%] top-[24%] w-10 opacity-80" flipped mainColor={mainColor} softColor={softColor} deepColor={deepColor} />
      </>
    );
  }
  return (
    <>
      <motion.div
        className="absolute left-[6%] top-[14%]"
        animate={{
          x: [0, 46, 12, 58, 0],
          y: [0, -34, -8, -48, 0],
          rotate: [-6, 10, -4, 12, -6],
        }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <Butterfly className="w-14 sm:w-16" mainColor={mainColor} softColor={softColor} deepColor={deepColor} />
      </motion.div>
      <motion.div
        className="absolute right-[6%] top-[20%]"
        animate={{
          x: [0, -52, -14, -62, 0],
          y: [0, -26, -56, -12, 0],
          rotate: [6, -12, 2, -8, 6],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
        aria-hidden="true"
      >
        <Butterfly variant="pale" className="w-11 sm:w-14" flipped mainColor={mainColor} softColor={softColor} deepColor={deepColor} />
      </motion.div>
    </>
  );
}
