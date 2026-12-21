# Golden Proposal — personalized experiences for every occasion

A black-and-gold, mobile-first web app for asking someone to be your girlfriend — beautifully.

You enter her name in a private dashboard, shape a personalized poem around it, and receive a **unique golden link** (`/proposal/amara-x7k2p9q4`). When she opens it, she travels through five animated scenes:

1. **The introduction** — golden particles, a glowing “Hello, *Amara*…”, and an *Open My Letter* button.
2. **The love letter** — your poem revealed line by line, with your own P.S. line if you add one.
3. **The butterflies** — two golden butterflies fly in from opposite sides and settle above *“AMARA, WILL YOU BE MY GIRLFRIEND?”*
4. **The famous buttons** — every playful **NO** makes **YES** grow (eventually filling her screen), with teasing pleas along the way. She can always decline honestly via a gentle opt-out — never trapped.
5. **The celebration** — “YAAAAAY!”, falling petals, blooming flowers, rising hearts, and dancing butterflies when she says YES. The letter then closes itself after 30 seconds, settling on a graceful closing screen (with a *Relive the celebration* button).

Soft romantic music starts after her first tap (browser autoplay rules), with a mute toggle she controls. Reduced-motion preferences are respected throughout.

## Occasions — one generator, 38 experiences

The creator form opens with **Choose Your Occasion**: visual category cards (Romantic, Birthday, Holidays, Date Invitations, Congratulations, Events & Invitations, Appreciation, Apology, Just Because, Custom) and subtype chips. Only the fields that occasion needs appear — birthday date for birthdays; date/time/location/activity for a dinner invitation; event name/date/time/venue/description for a wedding or party; achievement for congratulations.

The occasion shapes the **whole recipient experience**, not just a heading:

| Variant | Experiences | Recipient flow |
| --- | --- | --- |
| `question` | Romantic proposals & confessions | Letter → two butterflies reveal the question → playful YES-grows interaction → celebration |
| `cake` | Birthday wishes & surprises | Letter → layered cake with flickering candles → tap to blow them out → balloons & confetti |
| `invitation` | Date invitations, events, RSVPs | Letter with an occasion-details card (date, time, venue) → Accept / Decline → celebration |
| `celebrate` | Congratulations, anniversaries, holidays | Letter → a “Celebrate!” moment → confetti/balloons celebration |
| `gift` | Romantic surprises, Just Because | Letter → an animated gift box that bursts open → hearts celebration |
| `response` | Apology & appreciation | Sincere letter → gentle, non-pressuring reply → warm closing |

Decorations follow the occasion (balloons, snow, confetti, stars, hearts, petals, flowers) and adapt to the chosen theme; background music follows the occasion mood (romantic, joyful, festive, calm, elegant) and still starts only after a tap. Every generated text — intro, letter title, poem, question, button labels, ending — is editable before the link is created, and untouched texts stay in sync when you change the name or details. Any occasion works with any theme preset or custom colors. Existing proposals and links without occasion data still render as the classic romantic proposal.

## Web storage only — no database, no server storage

This app deliberately uses **no external storage and no backend**. Everything lives in browser
web storage (`localStorage`):

- **On your device:** proposals are saved in this browser’s web storage so your dashboard can list, edit, copy and delete them. Your local sign-in session lives here too.
- **Simple links by default:** generated links are short and clean — `https://your-domain/proposal/amara-x7k2p9q4` — with no payload in the URL. They resolve the proposal from your browser’s web storage, so they open in the same browser/device where you created them.
- **Any-phone links (optional):** when you create a proposal, the success panel also offers a long-form link (`…/proposal/amara-x7k2p9q4#d=…`) that carries the letter and theme inside the URL fragment. Use that version when sending to her own phone/browser — it opens anywhere with no account and nothing stored server-side (fragments never leave the browser). Long links shared previously keep working.
- **Opened / YES stamps** are recorded in the web storage of the device that opens the link. Open her link in the same browser as your dashboard and you’ll see the status update there immediately.

Good to know:

- Clearing your browser’s site data removes proposals from *your dashboard on that device*. Long any-phone links already sent keep working (they carry their own letter); short links need the proposal still stored in this browser.
- For long any-phone links, send the **full** link exactly as copied (including the `#d=…` part) — if a messaging app trims it, the letter can’t reassemble. The recipient page explains this kindly if it ever happens.
- No environment variables or credentials are required to run or deploy.

## Themes — every proposal wears its own colors

In the dashboard’s **Choose Your Theme** section you can dress each proposal individually:

- **6 presets** — Black & Gold, Blush Pink, Purple Fantasy, Red Romance, Pearl White, Emerald Green — each with a visual swatch card.
- **Customize Colors** — native pickers (with HEX values shown) for background, primary/secondary accents, main text, button background/text, butterfly, celebration flowers and particles. **Reset colors** returns to the preset; **Save custom theme** keeps your creations in a reusable library on this device.
- **Live preview** — intro, letter, butterfly question, and celebration re-skin instantly as you pick, switchable between mobile and desktop widths.

Themes adapt the artwork too: pink butterflies and rose petals, purple magical particles, red roses/hearts, pearl-white flowers with silver dust, emerald butterflies with gold petals and flowers.

Each proposal stores its own theme in web storage, and the theme also **travels inside the long any-phone link**, so her phone shows the exact same design. Links created before themes existed simply render in Black & Gold.

## Tech stack

- **React + Vite + TypeScript**
- **Tailwind CSS** (custom black-and-gold palette: `#080808`, `#121212`, `#D4AF37`, `#F5DE9A`, `#F5F0E6`, `#B8B0A0`)
- **Framer Motion** · **Lucide icons** · **React Router**
- **Browser web storage** (`localStorage`) for all persistence — zero backend
- **CSS-variable theming** — each proposal’s theme sets custom properties that re-skin every scene

## Routes

| Route | What it is |
| --- | --- |
| `/` | Landing page with a live sample proposal |
| `/admin` | Admin sign-in (local, device-only) |
| `/admin/proposals` | Dashboard: stats, search, copy/preview/edit/delete |
| `/admin/proposals/create` | Create a proposal (name, poem generator + editor, custom line) |
| `/admin/proposals/edit/:id` | Edit a proposal (its link never changes) |
| `/proposal/:uniqueSlug` | Her private experience — no login needed |
| `/proposal/:uniqueSlug?preview=1` | Preview from the dashboard (visits don’t count as opens) |

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # occasions / poem / slug / link-payload / data-layer unit tests
npm run build      # production build (type-checks first)
```

Sign in at `/admin` with any email and a 4+ character password — that opens your letter desk on
this device. Two sample proposals are seeded on first run.

## Deploy (optional static hosting)

The app is a purely static site — host it anywhere static files are served. A `vercel.json` is
included for Vercel (Vite build + SPA rewrites so `/proposal/…` deep links work); no environment
variables are needed. Just import the repo and deploy.

## Background music

By default the app plays a **built-in, royalty-free generative score** (soft piano-like tones over warm pads, synthesized with the Web Audio API) — no audio file to license or host.

Prefer your own track? Host an `.mp3` you have the rights to (for example `public/music.mp3`) and set:

```
VITE_MUSIC_URL=/music.mp3
```

Music only starts after she taps *Open My Letter* (autoplay policy), the toggle remembers her mute choice for the session, and any audio failure is swallowed gracefully — the experience never depends on it.

## Project structure

```
src/
  lib/        proposalService (web storage) · linkPayload (self-contained links incl. theme) · theme engine (presets/custom) · poem generator · local auth · music engine
  scenes/     Intro · Letter · Question (butterflies + YES/NO) · Celebration · gentle decline
  components/ Particles · Butterfly · CelebrationDecor (petals/flowers/hearts) · MusicToggle · UI primitives
  pages/      Home · ProposalPage (recipient) · admin/ (login, dashboard, create/edit)
```

## Testing checklist (manual, ~2 minutes)

1. `npm test` — 49 unit tests cover all 38 occasion templates (placeholder-free, name-woven content; correct scene variant, decor and fields per occasion), dashboard filter grouping, poem personalization, slug uniqueness/format, simple generated links, long-link payload encoding including occasion data (and resolving on a device with empty storage), legacy payloads/records defaulting to the romantic proposal, every preset theme, custom-color retention, per-proposal theme isolation, legacy links defaulting to Black & Gold, and the full create → open → answer → edit → delete lifecycle.
2. Open `/proposal/demo-amara?preview=1` on your phone: scenes advance, butterflies fly in, NO grows YES, honest decline works, YES celebrates; music toggle works after *Open My Letter*.
3. Sign in at `/admin`, create proposals for two different names, copy both short links and confirm each opens the correct name/poem in this browser. Then copy an **any-phone link** and open it in a private/incognito window — the correct name, poem and theme must appear even though your browser storage doesn’t exist there.
4. In the dashboard, pick a preset and a custom color, save, then open the copied link in an incognito window — the theme must match exactly. Tap YES and watch the 30-second closing countdown.
5. `npm run build` must pass cleanly (TypeScript strict) before deploying.
