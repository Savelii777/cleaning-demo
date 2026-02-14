'use client';

import { ButtonHTMLAttributes, forwardRef, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, disabled, children, leftIcon, rightIcon, onClick, ...props }, ref) => {
    const rippleRef = useRef<HTMLSpanElement>(null);

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        // Ripple effect
        const btn = e.currentTarget;
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        const diameter = Math.max(rect.width, rect.height);
        const radius = diameter / 2;
        ripple.style.width = ripple.style.height = `${diameter}px`;
        ripple.style.left = `${e.clientX - rect.left - radius}px`;
        ripple.style.top = `${e.clientY - rect.top - radius}px`;
        ripple.className = 'absolute rounded-full animate-[ripple_600ms_ease-out] pointer-events-none';
        ripple.style.background = variant === 'outline' || variant === 'ghost'
          ? 'rgba(54, 114, 248, .12)'
          : 'rgba(255, 255, 255, .25)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 500ms ease-out forwards';
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);

        onClick?.(e);
      },
      [onClick, variant]
    );

    const base = [
      'relative overflow-hidden inline-flex items-center justify-center gap-2',
      'rounded-xl font-semibold tracking-tight',
      'transition-all duration-200 ease-out',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
      'disabled:opacity-40 disabled:pointer-events-none disabled:shadow-none',
      'select-none cursor-pointer',
      'active:scale-[0.97]',
    ].join(' ');

    const variants: Record<string, string> = {
      primary: [
        'bg-[var(--brand-600)] text-white',
        'hover:bg-[var(--brand-700)] hover:shadow-[var(--sh-lg)]',
        'focus-visible:ring-[var(--brand-500)]',
        'shadow-md',
      ].join(' '),
      secondary: [
        'bg-[var(--accent-600)] text-white',
        'hover:bg-[var(--accent-500)] hover:shadow-[var(--sh-lg)]',
        'focus-visible:ring-[var(--accent-500)]',
        'shadow-md',
      ].join(' '),
      outline: [
        'border border-[var(--n-200)] bg-white text-[var(--n-900)]',
        'hover:border-[var(--brand-300)] hover:bg-[var(--brand-50)] hover:text-[var(--brand-700)]',
        'focus-visible:ring-[var(--brand-500)]',
        'shadow-[var(--sh-xs)]',
      ].join(' '),
      ghost: [
        'text-[var(--n-700)] bg-transparent',
        'hover:bg-[var(--n-100)] hover:text-[var(--n-900)]',
        'focus-visible:ring-[var(--brand-500)]',
      ].join(' '),
      danger: [
        'bg-[var(--clr-danger)] text-white',
        'hover:bg-red-600 hover:shadow-lg hover:shadow-red-500/25',
        'focus-visible:ring-red-500',
        'shadow-md',
      ].join(' '),
    };

    const sizes: Record<string, string> = {
      sm: 'h-9 px-3.5 text-sm rounded-lg',
      md: 'h-11 px-5 text-sm',
      lg: 'h-13 px-7 text-base',
      icon: 'h-10 w-10 p-0',
    };

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        onClick={handleClick}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>Загрузка...</span>
          </span>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}

        {/* Inline keyframes for ripple */}
        <style jsx>{`
          @keyframes ripple {
            to { transform: scale(4); opacity: 0; }
          }
        `}</style>
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
