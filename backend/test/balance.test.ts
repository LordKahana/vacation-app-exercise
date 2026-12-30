import { beforeEach, expect, test } from "vitest";
import type { User } from "../src/entities/User";
import { createToken } from "../src/services/auth";
import { approveRequest, cancelRequest, createRequest } from "../src/services/requests";
import { callApi } from "./callApi";
import { saveUser } from "./saveUser";

let emma: User;
let sofia: User;

beforeEach(async () => {
  emma = await saveUser("Emma");
  sofia = await saveUser("Sofia", "validator");
});

const getBalance = async (year: number, user = emma) =>
  (await callApi("GET", `/balance?year=${year}`, { token: createToken(user.id) })).body;

const preview = async (query: string) =>
  (await callApi("GET", `/balance/preview?${query}`, { token: createToken(emma.id) })).body;

test("approved and pending days are taken off the allowance, cancelled ones aren't", async () => {
  const approved = await createRequest(emma.id, { startDate: "2090-01-01", endDate: "2090-01-05" });
  await approveRequest(approved.id, sofia.id);
  await createRequest(emma.id, { startDate: "2090-02-06", endDate: "2090-02-07" });
  const cancelled = await createRequest(emma.id, { startDate: "2090-03-06", endDate: "2090-03-10" });
  await cancelRequest(cancelled.id, emma.id);

  expect(await getBalance(2090)).toEqual({ year: "2090", allowance: 25, approved: 5, pending: 2, left: 18 });
});

test("a vacation over New Year is split between the two years, and its weekend doesn't count", async () => {
  // Thursday to Sunday in 2090, Monday and Tuesday in 2091.
  await createRequest(emma.id, { startDate: "2090-12-28", endDate: "2091-01-02" });
  expect((await getBalance(2090)).pending).toBe(2);
  expect((await getBalance(2091)).pending).toBe(2);
});

test("asking for more than the allowance is allowed, and shows as a negative balance", async () => {
  await createRequest(emma.id, { startDate: "2090-01-01", endDate: "2090-02-10" });
  expect((await getBalance(2090)).left).toBe(-5);
});

test("a validator has no balance", async () => {
  expect(await getBalance(2090, sofia)).toEqual({ error: "Only a requester can do this" });
});

test("the preview shows what new dates would leave in each year", async () => {
  await createRequest(emma.id, { startDate: "2090-01-01", endDate: "2090-01-05" });
  expect(await preview("startDate=2090-12-28&endDate=2091-01-02")).toEqual({
    workingDays: 4,
    years: [
      { year: "2090", left: 18 },
      { year: "2091", left: 23 },
    ],
  });
});

test("while editing, the preview replaces the old dates", async () => {
  const { id } = await createRequest(emma.id, { startDate: "2090-01-01", endDate: "2090-01-05" });
  const { years } = await preview(`startDate=2090-01-02&endDate=2090-01-03&editedRequestId=${id}`);
  expect(years).toEqual([{ year: "2090", left: 23 }]);
});

test("a validator sees what a request would leave its requester, the requester doesn't", async () => {
  await createRequest(emma.id, { startDate: "2090-01-01", endDate: "2090-01-05" });
  const { id } = await createRequest(emma.id, { startDate: "2090-02-06", endDate: "2090-02-07" });
  const getCost = (user: User) => callApi("GET", `/requests/${id}/cost`, { token: createToken(user.id) });

  expect((await getCost(sofia)).body).toEqual({ workingDays: 2, years: [{ year: "2090", left: 18 }] });
  expect((await getCost(emma)).status).toBe(403);
});
