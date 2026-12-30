import { listRequesters } from "../services/users";
import { requireRole } from "./requireRole";
import type { Handler } from "./types";

export const getUsers: Handler = async (_request, user) => {
  requireRole(user, "validator");
  return listRequesters();
};
