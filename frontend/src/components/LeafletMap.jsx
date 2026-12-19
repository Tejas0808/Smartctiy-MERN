import { useEffect, useRef } from 'react';
import L from 'leaflet';

const getPinColor = (status) => {
  if (status === 'Pending') return 'orange';
  if (status === 'In Progress') return 'blue';
  if (status === 'Resolved') return 'green';
  return 'grey';
};

const createColoredIcon = (status) =>
  new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${getPinColor(status)}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

export default function LeafletMap({
  issues = [],
  height = '420px',
  single = false,
  showNavigate = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const validIssues = issues.filter(
      (i) => i && i.latitude && i.longitude && !Number.isNaN(Number(i.latitude)) && !Number.isNaN(Number(i.longitude))
    );

    const map = L.map(containerRef.current).setView([20.5937, 78.9629], 5);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    if (validIssues.length === 0) {
      L.marker([20.5937, 78.9629])
        .addTo(map)
        .bindPopup('No mapped GPS coordinates available yet.')
        .openPopup();
    } else if (single) {
      const item = validIssues[0];
      const lat = Number(item.latitude);
      const lng = Number(item.longitude);
      const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        `${lat},${lng}`
      )}`;
      const popupHtml = showNavigate
        ? `<div style="min-width:170px;text-align:center;">
            <div style="font-weight:700;margin-bottom:2px;">${item.title}</div>
            <div style="font-size:12px;color:#475569;margin-bottom:8px;">Status: ${item.status}</div>
            <a href="${navUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary text-white rounded-pill px-3" style="font-size:12px;text-decoration:none;">
              <i class="bi bi-compass me-1"></i>Navigate to Issue
            </a>
          </div>`
        : `<strong>${item.title}</strong><br/>Status: ${item.status}`;

      map.setView([lat, lng], 15);
      const marker = L.marker([lat, lng], { icon: createColoredIcon(item.status) })
        .addTo(map)
        .bindPopup(popupHtml)
        .openPopup();

      if (showNavigate) {
        marker.on('click', () => {
          marker.openPopup();
        });
      }
    } else {
      const bounds = [];
      validIssues.forEach((item) => {
        const lat = Number(item.latitude);
        const lng = Number(item.longitude);
        bounds.push([lat, lng]);
        L.marker([lat, lng], { icon: createColoredIcon(item.status) })
          .addTo(map)
          .bindPopup(
            `<div style="min-width:160px;text-align:center;">
              <div style="font-weight:700;margin-bottom:4px;">${item.title}</div>
              <div style="font-size:12px;margin-bottom:6px;">${item.category} &bull; ${item.status}</div>
              <a href="/issues/${item._id}" style="font-size:12px;">View Full Details &rarr;</a>
            </div>`
          );
      });
      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [issues, single, showNavigate]);

  return <div ref={containerRef} style={{ height, width: '100%' }} className="rounded-3 overflow-hidden" />;
}
