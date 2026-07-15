'use client';

import { useEffect, useRef, useState } from 'react';

interface YouTubePlayerProps {
  videoId: string;
  isActive: boolean;
  playing: boolean;
  muted: boolean;
  volume: number;
  playbackRate: number;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onLoadingChange: (loading: boolean) => void;
  onPlayingChange: (playing: boolean) => void;
  playerRef: React.MutableRefObject<any>;
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

export default function YouTubePlayer({
  videoId,
  isActive,
  playing,
  muted,
  volume,
  playbackRate,
  onTimeUpdate,
  onDurationChange,
  onLoadingChange,
  onPlayingChange,
  playerRef,
}: YouTubePlayerProps) {
  const containerId = `yt-player-${videoId}`;
  const localPlayerRef = useRef<any>(null);
  const timeUpdateInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const [apiReady, setApiReady] = useState(false);

  // Load YouTube script
  useEffect(() => {
    if (window.YT) {
      setApiReady(true);
      return;
    }

    if (!document.getElementById('youtube-sdk')) {
      const tag = document.createElement('script');
      tag.id = 'youtube-sdk';
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousCallback) previousCallback();
      setApiReady(true);
    };

    return () => {
      // Keep it loaded globally, do not remove script
    };
  }, []);

  // Initialize player when api is ready and active
  useEffect(() => {
    if (!apiReady || !isActive) return;

    let isDestroyed = false;

    const createPlayer = () => {
      if (isDestroyed) return;
      onLoadingChange(true);
      const player = new window.YT.Player(containerId, {
        videoId: videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          iv_load_policy: 3,
          mute: 1, // Start muted per browser policy
          playsinline: 1,
        },
        events: {
          onReady: (event: any) => {
            if (isDestroyed) return;
            localPlayerRef.current = event.target;
            playerRef.current = event.target;
            onDurationChange(event.target.getDuration());
            event.target.setVolume(volume * 100);
            if (muted) event.target.mute();
            else event.target.unmute();
            event.target.setPlaybackRate(playbackRate);
            event.target.playVideo();
          },
          onStateChange: (event: any) => {
            if (isDestroyed) return;
            // State: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
            const state = event.data;
            if (state === 1) {
              onPlayingChange(true);
              onLoadingChange(false);
              // Update duration (live streams may not have duration until playing)
              try {
                const dur = event.target.getDuration();
                if (dur > 0) onDurationChange(dur);
              } catch (e) {}
            } else if (state === 2) {
              onPlayingChange(false);
              onLoadingChange(false);
            } else if (state === 3) {
              onLoadingChange(true);
            } else if (state === 0) {
              onPlayingChange(false);
            } else if (state === -1) {
              // Unstarted — try to play
              try { event.target.playVideo(); } catch(e) {}
            }
          },
        },
      });
    };

    // Give a short delay to ensure DOM element exists
    const timer = setTimeout(createPlayer, 100);

    return () => {
      isDestroyed = true;
      clearTimeout(timer);
      if (localPlayerRef.current) {
        try {
          localPlayerRef.current.destroy();
        } catch (e) {
          // ignore
        }
        localPlayerRef.current = null;
        playerRef.current = null;
      }
    };
  }, [apiReady, isActive, videoId, containerId, onDurationChange, onLoadingChange, onPlayingChange, playerRef]);

  // Sync state (playing, mute, volume, rate)
  useEffect(() => {
    const player = localPlayerRef.current;
    if (!player) return;

    try {
      if (playing) {
        player.playVideo();
      } else {
        player.pauseVideo();
      }
    } catch (e) {}
  }, [playing]);

  useEffect(() => {
    const player = localPlayerRef.current;
    if (!player) return;
    try {
      if (muted) player.mute();
      else player.unmute();
    } catch (e) {}
  }, [muted]);

  useEffect(() => {
    const player = localPlayerRef.current;
    if (!player) return;
    try {
      player.setVolume(volume * 100);
    } catch (e) {}
  }, [volume]);

  useEffect(() => {
    const player = localPlayerRef.current;
    if (!player) return;
    try {
      player.setPlaybackRate(playbackRate);
    } catch (e) {}
  }, [playbackRate]);

  // Timer to sync current playback progress time
  useEffect(() => {
    if (!playing || !isActive) {
      if (timeUpdateInterval.current) {
        clearInterval(timeUpdateInterval.current);
        timeUpdateInterval.current = null;
      }
      return;
    }

    timeUpdateInterval.current = setInterval(() => {
      const player = localPlayerRef.current;
      if (player && typeof player.getCurrentTime === 'function') {
        try {
          onTimeUpdate(player.getCurrentTime());
        } catch (e) {}
      }
    }, 250);

    return () => {
      if (timeUpdateInterval.current) {
        clearInterval(timeUpdateInterval.current);
        timeUpdateInterval.current = null;
      }
    };
  }, [playing, isActive, onTimeUpdate]);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden bg-black flex items-center justify-center">
      {/* Container where YT player will replace */}
      <div
        id={containerId}
        className="w-[100vw] h-[56.25vw] min-h-[100vh] min-w-[177.77vh] object-cover"
        style={{ pointerEvents: 'none' }}
      />
    </div>
  );
}
