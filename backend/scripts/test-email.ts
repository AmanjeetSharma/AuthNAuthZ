import { logger } from "../src/app/config/logger.js";

import {
    verifyEmailTransporter,
    closeEmailTransporter
} from "../src/infrastructure/email/email.transporter.js";

import {
    emailService
} from "../src/infrastructure/email/email.service.js";


const main = async (): Promise<void> => {

    try {

        await verifyEmailTransporter();

        const result = await emailService.send({

            to: "test@example.com",

            subject: "AuthNAuthZ - Email Service Test",

            text: "Email service is working correctly.",

            html: `
                <h1>AuthNAuthZ</h1>
                <h2>Email Service Test Successful</h2>
                <p>Email service is working correctly.</p>
            `

        });

        logger.info(
            { result },
            "Email service test completed successfully"
        );

    } catch (error) {

        logger.error(
            { err: error },
            "Email service test failed"
        );

        process.exitCode = 1;

    } finally {

        closeEmailTransporter();
    }
};

void main();