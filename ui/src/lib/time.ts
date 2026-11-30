// Every date, time and duration in the app is formatted here. Components never
// call Intl, toLocaleString or a date library directly, so the look stays the
// same everywhere and switching to date-fns or Temporal later touches one file.
//
// Built on the browser's Intl: translated for every locale, time-zone aware and
// 0 KB. Reach for date-fns (+ @date-fns/tz) only once we need date arithmetic,
// e.g. "last 24h" ranges or calendars.

// Creating Intl formatters is slow, so each set of options is built once.
const dateTimeFormats = new Map<string, Intl.DateTimeFormat>();
function dateTimeFormat(options: Intl.DateTimeFormatOptions) {
  const key = JSON.stringify(options);
  let f = dateTimeFormats.get(key);
  if (!f) dateTimeFormats.set(key, (f = new Intl.DateTimeFormat(undefined, options)));
  return f;
}

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto", style: "short" });
const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** "just now", "12 min ago", "yesterday", "in 3 hr". `now` comes from `useNow()`. */
export function formatRelative(iso: string, now: number) {
  const seconds = (Date.parse(iso) - now) / 1000;
  if (Math.abs(seconds) < 60) return "just now";
  const [unit, size] = units.find(([, s]) => Math.abs(seconds) >= s)!;
  return relative.format(Math.round(seconds / size), unit);
}

export type DateTimeStyle = "full" | "medium";

/**
 * "Nov 27, 2026, 10:14 AM" in the viewer's locale and time zone.
 * Pass `timeZone` to show it in another zone, e.g. a server's for schedules.
 */
export function formatDateTime(
  iso: string,
  { style = "medium", timeZone }: { style?: DateTimeStyle; timeZone?: string } = {},
) {
  return dateTimeFormat(
    style === "full"
      ? { dateStyle: "full", timeStyle: "long", timeZone }
      : { dateStyle: "medium", timeStyle: "short", timeZone },
  ).format(new Date(iso));
}

/** "41s", "1m 12s", "2h 5m". For build steps, runs and deploys. */
export function formatDuration(seconds: number) {
  const s = Math.round(seconds);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return s % 60 ? `${m}m ${s % 60}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h}h ${m % 60}m` : `${h}h`;
}
