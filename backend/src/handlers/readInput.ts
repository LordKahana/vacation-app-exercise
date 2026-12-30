// Checks what the browser sent. Anything that doesn't match the schema is refused with a 400.
import type { CommonEvent } from "commoneventframework/dist/types/commonEvent";
import type { z } from "zod";
import { ApiError } from "../ApiError";

/** Returns the request's JSON body. */
export function readBody<Schema extends z.ZodType>(request: CommonEvent, schema: Schema) {
  return check(parseJson(request.body), schema);
}

/** Returns the values after the "?" in the address, such as ?status=pending&page=2. */
export function readQuery<Schema extends z.ZodType>(request: CommonEvent, schema: Schema) {
  return check(request.queryStringParameters ?? {}, schema);
}

function check<Schema extends z.ZodType>(input: unknown, schema: Schema) {
  const result = schema.safeParse(input);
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
