'use client';

import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import { toast } from 'react-hot-toast';
import { useState } from 'react';

export default function ContactsPage() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.');
    setFormData({ name: '', email: '', phone: '', message: '' });
  };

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
            <h1 className="text-5xl font-bold text-[var(--n-900)] mb-4">Контакты</h1>
            <p className="text-xl text-[var(--n-500)] max-w-2xl mx-auto">
              Свяжитесь с нами любым удобным способом
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div className="space-y-6">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <Card hover>
                  <div className="flex items-start gap-4 p-2">
                    <div className="w-14 h-14 bg-[var(--brand-50)] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Phone className="text-[var(--brand-600)]" size={28} />
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--n-900)] text-lg mb-1">Телефон</h3>
                      <p className="text-[var(--n-600)] text-lg">+7 (999) 123-45-67</p>
                      <p className="text-sm text-[var(--n-400)]">Пн-Пт 9:00 — 20:00, Сб 10:00 — 18:00</p>
                    </div>
                  </div>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                <Card hover>
                  <div className="flex items-start gap-4 p-2">
                    <div className="w-14 h-14 bg-[var(--brand-50)] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Mail className="text-[var(--brand-600)]" size={28} />
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--n-900)] text-lg mb-1">Email</h3>
                      <p className="text-[var(--n-600)] text-lg">info@cleanpro.ru</p>
                      <p className="text-sm text-[var(--n-400)]">Ответим в течение 2 часов</p>
                    </div>
                  </div>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                <Card hover>
                  <div className="flex items-start gap-4 p-2">
                    <div className="w-14 h-14 bg-[var(--brand-50)] rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="text-[var(--brand-600)]" size={28} />
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--n-900)] text-lg mb-1">Офис</h3>
                      <p className="text-[var(--n-600)]">Москва, ул. Тверская, д. 1, офис 201</p>
                      <p className="text-sm text-[var(--n-400)]">Только по предварительной записи</p>
                    </div>
                  </div>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                <Card hover>
                  <div className="flex items-start gap-4 p-2">
                    <div className="w-14 h-14 bg-[var(--accent-50)] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Clock className="text-[var(--accent-600)]" size={28} />
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--n-900)] text-lg mb-1">Время работы</h3>
                      <p className="text-[var(--n-600)]">Пн-Пт: 9:00 — 20:00</p>
                      <p className="text-[var(--n-600)]">Сб: 10:00 — 18:00</p>
                      <p className="text-[var(--n-600)]">Вс: Выходной</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card>
                <div className="p-2">
                  <h2 className="text-2xl font-bold text-[var(--n-900)] mb-6">Напишите нам</h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                      label="Имя"
                      placeholder="Ваше имя"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                    <Input
                      label="Email"
                      type="email"
                      placeholder="mail@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                    <Input
                      label="Телефон"
                      type="tel"
                      placeholder="+7 (___) ___-__-__"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                    <div>
                      <label className="block text-sm font-medium text-[var(--n-600)] mb-2">Сообщение</label>
                      <textarea
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Ваш вопрос или пожелание"
                        className="w-full px-4 py-3 rounded-lg border-2 border-[var(--n-200)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-500)] focus:border-transparent resize-none"
                        rows={5}
                        required
                      />
                    </div>
                    <Button type="submit" size="lg" className="w-full">
                      <Send className="mr-2" size={18} />
                      Отправить
                    </Button>
                  </form>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
