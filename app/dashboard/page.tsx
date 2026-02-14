'use client';

import { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';
import {
  Calendar,
  Sparkles,
  Clock,
  CreditCard,
  AlertCircle,
  ArrowRight,
  ShoppingBag,
  MapPin,
  TrendingUp,
  Zap,
  Shield,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import { MockAPI } from '@/lib/mockAPI';
import { formatDate, formatPrice, getDaysRemaining } from '@/lib/utils';
import Link from 'next/link';
import type { User, Subscription, VisitBalance, Booking } from '@/types';

/* ── Animated number ── */
function AnimNum({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const spring = useSpring(0, { stiffness: 60, damping: 18 });
  useEffect(() => { spring.set(value); }, [value, spring]);
  useEffect(() => {
    const unsub = spring.on('change', (v) => setDisplay(Math.round(v)));
    return unsub;
  }, [spring]);
  return <>{display}{suffix}</>;
}

/* ── Progress ring ── */
function ProgressRing({ value, max, color, size = 56 }: { value: number; max: number; color: string; size?: number }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--n-100)" strokeWidth="5" />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
        initial={{ strokeDasharray: circ, strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ * (1 - pct) }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

/* ── Skeleton ── */
function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-[var(--n-100)] ${className}`} />;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [balance, setBalance] = useState<VisitBalance | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([MockAPI.getUser(), MockAPI.getSubscription(), MockAPI.getVisitBalance(), MockAPI.getBookings()])
      .then(([u, s, b, bk]) => {
        setUser(u);
        setSubscription(s);
        setBalance(b);
        setBookings(bk.filter((x) => x.status === 'scheduled').sort((a, b) => a.date.getTime() - b.date.getTime()));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-72" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-36" />)}
        </div>
        <div className="grid lg:grid-cols-5 gap-5">
          <Skeleton className="lg:col-span-3 h-52" />
          <Skeleton className="lg:col-span-2 h-52" />
        </div>
      </div>
    );
  }

  const totalReg = (balance?.regular.base || 0) + (balance?.regular.additional.reduce((s, a) => s + a.count, 0) || 0);
  const totalDeep = (balance?.deep.base || 0) + (balance?.deep.additional.reduce((s, a) => s + a.count, 0) || 0);
  const daysLeft = subscription ? getDaysRemaining(subscription.nextBillingDate) : 0;
  const nextBooking = bookings[0];

  const stats = [
    {
      label: 'Regular',
      value: totalReg,
      max: 3,
      color: 'var(--brand-500)',
      accent: 'var(--brand-600)',
      bgIcon: 'bg-[var(--brand-50)]',
      textIcon: 'text-[var(--brand-600)]',
      sub: `База: ${balance?.regular.base || 0} · Доп: ${balance?.regular.additional.reduce((s, a) => s + a.count, 0) || 0}`,
      icon: Sparkles,
    },
    {
      label: 'Deep',
      value: totalDeep,
      max: 1,
      color: 'var(--accent-500)',
      accent: 'var(--accent-600)',
      bgIcon: 'bg-[var(--accent-50)]',
      textIcon: 'text-[var(--accent-600)]',
      sub: `База: ${balance?.deep.base || 0} · Доп: ${balance?.deep.additional.reduce((s, a) => s + a.count, 0) || 0}`,
      icon: Zap,
    },
    {
      label: 'До списания',
      value: daysLeft,
      max: 30,
      color: 'var(--brand-500)',
      accent: 'var(--brand-600)',
      bgIcon: 'bg-[var(--brand-50)]',
      textIcon: 'text-[var(--brand-600)]',
      sub: subscription ? formatDate(subscription.nextBillingDate) : '',
      suffix: ' дн',
      icon: Clock,
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[clamp(1.5rem,3vw,2rem)] font-black tracking-tight text-[var(--n-900)]"
        >
          Привет, {user?.name?.split(' ')[0]}!
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="text-sm text-[var(--n-400)] mt-1"
        >
          Управляйте подпиской и бронированиями
        </motion.p>
      </div>

      {/* Contract warning */}
      {!user?.contractSigned && (
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="p-5 rounded-2xl border border-[var(--accent-200)] bg-[var(--accent-50)] flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-100)] flex items-center justify-center shrink-0">
              <AlertCircle size={20} className="text-[var(--accent-600)]" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-[var(--n-900)] text-sm">Требуется подписание договора</h3>
              <p className="text-xs text-[var(--n-500)] mt-0.5 mb-3">Для бронирования уборок подпишите договор через SMS</p>
              <Link href="/dashboard/documents"><Button size="sm">Подписать договор</Button></Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] hover:shadow-[var(--sh-lg)] hover:-translate-y-0.5 transition-all duration-300 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-8 h-8 rounded-lg ${stat.bgIcon} flex items-center justify-center`}>
                        <Icon size={16} className={stat.textIcon} />
                      </div>
                      <span className="text-xs font-bold text-[var(--n-400)] uppercase tracking-wider">{stat.label}</span>
                    </div>
                    <div className="text-3xl font-black text-[var(--n-900)] tracking-tight">
                      <AnimNum value={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="text-[11px] text-[var(--n-400)] mt-1">{stat.sub}</div>
                  </div>
                  <ProgressRing value={stat.value} max={stat.max} color={stat.color} />
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Subscription card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.21 }}
        >
          <div className="rounded-2xl bg-gradient-to-br from-[var(--n-950)] via-[var(--n-900)] to-[var(--brand-900)] text-white shadow-[var(--sh-lg)] p-5 h-full relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-28 h-28 opacity-10 blur-2xl rounded-full" style={{ background: 'var(--brand-400)' }} />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/40">Подписка</span>
                <StatusBadge status={subscription?.status || 'active'} />
              </div>
              <div className="text-2xl font-black tracking-tight">
                {subscription ? formatPrice(subscription.totalPrice) : '—'}
              </div>
              <div className="text-xs text-white/40 mt-0.5">/мес</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main content */}
      <div className="grid lg:grid-cols-5 gap-5">
        {/* Next cleaning */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-3"
        >
          <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
            <div className="p-5 border-b border-[var(--n-100)] flex items-center justify-between">
              <h2 className="font-bold text-[var(--n-900)]">Ближайшая уборка</h2>
              <Link href="/dashboard/calendar">
                <Button variant="ghost" size="sm" rightIcon={<ArrowRight size={14} />}>Все</Button>
              </Link>
            </div>
            <div className="p-5">
              {nextBooking ? (
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    nextBooking.visitType === 'regular'
                      ? 'bg-[var(--brand-50)] text-[var(--brand-600)]'
                      : 'bg-[var(--accent-50)] text-[var(--accent-600)]'
                  }`}>
                    <Calendar size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <h3 className="font-bold text-[var(--n-900)]">
                        {nextBooking.visitType === 'regular' ? 'Regular' : 'Deep'} уборка
                      </h3>
                      <Badge variant={nextBooking.visitType === 'regular' ? 'brand' : 'warning'} size="sm">
                        {nextBooking.visitType === 'regular' ? '~4 ч' : '~6 ч'}
                      </Badge>
                    </div>
                    <div className="text-sm text-[var(--n-500)] space-y-1">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-[var(--n-400)]" />
                        {formatDate(nextBooking.date, 'long')}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-[var(--n-400)]" />
                        {nextBooking.timeSlot}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Link href="/dashboard/calendar"><Button size="sm">Перенести</Button></Link>
                      <Link href="/dashboard/calendar"><Button variant="outline" size="sm">Отменить</Button></Link>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--n-100)] flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-7 h-7 text-[var(--n-300)]" />
                  </div>
                  <p className="text-sm text-[var(--n-400)] mb-4">Нет запланированных уборок</p>
                  <Link href="/dashboard/calendar"><Button size="sm">Забронировать</Button></Link>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36 }}
          className="lg:col-span-2"
        >
          <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
            <div className="p-5 border-b border-[var(--n-100)]">
              <h2 className="font-bold text-[var(--n-900)]">Быстрые действия</h2>
            </div>
            <div className="p-2.5 space-y-0.5">
              {[
                { href: '/dashboard/calendar', icon: Calendar, label: 'Забронировать уборку', color: 'text-[var(--brand-600)]', bg: 'bg-[var(--brand-50)]' },
                { href: '/dashboard/additional-visits', icon: ShoppingBag, label: 'Купить доп. визиты', color: 'text-[var(--accent-600)]', bg: 'bg-[var(--accent-50)]' },
                { href: '/dashboard/addresses', icon: MapPin, label: 'Управление адресами', color: 'text-[var(--brand-600)]', bg: 'bg-[var(--brand-50)]' },
                { href: '/dashboard/subscription', icon: CreditCard, label: 'Детали подписки', color: 'text-[var(--n-600)]', bg: 'bg-[var(--n-100)]' },
              ].map(({ href, icon: Icon, label, color, bg }, i) => (
                <motion.div
                  key={href}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.06 }}
                >
                  <Link
                    href={href}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[var(--n-50)] transition-all group"
                  >
                    <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center transition-colors`}>
                      <Icon size={16} className={color} />
                    </div>
                    <span className="text-sm font-medium text-[var(--n-700)] group-hover:text-[var(--n-900)] transition-colors">{label}</span>
                    <ArrowRight size={14} className="ml-auto text-[var(--n-300)] group-hover:text-[var(--n-500)] group-hover:translate-x-0.5 transition-all" />
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
