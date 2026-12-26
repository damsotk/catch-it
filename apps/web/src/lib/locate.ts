import type { Coordinates, Messages } from "@catch-it/core";

const MAX_AGE_MS = 60_000;
const TIMEOUT_MS = 15_000;

type LocateProblem = Extract<keyof Messages["problems"], `location${string}`>;

export class LocateError extends Error {
  readonly problem: { code: LocateProblem };

  constructor(code: LocateProblem) {
    super(code);
    this.name = "LocateError";
    this.problem = { code };
  }
}

export function locate(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new LocateError("locationUnsupported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      (error) =>
        reject(
          new LocateError(
            error.code === error.PERMISSION_DENIED
              ? "locationBlocked"
              : "locationNotFound",
          ),
        ),
      { enableHighAccuracy: true, maximumAge: MAX_AGE_MS, timeout: TIMEOUT_MS },
    );
  });
}
