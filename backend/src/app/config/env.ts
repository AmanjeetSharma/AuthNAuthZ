
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),

    PORT: z.coerce.number().int().positive().default(5000),

    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

    LOG_LEVEL: z
        .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
        .default("info"),

    CLIENT_ORIGIN: z.url().default("http://localhost:5173"),

    REDIS_URL: z.url().refine((value) => value.startsWith("redis://") || value.startsWith("rediss://"), "Invalid Redis connection URL"),
});

export const env = envSchema.parse(process.env);
