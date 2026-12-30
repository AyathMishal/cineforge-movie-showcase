import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import type { MovieRecord } from '../types';
import { renderTrailerFrame } from '../engine/trailerRenderer';
import { MovieDetails } from './MovieDetails';

interface GalleryViewProps {
  items: MovieRecord[];
  onLoadMore: () => void;
  isLoading: boolean;
}

const CardThumbnail: React.FC<{ movie: MovieRecord }> = ({ movie }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderTrailerFrame(ctx, 480, 270, movie.trailer, 6.35);
  }, [movie.trailer]);

  return (
    <canvas
      ref={canvasRef}
      width={480}
      height={270}
      className="block w-full h-auto aspect-video object-cover bg-black"
    />
  );
};

export const GalleryView: React.FC<GalleryViewProps> = ({
  items,
  onLoadMore,
  isLoading,
}) => {
  const [expandedIndices, setExpandedIndices] = useState<Set<number>>(new Set());
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Reset expanded cards when first item changes (e.g., seed/locale reset)
  const firstKey = items[0]?.title ?? '';
  useEffect(() => {
    setExpandedIndices(new Set());
  }, [firstKey]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoading) {
          onLoadMore();
        }
      },
      { rootMargin: '300px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onLoadMore, isLoading]);

  const toggleCard = (index: number) => {
    setExpandedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((movie) => {
          const isExpanded = expandedIndices.has(movie.index);
          return (
            <article
              key={movie.index}
              className={`flex flex-col overflow-hidden rounded-xl border transition-all ${
                isExpanded
                  ? 'border-amber-500/50 bg-zinc-900/90 sm:col-span-2 lg:col-span-2 shadow-2xl shadow-amber-500/10'
                  : 'border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900/80'
              }`}
            >
              {/* Card Header / Freeze Frame (shown when collapsed) */}
              {!isExpanded && (
                <div className="relative cursor-pointer" onClick={() => toggleCard(movie.index)}>
                  <CardThumbnail movie={movie} />
                  <span className="absolute left-2.5 top-2.5 rounded-md bg-black/75 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-200 backdrop-blur-sm">
                    #{movie.index}
                  </span>
                  <span className="absolute right-2.5 top-2.5 rounded-md bg-amber-500/90 px-2 py-0.5 text-[11px] font-bold text-zinc-950">
                    {movie.year}
                  </span>
                </div>
              )}

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold leading-snug text-zinc-100">
                      {isExpanded && (
                        <span className="mr-2 font-mono text-xs text-amber-400">#{movie.index}</span>
                      )}
                      {movie.title}
                    </h2>
                    <span className="shrink-0 rounded border border-zinc-700/80 bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                      {movie.genre}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {movie.actors.join(', ')}
                  </p>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => toggleCard(movie.index)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-xs font-medium text-zinc-300 hover:border-amber-500/40 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        Hide Trailer, Likes & Reviews
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        Watch Trailer, Likes & Reviews
                      </>
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-4">
                    <MovieDetails movie={movie} compact />
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Infinite Scroll Sentinel */}
      <div ref={sentinelRef} className="flex items-center justify-center py-8">
        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
            Loading more movies...
          </div>
        )}
      </div>
    </div>
  );
};
