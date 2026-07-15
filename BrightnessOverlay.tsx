'use client';

interface BrightnessOverlayProps {
  brightness: number; // 0.1 to 1
}

export default function BrightnessOverlay({ brightness }: BrightnessOverlayProps) {
  // brightness=1 → no overlay. brightness=0.1 → very dark overlay
  const opacity = Math.max(0, (1 - brightness) * 0.85);

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 bg-black transition-none"
      style={{ opacity }}
      aria-hidden="true"
    />
  );
}
