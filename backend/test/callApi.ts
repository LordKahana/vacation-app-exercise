import { handler } from "../src/index";

/** Sends a request through the real entry point, without a network. */
export async function callApi(method: string, path: string, { body, token }: { body?: object; token?: string } = {}) {
  const response = await handler({
    version: "commonEvent",
    method,
    path,
    body: body ? JSON.stringify(body) : null,
    pathParameters: {},
    queryStringParameters: {},
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: response.statusCode, body: JSON.parse(response.body) };
}
