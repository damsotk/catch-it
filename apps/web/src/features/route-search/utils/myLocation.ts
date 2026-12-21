import { normalizeStopName } from "@/features/stops";

export const MY_LOCATION = "My location";

const NORMALIZED = normalizeStopName(MY_LOCATION);

export const isMyLocation = (value: string) =>
  normalizeStopName(value.trim()) === NORMALIZED;
