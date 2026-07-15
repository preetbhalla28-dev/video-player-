'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { videos } from '@/data/videos';
import VideoPlayer from './VideoPlayer';

export default function VideoPlayerApp() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  const handleNext = useCallback(() => {
    setDirection('next');
    setCurrentIndex(prev => (prev + 1) % videos.length);
  }, []);

  const handlePrev = useCallback(() => {
    setDirection('prev');
    setCurrentIndex(prev => (prev - 1 + videos.length) % videos.length);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={currentIndex}
          custom={direction}
          variants={{
            enter: (dir: 'next' | 'prev') => ({
              y: dir === 'next' ? '100%' : '-100%',
              opacity: 0,
            }),
            center: {
              y: 0,
              opacity: 1,
            },
            exit: (dir: 'next' | 'prev') => ({
              y: dir === 'next' ? '-100%' : '100%',
              opacity: 0,
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: 'tween', duration: 0.35, ease: 'easeInOut' }}
          className="absolute inset-0 w-full h-full"
        >
          <VideoPlayer
            video={videos[currentIndex]}
            onNext={handleNext}
            onPrev={handlePrev}
            isActive={true}
            videoIndex={currentIndex}
            videoTotal={videos.length}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
