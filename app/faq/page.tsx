'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const faqData = [
  {
    category: 'Подписка и оплата',
    questions: [
      {
        q: 'Что включает подписка?',
        a: 'Каждый месяц вы получаете пакет из 3 Regular (поддерживающих) и 1 Deep (генеральная) визита. Regular — это стандартная уборка ~4 часа. Deep — генеральная уборка ~6 часов с детальной обработкой.',
      },
      {
        q: 'Как происходит оплата?',
        a: 'Оплата списывается автоматически через ЮKassa. Ежемесячная — каждый расчётный период (от даты первой оплаты). Годовая — разовый платёж со скидкой 20%.',
      },
      {
        q: 'Можно ли приостановить или отменить подписку?',
        a: 'Да, вы можете приостановить или отменить подписку в личном кабинете. При приостановке текущие визиты остаются активными до конца периода.',
      },
      {
        q: 'В чём разница между ежемесячной и годовой подпиской?',
        a: 'При годовой подписке вы оплачиваете сразу 12 месяцев со скидкой 20%. Визиты начисляются помесячно, как при ежемесячной. Разница только в способе оплаты и скидке.',
      },
    ],
  },
  {
    category: 'Визиты и бронирование',
    questions: [
      {
        q: 'Как забронировать уборку?',
        a: 'Через календарь в личном кабинете. Выберите дату, время, адрес и тип визита (Regular или Deep). Типы визитов отображаются разными цветами.',
      },
      {
        q: 'Почему я не могу забронировать уборку сразу после оплаты?',
        a: 'Первое бронирование доступно через 72 часа после первой оплаты. Это время необходимо для подготовки.',
      },
      {
        q: 'Можно ли перенести или отменить бронирование?',
        a: 'Да, перенос и отмена возможны минимум за 24 часа до визита. При отмене более чем за 24 часа визит возвращается. При отмене менее чем за 24 часа — визит сгорает.',
      },
      {
        q: 'Что произойдёт с неиспользованными визитами?',
        a: 'Базовые визиты (3 Regular + 1 Deep) не накапливаются. В конце расчётного периода неиспользованные базовые визиты сгорают. Новый период — новый пакет 3+1.',
      },
    ],
  },
  {
    category: 'Дополнительные визиты',
    questions: [
      {
        q: 'Можно ли купить дополнительные визиты?',
        a: 'Да, в личном кабинете вы можете купить любое количество дополнительных Regular и/или Deep визитов. Срок действия — 90 дней с момента покупки.',
      },
      {
        q: 'Какие визиты списываются первыми?',
        a: 'При бронировании сначала списываются базовые визиты. Если базовые закончились — используются дополнительные. Если нет ни тех, ни других — предлагается купить.',
      },
    ],
  },
  {
    category: 'Безопасность и качество',
    questions: [
      {
        q: 'Какие средства вы используете?',
        a: 'Только сертифицированные ЭКО-безопасные средства. Безопасны для детей, животных и аллергиков.',
      },
      {
        q: 'Кто приходит на уборку?',
        a: 'Все наши сотрудники проходят проверку, обучение и имеют опыт работы. Вы видите имя специалиста в подтверждении бронирования.',
      },
      {
        q: 'Что делать, если качество не устроило?',
        a: 'Оставьте оценку в истории уборок. При оценке ниже 3 мы свяжемся с вами и предложим решение.',
      },
    ],
  },
  {
    category: 'Договор и документы',
    questions: [
      {
        q: 'Нужно ли подписывать договор?',
        a: 'Да, договор обязателен перед первым бронированием. Подписание происходит онлайн через SMS-подтверждение. Договор хранится в разделе "Документы" в личном кабинете.',
      },
      {
        q: 'Где найти чеки?',
        a: 'Все чеки доступны в разделе "Документы" и "Платежи" в личном кабинете. Можно скачать в формате PDF.',
      },
    ],
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-[var(--n-200)] last:border-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-5 text-left"
      >
        <span className="font-medium text-[var(--n-900)] pr-4">{q}</span>
        <ChevronDown
          className={`flex-shrink-0 text-[var(--n-400)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          size={20}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="text-[var(--n-500)] pb-5 leading-relaxed">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[var(--n-50)] to-[var(--n-0)]">
      <Navbar />
      
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[var(--brand-50)] rounded-2xl mb-6">
              <HelpCircle className="w-8 h-8 text-[var(--brand-600)]" />
            </div>
            <h1 className="text-5xl font-bold text-[var(--n-900)] mb-4">Частые вопросы</h1>
            <p className="text-xl text-[var(--n-500)] max-w-2xl mx-auto">
              Ответы на популярные вопросы о сервисе
            </p>
          </motion.div>

          {/* FAQ Categories */}
          <div className="space-y-8">
            {faqData.map((category, catIndex) => (
              <motion.div
                key={catIndex}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[var(--n-0)] rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-2xl font-bold text-[var(--n-900)] mb-4">{category.category}</h2>
                <div>
                  {category.questions.map((item, i) => (
                    <FAQItem key={i} q={item.q} a={item.a} />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
