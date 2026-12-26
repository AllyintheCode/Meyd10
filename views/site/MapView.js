'use client';
import dynamic from 'next/dynamic';

const MapInner = dynamic(() => import('./MapInner'), {
  ssr: false,
  loading: () => <div className="map-box map-load skel" />,
});

/** points: [{ id, lat, lng, title, sub, href, img, emoji }] */
export default function MapView(props) {
  return <MapInner {...props} />;
}
