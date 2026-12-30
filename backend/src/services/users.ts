import { database } from "../database";
import { User } from "../entities/User";

export function listRequesters() {
  return database.getRepository(User).find({
    where: { role: "requester" },
    select: { id: true, name: true },
    order: { name: "ASC" },
  });
}
