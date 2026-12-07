import { logger } from "./config/logger.js";

import { startup } from "./lifecycle/startup.js";

import {
    gracefulShutdown,
    cleanupInfrastructure
} from "./lifecycle/graceful-shutdown.js";

export const bootstrap = async (): Promise<void> => {

    try {
        const server = await startup();

        process.once("SIGINT", () => {
            void gracefulShutdown(server, "SIGINT");
        });

        process.once("SIGTERM", () => {
            void gracefulShutdown(server, "SIGTERM");
        });

    } catch (error) {

        logger.fatal(
            { err: error },
            "Application startup failed"
        );

        try {
            await cleanupInfrastructure();
        } catch (cleanupError) {
            logger.error(
                { err: cleanupError },
                "Startup failure cleanup failed"
            );
        }

        process.exit(1);
    }
};