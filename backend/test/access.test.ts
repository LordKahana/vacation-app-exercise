// Who gets past the front door: every route needs a valid token, unless it is public.
import { sign } from "jsonwebtoken";
import { beforeEach, expect, test } from "vitest";
import { database } from "../src/database";
import { User } from "../src/entities/User";
import { createToken } from "../src/services/auth";
import { callApi } from "./callApi";

let emma: User;

beforeEach(async () => {
  emma = await database
    .getRepository(User)
    .save({ name: "Emma", email: "emma@test.com", role: "requester", passwordHash: "not used here" });
});

const getMe = (token?: string) => callApi("GET", "/auth/me", { token });
const refused = { status: 401, body: { error: "Please log in" } };

test("a valid token tells the API who is asking", async () => {
  const { status, body } = await getMe(createToken(emma.id));
  expect(status).toBe(200);
  expect(body).toMatchObject({ id: emma.id, name: "Emma" });
  expect(body).not.toHaveProperty("passwordHash");
});

test("no token is refused", async () => {
  expect(await getMe()).toEqual(refused);
});

test("a token signed with another secret is refused", async () => {
  expect(await getMe(sign({ userId: emma.id }, "a guessed secret"))).toEqual(refused);
});

test("an expired token is refused", async () => {
  expect(await getMe(sign({ userId: emma.id }, process.env.JWT_SECRET!, { expiresIn: "-1s" }))).toEqual(refused);
});

test("the token of a deleted user is refused", async () => {
  const token = createToken(emma.id);
  await database.getRepository(User).delete(emma.id);
  expect((await getMe(token)).status).toBe(401);
});

test("the framework's own routes need a token too", async () => {
  expect(await callApi("GET", "/context")).toEqual(refused);
  expect(await callApi("POST", "/parameter-store/reload")).toEqual(refused);
});
