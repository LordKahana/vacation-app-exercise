import { beforeEach, expect, test } from "vitest";
import type { User } from "../src/entities/User";
import { createToken } from "../src/services/auth";
import { approveRequest, cancelRequest, createRequest, rejectRequest } from "../src/services/requests";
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

const getCalendar = (from: string, to: string, user = emma) =>
  callApi("GET", `/calendar?from=${from}&to=${to}`, { token: createToken(user.id) });

test("both roles see the whole team's pending and approved vacations", async () => {
  await createRequest(emma.id, { startDate: "2090-01-02", endDate: "2090-01-04" });
  const { id } = await createRequest(liam.id, { startDate: "2090-01-10", endDate: "2090-01-12" });
  await approveRequest(id, sofia.id);

  for (const viewer of [emma, sofia]) {
    const { body } = await getCalendar("2090-01-01", "2090-01-31", viewer);
    expect(body).toMatchObject([
      { user: { name: "Emma" }, status: "pending" },
      { user: { name: "Liam" }, status: "approved" },
    ]);
  }
});

test("rejected and cancelled requests are not on the calendar", async () => {
  const rejected = await createRequest(emma.id, { startDate: "2090-01-02", endDate: "2090-01-04" });
  await rejectRequest(rejected.id, sofia.id, "No");
  const cancelled = await createRequest(liam.id, { startDate: "2090-01-02", endDate: "2090-01-04" });
  await cancelRequest(cancelled.id, liam.id);

  expect((await getCalendar("2090-01-01", "2090-01-31")).body).toEqual([]);
});

test("only vacations that touch the date range are returned", async () => {
  await createRequest(emma.id, { startDate: "2090-01-28", endDate: "2090-02-02" });

  expect((await getCalendar("2090-01-01", "2090-01-28")).body).toHaveLength(1);
  expect((await getCalendar("2090-02-02", "2090-02-28")).body).toHaveLength(1);
  expect((await getCalendar("2090-02-03", "2090-02-28")).body).toHaveLength(0);
});

test("the reason stays private", async () => {
  await createRequest(emma.id, { startDate: "2090-01-02", endDate: "2090-01-04", reason: "Surgery" });
  expect((await getCalendar("2090-01-01", "2090-01-31", liam)).body[0]).not.toHaveProperty("reason");
});

test("the date range is required", async () => {
  expect((await callApi("GET", "/calendar", { token: createToken(emma.id) })).status).toBe(400);
});
