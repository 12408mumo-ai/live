# Golden Proposal — a personalized romantic proposal app

A black-and-gold, mobile-first web app for asking someone to be your girlfriend — beautifully.

You enter her name in a private dashboard, shape a personalized poem around it, and receive a **unique golden link** (`/proposal/amara-x7k2p9q4`). When she opens it, she travels through five animated scenes:

1. **The introduction** — golden particles, a glowing “Hello, *Amara*…”, and an *Open My Letter* button.
2. **The love letter** — your poem revealed line by line, with your own P.S. line if you add one.
3. **The butterflies** — two golden butterflies fly in from opposite sides and settle above *“AMARA, WILL YOU BE MY GIRLFRIEND?”*
4. **The famous buttons** — every playful **NO** makes **YES** grow (eventually filling her screen), with teasing pleas along the way. She can always decline honestly via a gentle opt-out — never trapped.
5. **The celebration** — “YAAAAAY!”, falling petals, blooming golden flowers, rising hearts, and dancing butterflies when she says YES.

Soft romantic music starts after her first tap (browser autoplay rules), with a mute toggle she controls. Reduced-motion preferences are respected throughout.

## Tech stack

- **React + Vite + TypeScript**
- **Tailwind CSS** (custom black-and-gold palette: `#080808`, `#121212`, `#D4AF37`, `#F5DE9A`, `#F5F0E6`, `#B8B0A0`)
- **Framer Motion** · **Lucide icons** · **React Router**
- **Supabase** (Postgres + Auth + Row Level Security) for production persistence
- **Vercel** deployment config included (`vercel.json` with SPA rewrites)

## Routes

| Route | What it is |
| --- | --- |
| `/` | Landing page with a live sample proposal |
| `/admin` | Admin sign-in (protected entry point) |
| `/admin/proposals` | Dashboard: stats, search, copy/preview/edit/delete |
| `/admin/proposals/create` | Create a proposal (name, poem generator + editor, custom line) |
| `/admin/proposals/edit/:id` | Edit a proposal (its link never changes) |
| `/proposal/:uniqueSlug` | Her private experience — no login needed |
| `/proposal/:uniqueSlug?preview=1` | Preview from the dashboard (visits don’t count as opens) |

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # poem / slug / data-layer unit tests
npm run build      # production build (type-checks first)
```

### Demo mode (works instantly, no credentials)

Without Supabase env vars the app runs in **demo mode**: sign in to `/admin` with any email and a
4+ character password, and proposals are stored in your browser’s `localStorage`. Two sample
proposals are seeded, and `/proposal/demo-amara?preview=1` always shows a sample experience.
The dashboard is clearly badged “Demo mode”.

## Go live with Supabase (≈5 minutes)

The app switches to Supabase automatically when the two env vars below are present.

1. **Create a project** at [supabase.com](https://supabase.com) (free tier is plenty).
2. **Create the database schema:** open **SQL Editor → New query**, paste the contents of
   [`supabase/migrations/20261221000000_create_proposals.sql`](supabase/migrations/20261221000000_create_proposals.sql), and run it.
   This creates the `proposals` table, Row Level Security owner policies, and the three narrow
   public RPCs recipients use (`get_public_proposal`, `mark_proposal_opened`, `record_proposal_response`).
3. **Create your admin account:** **Authentication → Users → Add user** (your email + password).
   Then, under **Authentication → Providers / Sign-in settings**, **disable public sign-ups** so
   only you can ever sign in. The app deliberately has no sign-up UI.
4. **Set redirect URLs:** **Authentication → URL Configuration** — add your Vercel domain
   (e.g. `https://your-app.vercel.app`) as Site URL, and `http://localhost:5173` for local dev.
5. **Copy your keys:** **Settings → API** → Project URL and the **anon / publishable** key.
   ⚠️ Never use the `service_role` key in this frontend — RLS is what protects your data.

## Deploy on Vercel

1. Push this repo to GitHub, then **Vercel → Add New Project → Import** it. `vercel.json` already
   sets the Vite build command, output directory, and SPA rewrites (`/proposal/...` deep links work).
2. Add environment variables (Production + Preview):
   - `VITE_SUPABASE_URL` — your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` — your anon/publishable key
3. Deploy. Then add your Vercel domain to Supabase Auth redirect URLs (step 4 above) so login works from the live site.

Local development with Supabase: copy [.env.example](.env.example) to `.env.local` and fill in the same two values.

## Background music

By default the app plays a **built-in, royalty-free generative score** (soft piano-like tones over warm pads, synthesized with the Web Audio API) — no audio file to license or host.

Prefer your own track? Host an `.mp3` you have the rights to (for example `public/music.mp3`) and set:

```
VITE_MUSIC_URL=/music.mp3
```

Music only starts after she taps *Open My Letter* (autoplay policy), the toggle remembers her mute choice for the session, and any audio failure is swallowed gracefully — the experience never depends on it.

## Security model

- **Admin:** Supabase email/password auth + RLS. Owners can only read/write their own rows; the dashboard login is the only door in, and public sign-ups are disabled by you in Supabase Auth settings.
- **Recipients:** the `proposals` table grants **nothing** to the `anon` role. A recipient’s link calls three `SECURITY DEFINER` RPCs that expose only `recipient_name`, `custom_message`, `personalized_poem`, and `unique_slug` — never owner ids, other proposals, or admin data. Opening stamps `opened_at` once; answering records the **first** yes/no only (it can’t be flipped or forged into other edits).
- **Frontend keys:** only the anon/publishable key is ever shipped to the browser.

## Project structure

```
src/
  lib/        supabase client · proposalService (Supabase ⇄ demo storage) · poem generator · auth · music engine
  scenes/     Intro · Letter · Question (butterflies + YES/NO) · Celebration · gentle decline
  components/ Particles · Butterfly · CelebrationDecor (petals/flowers/hearts) · MusicToggle · UI primitives
  pages/      Home · ProposalPage (recipient) · admin/ (login, dashboard, create/edit)
supabase/migrations/   20261221000000_create_proposals.sql
```

## Testing checklist (manual, ~2 minutes)

1. `npm test` — 14 unit tests cover poem personalization, slug uniqueness/format, and the full create → open → answer → edit → delete lifecycle.
2. Open `/proposal/demo-amara?preview=1` on your phone: scenes advance, butterflies fly in, NO grows YES, honest decline works, YES celebrates; music toggle works after *Open My Letter*.
3. Sign in at `/admin`, create proposals for two different names, copy both links, and confirm each opens the correct name/poem. Dashboard shows *Opened* / *Said yes* after a real (non-preview) visit.
4. `npm run build` must pass cleanly (TypeScript strict) before deploying.
