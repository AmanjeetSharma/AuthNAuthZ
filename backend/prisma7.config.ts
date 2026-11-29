
import "dotenv/config";
import { defineConfig } from "prisma/config";

const processEnv = (globalThis as {
  process?: { env?: Record<string, string | undefined> }
}).process?.env;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: processEnv?.["DATABASE_URL"],
  },
});
