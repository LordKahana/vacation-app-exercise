// The rules for vacation requests.
import { QueryFailedError, type EntityManager } from "typeorm";
import { ApiError } from "../ApiError";
import { database } from "../database";
import { addDays, countWorkingDays, today, withWorkingDays } from "../dates";
import { RequestEvent } from "../entities/RequestEvent";
import { User } from "../entities/User";
import { VacationRequest, type RequestStatus } from "../entities/VacationRequest";
import { notifyRequester, notifyValidators } from "./notifications";

const PAGE_SIZE = 10;

export type VacationDates = { startDate: string; endDate: string };
type RequestDetails = VacationDates & { reason?: string };
type RequestFilters = { status?: RequestStatus; userId?: number; page: number };

// --- Viewing ---

export async function listOwnRequests(userId: number) {
  const requests = await database.getRepository(VacationRequest).find({ where: { userId }, order: { startDate: "DESC" } });
  return requests.map(withWorkingDays);
}

/** Returns one page of everyone's requests, newest first, and how many there are in total. */
export async function listRequests({ page, ...filters }: RequestFilters) {
  const [requests, total] = await database.getRepository(VacationRequest).findAndCount({
    where: filters,
    relations: { user: true },
    order: { id: "DESC" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });
  return { requests: requests.map(withWorkingDays), total, pageSize: PAGE_SIZE };
}

/** Returns a request with its owner and its history. */
export async function getRequestDetails(id: number, viewer: User) {
  const request = await database.getRepository(VacationRequest).findOne({ where: { id }, relations: { user: true } });
  if (!request) throw new ApiError(404, "Request not found");

  const canView = request.userId === viewer.id || viewer.role === "validator";
  if (!canView) throw new ApiError(403, "You can only view your own requests");

  const events = await database.getRepository(RequestEvent).find({
    where: { requestId: id },
    relations: { actor: true },
    order: { id: "ASC" },
  });
  return { ...withWorkingDays(request), events };
}

// --- Changing. Each change runs in a transaction: either everything in it is saved, or nothing is. ---

export async function createRequest(userId: number, details: RequestDetails) {
  checkDates(details);

  return database.transaction(async (manager) => {
    const request = await saveDates(manager, { userId, ...details });
    await manager.save(RequestEvent, { requestId: request.id, actorId: userId, action: "created" });
    await notifyValidators(manager, request);
    return request;
  });
}

export async function editRequest(id: number, userId: number, details: RequestDetails) {
  checkDates(details);

  return database.transaction(async (manager) => {
    const request = await lockRequest(manager, id);
    checkOwner(request, userId);
    checkPending(request);

    const edited = await saveDates(manager, { ...request, ...details });
    await manager.save(RequestEvent, { requestId: id, actorId: userId, action: "edited" });
    return edited;
  });
}

export async function cancelRequest(id: number, userId: number) {
  return database.transaction(async (manager) => {
    const request = await lockRequest(manager, id);
    checkOwner(request, userId);
    return closeRequest(manager, request, userId, { status: "cancelled" });
  });
}

export async function approveRequest(id: number, validatorId: number) {
  return decideRequest(id, validatorId, { status: "approved" });
}

export async function rejectRequest(id: number, validatorId: number, rejectionComment: string) {
  if (!rejectionComment) throw new ApiError(400, "Please explain why you are rejecting this request");
  return decideRequest(id, validatorId, { status: "rejected", rejectionComment });
}

// --- The rules and steps shared by the functions above ---

export function checkDates({ startDate, endDate }: VacationDates) {
  // Dates written as YYYY-MM-DD sort correctly as plain text.
  if (startDate < today()) throw new ApiError(400, "A vacation can't start in the past");
  if (endDate < startDate) throw new ApiError(400, "The end date can't be before the start date");
  if (endDate > addDays(startDate, 365)) throw new ApiError(400, "A vacation can't be longer than a year");
  if (countWorkingDays(startDate, endDate) === 0) throw new ApiError(400, "These days are already free, they are all weekend days");
}

function checkOwner(request: VacationRequest, userId: number) {
  if (request.userId !== userId) throw new ApiError(403, "You can only change your own requests");
}

function checkPending(request: VacationRequest) {
  if (request.status !== "pending") throw new ApiError(409, `This request is already ${request.status}`);
}

/** Loads a request and holds it until the transaction ends, so it can't be edited and approved at the same moment. */
async function lockRequest(manager: EntityManager, id: number) {
  const request = await manager.findOne(VacationRequest, { where: { id }, lock: { mode: "pessimistic_write" } });
  if (!request) throw new ApiError(404, "Request not found");
  return request;
}

type Closing = { status: Exclude<RequestStatus, "pending">; rejectionComment?: string };

async function decideRequest(id: number, validatorId: number, decision: Closing) {
  return database.transaction(async (manager) => {
    const request = await lockRequest(manager, id);
    const decided = await closeRequest(manager, request, validatorId, decision);
    await notifyRequester(manager, decided);
    return decided;
  });
}

/** Gives a pending request its final status and records who did it. */
async function closeRequest(manager: EntityManager, request: VacationRequest, actorId: number, closing: Closing) {
  checkPending(request);
  await manager.save(RequestEvent, { requestId: request.id, actorId, action: closing.status });
  return manager.save(VacationRequest, { ...request, ...closing });
}

/** PostgreSQL refuses overlapping dates (see VacationRequest.ts). This turns its error into a clear message. */
async function saveDates(manager: EntityManager, request: Partial<VacationRequest>) {
  // Locking the user's row makes their requests take turns. Without it, overlapping ones sent together block each other.
  await manager.findOne(User, { where: { id: request.userId }, lock: { mode: "pessimistic_write" } });
  try {
    return await manager.save(VacationRequest, request);
  } catch (error) {
    const isOverlap = error instanceof QueryFailedError && error.driverError.constraint === "no_overlapping_requests";
    if (isOverlap) throw new ApiError(409, "You already have a request that includes some of these dates");
    throw error;
  }
}
