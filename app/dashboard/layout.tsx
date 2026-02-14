'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CreditCard,
  MapPin,
  Calendar,
  ShoppingBag,
  History,
  Receipt,
  FileText,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const menuItems = [
  { href: '/dashboard', label: 'Обзор', icon: LayoutDashboard },
  { href: '/dashboard/subscription', label: 'Подписка', icon: CreditCard },
  { href: '/dashboard/addresses', label: 'Адреса', icon: MapPin },
  { href: '/dashboard/calendar', label: 'Календарь', icon: Calendar },
  { href: '/dashboard/additional-visits', label: 'Доп. визиты', icon: ShoppingBag },
  { href: '/dashboard/history', label: 'История', icon: History },
  { href: '/dashboard/payments', label: 'Платежи', icon: Receipt },
  { href: '/dashboard/documents', label: 'Документы', icon: FileText },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem = menuItems.find((m) => m.href === pathname);

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="space-y-1">
      {menuItems.map((item, i) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <motion.div
            key={item.href}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3 }}
          >
            <Link
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'text-white'
                  : 'text-[var(--n-500)] hover:text-[var(--n-900)] hover:bg-[var(--n-100)]'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-[var(--brand-600)] shadow-[var(--shadow-brand)]"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <Icon size={18} />
                <span>{item.label}</span>
              </span>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--n-50)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-[260px] bg-[var(--n-0)] border-r border-[var(--n-150)] z-40 flex-col">
        {/* Logo */}
        <div className="p-5 border-b border-[var(--n-100)]">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-700)] flex items-center justify-center shadow-[var(--shadow-brand)]">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-black tracking-tight text-[var(--n-900)]">CleanPro</div>
              <div className="text-[10px] font-medium text-[var(--n-400)]">Личный кабинет</div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 overflow-y-auto">
          <div className="text-[10px] font-bold text-[var(--n-400)] uppercase tracking-[0.15em] px-3.5 mb-3">Навигация</div>
          <NavLinks />
        </nav>

        {/* User card */}
        <div className="p-3 border-t border-[var(--n-100)]">
          <div className="flex items-center gap-3 px-3.5 py-3 rounded-xl bg-[var(--n-50)] mb-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--brand-400)] to-[var(--brand-600)] flex items-center justify-center text-xs font-black text-white shadow-sm">
              ИИ
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-[var(--n-900)] truncate">Иванов И.</div>
              <div className="text-[10px] text-[var(--n-400)] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--clr-success)]" />
                Подписка активна
              </div>
            </div>
          </div>
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[var(--clr-danger)] hover:bg-red-50 transition-all"
          >
            <LogOut size={18} />
            <span>Выйти</span>
          </Link>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-[var(--n-0)]/80 backdrop-blur-xl border-b border-[var(--n-150)] z-40 flex items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-700)] flex items-center justify-center">
            <Sparkles size={14} className="text-white" />
          </div>
          <span className="text-sm font-black text-[var(--n-900)]">CleanPro</span>
        </Link>
        <button onClick={() => setMobileOpen(true)} className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-[var(--n-100)] transition-colors">
          <Menu size={20} className="text-[var(--n-700)]" />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-[var(--n-950)]/40 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="lg:hidden fixed right-0 top-0 bottom-0 w-72 bg-[var(--n-0)] z-50 flex flex-col shadow-[var(--sh-2xl)]"
            >
              <div className="flex items-center justify-between p-4 border-b border-[var(--n-100)]">
                <span className="text-sm font-bold text-[var(--n-900)]">Меню</span>
                <button onClick={() => setMobileOpen(false)} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-[var(--n-100)] transition-colors">
                  <X size={18} className="text-[var(--n-600)]" />
                </button>
              </div>
              <nav className="flex-1 p-3 overflow-y-auto">
                <NavLinks onNavigate={() => setMobileOpen(false)} />
              </nav>
              <div className="p-3 border-t border-[var(--n-100)]">
                <Link href="/" className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[var(--clr-danger)] hover:bg-red-50 transition-all">
                  <LogOut size={18} /><span>Выйти</span>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="lg:ml-[260px] min-h-screen pt-14 lg:pt-0">
        {/* Breadcrumb */}
        <div className="border-b border-[var(--n-100)] bg-[var(--n-0)]/60 backdrop-blur-sm px-5 sm:px-7 lg:px-9 py-3.5">
          <div className="flex items-center gap-2 text-sm">
            <Link href="/dashboard" className="text-[var(--n-400)] hover:text-[var(--n-700)] transition-colors font-medium">Кабинет</Link>
            {activeItem && activeItem.href !== '/dashboard' && (
              <>
                <ChevronRight size={14} className="text-[var(--n-300)]" />
                <span className="font-semibold text-[var(--n-900)]">{activeItem.label}</span>
              </>
            )}
          </div>
        </div>
        <div className="p-5 sm:p-7 lg:p-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
