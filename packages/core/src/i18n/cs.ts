import type { Messages } from "./en";

function stops(count: number) {
  if (count === 1) return "1 zastávka";
  return count >= 2 && count <= 4 ? `${count} zastávky` : `${count} zastávek`;
}

export const cs: Messages = {
  locale: "cs-CZ",

  settings: "Nastavení",
  openSettings: "Otevřít nastavení",
  closeSettings: "Zavřít nastavení",
  language: "Jazyk",

  from: "Odkud",
  to: "Kam",
  myLocation: "Moje poloha",
  findOnMap: "Najít na mapě",
  savedRoutes: "Uložené trasy",
  swap: "Prohodit start a cíl",
  findRoute: "Najít spojení",
  searching: "Hledám…",
  searchingRoutes: "Hledání spojení",
  chooseFromList:
    "Vyberte zastávku ze seznamu, ať přesně víme, kterou myslíte.",

  whereTo: "Kam jedete?",
  expandSearch: "Otevřít vyhledávání",
  closeSearch: "Zavřít vyhledávání",
  resizePanel: "Změnit velikost panelu",
  editSearch: (origin, destination, time) =>
    `Upravit hledání: ${origin} – ${destination}, ${time}`,

  whenToTravel: "Kdy chcete jet",
  modes: { now: "Teď", depart: "Odjezd", arrive: "Příjezd" },
  date: "Datum",
  time: "Čas",
  leaveNow: "Odjezd teď",
  chooseTime: "Vyberte čas",
  leaveAt: (day, time) => `Odjezd ${day}, ${time}`,
  arriveAt: (day, time) => `Příjezd ${day}, ${time}`,
  today: "dnes",
  tomorrow: "zítra",

  duration: (hours, minutes) => {
    if (hours === 0) return `${minutes} min`;
    return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
  },
  departed: "Odjelo",
  now: "teď",
  inTime: (time) => `za ${time}`,
  leave: (when) => `Vyjděte ${when}`,

  connections: (count) => `${count} spojení`,
  fastest: "Nejrychlejší",
  showEarlier: "Zobrazit dřívější",
  showLater: "Zobrazit pozdější",
  addFavorite: "Přidat do oblíbených",
  removeFavorite: "Odebrat z oblíbených",
  share: "Sdílet spojení",
  linkCopied: "Odkaz zkopírován",
  copyLink: "Zkopírujte odkaz:",

  walk: "Pěšky",
  walkTo: (stop) => `Pěšky na zastávku ${stop}`,
  walkToMyLocation: "Pěšky do cíle",
  changeHere: "Přestupte zde",
  stops,
  towards: (headsign) => `směr ${headsign}`,
  getOffAt: "Vystupte:",

  fromHere: "Odsud",
  toHere: "Sem",
  metroEntrance: "Vstup do metra",
  stepFree: "bezbariérový",
  pickOrigin: "Klepněte na výchozí zastávku",
  pickDestination: "Klepněte na cílovou zastávku",
  cancel: "Zrušit",

  problems: {
    failed: "Na naší straně se něco pokazilo. Zkuste to za chvíli znovu.",
    offline: "Server není dostupný. Zkontrolujte připojení a zkuste to znovu.",
    locationBlocked:
      "Přístup k poloze je zakázaný. Povolte ho v nastavení prohlížeče, nebo vyberte zastávku.",
    locationNotFound:
      "Polohu se nepodařilo zjistit. Zkuste to znovu, nebo vyberte zastávku.",
    locationUnsupported: "Tento prohlížeč neumí sdílet polohu.",
    missingPlaces: "Vyberte, odkud a kam chcete jet.",
    invalidTime: "Čas se nepodařilo přečíst. Vyberte ho znovu.",
    invalidDate: "Datum se nepodařilo přečíst. Vyberte ho znovu.",
    dateNotCovered:
      "Pro toto datum nemáme jízdní řád. Vyberte dřívější nebo pozdější.",
    timetableExpired:
      "Jízdní řád je zastaralý a právě se aktualizuje. Zkuste to později.",
    noStopsNearby:
      "V docházkové vzdálenosti od vás není žádná zastávka. Vyberte ji ručně.",
    samePlace:
      "Už jste na místě: start a cíl jsou stejné. Jeden z nich změňte.",
  },
  unknownStop: (name) =>
    `Zastávku „${name}“ neznáme. Vyberte některou z nabídky.`,
  walkInstead: (minutes) => `Pěšky tam budete rychleji: asi za ${minutes} min.`,
  noConnection: (origin, destination) =>
    `Na trase ${origin} – ${destination} v tuto dobu nic nejede. Zkuste jiný čas nebo zastávku poblíž.`,
};
