import { In, LessThanOrEqual, MoreThanOrEqual } from "typeorm";
import { database } from "../database";
import { withWorkingDays } from "../dates";
import { VacationRequest } from "../entities/VacationRequest";

/** Returns the team's pending and approved vacations that touch the given dates. */
export async function listTeamVacations(from: string, to: string) {
  const vacations = await database.getRepository(VacationRequest).find({
    where: { status: In(["pending", "approved"]), startDate: LessThanOrEqual(to), endDate: MoreThanOrEqual(from) },
    relations: { user: true },
    // The whole team sees this, so the reason stays private.
    select: { id: true, startDate: true, endDate: true, status: true, user: { id: true, name: true } },
    order: { startDate: "ASC", id: "ASC" },
  });
  return vacations.map(withWorkingDays);
}
