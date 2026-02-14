'use client';

import { useState, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';
import { CreditCard, Calendar, PauseCircle, XCircle, Sparkles, Zap, Shield, Clock } from 'lucide-react';
import Button from '@/components/ui/Button';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import { MockAPI } from '@/lib/mockAPI';
import { formatDate, formatPrice, getDaysRemaining } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import type { Subscription, VisitBalance } from '@/types';

function AnimNum({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const spring = useSpring(0, { stiffness: 50, damping: 16 });
  useEffect(() => { spring.set(value); }, [value, spring]);
  useEffect(() => { const u = spring.on('change', v => setDisplay(Math.round(v))); return u; }, [spring]);
  return <>{display}</>;
}

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [balance, setBalance] = useState<VisitBalance | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    Promise.all([MockAPI.getSubscription(), MockAPI.getVisitBalance()])
      .then(([s, b]) => { setSubscription(s); setBalance(b); })
      .finally(() => setLoading(false));
  }, []);

  const handlePause = async () => {
    setIsProcessing(true);
    try {
      if (subscription) { setSubscription(await MockAPI.pauseSubscription(subscription.id)); toast.success('Подписка приостановлена'); setShowPauseModal(false); }
    } catch { toast.error('Ошибка'); }
    finally { setIsProcessing(false); }
  };

  const handleCancel = async () => {
    setIsProcessing(true);
    try {
      if (subscription) { setSubscription(await MockAPI.cancelSubscription(subscription.id)); toast.success('Подписка отменена'); setShowCancelModal(false); }
    } catch { toast.error('Ошибка'); }
    finally { setIsProcessing(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 rounded-xl bg-[var(--brand-50)] flex items-center justify-center animate-pulse">
        <CreditCard size={20} className="text-[var(--brand-600)]" />
      </div>
    </div>
  );

  const daysLeft = subscription ? getDaysRemaining(subscription.nextBillingDate) : 0;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="text-[clamp(1.5rem,3vw,2rem)] font-black tracking-tight text-[var(--n-900)]">
          Подписка
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
          className="text-sm text-[var(--n-400)] mt-1">
          Управление вашей подпиской
        </motion.p>
      </div>

      {subscription && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main details */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2">
            <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
              {/* Status bar */}
              <div className="p-5 border-b border-[var(--n-100)] flex items-center justify-between">
                <h2 className="font-bold text-[var(--n-900)]">Детали подписки</h2>
                <StatusBadge status={subscription.status} />
              </div>

              {/* Info grid */}
              <div className="p-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  {[
                    { label: 'Тип подписки', value: subscription.subscriptionType === 'monthly' ? 'Ежемесячная' : 'Годовая', icon: CreditCard },
                    { label: 'Тип объекта', value: subscription.propertyType === 'residential' ? 'Жилое помещение' : 'Коммерческое', icon: Shield },
                    { label: 'Площадь', value: `${subscription.area} м²`, icon: Sparkles },
                    { label: 'Стоимость/мес', value: formatPrice(subscription.totalPrice), icon: CreditCard },
                    { label: 'Дата начала', value: formatDate(subscription.startDate, 'long'), icon: Calendar },
                    { label: 'Следующее списание', value: formatDate(subscription.nextBillingDate, 'long'), icon: Clock },
                  ].map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.05 }}
                        className="flex items-start gap-3"
                      >
                        <div className="w-9 h-9 rounded-xl bg-[var(--n-50)] flex items-center justify-center shrink-0">
                          <Icon size={16} className="text-[var(--n-400)]" />
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-[var(--n-400)] uppercase tracking-wider">{item.label}</div>
                          <div className="text-sm font-semibold text-[var(--n-900)] mt-0.5">{item.value}</div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Additional services */}
                {subscription.additionalServices.length > 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                    className="mt-6 pt-5 border-t border-[var(--n-100)]">
                    <div className="text-[11px] font-bold text-[var(--n-400)] uppercase tracking-wider mb-3">Дополнительные услуги</div>
                    <div className="flex flex-wrap gap-2">
                      {subscription.additionalServices.map((s) => (
                        <Badge key={s} variant="brand" size="sm">{s}</Badge>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Actions */}
              <div className="p-5 border-t border-[var(--n-100)] bg-[var(--n-50)] flex gap-3">
                <Button variant="outline" onClick={() => setShowPauseModal(true)} leftIcon={<PauseCircle size={16} />}>Приостановить</Button>
                <Button variant="danger" onClick={() => setShowCancelModal(true)} leftIcon={<XCircle size={16} />}>Отменить</Button>
              </div>
            </div>
          </motion.div>

          {/* Balance sidebar */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <div className="rounded-2xl bg-gradient-to-br from-[var(--n-950)] via-[var(--n-900)] to-[var(--brand-900)] text-white shadow-[var(--sh-lg)] overflow-hidden relative">
              <div className="absolute -top-10 -right-10 w-32 h-32 opacity-10 blur-3xl rounded-full" style={{ background: 'var(--brand-400)' }} />
              <div className="relative z-10 p-5">
                <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-white/40 mb-5">Баланс визитов</h3>

                {/* Regular */}
                <div className="mb-5">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                      <Sparkles size={14} className="text-[var(--brand-300)]" />
                    </div>
                    <span className="text-xs font-semibold text-white/60">Regular</span>
                  </div>
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-black"><AnimNum value={balance?.regular.base || 0} /></span>
                    <span className="text-sm text-white/40 pb-1">базовых</span>
                  </div>
                  {(balance?.regular.additional.reduce((s, a) => s + a.count, 0) || 0) > 0 && (
                    <div className="text-xs text-white/30 mt-1">+ {balance?.regular.additional.reduce((s, a) => s + a.count, 0)} доп.</div>
                  )}
                </div>

                {/* Deep */}
                <div className="border-t border-white/10 pt-5 mb-5">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                      <Zap size={14} className="text-[var(--accent-400)]" />
                    </div>
                    <span className="text-xs font-semibold text-white/60">Deep</span>
                  </div>
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-black"><AnimNum value={balance?.deep.base || 0} /></span>
                    <span className="text-sm text-white/40 pb-1">базовых</span>
                  </div>
                  {(balance?.deep.additional.reduce((s, a) => s + a.count, 0) || 0) > 0 && (
                    <div className="text-xs text-white/30 mt-1">+ {balance?.deep.additional.reduce((s, a) => s + a.count, 0)} доп.</div>
                  )}
                </div>

                {/* Period */}
                <div className="border-t border-white/10 pt-5">
                  <div className="text-xs text-white/40 mb-1">Текущий период</div>
                  <div className="text-sm font-semibold text-white/80">
                    {balance && `${formatDate(balance.periodStart)} — ${formatDate(balance.periodEnd)}`}
                  </div>
                  <div className="text-[10px] text-white/30 mt-1">Базовые визиты сгорают в конце периода</div>
                </div>
              </div>
            </div>

            {/* Days left card */}
            <div className="mt-4 rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--n-400)] mb-1">До списания</div>
                  <div className="text-3xl font-black text-[var(--n-900)] tracking-tight">{daysLeft} <span className="text-base text-[var(--n-400)] font-bold">дн</span></div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[var(--brand-50)] flex items-center justify-center">
                  <Clock size={20} className="text-[var(--brand-600)]" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Pause Modal */}
      <Modal isOpen={showPauseModal} onClose={() => setShowPauseModal(false)} title="Приостановить подписку" size="sm">
        <p className="text-sm text-[var(--n-600)] mb-3">При приостановке подписки:</p>
        <ul className="text-sm text-[var(--n-500)] space-y-2 mb-4">
          {['Автоматическое списание будет приостановлено', 'Текущие базовые визиты доступны до конца периода', 'Доп. визиты продолжат действовать'].map((t) => (
            <li key={t} className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[var(--n-300)] mt-1.5 shrink-0" />{t}</li>
          ))}
        </ul>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowPauseModal(false)}>Отмена</Button>
          <Button onClick={handlePause} isLoading={isProcessing}>Приостановить</Button>
        </ModalFooter>
      </Modal>

      {/* Cancel Modal */}
      <Modal isOpen={showCancelModal} onClose={() => setShowCancelModal(false)} title="Отменить подписку" size="sm">
        <p className="text-sm text-[var(--n-600)] mb-3">При отмене подписки:</p>
        <ul className="text-sm text-[var(--n-500)] space-y-2 mb-4">
          {['Все базовые визиты будут аннулированы', 'Доп. визиты продолжат действовать', 'Возврат средств согласно договору'].map((t) => (
            <li key={t} className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[var(--clr-danger)] mt-1.5 shrink-0" />{t}</li>
          ))}
        </ul>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowCancelModal(false)}>Отмена</Button>
          <Button variant="danger" onClick={handleCancel} isLoading={isProcessing}>Отменить подписку</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
