'use client';

import { useState, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';
import { Receipt, Download, CheckCircle, XCircle, Clock, TrendingUp, CreditCard } from 'lucide-react';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import { MockAPI } from '@/lib/mockAPI';
import { formatDate, formatPrice } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import type { Payment } from '@/types';

function AnimNum({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const spring = useSpring(0, { stiffness: 50, damping: 16 });
  useEffect(() => { spring.set(value); }, [value, spring]);
  useEffect(() => { const u = spring.on('change', v => setDisplay(Math.round(v))); return u; }, [spring]);
  return <>{display.toLocaleString('ru-RU')} ₽</>;
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    MockAPI.getPayments()
      .then((data) => setPayments(data.sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())))
      .catch(() => toast.error('Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const downloadReceipt = () => {
    toast.success('Чек скачивается...');
    setTimeout(() => toast.success('Чек скачан!'), 1000);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 rounded-xl bg-[var(--brand-50)] flex items-center justify-center animate-pulse">
        <Receipt size={20} className="text-[var(--brand-600)]" />
      </div>
    </div>
  );

  const totalPaid = payments.filter(p => p.status === 'success').reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="text-[clamp(1.5rem,3vw,2rem)] font-black tracking-tight text-[var(--n-900)]">
          Платежи
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
          className="text-sm text-[var(--n-400)] mt-1">
          История всех платежей
        </motion.p>
      </div>

      {/* Summary cards */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {/* Total paid */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="rounded-2xl bg-gradient-to-br from-[var(--n-950)] via-[var(--n-900)] to-[var(--brand-900)] text-white p-5 relative overflow-hidden">
            <div className="absolute -top-6 -right-6 w-24 h-24 opacity-10 blur-2xl rounded-full" style={{ background: 'var(--brand-400)' }} />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={14} className="text-white/40" />
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/40">Всего оплачено</span>
              </div>
              <div className="text-2xl font-black tracking-tight"><AnimNum value={totalPaid} /></div>
            </div>
          </div>
        </motion.div>

        {/* Count */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}>
          <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] p-5">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard size={14} className="text-[var(--n-400)]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--n-400)]">Количество</span>
            </div>
            <div className="text-2xl font-black text-[var(--n-900)] tracking-tight">{payments.length}</div>
          </div>
        </motion.div>

        {/* Last payment */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
          <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] p-5">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={14} className="text-[var(--n-400)]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--n-400)]">Последний</span>
            </div>
            <div className="text-2xl font-black text-[var(--n-900)] tracking-tight">
              {payments.length > 0 ? formatDate(payments[0].paymentDate) : '—'}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Payments table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
        <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
          <div className="p-5 border-b border-[var(--n-100)]">
            <h2 className="font-bold text-[var(--n-900)]">Список платежей</h2>
          </div>

          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--n-100)]">
                  {['Дата', 'Описание', 'Статус', 'Сумма', 'Чек'].map((h) => (
                    <th key={h} className={`text-${h === 'Сумма' || h === 'Чек' ? 'right' : 'left'} text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--n-400)] py-3 px-5`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((payment, i) => (
                  <motion.tr
                    key={payment.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 + i * 0.04 }}
                    className="border-b border-[var(--n-50)] hover:bg-[var(--n-50)] transition-colors"
                  >
                    <td className="py-4 px-5">
                      <span className="text-sm font-medium text-[var(--n-900)]">{formatDate(payment.paymentDate)}</span>
                    </td>
                    <td className="py-4 px-5">
                      <span className="text-sm text-[var(--n-600)]">{payment.description}</span>
                    </td>
                    <td className="py-4 px-5">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="py-4 px-5 text-right">
                      <span className="text-sm font-bold text-[var(--n-900)]">{formatPrice(payment.amount)}</span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      {payment.receiptUrl && (
                        <button onClick={downloadReceipt} className="text-[var(--brand-600)] hover:text-[var(--brand-700)] transition-colors">
                          <Download size={16} />
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile list */}
          <div className="sm:hidden divide-y divide-[var(--n-100)]">
            {payments.map((payment, i) => (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 + i * 0.04 }}
                className="p-4 flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-medium text-[var(--n-900)]">{payment.description}</div>
                  <div className="text-xs text-[var(--n-400)] mt-0.5 flex items-center gap-2">
                    {formatDate(payment.paymentDate)}
                    <StatusBadge status={payment.status} />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[var(--n-900)]">{formatPrice(payment.amount)}</span>
                  {payment.receiptUrl && (
                    <button onClick={downloadReceipt} className="text-[var(--brand-600)]">
                      <Download size={16} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
