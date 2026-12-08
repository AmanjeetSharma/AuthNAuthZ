import { env } from "../../app/config/env.js";
import { logger } from "../../app/config/logger.js";

import { emailTransporter } from "./email.transporter.js";

import type {
    EmailService,
    SendEmailOptions,
    SendEmailResult
} from "./email.types.js";


class SmtpEmailService implements EmailService {

    async send(options: SendEmailOptions): Promise<SendEmailResult> {
        try {

            const info = await emailTransporter.sendMail({

                from: {
                    name: env.EMAIL_FROM_NAME,
                    address: env.EMAIL_FROM_ADDRESS
                },

                to: options.to,

                subject: options.subject,

                text: options.text,

                html: options.html

            });

            const result: SendEmailResult = {

                messageId: info.messageId,

                accepted: info.accepted.map(String),

                rejected: info.rejected.map(String)

            };

            if (result.accepted.length === 0) {
                throw new Error("SMTP server accepted no recipients");
            }

            logger.info(
                {
                    messageId: result.messageId,
                    acceptedCount: result.accepted.length,
                    rejectedCount: result.rejected.length
                },
                "Email accepted by SMTP server"
            );

            return result;

        } catch (error) {

            logger.error(
                { err: error },
                "Email delivery attempt failed"
            );

            throw error;
        }
    }
}

export const emailService: EmailService = new SmtpEmailService();