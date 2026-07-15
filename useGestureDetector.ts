'use client';

import { useRef, useCallback, useEffect } from 'react';
import { GestureZone } from '@/types';

export type GestureAction =
  | { type: 'single-tap'; zone: GestureZone }
  | { type: 'double-tap'; zone: GestureZone }
  | { type: 'triple-tap'; zone: GestureZone }
  | { type: 'long-press-start' }
  | { type: 'long-press-end' }
  | { type: 'swipe-up'; zone: GestureZone }
  | { type: 'swipe-down'; zone: GestureZone }
  | { type: 'swipe-left' }
  | { type: 'swipe-right' }
  | { type: 'pinch-in' }
  | { type: 'pinch-out' };

interface GestureDetectorOptions {
  onGesture: (action: GestureAction) => void;
  disabled?: boolean;
}

const TAP_INTERVAL = 300;
const TAP_TOLERANCE = 20;
const LONG_PRESS_DURATION = 500;
const SWIPE_THRESHOLD = 50;
const PINCH_THRESHOLD = 50;

function getZone(x: number, containerWidth: number): GestureZone {
  const pct = x / containerWidth;
  if (pct < 0.3) return 'left';
  if (pct < 0.7) return 'center';
  return 'right';
}

export function useGestureDetector(
  containerRef: React.RefObject<HTMLElement | null>,
  { onGesture, disabled = false }: GestureDetectorOptions
) {
  const tapCount = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tapStartPos = useRef({ x: 0, y: 0 });
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressActive = useRef(false);
  const pointerDownPos = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const pointerDownTime = useRef(0);

  // Pinch
  const touches = useRef<{ id: number; x: number; y: number }[]>([]);
  const initialPinchDist = useRef(0);

  const clearTapTimer = useCallback(() => {
    if (tapTimer.current) clearTimeout(tapTimer.current);
    tapTimer.current = null;
  }, []);

  const clearLongPress = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTimer.current = null;
  }, []);

  const handlePointerDown = useCallback((e: PointerEvent) => {
    if (disabled) return;
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
    pointerDownTime.current = Date.now();
    isDragging.current = false;

    // Long press
    clearLongPress();
    longPressActive.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressActive.current = true;
      onGesture({ type: 'long-press-start' });
    }, LONG_PRESS_DURATION);
  }, [disabled, clearLongPress, onGesture]);

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (disabled) return;
    const dx = e.clientX - pointerDownPos.current.x;
    const dy = e.clientY - pointerDownPos.current.y;
    if (Math.sqrt(dx * dx + dy * dy) > TAP_TOLERANCE) {
      isDragging.current = true;
      clearLongPress();
    }
  }, [disabled, clearLongPress]);

  const handlePointerUp = useCallback((e: PointerEvent) => {
    if (disabled) return;
    clearLongPress();

    if (longPressActive.current) {
      longPressActive.current = false;
      onGesture({ type: 'long-press-end' });
      return;
    }

    const dx = e.clientX - pointerDownPos.current.x;
    const dy = e.clientY - pointerDownPos.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const elapsed = Date.now() - pointerDownTime.current;

    // Detect swipe (must happen quickly enough)
    if (dist > SWIPE_THRESHOLD && elapsed < 400) {
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      const container = containerRef.current;
      const zone = container ? getZone(e.clientX, container.getBoundingClientRect().width) : 'center';

      if (absDx > absDy) {
        // Horizontal swipe
        if (dx < 0) onGesture({ type: 'swipe-left' });
        else onGesture({ type: 'swipe-right' });
      } else {
        // Vertical swipe
        if (dy < 0) onGesture({ type: 'swipe-up', zone });
        else onGesture({ type: 'swipe-down', zone });
      }
      clearTapTimer();
      tapCount.current = 0;
      return;
    }

    if (isDragging.current) return;

    // Tap detection
    const container = containerRef.current;
    const zone = container ? getZone(e.clientX, container.getBoundingClientRect().width) : 'center';

    tapCount.current += 1;
    tapStartPos.current = { x: e.clientX, y: e.clientY };

    clearTapTimer();
    tapTimer.current = setTimeout(() => {
      const count = tapCount.current;
      tapCount.current = 0;
      if (count === 1) onGesture({ type: 'single-tap', zone });
      else if (count === 2) onGesture({ type: 'double-tap', zone });
      else if (count >= 3) onGesture({ type: 'triple-tap', zone });
    }, TAP_INTERVAL);
  }, [disabled, clearLongPress, clearTapTimer, containerRef, onGesture]);

  // Pinch via touch events
  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (disabled) return;
    touches.current = Array.from(e.touches).map(t => ({ id: t.identifier, x: t.clientX, y: t.clientY }));
    if (touches.current.length === 2) {
      const [a, b] = touches.current;
      initialPinchDist.current = Math.hypot(b.x - a.x, b.y - a.y);
    }
  }, [disabled]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (disabled || e.touches.length !== 2) return;
    const a = e.touches[0];
    const b = e.touches[1];
    const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
    const delta = dist - initialPinchDist.current;
    if (Math.abs(delta) > PINCH_THRESHOLD) {
      if (delta > 0) onGesture({ type: 'pinch-out' });
      else onGesture({ type: 'pinch-in' });
      initialPinchDist.current = dist;
    }
  }, [disabled, onGesture]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.addEventListener('pointerdown', handlePointerDown);
    el.addEventListener('pointermove', handlePointerMove);
    el.addEventListener('pointerup', handlePointerUp);
    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      el.removeEventListener('pointerdown', handlePointerDown);
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerup', handlePointerUp);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
    };
  }, [containerRef, handlePointerDown, handlePointerMove, handlePointerUp, handleTouchStart, handleTouchMove]);
}
