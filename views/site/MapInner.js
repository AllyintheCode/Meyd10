'use client';
// Leaflet xəritəsi (yalnız client-də yüklənir). Qaranlıq Carto tile-ları + neon marker-lər.
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import Link from 'next/link';

const BAKU = [40.4093, 49.8671];

function icon(emoji, active) {
  return L.divIcon({
    className: 'mk-wrap',
    html: `<div class="mk ${active ? 'on' : ''}"><span>${emoji || '📍'}</span></div>`,
    iconSize: [44, 52],
    iconAnchor: [22, 50],
    popupAnchor: [0, -46],
  });
}

function Fit({ points, single }) {
  const map = useMap();
  useEffect(() => {
    const pts = points.filter((p) => p.lat && p.lng);
    if (!pts.length) return;
    if (single || pts.length === 1) { map.setView([pts[0].lat, pts[0].lng], 14, { animate: false }); return; }
    map.fitBounds(L.latLngBounds(pts.map((p) => [p.lat, p.lng])), { padding: [50, 50], maxZoom: 14 });
  }, [map, points, single]);
  return null;
}

function FlyTo({ point }) {
  const map = useMap();
  useEffect(() => {
    if (point?.lat) map.flyTo([point.lat, point.lng], Math.max(map.getZoom(), 14), { duration: 0.8 });
  }, [map, point]);
  return null;
}

export default function MapInner({ points = [], single = false, activeId = null, onSelect, height = 460 }) {
  const valid = useMemo(() => points.filter((p) => p.lat && p.lng), [points]);
  const active = valid.find((p) => p.id === activeId);
  return (
    <div className="map-box" style={{ height }} data-lenis-prevent>
      <MapContainer center={valid[0] ? [valid[0].lat, valid[0].lng] : BAKU} zoom={12} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }} attributionControl>
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          maxZoom={19}
        />
        <Fit points={valid} single={single} />
        {activeId && <FlyTo point={active} />}
        {valid.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={icon(p.emoji, p.id === activeId)} eventHandlers={{ click: () => onSelect?.(p.id) }}>
            {!single && (
              <Popup closeButton={false} className="mk-pop">
                <Link href={p.href} className="mk-card">
                  {p.img && <img src={p.img} alt="" />}
                  <div>
                    <b>{p.title}</b>
                    {p.sub && <span>{p.sub}</span>}
                  </div>
                </Link>
              </Popup>
            )}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
