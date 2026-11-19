// Shared date formatting (UTC so build machines in any timezone agree).
const long = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
const short = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

export const formatDateLong = (iso: string) => long.format(new Date(iso));
/** "NOV 18" style, for mono meta rows. */
export const formatDateShort = (iso: string) => short.format(new Date(iso)).toUpperCase();
