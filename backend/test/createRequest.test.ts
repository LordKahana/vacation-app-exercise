import { beforeEach, expect, test } from "vitest";
import { database } from "../src/database";
import { addDays, today } from "../src/dates";
import { RequestEvent } from "../src/entities/RequestEvent";
import type { User } from "../src/entities/User";
import { VacationRequest } from "../src/entities/VacationRequest";
import { createToken } from "../src/services/auth";
import { callApi } from "./callApi";
import { saveUser } from "./saveUser";

let emma: User;

beforeEach(async () => {
  emma = await saveUser("Emma");
});

const inDays = (days: number) => addDays(today(), days);
const createRequest = (body: object, user = emma) => callApi("POST", "/requests", { body, token: createToken(user.id) });

test("a new request is pending and starts its history", async () => {
  const { status, body } = await createRequest({ startDate: inDays(1), endDate: inDays(3), reason: "Rest" });
  expect(status).toBe(200);
  expect(body).toMatchObject({ userId: emma.id, startDate: inDays(1), endDate: inDays(3), reason: "Rest", status: "pending" });

  const events = await database.getRepository(RequestEvent).find();
  expect(events).toMatchObject([{ requestId: body.id, actorId: emma.id, action: "created" }]);
});

test("a vacation that starts today is allowed", async () => {
  expect((await createRequest({ startDate: today(), endDate: inDays(2) })).status).toBe(200);
});

test("a one-day vacation is allowed, unless it is on a weekend", async () => {
  const [thursday, friday] = ["2090-01-05", "2090-01-06"];
  expect((await createRequest({ startDate: thursday, endDate: thursday })).status).toBe(200);
  expect((await createRequest({ startDate: friday, endDate: friday })).status).toBe(400);
});

test("a vacation in the past is refused", async () => {
  expect(await createRequest({ startDate: inDays(-1), endDate: inDays(2) })).toEqual({
    status: 400,
    body: { error: "A vacation can't start in the past" },
  });
});

test("an end date before the start date is refused", async () => {
  expect(await createRequest({ startDate: inDays(3), endDate: inDays(2) })).toEqual({
    status: 400,
    body: { error: "The end date can't be before the start date" },
  });
});

test("a vacation longer than a year is refused", async () => {
  expect((await createRequest({ startDate: inDays(1), endDate: inDays(366) })).status).toBe(200);
  expect((await createRequest({ startDate: inDays(400), endDate: inDays(766) })).status).toBe(400);
});

test("missing and impossible dates are refused", async () => {
  expect((await createRequest({ startDate: inDays(1) })).status).toBe(400);
  expect((await createRequest({ startDate: "2099-02-30", endDate: "2099-03-02" })).status).toBe(400);
});

test("dates that overlap my own request are refused, but the day after it is free", async () => {
  await createRequest({ startDate: inDays(1), endDate: inDays(5) });
  expect(await createRequest({ startDate: inDays(5), endDate: inDays(8) })).toEqual({
    status: 409,
    body: { error: "You already have a request that includes some of these dates" },
  });
  expect((await createRequest({ startDate: inDays(6), endDate: inDays(8) })).status).toBe(200);
});

test("two people can be away on the same dates", async () => {
  const dates = { startDate: inDays(1), endDate: inDays(5) };
  await createRequest(dates);
  expect((await createRequest(dates, await saveUser("Liam"))).status).toBe(200);
});

test("overlapping requests sent at the same moment: only one is saved", async () => {
  // Open the connections first, otherwise the requests arrive one by one.
  await Promise.all([1, 2, 3].map(() => database.query("SELECT pg_sleep(0.05)")));

  const dates = { startDate: inDays(1), endDate: inDays(5) };
  const answers = await Promise.all([createRequest(dates), createRequest(dates), createRequest(dates)]);
  expect(answers.map(({ status }) => status).sort()).toEqual([200, 409, 409]);
  expect(await database.getRepository(VacationRequest).count()).toBe(1);
});

test("a validator can't ask for a vacation", async () => {
  const sofia = await saveUser("Sofia", "validator");
  expect((await createRequest({ startDate: inDays(1), endDate: inDays(2) }, sofia)).status).toBe(403);
});
