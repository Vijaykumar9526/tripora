import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Destination, Trip, UserProfile } from '../../types/app';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { useToast } from '../ui/Toast';

const editProfileSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter at least 2 characters').max(60, 'Max 60 characters'),
  home_city: z.string().trim().max(60, 'Max 60 characters').optional().or(z.literal('')),
});

type EditProfileValues = z.infer<typeof editProfileSchema>;

interface TopBarProps {
  profile: UserProfile | null;
  destinations: Destination[];
  trips: Trip[];
  onOpenMobileNav: () => void;
  onLoadSampleData?: () => void;
  loadingSample?: boolean;
  onSignOut?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  profile,
  destinations,
  trips,
  onOpenMobileNav,
  onLoadSampleData,
  loadingSample = false,
  onSignOut,
}) => {
  const navigate = useNavigate();
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  const displayName =
    profile?.full_name?.trim() ||
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    user?.email?.split('@')[0] ||
    'Traveller';

  const editForm = useForm<EditProfileValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      full_name: displayName,
      home_city: profile?.home_city ?? '',
    },
  });

  useEffect(() => {
    if (editOpen) {
      editForm.reset({
        full_name: displayName,
        home_city: profile?.home_city ?? '',
      });
    }
  }, [editOpen, displayName, profile?.home_city, editForm]);

  const handleSaveProfile = async (values: EditProfileValues) => {
    if (!user || !supabase || !isSupabaseConfigured) return;
    setSavingProfile(true);
    const { error } = await (supabase as any)
      .from('profiles')
      .update({
        full_name: values.full_name,
        home_city: values.home_city ?? '',
      })
      .eq('id', user.id);
    setSavingProfile(false);
    if (error) {
      showToast('Could not update profile', 'error');
      return;
    }
    await refreshProfile();
    showToast('Profile updated!', 'success');
    setEditOpen(false);
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { destinations: [], trips: [] };
    return {
      destinations: destinations
        .filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.district.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q),
        )
        .slice(0, 4),
      trips: trips
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.origin.toLowerCase().includes(q) ||
            (t.destination?.name.toLowerCase().includes(q) ?? false),
        )
        .slice(0, 4),
    };
  }, [destinations, query, trips]);

  const initials = displayName.charAt(0).toUpperCase();

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-surface-border bg-white/95 px-4 backdrop-blur md:px-6">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-surface-border text-ink hover:bg-surface-neutral md:hidden"
        >
          <Icon name="menu" size={20} />
        </button>

        <div className="relative w-full max-w-md">
          <label htmlFor="global-search" className="sr-only">
            Search destinations and trips
          </label>
          <Icon
            name="search"
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="global-search"
            type="search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Tamil Nadu destinations or trips..."
            className="h-10 w-full rounded-control bg-surface-neutral pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:bg-white focus:ring-2 focus:ring-brand-emerald/30"
          />

          {searchFocused && query.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-11 z-40 rounded-card border border-surface-border bg-white p-2 shadow-elevated">
              {searchResults.destinations.length === 0 && searchResults.trips.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-ink-muted">
                  No destinations or trips match &ldquo;{query}&rdquo;
                </div>
              ) : (
                <div className="space-y-2">
                  {searchResults.destinations.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        Destinations
                      </div>
                      {searchResults.destinations.map((dest) => (
                        <button
                          key={dest.id}
                          type="button"
                          onMouseDown={() => {
                            setQuery('');
                            navigate(`/explore?q=${encodeURIComponent(dest.name)}`);
                          }}
                          className="flex w-full items-center justify-between rounded-control px-2.5 py-2 text-left text-xs hover:bg-brand-mint-soft"
                        >
                          <span className="font-semibold text-ink">{dest.name}</span>
                          <span className="text-ink-muted">{dest.district}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.trips.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        Your Trips
                      </div>
                      {searchResults.trips.map((trip) => (
                        <button
                          key={trip.id}
                          type="button"
                          onMouseDown={() => {
                            setQuery('');
                            navigate(`/trips/${trip.id}/summary`);
                          }}
                          className="flex w-full items-center justify-between rounded-control px-2.5 py-2 text-left text-xs hover:bg-brand-mint-soft"
                        >
                          <span className="font-semibold text-ink">{trip.title}</span>
                          <span className="capitalize text-brand-deep">{trip.status}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">

        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setMenuOpen(false);
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-surface-border text-ink-muted hover:bg-surface-neutral hover:text-ink"
          >
            <Icon name="notifications" size={19} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-emerald" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-11 z-40 w-72 rounded-card border border-surface-border bg-white p-3 shadow-elevated">
              <div className="flex items-center justify-between border-b border-surface-border pb-2">
                <span className="font-heading text-xs font-bold text-ink">Trip Alerts</span>
                <span className="text-[10px] font-semibold text-brand-deep">Asia/Kolkata</span>
              </div>
              <div className="mt-2 space-y-2 text-xs text-ink-muted">
                <p>Default departure city is set to Salem with sample TNSTC/SETC &amp; rail estimates.</p>
                <p>All prices shown across Tripora are per-person estimates.</p>
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={menuRef}>
          {authLoading ? (
            <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" aria-label="Loading profile" />
          ) : !user && isSupabaseConfigured ? (
            <Button size="sm" onClick={() => navigate('/login')}>
              Sign in
            </Button>
          ) : (
            <>
              <button
                type="button"
                aria-label="Account menu"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-full border border-surface-border bg-white p-0.5 sm:pr-2 hover:bg-surface-neutral"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                    {initials}
                  </div>
                )}
                <Icon name="expand_more" size={16} className="hidden text-ink-muted sm:inline" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-11 z-40 w-60 rounded-card border border-surface-border bg-white p-2 shadow-elevated">
                  <div className="border-b border-surface-border px-2.5 py-2">
                    <div className="truncate font-heading text-sm font-bold text-ink">
                      {displayName}
                    </div>
                    {profile?.home_city?.trim() ? (
                      <div className="text-[11px] text-ink-muted">
                        Home City: {profile.home_city}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setEditOpen(true);
                        }}
                        className="text-[11px] font-semibold text-brand-deep hover:underline"
                      >
                        Add your home city
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setEditOpen(true);
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-control px-2.5 py-2 text-left text-xs font-semibold text-ink hover:bg-surface-neutral"
                  >
                    <Icon name="edit" size={16} />
                    <span>Edit profile</span>
                  </button>
                  {onLoadSampleData && (
                    <button
                      type="button"
                      disabled={loadingSample}
                      onClick={() => {
                        setMenuOpen(false);
                        onLoadSampleData();
                      }}
                      className="mt-0.5 flex w-full items-center gap-2 rounded-control px-2.5 py-2 text-left text-xs font-semibold text-brand-dark hover:bg-brand-mint-soft disabled:opacity-60"
                    >
                      <Icon name="dataset" size={16} />
                      <span>{loadingSample ? 'Loading sample data...' : 'Load sample data'}</span>
                    </button>
                  )}
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSignOut();
                      }}
                      className="mt-0.5 flex w-full items-center gap-2 rounded-control px-2.5 py-2 text-left text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Icon name="logout" size={16} />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
        >
          <form
            onSubmit={editForm.handleSubmit(handleSaveProfile)}
            className="w-full max-w-md space-y-4 rounded-card bg-white p-6 shadow-elevated"
          >
            <div className="flex items-center justify-between">
              <h2 id="edit-profile-title" className="font-heading text-lg font-bold text-ink">
                Edit Profile
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setEditOpen(false)}
                className="rounded-control p-1 text-ink-muted hover:bg-surface-neutral"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <div>
              <label htmlFor="ep-name" className="mb-1 block text-xs font-semibold text-ink">
                Full Name *
              </label>
              <input
                id="ep-name"
                {...editForm.register('full_name')}
                className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral px-3 text-sm text-ink"
              />
              {editForm.formState.errors.full_name && (
                <p className="mt-1 text-xs text-red-600">
                  {editForm.formState.errors.full_name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="ep-city" className="mb-1 block text-xs font-semibold text-ink">
                Home City
              </label>
              <input
                id="ep-city"
                placeholder="e.g. Salem"
                {...editForm.register('home_city')}
                className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral px-3 text-sm text-ink"
              />
            </div>

            <Button type="submit" fullWidth loading={savingProfile}>
              Save Profile
            </Button>
          </form>
        </div>
      )}
    </header>
  );
};
