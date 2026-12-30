import { useCallback, useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Toolbar, type ViewMode } from './components/Toolbar';
import { TableView } from './components/TableView';
import { GalleryView } from './components/GalleryView';
import { ExportModal } from './components/ExportModal';
import { renderTrailerFrame } from './engine/trailerRenderer';
import type { LocaleInfo, MovieRecord, MoviesResponse } from './types';

const PAGE_SIZE = 20;

function generate48BitSeed(): string {
  // 48-bit random integer: 0 .. 2^48 - 1 (281,474,976,710,655)
  const arr = new Uint32Array(2);
  crypto.getRandomValues(arr);
  const high16 = arr[0] & 0xffff;
  const low32 = arr[1];
  const val = BigInt(high16) * BigInt(0x100000000) + BigInt(low32);
  return val.toString();
}

function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_').trim() || 'movie';
}

async function recordTrailerWebM(movie: MovieRecord): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unsupported');

  const stream = canvas.captureStream(30);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return new Promise<Blob>((resolve) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: 'video/webm' }));
    };

    recorder.start();
    const duration = movie.trailer.durationSec;
    const startTs = performance.now();

    const step = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      renderTrailerFrame(ctx, 640, 360, movie.trailer, Math.min(elapsed, duration));
      if (elapsed < duration) {
        requestAnimationFrame(step);
      } else {
        recorder.stop();
      }
    };
    requestAnimationFrame(step);
  });
}

export function App() {
  const [locales, setLocales] = useState<LocaleInfo[]>([
    { code: 'en_US', name: 'English (USA)', flag: '🇺🇸' },
  ]);
  const [locale, setLocale] = useState('en_US');
  const [seed, setSeed] = useState('174928374615283');
  const [avgLikes, setAvgLikes] = useState(0);
  const [avgReviews, setAvgReviews] = useState(1.5);
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  const [tablePage, setTablePage] = useState(1);
  const [tableItems, setTableItems] = useState<MovieRecord[]>([]);
  const [galleryItems, setGalleryItems] = useState<MovieRecord[]>([]);
  const [galleryPage, setGalleryPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [exportState, setExportState] = useState<{
    active: boolean;
    current: number;
    total: number;
    title: string;
  } | null>(null);
  const exportCancelledRef = useRef(false);

  // Fetch available locales on mount
  useEffect(() => {
    fetch('/api/locales')
      .then((r) => r.json())
      .then((data: { locales: LocaleInfo[] }) => {
        if (data.locales?.length) {
          setLocales(data.locales);
        }
      })
      .catch(() => {
        // fallback already set
      });
  }, []);

  const fetchPage = useCallback(
    async (
      targetPage: number,
      signal?: AbortSignal,
    ): Promise<MovieRecord[]> => {
      const params = new URLSearchParams({
        locale,
        seed: seed || '0',
        page: String(targetPage),
        pageSize: String(PAGE_SIZE),
        likes: String(avgLikes),
        reviews: String(avgReviews),
      });
      const res = await fetch(`/api/movies?${params.toString()}`, { signal });
      if (!res.ok) throw new Error('Failed to fetch movies');
      const data = (await res.json()) as MoviesResponse;
      return data.items;
    },
    [locale, seed, avgLikes, avgReviews],
  );

  // Reset to page 1 & top scroll whenever generation parameters change
  useEffect(() => {
    setTablePage(1);
    setGalleryPage(1);
    window.scrollTo({ top: 0 });
  }, [locale, seed, avgLikes, avgReviews]);

  // Fetch Table View data
  useEffect(() => {
    if (viewMode !== 'table') return;
    const ctrl = new AbortController();
    setIsLoading(true);
    fetchPage(tablePage, ctrl.signal)
      .then((items) => {
        setTableItems(items);
        setIsLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setIsLoading(false);
      });
    return () => ctrl.abort();
  }, [viewMode, tablePage, fetchPage]);

  // Fetch initial Gallery View batch when parameters or mode change
  useEffect(() => {
    if (viewMode !== 'gallery') return;
    const ctrl = new AbortController();
    setIsLoading(true);
    fetchPage(1, ctrl.signal)
      .then((items) => {
        setGalleryItems(items);
        setGalleryPage(1);
        setIsLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setIsLoading(false);
      });
    return () => ctrl.abort();
  }, [viewMode, fetchPage]);

  const handleLoadMoreGallery = useCallback(() => {
    if (isLoading) return;
    const nextPage = galleryPage + 1;
    setIsLoading(true);
    fetchPage(nextPage)
      .then((more) => {
        setGalleryItems((prev) => [...prev, ...more]);
        setGalleryPage(nextPage);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [galleryPage, isLoading, fetchPage]);

  const handleExportZip = async () => {
    if (!tableItems.length || exportState?.active) return;
    exportCancelledRef.current = false;
    const zip = new JSZip();

    for (let i = 0; i < tableItems.length; i++) {
      if (exportCancelledRef.current) {
        setExportState(null);
        return;
      }
      const movie = tableItems[i];
      setExportState({
        active: true,
        current: i + 1,
        total: tableItems.length,
        title: movie.title,
      });

      const blob = await recordTrailerWebM(movie);
      if (exportCancelledRef.current) {
        setExportState(null);
        return;
      }
      zip.file(`${sanitizeFilename(movie.title)}.webm`, blob);
    }

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cineforge-trailers-page-${tablePage}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    setExportState(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Toolbar
        locales={locales}
        locale={locale}
        onLocaleChange={setLocale}
        seed={seed}
        onSeedChange={setSeed}
        onRandomSeed={() => setSeed(generate48BitSeed())}
        avgLikes={avgLikes}
        onAvgLikesChange={setAvgLikes}
        avgReviews={avgReviews}
        onAvgReviewsChange={setAvgReviews}
        viewMode={viewMode}
        onViewModeChange={(m) => {
          setViewMode(m);
          window.scrollTo({ top: 0 });
        }}
        onExportZip={handleExportZip}
        isExporting={Boolean(exportState?.active)}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6">
        {viewMode === 'table' ? (
          <TableView
            items={tableItems}
            page={tablePage}
            onPageChange={(p) => {
              setTablePage(p);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            isLoading={isLoading}
          />
        ) : (
          <GalleryView
            items={galleryItems}
            onLoadMore={handleLoadMoreGallery}
            isLoading={isLoading}
          />
        )}
      </main>

      {exportState?.active && (
        <ExportModal
          current={exportState.current}
          total={exportState.total}
          currentTitle={exportState.title}
          onCancel={() => {
            exportCancelledRef.current = true;
            setExportState(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
