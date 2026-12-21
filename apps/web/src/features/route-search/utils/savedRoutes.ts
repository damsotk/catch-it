export type SavedRoute = {
  origin: string;
  destination: string;
  favorite: boolean;
};

type Ends = Pick<SavedRoute, "origin" | "destination">;

const MAX_RECENT = 5;

export const isSameRoute = (a: Ends, b: Ends) =>
  a.origin === b.origin && a.destination === b.destination;

// Favorites come first, and only the recent ones are ever pushed out.
function arrange(routes: SavedRoute[]) {
  return [
    ...routes.filter((route) => route.favorite),
    ...routes.filter((route) => !route.favorite).slice(0, MAX_RECENT),
  ];
}

export function rememberRoute(routes: SavedRoute[], ends: Ends) {
  const known = routes.find((route) => isSameRoute(route, ends));
  if (known?.favorite) return routes;

  return arrange([
    { ...ends, favorite: false },
    ...routes.filter((route) => route !== known),
  ]);
}

export function toggleFavorite(routes: SavedRoute[], ends: Ends) {
  const known = routes.find((route) => isSameRoute(route, ends));
  return arrange([
    { ...ends, favorite: !known?.favorite },
    ...routes.filter((route) => route !== known),
  ]);
}

export function parseSavedRoutes(json: string | null): SavedRoute[] {
  try {
    const value: unknown = JSON.parse(json ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter(
      (route) =>
        typeof route?.origin === "string" &&
        typeof route?.destination === "string" &&
        typeof route?.favorite === "boolean",
    );
  } catch {
    return [];
  }
}
