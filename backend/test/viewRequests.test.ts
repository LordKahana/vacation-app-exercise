import { beforeEach, expect, test } from "vitest";
import type { User } from "../src/entities/User";
import { createToken } from "../src/services/auth";
import { createRequest } from "../src/services/requests";
import { callApi } from "./callApi";
import { saveUser } from "./saveUser";

let emma: User;
let liam: User;
let sofia: User;

beforeEach(async () => {
  emma = await saveUser("Emma");
  liam = await saveUser("Liam");
  sofia = await saveUser("Sofia", "validator");
});

const get = (path: string, user: User) => callApi("GET", path, { token: createToken(user.id) });

test("my list has only my requests, latest vacation first", async () => {
  await createRequest(emma.id, { startDate: "2090-01-01", endDate: "2090-01-05" });
  await createRequest(emma.id, { startDate: "2090-06-01", endDate: "2090-06-05" });
  await createRequest(liam.id, { startDate: "2090-03-01", endDate: "2090-03-05" });

  const { body } = await get("/requests/mine", emma);
  expect(body.map(({ startDate }: { startDate: string }) => startDate)).toEqual(["2090-06-01", "2090-01-01"]);
});

test("the owner and a validator see the details with the history", async () => {
  const { id } = await createRequest(emma.id, { startDate: "2090-01-01", endDate: "2090-01-05" });

  for (const viewer of [emma, sofia]) {
    const { status, body } = await get(`/requests/${id}`, viewer);
    expect(status).toBe(200);
    expect(body).toMatchObject({ id, user: { name: "Emma" }, events: [{ action: "created", actor: { name: "Emma" } }] });
  }
});

test("another requester can't see my request", async () => {
  const { id } = await createRequest(emma.id, { startDate: "2090-01-01", endDate: "2090-01-05" });
  expect((await get(`/requests/${id}`, liam)).status).toBe(403);
});

test("a request that doesn't exist returns 404", async () => {
  for (const id of ["999", "abc", "99999999999"]) {
    expect((await get(`/requests/${id}`, emma)).status).toBe(404);
  }
});
