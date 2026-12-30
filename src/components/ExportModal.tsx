import React from 'react';
import { X, Film } from 'lucide-react';

interface ExportModalProps {
  current: number;
  total: number;
  currentTitle: string;
  onCancel: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  current,
  total,
  currentTitle,
  onCancel,
}) => {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Film className="h-5 w-5 text-amber-400" />
            <h2 className="text-sm font-bold text-zinc-100">Exporting Page Trailers (ZIP)</h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs text-zinc-400">
          Rendering WebM video trailers for the current Table View page...
        </p>

        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="truncate font-medium text-zinc-200 max-w-[260px]">{currentTitle}</span>
            <span className="font-mono text-amber-400">
              {current} / {total} ({pct}%)
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
