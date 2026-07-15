'use client';

import { useEffect } from 'react';

interface KeyboardShortcutHandlers {
  onTogglePlay: () => void;
  onSkipForward: () => void;
  onSkipBackward: () => void;
  onNextVideo: () => void;
  onToggleComments: () => void;
  onToggleFullscreen: () => void;
  onToggleMute: () => void;
  onExitFullscreen: () => void;
  disabled?: boolean;
}

export function useKeyboardShortcuts({
  onTogglePlay,
  onSkipForward,
  onSkipBackward,
  onNextVideo,
  onToggleComments,
  onToggleFullscreen,
  onToggleMute,
  onExitFullscreen,
  disabled = false,
}: KeyboardShortcutHandlers) {
  useEffect(() => {
    if (disabled) return;

    const handler = (e: KeyboardEvent) => {
      // Don't intercept when typing in inputs
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      switch (e.key) {
        case ' ':
        case 'k':
        case 'K':
          e.preventDefault();
          onTogglePlay();
          break;
        case 'ArrowRight':
        case 'l':
        case 'L':
          e.preventDefault();
          onSkipForward();
          break;
        case 'ArrowLeft':
        case 'j':
        case 'J':
          e.preventDefault();
          onSkipBackward();
          break;
        case 'n':
        case 'N':
          e.preventDefault();
          onNextVideo();
          break;
        case 'c':
        case 'C':
          e.preventDefault();
          onToggleComments();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          onToggleFullscreen();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          onToggleMute();
          break;
        case 'Escape':
          e.preventDefault();
          onExitFullscreen();
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [disabled, onTogglePlay, onSkipForward, onSkipBackward, onNextVideo, onToggleComments, onToggleFullscreen, onToggleMute, onExitFullscreen]);
}
