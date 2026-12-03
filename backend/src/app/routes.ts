
import { Router } from "express";
import { prisma } from "./config/database.js";

const router = Router();

router.get("/health", async (_req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        return res.status(200).json({
            success: true,
            message: "AuthNAuthZ API is healthy",
            services: {
                database: "connected",
            },
            timestamp: new Date().toISOString(),
        });
    } catch {
        return res.status(503).json({
            success: false,
            message: "Service unavailable",
            services: {
                database: "disconnected",
            },
            timestamp: new Date().toISOString(),
        });
    }
});

export default router;
