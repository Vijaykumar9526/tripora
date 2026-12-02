import React from 'react';
import { Icon } from './Icon';

interface StatTileProps {
  icon: string;
  label: string;
  value: string;
  sublabel?: string;
  progress?: number; // 0 to 100
  compact?: boolean;
  className?: string;
}

export const StatTile: React.FC<StatTileProps> = ({
  icon,
  label,
  value,
  sublabel,
  progress,
  compact = false,
  className = '',
}) => {
  if (compact) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-control bg-surface-neutral px-2 py-2.5 text-center ${className}`}
      >
        <Icon name={icon} size={17} className="text-brand-dark" />
        <span className="mt-1 font-heading text-xs font-bold text-ink">{value}</span>
        <span className="mt-0.5 text-[10px] leading-tight text-ink-muted">{label}</span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-card border border-surface-border bg-white p-4 shadow-card ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-ink-muted">{label}</span>
        <Icon name={icon} size={18} className="text-brand-emerald" />
      </div>
      <div className="mt-2 font-heading text-xl font-bold text-ink">{value}</div>
      {sublabel && <div className="mt-0.5 text-xs text-ink-muted">{sublabel}</div>}
      {typeof progress === 'number' && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-neutral">
          <div
            className="h-full rounded-full bg-brand-gradient transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </div>
  );
};
