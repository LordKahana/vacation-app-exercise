import { In } from "typeorm";
import { database } from "../database";
import { countWorkingDays } from "../dates";
import type { User } from "../entities/User";
import { VacationRequest } from "../entities/VacationRequest";
import { checkDates, type VacationDates } from "./requests";

/** Returns how many working days the user has taken, is waiting for, and has left in a year. */
export async function getBalance(user: User, year: string) {
  const requests = await listActiveRequests(user);
  const approved = countDaysInYear(requests.filter((request) => request.status === "approved"), year);
  const pending = countDaysInYear(requests.filter((request) => request.status === "pending"), year);
  return { year, allowance: user.yearlyAllowance, approved, pending, left: user.yearlyAllowance - approved - pending };
}

/** Returns what new dates would cost, and what they would leave in each year they touch. */
export async function previewBalance(user: User, dates: VacationDates, editedRequestId?: number) {
  checkDates(dates);
  // While editing, the new dates replace the old ones.
  const others = (await listActiveRequests(user)).filter((request) => request.id !== editedRequestId);

  const years = new Set([dates.startDate.slice(0, 4), dates.endDate.slice(0, 4)]);
  return {
    workingDays: countWorkingDays(dates.startDate, dates.endDate),
    years: [...years].map((year) => ({
      year,
      left: user.yearlyAllowance - countDaysInYear([...others, dates], year),
    })),
  };
}

function listActiveRequests(user: User) {
  return database.getRepository(VacationRequest).findBy({ userId: user.id, status: In(["pending", "approved"]) });
}

function countDaysInYear(vacations: VacationDates[], year: string) {
  const firstDay = `${year}-01-01`;
  const lastDay = `${year}-12-31`;
  let days = 0;
  for (const { startDate, endDate } of vacations) {
    // A vacation over New Year counts in each year only for the days inside it. One in another year counts as 0.
    const start = startDate < firstDay ? firstDay : startDate;
    const end = endDate > lastDay ? lastDay : endDate;
    days += countWorkingDays(start, end);
  }
  return days;
}
