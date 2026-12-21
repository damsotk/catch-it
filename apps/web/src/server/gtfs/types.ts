export type GtfsStop = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  nodeId: string;
  stationId: string | null;
};

export type GtfsEntrance = {
  id: string;
  code: string;
  lat: number;
  lon: number;
  stationId: string;
};

export type EngineLeg = {
  transfer: boolean;
  routeName: string | null;
  routeColor: string | null;
  headsign: string | null;
  boardStopName: string;
  boardTime: number;
  alightStopName: string;
  alightTime: number;
  stops: GtfsStop[];
  shapeId: string | null;
  boardDist: number | null;
  alightDist: number | null;
};

export type EngineOption = {
  legs: EngineLeg[];
  departTimeSec: number;
  arriveTimeSec: number;
  durationSec: number;
  transfers: number;
  isFastest: boolean;
};
