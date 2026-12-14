import { prisma } from "../../app/config/database.js";
import type {
    Prisma,
    EmailDelivery
} from "../../generated/prisma/client.js";
import type {
    CreateEmailDeliveryInput
} from "./email.types.js";


class EmailRepository {

    async create(
        data: CreateEmailDeliveryInput,
        db: Prisma.TransactionClient = prisma
    ): Promise<EmailDelivery> {

        return db.emailDelivery.create({
            data: {
                userId: data.userId,
                recipient: data.recipient,
                type: data.type,
                challengeId: data.challengeId ?? null,
                expiresAt: data.expiresAt ?? null
            }
        });

    }


    async findById(
        id: string,
        db: Prisma.TransactionClient = prisma
    ): Promise<EmailDelivery | null> {

        return db.emailDelivery.findUnique({
            where: {
                id
            }
        });

    }


    async findByChallenge(
        type: CreateEmailDeliveryInput["type"],
        challengeId: string,
        db: Prisma.TransactionClient = prisma
    ): Promise<EmailDelivery | null> {

        return db.emailDelivery.findUnique({
            where: {
                type_challengeId: {
                    type,
                    challengeId
                }
            }
        });

    }

}


export const emailRepository = new EmailRepository();