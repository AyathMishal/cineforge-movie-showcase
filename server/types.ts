export interface GenreDef {
  id: string;
  label: string;
  sceneTheme: string;
}

export interface LocaleData {
  code: string;
  name: string;
  flag: string;
  fakerLocale: string;
  genres: GenreDef[];
  titleTemplates: string[];
  words: {
    adjectives: string[];
    nouns: string[];
    abstracts: string[];
    places: string[];
    roles: string[];
    verbsIng: string[];
    numbers: string[];
    subtitles: string[];
  };
  trailerCards: {
    openingTags: string[];
    starringPrefix: string;
    directedByPrefix: string;
    taglines: string[];
    releaseLabels: string[];
  };
  reviewTemplates: string[];
  reviewAspects: string[];
}

export interface TrailerSceneSpec {
  id: number;
  startTime: number;
  endTime: number;
  variant: number;
  cameraMotion: 'push-in' | 'pull-back' | 'pan-left' | 'pan-right' | 'shake';
  textTop: string;
  textMain: string;
  textSub: string;
  isTitleReveal: boolean;
  flashOnEnter: boolean;
}

export interface TrailerAudioSpec {
  bpm: number;
  rootMidi: number;
  scale: 'minor' | 'phrygian' | 'major' | 'dorian';
  chordProgression: number[];
  drumStyle: 'epic-taiko' | 'synthwave' | 'tense-pulse' | 'ambient-swell';
  hasThunder: boolean;
  hasRiser: boolean;
  impactTimes: number[];
  seedValue: number;
}

export interface TrailerSpec {
  durationSec: number;
  sceneTheme: string;
  colorGrade: 'teal-orange' | 'cyber-neon' | 'noir-bw' | 'crimson-dark' | 'golden-hour' | 'emerald-cold' | 'violet-dusk';
  titleStyle: 'metallic-gold' | 'neon-glow' | 'cinematic-serif' | 'stencil-distressed' | 'chrome-3d' | 'minimal-wide';
  titleAnimation: 'zoom-slam' | 'letter-spread' | 'glitch-reveal' | 'light-sweep' | 'rise-fade';
  transitionStyle: 'flash-cut' | 'glitch-wipe' | 'cross-dissolve' | 'chromatic-slam';
  particleType: 'embers' | 'rain' | 'snow' | 'stars' | 'dust' | 'sparks';
  visualSeed: number;
  scenes: TrailerSceneSpec[];
  audio: TrailerAudioSpec;
}

export interface ReviewRecord {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
}

export interface MovieRecord {
  index: number;
  title: string;
  actors: string[];
  year: number;
  genre: string;
  genreId: string;
  runtimeMinutes: number;
  score: number;
  likes: number;
  reviews: ReviewRecord[];
  trailer: TrailerSpec;
}

export interface MoviesResponse {
  locale: string;
  seed: string;
  page: number;
  pageSize: number;
  avgLikes: number;
  avgReviews: number;
  items: MovieRecord[];
}
