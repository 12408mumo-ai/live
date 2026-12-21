import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { AuthProvider } from './lib/auth';
import { FullPageSpinner, GoldButton } from './components/ui';

const Home = lazy(() => import('./pages/Home'));
const ProposalPage = lazy(() => import('./pages/ProposalPage'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const ProtectedRoute = lazy(() => import('./pages/admin/ProtectedRoute'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ProposalForm = lazy(() => import('./pages/admin/ProposalForm'));

function NotFound() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-ink px-6 py-20 text-center">
      <Heart className="mb-6 h-11 w-11 text-gold/70" aria-hidden="true" />
      <h1 className="font-display text-4xl italic text-ivory">This page drifted away…</h1>
      <p className="mt-4 max-w-md text-muted">
        The address you followed doesn’t lead anywhere we know. Let’s take you somewhere warmer.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="gold-ring-focus rounded-full">
          <GoldButton variant="outline">Back home</GoldButton>
        </Link>
        <Link to="/admin" className="gold-ring-focus rounded-full">
          <GoldButton>Open the letter desk</GoldButton>
        </Link>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<FullPageSpinner />}>
        <Routes>
          <Route path="/" element={<Home />} />

          {/* admin */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/proposals" element={<Dashboard />} />
              <Route path="/admin/proposals/create" element={<ProposalForm />} />
              <Route path="/admin/proposals/edit/:id" element={<ProposalForm />} />
            </Route>
          </Route>

          {/* recipient experience */}
          <Route path="/proposal/:slug" element={<ProposalPage />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
