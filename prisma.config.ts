import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // Migrations use the direct connection. Not `env()`: generate must work without it.
  datasource: { url: process.env.DIRECT_URL },
});
