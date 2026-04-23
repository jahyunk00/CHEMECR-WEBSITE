/** Calendar day in UTC (YYYY-MM-DD). Swap for local TZ if you prefer. */
export function utcToday(): string {
  return new Date().toISOString().slice(0, 10);
}
