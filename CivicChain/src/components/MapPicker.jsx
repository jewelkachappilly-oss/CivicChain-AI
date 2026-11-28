import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation } from 'lucide-react';

const pinIcon = L.divIcon({
  className: 'custom-leaflet-pin',
  html: `<div style="background: #2563eb; width: 28px; height: 28px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2.5px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center;">
          <div style="width: 8px; height: 8px; background: white; border-radius: 50%; transform: rotate(45deg);"></div>
        </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28]
});

function LocationMarker({ position, setPosition, onSelect }) {
  useMapEvents({
    click(e) {
      const newPos = [e.latlng.lat, e.latlng.lng];
      setPosition(newPos);
      if (onSelect) onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return position ? (
    <Marker position={position} icon={pinIcon}>
      <Popup>
        <div className="text-slate-900 font-sans text-xs">
          <strong>Incident Location</strong>
          <p>{position[0].toFixed(5)}, {position[1].toFixed(5)}</p>
        </div>
      </Popup>
    </Marker>
  ) : null;
}

export default function MapPicker({ initialLat = 10.0261, initialLng = 76.3125, onLocationSelect }) {
  const [position, setPosition] = useState([initialLat, initialLng]);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (onLocationSelect) {
      onLocationSelect(position[0], position[1]);
    }
  }, []);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setPosition(coords);
        if (onLocationSelect) onLocationSelect(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setLocating(false);
        setPosition([10.0261, 76.3125]);
        if (onLocationSelect) onLocationSelect(10.0261, 76.3125);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="relative w-full h-60 rounded-xl overflow-hidden border border-slate-700 shadow-inner bg-slate-900">
      <MapContainer
        center={position}
        zoom={13}
        scrollWheelZoom={false}
        className="w-full h-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} setPosition={setPosition} onSelect={onLocationSelect} />
      </MapContainer>

      <div className="absolute top-3 right-3 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={handleGetCurrentLocation}
          className="px-3 py-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-700 hover:border-blue-500 text-blue-400 rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-lg transition-all cursor-pointer"
          title="Auto-detect GPS Location"
        >
          <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
          {locating ? 'Locating...' : 'GPS Auto-Detect'}
        </button>
      </div>

      <div className="absolute bottom-2 left-3 z-[400] bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-md border border-slate-800 text-[11px] text-slate-300 flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-red-400" />
        <span>{position[0].toFixed(4)}° N, {position[1].toFixed(4)}° E (Click map to adjust pin)</span>
      </div>
    </div>
  );
}
