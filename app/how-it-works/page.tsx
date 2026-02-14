'use client';

import { motion } from 'framer-motion';
import { CheckCircle, ArrowRight, Calendar, CreditCard, FileText, Shield, Calculator, Clock, RefreshCcw, PlusCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Button from '@/components/ui/Button';
import Link from 'next/link';

const steps = [
  {
    icon: <Calculator className="w-10 h-10" />,
    title: 'Выберите подписку',
    description: 'Используйте калькулятор для расчёта стоимости. Выберите тип объекта, площадь, дополнительные услуги и периодичность оплаты.',
    details: [
      'Жилое или коммерческое помещение',
      'Ежемесячная или годовая оплата (скидка -20%)',
      'Дополнительные услуги: мойка окон, химчистка и т.д.',
    ],
  },
  {
    icon: <CreditCard className="w-10 h-10" />,
    title: 'Оплатите подписку',
    description: 'Безопасная оплата через ЮKassa. Автоматическое списание каждый месяц.',
    details: [
      'Платежи через ЮKassa',
      'Чеки в личном кабинете',
      'Прозрачные цены без скрытых платежей',
    ],
  },
  {
    icon: <FileText className="w-10 h-10" />,
    title: 'Подпишите договор',
    description: 'После оплаты подпишите договор через SMS-подтверждение. Договор хранится в личном кабинете.',
    details: [
      'SMS-подтверждение',
      'PDF договора в личном кабинете',
      'Юридически значимый документ',
    ],
  },
  {
    icon: <Calendar className="w-10 h-10" />,
    title: 'Бронируйте уборки',
    description: 'Каждый месяц получайте 3 Regular + 1 Deep визит. Выбирайте удобное время в календаре.',
    details: [
      '3 Regular (поддерживающие) + 1 Deep (генеральная)',
      'Выбор даты, времени и адреса',
      'Regular — зелёный, Deep — фиолетовый в календаре',
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[var(--n-50)] to-[var(--n-0)]">
      <Navbar />
      
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl font-bold text-[var(--n-900)] mb-4">Как работает подписка</h1>
            <p className="text-xl text-[var(--n-500)] max-w-2xl mx-auto">
              Простой и понятный процесс от расчёта до первой уборки
            </p>
          </motion.div>

          {/* Steps */}
          <div className="space-y-12">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex gap-8 items-start"
              >
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 bg-gradient-to-br from-[var(--brand-600)] to-[var(--brand-700)] rounded-2xl flex items-center justify-center text-white relative">
                    {step.icon}
                    <div className="absolute -top-3 -left-3 w-8 h-8 bg-[var(--n-0)] rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-sm font-bold text-[var(--brand-600)]">{index + 1}</span>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="w-0.5 h-12 bg-[var(--brand-200)] mx-auto mt-4" />
                  )}
                </div>
                <div className="flex-1 pb-8">
                  <h3 className="text-2xl font-bold text-[var(--n-900)] mb-3">{step.title}</h3>
                  <p className="text-[var(--n-500)] mb-4">{step.description}</p>
                  <ul className="space-y-2">
                    {step.details.map((detail, i) => (
                      <li key={i} className="flex items-center gap-2 text-[var(--n-600)]">
                        <CheckCircle className="text-[var(--brand-500)] flex-shrink-0" size={18} />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Important Rules */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 p-8 bg-gradient-to-br from-[var(--brand-50)] to-[var(--accent-50)] rounded-2xl"
          >
            <h2 className="text-2xl font-bold text-[var(--n-900)] mb-6">Важные правила</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="p-4 bg-[var(--n-0)] rounded-lg shadow-sm">
                <h4 className="font-bold text-[var(--n-900)] mb-2 flex items-center gap-2"><Clock size={18} className="text-[var(--brand-600)]" /> 72 часа</h4>
                <p className="text-sm text-[var(--n-500)]">
                  Первое бронирование доступно через 72 часа после первой оплаты
                </p>
              </div>
              <div className="p-4 bg-[var(--n-0)] rounded-lg shadow-sm">
                <h4 className="font-bold text-[var(--n-900)] mb-2 flex items-center gap-2"><Calendar size={18} className="text-[var(--brand-600)]" /> 24 часа</h4>
                <p className="text-sm text-[var(--n-500)]">
                  Перенос или отмена возможны не менее чем за 24 часа до визита
                </p>
              </div>
              <div className="p-4 bg-[var(--n-0)] rounded-lg shadow-sm">
                <h4 className="font-bold text-[var(--n-900)] mb-2 flex items-center gap-2"><RefreshCcw size={18} className="text-[var(--brand-600)]" /> Сгорание</h4>
                <p className="text-sm text-[var(--n-500)]">
                  Базовые визиты не накапливаются — в конце периода неиспользованные сгорают
                </p>
              </div>
              <div className="p-4 bg-[var(--n-0)] rounded-lg shadow-sm">
                <h4 className="font-bold text-[var(--n-900)] mb-2 flex items-center gap-2"><PlusCircle size={18} className="text-[var(--brand-600)]" /> Доп. визиты</h4>
                <p className="text-sm text-[var(--n-500)]">
                  Дополнительные визиты действуют 90 дней с момента покупки
                </p>
              </div>
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-16"
          >
            <Link href="/calculator">
              <Button size="lg">
                Рассчитать стоимость
                <ArrowRight className="ml-2" size={20} />
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
