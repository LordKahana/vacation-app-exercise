import type { CommonEvent } from "commoneventframework/dist/types/commonEvent";
import type { User } from "../entities/User";

/** `user` is whoever sent the request. Public routes, such as login, don't have one. */
export type Handler = (request: CommonEvent, user: User) => Promise<object>;
