import type { CommonEvent } from "commoneventframework/dist/types/commonEvent";

export type Handler = (request: CommonEvent) => Promise<object>;
