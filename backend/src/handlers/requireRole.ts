import { ApiError } from "../ApiError";
import type { Role, User } from "../entities/User";

export function requireRole(user: User, role: Role) {
  if (user.role !== role) throw new ApiError(403, `Only a ${role} can do this`);
}
