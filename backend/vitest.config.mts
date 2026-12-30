import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    setupFiles: "test/setup.ts",
    // Every test empties the tables, so never point this at the real database.
    env: { DB_NAME: "vacation_app_test", JWT_SECRET: "only-for-tests", WEEKEND_DAYS: "5,6" },
    // The test files share one database, so they run one after the other.
    fileParallelism: false,
  },
});
