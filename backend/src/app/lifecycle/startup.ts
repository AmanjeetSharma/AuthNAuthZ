import { createServer, type Server } from "node:http";

import app from "../app.js";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { connectDatabase } from "../config/database.js";
import { connectRedis } from "../../infrastructure/redis/redis.client.js";

export const startup = async (): Promise<Server> => {

    logger.info("Initializing application...");

    await connectDatabase();

    await connectRedis();

    const server = createServer(app);

    await new Promise<void>((resolve, reject) => {
        server.once("error", reject);

        server.listen(env.PORT, () => {
            server.removeListener("error", reject);
            resolve();
        });
    });

    logger.info(`Server running on port ${env.PORT}`);

    return server;
};