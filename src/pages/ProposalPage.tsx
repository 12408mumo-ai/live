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
import { BirthdayCakeScene, CelebrateScene, GiftScene } from '../scenes/OccasionScenes';
import OccasionDecor from '../components/OccasionDecor';
import {
  getOccasionTemplate,
  resolveExperienceContent,
} from '../lib/occasions';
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
    // first user gesture → music may begin (browsers block autoplay), in the occasion's mood
    const occasionId = state.status === 'ready' ? state.proposal.occasion : undefined;
    start(getOccasionTemplate(occasionId).musicMood);
    goTo('letter');
  }, [start, goTo, state]);

  const handleYes = useCallback(() => {
    playSuccessChime();
    if (!isPreview) {
      void recordProposalResponse(slug, 'yes').catch(() => {});
    }
    goTo('celebration');
  }, [playSuccessChime, isPreview, slug, goTo]);

  /** Cake/gift/celebrate completions: celebrate without recording a yes/no. */
  const handleCelebrate = useCallback(() => {
    playSuccessChime();
    goTo('celebration');
  }, [playSuccessChime, goTo]);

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
  // Older links without an occasion render as the classic romantic proposal.
  const template = getOccasionTemplate(proposal.occasion);
  const details = proposal.occasionDetails ?? {};
  const content = resolveExperienceContent(
    template,
    proposal.recipient_name,
    details,
    proposal.content,
    proposal.personalized_poem,
  );
  const isLegacyRomantic = template.id === 'romantic-girlfriend';
  const declineMessage =
    template.category === 'apology'
      ? 'Take all the time and space you need — no pressure, truly. Your honesty matters more than any answer.'
      : template.variant === 'invitation'
        ? 'No worries at all — thank you for letting me ask. Maybe another time.'
        : undefined;

  return (
    <main
      className="relative min-h-[100dvh] overflow-x-hidden bg-ink text-ivory"
      style={themeCssVars(theme)}
    >
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <Particles color={theme.particle} accentColor={theme.accent} />
      </div>
      {scene !== 'celebration' ? (
        <div className="pointer-events-none fixed inset-0" aria-hidden="true">
          <OccasionDecor variant={template.decor} theme={theme} />
        </div>
      ) : null}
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
              <IntroScene
                name={proposal.recipient_name}
                onOpen={handleOpenLetter}
                title={content.introTitle}
                introMessage={content.introMessage}
                openLabel={content.openLabel}
              />
            )}
            {scene === 'letter' && (
              <LetterScene
                name={proposal.recipient_name}
                poem={content.poem}
                customMessage={proposal.custom_message}
                onContinue={() => goTo('question')}
                letterTitle={content.letterTitle}
                continueLabel={content.continueLabel}
                details={details}
              />
            )}
            {scene === 'question' && template.variant === 'question' && (
              <QuestionScene
                name={proposal.recipient_name}
                onYes={handleYes}
                onDecline={handleDecline}
                theme={theme}
                questionText={content.question}
                yesLabel={content.yesLabel}
                noLabel={content.noLabel}
                declineLabel={content.declineLabel}
                showButterflies
              />
            )}
            {scene === 'question' && template.variant === 'invitation' && (
              <QuestionScene
                name={proposal.recipient_name}
                onYes={handleYes}
                onDecline={handleDecline}
                theme={theme}
                questionText={content.question}
                yesLabel={content.yesLabel}
                noLabel={content.noLabel}
                declineLabel={content.declineLabel}
                showButterflies={false}
              />
            )}
            {scene === 'question' && template.variant === 'response' && (
              <QuestionScene
                name={proposal.recipient_name}
                onYes={handleYes}
                onDecline={handleDecline}
                theme={theme}
                questionText={content.question}
                yesLabel={content.yesLabel}
                noLabel={content.noLabel}
                declineLabel={content.declineLabel}
                showButterflies={false}
                playfulGrowth={false}
              />
            )}
            {scene === 'question' && template.variant === 'cake' && (
              <BirthdayCakeScene
                name={proposal.recipient_name}
                title={content.question ?? `Time to make a wish, ${proposal.recipient_name}`}
                message={`Candles lit — close your eyes, ${proposal.recipient_name}, and wish for something wonderful.`}
                continueLabel={content.continueLabel}
                theme={theme}
                onDone={handleCelebrate}
              />
            )}
            {scene === 'question' && template.variant === 'gift' && (
              <GiftScene
                name={proposal.recipient_name}
                title={content.question ?? `A surprise for ${proposal.recipient_name}`}
                message="Wrapped with love, tied with a bow — just for you."
                continueLabel={content.continueLabel}
                theme={theme}
                onDone={handleCelebrate}
              />
            )}
            {scene === 'question' && template.variant === 'celebrate' && (
              <CelebrateScene
                name={proposal.recipient_name}
                title={content.question ?? `Ready to celebrate, ${proposal.recipient_name}?`}
                message={
                  details.achievement?.trim()
                    ? `All this celebrating — for ${details.achievement}.`
                    : 'A moment worth celebrating, made just for you.'
                }
                continueLabel={content.continueLabel}
                theme={theme}
                onDone={handleCelebrate}
              />
            )}
            {scene === 'celebration' && (
              <CelebrationScene
                name={proposal.recipient_name}
                theme={theme}
                closingTitle={content.closingTitle}
                closingMessage={
                  isLegacyRomantic && !proposal.content?.closingMessage
                    ? 'You just made someone incredibly happy.'
                    : content.closingMessage
                }
                subMessage={
                  isLegacyRomantic && !proposal.content?.closingMessage
                    ? 'Here’s to the beginning of something beautiful.'
                    : undefined
                }
                subtitle={
                  isLegacyRomantic ? (
                    <>
                      Congratulations,{' '}
                      <span className="text-gold-gradient gold-glow-text italic">
                        {proposal.recipient_name}!
                      </span>
                    </>
                  ) : undefined
                }
                decor={template.celebrationDecor}
                showButterflies={['petals', 'hearts', 'balloons', 'flowers'].includes(
                  template.celebrationDecor,
                )}
              />
            )}
            {scene === 'declined' && (
              <DeclinedScene
                name={proposal.recipient_name}
                onReconsider={() => goTo('question')}
                message={declineMessage}
              />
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
