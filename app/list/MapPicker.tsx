"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";

export type Pos = { lat: number; lng: number };

// A simple orange dot, so we don't depend on Leaflet's image files.
const pin = L.divIcon({
  className: "",
  html: '<div style="width:22px;height:22px;border-radius:50%;background:#e8590c;border:3px solid #fff;box-shadow:0 0 0 2px #000"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function Clicker({ onPick }: { onPick: (p: Pos) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function Fly({ target }: { target: Pos | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], 15);
  }, [target, map]);
  return null;
}

export default function MapPicker({
  value,
  onChange,
}: {
  value: Pos | null;
  onChange: (p: Pos) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [target, setTarget] = useState<Pos | null>(null);

  async function search() {
    if (!query.trim()) return;
    setStatus("Searching...");
    try {
      const res = await fetch(
        "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
          encodeURIComponent(query)
      );
      const data = await res.json();
      if (!data.length) {
        setStatus("Nothing found. Try a bigger place name, then click the map.");
        return;
      }
      const p = { lat: Number(data[0].lat), lng: Number(data[0].lon) };
      setTarget(p);
      setStatus("Found. Now click the map or drag the dot to your exact spot.");
    } catch {
      setStatus("Search failed. You can still click the map.");
    }
  }

  return (
    <div className="space-y-2">
      <p className="font-medium">Where is your stay?</p>
      <div className="flex gap-2">
        <input
          aria-label="Search for a town or place"
          className="w-full rounded border p-2"
          placeholder="Search a town, e.g. Gokarna"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              search();
            }
          }}
        />
        <button type="button" className="rounded border px-4" onClick={search}>
          Search
        </button>
      </div>
      <p role="status" className="text-sm opacity-80">
        {status}
      </p>

      <div className="h-72 overflow-hidden rounded border">
        <MapContainer center={[20.6, 78.9]} zoom={5} className="h-full w-full">
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Clicker onPick={onChange} />
          <Fly target={target} />
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              icon={pin}
              draggable
              eventHandlers={{
                dragend(e) {
                  const ll = e.target.getLatLng();
                  onChange({ lat: ll.lat, lng: ll.lng });
                },
              }}
            />
          )}
        </MapContainer>
      </div>
      {value && (
        <p className="text-sm">
          Pin set at {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
        </p>
      )}
    </div>
  );
}