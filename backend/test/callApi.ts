import { handler } from "../src/index";

/** Sends a request through the real entry point, without a network. */
export async function callApi(method: string, path: string, { body, token }: { body?: object; token?: string } = {}) {
  const { pathname, searchParams } = new URL(path, "http://localhost");
  const response = await handler({
    version: "commonEvent",
    method,
    path: pathname,
    body: body ? JSON.stringify(body) : null,
    pathParameters: {},
    queryStringParameters: Object.fromEntries(searchParams),
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: response.statusCode, body: JSON.parse(response.body) };
}
