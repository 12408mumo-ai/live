import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { GoldButton, Divider } from '../components/ui';

interface LetterSceneProps {
  name: string;
  poem: string;
  customMessage: string | null;
  onContinue: () => void;
}

export default function LetterScene({ name, poem, customMessage, onContinue }: LetterSceneProps) {
  const reduceMotion = useReducedMotion();
  const lines = poem.split('\n');
  const buttonDelay = reduceMotion ? 0.2 : Math.min(1.4 + lines.length * 0.3, 4.8);

  return (
    <section className="relative overflow-hidden px-5 py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/10 blur-[110px]"
      />
      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 14 }}
          className="mb-6"
          aria-hidden="true"
        >
          <motion.span
            animate={reduceMotion ? undefined : { scale: [1, 1.18, 1], rotate: [0, -4, 0, 4, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 shadow-gold"
          >
            <Heart className="h-6 w-6 fill-gold text-gold-light" />
          </motion.span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-8 text-center font-display text-2xl italic text-gold-light sm:text-3xl"
        >
          For {name}, with all my heart
        </motion.p>

        <motion.article
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="w-full rounded-[1.75rem] border border-gold/25 bg-coal/85 p-6 shadow-card backdrop-blur sm:p-9"
          aria-label={`A love letter for ${name}`}
        >
          <div className="space-y-1.5 text-center">
            {lines.map((line, index) => {
              if (line.trim() === '') return <div key={index} className="h-3" aria-hidden="true" />;
              const isGreeting = index === 0;
              return (
                <motion.p
                  key={index}
                  initial={reduceMotion ? undefined : { opacity: 0, y: 14, filter: 'blur(4px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, margin: '-8% 0px' }}
                  transition={{ duration: 0.75, delay: reduceMotion ? 0 : 0.08, ease: 'easeOut' }}
                  className={
                    isGreeting
                      ? 'pb-2 font-display text-[1.7rem] italic text-gold-light sm:text-3xl'
                      : 'font-letter text-[1.28rem] leading-relaxed text-ivory/90 sm:text-[1.4rem]'
                  }
                >
                  {line}
                </motion.p>
              );
            })}
          </div>

          {customMessage ? (
            <>
              <Divider className="my-6" />
              <motion.p
                initial={reduceMotion ? undefined : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9 }}
                className="text-center font-letter text-xl italic leading-relaxed text-gold-light"
              >
                “{customMessage}”
              </motion.p>
            </>
          ) : null}

          <p className="mt-7 text-center text-xs font-medium uppercase tracking-[0.3em] text-muted/70">
            — sealed with a heartbeat —
          </p>
        </motion.article>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: buttonDelay, duration: 0.8 }}
          className="mt-10 flex flex-col items-center gap-3"
        >
          <GoldButton onClick={onContinue} className="min-h-[56px] px-8 text-base sm:text-lg">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            There’s Something I Want To Ask You…
          </GoldButton>
          <p className="text-xs text-muted/80">take your time — no rush at all</p>
        </motion.div>
      </div>
    </section>
  );
}
