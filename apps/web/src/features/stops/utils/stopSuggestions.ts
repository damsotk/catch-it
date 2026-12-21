import type { StopsResult, TransitMode, TransitStopLine } from "@catch-it/core";
import { MODE_RANK } from "@/features/stops/constants/transitModes";

export type StopSuggestion = {
  name: string;
  mode: TransitMode;
  lines: TransitStopLine[];
};

export type IndexedStopName = StopSuggestion & {
  normalized: string;
  wordStarts: number[];
};

const MIN_INFIX_QUERY_LENGTH = 3;
const WORD_SEPARATOR = /[\s\-–,./()]+/g;

export function normalizeStopName(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function wordStartIndexes(name: string) {
  const starts = [0];
  for (const match of name.matchAll(WORD_SEPARATOR)) {
    starts.push(match.index + match[0].length);
  }
  return starts;
}

const lineKey = (line: TransitStopLine) => `${line.mode}-${line.name}`;

export function buildStopNameIndex(
  data: StopsResult | null,
): IndexedStopName[] {
  if (!data) return [];

  const byName = new Map<
    string,
    { mode: TransitMode; lines: Map<string, TransitStopLine> }
  >();

  for (const stop of data.stops) {
    let entry = byName.get(stop.name);
    if (!entry) {
      entry = { mode: stop.mode, lines: new Map() };
      byName.set(stop.name, entry);
    }
    if (MODE_RANK[stop.mode] > MODE_RANK[entry.mode]) entry.mode = stop.mode;
    for (const line of stop.lines) entry.lines.set(lineKey(line), line);
  }

  return [...byName].map(([name, entry]) => {
    const normalized = normalizeStopName(name);
    return {
      name,
      mode: entry.mode,
      lines: [...entry.lines.values()].sort(
        (a, b) => MODE_RANK[b.mode] - MODE_RANK[a.mode],
      ),
      normalized,
      wordStarts: wordStartIndexes(normalized),
    };
  });
}

export function findStopName(index: IndexedStopName[], value: string) {
  const needle = normalizeStopName(value.trim());
  const match =
    index.find((item) => item.name === value) ??
    index.find((item) => item.normalized === needle);
  return match?.name ?? null;
}

function matchScore(item: IndexedStopName, needle: string) {
  const index = item.normalized.indexOf(needle);
  if (index === -1) return null;
  if (index === 0) return 0;
  if (
    item.wordStarts.some((start) => item.normalized.startsWith(needle, start))
  )
    return 1;
  return needle.length >= MIN_INFIX_QUERY_LENGTH ? 2 : null;
}

export function suggestStops(
  index: IndexedStopName[],
  query: string,
  limit: number,
): StopSuggestion[] {
  const needle = normalizeStopName(query.trim());
  if (!needle) return [];

  const scored: { item: IndexedStopName; score: number }[] = [];
  for (const item of index) {
    const score = matchScore(item, needle);
    if (score !== null) scored.push({ item, score });
  }

  scored.sort(
    (a, b) =>
      a.score - b.score ||
      Number(b.item.mode === "metro") - Number(a.item.mode === "metro") ||
      b.item.lines.length - a.item.lines.length ||
      MODE_RANK[b.item.mode] - MODE_RANK[a.item.mode] ||
      a.item.name.length - b.item.name.length ||
      a.item.name.localeCompare(b.item.name, "cs"),
  );

  return scored.slice(0, limit).map(({ item }) => ({
    name: item.name,
    mode: item.mode,
    lines: item.lines,
  }));
}
