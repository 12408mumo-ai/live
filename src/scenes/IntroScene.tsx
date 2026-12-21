import { motion } from 'framer-motion';
import { Heart, MailOpen } from 'lucide-react';
import { GoldButton, Divider } from '../components/ui';

interface IntroSceneProps {
  name: string;
  onOpen: () => void;
  /** Full intro heading (already includes the name). Defaults to the romantic greeting. */
  title?: string;
  /** Intro message paragraph. Defaults to the romantic wording. */
  introMessage?: string;
  openLabel?: string;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.55, delayChildren: 0.35 } },
};
const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function IntroScene({ name, onOpen, title, introMessage, openLabel }: IntroSceneProps) {
  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      {/* soft golden glows */}
      <div
        aria-hidden="true"
        className="animate-soft-pulse pointer-events-none absolute left-1/2 top-[16%] h-72 w-72 -translate-x-1/2 rounded-full bg-gold/15 blur-[90px] sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-10%] left-[-20%] h-80 w-80 rounded-full bg-gold/10 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-20%] top-[40%] h-72 w-72 rounded-full bg-gold-light/10 blur-[100px]"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex w-full max-w-2xl flex-col items-center"
      >
        <motion.div variants={item} className="mb-8 flex flex-col items-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-gold/10 shadow-goldsm">
            <Heart className="h-7 w-7 fill-gold text-gold" aria-hidden="true" />
          </span>
        </motion.div>

        <motion.p
          variants={item}
          className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-gold/80 sm:text-sm"
        >
          A letter, just for you
        </motion.p>

        <motion.h1
          variants={item}
          className="font-display text-[2.6rem] leading-[1.08] sm:text-6xl md:text-7xl"
        >
          {title ? (
            <span className="text-gold-gradient gold-glow-text italic">{title}</span>
          ) : (
            <>
              <span className="text-ivory">Hello, </span>
              <span className="text-gold-gradient gold-glow-text italic">{name}…</span>
            </>
          )}
        </motion.h1>

        <motion.div variants={item} className="mt-8 w-full">
          <Divider />
        </motion.div>

        {introMessage ? (
          <motion.p
            variants={item}
            className="mt-8 max-w-md font-letter text-[1.45rem] italic leading-snug text-ivory/90 sm:text-2xl"
          >
            {introMessage}
          </motion.p>
        ) : (
          <>
            <motion.p
              variants={item}
              className="mt-8 max-w-md font-letter text-[1.45rem] italic leading-snug text-ivory/90 sm:text-2xl"
            >
              Someone has something special to tell you.
            </motion.p>
            <motion.p variants={item} className="mt-3 max-w-md text-base leading-relaxed text-muted sm:text-lg">
              Take a moment, relax, and let your heart read these words.
            </motion.p>
          </>
        )}

        <motion.div variants={item} className="mt-10">
          <GoldButton onClick={onOpen} className="min-h-[56px] px-9 text-lg">
            <MailOpen className="h-5 w-5" aria-hidden="true" />
            {openLabel ?? 'Open My Letter'}
            <Heart className="h-5 w-5" style={{ fill: 'rgb(var(--color-btn-text))' }} aria-hidden="true" />
          </GoldButton>
        </motion.div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.4, duration: 1 }}
        className="absolute bottom-6 left-1/2 w-full -translate-x-1/2 px-6 text-center text-xs tracking-wide text-muted/70"
      >
        crafted with love, in black &amp; gold
      </motion.p>
    </section>
  );
}
