// What only a validator can do: see everyone's requests, approve and reject.
import { beforeEach, expect, test } from "vitest";
import { database } from "../src/database";
import { addDays } from "../src/dates";
import type { User } from "../src/entities/User";
import { createToken } from "../src/services/auth";
import { approveRequest, createRequest, getRequestDetails } from "../src/services/requests";
import { callApi } from "./callApi";
import { saveUser } from "./saveUser";

const JANUARY = { startDate: "2090-01-01", endDate: "2090-01-05" };

let emma: User;
let liam: User;
let sofia: User;
let requestId: number;

beforeEach(async () => {
  emma = await saveUser("Emma");
  liam = await saveUser("Liam");
  sofia = await saveUser("Sofia", "validator");
  requestId = (await createRequest(emma.id, JANUARY)).id;
});

const get = (path: string, user = sofia) => callApi("GET", path, { token: createToken(user.id) });
const approve = (user = sofia) => callApi("POST", `/requests/${requestId}/approve`, { token: createToken(user.id) });
const reject = (comment?: string, user = sofia) =>
  callApi("POST", `/requests/${requestId}/reject`, { body: { comment }, token: createToken(user.id) });

test("a validator can approve a pending request, which keeps its dates taken", async () => {
  const { status, body } = await approve();
  expect(status).toBe(200);
  expect(body.status).toBe("approved");

  const { events } = await getRequestDetails(requestId, sofia);
  expect(events).toMatchObject([{ action: "created" }, { action: "approved", actor: { name: "Sofia" } }]);
  await expect(createRequest(emma.id, JANUARY)).rejects.toThrow("You already have a request");
});

test("a validator can reject a pending request with a comment, which frees its dates", async () => {
  const { status, body } = await reject("Release week");
  expect(status).toBe(200);
  expect(body).toMatchObject({ status: "rejected", rejectionComment: "Release week" });
  await createRequest(emma.id, JANUARY);
});

test("rejecting without a comment is refused", async () => {
  const refused = { status: 400, body: { error: "Please explain why you are rejecting this request" } };
  expect(await reject()).toEqual(refused);
  expect(await reject("   ")).toEqual(refused);
});

test("a requester can't approve or reject, not even their own request", async () => {
  for (const user of [emma, liam]) {
    expect((await approve(user)).status).toBe(403);
    expect((await reject("No", user)).status).toBe(403);
  }
});

test("a decision is final", async () => {
  await approve();
  expect((await approve()).status).toBe(409);
  expect((await reject("Changed my mind")).status).toBe(409);
});

test("approving and rejecting at the same moment: only one counts", async () => {
  // Open the connections first, otherwise the requests arrive one by one.
  await Promise.all([1, 2].map(() => database.query("SELECT pg_sleep(0.05)")));

  const answers = await Promise.all([approve(), reject("No")]);
  expect(answers.map(({ status }) => status).sort()).toEqual([200, 409]);
});

test("the list shows everyone's requests, and can be filtered by status and user", async () => {
  const liams = await createRequest(liam.id, JANUARY);
  await approveRequest(liams.id, sofia.id);

  const names = async (path: string) => {
    const { body } = await get(path);
    return body.requests.map(({ user }: { user: User }) => user.name);
  };
  expect(await names("/requests")).toEqual(["Liam", "Emma"]);
  expect(await names("/requests?status=pending")).toEqual(["Emma"]);
  expect(await names(`/requests?userId=${liam.id}`)).toEqual(["Liam"]);
  expect(await names(`/requests?userId=${liam.id}&status=pending`)).toEqual([]);
});

test("the list comes in pages of ten", async () => {
  for (let week = 0; week < 11; week++) {
    const wednesday = addDays("2090-02-01", week * 7);
    await createRequest(liam.id, { startDate: wednesday, endDate: wednesday });
  }
  const first = (await get("/requests")).body;
  const second = (await get("/requests?page=2")).body;
  expect([first.requests.length, first.total, second.requests.length]).toEqual([10, 12, 2]);
});

test("an unknown status or page is refused", async () => {
  expect((await get("/requests?status=maybe")).status).toBe(400);
  expect((await get("/requests?page=0")).status).toBe(400);
});

test("requesters can't see everyone's requests or the user list", async () => {
  expect((await get("/requests", emma)).status).toBe(403);
  expect((await get("/users", emma)).status).toBe(403);
});

test("the user list has only the requesters' ids and names", async () => {
  expect((await get("/users")).body).toEqual([
    { id: emma.id, name: "Emma" },
    { id: liam.id, name: "Liam" },
  ]);
});
