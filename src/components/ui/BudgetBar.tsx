import React from 'react';
import { computeGroupTotal, computeSavings, formatINR } from '../../lib/format';
import { Icon } from './Icon';

interface BudgetBarProps {
  costPerPerson: number;
  budgetPerPerson: number;
  travellers: number;
  rightAction?: React.ReactNode;
}

export const BudgetBar: React.FC<BudgetBarProps> = ({
  costPerPerson,
  budgetPerPerson,
  travellers,
  rightAction,
}) => {
  const ratio = budgetPerPerson > 0 ? Math.min(100, Math.round((costPerPerson / budgetPerPerson) * 100)) : 0;
  const savings = computeSavings(budgetPerPerson, costPerPerson);
  const isUnderOrEqual = savings >= 0;
  const groupCost = computeGroupTotal(costPerPerson, travellers);
  const groupBudget = computeGroupTotal(budgetPerPerson, travellers);

  return (
    <div className="w-full space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <span className="font-semibold text-ink-muted">Allocated Budget (Per Person)</span>
        <div className="text-right">
          <span className="font-heading text-sm font-bold text-ink">
            {formatINR(costPerPerson)}
          </span>
          <span className="text-ink-muted"> / {formatINR(budgetPerPerson)}</span>
          {travellers > 1 && (
            <span className="ml-1.5 text-[11px] text-ink-muted">
              (Group: {formatINR(groupCost)} / {formatINR(groupBudget)})
            </span>
          )}
        </div>
      </div>

      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-surface-neutral"
        role="progressbar"
        aria-valuenow={ratio}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isUnderOrEqual ? 'bg-brand-gradient' : 'bg-amber-500'
          }`}
          style={{ width: `${ratio}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1 font-semibold ${
            isUnderOrEqual ? 'text-brand-deep' : 'text-amber-700'
          }`}
        >
          <Icon name={isUnderOrEqual ? 'check_circle' : 'warning'} size={15} filled />
          {isUnderOrEqual
            ? `${formatINR(savings)} / person under buffer`
            : `${formatINR(Math.abs(savings))} / person over budget`}
        </span>
        {rightAction}
      </div>
    </div>
  );
};
