// How dates and numbers of days are written, everywhere in the app.
import type { VacationDates } from "@/types";

// Plain dates are read as UTC, so they are shown as UTC too. Otherwise some time zones would show the day before.
const dayFormat = new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: string) {
  return dayFormat.format(new Date(date));
}

const rangeFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const titleFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });

/** For example "Jan 4 – 8, 2027", or one date for a one-day vacation. */
export function formatDates({ startDate, endDate }: VacationDates) {
  return rangeFormat.formatRange(new Date(startDate), new Date(endDate));
}

/** The same with the whole month, for page titles: "January 4 – 8, 2027". */
export function formatDatesTitle({ startDate, endDate }: VacationDates) {
  return titleFormat.formatRange(new Date(startDate), new Date(endDate));
}

export function countDays(count: number) {
  return count === 1 ? "1 day" : `${count} days`;
}

/** For example "January 2027". */
export function formatMonth(date: string) {
  return new Date(date).toLocaleDateString("en", { month: "long", year: "numeric", timeZone: "UTC" });
}

/** A moment in the user's own time zone, for example "Jan 4, 2027, 2:30 PM". */
export function formatTime(moment: string) {
  return new Date(moment).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" });
}
