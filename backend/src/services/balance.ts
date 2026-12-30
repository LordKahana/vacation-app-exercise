import { LessThanOrEqual, MoreThanOrEqual } from "typeorm";
import { database } from "../database";
import { countWorkingDays } from "../dates";
import type { User } from "../entities/User";
import { VacationRequest, type RequestStatus } from "../entities/VacationRequest";

/** Returns how many working days the user has taken, is waiting for, and has left in a year. */
export async function getBalance(user: User, year: string) {
  const firstDay = `${year}-01-01`;
  const lastDay = `${year}-12-31`;
  const requests = await database.getRepository(VacationRequest).findBy({
    userId: user.id,
    startDate: LessThanOrEqual(lastDay),
    endDate: MoreThanOrEqual(firstDay),
  });

  const countDays = (status: RequestStatus) => {
    let days = 0;
    for (const { startDate, endDate } of requests.filter((request) => request.status === status)) {
      // A vacation over New Year counts in each year only for the days inside it.
      const start = startDate < firstDay ? firstDay : startDate;
      const end = endDate > lastDay ? lastDay : endDate;
      days += countWorkingDays(start, end);
    }
    return days;
  };

  const approved = countDays("approved");
  const pending = countDays("pending");
  return { year, allowance: user.yearlyAllowance, approved, pending, left: user.yearlyAllowance - approved - pending };
}
