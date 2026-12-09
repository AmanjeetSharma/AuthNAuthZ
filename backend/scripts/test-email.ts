import { logger } from "../src/app/config/logger.js";

import {
    verifyEmailTransporter,
    closeEmailTransporter
} from "../src/infrastructure/email/email.transporter.js";

import {
    emailService
} from "../src/infrastructure/email/email.service.js";

import {
    emailVerificationTemplate
} from "../src/infrastructure/email/templates/email-verification.template.js";

import {
    passwordResetTemplate
} from "../src/infrastructure/email/templates/password-reset.template.js";


const main = async (): Promise<void> => {

    try {

        await verifyEmailTransporter();

        const verificationTemplate = emailVerificationTemplate({
            name: "<b>Aman</b>",
            otp: "004821",
            expiresInMinutes: 5
        });

        await emailService.send({
            to: "test@example.com",
            ...verificationTemplate
        });

        const resetTemplate = passwordResetTemplate({
            name: "Aman",
            otp: "739201",
            expiresInMinutes: 5
        });

        await emailService.send({
            to: "test@example.com",
            ...resetTemplate
        });

        logger.info("Email template tests completed successfully");

    } catch (error) {

        logger.error(
            { err: error },
            "Email template tests failed"
        );

        process.exitCode = 1;

    } finally {

        closeEmailTransporter();
    }
};

void main();