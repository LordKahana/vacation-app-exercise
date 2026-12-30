import { z } from "zod";
import { today } from "../dates";
import { getBalance } from "../services/balance";
import { readQuery } from "./readInput";
import { requireRole } from "./requireRole";
import type { Handler } from "./types";

const balanceQuery = z.object({
  year: z
    .string()
    .regex(/^\d{4}$/, "Year must have four digits")
    .optional(),
});

export const getMyBalance: Handler = async (request, user) => {
  requireRole(user, "requester");
  const { year = today().slice(0, 4) } = readQuery(request, balanceQuery);
  return getBalance(user, year);
};
