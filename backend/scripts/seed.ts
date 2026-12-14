import bcrypt from "bcrypt";

import { prisma } from "../src/app/config/database.js";
import { logger } from "../src/app/config/logger.js";


const main = async (): Promise<void> => {

    try {
        if (process.env.NODE_ENV !== "development") {
            throw new Error("Seeding is only allowed in development");
        }

        const passwordHash = await bcrypt.hash("Aman@123", 12);

        const user = await prisma.user.upsert({

            where: {
                email: "aman@gmail.com"
            },

            update: {},

            create: {
                name: "Amanjeet Sharma",
                email: "aman@gmail.com",
                passwordHash,
                emailVerified: false,
                status: "ACTIVE"
            },

            select: {
                id: true,
                name: true,
                email: true,
                emailVerified: true,
                status: true
            }

        });

        logger.info(
            { user },
            "Test user seeded successfully"
        );
    } catch (error) {

        logger.error(
            { err: error },
            "Database seeding failed"
        );

        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }

};

void main();