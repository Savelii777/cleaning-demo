'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { History as HistoryIcon, Star, MapPin, User, Calendar, Sparkles, Zap } from 'lucide-react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import { MockAPI } from '@/lib/mockAPI';
import { formatDate } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import type { Booking, Address } from '@/types';

export default function HistoryPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'regular' | 'deep'>('all');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingBooking, setRatingBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    Promise.all([MockAPI.getBookings(), MockAPI.getAddresses()])
      .then(([b, a]) => { setBookings(b); setAddresses(a); })
      .catch(() => toast.error('Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const completedBookings = bookings
    .filter(b => b.status === 'completed')
    .filter(b => filter === 'all' || b.visitType === filter)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const openRating = (booking: Booking) => {
    setRatingBooking(booking);
    setRating(booking.rating || 5);
    setReviewComment(booking.reviewComment || '');
    setShowRatingModal(true);
  };

  const handleRating = async () => {
    if (!ratingBooking) return;
    try {
      const updated = await MockAPI.rateBooking(ratingBooking.id, rating, reviewComment);
      setBookings(prev => prev.map(b => b.id === updated.id ? updated : b));
      toast.success('Оценка сохранена!');
      setShowRatingModal(false);
    } catch { toast.error('Ошибка'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 rounded-xl bg-[var(--brand-50)] flex items-center justify-center animate-pulse">
        <HistoryIcon size={20} className="text-[var(--brand-600)]" />
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="text-[clamp(1.5rem,3vw,2rem)] font-black tracking-tight text-[var(--n-900)]">
          История уборок
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
          className="text-sm text-[var(--n-400)] mt-1">
          Все выполненные уборки с оценками
        </motion.p>
      </div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="flex gap-2 mb-6">
        {[
          { value: 'all' as const, label: 'Все' },
          { value: 'regular' as const, label: 'Regular' },
          { value: 'deep' as const, label: 'Deep' },
        ].map((item) => (
          <motion.button
            key={item.value}
            whileTap={{ scale: 0.96 }}
            onClick={() => setFilter(item.value)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filter === item.value
                ? 'bg-[var(--brand-600)] text-white shadow-[var(--shadow-brand)]'
                : 'bg-[var(--n-100)] text-[var(--n-600)] hover:bg-[var(--n-150)]'
            }`}
          >
            {item.label}
          </motion.button>
        ))}
      </motion.div>

      {/* List */}
      {completedBookings.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[var(--n-100)] flex items-center justify-center mx-auto mb-4">
            <HistoryIcon className="w-7 h-7 text-[var(--n-300)]" />
          </div>
          <p className="text-sm text-[var(--n-400)]">Нет выполненных уборок</p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {completedBookings.map((booking, i) => {
            const address = addresses.find(a => a.id === booking.addressId);
            const isRegular = booking.visitType === 'regular';
            return (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] hover:shadow-[var(--sh-md)] transition-all duration-300 overflow-hidden"
              >
                <div className="p-5 flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    isRegular ? 'bg-[var(--brand-50)] text-[var(--brand-600)]' : 'bg-[var(--accent-50)] text-[var(--accent-600)]'
                  }`}>
                    {isRegular ? <Sparkles size={20} /> : <Zap size={20} />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={isRegular ? 'brand' : 'warning'} size="sm">{isRegular ? 'Regular' : 'Deep'}</Badge>
                      <span className="font-semibold text-[var(--n-900)] text-sm">{formatDate(booking.date, 'long')}</span>
                      <span className="text-xs text-[var(--n-400)]">{booking.timeSlot}</span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--n-500)] mb-3">
                      {address && <span className="flex items-center gap-1"><MapPin size={12} /> {address.address}</span>}
                      {booking.staffName && <span className="flex items-center gap-1"><User size={12} /> {booking.staffName}</span>}
                    </div>

                    {/* Rating */}
                    {booking.rating ? (
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} size={16}
                            className={star <= booking.rating! ? 'text-[var(--accent-400)] fill-[var(--accent-400)]' : 'text-[var(--n-200)]'} />
                        ))}
                        {booking.reviewComment && (
                          <span className="ml-2 text-xs text-[var(--n-500)]">{booking.reviewComment}</span>
                        )}
                      </div>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => openRating(booking)} leftIcon={<Star size={14} />}>
                        Оценить
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Rating Modal */}
      <Modal isOpen={showRatingModal} onClose={() => setShowRatingModal(false)} title="Оценить уборку" size="sm">
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-sm text-[var(--n-500)] mb-5">Как вам понравилась уборка?</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <motion.button
                  key={star}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setRating(star)}
                >
                  <Star size={36}
                    className={`transition-colors ${star <= rating ? 'text-[var(--accent-400)] fill-[var(--accent-400)]' : 'text-[var(--n-200)]'}`} />
                </motion.button>
              ))}
            </div>
            <p className="text-xs text-[var(--n-400)] mt-2 font-medium">
              {rating === 5 ? 'Отлично!' : rating === 4 ? 'Хорошо' : rating === 3 ? 'Нормально' : rating === 2 ? 'Плохо' : 'Очень плохо'}
            </p>
          </div>

          <textarea
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Оставьте комментарий (необязательно)"
            className="w-full px-4 py-3 rounded-xl border border-[var(--n-200)] bg-[var(--n-0)] text-[var(--n-900)] placeholder:text-[var(--n-400)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-500)]/20 focus:border-[var(--brand-500)] transition-all resize-none text-sm"
            rows={3}
          />
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={() => setShowRatingModal(false)}>Отмена</Button>
          <Button onClick={handleRating}>Сохранить</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
