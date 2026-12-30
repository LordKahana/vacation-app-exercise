import { IsNull, type EntityManager } from "typeorm";
import { database } from "../database";
import { Notification } from "../entities/Notification";
import { User } from "../entities/User";
import type { VacationRequest } from "../entities/VacationRequest";

const SHOWN = 20;

export function listNotifications(userId: number) {
  return database.getRepository(Notification).find({
    where: { userId },
    relations: { request: true },
    select: { id: true, message: true, readAt: true, createdAt: true, request: { id: true, startDate: true, endDate: true } },
    order: { id: "DESC" },
    take: SHOWN,
  });
}

export async function markAllAsRead(userId: number) {
  await database.getRepository(Notification).update({ userId, readAt: IsNull() }, { readAt: new Date() });
}

export async function notifyValidators(manager: EntityManager, request: VacationRequest) {
  const requester = await manager.findOneByOrFail(User, { id: request.userId });
  const validators = await manager.findBy(User, { role: "validator" });
  const message = `${requester.name} asked for a vacation`;
  await manager.save(
    Notification,
    validators.map(({ id }) => ({ userId: id, requestId: request.id, message })),
  );
}

export async function notifyRequester(manager: EntityManager, request: VacationRequest) {
  const message = `Your vacation was ${request.status}`;
  await manager.save(Notification, { userId: request.userId, requestId: request.id, message });
}
