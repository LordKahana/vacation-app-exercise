// Entry point: every request to the API goes through `handler`.
import { buildCommonEvent, getRouteConfig, resolveHandlerRef, Response, startDevServer } from "commoneventframework";
import type { CommonEvent, LambdaEvent } from "commoneventframework/dist/types/commonEvent";
import { ApiError } from "./ApiError";
import { database } from "./database";
import "./generated/HandlerRegistry"; // connects the names in root.yaml to our functions
import type { Handler } from "./handlers/types";

export async function handler(event: LambdaEvent) {
  try {
    const request = buildCommonEvent(event);
    return await runRoute(request);
  } catch (error) {
    if (error instanceof ApiError) return new Response(error.status, { error: error.message });
    console.error(error);
    return new Response(500, { error: "Something went wrong" });
  }
}

async function runRoute(request: CommonEvent) {
  const route = getRouteConfig(request);
  if (!route?.handler) return new Response(404, { error: "Route not found" });

  const routeHandler = resolveHandlerRef(route.handler) as Handler;
  const result = await routeHandler(request);

  // The framework's own routes, such as /doc, already return a full response.
  if ("statusCode" in result) return result as Response;
  return new Response(200, result);
}

// Tests import this file too, and they must not start a server.
if (process.argv.includes("--local")) {
  database.initialize().then(() => startDevServer(handler));
}
