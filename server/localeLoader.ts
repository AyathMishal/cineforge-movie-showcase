import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Faker, allLocales, en } from '@faker-js/faker';
import type { LocaleData } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const candidateDirs = [
  path.resolve(__dirname, '..', 'locales'),
  path.resolve(process.cwd(), 'locales'),
];
const LOCALES_DIR = candidateDirs.find((d) => fs.existsSync(d)) ?? candidateDirs[0];

export interface LoadedLocale {
  data: LocaleData;
  createFaker: (seed: number) => Faker;
}

const localeCache = new Map<string, LoadedLocale>();

function resolveFakerLocaleDef(fakerLocaleKey: string) {
  const key = fakerLocaleKey as keyof typeof allLocales;
  return allLocales[key] ?? en;
}

export function loadAllLocales(): Map<string, LoadedLocale> {
  localeCache.clear();
  if (!fs.existsSync(LOCALES_DIR)) {
    throw new Error(`Locales directory not found: ${LOCALES_DIR}`);
  }

  const files = fs.readdirSync(LOCALES_DIR).filter((f) => f.endsWith('.json')).sort();
  for (const file of files) {
    const raw = fs.readFileSync(path.join(LOCALES_DIR, file), 'utf-8');
    const data = JSON.parse(raw) as LocaleData;
    const fakerDef = resolveFakerLocaleDef(data.fakerLocale);

    localeCache.set(data.code, {
      data,
      createFaker: (seed: number) => {
        const instance = new Faker({ locale: [fakerDef, en] });
        instance.seed(seed);
        return instance;
      },
    });
  }

  return localeCache;
}

export function getLocale(code: string): LoadedLocale {
  if (localeCache.size === 0) {
    loadAllLocales();
  }
  const found = localeCache.get(code);
  if (found) return found;
  const first = localeCache.values().next().value;
  if (!first) {
    throw new Error('No locale files found in locales directory');
  }
  return first;
}

export function listLocales(): Array<{ code: string; name: string; flag: string }> {
  if (localeCache.size === 0) {
    loadAllLocales();
  }
  return Array.from(localeCache.values()).map(({ data }) => ({
    code: data.code,
    name: data.name,
    flag: data.flag,
  }));
}
