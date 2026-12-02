import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Icon } from '../components/ui/Icon';
import { StatTile } from '../components/ui/StatTile';
import { ComingSoonBadge, EmptyState, LoadingState } from '../components/ui/StateViews';
import { useToast } from '../components/ui/Toast';
import { buildMockTrips } from '../lib/dataHelpers';
import { useDestinationRoute, useDestinations, useGenerateShareToken, useTrip } from '../lib/queries';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const DEFAULT_WAYPOINTS = [
  { x: 90, y: 210, label: 'Salem / Foothill Checkpost', elev: 280 },
  { x: 240, y: 170, label: 'Ghat Curve #4', elev: 720 },
  { x: 420, y: 130, label: 'Hairpin #11', elev: 1420 },
  { x: 590, y: 95, label: 'Ridge Viewpoint', elev: 1850 },
  { x: 740, y: 65, label: 'Destination Arrival', elev: 2133 },
];

export const LiveTrackingPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const destsQuery = useDestinations();
  const tripQuery = useTrip(id);
  const generateToken = useGenerateShareToken();

  const destinations = destsQuery.data ?? [];
  const mockTrips = buildMockTrips(destinations);
  const trip = isSupabaseConfigured ? tripQuery.data : mockTrips.find((t) => t.id === id) ?? mockTrips[0];
  const destination = destinations.find((d) => d.id === trip?.destination_id);
  const routeQuery = useDestinationRoute(destination?.id);

  const [progress, setProgress] = useState(0.55); // 0..1 along route
  const [speed, setSpeed] = useState(38);
  const [addingStop, setAddingStop] = useState(false);

  const waypoints = useMemo(() => {
    const raw = routeQuery.data?.waypoints;
    if (Array.isArray(raw) && raw.length >= 2) {
      return raw.map((wp, idx) => ({
        x: typeof wp.x === 'number' ? wp.x : 90 + idx * 160,
        y: typeof wp.y === 'number' ? wp.y : 200 - idx * 35,
        label: wp.label ?? `Waypoint ${idx + 1}`,
        elev: 300 + idx * 400,
      }));
    }
    return DEFAULT_WAYPOINTS;
  }, [routeQuery.data]);

  const totalHairpins = routeQuery.data?.hairpins ?? 18;
  const startElev = routeQuery.data?.start_elevation ?? waypoints[0]?.elev ?? 280;
  const endElev = routeQuery.data?.end_elevation ?? waypoints[waypoints.length - 1]?.elev ?? 2133;

  // Simulated GPS movement
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 0.98 ? 0.12 : +(prev + 0.015).toFixed(3)));
      setSpeed(Math.round(28 + Math.random() * 24));
    }, 2500);
    return () => window.clearInterval(timer);
  }, []);

  if (tripQuery.isLoading && isSupabaseConfigured) {
    return <LoadingState label="Connecting to simulated GPS telemetry..." cards={3} />;
  }

  if (!trip || !destination) {
    return (
      <EmptyState
        icon="near_me"
        title="No active trip to track"
        description="Confirm a trip or load sample data to preview the simulated live tracking radar."
        actionLabel="Plan New Trip"
        onAction={() => navigate('/plan')}
      />
    );
  }

  // Interpolate marker position along waypoints
  const segFloat = progress * (waypoints.length - 1);
  const segIdx = Math.min(waypoints.length - 2, Math.floor(segFloat));
  const segT = segFloat - segIdx;
  const p0 = waypoints[segIdx];
  const p1 = waypoints[segIdx + 1];
  const markerX = p0.x + (p1.x - p0.x) * segT;
  const markerY = p0.y + (p1.y - p0.y) * segT;

  const hairpinsCleared = Math.min(totalHairpins, Math.round(progress * totalHairpins));
  const remainingClimb = Math.max(0, Math.round((endElev - startElev) * (1 - progress)));
  const etaMins = Math.max(8, Math.round((1 - progress) * 145));
  const etaDate = new Date(Date.now() + etaMins * 60_000);
  const etaStr = etaDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const hasFog = /mist|fog/i.test(destination.weather_label);
  const polylinePoints = waypoints.map((w) => `${w.x},${w.y}`).join(' ');

  const handleAddStop = async () => {
    if (!isSupabaseConfigured || !supabase) {
      showToast('Demo mode: Kurinji Tea Stall stop added to preview', 'success');
      return;
    }
    setAddingStop(true);
    const { error } = await supabase.from('trip_activities').insert({
      trip_id: trip.id,
      day_no: 1,
      start_time: '04:30 PM',
      duration_min: 30,
      title: 'Kurinji Tea Stall & Misty Valley Overlook',
      description: 'Recommended scenic pause added from Live Tracking.',
      category: 'Leisure',
      cost: 120,
      note: 'Added from Live Radar',
    });
    setAddingStop(false);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Stop added to Day 1 itinerary!', 'success');
    }
  };

  const handleShareLive = () => {
    if (!isSupabaseConfigured) {
      showToast('Demo mode: connect Supabase to share live links', 'info');
      return;
    }
    generateToken.mutate(trip.id, {
      onSuccess: (tok) => {
        const url = `${window.location.origin}/share/${tok}`;
        void navigator.clipboard.writeText(url);
        showToast('Live link copied to clipboard!', 'success');
      },
      onError: (e) => showToast(e.message, 'error'),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">
              Live Tracking
            </h1>
            <Chip variant="amber" size="sm">Demo</Chip>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-chip bg-brand-mint-soft px-2.5 py-1 font-bold text-brand-dark">
              ● Simulated GPS Telemetry • Signal Stable (98%)
            </span>
            <span className="text-ink-muted">Updated just now</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" leftIcon="share" onClick={handleShareLive} loading={generateToken.isPending}>
            Share Live Link
          </Button>
          <div className="flex items-center gap-2 rounded-control border border-surface-border bg-white px-3 py-2 text-xs font-semibold text-ink-muted">
            <Icon name="download" size={16} />
            <span>Offline Maps</span>
            <ComingSoonBadge />
          </div>
        </div>
      </div>

      {/* Map Radar Card */}
      <section className="rounded-card border border-surface-border bg-white p-5 shadow-card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-brand-deep">
              {trip.origin} TO {destination.name} ROUTE RADAR (DEMO)
            </div>
            <div className="text-sm font-semibold text-ink">
              Ascending {destination.district} Hills
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Chip variant="mint" size="sm">Speed: {speed} km/h</Chip>
            <Chip variant="neutral" size="sm">Visibility: {hasFog ? '450m' : '2.5km'}</Chip>
          </div>
        </div>

        {/* SVG Route */}
        <div className="relative overflow-hidden rounded-control border border-surface-border bg-gradient-to-br from-emerald-50/70 via-white to-slate-50 p-3">
          {hasFog && (
            <div className="mb-2 flex items-center gap-2 rounded-control border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <Icon name="warning" size={16} className="text-amber-600" />
              <span>
                <strong>Ghat Fog Alert:</strong> Moderate fog between curves 12–16 • Low-beam headlights advised
              </span>
            </div>
          )}

          <svg viewBox="0 0 820 250" className="h-56 w-full" role="img" aria-label="Simulated route map">
            <polyline
              fill="none"
              stroke="#D1FAE5"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
            <polyline
              fill="none"
              stroke="#059669"
              strokeWidth="4"
              strokeDasharray="8 6"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
            {waypoints.map((wp, i) => (
              <g key={i}>
                <circle cx={wp.x} cy={wp.y} r="6" fill="#065F46" />
                <text x={wp.x} y={wp.y + 18} textAnchor="middle" fontSize="10" fill="#6B7280">
                  {wp.label}
                </text>
              </g>
            ))}
            {/* Animated Vehicle Marker */}
            <g transform={`translate(${markerX}, ${markerY})`}>
              <circle r="18" fill="#10B981" fillOpacity="0.22" />
              <circle r="10" fill="#065F46" />
              <circle r="4" fill="#FFFFFF" />
            </g>
          </svg>
        </div>

        {/* 3 Stat Tiles */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatTile
            label="Hairpins Cleared"
            value={`${hairpinsCleared} / ${totalHairpins} Curves`}
            icon="turn_sharp_right"
            progress={totalHairpins > 0 ? hairpinsCleared / totalHairpins : 0}
          />
          <StatTile
            label="Remaining Climb"
            value={`${remainingClimb} vertical m`}
            icon="trending_up"
            progress={progress}
          />
          <StatTile
            label="Estimated Arrival"
            value={etaStr}
            icon="schedule"
          />
        </div>
      </section>

      {/* Bottom Row: Micro-Climate + Recommended Pause */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-card border border-surface-border bg-white p-5 shadow-card">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Micro-Climate Forecast: {destination.name}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-baseline gap-3">
              <span className="font-heading text-4xl font-extrabold text-ink">
                {destination.temp_c}°C
              </span>
              <span className="text-sm font-semibold text-ink-muted">{destination.weather_label}</span>
            </div>
            <Icon name="partly_cloudy_day" size={36} className="text-brand-emerald" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-control bg-surface-neutral p-2">
              <div className="text-ink-muted">Air Quality</div>
              <div className="font-bold text-brand-deep">AQI 18 (Pure)</div>
            </div>
            <div className="rounded-control bg-surface-neutral p-2">
              <div className="text-ink-muted">UV Index</div>
              <div className="font-bold text-ink">Low (2)</div>
            </div>
            <div className="rounded-control bg-surface-neutral p-2">
              <div className="text-ink-muted">Sunset</div>
              <div className="font-bold text-ink">06:12 PM</div>
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-card border border-brand-mint bg-brand-mint-soft/40 p-5 shadow-card">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-dark">
                Upcoming Recommended Pause
              </span>
              <Chip variant="dark" size="xs">In 15 Mins</Chip>
            </div>
            <h2 className="mt-2 font-heading text-lg font-bold text-ink">
              Kurinji Tea Stall &amp; Misty Valley Overlook
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Clean restrooms, freshly brewed cardamom tea, and scenic valley view.
            </p>
          </div>
          <div className="mt-4">
            <Button onClick={handleAddStop} loading={addingStop} leftIcon="add_location_alt">
              Add Stop
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};
