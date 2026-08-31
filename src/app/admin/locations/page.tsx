"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type LocatedUser = {
  id: string;
  fullName: string;
  email: string;
  country: string | null;
  lastLatitude: number;
  lastLongitude: number;
  lastAccuracyM: number | null;
  lastLocationLabel: string | null;
  lastCity: string | null;
  lastRegion: string | null;
  lastCountryGeo: string | null;
  lastLocationAt: string | null;
  lastLocationIp: string | null;
  lastLoginAt: string | null;
};

type HistoryPoint = {
  id: string;
  latitude: number;
  longitude: number;
  accuracyM: number | null;
  label: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  ip: string | null;
  source: string;
  createdAt: string;
};

function embedUrl(lat: number, lng: number) {
  const pad = 0.01;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - pad}%2C${lat - pad}%2C${lng + pad}%2C${lat + pad}&layer=mapnik&marker=${lat}%2C${lng}`;
}

function mapsUrl(lat: number, lng: number) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`;
}

export default function AdminLocationsPage() {
  const [users, setUsers] = useState<LocatedUser[]>([]);
  const [selected, setSelected] = useState<LocatedUser | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/locations")
      .then((r) => r.json())
      .then((d) => {
        const list = (d.users || []) as LocatedUser[];
        setUsers(list);
        setSelected(list[0] || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) {
      setHistory([]);
      return;
    }
    fetch(`/api/admin/locations?userId=${encodeURIComponent(selected.id)}`)
      .then((r) => r.json())
      .then((d) => setHistory(d.history || []))
      .catch(() => setHistory([]));
  }, [selected?.id]);

  return (
    <AdminShell>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">User locations</h1>
        <p className="text-sm text-slate-500">Precise GPS captured when a user logs in or signs up.</p>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading locations…</p>
      ) : users.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-8 text-sm text-slate-500">
          No precise locations yet. They appear here after a user allows location on login or signup.
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
            <div className="border-b border-slate-800 px-4 py-3 text-sm font-medium">{users.length} located users</div>
            <div className="max-h-[640px] divide-y divide-slate-800/70 overflow-auto">
              {users.map((u) => {
                const active = selected?.id === u.id;
                const place = [u.lastCity, u.lastRegion, u.lastCountryGeo].filter(Boolean).join(", ");
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelected(u)}
                    className={`block w-full px-4 py-3 text-left ${active ? "bg-blue-600/15" : "hover:bg-slate-800/60"}`}
                  >
                    <div className="font-medium">{u.fullName}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                    <div className="mt-1 text-xs text-slate-300">{place || u.lastLocationLabel || "Exact coordinates captured"}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {u.lastLatitude.toFixed(6)}, {u.lastLongitude.toFixed(6)}
                      {u.lastAccuracyM != null ? ` ±${Math.round(u.lastAccuracyM)}m` : ""}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selected && (
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
              <div className="px-4 py-3">
                <div className="font-medium">{selected.fullName}</div>
                <div className="text-xs text-slate-500">{selected.email}</div>
              </div>
              <iframe title="Selected user map" src={embedUrl(selected.lastLatitude, selected.lastLongitude)} className="h-72 w-full border-y border-slate-800" />
              <div className="grid gap-3 p-4 text-sm sm:grid-cols-2">
                <div>
                  <div className="text-xs text-slate-500">Coordinates</div>
                  <div className="font-mono">{selected.lastLatitude.toFixed(6)}, {selected.lastLongitude.toFixed(6)}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Accuracy</div>
                  <div>{selected.lastAccuracyM != null ? `${Math.round(selected.lastAccuracyM)} meters` : "—"}</div>
                </div>
                <div className="sm:col-span-2">
                  <div className="text-xs text-slate-500">Address</div>
                  <div>{selected.lastLocationLabel || "Coordinates only"}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">IP</div>
                  <div className="font-mono">{selected.lastLocationIp || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Last capture</div>
                  <div>{selected.lastLocationAt ? new Date(selected.lastLocationAt).toLocaleString() : "—"}</div>
                </div>
              </div>
              <div className="px-4 pb-4">
                <a href={mapsUrl(selected.lastLatitude, selected.lastLongitude)} target="_blank" rel="noreferrer" className="text-sm text-blue-400 hover:underline">
                  Open in OpenStreetMap
                </a>
              </div>
              <div className="border-t border-slate-800 px-4 py-3 text-sm font-medium">Login history</div>
              <div className="max-h-64 divide-y divide-slate-800/70 overflow-auto">
                {history.length === 0 && <div className="px-4 py-6 text-sm text-slate-500">No history yet</div>}
                {history.map((point) => (
                  <div key={point.id} className="px-4 py-3 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="capitalize text-slate-300">{point.source}</span>
                      <span className="text-slate-500">{new Date(point.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="mt-1 font-mono text-slate-400">{point.latitude.toFixed(6)}, {point.longitude.toFixed(6)}</div>
                    <div className="text-slate-500">{point.label || [point.city, point.country].filter(Boolean).join(", ") || "Exact coordinates"}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
