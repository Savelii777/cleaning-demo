'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, MapPin, Sparkles, Zap } from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import Button from '@/components/ui/Button';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { MockAPI } from '@/lib/mockAPI';
import { toast } from 'react-hot-toast';
import type { Booking, Address, VisitType } from '@/types';

const timeSlots = [
  '09:00 - 13:00',
  '10:00 - 14:00',
  '11:00 - 15:00',
  '13:00 - 17:00',
  '14:00 - 18:00',
];

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);

  const [visitType, setVisitType] = useState<VisitType>('regular');
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [comment, setComment] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [bookingsData, addressesData] = await Promise.all([MockAPI.getBookings(), MockAPI.getAddresses()]);
      setBookings(bookingsData);
      setAddresses(addressesData);
      if (addressesData.length > 0) setSelectedAddress(addressesData[0].id);
    } catch { toast.error('Ошибка загрузки данных'); }
    finally { setLoading(false); }
  };

  const handleDateClick = (date: Date) => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const d = new Date(date); d.setHours(0, 0, 0, 0);
    if (d < today) { toast.error('Нельзя забронировать на прошедшую дату'); return; }
    if ((d.getTime() - Date.now()) / (1000 * 60 * 60) < 24) { toast.error('Минимум за 24 часа'); return; }
    setSelectedDate(date);
    setShowBookingModal(true);
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime || !selectedAddress) { toast.error('Заполните все поля'); return; }
    try {
      const bookingDate = new Date(selectedDate);
      const [hours] = selectedTime.split(':');
      bookingDate.setHours(parseInt(hours), 0, 0, 0);
      await MockAPI.createBooking({ subscriptionId: 'sub-1', addressId: selectedAddress, visitType, date: bookingDate, timeSlot: selectedTime, comment, isFromBase: true });
      toast.success('Уборка забронирована!');
      setShowBookingModal(false);
      loadData();
      setComment(''); setSelectedTime('');
    } catch (error: any) { toast.error(error.message || 'Ошибка бронирования'); }
  };

  const getBookingsForDate = (date: Date) =>
    bookings.filter(b => b.status === 'scheduled' && isSameDay(new Date(b.date), date));

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const firstDayOfWeek = startOfMonth(currentMonth).getDay();
  const paddingDays = Array.from({ length: firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1 });

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 rounded-xl bg-[var(--brand-50)] flex items-center justify-center animate-pulse">
        <CalendarIcon size={20} className="text-[var(--brand-600)]" />
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="text-[clamp(1.5rem,3vw,2rem)] font-black tracking-tight text-[var(--n-900)]">
          Календарь
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
          className="text-sm text-[var(--n-400)] mt-1">
          Выберите дату и время для уборки
        </motion.p>
      </div>

      {/* Legend */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-5 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[var(--brand-500)]" />
          <span className="text-xs font-medium text-[var(--n-500)]">Regular</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[var(--accent-500)]" />
          <span className="text-xs font-medium text-[var(--n-500)]">Deep</span>
        </div>
      </motion.div>

      {/* Calendar */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
          {/* Month navigation */}
          <div className="p-5 flex items-center justify-between border-b border-[var(--n-100)]">
            <h2 className="text-lg font-bold text-[var(--n-900)] capitalize">
              {format(currentMonth, 'LLLL yyyy', { locale: ru })}
            </h2>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="w-9 h-9 rounded-xl border border-[var(--n-150)] hover:bg-[var(--n-50)] flex items-center justify-center transition-colors">
                <ChevronLeft size={18} className="text-[var(--n-600)]" />
              </button>
              <button onClick={() => setCurrentMonth(new Date())}
                className="px-3 py-1.5 rounded-xl border border-[var(--n-150)] hover:bg-[var(--n-50)] text-xs font-semibold text-[var(--n-700)] transition-colors">
                Сегодня
              </button>
              <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="w-9 h-9 rounded-xl border border-[var(--n-150)] hover:bg-[var(--n-50)] flex items-center justify-center transition-colors">
                <ChevronRight size={18} className="text-[var(--n-600)]" />
              </button>
            </div>
          </div>

          {/* Grid */}
          <div className="p-4">
            <div className="grid grid-cols-7 gap-1.5">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => (
                <div key={day} className="text-center text-[11px] font-bold text-[var(--n-400)] uppercase tracking-wider py-2">
                  {day}
                </div>
              ))}

              {paddingDays.map((_, i) => <div key={`p-${i}`} className="aspect-square" />)}

              {days.map((day) => {
                const dayBookings = getBookingsForDate(day);
                const isPast = day < new Date(new Date().setHours(0, 0, 0, 0));
                const canBook = !isPast && (day.getTime() - Date.now()) / (1000 * 60 * 60) >= 24;
                const today = isToday(day);

                return (
                  <motion.button
                    key={day.toISOString()}
                    whileHover={canBook ? { scale: 1.06 } : {}}
                    whileTap={canBook ? { scale: 0.97 } : {}}
                    onClick={() => handleDateClick(day)}
                    disabled={!canBook}
                    className={`
                      aspect-square p-1.5 rounded-xl border transition-all duration-200 relative
                      ${today ? 'border-[var(--brand-500)] bg-[var(--brand-50)]' : 'border-transparent'}
                      ${isPast ? 'bg-[var(--n-50)] text-[var(--n-300)] cursor-not-allowed' : ''}
                      ${canBook ? 'hover:bg-[var(--brand-50)] hover:border-[var(--brand-200)] cursor-pointer' : ''}
                      ${dayBookings.length > 0 ? 'bg-[var(--n-50)]' : ''}
                    `}
                  >
                    <div className={`text-sm font-semibold ${today ? 'text-[var(--brand-600)]' : isPast ? 'text-[var(--n-300)]' : 'text-[var(--n-800)]'}`}>
                      {format(day, 'd')}
                    </div>
                    {dayBookings.length > 0 && (
                      <div className="flex gap-0.5 justify-center mt-0.5">
                        {dayBookings.map((b) => (
                          <div key={b.id} className={`w-1.5 h-1.5 rounded-full ${b.visitType === 'regular' ? 'bg-[var(--brand-500)]' : 'bg-[var(--accent-500)]'}`} />
                        ))}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Upcoming */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mt-6">
        <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
          <div className="p-5 border-b border-[var(--n-100)]">
            <h2 className="font-bold text-[var(--n-900)]">Запланированные уборки</h2>
          </div>
          <div className="divide-y divide-[var(--n-100)]">
            {bookings
              .filter(b => b.status === 'scheduled' && new Date(b.date) > new Date())
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .slice(0, 5)
              .map((booking, i) => {
                const address = addresses.find(a => a.id === booking.addressId);
                const isRegular = booking.visitType === 'regular';
                return (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.06 }}
                    className="p-5 flex items-start gap-4"
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isRegular ? 'bg-[var(--brand-50)] text-[var(--brand-600)]' : 'bg-[var(--accent-50)] text-[var(--accent-600)]'
                    }`}>
                      {isRegular ? <Sparkles size={18} /> : <Zap size={18} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={isRegular ? 'brand' : 'warning'} size="sm">{isRegular ? 'Regular' : 'Deep'}</Badge>
                        <span className="font-semibold text-[var(--n-900)] text-sm">
                          {format(new Date(booking.date), 'd MMMM yyyy', { locale: ru })}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--n-500)]">
                        <span className="flex items-center gap-1"><Clock size={12} /> {booking.timeSlot}</span>
                        <span className="flex items-center gap-1"><MapPin size={12} /> {address?.address}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" variant="outline">Перенести</Button>
                      <Button size="sm" variant="danger">Отменить</Button>
                    </div>
                  </motion.div>
                );
              })}
            {bookings.filter(b => b.status === 'scheduled' && new Date(b.date) > new Date()).length === 0 && (
              <div className="p-8 text-center text-sm text-[var(--n-400)]">Нет запланированных уборок</div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Booking Modal */}
      <Modal isOpen={showBookingModal} onClose={() => setShowBookingModal(false)} title="Забронировать уборку" size="md">
        <div className="space-y-6">
          {selectedDate && (
            <div className="p-4 rounded-xl bg-[var(--brand-50)] border border-[var(--brand-100)]">
              <div className="text-xs font-semibold text-[var(--brand-600)] mb-0.5">Выбранная дата</div>
              <div className="text-base font-bold text-[var(--n-900)]">
                {format(selectedDate, 'd MMMM yyyy, EEEE', { locale: ru })}
              </div>
            </div>
          )}

          {/* Visit Type */}
          <div>
            <label className="block text-sm font-semibold text-[var(--n-700)] mb-3">Тип уборки</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'regular' as const, label: 'Regular', sub: '~4 часа', icon: Sparkles, color: 'brand' },
                { value: 'deep' as const, label: 'Deep', sub: '~6 часов', icon: Zap, color: 'accent' },
              ].map((opt) => {
                const sel = visitType === opt.value;
                return (
                  <motion.button
                    key={opt.value}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setVisitType(opt.value)}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      sel
                        ? `border-[var(--${opt.color}-500)] bg-[var(--${opt.color}-50)]`
                        : 'border-[var(--n-150)] hover:border-[var(--n-200)]'
                    }`}
                  >
                    <opt.icon className={`w-6 h-6 mx-auto mb-2 ${sel ? `text-[var(--${opt.color}-600)]` : 'text-[var(--n-400)]'}`} />
                    <div className="font-bold text-[var(--n-900)] text-sm">{opt.label}</div>
                    <div className="text-xs text-[var(--n-500)]">{opt.sub}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-semibold text-[var(--n-700)] mb-3">Время</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {timeSlots.map((slot) => (
                <motion.button
                  key={slot}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSelectedTime(slot)}
                  className={`px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    selectedTime === slot
                      ? 'border-[var(--brand-500)] bg-[var(--brand-50)] text-[var(--brand-700)]'
                      : 'border-[var(--n-150)] text-[var(--n-700)] hover:border-[var(--n-200)]'
                  }`}
                >
                  {slot}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-semibold text-[var(--n-700)] mb-3">Адрес</label>
            <div className="space-y-2">
              {addresses.map((addr) => (
                <motion.button
                  key={addr.id}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedAddress(addr.id)}
                  className={`w-full p-3 rounded-xl border-2 text-left transition-all flex items-center gap-3 ${
                    selectedAddress === addr.id
                      ? 'border-[var(--brand-500)] bg-[var(--brand-50)]'
                      : 'border-[var(--n-150)] hover:border-[var(--n-200)]'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    selectedAddress === addr.id ? 'bg-[var(--brand-100)] text-[var(--brand-600)]' : 'bg-[var(--n-100)] text-[var(--n-400)]'
                  }`}>
                    <MapPin size={14} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--n-900)]">{addr.name}</div>
                    <div className="text-xs text-[var(--n-500)]">{addr.address}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          <Input label="Комментарий (опционально)" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Особые пожелания" />
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={() => setShowBookingModal(false)}>Отмена</Button>
          <Button onClick={handleBooking}>Забронировать</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
