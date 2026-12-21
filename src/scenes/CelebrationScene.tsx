import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { Divider } from '../components/ui';
import {
  DancingButterflies,
  FallingPetals,
  GoldenFlower,
  HeartBurst,
  RisingHearts,
} from '../components/CelebrationDecor';

interface CelebrationSceneProps {
  name: string;
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 34 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.95, ease: [0.22, 1, 0.36, 1] as const },
});

export default function CelebrationScene({ name }: CelebrationSceneProps) {
  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 pb-40 pt-24 text-center">
      <div
        aria-hidden="true"
        className="animate-soft-pulse pointer-events-none absolute left-1/2 top-[30%] h-96 w-96 -translate-x-1/2 rounded-full bg-gold/15 blur-[110px]"
      />
      <FallingPetals />
      <RisingHearts />
      <DancingButterflies />
      <HeartBurst />

      {/* blooming golden flowers along the base */}
      <div className="pointer-events-none absolute bottom-2 inset-x-0 z-0 flex items-end justify-between px-2 sm:px-10" aria-hidden="true">
        <GoldenFlower delay={0.5} size={86} className="opacity-95" />
        <GoldenFlower delay={0.9} size={64} className="mb-4 hidden opacity-80 sm:block" />
        <GoldenFlower delay={1.25} size={72} className="opacity-90" />
      </div>
      <div className="pointer-events-none absolute bottom-16 left-[16%] z-0 hidden md:block" aria-hidden="true">
        <GoldenFlower delay={1.5} size={52} className="opacity-70" />
      </div>
      <div className="pointer-events-none absolute bottom-20 right-[18%] z-0 hidden md:block" aria-hidden="true">
        <GoldenFlower delay={1.7} size={46} className="opacity-70" />
      </div>

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center">
        <motion.span
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 140, damping: 12 }}
          className="mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/15 shadow-gold"
          aria-hidden="true"
        >
          <Heart className="h-8 w-8 fill-gold text-gold-light" />
        </motion.span>

        <motion.h1
          {...rise(0.35)}
          className="flex flex-wrap items-center justify-center gap-3 font-display text-[2.7rem] font-bold leading-none sm:text-7xl"
        >
          <span className="text-gold-gradient gold-glow-text tracking-wide">YAAAAAY!</span>
          <Heart className="h-10 w-10 fill-gold text-gold-light drop-shadow-[0_0_14px_rgba(212,175,55,0.8)] sm:h-14 sm:w-14" aria-hidden="true" />
        </motion.h1>

        <motion.h2 {...rise(0.85)} className="mt-7 font-display text-3xl text-ivory sm:text-5xl">
          Congratulations,{' '}
          <span className="text-gold-gradient gold-glow-text italic">{name}!</span>
        </motion.h2>

        <motion.div {...rise(1.25)} className="mt-7">
          <Divider />
        </motion.div>

        <motion.p
          {...rise(1.45)}
          className="mt-7 max-w-md font-letter text-[1.5rem] italic leading-relaxed text-ivory/90 sm:text-[1.7rem]"
        >
          You just made someone incredibly happy.
        </motion.p>
        <motion.p {...rise(1.8)} className="mt-3 max-w-md text-base leading-relaxed text-muted sm:text-lg">
          Here’s to the beginning of something beautiful.
        </motion.p>

        <motion.p
          {...rise(2.3)}
          className="mt-10 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-5 py-2.5 text-sm font-medium text-gold-light"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Officially girlfriend &amp; boyfriend — now go tell the world
        </motion.p>
      </div>
    </section>
  );
}
