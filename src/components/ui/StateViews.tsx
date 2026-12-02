import React from 'react';
import { Button } from './Button';
import { Icon } from './Icon';

export const LoadingState: React.FC<{ label?: string; cards?: number }> = ({
  label = 'Loading Tamil Nadu travel data...',
  cards = 3,
}) => (
  <div role="status" aria-label={label} className="space-y-4">
    <div className="flex items-center gap-2 text-sm font-medium text-ink-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-emerald border-t-transparent" />
      <span>{label}</span>
    </div>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: cards }).map((_, idx) => (
        <div
          key={idx}
          className="h-64 animate-pulse rounded-card border border-surface-border bg-surface-neutral p-4"
        >
          <div className="h-32 rounded-control bg-gray-200/70" />
          <div className="mt-4 h-4 w-2/3 rounded bg-gray-200/80" />
          <div className="mt-2 h-3 w-1/2 rounded bg-gray-200/60" />
        </div>
      ))}
    </div>
  </div>
);

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'explore',
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
}) => (
  <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-surface-border bg-surface-subtle px-6 py-12 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-mint text-brand-dark">
      <Icon name={icon} size={24} />
    </div>
    <h3 className="font-heading text-lg font-bold text-ink">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-ink-muted">{description}</p>
    {(actionLabel || secondaryLabel) && (
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {actionLabel && onAction && (
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        )}
        {secondaryLabel && onSecondary && (
          <Button variant="outline" onClick={onSecondary}>
            {secondaryLabel}
          </Button>
        )}
      </div>
    )}
  </div>
);

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Could not load data',
  message,
  onRetry,
}) => (
  <div
    role="alert"
    className="flex flex-col items-start justify-between gap-4 rounded-card border border-red-200 bg-red-50/70 p-5 sm:flex-row sm:items-center"
  >
    <div className="flex items-start gap-3">
      <Icon name="error_outline" size={22} className="mt-0.5 text-red-700" />
      <div>
        <h3 className="font-heading text-base font-bold text-red-900">{title}</h3>
        <p className="mt-0.5 text-sm text-red-800">{message}</p>
      </div>
    </div>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry} leftIcon="refresh">
        Try again
      </Button>
    )}
  </div>
);

export const ComingSoonBadge: React.FC<{ label?: string }> = ({ label = 'Coming soon' }) => (
  <span className="inline-flex items-center rounded-chip border border-surface-border bg-surface-neutral px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-muted">
    {label}
  </span>
);
