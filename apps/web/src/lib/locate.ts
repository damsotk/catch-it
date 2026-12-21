import type { Coordinates } from "@catch-it/core";

const MAX_AGE_MS = 60_000;
const TIMEOUT_MS = 15_000;

function explain(error: GeolocationPositionError) {
  return error.code === error.PERMISSION_DENIED
    ? "Location access is blocked. Allow it in the browser settings or choose a stop."
    : "Your location could not be found. Try again or choose a stop.";
}

export function locate(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("This browser cannot share your location."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      (error) => reject(new Error(explain(error))),
      { enableHighAccuracy: true, maximumAge: MAX_AGE_MS, timeout: TIMEOUT_MS },
    );
  });
}
