export type DeviceLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  heading: number | null;
  speed: number | null;
};

export function requestPreciseLocation(): Promise<DeviceLocation> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("LOCATION_UNSUPPORTED"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : null,
          altitude: pos.coords.altitude,
          heading: pos.coords.heading,
          speed: pos.coords.speed,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) reject(new Error("LOCATION_DENIED"));
        else if (err.code === err.TIMEOUT) reject(new Error("LOCATION_TIMEOUT"));
        else reject(new Error("LOCATION_UNAVAILABLE"));
      },
      { enableHighAccuracy: true, timeout: 25000, maximumAge: 0 },
    );
  });
}

export function markLocationGranted() {
  try {
    sessionStorage.setItem("tp_location_ok", "1");
  } catch {
    /* ignore */
  }
}

export function clearLocationGranted() {
  try {
    sessionStorage.removeItem("tp_location_ok");
  } catch {
    /* ignore */
  }
}

export function hasLocationGrantedThisSession() {
  try {
    return sessionStorage.getItem("tp_location_ok") === "1";
  } catch {
    return false;
  }
}

export function isLocationDeniedError(error: unknown) {
  const msg = error instanceof Error ? error.message : String(error || "");
  return (
    msg === "LOCATION_DENIED" ||
    msg === "LOCATION_UNSUPPORTED" ||
    msg === "LOCATION_UNAVAILABLE" ||
    msg === "LOCATION_TIMEOUT"
  );
}
