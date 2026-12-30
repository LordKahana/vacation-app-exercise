import { database } from "../src/database";
import { User, type Role } from "../src/entities/User";

export function saveUser(name: string, role: Role = "requester") {
  return database.getRepository(User).save({ name, email: `${name.toLowerCase()}@test.com`, role, passwordHash: "not used here" });
}
