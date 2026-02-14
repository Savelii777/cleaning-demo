'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';

const navLinks = [
  { href: '/', label: 'Главная' },
  { href: '/how-it-works', label: 'Как работает' },
  { href: '/services', label: 'Что входит' },
  { href: '/calculator', label: 'Калькулятор' },
  { href: '/safety', label: 'Безопасность' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contacts', label: 'Контакты' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [inHero, setInHero] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      // Hero section is ~250vh tall; while inside it navbar should be light-on-dark
      const heroHeight = window.innerHeight * 2.4;
      setInHero(y < heroHeight && pathname === '/');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  // Close mobile menu on route change
  useEffect(() => { setIsOpen(false); }, [pathname]);

  // When inside hero on homepage: light text, dark-glass bg when scrolled
  const isDark = inHero && scrolled;
  const isTransparentHero = inHero && !scrolled;

  return (
    <>
      <nav
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          isTransparentHero
            ? 'bg-transparent py-4'
            : isDark
              ? 'bg-[var(--n-950)]/60 backdrop-blur-xl border-b border-white/10 py-2'
              : scrolled
                ? 'glass shadow-[var(--sh-md)] py-2'
                : 'bg-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-lg bg-[var(--brand-700)] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
              <span className="text-xs font-bold text-white leading-none">CP</span>
            </div>
            <span className={`text-lg font-bold tracking-tight transition-colors duration-300 ${inHero ? 'text-white' : 'text-[var(--brand-700)]'}`}>CleanPro</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    inHero
                      ? active ? 'text-white' : 'text-white/70 hover:text-white hover:bg-white/10'
                      : active ? 'text-[var(--brand-700)]' : 'text-[var(--n-700)] hover:text-[var(--brand-600)] hover:bg-[var(--brand-50)]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className={`absolute inset-0 rounded-lg -z-10 ${inHero ? 'bg-white/15' : 'bg-[var(--brand-50)]'}`}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className={inHero ? 'text-white/80 hover:text-white hover:bg-white/10' : ''}>Войти</Button>
            </Link>
            <Link href="/calculator">
              <Button size="sm" rightIcon={<ArrowRight size={15} />}>Рассчитать</Button>
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`lg:hidden p-2 -mr-2 rounded-lg transition-colors ${inHero ? 'text-white hover:bg-white/10' : 'text-[var(--n-700)] hover:bg-[var(--n-100)]'}`}
            aria-label="Меню"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isOpen ? (
                <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                  <X size={22} />
                </motion.span>
              ) : (
                <motion.span key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                  <Menu size={22} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-72 bg-white shadow-[var(--sh-2xl)] lg:hidden"
            >
              <div className="flex items-center justify-between p-5 border-b border-[var(--n-100)]">
                <span className="font-bold text-[var(--brand-700)]">CleanPro</span>
                <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg hover:bg-[var(--n-100)]">
                  <X size={20} />
                </button>
              </div>
              <div className="p-4 space-y-1">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link
                      href={link.href}
                      className={`block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                        pathname === link.href
                          ? 'bg-[var(--brand-50)] text-[var(--brand-700)]'
                          : 'text-[var(--n-700)] hover:bg-[var(--n-50)]'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[var(--n-100)] space-y-2">
                <Link href="/dashboard" className="block">
                  <Button variant="outline" className="w-full">Войти</Button>
                </Link>
                <Link href="/calculator" className="block">
                  <Button className="w-full" rightIcon={<ArrowRight size={15} />}>Рассчитать</Button>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
