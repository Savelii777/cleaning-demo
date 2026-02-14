'use client';

import Link from 'next/link';
import { useRef, useEffect, useState, type ReactNode } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useMotionValueEvent,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  Star,
  Check,
  ChevronDown,
  MoveRight,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

/* ─────── helpers ─────── */

function Counter({ end, suffix = '' }: { end: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let cur = 0;
    const step = end / 120;
    const tick = () => {
      cur += step;
      if (cur >= end) { setN(end); return; }
      setN(Math.floor(cur));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, end]);
  return <span ref={ref}>{n.toLocaleString('ru-RU')}{suffix}</span>;
}

function FadeIn({ children, className = '', delay = 0, y = 40 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* magnetic cursor effect for CTA */
function Magnetic({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 20 });
  const sy = useSpring(y, { stiffness: 200, damping: 20 });

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.15);
        y.set((e.clientY - r.top - r.height / 2) * 0.15);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ════════════════════════════════════════
   PAGE
════════════════════════════════════════ */

export default function HomePage() {
  /* ── scroll-jacked video ── */
  const heroRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end end'] });

  const raf = useRef(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const v = videoRef.current;
      if (!v || !v.duration || !isFinite(v.duration)) return;
      v.currentTime = p * v.duration;
    });
  });
  useEffect(() => { videoRef.current?.pause(); }, []);

  const heroTextOp  = useTransform(scrollYProgress, [0, 0.015, 0.28, 0.40], [0, 1, 1, 0]);
  const heroTextY   = useTransform(scrollYProgress, [0, 0.015, 0.28, 0.42], [50, 0, 0, -60]);
  const overlay     = useTransform(scrollYProgress, [0, 0.04, 0.32, 0.55, 0.82, 1], [0.7, 0.48, 0.48, 0.05, 0.05, 0.7]);
  const outroOp     = useTransform(scrollYProgress, [0.56, 0.66, 0.80, 0.92], [0, 1, 1, 0]);
  const outroY      = useTransform(scrollYProgress, [0.56, 0.68], [40, 0]);
  const fadeBottom   = useTransform(scrollYProgress, [0.86, 1], [0, 1]);

  /* ── horizontal scroll for process section ── */
  const processRef = useRef<HTMLDivElement>(null);
  const processScroll = useScroll({ target: processRef, offset: ['start end', 'end start'] });
  const processX = useTransform(processScroll.scrollYProgress, [0, 1], ['0%', '-15%']);

  return (
    <div className="min-h-screen bg-[var(--n-25)]">
      <FloatingParticles />
      <Navbar />

      {/* ══════════════════════════════════════
          HERO — cinematic, full-bleed
      ══════════════════════════════════════ */}
      <div ref={heroRef} className="relative" style={{ height: '250vh' }}>
        <div className="sticky top-0 h-screen w-full" style={{ overflow: 'clip' }}>
          <div className="absolute inset-0 z-0">
            <video ref={videoRef} src="/video/hero-cleaning.mp4" muted playsInline preload="auto"
              className="absolute inset-0 w-full h-full object-cover" style={{ transform: 'translateZ(0)' }} />
          </div>

          <motion.div className="absolute inset-0 z-[1] bg-[var(--n-950)]"
            style={{ opacity: overlay, willChange: 'opacity', transform: 'translateZ(0)' }} />
          <div className="absolute inset-0 z-[1] pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.5) 100%)' }} />
          <motion.div className="absolute inset-x-0 bottom-0 h-72 z-[2] pointer-events-none"
            style={{ opacity: fadeBottom, background: 'linear-gradient(to top, var(--n-25) 0%, transparent 100%)', willChange: 'opacity', transform: 'translateZ(0)' }} />

          {/* ── Main hero text ── */}
          <motion.div
            style={{ opacity: heroTextOp, y: heroTextY, willChange: 'opacity, transform', transform: 'translateZ(0)' }}
            className="absolute inset-0 z-10 flex items-end pb-[12vh] sm:pb-[14vh]"
          >
            <div className="w-full max-w-[90rem] mx-auto px-6 sm:px-10">
              <div className="max-w-3xl">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.08] mb-6 backdrop-blur-sm"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-400)] animate-pulse" />
                  <span className="text-[13px] text-white/60 font-medium tracking-wide">3 + 1 визит каждый месяц</span>
                </motion.div>

                <h1 className="text-[clamp(2.8rem,8vw,6.5rem)] font-black leading-[0.88] tracking-[-0.04em] text-white">
                  Чистота
                  <br />
                  <span className="text-gradient-brand-light">по подписке</span>
                </h1>

                <p className="mt-6 text-base sm:text-[1.15rem] text-white/45 max-w-md leading-[1.7] font-light">
                  Профессиональная уборка каждый месяц без&nbsp;поиска,
                  согласований и переплат. Бронируйте когда удобно.
                </p>

                <div className="flex items-center gap-5 mt-8">
                  <Magnetic>
                    <Link href="/calculator">
                      <Button size="lg" rightIcon={<ArrowRight size={18} />}>Рассчитать</Button>
                    </Link>
                  </Magnetic>
                  <Link href="/how-it-works" className="group inline-flex items-center gap-2 text-white/50 hover:text-white/80 text-sm font-medium transition-colors">
                    Как это работает
                    <MoveRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Outro ── */}
          <motion.div
            style={{ opacity: outroOp, y: outroY, willChange: 'opacity, transform', transform: 'translateZ(0)' }}
            className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none"
          >
            <div className="text-center px-6">
              <p className="text-white/20 text-xs sm:text-sm uppercase tracking-[0.35em] font-medium mb-5">Контроль качества</p>
              <h2 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-[-0.03em] leading-[0.9]">
                40+ пунктов
                <br />
                <span className="text-gradient-brand-light">в каждом визите</span>
              </h2>
            </div>
          </motion.div>

          {/* scroll indicator */}
          <motion.div
            style={{ opacity: useTransform(scrollYProgress, [0, 0.015, 0.06], [1, 1, 0]), transform: 'translateZ(0)' }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20"
          >
            <ChevronDown size={20} className="text-white/20 animate-scroll-dot" />
          </motion.div>
        </div>
      </div>


      {/* ══════════════════════════════════════
          NUMBERS — full-bleed, editorial
      ══════════════════════════════════════ */}
      <section className="relative bg-[var(--n-950)] overflow-hidden">
        <div className="absolute inset-0 grain" />

        {/* Huge number marquee — decorative */}
        <div className="border-b border-white/[0.04] overflow-hidden py-8">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            className="flex gap-16 whitespace-nowrap"
          >
            {[...Array(2)].map((_, k) => (
              <div key={k} className="flex gap-16 items-baseline shrink-0">
                <span className="text-[8rem] sm:text-[10rem] font-black text-white/[0.03] tracking-tighter leading-none select-none">5 000+</span>
                <span className="text-lg text-white/10 tracking-widest uppercase font-light">уборок</span>
                <span className="text-[8rem] sm:text-[10rem] font-black text-white/[0.03] tracking-tighter leading-none select-none">500+</span>
                <span className="text-lg text-white/10 tracking-widest uppercase font-light">клиентов</span>
                <span className="text-[8rem] sm:text-[10rem] font-black text-white/[0.03] tracking-tighter leading-none select-none">24ч</span>
                <span className="text-lg text-white/10 tracking-widest uppercase font-light">гарантия</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Actual stats */}
        <div className="max-w-[90rem] mx-auto px-6 sm:px-10 py-16 sm:py-24">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-16 sm:gap-8">
            {[
              { n: 500, s: '+', label: 'Постоянных клиентов доверяют нам свои дома и офисы каждый месяц' },
              { n: 5000, s: '+', label: 'Уборок выполнено с момента запуска — без единой жалобы на качество' },
              { n: 24, s: 'ч', label: 'На исправление, если что-то не устроит. Бесплатная переуборка — без вопросов' },
            ].map((s, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className="border-l border-white/[0.06] pl-6">
                  <div className="text-5xl sm:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-none mb-4">
                    <Counter end={s.n} suffix={s.s} />
                  </div>
                  <p className="text-sm text-white/30 leading-relaxed max-w-xs">{s.label}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════
          WHAT WE DO — oversized type + list
      ══════════════════════════════════════ */}
      <section className="relative py-28 sm:py-40 px-6 sm:px-10 overflow-hidden">
        <div className="max-w-[90rem] mx-auto">

          {/* Big statement */}
          <FadeIn>
            <h2 className="text-[clamp(2rem,5vw,4rem)] font-black text-[var(--n-900)] tracking-[-0.03em] leading-[1.05] max-w-4xl">
              Мы не разовый клининг.
              <br />
              <span className="text-[var(--n-400)]">Мы подписка, которая делает уборку невидимой частью вашей жизни.</span>
            </h2>
          </FadeIn>

          {/* Feature list — editorial style */}
          <div className="mt-20 sm:mt-28 grid grid-cols-1 lg:grid-cols-2 gap-0 border-t border-[var(--n-200)]">
            {[
              { title: 'Фиксированный график', desc: 'Выберите даты — мы придём. Перенесите за 24ч без штрафа. Никаких звонков и согласований.' },
              { title: 'Сертифицированная команда', desc: 'Обучение, аттестация, проверка СБ. Не случайные люди — постоянные специалисты, которые знают ваш дом.' },
              { title: 'ЭКО-средства по умолчанию', desc: 'Профессиональная химия, безопасная для детей, питомцев и аллергиков. Без запроса — включено всегда.' },
              { title: 'Гарантия переуборки', desc: 'Не устроил результат — вернёмся и переделаем бесплатно. В течение 24 часов, без выяснений.' },
            ].map((f, i) => (
              <FadeIn key={i} delay={i * 0.06}>
                <div className={`group py-8 sm:py-10 ${i % 2 === 0 ? 'lg:pr-12' : 'lg:pl-12'} ${i < 2 ? '' : 'border-t border-[var(--n-200)]'} ${i % 2 === 1 ? 'lg:border-l lg:border-[var(--n-200)]' : ''}`}>
                  <div className="flex items-start gap-5">
                    <span className="text-[11px] font-bold text-[var(--n-300)] tracking-widest mt-1 shrink-0">0{i + 1}</span>
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-[var(--n-900)] tracking-tight group-hover:text-[var(--brand-700)] transition-colors duration-500">{f.title}</h3>
                      <p className="mt-2 text-[15px] text-[var(--n-500)] leading-relaxed max-w-md">{f.desc}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

        </div>
      </section>


      {/* ══════════════════════════════════════
          WHAT'S INCLUDED — dark editorial
      ══════════════════════════════════════ */}
      <section className="relative bg-[var(--n-950)] py-28 sm:py-36 px-6 sm:px-10 overflow-hidden">
        <div className="absolute inset-0 grain" />

        <div className="max-w-[90rem] mx-auto relative z-10">
          <FadeIn>
            <p className="text-[13px] font-medium text-[var(--brand-400)] tracking-[0.2em] uppercase mb-6">Каждый месяц</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-[-0.02em] leading-[1.05]">
              Два типа визита.
              <br />
              <span className="text-white/30">Одна подписка.</span>
            </h2>
          </FadeIn>

          <div className="grid lg:grid-cols-2 gap-6 mt-16 sm:mt-20">

            {/* Regular */}
            <FadeIn delay={0.05}>
              <div className="relative h-full rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 sm:p-10 group hover:border-white/[0.12] transition-all duration-700">
                <div className="flex items-center gap-5 mb-10">
                  <span className="text-6xl sm:text-7xl font-black text-white/90 tracking-tighter leading-none">3×</span>
                  <div className="border-l border-white/[0.08] pl-5">
                    <p className="text-lg font-bold text-white tracking-tight">Regular</p>
                    <p className="text-sm text-white/30">Поддерживающая · до 4 ч</p>
                  </div>
                </div>
                <div className="space-y-0 divide-y divide-white/[0.05]">
                  {['Влажная уборка всех комнат', 'Полы, ковры — пылесос + мытьё', 'Поверхности, зеркала, стёкла', 'Кухня — плита, столешницы, фасады', 'Санузел — до блеска', 'Мусор — соберём и вынесем'].map((item) => (
                    <div key={item} className="flex items-center gap-3 py-3.5 text-[15px] text-white/50">
                      <Check size={14} className="text-[var(--brand-400)] opacity-70 shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>

            {/* Deep */}
            <FadeIn delay={0.12}>
              <div className="relative h-full rounded-2xl border border-[var(--brand-500)]/20 bg-[var(--brand-900)]/20 p-8 sm:p-10 group hover:border-[var(--brand-500)]/35 transition-all duration-700">
                <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-[var(--brand-500)]/15 border border-[var(--brand-400)]/20">
                  <span className="text-xs font-semibold text-[var(--brand-300)]">Генеральная</span>
                </div>
                <div className="flex items-center gap-5 mb-10">
                  <span className="text-6xl sm:text-7xl font-black text-gradient-brand-light tracking-tighter leading-none">1×</span>
                  <div className="border-l border-white/[0.08] pl-5">
                    <p className="text-lg font-bold text-white tracking-tight">Deep</p>
                    <p className="text-sm text-white/30">Генеральная · до 6 ч</p>
                  </div>
                </div>
                <div className="space-y-0 divide-y divide-white/[0.05]">
                  {['Всё из Regular +', 'Шкафы и антресоли — внутри', 'Плинтусы, двери, выключатели', 'Труднодоступные поверхности', 'Глубокая чистка кухни', 'Сантехника — кафель, швы, хром', 'Под мебелью и за техникой'].map((item) => (
                    <div key={item} className="flex items-center gap-3 py-3.5 text-[15px] text-white/50">
                      <Check size={14} className="text-[var(--brand-300)] opacity-70 shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>

          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════
          PROCESS — horizontal ticker
      ══════════════════════════════════════ */}
      <section ref={processRef} className="relative py-28 sm:py-36 overflow-hidden">
        <div className="px-6 sm:px-10 max-w-[90rem] mx-auto mb-16">
          <FadeIn>
            <p className="text-[13px] font-medium text-[var(--brand-600)] tracking-[0.2em] uppercase mb-5">Старт за 5 минут</p>
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--n-900)] tracking-[-0.02em] leading-[1.05] max-w-xl">
              От калькулятора до первой уборки — четыре шага
            </h2>
          </FadeIn>
        </div>

        {/* Horizontal scrolling cards */}
        <motion.div style={{ x: processX }} className="flex gap-5 pl-6 sm:pl-10 pr-20">
          {[
            { n: '01', title: 'Рассчитайте', desc: 'Площадь, этаж, доп. услуги — калькулятор покажет точную цену подписки за секунды.' },
            { n: '02', title: 'Оформите', desc: 'Выберите тариф — помесячно или со скидкой за год. Оплата онлайн, без визитов.' },
            { n: '03', title: 'Подпишите', desc: 'Электронный договор. Подтверждение SMS-кодом. Никаких бумаг и курьеров.' },
            { n: '04', title: 'Бронируйте', desc: 'Дата, время, адрес — в личном кабинете. Остальное на нас. Перенос за 24ч бесплатно.' },
          ].map((step, i) => (
            <FadeIn key={i} delay={i * 0.08} className="shrink-0 w-[320px] sm:w-[380px]">
              <div className="h-full rounded-2xl border border-[var(--n-150)] bg-white p-7 sm:p-8 group hover:border-[var(--brand-200)] hover:shadow-[var(--sh-lg)] transition-all duration-500">
                <span className="text-[4rem] sm:text-[5rem] font-black text-[var(--n-100)] leading-none tracking-tighter block mb-4 group-hover:text-[var(--brand-100)] transition-colors duration-500">{step.n}</span>
                <h3 className="text-xl font-bold text-[var(--n-900)] tracking-tight mb-2">{step.title}</h3>
                <p className="text-sm text-[var(--n-500)] leading-relaxed">{step.desc}</p>
              </div>
            </FadeIn>
          ))}
        </motion.div>

        <FadeIn className="px-6 sm:px-10 mt-14">
          <Magnetic>
            <Link href="/calculator">
              <Button size="lg" rightIcon={<ArrowRight size={18} />}>Рассчитать стоимость</Button>
            </Link>
          </Magnetic>
        </FadeIn>
      </section>


      {/* ══════════════════════════════════════
          PRICE — big, bold, simple
      ══════════════════════════════════════ */}
      <section className="relative py-28 sm:py-36 px-6 sm:px-10 overflow-hidden bg-[var(--n-50)]">
        <div className="max-w-[90rem] mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left — price */}
            <FadeIn>
              <p className="text-[13px] font-medium text-[var(--brand-600)] tracking-[0.2em] uppercase mb-6">Стоимость</p>
              <div className="flex items-baseline gap-3 mb-3">
                <span className="text-7xl sm:text-8xl lg:text-9xl font-black text-[var(--n-900)] tracking-tighter leading-none">11 250</span>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-[var(--n-400)]">₽</span>
                  <span className="text-sm text-[var(--n-400)] font-medium">/мес</span>
                </div>
              </div>
              <p className="text-[var(--n-500)] text-lg font-light mb-2">от · квартира до 60 м²</p>
              <p className="text-[var(--brand-600)] text-sm font-semibold">При оплате за год — скидка 20%</p>
            </FadeIn>

            {/* Right — what you get */}
            <FadeIn delay={0.1}>
              <div className="space-y-6">
                <p className="text-sm font-medium text-[var(--n-400)] uppercase tracking-wider">В каждом месяце</p>

                <div className="flex items-center gap-6 p-6 rounded-2xl bg-white border border-[var(--n-150)] shadow-[var(--sh-sm)]">
                  <span className="text-4xl sm:text-5xl font-black text-[var(--brand-600)] tracking-tighter">3</span>
                  <div className="border-l border-[var(--n-150)] pl-6">
                    <p className="font-bold text-[var(--n-900)]">Regular-визита</p>
                    <p className="text-sm text-[var(--n-500)]">Поддерживающая уборка · до 4 ч</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 p-6 rounded-2xl bg-white border border-[var(--brand-200)] shadow-[var(--sh-md)]">
                  <span className="text-4xl sm:text-5xl font-black text-[var(--brand-600)] tracking-tighter">1</span>
                  <div className="border-l border-[var(--n-150)] pl-6">
                    <p className="font-bold text-[var(--n-900)]">Deep-визит</p>
                    <p className="text-sm text-[var(--n-500)]">Генеральная уборка · до 6 ч</p>
                  </div>
                </div>

                <Magnetic>
                  <Link href="/calculator">
                    <Button size="lg" className="w-full sm:w-auto" rightIcon={<ArrowRight size={18} />}>Рассчитать для моей площади</Button>
                  </Link>
                </Magnetic>
              </div>
            </FadeIn>

          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════
          REVIEWS — editorial layout
      ══════════════════════════════════════ */}
      <section className="relative py-28 sm:py-36 px-6 sm:px-10">
        <div className="max-w-[90rem] mx-auto">

          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16">
            <FadeIn>
              <h2 className="text-3xl sm:text-4xl font-black text-[var(--n-900)] tracking-[-0.02em] leading-[1.05]">
                Что говорят
                <br />
                <span className="text-[var(--n-400)]">те, кто уже с нами</span>
              </h2>
            </FadeIn>
            <FadeIn delay={0.1}>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-0.5">
                  {Array(5).fill(0).map((_, i) => <Star key={i} size={18} className="fill-amber-400 text-amber-400" />)}
                </div>
                <span className="text-xl font-black text-[var(--n-900)]">4.9</span>
                <span className="text-sm text-[var(--n-400)] ml-1">· 500+ отзывов</span>
              </div>
            </FadeIn>
          </div>

          {/* Review grid — asymmetric */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {[
              { name: 'Мария С.', tag: '85 м²', text: 'Подписались 4 месяца назад. Ни разу не пожалели — дома всегда чисто, а мы не тратим выходные на уборку. Ребята приходят вовремя, всё аккуратно. Даже кот привык.', span: 'md:col-span-7' },
              { name: 'Андрей К.', tag: '200 м² · офис', text: 'Перешли с разовых уборок на подписку — стало дешевле и стабильнее. Клинеры всегда вовремя.', span: 'md:col-span-5' },
              { name: 'Елена В.', tag: '62 м²', text: 'Deep уже включена — не надо отдельно заказывать генеральную. Всё в одном пакете, не думаю ни о чём.', span: 'md:col-span-5' },
              { name: 'Дмитрий Л.', tag: '110 м²', text: 'Год на подписке. Качество стабильное, ни разу не пришлось пользоваться гарантией. Но приятно знать, что она есть. Рекомендую всем знакомым.', span: 'md:col-span-7' },
            ].map((r, i) => (
              <FadeIn key={i} delay={i * 0.07} className={r.span}>
                <div className="h-full rounded-2xl border border-[var(--n-150)] bg-white p-7 sm:p-8 hover:shadow-[var(--sh-md)] hover:border-[var(--n-200)] transition-all duration-500">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-full bg-[var(--brand-50)] border border-[var(--brand-100)] flex items-center justify-center text-sm font-bold text-[var(--brand-700)]">
                      {r.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--n-900)]">{r.name}</p>
                      <p className="text-xs text-[var(--n-400)]">{r.tag}</p>
                    </div>
                    <div className="ml-auto flex gap-0.5">
                      {Array(5).fill(0).map((_, j) => <Star key={j} size={11} className="fill-amber-400 text-amber-400" />)}
                    </div>
                  </div>
                  <p className="text-[15px] text-[var(--n-600)] leading-[1.7]">{r.text}</p>
                </div>
              </FadeIn>
            ))}
          </div>

        </div>
      </section>


      {/* ══════════════════════════════════════
          CTA — full-width, dark, simple
      ══════════════════════════════════════ */}
      <section className="relative bg-[var(--n-950)] py-28 sm:py-36 px-6 sm:px-10 overflow-hidden">
        <div className="absolute inset-0 grain" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--brand-600)]/6 rounded-full blur-[150px]" />

        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <FadeIn>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-[-0.03em] leading-[0.95]">
              Попробуйте.
              <br />
              <span className="text-gradient-brand-light">Это 30 секунд.</span>
            </h2>
            <p className="mt-6 text-white/30 text-lg max-w-md mx-auto leading-relaxed font-light">
              Укажите площадь — калькулятор покажет точную стоимость вашей подписки.
            </p>
            <div className="flex flex-wrap justify-center gap-5 mt-10">
              <Magnetic>
                <Link href="/calculator">
                  <Button size="lg" rightIcon={<ArrowRight size={18} />}>Рассчитать стоимость</Button>
                </Link>
              </Magnetic>
              <Link href="/contacts" className="inline-flex items-center gap-2 h-13 px-6 text-white/35 hover:text-white/70 text-base font-medium transition-colors">
                Связаться
                <MoveRight size={16} />
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      <Footer />
    </div>
  );
}

