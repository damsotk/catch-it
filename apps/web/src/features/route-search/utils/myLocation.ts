import { normalizeStopName } from "@/features/stops";

// Stands for the device position wherever a stop name is expected.
export const MY_LOCATION = "My location";

const NORMALIZED = normalizeStopName(MY_LOCATION);

export const isMyLocation = (value: string) =>
  normalizeStopName(value.trim()) === NORMALIZED;

export const suggestsMyLocation = (value: string) =>
  NORMALIZED.startsWith(normalizeStopName(value.trim()));
