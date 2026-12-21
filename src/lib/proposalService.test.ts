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
let poem: typeof import('./poem');

beforeAll(async () => {
  vi.stubGlobal('window', {
    localStorage: new MemoryStorage(),
    location: { origin: 'http://localhost:5173' },
  });
  service = await import('./proposalService');
  poem = await import('./poem');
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
    null,
  );

describe('demo-mode proposal lifecycle (multiple proposals)', () => {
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
      ['custom_message', 'personalized_poem', 'recipient_name', 'unique_slug'].sort(),
    );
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
    const list = await service.listProposals(null);
    expect(list[0]?.unique_slug).toBe(amara.unique_slug);
    expect(list.some((p) => p.unique_slug === 'amara-golden1')).toBe(true);
  });
});
