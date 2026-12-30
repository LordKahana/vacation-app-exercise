import type { CommonEvent } from "commoneventframework/dist/types/commonEvent";

export type InputParser = (event: CommonEvent) => unknown;
export type Handler<Input = unknown> = (
  input: Input,
  event: CommonEvent,
) => Promise<object>;
