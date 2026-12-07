import { prisma } from "../config/database.js";
import { redis } from "../../infrastructure/redis/redis.client.js";

type ServiceStatus = "connected" | "disconnected";

type HealthCheckResult = {
    healthy: boolean;
    services: {
        database: ServiceStatus;
        redis: ServiceStatus;
    };
    timestamp: string;
};

const checkDatabase = async (): Promise<boolean> => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        return true;
    } catch {
        return false;
    }
};

const checkRedis = async (): Promise<boolean> => {
    try {
        if (redis.status !== "ready") {
            return false;
        }

        const response = await redis.ping();

        return response === "PONG";
    } catch {
        return false;
    }
};

export const checkReadiness = async (): Promise<HealthCheckResult> => {

    const [databaseHealthy, redisHealthy] = await Promise.all([
        checkDatabase(),
        checkRedis()
    ]);

    return {
        healthy: databaseHealthy && redisHealthy,

        services: {
            database: databaseHealthy
                ? "connected"
                : "disconnected",

            redis: redisHealthy
                ? "connected"
                : "disconnected"
        },

        timestamp: new Date().toISOString()
    };
};