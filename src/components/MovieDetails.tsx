import React from 'react';
import { Heart, MessageSquare, Star, Clock, Calendar, Film } from 'lucide-react';
import type { MovieRecord } from '../types';
import { TrailerPlayer } from './TrailerPlayer';

interface MovieDetailsProps {
  movie: MovieRecord;
  compact?: boolean;
}

export const MovieDetails: React.FC<MovieDetailsProps> = ({ movie, compact = false }) => {
  return (
    <div
      className={`grid gap-5 ${
        compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
      } rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-4`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Left: Trailer Freeze Frame + Player & Stats */}
      <div className={compact ? '' : 'lg:col-span-6 space-y-3'}>
        <TrailerPlayer trailer={movie.trailer} compact={compact} />

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-300">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 font-medium text-rose-300 border border-rose-500/30">
            <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
            {movie.likes} {movie.likes === 1 ? 'Like' : 'Likes'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-medium text-amber-300 border border-amber-500/30">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {movie.score.toFixed(1)} / 10
          </span>
          <span className="inline-flex items-center gap-1.5 text-zinc-400">
            <Clock className="h-3.5 w-3.5" />
            {movie.runtimeMinutes} min
          </span>
          <span className="inline-flex items-center gap-1.5 text-zinc-400">
            <Calendar className="h-3.5 w-3.5" />
            {movie.year}
          </span>
          <span className="inline-flex items-center gap-1.5 text-zinc-400">
            <Film className="h-3.5 w-3.5" />
            {movie.genre}
          </span>
        </div>
      </div>

      {/* Right: Reviews */}
      <div className={`${compact ? '' : 'lg:col-span-6'} flex flex-col`}>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
            Audience Reviews ({movie.reviews.length})
          </h3>
        </div>

        {movie.reviews.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-zinc-800 bg-zinc-950/40 p-6 text-xs text-zinc-500">
            No reviews generated for this title. Increase Reviews in the toolbar to add reviews.
          </div>
        ) : (
          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {movie.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-3 text-xs"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-semibold text-zinc-200">{rev.author}</span>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                      <Star className="h-3 w-3 fill-amber-400" />
                      {rev.rating}/10
                    </span>
                    <span className="font-mono">{rev.date}</span>
                  </div>
                </div>
                <p className="leading-relaxed text-zinc-300">{rev.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
