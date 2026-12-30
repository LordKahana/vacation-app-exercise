import type { CommonEvent } from "commoneventframework/dist/types/commonEvent";
import type { z } from "zod";
import { ApiError } from "../ApiError";

/** Returns the request's JSON body, or refuses the request if it doesn't match the schema. */
export function readBody<Schema extends z.ZodType>(request: CommonEvent, schema: Schema) {
  const result = schema.safeParse(parseJson(request.body));
  if (!result.success) throw new ApiError(400, result.error.issues[0].message);
  return result.data;
}

function parseJson(text: string | null) {
  try {
    return JSON.parse(text ?? "");
  } catch {
    throw new ApiError(400, "The request body must be valid JSON");
  }
}
