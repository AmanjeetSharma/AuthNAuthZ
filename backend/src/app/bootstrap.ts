
import { createServer, type Server } from "node:http";
import app from "./app.js";
import { env } from "./config/env.js";
import {
    connectDatabase,
    disconnectDatabase,
} from "./config/database.js";
import { logger } from "./config/logger.js";

let server: Server | undefined;
let isShuttingDown = false;

const shutdown = async (signal: string): Promise<void> => {
    if (isShuttingDown) return;

    isShuttingDown = true;
    logger.info(`${signal} received. Shutting down gracefully...`);

    try {
        if (server) {
            await new Promise<void>((resolve, reject) => {
                server!.close((error) => {
                    if (error) reject(error);
                    else resolve();
                });
            });
        }

        await disconnectDatabase();

        logger.info("Application shut down successfully");
        process.exit(0);
    } catch (error) {
        logger.error({ error }, "Error during shutdown");
        process.exit(1);
    }
};

export const bootstrap = async (): Promise<void> => {
    try {
        await connectDatabase();

        server = createServer(app);

        server.listen(env.PORT, () => {
            logger.info(`Server running on port ${env.PORT}`);
        });

        process.on("SIGINT", () => void shutdown("SIGINT"));
        process.on("SIGTERM", () => void shutdown("SIGTERM"));
    } catch (error) {
        logger.error({ error }, "Application startup failed");

        await disconnectDatabase().catch((disconnectError) => {
            logger.error({ error: disconnectError }, "Database cleanup failed");
        });

        process.exit(1);
    }
};
