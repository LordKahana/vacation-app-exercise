import { z } from "zod";
import { today } from "../dates";
import { getBalance, getRequestCost, previewBalance } from "../services/balance";
import { getRequestId } from "./getRequestId";
import { readQuery } from "./readInput";
import { requireRole } from "./requireRole";
import type { Handler } from "./types";

const balanceQuery = z.object({
  year: z
    .string()
    .regex(/^\d{4}$/, "Year must have four digits")
    .optional(),
});

const previewQuery = z.object({
  startDate: z.iso.date("startDate is required, as YYYY-MM-DD"),
  endDate: z.iso.date("endDate is required, as YYYY-MM-DD"),
  editedRequestId: z.coerce.number().optional(),
});

export const getMyBalance: Handler = async (request, user) => {
  requireRole(user, "requester");
  const { year = today().slice(0, 4) } = readQuery(request, balanceQuery);
  return getBalance(user, year);
};

export const getBalancePreview: Handler = async (request, user) => {
  requireRole(user, "requester");
  const { editedRequestId, ...dates } = readQuery(request, previewQuery);
  return previewBalance(user, dates, editedRequestId);
};

export const getCostOfRequest: Handler = async (request, user) => {
  requireRole(user, "validator");
  return getRequestCost(getRequestId(request));
};
