import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Eye,
  Feather,
  Heart,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import { createProposal, getProposalById, updateProposal } from '../../lib/proposalService';
import { absoluteProposalUrl, generatePoem, proposalPath, slugifyName, tidyName } from '../../lib/poem';
import { copyText } from '../../lib/clipboard';
import { useAuth } from '../../lib/auth';
import { Divider, GoldButton, inputClassName } from '../../components/ui';
import type { Proposal } from '../../lib/types';

const MAX_NAME = 80;
const MAX_MESSAGE = 600;
const MAX_POEM = 4000;

export default function ProposalForm() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [poem, setPoem] = useState('');
  const [variant, setVariant] = useState(0);
  const poemEditedRef = useRef(false);

  const [loadingExisting, setLoadingExisting] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Proposal | null>(null);
  const [copied, setCopied] = useState(false);

  /* load existing proposal when editing */
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const existing = await getProposalById(id);
        if (cancelled) return;
        if (!existing) {
          setNotFound(true);
        } else {
          setName(existing.recipient_name);
          setCustomMessage(existing.custom_message ?? '');
          setPoem(existing.personalized_poem);
          poemEditedRef.current = true;
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load that proposal.');
      } finally {
        if (!cancelled) setLoadingExisting(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const regeneratePoem = (nextVariant: number) => {
    const clean = tidyName(name);
    if (!clean) return;
    setVariant(nextVariant);
    setPoem(generatePoem(clean, nextVariant));
    poemEditedRef.current = false;
    setSaved(null);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    setSaved(null);
    // Keep an untouched, auto-generated poem in sync with the name.
    if (!poemEditedRef.current && !!value.trim()) {
      setPoem(generatePoem(tidyName(value), variant));
    }
  };

  const handlePoemChange = (value: string) => {
    setPoem(value);
    poemEditedRef.current = true;
    setSaved(null);
  };

  const slugPreview = name.trim()
    ? `${slugifyName(name.trim())}-xxxxxxxx`
    : 'her-name-xxxxxxxx';

  const handleCopy = async (slug: string) => {
    const ok = await copyText(absoluteProposalUrl(slug));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = tidyName(name);
    if (!cleanName) {
      setError('Please add her name — the whole letter is woven around it.');
      return;
    }
    if (!poem.trim()) {
      setError('The letter needs words. Generate a poem, or write your own below.');
      return;
    }

    setSaving(true);
    try {
      const input = {
        recipient_name: cleanName,
        custom_message: customMessage.trim() || null,
        personalized_poem: poem.trim(),
      };
      const result = isEdit && id
        ? await updateProposal(id, input)
        : await createProposal(input, user?.id ?? null);
      setSaved(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this proposal. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const resetForNew = () => {
    setName('');
    setCustomMessage('');
    setPoem('');
    setVariant(0);
    poemEditedRef.current = false;
    setSaved(null);
    setError(null);
  };

  if (loadingExisting) {
    return (
      <div className="flex items-center justify-center gap-3 px-5 py-24 text-muted">
        <Loader2 className="h-6 w-6 animate-spin text-gold" aria-hidden="true" />
        Unfolding that letter…
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <Heart className="mx-auto mb-5 h-9 w-9 text-gold/70" aria-hidden="true" />
        <h1 className="font-display text-3xl italic text-ivory">That proposal has drifted away</h1>
        <p className="mt-3 text-muted">It may have been deleted. You can head back and create a fresh one.</p>
        <Link to="/admin/proposals" className="gold-ring-focus mt-8 inline-block rounded-full">
          <span className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-gold/50 px-6 py-2.5 font-semibold text-gold-light hover:bg-gold/10">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to proposals
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:py-10">
      <Link
        to="/admin/proposals"
        className="gold-ring-focus inline-flex items-center gap-2 rounded-full text-sm text-muted transition-colors hover:text-gold-light"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All proposals
      </Link>

      <h1 className="mt-5 font-display text-3xl text-ivory sm:text-4xl">
        {isEdit ? (
          <>Edit <span className="text-gold-gradient italic">her letter</span></>
        ) : (
          <>Create a <span className="text-gold-gradient italic">golden proposal</span></>
        )}
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
        {isEdit
          ? 'Every word here is exactly what she’ll read. Her link stays the same, so anything you’ve already sent keeps working.'
          : 'Add her name, let us draft a poem around it, shape it in your voice — then send her a link that is hers alone.'}
      </p>

      {/* success panel */}
      <AnimatePresence>
        {saved ? (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 rounded-[1.75rem] border border-gold/45 bg-gradient-to-b from-gold/10 to-coal p-6 shadow-goldsm sm:p-8"
            aria-live="polite"
          >
            <p className="flex items-center gap-2 font-display text-2xl italic text-gold-light">
              <Heart className="h-6 w-6 fill-gold text-gold" aria-hidden="true" />
              {isEdit ? 'Letter updated, beautifully.' : `${saved.recipient_name}’s golden link is ready.`}
            </p>
            <p className="mt-2 text-sm text-muted">
              Send this private link to {saved.recipient_name}. She needs no account — just open it and let her heart read.
            </p>

            <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-gold/25 bg-ink/70 p-3 sm:flex-row sm:items-center">
              <code className="min-w-0 flex-1 truncate px-2 py-1.5 text-sm text-gold-light" title={absoluteProposalUrl(saved.unique_slug)}>
                {absoluteProposalUrl(saved.unique_slug)}
              </code>
              <button
                type="button"
                onClick={() => void handleCopy(saved.unique_slug)}
                className="gold-ring-focus inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-light px-5 py-2 text-sm font-bold text-ink transition hover:brightness-110"
              >
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copied ? 'Copied!' : 'Copy link'}
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to={`${proposalPath(saved.unique_slug)}?preview=1`}
                target="_blank"
                rel="noreferrer"
                className="gold-ring-focus inline-flex min-h-[48px] items-center gap-2 rounded-full border border-gold/50 px-6 py-2.5 font-semibold text-gold-light transition-colors hover:bg-gold/10"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                Preview her experience
              </Link>
              <Link
                to="/admin/proposals"
                className="gold-ring-focus inline-flex min-h-[48px] items-center gap-2 rounded-full px-4 py-2.5 font-medium text-muted underline-offset-4 hover:text-ivory hover:underline"
              >
                View in dashboard
              </Link>
              {!isEdit ? (
                <button
                  type="button"
                  onClick={resetForNew}
                  className="gold-ring-focus inline-flex min-h-[48px] items-center gap-2 rounded-full px-4 py-2.5 font-medium text-gold-light underline-offset-4 hover:underline"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Create another
                </button>
              ) : null}
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="mt-8 space-y-7 pb-20" noValidate>
        {/* name + slug */}
        <section className="rounded-[1.75rem] border border-gold/20 bg-coal/85 p-6 sm:p-7">
          <label htmlFor="recipient-name" className="font-display text-lg text-ivory">
            Her name
          </label>
          <p className="mt-1 text-xs text-muted">Exactly as you’d like her to see it — we’ll tidy the capitalization.</p>
          <input
            id="recipient-name"
            type="text"
            value={name}
            maxLength={MAX_NAME}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="e.g. Amara"
            autoComplete="off"
            className={`${inputClassName('mt-3')} font-letter text-xl`}
            aria-describedby="name-hint"
          />
          <p id="name-hint" className="mt-2 flex justify-between text-xs text-muted/80">
            <span>
              {isEdit && saved
                ? <>Her link stays <span className="text-gold-light">{proposalPath(saved.unique_slug)}</span></>
                : <>Her link will look like <span className="text-gold-light">/proposal/{slugPreview}</span></>}
            </span>
            <span>{name.length}/{MAX_NAME}</span>
          </p>
        </section>

        {/* poem */}
        <section className="rounded-[1.75rem] border border-gold/20 bg-coal/85 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label htmlFor="poem" className="font-display text-lg text-ivory">
                The love letter
              </label>
              <p className="mt-1 text-xs text-muted">
                Generated around her name — edit freely until it sounds like you.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!name.trim()}
                onClick={() => regeneratePoem(variant)}
                className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-ivory transition hover:border-gold/40 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Regenerate
              </button>
              <button
                type="button"
                disabled={!name.trim()}
                onClick={() => regeneratePoem(variant + 1)}
                className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/45 px-4 py-2 text-sm font-semibold text-gold-light transition hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Surprise me
              </button>
            </div>
          </div>
          <textarea
            id="poem"
            value={poem}
            maxLength={MAX_POEM}
            rows={11}
            onChange={(e) => handlePoemChange(e.target.value)}
            placeholder={name.trim() ? 'Your poem will appear here…' : 'Add her name above and we’ll draft the first lines for you.'}
            className={`${inputClassName('mt-4 resize-y font-letter text-[1.2rem] leading-relaxed')} min-h-[240px]`}
            aria-describedby="poem-hint"
          />
          <p id="poem-hint" className="mt-2 text-right text-xs text-muted/80">
            {poem.length}/{MAX_POEM} · blank lines become gentle pauses in her letter
          </p>
        </section>

        {/* custom message */}
        <section className="rounded-[1.75rem] border border-gold/20 bg-coal/85 p-6 sm:p-7">
          <label htmlFor="custom-message" className="font-display text-lg text-ivory">
            A line that’s only yours <span className="text-sm italic text-muted">(optional)</span>
          </label>
          <p className="mt-1 text-xs text-muted">
            Appears after the poem, set apart like a whispered P.S.
          </p>
          <textarea
            id="custom-message"
            value={customMessage}
            maxLength={MAX_MESSAGE}
            rows={3}
            onChange={(e) => {
              setCustomMessage(e.target.value);
              setSaved(null);
            }}
            placeholder="e.g. For the one whose smile makes ordinary days feel golden."
            className={`${inputClassName('mt-3 resize-y font-letter text-lg italic')}`}
            aria-describedby="message-hint"
          />
          <p id="message-hint" className="mt-2 text-right text-xs text-muted/80">
            {customMessage.length}/{MAX_MESSAGE}
          </p>
        </section>

        {error ? (
          <p className="flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <GoldButton type="submit" loading={saving} className="min-h-[54px] flex-1 px-8 text-lg sm:flex-none">
            {isEdit ? <Save className="h-5 w-5" aria-hidden="true" /> : <Feather className="h-5 w-5" aria-hidden="true" />}
            {saving ? 'Sealing the letter…' : isEdit ? 'Save changes' : 'Create her proposal'}
          </GoldButton>
          <button
            type="button"
            onClick={() => navigate('/admin/proposals')}
            className="gold-ring-focus min-h-[48px] rounded-full px-5 py-2.5 font-medium text-muted transition-colors hover:text-ivory"
          >
            Cancel
          </button>
        </div>

        <Divider />
        <p className="flex items-center justify-center gap-2 text-center text-xs text-muted/80">
          <Heart className="h-3.5 w-3.5 text-gold/70" aria-hidden="true" />
          Previews never count as opens — only her real visit counts.
        </p>
      </form>
    </div>
  );
}
