import React, { useState } from 'react';
import { Destination, Trip, UserProfile } from '../../types/app';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
  children: React.ReactNode;
  profile: UserProfile | null;
  destinations: Destination[];
  trips: Trip[];
  hasLiveTrip: boolean;
  defaultTripId: string | null;
  onLoadSampleData?: () => void;
  loadingSample?: boolean;
  onSignOut?: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  profile,
  destinations,
  trips,
  hasLiveTrip,
  defaultTripId,
  onLoadSampleData,
  loadingSample,
  onSignOut,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-surface-subtle text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-brand-dark focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Sidebar
        hasLiveTrip={hasLiveTrip}
        defaultTripId={defaultTripId}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          profile={profile}
          destinations={destinations}
          trips={trips}
          onOpenMobileNav={() => setMobileOpen(true)}
          onLoadSampleData={onLoadSampleData}
          loadingSample={loadingSample}
          onSignOut={onSignOut}
        />
        <main
          id="main-content"
          className="print-full mx-auto w-full max-w-[1280px] flex-1 px-4 pb-24 pt-6 md:px-6 md:pb-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
};
