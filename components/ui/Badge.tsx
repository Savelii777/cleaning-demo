import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info' | 'brand';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<string, { bg: string; text: string; dot: string }> = {
  default: { bg: 'bg-[var(--n-50)] border-[var(--n-200)]', text: 'text-[var(--n-700)]', dot: 'bg-[var(--n-200)]' },
  success: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  danger:  { bg: 'bg-red-50 border-red-200', text: 'text-red-700', dot: 'bg-red-500' },
  warning: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', dot: 'bg-amber-500' },
  info:    { bg: 'bg-sky-50 border-sky-200', text: 'text-sky-700', dot: 'bg-sky-500' },
  brand:   { bg: 'bg-[var(--brand-50)] border-[var(--brand-200)]', text: 'text-[var(--brand-700)]', dot: 'bg-[var(--brand-500)]' },
};

export default function Badge({ children, variant = 'default', size = 'md', dot = false, className }: BadgeProps) {
  const style = variantStyles[variant] || variantStyles.default;

  const sizes: Record<string, string> = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-semibold border',
      style.bg, style.text,
      sizes[size],
      className
    )}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', style.dot)} />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const statusConfig: Record<string, { variant: 'success' | 'danger' | 'warning' | 'info' | 'default'; label: string }> = {
    active:    { variant: 'success', label: 'Активна' },
    paused:    { variant: 'warning', label: 'Приостановлена' },
    cancelled: { variant: 'danger',  label: 'Отменена' },
    scheduled: { variant: 'info',    label: 'Запланировано' },
    completed: { variant: 'success', label: 'Выполнено' },
    'no-show': { variant: 'danger',  label: 'Не состоялось' },
    pending:   { variant: 'warning', label: 'Ожидание' },
    success:   { variant: 'success', label: 'Успешно' },
    failed:    { variant: 'danger',  label: 'Ошибка' },
  };

  const config = statusConfig[status] || { variant: 'default' as const, label: status };

  return (
    <Badge variant={config.variant} dot className={className}>
      {config.label}
    </Badge>
  );
}
