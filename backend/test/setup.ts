// Runs before each test file: connects to the test database and creates its tables.
import { buildCommonEvent } from "commoneventframework";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { database } from "../src/database";

// The framework looks for root.yaml next to the running script, which is Vitest here, so load it explicitly.
buildCommonEvent({ path: "/health", body: {} }, "src/root.yaml");

beforeAll(async () => {
  await database.initialize();
  await database.runMigrations();
});

beforeEach(() => database.query("TRUNCATE users RESTART IDENTITY CASCADE"));

afterAll(() => database.destroy());
