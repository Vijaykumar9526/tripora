import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

interface SidebarProps {
  hasLiveTrip: boolean;
  defaultTripId: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  hasLiveTrip,
  defaultTripId,
  mobileOpen,
  onCloseMobile,
}) => {
  const navigate = useNavigate();

  const summaryPath = defaultTripId ? `/trips/${defaultTripId}/summary` : '/trips/summary';
  const livePath = defaultTripId ? `/trips/${defaultTripId}/live` : '/trips/live';

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: 'grid_view' },
    { to: '/explore', label: 'Explore Destinations', icon: 'explore' },
    { to: '/compare', label: 'Compare Options', icon: 'compare_arrows' },
    { to: summaryPath, label: 'Trip Summary', icon: 'description' },
    { to: livePath, label: 'Live Tracking', icon: 'navigation', showLive: hasLiveTrip },
    { to: '/trips', label: 'My Trips', icon: 'luggage' },
  ];

  const renderNavLinks = (collapsedTablet: boolean) => (
    <nav aria-label="Primary Navigation" className="mt-5 flex-1 space-y-1 px-3">
      {navItems.map((item) => (
        <NavLink
          key={item.label}
          to={item.to}
          onClick={onCloseMobile}
          title={item.label}
          className={({ isActive }) => {
            const active =
              isActive ||
              (item.to === '/explore' && window.location.pathname.startsWith('/destinations/'));
            return `flex items-center justify-between rounded-control px-3 py-2.5 text-sm font-semibold transition-colors ${
              active
                ? 'bg-brand-mint text-brand-dark'
                : 'text-ink-muted hover:bg-surface-neutral hover:text-ink'
            }`;
          }}
        >
          <span className="flex items-center gap-3">
            <Icon name={item.icon} size={20} />
            <span className={collapsedTablet ? 'md:hidden lg:inline' : ''}>{item.label}</span>
          </span>
          {item.showLive && (
            <span
              className={`inline-flex items-center gap-1 rounded-chip bg-brand-mint px-2 py-0.5 text-[10px] font-bold text-brand-dark ${
                collapsedTablet ? 'md:hidden lg:inline-flex' : ''
              }`}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-emerald" />
              LIVE
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop (240px) & Tablet 768px icon rail (76px) */}
      <aside className="no-print hidden border-r border-surface-border bg-white md:flex md:w-[76px] md:flex-col lg:w-60 shrink-0">
        <div className="flex h-16 items-center gap-2.5 px-4 lg:px-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-brand-gradient text-white shadow-sm">
            <Icon name="flight_takeoff" size={20} />
          </div>
          <span className="font-heading text-xl font-extrabold tracking-tight text-brand-dark md:hidden lg:inline">
            Tripora
          </span>
        </div>

        <div className="px-3 pt-2">
          <Button
            fullWidth
            leftIcon="add_circle"
            onClick={() => navigate('/plan')}
            aria-label="Plan New Trip"
            className="md:!px-0 md:!gap-0 lg:!px-4 lg:!gap-2"
          >
            <span className="md:hidden lg:inline">Plan New Trip</span>
          </Button>
        </div>

        {renderNavLinks(true)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-elevated">
            <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-gradient text-white">
                  <Icon name="flight_takeoff" size={20} />
                </div>
                <span className="font-heading text-xl font-extrabold text-brand-dark">Tripora</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={onCloseMobile}
                className="rounded-control p-1.5 text-ink-muted hover:bg-surface-neutral"
              >
                <Icon name="close" size={22} />
              </button>
            </div>
            <div className="px-4 pt-4">
              <Button
                fullWidth
                leftIcon="add_circle"
                onClick={() => {
                  onCloseMobile();
                  navigate('/plan');
                }}
              >
                Plan New Trip
              </Button>
            </div>
            {renderNavLinks(false)}
          </aside>
        </div>
      )}

      {/* Mobile bottom bar (390px) */}
      <nav
        aria-label="Mobile quick navigation"
        className="no-print fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-surface-border bg-white/95 py-1.5 backdrop-blur md:hidden"
      >
        {[
          { to: '/dashboard', label: 'Home', icon: 'grid_view' },
          { to: '/explore', label: 'Explore', icon: 'explore' },
          { to: '/plan', label: 'Plan', icon: 'add_circle' },
          { to: '/compare', label: 'Compare', icon: 'compare_arrows' },
          { to: '/trips', label: 'Trips', icon: 'luggage' },
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
                isActive ? 'text-brand-deep' : 'text-ink-muted'
              }`
            }
          >
            <Icon name={item.icon} size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
};
