import nodemailer from "nodemailer";

import { env } from "../../app/config/env.js";
import { logger } from "../../app/config/logger.js";

export const emailTransporter = nodemailer.createTransport({

    host: env.SMTP_HOST,

    port: env.SMTP_PORT,

    secure: env.SMTP_SECURE,

    requireTLS: env.NODE_ENV === "production" && !env.SMTP_SECURE,

    auth: env.SMTP_USER && env.SMTP_PASSWORD
        ? {
            user: env.SMTP_USER,
            pass: env.SMTP_PASSWORD
        }
        : undefined,

    pool: true,

    maxConnections: 3,

    maxMessages: 100,

    connectionTimeout: 10_000,

    greetingTimeout: 10_000,

    socketTimeout: 30_000
});

export const verifyEmailTransporter = async (): Promise<void> => {
    try {
        await emailTransporter.verify();
        logger.info("SMTP transporter verified successfully");

    } catch (error) {
        logger.error(
            { err: error },
            "SMTP transporter verification failed"
        );

        throw error;
    }
};

export const closeEmailTransporter = (): void => {
    emailTransporter.close();

    logger.info("SMTP transporter closed successfully");
};