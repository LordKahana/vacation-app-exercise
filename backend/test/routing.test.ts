import { expect, test } from "vitest";
import { callApi } from "./callApi";

test("the health route answers", async () => {
  expect(await callApi("GET", "/health")).toEqual({ status: 200, body: { status: "ok" } });
});

test("an unknown route returns 404", async () => {
  expect((await callApi("GET", "/nope")).status).toBe(404);
});
