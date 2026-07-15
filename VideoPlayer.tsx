'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, GestureFeedbackType } from '@/types';
import { useVideoPlayer } from '@/hooks/useVideoPlayer';
import { useGestureDetector, GestureAction } from '@/hooks/useGestureDetector';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import GestureFeedback from './GestureFeedback';
import ProgressBar from './ProgressBar';
import BrightnessOverlay from './BrightnessOverlay';
import CommentPanel from './CommentPanel';
import ExitDialog from './ExitDialog';
import YouTubePlayer from './YouTubePlayer';

interface VideoPlayerProps {
  video: Video;
  onNext: () => void;
  onPrev: () => void;
  isActive: boolean;
  videoIndex?: number;
  videoTotal?: number;
}

export default function VideoPlayer({ video, onNext, onPrev, isActive, videoIndex = 0, videoTotal = 1 }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);

  const {
    state,
    play: html5Play,
    pause: html5Pause,
    togglePlay: html5TogglePlay,
    seek: html5Seek,
    skip: html5Skip,
    setVolume: html5SetVolume,
    toggleMute: html5ToggleMute,
    setSpeed: html5SetSpeed,
    setBrightness,
    toggleFullscreen,
    handleWheelVolume,
    updateState,
  } = useVideoPlayer(videoRef);

  const [feedback, setFeedback] = useState<GestureFeedbackType>(null);
  const [feedbackKey, setFeedbackKey] = useState(0);
  const [showControls, setShowControls] = useState(true); // start visible
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isYoutube = video.type === 'youtube';

  // ─── Unified play/pause/seek/skip/volume/speed ─────────────────────────────
  const play = useCallback(() => {
    if (isYoutube) {
      try { ytPlayerRef.current?.playVideo(); } catch (e) {}
      updateState({ playing: true });
    } else {
      html5Play();
    }
  }, [isYoutube, html5Play, updateState]);

  const pause = useCallback(() => {
    if (isYoutube) {
      try { ytPlayerRef.current?.pauseVideo(); } catch (e) {}
      updateState({ playing: false });
    } else {
      html5Pause();
    }
  }, [isYoutube, html5Pause, updateState]);

  const togglePlay = useCallback(() => {
    if (isYoutube) {
      if (state.playing) pause(); else play();
    } else {
      html5TogglePlay();
    }
  }, [isYoutube, state.playing, play, pause, html5TogglePlay]);

  const seek = useCallback((time: number) => {
    if (isYoutube) {
      const clamped = Math.max(0, Math.min(state.duration, time));
      try { ytPlayerRef.current?.seekTo(clamped, true); } catch (e) {}
      updateState({ currentTime: clamped });
    } else {
      html5Seek(time);
    }
  }, [isYoutube, state.duration, html5Seek, updateState]);

  const skip = useCallback((seconds: number) => {
    if (isYoutube) {
      const target = Math.max(0, Math.min(state.duration, state.currentTime + seconds));
      try { ytPlayerRef.current?.seekTo(target, true); } catch (e) {}
      updateState({ currentTime: target });
    } else {
      html5Skip(seconds);
    }
  }, [isYoutube, state.duration, state.currentTime, html5Skip, updateState]);

  const setVolume = useCallback((vol: number) => {
    const v = Math.max(0, Math.min(1, vol));
    if (isYoutube) {
      try { ytPlayerRef.current?.setVolume(v * 100); } catch (e) {}
      updateState({ volume: v, muted: v === 0 });
    } else {
      html5SetVolume(v);
    }
  }, [isYoutube, html5SetVolume, updateState]);

  const toggleMute = useCallback(() => {
    if (isYoutube) {
      if (state.muted) {
        try { ytPlayerRef.current?.unmute(); } catch (e) {}
        updateState({ muted: false });
      } else {
        try { ytPlayerRef.current?.mute(); } catch (e) {}
        updateState({ muted: true });
      }
    } else {
      html5ToggleMute();
    }
  }, [isYoutube, state.muted, html5ToggleMute, updateState]);

  const setSpeed = useCallback((rate: number) => {
    if (isYoutube) {
      try { ytPlayerRef.current?.setPlaybackRate(rate); } catch (e) {}
      updateState({ playbackRate: rate });
    } else {
      html5SetSpeed(rate);
    }
  }, [isYoutube, html5SetSpeed, updateState]);

  // ─── HTML5 auto-play on mount ──────────────────────────────────────────────
  // This runs once when the VideoPlayer component mounts for a given video.
  // We rely on the `autoPlay` + `muted` attributes, but call play() as insurance.
  useEffect(() => {
    if (isYoutube) {
      if (isActive) updateState({ playing: true });
      return;
    }
    const videoEl = videoRef.current;
    if (!videoEl || !isActive) return;

    // Give the browser a tick to attach to the DOM before trying to play
    const timer = setTimeout(() => {
      videoEl.muted = true;
      // Only call play() if not already playing (autoPlay may have started it)
      if (videoEl.paused) {
        videoEl.play().catch(() => {
          updateState({ playing: false });
        });
      }
    }, 100);

    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only runs once on mount — video changes cause full remount via key

  // ─── Mouse wheel → volume (desktop) ────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      handleWheelVolume(e);
    };
    container.addEventListener('wheel', handler, { passive: false });
    return () => container.removeEventListener('wheel', handler);
  }, [handleWheelVolume]);

  // ─── Auto-hide controls ─────────────────────────────────────────────────────
  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
  }, []);

  // Show controls for 3s on first load then auto-hide
  useEffect(() => {
    showControlsTemporarily();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Feedback ──────────────────────────────────────────────────────────────
  const triggerFeedback = useCallback((type: GestureFeedbackType) => {
    setFeedback(null);
    requestAnimationFrame(() => {
      setFeedback(type);
      setFeedbackKey(k => k + 1);
      setTimeout(() => setFeedback(null), 800);
    });
  }, []);

  // ─── Gesture handler ───────────────────────────────────────────────────────
  const handleGesture = useCallback((action: GestureAction) => {
    showControlsTemporarily();

    switch (action.type) {
      case 'single-tap':
        togglePlay();
        triggerFeedback(state.playing ? 'pause' : 'play');
        break;
      case 'double-tap':
        if (action.zone === 'right') { skip(10); triggerFeedback('forward'); }
        else if (action.zone === 'left') { skip(-10); triggerFeedback('backward'); }
        else { togglePlay(); triggerFeedback(state.playing ? 'pause' : 'play'); }
        break;
      case 'triple-tap':
        if (action.zone === 'center') { onNext(); triggerFeedback('next'); }
        else if (action.zone === 'left') { setCommentsOpen(true); triggerFeedback('comments'); }
        else if (action.zone === 'right') { setExitOpen(true); triggerFeedback('exit'); }
        break;
      case 'long-press-start':
        setSpeed(2); triggerFeedback('speed');
        break;
      case 'long-press-end':
        setSpeed(1); triggerFeedback(null);
        break;
      case 'swipe-up':
        if (action.zone === 'center') { setBrightness(state.brightness + 0.1); triggerFeedback('brightness-up'); }
        break;
      case 'swipe-down':
        if (action.zone === 'center') { setBrightness(state.brightness - 0.1); triggerFeedback('brightness-down'); }
        break;
      case 'swipe-left':
        onPrev(); triggerFeedback('prev');
        break;
      case 'swipe-right':
        onNext(); triggerFeedback('next');
        break;
      case 'pinch-out':
        toggleFullscreen(containerRef.current); triggerFeedback('fullscreen');
        break;
      case 'pinch-in':
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        break;
    }
  }, [state.playing, state.brightness, skip, togglePlay, setSpeed, setBrightness, toggleFullscreen, onNext, onPrev, triggerFeedback, showControlsTemporarily]);

  useGestureDetector(containerRef, { onGesture: handleGesture, disabled: commentsOpen || exitOpen });

  useKeyboardShortcuts({
    onTogglePlay: () => { togglePlay(); triggerFeedback(state.playing ? 'pause' : 'play'); },
    onSkipForward: () => { skip(10); triggerFeedback('forward'); },
    onSkipBackward: () => { skip(-10); triggerFeedback('backward'); },
    onNextVideo: () => { onNext(); triggerFeedback('next'); },
    onToggleComments: () => setCommentsOpen(v => !v),
    onToggleFullscreen: () => toggleFullscreen(containerRef.current),
    onToggleMute: () => toggleMute(),
    onExitFullscreen: () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); },
    disabled: commentsOpen || exitOpen,
  });

  const handleExit = useCallback(() => {
    setExitOpen(false);
    try { window.close(); } catch { /* ignore */ }
    setTimeout(() => { if (!window.closed) window.history.back(); }, 300);
  }, []);

  const likeCount = video.likes + (liked ? 1 : 0);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-black overflow-hidden select-none"
      onMouseMove={showControlsTemporarily}
      style={{ touchAction: 'none' }}
    >
      {/* ── VIDEO LAYER (z-0) ─────────────────────────────────────────── */}
      {isYoutube ? (
        <YouTubePlayer
          videoId={video.youtubeId || ''}
          isActive={isActive}
          playing={state.playing}
          muted={state.muted}
          volume={state.volume}
          playbackRate={state.playbackRate}
          currentTime={state.currentTime}
          onTimeUpdate={(time) => updateState({ currentTime: time })}
          onDurationChange={(duration) => updateState({ duration })}
          onLoadingChange={(loading) => updateState({ isLoading: loading })}
          onPlayingChange={(playing) => updateState({ playing })}
          playerRef={ytPlayerRef}
        />
      ) : (
        <video
          key={video.id}
          ref={videoRef}
          src={video.src}
          poster={video.poster}
          className="absolute inset-0 w-full h-full"
          style={{ objectFit: 'cover', zIndex: 0 }}
          playsInline
          muted
          autoPlay
          preload="auto"
          aria-label={video.title}
          onLoadStart={() => updateState({ isLoading: true })}
          onCanPlay={() => updateState({ isLoading: false })}
          onCanPlayThrough={() => updateState({ isLoading: false })}
          onPlaying={() => updateState({ playing: true, isLoading: false })}
          onPause={() => updateState({ playing: false })}
          onError={() => updateState({ isLoading: false })}
        />
      )}

      {/* ── BRIGHTNESS OVERLAY (z-10) ─────────────────────────────────── */}
      <BrightnessOverlay brightness={state.brightness} />

      {/* ── GRADIENT VIGNETTES (z-20) ─────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0" style={{ zIndex: 20 }}>
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/80 to-transparent" />
      </div>

      {/* ── GESTURE HIT ZONES (z-30, pointer-events enabled) ─────────── */}
      <div
        className="absolute inset-0 grid"
        style={{ zIndex: 30, gridTemplateColumns: '30% 40% 30%' }}
        aria-hidden="true"
      >
        <div data-zone="left" />
        <div data-zone="center" />
        <div data-zone="right" />
      </div>

      {/* ── LOADING SPINNER (z-40) ────────────────────────────────────── */}
      <AnimatePresence>
        {state.isLoading && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ zIndex: 40 }}
          >
            <div className="w-14 h-14 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── TOP BAR: Title + Counter + Mute (z-50) ─────────────────────── */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute top-0 left-0 right-0 px-5 pt-5 flex items-start justify-between"
            style={{ zIndex: 50 }}
          >
            <div className="flex items-start gap-3">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 text-white/60 text-xs font-mono tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    {videoIndex + 1} / {videoTotal}
                  </span>
                </div>
                <h1 className="text-white font-bold text-base leading-tight drop-shadow-lg">{video.title}</h1>
                <p className="text-white/70 text-sm drop-shadow">{video.author}</p>
              </div>
            </div>
            <button
              onClick={() => { toggleMute(); showControlsTemporarily(); }}
              className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white text-lg hover:bg-black/60 transition-colors"
              aria-label={state.muted ? 'Unmute' : 'Mute'}
            >
              {state.muted ? '🔇' : '🔊'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── RIGHT SIDEBAR ACTIONS (z-50, always visible) ─────────────── */}
      <div className="absolute right-4 bottom-32 flex flex-col items-center gap-5" style={{ zIndex: 50 }}>
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => setLiked(l => !l)} className="flex flex-col items-center gap-1" aria-label="Like video">
          <motion.span animate={liked ? { scale: [1, 1.4, 1] } : {}} transition={{ duration: 0.3 }} className="text-3xl">
            {liked ? '❤️' : '🤍'}
          </motion.span>
          <span className="text-white text-xs font-semibold drop-shadow">
            {likeCount > 999 ? `${(likeCount / 1000).toFixed(1)}K` : likeCount}
          </span>
        </motion.button>

        <motion.button whileTap={{ scale: 0.85 }} onClick={() => setCommentsOpen(true)} className="flex flex-col items-center gap-1" aria-label="Open comments">
          <span className="text-3xl">💬</span>
          <span className="text-white text-xs font-semibold drop-shadow">{video.comments.length}</span>
        </motion.button>

        <motion.button whileTap={{ scale: 0.85 }} onClick={onNext} className="flex flex-col items-center gap-1" aria-label="Next video">
          <span className="text-3xl">⏭</span>
          <span className="text-white text-xs font-semibold drop-shadow">Next</span>
        </motion.button>

        <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleFullscreen(containerRef.current)} className="flex flex-col items-center gap-1" aria-label="Toggle fullscreen">
          <span className="text-3xl">{state.isFullscreen ? '⊡' : '⛶'}</span>
          <span className="text-white text-xs font-semibold drop-shadow">Screen</span>
        </motion.button>
      </div>

      {/* ── BOTTOM INFO (z-50) ────────────────────────────────────────── */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-16 left-4 right-20"
            style={{ zIndex: 50 }}
          >
            <p className="text-white/80 text-sm leading-relaxed drop-shadow mb-1 line-clamp-2">{video.description}</p>
            {state.playbackRate !== 1 && (
              <span className="inline-flex items-center gap-1 bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold px-2 py-0.5 rounded-full">
                ⚡ {state.playbackRate}×
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── KEYBOARD SHORTCUTS (z-50, desktop only) ──────────────────── */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, delay: 0.1 }}
            className="absolute top-20 left-4 hidden md:block"
            style={{ zIndex: 50 }}
          >
            <div className="bg-black/40 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10 text-white/50 text-xs space-y-0.5">
              <div><kbd className="font-mono bg-white/10 px-1 rounded">Space</kbd> Play/Pause</div>
              <div><kbd className="font-mono bg-white/10 px-1 rounded">J</kbd>/<kbd className="font-mono bg-white/10 px-1 rounded">L</kbd> ±10s</div>
              <div><kbd className="font-mono bg-white/10 px-1 rounded">N</kbd> Next</div>
              <div><kbd className="font-mono bg-white/10 px-1 rounded">C</kbd> Comments</div>
              <div><kbd className="font-mono bg-white/10 px-1 rounded">M</kbd> Mute</div>
              <div><kbd className="font-mono bg-white/10 px-1 rounded">F</kbd> Fullscreen</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PROGRESS BAR (z-50, bottom) ───────────────────────────────── */}
      <div className="absolute bottom-0 left-0 right-0" style={{ zIndex: 50 }}>
        <ProgressBar
          currentTime={state.currentTime}
          duration={state.duration}
          buffered={state.buffered}
          visible={showControls || !state.playing}
          onSeek={seek}
        />
      </div>

      {/* ── GESTURE FEEDBACK (z-60) ───────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {feedback && <GestureFeedback key={feedbackKey} type={feedback} />}
      </AnimatePresence>

      {/* ── DIALOGS (z-70+) ───────────────────────────────────────────── */}
      <CommentPanel comments={video.comments} open={commentsOpen} onClose={() => setCommentsOpen(false)} />
      <ExitDialog open={exitOpen} onConfirm={handleExit} onCancel={() => setExitOpen(false)} />

    </div>
  );
}
