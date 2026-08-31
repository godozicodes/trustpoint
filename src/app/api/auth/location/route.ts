import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/user-auth";
import { clientIp, parseLocation, persistUserLocation } from "@/lib/location-server";

export async function POST(req: NextRequest) {
  const result = await requireUser(req, { requireLocation: false });
  if ("error" in result && result.error) return result.error;
  const { user } = result;

  try {
    const body = await req.json();
    const location = parseLocation(body.location);
    if (!location) {
      return NextResponse.json({ error: "Precise location is required", code: "LOCATION_REQUIRED" }, { status: 403 });
    }

    const source = body.source === "signup" || body.source === "login" ? body.source : "session";
    const geo = await persistUserLocation({
      userId: user.id,
      location,
      source,
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({
      success: true,
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        ...geo,
      },
    });
  } catch (error) {
    console.error("Location update error:", error);
    return NextResponse.json({ error: "Could not save location" }, { status: 500 });
  }
}
