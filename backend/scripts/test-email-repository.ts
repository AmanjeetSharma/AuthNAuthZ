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
            throw new Error(
                "Test user not found. Run npm run db:seed first."
            );
        }

        const rollbackError = new Error(
            "Intentional transaction rollback"
        );

        try {
            await prisma.$transaction(async (tx) => {

                // 1. Create verification challenge

                const challenge = await tx.verificationToken.create({
                    data: {
                        id: challengeId,
                        userId: user.id,
                        type: "EMAIL_VERIFICATION",
                        tokenHash: "test-only-placeholder",
                        expiresAt: new Date(
                            Date.now() + 5 * 60 * 1000
                        )
                    }
                });

                logger.info({
                    challengeId: challenge.id,
                    status: challenge.status
                }, "Verification challenge created inside transaction");


                // 2. Create email delivery

                const delivery = await emailRepository.create({
                    userId: user.id,
                    recipient: user.email,
                    type: "EMAIL_VERIFICATION",
                    challengeId: challenge.id,
                    expiresAt: challenge.expiresAt
                }, tx);

                logger.info({
                    emailId: delivery.id,
                    status: delivery.status
                }, "Email created inside transaction");


                // 3. Verify email exists inside transaction

                const found = await emailRepository.findById(
                    delivery.id,
                    tx
                );

                if (!found) {
                    throw new Error(
                        "Email not found inside transaction"
                    );
                }

                logger.info(
                    "Email retrieval inside transaction verified"
                );


                // 4. Trigger intentional rollback

                throw rollbackError;
            });

        } catch (error) {

            if (error !== rollbackError) {
                throw error;
            }

            logger.info(
                "Transaction rolled back intentionally"
            );
        }


        // 5. Verify email delivery rollback

        const delivery = await emailRepository.findByChallenge(
            "EMAIL_VERIFICATION",
            challengeId
        );

        if (delivery) {
            throw new Error(
                "Email delivery rollback test failed"
            );
        }

        logger.info(
            "Email delivery rollback verified successfully"
        );


        // 6. Verify verification challenge rollback

        const challenge = await prisma.verificationToken.findUnique({
            where: {
                id: challengeId
            }
        });

        if (challenge) {
            throw new Error(
                "Verification challenge rollback test failed"
            );
        }

        logger.info(
            "Verification challenge rollback verified successfully"
        );

        logger.info(
            "All email repository tests passed"
        );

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