import { expect, test } from "vitest";
import { callApi } from "./callApi";

test("an unknown route returns 404", async () => {
  expect((await callApi("GET", "/nope")).status).toBe(404);
});
