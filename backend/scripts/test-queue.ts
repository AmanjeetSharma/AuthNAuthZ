import { randomUUID } from "node:crypto";

import { logger } from "../src/app/config/logger.js";

import {
    createQueueProducerConnection
} from "../src/infrastructure/queue/queue.connection.js";

import {
    createEmailQueue
} from "../src/infrastructure/queue/email/email.queue.js";

import {
    EmailProducer
} from "../src/infrastructure/queue/email/email.producer.js";


const main = async (): Promise<void> => {

    const connection = createQueueProducerConnection();

    const emailQueue = createEmailQueue(connection);

    const emailProducer = new EmailProducer(emailQueue);

    const jobIds = new Set<string>();

    try {

        await emailQueue.waitUntilReady();

        logger.info("Email queue is ready");


        const verificationData = {
            userId: randomUUID(),
            challengeId: randomUUID()
        };

        const resetData = {
            userId: randomUUID(),
            challengeId: randomUUID()
        };


        const verificationJobId =
            await emailProducer.enqueueVerificationEmail(
                verificationData
            );

        jobIds.add(verificationJobId);


        const duplicateJobId =
            await emailProducer.enqueueVerificationEmail(
                verificationData
            );

        jobIds.add(duplicateJobId);


        const resetJobId =
            await emailProducer.enqueuePasswordResetEmail(
                resetData
            );

        jobIds.add(resetJobId);


        const counts = await emailQueue.getJobCounts(
            "waiting",
            "active",
            "completed",
            "failed",
            "delayed"
        );


        logger.info({
            verificationJobId,
            duplicateJobId,
            resetJobId,
            counts
        }, "Queue producer test completed");


    } catch (error) {

        logger.error(
            { err: error },
            "Queue producer test failed"
        );

        process.exitCode = 1;

    } finally {

        try {

            for (const jobId of jobIds) {
                await emailQueue.remove(jobId);
            }

        } catch (error) {

            logger.error(
                { err: error },
                "Test job cleanup failed"
            );

            process.exitCode = 1;

        } finally {

            try {
                await emailQueue.close();
            } finally {
                connection.disconnect();
            }
        }
    }
};

void main();