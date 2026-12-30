import { listNotifications, markAllAsRead } from "../services/notifications";
import type { Handler } from "./types";

export const getNotifications: Handler = async (_request, user) => listNotifications(user.id);

export const postNotificationsRead: Handler = async (_request, user) => {
  await markAllAsRead(user.id);
  return {};
};
