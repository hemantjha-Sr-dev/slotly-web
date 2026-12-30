import "dotenv/config";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Generous timeouts: the tests talk to a remote database.
  test: { include: ["tests/**/*.test.ts"], testTimeout: 30_000, hookTimeout: 60_000 },
});
