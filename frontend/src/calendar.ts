// Works out which days the team calendar shows.
import { endOfMonth, startOfMonth, startOfWeek, type CalendarDate } from "@internationalized/date";

export type CalendarView = "month" | "week";

/** Returns the weeks to show around a date, each as seven "YYYY-MM-DD" days starting on Sunday. */
export function getWeeks(view: CalendarView, date: CalendarDate) {
  const firstDay = view === "month" ? startOfMonth(date) : date;
  const lastDay = view === "month" ? endOfMonth(date) : date;

  const weeks: string[][] = [];
  let sunday = startOfWeek(firstDay, "en", "sun");
  while (sunday.compare(lastDay) <= 0) {
    weeks.push(Array.from({ length: 7 }, (_, index) => sunday.add({ days: index }).toString()));
    sunday = sunday.add({ weeks: 1 });
  }
  return weeks;
}
