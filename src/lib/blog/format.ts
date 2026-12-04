const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parts(date: string) {
  const d = new Date(date);
  return { day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()]!, year: d.getUTCFullYear() };
}

/** `Nov 23, 2026` (English month names in both languages, as before). */
export function formatLongDate(date: string): string {
  const { day, month, year } = parts(date);
  return `${month} ${String(day).padStart(2, '0')}, ${year}`;
}

/** Date tile pieces: `23` over `Nov 26`. */
export function dateTile(date: string): { day: string; monthYear: string } {
  const { day, month, year } = parts(date);
  return { day: String(day).padStart(2, '0'), monthYear: `${month} ${String(year).slice(2)}` };
}

/** `max(1, ceil(minutes))`, used for the short `N min` labels and share images. */
export function shortMinutes(minutes: number): number {
  return Math.max(1, Math.ceil(minutes));
}
