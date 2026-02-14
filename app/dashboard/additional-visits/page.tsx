'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Sparkles, Clock, Zap, Minus, Plus, ArrowRight } from 'lucide-react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import { MockAPI } from '@/lib/mockAPI';
import { formatDate, formatPrice, getDaysRemaining } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import type { AdditionalVisitPurchase, VisitType, PriceSettings } from '@/types';

export default function AdditionalVisitsPage() {
  const [purchases, setPurchases] = useState<AdditionalVisitPurchase[]>([]);
  const [priceSettings, setPriceSettings] = useState<PriceSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [purchaseType, setPurchaseType] = useState<VisitType>('regular');
  const [purchaseQty, setPurchaseQty] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    Promise.all([MockAPI.getAdditionalPurchases(), MockAPI.getPriceSettings()])
      .then(([p, s]) => { setPurchases(p); setPriceSettings(s); })
      .catch(() => toast.error('Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const handlePurchase = async () => {
    setIsProcessing(true);
    try {
      const purchase = await MockAPI.purchaseAdditionalVisits(purchaseType, purchaseQty);
      setPurchases([purchase, ...purchases]);
      toast.success(`Куплено ${purchaseQty} ${purchaseType === 'regular' ? 'Regular' : 'Deep'} визитов! Действуют 90 дней`, { duration: 4000 });
      setShowPurchaseModal(false);
    } catch (error: any) { toast.error(error.message || 'Ошибка покупки'); }
    finally { setIsProcessing(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 rounded-xl bg-[var(--brand-50)] flex items-center justify-center animate-pulse">
        <ShoppingBag size={20} className="text-[var(--brand-600)]" />
      </div>
    </div>
  );

  const unitPrice = priceSettings?.additionalVisits[purchaseType] || 0;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="text-[clamp(1.5rem,3vw,2rem)] font-black tracking-tight text-[var(--n-900)]">
            Дополнительные визиты
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
            className="text-sm text-[var(--n-400)] mt-1">
            Купите дополнительные визиты к подписке
          </motion.p>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <Button onClick={() => setShowPurchaseModal(true)} leftIcon={<ShoppingBag size={16} />}>Купить</Button>
        </motion.div>
      </div>

      {/* Price cards */}
      <div className="grid md:grid-cols-2 gap-5 mb-8">
        {[
          {
            type: 'regular' as const,
            label: 'Regular визит',
            desc: 'Поддерживающая уборка · 4 часа',
            icon: Sparkles,
            price: priceSettings?.additionalVisits.regular || 0,
            colorBg: 'bg-[var(--brand-50)]',
            colorText: 'text-[var(--brand-600)]',
            colorBorder: 'border-[var(--brand-200)]',
            colorPrice: 'text-[var(--brand-600)]',
            gradient: 'from-[var(--brand-500)] to-[var(--brand-600)]',
          },
          {
            type: 'deep' as const,
            label: 'Deep визит',
            desc: 'Генеральная уборка · 6 часов',
            icon: Zap,
            price: priceSettings?.additionalVisits.deep || 0,
            colorBg: 'bg-[var(--accent-50)]',
            colorText: 'text-[var(--accent-600)]',
            colorBorder: 'border-[var(--accent-200)]',
            colorPrice: 'text-[var(--accent-600)]',
            gradient: 'from-[var(--accent-500)] to-[var(--accent-600)]',
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`rounded-2xl border ${card.colorBorder} bg-[var(--n-0)] shadow-[var(--sh-sm)] hover:shadow-[var(--sh-lg)] hover:-translate-y-0.5 transition-all duration-300 overflow-hidden`}
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${card.colorBg} flex items-center justify-center`}>
                    <Icon size={22} className={card.colorText} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--n-900)]">{card.label}</h3>
                    <div className="text-xs text-[var(--n-500)]">{card.desc}</div>
                  </div>
                </div>
                <div className={`text-3xl font-black ${card.colorPrice} tracking-tight mb-5`}>
                  {formatPrice(card.price)}
                  <span className="text-sm text-[var(--n-400)] font-medium ml-1">/ визит</span>
                </div>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => { setPurchaseType(card.type); setShowPurchaseModal(true); }}
                  rightIcon={<ArrowRight size={16} />}
                >
                  Купить {card.label.split(' ')[0]}
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Purchase history */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
          <div className="p-5 border-b border-[var(--n-100)]">
            <h2 className="font-bold text-[var(--n-900)]">История покупок</h2>
          </div>

          {purchases.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[var(--n-100)] flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-7 h-7 text-[var(--n-300)]" />
              </div>
              <p className="text-sm text-[var(--n-400)]">Нет дополнительных визитов</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--n-100)]">
              {purchases.map((purchase, i) => {
                const daysLeft = getDaysRemaining(purchase.expiresAt);
                const isExpired = daysLeft <= 0;
                const isRegular = purchase.visitType === 'regular';

                return (
                  <motion.div
                    key={purchase.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25 + i * 0.05 }}
                    className={`p-5 flex items-center gap-4 ${isExpired ? 'opacity-50' : ''}`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isRegular ? 'bg-[var(--brand-50)] text-[var(--brand-600)]' : 'bg-[var(--accent-50)] text-[var(--accent-600)]'
                    }`}>
                      {isRegular ? <Sparkles size={18} /> : <Zap size={18} />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <Badge variant={isRegular ? 'brand' : 'warning'} size="sm">{isRegular ? 'Regular' : 'Deep'}</Badge>
                        {isExpired && <Badge variant="danger" size="sm">Истёк</Badge>}
                      </div>
                      <div className="text-sm font-semibold text-[var(--n-900)]">
                        {purchase.quantity} визитов × {formatPrice(purchase.pricePerVisit)}
                      </div>
                      <div className="text-xs text-[var(--n-400)] mt-0.5">Куплено: {formatDate(purchase.purchaseDate)}</div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-[var(--n-900)]">{formatPrice(purchase.totalPrice)}</div>
                      <div className="text-xs text-[var(--n-500)]">
                        Осталось: {purchase.remaining}/{purchase.quantity}
                      </div>
                      {!isExpired && (
                        <div className="text-[10px] text-[var(--n-400)] flex items-center gap-1 justify-end mt-0.5">
                          <Clock size={10} /> {daysLeft} дней
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>

      {/* Purchase Modal */}
      <Modal isOpen={showPurchaseModal} onClose={() => setShowPurchaseModal(false)} title="Купить визиты" size="sm">
        <div className="space-y-6">
          {/* Type */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--n-400)] mb-3">Тип визита</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'regular' as const, label: 'Regular', price: priceSettings?.additionalVisits.regular || 0, icon: Sparkles, color: 'brand' },
                { value: 'deep' as const, label: 'Deep', price: priceSettings?.additionalVisits.deep || 0, icon: Zap, color: 'accent' },
              ].map((opt) => {
                const sel = purchaseType === opt.value;
                const Icon = opt.icon;
                return (
                  <motion.button
                    key={opt.value}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setPurchaseType(opt.value)}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      sel
                        ? `border-[var(--${opt.color}-500)] bg-[var(--${opt.color}-50)]`
                        : 'border-[var(--n-150)] hover:border-[var(--n-200)]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mx-auto mb-2 ${sel ? `text-[var(--${opt.color}-600)]` : 'text-[var(--n-400)]'}`} />
                    <div className="font-bold text-[var(--n-900)] text-sm">{opt.label}</div>
                    <div className="text-xs text-[var(--n-500)]">{formatPrice(opt.price)}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--n-400)] mb-3">Количество</label>
            <div className="flex items-center justify-center gap-5">
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                onClick={() => setPurchaseQty(Math.max(1, purchaseQty - 1))}
                className="w-12 h-12 rounded-xl border border-[var(--n-200)] flex items-center justify-center hover:bg-[var(--n-50)] transition-colors">
                <Minus size={18} className="text-[var(--n-600)]" />
              </motion.button>
              <motion.span key={purchaseQty} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                className="text-4xl font-black text-[var(--n-900)] w-12 text-center tabular-nums">
                {purchaseQty}
              </motion.span>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                onClick={() => setPurchaseQty(purchaseQty + 1)}
                className="w-12 h-12 rounded-xl border border-[var(--n-200)] flex items-center justify-center hover:bg-[var(--n-50)] transition-colors">
                <Plus size={18} className="text-[var(--n-600)]" />
              </motion.button>
            </div>
          </div>

          {/* Total */}
          <div className="p-4 rounded-xl bg-[var(--n-50)] border border-[var(--n-100)]">
            <div className="flex justify-between items-center">
              <span className="text-sm text-[var(--n-500)]">Итого</span>
              <span className="text-2xl font-black text-[var(--n-900)] tracking-tight">{formatPrice(unitPrice * purchaseQty)}</span>
            </div>
            <div className="text-xs text-[var(--n-400)] mt-1 flex items-center gap-1">
              <Clock size={12} /> Действуют 90 дней
            </div>
          </div>
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={() => setShowPurchaseModal(false)}>Отмена</Button>
          <Button onClick={handlePurchase} isLoading={isProcessing}>Оплатить {formatPrice(unitPrice * purchaseQty)}</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
