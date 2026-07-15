export interface Video {
  id: string;
  src: string;
  type?: 'html5' | 'youtube';
  youtubeId?: string;
  poster: string;
  title: string;
  author: string;
  description: string;
  likes: number;
  comments: Comment[];
}

export interface Comment {
  id: string;
  user: string;
  avatar: string;
  text: string;
  likes: number;
  time: string;
  replies?: Comment[];
  pinned?: boolean;
}

export type GestureZone = 'left' | 'center' | 'right';

export type GestureFeedbackType =
  | 'play'
  | 'pause'
  | 'forward'
  | 'backward'
  | 'next'
  | 'prev'
  | 'comments'
  | 'exit'
  | 'speed'
  | 'brightness-up'
  | 'brightness-down'
  | 'fullscreen'
  | null;

export interface PlayerState {
  playing: boolean;
  muted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  buffered: number;
  playbackRate: number;
  brightness: number;
  isFullscreen: boolean;
  isLoading: boolean;
}
