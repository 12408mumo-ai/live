import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Heart, Lock, Mail } from 'lucide-react';
import Particles from '../../components/Particles';
import Butterfly from '../../components/Butterfly';
import { GoldButton, FullPageSpinner, inputClassName, Divider } from '../../components/ui';
import { useAuth } from '../../lib/auth';

export default function AdminLogin() {
  const { user, loading, login, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin/proposals';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <FullPageSpinner label="Preparing your letter desk…" />;
  if (user) return <Navigate to="/admin/proposals" replace />;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-ink px-5 py-14">
      <Particles />
      <div
        aria-hidden="true"
        className="animate-soft-pulse pointer-events-none absolute left-1/2 top-[-6%] h-80 w-80 -translate-x-1/2 rounded-full bg-gold/10 blur-[100px]"
      />
      <div className="pointer-events-none absolute left-[8%] top-[14%] hidden md:block" aria-hidden="true">
        <div className="animate-gentle-bob">
          <Butterfly className="w-16 opacity-80" />
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-[16%] right-[8%] hidden md:block" aria-hidden="true">
        <div className="animate-gentle-bob" style={{ animationDelay: '0.9s' }}>
          <Butterfly variant="pale" className="w-12 opacity-80" flipped />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-gold/50 bg-gold/10 shadow-goldsm">
            <Heart className="h-6 w-6 fill-gold text-gold" aria-hidden="true" />
          </span>
          <h1 className="font-display text-3xl text-ivory sm:text-4xl">
            Your <span className="text-gold-gradient italic">letter desk</span>
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Sign in to create proposals, copy their golden links, and see the moment she opens hers.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-gold/25 bg-coal/90 p-6 shadow-card backdrop-blur sm:p-8">
          {isDemoMode ? (
            <div className="mb-6 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm leading-relaxed text-muted" role="status">
              <p className="font-semibold text-gold-light">Demo mode — no Supabase keys yet</p>
              <p className="mt-1">
                Enter any email and a password of 4+ characters to explore the full dashboard.
                Proposals are stored safely in this browser for now. Add your Supabase URL + anon key
                (see the{' '}
                <a
                  href="https://github.com/12408mumo-ai/live#readme"
                  target="_blank"
                  rel="noreferrer"
                  className="text-gold-light underline underline-offset-4"
                >
                  setup guide
                </a>
                ) to go live — the app switches automatically.
              </p>
            </div>
          ) : (
            <p className="mb-6 flex items-center gap-2 rounded-2xl border border-gold/25 bg-gold/10 px-4 py-3 text-sm text-muted" role="status">
              <Lock className="h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
              Connected to Supabase — sign in with your admin account.
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-ivory">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClassName('pl-10')}
                />
              </div>
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-ivory">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className={inputClassName('pl-10')}
                />
              </div>
            </div>

            {error ? (
              <p className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200" role="alert">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
            ) : null}

            <GoldButton type="submit" loading={submitting} className="w-full min-h-[52px]">
              <Heart className="h-5 w-5 fill-ink" aria-hidden="true" />
              {isDemoMode ? 'Enter demo dashboard' : 'Sign in'}
            </GoldButton>
          </form>

          <Divider className="my-6" />
          <p className="text-center text-xs leading-relaxed text-muted/85">
            {isDemoMode
              ? 'Demo login is only for trying the app before Supabase is configured.'
              : 'Public sign-up is disabled. Only your admin account can sign in here.'}
          </p>
        </div>

        <p className="mt-6 text-center">
          <Link to="/" className="gold-ring-focus text-sm text-muted underline-offset-4 transition-colors hover:text-gold-light hover:underline">
            ← Back to the beginning
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
