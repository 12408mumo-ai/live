import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Clock, Heart, MapPin, Sparkles, Trophy } from 'lucide-react';
import type { OccasionDetails } from '../lib/occasions';
import { GoldButton, Divider } from '../components/ui';

interface LetterSceneProps {
  name: string;
  poem: string;
  customMessage: string | null;
  onContinue: () => void;
  letterTitle?: string;
  continueLabel?: string;
  details?: OccasionDetails | null;
}

const DETAIL_ROWS: { key: keyof OccasionDetails; label: string; icon: typeof CalendarDays }[] = [
  { key: 'eventName', label: 'Event', icon: Sparkles },
  { key: 'achievement', label: 'Celebrating', icon: Trophy },
  { key: 'date', label: 'Date', icon: CalendarDays },
  { key: 'time', label: 'Time', icon: Clock },
  { key: 'location', label: 'Location', icon: MapPin },
  { key: 'activity', label: 'Activity', icon: Heart },
];

export default function LetterScene({ name, poem, customMessage, onContinue, letterTitle, continueLabel, details }: LetterSceneProps) {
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
          {letterTitle ?? `For ${name}, with all my heart`}
        </motion.p>

        {details && DETAIL_ROWS.some((row) => details[row.key]?.trim()) ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="mb-6 w-full rounded-[1.5rem] border border-gold/30 bg-coal/85 p-5 shadow-card backdrop-blur"
            aria-label="Occasion details"
          >
            <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-gold/85">
              The details
            </p>
            <dl className="space-y-2.5">
              {DETAIL_ROWS.filter((row) => details[row.key]?.trim()).map((row) => (
                <div key={row.key} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10">
                    <row.icon className="h-4 w-4 text-gold-light" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-muted">{row.label}</dt>
                    <dd className="truncate font-display text-base text-ivory">{details[row.key]}</dd>
                  </div>
                </div>
              ))}
            </dl>
            {details.description?.trim() ? (
              <p className="mt-4 border-t border-gold/15 pt-3 text-center font-letter text-lg italic leading-relaxed text-muted">
                {details.description}
              </p>
            ) : null}
          </motion.div>
        ) : null}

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
            {continueLabel ?? 'There’s Something I Want To Ask You…'}
          </GoldButton>
          <p className="text-xs text-muted/80">take your time — no rush at all</p>
        </motion.div>
      </div>
    </section>
  );
}
