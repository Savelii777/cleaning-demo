'use client';

import { motion } from 'framer-motion';
import { CheckCircle, ArrowRight, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Link from 'next/link';

const regularServices = [
  'Протирка пыли со всех поверхностей',
  'Пылесос + влажная уборка полов',
  'Уборка кухни (столешницы, раковина, варочная панель)',
  'Уборка санузлов (раковина, зеркало, унитаз)',
  'Вынос мусора',
  'Застилание кроватей',
  'Протирка зеркал и стёкол',
  'Мытьё посуды (если в раковине)',
];

const deepServices = [
  'Все пункты Regular уборки',
  'Мойка внутри духовки',
  'Мойка внутри холодильника',
  'Уборка за/под мебелью',
  'Мытьё дверей и выключателей',
  'Чистка светильников',
  'Мытьё плинтусов',
  'Чистка межплиточных швов',
  'Мойка окон (стандартная, изнутри)',
  'Удаление известкового налёта',
];

const comparisonData = [
  { feature: 'Длительность', regular: '~4 часа', deep: '~6 часов' },
  { feature: 'Протирка пыли', regular: true, deep: true },
  { feature: 'Мытьё полов', regular: true, deep: true },
  { feature: 'Уборка кухни', regular: 'Базовая', deep: 'Полная' },
  { feature: 'Санузел', regular: 'Базовая', deep: 'Детальная' },
  { feature: 'Мойка внутри техники', regular: false, deep: true },
  { feature: 'Уборка за мебелью', regular: false, deep: true },
  { feature: 'Мойка окон', regular: false, deep: true },
  { feature: 'Чистка швов', regular: false, deep: true },
  { feature: 'Цвет в календаре', regular: 'Зелёный', deep: 'Фиолетовый' },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[var(--n-50)] to-[var(--n-0)]">
      <Navbar />
      
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl font-bold text-[var(--n-900)] mb-4">Что входит в услуги</h1>
            <p className="text-xl text-[var(--n-500)] max-w-2xl mx-auto">
              Два типа уборки — Regular для поддержания чистоты и Deep для генеральной уборки
            </p>
          </motion.div>

          {/* Service Cards */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {/* Regular */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card className="h-full border-2 border-[var(--brand-200)]">
                <div className="p-8">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--brand-50)] text-[var(--brand-700)] rounded-full mb-6">
                    <span className="w-3 h-3 bg-[var(--brand-500)] rounded-full"></span>
                    <span className="font-medium">Regular</span>
                  </div>
                  <h3 className="text-3xl font-bold text-[var(--n-900)] mb-2">Поддерживающая уборка</h3>
                  <p className="text-[var(--n-500)] mb-6">~4 часа • 3 визита в месяц</p>
                  
                  <div className="space-y-3">
                    {regularServices.map((service, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <CheckCircle className="text-[var(--brand-500)] flex-shrink-0" size={18} />
                        <span className="text-[var(--n-600)]">{service}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Deep */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card className="h-full border-2 border-[var(--accent-200)]">
                <div className="p-8">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-50)] text-[var(--accent-600)] rounded-full mb-6">
                    <span className="w-3 h-3 bg-[var(--accent-500)] rounded-full"></span>
                    <span className="font-medium">Deep</span>
                  </div>
                  <h3 className="text-3xl font-bold text-[var(--n-900)] mb-2">Генеральная уборка</h3>
                  <p className="text-[var(--n-500)] mb-6">~6 часов • 1 визит в месяц</p>
                  
                  <div className="space-y-3">
                    {deepServices.map((service, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <CheckCircle className="text-[var(--accent-500)] flex-shrink-0" size={18} />
                        <span className="text-[var(--n-600)]">{service}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Comparison Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card>
              <div className="p-8">
                <h2 className="text-3xl font-bold text-[var(--n-900)] mb-8 text-center">Сравнение типов уборки</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-[var(--n-200)]">
                        <th className="text-left py-4 px-4 text-[var(--n-600)] font-semibold">Услуга</th>
                        <th className="text-center py-4 px-4">
                          <span className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--brand-50)] text-[var(--brand-700)] rounded-full">
                            Regular
                          </span>
                        </th>
                        <th className="text-center py-4 px-4">
                          <span className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--accent-50)] text-[var(--accent-600)] rounded-full">
                            Deep
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparisonData.map((row, i) => (
                        <tr key={i} className="border-b border-[var(--n-100)]">
                          <td className="py-4 px-4 font-medium text-[var(--n-900)]">{row.feature}</td>
                          <td className="py-4 px-4 text-center">
                            {typeof row.regular === 'boolean' ? (
                              row.regular ? (
                                <CheckCircle className="text-[var(--brand-500)] mx-auto" size={20} />
                              ) : (
                                <X className="text-[var(--n-300)] mx-auto" size={20} />
                              )
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-[var(--n-600)]">
                                {row.feature === 'Цвет в календаре' && <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-500)] shrink-0" />}
                                {row.regular}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-center">
                            {typeof row.deep === 'boolean' ? (
                              row.deep ? (
                                <CheckCircle className="text-[var(--accent-500)] mx-auto" size={20} />
                              ) : (
                                <X className="text-[var(--n-300)] mx-auto" size={20} />
                              )
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-[var(--n-600)]">
                                {row.feature === 'Цвет в календаре' && <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-500)] shrink-0" />}
                                {row.deep}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>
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
