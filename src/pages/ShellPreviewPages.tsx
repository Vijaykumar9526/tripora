import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BudgetBar } from '../components/ui/BudgetBar';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/StateViews';
import { StatTile } from '../components/ui/StatTile';
import { useToast } from '../components/ui/Toast';

export const Phase1ShellPreview: React.FC<{ title: string; route: string }> = ({
  title,
  route,
}) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Chip variant="mint" size="xs">
              Phase 1 AppShell Preview
            </Chip>
            <span className="text-xs font-medium text-ink-muted">{route}</span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-bold text-ink md:text-3xl">{title}</h1>
        </div>
        <Button
          leftIcon="add_circle"
          onClick={() => {
            showToast('Navigated to Plan New Trip', 'success');
            navigate('/plan');
          }}
        >
          Plan New Trip
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile
          icon="schedule"
          label="Default Origin"
          value="Salem"
          sublabel="Sample TNSTC/SETC & rail estimates"
        />
        <StatTile
          icon="payments"
          label="Budget Presets"
          value="₹5,000 • ₹10,000 • ₹15,000"
          sublabel="All prices shown per person (en-IN)"
        />
        <StatTile
          icon="route"
          label="Next Phase"
          value="Supabase Schema & Auth"
          sublabel="Migrations, RLS, seed & login"
          progress={20}
        />
      </div>

      <div className="rounded-card border border-surface-border bg-white p-5 shadow-card">
        <BudgetBar
          costPerPerson={7400}
          budgetPerPerson={10000}
          travellers={2}
          rightAction={
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="text-xs font-bold text-brand-deep hover:underline"
            >
              Explore Destinations &gt;
            </button>
          }
        />
      </div>

      <EmptyState
        icon="travel_explore"
        title={`${title} screen shell ready`}
        description="AppShell, Sidebar, TopBar, typography (Outfit + Manrope), Tailwind theme tokens, and reusable cards are configured. Phase 2 connects Supabase auth and database tables, followed by full screen implementations in Phases 3–5."
        actionLabel="Test Toast Action"
        onAction={() => showToast(`Verified interactive controls on ${title}`, 'success')}
        secondaryLabel="Go to Login Preview"
        onSecondary={() => navigate('/login')}
      />
    </div>
  );
};
