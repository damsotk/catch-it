import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // The GTFS feed is read from disk at runtime, so it has to ship with the API.
  outputFileTracingIncludes: {
    "/api/{route-search,stops}": ["../../data/gtfs/PID_GTFS.zip"],
  },
};

export default nextConfig;
