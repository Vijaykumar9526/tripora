import React from 'react';
import { Icon } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'mint';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: string;
  rightIcon?: string;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-gradient text-white shadow-sm hover:brightness-105 active:brightness-95 disabled:opacity-60',
  secondary:
    'bg-surface-neutral text-ink hover:bg-gray-200/80 active:bg-gray-200 disabled:opacity-60',
  outline:
    'border border-surface-border bg-white text-ink hover:bg-surface-subtle active:bg-surface-neutral disabled:opacity-60',
  ghost:
    'bg-transparent text-ink-muted hover:bg-surface-neutral hover:text-ink disabled:opacity-60',
  mint:
    'bg-brand-mint text-brand-dark hover:bg-emerald-200/70 active:bg-emerald-200 disabled:opacity-60',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  children,
  className = '',
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-control font-semibold transition-all duration-150 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        leftIcon && <Icon name={leftIcon} size={size === 'sm' ? 16 : 18} />
      )}
      <span>{children}</span>
      {!loading && rightIcon && <Icon name={rightIcon} size={size === 'sm' ? 16 : 18} />}
    </button>
  );
};
