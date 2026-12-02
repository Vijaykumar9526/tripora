import React from 'react';
import { Icon } from './Icon';

export type ChipVariant = 'neutral' | 'mint' | 'dark' | 'outline' | 'amber';

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ChipVariant;
  active?: boolean;
  icon?: string;
  size?: 'xs' | 'sm' | 'md';
  interactive?: boolean;
}

const CHIP_STYLES: Record<ChipVariant, string> = {
  neutral: 'bg-surface-neutral text-ink border border-transparent',
  mint: 'bg-brand-mint text-brand-dark border border-emerald-200/70',
  dark: 'bg-brand-dark text-white border border-brand-dark',
  outline: 'bg-white text-ink-muted border border-surface-border',
  amber: 'bg-amber-50 text-amber-800 border border-amber-200',
};

const SIZE_STYLES = {
  xs: 'px-2 py-0.5 text-[11px] gap-1',
  sm: 'px-3 py-1 text-xs gap-1.5',
  md: 'px-3.5 py-1.5 text-xs gap-1.5',
};

export const Chip: React.FC<ChipProps> = ({
  variant = 'neutral',
  active = false,
  icon,
  size = 'sm',
  interactive = false,
  children,
  className = '',
  type = 'button',
  ...rest
}) => {
  const resolvedVariant: ChipVariant = active ? 'dark' : variant;
  const baseClass = `inline-flex items-center rounded-chip font-semibold whitespace-nowrap transition-colors ${CHIP_STYLES[resolvedVariant]} ${SIZE_STYLES[size]} ${className}`;

  if (!interactive && !rest.onClick) {
    return (
      <span className={baseClass}>
        {icon && <Icon name={icon} size={size === 'xs' ? 13 : 15} />}
        {children}
      </span>
    );
  }

  return (
    <button
      type={type}
      className={`${baseClass} hover:brightness-95 cursor-pointer`}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'xs' ? 13 : 15} />}
      {children}
    </button>
  );
};
