import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Heart, HeartCrack, RefreshCw } from 'lucide-react';
import Particles from '../components/Particles';
import MusicToggle from '../components/MusicToggle';
import { GoldButton, FullPageSpinner } from '../components/ui';
import IntroScene from '../scenes/IntroScene';
import LetterScene from '../scenes/LetterScene';
import QuestionScene, { DeclinedScene } from '../scenes/QuestionScene';
import CelebrationScene from '../scenes/CelebrationScene';
import { MusicProvider, useMusic } from '../lib/music';
import { fetchPublicProposal, markProposalOpened, recordProposalResponse } from '../lib/proposalService';
import { readPayloadFromLocation } from '../lib/linkPayload';
import { generatePoem } from '../lib/poem';
import { normalizeTheme, themeCssVars } from '../lib/theme';
import type { PublicProposal } from '../lib/types';

type Scene = 'intro' | 'letter' | 'question' | 'celebration' | 'declined';
type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; proposal: PublicProposal }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

/** A built-in sample so anyone can preview the experience instantly. */
const SAMPLE_PROPOSAL: PublicProposal = {
  recipient_name: 'Amara',
  custom_message: 'For the one whose smile makes ordinary days feel golden.',
  personalized_poem: generatePoem('Amara', 3),
  unique_slug: 'amara-golden1',
};

function ProposalExperience() {
  const { slug = '' } = useParams();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === '1';
  const { start, playSuccessChime } = useMusic();

  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [scene, setScene] = useState<Scene>('intro');
  const [reloadKey, setReloadKey] = useState(0);
  const openedMarkedRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      if (isPreview && slug === 'demo-amara') {
        setState({ status: 'ready', proposal: SAMPLE_PROPOSAL });
        return;
      }
      const proposal = await fetchPublicProposal(slug, readPayloadFromLocation());
      setState(proposal ? { status: 'ready', proposal } : { status: 'not-found' });
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : 'We could not load this letter. Please try again.',
      });
    }
  }, [slug, isPreview]);

  useEffect(() => {
    void load();
  }, [load, reloadKey]);

  // Record the open exactly once per link (previews never count as opens).
  useEffect(() => {
    if (state.status !== 'ready' || isPreview) return;
    if (openedMarkedRef.current === slug) return;
    openedMarkedRef.current = slug;
    document.title = `For ${state.proposal.recipient_name} — A Letter & A Question`;
    void markProposalOpened(slug).catch(() => {
      /* analytics must never break the moment */
    });
  }, [state, slug, isPreview]);

  const goTo = useCallback((next: Scene) => {
    setScene(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenLetter = useCallback(() => {
    start(); // first user gesture → music may begin (browsers block autoplay)
    goTo('letter');
  }, [start, goTo]);

  const handleYes = useCallback(() => {
    playSuccessChime();
    if (!isPreview) {
      void recordProposalResponse(slug, 'yes').catch(() => {});
    }
    goTo('celebration');
  }, [playSuccessChime, isPreview, slug, goTo]);

  const handleDecline = useCallback(() => {
    if (!isPreview) {
      void recordProposalResponse(slug, 'no').catch(() => {});
    }
    goTo('declined');
  }, [isPreview, slug, goTo]);

  if (state.status === 'loading') return <FullPageSpinner label="Unfolding your letter…" />;

  if (state.status === 'not-found') {
    return (
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-ink px-6 text-center">
        <Particles />
        <div className="relative z-10 flex max-w-md flex-col items-center">
          <HeartCrack className="mb-6 h-11 w-11 text-gold/80" aria-hidden="true" />
          <h1 className="font-display text-3xl italic text-ivory sm:text-4xl">This letter has drifted away…</h1>
          <p className="mt-4 leading-relaxed text-muted">
            This letter lives in the browser where it was created, so this short link opens there.
            If you’re on a different phone or browser, ask the sender for the long any-phone version
            of the link — or check that the address has no small typo.
          </p>
          <Link to="/" className="gold-ring-focus mt-8 rounded-full">
            <GoldButton variant="outline">Return home</GoldButton>
          </Link>
        </div>
      </main>
    );
  }

  if (state.status === 'error') {
    return (
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-ink px-6 text-center">
        <Particles />
        <div className="relative z-10 flex max-w-md flex-col items-center">
          <Heart className="mb-6 h-11 w-11 text-gold/80" aria-hidden="true" />
          <h1 className="font-display text-3xl italic text-ivory">The letter slipped for a moment</h1>
          <p className="mt-4 leading-relaxed text-muted">{state.message}</p>
          <GoldButton
            variant="outline"
            className="mt-8"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </GoldButton>
        </div>
      </main>
    );
  }

  const proposal = state.proposal;
  // Older links without theme info render in Black & Gold.
  const theme = normalizeTheme(proposal.theme);

  return (
    <main
      className="relative min-h-[100dvh] overflow-x-hidden bg-ink text-ivory"
      style={themeCssVars(theme)}
    >
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <Particles color={theme.particle} accentColor={theme.accent} />
      </div>
      <MusicToggle />

      {isPreview ? (
        <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-gold/40 bg-ink/85 px-4 py-2 text-xs font-medium text-gold-light shadow-goldsm backdrop-blur">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Preview mode — this visit isn’t counted
        </div>
      ) : null}

      <div className="relative" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {scene === 'intro' && (
              <IntroScene name={proposal.recipient_name} onOpen={handleOpenLetter} />
            )}
            {scene === 'letter' && (
              <LetterScene
                name={proposal.recipient_name}
                poem={proposal.personalized_poem}
                customMessage={proposal.custom_message}
                onContinue={() => goTo('question')}
              />
            )}
            {scene === 'question' && (
              <QuestionScene
                name={proposal.recipient_name}
                onYes={handleYes}
                onDecline={handleDecline}
                theme={theme}
              />
            )}
            {scene === 'celebration' && <CelebrationScene name={proposal.recipient_name} theme={theme} />}
            {scene === 'declined' && (
              <DeclinedScene name={proposal.recipient_name} onReconsider={() => goTo('question')} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}

export default function ProposalPage() {
  return (
    <MusicProvider>
      <ProposalExperience />
    </MusicProvider>
  );
}
