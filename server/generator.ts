import type { LoadedLocale } from './localeLoader.js';
import { createStreamRng, deriveIntSeed, pick, randInt, sampleFractionalCount, type Rng } from './prng.js';
import type { MovieRecord, ReviewRecord, TrailerAudioSpec, TrailerSceneSpec, TrailerSpec } from './types.js';

const COLOR_GRADES: TrailerSpec['colorGrade'][] = [
  'teal-orange',
  'cyber-neon',
  'noir-bw',
  'crimson-dark',
  'golden-hour',
  'emerald-cold',
  'violet-dusk',
];

const TITLE_STYLES: TrailerSpec['titleStyle'][] = [
  'metallic-gold',
  'neon-glow',
  'cinematic-serif',
  'stencil-distressed',
  'chrome-3d',
  'minimal-wide',
];

const TITLE_ANIMATIONS: TrailerSpec['titleAnimation'][] = [
  'zoom-slam',
  'letter-spread',
  'glitch-reveal',
  'light-sweep',
  'rise-fade',
];

const TRANSITIONS: TrailerSpec['transitionStyle'][] = [
  'flash-cut',
  'glitch-wipe',
  'cross-dissolve',
  'chromatic-slam',
];

const PARTICLES: TrailerSpec['particleType'][] = [
  'embers',
  'rain',
  'snow',
  'stars',
  'dust',
  'sparks',
];

const CAMERAS: TrailerSceneSpec['cameraMotion'][] = [
  'push-in',
  'pull-back',
  'pan-left',
  'pan-right',
  'shake',
];

const DRUM_STYLES: TrailerAudioSpec['drumStyle'][] = [
  'epic-taiko',
  'synthwave',
  'tense-pulse',
  'ambient-swell',
];

const SCALES: TrailerAudioSpec['scale'][] = ['minor', 'phrygian', 'major', 'dorian'];

function generateTitle(locale: LoadedLocale, fakerLastName: string, rng: Rng): string {
  const { titleTemplates, words } = locale.data;
  const template = pick(titleTemplates, rng);

  const noun1 = pick(words.nouns, rng);
  let noun2 = pick(words.nouns, rng);
  if (noun2 === noun1 && words.nouns.length > 1) {
    noun2 = pick(words.nouns, rng);
  }

  return template
    .replace('{adj}', pick(words.adjectives, rng))
    .replace('{noun}', noun1)
    .replace('{noun2}', noun2)
    .replace('{abstract}', pick(words.abstracts, rng))
    .replace('{place}', pick(words.places, rng))
    .replace('{role}', pick(words.roles, rng))
    .replace('{verbIng}', pick(words.verbsIng, rng))
    .replace('{number}', pick(words.numbers, rng))
    .replace('{subtitle}', pick(words.subtitles, rng))
    .replace('{person}', fakerLastName);
}

function pickPreferred<T>(preferred: T[], fallback: T[], rng: Rng): T {
  return rng() < 0.65 ? pick(preferred, rng) : pick(fallback, rng);
}

function buildTrailerSpec(
  locale: LoadedLocale,
  title: string,
  actors: string[],
  sceneTheme: string,
  rng: Rng,
  visualSeed: number,
): TrailerSpec {
  const { trailerCards } = locale.data;

  // Theme-weighted color grade & particle selection for coherent aesthetic
  let colorGrade: TrailerSpec['colorGrade'];
  let particleType: TrailerSpec['particleType'];
  let scale: TrailerAudioSpec['scale'];
  let drumStyle: TrailerAudioSpec['drumStyle'];

  switch (sceneTheme) {
    case 'scifi':
      colorGrade = pickPreferred(['cyber-neon', 'teal-orange', 'emerald-cold'], COLOR_GRADES, rng);
      particleType = pickPreferred(['stars', 'sparks', 'rain'], PARTICLES, rng);
      scale = pickPreferred(['minor', 'dorian'], SCALES, rng);
      drumStyle = pickPreferred(['synthwave', 'tense-pulse'], DRUM_STYLES, rng);
      break;
    case 'horror':
      colorGrade = pickPreferred(['crimson-dark', 'noir-bw', 'emerald-cold'], COLOR_GRADES, rng);
      particleType = pickPreferred(['dust', 'rain', 'embers'], PARTICLES, rng);
      scale = pickPreferred(['phrygian', 'minor'], SCALES, rng);
      drumStyle = pickPreferred(['tense-pulse', 'ambient-swell'], DRUM_STYLES, rng);
      break;
    case 'romance':
      colorGrade = pickPreferred(['golden-hour', 'violet-dusk'], COLOR_GRADES, rng);
      particleType = pickPreferred(['snow', 'dust', 'embers'], PARTICLES, rng);
      scale = pickPreferred(['major', 'dorian'], SCALES, rng);
      drumStyle = pickPreferred(['ambient-swell', 'synthwave'], DRUM_STYLES, rng);
      break;
    case 'action':
      colorGrade = pickPreferred(['teal-orange', 'crimson-dark'], COLOR_GRADES, rng);
      particleType = pickPreferred(['embers', 'sparks'], PARTICLES, rng);
      scale = pickPreferred(['minor', 'phrygian'], SCALES, rng);
      drumStyle = pickPreferred(['epic-taiko', 'tense-pulse'], DRUM_STYLES, rng);
      break;
    case 'noir':
      colorGrade = pickPreferred(['noir-bw', 'teal-orange', 'violet-dusk'], COLOR_GRADES, rng);
      particleType = pickPreferred(['rain', 'dust'], PARTICLES, rng);
      scale = pickPreferred(['minor', 'dorian'], SCALES, rng);
      drumStyle = pickPreferred(['tense-pulse', 'ambient-swell'], DRUM_STYLES, rng);
      break;
    default:
      colorGrade = pick(COLOR_GRADES, rng);
      particleType = pick(PARTICLES, rng);
      scale = pick(SCALES, rng);
      drumStyle = pick(DRUM_STYLES, rng);
  }

  const openingTag = pick(trailerCards.openingTags, rng);
  const tagline = pick(trailerCards.taglines, rng);
  const releaseLabel = pick(trailerCards.releaseLabels, rng);
  const leadActor = actors[0]?.toUpperCase() ?? '';
  const secondActor = actors[1]?.toUpperCase() ?? '';

  const scenes: TrailerSceneSpec[] = [
    {
      id: 0,
      startTime: 0.0,
      endTime: 1.85,
      variant: randInt(0, 999, rng),
      cameraMotion: pick(CAMERAS, rng),
      textTop: '',
      textMain: openingTag,
      textSub: '',
      isTitleReveal: false,
      flashOnEnter: false,
    },
    {
      id: 1,
      startTime: 1.85,
      endTime: 3.7,
      variant: randInt(0, 999, rng),
      cameraMotion: pick(CAMERAS, rng),
      textTop: trailerCards.starringPrefix,
      textMain: leadActor,
      textSub: secondActor,
      isTitleReveal: false,
      flashOnEnter: rng() > 0.35,
    },
    {
      id: 2,
      startTime: 3.7,
      endTime: 5.35,
      variant: randInt(0, 999, rng),
      cameraMotion: pick(CAMERAS, rng),
      textTop: '',
      textMain: tagline,
      textSub: '',
      isTitleReveal: false,
      flashOnEnter: true,
    },
    {
      id: 3,
      startTime: 5.35,
      endTime: 8.0,
      variant: randInt(0, 999, rng),
      cameraMotion: 'push-in',
      textTop: trailerCards.directedByPrefix + ' ' + leadActor,
      textMain: title.toUpperCase(),
      textSub: releaseLabel,
      isTitleReveal: true,
      flashOnEnter: true,
    },
  ];

  const rootNotes = [36, 38, 40, 41, 43, 45]; // C2 to A2
  const progressions = [
    [0, 5, 3, 4],
    [0, 3, 5, 4],
    [0, 6, 5, 4],
    [0, 2, 5, 4],
  ];

  const audio: TrailerAudioSpec = {
    bpm: randInt(88, 132, rng),
    rootMidi: pick(rootNotes, rng),
    scale,
    chordProgression: pick(progressions, rng),
    drumStyle,
    hasThunder: rng() > 0.2,
    hasRiser: true,
    impactTimes: [0.05, 1.85, 3.7, 5.35],
    seedValue: randInt(1, 999999, rng),
  };

  return {
    durationSec: 8.0,
    sceneTheme,
    colorGrade,
    titleStyle: pick(TITLE_STYLES, rng),
    titleAnimation: pick(TITLE_ANIMATIONS, rng),
    transitionStyle: pick(TRANSITIONS, rng),
    particleType,
    visualSeed,
    scenes,
    audio,
  };
}

export function generateMovieRecord(
  locale: LoadedLocale,
  userSeed: string,
  page: number,
  index: number,
  avgLikes: number,
  avgReviews: number,
): MovieRecord {
  const localeCode = locale.data.code;

  // Combine userSeed + page + index for core content (independent of likes & reviews)
  const coreRng = createStreamRng(userSeed, localeCode, 'page', page, 'idx', index, 'core');
  const coreFaker = locale.createFaker(deriveIntSeed(userSeed, localeCode, 'idx', index, 'faker'));

  const genreDef = pick(locale.data.genres, coreRng);
  const fakerLastName = coreFaker.person.lastName();
  const title = generateTitle(locale, fakerLastName, coreRng);

  const actorCount = randInt(2, 4, coreRng);
  const actors: string[] = [];
  for (let a = 0; a < actorCount; a++) {
    actors.push(coreFaker.person.fullName());
  }

  const year = randInt(1978, 2026, coreRng);
  const runtimeMinutes = randInt(86, 164, coreRng);
  const score = Math.round((5.8 + coreRng() * 3.7) * 10) / 10;

  const trailerVisualSeed = deriveIntSeed(userSeed, localeCode, 'idx', index, 'trailer');
  const trailer = buildTrailerSpec(
    locale,
    title,
    actors,
    genreDef.sceneTheme,
    coreRng,
    trailerVisualSeed,
  );

  // Independent Likes stream
  const likesRng = createStreamRng(userSeed, localeCode, 'idx', index, 'likes');
  const likes = sampleFractionalCount(avgLikes, likesRng);

  // Independent Reviews stream
  const reviewsRng = createStreamRng(userSeed, localeCode, 'idx', index, 'reviews');
  const reviewCount = sampleFractionalCount(avgReviews, reviewsRng);
  const reviews: ReviewRecord[] = [];

  for (let r = 0; r < reviewCount; r++) {
    const rRng = createStreamRng(userSeed, localeCode, 'idx', index, 'review', r);
    const rFaker = locale.createFaker(deriveIntSeed(userSeed, localeCode, 'idx', index, 'review', r));
    const template = pick(locale.data.reviewTemplates, rRng);
    const aspect = pick(locale.data.reviewAspects, rRng);
    const featuredActor = pick(actors, rRng);
    const reviewText = template
      .replace(/\{title\}/g, title)
      .replace(/\{genre\}/g, genreDef.label)
      .replace(/\{actor\}/g, featuredActor)
      .replace(/\{aspect\}/g, aspect);

    const reviewRating = randInt(6, 10, rRng);
    const reviewDate = rFaker.date.recent({ days: 365 }).toISOString().slice(0, 10);

    reviews.push({
      id: `${index}-rev-${r}`,
      author: rFaker.person.fullName(),
      rating: reviewRating,
      date: reviewDate,
      text: reviewText,
    });
  }

  return {
    index,
    title,
    actors,
    year,
    genre: genreDef.label,
    genreId: genreDef.id,
    runtimeMinutes,
    score,
    likes,
    reviews,
    trailer,
  };
}

export function generateMoviesPage(
  locale: LoadedLocale,
  userSeed: string,
  page: number,
  pageSize: number,
  avgLikes: number,
  avgReviews: number,
): MovieRecord[] {
  const safePage = Math.max(1, Math.floor(page));
  const safeSize = Math.max(1, Math.min(50, Math.floor(pageSize)));
  const startIdx = (safePage - 1) * safeSize + 1;

  const items: MovieRecord[] = [];
  for (let i = 0; i < safeSize; i++) {
    items.push(
      generateMovieRecord(locale, userSeed, safePage, startIdx + i, avgLikes, avgReviews),
    );
  }
  return items;
}
