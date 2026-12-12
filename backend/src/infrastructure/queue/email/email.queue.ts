import { Queue } from "bullmq";
import type { Redis } from "ioredis";

import {
    QUEUE_PREFIX,
    QueueNames
} from "../queue.constants.js";

import { defaultJobOptions } from "../queue.config.js";

import type {
    EmailJobData,
    EmailJobResult,
    EmailJobName
} from "./email.types.js";


export const createEmailQueue = (connection: Redis) => {

    return new Queue<EmailJobData, EmailJobResult, EmailJobName>(QueueNames.EMAIL,
        {
            connection,

            prefix: QUEUE_PREFIX,

            defaultJobOptions
        });
};