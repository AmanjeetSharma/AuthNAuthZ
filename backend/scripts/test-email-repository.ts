import { randomUUID } from "node:crypto";
import { prisma } from "../src/app/config/database.js";
import { logger } from "../src/app/config/logger.js";
import {
    emailRepository
} from "../src/infrastructure/email/email.repository.js";


const main = async (): Promise<void> => {

    const challengeId = randomUUID();

    try {
        const user = await prisma.user.findUnique({
            where: {
                email: "aman@gmail.com"
            }
        });

        if (!user) {
            throw new Error("Test user not found. Run npm run db:seed first.");
        }

        const rollbackError = new Error("Intentional transaction rollback");

        try {
            await prisma.$transaction(async (tx) => {

                const delivery = await emailRepository.create({
                    userId: user.id,
                    recipient: user.email,
                    type: "EMAIL_VERIFICATION",
                    challengeId,
                    expiresAt: new Date(
                        Date.now() + 5 * 60 * 1000
                    )
                }, tx);

                logger.info({
                    emailId: delivery.id,
                    status: delivery.status
                }, "Email created inside transaction");


                const found = await emailRepository.findById(delivery.id, tx);

                if (!found) {
                    throw new Error("Email not found inside transaction");
                }

                throw rollbackError;
            });

        } catch (error) {
            if (error !== rollbackError) {
                throw error;
            }

            logger.info("Transaction rolled back intentionally");
        }


        const delivery = await emailRepository.findByChallenge("EMAIL_VERIFICATION", challengeId);

        if (delivery) {
            throw new Error("Transaction rollback test failed");
        }

        logger.info("Transaction rollback verified successfully");

    } catch (error) {

        logger.error(
            { err: error },
            "Email repository test failed"
        );

        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
};

void main();