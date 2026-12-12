import type { Queue } from "bullmq";

import { EmailJobNames } from "../queue.constants.js";

import type {
    EmailJobData,
    EmailJobName,
    EmailJobResult
} from "./email.types.js";


export class EmailProducer {

    private readonly queue: Queue<EmailJobData, EmailJobResult, EmailJobName>;

    constructor(queue: Queue<EmailJobData, EmailJobResult, EmailJobName>) {
        this.queue = queue;
    }

    async enqueueVerificationEmail(
        data: EmailJobData
    ): Promise<string> {

        return this.enqueue(
            EmailJobNames.EMAIL_VERIFICATION,
            data
        );
    }


    async enqueuePasswordResetEmail(
        data: EmailJobData
    ): Promise<string> {

        return this.enqueue(
            EmailJobNames.PASSWORD_RESET,
            data
        );
    }


    private async enqueue(
        name: EmailJobName,
        data: EmailJobData
    ): Promise<string> {

        const jobId = `${name}-${data.challengeId}`;

        await this.queue.add(name, data, {
            jobId
        });

        return jobId;
    }
}