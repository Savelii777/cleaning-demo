'use client';

import Link from 'next/link';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import Button from './ui/Button';

const footerNav = [
  {
    title: 'Сервис',
    links: [
      { href: '/how-it-works', label: 'Как работает' },
      { href: '/services', label: 'Что входит' },
      { href: '/calculator', label: 'Калькулятор' },
      { href: '/safety', label: 'Безопасность' },
    ],
  },
  {
    title: 'Компания',
    links: [
      { href: '/faq', label: 'Вопросы и ответы' },
      { href: '/contacts', label: 'Контакты' },
      { href: '/offer', label: 'Оферта' },
      { href: '/privacy', label: 'Политика конфиденциальности' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative bg-[var(--n-950)] text-white overflow-hidden">
      {/* Ambient top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-[var(--brand-500)]/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* CTA banner */}
        <div className="relative -mt-px py-12 border-b border-white/[.06]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-bold tracking-tight">Готовы к чистоте?</h3>
              <p className="text-white/50 mt-1 text-sm">Рассчитайте стоимость за 30 секунд</p>
            </div>
            <Link href="/calculator">
              <Button size="lg" rightIcon={<Send size={16} />}>Рассчитать стоимость</Button>
            </Link>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 py-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[var(--brand-700)] flex items-center justify-center">
                <span className="text-xs font-bold text-white leading-none">CP</span>
              </div>
              <span className="font-bold tracking-tight text-lg">CleanPro</span>
            </Link>
            <p className="text-sm text-white/40 leading-relaxed max-w-xs mb-6">
              Подписочный сервис профессиональной уборки. Модель 3&nbsp;Regular&nbsp;+&nbsp;1&nbsp;Deep визит каждый месяц.
            </p>
            <div className="space-y-2.5 text-sm">
              <a href="tel:+79991234567" className="flex items-center gap-2.5 text-white/50 hover:text-white transition-colors">
                <Phone size={14} /> +7 (999) 123-45-67
              </a>
              <a href="mailto:info@cleanpro.ru" className="flex items-center gap-2.5 text-white/50 hover:text-white transition-colors">
                <Mail size={14} /> info@cleanpro.ru
              </a>
              <span className="flex items-center gap-2.5 text-white/50">
                <MapPin size={14} /> Москва, ул. Тверская, д. 1
              </span>
            </div>
          </div>

          {/* Nav columns */}
          {footerNav.map((group) => (
            <div key={group.title} className="col-span-1 md:col-span-2">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-4">{group.title}</h4>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-white/50 hover:text-white transition-colors duration-200">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Social */}
          <div className="col-span-2 md:col-span-4 flex flex-col items-start md:items-end justify-between">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-4 md:text-right">Мы в соцсетях</h4>
              <div className="flex gap-2">
                {['VK', 'TG'].map((name) => (
                  <a
                    key={name}
                    href="#"
                    className="w-9 h-9 rounded-lg bg-white/[.06] flex items-center justify-center text-white/40 hover:bg-[var(--brand-600)] hover:text-white transition-all duration-200 text-xs font-bold"
                  >
                    {name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/[.06] py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/30">
          <span>© 2026 CleanPro. Все права защищены.</span>
          <span>ИНН 7707123456 · ОГРН 1234567890123</span>
        </div>
      </div>
    </footer>
  );
}
