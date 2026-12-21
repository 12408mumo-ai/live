import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Heart, LayoutList, LogOut, PlusCircle } from 'lucide-react';
import { useAuth } from '../../lib/auth';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `gold-ring-focus inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'border border-gold/60 bg-gold/15 text-gold-light'
      : 'border border-transparent text-muted hover:border-gold/30 hover:text-ivory'
  }`;

export default function AdminLayout() {
  const { user, logout, isDemoMode } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin', { replace: true });
  };

  return (
    <div className="relative min-h-[100dvh] bg-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-gold/10 to-transparent"
      />
      <header className="relative z-10 border-b border-gold/15 bg-ink/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-8">
          <Link to="/admin/proposals" className="gold-ring-focus flex items-center gap-2.5 rounded-full" aria-label="Admin home">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-gold/10">
              <Heart className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
            </span>
            <span className="font-display text-lg italic text-ivory">
              Golden <span className="text-gold-gradient font-semibold not-italic">Proposal</span>
            </span>
          </Link>

          {isDemoMode ? (
            <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-light">
              Demo mode
            </span>
          ) : null}

          <nav className="ml-auto flex items-center gap-1.5 sm:gap-2" aria-label="Dashboard">
            <NavLink to="/admin/proposals" end className={navClass}>
              <LayoutList className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Proposals</span>
            </NavLink>
            <NavLink to="/admin/proposals/create" className={navClass}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">New proposal</span><span className="sm:hidden">New</span>
            </NavLink>
          </nav>
        </div>
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2 px-5 pb-3 sm:px-8">
          <p className="text-xs text-muted">
            Signed in as <span className="text-ivory">{user?.email}</span>
            {isDemoMode ? ' · stored in this browser until Supabase is connected' : ''}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="gold-ring-focus ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-gold-light"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </header>

      <main className="relative z-10">
        <Outlet />
      </main>
    </div>
  );
}
