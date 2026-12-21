import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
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
