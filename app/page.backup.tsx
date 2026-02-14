'use client';

import Link from 'next/link';
import { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useInView, useMotionValueEvent } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Shield,
  Clock,
  Sparkles,
  Star,
  Check,
  Leaf,
  Users,
  ChevronRight,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

/* ── Animated Counter ──────────────── */
function Counter({ end, suffix = '', duration = 2 }: { end: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const step = end / (duration * 60);
    const tick = () => {
      start += step;
      if (start >= end) { setCount(end); return; }
      setCount(Math.floor(start));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count.toLocaleString('ru-RU')}{suffix}</span>;
}

/* ── Section wrapper ───────────────── */
function Section({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`py-[var(--section-y)] px-4 sm:px-6 lg:px-8 ${className}`}>
      <div className="max-w-7xl mx-auto">{children}</div>
    </section>
  );
}

/* ── Heading ───────────────────────── */
function SectionHead({ tag, title, text }: { tag?: string; title: string; text?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto text-center mb-14"
    >
      {tag && <Badge variant="brand" size="lg" className="mb-4">{tag}</Badge>}
      <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--surface-900)]">{title}</h2>
      {text && <p className="mt-3 text-[var(--surface-800)] text-lg leading-relaxed">{text}</p>}
    </motion.div>
  );
}

/* ── Feature card ──────────────────── */
const features = [
  { icon: Calendar, title: 'Гибкое бронирование', text: 'Выбирайте дату и время через календарь. Переносите или отменяйте за 24 ч.' },
  { icon: Shield,   title: 'Гарантия качества',   text: 'Если результат не устроит — бесплатная переуборка в течение 24 часов.' },
  { icon: Leaf,     title: 'ЭКО средства',         text: 'Только сертифицированная бытовая химия. Безопасно для детей и питомцев.' },
  { icon: Clock,    title: 'Экономия времени',     text: 'Никакого поиска клинера — подписка работает на автомате, каждый месяц.' },
  { icon: Users,    title: 'Проверенная команда',   text: 'Каждый специалист проходит обучение, проверку и аттестацию.' },
  { icon: Sparkles, title: 'Прозрачная цена',      text: 'Фиксированная стоимость в месяц, без скрытых доплат и комиссий.' },
];

/* ── Steps ─────────────────────────── */
const steps = [
  { n: '01', title: 'Рассчитайте', text: 'Укажите площадь и дополнительные услуги в калькуляторе' },
  { n: '02', title: 'Оформите',    text: 'Выберите тип подписки и оплатите — разово или помесячно' },
  { n: '03', title: 'Подпишите',   text: 'Подтвердите договор SMS-кодом прямо в личном кабинете' },
  { n: '04', title: 'Бронируйте',  text: 'Выбирайте удобное время и адрес — остальное на нас' },
];

/* ── Reviews ───────────────────────── */
const reviews = [
  { name: 'Мария С.', text: 'Подписались 4 месяца назад. Ни разу не пожалели — дома всегда чисто, а мы не тратим выходные на уборку.', rating: 5, tag: 'Жилое, 85 м²' },
  { name: 'Андрей К.', text: 'Офис 200 м². Клинеры приходят по расписанию, всегда вовремя. Отличный сервис для бизнеса.', rating: 5, tag: 'Коммерческое' },
  { name: 'Елена В.', text: 'Удобно что Deep уборка уже включена. Раньше генеральную заказывала отдельно и переплачивала.', rating: 4, tag: 'Жилое, 62 м²' },
];

/* ──────────────────────────────────── */

export default function HomePage() {
  /* ── Scroll-jacked video ── */
  const heroRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  });

  /* Bind video currentTime to scroll position (rAF-throttled) */
  const rafId = useRef<number>(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => {
      const v = videoRef.current;
      if (!v || !v.duration || !isFinite(v.duration)) return;
      v.currentTime = p * v.duration;
    });
  });

  /* Ensure video is paused (controlled by scroll only) */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
  }, []);

  /* ── Hero content motion values ── */
  // 250vh container — balanced phases for a 5s video
  // Phase 1: 0–0.35 — hero content visible, video plays behind
  // Phase 2: 0.35–0.50 — hero fades out
  // Phase 3: 0.50–0.75 — pure video / outro text
  // Phase 4: 0.75–1.0 — fade to page
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.02, 0.30, 0.42], [0, 1, 1, 0]);
  const heroContentY = useTransform(scrollYProgress, [0, 0.02, 0.30, 0.45], [30, 0, 0, -50]);
  const overlayDark = useTransform(scrollYProgress, [0, 0.04, 0.35, 0.55, 0.80, 1], [0.8, 0.6, 0.6, 0.15, 0.15, 0.75]);

  const outroOpacity = useTransform(scrollYProgress, [0.58, 0.68, 0.80, 0.92], [0, 1, 1, 0]);
  const outroY = useTransform(scrollYProgress, [0.58, 0.70], [30, 0]);
  const bottomFade = useTransform(scrollYProgress, [0.88, 1], [0, 1]);

  return (
    <div className="min-h-screen bg-[var(--surface-50)]">
      <FloatingParticles />
      <Navbar />

      {/* ════════ HERO — Scroll-jacked video ════════ */}
      <div ref={heroRef} className="relative" style={{ height: '250vh' }}>
        <div className="sticky top-0 h-screen w-full" style={{ overflow: 'clip' }}>

          {/* Video layer */}
          <div className="absolute inset-0 z-0">
            <video
              ref={videoRef}
              src="/video/hero-cleaning.mp4"
              muted
              playsInline
              preload="auto"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ transform: 'translateZ(0)' }}
            />
          </div>

          {/* Dynamic dark overlay (GPU-accelerated) */}
          <motion.div
            className="absolute inset-0 z-[1] bg-[var(--n-950)]"
            style={{ opacity: overlayDark, willChange: 'opacity', transform: 'translateZ(0)' }}
          />

          {/* Static combined overlay: brand tint + vignette (single layer) */}
          <div className="absolute inset-0 z-[1] pointer-events-none" style={{
            background: `
              linear-gradient(135deg, rgba(6,78,50,0.2) 0%, transparent 60%),
              radial-gradient(ellipse at 70% 50%, transparent 30%, rgba(12,33,25,0.35) 100%)
            `,
          }} />

          {/* Bottom fade into page (appears at end, GPU-accelerated) */}
          <motion.div
            className="absolute inset-x-0 bottom-0 h-60 z-[2] pointer-events-none"
            style={{
              opacity: bottomFade,
              background: `linear-gradient(to top, var(--n-25) 0%, transparent 100%)`,
              willChange: 'opacity',
              transform: 'translateZ(0)',
            }}
          />



          {/* ── Hero content (phase 1) ── */}
          <motion.div
            style={{ opacity: heroContentOpacity, y: heroContentY, willChange: 'opacity, transform', transform: 'translateZ(0)' }}
            className="absolute inset-0 z-10 flex items-center"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="grid lg:grid-cols-12 gap-12 items-center">
                {/* Copy */}
                <div className="lg:col-span-6">
                  <Badge variant="brand" size="lg" className="mb-5">Модель 3 + 1 визит / месяц</Badge>

                  <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.1] tracking-tight text-white">
                    Вы&nbsp;живёте&nbsp;—
                    <br />
                    <span className="text-gradient-brand-light">мы&nbsp;заботимся</span>
                  </h1>

                  <p className="mt-6 text-lg text-white/70 max-w-lg leading-relaxed">
                    Подписочный сервис профессиональной уборки. Каждый месяц&nbsp;— пакет из&nbsp;3&nbsp;Regular и&nbsp;1&nbsp;Deep визита. Бронируйте, когда удобно.
                  </p>

                  <div className="flex flex-wrap gap-3 mt-8">
                    <Link href="/calculator">
                      <Button size="lg" rightIcon={<ArrowRight size={18} />}>Рассчитать стоимость</Button>
                    </Link>
                    <Link href="/how-it-works">
                      <Button variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/10">Как это работает</Button>
                    </Link>
                  </div>

                  {/* Trust bar */}
                  <div className="flex items-center gap-6 mt-10 pt-8 border-t border-white/15">
                    {[
                      { value: 500, suffix: '+', label: 'Клиентов' },
                      { value: 5000, suffix: '+', label: 'Уборок' },
                      { value: 4.9, suffix: '', label: 'Рейтинг' },
                    ].map((s, i) => (
                      <div key={i} className="pr-6 last:pr-0 border-r border-white/15 last:border-r-0">
                        <div className="text-2xl font-bold text-white">
                          {s.value % 1 === 0 ? <Counter end={s.value} suffix={s.suffix} /> : <>{s.value}{s.suffix}</>}
                        </div>
                        <div className="text-xs text-white/50 mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hero visual — subscription card */}
                <div className="lg:col-span-6 flex justify-center">
                  <div className="relative w-full max-w-md">
                    {/* Main card — glassmorphism */}
                    <div className="relative bg-white/10 backdrop-blur-xl rounded-2xl border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.3)] p-7 z-10">
                      <div className="flex items-center gap-2 mb-5">
                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span className="text-xs font-semibold text-white/70">Активная подписка</span>
                      </div>

                      <h3 className="text-xl font-bold text-white tracking-tight mb-5">Ежемесячный пакет</h3>

                      <div className="space-y-3">
                        {[
                          { type: 'Regular', count: 3, desc: 'Поддерживающая · до 4 ч', color: 'bg-emerald-500' },
                          { type: 'Deep',    count: 1, desc: 'Генеральная · до 6 ч', color: 'bg-[var(--accent-500)]' },
                        ].map((item) => (
                          <div key={item.type} className="flex items-center gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
                            <div className={`w-9 h-9 ${item.color} rounded-lg flex items-center justify-center text-white text-sm font-bold`}>{item.count}</div>
                            <div>
                              <div className="text-sm font-semibold text-white">{item.type}</div>
                              <div className="text-xs text-white/50">{item.desc}</div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 pt-5 border-t border-white/10 flex items-baseline justify-between">
                        <div>
                          <span className="text-3xl font-extrabold tracking-tight text-white">от 11 250</span>
                          <span className="text-white/60 ml-1">₽/мес</span>
                        </div>
                        <Badge variant="success" size="sm">−20% за год</Badge>
                      </div>
                    </div>

                    {/* Floating badge — top right */}
                    <div
                      className="absolute -top-3 -right-3 z-20 animate-float-up"
                    >
                      <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.2)] px-3.5 py-2.5 flex items-center gap-2">
                        <Calendar size={16} className="text-[var(--brand-200)]" />
                        <span className="text-xs font-semibold text-white/90">Гибкий график</span>
                      </div>
                    </div>

                    {/* Floating badge — bottom left */}
                    <div
                      className="absolute -bottom-3 -left-3 z-20 animate-float-down"
                    >
                      <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.2)] px-3.5 py-2.5 flex items-center gap-2">
                        <Leaf size={16} className="text-emerald-400" />
                        <span className="text-xs font-semibold text-white/90">ЭКО средства</span>
                      </div>
                    </div>

                    {/* Background decorative glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand-500)]/20 to-[var(--accent-400)]/10 rounded-2xl -rotate-3 -z-10 scale-[1.02] blur-sm" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Outro text (phase 4 — near end) ── */}
          <motion.div
            style={{ opacity: outroOpacity, y: outroY, willChange: 'opacity, transform', transform: 'translateZ(0)' }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none"
          >
            <p className="text-white/40 text-sm uppercase tracking-[0.3em] font-medium mb-4">Профессиональный клининг</p>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight text-center leading-[1.1]">
              Каждый визит —<br />
              <span className="text-gradient-brand-light">чек-лист из&nbsp;40+ пунктов</span>
            </h2>
          </motion.div>

          {/* Scroll indicator (visible at start) */}
          <motion.div
            style={{ opacity: useTransform(scrollYProgress, [0, 0.02, 0.08], [1, 1, 0]), transform: 'translateZ(0)' }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
          >
            <div className="flex flex-col items-center gap-2">
              <span className="text-white/30 text-xs tracking-widest uppercase">Скрольь</span>
              <div className="w-5 h-8 rounded-full border border-white/20 flex justify-center pt-1.5">
                <div
                  className="w-1 h-1.5 bg-white/60 rounded-full animate-scroll-dot"
                />
              </div>
            </div>
          </motion.div>

        </div>
      </div>

      {/* ════════ MARQUEE ════════ */}
      <div className="bg-[var(--surface-900)] py-3.5 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-8 text-sm text-white/60 font-medium">
          {Array(2).fill(null).map((_, i) => (
            <span key={i} className="flex items-center gap-8">
              <span className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> 3 Regular + 1 Deep</span>
              <span className="text-white/20">·</span>
              <span className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Сертифицированная команда</span>
              <span className="text-white/20">·</span>
              <span className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> ЭКО средства</span>
              <span className="text-white/20">·</span>
              <span className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Гарантия качества</span>
              <span className="text-white/20">·</span>
              <span className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Автоматическая оплата</span>
              <span className="text-white/20 mr-8">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ════════ FEATURES ════════ */}
      <Section className="bg-tint-brand">
        <SectionHead tag="Преимущества" title="Почему выбирают нас" text="Всё продумано, чтобы уборка работала как сервис — без лишних действий с вашей стороны" />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
            >
              <Card hover className="h-full p-6">
                <div className="w-11 h-11 rounded-xl bg-[var(--brand-50)] flex items-center justify-center mb-4 text-[var(--brand-600)]">
                  <f.icon size={22} />
                </div>
                <h3 className="text-base font-bold text-[var(--surface-900)] mb-1.5">{f.title}</h3>
                <p className="text-sm text-[var(--surface-800)] leading-relaxed">{f.text}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ════════ HOW IT WORKS ════════ */}
      <Section className="bg-tint-warm">
        <SectionHead tag="4 шага" title="Как начать" text="От расчёта до первой уборки — меньше 5 минут" />

        <div className="relative grid md:grid-cols-4 gap-8">
          {/* Connector line (desktop) */}
          <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-px bg-[var(--surface-200)]" />

          {steps.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.1 }}
              className="relative text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-white border border-[var(--surface-200)] shadow-[var(--shadow-sm)] flex items-center justify-center mx-auto mb-4 text-xl font-bold text-[var(--brand-600)] relative z-10">
                {s.n}
              </div>
              <h3 className="font-bold text-[var(--surface-900)]">{s.title}</h3>
              <p className="text-sm text-[var(--surface-800)] mt-1.5 leading-relaxed">{s.text}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link href="/calculator">
            <Button size="lg" rightIcon={<ArrowRight size={18} />}>Рассчитать стоимость</Button>
          </Link>
        </motion.div>
      </Section>

      {/* ════════ COMPARISON ════════ */}
      <Section className="bg-white">
        <SectionHead tag="Regular vs Deep" title="Что входит в каждый тип визита" />

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {[
            {
              type: 'Regular',
              color: 'emerald',
              items: ['Влажная уборка всех комнат', 'Пылесосить полы и ковры', 'Протирка поверхностей и зеркал', 'Уборка кухни (плита, столешницы)', 'Мытьё санузла', 'Вынос мусора'],
              duration: '~ 4 часа',
            },
            {
              type: 'Deep',
              color: 'violet',
              items: ['Всё из Regular +', 'Мытьё внутри шкафов', 'Удаление пыли с верхних поверхностей', 'Мытьё плинтусов и дверей', 'Детальная уборка кухни', 'Чистка сантехники до блеска', 'Уборка под мебелью'],
              duration: '~ 6 часов',
            },
          ].map((plan, idx) => (
            <motion.div
              key={plan.type}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card hover className={`h-full p-0 overflow-hidden border-t-4 ${idx === 0 ? 'border-t-emerald-500' : 'border-t-violet-500'}`}>
                <div className="p-6 pb-0">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-[var(--surface-900)]">{plan.type}</h3>
                    <Badge variant={idx === 0 ? 'success' : 'info'} size="sm">{plan.duration}</Badge>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <ul className="space-y-2.5">
                    {plan.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2.5 text-sm text-[var(--surface-800)]">
                        <Check size={15} className={`shrink-0 mt-0.5 ${idx === 0 ? 'text-emerald-500' : 'text-violet-500'}`} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ════════ REVIEWS ════════ */}
      <Section className="bg-tint-brand">
        <SectionHead tag="Отзывы" title="Что говорят клиенты" />

        <div className="grid md:grid-cols-3 gap-5">
          {reviews.map((r, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Card hover className="h-full p-6">
                <div className="flex gap-0.5 mb-3">
                  {Array(5).fill(0).map((_, j) => (
                    <Star key={j} size={14} className={j < r.rating ? 'fill-amber-400 text-amber-400' : 'text-[var(--surface-200)]'} />
                  ))}
                </div>
                <p className="text-sm text-[var(--surface-800)] leading-relaxed mb-4">&ldquo;{r.text}&rdquo;</p>
                <div className="flex items-center justify-between pt-4 border-t border-[var(--surface-100)]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[var(--brand-100)] flex items-center justify-center text-xs font-bold text-[var(--brand-700)]">
                      {r.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <span className="text-sm font-semibold text-[var(--surface-900)]">{r.name}</span>
                  </div>
                  <span className="text-xs text-[var(--surface-800)]">{r.tag}</span>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ════════ BOTTOM CTA ════════ */}
      <section className="relative overflow-hidden py-[var(--section-y)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--surface-900)] to-[var(--brand-900)]" />
        <div className="absolute inset-0 grain" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--brand-500)] opacity-10 rounded-full" style={{ filter: 'blur(100px)' }} />

        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Начните с калькулятора
            </h2>
            <p className="mt-4 text-white/60 text-lg leading-relaxed">
              Укажите площадь и нужные услуги — мы покажем точную стоимость подписки за&nbsp;30&nbsp;секунд.
              При годовой оплате — скидка&nbsp;20%.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <Link href="/calculator">
                <Button size="lg" rightIcon={<ArrowRight size={18} />}>Рассчитать стоимость</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="ghost" size="lg" className="text-white/80 hover:text-white hover:bg-white/10">
                  Войти в кабинет
                  <ChevronRight size={16} className="ml-1" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

