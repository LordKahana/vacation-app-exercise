// The rules PostgreSQL itself enforces, as a safety net behind the services.
import { beforeEach, expect, test } from "vitest";
import { database } from "../src/database";
import { User } from "../src/entities/User";
import { VacationRequest, type RequestStatus } from "../src/entities/VacationRequest";

let userId: number;

beforeEach(async () => {
  const user = await database.getRepository(User).save({
    name: "Emma",
    email: "emma@test.com",
    passwordHash: "not used here",
    role: "requester",
  });
  userId = user.id;
});

const saveRequest = (startDate: string, endDate: string, status: RequestStatus = "pending") =>
  database.getRepository(VacationRequest).save({ userId, startDate, endDate, status });

test("dates come back exactly as they were saved", async () => {
  const { id } = await saveRequest("2030-03-01", "2030-03-05");
  const saved = await database.getRepository(VacationRequest).findOneByOrFail({ id });
  expect([saved.startDate, saved.endDate]).toEqual(["2030-03-01", "2030-03-05"]);
});

test("two active requests can't share a day", async () => {
  await saveRequest("2030-03-01", "2030-03-05", "approved");
  await expect(saveRequest("2030-03-05", "2030-03-08")).rejects.toThrow("no_overlapping_requests");
});

test("requests on neighbouring days are fine", async () => {
  await saveRequest("2030-03-01", "2030-03-05");
  await saveRequest("2030-03-06", "2030-03-08");
});

test("rejected and cancelled requests don't block their dates", async () => {
  await saveRequest("2030-03-01", "2030-03-05", "rejected");
  await saveRequest("2030-03-01", "2030-03-05", "cancelled");
  await saveRequest("2030-03-01", "2030-03-05");
});

test("a request can't end before it starts", async () => {
  await expect(saveRequest("2030-03-05", "2030-03-01")).rejects.toThrow();
});
