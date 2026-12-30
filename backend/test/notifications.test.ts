import { beforeEach, expect, test } from "vitest";
import type { User } from "../src/entities/User";
import { createToken } from "../src/services/auth";
import { approveRequest, cancelRequest, createRequest, rejectRequest } from "../src/services/requests";
import { callApi } from "./callApi";
import { saveUser } from "./saveUser";

const JANUARY = { startDate: "2090-01-02", endDate: "2090-01-06" };
const MARCH = { startDate: "2090-03-06", endDate: "2090-03-10" };

let emma: User;
let sofia: User;

beforeEach(async () => {
  emma = await saveUser("Emma");
  sofia = await saveUser("Sofia", "validator");
});

const getNotifications = async (user: User) =>
  (await callApi("GET", "/notifications", { token: createToken(user.id) })).body;

test("validators hear about a new request, and the requester doesn't", async () => {
  await createRequest(emma.id, JANUARY);
  expect(await getNotifications(sofia)).toMatchObject([
    { message: "Emma asked for a vacation", readAt: null, request: JANUARY },
  ]);
  expect(await getNotifications(emma)).toEqual([]);
});

test("the requester hears about each decision, newest first", async () => {
  await approveRequest((await createRequest(emma.id, JANUARY)).id, sofia.id);
  await rejectRequest((await createRequest(emma.id, MARCH)).id, sofia.id, "No");

  const messages = (await getNotifications(emma)).map(({ message }: { message: string }) => message);
  expect(messages).toEqual(["Your vacation was rejected", "Your vacation was approved"]);
});

test("cancelling my own request doesn't notify me", async () => {
  await cancelRequest((await createRequest(emma.id, JANUARY)).id, emma.id);
  expect(await getNotifications(emma)).toEqual([]);
});

test("marking as read changes only my own notifications", async () => {
  const boris = await saveUser("Boris", "validator");
  await createRequest(emma.id, JANUARY);

  await callApi("POST", "/notifications/read", { token: createToken(sofia.id) });
  expect((await getNotifications(sofia))[0].readAt).not.toBeNull();
  expect((await getNotifications(boris))[0].readAt).toBeNull();
});
