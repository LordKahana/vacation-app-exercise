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
