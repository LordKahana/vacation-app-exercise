import { z } from "zod";
import {
  approveRequest,
  cancelRequest,
  createRequest,
  editRequest,
  getRequestDetails,
  listOwnRequests,
  listRequests,
  rejectRequest,
} from "../services/requests";
import { getRequestId } from "./getRequestId";
import { readBody, readQuery } from "./readInput";
import { requireRole } from "./requireRole";
import type { Handler } from "./types";

const requestBody = z.object({
  startDate: z.iso.date("Start date is required, as YYYY-MM-DD"),
  endDate: z.iso.date("End date is required, as YYYY-MM-DD"),
  reason: z.string().trim().max(500, "Reason can't be longer than 500 characters").default(""),
});

const rejectBody = z.object({ comment: z.string().trim().default("") });

const listQuery = z.object({
  status: z.enum(["pending", "approved", "rejected", "cancelled"]).optional(),
  userId: z.coerce.number().pipe(z.int32()).optional(),
  page: z.coerce.number().pipe(z.int32().positive()).default(1),
});

export const getRequest: Handler = async (request, user) => getRequestDetails(getRequestId(request), user);

// --- Requester ---

export const getMyRequests: Handler = async (_request, user) => {
  requireRole(user, "requester");
  return listOwnRequests(user.id);
};

export const postRequest: Handler = async (request, user) => {
  requireRole(user, "requester");
  return createRequest(user.id, readBody(request, requestBody));
};

export const putRequest: Handler = async (request, user) =>
  editRequest(getRequestId(request), user.id, readBody(request, requestBody));

export const postCancel: Handler = async (request, user) => cancelRequest(getRequestId(request), user.id);

// --- Validator ---

export const getRequests: Handler = async (request, user) => {
  requireRole(user, "validator");
  return listRequests(readQuery(request, listQuery));
};

export const postApprove: Handler = async (request, user) => {
  requireRole(user, "validator");
  return approveRequest(getRequestId(request), user.id);
};

export const postReject: Handler = async (request, user) => {
  requireRole(user, "validator");
  return rejectRequest(getRequestId(request), user.id, readBody(request, rejectBody).comment);
};
