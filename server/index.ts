import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getLocale, listLocales, loadAllLocales } from './localeLoader.js';
import { generateMoviesPage } from './generator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

// Load external locale datasets on startup
loadAllLocales();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', locales: listLocales().length });
});

app.get('/api/locales', (_req, res) => {
  // Re-discover locales dynamically so adding/removing JSON files requires no code change
  loadAllLocales();
  res.json({ locales: listLocales() });
});

app.get('/api/movies', (req, res) => {
  const localeCode = String(req.query.locale ?? 'en_US');
  const seed = String(req.query.seed ?? '42');
  const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
  const pageSize = Math.max(1, Math.min(50, Number.parseInt(String(req.query.pageSize ?? '20'), 10) || 20));

  const rawLikes = Number.parseFloat(String(req.query.likes ?? '0'));
  const avgLikes = Number.isFinite(rawLikes) ? Math.max(0, Math.min(10, rawLikes)) : 0;

  const rawReviews = Number.parseFloat(String(req.query.reviews ?? '0'));
  const avgReviews = Number.isFinite(rawReviews) ? Math.max(0, Math.min(10, rawReviews)) : 0;

  const locale = getLocale(localeCode);
  const items = generateMoviesPage(locale, seed, page, pageSize, avgLikes, avgReviews);

  res.json({
    locale: locale.data.code,
    seed,
    page,
    pageSize,
    avgLikes,
    avgReviews,
    items,
  });
});

// Serve built frontend in production
const distPath = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

export { app };

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`CineForge server running on http://localhost:${PORT}`);
  });
}
