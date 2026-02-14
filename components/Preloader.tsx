'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';

/* ── brand word that types out ──────────────────────────────── */
const BRAND = 'CleanPro';
const TAGLINE = 'Вы живёте — мы заботимся';

/* ── Preloader ─────────────────────────────────────────────── */
export default function Preloader() {
  const [show, setShow] = useState(true);
  const [phase, setPhase] = useState<'loading' | 'done'>('loading');
  const progressMV = useMotionValue(0);
  const arcLength = useTransform(progressMV, [0, 1], [0, 251.3]); // 2π·40
  const arcOffset = useTransform(arcLength, (v) => 251.3 - v);
  const dotRotation = useTransform(progressMV, [0, 1], [0, 360]);
  const rafRef = useRef(0);

  const [displayPct, setDisplayPct] = useState(0);

  /* typed characters for brand name */
  const [typed, setTyped] = useState(0);

  /* sync motionValue → display */
  useEffect(() => {
    const unsub = progressMV.on('change', (v) => setDisplayPct(Math.round(v * 100)));
    return unsub;
  }, [progressMV]);

  /* ── progress logic ─────────────────────────────────────── */
  const finish = useCallback(() => {
    setPhase('done');
    animate(progressMV, 1, { duration: 0.3, ease: 'easeOut' });
    setTimeout(() => {
      setShow(false);
      sessionStorage.setItem('cp-loaded', '1');
    }, 600);
  }, [progressMV]);

  useEffect(() => {
    if (sessionStorage.getItem('cp-loaded')) {
      setShow(false);
      return;
    }

    let videoLoaded = false;
    let minTimePassed = false;

    const check = () => {
      if (videoLoaded && minTimePassed) finish();
    };

    /* preload video */
    const video = document.createElement('video');
    video.src = '/video/hero-cleaning.mp4';
    video.muted = true;
    video.preload = 'auto';
    video.playsInline = true;
    const onReady = () => { videoLoaded = true; check(); };
    video.addEventListener('canplaythrough', onReady, { once: true });
    video.addEventListener('loadeddata', onReady, { once: true });
    video.load();

    /* animated progress 0→0.85 over minTime */
    const start = Date.now();
    const minTime = 2000;
    const tick = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(elapsed / minTime, 1);
      const eased = 1 - (1 - t) ** 3; // cubic easeOut
      progressMV.set(videoLoaded ? 0.95 : Math.min(eased, 0.85));
      if (t < 1) { rafRef.current = requestAnimationFrame(tick); }
      else { minTimePassed = true; check(); }
    };
    rafRef.current = requestAnimationFrame(tick);

    /* typing effect for brand name */
    const typeTimers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i <= BRAND.length; i++) {
      typeTimers.push(setTimeout(() => setTyped(i), 350 + i * 90));
    }

    /* hard cap */
    const hardCap = setTimeout(() => {
      videoLoaded = true;
      minTimePassed = true;
      finish();
    }, 5000);

    return () => {
      clearTimeout(hardCap);
      typeTimers.forEach(clearTimeout);
      cancelAnimationFrame(rafRef.current);
      video.removeEventListener('canplaythrough', onReady);
      video.removeEventListener('loadeddata', onReady);
    };
  }, [finish, progressMV]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [.4, 0, .2, 1] }}
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
          style={{ background: 'var(--n-950)' }}
        >
          {/* ── Ambient gradient blobs ─────────────────────── */}
          <motion.div
            className="absolute rounded-full blur-[140px] will-change-transform"
            style={{
              width: 500, height: 500,
              background: 'radial-gradient(circle, var(--brand-600) 0%, transparent 70%)',
              opacity: 0.25,
            }}
            animate={{ x: [0, 30, -20, 0], y: [0, -20, 15, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute rounded-full blur-[120px] will-change-transform"
            style={{
              width: 350, height: 350,
              background: 'radial-gradient(circle, var(--accent-500) 0%, transparent 70%)',
              opacity: 0.15,
              translate: '120px 80px',
            }}
            animate={{ x: [0, -25, 20, 0], y: [0, 25, -15, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          />

          {/* ── Center content ─────────────────────────────── */}
          <div className="relative z-10 flex flex-col items-center">

            {/* ── Circular progress ring ───────────────────── */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: [.22, 1, .36, 1] }}
              className="relative w-28 h-28 mb-10"
            >
              {/* track */}
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50" cy="50" r="40"
                  fill="none" stroke="white" strokeOpacity={0.06}
                  strokeWidth="2.5"
                />
                {/* filled arc */}
                <motion.circle
                  cx="50" cy="50" r="40"
                  fill="none"
                  stroke="url(#preloader-grad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="251.3"
                  style={{ strokeDashoffset: arcOffset }}
                />
                <defs>
                  <linearGradient id="preloader-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--brand-400)" />
                    <stop offset="100%" stopColor="var(--accent-400)" />
                  </linearGradient>
                </defs>
              </svg>

              {/* percentage in center */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-medium tabular-nums text-white/80 tracking-tight">
                  {displayPct}%
                </span>
              </div>

              {/* spinning dot at arc tip */}
              <motion.div
                className="absolute inset-0"
                style={{ rotate: dotRotation }}
              >
                <div
                  className="absolute rounded-full"
                  style={{
                    width: 6, height: 6,
                    top: 0, left: '50%', marginLeft: -3, marginTop: 4,
                    background: 'var(--accent-400)',
                    boxShadow: '0 0 12px var(--accent-400)',
                  }}
                />
              </motion.div>
            </motion.div>

            {/* ── Brand name (typed) ───────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-center"
            >
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
                {BRAND.slice(0, typed)}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.55, repeat: Infinity, repeatType: 'reverse' }}
                  className="inline-block w-[3px] h-[1em] align-text-bottom ml-0.5 bg-[var(--brand-400)] rounded-full"
                />
              </h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: typed >= BRAND.length ? 0.45 : 0 }}
                transition={{ duration: 0.6 }}
                className="text-sm text-white mt-2 tracking-[0.08em] uppercase"
              >
                {TAGLINE}
              </motion.p>
            </motion.div>

            {/* ── Status text ──────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-8 flex items-center gap-2"
            >
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: phase === 'done' ? 'var(--brand-400)' : 'var(--accent-400)' }}
                animate={{ scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              />
              <span className="text-xs text-white/35 tracking-wide">
                {phase === 'done' ? 'Готово' : 'Загружаем'}
              </span>
            </motion.div>
          </div>

          {/* ── Bottom grain overlay for texture ───────────── */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              backgroundSize: '128px 128px',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
