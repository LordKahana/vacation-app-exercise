// Helpers for plain "YYYY-MM-DD" dates.

/** Today's date in the company's time zone. */
export function today() {
  // Swedish is the locale that writes dates as YYYY-MM-DD.
  return new Date().toLocaleDateString("sv-SE", { timeZone: process.env.COMPANY_TIME_ZONE });
}

export function addDays(date: string, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** Counts the days from start to end, both included, without the weekend. */
export function countWorkingDays(startDate: string, endDate: string) {
  const weekend = (process.env.WEEKEND_DAYS ?? "0,6").split(",").map(Number);
  let count = 0;
  for (let date = startDate; date <= endDate; date = addDays(date, 1)) {
    if (!weekend.includes(new Date(date).getUTCDay())) count++;
  }
  return count;
}

/** Adds how many working days a vacation takes. */
export function withWorkingDays<Vacation extends { startDate: string; endDate: string }>(vacation: Vacation) {
  return { ...vacation, workingDays: countWorkingDays(vacation.startDate, vacation.endDate) };
}
