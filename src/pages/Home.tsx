import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Feather,
  Flower2,
  Heart,
  Link2,
  Music4,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Particles from '../components/Particles';
import Butterfly from '../components/Butterfly';
import { GoldButton, Divider } from '../components/ui';
import { useAuth } from '../lib/auth';

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
});

const FEATURES = [
  {
    icon: Feather,
    title: 'A poem in her name',
    text: 'Generate a sincere, personalized poem from her name — then make it truly yours with your own words.',
  },
  {
    icon: Sparkles,
    title: 'Five little scenes',
    text: 'A golden greeting, a love letter, two butterflies, one big question, and a celebration she’ll never forget.',
  },
  {
    icon: Flower2,
    title: 'The famous YES button',
    text: 'Every playful “no” makes YES grow — until it fills her screen. Her choice, always, but make it fun.',
  },
  {
    icon: Music4,
    title: 'Soft background music',
    text: 'A gentle romantic score begins after her first tap, with a mute toggle she controls at any time.',
  },
  {
    icon: Link2,
    title: 'One unique link',
    text: 'Each proposal gets its own private URL like /proposal/amara-x7k2p9 — copy it, send it, watch her open it.',
  },
  {
    icon: ShieldCheck,
    title: 'Yours, protected',
    text: 'The dashboard sits behind your login with Supabase Row Level Security. She needs no account at all.',
  },
];

const STEPS = [
  { n: '01', title: 'Write her name', text: 'Open your dashboard and add the name of the one you have in mind, plus any words of your own.' },
  { n: '02', title: 'Shape the letter', text: 'We craft a poem around her name. Edit every line until it sounds like you.' },
  { n: '03', title: 'Send the golden link', text: 'Copy her unique proposal link and send it. You’ll see when she opens it — and what she answers.' },
];

export default function Home() {
  const { isDemoMode } = useAuth();

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-ink">
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <Particles />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="gold-ring-focus flex items-center gap-2.5 rounded-full" aria-label="Golden Proposal home">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-gold/10">
            <Heart className="h-5 w-5 fill-gold text-gold" aria-hidden="true" />
          </span>
          <span className="font-display text-lg italic text-ivory">
            Golden <span className="text-gold-gradient font-semibold not-italic">Proposal</span>
          </span>
        </Link>
        <Link to="/admin" className="gold-ring-focus rounded-full">
          <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/50 px-5 py-2 text-sm font-semibold text-gold-light transition-colors hover:bg-gold/10">
            Admin dashboard
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </header>

      <main className="relative z-10">
        {/* ------------------------------------------------------------ hero */}
        <section className="relative mx-auto flex w-full max-w-4xl flex-col items-center px-5 pb-20 pt-10 text-center sm:pt-16">
          <div
            aria-hidden="true"
            className="animate-soft-pulse pointer-events-none absolute left-1/2 top-6 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/10 blur-[100px]"
          />
          <motion.div {...fadeUp(0.1)} className="pointer-events-none absolute left-[4%] top-10 hidden sm:block" aria-hidden="true">
            <div className="animate-gentle-bob">
              <Butterfly className="w-16 opacity-90" />
            </div>
          </motion.div>
          <motion.div {...fadeUp(0.3)} className="pointer-events-none absolute right-[4%] top-24 hidden sm:block" aria-hidden="true">
            <div className="animate-gentle-bob" style={{ animationDelay: '0.8s' }}>
              <Butterfly variant="pale" className="w-12 opacity-90" flipped />
            </div>
          </motion.div>

          <motion.p
            {...fadeUp(0.15)}
            className="relative text-xs font-semibold uppercase tracking-[0.35em] text-gold/85"
          >
            Ask it beautifully
          </motion.p>
          <motion.h1
            {...fadeUp(0.3)}
            className="relative mt-5 font-display text-[2.7rem] leading-[1.08] text-ivory sm:text-6xl md:text-7xl"
          >
            A question worth<br />
            <span className="text-gold-gradient gold-glow-text italic">asking in gold</span>
          </motion.h1>
          <motion.p {...fadeUp(0.5)} className="relative mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Create a one-of-a-kind romantic proposal page with her name woven through a poem,
            golden butterflies, gentle music — and a YES button with a mind of its own.
          </motion.p>

          <motion.div {...fadeUp(0.7)} className="relative mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <Link to="/admin/proposals/create" className="gold-ring-focus rounded-full">
              <GoldButton className="min-h-[56px] px-8 text-lg">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                Create a proposal
              </GoldButton>
            </Link>
            <Link to="/proposal/demo-amara?preview=1" className="gold-ring-focus rounded-full">
              <GoldButton variant="outline" className="min-h-[56px] px-8 text-lg">
                <Heart className="h-5 w-5 fill-gold text-gold" aria-hidden="true" />
                See a sample proposal
              </GoldButton>
            </Link>
          </motion.div>

          {isDemoMode ? (
            <motion.p
              {...fadeUp(0.9)}
              className="relative mt-6 max-w-xl rounded-2xl border border-gold/25 bg-coal/80 px-5 py-3 text-sm leading-relaxed text-muted"
            >
              <span className="font-semibold text-gold-light">Demo mode:</span> proposals are stored in
              this browser until you add your free Supabase keys — then everything persists in the
              cloud. Setup takes about five minutes; see the{' '}
              <a
                href="https://github.com/12408mumo-ai/live#readme"
                target="_blank"
                rel="noreferrer"
                className="text-gold-light underline underline-offset-4 hover:text-gold"
              >
                setup guide
              </a>
              .
            </motion.p>
          ) : null}
        </section>

        {/* --------------------------------------------------------- steps */}
        <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8" aria-label="How it works">
          <div className="mb-10 flex flex-col items-center text-center">
            <h2 className="font-display text-3xl text-ivory sm:text-4xl">
              Three steps to <span className="text-gold-gradient italic">her smile</span>
            </h2>
            <Divider className="mt-5" />
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: i * 0.15 }}
                className="rounded-3xl border border-gold/20 bg-coal/85 p-7 shadow-card"
              >
                <p className="font-display text-4xl italic text-gold/70">{step.n}</p>
                <h3 className="mt-3 font-display text-xl text-ivory">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------ features */}
        <section className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8" aria-label="Experience features">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl text-ivory sm:text-4xl">
              Crafted like a <span className="text-gold-gradient italic">keepsake</span>
            </h2>
            <Divider className="mt-5" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, delay: (i % 3) * 0.12 }}
                className="rounded-3xl border border-gold/20 bg-coal/85 p-7"
              >
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10">
                  <feature.icon className="h-5 w-5 text-gold-light" aria-hidden="true" />
                </span>
                <h3 className="font-display text-lg text-ivory">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{feature.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------------ cta */}
        <section className="mx-auto w-full max-w-3xl px-5 pb-28 text-center">
          <Heart className="mx-auto mb-5 h-8 w-8 fill-gold text-gold-light" aria-hidden="true" />
          <h2 className="font-display text-3xl italic leading-snug text-ivory sm:text-4xl">
            “Someone has something special to tell you…”
          </h2>
          <p className="mt-4 text-muted">Make sure it’s told beautifully.</p>
          <Link to="/admin" className="gold-ring-focus mt-8 inline-block rounded-full">
            <GoldButton className="min-h-[56px] px-9 text-lg">
              Open your dashboard
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </GoldButton>
          </Link>
        </section>
      </main>

      <footer className="relative z-10 border-t border-gold/15 py-8 text-center text-xs text-muted/80">
        Golden Proposal — crafted in black &amp; gold, for the bravest question you’ll ever ask.
      </footer>
    </div>
  );
}
