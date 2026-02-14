'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';

interface ScrollVideoProps {
  src: string;
  poster?: string;
  scrollHeight?: number;
}

export default function ScrollVideo({ src, poster, scrollHeight = 300 }: ScrollVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const video = videoRef.current;
    if (!video || !video.duration || !isFinite(video.duration)) return;
    video.currentTime = progress * video.duration;
  });

  /* Parallax & overlays tied to scroll */
  const videoScale = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [1.15, 1, 1, 1.05]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.1, 0.4, 0.6, 0.9, 1], [0.7, 0.35, 0.25, 0.25, 0.35, 0.7]);
  const textY = useTransform(scrollYProgress, [0, 0.3], ['0%', '-60%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.08, 0.25, 0.4], [0, 1, 1, 0]);
  const bottomTextY = useTransform(scrollYProgress, [0.6, 0.85], ['60%', '0%']);
  const bottomTextOpacity = useTransform(scrollYProgress, [0.6, 0.75, 0.88, 1], [0, 1, 1, 0]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    const onLoaded = () => setIsReady(true);
    const onError = () => setHasError(true);
    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('error', onError);
    return () => {
      video.removeEventListener('loadedmetadata', onLoaded);
      video.removeEventListener('error', onError);
    };
  }, []);

  if (hasError) return null;

  return (
    <div ref={containerRef} className="relative" style={{ height: `${scrollHeight}vh` }}>
      {/* Full-screen sticky video background */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Video layer */}
        <motion.div style={{ scale: videoScale }} className="absolute inset-0">
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </motion.div>

        {/* Dark overlay — breathes with scroll */}
        <motion.div
          style={{ opacity: overlayOpacity }}
          className="absolute inset-0 bg-[var(--n-950)]"
        />

        {/* Gradient edges for smooth transition into page */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[var(--n-25)] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--n-25)] to-transparent z-10 pointer-events-none" />

        {/* Vignette */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(12,33,25,0.5) 100%)',
        }} />

        {/* Top floating text */}
        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
        >
          <div className="text-center px-4">
            <motion.p className="text-white/50 text-sm uppercase tracking-[0.25em] font-medium mb-4">
              Как мы работаем
            </motion.p>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
              Профессиональный<br />
              <span className="text-gradient-brand-light">клининг в деле</span>
            </h2>
          </div>
        </motion.div>

        {/* Bottom floating text */}
        <motion.div
          style={{ y: bottomTextY, opacity: bottomTextOpacity }}
          className="absolute inset-0 z-20 flex items-end justify-center pb-28 pointer-events-none"
        >
          <div className="text-center px-4">
            <p className="text-white/80 text-lg sm:text-xl font-medium max-w-lg mx-auto">
              Каждый визит — системная уборка по чек-листу из&nbsp;40+&nbsp;пунктов
            </p>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          style={{ opacity: textOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="text-white/30 text-xs tracking-widest uppercase">Скролль</span>
            <div className="w-5 h-8 rounded-full border border-white/20 flex justify-center pt-1.5">
              <motion.div
                className="w-1 h-1.5 bg-white/60 rounded-full"
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </div>
        </motion.div>

        {/* Loader */}
        {!isReady && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[var(--n-950)]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-white/60 animate-spin" />
              <span className="text-xs text-white/30 tracking-wide">Загрузка…</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
