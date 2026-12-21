export type Coordinates = {
  lat: number;
  lon: number;
};

export type RouteSearchRequest = {
  origin: string;
  destination: string;
  // Coordinates to walk from or to; the name is then only a label.
  originLocation?: Coordinates;
  destinationLocation?: Coordinates;
  // HH:MM on `date` (YYYY-MM-DD), both in Prague time. Leaves now when omitted.
  time?: string;
  date?: string;
  // Treats the time as the latest arrival instead of the earliest departure.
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
  // YYYY-MM-DD; all times are seconds since its midnight in Prague.
  date: string;
  departureTimeSec: number;
  options: RouteOption[];
};
