import React from 'react';
import {
  Shuffle,
  Table2,
  LayoutGrid,
  Download,
  Globe,
  Heart,
  MessageSquare,
  Hash,
  Film,
} from 'lucide-react';
import type { LocaleInfo } from '../types';

export type ViewMode = 'table' | 'gallery';

interface ToolbarProps {
  locales: LocaleInfo[];
  locale: string;
  onLocaleChange: (locale: string) => void;
  seed: string;
  onSeedChange: (seed: string) => void;
  onRandomSeed: () => void;
  avgLikes: number;
  onAvgLikesChange: (val: number) => void;
  avgReviews: number;
  onAvgReviewsChange: (val: number) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onExportZip?: () => void;
  isExporting?: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  locales,
  locale,
  onLocaleChange,
  seed,
  onSeedChange,
  onRandomSeed,
  avgLikes,
  onAvgLikesChange,
  avgReviews,
  onAvgReviewsChange,
  viewMode,
  onViewModeChange,
  onExportZip,
  isExporting,
}) => {
  const clamp0to10 = (v: number) => {
    if (!Number.isFinite(v)) return 0;
    return Math.max(0, Math.min(10, Math.round(v * 10) / 10));
  };

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-zinc-950 shadow-lg shadow-amber-500/20">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-zinc-100">CineForge</h1>
            <p className="text-[11px] text-zinc-400">Movie Store Showcase</p>
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Region / Language */}
          <label className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5 text-xs">
            <Globe className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="text-zinc-400 hidden sm:inline">Region</span>
            <select
              value={locale}
              onChange={(e) => onLocaleChange(e.target.value)}
              className="bg-transparent font-medium text-zinc-100 outline-none cursor-pointer"
              aria-label="Region and Language"
            >
              {locales.map((loc) => (
                <option key={loc.code} value={loc.code} className="bg-zinc-900 text-zinc-100">
                  {loc.flag} {loc.name}
                </option>
              ))}
            </select>
          </label>

          {/* Seed (48-bit+) */}
          <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5 text-xs">
            <Hash className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="text-zinc-400 hidden sm:inline">Seed</span>
            <input
              type="text"
              value={seed}
              onChange={(e) => onSeedChange(e.target.value)}
              placeholder="48-bit seed..."
              className="w-32 sm:w-36 bg-transparent font-mono text-xs text-zinc-100 outline-none"
              aria-label="Seed"
            />
            <button
              type="button"
              onClick={onRandomSeed}
              title="Generate random 48-bit seed"
              className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-amber-400 transition-colors cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Likes per movie */}
          <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5 text-xs">
            <Heart className="h-3.5 w-3.5 text-rose-400 shrink-0" />
            <span className="text-zinc-400">Likes</span>
            <input
              type="range"
              min={0}
              max={10}
              step={0.1}
              value={avgLikes}
              onChange={(e) => onAvgLikesChange(clamp0to10(parseFloat(e.target.value)))}
              className="w-20 accent-rose-500 cursor-pointer"
              aria-label="Average Likes Slider"
            />
            <input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={avgLikes}
              onChange={(e) => onAvgLikesChange(clamp0to10(parseFloat(e.target.value)))}
              className="w-12 rounded bg-zinc-950 px-1.5 py-0.5 text-center font-mono text-xs text-zinc-100 border border-zinc-800 outline-none focus:border-rose-500"
              aria-label="Average Likes Input"
            />
          </div>

          {/* Reviews per movie */}
          <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5 text-xs">
            <MessageSquare className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            <span className="text-zinc-400">Reviews</span>
            <input
              type="range"
              min={0}
              max={10}
              step={0.1}
              value={avgReviews}
              onChange={(e) => onAvgReviewsChange(clamp0to10(parseFloat(e.target.value)))}
              className="w-20 accent-sky-500 cursor-pointer"
              aria-label="Average Reviews Slider"
            />
            <input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={avgReviews}
              onChange={(e) => onAvgReviewsChange(clamp0to10(parseFloat(e.target.value)))}
              className="w-12 rounded bg-zinc-950 px-1.5 py-0.5 text-center font-mono text-xs text-zinc-100 border border-zinc-800 outline-none focus:border-sky-500"
              aria-label="Average Reviews Input"
            />
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900/90 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-amber-500 text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('gallery')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                viewMode === 'gallery'
                  ? 'bg-amber-500 text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Gallery</span>
            </button>
          </div>

          {/* Optional Export ZIP in Table View */}
          {viewMode === 'table' && onExportZip && (
            <button
              type="button"
              onClick={onExportZip}
              disabled={isExporting}
              className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-50 transition-colors cursor-pointer"
              title="Export trailers on current page as ZIP"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isExporting ? 'Exporting...' : 'Export ZIP'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
