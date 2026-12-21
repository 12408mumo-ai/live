import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Cake,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Eye,
  Heart,
  HeartCrack,
  Gift,
  Handshake,
  Loader2,
  Mail,
  MailOpen,
  MessageCircle,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Snowflake,
  Sparkles,
  Ticket,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { deleteProposal, listProposals } from '../../lib/proposalService';
import { proposalPath } from '../../lib/poem';
import { proposalLinkPath, proposalUrl } from '../../lib/linkPayload';
import { copyText } from '../../lib/clipboard';
import { formatDate, formatDateTime } from '../../components/ui';
import type { Proposal } from '../../lib/types';
import {
  DASHBOARD_FILTERS,
  getOccasionTemplate,
  templateMatchesFilter,
  type OccasionCategoryId,
} from '../../lib/occasions';

const CATEGORY_ICONS: Record<OccasionCategoryId, typeof Heart> = {
  romantic: Heart,
  birthday: Cake,
  holidays: Snowflake,
  date: CalendarDays,
  congratulations: Trophy,
  events: Ticket,
  appreciation: Handshake,
  apology: MessageCircle,
  'just-because': Gift,
  custom: Sparkles,
};

const CATEGORY_ACCENTS: Record<OccasionCategoryId, string> = {
  romantic: '#E11D48',
  birthday: '#F2A7BB',
  holidays: '#7DD3FC',
  date: '#F5DE9A',
  congratulations: '#34D399',
  events: '#A78BFA',
  appreciation: '#FDBA74',
  apology: '#FDA4AF',
  'just-because': '#F9A8D4',
  custom: '#D4AF37',
};

function responseLabel(proposal: Proposal): string {
  const template = getOccasionTemplate(proposal.occasion);
  if (template.variant === 'invitation') return 'Accepted';
  if (template.category === 'apology') return 'Forgave';
  if (template.category === 'romantic') return 'Said yes';
  return 'Responded YES';
}

function OccasionBadge({ proposal }: { proposal: Proposal }) {
  const template = getOccasionTemplate(proposal.occasion);
  const Icon = CATEGORY_ICONS[template.category];
  const accent = CATEGORY_ACCENTS[template.category];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
      style={{ borderColor: `${accent}66`, color: accent, backgroundColor: `${accent}14` }}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {template.label}
    </span>
  );
}

function StatusBadge({ proposal }: { proposal: Proposal }) {
  if (proposal.response === 'yes') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-light">
        <Heart className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" />
        {responseLabel(proposal)}
      </span>
    );
  }
  if (proposal.response === 'no') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-muted">
        <HeartCrack className="h-3.5 w-3.5" aria-hidden="true" />
        Declined gently
      </span>
    );
  }
  if (proposal.opened_at) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-medium text-gold-light">
        <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
        Opened
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-muted">
      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
      Awaiting her
    </span>
  );
}

export default function Dashboard() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [occasionFilter, setOccasionFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Proposal | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProposals(await listProposals());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your proposals.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    const opened = proposals.filter((p) => p.opened_at).length;
    const yes = proposals.filter((p) => p.response === 'yes').length;
    const rate = opened > 0 ? Math.round((yes / opened) * 100) : 0;
    return { total: proposals.length, opened, yes, rate };
  }, [proposals]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const days = dateFilter === 'all' ? null : Number(dateFilter);
    const since = days ? Date.now() - days * 24 * 3600 * 1000 : null;
    return proposals.filter((p) => {
      if (!templateMatchesFilter(getOccasionTemplate(p.occasion), occasionFilter)) return false;
      if (since && new Date(p.created_at).getTime() < since) return false;
      if (!q) return true;
      return p.recipient_name.toLowerCase().includes(q) || p.unique_slug.toLowerCase().includes(q);
    });
  }, [proposals, search, occasionFilter, dateFilter]);

  const handleCopy = async (proposal: Proposal) => {
    const ok = await copyText(proposalUrl(proposal));
    if (ok) {
      setCopiedId(proposal.id);
      setToast(`Link for ${proposal.recipient_name} copied — ready to send.`);
      window.setTimeout(() => setCopiedId((current) => (current === proposal.id ? null : current)), 2200);
    } else {
      setToast('Copy didn’t work here — long-press the link to copy it manually.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProposal(deleteTarget.id);
      setProposals((current) => current.filter((p) => p.id !== deleteTarget.id));
      setToast(`Experience for ${deleteTarget.recipient_name} deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete that proposal.');
    } finally {
      setDeleting(false);
    }
  };

  const statCards = [
    { label: 'Experiences created', value: stats.total, icon: Mail },
    { label: 'Opened by her', value: stats.opened, icon: MailOpen },
    { label: 'She said YES / accepted', value: stats.yes, icon: Heart },
    { label: 'YES rate (of opened)', value: `${stats.rate}%`, icon: Clock },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold/80">Dashboard</p>
          <h1 className="mt-2 font-display text-3xl text-ivory sm:text-4xl">
            All <span className="text-gold-gradient italic">Experiences</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/35 px-4 py-2 text-sm font-medium text-gold-light transition-colors hover:bg-gold/10"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
          <Link to="/admin/proposals/create" className="gold-ring-focus rounded-full">
            <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-light px-5 py-2 text-sm font-bold text-ink shadow-goldsm transition hover:brightness-110">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              New experience
            </span>
          </Link>
        </div>
      </div>

      {/* stats */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="rounded-3xl border border-gold/20 bg-coal/85 p-5">
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 bg-gold/10">
              <card.icon className="h-5 w-5 text-gold-light" aria-hidden="true" />
            </span>
            <p className="font-display text-3xl text-ivory">{card.value}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-muted">{card.label}</p>
          </div>
        ))}
      </div>

      {/* filters */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative sm:max-w-xs sm:flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by her name or link…"
          aria-label="Search proposals"
          className="gold-ring-focus w-full rounded-full border border-gold/20 bg-coal py-3 pl-11 pr-4 text-base text-ivory placeholder:text-muted/60 focus:border-gold/60"
        />
        </div>
        <label className="sr-only" htmlFor="occasion-filter">Filter by occasion</label>
        <select
          id="occasion-filter"
          value={occasionFilter}
          onChange={(e) => setOccasionFilter(e.target.value)}
          className="gold-ring-focus min-h-[48px] rounded-full border border-gold/25 bg-coal px-4 py-2.5 text-sm font-medium text-ivory"
        >
          {DASHBOARD_FILTERS.map((filter) => (
            <option key={filter.id} value={filter.id}>{filter.label}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="date-filter">Filter by creation date</label>
        <select
          id="date-filter"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="gold-ring-focus min-h-[48px] rounded-full border border-gold/25 bg-coal px-4 py-2.5 text-sm font-medium text-ivory"
        >
          <option value="all">All dates</option>
          <option value="1">Created today</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </select>
      </div>

      {error ? (
        <p className="mt-6 flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}

      {/* list */}
      <div className="mt-6 pb-16" aria-live="polite">
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-muted">
            <Loader2 className="h-6 w-6 animate-spin text-gold" aria-hidden="true" />
            Gathering your letters…
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-gold/30 bg-coal/60 px-6 py-16 text-center">
            <Heart className="mx-auto mb-4 h-9 w-9 text-gold/70" aria-hidden="true" />
            <h2 className="font-display text-2xl italic text-ivory">
              {proposals.length === 0 ? 'No experiences yet — let’s fix that.' : 'Nothing matches that search.'}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
              {proposals.length === 0
                ? 'Add her name, shape a poem around it, and receive a golden link made only for her.'
                : 'Try a different name or part of the link.'}
            </p>
            {proposals.length === 0 ? (
              <Link to="/admin/proposals/create" className="gold-ring-focus mt-6 inline-block rounded-full">
                <span className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-light px-6 py-2.5 font-bold text-ink">
                  <PlusCircle className="h-5 w-5" aria-hidden="true" />
                  Create your first experience
                </span>
              </Link>
            ) : null}
          </div>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {visible.map((proposal) => (
                <motion.li
                  key={proposal.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.35 }}
                  className="rounded-3xl border border-gold/20 bg-coal/85 p-5 shadow-card sm:p-6"
                >
                  <div className="flex flex-wrap items-start gap-x-5 gap-y-4">
                    <div className="min-w-0 flex-1 basis-56">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-2xl text-ivory">{proposal.recipient_name}</h3>
                        <OccasionBadge proposal={proposal} />
                        <StatusBadge proposal={proposal} />
                      </div>
                      <p className="mt-1.5 truncate text-sm text-gold-light/90" title={proposalUrl(proposal)}>
                        {proposalPath(proposal.unique_slug)}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                          Created {formatDate(proposal.created_at)}
                        </span>
                        <span>
                          {proposal.opened_at ? `Opened ${formatDateTime(proposal.opened_at)}` : 'Not opened yet'}
                        </span>
                        {proposal.response_at ? (
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                            Answered {formatDateTime(proposal.response_at)}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopy(proposal)}
                        className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-light px-4 py-2 text-sm font-bold text-ink transition hover:brightness-110"
                        aria-label={`Copy experience link for ${proposal.recipient_name}`}
                      >
                        {copiedId === proposal.id ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                        {copiedId === proposal.id ? 'Copied' : 'Copy link'}
                      </button>
                      <Link
                        to={proposalLinkPath(proposal, true)}
                        target="_blank"
                        rel="noreferrer"
                        className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm font-medium text-gold-light transition-colors hover:bg-gold/10"
                        aria-label={`Preview experience for ${proposal.recipient_name} in a new tab`}
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        Preview
                      </Link>
                      <Link
                        to={`/admin/proposals/edit/${proposal.id}`}
                        className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-ivory transition-colors hover:border-gold/40 hover:text-gold-light"
                        aria-label={`Edit experience for ${proposal.recipient_name}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(proposal)}
                        className="gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-red-200/90 transition-colors hover:border-red-400/50 hover:bg-red-950/30"
                        aria-label={`Delete experience for ${proposal.recipient_name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* delete confirmation */}
      <AnimatePresence>
        {deleteTarget ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-md rounded-[1.75rem] border border-gold/25 bg-coal p-6 shadow-card sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <h2 id="delete-title" className="font-display text-2xl text-ivory">
                  Delete {deleteTarget.recipient_name}’s experience?
                </h2>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  aria-label="Cancel deletion"
                  className="gold-ring-focus rounded-full p-1.5 text-muted transition-colors hover:text-ivory"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Her golden link will stop working immediately. This can’t be undone — but you can
                always create a fresh one.
              </p>
              <div className="mt-6 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="gold-ring-focus min-h-[48px] flex-1 rounded-full border border-white/15 px-5 py-2.5 font-medium text-ivory transition-colors hover:border-gold/40"
                >
                  Keep it
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={deleting}
                  className="gold-ring-focus inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-red-900/80 px-5 py-2.5 font-bold text-red-50 transition hover:bg-red-800 disabled:opacity-60"
                >
                  {deleting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                  Delete forever
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* toast */}
      <AnimatePresence>
        {toast ? (
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-5 left-1/2 z-[80] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full border border-gold/50 bg-coal px-5 py-3 text-sm font-medium text-gold-light shadow-goldsm"
            role="status"
          >
            <Heart className="h-4 w-4 shrink-0 fill-gold text-gold" aria-hidden="true" />
            {toast}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
