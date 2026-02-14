'use client';

import { motion } from 'framer-motion';
import { Shield, Leaf, Award, Heart, CheckCircle, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Link from 'next/link';

export default function SafetyPage() {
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
            <div className="inline-flex items-center justify-center w-20 h-20 bg-[var(--brand-50)] rounded-2xl mb-6">
              <Leaf className="w-10 h-10 text-[var(--brand-600)]" />
            </div>
            <h1 className="text-5xl font-bold text-[var(--n-900)] mb-4">Безопасность и ЭКО</h1>
            <p className="text-xl text-[var(--n-500)] max-w-2xl mx-auto">
              Мы заботимся не только о чистоте, но и о здоровье вашей семьи и окружающей среде
            </p>
          </motion.div>

          {/* Features */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {[
              {
                icon: <Leaf className="w-8 h-8" />,
                title: 'ЭКО-сертифицированные средства',
                description: 'Все моющие средства имеют экологические сертификаты и безопасны для окружающей среды',
                iconBg: 'bg-[var(--brand-50)]',
                iconColor: 'text-[var(--brand-600)]',
              },
              {
                icon: <Heart className="w-8 h-8" />,
                title: 'Безопасно для детей',
                description: 'Гипоаллергенные составы, безопасные для детей и домашних животных',
                iconBg: 'bg-[var(--accent-50)]',
                iconColor: 'text-[var(--accent-600)]',
              },
              {
                icon: <UserCheck className="w-8 h-8" />,
                title: 'Проверенные сотрудники',
                description: 'Все сотрудники проходят проверку документов и квалификационные тесты',
                iconBg: 'bg-[var(--brand-50)]',
                iconColor: 'text-[var(--brand-600)]',
              },
              {
                icon: <Award className="w-8 h-8" />,
                title: 'Профессиональное обучение',
                description: '40 часов обучения перед первым выходом на уборку',
                iconBg: 'bg-[var(--accent-50)]',
                iconColor: 'text-[var(--accent-600)]',
              },
              {
                icon: <ShieldCheck className="w-8 h-8" />,
                title: 'Страхование',
                description: 'Ответственность перед клиентом застрахована на сумму до 1 000 000 ₽',
                iconBg: 'bg-[var(--brand-50)]',
                iconColor: 'text-[var(--brand-600)]',
              },
              {
                icon: <Leaf className="w-8 h-8" />,
                title: 'Биоразлагаемые составы',
                description: 'Используем средства, которые полностью разлагаются в природе',
                iconBg: 'bg-[var(--brand-50)]',
                iconColor: 'text-[var(--brand-600)]',
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card hover className="h-full">
                  <div className={`w-16 h-16 ${feature.iconBg} rounded-2xl flex items-center justify-center mb-4 ${feature.iconColor}`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-[var(--n-900)] mb-2">{feature.title}</h3>
                  <p className="text-[var(--n-500)]">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Trust Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-[var(--brand-600)] to-[var(--brand-700)] rounded-2xl p-8 text-white mb-16"
          >
            <h2 className="text-3xl font-bold mb-6 text-center">Наши гарантии</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
              {[
                'Сертифицированные средства',
                'Страхование до 1 000 000 ₽',
                '100% проверка сотрудников',
                'Гарантия переделки',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <CheckCircle size={24} className="flex-shrink-0" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* CTA */}
          <div className="text-center">
            <Link href="/calculator">
              <Button size="lg">
                Рассчитать стоимость
                <ArrowRight className="ml-2" size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
