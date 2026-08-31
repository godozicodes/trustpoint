import { prisma } from "./prisma";

export type LocationPayload = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  heading: number | null;
  speed: number | null;
};

function asNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

export function parseLocation(input: unknown): LocationPayload | null {
  if (!input || typeof input !== "object") return null;
  const o = input as Record<string, unknown>;
  const latitude = asNumber(o.latitude);
  const longitude = asNumber(o.longitude);
  if (latitude == null || longitude == null) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;

  return {
    latitude,
    longitude,
    accuracy: asNumber(o.accuracy),
    altitude: asNumber(o.altitude),
    heading: asNumber(o.heading),
    speed: asNumber(o.speed),
  };
}

export function clientIp(req: { headers: Headers }): string | null {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  return req.headers.get("x-real-ip") || req.headers.get("cf-connecting-ip");
}

type Geo = { label?: string; city?: string; region?: string; country?: string };

export async function reverseGeocode(latitude: number, longitude: number): Promise<Geo> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(String(latitude))}&lon=${encodeURIComponent(String(longitude))}&zoom=18&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "TrustPoint/1.0 (account-security location verification)",
      },
      cache: "no-store",
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      display_name?: string;
      address?: Record<string, string>;
    };
    const a = data.address || {};
    return {
      label: data.display_name,
      city: a.city || a.town || a.village || a.hamlet || a.municipality,
      region: a.state || a.region || a.county,
      country: a.country,
    };
  } catch {
    return {};
  }
}

export async function persistUserLocation(opts: {
  userId: string;
  location: LocationPayload;
  source: "login" | "signup" | "session";
  ip?: string | null;
  userAgent?: string | null;
}) {
  const geo = await reverseGeocode(opts.location.latitude, opts.location.longitude);
  const recordedAt = new Date();

  await prisma.$transaction([
    prisma.userLocation.create({
      data: {
        userId: opts.userId,
        latitude: opts.location.latitude,
        longitude: opts.location.longitude,
        accuracyM: opts.location.accuracy,
        altitudeM: opts.location.altitude,
        heading: opts.location.heading,
        speedMps: opts.location.speed,
        label: geo.label,
        city: geo.city,
        region: geo.region,
        country: geo.country,
        ip: opts.ip || null,
        userAgent: opts.userAgent || null,
        source: opts.source,
      },
    }),
    prisma.user.update({
      where: { id: opts.userId },
      data: {
        locationGranted: true,
        lastLatitude: opts.location.latitude,
        lastLongitude: opts.location.longitude,
        lastAccuracyM: opts.location.accuracy,
        lastAltitudeM: opts.location.altitude,
        lastLocationLabel: geo.label,
        lastCity: geo.city,
        lastRegion: geo.region,
        lastCountryGeo: geo.country,
        lastLocationAt: recordedAt,
        lastLocationIp: opts.ip || null,
      },
    }),
  ]);

  return geo;
}
