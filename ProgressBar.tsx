'use client';

import { useRef, useCallback, useEffect } from 'react';

interface ProgressBarProps {
  currentTime: number;
  duration: number;
  buffered: number;
  visible: boolean;
  onSeek: (time: number) => void;
}

function formatTime(s: number): string {
  if (!isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export default function ProgressBar({ currentTime, duration, buffered, visible, onSeek }: ProgressBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const seekFromEvent = useCallback((clientX: number) => {
    const bar = barRef.current;
    if (!bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(pct * duration);
  }, [duration, onSeek]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
    isDragging.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    seekFromEvent(e.clientX);
  }, [seekFromEvent]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging.current) return;
    e.stopPropagation();
    seekFromEvent(e.clientX);
  }, [seekFromEvent]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
    isDragging.current = false;
  }, []);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferPct = duration > 0 ? (buffered / duration) * 100 : 0;

  return (
    <div
      className={`absolute bottom-0 left-0 right-0 z-30 px-4 pb-4 transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    >
      {/* Time labels */}
      <div className="flex justify-between text-white/80 text-xs font-mono mb-2 px-1 drop-shadow">
        <span>{formatTime(currentTime)}</span>
        <span>-{formatTime(duration - currentTime)}</span>
      </div>

      {/* Progress track */}
      <div
        ref={barRef}
        className="relative h-1 rounded-full bg-white/20 cursor-pointer group"
        style={{ touchAction: 'none' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        role="slider"
        aria-label="Video progress"
        aria-valuenow={Math.round(currentTime)}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
      >
        {/* Buffered */}
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-white/30 transition-all duration-200"
          style={{ width: `${bufferPct}%` }}
        />
        {/* Progress */}
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-500 transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
        {/* Thumb */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150"
          style={{ left: `${progress}%` }}
        />
      </div>
    </div>
  );
}
