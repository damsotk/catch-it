import { MESSAGES, type Messages } from "@catch-it/core";
import { normalizeStopName } from "@/features/stops";

export const MY_LOCATION = MESSAGES.en.myLocation;

const NORMALIZED = Object.values(MESSAGES).map((t) =>
  normalizeStopName(t.myLocation),
);

export const isMyLocation = (value: string) =>
  NORMALIZED.includes(normalizeStopName(value.trim()));

export const placeLabel = (name: string, t: Messages) =>
  name === MY_LOCATION ? t.myLocation : name;
