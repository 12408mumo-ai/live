import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

/** In-memory localStorage so the demo-mode data layer can be unit tested. */
class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, String(value));
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  clear() {
    this.map.clear();
  }
}

let service: typeof import('./proposalService');
let themeLib: typeof import('./theme');
let occasionsLib: typeof import('./occasions');
let poem: typeof import('./poem');

beforeAll(async () => {
  vi.stubGlobal('window', {
    localStorage: new MemoryStorage(),
    location: { origin: 'http://localhost:5173' },
  });
  service = await import('./proposalService');
  poem = await import('./poem');
  themeLib = await import('./theme');
  occasionsLib = await import('./occasions');
});

beforeEach(() => {
  (window.localStorage as unknown as MemoryStorage).clear();
});

const make = (name: string) =>
  service.createProposal(
    {
      recipient_name: name,
      custom_message: 'A line only for you.',
      personalized_poem: poem.generatePoem(name, 0),
    },
  );

describe('web-storage proposal lifecycle (multiple proposals)', () => {
  it('creates several proposals, each with its own unique link', async () => {
    const amara = await make('Amara');
    const zuri = await make('Zuri');
    const wanjiru = await make('Wanjiru');

    const slugs = [amara, zuri, wanjiru].map((p) => p.unique_slug);
    expect(new Set(slugs).size).toBe(3);
    expect(amara.unique_slug).toMatch(/^amara-/);
    expect(zuri.unique_slug).toMatch(/^zuri-/);
    expect(wanjiru.unique_slug).toMatch(/^wanjiru-/);
  });

  it('opens the correct recipient’s proposal from each link', async () => {
    const amara = await make('Amara');
    const zuri = await make('Zuri');

    const forAmara = await service.fetchPublicProposal(amara.unique_slug);
    const forZuri = await service.fetchPublicProposal(zuri.unique_slug);

    expect(forAmara?.recipient_name).toBe('Amara');
    expect(forAmara?.personalized_poem).toContain('Amara');
    expect(forAmara?.custom_message).toBe('A line only for you.');
    expect(forZuri?.recipient_name).toBe('Zuri');
    expect(forZuri?.personalized_poem).toContain('Zuri');
  });

  it('exposes ONLY public fields to recipients (no owner id / response)', async () => {
    const amara = await make('Amara');
    const pub = await service.fetchPublicProposal(amara.unique_slug);
    expect(Object.keys(pub!).sort()).toEqual(
      ['animation', 'content', 'custom_message', 'occasion', 'occasionDetails', 'personalized_poem', 'recipient_name', 'theme', 'unique_slug'].sort(),
    );
    expect(pub?.theme?.id).toBe('black-gold');
  });

  it('returns null for unknown or deleted links', async () => {
    expect(await service.fetchPublicProposal('nobody-heretoday')).toBeNull();
    const amara = await make('Amara');
    await service.deleteProposal(amara.id);
    expect(await service.fetchPublicProposal(amara.unique_slug)).toBeNull();
  });

  it('records opened_at once and the first response only', async () => {
    const amara = await make('Amara');
    await service.markProposalOpened(amara.unique_slug);
    const afterOpen = await service.getProposalById(amara.id);
    expect(afterOpen?.opened_at).not.toBeNull();

    await service.recordProposalResponse(amara.unique_slug, 'yes');
    await service.recordProposalResponse(amara.unique_slug, 'no'); // must not flip
    const afterYes = await service.getProposalById(amara.id);
    expect(afterYes?.response).toBe('yes');
    expect(afterYes?.response_at).not.toBeNull();
  });

  it('edits name/poem/message while keeping the same slug', async () => {
    const amara = await make('Amara');
    const updated = await service.updateProposal(amara.id, {
      recipient_name: 'Amara Njeri',
      custom_message: null,
      personalized_poem: poem.generatePoem('Amara Njeri', 2),
    });
    expect(updated.unique_slug).toBe(amara.unique_slug);
    const pub = await service.fetchPublicProposal(amara.unique_slug);
    expect(pub?.recipient_name).toBe('Amara Njeri');
    expect(pub?.personalized_poem).toContain('Amara Njeri');
  });

  it('lists proposals newest-first, including the seeded samples', async () => {
    const amara = await make('Amara');
    const list = await service.listProposals();
    expect(list[0]?.unique_slug).toBe(amara.unique_slug);
    expect(list.some((p) => p.unique_slug === 'amara-golden1')).toBe(true);
  });

describe('per-proposal themes (web storage)', () => {
  it('retains a preset theme on create and on fetch', async () => {
    const created = await service.createProposal({
      recipient_name: 'Amara',
      personalized_poem: poem.generatePoem('Amara', 0),
      theme: themeLib.normalizeTheme('purple-fantasy'),
    });
    expect(created.theme.id).toBe('purple-fantasy');
    expect(created.theme.accent).toBe('#a78bfa');
    const pub = await service.fetchPublicProposal(created.unique_slug);
    expect(pub?.theme?.id).toBe('purple-fantasy');
    expect(pub?.theme?.butterfly).toBe('#a78bfa');
  });

  it('retains custom colors exactly', async () => {
    const custom = themeLib.normalizeTheme({
      id: 'custom',
      background: '#101820',
      accent: '#ff7a59',
      accentSecondary: '#ffd9cf',
      text: '#f5efe6',
      buttonBg: '#ff7a59',
      buttonText: '#1c0f0a',
      butterfly: '#ffb347',
      flower: '#ff8fa3',
      particle: '#ffe29a',
    });
    const created = await service.createProposal({
      recipient_name: 'Zuri',
      personalized_poem: poem.generatePoem('Zuri', 1),
      theme: custom,
    });
    const pub = await service.fetchPublicProposal(created.unique_slug);
    expect(pub?.theme?.id).toBe('custom');
    expect(pub?.theme?.accent).toBe('#ff7a59');
    expect(pub?.theme?.flower).toBe('#ff8fa3');
    expect(pub?.theme?.buttonText).toBe('#1c0f0a');
  });

  it('changing one proposal theme does not affect another', async () => {
    const amara = await make('Amara');
    const zuri = await service.createProposal({
      recipient_name: 'Zuri',
      personalized_poem: poem.generatePoem('Zuri', 2),
      theme: themeLib.normalizeTheme('emerald-green'),
    });
    await service.updateProposal(amara.id, {
      recipient_name: 'Amara',
      custom_message: null,
      personalized_poem: poem.generatePoem('Amara', 3),
      theme: themeLib.normalizeTheme('red-romance'),
    });
    const amaraPub = await service.fetchPublicProposal(amara.unique_slug);
    const zuriPub = await service.fetchPublicProposal(zuri.unique_slug);
    expect(amaraPub?.theme?.id).toBe('red-romance');
    expect(zuriPub?.theme?.id).toBe('emerald-green');
  });

  it('legacy stored proposals without a theme default to Black & Gold', async () => {
    const legacy = {
      id: 'legacy-1',
      recipient_name: 'Nia',
      custom_message: null,
      personalized_poem: 'A poem from before themes existed.',
      unique_slug: 'nia-legacy1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      opened_at: null,
      response: null,
      response_at: null,
    };
    window.localStorage.setItem('golden-proposal:proposals:v1', JSON.stringify([legacy]));
    const pub = await service.fetchPublicProposal('nia-legacy1');
    expect(pub?.theme?.id).toBe('black-gold');
    const listed = await service.listProposals();
    expect(listed[0]?.theme.id).toBe('black-gold');
  });
});

describe('multi-occasion storage', () => {
  it('retains occasion, details, content and animation per proposal', async () => {
    const created = await service.createProposal({
      recipient_name: 'Vivian',
      personalized_poem: occasionsLib.generateOccasionContent('birthday-wishes', 'Vivian', { date: 'March 21' }).poem,
      occasion: 'birthday-wishes',
      occasionDetails: { date: 'March 21' },
      content: { closingTitle: 'Happy Birthday, Vivian!' },
      animation: 'balloons',
    });
    const pub = await service.fetchPublicProposal(created.unique_slug);
    expect(pub?.occasion).toBe('birthday-wishes');
    expect(pub?.occasionDetails).toEqual({ date: 'March 21' });
    expect(pub?.content?.closingTitle).toBe('Happy Birthday, Vivian!');
    expect(pub?.animation).toBe('balloons');
  });

  it('legacy records without occasion fields default to the romantic proposal', async () => {
    const legacy = {
      id: 'legacy-occ-1',
      recipient_name: 'Nia',
      custom_message: null,
      personalized_poem: 'An old-style poem.',
      unique_slug: 'nia-legacy2',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      opened_at: null,
      response: null,
      response_at: null,
    };
    window.localStorage.setItem('golden-proposal:proposals:v1', JSON.stringify([legacy]));
    const pub = await service.fetchPublicProposal('nia-legacy2');
    expect(pub?.occasion).toBe('romantic-girlfriend');
    expect(pub?.animation).toBe('petals');
    expect(pub?.occasionDetails).toEqual({});
  });
});
});
