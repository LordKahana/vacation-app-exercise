import { z } from "zod";
import { createRequest, getRequestDetails, listOwnRequests } from "../services/requests";
import { getRequestId } from "./getRequestId";
import { readBody } from "./readBody";
import { requireRole } from "./requireRole";
import type { Handler } from "./types";

const requestBody = z.object({
  startDate: z.iso.date("Start date is required, as YYYY-MM-DD"),
  endDate: z.iso.date("End date is required, as YYYY-MM-DD"),
  reason: z.string().trim().max(500, "Reason can't be longer than 500 characters").optional(),
});

export const postRequest: Handler = async (request, user) => {
  requireRole(user, "requester");
  return createRequest(user.id, readBody(request, requestBody));
};

export const getMyRequests: Handler = async (_request, user) => {
  requireRole(user, "requester");
  return listOwnRequests(user.id);
};

export const getRequest: Handler = async (request, user) => getRequestDetails(getRequestId(request), user);
