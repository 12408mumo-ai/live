import { describe, expect, it } from 'vitest';
import {
  OCCASION_CATEGORIES,
  OCCASION_TEMPLATES,
  generateOccasionContent,
  getOccasionTemplate,
  normalizeOccasionId,
  resolveExperienceContent,
  templateMatchesFilter,
  type OccasionDetails,
} from './occasions';

const FULL_DETAILS: OccasionDetails = {
  date: 'Saturday, June 14',
  time: '7:00 PM',
  location: 'The Rose Café',
  activity: 'Dinner and a walk',
  achievement: 'graduating with honors',
  eventName: 'Amara’s Gala Evening',
  description: 'An evening to remember.',
  customTitle: 'Happy Diwali',
  customDescription: 'A festival of lights, celebrated with you.',
};

describe('occasion catalog', () => {
  it('covers all ten categories with unique template ids', () => {
    expect(OCCASION_CATEGORIES.map((c) => c.id)).toEqual([
      'romantic', 'birthday', 'holidays', 'date', 'congratulations',
      'events', 'appreciation', 'apology', 'just-because', 'custom',
    ]);
    const ids = OCCASION_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(30);
    for (const category of OCCASION_CATEGORIES) {
      expect(OCCASION_TEMPLATES.some((t) => t.category === category.id), category.id).toBe(true);
    }
  });

  it('every template generates complete, placeholder-free content', () => {
    for (const template of OCCASION_TEMPLATES) {
      const generated = generateOccasionContent(template, 'Amara', FULL_DETAILS);
      expect(generated.poem, template.id).toContain('Amara');
      expect(generated.poem.split('\n').filter(Boolean).length, template.id).toBeGreaterThanOrEqual(3);
      for (const text of [generated.introMessage, generated.poem, generated.closingTitle, generated.closingMessage]) {
        expect(text, `${template.id}: ${text}`).not.toMatch(/\{[a-zA-Z]+\}/);
      }
      const interactive = ['question', 'invitation', 'response'].includes(template.variant);
      if (interactive) {
        expect(generated.question, template.id).toBeTruthy();
        expect(generated.yesLabel, template.id).toBeTruthy();
        expect(generated.noLabel, template.id).toBeTruthy();
      }
    }
  });

  it('occasion-specific fields are declared per template', () => {
    const keys = (id: string) => getOccasionTemplate(id).fields.map((f) => f.key);
    expect(keys('date-dinner')).toEqual(expect.arrayContaining(['date', 'time', 'location', 'activity']));
    expect(keys('event-wedding')).toEqual(expect.arrayContaining(['eventName', 'date', 'time', 'location', 'description']));
    expect(keys('congrats-graduation')).toEqual(['achievement']);
    expect(keys('custom')).toEqual(expect.arrayContaining(['customTitle', 'customDescription']));
    expect(keys('romantic-girlfriend')).toEqual([]);
  });

  it('distinct occasions map to distinct scene variants and decor', () => {
    expect(getOccasionTemplate('romantic-girlfriend').variant).toBe('question');
    expect(getOccasionTemplate('birthday-wishes').variant).toBe('cake');
    expect(getOccasionTemplate('birthday-wishes').celebrationDecor).toBe('balloons');
    expect(getOccasionTemplate('date-dinner').variant).toBe('invitation');
    expect(getOccasionTemplate('event-wedding').variant).toBe('invitation');
    expect(getOccasionTemplate('congrats-graduation').variant).toBe('celebrate');
    expect(getOccasionTemplate('justbecause-surprise').variant).toBe('gift');
    expect(getOccasionTemplate('apology-sorry').variant).toBe('response');
    expect(getOccasionTemplate('holiday-christmas').decor).toBe('snow');
  });
});

describe('legacy compatibility', () => {
  it('unknown or missing ids resolve to the classic romantic proposal', () => {
    expect(normalizeOccasionId(undefined)).toBe('romantic-girlfriend');
    expect(normalizeOccasionId('nope')).toBe('romantic-girlfriend');
    expect(getOccasionTemplate(undefined).id).toBe('romantic-girlfriend');
  });

  it('romantic-girlfriend defaults match the original proposal experience', () => {
    const generated = generateOccasionContent('romantic-girlfriend', 'Amara', {});
    expect(generated.question).toBe('Amara, will you be my girlfriend?');
    expect(generated.closingTitle).toBe('YAAAAAY!');
    expect(generated.openLabel).toBe('Open My Letter');
    expect(generated.continueLabel).toContain('Something I Want To Ask You');
    expect(generated.yesLabel).toBe('YES');
  });

  it('stored editable content overrides generated defaults', () => {
    const template = getOccasionTemplate('birthday-wishes');
    const resolved = resolveExperienceContent(
      template,
      'Amara',
      {},
      { closingTitle: 'Custom Ending!', introMessage: 'My own words.' },
      'My stored poem.',
    );
    expect(resolved.poem).toBe('My stored poem.');
    expect(resolved.closingTitle).toBe('Custom Ending!');
    expect(resolved.introMessage).toBe('My own words.');
    // untouched fields still come from the template
    expect(resolved.openLabel).toBe(template.openLabel);
  });
});

describe('dashboard filters', () => {
  it('groups invitations as date + events, and all matches everything', () => {
    expect(templateMatchesFilter(getOccasionTemplate('date-dinner'), 'invitations')).toBe(true);
    expect(templateMatchesFilter(getOccasionTemplate('event-party'), 'invitations')).toBe(true);
    expect(templateMatchesFilter(getOccasionTemplate('birthday-wishes'), 'invitations')).toBe(false);
    expect(templateMatchesFilter(getOccasionTemplate('birthday-wishes'), 'birthday')).toBe(true);
    expect(templateMatchesFilter(getOccasionTemplate('custom'), 'all')).toBe(true);
    expect(templateMatchesFilter(getOccasionTemplate('custom'), 'custom')).toBe(true);
  });
});
