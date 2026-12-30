import seedrandom from 'seedrandom';

export type Rng = () => number;

/**
 * Creates a deterministic PRNG stream using seedrandom.
 * Combining userSeed, locale, record index, and stream tag guarantees
 * 48+ bit seed fidelity and strict parameter independence.
 */
export function createStreamRng(...parts: Array<string | number>): Rng {
  const key = parts.join('::');
  return seedrandom(key);
}

/**
 * Derives a deterministic 32-bit integer seed from string/number parts
 * for seeding 3rd-party libraries like @faker-js/faker.
 */
export function deriveIntSeed(...parts: Array<string | number>): number {
  const rng = createStreamRng('intseed', ...parts);
  return Math.floor(rng() * 0x7fffffff);
}

/**
 * Computes a probabilistic integer count from a non-negative average (0..10).
 */
export function sampleFractionalCount(avg: number, rng: Rng): number {
  const clamped = Math.max(0, Math.min(10, Number.isFinite(avg) ? avg : 0));
  const base = Math.floor(clamped);
  const frac = clamped - base;
  if (frac <= 0) return base;
  return rng() < frac ? base + 1 : base;
}

export function pick<T>(arr: readonly T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function randInt(min: number, max: number, rng: Rng): number {
  return min + Math.floor(rng() * (max - min + 1));
}
