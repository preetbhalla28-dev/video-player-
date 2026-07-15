'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { PlayerState } from '@/types';

const INITIAL_STATE: PlayerState = {
  playing: false,
  muted: true,
  volume: 1,
  currentTime: 0,
  duration: 0,
  buffered: 0,
  playbackRate: 1,
  brightness: 1,
  isFullscreen: false,
  isLoading: false,
};

export function useVideoPlayer(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const [state, setState] = useState<PlayerState>(INITIAL_STATE);
  const hasInteracted = useRef(false);

  const updateState = useCallback((patch: Partial<PlayerState>) => {
    setState(prev => ({ ...prev, ...patch }));
  }, []);

  // Sync events from video element
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => updateState({ playing: true });
    const onPause = () => updateState({ playing: false });
    const onEnded = () => updateState({ playing: false });
    const onWaiting = () => updateState({ isLoading: true });
    const onCanPlay = () => updateState({ isLoading: false });
    const onTimeUpdate = () => {
      updateState({ currentTime: video.currentTime });
      if (video.buffered.length > 0) {
        updateState({ buffered: video.buffered.end(video.buffered.length - 1) });
      }
    };
    const onDurationChange = () => updateState({ duration: video.duration });
    const onVolumeChange = () => updateState({ volume: video.volume, muted: video.muted });
    const onRateChange = () => updateState({ playbackRate: video.playbackRate });

    const onFullscreenChange = () => {
      updateState({ isFullscreen: !!document.fullscreenElement });
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onEnded);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('canplaythrough', onCanPlay);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('durationchange', onDurationChange);
    video.addEventListener('volumechange', onVolumeChange);
    video.addEventListener('ratechange', onRateChange);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('canplaythrough', onCanPlay);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('durationchange', onDurationChange);
      video.removeEventListener('volumechange', onVolumeChange);
      video.removeEventListener('ratechange', onRateChange);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [videoRef, updateState]);

  const play = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!hasInteracted.current) {
      video.muted = false;
      hasInteracted.current = true;
    }
    video.play().catch(() => {});
  }, [videoRef]);

  const pause = useCallback(() => {
    videoRef.current?.pause();
  }, [videoRef]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) play();
    else pause();
  }, [videoRef, play, pause]);

  const seek = useCallback((time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(time, video.duration || 0));
  }, [videoRef]);

  const skip = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    seek(video.currentTime + seconds);
  }, [videoRef, seek]);

  const setVolume = useCallback((vol: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.max(0, Math.min(1, vol));
    video.muted = vol === 0;
  }, [videoRef]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
  }, [videoRef]);

  const setSpeed = useCallback((rate: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = rate;
  }, [videoRef]);

  const setBrightness = useCallback((brightness: number) => {
    updateState({ brightness: Math.max(0.1, Math.min(1, brightness)) });
  }, [updateState]);

  const toggleFullscreen = useCallback(async (container: HTMLElement | null) => {
    if (!container) return;
    if (!document.fullscreenElement) {
      await container.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  }, []);

  const handleWheelVolume = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    setVolume((videoRef.current?.volume ?? 1) + delta);
  }, [videoRef, setVolume]);

  return { state, play, pause, togglePlay, seek, skip, setVolume, toggleMute, setSpeed, setBrightness, toggleFullscreen, handleWheelVolume, updateState };
}
