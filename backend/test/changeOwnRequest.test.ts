// Editing and cancelling: only my own requests, and only while they are pending.
import { beforeEach, expect, test } from "vitest";
import { addDays, today } from "../src/dates";
import type { User } from "../src/entities/User";
import { createToken } from "../src/services/auth";
import { approveRequest, createRequest, getRequestDetails } from "../src/services/requests";
import { callApi } from "./callApi";
import { saveUser } from "./saveUser";

const JANUARY = { startDate: "2090-01-01", endDate: "2090-01-05" };
const MARCH = { startDate: "2090-03-01", endDate: "2090-03-05" };

let emma: User;
let sofia: User;
let requestId: number;

beforeEach(async () => {
  emma = await saveUser("Emma");
  sofia = await saveUser("Sofia", "validator");
  requestId = (await createRequest(emma.id, { ...JANUARY, reason: "Rest" })).id;
});

const edit = (body: object, user = emma) =>
  callApi("PUT", `/requests/${requestId}`, { body, token: createToken(user.id) });
const cancel = (user = emma) => callApi("POST", `/requests/${requestId}/cancel`, { token: createToken(user.id) });

const history = async () => (await getRequestDetails(requestId, emma)).events.map(({ action }) => action);

test("the owner can edit a pending request", async () => {
  const { status, body } = await edit({ ...MARCH, reason: "Ski trip" });
  expect(status).toBe(200);
  expect(body).toMatchObject({ id: requestId, ...MARCH, reason: "Ski trip", status: "pending" });
  expect(await history()).toEqual(["created", "edited"]);
});

test("new dates may overlap the old dates of the same request", async () => {
  expect((await edit({ startDate: "2090-01-03", endDate: "2090-01-08" })).status).toBe(200);
});

test("an edit follows the same date rules as a new request", async () => {
  await createRequest(emma.id, MARCH);
  expect((await edit(MARCH)).status).toBe(409);
  expect((await edit({ startDate: addDays(today(), -1), endDate: today() })).status).toBe(400);
  expect((await edit({ startDate: "2090-01-05", endDate: "2090-01-01" })).status).toBe(400);
  expect(await history()).toEqual(["created"]);
});

test("the owner can cancel a pending request, which frees its dates", async () => {
  expect((await cancel()).body.status).toBe("cancelled");
  expect(await history()).toEqual(["created", "cancelled"]);
  await createRequest(emma.id, JANUARY);
});

test("nobody else can edit or cancel my request", async () => {
  for (const user of [await saveUser("Liam"), sofia]) {
    expect((await edit(MARCH, user)).status).toBe(403);
    expect((await cancel(user)).status).toBe(403);
  }
});

test("an approved request can't be edited or cancelled", async () => {
  await approveRequest(requestId, sofia.id);
  const refused = { status: 409, body: { error: "This request is already approved" } };
  expect(await edit(MARCH)).toEqual(refused);
  expect(await cancel()).toEqual(refused);
});
