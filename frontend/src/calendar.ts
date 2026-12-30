// Works out which days the team calendar shows.
import { endOfMonth, startOfMonth, startOfWeek, type CalendarDate } from "@internationalized/date";

export type CalendarView = "month" | "week";

/** Returns the weeks to show around a date, each as seven "YYYY-MM-DD" days starting on Monday. */
export function getWeeks(view: CalendarView, date: CalendarDate) {
  const firstDay = view === "month" ? startOfMonth(date) : date;
  const lastDay = view === "month" ? endOfMonth(date) : date;

  const weeks: string[][] = [];
  let monday = startOfWeek(firstDay, "en", "mon");
  while (monday.compare(lastDay) <= 0) {
    weeks.push(Array.from({ length: 7 }, (_, index) => monday.add({ days: index }).toString()));
    monday = monday.add({ weeks: 1 });
  }
  return weeks;
}
