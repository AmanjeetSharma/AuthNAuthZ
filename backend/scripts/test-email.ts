import { env } from "../src/app/config/env.js";
import { logger } from "../src/app/config/logger.js";

import {
    emailTransporter,
    verifyEmailTransporter,
    closeEmailTransporter
} from "../src/infrastructure/email/email.transporter.js";

const main = async (): Promise<void> => {
    try {
        await verifyEmailTransporter();

        const info = await emailTransporter.sendMail({
            from: {
                name: env.EMAIL_FROM_NAME,
                address: env.EMAIL_FROM_ADDRESS
            },

            to: "test@example.com",

            subject: "AuthNAuthZ - SMTP Test",

            text: "Email infrastructure is operational.",

            html: `
                <h1>AuthNAuthZ</h1>
                <h2>SMTP Test Successful</h2>
                <p>Email infrastructure is operational.</p>
            `
        });

        logger.info(
            {
                messageId: info.messageId,
                accepted: info.accepted,
                rejected: info.rejected,
                response: info.response
            },
            "Test email processed by SMTP server"
        );

    } catch (error) {
        logger.error(
            { err: error },
            "Email infrastructure test failed"
        );

        process.exitCode = 1;

    } finally {
        closeEmailTransporter();
    }
};

void main();