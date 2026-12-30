import { handler } from "../src/index";

/** Sends a request through the real entry point, without a network. */
export async function callApi(method: string, path: string, body?: object) {
  const response = await handler({
    version: "commonEvent",
    method,
    path,
    body: body ? JSON.stringify(body) : null,
    pathParameters: {},
    queryStringParameters: {},
    headers: {},
  });
  return { status: response.statusCode, body: JSON.parse(response.body) };
}
