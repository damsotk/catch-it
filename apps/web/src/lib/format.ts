export function formatDuration(sec: number) {
  const totalMin = Math.round(sec / 60);
  if (totalMin < 60) return `${totalMin} min`;

  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatClock(sec: number) {
  const totalMin = Math.floor(sec / 60);
  const minOfDay = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(minOfDay / 60);
  const m = minOfDay % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
