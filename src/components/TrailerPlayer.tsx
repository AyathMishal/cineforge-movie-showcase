import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { TrailerSpec } from '../types';
import { renderTrailerFrame } from '../engine/trailerRenderer';
import { TrailerAudioEngine } from '../engine/trailerAudio';

interface TrailerPlayerProps {
  trailer: TrailerSpec;
  compact?: boolean;
}

const FREEZE_FRAME_TIME = 6.35; // Hero title reveal frame

export const TrailerPlayer: React.FC<TrailerPlayerProps> = ({ trailer, compact = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<TrailerAudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(FREEZE_FRAME_TIME);

  const width = compact ? 480 : 640;
  const height = compact ? 270 : 360;

  // Draw freeze frame whenever trailer changes or stopped
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(FREEZE_FRAME_TIME);
    if (audioRef.current) {
      audioRef.current.stop();
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderTrailerFrame(ctx, width, height, trailer, FREEZE_FRAME_TIME);
  }, [trailer, width, height]);

  // Cleanup audio & RAF on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioRef.current) audioRef.current.stop();
    };
  }, []);

  const stopPlayback = (resetToFreeze = true) => {
    setIsPlaying(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.stop();
    }
    if (resetToFreeze) {
      setCurrentTime(FREEZE_FRAME_TIME);
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        renderTrailerFrame(ctx, width, height, trailer, FREEZE_FRAME_TIME);
      }
    }
  };

  const startPlayback = () => {
    if (isPlaying) {
      stopPlayback(true);
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    if (!audioRef.current) {
      audioRef.current = new TrailerAudioEngine();
    }
    if (!isMuted) {
      audioRef.current.start(trailer.audio, trailer.durationSec);
    }

    setIsPlaying(true);
    const startTs = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      if (elapsed >= trailer.durationSec) {
        stopPlayback(true);
        return;
      }

      setCurrentTime(elapsed);
      renderTrailerFrame(ctx, width, height, trailer, elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted && audioRef.current) {
      audioRef.current.stop();
    }
  };

  const progressPct = isPlaying ? Math.min(100, (currentTime / trailer.durationSec) * 100) : 0;

  return (
    <div className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-black shadow-2xl">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block w-full h-auto aspect-video object-cover"
      />

      {/* Center Play / Pause overlay */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          startPlayback();
        }}
        aria-label={isPlaying ? 'Stop trailer' : 'Play trailer'}
        className={`absolute inset-0 flex items-center justify-center transition-opacity cursor-pointer ${
          isPlaying ? 'opacity-0 hover:opacity-100 bg-black/25' : 'bg-black/20 hover:bg-black/35'
        }`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/95 text-zinc-950 shadow-xl shadow-amber-500/30 transition-transform group-hover:scale-105">
          {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current ml-0.5" />}
        </div>
      </button>

      {/* Bottom controls */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 py-2 text-[11px] text-zinc-200">
        <div className="flex items-center gap-2">
          <span className="font-mono">
            {isPlaying ? `${currentTime.toFixed(1)}s / ${trailer.durationSec.toFixed(0)}s` : 'TRAILER PREVIEW'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {isPlaying && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stopPlayback(true);
              }}
              className="rounded p-1 hover:bg-white/15 transition-colors cursor-pointer"
              title="Reset to freeze frame"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleMute}
            className="rounded p-1 hover:bg-white/15 transition-colors cursor-pointer"
            title={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5 text-zinc-400" /> : <Volume2 className="h-3.5 w-3.5 text-amber-400" />}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {isPlaying && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-zinc-800">
          <div
            className="h-full bg-amber-500 transition-[width] duration-75"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </div>
  );
};
