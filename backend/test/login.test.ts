import { hash } from "bcryptjs";
import { beforeEach, expect, test } from "vitest";
import { database } from "../src/database";
import { User } from "../src/entities/User";
import { callApi } from "./callApi";

beforeEach(async () => {
  const passwordHash = await hash("correct", 4);
  await database.getRepository(User).save({ name: "Emma", email: "emma@test.com", role: "requester", passwordHash });
});

const logIn = (body: object) => callApi("POST", "/auth/login", { body });

test("the right email and password return a token and the user", async () => {
  const { status, body } = await logIn({ email: "Emma@test.com", password: "correct" });
  expect(status).toBe(200);
  expect(body.token).toBeTypeOf("string");
  expect(body.user).toMatchObject({ name: "Emma", role: "requester" });
});

test("the password hash is never sent out", async () => {
  const { body } = await logIn({ email: "emma@test.com", password: "correct" });
  expect(body.user).not.toHaveProperty("passwordHash");
});

test("a wrong password and an unknown email get the same answer", async () => {
  const refused = { status: 401, body: { error: "Wrong email or password" } };
  expect(await logIn({ email: "emma@test.com", password: "wrong" })).toEqual(refused);
  expect(await logIn({ email: "nobody@test.com", password: "correct" })).toEqual(refused);
});

test("a missing password is refused", async () => {
  expect(await logIn({ email: "emma@test.com" })).toEqual({ status: 400, body: { error: "Password is required" } });
});
