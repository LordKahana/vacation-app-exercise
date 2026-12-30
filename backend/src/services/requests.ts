// The rules for vacation requests.
import { QueryFailedError, type EntityManager } from "typeorm";
import { ApiError } from "../ApiError";
import { database } from "../database";
import { today } from "../dates";
import { RequestEvent } from "../entities/RequestEvent";
import { User } from "../entities/User";
import { VacationRequest } from "../entities/VacationRequest";

type RequestDetails = { startDate: string; endDate: string; reason?: string };

export async function createRequest(userId: number, details: RequestDetails) {
  checkDates(details);

  // In a transaction, either both rows are saved or neither is.
  return database.transaction(async (manager) => {
    const request = await saveRequest(manager, { userId, ...details });
    await manager.save(RequestEvent, { requestId: request.id, actorId: userId, action: "created" });
    return request;
  });
}

export function listOwnRequests(userId: number) {
  return database.getRepository(VacationRequest).find({ where: { userId }, order: { startDate: "DESC" } });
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
  return { ...request, events };
}

function checkDates({ startDate, endDate }: RequestDetails) {
  // Dates written as YYYY-MM-DD sort correctly as plain text.
  if (startDate < today()) throw new ApiError(400, "A vacation can't start in the past");
  if (endDate < startDate) throw new ApiError(400, "The end date can't be before the start date");
}

/** PostgreSQL refuses overlapping dates (see VacationRequest.ts). This turns its error into a clear message. */
async function saveRequest(manager: EntityManager, request: Partial<VacationRequest>) {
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
