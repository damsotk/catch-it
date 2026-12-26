export const en = {
  locale: "en-GB",

  settings: "Settings",
  openSettings: "Open settings",
  closeSettings: "Close settings",
  language: "Language",

  from: "From",
  to: "To",
  myLocation: "My location",
  findOnMap: "Find on map",
  savedRoutes: "Saved routes",
  swap: "Swap start and destination",
  findRoute: "Find a route",
  searching: "Searching…",
  searchingRoutes: "Searching for routes",
  chooseFromList:
    "Choose a stop from the list, so we know exactly where you mean.",

  whereTo: "Where to?",
  expandSearch: "Expand route search",
  closeSearch: "Close route search",
  resizePanel: "Resize panel",
  editSearch: (origin: string, destination: string, time: string) =>
    `Edit search: ${origin} to ${destination}, ${time}`,

  whenToTravel: "When to travel",
  modes: { now: "Now", depart: "Depart", arrive: "Arrive" },
  date: "Date",
  time: "Time",
  leaveNow: "Leave now",
  chooseTime: "Choose a time",
  leaveAt: (day: string, time: string) => `Leave ${day}, ${time}`,
  arriveAt: (day: string, time: string) => `Arrive ${day}, ${time}`,
  today: "today",
  tomorrow: "tomorrow",

  duration: (hours: number, minutes: number) => {
    if (hours === 0) return `${minutes} min`;
    return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
  },
  departed: "Departed",
  now: "now",
  inTime: (time: string) => `in ${time}`,
  leave: (when: string) => `Leave ${when}`,

  connections: (count: number) =>
    count === 1 ? "1 connection" : `${count} connections`,
  fastest: "Fastest",
  showEarlier: "Show earlier",
  showLater: "Show later",
  addFavorite: "Add to favorites",
  removeFavorite: "Remove from favorites",
  share: "Share this connection",
  linkCopied: "Link copied",
  copyLink: "Copy this link:",

  walk: "Walk",
  walkTo: (stop: string) => `Walk to ${stop}`,
  walkToMyLocation: "Walk to your location",
  changeHere: "Change here",
  stops: (count: number) => (count === 1 ? "1 stop" : `${count} stops`),
  towards: (headsign: string) => `towards ${headsign}`,
  getOffAt: "Get off at",

  fromHere: "From here",
  toHere: "To here",
  metroEntrance: "Metro entrance",
  stepFree: "step-free",
  pickOrigin: "Tap the stop to start from",
  pickDestination: "Tap the stop to go to",
  cancel: "Cancel",

  problems: {
    failed: "Something went wrong on our side. Try again in a moment.",
    offline:
      "The server could not be reached. Check your connection and try again.",
    locationBlocked:
      "Location access is blocked. Allow it in the browser settings or choose a stop.",
    locationNotFound:
      "Your location could not be found. Try again or choose a stop.",
    locationUnsupported: "This browser cannot share your location.",
    missingPlaces: "Choose both where to start and where to go.",
    invalidTime: "This time could not be read. Choose it again.",
    invalidDate: "This date could not be read. Choose it again.",
    dateNotCovered:
      "The timetable does not cover this date. Choose an earlier or a later one.",
    timetableExpired:
      "The timetable is out of date and is being updated. Try again later.",
    noStopsNearby:
      "There are no stops within walking distance of your location. Choose a stop instead.",
    samePlace:
      "You are already there: the start and the destination are the same. Change one of them.",
  },
  unknownStop: (name: string) =>
    `There is no stop called "${name}". Choose one from the suggestions.`,
  walkInstead: (minutes: number) =>
    `It is quicker to walk there: about ${minutes} min.`,
  noConnection: (origin: string, destination: string) =>
    `Nothing goes from ${origin} to ${destination} around this time. Try another time or a stop nearby.`,
};

export type Messages = typeof en;
