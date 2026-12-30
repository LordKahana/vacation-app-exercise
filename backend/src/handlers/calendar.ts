import { z } from "zod";
import { listTeamVacations } from "../services/calendar";
import { readQuery } from "./readInput";
import type { Handler } from "./types";

const calendarQuery = z.object({
  from: z.iso.date("from is required, as YYYY-MM-DD"),
  to: z.iso.date("to is required, as YYYY-MM-DD"),
});

export const getCalendar: Handler = async (request) => {
  const { from, to } = readQuery(request, calendarQuery);
  return listTeamVacations(from, to);
};
