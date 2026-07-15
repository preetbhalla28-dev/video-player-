'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { GestureFeedbackType } from '@/types';

interface GestureFeedbackProps {
  type: GestureFeedbackType;
  key?: string | number;
}

const feedbackConfig: Record<NonNullable<GestureFeedbackType>, { icon: string; label: string; color: string }> = {
  play:            { icon: '▶',  label: 'Playing',          color: 'from-emerald-400/80 to-teal-500/80' },
  pause:           { icon: '⏸',  label: 'Paused',           color: 'from-amber-400/80 to-orange-500/80' },
  forward:         { icon: '⏩', label: '+10 sec',           color: 'from-blue-400/80 to-indigo-500/80' },
  backward:        { icon: '⏪', label: '-10 sec',           color: 'from-purple-400/80 to-violet-500/80' },
  next:            { icon: '⏭',  label: 'Next Video →',     color: 'from-cyan-400/80 to-sky-500/80' },
  prev:            { icon: '⏮',  label: '← Prev Video',     color: 'from-rose-400/80 to-pink-500/80' },
  comments:        { icon: '💬', label: 'Comments',          color: 'from-fuchsia-400/80 to-purple-500/80' },
  exit:            { icon: '✕',  label: 'Closing...',        color: 'from-red-400/80 to-rose-600/80' },
  speed:           { icon: '⚡', label: '2× Speed',          color: 'from-yellow-300/80 to-amber-400/80' },
  'brightness-up': { icon: '☀️', label: 'Brighter',          color: 'from-yellow-200/80 to-yellow-400/80' },
  'brightness-down':{ icon: '🌙', label: 'Dimmer',           color: 'from-slate-400/80 to-slate-600/80' },
  fullscreen:      { icon: '⛶',  label: 'Fullscreen',        color: 'from-teal-400/80 to-green-500/80' },
};

export default function GestureFeedback({ type }: GestureFeedbackProps) {
  if (!type) return null;
  const cfg = feedbackConfig[type];

  return (
    <AnimatePresence mode="wait">
      {type && (
        <motion.div
          key={type + Date.now()}
          variants={{
            initial: { opacity: 0, scale: 0.6 },
            animate: { opacity: 1, scale: 1, transition: { duration: 0.15 } },
            exit: { opacity: 0, scale: 1.2, transition: { duration: 0.5 } }
          }}
          initial="initial"
          animate="animate"
          exit="exit"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
        >
          <motion.div
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-br ${cfg.color} backdrop-blur-md px-8 py-5 shadow-2xl border border-white/20`}
          >
            <span className="text-5xl leading-none select-none" role="img" aria-label={cfg.label}>
              {cfg.icon}
            </span>
            <span className="text-white font-bold text-sm tracking-wider uppercase select-none drop-shadow">
              {cfg.label}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
