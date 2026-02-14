'use client';

import { useState, useEffect, useRef, type ReactNode } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Home,
  Building2,
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
  Calendar,
  Shield,
  Plus,
  Minus,
  Leaf,
  Zap,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Button from '@/components/ui/Button';
import { MockAPI } from '@/lib/mockAPI';
import { formatPrice } from '@/lib/utils';
import { PropertyType, SubscriptionType } from '@/types';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

/* ─── Helpers ─── */

function FadeIn({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function AnimatedPrice({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const spring = useSpring(value, { stiffness: 80, damping: 20 });

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsub = spring.on('change', (v) => setDisplay(Math.round(v)));
    return unsub;
  }, [spring]);

  return <>{display.toLocaleString('ru-RU')} ₽</>;
}

/* ─── Custom range slider ─── */
function AreaSlider({ value, onChange, min, max }: { value: number; onChange: (v: number) => void; min: number; max: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = ((value - min) / (max - min)) * 100;

  const handleInteraction = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const raw = (clientX - rect.left) / rect.width;
    const clamped = Math.min(Math.max(raw, 0), 1);
    const newVal = Math.round(min + clamped * (max - min));
    onChange(newVal);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    handleInteraction(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pressure > 0) handleInteraction(e.clientX);
  };

  return (
    <div className="pt-2 pb-4">
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className="relative h-12 flex items-center cursor-pointer touch-none select-none"
      >
        {/* Track */}
        <div className="absolute inset-x-0 h-2 rounded-full bg-[var(--n-150)]">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[var(--brand-500)] to-[var(--brand-400)]"
            style={{ width: `${pct}%` }}
            layout
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>

        {/* Thumb */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white border-[3px] border-[var(--brand-500)] shadow-[var(--sh-md)] z-10 pointer-events-none"
          style={{ left: `calc(${pct}% - 14px)` }}
          layout
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {/* Tooltip */}
          <motion.div
            className="absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-[var(--n-900)] text-white text-xs font-bold whitespace-nowrap"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            key={value}
          >
            {value} м²
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-[var(--n-900)]" />
          </motion.div>
        </motion.div>
      </div>
      <div className="flex justify-between text-xs text-[var(--n-400)] mt-0 px-0.5">
        <span>{min} м²</span>
        <span>{max} м²</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   CALCULATOR PAGE
═══════════════════════════════════════ */

const STEPS = [
  { key: 'type', label: 'Объект', icon: Home },
  { key: 'area', label: 'Площадь', icon: Zap },
  { key: 'extras', label: 'Услуги', icon: Sparkles },
  { key: 'result', label: 'Итого', icon: Check },
] as const;

export default function CalculatorPage() {
  const [step, setStep] = useState(0);
  const [area, setArea] = useState(75);
  const [propertyType, setPropertyType] = useState<PropertyType>('residential');
  const [subscriptionType, setSubscriptionType] = useState<SubscriptionType>('monthly');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [availableServices, setAvailableServices] = useState<{ name: string; price: number }[]>([]);
  const [result, setResult] = useState<any>(null);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    MockAPI.getPriceSettings().then((s) => setAvailableServices(s.additionalServices));
  }, []);

  useEffect(() => {
    if (area > 0) {
      const t = setTimeout(() => {
        MockAPI.calculatePrice(area, propertyType, subscriptionType, selectedServices)
          .then(setResult)
          .catch(() => toast.error('Ошибка расчёта'));
      }, 200);
      return () => clearTimeout(t);
    }
  }, [area, propertyType, subscriptionType, selectedServices]);

  const toggleService = (name: string) =>
    setSelectedServices((p) => (p.includes(name) ? p.filter((s) => s !== name) : [...p, name]));

  const goTo = (i: number) => {
    setDirection(i > step ? 1 : -1);
    setStep(i);
  };
  const next = () => goTo(Math.min(step + 1, 3));
  const back = () => goTo(Math.max(step - 1, 0));

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -80 : 80, opacity: 0 }),
  };

  return (
    <div className="min-h-screen bg-[var(--n-25)]">
      <Navbar />

      {/* ── Hero header ── */}
      <section className="relative pt-28 pb-6 px-6 sm:px-10 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-30 blur-[120px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, var(--brand-400) 0%, transparent 70%)' }} />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <FadeIn>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--brand-50)] border border-[var(--brand-100)] mb-5"
            >
              <Sparkles size={14} className="text-[var(--brand-600)]" />
              <span className="text-sm font-medium text-[var(--brand-700)]">Калькулятор подписки</span>
            </motion.div>
            <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-black tracking-[-0.03em] text-[var(--n-900)] leading-[1.05]">
              Узнайте стоимость
              <br />
              <span className="text-[var(--n-400)]">за 30 секунд</span>
            </h1>
          </FadeIn>
        </div>
      </section>

      {/* ── Stepper ── */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 mb-8">
        <FadeIn delay={0.1}>
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => {
              const isActive = i === step;
              const isDone = i < step;
              const Icon = s.icon;
              return (
                <div key={s.key} className="flex items-center flex-1 last:flex-none">
                  <button
                    onClick={() => goTo(i)}
                    className="group flex flex-col items-center gap-2 relative"
                  >
                    <motion.div
                      className={`relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? 'bg-[var(--brand-600)] text-white shadow-[var(--shadow-brand)]'
                          : isDone
                          ? 'bg-[var(--brand-100)] text-[var(--brand-700)]'
                          : 'bg-[var(--n-100)] text-[var(--n-400)] group-hover:bg-[var(--n-150)]'
                      }`}
                      animate={isActive ? { scale: [1, 1.08, 1] } : {}}
                      transition={{ duration: 0.4 }}
                    >
                      {isDone ? <Check size={18} strokeWidth={2.5} /> : <Icon size={18} />}
                    </motion.div>
                    <span className={`text-xs font-semibold transition-colors hidden sm:block ${
                      isActive ? 'text-[var(--brand-700)]' : isDone ? 'text-[var(--brand-600)]' : 'text-[var(--n-400)]'
                    }`}>{s.label}</span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div className="flex-1 h-px mx-3 sm:mx-5 relative">
                      <div className="absolute inset-0 bg-[var(--n-150)]" />
                      <motion.div
                        className="absolute inset-y-0 left-0 bg-[var(--brand-400)]"
                        initial={{ width: '0%' }}
                        animate={{ width: isDone ? '100%' : '0%' }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </FadeIn>
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 pb-20">
        <div className="grid lg:grid-cols-5 gap-6">

          {/* ── Left: Steps ── */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-lg)] overflow-hidden">
              <div className="p-6 sm:p-8 min-h-[420px] relative">
                <AnimatePresence mode="wait" custom={direction}>

                  {/* ─ Step 0: Property type + billing ─ */}
                  {step === 0 && (
                    <motion.div
                      key="s0"
                      custom={direction}
                      variants={slideVariants}
                      initial="enter" animate="center" exit="exit"
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="text-xs font-semibold text-[var(--brand-600)] uppercase tracking-[0.15em] mb-2">Шаг 1 из 4</p>
                      <h2 className="text-2xl font-bold text-[var(--n-900)] tracking-tight mb-8">Выберите тип объекта</h2>

                      <div className="grid sm:grid-cols-2 gap-4 mb-10">
                        {[
                          { value: 'residential' as const, Icon: Home, label: 'Жилое', desc: 'Квартира, дом, таунхаус' },
                          { value: 'commercial' as const, Icon: Building2, label: 'Коммерческое', desc: 'Офис, магазин, студия' },
                        ].map((opt) => {
                          const selected = propertyType === opt.value;
                          return (
                            <motion.button
                              key={opt.value}
                              onClick={() => setPropertyType(opt.value)}
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.98 }}
                              className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-200 ${
                                selected
                                  ? 'border-[var(--brand-500)] bg-[var(--brand-50)] shadow-[var(--shadow-brand)]'
                                  : 'border-[var(--n-150)] hover:border-[var(--n-200)] bg-[var(--n-0)]'
                              }`}
                            >
                              <AnimatePresence>
                                {selected && (
                                  <motion.div
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[var(--brand-600)] flex items-center justify-center"
                                  >
                                    <Check size={14} className="text-white" strokeWidth={3} />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors ${
                                selected ? 'bg-[var(--brand-100)] text-[var(--brand-600)]' : 'bg-[var(--n-100)] text-[var(--n-500)]'
                              }`}>
                                <opt.Icon size={22} />
                              </div>
                              <div className="font-bold text-[var(--n-900)] text-lg">{opt.label}</div>
                              <div className="text-sm text-[var(--n-500)] mt-0.5">{opt.desc}</div>
                            </motion.button>
                          );
                        })}
                      </div>

                      <h3 className="text-lg font-bold text-[var(--n-900)] mb-4">Тип оплаты</h3>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {[
                          { value: 'monthly' as const, label: 'Ежемесячная', desc: 'Списание каждый месяц' },
                          { value: 'yearly' as const, label: 'Годовая', desc: 'Разовый платёж, выгоднее', badge: '−20%' },
                        ].map((opt) => {
                          const selected = subscriptionType === opt.value;
                          return (
                            <motion.button
                              key={opt.value}
                              onClick={() => setSubscriptionType(opt.value)}
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.98 }}
                              className={`relative p-5 rounded-xl border-2 text-left transition-all duration-200 ${
                                selected
                                  ? 'border-[var(--brand-500)] bg-[var(--brand-50)]'
                                  : 'border-[var(--n-150)] hover:border-[var(--n-200)]'
                              }`}
                            >
                              {opt.badge && (
                                <div className="absolute -top-2.5 right-3 px-2.5 py-0.5 rounded-full bg-[var(--accent-500)] text-white text-[11px] font-bold">
                                  {opt.badge}
                                </div>
                              )}
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                                  selected ? 'border-[var(--brand-500)] bg-[var(--brand-500)]' : 'border-[var(--n-300)]'
                                }`}>
                                  {selected && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2 h-2 rounded-full bg-white" />}
                                </div>
                                <div>
                                  <div className="font-bold text-[var(--n-900)] text-sm">{opt.label}</div>
                                  <div className="text-xs text-[var(--n-500)]">{opt.desc}</div>
                                </div>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* ─ Step 1: Area ─ */}
                  {step === 1 && (
                    <motion.div
                      key="s1"
                      custom={direction}
                      variants={slideVariants}
                      initial="enter" animate="center" exit="exit"
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="text-xs font-semibold text-[var(--brand-600)] uppercase tracking-[0.15em] mb-2">Шаг 2 из 4</p>
                      <h2 className="text-2xl font-bold text-[var(--n-900)] tracking-tight mb-10">Укажите площадь</h2>

                      <div className="text-center mb-6">
                        <div className="flex items-center justify-center gap-4">
                          <motion.button
                            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                            onClick={() => setArea(Math.max(20, area - 5))}
                            className="w-10 h-10 rounded-xl bg-[var(--n-100)] hover:bg-[var(--n-150)] text-[var(--n-600)] flex items-center justify-center transition-colors"
                          >
                            <Minus size={18} />
                          </motion.button>
                          <div className="relative">
                            <motion.span
                              key={area}
                              initial={{ y: 10, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              className="text-7xl sm:text-8xl font-black text-[var(--n-900)] tracking-tighter leading-none tabular-nums"
                            >
                              {area}
                            </motion.span>
                            <span className="text-2xl font-bold text-[var(--n-400)] ml-2">м²</span>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                            onClick={() => setArea(Math.min(300, area + 5))}
                            className="w-10 h-10 rounded-xl bg-[var(--n-100)] hover:bg-[var(--n-150)] text-[var(--n-600)] flex items-center justify-center transition-colors"
                          >
                            <Plus size={18} />
                          </motion.button>
                        </div>
                      </div>

                      <AreaSlider value={area} onChange={setArea} min={20} max={300} />

                      <div className="flex flex-wrap gap-2 mt-6 justify-center">
                        {[40, 60, 80, 100, 150, 200].map((v) => (
                          <motion.button
                            key={v}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setArea(v)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                              area === v
                                ? 'bg-[var(--brand-600)] text-white shadow-[var(--shadow-brand)]'
                                : 'bg-[var(--n-100)] text-[var(--n-700)] hover:bg-[var(--n-150)]'
                            }`}
                          >
                            {v} м²
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* ─ Step 2: Extras ─ */}
                  {step === 2 && (
                    <motion.div
                      key="s2"
                      custom={direction}
                      variants={slideVariants}
                      initial="enter" animate="center" exit="exit"
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="text-xs font-semibold text-[var(--brand-600)] uppercase tracking-[0.15em] mb-2">Шаг 3 из 4</p>
                      <h2 className="text-2xl font-bold text-[var(--n-900)] tracking-tight mb-1">Дополнительные услуги</h2>
                      <p className="text-sm text-[var(--n-500)] mb-8">Опционально — можно пропустить этот шаг</p>

                      <div className="space-y-3">
                        {availableServices.map((s, i) => {
                          const active = selectedServices.includes(s.name);
                          return (
                            <motion.button
                              key={s.name}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.06 }}
                              onClick={() => toggleService(s.name)}
                              whileHover={{ x: 2 }}
                              whileTap={{ scale: 0.99 }}
                              className={`w-full flex items-center justify-between p-4 sm:p-5 rounded-xl border-2 text-left transition-all duration-200 ${
                                active
                                  ? 'border-[var(--brand-500)] bg-[var(--brand-50)] shadow-[var(--shadow-brand)]'
                                  : 'border-[var(--n-150)] hover:border-[var(--n-200)] bg-[var(--n-0)]'
                              }`}
                            >
                              <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                                  active ? 'bg-[var(--brand-100)] text-[var(--brand-600)]' : 'bg-[var(--n-100)] text-[var(--n-400)]'
                                }`}>
                                  <Sparkles size={18} />
                                </div>
                                <div>
                                  <div className="font-semibold text-[var(--n-900)]">{s.name}</div>
                                  <div className="text-sm text-[var(--n-500)]">+{formatPrice(s.price)}/мес</div>
                                </div>
                              </div>
                              <motion.div
                                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                  active ? 'bg-[var(--brand-600)] border-[var(--brand-600)]' : 'border-[var(--n-300)]'
                                }`}
                                animate={active ? { scale: [1, 1.2, 1] } : {}}
                                transition={{ duration: 0.3 }}
                              >
                                {active && <Check size={14} className="text-white" strokeWidth={3} />}
                              </motion.div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* ─ Step 3: Result ─ */}
                  {step === 3 && (
                    <motion.div
                      key="s3"
                      custom={direction}
                      variants={slideVariants}
                      initial="enter" animate="center" exit="exit"
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="text-xs font-semibold text-[var(--brand-600)] uppercase tracking-[0.15em] mb-2">Готово</p>
                      <h2 className="text-2xl font-bold text-[var(--n-900)] tracking-tight mb-6">Ваша подписка</h2>

                      {result && (
                        <div className="space-y-6">
                          {/* Price hero */}
                          <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            className="relative p-6 rounded-2xl bg-gradient-to-br from-[var(--n-950)] to-[var(--brand-900)] text-white overflow-hidden"
                          >
                            <div className="absolute top-0 right-0 w-40 h-40 opacity-10 blur-[60px]"
                              style={{ background: 'radial-gradient(circle, var(--brand-400) 0%, transparent 70%)' }} />
                            <div className="relative z-10">
                              <div className="text-sm text-white/50 mb-2">
                                {subscriptionType === 'monthly' ? 'Ежемесячно' : 'Разовый годовой платёж'}
                              </div>
                              <div className="text-5xl font-black tracking-tight leading-none">
                                <AnimatedPrice value={subscriptionType === 'monthly' ? result.monthlyPrice : result.yearlyPrice} />
                              </div>
                              {subscriptionType === 'yearly' && (
                                <motion.div
                                  initial={{ opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.3 }}
                                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--brand-500)]/20 text-[var(--brand-300)] text-sm font-semibold"
                                >
                                  <Zap size={13} />
                                  Экономия: {formatPrice(result.monthlyPrice * 12 - result.yearlyPrice)} в год
                                </motion.div>
                              )}
                            </div>
                          </motion.div>

                          {/* Breakdown */}
                          <div className="space-y-3 px-1">
                            {[
                              { label: 'Площадь', value: `${area} м² · ${propertyType === 'residential' ? 'Жилое' : 'Коммерческое'}` },
                              { label: 'Базовый пакет', value: `${formatPrice(result.basePrice)}/мес` },
                              ...(result.servicesPrice > 0 ? [{ label: 'Доп. услуги', value: `+${formatPrice(result.servicesPrice)}/мес` }] : []),
                            ].map((row, i) => (
                              <motion.div
                                key={row.label}
                                initial={{ opacity: 0, x: -16 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.15 + i * 0.08 }}
                                className="flex justify-between items-center text-sm py-2 border-b border-[var(--n-100)] last:border-0"
                              >
                                <span className="text-[var(--n-500)]">{row.label}</span>
                                <span className="font-semibold text-[var(--n-900)]">{row.value}</span>
                              </motion.div>
                            ))}
                          </div>

                          {/* Features */}
                          <div className="space-y-2.5">
                            {[
                              { icon: Calendar, text: '3 Regular + 1 Deep визит' },
                              { icon: Shield, text: 'Гарантия переуборки 24ч' },
                              { icon: Leaf, text: 'ЭКО-средства включены' },
                            ].map((f, i) => (
                              <motion.div
                                key={f.text}
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.35 + i * 0.08 }}
                                className="flex items-center gap-3 text-sm text-[var(--n-600)]"
                              >
                                <div className="w-7 h-7 rounded-lg bg-[var(--brand-50)] flex items-center justify-center">
                                  <f.icon size={14} className="text-[var(--brand-600)]" />
                                </div>
                                {f.text}
                              </motion.div>
                            ))}
                          </div>

                          <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                          >
                            <Link href="/dashboard" className="block">
                              <Button size="lg" className="w-full" rightIcon={<ArrowRight size={18} />}>
                                Оформить подписку
                              </Button>
                            </Link>
                          </motion.div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Navigation bar */}
              <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-t border-[var(--n-100)] bg-[var(--n-50)]">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={step === 0}
                  onClick={back}
                  leftIcon={<ArrowLeft size={16} />}
                >
                  Назад
                </Button>
                {step < 3 && (
                  <Button size="sm" onClick={next} rightIcon={<ArrowRight size={16} />}>
                    {step === 2 ? 'Рассчитать' : 'Далее'}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* ── Right: Live sidebar ── */}
          <div className="lg:col-span-2">
            <FadeIn delay={0.15}>
              <div className="sticky top-24 space-y-5">

                {/* Price card */}
                <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-md)] overflow-hidden">
                  <div className="p-5 bg-gradient-to-br from-[var(--n-950)] via-[var(--n-900)] to-[var(--brand-900)] text-white relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 opacity-10 rounded-full blur-2xl"
                      style={{ background: 'var(--brand-400)' }} />
                    <div className="relative z-10">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/40 mb-2">Предварительный расчёт</div>
                      <div className="text-3xl font-black tracking-tight leading-none">
                        {result ? <AnimatedPrice value={subscriptionType === 'monthly' ? result.monthlyPrice : result.yearlyPrice} /> : '—'}
                      </div>
                      <div className="text-white/50 text-sm mt-1">
                        {subscriptionType === 'monthly' ? 'в месяц' : 'в год · скидка 20%'}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    {/* Regular badge */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--n-50)] border border-[var(--n-100)]">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-600)] flex items-center justify-center text-white text-xs font-black shadow-sm">
                        3
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[var(--n-900)]">Regular</div>
                        <div className="text-xs text-[var(--n-500)]">Поддерживающая · до 4ч</div>
                      </div>
                    </div>
                    {/* Deep badge */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--n-50)] border border-[var(--n-100)]">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent-500)] to-[var(--accent-600)] flex items-center justify-center text-white text-xs font-black shadow-sm">
                        1
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[var(--n-900)]">Deep</div>
                        <div className="text-xs text-[var(--n-500)]">Генеральная · до 6ч</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Trust points */}
                <div className="space-y-3">
                  {[
                    { Icon: Shield, text: 'Гарантия переуборки' },
                    { Icon: Calendar, text: 'Гибкий график' },
                    { Icon: Leaf, text: 'Сертифицированная ЭКО-химия' },
                  ].map(({ Icon, text }, i) => (
                    <motion.div
                      key={text}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.08 }}
                      className="flex items-center gap-3 text-sm text-[var(--n-600)]"
                    >
                      <div className="w-8 h-8 rounded-xl bg-[var(--brand-50)] border border-[var(--brand-100)] flex items-center justify-center">
                        <Icon size={15} className="text-[var(--brand-600)]" />
                      </div>
                      {text}
                    </motion.div>
                  ))}
                </div>

              </div>
            </FadeIn>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
}
