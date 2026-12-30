import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ChevronLeft, ChevronsLeft } from 'lucide-react';
import type { MovieRecord } from '../types';
import { MovieDetails } from './MovieDetails';

interface TableViewProps {
  items: MovieRecord[];
  page: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}

export const TableView: React.FC<TableViewProps> = ({
  items,
  page,
  onPageChange,
  isLoading,
}) => {
  const [expandedIndices, setExpandedIndices] = useState<Set<number>>(new Set());

  const toggleRow = (index: number) => {
    setExpandedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  // Build visible page numbers around current page (no upper limit)
  const pageNumbers: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.max(5, page + 2);
  for (let p = start; p <= end; p++) {
    pageNumbers.push(p);
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-zinc-800/90 bg-zinc-900/40 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/90 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <th className="w-12 px-4 py-3.5 text-center">#</th>
                <th className="px-4 py-3.5">Title</th>
                <th className="px-4 py-3.5">Actors</th>
                <th className="w-24 px-4 py-3.5">Year</th>
                <th className="w-40 px-4 py-3.5">Genre</th>
                <th className="w-12 px-4 py-3.5 text-right" aria-label="Expand" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {items.map((movie) => {
                const isExpanded = expandedIndices.has(movie.index);
                return (
                  <React.Fragment key={movie.index}>
                    <tr
                      onClick={() => toggleRow(movie.index)}
                      className={`cursor-pointer transition-colors ${
                        isExpanded
                          ? 'bg-amber-500/10 text-zinc-100'
                          : 'hover:bg-zinc-800/50 text-zinc-200'
                      }`}
                    >
                      <td className="px-4 py-3.5 text-center font-mono text-xs text-zinc-400">
                        {movie.index}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-zinc-100">
                        {movie.title}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-300">
                        {movie.actors.join(', ')}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-zinc-300">
                        {movie.year}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-md border border-zinc-700/80 bg-zinc-800/80 px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                          {movie.genre}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right text-zinc-400">
                        {isExpanded ? (
                          <ChevronDown className="ml-auto h-4 w-4 text-amber-400" />
                        ) : (
                          <ChevronRight className="ml-auto h-4 w-4" />
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-zinc-950/70">
                        <td colSpan={6} className="p-4">
                          <MovieDetails movie={movie} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}

              {items.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-zinc-500">
                    No movies generated.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-4 py-3 text-xs">
        <div className="text-zinc-400">
          Page <span className="font-mono font-semibold text-zinc-100">{page}</span>
          {items.length > 0 && (
            <span className="ml-2 text-zinc-500">
              (Records #{items[0].index} – #{items[items.length - 1].index})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1 || isLoading}
            onClick={() => onPageChange(1)}
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            title="First page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={page <= 1 || isLoading}
            onClick={() => onPageChange(page - 1)}
            className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>

          {pageNumbers.map((p) => (
            <button
              key={p}
              type="button"
              disabled={isLoading}
              onClick={() => onPageChange(p)}
              className={`min-w-8 rounded-lg px-2.5 py-1.5 font-mono transition-colors cursor-pointer ${
                p === page
                  ? 'bg-amber-500 font-bold text-zinc-950'
                  : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onPageChange(page + 1)}
            className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
