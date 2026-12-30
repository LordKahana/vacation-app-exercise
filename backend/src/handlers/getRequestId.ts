import type { CommonEvent } from "commoneventframework/dist/types/commonEvent";
import { z } from "zod";
import { ApiError } from "../ApiError";

const idInPath = z.coerce.number().pipe(z.int32().positive());

/** Returns the id from a path such as /requests/7. */
export function getRequestId(request: CommonEvent) {
  const result = idInPath.safeParse(request.pathParameters?.id);
  if (!result.success) throw new ApiError(404, "Request not found");
  return result.data;
}
