import type { Messages } from "./i18n";

export type Coordinates = {
  lat: number;
  lon: number;
};

export type RouteSearchRequest = {
  origin: string;
  destination: string;
  originLocation?: Coordinates;
  destinationLocation?: Coordinates;
  time?: string;
  date?: string;
  arriveBy?: boolean;
};

export type RouteLegStop = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

export type RouteLeg = {
  transfer: boolean;
  routeName: string | null;
  routeColor: string | null;
  headsign: string | null;
  boardTime: number;
  alightTime: number;
  stops: RouteLegStop[];
  geometry: [number, number][];
  startEntrance?: string;
  endEntrance?: string;
};

export type RouteOption = {
  legs: RouteLeg[];
  departTimeSec: number;
  arriveTimeSec: number;
  durationSec: number;
  transfers: number;
  isFastest: boolean;
};

export type RouteSearchResult = {
  origin: string;
  destination: string;
  date: string;
  departureTimeSec: number;
  options: RouteOption[];
};

export type RouteSearchProblem =
  | { code: keyof Messages["problems"] }
  | { code: "unknownStop"; name: string }
  | { code: "walkInstead"; minutes: number }
  | { code: "noConnection"; origin: string; destination: string };
