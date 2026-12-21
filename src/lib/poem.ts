/**
 * Personalized poem generator.
 *
 * Five hand-written templates, each woven around the recipient's name.
 * The admin can cycle variants, then edit the result freely before saving —
 * whatever is saved is exactly what she reads.
 */

export function tidyName(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!cleaned) return cleaned;
  return cleaned
    .split(' ')
    .map((word) => {
      if (!word) return word;
      const isAllCaps = word.length > 1 && word === word.toUpperCase();
      const rest = isAllCaps ? word.slice(1).toLowerCase() : word.slice(1);
      return word.charAt(0).toUpperCase() + rest;
    })
    .join(' ');
}

const TEMPLATES: ((name: string) => string)[] = [
  (n) => `Dear ${n},

I've been meaning to find the right words for a while now,
because some feelings are easier to show than to say.
You have a way of making ordinary days feel warmer,
and quiet moments somehow matter more.
I admire your kindness, your laugh, and the calm strength in you.
Whatever comes next, I'd like to face it with you beside me —
honestly, gently, and with my whole heart.
So here is my hope, simply and sincerely:
stay close, and let us see where this leads.`,

  (n) => `${n},

Some people walk into your life quietly,
and then, somehow, everything feels brighter.
That is what you have done — gently, without even trying.
I find myself smiling at the smallest reminders of you,
and hoping our conversations never quite have to end.
You deserve honesty, patience, and someone who truly sees you.
I would like to be that person, if you'll let me try.
So I'll say it plainly, from the heart:
you mean a great deal to me, ${n}.`,

  (n) => `For ${n},

Not grand gestures, just a quiet truth I've carried a while:
you make the world feel softer and kinder.
There is grace in the way you listen,
and warmth in even your shortest messages.
I don't make promises I can't keep —
only this one: my feelings are real, and they are growing.
I'd love the chance to know you more deeply,
to share ordinary days and see where they take us.
${n}, you are worth every honest word of this.`,

  (n) => `My dear ${n},

If I could describe what changed when you arrived,
I'd say the days grew a little more golden.
Your presence brings calm where there was noise,
and meaning where there was routine.
I cherish who you are — your thoughtfulness, your humor, your heart.
That's why I'm not writing this as a perfect poem,
but as a sincere one, from someone who hopes.
May I walk a little closer beside you?
May I call you mine, and mean it with respect and care?`,

  (n) => `${n},

This letter had one job: to tell you the truth.
The truth is that meeting you has been one of life's quiet gifts.
I admire your mind, your kindness, and that smile of yours.
Even distance feels smaller when I hear from you.
I promise only honesty: I feel something real here,
and I'd like to give it the chance it deserves.
No pressure, no rush — just an open heart,
asking if you'll be mine, ${n}.`,
];

export const POEM_VARIANT_COUNT = TEMPLATES.length;

export function generatePoem(rawName: string, variant = 0): string {
  const name = tidyName(rawName);
  if (!name) return '';
  const index = ((variant % POEM_VARIANT_COUNT) + POEM_VARIANT_COUNT) % POEM_VARIANT_COUNT;
  return TEMPLATES[index](name);
}

/* ------------------------------------------------------------------ slugs */

export function slugifyName(rawName: string): string {
  const slug = tidyName(rawName)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
    .replace(/-+$/g, '');
  return slug || 'my-love';
}

export function randomToken(length = 8): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

/** e.g. "amara-x7k2p9q4" — pretty, personal, and practically unguessable enough to share privately. */
export function generateSlug(rawName: string, isTaken: (slug: string) => boolean): string {
  const base = slugifyName(rawName);
  for (let attempt = 0; attempt < 12; attempt++) {
    const slug = `${base}-${randomToken(8)}`;
    if (!isTaken(slug)) return slug;
  }
  // Extremely unlikely fallback with a longer token.
  return `${base}-${randomToken(14)}`;
}

export function proposalPath(slug: string): string {
  return `/proposal/${slug}`;
}

export function absoluteProposalUrl(slug: string): string {
  return `${window.location.origin}${proposalPath(slug)}`;
}
