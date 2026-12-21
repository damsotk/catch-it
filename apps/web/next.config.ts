import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // The prepared timetable is read from disk at runtime, so it has to ship with
  // the API. The raw feed next to it is only needed during the build.
  outputFileTracingIncludes: {
    "/api/route-search": ["../../data/gtfs/timetable-*.bin"],
    "/api/stops": ["../../data/gtfs/stops-*.json"],
  },
  outputFileTracingExcludes: {
    "/api/route-search": ["../../data/gtfs/*.{zip,txt,json}"],
    "/api/stops": ["../../data/gtfs/*.{zip,txt,bin}"],
  },
};

export default nextConfig;
