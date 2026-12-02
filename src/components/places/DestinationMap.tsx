import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place } from '../../lib/destinationDetailsQueries';

interface DestinationMapProps {
  centerLat: number;
  centerLng: number;
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
}

export const DestinationMap: React.FC<DestinationMapProps> = ({
  centerLat,
  centerLng,
  places,
  selectedPlaceId,
  onSelectPlace,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.CircleMarker>>(new Map());

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [centerLat, centerLng],
      zoom: 12,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [centerLat, centerLng]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    places.forEach((place) => {
      const isSelected = place.id === selectedPlaceId;
      const marker = L.circleMarker([place.latitude, place.longitude], {
        radius: isSelected ? 10 : 7,
        color: isSelected ? '#065F46' : '#059669',
        fillColor: isSelected ? '#10B981' : '#059669',
        fillOpacity: 0.9,
        weight: isSelected ? 3 : 2,
      })
        .addTo(map)
        .bindPopup(`<strong>${place.name}</strong><br/><span style="font-size:11px">${place.type}</span>`);

      marker.on('click', () => onSelectPlace(place.id));
      markersRef.current.set(place.id, marker);

      if (isSelected) {
        marker.openPopup();
        map.panTo([place.latitude, place.longitude], { animate: true });
      }
    });
  }, [places, selectedPlaceId, onSelectPlace]);

  return (
    <div
      ref={containerRef}
      className="h-72 w-full rounded-card border border-surface-border bg-surface-neutral lg:h-[540px]"
      aria-label="Interactive map of places to visit"
    />
  );
};
