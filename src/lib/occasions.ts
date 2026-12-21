import type { ThemeId } from './theme';

/**
 * Occasion templates for the multi-occasion experience generator.
 *
 * One reusable engine drives every experience: a template supplies the
 * intro, letter/poem lines, the middle interaction (question / cake /
 * invitation / gift / celebration / gentle response), decorations, music
 * mood, and the ending. The recipient page renders scenes from the
 * template + the proposal's own editable content and details, so adding a
 * new occasion is adding one template entry — no new scene code.
 *
 * Backward compatibility: proposals created before occasions existed have
 * no occasion id and resolve to `romantic-girlfriend`, whose texts match
 * the original five-scene proposal experience exactly.
 */

export type OccasionCategoryId =
  | 'romantic'
  | 'birthday'
  | 'holidays'
  | 'date'
  | 'congratulations'
  | 'events'
  | 'appreciation'
  | 'apology'
  | 'just-because'
  | 'custom';

export type SceneVariant = 'question' | 'cake' | 'invitation' | 'celebrate' | 'gift' | 'response';
export type DecorVariant = 'butterflies' | 'balloons' | 'confetti' | 'snow' | 'stars' | 'hearts' | 'petals' | 'flowers';
export type MusicMood = 'romantic' | 'joyful' | 'festive' | 'calm' | 'elegant';

export interface OccasionDetails {
  date?: string;
  time?: string;
  location?: string;
  activity?: string;
  achievement?: string;
  eventName?: string;
  description?: string;
  customTitle?: string;
  customDescription?: string;
}

/** Editable experience texts stored with the proposal (generated from the template). */
export interface ExperienceContent {
  introMessage?: string;
  letterTitle?: string;
  question?: string;
  yesLabel?: string;
  noLabel?: string;
  declineLabel?: string;
  openLabel?: string;
  continueLabel?: string;
  closingTitle?: string;
  closingMessage?: string;
}

export interface OccasionFieldDef {
  key: keyof OccasionDetails;
  label: string;
  placeholder: string;
  inputType?: 'text' | 'date' | 'time' | 'textarea';
}

export interface OccasionTemplate {
  id: string;
  category: OccasionCategoryId;
  label: string;
  description: string;
  variant: SceneVariant;
  /** Decor behind the intro/letter scenes. */
  decor: DecorVariant;
  /** Decor for the celebration scene. */
  celebrationDecor: DecorVariant;
  musicMood: MusicMood;
  /** A theme that suits the occasion (a suggestion only — fully independent). */
  suggestedTheme?: Exclude<ThemeId, 'custom'>;
  fields: OccasionFieldDef[];
  introTitle: string;
  introMessage: string;
  openLabel: string;
  letterTitle: string;
  continueLabel: string;
  poemLines: string[];
  question?: string;
  yesLabel?: string;
  noLabel?: string;
  declineLabel?: string;
  closingTitle: string;
  closingMessage: string;
}

export interface OccasionCategory {
  id: OccasionCategoryId;
  label: string;
  description: string;
}

export const OCCASION_CATEGORIES: OccasionCategory[] = [
  { id: 'romantic', label: 'Romantic', description: 'Proposals, confessions and love notes' },
  { id: 'birthday', label: 'Birthday', description: 'Wishes, surprises and cake' },
  { id: 'holidays', label: 'Holidays', description: 'Christmas, New Year, Easter & more' },
  { id: 'date', label: 'Date Invitations', description: 'Dinner, movies, coffee and outings' },
  { id: 'congratulations', label: 'Congratulations', description: 'Graduations, promotions & milestones' },
  { id: 'events', label: 'Events & Invitations', description: 'Parties, weddings and concerts' },
  { id: 'appreciation', label: 'Appreciation', description: 'Thank-you letters that warm hearts' },
  { id: 'apology', label: 'Apology', description: 'Sincere sorries and making peace' },
  { id: 'just-because', label: 'Just Because', description: 'Surprises for no reason at all' },
  { id: 'custom', label: 'Custom Occasion', description: 'Your own title and message' },
];

export const DEFAULT_OCCASION_ID = 'romantic-girlfriend';

/* ------------------------------------------------------------ shared fields */

const F_DATE: OccasionFieldDef = { key: 'date', label: 'Date', placeholder: 'e.g. Saturday, June 14', inputType: 'text' };
const F_TIME: OccasionFieldDef = { key: 'time', label: 'Time', placeholder: 'e.g. 7:00 PM', inputType: 'text' };
const F_LOCATION: OccasionFieldDef = { key: 'location', label: 'Location', placeholder: 'e.g. The little café on Rose Street', inputType: 'text' };
const F_ACTIVITY: OccasionFieldDef = { key: 'activity', label: 'Proposed activity', placeholder: 'e.g. Dinner and a walk by the lake', inputType: 'text' };
const F_ACHIEVEMENT: OccasionFieldDef = { key: 'achievement', label: 'Achievement', placeholder: 'e.g. graduating with honors' };
const F_EVENT_NAME: OccasionFieldDef = { key: 'eventName', label: 'Event name', placeholder: 'e.g. Amara’s 25th Birthday Dinner' };
const F_DESCRIPTION: OccasionFieldDef = { key: 'description', label: 'Description', placeholder: 'A few words about the occasion…', inputType: 'textarea' };
const F_CUSTOM_TITLE: OccasionFieldDef = { key: 'customTitle', label: 'Occasion title', placeholder: 'e.g. Happy Diwali, {name}!' };
const F_CUSTOM_DESC: OccasionFieldDef = { key: 'customDescription', label: 'Occasion description', placeholder: 'Describe this occasion in a sentence or two…', inputType: 'textarea' };

/* ------------------------------------------------------------ poem line pools */

const ROMANTIC_POEM = [
  '{name}, I have been meaning to find the right words for a while now,',
  'because some feelings are easier to show than to say.',
  'You have a way of making ordinary days feel warmer,',
  'and quiet moments somehow matter more.',
  'I admire your kindness, your laugh, and the calm strength in you.',
  'Whatever comes next, I would like to face it with you beside me —',
  'honestly, gently, and with my whole heart.',
];

const BIRTHDAY_POEM = [
  '{name}, today the world celebrates one of its brightest lights — you.',
  'Another year of you: your laugh, your kindness, your quiet magic.',
  'May this year bring you soft mornings and brave new adventures,',
  'people who see you clearly, and doors that open just for you.',
  'I hope your cake is sweet, your wishes come true,',
  'and you always know how loved you truly are.',
];

const CONGRATS_POEM = [
  '{name}, some victories are shouted about; yours was earned quietly, day after day.',
  '{achievement} — and nobody who knows you is surprised.',
  'You showed up, you worked, you believed — and here you are.',
  'This moment is yours, completely and deservedly.',
  'May this be only the first of many heights you reach,',
  'and may I always be nearby to cheer the loudest.',
];

const HOLIDAY_POEM = [
  'Some seasons arrive carrying old memories and brand-new hopes.',
  'This one carries a simple wish, made just for you, {name}:',
  'that your days be warm, your heart be light,',
  'and the people you love be gathered close.',
  'Thank you for making every season softer just by being in it.',
  'Here is to a beautiful celebration — and a year that treats you kindly.',
];

const DATE_POEM = [
  '{name}, I have been thinking of a perfect way to spend time with you,',
  'and every idea kept returning to the same simple plan.',
  'Good company, a little laughter, and nowhere else I would rather be.',
  'So here is my invitation, from my heart to yours:',
  '{activity} — with {date} at {time}, at {location}.',
  'No fuss, no pressure — just us, and a moment worth savouring.',
];

const EVENT_POEM = [
  '{name}, some invitations arrive on paper; this one is only a few heartfelt clicks away.',
  'I would love for you to be part of {eventName}.',
  'Join us on {date}, from {time}, at {location}.',
  'Your presence is the gift that makes occasions unforgettable,',
  'and this one simply would not be the same without you.',
];

const APPRECIATION_POEM = [
  '{name}, there are people who quietly make life better just by being in it.',
  'You are one of them — and I wanted you to know it, plainly.',
  'Thank you for your kindness, your patience, your laughter,',
  'and for every ordinary moment you made feel special.',
  'Whatever this small letter is worth, it comes with a full heart.',
];

const APOLOGY_POEM = [
  '{name}, I have owed you these words, and I would rather say them sincerely',
  'than let silence say them for me.',
  'I am sorry — for my part in the hurt, and for the distance it caused.',
  'You deserved better from me, and I know that now.',
  'No pressure comes with this letter; take whatever time you need.',
  'I simply wanted you to know: I am sorry, truly.',
];

const JUST_BECAUSE_POEM = [
  'No reason, no occasion — just a thought of you, arriving like sunshine.',
  'Somewhere between an ordinary day and this very moment,',
  'you made my world warmer, kinder, and funnier.',
  'So here is a small surprise, made only for you, {name}:',
  'a reminder that you are thought of, today and always.',
];

const CUSTOM_POEM = [
  '{customDescription}',
  'These words were written with you in mind, {name} —',
  'carefully, honestly, and with genuine feeling.',
  'May this little experience bring a smile to your day,',
  'and remind you how special you are.',
];

/* --------------------------------------------------------------- templates */

const T = (t: OccasionTemplate) => t;

export const OCCASION_TEMPLATES: OccasionTemplate[] = [
  /* ── Romantic ─────────────────────────────────────────────────────── */
  T({
    id: 'romantic-girlfriend', category: 'romantic', label: 'Ask to be my girlfriend/boyfriend',
    description: 'The classic proposal, with butterflies and the famous YES button.',
    variant: 'question', decor: 'butterflies', celebrationDecor: 'petals', musicMood: 'romantic',
    fields: [],
    introTitle: 'Hello, {name}…',
    introMessage: 'Someone has something special to tell you. Take a moment, relax, and let your heart read these words.',
    openLabel: 'Open My Letter', letterTitle: 'For {name}, with all my heart',
    continueLabel: 'There’s Something I Want To Ask You…',
    poemLines: ROMANTIC_POEM,
    question: '{name}, will you be my girlfriend?', yesLabel: 'YES', noLabel: 'NO',
    declineLabel: 'I’d rather not — and that’s okay',
    closingTitle: 'YAAAAAY!', closingMessage: 'You just made someone incredibly happy. Here’s to the beginning of something beautiful.',
  }),
  T({
    id: 'romantic-valentine', category: 'romantic', label: "Valentine's Day",
    description: 'Be my Valentine, wrapped in roses and hearts.',
    variant: 'question', decor: 'hearts', celebrationDecor: 'hearts', musicMood: 'romantic', suggestedTheme: 'red-romance',
    fields: [],
    introTitle: 'For {name}, this Valentine…',
    introMessage: 'A little Valentine’s surprise is waiting for you. Let your heart read every word.',
    openLabel: 'Open My Valentine', letterTitle: 'Roses are red… this one’s for you',
    continueLabel: 'I Have a Valentine’s Question…',
    poemLines: ROMANTIC_POEM,
    question: '{name}, will you be my Valentine?', yesLabel: 'YES', noLabel: 'NO',
    declineLabel: 'I’d rather not — and that’s okay',
    closingTitle: 'YAAAAAY!', closingMessage: 'You just made someone incredibly happy. Happy Valentine’s Day, beautiful.',
  }),
  T({
    id: 'romantic-confession', category: 'romantic', label: 'Love confession',
    description: 'Finally say the words you’ve been holding in.',
    variant: 'question', decor: 'petals', celebrationDecor: 'petals', musicMood: 'romantic', suggestedTheme: 'blush-pink',
    fields: [],
    introTitle: '{name}, I have something to confess…',
    introMessage: 'Some feelings grow too big to keep quiet. Take a breath, and let these words in.',
    openLabel: 'Read My Confession', letterTitle: 'The truth, at last',
    continueLabel: 'And So, One Small Hope…',
    poemLines: ROMANTIC_POEM,
    question: 'Will you give us a chance, {name}?', yesLabel: 'YES', noLabel: 'NO',
    declineLabel: 'I’d rather not — and that’s okay',
    closingTitle: 'You Said Yes!', closingMessage: 'Thank you for trusting my heart with yours. This is where our story truly begins.',
  }),
  T({
    id: 'romantic-anniversary', category: 'romantic', label: 'Anniversary',
    description: 'Celebrate how far you’ve come together.',
    variant: 'celebrate', decor: 'flowers', celebrationDecor: 'petals', musicMood: 'elegant', suggestedTheme: 'black-gold',
    fields: [
      { key: 'achievement', label: 'Milestone (e.g. 2 years together)', placeholder: 'e.g. two wonderful years together' },
    ],
    introTitle: 'Happy anniversary, {name}',
    introMessage: 'Every love story is beautiful, but ours is my favourite. Come relive a little of it.',
    openLabel: 'Open Our Story', letterTitle: 'For {name}, on our anniversary',
    continueLabel: 'And Now, Let’s Celebrate Us',
    poemLines: [
      'Hard to believe how many laughs, lessons and late-night talks fit into {achievement}.',
      '{name}, you make the hard days softer and the good days golden.',
      'Thank you for choosing us — again and again.',
      'Here is to every tomorrow still waiting for us to live it together.',
    ],
    closingTitle: 'Happy Anniversary!', closingMessage: 'Here is to us — and to all the beautiful years still ahead.',
  }),
  T({
    id: 'romantic-surprise', category: 'romantic', label: 'Romantic surprise',
    description: 'A gift-box surprise with a love letter inside.',
    variant: 'gift', decor: 'hearts', celebrationDecor: 'hearts', musicMood: 'romantic', suggestedTheme: 'blush-pink',
    fields: [],
    introTitle: 'A surprise, for {name}',
    introMessage: 'Someone left something special for you, wrapped in love. Come and open it.',
    openLabel: 'Find Your Surprise', letterTitle: 'With love, always',
    continueLabel: 'One Last Thing… Open It',
    poemLines: ROMANTIC_POEM,
    closingTitle: 'Surprise!', closingMessage: 'Made with love, just for you — because some surprises should arrive exactly like this.',
  }),

  /* ── Birthday ─────────────────────────────────────────────────────── */
  T({
    id: 'birthday-wishes', category: 'birthday', label: 'Birthday wishes',
    description: 'Cake, candles, balloons and a heartfelt wish.',
    variant: 'cake', decor: 'balloons', celebrationDecor: 'balloons', musicMood: 'joyful', suggestedTheme: 'blush-pink',
    fields: [{ key: 'date', label: 'Birthday date (optional)', placeholder: 'e.g. March 21' }],
    introTitle: 'Happy Birthday, {name}! 🎂',
    introMessage: 'A birthday surprise is waiting for you. Come make a wish — we saved you the first slice.',
    openLabel: 'Start the Party', letterTitle: 'A birthday letter for {name}',
    continueLabel: 'Now… Make a Wish',
    poemLines: BIRTHDAY_POEM,
    closingTitle: 'Happy Birthday, {name}!', closingMessage: 'May your year be as wonderful as you make everyone else’s. Happy birthday!',
  }),
  T({
    id: 'birthday-surprise', category: 'birthday', label: 'Birthday surprise',
    description: 'The cake is a surprise — shh, keep it secret…',
    variant: 'cake', decor: 'confetti', celebrationDecor: 'confetti', musicMood: 'joyful', suggestedTheme: 'purple-fantasy',
    fields: [{ key: 'date', label: 'Birthday date (optional)', placeholder: 'e.g. March 21' }],
    introTitle: 'Psst… {name}, a surprise!',
    introMessage: 'No peeking — we have been planning something sweet for you. Step inside.',
    openLabel: 'Reveal the Surprise', letterTitle: 'Shh… it’s your day, {name}',
    continueLabel: 'Shh… Blow Out the Candles',
    poemLines: BIRTHDAY_POEM,
    closingTitle: 'Surprise! Happy Birthday!', closingMessage: 'We hope we fooled you — and that your day is as delightful as you are.',
  }),
  T({
    id: 'birthday-appreciation', category: 'birthday', label: 'Birthday appreciation',
    description: 'Celebrate them, and thank them for existing.',
    variant: 'celebrate', decor: 'balloons', celebrationDecor: 'balloons', musicMood: 'joyful', suggestedTheme: 'blush-pink',
    fields: [],
    introTitle: 'Today we celebrate YOU, {name}',
    introMessage: 'Birthdays are for cake — but this one is also for gratitude. Come see why.',
    openLabel: 'Open Your Letter', letterTitle: 'With gratitude, on your day',
    continueLabel: 'Now, Let’s Celebrate You',
    poemLines: [
      ...BIRTHDAY_POEM,
      'And thank you — for simply being you, all year round.',
    ],
    closingTitle: 'Happy Birthday, {name}!', closingMessage: 'Thank you for being born — the world quietly improved that day.',
  }),

  /* ── Holidays ─────────────────────────────────────────────────────── */
  T({
    id: 'holiday-christmas', category: 'holidays', label: 'Christmas',
    description: 'Snowfall, warmth and festive wishes.',
    variant: 'celebrate', decor: 'snow', celebrationDecor: 'snow', musicMood: 'festive', suggestedTheme: 'red-romance',
    fields: [],
    introTitle: 'Merry Christmas, {name} 🎄',
    introMessage: 'Snow is falling and something festive is waiting for you inside.',
    openLabel: 'Open Your Christmas Letter', letterTitle: 'Warm wishes this Christmas',
    continueLabel: 'Feel the Festive Magic',
    poemLines: HOLIDAY_POEM,
    closingTitle: 'Merry Christmas, {name}!', closingMessage: 'Wishing you warmth, wonder, and moments that sparkle all season long.',
  }),
  T({
    id: 'holiday-new-year', category: 'holidays', label: 'New Year',
    description: 'Countdown confetti for a fresh beginning.',
    variant: 'celebrate', decor: 'stars', celebrationDecor: 'confetti', musicMood: 'festive', suggestedTheme: 'purple-fantasy',
    fields: [],
    introTitle: 'Happy New Year, {name} ✨',
    introMessage: 'A brand-new year deserves a brand-new letter. This one is yours.',
    openLabel: 'Open Your New Year Letter', letterTitle: 'To new beginnings',
    continueLabel: 'Welcome the New Year',
    poemLines: [
      'Another year is turning its first page — and it already has your name on it, {name}.',
      'May it bring brave beginnings, gentle endings, and everything in between.',
      'Thank you for making last year brighter. Here is to an even lovelier one.',
    ],
    closingTitle: 'Happy New Year!', closingMessage: 'May this year be kind to you, adventurous with you, and full of reasons to celebrate.',
  }),
  T({
    id: 'holiday-easter', category: 'holidays', label: 'Easter',
    description: 'Fresh flowers and hopeful spring wishes.',
    variant: 'gift', decor: 'flowers', celebrationDecor: 'flowers', musicMood: 'calm', suggestedTheme: 'pearl-white',
    fields: [],
    introTitle: 'Happy Easter, {name} 🌸',
    introMessage: 'Something fresh and hopeful is blooming for you this Easter.',
    openLabel: 'Open Your Easter Surprise', letterTitle: 'Spring wishes, with love',
    continueLabel: 'Open Your Surprise',
    poemLines: HOLIDAY_POEM,
    closingTitle: 'Happy Easter, {name}!', closingMessage: 'Wishing you renewal, hope, and a season as bright as your smile.',
  }),
  T({
    id: 'holiday-valentine', category: 'holidays', label: "Valentine's Day (holiday)",
    description: 'The holiday edition of a Valentine’s ask.',
    variant: 'question', decor: 'hearts', celebrationDecor: 'hearts', musicMood: 'romantic', suggestedTheme: 'red-romance',
    fields: [],
    introTitle: 'Happy Valentine’s, {name} ❤️',
    introMessage: 'Cupid has been busy — and his arrow has your name on it.',
    openLabel: 'Open My Valentine', letterTitle: 'Be mine this Valentine’s',
    continueLabel: 'One Valentine’s Question…',
    poemLines: ROMANTIC_POEM,
    question: '{name}, will you be my Valentine?', yesLabel: 'YES', noLabel: 'NO',
    declineLabel: 'I’d rather not — and that’s okay',
    closingTitle: 'YAAAAAY!', closingMessage: 'Best Valentine’s ever. Now — where shall we celebrate?',
  }),
  T({
    id: 'holiday-other', category: 'holidays', label: 'Other holidays',
    description: 'Name any holiday and make it yours.',
    variant: 'celebrate', decor: 'petals', celebrationDecor: 'confetti', musicMood: 'festive',
    fields: [
      { key: 'customTitle', label: 'Holiday name', placeholder: 'e.g. Diwali, Eid, Thanksgiving…' },
      F_DESCRIPTION,
    ],
    introTitle: 'Happy {customTitle}, {name}!',
    introMessage: 'A festive little experience is waiting for you. Come celebrate.',
    openLabel: 'Open Your Holiday Letter', letterTitle: 'Warm {customTitle} wishes',
    continueLabel: 'Join the Celebration',
    poemLines: HOLIDAY_POEM,
    closingTitle: 'Happy {customTitle}, {name}!', closingMessage: 'Wishing you a joyful {customTitle}, filled with love and laughter.',
  }),

  /* ── Date invitations ─────────────────────────────────────────────── */
  T({
    id: 'date-dinner', category: 'date', label: 'Dinner date',
    description: 'An elegant invitation to dinner.',
    variant: 'invitation', decor: 'petals', celebrationDecor: 'petals', musicMood: 'elegant', suggestedTheme: 'black-gold',
    fields: [F_DATE, F_TIME, F_LOCATION, { ...F_ACTIVITY, placeholder: 'Dinner at a lovely restaurant' }],
    introTitle: '{name}, you’re invited to dinner',
    introMessage: 'Someone would love to share a table — and a conversation — with you.',
    openLabel: 'Open Your Invitation', letterTitle: 'An invitation, just for you',
    continueLabel: 'Will You Join Me?',
    poemLines: DATE_POEM,
    question: 'Will you join me for dinner?', yesLabel: 'Yes, I’d love to', noLabel: 'Maybe another time',
    declineLabel: 'Another time, perhaps',
    closingTitle: 'It’s a Date!', closingMessage: 'Wonderful — {activity} on {date} at {time}. I can’t wait to see you.',
  }),
  T({
    id: 'date-movie', category: 'date', label: 'Movie date',
    description: 'Lights, camera, you and me.',
    variant: 'invitation', decor: 'stars', celebrationDecor: 'stars', musicMood: 'elegant', suggestedTheme: 'purple-fantasy',
    fields: [F_DATE, F_TIME, F_LOCATION, { ...F_ACTIVITY, placeholder: 'A movie under the stars' }],
    introTitle: '{name}, a movie date awaits',
    introMessage: 'Popcorn, laughter, and the best seat in the house — next to you.',
    openLabel: 'Open Your Invitation', letterTitle: 'Now showing: you & me',
    continueLabel: 'Will You Join Me?',
    poemLines: DATE_POEM,
    question: 'Will you join me for a movie?', yesLabel: 'Yes, I’d love to', noLabel: 'Maybe another time',
    declineLabel: 'Another time, perhaps',
    closingTitle: 'It’s a Date!', closingMessage: 'Perfect — {activity} on {date} at {time}. Save me the seat next to you.',
  }),
  T({
    id: 'date-coffee', category: 'date', label: 'Coffee date',
    description: 'A warm cup and warmer conversation.',
    variant: 'invitation', decor: 'flowers', celebrationDecor: 'flowers', musicMood: 'calm', suggestedTheme: 'pearl-white',
    fields: [F_DATE, F_TIME, F_LOCATION, { ...F_ACTIVITY, placeholder: 'Coffee and your favourite cake' }],
    introTitle: '{name}, coffee’s on me',
    introMessage: 'A small invitation, with warm feelings. Come read it by the firelight of your imagination.',
    openLabel: 'Open Your Invitation', letterTitle: 'Coffee, conversation, you',
    continueLabel: 'Will You Join Me?',
    poemLines: DATE_POEM,
    question: 'Will you join me for coffee?', yesLabel: 'Yes, I’d love to', noLabel: 'Maybe another time',
    declineLabel: 'Another time, perhaps',
    closingTitle: 'It’s a Date!', closingMessage: 'Lovely — {activity} on {date} at {time}. I’ll bring the smiles; you bring you.',
  }),
  T({
    id: 'date-outing', category: 'date', label: 'Special outing',
    description: 'An adventure invitation, tailor-made.',
    variant: 'invitation', decor: 'petals', celebrationDecor: 'confetti', musicMood: 'joyful', suggestedTheme: 'emerald-green',
    fields: [F_DATE, F_TIME, F_LOCATION, F_ACTIVITY],
    introTitle: '{name}, an outing awaits',
    introMessage: 'An adventure is better with your favourite person in it. Here’s yours.',
    openLabel: 'Open Your Invitation', letterTitle: 'An invitation to adventure',
    continueLabel: 'Will You Join Me?',
    poemLines: DATE_POEM,
    question: 'Will you join me?', yesLabel: 'Yes, I’d love to', noLabel: 'Maybe another time',
    declineLabel: 'Another time, perhaps',
    closingTitle: 'It’s a Date!', closingMessage: 'Adventures await — {activity} on {date} at {time}. See you there.',
  }),
  T({
    id: 'date-custom', category: 'date', label: 'Custom date invitation',
    description: 'Describe your own perfect plan.',
    variant: 'invitation', decor: 'hearts', celebrationDecor: 'hearts', musicMood: 'romantic',
    fields: [F_DATE, F_TIME, F_LOCATION, F_ACTIVITY, F_DESCRIPTION],
    introTitle: '{name}, a plan for us',
    introMessage: 'Someone has been planning something just for you. Take a look.',
    openLabel: 'Open Your Invitation', letterTitle: 'An invitation, made by hand',
    continueLabel: 'Will You Join Me?',
    poemLines: DATE_POEM,
    question: 'Will you join me?', yesLabel: 'Yes, I’d love to', noLabel: 'Maybe another time',
    declineLabel: 'Another time, perhaps',
    closingTitle: 'It’s a Date!', closingMessage: 'Wonderful — {activity} on {date} at {time}. Counting the moments already.',
  }),

  /* ── Congratulations ──────────────────────────────────────────────── */
  T({
    id: 'congrats-graduation', category: 'congratulations', label: 'Graduation',
    description: 'Caps in the air for a job well done.',
    variant: 'celebrate', decor: 'confetti', celebrationDecor: 'confetti', musicMood: 'joyful', suggestedTheme: 'black-gold',
    fields: [{ key: 'achievement', label: 'Achievement', placeholder: 'graduating' }],
    introTitle: 'Congratulations, {name} 🎓',
    introMessage: 'A celebration has been prepared in your honour. Step right in.',
    openLabel: 'Join the Celebration', letterTitle: 'To the graduate, with pride',
    continueLabel: 'Pop the Confetti',
    poemLines: CONGRATS_POEM,
    closingTitle: 'Congratulations, Graduate!', closingMessage: 'You did it, {name}. The world is lucky to receive you — go shine.',
  }),
  T({
    id: 'congrats-new-job', category: 'congratulations', label: 'New job',
    description: 'A cheerful send-off to a new chapter.',
    variant: 'celebrate', decor: 'confetti', celebrationDecor: 'confetti', musicMood: 'joyful',
    fields: [{ key: 'achievement', label: 'New role', placeholder: 'starting your new role' }],
    introTitle: 'Congratulations, {name}!',
    introMessage: 'New beginnings deserve confetti. Yours is ready inside.',
    openLabel: 'Join the Celebration', letterTitle: 'To a bright new chapter',
    continueLabel: 'Pop the Confetti',
    poemLines: CONGRATS_POEM,
    closingTitle: 'Congratulations!', closingMessage: 'A new chapter begins — and it is going to be a brilliant one. Cheering you on always.',
  }),
  T({
    id: 'congrats-promotion', category: 'congratulations', label: 'Promotion',
    description: 'Hard work, recognised and celebrated.',
    variant: 'celebrate', decor: 'confetti', celebrationDecor: 'confetti', musicMood: 'joyful', suggestedTheme: 'emerald-green',
    fields: [{ key: 'achievement', label: 'Promotion', placeholder: 'earning your promotion' }],
    introTitle: 'Well deserved, {name}!',
    introMessage: 'Excellence rarely goes unnoticed. Come celebrate yours.',
    openLabel: 'Join the Celebration', letterTitle: 'To a well-earned rise',
    continueLabel: 'Pop the Confetti',
    poemLines: CONGRATS_POEM,
    closingTitle: 'Congratulations!', closingMessage: 'Your hard work spoke louder than words. Here is to the next level — yours.',
  }),
  T({
    id: 'congrats-achievement', category: 'congratulations', label: 'Personal achievement',
    description: 'Any win, big or small, deserves this.',
    variant: 'celebrate', decor: 'stars', celebrationDecor: 'confetti', musicMood: 'joyful',
    fields: [F_ACHIEVEMENT],
    introTitle: 'You did it, {name}!',
    introMessage: 'A small celebration for a big achievement. Come feel the confetti.',
    openLabel: 'Join the Celebration', letterTitle: 'For a well-earned win',
    continueLabel: 'Pop the Confetti',
    poemLines: CONGRATS_POEM,
    closingTitle: 'Congratulations, {name}!', closingMessage: 'Every step counted. Be proud — we certainly are.',
  }),
  T({
    id: 'congrats-milestone', category: 'congratulations', label: 'Other milestones',
    description: 'Name the milestone and celebrate it.',
    variant: 'celebrate', decor: 'confetti', celebrationDecor: 'confetti', musicMood: 'joyful',
    fields: [{ key: 'achievement', label: 'Milestone', placeholder: 'e.g. publishing your first book' }],
    introTitle: 'A milestone moment, {name}!',
    introMessage: 'Milestones are meant to be marked. This one has your name on it.',
    openLabel: 'Join the Celebration', letterTitle: 'For every step that led here',
    continueLabel: 'Pop the Confetti',
    poemLines: CONGRATS_POEM,
    closingTitle: 'Congratulations!', closingMessage: 'Here is to the milestone behind you — and the many ahead.',
  }),

  /* ── Events & invitations ─────────────────────────────────────────── */
  T({
    id: 'event-party', category: 'events', label: 'Party invitation',
    description: 'An elegant invite with all the details.',
    variant: 'invitation', decor: 'balloons', celebrationDecor: 'balloons', musicMood: 'joyful', suggestedTheme: 'purple-fantasy',
    fields: [F_EVENT_NAME, F_DATE, F_TIME, F_LOCATION, F_DESCRIPTION],
    introTitle: 'You’re invited, {name}!',
    introMessage: 'Something joyful is being planned — and it simply needs you there.',
    openLabel: 'Open Your Invitation', letterTitle: 'You are cordially invited',
    continueLabel: 'Will You Join Us?',
    poemLines: EVENT_POEM,
    question: 'Will you join us?', yesLabel: 'I’ll be there', noLabel: 'Can’t make it',
    declineLabel: 'I can’t make it',
    closingTitle: 'See You There!', closingMessage: '{eventName} — {date} at {time}, {location}. We can’t wait to welcome you.',
  }),
  T({
    id: 'event-wedding', category: 'events', label: 'Wedding invitation',
    description: 'A graceful invitation to a beautiful day.',
    variant: 'invitation', decor: 'flowers', celebrationDecor: 'flowers', musicMood: 'elegant', suggestedTheme: 'pearl-white',
    fields: [F_EVENT_NAME, F_DATE, F_TIME, F_LOCATION, F_DESCRIPTION],
    introTitle: 'You are invited, {name}',
    introMessage: 'Love is being celebrated — and you are part of the story. Please open your invitation.',
    openLabel: 'Open Your Invitation', letterTitle: 'An invitation to witness love',
    continueLabel: 'Will You Join Us?',
    poemLines: EVENT_POEM,
    question: 'Will you honour us with your presence?', yesLabel: 'Joyfully attending', noLabel: 'Regretfully decline',
    declineLabel: 'Regretfully decline',
    closingTitle: 'With Joyful Thanks', closingMessage: 'We are honoured you’ll be there — {eventName}, {date} at {time}.',
  }),
  T({
    id: 'event-concert', category: 'events', label: 'Concert invitation',
    description: 'Music, lights, and your favourite person.',
    variant: 'invitation', decor: 'stars', celebrationDecor: 'stars', musicMood: 'festive', suggestedTheme: 'purple-fantasy',
    fields: [F_EVENT_NAME, F_DATE, F_TIME, F_LOCATION, F_DESCRIPTION],
    introTitle: '{name}, an evening of music awaits',
    introMessage: 'The lights are dimming, the band is tuning up — your invitation is inside.',
    openLabel: 'Open Your Invitation', letterTitle: 'An evening of music, together',
    continueLabel: 'Will You Join Me?',
    poemLines: EVENT_POEM,
    question: 'Will you join me at the concert?', yesLabel: 'Yes, I’d love to', noLabel: 'Can’t make it',
    declineLabel: 'I can’t make it',
    closingTitle: 'See You at the Show!', closingMessage: '{eventName} — {date} at {time}. Let the music (and we) do the rest.',
  }),
  T({
    id: 'event-special', category: 'events', label: 'Special event invitation',
    description: 'For any gathering worth attending.',
    variant: 'invitation', decor: 'petals', celebrationDecor: 'confetti', musicMood: 'elegant',
    fields: [F_EVENT_NAME, F_DATE, F_TIME, F_LOCATION, F_DESCRIPTION],
    introTitle: 'An invitation for {name}',
    introMessage: 'A special occasion is coming up — and someone is hoping you’ll be there.',
    openLabel: 'Open Your Invitation', letterTitle: 'You are cordially invited',
    continueLabel: 'Will You Join Us?',
    poemLines: EVENT_POEM,
    question: 'Will you join us?', yesLabel: 'I’ll be there', noLabel: 'Can’t make it',
    declineLabel: 'I can’t make it',
    closingTitle: 'We’ll See You There!', closingMessage: '{eventName} — {date} at {time}, {location}. It won’t be the same without you.',
  }),

  /* ── Appreciation ─────────────────────────────────────────────────── */
  T({
    id: 'appreciation-thankyou', category: 'appreciation', label: 'Thank you',
    description: 'A heartfelt thank-you, beautifully delivered.',
    variant: 'response', decor: 'flowers', celebrationDecor: 'flowers', musicMood: 'calm', suggestedTheme: 'pearl-white',
    fields: [],
    introTitle: 'For {name}, with thanks',
    introMessage: 'Gratitude travels best when it’s delivered properly. This one is yours.',
    openLabel: 'Read Your Thank-You', letterTitle: 'Thank you, truly',
    continueLabel: 'One Small Response…',
    poemLines: APPRECIATION_POEM,
    question: 'May I give you a little appreciation back?', yesLabel: 'Send a hug back', noLabel: 'Just passing by',
    declineLabel: 'Just passing by',
    closingTitle: 'You’re So Welcome!', closingMessage: 'Thank you for being you — today, and in a hundred quiet ways besides.',
  }),
  T({
    id: 'appreciation-friendship', category: 'appreciation', label: 'Friendship appreciation',
    description: 'For the friend who makes life better.',
    variant: 'response', decor: 'hearts', celebrationDecor: 'hearts', musicMood: 'calm', suggestedTheme: 'blush-pink',
    fields: [],
    introTitle: 'To my favourite person, {name}',
    introMessage: 'Some friendships deserve a little ceremony. This is yours.',
    openLabel: 'Open Your Letter', letterTitle: 'For the friend who feels like family',
    continueLabel: 'One Small Response…',
    poemLines: APPRECIATION_POEM,
    question: 'Friends always — deal?', yesLabel: 'Always!', noLabel: 'Just passing by',
    declineLabel: 'Just passing by',
    closingTitle: 'Always.', closingMessage: 'Here is to us — today, tomorrow, and every ordinary day made better by you.',
  }),
  T({
    id: 'appreciation-special', category: 'appreciation', label: 'Special appreciation message',
    description: 'Say what they quietly mean to you.',
    variant: 'response', decor: 'petals', celebrationDecor: 'petals', musicMood: 'calm',
    fields: [F_DESCRIPTION],
    introTitle: 'For someone special: {name}',
    introMessage: 'A few words of appreciation, wrapped up just for you.',
    openLabel: 'Read Your Message', letterTitle: 'In appreciation of you',
    continueLabel: 'One Small Response…',
    poemLines: APPRECIATION_POEM,
    question: 'Happy to receive that hug?', yesLabel: 'Send a hug back', noLabel: 'Just passing by',
    declineLabel: 'Just passing by',
    closingTitle: 'Appreciated, Always', closingMessage: 'Thank you for being exactly who you are. It matters more than you know.',
  }),

  /* ── Apology ──────────────────────────────────────────────────────── */
  T({
    id: 'apology-sorry', category: 'apology', label: 'Say sorry',
    description: 'A sincere apology, with space to respond.',
    variant: 'response', decor: 'flowers', celebrationDecor: 'flowers', musicMood: 'calm', suggestedTheme: 'pearl-white',
    fields: [],
    introTitle: '{name}, I owe you an apology',
    introMessage: 'These words took courage to write — and I hope, sincerity to read.',
    openLabel: 'Read My Apology', letterTitle: 'I am sorry, {name}',
    continueLabel: 'Whenever You’re Ready…',
    poemLines: APOLOGY_POEM,
    question: 'Can you forgive me?', yesLabel: 'I forgive you', noLabel: 'I need time',
    declineLabel: 'I need time',
    closingTitle: 'Thank You', closingMessage: 'Thank you for reading with an open heart. Whatever you need, I understand.',
  }),
  T({
    id: 'apology-make-peace', category: 'apology', label: 'Make peace',
    description: 'An olive branch, delivered gently.',
    variant: 'response', decor: 'flowers', celebrationDecor: 'flowers', musicMood: 'calm',
    fields: [],
    introTitle: 'A peace offering, {name}',
    introMessage: 'Some bridges just need one honest step. This letter is mine.',
    openLabel: 'Read My Words', letterTitle: 'Let us make peace',
    continueLabel: 'Whenever You’re Ready…',
    poemLines: APOLOGY_POEM,
    question: 'Shall we make peace?', yesLabel: 'Yes, let’s', noLabel: 'I need time',
    declineLabel: 'I need time',
    closingTitle: 'Peace, At Last', closingMessage: 'Thank you for hearing me out. One honest step at a time.',
  }),
  T({
    id: 'apology-reconnect', category: 'apology', label: 'Reconnect with someone',
    description: 'Reach out, without pressure to reply.',
    variant: 'response', decor: 'petals', celebrationDecor: 'petals', musicMood: 'calm', suggestedTheme: 'pearl-white',
    fields: [],
    introTitle: 'It’s been a while, {name}',
    introMessage: 'Distance grows quietly — so does missing someone. This letter is a beginning.',
    openLabel: 'Read My Message', letterTitle: 'Thinking of you, truly',
    continueLabel: 'Whenever You’re Ready…',
    poemLines: APOLOGY_POEM,
    question: 'Shall we reconnect?', yesLabel: 'I’d like that', noLabel: 'I need time',
    declineLabel: 'I need time',
    closingTitle: 'Thank You for Reading', closingMessage: 'No rush, no pressure — just an open door, whenever you’re ready.',
  }),

  /* ── Just Because ─────────────────────────────────────────────────── */
  T({
    id: 'justbecause-surprise', category: 'just-because', label: 'Random romantic surprise',
    description: 'No reason needed — just because.',
    variant: 'gift', decor: 'hearts', celebrationDecor: 'hearts', musicMood: 'romantic', suggestedTheme: 'blush-pink',
    fields: [],
    introTitle: 'Just because, {name}…',
    introMessage: 'No birthday, no holiday — a surprise needs no reason when it’s for you.',
    openLabel: 'Find Your Surprise', letterTitle: 'Just because you’re you',
    continueLabel: 'One More Surprise…',
    poemLines: JUST_BECAUSE_POEM,
    closingTitle: 'Surprise!', closingMessage: 'Made for no reason at all — except that you’re wonderful.',
  }),
  T({
    id: 'justbecause-morning', category: 'just-because', label: 'Good morning message',
    description: 'Start their day with a smile.',
    variant: 'celebrate', decor: 'flowers', celebrationDecor: 'flowers', musicMood: 'joyful', suggestedTheme: 'pearl-white',
    fields: [],
    introTitle: 'Good morning, {name} ☀️',
    introMessage: 'The sun brought a message with it today. It’s this letter.',
    openLabel: 'Open Your Morning Note', letterTitle: 'For a beautiful morning',
    continueLabel: 'Start the Day Bright',
    poemLines: [
      'Good morning, {name} — may your coffee be warm and your worries light.',
      'Today is a fresh page, and I hope it reads beautifully for you.',
      'Whatever the day holds, know that someone out there is rooting for you.',
    ],
    closingTitle: 'Have a Beautiful Day!', closingMessage: 'Good morning — go make today as lovely as you are.',
  }),
  T({
    id: 'justbecause-night', category: 'just-because', label: 'Good night message',
    description: 'A starlit goodnight, wrapped in words.',
    variant: 'celebrate', decor: 'stars', celebrationDecor: 'stars', musicMood: 'calm', suggestedTheme: 'purple-fantasy',
    fields: [],
    introTitle: 'Good night, {name} 🌙',
    introMessage: 'Before the stars take over, one last gentle thought for you.',
    openLabel: 'Open Your Good Night', letterTitle: 'Under the same moon',
    continueLabel: 'Sleep Tight…',
    poemLines: [
      'Good night, {name}. May your dreams be soft and your rest deep.',
      'Thank you for a day made better just by knowing you were in it.',
      'Sleep well — tomorrow the world gets you again.',
    ],
    closingTitle: 'Good Night, {name} 🌙', closingMessage: 'Sleep tight. I’ll be thinking of you under the same bright moon.',
  }),
  T({
    id: 'justbecause-personal', category: 'just-because', label: 'Personalized surprise',
    description: 'A blank-canvas surprise, in your words.',
    variant: 'gift', decor: 'petals', celebrationDecor: 'petals', musicMood: 'romantic',
    fields: [F_CUSTOM_DESC],
    introTitle: 'For {name}, a little surprise',
    introMessage: 'Something personal is waiting for you — made carefully, just for you.',
    openLabel: 'Open Your Surprise', letterTitle: 'A personal surprise',
    continueLabel: 'And One Last Thing…',
    poemLines: JUST_BECAUSE_POEM,
    closingTitle: 'Surprise, {name}!', closingMessage: 'Made with thought, delivered with love — just because.',
  }),

  /* ── Custom ───────────────────────────────────────────────────────── */
  T({
    id: 'custom', category: 'custom', label: 'Custom occasion',
    description: 'Your own title, your own words.',
    variant: 'celebrate', decor: 'petals', celebrationDecor: 'confetti', musicMood: 'elegant',
    fields: [F_CUSTOM_TITLE, F_CUSTOM_DESC],
    introTitle: '{customTitle}',
    introMessage: 'A one-of-a-kind experience, made just for you, {name}.',
    openLabel: 'Open Your Experience', letterTitle: 'Made just for you',
    continueLabel: 'Join the Moment',
    poemLines: CUSTOM_POEM,
    closingTitle: '{customTitle}', closingMessage: 'Made with love, for {name} — exactly as intended.',
  }),
];

const TEMPLATE_INDEX = new Map(OCCASION_TEMPLATES.map((t) => [t.id, t]));

export function getOccasionTemplate(id: string | null | undefined): OccasionTemplate {
  if (id && TEMPLATE_INDEX.has(id)) return TEMPLATE_INDEX.get(id)!;
  return TEMPLATE_INDEX.get(DEFAULT_OCCASION_ID)!;
}

export function templatesByCategory(category: OccasionCategoryId): OccasionTemplate[] {
  return OCCASION_TEMPLATES.filter((t) => t.category === category);
}

export function normalizeOccasionId(id: unknown): string {
  return typeof id === 'string' && TEMPLATE_INDEX.has(id) ? id : DEFAULT_OCCASION_ID;
}

/* -------------------------------------------------------- content generation */

export interface GeneratedContent {
  introMessage: string;
  letterTitle: string;
  poem: string;
  question?: string;
  yesLabel?: string;
  noLabel?: string;
  declineLabel?: string;
  openLabel: string;
  continueLabel: string;
  closingTitle: string;
  closingMessage: string;
}

export function fillPlaceholders(text: string, name: string, details: OccasionDetails): string {
  const values: Record<string, string> = {
    name,
    date: details.date ?? '',
    time: details.time ?? '',
    location: details.location ?? '',
    activity: details.activity ?? '',
    achievement: details.achievement ?? '',
    eventName: details.eventName ?? '',
    customTitle: details.customTitle ?? '',
    customDescription: details.customDescription ?? '',
    holiday: details.customTitle ?? '',
  };
  return text
    .replace(/\{(\w+)\}/g, (_m, key: string) => values[key] ?? _m)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function generateOccasionContent(
  templateOrId: OccasionTemplate | string,
  rawName: string,
  details: OccasionDetails = {},
): GeneratedContent {
  const template = typeof templateOrId === 'string' ? getOccasionTemplate(templateOrId) : templateOrId;
  const name = rawName.trim();
  const fill = (text: string) => fillPlaceholders(text, name, details);
  return {
    introMessage: fill(template.introMessage),
    letterTitle: fill(template.letterTitle),
    poem: template.poemLines.map(fill).join('\n'),
    question: template.question ? fill(template.question) : undefined,
    yesLabel: template.yesLabel,
    noLabel: template.noLabel,
    declineLabel: template.declineLabel ? fill(template.declineLabel) : undefined,
    openLabel: fill(template.openLabel),
    continueLabel: fill(template.continueLabel),
    closingTitle: fill(template.closingTitle),
    closingMessage: fill(template.closingMessage),
  };
}

/** Merge stored editable content over template-generated defaults. */
export function resolveExperienceContent(
  template: OccasionTemplate,
  name: string,
  details: OccasionDetails,
  stored?: ExperienceContent | null,
  storedPoem?: string | null,
): GeneratedContent & { introTitle: string } {
  const generated = generateOccasionContent(template, name, details);
  const pick = (storedValue: string | undefined, fallback: string | undefined) =>
    storedValue && storedValue.trim() ? storedValue : fallback;
  return {
    introTitle: fillPlaceholders(template.introTitle, name, details),
    introMessage: pick(stored?.introMessage, generated.introMessage) ?? generated.introMessage,
    letterTitle: pick(stored?.letterTitle, generated.letterTitle) ?? generated.letterTitle,
    poem: storedPoem && storedPoem.trim() ? storedPoem : generated.poem,
    question: pick(stored?.question, generated.question),
    yesLabel: pick(stored?.yesLabel, generated.yesLabel),
    noLabel: pick(stored?.noLabel, generated.noLabel),
    declineLabel: pick(stored?.declineLabel, generated.declineLabel),
    openLabel: pick(stored?.openLabel, generated.openLabel) ?? generated.openLabel,
    continueLabel: pick(stored?.continueLabel, generated.continueLabel) ?? generated.continueLabel,
    closingTitle: pick(stored?.closingTitle, generated.closingTitle) ?? generated.closingTitle,
    closingMessage: pick(stored?.closingMessage, generated.closingMessage) ?? generated.closingMessage,
  };
}

/* ---------------------------------------------------------- dashboard filters */

export interface DashboardFilter {
  id: string;
  label: string;
  categories: OccasionCategoryId[];
}

export const DASHBOARD_FILTERS: DashboardFilter[] = [
  { id: 'all', label: 'All Experiences', categories: [] },
  { id: 'romantic', label: 'Romantic Proposals', categories: ['romantic'] },
  { id: 'birthday', label: 'Birthday Messages', categories: ['birthday'] },
  { id: 'invitations', label: 'Invitations', categories: ['date', 'events'] },
  { id: 'congratulations', label: 'Congratulations', categories: ['congratulations'] },
  { id: 'holidays', label: 'Holiday Messages', categories: ['holidays'] },
  { id: 'appreciation', label: 'Appreciation', categories: ['appreciation'] },
  { id: 'apology', label: 'Apology', categories: ['apology'] },
  { id: 'just-because', label: 'Just Because', categories: ['just-because'] },
  { id: 'custom', label: 'Custom Experiences', categories: ['custom'] },
];

export function templateMatchesFilter(template: OccasionTemplate, filterId: string): boolean {
  const filter = DASHBOARD_FILTERS.find((f) => f.id === filterId);
  if (!filter || filter.id === 'all') return true;
  return filter.categories.includes(template.category);
}
