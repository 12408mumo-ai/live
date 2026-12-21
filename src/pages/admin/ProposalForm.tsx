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
  Monitor,
  Palette,
  RefreshCw,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { createProposal, getProposalById, updateProposal } from '../../lib/proposalService';
import { generatePoem, proposalPath, slugifyName, tidyName } from '../../lib/poem';
import { proposalLinkPath, proposalLongUrl, proposalUrl } from '../../lib/linkPayload';
import {
  DEFAULT_THEME,
  PRESET_LIST,
  PRESETS,
  cloneTheme,
  deriveMuted,
  deriveSurface,
  normalizeTheme,
  type ThemeConfig,
  type ThemeId,
} from '../../lib/theme';
import ThemePreview from '../../components/ThemePreview';
import { copyText } from '../../lib/clipboard';
import { Divider, GoldButton, inputClassName } from '../../components/ui';
import type { Proposal } from '../../lib/types';

const MAX_NAME = 80;
const MAX_MESSAGE = 600;
const MAX_POEM = 4000;

const CUSTOM_THEMES_KEY = 'golden-proposal:custom-themes:v1';

interface SavedTheme {
  id: string;
  name: string;
  config: ThemeConfig;
}

function loadSavedThemes(): SavedTheme[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_THEMES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedTheme[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e) => e && typeof e.id === 'string' && e.config)
      .map((e) => ({ id: e.id, name: typeof e.name === 'string' ? e.name : 'Custom theme', config: normalizeTheme({ ...e.config, id: 'custom' }) }));
  } catch {
    return [];
  }
}

function persistSavedThemes(themes: SavedTheme[]): void {
  try {
    window.localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(themes));
  } catch {
    /* ignore */
  }
}

const COLOR_FIELDS: { key: keyof ThemeConfig; label: string }[] = [
  { key: 'background', label: 'Background color' },
  { key: 'accent', label: 'Primary accent color' },
  { key: 'accentSecondary', label: 'Secondary accent color' },
  { key: 'text', label: 'Main text color' },
  { key: 'buttonBg', label: 'Button background color' },
  { key: 'buttonText', label: 'Button text color' },
  { key: 'butterfly', label: 'Butterfly color' },
  { key: 'flower', label: 'Celebration flower color' },
  { key: 'particle', label: 'Celebration particle color' },
];

export default function ProposalForm() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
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
  const [copiedLong, setCopiedLong] = useState(false);

  // theme customization
  const [theme, setTheme] = useState<ThemeConfig>(() => cloneTheme(DEFAULT_THEME));
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [savedThemes, setSavedThemes] = useState<SavedTheme[]>(() => loadSavedThemes());
  const [themeNotice, setThemeNotice] = useState<string | null>(null);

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
          setTheme(normalizeTheme(existing.theme));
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

  const markThemeDirty = () => setSaved(null);

  const selectPreset = (id: Exclude<ThemeId, 'custom'>) => {
    setTheme(cloneTheme(PRESETS[id]));
    setThemeNotice(null);
    markThemeDirty();
  };

  const handleColorChange = (field: keyof ThemeConfig, value: string) => {
    setTheme((prev) => {
      const next: ThemeConfig = { ...prev, id: 'custom', [field]: value };
      if (field === 'background') {
        next.surface = deriveSurface(value);
        next.muted = deriveMuted(prev.text, value);
      }
      if (field === 'text') next.muted = deriveMuted(value, prev.background);
      return next;
    });
    setThemeNotice(null);
    markThemeDirty();
  };

  const resetColors = () => {
    const baseId = theme.id !== 'custom' ? theme.id : 'black-gold';
    setTheme(cloneTheme(PRESETS[baseId as Exclude<ThemeId, 'custom'>]));
    setThemeNotice('Colors reset to the selected preset.');
    markThemeDirty();
  };

  const saveCustomTheme = () => {
    const entry: SavedTheme = {
      id: `custom-${Date.now()}`,
      name: `My custom theme ${savedThemes.length + 1}`,
      config: { ...normalizeTheme(theme), id: 'custom' },
    };
    const next = [entry, ...savedThemes];
    setSavedThemes(next);
    persistSavedThemes(next);
    setThemeNotice(`“${entry.name}” saved — find it under your themes below.`);
  };

  const selectSavedTheme = (entry: SavedTheme) => {
    setTheme(cloneTheme(entry.config));
    setThemeNotice(null);
    markThemeDirty();
  };

  const deleteSavedTheme = (id: string) => {
    const next = savedThemes.filter((e) => e.id !== id);
    setSavedThemes(next);
    persistSavedThemes(next);
  };

  const handleCopy = async (proposal: Proposal) => {
    const ok = await copyText(proposalUrl(proposal));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleCopyLong = async (proposal: Proposal) => {
    const ok = await copyText(proposalLongUrl(proposal));
    if (ok) {
      setCopiedLong(true);
      window.setTimeout(() => setCopiedLong(false), 2600);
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
        theme: normalizeTheme(theme),
      };
      const result = isEdit && id
        ? await updateProposal(id, input)
        : await createProposal(input);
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
              <code className="min-w-0 flex-1 truncate px-2 py-1.5 text-sm text-gold-light" title={proposalUrl(saved)}>
                {proposalUrl(saved)}
              </code>
              <button
                type="button"
                onClick={() => void handleCopy(saved)}
                className="gold-ring-focus inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-light px-5 py-2 text-sm font-bold text-ink transition hover:brightness-110"
              >
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copied ? 'Copied!' : 'Copy link'}
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              This short link opens in <span className="text-gold-light">this browser</span>, where
              her letter is stored. Sending it to her own phone? Use the long any-phone version —
              it carries her letter and theme with it.
            </p>
            <button
              type="button"
              onClick={() => void handleCopyLong(saved)}
              className="gold-ring-focus mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/45 px-5 py-2 text-sm font-semibold text-gold-light transition-colors hover:bg-gold/10"
            >
              {copiedLong ? <Check className="h-4 w-4" aria-hidden="true" /> : <Smartphone className="h-4 w-4" aria-hidden="true" />}
              {copiedLong ? 'Any-phone link copied!' : 'Copy any-phone link'}
            </button>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to={proposalLinkPath(saved, true)}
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

        {/* ── theme ─────────────────────────────────────────────────── */}
        <section className="rounded-[1.75rem] border border-gold/20 bg-coal/85 p-6 sm:p-7" aria-label="Theme customization">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg text-ivory">
                <Palette className="h-5 w-5 text-gold-light" aria-hidden="true" />
                Choose Your Theme
              </h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
                Every proposal keeps its own theme — saved with her letter here, and inside the
                any-phone link version. Nothing here affects your other proposals.
              </p>
            </div>
            {theme.id === 'custom' ? (
              <span className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-light">
                Custom colors active
              </span>
            ) : null}
          </div>

          {/* preset cards */}
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3" role="group" aria-label="Preset themes">
            {PRESET_LIST.map((preset) => {
              const config = PRESETS[preset.id];
              const selected = theme.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset.id)}
                  aria-pressed={selected}
                  className="gold-ring-focus relative rounded-2xl border p-3.5 text-left transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    background: `linear-gradient(135deg, ${config.background}, ${config.surface})`,
                    borderColor: selected ? config.accent : 'rgba(255,255,255,0.14)',
                    boxShadow: selected ? `0 0 0 1px ${config.accent}, 0 8px 24px rgba(0,0,0,0.45)` : undefined,
                  }}
                >
                  {selected ? (
                    <span
                      className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full"
                      style={{ backgroundColor: config.accent, color: config.buttonText }}
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  ) : null}
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    {[config.accent, config.accentSecondary, config.buttonBg, config.butterfly].map((c, i) => (
                      <span
                        key={i}
                        className="h-5 w-5 rounded-full border border-white/25"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </span>
                  <span className="mt-2.5 block font-display text-[15px]" style={{ color: config.text }}>
                    {preset.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug" style={{ color: config.muted }}>
                    {preset.tagline}
                  </span>
                </button>
              );
            })}
          </div>

          {/* saved custom themes */}
          {savedThemes.length > 0 ? (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-ivory">Your saved custom themes</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
                {savedThemes.map((entry) => {
                  const config = entry.config;
                  const selected = theme.id === 'custom' && savedThemes[0]?.id === entry.id && theme.accent === config.accent && theme.background === config.background;
                  return (
                    <div
                      key={entry.id}
                      className="relative rounded-2xl border p-3.5"
                      style={{
                        background: `linear-gradient(135deg, ${config.background}, ${config.surface})`,
                        borderColor: selected ? config.accent : 'rgba(255,255,255,0.14)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => selectSavedTheme(entry)}
                        aria-pressed={selected}
                        className="gold-ring-focus block w-full rounded-xl text-left"
                      >
                        <span className="flex items-center gap-1.5" aria-hidden="true">
                          {[config.accent, config.accentSecondary, config.buttonBg, config.butterfly].map((c, i) => (
                            <span key={i} className="h-5 w-5 rounded-full border border-white/25" style={{ backgroundColor: c }} />
                          ))}
                        </span>
                        <span className="mt-2.5 block font-display text-[15px]" style={{ color: config.text }}>
                          {entry.name}
                        </span>
                        <span className="mt-0.5 block text-[11px]" style={{ color: config.muted }}>
                          Custom colors
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedTheme(entry.id)}
                        aria-label={`Delete ${entry.name}`}
                        className="gold-ring-focus absolute right-2 top-2 rounded-full p-1.5 text-white/70 transition-colors hover:bg-black/30 hover:text-white"
                        style={{ color: config.muted }}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* custom color editor */}
          <div className="mt-7 border-t border-gold/15 pt-6">
            <h3 className="font-display text-base text-ivory">Customize Colors</h3>
            <p className="mt-1 text-xs text-muted">
              Pick any color — backgrounds, accents, text, buttons, butterflies and celebration
              colors update in the live preview instantly.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {COLOR_FIELDS.map(({ key, label }) => (
                <div key={key} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-ink/40 px-3 py-2.5">
                  <input
                    type="color"
                    aria-label={label}
                    value={theme[key]}
                    onChange={(e) => handleColorChange(key, e.target.value)}
                    className="gold-ring-focus h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-white/15 bg-transparent p-1"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ivory">{label}</p>
                    <code className="text-xs uppercase tracking-wide text-muted">{theme[key]}</code>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={resetColors}
                className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-ivory transition hover:border-gold/40 hover:text-gold-light"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset colors
              </button>
              <button
                type="button"
                onClick={saveCustomTheme}
                className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-light px-4 py-2 text-sm font-bold text-ink transition hover:brightness-110"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save custom theme
              </button>
              {themeNotice ? (
                <p className="flex items-center gap-1.5 text-sm text-gold-light" role="status">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {themeNotice}
                </p>
              ) : null}
            </div>
          </div>

          {/* live preview */}
          <div className="mt-8 border-t border-gold/15 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-base text-ivory">Live Preview</h3>
              <div className="flex rounded-full border border-white/10 p-1" role="group" aria-label="Preview device">
                {([
                  { value: 'mobile', label: 'Mobile', icon: Smartphone },
                  { value: 'desktop', label: 'Desktop', icon: Monitor },
                ] as const).map((option) => {
                  const active = previewDevice === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPreviewDevice(option.value)}
                      aria-pressed={active}
                      className={`gold-ring-focus inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active ? 'bg-gold text-ink' : 'text-muted hover:text-ivory'
                      }`}
                    >
                      <option.icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-4">
              <ThemePreview theme={theme} name={tidyName(name)} poem={poem} device={previewDevice} />
            </div>
            <p className="mt-3 text-center text-xs text-muted/85">
              Intro · letter · butterflies · YES/NO · celebration — saved with this proposal and
              carried inside her link.
            </p>
          </div>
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
